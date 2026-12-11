// Static introductory content. These lessons do not establish mastery.
const CPP_LESSONS = {
    cpp_basics: {
        title: "Values, references, and function parameters",
        objectives: ["Distinguish a copy from a reference.", "Use a reference parameter to change the caller's variable."],
        blocks: [
            { title: "A variable owns a value; a reference names an existing object", text: "Assigning one int to another copies its current value. Later changes to the copy do not change the original. An int& reference is an alias for an existing int: writing through either name changes the same object. A reference must be initialized and cannot later be rebound to a different object." },
            { title: "Trace the changes", code: "int score = 10;\nint copy = score;\nint& alias = score;\ncopy += 5;       // copy = 15, score = 10\nalias += 2;      // score = 12, copy = 15", text: "copy has its own value. alias does not create a second score. The += 2 operation therefore updates score. This distinction matters when a function is meant to update a caller's data." },
            { title: "Pass by value versus reference", code: "#include <iostream>\nvoid changeCopy(int value) { value += 3; }\nvoid changeOriginal(int& value) { value += 3; }\nint main() {\n    int points = 4;\n    changeCopy(points);\n    std::cout << points << '\\n'; // 4\n    changeOriginal(points);\n    std::cout << points << '\\n'; // 7\n}", text: "changeCopy receives a separate int. changeOriginal receives an alias to points. Use a value parameter when the function only needs a small input value; use a non-const reference when changing the caller's object is intentional. A const reference allows reading through the reference without modifying that object through it." }
        ],
        mistakes: ["Expecting a value parameter to update the caller's int.", "Treating assignment through a reference as rebinding: alias = other copies other’s value into the referenced object.", "Returning a reference to a local variable, whose lifetime ends when the function returns."],
        takeaways: ["Copies have independent values; references alias existing objects.", "Make a function's intent to modify its input explicit with a reference parameter."],
        questions: [
            { prompt: "int a = 6; int b = a; b = 9; What is a?", options: ["6", "9", "Undefined behavior"], answer: 0, explanation: "b is a separate int initialized with a copy of 6. Assigning 9 to b does not modify a." },
            { prompt: "Which parameter lets increment modify the caller's int?", options: ["int value", "const int& value", "int& value"], answer: 2, explanation: "int& aliases the caller's int and permits modification. int copies it; const int& prevents modification through that reference." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Increase a Score Using a Function",
            detail: "A player earns bonus points in a game. Write a C++ function that updates the player's score.\n\nStep 1 — Create the Function\nvoid addBonus(int& score, int bonus)\nAdd the bonus points to the player's original score. Starting with 10 points and adding 5 bonus points should produce 15.\n\nStep 2 — Test Your Function\nWrite a main() function. Start each test with a fresh score of 10:\nStarting score 10, bonus 5 → expected score 15\nStarting score 10, bonus 0 → expected score 10\nStarting score 10, bonus -3 → expected score 7\n\nStep 3 — Compare With a Normal Parameter\nvoid addBonusByValue(int score, int bonus)\nThis function does not use &. Add the bonus to score inside this function too, then test it with a score of 10 and a bonus of 5.\nDoes the original score change after calling this function? Explain why.",
            proof: "Paste one C++ program containing both functions and the tests. Briefly explain the difference between passing by value (a copy) and passing by reference (another name for the original variable).",
            translations: {
                bn: {
                    title: "ফাংশন ব্যবহার করে স্কোর বাড়ান",
                    detail: "একটি খেলায় একজন খেলোয়াড় বোনাস পয়েন্ট পেয়েছে। এমন একটি C++ ফাংশন লিখুন, যা খেলোয়াড়ের স্কোর বদলে দেবে।\n\nধাপ ১ — ফাংশন তৈরি করুন\nvoid addBonus(int& score, int bonus)\nখেলোয়াড়ের মূল স্কোরের সঙ্গে বোনাস পয়েন্ট যোগ করুন। যেমন, শুরুতে 10 পয়েন্ট থাকলে 5 বোনাস পয়েন্ট যোগ করার পর স্কোর হবে 15।\n\nধাপ ২ — ফাংশন পরীক্ষা করুন\nএকটি main() ফাংশন লিখুন। প্রতিটি পরীক্ষার শুরুতে স্কোর নতুন করে 10 করুন:\nশুরুর স্কোর 10, বোনাস 5 → প্রত্যাশিত স্কোর 15\nশুরুর স্কোর 10, বোনাস 0 → প্রত্যাশিত স্কোর 10\nশুরুর স্কোর 10, বোনাস -3 → প্রত্যাশিত স্কোর 7\n\nধাপ ৩ — সাধারণ প্যারামিটারের সঙ্গে তুলনা করুন\nvoid addBonusByValue(int score, int bonus)\nএই ফাংশনে & নেই। এই ফাংশনের ভেতরেও score-এর সঙ্গে bonus যোগ করুন। তারপর শুরুর স্কোর 10 এবং বোনাস 5 দিয়ে পরীক্ষা করুন।\nএই ফাংশন কল করার পর মূল স্কোর কি বদলে যায়? কেন, তা বুঝিয়ে লিখুন।",
                    proof: "দুটি ফাংশন ও পরীক্ষাগুলোসহ একটি C++ প্রোগ্রাম এখানে পেস্ট করুন। মানের কপি পাঠানো (passing by value) এবং মূল ভেরিয়েবলকে অন্য নামে ব্যবহার করা (passing by reference)—এই দুই পদ্ধতির পার্থক্য সংক্ষেপে লিখুন।"
                }
            }
        }
    },
    dsa: {
        title: "Binary search: maintain a shrinking search range",
        objectives: ["Explain why binary search requires sorted data.", "Update a search range correctly and reason about O(log n) time."],
        blocks: [
            { title: "Choose the algorithm from the data", text: "A linear search examines values one by one and takes O(n) comparisons in the worst case. In an ascending sorted array, comparing the target to the middle value tells us which half cannot contain it. Binary search repeatedly discards that half. On unsorted data this inference is invalid." },
            { title: "A worked trace", text: "Search for 11 in [2, 5, 8, 11, 14]. With inclusive indices low = 0 and high = 4, mid = 2 gives 8. Since 11 > 8, indices 0 through 2 can be discarded: low = 3. Now mid = 3 gives 11, so return index 3. Every unsuccessful comparison must shrink the range." },
            { title: "A complete function", code: "#include <vector>\n// Assumes ascending order and a size that fits in int.\nint binarySearch(const std::vector<int>& values, int target) {\n    int low = 0;\n    int high = static_cast<int>(values.size()) - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (values[mid] == target) return mid;\n        if (values[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}", text: "The inclusive interval [low, high] contains every remaining candidate. When low > high it is empty. For an empty vector high is -1, so the loop never indexes it. Each iteration roughly halves the candidates: even 1024 elements need only about 11 comparisons in the worst case. Auxiliary space is O(1)." }
        ],
        mistakes: ["Searching unsorted input with binary search.", "Using low = mid or high = mid, which can leave the same range and loop forever.", "Confusing an index with the value stored at that index."],
        takeaways: ["Sorting is a precondition of this binary search.", "Discard mid after a non-matching comparison; stop when the range is empty."],
        questions: [
            { prompt: "With inclusive bounds, values[mid] < target, and ascending order, what is the next low?", options: ["mid", "mid + 1", "mid - 1"], answer: 1, explanation: "The middle value and all smaller values cannot equal the larger target. Discard them by setting low = mid + 1." },
            { prompt: "Why can binary search discard half the candidates?", options: ["All arrays contain unique values", "It checks every element first", "Sorted order rules out one side of the middle"], answer: 2, explanation: "Sorted order gives the comparison meaning across the whole half. Uniqueness is not required." }
        ],
        exercise: { skill_id: "dsa", title: "Find a target safely", detail: "Implement binary search on an ascending vector. Return an index or -1. Test [2,5,8,11,14] with targets 11 (index 3) and 7 (-1); also test an empty vector and a one-element vector. Explain why each range update makes progress.", proof: "Submit your C++ function, tests, and complexity explanation." }
    },
    debugging: {
        title: "Safe vector traversal and useful edge cases",
        objectives: ["Recognize out-of-bounds indexing and undefined behavior.", "Fix a loop boundary and design tests that expose the bug."],
        blocks: [
            { title: "Size is a count, not a valid index", text: "A vector of size n has valid indices 0 through n - 1. For an empty vector there are no valid indices. operator[] does not check bounds. Accessing values[values.size()] has undefined behavior: it may crash, print unexpected data, or appear to work. A successful run does not prove that access was valid." },
            { title: "Find the extra iteration", code: "std::vector<int> values = {4, 9};\n// Bug: i reaches 2, but only indices 0 and 1 exist.\nfor (std::size_t i = 0; i <= values.size(); ++i) {\n    std::cout << values[i] << ' ';\n}", text: "Trace the condition before each iteration: 0 <= 2, 1 <= 2, then 2 <= 2. The third access is invalid. The fix is to exclude size() from the allowed indices, not to hope that the extra value looks harmless." },
            { title: "Fix the boundary and test it", code: "#include <iostream>\n#include <vector>\nvoid printValues(const std::vector<int>& values) {\n    for (std::size_t i = 0; i < values.size(); ++i) {\n        std::cout << values[i] << ' ';\n    }\n}\nint main() {\n    printValues({});       // prints nothing\n    printValues({7});      // prints 7 and a space\n    printValues({4, 9});   // prints 4 and 9 with spaces\n}", text: "These cases exercise zero iterations, one iteration, and multiple iterations. Avoid i <= size() - 1: size() is unsigned and subtracting 1 from zero wraps to a large value. A range-based loop is another safe choice when you only need the values. For checked indexing, at(i) throws std::out_of_range on an invalid index." }
        ],
        mistakes: ["Assuming undefined behavior must always crash.", "Testing only a typical nonempty vector.", "Subtracting one from an unsigned zero size."],
        takeaways: ["Use i < values.size() for index-based traversal.", "Write expected behavior for empty, single-element, and typical inputs before testing."],
        questions: [
            { prompt: "Which index is invalid for a vector containing three elements?", options: ["0", "2", "3"], answer: 2, explanation: "The three valid indices are 0, 1, and 2. Index 3 equals size() and is outside the vector." },
            { prompt: "A program with out-of-bounds operator[] access prints the expected result. What follows?", options: ["The program is correct", "The access still has undefined behavior", "The compiler repaired the index"], answer: 1, explanation: "Undefined behavior can appear to work. Observing one expected output does not make an invalid access safe." }
        ],
        exercise: { skill_id: "debugging", title: "Repair and test a vector sum", detail: "Fix this function: int sum(const std::vector<int>& v) { int total = 0; for (std::size_t i = 0; i <= v.size(); ++i) total += v[i]; return total; } Test {} -> 0, {7} -> 7, and {-2,5,1} -> 4. Explain the original invalid access.", proof: "Submit corrected C++ code, three tests, and the bug explanation." }
    },
    git: {
        title: "Make a focused change on a Git branch",
        objectives: ["Distinguish working files, the staging area, and commits.", "Create a branch and record a deliberate change locally."],
        blocks: [
            { title: "Three places to understand", text: "Your working directory contains the files you edit. The staging area selects the content for the next commit. A commit records that staged snapshot in local history. Saving in your editor does not stage or commit. A branch is a movable name pointing to a commit; it lets you develop a change without immediately moving main." },
            { title: "An example workflow in a practice repository", code: "git status\ngit switch -c practice/notes\n# Now edit and save notes.txt in your editor.\ngit diff\ngit add notes.txt\ngit diff --staged\ngit commit -m \"Add practice notes\"\ngit status", text: "Run these commands in a terminal inside an existing practice repository with an initial commit. switch -c creates and switches to the new branch. diff shows unstaged changes to tracked files; a new untracked file first appears in status. add stages the current file contents. diff --staged previews what commit will record. A commit stays on your machine; it does not upload to GitHub." },
            { title: "What if you edit again after staging?", text: "Suppose you stage notes.txt containing 'Version A', then edit it to 'Version B'. The next commit still records Version A unless you run git add again. git diff shows B versus the staged A; git diff --staged shows A versus the last commit. Reviewing both avoids committing an unintended snapshot. No push or merge is needed for this lesson." }
        ],
        mistakes: ["Assuming saving a file creates a commit.", "Assuming git add automatically includes later edits.", "Confusing a local commit with a push to a remote server."],
        takeaways: ["Inspect, stage, review, then commit.", "A branch isolates a line of history; a local commit does not publish anything."],
        questions: [
            { prompt: "You stage Version A, then save Version B without staging again. What does git commit record?", options: ["Version A", "Version B", "Both versions"], answer: 0, explanation: "Commit records the staging area. The later Version B remains an unstaged working-directory change." },
            { prompt: "Which command previews the content selected for the next commit?", options: ["git push", "git diff --staged", "git switch main"], answer: 1, explanation: "git diff --staged compares the staged snapshot against the current commit. It lets you review what the next commit will record." }
        ],
        exercise: { skill_id: "git", title: "Record a change on a practice branch", detail: "In a separate practice repository with an initial commit, create and switch to practice/notes, edit notes.txt, inspect changes, stage only that file, review staged changes, and commit locally. Submit the commands and explain what each does. Do not push or merge. Do not include private repository details.", proof: "Submit a terminal-command sequence and an explanation of staging versus committing; this is not C++ source code." }
    }
};

const CPP_LEARNING_KEY = "skillbridge.cpp.learning.v1";

// The four core lessons above own the assessment competencies. Topic lessons
// (careers/cpp-topic-lessons.js) add roadmap content and share the same progress store.
function cppLessonContent(id) {
    if (typeof id !== "string") return null;
    if (Object.hasOwn(CPP_LESSONS, id)) return CPP_LESSONS[id];
    if (typeof CPP_TOPIC_LESSONS !== "undefined" && Object.hasOwn(CPP_TOPIC_LESSONS, id)) return CPP_TOPIC_LESSONS[id];
    return null;
}

function cppRecommendations(ratings, baseline) {
    const ids = Object.keys(CPP_LESSONS);
    if (!ratings || !ids.every(id => [0, 1, 2, 3].includes(ratings[id])) ||
        !baseline || baseline.careerId !== "cpp" || !Array.isArray(baseline.results) ||
        baseline.results.length !== ids.length || !ids.every(id => {
            const matches = baseline.results.filter(r => r && r.skillId === id);
            return matches.length === 1 && typeof matches[0].isCorrect === "boolean";
        })) return [];
    return ids.map(id => {
        const missed = !baseline.results.find(r => r.skillId === id).isCorrect;
        const rating = ratings[id];
        return { id, missed, rating, recommended: missed || rating < 3,
            reason: missed
                ? `You missed the baseline question for this competency. This knowledge gap takes priority over your self-rating (${rating}/3).`
                : rating < 3
                    ? `You answered the baseline question correctly, but your self-rating (${rating}/3) suggests more practice.`
                    : "You answered the baseline question correctly and rated yourself 3/3. This is optional revision; one answer does not establish mastery." };
    }).sort((a, b) => Number(b.missed) - Number(a.missed) || a.rating - b.rating);
}

function scoreCppLesson(id, answers) {
    const lesson = cppLessonContent(id);
    if (!lesson || !Array.isArray(answers) || answers.length !== lesson.questions.length ||
        !lesson.questions.every((q, i) => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] < q.options.length)) {
        throw new Error("Please answer every question before checking your answers.");
    }
    const correct = lesson.questions.map((q, i) => q.answer === answers[i]);
    return { answers: [...answers], score: correct.filter(Boolean).length, total: correct.length,
        passed: correct.every(Boolean), completedAt: new Date().toISOString() };
}

