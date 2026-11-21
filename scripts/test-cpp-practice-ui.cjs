const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../prototype');
const assessment = require('../prototype/cpp-assessment.js');
const ratings = {cpp_basics:3,dsa:1,debugging:1,git:1};
const baseline = assessment.score('baseline', Object.fromEntries(assessment.bank.baseline.map(q=>[q.id,q.correctIndex])), ratings);
let requests=0, reviews=0, fail=false, groups=0;
const plan = n => ({summary:'Mock personalized exercise set '+n,tasks:['cpp_basics','dsa','git'].map(skill_id=>({skill_id,title:skill_id+' exercise '+n,detail:'Work through example input and explain your solution.',proof:'Show the solution and edge cases.'}))});
const server = http.createServer(async (req,res)=>{
    if(req.url==='/api/cpp/plan') {
        requests++; req.resume(); const n=requests;
        setTimeout(()=>{res.writeHead(fail?503:200,{'Content-Type':'application/json'});res.end(JSON.stringify(fail?{error:'Mock service unavailable'}:{plan:plan(n)}));},220);
        return;
    }
    if(req.url==='/api/cpp/review') {reviews++;req.resume();res.setHeader('Content-Type','application/json');res.end(JSON.stringify({review:{what_works:'Clear intent',potential_issue:'Check empty input',hint:'Add a boundary case',test_to_try:'Empty vector'}}));return;}
    const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    try {const data=fs.readFileSync(file);res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(data);} catch {res.writeHead(404);res.end();}
});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,message){for(let i=0;i<120;i++){if(await fn())return;await pause(40);}throw Error(message);}
(async()=>{
    const executable=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
    assert.ok(executable,'Chrome or Edge must already be installed; no packages are installed by this test.');
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const origin='http://127.0.0.1:'+server.address().port;
    const profile=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-ui-'));
    const chrome=spawn(executable,['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
    let ws;
    try {
        await until(()=>fs.existsSync(path.join(profile,'DevToolsActivePort')),'Browser did not start');
        const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];
        const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
        ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
        await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;setTimeout(()=>j(Error('WebSocket open timeout')),10000).unref();});
        let id=0;const pending=new Map(),errors=[],dialogs=[];
        ws.onmessage=e=>{const data=JSON.parse(e.data);if(data.id){const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.error?p.reject(Error(data.error.message)):p.resolve(data.result);}else if(data.method==='Page.javascriptDialogOpening'){dialogs.push(data.params.type);ws.send(JSON.stringify({id:++id,method:'Page.handleJavaScriptDialog',params:{accept:true}}));}else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.text);};
        const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>reject(Error('CDP timeout: '+method)),10000); pending.set(n,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id:n,method,params}));});
        const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);return result.result.value;};
        const click=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
        const text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`);
        const load=async url=>{const old=await evaluate('performance.timeOrigin');if((await evaluate('location.href')).split('#')[0]===url.split('#')[0]){await send('Page.navigate',{url});await send('Page.reload',{ignoreCache:true});}else await send('Page.navigate',{url});await until(async()=>{try{return await evaluate(`performance.timeOrigin!==${old} && document.readyState==='complete' && !!document.querySelector('.platform-nav')`)}catch{return false}},'Page did not load');};
        const test=async(name,fn)=>{await fn();groups++;console.log('PASS',name);};
        await send('Runtime.enable');await send('Page.enable');
        await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
        await load(origin+'/cpp.html#practice');
        await evaluate(`localStorage.setItem('skillbridge.cpp.ratings.v1',${JSON.stringify(JSON.stringify({ratings}))})`);
        // Save through the model's own versioned storage API to match its current schema.
        await evaluate(`CppAssessment.append(${JSON.stringify(baseline)})`);
        await test('loading guards repeated clicks; success changes to View and scrolls below sticky header',async()=>{
            assert.match(await text('#generate-cpp-ai-plan'),/Generate AI/);
            await click('#generate-cpp-ai-plan');
            assert.equal(await evaluate(`document.querySelector('#generate-cpp-ai-plan').disabled`),true);
            assert.equal(await evaluate(`document.querySelector('#cpp-ai-loading').hidden`),false);
            assert.match(await text('#cpp-ai-plan-status'),/Generating your personalized exercises/);
            await evaluate(`for(let i=0;i<8;i++)document.querySelector('#generate-cpp-ai-plan').click()`);
            await until(async()=>/View My/.test(await text('#generate-cpp-ai-plan')),'Generation failed');
            assert.equal(requests,1);
            await pause(700); assert.ok(await evaluate(`document.querySelector('#cpp-ai-plan-output').getBoundingClientRect().top >= document.querySelector('.sticky-platform-header').getBoundingClientRect().bottom && document.querySelector('#cpp-ai-plan-output').getBoundingClientRect().top < innerHeight`),'Exercises visible below sticky header');
            assert.equal(await evaluate(`document.activeElement.id`),'cpp-ai-plan-output');
            await click('#generate-cpp-ai-plan');assert.equal(requests,1);
        });
        await test('saved solutions and View state survive refresh without a new AI request; review remains connected',async()=>{
            await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value='int main() { return 0; }'; [...document.querySelectorAll('#cpp-ai-plan-output button')].find(b=>b.textContent==='Save My Solution').click()`);
            await load(origin+'/cpp.html#practice');
            assert.equal(await text('#generate-cpp-ai-plan'),'View My Exercises');assert.equal(requests,1);
            assert.equal(await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value`),'int main() { return 0; }');
            await evaluate(`[...document.querySelectorAll('#cpp-ai-plan-output button')].find(b=>b.textContent==='Review My Code with AI').click()`);
            await until(()=>reviews===1,'Review request missing');
        });
        await test('regeneration requires confirmation, cancel costs no request, and archives saved work plus current drafts',async()=>{
            await click('#regenerate-cpp-exercises');assert.equal(requests,1);
            await click('#cancel-cpp-regeneration');assert.equal(requests,1);
            await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value='unsaved valuable draft'`);
            await click('#regenerate-cpp-exercises');await click('#confirm-cpp-regeneration');
            await click('#confirm-cpp-regeneration');await click('#regenerate-cpp-exercises');
            await until(()=>evaluate(`!document.querySelector('#generate-cpp-ai-plan').disabled`),'Regeneration did not finish');
            assert.equal(requests,2);
            const history=await evaluate(`JSON.parse(localStorage.getItem('skillbridge.cpp.aiHistory.v1'))`);
            assert.equal(history.length,1);assert.equal(history[0].drafts[0],'unsaved valuable draft');assert.equal(history[0].work.solutions[0],'int main() { return 0; }');
            assert.match(await text('#cpp-ai-history'),/unsaved valuable draft/);
            await load(origin+'/cpp.html#practice');assert.match(await text('#cpp-ai-history'),/unsaved valuable draft/);
        });
        await test('failed regeneration preserves plan, saved solutions and drafts; initial failure re-enables Generate',async()=>{
            fail=true;
            const old=await evaluate(`localStorage.getItem('skillbridge.cpp.aiPlan.v1')`);
            await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value='keep me'`);
            await click('#regenerate-cpp-exercises');await click('#confirm-cpp-regeneration');
            await until(()=>evaluate(`!document.querySelector('#generate-cpp-ai-plan').disabled`),'Error not handled');
            assert.match(await text('#cpp-ai-plan-status'),/Mock service unavailable/);
            assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.aiPlan.v1')`),old);
            assert.equal(await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value`),'keep me');
            assert.equal(await text('#generate-cpp-ai-plan'),'View My Exercises');
            await evaluate(`localStorage.removeItem('skillbridge.cpp.aiPlan.v1')`);await load(origin+'/cpp.html#practice');
            await click('#generate-cpp-ai-plan');await until(()=>evaluate(`!document.querySelector('#generate-cpp-ai-plan').disabled`),'Initial error not handled');
            assert.equal(await text('#generate-cpp-ai-plan'),'Generate AI Practice Exercises');
        });
        await test('corrupt history stops regeneration before an AI request and preserves existing data',async()=>{
            await evaluate(`localStorage.setItem('skillbridge.cpp.aiPlan.v1',${JSON.stringify(JSON.stringify({plan:plan(2)}))}); localStorage.setItem('skillbridge.cpp.aiHistory.v1','broken')`);await load(origin+'/cpp.html#practice');
            const count=requests;await click('#regenerate-cpp-exercises');await click('#confirm-cpp-regeneration');
            await until(()=>evaluate(`!document.querySelector('#generate-cpp-ai-plan').disabled`),'Corrupt storage not handled');
            assert.equal(requests,count);assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.aiHistory.v1')`),'broken');
        });
        await test('question legends, options and code fit cards across baseline, follow-up and knowledge checks in both themes and mobile',async()=>{
            for(const width of [1280,390])for(const theme of ['light','dark']){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
                await load(origin+'/cpp.html#assessment'); await evaluate(`localStorage.setItem('skillbridge.cpp.baseline.v1',JSON.stringify({careerId:'cpp',score:0,totalQuestions:4,results:CPP_BASELINE_QUESTIONS.map(q=>({questionId:q.id,skillId:q.skillId,isCorrect:false})),completedAt:new Date().toISOString()}))`);
                await evaluate(`localStorage.setItem('skillbridge.cpp.theme.v1',${JSON.stringify(theme)})`);
                // Toggle through the actual theme control when necessary.
                if(await evaluate(`document.documentElement.dataset.cppTheme`)!==theme)await click('.theme-toggle');
                for(const route of ['assessment','followup','legacy']){
                    await evaluate(`location.hash=${JSON.stringify(route)}`);await pause(60);
                    for(let page=0;page<4;page++){
                        const result=await evaluate(`(()=>{const cards=[...document.querySelectorAll('fieldset.skill-card')].filter(c=>c.getBoundingClientRect().height>0);return cards.map(c=>{const r=c.getBoundingClientRect(),l=c.querySelector('legend').getBoundingClientRect();return {inside:l.left>=r.left&&l.top>=r.top&&l.right<=r.right+1&&l.bottom<=r.bottom,options:[...c.querySelectorAll('label')].every(o=>o.getBoundingClientRect().top>=l.bottom-1),code:[...c.querySelectorAll('pre')].every(p=>{const b=p.getBoundingClientRect();return b.left>=r.left&&b.right<=r.right+1&&b.top>=l.bottom-1&&b.bottom<=r.bottom})}})})()`);
                        assert.ok(result.length>=4,route+' visible questions');assert.ok(result.every(r=>r.inside&&r.options&&r.code),`${route} ${width} ${theme} headings outside cards`);
                        await evaluate(`[...document.querySelectorAll('#${route==='assessment'?'cpp-assessment-form':'expanded-followup-form'} .question-navigation button')].find(b=>b.textContent==='Next subject')?.click()`);
                    }
                }
                await load(origin+'/cpp-lesson.html?skill=cpp_basics#check');
                await evaluate(`document.querySelector('#lesson-check-fields').disabled=false`);
                const checks=await evaluate(`(()=>{return [...document.querySelectorAll('fieldset.lesson-check')].map(c=>{const r=c.getBoundingClientRect(),l=c.querySelector('legend').getBoundingClientRect();return l.left>=r.left&&l.top>=r.top&&l.right<=r.right+1&&l.bottom<=r.bottom})})()`);
                assert.equal(checks.length,2);assert.ok(checks.every(Boolean));
                assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true,'No mobile horizontal page overflow');
            }
        });
        const activity=async id=>{await until(()=>evaluate(`document.querySelector('.activity-view')?.dataset.activityId===${JSON.stringify(id)}`),'Activity '+id+' missing');await pause(210);};
        const next=async id=>{await until(()=>evaluate(`!document.querySelector('[data-player-next]').disabled`),'Next remained locked');await click('[data-player-next]');await activity(id);};
        const challengeClick=async selector=>click('.code-challenge '+selector);
        const activateByKeyboard=async selector=>{
            await send('Page.bringToFront');
            await evaluate('document.querySelector('+JSON.stringify(selector)+').focus()');
            assert.equal(await evaluate('document.activeElement===document.querySelector('+JSON.stringify(selector)+')'),true,'Keyboard target must hold focus: '+selector);
            await send('Input.dispatchKeyEvent',{type:'keyDown',text:String.fromCharCode(13),key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
        };
        await test('player gates future hashes and practice, retains Think First evidence and restores language',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#activity=summary');await activity('think');
            assert.equal(await evaluate(`document.querySelector('[data-player-next]').disabled`),true);
            await evaluate(`location.hash='practice'`);await activity('think');
            assert.equal(await evaluate(`document.querySelector('#interactive-think-answer-button').disabled`),true);
            await evaluate(`document.querySelector('#interactive-think-form').requestSubmit()`);assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.events.length`),0);
            await click('#interactive-think-form input[value="1"]');await evaluate(`document.querySelector('#interactive-think-form').requestSubmit()`);await click('#interactive-think-hint-button');
            await evaluate(`document.querySelector('#interactive-language').value='bn';document.querySelector('#interactive-language').dispatchEvent(new Event('change'))`);
            assert.equal(await evaluate(`document.querySelector('#interactive-think-form input[value="1"]').checked`),true);
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');await activity('think');assert.equal(await evaluate(`document.querySelector('#interactive-language').value`),'bn');
            await next('concept-1');assert.equal(await evaluate(`document.querySelectorAll('.activity-view').length`),1);assert.equal(await evaluate(`document.querySelectorAll('.interactive-example').length`),0);
        });
        await test('focused example/challenge activities enforce gates and preserve independent Challenge 1 success',async()=>{
            await next('example-1');assert.equal(await evaluate(`document.querySelectorAll('.interactive-example').length`),1);assert.equal(await text('.example-output'),'12 15');
            await next('challenge-1');await evaluate(`location.hash='activity=challenge-3'`);await activity('challenge-1');
            assert.equal(await evaluate(`document.querySelector('[data-player-next]').disabled`),true);
            await activateByKeyboard('.code-challenge [data-block-id="block-c"]');await challengeClick('[data-challenge-action="check"]');
            assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.copy-reference.coins.v1'].summary.status`),'solved_independently');
            await challengeClick('[data-challenge-action="continue"]');await activity('concept-2');
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');await activity('concept-2');
            await click('[data-player-previous]');await activity('challenge-1');assert.equal(await evaluate(`document.querySelector('.code-challenge [data-challenge-action="check"]').disabled`),true);
            await next('concept-2');await next('example-2');assert.equal(await text('.example-output'),'4\n7');await next('challenge-2');
        });
        await test('sequencing supports incorrect order, removal, refresh recovery, language changes and assisted success',async()=>{
            await activateByKeyboard('.code-challenge [data-block-id="sequence-reference"]');
            for(const id of ['sequence-start','sequence-copy'])await challengeClick('[data-block-id="'+id+'"]');
            await challengeClick('[data-challenge-action="check"]');
            assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1'].summary.firstAttemptCorrect`),false);
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');await activity('challenge-2');assert.equal(await evaluate(`document.querySelectorAll('.challenge-sequence li').length`),3);
            await evaluate(`document.querySelector('#interactive-language').value='en';document.querySelector('#interactive-language').dispatchEvent(new Event('change'))`);
            assert.match(await text('.code-challenge [data-challenge-feedback]'),/selected order/);
            await challengeClick('[data-sequence-index="0"]');assert.equal(await evaluate(`document.querySelectorAll('.challenge-sequence li').length`),2);
            await challengeClick('[data-block-id="sequence-reference"]');await challengeClick('[data-challenge-action="check"]');
            assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1'].summary.status`),'solved_with_assistance');
            await next('concept-3');await next('example-3');assert.equal(await text('.example-output'),'Balance: 70');await next('challenge-3');
        });
        await test('multiple blanks support individual edits, graduated feedback and explained reveal without invented correctness',async()=>{
            await activateByKeyboard('.code-challenge [data-blank-id="parameter"]');await activateByKeyboard('.code-challenge [data-block-id="param-copy"]');
            for(const [blank,block] of [['update','add-cost'],['call','snapshot-call']]){await challengeClick('[data-blank-id="'+blank+'"]');await challengeClick('[data-block-id="'+block+'"]');}
            await challengeClick('[data-challenge-action="check"]');assert.equal(await evaluate(`document.querySelectorAll('.code-challenge [data-challenge-guidance] p').length`),1);
            await challengeClick('[data-blank-id="parameter"]');await challengeClick('[data-block-id="param-ref"]');
            await challengeClick('[data-challenge-action="check"]');assert.equal(await evaluate(`document.querySelectorAll('.code-challenge [data-challenge-guidance] p').length`),2);
            await challengeClick('[data-challenge-action="check"]');await challengeClick('[data-challenge-action="reveal"]');
            const record=await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.budget.v1']`);assert.equal(record.type,'multi');assert.equal(record.summary.status,'solution_revealed');assert.equal(record.summary.finalCorrect,false);assert.equal(record.summary.firstAttemptCorrect,false);
            await next('comparison');assert.equal(await evaluate(`document.querySelectorAll('.activity-columns section').length`),2);await next('knowledge');
        });
        await test('final knowledge check is fully localized, reuses original scoring and yields a factual learning summary',async()=>{
            await evaluate(`document.querySelector('#interactive-language').value='bn';document.querySelector('#interactive-language').dispatchEvent(new Event('change'))`);
            assert.match(await text('#lesson-check-form'),/[\u0980-\u09FF]/);assert.match(await text('#lesson-questions fieldset:nth-child(1) legend'),/a = 6/);
            assert.equal(await evaluate(`document.querySelector('[data-player-next]').disabled`),true);
            await click('#mark-studied');await click('#interactive-check-form input[value="1"]');await evaluate(`document.querySelector('#interactive-check-form').requestSubmit()`);
            await click('#lesson-check-form input[name="check-0"][value="0"]');await click('#lesson-check-form input[name="check-1"][value="1"]');await evaluate(`document.querySelector('#lesson-check-form').requestSubmit()`);
            assert.equal(await evaluate(`readCppLearning().cpp_basics.check.score`),1);assert.equal(await evaluate(`readCppLearning().cpp_basics.check.passed`),false);assert.match(await text('#lesson-check-feedback'),/[\u0980-\u09FF]/);
            await next('summary');const metrics=await evaluate(`[...document.querySelectorAll('.learning-summary dd')].map(n=>n.textContent)`);assert.deepEqual(metrics.slice(0,4),['3/3','1','1','1']);assert.match(await text('.activity-view'),/1\/2/);
        });
        await test('review, browser history and corrected original checks preserve first-attempt evidence and roadmap compatibility',async()=>{
            const initial=await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1'].summary.firstAttemptCorrect`);
            await click('.activity-view ul button');await activity('challenge-2');
            await evaluate('history.back()');await activity('summary');await evaluate('history.forward()');await activity('challenge-2');
            await evaluate(`location.hash='activity=knowledge'`);await activity('knowledge');await click('#lesson-check-form input[name="check-1"][value="2"]');await evaluate(`document.querySelector('#lesson-check-form').requestSubmit()`);
            assert.equal(await evaluate(`readCppLearning().cpp_basics.check.passed`),true);await next('summary');
            assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1'].summary.firstAttemptCorrect`),initial);
            const dialogsBeforeRefresh=dialogs.length;await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');assert.equal(dialogs.length,dialogsBeforeRefresh,'Saved Bangla checks must not trigger unsaved-work warnings');await activity('summary');assert.match(await text('.activity-view'),/2\/2/);
            await click('.activity-view a[href="#practice"]');await until(()=>evaluate(`document.body.dataset.activity==='practice'`),'Practice route unavailable');assert.ok(await evaluate(`document.querySelector('#lesson-exercise-output textarea')!==null`));
        });
        await test('player uses desktop width, remains mobile-safe, respects reduced motion and ignores rapid navigation clicks',async()=>{
            for(const width of [1440,768,390])for(const theme of ['light','dark']){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<740});
                await load(origin+'/cpp-lesson.html?skill=cpp_basics#activity=concept-1');await activity('concept-1');if(await evaluate('document.documentElement.dataset.cppTheme')!==theme)await click('.theme-toggle');
                assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);if(width===1440)assert.ok(await evaluate(`document.querySelector('.page-shell').getBoundingClientRect().width>1000`));
                await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
                await evaluate(`for(let i=0;i<8;i++)document.querySelector('[data-player-next]').click()`);await activity('example-1');
                assert.equal(await evaluate(`getComputedStyle(document.querySelector('.activity-view')).animationName`),'none');
                await next('challenge-1');assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
                await until(()=>evaluate(`!document.querySelector('[data-player-previous]').disabled`),'Previous remained locked');
                await activateByKeyboard('[data-player-previous]');await activity('example-1');
            }
            await send('Emulation.setEmulatedMedia',{features:[]});await load(origin+'/cpp-lesson.html?skill=git#lesson');assert.equal(await evaluate(`document.querySelector('.activity-view')===null`),true);
        });

        await test('lesson practice rejects broad-competency vowel tasks, restores authored work and leaves general AI caching/review intact',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');
            const fixtures=await evaluate(`(()=>{
                localStorage.setItem(CppLessonEvidence.languageKey,'en');
                const general={summary:'General competency practice',tasks:[{skill_id:'cpp_basics',title:'Count vowels in a string',detail:'Count vowels in an input string.',proof:'Previously requested screenshot'},...['dsa','git'].map(skill_id=>({skill_id,title:'General '+skill_id,detail:'General practice',proof:'Text result'}))]};
                const planRecord=JSON.stringify({plan:general});const generalWork=JSON.stringify({planSignature:JSON.stringify(general),solutions:{0:'// preserved vowel solution'}});
                localStorage.setItem('skillbridge.cpp.aiPlan.v1',planRecord);localStorage.setItem('skillbridge.cpp.work.v1',generalWork);
                const authored={summary:'Guided practice',tasks:[{skill_id:'cpp_basics',title:'Update a score through a reference',detail:"Write void addBonus(int& score, int bonus). Demonstrate that score = 10 becomes 15 after a bonus of 5. Also test bonus 0 and bonus -3. Add a pass-by-value version and explain why it does not update the caller's score.",proof:'Submit the C++ functions, a main function with the three tests, and a short explanation.'}]};
                localStorage.setItem('skillbridge.cpp.lessonWork.cpp_basics.v1',JSON.stringify({planSignature:JSON.stringify(authored),solutions:{0:'// preserved reference solution'}}));
                return {planRecord,generalWork,progress:localStorage.getItem('skillbridge.cpp.learning.v1'),assessment:localStorage.getItem('skillbridge.cpp.assessments.v2')};
            })()`);
            const beforeRequests=requests;
            for(let visit=0;visit<2;visit++){
                await load(origin+'/cpp-lesson.html?skill=cpp_basics#practice');
                assert.match(await text('#lesson-exercise-output'),/Increase a Score Using a Function/);
                assert.doesNotMatch(await text('#lesson-exercise-output'),/vowel/i);
                assert.match(await text('#practice-source'),/authored exercise matched to this lesson, not an AI-generated exercise/);
                assert.match(await text('#lesson-exercise-output'),/File and screenshot uploads are not supported/);
                assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea').value`),'// preserved reference solution');
                assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.aiPlan.v1')`),fixtures.planRecord);
                assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.work.v1')`),fixtures.generalWork);
                assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.learning.v1')`),fixtures.progress);
                assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.assessments.v2')`),fixtures.assessment);
            }
            assert.equal(requests,beforeRequests,'Revisiting a lesson must not generate AI practice');
            await evaluate(`document.querySelector('#lesson-exercise-output textarea').value='// updated lesson-only reference work';[...document.querySelectorAll('#lesson-exercise-output button')].find(b=>b.textContent==='Save My Solution').click()`);
            assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.work.v1')`),fixtures.generalWork,'Lesson saves must not replace general solutions');
            await evaluate(`document.querySelector('#lesson-exercise-output textarea').value='// unsaved draft';const select=document.querySelector('#practice-language');select.value='bn';select.dispatchEvent(new Event('change'))`);
            assert.equal(await text('.practice-exercise-title'),'ফাংশন ব্যবহার করে স্কোর বাড়ান');
            assert.match(await text('.practice-exercise-detail'),/void addBonusByValue\(int score, int bonus\)/);
            assert.match(await text('.practice-exercise-detail'),/প্রতিটি পরীক্ষার শুরুতে স্কোর নতুন করে 10/);
            assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea').value`),'// unsaved draft','Language changes must keep unsaved code');
            // Restore the saved text before navigating, avoiding a deliberate unsaved-work warning.
            await evaluate(`document.querySelector('#lesson-exercise-output textarea').value='// updated lesson-only reference work'`);
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#practice');
            assert.equal(await text('.practice-exercise-title'),'ফাংশন ব্যবহার করে স্কোর বাড়ান');
            assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea').value`),'// updated lesson-only reference work');
            await evaluate(`const select=document.querySelector('#practice-language');select.value='en';select.dispatchEvent(new Event('change'))`);
            assert.equal(await text('.practice-exercise-title'),'Increase a Score Using a Function');
            await load(origin+'/cpp.html#practice');assert.match(await text('#cpp-ai-plan-output'),/Count vowels/);assert.equal(await text('#generate-cpp-ai-plan'),'View My Exercises');
            assert.equal(await evaluate(`document.querySelector('#cpp-ai-plan-output textarea').value`),'// preserved vowel solution');
            const beforeReviews=reviews;await evaluate(`[...document.querySelectorAll('#cpp-ai-plan-output button')].find(b=>b.textContent==='Review My Code with AI').click()`);await until(()=>reviews===beforeReviews+1,'Saved general AI review no longer connected');
            assert.equal(requests,beforeRequests);
        });
        await test('visible practice selector supports keyboard, shared language, drafts, saved work, refresh and responsive themes',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#practice');
            const snapshot=()=>evaluate(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>k!==CppLessonEvidence.languageKey).sort().map(k=>[k,localStorage.getItem(k)])))`);
            const original=await snapshot(),beforeRequests=requests,beforeReviews=reviews;
            const expectedCode='// unsaved C++ draft: addBonus(score, 5);';
            const editorHandle=await evaluate(`window.practiceTestEditor=document.querySelector('#lesson-exercise-output textarea');practiceTestEditor.value=${JSON.stringify(expectedCode)};practiceTestEditor.dispatchEvent(new Event('input',{bubbles:true}));true`);
            assert.equal(editorHandle,true);
            await send('Page.bringToFront');
            await evaluate(`document.querySelector('#practice-language').focus()`);
            await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
            await until(()=>evaluate(`document.querySelector('#practice-language').value==='bn'`),'Keyboard language selection failed');
            assert.equal(await evaluate(`document.activeElement.id`),'practice-language');
            assert.equal(await text('.practice-exercise-title'),'ফাংশন ব্যবহার করে স্কোর বাড়ান');
            assert.equal(await text('#lesson-exercise-output button'),'আমার সমাধান সংরক্ষণ করুন');
            assert.match(await text('.practice-exercise-detail'),/void addBonus\(int& score, int bonus\)/);
            assert.match(await text('.practice-exercise-detail'),/void addBonusByValue\(int score, int bonus\)/);
            assert.match(await text('.practice-exercise-proof'),/জমা দিন/);
            assert.equal(await evaluate(`document.querySelector('#interactive-language').value`),'bn');
            assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea')===window.practiceTestEditor`),true);
            assert.equal(await evaluate(`practiceTestEditor.value`),expectedCode);
            assert.equal(await snapshot(),original,'Language changes must not mutate progress, evidence, assessments or saved work');
            for(const width of [1440,390])for(const theme of ['light','dark']){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<740});
                if(await evaluate('document.documentElement.dataset.cppTheme')!==theme)await click('.theme-toggle');
                const visible=await evaluate(`(()=>{const s=document.querySelector('#practice-language'),r=s.getBoundingClientRect();return r.width>0&&r.height>0&&!s.closest('[hidden]')&&!!document.querySelector('label[for="practice-language"]')})()`);
                assert.equal(visible,true,'Practice language selector must be visible and labelled');
                assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true,'Practice must fit mobile and desktop');
                assert.equal(await evaluate(`practiceTestEditor.value`),expectedCode);
            }
            await click('#lesson-exercise-output button');
            const dialogsBeforeRefresh=dialogs.length;
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#practice');
            assert.equal(dialogs.length,dialogsBeforeRefresh,'Saving in Bangla must clear unsaved-work navigation warnings');
            assert.equal(await evaluate(`document.querySelector('#practice-language').value`),'bn');
            assert.equal(await text('.practice-exercise-title'),'ফাংশন ব্যবহার করে স্কোর বাড়ান');
            assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea').value`),expectedCode);
            await send('Page.bringToFront');await evaluate(`document.querySelector('#practice-language').focus()`);
            await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
            await until(()=>evaluate(`document.querySelector('#practice-language').value==='en'`),'Keyboard switch back failed');
            assert.equal(await text('.practice-exercise-title'),'Increase a Score Using a Function');
            assert.equal(await text('#lesson-exercise-output button'),'Save My Solution');
            assert.equal(await evaluate(`document.querySelector('#lesson-exercise-output textarea').value`),expectedCode);
            await evaluate(`location.hash='#activity=think'`);await activity('think');
            assert.equal(await evaluate(`document.querySelector('#interactive-language').value`),'en');
            await evaluate(`const select=document.querySelector('#interactive-language');select.value='bn';select.dispatchEvent(new Event('change'));location.hash='#practice'`);
            await until(()=>evaluate(`document.body.dataset.activity==='practice'`),'Practice navigation failed');
            assert.equal(await evaluate(`document.querySelector('#practice-language').value`),'bn');
            assert.equal(await text('.practice-exercise-title'),'ফাংশন ব্যবহার করে স্কোর বাড়ান');
            assert.equal(requests,beforeRequests);assert.equal(reviews,beforeReviews,'Language switching must not call AI');
        });
        await test('blocked storage never overwrites historical records or permanently traps the lesson in this tab',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');
            await evaluate(`localStorage.removeItem(CppLessonEvidence.key);localStorage.removeItem('skillbridge.cpp.learning.v1')`);
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');await activity('think');
            await evaluate(`window.restoreTestStorage=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('test quota')}`);
            try{
                await click('#interactive-think-form input[value="0"]');await evaluate(`document.querySelector('#interactive-think-form').requestSubmit()`);
                for(const id of ['concept-1','example-1','challenge-1'])await next(id);
                for(let number=1;number<=3;number++){
                    const config=await evaluate(`CPP_CODE_CHALLENGES[CPP_LESSON_ACTIVITIES.cpp_basics.activities.find(a=>a.id==='challenge-${number}').challengeId]`);
                    for(const blank of config.blanks){if(config.type==='multi')await challengeClick('[data-blank-id="'+blank.id+'"]');await challengeClick('[data-block-id="'+config.solution[blank.id]+'"]');}
                    await challengeClick('[data-challenge-action="check"]');
                    if(number<3){await next('concept-'+(number+1));await next('example-'+(number+1));await next('challenge-'+(number+1));}
                }
                await next('comparison');await next('knowledge');await click('#mark-studied');await click('#interactive-check-form input[value="1"]');await evaluate(`document.querySelector('#interactive-check-form').requestSubmit()`);
                await click('#lesson-check-form input[name="check-0"][value="0"]');await click('#lesson-check-form input[name="check-1"][value="2"]');await evaluate(`document.querySelector('#lesson-check-form').requestSubmit()`);await next('summary');
                assert.ok((await text('#interactive-storage-status')).length>0);
                assert.equal(await evaluate(`readCppLearning().cpp_basics.check===undefined`),true,'Failed writes must not fabricate saved progress');
            }finally{await evaluate(`Storage.prototype.setItem=window.restoreTestStorage`);}
        });
        await test('Data Analyst HTML and scripts load without new browser exceptions',async()=>{
            const before=errors.length;await send('Page.navigate',{url:origin+'/index.html'});await until(()=>evaluate(`document.readyState==='complete' && !!document.querySelector('#skills-list')`),'Data Analyst did not load');assert.equal(errors.length,before);
        });
        assert.deepEqual(errors,[],'Unexpected page exceptions');
        console.log(groups+' browser UI test groups passed; '+requests+' mocked generation requests; no live AI requests.');
    } finally {if(ws)ws.close();chrome.kill();server.close(); /* Isolated temporary browser profile is retained for debugging. */}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
