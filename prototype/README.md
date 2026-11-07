# SkillBridge browser prototype

This is the first interactive product slice for the working brief. It demonstrates one learner flow for the provisional Bangladesh entry-level data analyst role.

## Open the local-rules prototype

Open `index.html` in a modern browser for the local-rules version. It has no package install, server, account, or API key requirement.

## Product AI status for the preliminary demo

The October 31 preliminary demo uses the local rules-based plan. The browser UI states this choice and does not expose the API request button. Revisit product AI after October 31; no model or provider is selected for that later decision. The server-side OpenAI scaffold remains in the repository for review, but it is not part of the preliminary demo and no API key is configured.

The remaining sections describe the scaffold for learning and later review. Do not enable it for the preliminary demo.

## Optional AI plan scaffold (deferred)

The project root contains a small Node server scaffold for a possible OpenAI API connection. It serves the page and keeps any API key on the server. Node.js 20.6 or later is required; this workspace has Node.js 24.19.0. The server-side scaffold is not connected to a button in the preliminary browser UI, and no API key is configured. Do not follow API setup steps for the October 31 demo.

If the team chooses to revisit product AI after October 31, first decide on a provider, cost, and data-use terms; add a clear learner notice and choice; restore and review the browser interaction; then test and document the complete flow before showing it. The current OpenAI server scaffold defaults to `gpt-6-luna`, which is billed by token. See [`../data/ai_workflow.md`](../data/ai_workflow.md) for the scaffold design and provider references.

## What works

- The learner rates four competency areas and completes a four-question starting case.
- The first plan saves both the starting case score and skill ratings in browser `localStorage`.
- The prototype creates a short practice plan with visible tasks and proof to save.
- Each plan task links to a short original guided lesson with a worked explanation, a knowledge check, and a local work-sample note. The lessons are drafts and have not been reviewed by practitioners or learners.
- The data-preparation lesson includes draft spreadsheet formulas and a link to a separate synthetic practice CSV; neither has been reviewed by learners or practitioners. The A/B cases should stay unseen during practice in any later pilot.
- After the learner confirms they completed a practice task, they can take the second four-question case with different synthetic values; equal difficulty has not been established.
- The learner can compare the two case scores and separately compare their self-assessed skill ratings.
- After each scored case, the app shows criterion-level feedback. Missed checks include a link to a related draft lesson and a note about what the check does not measure; these links are practice suggestions, not a validated diagnosis.
- Two synthetic CSVs are available for the practice cases.

## What the prototype does not do yet

- The preliminary browser UI has only the local-rules path. Product AI is paused until after October 31; the server-side OpenAI route and prompt are an incomplete scaffold, not an end-to-end browser feature.
- The server scaffold would generate practice tasks from self-ratings and fixed examples. It does not use RAG, scrape live jobs, verify course links, or prove readiness.
- We have not connected with learners yet. Internal team walkthroughs are not learner validation; use the research guide in `data/learner_test_guide.md` and document who participated and what changed.
- The skill map and tasks are early hypotheses. Validate them against local job postings and learner interviews before treating them as requirements.
- The four guided lessons are learning content prototypes, not accredited course material or validated competency assessments. Have a data practitioner review the examples and tasks before a learner pilot.
- The case-check comparison records four fixed answers on two synthetic cases. It is not a practical work-sample assessment, validated employer assessment, or proof of job placement; the cases have not been reviewed for equal difficulty.
- The skill-rating comparison is self-reported.
- Ratings, case answers, and scores are stored only in the browser running the prototype. Clearing that browser's site data or using the clear button removes the saved baseline.

## Learn the files

- `index.html` describes the page and controls.
- `styles.css` controls the visual layout and colors.
- `app.js` stores the provisional skill map, scores the four-answer cases, builds the plan from ratings, compares both results, and maps missed checks to fixed related-lesson links with limitation notes.
- `lesson.html` and `lesson.js` show the four guided practice lessons, save a learner's non-sensitive work note in that browser's local storage, download a Markdown copy to the same device, and delete the saved note for the current lesson. The download is not assessed or certified. The data-preparation lesson links to `../data/sample_orders_practice.csv`, separate from the two assessment cases.
- `server.mjs` serves the prototype and, when configured, calls the OpenAI Responses API. It checks the returned plan shape before returning it to the browser.
- `ai_prompt_v1.txt` is the versioned prompt used for the AI practice plan; see [`data/ai_workflow.md`](../data/ai_workflow.md) for its disclosure and limitations.

The app uses no external JavaScript packages. The font import in the stylesheet is optional; system fonts are listed as fallbacks.
