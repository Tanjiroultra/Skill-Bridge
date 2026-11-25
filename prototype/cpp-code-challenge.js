/* Pure deterministic transitions. Never evaluate configuration or execute code. */
(function(global,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.CppCodeChallenge=api;})(globalThis,function(){
    function initial(){return {selection:{},attempts:0,firstAttemptCorrect:null,finalCorrect:null,hintLevel:0,hintUsage:0,revealed:false,completed:false,status:'not_started',continued:false,timestamp:null,lastIncorrect:null,tutorRequests:0,tutorResponses:0,tutorLog:[],tutorFallbacks:0};}
    function configValid(c){
        if(!c||typeof c.id!=='string'||!Number.isInteger(c.version)||!Array.isArray(c.blanks)||!c.blanks.length||!Array.isArray(c.blocks)||!c.blocks.length)throw Error('Invalid challenge configuration.');
        const blanks=c.blanks.map(b=>b.id),blocks=c.blocks.map(b=>b.id);
        if(new Set(blanks).size!==blanks.length||new Set(blocks).size!==blocks.length||!c.blocks.every(b=>typeof b.code==='string')||!blanks.every(id=>blocks.includes(c.solution?.[id]))||!Number.isInteger(c.revealAfter)||c.revealAfter<1||!['en','bn'].every(lang=>c[lang]?.hints?.length>=2))throw Error('Invalid challenge configuration.');
    }
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    function transition(c,state,action,timestamp){
        configValid(c);
        if(!['en','bn'].includes(action.language)||!Number.isFinite(Date.parse(timestamp)))throw Error('Invalid challenge action.');
        const next={...state,selection:{...state.selection},timestamp};
        const event={kind:action.kind,language:action.language,timestamp,challengeId:c.id,challengeVersion:c.version};
        const available=c.blanks.map(b=>b.id);
        if(action.kind==='tutor_request'){
            if(state.completed||state.attempts<2||!state.lastIncorrect)throw Error('Tutor help is not available.');
            next.tutorRequests++;
            next.tutorLog=[...state.tutorLog,{requestNumber:next.tutorRequests,selections:{...state.lastIncorrect},timestamp,hintId:null}];
            return {state:next,event:{...event,requestNumber:next.tutorRequests,attemptNumber:state.attempts,selections:{...state.lastIncorrect}}};
        }
        if(action.kind==='tutor_response'){
            const request=state.tutorLog.find(r=>r.requestNumber===action.requestNumber);
            if(!request||request.chat||request.hintId||!['copy','alias','order','parameter','target'].includes(action.hintId))throw Error('Invalid tutor evidence.');
            next.tutorResponses++;
            next.tutorLog=state.tutorLog.map(r=>r===request?{...r,hintId:action.hintId,respondedAt:timestamp}:r);
            return {state:next,event:{...event,requestNumber:action.requestNumber,hintId:action.hintId}};
        }
        if(action.kind==='tutor_chat_request'){
            next.tutorRequests++;
            next.tutorLog=[...state.tutorLog,{requestNumber:next.tutorRequests,selections:{...(state.lastIncorrect||state.selection)},timestamp,hintId:null,chat:true}];
            return {state:next,event:{...event,requestNumber:next.tutorRequests,attemptNumber:state.attempts}};
        }
        if(action.kind==='tutor_chat_response'){
            const request=state.tutorLog.find(r=>r.requestNumber===action.requestNumber);
            if(!request?.chat||request.respondedAt||!['ai','reviewed','guided'].includes(action.source))throw Error('Invalid tutor evidence.');
            if(action.source==='ai')next.tutorResponses++;else next.tutorFallbacks++;
            next.tutorLog=state.tutorLog.map(r=>r===request?{...r,respondedAt:timestamp,source:action.source}:r);
            return {state:next,event:{...event,requestNumber:action.requestNumber,source:action.source}};
        }
        if(action.kind==='add'||action.kind==='remove'){
            if(c.type!=='sequence'||state.completed)throw Error('Invalid sequence action.');
            const ordered=available.map(id=>state.selection[id]).filter(Boolean);
            if(action.kind==='add'){
                if(ordered.length>=available.length||ordered.includes(action.blockId)||!c.blocks.some(b=>b.id===action.blockId))throw Error('Invalid sequence block.');
                ordered.push(action.blockId);
            }else{
                if(!Number.isInteger(action.index)||action.index<0||action.index>=ordered.length)throw Error('Invalid sequence position.');
                ordered.splice(action.index,1);
            }
            next.selection=Object.fromEntries(ordered.map((id,index)=>[available[index],id]));
            return {state:next,event:{...event,...(action.kind==='add'?{blockId:action.blockId}:{index:action.index})}};
        }
        if(action.kind==='select'){
            const blank=c.blanks.find(b=>b.id===action.blankId);
            if(c.type==='sequence'||state.completed||!available.includes(action.blankId)||(action.blockId!==null&&(!c.blocks.some(b=>b.id===action.blockId)||(blank.allowedBlocks&&!blank.allowedBlocks.includes(action.blockId)))))throw Error('Invalid code-block selection.');
            if(action.blockId===null)delete next.selection[action.blankId];else next.selection[action.blankId]=action.blockId;
            return {state:next,event:{...event,blankId:action.blankId,blockId:action.blockId}};
        }
        if(action.kind==='attempt'){
            if(state.completed||!available.every(id=>Object.hasOwn(state.selection,id)))throw Error('Select a code block before checking.');
            const correct=available.every(id=>state.selection[id]===c.solution[id]);
            next.attempts++;next.firstAttemptCorrect??=correct;next.finalCorrect=correct;
            if(correct){next.completed=true;next.status=state.tutorResponses>0?'solved_with_ai':state.attempts===0&&state.hintUsage===0&&!state.revealed&&!state.tutorFallbacks?'solved_independently':'solved_with_assistance';}
            else {next.status='in_progress';next.lastIncorrect={...state.selection};const level=Math.max(state.hintLevel,Math.min(next.attempts,2));if(level>state.hintLevel)next.hintUsage+=level-state.hintLevel;next.hintLevel=level;}
            return {state:next,event:{...event,selections:{...state.selection},correct,attemptNumber:next.attempts,hintUsageBefore:state.hintUsage,hintLevelShown:next.hintLevel}};
        }
        if(action.kind==='hint'){
            if(!state.attempts||state.completed||state.hintLevel>=c.en.hints.length)throw Error('Guidance is not available yet.');
            next.hintLevel++;next.hintUsage++;return {state:next,event:{...event,level:next.hintLevel}};
        }
        if(action.kind==='reveal'){
            if(state.completed||state.attempts<c.revealAfter)throw Error('Try the challenge again before revealing the solution.');
            next.revealed=true;next.completed=true;next.status='solution_revealed';next.selection={...c.solution};return {state:next,event};
        }
        if(action.kind==='continue'){
            if(!state.completed||state.continued)throw Error('Complete the challenge before continuing.');next.continued=true;return {state:next,event};
        }
        throw Error('Unknown challenge action.');
    }
    function replay(c,events){
        if(!Array.isArray(events))throw Error('Invalid challenge history.');
        let state=initial();for(const event of events){if(!event||typeof event!=='object')throw Error('Invalid challenge event.');const result=transition(c,state,event,event.timestamp);if(!same(result.event,event))throw Error('Invalid challenge evidence.');state=result.state;}return state;
    }
    function next(c,events,action){const state=replay(c,events);return [...events,transition(c,state,action,new Date().toISOString()).event];}
    return {initial,replay,next};
});
