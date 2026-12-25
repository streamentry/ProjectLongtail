"""Black-box tests with fabricated in-memory fixtures, never field evidence.

Some fixtures intentionally use the accepted `observed` label to exercise the
reported-criteria branch. The test itself does not authenticate a real person or
event, and no fixture or passing code test may be reported as mission impact.
"""

import copy
import csv
from datetime import date, timedelta
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[2]
PILOT = ROOT / "tracks" / "02-pocketfield" / "pilot"
EVALUATOR = PILOT / "evaluate.py"
TASKS = ("capture_find", "offline_reopen", "offline_write", "backup_restore", "shared_device_privacy")


def fabricated_fixture():
    """Generate fake test rows; they never leave a temporary directory."""
    cohort, observations, returns = [], [], []
    for number in range(1, 6):
        pid = f"PF0{number}"
        cohort.append({
            "participant_id": pid, "record_kind": "observed", "consent": "yes", "return_consent": "yes",
            "actor_type": "external_participant", "target_user": "yes", "unique_person_confirmed": "yes",
            "started_on": "2026-01-01", "language": "vi", "device_class": "phone", "browser_family": "chrome",
        })
        for task in TASKS:
            observations.append({
                "participant_id": pid, "record_kind": "observed", "task": task, "assistance": "none",
                "outcome": "pass", "seconds": "60", "data_loss": "no", "privacy_exposure": "no", "issue_code": "none",
            })
        returns.append({
            "participant_id": pid, "record_kind": "observed", "checked_on": "2026-01-08",
            "unprompted_use_days": "1;3" if number <= 3 else "",
            "evidence_kind": "participant_card" if number <= 3 else "none",
            "data_loss": "no", "privacy_exposure": "no", "reason_code": "none" if number <= 3 else "no_relevant_task",
        })
    return {"cohort": cohort, "observations": observations, "returns": returns}


