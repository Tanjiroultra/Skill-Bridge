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
        const completed = ids.filter(id => progress[id]?.studiedAt && progress[id]?.check?.passed).length;
        return {completed, total: ids.length};
    }
    function topicState(topic, progress, recommendation, currentTopic) {
        const p = topic.lessonId ? progress[topic.lessonId] : null;
        const badges = [];
        if (!topic.lessonId) badges.push('Future content');
        else if (topic.coverage === 'partial') badges.push('Partial lesson');
        if (recommendation) badges.push(recommendation.status ? ({recommended:'Recommended',optional:'Optional revision',deprioritized:'Foundations deprioritized',unassessed:'Not assessed'})[recommendation.status] : recommendation.correct < 2 ? 'Recommended' : 'Optional revision');
        if (p?.studiedAt && p?.check?.passed) badges.push(topic.coverage === 'partial' ? 'Related lesson completed' : 'Lesson completed');
        else if (p?.openedAt) badges.push('Currently studying');
        else badges.push('Not started');
        if (p?.studiedAt) badges.push('Lesson studied');
        if (p?.check) badges.push(p.check.passed ? 'Knowledge check passed' : 'Knowledge check completed');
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
        return {completed:ids.filter(id=>progress[id]?.studiedAt&&progress[id]?.check?.passed).length,total:ids.length};
    }
    return {stateKey, readState, saveState, topics, lessonSummary, topicState, practiceSaved,subjectTopics,subjectForTopic,subjectProgress};
})();
if (typeof module !== 'undefined') module.exports = CppTree;
