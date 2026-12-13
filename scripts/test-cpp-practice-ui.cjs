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
let tutorRequests=0,tutorMode='success',tutorBodies=[];
let tutorModelCalls=0;
let careerCalls=0,careerMode='success',careerBodies=[];
const tutorActivities=require('../prototype/careers/cpp-lesson-activities.js').cpp_basics.activities;
const tutorChallenges=require('../prototype/careers/cpp-code-challenges.js');
const tutorProtection=import('../services/cpp-tutor-protection.mjs');
const plan = n => ({summary:'Mock personalized exercise set '+n,tasks:['cpp_basics','dsa','git'].map(skill_id=>({skill_id,title:skill_id+' exercise '+n,detail:'Work through example input and explain your solution.',proof:'Show the solution and edge cases.'}))});
const server = http.createServer(async (req,res)=>{
    if(req.url==='/data/industry-evidence.v1.json'){res.setHeader('Content-Type','application/json');res.end(fs.readFileSync(path.join(root,'../data/industry-evidence.v1.json')));return;}
    if(req.url==='/api/career/guide'){
        careerCalls++;let raw='';for await(const part of req)raw+=part;const data=JSON.parse(raw);careerBodies.push(data);
        setTimeout(()=>{res.setHeader('Content-Type','application/json');res.statusCode=careerMode==='fail'?503:200;res.end(JSON.stringify(careerMode==='fail'?{error:'Unavailable'}:{guide:{reply:data.language==='bn'?'**পরামর্শ:** ছোট project দিয়ে শুরু করুন। এটি চাকরির নিশ্চয়তা নয়।':'**Suggestion:** explore daily work with a small project. <script>window.careerInjected=true</script>',careerIds:['backend']}}));},180);return;
    }
    if(req.url==='/api/cpp/tutor/config'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({inputChars:3000,historyMessages:16,historyChars:16000,outputChars:16000,timeoutMs:20000}));return;}
    if(req.url==='/api/cpp/tutor'){
        tutorRequests++;let body='';for await(const chunk of req)body+=chunk;tutorBodies.push(JSON.parse(body));
        const mode=tutorMode;
        const data=tutorBodies.at(-1);
        const {solutionRequest,guidedReply}=await tutorProtection;
        const challengeId=tutorActivities.find(a=>a.id===data.activityId)?.challengeId;
        if(data.version===2&&challengeId&&solutionRequest(data.question)){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({help:{reply:guidedReply(tutorChallenges[challengeId],data.language),source:'guided'}}));return;}
        tutorModelCalls++;
        const formatted='# Simple example\n\n**coins** is a value. Use `int& alias` for another name.\n\n```cpp\nint original = 3;\nint& alias = original;\nstd::cout << original;\n```\n\n- Trace the names\n- Try a different example\n\n1. Predict\n2. Check\n\n<img src=x onerror="window.tutorInjected=true">\n[unsafe](javascript:alert(1))';
        setTimeout(()=>{res.writeHead(mode==='rate'?429:mode==='protected'?502:200,{'Content-Type':'application/json'});res.end(JSON.stringify(mode==='rate'?{error:'Demo limit'}:mode==='protected'?{error:'AI is temporarily unavailable.'}:{help:mode==='invalid'?{reply:42}:data.version===2?{reply:mode==='markdown'?formatted:(data.language==='bn'?'বাংলা ব্যাখ্যা: ':'Dynamic explanation: ')+data.question+' | Recent turns: '+data.history.length+' <img src=x onerror="window.tutorInjected=true">'}:{hintId:'parameter'}}));},300);
        return;
    }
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
async function until(fn,message,tries=120){for(let i=0;i<tries;i++){if(await fn())return;await pause(40);}throw Error(message);}
(async()=>{
    const executable=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(fs.existsSync);
    assert.ok(executable,'Chrome or Edge must already be installed (or set CHROME_PATH); no packages are installed by this test.');
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const origin='http://127.0.0.1:'+server.address().port;
    const profile=fs.mkdtempSync(path.join(os.tmpdir(),'skillbridge-ui-'));
    const chrome=spawn(executable,['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
    let ws;
    try {
        let port;
        await until(()=>{try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];return /^\d+$/.test(port);}catch{return false;}},'Browser did not start',300);
        const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
        ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
        await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;setTimeout(()=>j(Error('WebSocket open timeout')),10000).unref();});
        let id=0;const pending=new Map(),errors=[],dialogs=[];
        ws.onmessage=e=>{const data=JSON.parse(e.data);if(data.id){const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.error?p.reject(Error(data.error.message)):p.resolve(data.result);}else if(data.method==='Page.javascriptDialogOpening'){dialogs.push(data.params.type);ws.send(JSON.stringify({id:++id,method:'Page.handleJavaScriptDialog',params:{accept:true}}));}else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.text);};
        const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>reject(Error('CDP timeout: '+method)),10000); pending.set(n,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id:n,method,params}));});
        const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);return result.result.value;};
        const click=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
        const text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`);
        const load=async url=>{const old=await evaluate('performance.timeOrigin');/* Same-document hash navigation followed by an immediate reload raced in newer Chrome; leave the document first so every load is a fresh page load. */if((await evaluate('location.href')).split('#')[0]===url.split('#')[0])await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url});await until(async()=>{try{return await evaluate(`performance.timeOrigin!==${old} && document.readyState==='complete' && !!document.querySelector('.platform-nav')`)}catch{return false}},'Page did not load');};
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
                await evaluate(`document.querySelector('#fixed-diagnostic').open=true`);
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
            await until(()=>evaluate('(()=>{const node=document.querySelector('+JSON.stringify(selector)+');if(!node||node.disabled)return false;node.scrollIntoView({block:"nearest"});node.focus();return document.activeElement===node})()'),'Keyboard target must hold focus: '+selector);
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
            await evaluate(`(()=>{const select=document.querySelector('#practice-language');select.value='en';select.dispatchEvent(new Event('change'))})()`);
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
            await evaluate(`(()=>{const select=document.querySelector('#interactive-language');select.value='bn';select.dispatchEvent(new Event('change'));location.hash='#practice'})()`);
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
        let tutorLoads=0;
        const prepareTutor=async number=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#lesson');
            await evaluate(`(()=>{
                localStorage.removeItem(CppLessonEvidence.key);CppLessonEvidence.setLanguage('en');
                CppLessonEvidence.append('cpp_basics',{kind:'attempt',phase:'think',answerIndex:0,language:'en'});
                CppLessonEvidence.append('cpp_basics',{kind:'explanation',phase:'think',language:'en'});
                const activities=CPP_LESSON_ACTIVITIES.cpp_basics.activities,target=activities.findIndex(a=>a.id==='challenge-${number}');
                for(const activity of activities.slice(0,target).filter(a=>a.type==='challenge')){
                    const c=CPP_CODE_CHALLENGES[activity.challengeId];
                    for(const blank of c.blanks)CppLessonEvidence.appendChallenge('cpp_basics',c.id,c.type==='sequence'?{kind:'add',blockId:c.solution[blank.id],language:'en'}:{kind:'select',blankId:blank.id,blockId:c.solution[blank.id],language:'en'});
                    CppLessonEvidence.appendChallenge('cpp_basics',c.id,{kind:'attempt',language:'en'});
                }
                CppLessonEvidence.savePlayer('cpp_basics','challenge-${number}',activities.slice(0,target).map(a=>a.id));
            })()`);
            await load(origin+'/cpp-lesson.html?skill=cpp_basics&tutor_test='+(++tutorLoads)+'#activity=challenge-'+number);await activity('challenge-'+number);
        };
        const chooseTutorAnswer=async(number,correct)=>{
            await evaluate(`(()=>{const c=CPP_CODE_CHALLENGES[CPP_LESSON_ACTIVITIES.cpp_basics.activities.find(a=>a.id==='challenge-${number}').challengeId],root=document.querySelector('.code-challenge');
                if(c.type==='sequence'){
                    while(root.querySelector('[data-challenge-action="remove"]'))root.querySelector('[data-challenge-action="remove"]').click();
                    const ids=c.blanks.map(b=>c.solution[b.id]);if(!${correct})[ids[0],ids[1]]=[ids[1],ids[0]];
                    ids.forEach(id=>root.querySelector('[data-block-id="'+id+'"]').click());
                }else c.blanks.forEach((b,i)=>{if(c.type==='multi')root.querySelector('[data-blank-id="'+b.id+'"]').click();const block=${correct}||i>0?c.solution[b.id]:c.blocks.find(x=>x.id!==c.solution[b.id]&&(!b.allowedBlocks||b.allowedBlocks.includes(x.id))).id;root.querySelector('[data-block-id="'+block+'"]').click();});
                root.querySelector('[data-challenge-action="check"]').click();
            })()`);
        };
        const openChat=async()=>{await click('[data-tutor-action="open"]');await until(()=>evaluate(`!!document.querySelector('[data-tutor-input]')`),'Tutor input missing');};
        const askChat=async question=>{
            await evaluate(`(()=>{const input=document.querySelector('[data-tutor-input]');input.value=${JSON.stringify(question)};input.dispatchEvent(new Event('input',{bubbles:true}));input.form.requestSubmit()})()`);
            await until(()=>evaluate(`document.querySelector('.tutor-transcript').textContent.includes(${JSON.stringify(question)})&&!document.querySelector('[data-tutor-send]').disabled`),'Tutor request did not settle');
        };
        await test('conversation opens before attempts, generates contextual replies and remembers follow-ups beyond three turns',async()=>{
            await prepareTutor(1);await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
            await evaluate(`sessionStorage.removeItem(CppTutorSession.key)`);await load(origin+'/cpp-lesson.html?skill=cpp_basics#activity=challenge-1');await activity('challenge-1');
            const before=tutorRequests,permanent=await evaluate(`localStorage.getItem(CppLessonEvidence.key)`);
            await activateByKeyboard('[data-tutor-action="open"]');assert.equal(await evaluate(`document.activeElement.matches('[data-tutor-input]')`),true);assert.equal(tutorRequests,before);
            assert.equal(await evaluate(`localStorage.getItem(CppLessonEvidence.key)`),permanent,'Opening alone must not record assistance');
            await evaluate(`document.querySelector('[data-tutor-input]').value='What does int& mean?';document.querySelector('[data-tutor-input]').dispatchEvent(new Event('input',{bubbles:true}));for(let i=0;i<8;i++)document.querySelector('[data-tutor-input]').form.requestSubmit()`);
            await until(()=>tutorRequests===before+1,'Explicit question was not sent');
            assert.equal(await evaluate(`document.querySelector('[data-block-id]').disabled`),false);
            await until(()=>evaluate(`document.querySelectorAll('.tutor-transcript article').length===2`),'Dynamic reply missing');
            assert.equal(tutorRequests,before+1);assert.match(await text('.tutor-transcript'),/Dynamic explanation/);
            assert.equal(await evaluate(`document.querySelector('.tutor-transcript img')===null&&!window.tutorInjected`),true,'Model HTML must be plain text');
            assert.equal(tutorBodies.at(-1).activityId,'challenge-1');assert.equal(tutorBodies.at(-1).interaction.attemptCount,0);
            await askChat('Then why does the original variable change?');assert.equal(tutorBodies.at(-1).history.length,2);assert.match(tutorBodies.at(-1).history[0].content,/int&/);
            for(const question of ['Explain it with a simpler analogy.','Show the idea step by step.','How is it different from a pointer?'])await askChat(question);
            assert.equal(tutorRequests,before+5,'No permanent three-question limit');
            const summary=await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.copy-reference.coins.v1'].summary`);
            assert.equal(summary.tutor.successfulResponses,5);assert.equal(summary.firstAttemptCorrect,null);assert.equal(summary.completed,false);
            await chooseTutorAnswer(1,true);assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.copy-reference.coins.v1'].summary.status`),'solved_with_ai');
        });
        await test('conversation switching, close/reopen, refresh, clearing and activity boundaries preserve progress and language',async()=>{
            await askChat('Explain a reference again.');const before=tutorRequests;
            await evaluate(`(()=>{const s=document.querySelector('#interactive-language');s.value='bn';s.dispatchEvent(new Event('change'))})()`);
            assert.match(await text('[data-tutor-panel]'),/AI শিক্ষক/);await askChat('এটি আরও সহজভাবে বুঝিয়ে দিন।');
            assert.equal(tutorBodies.at(-1).language,'bn');assert.ok(tutorBodies.at(-1).history.length>=2);assert.match(await text('.tutor-transcript'),/বাংলা ব্যাখ্যা/);
            await click('[data-tutor-action="close"]');assert.equal(await evaluate(`document.activeElement.matches('[data-tutor-action="open"]')`),true);
            await openChat();assert.match(await text('.tutor-transcript'),/বাংলা ব্যাখ্যা/);const count=await evaluate(`document.querySelectorAll('.tutor-transcript article').length`);
            const dialogsBefore=dialogs.length;await load(origin+'/cpp-lesson.html?skill=cpp_basics#activity=challenge-1');await activity('challenge-1');
            assert.equal(dialogs.length,dialogsBefore);assert.equal(await evaluate(`document.querySelectorAll('.tutor-transcript article').length`),count);assert.equal(tutorRequests,before+1);
            const evidenceBefore=await evaluate(`localStorage.getItem(CppLessonEvidence.key)`);await click('[data-tutor-action="clear"]');assert.equal(await evaluate(`document.querySelectorAll('.tutor-transcript article').length`),0);assert.equal(await evaluate(`localStorage.getItem(CppLessonEvidence.key)`),evidenceBefore,'Clearing chat must not clear assistance evidence');
            await evaluate(`location.hash='#activity=concept-1'`);await activity('concept-1');await openChat();await askChat('What is a variable?');assert.equal(tutorBodies.at(-1).activityId,'concept-1');assert.equal(tutorBodies.at(-1).interaction,null);assert.equal(tutorBodies.at(-1).history.length,0);
            await evaluate(`location.hash='#activity=example-1'`);await activity('example-1');assert.equal(await evaluate(`document.querySelector('.tutor-transcript')===null`),true);await openChat();await askChat('Explain this code.');assert.equal(tutorBodies.at(-1).activityId,'example-1');
        });
        await test('tutor follows different incorrect selections on all challenges and fits mobile in both themes',async()=>{
            for(const n of [2,3]){
                await prepareTutor(n);await send('Emulation.setDeviceMetricsOverride',{width:390,height:850,deviceScaleFactor:1,mobile:true});if(await evaluate('document.documentElement.dataset.cppTheme')!==(n===2?'light':'dark'))await click('.theme-toggle');
                await chooseTutorAnswer(n,false);await openChat();await askChat('Why might my selection be wrong?');
                assert.equal(tutorBodies.at(-1).interaction.incorrectAttempts.length,1);assert.equal(tutorBodies.at(-1).activityId,'challenge-'+n);
                assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);assert.equal(await evaluate(`document.querySelector('[data-block-id]:not(:disabled),[data-challenge-action="remove"]:not(:disabled)')!==null`),true);
                await chooseTutorAnswer(n,true);assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges[CPP_LESSON_ACTIVITIES.cpp_basics.activities.find(a=>a.id==='challenge-${n}').challengeId].summary.status`),'solved_with_ai');
            }
        });
        await test('rate, invalid output and network fallback allow retry and preserve predefined hints and reveal',async()=>{
            await prepareTutor(1);await openChat();const before=tutorRequests;
            for(const mode of ['rate','invalid','network']){
                tutorMode=mode;
                if(mode==='network')await evaluate(`window.restoreTutorFetch=window.fetch;window.fetch=(...args)=>args[0]==='/api/cpp/tutor'?Promise.reject(new TypeError('Mock network failure')):window.restoreTutorFetch(...args)`);
                await askChat('Help me understand '+mode);if(mode==='network')await evaluate(`window.fetch=window.restoreTutorFetch`);
                assert.ok((await text('[data-tutor-status]')).length>0);assert.match(await text('[data-tutor-panel]'),/fallback/);assert.equal(await evaluate(`document.querySelector('[data-tutor-action="retry"]')!==null`),true);
            }
            assert.equal(tutorRequests,before+2);tutorMode='success';await click('[data-tutor-action="retry"]');await until(()=>evaluate(`!document.querySelector('[data-tutor-send]').disabled&&document.querySelectorAll('.tutor-transcript article').length===2`),'Retry did not recover');
            await chooseTutorAnswer(1,false);await chooseTutorAnswer(1,false);await chooseTutorAnswer(1,false);await click('[data-challenge-action="reveal"]');
            assert.equal(await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.copy-reference.coins.v1'].summary.status`),'solution_revealed');assert.equal(await evaluate(`document.querySelector('[data-player-next]').disabled`),false);
        });
        await test('an in-flight tutor reply stays with its originating activity when the learner navigates',async()=>{
            await evaluate(`location.hash='#activity=concept-1'`);await activity('concept-1');await openChat();const before=tutorRequests;
            await evaluate(`(()=>{const q=document.querySelector('[data-tutor-input]');q.value='Explain this pending context carefully.';q.dispatchEvent(new Event('input',{bubbles:true}));q.form.requestSubmit()})()`);
            await until(()=>tutorRequests===before+1,'Pending request did not start');
            await evaluate(`location.hash='#activity=example-1'`);await activity('example-1');
            await until(()=>evaluate(`JSON.parse(sessionStorage.getItem(CppTutorSession.key)).activities['cpp_basics:concept-1'].messages.at(-1).role==='assistant'`),'Old activity reply was lost');
            assert.equal(await evaluate(`document.querySelector('.activity-view').dataset.activityId`),'example-1');
            assert.equal((await text('[data-tutor-panel]')).includes('pending context carefully'),false);
            await evaluate(`location.hash='#activity=concept-1'`);await activity('concept-1');assert.match(await text('.tutor-transcript'),/pending context carefully/);assert.equal(tutorRequests,before+1);
        });
        await test('safe Markdown formats C++ replies, keeps stored strings intact and provides a compact expanding composer',async()=>{
            tutorMode='markdown';await click('[data-tutor-action="clear"]');
            for(const width of [1280,390]){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<740});
                const initial=await evaluate(`document.querySelector('[data-tutor-input]').getBoundingClientRect().height`);assert.ok(initial<=80,'Composer should be compact by default');
                await evaluate(`(()=>{const input=document.querySelector('[data-tutor-input]');input.value=Array(7).fill('A longer question about a reference.').join('\\n');input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
                assert.ok(await evaluate(`document.querySelector('[data-tutor-input]').getBoundingClientRect().height>${initial}`));
                assert.equal(await evaluate(`document.querySelector('[data-tutor-input]').scrollHeight<=document.querySelector('[data-tutor-input]').clientHeight+1`),true);
                await click('[data-tutor-action="clear"]');
            }
            await askChat('Show a formatted example.');
            assert.equal(await text('.tutor-message h4'),'Simple example');assert.equal(await text('.tutor-message strong'),'coins');
            assert.equal(await text('.tutor-message pre code'),'int original = 3;\nint& alias = original;\nstd::cout << original;');
            assert.equal(await evaluate(`document.querySelectorAll('.tutor-message ul li').length`),2);assert.equal(await evaluate(`document.querySelectorAll('.tutor-message ol li').length`),2);
            assert.equal(await evaluate(`document.querySelector('.tutor-message :is(img,script,a,iframe)')===null&&!window.tutorInjected`),true);
            const stored=await evaluate(`sessionStorage.getItem(CppTutorSession.key)`);assert.ok(stored.includes('**coins**'));assert.ok(stored.includes('```cpp'));
            await load(origin+'/cpp-lesson.html?skill=cpp_basics#activity=concept-1');await activity('concept-1');assert.equal(await text('.tutor-message h4'),'Simple example');assert.equal(await evaluate(`sessionStorage.getItem(CppTutorSession.key)`),stored);
            assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);tutorMode='success';
        });
        await test('a language switch while send awaits configuration uses the latest shared preference and keeps conversation',async()=>{
            await click('[data-tutor-action="clear"]');
            await evaluate(`(()=>{const s=document.querySelector('#interactive-language');s.value='en';s.dispatchEvent(new Event('change'));CppAiTutorUI.configPromise=new Promise(resolve=>window.releaseTutorConfig=resolve)})()`);
            const before=tutorRequests;
            await evaluate(`(()=>{const input=document.querySelector('[data-tutor-input]');input.value='Explain int& in a mixed-language question: কেন?';input.dispatchEvent(new Event('input',{bubbles:true}));input.form.requestSubmit();const s=document.querySelector('#interactive-language');s.value='bn';s.dispatchEvent(new Event('change'));window.releaseTutorConfig()})()`);
            await until(()=>tutorRequests===before+1,'Language-race question not sent');assert.equal(tutorBodies.at(-1).language,'bn');
            assert.match(await text('[data-tutor-panel]'),/AI শিক্ষক/);await until(()=>evaluate(`document.querySelectorAll('.tutor-transcript article').length===2`),'Bangla response missing');
            const earlier=await text('.tutor-transcript');await askChat('Can you explain it another way?');assert.equal(tutorBodies.at(-1).language,'bn');assert.equal(tutorBodies.at(-1).history.length,2);
            const after=tutorRequests;
            await evaluate(`(()=>{const s=document.querySelector('#interactive-language');s.value='en';s.dispatchEvent(new Event('change'))})()`);assert.equal(tutorRequests,after);assert.ok((await text('.tutor-transcript')).includes('বাংলা ব্যাখ্যা'));assert.ok(earlier.includes('বাংলা ব্যাখ্যা'));
            await askChat('Now explain in the selected language.');assert.equal(tutorBodies.at(-1).language,'en');assert.equal(tutorBodies.at(-1).history.length,4);
        });
        await test('direct solution policy is localized, uses no model calls, records guided help and preserves fallback/reveal',async()=>{
            await prepareTutor(2);await openChat();await click('[data-tutor-action="clear"]');const before=tutorModelCalls;
            await askChat('What is the exact correct order of all the code blocks? Give me the complete answer.');
            assert.equal(tutorModelCalls,before);assert.match(await text('.tutor-transcript'),/Guided help/);assert.doesNotMatch(await text('.tutor-transcript'),/tryCopy|award\(/);
            let record=await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1']`);
            assert.equal(record.events.at(-1).source,'guided');assert.equal(record.summary.tutor.successfulResponses,0);assert.equal(record.summary.completed,false);assert.equal(record.summary.firstAttemptCorrect,null);
            await evaluate(`(()=>{const s=document.querySelector('#interactive-language');s.value='bn';s.dispatchEvent(new Event('change'))})()`);
            await askChat('সঠিক ক্রমটা দেখাও।');assert.equal(tutorModelCalls,before);assert.match(await text('.tutor-transcript'),/AI অনুরোধ ছাড়া/);
            await askChat('Why was my choice incorrect?');assert.equal(tutorModelCalls,before+1);
            tutorMode='protected';await askChat('Explain the value parameter another way.');assert.match(await text('[data-tutor-panel]'),/যাচাই করা সহায়তা/);tutorMode='success';
            for(let i=0;i<3;i++)await chooseTutorAnswer(2,false);await click('[data-challenge-action="reveal"]');
            const modelBefore=tutorModelCalls;await askChat('Tell me the correct block order.');assert.equal(tutorModelCalls,modelBefore);
            record=await evaluate(`CppLessonEvidence.read().lessons.cpp_basics.challenges['cpp.parameters.sequence.v1']`);assert.equal(record.summary.status,'solution_revealed');assert.equal(record.summary.tutor.successfulResponses,1);assert.equal(record.events.at(-1).source,'guided');
            assert.equal(await evaluate(`document.querySelector('[data-player-next]').disabled`),false);
        });
        await test('adaptive diagnostic is default, validates a selection, resumes and switches shared language without changing questions',async()=>{
            await load(origin+'/cpp.html#assessment');
            assert.equal(await evaluate(`document.querySelector('#fixed-diagnostic').open`),false);
            await evaluate(`localStorage.setItem('skillbridge.cpp.ratings.v1',JSON.stringify({ratings:{cpp_basics:3,dsa:2,debugging:0,git:0}}));localStorage.setItem('skillbridge.cpp.lessonLanguage.v1','en')`);
            await load(origin+'/cpp.html#assessment');
            await evaluate(`[...document.querySelectorAll('#adaptive-assessment button')].find(b=>b.textContent==='Start adaptive assessment').click()`);
            const first=await evaluate(`document.querySelector('#adaptive-form fieldset').dataset.questionId`);
            await evaluate(`document.querySelector('#adaptive-form').requestSubmit()`);
            assert.match(await text('#adaptive-status'),/Choose one answer/);assert.equal(await evaluate(`CppAdaptive.readDraft().results.length`),0);
            await evaluate(`document.querySelector('#adaptive-form input[value="0"]').click()`);
            await click('[data-language="bn"]');assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.lessonLanguage.v1')`),'bn');assert.match(await text('#adaptive-form'),/[\u0980-\u09FF]/);
            assert.equal(await evaluate(`document.querySelector('#adaptive-form fieldset').dataset.questionId`),first);assert.equal(await evaluate(`document.querySelector('#adaptive-form input:checked').value`),'0');
            await evaluate(`document.querySelector('#adaptive-form').requestSubmit()`);
            const draft=await evaluate(`CppAdaptive.readDraft()`);assert.equal(draft.results.length,1);
            await load(origin+'/cpp.html#assessment');assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.lessonLanguage.v1')`),'bn');assert.deepEqual(await evaluate(`CppAdaptive.readDraft()`),draft);
            const next=await evaluate(`document.querySelector('#adaptive-form fieldset').dataset.questionId`);
            await click('[data-language="en"]');assert.equal(await evaluate(`document.querySelector('#adaptive-form fieldset').dataset.questionId`),next);assert.match(await text('#adaptive-form'),/Submit answer/);
        });
        await test('adaptive cards fit desktop/mobile and both themes; keyboard submission, results, persistence and tree retain progress',async()=>{
            const before=await evaluate(`localStorage.getItem('skillbridge.cpp.learning.v1')`);
            for(const width of [1280,390])for(const theme of ['light','dark']){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
                if(await evaluate(`document.documentElement.dataset.cppTheme`)!==theme)await click('.theme-toggle');
                assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true);
                assert.equal(await evaluate(`(()=>{const f=document.querySelector('#adaptive-form fieldset'),r=f.getBoundingClientRect(),l=f.querySelector('legend').getBoundingClientRect();return l.top>=r.top&&l.bottom<=r.bottom&&l.left>=r.left&&l.right<=r.right+1})()`),true);
            }
            await evaluate(`document.querySelector('#adaptive-form input').focus()`);
            await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
            assert.equal(await evaluate(`document.querySelector('#adaptive-form input').checked`),true);
            const calls=tutorRequests+requests;
            await evaluate(`while(CppAdaptive.readDraft().status!=='completed'){const s=CppAdaptive.readDraft(),q=CppAdaptive.next(s);document.querySelector('#adaptive-form input[value="'+q.correctIndex+'"]').click();document.querySelector('#adaptive-form').requestSubmit();}`);
            assert.equal(await evaluate(`CppAdaptive.latest().results.length`),16);assert.match(await text('#adaptive-results'),/Raw accuracy:|সরাসরি সঠিক/);assert.match(await text('#adaptive-results'),/not comparable|তুলনা/);assert.equal(tutorRequests+requests,calls);
            const history=await evaluate(`localStorage.getItem(CppAdaptive.key)`);await load(origin+'/cpp.html#assessment');assert.equal(await evaluate(`localStorage.getItem(CppAdaptive.key)`),history);assert.ok(await evaluate(`!!document.querySelector('#adaptive-results')`));
            assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.learning.v1')`),before);
            await load(origin+'/cpp-roadmap.html#subject=cpp-language');assert.match(await text('#tree-content'),/Recommended|Optional revision|Foundations deprioritized|Not assessed/);
            assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.learning.v1')`),before);
        });
        await test('career entry/search/filter/shortlist/comparison work and retain existing learner data',async()=>{
            const old=await evaluate(`({learning:localStorage.getItem('skillbridge.cpp.learning.v1'),work:localStorage.getItem('skillbridge.cpp.work.v1'),adaptive:localStorage.getItem(CppAdaptive.key)})`);
            await evaluate(`localStorage.setItem('skillbridge.cpp.lessonLanguage.v1','en')`);await load(origin+'/journey.html#home');assert.match(await text('#journey-content'),/Where are you/);assert.equal(careerCalls,0);
            await evaluate(`document.querySelector('#journey-content .journey-card button').click()`);await pause(80);assert.equal(await evaluate('location.hash'),'#explore');
            assert.equal(await evaluate(`document.querySelectorAll('#career-results .journey-card').length`),12);
            await evaluate(`(()=>{const search=document.querySelector('#career-search');search.value='cybersecurity';search.dispatchEvent(new Event('input'))})()`);assert.match(await text('#career-results'),/Cybersecurity/);
            await evaluate(`document.querySelector('#career-search').value='';document.querySelector('#career-search').dispatchEvent(new Event('input'))`);
            for(const title of ['Backend Software Engineering','Software Quality Assurance'])await evaluate(`[...document.querySelectorAll('#career-results .journey-card')].find(c=>c.querySelector('h2').textContent===${JSON.stringify(title)}).querySelector('button').click()`);
            await evaluate(`location.hash='compare'`);await pause(60);assert.match(await text('#career-comparison'),/Backend Software Engineering/);assert.match(await text('#career-comparison'),/Software Quality Assurance/);
            const current=await evaluate(`({learning:localStorage.getItem('skillbridge.cpp.learning.v1'),work:localStorage.getItem('skillbridge.cpp.work.v1'),adaptive:localStorage.getItem(CppAdaptive.key)})`);assert.deepEqual(current,old);
        });
        await test('career profiles honestly label unsupported assessment, selection persists and browser history returns to exploration',async()=>{
            await evaluate(`location.hash='career=backend'`);await pause(60);assert.match(await text('#journey-content'),/not yet supported/);assert.equal(await evaluate(`!!document.querySelector('#journey-content a[href="cpp.html#assessment"]')`),false);
            await evaluate(`[...document.querySelectorAll('#journey-content button')].find(b=>b.textContent==='Select this career goal').click()`);await pause(60);assert.equal(await evaluate(`CareerJourney.read().goal`),'backend');assert.match(await text('#skills-check-dialog'),/in development/);await click('#skills-check-skip');await pause(60);assert.match(await text('#journey-content'),/independent study\/project/);
            await load(origin+'/journey.html#plan');assert.equal(await evaluate(`CareerJourney.read().goal`),'backend');
            await evaluate(`location.hash='explore'`);await pause(40);await evaluate(`location.hash='career=frontend'`);await pause(40);await evaluate(`history.back()`);await until(()=>evaluate(`location.hash==='#explore'`),'Career browser back failed');assert.ok(await evaluate(`!!document.querySelector('#career-search')`));
        });
        await test('industry filters show real occupational source only for US, gaps avoid invented API competence and plan responds to study time',async()=>{
            await evaluate(`CareerJourney.save({goal:'software-engineer',market:'BD'})`);await load(origin+'/journey.html#industry');await until(async()=>/Qualifying current postings: [1-9]/.test(await text('#journey-content')),'Industry evidence did not load');assert.match(await text('#journey-content'),/Qualifying current postings: 3/);assert.equal(await evaluate(`document.querySelectorAll('.bar-chart').length`),2);
            await evaluate(`(()=>{const market=[...document.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.value==='US'));market.value='US';market.dispatchEvent(new Event('change'))})()`);await pause(60);assert.match(await text('#journey-content'),/O\*NET/);assert.match(await text('#journey-content'),/Qualifying current postings: 2/);
            await evaluate(`location.hash='gaps'`);await pause(60);assert.match(await text('#journey-content'),/Not yet assessed/);assert.match(await text('#journey-content'),/REST API/);
            await evaluate(`location.hash='plan'`);await pause(60);const before=await text('#journey-content');await evaluate(`(()=>{const h=document.querySelector('#preference-hours');h.value='1';h.dispatchEvent(new Event('change'))})()`);await pause(60);assert.notEqual(await text('#journey-content'),before);assert.equal(await evaluate(`CareerJourney.read().hours`),1);
            await evaluate(`location.hash='impact'`);await pause(60);assert.match(await text('#journey-content'),/not comparable evidence of improvement/);assert.match(await text('#journey-content'),/Independent challenge/);
        });
        await test('career guide is explicit, duplicate guarded, safely formatted, bilingual with retained history and graceful failure',async()=>{
            await evaluate(`location.hash='guide'`);await pause(60);const count=careerCalls;assert.equal(careerCalls,count);
            await evaluate(`(()=>{const input=document.querySelector('#career-guide-form textarea');input.value='Explain backend work';input.dispatchEvent(new Event('input'));input.form.requestSubmit();input.form.requestSubmit()})()`);await until(()=>careerCalls===count+1,'Career guide request missing');await until(()=>evaluate(`!!document.querySelector('.guide-messages strong')`),'Guide reply missing');assert.equal(careerCalls,count+1);assert.equal(await evaluate(`window.careerInjected`),undefined);assert.ok(await evaluate(`!!document.querySelector('.guide-messages article strong')`));
            const transcript=await evaluate(`sessionStorage.getItem('skillbridge.careerGuide.v1')`);await click('[data-language="bn"]');assert.equal(await evaluate(`sessionStorage.getItem('skillbridge.careerGuide.v1')`),transcript);assert.equal(careerCalls,count+1);
            await evaluate(`(()=>{const input=document.querySelector('#career-guide-form textarea');input.value='আরও ব্যাখ্যা করুন';input.dispatchEvent(new Event('input'));input.form.requestSubmit()})()`);await until(()=>careerCalls===count+2,'Bangla career request missing');await until(()=>evaluate(`document.querySelectorAll('.guide-messages article').length===4`),'Bangla guide response missing');assert.equal(careerBodies.at(-1).language,'bn');assert.equal(careerBodies.at(-1).history.length,2);
            careerMode='fail';await evaluate(`(()=>{const input=document.querySelector('#career-guide-form textarea');input.value='Explain more';input.dispatchEvent(new Event('input'));input.form.requestSubmit()})()`);await until(()=>evaluate(`!document.querySelector('#career-guide-form button').disabled`),'Guide failure did not recover');assert.match(await text('#journey-content'),/provider/);careerMode='success';
            await load(origin+'/journey.html#guide');assert.equal(await evaluate(`document.querySelectorAll('.guide-messages article').length`),4);
        });
        await test('new journey views support both themes, shared language, mobile, keyboard and existing direct routes',async()=>{
            for(const width of [1280,390])for(const theme of ['light','dark']){
                await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
                if(await evaluate(`document.documentElement.dataset.cppTheme`)!==theme)await click('.theme-toggle');
                for(const route of ['home','explore','career=software-engineer','gaps','plan','impact','guide','academic']){await evaluate(`location.hash=${JSON.stringify(route)}`);await pause(35);assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),true,route+' '+width+' '+theme);}
            }
            await activateByKeyboard('[data-language="en"]');assert.equal(await evaluate(`localStorage.getItem('skillbridge.cpp.lessonLanguage.v1')`),'en');
            await load(origin+'/cpp-roadmap.html');assert.ok(await evaluate(`!!document.querySelector('.platform-nav a[href="journey.html#home"]')`));await load(origin+'/cpp-lesson.html?skill=cpp_basics');assert.ok(await evaluate(`!!document.querySelector('#cpp-lesson-content')`));
        });
        await test('first screen shows the journey to new visitors, sends saved C++ progress to the roadmap, and one theme setting applies on every page',async()=>{
            await load(origin+'/journey.html');await evaluate(`localStorage.clear()`);
            await load(origin+'/journey.html?start=1');await until(async()=>/journey\.html$/.test(await evaluate('location.href')),'start marker not removed');
            assert.equal(await evaluate(`document.querySelectorAll('#journey-content .journey-card').length`),3);assert.equal(await evaluate(`document.querySelector('[data-nav="home"]').getAttribute('aria-current')`),'page');
            await load(origin+'/cpp-roadmap.html');assert.match(await text('.career-intro .eyebrow'),/^CAREER LEARNING PATH$/);assert.match(await text('.path-not-chosen'),/not chosen a career yet/);
await evaluate(`localStorage.setItem('skillbridge.careerJourney.v1',JSON.stringify({version:1,goal:'software-engineer',shortlist:[],interests:[],journey:'develop',year:1,hours:5,months:12,market:'BD',experience:'beginner',mode:'flexible'}))`);
            await load(origin+'/cpp-roadmap.html');assert.equal(await text('.career-intro .eyebrow'),'YOUR CAREER LEARNING PATH');assert.equal(await evaluate(`!!document.querySelector('.path-not-chosen')`),false);
            await evaluate(`localStorage.setItem('skillbridge.cpp.learning.v1',JSON.stringify({cpp_basics:{openedAt:new Date().toISOString()}}))`);
            await load(origin+'/journey.html?start=1');await until(async()=>/cpp-roadmap\.html$/.test(await evaluate('location.href')),'returning learner not sent to roadmap');
            await load(origin+'/journey.html');assert.match(await evaluate('location.href'),/journey\.html$/,'plain journey links never bounce');
            for(const theme of ['dark','light']){
                if(await evaluate(`document.documentElement.dataset.cppTheme`)!==theme)await click('.theme-toggle');
                for(const page of ['/cpp-roadmap.html','/cpp.html','/cpp-lesson.html?skill=cpp_basics','/journey.html#impact']){await load(origin+page);assert.equal(await evaluate(`document.documentElement.dataset.cppTheme`),theme,page);
                    assert.equal(await evaluate(`getComputedStyle(document.body).backgroundColor`),theme==='dark'?'rgb(12, 20, 34)':'rgb(245, 245, 239)',page);}
            }
        });
        await test('one shared menu on every page reaches both the career journey and the learning pages, with the current page marked',async()=>{
            const expected=['home','explore','industry','gaps','plan','impact','roadmap','assessment','practice','progress'];
            for(const [page,active] of [['/journey.html#industry','industry'],['/journey.html#career=software-engineer','explore'],['/cpp-roadmap.html','roadmap'],['/cpp.html#practice','practice'],['/cpp.html#progress','progress'],['/cpp-lesson.html?skill=cpp_variables','roadmap']]){
                await load(origin+page);
                assert.deepEqual(await evaluate(`[...document.querySelectorAll('.platform-nav [data-nav]')].map(a=>a.dataset.nav)`),expected,page);
                assert.equal(await evaluate(`document.querySelectorAll('.platform-nav').length`),1,page);
                assert.deepEqual(await evaluate(`[...document.querySelectorAll('.platform-nav [aria-current="page"]')].map(a=>a.dataset.nav)`),[active],page);
                assert.equal(await text('.platform-nav [data-nav="home"]'),'Career home',page);
            }
            await load(origin+'/journey.html#plan');await click('[data-language="bn"]');assert.equal(await text('.platform-nav [data-nav="roadmap"]'),'রোডম্যাপ');assert.equal(await text('.platform-nav [data-nav="home"]'),'ক্যারিয়ার হোম');await click('[data-language="en"]');
        });
        await test('every lesson page has an always-visible Ask AI Tutor at the bottom, in English and Bangla',async()=>{
            for(const id of ['cpp_basics','dsa','debugging','git','cpp_flow','sql_basics','career_interviews']){
                await load(origin+'/cpp-lesson.html?skill='+id);
                assert.equal(await evaluate(`!!document.querySelector('main > #lesson-tutor') && (document.querySelector('#lesson-practice').compareDocumentPosition(document.querySelector('#lesson-tutor'))&Node.DOCUMENT_POSITION_FOLLOWING)>0 && !document.querySelector('#lesson-tutor').hidden`),true,id);
                assert.match(await text('#lesson-tutor h2'),/Ask AI Tutor/);assert.equal(await evaluate(`!!document.querySelector('#lesson-tutor textarea') && !!document.querySelector('#lesson-tutor button[type=submit]')`),true,id);
            }
            await evaluate(`localStorage.setItem('skillbridge.cpp.lessonLanguage.v1','bn')`);await load(origin+'/cpp-lesson.html?skill=cpp_flow');assert.match(await text('#lesson-tutor h2'),/AI টিউটরকে জিজ্ঞাসা করুন/);
            await evaluate(`localStorage.setItem('skillbridge.cpp.lessonLanguage.v1','en')`);await load(origin+'/journey.html#home');
        });
        await test('industry page shows reviewed postings with charts and no pending-review wording',async()=>{
            await evaluate(`CareerJourney.save({goal:'software-engineer',market:'BD'})`);await load(origin+'/journey.html#industry');
            const page=await text('#journey-content');assert.doesNotMatch(page,/pending human review|Pending review/i);assert.match(page,/Qualifying current postings: 3/);
            assert.equal(await evaluate(`!!document.querySelector('[data-industry-sample]')`),false);
            assert.match(await text('.chart-card'),/Skills mentioned in current postings \(out of 3\)/);assert.match(await text('.chart-card'),/Python/);
            assert.equal(await evaluate(`[...document.querySelectorAll('.bar-fill')].every(b=>parseFloat(b.style.width)>0&&parseFloat(b.style.width)<=100)`),true);
            assert.equal(await evaluate(`[...document.querySelectorAll('#journey-content a[href^="https://"]')].every(a=>a.rel.includes('noopener'))`),true);
            await click('[data-language="bn"]');await pause(60);assert.match(await text('.chart-card'),/বর্তমান বিজ্ঞাপনে উল্লেখিত দক্ষতা/);await click('[data-language="en"]');
        });
        await test('learning menu is hidden until a career goal is chosen; other careers show Development pending, Software Engineer keeps working links',async()=>{
            await evaluate(`localStorage.removeItem('skillbridge.careerJourney.v1');localStorage.removeItem('skillbridge.learningStarted.v1')`);await load(origin+'/journey.html#home');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-nav-group="learn"]')).display`),'none');
            await evaluate(`CareerJourney.save({goal:'software-engineer'})`);await load(origin+'/journey.html#industry');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-nav-group="learn"]')).display`),'none','a chosen goal alone, or visiting Industry, does not show the learning row');
            await load(origin+'/cpp-roadmap.html');await load(origin+'/journey.html#industry');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-nav-group="learn"]')).display!=='none'`),true,'row stays once the learner opened a learning page');
            await evaluate(`CareerJourney.save({goal:'backend'})`);await load(origin+'/journey.html#home');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-nav-group="learn"]')).display!=='none'`),true);
            assert.match(await text('[data-nav-group-label="learn"]'),/Backend Software Engineering learning/);
            await click('.platform-nav [data-nav="assessment"]');await pause(60);
            assert.equal(await evaluate(`location.pathname.endsWith('journey.html')`),true,'stays on the page');
            assert.equal(await evaluate(`document.getElementById('nav-pending-note').hidden`),false);assert.match(await text('#nav-pending-note'),/Development pending/);
            await click('[data-language="bn"]');await pause(60);await click('.platform-nav [data-nav="practice"]');await pause(60);assert.match(await text('#nav-pending-note'),/উন্নয়ন চলছে/);await click('[data-language="en"]');
            await evaluate(`CareerJourney.save({goal:'software-engineer'})`);await load(origin+'/journey.html#home');
            assert.match(await text('[data-nav-group-label="learn"]'),/Software Engineer learning/);
            assert.equal(await evaluate(`!document.querySelector('.platform-nav [data-nav="assessment"]').dataset.pending`),true);
            await load(origin+'/cpp-roadmap.html');await evaluate(`localStorage.removeItem('skillbridge.careerJourney.v1')`);await load(origin+'/cpp-roadmap.html');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-nav-group="learn"]')).display!=='none'`),true,'learning pages keep their menu');
        });
        await test('Select this career goal asks about the skills check (Software Engineer) and the Industry cards hide notes behind a Note link',async()=>{
            await evaluate(`localStorage.removeItem('skillbridge.careerJourney.v1')`);await load(origin+'/journey.html#career=software-engineer');
            assert.match(await text('#skills-check-button'),/Check my skills and get a personal plan/);assert.doesNotMatch(await text('#journey-content'),/partial C\+\+ diagnostic/);
            await evaluate(`[...document.querySelectorAll('#journey-content button')].find(b=>b.textContent==='Select this career goal').click()`);await pause(60);
            assert.equal(await evaluate(`CareerJourney.read().goal`),'software-engineer');
            const d=await text('#skills-check-dialog');assert.match(d,/16 questions/);assert.match(d,/C\+\+ basics/);assert.match(d,/partial/);assert.equal(await evaluate(`document.querySelector('#skills-check-dialog [role=dialog]').getAttribute('aria-modal')`),'true');
            await click('[data-language="bn"]');await pause(60);
            await evaluate(`[...document.querySelectorAll('#journey-content button')].find(b=>b.id==='skills-check-button').click()`);await pause(60);assert.match(await text('#skills-check-dialog'),/১৬টি প্রশ্ন/);await click('[data-language="en"]');
            await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`);await pause(60);assert.equal(await evaluate(`!!document.getElementById('skills-check-dialog')`),false,'Escape closes it');
            await evaluate(`document.getElementById('skills-check-button').click()`);await pause(60);await click('#skills-check-skip');await pause(80);
            assert.equal(await evaluate(`location.hash`),'#plan');assert.equal(await evaluate(`!!document.getElementById('skills-check-dialog')`),false);
            await load(origin+'/journey.html#career=software-engineer');await evaluate(`document.getElementById('skills-check-button').click()`);await pause(60);await evaluate(`document.getElementById('skills-check-start').click()`);await pause(150);
            assert.equal(await evaluate(`location.pathname.endsWith('cpp.html')&&location.hash==='#assessment'`),true,'start goes to the assessment');
            await load(origin+'/journey.html#industry');
            assert.equal(await evaluate(`document.querySelectorAll('details.record-note').length>0`),true);
            assert.equal(await evaluate(`[...document.querySelectorAll('details.record-note')].every(x=>!x.open&&x.querySelector('summary').textContent==='Note')`),true);
            assert.equal(await evaluate(`[...document.querySelectorAll('#journey-content p')].filter(p=>!p.closest('details')&&/team review|not an independent/.test(p.textContent)).length`),0,'review wording only inside Note');
            assert.match(await evaluate(`document.querySelector('details.record-note').textContent`),/project lead/);
        });
        await test('Explore careers cards have long descriptions in both languages and clearly separated buttons; preferences are laid out in a roomy grid',async()=>{
            await load(origin+'/journey.html#explore');
            assert.equal(await evaluate(`document.querySelectorAll('.career-card .career-facts').length`),12);
            const first=await text('.career-card .career-facts');assert.match(first,/A typical day/);assert.match(first,/Common tools/);assert.match(first,/Who it tends to suit/);assert.match(first,/How it differs/);
            assert.match(await text('.career-card .support-label'),/What SkillBridge covers today/);
            assert.equal(await evaluate(`(()=>{const a=document.querySelector('.card-actions .card-link').getBoundingClientRect(),b=document.querySelector('.card-actions .button').getBoundingClientRect();return b.left-a.right>=16||b.top>=a.bottom;})()`),true,'link and Shortlist do not touch');
            await click('[data-language="bn"]');await pause(60);assert.match(await text('.career-card .career-facts'),/একটি সাধারণ দিন/);await click('[data-language="en"]');
            await evaluate(`CareerJourney.save({goal:'software-engineer'})`);await load(origin+'/journey.html#plan');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('.preferences-grid')).display`),'grid');
            assert.equal(await evaluate(`document.querySelectorAll('.preferences-grid > label').length`),7);
            assert.equal(await evaluate(`parseFloat(getComputedStyle(document.querySelector('.preferences-grid')).columnGap)>=20`),true);
            assert.equal(await evaluate(`(()=>{const r=[...document.querySelectorAll('.preferences-grid > label')].map(l=>l.getBoundingClientRect());return r.every((x,i)=>r.every((y,j)=>i===j||x.right<=y.left+1||y.right<=x.left+1||x.bottom<=y.top+1||y.bottom<=x.top+1));})()`),true,'no overlapping fields');
        });
        await test('marking a lesson studied shows a saved confirmation and moves to the knowledge check',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_variables');await evaluate(`localStorage.removeItem('skillbridge.cpp.learning.v1')`);await load(origin+'/cpp-lesson.html?skill=cpp_variables#lesson');
            assert.equal(await evaluate(`!!document.querySelector('#studied-confirmation')`),false);
            await click('#mark-studied');
            assert.match(await text('#studied-confirmation'),/Saved\. You marked this lesson as studied/);assert.equal(await evaluate(`document.querySelector('#studied-confirmation').dataset.state`),'saved');
            await until(()=>evaluate(`location.hash==='#check'||document.activeElement?.closest?.('#lesson-check-form')!==null`),'did not move to the knowledge check');
            assert.equal(await evaluate(`document.querySelector('#lesson-check-fields').disabled`),false);
            assert.ok(await evaluate(`JSON.parse(localStorage.getItem('skillbridge.cpp.learning.v1')).cpp_variables.studiedAt`));
        });
        await test('demo path: passing a lesson updates the stage bar and chips, and Next/Previous lesson work',async()=>{
            await load(origin+'/cpp-lesson.html?skill=cpp_variables');await evaluate(`localStorage.removeItem('skillbridge.cpp.learning.v1');localStorage.removeItem('skillbridge.cpp.tree.v1')`);
            await load(origin+'/cpp-roadmap.html');
            assert.match(await evaluate(`document.querySelector('.phase-card').textContent`),/0\/11 available lessons completed/);
            await load(origin+'/cpp-lesson.html?skill=cpp_variables&topic=cpp.variables#lesson');
            assert.equal(await evaluate(`document.querySelector('.lesson-sequence a[rel="prev"]')`),null);
            assert.match(await evaluate(`document.querySelector('.lesson-sequence a[rel="next"]').textContent`),/Next lesson: Control flow/);
            await click('#mark-studied');
            // Answer one question wrong first: honest "not passed yet" state, no completion.
            const answers=await evaluate(`cppLessonContent('cpp_variables').questions.map(q=>q.answer)`);
            await click(`input[name="check-0"][value="${(answers[0]+1)%3}"]`);await click(`input[name="check-1"][value="${answers[1]}"]`);
            await evaluate(`document.querySelector('#lesson-check-form').requestSubmit()`);
            assert.match(await text('#lesson-check-feedback'),/counts as completed on your roadmap once both answers are correct/);
            assert.match(await evaluate(`document.querySelector('#next-lesson').className`),/button-secondary/);
            await load(origin+'/cpp-roadmap.html#subject=cpp-language');
            const failedChips=await evaluate(`[...document.querySelector('a[href="#topic=cpp.variables"]').querySelectorAll('.node-badge')].map(b=>b.textContent)`);
            assert.deepEqual(failedChips,['Check not passed yet','Current position']);
            assert.match(await evaluate(`document.querySelector('.level-intro').textContent`),/0\/6 available lessons completed · 1 in progress/);
            // Retry and pass: the lesson now counts.
            await load(origin+'/cpp-lesson.html?skill=cpp_variables&topic=cpp.variables#check');
            await click('#retry-check');await click(`input[name="check-0"][value="${answers[0]}"]`);await click(`input[name="check-1"][value="${answers[1]}"]`);
            await evaluate(`document.querySelector('#lesson-check-form').requestSubmit()`);
            assert.match(await text('#lesson-check-feedback'),/2\/2 - Passed/);
            assert.match(await evaluate(`document.querySelector('#next-lesson').className`),/button-primary/);
            assert.equal(await evaluate(`document.querySelector('#next-lesson').getAttribute('href')`),'cpp-lesson.html?skill=cpp_flow&topic=cpp.flow#lesson');
            await load(origin+'/cpp-roadmap.html');
            assert.match(await evaluate(`document.querySelector('.phase-card').textContent`),/1\/11 available lessons completed/);
            assert.equal(await evaluate(`document.querySelector('.phase-card progress').value`),1);
            await load(origin+'/cpp-roadmap.html#subject=cpp-language');
            assert.deepEqual(await evaluate(`[...document.querySelector('a[href="#topic=cpp.variables"]').querySelectorAll('.node-badge')].map(b=>b.textContent)`),['Lesson completed','Current position']);
            // Next lesson, then back again with Previous lesson.
            await load(origin+'/cpp-lesson.html?skill=cpp_variables&topic=cpp.variables#check');
            await evaluate(`location.href=document.querySelector('#next-lesson').href`);
            await until(()=>evaluate(`location.search.includes('skill=cpp_flow')&&!!document.querySelector('.lesson-sequence')`),'Next lesson did not open');
            assert.match(await evaluate(`document.querySelector('.lesson-sequence a[rel="prev"]').textContent`),/Previous lesson: Variables and data types/);
            await load(origin+'/cpp-roadmap.html#subject=cpp-language');
            assert.deepEqual(await evaluate(`[...document.querySelector('a[href="#topic=cpp.flow"]').querySelectorAll('.node-badge')].map(b=>b.textContent)`),['Currently studying','Current position']);
            assert.deepEqual(await evaluate(`[...document.querySelector('a[href="#topic=cpp.variables"]').querySelectorAll('.node-badge')].map(b=>b.textContent)`),['Lesson completed']);
        });
        await test('expanded follow-up explains the missing fixed baseline, then submits and shows results',async()=>{
            await load(origin+'/cpp.html#followup');
            await evaluate(`localStorage.removeItem(CppAssessment.key)`);await load(origin+'/cpp.html#followup');
            assert.equal(await evaluate(`document.querySelector('#expanded-followup-gate').hidden`),false);
            assert.equal(await evaluate(`document.querySelector('#expanded-followup-form').hidden`),true);
            assert.match(await text('#expanded-followup-gate'),/Take the fixed diagnostic first/);
            await click('#expanded-followup-gate a');
            await until(()=>evaluate(`location.hash==='#fixed-diagnostic'&&document.querySelector('#fixed-diagnostic').open&&!!document.querySelector('#cpp-assessment-form').offsetParent`),'fixed diagnostic did not open');
            await evaluate(`CppAssessment.append(${JSON.stringify(baseline)})`);
            await load(origin+'/cpp.html#followup');
            assert.equal(await evaluate(`document.querySelector('#expanded-followup-gate').hidden`),true);
            assert.equal(await evaluate(`document.querySelector('#expanded-followup-form').hidden`),false);
            await evaluate(`CppAssessment.bank.followup.forEach(q=>document.querySelector('#expanded-followup-form input[name="'+q.id+'"][value="'+q.correctIndex+'"]').click())`);
            await evaluate(`document.querySelector('#expanded-followup-form').requestSubmit()`);
            await until(()=>evaluate(`location.hash==='#progress'`),'follow-up did not move to results');
            assert.match(await text('#expanded-comparison'),/Latest 16\/16/);
            assert.match(await text('#expanded-followup-result'),/Follow-up: 16\/16/);
        });
        assert.deepEqual(errors,[],'Unexpected page exceptions');
        console.log(groups+' browser UI test groups passed; '+requests+' mocked generation requests; no live AI requests.');
    } finally {if(ws)ws.close();chrome.kill();server.close(); /* Isolated temporary browser profile is retained for debugging. */}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
