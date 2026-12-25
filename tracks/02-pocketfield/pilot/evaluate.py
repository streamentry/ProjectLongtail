#!/usr/bin/env python3
"""Evaluate reported five-person pilot criteria locally, never mission impact.

CSV labels are human attestations, not authentication. This program cannot detect
fabricated records mislabeled as real. No network, telemetry, or note import.
"""

from __future__ import annotations

import argparse
from collections import Counter
import csv
from datetime import date, timedelta
import io
import json
from pathlib import Path
import re
import sys


COHORT_SIZE = 5
TASK_LIMITS = {
    "capture_find": 300,
    "offline_reopen": 240,
    "offline_write": 180,
    "backup_restore": 360,
    "shared_device_privacy": 180,
}
CORRECTNESS_TASKS = {"offline_reopen", "offline_write", "backup_restore"}
HEADERS = {
    "cohort": ["participant_id", "record_kind", "consent", "return_consent", "actor_type", "target_user",
               "unique_person_confirmed", "started_on", "language", "device_class", "browser_family"],
    "observations": ["participant_id", "record_kind", "task", "assistance", "outcome", "seconds",
                     "data_loss", "privacy_exposure", "issue_code"],
    "returns": ["participant_id", "record_kind", "checked_on", "unprompted_use_days", "evidence_kind",
                "data_loss", "privacy_exposure", "reason_code"],
}
SAFETY_VALUES = {"no", "yes", "unknown"}
ISSUE_CODES = {"none", "navigation", "offline_setup", "reopen", "save", "search", "backup_export",
               "backup_restore", "privacy", "language", "accessibility", "other"}
REASON_CODES = {"none", "no_relevant_task", "forgot", "offline_failure", "backup_problem",
                "privacy_concern", "preferred_alternative", "other"}
LIMITATIONS = [
    "CSV attestations do not authenticate observers, identities, or whether events happened.",
    "Return cards and recall are self-report; a diary can itself influence use.",
    "Five selected participants cannot establish population retention or real-world impact.",
    "Devices, profiles, downloads, prompted tests, and automated runs are not additional people.",
    "No reported loss in a complete sample is not a guarantee that storage cannot fail.",
]


class InvalidInput(ValueError):
    """Invalid or ineligible data; errors intentionally omit supplied cell contents."""


def require(condition: bool, message: str) -> None:
    if not condition:
        raise InvalidInput(message)


def choice(value: str, allowed: set[str], label: str) -> None:
    require(value in allowed, f"{label}: unsupported value")


def calendar_date(value: str, label: str) -> date:
    require(bool(re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value)), f"{label}: use YYYY-MM-DD")
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise InvalidInput(f"{label}: invalid calendar date") from error


def read_rows(path: Path, kind: str) -> list[dict[str, str]]:
    try:
        with path.open("rb") as source:
            raw = source.read(256 * 1024 + 1)
        require(len(raw) <= 256 * 1024, f"{kind}: file exceeds 256 KiB")
        text = raw.decode("utf-8-sig")
    except (OSError, UnicodeError) as error:
        raise InvalidInput(f"{kind}: cannot read a UTF-8 CSV file") from error
    try:
        reader = csv.DictReader(io.StringIO(text, newline=""), strict=True)
        require(reader.fieldnames == HEADERS[kind], f"{kind}: headers must match the blank template exactly")
        rows = []
        for number, raw_row in enumerate(reader, 2):
            require(len(rows) < 25, f"{kind}: too many records for a five-person pilot")
            require(None not in raw_row and all(value is not None for value in raw_row.values()),
                    f"{kind} row {number}: incorrect column count")
            row = {key: value.strip() for key, value in raw_row.items()}
            require(all(len(value) <= 100 for value in row.values()), f"{kind} row {number}: cell too long")
            require(bool(re.fullmatch(r"PF0[1-5]", row["participant_id"])),
                    f"{kind} row {number}: use a participant code from PF01 to PF05")
            require(row["record_kind"] == "observed",
                    f"{kind} row {number}: synthetic, example, developer, or unlabeled records cannot be pilot evidence")
            rows.append(row)
        return rows
    except csv.Error as error:
        raise InvalidInput(f"{kind}: malformed CSV") from error


