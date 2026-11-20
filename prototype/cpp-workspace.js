function addCppWorkspaces(plan, output, storageKey = "skillbridge.cpp.work.v1") {

    const WORK_STORAGE_KEY = storageKey;

    // Identify the plan these solutions belong to
    const planSignature = JSON.stringify(plan);

    let savedWork = {};

    // Restore saved solutions for this particular plan
    try {
        const stored = JSON.parse(
            localStorage.getItem(WORK_STORAGE_KEY)
        );

        if (stored?.planSignature === planSignature) {
            savedWork = stored.solutions || {};
        }

    } catch (error) {
        console.warn("Could not restore saved work:", error);
    }

    const exerciseCards = output.querySelectorAll(
        "article.skill-card"
    );

    exerciseCards.forEach((card, index) => {

        // Workspace heading
        const heading = document.createElement("h4");
        const isGit = plan.tasks[index].skill_id === "git";
        heading.textContent = isGit ? "Your Git Commands and Explanation" : "Your C++ Solution";

        // Code editor
        const editor = document.createElement("textarea");

        editor.rows = 12;
        editor.spellcheck = false;
        editor.style.width = "100%";
        editor.style.fontFamily = "Consolas, monospace";
        editor.style.padding = "12px";
        editor.style.marginTop = "12px";

        editor.placeholder = isGit ? "Write your Git terminal commands and explanation here..." : "Write or paste your C++ solution here...";
        editor.setAttribute("aria-label", heading.textContent + ": " + plan.tasks[index].title);

        // Restore previous solution
        editor.value = savedWork[index] || "";

        // Save button
        const saveButton = document.createElement("button");

        saveButton.type = "button";
        saveButton.className = "button button-primary";
        saveButton.textContent = "Save My Solution";

        // Status message
        const status = document.createElement("p");
        status.setAttribute("role", "status");

        // Save solution when clicked
        saveButton.addEventListener("click", () => {

            try {
                const latest = JSON.parse(localStorage.getItem(WORK_STORAGE_KEY));
                if (latest?.planSignature === planSignature) savedWork = latest.solutions || {};
            } catch { /* The existing save error handler reports unavailable storage. */ }
            savedWork[index] = editor.value;

            const data = {
                planSignature: planSignature,
                solutions: savedWork,
                savedAt: new Date().toISOString()
            };

            try {

                localStorage.setItem(
                    WORK_STORAGE_KEY,
                    JSON.stringify(data)
                );

                status.textContent =
                    "Your solution has been saved successfully.";

            } catch (error) {

                status.textContent =
                    "Unable to save your solution.";

                console.error(error);
            }

        });

        card.appendChild(heading);
        card.appendChild(editor);
        card.appendChild(saveButton);
        card.appendChild(status);
        // AI review button
const reviewButton = document.createElement("button");

reviewButton.type = "button";
reviewButton.className = "button button-primary";
reviewButton.textContent = isGit ? "Review My Git Work with AI" : "Review My Code with AI";

reviewButton.style.marginTop = "12px";

// Area for AI feedback
const reviewStatus = document.createElement("p");
reviewStatus.setAttribute("role", "status");

const reviewOutput = document.createElement("div");

// Inform learners that their code will be sent to GroqCloud
const privacyNotice = document.createElement("p");

privacyNotice.textContent =
    "AI review sends your code to GroqCloud. " +
    "Do not include passwords, API keys, or confidential code.";

// Handle AI review requests
reviewButton.addEventListener("click", async () => {

    const code = editor.value.trim();

    // Validate the submission
    if (!code) {
        reviewStatus.textContent =
            (isGit ? "Please write your Git commands and explanation first." : "Please write your C++ solution first.");
        return;
    }

    if (code.length > 6000) {
        reviewStatus.textContent =
            "Your submission must be under 6000 characters.";
        return;
    }

    reviewButton.disabled = true;

    reviewStatus.textContent =
        "AI is reviewing your code...";

    reviewOutput.replaceChildren();

    try {

        // Identify the exercise being reviewed
        const exercise = plan.tasks[index];

        // Send code and exercise to our backend
        const response = await fetch("/api/cpp/review", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                exercise: {
                    skill_id: exercise.skill_id,
                    title: exercise.title,
                    detail: exercise.detail
                },

                code: code
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "AI review failed."
            );
        }

        const review = data.review;

        // Display the AI feedback safely
        const feedbackFields = [
            ["What Looks Correct", review.what_works],
            ["Potential Issues", review.potential_issue],
            ["Hint for Improvement", review.hint],
            ["Suggested Test Case", review.test_to_try]
        ];

        feedbackFields.forEach(([title, content]) => {

            const section = document.createElement("div");
            section.className = "skill-card";

            const heading = document.createElement("h4");
            heading.textContent = title;

            const paragraph = document.createElement("p");
            paragraph.textContent = content;

            paragraph.style.whiteSpace = "pre-wrap";

            section.appendChild(heading);
            section.appendChild(paragraph);

            reviewOutput.appendChild(section);

        });

        reviewStatus.textContent =
            "AI review completed. Feedback is advisory; " +
            (isGit ? "the commands have not been executed." : "the code has not been compiled or executed.");

    } catch (error) {

        reviewStatus.textContent =
            "Unable to review code: " + error.message;

    } finally {

        reviewButton.disabled = false;

    }

});

// Add the review interface to each exercise
card.appendChild(privacyNotice);
card.appendChild(reviewButton);
card.appendChild(reviewStatus);
card.appendChild(reviewOutput);

    });
}