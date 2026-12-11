const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const C=require('../prototype/careers/cpp-curriculum.js');
const A=require('../prototype/cpp-assessment.js');
const T=require('../prototype/cpp-tree-model.js');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const memory=()=>{const map=new Map();return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS',name);}
function render(storage,hash=''){
    const elements=new Map();const events={};
    const element=selector=>{if(!elements.has(selector))elements.set(selector,{textContent:'',innerHTML:'',querySelectorAll:()=>[],focus(){}});return elements.get(selector);};
    const context=vm.createContext({console,URLSearchParams,Date,Math,localStorage:storage,
        document:{querySelector:element,title:''},location:{hash},window:{addEventListener:(type,fn)=>events[type]=fn}});
    for(const file of ['careers/cpp-curriculum.js','careers/cpp-diagnostic-bank.js','cpp-assessment.js','careers/cpp-lessons.js','careers/cpp-topic-lessons.js','cpp-tree-model.js','cpp-tree.js'])vm.runInContext(read('prototype/'+file),context,{filename:file});
    return {html:()=>element('#tree-content').innerHTML,warning:()=>element('#tree-warning').textContent,context,events};
}
test('career overview renders five phases without assessments; all curriculum references resolve',()=>{
    const r=render(memory());assert.match(r.html(),/Take the diagnostic/);assert.equal((r.html().match(/class="phase-card"/g)||[]).length,5);
    assert.ok(!r.html().includes('class="path-node"'));assert.ok(!r.html().includes('class="subject-card"'));
    const topics=T.topics(C);assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
    for(const t of topics){assert.ok(C.subjects.some(s=>s.id===t.subjectId));for(const id of t.prerequisites)assert.ok(topics.some(t=>t.id===id));}
    for(const m of C.milestones){assert.equal(m.availability,'planned');assert.match(render(memory(),'#project='+m.id).html(),new RegExp(m.title));}
});
test('all eight diagnostic priorities personalize tree and focused topic pages',()=>{
    const storage=memory();const ratings={cpp_basics:3,dsa:1,debugging:1,git:1};
    const answers=Object.fromEntries(A.bank.baseline.map(q=>[q.id,(q.correctIndex+1)%3]));
    const base=A.score('baseline',answers,ratings);A.append(base,storage);
    const r=render(storage);const subjectHTML=C.careerPath.phases.flatMap(p=>p.subjectIds).map(id=>render(storage,'#subject='+id).html()).join('');assert.equal((subjectHTML.match(/class="node-badge priority"/g)||[]).length,8);
    for(const t of C.topics){const detail=render(storage,'#topic='+t.id).html();assert.match(detail,/0\/2 correct/);assert.match(detail,/Two answers do not establish mastery/);if(t.lessonId)assert.ok(detail.includes('skill='+t.lessonId));else assert.match(detail,/Planned content/);}
    assert.match(render(storage,'#topic=cpp.references').html(),/confidence is high/);
    const positive=A.score('baseline',Object.fromEntries(A.bank.baseline.map(q=>[q.id,q.correctIndex])),ratings);A.append(positive,storage);
    assert.equal((C.careerPath.phases.flatMap(p=>p.subjectIds).map(id=>render(storage,'#subject='+id).html()).join('').match(/Optional revision/g)||[]).length,8);
});
test('progress denominator counts four distinct lessons, never future courses or projects',()=>{
    const storage=memory();storage.setItem('skillbridge.cpp.learning.v1',JSON.stringify({cpp_basics:{openedAt:'2026-11-18T00:00:00Z',studiedAt:'2026-11-18T00:10:00Z',check:{answers:[0,2],score:2,total:2,passed:true,completedAt:'2026-11-18T00:15:00Z'}}}));
    const r=render(storage);assert.match(r.html(),/1\/24 available lessons completed/);assert.match(render(storage,'#subject=cpp-language').html(),/Lesson completed/);
    assert.deepEqual(T.lessonSummary(C,{cpp_basics:{studiedAt:'date',check:{passed:true}}}),{completed:1,total:5});
    const planned=T.topics(C).find(t=>t.id==='backend.rest');assert.ok(!T.topicState(planned,{},{correct:0},null).includes('Lesson completed'));
});
test('opened/studied/check states and partial coverage do not invent topic mastery',()=>{
    const t=C.topics.find(t=>t.id==='debug.tests');
    assert.ok(T.topicState(t,{debugging:{openedAt:'date'}},null,null).includes('Currently studying'));
    const states=T.topicState(t,{debugging:{openedAt:'date',studiedAt:'date',check:{passed:true}}},null,null);
    assert.ok(states.includes('Related lesson completed'));assert.ok(!states.includes('Lesson completed'));
    const detail=render(memory(),'#topic=debug.tests').html();assert.match(detail,/Partial coverage/);
});
test('saved practice detection checks matching AI plan and leaves every legacy key untouched',()=>{
    const storage=memory(),topic=C.topics.find(t=>t.id==='git.snapshots');
    const plan={tasks:[{skill_id:'git'}]};storage.setItem('skillbridge.cpp.aiPlan.v1',JSON.stringify({plan}));storage.setItem('skillbridge.cpp.work.v1',JSON.stringify({planSignature:JSON.stringify(plan),solutions:{0:'git status'}}));
    assert.ok(T.practiceSaved(topic,storage));
    for(const key of ['skillbridge.cpp.baseline.v1','skillbridge.cpp.followup.v1'])storage.setItem(key,'historical');
    const before=[...storage.map];render(storage);assert.deepEqual([...storage.map],before);
    storage.setItem('skillbridge.cpp.work.v1',JSON.stringify({planSignature:'other',solutions:{0:'not this plan'}}));assert.equal(T.practiceSaved(topic,storage),false);
});
test('malformed records preserve data, unknown routes show general journey, planned topics have no lesson links',()=>{
    const storage=memory();for(const key of [A.key,T.stateKey,'skillbridge.cpp.learning.v1'])storage.setItem(key,'{');
    const before=[...storage.map];const r=render(storage);assert.match(r.warning(),/kept/);assert.match(r.html(),/Software <em>Engineer/g);assert.deepEqual([...storage.map],before);
    assert.match(render(memory(),'#topic=missing').html(),/Software <em>Engineer/);
    for(const t of T.topics(C).filter(t=>!t.lessonId)){const html=render(memory(),'#topic='+t.id).html();assert.match(html,/Planned content/);assert.ok(!html.includes('cpp-lesson.html'));}
    assert.throws(()=>T.saveState(storage,{currentTopic:'cpp.references'}));assert.deepEqual([...storage.map],before);
});
test('new page assets and existing lesson targets exist; themes/navigation are scoped to C++ pages',()=>{
    for(const file of ['cpp-roadmap.html','cpp.html','cpp-lesson.html']){
        const html=read('prototype/'+file);for(const m of html.matchAll(/(?:src|href)="([^"#?]+\.(?:js|css))"/g))read('prototype/'+m[1]);
        assert.match(html,/cpp-theme.js/);assert.match(html,/cpp-platform.css/);
    }
    for(const file of ['index.html','lesson.html']){assert.ok(!read('prototype/'+file).includes('cpp-platform.css'));assert.ok(!read('prototype/'+file).includes('cpp-theme.js'));}
    assert.match(read('prototype/cpp-platform.css'),/data-cpp-theme="dark"/);assert.match(read('prototype/cpp-platform.css'),/prefers-reduced-motion/);
    assert.match(read('prototype/cpp-navigation.js'),/hashchange/);assert.match(read('prototype/cpp-navigation.js'),/beforeunload/);
});
test('career, stage and subject routes disclose one curriculum level at a time',()=>{
    const career=render(memory()).html();assert.equal((career.match(/class="phase-card"/g)||[]).length,5);assert.ok(!career.includes('class="path-node"'));
    for(const phase of [...C.careerPath.phases,...C.careerPath.optionalPaths]){
        const stage=render(memory(),'#stage='+phase.id).html();
        assert.equal((stage.match(/class="subject-card"/g)||[]).length,phase.subjectIds.length);
        assert.ok(!stage.includes('class="path-node"'));
        for(const id of phase.subjectIds){
            const html=render(memory(),'#subject='+id).html();assert.match(html,/SUBJECT LEARNING PATH/);
            const topics=T.subjectTopics(C,id);assert.ok(topics.length>0,id);
            assert.equal((html.match(/class="path-node"/g)||[]).length,topics.length);
            const stages=html.match(/class="subject-card"/g)||[];assert.equal(stages.length,0);
        }
    }
    const cpp=render(memory(),'#subject=cpp-language').html();assert.equal((cpp.match(/class="path-chapter"/g)||[]).length,2);assert.match(cpp,/#topic=cpp.references/);
});
test('unassessed subjects get no invented results, and lesson IDs and old diagnostic relationships are preserved',()=>{
    const storage=memory();const ratings={cpp_basics:3,dsa:1,debugging:2,git:0};A.append(A.score('baseline',Object.fromEntries(A.bank.baseline.map(q=>[q.id,q.correctIndex])),ratings),storage);
    for(const id of ['java-oop','linux','sql','networking','llm']){
        const html=render(storage,'#subject='+id).html();assert.ok(!html.includes('Optional revision'));assert.ok(!html.includes('Recommended'));
        const lessons=T.subjectTopics(C,id).filter(t=>t.lessonId).length;assert.equal(T.subjectProgress(C,{},[id]).total,lessons);
        if(id==='llm'){assert.equal(lessons,0);assert.match(html,/No implemented activities yet/);}else assert.ok(lessons>0&&!html.includes('No implemented activities yet'));
    }
    assert.deepEqual(C.topics.find(t=>t.id==='cpp.references').prerequisites,['cpp.flow']);
    assert.equal(C.topics.length,8);assert.deepEqual(T.subjectProgress(C,{},C.careerPath.phases.flatMap(p=>p.subjectIds)),{completed:0,total:24});
    const cpp=T.subjectTopics(C,'cpp-language');assert.equal(cpp.find(t=>t.id==='cpp.references').lessonId,'cpp_basics');
});
test('sticky/mobile header is loaded after navigation without touching Data Analyst pages',()=>{
    for(const file of ['cpp.html','cpp-lesson.html','cpp-roadmap.html'])assert.match(read('prototype/'+file),/cpp-header.js/);
    for(const file of ['index.html','lesson.html'])assert.ok(!read('prototype/'+file).includes('cpp-header.js'));
    assert.match(read('prototype/cpp-header.js'),/aria-expanded/);assert.match(read('prototype/cpp-header.js'),/Escape/);
    assert.match(read('prototype/cpp-platform.css'),/position:sticky/);assert.match(read('prototype/cpp-platform.css'),/menu-open/);
});
test('Software Engineer is the primary career; backend, cloud and AI are optional paths',()=>{
    assert.equal(C.careerPath.title,'Software Engineer');assert.equal(C.careerPath.phases.length,5);
    const primarySubjects=C.careerPath.phases.flatMap(p=>p.subjectIds);
    for(const id of ['spring','llm','cloud','redis','rag'])assert.ok(!primarySubjects.includes(id));
    assert.equal(C.careerPath.optionalPaths.length,3);assert.ok(C.careerPath.optionalPaths.every(p=>p.optional));
    const career=render(memory()).html();assert.match(career,/<h1>Software <em>Engineer<\/em><\/h1>/);assert.ok(!career.includes('Backend Software Engineer'));assert.match(career,/Optional specializations/);
    for(const optional of C.careerPath.optionalPaths)assert.match(render(memory(),'#stage='+optional.id).html(),/OPTIONAL SPECIALIZATION/);
    const all=T.topics(C),ids=new Set(all.map(t=>t.id));
    for(const t of all)for(const id of t.prerequisites)assert.ok(ids.has(id),id);
    const visit=(id,path=[])=>{assert.ok(!path.includes(id),'Cycle at '+id);all.find(t=>t.id===id).prerequisites.forEach(p=>visit(p,[...path,id]));};all.forEach(t=>visit(t.id));
    assert.deepEqual(C.topics.map(t=>t.id),['cpp.references','cpp.flow','dsa.search','dsa.structures','debug.bounds','debug.tests','git.snapshots','git.branches']);
    assert.deepEqual(C.futureTopics.find(t=>t.id==='career.portfolio').prerequisites,['delivery.releases']);
});
console.log(`${passed} learning-tree test groups passed.`);
