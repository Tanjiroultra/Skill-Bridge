const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const A=require('../prototype/cpp-assessment.js');
const Adaptive=require('../prototype/cpp-adaptive.js');
const root=path.join(__dirname,'..');
const ratings={cpp_basics:3,dsa:1,debugging:2,git:0};
const answers=(form,mask=65535)=>Object.fromEntries(A.bank[form].map((q,i)=>[q.id,mask&(1<<i)?q.correctIndex:(q.correctIndex+1)%q.options.length]));
let groups=0;
function test(name,fn){fn();groups++;console.log('PASS',name);}
const memory=()=>{const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
test('matched 16-question forms, unique keys, 4/competency, 2/topic, paired difficulty and explicit answer keys',()=>{
    for(const form of ['baseline','followup']){
        assert.equal(A.bank[form].length,16);assert.equal(new Set(A.bank[form].map(q=>q.id)).size,16);
        for(const q of A.bank[form]){assert.ok(q.explanation);assert.ok(Number.isInteger(q.correctIndex));assert.ok(q.correctIndex>=0&&q.correctIndex<q.options.length);assert.equal(new Set(q.options).size,q.options.length);}
        for(const c of A.curriculum.competencies)assert.equal(A.bank[form].filter(q=>q.competencyId===c.id).length,4);
        for(const t of A.curriculum.topics)assert.equal(A.bank[form].filter(q=>q.topicId===t.id).length,2);
    }
    A.bank.baseline.forEach((q,i)=>{const f=A.bank.followup[i];assert.equal(f.topicId,q.topicId);assert.equal(f.difficulty,q.difficulty);assert.equal(f.pairId,q.pairId);assert.notEqual(q.question,f.question);});
});
test('all 65536 correctness patterns score overall, competency and topic results consistently',()=>{
    for(let mask=0;mask<65536;mask++){
        const record=A.score('baseline',answers('baseline',mask),ratings);
        assert.equal(record.score,mask.toString(2).replace(/0/g,'').length);
        const e=A.evidence(record);assert.equal(e.topics.reduce((n,t)=>n+t.correct,0),record.score);assert.equal(e.competencies.reduce((n,t)=>n+t.correct,0),record.score);
    }
});
test('missing answers, invalid indices, bad ratings and forged storage are rejected',()=>{
    for(const q of A.bank.baseline){const a=answers('baseline');delete a[q.id];assert.throws(()=>A.score('baseline',a,ratings),/Answer all 16/);}
    const a=answers('baseline');a[A.bank.baseline[0].id]=10;assert.throws(()=>A.score('baseline',a,ratings));
    assert.throws(()=>A.score('baseline',answers('baseline'),{}));
    const r=A.score('baseline',answers('baseline'),ratings);
    for(const mutate of [r=>r.score=0,r=>r.results[0].isCorrect=false,r=>r.results[0].topicId='bad',r=>r.questionBankVersion='old',r=>r.results[1]=r.results[0],r=>r.form='toString']){const copy=structuredClone(r);mutate(copy);assert.equal(A.valid(copy),false);}
});
test('recommendation evidence, confidence tie-breaking and prerequisite ordering',()=>{
    const r=A.score('baseline',answers('baseline',0),ratings);const list=A.recommendations(r);
    list.forEach((t,i)=>{assert.equal(t.correct,0);t.prerequisites.forEach(id=>assert.ok(list.findIndex(x=>x.id===id)<i));});
    assert.match(list.find(t=>t.id==='cpp.references').reason,/confidence is high/);
    assert.equal(list[0].id,'git.snapshots');
    const all=A.recommendations(A.score('baseline',answers('baseline'),ratings));assert.ok(all.every(t=>t.reason.includes('optional revision')));
    assert.ok(list.some(t=>t.id==='cpp.flow' && t.lessonId==='cpp_flow' && t.availability==='implemented'));
    for(const t of list)if(t.coverage==='partial')assert.ok(t.coverageNote);
});
test('append-only history survives reload, preserves legacy/work keys and rejects mismatched follow-ups',()=>{
    const storage=memory();for(const key of ['skillbridge.cpp.baseline.v1','skillbridge.cpp.followup.v1','skillbridge.cpp.work.v1','skillbridge.cpp.learning.v1'])storage.setItem(key,'original');
    const b=A.score('baseline',answers('baseline'),ratings);A.append(b,storage);
    const f=A.score('followup',answers('followup',0),ratings,b.id);A.append(f,storage);A.append(A.score('followup',answers('followup'),ratings,b.id),storage);
    assert.equal(A.read(storage).length,3);assert.deepEqual(A.read(storage)[0],b);
    const second=A.score('baseline',answers('baseline',0),ratings);A.append(second,storage);assert.equal(A.compatible(second,f),false);
    assert.equal(A.compatible({...b,assessmentVersion:1},f),false);
    assert.throws(()=>A.append({...f,id:'new',baselineId:'unknown'},storage));
    for(const [key,value] of storage.data)if(key!==A.key)assert.equal(value,'original');
    for(const raw of ['{','null','{}','[{}]']){const s=memory();s.setItem(A.key,raw);assert.throws(()=>A.append(b,s));assert.equal(s.getItem(A.key),raw);}
    assert.throws(()=>A.append(b,{getItem:()=>null,setItem:()=>{throw Error('quota');}}),/quota/);
});
test('curriculum references resolve, prerequisites are acyclic and lessons remain existing IDs',()=>{
    const ids=new Set(A.curriculum.topics.map(t=>t.id));assert.equal(ids.size,8);
    const visit=(id,path=[])=>{assert.ok(!path.includes(id));const t=A.curriculum.topics.find(t=>t.id===id);assert.ok(t);t.prerequisites.forEach(p=>visit(p,[...path,id]));};
    for(const t of A.curriculum.topics){visit(t.id);assert.ok(A.curriculum.subjects.some(s=>s.id===t.subjectId));if(t.lessonId)assert.ok(['cpp_basics','dsa','debugging','git'].includes(t.lessonId)||Object.values(A.curriculum.topicLessons).includes(t.lessonId));}
});
(async()=>{
    const originalFetch=global.fetch, oldKey=process.env.GROQ_API_KEY;
    process.env.GROQ_API_KEY='mock-test-key';
    let sent;
    global.fetch=async(url,options)=>{sent=JSON.parse(options.body);return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({summary:'Mock plan',tasks:['cpp_basics','dsa','git'].map(skill_id=>({skill_id,title:'Practice',detail:'Try a small example.',proof:'Code or commands'}))})}}]})};};
    const {generateCppPlan}=await import('../services/cpp-ai.mjs');
    const legacy={ratings,results:Object.keys(ratings).map(skillId=>({skillId,isCorrect:false}))};
    await generateCppPlan(legacy);assert.equal(JSON.parse(sent.messages[1].content).learnerSkills.length,4);
    assert.match(sent.messages[0].content,/submission interface is a text box/);
    assert.match(sent.messages[0].content,/Do not request uploads, screenshots/);
    const record=A.score('baseline',answers('baseline',100),ratings);
    await generateCppPlan({ratings,assessment:record});
    const context=JSON.parse(sent.messages[1].content).learnerSkills;
    assert.equal(context.evidence.topics.length,8);assert.equal(context.questionResults.length,16);assert.deepEqual(context.confidenceAtAssessment,ratings);
    await assert.rejects(()=>generateCppPlan({ratings,assessment:{...record,score:99}}),e=>e.statusCode===400);
    global.fetch=originalFetch;if(oldKey===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=oldKey;
    console.log('PASS mocked AI service accepts both formats and rejects forged expanded evidence');groups++;
    // Real HTTP route and asset integration with mocked provider; no external request.
    const code=`global.fetch=async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({summary:'HTTP mock',tasks:['cpp_basics','dsa','git'].map(skill_id=>({skill_id,title:'Task',detail:'Example',proof:'Work'}))})}}]})});import('./server.mjs');`;
    const child=spawn(process.execPath,['--input-type=module','-e',code],{cwd:root,env:{...process.env,PORT:'4188',GROQ_API_KEY:'mock-only'},stdio:['ignore','pipe','pipe']});
    try{
        await new Promise((resolve,reject)=>{child.once('error',reject);child.stdout.once('data',resolve);child.once('exit',c=>reject(Error('Server exited '+c)));setTimeout(()=>reject(Error('Server startup timed out')),5000).unref();});
        let adaptive=Adaptive.create(ratings);while(Adaptive.next(adaptive))adaptive=Adaptive.answer(adaptive,Adaptive.next(adaptive).correctIndex);
        for(const body of [legacy,{ratings,assessment:record},{ratings,assessment:adaptive}]){const r=await fetch('http://127.0.0.1:4188/api/cpp/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,200);assert.equal((await r.json()).plan.tasks.length,3);}
        const bad=await fetch('http://127.0.0.1:4188/api/cpp/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ratings,assessment:{}})});assert.equal(bad.status,400);
        for(const route of ['/cpp.html','/cpp-assessment.js','/careers/cpp-diagnostic-bank.js','/careers/cpp-curriculum.js','/cpp-diagnostic-ui.js','/cpp-lesson.html?skill=git','/','/lesson.html?skill=business'])assert.equal((await fetch('http://127.0.0.1:4188'+route)).status,200);
        console.log('PASS HTTP AI route (legacy/expanded/adaptive/invalid) and 8 page/asset routes');groups++;
    }finally{child.kill();}
    console.log(`${groups} expanded-diagnostic test groups passed.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
