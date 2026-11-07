# Prototype four-question results template guide

Use `pilot_results_template.csv` only after a participant gives informed consent for their anonymous results to be used in the team's analysis. This file records the prototype's four fixed-answer checks; use it as secondary product evidence, not as the primary measure of job-readiness uplift. For the planned applied spreadsheet task, use [`applied_task_results_template.csv`](applied_task_results_template.csv) and its [guide](applied_task_results_guide.md). The current file contains a header row only; it has no sample or simulated learner records.

## What to record

- Use random codes such as `P01`; keep any contact details in a separate private place and do not link them in this file.
- `consent_for_anonymous_analysis` must be `yes` before adding any participant result. If the person declines, do not add a score row.
- `learner_group` can be a broad group such as `final-year student` or `recent graduate`; do not include an institution, exact graduation year, or other identifying detail unless there is a clear need and consent.
- Record the case version, which version came first, the individual rubric points, which practice lesson was used, and whether the learner completed it.
- Enter `1` for a criterion met and `0` for not met. Leave a cell blank if the response was missing or could not be scored; do not silently treat missing as incorrect.
- Record duration in whole minutes only if the team uses the same timing rule for everyone.
- Use a rubric version such as `v0.1`. If scoring rules change, create a new version and do not mix the versions as if identical.
- `scorer_code` is a team role code, not a name. Put only concise, non-identifying notes in `review_notes`; never paste CVs, contact details, full work samples, or sensitive disclosures here.

## Summary calculations

For each participant with both cases complete:

1. Baseline total = sum of the four baseline item points (range 0–4).
2. Follow-up total = sum of the four follow-up item points (range 0–4).
3. Paired change = follow-up total minus baseline total.
4. Report the number invited, consented, completed baseline, and completed both cases. Summarize paired changes only for participants with both cases.

Show the individual paired changes or their range along with the median change. Keep self-rated confidence separate from task scores. With a small convenience sample, these are descriptive results, not a statistically representative estimate or proof that SkillBridge caused a change.

## Before showing any results

- The current prototype's two synthetic cases have not been reviewed for equal difficulty. Ask a practitioner to review them and record the case order used before interpreting score differences.
- The prototype's four fixed-answer criteria do not measure full job readiness. Use precise language such as “performance on this practice task changed” unless an appropriate reviewer supports a broader claim.
- Do not publish a participant's quote, work sample, or identifiable story without separate permission.
- Keep the raw file in the team workspace with access limited to people who need it. Delete it when the team no longer needs the pilot evidence, consistent with the consent statement.
