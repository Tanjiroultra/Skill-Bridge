(() => {
    const catalog = CPP_CURRICULUM;
    const root = document.querySelector('#tree-content');
    const all = CppTree.topics(catalog);
    const warning = document.querySelector('#tree-warning');
    const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const link = (href, text, cls='') => `<a class="${cls}" href="${esc(href)}">${esc(text)}</a>`;
    const topicLink = t => '#topic=' + encodeURIComponent(t.id);
    const topicTitle = id => all.find(t=>t.id===id)?.title || id;
    const lessonURL = (t, view='lesson') => `cpp-lesson.html?skill=${encodeURIComponent(t.lessonId)}&topic=${encodeURIComponent(t.id)}#${view}`;
    const minutes = t => Object.values(t.estimateMinutes || {}).reduce((n,v)=>n+v,0);
    const badges = values => `<div class="node-badges">${values.map(v=>`<span class="node-badge ${v==='Recommended'?'priority':v.includes('completed')?'complete':''}">${esc(v)}</span>`).join('')}</div>`;
    let progress={}, state={}, recommendations=[], baseline=null;
    function load() {
        const issues=[];
        try {progress=readCppLearning();} catch {progress={};issues.push('Saved lesson progress could not be read. Existing records were kept.');}
        try {state=CppTree.readState(localStorage);} catch {state={};issues.push('Roadmap preferences could not be read.');}
        try {baseline=CppAssessment.latestBaseline(CppAssessment.read());recommendations=baseline?CppAssessment.recommendations(baseline):[];}
        catch {baseline=null;recommendations=[];issues.push('Saved diagnostic could not be read. Showing the general journey.');}
        try {if(typeof CppAdaptive!=='undefined'){const adaptive=CppAdaptive.latest();if(adaptive){baseline=adaptive;recommendations=CppAdaptive.recommendations(adaptive);}}}
        catch {issues.push('Adaptive records could not be validated. Existing records were preserved.');}
        warning.textContent=issues.join(' ');
    }
    function save(patch) {try {state=CppTree.saveState(localStorage,patch);}catch {warning.textContent='Roadmap preferences could not be saved. Existing records were kept.';}}
    const rec = topic => recommendations.find(r=>r.id===topic.id);
    const stateBadges = topic => CppTree.topicState(topic,progress,rec(topic),state.currentTopic);
    function practice(topic) {try{return CppTree.practiceSaved(topic,localStorage);}catch{return false;}}
    function summary(stageId) {const s=CppTree.lessonSummary(catalog,progress,stageId);return `${s.completed}/${s.total} available lessons completed`;}
    function currentTopic() {
        const explicit=all.find(t=>t.id===state.currentTopic && t.lessonId);
        if(explicit) return explicit;
        return catalog.topics.filter(t=>t.lessonId && progress[t.lessonId]?.openedAt).sort((a,b)=>Date.parse(progress[b.lessonId].openedAt)-Date.parse(progress[a.lessonId].openedAt))[0];
    }
    const phases=catalog.careerPath.phases;
    const optionalPaths=catalog.careerPath.optionalPaths;
    const phaseRoutes=[...phases,...optionalPaths];
    const phaseForSubject=id=>phaseRoutes.find(p=>p.subjectIds.includes(id));
    const subjectURL=id=>'#subject='+encodeURIComponent(id);
    const phaseURL=id=>'#stage='+encodeURIComponent(id);
    // "In progress" = opened, studied or check tried but not yet passed. Only passed lessons count as completed.
    const progressText=sum=>sum.total?sum.completed+'/'+sum.total+' available lessons completed'+(sum.inProgress?' · '+sum.inProgress+' in progress':''):'No implemented activities yet';
    function meter(sum,label) {return '<progress max="'+(sum.total||1)+'" value="'+sum.completed+'" aria-label="'+esc(label)+'"></progress>';}
    // Only call this "your" path after the learner picked Software Engineer on the journey page.
    function chosenPath() {try {return JSON.parse(localStorage.getItem('skillbridge.careerJourney.v1'))?.goal==='software-engineer';} catch {return false;}}
    function overview() {
        document.title=catalog.careerPath.title+' roadmap - SkillBridge';
        const current=currentTopic();
        const next=recommendations.find(t=>t.lessonId&&t.status!=='deprioritized'&&!progress[t.lessonId]?.check?.passed)||(baseline?.assessmentVersion===3?recommendations.find(t=>!t.lessonId):catalog.topics.find(t=>t.lessonId));
        const position=current||next;
        root.innerHTML=`<section class="career-intro">${chosenPath()?'<p class="eyebrow">YOUR CAREER LEARNING PATH</p>':'<p class="eyebrow">CAREER LEARNING PATH</p><p class="path-not-chosen">You have not chosen a career yet. This is the Software Engineer path, the one with lessons today. '+link('journey.html#explore','Explore careers')+'</p>'}<h1>Software <em>Engineer</em></h1><p class="career-specialization">Programming, Problem Solving &amp; Software Development</p><p class="hero-copy">Build strong foundations, create useful software projects, and grow one focused step at a time.</p><p class="current-position">Current position: <strong>${esc(position?.title||'Explore your foundations')}</strong></p>${link(position?topicLink(position):phaseURL('foundations'),'Continue Learning','button button-primary')}<p class="overview-progress">${progressText(CppTree.subjectProgress(catalog,progress,phases.flatMap(p=>p.subjectIds)))}</p><p class="assessment-note">${baseline?'Personalized from your 16-question diagnostic.':link('cpp.html#assessment','Take the diagnostic to personalize your priorities.')}</p></section>
        <section aria-labelledby="journey-title"><div class="journey-heading"><p class="eyebrow">YOUR DIRECTION, AT A GLANCE</p><h2 id="journey-title">Five stages. One clear journey.</h2><p class="muted">Study periods are approximate educational estimates, not guarantees of completion or employment.</p></div><div class="learning-timeline career-timeline">${phases.map((phase,i)=>{
            const sum=CppTree.subjectProgress(catalog,progress,phase.subjectIds);
            return `<article class="phase-card"><span class="stage-number">${String(i+1).padStart(2,'0')}</span><div><p class="stage-kicker">${phase.id==='ai-integration'?'PARALLEL TRACK':'CAREER STAGE '+(i+1)}</p><h3>${esc(phase.title)}</h3><p>${esc(phase.description)}</p><span class="phase-period">${esc(phase.period)}</span><p class="node-time">${progressText(sum)} · ${sum.total?'Introductory content available':'Planned content'}</p>${meter(sum,phase.title+' available lesson progress')}${link(phaseURL(phase.id),'Explore Stage','button button-secondary')}</div></article>`;
        }).join('')}</div></section><section class="optional-paths" aria-labelledby="optional-paths-title"><p class="eyebrow">CHOOSE YOUR DIRECTION LATER</p><h2 id="optional-paths-title">Optional specializations</h2><p class="muted">These are planned paths beyond the common software engineering foundations. None is required to complete the introductory lessons.</p>${optionalPaths.map(path=>`<a class="optional-path-card" href="${phaseURL(path.id)}"><strong>${esc(path.title)}</strong><span>Optional · Planned content · Explore path →</span></a>`).join('')}</section>`;
    }
    function stageView(phase) {
        document.title=phase.title+' - SkillBridge';
        root.innerHTML=`<nav class="breadcrumbs" aria-label="Breadcrumb">${link('#','Career Roadmap')}<span>/</span><span>${esc(phase.title)}</span></nav><section class="level-intro"><p class="eyebrow">${phase.optional?'OPTIONAL SPECIALIZATION · PLANNED':'SUBJECT ROADMAP'}</p><h1>${esc(phase.title)}</h1><p>${esc(phase.description)}</p><p class="muted">${esc(phase.period)}. Estimates vary with experience and practice.</p></section><div class="learning-timeline subject-timeline">${phase.subjectIds.map((id,i)=>{
            const subject=catalog.subjects.find(s=>s.id===id),topics=CppTree.subjectTopics(catalog,id);
            const sum=CppTree.subjectProgress(catalog,progress,[id]);
            const priorities=topics.filter(t=>rec(t)?.status?rec(t).priority:rec(t)?.correct<2).length;
            const assessed=topics.filter(t=>rec(t)).length;
            const time=topics.reduce((n,t)=>n+minutes(t),0);
            return `<article class="subject-card"><p class="stage-kicker">SUBJECT ${i+1}</p><h2>${esc(subject.title)}</h2><p class="node-time">${progressText(sum)}</p>${meter(sum,subject.title+' available lesson progress')}<div class="node-badges"><span class="node-badge">${sum.total?'Introductory lessons available':'Planned content'}</span><span class="node-badge ${priorities?'priority':''}">${priorities?priorities+' recommended topic(s)':assessed?'Optional revision':'Not assessed'}</span></div><p class="muted">Approx. ${Math.max(1,Math.round(time/60))} hours of study, checks and practice in this path.</p>${link(subjectURL(id),'Explore Subject','button button-secondary')}</article>`;
        }).join('')}</div>`;
    }
    function orderedTopics(subjectId) {
        const pending=CppTree.subjectTopics(catalog,subjectId),result=[],seen=new Set();
        function visit(t){if(seen.has(t.id))return;seen.add(t.id);t.prerequisites.forEach(id=>{const dependency=pending.find(x=>x.id===id);if(dependency)visit(dependency);});result.push(t);}
        pending.forEach(visit);return result;
    }
    function subjectView(subject) {
        const phase=phaseForSubject(subject.id);
        const topics=orderedTopics(subject.id),sum=CppTree.subjectProgress(catalog,progress,[subject.id]);
        document.title=subject.title+' learning path - SkillBridge';
        function nodes(items,offset=0){return items.map((t,i)=>`<li class="path-step"><span class="path-circle" aria-hidden="true">${progress[t.lessonId]?.check?.passed?'✓':offset+i+1}</span><a class="path-node" href="${topicLink(t)}"><strong>${esc(t.title)}</strong>${badges(stateBadges(t))}<span class="node-time">Approx. ${minutes(t)} min · ${t.lessonId?'Lesson + check + practice':'Planned lesson'}</span>${practice(t)?'<span class="practice-note">Practical exercise attempted (saved, unverified)</span>':''}<span class="node-action">${t.lessonId?'View lesson node':'Preview planned topic'} →</span></a></li>`).join('');}
        const chapters=[];for(let i=0;i<topics.length;i+=4)chapters.push(topics.slice(i,i+4));
        root.innerHTML=`<nav class="breadcrumbs" aria-label="Breadcrumb">${link('#','Career Roadmap')}<span>/</span>${phase?link(phaseURL(phase.id),phase.title):''}<span>/</span><span>${esc(subject.title)}</span></nav><section class="level-intro"><p class="eyebrow">SUBJECT LEARNING PATH</p><h1>${esc(subject.title)}</h1><p>Follow the connected nodes, or revisit any available lesson.</p><strong>${progressText(sum)}</strong>${meter(sum,subject.title+' available lesson progress')}<p class="muted">Completion counts distinct implemented lessons studied with a passed knowledge check. Planned content is excluded; this is not competency mastery.</p></section><section aria-label="Topic progression" class="subject-path">${chapters.length>1?chapters.map((items,i)=>`<details class="path-chapter" name="subject-chapters" ${i===0?'open':''}><summary>Chapter ${i+1} · ${i===0?'Core concepts':'Next concepts'}</summary><ol class="connected-path">${nodes(items,i*4)}</ol></details>`).join(''):'<ol class="connected-path">'+nodes(topics)+'</ol>'}
        ${catalog.milestones.filter(p=>catalog.projectSubjects[p.id]===subject.id).map(p=>`<a class="project-node" href="#project=${p.id}"><span class="project-symbol" aria-hidden="true">◇</span><span><span class="stage-kicker">PROJECT MILESTONE · PLANNED</span><strong>${esc(p.title)}</strong><span>Approx. ${p.estimateHours.join('–')} hours · Preview project</span></span></a>`).join('')}</section>`;
        root.querySelectorAll('.path-chapter').forEach(chapter=>chapter.addEventListener('toggle',()=>{if(chapter.open)root.querySelectorAll('.path-chapter').forEach(other=>{if(other!==chapter)other.open=false;});}));
    }
    function detail(topic) {
        document.title=topic.title+' — SkillBridge';
        const subject=CppTree.subjectForTopic(catalog,topic);
        const stage=phaseForSubject(subject.id);
        const recommendation=rec(topic);
        const lesson=topic.lessonId?cppLessonContent(topic.lessonId):null;
        const p=topic.lessonId?progress[topic.lessonId]:null;
        const ready=!!(p?.studiedAt && p?.check);
        const next=topic.lessonId?(p?.check?.passed?'practice':p?.studiedAt?'check':'lesson'):null;
        root.innerHTML=`<nav class="breadcrumbs" aria-label="Breadcrumb">${link('#','Career Roadmap')}<span>/</span>${stage?link(phaseURL(stage.id),stage.title):''}<span>/</span>${link(subjectURL(subject.id),subject.title)}</nav><section class="topic-detail"><p class="eyebrow">${esc(subject.title)}</p><h1>${esc(topic.title)}</h1>${badges(stateBadges(topic))}<p class="detail-lead">${esc(topic.summary || (lesson?lesson.objectives.join(' '):'This topic is part of the planned software engineering curriculum.'))}</p>
            <section class="recommendation-box"><h2>Why this topic?</h2><p>${esc(recommendation?.reason || 'Not assessed at topic level. Explore this topic as part of your general career journey.')}</p>${topic.coverage==='partial'?`<p><strong>Partial coverage:</strong> ${esc(topic.coverageNote)}</p>${catalog.relatedTopics?.[topic.id]?`<p>Continue with the full lesson: ${link('#topic='+catalog.relatedTopics[topic.id],topicTitle(catalog.relatedTopics[topic.id]))}</p>`:''}`:''}</section>
            <h2>Before you begin</h2><p>${topic.prerequisites.length?topic.prerequisites.map(id=>link('#topic='+id,topicTitle(id))).join(' · '):'No prerequisites in this introductory catalog.'}</p><p class="muted">Prerequisites guide the sequence. Available introductory lessons remain accessible.</p>
            <h2>Approximate effort</h2><p>${topic.estimateMinutes.study} min study · ${topic.estimateMinutes.check} min knowledge check · ${topic.estimateMinutes.practice} min practice. Estimates are guidance, not a guarantee.</p>
            <h2>Available activities</h2>${lesson?`<ul class="activity-list"><li>Guided lesson — ${esc(p?.studiedAt?'Studied':p?.openedAt?'Opened':'Not started')}</li><li>Two-question check — ${esc(p?.check?(p.check.passed?'Passed':'Completed; not passed'):'Not completed')}</li><li>Practical exercise — ${practice(topic)?'Saved attempt (not verified)':'No saved attempt found'}</li><li>AI feedback — advisory; code and commands are not executed</li></ul>${link(lessonURL(topic,next),next==='practice'?'Continue to practical exercise':next==='check'?'Check your understanding':'Open guided lesson','button button-primary')}${ready?link(lessonURL(topic,'practice'),'Open practice','button button-secondary'):''}${p?.check&&!p.check.passed?`<p class="check-not-passed-note">Your last knowledge check was ${p.check.score}/${p.check.total}. Answer both questions correctly to count this lesson as completed on your roadmap.</p>`:''}<p class="muted">${topic.coverage==='partial'?'Completing this related lesson does not complete all content in this topic.':'Lesson completion means studied and check passed; it does not prove mastery.'}</p>`:`<div class="planned-box"><h3>Planned content</h3><p>No lesson or exercise is available for this topic yet. It remains visible so you can see where your journey leads.</p>${link('#','Return to available learning','button button-secondary')}</div>`}
            <p>${link(subjectURL(subject.id),'Back to '+subject.title+' learning path')}</p></section>`;
    }
    function projectDetail(project) {
        const projectSubject=catalog.subjects.find(s=>s.id===catalog.projectSubjects[project.id]);
        document.title=project.title+' — SkillBridge';
        root.innerHTML=`<nav class="breadcrumbs" aria-label="Breadcrumb">${link('#','Career Roadmap')}<span>/</span>${projectSubject?link(subjectURL(projectSubject.id),projectSubject.title):''}<span>/</span><span>Project preview</span></nav><section class="topic-detail"><p class="eyebrow">◇ PROJECT MILESTONE · PLANNED</p><h1>${esc(project.title)}</h1><p class="detail-lead">${esc(project.description || 'Apply the stage’s concepts in a practical application, with tests, version history and an explanation of your decisions.')}</p><div class="planned-box"><h2>Project brief coming later</h2><p>This is a curriculum milestone, not an available assignment. No completion is awarded from lesson progress.</p></div><h2>Preparation</h2><p>${project.prerequisites.length?project.prerequisites.map(id=>link('#topic='+id,topicTitle(id))).join(' · '):'Complete the relevant subjects before taking on this project.'}</p><p>Approximate project effort: ${project.estimateHours.join('–')} hours.</p>${link('#','← Return to roadmap','button button-secondary')}</section>`;
    }
    function route(focus=false) {
        load();
        const params=new URLSearchParams(location.hash.slice(1));
        const topic=all.find(t=>t.id===params.get('topic'));
        const project=catalog.milestones.find(p=>p.id===params.get('project'));
        const phase=phaseRoutes.find(p=>p.id===params.get('stage'));
        const subject=catalog.subjects.find(s=>s.id===params.get('subject')&&phaseForSubject(s.id));
        if(topic)detail(topic);else if(project)projectDetail(project);else if(subject)subjectView(subject);else if(phase)stageView(phase);else {
            overview();
            if(params.has('topic')||params.has('project')||params.has('stage')||params.has('subject'))warning.textContent='That roadmap item was not found. Choose an item below.';
        }
        if(focus){document.querySelector('#tree-main').focus();window.scrollTo({top:0,behavior:'instant'});}
    }
    window.addEventListener('hashchange',()=>route(true));
    window.addEventListener('pageshow',()=>route());
    window.addEventListener('storage',()=>route());
    route();
})();
