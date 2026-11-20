# SkillBridge — working brief v0.2

For the current Software Engineer public prototype, see the [Render deployment guide](DEPLOYMENT.md). The older discovery brief below is retained as project history.

**Competition:** International AI Builders Congress 2026  
**Showcase date:** December 26, 2026  
**Status:** Early prototype. The team reports a preliminary submission deadline of October 31, 2026; confirm the exact checklist and cutoff in the participant dashboard. We have not yet tested with learners.

## The idea in one sentence

SkillBridge is a prototype that helps a learner exploring one target role choose a practical skill to practice and create a work sample. The role map and job-readiness value remain unvalidated hypotheses.

## Team snapshot and October 31 target

- **Team:** Five people, all beginners with no prior technical experience reported.
- **Starting point:** The team reported that it had not built a project before this collaboration. The current browser prototype is the first product slice.
- **User access:** No learner interviews or usability sessions have happened yet. This is the first discovery priority; internal walkthroughs must be labelled as internal, not user validation.
- **Preliminary deadline:** October 31, 2026, as reported by the team. The public event pages reviewed so far confirm the Congress and its December 26 finale, but do not expose the preliminary form or judging weights. Follow the participant dashboard if it differs from this brief.

### Starter roles for five beginners

Use these as learning responsibilities, not specialist job titles. Pair up on technical work and rotate who explains each part so no one person becomes the only person who understands it.

| Teammate | First responsibility | Small deliverable before Oct 31 |
| --- | --- | --- |
| 1 | Product and user discovery | Contact at least two potential learners and record anonymous notes or clearly report that recruitment is still open. |
| 2 | Bangladesh skills and data evidence | Review the NSDA reference and document the first permitted local job-posting sources; do not claim the small sample is representative. |
| 3 | Browser interface | Walk through the prototype, fix one confusing UI step, and explain the changed files to another teammate. |
| 4 | AI workflow and server | Document that product AI is paused through October 31; review the scaffold and prepare a cost, privacy, and validation decision for after the preliminary submission. |
| 5 | Evaluation and submission story | Keep the assessment rubric, honest status, screenshots/demo notes, and a list of what is still unvalidated. |

Every teammate should use the prototype, read the short project docs, and contribute to the final explanation. If a teammate is more comfortable with a different task, swap responsibilities while keeping all five deliverables covered.

Use the [75-minute team kickoff guide](TEAM_KICKOFF.md) to teach the first walkthrough and share the work.

### Preliminary submission work plan

| Date | Team action | Evidence to save |
| --- | --- | --- |
| Oct 22–23 | Read the participant dashboard; copy the exact submission questions, format, deadline time, and judging rubric. Each teammate invites two suitable learners through a class, lecturer, student club, campus service, or alumni contact. | Dashboard checklist, outreach count, interview consent notes |
| Oct 24–26 | Run short learner walkthroughs if anyone accepts. If no one is available, do five labelled internal walkthroughs and keep recruitment open. | Anonymous feedback or a clearly labelled internal walkthrough log |
| Oct 27–29 | Freeze the narrow demo flow; document architecture, data source limits, the deferred AI scaffold, scoring rubric, privacy, and known failures. | Screenshot or short recording, architecture sketch, provenance record |
| Oct 30 | Assemble the submission using the portal's exact form. Check every claim against evidence; state plainly if learner testing has not happened and product AI is deferred. | Final draft, named owners for each answer, backup demo recording |
| Oct 31 | Submit before the portal's stated local cutoff and save its confirmation. | Submission copy and receipt |

The exact preliminary format is not confirmed in this repository. Start from the [preliminary submission draft](submission/preliminary_draft.md), then fit it to the portal instead of guessing a slide count or video length.

For a repeatable product walkthrough, use the [three-minute demo script](submission/demo_script.md). It is explicitly a synthetic demo and must not be presented as learner validation.

The [impact model](submission/impact_model.md) separates current features, pilot measures, and longer-term employment claims for the submission and pitch.

Use the [Congress requirements tracker](data/competition_requirements.md) to separate public rules from details that still need to be copied from the participant dashboard.

## Problem hypothesis

University students and recent graduates may finish courses without knowing which skills local employers expect or having practical evidence that they can do the work. We need to confirm that this is a real, urgent problem by speaking with learners and hiring-side people before we settle the product scope.

## Initial user and role hypothesis

