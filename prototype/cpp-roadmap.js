function renderCppSubjectRoadmap() {
    const output = document.querySelector("#cpp-plan-output");
    const status = document.querySelector("#cpp-plan-status");
    output.replaceChildren();
    if(typeof CppAdaptive!=='undefined') {
        try {
            const adaptive=CppAdaptive.latest();
            if(adaptive){renderCppTopicRecommendations(adaptive,output,status);return;}
        }catch {status.textContent='Adaptive assessment data could not be read. Existing records were kept.';return;}
    }
    if (typeof CppAssessment !== 'undefined') {
        try {
            const baseline = CppAssessment.latestBaseline(CppAssessment.read());
            if (baseline) { renderCppTopicRecommendations(baseline, output, status); return; }
        } catch (error) { status.textContent = error.message; return; }
    }
    try {
        const ratings = JSON.parse(localStorage.getItem("skillbridge.cpp.ratings.v1"));
        const baseline = JSON.parse(localStorage.getItem("skillbridge.cpp.baseline.v1"));
        const recommendations = cppRecommendations(ratings?.ratings, baseline);
        if (!recommendations.length) {
            status.textContent = "Save all four self-ratings and complete your baseline assessment to see your subject roadmap.";
            return;
        }
        let progress = {};
        let warning = "";
        try { progress = readCppLearning(); }
        catch { warning = " Saved lesson progress could not be read; existing records were kept."; }
        status.textContent = "Based on your original saved baseline and saved self-ratings. Study → check understanding → practise → request AI feedback → follow-up. One question per competency is only a preliminary signal." + warning;
        recommendations.forEach((item, index) => {
            const lesson = CPP_LESSONS[item.id];
            const skill = CPP_CAREER.skills.find(s => s.id === item.id);
            const card = document.createElement("article");
            card.className = "skill-card";
            const title = document.createElement("h3");
            title.textContent = `${index + 1}. ${skill.name} — ${item.recommended ? "Recommended" : "Optional revision"}`;
            const reason = document.createElement("p"); reason.textContent = item.reason;
            const topic = document.createElement("p"); topic.textContent = "Lesson: " + lesson.title;
            const state = document.createElement("p"); state.textContent = "Progress: " + cppLearningState(progress[item.id]);
            const link = document.createElement("a");
            link.className = "button button-primary";
            link.href = "cpp-lesson.html?skill=" + item.id;
            link.textContent = progress[item.id]?.openedAt ? "Continue lesson" : "Open guided lesson";
            card.append(title, reason, topic, state, link);
            output.appendChild(card);
        });
    } catch {
        status.textContent = "Unable to read saved assessment data. Existing records have been kept.";
    }
}

document.querySelector("#save-cpp-ratings").addEventListener("click", renderCppSubjectRoadmap);
document.querySelector("#cpp-assessment-form").addEventListener("submit", renderCppSubjectRoadmap);
window.addEventListener("pageshow", renderCppSubjectRoadmap);
window.addEventListener("storage", renderCppSubjectRoadmap);
document.addEventListener('cpp-adaptive-saved',renderCppSubjectRoadmap);
renderCppSubjectRoadmap();
