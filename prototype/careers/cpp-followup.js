// Parallel knowledge checks: same concepts as the baseline, different examples.
const CPP_FOLLOWUP_QUESTIONS = [
    { id: "followup1", skillId: "cpp_basics", question: "What value is printed?",
        code: "int count = 12;\nint& alias = count;\nalias -= 4;\nstd::cout << count;",
        options: ["12", "4", "8", "Compilation error"], correctIndex: 2,
        explanation: "alias refers to count, so subtracting 4 changes count to 8." },
    { id: "followup2", skillId: "dsa", question: "A search repeatedly halves a sorted array until it finds a target or no candidates remain. What is its worst-case time complexity?",
        options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correctIndex: 1,
        explanation: "Repeatedly halving the search space gives logarithmic worst-case time." },
    { id: "followup3", skillId: "debugging", question: "Which condition visits every element safely, including when values is empty?",
        code: "std::vector<int> values = {4, 9};\nfor (std::size_t i = 0; /* condition */; ++i) {\n    std::cout << values[i];\n}",
        options: ["i <= values.size()", "i < values.size()", "i <= values.size() - 1", "i > values.size()"], correctIndex: 1,
        explanation: "i < values.size() excludes the invalid index size() and skips an empty vector. Subtracting 1 from an unsigned zero size can underflow." },
    { id: "followup4", skillId: "git", question: "You are on main. Which command creates a new branch named practice/vector and switches to it?",
        options: ["git switch main", "git push origin main", "git merge practice/vector", "git switch -c practice/vector"], correctIndex: 3,
        explanation: "git switch -c creates the named branch and switches to it; it does not push or merge." }
];

const CPP_FOLLOWUP_KEY = "skillbridge.cpp.followup.v1";
const CPP_BASELINE_KEY = "skillbridge.cpp.baseline.v1";

function scoreCppFollowup(answers) {
    if (!CPP_FOLLOWUP_QUESTIONS.every(q => Number.isInteger(answers[q.id]) &&
        answers[q.id] >= 0 && answers[q.id] < q.options.length)) {
        throw new Error("Please answer all four follow-up questions.");
    }
    const results = CPP_FOLLOWUP_QUESTIONS.map(q => ({
        questionId: q.id, skillId: q.skillId, answerIndex: answers[q.id],
        isCorrect: answers[q.id] === q.correctIndex
    }));
    return { careerId: "cpp", score: results.filter(r => r.isCorrect).length,
        totalQuestions: 4, results, completedAt: new Date().toISOString() };
}

// Reject inconsistent or incomplete saved records rather than inventing comparisons.
function validCppAssessment(data, questions, followup = false) {
    return !!data && data.careerId === "cpp" && data.totalQuestions === 4 &&
        typeof data.completedAt === "string" && Number.isFinite(Date.parse(data.completedAt)) &&
        Array.isArray(data.results) && data.results.length === 4 &&
        questions.every(q => {
            const matches = data.results.filter(r => r && r.skillId === q.skillId);
            const r = matches[0];
            return matches.length === 1 && r.questionId === q.id && typeof r.isCorrect === "boolean" &&
                (!followup || (Number.isInteger(r.answerIndex) && r.answerIndex >= 0 &&
                    r.answerIndex < q.options.length && r.isCorrect === (r.answerIndex === q.correctIndex)));
        }) && data.score === data.results.filter(r => r.isCorrect).length;
}

