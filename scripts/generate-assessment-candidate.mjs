// One explicit offline request. Exclusive file creation prevents overwriting reviews.
import { writeFile, stat } from 'node:fs/promises';
import { generateCandidate } from '../services/assessment-candidates.mjs';
const [competencyId,difficulty,skill,objective,output]=process.argv.slice(2);
if(!output){console.error('Usage: node scripts/generate-assessment-candidate.mjs <competency> <difficulty> "skill" "objective" <new-output.json>');process.exitCode=1;}
else {
    try {
        try{await stat(output);throw Error('Output already exists.');}catch(error){if(error.code!=='ENOENT')throw error;}
        const candidate=await generateCandidate({competencyId,difficulty,skill,objective});await writeFile(output,JSON.stringify(candidate,null,2)+'\n',{flag:'wx'});console.log('Unreviewed candidate saved. Independent review is required; the active bank was not changed.');
    }
    catch {console.error('Candidate generation or exclusive save failed. No candidate was activated. Check configuration, request validity, output path, and provider availability.');process.exitCode=1;}
}
