# SkillBridge data collection

This folder is for a small, source-tracked research sample. The first role is still a hypothesis; do not fill the template until the team confirms the role and checks that the source permits the intended use.

`sample_orders.csv` and `sample_orders_followup.csv` are the prototype's two synthetic answer-check cases. `sample_orders_practice.csv` is a separate synthetic spreadsheet exercise for the draft data-preparation lesson and future pilot. Their blank regions, blank units values, and repeated order IDs are intentional exercises; none are real sales records. The answer-check cases count each displayed row in the product total while separately flagging the repeated ID for review.

See [`assessment_rubric.md`](assessment_rubric.md) for the prototype's four answer checks and their limitations. The app quiz is not the primary outcome for a later learner pilot. The draft [`applied_task_rubric.md`](applied_task_rubric.md) defines a more practical spreadsheet artifact, with a separate practice dataset, an answer key, and a scoring form for future practitioner review. Give participants only the [English participant brief](applied_task_participant_brief.md) or, after fluent-speaker review using the [translation review checklist](participant_brief_translation_review.md), the [Bangla translation draft](applied_task_participant_brief_bn.md), plus one case file. Fill in the agreed results-deletion date before sharing either version. Keep the scorer rubric, calibration examples, and answer keys private until the activity is complete. Use the synthetic [`applied_task_rater_calibration.md`](applied_task_rater_calibration.md) examples to practice applying the draft scoring anchors; these are not learner results. The rubric is not a validated hiring assessment.

For the prototype's separate four-answer checks, use [`pilot_results_template.csv`](pilot_results_template.csv) with its [field and analysis guide](pilot_results_guide.md). For the planned applied-task outcome, use [`applied_task_results_template.csv`](applied_task_results_template.csv) and its [guide](applied_task_results_guide.md). Both templates start empty; do not enter results from internal walkthroughs as learner results.

For recruitment before a learner session, use the count-only log in the [learner test guide](learner_test_guide.md). It tracks outreach volume without names or contact details; outreach counts are not learner research results.

For a review of task realism and scoring, use the [practitioner review guide](practitioner_review_guide.md) and its empty [review template](practitioner_review_template.csv). Do not describe the work as practitioner-reviewed unless a review actually happens and the reviewer agrees to anonymous attribution.

## Job-posting template

Add one row to `job_postings.csv` for each relevant posting. Keep only fields needed to understand role requirements. Store a link and short paraphrases instead of copying full job descriptions. Check the source's terms before saving or using any content in the app.

The first sample should be small and manually reviewed. It can help us identify repeated requirements, but it is not a representative labor-market survey or a five-year forecast.

Five employer career pages are recorded for manual review as of October 22, 2026. The records retain only links and minimal role metadata; no job-description text or skills have been copied into the map or app. The [GarirHat Data Analyst Intern page](https://www.garirhat.com/careers/data-analyst-intern) displayed two vacancies on the access date, but its posting date is not shown and its linked terms page was unavailable. Another page contains a Junior Data Analyst (SCM) role, but a related LinkedIn listing says applications are closed, so it is a historical comparator only. The Ledgercross and Srijoni roles are adjacent internships, not Data Analyst roles. The Optimizely Data Analyst posting requires 3+ years and is a senior comparator, not an entry-level vacancy. Role relevance and reuse terms remain unreviewed. These heterogeneous leads do not form a representative labor-market sample. Do not use them to infer or rank entry-level skills until a teammate reviews source terms and confirms role fit; compare a broader set of directly relevant junior postings.

## Skill-map template

Add one row to `skills_map.csv` for each normalized skill requirement. `source_job_ids` should connect a skill to the postings where the team observed it. The competency standard or taxonomy field should cite a local or recognized source when available. Keep an evidence summary in your own words and have a teammate review each row before using it in recommendations.

### Published-standard reference rows

The six `Published competency standard copy (third-party host)` rows record occupation-specific unit titles for **Data Science - Analytics and Big Data in the ICT Sector, Level 4**. The official NSDA catalog lists the qualification. The detailed copy used for element summaries is hosted by APROMIS, and we could not retrieve or cross-check an official NSDA-hosted copy during this review. Search results identify the published copy's code as `CS-ICT-DSABD-L4-EN-V1`; its version and current status remain unverified.

The published standard lists these six units: business domain and data, statistical methods, programming for data science, data preparation and visualization, machine learning, and big data. The first four titles overlap with the prototype's early skill areas; machine learning and big data are outside the current prototype.

The team has recorded unit titles and summarized selected performance elements from the published copy in `skills_map.csv`. The exact detailed text has not been cross-checked against an official current copy, mapped to current employer demand, or reviewed by a subject-matter expert for entry-level data analyst fit. The draft [`applied_task_rubric.md`](applied_task_rubric.md) links its table, data-quality log, chart, and interpretation to selected elements in two units, but the mapping remains a hypothesis. This is not a complete representation of the standard, and it is not an NSDA endorsement or certification of SkillBridge. The standard also contains broader competencies not represented in these six occupation-specific rows. `human_reviewed` therefore remains `No`.

- [NSDA catalog entry](https://nsda.portal.gov.bd/pages/static-pages/6922e026933eb65569e25b6f)
- [Published standard copy](https://apromis.app/uploads/Training/3032/1769239573.pdf)

The standard-reference rows have blank `source_job_ids`; they remain distinct from job evidence. None of the five job pages has been mapped to a skill because reuse terms have not been reviewed. Do not add employer requirements to SkillBridge until a teammate checks the terms and confirms target-role relevance.

## Privacy and provenance

- Do not add applicant CVs, names, email addresses, phone numbers, or other personal data here.
- Do not add API keys or credentials to these files or to Git.
- Keep a source URL, access date, and reuse basis for every posting.
- Label uncertain extractions as uncertain; do not let an AI guess silently become a required skill.
- If reuse permission is unclear, keep only the source link for manual review and do not copy the source's text into the product.
