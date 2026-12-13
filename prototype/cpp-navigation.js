// Presentation only: existing forms and editors stay mounted when views change.
(() => {
    const main=document.querySelector('main');
    const isLesson=!!document.querySelector('#cpp-lesson-content');
    const isPlayer=document.body.dataset.lessonPlayer==='true';
    // The shared menu itself is built by cpp-header.js; this only places it.
    const nav=document.createElement('nav');nav.className='platform-nav';nav.setAttribute('aria-label','SkillBridge');
    main.before(nav);
    const validViews=isLesson?['lesson','check','practice']:['assessment','practice','followup','legacy','progress'];
    const sections=[];
    let lessonTopic;
    if(isLesson) {
        const params=new URLSearchParams(location.search);
        const allTopics=[...CPP_CURRICULUM.topics,...(CPP_CURRICULUM.futureTopics||[])];
        lessonTopic=allTopics.find(t=>t.id===params.get('topic') && t.lessonId===params.get('skill')) || allTopics.find(t=>t.lessonId===params.get('skill') && t.coverage==='introductory');
        if(lessonTopic) {try{CppTree.saveState(localStorage,{currentTopic:lessonTopic.id});}catch{/* Existing records kept. */}}
        const steps=document.createElement('nav');steps.className='lesson-steps';steps.setAttribute('aria-label','Lesson activities');
        steps.innerHTML='<a href="#lesson">1 · Lesson</a><a href="#check">2 · Knowledge check</a><a href="#practice">3 · Practice</a>';
        document.querySelector('#lesson-storage-status').before(steps);
        // Move between lessons in roadmap order without going back to the roadmap.
        const around=CppTree.lessonNeighbours(CPP_CURRICULUM,params.get('skill'),lessonTopic?.id);
        if(around.previous||around.next){
            const sequence=document.createElement('nav');sequence.className='lesson-sequence';sequence.setAttribute('aria-label','Other lessons');
            for(const [topic,label,rel] of [[around.previous,'← Previous lesson: ','prev'],[around.next,'Next lesson: ','next']]){
                if(!topic)continue;const a=document.createElement('a');a.href=CppTree.lessonURL(topic);a.rel=rel;a.textContent=label+topic.title+(rel==='next'?' →':'');sequence.appendChild(a);
            }
            steps.after(sequence);
        }
        const breadcrumb=document.querySelector('[data-lesson-back]');
        if(breadcrumb) {breadcrumb.href='cpp-roadmap.html'+(lessonTopic?'#topic='+lessonTopic.id:'');breadcrumb.textContent='← Back to '+(lessonTopic?lessonTopic.title:'learning roadmap');}
        const studied=document.querySelector('#mark-studied');
        const next=document.createElement('a');next.href='#check';next.className='button button-secondary';next.textContent='Continue to knowledge check';studied.after(next);
        const toPractice=document.createElement('a');toPractice.href='#practice';toPractice.className='button button-secondary';toPractice.textContent='Continue to practice';document.querySelector('#lesson-check-feedback').after(toPractice);
        const locked=document.createElement('section');locked.className='panel';locked.id='practice-locked';locked.innerHTML='<h1>Prepare for practice</h1><p>Study the lesson and complete its knowledge check to reveal your exercise. Passing is recommended, but you may practise after any completed attempt.</p><a class="button button-primary" href="#check">Go to knowledge check</a>';
        main.appendChild(locked);
        document.querySelector('#lesson-check-form').addEventListener('submit',()=>route());
    } else {
        document.querySelector('.intro').dataset.view='assessment';
        document.querySelector('#cpp-skills-list').closest('section').dataset.view='assessment';
        document.querySelector('#cpp-assessment-form').closest('section').dataset.view='assessment';
        const plan=document.querySelector('#cpp-plan-title').closest('section');
        const practice=document.createElement('section');practice.className='panel';practice.dataset.view='practice';practice.setAttribute('aria-label','AI practice exercises');
        const heading=document.querySelector('#cpp-ai-exercises');
        while(heading.nextSibling) practice.appendChild(heading.nextSibling);
        practice.prepend(heading);plan.after(practice);plan.hidden=true;
        document.querySelector('#legacy-followup-section').dataset.view='legacy';
        document.querySelector('#expanded-followup-form').closest('section').dataset.view='followup';
        const achievements=document.createElement('section');achievements.className='panel';achievements.dataset.view='progress';
        achievements.innerHTML='<p class="eyebrow">YOUR LEARNING RECORD</p><h1>Progress, one step at a time.</h1><p id="achievement-summary"></p><a class="button button-primary" href="cpp-roadmap.html">Explore My Personalized Learning Roadmap</a><h2>Assessment comparisons</h2><p><a href="#followup">Take expanded follow-up</a> · <a href="#legacy">View legacy comparison</a></p>';
        const result=document.querySelector('#expanded-comparison');achievements.appendChild(result);
        const baselineResults=document.querySelector('#cpp-assessment-result');
        const followupResults=document.querySelector('#expanded-followup-result');
        const resultDetails=document.createElement('details');resultDetails.innerHTML='<summary>Baseline scores and answer feedback</summary>';resultDetails.appendChild(baselineResults);achievements.appendChild(resultDetails);
        const followDetails=document.createElement('details');followDetails.innerHTML='<summary>Latest follow-up scores and feedback</summary>';followDetails.appendChild(followupResults);achievements.appendChild(followDetails);
        main.appendChild(achievements);
        sections.push(...main.querySelectorAll('[data-view]'));
        // Four manageable groups remain in each form. All answers are still validated by the shared scorer.
        for(const id of ['cpp-assessment-form','expanded-followup-form']) {
            const form=document.getElementById(id),groups=[...form.querySelectorAll('.diagnostic-group')];let index=0;
            if(!groups.length)continue;
            const controls=document.createElement('div');controls.className='question-navigation';
            const previous=document.createElement('button'),next=document.createElement('button'),label=document.createElement('span');
            previous.type=next.type='button';previous.textContent='Previous subject';next.textContent='Next subject';previous.className=next.className='button button-secondary';
            label.setAttribute('role','status');controls.append(previous,label,next);form.prepend(controls);
            function show(){groups.forEach((g,i)=>g.hidden=i!==index);previous.disabled=index===0;next.disabled=index===groups.length-1;label.textContent=`Subject ${index+1} of ${groups.length}`;}
            previous.addEventListener('click',()=>{index--;show();groups[index].querySelector('input')?.focus();});
            next.addEventListener('click',()=>{index++;show();groups[index].querySelector('input')?.focus();});
            form.addEventListener('submit',()=>{const missing=groups.findIndex(g=>[...g.querySelectorAll('fieldset')].some(f=>!f.querySelector('input:checked')));if(missing>=0){index=missing;show();groups[index].querySelector('input')?.focus();}});
            const validation=document.createElement('p');validation.setAttribute('role','status');form.appendChild(validation);
            form.addEventListener('submit',()=>{const output=id==='cpp-assessment-form'?baselineResults:followupResults;validation.textContent=output.querySelector('h3')?'':output.textContent;});
            show();
        }
        document.addEventListener('cpp-assessment-saved',event=>{
            const output=document.getElementById(event.detail==='baseline'?'cpp-assessment-result':'expanded-followup-result');
            if(!output.querySelector('[data-roadmap-cta]')){const a=document.createElement('a');a.dataset.roadmapCta='true';a.href='cpp-roadmap.html';a.className='button button-primary';a.textContent='Explore My Personalized Learning Roadmap';output.prepend(a);}
            location.hash='progress';
        });
    }
    const aliases={'fixed-diagnostic':'assessment','cpp-ai-exercises':'practice','expanded-followup-title':'followup','cpp-followup-title':'legacy','cpp-plan-title':'progress'};
    function route(focus=false) {
        const raw=location.hash.slice(1);let view=validViews.includes(raw)?raw:aliases[raw] || (isLesson?'lesson':'assessment');
        if(!isLesson && view==='legacy' && !hasLegacy())view='progress';
        document.querySelectorAll('a[href="#legacy"]').forEach(a=>a.hidden=!hasLegacy());
        if(isPlayer&&view!=='practice')view='lesson';
        document.body.dataset.activity=view;
        if(typeof SkillBridgeNav!=='undefined')SkillBridgeNav.paint();
        if(isLesson){
            document.querySelectorAll('.lesson-steps a').forEach(a=>{if(a.hash==='#'+view)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
            document.querySelector('#practice-locked').hidden=view!=='practice'||!document.querySelector('#lesson-practice').hidden;
            document.title=({lesson:'Guided lesson',check:'Knowledge check',practice:'Practical exercise'}[view])+' — SkillBridge';
        }else{
            sections.forEach(s=>{
                const unavailableLegacy=s.id==='legacy-followup-section' && !hasLegacy();
                s.hidden=s.dataset.view!==view || unavailableLegacy;
            });
            if(raw==='fixed-diagnostic'){const fixed=document.querySelector('#fixed-diagnostic');if(fixed){fixed.open=true;setTimeout(()=>fixed.scrollIntoView({block:'start'}),0);}}
            const p=document.querySelector('#achievement-summary');
            try{const records=readCppLearning();const passed=Object.values(records).filter(r=>r.studiedAt&&r.check?.passed).length;p.textContent=`${passed}/4 available introductory lessons completed. AI feedback is advisory; projects are not yet implemented.`;}
            catch{p.textContent='Saved lesson progress could not be read. Existing records were kept.';}
            document.title=({assessment:'Initial assessment',practice:'AI practice',followup:'Follow-up assessment',legacy:'Legacy assessment history',progress:'Learning progress'}[view])+' — SkillBridge';
        }
        if(focus){main.setAttribute('tabindex','-1');main.focus();window.scrollTo(0,0);}
    }
    function hasLegacy(){try{return localStorage.getItem('skillbridge.cpp.baseline.v1')!==null;}catch{return false;}}
    window.addEventListener('hashchange',()=>route(!isPlayer));
    window.addEventListener('popstate',()=>route(false));
    window.addEventListener('pageshow',()=>route());
    route();
    // Warn only when leaving this document with unsaved work, not on internal view changes.
    const dirty=new Set();
    document.addEventListener('cpp-adaptive-answer-saved',()=>{for(const input of dirty)if(input.name==='adaptive-answer')dirty.delete(input);});
    document.addEventListener('cpp-lesson-check-saved',()=>{
        document.querySelectorAll('#lesson-check-form input').forEach(input=>dirty.delete(input));
    });
    document.addEventListener('cpp-evidence-saved',event=>{
        const phase=event.detail?.phase;
        if(['think','check'].includes(phase))document.getElementById('interactive-'+phase+'-form')?.querySelectorAll('input').forEach(input=>dirty.delete(input));
    });
    document.addEventListener('input',event=>{if(event.target.matches('textarea,input[type="radio"]')&&!event.target.matches('[data-tutor-input]'))dirty.add(event.target);});
    document.addEventListener('cpp-assessment-saved',event=>{
        const form=document.getElementById(event.detail==='baseline'?'cpp-assessment-form':'expanded-followup-form');
        form?.querySelectorAll('input').forEach(input=>dirty.delete(input));
    });
    document.addEventListener('cpp-solution-saved',event=>{if(event.target.matches('textarea'))dirty.delete(event.target);});
    document.addEventListener('click',event=>{
        if(event.target.closest('#save-cpp-ratings') && document.querySelector('#cpp-rating-status')?.textContent.includes('saved successfully'))document.querySelectorAll('#cpp-skills-list input').forEach(input=>dirty.delete(input));
    });
    window.addEventListener('beforeunload',event=>{if(dirty.size){event.preventDefault();event.returnValue='';}});
})();
