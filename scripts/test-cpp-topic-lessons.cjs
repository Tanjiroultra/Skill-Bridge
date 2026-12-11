// Topic lessons for the Software Engineer roadmap: content shape, curriculum mapping,
// shared progress store, unchanged core recommendations and honest AI-review routing.
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const read = name => readFileSync(path.join(root, name), 'utf8');
let groups = 0;
function test(name, fn) { fn(); groups++; console.log('PASS', name); }
const CORE = ['cpp_basics', 'dsa', 'debugging', 'git'];
function context(files) {
    const storage = new Map();
    const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
    const ctx = vm.createContext({ Date, localStorage, console });
    for (const file of files) vm.runInContext(read('prototype/' + file), ctx, { filename: file });
    return { ctx, storage, run: code => vm.runInContext(code, ctx) };
}
const C = require('../prototype/careers/cpp-curriculum.js');
const { lessons: L } = require('../prototype/careers/cpp-topic-lessons.js');
const allTopics = [...C.topics, ...C.futureTopics];

test('every topic lesson has complete content and a valid two-question check', () => {
    assert.equal(Object.keys(L).length, 20);
    for (const [id, lesson] of Object.entries(L)) {
        assert.ok(!CORE.includes(id), id);
        for (const key of ['title', 'topicId']) assert.ok(typeof lesson[key] === 'string' && lesson[key].trim(), id + ' ' + key);
        assert.ok(lesson.objectives.length >= 2, id);
        assert.equal(lesson.blocks.length, 3, id);
        lesson.blocks.forEach(b => { assert.ok(b.title && b.text && b.text.length > 120, id + ' block'); if (b.code !== undefined) assert.ok(b.code.trim()); });
        assert.ok(lesson.mistakes.length >= 3 && lesson.takeaways.length >= 2, id);
        assert.equal(lesson.questions.length, 2, id);
        for (const q of lesson.questions) {
            assert.ok(q.prompt && q.explanation && q.options.length === 3, id);
            assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, id);
            assert.equal(new Set(q.options).size, q.options.length, id + ' duplicate option');
        }
        const ex = lesson.exercise;
        assert.ok(CORE.includes(ex.skill_id), id + ' skill_id must stay a core competency for the API schema');
        assert.ok(ex.title && ex.detail.includes('Step 1') && ex.proof, id);
        assert.ok(ex.review === undefined || ex.review === 'self', id);
    }
});

test('curriculum maps each topic lesson to exactly one topic; optional specializations stay planned', () => {
    assert.deepEqual(Object.values(C.topicLessons).sort(), Object.keys(L).sort());
    for (const [topicId, lessonId] of Object.entries(C.topicLessons)) {
        const topic = allTopics.find(t => t.id === topicId);
        assert.ok(topic, topicId);
        assert.equal(topic.lessonId, lessonId);
        assert.equal(topic.availability, 'implemented');
        assert.equal(topic.coverage, 'introductory');
        assert.equal(L[lessonId].topicId, topicId);
    }
    const common = new Set(C.careerPath.phases.flatMap(p => p.subjectIds));
    const optional = C.careerPath.optionalPaths.flatMap(p => p.subjectIds).filter(id => !common.has(id));
    for (const t of allTopics.filter(t => optional.includes(t.subjectId))) { assert.equal(t.lessonId, null, t.id); assert.equal(t.availability, 'planned'); }
    for (const t of allTopics.filter(t => common.has(t.subjectId))) assert.ok(t.lessonId, 'common-path topic without lesson: ' + t.id);
    for (const [partial, related] of Object.entries(C.relatedTopics)) {
        assert.equal(allTopics.find(t => t.id === partial).coverage, 'partial');
        assert.ok(allTopics.find(t => t.id === related).lessonId);
    }
});

test('core lessons and diagnostic recommendations are unchanged by topic lessons', () => {
    const h = context(['careers/cpp-lessons.js', 'careers/cpp-topic-lessons.js']);
    assert.deepEqual(JSON.parse(h.run('JSON.stringify(Object.keys(CPP_LESSONS))')), CORE);
    h.run(`var baseline={careerId:'cpp',results:${JSON.stringify(CORE.map(skillId => ({ skillId, isCorrect: skillId !== 'git' })))}};`);
    const recs = JSON.parse(h.run(`JSON.stringify(cppRecommendations({cpp_basics:3,dsa:3,debugging:3,git:3},baseline))`));
    assert.deepEqual(recs.map(r => r.id).sort(), [...CORE].sort());
    assert.equal(recs[0].id, 'git');
});

