const assert = require('node:assert/strict');
const {EventEmitter} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const secret='SENSITIVE_PROBE_TEST_ONLY';
let groups=0;
async function test(name,fn){await fn();groups++;console.log('PASS',name);}
(async()=>{
    const {createAiConnectivityProbe}=await import('../services/ai-connectivity-probe.mjs');
    const {diagnosticFetch,logCppAiFailure}=await import('../services/ai-diagnostics.mjs');
    function harness({dnsError,httpsError,status=401,hang=false}={}){
        const records=[];let lookups=0,requests=0,destroyed=0;
        const probe=createAiConnectivityProbe({enabled:true,timeoutMs:30,
            lookup:async host=>{lookups++;assert.equal(host,'api.groq.com');if(dnsError)throw dnsError;if(hang)return new Promise(()=>{});return {address:secret,family:4};},
            request:(url,options,callback)=>{
                requests++;assert.equal(url,'https://api.groq.com/openai/v1/models');assert.deepEqual(options,{method:'GET',headers:{},agent:false});
                const req=new EventEmitter();req.destroy=()=>{destroyed++};req.end=()=>{
                    if(hang)return;
                    queueMicrotask(()=>httpsError?req.emit('error',httpsError):callback({statusCode:status,destroy(){destroyed++},get body(){throw Error(secret)}}));
                };return req;
            },log:line=>{assert.ok(!line.includes(secret));records.push(JSON.parse(line));}
        });return {probe,records,counts:()=>({lookups,requests,destroyed})};
    }
    await test('probe is disabled by default and exact flag is required; disabled probes perform no work',async()=>{
        const logs=[];let calls=0;
        const probe=createAiConnectivityProbe({enabled:false,lookup:()=>calls++,request:()=>calls++,log:x=>logs.push(x)});
        await probe();await probe();assert.equal(calls,0);assert.deepEqual(logs,[]);
    });
    await test('DNS and unauthenticated HTTPS succeed independently for all HTTP response classes; probe runs once',async()=>{
        for(const status of [200,301,401,403,429,500]){
            const h=harness({status});await Promise.all([h.probe(),h.probe(),h.probe()]);await h.probe();
            assert.equal(h.counts().lookups,1);assert.equal(h.counts().requests,1);assert.equal(h.counts().destroyed,2);
            assert.deepEqual(h.records.sort((a,b)=>a.check.localeCompare(b.check)),[
                {event:'ai_connectivity_probe',check:'dns',result:'succeeded'},
                {event:'ai_connectivity_probe',check:'https',result:'succeeded',httpStatus:status}
            ]);
        }
    });
    await test('DNS failures do not skip HTTPS and only allowlisted failure data reaches logs',async()=>{
        const h=harness({dnsError:Object.assign(new Error(secret),{code:'ENOTFOUND',address:secret})});await h.probe();
        assert.equal(h.counts().requests,1);assert.deepEqual(h.records.find(r=>r.check==='dns'),{event:'ai_connectivity_probe',check:'dns',result:'failed',category:'network',networkCode:'ENOTFOUND'});
        assert.equal(h.records.find(r=>r.check==='https').result,'succeeded');
        for(const code of ['ECONNRESET','ERR_TLS_CERT_ALTNAME_INVALID',secret]){
            const h=harness({httpsError:new TypeError(secret,{cause:Object.assign(new Error(secret),{code})})});await h.probe();
            assert.deepEqual(h.records.find(r=>r.check==='https'),{event:'ai_connectivity_probe',check:'https',result:'failed',category:'network',networkCode:code===secret?'unknown':code});
            assert.equal(h.records.find(r=>r.check==='dns').result,'succeeded');
        }
    });
    await test('short absolute deadlines bound stalled DNS and HTTPS without exposing data or repeating probes',async()=>{
        const h=harness({hang:true});const start=Date.now();await h.probe();assert.ok(Date.now()-start<1000);
        assert.equal(h.records.length,2);assert.ok(h.records.every(r=>r.result==='failed'&&r.category==='timeout'&&r.networkCode==='unknown'));
        assert.equal(h.counts().destroyed,1);await h.probe();assert.equal(h.records.length,2);
    });
    await test('invalid request headers and URLs are request preparation failures before fetch is invoked',async()=>{
        const originalFetch=global.fetch,originalError=console.error,logs=[];let calls=0;
        try{
            global.fetch=async()=>{calls++;throw Error(secret)};console.error=line=>logs.push(line);
            for(const [url,options] of [['https://api.groq.com/openai/v1/chat/completions',{headers:{Authorization:'Bearer '+secret+'\r\ninvalid'}}],['not a URL '+secret,{}]]){
                await assert.rejects(()=>diagnosticFetch(url,options),error=>{assert.equal(error.aiFailureCategory,'request_preparation');logCppAiFailure('/api/cpp/plan',error);return true;});
            }
            assert.equal(calls,0);assert.ok(logs.every(line=>!line.includes(secret)));
            assert.ok(logs.map(JSON.parse).every(r=>r.category==='request_preparation'&&!('networkCode' in r)));
        }finally{global.fetch=originalFetch;console.error=originalError;}
    });
    await test('startup integration honors exact flag, makes one DNS/HTTPS probe and exposes no public probe route',async()=>{
        for(const flag of ['', 'false','TRUE','true']){
            const code=`import dns from 'node:dns/promises';import https from 'node:https';import {syncBuiltinESMExports} from 'node:module';import {EventEmitter} from 'node:events';
                dns.lookup=async()=>{console.log('MOCK_DNS_PROBE');return {address:'${secret}',family:4}};
                https.request=(url,options,callback)=>{if(url!=='https://api.groq.com/openai/v1/models'||options.headers.Authorization)throw Error('Unexpected probe request');console.log('MOCK_HTTPS_PROBE');const req=new EventEmitter();req.destroy=()=>{};req.end=()=>queueMicrotask(()=>callback({statusCode:401,destroy(){}}));return req};syncBuiltinESMExports();import('./server.mjs');`;
            const child=spawn(process.execPath,['--input-type=module','-e',code],{cwd:path.resolve(__dirname,'..'),env:{...process.env,HOST:'127.0.0.1',PORT:'0',SKILLBRIDGE_AI_PROBE:flag},stdio:['ignore','pipe','pipe'],windowsHide:true});
            let logs='',errors='';child.stderr.on('data',x=>errors+=x);
            try{
                const port=await new Promise((resolve,reject)=>{
                    const timer=setTimeout(()=>reject(Error('Startup timed out')),6000);
                    child.once('error',reject);child.once('exit',()=>{clearTimeout(timer);reject(Error('Startup failed'))});
                    child.stdout.on('data',x=>{logs+=x;const match=logs.match(/http:\/\/127\.0\.0\.1:(\d+)/);if(match&&(flag!=='true'||logs.includes('"check":"https"'))){clearTimeout(timer);resolve(match[1])}});
                });
                for(const route of ['/api/status','/api/ai-probe']){const r=await fetch('http://127.0.0.1:'+port+route);assert.equal(r.status,route==='/api/status'?200:404)}
                const count=flag==='true'?1:0;assert.equal(logs.split('MOCK_DNS_PROBE').length-1,count);assert.equal(logs.split('MOCK_HTTPS_PROBE').length-1,count);
                assert.ok(!(logs+errors).includes(secret));assert.equal(errors,'');
            }finally{await new Promise(resolve=>{child.once('exit',resolve);child.kill()})}
        }
    });
    console.log(groups+' AI probe test groups passed; mocked DNS/HTTPS only.');
})().catch(error=>{console.error(error);process.exitCode=1});
