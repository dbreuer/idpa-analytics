import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
spec = importlib.util.spec_from_file_location("review_publication", ROOT / "scripts" / "review-publication.py")
publication = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publication)


class PublicationReviewTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.candidate = self.root / "candidate"
        self.baseline = self.root / "baseline"
        for root in (self.candidate, self.baseline):
            self.make_snapshot(root)

    def make_snapshot(self, root):
        directory = root / "idpa" / "2026"
        directory.mkdir(parents=True)
        meta = {"discipline": "idpa", "year": 2026, "schemaVersion": 1}
        competitions = [
            {"id": "one", "date": "2026-01-01", "discipline": "IDPA",
             "downloadStatus": "downloaded", "resultPdfUrl": "https://example.test/a.pdf",
             "resultPdfPath": "pdfs/one.pdf"},
            {"id": "two", "date": "2026-02-01", "discipline": "IDPA",
             "downloadStatus": "missing", "downloadError": "not found"},
        ]
        payloads = {
            "competitions.json": {"competitions": competitions, "errors": []},
            "raw-extracted-results.json": {"extractions": [
                {"competitionId": "one", "status": "processed", "tables": [{
                    "header": ["Sorszám", "Név", "Egyesület", "Megjegyzés"],
                    "headerMap": {"placement": 0, "name": 1, "club_team": 2, "notes": 3},
                    "metadata": {"division": "SSP"},
                    "rows": [["1", "Example", "", "xyz"]],
                }], "error": None},
                {"competitionId": "two", "status": "missing", "tables": [], "error": "not found"},
            ], "errors": []},
        }
        for name, value in payloads.items():
            (directory / name).write_text(json.dumps({**meta, **value}), encoding="utf-8")
        for script in ("normalize-data.py", "calculate-statistics.py"):
            subprocess.run(
                [sys.executable, str(ROOT / "scripts" / script), "--discipline", "idpa", "--year", "2026"],
                env={**os.environ, "PIPELINE_DATA_DIR": str(root)}, check=True, capture_output=True,
            )

    def run_cli(self, action):
        return subprocess.run([
            sys.executable, str(ROOT / "scripts" / "review-publication.py"), action,
            "--data-dir", str(self.candidate), "--baseline-data-dir", str(self.baseline),
            "--year", "2026",
        ], capture_output=True, text=True)

    def acknowledge(self):
        report = publication.make_report(self.candidate, self.baseline, 2026)
        acknowledgment = publication.template(report)
        acknowledgment["acknowledgedFindings"] = [item["id"] for item in report["findings"]]
        (self.candidate / "idpa/2026" / publication.ACK).write_text(json.dumps(acknowledgment))
        return report, acknowledgment

    def test_prepare_requires_every_finding_and_exact_hashes(self):
        prepared = self.run_cli("prepare")
        self.assertEqual(prepared.returncode, 0, prepared.stderr)
        self.assertNotEqual(self.run_cli("verify").returncode, 0)
        report, acknowledgment = self.acknowledge()
        kinds = {item["kind"] for item in report["findings"]}
        self.assertTrue({"download", "extraction", "missing_club", "missing_time",
                         "parsingErrors", "identity_limitation", "provenance_limitation"} <= kinds)
        self.assertEqual(self.run_cli("verify").returncode, 0)
        for alteration in ("missing", "extra", "duplicate", "wrong_hash"):
            altered = json.loads(json.dumps(acknowledgment))
            if alteration == "missing":
                altered["acknowledgedFindings"].pop()
            elif alteration == "extra":
                altered["acknowledgedFindings"].append("0" * 64)
            elif alteration == "duplicate":
                altered["acknowledgedFindings"].append(altered["acknowledgedFindings"][0])
            else:
                altered["snapshotSha256"]["results.json"] = "0" * 64
            with self.subTest(alteration=alteration), self.assertRaises(ValueError):
                publication.verify(report, altered)

    def test_snapshot_and_baseline_changes_invalidate_acknowledgment(self):
        self.acknowledge()
        candidate = self.candidate / "idpa/2026/results.json"
        original = candidate.read_text()
        candidate.write_text(original + " ")
        self.assertNotEqual(self.run_cli("verify").returncode, 0)
        candidate.write_text(original)
        baseline = self.baseline / "idpa/2026/results.json"
        baseline.write_text(baseline.read_text() + " ")
        self.assertNotEqual(self.run_cli("verify").returncode, 0)

    def test_removal_is_an_individual_finding(self):
        path = self.baseline / "idpa/2026/results.json"
        payload = json.loads(path.read_text())
        payload["results"].append({**payload["results"][0], "normalizedCompetitorName": "old"})
        path.write_text(json.dumps(payload))
        report = publication.make_report(self.candidate, self.baseline, 2026)
        self.assertEqual(sum(f["kind"] == "removed_results" for f in report["findings"]), 1)

    def test_fails_closed_on_missing_lists_inconsistent_counters_and_symlinks(self):
        path = self.candidate / "idpa/2026/data-quality.json"
        original = path.read_text()
        payload = json.loads(original)
        payload["quality"]["rowsWithParsingErrors"] = 0
        path.write_text(json.dumps(payload))
        self.assertNotEqual(self.run_cli("prepare").returncode, 0)
        path.write_text(original)
        raw = self.candidate / "idpa/2026/raw-extracted-results.json"
        payload = json.loads(raw.read_text())
        payload["extractions"].pop()
        raw.write_text(json.dumps(payload))
        self.assertNotEqual(self.run_cli("prepare").returncode, 0)
        raw.unlink()
        raw.symlink_to(self.baseline / "idpa/2026/raw-extracted-results.json")
        self.assertNotEqual(self.run_cli("prepare").returncode, 0)

    def test_diff_limits_data_updates_and_ignores_non_data_prs(self):
        sha = "a" * 40
        def diff(paths):
            output = b"".join(path.encode() + b"\0" for path in paths)
            with patch.object(publication.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, output)):
                return publication.check_diff(self.root, sha, sha)
        self.assertIsNone(diff(["scripts/example.py"]))
        self.assertEqual(diff(["data/idpa/2026/results.json"]), 2026)
        for paths in (["data/idpa/2026/results.json", "scripts/example.py"],
                      ["data/idpa/2026/results.json", "data/idpa/2025/results.json"],
                      ["data/idpa/2026/other.json"], ["data/idpa/legacy-root/results.json"]):
            with self.subTest(paths=paths), self.assertRaises(ValueError):
                diff(paths)

    def test_check_pr_against_real_git_trees(self):
        repository = self.root / "repository"
        repository.mkdir()
        def git(*args):
            return subprocess.run(
                ["git", "-C", str(repository), *args], check=True, capture_output=True, text=True,
            ).stdout.strip()
        git("init", "--quiet")
        shutil.copytree(self.baseline, repository / "data")
        git("add", "data")
        base = git("write-tree")
        self.acknowledge()
        shutil.copytree(self.candidate, repository / "data", dirs_exist_ok=True)
        git("add", "data")
        head = git("write-tree")
        command = [
            sys.executable, str(ROOT / "scripts" / "review-publication.py"), "check-pr",
            "--data-dir", str(repository / "data"), "--baseline-data-dir", str(self.baseline),
            "--repo", str(repository), "--base", base, "--head", head,
        ]
        result = subprocess.run(command, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        (repository / "untrusted.py").write_text("raise SystemExit\n")
        git("add", "untrusted.py")
        command[-1] = git("write-tree")
        self.assertNotEqual(subprocess.run(command, capture_output=True).returncode, 0)

    def test_cli_does_not_log_untrusted_record_values(self):
        path = self.candidate / "idpa/2026/results.json"
        path.write_text("secret-untrusted-invalid-json")
        result = self.run_cli("verify")
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("secret-untrusted-invalid-json", result.stderr)

    def test_duplicate_keys_in_acknowledgment_are_rejected(self):
        _, acknowledgment = self.acknowledge()
        path = self.candidate / "idpa/2026" / publication.ACK
        path.write_text('{"schemaVersion": 999, ' + json.dumps(acknowledgment)[1:])
        self.assertNotEqual(self.run_cli("verify").returncode, 0)

    def test_scoring_or_normalized_row_tampering_is_rejected(self):
        for name, key in (("results.json", "results"), ("statistics.json", "statistics")):
            path = self.candidate / "idpa/2026" / name
            original = path.read_text()
            payload = json.loads(original)
            if key == "results":
                payload[key][0]["placement"] = 99
            else:
                payload[key]["competitors"][0]["overallScore"] = 9999
            path.write_text(json.dumps(payload))
            with self.subTest(name=name):
                self.assertNotEqual(self.run_cli("prepare").returncode, 0)
            path.write_text(original)

    def test_workflows_separate_untrusted_parsing_from_proposal_credentials(self):
        refresh = (ROOT / ".github/workflows/refresh-current-season.yml").read_text()
        check = (ROOT / ".github/workflows/review-idpa-publication.yml").read_text()
        self.assertNotIn("git push origin HEAD:main", refresh)
        self.assertIn('git push origin "$BRANCH"', refresh)
        generate, propose = refresh.split("\n  propose:\n", 1)
        self.assertIn("contents: read", generate)
        self.assertNotIn("contents: write", generate)
        self.assertIn("contents: write", propose)
        self.assertNotIn("run-pipeline.py", propose)
        self.assertIn("pull_request_target:", check)
        self.assertIn("python3 trusted/scripts/review-publication.py check-pr", check)
        self.assertIn("persist-credentials: false", check)


if __name__ == "__main__":
    unittest.main()
