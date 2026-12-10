# SkillBridge 3.0 development report

Date: 25 November 2026. Branch: `feature/zero-to-launch`.
Assignment: `Pasted text(5).txt`. Existing Feature 5 changes were retained.

## Executive summary and scope

This milestone adds a working career-entry/discovery experience, twelve career
profiles (Software Engineer plus eleven exploration profiles), comparison,
shortlisting, optional interest discovery, career-goal preferences, optional
conversational Career Guide, a normalized skill registry, validated industry-evidence
ingestion, source-linked gap analysis, study-time-based planning, academic connections,
and a real-record learning-impact view with a local JSON export.

This is a smaller functional prototype, following the assignment's explicit execution
priority. The integrated learner path remains partial Software Engineering/C++.
Other roles support exploration and independent-study planning, not complete scored
assessment or interactive courses. A new advanced lesson and fixed-anchor assessment
were deferred. No placeholder course pages or fabricated market datasets were added.

The existing root redirect remains unchanged. Start the new experience at
`/journey.html`; C++ page navigation includes **Explore careers**. Old direct URLs
and the Data Analyst prototype remain available without onboarding.

## Architecture and data flow

`career-registry.js` holds bilingual educational descriptions and support status.
`skill-registry.js` holds normalized identifiers, aliases, prerequisites, effort
estimates, explicit assessment-tag mappings and actual introductory lesson mappings.

`career-journey-model.js` is a pure/testable model for preferences, discovery,
skill evidence, prerequisite ordering, planning, impact counts and export.
`journey.js` supplies focused hash-routed views with browser history, one primary
activity at a time, shared theme/language, safe text-node construction and the
existing Markdown renderer for guide replies. No framework or database was added.

The learning-data adapter uses validated adaptive records, validated fixed v2
baselines where no adaptive record exists, existing challenge evidence and existing
lesson checks. Legacy four-question histories remain in their original experience;
their broad outcomes are not fabricated into topic evidence. Invalid stores are
preserved and excluded with a warning. No underlying learner record is migrated.

`IndustryEngine`: source validation → normalization → deduplication → freshness and
review filtering → role/market/seniority aggregation → traceable source references.
Career-profile curriculum relevance stays separate from employer requirements.

`POST /api/career/guide` resolves trusted profiles server-side, validates bounded
questions/history/language/interests, shares the existing server `aiLimits`, uses
the existing Groq provider/model, and validates structured outputs. Hash-based
two-minute caching coalesces identical in-flight requests. No assessment answers
or unrelated learner histories are included. Invalid requests make no inference.
Static profiles and comparisons continue when AI fails.

## Stage A — Feature 5.1 assessment audit

Reviewed all 48 active items' English prompts, answer keys, code/scenario semantics,
topic/tier classifications and bilingual structure. No answer key was changed or
deactivated. Historical item/bank/policy versions remain valid. Existing compiler
tests verify selected safe authored predictions; undefined behavior is not executed.

An obvious issue was the concentration of correct answers in canonical positions
zero and one. Added a deterministic, attempt/question-dependent option rotation at
presentation time. Radio values remain canonical indices. The current question,
language equivalence, answer keys and replay remain unchanged after refresh. This
reduces positional cues without pretending to solve psychometric calibration.

Remaining quality concerns: several distractors are easy to eliminate, difficulty
labels are provisional, four items sample very little of a broad competency, and
some skills are grouped under broad curriculum nodes. All active content remains
AI-assisted prototype material, not independently human-reviewed or calibrated.
Bangla needs a human programmer/translator review. See `adaptive-assessment.md` for
the existing scoring formula, uncertainty and versioning details.

Files modified: `prototype/cpp-adaptive.js`, `prototype/cpp-adaptive-ui.js`.
Audit and option-order regression coverage is in `scripts/test-skillbridge-journey.cjs`.
All other Feature 5 work was preserved.

## Stage B — Career Discovery

Created `prototype/careers/career-registry.js`, `prototype/career-journey-model.js`,
`prototype/journey.html`, `prototype/journey.js`, `prototype/journey.css`.
Modified `prototype/cpp-header.js` to append an exploration link to C++ navigation.

The home view presents Explore / Develop / Prepare for Industry. Experienced and
existing learners can bypass discovery. Twelve profiles include Software Engineer,
Backend, Frontend, Full-Stack, AI/ML, Data Science, Data Engineering, Cybersecurity,
Cloud/DevOps, Mobile, QA and Game Development. Search, category filters, shortlist,
up-to-three career comparison, related-profile links and goal selection work locally.
All profiles include an explicitly independent micro-exploration activity.

