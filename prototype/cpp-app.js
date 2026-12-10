const CPP_RATING_LEVELS = [
    { value: 0, title: "Not tried", detail: "yet" },
    { value: 1, title: "Learning", detail: "the basics" },
    { value: 2, title: "Can do", detail: "with help" },
    { value: 3, title: "Can show", detail: "my work" }
];

const cppSkillsList = document.querySelector("#cpp-skills-list");

cppSkillsList.innerHTML = CPP_CAREER.skills.map((skill, index) => {

    return `
        <article class="skill-card">

            <div class="skill-title">

                <span class="skill-index">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <div>
                    <h3>${skill.name}</h3>
                    <p>${skill.description}</p>
                </div>

            </div>

            <fieldset class="rating-options">

                <legend class="sr-only">
                    Rate your knowledge of ${skill.name}
                </legend>

                ${CPP_RATING_LEVELS.map(level => `
                    <label class="rating-option">

                        <input
                            type="radio"
                            name="${skill.id}"
                            value="${level.value}"
                        />

                        <span>
                            <strong>${level.title}</strong>
                            <small>${level.detail}</small>
                        </span>

                    </label>
                `).join("")}

            </fieldset>

        </article>
    `;

}).join("");

// Unique storage key for the C++ career track
const CPP_STORAGE_KEY = "skillbridge.cpp.ratings.v1";

const saveButton = document.querySelector("#save-cpp-ratings");
const ratingStatus = document.querySelector("#cpp-rating-status");


// Collect the user's selected ratings
function getCppRatings() {

    const ratings = {};
    const missing = [];

    for (const skill of CPP_CAREER.skills) {

        const selected = document.querySelector(
            `input[name="${skill.id}"]:checked`
        );

        if (selected === null) {
            missing.push(skill.name);
        } else {
            ratings[skill.id] = Number(selected.value);
        }
    }

    return { ratings, missing };
}


// Save button functionality
saveButton.addEventListener("click", () => {

    const result = getCppRatings();

    if (result.missing.length > 0) {

        ratingStatus.textContent =
            "Please rate: " + result.missing.join(", ");

        return;
    }

    const data = {
        ratings: result.ratings,
        savedAt: new Date().toISOString()
    };

    try {
        localStorage.setItem(
            CPP_STORAGE_KEY,
            JSON.stringify(data)
        );

        ratingStatus.textContent =
            "Your C++ skill ratings have been saved successfully.";

        console.log("Saved ratings:", data);

    } catch (error) {
        ratingStatus.textContent =
            "Unable to save ratings in this browser.";

        console.error(error);
    }

});


// Restore previous ratings when the page loads
function restoreCppRatings() {

    try {
        const saved = localStorage.getItem(CPP_STORAGE_KEY);

        if (saved === null) {
            return;
        }

        const data = JSON.parse(saved);

        for (const skill of CPP_CAREER.skills) {

            const value = data.ratings?.[skill.id];

            if (![0, 1, 2, 3].includes(value)) {
                continue;
            }

            const input = document.querySelector(
                `input[name="${skill.id}"][value="${value}"]`
            );

            if (input) {
                input.checked = true;
            }
        }

    } catch (error) {
        console.error("Unable to restore ratings:", error);
    }
}

restoreCppRatings();

const cppQuestionsContainer = document.querySelector("#cpp-questions");

// Convert text into safe HTML content
function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

// Display the baseline assessment
function renderCppQuestions() {

    cppQuestionsContainer.innerHTML =
        CPP_BASELINE_QUESTIONS.map((question, index) => {

            return `
                <fieldset class="skill-card">

                    <legend>
                        <strong>
                            Question ${index + 1}:
                            ${escapeHtml(question.question)}
                        </strong>
                    </legend>

                    ${
                        question.code
                        ? `<pre style="overflow-x: auto;"><code>${escapeHtml(question.code.trim())}</code></pre>`
                        : ""
                    }

                    <div class="rating-options">

                        ${question.options.map((option, optionIndex) => `

                            <label class="rating-option">

                                <input
                                    type="radio"
                                    name="${question.id}"
                                    value="${optionIndex}"
                                />

                                <span>${escapeHtml(option)}</span>

                            </label>

                        `).join("")}

                    </div>

                </fieldset>
            `;

        }).join("");
}

if (typeof CppAssessment === "undefined") renderCppQuestions();

const assessmentForm = document.querySelector("#cpp-assessment-form");

const assessmentResult = document.querySelector("#cpp-assessment-result");

