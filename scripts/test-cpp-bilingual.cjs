const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const E=require('../prototype/cpp-lesson-evidence.js');
const packs=require('../prototype/careers/cpp-bilingual-lessons.js');
const storage=()=>{const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const action=(kind,phase='think',answerIndex=0,language='en')=>({kind,phase,answerIndex,language});
let groups=0;function test(name,fn){fn();groups++;console.log('PASS',name);}
test('opening attempt is required before hints, answer reveals, explanations or follow-up evidence',()=>{
    const s=storage();for(const kind of ['hint','reveal','explanation'])assert.throws(()=>E.append('cpp_basics',action(kind),s));
    assert.throws(()=>E.append('cpp_basics',action('attempt','check',1),s));
    assert.throws(()=>E.append('cpp_basics',action('attempt','think',null),s));assert.equal(s.getItem(E.key),null);
    const events=E.append('cpp_basics',action('attempt','think',1),s);assert.equal(events[0].correct,false);assert.equal(events[0].answerRevealed,false);
    E.append('cpp_basics',action('explanation'),s);assert.equal(E.summary(E.read(s).lessons.cpp_basics.events).opened,true);
});
test('first prediction is immutable and retries preserve hint/reveal context, language, question IDs and version',()=>{
    const s=storage();E.append('cpp_basics',action('attempt','think',1),s);E.append('cpp_basics',action('hint'),s);E.append('cpp_basics',action('reveal'),s);
    E.append('cpp_basics',action('attempt','think',0,'bn'),s);E.append('cpp_basics',action('explanation'),s);
    E.append('cpp_basics',action('attempt','check',0,'bn'),s);E.append('cpp_basics',action('hint','check'),s);E.append('cpp_basics',action('attempt','check',1,'bn'),s);
    const record=E.read(s).lessons.cpp_basics,summary=E.summary(record.events);
    assert.equal(record.contentVersion,packs.cpp_basics.version);assert.equal(summary.think[0].answerIndex,1);assert.equal(summary.think[0].correct,false);
    assert.equal(summary.think[1].correct,true);assert.equal(summary.think[1].attemptNumber,2);assert.equal(summary.think[1].hintCount,1);assert.equal(summary.think[1].answerRevealed,true);assert.equal(summary.think[1].language,'bn');
    assert.notEqual(summary.think[0].questionId,summary.check[0].questionId);assert.equal(summary.check[1].correct,true);assert.equal(summary.check[1].hintCount,1);assert.equal(summary.check[1].answerRevealed,false);
    assert.ok(record.events.every(e=>Number.isFinite(Date.parse(e.timestamp))));
});
test('new evidence survives reload and does not alter legacy progress, assessments or workspace records',()=>{
    const s=storage();for(const key of ['skillbridge.cpp.learning.v1','skillbridge.cpp.baseline.v1','skillbridge.cpp.assessments.v2','skillbridge.cpp.work.v1'])s.setItem(key,'unchanged');
    E.append('cpp_basics',action('attempt'),s);const reloaded={getItem:k=>s.getItem(k),setItem:(k,v)=>s.setItem(k,v)};
    assert.equal(E.read(reloaded).lessons.cpp_basics.events.length,1);for(const [key,value] of s.data)if(key!==E.key)assert.equal(value,'unchanged');
});
test('language preference persists, falls back safely and remains separate from educational evidence',()=>{
    const s=storage();assert.equal(E.language(s),'en');E.setLanguage('bn',s);assert.equal(E.language(s),'bn');assert.equal(s.getItem(E.key),null);
    assert.throws(()=>E.setLanguage('xx',s));s.setItem(E.languageKey,'xx');assert.equal(E.language(s),'en');assert.equal(E.language({getItem(){throw Error('blocked')}}),'en');
});
test('malformed/forged data and storage failures are never overwritten or reported as saved',()=>{
    for(const raw of ['{','null','[]','{"version":3,"lessons":{}}','{"version":1,"lessons":{"cpp_basics":{"contentVersion":"references-v1","events":[{}]}}}']){
        const s=storage();s.setItem(E.key,raw);assert.throws(()=>E.append('cpp_basics',action('attempt'),s));assert.equal(s.getItem(E.key),raw);
    }
    const s=storage();E.append('cpp_basics',action('attempt'),s);const forged=JSON.parse(s.getItem(E.key));forged.lessons.cpp_basics.events[0].correct=false;s.setItem(E.key,JSON.stringify(forged));assert.throws(()=>E.read(s));
    assert.throws(()=>E.append('cpp_basics',action('attempt'),{getItem:()=>null,setItem(){throw Error('quota')}}),/quota/);
});
test('temporarily unsaved attempts can later be persisted without dropping the first attempt; conflicting writes are kept',()=>{
    const s=storage();const memory=E.next('cpp_basics',[],action('attempt','think',1));
    E.append('cpp_basics',action('hint'),s,memory);assert.equal(E.read(s).lessons.cpp_basics.events[0].answerIndex,1);
    const other=E.next('cpp_basics',[],action('attempt','think',2));const original=s.getItem(E.key);assert.throws(()=>E.append('cpp_basics',action('attempt'),s,other),/another tab/);assert.equal(s.getItem(E.key),original);
});
test('one bilingual lesson supplies three shared-code examples, clear expected outputs and different matched-concept questions',()=>{
    assert.deepEqual(Object.keys(packs),['cpp_basics']);const p=packs.cpp_basics;
    assert.equal(p.en.examples.length,3);assert.equal(p.bn.examples.length,3);
    for(const language of ['en','bn']){assert.ok(p[language].objectives.length>=2);assert.ok(p[language].concepts.length>=3);assert.ok(p[language].wrongText&&p[language].rightText);assert.equal(p[language].think.options.length,3);assert.equal(p[language].check.options.length,3);assert.notEqual(p[language].think.prompt,p[language].check.prompt);}
    assert.deepEqual(p.en.examples.map(e=>e.output),['12 15','4\n7','Balance: 70']);assert.ok(p.en.examples.every(e=>e.code.includes('#include <iostream>')&&e.code.includes('\n')));assert.ok(p.bn.examples.every(e=>!e.code));
});
test('existing four lessons and progress scorer remain unchanged and accept existing records',()=>{
    const s=storage(),context=vm.createContext({localStorage:s,Date});vm.runInContext(fs.readFileSync('prototype/careers/cpp-lessons.js','utf8'),context);
    vm.runInContext("updateCppLearning('cpp_basics','opened');updateCppLearning('cpp_basics','studied');updateCppLearning('cpp_basics','check',[0,2])",context);
    const original=s.getItem('skillbridge.cpp.learning.v1');E.append('cpp_basics',action('attempt'),s);assert.equal(s.getItem('skillbridge.cpp.learning.v1'),original);
    assert.equal(vm.runInContext('Object.keys(CPP_LESSONS).length',context),4);assert.equal(vm.runInContext("cppLearningState(readCppLearning().cpp_basics)",context),'Knowledge check passed');
});
test('authored static C++ examples compile and produce the documented outputs when g++ is installed',()=>{
    const {execFileSync,spawnSync}=require('node:child_process');
    if(spawnSync('g++',['--version'],{windowsHide:true}).error){console.log('SKIP g++ is not installed; no compiler was installed by this test.');return;}
    const path=require('node:path'),os=require('node:os');const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-authored-examples-'));
    const source=path.join(temporary,'example.cpp'),binary=path.join(temporary,process.platform==='win32'?'example.exe':'example');
    const lesson=packs.cpp_basics;
    for(const [code,expected] of [...lesson.en.examples.map(e=>[e.code,e.output]),[lesson.wrongCode,'10'],[lesson.rightCode,'15']]){
        fs.writeFileSync(source,code);execFileSync('g++',['-std=c++17','-Wall','-Wextra',source,'-o',binary],{windowsHide:true,stdio:'pipe'});
        assert.equal(execFileSync(binary,[],{encoding:'utf8',windowsHide:true}).trim().replace(/\r\n/g,'\n'),expected);
    }
});
console.log(groups+' bilingual lesson model test groups passed.');
