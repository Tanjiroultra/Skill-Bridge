# AI and contribution provenance record v0.1

**Project:** SkillBridge  
**Record date:** October 22, 2026  
**Purpose:** Working disclosure for the International AI Builders Congress. Update this record whenever the team adds an AI model, dataset, generated content, coding assistant, automation, mentor, or other external contribution.

The Congress AI Usage & Provenance Policy allows AI-assisted work, requires teams to explain and document AI tools, models, prompts, datasets, workflows, and external contributions, and requires validation. It prohibits fabricated results and misleading demos. This file records current known use and calls out missing evidence; it is not a claim that all generated content has been independently validated.

## AI use in building the project

| Use | Tool/model recorded | Inputs and workflow | Output used in SkillBridge | Review status |
| --- | --- | --- | --- | --- |
| Product planning and software authoring | OpenAI Codex coding assistant. The exact model/deployment identifier is not recorded in the project files. | Team brief and follow-up instructions in this Codex task were used to draft the product plan and create/edit the browser prototype, local Node server scaffold, data notes, kickoff material, pilot plan, and demo script. | Files in `prototype/`, `server.mjs`, `data/`, `README.md`, `TEAM_KICKOFF.md`, and `submission/`. | No learner or practitioner review. A localhost smoke check on October 22 returned HTTP 200 for the static app, lesson files, and two case CSVs; `/api/status` reported AI disabled. Browser interactions, local saving/downloading, and the optional AI API route have not been runtime-verified. The team must review the files, understand the demo, and correct or remove anything it cannot explain. The task conversation contains the original prompts; a complete turn-by-turn prompt transcript is not duplicated in this repository. |
| Synthetic examples, assessments, and participant translation | OpenAI Codex coding assistant; exact model/deployment identifier not recorded in the project files. | Synthetic order tables, a practice case, and a draft artifact task/rubric were prepared for a small data-analysis exercise. A Bangla translation draft of the participant brief was generated from the English brief. Intentional missing values and a repeated order ID are included. | `data/sample_orders.csv`, `data/sample_orders_followup.csv`, `data/sample_orders_practice.csv`, `data/assessment_rubric.md`, `data/applied_task_rubric.md`, `data/applied_task_participant_brief_bn.md`, and the lessons in `prototype/lesson.js`. | The A/B and practice totals were recalculated from the CSV rows when the applied rubric was drafted. The Bangla translation has not been reviewed by a fluent speaker and must not be used for consent or a session until that review happens. The task forms have not been assessed by a practitioner or validated as equal in difficulty. The artifact rubric and spreadsheet lesson are drafts, not validated measures. All rows are synthetic; they are not learner, employer, or market data. |
| Competency and job reference mapping | OpenAI Codex assisted with summarizing and organizing source notes. | Public NSDA catalog and a published Level 4 standard copy were used to identify six occupation-specific unit titles and summarize selected unit elements. Five employer career pages were accessed on 2026-10-22 and logged with links and minimal role metadata only; no posting text or skills were extracted. | `data/skills_map.csv`, `data/job_postings.csv`, `data/README.md`, and `data/applied_task_rubric.md`. | The detailed unit elements are summarized from a third-party-hosted published copy and have not been cross-checked against an official current copy. The job pages have not been mapped to skills; one current Data Analyst Intern page, one historical junior role, two adjacent internships, and one senior role do not form a representative current entry-level sample. Target-role fit, task alignment, source terms, and vacancy status are not human-reviewed; there is no NSDA endorsement. |

## AI use inside the product

The optional product feature is an OpenAI Responses API call for an AI-drafted practice plan. It is separate from the local rules-based path.

- **Model default:** `gpt-6-luna`; `OPENAI_MODEL` can select another compatible model.
- **Prompt:** [`../prototype/ai_prompt_v1.txt`](../prototype/ai_prompt_v1.txt), version 1.
- **Input:** four numeric self-ratings and fixed early skill descriptions/task examples in `server.mjs`.
- **Output:** one to three structured practice tasks, returned as JSON and checked for shape, allowed skill IDs, lengths, duplicates, and basic consistency with ratings.
- **Data:** no CV, name, contact information, work-sample answers, or learner evidence is sent.
- **Status and preliminary decision:** no API key has been configured and no product AI API call has been made. The October 31 preliminary demo uses the local rules-based path; the prototype UI keeps product AI paused through that date. Revisit whether to integrate any product model after October 31. Do not present this feature as active or validated.
- **Local path:** transparent rules in `prototype/app.js` generate the practice plan; the preliminary browser flow makes no product AI request.
- **Future provider review:** OpenAI and Google's Gemini API remain possible technical options, but no provider is selected for a future version. Compare current costs, data-use terms, and access before deciding; add a learner-facing notice and choice before any real learner data is sent. See `ai_workflow.md`.

See [`ai_workflow.md`](ai_workflow.md) for the request flow, privacy notes, costs, and official OpenAI references.

## Data sources and outside contributions

- The practice CSVs are synthetic and authored for this prototype; they contain no real people or real employer records.
- Competency mapping points to the [NSDA catalog](https://nsda.portal.gov.bd/pages/static-pages/6922e026933eb65569e25b6f) and a [published copy of the Level 4 standard](https://apromis.app/uploads/Training/3032/1769239573.pdf). Five employer careers pages are stored as links and minimal role metadata pending terms and role-fit review; no skills were extracted, and no representative job-posting sample, API feed, interview dataset, or learner dataset has been collected.
- No learner, practitioner, mentor, NRB, or other external advisor has contributed to the project so far. If any person does contribute, record their role, date, contribution, and consent to be acknowledged before using their words or work.
- Team member names, roles, and contributions should be added to the final presentation after the team agrees on the record.

## What is still needed before final submission

1. Record the exact model/version shown by the coding assistant if available from the task history; do not guess it. Preserve the relevant task prompts and outputs as project provenance if the competition requests them.
2. Have a data practitioner review the competency mapping, lesson content, task cases, and scoring rubric. Record changes and reviewer role.
3. Ask learners for consent before collecting feedback. Keep their contact details outside this repository and report only the evidence they agreed to share.
4. Update this file with any new AI model, API use, prompt version, data source, human review, external contribution, or validation result.
5. Disclose that the current four-answer synthetic score is not a validated hiring assessment and that no job-readiness uplift has been demonstrated until real paired pilot evidence exists.

## Competition policy reference

- [International AI Builders Congress AI Usage & Provenance Policy](https://cloudcampbd.com/events/ai-builders-congress/policies/ai-usage) — version 1.1, published May 12, 2026.
