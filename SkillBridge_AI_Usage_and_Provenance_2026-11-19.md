# SkillBridge — AI Usage, Workflow & Provenance Record

**Competition:** International AI Builders Congress 2026  
**Challenge:** SkillBridge — Reskilling pathways bridging education to industry demand  
**Record date:** 19 November 2026  
**Status:** Preliminary-submission disclosure; based on the current team-reported implementation. The team must confirm the inventory against the actual repository, settings, and contributor records before submission.

## 1. What SkillBridge does

SkillBridge is an early AI-assisted career-learning prototype. Its current active track targets **Software Engineer** and begins with C++ programming. It combines a rules-based competency assessment and personalized curriculum priorities with generative-AI programming practice and formative feedback. The roadmap has five common phases; Backend Development, Cloud/DevOps, and AI Integration are **optional future specializations**, not the primary career.

This is **not** a validated hiring assessment, employment predictor, or proof of improved job readiness. An internal team-member learner evaluation is being arranged; results must be added only after they are collected and checked.

## 2. AI used to develop the product

| Tool / contributor | How it was used | Human responsibility / evidence |
| --- | --- | --- |
| **OpenAI ChatGPT** | Product planning, evaluation of challenge alignment, learning-experience design, bug reports, implementation instructions, narration, and preliminary submission drafts. | Team members determined scope, supplied requirements, manually reviewed the user experience, and decided what to implement and submit. Relevant conversation history supplies draft and decision provenance. |
| **OpenAI Codex coding assistant** | Created and revised frontend/backend code, curriculum structures, navigation, AI services, UI fixes, and test scripts in response to team instructions. | The team reviewed reported outcomes and manually checked key flows. The coding assistant's test results are *tool-reported*, not an independent audit. The team reported using a GPT-6.1 Sol configuration for development; confirm exact selected model(s) from Codex history if a model-level inventory is requested. |
| **GroqCloud-hosted model** | This is an **in-product AI service**, described below, not the primary coding assistant. | Team configured the server-side integration and manually confirmed live exercise generation. |

The team used AI assistance extensively; it would be misleading to describe all code, tests, lesson text, or submission prose as written entirely without AI. Team-member roles and any other tools or human contributors should be recorded separately if applicable. No mentor, NRB, external practitioner, or independent reviewer is confirmed in this record.

## 3. AI operating inside the current prototype

**Provider:** GroqCloud  
**Model identifier reported by the team:** `openai/gpt-oss-120b`  
**Backend:** Node.js, with the current AI service modules reported as `services/cpp-ai.mjs` and `services/cpp-review.mjs`  
**Endpoints:** `POST /api/cpp/plan` for exercise generation and `POST /api/cpp/review` for solution feedback.

| Capability | Input and processing | Output and limits |
| --- | --- | --- |
| **Personalized AI practice** | Assessment-derived competency/weakness information and task-generation instructions are sent by the backend to GroqCloud when the learner requests a plan. | Typically three tailored programming exercises. The interface prevents duplicate requests and maintains saved/archived learner work. Generated tasks require critical review; they are not externally verified course content. |
| **AI solution review** | Learner-entered programming solutions and relevant exercise context are submitted for model review. | Formative comments about strengths, possible bugs, hints, and suggested tests. **No compilation or execution** of learner code; comments are not proof of correctness. A recent live end-to-end review was **not independently confirmed** for this record. |
| **Competency scoring and roadmap priority** | Four confidence ratings and a 16-question C++ diagnostic across eight topics are scored against fixed rules and topic mappings. | Recommendations, priority ordering, progress, and follow-up comparisons are **deterministic application logic**, not AI predictions or an industry-validated readiness score. |

**System flow:** learner assessment → local rule-based topic scoring → roadmap/available lessons → optional AI practice request → Node.js backend → GroqCloud model → generated exercises → learner solution → optional AI review → follow-up knowledge check.

**Legacy implementation disclosure:** The repository also contains an earlier Data Analyst prototype and an older OpenAI Responses API scaffold/documentation. These are distinct from the active C++ / Software Engineer Groq integration. Do **not** describe the old, deferred OpenAI scaffold as the production AI model or imply that the original Data Analyst career is the active primary track.

## 4. Prompts, datasets, and sources