assessmentForm.addEventListener("submit", function(event) {

    event.preventDefault();
    if (typeof CppAssessment !== "undefined") return;

    let score = 0;
    const missing = [];
    const feedback = [];

    for (const question of CPP_BASELINE_QUESTIONS) {

        const selected = assessmentForm.querySelector(
            `input[name="${question.id}"]:checked`
        );

        if (!selected) {
            missing.push(question.id);
            continue;
        }

        const isCorrect =
            Number(selected.value) === question.correctIndex;

        if (isCorrect) {
            score++;
        }

        feedback.push({
            question: question,
            isCorrect: isCorrect
        });
    }

    if (missing.length > 0) {

        assessmentResult.textContent =
            `Please answer all questions. Missing: ${missing.join(", ")}`;

        return;
    }

    // Identify which competencies need more practice
const skillResults = feedback.map(item => {

    const skill = CPP_CAREER.skills.find(
        skill => skill.id === item.question.skillId
    );

    return {
        skillId: item.question.skillId,
        skillName: skill?.name ?? item.question.skillId,
        isCorrect: item.isCorrect
    };

});

// Collect the competencies with incorrect answers
const practiceAreas = skillResults.filter(
    result => !result.isCorrect
);

// Prepare the recommendation message
const practiceMessage = practiceAreas.length > 0
    ? `Suggested practice areas: ${practiceAreas
        .map(area => area.skillName)
        .join(", ")}`
    : "All four questions answered correctly! Try more challenging exercises.";

console.log("Competency results:", skillResults);

    assessmentResult.innerHTML = `
        <h3>Your Score: ${score}/${CPP_BASELINE_QUESTIONS.length}</h3>

        <p>
    <strong>${escapeHtml(practiceMessage)}</strong>
</p>

<p>
    These are preliminary practice suggestions based on
    one question per competency, not a complete skill diagnosis.
</p>

        ${feedback.map(item => `
            <div class="skill-card">

                <h4>
                    ${escapeHtml(item.question.id)}:
                    ${item.isCorrect ? "Correct" : "Incorrect"}
                </h4>

                <p>${escapeHtml(item.question.explanation)}</p>

            </div>
        `).join("")}
    `;

    // Save the learner's first baseline assessment
const BASELINE_STORAGE_KEY = "skillbridge.cpp.baseline.v1";

const baselineData = {
    careerId: CPP_CAREER.id,

    score: score,

    totalQuestions: CPP_BASELINE_QUESTIONS.length,

    results: feedback.map(item => ({
        questionId: item.question.id,
        skillId: item.question.skillId,
        isCorrect: item.isCorrect
    })),

    completedAt: new Date().toISOString()
};

let saveMessage = "";

try {

    const existingBaseline = localStorage.getItem(
        BASELINE_STORAGE_KEY
    );

    if (existingBaseline === null) {

        localStorage.setItem(
            BASELINE_STORAGE_KEY,
            JSON.stringify(baselineData)
        );

        saveMessage = "Your initial assessment has been saved.";

    } else {

        saveMessage =
            "Your original baseline is already saved. " +
            "This attempt will not overwrite it.";
    }

} catch (error) {

    saveMessage = "Unable to save the assessment in this browser.";

    console.error(error);
}

assessmentResult.insertAdjacentHTML(
    "beforeend",
    `<p>${escapeHtml(saveMessage)}</p>`
);

});

const generatePlanButton =
    document.querySelector("#generate-cpp-plan");

const planStatus =
    document.querySelector("#cpp-plan-status");

const planOutput =
    document.querySelector("#cpp-plan-output");


generatePlanButton.addEventListener("click", () => { renderCppSubjectRoadmap(); });

const aiPlanButton = document.querySelector("#generate-cpp-ai-plan");
const aiPlanStatus = document.querySelector("#cpp-ai-plan-status");
const aiPlanOutput = document.querySelector("#cpp-ai-plan-output");

const CPP_AI_PLAN_KEY = "skillbridge.cpp.aiPlan.v1";
const CPP_AI_HISTORY_KEY = "skillbridge.cpp.aiHistory.v1";
const regenerateButton = document.querySelector("#regenerate-cpp-exercises");
const regenerationPrompt = document.querySelector("#cpp-regeneration-prompt");
const confirmRegeneration = document.querySelector("#confirm-cpp-regeneration");
const cancelRegeneration = document.querySelector("#cancel-cpp-regeneration");
const aiLoading = document.querySelector("#cpp-ai-loading");
const aiHistory = document.querySelector("#cpp-ai-history");
let cppActiveAiPlan = null;
let cppAiRequestPending = false;