function initCppFollowup() {
    const form = document.querySelector("#cpp-followup-form");
    const status = document.querySelector("#cpp-followup-status");
    const dashboard = document.querySelector("#cpp-progress");
    const read = (key, questions, followup = false) => {
        const raw = localStorage.getItem(key);
        if (raw === null) return null;
        const data = JSON.parse(raw);
        if (!validCppAssessment(data, questions, followup)) throw new Error("Invalid saved assessment");
        return data;
    };
    document.querySelector("#cpp-followup-questions").innerHTML = CPP_FOLLOWUP_QUESTIONS.map((q, i) => `
        <fieldset class="skill-card">
            <legend><strong>Follow-up ${i + 1}: ${escapeHtml(q.question)}</strong></legend>
            ${q.code ? `<pre style="overflow-x:auto"><code>${escapeHtml(q.code)}</code></pre>` : ""}
            <div class="rating-options">${q.options.map((option, n) => `
                <label class="rating-option"><input type="radio" name="${q.id}" value="${n}">
                <span>${escapeHtml(option)}</span></label>`).join("")}</div>
        </fieldset>`).join("");

    function renderProgress() {
        dashboard.replaceChildren();
        try {
            const baseline = read(CPP_BASELINE_KEY, CPP_BASELINE_QUESTIONS);
            const latest = read(CPP_FOLLOWUP_KEY, CPP_FOLLOWUP_QUESTIONS, true);
            if (!baseline) {
                dashboard.textContent = "Complete and save your baseline first to enable a comparison.";
                return;
            }
            if (!latest) {
                dashboard.textContent = `Saved baseline: ${baseline.score}/4. Complete the follow-up to compare results.`;
                return;
            }
            if (Date.parse(latest.completedAt) < Date.parse(baseline.completedAt)) {
                dashboard.textContent = "The saved follow-up predates this baseline. Submit a new follow-up to compare.";
                return;
            }
            const delta = latest.score - baseline.score;
            const signed = n => n > 0 ? `+${n}` : String(n);
            dashboard.innerHTML = `<h3>Knowledge-check comparison</h3>
                <p>Baseline: ${baseline.score}/4 · Latest follow-up: ${latest.score}/4 · Change: ${signed(delta)} correct answers.</p>
                <p>Baseline completed: ${escapeHtml(new Date(baseline.completedAt).toLocaleString())}<br>
                Follow-up completed: ${escapeHtml(new Date(latest.completedAt).toLocaleString())}</p>
                ${CPP_CAREER.skills.map(skill => {
                    const before = baseline.results.find(r => r.skillId === skill.id).isCorrect;
                    const after = latest.results.find(r => r.skillId === skill.id).isCorrect;
                    const change = before === after ? "Same outcome" : after ? "Incorrect → correct" : "Correct → incorrect";
                    return `<article class="skill-card"><h4>${escapeHtml(skill.name)}</h4>
                        <p>Baseline: ${before ? "Correct" : "Incorrect"} (out of 1) · Follow-up: ${after ? "Correct" : "Incorrect"} (out of 1)</p>
                        <p>${change}</p></article>`;
                }).join("")}`;
        } catch {
            dashboard.textContent = "Unable to compare saved assessments. Browser storage may be unavailable or contain invalid data. Existing records have been kept.";
        }
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        try {
            if (!read(CPP_BASELINE_KEY, CPP_BASELINE_QUESTIONS)) {
                status.textContent = "Complete and save your baseline assessment first.";
                return;
            }
            const answers = {};
            for (const q of CPP_FOLLOWUP_QUESTIONS) {
                const selected = form.querySelector(`input[name="${q.id}"]:checked`);
                if (selected) answers[q.id] = Number(selected.value);
            }
            const result = scoreCppFollowup(answers);
            if (localStorage.getItem(CPP_FOLLOWUP_KEY) !== null && typeof CppAssessment !== 'undefined') {
                status.textContent = "Your historical four-question follow-up is preserved. Use the expanded assessment for a new comparison series.";
                return;
            }
            localStorage.setItem(CPP_FOLLOWUP_KEY, JSON.stringify(result));
            status.textContent = `Follow-up saved: ${result.score}/4. This replaces only your previous follow-up; your original baseline is unchanged.`;
            document.querySelector("#cpp-followup-feedback").innerHTML = CPP_FOLLOWUP_QUESTIONS.map((q, i) =>
                `<article class="skill-card"><h4>Follow-up ${i + 1}: ${result.results[i].isCorrect ? "Correct" : "Incorrect"}</h4><p>${escapeHtml(q.explanation)}</p></article>`).join("");
            renderProgress();
        } catch (error) {
            status.textContent = error.message === "Please answer all four follow-up questions."
                ? error.message : "Unable to save the follow-up. Check that your baseline is valid and browser storage is available. Existing records have been kept.";
        }
    });
    document.querySelector("#cpp-assessment-form").addEventListener("submit", renderProgress);
    window.addEventListener("storage", event => {
        if (!event.key || [CPP_BASELINE_KEY, CPP_FOLLOWUP_KEY].includes(event.key)) renderProgress();
    });
    renderProgress();
}

if (typeof document !== "undefined") initCppFollowup();
