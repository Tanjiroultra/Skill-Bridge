# SkillBridge — preliminary submission draft

**Status:** Working draft based on the information currently available. Replace or reorder sections to match the participant dashboard. Do not submit the bracketed items until confirmed.

## Copy-ready project summary

Adapt this summary to the portal's actual question and word limit:

> SkillBridge is an early browser prototype for Bangladesh university students and recent graduates exploring entry-level data analyst work. Learners rate four skill areas, receive a transparent rules-based practice path, open a short draft lesson, and try synthetic spreadsheet exercises. The October 31 demo uses local rules only; no product AI API is connected. We have not yet reached learners or had a practitioner review the skill map, lessons, or tasks, and we have not demonstrated job-readiness uplift. Our next step is to recruit learners for short, consent-based usability sessions and have an analytics practitioner review a practical work-sample task. Before making an uplift claim, we plan to run a pilot with a real learning activity between reviewed tasks and report the actual results and limitations.

## Project name

SkillBridge

## One-line description

SkillBridge helps Bangladesh university students and recent graduates exploring entry-level data analyst work identify a practical skill to practice next and create evidence of what they can do.

## Problem we are exploring

Many learners may finish classes or online courses without a clear way to connect what they know to a target job or show practical evidence to an employer. We are treating this as a problem hypothesis, not a proven finding: we have not yet interviewed target learners or hiring-side reviewers. Before the preliminary deadline, we will try to recruit learners for short, consent-based prototype walkthroughs and record anonymous feedback.

## Who it is for

Our provisional starting user is a final-year university student or recent graduate in Bangladesh who is exploring entry-level data analyst work. We chose one role so we can create a small competency map and a concrete, assessable practice task. We will revise the user or role if discovery gives us better evidence.

## Proposed solution

SkillBridge gives a learner a short path from self-assessed skill areas to an evidence-producing practice task:

1. The learner rates four data-analyst competency areas.
2. The prototype provides a transparent local-rules path based on those ratings.
3. For the October 31 preliminary demo, the practice path uses local rules only. The team has paused product AI until after the preliminary deadline.
4. The learner can open a short guided lesson with a worked example, a knowledge check, and a work-sample prompt. A non-sensitive note can be saved in the browser, downloaded as a Markdown work-sample file to the same device, or deleted for that lesson. The file is learner-created and is not assessed or certified.
5. After practice, the learner may take a parallel synthetic exercise so we can compare a few task answers. After each scored case, the prototype explains the expected answer for each criterion using fixed rules. Missed checks link to a related draft lesson and disclose what the check does not measure. This comparison and feedback are still unvalidated prototype features.

The first prototype does not use live job scraping, a vector database, external course recommendations, or CV uploads. It includes four draft original lessons that have not yet been reviewed by practitioners or learners. We are keeping the first version narrow while we validate the task and skill map.

## AI use and safeguards

For the October 31 preliminary demo, the product uses a transparent local rules-based practice path and makes no external product AI API request. The optional OpenAI Responses API scaffold is not configured and is not exposed in the preliminary browser flow. The team will revisit whether to use a product model after October 31; no provider has been chosen for that later decision. AI-assisted software authoring, synthetic examples, competency reference mapping, and review status are recorded in [`../data/ai_provenance.md`](../data/ai_provenance.md).

If the team later chooses to activate a model, we will first review its cost and data-use terms, add a clear learner notice and choice, and record the model, prompt, inputs, output checks, and limitations in [`../data/ai_workflow.md`](../data/ai_workflow.md), following the Congress AI Usage & Provenance Policy.

## Data and evidence plan

- The practice data is synthetic and contains intentional missing values and a repeated ID. It is not a real employer or learner dataset.
- We recorded six occupation-specific unit titles from the Bangladesh NSDA Level 4 Data Science - Analytics and Big Data standard as an initial local reference and summarized selected elements from a published copy. Four overlap with current prototype labels at title level. We have not cross-checked the detailed text against an official current copy, had a practitioner validate fit for entry-level data analyst work, or compared these titles with employer demand. This is not NSDA certification or endorsement of SkillBridge.
- We logged five local employer career pages for manual source review, keeping only links and minimal role metadata. The set includes one Data Analyst Intern page that displayed two vacancies on October 22 but has no posting date, one historical Junior Data Analyst role, two adjacent internships, and one Data Analyst role requiring 3+ years. Terms and target-role fit need teammate review, so no skill text has been extracted into the map or product. These pages are not a representative sample of entry-level demand. We will seek directly relevant current junior postings and compare them only when their terms permit the intended use.
- We will keep source URLs and short paraphrases, not republish full job descriptions without permission.
- We will ask learners for consent before a short test and record anonymous notes only. We will not collect CVs or contact details for the prototype.