function validCppAiPlan(plan) {
    return !!plan && typeof plan.summary === "string" && Array.isArray(plan.tasks) && plan.tasks.length === 3 &&
        plan.tasks.every(t => t && CPP_CAREER.skills.some(s => s.id === t.skill_id) &&
            [t.title,t.detail,t.proof].every(value => typeof value === "string" && value.trim()));
}
function updateCppAiControls() {
    aiPlanButton.disabled = cppAiRequestPending;
    regenerateButton.disabled = cppAiRequestPending;
    confirmRegeneration.disabled = cppAiRequestPending;
    cancelRegeneration.disabled = cppAiRequestPending;
    regenerateButton.hidden = !cppActiveAiPlan;
    aiLoading.hidden = !cppAiRequestPending;
    aiPlanButton.textContent = cppAiRequestPending ? "Generating your personalized exercises…" : cppActiveAiPlan ? "View My Exercises" : "Generate AI Practice Exercises";
    aiPlanOutput.setAttribute?.("aria-busy", String(cppAiRequestPending));
}
function scrollCppExercisesIntoView() {
    const header = document.querySelector(".sticky-platform-header");
    aiPlanOutput.style.scrollMarginTop = ((header?.getBoundingClientRect?.().height || 80) + 20) + "px";
    aiPlanOutput.focus?.({preventScroll:true});
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    aiPlanOutput.scrollIntoView?.({behavior:reduced ? "instant" : "smooth",block:"start"});
}
function readCppAiHistory() {
    const raw = localStorage.getItem(CPP_AI_HISTORY_KEY);
    if (raw === null) return [];
    const history = JSON.parse(raw);
    if (!Array.isArray(history) || !history.every(item => item && validCppAiPlan(item.plan) && Array.isArray(item.drafts) && typeof item.archivedAt === "string")) throw Error("Previous exercise history could not be read. Existing records have been kept.");
    return history;
}
function renderCppAiHistory() {
    aiHistory.replaceChildren();
    const history = readCppAiHistory();
    aiHistory.hidden = history.length === 0;
    if (!history.length) return;
    const summary = document.createElement("summary");summary.textContent = "Previous exercise sets (" + history.length + ")";aiHistory.appendChild(summary);
    history.forEach(item => {
        const section = document.createElement("section");section.className = "skill-card";
        const heading = document.createElement("h3");heading.textContent = "Archived " + new Date(item.archivedAt).toLocaleString();section.appendChild(heading);
        item.plan.tasks.forEach((task,index) => {
            const title = document.createElement("h4");title.textContent = task.title;section.appendChild(title);
            const instructions = document.createElement("p");instructions.textContent = task.detail;section.appendChild(instructions);
            for (const [label, value] of [["Saved solution",item.work?.planSignature === JSON.stringify(item.plan) ? item.work.solutions?.[index] : null],["Workspace draft",item.drafts[index]]]) {
                if (typeof value !== "string" || !value.trim()) continue;
                const caption = document.createElement("p");caption.textContent = label;section.appendChild(caption);
                const code = document.createElement("pre");code.textContent = value;section.appendChild(code);
            }
        });
        aiHistory.appendChild(section);
    });
}
function archiveCppAiWork() {
    if (!cppActiveAiPlan) return;
    const history = readCppAiHistory();
    const rawWork = localStorage.getItem("skillbridge.cpp.work.v1");
    let work = null;
    try { work = rawWork === null ? null : JSON.parse(rawWork); } catch { throw Error("Saved solutions could not be read. Regeneration was stopped to preserve them."); }
    const drafts = Array.from(aiPlanOutput.querySelectorAll("textarea")).map(editor => editor.value);
    history.push({plan:cppActiveAiPlan,work,drafts,archivedAt:new Date().toISOString()});
    // Archive succeeds before the current plan is replaced. The active solution key is never deleted.
    localStorage.setItem(CPP_AI_HISTORY_KEY, JSON.stringify(history));
}
aiPlanButton.addEventListener("click", () => {
    if (cppAiRequestPending) return;
    if (cppActiveAiPlan) { scrollCppExercisesIntoView(); return; }
    return generateCppAiExercises(false);
});
regenerateButton.addEventListener("click", () => {
    if (cppAiRequestPending || !cppActiveAiPlan) return;
    regenerationPrompt.hidden = false;
    confirmRegeneration.focus?.();
});
cancelRegeneration.addEventListener("click", () => { if (!cppAiRequestPending) {regenerationPrompt.hidden=true;regenerateButton.focus?.();} });
confirmRegeneration.addEventListener("click", () => {
    if (cppAiRequestPending || regenerationPrompt.hidden || !cppActiveAiPlan) return;
    return generateCppAiExercises(true);
});
async function generateCppAiExercises(regenerate) {
    if (cppAiRequestPending) return;
    cppAiRequestPending = true;
    updateCppAiControls();
    aiPlanStatus.textContent = "Generating your personalized exercises…";
    try {
        const ratingsData = JSON.parse(localStorage.getItem(CPP_STORAGE_KEY));
        let baselineData = JSON.parse(localStorage.getItem("skillbridge.cpp.baseline.v1"));
        if (typeof CppAssessment !== "undefined") baselineData = CppAssessment.latestBaseline(CppAssessment.read()) || baselineData;
        if (typeof CppAdaptive !== 'undefined') baselineData = CppAdaptive.latest() || baselineData;
        if (!ratingsData?.ratings || !baselineData?.results) throw Error("Please save your skill ratings and complete the baseline assessment first.");
        const stored = localStorage.getItem(CPP_AI_PLAN_KEY);
        if (stored !== null && !validCppAiPlan(JSON.parse(stored)?.plan)) throw Error("Saved plan data is invalid. Existing records were kept; generation was stopped.");
        // Read history before making a request, so corrupt history cannot trigger a paid replacement request.
        if (regenerate) readCppAiHistory();
        const requestData = [2,3].includes(baselineData.assessmentVersion)
            ? {ratings:ratingsData.ratings,assessment:baselineData}
            : {ratings:ratingsData.ratings,results:baselineData.results.map(result=>({skillId:result.skillId,isCorrect:result.isCorrect}))};
        const response = await fetch("/api/cpp/plan", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(requestData)});
        const data = await response.json();
        if (!response.ok) throw Error(data.error || "AI exercise generation failed.");
        if (!validCppAiPlan(data.plan)) throw Error("The server returned an invalid exercise plan.");
        if (regenerate) archiveCppAiWork();
        localStorage.setItem(CPP_AI_PLAN_KEY, JSON.stringify({plan:data.plan,generatedAt:new Date().toISOString()}));
        cppActiveAiPlan = data.plan;
        renderCppAiPlan(data.plan);
        regenerationPrompt.hidden = true;
        aiPlanStatus.textContent = "Your personalized exercises are ready. Select View My Exercises to return to them." + (regenerate ? " Previous solutions and drafts are available in Previous exercise sets." : "");
        try { renderCppAiHistory(); } catch { /* A saved current plan remains usable if history cannot be displayed. */ }
        scrollCppExercisesIntoView();
    } catch (error) {
        aiPlanStatus.textContent = "Unable to generate exercises: " + error.message + (cppActiveAiPlan ? " Your previous exercises and solutions are unchanged." : " Please try again.");
    } finally {
        cppAiRequestPending = false;
        updateCppAiControls();
    }
}