test('topic lesson progress uses the shared store, validates answers and survives reload', () => {
    const h = context(['careers/cpp-lessons.js', 'careers/cpp-topic-lessons.js']);
    assert.throws(() => h.run(`updateCppLearning('cpp_flow','check',[1,0])`), /Mark the lesson studied/);
    h.run(`updateCppLearning('cpp_flow','opened'); updateCppLearning('cpp_flow','studied');`);
    const failed = JSON.parse(h.run(`JSON.stringify(updateCppLearning('cpp_flow','check',[0,0]))`));
    assert.equal(failed.check.passed, false);
    const passed = JSON.parse(h.run(`JSON.stringify(updateCppLearning('cpp_flow','check',[1,0]))`));
    assert.deepEqual([passed.check.score, passed.check.total, passed.check.passed], [2, 2, true]);
    assert.throws(() => h.run(`updateCppLearning('cpp_flow','check',[1])`), /answer every question/);
    assert.throws(() => h.run(`updateCppLearning('not_a_lesson','opened')`), /Unknown lesson/);
    assert.equal(h.run(`cppLearningState(readCppLearning().cpp_flow)`), 'Knowledge check passed');
    // A page that loads only the core lessons must not accept unknown saved IDs silently.
    const coreOnly = context(['careers/cpp-lessons.js']);
    coreOnly.storage.set('skillbridge.cpp.learning.v1', h.storage.get('skillbridge.cpp.learning.v1'));
    assert.throws(() => coreOnly.run('readCppLearning()'), /Invalid saved learning progress/);
});

test('every page that reads learning progress loads the topic lessons after the core lessons', () => {
    for (const page of ['cpp.html', 'cpp-roadmap.html', 'cpp-lesson.html', 'journey.html']) {
        const html = read('prototype/' + page);
        const core = html.indexOf('careers/cpp-lessons.js'), topic = html.indexOf('careers/cpp-topic-lessons.js');
        assert.ok(core >= 0 && topic > core, page);
    }
});

test('C++ and Git exercises keep AI review; other exercises are self-checked and never sent to the C++ reviewer', () => {
    for (const [id, lesson] of Object.entries(L)) {
        const nonCpp = /^(java_|linux_|sql_|db_|http_|career_portfolio)/.test(id);
        assert.equal(lesson.exercise.review === 'self', nonCpp, id);
    }
    function node(tag = 'div') {
        return { tag, children: [], listeners: {}, style: {}, value: '', textContent: '',
            appendChild(child) { this.children.push(child); }, setAttribute(k, v) { this[k] = v; },
            addEventListener(e, f) { this.listeners[e] = f; }, replaceChildren() { this.children = []; },
            querySelectorAll(sel) { return sel === 'article.skill-card' ? this.children.filter(n => n.tag === 'article') : []; } };
    }
    const h = context(['careers/cpp-lessons.js', 'careers/cpp-topic-lessons.js']);
    h.ctx.document = { createElement: node };
    vm.runInContext(read('prototype/cpp-workspace.js'), h.ctx);
    const mount = id => {
        const output = node(); output.children = [node('article')]; output.children[0].className = 'skill-card';
        h.ctx.output = output;
        h.run(`addCppWorkspaces({summary:'Guided practice',tasks:[CPP_TOPIC_LESSONS.${id}.exercise]}, output, 'skillbridge.cpp.lessonWork.${id}.v1', null)`);
        return output.children[0].children.map(n => n.textContent);
    };
    const sql = mount('sql_basics');
    assert.ok(sql.includes('Your Answer') && sql.some(t => /AI review is available for C\+\+ and Git exercises only/.test(t)));
    assert.ok(!sql.some(t => /Review My (Code|Git Work) with AI|GroqCloud/.test(t)));
    const cpp = mount('cpp_flow');
    assert.ok(cpp.includes('Your C++ Solution') && cpp.includes('Review My Code with AI'));
    const git = mount('career_contribute');
    assert.ok(git.includes('Review My Git Work with AI'));
});

test('journey plan links skills to the new lessons without changing existing core resources', () => {
    const R = require('../prototype/careers/skill-registry.js');
    for (const [skill, resource] of Object.entries(R.resources)) {
        assert.ok(R.skills.some(s => s.id === skill), skill);
        assert.ok(CORE.includes(resource.lessonId) || L[resource.lessonId], skill);
        assert.equal(allTopics.find(t => t.id === resource.topicId)?.lessonId, resource.lessonId, skill);
    }
    assert.equal(R.resources['programming.cpp.references'].lessonId, 'cpp_basics');
    assert.equal(R.resources['programming.cpp.flow'].lessonId, 'cpp_flow');
});

