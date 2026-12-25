# PocketField: five-person field pilot / Thử nghiệm thực địa với năm người

**Status: prepared, not conducted. No participant, return, or impact is claimed.**
**Trạng thái: đã chuẩn bị, chưa thực hiện. Chưa có bằng chứng người dùng hay tác động.**

This pack tests whether five intended users can safely use the existing tool on
their actual devices, then choose to use it again. It adds no tracking, product
features, outreach, or deployment. The thresholds below are predeclared decisions
for this small pilot, not research-derived population estimates.

## Run the pilot

**App / Ứng dụng:** <https://streamentry.github.io/ProjectLongtail/field/>

Hosting is available. Preflight each actual device before recruiting or observing
participants; the [release checks](../../../docs/HOSTED_RELEASE.md) are developer
checks and do not fill participant slots.

1. Read [English protocol](PROTOCOL.en.md) or [Quy trình tiếng Việt](PROTOCOL.vi.md).
2. Print [consent and feedback](CONSENT_AND_FEEDBACK.md) and a
   [seven-day return card](RETURN_CARD.md) for each participant.
3. Keep the three [blank CSV templates](templates/) local. Do not commit completed
   forms, notes, or backup files. `reports/`, `private/`, `results/`, and `*.filled.csv` inside
   this pilot directory are ignored by Git.
4. Run the evaluator after recording genuine observations and, later, returns.
   It reads files locally using Python's standard library; it makes no network
   requests.

```sh
mkdir -p tracks/02-pocketfield/pilot/reports/run-01
cp tracks/02-pocketfield/pilot/templates/*.csv tracks/02-pocketfield/pilot/reports/run-01/
python3 tracks/02-pocketfield/pilot/evaluate.py \
  --cohort tracks/02-pocketfield/pilot/reports/run-01/cohort.csv \
  --observations tracks/02-pocketfield/pilot/reports/run-01/observations.csv \
  --returns tracks/02-pocketfield/pilot/reports/run-01/returns.csv \
  --as-of YYYY-MM-DD
```

Replace `YYYY-MM-DD` with the actual evaluation date; a date after today on this
computer is rejected. Redirect stdout to a JSON file in the ignored private
directory if needed. Add `--require-ready` to return
exit code 1 until the larger-pilot gate passes. Invalid data returns 2. A valid
but empty pack returns `no_observations`, never a passing impact result.

The existing repository test command discovers the evaluator's regression tests:

```sh
python3 -m unittest discover -s tests/python -p test_pocketfield_pilot.py -v
```

## Decisions fixed before starting

| Gate | Continue threshold | Meaning |
| --- | --- | --- |
| Cohort | Five distinct, consenting adult target users, outside the project team | A device, profile, automated run, or developer is not an additional person. |
| Unaided usability | At least 4/5 pass **each** of the five tasks without hints and within its time limit | Report every task's numerator and denominator; do not average away a broken task. |
| Recovery correctness | All five complete `offline_reopen`, `offline_write`, and `backup_restore`, with no missing or altered saved test entry | Assistance can demonstrate correctness but still fails that user's unaided result. |
| Return signal | At least 3/5 report meaningful, unprompted use on **two different days** during days 1–7 | Self-reported repeat use, not independently verified retention or a population estimate. |
| Safety | All 25 task records and five return checks explicitly report no data loss and no unconsented exposure | Unknown or missing safety observations cannot establish zero loss. |
| Follow-up | Five checks during days 7–9 after each person's first session | Missing participants remain in the denominator. Late checks are reported separately and cannot pass the gate. |

Any unexpected saved-data loss or unconsented exposure means **stop and fix**.
Any `unknown` safety outcome means **investigate before proceeding**. Incomplete
observations or follow-ups cannot pass. Failed usability, correctness, or return
thresholds mean **iterate on the observed obstacle**, then run a new, clearly
separated pilot. Do not overwrite failed first attempts with coached retries.
After a withdrawal, erase that person's records but keep the original denominator
of five and the unfilled slot. Never reuse their code within that cohort. A
replacement belongs to a disclosed **new pilot/cohort**, not an improved score
for the original one. The evaluator can preserve the denominator, but cannot
detect an undisclosed person substituted under an old code.

