/* Bangla versions of the topic lessons. Code, identifiers, commands and test values stay
   in English; the shared code blocks come from careers/cpp-topic-lessons.js. */
const CPP_TOPIC_LESSONS_BN = {
    cpp_variables: {
        title: "Variable, data type ও গাণিতিক হিসাব",
        objectives: ["উপযুক্ত type দিয়ে variable declare ও initialize করতে পারবেন।", "integer division, type conversion ও বড় সংখ্যার হিসাবের ফল আগে থেকে বলতে পারবেন।"],
        blocks: [
            { title: "Variable-এর থাকে একটি type, একটি নাম ও একটি মান", text: "Type ঠিক করে দেয় একটি variable কোন ধরনের মান রাখতে পারবে এবং তার ওপর কোন কাজ চলবে। int পূর্ণসংখ্যা রাখে, double দশমিক সংখ্যা রাখে, char একটি অক্ষর রাখে, bool রাখে true বা false, আর std::string (<string> থেকে) রাখে লেখা। Variable declare করার সময়েই মান দিন: মান ছাড়া declare করা local int-এর মান অনির্ধারিত, আর সেটি পড়া undefined behavior। const দিয়ে বোঝানো হয় মানটি আর বদলানো যাবে না।" },
            { title: "Integer division ও type conversion", text: "দুটি operand-ই integer হলে / integer division করে এবং দশমিক অংশ ফেলে দেয় (শূন্যের দিকে কেটে দেয়)। % দেয় ভাগশেষ। দশমিকসহ ফল দরকার হলে ভাগ করার আগে একটি operand-কে double-এ রূপান্তর করুন। double থেকে int-এ রূপান্তরেও দশমিক অংশ কেটে যায়; এটি round করে না।" },
            { title: "সংখ্যার সীমা বুঝে type বেছে নিন", text: "প্রতিটি type-এর একটি সীমা আছে। সাধারণ platform-এ int 32 bit, তাই এর সর্বোচ্চ মান 2,147,483,647। Signed integer overflow হলো undefined behavior, তাই বড় যোগফলের জন্য long long ব্যবহার করুন, যেমন পয়সায় গোনা টাকা বা অনেক মানের যোগফল। auto initializer দেখে type ঠিক করে: auto x = 5; লিখলেও x একটি নির্দিষ্ট int।" }
        ],
        mistakes: ["দুটি operand-ই int হলে 7 / 2 থেকে 3.5 আশা করা।", "মান দেওয়ার আগেই local variable পড়া।", "ভাবা যে double থেকে int রূপান্তরে round হয়; আসলে দশমিক অংশ কেটে যায়।"],
        takeaways: ["যে মান ও কাজ দরকার, সেই অনুযায়ী type বেছে নিন এবং declare করার সময়েই মান দিন।", "Integer division দশমিক অংশ ফেলে দেয়; দশমিক দরকার হলে আগে একটি operand রূপান্তর করুন।"],
        questions: [
            { prompt: "int a = 9; int b = 4; a / b-এর মান কত?", options: ["2.25", "2", "3"], explanation: "দুটি operand-ই int, তাই integer division .25 অংশ ফেলে দেয়। ফল 2।" },
            { prompt: "কোন expression-এর মান 2.5?", options: ["5 / 2", "static_cast<double>(5 / 2)", "static_cast<double>(5) / 2"], explanation: "ভাগের আগে 5-কে double করলে দশমিক ভাগ হয়। static_cast<double>(5 / 2) আগে থেকেই কাটা 2-কে 2.0 বানায়।" }
        ],
        exercise: {
            title: "বিল ন্যায্যভাবে ভাগ করুন",
            detail: "কয়েকজন বন্ধু রেস্টুরেন্টের বিল ভাগ করবে। এমন একটি C++ প্রোগ্রাম লিখুন যা বিলটি ভাগ করে।\n\nধাপ ১ — শুরু করুন int billTaka = 1250; এবং int friends = 4; দিয়ে।\nধাপ ২ — double হিসেবে সঠিক ভাগ (312.5), integer division দিয়ে পূর্ণ টাকার ভাগ (312) এবং % দিয়ে বাকি থাকা টাকা (2) print করুন।\nধাপ ৩ — আরও দুটি ক্ষেত্র পরীক্ষা করুন: 4 জন বন্ধুর জন্য 1000 টাকা (250, 250, 0) এবং 3 জনের জন্য 7 টাকা (2.333..., 2, 1)।\nধাপ ৪ — ব্যাখ্যা করুন কেন billTaka / friends এবং static_cast<double>(billTaka) / friends আলাদা ফল দেয়।",
            proof: "আপনার C++ প্রোগ্রাম, তিনটি ক্ষেত্রের output এবং integer division নিয়ে এক বাক্যের ব্যাখ্যা পেস্ট করুন।"
        }
    },
    cpp_flow: {
        title: "Control flow: condition, loop ও return",
        objectives: ["if/else chain, for loop ও while loop ধাপে ধাপে trace করতে পারবেন।", "Loop-এর condition কীভাবে থামার সময় ঠিক করে এবং return কীভাবে function শেষ করে, তা ব্যাখ্যা করতে পারবেন।"],
        blocks: [
            { title: "Condition একটি পথ বেছে নেয়", text: "if / else if chain ওপর থেকে নিচে যাচাই হয়, আর শুধু প্রথম সত্য branch-টিই চলে। তাই ক্রম গুরুত্বপূর্ণ: marks >= 40 আগে যাচাই করলে 85-এর জন্যও ভুল করে “Pass” ফেরত আসবে। তুলনা করতে == লিখুন, = নয়: if (marks = 80) লিখলে 80 assign হয় এবং সেটিকে সত্য ধরা হয়।" },
            { title: "Condition সত্য থাকা পর্যন্ত loop চলে", text: "গোনার নিয়ম জানা থাকলে for loop সুবিধাজনক: শুরু, যাচাই, হালনাগাদ। কোনো থামার শর্ত থাকলে while loop সুবিধাজনক, যেমন “আর কোনো অঙ্ক বাকি নেই”। প্রতিটি loop-কে থামার শর্তের দিকে এগোতে হয়, নইলে loop কখনো শেষ হয় না। Loop বুঝতে প্রতিটি iteration-এর পর variable-গুলোর মান একটি ছোট টেবিলে লিখুন। Edge case-ও দেখুন: n = 0 হলে এই while loop 0টি অঙ্ক গোনে, যা হয়তো আপনি চান না।" },
            { title: "return, break ও continue", text: "continue চলতি iteration-এর বাকি অংশ বাদ দেয়, break সবচেয়ে ভেতরের loop থেকে বের হয়, আর return একটি মান নিয়ে পুরো function থেকে বের হয়। একটি সাধারণ bug হলো loop-এর ভেতরে else return -1; লেখা, যা শুধু প্রথম element দেখেই থেমে যায়। প্রতিটি element যাচাই শেষ হওয়ার পরেই “পাওয়া যায়নি” সিদ্ধান্ত নিন।" }
        ],
        mistakes: ["if (x = 5) লেখা, যা তুলনা না করে assign করে।", "else-if condition এমন ক্রমে লেখা যাতে বড় শর্ত ছোট শর্তকে ঢেকে দেয়।", "সব element যাচাইয়ের আগেই loop-এর ভেতরে “পাওয়া যায়নি” ফল ফেরত দেওয়া।", "Loop-এর update ভুলে যাওয়া, ফলে condition কখনো মিথ্যা হয় না।"],
        takeaways: ["বাস্তব মান ও প্রতিটি ধাপের variable টেবিল দিয়ে control flow trace করুন।", "প্রতিটি loop-কে থামার শর্তের দিকে এগোতে হবে; return সঙ্গে সঙ্গে function শেষ করে।"],
        questions: [
            { prompt: "int count = 0; for (int i = 0; i < 10; i += 3) ++count; count-এর মান কত?", options: ["3", "4", "10"], explanation: "i-এর মান হয় 0, 3, 6 ও 9। পরের মান 12-এ i < 10 মিথ্যা, তাই body চারবার চলে।" },
            { prompt: "একটি search loop-এ লেখা আছে if (v[i] == target) return i; else return -1;। কী ভুল হয়?", options: ["প্রথম element না মিললে শুধু সেটি দেখেই -1 ফেরত দেয়", "এটি কখনো return করে না", "কোনো ভুল নেই; loop-এর পরে -1 ফেরত দেওয়ার মতোই"], explanation: "প্রথম iteration-এই দুই branch-ই return করে, তাই পরের element-গুলো কখনো দেখা হয় না। -1 loop-এর পরে ফেরত দিন।" }
        ],
        exercise: {
            title: "পাস করা শিক্ষার্থী গুনুন",
            detail: "ধাপ ১ — int countPassing(const std::vector<int>& marks, int passMark) লিখুন, যা passMark-এর সমান বা বেশি কতগুলো নম্বর আছে তা ফেরত দেয়।\nধাপ ২ — std::string label(int marks) লিখুন, যা 80 বা বেশি হলে \"A+\", 70–79 হলে \"A\", 40–69 হলে \"Pass\" এবং 40-এর কম হলে \"Fail\" ফেরত দেয়।\nধাপ ৩ — main()-এ পরীক্ষা করুন: countPassing({35, 40, 72, 90}, 40) → 3; countPassing({}, 40) → 0; label(80) → \"A+\"; label(79) → \"A\"; label(40) → \"Pass\"; label(39) → \"Fail\"।\nধাপ ৪ — countPassing({35, 40, 72, 90}, 40)-এর জন্য একটি trace table লিখুন, যাতে প্রতিটি iteration-এর পর loop variable ও count দেখা যায়।",
            proof: "আপনার C++ function, পরীক্ষাসহ main() এবং trace table পেস্ট করুন।"
        }
    },
    cpp_functions: {
        title: "Function ও সমস্যাকে ছোট অংশে ভাগ করা",
        objectives: ["স্পষ্ট parameter, return type ও একটি নির্দিষ্ট কাজসহ function লিখতে পারবেন।", "সমস্যাকে এমন ছোট function-এ ভাগ করতে পারবেন যেগুলো আলাদাভাবে পরীক্ষা করা যায়।"],
        blocks: [
            { title: "একটি function-এর গঠন", text: "Function-এর declaration বলে কী ঢুকবে (parameter) আর কী বের হবে (return type)। return type void হলে function কোনো মান ফেরত দেয় না। Caller যে argument দেয়, সেগুলো দিয়ে parameter-এর মান শুরু হয়। Function যে লাইনে call করা হয়, তার আগেই declare থাকতে হবে: main()-এর ওপরে function লিখুন, অথবা main()-এর ওপরে double average(int total, int count); এর মতো prototype দিন।" },
            { title: "কাজকে ছোট function-এ ভাগ করুন", text: "একটি দীর্ঘ main()-এর বদলে প্রতিটি function একটি কাজ করে, আর তার নাম সেই কাজটি বোঝায়। ছোট function পড়া, আবার ব্যবহার করা ও পরীক্ষা করা সহজ: পুরো প্রোগ্রাম না চালিয়েই sum({}) == 0 যাচাই করা যায়। Precondition লিখে রাখুন, যেমন maxValue-এর জন্য vector খালি হতে পারবে না, এবং caller যেন সেটি মানে তা নিশ্চিত করুন।" },
            { title: "Overloading ও default argument", text: "Overloaded function-গুলোর নাম এক, কিন্তু parameter list আলাদা; argument দেখে compiler একটি বেছে নেয়। Caller কোনো argument না দিলে default argument ব্যবহৃত হয়, আর default argument parameter list-এর শেষে থাকতে হয়। এগুলো পরিমিতভাবে ব্যবহার করুন: অনেক সময় স্পষ্ট নামের দুটি আলাদা function বোঝা সহজ।" }
        ],
        mistakes: ["এমন একটি function লেখা যা হিসাবও করে আবার print-ও করে, ফলে পরীক্ষা ও পুনর্ব্যবহার কঠিন হয়।", "non-void function-এর শেষে মান ফেরত না দিয়ে পৌঁছানো, যা undefined behavior।", "Function declare করার আগের লাইনেই তাকে call করা।"],
        takeaways: ["ভালো function-এর একটি কাজ, বোধগম্য নাম এবং স্পষ্ট input ও output থাকে।", "কাজ ভাগ করলে প্রতিটি অংশ ছোট input দিয়ে পরীক্ষা করা যায়।"],
        questions: [
            { prompt: "int twice(int x) { return x * 2; } হলে twice(twice(3))-এর মান কত?", options: ["6", "12", "9"], explanation: "ভেতরের call 6 ফেরত দেয়, আর বাইরের call সেটিকে দ্বিগুণ করে 12 বানায়।" },
            { prompt: "যে function মোট মান print করে, তার চেয়ে যে function মান ফেরত দেয় সেটি কেন ভালো?", options: ["Caller ফেরত আসা মানটি পরীক্ষা, পুনর্ব্যবহার বা নিজের মতো সাজাতে পারে", "Function-এর ভেতরে print করা নিষেধ", "void function parameter নিতে পারে না"], explanation: "ফেরত আসা মান test-এ যাচাই করা, সংরক্ষণ করা বা নানাভাবে দেখানো যায়। যে function শুধু print করে, সে হিসাবকে একটি output-এর সঙ্গে বেঁধে ফেলে।" }
        ],
        exercise: {
            title: "নম্বরের রিপোর্ট ছোট function-এ ভাগ করুন",
            detail: "ধাপ ১ — int sum(const std::vector<int>& v), double average(const std::vector<int>& v) (খালি vector-এর জন্য 0.0 ফেরত দিন) এবং int countAbove(const std::vector<int>& v, int limit) লিখুন।\nধাপ ২ — void printReport(const std::vector<int>& v) লিখুন, যা শুধু এই তিনটি function call করে ফল print করে।\nধাপ ৩ — প্রতিটি function আলাদাভাবে পরীক্ষা করুন: sum({}) → 0; average({}) → 0.0; average({70, 80, 95}) → 81.666...; countAbove({70, 80, 95}, 75) → 2।\nধাপ ৪ — ব্যাখ্যা করুন কেন sum ও average আলাদাভাবে পরীক্ষা করা একটি বড় main() পরীক্ষার চেয়ে সহজ।",
            proof: "আপনার C++ function, পরীক্ষা ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    cpp_pointers: {
        title: "Pointer, object-এর আয়ুষ্কাল ও মালিকানা",
        objectives: ["Pointer কী রাখে এবং & ও * কীভাবে ব্যবহার হয় তা ব্যাখ্যা করতে পারবেন।", "Null ও dangling pointer চিনতে পারবেন, এবং reference, container বা smart pointer দিয়ে মালিকানা সামলাতে পারবেন।"],
        blocks: [
            { title: "Pointer একটি address রাখে", text: "&score দেয় score-এর address, আর int* হলো “int-এর pointer” type। *p pointer-কে dereference করে এবং যে object-কে নির্দেশ করে সেটিতে পৌঁছায়। Reference-এর মতো নয়, pointer null হতে পারে এবং পরে অন্য object-কে নির্দেশ করতে পারে। nullptr dereference করা undefined behavior, তাই যে pointer null হতে পারে তা ব্যবহারের আগে যাচাই করুন।" },
            { title: "Pointer তার object-কে বাঁচিয়ে রাখে না", text: "কোনো local variable scope-এর বাইরে গেলে তার প্রতিটি pointer dangling হয়ে যায়। delete-এর পরেও তাই হয়, আর std::vector বড় হওয়ার সময় element সরালে তার ভেতরের pointer অবৈধ হয়ে যায়। Dangling pointer-ওয়ালা কোড একবার ঠিকমতো চলতে পারে, পরে ব্যর্থ হতে পারে; তাই একবারের output দেখে নয়, object-এর আয়ুষ্কাল ভেবে সিদ্ধান্ত নিন।" },
            { title: "std::unique_ptr দিয়ে মালিকানা", text: "নিজে new ও delete লিখলে memory leak বা দুবার delete হওয়ার ঝুঁকি থাকে। std::unique_ptr একটি object-এর মালিক এবং মালিক scope-এর বাইরে গেলে object নিজে থেকেই delete করে; এটি move করা যায় কিন্তু copy করা যায় না। সাধারণ local variable, std::vector-এর মতো container, null না হওয়া access-এর জন্য reference এবং একক মালিকানার জন্য unique_ptr ব্যবহার করুন। Raw pointer কেবল মালিকানাহীন, null হতে পারে এমন পর্যবেক্ষক হিসেবে ব্যবহার করুন।" }
        ],
        mistakes: ["nullptr হতে পারে এমন pointer যাচাই না করে dereference করা।", "Local variable-এর address ফেরত দেওয়া।", "int* p (pointer declare করে) এবং *p (dereference করে) গুলিয়ে ফেলা।"],
        takeaways: ["Pointer একটি address রাখে: & address নেয়, * object-এ পৌঁছায়।", "Pointer আয়ুষ্কাল বাড়ায় না; memory-র মালিকানা container ও unique_ptr-কে দিন।"],
        questions: [
            { prompt: "int a = 3; int* p = &a; *p += 4; a-এর মান কত?", options: ["3", "7", "a-এর address যোগ 4"], explanation: "p নির্দেশ করে a-কে, তাই *p += 4 সরাসরি a-কে 3 থেকে 7 করে।" },
            { prompt: "Function থেকে &local ফেরত দিলে সমস্যা কী?", options: ["কোনো সমস্যা নেই; address বৈধই থাকে", "Function থেকে address ফেরত দেওয়া যায় না", "Function শেষ হলে local ধ্বংস হয়, তাই pointer dangling হয়ে যায়"], explanation: "Pointer-টি যে object-কে নির্দেশ করে, তার চেয়ে বেশি সময় টিকে থাকে। পরে সেটি ব্যবহার করা undefined behavior।" }
        ],
        exercise: {
            title: "Pointer দিয়ে swap ও খোঁজা",
            detail: "ধাপ ১ — void swapValues(int* a, int* b) লিখুন, যা pointer দিয়ে দুটি int-এর মান বদলায় এবং কোনো pointer nullptr হলে কিছুই করে না।\nধাপ ২ — int* findFirst(std::vector<int>& v, int target) লিখুন, যা প্রথম মিল পাওয়া element-এর pointer, অথবা nullptr ফেরত দেয়।\nধাপ ৩ — পরীক্ষা করুন: x = 3 ও y = 8 swap করলে 8 ও 3 হয়; swapValues(&x, nullptr) x-কে বদলায় না; std::vector<int> v = {4, 9, 9}-এর জন্য findFirst(v, 9) index 1-কে নির্দেশ করে এবং *result = 0 করলে v হয় {4, 0, 9}; findFirst(v, 7) nullptr ফেরত দেয়।\nধাপ ৪ — ব্যাখ্যা করুন কেন পরে v.push_back(5) call করলে findFirst-এর ফেরত দেওয়া pointer অবৈধ হতে পারে।",
            proof: "আপনার C++ কোড, পরীক্ষা এবং pointer অবৈধ হওয়ার ব্যাখ্যা পেস্ট করুন।"
        }
    },
    cpp_oop: {
        title: "Class, invariant ও composition",
        objectives: ["Private member ও public member function দিয়ে এমন class নকশা করতে পারবেন যা তার data সবসময় বৈধ রাখে।", "Constructor ও composition দিয়ে ছোট object থেকে বড় object তৈরি করতে পারবেন।"],
        blocks: [
            { title: "Encapsulation একটি invariant রক্ষা করে", text: "Invariant হলো এমন একটি নিয়ম যা সবসময় সত্য থাকতে হবে; এখানে balance কখনো ঋণাত্মক হবে না। balance_ private হওয়ায় কেবল member function সেটি বদলাতে পারে, আর প্রতিটি member function নিয়মটি যাচাই করে। অন্য কোড public interface ব্যবহার করে, balance_ = -500 লিখতে পারে না। balance()-এর পরের const প্রতিশ্রুতি দেয় যে এটি call করলে object বদলাবে না।" },
            { title: "Constructor একটি বৈধ অবস্থা তৈরি করে", text: "Object তৈরি হওয়ার সময় constructor চলে এবং object-কে বৈধ অবস্থায় রাখতে হয়। Member initializer list (: balance_(...)) constructor-এর body চলার আগেই member-এর মান দেয়; const ও reference member সেখানেই initialize করতে হয়। explicit ভুল করে রূপান্তর আটকায়, যেমন 500 সংখ্যাকে BankAccount হিসেবে ধরে নেওয়া।" },
            { title: "আগে composition, shared interface-এর জন্য inheritance", text: "Composition অন্য object দিয়ে একটি class তৈরি করে: একজন customer-এর একটি account আছে। Inheritance বোঝায় একটি type অন্যটির একটি ধরন, আর virtual function থাকলে বিভিন্ন type-কে একটি base-class interface দিয়ে ব্যবহার করা যায়, যেমন একাধিক Shape class যারা প্রত্যেকে area() দেয়। Inheritance class-গুলোকে শক্তভাবে বেঁধে ফেলে, তাই composition দিয়ে শুরু করুন এবং type-গুলো সত্যিই একটি interface ভাগ করলে inheritance ব্যবহার করুন।" }
        ],
        mistakes: ["সব data member public রাখা, ফলে যেকোনো কোড invariant ভাঙতে পারে।", "Constructor কোনো member-এর মান দিতে ভুলে যাওয়া।", "Composition যেখানে সম্পর্কটি ভালোভাবে বোঝায়, সেখানে শুধু কোড পুনর্ব্যবহারের জন্য inheritance ব্যবহার করা।"],
        takeaways: ["Private data এবং নিয়ম যাচাই করা public member function একটি object-কে বৈধ রাখে।", "Constructor invariant প্রতিষ্ঠা করে; “has-a” সম্পর্কের জন্য composition ব্যবহার করুন।"],
        questions: [
            { prompt: "BankAccount-এ balance_ কেন private?", options: ["যাতে কেবল নিয়ম যাচাই করা member function সেটি বদলাতে পারে", "Private member দ্রুত চলে", "যাতে class-টি copy করা না যায়"], explanation: "Access control প্রতিটি পরিবর্তনকে withdraw ও deposit-এর মধ্য দিয়ে নেয়, যারা balance ঋণাত্মক না হওয়ার নিয়ম মানায়।" },
            { prompt: "BankAccount a(1000); a.withdraw(1500); এরপর a.balance() কত?", options: ["-500", "1000", "0"], explanation: "Balance-এর চেয়ে বেশি টাকা তুলতে চাইলে withdraw false ফেরত দেয় এবং balance বদলায় না।" }
        ],
        exercise: {
            title: "লাইব্রেরির বইয়ের জন্য একটি class তৈরি করুন",
            detail: "Book নামে একটি class লিখুন, যার private member হলো title_ (std::string), totalCopies_ ও available_ (int)।\n\nধাপ ১ — Constructor একটি title ও কপির সংখ্যা নেয়; ঋণাত্মক সংখ্যা হলে 0 ধরা হয়, আর শুরুতে available_ হয় totalCopies_-এর সমান।\nধাপ ২ — bool borrow() (কোনো কপি না থাকলে ব্যর্থ), bool giveBack() (সব কপি আগেই ফেরত থাকলে ব্যর্থ) এবং int available() const যোগ করুন।\nধাপ ৩ — পরীক্ষা করুন: 2 কপির বই দুবার ধার দেওয়া যায়, তৃতীয়বার ব্যর্থ হয়; এরপর giveBack দুবার সফল হয় এবং তৃতীয়বার ব্যর্থ হয়; Book(\"X\", -3)-এ 0টি কপি available থাকে।\nধাপ ৪ — আপনার class কোন invariant রক্ষা করে, তা এক বাক্যে লিখুন।",
            proof: "আপনার C++ class, পরীক্ষা এবং invariant পেস্ট করুন।"
        }
    },
    dsa_collections: {
        title: "Vector, sorting ও সঠিক container বেছে নেওয়া",
        objectives: ["std::vector ও std::sort দিয়ে data রাখা, ঘুরে দেখা ও সাজানো শিখবেন।", "কাজে কোন operation লাগবে এবং তার time complexity দেখে vector, set ও unordered_map-এর মধ্যে বেছে নিতে পারবেন।"],
        blocks: [
            { title: "std::vector: পাশাপাশি সাজানো, আকার বদলাতে পারে", text: "Vector তার element-গুলো memory-তে পাশাপাশি রাখে, তাই index দিয়ে পৌঁছানো O(1) এবং iteration দ্রুত। push_back শেষে element যোগ করে amortized O(1)-এ। শুরুতে বা মাঝখানে insert বা erase করলে পরের element-গুলো সরাতে হয়, যা O(n)। Copy এড়াতে বড় vector-কে const std::vector<int>& হিসেবে পাঠান।" },
            { title: "std::sort দিয়ে সাজানো", text: "std::sort-এর সময় লাগে O(n log n)। নিজের comparator শুধু তখনই true ফেরত দেবে যখন a-কে b-এর আগে রাখতে হবে, এবং এটি strict ordering হতে হবে: > এর জায়গায় >= লিখলে নিয়ম ভাঙে এবং undefined behavior হয়। std::sort stable নয়; সমান element-এর আগের ক্রম রাখতে হলে std::stable_sort ব্যবহার করুন। আগে sort করলে binary search সম্ভব হয় এবং একই মানগুলো পাশাপাশি চলে আসে।" },
            { title: "Operation দেখে container বেছে নিন", text: "প্রোগ্রাম কোন কাজটি সবচেয়ে বেশি করে, সেটি জিজ্ঞেস করুন। std::vector: দ্রুত index ও iteration, কিন্তু sort না থাকলে খোঁজা O(n)। std::set: অনন্য মান সাজিয়ে রাখে, insert, erase ও find O(log n)। std::unordered_map: key দিয়ে মান খোঁজা গড়ে O(1), কোনো ক্রম নেই। std::map: key অনুযায়ী সাজানো key-value জোড়া, O(log n)। কোনো ID আগে দেখা হয়েছে কি না তা set-এর কাজ; শব্দ গোনা unordered_map-এর কাজ।" }
        ],
        mistakes: ["<= বা >= দিয়ে comparator লেখা, যা strict ordering নয়।", "Loop-এর ভেতরে বারবার unsorted vector-এ খোঁজা, ফলে O(n²) কাজ হয়, যেখানে set বা map যথেষ্ট ছিল।", "push_back-এর পরেও vector-এর পুরোনো index, pointer বা iterator ধরে রাখা, অথচ vector reallocate হতে পারে।"],
        takeaways: ["Vector হলো সাধারণ পছন্দের container; std::sort দিয়ে O(n log n)-এ সাজান।", "অভ্যাসে নয়, যে খোঁজাখুঁজি দরকার তা দেখে set বা map বেছে নিন।"],
        questions: [
            { prompt: "অনেক ID-র ক্ষেত্রে “এই ID কি আগে দেখেছি?” প্রশ্নের দ্রুত উত্তর কোন container দেয়?", options: ["প্রতিবার শুরু থেকে খোঁজা std::vector<int>", "std::unordered_set<int>", "প্রতিটি insert-এর পর আবার sort করা std::vector<int>"], explanation: "Hash set গড়ে O(1)-এ উত্তর দেয়। Linear search প্রতিবার O(n) নেয়, আর বারবার sort করতে প্রতি insert-এ O(n log n) লাগে।" },
            { prompt: "n টি element-এর ওপর std::sort-এর time complexity কত?", options: ["O(n log n)", "O(log n)", "সবসময় O(n²)"], explanation: "C++ standard অনুযায়ী std::sort O(n log n) তুলনায় কাজ শেষ করে।" }
        ],
        exercise: {
            title: "শিক্ষার্থীদের ক্রম সাজান ও পুনরাবৃত্তি বাদ দিন",
            detail: "ধাপ ১ — std::vector<Student> rank(std::vector<Student> list) লিখুন, যা নম্বর অনুযায়ী বড় থেকে ছোট এবং নম্বর সমান হলে নাম অনুযায়ী বর্ণক্রমে সাজায়।\nধাপ ২ — std::vector<int> uniqueSorted(const std::vector<int>& ids) লিখুন, যা পুনরাবৃত্ত ID বাদ দিয়ে সাজানো ID ফেরত দেয় (std::set, অথবা std::sort-এর পর std::unique ও erase ব্যবহার করুন)।\nধাপ ৩ — পরীক্ষা করুন: rank({{\"Rafi\", 80}, {\"Ema\", 92}, {\"Jui\", 80}}) → Ema, Jui, Rafi; uniqueSorted({7, 3, 7, 1}) → {1, 3, 7}; খালি input-এ দুটি function-ই খালি vector ফেরত দেয়।\nধাপ ৪ — প্রতিটি function-এর time complexity লিখুন।",
            proof: "আপনার C++ function, পরীক্ষা ও complexity বিশ্লেষণ পেস্ট করুন।"
        }
    },
    testing_general: {
        title: "Test নকশা, assertion ও regression test",
        objectives: ["Requirement থেকে test case বের করতে পারবেন, যার মধ্যে সীমার মান ও অবৈধ input থাকবে।", "Automated check লিখে কোড বদলানোর সময় সেগুলোকে regression test হিসেবে রেখে দিতে পারবেন।"],
        blocks: [
            { title: "Test আসে requirement থেকে", text: "আপনার লেখা কোড থেকে নয়, কোডটিকে কী করতে হবে সেখান থেকে শুরু করুন। কাজের test case হলো সাধারণ মান, প্রতিটি সীমার দুই পাশ, খালি input এবং অবৈধ input। সীমার মান off-by-one ভুল ধরে, যেমন >= এর জায়গায় >। প্রতিটি প্রত্যাশিত ফল কোড থেকে আলাদাভাবে হিসাব করুন; প্রোগ্রামের output test-এ কপি করলে test-ও একই bug দেখাবে।" },
            { title: "Assertion: স্বয়ংক্রিয় যাচাই", text: "condition মিথ্যা হলে assert একটি বার্তা দিয়ে প্রোগ্রাম থামিয়ে দেয়, তাই নীরবে শেষ হওয়া মানে সব যাচাই সফল। NDEBUG define থাকলে assert বন্ধ থাকে, যেমন অনেক release build-এ, তাই বাস্তব প্রকল্পে GoogleTest বা Catch2-এর মতো test framework ব্যবহার হয়, যা প্রতিটি ব্যর্থ test-এর নাম দেখায়। ধাঁচটি একই থাকে: input সাজান, কোড call করুন, প্রত্যাশিত ফল assert করুন।" },
            { title: "Regression test আচরণ রক্ষা করে", text: "Regression হলো আগে ঠিকমতো চলা আচরণে নতুন bug। Bug ঠিক করার সময় আগে এমন একটি test লিখুন যা bug-এর কারণে ব্যর্থ হয়, তারপর কোড ঠিক করে test সফল হতে দেখুন। Test-টি রেখে দিন: bug ফিরে এলে suite সঙ্গে সঙ্গে ব্যর্থ হবে। প্রতিটি commit-এর আগে পুরো suite চালান, আর test-গুলো দ্রুত ও একে অপরের ওপর নির্ভরহীন রাখুন যাতে প্রায়ই চালানো যায়। সফল test দেখায় যে পরীক্ষিত ক্ষেত্রগুলো কাজ করে; কোডে কোনো bug নেই তা প্রমাণ করে না।" }
        ],
        mistakes: ["প্রোগ্রামের নিজের output থেকে প্রত্যাশিত মান নেওয়া, ফলে test-ও bug-টি পুনরাবৃত্তি করে।", "শুধু সাধারণ মান পরীক্ষা করা এবং সীমা, খালি input ও অবৈধ input বাদ দেওয়া।", "Suite সফল দেখাতে ব্যর্থ test মুছে ফেলা বা দুর্বল করা।"],
        takeaways: ["Requirement থেকে case বের করুন: সাধারণ, সীমা, খালি ও অবৈধ।", "প্রতিটি ঠিক করা bug-এর জন্য একটি regression test suite-এ স্থায়ীভাবে থাকে।"],
        questions: [
            { prompt: "500 টাকা বা তার বেশি অর্ডারে ডেলিভারি ফ্রি। সীমা যাচাইয়ের জন্য কোন জোড়া test সবচেয়ে ভালো?", options: ["100 ও 2000", "499 ও 500", "500 ও 501"], explanation: "499 ও 500 নিয়মের সীমার দুই পাশে, তাই > বনাম >= এবং off-by-one ভুল দুটোই ধরা পড়ে।" },
            { prompt: "Bug ঠিক করার আগে ব্যর্থ test লেখা কেন?", options: ["এতে বোঝা যায় test-টি bug ধরতে পারে এবং bug ফিরে এলে অজান্তে থাকে না", "এভাবে test দ্রুত চলে", "Compiler এটি বাধ্যতামূলক করে"], explanation: "যে test কখনো ব্যর্থ হয়নি, সে হয়তো bug-টি পরীক্ষাই করে না। আগে ব্যর্থ ও পরে সফল হতে দেখলে বোঝা যায় এটি সঠিক আচরণ যাচাই করছে।" }
        ],
        exercise: {
            title: "Password-এর নিয়ম পরীক্ষা করুন",
            detail: "Requirement: password বৈধ হবে যদি এতে অন্তত 8টি অক্ষর এবং অন্তত একটি অঙ্ক থাকে।\n\nধাপ ১ — প্রত্যাশিত ফলসহ অন্তত ছয়টি test case-এর একটি টেবিল লিখুন, যাতে 7 ও 8 দৈর্ঘ্য, অঙ্কহীন, শুধু অঙ্ক এবং খালি string থাকে।\nধাপ ২ — bool isValidPassword(const std::string& p) লিখুন এবং টেবিলের প্রতিটি সারিকে main()-এ একটি assert বানান।\nধাপ ৩ — ইচ্ছা করে একটি bug ঢোকান (>= 8 এর জায়গায় > 8), কোন test ব্যর্থ হয় দেখান, তারপর ঠিক করুন।\nধাপ ৪ — ব্যাখ্যা করুন আপনার কোন test-টি ওই bug-এর regression test।",
            proof: "আপনার test টেবিল, C++ কোড এবং আগে ব্যর্থ ও পরে সফল হওয়ার ব্যাখ্যা পেস্ট করুন।"
        }
    },
    career_contribute: {
        title: "Branch, pull request ও code review",
        objectives: ["Branch, push ও pull request দিয়ে পর্যালোচনার জন্য একটি নির্দিষ্ট পরিবর্তন প্রস্তাব করতে পারবেন।", "নিরাপদে merge করতে, সহজ conflict সমাধান করতে এবং review-এর মন্তব্যের উত্তর দিতে পারবেন।"],
        blocks: [
            { title: "Pull request-এর কাজের ধারা", text: "Pull request (PR) হলো maintainer-দের কাছে আপনার branch পর্যালোচনা করে merge করার অনুরোধ। প্রতিটি PR একটি পরিবর্তনে সীমাবদ্ধ রাখুন, যাতে review সহজ হয়। এর বিবরণে লিখুন কী বদলেছে, কেন বদলেছে, কীভাবে পরীক্ষা করেছেন, এবং যে issue ঠিক করে তার link দিন। দল review ব্যবহার করলে shared main branch-এ সরাসরি commit করবেন না। Open-source প্রকল্পে সাধারণত আগে repository fork করে নিজের fork থেকে PR খোলা হয়।" },
            { title: "Merge ও conflict সমাধান", text: "দুটি branch একই লাইন ভিন্নভাবে বদলালে conflict হয়। Git দুটি সংস্করণই marker-এর মধ্যে দেখায়; আপনি সঠিক ফল ঠিক করেন, marker মুছে দেন, test চালান এবং commit করেন। Review চাওয়ার আগে main থেকে branch হালনাগাদ করলে অপ্রত্যাশিত সমস্যা কমে। অন্যরা যে history pull করে ফেলেছে তা নতুন করে লিখবেন না: shared branch-এ force-push না করে নতুন commit (বা git revert) যোগ করুন।" },
            { title: "Review দেওয়া ও নেওয়া", text: "Reviewer-রা দেখেন কোড সঠিক কি না, test আছে কি না, পড়তে সহজ কি না এবং প্রকল্পের সঙ্গে মানানসই কি না। প্রতিটি মন্তব্যের উত্তর দিন: পরিবর্তন করুন, অথবা ভদ্রভাবে ব্যাখ্যা করুন কেন নয়, এবং একই branch-এ নতুন commit push করুন; PR নিজে থেকেই হালনাগাদ হয়। অন্যের কোড review করার সময় মানুষ নয়, কোড নিয়ে মন্তব্য করুন এবং নির্দিষ্ট উন্নতির পরামর্শ দিন। কোনো open-source প্রকল্পে অবদান রাখার আগে তার CONTRIBUTING ফাইল পড়ুন এবং good first issue লেবেলের issue খুঁজুন।" }
        ],
        mistakes: ["সম্পর্কহীন অনেক পরিবর্তন মিশিয়ে একটি বিশাল PR খোলা।", "ফাইলে conflict marker রেখে দেওয়া, বা test আবার না চালিয়েই commit করা।", "অন্যরা যে shared branch pull করেছে, তাতে force-push করা।"],
        takeaways: ["প্রতিটি পরিবর্তনের জন্য একটি নির্দিষ্ট branch ও PR, যার বিবরণে থাকে কী, কেন ও কীভাবে পরীক্ষা করা হয়েছে।", "সচেতনভাবে conflict সমাধান করুন, আবার test চালান এবং প্রতিটি review মন্তব্যের উত্তর দিন।"],
        questions: [
            { prompt: "Conflict হওয়া ফাইল সম্পাদনার পর কী করবেন?", options: ["Branch মুছে ফেলবেন", "সঙ্গে সঙ্গে force-push করবেন", "Marker মুছে, test চালিয়ে, git add করে commit করবেন"], explanation: "ফাইলে কাঙ্ক্ষিত বিষয়বস্তু থাকলে, test সফল হলে এবং সমাধানটি commit হলেই merge শেষ হয়।" },
            { prompt: "একটি pull request কেন একটি পরিবর্তনে সীমাবদ্ধ রাখবেন?", options: ["এতে review, পরীক্ষা ও revert করা সহজ হয়", "GitHub একটি PR-এ একটি ফাইলের বেশি দেয় না", "ছোট PR-এর review লাগে না"], explanation: "নির্দিষ্ট PR reviewer দ্রুত বুঝতে পারেন, আর সমস্যা হলে সম্পর্কহীন কাজ বাদ না দিয়েই revert করা যায়।" }
        ],
        exercise: {
            title: "Review-যোগ্য একটি পরিবর্তন অনুশীলন করুন",
            detail: "আপনার নিজের একটি practice repository-তে (আসল প্রকল্পে নয়):\n\nধাপ ১ — feature/greeting branch তৈরি করুন, README.md-তে একটি শুভেচ্ছার লাইন যোগ করে commit করুন।\nধাপ ২ — main-এ গিয়ে README-র একই লাইন অন্যভাবে বদলে commit করুন, তারপর আবার feature/greeting-এ ফিরে main merge করে একটি conflict তৈরি করুন।\nধাপ ৩ — Conflict সমাধান করে commit করুন এবং git log --oneline --graph দেখান।\nধাপ ৪ — আপনি যে PR বিবরণ জমা দিতেন (কী, কেন, কীভাবে পরীক্ষা) তা লিখুন এবং conflict কীভাবে সমাধান করেছেন ব্যাখ্যা করুন। কোনো shared repository-তে push করবেন না।",
            proof: "আপনার command-এর ধারাবাহিকতা, git log graph এবং PR বিবরণ জমা দিন; এটি C++ source code নয়।"
        }
    },
    dsa_graphs: {
        title: "Linked list, tree ও graph",
        objectives: ["Linked list, binary search tree ও graph কীভাবে link দিয়ে data যুক্ত করে তা বর্ণনা করতে পারবেন।", "Adjacency list দিয়ে graph উপস্থাপন করে breadth-first search দিয়ে ঘুরে দেখতে পারবেন।"],
        blocks: [
            { title: "Linked list", text: "Linked list প্রতিটি মান একটি node-এ রাখে, আর প্রতিটি node পরের node-কে নির্দেশ করে। হাতে থাকা কোনো node-এর পরে insert করা O(1), কারণ কিছু সরাতে হয় না; কিন্তু k-তম element-এ পৌঁছাতে k টি link পার হতে হয়, তাই index দিয়ে পৌঁছানো O(n)। বাস্তবে std::vector সাধারণত দ্রুততর, যদি না জানা অবস্থানে বারবার মাঝখানে insert বা remove করতে হয়। খালি list-এর ক্ষেত্র, অর্থাৎ head == nullptr, সবসময় সামলান।" },
            { title: "Tree ও binary search tree", text: "Tree হলো এমন linked কাঠামো যেখানে root ছাড়া প্রতিটি node-এর ঠিক একটি parent থাকে। Binary search tree-তে (BST) কোনো node-এর বাঁ দিকের subtree-র মান ছোট এবং ডান দিকের মান বড়, তাই খোঁজার সময় প্রতি ধাপে এক পাশ বাদ দেওয়া যায়, binary search-এর মতো। Balanced BST-তে খোঁজা O(log n), কিন্তু আগে থেকে সাজানো মান insert করে বানানো BST একটি শিকলের মতো হয়ে যায় এবং খোঁজা O(n) হয়। std::set ও std::map balanced tree দিয়ে তৈরি।" },
            { title: "Graph ও breadth-first search", text: "Graph-এ থাকে node ও edge; এর কোনো root নেই এবং cycle থাকতে পারে। শহরের মধ্যে রাস্তা বা কোর্সের prerequisite হলো graph। Adjacency list প্রতিটি node-এর জন্য যুক্ত node-গুলো রাখে এবং O(V + E) memory নেয়। BFS একটি queue ব্যবহার করে দূরত্বের ক্রমে node দেখে, তাই unweighted graph-এ O(V + E) সময়ে সবচেয়ে কম edge-এর পথ খুঁজে পায়। Node প্রথমবার পাওয়ার সময়েই চিহ্নিত করলে cycle-এর মধ্যে অসীম loop হয় না।" }
        ],
        mistakes: ["List-এর শেষে nullptr যাচাই না করেই cur->next অনুসরণ করা।", "ধরে নেওয়া যে প্রতিটি BST-তে খোঁজা O(log n), এমনকি balanced না হলেও।", "Cycle-ওয়ালা graph-এ visited node চিহ্নিত করতে ভুলে যাওয়া, ফলে traversal কখনো শেষ হয় না।"],
        takeaways: ["Linked কাঠামো দ্রুত index-এর বদলে জানা অবস্থানে সস্তায় insert দেয়।", "সবচেয়ে কম edge-এর পথের জন্য adjacency list এবং distance বা visited array-সহ BFS ব্যবহার করুন।"],
        questions: [
            { prompt: "Unweighted graph-এ BFS কেন সবচেয়ে কম edge-এর পথ খুঁজে পায়?", options: ["এটি আগে একটি পথ যতটা সম্ভব গভীরে অনুসরণ করে", "এটি সবসময় সবচেয়ে ছোট নম্বরের node আগে নেয়", "এটি শুরু থেকে দূরত্বের ক্রম অনুযায়ী node দেখে"], explanation: "Queue দূরত্ব d-এর সব node, d + 1 দূরত্বের যেকোনো node-এর আগে দেখে, তাই কোনো node প্রথমবার পাওয়া যায় সবচেয়ে ছোট পথেই।" },
            { prompt: "Singly linked list-এর head থেকে 1000-তম element-এ পৌঁছাতে কত খরচ?", options: ["O(1)", "O(n): একটি একটি করে link অনুসরণ করতে হয়", "O(log n)"], explanation: "Linked list-এ সরাসরি index নেই, তাই একের পর এক next pointer অনুসরণ করতে হয়।" }
        ],
        exercise: {
            title: "Prerequisite-এর সবচেয়ে ছোট শিকল খুঁজুন",
            detail: "কোর্সগুলো হলো node 0–4, আর edge u → v মানে v-এর আগে u নিতে হবে: 0→1, 0→2, 1→3, 2→3, 3→4।\n\nধাপ ১ — std::vector<std::vector<int>> হিসেবে adjacency list তৈরি করুন।\nধাপ ২ — bfs(adj, start) লিখুন, যা প্রতিটি node পর্যন্ত edge-এর সংখ্যা, আর পৌঁছানো না গেলে -1 ফেরত দেয়।\nধাপ ৩ — পরীক্ষা করুন: 0 থেকে দূরত্ব {0, 1, 1, 2, 3}; 3 থেকে {-1, -1, -1, 0, 1}; একটি node ও কোনো edge না থাকলে {0}।\nধাপ ৪ — 4→0 edge যোগ করে একটি cycle তৈরি করুন এবং ব্যাখ্যা করুন কেন আপনার function তবুও শেষ হয়।",
            proof: "আপনার C++ কোড, পরীক্ষা ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    java_objects: {
        title: "Java class, object ও reference",
        objectives: ["Field, constructor ও method-সহ Java class লিখে new দিয়ে object তৈরি করতে পারবেন।", "Java-তে primitive মান ও object reference-এর পার্থক্য ব্যাখ্যা করতে পারবেন।"],
        blocks: [
            { title: "Java-তে একটি class", text: "Java-তে সব কোড class-এর ভেতরে থাকে। Field অবস্থা রাখে, constructor (class-এর নামেই, কোনো return type নেই) শুরুর মান দেয়, আর method আচরণ ঠিক করে। Private field ও public method মিলে C++ class-এর private member-এর মতোই encapsulation দেয়। final মানে construction-এর পর field-টিতে আর নতুন মান দেওয়া যাবে না। Public class-কে একই নামের ফাইলে রাখতে হয়, এখানে Student.java।" },
            { title: "Object-এ পৌঁছানো হয় reference দিয়ে", text: "Class type-এর variable new দিয়ে তৈরি object-এর reference রাখে। একে অন্য variable-এ assign করলে object নয়, reference copy হয়। Primitive type (int, long, double, boolean, char) সরাসরি মান রাখে এবং copy হয়। Reference null হতে পারে, আর null-এর ওপর method call করলে NullPointerException হয়। Java অপ্রয়োজনীয় object নিজে থেকে garbage collection দিয়ে মুক্ত করে, তাই delete নেই।" },
            { title: "Object তুলনা: == বনাম equals", text: "Object-এর ক্ষেত্রে == যাচাই করে দুটি reference একই object-কে নির্দেশ করে কি না। Class-টি equals সংজ্ঞায়িত করলে equals বিষয়বস্তু তুলনা করে, যেমন String করে। আপনার নিজের class Object থেকে equals পায়, যা == এর মতোই আচরণ করে, যতক্ষণ না আপনি equals (এবং তার সঙ্গে hashCode) override করেন। String সবসময় equals দিয়ে তুলনা করুন।" }
        ],
        mistakes: ["String তুলনায় equals-এর বদলে == ব্যবহার করা।", "b = a লিখলে object copy হবে বলে ভাবা, অথচ দুটি নামই একটি object নির্দেশ করে।", "এখনও null থাকা reference-এর ওপর method call করা।"],
        takeaways: ["Java class-এ থাকে private field, constructor ও method; object তৈরি হয় new দিয়ে।", "Object variable reference রাখে; primitive variable মান রাখে।"],
        questions: [
            { prompt: "Student a = new Student(\"Ali\"); Student b = a; b.addCredits(4); a.getCredits() কী ফেরত দেয়?", options: ["0", "এটি compile হয় না", "4"], explanation: "a ও b একই Student object নির্দেশ করে, তাই b দিয়ে যোগ করা credit a দিয়েও দেখা যায়।" },
            { prompt: "দুটি String-এ একই লেখা আছে কি না তা ঠিকভাবে কোন expression যাচাই করে?", options: ["s1.equals(s2)", "s1 == s2", "s1 = s2"], explanation: "equals অক্ষরগুলো তুলনা করে। == object-এর পরিচয় তুলনা করে, আর = হলো assignment।" }
        ],
        exercise: {
            title: "কোর্সে ভর্তির একটি মডেল তৈরি করুন",
            detail: "Course নামে একটি Java class লিখুন, যার private field হলো code (String), capacity (int) ও enrolled (int)।\n\nধাপ ১ — Constructor code ও capacity ঠিক করে (capacity ঋণাত্মক হলে 0) এবং enrolled শুরু করে 0 থেকে।\nধাপ ২ — boolean enroll() যোগ করুন, যা কোর্স পূর্ণ হলে ব্যর্থ হয়, এবং int seatsLeft()।\nধাপ ৩ — main-এ Course c = new Course(\"CSE101\", 2) তৈরি করে তিনবার enroll() call করুন, প্রতিটি ফল (true, true, false) এবং তারপর seatsLeft() (0) print করুন।\nধাপ ৪ — Course e = new Course(\"CSE102\", 3); Course f = e; লিখে f.enroll() call করুন এবং e.seatsLeft() (2) print করুন। e কেন বদলাল তা ব্যাখ্যা করুন।",
            proof: "আপনার Java কোড, output ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    java_collections: {
        title: "Java collection ও exception",
        objectives: ["কাজ অনুযায়ী ArrayList ও HashMap-এর মধ্যে বেছে নিয়ে generics-সহ ব্যবহার করতে পারবেন।", "বিভ্রান্তিকর মান ফেরত না দিয়ে, পুনরুদ্ধারযোগ্য ত্রুটির জন্য exception throw ও catch করতে পারবেন।"],
        blocks: [
            { title: "ArrayList: ক্রমানুসারী, আকার বদলায় এমন list", text: "List<String> এমন একটি list যা শুধু String রাখে; কোণ বন্ধনীর ভেতরের type হলো generic parameter। Collection object রাখে, তাই primitive box করা হয়: List<int> নয়, List<Integer> লিখুন। get(i) দিয়ে index-এ দ্রুত পৌঁছানো যায়, আর বৈধ index 0 থেকে size() - 1। অবৈধ index দিলে C++-এর মতো undefined behavior হয় না, IndexOutOfBoundsException হয়।" },
            { title: "HashMap: key দিয়ে মান খোঁজা", text: "HashMap key-value জোড়া রাখে এবং key দিয়ে গড়ে স্থির সময়ে মান খুঁজে দেয়। প্রতিটি key একবারই থাকে, তাই আগের key-তে put করলে মান বদলে যায়। অনুপস্থিত key-র জন্য get null দেয়; ফলটি int-এ unbox করার সময় NullPointerException এড়াতে getOrDefault ব্যবহার করুন। ক্রম ও অবস্থান গুরুত্বপূর্ণ হলে list, আর নাম বা ID দিয়ে খুঁজতে হলে map ব্যবহার করুন।" },
            { title: "পুনরুদ্ধারযোগ্য ত্রুটির জন্য exception", text: "Exception স্বাভাবিক চলা থামিয়ে দেয় এবং মিলে যাওয়া catch block না পাওয়া পর্যন্ত call stack বেয়ে ওপরে যায়। কোনো method তার কাজ করতে না পারলে -1-এর মতো বিভ্রান্তিকর মান না দিয়ে exception throw করুন। যেখানে অর্থবহভাবে সাড়া দেওয়া যায়, যেমন ব্যবহারকারীকে আবার জিজ্ঞেস করা, সেখানে catch করুন। IOException-এর মতো checked exception catch করতে হয় বা throws দিয়ে ঘোষণা করতে হয়; IllegalArgumentException-এর মতো unchecked exception-এর জন্য তা লাগে না।" }
        ],
        mistakes: ["List<int> লেখা; collection-এ wrapper type Integer লাগে।", "key অনুপস্থিত থাকতে পারে জেনেও map.get(key)-কে int-এ unbox করা, ফলে NullPointerException।", "Exception catch করে উপেক্ষা করা, যা আসল bug লুকিয়ে রাখে।"],
        takeaways: ["ক্রমানুসারী item-এর জন্য ArrayList আর key দিয়ে খোঁজার জন্য HashMap ব্যবহার করুন।", "যে ব্যর্থতা caller-এর সামলানো উচিত তার জন্য exception throw করুন; যেখানে পুনরুদ্ধার সম্ভব সেখানে catch করুন।"],
        questions: [
            { prompt: "Map<String, Integer> m = new HashMap<>(); m.put(\"a\", 1); m.put(\"a\", 5); m.size() কত?", options: ["1", "2", "5"], explanation: "Key অনন্য। দ্বিতীয় put \"a\"-এর মান বদলে দেয়, তাই map-এ এখনও একটিই entry।" },
            { prompt: "নাম দিয়ে খোঁজা হবে এমন ফোন নম্বর রাখতে কোন collection সবচেয়ে ভালো?", options: ["ArrayList<String>", "HashMap<String, String>", "int[]"], explanation: "নাম থেকে নম্বরের map key দিয়ে সরাসরি খোঁজা দেয়; list হলে খুঁজে দেখতে হতো।" }
        ],
        exercise: {
            title: "শব্দের পুনরাবৃত্তি গুনুন",
            detail: "ধাপ ১ — Java method Map<String, Integer> countWords(List<String> words) লিখুন, যা বড়-ছোট হাতের অক্ষর উপেক্ষা করে প্রতিটি শব্দ কতবার আছে তা গোনে। getOrDefault বা merge-সহ HashMap ব্যবহার করুন।\nধাপ ২ — int parsePositive(String text) লিখুন, যা ঋণাত্মক সংখ্যার জন্য IllegalArgumentException throw করে এবং সংখ্যা নয় এমন লেখার জন্য NumberFormatException বাইরে যেতে দেয়।\nধাপ ৩ — পরীক্ষা করুন: countWords(List.of(\"Dhaka\", \"dhaka\", \"Sylhet\")) দেয় dhaka=2 ও sylhet=1; countWords(List.of()) খালি; parsePositive(\"7\") 7 ফেরত দেয়; parsePositive(\"-2\") ও parsePositive(\"abc\") main-এ ভিন্ন বার্তাসহ catch হয়।\nধাপ ৪ — ব্যাখ্যা করুন কেন এই কাজে list-এর চেয়ে map বেশি উপযুক্ত।",
            proof: "আপনার Java কোড, output ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    linux_shell: {
        title: "Linux shell: চলাফেরা, ফাইল ও permission",
        objectives: ["Absolute ও relative path দিয়ে pwd, ls ও cd ব্যবহার করে file system-এ চলাফেরা করতে পারবেন।", "ls -l ও chmod দিয়ে ফাইলের permission পড়তে ও বদলাতে পারবেন।"],
        blocks: [
            { title: "আমি কোথায়, এখানে কী আছে?", text: "Shell-এর সবসময় একটি current working directory থাকে। / দিয়ে শুরু হওয়া path absolute; অন্য যেকোনো path বর্তমান directory থেকে relative। . মানে বর্তমান directory, আর .. মানে তার parent। .gitignore-এর মতো ডট দিয়ে শুরু হওয়া নাম ls -a না দিলে লুকানো থাকে। টাইপের ভুল এড়াতে Tab চেপে ফাইলের নাম সম্পূর্ণ করুন।" },
            { title: "সাবধানে ফাইল নিয়ে কাজ", text: "mv ফাইল সরায় আবার নামও বদলায়। rm সঙ্গে সঙ্গে মুছে ফেলে, আর rm -r একটি folder ও তার ভেতরের সবকিছু মুছে দেয়, তাই আগে ls দিয়ে path যাচাই করুন। grep লেখার মধ্যে খোঁজে এবং server-এ log পড়ার সবচেয়ে কাজের tool-গুলোর একটি। কোনো command-এর option জানতে man ls বা ls --help পড়ুন।" },
            { title: "Permission: কে পড়তে, লিখতে বা চালাতে পারবে", text: "ফাইলের type-এর অক্ষরের পর আসে rwx-এর তিনটি দল: owner (user), group এবং বাকি সবাই। সংখ্যায় r = 4, w = 2, x = 1, তাই 640 মানে owner পড়তে-লিখতে পারবে (6), group শুধু পড়তে পারবে (4), অন্যরা কিছুই না (0)। ./deploy.sh হিসেবে চালাতে script-এর execute permission লাগে। chmod 777 এড়িয়ে চলুন, এতে প্রত্যেক ব্যবহারকারী ফাইল বদলাতে পারে। sudo administrator হিসেবে command চালায়; command-টি বুঝলে তবেই ব্যবহার করুন।" }
        ],
        mistakes: ["আগে ls দিয়ে যাচাই না করা path-এ rm -r চালানো।", "Relative ও absolute path গুলিয়ে ভুল ফাইল বদলে ফেলা।", "শুধু যতটুকু দরকার ততটুকু permission না দিয়ে, error সরাতে chmod 777 ব্যবহার করা।"],
        takeaways: ["আপনার working directory জানুন, আর path absolute নাকি relative তা বুঝুন।", "Permission হলো user, group ও others-এর জন্য rwx; যতটুকু দরকার কেবল ততটুকু দিন।"],
        questions: [
            { prompt: "আপনি /home/mitu/projects-এ আছেন। cd ../docs কোন directory খোলে?", options: ["/home/mitu/projects/docs", "/home/mitu/docs", "/docs"], explanation: ".. ওপরে /home/mitu-তে নিয়ে যায়, তারপর সেখানে docs খোঁজা হয়।" },
            { prompt: "chmod 750 app.sh group-কে কী permission দেয়?", options: ["পড়া ও চালানো", "পড়া, লেখা ও চালানো", "কিছুই না"], explanation: "মাঝের অঙ্ক 5 = 4 (পড়া) + 1 (চালানো)।" }
        ],
        exercise: {
            title: "Shell থেকে একটি practice প্রকল্প সাজান",
            detail: "Linux, macOS বা WSL ব্যবহার করুন (Windows-এ WSL ভালো; Git Bash Linux permission পুরোপুরি দেখাতে পারে না)।\n\nধাপ ১ — একটি command দিয়ে practice/src ও practice/logs তৈরি করুন।\nধাপ ২ — echo \"Build started\" লেখা practice/run.sh তৈরি করুন, শুধু নিজের জন্য চালানোর অনুমতি দিন এবং ./run.sh দিয়ে চালান।\nধাপ ৩ — practice/logs/app.log-এ দুটি লাইন লিখুন, যার একটিতে ERROR আছে, এবং grep -n দিয়ে সেই লাইন খুঁজুন।\nধাপ ৪ — run.sh-এর ls -l output দেখান এবং প্রতিটি rwx দলের মানে ব্যাখ্যা করুন। sudo বা chmod 777 ব্যবহার করবেন না।",
            proof: "আপনার চালানো command, তাদের output এবং permission-এর ব্যাখ্যা পেস্ট করুন।"
        }
    },
    linux_bash: {
        title: "Bash scripting-এর মৌলিক বিষয়",
        objectives: ["Variable, argument, condition ও loop-সহ একটি Bash script লিখতে পারবেন।", "Exit code ও set -euo pipefail ব্যবহার করে script-কে নীরবে নয়, স্পষ্টভাবে ব্যর্থ হতে দেবেন।"],
        blocks: [
            { title: "প্রথম script", text: "প্রথম লাইন (shebang) interpreter বেছে নেয়। = এর দুই পাশে space না দিয়ে variable-এ মান দিন, আর $name দিয়ে পড়ুন; \"$name\" এভাবে quote করুন যাতে space-যুক্ত মান একটি argument-ই থাকে। $1, $2 ইত্যাদি হলো argument, $# তাদের সংখ্যা, আর ${1:-world} একটি default মান দেয়। set -e কোনো command ব্যর্থ হলে script থামায়, -u unset variable-কে ত্রুটি ধরে, আর -o pipefail pipeline-এর যেকোনো অংশ ব্যর্থ হলে পুরো pipeline-কে ব্যর্থ ধরে।" },
            { title: "Condition ও exit code", text: "প্রতিটি command একটি exit code ফেরত দেয়: 0 মানে সফল, অন্য যেকোনো মান মানে ব্যর্থ। if একটি command চালিয়ে তার exit code দেখে branch বেছে নেয়, এ কারণেই if grep -q কাজ করে। [[ -f path ]] সাধারণ ফাইল আছে কি না, আর [[ -d path ]] directory আছে কি না যাচাই করে। ত্রুটির বার্তা >&2 দিয়ে standard error-এ পাঠান এবং অশূন্য code দিয়ে exit করুন, যাতে অন্য tool বুঝতে পারে script ব্যর্থ হয়েছে।" },
            { title: "ফাইল ও লাইনের ওপর loop", text: "for loop logs/*.log-এর মতো pattern থেকে পাওয়া ফাইলের নামগুলোর ওপর চলে। $(command) একটি command-এর output ধরে রাখে। কোনো মিল না পেলে grep -c 0 print করে কিন্তু exit code 1 দেয়, তাই || true লিখলে set -e script থামায় না। while IFS= read -r একটি ফাইল লাইন ধরে ধরে পড়ে, space বা backslash না বদলে।" }
        ],
        mistakes: ["name = \"x\" লিখে space দেওয়া, যা Bash name নামের command হিসেবে চালায়।", "Variable quote না করা, ফলে space-যুক্ত ফাইলের নাম কয়েকটি argument-এ ভেঙে যায়।", "Exit code উপেক্ষা করা, ফলে কোনো ধাপ ব্যর্থ হলেও script চলতে থাকে।"],
        takeaways: ["Variable quote করুন, argument যাচাই করুন এবং ত্রুটিতে অশূন্য code দিয়ে exit করুন।", "set -euo pipefail ব্যর্থতাকে নীরব না রেখে দৃশ্যমান করে।"],
        questions: [
            { prompt: "Bash-এ কোনো command-এর exit code 0 মানে কী?", options: ["সফল", "ব্যর্থ", "Command কিছু print করেনি"], explanation: "প্রচলিত নিয়মে 0 মানে সফল; যেকোনো অশূন্য exit code ব্যর্থতা বোঝায়।" },
            { prompt: "Bash-এ কোন লাইনটি ঠিকভাবে variable-এ মান দেয়?", options: ["count = 5", "count=5", "$count=5"], explanation: "Bash assignment-এ = এর দুই পাশে space থাকে না, আর $ কেবল variable পড়ার সময় লাগে।" }
        ],
        exercise: {
            title: "একটি log যাচাইকারী script লিখুন",
            detail: "check_logs.sh লিখুন, যা প্রথম argument হিসেবে একটি folder নেয়।\n\nধাপ ১ — #!/usr/bin/env bash ও set -euo pipefail দিয়ে শুরু করুন। \"${1:-}\" ব্যবহার করুন যাতে argument না থাকলে set -u ত্রুটি না দেয়।\nধাপ ২ — কোনো argument না দিলে বা folder না থাকলে standard error-এ একটি বার্তা দিয়ে exit 1 করুন।\nধাপ ৩ — Folder-এর প্রতিটি .log ফাইলের নাম এবং ERROR থাকা লাইনের সংখ্যা print করুন।\nধাপ ৪ — কোনো ফাইলে ত্রুটি থাকলে code 2, না থাকলে 0 দিয়ে exit করুন।\nএকটি পরিষ্কার log ও দুটি ERROR লাইনসহ একটি log-ওয়ালা folder দিয়ে, এবং অনুপস্থিত folder দিয়ে পরীক্ষা করুন। প্রতিবার চালানোর পর echo $? দেখান।",
            proof: "আপনার script, পরীক্ষার run এবং exit code পেস্ট করুন।"
        }
    },
    sql_basics: {
        title: "SQL ও relational database",
        objectives: ["Table, row, primary key ও foreign key ব্যাখ্যা করতে পারবেন।", "WHERE, ORDER BY, JOIN ও GROUP BY-সহ SELECT query লিখতে পারবেন।"],
        blocks: [
            { title: "Table, key ও সম্পর্ক", text: "Relational database row ও column-এর table-এ data রাখে। Primary key প্রতিটি row-কে অনন্যভাবে চিহ্নিত করে। Foreign key (REFERENCES) একটি row-কে অন্য table-এর row-এর সঙ্গে যুক্ত করে, আর অস্তিত্বহীন student-এর সঙ্গে link database প্রত্যাখ্যান করে। NOT NULL ও CHECK-এর মতো constraint অবৈধ data ঢুকতে দেয় না। SQLite-এ PRAGMA foreign_keys = ON; চালানোর পরেই foreign key কার্যকর হয়।" },
            { title: "Row পড়া ও বদলানো", text: "SELECT column বেছে নেয়, FROM table বেছে নেয়, WHERE row ছাঁকে, আর ORDER BY ফল সাজায়। লেখার মান single quote-এ থাকে। WHERE ছাড়া UPDATE ও DELETE table-এর প্রতিটি row বদলে দেয়, তাই আগে WHERE লিখে একটি SELECT দিয়ে পরীক্ষা করুন। Application কোডে string জোড়া দিয়ে SQL না বানিয়ে query parameter হিসেবে মান পাঠান; এতে SQL injection আটকায়।" },
            { title: "JOIN ও GROUP BY", text: "ON condition যেখানে মেলে, JOIN সেখানে দুটি table-এর row জোড়া দেয়। Inner JOIN-এ enrollment নেই এমন student বাদ পড়ে; LEFT JOIN তাদের রাখে, enrollment column-এ NULL দিয়ে। GROUP BY প্রতিটি দলের জন্য একটি row দেয়, আর COUNT, SUM ও AVG-এর মতো aggregate function প্রতিটি দলের সারাংশ দেয়। WHERE দল গঠনের আগে row ছাঁকে; HAVING aggregate হিসাবের পরে দল ছাঁকে।" }
        ],
        mistakes: ["WHERE ছাড়া UPDATE বা DELETE চালানো।", "AVG(marks)-এর মতো aggregate দিয়ে HAVING-এর বদলে WHERE-এ ছাঁকা।", "ব্যবহারকারীর input query string-এ জোড়া দিয়ে SQL বানানো, যা SQL injection-এর সুযোগ দেয়।"],
        takeaways: ["Key ও constraint বোঝায় table-গুলো কীভাবে সম্পর্কিত, এবং data বৈধ রাখে।", "SELECT, JOIN, WHERE, GROUP BY, HAVING ও ORDER BY মিলে data নিয়ে বেশিরভাগ প্রশ্নের উত্তর দেয়।"],
        questions: [
            { prompt: "AVG হিসাবের পরে কোন clause দল ছাঁকে?", options: ["WHERE", "ORDER BY", "HAVING"], explanation: "WHERE দল গঠনের আগে চলে, তাই aggregate ব্যবহার করতে পারে না। HAVING দল করা ফল ছাঁকে।" },
            { prompt: "একজন student-এর enrollments-এ কোনো row নেই। কোন join তবুও তাকে দেখায়?", options: ["students LEFT JOIN enrollments", "students JOIN enrollments", "enrollments JOIN students"], explanation: "LEFT JOIN বাঁ দিকের table-এর প্রতিটি row রাখে এবং অনুপস্থিত enrollment column NULL দিয়ে পূরণ করে।" }
        ],
        exercise: {
            title: "একটি কোর্স database-এ query করুন",
            detail: "SQLite (sqlite3 tool বা কোনো online SQL playground) অথবা PostgreSQL ব্যবহার করুন।\n\nধাপ ১ — পাঠের students ও enrollments table তৈরি করুন এবং 4 জন student (একজনের কোনো enrollment নেই) ও অন্তত 6টি enrollment insert করুন।\nধাপ ২ — এই query-গুলো লিখুন: (a) নাম অনুযায়ী সাজানো CSE student; (b) প্রতিটি student-এর গড় নম্বর; (c) যাদের গড় 70 বা বেশি; (d) প্রতিটি student ও তার কোর্সের সংখ্যা, যেখানে enrollment নেই এমন student-এর জন্য 0 দেখাবে।\nধাপ ৩ — প্রতিটি query-র output দেখান।\nধাপ ৪ — ব্যাখ্যা করুন কেন query (d)-তে COUNT(*) নয়, LEFT JOIN ও COUNT(e.course) লাগে।",
            proof: "আপনার SQL statement, তাদের output ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    db_schema: {
        title: "Relational schema নকশা ও constraint",
        objectives: ["Table নকশায় অপ্রয়োজনীয় পুনরাবৃত্তি ও update anomaly চিনতে পারবেন।", "Key, constraint ও একটি কাজের index-সহ data-কে সম্পর্কিত table-এ normalize করতে পারবেন।"],
        blocks: [
            { title: "একটি বড় table কেন সমস্যা তৈরি করে", text: "একই তথ্য অনেক row-তে রাখলে কপিগুলো একে অপরের সঙ্গে না মিলতে পারে। Rina-র ফোন বদলাতে হলে তার প্রতিটি order হালনাগাদ করতে হয় (update anomaly); তার শেষ order মুছলে যোগাযোগের তথ্যও হারায় (deletion anomaly); আর order করার আগে কোনো customer রাখা যায় না (insertion anomaly)। Normalization প্রতিটি তথ্য একবার রেখে এই পুনরাবৃত্তি দূর করে।" },
            { title: "Normalize: একটি তথ্য এক জায়গায়", text: "প্রতিটি table এক ধরনের জিনিস বর্ণনা করে, আর foreign key তাদের যুক্ত করে। Order ও product-এর মতো many-to-many সম্পর্কের জন্য একটি junction table (order_items) লাগে। unit_price ইচ্ছা করেই order_items-এ কপি করা হয়েছে: এটি বিক্রির সময়ের দাম রাখে, যা পুনরাবৃত্তি নয় বরং ইতিহাস। Normal form-এর ভাষায়, প্রতিটি column একটি মান রাখে, আর প্রতিটি non-key column নির্ভর করে key-এর ওপর, পুরো key-এর ওপর এবং কেবল key-এর ওপর।" },
            { title: "Constraint ও index", text: "Constraint (PRIMARY KEY, UNIQUE, NOT NULL, CHECK ও FOREIGN KEY) থাকলে application কোডে bug থাকলেও database অবৈধ data প্রত্যাখ্যান করে। Index হলো আলাদা একটি সাজানো কাঠামো, সাধারণত B-tree, যা তার column-এ খোঁজা দ্রুত করে, তবে বাড়তি জায়গা নেয় এবং লেখা ধীর করে। যে column দিয়ে প্রায়ই ছাঁকেন বা join করেন সেগুলোতে index দিন, প্রতিটি column-এ নয়। সাধারণ database-এ primary key ও UNIQUE column-এ নিজে থেকেই index থাকে।" }
        ],
        mistakes: ["একটি column-এ কমা দিয়ে আলাদা করা list রাখা, যেমন products = 'Pen,Book'।", "Constraint না দিয়ে data বৈধ রাখার দায়িত্ব শুধু application কোডের ওপর ছেড়ে দেওয়া।", "প্রতিটি column-এ index দেওয়া, যা insert ও update ধীর করে।"],
        takeaways: ["প্রতিটি তথ্য একবার রাখুন এবং key দিয়ে table যুক্ত করুন; many-to-many সম্পর্কের জন্য junction table ব্যবহার করুন।", "Constraint data-র মান রক্ষা করে, আর index ঘনঘন খোঁজা দ্রুত করে।"],
        questions: [
            { prompt: "একজন student অনেক কোর্স নেয়, আর একটি কোর্সে অনেক student থাকে। এটি কীভাবে মডেল করবেন?", options: ["enrollments(student_id, course_id)-এর মতো একটি junction table", "students-এ একটি courses column, যাতে list থাকবে", "প্রতিটি কোর্সের জন্য student-এর row একবার করে কপি"], explanation: "Junction table প্রতিটি student-কোর্স জোড়ার জন্য একটি row রাখে, যার দুই পাশে foreign key থাকে।" },
            { prompt: "Index যোগ করার প্রধান খরচ কী?", options: ["Query ভুল ফল দেয়", "বাড়তি জায়গা এবং ধীর insert ও update", "Table-এ আর primary key রাখা যায় না"], explanation: "প্রতিটি লেখার সময় index-ও হালনাগাদ করতে হয়, আর index জায়গা নেয়। Index করা column-এ পড়া দ্রুত হয়।" }
        ],
        exercise: {
            title: "একটি ক্লিনিকের appointment schema নকশা করুন",
            detail: "একটি ছোট ক্লিনিক রাখে patient (নাম, ফোন), doctor (নাম, বিশেষত্ব) এবং appointment (patient, doctor, তারিখ-সময়, status)।\n\nধাপ ১ — Primary key, foreign key, NOT NULL, UNIQUE ফোন এবং status 'booked', 'done' বা 'cancelled'-এর একটি কিনা তা যাচাইয়ের CHECK-সহ CREATE TABLE statement লিখুন।\nধাপ ২ — একটি UNIQUE constraint দিয়ে আটকান যাতে একজন doctor-এর একই তারিখ-সময়ে দুটি appointment না থাকে।\nধাপ ৩ — “একজন patient-এর সব appointment দেখাও” দ্রুত করতে একটি index যোগ করুন।\nধাপ ৪ — দেখান যে অস্তিত্বহীন patient-এর জন্য appointment insert ব্যর্থ হয় (SQLite-এ আগে PRAGMA foreign_keys = ON; চালান), এবং প্রতিটি constraint কেন দিয়েছেন ব্যাখ্যা করুন।",
            proof: "আপনার SQL schema, ব্যর্থ insert ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    http_basics: {
        title: "HTTP, DNS ও একটি web request কীভাবে কাজ করে",
        objectives: ["URL লেখা থেকে response পাওয়া পর্যন্ত কী ঘটে তা বর্ণনা করতে পারবেন: DNS, TCP, TLS ও HTTP।", "Method, status code ও header-সহ একটি HTTP request ও response পড়তে পারবেন।"],
        blocks: [
            { title: "URL থেকে response পর্যন্ত", text: "Browser প্রথমে DNS-কে host-এর নাম IP address-এ রূপান্তর করতে বলে। তারপর সেই address-এর port 443-এ TCP connection খোলে এবং TLS handshake করে, যা server-এর certificate যাচাই করে connection-কে encrypt করে। এরপরই সে /courses path ও level=1 query string-এর জন্য HTTP request পাঠায়। সাধারণ http port 80 ব্যবহার করে এবং encrypt করা থাকে না।" },
            { title: "Request ও response", text: "একটি request-এ থাকে method, path, header এবং ঐচ্ছিক body। GET data পড়ে, POST তৈরি বা জমা দেয়, PUT প্রতিস্থাপন করে, PATCH resource-এর অংশ হালনাগাদ করে, আর DELETE মুছে ফেলে। GET, PUT ও DELETE idempotent হওয়ার কথা: বারবার করলেও একবার করার মতোই প্রভাব। Header বহন করে metadata, যেমন body-র Content-Type, credential ও caching-এর নিয়ম। HTTP stateless, তাই প্রতিটি request-এ server-এর দরকারি সব তথ্য থাকতে হয়; এ কারণে login-এ cookie বা token ব্যবহার হয়।" },
            { title: "Status code দেখায় কোন পক্ষ ব্যর্থ হয়েছে", text: "2xx মানে সফল, 3xx redirect, 4xx request-এ সমস্যা, আর 5xx server-এ সমস্যা। Debug করার সময় status code বলে আগে কোথায় দেখতে হবে: 4xx হলে request ঠিক করুন; 5xx হলে server ও তার log দেখুন। Browser-এর developer tools-এর Network tab-এ বা curl -i দিয়ে URL চালিয়ে আসল traffic দেখতে পারেন।" }
        ],
        mistakes: ["401 ও 403 এক ভাবা: 401 মানে পরিচয় যাচাই হয়নি, 403 মানে পরিচয় যাচাই হয়েছে কিন্তু অনুমতি নেই।", "Data বদলায় এমন কাজে GET ব্যবহার করা, যা cache বা link prefetcher আবার চালাতে পারে।", "https-এর বদলে সাধারণ http দিয়ে password বা token পাঠানো।"],
        takeaways: ["DNS server খুঁজে দেয়, TCP ও TLS নিরাপদে যুক্ত করে, আর HTTP request ও response বহন করে।", "Method বলে কী করতে হবে; status code বলে কী ঘটেছে এবং কোন পক্ষ ব্যর্থ হয়েছে।"],
        questions: [
            { prompt: "একটি বৈধ request-এর জবাবে API 503 দিচ্ছে। আগে কোথায় দেখবেন?", options: ["আপনার request body", "আপনার DNS setting", "Server-এর অবস্থা ও log"], explanation: "5xx code server-এর দিকের ব্যর্থতা জানায়; 503 সাধারণত মানে service বন্ধ বা অতিরিক্ত চাপে আছে।" },
            { prompt: "DNS কী করে?", options: ["Host-এর নামকে IP address-এ রূপান্তর করে", "Connection encrypt করে", "HTTP method বেছে নেয়"], explanation: "DNS নামকে address-এ রূপান্তর করে। Encrypt করে TLS, আর method বেছে নেয় client।" }
        ],
        exercise: {
            title: "আসল HTTP traffic পরীক্ষা করুন",
            detail: "curl (Windows 10 ও পরের সংস্করণ, macOS ও Linux-এ থাকে) বা browser-এর developer tools ব্যবহার করুন।\n\nধাপ ১ — curl -i https://example.com চালিয়ে status line, Content-Type এবং আরেকটি response header চিহ্নিত করুন।\nধাপ ২ — আপনি ব্যবহার করেন এমন কোনো site-এ অস্তিত্বহীন একটি path request করুন, কোন status code পেলেন এবং তা প্রত্যাশামতো কি না লিখুন।\nধাপ ৩ — nslookup example.com চালান (বা Network tab দেখুন) এবং DNS যে IP address দিয়েছে তা লিখুন।\nধাপ ৪ — প্রতিটি পরিস্থিতিতে একটি API কোন status code দেবে এবং কেন, তা লিখুন: ভুল password; logged-in কোনো ব্যবহারকারী অন্য ব্যবহারকারীর ব্যক্তিগত data চাইছে; নতুন কোর্স তৈরি; database crash।",
            proof: "Command, প্রাসঙ্গিক output এবং কারণসহ আপনার চারটি উত্তর পেস্ট করুন।"
        }
    },
    engineering_modularity: {
        title: "Modularity ও রক্ষণাবেক্ষণযোগ্য নকশা",
        objectives: ["প্রোগ্রামকে এমন module-এ ভাগ করতে পারবেন যার প্রতিটির একটি দায়িত্ব ও স্পষ্ট interface আছে।", "অতিরিক্ত নির্ভরতা ও পুনরাবৃত্তি চিনে আচরণ না বদলে refactor করতে পারবেন।"],
        blocks: [
            { title: "প্রতিটি module-এর একটি দায়িত্ব", text: "একটি module (function, class বা ফাইল) বদলানোর কারণ একটিই হওয়া উচিত। প্রথম সংস্করণে নতুন input format, নতুন discount নিয়ম বা নতুন output লেখা, সবকিছুর জন্য একই function বদলাতে হয়, আর input টাইপ না করে discount পরীক্ষা করা যায় না। Business rule-কে input ও output থেকে আলাদা করলে প্রতিটি অংশ সহজ, পুনর্ব্যবহারযোগ্য ও পরীক্ষাযোগ্য হয়।" },
            { title: "Interface খুঁটিনাটি লুকিয়ে রাখে", text: "Interface বলে একটি module কী করে, আর implementation ঠিক করে কীভাবে করে। C++-এ header ফাইল এবং pure virtual function-সহ abstract class interface প্রকাশের প্রচলিত উপায়। checkout যেকোনো gateway-এর সঙ্গে কাজ করে, যেমন আসল mobile-payment provider বা test-এর জন্য নকল একটি, তাই provider বদলালে পুরো কোডে পরিবর্তন ছড়ায় না। লক্ষ্য হলো high cohesion (সম্পর্কিত কোড একসঙ্গে) এবং low coupling (module-গুলোর মধ্যে কম নির্ভরতা)।" },
            { title: "ছোট, নিরাপদ ধাপে refactor", text: "Refactoring আচরণ না বদলে কাঠামো বদলায়। আগে নিশ্চিত করুন test আচরণটি ঢেকে রেখেছে, তারপর একটি ছোট পরিবর্তন করুন, যেমন একটি function আলাদা করা বা variable-এর নাম বদলানো, এবং প্রতিটি ধাপের পর test আবার চালান। একই নিয়ম কয়েক জায়গায় থাকলে পুনরাবৃত্তি দূর করুন, কারণ পরে কোনো পরিবর্তন হয়তো একটি কপিতেই হবে। অস্পষ্ট নাম ব্যাখ্যা করা comment-এর চেয়ে স্পষ্ট নাম ভালো, আর বর্তমান সমস্যায় যা দরকার নেই এমন abstraction-এর স্তর যোগ করবেন না।" }
        ],
        mistakes: ["Input, business rule ও output এক function-এ মেশানো, ফলে কোনো অংশই আলাদাভাবে পরীক্ষা করা যায় না।", "একই নিয়ম একবার নাম দিয়ে না রেখে কয়েক জায়গায় কপি করা।", "Test ছাড়া একই ধাপে refactor ও আচরণ বদল করা।"],
        takeaways: ["প্রতিটি module-কে একটি দায়িত্ব দিন এবং খুঁটিনাটির বদলে interface-এর ওপর নির্ভর করুন।", "আচরণ একই রেখে ছোট, পরীক্ষিত ধাপে refactor করুন।"],
        questions: [
            { prompt: "orderTotal-কে input ও output থেকে আলাদা করলে কী লাভ?", options: ["Console input ছাড়াই discount-এর নিয়ম পরীক্ষা ও পুনর্ব্যবহার করা যায়", "প্রোগ্রাম দ্রুত চলে", "C++-এ function ছোট হওয়া বাধ্যতামূলক"], explanation: "Pure function সরাসরি test থেকে এবং প্রোগ্রামের অন্য অংশ থেকে call করা যায়।" },
            { prompt: "Refactoring-এর সময় কী একই থাকতে হবে?", options: ["ফাইলের নাম", "প্রোগ্রামের বাইরে থেকে দেখা আচরণ", "Function-এর সংখ্যা"], explanation: "Refactoring আচরণ একই রেখে কাঠামো উন্নত করে; test নিশ্চিত করে যে দৃশ্যমান কিছু বদলায়নি।" }
        ],
        exercise: {
            title: "একটি grade calculator refactor করুন",
            detail: "এই function দিয়ে শুরু করুন:\nvoid run() { int a, b, c; std::cin >> a >> b >> c; double avg = (a + b + c) / 3.0; if (avg >= 80) std::cout << \"A+\"; else if (avg >= 60) std::cout << \"A\"; else std::cout << \"F\"; }\n\nধাপ ১ — কোনো কোড বদলানোর আগে (80, 80, 80), (79, 80, 80) ও (59, 59, 59) নম্বরের প্রত্যাশিত grade-এর একটি টেবিল লিখুন।\nধাপ ২ — double average(int a, int b, int c) এবং std::string grade(double avg)-কে pure function হিসেবে আলাদা করুন; run()-কে শুধু input ও output-এর জন্য রাখুন।\nধাপ ৩ — assert দিয়ে পরীক্ষা করুন: average(80, 80, 80) হলো 80 এবং grade \"A+\"; average(79, 80, 80) প্রায় 79.67 এবং grade \"A\"; grade(59.0) হলো \"F\"।\nধাপ ৪ — ব্যাখ্যা করুন এখন কোন অংশগুলো একে অপরের থেকে আলাদাভাবে বদলানো যায়।",
            proof: "আপনার refactor করা C++ কোড, assert ও ব্যাখ্যা পেস্ট করুন।"
        }
    },
    delivery_releases: {
        title: "Build, version ও পুনরুৎপাদনযোগ্য release",
        objectives: ["Source code কীভাবে পরীক্ষিত, version দেওয়া release হয় তা ব্যাখ্যা করতে পারবেন।", "Semantic versioning, Git tag এবং যে কেউ পুনরায় চালাতে পারে এমন script করা build ব্যবহার করতে পারবেন।"],
        blocks: [
            { title: "Source code থেকে release", text: "Build source code-কে চলার উপযোগী কিছুতে রূপান্তর করে, যেমন C++ compile করে executable বানানো বা web app bundle করা। Release হলো একটি নির্দিষ্ট, পরীক্ষিত build যা ব্যবহারকারীদের দেওয়া হয় এবং version নম্বর দিয়ে চেনা যায়। সাধারণ ক্রম: commit, build, test, package, version tag এবং release notes প্রকাশ। কোনো ধাপ ব্যর্থ হলে release না করে থেমে ঠিক করুন।" },
            { title: "Semantic versioning", text: "Semantic versioning ব্যবহারকারীকে জানায় পরিবর্তন কতটা বড়। পুরোনো ব্যবহারের সঙ্গে সামঞ্জস্যপূর্ণ fix-এ PATCH বাড়ান, সামঞ্জস্যপূর্ণ নতুন feature-এ MINOR (PATCH 0 হয়), আর অসামঞ্জস্যপূর্ণ পরিবর্তনে MAJOR (দুটিই 0 হয়)। Git tag একটি version-কে একটি নির্দিষ্ট commit-এর সঙ্গে বেঁধে দেয়, ফলে যা প্রকাশ করেছেন তা সবসময় দেখা বা আবার build করা যায়। প্রতিটি version-এ ব্যবহারকারীর চোখে পড়া পরিবর্তনগুলো একটি CHANGELOG-এ লিখে রাখুন।" },
            { title: "পুনরুৎপাদনযোগ্য build", text: "পুনরুৎপাদনযোগ্য build একই commit থেকে যেকোনো কম্পিউটারে একই ফল দেয়। Dependency-র version নির্দিষ্ট করে রাখুন (যেমন package-lock.json-এর মতো lock ফাইল দিয়ে), সঠিক build command একটি script বা README-তে লিখুন, এবং environment variable ব্যবহার করে গোপন তথ্য repository-র বাইরে রাখুন। লুকানো নির্ভরতা ধরতে শুধু নিজের laptop নয়, একটি পরিষ্কার কম্পিউটার বা CI server-এ build করুন। Release ভেঙে গেলে live server-এ হাতে বদল না করে আগের tag-এ ফিরে যান।" }
        ],
        mistakes: ["এক laptop-এ commit না করা local পরিবর্তনসহ বানানো build release করা।", "নতুন version প্রকাশ না করে পুরোনো tag সরানো বা একই version নম্বর আবার ব্যবহার করা।", "API key বা .env ফাইল repository-তে commit করা।"],
        takeaways: ["Release হলো tag দিয়ে একটি commit-এর সঙ্গে বাঁধা, পরীক্ষিত ও version দেওয়া build।", "Dependency নির্দিষ্ট রাখুন এবং build script করুন যাতে যে কেউ তা পুনরায় তৈরি করতে পারে।"],
        questions: [
            { prompt: "Version 2.3.1-এ পুরোনো ব্যবহারের সঙ্গে সামঞ্জস্যপূর্ণ একটি নতুন feature যোগ হলো। পরের version কত?", options: ["2.3.2", "3.0.0", "2.4.0"], explanation: "সামঞ্জস্যপূর্ণ feature-এ MINOR বাড়ে এবং PATCH 0 হয়।" },
            { prompt: "v1.2.0-এর মতো একটি Git tag কী দেয়?", options: ["Release করা নির্দিষ্ট commit-এর একটি স্থায়ী নাম", "Server-এর একটি backup", "স্বয়ংক্রিয় test"], explanation: "Tag একটি commit-এর নাম দেয়, ফলে release করা source সবসময় খুঁজে পাওয়া ও আবার build করা যায়।" }
        ],
        exercise: {
            title: "একটি practice release তৈরি করুন",
            detail: "আলাদা একটি practice repository-তে (আপনার আসল প্রকল্পে নয়):\n\nধাপ ১ — একটি build.sh script যোগ করুন, যা একটি ছোট C++ প্রোগ্রাম compile করে একটি self-test চালায়, তারপর commit করুন।\nধাপ ২ — একটি annotated tag v0.1.0 এবং তার জন্য CHANGELOG.md-তে একটি entry তৈরি করুন।\nধাপ ৩ — একটি ছোট bug ঠিক করে commit করুন এবং v0.1.1 tag দিন। তারপর একটি ছোট feature যোগ করে পরের version নম্বর কী হবে ঠিক করুন।\nধাপ ৪ — tag-সহ git log --oneline --decorate দেখান এবং ব্যাখ্যা করুন কীভাবে হুবহু v0.1.0 আবার build করবেন। কোনো shared repository-তে push করবেন না।",
            proof: "আপনার command, git log output এবং versioning-এর ব্যাখ্যা জমা দিন।"
        }
    },
    career_portfolio: {
        title: "Portfolio প্রকল্প ও README",
        objectives: ["বাস্তব engineering সিদ্ধান্ত দেখায় এমন portfolio প্রকল্প বেছে নিয়ে উপস্থাপন করতে পারবেন।", "এমন README লিখতে পারবেন যা দিয়ে একজন reviewer দ্রুত প্রকল্পটি চালাতে, বুঝতে ও মূল্যায়ন করতে পারেন।"],
        blocks: [
            { title: "শক্তিশালী portfolio প্রকল্প কেমন", text: "দশটি কপি করা tutorial-এর চেয়ে দুই-তিনটি সম্পূর্ণ ও ভালোভাবে ব্যাখ্যা করা প্রকল্প বেশি বিশ্বাসযোগ্য। শক্তিশালী প্রকল্প এমন সমস্যার সমাধান করে যা আপনি বর্ণনা করতে পারেন, এতে test থাকে, অর্থবহ commit-সহ version control ব্যবহার হয়, এবং এটি deploy করা বা সহজে চালানো যায়। বাসের সময়সূচি খোঁজা, দোকানের stock হিসাব বা বাংলা লেখার tool-এর মতো স্থানীয় প্রয়োজনের প্রকল্প interview-এ বলার মতো নির্দিষ্ট গল্প দেয়।" },
            { title: "Reviewer-এর প্রশ্নের উত্তর দেয় এমন README", text: "Reviewer-রা প্রায়ই একটি repository-তে মাত্র কয়েক মিনিট দেন। প্রথম লাইনে থাকা উচিত প্রকল্পটি কী করে এবং কার জন্য, তারপর কীভাবে চালাতে হয়, প্রধান নকশার সিদ্ধান্ত ও তাদের trade-off, এবং সৎভাবে সীমাবদ্ধতা। সীমাবদ্ধতা স্বীকার করা দুর্বলতা নয়, engineering বিচারবুদ্ধির প্রমাণ।" },
            { title: "একটি সিদ্ধান্তের গল্প বলুন", text: "Interview-এ প্রকল্প বর্ণনা করুন STAR-এর মতো স্পষ্ট কাঠামোয়: Situation, Task, Action (আপনি কী করেছেন এবং অন্য বিকল্পের বদলে কেন সেটি বেছে নিয়েছেন) এবং Result (কী বদলেছে, সম্ভব হলে মাপসহ)। একটি গল্প তৈরি রাখুন আপনার খুঁজে বের করা কোনো bug নিয়ে, একটি নকশার trade-off নিয়ে এবং একটি অন্যদের সঙ্গে কাজ করা নিয়ে। কোন অংশ আপনি নিজে করেছেন আর কোনটি সহকর্মী বা কোনো tool করেছে, তা নির্দিষ্ট করে বলুন।" }
        ],
        mistakes: ["ব্যাখ্যা ছাড়া অনেক অসম্পূর্ণ বা কপি করা tutorial প্রকল্প দেখানো।", "এমন README যা বলে না প্রকল্পটি কী করে বা কীভাবে চালাতে হয়।", "দলের কাজ বা AI-এর তৈরি কাজকে পুরোপুরি নিজের বলে উপস্থাপন করা।"],
        takeaways: ["কয়েকটি সম্পূর্ণ, পরীক্ষিত ও ভালোভাবে নথিভুক্ত প্রকল্প অনেকগুলো অগভীর প্রকল্পের চেয়ে ভালো।", "সিদ্ধান্ত ও trade-off ব্যাখ্যা করুন, এবং সীমাবদ্ধতা ও কে কী করেছে তা নিয়ে সৎ থাকুন।"],
        questions: [
            { prompt: "প্রকল্পের README-র প্রথম লাইনে কী থাকা উচিত?", options: ["ব্যবহৃত প্রতিটি library-র তালিকা", "প্রকল্পটি কী করে এবং কার জন্য", "লেখকের পূর্ণ CV"], explanation: "Reviewer-এর আগে জানা দরকার প্রকল্পটি কী এবং কেন; setup ও বিস্তারিত পরে আসে।" },
            { prompt: "STAR পদ্ধতিতে Action অংশে কী থাকে?", options: ["আপনি কী করেছেন এবং কেন সেই পদ্ধতি বেছে নিয়েছেন", "প্রতিষ্ঠানের ইতিহাস", "শুধু চূড়ান্ত grade"], explanation: "Action আপনার নিজের যুক্তি ও অবদান দেখায়, যা interviewer যাচাই করতে চান।" }
        ],
        exercise: {
            title: "একটি portfolio প্রকল্প প্রস্তুত করুন",
            detail: "আপনার তৈরি একটি প্রকল্প বেছে নিন; ক্লাসের প্রকল্প হলেও চলবে।\n\nধাপ ১ — একটি README লিখুন, যাতে থাকবে এক বাক্যের সারাংশ, কীভাবে চালাতে হয়, trade-off-সহ দুটি নকশার সিদ্ধান্ত এবং অন্তত দুটি সৎ সীমাবদ্ধতা।\nধাপ ২ — Repository-তে গোপন তথ্য (.env ফাইল, password, API key) আছে কি না দেখুন এবং সরিয়ে ফেলুন; কোনো আসল key কখনো commit হয়ে থাকলে সেটি বদলে নতুন key নিন।\nধাপ ৩ — প্রকল্পের একটি bug বা সিদ্ধান্ত নিয়ে ৫–৮ বাক্যের একটি STAR গল্প লিখুন।\nধাপ ৪ — একজন বন্ধুকে শুধু আপনার README দেখে প্রকল্পটি চালাতে বলুন, এবং কোথায় আটকে গেলেন লিখে রাখুন।",
            proof: "আপনার README-র লেখা ও STAR গল্প পেস্ট করুন। ব্যক্তিগত repository-র link বা গোপন তথ্য দেবেন না।"
        }
    },
    career_interviews: {
        title: "Technical interview অনুশীলন",
        objectives: ["একটি নির্দিষ্ট কাঠামো মেনে জোরে ভেবে coding সমস্যা সমাধান করতে পারবেন।", "Interview চলাকালে time ও space complexity বিশ্লেষণ করে নিজের সমাধান পরীক্ষা করতে পারবেন।"],
        blocks: [
            { title: "যেকোনো coding প্রশ্নের জন্য একটি কাঠামো", text: "Interviewer শুধু আপনি শেষ করলেন কি না তা নয়, আপনি কীভাবে ভাবছেন তা দেখেন। স্পষ্টীকরণের প্রশ্ন করা এবং খরচসহ একটি সহজ প্রথম পদ্ধতি ব্যাখ্যা করা গোছানো যুক্তি দেখায়। আটকে গেলে বলুন কী চেষ্টা করছেন এবং একটি ইঙ্গিত চান; চুপ করে থাকলে interviewer-এর যাচাই করার মতো কিছু থাকে না।" },
            { title: "উদাহরণ: যোগফল target হয় এমন দুটি সংখ্যা", text: "Brute force প্রতিটি জোড়া যাচাই করে: O(n²) সময় ও O(1) বাড়তি জায়গা। উন্নতির প্রশ্ন হলো, প্রতিটি সংখ্যার জন্য তার পরিপূরক কি আগে দেখা হয়েছে? Hash map গড়ে O(1)-এ উত্তর দেয়, ফলে O(n) সময় ও O(n) জায়গা লাগে। Insert-এর আগে খুঁজলে কোনো element নিজের সঙ্গে জোড়া হয় না। জোরে বলে পরীক্ষা করুন: target 9-সহ {2, 7, 11, 15} দেয় {0, 1}; target 6-সহ {3, 3} দেয় {0, 1}; খালি vector দেয় {-1, -1}।" },
            { title: "আচরণগত ও নকশার প্রশ্ন", text: "অনেক interview-এ “একটি কঠিন bug-এর কথা বলুন” বা “একটি URL shortener কীভাবে নকশা করবেন?”-এর মতো প্রশ্নও থাকে। আচরণগত প্রশ্নের উত্তর দিন STAR গল্প দিয়ে। নকশার প্রশ্নে requirement ও প্রত্যাশিত পরিসর দিয়ে শুরু করুন, প্রধান অংশগুলো (client, API, database, cache) আঁকুন, তারপর trade-off নিয়ে আলোচনা করুন। টাইমার ধরে অনুশীলন করুন, সম্ভব হলে একজন বন্ধুকে interviewer বানিয়ে, তারপর ভাবুন পরেরবার কী অন্যভাবে ব্যাখ্যা করবেন।" }
        ],
        mistakes: ["Input-এর সীমা ও edge case স্পষ্ট না করেই কোড লেখা শুরু করা।", "ভাবার সময় চুপ থাকা, ফলে interviewer আপনার যুক্তি অনুসরণ করতে পারেন না।", "কোনো উদাহরণ trace না করে বা complexity না বলেই সমাধান শেষ বলে ঘোষণা করা।"],
        takeaways: ["স্পষ্ট করুন, সহজ পদ্ধতি দিন, উন্নত করুন, কোড লিখুন, পরীক্ষা ও বিশ্লেষণ করুন, সবই জোরে বলে।", "যে data structure বেছে নেন, তার time ও space trade-off জানুন।"],
        questions: [
            { prompt: "twoSum-এ v[i] insert করার আগে কেন target - v[i] খোঁজা হয়?", options: ["কারণ insert খোঁজার চেয়ে ধীর", "যাতে কোনো element নিজের সঙ্গে জোড়া না হয়", "কারণ unordered_map key সাজিয়ে রাখে"], explanation: "আগে v[i] insert করলে target যদি 2 * v[i] হয়, একই element-এর সঙ্গেই মিলে যেত। আগে খুঁজলে শুধু আগের element পাওয়া যায়।" },
            { prompt: "Hash-map দিয়ে twoSum-এর time ও space complexity কত?", options: ["O(n²) সময়, O(1) জায়গা", "O(n log n) সময়, O(1) জায়গা", "গড়ে O(n) সময়, O(n) জায়গা"], explanation: "প্রতিটি element একবার খোঁজা ও insert করা হয় গড়ে O(1)-এ, আর map-এ সর্বোচ্চ n টি entry থাকতে পারে।" }
        ],
        exercise: {
            title: "Mock interview: প্রথম পুনরাবৃত্ত অক্ষর",
            detail: "Interview-এর মতো করে সমাধান করুন এবং আপনার যুক্তি comment হিসেবে লিখুন।\nসমস্যা: একটি string-এ যে অক্ষর প্রথম দ্বিতীয়বার আসে তা ফেরত দিন, কোনো অক্ষর পুনরাবৃত্ত না হলে '\\0'। উদাহরণ: \"swiss\" → 's', কারণ scan করার সময় index 3-এর 's'-ই প্রথম পাওয়া পুনরাবৃত্তি।\n\nধাপ ১ — আপনার স্পষ্টীকরণের প্রশ্ন এবং দুটি edge case লিখুন।\nধাপ ২ — একটি brute-force পদ্ধতি ও তার complexity বর্ণনা করুন।\nধাপ ৩ — একটি set বা 256 element-এর bool array দিয়ে C++-এ O(n) সমাধান লিখুন।\nধাপ ৪ — পরীক্ষা করুন \"swiss\" → 's', \"abc\" → '\\0', \"\" → '\\0' এবং \"abba\" → 'b', এবং time ও space complexity লিখুন।",
            proof: "আপনার comment, C++ কোড, পরীক্ষা ও complexity বিশ্লেষণ পেস্ট করুন।"
        }
    }
};
if (typeof CPP_TOPIC_LESSONS !== "undefined") {
    for (const [id, bn] of Object.entries(CPP_TOPIC_LESSONS_BN)) if (Object.hasOwn(CPP_TOPIC_LESSONS, id)) CPP_TOPIC_LESSONS[id].bn = bn;
}
if (typeof module !== "undefined" && module.exports) module.exports = { bn: CPP_TOPIC_LESSONS_BN };
