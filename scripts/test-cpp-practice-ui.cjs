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
        let id=0;const pending=new Map(),errors=[];
        ws.onmessage=e=>{const data=JSON.parse(e.data);if(data.id){const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.error?p.reject(Error(data.error.message)):p.resolve(data.result);}else if(data.method==='Page.javascriptDialogOpening'){ws.send(JSON.stringify({id:++id,method:'Page.handleJavaScriptDialog',params:{accept:true}}));}else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.text);};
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
        await test('Data Analyst HTML and scripts load without new browser exceptions',async()=>{
            const before=errors.length;await send('Page.navigate',{url:origin+'/index.html'});await until(()=>evaluate(`document.readyState==='complete' && !!document.querySelector('#skills-list')`),'Data Analyst did not load');assert.equal(errors.length,before);
        });
        assert.deepEqual(errors,[],'Unexpected page exceptions');
        console.log(groups+' browser UI test groups passed; '+requests+' mocked generation requests; no live AI requests.');
    } finally {if(ws)ws.close();chrome.kill();server.close(); /* Isolated temporary browser profile is retained for debugging. */}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
