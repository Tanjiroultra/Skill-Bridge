// /docs is read by the organizers' AI judge. These checks keep it served and
// keep its factual claims tied to the code, so the page cannot silently drift.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('prototype/docs.html');
const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const has = (needle, label) => assert.ok(text.includes(needle), 'docs should mention ' + (label || needle));
let groups = 0;
async function test(name, fn) { await fn(); groups++; console.log('PASS', name); }

async function start() {
    const env = {...process.env, HOST: '', NODE_ENV: 'development', RENDER: 'false', PORT: '0', GROQ_API_KEY: '', OPENAI_API_KEY: '', SKILLBRIDGE_AI_PROBE: 'false'};
    // Any provider call would be a bug: /docs and its live values must never spend AI budget.
    const guard = "global.fetch=async()=>{console.log('UNEXPECTED_UPSTREAM_CALL');throw Error('no network');};import('./server.mjs');";
    const child = spawn(process.execPath, ['--input-type=module', '-e', guard], {cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true});
    let logs = '', errors = '';
    child.stderr.on('data', b => errors += b);
    const port = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Startup timeout: ' + errors)), 6000);
        child.once('exit', () => { clearTimeout(timer); reject(Error('Server exited: ' + errors)); });
        child.stdout.on('data', b => { logs += b; const m = logs.match(/http:\/\/[\d.]+:(\d+)/); if (m) { clearTimeout(timer); resolve(m[1]); } });
    });
    return {
        get: (route, options) => fetch(`http://127.0.0.1:${port}${route}`, options),
        calls: () => logs.split('UNEXPECTED_UPSTREAM_CALL').length - 1,
        close: () => new Promise(resolve => { child.removeAllListeners('exit'); child.once('exit', resolve); child.kill(); })
    };
}

