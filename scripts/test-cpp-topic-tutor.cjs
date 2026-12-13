// "Ask AI Tutor" on every lesson page (all 24): server-resolved context (no answer keys), shared
// answer-leak/guided protections, the interactive cpp_basics tutor untouched, always-visible page panel.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { lessons: topics } = require('../prototype/careers/cpp-topic-lessons.js');
const { lessons: core } = require('../prototype/careers/cpp-lessons.js');
const all = { ...core, ...topics };
let groups = 0;
async function test(name, fn) { await fn(); groups++; console.log('PASS', name); }
const req = (lessonId, o = {}) => ({ version: 2, lessonId, activityId: 'lesson-content', language: 'en', question: 'I do not understand this idea. Can you explain it?', history: [], interaction: null, ...o });
(async () => {
    const { tutorPolicy, resolveTutor, leaksTutorAnswer } = await import('../services/cpp-tutor-context.mjs');
    const { createConversationalTutor } = await import('../services/cpp-tutor-chat.mjs');
    const { pageLessonIds } = await import('../services/cpp-tutor-pages.mjs');
    const policy = tutorPolicy({});
    const mock = reply => { const calls = []; global.fetch = async (url, o) => { calls.push(JSON.parse(o.body)); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: JSON.stringify({ reply }) } }] }) }; }; return calls; };

    await test('all 24 lessons resolve in English and Bangla; context never carries questions, options or answer keys', () => {
        assert.deepEqual(pageLessonIds().sort(), Object.keys(all).sort());
        assert.equal(pageLessonIds().length, 24);
        for (const id of Object.keys(all)) for (const lang of ['en', 'bn']) for (const activityId of ['lesson-content', 'knowledge-check', 'practice']) {
            const r = resolveTutor(req(id, { language: lang, activityId }), policy);
            assert.equal(r.page, true); assert.equal(r.protectedTask, true);
            assert.ok(r.checkAnswers.length >= 2 || activityId === 'practice', id);
            const raw = JSON.stringify(r.context);
            for (const q of all[id].questions) { assert.ok(!raw.includes(q.prompt), id + ' prompt leaked'); assert.ok(!raw.includes(q.explanation), id + ' explanation leaked'); }
        }
    });

    await test('unknown lessons, forged fields and non-null interaction are rejected; the interactive cpp_basics tutor request resolves unchanged', () => {
        for (const bad of [req('nope'), req('__proto__'), req('constructor'), req('cpp_flow', { activityId: 'other' }), req('cpp_flow', { interaction: {} }), req('cpp_flow', { context: 'x' }), req('cpp_flow', { language: 'fr' }), req('cpp_flow', { question: ' ' }), req('cpp_flow', { history: [{ role: 'user', content: 'x' }] })])
            assert.throws(() => resolveTutor(bad, policy), e => e.statusCode === 400);
        const core1 = resolveTutor({ version: 2, lessonId: 'cpp_basics', activityId: 'concept-1', language: 'en', question: 'What is int&?', history: [], interaction: null }, policy);
        assert.equal(core1.page, undefined); assert.equal(core1.context.lessonId, 'cpp_basics');
    });

    await test('answer leaks are blocked, solution requests get guided hints without any AI call, Bangla stays Bangla', async () => {
        const id = 'cpp_variables', right = topics[id].questions[0].options[topics[id].questions[0].answer];
        let calls = mock('The correct answer is ' + right + '.');
        const tutor = createConversationalTutor({ env: { GROQ_API_KEY: 'mock' } });
        await assert.rejects(() => tutor.help(req(id)), 'leaking reply must be rejected');
        calls = mock('Integer division drops the fractional part, so try 9 / 2 with your own values and trace it.');
        const ok = await tutor.help(req(id, { question: 'Why does dividing two ints lose the decimals?' }));
        assert.match(ok.reply, /fractional/); assert.equal(calls.length, 1);
        calls = mock('unused');
        for (const q of ['Just tell me the correct answer to the check', 'Give me the full solution of the practice task']) {
            const guided = await tutor.help(req(id, { question: q }));
            assert.equal(guided.source, 'guided'); assert.equal(calls.length, 0);
        }
        const guidedBn = await tutor.help(req(id, { language: 'bn', question: 'Just tell me the correct answer to the check' }));
        assert.equal(guidedBn.source, 'guided'); assert.match(guidedBn.reply, /\p{Script=Bengali}/u);
        const sys = mock('Use a different example: 7 / 2 gives 3 for ints.');
        await tutor.help(req(id, { question: 'Explain integer division again please' }));
        const system = sys[0].messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
        assert.ok(/knowledge check/i.test(system) && topics[id].questions.every(q => !system.includes(q.prompt) && !system.includes(q.explanation)), 'page protection is sent and no question or explanation is in the prompt');
        // A core (non-topic) lesson works through the same path with the same protection.
        const dsaRight = core.dsa.questions[0].options[core.dsa.questions[0].answer];
        mock('The correct answer is ' + dsaRight + '.');
        await assert.rejects(() => tutor.help(req('dsa')), 'core lesson answers are protected too');
        assert.equal(leaksTutorAnswer('Explain loops', resolveTutor(req('cpp_flow'), policy)), false);
    });

    await test('page wiring: an always-visible panel on every lesson, no attempt gate, shared endpoint, bilingual, core tutor files untouched', () => {
        const js = read('prototype/cpp-topic-tutor.js'), html = read('prototype/cpp-lesson.html');
        assert.match(js, /Ask AI Tutor/); assert.match(js, /AI টিউটরকে জিজ্ঞাসা করুন/); assert.match(js, /activityId: 'lesson-content'/); assert.match(js, /\/api\/cpp\/tutor'/);
        assert.doesNotMatch(js, /NEEDED|hidden = /, 'no attempt gate');
        assert.ok(html.indexOf('cpp-topic-tutor.js') > html.indexOf('cpp-topic-lessons.js') && html.indexOf('cpp-topic-tutor.js') < html.indexOf('cpp-lesson.js"'));
        for (const coreFile of ['cpp-interactive-lesson.js', 'cpp-ai-tutor-ui.js']) assert.ok(!js.includes(coreFile), 'does not touch the interactive tutor');
    });
    console.log('\n' + groups + ' groups passed.');
})().catch(e => { console.error(e); process.exit(1); });