- **Starting users:** Final-year students and recent graduates in Bangladesh.
- **Starting role:** Entry-level data analyst.
- **Why this is a useful starting point:** One role lets us create a clear, assessable skills map and a practical work sample. We can change the role if discovery shows a stronger fit with the team's skills or users' needs.

## Proposed MVP

1. A learner chooses the target role and enters skills or experience they can show. A CV upload is optional; the first prototype should work without personal documents.
2. SkillBridge compares that evidence with a transparent competency map grounded in job descriptions the team is allowed to use.
3. It explains the largest skill gaps and recommends a short learning path with links and practical exercises.
4. The learner completes a small job-like task or mock interview and receives rubric-based feedback.
5. The same readiness rubric is used before and after the learning sprint so we can report what changed in our pilot.

**Core product claim to prove:** Learners can see what to learn next and produce evidence of relevant skills. Course recommendations alone are not the outcome.

## Prototype status

An interactive first slice is available in [`prototype/`](prototype/). It lets a learner rate four skill areas, complete a four-answer synthetic work sample, get a rules-based practice path, open one of four original guided lessons, save a work sample in the browser, download a Markdown copy to the same device, delete the saved note for the current lesson, and compare a parallel follow-up case with the starting score. Each scored case includes criterion-level answer feedback; missed checks link to a related draft lesson and state the limit of the match. These are unvalidated practice suggestions, not a job-readiness assessment. For the October 31 preliminary demo, the interface exposes only the rules-based path; the optional OpenAI API scaffold is paused and will be reconsidered after the deadline. There is no live job feed. See the [prototype guide](prototype/README.md), [product AI workflow](data/ai_workflow.md), and [AI and contribution provenance record](data/ai_provenance.md).

## Later AI capabilities, after validation

The only AI feature currently scaffolded is an optional practice-plan draft from four self-ratings and a fixed, early competency map. The following are future ideas, not current product capabilities:

- Extract skills and competency levels from permitted job descriptions and map them to a documented skills list.
- Match a learner's stated evidence to those skills and explain the match, including uncertainty.
- Generate more tailored practice plans and rubric-based feedback after the team validates the assessment.

The first version should use a small, reviewed set of job descriptions and a transparent rubric. Do not claim a “top 10%” benchmark unless the team obtains valid, representative data to support it. Keep a human in control of important readiness decisions; this is guidance, not a hiring decision.

## Data-source reality check

The project is aimed at Bangladeshi learners, so the first skills map should be grounded in local evidence. A large API is not automatically the best evidence.