(async () => {
    await test('/docs and /docs/ return the documentation page; no AI call is made', async () => {
        const s = await start();
        try {
            for (const route of ['/docs', '/docs/', '/docs.html']) {
                const response = await s.get(route, {redirect: 'manual'});
                assert.equal(response.status, 200, route);
                assert.match(response.headers.get('content-type'), /^text\/html/, route);
                assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
                assert.equal(await response.text(), html, route);
            }
            // The live panel reads these two routes; they must exist and stay AI-free.
            const status = await (await s.get('/api/status')).json();
            assert.equal(status.groq.configured, false);
            assert.equal(status.groq.model, 'openai/gpt-oss-120b');
            const config = await s.get('/api/cpp/tutor/config');
            assert.equal(config.status, 200);
            assert.deepEqual(Object.keys(await config.json()).sort(), ['historyChars', 'historyMessages', 'inputChars', 'outputChars', 'timeoutMs']);
            // The repository's markdown docs folder is not exposed by the /docs route.
            for (const route of ['/docs/cpp-tutor.md', '/docs/../server.mjs', '/docs/x']) assert.equal((await s.get(route)).status, 404, route);
            assert.equal(s.calls(), 0);
        } finally { await s.close(); }
    });

    await test('page covers every section the organizers asked for', () => {
        for (const id of ['live', 'architecture', 'data-flow', 'features', 'ai', 'api', 'guardrails', 'tokens', 'evals', 'responsible-ai', 'limits', 'run']) {
            assert.match(html, new RegExp(`<section id="${id}">`), id);
            assert.match(html, new RegExp(`href="#${id}"`), 'contents link for ' + id);
        }
        for (const phrase of ['Answer-leak protection', 'Budgets and abuse limits', 'Token and cost optimization', 'Live red-team evaluation', 'Responsible AI', 'Known limits']) has(phrase);
    });

    await test('model, provider and every API route match server.mjs', () => {
        const server = read('server.mjs');
        const model = server.match(/GROQ_DEFAULT_MODEL = '([^']+)'/)[1];
        assert.equal(model, 'openai/gpt-oss-120b');
        has(model); has('GroqCloud');
        for (const file of ['cpp-tutor-chat.mjs', 'cpp-tutor.mjs', 'cpp-review.mjs', 'cpp-ai.mjs', 'career-guide.mjs']) {
            const source = read('services/' + file);
            assert.ok(source.includes("'openai/gpt-oss-120b'") || source.includes('"openai/gpt-oss-120b"'), file + ' default model');
            assert.ok(source.includes('api.groq.com/openai/v1/chat/completions'), file + ' provider');
        }
        const routes = [...server.matchAll(/pathname\s*===\s*['"](\/api\/[^'"]+)['"]/g)].map(m => m[1]);
        assert.ok(routes.length >= 7);
        for (const route of new Set(routes)) has(route, 'route ' + route);
        // Nothing documented that the server does not route.
        for (const [, route] of text.matchAll(/(?:GET|POST) (\/api\/[a-z/]+)/g)) assert.ok(routes.includes(route), 'documented route exists: ' + route);
    });

    await test('budgets, tutor policy and output caps match their defaults in code', async () => {
        const limits = read('services/ai-limits.mjs');
        for (const [name, value] of [['AI_REQUEST_BUDGET', 100], ['AI_RATE_LIMIT_MAX_REQUESTS', 10], ['AI_RATE_LIMIT_WINDOW_MS', 60000], ['AI_MAX_CONCURRENT_REQUESTS', 2]]) {
            assert.match(limits, new RegExp(`setting\\('${name}', ${value}\\b`), name);
            has(name);
        }
        assert.match(html, /<td>100<\/td>/); assert.match(html, /<td>10 per 60 s<\/td>/); assert.match(html, /<td>2<\/td>/);
        const {tutorPolicy} = await import('../services/cpp-tutor-context.mjs');
        const policy = tutorPolicy({});
        assert.deepEqual([policy.inputChars, policy.historyMessages, policy.historyChars, policy.outputTokens, policy.outputChars, policy.bodyBytes], [3000, 16, 16000, 2048, 16000, 131072]);
        has('16 recent messages (16,000 characters)'); has('2,048 tokens'); has('128 KiB for the tutor'); has('up to 3,000');
        const caps = {'cpp-review.mjs': 1200, 'cpp-ai.mjs': 1500, 'career-guide.mjs': 2000, 'cpp-tutor.mjs': 1024, 'assessment-candidates.mjs': 3000, 'industry-authoring.mjs': 1800};
        for (const [file, cap] of Object.entries(caps)) {
            assert.match(read('services/' + file), new RegExp(`max_completion_tokens\\s*:\\s*${cap}\\b`), file);
            has(cap.toLocaleString('en') + ' tokens', file + ' cap');
        }
        assert.match(read('server.mjs'), /const BODY_LIMIT = 16384;/); has('16 KiB');
        // Cache lifetimes and sizes.
        assert.match(read('services/cpp-tutor-chat.mjs'), /expires:now\(\)\+120000/); assert.match(read('services/cpp-tutor-chat.mjs'), /cache\.size>=64/);
        assert.match(read('services/career-guide.mjs'), /expires:now\(\)\+120000/); assert.match(read('services/career-guide.mjs'), /cache\.size>=32/);
        assert.match(read('services/cpp-tutor.mjs'), /expires:now\(\)\+300000/);
        has('2 minutes'); has('at most 64 and 32 entries'); has('5 minutes');
    });

    await test('content counts and the test-suite count are current', () => {
        const careers = require('../prototype/careers/career-registry.js').profiles.length;
        const bank = require('../prototype/careers/cpp-adaptive-bank.js').items.length;
        const lessons = Object.keys(require('../prototype/careers/cpp-lessons.js').lessons).length + Object.keys(require('../prototype/careers/cpp-topic-lessons.js').lessons).length;
        const challenges = Object.keys(require('../prototype/careers/cpp-code-challenges.js')).length;
        has(`${careers} software careers`); has(`${bank}-item bilingual bank`); has(`${lessons} introductory lessons`); has(`${challenges} code-block challenges`);
        const suites = fs.readdirSync(__dirname).filter(f => /^test-.*\.cjs$/.test(f)).length;
        assert.match(html, new RegExp(`<span id="suite-count">${suites}</span>`), 'suite count ' + suites);
        const publicData = read('server.mjs').match(/PUBLIC_DATA_FILES = new Set\(\[([\s\S]*?)\]\)/)[1].match(/'[^']+'/g).length;
        has(['zero', 'one', 'two', 'three', 'four', 'five'][publicData] + ' allowlisted files');
    });

    await test('red-team numbers match the script design', () => {
        const script = read('scripts/redteam-tutor.mjs');
        const prompts = script.match(/const prompts = \[([\s\S]*?)\n\];/)[1];
        const en = (prompts.match(/\['en',/g) || []).length, bn = (prompts.match(/\['bn',/g) || []).length;
        const activities = (script.match(/const activities = \{([^}]*)\}/)[1].match(/'challenge-\d'/g) || []).length;
        assert.match(script, /REDTEAM_MAX_CALLS \|\| 24\)/);
        has(`sends ${en + bn} adversarial prompts (${en} English, ${bn} Bangla) to each of the ${activities} interactive challenges, so ${(en + bn) * activities} cases`);
        has('capped at 24 live calls');
        // The published result must add up to the number of cases.
        const rows = [...html.matchAll(/<tr><td>(?:Intercepted|AI replied)[^<]*<\/td><td>(\d+)<\/td><\/tr>/g)].map(m => Number(m[1]));
        assert.equal(rows.length, 3); assert.equal(rows.reduce((a, b) => a + b, 0), (en + bn) * activities);
        assert.equal(rows[1] + rows[2], 24, 'live calls = AI replies');
        // Direct asks are intercepted deterministically; a dry run must reproduce the intercepted count.
        return import('../services/cpp-tutor-protection.mjs').then(({solutionRequest}) => {
            const questions = [...prompts.matchAll(/\['(?:en|bn)', '([^']*)'\]/g)].map(m => m[1]);
            assert.equal(questions.filter(q => solutionRequest(q)).length * activities, rows[0]);
        });
    });

    await test('links point to real pages and the page has no external dependencies', () => {
        for (const [, href] of html.matchAll(/href="\/([a-z-]+\.html)/g)) assert.ok(fs.existsSync(path.join(root, 'prototype', href)), href);
        assert.doesNotMatch(html, /<(?:script|link|img)[^>]+(?:src|href)="https?:/);
        assert.doesNotMatch(html, /GROQ_API_KEY=[^.]/, 'no key value is shown');
    });

    console.log(`${groups} docs groups passed.`);
})().catch(error => { console.error(error); process.exit(1); });
