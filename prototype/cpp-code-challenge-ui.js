/* Reusable, DOM-safe code-block component. Every answer is an ID selection. */
const CppCodeChallengeUI = {
    mount({config,parent,language,session,onContinue,onChange=()=>{}}){
        const engine=CppCodeChallenge,store=CppLessonEvidence;
        if(!session.events){try{session.events=store.read().lessons[config.lessonId]?.challenges?.[config.id]?.events||[];}catch{session.events=[];session.unsaved=true;}}
        let activeBlank=config.blanks[0].id;
        const root=document.createElement('section');root.className='code-challenge';root.dataset.challengeId=config.id;root.lang=language;parent.appendChild(root);
        function el(tag,text,target,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;target?.appendChild(node);return node;}
        function commit(action){
            action={...action,language};
            try{session.events=store.appendChallenge(config.lessonId,config.id,action,localStorage,session.events);session.unsaved=false;}
            catch{session.events=engine.next(config,session.events,action);session.unsaved=true;}
            onChange(engine.replay(config,session.events));
        }
        function focus(selector){const node=root.querySelector(selector);node?.setAttribute('tabindex','-1');node?.focus({preventScroll:true});}
        function button(label,id,target,handler,disabled=false){const b=el('button',label,target,'button button-secondary');b.type='button';b.dataset.challengeAction=id;b.disabled=disabled;b.addEventListener('click',handler);return b;}
        function render(){
            root.replaceChildren();const t=config[language],state=engine.replay(config,session.events);
            el('h3',t.title,root);el('p',t.instructions,root);
            const bench=el('div',undefined,root,'challenge-workbench'),programPanel=el('div',undefined,bench);
            const pre=el('pre',undefined,programPanel,'challenge-program'),code=el('code',undefined,pre);
            config.program.forEach(part=>{
                if(part.code!==undefined){el('span',part.code,code);return;}
                const selected=config.blocks.find(b=>b.id===state.selection[part.blankId]);
                const blank=button(selected?.code||'['+t.blank+']','blank',code,()=>{activeBlank=part.blankId;render();root.querySelector('[data-block-id]')?.focus();});
                blank.dataset.blankId=part.blankId;blank.className='challenge-blank';blank.setAttribute('aria-label',(t.blankNames?.[part.blankId]||t.blank)+(selected?': '+selected.code:''));blank.setAttribute('aria-pressed',String(activeBlank===part.blankId));
                blank.disabled=state.completed||config.type==='sequence';
            });
            if(config.type==='sequence'){
                const ordered=el('ol',undefined,programPanel,'challenge-sequence');
                config.blanks.forEach((blank,index)=>{const selected=config.blocks.find(b=>b.id===state.selection[blank.id]);if(!selected)return;const row=el('li',undefined,ordered);el('code',selected.code,row);button(t.remove,'remove',row,()=>{commit({kind:'remove',index});render();focus('[data-challenge-feedback]');},state.completed).dataset.sequenceIndex=String(index);});
            }
            el('p',t.output+': '+config.expectedOutput,programPanel,'muted');
            const field=el('fieldset',undefined,bench);el('legend',t.choose,field);
            const options=el('div',undefined,field,'challenge-blocks');
            config.blocks.forEach(block=>{
                const blank=config.blanks.find(b=>b.id===activeBlank);
                if(config.type!=='sequence'&&blank.allowedBlocks&&!blank.allowedBlocks.includes(block.id))return;
                const selected=config.type==='sequence'?Object.values(state.selection).includes(block.id):state.selection[activeBlank]===block.id;
                const b=button('',block.id,options,()=>{commit(config.type==='sequence'?{kind:'add',blockId:block.id}:{kind:'select',blankId:activeBlank,blockId:block.id});render();root.querySelector('[data-block-id="'+block.id+'"]')?.focus();},state.completed||(config.type==='sequence'&&selected));
                b.dataset.blockId=block.id;b.className='challenge-block';b.setAttribute('aria-pressed',String(selected));el('code',block.code,b);
                if(selected)el('span',t.selected,b,'block-selection-label');
            });
            const controls=el('div',undefined,root,'challenge-controls');
            button(t.clear,'clear',controls,()=>{commit(config.type==='sequence'?{kind:'remove',index:Object.keys(state.selection).length-1}:{kind:'select',blankId:activeBlank,blockId:null});render();root.querySelector('[data-block-id]')?.focus();},state.completed||(config.type==='sequence'?!Object.keys(state.selection).length:!state.selection[activeBlank]));
            const check=button(t.check,'check',controls,()=>{commit({kind:'attempt'});render();focus('[data-challenge-feedback]');},state.completed||!config.blanks.every(b=>state.selection[b.id]));check.className='button button-primary';
            button(t.hint,'hint',controls,()=>{commit({kind:'hint'});render();focus('[data-challenge-guidance]');},!state.attempts||state.completed||state.hintLevel>=t.hints.length);
            button(t.reveal,'reveal',controls,()=>{commit({kind:'reveal'});render();focus('[data-challenge-feedback]');},state.completed||state.attempts<config.revealAfter);
            const feedback=el('div',undefined,root);feedback.dataset.challengeFeedback='true';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
            el('p',state.status==='solved_with_ai'?CppTutorCatalog.ui[language].aiSolved:t.status[state.status],feedback,'challenge-status');
            if(state.revealed){el('p',t.explained,feedback);}
            else if(state.completed){el('p',t.correct,feedback);}
            else if(state.attempts){
                el('p',state.attempts===1?t.incorrect:t.second,feedback);
                if(config.type==='sequence')el('p',t.sequenceMistake,feedback);
                else config.blanks.forEach(blank=>{const selected=state.lastIncorrect?.[blank.id];if(selected!==config.solution[blank.id]&&t.misconceptions[selected])el('p',t.misconceptions[selected],feedback);});
            }else el('p',t.tryFirst,feedback);
            if(state.hintLevel){const guidance=el('div',undefined,root,'interactive-hint');guidance.dataset.challengeGuidance='true';t.hints.slice(0,state.hintLevel).forEach(hint=>el('p',hint,guidance));}
            el('p',t.first+': '+(state.firstAttemptCorrect===null?t.none:state.firstAttemptCorrect?t.correctLabel:t.wrongLabel)+' · '+t.attempts+': '+state.attempts+' · '+t.hintsUsed+': '+state.hintUsage,root);
            const saved=el('p',session.unsaved?t.unsaved:session.events.length?t.saved:'',root,'muted');saved.dataset.challengeStorage='true';
            if(state.completed)button(t.continue,'continue',root,()=>{if(!state.continued)commit({kind:'continue'});onContinue();});
            else el('p',t.nextLocked,root,'muted');
            el('p',t.caution,root,'muted');
        }
        session.redraw=()=>{if(root.isConnected)render();};
        render();return engine.replay(config,session.events);
    }
};
