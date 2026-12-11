const assert=require('node:assert/strict');
const A=require('../prototype/cpp-adaptive.js');
const Fixed=require('../prototype/cpp-assessment.js');
const Tree=require('../prototype/cpp-tree-model.js');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
let groups=0;
const test=(name,fn)=>{fn();groups++;console.log('PASS',name);};
const memory=()=>{const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
const ratings=n=>Object.fromEntries(A.skills.map(id=>[id,n]));
function complete(r,correct=()=>true){let state=A.create(r);while(A.next(state)){const q=A.next(state);state=A.answer(state,correct(q,state)?q.correctIndex:(q.correctIndex+1)%q.en.options.length);}return state;}

test('48 distinct original bilingual items, four per competency/tier, valid answer keys and honest provenance',()=>{
    assert.equal(A.bank.items.length,48);assert.equal(new Set(A.bank.items.map(q=>q.id)).size,48);
    const topics=[...A.catalog.topics,...A.catalog.futureTopics];
    for(const c of A.skills)for(const tier of A.tiers)assert.equal(A.bank.items.filter(q=>q.competencyId===c&&q.difficulty===tier).length,4);
    for(const q of A.bank.items){assert.equal(q.version,1);assert.equal(q.type,'single-choice');assert.ok(q.skillTags.length);assert.ok(topics.some(t=>t.id===q.topicId));assert.equal(q.status,'prototype-curated');assert.equal(q.provenance.humanReviewed,false);assert.equal(q.provenance.independentlyVerified,false);
        assert.equal(q.en.options.length,q.bn.options.length);for(const lang of ['en','bn']){assert.ok(q[lang].question);assert.ok(q[lang].explanation);assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<q[lang].options.length);assert.equal(new Set(q[lang].options).size,q[lang].options.length);}assert.match(q.bn.question,/[\u0980-\u09ff]/);
    }
});
test('all confidence levels map to actual four-label scale without awarding points',()=>{
    for(let value=0;value<4;value++){const s=A.create(ratings(value));assert.equal(A.next(s).difficulty,A.tiers[A.policy.start[value]]);assert.equal(s.results.length,0);assert.equal(s.score,undefined);assert.equal(complete(ratings(value),()=>false).score,0);}
    assert.deepEqual(A.policy.start,[0,0,1,2]);assert.throws(()=>A.create({}));assert.throws(()=>A.create(ratings(4)));
});
test('every four-answer path at every starting tier terminates: independent adaptation, floor, ceiling, no repeats, reproducibility',()=>{
    for(let initial=0;initial<4;initial++)for(let mask=0;mask<16;mask++){
        let state=A.create(ratings(initial));const levels=Object.fromEntries(A.skills.map(c=>[c,A.policy.start[initial]]));
        for(let index=0;index<16;index++){
            const q=A.next(state),competency=A.skills[Math.floor(index/4)],correct=Boolean(mask&(1<<(index%4)));
            assert.equal(q.competencyId,competency);assert.equal(q.difficulty,A.tiers[levels[competency]]);
            assert.deepEqual(A.next(JSON.parse(JSON.stringify(state))),q);
            levels[competency]=Math.max(0,Math.min(2,levels[competency]+(correct?1:-1)));
            state=A.answer(state,correct?q.correctIndex:(q.correctIndex+1)%3);
        }
        assert.equal(state.status,'completed');assert.equal(state.results.length,16);assert.equal(new Set(state.results.map(r=>r.questionId)).size,16);assert.equal(A.next(state),null);assert.equal(A.valid(state,true),true);assert.throws(()=>A.answer(state,0));
        assert.equal(state.score,mask.toString(2).replace(/0/g,'').length*4);
    }
});
test('unused concept preference and safe explicit bank-exhaustion failure; candidates are never selected',()=>{
    const s=A.create(ratings(3));const q=A.next(s);
    assert.throws(()=>A.next(s,[]),/No unused question/);
    assert.throws(()=>A.next(s,[{...q,status:'unreviewed-candidate'}]),/No unused question/);
    const after=A.answer(s,q.correctIndex);assert.notEqual(A.next(after).skillTags[0],q.skillTags[0]);
});
test('difficulty evidence distinguishes beginner, advanced, overconfident, underconfident and mixed profiles',()=>{
    const beginner=complete(ratings(0),()=>false),advanced=complete(ratings(3)),over=complete(ratings(3),()=>false),under=complete(ratings(0));
    assert.ok(A.evidence(beginner).competencies.every(c=>c.recommendedLevel==='beginner'&&c.highestSuccessfulTier===null));
    assert.ok(A.evidence(advanced).competencies.every(c=>c.recommendedLevel==='advanced'&&c.byTier.advanced.correct===4));
    assert.ok(A.evidence(over).competencies.every(c=>c.recommendedLevel==='beginner'));
    assert.ok(A.evidence(under).competencies.every(c=>c.recommendedLevel==='advanced'&&c.byTier.advanced.correct===2));
    const mixed=complete({cpp_basics:3,dsa:2,debugging:0,git:0},q=>q.competencyId==='cpp_basics'||q.competencyId==='dsa');
    assert.equal(A.evidence(mixed).competencies[0].recommendedLevel,'advanced');assert.equal(A.evidence(mixed).competencies[3].recommendedLevel,'beginner');
    assert.equal(A.evidence(over).score,0);assert.equal(A.evidence(under).score,16);
});
test('a single advanced success does not establish advanced competency; advanced misses do not imply weak basics',()=>{
    const record=complete(ratings(3),(_,state)=>state.results.length%4===0);
    assert.ok(A.evidence(record).competencies.every(c=>c.recommendedLevel==='intermediate'));
    const miss=complete(ratings(3),(_,state)=>state.results.length%4!==0);
    const list=A.recommendations(miss);assert.ok(list.some(r=>/advanced mistake does not imply weak basics/.test(r.reason)));
    assert.ok(list.filter(t=>t.priority).every(t=>!t.reason.includes('Review introductory')));
});
test('recommendations retain topic evidence, prerequisites, planned content and real lesson mappings; never alter completion',()=>{
    const s=complete(ratings(3),()=>false),list=A.recommendations(s);
    for(const t of list){for(const id of t.prerequisites){const index=list.findIndex(x=>x.id===id);if(index>=0)assert.ok(index<list.indexOf(t));}if(t.lessonId)assert.ok(['cpp_basics','dsa','debugging','git'].includes(t.lessonId)||Object.values(A.catalog.topicLessons).includes(t.lessonId));}
    assert.ok(list.some(t=>t.priority&&t.reason.includes('reported high confidence')));
    const good=A.recommendations(complete(ratings(3)));assert.ok(good.some(t=>t.status==='deprioritized'));
    assert.ok(good.every(t=>Boolean(t.lessonId)===(t.availability!=='planned')));assert.ok(good.some(t=>t.id==='cpp.flow'&&t.lessonId==='cpp_flow'));
    const topic=A.catalog.topics.find(t=>t.lessonId);const badges=Tree.topicState(topic,{},good.find(t=>t.id===topic.id));assert.ok(!badges.includes('Lesson completed'));
});
test('draft resumes every question and locks/replays original answers, versions, tiers and timestamps',()=>{
    const store=memory();let state=A.create(ratings(2));
    for(let i=0;i<16;i++){A.saveDraft(state,store);assert.deepEqual(A.readDraft(store),state);assert.deepEqual(A.next(A.readDraft(store)),A.next(state));state=A.answer(state,A.next(state).correctIndex);}
    for(const mutate of [s=>s.results[0].isCorrect=false,s=>s.results[0].difficulty='advanced',s=>s.results[0].questionId='unknown',s=>s.results[0].nextTier=99,s=>s.ratings.cpp_basics=0,s=>s.policyVersion='bad',s=>s.questionBankVersion='old',s=>s.score=0,s=>s.results[1].answeredAt='2000-01-01']){const bad=structuredClone(state);mutate(bad);assert.equal(A.valid(bad),false);}
    const first=A.create(ratings(0));assert.throws(()=>A.answer(first,9));assert.equal(first.results.length,0);
    const other=memory();A.saveDraft(first,other);assert.throws(()=>A.saveDraft(A.create(ratings(3)),other));
    const updated=A.answer(first,A.next(first).correctIndex);A.saveDraft(updated,other);assert.throws(()=>A.saveDraft(first,other));assert.deepEqual(A.readDraft(other),updated);
});
test('append-only v3 history preserves legacy/fixed assessments, follow-ups, lessons, solutions and malformed records',()=>{
    const store=memory(),old=['skillbridge.cpp.baseline.v1','skillbridge.cpp.followup.v1','skillbridge.cpp.work.v1','skillbridge.cpp.learning.v1','skillbridge.cpp.lessonEvidence.v1'];old.forEach(k=>store.setItem(k,'preserved'));
    const b=Fixed.score('baseline',Object.fromEntries(Fixed.bank.baseline.map(q=>[q.id,q.correctIndex])),ratings(1));Fixed.append(b,store);
    const f=Fixed.score('followup',Object.fromEntries(Fixed.bank.followup.map(q=>[q.id,q.correctIndex])),ratings(1),b.id);Fixed.append(f,store);
    const before=store.getItem(Fixed.key),a=complete(ratings(0));A.append(a,store);A.append(complete(ratings(3)),store);
    assert.equal(A.read(store).length,2);assert.deepEqual(A.latest(store).score,16);assert.throws(()=>A.append(a,store));assert.equal(store.getItem(Fixed.key),before);old.forEach(k=>assert.equal(store.getItem(k),'preserved'));assert.equal(Fixed.compatible(b,f),true);assert.equal(Fixed.compatible(a,f),false);
    for(const key of [A.key,A.draftKey])for(const value of ['{','null','{}','[{}]']){const s=memory();s.setItem(key,value);assert.throws(()=>key===A.key?A.read(s):A.readDraft(s));assert.equal(s.getItem(key),value);}
});
test('authored C++ predictions compile and match expected outputs where a compiler is installed',()=>{
    const probe=spawnSync('g++',['--version'],{encoding:'utf8'});assert.equal(probe.status,0,'g++ is required for this verification');
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-adaptive-'));
    const cases=[['cpp_basics','beginner',1,'5'],['cpp_basics','beginner',3,''],['cpp_basics','beginner',4,'7'],['cpp_basics','intermediate',1,'8'],['cpp_basics','intermediate',3,'2'],['debugging','beginner',2,'2']];
    for(const [skill,tier,index,expected] of cases){const q=A.bank.items.find(q=>q.id===`adaptive.${skill}.${tier}.${index}`);let code=q.code;
        if(code.startsWith('void add')){const split=code.indexOf('\n');code=code.slice(0,split)+'\nint main(){'+code.slice(split)+'}';}else code='int main(){'+code+'}';
        const src=path.join(dir,'check.cpp'),exe=path.join(dir,'check.exe');fs.writeFileSync(src,'#include <iostream>\n#include <vector>\n'+code);
        const build=spawnSync('g++',['-std=c++17',src,'-o',exe],{encoding:'utf8'});assert.equal(build.status,0,build.stderr);const run=spawnSync(exe,[],{encoding:'utf8'});assert.equal(run.status,0);assert.equal(run.stdout,expected);
    }
});

