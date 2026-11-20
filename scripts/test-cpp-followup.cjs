const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = process.argv[2] || join(__dirname, '..');
let checks = 0;
function test(name, run) { run(); checks++; console.log('PASS', name); }
function setup() {
    const elements = new Map();
    const storage = new Map();
    const selections = new Map();
    function element(id) {
        if (!elements.has(id)) elements.set(id, {
            innerHTML: '', textContent: '', listeners: {},
            addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
            querySelector(selector) { return selections.get(selector) || null; },
            replaceChildren() { this.innerHTML = ''; this.textContent = ''; },
            insertAdjacentHTML(where, html) { this.innerHTML += html; }
        });
        return elements.get(id);
    }
    const context = vm.createContext({ console, Date, document: { querySelector: element },
        window: { addEventListener() {} },
        localStorage: { getItem: key => storage.get(key) ?? null,
            setItem: (key, value) => storage.set(key, value) } });
    for (const file of ['careers/cpp.js', 'careers/cpp-questions.js', 'cpp-app.js', 'careers/cpp-followup.js']) {
        vm.runInContext(readFileSync(join(root, 'prototype', file), 'utf8'), context, { filename: file });
    }
    const evaluate = code => vm.runInContext(code, context);
    const submit = id => element(id).listeners.submit.forEach(fn => fn({ preventDefault() {} }));
    const answer = (id, value) => selections.set(`input[name="${id}"]:checked`, { value: String(value) });
    return { context, storage, element, evaluate, submit, answer, selections };
}
test('four new questions cover exactly the baseline competencies', () => {
    const h = setup();
    assert.equal(h.evaluate('CPP_FOLLOWUP_QUESTIONS.length'), 4);
    assert.equal(h.evaluate('CPP_FOLLOWUP_QUESTIONS.every((q, i) => q.skillId === CPP_BASELINE_QUESTIONS[i].skillId && q.id !== CPP_BASELINE_QUESTIONS[i].id)'), true);
});
test('scoring covers all 16 correct/incorrect combinations and rejects incomplete or invalid answers', () => {
    const h = setup();
    for (let mask = 0; mask < 16; mask++) {
        const result = h.evaluate(`scoreCppFollowup(Object.fromEntries(CPP_FOLLOWUP_QUESTIONS.map((q,i) => [q.id, (${mask} & (1 << i)) ? q.correctIndex : (q.correctIndex + 1) % 4])))`);
        assert.equal(result.score, mask.toString(2).replace(/0/g, '').length);
        assert.equal(h.evaluate(`validCppAssessment(${JSON.stringify(result)}, CPP_FOLLOWUP_QUESTIONS, true)`), true);
    }
    for (const answer of ['{}', '{followup1: -1}', '{followup1: 4}', '{followup1: NaN}']) {
        assert.throws(() => h.evaluate(`scoreCppFollowup(${answer})`), /answer all four/);
    }
});
function baseline(h) {
    [1, 0, 0, 0].forEach((a, i) => h.answer(`q${i + 1}`, a));
    h.submit('#cpp-assessment-form');
    return h.storage.get('skillbridge.cpp.baseline.v1');
}
test('existing baseline saves once, refreshes dashboard, and rejects partial follow-up', () => {
    const h = setup();
    const original = baseline(h);
    assert.equal(JSON.parse(original).score, 2);
    assert.match(h.element('#cpp-progress').textContent, /baseline: 2\/4/);
    h.answer('q1', 0); h.submit('#cpp-assessment-form');
    assert.equal(h.storage.get('skillbridge.cpp.baseline.v1'), original);
    h.submit('#cpp-followup-form');
    assert.match(h.element('#cpp-followup-status').textContent, /answer all four/);
    assert.equal(h.storage.has('skillbridge.cpp.followup.v1'), false);
});
test('follow-up requires baseline, persists, compares, restores and replaces only latest result', () => {
    const h = setup();
    [2, 1, 1, 3].forEach((a, i) => h.answer(`followup${i + 1}`, a));
    h.submit('#cpp-followup-form');
    assert.match(h.element('#cpp-followup-status').textContent, /baseline assessment first/);
    const original = baseline(h);
    h.storage.set('skillbridge.cpp.aiPlan.v1', 'unchanged');
    h.submit('#cpp-followup-form');
    assert.equal(JSON.parse(h.storage.get('skillbridge.cpp.followup.v1')).score, 4);
    assert.match(h.element('#cpp-progress').innerHTML, /Change: \+2/);
    assert.match(h.element('#cpp-progress').innerHTML, /Incorrect → correct/);
    h.evaluate('initCppFollowup()');
    assert.match(h.element('#cpp-progress').innerHTML, /Latest follow-up: 4\/4/);
    [0, 0, 0, 0].forEach((a, i) => h.answer(`followup${i + 1}`, a));
    h.submit('#cpp-followup-form');
    assert.match(h.element('#cpp-progress').innerHTML, /Change: -2/);
    assert.match(h.element('#cpp-progress').innerHTML, /Correct → incorrect/);
    assert.equal(h.storage.get('skillbridge.cpp.baseline.v1'), original);
    assert.equal(h.storage.get('skillbridge.cpp.aiPlan.v1'), 'unchanged');
});
test('malformed, inconsistent and inaccessible storage do not crash or overwrite baseline', () => {
    for (const raw of ['{', 'null', '{}']) {
        const h = setup(); h.storage.set('skillbridge.cpp.baseline.v1', raw);
        h.evaluate('initCppFollowup()'); h.submit('#cpp-followup-form');
        assert.equal(h.storage.get('skillbridge.cpp.baseline.v1'), raw);
        assert.match(h.element('#cpp-followup-status').textContent, /Unable|baseline/);
    }
    const h = setup(); const original = baseline(h);
    const data = JSON.parse(original); data.score = 4;
    assert.equal(h.evaluate(`validCppAssessment(${JSON.stringify(data)}, CPP_BASELINE_QUESTIONS)`), false);
    data.score = 2; data.results[1] = data.results[0];
    assert.equal(h.evaluate(`validCppAssessment(${JSON.stringify(data)}, CPP_BASELINE_QUESTIONS)`), false);
    [2, 1, 1, 3].forEach((a, i) => h.answer(`followup${i + 1}`, a));
    h.context.localStorage.setItem = () => { throw Error('quota'); };
    h.submit('#cpp-followup-form');
    assert.match(h.element('#cpp-followup-status').textContent, /Unable to save/);
    assert.equal(h.storage.get('skillbridge.cpp.baseline.v1'), original);
    h.context.localStorage.getItem = () => { throw Error('blocked'); };
    assert.doesNotThrow(() => h.evaluate('initCppFollowup()'));
});
test('C++ HTML scripts exist and all sections remain within the page body', () => {
    const html = readFileSync(join(root, 'prototype/cpp.html'), 'utf8');
    assert.equal((html.match(/<body\b[^>]*>/g) || []).length, 1);
    assert.ok(html.lastIndexOf('</section>') < html.indexOf('</main>'));
    assert.ok(html.indexOf('</main>') < html.indexOf('</body>'));
    for (const match of html.matchAll(/<script src="([^"]+)"/g)) readFileSync(join(root, 'prototype', match[1]));
});
console.log(`${checks} test groups passed.`);
