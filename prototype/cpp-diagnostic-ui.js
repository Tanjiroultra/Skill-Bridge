function renderCppTopicRecommendations(baseline, output, status) {
    let progress={};
    try { progress=readCppLearning(); } catch { /* Preserve malformed lesson storage; lesson UI reports it. */ }
    status.textContent='Recommended topics from your latest saved expanded baseline. Prerequisites appear before dependent topics; confidence breaks otherwise similar priorities. Planned topics remain visible.';
    const ranked=baseline.assessmentVersion===3?CppAdaptive.recommendations(baseline):CppAssessment.recommendations(baseline);
    if(baseline.assessmentVersion===3)status.textContent='Adaptive evidence: recommendations reflect observed difficulty and gaps. Unseen topics remain unassessed. No assessment result marks a lesson completed. Planned content remains visible.';
    ranked.forEach(topic=>{
        const card=document.createElement('article'); card.className='skill-card';
        const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;card.appendChild(el);return el;};
        add('h3',topic.title);
        add('p',topic.reason);
        add('p',`Prerequisites: ${topic.prerequisites.map(id=>ranked.find(t=>t.id===id).title).join(', ') || 'None in this introductory catalog'}.`);
        add('p',`Estimated study/check/practice: ${topic.estimateMinutes.study}/${topic.estimateMinutes.check}/${topic.estimateMinutes.practice} minutes (planning estimate).`);
        if(topic.lessonId) {
            add('p',topic.coverage==='partial' ? 'Partial lesson available. '+topic.coverageNote : 'Introductory lesson available.');
            add('p','Linked lesson progress: '+cppLearningState(progress[topic.lessonId])+'. This does not certify the whole topic.');
            const link=add('a',topic.coverage==='partial'?'Open related introductory lesson':'Open guided lesson');
            link.href='cpp-lesson.html?skill='+topic.lessonId; link.className='button button-primary';
        } else add('p','Learning content planned — no lesson is implemented for this topic yet.');
        output.appendChild(card);
    });
}

