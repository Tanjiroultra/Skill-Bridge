# SkillBridge prototype case rubric v0.1

## Purpose

This rubric documents the answer checks used by the prototype's starting case and follow-up case. Each case is a short practice exercise on synthetic order data. It is a design artifact for discussion and iteration, not an externally validated hiring assessment.

After each submitted case, the prototype displays which checks were met and a short explanation of the expected answer. A missed check links to a related draft lesson, with a note about the limit of the mapping. The feedback is based on fixed answer rules; it does not inspect a learner's written work or provide a human-reviewed assessment.

## Scoring

Score one point for each correct response. There is no partial credit. Maximum score: **4 points**.

| Criterion | One point when the learner… | Skill area |
| --- | --- | --- |
| Product result | Identifies the product with the highest revenue among rows with known units | Business question and data analysis |
| Calculation | Gives the exact total revenue in BDT for that product | Quantitative analysis |
| Data quality | Chooses to flag and review the blank region and repeated order ID, then document the decision | Data preparation and responsible analysis |
| Chart choice | Chooses a bar chart to compare revenue across product categories | Visualization |

## Provisional link to competencies and lessons

This table makes the current design relationship explicit. It is a team hypothesis for practitioner review, not evidence that the checks measure job readiness.

| Self-rated competency | Closest draft lesson | Related case check(s) | What the current check actually shows | Gap to review |
| --- | --- | --- | --- | --- |
| Business questions and data | Turn a vague request into a question you can answer | Product result (weak link) | Whether the learner selects the correct product for this small synthetic table | It does not ask the learner to frame a business question, choose a measure, or explain a limitation. |
| Basic statistical methods | Compare averages without hiding unusual values | Calculation (weak link) | Whether the learner enters the exact revenue sum | This is an aggregation result, not a test of mean, median, or statistical interpretation; the lesson does not teach this exact calculation. |
| Programming | Read a small SQL query one line at a time | None directly | Nothing in the four scored answers demonstrates code or a repeatable query | The score does not measure programming. The guided lesson task asks for a query, but that artifact is not scored here. |
| Data preparation and visualization | Make careful choices before you chart | Data quality and chart choice (narrow links) | Whether the learner selects the intended data-handling and chart answers | It does not score a cleaned dataset, a documented decision, or a labeled chart artifact. |

Before using the four-point total as evidence of competency, ask a practitioner to review these links and either strengthen the tasks and evidence or narrow the claims to the exact answers checked.

## Case A: starting case

Use [`sample_orders.csv`](sample_orders.csv). Calculate revenue as `units × unit_price_bdt`; ignore rows with blank units for this total. Count every displayed row for the calculation and separately flag the repeated order ID for review rather than silently removing it.

- Product with highest known revenue: **Tea**
- Total known Tea revenue: **BDT 1,710**
- Data-quality response: **Flag and review the blank region and repeated order ID; document the decision**
- Chart: **Bar chart**

## Case B: follow-up case

Use [`sample_orders_followup.csv`](sample_orders_followup.csv) with the same revenue rule: ignore blank units for this total, count every displayed row, and separately flag the repeated ID for review.

- Product with highest known revenue: **Mango**
- Total known Mango revenue: **BDT 2,640**
- Data-quality response: **Flag and review the blank region and repeated order ID; document the decision**
- Chart: **Bar chart**

## Limits and next validation

- The cases are synthetic and intentionally small. They do not describe real employers, vacancies, or market demand.
- Multiple-choice answers can be guessed, and the two cases have not been reviewed for equal difficulty by an independent assessor.
- Seeing Case A may help a learner on Case B. A score difference cannot establish that SkillBridge caused an improvement.
- Four fixed-choice checks do not measure the full work of a data analyst. They do not assess a portfolio artifact, code quality, communication, or performance in a real workplace.
- Before making a job-readiness claim, review the task with data analysts or hiring-side reviewers, create and review additional equivalent cases, and score practical artifacts with a documented rubric and multiple reviewers.
