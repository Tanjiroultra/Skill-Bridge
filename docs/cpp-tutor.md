# Conversational C++ tutor (development)

Feature 4.1 supports the 13 `cpp_basics` activities. It generates replies through the existing GroqCloud provider and configured model. It does not grade answers or execute code. Production configuration is unchanged.

## Operational configuration

The server reads these optional environment settings at startup. No setting needs to be added for local defaults. This document does not authorize changing a deployed environment.

| Setting | Default | Allowed range |
| --- | ---: | ---: |
| `TUTOR_INPUT_CHARS` | 3000 | 100–6000 |
| `TUTOR_HISTORY_MESSAGES` | 16 | 2–32 |
| `TUTOR_HISTORY_CHARS` | 16000 | 2000–32000 |
| `TUTOR_OUTPUT_TOKENS` | 2048 | 256–4096 |
| `TUTOR_TIMEOUT_MS` | 20000 | 1000–60000 |

Tutor JSON requests are limited to 128 KiB and accepted replies to 16000 characters. Other existing API body limits remain unchanged. Public `GET /api/cpp/tutor/config` exposes only input/history/display/timeout numbers, never credentials. There is no fixed number of educational questions. The existing `AI_REQUEST_BUDGET`, `AI_RATE_LIMIT_MAX_REQUESTS`, `AI_RATE_LIMIT_WINDOW_MS`, and `AI_MAX_CONCURRENT_REQUESTS` apply to tutor inference as well as the older AI routes.

Identical normalized requests coalesce in flight and reuse a bounded, two-minute process cache. Its keys are hashes, and it holds at most 64 requests. Different questions, recent conversation, language or activity context produce separate entries. Cache hits require no inference reservation. Failed requests are not cached. These process-local controls reset on restart and are separate for each server instance; they are not guaranteed billing limits. Browser storage is not an authentication or abuse-control boundary.

## Conversation and privacy

`sessionStorage` key `skillbridge.cpp.tutorConversations.v1` holds recent messages and drafts separately for each activity in the current tab. Existing English/Bangla preference remains authoritative; old conversation text stays in its original language, while subsequent questions use the selected preference. The shared language selection is authoritative for new replies, even when questions or earlier messages ask for another language. Prose-script checks reject clearly wrong-language replies; C++ fences and inline code are excluded from those checks. A rejected reply uses localized fallback guidance rather than an automatic extra inference request. Activity changes select a separate conversation. Close/reopen and refresh retain it; Clear removes that activity's conversation, not learning evidence. A normal tab close clears session storage; browser session restoration may restore it. The interface warns against including sensitive information.

Requests contain only the current question, bounded recent user/assistant pairs, known lesson/activity IDs, and validated current challenge interaction data. Lesson objectives, concepts and examples are resolved from repository content on the server. Challenge model context uses trusted conceptual guidance and categorical descriptions of attempted choices instead of original ordered instructions, reconstructed programs or hidden answer keys. Untrusted messages cannot add a system role or replace the curriculum. No entire roadmap, assessments or learner history is sent. Neither questions nor raw responses are logged. No conversation text is stored in permanent learning evidence. The short server cache temporarily holds generated replies in memory.

## Teaching and answer protection

The tutor answers direct conceptual questions, uses different examples for unfinished work and is prompted to change strategy when learners remain confused. It may ask useful guiding questions, rather than always following a fixed teaching script. Context for unfinished challenges excludes official correct choice IDs and solution maps; known answer fragments in untrusted messages are redacted. Knowledge-check context omits official questions/answer keys. Generated replies are checked for direct choice IDs, official code fragments and explicit knowledge-check answers. Challenge completion is browser-only and cannot be independently verified. The tutor therefore protects solutions even when the browser reports completion; the separate official Reveal Solution control remains available under its existing rules. These prompt rules and heuristic checks reduce leakage; they cannot guarantee elimination, can miss paraphrases, and can reject an otherwise useful quoted fragment. They do not verify educational accuracy or job readiness.

Replies use safe text rendering, never model-generated HTML. Provider/network/timeout/validation/limit errors produce localized notices, retry controls and clearly labelled reviewed bilingual fallback guidance. No automatic inference or automatic retry occurs. Lessons, predefined hints, explicit solution reveal and deterministic checks remain usable.

## Evidence compatibility

The existing `skillbridge.cpp.lessonEvidence.v1` key and historical events remain readable. New chat request/response metadata records counts, timestamps and source (`ai`, `reviewed` or `guided`), without raw conversations. Opening the panel alone records no assistance. Successful AI help before an unfinished challenge's correct attempt produces `solved_with_ai`; reviewed fallback produces ordinary assisted success. A response arriving after success does not rewrite its classification. First-attempt correctness remains independent of assistance classification. Clearing conversation does not remove assistance records. Existing old hint-ID requests remain supported for compatibility; the new interface uses version 2 conversational requests.

