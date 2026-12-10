# Adaptive diagnostic prototype (Feature 5)

## Scope and entry point

Open `http://127.0.0.1:4173/cpp.html#assessment` after `node server.mjs`.
Save four confidence ratings, then choose **Start adaptive assessment**. The previous
fixed 16-item form is under **Previous fixed diagnostic — for matched follow-up comparisons**.
The four-item historical assessment and fixed follow-ups retain their existing keys and routes.
Adaptive results stay on the assessment page and personalize the existing roadmap.

## Selection and measurement

The actual existing scale is 0 **Not tried yet**, 1 **Learning the basics**,
2 **Can do with help**, 3 **Can show my work**. `CppAdaptive.policy` maps these to
beginner, beginner, intermediate, advanced. This is a transparent prototype policy,
not a psychometrically calibrated CAT/IRT or an employment assessment.

Within each competency, a correct answer moves up one tier; an incorrect answer
moves down one, bounded at beginner/advanced. Exactly four questions are submitted
per competency, 16 overall. Answers are locked on submission. There is no answer
revision or tutor assistance during the diagnostic. Feedback/keys appear only after
all 16 submissions. Selection prefers unused skill tags, then stable question IDs.
Each competency starts independently; the preceding competency's tier is irrelevant.
All 16 possible four-answer correctness paths at each starting confidence level are tested.

Raw accuracy is the count of correct answers, without confidence points or weights.
Results expose attempted/correct counts at each tier, highest successful tier,
sampled strengths/gaps and confidence snapshot. Tentative starting level is:

| Evidence in four questions | Suggested learning start |
| --- | --- |
| At least two advanced successes | Advanced practice |
| At least two intermediate successes, or one advanced success | Intermediate |
| At least two beginner successes | Intermediate, cautiously |
| Otherwise | Beginner / further assessment |

These are routing heuristics, not mastery labels. An advanced miss is not evidence
of weak basics; a single advanced success does not establish advanced competency.
Unseen skills are explicitly unassessed. Beginner misses prioritize introductory
study; other misses prioritize the observed topic. Confidence breaks otherwise
similar priorities. Prerequisites retain topological ordering. Several advanced
successes may deprioritize introductory lessons, while keeping them accessible.
Diagnosis never changes lesson completion. Planned topics/projects remain planned.
The active catalog has limited advanced detail; the exact skill tags/gaps remain
visible even when multiple skills share a broad roadmap node.

## Versioned persistence

`skillbridge.cpp.adaptiveAssessments.v3` is append-only completed history.
`skillbridge.cpp.adaptiveDraft.v3` stores the current resumable attempt, including
completed drafts for recovery if appending history fails. Starting another attempt
replaces only that current draft, after completion; earlier completed records remain.
No older keys are migrated, removed or overwritten.

Records contain assessment/bank/policy versions, ID, career ID, confidence snapshot,
start/completion timestamps, state, and ordered results with question version, topic,
competency, skill tags, tier, selected index, correctness, answer timestamp and next tier.
Validation replays the exact sequence against immutable bank/policy versions and
recomputes each result. Invalid storage blocks writes and is preserved. If saving
fails, submission reports failure rather than pretending the result was persisted.
Changing confidence after starting does not change that attempt's snapshot.
Language preference remains `skillbridge.cpp.lessonLanguage.v1`; it affects text only.
Stale drafts cannot overwrite a later saved answer or replace another incomplete
attempt. Browser storage has no cross-tab transaction primitive; use one assessment
tab at a time. This is not a multi-device account or synchronized record service.

Future revisions must retain old bank and policy implementations (or introduce new
storage namespaces and explicit version adapters) to validate historical attempts.
Do not edit the meaning/answer of an existing released item version in place.

Adaptive scores must not be compared with legacy/fixed raw scores, or other adaptive
raw scores, as proof of improvement. Existing fixed baseline/follow-up comparisons
continue using their original linked baseline IDs. Adaptive reassessment comparisons
need comparable/common items or a calibrated evaluation design in a later task.

## Bank quality and provenance

