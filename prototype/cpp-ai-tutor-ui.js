/* Small activity-scoped conversation panel. Never grades or executes code. */
const CppAiTutorUI={
    policy:{...CppTutorSession.defaults},configPromise:null,
    configure(){
        return this.configPromise??=fetch('/api/cpp/tutor/config',{signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r.json():null).then(p=>{
            if(p&&Number.isInteger(p.inputChars)&&p.inputChars>=100&&p.inputChars<=6000&&Number.isInteger(p.historyMessages)&&p.historyMessages>=2&&p.historyMessages<=32&&Number.isInteger(p.historyChars)&&p.historyChars>=2000&&p.historyChars<=32000&&p.outputChars===16000&&Number.isInteger(p.timeoutMs)&&p.timeoutMs>=1000&&p.timeoutMs<=60000)this.policy=p;
        }).catch(()=>{});
    },
    mount({lessonId,activity,parent,language,getLanguage=()=>language,session,conversations,interaction,onRequest,onResponse}){
        const catalog=CppTutorCatalog,t=catalog.chatUi[language],host=document.createElement('section');host.className='tutor-chat';host.dataset.tutorPanel='true';host.lang=language;parent.appendChild(host);
        const el=(tag,text,target=host,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;target.appendChild(n);return n;};
        const button=(text,action,target,callback)=>{const n=el('button',text,target,'button button-secondary');n.type='button';n.dataset.tutorAction=action;n.addEventListener('click',callback);return n;};
        const repaint=()=>session.redraw?.();
        const focus=selector=>{if(host.isConnected)host.querySelector(selector)?.focus({preventScroll:true});};
        const updatePolicy=()=>{if(host.isConnected){const input=host.querySelector('[data-tutor-input]');if(input){input.maxLength=CppAiTutorUI.policy.inputChars;host.querySelector('label').textContent=t.question+' ('+input.maxLength+')';}}};
        function render(){
            host.replaceChildren();host.setAttribute('aria-label',t.title);
            const open=button(t.ask,'open',host,()=>{session.open=true;session.save();render();focus('[data-tutor-input]');CppAiTutorUI.configure().then(updatePolicy);});open.dataset.tutorAsk='true';open.setAttribute('aria-expanded',String(session.open));
            if(!session.open)return;
            const panel=el('div',undefined,host,'interactive-hint');
            el('h3',t.title,panel);el('p',t.intro,panel,'muted');
            const close=button(t.close,'close',panel,()=>{session.open=false;session.save();render();focus('[data-tutor-action="open"]');});close.setAttribute('aria-label',t.close);
            const clear=button(t.clear,'clear',panel,()=>{session.messages=[];session.draft='';session.error=null;session.fallback=false;session.save();render();focus('[data-tutor-input]');});clear.disabled=!!session.busy;
            const suggestions=el('div',undefined,panel,'challenge-controls');
            for(const [label,value] of [[t.explain,t.suggestExplain],[t.code,t.suggestCode],...(activity.type==='challenge'?[[t.mistake,t.suggestMistake]]:[])]){
                const b=button(label,'suggest',suggestions,()=>{session.draft=value;session.save();const input=host.querySelector('[data-tutor-input]');input.value=value;resize(input);input.focus();});b.disabled=!!session.busy;
            }
            const transcript=el('div',undefined,panel,'tutor-transcript');transcript.setAttribute('role','log');transcript.setAttribute('aria-label',t.title);
            for(const m of session.messages){const row=el('article',undefined,transcript);el('strong',m.role==='user'?t.student:t.tutor,row);const message=el('div',undefined,row,'tutor-message');if(m.role==='assistant')CppTutorMarkdown.render(m.content,message);else message.textContent=m.content;}
            const status=el('p',session.busy?t.loading:session.error?t[session.error]:'',panel);status.dataset.tutorStatus='true';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
            if(session.error&&session.fallback){
                const hint=catalog.hints[activity.type==='challenge'&&activity.id==='challenge-2'?'order':activity.id==='challenge-3'?'parameter':'alias'][language];
                el('h4',t.fallback,panel);el('p',hint.explanation,panel);const pre=el('pre',undefined,panel);el('code',hint.example,pre);el('p',hint.next,panel);
            }
            const form=el('form',undefined,panel);const label=el('label',t.question+' ('+CppAiTutorUI.policy.inputChars+')',form);const input=el('textarea',undefined,form);input.id='tutor-question-'+activity.id;label.htmlFor=input.id;input.dataset.tutorInput='true';input.rows=1;input.maxLength=CppAiTutorUI.policy.inputChars;input.placeholder=t.placeholder;input.value=session.draft;
            input.addEventListener('input',()=>{session.draft=input.value;resize(input);session.save();});resize(input);requestAnimationFrame(()=>{if(input.isConnected)resize(input);});
            const send=el('button',session.busy?t.loading:t.send,form,'button button-primary');send.type='submit';send.dataset.tutorSend='true';send.disabled=!!session.busy;send.setAttribute('aria-busy',String(!!session.busy));
            if(session.messages.length%2&&!session.busy)button(t.retry,'retry',panel,()=>submit(true));
            form.addEventListener('submit',e=>{e.preventDefault();submit(false);});
            if(session.unsaved||session.evidenceUnsaved)el('p',t.unsaved,panel,'muted');el('p',t.privacy,panel,'muted');
        }
        async function submit(retry){
            if(session.busy)return;
            await CppAiTutorUI.configure();if(session.busy)return;
            const policy=CppAiTutorUI.policy;
            const question=retry?session.messages.at(-1)?.content:session.draft.trim();
            if(!question||question.length>policy.inputChars){session.error='invalid';render();return;}
            const history=CppTutorSession.history(session.messages,policy);
            const body={version:2,lessonId,activityId:activity.id,language:getLanguage(),question,history,interaction:interaction()};
            if(!retry){if(session.messages.length%2)session.messages.pop();session.messages.push({role:'user',content:question});session.draft='';}
            session.busy=true;session.error=null;session.fallback=false;const ticket=onRequest();session.save();const hadFocus=host.contains(document.activeElement);repaint();if(hadFocus)focus('[data-tutor-status]');
            try{
                const response=await fetch('/api/cpp/tutor',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(policy.timeoutMs+5000),body:JSON.stringify(body)});const data=await response.json();
                if(!response.ok){session.error=response.status===429||(response.status===503&&typeof data.error==='string'&&data.error.includes('budget'))?'limited':'error';throw Error('Tutor unavailable.');}
                const guided=data.help?.source==='guided';
                if(!data.help||Object.keys(data.help).sort().join(',')!==(guided?'reply,source':'reply')||typeof data.help.reply!=='string'||!data.help.reply.trim()||data.help.reply.length>policy.outputChars)throw Error('Invalid reply.');
                const content=guided?'**'+catalog.chatUi[body.language].guided+'**\n\n'+data.help.reply:data.help.reply;
                session.messages.push({role:'assistant',content});conversations.trim(session,policy);onResponse(ticket,guided?'guided':'ai');
            }catch{
                session.error??='error';session.fallback=true;onResponse(ticket,'reviewed');
            }finally{
                const keepFocus=host.isConnected&&document.activeElement===host.querySelector('[data-tutor-status]');session.busy=false;session.save();repaint();if(keepFocus)focus('[data-tutor-status]');
            }
        }
        function resize(input){input.style.height='auto';input.style.height=Math.max(44,input.scrollHeight+input.offsetHeight-input.clientHeight)+'px';}
        session.redraw=()=>{if(host.isConnected)render();};
        if(session.open)CppAiTutorUI.configure().then(updatePolicy);
        render();
    }
};
