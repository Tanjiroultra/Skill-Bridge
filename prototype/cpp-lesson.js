(() => {
    const id = new URLSearchParams(window.location.search).get("skill");
    const lesson = cppLessonContent(id);
    const root = document.querySelector("#cpp-lesson-content");
    // Previous / next lesson in roadmap order (stage -> subject -> topic).
    const neighbours = (typeof CppTree !== "undefined" && typeof CPP_CURRICULUM !== "undefined")
        ? CppTree.lessonNeighbours(CPP_CURRICULUM, id, new URLSearchParams(window.location.search).get("topic")) : {previous: null, next: null};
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
        element("p", "Choose an available lesson from your learning roadmap.", root);
        return;
    }
    document.title = lesson.title + " — SkillBridge";
    const interactive = (typeof CppInteractiveLesson !== "undefined" ? CppInteractiveLesson.mount(id, root) : null) ||
        (typeof CppTopicLesson !== "undefined" ? CppTopicLesson.mount(id, root) : null);
    if (!interactive) {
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
    }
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
    // "I have studied this lesson": visible confirmation, then go to the knowledge check.
    const studiedCopy = {
        en: {saved: "✓ Saved. You marked this lesson as studied. Next: answer the knowledge check below.",
             unsaved: "Marked as studied for this visit, but it could not be saved in this browser. Next: answer the knowledge check below.",
             failed: "Could not mark this lesson as studied. Your existing progress was kept."},
        bn: {saved: "✓ সংরক্ষিত হয়েছে। পাঠটি পড়া হয়েছে বলে চিহ্নিত করেছেন। এবার নিচের জ্ঞান যাচাইয়ের উত্তর দিন।",
             unsaved: "এই ভিজিটের জন্য পড়া হয়েছে বলে চিহ্নিত হয়েছে, কিন্তু browser-এ সংরক্ষণ করা যায়নি। এবার নিচের জ্ঞান যাচাইয়ের উত্তর দিন।",
             failed: "পাঠটি পড়া হয়েছে বলে চিহ্নিত করা যায়নি। আগের অগ্রগতি অক্ষত আছে।"}
    };
    let studiedState = null;
    const stepPage = () => document.body.dataset.lessonPlayer !== "true" && !!document.querySelector('.lesson-steps a[href="#check"]');
    function paintStudied() {
        if (!studiedState) return;
        let note = document.querySelector("#studied-confirmation");
        if (!note) { note = document.createElement("p"); note.id = "studied-confirmation"; note.className = "studied-confirmation"; note.setAttribute("role", "status"); }
        // On step-based lesson pages the check step hides the study area, so show it above the check.
        const area = document.querySelector("#lesson-check-area");
        if (stepPage() && area) area.prepend(note); else document.querySelector("#mark-studied").after(note);
        const language = interactive?.language?.() === "bn" ? "bn" : "en";
        note.lang = language; note.dataset.state = studiedState; note.textContent = studiedCopy[language][studiedState];
    }
    function confirmStudied() {
        studiedState = !record.studiedAt ? "failed" : storageStatus.dataset.state === "saved" ? "saved" : "unsaved";
        paintStudied();
        if (!record.studiedAt) return;
        // cpp_basics shows its short interactive check first; other lessons go to the lesson check.
        const form = document.querySelector("#interactive-check-form") || document.querySelector("#lesson-check-form");
        if (!form) return;
        const goToForm = () => { (document.querySelector("#studied-confirmation") || form).scrollIntoView({behavior: "smooth", block: "start"}); form.querySelector('input[type="radio"]')?.focus({preventScroll: true}); };
        // Lesson pages with steps (1 Lesson · 2 Knowledge check · 3 Practice) switch to the check step first.
        if (stepPage() && location.hash !== "#check") {
            window.addEventListener("hashchange", () => setTimeout(goToForm, 0), {once: true});
            location.hash = "check";
        } else goToForm();
    }
    let localizeWorkspace = () => {};
    function showFeedback(check) {
        const output = document.querySelector("#lesson-check-feedback");
        output.replaceChildren();
        element("h3", `${check.score}/${check.total} - ${check.passed ? (interactive?.labels().passed || "Passed") : (interactive?.labels().notPassed || "Completed; not yet passed")}`, output);
        (interactive?.questions(lesson.questions)||lesson.questions).forEach((q, i) => {
            element("p", `${i + 1}. ${check.answers[i] === q.answer ? (interactive?.labels().correct || "Correct") : (interactive?.labels().incorrect || "Incorrect")}. ${q.explanation}`, output);
        });
        document.querySelector("#retry-check").hidden = false;
        const bn = interactive?.language?.() === "bn";
        if (!check.passed) element("p", bn ? "দুটি প্রশ্নের উত্তরই সঠিক হলে এই পাঠটি আপনার রোডম্যাপে সম্পন্ন হিসেবে গণনা হবে। প্রস্তুত হলে আবার চেষ্টা করুন।"
            : "This lesson counts as completed on your roadmap once both answers are correct. Retry when you are ready.", output, "check-not-passed-note");
        // After any submitted check, offer the next lesson in roadmap order.
        const next = neighbours.next;
        const link = element("a", next ? (bn ? "পরবর্তী পাঠ: " : "Next lesson: ") + next.title + " →" : (bn ? "রোডম্যাপে ফিরে যান" : "Back to your roadmap"), output,
            "button " + (check.passed ? "button-primary" : "button-secondary"));
        link.id = "next-lesson";
        link.href = next ? CppTree.lessonURL(next) : "cpp-roadmap.html";
    }
    function renderPractice() {
        const section = document.querySelector("#lesson-practice");
        section.hidden = !record.studiedAt || !record.check;
        if (section.hidden) return;
        document.querySelector("#practice-guidance").textContent = record.check.passed
            ? "You passed the knowledge check. Apply the concept in the exercise below; run C++ tests or Git commands yourself in an appropriate local practice environment."
            : "You completed the check but have not passed yet. Review the explanations and retry. You can also use the exercise below to explore the concept.";
        if (practiceRendered) return;
        // General AI plans identify broad competencies, not verified lesson topics.
        // Keep their exercises/solutions in AI Practice; use this lesson's authored task.
        const plan = { summary: "Guided practice", tasks: [lesson.exercise] };
        const key = "skillbridge.cpp.lessonWork." + id + ".v1";
        const source = "This is an authored exercise matched to this lesson, not an AI-generated exercise. " +
            "A verified lesson-specific AI exercise is not available. Your saved general AI exercises and solutions remain in AI Practice. " +
            "AI code review is available here when the server is configured.";
        document.querySelector("#practice-source").textContent = source;
        const output = document.querySelector("#lesson-exercise-output");
        plan.tasks.forEach(task => {
            const card = element("article", "", output, "skill-card");
            element("h3", task.title, card, "practice-exercise-title");
            element("p", task.detail, card, "practice-exercise-detail").style.whiteSpace = "pre-wrap";
            element("p", "Deliverable: " + task.proof, card, "practice-exercise-proof");
        });
        localizeWorkspace = addCppWorkspaces(plan, output, key, lesson.exercise.translations ? id : null, () => interactive?.practiceLabels() || {});
        interactive?.mountLanguageControl(document.querySelector('#practice-language-control'), 'practice-language');
        practiceRendered = true;
    }
    function refresh() {
        interactive?.setProgress(record);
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
        localize();
    }
    function save(event, answers) {
        try {
            record = updateCppLearning(id, event, answers);
            storageStatus.dataset.state="saved";
            storageStatus.textContent = interactive?.labels().saved || "Progress saved in this browser.";
            refresh();
            if(event==='check')document.dispatchEvent(new CustomEvent('cpp-lesson-check-saved'));
        } catch (error) {
            if(interactive){
                try{
                    const now=new Date().toISOString();
                    if(event==='opened')record={...record,openedAt:record.openedAt||now};
                    if(event==='studied')record={...record,openedAt:record.openedAt||now,studiedAt:record.studiedAt||now};
                    if(event==='check'&&record.studiedAt)record={...record,check:scoreCppLesson(id,answers)};
                    refresh();
                }catch{/* Invalid answers never create a successful check. */}
            }
            storageStatus.dataset.state="error";
            storageStatus.textContent = interactive ? (answers?.some(a=>a===null)?interactive.labels().missing:interactive.labels().unsaved) : error.message + " Progress was not saved; existing records were kept. Lessons remain readable.";
        }
    }
    try { record = readCppLearning()[id] || {}; }
    catch { storageStatus.textContent = "Unable to read saved progress. Existing records were kept."; }
    function localize(){
        paintStudied();
        if(!interactive)return;
        const translated=interactive.questions(lesson.questions),labels=interactive.labels();
        questions.querySelectorAll('fieldset').forEach((field,index)=>{
            field.querySelector('legend').textContent=(index+1)+'. '+translated[index].prompt;
            field.querySelectorAll('label span').forEach((span,n)=>span.textContent=translated[index].options[n]);
        });
        document.querySelector('#lesson-check-fields > legend').textContent=labels.knowledgeTitle;
        document.querySelector('#learning-state').textContent=labels.progress+': '+labels.states[cppLearningState(record)];
        if(storageStatus.dataset.state)storageStatus.textContent=storageStatus.dataset.state==='saved'?labels.saved:labels.unsaved;
        if(record.check)showFeedback(record.check);
        if(practiceRendered){
            const exercise=interactive.exercise(lesson.exercise),copy=interactive.practiceLabels();
            const selector=document.querySelector('#practice-language');
            selector.value=interactive.language();
            document.querySelector('label[for="practice-language"]').textContent=interactive.language()==='bn'?'অনুশীলনের ভাষা':'Practice language';
            document.querySelector('#lesson-practice > h2').textContent=copy.title;
            document.querySelector('#practice-guidance').textContent=record.check.passed?copy.passed:copy.notPassed;
            document.querySelector('#practice-source').textContent=copy.source;
            document.querySelector('#practice-ai-link').textContent=copy.aiPractice;
            document.querySelector('#practice-followup > span').textContent=copy.beforeFollowup;
            document.querySelector('#practice-followup > a').textContent=copy.followup;
            document.querySelector('#practice-followup > span:last-child').textContent=copy.afterFollowup;
            document.querySelector('.practice-exercise-title').textContent=exercise.title;
            document.querySelector('.practice-exercise-detail').textContent=exercise.detail;
            document.querySelector('.practice-exercise-proof').textContent=copy.submission+exercise.proof;
            for(const node of document.querySelectorAll('#lesson-practice > h2, #practice-guidance, #practice-source, .practice-exercise-title, .practice-exercise-detail, .practice-exercise-proof'))node.lang=interactive.language();
            document.querySelector('#lesson-exercise-output textarea').setAttribute('aria-label',exercise.title);
            localizeWorkspace();
        }
    }
    interactive?.onLanguageChange(localize);
    refresh();
    save("opened");
    document.querySelector("#mark-studied").addEventListener("click", () => { save("studied"); confirmStudied(); });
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
        document.querySelector("#lesson-check-feedback").textContent = (interactive?.labels().retryNote || "Try again. Your previous result remains saved until you submit a new complete attempt.");
        questions.querySelector("input")?.focus();
    });
    interactive?.start();
})();