class PilotEvaluatorTests(unittest.TestCase):
    def run_evaluator(self, data=None, as_of="2026-01-08", require_ready=False, rewrite=None):
        if data is None:
            data = fabricated_fixture()
        with tempfile.TemporaryDirectory(prefix="pocketfield-fake-test-") as directory:
            paths = {}
            for kind in ("cohort", "observations", "returns"):
                template = PILOT / "templates" / f"{kind}.csv"
                with template.open(newline="", encoding="utf-8") as source:
                    fields = next(csv.reader(source))
                path = Path(directory) / f"{kind}.csv"
                with path.open("w", newline="", encoding="utf-8") as destination:
                    writer = csv.DictWriter(destination, fieldnames=fields)
                    writer.writeheader()
                    writer.writerows(data[kind])
                paths[kind] = path
            if rewrite:
                rewrite(paths)
            command = [sys.executable, str(EVALUATOR)]
            for kind, path in paths.items():
                command.extend([f"--{kind}", str(path)])
            command.extend(["--as-of", as_of])
            if require_ready:
                command.append("--require-ready")
            result = subprocess.run(command, check=False, text=True, capture_output=True, timeout=10)
            self.assertEqual(result.stderr, "", result.stderr)
            payload = json.loads(result.stdout)
            self.assertIs(payload["mission_impact_established"], False)
            self.assertIs(payload["thousand_active_people_verified"], False)
            return result.returncode, payload, result.stdout

    def test_blank_templates_are_not_passing_or_safety_evidence(self):
        empty = {"cohort": [], "observations": [], "returns": []}
        code, result, _ = self.run_evaluator(empty)
        self.assertEqual(code, 0)
        self.assertEqual(result["decision"], "no_observations")
        self.assertIs(result["reported_pilot_criteria_met"], False)
        self.assertIsNone(result["safety"]["no_loss_reported_with_complete_coverage"])
        code, _, _ = self.run_evaluator(empty, require_ready=True)
        self.assertEqual(code, 1)

    def test_complete_fabricated_fixture_can_only_exercise_reported_pilot_gate(self):
        code, result, raw = self.run_evaluator(require_ready=True)
        self.assertEqual(code, 0)
        self.assertEqual(result["decision"], "ready_for_larger_pilot")
        self.assertEqual(result["returns"]["self_reported_repeat_users"], 3)
        self.assertIn("attestations", result["source_authentication"])
        self.assertTrue(result["limitations"])
        self.assertNotIn("PF01", raw, "aggregate output must not expose participant codes")

    def test_synthetic_example_and_developer_records_are_rejected_in_every_file(self):
        for kind in ("cohort", "observations", "returns"):
            for provenance in ("synthetic", "example", "developer_test", ""):
                with self.subTest(kind=kind, provenance=provenance):
                    data = fabricated_fixture()
                    data[kind][0]["record_kind"] = provenance
                    code, result, _ = self.run_evaluator(data)
                    self.assertEqual(code, 2)
                    self.assertEqual(result["decision"], "invalid_input")

    def test_team_members_automation_and_unconfirmed_people_do_not_fill_slots(self):
        for field, value in (("actor_type", "team"), ("actor_type", "automation"),
                             ("consent", "no"), ("target_user", "no"), ("unique_person_confirmed", "no")):
            with self.subTest(field=field):
                data = fabricated_fixture()
                data["cohort"][0][field] = value
                self.assertEqual(self.run_evaluator(data)[0], 2)

    def test_optional_followup_requires_separate_permission(self):
        data = fabricated_fixture()
        data["cohort"][0]["return_consent"] = "no"
        self.assertEqual(self.run_evaluator(data)[0], 2)
        data["returns"] = data["returns"][1:]
        _, result, _ = self.run_evaluator(data)
        self.assertEqual(result["cohort"]["followup_not_consented"], 1)
        self.assertFalse(result["reported_pilot_criteria_met"])
        self.assertEqual(result["returns"]["denominator"], 5)

    def test_duplicate_people_attempts_and_followups_are_rejected(self):
        for kind in ("cohort", "observations", "returns"):
            with self.subTest(kind=kind):
                data = fabricated_fixture()
                data[kind].append(copy.deepcopy(data[kind][0]))
                self.assertEqual(self.run_evaluator(data)[0], 2)

    def test_orphan_records_and_extra_person_codes_are_rejected(self):
        data = fabricated_fixture()
        data["cohort"] = data["cohort"][:-1]
        self.assertEqual(self.run_evaluator(data)[0], 2)
        data = fabricated_fixture()
        data["cohort"][0]["participant_id"] = "PF06"
        self.assertEqual(self.run_evaluator(data)[0], 2)

    def test_withdrawal_erasure_does_not_shrink_denominator_or_create_a_pass(self):
        data = fabricated_fixture()
        for kind in data:
            data[kind] = [row for row in data[kind] if row["participant_id"] != "PF05"]
        _, result, _ = self.run_evaluator(data)
        self.assertEqual(result["decision"], "incomplete_observations")
        self.assertEqual(result["returns"]["denominator"], 5)
        self.assertEqual(result["unaided_by_task"]["capture_find"]["denominator"], 5)
        self.assertFalse(result["reported_pilot_criteria_met"])

    def test_missing_followups_stay_in_denominator_and_cannot_prove_safety(self):
        data = fabricated_fixture()
        data["returns"] = data["returns"][:3]
        _, result, _ = self.run_evaluator(data)
        self.assertEqual(result["decision"], "incomplete_followup")
        self.assertEqual(result["returns"]["self_reported_repeat_users"], 3)
        self.assertEqual(result["returns"]["denominator"], 5)
        self.assertEqual(result["returns"]["missing_reports"], 2)
        self.assertIsNone(result["safety"]["no_loss_reported_with_complete_coverage"])
        data["returns"] = []
        _, result, _ = self.run_evaluator(data, as_of="2026-01-03")
        self.assertEqual(result["decision"], "awaiting_followup")

    def test_loss_exposure_or_unknown_safety_blocks_continuation(self):
        for kind, field, value, decision in (
            ("observations", "data_loss", "yes", "stop_and_fix"),
            ("returns", "privacy_exposure", "yes", "stop_and_fix"),
            ("observations", "data_loss", "unknown", "investigate_safety"),
            ("returns", "privacy_exposure", "unknown", "investigate_safety"),
        ):
            with self.subTest(kind=kind, field=field, value=value):
                data = fabricated_fixture()
                data[kind][0][field] = value
                code, result, _ = self.run_evaluator(data, require_ready=True)
                self.assertEqual(code, 1)
                self.assertEqual(result["decision"], decision)
                self.assertFalse(result["criteria"]["complete_no_loss_no_exposure_reports"])

    def test_hints_and_excess_time_cannot_count_as_unaided(self):
        for field, value in (("assistance", "hint"), ("seconds", "301")):
            with self.subTest(field=field):
                data = fabricated_fixture()
                for row in data["observations"]:
                    if row["participant_id"] in {"PF01", "PF02"} and row["task"] == "capture_find":
                        row[field] = value
                _, result, _ = self.run_evaluator(data)
                self.assertEqual(result["unaided_by_task"]["capture_find"]["unaided_pass"], 3)
                self.assertEqual(result["decision"], "iterate_on_observed_obstacles")

    def test_recovery_correctness_requires_every_participant(self):
        data = fabricated_fixture()
        next(row for row in data["observations"] if row["task"] == "backup_restore")["outcome"] = "fail"
        _, result, _ = self.run_evaluator(data)
        self.assertTrue(result["criteria"]["four_of_five_unaided_each_task"])
        self.assertFalse(result["criteria"]["all_five_recovery_correct"])
        self.assertEqual(result["decision"], "iterate_on_observed_obstacles")

    def test_repeated_days_or_claimed_use_without_source_are_invalid(self):
        for days in ("1;1", "0;1", "7;8", "1;3;1"):
            data = fabricated_fixture()
            data["returns"][0]["unprompted_use_days"] = days
            self.assertEqual(self.run_evaluator(data)[0], 2)
        data = fabricated_fixture()
        data["returns"][0]["evidence_kind"] = "none"
        self.assertEqual(self.run_evaluator(data)[0], 2)

    def test_extra_days_cannot_turn_one_person_into_more_returning_people(self):
        data = fabricated_fixture()
        data["returns"][0]["unprompted_use_days"] = "1;2;3;4;5;6;7"
        data["returns"][2]["unprompted_use_days"] = ""
        data["returns"][2]["evidence_kind"] = "none"
        _, result, _ = self.run_evaluator(data)
        self.assertEqual(result["returns"]["self_reported_repeat_users"], 2)
        self.assertEqual(result["returns"]["denominator"], 5)
        self.assertEqual(result["decision"], "iterate_on_observed_obstacles")

    def test_early_future_invalid_and_late_dates_are_handled(self):
        for kind, field, value in (("returns", "checked_on", "2026-01-07"),
                                   ("returns", "checked_on", "2026-01-09"),
                                   ("cohort", "started_on", "2026-02-30"),
                                   ("cohort", "started_on", "2026-02-01")):
            data = fabricated_fixture()
            data[kind][0][field] = value
            self.assertEqual(self.run_evaluator(data)[0], 2)
        data = fabricated_fixture()
        data["returns"][0]["checked_on"] = "2026-01-11"
        _, result, _ = self.run_evaluator(data, as_of="2026-01-12")
        self.assertEqual(result["returns"]["late_reports"], 1)
        self.assertEqual(result["returns"]["self_reported_repeat_users"], 2)
        self.assertEqual(result["decision"], "incomplete_followup")

    def test_evaluation_date_after_today_cannot_admit_future_records(self):
        # Two days ahead, so the test holds even if midnight passes while it runs.
        future = date.today() + timedelta(days=2)
        data = fabricated_fixture()
        for row in data["cohort"]:
            row["started_on"] = (future - timedelta(days=7)).isoformat()
        for row in data["returns"]:
            row["checked_on"] = future.isoformat()
        code, result, _ = self.run_evaluator(data, as_of=future.isoformat(), require_ready=True)
        self.assertEqual(code, 2)
        self.assertEqual(result["decision"], "invalid_input")
        self.assertIn("evaluation date", result["error"])

    def test_evaluation_on_the_current_day_is_accepted(self):
        for as_of in (date.today() - timedelta(days=1), date.today()):
            with self.subTest(as_of=as_of):
                self.assertEqual(self.run_evaluator(as_of=as_of.isoformat(), require_ready=True)[1]["as_of"],
                                 as_of.isoformat())

    def test_private_contents_and_unexpected_columns_are_not_echoed(self):
        data = fabricated_fixture()
        data["cohort"][0]["participant_id"] = "private-name@example.test"
        code, _, raw = self.run_evaluator(data)
        self.assertEqual(code, 2)
        self.assertNotIn("private-name", raw)
        def add_column(paths):
            path = paths["cohort"]
            path.write_text(path.read_text().replace("browser_family", "email,browser_family", 1))
        self.assertEqual(self.run_evaluator(rewrite=add_column)[0], 2)

    def test_malformed_oversized_and_extra_cell_csv_are_rejected_cleanly(self):
        for suffix in ('"unterminated', "x" * (256 * 1024 + 1)):
            def damage(paths, text=suffix):
                paths["observations"].write_text(text)
            self.assertEqual(self.run_evaluator(rewrite=damage)[0], 2)
        def extra_cell(paths):
            path = paths["returns"]
            rows = path.read_text().splitlines()
            rows[1] += ",extra"
            path.write_text("\n".join(rows) + "\n")
        self.assertEqual(self.run_evaluator(rewrite=extra_cell)[0], 2)


if __name__ == "__main__":
    unittest.main()
