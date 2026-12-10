const CppAdaptive = (() => {
    const bank=typeof module!=='undefined'?require('./careers/cpp-adaptive-bank.js'):CPP_ADAPTIVE_BANK;
    const catalog=typeof module!=='undefined'?require('./careers/cpp-curriculum.js'):CPP_CURRICULUM;
    const skills=catalog.competencies.map(c=>c.id);
    const tiers=['beginner','intermediate','advanced'];
    const policy=Object.freeze({version:'step-1.0',questionsPerCompetency:4,start:Object.freeze([0,0,1,2]),correctStep:1,incorrectStep:-1});
    const key='skillbridge.cpp.adaptiveAssessments.v3',draftKey='skillbridge.cpp.adaptiveDraft.v3';
    const confidence=['Not tried yet','Learning the basics','Can do with help','Can show my work'];
    // Presentation only: stable rotation removes the authored first/second-option bias.
    // Stored answers retain canonical indices, so all existing evidence remains valid.
    function optionOrder(question,attemptId){let hash=0;for(const char of attemptId+question.id)hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;const n=question.en.options.length;return Array.from({length:n},(_,i)=>(i+hash%n)%n);}
    const ratingsValid=r=>r&&Object.keys(r).length===skills.length&&skills.every(s=>Number.isInteger(r[s])&&r[s]>=0&&r[s]<=3);
    const timeValid=t=>typeof t==='string'&&Number.isFinite(Date.parse(t));
    const fail=()=>{throw Error('Invalid adaptive assessment data. Existing records were kept.');};
    function create(ratings,id=globalThis.crypto.randomUUID(),now=new Date().toISOString()) {
        if(!ratingsValid(ratings)||typeof id!=='string'||!id.length||id.length>100||!timeValid(now))return fail();
        return {assessmentVersion:3,questionBankVersion:bank.version,policyVersion:policy.version,careerId:'cpp',form:'adaptive',id,
            ratings:{...ratings},startedAt:now,status:'in-progress',results:[]};
    }
    // Pure deterministic selection: fewest repeated skill tags first, then immutable ID.
    function next(state,pool=bank.items) {
        if(state.results.length>=16)return null;
        const competencyId=skills[Math.floor(state.results.length/policy.questionsPerCompetency)];
        const previous=state.results.filter(r=>r.competencyId===competencyId);
        const level=previous.length?previous.at(-1).nextTier:policy.start[state.ratings[competencyId]];
        const used=new Set(state.results.map(r=>r.questionId));
        const seenTags=previous.flatMap(r=>r.skillTags);
        const choices=pool.filter(q=>q.status==='prototype-curated'&&q.competencyId===competencyId&&q.difficulty===tiers[level]&&!used.has(q.id));
        choices.sort((a,b)=>a.skillTags.filter(t=>seenTags.includes(t)).length-b.skillTags.filter(t=>seenTags.includes(t)).length||a.id.localeCompare(b.id));
        if(!choices.length)throw Error('No unused question is available for this tier. Your saved attempt was kept.');
        return choices[0];
    }
    function apply(state,answerIndex,now) {
        const q=next(state);
        if(!q||!Number.isInteger(answerIndex)||answerIndex<0||answerIndex>=q.en.options.length||!timeValid(now)||Date.parse(now)<Date.parse(state.results.at(-1)?.answeredAt||state.startedAt))return fail();
        const isCorrect=answerIndex===q.correctIndex,tier=tiers.indexOf(q.difficulty);
        const result={questionId:q.id,questionVersion:q.version,competencyId:q.competencyId,topicId:q.topicId,skillTags:[...q.skillTags],difficulty:q.difficulty,
            answerIndex,isCorrect,answeredAt:now,nextTier:Math.max(0,Math.min(2,tier+(isCorrect?policy.correctStep:policy.incorrectStep)))};
        const results=[...state.results,result];
        const out={...state,results,status:results.length===16?'completed':'in-progress'};
        if(results.length===16){out.completedAt=now;out.score=results.filter(r=>r.isCorrect).length;out.totalQuestions=16;}
        return out;
    }
    function valid(state,completed=false) {
        try{
            if(!state||state.assessmentVersion!==3||state.questionBankVersion!==bank.version||state.policyVersion!==policy.version||state.careerId!=='cpp'||state.form!=='adaptive'||!Array.isArray(state.results)||state.results.length>16)return false;
            let replay=create(state.ratings,state.id,state.startedAt);
            for(const r of state.results){replay=apply(replay,r.answerIndex,r.answeredAt);if(JSON.stringify(replay.results.at(-1))!==JSON.stringify(r))return false;}
            if(completed&&replay.status!=='completed')return false;
            return state.status===replay.status&&state.completedAt===replay.completedAt&&state.score===replay.score&&state.totalQuestions===replay.totalQuestions;
        }catch{return false;}
    }
    function answer(state,index,now=new Date().toISOString()){if(!valid(state)||state.status==='completed')return fail();return apply(state,index,now);}
    function evidence(record) {
        if(!valid(record,true))return fail();
        return {score:record.score,total:16,competencies:skills.map(id=>{
            const results=record.results.filter(r=>r.competencyId===id);
            const byTier=Object.fromEntries(tiers.map(t=>[t,{attempted:results.filter(r=>r.difficulty===t).length,correct:results.filter(r=>r.difficulty===t&&r.isCorrect).length}]));
            const highest=tiers.filter(t=>byTier[t].correct).at(-1)||null;
            // Multiple advanced successes justify advanced practice, not a mastery label.
            const level=byTier.advanced.correct>=2?'advanced':byTier.intermediate.correct>=2||byTier.advanced.correct>=1?'intermediate':byTier.beginner.correct>=2?'intermediate':'beginner';
            return {id,correct:results.filter(r=>r.isCorrect).length,total:4,byTier,highestSuccessfulTier:highest,recommendedLevel:level,
                strengths:results.filter(r=>r.isCorrect).flatMap(r=>r.skillTags),gaps:results.filter(r=>!r.isCorrect).map(r=>({tag:r.skillTags[0],difficulty:r.difficulty,topicId:r.topicId})),
                confidence:record.ratings[id],uncertainty:'Four items are limited evidence. Unseen skills remain unassessed; no mastery or job-readiness claim.'};
        })};
    }
    function recommendations(record) {
        const e=evidence(record),all=[...catalog.topics,...catalog.futureTopics];
        const relevant=new Set(catalog.topics.map(t=>t.id));
        record.results.forEach(r=>relevant.add(r.topicId));
        const rows=all.filter(t=>relevant.has(t.id)).map(topic=>{
            // Topic ownership comes from curriculum, not another competency's incidental use.
            const competencyId=topic.competencyId||catalog.topics.find(t=>t.subjectId===topic.subjectId)?.competencyId;
            const c=e.competencies.find(c=>c.id===competencyId);
            const observed=record.results.filter(r=>r.topicId===topic.id&&r.competencyId===competencyId);
            const misses=observed.filter(r=>!r.isCorrect),correct=observed.filter(r=>r.isCorrect).length;
            const introductoryGap=misses.some(r=>r.difficulty==='beginner');
            const advancedEvidence=c.byTier.advanced.correct>=2;
            const status=misses.length?'recommended':advancedEvidence&&topic.lessonId?'deprioritized':observed.length?'optional':advancedEvidence?'deprioritized':'unassessed';
            let reason=observed.length?`${correct}/${observed.length} observed answers correct (${observed.map(r=>r.difficulty).join(', ')}). `:'This topic was not directly assessed. ';
            reason+=misses.length?(introductoryGap?'Review introductory concepts. ':'Target the observed gap; an advanced mistake does not imply weak basics. '):advancedEvidence?'Multiple advanced successes suggest deprioritizing introductory revision; this topic is not certified. ':'Optional revision or further assessment. ';
            if(misses.length&&c.confidence===3)reason+='You reported high confidence; these particular answers suggest a useful area to check. ';
            reason+='Four questions per competency cannot establish mastery.';
            return {...topic,correct,total:observed.length,confidence:c.confidence,status,priority:status==='recommended',recommendedLevel:c.recommendedLevel,reason,
                rank:misses.length?(introductoryGap?0:1):status==='unassessed'?3:4};
        }).sort((a,b)=>a.rank-b.rank||a.confidence-b.confidence||a.id.localeCompare(b.id));
        const ordered=[],seen=new Set();
        function visit(t){if(!t||seen.has(t.id))return;seen.add(t.id);t.prerequisites.forEach(id=>visit(rows.find(r=>r.id===id)));ordered.push(t);}
        rows.forEach(visit);return ordered;
    }
    function read(storage=localStorage){const raw=storage.getItem(key);if(raw===null)return [];const data=JSON.parse(raw);if(!Array.isArray(data)||!data.every(r=>valid(r,true))||new Set(data.map(r=>r.id)).size!==data.length)return fail();return data;}
    function append(record,storage=localStorage){const history=read(storage);if(!valid(record,true)||history.some(r=>r.id===record.id))return fail();storage.setItem(key,JSON.stringify([...history,record]));}
    function saveDraft(record,storage=localStorage){
        if(!valid(record))return fail();
        const previous=readDraft(storage);
        if(previous){
            if(previous.id!==record.id){if(previous.status!=='completed'||record.results.length!==0)return fail();}
            else if(JSON.stringify(previous)!==JSON.stringify(record)){
                if(previous.status==='completed'||record.startedAt!==previous.startedAt||JSON.stringify(record.ratings)!==JSON.stringify(previous.ratings)||record.results.length!==previous.results.length+1||JSON.stringify(record.results.slice(0,-1))!==JSON.stringify(previous.results))return fail();
            }
        }
        storage.setItem(draftKey,JSON.stringify(record));
    }
    function readDraft(storage=localStorage){const raw=storage.getItem(draftKey);if(raw===null)return null;const state=JSON.parse(raw);if(!valid(state))return fail();return state;}
    function latest(storage=localStorage){return read(storage).at(-1)||null;}
    return {bank,catalog,skills,tiers,policy,key,draftKey,confidence,optionOrder,create,next,answer,valid,evidence,recommendations,read,append,saveDraft,readDraft,latest};
})();
if(typeof module!=='undefined')module.exports=CppAdaptive;
