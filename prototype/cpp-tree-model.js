const CppTree = (() => {
    const stateKey = 'skillbridge.cpp.tree.v1';
    function readState(storage) {
        const raw = storage.getItem(stateKey);
        if (raw === null) return {};
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object' || Array.isArray(data) ||
            ['currentTopic', 'expandedStage'].some(k => data[k] !== undefined && typeof data[k] !== 'string')) throw Error('Invalid roadmap preferences');
        return data;
    }
    function saveState(storage, patch) {
        const data = {...readState(storage), ...patch};
        storage.setItem(stateKey, JSON.stringify(data));
        return data;
    }
    function topics(catalog) { return [...catalog.topics, ...(catalog.futureTopics || [])]; }
    function lessonSummary(catalog, progress, stageId) {
        const ids = [...new Set(catalog.topics.filter(t => !stageId || catalog.subjects.find(s => s.id === t.subjectId)?.stageId === stageId).map(t => t.lessonId).filter(Boolean))];
        const completed = ids.filter(id => progressStatus(progress[id]) === 'completed').length;
        return {completed, total: ids.length};
    }
    // One progress status per lesson, so chips never contradict each other.
    function progressStatus(p) {
        if (p?.studiedAt && p?.check?.passed) return 'completed';
        if (p?.check) return 'check-not-passed';
        if (p?.studiedAt) return 'studied';
        if (p?.openedAt) return 'in-progress';
        return 'not-started';
    }
    function topicState(topic, progress, recommendation, currentTopic) {
        const p = topic.lessonId ? progress[topic.lessonId] : null;
        const badges = [];
        if (!topic.lessonId) badges.push('Future content');
        else if (topic.coverage === 'partial') badges.push('Partial lesson');
        if (recommendation) badges.push(recommendation.status ? ({recommended:'Recommended',optional:'Optional revision',deprioritized:'Foundations deprioritized',unassessed:'Not assessed'})[recommendation.status] : recommendation.correct < 2 ? 'Recommended' : 'Optional revision');
        badges.push(({
            completed: topic.coverage === 'partial' ? 'Related lesson completed' : 'Lesson completed',
            'check-not-passed': 'Check not passed yet',
            studied: 'Lesson studied',
            'in-progress': 'Currently studying',
            'not-started': 'Not started'
        })[progressStatus(p)]);
        if (currentTopic === topic.id) badges.push('Current position');
        return badges;
    }
    function practiceSaved(topic, storage) {
        if (!topic.lessonId) return false;
        const parse = key => JSON.parse(storage.getItem(key));
        const local = parse('skillbridge.cpp.lessonWork.' + topic.lessonId + '.v1');
        if (local?.solutions && Object.values(local.solutions).some(v => typeof v === 'string' && v.trim())) return true;
        const plan = parse('skillbridge.cpp.aiPlan.v1')?.plan;
        const work = parse('skillbridge.cpp.work.v1');
        if (!plan || !Array.isArray(plan.tasks) || work?.planSignature !== JSON.stringify(plan)) return false;
        return plan.tasks.some((t,i) => t?.skill_id === topic.lessonId && typeof work.solutions?.[i] === 'string' && work.solutions[i].trim());
    }
    function subjectTopics(catalog, id) {
        const ids=catalog.subjectTopicIds?.[id];
        return ids ? ids.map(topicId=>topics(catalog).find(t=>t.id===topicId)).filter(Boolean) : topics(catalog).filter(t=>t.subjectId===id);
    }
    function subjectForTopic(catalog, topic) {
        return catalog.subjects.find(s=>catalog.subjectTopicIds?.[s.id]?.includes(topic.id)) || catalog.subjects.find(s=>s.id===topic.subjectId);
    }
    function subjectProgress(catalog, progress, subjectIds) {
        const ids=[...new Set(subjectIds.flatMap(id=>subjectTopics(catalog,id)).map(t=>t.lessonId).filter(Boolean))];
        const completed=ids.filter(id=>progressStatus(progress[id])==='completed').length;
        const inProgress=ids.filter(id=>!['completed','not-started'].includes(progressStatus(progress[id]))).length;
        return {completed,inProgress,total:ids.length};
    }
    // Lessons in roadmap order (stage -> subject -> topic), used for Previous / Next lesson.
    function lessonSequence(catalog) {
        const seen=new Set(),sequence=[];
        for (const phase of catalog.careerPath.phases) for (const id of phase.subjectIds) for (const t of subjectTopics(catalog,id)) {
            if (!t.lessonId || t.coverage==='partial' || seen.has(t.id)) continue;
            seen.add(t.id); sequence.push(t);
        }
        return sequence;
    }
    function lessonTopic(catalog, lessonId, topicId) {
        const all=topics(catalog);
        return all.find(t=>t.id===topicId && t.lessonId===lessonId) || all.find(t=>t.lessonId===lessonId && t.coverage==='introductory') || null;
    }
    function lessonNeighbours(catalog, lessonId, topicId) {
        const sequence=lessonSequence(catalog);
        let i=sequence.findIndex(t=>t.id===topicId && t.lessonId===lessonId);
        if (i<0) i=sequence.findIndex(t=>t.lessonId===lessonId);
        return i<0 ? {previous:null,next:null} : {previous:sequence[i-1]||null,next:sequence[i+1]||null};
    }
    const lessonURL = (t, view='lesson') => `cpp-lesson.html?skill=${encodeURIComponent(t.lessonId)}&topic=${encodeURIComponent(t.id)}#${view}`;
    return {stateKey, readState, saveState, topics, lessonSummary, progressStatus, topicState, practiceSaved,subjectTopics,subjectForTopic,subjectProgress,lessonSequence,lessonTopic,lessonNeighbours,lessonURL};
})();
if (typeof module !== 'undefined') module.exports = CppTree;