def evaluate(cohort_rows: list[dict[str, str]], task_rows: list[dict[str, str]],
             return_rows: list[dict[str, str]], as_of: date) -> dict:
    people = {}
    for row in cohort_rows:
        pid = row["participant_id"]
        require(pid not in people, "cohort: duplicate participant code; devices cannot be counted as people")
        for field in ("consent", "target_user", "unique_person_confirmed"):
            require(row[field] == "yes", f"cohort: {field} must be explicitly yes for retained eligible records")
        choice(row["return_consent"], {"yes", "no"}, "cohort return_consent")
        require(row["actor_type"] == "external_participant", "cohort: team members and automation cannot fill participant slots")
        choice(row["language"], {"en", "vi"}, "cohort language")
        choice(row["device_class"], {"phone", "tablet", "laptop", "desktop", "other"}, "cohort device_class")
        choice(row["browser_family"], {"chrome", "safari", "firefox", "edge", "other"}, "cohort browser_family")
        started = calendar_date(row["started_on"], "cohort started_on")
        require(started <= as_of, "cohort: start date cannot be after the evaluation date")
        require(started.year < 9999, "cohort: start date must allow the follow-up window")
        people[pid] = {**row, "started": started}

    observations = {}
    for row in task_rows:
        require(row["participant_id"] in people, "observations: participant is absent from the consented cohort")
        choice(row["task"], set(TASK_LIMITS), "observations task")
        key = (row["participant_id"], row["task"])
        require(key not in observations, "observations: duplicate first attempt; do not overwrite failure with a retry")
        choice(row["assistance"], {"none", "hint", "guided"}, "observations assistance")
        choice(row["outcome"], {"pass", "fail", "not_attempted"}, "observations outcome")
        for field in ("data_loss", "privacy_exposure"):
            choice(row[field], SAFETY_VALUES, f"observations {field}")
        choice(row["issue_code"], ISSUE_CODES, "observations issue_code")
        if row["outcome"] == "not_attempted":
            require(row["seconds"] == "" and row["assistance"] == "none",
                    "observations: not_attempted needs blank seconds and no assistance")
            seconds = None
        else:
            require(bool(re.fullmatch(r"[1-9][0-9]{0,3}", row["seconds"])), "observations: seconds must be a positive integer")
            seconds = int(row["seconds"])
            require(seconds <= 3600, "observations: seconds exceeds the allowed observation window")
        observations[key] = {**row, "elapsed": seconds}

    returns = {}
    for row in return_rows:
        pid = row["participant_id"]
        require(pid in people, "returns: participant is absent from the consented cohort")
        require(people[pid]["return_consent"] == "yes", "returns: optional follow-up consent was not granted")
        require(pid not in returns, "returns: duplicate participant; extra devices or reports do not add people")
        checked = calendar_date(row["checked_on"], "returns checked_on")
        earliest = people[pid]["started"] + timedelta(days=7)
        require(earliest <= checked <= as_of, "returns: check must be on/after day 7 and not after evaluation")
        days = row["unprompted_use_days"].split(";") if row["unprompted_use_days"] else []
        require(all(re.fullmatch(r"[1-7]", day) for day in days), "returns: use distinct day numbers 1–7 separated by semicolons")
        require(len(set(days)) == len(days), "returns: repeated sessions on one day cannot inflate return days")
        choice(row["evidence_kind"], {"participant_card", "participant_recall", "none"}, "returns evidence_kind")
        require(not days or row["evidence_kind"] != "none", "returns: claimed use days require an identified self-report source")
        for field in ("data_loss", "privacy_exposure"):
            choice(row[field], SAFETY_VALUES, f"returns {field}")
        choice(row["reason_code"], REASON_CODES, "returns reason_code")
        returns[pid] = {**row, "days": days, "in_window": checked <= people[pid]["started"] + timedelta(days=9)}

    by_task = {}
    for task, limit in TASK_LIMITS.items():
        records = [row for (_, key), row in observations.items() if key == task]
        unaided = sum(row["outcome"] == "pass" and row["assistance"] == "none"
                      and row["elapsed"] is not None and row["elapsed"] <= limit for row in records)
        by_task[task] = {
            "unaided_pass": unaided, "denominator": COHORT_SIZE, "required": 4,
            "reported_pass": sum(row["outcome"] == "pass" for row in records),
            "assisted": sum(row["assistance"] != "none" for row in records),
            "missing": COHORT_SIZE - len(records), "time_limit_seconds": limit,
        }
    cohort_complete = len(people) == COHORT_SIZE
    tasks_complete = cohort_complete and len(observations) == COHORT_SIZE * len(TASK_LIMITS)
    unaided_ok = all(values["unaided_pass"] >= 4 for values in by_task.values())
    correctness_ok = all(by_task[task]["reported_pass"] == COHORT_SIZE for task in CORRECTNESS_TASKS)
    in_window = [row for row in returns.values() if row["in_window"]]
    followup_complete = cohort_complete and len(in_window) == COHORT_SIZE
    repeat_users = sum(len(row["days"]) >= 2 for row in in_window)
    return_ok = repeat_users >= 3
    safety_records = [*observations.values(), *returns.values()]
    loss_reports = sum(row["data_loss"] == "yes" for row in safety_records)
    exposure_reports = sum(row["privacy_exposure"] == "yes" for row in safety_records)
    unknown_safety = sum(row["data_loss"] == "unknown" or row["privacy_exposure"] == "unknown" for row in safety_records)
    safety_complete = tasks_complete and followup_complete
    safety_ok = safety_complete and not (loss_reports or exposure_reports or unknown_safety)
    ready = all((cohort_complete, tasks_complete, unaided_ok, correctness_ok, followup_complete, return_ok, safety_ok))
    not_due = sum(as_of < row["started"] + timedelta(days=7) for row in people.values())
    if loss_reports or exposure_reports:
        decision = "stop_and_fix"
    elif unknown_safety:
        decision = "investigate_safety"
    elif not people:
        decision = "no_observations"
    elif not tasks_complete:
        decision = "incomplete_observations"
    elif not unaided_ok or not correctness_ok:
        decision = "iterate_on_observed_obstacles"
    elif not followup_complete:
        decision = "awaiting_followup" if not_due else "incomplete_followup"
    elif ready:
        decision = "ready_for_larger_pilot"
    else:
        decision = "iterate_on_observed_obstacles"
    return {
        "protocol": "pocketfield-five-person-pilot-v1", "as_of": as_of.isoformat(), "decision": decision,
        "reported_pilot_criteria_met": ready,
        "mission_impact_established": False,
        "thousand_active_people_verified": False,
        "source_authentication": "none; facilitator attestations and participant self-report only",
        "cohort": {"reported_distinct_people": len(people), "planned": COHORT_SIZE,
                   "followup_not_consented": sum(row["return_consent"] == "no" for row in people.values())},
        "unaided_by_task": by_task,
        "criteria": {"five_reported_eligible_people": cohort_complete, "all_first_attempts_recorded": tasks_complete,
                     "four_of_five_unaided_each_task": unaided_ok, "all_five_recovery_correct": correctness_ok,
                     "five_in_window_followups": followup_complete, "three_of_five_repeat_use_reports": return_ok,
                     "complete_no_loss_no_exposure_reports": safety_ok},
        "returns": {"self_reported_repeat_users": repeat_users, "denominator": COHORT_SIZE,
                    "required": 3, "in_window_reports": len(in_window), "late_reports": len(returns) - len(in_window),
                    "missing_reports": COHORT_SIZE - len(returns), "not_yet_due": not_due,
                    "evidence_kinds": dict(sorted(Counter(row["evidence_kind"] for row in returns.values()).items()))},
        "safety": {"data_loss_reports": loss_reports, "unconsented_exposure_reports": exposure_reports,
                   "unknown_records": unknown_safety, "complete_coverage": safety_complete,
                   "no_loss_reported_with_complete_coverage": (False if loss_reports else True if safety_complete and not unknown_safety else None)},
        "observed_issue_counts": dict(sorted(Counter(row["issue_code"] for row in observations.values()
                                                    if row["issue_code"] != "none").items())),
        "limitations": LIMITATIONS,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cohort", required=True, type=Path)
    parser.add_argument("--observations", required=True, type=Path)
    parser.add_argument("--returns", required=True, type=Path)
    parser.add_argument("--as-of", required=True, help="Actual local evaluation date (YYYY-MM-DD)")
    parser.add_argument("--require-ready", action="store_true", help="Exit 1 unless reported larger-pilot criteria pass")
    args = parser.parse_args(argv)
    try:
        as_of = calendar_date(args.as_of, "evaluation date")
        # Records are only compared with this date, so a future one would admit events that have not happened.
        require(as_of <= date.today(), "evaluation date: cannot be after today on this computer")
        result = evaluate(read_rows(args.cohort, "cohort"), read_rows(args.observations, "observations"),
                          read_rows(args.returns, "returns"), as_of)
    except InvalidInput as error:
        print(json.dumps({"decision": "invalid_input", "error": str(error),
                          "mission_impact_established": False, "thousand_active_people_verified": False}, indent=2))
        return 2
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 1 if args.require_ready and not result["reported_pilot_criteria_met"] else 0


if __name__ == "__main__":
    sys.exit(main())