Profiles separate daily work, technical/supporting skills, mathematics, design,
infrastructure, prerequisites, projects, progression, indicative effort and AI's role.
No salaries, rankings, future-proof ratings or hiring probabilities are invented.
Only Software Engineer advertises the existing partial C++ diagnostic/lesson support.
Other career selections do not masquerade as complete C++ career assessments.

## Stage C — AI Career Guide

Created `services/career-guide.mjs`; modified `server.mjs` only to add the guide route.
The guide covers at most three selected/shortlisted profiles with six recent messages
sent by the UI (the server accepts at most eight, bounded in length). New replies
follow the shared English/Bangla selection; older message content is retained, not
regenerated. The input draft survives internal navigation. Only explicit submission
makes an AI call; pending clicks are guarded. Provider/budget failures leave profiles
usable and allow later retry. The configured Groq model was not changed.

The model must output reply text and allowlisted career IDs. No live market data is
provided. Outputs with numerical prose claims, market-statistic/currency patterns,
URLs, wrong languages or unsupported IDs are rejected. This is a conservative
heuristic, not a guarantee against every unsupported qualitative claim. Rendered
model HTML/links/scripts remain inert through the existing safe Markdown subset.

The optional interest questionnaire offers several possibilities with explicit
reasons. It is not a validated aptitude/personality test and never chooses a career.

## Stage D — Industry Intelligence foundation

Created `prototype/industry-engine.js`, `prototype/careers/skill-registry.js`,
`data/industry-evidence.v1.json`, `services/industry-authoring.mjs`,
`scripts/industry-evidence.mjs`.

The served snapshot contains **one actual US occupational source, zero job
postings, zero Bangladesh postings**. It supports only broad testing/test-design
and Git occupational signals for Software Engineer. It is not evidence that every
software role requires a particular unit-test method or technology, and it does
not measure current demand. The record's collection timestamp is the actual time
it was written after source inspection; publication date remains null.

Sources inspected on 25 November 2026:

- O*NET Software Developers, 15-1252.00:
  https://www.onetonline.org/link/summary/15-1252.00
- O*NET OnLine content license:
  https://www.onetonline.org/help/license
- O*NET API access requirements:
  https://services.onetcenter.org/developer/signup
- Official ESCO API overview and linked documentation:
  https://esco.ec.europa.eu/en/use-esco/use-esco-services-api/esco-web-service-api
  and https://ec.europa.eu/esco/api/doc/esco_api_doc.html

The selected O*NET text is attributed to National Center for O*NET Development /
USDOL ETA, under its CC BY 4.0 content license, excluding third-party material.
Only a short task/technology excerpt is retained. Collection and source checking
were AI-assisted; there was no independent human review. No employer descriptions,
dates, vacancies or source URLs were generated by an LLM.

O*NET Web Services requires organizational registration/approval; none was created.
The official ESCO occupation API request was attempted via the available retrieval
tool and returned an inaccessible/internal-error result. A fixed-host, fixed-resource
adapter exists and passes mocks, but **live adapter retrieval is not verified**.
The code does not pretend the failed retrieval produced data. No unauthorized
LinkedIn/Bdjobs scraping, CAPTCHA bypass or paid search integration was added.

Manual import is the reliable path:

```powershell
node scripts/industry-evidence.mjs import permitted-input.json new-reviewed-snapshot.json
node scripts/industry-evidence.mjs extract permitted-document.json new-extraction-candidate.json
node scripts/industry-evidence.mjs esco unused new-esco-review.json
```

All outputs must be new paths; existing files are never replaced. Import validates
and deduplicates the complete source-linked schema. Extraction uses one explicit,
bounded Groq call, checks normalized IDs and literal source/alias support, and leaves
results pending review. For postings, a supporting phrase must include a requirement
qualifier. Occupational data cannot become posting demand. Review permissions,
privacy, interpretation and exact qualifiers before activation. An operator makes
any served snapshot replacement as a separate reviewed code change; there is no
public administration endpoint or automatic activation. Do not submit personal
contact information or full unneeded advertisements.

Defaults exclude pending, future-dated and older-than-90-day records. Freshness is a
central policy/aggregate parameter. Frequency denominators count qualifying actual
postings only; aliases do not multiply counts. UI filters role, market and seniority,
shows provenance/collection dates and honestly reports insufficient comparison data.
There is one static snapshot fetch per page load, no collection/inference on load.
Offline authoring has its own process-local limits; it cannot share a live process's
in-memory counter. None of these counters is a guaranteed billing cap.

