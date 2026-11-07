# Applied-task pilot results guide

Use [`applied_task_results_template.csv`](applied_task_results_template.csv) only after a learner consents to anonymous scoring. Keep it separate from the prototype's four-question results template; the applied artifact task is the planned primary performance measure, and the app quiz is a secondary product check.

Before recruitment, the team must agree how long it will retain anonymous results and tell participants that period before asking for consent. Do not record sessions by default.

Use the [English participant brief](applied_task_participant_brief.md), or the [Bangla translation draft](applied_task_participant_brief_bn.md) after a fluent-speaker review with the [language review checklist](participant_brief_translation_review.md), to explain the activity and consent. The reviewer should confirm that the translation preserves voluntariness, the deletion date, privacy and file-retention details, the right to skip or stop, the no-AI instruction, and the no-hints rule. Fill in the agreed deletion date before sharing either version. Share only the chosen brief and the single case file; keep the scorer rubric and answer key private until the activity is complete.

## Entering a row

- Use a random participant code such as `P01`. Do not put names, contact details, institution, CVs, raw work files, or identifiable quotes in the CSV.
- `consent_for_anonymous_scoring` must be `yes` before entering scores. If consent is not given, do not add a row.
- `learner_group` should stay broad, such as `final-year student` or `recent graduate`.
- `case_order` is `A_then_B` or `B_then_A`; baseline and follow-up case fields record which form was used at each time.
- Each rater enters an integer from 0 to 2 in their own `_r1` or `_r2` column for all five rubric dimensions. Keep missing/unscorable responses blank; do not convert them to 0.
- `practice_path_completed` is `yes`, `no`, or `unknown`; do not assume completion from a saved browser note.
- `scoring_blinding` is `yes` only if scorers did not know whether a piece of work came from baseline or follow-up; otherwise enter `no`.
- Enter `1` or `2` in `scorers_count`. If there is one scorer, leave every `_r2` score and total blank.
- Record time only in whole minutes and only when the same timing rule is used. Time is context, not part of the score.
- `scorer_1_code` and `scorer_2_code` are team role codes, not names. Note disagreements or scoring issues without copying the learner's work into `non_identifying_notes`.
- By default, score the artifact during the session and keep only anonymous rubric scores. Do not save the learner's work file. If later independent scoring requires a saved copy, ask separate permission, remove identifying file metadata, store it with limited access, and delete it on the retention date told to the learner.
- Before scoring participant work, practice the rubric with the synthetic [`rater calibration examples`](applied_task_rater_calibration.md). Keep that exercise out of the results template.

## Calculating scores

For each rater and each time point, add the five rubric dimensions (0–2 each) for a total from 0 to 10. If any dimension is blank, leave that rater's total blank. If two raters scored an artifact, retain both original totals and calculate the mean for a descriptive summary only after preserving the original ratings. With one rater, use the single total as the mean and report that scoring was single-rater. Calculate paired change as follow-up mean minus baseline mean only when both totals are complete.

For participants with complete baseline and follow-up scores, calculate paired change as follow-up minus baseline. Report the number invited, consented, started, completed both cases, and completed the learning path. Show the distribution or range and median paired change, along with case order and rater counts. With a small convenience sample and no comparison group, these results describe performance on this practice task; they do not prove that SkillBridge caused improvement or that a participant is generally job-ready.

The current Form A and Form B have not been reviewed for equal difficulty. Do not interpret a score change until a practitioner has reviewed both forms and the lesson. Do not claim job-readiness uplift from the four multiple-choice app score.
