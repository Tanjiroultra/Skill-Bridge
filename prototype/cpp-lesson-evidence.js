/* Separate, versioned educational evidence; existing lesson progress is untouched. */
(function(global,factory){
    const common=typeof module!=='undefined'&&module.exports;
    const api=factory(common?require('./careers/cpp-bilingual-lessons.js'):CPP_BILINGUAL_LESSONS,common?require('./careers/cpp-code-challenges.js'):CPP_CODE_CHALLENGES,common?require('./cpp-code-challenge.js'):CppCodeChallenge,common?require('./careers/cpp-lesson-activities.js'):CPP_LESSON_ACTIVITIES);
    if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.CppLessonEvidence=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(packs,challenges,engine,activities){
    const key='skillbridge.cpp.lessonEvidence.v1',languageKey='skillbridge.cpp.lessonLanguage.v1';
    const languages=['en','bn'];
    function pack(id){if(!Object.hasOwn(packs,id))throw Error('Unknown interactive lesson.');return packs[id];}
    function summary(events){
        return {opened:events.some(e=>e.kind==='explanation'),think:events.filter(e=>e.phase==='think'&&e.kind==='attempt'),check:events.filter(e=>e.phase==='check'&&e.kind==='attempt'),hints:events.filter(e=>e.kind==='hint'),reveals:events.filter(e=>e.kind==='reveal')};
    }
    function eventFor(id,events,action,timestamp){
        const p=pack(id),state=summary(events);
        if(!languages.includes(action.language)||!['think','check'].includes(action.phase)||!Number.isFinite(Date.parse(timestamp)))throw Error('Invalid learning evidence.');
        const question=p.questions[action.phase];
        const attempts=state[action.phase],hints=state.hints.filter(h=>h.phase===action.phase);
        const base={kind:action.kind,phase:action.phase,language:action.language,timestamp};
        if(action.kind==='explanation'){
            if(action.phase!=='think'||!state.think.length)throw Error('Attempt the opening question before opening the explanation.');
            return base;
        }
        if(action.kind==='hint'||action.kind==='reveal'){
            if(!attempts.length)throw Error('Attempt this question before requesting a hint.');
            return {...base,questionId:question.id};
        }
        if(action.kind!=='attempt'||!Number.isInteger(action.answerIndex)||action.answerIndex<0||action.answerIndex>=p.en[action.phase].options.length)throw Error('Choose an answer first.');
        if(action.phase==='check'&&!state.opened)throw Error('Open the lesson before the new understanding check.');
        return {...base,questionId:question.id,answerIndex:action.answerIndex,correct:action.answerIndex===question.answer,attemptNumber:attempts.length+1,hintCount:hints.length,answerRevealed:state.reveals.some(e=>e.phase===action.phase)||attempts.some(e=>e.correct)||(action.phase==='think'&&state.opened)};
    }
    function validateEvents(id,events){
        if(!Array.isArray(events))throw Error('Invalid saved learning evidence.');
        const verified=[];
        for(const event of events){
            if(!event||typeof event!=='object')throw Error('Invalid saved learning evidence.');
            const expected=eventFor(id,verified,event,event.timestamp);
            if(Object.keys(expected).length!==Object.keys(event).length||Object.keys(expected).some(k=>expected[k]!==event[k]))throw Error('Invalid saved learning evidence.');
            verified.push(event);
        }
        return events;
    }
    function read(storage=localStorage){
        const raw=storage.getItem(key);if(raw===null)return {version:1,lessons:{}};
        const data=JSON.parse(raw);
        if(!data||data.version!==1||!data.lessons||typeof data.lessons!=='object'||Array.isArray(data.lessons))throw Error('Invalid saved learning evidence.');
        for(const [id,record] of Object.entries(data.lessons)){
            if(!record||record.contentVersion!==pack(id).version)throw Error('Incompatible learning evidence.');
            validateEvents(id,record.events);
            if(record.tutorUsage!==undefined){
                if(!record.tutorUsage||typeof record.tutorUsage!=='object'||Array.isArray(record.tutorUsage))throw Error('Invalid tutoring evidence.');
                for(const [activityId,usage] of Object.entries(record.tutorUsage)){
                    if(!activities[id].activities.some(a=>a.id===activityId)||!usage||!Number.isSafeInteger(usage.requests)||usage.requests<0||!Number.isSafeInteger(usage.responses)||usage.responses<0||usage.responses>usage.requests||!Number.isFinite(Date.parse(usage.updatedAt)))throw Error('Invalid tutoring evidence.');
                }
            }
            if(record.player!==undefined){
                const ids=activities[id]?.activities.map(a=>a.id)||[];
                if(!record.player||record.player.version!==1||!ids.includes(record.player.current)||!Array.isArray(record.player.completed)||record.player.completed.some(x=>!ids.includes(x))||new Set(record.player.completed).size!==record.player.completed.length||!Number.isFinite(Date.parse(record.player.updatedAt)))throw Error('Invalid activity progress.');
            }
            if(record.challenges!==undefined){
                if(!record.challenges||typeof record.challenges!=='object'||Array.isArray(record.challenges))throw Error('Invalid challenge evidence.');
                for(const [challengeId,saved] of Object.entries(record.challenges)){
                    const config=challenges[challengeId];
                    if(!Object.hasOwn(challenges,challengeId)||config.lessonId!==id||!saved||saved.challengeVersion!==config.version)throw Error('Incompatible challenge evidence.');
                    if((saved.lessonId!==undefined&&saved.lessonId!==id)||(saved.challengeId!==undefined&&saved.challengeId!==challengeId)||(saved.type!==undefined&&saved.type!==(config.type||'single')))throw Error('Invalid challenge metadata.');
                    const state=engine.replay(config,saved.events);
                    if(JSON.stringify(saved.summary)!==JSON.stringify(challengeSummary(state)))throw Error('Invalid challenge summary.');
                }
            }
        }
        return data;
    }
    function next(id,events,action){validateEvents(id,events);return [...events,eventFor(id,events,action,new Date().toISOString())];}
    function append(id,action,storage=localStorage,pendingEvents=[]){
        const data=read(storage),stored=data.lessons[id]?.events||[];
        validateEvents(id,pendingEvents);
        const prefix=(short,long)=>short.every((event,index)=>JSON.stringify(event)===JSON.stringify(long[index]));
        if(!prefix(stored,pendingEvents)&&!prefix(pendingEvents,stored))throw Error('Learning evidence changed in another tab. Existing records were kept.');
        const events=next(id,stored.length>=pendingEvents.length?stored:pendingEvents,action);
        data.lessons[id]={...data.lessons[id],contentVersion:pack(id).version,events};
        storage.setItem(key,JSON.stringify(data));return events;
    }
    function language(storage=localStorage){try{const value=storage.getItem(languageKey);return languages.includes(value)?value:'en';}catch{return 'en';}}
    function setLanguage(value,storage=localStorage){if(!languages.includes(value))throw Error('Unknown lesson language.');storage.setItem(languageKey,value);}
    function challengeSummary(state){
        const {firstAttemptCorrect,attempts,hintUsage,revealed,finalCorrect,completed,status,timestamp,continued}=state;
        const result={firstAttemptCorrect,attempts,hintUsage,revealed,finalCorrect,completed,status,timestamp,continued};
        // Optional extension: keep older v1 summaries byte-for-byte compatible.
        if(state.tutorRequests)result.tutor={requested:true,requests:state.tutorRequests,successfulResponses:state.tutorResponses,assistanceTimes:state.tutorLog.filter(r=>r.hintId||r.source==='ai').map(r=>r.respondedAt),subsequentlyCorrect:status==='solved_with_ai'};
        return result;
    }
    function appendChallenge(id,challengeId,action,storage=localStorage,pendingEvents=[]){
        const data=read(storage),config=challenges[challengeId],record=data.lessons[id];
        if(!Object.hasOwn(challenges,challengeId)||config.lessonId!==id||!record||!summary(record.events).opened)throw Error('Open the lesson before its challenge.');
        const stored=record.challenges?.[challengeId]?.events||[];
        engine.replay(config,pendingEvents);
        const prefix=(short,long)=>short.every((event,index)=>JSON.stringify(event)===JSON.stringify(long[index]));
        if(!prefix(stored,pendingEvents)&&!prefix(pendingEvents,stored))throw Error('Challenge changed in another tab. Existing evidence was kept.');
        const events=engine.next(config,stored.length>=pendingEvents.length?stored:pendingEvents,action);
        record.challenges={...record.challenges,[challengeId]:{lessonId:id,challengeId,type:config.type||'single',challengeVersion:config.version,events,summary:challengeSummary(engine.replay(config,events))}};
        storage.setItem(key,JSON.stringify(data));return events;
    }
    function savePlayer(id,current,completed,storage=localStorage){
        const data=read(storage);pack(id);
        const record=data.lessons[id]||{contentVersion:pack(id).version,events:[]};
        // Add known metadata to older challenge records; never rewrite their events or results.
        for(const [challengeId,saved] of Object.entries(record.challenges||{})){
            saved.lessonId??=id;saved.challengeId??=challengeId;saved.type??=challenges[challengeId].type||'single';
        }
        record.player={version:1,current,completed:[...new Set([...(record.player?.completed||[]),...completed])],updatedAt:new Date().toISOString()};
        data.lessons[id]=record;
        // Reuse the read validator against the prospective record before writing.
        read({getItem:()=>JSON.stringify(data)});storage.setItem(key,JSON.stringify(data));return record.player;
    }
    function recordTutor(id,activityId,kind,storage=localStorage){
        if(!['request','response'].includes(kind)||!activities[id]?.activities.some(a=>a.id===activityId))throw Error('Invalid tutor activity.');
        const data=read(storage),record=data.lessons[id]||{contentVersion:pack(id).version,events:[]};
        const usage=record.tutorUsage?.[activityId]||{requests:0,responses:0};
        if(kind==='response'&&usage.responses>=usage.requests)throw Error('Tutor request is missing.');
        record.tutorUsage={...record.tutorUsage,[activityId]:{requests:usage.requests+Number(kind==='request'),responses:usage.responses+Number(kind==='response'),updatedAt:new Date().toISOString()}};
        data.lessons[id]=record;storage.setItem(key,JSON.stringify(data));
    }
    return {key,languageKey,read,next,append,summary,language,setLanguage,appendChallenge,challengeSummary,savePlayer,recordTutor};
});
