# SkillBridge AI workflow record

**Feature:** AI-drafted practice plan  
**Status:** Deferred server-side scaffold. The preliminary browser UI does not expose an AI button; the server route only calls a model if configured and invoked separately.  
**October 31 decision:** Use the local rules-based path for the preliminary demo. The product AI option is paused through October 31 and will be reconsidered afterward. No API key is configured and the preliminary browser flow makes no product AI request.  
**Prompt version:** `prototype/ai_prompt_v1.txt`  
**Default model:** `gpt-6-luna` through the OpenAI Responses API. A team member may select another compatible model with `OPENAI_MODEL`.

## Scaffold flow (not used in the October 31 demo)

1. The learner rates four prototype competency areas from 0 to 3.
2. In the earlier UI design, those four numeric ratings would be sent to the local Node server after a learner clicked **Generate AI plan**. That button is currently removed for the preliminary demo. The server adds fixed skill descriptions and task examples from `server.mjs`; it does not send the learner's work-sample answers, browser baseline, CV, name, or contact details.
3. The server submits the prompt in `prototype/ai_prompt_v1.txt` and the fixed context to the model. The request sets `store: false` and asks for a strict JSON schema with one to three tasks.
4. The server checks each skill ID, task count, text length, duplicate skill use, and whether lower self-ratings are prioritized. Invalid, incomplete, or refused outputs are rejected. The browser inserts the returned strings as text, not HTML.
5. The earlier UI design showed a reminder that the learner should review the AI draft. This browser flow is currently paused; the local-rules plan is the only plan in the preliminary UI.

```mermaid
flowchart LR
  L[Learner] -->|Only if the UI is restored later| B[Browser]
  B --> S[Local Node server]
  S -->|Fixed prompt + skill examples + ratings| M[OpenAI Responses API]
  M -->|Structured JSON draft| S
  S -->|Validate fields and skill IDs| B
  B -->|Render as plain text| L
```

## Limits and safeguards

- Ratings are self-reports, not a measured competency diagnosis.
- The model sees a small, early skill map for one provisional role. The skill descriptions and tasks have not yet been validated by local employers or learners.
- The model does not search job postings, verify courses, or produce a job-market benchmark. Do not present its plan as hiring advice, proof of job readiness, or a guarantee of employment.
- Do not enter CVs, names, contact information, confidential material, or sensitive personal data.
- The API key stays in a local `.env` file or server environment. Never commit it or place it in browser JavaScript.
- OpenAI's official API documentation says API data is not used to train or improve models by default. It also says abuse-monitoring logs may retain prompts and outputs for up to 30 days by default. `store: false` does not turn off that separate default logging.
- The chosen model has no free API tier according to its current model documentation. API calls are billed by tokens. Confirm current prices and account billing before using the feature; do not enable it if the team has no agreed budget.
- **Possible no-cost alternative, not integrated:** Google's current Gemini API documentation lists Bangladesh as an available region and offers free access to a limited set of models. Its unpaid-tier terms say Google may use prompts and responses to improve products; human reviewers may also process them. Do not treat this as a privacy-equivalent substitute for a paid API. The project sends only four numeric ratings today, but any switch requires team agreement, a clear provider-specific notice, and an explicit learner choice. Never send personal, confidential, or sensitive information on an unpaid tier.
- The current `server.mjs` supports only the OpenAI Responses API. No Gemini request, key, or code path has been added.

## What to capture for the competition

For each prompt change, update the prompt version and this record. Keep a small review log with the scenario used, whether the returned task matched the ratings, whether it was actionable, and any harmful or unsupported claim. Use synthetic ratings for demonstrations until real learners consent to participate. Never describe an untested output as validated performance.

## Reference documentation

- [Congress AI Usage & Provenance Policy](https://cloudcampbd.com/events/ai-builders-congress/policies/ai-usage)
- [OpenAI GPT-6 Luna model and pricing](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [OpenAI API key handling](https://developers.openai.com/api/reference/overview)
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses)
- [OpenAI API data controls and retention](https://developers.openai.com/api/docs/guides/your-data)
- [Gemini API available regions](https://ai.google.dev/gemini-api/docs/available-regions)
- [Gemini API pricing and free-tier availability](https://ai.google.dev/gemini-api/docs/pricing)
- [Gemini API additional terms and data use](https://ai.google.dev/gemini-api/terms)
- [Gemini API key security](https://ai.google.dev/gemini-api/docs/api-key)

This file describes only the optional in-product API feature. See [`ai_provenance.md`](ai_provenance.md) for AI-assisted software authoring, synthetic content, source mapping, contributor status, and human-review gaps.