- **Prompts:** Fixed server-side instructions/context guide exercise generation and solution feedback. Relevant implementations are in the C++ AI services; exact prompt text and any revision identifiers should be taken from those files and preserved alongside the submission. No complete prompt version inventory has yet been independently checked here.
- **Assessment content:** A small C++ skills model, 16 diagnostic questions, follow-up questions, and four guided introductory lessons are project-authored/AI-assisted prototype materials. They are not validated employer standards.
- **Industry data:** The **Software Engineer curriculum is not yet systematically grounded in a verified set of live Software Engineering job postings**. Do not assert that the product currently scrapes jobs, uses RAG, computes embeddings/skill-distance, benchmarks the top 10% of workers, or integrates O*NET, Adzuna, Coursera Partner API, Lightcast, or GitHub Archive. These were *suggested challenge data sources or example architectures*, not confirmed active integrations.
- **Historical data:** Older repository data notes include limited public NSDA references and manually logged Data Analyst career links. Those historical materials are **not** evidence that the current Software Engineer path is employer-validated.
- **Demo/test data:** Example questions, answers, exercises, and any scripted video walkthrough values must be identified as demonstration/test material. Do not claim simulated scores are real learner results.

## 5. Privacy, security, and responsible AI

- The Groq API credential is held server-side in an environment file/configuration, not intentionally shipped to the frontend; never include credentials in Git, logs, screenshots, or submission files.
- SkillBridge stores assessment history, lesson status, and solution drafts in **browser localStorage**. This is per browser and site origin; it is not an authenticated cross-device learner account.
- When learners deliberately request AI generation/review, assessment-derived context and/or **their submitted code** may be sent to the third-party model provider. Participants should not enter personal identifiers, private source code, credentials, or sensitive information. Provider retention and data-use policies require team verification before a wider launch.
- A temporary Cloudflare Tunnel was used to share the local prototype for restricted team testing. This is a demonstration channel, **not** a production hosting or security guarantee.
- AI outputs may contain incorrect code, misleading explanations, difficulty mismatches, or biased assumptions. Keep learner-facing disclaimers, use a human-reviewed reference rubric for practical evaluation, and do not use AI output alone to make hiring decisions.
- Language accessibility is an identified design need in Bangladesh. **Bangla-first/bilingual explanations are planned, not implemented in the present C++ prototype.**

## 6. Verification and outcome claims

**Confirmed in team manual testing:** Live Groq exercise generation worked. The team also verified the post-generation button state, return-to-exercises navigation, and assessment question layout. Baseline assessment data persisted in a teammate's browser after reauthentication.

**Codex-reported automated verification:** 39 passing test groups across five suites, JavaScript syntax checks, `git diff --check`, and desktop/mobile/theme/navigation checks (reported after the latest UI fixes). Automated AI tests used mocks; those checks are **not** equivalent to exhaustive production or live-model validation.

**Not established:** Independent learner learning outcomes; validated practical job-readiness uplift; a representative job-market competency map; equal-difficulty before/after practical tasks; a comprehensive security, accessibility, or model-safety audit; live Groq review verification after the latest changes.

An internal, voluntary test involving competition team members was being organized on 19 November 2026. Record only **actual, consented participant counts, raw baseline/follow-up scores, timing, task versions, feedback, and exclusions**. Report these participants as **internal team-member learners**, not independent external users. A change in a short diagnostic score is **not** a measured percentage increase in employability or overall job readiness.

## 7. Team review checklist before submitting

- [ ] Confirm the Groq model identifier, endpoints, prompt files, and whether any other AI providers/tools were used.
- [ ] Record team members' actual contributions and disclose any outside mentor/NRB/practitioner support, if any.
- [ ] Inspect the final video and summary for unsupported claims, visible credentials, and demo scores presented as real outcomes.
- [ ] Record pilot findings only if actual data and participant permission are available; otherwise say **evaluation planned / results pending**.
- [ ] Verify current Groq data-handling terms and avoid transmitting private or identifying participant content.
- [ ] Update the older repository `data/ai_provenance.md` and `data/ai_workflow.md` or link this record clearly so outdated October/Data Analyst/OpenAI-scaffold claims are not mistaken for current functionality.

## 8. Competition-policy references

- International AI Builders Congress, **AI Usage & Provenance Policy**, v1.1 (published 12 May 2026): https://cloudcampbd.com/events/ai-builders-congress/policies/ai-usage
- International AI Builders Congress, **Submission Rules**, v1.1 (published 12 May 2026): https://cloudcampbd.com/events/ai-builders-congress/policies/submission

**Disclosure summary:** SkillBridge is AI-assisted both in development and at runtime. Current generative AI is used for exercises and formative code feedback; diagnostic scoring and learning-path prioritization use transparent rules. The prototype demonstrates a working workflow, **not yet verified industry alignment or demonstrated job-readiness uplift**.
