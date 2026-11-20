const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const secret = 'SENSITIVE_TEST_ONLY_NEVER_LOG';
const ratings = {cpp_basics:1,dsa:1,debugging:1,git:1};
const planInput = {ratings,results:Object.keys(ratings).map(skillId=>({skillId,isCorrect:false}))};
const reviewInput = {exercise:{skill_id:'cpp_basics',title:secret,detail:secret},code:secret};
const generic = 'AI is temporarily unavailable. Your saved work is unchanged. Please try again later.';
let groups=0;
async function test(name,fn){await fn();groups++;console.log('PASS',name);}
async function server(mode) {
    const code = `const mode=${JSON.stringify(mode)};global.fetch=async()=>{
        const marker=${JSON.stringify(secret)};
        if(mode==='network')throw Object.assign(new TypeError(marker),{cause:new Error(marker)});
        if(mode==='timeout')throw new DOMException(marker,'TimeoutError');
        if(mode==='other')throw Object.assign(new Error(marker),{name:marker,aiFailureCategory:marker});
        const http=Number(mode);
        if(http)return {ok:false,status:http,json:async()=>{throw Error('Must not read upstream error body '+marker)}};
        return {ok:true,status:200,json:async()=>{
            if(mode==='response_json')throw new SyntaxError(marker);
            if(mode==='body_timeout')throw new DOMException(marker,'AbortError');
            if(mode==='body_network')throw new TypeError(marker);
            if(mode==='empty')return {choices:[]};
            return {choices:[{message:{content:mode==='model_json'?'{'+marker:JSON.stringify(mode==='null_output'?null:{summary:marker,tasks:[null],what_works:marker})}}]};
        }};
    };import('./server.mjs');`;
    const child=spawn(process.execPath,['--input-type=module','-e',code],{cwd:root,env:{...process.env,HOST:'127.0.0.1',PORT:'0',GROQ_API_KEY:mode==='missing'?'':secret,AI_REQUEST_BUDGET:mode==='budget'?'0':'100',AI_RATE_LIMIT_MAX_REQUESTS:'100',AI_MAX_CONCURRENT_REQUESTS:'2'},stdio:['ignore','pipe','pipe'],windowsHide:true});
    let out='',err='';child.stderr.on('data',b=>err+=b);
    const port=await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Server startup timeout')),6000);
        child.once('error',reject);child.once('exit',()=>{clearTimeout(timeout);reject(Error('Server exited before startup'));});
        child.stdout.on('data',b=>{out+=b;const match=out.match(/http:\/\/127\.0\.0\.1:(\d+)/);if(match){clearTimeout(timeout);resolve(match[1]);}});
    });
    return {
        post:(endpoint,body)=>fetch('http://127.0.0.1:'+port+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
        async finish(){await new Promise(resolve=>{child.once('exit',resolve);child.kill();});assert.ok(!(out+err).includes(secret),'Sensitive data leaked in logs');return err.trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));}
    };
}
(async()=>{
    await test('logger rejects arbitrary metadata, endpoints, exception text and invalid HTTP statuses',async()=>{
        const {logCppAiFailure}=await import('../services/ai-diagnostics.mjs');
        const original=console.error,records=[];
        try{
            console.error=line=>records.push(line);
            logCppAiFailure('/api/cpp/plan',Object.assign(new Error(secret),{aiFailureCategory:secret,upstreamStatus:secret,stack:secret}));
            logCppAiFailure(secret,new Error(secret));
            logCppAiFailure('/api/cpp/review',{aiFailureCategory:'upstream_http',upstreamStatus:999});
        }finally{console.error=original;}
        assert.deepEqual(records.map(JSON.parse),[
            {event:'cpp_ai_failure',endpoint:'/api/cpp/plan',category:'other'},
            {event:'cpp_ai_failure',endpoint:'/api/cpp/review',category:'upstream_http'}
        ]);
        assert.ok(!records.join('').includes(secret));
    });
    for(const [name,cases] of [
        ['missing key and upstream HTTP failures', [['missing','missing_api_key',null,503],['401','upstream_http',401,502],['403','upstream_http',403,502],['429','upstream_http',429,503],['500','upstream_http',500,502]]],
        ['network and timeout failures', [['network','network',null,502],['timeout','timeout',null,502],['body_timeout','timeout',200,502],['body_network','network',200,502]]],
        ['JSON and output validation failures', [['response_json','invalid_json',200,502],['model_json','invalid_json',200,502],['empty','output_validation',200,502],['output','output_validation',200,502],['null_output','output_validation',200,502]]]
    ]) await test('both HTTP endpoints classify '+name+' without changing browser errors or leaking data',async()=>{
        for(const [mode,category,upstreamStatus,status] of cases){
            const s=await server(mode);const expected=[];
            try{
                for(const endpoint of ['/api/cpp/plan','/api/cpp/review']){
                    const response=await s.post(endpoint,endpoint.endsWith('plan')?planInput:reviewInput);
                    assert.equal(response.status,status,mode+' '+endpoint);assert.deepEqual(await response.json(),{error:generic});
                    expected.push({event:'cpp_ai_failure',endpoint,category,...(upstreamStatus===null?{}:{upstreamStatus})});
                }
            }finally{assert.deepEqual(await s.finish(),expected,mode);}
        }
    });
    await test('request validation and demo-limit diagnostics preserve their existing responses',async()=>{
        const s=await server('budget');
        try{
            for(const endpoint of ['/api/cpp/plan','/api/cpp/review']){
                assert.equal((await s.post(endpoint,{})).status,400);
                const response=await s.post(endpoint,endpoint.endsWith('plan')?planInput:reviewInput);
                assert.equal(response.status,503);assert.match((await response.json()).error,/public demo AI request budget/);
            }
        }finally{
            assert.deepEqual(await s.finish(),['/api/cpp/plan','/api/cpp/review'].flatMap(endpoint=>[
                {event:'cpp_ai_failure',endpoint,category:'request_validation'},
                {event:'cpp_ai_failure',endpoint,category:'demo_limit'}
            ]));
        }
    });
    console.log(groups+' AI diagnostics test groups passed; mocked providers only.');
})().catch(error=>{console.error(error);process.exitCode=1;});