| Source | What we verified | Provisional use |
| --- | --- | --- |
| [Bangladesh NSDA competency standards](https://nsda.portal.gov.bd/pages/static-pages/6922e026933eb65569e25b6f) | The public NSDA catalog includes “Data Science-Analytics and Big Data.” A [published standard copy](https://apromis.app/uploads/Training/3032/1769239573.pdf) identifies it as Level 4. Six unit titles are in [`data/skills_map.csv`](data/skills_map.csv); selected elements from the published copy are summarized for four prototype areas. The detailed text has not been cross-checked against an official current copy or reviewed by a practitioner for entry-level data analyst fit. | Use it as a local competency reference only. It does not prove current employer demand or certify SkillBridge. Review the standard and have a knowledgeable person check every adapted exercise before making job-readiness claims. |
| Local public job postings | Five career pages were logged on Oct 22, 2026 with links and minimal role metadata only. One Data Analyst Intern page displayed two vacancies but no posting date; one Junior Data Analyst role appears historical; two are adjacent internships; one Data Analyst role requires 3+ years. Terms and target-role fit remain unreviewed; no skill text was extracted. | Have a teammate review terms and current vacancy status. Find a small sample of directly relevant junior roles from permitted sources. These five heterogeneous leads are not representative evidence of entry-level demand. |
| [Adzuna API](https://developer.adzuna.com/swagger/spec/test2.json) | Its current API specification requires an app ID and key, and its listed country codes do not include Bangladesh. Its [terms](https://developer.adzuna.com/docs/terms_of_service) also limit uses beyond personal search, publishing listings, and personal or academic research. | Do not depend on Adzuna for Bangladesh job demand. Recheck coverage and terms if the team later chooses a supported country or receives written permission. |
| [O*NET Web Services](https://services.onetcenter.org/about) | O*NET describes the U.S. economy. API use requires developer registration and credentials; using its data requires attribution and following its license. | Optional reference for organizing occupation skills, with its U.S. scope clearly labeled. It cannot by itself establish demand in Bangladesh. |
| [Lightcast Open Skills](https://docs.lightcast.io/lightcast-api/docs/api-access) | Free public-good access is subject to approval; the documented free access includes up to 50 skill-extraction requests per month. | Optional taxonomy if access is approved. Do not make the build depend on receiving approval. |
| Coursera Partner API | Team access and applicable terms have not been confirmed. | Do not make this an MVP dependency. Begin with a small, reviewed list of learning links and credit each source. |
| GitHub Archive | It tracks public GitHub activity rather than local job vacancies. | Defer it; it does not answer the MVP's first question about skills required in target jobs. |

**Current MVP data plan:** NSDA unit titles and selected elements are competency references only. Five local career pages are retained as links with minimal metadata pending terms and role-fit review; none has been mapped to skills. GarirHat displayed two Data Analyst Intern vacancies on October 22, but its posting date and linked terms remain unavailable. One Junior Data Analyst role appears historical, so it is not counted as current demand. Cross-check the detailed standard, check each job source's terms, compare multiple current junior postings for the target role, and have a practitioner review each mapped skill before using it in recommendations. If reuse permission is unclear, keep only the source link for manual review and do not copy its content into the app.

## Evidence we will collect

- Short interviews about how target learners currently choose skills and courses, and what blocks them from proving readiness.
- Completion rate for the learning sprint and practice task.
- Before-and-after scores on an applied spreadsheet artifact using the draft [`data/applied_task_rubric.md`](data/applied_task_rubric.md), once a practitioner has reviewed the task and rubric.
- Learner feedback on whether the plan was clear and useful.

No learner evidence has been collected yet. The current four-answer app score is secondary product evidence, not the primary job-readiness measure. We will state the actual pilot size and limitations. We will not present an internal walkthrough or a small team's pilot as proof of general job-placement impact.

Because the Congress brief asks for demonstrated job-readiness uplift, use [`data/pilot_plan.md`](data/pilot_plan.md) to plan a later learner pilot. The planned primary measure is an applied spreadsheet artifact scored with the draft [`data/applied_task_rubric.md`](data/applied_task_rubric.md); the current prototype's four-answer scores are secondary and do not demonstrate uplift. The task versions and lesson still need practitioner review for role relevance and comparable difficulty, and learners need a real practice activity between baseline and follow-up. Before scoring participant artifacts, the team can practice the anchors with the clearly synthetic [`data/applied_task_rater_calibration.md`](data/applied_task_rater_calibration.md) examples.

If the later applied-task pilot proceeds, record only consented, anonymous scores in [`data/applied_task_results_template.csv`](data/applied_task_results_template.csv), following its [guide](data/applied_task_results_guide.md). Keep the prototype's four-answer check separate in [`data/pilot_results_template.csv`](data/pilot_results_template.csv). Do not turn internal rehearsals into learner results.

## First discovery exercise

Speak with 3–5 people who fit the proposed learner group. Ask these questions before showing them the idea:

1. What role are you trying to get, and what makes you think you are ready for it?
2. Tell me about the last time you tried to learn a skill for a job. What did you do?
3. How do you decide which courses, videos, or projects are worth your time?
4. What is hardest about showing an employer that you can do the work?
5. What have you already tried to solve that problem?

Write down exact examples and repeated pain points, not just whether someone says they like the idea. Do not collect CVs, phone numbers, or other personal details for this exercise.

## Provisional build sequence after the preliminary submission

| Window | Milestone | Evidence to keep |
| --- | --- | --- |
| Nov 1–7 | Recruit and interview target learners; revise the role and first competency map | Anonymous notes and documented scope decision |
| Nov 8–16 | Complete one trustworthy flow: ratings → grounded practice path → practical spreadsheet assessment | End-to-end build with reviewed examples and an artifact scoring guide |
| Nov 17–30 | Run a small learner pilot; improve confusing or weak parts | Actual participation count, rubric scores, limitations |
| Dec 1–12 | Stabilize the demo, documentation, deployment, and AI/data disclosure | Reproducible product and disclosure pack |
| Dec 13–25 | Rehearse with a backup recording and rehearse honest Q&A | Timed pitch, demo checklist, backup |

This is a planning estimate based on the December 26 event date. We must adjust it if the participant dashboard gives a submission deadline or official build schedule.

## Open decisions

- Which learners the team can recruit for a short test; use [`data/learner_test_guide.md`](data/learner_test_guide.md) to invite them.
- Exact preliminary form, cutoff time, judging weights, and demo expectations from the participant dashboard.
- After October 31, whether to revisit any product AI integration. The preliminary demo is rules-based; no provider is selected. Review cost, data-use terms, learner notice, and output validation before changing this. See [`data/ai_workflow.md`](data/ai_workflow.md).
- Which local job-posting sources permit the intended use; document their terms before collecting requirements.

## Working principles

- Build a narrow, working path before adding more roles or features.
- Explain every AI output and disclose what AI and other tools contributed.
- Check generated feedback against a rubric; do not present guesses as facts.
- Use data the team is allowed to use, minimize personal data, and get consent for user testing.
- Keep evidence for every impact claim.
- Follow the Congress AI policy: document prompts, models, data, and AI workflows; validate outputs; do not present simulated or untested results as real performance. See the [official AI usage policy](https://cloudcampbd.com/events/ai-builders-congress/policies/ai-usage).

## Session log

### October 22, 2026 — First evidence-focused prototype

- Added a browser-based learner flow with a rules-based practice plan, a synthetic starting case, and a parallel synthetic follow-up case.
- Documented the four answer checks and answer keys in [`data/assessment_rubric.md`](data/assessment_rubric.md).
- Verified the sample totals by hand: Starting case, Tea at BDT 1,710; follow-up case, Mango at BDT 2,640. Both totals count each displayed row and separately flag the repeated ID for review.
- Still open at this point in the work: confirm the participant dashboard deadline and rubric; validate the target learner and job role; review the assessment with people who hire or work as data analysts; connect a real AI component after the data and rubric are grounded.
- Next action at that point: have one target learner try the prototype, record confusion and feedback in `data/interview_notes.csv`, and share the team's size and skills. The later team update below supersedes that next step.

### October 22, 2026 — Team and preliminary-submission update

- Team reports five members, all beginners, no previous project build, no learner contacts yet, and a preliminary submission due October 31. The deadline is recorded as team-provided; exact portal requirements still need to be copied from the dashboard.
- Added five starter responsibilities and a nine-day submission plan, with instructions to label internal walkthroughs honestly.
- Added a 10-minute learner outreach and consent guide. No learner feedback has been collected yet.
- Scaffolded an optional server-side OpenAI practice-plan route for a later comparison. The preliminary browser UI has no AI button and does not call this route; product AI is deferred until after October 31.
- Added `data/ai_workflow.md` and a versioned prompt so model, prompt, inputs, output checks, cost, and limitations can be disclosed for the competition.
- No external API call has been made. A localhost smoke check later in this session returned HTTP 200 for the main page, CSS, app JavaScript, lesson page and script, and both case CSVs; `/api/status` reported AI disabled. This did not verify browser interactions, local saving/downloading, or the optional AI route. Any later AI activation needs a separate provider, cost, privacy, learner-notice, and validation decision.
- Added six NSDA Level 4 unit-title references to `data/skills_map.csv`. Four overlap with the prototype areas at title level; the detailed performance criteria, role fit, and exercise alignment remain unreviewed. These rows are not job-posting evidence.
- Added a Bangla learner invitation and a referral route through lecturers, class representatives, clubs, alumni, and campus career services; no learner has participated yet.
- Added a pilot plan for the Congress ask, requiring practitioner review, comparable tasks, a real learning sprint, consent, and actual paired observations before reporting improvement.
- Added four original draft guided lessons with knowledge checks and local work-sample notes linked from the rules-based path. The notes can now be downloaded as Markdown to the learner's device; this file is learner-created and not scored. The lesson content has not been reviewed by practitioners or learners.
- Added a three-minute synthetic demo script that clearly separates product walkthroughs from learner evidence.
- Added a Congress AI provenance record covering assistant-authored code/content, the optional product model path, synthetic data, source mapping, missing review, and the need to record external contributions.
- Added an empty pilot-results CSV and a privacy/analysis guide for any later consented cohort; it contains no participant records.
- Added a practitioner-review invitation in Bangla and English plus an empty feedback template; no practitioner has reviewed the project yet.
- Split the applied-task participant prompt and consent details into a shareable brief, separate from the private scorer rubric and answer key. The team must set the results-deletion date before using the brief; no learner session has happened yet.
- Clarified the preliminary submission draft so the four-question synthetic demo is not confused with the later applied-task pilot measure; added a short summary for adaptation to the participant portal's actual fields and word limits.
- Updated the learner flow to call the four fixed questions a synthetic case check, removed the pre-answer link to scorer answers, removed an unsupported claim that the two cases are equally difficult, clarified the data-quality prompt, and corrected the AI/privacy footer for the October 31 rules-based demo.
- Synced the preliminary demo script with the updated case-check labels and added a rehearsal checklist that checks the saved state and makes clear that scripted scores are not learner evidence.
- Recomputed both synthetic applied-task forms from their current CSVs and documented the shared structure plus the differences a practitioner should examine before anyone treats their scores as comparable.
- Updated the practitioner-review question to call attention to the exact differences between the two candidate forms, so the reviewer can suggest a concrete revision rather than give a vague equivalence judgment.
- Smoke-checked the local server's static demo routes and AI-disabled status on October 22. This does not cover interactive browser behavior, lesson storage/downloads, or the optional AI API route.
- Drafted a Bangla participant-brief translation and a line-by-line language review sheet for the future applied-task pilot. Both mark the translation as unapproved until a fluent speaker completes the review.
- Logged five local employer career pages as pending source reviews. Only links and minimal role metadata are stored; GarirHat displayed two Data Analyst Intern vacancies on October 22 but has no posting date, the direct junior role is historical, two are adjacent internships, and one is a senior Data Analyst role. Terms and role fit remain unreviewed; no skills were extracted into the map or product.
- Checked a potential no-cost Gemini API route for Bangladesh. It is not integrated because Google's free-tier data-use terms require a separate team/privacy decision and learner-facing notice.
- Added an impact model that distinguishes prototype outputs, pilot-level task outcomes, and longer-term employment/economic hypotheses; no impact results are claimed.
- Rechecked the public Congress pages: the AI provenance policy is public, but the public pages reviewed do not show the preliminary form or Congress judging weights. A rubric found for a different CloudCamp event is not being treated as this Congress rubric.
- Next action: copy the exact preliminary form/rubric from the participant dashboard and ask each teammate to invite two potential learners.

### October 22, 2026 — Criterion feedback and submission sync

- Added fixed-rule explanations for all four scored criteria. After a follow-up score, the learner can review both starting-case and follow-up feedback.
- Missed checks now link to a related draft lesson and state the limit of that link, so practice guidance is available without presenting the answer check as a competency diagnosis.
- Updated the case rubric, impact model, preliminary draft, and demo script to describe the feature without calling it validated.
- JavaScript syntax checks passed for `prototype/app.js`, `prototype/lesson.js`, and `server.mjs`. The local `file://` page could not be inspected through the available browser interface, so visual review remains open.
- No learner or practitioner feedback has been collected, and no product AI API request has been made.
- Added a count-only outreach log beside the learner invitation and consent guide. The log is an empty operational aid, not learner research data.
- Added a provisional trace from each self-rated competency through its draft lesson to the scored case item. It makes the current gaps explicit: the four-answer score does not directly assess programming or learner-produced data artifacts. Added this mapping as a prompt in the practitioner review guide; it has not been reviewed yet.

### October 22, 2026 — Preliminary product AI decision

- The October 31 preliminary demo uses the local rules-based practice path; product AI will be revisited after the deadline.
- Removed the AI request button and availability check from the preliminary browser flow. The OpenAI server route and prompt remain as a deferred scaffold; no API key is configured and no product API call has been made.
- Updated the demo script, kickoff guide, preliminary draft, and provenance notes to explain this decision and avoid presenting the scaffold as an active feature.
- Added a source-backed Congress requirements tracker that records the official AI and event terms while leaving dashboard-only submission details marked as unconfirmed.
- Added a draft, artifact-based assessment rubric and separate practice dataset to prepare for a later learner pilot. The four-answer app score is now explicitly secondary; no learner result is claimed.
- Expanded the provisional NSDA mapping with selected performance elements from a published copy. The exact detailed text, role fit, and task alignment still need official-source cross-check and practitioner review.
- Added a downloadable practice CSV and draft spreadsheet formulas to the data-preparation lesson. All three synthetic datasets have 12 rows; their answer-key totals were recalculated from the CSVs. The lesson JavaScript passed a syntax check; no browser or learner review has occurred.
- Added an applied-task score template that preserves two raters' criterion scores, records case order and scoring blinding, and remains empty until a consented, practitioner-reviewed pilot.
