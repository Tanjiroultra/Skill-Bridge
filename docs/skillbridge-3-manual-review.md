# SkillBridge 3.0 manual review

## Start here (essential path)

From the project directory, run `node server.mjs` using the existing configured
environment. Do not edit `.env`. The default local origin is
`http://127.0.0.1:4173`. Career discovery and deterministic features do not need AI.
Use the same browser/profile as existing learning data when checking compatibility.

| Priority | URL / action | Expected result | Edge case / dependency |
| --- | --- | --- | --- |
| 1 | `/journey.html#home` | Explore, Develop and Prepare for Industry choices; bypass existing learning available | No AI/network inference required |
| 2 | `/journey.html#explore` | Search/filter twelve profiles; shortlist Backend and QA | No search match gives a useful empty state |
| 3 | `/journey.html#compare` | Compare work, mathematics, skills, design, infrastructure, projects and effort | Fewer than two shortlisted careers prompts exploration; at most three shown |
| 4 | `/journey.html#career=backend` | Honest exploration-only support; independent activity; no fake backend C++ assessment button | Select goal; preferences survive refresh; old learning remains |
| 5 | `/journey.html#career=software-engineer` | Select goal; available partial C++ diagnostic is linked | Does not claim overall Software Engineer readiness |
| 6 | `/cpp.html#assessment` | Existing confidence questions and 16-item adaptive diagnostic work | Try high C++ / low Git confidence; submit, refresh, switch language; locked answers and canonical records remain |
| 7 | `/journey.html#gaps` | Specific skill evidence, observed gaps and unassessed APIs/SQL | C++ success must not imply Java/API/cloud competence; malformed data warns and stays stored |
| 8 | `/journey.html#plan` | Prerequisites first; actual introductory lesson links; planned independent work clearly marked | Change weekly hours, year and months; schedule changes, competency evidence does not |
| 9 | `/cpp-lesson.html?skill=cpp_basics` | Original 13-activity player, three challenges, practice and tutor work | Do not erase existing solutions; compare progress before/after visiting new pages |
| 10 | `/journey.html#impact` | Actual local counts and separate adaptive observations; no fake uplift/readiness percentage | Empty profile shows zeros/no records; guided help counts as assistance |

## Adaptive audit cases

- Low confidence with mistakes: beginner floor and introductory gaps.
- High confidence with correct answers: advanced ceiling and several distinct items;
  related elementary revision may be deprioritized, never automatically completed.
- High confidence with mistakes: difficulty descends and discrepancy wording is respectful.
- Low confidence with correct answers: tier rises independently within each competency.
- Mixed competencies: C++ can be advanced while Git remains beginner.

Option display order now depends on attempt/question IDs; it is stable after refresh
and language switching. Saved selected indices remain canonical. There is no diagnostic
tutor and answer feedback appears only after completion. Use separate profiles or
complete an attempt before starting another; do not clear historical data to test.

## Guide and interests

Open `/journey.html#discover`, select interests and submit. Suggestions explain matching
interests; this is not a scientific aptitude score or an automatic career decision.

At `/journey.html#guide`, context lists at most three selected/shortlisted careers.
Use the shortlist to choose the comparison context. Ask about daily work or a small
exploration activity. Only Send makes an AI request; repeated clicks while pending
do not. This step needs configured Groq access for a real dynamic reply. Automated
tests use mocks instead. Switch English/বাংলা: prior message text remains, labels
translate, and new replies should use the selected language. Refresh should retain
bounded recent conversation within this tab. No auto-regeneration occurs.

Ask about salary or market percentages: the guide must not invent quantified claims.
Unsupported output may be rejected and produce the safe fallback. Model safeguards
are not proof against every unsupported qualitative claim. Rendered HTML/scripts
should stay visible inert text, never execute.

## Industry evidence

At `/journey.html#industry`, select Software Engineer and Bangladesh. Expect **zero
qualifying postings** and an insufficient-evidence state. Switch market to US to
see the one source-linked O*NET occupational record, attribution, collection timestamp,
review note and literal supporting phrases. This remains **zero job postings**, not
US hiring demand. Other roles/markets may honestly have no evidence. Experience-level
filtering must not turn occupational data into a current vacancy sample.

Open the source links manually. Source-page inspection requires internet. ESCO API
live retrieval was blocked during development; there is no fake live result.
The served snapshot is static. See the development report for offline import/extract
commands. Use a new output path, an authorized source and actual metadata. Pending
extraction candidates must not enter active aggregation. Existing output paths must
fail without a paid call or overwrite. Never upload contact details or arbitrary
private source documents to a model.

## Roadmap and academics

At `/journey.html#plan`, try 2 versus 10 study hours/week. The planned week ranges
should change. Try university mode and different years: these are scheduling
constraints, not ability scores. Short preparation timelines flag over-scope work.
Changing a goal must not reset assessments, lesson progress or saved solutions.

Open an available lesson link and return via the existing learning tree. Planned
skills have no nonexistent lesson links. An advanced learner with several successful
advanced answers and no related observed gaps should not be forced through basic
revision. University relationships and independent mini-project ideas are at
`/journey.html#academic`; no exact university curriculum is claimed.

## Advanced learning status

No new advanced interactive lesson was implemented in this assignment. Do not look
for or advertise a new RAII course. Existing advanced diagnostic items, planned
nodes and independent suggestions are distinct from implemented teaching. This
stage is deferred; see the capability matrix.

## Impact, export and existing learners

At `/journey.html#impact`, inspect independent, hint/guided, dynamic AI and revealed
outcomes. Opening a tutor alone is not a successful AI response. A guided response
before correctness is assistance; a reply after an already-independent success does
not rewrite the original result. Missing legacy details cannot be reconstructed.

Export JSON locally. Verify it has no code, selected answers, credentials or raw
chat text. It includes IDs/timestamps/outcomes that should be reviewed and redacted
before sharing. No automatic upload occurs.

Existing comparisons: `/cpp.html#progress`, `/cpp.html#followup` and (when legacy
records exist) `/cpp.html#legacy`. Adaptive records must not be offered as compatible
fixed baselines. No adaptive raw-score difference is claimed as validated uplift.

Check `/cpp-roadmap.html`, `/cpp.html#practice`, the original lesson and `/index.html`
(Data Analyst). Root `/` must still lead to the existing Software Engineer roadmap.

## Failure, accessibility and layout checks

Use browser DevTools request blocking for `/api/career/guide` rather than editing
credentials or environment variables. Sending must show a recoverable message;
profiles/comparison/gaps remain usable. Block `/data/industry-evidence.v1.json`:
industry shows unavailable evidence, never guessed data. Do not intentionally
exhaust a paid provider budget just to test; mocks cover budget behavior.

Check light/dark modes at desktop and 390px width, Tab/Enter controls, Back/Forward,
visible focus and the mobile menu. Career comparison may scroll within its table
on narrow screens; the whole page should not overflow. Try language switching in
profiles, planning and the guide. Source quotations and technical IDs remain in
their original language. Existing theme/menu/footer labels have some English text.
