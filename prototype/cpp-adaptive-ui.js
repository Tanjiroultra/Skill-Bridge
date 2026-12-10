// Focused assessment UI. All model-provided content is inserted as text nodes.
(() => {
    const legacy=document.querySelector('#cpp-assessment-form').closest('section');
    const details=document.createElement('details');details.id='fixed-diagnostic';
    const summary=document.createElement('summary');summary.textContent='Previous fixed diagnostic — for matched follow-up comparisons';
    details.append(summary);while(legacy.firstChild)details.append(legacy.firstChild);
    legacy.append(details);
    const root=document.createElement('div');root.id='adaptive-assessment';legacy.prepend(root);
    const languageKey='skillbridge.cpp.lessonLanguage.v1';
    let lang='en',state=null,warning='';
    const t=(en,bn)=>lang==='bn'?bn:en;
    const labelTier=tier=>({beginner:t('Beginner','প্রাথমিক'),intermediate:t('Intermediate','মধ্যবর্তী'),advanced:t('Advanced','উন্নত')})[tier]||t('None observed','দেখা যায়নি');
    const el=(tag,text,parent=root)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;parent.append(node);return node;};
    const button=(text,action,parent=root)=>{const node=el('button',text,parent);node.type='button';node.className='button button-secondary';node.addEventListener('click',action);return node;};
    function language(){try{lang=localStorage.getItem(languageKey)==='bn'?'bn':'en';}catch{lang='en';}}
    function persist(next){CppAdaptive.saveDraft(next);state=next;document.dispatchEvent(new CustomEvent('cpp-adaptive-answer-saved'));}
    function finish(){
        const history=CppAdaptive.read();
        if(!history.some(r=>r.id===state.id))CppAdaptive.append(state);
        document.dispatchEvent(new CustomEvent('cpp-adaptive-saved'));
    }
    function result(record){
        const evidence=CppAdaptive.evidence(record),box=el('div',undefined);box.id='adaptive-results';
        el('h3',t(`Raw accuracy: ${record.score}/16`,`সরাসরি সঠিক উত্তর: ${record.score}/16`),box);
        el('p',t('Adaptive questions differ in difficulty. This score is not comparable to fixed or previous adaptive scores as learning improvement. Four items per competency are limited evidence, not mastery or job readiness.','প্রশ্নের কঠিনতা বদলায়। এই স্কোরকে পুরোনো বা অন্য adaptive পরীক্ষার স্কোরের সঙ্গে শেখার উন্নতির প্রমাণ হিসেবে তুলনা করবেন না। প্রতি দক্ষতায় চারটি প্রশ্ন সীমিত প্রমাণ; পূর্ণ দক্ষতা বা চাকরির প্রস্তুতির নিশ্চয়তা নয়।'),box);
        for(const c of evidence.competencies){
            const card=el('article',undefined,box);card.className='skill-card';
            el('h4',CppAdaptive.catalog.competencies.find(s=>s.id===c.id).title,card);
            el('p',t(`Observed: ${c.correct}/4 correct. Confidence: ${CppAdaptive.confidence[c.confidence]}.`,`সঠিক: ${c.correct}/4। নিজের আত্মবিশ্বাসের রেটিং: ${c.confidence}/3।`),card);
            const list=el('ul',undefined,card);for(const tier of CppAdaptive.tiers){const count=c.byTier[tier];el('li',t(`${labelTier(tier)}: ${count.correct}/${count.attempted} correct`,`${labelTier(tier)}: ${count.correct}/${count.attempted} সঠিক`),list);}
            el('p',t(`Highest successful tier: ${labelTier(c.highestSuccessfulTier)}. Suggested learning start: ${labelTier(c.recommendedLevel)} (tentative).`,`সঠিক উত্তরের সর্বোচ্চ স্তর: ${labelTier(c.highestSuccessfulTier)}। শেখা শুরুর প্রস্তাবিত স্তর: ${labelTier(c.recommendedLevel)} (প্রাথমিক অনুমান)।`),card);
            el('p',t('Observed strengths: ','দেখা শক্তির দিক: ')+(c.strengths.join(', ')||t('No correct items observed','কোনো সঠিক উত্তর পাওয়া যায়নি')),card);
            el('p',t('Observed gaps: ','দেখা ঘাটতি: ')+(c.gaps.map(g=>g.tag+' ('+labelTier(g.difficulty)+')').join(', ')||t('None in sampled items; unseen topics remain unassessed','নমুনা প্রশ্নে নেই; না আসা বিষয় মূল্যায়িত হয়নি')),card);
            if(c.confidence===3&&c.correct<2)el('p',t('Your confidence was high; these answers suggest checking the sampled concepts. This does not describe all your ability.','আপনার আত্মবিশ্বাস বেশি ছিল; এই উত্তরগুলো দেখে আসা ধারণাগুলো যাচাই করা উপকারী হবে। এটি আপনার সব সক্ষমতার মূল্যায়ন নয়।'),card);
        }
        el('h3',t('Recommended next steps','পরবর্তী শেখার পরামর্শ'),box);
        const ranked=CppAdaptive.recommendations(record);
        const priorities=ranked.filter(r=>r.priority);
        const shown=priorities.length?priorities:ranked.filter(r=>!r.lessonId);
        for(const r of shown){const p=el('p',undefined,box);el('strong',r.title+': ',p);el('span',r.reason,p);if(!r.lessonId)el('span',t(' Planned content; use independent study or practice. No lesson is available yet.',' পরিকল্পিত বিষয়; নিজে পড়া বা অনুশীলন করুন। এখনো পাঠ তৈরি হয়নি।'),p);}
        if(!priorities.length)el('p',t('No gaps were observed in these sampled items. Explore planned advanced topics and project milestones for independent practice; they are not implemented assignments.','এই নমুনা প্রশ্নে ঘাটতি দেখা যায়নি। নিজে অনুশীলনের জন্য পরিকল্পিত উন্নত বিষয় ও project milestone দেখুন; সেগুলো এখনো প্রস্তুত assignment নয়।'),box);
        const a=el('a',t('Explore My Personalized Learning Roadmap','আমার ব্যক্তিগত শেখার রোডম্যাপ দেখুন'),box);a.href='cpp-roadmap.html';a.className='button button-primary';
        const feedback=el('details',undefined,box);el('summary',t('Review answers after completion','শেষ করার পরে উত্তর দেখুন'),feedback);
        for(const r of record.results){const q=CppAdaptive.bank.items.find(q=>q.id===r.questionId);el('h4',q[lang].question,feedback);el('p',t('Your answer: ','আপনার উত্তর: ')+q[lang].options[r.answerIndex],feedback);el('p',t('Correct answer: ','সঠিক উত্তর: ')+q[lang].options[q.correctIndex],feedback);el('p',q[lang].explanation,feedback);}
    }
    function render(focus=false){
        const selectedBefore=root.querySelector('input:checked')?.value;
        root.replaceChildren();
        el('h2',t('Adaptive Software Engineering Diagnostic','অভিযোজিত সফটওয়্যার ইঞ্জিনিয়ারিং মূল্যায়ন'));
        const controls=el('div');controls.className='adaptive-language';controls.setAttribute('role','group');controls.setAttribute('aria-label','Assessment language / মূল্যায়নের ভাষা');
        for(const [id,title] of [['en','English'],['bn','বাংলা']]){const b=button(title,()=>{try{localStorage.setItem(languageKey,id);lang=id;render();root.querySelector(`[data-language="${id}"]`).focus();}catch{warning='Language preference could not be saved.';render();}},controls);b.dataset.language=id;b.setAttribute('aria-pressed',String(lang===id));}
        const status=el('p',warning);status.id='adaptive-status';status.setAttribute('role','status');
        if(warning)return;
        if(!state){
            el('p',t('16 questions, four per competency (about 15–20 minutes). Save your four confidence ratings above, then start. Difficulty adapts after each answer. Submitted answers are locked; refreshing resumes your attempt.','১৬টি প্রশ্ন, প্রতি দক্ষতায় চারটি (প্রায় ১৫–২০ মিনিট)। ওপরে চারটি আত্মবিশ্বাসের রেটিং সংরক্ষণ করে শুরু করুন। প্রতিটি উত্তরের পরে কঠিনতা বদলাবে। জমা দেওয়া উত্তর বদলানো যাবে না; refresh করলে সেখান থেকেই চলবে।'));
            button(t('Start adaptive assessment','অভিযোজিত মূল্যায়ন শুরু'),()=>{try{const r=JSON.parse(localStorage.getItem('skillbridge.cpp.ratings.v1'));persist(CppAdaptive.create(r?.ratings));render(true);}catch{status.textContent=t('Save all four confidence ratings first. If storage is unavailable, your assessment cannot be saved.','আগে চারটি আত্মবিশ্বাসের রেটিং সংরক্ষণ করুন। storage বন্ধ থাকলে মূল্যায়ন সংরক্ষণ সম্ভব নয়।');}});
            const latest=CppAdaptive.latest();if(latest)result(latest);
            return;
        }
        if(state.status==='completed'){
            status.textContent=t('Assessment completed and saved.','মূল্যায়ন শেষ হয়েছে ও সংরক্ষিত আছে।');
            result(state);
            if(focus){const heading=root.querySelector('#adaptive-results h3');heading.tabIndex=-1;heading.focus();}
            button(t('Start a separate new attempt','আলাদা নতুন চেষ্টা শুরু'),()=>{try{const r=JSON.parse(localStorage.getItem('skillbridge.cpp.ratings.v1'));persist(CppAdaptive.create(r?.ratings));render(true);}catch{status.textContent=t('Save all four ratings before starting again. History was preserved.','আবার শুরুর আগে চারটি রেটিং সংরক্ষণ করুন। ইতিহাস অক্ষত আছে।');}});
            return;
        }
        const q=CppAdaptive.next(state),number=state.results.length+1;
        el('p',t(`Question ${number} of 16 · ${CppAdaptive.catalog.competencies.find(c=>c.id===q.competencyId).title}`,`প্রশ্ন ${number}/16 · ${CppAdaptive.catalog.competencies.find(c=>c.id===q.competencyId).title}`));
        const progress=el('progress');progress.max=16;progress.value=state.results.length;progress.setAttribute('aria-label',t('Submitted answers','জমা দেওয়া উত্তর'));
        const form=el('form');form.id='adaptive-form';form.noValidate=true;
        const field=el('fieldset',undefined,form);field.className='skill-card';field.dataset.questionId=q.id;
        const legend=el('legend',t(`Question ${number}: `,`প্রশ্ন ${number}: `)+q[lang].question,field);legend.tabIndex=-1;
        if(q.code){const pre=el('pre',undefined,field);pre.className='diagnostic-code';el('code',q.code,pre);}
        const options=el('div',undefined,field);options.className='lesson-options';
        CppAdaptive.optionOrder(q,state.id).forEach(index=>{const label=el('label',undefined,options),input=el('input',undefined,label);input.type='radio';input.name='adaptive-answer';input.value=index;input.required=true;el('span',q[lang].options[index],label);});
        if(!focus&&selectedBefore!==undefined)form.querySelector(`input[value="${selectedBefore}"]`).checked=true;
        const submit=el('button',t('Submit answer and continue','উত্তর জমা দিয়ে এগিয়ে যান'),form);submit.type='submit';submit.className='button button-primary';
        form.addEventListener('submit',event=>{event.preventDefault();const selected=form.querySelector('input:checked');if(!selected){status.textContent=t('Choose one answer before continuing.','এগোনোর আগে একটি উত্তর বাছুন।');field.querySelector('input').focus();return;}
            try{persist(CppAdaptive.answer(state,Number(selected.value)));if(state.status==='completed')finish();render(true);}catch{status.textContent=t('Could not save this answer. Existing records were preserved. Please retry.','উত্তর সংরক্ষণ হয়নি। আগের তথ্য অক্ষত আছে। আবার চেষ্টা করুন।');}});
        if(focus)legend.focus();
    }
    language();
    try{state=CppAdaptive.readDraft();CppAdaptive.read();if(state?.status==='completed')finish();}catch{warning=t('Saved adaptive data could not be validated. It was preserved; assessment is paused.','সংরক্ষিত adaptive তথ্য যাচাই হয়নি। তথ্য অক্ষত আছে; মূল্যায়ন স্থগিত।');}
    render();
    window.addEventListener('storage',event=>{if(event.key===languageKey){language();render();}});
})();
