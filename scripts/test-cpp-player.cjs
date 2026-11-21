const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const catalog=require('../prototype/careers/cpp-code-challenges.js'),activities=require('../prototype/careers/cpp-lesson-activities.js').cpp_basics.activities;
const engine=require('../prototype/cpp-code-challenge.js'),E=require('../prototype/cpp-lesson-evidence.js'),P=require('../prototype/cpp-lesson-player-model.js');
const memory=()=>{const map=new Map();return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const act=(kind,extra={})=>({kind,language:'en',...extra});
let groups=0;function test(name,fn){fn();groups++;console.log('PASS',name);}
function correctEvents(c){let events=[];for(const blank of c.blanks){events=engine.next(c,events,act(c.type==='sequence'?'add':'select',c.type==='sequence'?{blockId:c.solution[blank.id]}:{blankId:blank.id,blockId:c.solution[blank.id]}));}return engine.next(c,events,act('attempt'));}
test('ordered 13-activity model pairs every example with its existing or new challenge',()=>{
 assert.equal(activities.length,13);assert.equal(new Set(activities.map(a=>a.id)).size,13);
 for(let n=1;n<=3;n++){assert.equal(activities.findIndex(a=>a.id==='challenge-'+n),activities.findIndex(a=>a.id==='example-'+n)+1);assert.ok(catalog[activities.find(a=>a.id==='challenge-'+n).challengeId]);}
 assert.equal(activities.at(-2).type,'knowledge');assert.equal(activities.at(-1).type,'summary');
});
test('frontier clamps future URLs independently of recorded review flags and challenge attempt counts',()=>{
 const context={lesson:{think:[],check:[]},progress:{},challenges:{},reviewed:activities.map(a=>a.id)};
 assert.equal(P.clamp(activities,'summary',context),0);context.lesson.think=[{}];assert.equal(P.frontier(activities,context),3);
 context.challenges[activities[3].challengeId]={completed:false,attempts:100};assert.equal(P.clamp(activities,'summary',context),3);
 context.challenges[activities[3].challengeId]={completed:true};assert.equal(P.frontier(activities,context),6);
 context.challenges[activities[6].challengeId]={completed:true};context.challenges[activities[9].challengeId]={completed:true};assert.equal(P.frontier(activities,context),11);
 context.lesson.check=[{correct:false}];context.progress={studiedAt:'date',check:{score:1,total:2,passed:false}};assert.equal(P.frontier(activities,context),12);
 assert.equal(P.clamp(activities,'example-1',context),2);
});
test('sequencing validates all permutations and supports removal/reordering without changing first-attempt evidence',()=>{
 const c=catalog['cpp.parameters.sequence.v1'],ids=c.blocks.map(b=>b.id);let success=0;
 for(const a of ids)for(const b of ids.filter(x=>x!==a))for(const d of ids.filter(x=>x!==a&&x!==b)){
  let events=[];for(const blockId of [a,b,d])events=engine.next(c,events,act('add',{blockId}));events=engine.next(c,events,act('attempt'));if(engine.replay(c,events).finalCorrect)success++;
 }
 assert.equal(success,1);
 let events=engine.next(c,[],act('add',{blockId:'sequence-reference'}));assert.throws(()=>engine.next(c,events,act('add',{blockId:'sequence-reference'})));
 events=engine.next(c,events,act('add',{blockId:'sequence-start'}));events=engine.next(c,events,act('remove',{index:0}));assert.deepEqual(engine.replay(c,events).selection,{'step-1':'sequence-start'});
 assert.throws(()=>engine.next(c,events,act('attempt')));assert.throws(()=>engine.next(c,events,act('remove',{index:99})));
});
test('multiple blanks have exactly one correct combination and retain independent per-blank choices',()=>{
 const c=catalog['cpp.parameters.budget.v1'];let success=0;
 for(const parameter of c.blanks[0].allowedBlocks)for(const update of c.blanks[1].allowedBlocks)for(const call of c.blanks[2].allowedBlocks){
  let events=[];for(const [blankId,blockId] of Object.entries({parameter,update,call}))events=engine.next(c,events,act('select',{blankId,blockId}));events=engine.next(c,events,act('attempt'));if(engine.replay(c,events).finalCorrect)success++;
 }
 assert.equal(success,1);assert.throws(()=>engine.next(c,[],act('select',{blankId:'parameter',blockId:'wallet-call'})));
});
test('legacy v1 evidence and Challenge 1 remain readable; activity writes and later attempts retain all history',()=>{
 const s=memory();E.append('cpp_basics',{kind:'attempt',phase:'think',answerIndex:1,language:'en'},s);E.append('cpp_basics',{kind:'explanation',phase:'think',language:'en'},s);
 const c=catalog['cpp.copy-reference.coins.v1'];for(const event of correctEvents(c))E.appendChallenge('cpp_basics',c.id,event,s);
 const original=JSON.parse(s.getItem(E.key));const legacy=original.lessons.cpp_basics.challenges[c.id];delete legacy.lessonId;delete legacy.challengeId;delete legacy.type;s.setItem(E.key,JSON.stringify(original));const before=E.read(s).lessons.cpp_basics;
 E.savePlayer('cpp_basics','challenge-1',['think','concept-1','example-1'],s);assert.deepEqual(E.read(s).lessons.cpp_basics.events,before.events);assert.deepEqual(E.read(s).lessons.cpp_basics.challenges[c.id].events,before.challenges[c.id].events);assert.deepEqual(E.read(s).lessons.cpp_basics.challenges[c.id].summary,before.challenges[c.id].summary);assert.equal(E.read(s).lessons.cpp_basics.challenges[c.id].type,'single');
 E.append('cpp_basics',{kind:'hint',phase:'think',language:'bn'},s);assert.equal(E.read(s).lessons.cpp_basics.player.current,'challenge-1');
 for(const id of ['cpp.parameters.sequence.v1','cpp.parameters.budget.v1'])for(const event of correctEvents(catalog[id]))E.appendChallenge('cpp_basics',id,event,s);
 for(const record of Object.values(E.read(s).lessons.cpp_basics.challenges))assert.equal(record.summary.firstAttemptCorrect,true);
 const raw=s.getItem(E.key);assert.throws(()=>E.savePlayer('cpp_basics','unknown',[],s));assert.equal(s.getItem(E.key),raw);
});
test('summary counts only actual available evidence and separates assisted work, reveals and original checks',()=>{
 let context={lesson:{think:[],check:[]},progress:{},challenges:{},reviewed:[],correctAnswers:[0,2]};assert.deepEqual(P.results(activities,context),{completed:0,first:0,assisted:0,revealed:0,review:[]});
 context.challenges={};context.challenges[activities[3].challengeId]={completed:true,firstAttemptCorrect:true,status:'solved_independently'};context.challenges[activities[6].challengeId]={completed:true,firstAttemptCorrect:false,status:'solved_with_assistance'};context.challenges[activities[9].challengeId]={completed:true,firstAttemptCorrect:false,status:'solution_revealed',revealed:true};context.progress.check={answers:[0,1]};
 const result=P.results(activities,context);assert.equal(result.completed,3);assert.equal(result.first,1);assert.equal(result.assisted,1);assert.equal(result.revealed,1);assert.ok(result.review.includes('concept-2'));
});
test('Bangla knowledge-check options preserve original answer indices and the original scorer remains authoritative',()=>{
 const spec=require('../prototype/careers/cpp-lesson-activities.js').cpp_basics,context=vm.createContext({Date});vm.runInContext(fs.readFileSync('prototype/careers/cpp-lessons.js','utf8'),context);
 const original=vm.runInContext('CPP_LESSONS.cpp_basics.questions',context);
 assert.equal(spec.bn.legacy.length,original.length);assert.equal(spec.bn.legacy[0].options[0],original[0].options[0]);assert.match(spec.bn.legacy[0].prompt,/a = 6/);
 original.forEach((q,i)=>{assert.equal(spec.bn.legacy[i].options.length,q.options.length);assert.ok(/[\u0980-\u09FF]/.test(spec.bn.legacy[i].explanation));});
 for(const lang of ['en','bn'])assert.equal(spec[lang].titles.length,13);
 assert.equal(vm.runInContext("scoreCppLesson('cpp_basics',[0,2]).passed",context),true);
});
test('all authored new challenge solutions compile and emit their expected outputs; every practical variant is checked',()=>{
 const {spawnSync,execFileSync}=require('node:child_process');if(spawnSync('g++',['--version'],{windowsHide:true}).error){console.log('SKIP g++ unavailable.');return;}
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-player-programs-')),source=path.join(temp,'program.cpp'),binary=path.join(temp,process.platform==='win32'?'program.exe':'program');
 function run(c,solution){fs.writeFileSync(source,c.program.map(p=>p.code??c.blocks.find(b=>b.id===solution[p.blankId]).code).join(''));execFileSync('g++',['-std=c++17','-Wall','-Wextra',source,'-o',binary],{windowsHide:true,stdio:'pipe'});return execFileSync(binary,[],{encoding:'utf8',windowsHide:true}).trim().replace(/\r\n/g,'\n');}
 for(const c of Object.values(catalog))assert.equal(run(c,c.solution),c.expectedOutput);
 const c=catalog['cpp.parameters.budget.v1'];let matches=0;for(const parameter of c.blanks[0].allowedBlocks)for(const update of c.blanks[1].allowedBlocks)for(const call of c.blanks[2].allowedBlocks)if(run(c,{parameter,update,call})===c.expectedOutput)matches++;assert.equal(matches,1);
});
console.log(groups+' activity-player model test groups passed.');
