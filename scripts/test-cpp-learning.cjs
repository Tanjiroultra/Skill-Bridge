const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const read = name => readFileSync(path.join(root, name), 'utf8');
let groups = 0;
async function test(name, fn) { await fn(); groups++; console.log('PASS', name); }
function model(storage = new Map()) {
    const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
    const context = vm.createContext({ Date, localStorage });
    vm.runInContext(read('prototype/careers/cpp-lessons.js'), context);
    return { context, storage, run: code => vm.runInContext(code, context) };
}
// Small DOM harness for real workspace event handlers; no external packages required.
function node(tag = 'div') {
    return { tag, children: [], listeners: {}, style: {}, value: '', textContent: '',
        appendChild(child) { this.children.push(child); },
        append(...children) { this.children.push(...children); },
        setAttribute(key, value) { this[key] = value; },
        addEventListener(event, handler) { this.listeners[event] = handler; },
        replaceChildren() { this.children = []; },
        querySelectorAll(selector) { return selector === 'article.skill-card' ? this.children.filter(n => n.tag === 'article' && n.className === 'skill-card') : selector === 'textarea' ? this.children.flatMap(n => n.tag === 'textarea' ? [n] : n.querySelectorAll(selector)) : this.children; }
    };
}
(async () => {
    await test('all 4096 rating/outcome combinations prioritize missed answers, then lower confidence', () => {
        const h = model();
        h.run(`
            const ids = Object.keys(CPP_LESSONS);
            for (let mask = 0; mask < 16; mask++) {
                for (let combination = 0; combination < 256; combination++) {
                    const ratings = Object.fromEntries(ids.map((id, i) => [id, (combination >> (i * 2)) & 3]));
                    const baseline = { careerId: 'cpp', results: ids.map((skillId, i) => ({ skillId, isCorrect: !!(mask & (1 << i)) })) };
                    const list = cppRecommendations(ratings, baseline);
                    if (list.length !== 4) throw Error('Missing subjects');
                    list.forEach((item, i) => {
                        if (!item.reason || item.recommended !== (item.missed || item.rating < 3)) throw Error('Incorrect explanation/category');
                        const next = list[i + 1];
                        if (next && ((!item.missed && next.missed) || (item.missed === next.missed && item.rating > next.rating))) throw Error('Incorrect priority');
                    });
                }
            }
        `);
        assert.equal(h.run('cppRecommendations({}, {}).length'), 0);
    });
    await test('four complete lessons; every answer combination scores correctly and partial answers fail', () => {
        const h = model();
        h.run(`for (const [id, lesson] of Object.entries(CPP_LESSONS)) {
            if (!lesson.objectives.length || lesson.blocks.length < 3 || !lesson.blocks.some(b => b.code) ||
                !lesson.mistakes.length || !lesson.takeaways.length || lesson.exercise.skill_id !== id) throw Error('Incomplete lesson');
            for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
                const expected = Number(a === lesson.questions[0].answer) + Number(b === lesson.questions[1].answer);
                const result = scoreCppLesson(id, [a,b]);
                if (result.score !== expected || result.passed !== (expected === 2)) throw Error('Bad score');
            }
        }`);
        for (const answers of ['[]', '[null, 1]', '[0, 5]', '[0, 1, 2]']) {
            assert.throws(() => h.run(`scoreCppLesson('cpp_basics', ${answers})`), /answer every/);
        }
    });
    await test('beginner exercise has matching English/Bangla tasks and retains its existing identity', () => {
        const h = model();
        const exercise = h.run('CPP_LESSONS.cpp_basics.exercise');
        assert.equal(exercise.skill_id, 'cpp_basics');
        assert.equal(exercise.title, 'Increase a Score Using a Function');
        assert.equal(exercise.translations.bn.title, 'ফাংশন ব্যবহার করে স্কোর বাড়ান');
        for (const copy of [exercise, exercise.translations.bn]) {
            assert.ok(copy.detail.includes('void addBonus(int& score, int bonus)'));
            assert.ok(copy.detail.includes('void addBonusByValue(int score, int bonus)'));
            assert.ok(copy.detail.includes('main()'));
            for (const expected of ['10', '5', '15', '0', '-3', '7']) assert.ok(copy.detail.includes(expected));
            assert.ok(copy.proof.includes('C++'));
        }
        assert.match(exercise.detail, /Start each test with a fresh score of 10/);
        assert.match(exercise.detail, /Does the original score change/);
    });
    await test('lesson workspace restores old text-based signatures, saves stable identity and preserves general work', async () => {
        const h = model(); h.context.document = { createElement: node }; h.context.console = console;
        vm.runInContext(read('prototype/cpp-workspace.js'), h.context);
        const key = 'skillbridge.cpp.lessonWork.cpp_basics.v1';
        const legacy = JSON.stringify({planSignature:JSON.stringify({summary:'Guided practice',tasks:[{skill_id:'cpp_basics',title:'Old wording',detail:'Old instructions'}]}),solutions:{0:'previous solution'},savedAt:'2026-11-21T00:00:00Z'});
        h.storage.set(key, legacy); h.storage.set('skillbridge.cpp.work.v1', 'general work untouched');
        const mount = expression => {
            const output = node(); output.children = [node('article')]; output.children[0].className = 'skill-card';
            h.context.output = output;
            h.run(`addCppWorkspaces({summary:'Guided practice',tasks:[${expression}]}, output, '${key}', 'cpp_basics')`);
            return output.children[0];
        };
        let card = mount('CPP_LESSONS.cpp_basics.exercise');
        assert.equal(card.children.find(n=>n.tag==='textarea').value,'previous solution');
        assert.equal(h.storage.get(key),legacy,'Opening must not rewrite historical work');
        card.children.find(n=>n.tag==='textarea').value='updated solution';
        await card.children.find(n=>n.textContent==='Save My Solution').listeners.click();
        assert.deepEqual(JSON.parse(JSON.parse(h.storage.get(key)).planSignature),{lessonId:'cpp_basics'});
        card = mount('({...CPP_LESSONS.cpp_basics.exercise,...CPP_LESSONS.cpp_basics.exercise.translations.bn})');
        assert.equal(card.children.find(n=>n.tag==='textarea').value,'updated solution');
        assert.equal(h.storage.get('skillbridge.cpp.work.v1'),'general work untouched');
        h.storage.set(key,JSON.stringify({planSignature:JSON.stringify({summary:'Guided practice',tasks:[{skill_id:'dsa'}]}),solutions:{0:'other lesson'}}));
        assert.equal(mount('CPP_LESSONS.cpp_basics.exercise').children.find(n=>n.tag==='textarea').value,'');
    });
    await test('five progress states, reload persistence, retries and preservation of other records', () => {
        const h = model(); h.storage.set('skillbridge.cpp.baseline.v1', 'original');
        assert.equal(h.run('cppLearningState()'), 'Not started');
        assert.equal(h.run(`cppLearningState(updateCppLearning('cpp_basics', 'opened'))`), 'Lesson opened');
        assert.throws(() => h.run(`updateCppLearning('cpp_basics', 'check', [0,2])`), /studied/);
        assert.equal(h.run(`cppLearningState(updateCppLearning('cpp_basics', 'studied'))`), 'Lesson studied');
        assert.equal(h.run(`cppLearningState(updateCppLearning('cpp_basics', 'check', [1,1]))`), 'Knowledge check completed');
        assert.equal(h.run(`cppLearningState(updateCppLearning('cpp_basics', 'check', [0,2]))`), 'Knowledge check passed');
        const fresh = model(h.storage);
        assert.equal(fresh.run(`cppLearningState(readCppLearning().cpp_basics)`), 'Knowledge check passed');
        fresh.run(`updateCppLearning('git', 'studied')`);
        assert.equal(fresh.run(`cppLearningState(readCppLearning().cpp_basics)`), 'Knowledge check passed');
        assert.equal(h.storage.get('skillbridge.cpp.baseline.v1'), 'original');
        fresh.run(`updateCppLearning('cpp_basics', 'check', [1,1])`);
        assert.equal(fresh.run(`cppLearningState(readCppLearning().cpp_basics)`), 'Knowledge check completed');
    });
    await test('invalid or unavailable storage never reports a successful write', () => {
        for (const raw of ['{', 'null', '[]', '{"cpp_basics":{"check":{}}}']) {
            const h = model(); h.storage.set('skillbridge.cpp.learning.v1', raw);
            assert.throws(() => h.run(`updateCppLearning('cpp_basics', 'opened')`));
            assert.equal(h.storage.get('skillbridge.cpp.learning.v1'), raw);
        }
        const h = model(); h.context.localStorage.setItem = () => { throw Error('quota'); };
        assert.throws(() => h.run(`updateCppLearning('git', 'studied')`), /quota/);
    });
    await test('existing AI workspaces restore/save, merge other solutions, and send Git-aware review requests', async () => {
        const h = model(); const output = node(); output.children = [node('article'), node('article'), node('article')];
        output.children.forEach(n => n.className = 'skill-card');
        let sent;
        h.context.document = { createElement: node };
        h.context.console = console;
        h.context.fetch = async (url, options) => {
            sent = { url, data: JSON.parse(options.body) };
            return { ok: true, json: async () => ({ review: { what_works: 'Good staging', potential_issue: 'Check status', hint: 'Inspect staged diff', test_to_try: 'Edit after staging' } }) };
        };
        h.context.output = output;
        h.run(`var plan = { summary: 'Saved AI plan', tasks: ['cpp_basics', 'dsa', 'git'].map(id => CPP_LESSONS[id].exercise) };
            localStorage.setItem('skillbridge.cpp.work.v1', JSON.stringify({planSignature: JSON.stringify(plan), solutions: {0:'original C++',2:'git status'}}));`);
        vm.runInContext(read('prototype/cpp-workspace.js'), h.context);
        h.run('addCppWorkspaces(plan, output)');
        const card = output.children[2];
        const editor = card.children.find(n => n.tag === 'textarea');
        assert.equal(editor.value, 'git status');
        assert.match(editor.placeholder, /Git terminal/);
        h.run(`localStorage.setItem('skillbridge.cpp.work.v1', JSON.stringify({planSignature: JSON.stringify(plan), solutions: {0:'newer C++',2:'git status'}}))`);
        editor.value = 'git diff --staged';
        await card.children.find(n => n.textContent === 'Save My Solution').listeners.click();
        const saved = JSON.parse(h.storage.get('skillbridge.cpp.work.v1'));
        assert.equal(saved.solutions[0], 'newer C++');
        assert.equal(saved.solutions[2], 'git diff --staged');
        await card.children.find(n => n.textContent === 'Review My Git Work with AI').listeners.click();
        assert.equal(sent.url, '/api/cpp/review');
        assert.equal(sent.data.exercise.skill_id, 'git');
        assert.equal(sent.data.code, 'git diff --staged');
        assert.ok(card.children.some(n => n.textContent.includes('commands have not been executed')));
        assert.match(read('services/cpp-review.mjs'), /Never suggest compiling Git commands/);
    });
    await test('C++ page restores and regenerates AI exercises with the extracted shared workspace', async () => {
        const h = model();
        const elements = new Map();
        const query = selector => {
            if (selector.startsWith('input')) return null;
            if (!elements.has(selector)) elements.set(selector, node());
            return elements.get(selector);
        };
        h.context.document = { createElement: node, querySelector: query };
        h.context.console = console;
        h.run(`var aiPlan = {summary:'Test plan', tasks:['cpp_basics','dsa','git'].map(id => CPP_LESSONS[id].exercise)};
            localStorage.setItem('skillbridge.cpp.aiPlan.v1', JSON.stringify({plan:aiPlan}));
            localStorage.setItem('skillbridge.cpp.ratings.v1', JSON.stringify({ratings:{cpp_basics:1,dsa:1,debugging:1,git:1}}));
            localStorage.setItem('skillbridge.cpp.baseline.v1', JSON.stringify({results:Object.keys(CPP_LESSONS).map(skillId=>({skillId,isCorrect:false}))}));`);
        for (const file of ['careers/cpp.js','careers/cpp-questions.js','cpp-workspace.js','cpp-app.js']) {
            vm.runInContext(read('prototype/' + file), h.context);
        }
        const cards = () => query('#cpp-ai-plan-output').querySelectorAll('article.skill-card');
        assert.equal(cards().length, 3);
        assert.ok(cards().every(card => card.children.some(n => n.tag === 'textarea')));
        assert.ok(cards().every(card => card.children.some(n => n.tag === 'a' && n.href.startsWith('cpp-lesson.html?skill='))));
        let requested;
        h.context.fetch = async (url, options) => {
            requested = {url, body:JSON.parse(options.body)};
            return {ok:true, json: async()=>({plan:h.run('aiPlan')})};
        };
        await query('#generate-cpp-ai-plan').listeners.click();
        assert.equal(requested, undefined, 'View My Exercises must not call AI');
        await query('#regenerate-cpp-exercises').listeners.click();
        await query('#confirm-cpp-regeneration').listeners.click();
        assert.equal(requested.url, '/api/cpp/plan');
        assert.equal(requested.body.results.length, 4);
        assert.equal(cards().length, 3);
        assert.equal(query('#generate-cpp-ai-plan').disabled, false);
        assert.ok(JSON.parse(h.storage.get('skillbridge.cpp.aiPlan.v1')).plan);
        const assessment = require('../prototype/cpp-assessment.js');
        const expanded = assessment.score('baseline', Object.fromEntries(assessment.bank.baseline.map(q => [q.id, q.correctIndex])),
            {cpp_basics:1,dsa:1,debugging:1,git:1});
        h.context.CppAssessment = { read: () => [expanded], latestBaseline: assessment.latestBaseline };
        h.storage.delete('skillbridge.cpp.baseline.v1');
        await query('#regenerate-cpp-exercises').listeners.click();
        await query('#confirm-cpp-regeneration').listeners.click();
        assert.equal(requested.body.assessment.id, expanded.id);
        assert.equal(requested.body.assessment.results.length, 16);
        assert.equal(requested.body.results, undefined);
        assert.equal(cards().length, 3);
    });
    await test('HTML integration has unique IDs, valid local scripts, and roadmap precedes AI exercises', () => {
        for (const file of ['cpp.html', 'cpp-lesson.html', 'index.html', 'lesson.html']) {
            const html = read('prototype/' + file);
            const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
            assert.equal(new Set(ids).size, ids.length, file + ' duplicate ids');
            for (const m of html.matchAll(/<script src="([^"]+)"/g)) read('prototype/' + m[1]);
        }
        const html = read('prototype/cpp.html');
        assert.ok(html.indexOf('id="cpp-plan-output"') < html.indexOf('id="cpp-ai-exercises"'));
        assert.ok(html.indexOf('cpp-workspace.js') < html.indexOf('cpp-app.js'));
        assert.match(read('prototype/cpp-app.js'), /addCppWorkspaces\(plan, aiPlanOutput\)/);
        assert.match(read('prototype/cpp-lesson.js'), /skillbridge\.cpp\.lessonWork\./);
    });
    console.log(`${groups} guided-learning test groups passed.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
