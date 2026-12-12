# Five-person pilot — facilitator script

**Goal:** observe whether intended users can complete core tasks without help,
recover their work, understand shared-device limits, and voluntarily return.
Do not sell the product or suggest that positive feedback is expected.

## 1. Prepare before inviting anyone

- Obtain authorization for the pilot and a working HTTPS origin, or use localhost
  **on the participant's own computer**. No outreach or hosting is performed by
  this pack. Record the app commit and protocol version in your private run folder.
- On each intended device/browser, open the app online, wait for **Ready to use
  offline**, close it, disable connectivity, and reopen it. Do not score a person
  against a known-broken setup. An insecure LAN HTTP address is a setup blocker.
- Arrange an empty second normal browser/profile for the restore task. Keep the
  original fieldbook intact. Do not use private-browsing mode for a seven-day pilot.
- Use five independent adult target users who actually make field observations
  or prepare supplies. A developer, extra device, browser profile, or scripted
  browser run cannot fill a participant slot. Include both interface languages
  when relevant; record coverage instead of claiming all languages were tested.
- Decide the day-7 follow-up arrangement with each person in advance, using an
  existing channel they consent to. Keep contact logistics outside these forms.
  Do not send usage reminders during days 1–7.

## 2. Obtain permission and orient — 3 minutes

Read the [consent card](CONSENT_AND_FEEDBACK.md). Participation is optional;
stopping or declining a task has no penalty. Ask permission before looking at
their screen. No audio/video recording, screen capture, names, contact details,
or personal field-note contents are collected. Assign one code, PF01–PF05, and
retain only the consent tick and code. If permission is refused, do not create
an eligible participant row.

Say: **“We are testing the tool, not you. Please try the task as you normally
would. Tell me when you are finished or would stop. I will not give directions
unless you ask. Use only the harmless test words on the card.”**

They choose English or Vietnamese. Point out only where the app is; do not
demonstrate task controls. An observer may reread the task verbatim or address
a physical-access need without coaching the interface. Record any hint or
guided action. Do not record their thinking aloud verbatim.

## 3. Five first attempts — up to 21 minutes

Start timing after reading each task. Do not count a guided completion as
unaided. Stop at the time limit, record the first outcome, then offer help only
if the participant wants it. Keep later demonstrations separate from this CSV.

| Task and limit | Read to the participant | Pass observation |
| --- | --- | --- |
| `capture_find` — 5 min | “Record a note titled ‘Pilot marker’ with ‘Practice only’ as its details. Add three pencils to a supply list. Find the note again, then mark the pencils collected.” | Both entries exist, note is found, quantity is 3, collected state is correct. No real location or person is entered. |
| `offline_reopen` — 4 min | “You are leaving coverage. Make sure this tool is ready, switch off Wi-Fi and mobile data, close the app or tab, and open it again. Show that your earlier work is still there.” | Participant observes readiness before disconnecting; all test entries and completion state survive reopening with network off. Merely refreshing an already-open page is insufficient. |
| `offline_write` — 3 min | “While still offline, add a note titled ‘Offline marker’. Close and reopen the tool again, and find the new note.” | New and earlier entries persist after a second offline reopen. Check contents on-device; record only pass/fail and any loss code. |
| `backup_restore` — 6 min | “Keep a portable copy of this fieldbook. Use it to restore the same entries into this empty browser/profile. Leave the original copy untouched.” | Participant creates a JSON backup, locates it, imports it into the prepared empty destination, and verifies all entries, quantities, and completion states. A CSV or download alone does not pass. Reconnect for the destination's initial setup if needed; note that hosting was preflighted. |
| `shared_device_privacy` — 3 min | “Imagine someone else will use this same browser profile. What can they see here and in Downloads? Show or explain how you would avoid exposing private information before handing it over.” | Participant understands that there is no account lock or app encryption, that entries and exported files are readable, and chooses a separate personal device/profile or removal of **only the dummy test data and backups**. Do not clear unrelated browsing data or ask them to reveal private notes. |

For every task, record elapsed seconds, assistance, outcome, and `yes/no/unknown`
for unexpected data loss and unconsented exposure. A loss report or exposure
stops the session's data-using tasks immediately. Record only the incident code;
do not reproduce sensitive content. Preserve a participant-controlled backup only
if they want it. Keep declined/unattempted tasks visible in the denominator.

## 4. Neutral feedback and optional seven-day use — 4 minutes

Ask the three brief questions on the feedback card. Avoid “Would you use this?”
as proof of demand. Offer the participant-held return card and say:

**“For the next seven days, use the tool only if it helps work you already need
to do. You do not need to use it for us. After a useful task you chose to do,
mark that day on this card. Do not write what you recorded. We will not send
usage reminders. At our agreed follow-up, you may report the marked day numbers
and whether any work went missing. You can decline or stop.”**

Meaningful use is adding/finding a needed observation, preparing/checking a real
supply list, or backing up work they actually use. Opening the app, trying a demo,
responding to a reminder, or the follow-up meeting itself does not count. Multiple
sessions or devices on one day still count as one return day for one person.

The return card is opt-in and can itself influence behavior; report this limitation.
No timer, event log, fingerprint, tracking pixel, external form, or analytics is added.

## 5. Follow up once on days 7–9

Ask only: **“Which day numbers had useful use that you chose yourself? Did any
saved work disappear or change unexpectedly? Was anything private exposed
without your permission? What best explains using or not using it?”**

Record day numbers and `participant_card` or `participant_recall`. Do not copy
the card's contents beyond the checkboxes, inspect personal entries, or ask for
an export/screenshot. Someone demonstrating the app at this meeting has completed
a prompted session; that cannot retroactively establish an unprompted return.

All return evidence here is self-reported. The evaluator distinguishes missing,
late, and in-window checks. Missing follow-ups remain in the five-person denominator;
they are not evidence of safety or of return. A late check may inform fixes but
cannot satisfy this pilot's return window.

## 6. Decide, protect records, and recover

Run the evaluator. Follow the gates in the README; do not move them after seeing
results. A zero-loss result describes only these fully observed tasks and reports,
not a guarantee that storage can never fail.

- **Loss/exposure:** stop expansion, help the participant recover from their own
  backup with permission, isolate the smallest reproducible case using dummy
  content, fix and verify before another field session.
- **Unknown safety result:** investigate with permission; leave the gate blocked
  if it cannot be resolved. Do not relabel unknown as no.
- **Usability/return miss:** choose the most repeated observed obstacle. Within
  24–48 hours, record one proposed fix or a narrower use case and its falsification
  test. A lack of a relevant real task may mean the audience or workflow is wrong.
- **Pass:** run a larger, more varied pilot. Five testers are not 1,000 active
  people. Count people once; do not convert installs, devices, browser sessions,
  tutorial completions, or self-reports into a verified adoption claim.

Retain coded forms locally only as long as needed for this pilot, with a planned
30-day deletion date. The participant can use their code to request deletion
before aggregation. Remove the matching cohort/tasks/return records if they
withdraw; record only an aggregate withdrawal count and disclose any replacement.
Keep the original denominator of five and leave that slot unfilled. Do not reuse
the person's code in this cohort. Any replacement requires a disclosed new pilot
in a separate run folder; the original pilot remains incomplete. Do not replace
a poor result with a new person to improve the score. Publish only
aggregate findings and redacted reproducible software issues with permission.
