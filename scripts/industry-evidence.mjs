import {readFile,writeFile,stat} from 'node:fs/promises';
import Industry from '../prototype/industry-engine.js';
import {retrieveEscoSoftware,extractSkills} from '../services/industry-authoring.mjs';
const [command,input,output]=process.argv.slice(2);
try{
    if(!['import','extract','esco'].includes(command)||!output)throw Error();
    try{await stat(output);throw Error();}catch(e){if(e.code!=='ENOENT')throw e;}
    let result;
    if(command==='esco')result=await retrieveEscoSoftware();
    else {const text=await readFile(input,'utf8');if(text.length>1000000)throw Error();const data=JSON.parse(text);result=command==='import'?{version:1,records:Industry.ingest(data.records)}:await extractSkills(data);}
    await writeFile(output,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log('New offline file saved. Review provenance and permissions; no served snapshot was replaced or activated.');
}catch{console.error('Industry authoring failed. Check input, permission, configuration or source availability. No snapshot was replaced.');process.exitCode=1;}
