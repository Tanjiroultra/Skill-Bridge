/* Introductory topic lessons for the Software Engineer roadmap.
   Same shape as CPP_LESSONS (careers/cpp-lessons.js). The four core lessons keep owning
   the assessment competencies; these lessons add roadmap content and share the same
   progress store. Like the core lessons, they do not establish mastery.
   exercise.review: "self" marks exercises that the C++/Git AI reviewer must not judge. */
const CPP_TOPIC_LESSONS = {
    cpp_variables: {
        topicId: "cpp.variables",
        title: "Variables, data types and arithmetic",
        objectives: ["Declare and initialize variables with suitable types.", "Predict the results of integer division, conversions and large-number arithmetic."],
        blocks: [
            { title: "A variable has a type, a name and a value", code: "#include <string>\nint age = 21;\ndouble price = 149.50;\nchar grade = 'A';\nbool enrolled = true;\nstd::string name = \"Rahim\";\nconst int maxSeats = 40;   // cannot be changed later", text: "The type decides which values a variable can hold and which operations are valid. int stores whole numbers, double stores floating-point numbers, char stores one character, bool stores true or false, and std::string (from <string>) stores text. Initialize every variable when you declare it: a local int declared without a value holds an indeterminate value, and reading it is undefined behavior. const marks a value that must not change." },
            { title: "Integer division and conversions", code: "int total = 7;\nint people = 2;\nint each = total / people;                           // 3: the fraction is discarded\nint left = total % people;                           // 1: the remainder\ndouble exact = static_cast<double>(total) / people;  // 3.5\nint truncated = static_cast<int>(3.9);               // 3, not 4", text: "When both operands are integers, / performs integer division and discards the fractional part (it truncates toward zero). % gives the remainder. Convert one operand to double before dividing when you need the fractional result. Converting a double to an int also truncates; it does not round." },
            { title: "Choose a type that fits the range", code: "#include <iostream>\n#include <limits>\nint main() {\n    std::cout << std::numeric_limits<int>::max() << '\\n'; // 2147483647 with 32-bit int\n    long long population = 170000000LL;\n    long long doubled = population * 2;                  // 340000000\n    auto ratio = 10 / 4;      // int: 2\n    auto precise = 10 / 4.0;  // double: 2.5\n    std::cout << doubled << ' ' << ratio << ' ' << precise << '\\n';\n}", text: "Every type has a limited range. On common platforms int is 32 bits, so its largest value is 2,147,483,647. Signed integer overflow is undefined behavior, so use long long for large totals, such as money counted in paisa or the sum of many values. auto deduces the type from the initializer: auto x = 5; still makes a fixed int." }
        ],
        mistakes: ["Expecting 7 / 2 to produce 3.5 when both operands are int.", "Reading a local variable before giving it a value.", "Assuming a double-to-int conversion rounds; it truncates toward zero."],
        takeaways: ["Pick a type from the values and operations you need, and initialize it when you declare it.", "Integer division discards the fraction; convert an operand first when you need decimals."],
        questions: [
            { prompt: "int a = 9; int b = 4; What is a / b?", options: ["2.25", "2", "3"], answer: 1, explanation: "Both operands are int, so integer division discards the .25. The result is 2." },
            { prompt: "Which expression evaluates to 2.5?", options: ["5 / 2", "static_cast<double>(5 / 2)", "static_cast<double>(5) / 2"], answer: 2, explanation: "Converting 5 before dividing makes it floating-point division. static_cast<double>(5 / 2) converts the already-truncated 2 into 2.0." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Split a bill fairly",
            detail: "Friends share a restaurant bill. Write a C++ program that splits it.\n\nStep 1 — Start with int billTaka = 1250; and int friends = 4;\nStep 2 — Print the exact share as a double (312.5), the whole-taka share using integer division (312) and the leftover taka using % (2).\nStep 3 — Test two more cases: 1000 taka for 4 friends (250, 250, 0) and 7 taka for 3 friends (2.333..., 2, 1).\nStep 4 — Explain why billTaka / friends and static_cast<double>(billTaka) / friends give different results.",
            proof: "Paste your C++ program, its output for the three cases and a one-sentence explanation of integer division."
        }
    },
    cpp_flow: {
        topicId: "cpp.flow",
        title: "Control flow: conditions, loops and return",
        objectives: ["Trace if/else chains, for loops and while loops step by step.", "Explain how a loop's condition decides when it stops and how return ends a function."],
        blocks: [
            { title: "Conditions choose one path", code: "#include <string>\nstd::string grade(int marks) {\n    if (marks >= 80) return \"A+\";\n    else if (marks >= 70) return \"A\";\n    else if (marks >= 40) return \"Pass\";\n    return \"Fail\";\n}", text: "An if / else if chain is checked from top to bottom, and only the first true branch runs. Order therefore matters: if marks >= 40 were checked first, 85 would wrongly return \"Pass\". Compare with ==, not =: if (marks = 80) assigns 80 and then treats it as true." },
            { title: "Loops repeat while a condition holds", code: "int sum = 0;\nfor (int i = 1; i <= 4; ++i) {\n    sum += i;          // i: 1, 2, 3, 4  ->  sum: 1, 3, 6, 10\n}\n\nint n = 37, digits = 0;\nwhile (n > 0) {\n    n /= 10;           // n: 37 -> 3 -> 0\n    ++digits;          // digits: 1 -> 2\n}", text: "A for loop suits a known counting pattern: initialize, test, update. A while loop suits a stopping condition, such as \"no digits left\". Every loop must make progress toward its stopping condition, or it never ends. To understand a loop, write a small table of the variables after each iteration. Check edge cases too: for n = 0 this while loop counts 0 digits, which may not be what you want." },
            { title: "return, break and continue", code: "#include <vector>\n// Returns the index of the first negative value, or -1.\nint firstNegative(const std::vector<int>& values) {\n    for (int i = 0; i < static_cast<int>(values.size()); ++i) {\n        if (values[i] >= 0) continue;  // skip to the next i\n        return i;                       // leave the function immediately\n    }\n    return -1;                          // reached only when nothing matched\n}", text: "continue skips the rest of the current iteration, break leaves the innermost loop, and return leaves the whole function with a value. A common bug is writing else return -1; inside the loop, which stops after checking only the first element. Decide \"not found\" only after the loop has examined every element." }
        ],
        mistakes: ["Writing if (x = 5), which assigns instead of comparing.", "Ordering else-if conditions so a broad test hides a narrower one.", "Returning a \"not found\" result inside the loop before every element has been checked.", "Forgetting the loop update, so the condition never becomes false."],
        takeaways: ["Trace control flow with concrete values and a table of variables for each step.", "Every loop must make progress toward its stopping condition; return ends the function immediately."],
        questions: [
            { prompt: "int count = 0; for (int i = 0; i < 10; i += 3) ++count; What is count?", options: ["3", "4", "10"], answer: 1, explanation: "i takes the values 0, 3, 6 and 9. The next value, 12, fails i < 10, so the body runs four times." },
            { prompt: "A search loop over a vector contains if (v[i] == target) return i; else return -1;. What goes wrong?", options: ["It returns -1 after checking only the first element when that element does not match", "It never returns", "Nothing; it is the same as returning -1 after the loop"], answer: 0, explanation: "Both branches return during the first iteration, so later elements are never examined. Return -1 after the loop instead." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Count passing students",
            detail: "Step 1 — Write int countPassing(const std::vector<int>& marks, int passMark) that returns how many marks are greater than or equal to passMark.\nStep 2 — Write std::string label(int marks) that returns \"A+\" for 80 or more, \"A\" for 70–79, \"Pass\" for 40–69 and \"Fail\" below 40.\nStep 3 — Test in main(): countPassing({35, 40, 72, 90}, 40) → 3; countPassing({}, 40) → 0; label(80) → \"A+\"; label(79) → \"A\"; label(40) → \"Pass\"; label(39) → \"Fail\".\nStep 4 — Write a trace table for countPassing({35, 40, 72, 90}, 40) showing the loop variable and count after each iteration.",
            proof: "Paste your C++ functions, a main() with the tests and your trace table."
        }
    },
    cpp_functions: {
        topicId: "cpp.functions",
        title: "Functions and decomposition",
        objectives: ["Write functions with clear parameters, return types and a single job.", "Break a problem into small functions that can be tested separately."],
        blocks: [
            { title: "Anatomy of a function", code: "// return type, name, parameters\ndouble average(int total, int count) {\n    if (count == 0) return 0.0;            // guard against division by zero\n    return static_cast<double>(total) / count;\n}\n\nint main() {\n    double a = average(245, 3);            // arguments 245 and 3 -> 81.666...\n}", text: "A function's declaration states what goes in (parameters) and what comes out (the return type). A function with return type void returns no value. The caller's arguments initialize the parameters. A function must be declared before the line that calls it: define it above main(), or write a prototype such as double average(int total, int count); above main()." },
            { title: "Decompose a task into small functions", code: "#include <iostream>\n#include <vector>\nint sum(const std::vector<int>& v) {\n    int total = 0;\n    for (int x : v) total += x;\n    return total;\n}\nint maxValue(const std::vector<int>& v) {   // precondition: v is not empty\n    int best = v[0];\n    for (int x : v) if (x > best) best = x;\n    return best;\n}\nvoid printReport(const std::vector<int>& v) {\n    std::cout << \"Sum: \" << sum(v) << \", max: \" << maxValue(v) << '\\n';\n}", text: "Instead of one long main(), each function does one job and its name explains that job. Small functions are easier to read, reuse and test: you can check sum({}) == 0 without running the whole program. Write down preconditions, such as maxValue needing a non-empty vector, and make sure callers respect them." },
            { title: "Overloading and default arguments", code: "#include <string>\nint area(int side) { return side * side; }\nint area(int width, int height) { return width * height; }\nstd::string greet(const std::string& name, const std::string& greeting = \"Hello\") {\n    return greeting + \", \" + name;\n}\n// area(4) -> 16, area(3, 5) -> 15, greet(\"Mitu\") -> \"Hello, Mitu\"", text: "Overloaded functions share a name but have different parameter lists; the compiler chooses one from the arguments. A default argument is used when the caller leaves it out, and default arguments must come last in the parameter list. Use these features sparingly: two clearly named functions are often easier to understand." }
        ],
        mistakes: ["Writing one function that both calculates and prints, which makes it hard to test or reuse.", "Reaching the end of a non-void function without returning a value, which is undefined behavior.", "Calling a function on a line above its declaration."],
        takeaways: ["A good function has one job, a descriptive name and clear inputs and outputs.", "Decomposition lets you test each piece with small inputs."],
        questions: [
            { prompt: "int twice(int x) { return x * 2; } What is twice(twice(3))?", options: ["6", "12", "9"], answer: 1, explanation: "The inner call returns 6, and the outer call doubles it to 12." },
            { prompt: "Why prefer a function that returns a total over one that prints it?", options: ["The caller can test, reuse or format the returned value", "Printing is not allowed inside functions", "void functions cannot take parameters"], answer: 0, explanation: "A returned value can be checked in a test, stored or displayed in different ways. A function that only prints ties the calculation to one output." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Decompose a marks report",
            detail: "Step 1 — Write int sum(const std::vector<int>& v), double average(const std::vector<int>& v) (return 0.0 for an empty vector) and int countAbove(const std::vector<int>& v, int limit).\nStep 2 — Write void printReport(const std::vector<int>& v) that only calls the three functions and prints their results.\nStep 3 — Test each function on its own: sum({}) → 0; average({}) → 0.0; average({70, 80, 95}) → 81.666...; countAbove({70, 80, 95}, 75) → 2.\nStep 4 — Explain why testing sum and average separately is easier than testing one large main().",
            proof: "Paste your C++ functions, the tests and your explanation."
        }
    },
    cpp_pointers: {
        topicId: "cpp.pointers",
        title: "Pointers, lifetimes and ownership",
        objectives: ["Explain what a pointer stores and how & and * are used.", "Recognize null and dangling pointers, and use references, containers or smart pointers to manage ownership."],
        blocks: [
            { title: "A pointer stores an address", code: "int score = 10;\nint* p = &score;      // p holds the address of score\n*p = 25;              // write through the pointer: score is now 25\nint* none = nullptr;  // points to no object\nif (none != nullptr) {\n    *none = 1;        // only safe after the check\n}", text: "&score produces the address of score, and int* is the type \"pointer to int\". *p dereferences the pointer and gives access to the object it points to. Unlike a reference, a pointer can be null and can be changed to point somewhere else. Dereferencing nullptr is undefined behavior, so check any pointer that might be null before using it." },
            { title: "A pointer does not keep its object alive", code: "int* makeDangling() {\n    int local = 5;\n    return &local;    // BUG: local is destroyed when the function returns\n}\n\nint* q = makeDangling();\n// Using *q is undefined behavior: its object no longer exists.", text: "When a local variable goes out of scope, every pointer to it becomes dangling. The same happens after delete, and when a std::vector grows and moves its elements, which invalidates pointers into it. Code with a dangling pointer may seem to work and then fail later, so reason about lifetimes instead of trusting one run's output." },
            { title: "Ownership with std::unique_ptr", code: "#include <iostream>\n#include <memory>\n#include <string>\nstruct Task { std::string title; };\n\nint main() {\n    auto task = std::make_unique<Task>(Task{\"Write tests\"});\n    std::cout << task->title << '\\n';   // -> reaches a member through a pointer\n    auto owner = std::move(task);         // ownership moves; task is now null\n}   // the Task is deleted automatically here", text: "Manual new and delete make it easy to leak memory or delete something twice. std::unique_ptr owns one object and deletes it automatically when the owner goes out of scope; it can be moved but not copied. Prefer ordinary local variables, containers such as std::vector, references for non-null access and unique_ptr for single ownership. Use raw pointers only as non-owning observers that may be null." }
        ],
        mistakes: ["Dereferencing a pointer that may be nullptr without checking it.", "Returning the address of a local variable.", "Confusing int* p (declares a pointer) with *p (dereferences it)."],
        takeaways: ["A pointer holds an address: & takes an address and * reaches the object.", "Pointers do not extend lifetimes; let containers and unique_ptr own memory."],
        questions: [
            { prompt: "int a = 3; int* p = &a; *p += 4; What is a?", options: ["3", "7", "The address of a plus 4"], answer: 1, explanation: "p points to a, so *p += 4 changes a itself from 3 to 7." },
            { prompt: "What is wrong with returning &local from a function?", options: ["Nothing; the address stays valid", "Addresses cannot be returned from functions", "local is destroyed when the function returns, so the pointer dangles"], answer: 2, explanation: "The pointer outlives the object it points to. Using it afterwards is undefined behavior." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Swap and find through pointers",
            detail: "Step 1 — Write void swapValues(int* a, int* b) that swaps two ints through pointers and does nothing if either pointer is nullptr.\nStep 2 — Write int* findFirst(std::vector<int>& v, int target) that returns a pointer to the first matching element, or nullptr.\nStep 3 — Test: swapping x = 3 and y = 8 gives 8 and 3; swapValues(&x, nullptr) leaves x unchanged; for std::vector<int> v = {4, 9, 9}, findFirst(v, 9) points to index 1 and setting *result = 0 makes v {4, 0, 9}; findFirst(v, 7) returns nullptr.\nStep 4 — Explain why the pointer returned by findFirst may become invalid if you later call v.push_back(5).",
            proof: "Paste your C++ code, the tests and your explanation about invalidation."
        }
    },
    cpp_oop: {
        topicId: "cpp.oop",
        title: "Classes, invariants and composition",
        objectives: ["Design a class that keeps its data valid with private members and public member functions.", "Use constructors and composition to build objects from smaller objects."],
        blocks: [
            { title: "Encapsulation protects an invariant", code: "class BankAccount {\npublic:\n    explicit BankAccount(long long openingPaisa)\n        : balance_(openingPaisa < 0 ? 0 : openingPaisa) {}\n    bool withdraw(long long amount) {\n        if (amount <= 0 || amount > balance_) return false;  // keep balance_ >= 0\n        balance_ -= amount;\n        return true;\n    }\n    void deposit(long long amount) { if (amount > 0) balance_ += amount; }\n    long long balance() const { return balance_; }\nprivate:\n    long long balance_;\n};", text: "An invariant is a rule that must always hold; here, the balance is never negative. Because balance_ is private, only member functions can change it, and each of them checks the rule. Other code uses the public interface and cannot write balance_ = -500. The const after balance() promises that calling it does not modify the object." },
            { title: "Constructors establish a valid state", code: "BankAccount a(50000);   // 500 taka, stored in paisa\na.withdraw(20000);      // true: balance 30000\na.withdraw(90000);      // false: balance unchanged\n// BankAccount b = 500; // error: the constructor is explicit", text: "A constructor runs when an object is created and must leave it in a valid state. The member initializer list (: balance_(...)) initializes members before the constructor body runs; const and reference members must be initialized there. explicit prevents accidental conversions, such as treating the number 500 as a BankAccount." },
            { title: "Prefer composition, use inheritance for shared interfaces", code: "#include <string>\n#include <utility>\nclass Customer {\npublic:\n    Customer(std::string name, long long opening)\n        : name_(std::move(name)), account_(opening) {}\n    const std::string& name() const { return name_; }\n    BankAccount& account() { return account_; }\nprivate:\n    std::string name_;\n    BankAccount account_;   // a Customer HAS an account\n};", text: "Composition builds a class from other objects: a customer has an account. Inheritance expresses that one type is a kind of another and, with virtual functions, lets different types be used through one base-class interface, such as several Shape classes that each implement area(). Inheritance couples classes tightly, so start with composition and use inheritance when types genuinely share an interface." }
        ],
        mistakes: ["Making every data member public, so any code can break the invariant.", "Leaving members uninitialized because the constructor forgets them.", "Using inheritance only to reuse code when composition describes the relationship better."],
        takeaways: ["Private data plus checked public member functions keep an object valid.", "Constructors establish the invariant; use composition for has-a relationships."],
        questions: [
            { prompt: "Why is balance_ private in BankAccount?", options: ["So only member functions that check the rules can change it", "Private members are faster", "So the class cannot be copied"], answer: 0, explanation: "Access control routes every change through withdraw and deposit, which enforce the non-negative balance rule." },
            { prompt: "BankAccount a(1000); a.withdraw(1500); What is a.balance()?", options: ["-500", "1000", "0"], answer: 1, explanation: "withdraw rejects an amount larger than the balance and returns false without changing it." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Build a library book class",
            detail: "Write class Book with private members title_ (std::string), totalCopies_ and available_ (int).\n\nStep 1 — The constructor takes a title and a number of copies; a negative number becomes 0, and available_ starts equal to totalCopies_.\nStep 2 — Add bool borrow() (fails when no copy is available), bool giveBack() (fails when every copy is already back) and int available() const.\nStep 3 — Test: a book with 2 copies allows two borrows and the third fails; giveBack then succeeds twice and fails the third time; Book(\"X\", -3) has 0 available.\nStep 4 — Write the invariant your class protects in one sentence.",
            proof: "Paste your C++ class, the tests and your invariant."
        }
    },
    dsa_collections: {
        topicId: "dsa.collections",
        title: "Vectors, sorting and choosing a container",
        objectives: ["Store, traverse and sort data with std::vector and std::sort.", "Choose between vector, set and unordered_map from the operations a task needs and their time complexity."],
        blocks: [
            { title: "std::vector: contiguous and resizable", code: "#include <vector>\nstd::vector<int> marks = {72, 45, 90};\nmarks.push_back(66);        // {72, 45, 90, 66}\nint first = marks[0];       // 72, no bounds check\nint safe = marks.at(1);     // 45; throws std::out_of_range if invalid\nfor (int m : marks) { /* read each value */ }\nauto n = marks.size();      // 4", text: "A vector stores its elements next to each other in memory, so indexing is O(1) and iteration is fast. push_back adds to the end in amortized O(1). Inserting or erasing at the front or in the middle shifts the later elements, which is O(n). Pass large vectors as const std::vector<int>& to avoid copying them." },
            { title: "Sorting with std::sort", code: "#include <algorithm>\n#include <functional>\n#include <string>\n#include <vector>\nstd::sort(marks.begin(), marks.end());                        // {45, 66, 72, 90}\nstd::sort(marks.begin(), marks.end(), std::greater<int>());   // descending\n\nstruct Student { std::string name; int mark; };\nstd::vector<Student> s = {{\"Rafi\", 80}, {\"Ema\", 92}, {\"Jui\", 80}};\nstd::sort(s.begin(), s.end(), [](const Student& a, const Student& b) {\n    if (a.mark != b.mark) return a.mark > b.mark;  // higher mark first\n    return a.name < b.name;                         // tie: by name\n});   // Ema, Jui, Rafi", text: "std::sort takes O(n log n) time. A custom comparator must return true only when a should come before b, and it must be a strict ordering: using >= instead of > breaks that rule and gives undefined behavior. std::sort is not stable; use std::stable_sort when equal elements must keep their original order. Sorting first makes binary search possible and puts duplicates next to each other." },
            { title: "Choose a container by its operations", code: "#include <set>\n#include <string>\n#include <unordered_map>\n#include <vector>\nstd::vector<std::string> words = {\"a\", \"b\", \"a\"};\nstd::unordered_map<std::string, int> freq;\nfor (const auto& w : words) ++freq[w];   // a -> 2, b -> 1\n\nstd::set<int> seen = {5, 1, 5, 3};        // {1, 3, 5}: unique and sorted\nbool hasThree = seen.count(3) > 0;        // true", text: "Ask which operation the program performs most. std::vector: fast indexing and iteration, but O(n) search unless sorted. std::set: unique values kept sorted, O(log n) insert, erase and find. std::unordered_map: key-value lookup in average O(1), with no order. std::map: key-value pairs sorted by key, O(log n). Checking whether an ID has been seen is a set job; counting words is an unordered_map job." }
        ],
        mistakes: ["Writing a comparator with <= or >=, which is not a strict ordering.", "Searching an unsorted vector inside a loop, giving O(n²) work when a set or map would do.", "Keeping an index, pointer or iterator into a vector across push_back, which may reallocate."],
        takeaways: ["vector is the default container; sort it with std::sort in O(n log n).", "Choose set or map containers by the lookups you need, not by habit."],
        questions: [
            { prompt: "Which container best answers \"have I already seen this ID?\" quickly for many IDs?", options: ["A std::vector<int> searched from the start every time", "std::unordered_set<int>", "A std::vector<int> re-sorted after every insertion"], answer: 1, explanation: "A hash set answers membership in average O(1). Linear search costs O(n) per lookup, and re-sorting costs O(n log n) per insertion." },
            { prompt: "What is the time complexity of std::sort on n elements?", options: ["O(n log n)", "O(log n)", "Always O(n²)"], answer: 0, explanation: "The C++ standard requires O(n log n) comparisons for std::sort." }
        ],
        exercise: {
            skill_id: "dsa",
            title: "Rank students and remove duplicates",
            detail: "Step 1 — Write std::vector<Student> rank(std::vector<Student> list) that sorts by mark descending, and by name ascending when marks are equal.\nStep 2 — Write std::vector<int> uniqueSorted(const std::vector<int>& ids) that returns the IDs sorted with duplicates removed (use std::set, or std::sort followed by std::unique and erase).\nStep 3 — Test: rank({{\"Rafi\", 80}, {\"Ema\", 92}, {\"Jui\", 80}}) → Ema, Jui, Rafi; uniqueSorted({7, 3, 7, 1}) → {1, 3, 7}; both functions return an empty vector for empty input.\nStep 4 — State the time complexity of each function.",
            proof: "Paste your C++ functions, tests and complexity analysis."
        }
    },
    testing_general: {
        topicId: "testing.general",
        title: "Test design, assertions and regression tests",
        objectives: ["Derive test cases from requirements, including boundaries and invalid input.", "Write automated checks and keep them as regression tests when code changes."],
        blocks: [
            { title: "Tests come from requirements", code: "Requirement: orders of 1000 taka or more get 10% off.\n\namount   expected   why\n500      500        typical, below the threshold\n999      999        just below the boundary\n1000     900        on the boundary: discount applies\n2500     2250       typical, above the threshold\n0        0          empty order\n-50      error      invalid input", text: "Start from what the code must do, not from the code you wrote. Useful cases are typical values, both sides of every boundary, empty input and invalid input. Boundaries catch off-by-one mistakes such as > instead of >=. Work out each expected result independently of the code; if you copy the program's output into the test, the test repeats the bug." },
            { title: "Assertions as automated checks", code: "#include <cassert>\n#include <stdexcept>\nint payable(int amount) {\n    if (amount < 0) throw std::invalid_argument(\"negative amount\");\n    return amount >= 1000 ? amount - amount / 10 : amount;\n}\nint main() {\n    assert(payable(500) == 500);\n    assert(payable(999) == 999);\n    assert(payable(1000) == 900);\n    assert(payable(2500) == 2250);\n    assert(payable(0) == 0);\n    bool threw = false;\n    try { payable(-50); } catch (const std::invalid_argument&) { threw = true; }\n    assert(threw);\n}", text: "assert stops the program with a message when its condition is false, so a silent run means every check passed. assert is disabled when NDEBUG is defined, as in many release builds, so real projects use a test framework such as GoogleTest or Catch2, which reports every failing test by name. The pattern stays the same: arrange the input, call the code, assert the expected result." },
            { title: "Regression tests protect behavior", code: "// Bug report: payable(1000) returned 1000.\n// 1. Add a test that fails because of the bug:\nassert(payable(1000) == 900);   // fails with the old 'amount > 1000'\n// 2. Fix the code: change > to >=\n// 3. Run every test again before committing", text: "A regression is a bug in behavior that used to work. When you fix a bug, first write a test that fails because of it, then fix the code and watch the test pass. Keep that test: if the bug returns, the suite fails at once. Run the whole suite before every commit, and keep tests fast and independent so they can run often. Passing tests show that the tested cases work; they cannot prove the code has no bugs." }
        ],
        mistakes: ["Taking expected values from the program's own output, so the test repeats the bug.", "Testing only typical values and skipping boundaries, empty input and invalid input.", "Deleting or weakening a failing test just to make the suite pass."],
        takeaways: ["Derive cases from requirements: typical, boundary, empty and invalid.", "Every fixed bug gets a regression test that stays in the suite."],
        questions: [
            { prompt: "Free delivery applies to orders of 500 taka or more. Which pair of tests best checks the boundary?", options: ["100 and 2000", "499 and 500", "500 and 501"], answer: 1, explanation: "499 and 500 sit on either side of the rule's boundary, so they catch both > versus >= mistakes and off-by-one errors." },
            { prompt: "Why write the failing test before fixing a bug?", options: ["It shows the test can detect the bug and keeps the bug from returning unnoticed", "Tests run faster that way", "The compiler requires it"], answer: 0, explanation: "A test that never failed may not test the bug at all. Seeing it fail and then pass shows it checks the right behavior." }
        ],
        exercise: {
            skill_id: "debugging",
            title: "Test a password rule",
            detail: "Requirement: a password is valid when it has at least 8 characters and contains at least one digit.\n\nStep 1 — Write a table of at least six test cases with expected results, including lengths 7 and 8, no digit, only digits and an empty string.\nStep 2 — Implement bool isValidPassword(const std::string& p) and turn every row into an assert in main().\nStep 3 — Introduce a bug on purpose (use > 8 instead of >= 8), show which test fails, then fix it.\nStep 4 — Explain which of your tests is the regression test for that bug.",
            proof: "Paste your test table, C++ code and the failing-then-passing explanation."
        }
    },
    career_contribute: {
        topicId: "career.contribute",
        title: "Branches, pull requests and code review",
        objectives: ["Use branches, pushes and pull requests to propose one focused change for review.", "Merge safely, resolve a simple conflict and respond to review comments."],
        blocks: [
            { title: "The pull-request workflow", code: "git switch main\ngit pull                            # start from the latest main\ngit switch -c fix/login-typo        # one branch per change\n# edit the file, then:\ngit add src/login.cpp\ngit commit -m \"Fix typo in login error message\"\ngit push -u origin fix/login-typo    # publish the branch\n# then open a pull request on GitHub: fix/login-typo -> main", text: "A pull request (PR) asks the maintainers to review your branch and merge it. Keep each PR focused on one change so it is easy to review. Its description should say what changed, why, and how you tested it, and link the issue it fixes. Do not commit directly to a shared main branch when the team uses reviews. In open-source projects you usually fork the repository first and open the PR from your fork." },
            { title: "Merging and resolving conflicts", code: "git switch fix/login-typo\ngit fetch origin\ngit merge origin/main               # bring in other people's changes\n# CONFLICT in src/login.cpp:\n<<<<<<< HEAD\nstd::cout << \"Login failed\";\n=======\nstd::cout << \"Invalid password\";\n>>>>>>> origin/main\n# edit to the intended text, remove the markers, then:\ngit add src/login.cpp\ngit commit", text: "A conflict happens when two branches change the same lines differently. Git shows both versions between markers; you decide the correct result, delete the markers, run the tests and commit. Updating your branch from main before asking for review reduces surprises. Do not rewrite history that others have already pulled: on shared branches, add new commits (or use git revert) instead of force-pushing." },
            { title: "Giving and receiving review", code: "## What\nFix the typo in the login error message.\n## Why\nUsers saw \"Pasword\" (issue #42).\n## How I tested\nRan the test suite and checked the message manually.", text: "Reviewers check correctness, tests, readability and whether the change fits the project. Answer every comment: make the change, or explain politely why not, and push new commits to the same branch; the PR updates automatically. When you review someone else's code, comment on the code, not the person, and suggest concrete improvements. Before contributing to an open-source project, read its CONTRIBUTING file and look for issues labelled good first issue." }
        ],
        mistakes: ["Opening one huge PR that mixes unrelated changes.", "Leaving conflict markers in a file, or committing without rerunning the tests.", "Force-pushing over a shared branch that others have already pulled."],
        takeaways: ["One focused branch and PR per change, described by what, why and how it was tested.", "Resolve conflicts deliberately, rerun the tests and answer every review comment."],
        questions: [
            { prompt: "What should you do after editing a conflicted file?", options: ["Delete the branch", "Force-push immediately", "Remove the markers, run the tests, git add the file and commit"], answer: 2, explanation: "The merge is finished only when the file has the intended content, the tests pass and the resolution is committed." },
            { prompt: "Why keep a pull request focused on one change?", options: ["It is easier to review, test and revert", "GitHub limits a PR to one file", "Small PRs skip review"], answer: 0, explanation: "A focused PR lets reviewers understand it quickly, and a problem can be reverted without undoing unrelated work." }
        ],
        exercise: {
            skill_id: "git",
            title: "Practice a reviewed change",
            detail: "In a practice repository you own (not a real project):\n\nStep 1 — Create the branch feature/greeting, add a greeting line to README.md and commit it.\nStep 2 — Switch to main, change the same README line differently and commit, then switch back and merge main into feature/greeting to create a conflict.\nStep 3 — Resolve the conflict, commit, and show git log --oneline --graph.\nStep 4 — Write the PR description you would submit (what, why, how tested) and explain how you resolved the conflict. Do not push to any shared repository.",
            proof: "Submit your command sequence, the git log graph and your PR description; this is not C++ source code."
        }
    },
    java_objects: {
        topicId: "java.objects",
        title: "Java classes, objects and references",
        objectives: ["Write a Java class with fields, a constructor and methods, and create objects with new.", "Explain the difference between primitive values and object references in Java."],
        blocks: [
            { title: "A class in Java", code: "public class Student {\n    private final String name;\n    private int credits;\n\n    public Student(String name) {\n        this.name = name;\n        this.credits = 0;\n    }\n    public void addCredits(int amount) {\n        if (amount > 0) credits += amount;\n    }\n    public int getCredits() { return credits; }\n    public String getName() { return name; }\n}", text: "Java places all code inside classes. Fields hold state, the constructor (same name as the class, no return type) initializes it, and methods define behavior. Private fields with public methods give the same encapsulation as private members in a C++ class. final means the field cannot be reassigned after construction. A public class must be saved in a file with the same name, here Student.java." },
            { title: "Objects are reached through references", code: "Student a = new Student(\"Nadia\");\nStudent b = a;              // b refers to the SAME object\nb.addCredits(3);\nSystem.out.println(a.getCredits());   // 3\n\nint x = 5;\nint y = x;                  // primitives are copied\ny = 9;                      // x is still 5", text: "A variable of class type holds a reference to an object created with new. Assigning it to another variable copies the reference, not the object. Primitive types (int, long, double, boolean, char) hold their values directly and are copied. A reference can be null, and calling a method on null throws NullPointerException. Java frees unreachable objects automatically with garbage collection, so there is no delete." },
            { title: "Comparing objects: == versus equals", code: "String s1 = new String(\"java\");\nString s2 = new String(\"java\");\nSystem.out.println(s1 == s2);        // false: two different objects\nSystem.out.println(s1.equals(s2));   // true: same characters", text: "For objects, == checks whether two references point to the same object. equals compares contents when the class defines it, as String does. Your own classes inherit equals from Object, which behaves like ==, until you override equals (and hashCode with it). Always compare strings with equals." }
        ],
        mistakes: ["Comparing strings with == instead of equals.", "Expecting b = a to copy an object, when both names refer to one object.", "Calling a method on a reference that is still null."],
        takeaways: ["A Java class bundles private fields, a constructor and methods; objects are created with new.", "Object variables hold references; primitive variables hold values."],
        questions: [
            { prompt: "Student a = new Student(\"Ali\"); Student b = a; b.addCredits(4); What does a.getCredits() return?", options: ["0", "It does not compile", "4"], answer: 2, explanation: "a and b refer to the same Student object, so the credits added through b are visible through a." },
            { prompt: "Which expression correctly checks whether two Strings contain the same text?", options: ["s1.equals(s2)", "s1 == s2", "s1 = s2"], answer: 0, explanation: "equals compares the characters. == compares object identity, and = is assignment." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            review: "self",
            title: "Model a course enrolment",
            detail: "Write a Java class Course with private fields code (String), capacity (int) and enrolled (int).\n\nStep 1 — The constructor sets code and capacity (use 0 if capacity is negative) and starts enrolled at 0.\nStep 2 — Add boolean enroll(), which fails when the course is full, and int seatsLeft().\nStep 3 — In main, create Course c = new Course(\"CSE101\", 2), call enroll() three times and print each result (true, true, false) and then seatsLeft() (0).\nStep 4 — Create Course e = new Course(\"CSE102\", 3); Course f = e; call f.enroll() and print e.seatsLeft() (2). Explain why e changed.",
            proof: "Paste your Java code, its output and your explanation."
        }
    },
    java_collections: {
        topicId: "java.collections",
        title: "Java collections and exceptions",
        objectives: ["Choose between ArrayList and HashMap for a task and use them with generics.", "Throw and catch exceptions for recoverable errors instead of returning misleading values."],
        blocks: [
            { title: "ArrayList: an ordered, resizable list", code: "import java.util.ArrayList;\nimport java.util.List;\n\nList<String> tasks = new ArrayList<>();\ntasks.add(\"Write report\");\ntasks.add(\"Review PR\");\nSystem.out.println(tasks.get(0));   // Write report\nSystem.out.println(tasks.size());   // 2\nfor (String t : tasks) System.out.println(t);", text: "List<String> is a list that holds only Strings; the type in angle brackets is a generic parameter. Collections store objects, so primitives are boxed: write List<Integer>, not List<int>. get(i) is fast by index, and valid indices run from 0 to size() - 1. An invalid index throws IndexOutOfBoundsException instead of causing undefined behavior as in C++." },
            { title: "HashMap: look up values by key", code: "import java.util.HashMap;\nimport java.util.Map;\n\nMap<String, Integer> stock = new HashMap<>();\nstock.put(\"pen\", 12);\nstock.put(\"pen\", 15);                        // replaces 12\nint pens = stock.getOrDefault(\"pen\", 0);     // 15\nint rulers = stock.getOrDefault(\"ruler\", 0); // 0\nstock.merge(\"pen\", 1, Integer::sum);         // pen -> 16", text: "A HashMap stores key-value pairs and finds a value by its key in average constant time. Each key appears at most once, so put with an existing key replaces the value. get returns null for a missing key; getOrDefault avoids a NullPointerException when the result is unboxed into an int. Use a list when order and position matter, and a map when you look things up by a name or ID." },
            { title: "Exceptions for recoverable errors", code: "public static int parseQuantity(String text) {\n    int value = Integer.parseInt(text.trim());   // may throw NumberFormatException\n    if (value < 0) throw new IllegalArgumentException(\"Quantity cannot be negative\");\n    return value;\n}\n\ntry {\n    int q = parseQuantity(\"12x\");\n} catch (NumberFormatException e) {\n    System.out.println(\"Please enter digits only\");\n}", text: "An exception stops normal execution and travels up the call stack until a matching catch block handles it. Throw one when a method cannot do its job, instead of returning a misleading value such as -1. Catch it where you can respond meaningfully, for example by asking the user again. Checked exceptions, such as IOException, must be caught or declared with throws; unchecked ones, such as IllegalArgumentException, need not be." }
        ],
        mistakes: ["Writing List<int>; collections need the wrapper type Integer.", "Unboxing map.get(key) into an int when the key may be missing, causing a NullPointerException.", "Catching Exception and ignoring it, which hides real bugs."],
        takeaways: ["Use ArrayList for items in order and HashMap for lookup by key.", "Throw exceptions for failures the caller should handle; catch them where you can recover."],
        questions: [
            { prompt: "Map<String, Integer> m = new HashMap<>(); m.put(\"a\", 1); m.put(\"a\", 5); What is m.size()?", options: ["1", "2", "5"], answer: 0, explanation: "Keys are unique. The second put replaces the value for \"a\", so the map still has one entry." },
            { prompt: "Which collection best stores phone numbers that you look up by a person's name?", options: ["ArrayList<String>", "HashMap<String, String>", "int[]"], answer: 1, explanation: "A map from name to number gives direct lookup by key; a list would have to be searched." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            review: "self",
            title: "Count word frequencies",
            detail: "Step 1 — Write a Java method Map<String, Integer> countWords(List<String> words) that counts how often each word appears, ignoring case. Use a HashMap with getOrDefault or merge.\nStep 2 — Write int parsePositive(String text) that throws IllegalArgumentException for negative numbers and lets NumberFormatException escape for text that is not a number.\nStep 3 — Test: countWords(List.of(\"Dhaka\", \"dhaka\", \"Sylhet\")) gives dhaka=2 and sylhet=1; countWords(List.of()) is empty; parsePositive(\"7\") returns 7; parsePositive(\"-2\") and parsePositive(\"abc\") are caught in main with different messages.\nStep 4 — Explain why a map fits this task better than a list.",
            proof: "Paste your Java code, its output and your explanation."
        }
    },
    linux_shell: {
        topicId: "linux.shell",
        title: "Linux shell: navigation, files and permissions",
        objectives: ["Navigate the file system with pwd, ls and cd using absolute and relative paths.", "Read and change file permissions with ls -l and chmod."],
        blocks: [
            { title: "Where am I, and what is here?", code: "pwd                        # print the working directory, e.g. /home/rahim\nls -la                     # list all files, including hidden ones, with details\ncd projects/skillbridge    # relative path: from the current directory\ncd /var/log                # absolute path: from the root /\ncd ..                      # the parent directory\ncd ~                       # your home directory", text: "The shell always has a current working directory. A path that starts with / is absolute; any other path is relative to the current directory. . means the current directory and .. its parent. Names that start with a dot, such as .gitignore, are hidden unless you use ls -a. Press Tab to complete file names and avoid typing mistakes." },
            { title: "Working with files carefully", code: "mkdir -p notes/week1          # create nested folders\ncp report.txt notes/week1/    # copy\nmv draft.txt final.txt        # rename (or move)\ncat final.txt                 # print a file\nless server.log               # scroll a long file (q to quit)\ngrep -n \"ERROR\" server.log    # matching lines with line numbers\nrm old.txt                    # delete: there is no recycle bin", text: "mv both moves and renames. rm deletes immediately, and rm -r deletes a folder with everything inside it, so check the path with ls first. grep searches text and is one of the most useful tools for reading logs on a server. Use man ls or ls --help to read about a command's options." },
            { title: "Permissions: who may read, write or execute", code: "$ ls -l deploy.sh\n-rw-r--r-- 1 rahim dev 220 Dec 11 10:00 deploy.sh\n$ chmod u+x deploy.sh        # add execute for the owner (user)\n$ ls -l deploy.sh\n-rwxr--r-- 1 rahim dev 220 Dec 11 10:00 deploy.sh\n$ chmod 640 secrets.env      # owner rw, group r, others nothing", text: "After the file-type character come three groups of rwx: for the owner (user), the group and everyone else. In numeric form r = 4, w = 2 and x = 1, so 640 means owner read-write (6), group read (4) and others nothing (0). A script needs execute permission to run as ./deploy.sh. Avoid chmod 777, which lets every user change the file. sudo runs a command as an administrator; use it only when you understand the command." }
        ],
        mistakes: ["Running rm -r on a path you have not checked with ls first.", "Confusing a relative path with an absolute one and changing the wrong file.", "Using chmod 777 to make a permission error go away instead of granting only what is needed."],
        takeaways: ["Know your working directory and whether a path is absolute or relative.", "Permissions are rwx for user, group and others; grant the minimum needed."],
        questions: [
            { prompt: "You are in /home/mitu/projects. Which directory does cd ../docs open?", options: ["/home/mitu/projects/docs", "/home/mitu/docs", "/docs"], answer: 1, explanation: ".. moves up to /home/mitu, and docs is then looked up inside it." },
            { prompt: "What does chmod 750 app.sh give the group?", options: ["Read and execute", "Read, write and execute", "Nothing"], answer: 0, explanation: "The middle digit is 5 = 4 (read) + 1 (execute)." }
        ],
        exercise: {
            skill_id: "git",
            review: "self",
            title: "Organize a practice project from the shell",
            detail: "Use Linux, macOS or WSL (recommended on Windows; Git Bash cannot fully show Linux permissions).\n\nStep 1 — Create practice/src and practice/logs with one command.\nStep 2 — Create practice/run.sh containing echo \"Build started\", make it executable only for yourself and run it with ./run.sh.\nStep 3 — Write two lines, one containing ERROR, into practice/logs/app.log and find that line with grep -n.\nStep 4 — Show the ls -l output for run.sh and explain each rwx group. Do not use sudo or chmod 777.",
            proof: "Paste the commands you ran, their output and your explanation of the permissions."
        }
    },
    linux_bash: {
        topicId: "linux.bash",
        title: "Bash scripting basics",
        objectives: ["Write a Bash script with variables, arguments, conditions and loops.", "Use exit codes and set -euo pipefail so scripts fail visibly instead of silently."],
        blocks: [
            { title: "A first script", code: "#!/usr/bin/env bash\nset -euo pipefail\n\nname=\"${1:-world}\"        # first argument, or \"world\" if none was given\necho \"Hello, $name\"\necho \"Script: $0, number of arguments: $#\"", text: "The first line (the shebang) chooses the interpreter. Assign variables with no spaces around =, and read them with $name; quote them (\"$name\") so a value containing spaces stays one argument. $1, $2 and so on are the arguments, $# is how many there are, and ${1:-world} supplies a default. set -e stops the script when a command fails, -u treats unset variables as errors, and -o pipefail makes a pipeline fail if any part of it fails." },
            { title: "Conditions and exit codes", code: "file=\"${1:-}\"\nif [[ ! -f \"$file\" ]]; then\n    echo \"File not found: $file\" >&2\n    exit 1\nfi\n\nif grep -q \"ERROR\" \"$file\"; then\n    echo \"Errors found\"\nelse\n    echo \"Clean log\"\nfi", text: "Every command returns an exit code: 0 means success and any other value means failure. if runs a command and branches on its exit code, which is why if grep -q works. [[ -f path ]] tests for a regular file and [[ -d path ]] for a directory. Print errors to standard error with >&2 and exit with a non-zero code so that other tools know the script failed." },
            { title: "Loops over files and lines", code: "for file in logs/*.log; do\n    count=$(grep -c \"ERROR\" \"$file\" || true)\n    echo \"$file: $count errors\"\ndone\n\nwhile IFS= read -r line; do\n    echo \"Task: $line\"\ndone < todo.txt", text: "A for loop iterates over the file names produced by a pattern such as logs/*.log. $(command) captures a command's output. grep -c prints 0 but returns exit code 1 when nothing matches, so || true stops set -e from ending the script. while IFS= read -r reads a file line by line without changing spaces or backslashes." }
        ],
        mistakes: ["Writing name = \"x\" with spaces, which Bash runs as a command called name.", "Leaving variables unquoted, so file names with spaces split into several arguments.", "Ignoring exit codes, so a script continues after a failed step."],
        takeaways: ["Quote variables, check arguments and exit with a non-zero code on errors.", "set -euo pipefail makes failures visible instead of silent."],
        questions: [
            { prompt: "What does an exit code of 0 mean in Bash?", options: ["Success", "Failure", "The command printed nothing"], answer: 0, explanation: "By convention 0 means success; any non-zero exit code signals a failure." },
            { prompt: "Which line correctly assigns a variable in Bash?", options: ["count = 5", "count=5", "$count=5"], answer: 1, explanation: "Bash assignments have no spaces around =, and the $ is used only to read a variable." }
        ],
        exercise: {
            skill_id: "git",
            review: "self",
            title: "Write a log checker script",
            detail: "Write check_logs.sh, which takes a folder as its first argument.\n\nStep 1 — Start with #!/usr/bin/env bash and set -euo pipefail. Use \"${1:-}\" so a missing argument does not trigger set -u.\nStep 2 — If no argument is given or the folder does not exist, print a message to standard error and exit 1.\nStep 3 — For each .log file in the folder, print its name and the number of lines that contain ERROR.\nStep 4 — Exit with code 2 if any file contains errors, otherwise 0.\nTest with a folder holding one clean log and one log with two ERROR lines, and with a missing folder. Show echo $? after each run.",
            proof: "Paste your script, the test runs and the exit codes."
        }
    },
    dsa_graphs: {
        topicId: "dsa.graphs",
        title: "Linked lists, trees and graphs",
        objectives: ["Describe how linked lists, binary search trees and graphs connect data through links.", "Represent a graph with an adjacency list and traverse it with breadth-first search."],
        blocks: [
            { title: "Linked lists", code: "struct Node {\n    int value;\n    Node* next;    // nullptr marks the end of the list\n};\n// 3 -> 8 -> 5 -> nullptr\nint length(const Node* head) {\n    int count = 0;\n    for (const Node* cur = head; cur != nullptr; cur = cur->next) ++count;\n    return count;\n}", text: "A linked list stores each value in a node that points to the next node. Inserting after a node you already hold is O(1) because nothing shifts, but reaching the k-th element means following k links, so indexing is O(n). In practice std::vector is usually faster unless you often insert or remove in the middle at a known position. Always handle the empty list, where head == nullptr." },
            { title: "Trees and binary search trees", code: "        8\n      /   \\\n     3     10\n    / \\      \\\n   1   6      14\n\n// Search for 6: 8 -> go left to 3 -> go right to 6 (found in 3 steps)", text: "A tree is a linked structure in which every node except the root has exactly one parent. In a binary search tree (BST), the values in a node's left subtree are smaller and those in its right subtree are larger, so a search discards one side at every step, like binary search. A balanced BST searches in O(log n), but a BST built by inserting already sorted values becomes a chain with O(n) search. std::set and std::map are implemented as balanced trees." },
            { title: "Graphs and breadth-first search", code: "#include <queue>\n#include <vector>\n// Fewest edges from start to every node; -1 means unreachable.\nstd::vector<int> bfs(const std::vector<std::vector<int>>& adj, int start) {\n    std::vector<int> dist(adj.size(), -1);\n    std::queue<int> q;\n    dist[start] = 0;\n    q.push(start);\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        for (int v : adj[u]) {\n            if (dist[v] != -1) continue;   // already discovered\n            dist[v] = dist[u] + 1;\n            q.push(v);\n        }\n    }\n    return dist;\n}", text: "A graph has nodes and edges, with no root and possibly cycles; roads between cities and course prerequisites are graphs. An adjacency list stores, for each node, the nodes it connects to, using O(V + E) memory. BFS uses a queue to visit nodes in order of distance, so in an unweighted graph it finds the path with the fewest edges in O(V + E) time. Marking nodes when they are first discovered prevents endless loops around cycles." }
        ],
        mistakes: ["Following cur->next without checking for nullptr at the end of a list.", "Assuming every BST searches in O(log n), even when it is unbalanced.", "Forgetting to mark visited nodes in a graph with cycles, so the traversal never ends."],
        takeaways: ["Linked structures trade fast indexing for cheap insertion at known positions.", "Use an adjacency list and BFS with a distance or visited array for fewest-edge paths."],
        questions: [
            { prompt: "Why does BFS find the fewest-edge path in an unweighted graph?", options: ["It follows one path as deep as possible first", "It always picks the smallest node number first", "It visits nodes in increasing order of distance from the start"], answer: 2, explanation: "The queue processes every node at distance d before any node at distance d + 1, so the first time a node is reached is along a shortest path." },
            { prompt: "What does it cost to reach the 1000th element of a singly linked list from its head?", options: ["O(1)", "O(n): follow the links one by one", "O(log n)"], answer: 1, explanation: "A linked list has no direct indexing, so you must follow each next pointer in turn." }
        ],
        exercise: {
            skill_id: "dsa",
            title: "Find the shortest prerequisite chain",
            detail: "Courses are nodes 0–4, and an edge u → v means u must be taken before v: 0→1, 0→2, 1→3, 2→3, 3→4.\n\nStep 1 — Build the adjacency list as std::vector<std::vector<int>>.\nStep 2 — Implement bfs(adj, start), returning the number of edges to every node, or -1 when a node is unreachable.\nStep 3 — Test: from 0 the distances are {0, 1, 1, 2, 3}; from 3 they are {-1, -1, -1, 0, 1}; a graph with one node and no edges gives {0}.\nStep 4 — Add the edge 4→0 to create a cycle and explain why your function still terminates.",
            proof: "Paste your C++ code, the tests and your explanation."
        }
    },
    sql_basics: {
        topicId: "data.sql",
        title: "SQL and relational databases",
        objectives: ["Explain tables, rows, primary keys and foreign keys.", "Write SELECT queries with WHERE, ORDER BY, JOIN and GROUP BY."],
        blocks: [
            { title: "Tables, keys and relationships", code: "CREATE TABLE students (\n    id    INTEGER PRIMARY KEY,\n    name  TEXT NOT NULL,\n    dept  TEXT NOT NULL\n);\nCREATE TABLE enrollments (\n    student_id  INTEGER NOT NULL REFERENCES students(id),\n    course      TEXT NOT NULL,\n    marks       INTEGER CHECK (marks BETWEEN 0 AND 100),\n    PRIMARY KEY (student_id, course)\n);", text: "A relational database stores data in tables of rows and columns. A primary key uniquely identifies each row. A foreign key (REFERENCES) links a row to a row in another table, and the database rejects links to students that do not exist. Constraints such as NOT NULL and CHECK keep invalid data out. In SQLite, foreign keys are enforced only after running PRAGMA foreign_keys = ON;." },
            { title: "Reading and changing rows", code: "SELECT name, dept\nFROM students\nWHERE dept = 'CSE'\nORDER BY name ASC\nLIMIT 10;\n\nINSERT INTO students (id, name, dept) VALUES (1, 'Tania', 'CSE');\nUPDATE enrollments SET marks = 78 WHERE student_id = 1 AND course = 'DB101';\nDELETE FROM enrollments WHERE student_id = 1 AND course = 'DB101';", text: "SELECT chooses columns, FROM chooses the table, WHERE filters rows and ORDER BY sorts the result. Text values use single quotes. UPDATE and DELETE without WHERE change every row in the table, so write the WHERE clause first and try it with a SELECT. In application code, pass values as query parameters instead of joining strings into SQL, which prevents SQL injection." },
            { title: "JOIN and GROUP BY", code: "SELECT s.name, AVG(e.marks) AS avg_marks, COUNT(*) AS courses\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nGROUP BY s.id, s.name\nHAVING AVG(e.marks) >= 60\nORDER BY avg_marks DESC;", text: "JOIN combines rows from two tables wherever the ON condition matches. An inner JOIN leaves out students with no enrollments; LEFT JOIN keeps them, with NULL in the enrollment columns. GROUP BY produces one row per group, and aggregate functions such as COUNT, SUM and AVG summarize each group. WHERE filters rows before grouping; HAVING filters groups after the aggregates are calculated." }
        ],
        mistakes: ["Running UPDATE or DELETE without a WHERE clause.", "Filtering on an aggregate such as AVG(marks) in WHERE instead of HAVING.", "Building SQL by joining user input into the query string, which allows SQL injection."],
        takeaways: ["Keys and constraints describe how tables relate and keep the data valid.", "SELECT, JOIN, WHERE, GROUP BY, HAVING and ORDER BY together answer most questions about the data."],
        questions: [
            { prompt: "Which clause filters groups after AVG has been calculated?", options: ["WHERE", "ORDER BY", "HAVING"], answer: 2, explanation: "WHERE runs before grouping, so it cannot use aggregates. HAVING filters the grouped results." },
            { prompt: "A student has no rows in enrollments. Which join still lists that student?", options: ["students LEFT JOIN enrollments", "students JOIN enrollments", "enrollments JOIN students"], answer: 0, explanation: "A LEFT JOIN keeps every row of the left table, filling the missing enrollment columns with NULL." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            review: "self",
            title: "Query a course database",
            detail: "Use SQLite (the sqlite3 tool or an online SQL playground) or PostgreSQL.\n\nStep 1 — Create the students and enrollments tables from the lesson and insert 4 students (one with no enrollments) and at least 6 enrollments.\nStep 2 — Write queries for: (a) CSE students sorted by name; (b) each student's average marks; (c) students whose average is 70 or more; (d) every student with their number of courses, showing 0 for the student with no enrollments.\nStep 3 — Show the output of each query.\nStep 4 — Explain why query (d) needs LEFT JOIN and COUNT(e.course) rather than COUNT(*).",
            proof: "Paste your SQL statements, their output and your explanation."
        }
    },
    db_schema: {
        topicId: "db.schema",
        title: "Relational schema design and constraints",
        objectives: ["Identify redundancy and update anomalies in a table design.", "Normalize data into related tables with keys, constraints and a useful index."],
        blocks: [
            { title: "Why one big table causes problems", code: "orders_flat\norder_id | customer_name | customer_phone | product | price\n1        | Rina          | 01711-000001   | Pen     | 20\n2        | Rina          | 01711-000001   | Book    | 350\n3        | Rina          | 01711-999999   | Bag     | 900   <- which phone is correct?", text: "When the same fact is stored in many rows, the copies can disagree. Changing Rina's phone means updating every one of her orders (an update anomaly); deleting her last order loses her contact details (a deletion anomaly); and you cannot record a customer before they order (an insertion anomaly). Normalization removes this redundancy by storing each fact once." },
            { title: "Normalize: one fact in one place", code: "CREATE TABLE customers (\n    id     INTEGER PRIMARY KEY,\n    name   TEXT NOT NULL,\n    phone  TEXT NOT NULL UNIQUE\n);\nCREATE TABLE products (\n    id     INTEGER PRIMARY KEY,\n    name   TEXT NOT NULL,\n    price  INTEGER NOT NULL CHECK (price >= 0)   -- taka\n);\nCREATE TABLE orders (\n    id           INTEGER PRIMARY KEY,\n    customer_id  INTEGER NOT NULL REFERENCES customers(id),\n    ordered_at   TEXT NOT NULL\n);\nCREATE TABLE order_items (\n    order_id    INTEGER NOT NULL REFERENCES orders(id),\n    product_id  INTEGER NOT NULL REFERENCES products(id),\n    quantity    INTEGER NOT NULL CHECK (quantity > 0),\n    unit_price  INTEGER NOT NULL,\n    PRIMARY KEY (order_id, product_id)\n);", text: "Each table describes one kind of thing, and foreign keys connect them. A many-to-many relationship, such as orders and products, needs a junction table (order_items). unit_price is copied into order_items on purpose: it records the price at the time of sale, which is history rather than redundancy. In normal-form terms, each column holds a single value, and every non-key column depends on the key, the whole key and nothing but the key." },
            { title: "Constraints and indexes", code: "CREATE INDEX idx_orders_customer ON orders(customer_id);\n-- speeds up: SELECT * FROM orders WHERE customer_id = 42;", text: "Constraints (PRIMARY KEY, UNIQUE, NOT NULL, CHECK and FOREIGN KEY) let the database refuse invalid data even when application code has a bug. An index is a separate sorted structure, usually a B-tree, that makes lookups on its columns fast, at the cost of extra storage and slower writes. Index the columns you often filter or join on, not every column. Primary keys and UNIQUE columns are indexed automatically in common databases." }
        ],
        mistakes: ["Storing a comma-separated list in one column, such as products = 'Pen,Book'.", "Relying only on application code to keep data valid instead of adding constraints.", "Adding an index to every column, which slows down inserts and updates."],
        takeaways: ["Store each fact once and connect tables with keys; use a junction table for many-to-many relationships.", "Constraints guard data quality, and indexes speed up frequent lookups."],
        questions: [
            { prompt: "Students take many courses, and courses have many students. How do you model this?", options: ["A junction table such as enrollments(student_id, course_id)", "A courses column in students holding a list", "Copy every student row once for each course"], answer: 0, explanation: "A junction table stores one row per student-course pair, with a foreign key to each side." },
            { prompt: "What is the main cost of adding an index?", options: ["Queries return wrong results", "Extra storage and slower inserts and updates", "The table can no longer have a primary key"], answer: 1, explanation: "Every write must also update the index, and the index takes space. Reads on the indexed columns become faster." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            review: "self",
            title: "Design a clinic appointment schema",
            detail: "A small clinic records patients (name, phone), doctors (name, specialty) and appointments (patient, doctor, date-time, status).\n\nStep 1 — Write CREATE TABLE statements with primary keys, foreign keys, NOT NULL, a UNIQUE phone and a CHECK that status is one of 'booked', 'done' or 'cancelled'.\nStep 2 — Stop a doctor from having two appointments at the same date-time with a UNIQUE constraint.\nStep 3 — Add one index that speeds up \"list all appointments for a patient\".\nStep 4 — Show that inserting an appointment for a patient who does not exist fails (in SQLite, run PRAGMA foreign_keys = ON; first), and explain each constraint you added.",
            proof: "Paste your SQL schema, the failing insert and your explanation."
        }
    },
    http_basics: {
        topicId: "network.http",
        title: "HTTP, DNS and how a web request works",
        objectives: ["Describe what happens between entering a URL and receiving a response: DNS, TCP, TLS and HTTP.", "Read an HTTP request and response, including the method, status code and headers."],
        blocks: [
            { title: "From URL to response", code: "https://example.com/courses?level=1\n\nscheme: https\nhost:   example.com   -> DNS lookup -> IP address\nport:   443 (the default for https)\npath:   /courses\nquery:  level=1", text: "The browser first asks DNS to translate the host name into an IP address. It then opens a TCP connection to that address on port 443 and performs a TLS handshake, which checks the server's certificate and encrypts the connection. Only then does it send an HTTP request for the path /courses with the query string level=1. Plain http uses port 80 and is not encrypted." },
            { title: "Requests and responses", code: "GET /api/courses?level=1 HTTP/1.1\nHost: example.com\nAccept: application/json\n\nHTTP/1.1 200 OK\nContent-Type: application/json\nCache-Control: max-age=60\n\n[{\"id\": 1, \"title\": \"C++ basics\"}]", text: "A request has a method, a path, headers and an optional body. GET reads data, POST creates or submits, PUT replaces, PATCH updates part of a resource and DELETE removes it. GET, PUT and DELETE are meant to be idempotent: repeating them has the same effect as doing them once. Headers carry metadata such as the body's Content-Type, credentials and caching rules. HTTP is stateless, so each request must carry what the server needs; logins therefore use cookies or tokens." },
            { title: "Status codes show which side failed", code: "200 OK                     success\n201 Created                a new resource was created\n301 / 302                  redirect: see the Location header\n400 Bad Request            the client sent invalid data\n401 Unauthorized           missing or invalid credentials\n403 Forbidden              authenticated, but not allowed\n404 Not Found              nothing at this path\n429 Too Many Requests      rate limited: slow down\n500 Internal Server Error  the server failed\n503 Service Unavailable    the server is down or overloaded", text: "2xx means success, 3xx redirection, 4xx a problem with the request and 5xx a problem on the server. When debugging, the status code tells you where to look first: for a 4xx, fix the request; for a 5xx, check the server and its logs. You can inspect real traffic in the browser's developer tools (Network tab) or with curl -i followed by a URL." }
        ],
        mistakes: ["Treating 401 and 403 as the same: 401 means not authenticated, 403 means authenticated but not permitted.", "Using GET for actions that change data, which caches and link prefetchers may repeat.", "Sending passwords or tokens over plain http instead of https."],
        takeaways: ["DNS finds the server, TCP and TLS connect securely, and HTTP carries the request and response.", "Methods say what to do; status codes say what happened and which side failed."],
        questions: [
            { prompt: "An API returns 503 for a request that is valid. Where should you look first?", options: ["Your request body", "Your DNS settings", "The server's health and logs"], answer: 2, explanation: "5xx codes report a server-side failure; 503 usually means the service is down or overloaded." },
            { prompt: "What does DNS do?", options: ["Translates a host name into an IP address", "Encrypts the connection", "Chooses the HTTP method"], answer: 0, explanation: "DNS resolves names to addresses. TLS encrypts, and the client chooses the method." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            review: "self",
            title: "Inspect real HTTP traffic",
            detail: "Use curl (included in Windows 10 and later, macOS and Linux) or your browser's developer tools.\n\nStep 1 — Run curl -i https://example.com and identify the status line, the Content-Type and one other response header.\nStep 2 — Request a path that does not exist on a site you use and note the status code you get and whether it matches what you expected.\nStep 3 — Run nslookup example.com (or check the Network tab) and record the IP address that DNS returned.\nStep 4 — For each situation, name the status code an API should return and why: a wrong password; a logged-in user requesting another user's private data; creating a new course; a database crash.",
            proof: "Paste the commands, the relevant output and your four answers with reasons."
        }
    },
    engineering_modularity: {
        topicId: "engineering.modularity",
        title: "Modularity and maintainable design",
        objectives: ["Split a program into modules with one responsibility each and clear interfaces.", "Recognize tight coupling and duplication, and refactor them without changing behavior."],
        blocks: [
            { title: "One responsibility per module", code: "// Before: one function reads input, applies the rule and prints\nvoid processOrder() {\n    int qty; double price;\n    std::cin >> qty >> price;\n    double total = qty * price;\n    if (total > 1000) total *= 0.9;\n    std::cout << \"Total: \" << total << '\\n';\n}\n\n// After: the business rule is a pure function that can be tested alone\ndouble orderTotal(int qty, double price) {\n    double total = qty * price;\n    return total > 1000 ? total * 0.9 : total;\n}", text: "A module (a function, class or file) should have one reason to change. In the first version, a new input format, a new discount rule or new output text all mean editing the same function, and the discount cannot be tested without typing input. Separating business rules from input and output makes each part simpler, reusable and testable." },
            { title: "Interfaces hide details", code: "#include <string>\nclass PaymentGateway {\npublic:\n    virtual ~PaymentGateway() = default;\n    virtual bool charge(const std::string& account, long long paisa) = 0;\n};\n\n// Checkout depends on the interface, not on one provider.\nbool checkout(PaymentGateway& gateway, const std::string& account, long long paisa) {\n    return paisa > 0 && gateway.charge(account, paisa);\n}", text: "An interface states what a module does, and its implementation decides how. In C++, header files and abstract classes with pure virtual functions are common ways to express an interface. checkout works with any gateway, such as a real mobile-payment provider or a fake one in tests, so changing provider does not ripple through the code. Aim for high cohesion (related code together) and low coupling (few dependencies between modules)." },
            { title: "Refactor in small, safe steps", code: "// Duplication: the VAT rule lives in two places\ndouble invoiceTotal(double x) { return x * 1.15; }\ndouble quoteTotal(double x)   { return x * 1.15; }\n\n// Refactored: one named source of truth\nconstexpr double kVatRate = 0.15;\ndouble withVat(double x) { return x * (1 + kVatRate); }", text: "Refactoring changes structure without changing behavior. Make sure tests cover the behavior first, then make one small change, such as extracting a function or renaming a variable, and rerun the tests after each step. Remove duplication when the same rule appears in several places, because a later change might update only one copy. Prefer clear names to comments that explain unclear names, and do not add layers of abstraction the current problem does not need." }
        ],
        mistakes: ["Mixing input, business rules and output in one function, so nothing can be tested alone.", "Copying the same rule into several places instead of naming it once.", "Refactoring and changing behavior in the same step without tests to catch mistakes."],
        takeaways: ["Give each module one responsibility and depend on interfaces, not details.", "Refactor in small, tested steps that keep behavior the same."],
        questions: [
            { prompt: "Why does separating orderTotal from input and output help?", options: ["The discount rule can be tested and reused without console input", "It makes the program run faster", "C++ requires functions to be short"], answer: 0, explanation: "A pure function can be called directly from tests and from other parts of the program." },
            { prompt: "What must stay the same during a refactoring?", options: ["The file names", "The program's observable behavior", "The number of functions"], answer: 1, explanation: "Refactoring improves structure while keeping behavior; tests confirm that nothing observable changed." }
        ],
        exercise: {
            skill_id: "cpp_basics",
            title: "Refactor a grade calculator",
            detail: "Start from this function:\nvoid run() { int a, b, c; std::cin >> a >> b >> c; double avg = (a + b + c) / 3.0; if (avg >= 80) std::cout << \"A+\"; else if (avg >= 60) std::cout << \"A\"; else std::cout << \"F\"; }\n\nStep 1 — Before changing any code, write a table of expected grades for the marks (80, 80, 80), (79, 80, 80) and (59, 59, 59).\nStep 2 — Extract double average(int a, int b, int c) and std::string grade(double avg) as pure functions; keep run() for input and output only.\nStep 3 — Test with asserts: average(80, 80, 80) is 80 and its grade is \"A+\"; average(79, 80, 80) is about 79.67 and its grade is \"A\"; grade(59.0) is \"F\".\nStep 4 — Explain which parts can now change independently of each other.",
            proof: "Paste your refactored C++ code, the asserts and your explanation."
        }
    },
    delivery_releases: {
        topicId: "delivery.releases",
        title: "Builds, versions and reproducible releases",
        objectives: ["Explain how source code becomes a tested, versioned release.", "Use semantic versioning, Git tags and a scripted build that anyone can repeat."],
        blocks: [
            { title: "From source code to a release", code: "g++ -std=c++17 -Wall -Wextra -O2 src/*.cpp -o app   # build\n./run_tests                                       # test\ngit tag -a v1.2.0 -m \"Release 1.2.0\"               # name the exact commit\ngit push origin v1.2.0                            # share the tag", text: "A build turns source code into something that runs, such as compiling C++ into an executable or bundling a web app. A release is a specific, tested build that you give to users, identified by a version number. The usual order is commit, build, test, package, tag the version and publish release notes. If any step fails, stop and fix it instead of releasing." },
            { title: "Semantic versioning", code: "MAJOR.MINOR.PATCH\n1.4.2 -> 1.4.3   bug fix only                          (PATCH)\n1.4.3 -> 1.5.0   new feature, old usage still works    (MINOR)\n1.5.0 -> 2.0.0   breaking change, users must adapt     (MAJOR)", text: "Semantic versioning tells users how big a change is. Increase PATCH for backward-compatible fixes, MINOR for backward-compatible features (resetting PATCH to 0) and MAJOR for incompatible changes (resetting both). A Git tag pins a version to one exact commit, so you can always inspect or rebuild what was shipped. Keep a CHANGELOG that lists the user-visible changes in each version." },
            { title: "Reproducible builds", code: "#!/usr/bin/env bash\n# build.sh: one documented build command for everyone\nset -euo pipefail\nmkdir -p build\ng++ -std=c++17 -Wall -Wextra -O2 src/*.cpp -o build/app\n./build/app --self-test", text: "A reproducible build gives the same result on any machine from the same commit. Pin dependency versions (for example with a lock file such as package-lock.json), put the exact build command in a script or the README, and keep secrets out of the repository by using environment variables. Build on a clean machine or a CI server, not only on your laptop, to catch hidden dependencies. If a release breaks, roll back to the previous tag instead of editing the live server by hand." }
        ],
        mistakes: ["Releasing a build made on one laptop that contains uncommitted local changes.", "Moving an existing tag or reusing a version number instead of publishing a new version.", "Committing API keys or .env files into the repository."],
        takeaways: ["A release is a tested, versioned build tied to one commit by a tag.", "Pin dependencies and script the build so anyone can reproduce it."],
        questions: [
            { prompt: "Version 2.3.1 gains a new backward-compatible feature. What is the next version?", options: ["2.3.2", "3.0.0", "2.4.0"], answer: 2, explanation: "A backward-compatible feature increases MINOR and resets PATCH to 0." },
            { prompt: "What does a Git tag such as v1.2.0 give you?", options: ["A permanent name for the exact commit that was released", "A backup of the server", "Automatic tests"], answer: 0, explanation: "A tag names one commit, so the released source can always be found and rebuilt." }
        ],
        exercise: {
            skill_id: "git",
            title: "Cut a practice release",
            detail: "In a separate practice repository (not your real project):\n\nStep 1 — Add a build.sh script that compiles a small C++ program and runs one self-test, and commit it.\nStep 2 — Create an annotated tag v0.1.0 and a CHANGELOG.md entry for it.\nStep 3 — Fix a small bug, commit and tag v0.1.1. Then add a small feature and decide what the next version number should be.\nStep 4 — Show git log --oneline --decorate with the tags, and explain how you would rebuild v0.1.0 exactly. Do not push to any shared repository.",
            proof: "Submit your commands, the git log output and your versioning explanation."
        }
    },
    career_portfolio: {
        topicId: "career.portfolio",
        title: "Portfolio projects and READMEs",
        objectives: ["Choose and present portfolio projects that show real engineering decisions.", "Write a README that lets a reviewer run, understand and evaluate a project quickly."],
        blocks: [
            { title: "What makes a strong portfolio project", code: "Checklist for each project\n[ ] The problem: who has it and why it matters\n[ ] A demo link or a one-command setup\n[ ] Tests that run with one command\n[ ] A commit history that shows how it evolved\n[ ] A README with decisions, trade-offs and limitations\n[ ] No secrets, passwords or API keys in the repository", text: "Two or three finished, well-explained projects are more convincing than ten copied tutorials. A strong project solves a problem you can describe, has tests, uses version control with meaningful commits, and is deployed or easy to run. Projects tied to local needs, such as a bus-schedule lookup, a shop stock tracker or a Bangla text tool, give you concrete stories to tell in interviews." },
            { title: "A README that answers a reviewer's questions", code: "# Shop Stock Tracker\nTracks stock for a small shop and warns before items run out.\n\n## Demo\nLive link and a screenshot in docs/screenshot.png\n\n## Run locally\n    npm install\n    npm test\n    npm start\n\n## Design decisions\n- SQLite instead of PostgreSQL: one shop, no database server to manage.\n- A low-stock threshold per item, because items sell at different speeds.\n\n## Limitations and next steps\n- No multi-user login yet.\n- Tested with 5,000 items; larger shops are untested.", text: "Reviewers often spend only a few minutes on a repository. The first lines should say what the project does and for whom, followed by how to run it, the main design decisions with their trade-offs, and honest limitations. Stating limitations shows engineering judgement, not weakness." },
            { title: "Tell the story of a decision", code: "Example (STAR)\nSituation: our class project's search took 4 seconds on 50,000 records.\nTask:      I was responsible for the search feature.\nAction:    I profiled it, found a linear scan inside a loop, sorted once and used binary search.\nResult:    search fell below 50 ms, and I added a test with 50,000 records.", text: "In interviews, describe a project with a clear structure such as STAR: Situation, Task, Action (what you did and why you chose it over alternatives) and Result (what changed, measured if possible). Prepare one story about a bug you diagnosed, one about a design trade-off and one about working with others. Be precise about what you did yourself and what a teammate or a tool did." }
        ],
        mistakes: ["Listing many unfinished or copied tutorial projects with no explanation.", "A README that does not say what the project does or how to run it.", "Presenting teamwork or AI-generated work as entirely your own."],
        takeaways: ["A few finished, tested and well-documented projects beat many shallow ones.", "Explain decisions and trade-offs, and be honest about limitations and who did what."],
        questions: [
            { prompt: "What should the first lines of a project README say?", options: ["The list of every library used", "What the project does and who it is for", "The author's full CV"], answer: 1, explanation: "A reviewer first needs to know what the project is and why it exists; setup and details come next." },
            { prompt: "In the STAR method, what belongs in Action?", options: ["What you did and why you chose that approach", "The company's history", "Only the final grade"], answer: 0, explanation: "Action shows your own reasoning and contribution, which is what interviewers want to assess." }
        ],
        exercise: {
            skill_id: "git",
            review: "self",
            title: "Prepare one portfolio project",
            detail: "Pick one project you have built; a class project is fine.\n\nStep 1 — Write a README with a one-sentence summary, how to run it, two design decisions with their trade-offs and at least two honest limitations.\nStep 2 — Check the repository for secrets (.env files, passwords, API keys) and remove them; replace any real key that was ever committed.\nStep 3 — Write a STAR story of 5–8 sentences about one bug or decision in the project.\nStep 4 — Ask a friend to run the project using only your README, and note where they got stuck.",
            proof: "Paste your README text and STAR story. Do not paste private repository links or secrets."
        }
    },
    career_interviews: {
        topicId: "career.interviews",
        title: "Technical interview practice",
        objectives: ["Solve a coding problem out loud with a repeatable structure.", "Analyze time and space complexity and test your own solution during an interview."],
        blocks: [
            { title: "A structure for any coding question", code: "1. Clarify   restate the problem; ask about input size, edge cases, output\n2. Examples  work a small example by hand, including an edge case\n3. Approach  describe a simple (brute-force) idea and its complexity\n4. Improve   find the bottleneck; choose a better data structure\n5. Code      write clean code and explain as you go\n6. Test      trace your examples; check empty, single and large inputs\n7. Analyze   state the time and space complexity", text: "Interviewers assess how you think, not only whether you finish. Asking clarifying questions and explaining a simple first approach with its cost shows structured reasoning. If you get stuck, say what you are trying and ask for a hint; silence gives the interviewer nothing to evaluate." },
            { title: "Worked example: two numbers that add up to a target", code: "#include <unordered_map>\n#include <vector>\n// Returns indices {i, j} with v[i] + v[j] == target, or {-1, -1}.\nstd::vector<int> twoSum(const std::vector<int>& v, int target) {\n    std::unordered_map<int, int> seenAt;   // value -> index\n    for (int i = 0; i < static_cast<int>(v.size()); ++i) {\n        auto it = seenAt.find(target - v[i]);\n        if (it != seenAt.end()) return {it->second, i};\n        seenAt[v[i]] = i;\n    }\n    return {-1, -1};\n}", text: "Brute force checks every pair: O(n²) time and O(1) extra space. The improvement asks, for each number, whether its complement has already been seen. A hash map answers that in average O(1), giving O(n) time and O(n) space. Looking up before inserting means an element is never paired with itself. Test aloud: {2, 7, 11, 15} with target 9 gives {0, 1}; {3, 3} with target 6 gives {0, 1}; an empty vector gives {-1, -1}." },
            { title: "Behavioral and design questions", text: "Many interviews also ask questions such as \"tell me about a difficult bug\" or \"how would you design a URL shortener?\". Answer behavioral questions with STAR stories. For design questions, start with the requirements and expected scale, sketch the main parts (clients, API, database, cache) and then discuss trade-offs. Practise with a timer and, if possible, with a friend acting as the interviewer, then review what you would explain differently next time." }
        ],
        mistakes: ["Starting to code before clarifying input limits and edge cases.", "Staying silent while thinking, so the interviewer cannot follow your reasoning.", "Declaring a solution finished without tracing an example or stating its complexity."],
        takeaways: ["Clarify, give a simple approach, improve it, code, test and analyze, all out loud.", "Know the time and space trade-offs of each data structure you choose."],
        questions: [
            { prompt: "In twoSum, why look up target - v[i] before inserting v[i]?", options: ["Because insertion is slower than lookup", "So an element is never paired with itself", "Because unordered_map keeps its keys sorted"], answer: 1, explanation: "If v[i] were inserted first, a target of 2 * v[i] would match the same element. Looking up first only finds earlier elements." },
            { prompt: "What are the time and space complexities of the hash-map twoSum?", options: ["O(n²) time, O(1) space", "O(n log n) time, O(1) space", "O(n) average time, O(n) space"], answer: 2, explanation: "Each element is looked up and inserted once in average O(1), and the map may store up to n entries." }
        ],
        exercise: {
            skill_id: "dsa",
            title: "Mock interview: first repeated character",
            detail: "Solve this as you would in an interview, writing your reasoning as comments.\nProblem: return the first character in a string that appears for a second time, or '\\0' if no character repeats. Example: \"swiss\" → 's', because the 's' at index 3 is the first repeat found while scanning.\n\nStep 1 — Write your clarifying questions and two edge cases.\nStep 2 — Describe a brute-force approach and its complexity.\nStep 3 — Implement an O(n) solution in C++ with a set or a 256-element bool array.\nStep 4 — Test \"swiss\" → 's', \"abc\" → '\\0', \"\" → '\\0' and \"abba\" → 'b', and state the time and space complexity.",
            proof: "Paste your comments, C++ code, tests and complexity analysis."
        }
    }
};
if (typeof module !== "undefined" && module.exports) module.exports = { lessons: CPP_TOPIC_LESSONS };
