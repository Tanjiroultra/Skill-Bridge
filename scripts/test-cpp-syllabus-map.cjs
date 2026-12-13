// Checks the CPA syllabus alignment data: every lesson labelled, ids valid, official weights intact,
// honest claims (covered objectives must be found in the lesson text, listed gaps must really be absent),
// and no forbidden wording ("certified", "official preparation") in claims.
const path = require('node:path');
const assert = require('node:assert/strict');
const M = require('../prototype/careers/cpp-syllabus-map.js');
const C = require('../prototype/careers/cpp-curriculum.js');
const { lessons: core } = require('../prototype/careers/cpp-lessons.js');
const { lessons: topic } = require('../prototype/careers/cpp-topic-lessons.js');
let groups = 0;
function test(name, fn) { fn(); groups++; console.log('PASS', name); }
const all = { ...core, ...topic };
const text = id => { const l = all[id]; return l.blocks.map(b => (b.code || '') + ' ' + b.text).join(' ') + ' ' + l.objectives.join(' '); };
const objIds = new Set(M.blocks.flatMap(b => b.objectives.map(o => o.id)));

test('public weights and item counts match the published CPA-21-02 blocks', () => {
    assert.equal(M.certification.examCode, 'CPA-21-02');
    assert.equal(M.certification.sourceUrl, 'https://cppinstitute.org/cpa');
    assert.equal(M.blocks.length, 5);
    assert.equal(M.blocks.reduce((a, b) => a + b.items, 0), 40);
    assert.ok(Math.abs(M.blocks.reduce((a, b) => a + b.weightPercent, 0) - 100) < 1e-9);
    assert.deepEqual(M.blocks.map(b => b.weightPercent), [24.5, 18, 17.5, 11, 29]);
});

test('all 24 lessons are labelled exactly once', () => {
    assert.equal(Object.keys(all).length, 24);
    assert.deepEqual(Object.keys(M.lessons).sort(), Object.keys(all).sort());
    assert.deepEqual(Object.values(C.topicLessons).concat(['cpp_basics', 'dsa', 'debugging', 'git']).sort(), Object.keys(M.lessons).sort());
});

test('every label is complete and uses valid objective ids from its own blocks', () => {
    for (const [id, l] of Object.entries(M.lessons)) {
        assert.ok(l.area === 'cpa' || l.area === 'outside', id);
        if (l.area === 'outside') { assert.ok(l.reason && l.reason.length > 5, id); continue; }
        assert.ok(l.note && l.blocks.length >= 1 && l.covered && l.partial, id);
        for (const o of [...l.covered, ...l.partial]) {
            assert.ok(objIds.has(o), id + ' ' + o);
            assert.ok(l.blocks.includes(o.split('.')[0]), id + ' objective outside its blocks ' + o);
        }
        assert.ok(!l.covered.some(o => l.partial.includes(o)), id + ' overlap');
        assert.ok(l.covered.length + l.partial.length >= 1, id);
    }
});

test('"covered" claims are backed by the lesson text', () => {
    const evidence = {
        'B1.4': /bits|range|overflow|long long/i, 'B1.6': /std::string/, 'B2.1': /\bwhile\b[\s\S]*\bfor\b|\bfor\b[\s\S]*\bwhile\b/, 'B2.3': /\breturn\b/,
        'B3.1': /declaration|function/i, 'B3.2': /\bvoid\b|return type/i, 'B3.3': /overload/i, 'B4.2': /&score|\*p|dereferenc|address/i
    };
    for (const [id, l] of Object.entries(M.lessons)) for (const o of l.covered || []) {
        assert.ok(evidence[o], 'add evidence rule for ' + o);
        assert.match(text(id), evidence[o], id + ' ' + o);
    }
    const st = M.objectiveStatus();
    for (const [o, v] of Object.entries(st)) if (v.status === 'covered') assert.ok(evidence[o], 'covered objective needs an evidence rule: ' + o);
});

test('listed gaps are really absent from all lessons (guards against stale claims)', () => {
    const absent = { 'B2.2': /\bswitch\b/, 'B3.5': /recurs/i, 'B3.8': /#define|#ifdef|macro/i, 'B4.3': /pointer arithmetic/i, 'B5.8': /\bfriend\b/, 'B5.9': /namespace/i, 'B5.6': /dynamic_cast/, 'B1.5': /octal|hexadecimal|0x[0-9a-f]/i };
    const st = M.objectiveStatus();
    const everything = Object.keys(all).filter(id => M.lessons[id].area === 'cpa').map(text).join(' ');
    for (const [o, re] of Object.entries(absent)) { assert.equal(st[o].status, 'gap', o); assert.ok(!re.test(everything), o + ' now appears in a C++ lesson; update the map'); }
});

test('summary is consistent and the claim wording is honest', () => {
    const s = M.summary();
    assert.equal(s.length, 5);
    for (const b of s) assert.equal(b.covered + b.partial + b.gap, b.objectives);
    assert.ok(s.every(b => b.weightedCoveragePercent <= b.weightPercent));
    assert.ok(/Aligned to the public syllabus/.test(M.certification.claim) && /Not certified/.test(M.certification.claim));
    const claims = JSON.stringify(M).replace(/Not certified[^"]*/g, '');
    assert.doesNotMatch(claims, /official preparation|certified (course|training|prep)|CPA[- ]ready|guarantee/i);
});

console.log('\n' + groups + ' groups passed.');