(() => {
    const el=id=>document.getElementById(id);
    const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function renderQuestions(form, root) {
        root.innerHTML=CppAssessment.curriculum.competencies.map(c=>`<section class="diagnostic-group"><h3>${escape(c.title)}</h3>${CppAssessment.bank[form].filter(q=>q.competencyId===c.id).map(q=>{
            const n=CppAssessment.bank[form].indexOf(q)+1;
            return `<fieldset class="skill-card"><legend>Question ${n} · ${q.difficulty}</legend><pre class="diagnostic-code">${escape(q.question)}</pre><div class="lesson-options">${q.options.map((option,i)=>`<label><input type="radio" name="${q.id}" value="${i}"><span>${escape(option)}</span></label>`).join('')}</div></fieldset>`;
        }).join('')}</section>`).join('');
    }
    function answers(form, root) {return Object.fromEntries(CppAssessment.bank[form].map(q=>[q.id,root.querySelector(`input[name="${q.id}"]:checked`)]).filter(([,input])=>input).map(([id,input])=>[id,Number(input.value)]));}
    function report(record, output) {
        const evidence=CppAssessment.evidence(record);
        output.innerHTML=`<h3>${record.form==='baseline'?'Baseline':'Follow-up'}: ${record.score}/16</h3><p>Saved ${escape(new Date(record.completedAt).toLocaleString())}. Two questions per topic provide preliminary evidence only.</p>`+
            evidence.competencies.map(c=>`<p>${escape(CppAssessment.curriculum.competencies.find(x=>x.id===c.id).title)}: ${c.correct}/${c.total}</p>`).join('')+
            evidence.topics.map(t=>`<p>${escape(CppAssessment.curriculum.topics.find(x=>x.id===t.id).title)}: ${t.correct}/2</p>`).join('')+
            `<details><summary>Answer feedback</summary>${CppAssessment.bank[record.form].map(q=>{const result=record.results.find(r=>r.questionId===q.id);return `<p><strong>${escape(q.id)}: ${result.isCorrect?'Correct':'Incorrect'}</strong><br>Your answer: ${escape(q.options[result.answerIndex])}<br>${escape(q.explanation)}</p>`;}).join('')}</details>`;
    }
    const baselineForm=el('cpp-assessment-form');
    const followupForm=el('expanded-followup-form');
    renderQuestions('baseline',el('cpp-questions'));
    renderQuestions('followup',el('expanded-followup-questions'));
    // The follow-up is compared with the fixed 16-question diagnostic (not the adaptive one).
    // Without that baseline a submit can only fail, so explain it up front instead of showing the form.
    const gate=document.createElement('div');gate.id='expanded-followup-gate';gate.className='followup-gate';gate.setAttribute('role','status');gate.hidden=true;
    gate.innerHTML='<p><strong>Take the fixed diagnostic first.</strong> This follow-up compares your answers with the fixed 16-question diagnostic, and you have not completed it yet (save your four skill ratings at the top of that page first). The adaptive assessment uses different questions, so it cannot be compared here.</p><a class="button button-primary" href="#fixed-diagnostic">Go to the fixed diagnostic</a>';
    followupForm.before(gate);
    function meter(form, root, status) {
        const count=Object.keys(answers(form,root)).length;
        el(status).textContent=`${count}/16 questions answered. Answer every question before submitting.`;
        if(form==='baseline') el('diagnostic-meter').value=count;
    }
    baselineForm.addEventListener('change',()=>meter('baseline',baselineForm,'diagnostic-progress'));
    followupForm.addEventListener('change',()=>meter('followup',followupForm,'expanded-followup-progress'));
    meter('baseline',baselineForm,'diagnostic-progress'); meter('followup',followupForm,'expanded-followup-progress');
    function restore() {
        const records=CppAssessment.read(); const selected=el('expanded-baseline-select').value;
        const bases=records.filter(r=>r.form==='baseline');
        el('expanded-baseline-select').replaceChildren();
        bases.forEach(base=>{const option=document.createElement('option');option.value=base.id;option.textContent=`${new Date(base.completedAt).toLocaleString()} — ${base.score}/16`;el('expanded-baseline-select').appendChild(option);});
        el('expanded-baseline-select').value=bases.some(b=>b.id===selected)?selected:(bases.at(-1)?.id || '');
        gate.hidden=bases.length>0;followupForm.hidden=!bases.length;el('expanded-followup-progress').hidden=!bases.length;
        el('expanded-baseline-select').hidden=!bases.length;const selectLabel=document.querySelector('label[for="expanded-baseline-select"]');if(selectLabel)selectLabel.hidden=!bases.length;
        if(bases.length) report(bases.at(-1),el('cpp-assessment-result'));
        compare(records);
    }
    function compare(records) {
        const base=records.find(r=>r.id===el('expanded-baseline-select').value);
        const matches=base?records.filter(r=>CppAssessment.compatible(base,r)):[];
        el('expanded-comparison').replaceChildren();
        el('expanded-followup-result').replaceChildren();
        if(!matches.length){el('expanded-comparison').textContent=base?'No compatible follow-up yet for this baseline.':'Complete the expanded baseline to begin a separate comparison series.';return;}
        const latest=matches.at(-1), first=matches[0];
        const b=CppAssessment.evidence(base), f=CppAssessment.evidence(latest);
        const signed=n=>n>0?'+'+n:String(n);
        el('expanded-comparison').innerHTML=`<h3>Expanded comparison</h3><p>Baseline ${base.score}/16 · First follow-up ${first.score}/16 · Latest ${latest.score}/16 · Change ${signed(latest.score-base.score)}. ${matches.length} follow-up attempt(s) retained.</p>`+b.topics.map(t=>`<p>${escape(CppAssessment.curriculum.topics.find(x=>x.id===t.id).title)}: ${t.correct}/2 → ${f.topics.find(x=>x.id===t.id).correct}/2 (${signed(f.topics.find(x=>x.id===t.id).correct-t.correct)})</p>`).join('')+'<p>Different questions are not necessarily equally difficult. Practice, feedback and retries can affect scores; changes do not prove learning gains.</p>';
        report(latest,el('expanded-followup-result'));
    }
    baselineForm.addEventListener('submit',event=>{
        event.preventDefault();
        try {
            const saved=JSON.parse(localStorage.getItem('skillbridge.cpp.ratings.v1'));
            const result=CppAssessment.score('baseline',answers('baseline',baselineForm),saved?.ratings);
            CppAssessment.append(result); el('expanded-baseline-select').value=''; restore(); renderCppSubjectRoadmap(); document.dispatchEvent(new CustomEvent('cpp-assessment-saved',{detail:'baseline'}));
        } catch(error) {el('cpp-assessment-result').textContent=error.message+' No existing records were changed.';}
    });
    followupForm.addEventListener('submit',event=>{
        event.preventDefault();
        try {
            const records=CppAssessment.read();const base=records.find(r=>r.id===el('expanded-baseline-select').value && r.form==='baseline');
            if(!base) throw Error('Complete an expanded baseline first.');
            CppAssessment.append(CppAssessment.score('followup',answers('followup',followupForm),base.ratings,base.id));restore(); document.dispatchEvent(new CustomEvent('cpp-assessment-saved',{detail:'followup'}));
        } catch(error){el('expanded-followup-result').textContent=error.message+' No existing records were changed.';}
    });
    el('expanded-baseline-select').addEventListener('change',()=>{el('expanded-followup-result').replaceChildren();try{compare(CppAssessment.read());}catch(error){el('expanded-comparison').textContent=error.message;}});
    try {
        el('legacy-followup-section').hidden=localStorage.getItem('skillbridge.cpp.baseline.v1')===null;
        restore(); renderCppSubjectRoadmap();
    } catch(error){el('cpp-assessment-result').textContent=error.message;}
})();