## Stages E/F — Skill gaps and personalized planning

Implemented in the new model/UI files and explicit skill registry. Specific C++
reference evidence does not imply Java, SQL, API or professional backend capability.
States distinguish sampled strengths, partial/mixed evidence, observed gaps and
unassessed skills. Incorrect answers remain attached to their tags/tier; study/check
completion is supporting activity evidence, not independent mastery. Fixed v2 topic
counts can supply partial evidence but cannot manufacture advanced-tier success.

Transparent priority order: observed gap → partial evidence → unassessed → sampled
strength. Within a class, more matching source references precede fewer, then stable
ID; prerequisite traversal precedes dependent skills. Source role must match the
selected role. Self-ratings award no points. Two or more advanced successes may
deprioritize a related foundation with no observed error; this is explicitly an
inference about revision priority, not a direct skill certification or completion.

Optional year, self-reported experience, weekly hours, goal, target months and market
are versioned preferences. Skill effort / weekly hours rounded up generates sequential
study-week ranges. Target months flag over-scope plans. University mode places later
blocks into suggested study years without enforcing a four-year path. Year never
changes evidence. Changing preferences recomputes plans and preserves learning data.

Plans distinguish real introductory links, partial coverage and independent project/
study suggestions for unsupported skills. No nonexistent internal course links are
generated. Advanced demonstrated evidence can remove elementary revision from the
plan while leaving existing lessons accessible. The academic view relates eight
common university subject areas to independent project activities, without claiming
to know DIU's or another university's exact curriculum.

## Stage G — Advanced Learning (deferred)

No new advanced interactive lesson, player pack, workspace or tutor context was
implemented. Existing advanced diagnostic questions and independent project
suggestions are not represented as advanced courses. This lower-priority stage was
deferred to preserve the existing tightly integrated bilingual player, deterministic
validation, evidence compatibility and answer-protection rules within this execution
budget. Suggested next substantive learning task: one properly tested RAII/ownership
pack using the existing player and trusted tutoring context, after review.

## Stage H — Learning impact (implemented subset)

The impact view reads actual validated local records. It shows studied-and-passed
lessons, independent/hinted/AI/guided/revealed challenge outcomes, unfinished attempts,
tutor requests, dynamic replies and guided replies. Guided help before success counts
as assistance even without inference. A late reply after an independent correct
answer does not retrospectively remove that independent success. Opening the tutor
alone is not inferred as receiving help. Tutor-open counts were not durably recorded
and are therefore not fabricated. Legacy records without event details cannot supply
missing assistance information; absent data is not invented.

Adaptive attempts appear as separate observations, never a raw-percentage learning
uplift. Existing matched fixed/legacy comparisons remain in their original progress
views. A new fixed-anchor reassessment is deferred; no new improvement claim is made.

Local JSON export excludes raw conversations, selected answers, source documents,
learner code and credentials. It contains assessment IDs/timestamps, question skill
outcomes, fixed summary results and actual metrics. These can still be identifying;
review/redact before sharing. The app does not upload the export anywhere.

## Integration, security and persistence

New `skillbridge.careerJourney.v1` preferences are separate from all existing keys.
Career-guide recent conversation uses sessionStorage `skillbridge.careerGuide.v1`.
Language reuses `skillbridge.cpp.lessonLanguage.v1`; theme reuses the current theme.
Malformed preferences block writes and remain untouched. Malformed guide conversation
is not overwritten by new answers; the explicit clear action is the only removal.
There is no identity service, synchronized account or trusted server-side learning
record. Avoid simultaneous edits of browser-local settings in different tabs.

Credentials remain server-side. The new guide shares global server rate, concurrency,
budget and generic-error handling. No quotas, provider/model or environment variables
were changed. Model text is not inserted as HTML. No arbitrary server URL-fetching,
code execution, embedding service, vector database or orchestration framework exists.

## Verification

Baseline: the complete pre-existing 163-group suite passed at task start.
New model/service/HTTP/import coverage: 14 journey groups passed with mock AI/ESCO.
Browser regression adds five journey groups to the existing 27. Final complete-suite,
browser, syntax and whitespace checks have completed; see final verification below.

Human live Groq quality was not tested in this task. No live Groq requests were made.
Source pages were genuinely inspected via browsing; live ESCO adapter access failed.
No Bangladesh postings or comparable international posting sample were available.

## Technical debt and competition readiness

- Human question-bank, career-profile and Bangla review remains required.
- Adaptive tier classification is heuristic, not calibrated readiness.
- Client keys, answers and local records are editable, not examination security.
- Career Guide output filters are conservative heuristics; unsupported qualitative
  claims and novel prompt injection cannot be ruled out by tests.
