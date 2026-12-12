# Render public demonstration

This guide covers the Software Engineer prototype and preserves the original Data Analyst application. No database, package install or frontend build is required.

## Render settings

Create a **Web Service**, using the **Node** runtime, repository root and the reviewed `feature/cpp-track` branch. Render only receives committed/pushed repository files: the current local uncommitted and untracked feature files will not be deployed until the owner separately approves and publishes them. Preparation has not committed or pushed anything.

- Build command: `node --check server.mjs`
- Start command: `node server.mjs`
- Health check path: `/api/status` (reports the legacy OpenAI feature's status; it does not test Groq availability or spend an AI request).
- Set `SKIP_INSTALL_DEPS=true`: this project uses only Node built-ins and has no package manifest/dependencies to install.
- Use `NODE_VERSION=22` to select the tested Node major with current available patches.
- Disable automatic deploys during review if publishing repository changes should not immediately deploy them.

Render's port and host requirements: https://render.com/docs/web-services#port-binding
Runtime variables: https://render.com/docs/environment-variables
Node version selection: https://render.com/docs/node-version

## Environment variables

Set credentials in Render's environment settings, never in frontend files, Git, screenshots or build/start commands. Do not upload `.env`.

| Variable | Demo setting / behavior |
| --- | --- |
| `GROQ_API_KEY` | Required secret for C++ exercise generation and review. |
| `GROQ_MODEL` | Optional; defaults to `openai/gpt-oss-120b`. Use a model enabled for the account. |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `SKIP_INSTALL_DEPS` | `true` |
| `PORT` | Use Render's supplied value; do not copy local `4173` into Render. |
| `HOST` | Optional explicit `0.0.0.0`. Automatically selected when `RENDER=true` or `NODE_ENV=production`; otherwise defaults to `127.0.0.1`. |
| `AI_REQUEST_BUDGET` | `100` default: maximum upstream AI request attempts per process lifetime. Set `0` to disable upstream AI requests. |
| `AI_RATE_LIMIT_MAX_REQUESTS` | `10` default: shared request attempts within the sliding window. |
| `AI_RATE_LIMIT_WINDOW_MS` | `60000` default: sliding-window length in milliseconds. |
| `AI_MAX_CONCURRENT_REQUESTS` | `2` default: maximum concurrent admitted AI operations. |
| `OPENAI_API_KEY` | Leave unset unless the original optional Data Analyst AI endpoint is intentionally enabled. Its rules-based prototype works without it. |
| `OPENAI_MODEL` | Optional for the legacy endpoint only. |

Invalid limit settings fail startup instead of silently disabling protections. All limits cover `/api/cpp/plan`, `/api/cpp/review` and `/api/plan` together, across all visitors. This intentionally uses a shared demo allowance rather than trusting forwarded client-IP headers. Judges behind shared networks receive the same allowance as other visitors.

## Request-limit behavior and limitations

Requests are validated before a synchronous reservation immediately preceding the upstream request. Concurrent requests cannot interleave the check and increment. Invalid inputs, missing provider configuration, and rejected requests do not spend the upstream-call budget. A started upstream attempt counts even if it times out, fails, or returns invalid output: it might already have incurred provider cost. No automatic retries are added. Reservations release concurrency in `finally`; the lifetime budget is never refunded.

Rate/concurrency rejections return HTTP `429`, a readable `{error}` and `Retry-After`. Budget exhaustion returns `503` with a specific demo-budget message. Existing lessons, assessments, saved exercises and local progress remain accessible. Provider/network errors return generic messages; raw exception messages and provider payloads are not logged or returned.

**These are not guaranteed billing limits.** Counters are in memory, reset on restart/redeploy/cold start, and are independent per process/instance. Use one instance for this demo. An unauthenticated visitor can deliberately exhaust the shared allowance or cause denial of service. No durable/global quota, authentication or DDoS protection is added. A call budget counts requests, not tokens or currency. Configure provider-side usage controls/alerts where available and monitor usage; remove the key or set budget to zero when the demonstration ends. Repeated service restarts restore the full allowance.

## Judge entry points and learner data

- `/` redirects to `/journey.html?start=1` (the career journey with Explore Careers / Develop My Skills / Prepare for Industry); `prototype/landing.js` sends a returning learner with saved C++ progress in that browser straight to `/cpp-roadmap.html`; `/index.html` retains Data Analyst with direct Software Engineer assessment and roadmap links.
- `/cpp.html#assessment` starts the expanded diagnostic.
- `/cpp-roadmap.html` opens the Software Engineer career journey.
- `/cpp.html#practice` opens generated exercises; `/cpp.html#progress` opens progress.
- Existing lesson/workspace links and API requests are relative to the hosted origin.

Learner data remains in localStorage with its existing keys and formats. Localhost data does **not** transfer to the Render domain, another browser or another device. Clearing site storage loses that browser's saved data. No migration or deletion is performed. AI review does not compile or execute learner code.

## Local verification

For temporary startup connectivity diagnostics, explicitly set `SKILLBRIDGE_AI_PROBE=true` in the deployment environment. It is off for every other value. Once per process startup, the server independently checks DNS and makes an unauthenticated HTTPS GET to Groq's models endpoint, each with a three-second deadline. Any HTTP status, including 401/403, proves HTTPS connectivity; it does not prove API-key or model access. The probe sends no key or learner data, performs no inference, reads no response body and exposes no public route. Logs contain only the check, success/failure, numeric HTTP status when received, allowlisted failure categories and network codes. Disable the flag after diagnosis. The server starts serving without waiting for the probe.

Ordinary local startup remains `node --env-file=.env server.mjs` (Node 22); `.env` is not automatically loaded by the server. Without `HOST`, `RENDER=true` or production mode, binding remains loopback. Render injects environment variables directly, so its start command must not use `--env-file=.env`.

Run `node scripts/test-deployment.cjs` for mocked limit/binding/security checks, and the existing `test-cpp-*.cjs` suites for assessments, guided learning, tree and browser regression coverage. The browser suite needs an already installed Chrome/Edge. None of these automated suites needs live provider credentials. Do not run `scripts/test-groq.mjs` as part of deployment preparation; that is a live-provider test.

After the owner authorizes publishing and deployment, manually smoke-test the actual HTTPS URL, mobile navigation, one intentional generation and one review. A real Render deployment and live AI availability are not proven by local mocked tests.