## Local review

Run `node server.mjs`, then visit `http://localhost:4173/cpp-lesson.html?skill=cpp_basics`. A private window provides fresh progress without changing existing learner data. Open the tutor on a concept/example, ask what `int&` means, and ask a follow-up. Switch language and continue. On an unfinished challenge, ask about a mistake, then answer using the original code-block controls. Verify AI-assisted status, close/reopen, refresh and Clear. Live inference requires the already-configured server key; automated tests mock the provider.

## Reply formatting and quality checks

Assistant replies support a small safe Markdown subset: bold, headings, paragraphs/newlines, ordered/unordered lists, inline code and fenced code. All nodes are created explicitly; source text is assigned only through text nodes or textContent. Raw HTML, images, links, URLs and HTML entities are never interpreted. Headings are scoped to levels 4–6 within a tutor response. Stored messages are unchanged; old replies are formatted on display without regeneration. The one-row composer grows with typed or restored text.

Unfinished challenge output checks also reject targeted English/Bangla prose telling a learner to update the named coins-challenge reference, including the reported savedCoins/wallet mistake. Definitions of copies, references and parameters remain allowed. Client completion flags do not unlock solution-bearing tutor replies; conceptual review remains available after completion. Prose leakage detection and script-based language checks are heuristics: paraphrases can evade them, and legitimate mixed-language or quoted explanations can be rejected. No new request quotas, model settings or automatic retries are introduced.

## Feature 4.1.2: layered answer protection

### Findings from the source audit

The exact reported sequence was rejected by the previous filter when `protectedTask` was true. However, the server accepted a client completion claim accompanied by correct-looking selections as sufficient proof of completion. That disabled the output guard and included `completedWork` in the prompt. Because the answers and progress exist in client JavaScript/localStorage, this was not independent verification. Separately, the original sequence instructions themselves described the intended order, and there was no pre-generation intent interception. The older output guard relied heavily on exact code fragments and a limited set of ordering words. It did not cover all equivalent reconstructions. The actual historical request/completion flag cannot be recovered because learner requests are deliberately not logged; no assertion is made about which bypass the live request took.

### Prototype policy

All recognized interactive-challenge contexts remain concept-only on the server, including valid-looking `completed: true` submissions. Invalid or missing state is still rejected. No authentication/database was added. This deliberately means that completed learners also use the existing Reveal Solution mechanism for official task answers, while normal conceptual questions remain available through the tutor.

`services/cpp-tutor-protection.mjs` classifies obvious answer-selection, exact-order and complete-solution requests deterministically in English, Bangla and common mixed forms. It matches requested actions rather than rejecting individual words such as `correct` or `code`. Requests for an independent example, term definitions and misconception explanations remain eligible for inference. Restricted requests return challenge-specific bilingual conceptual guidance with `help.source: guided` before credentials, cache or inference reservations are consulted. No model classification or automatic model retry occurs.

Challenge prompts contain the learning objective, conceptual teaching guidance, attempt/hint counts and abstract descriptions of incorrect attempted choices. Original ordered instructions, correct block IDs, full reference solutions, reconstructed completed work and the current correct selection are not sent. Solution-bearing old conversation entries are redacted on the server; stored conversations themselves are preserved. The correct solution remains available privately to deterministic output checks.

Post-generation checks use known solution structure: declarations/initial values, target function calls, ordered prose, Markdown/list variants, numeric option sequences and choice IDs. English and Bangla descriptions are covered. Different independent examples and ordinary value/reference explanations remain allowed. Rejected model replies follow the existing localized reviewed-fallback path, without a second inference.

Guided policy responses have a visible localized label identifying that no AI request was made. Their existing chat evidence events use source `guided`; successful AI-response counts do not increase. Since this response contains predefined conceptual teaching, subsequent success is ordinary assisted success, rather than AI-assisted or independent success. Merely opening the panel still records no assistance. Existing first-attempt correctness, scoring, progress, historical assistance and Reveal Solution behavior are unchanged. No raw conversation is added to permanent learning evidence.

### Limits

Intent recognition and output checks are lightweight heuristics, not a security proof or a C++ execution engine. Unusual paraphrases/obfuscation may evade checks; quoted task-specific sequences may be rejected even in an otherwise legitimate explanation. The server cannot prove which activity is actually visible or whether browser-reported attempts happened. Client-side challenge answers remain inspectable, so this prototype is not a secure examination system. Model guidance may be inaccurate. All existing server rate, concurrency, timeout and budget settings remain unchanged; deterministic policy guidance does not spend an inference reservation.