`careers/cpp-adaptive-bank.js` contains 48 original bilingual AI-assisted prototype
items: four per competency per tier. They are explicitly **prototype-curated**,
**not human-reviewed and not independently verified**. They were authored for this
implementation, not copied from proprietary question banks or represented as employer
questions. Deterministic tests check structure, paths and selected C++ predictions;
that is not an independent subject-matter or Bangla translation review. Mahdi's
content review is required before treating this bank as more than a prototype.

## Offline AI candidate authoring

No public generation/admin endpoint exists. Nothing generated by the script enters
the active bank. The normal assessment requires no network or Groq availability.
An operator can make one explicit call using an already configured terminal:

```powershell
node scripts/generate-assessment-candidate.mjs git intermediate "working-tree" "Distinguish staged and unstaged snapshots" candidate-review.json
```

The script uses the existing server-side Groq key/model environment configuration,
20-second timeout, structured JSON, existing diagnostic transport and in-memory limit
implementation. It never reads or changes `.env`, never logs provider bodies/errors,
never executes generated code, and creates its output exclusively (no overwrites).
It makes at most one model call per invocation, without retries. Offline authoring
is a separate process: its counters do not share the live server's counters. Global
web AI limits remain unchanged. These in-memory limits are not billing guarantees.

Validation checks exact required fields, supported IDs/tiers/type, bounded content,
unique options, correct index, matching option counts, Bangla presence, raw code
format, unsafe markup and English/Bangla near-duplicates (token overlap > 0.82).
It rejects a competency/tier mismatch. These checks cannot prove semantic clarity,
answer correctness or translation equivalence. The output is marked
`unreviewed-candidate`, `active:false`, with risk flags and a mandatory review list.

Review workflow:

1. Keep generated files outside the active bank. Review answer ambiguity, prerequisites,
   difficulty and translation/option-order equivalence.
2. Independently derive the answer. For code/output questions, use a reviewer-controlled,
   isolated check where appropriate, never execute arbitrary model code on the server.
   An explanation generated alongside an answer is not independent verification.
3. Record reviewer identity, date, rationale and verification evidence in the candidate
   manifest. Distinguish human-authored, AI-assisted and fully generated provenance.
4. Submit the reviewed content for explicit project-owner approval. Only a separate,
   reviewed code change may add a new stable/versioned active item. Retain that item's
   review metadata truthfully. No approval or import command is automated here.

## Integrity and remaining limits

Answer keys are client-visible. Browser data can be edited or cleared by the learner.
Replay catches inconsistent/corrupt records, not deliberate cheating. This is an
educational diagnostic, not a tamper-proof examination or validated readiness score.
Only four questions sample each broad competency. Confidence affects the item path,
so identical raw scores can represent different evidence. Advanced lessons are not
created by this feature. Curriculum coverage and multilingual wording need human
review. No AI assistance or assessment keys are wired into the instructional tutor.

## Manual scenarios

Use separate browser profiles or finish an attempt and choose **Start a separate new
attempt**; do not clear existing storage to test. Save all four ratings before starting.

- Beginner: choose 0 or 1; answer initial questions incorrectly. Expect beginner floor,
  introductory recommendations, and cautious evidence.
- Advanced: choose 3; answer correctly. Expect advanced ceiling, four distinct items
  per competency, advanced-practice suggestions, and no automatic lesson completion.
- Overconfident: choose 3 and make mistakes. Expect descending tiers and respectful
  discrepancy wording, rather than confidence points.
- Underconfident: choose 0 and answer correctly. Expect beginner → intermediate →
  advanced → advanced in each competency.
- Mixed: choose high C++ confidence and low Git confidence; succeed in C++ and miss
  Git questions. Expect separate tier paths and different learning recommendations.

During any attempt, switch English/বাংলা, submit a few answers, refresh and resume.
Check question IDs and the progress count remain unchanged. Complete the attempt,
open its answer-review section, then explore `cpp-roadmap.html`. Check planned nodes
have no fake lesson links. Visit `cpp.html#followup` for the preserved fixed series;
adaptive records must not appear as compatible fixed baselines. Verify both themes,
390px width and keyboard radio/submit controls. Existing lessons, tutor, AI Practice
and saved solutions should remain available.
