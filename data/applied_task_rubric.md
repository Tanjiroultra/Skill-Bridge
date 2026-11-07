# SkillBridge applied work-sample rubric v0.1

**Status:** Draft for practitioner review. Do not use as a validated job-readiness test or report uplift until a data practitioner reviews the task, forms, rubric, and learning activity.

## Purpose and scope

This task measures one narrow outcome: whether a learner can prepare, summarize, visualize, and explain a small synthetic sales table. It is intended to become the primary performance measure for a later consent-based pilot. The prototype's four multiple-choice checks may help assess whether the app flow is understandable, but they are not the primary measure of job-readiness uplift.

The draft competency links are:

- The NSDA Level 4 **Prepare and Visualize Data** unit lists elements for identifying and collecting data, manipulating/transforming/cleaning data, conducting exploratory data analysis, and visualizing/reporting data.
- The NSDA Level 4 **Work with Business Domain and Data** unit includes deriving business insights.

The NSDA catalog confirms the named qualification, while the element descriptions above are summarized from a published standard copy hosted by APROMIS. The team has not verified that copy against an official current standard or had an expert review the mapping. These sources describe a training standard; they do not establish current employer demand or validate this task for a data analyst job.

## Task materials

- **Form A:** [`sample_orders.csv`](sample_orders.csv)
- **Form B:** [`sample_orders_followup.csv`](sample_orders_followup.csv)
- **Practice only:** [`sample_orders_practice.csv`](sample_orders_practice.csv)
- **Rubric:** this document; keep it from participants until the assessment is complete.

Each case has 12 synthetic rows, a blank region, a blank units value, and a repeated order ID. A repeated ID can represent multiple order lines; it must not automatically be treated as an erroneous duplicate. The current exercise counts each displayed row and flags the repeated ID for review.

## Participant-facing materials and facilitator handling

Give participants only the [English participant brief](applied_task_participant_brief.md) or the [Bangla translation draft](applied_task_participant_brief_bn.md), plus the single case file they are taking. A fluent Bangla speaker must review and approve the translation with the [language review checklist](participant_brief_translation_review.md) before it is used. The brief contains the task prompt and consent information. Before sharing it, write the team's agreed results-deletion date in the chosen brief. Do not share this rubric, its answer key, or the whole project folder before the activity is complete.

Use the same spreadsheet application and, where practical, the same type of device for both assessments. Allow about 25 minutes, then let the learner finish if they need more time. Record elapsed minutes as context only; do not include speed in the score. Do not collect scores unless the learner agrees to anonymous scoring. Do not retain a copy of the participant's work by default.

## Scoring rubric

Score each dimension from 0 to 2. Use the same rubric for Forms A and B. A missing or unscorable response is blank, not zero.

| Dimension | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Question, measure, and scope | No clear comparison or uses a measure the supplied columns cannot support. | States that the task compares product revenue. | Defines revenue as units × unit price, states BDT, and clearly limits the result to the supplied order data. |
| Product revenue calculation | No usable table or major calculation errors. | Correctly identifies the top product, but totals are incomplete or contain an error. | All three product totals and the top-product result are correct. |
| Data-quality handling | Omits the issues or makes an unsupported data change or guess, even if disclosed (for example, deleting a repeated-ID row without checking or replacing an unknown value with zero). | Identifies one or more issues and avoids an unsupported destructive change, but misses an issue or leaves some handling or rationale unclear. | Notes the blank units, blank region, and repeated ID; does not guess missing values or silently delete rows; explains that blank units are excluded from known revenue and repeated IDs are flagged for review. |
| Chart | No chart or a chart that does not answer the comparison. | Appropriate product comparison, but data or labels are incomplete. | Correct bar chart with product categories, revenue values, a useful title, readable labels, and BDT units. |
| Finding and limitation | No finding, or a materially incorrect claim. | Correctly names the highest-revenue product. | Gives a concise, accurate finding and one relevant limitation, such as revenue not being profit or a tiny synthetic period not establishing market demand. |

**Total:** 0–10. Keep this performance score separate from self-rated confidence, app quiz scores, and lesson completion. Do not label it an overall readiness score.

## Answer key for raters

Revenue is `units × unit_price_bdt`. For the product totals, exclude rows whose units value is blank; include every other displayed row, including rows with a blank region. Flag a repeated order ID and preserve both displayed rows pending clarification.

| Form | Product totals (BDT) | Highest known revenue |
| --- | --- | --- |
| A | Tea 1,710; Biscuits 1,350; Rice 1,428 | Tea |
| B | Mango 2,640; Lentils 2,310; Rice 2,040 | Mango |
| Practice only | Notebook 1,700; Folder 1,440; Pen 760 | Notebook |

The practice file is separate from the two assessment forms so a learner can practice the method without seeing the assessment answer key.

## Future pilot procedure

1. Set a clear retention period with the team, then obtain consent for anonymous scoring before starting. Say that this is a voluntary product study, not a job test; the learner may skip a question or stop. Do not record audio or video by default.
2. Assign each learner a code. Use both A-then-B and B-then-A orders, balanced as closely as possible. Record the order.
3. Give the first case before teaching. Use the same prompt, device/tool setup, and facilitator rules for everyone.
4. Between cases, offer the same short learning path using the prototype's data-preparation lesson and the separate practice file. Log completion only with consent; do not show the A/B answer key.
5. Give the other case after the learning activity and score it with the same rubric.
6. Have two trained team members independently score the artifact if possible. Before a pilot, practice with the synthetic [`rater calibration examples`](applied_task_rater_calibration.md), then ask a practitioner to review the scoring anchors. If you can do so without saving learner work, keep the timepoint hidden from scorers; otherwise mark that scoring was unblinded. Preserve both ratings in [`applied_task_results_template.csv`](applied_task_results_template.csv); discuss large differences without replacing the original scores.
7. Keep only the anonymous rubric scores and necessary broad context by default. Do not put a learner's name, contact details, institution, CV, or identifiable work file in the repository. Do not show learner work publicly without separate permission.

The forms share 12 rows, four rows per product, one blank region (on a Rice row), one blank-units value, and one repeated order ID (two rows). They are still not established as equal in difficulty: the blank-units row is Tea in Form A, the highest-revenue product, and Lentils in Form B, the second-highest; the repeated ID pairs different products; and the top-product margins differ (A: Tea exceeds Rice by BDT 282, about 19.7% of Rice's total; B: Mango exceeds Lentils by BDT 330, about 14.3% of Lentils' total). These arithmetic differences do not prove that one form is harder, but they identify points for a practitioner to review. A practitioner must review both forms, the rubric, and the lesson before the team uses this as a pilot outcome. Calibrate raters on the synthetic examples before scoring; if they cannot apply the anchors consistently, report the scoring as exploratory and do not present a total as demonstrated uplift. With a small convenience sample and no comparison group, report only descriptive paired performance on this task; do not claim that SkillBridge caused the change or that learners became job-ready.

## Source references

- [NSDA competency standard catalog](https://nsda.portal.gov.bd/pages/static-pages/6922e026933eb65569e25b6f)
- [Published Level 4 Data Science – Analytics and Big Data standard copy](https://apromis.app/uploads/Training/3032/1769239573.pdf)
