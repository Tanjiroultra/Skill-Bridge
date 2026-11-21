const assert=require('node:assert/strict');
const E=require('../prototype/cpp-lesson-evidence.js');
const engine=require('../prototype/cpp-code-challenge.js');
const catalog=require('../prototype/careers/cpp-code-challenges.js');
const c=catalog['cpp.copy-reference.coins.v1'];
const storage=()=>{const map=new Map();return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const act=(kind,extras={})=>({kind,language:'en',...extras});
const choose=(events,blockId)=>engine.next(c,events,act('select',{blankId:'update',blockId}));
let groups=0;function test(name,fn){fn();groups++;console.log('PASS',name);}
test('valid choices are deterministic, blank selections can change/clear, invalid IDs and incomplete answers are rejected',()=>{
    for(const [id,expected] of [['block-a',false],['block-b',false],['block-c',true]]){let events=choose([],id);events=engine.next(c,events,act('attempt'));assert.equal(engine.replay(c,events).finalCorrect,expected);}
    let events=choose([],'block-a');events=choose(events,'block-c');events=choose(events,null);assert.deepEqual(engine.replay(c,events).selection,{});
    assert.throws(()=>engine.next(c,events,act('attempt')));assert.throws(()=>choose([],'arbitrary source code'));assert.throws(()=>engine.next(c,[],act('select',{blankId:'missing',blockId:'block-c'})));
});
test('first correct attempt is independent completion without hints; no extra attempts or early continuation',()=>{
    assert.throws(()=>engine.next(c,[],act('continue')));
    const events=engine.next(c,choose([],'block-c'),act('attempt')),state=engine.replay(c,events);
    assert.equal(state.status,'solved_independently');assert.equal(state.attempts,1);assert.equal(state.firstAttemptCorrect,true);assert.equal(state.hintUsage,0);assert.equal(state.completed,true);
    assert.throws(()=>engine.next(c,events,act('attempt')));assert.throws(()=>choose(events,'block-a'));
    assert.equal(engine.replay(c,engine.next(c,events,act('continue'))).continued,true);
});
test('incorrect retry retains first result, automatically graduates hints and records assisted success',()=>{
    let events=engine.next(c,choose([],'block-a'),act('attempt'));let state=engine.replay(c,events);
    assert.equal(state.firstAttemptCorrect,false);assert.equal(state.hintLevel,1);assert.equal(state.hintUsage,1);assert.equal(state.completed,false);
    events=engine.next(c,events,act('attempt'));state=engine.replay(c,events);assert.equal(state.hintLevel,2);assert.equal(state.hintUsage,2);
    events=engine.next(c,events,act('hint'));assert.equal(engine.replay(c,events).hintLevel,3);
    events=engine.next(c,choose(events,'block-c'),act('attempt',{language:'bn'}));state=engine.replay(c,events);
    assert.equal(state.status,'solved_with_assistance');assert.equal(state.firstAttemptCorrect,false);assert.equal(state.finalCorrect,true);assert.equal(state.attempts,3);assert.equal(state.hintUsage,3);
});
test('hints and explained solution cannot reveal before attempts; repeated difficulty can continue without invented correctness',()=>{
    assert.throws(()=>engine.next(c,[],act('hint')));assert.throws(()=>engine.next(c,[],act('reveal')));
    let events=choose([],'block-b');for(let i=0;i<3;i++){if(i<3)assert.throws(()=>engine.next(c,events,act('reveal')));events=engine.next(c,events,act('attempt'));}
    events=engine.next(c,events,act('reveal'));const state=engine.replay(c,events);
    assert.equal(state.status,'solution_revealed');assert.equal(state.completed,true);assert.equal(state.revealed,true);assert.equal(state.firstAttemptCorrect,false);assert.equal(state.finalCorrect,false);assert.equal(state.attempts,3);
    assert.equal(engine.replay(c,engine.next(c,events,act('continue'))).continued,true);
});
function open(s){E.append('cpp_basics',{kind:'attempt',phase:'think',answerIndex:1,language:'en'},s);E.append('cpp_basics',{kind:'explanation',phase:'think',language:'en'},s);}
test('optional challenge history extends v1 evidence without altering old lesson events, preferences, progress or assessments',()=>{
    const s=storage();open(s);const oldEvents=E.read(s).lessons.cpp_basics.events;
    for(const key of ['skillbridge.cpp.learning.v1','skillbridge.cpp.assessments.v2','skillbridge.cpp.work.v1',E.languageKey])s.setItem(key,'original');
    E.appendChallenge('cpp_basics',c.id,act('select',{blankId:'update',blockId:'block-c'}),s);E.appendChallenge('cpp_basics',c.id,act('attempt'),s);
    const reload=E.read(s).lessons.cpp_basics;assert.deepEqual(reload.events,oldEvents);assert.equal(reload.challenges[c.id].summary.status,'solved_independently');assert.equal(reload.challenges[c.id].summary.firstAttemptCorrect,true);assert.ok(Number.isFinite(Date.parse(reload.challenges[c.id].summary.timestamp)));
    E.append('cpp_basics',{kind:'hint',phase:'think',language:'bn'},s);assert.equal(E.read(s).lessons.cpp_basics.challenges[c.id].summary.status,'solved_independently');
    for(const key of ['skillbridge.cpp.learning.v1','skillbridge.cpp.assessments.v2','skillbridge.cpp.work.v1',E.languageKey])assert.equal(s.getItem(key),'original');
});
test('malformed, forged, conflicting and incompatible histories are preserved instead of overwritten',()=>{
    const s=storage();open(s);E.appendChallenge('cpp_basics',c.id,act('select',{blankId:'update',blockId:'block-a'}),s);
    const saved=s.getItem(E.key),forged=JSON.parse(saved);forged.lessons.cpp_basics.challenges[c.id].summary.completed=true;s.setItem(E.key,JSON.stringify(forged));const raw=s.getItem(E.key);assert.throws(()=>E.appendChallenge('cpp_basics',c.id,act('attempt'),s));assert.equal(s.getItem(E.key),raw);
    s.setItem(E.key,saved);const conflicting=choose([],'block-b');assert.throws(()=>E.appendChallenge('cpp_basics',c.id,act('attempt'),s,conflicting),/another tab/);assert.equal(s.getItem(E.key),saved);
    const events=engine.next(c,choose([],'block-a'),act('attempt'));events.at(-1).correct=true;assert.throws(()=>engine.replay(c,events));
});
test('temporary storage failure can recover pending selections and attempts without losing first-attempt evidence',()=>{
    const s=storage();open(s);let memory=choose([],'block-a');memory=engine.next(c,memory,act('attempt'));
    const events=E.appendChallenge('cpp_basics',c.id,act('select',{blankId:'update',blockId:'block-c'}),s,memory);
    E.appendChallenge('cpp_basics',c.id,act('attempt'),s,events);const summary=E.read(s).lessons.cpp_basics.challenges[c.id].summary;assert.equal(summary.firstAttemptCorrect,false);assert.equal(summary.status,'solved_with_assistance');
    assert.throws(()=>E.appendChallenge('cpp_basics',c.id,act('attempt'),storage()));
});
test('three localized challenges reuse language-independent code and validation data',()=>{
    assert.equal(Object.keys(catalog).length,3);assert.equal(c.lessonId,'cpp_basics');assert.equal(c.afterExample,0);assert.equal(c.blanks.length,1);
    for(const lang of ['en','bn']){assert.equal(c[lang].hints.length,3);assert.ok(c[lang].explained);assert.ok(c.blocks.every(b=>c[lang].misconceptions[b.id]||c.solution.update===b.id));assert.equal(Object.keys(c[lang].status).length,5);}
    assert.notEqual(c.en.instructions,c.bn.instructions);assert.ok(c.blocks.every(b=>!/[\u0980-\u09FF]/.test(b.code)));
});
test('authored C++ challenge has exactly one correct block with the documented output',()=>{
    const {execFileSync,spawnSync}=require('node:child_process');if(spawnSync('g++',['--version'],{windowsHide:true}).error){console.log('SKIP compiler verification: g++ unavailable.');return;}
    const fs=require('node:fs'),os=require('node:os'),path=require('node:path');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-authored-challenge-')),source=path.join(temp,'challenge.cpp'),binary=path.join(temp,process.platform==='win32'?'challenge.exe':'challenge');let correct=0;
    for(const block of c.blocks){fs.writeFileSync(source,c.program.map(p=>p.code??block.code).join(''));execFileSync('g++',['-std=c++17','-Wall','-Wextra',source,'-o',binary],{windowsHide:true,stdio:'pipe'});const output=execFileSync(binary,[],{encoding:'utf8',windowsHide:true}).trim();if(output===c.expectedOutput){correct++;assert.equal(block.id,c.solution.update);}}
    assert.equal(correct,1);
});
console.log(groups+' code-block challenge test groups passed.');
