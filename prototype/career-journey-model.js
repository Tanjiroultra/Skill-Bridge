const CareerJourney=(()=>{
    const careers=typeof module!=='undefined'?require('./careers/career-registry.js'):CareerRegistry;
    const registry=typeof module!=='undefined'?require('./careers/skill-registry.js'):SkillRegistry;
    const key='skillbridge.careerJourney.v1';
    const interests=['applications','design','systems','investigation','math','data'];
    function assistedBeforeSuccess(events){const success=events.findIndex(e=>e.kind==='attempt'&&e.correct);return (success<0?events:events.slice(0,success)).some(e=>['tutor_response','tutor_chat_response','hint','reveal'].includes(e.kind));}
    const empty=()=>({version:1,goal:null,shortlist:[],interests:[],journey:'explore',year:1,hours:5,months:12,market:'BD',experience:'beginner',mode:'flexible'});
    function valid(p){return p&&p.version===1&&Object.keys(p).sort().join(',')===Object.keys(empty()).sort().join(',')&&(p.goal===null||careers.profiles.some(c=>c.id===p.goal))&&Array.isArray(p.shortlist)&&p.shortlist.length<=12&&new Set(p.shortlist).size===p.shortlist.length&&p.shortlist.every(id=>careers.profiles.some(c=>c.id===id))&&Array.isArray(p.interests)&&p.interests.length<=6&&new Set(p.interests).size===p.interests.length&&p.interests.every(i=>interests.includes(i))&&['explore','develop','industry'].includes(p.journey)&&Number.isInteger(p.year)&&p.year>=1&&p.year<=4&&Number.isInteger(p.hours)&&p.hours>=1&&p.hours<=40&&Number.isInteger(p.months)&&p.months>=1&&p.months<=60&&['BD','US','global'].includes(p.market)&&['beginner','developing','experienced'].includes(p.experience)&&['flexible','university'].includes(p.mode);}
    function read(storage=localStorage){const raw=storage.getItem(key);if(raw===null)return empty();const p=JSON.parse(raw);if(!valid(p))throw Error('Invalid career preferences. Existing data was preserved.');return p;}
    function save(patch,storage=localStorage){const previous=read(storage),next={...previous,...patch};if(!valid(next))throw Error('Invalid career preferences.');storage.setItem(key,JSON.stringify(next));return next;}
    function search(query='',category='all'){return careers.profiles.filter(c=>(category==='all'||c.category===category)&&[c.name.en,c.name.bn,c.overview.en,c.overview.bn,...c.technicalSkills].join(' ').toLowerCase().includes(query.toLowerCase().trim()));}
    function discover(selected){if(!Array.isArray(selected)||selected.some(i=>!interests.includes(i)))throw Error('Invalid interests.');return careers.profiles.map(c=>({career:c,reasons:c.interests.filter(i=>selected.includes(i))})).filter(r=>r.reasons.length).sort((a,b)=>b.reasons.length-a.reasons.length||a.career.id.localeCompare(b.career.id)).slice(0,4);}
    function skillEvidence(record,challengeRecords={}){
        const map=new Map(registry.skills.map(s=>[s.id,{id:s.id,correct:0,attempted:0,higherCorrect:0,incorrect:[],independentChallenges:0,assistedChallenges:0,state:'unassessed'}]));
        const legacyTopicTags={'cpp.references':['reference-parameters'],'cpp.flow':['conditionals'],'dsa.search':['binary-search'],'dsa.structures':['single-pass'],'debug.bounds':['bounds'],'debug.tests':['boundary-tests'],'git.snapshots':['staging'],'git.branches':['branches']};
        if(record)for(const r of record.results){const tags=r.skillTags||legacyTopicTags[r.topicId]||[];for(const id of new Set(tags.map(tag=>registry.tagMap[tag]).filter(Boolean))){const e=map.get(id);e.attempted++;e.correct+=Number(r.isCorrect);e.higherCorrect+=Number(r.isCorrect&&['intermediate','advanced'].includes(r.difficulty));if(!r.isCorrect)e.incorrect.push({questionId:r.questionId,difficulty:r.difficulty||'legacy-fixed',tags});}}
        for(const r of Object.values(challengeRecords))if(r.summary?.completed){const e=map.get('programming.cpp.references');const events=r.events||[];const firstSuccess=events.findIndex(x=>x.kind==='attempt'&&x.correct);const before=firstSuccess<0?events:events.slice(0,firstSuccess);
            const receivedHelp=before.some(x=>['tutor_response','tutor_chat_response','hint','reveal'].includes(x.kind));
            if(r.summary.status==='solved_independently'&&!receivedHelp)e.independentChallenges++;else e.assistedChallenges++;
        }
        // "C++ programming" has no assessment tags of its own: combine the evidence already counted for its
        // C++ sub-skills so the umbrella row reflects the diagnostic instead of reading "not yet assessed".
        const cpp=map.get('programming.cpp');
        if(cpp){cpp.derivedFrom=[];for(const e of map.values())if(e.id.startsWith('programming.cpp.')){
            cpp.attempted+=e.attempted;cpp.correct+=e.correct;cpp.higherCorrect+=e.higherCorrect;cpp.incorrect.push(...e.incorrect);
            cpp.independentChallenges+=e.independentChallenges;cpp.assistedChallenges+=e.assistedChallenges;
            if(e.attempted||e.independentChallenges||e.assistedChallenges)cpp.derivedFrom.push(e.id);}}
        for(const e of map.values())e.state=e.incorrect.length?(e.correct?'partial':'gap'):e.higherCorrect>=2||e.independentChallenges>=2?'strength':e.attempted||e.independentChallenges||e.assistedChallenges?'partial':'unassessed';
        return map;
    }
    function gaps(profile,record,industry,challengeRecords={},lessonRecords={}){
        if(!valid(profile)||!profile.goal)throw Error('Select a valid career goal first.');
        const career=careers.profiles.find(c=>c.id===profile.goal),evidence=skillEvidence(record,challengeRecords);
        const ids=new Set(career.technicalSkills);
        if(career.id==='software-engineer'){record?.results.forEach(r=>(r.skillTags||[]).forEach(tag=>{if(registry.tagMap[tag])ids.add(registry.tagMap[tag]);}));if(record?.assessmentVersion===2)for(const e of evidence.values())if(e.attempted)ids.add(e.id);for(const id of ['programming.cpp.flow','programming.cpp.references','testing.bounds','backend.rest-api','database.sql'])ids.add(id);}
        function prerequisites(id){const s=registry.skills.find(s=>s.id===id);s.prerequisites.forEach(p=>{if(!ids.has(p)){ids.add(p);prerequisites(p);}});}
        [...ids].forEach(prerequisites);
        const rows=[...ids].map(id=>{const skill=registry.skills.find(s=>s.id===id),observed=evidence.get(id),sources=industry?.role===career.id?industry.skills.find(s=>s.id===id)?.sources||[]:[];
            const resource=registry.resources[id]||null,progress=resource?lessonRecords[resource.lessonId]:null;
            const lessonActivity={opened:Boolean(progress?.openedAt),studied:Boolean(progress?.studiedAt),checkPassed:Boolean(progress?.check?.passed)};
            if(observed.state==='unassessed'&&lessonActivity.checkPassed)observed.state='partial';
            const foundationOwners={'programming.cpp':'cpp_basics','programming.cpp.flow':'cpp_basics','programming.cpp.references':'cpp_basics','dsa.binary-search':'dsa','dsa.structures':'dsa','testing.bounds':'debugging','testing.unit-testing':'debugging','version-control.git':'git','version-control.collaboration':'git'};
            const advancedSuccesses=record?.results.filter(r=>r.competencyId===foundationOwners[id]&&r.difficulty==='advanced'&&r.isCorrect).length||0;
            const deprioritized=advancedSuccesses>=2&&!observed.incorrect.length;
            const score=observed.state==='gap'?0:observed.state==='partial'?1:observed.state==='unassessed'?2:3;
            return {...skill,evidence:observed,sources,lessonActivity,deprioritized,rank:score,relevance:'Career-profile curriculum suggestion; not an employer requirement unless sourced',
                next:observed.state==='gap'?'Target the observed mistake':observed.state==='unassessed'?'Gather evidence with an introductory project or role-specific assessment':observed.state==='strength'?'Deprioritize elementary revision; seek more challenging evidence':'Targeted practice and additional evidence',
                resource};
        }).sort((a,b)=>a.rank-b.rank||b.sources.length-a.sources.length||a.id.localeCompare(b.id));
        const ordered=[],seen=new Set();function visit(r){if(seen.has(r.id))return;seen.add(r.id);r.prerequisites.forEach(id=>{const p=rows.find(x=>x.id===id);if(p)visit(p);});ordered.push(r);}rows.forEach(visit);return ordered;
    }
    function plan(profile,rows){let week=1;return rows.filter(r=>r.evidence.state!=='strength'&&!r.deprioritized).map(r=>{const weeks=Math.max(1,Math.ceil(r.estimateHours/profile.hours)),startWeek=week;week+=weeks;return {...r,startWeek,endWeek:week-1,planningYear:profile.mode==='university'?Math.min(4,profile.year+Math.floor((startWeek-1)/40)):null,
            outsideTarget:startWeek>profile.months*4.35,activityType:r.resource?'Available introductory lesson'+(r.resource.partial?' (partial coverage)':''):'Suggested independent study/project; no SkillBridge lesson yet'};});}
    // Matched pre/post comparison on the fixed v2 diagnostic. Item n of the
    // baseline form is paired with item n of the follow-up form, so only
    // compatible pairs (same versions, linked baseline, later follow-up) count.
    function pairKey(id){return String(id).replace(/^(?:baseline|followup)-/,'');}
    function fixedComparisons(fixed=[]){
        const out=[];
        for(const f of fixed){
            if(!f||f.form!=='followup')continue;
            const b=fixed.find(x=>x&&x.form==='baseline'&&x.id===f.baselineId);
            if(!b||b.assessmentVersion!==f.assessmentVersion||b.questionBankVersion!==f.questionBankVersion||!(Date.parse(f.completedAt)>=Date.parse(b.completedAt))||!Array.isArray(b.results)||!Array.isArray(f.results))continue;
            const after=new Map(f.results.map(r=>[pairKey(r.questionId),r]));
            let missed=0,closed=0,correct=0,regressed=0;const byCompetency={};
            for(const r of b.results){const a=after.get(pairKey(r.questionId));if(!a)continue;
                const c=byCompetency[r.competencyId]||(byCompetency[r.competencyId]={before:0,after:0,items:0});c.items++;if(r.isCorrect)c.before++;if(a.isCorrect)c.after++;
                if(r.isCorrect){correct++;if(!a.isCorrect)regressed++;}else{missed++;if(a.isCorrect)closed++;}}
            const total=b.totalQuestions||16,change=f.score-b.score;
            out.push({baselineId:b.id,followupId:f.id,baselineDate:b.completedAt,followupDate:f.completedAt,baselineScore:b.score,followupScore:f.score,total,change,
                normalizedGain:b.score<total?Math.round(change/(total-b.score)*100)/100:null,
                gapsAtBaseline:missed,gapsClosed:closed,correctAtBaseline:correct,regressed,byCompetency});
        }
        return out.sort((x,y)=>Date.parse(x.followupDate)-Date.parse(y.followupDate));
    }
    function impact({adaptive=[],fixed=[],lessons={},evidence=null}={}){
        const challenges=Object.values(evidence?.lessons||{}).flatMap(l=>Object.values(l.challenges||{}));
        const counts={independent:0,assisted:0,ai:0,revealed:0,unfinished:0,requests:0,responses:0,guided:0};
        for(const c of challenges){const s=c.summary;
            if(s.status==='solution_revealed')counts.revealed++;else if(!s.completed)counts.unfinished++;
            else if(s.status==='solved_with_ai')counts.ai++;else if(s.status==='solved_independently'&&!assistedBeforeSuccess(c.events))counts.independent++;else counts.assisted++;
            counts.requests+=c.events.filter(e=>['tutor_request','tutor_chat_request'].includes(e.kind)).length;
            counts.responses+=c.events.filter(e=>e.kind==='tutor_response'||e.kind==='tutor_chat_response'&&e.source==='ai').length;
            counts.guided+=c.events.filter(e=>e.kind==='tutor_chat_response'&&['guided','reviewed'].includes(e.source)).length;
        }
        for(const lesson of Object.values(evidence?.lessons||{}))for(const usage of Object.values(lesson.tutorUsage||{})){counts.requests+=usage.requests;counts.responses+=usage.responses;}
        return {adaptiveAttempts:adaptive.length,adaptiveResults:adaptive.map(a=>({id:a.id,score:a.score,total:16,date:a.completedAt,bankVersion:a.questionBankVersion})),
            fixedAttempts:fixed.length,fixedComparisons:fixedComparisons(fixed),completedLessons:Object.values(lessons).filter(l=>l.studiedAt&&l.check?.passed).length,counts,
            limitation:'Adaptive raw scores are separate observations, not validated improvement. Fixed baseline/follow-up changes compare matched items for one learner; form equivalence is not yet calibrated and practice effects are possible. No employment or user-population claims.'};
    }
    function exportData({adaptive=[],fixed=[],lessons={},evidence=null}={}){
        return {version:1,exportedAt:new Date().toISOString(),privacy:'Local export; no upload. IDs, timestamps and outcomes may still be identifying. Review/redact before sharing. No raw conversations, code, answers or credentials included.',
            adaptive:adaptive.map(a=>({id:a.id,bankVersion:a.questionBankVersion,completedAt:a.completedAt,results:a.results.map(r=>({questionId:r.questionId,competencyId:r.competencyId,skillTags:r.skillTags,difficulty:r.difficulty,isCorrect:r.isCorrect}))})),
            fixed:fixed.map(a=>({id:a.id,baselineId:a.baselineId,form:a.form,score:a.score,totalQuestions:a.totalQuestions,completedAt:a.completedAt,confidence:a.ratings?{...a.ratings}:null,results:(a.results||[]).map(r=>({pair:pairKey(r.questionId),competencyId:r.competencyId,topicId:r.topicId,isCorrect:r.isCorrect}))})),
            metrics:impact({adaptive,fixed,lessons,evidence})};
    }
    return {key,interests,empty,valid,read,save,search,discover,skillEvidence,gaps,plan,impact,fixedComparisons,exportData};
})();
if(typeof module!=='undefined')module.exports=CareerJourney;
