from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from common import ANALYTICS_DISCIPLINES, DATA_DIR, DISCIPLINE_ALIASES, REPO_ROOT, parse_year

INGESTION_FILES = (
    "competitions.json",
    "raw-extracted-results.json",
    "results.json",
    "data-quality.json",
)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def build_report(data_root: Path, discipline: str, year: int) -> dict:
    directory = data_root / discipline / str(year)
    files = INGESTION_FILES + (("statistics.json",) if discipline in ANALYTICS_DISCIPLINES else ())
    before = {name: sha256(directory / name) for name in files}
    validator = "validate-season.py" if discipline in ANALYTICS_DISCIPLINES else "validate-ingestion.py"
    result = subprocess.run(
        [
            sys.executable, str(REPO_ROOT / "scripts" / validator),
            "--data-dir", str(data_root), "--discipline", discipline, "--year", str(year),
        ],
        capture_output=True,
        text=True,
    )
    if result.returncode:
        raise ValueError(f"Staged snapshot validation failed:\n{result.stderr.strip() or result.stdout.strip()}")

    competitions = json.loads((directory / "competitions.json").read_text(encoding="utf-8"))
    results = json.loads((directory / "results.json").read_text(encoding="utf-8"))
    quality = json.loads((directory / "data-quality.json").read_text(encoding="utf-8"))
    for payload, key, label in (
        (results, "parsingErrors", "results.json"),
        (results, "ambiguousCompetitors", "results.json"),
        (quality, "errors", "data-quality.json"),
    ):
        if not isinstance(payload.get(key), list):
            raise ValueError(f"{label} is missing the {key} review list")
    after = {name: sha256(directory / name) for name in files}
    if before != after:
        raise ValueError("Staged snapshot changed during validation; rerun the review.")

    return {
        "discipline": discipline,
        "year": year,
        "schemaVersion": 1,
        "status": "validation_required",
        "snapshotSha256": after,
        "calendarSource": competitions.get("sourceUrl"),
        "competitionCount": len(competitions["competitions"]),
        "resultCount": len(results["results"]),
        "quality": quality["quality"],
        "qualityErrors": quality["errors"],
        "parsingErrors": results["parsingErrors"],
        "ambiguousCompetitors": results["ambiguousCompetitors"],
        "limitations": [
            "This report does not approve or publish the snapshot.",
            "Normalized names do not prove unique identity.",
            "Source PDF checksums, parser version and import batch are not recorded by the current pipeline.",
        ],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Review a validated staged season without publishing it.")
    parser.add_argument("--discipline", required=True, choices=sorted(DISCIPLINE_ALIASES))
    parser.add_argument("--year", required=True, type=parse_year)
    parser.add_argument("--data-dir", type=Path, default=DATA_DIR)
    args = parser.parse_args()
    try:
        report = build_report(args.data_dir, args.discipline, args.year)
    except (OSError, ValueError, json.JSONDecodeError) as error:
        parser.exit(1, f"Review failed: {error}\n")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
