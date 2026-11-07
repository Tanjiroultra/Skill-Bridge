# Applied-task rater calibration — synthetic examples

**Purpose:** Let two beginner scorers practice using [`applied_task_rubric.md`](applied_task_rubric.md) before scoring any learner artifact.

**Important:** These examples and reference scores are synthetic training materials created for the project. They are not learner results, practitioner-approved gold standards, or evidence of job-readiness uplift. Do not enter them in any pilot-results CSV or show them to participants before or during an assessment.

## How to use the exercise

1. Have each scorer read the rubric and score Example A and Example B independently, without looking at the reference table below.
2. Compare criterion-level scores and explain each disagreement using the rubric anchors.
3. Check the reference table. The points demonstrate one consistent interpretation of the draft anchors; they are not a substitute for practitioner review.
4. If scorers cannot agree on what distinguishes adjacent score levels, write the ambiguity down and ask a data practitioner to clarify the rubric before using it with learners.

Use the Form A key in the rubric for Example A and the Form B key for Example B.

## Example A — careful, complete summary

> **Question and scope:** “For the 12 displayed orders, which product has the highest known revenue? I calculate revenue as units × unit price in BDT. This describes only the orders in this file.”
>
> **Product totals:** Tea — BDT 1,710; Biscuits — BDT 1,350; Rice — BDT 1,428. Tea is highest.
>
> **Data notes:** “I excluded the row with blank units from known-revenue totals and did not guess its value. I kept the row with a blank region because region is not needed for this product comparison. I kept both rows with the repeated order ID and flagged them for source review; I cannot tell from the ID alone whether they are duplicates.”
>
> **Chart:** A bar chart titled “Known revenue by product in the displayed orders,” with product names on the horizontal axis and “Revenue (BDT)” on the vertical axis.
>
> **Finding and limitation:** “Tea has the highest known revenue in this small dataset at BDT 1,710. Revenue is not profit, and these synthetic rows do not establish real customer demand.”

## Example B — correct top product, weak data handling and interpretation

> **Question and scope:** “Compare product revenue across these orders.”
>
> **Product totals:** Mango — BDT 2,640; Lentils — BDT 2,310; Rice — BDT 1,320. Mango is highest.
>
> **Data note:** “I removed the Rice row with repeated ID AA-2010 and left out the blank-region Rice row. I treated the blank units value as zero.”
>
> **Chart:** A bar chart with product categories and revenue values, but no title and no currency label.
>
> **Finding and limitation:** “Mango has the highest revenue at BDT 2,640, so the shop should stock more Mango next month.”

## Reference scores and rationale

| Dimension | Example A | Example B | Why |
| --- | ---: | ---: | --- |
| Question, measure, and scope | 2 | 1 | A defines the comparison, formula, currency, and scope. B says it compares product revenue but does not define the measure or scope. |
| Product revenue calculation | 2 | 1 | A lists all three correct totals. B identifies the correct top product, but its Rice total is wrong after removing two rows. |
| Data-quality handling | 2 | 0 | A handles all three issues transparently. B discloses unsupported changes, but disclosure does not make the deletion or guessed zero appropriate. |
| Chart | 2 | 1 | A has an appropriate, titled chart with categories and BDT units. B's chart answers the comparison but lacks a title and currency label. |
| Finding and limitation | 2 | 1 | A gives a bounded finding and a relevant limitation. B identifies Mango correctly but makes an unsupported stocking recommendation and gives no limitation. |
| **Total** | **10/10** | **4/10** | Totals are only for scorer training; they are not pilot observations. |

## Discuss before any pilot

- Did each scorer assign the same criterion scores before reading the reference table? If not, which anchor caused the disagreement?
- Would another reasonable practitioner interpret the anchors differently? Ask a practitioner before freezing the rubric.
- Keep practice scores and real participant scores in separate places. Never report these synthetic scores as project results.