function readCppLearning(storage = localStorage) {
    const raw = storage.getItem(CPP_LEARNING_KEY);
    if (raw === null) return {};
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid saved learning progress.");
    for (const [id, record] of Object.entries(data)) {
        if (!cppLessonContent(id) || !record || typeof record !== "object") throw new Error("Invalid saved learning progress.");
        for (const key of ["openedAt", "studiedAt"]) {
            if (record[key] !== undefined && !Number.isFinite(Date.parse(record[key]))) throw new Error("Invalid saved learning progress.");
        }
        if (record.check) {
            const expected = scoreCppLesson(id, record.check.answers);
            if (record.check.score !== expected.score || record.check.total !== expected.total ||
                record.check.passed !== expected.passed || !Number.isFinite(Date.parse(record.check.completedAt))) throw new Error("Invalid saved knowledge check.");
        }
    }
    return data;
}

function updateCppLearning(id, event, answers, storage = localStorage) {
    if (!cppLessonContent(id)) throw new Error("Unknown lesson.");
    const data = readCppLearning(storage);
    const record = { ...data[id] };
    const now = new Date().toISOString();
    if (event === "opened") record.openedAt ||= now;
    else if (event === "studied") { record.openedAt ||= now; record.studiedAt ||= now; }
    else if (event === "check") {
        if (!record.studiedAt) throw new Error("Mark the lesson studied before taking its knowledge check.");
        record.check = scoreCppLesson(id, answers);
    } else throw new Error("Unknown learning action.");
    data[id] = record;
    storage.setItem(CPP_LEARNING_KEY, JSON.stringify(data));
    return record;
}

function cppLearningState(record) {
    if (record?.check) return record.check.passed ? "Knowledge check passed" : "Knowledge check completed";
    if (record?.studiedAt) return "Lesson studied";
    if (record?.openedAt) return "Lesson opened";
    return "Not started";
}
if (typeof module !== 'undefined' && module.exports) module.exports = { lessons: CPP_LESSONS };
