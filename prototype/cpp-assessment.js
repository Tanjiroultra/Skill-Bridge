// Shared pure model: loaded as a classic browser script and imported by the Node service.
const CppAssessment = (() => {
    const curriculum = typeof module !== 'undefined' ? require('./careers/cpp-curriculum.js') : CPP_CURRICULUM;
    const bank = typeof module !== 'undefined' ? require('./careers/cpp-diagnostic-bank.js') : CPP_DIAGNOSTIC_BANK;
    const key = 'skillbridge.cpp.assessments.v2';
    const validRatings = ratings => ratings && typeof ratings === 'object' && !Array.isArray(ratings) && Object.keys(ratings).length === 4 && curriculum.competencies.every(c => [0,1,2,3].includes(ratings[c.id]));
    function score(form, answers, ratings, baselineId = null) {
        if (!Object.hasOwn(bank, form) || !validRatings(ratings)) throw Error('Save all four confidence ratings first.');
        const missing = bank[form].filter(q => !Number.isInteger(answers?.[q.id]) || answers[q.id] < 0 || answers[q.id] >= q.options.length);
        if (missing.length) throw Error(`Answer all 16 questions. Missing or invalid: ${missing.map(q => bank[form].indexOf(q)+1).join(', ')}.`);
        if (form === 'followup' && (typeof baselineId !== 'string' || !baselineId)) throw Error('A compatible expanded baseline is required.');
        const results = bank[form].map(q => ({ questionId:q.id, itemVersion:q.itemVersion, topicId:q.topicId, competencyId:q.competencyId, answerIndex:answers[q.id], isCorrect:answers[q.id] === q.correctIndex }));
        return { assessmentVersion:2, questionBankVersion:'cpp-diagnostic-2.0', careerId:'cpp', form,
            id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            baselineId, ratings:{...ratings}, results, score:results.filter(r=>r.isCorrect).length, totalQuestions:16, completedAt:new Date().toISOString() };
    }
    function valid(record) {
        if (!record || record.assessmentVersion !== 2 || record.questionBankVersion !== 'cpp-diagnostic-2.0' || record.careerId !== 'cpp' ||
            !Object.hasOwn(bank, record.form) || typeof record.id !== 'string' || !record.id || !validRatings(record.ratings) || record.totalQuestions !== 16 ||
            typeof record.completedAt !== 'string' || !Number.isFinite(Date.parse(record.completedAt)) || !Array.isArray(record.results) || record.results.length !== 16 ||
            (record.form === 'baseline' ? record.baselineId !== null : typeof record.baselineId !== 'string' || !record.baselineId)) return false;
        return bank[record.form].every(q => {
            const matches = record.results.filter(r=>r && r.questionId===q.id);
            const r = matches[0];
            return matches.length===1 && r.itemVersion===q.itemVersion && r.topicId===q.topicId && r.competencyId===q.competencyId &&
                Number.isInteger(r.answerIndex) && r.answerIndex>=0 && r.answerIndex<q.options.length && r.isCorrect===(r.answerIndex===q.correctIndex);
        }) && record.score===record.results.filter(r=>r.isCorrect).length;
    }
    function evidence(record) {
        if (!valid(record)) throw Error('Invalid expanded assessment record.');
        const summarize = (id, field) => {
            const rows=record.results.filter(r=>r[field]===id);
            return {id, correct:rows.filter(r=>r.isCorrect).length, total:rows.length};
        };
        return {competencies:curriculum.competencies.map(c=>summarize(c.id,'competencyId')), topics:curriculum.topics.map(t=>summarize(t.id,'topicId'))};
    }
    function recommendations(record) {
        const totals=evidence(record).topics;
        const ranked=curriculum.topics.map(topic=>{
            const count=totals.find(t=>t.id===topic.id); const confidence=record.ratings[topic.competencyId];
            return {...topic, correct:count.correct, total:count.total, confidence,
                reason:`${count.correct}/2 correct: ${count.correct===0?'prioritize introductory study':count.correct===1?'targeted practice recommended':'positive initial evidence; optional revision'}. `+
                    (count.correct<2 && confidence===3 ? 'Your confidence is high, but these answers suggest reviewing this topic. ' : `Competency confidence: ${confidence}/3. `)+
                    'Two answers do not establish mastery.'};
        }).sort((a,b)=>a.correct-b.correct || a.confidence-b.confidence || a.id.localeCompare(b.id));
        // Stable topological traversal: prerequisites precede dependents, even when unimplemented.
        const ordered=[]; const seen=new Set();
        function visit(t) { if(seen.has(t.id)) return; seen.add(t.id); t.prerequisites.forEach(id=>visit(ranked.find(r=>r.id===id))); ordered.push(t); }
        ranked.forEach(visit); return ordered;
    }
    function compatible(base, followup) {
        return valid(base) && valid(followup) && base.form==='baseline' && followup.form==='followup' && followup.baselineId===base.id &&
            base.assessmentVersion===followup.assessmentVersion && base.questionBankVersion===followup.questionBankVersion && Date.parse(followup.completedAt)>=Date.parse(base.completedAt);
    }
    function read(storage=localStorage) {
        const raw=storage.getItem(key); if(raw===null) return [];
        const records=JSON.parse(raw);
        if(!Array.isArray(records) || !records.every(valid) || new Set(records.map(r=>r.id)).size!==records.length ||
            records.some(r=>r.form==='followup' && !records.some(b=>compatible(b,r)))) throw Error('Saved expanded assessments are invalid. Existing data was kept.');
        return records;
    }
    function append(record, storage=localStorage) {
        const records=read(storage);
        if(!valid(record) || records.some(r=>r.id===record.id) || (record.form==='followup' && !records.some(b=>compatible(b,record)))) throw Error('Invalid or incompatible assessment.');
        storage.setItem(key,JSON.stringify([...records,record])); return record;
    }
    const latestBaseline = records => records.filter(r=>r.form==='baseline').at(-1) || null;
    return {key,bank,curriculum,validRatings,score,valid,evidence,recommendations,compatible,read,append,latestBaseline};
})();
if (typeof module !== 'undefined') module.exports = CppAssessment;
