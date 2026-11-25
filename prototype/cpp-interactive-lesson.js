/* Reusable bilingual renderer; content and evidence rules live in separate modules. */
const CppInteractiveLesson = {
    mount(id,root){
        if(!Object.hasOwn(CPP_BILINGUAL_LESSONS,id))return null;
        const pack=CPP_BILINGUAL_LESSONS[id],model=CppLessonEvidence;
        let language=model.language(),events=[],studied=false,storageFailed=false,savedLesson={},progress={};
        const challengeSessions={};
        const tutorConversations=CppTutorSession.create({getItem:key=>sessionStorage.getItem(key),setItem:(key,value)=>sessionStorage.setItem(key,value)});
        let selected={think:null,check:null},hintVisible={think:false,check:false},revealed={think:false,check:false};
        try{savedLesson=model.read().lessons[id]||{};events=savedLesson.events||[];}catch{storageFailed=true;}
        const post=document.createElement('section');post.id='interactive-understanding';post.className='bilingual-lesson';
        document.querySelector('#lesson-check-area').prepend(post);
        const body=document.createElement('div');body.className='bilingual-lesson';root.appendChild(body);
        function el(tag,text,parent,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;parent?.appendChild(node);return node;}
        function code(value,parent){el('code',value,el('pre',undefined,parent));}
        function text(){return pack[language];}
        function question(phase){return {...pack.en[phase],...text()[phase]};}
        function commit(action){
            action={...action,language};
            try{events=model.append(id,action,localStorage,events);storageFailed=false;document.dispatchEvent(new CustomEvent('cpp-evidence-saved',{detail:{phase:action.phase}}));}
            catch{events=model.next(id,events,action);storageFailed=true;}
        }
        function list(title,values,parent){el('h2',title,parent);const ul=el('ul',undefined,parent);values.forEach(value=>el('li',value,ul));}
        function renderQuestion(phase,parent,enabled){
            const labels=text().labels,q=question(phase),state=model.summary(events),attempts=state[phase];
            const section=el('section',undefined,parent);section.id='interactive-'+phase;
            el('h2',phase==='think'?labels.think:labels.post,section);
            if(!enabled)el('p',labels.locked,section);
            const form=el('form',undefined,section);form.id='interactive-'+phase+'-form';
            const field=el('fieldset',undefined,form,'skill-card');field.disabled=!enabled;
            el('legend',q.prompt,field);code(q.code,field);
            const options=el('div',undefined,field,'lesson-options');
            q.options.forEach((option,index)=>{
                const label=el('label',undefined,options),input=el('input',undefined,label);input.type='radio';input.name='interactive-'+phase;input.value=String(index);input.checked=selected[phase]===index;
                input.addEventListener('change',()=>{selected[phase]=index});el('span',option,label);
            });
            const submit=el('button',labels.attempt,field,'button button-primary');submit.type='submit';
            const hint=el('button',labels.hint,field,'button button-secondary');hint.type='button';hint.disabled=!attempts.length;
            hint.id='interactive-'+phase+'-hint-button';
            const explain=el('button',labels.reveal,field,'button button-secondary');explain.type='button';explain.disabled=!attempts.length;
            explain.id='interactive-'+phase+'-answer-button';
            const feedback=el('p','',section);feedback.id='interactive-'+phase+'-feedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
            if(attempts.length){const last=attempts.at(-1);feedback.textContent=last.correct?labels.correct+' '+q.explanation:labels.retry;}
            if(!attempts.length)el('p',labels.hintFirst,section,'muted');
            if(hintVisible[phase]){const p=el('p',q.hint,section,'interactive-hint');p.id='interactive-'+phase+'-hint';}
            if(revealed[phase]&&attempts.length)el('p',labels.answer+': '+q.explanation,section,'interactive-answer');
            form.addEventListener('submit',event=>{
                event.preventDefault();if(!enabled)return;
                if(selected[phase]===null){feedback.textContent=labels.choose;return;}
                commit({kind:'attempt',phase,answerIndex:selected[phase]});render();document.querySelector('#interactive-'+phase+'-feedback').setAttribute('tabindex','-1');document.querySelector('#interactive-'+phase+'-feedback').focus({preventScroll:true});
            });
            hint.addEventListener('click',()=>{if(!enabled||!attempts.length)return;commit({kind:'hint',phase});hintVisible[phase]=true;render();const p=document.querySelector('#interactive-'+phase+'-hint');p.setAttribute('tabindex','-1');p.focus({preventScroll:true});p.scrollIntoView({block:'nearest'});});
            explain.addEventListener('click',()=>{if(!enabled||!attempts.length)return;commit({kind:'reveal',phase});revealed[phase]=true;render();const p=document.querySelector('#interactive-'+phase+' .interactive-answer');p.setAttribute('tabindex','-1');p.focus({preventScroll:true});});
        }
        const spec=CPP_LESSON_ACTIVITIES[id],activities=spec.activities,playerModel=CppLessonPlayerModel;
        let playerState=savedLesson.player||{version:1,current:'think',completed:[]},index=0,legacyRefresh=()=>{},busy=false,transitionTimer;
        const legacyNodes=['mark-studied','learning-state','lesson-check-form','retry-check','lesson-check-feedback'].map(name=>document.getElementById(name));
        const parking=document.createElement('div');parking.hidden=true;document.querySelector('#lesson-check-area').appendChild(parking);
        document.body.classList.add('has-lesson-player');document.body.dataset.lessonPlayer='true';root.dataset.lessonPlayer='true';
        function ui(){return spec[language];}
        function context(){
            const states={};for(const activity of activities.filter(a=>a.type==='challenge')){
                const config=CPP_CODE_CHALLENGES[activity.challengeId];let history=challengeSessions[config.id]?.events||savedLesson.challenges?.[config.id]?.events||[];
                states[config.id]=CppCodeChallenge.replay(config,history);
            }
            return {lesson:model.summary(events),progress,challenges:states,reviewed:playerState.completed,correctAnswers:CPP_LESSONS[id].questions.map(q=>q.answer)};
        }
        function savePosition(current,completed=[]){
            playerState={...playerState,current,completed:[...new Set([...playerState.completed,...completed])]};
            try{playerState=model.savePlayer(id,current,playerState.completed);}
            catch{storageFailed=true;}
        }
        function canNext(){const a=activities[index];return !['think','challenge','knowledge'].includes(a.type)||playerModel.complete(a,context());}
        function persistOpen(){if(index>0&&!model.summary(events).opened&&model.summary(events).think.length)commit({kind:'explanation',phase:'think'});}
        function settle(){clearTimeout(transitionTimer);busy=false;body.classList.remove('activity-leaving','activity-entering');}
        function show(target,{push=false,animate=false}={}){
            const desired=playerModel.clamp(activities,target,context());
            const apply=()=>{
                index=desired;persistOpen();savePosition(activities[index].id,activities[index].type==='summary'?[activities[index].id]:[]);
                const hash='#activity='+activities[index].id;
                if(push&&location.hash!==hash)history.pushState(null,'',hash);else if(location.hash!==hash)history.replaceState(null,'',hash);
                render();const heading=document.querySelector('#activity-title');heading?.focus({preventScroll:true});root.scrollIntoView({block:'start'});
                body.classList.remove('activity-leaving');if(animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)body.classList.add('activity-entering');
                transitionTimer=setTimeout(()=>{busy=false;body.classList.remove('activity-entering');updateNavigation();},animate?130:0);
            };
            if(animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){body.classList.add('activity-leaving');transitionTimer=setTimeout(apply,70);}else apply();
        }
        function goNext(){
            if(busy||index>=activities.length-1||!canNext())return;
            const a=activities[index];
            if(a.type==='challenge'){
                const config=CPP_CODE_CHALLENGES[a.challengeId],session=challengeSessions[config.id];
                if(!context().challenges[config.id].continued){try{session.events=model.appendChallenge(id,config.id,{kind:'continue',language},localStorage,session.events);}catch{session.events=CppCodeChallenge.next(config,session.events,{kind:'continue',language});session.unsaved=true;}}
            }
            savePosition(a.id,[a.id]);busy=true;show(activities[index+1].id,{push:true,animate:true});
        }
        function updateNavigation(){const next=document.querySelector('[data-player-next]'),previous=document.querySelector('[data-player-previous]');if(next)next.disabled=busy||!canNext();if(previous)previous.disabled=busy||index===0;}
        function languageControl(parent,controlId='interactive-language'){
            const tools=el('div',undefined,parent,'lesson-language'),label=el('label',text().labels.language,tools);label.htmlFor=controlId;
            const select=el('select',undefined,tools);select.id=controlId;
            for(const [value,title] of [['en','English'],['bn','বাংলা']]){const option=el('option',title,select);option.value=value;}select.value=language;
            select.addEventListener('change',()=>{settle();language=select.value;try{model.setLanguage(language);}catch{storageFailed=true;}render();legacyRefresh();document.dispatchEvent(new CustomEvent('cpp-lesson-language'));document.getElementById(controlId)?.focus({preventScroll:true});});
        }
        function renderComparison(parent){
            const t=text(),labels=t.labels;const grid=el('div',undefined,parent,'activity-columns');
            for(const [title,value,explanation] of [[labels.wrong,pack.wrongCode,t.wrongText],[labels.right,pack.rightCode,t.rightText]]){const column=el('section',undefined,grid);el('h3',title,column);code(value,column);el('p',explanation,column);}
            list(labels.takeaways,t.takeaways,parent);
        }
        function renderSummary(parent){
            const t=ui(),stats=playerModel.results(activities,context());const dl=el('dl',undefined,parent,'learning-summary');
            for(const [name,value] of [[t.completed,stats.completed+'/3'],[t.first,stats.first],[t.assisted,stats.assisted],[t.revealed,stats.revealed],[t.reviewed,playerState.completed.filter(id=>['concept-1','concept-2','concept-3','example-1','example-2','example-3','comparison'].includes(id)).length+'/7']]){el('dt',name,dl);el('dd',String(value),dl);}
            el('p',t.performance+': '+(progress.check?progress.check.score+'/'+progress.check.total+' · '+(progress.check.passed?t.passed:t.notPassed):t.notAttempted),parent);
            const last=model.summary(events).check.at(-1);el('p',t.newCheck+': '+(last?(last.correct?t.correct:t.incorrect):t.notAttempted),parent);
            el('h3',t.review,parent);const reviews=el('ul',undefined,parent);
            stats.review.forEach(target=>{const number=activities.findIndex(a=>a.id===target),item=el('li',undefined,reviews),button=el('button',({'challenge-1':t.reviewCopy,'concept-1':t.reviewCopy,'challenge-2':t.reviewParams,'concept-2':t.reviewParams,'challenge-3':t.reviewBudget,'concept-3':t.reviewBudget}[target]||t.titles[number]),item,'button button-secondary');button.type='button';button.addEventListener('click',()=>show(target,{push:true}));});
            if(!stats.review.length)el('p',t.reviewNone,parent);
            const review=el('button',t.reviewMistakes,parent,'button button-secondary');review.type='button';review.addEventListener('click',()=>show(stats.review[0]||'concept-1',{push:true}));
            const roadmap=el('a',t.roadmap,parent,'button button-secondary');roadmap.href='cpp-roadmap.html';
            const practice=el('a',t.learn,parent,'button button-primary');practice.href='#practice';
            el('p',t.summaryNote,parent);el('p',t.readOnly,parent,'muted');
        }
        function render(){
            // Keep the original form mounted in a hidden parking area between activities.
            legacyNodes.forEach(node=>parking.appendChild(node));parking.appendChild(post);
            body.replaceChildren();post.replaceChildren();body.lang=post.lang=language;
            languageControl(body);
            const count=el('p',ui().activity+' '+(index+1)+' '+ui().of+' '+activities.length,body,'activity-count');count.id='activity-count';count.setAttribute('role','status');
            const meter=el('progress',undefined,body);meter.max=activities.length;meter.value=index+1;meter.setAttribute('aria-label',count.textContent);
            const title=el('h1',ui().titles[index],body);title.id='activity-title';title.tabIndex=-1;
            const status=el('p',storageFailed?text().labels.unsaved:'',body);status.id='interactive-storage-status';status.setAttribute('role','status');
            const view=el('div',undefined,body,'activity-view');view.dataset.activityId=activities[index].id;
            const a=activities[index];
            if(a.type==='think'){
                renderQuestion('think',view,true);const open=el('button',text().labels.continue,view,'button button-primary');open.id='interactive-open';open.type='button';open.disabled=!model.summary(events).think.length;open.addEventListener('click',goNext);
            }else if(a.type==='concept'){
                const concept=text().concepts[a.index];el('h2',concept.title,view);el('p',concept.text,view);if(a.index===0)list(text().labels.objectives,text().objectives,view);
            }else if(a.type==='example'){
                const example=text().examples[a.index],columns=el('div',undefined,view,'activity-columns');const explanation=el('section',undefined,columns);el('h2',example.title,explanation);el('p',example.text,explanation);const program=el('section',undefined,columns,'interactive-example');program.id='interactive-example-'+(a.index+1);code(pack.en.examples[a.index].code,program);el('h3',text().labels.output,program);el('pre',example.output,program,'example-output');
            }else if(a.type==='challenge'){
                const config=CPP_CODE_CHALLENGES[a.challengeId];challengeSessions[config.id]||={};
                CppCodeChallengeUI.mount({config,parent:view,language,session:challengeSessions[config.id],onContinue:goNext,onChange:updateNavigation});
            }else if(a.type==='comparison')renderComparison(view);
            else if(a.type==='knowledge'){
                el('p',ui().studyNote,view);view.append(legacyNodes[0],legacyNodes[1]);legacyNodes[0].disabled=false;legacyNodes[0].textContent=ui().studied;
                view.appendChild(post);renderQuestion('check',post,studied);el('p',text().labels.caution,post);
                el('h2',ui().knowledgeTitle,view);el('p',ui().knowledgeInstructions,view);view.append(legacyNodes[2],legacyNodes[3],legacyNodes[4]);legacyNodes[2].querySelector('button').textContent=ui().submit;legacyNodes[3].textContent=ui().retry;
            }else renderSummary(view);
            const chat=tutorConversations.get(id,a.id);
            const tutorEvidence=(kind,ticket,source)=>{
                if(a.type==='challenge'){
                    const config=CPP_CODE_CHALLENGES[a.challengeId],session=challengeSessions[config.id];
                    const action={kind:kind==='request'?'tutor_chat_request':'tutor_chat_response',language,...(kind==='response'?{requestNumber:ticket,source}:{})};
                    try{session.events=model.appendChallenge(id,config.id,action,localStorage,session.events);}
                    catch{session.events=CppCodeChallenge.next(config,session.events,action);session.unsaved=true;chat.evidenceUnsaved=true;}
                    const state=CppCodeChallenge.replay(config,session.events);session.redraw?.();updateNavigation();return state.tutorRequests;
                }
                try{if(kind==='request'||source==='ai')model.recordTutor(id,a.id,kind);}
                catch{chat.evidenceUnsaved=true;}
            };
            CppAiTutorUI.mount({lessonId:id,activity:a,parent:body,language,getLanguage:()=>language,session:chat,conversations:tutorConversations,
                interaction:()=>{
                    if(a.type!=='challenge')return null;
                    const session=challengeSessions[a.challengeId],state=CppCodeChallenge.replay(CPP_CODE_CHALLENGES[a.challengeId],session.events);
                    return {selection:state.selection,incorrectAttempts:session.events.filter(e=>e.kind==='attempt'&&!e.correct).slice(-2).map(e=>e.selections),attemptCount:state.attempts,hintLevel:state.hintLevel,completed:state.completed};
                },onRequest:()=>tutorEvidence('request'),onResponse:(ticket,source)=>tutorEvidence('response',ticket,source)});
            const controls=el('nav',undefined,body,'activity-navigation');controls.setAttribute('aria-label',ui().activity);
            const previous=el('button',ui().previous,controls,'button button-secondary');previous.type='button';previous.dataset.playerPrevious='true';previous.disabled=index===0;previous.addEventListener('click',()=>{if(busy||!index)return;busy=true;show(activities[index-1].id,{push:true,animate:true});});
            if(index<activities.length-1){const next=el('button',ui().continue,controls,'button button-primary');next.type='button';next.dataset.playerNext='true';next.addEventListener('click',goNext);}
            if(!canNext()&&index<activities.length-1)el('p',ui().gate,body,'muted');
            updateNavigation();legacyRefresh();
        }
        function route(){
            settle();const raw=location.hash.slice(1);if(raw==='practice'||raw==='cpp-ai-exercises'){
                if(playerModel.frontier(activities,context())>=12&&progress.check)return;
                show(activities[playerModel.frontier(activities,context())].id);return;
            }
            const requested=raw.startsWith('activity=')?raw.slice(9):raw==='check'?'knowledge':playerState.current;
            show(requested);
        }
        for(const phase of ['think','check']){selected[phase]=model.summary(events)[phase].at(-1)?.answerIndex??null;hintVisible[phase]=model.summary(events).hints.some(e=>e.phase===phase);revealed[phase]=model.summary(events).reveals.some(e=>e.phase===phase);}
        index=playerModel.clamp(activities,playerState.current,context());
        window.addEventListener('hashchange',route);window.addEventListener('popstate',route);
        render();
        return {
            setProgress(value){progress=value;studied=!!value.studiedAt;index=playerModel.clamp(activities,activities[index].id,context());render();},
            onLanguageChange(callback){legacyRefresh=callback;},
            questions(original){return language==='en'?original:original.map((q,i)=>({...q,...ui().legacy[i]}));},
            exercise(original){return language==='bn'?{...original,...original.translations?.bn}:original;},
            mountLanguageControl:languageControl,
            language(){return language;},
            practiceLabels(){return text().practice||{};},
            labels(){return ui();},
            start:route
        };
    }
};