- The reused safe Markdown subset lacks rich tables, links and full Markdown support.
  Existing instructional answer protection still has semantic leakage limitations.
- One US occupational record is very limited evidence; Bangladesh demand, current
  postings, comparable market comparisons and automated approved collection remain gaps.
- Advanced interactive curriculum, verified external learning-resource collections,
  new comparable anchors, multi-user outcomes and employer validation are not implemented.
- Browser persistence and process-memory AI caches/limits are prototype mechanisms.
  Restarts/multiple instances reset or split counters; they are not billing guarantees.

Credible demonstrations: career exploration/comparison, a transparent adaptive partial
assessment, source/uncertainty-aware gaps, time-adjustable plans, existing bilingual
learning/tutoring and real local impact records. Ethical AI can be shown through
provenance, no-fabrication states, deterministic scoring and assistance distinctions.
There is no claimed business traction, production scalability, NRB network, job
placement rate, validated learning uplift or invented judges' score.

## Files and safety

New stage files: `prototype/careers/career-registry.js`,
`prototype/careers/skill-registry.js`, `prototype/career-journey-model.js`,
`prototype/industry-engine.js`, `prototype/journey.html`, `prototype/journey.js`,
`prototype/journey.css`, `data/industry-evidence.v1.json`, `services/career-guide.mjs`,
`services/industry-authoring.mjs`, `scripts/industry-evidence.mjs`,
`scripts/test-skillbridge-journey.cjs` and the three `docs/skillbridge-3-*.md` documents.

Modified this assignment: `prototype/cpp-adaptive.js`, `prototype/cpp-adaptive-ui.js`,
`prototype/cpp-header.js`, `server.mjs`, `scripts/test-cpp-practice-ui.cjs`.
Other pre-existing Feature 5 modifications remain uncommitted and intact.

The two unrelated untracked documents were not edited. `.env`, credentials, Render
configuration, root redirect and protected production branch were not changed.
No branch changes, resets, commits, pushes, merges or deployments were performed.

## Final verification

- Complete suite: 182 test groups across 17 suites passed.
- Browser verification: 32 real headless Chrome/Edge groups passed.
- JavaScript/CJS/MJS syntax: 72 files passed.
- git diff --check passed; affected industry/journey tests were rerun after final hardening.
- Existing trusted authored C++ examples were compiled and checked by the regression suite.
- No live Groq inference was performed. ESCO live retrieval remains unverified/blocked.

University planning assumes 40 study weeks/year (capped at year four) and approximately 4.35 weeks/month. These are optional planning assumptions, not graduation or hiring predictions.

## Final working-tree inventory

Includes preserved Feature 5 work and the two unrelated untracked documents.
No files are staged. There are 14 modified tracked files and 24 untracked paths.

```text
 M prototype/cpp-app.js
 M prototype/cpp-diagnostic-ui.js
 M prototype/cpp-header.js
 M prototype/cpp-learning.css
 M prototype/cpp-navigation.js
 M prototype/cpp-roadmap.html
 M prototype/cpp-roadmap.js
 M prototype/cpp-tree-model.js
 M prototype/cpp-tree.js
 M prototype/cpp.html
 M scripts/test-cpp-diagnostic.cjs
 M scripts/test-cpp-practice-ui.cjs
 M server.mjs
 M services/cpp-ai.mjs
?? SkillBridge_AI_Usage_and_Provenance_2026-11-19.md
?? SkillBridge_Post_Preliminary_Lesson_Improvements.md
?? data/industry-evidence.v1.json
?? docs/adaptive-assessment.md
?? docs/skillbridge-3-capability-matrix.md
?? docs/skillbridge-3-development-report.md
?? docs/skillbridge-3-manual-review.md
?? prototype/career-journey-model.js
?? prototype/careers/career-registry.js
?? prototype/careers/cpp-adaptive-bank.js
?? prototype/careers/skill-registry.js
?? prototype/cpp-adaptive-ui.js
?? prototype/cpp-adaptive.js
?? prototype/industry-engine.js
?? prototype/journey.css
?? prototype/journey.html
?? prototype/journey.js
?? scripts/generate-assessment-candidate.mjs
?? scripts/industry-evidence.mjs
?? scripts/test-cpp-adaptive.cjs
?? scripts/test-skillbridge-journey.cjs
?? services/assessment-candidates.mjs
?? services/career-guide.mjs
?? services/industry-authoring.mjs
```