test('every topic lesson has a complete Bangla version that matches the English structure and answer keys', () => {
    const { bn: B } = require('../prototype/careers/cpp-topic-lessons-bn.js');
    assert.deepEqual(Object.keys(B).sort(), Object.keys(L).sort());
    const bangla = /[ঀ-৿]/;
    for (const [id, lesson] of Object.entries(L)) {
        const b = B[id];
        assert.ok(bangla.test(b.title) && bangla.test(b.exercise.detail) && bangla.test(b.exercise.proof), id);
        assert.equal(b.objectives.length, lesson.objectives.length, id);
        assert.equal(b.mistakes.length, lesson.mistakes.length, id);
        assert.equal(b.takeaways.length, lesson.takeaways.length, id);
        assert.equal(b.blocks.length, lesson.blocks.length, id);
        b.blocks.forEach(block => { assert.ok(bangla.test(block.title + block.text), id); assert.equal(block.code, undefined, id + ': code is shared, never translated'); });
        b.questions.forEach((q, i) => {
            assert.equal(q.answer, undefined, id + ': answer keys come only from the English lesson');
            assert.equal(q.options.length, lesson.questions[i].options.length, id);
            assert.ok(bangla.test(q.prompt + q.explanation), id);
        });
        assert.equal((b.exercise.detail.match(/ধাপ [১-৯]/g) || []).length, (lesson.exercise.detail.match(/Step \d/g) || []).length, id + ' steps');
        assert.equal(b.exercise.skill_id, undefined, id);
        assert.equal(b.exercise.review, undefined, id);
    }
});

test('the Bangla switch reuses the lesson-language preference and changes questions, exercise and practice labels', () => {
    function node(tag = 'div') {
        return { tag, children: [], listeners: {}, style: {}, textContent: '', lang: '',
            appendChild(child) { this.children.push(child); return child; }, replaceChildren() { this.children = []; },
            addEventListener(e, f) { this.listeners[e] = f; } };
    }
    const h = context(['careers/cpp-lessons.js', 'careers/cpp-topic-lessons.js', 'careers/cpp-topic-lessons-bn.js', 'careers/cpp-bilingual-lessons.js', 'careers/cpp-code-challenges.js', 'cpp-code-challenge.js', 'careers/cpp-lesson-activities.js', 'cpp-lesson-evidence.js', 'cpp-topic-lesson.js']);
    h.ctx.document = { createElement: node, querySelector: () => null, title: '' };
    h.ctx.CustomEvent = class { constructor(type) { this.type = type; } };
    h.ctx.document.dispatchEvent = () => {};
    h.ctx.root = node();
    assert.equal(h.run(`CppTopicLesson.mount('cpp_basics', root)`), null, 'the interactive lesson keeps its own player');
    h.run(`var api = CppTopicLesson.mount('sql_basics', root)`);
    assert.equal(h.run('api.language()'), 'en');
    assert.equal(h.run('root.children.find(n=>n.tag==="h1").textContent'), L.sql_basics.title);
    assert.equal(h.run('api.questions(CPP_TOPIC_LESSONS.sql_basics.questions)[0].prompt'), L.sql_basics.questions[0].prompt);
    h.run(`root.children[0].children[1].value='bn'; root.children[0].children[1].listeners.change();`);
    assert.equal(h.run('api.language()'), 'bn');
    assert.equal(h.storage.get('skillbridge.cpp.lessonLanguage.v1'), 'bn');
    assert.equal(h.run('root.lang'), 'bn');
    assert.match(h.run('root.children.find(n=>n.tag==="h1").textContent'), /[ঀ-৿]/);
    const q = JSON.parse(h.run('JSON.stringify(api.questions(CPP_TOPIC_LESSONS.sql_basics.questions))'));
    assert.equal(q[0].answer, L.sql_basics.questions[0].answer);
    assert.match(q[0].prompt, /[ঀ-৿]/);
    assert.match(h.run('api.exercise(CPP_TOPIC_LESSONS.sql_basics.exercise).detail'), /ধাপ ১/);
    assert.equal(h.run('api.exercise(CPP_TOPIC_LESSONS.sql_basics.exercise).review'), 'self');
    assert.equal(h.run('api.practiceLabels().solution'), 'আপনার উত্তর');
    // A new page load restores the shared preference.
    h.ctx.root2 = node();
    assert.equal(h.run(`CppTopicLesson.mount('cpp_flow', root2).language()`), 'bn');
    assert.equal(h.run(`CppTopicLesson.mount('cpp_flow', root2).practiceLabels().solution`), 'আপনার C++ সমাধান');
    assert.equal(h.run(`CppTopicLesson.mount('career_contribute', root2).practiceLabels().solution`), 'আপনার Git command ও ব্যাখ্যা');
    // Code blocks are rendered from the shared English source in both languages.
    const codes = JSON.parse(h.run('JSON.stringify(root.children.filter(n=>n.tag==="section").flatMap(s=>s.children.filter(c=>c.tag==="pre").map(p=>p.children[0].textContent)))'));
    assert.deepEqual(codes, L.sql_basics.blocks.filter(b => b.code).map(b => b.code));
});

console.log(groups + ' topic-lesson test groups passed.');
