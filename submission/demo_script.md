# SkillBridge preliminary demo script

**Length:** about 3 minutes  
**Mode:** local rules-based prototype; no API key or model request needed  
**Data:** synthetic practice cases only  
**Disclosure:** this is a product walkthrough, not learner research or job-readiness evidence.

## Before presenting

1. From the project folder, start the local server with `node server.mjs` and open `http://127.0.0.1:4173`. No `.env` file or API key is needed for the rules-based demo. Keep the terminal open during the walkthrough.
2. Use one browser for the entire flow so the saved baseline and lesson note stay available.
3. Product AI is paused through October 31. Do not configure an API key for this demo; the interface should show the local rules-based mode.
4. The ratings below are a scripted demonstration setup, not a learner's answers. Label any displayed score as a demo score.
5. Before presenting, clear any old demo baseline, then rehearse the entire flow once in the same browser. Confirm the first and second case checks both show **4/4** with the answers below, that the saved lesson note is still there after returning to the main page, and that clearing the saved baseline resets the cases. These scripted scores are only a feature walkthrough, not evidence of learning.

## Walkthrough

### 0:00–0:30 — Problem and scope

Say: “SkillBridge explores how a learner can move from a target role to a practical next step and a piece of work they can show. We are starting with Bangladesh university students and recent graduates exploring entry-level data analyst roles. That audience and role are still hypotheses; we have not collected learner feedback or local job postings yet.”

Point to the role card and prototype disclosure. Explain that the browser version uses a small early skill map and synthetic cases, with no live job feed.

### 0:30–1:10 — Starting point and rules-based path

Use this demonstration setup: business data **1**, statistics **2**, programming **0**, data preparation **1**. Complete the starting case check with its documented synthetic answers:

- Product: Tea
- Revenue: BDT 1,710
- Data quality: review the blank region and repeated ID, and document the handling
- Chart: bar chart

Click **Save baseline & build my plan**. Point out the four answer explanations beneath the 4/4 demo score and explain that they check only four fixed responses, not a complete analyst work sample. These scripted answers are not learner results. The practice path sorts lower self-ratings first; ratings are self-reports, not a diagnosis. Show the programming task and choose **Open guided lesson**.

### 1:10–2:05 — Guided lesson and learner work sample

Read the short SQL explanation and identify what `WHERE`, `GROUP BY`, and `ORDER BY` do. In the knowledge check, choose **WHERE units IS NOT NULL**. In the work-sample note, write a short demo explanation such as: “The query groups known-unit rows by product, sums units times unit price, and sorts the totals. I would flag the repeated ID for review instead of silently deleting a row.” Save the note, then click **Download work sample (.md)** and show the generated file. Point out that **Delete saved note for this lesson** removes this lesson’s saved note from the browser. The downloaded file is learner-created, not an assessed artifact.

Say: “This is draft learning content created for our synthetic sample. A data practitioner and target learners have not reviewed it yet. The note stays in this browser unless the learner downloads a copy to this device.”

### 2:05–2:40 — Follow-up check

Return to SkillBridge. Mark that you completed a guided lesson or practice task, open the second case check, and use its documented synthetic answers:

- Product: Mango
- Revenue: BDT 2,640
- Data quality: review the blank region and repeated ID, and document the handling
- Chart: bar chart

Click **Score my follow-up case**, then **Compare with baseline**. Point out that the comparison keeps answer explanations for both cases visible and that both scripted scores are 4/4. Say: “These are two synthetic four-answer checks with a scripted demo setup. The cases have not been reviewed for equal difficulty, and this demo cannot show job-readiness uplift or prove that practice caused a score change.”

### 2:40–3:00 — Evidence plan and close

Say: “Our next step is to get a data practitioner to review the tasks, recruit learners through campus referrals, and run a consent-based practice pilot with a real learning activity between comparable work samples. We will report the actual participant count and paired results with their limitations. We have not demonstrated uplift yet.”

## If something goes wrong

- Product AI is intentionally paused for this preliminary demo. Continue with the local rules-based path shown in the interface.
- If a score is not saved after returning from the lesson, keep the same browser and confirm local site storage is enabled. Do not reset or clear browser data during the presentation.
- If the network is unavailable, the prototype and synthetic CSVs still run locally. The NSDA catalog link may not open; the source notes are included in the project files.
- If the demo state is inconsistent, restart using a fresh browser profile before the presentation and run through once with the script. Do not use real learner records to seed a demo.