(async()=>{
    const {validateCandidate,generateCandidate}=await import('../services/assessment-candidates.mjs');
    const q={id:'candidate.git.working-tree.1',competencyId:'git',difficulty:'intermediate',skillTags:['inspect-diff'],topicId:'git.snapshots',type:'single-choice',code:'',correctIndex:1,
        en:{question:'Before staging changes, which command displays the unstaged patch for tracked files?',options:['git log','git diff','git branch'],explanation:'git diff compares the working tree with the index; it does not publish or commit changes.'},
        bn:{question:'পরিবর্তন stage করার আগে tracked ফাইলের unstaged patch কোন command দেখায়?',options:['git log','git diff','git branch'],explanation:'git diff working tree ও index-এর পার্থক্য দেখায়; পরিবর্তন প্রকাশ বা commit করে না।'},difficultyJustification:'Requires distinguishing working tree and index snapshots.'};
    test('offline candidate validation rejects malformed, duplicate and unsafe proposals; pending review cannot activate',()=>{
        const result=validateCandidate(q);assert.equal(result.active,false);assert.equal(result.status,'unreviewed-candidate');assert.equal(result.provenance.humanReviewed,false);assert.ok(result.requiredReview.length>=5);
        for(const mutate of [q=>q.correctIndex=7,q=>q.en.options[1]=q.en.options[0],q=>q.difficulty='expert',q=>q.competencyId='career',q=>delete q.bn,q=>q.bn.question='English only',q=>q.en.explanation='short',q=>q.code='```cpp',q=>q.en.question='<script>alert(1)</script>',q=>q.topicId='missing']){const bad=structuredClone(q);mutate(bad);assert.throws(()=>validateCandidate(bad));}
        assert.throws(()=>validateCandidate(q,[{...q}]));
        const existing={...structuredClone(q),id:'other'};assert.throws(()=>validateCandidate(q,[existing]),/resembles/);
    });
    const oldFetch=global.fetch,oldKey=process.env.GROQ_API_KEY;let calls=0,body;
    try{
        process.env.GROQ_API_KEY='mock-only';global.fetch=async(_,o)=>{calls++;body=JSON.parse(o.body);return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(q)}}]})};};
        const candidate=await generateCandidate({competencyId:'git',difficulty:'intermediate',skill:'working-tree',objective:'Distinguish staged and unstaged differences'});assert.equal(calls,1);assert.equal(candidate.active,false);assert.match(body.messages[0].content,/unreviewed candidate/);assert.equal(body.model,process.env.GROQ_MODEL||'openai/gpt-oss-120b');
        await assert.rejects(()=>generateCandidate({competencyId:'no',difficulty:'advanced',skill:'x',objective:'invalid'}));assert.equal(calls,1);
        console.log('PASS offline generation uses existing model, one explicit mocked call, validation and no activation');groups++;
        const {generateCppPlan}=await import('../services/cpp-ai.mjs');
        global.fetch=async(_,o)=>{calls++;body=JSON.parse(o.body);return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({summary:'Mock',tasks:['cpp_basics','dsa','git'].map(skill_id=>({skill_id,title:'Practice',detail:'Text task',proof:'Text submission'}))})}}]})};};
        const record=complete(ratings(3),()=>false);await generateCppPlan({ratings:ratings(3),assessment:record});const context=JSON.parse(body.messages[1].content).learnerSkills;
        assert.equal(context.assessmentType,'adaptive-v3');assert.equal(context.questionResults.length,16);assert.equal(context.incorrectAnswers.length,16);assert.equal(context.evidence.competencies[0].byTier.advanced.attempted,1);assert.match(body.messages[0].content,/advanced miss does not imply weak fundamentals/);
        const count=calls;await assert.rejects(()=>generateCppPlan({ratings:ratings(3),assessment:{...record,score:16}}),e=>e.statusCode===400);assert.equal(calls,count);
        console.log('PASS existing AI plan accepts validated adaptive evidence without Boolean compression or extra calls');groups++;
    }finally{global.fetch=oldFetch;if(oldKey===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=oldKey;}
    console.log(`${groups} adaptive-assessment test groups passed.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
