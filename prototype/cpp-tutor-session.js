/* Tab-scoped conversation memory, separate from permanent learning evidence. */
(function(g,f){const api=f();if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.CppTutorSession=api;})(globalThis,function(){
    const key='skillbridge.cpp.tutorConversations.v1';
    const defaults={inputChars:3000,historyMessages:16,historyChars:16000,outputChars:16000,timeoutMs:20000};
    function history(messages,policy=defaults){
        const result=messages.map(m=>({role:m.role,content:m.content}));
        if(result.length%2)result.pop();
        while(result.length>policy.historyMessages||result.reduce((n,m)=>n+m.content.length,0)>policy.historyChars){
            if(result.length>2)result.splice(0,2);
            else{const per=Math.floor(policy.historyChars/2);result.forEach(m=>m.content=m.content.slice(0,per));break;}
        }
        return result;
    }
    function create(storage){
        let root={version:1,activities:{}},blocked=false;
        try{
            const raw=storage.getItem(key);if(raw!==null){
                if(raw.length>1000000)throw Error();root=JSON.parse(raw);
                if(root?.version!==1||!root.activities||typeof root.activities!=='object'||Array.isArray(root.activities))throw Error();
                for(const [id,s] of Object.entries(root.activities)){
                    if(!/^cpp_basics:(think|concept-[123]|example-[123]|challenge-[123]|comparison|knowledge|summary)$/.test(id)||!s||!Array.isArray(s.messages)||s.messages.length>33||typeof s.draft!=='string'||s.draft.length>6000||typeof s.open!=='boolean')throw Error();
                    s.messages.forEach((m,i)=>{if(!m||m.role!==(i%2?'assistant':'user')||typeof m.content!=='string'||!m.content.trim()||m.content.length>16000)throw Error();});
                }
            }
        }catch{root={version:1,activities:{}};blocked=true;}
        const save=()=>{if(blocked)return false;try{storage.setItem(key,JSON.stringify({version:1,activities:Object.fromEntries(Object.entries(root.activities).map(([id,s])=>[id,{messages:s.messages,draft:s.draft,open:s.open}]))}));return true;}catch{return false;}};
        function get(lessonId,activityId){
            const id=lessonId+':'+activityId;
            if(!/^cpp_basics:(think|concept-[123]|example-[123]|challenge-[123]|comparison|knowledge|summary)$/.test(id))throw Error('Unknown tutor activity.');
            const s=root.activities[id]??={messages:[],draft:'',open:false};
            if(s.messages.length%2&&!s.busy)s.error??='resume';
            s.save=()=>{s.unsaved=!save();};return s;
        }
        function trim(session,policy=defaults){
            while(session.messages.length>2&&(session.messages.length>policy.historyMessages||session.messages.reduce((n,m)=>n+m.content.length,0)>policy.historyChars))session.messages.splice(0,2);
        }
        return {get,trim,blocked};
    }
    return {key,defaults,history,create};
});
