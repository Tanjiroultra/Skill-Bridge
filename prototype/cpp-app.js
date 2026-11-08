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

renderCppQuestions();

const assessmentForm = document.querySelector("#cpp-assessment-form");

const assessmentResult = document.querySelector("#cpp-assessment-result");

assessmentForm.addEventListener("submit", function(event) {

    event.preventDefault();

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

const CPP_PRACTICE_TASKS = {
    cpp_basics:
        "Write a C++ program demonstrating references and pointers. " +
        "Explain how modifying a value through a reference affects the original variable.",

    dsa:
        "Solve a binary search problem in C++. " +
        "Explain your algorithm's time complexity and test edge cases.",

    debugging:
        "Find and correct an out-of-bounds error in a C++ vector loop. " +
        "Write three test cases to verify your correction.",

    git:
        "Create a Git repository, create a feature branch, " +
        "make a commit, and explain the purpose of each command."
};

const generatePlanButton =
    document.querySelector("#generate-cpp-plan");

const planStatus =
    document.querySelector("#cpp-plan-status");

const planOutput =
    document.querySelector("#cpp-plan-output");


generatePlanButton.addEventListener("click", () => {

    let ratingsData;
    let baselineData;

    try {
        ratingsData = JSON.parse(
            localStorage.getItem(CPP_STORAGE_KEY)
        );

        baselineData = JSON.parse(
            localStorage.getItem("skillbridge.cpp.baseline.v1")
        );

    } catch (error) {
        planStatus.textContent =
            "Unable to read your saved assessment data.";
        return;
    }

    // Check whether the required information exists
    if (!baselineData || !Array.isArray(baselineData.results)) {
        planStatus.textContent =
            "Please complete and save your baseline assessment first.";
        return;
    }

    if (
        !ratingsData?.ratings ||
        !CPP_CAREER.skills.every(skill =>
            [0, 1, 2, 3].includes(ratingsData.ratings[skill.id])
        )
    ) {
        planStatus.textContent =
            "Please save all four skill ratings first.";
        return;
    }

    // Identify competencies with incorrect assessment answers
    const incorrectSkills = new Set(
        baselineData.results
            .filter(result => result.isCorrect === false)
            .map(result => result.skillId)
    );

    // Prioritize incorrect answers, then lower confidence ratings
    const rankedSkills = [...CPP_CAREER.skills].sort((a, b) => {

        const aIncorrect = Number(incorrectSkills.has(a.id));
        const bIncorrect = Number(incorrectSkills.has(b.id));

        return (
            bIncorrect - aIncorrect ||
            ratingsData.ratings[a.id] - ratingsData.ratings[b.id]
        );
    });

    const selectedSkills = rankedSkills.slice(0, 3);

    // Display the learning plan
    planOutput.innerHTML = selectedSkills.map((skill, index) => `
        <article class="skill-card">

            <h3>
                Step ${index + 1}: ${escapeHtml(skill.name)}
            </h3>

            <p>
                <strong>Why this skill?</strong>
                ${
                    incorrectSkills.has(skill.id)
                        ? "You missed its baseline assessment question."
                        : "Your self-rating suggests further practice."
                }
            </p>

            <p>
                <strong>Practice task:</strong>
                ${escapeHtml(CPP_PRACTICE_TASKS[skill.id])}
            </p>

        </article>
    `).join("");

    planStatus.textContent =
        "Your practice plan is ready. " +
        "This preview uses fixed rules, not AI.";

});