Passing means only **ready for a larger pilot**. It never establishes 1,000 active
people, adoption, useful real-world impact, or independent verification of a
participant's diary. The evaluator always outputs `mission_impact_established:
false`; identifying a row as `observed` is a human attestation, not a detector of
truth. Fabricated observations mislabeled as real cannot be detected by software.

## CSV dictionary / Từ điển CSV

All templates contain headers only. Use the literal values below; no free-text
names, contact details, locations, entry contents, or exported notes belong in CSVs.

| Field | Values / quy ước |
| --- | --- |
| `participant_id` | `PF01`–`PF05`; one person keeps one code across devices and days / một người giữ một mã |
| `record_kind` | `observed` only for a real human session/report; `synthetic`, `example`, and `developer_test` are rejected as pilot evidence |
| `consent`, `target_user`, `unique_person_confirmed` | `yes`; a refusal/withdrawal is not an eligible retained participant record |
| `return_consent` | `yes` or `no`; follow-up is optional and a return row without permission is rejected / phần hỏi lại là tự nguyện |
| `actor_type` | `external_participant`; project-team and automated sessions are not field participants |
| `started_on`, `checked_on` | Actual calendar date `YYYY-MM-DD` / ngày thực tế |
| `language` | `en` or `vi` |
| `device_class` | `phone`, `tablet`, `laptop`, `desktop`, `other` |
| `browser_family` | `chrome`, `safari`, `firefox`, `edge`, `other`; no fingerprint or device identifier |
| `task` | `capture_find` (300 s), `offline_reopen` (240 s), `offline_write` (180 s), `backup_restore` (360 s), `shared_device_privacy` (180 s) |
| `assistance` | `none`, `hint`, `guided`; reading the initial task card and independently using in-app help are not hints |
| `outcome` | `pass`, `fail`, `not_attempted`; record the first attempt, not a later demonstration |
| `seconds` | Whole seconds for an attempted task; blank for `not_attempted` |
| `data_loss`, `privacy_exposure` | `no`, `yes`, `unknown`; an expected deletion of dummy pilot content is not unexpected data loss |
| `issue_code` | `none`, `navigation`, `offline_setup`, `reopen`, `save`, `search`, `backup_export`, `backup_restore`, `privacy`, `language`, `accessibility`, `other` |
| `unprompted_use_days` | Day numbers 1–7 separated by `;`, e.g. the **format** `1;3`; no sample observations are provided |
| `evidence_kind` | `participant_card`, `participant_recall`, `none`; first two remain self-report |
| `reason_code` | `none`, `no_relevant_task`, `forgot`, `offline_failure`, `backup_problem`, `privacy_concern`, `preferred_alternative`, `other` |

Each `(participant_id, task)` occurs once. Each participant has at most one return
row. Unknown participant codes, extra columns, duplicate records, invalid dates,
future observations, impossible early follow-ups, or synthetic/developer records
are errors. A checked return day must be distinct; repeated devices or sessions
on the same day do not increase the count.

## Before using actual phones

The app currently requires HTTPS or localhost for its service worker, as enforced
in [`setupOffline()`](../app/app.js). A laptop's plain HTTP LAN address is not a
valid substitute for the phone's own localhost. The published GitHub Pages URL
above supplies HTTPS. A successful offline-reopen and backup-restore preflight
on each actual device remains a prerequisite for phone observations. A successful
cloud-browser check does not establish that a participant's phone is ready.

Review of the existing app found no demonstrated new pilot-blocking application
bug. It already warns that data is local and unencrypted, offers backups, and
reports offline readiness. This is a code/readiness assessment, not field evidence.
