# SkillBridge pilot plan v0.1

## What this pilot can and cannot show

The Congress brief asks for demonstrated job-readiness uplift. The current four-question app cases are small synthetic checks, not a validated hiring assessment, and their difficulty has not been compared. Do not report readiness uplift from the current demo or its four-answer scores alone. For a later pilot, this plan uses the draft [`applied_task_rubric.md`](applied_task_rubric.md) to score an actual spreadsheet artifact; that task, its rubric, and the practice path still require practitioner review.

This plan aims to observe whether a short, reviewed SkillBridge-supported practice sprint is followed by better performance on a reviewed, job-like spreadsheet task. The primary outcome is the 0–10 score on the learner's actual summary artifact, using the same rubric before and after practice. The prototype's four-answer quiz is a separate secondary product check, not the primary outcome. With a small, recruited pilot and no comparison group, report participant-level and group-level change descriptively. Do not claim that SkillBridge caused the change, that participants are job-ready, or that results generalize to all learners.

## Pilot question

After using a short, reviewed learning path for one data-analysis skill, can participating final-year students or recent graduates complete a parallel work sample more accurately and explain their decisions more clearly?

Keep one target role for the pilot. The current entry-level data analyst role is a hypothesis. Change it if learner conversations or local posting evidence point elsewhere.

## Before recruiting participants

1. **Choose one skill and learning outcome.** The proposed outcome is to prepare and explain a product-revenue summary using a small spreadsheet. It does not test every ability of a data analyst.
2. **Review the task with a practitioner.** Ask a data analyst, lecturer, or hiring-side reviewer whether the task resembles entry-level work, whether the expected answers are defensible, and what a competent artifact should show. Record the reviewer's broad role, not personal details unless they consent.
3. **Review two candidate cases.** [`sample_orders.csv`](sample_orders.csv) and [`sample_orders_followup.csv`](sample_orders_followup.csv) share a 12-row structure, three products, a blank region, a blank-units value, and a repeated ID. The missing-units row is in a different revenue-ranking product, and the top-product margins differ; those similarities do not establish equal difficulty. See the form comparison in [`applied_task_rubric.md`](applied_task_rubric.md). Have a practitioner review the question, data, answer keys, and rubric; assign A-then-B and B-then-A orders as evenly as possible.
4. **Create the learning sprint.** Use the prototype's data-preparation lesson and the separate [`sample_orders_practice.csv`](sample_orders_practice.csv), not either assessment case. The new spreadsheet instructions are drafts and have not been reviewed. Have a practitioner check the formulas and learning task before pilot use. The browser stores a learner's note locally; it does not report lesson completion to the team, so record completion only through a voluntary, consented check-in.
5. **Freeze the rubric.** Review [`applied_task_rubric.md`](applied_task_rubric.md) with a practitioner before collecting results. Keep the same five scoring dimensions and point anchors for both cases. Practice on the synthetic [`rater calibration examples`](applied_task_rater_calibration.md), then have two team members score each de-identified artifact independently and retain both scores in [`applied_task_results_template.csv`](applied_task_results_template.csv). Use [`pilot_results_template.csv`](pilot_results_template.csv) only for the app's separate four-answer check.
6. **Prepare consent and privacy.** Agree on a results-retention period and fill in its deletion date in the [English participant brief](applied_task_participant_brief.md) or, after fluent-speaker review using the [translation review checklist](participant_brief_translation_review.md), the [Bangla translation draft](applied_task_participant_brief_bn.md). For the Bangla version, verify that voluntariness, retention, privacy and file handling, the right to skip or stop, the no-AI instruction, and the no-hints rule retain their meaning. Use participant codes such as `P01`; do not store names, CVs, phone numbers, institutions, or employer decisions in the project data. Use the [applied-task results guide](applied_task_results_guide.md) only for participants who consent to anonymous scoring. Share only the chosen brief and one case file; keep the scorer rubric and answer key private until the activity is complete.

