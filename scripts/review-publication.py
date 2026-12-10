from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from common import REPO_ROOT, parse_year

spec = importlib.util.spec_from_file_location("review_ingestion", REPO_ROOT / "scripts" / "review-ingestion.py")
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)

FILES = review.INGESTION_FILES + ("statistics.json",)
ACK = "review-acknowledgments.json"
LIMIT = 50 * 1024 * 1024


def canonical(value: object) -> bytes:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode("utf-8")


def safe_file(root: Path, year: int, name: str) -> Path:
    path = root / "idpa" / str(year) / name
    for part in (root, root / "idpa", root / "idpa" / str(year), path):
        if part.is_symlink():
            raise ValueError("Symlinks are not allowed in snapshot paths")
    if not path.is_file() or path.stat().st_size > LIMIT:
        raise ValueError(f"Missing, non-regular or oversized snapshot file: {name}")
    return path


def hashes(root: Path, year: int) -> dict:
    return {name: review.sha256(safe_file(root, year, name)) for name in FILES}


def parse_json(path: Path) -> object:
    def object_pairs(pairs: list) -> dict:
        value = {}
        for key, item in pairs:
            if key in value:
                raise ValueError("Duplicate JSON key")
            value[key] = item
        return value

    def invalid_constant(value: str) -> None:
        raise ValueError("Non-finite JSON number")

    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=object_pairs, parse_constant=invalid_constant)


def load(root: Path, year: int, name: str) -> dict:
    value = parse_json(safe_file(root, year, name))
    if not isinstance(value, dict):
        raise ValueError(f"{name} must be an object")
    return value


def reproduce(root: Path, year: int) -> None:
    # Run only trusted base-branch code, against disposable copies of untrusted data.
    with tempfile.TemporaryDirectory() as temporary:
        scratch = Path(temporary)
        directory = scratch / "idpa" / str(year)
        directory.mkdir(parents=True)
        for name in ("competitions.json", "raw-extracted-results.json"):
            shutil.copyfile(safe_file(root, year, name), directory / name)
        env = {**os.environ, "PIPELINE_DATA_DIR": str(scratch)}
        for script in ("normalize-data.py", "calculate-statistics.py"):
            subprocess.run(
                [sys.executable, str(REPO_ROOT / "scripts" / script), "--discipline", "idpa", "--year", str(year)],
                env=env, capture_output=True, check=True,
            )
        for name in ("results.json", "data-quality.json", "statistics.json"):
            actual = load(root, year, name)
            expected = load(scratch, year, name)
            actual.pop("generatedAt", None)
            expected.pop("generatedAt", None)
            if actual != expected:
                raise ValueError(f"{name} is not reproducible from the snapshot with trusted pipeline code")


def make_report(root: Path, baseline: Path, year: int) -> dict:
    # Check paths before the existing validator opens untrusted files.
    before = hashes(root, year)
    for name in FILES:
        load(root, year, name)
    report = review.build_report(root, "idpa", year)
    reproduce(root, year)
    competitions = load(root, year, "competitions.json")["competitions"]
    raw = load(root, year, "raw-extracted-results.json")
    extractions = raw["extractions"]
    results = load(root, year, "results.json")["results"]
    quality = report["quality"]
    ids = [item.get("id") for item in competitions]
    extracted_ids = [item.get("competitionId") for item in extractions]
    if any(not isinstance(item, str) or not item for item in ids) or len(set(ids)) != len(ids):
        raise ValueError("Missing or duplicate competition ID")
    if len(extracted_ids) != len(ids) or set(extracted_ids) != set(ids):
        raise ValueError("Extraction records do not match competitions")
    if quality.get("rowsWithParsingErrors") != len(report["parsingErrors"]):
        raise ValueError("Parsing-error count does not match findings")
    if quality.get("totalExtractedRows", -1) < len(results):
        raise ValueError("Extracted-row count is inconsistent")
    if not isinstance(raw.get("errors"), list) or raw["errors"] != report["qualityErrors"]:
        raise ValueError("Extraction diagnostics do not match the quality report")

    findings = []

    def add(kind: str, detail: object) -> None:
        value = {"kind": kind, "detail": detail}
        findings.append({"id": hashlib.sha256(canonical(value)).hexdigest(), **value})

    for item in competitions:
        if (item.get("downloadStatus") != "downloaded" or item.get("downloadError")
                or not item.get("resultPdfUrl") or not item.get("resultPdfPath")):
            add("download", item)
    for item in extractions:
        if item.get("status") != "processed" or item.get("error"):
            add("extraction", item)
    for key in ("qualityErrors", "parsingErrors", "ambiguousCompetitors"):
        for item in report[key]:
            add(key, item)
    for row in results:
        if not row.get("club") and not row.get("team"):
            add("missing_club", row)
        if row.get("timeSeconds") is None:
            add("missing_time", row)
    if quality.get("rowsWithMissingTeam") != sum(not r.get("club") and not r.get("team") for r in results):
        raise ValueError("Missing-club count does not match results")
    if quality.get("rowsWithValidTime") != sum(r.get("timeSeconds") is not None for r in results):
        raise ValueError("Valid-time count does not match results")

    baseline_dir = baseline / "idpa" / str(year)
    baseline_hashes = None
    if baseline_dir.exists() or baseline_dir.is_symlink():
        baseline_hashes = hashes(baseline, year)
        for filename, key in (("competitions.json", "competitions"), ("results.json", "results")):
            old = load(baseline, year, filename).get(key)
            new = competitions if key == "competitions" else results
            if not isinstance(old, list):
                raise ValueError("Baseline is missing its record collection")
            removed = Counter(canonical(item) for item in old) - Counter(canonical(item) for item in new)
            for item, count in sorted(removed.items()):
                add("removed_" + key, {"record": json.loads(item), "count": count})
        if baseline_hashes != hashes(baseline, year):
            raise ValueError("Baseline changed during review")

    add("identity_limitation", "Statistics group by normalized name; names do not prove identity.")
    add("provenance_limitation", "Source PDFs are not durably archived or checksummed by this pipeline.")
    if before != hashes(root, year) or before != report["snapshotSha256"]:
        raise ValueError("Snapshot changed during review")
    # Identical findings are acknowledged once; their occurrence count is explicit.
    unique = {}
    for finding in findings:
        entry = unique.setdefault(finding["id"], {**finding, "count": 0})
        entry["count"] += 1
    return {
        "schemaVersion": 1,
        "discipline": "idpa",
        "year": year,
        "snapshotSha256": before,
        "baselineSha256": baseline_hashes,
        "findings": [unique[key] for key in sorted(unique)],
    }