## How we will evaluate it

The current prototype includes two four-question cases with synthetic data. They support a product walkthrough only: they are not a validated job-readiness assessment, they do not directly assess a finished spreadsheet artifact, and the two cases have not been reviewed for equal difficulty. No learners have used the prototype, so there are no learner scores or feedback to report. The draft [`applied_task_rubric.md`](../data/applied_task_rubric.md) describes a separate spreadsheet-artifact task for a future pilot; it also needs practitioner review. Before reporting any performance change, we plan to review the tasks and learning activity, run a consent-based pilot with a real practice period between cases, and report actual paired results with their limitations. We will not describe synthetic demo scores as learner results or claim that SkillBridge caused job-readiness uplift or job placement.

## Current progress

- A browser prototype exists with four self-rated skill areas, a transparent local-rules plan, four draft guided lessons, synthetic baseline and follow-up cases, a scoring rubric, fixed-rule explanations for each scored criterion, and a local Markdown download for learner-written work-sample notes.
- On October 22, the local server returned HTTP 200 for the main page, CSS, app JavaScript, lesson page and script, and both case CSVs; `/api/status` reported AI disabled. Browser interactions, local saving/downloading, and the optional AI API route have not been runtime-verified. No API key has been configured or product AI call made.
- A draft spreadsheet artifact task, separate practice data, and 0–10 scoring rubric are prepared for a later consent-based pilot. They have not been practitioner-reviewed or learner-tested; there are no pilot results.
- An AI and contribution provenance record documents assistant-authored project work and marks the missing human review; both pilot-result templates are empty and contain no learner data.
- The team has five members and reports that all are beginners. This is the team's first project build.
- No target learners have been reached yet. User validation is an immediate next task. If we cannot recruit someone before the preliminary deadline, we will report that plainly and label any team walkthrough as internal.

## What we need to learn next

1. Do target learners recognize this as a real problem they have tried to solve?
2. Does the one-role skill map make sense for Bangladesh entry-level data analyst work?
3. Can a learner understand and complete the synthetic task without coaching?
4. After October 31, should the team test a model-drafted path against the local rules-based plan, and what evidence would justify adding it?
5. What does the official dashboard require for the preliminary submission and later final judging?

## Team responsibilities

The five starter responsibilities are in the project README. All team members will review the user flow and be able to explain the data, AI workflow, evaluation limits, and their own contribution.

The click-by-click synthetic walkthrough is in [`demo_script.md`](demo_script.md). It shows the current local rules-based path and must be described as a product demo, not learner validation.

The impact chain, sustainability hypotheses, and competition-safe outcome wording are in [`impact_model.md`](impact_model.md). No job-readiness or economic uplift has been demonstrated yet.

## Roadmap

- **By October 31:** Match this draft to the portal requirements, recruit initial learner feedback if possible, and submit an honest description of the prototype, AI status, evidence plan, and limitations.
- **November:** Validate the target learner and role; refine the competency map, practice tasks, AI output review, and learner pilot.
- **December:** Stabilize and document the product; rehearse a truthful live demo and prepare a backup recording before the December 26 Congress.

## Items to confirm before submission

- [ ] Exact form fields, file types, and local submission cutoff from the participant dashboard.
- [ ] Official Congress judging rubric and presentation expectations.
- [ ] Team reviewed the current Congress terms on IP and public display; demo and submission contain no private learner information.
- [x] Preliminary demo mode: local rules-based path only through October 31. Revisit product AI after the deadline; no provider is selected and the API scaffold is not active.
- [ ] Any learner feedback collected and consented to before the deadline; if none, say so.
- [ ] Team member names and final responsibility assignments.

## Outreach note for the team

If you do not know a learner personally, ask a lecturer, class representative, club organizer, department group administrator, alumni contact, or campus career service to forward the invitation in [`../data/learner_test_guide.md`](../data/learner_test_guide.md). Ask them to share it; do not ask for a student's phone number or scrape a group. One learner is enough to find usability problems, but it is not enough to claim job-readiness uplift. If nobody responds by the submission date, include the prototype and an honest validation plan without inventing feedback.