Use the [practitioner review guide](practitioner_review_guide.md) and empty [review template](practitioner_review_template.csv) to request feedback on the cases, rubric, and one lesson. A practitioner review is not learner validation and does not establish employer demand.

## Participant flow

Target a practical first cohort of **5–10 volunteers** recruited through lecturers, class representatives, student clubs, alumni, or career services. This is a feasibility sample, not a representative or statistically powered study. If fewer participate, report the actual number and learn from each session.

1. After deciding and disclosing the results-retention period in the participant brief, ask for consent to anonymous scoring and assign a participant code. If the learner declines, do not run or score the activity as learner research.
2. Give Form A or B before the learning sprint. Ask the learner to create the one-page spreadsheet artifact; do not coach the analysis. Record clarification requests and elapsed time as context, not as part of the score.
3. Provide the same reviewed data-preparation lesson and the separate practice file to each participant over about one week. Record completion only with consent.
4. Give the other case afterward, without answer hints. Use the same prompt, spreadsheet tool where practical, and facilitator rules.
5. Ask what was useful, confusing, or missing. Keep usability feedback separate from the artifact score.
6. Have two trained team scorers apply the frozen rubric independently. Preserve both criterion-level ratings; note and discuss large disagreements without overwriting the original scores.

## Measures to report

- Number invited, number who consented, number who completed both tasks, and number who completed the practice path.
- Primary outcome per participant: baseline and follow-up applied-artifact score (0–10), paired difference, case order, whether both raters scored the work, and whether scoring was blinded.
- Cohort summary: median baseline, median follow-up, and median paired artifact-score change; show the range, case order, rater counts, and all participant counts. With very small cohorts, a simple table or dot plot is clearer than a claim of statistical significance.
- Secondary product evidence: the prototype's four-answer scores, path completion, and one or two anonymous usability themes. Do not describe the four-answer score as a job-readiness measure.
- Practitioner review status, case-order assignment, and known differences between the cases.

Keep **self-rated confidence** separate from **observed task performance**. A rise in confidence alone is not a demonstrated readiness improvement. Do not combine both into a single score.

## Timeline after the October 31 preliminary submission

| Window | Work | Gate to pass |
| --- | --- | --- |
| Nov 1–7 | Confirm the target role, contact a practitioner, recruit the first volunteers, and review the complete NSDA criteria plus a small set of permitted local postings. | One practitioner willing to review tasks; no unsupported job-demand claims. |
| Nov 8–14 | Draft parallel cases, freeze a simple rubric, prepare a one-week learning path, and run internal walkthroughs. | A reviewer agrees the tasks are understandable and reasonably comparable; remaining concerns are recorded. |
| Nov 15–30 | Run the first consent-based learner cohort and revise only after preserving the original version and its results. | Actual paired responses and path-completion counts, or a documented reason recruitment failed. |
| Dec 1–12 | Score responses, summarize limitations, fix confusing product steps, and repeat a small confirmation round if time and recruitment allow. | Results can be traced to anonymized participant codes and the rubric version used. |
| Dec 13–25 | Prepare a short results slide and rehearse the demo with a backup recording. | Every number and quote has a source; claims match the sample and design. |

## Safe wording for results

If the pilot is completed, use wording like: “In our small pilot, **[n]** participants completed both versions of a practitioner-reviewed spreadsheet task around a one-week SkillBridge-supported learning sprint. The median applied-task score changed from **[x]/10** to **[y]/10**. This is an early within-participant result; the sample was small, there was no comparison group, and the task is not a validated hiring assessment.”

If recruitment or the learning path is not ready, say: “We have built and documented an early prototype, but have not yet demonstrated job-readiness uplift. We are preparing a consent-based pilot with practitioner-reviewed, parallel tasks.”

Never fill the placeholders with simulated values, internal team scores, or generated AI examples. Keep internal walkthroughs separate from learner results.
