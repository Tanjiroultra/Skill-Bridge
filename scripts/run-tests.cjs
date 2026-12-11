// Runs every automated suite (mocked AI only). Never runs scripts/test-groq.mjs, which makes a live, paid call.
// Usage: npm test            -> all suites
//        npm test -- --no-browser -> skip the headless Chrome suite
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const dir=__dirname;
const skipBrowser=process.argv.includes('--no-browser');
const suites=fs.readdirSync(dir).filter(f=>/^test-.*\.cjs$/.test(f)).sort()
    .filter(f=>!(skipBrowser&&f==='test-cpp-practice-ui.cjs'));
const failed=[];
for(const suite of suites){
    console.log('\n=== '+suite);
    const result=spawnSync(process.execPath,[path.join(dir,suite)],{stdio:'inherit'});
    if(result.status!==0)failed.push(suite);
}
console.log('\n'+(suites.length-failed.length)+'/'+suites.length+' suites passed.');
if(failed.length){console.log('Failed: '+failed.join(', '));process.exit(1);}