def template(report: dict) -> dict:
    return {
        "schemaVersion": 1,
        "discipline": report["discipline"],
        "year": report["year"],
        "snapshotSha256": report["snapshotSha256"],
        "baselineSha256": report["baselineSha256"],
        "acknowledgedFindings": [],
    }


def verify(report: dict, acknowledgment: object) -> None:
    expected = template(report)
    expected["acknowledgedFindings"] = [item["id"] for item in report["findings"]]
    if acknowledgment != expected:
        raise ValueError("Acknowledgments must exactly match this snapshot, baseline, and every finding")


def check_diff(repo: Path, base: str, head: str) -> int | None:
    if not re.fullmatch(r"[0-9a-f]{40}", base) or not re.fullmatch(r"[0-9a-f]{40}", head):
        raise ValueError("Invalid commit ID")
    output = subprocess.run(
        ["git", "-C", str(repo), "diff", "--name-only", "-z", "--no-renames", base, head, "--"],
        check=True, stdout=subprocess.PIPE,
    ).stdout
    paths = [item.decode("utf-8") for item in output.split(b"\0") if item]
    protected = [path for path in paths if path == "data/idpa" or path.startswith("data/idpa/")]
    if not protected:
        return None
    years = set()
    for path in paths:
        match = re.fullmatch(r"data/idpa/([1-9][0-9]{3})/([^/]+)", path)
        if not match or match.group(2) not in (*FILES, ACK):
            raise ValueError("A data update must contain only one IDPA season snapshot and its acknowledgment")
        years.add(int(match.group(1)))
    if len(years) != 1:
        raise ValueError("A data update must contain exactly one season")
    return years.pop()


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare or verify a reviewed IDPA snapshot.")
    parser.add_argument("action", choices=("prepare", "show", "verify", "check-pr"))
    parser.add_argument("--data-dir", type=Path, required=True)
    parser.add_argument("--baseline-data-dir", type=Path, required=True)
    parser.add_argument("--year", type=parse_year)
    parser.add_argument("--repo", type=Path)
    parser.add_argument("--base")
    parser.add_argument("--head")
    args = parser.parse_args()
    try:
        year = args.year
        if args.action == "check-pr":
            if not args.repo or not args.base or not args.head or year is not None:
                raise ValueError("check-pr requires repo, base and head, but no year")
            year = check_diff(args.repo, args.base, args.head)
            if year is None:
                print("No IDPA season data changes.")
                return
        elif year is None:
            raise ValueError("year is required")
        report = make_report(args.data_dir, args.baseline_data_dir, year)
        if args.action == "prepare":
            path = args.data_dir / "idpa" / str(year) / ACK
            if path.is_symlink():
                raise ValueError("Acknowledgment path must not be a symlink")
            path.write_text(json.dumps(template(report), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(f"Prepared snapshot review with {len(report['findings'])} distinct findings; none acknowledged.")
        elif args.action == "show":
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            acknowledgment = parse_json(safe_file(args.data_dir, year, ACK))
            verify(report, acknowledgment)
            print(f"Snapshot and all {len(report['findings'])} distinct findings verified.")
    except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError) as error:
        # Do not log untrusted record values or exception text from parsers.
        parser.exit(1, f"Publication review failed ({type(error).__name__}).\n")


if __name__ == "__main__":
    main()
