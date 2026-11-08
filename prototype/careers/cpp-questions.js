const CPP_BASELINE_QUESTIONS = [

    {
        id: "q1",
        skillId: "cpp_basics",

        question: "What will this C++ program print?",

        code: `
int x = 5;
int& ref = x;

ref += 2;

std::cout << x;
        `,

        options: [
            "5",
            "7",
            "2",
            "Compilation error"
        ],

        correctIndex: 1,

        explanation:
            "ref is a reference to x. Changing ref also changes x, so the output is 7."
    },

    {
        id: "q2",
        skillId: "dsa",

        question:
            "What is the worst-case time complexity of binary search on a sorted array?",

        options: [
            "O(1)",
            "O(n)",
            "O(log n)",
            "O(n²)"
        ],

        correctIndex: 2,

        explanation:
            "Binary search halves the remaining search space at each step, giving O(log n) time complexity."
    },

    {
        id: "q3",
        skillId: "debugging",

        question:
            "What is the main problem with this C++ code?",

        code: `
std::vector<int> nums = {10, 20, 30};

for (int i = 0; i <= nums.size(); i++) {
    std::cout << nums[i] << " ";
}
        `,

        options: [
            "The loop condition should use < instead of <=",
            "The vector must be sorted first",
            "The loop must start from index 1",
            "std::cout cannot print vector elements"
        ],

        correctIndex: 0,

        explanation:
            "The last valid index is size() - 1. Using <= allows the loop to access nums[3], which is out of bounds and causes undefined behavior."
    },

    {
        id: "q4",
        skillId: "git",

        question:
            "What does the command 'git switch -c feature/login' do?",

        options: [
            "Deletes the main branch",
            "Uploads the project to GitHub",
            "Creates a new branch and switches to it",
            "Merges the current branch into main"
        ],

        correctIndex: 2,

        explanation:
            "The -c option creates a new branch, and git switch moves the working directory to that branch."
    }

];