function renderCppAiPlan(plan) {

    aiPlanOutput.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Your AI Practice Exercises";

    const summary = document.createElement("p");
    summary.textContent = plan.summary;

    aiPlanOutput.append(heading, summary);

    plan.tasks.forEach((task, index) => {

        const article = document.createElement("article");
        article.className = "skill-card";

        const title = document.createElement("h3");
        title.textContent = `Exercise ${index + 1}: ${task.title}`;

        article.appendChild(title);
        const lessonLink = document.createElement("a");
        lessonLink.href = "cpp-lesson.html?skill=" + encodeURIComponent(task.skill_id);
        lessonLink.textContent = "Study this topic and check your understanding";
        article.appendChild(lessonLink);

        const skill = CPP_CAREER.skills.find(
            skill => skill.id === task.skill_id
        );

        const fields = [
            ["Competency", skill?.name ?? task.skill_id],
            ["Instructions", task.detail],
            ["Expected Deliverable", task.proof]
        ];

        fields.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            paragraph.style.whiteSpace = "pre-wrap";
            paragraph.textContent = `${label}: ${value}`;

            article.appendChild(paragraph);
        });

        aiPlanOutput.appendChild(article);
    });
    // Add a solution workspace under every exercise
    addCppWorkspaces(plan, aiPlanOutput);
}

function restoreCppAiPlan() {
    try {
        const raw = localStorage.getItem(CPP_AI_PLAN_KEY);
        if (raw !== null) {
            const data = JSON.parse(raw);
            if (!validCppAiPlan(data?.plan)) throw Error("Saved plan is invalid; existing records have been kept.");
            renderCppAiPlan(data.plan);
            cppActiveAiPlan = data.plan;
            aiPlanStatus.textContent = "Your saved exercises are ready. Select View My Exercises.";
        }
        renderCppAiHistory();
    } catch (error) { aiPlanStatus.textContent = "Unable to restore exercise data: " + error.message; }
    updateCppAiControls();
}
restoreCppAiPlan();
