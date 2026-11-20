(() => {
    const id = new URLSearchParams(window.location.search).get("skill");
    const lesson = Object.hasOwn(CPP_LESSONS, id) ? CPP_LESSONS[id] : null;
    const root = document.querySelector("#cpp-lesson-content");
    const storageStatus = document.querySelector("#lesson-storage-status");
    function element(tag, text, parent, className) {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        if (parent) parent.appendChild(node);
        return node;
    }
    function list(title, values) {
        const section = element("section", "", root, "lesson-block");
        element("h2", title, section);
        const ul = element("ul", "", section);
        values.forEach(value => element("li", value, ul));
    }
    if (!lesson) {
        element("h1", "Lesson not found", root);
        element("p", "Choose one of the four subjects from your C++ roadmap.", root);
        return;
    }
    document.title = lesson.title + " — SkillBridge";
    element("p", "INTRODUCTORY LESSON · About 10–15 minutes", root);
    element("h1", lesson.title, root);
    list("Learning objectives", lesson.objectives);
    lesson.blocks.forEach(block => {
        const section = element("section", "", root, "lesson-block");
        element("h2", block.title, section);
        element("p", block.text, section);
        if (block.code) element("code", block.code, element("pre", "", section));
    });
    list("Common mistakes", lesson.mistakes);
    list("Key takeaways", lesson.takeaways);
    document.querySelector("#cpp-lesson-actions").hidden = false;
    const questions = document.querySelector("#lesson-questions");
    lesson.questions.forEach((q, i) => {
        const field = element("fieldset", "", questions, "lesson-check");
        element("legend", `${i + 1}. ${q.prompt}`, field);
        const options = element("div", "", field, "lesson-options");
        q.options.forEach((option, n) => {
            const label = element("label", "", options);
            const radio = document.createElement("input");
            radio.type = "radio"; radio.name = `check-${i}`; radio.value = String(n);
            label.appendChild(radio); element("span", option, label);
        });
    });
    let record = {};
    let practiceRendered = false;
    function showFeedback(check) {
        const output = document.querySelector("#lesson-check-feedback");
        output.replaceChildren();
        element("h3", `${check.score}/${check.total} — ${check.passed ? "Passed" : "Completed; not yet passed"}`, output);
        lesson.questions.forEach((q, i) => {
            element("p", `${i + 1}. ${check.answers[i] === q.answer ? "Correct" : "Incorrect"}. ${q.explanation}`, output);
        });
        document.querySelector("#retry-check").hidden = false;
    }
    function renderPractice() {
        const section = document.querySelector("#lesson-practice");
        section.hidden = !record.studiedAt || !record.check;
        if (section.hidden) return;
        document.querySelector("#practice-guidance").textContent = record.check.passed
            ? "You passed the knowledge check. Apply the concept in the exercise below; run C++ tests or Git commands yourself in an appropriate local practice environment."
            : "You completed the check but have not passed yet. Review the explanations and retry. You can also use the exercise below to explore the concept.";
        if (practiceRendered) return;
        // Reuse the exact saved AI plan/signature/index to preserve its existing solutions.
        let plan = { summary: "Guided practice", tasks: [lesson.exercise] };
        let index = 0;
        let key = "skillbridge.cpp.lessonWork." + id + ".v1";
        let source = "This static exercise is available without generating an AI plan. AI feedback requires the configured server.";
        try {
            const saved = JSON.parse(localStorage.getItem("skillbridge.cpp.aiPlan.v1"));
            if (saved?.plan && Array.isArray(saved.plan.tasks) && saved.plan.tasks.length === 3 &&
                saved.plan.tasks.every(t => t && Object.hasOwn(CPP_LESSONS, t.skill_id) &&
                    [t.title, t.detail, t.proof].every(v => typeof v === "string"))) {
                const match = saved.plan.tasks.findIndex(t => t.skill_id === id);
                if (match !== -1) {
                    plan = saved.plan; index = match; key = "skillbridge.cpp.work.v1";
                    source = "This is your saved AI exercise for this competency. Its solution is shared with your existing AI workspace.";
                }
            }
        } catch { source += " Your saved AI plan could not be read; it has been kept."; }
        document.querySelector("#practice-source").textContent = source;
        const output = document.querySelector("#lesson-exercise-output");
        plan.tasks.forEach((task, n) => {
            const card = element("article", "", output, "skill-card");
            card.hidden = n !== index;
            element("h3", task.title, card);
            element("p", task.detail, card).style.whiteSpace = "pre-wrap";
            element("p", "Deliverable: " + task.proof, card);
        });
        addCppWorkspaces(plan, output, key);
        practiceRendered = true;
    }
    function refresh() {
        document.querySelector("#learning-state").textContent = "Progress: " + cppLearningState(record);
        document.querySelector("#lesson-check-fields").disabled = !record.studiedAt;
        if (record.check) {
            record.check.answers.forEach((answer, i) => {
                const input = questions.querySelector(`input[name="check-${i}"][value="${answer}"]`);
                if (input) input.checked = true;
            });
            showFeedback(record.check);
        }
        renderPractice();
    }
    function save(event, answers) {
        try {
            record = updateCppLearning(id, event, answers);
            storageStatus.textContent = "Progress saved in this browser.";
            refresh();
        } catch (error) {
            storageStatus.textContent = error.message + " Progress was not saved; existing records were kept. Lessons remain readable.";
        }
    }
    try { record = readCppLearning()[id] || {}; }
    catch { storageStatus.textContent = "Unable to read saved progress. Existing records were kept."; }
    refresh();
    save("opened");
    document.querySelector("#mark-studied").addEventListener("click", () => save("studied"));
    document.querySelector("#lesson-check-form").addEventListener("submit", event => {
        event.preventDefault();
        const answers = lesson.questions.map((q, i) => {
            const input = questions.querySelector(`input[name="check-${i}"]:checked`);
            return input ? Number(input.value) : null;
        });
        save("check", answers);
    });
    document.querySelector("#retry-check").addEventListener("click", () => {
        document.querySelector("#lesson-check-form").reset();
        document.querySelector("#lesson-check-feedback").textContent = "Try again. Your previous result remains saved until you submit a new complete attempt.";
        questions.querySelector("input")?.focus();
    });
})();
