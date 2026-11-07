# SkillBridge team kickoff

This is a 75-minute first working session for five people who are new to software and AI. The October 31 preliminary demo uses the local rules-based prototype; no one needs an API key or paid account. Revisit product AI after October 31.

## Session outcomes

By the end, the team should be able to explain:

1. Who the prototype is for and which parts are still hypotheses.
2. What the browser files do and where the data and scoring rules live.
3. Which parts use a coding assistant, and why product AI is deferred for the October 31 demo.
4. How to open a guided lesson and save a small work sample.
5. What has actually been built, what has not been validated, and what must be done before October 31.

## Before the session

- Open the project folder and read the first page of `README.md`.
- Open `prototype/index.html` in a browser. This is the local-rules mode; it does not require an API key.
- Keep the participant dashboard available so the team can copy the exact preliminary submission requirements.
- Do not paste any API key into a shared document or chat. Do not configure paid API access during this workshop.

## Run of show

### 0–10 minutes — Agree on the problem hypothesis

One teammate reads the one-line description aloud. Each person answers: “Who do we think has this problem, and what evidence would change our mind?” Write uncertainties down. Do not try to convince each other that the hypothesis is already proven.

### 10–20 minutes — Walk through the prototype

One person acts as the learner and another quietly observes. Rate the four skill areas, inspect the synthetic work sample, and build the local plan. The observer writes down confusing labels or steps. Rotate so each teammate gets one turn to use the page.

If the same problem or question comes up twice, add it to the team's issue list. This is an internal walkthrough; do not describe it as learner research.

### 20–35 minutes — Take the code tour

Open these files in order:

1. `prototype/index.html` — the page's headings, questions, and buttons.
2. `prototype/styles.css` — colors, spacing, and mobile layout.
3. `prototype/app.js` — `SKILLS` defines the provisional areas; `scoreAssessment()` checks the four answers; `renderTaskComparison()` displays both cases; `renderCriterionFeedback()` explains missed checks and links to related lessons. These checks and links are fixed local rules, not AI-generated assessments.
4. `data/assessment_rubric.md` — the app's four answer checks and the limits of that score.
5. `data/applied_task_rubric.md` — a draft artifact-based measure for a future pilot; it is not validated and needs practitioner review.
6. `prototype/lesson.html` and `prototype/lesson.js` — four draft guided lessons and local work-sample notes; the data-preparation lesson now includes a separate spreadsheet practice file.
7. `data/ai_provenance.md` — AI tools, synthetic content, sources, human-review status, and outside contributions to disclose.
8. `server.mjs` and `prototype/ai_prompt_v1.txt` — deferred server-side AI scaffold and versioned instructions. They are not part of the October 31 browser demo.

Every teammate should point to one thing they understand and one thing they want explained. No one needs to understand every line yet.

### 35–50 minutes — Separate the current product from the AI scaffold

- **Current browser demo:** uses local rules to build the practice path. It makes no product AI request.
- **Coding assistant:** helped create project files. This is different from the learner-facing AI feature, and both uses belong in the provenance record.
- **Deferred server scaffold:** a server is a small program that can keep a secret key out of browser code. The optional route and prompt describe a possible model request, but the preliminary browser UI has no button connected to it.
- **After October 31:** the team can decide whether to restore and test a product AI flow after reviewing cost, privacy, learner notice, and output checks. No one needs to configure an API key for this workshop.

The existing route would generate only a draft plan from self-ratings and fixed examples. It does not scrape jobs, verify course links, or measure readiness.

### 50–65 minutes — Assign work and recruit feedback

Use the five starter responsibilities in `README.md`. Each person takes one responsibility and identifies a buddy who can review it. Each teammate prepares two invitations to a potential learner through a class, lecturer, club, department group, campus career service, or alumni contact. Use the count-only outreach log and invitation in `data/learner_test_guide.md`; do not collect names, CVs, or contact details in project files.

If nobody accepts before the preliminary deadline, keep the recruitment attempt documented and label the team's walkthroughs as internal.

### 65–75 minutes — Close with evidence and owners

Each person says:

1. The deliverable they own before October 31.
2. Where the evidence will be saved.
3. One assumption they want to verify.

Then copy the exact preliminary submission fields, file format, local cutoff time, and rubric from the dashboard into the checklist in `submission/preliminary_draft.md`.

## What counts as progress before October 31

- The portal requirements are copied exactly and the draft is adapted to them.
- The prototype's current behavior and AI status are described truthfully.
- At least one attempt to recruit outside learners is made; any feedback is consented to and anonymous.
- Every team member can explain the feature they contributed and the main limitation of the prototype.
- No team member claims job-readiness uplift, hiring success, or learner validation without evidence.
