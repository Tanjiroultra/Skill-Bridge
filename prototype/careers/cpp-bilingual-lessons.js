/* One reviewed static lesson pack. C++ identifiers and syntax are never translated. */
const CPP_BILINGUAL_LESSONS = {
  cpp_basics: {
    version: 'references-v1',
    questions: { think: { id: 'copy-prediction-v1', answer: 0 }, check: { id: 'reference-bonus-v1', answer: 1 } },
    en: {
      practice: {
        title: 'Apply what you learned', submission: 'Submission: ',
        passed: 'You passed the knowledge check. Apply the concept in the exercise below; run C++ tests or Git commands yourself in an appropriate local practice environment.',
        notPassed: 'You completed the check but have not passed yet. Review the explanations and retry. You can also use the exercise below to explore the concept.',
        source: 'This is an authored exercise matched to this lesson, not an AI-generated exercise. A verified lesson-specific AI exercise is not available. Your saved general AI exercises and solutions remain in AI Practice. AI code review is available here when the server is configured.',
        aiPractice: 'Generate or revisit AI practice exercises', beforeFollowup: 'After practising and reviewing feedback, ', followup: 'take the follow-up assessment', afterFollowup: '.'
      },
      title: 'Values, references, and function parameters',
      intro: 'Predict first, explore examples, then explain a new result. About 15–20 minutes.',
      labels: { language: 'Lesson language', think: 'Think first', attempt: 'Check my prediction', hint: 'Show a hint', continue: 'Open the lesson', hintFirst: 'Make a prediction before requesting a hint.', choose: 'Choose an answer first.', correct: 'Correct.', retry: 'Not quite. Trace which variable is changing, use a hint, and try again.', saved: 'Learning evidence saved in this browser.', unsaved: 'Learning evidence could not be saved. Existing records were kept; you can continue in this tab.', objectives: 'Learning objectives', examples: 'Three worked examples', output: 'Expected output', wrongRight: 'Wrong intention, right code', wrong: 'Common mistake', right: 'Corrected version', mistakes: 'Common mistakes', takeaways: 'Key takeaways', post: 'Check your understanding: a new situation', locked: 'Open and study the lesson, then mark it studied to unlock this question.', reveal: 'Explain the answer', answer: 'Answer explanation', evidence: 'Your learning evidence', caution: 'These short questions record practice evidence, not mastery or job readiness.', first: 'First prediction', attempts: 'Attempts', hints: 'Hints requested', correctLabel: 'correct', incorrectLabel: 'incorrect', pending: 'not attempted', oldCheck: 'The existing two-question check and practice workspace remain available below in English.' },
      objectives: ['Explain how a copy differs from a reference.', 'Trace which variable a function can change.', 'Choose a reference parameter when changing the caller’s variable is intentional.'],
      concepts: [
        { title: 'Start with a variable and a copy', text: 'An int variable stores an integer. In int copy = score;, copy receives score’s current value. It has its own storage: changing copy later does not change score. The assignment operator = sets a value; += adds to the current value and -= subtracts from it.' },
        { title: 'A reference is another name for the same object', text: 'int& alias = score; makes alias a reference: another name for the existing score variable. Writing through alias changes score itself. The & in this declaration means reference, not a new copy. Initialize a reference when declaring it. A reference cannot later be made to refer to a different object.' },
        { title: 'Functions can receive copies or references', text: 'A function groups reusable instructions. In void add(int value), value is a parameter: a local copy of the argument supplied by the caller. void means the function returns no value. In void add(int& value), the parameter refers to the caller’s variable. Two parameters are separated by a comma. Prefer a copy for a small input value; use a non-const reference when you intentionally change the caller’s object. A const int& parameter permits reading through that reference but prevents writing through it.' }
      ],
      examples: [
        { title: '1 · Copy versus alias', code: '#include <iostream>\nint main() {\n    int score = 10;\n    int copy = score;\n    int& alias = score;\n    copy += 5;\n    alias += 2;\n    std::cout << score << " " << copy << "\\n";\n}', output: '12 15', text: 'copy becomes 15 independently. alias names score, so adding 2 through alias changes score from 10 to 12. std::cout prints the values; " " adds a space and "\\n" starts a new line.' },
        { title: '2 · Two function calls', code: '#include <iostream>\nvoid changeCopy(int value) { value += 3; }\nvoid changeOriginal(int& value) { value += 3; }\nint main() {\n    int points = 4;\n    changeCopy(points);\n    std::cout << points << "\\n";\n    changeOriginal(points);\n    std::cout << points << "\\n";\n}', output: '4\n7', text: 'The first call changes only its local parameter, so points remains 4. The second call uses a reference parameter and changes points to 7. The parameter’s name can differ from the caller’s variable name.' },
        { title: '3 · Update a ticket budget', code: '#include <iostream>\nvoid buyTicket(int& balance, int cost) {\n    balance -= cost;\n}\nint main() {\n    int wallet = 100;\n    buyTicket(wallet, 30);\n    std::cout << "Balance: " << wallet << "\\n";\n}', output: 'Balance: 70', text: 'balance refers to wallet, while cost receives a copy of 30. Subtracting cost updates the caller’s wallet. This small example assumes the ticket is affordable; input validation is a later topic. No input or extra library is needed.' }
      ],
      wrongText: 'This is valid C++, but it fails the intention of adding points to the caller’s variable. The function changes a copy. It prints 10, not 15.',
      rightText: 'Add & to the parameter declaration. points now refers to score, so the program prints 15. When an update disappears after a function returns, inspect whether the parameter is a copy or a reference.',
      mistakes: ['Expecting a change to a copy to update the original.', 'Declaring a reference without initializing it.', 'Assuming a reference parameter is always better; it can change the caller’s data unexpectedly.'],
      takeaways: ['A copy is a separate value; a reference names the same object.', 'Trace each assignment and function parameter before predicting output.', 'Use a reference parameter only when its effects on the caller are intended.'],
      think: { prompt: 'What does this program print?', code: 'int apples = 4;\nint basket = apples;\nbasket = 9;\nstd::cout << apples;', options: ['4', '9', '13'], hint: 'apples and basket are separate int variables. Which name appears on the left of the second assignment?', explanation: 'It prints 4. basket received a copy, so assigning 9 to basket does not change apples.' },
      check: { prompt: 'A game awards a bonus. What is printed after the function call?', code: 'void addBonus(int& points) { points += 2; }\n// Inside main:\nint points = 6;\naddBonus(points);\nstd::cout << points;', options: ['6', '8', '2'], hint: 'Look at the & in the parameter declaration. Does the parameter name the caller’s variable or a separate copy?', explanation: 'It prints 8. The int& parameter refers to the caller’s points. Adding 2 changes that same variable from 6 to 8.' }
    },
    bn: {
      practice: {
        title: 'যা শিখেছেন, তা অনুশীলন করুন', submission: 'জমা দিন: ',
        passed: 'আপনি জ্ঞান যাচাইয়ে উত্তীর্ণ হয়েছেন। এবার নিচের অনুশীলনে ধারণাটি কাজে লাগান। আপনার নিজের কম্পিউটারে C++ প্রোগ্রাম চালিয়ে পরীক্ষার ফল দেখুন।',
        notPassed: 'আপনি জ্ঞান যাচাই শেষ করেছেন, তবে এখনও উত্তীর্ণ হননি। ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করুন। ধারণাটি বুঝতে নিচের অনুশীলনও করতে পারেন।',
        source: 'এই অনুশীলনটি এই পাঠের জন্য লেখা হয়েছে; এটি AI-এর তৈরি নয়। এই পাঠের সঙ্গে মেলে এমন যাচাইকৃত AI অনুশীলন এখন নেই। আপনার আগের সাধারণ AI অনুশীলন ও সমাধান AI Practice-এ আছে। সার্ভার কনফিগার করা থাকলে এখানে AI দিয়ে কোড পর্যালোচনা করা যায়।',
        aiPractice: 'AI অনুশীলন তৈরি করুন বা আগেরগুলো দেখুন', beforeFollowup: 'অনুশীলন ও মতামত পর্যালোচনার পর ', followup: 'পরবর্তী মূল্যায়নে অংশ নিন', afterFollowup: '।',
        solution: 'আপনার C++ সমাধান', placeholder: 'আপনার C++ সমাধান লিখুন বা পেস্ট করুন...', save: 'আমার সমাধান সংরক্ষণ করুন',
        saved: 'আপনার সমাধান সংরক্ষণ করা হয়েছে।', saveFailed: 'আপনার সমাধান সংরক্ষণ করা যায়নি।',
        submissionHelp: 'এখানে কোড ও পরীক্ষার ফলের বিবরণ টেক্সট হিসেবে পেস্ট করুন। ফাইল বা স্ক্রিনশট আপলোড করা যায় না। পুরোনো কোনো অনুশীলনে ফাইল চাওয়া হলে প্রাসঙ্গিক ফল এখানে লিখুন।',
        review: 'AI দিয়ে আমার কোড পর্যালোচনা করুন', privacy: 'AI পর্যালোচনার জন্য আপনার কোড GroqCloud-এ পাঠানো হয়। পাসওয়ার্ড, API key বা গোপন কোড দেবেন না।',
        empty: 'আগে আপনার C++ সমাধান লিখুন।', tooLong: 'আপনার উত্তর 6000 অক্ষরের মধ্যে হতে হবে।', reviewing: 'AI আপনার কোড পর্যালোচনা করছে...',
        correct: 'যা সঠিক মনে হচ্ছে', issues: 'সম্ভাব্য সমস্যা', hint: 'উন্নতির ইঙ্গিত', test: 'প্রস্তাবিত পরীক্ষা',
        reviewed: 'AI পর্যালোচনা শেষ হয়েছে। এটি কেবল পরামর্শ; কোড কম্পাইল বা চালানো হয়নি।', reviewFailed: 'কোড পর্যালোচনা করা যায়নি: '
      },
      title: 'মান, reference এবং function-এর parameter',
      intro: 'আগে ফল অনুমান করুন, তারপর উদাহরণ দেখুন এবং নতুন একটি প্রশ্নের উত্তর দিন। প্রায় ১৫–২০ মিনিট।',
      labels: { language: 'পাঠের ভাষা', think: 'আগে নিজে ভাবুন', attempt: 'আমার উত্তর যাচাই করুন', hint: 'একটি ইঙ্গিত দেখুন', continue: 'পাঠ খুলুন', hintFirst: 'ইঙ্গিত চাওয়ার আগে নিজে একটি উত্তর দিন।', choose: 'আগে একটি উত্তর বেছে নিন।', correct: 'সঠিক।', retry: 'এখনও সঠিক হয়নি। কোন variable বদলাচ্ছে তা ধাপে ধাপে দেখুন, ইঙ্গিত নিন এবং আবার চেষ্টা করুন।', saved: 'শেখার তথ্য এই browser-এ সংরক্ষিত হয়েছে।', unsaved: 'শেখার তথ্য সংরক্ষণ করা যায়নি। আগের তথ্য অক্ষত আছে; এই tab-এ পাঠ চালিয়ে যেতে পারেন।', objectives: 'এই পাঠে যা শিখবেন', examples: 'ধাপে ধাপে তিনটি উদাহরণ', output: 'প্রত্যাশিত output', wrongRight: 'ভুল পদ্ধতি ও সঠিক সমাধান', wrong: 'সাধারণ ভুল', right: 'সংশোধিত code', mistakes: 'যেসব ভুল এড়িয়ে চলবেন', takeaways: 'মূল কথা', post: 'বোঝাপড়া যাচাই: নতুন একটি পরিস্থিতি', locked: 'পাঠ খুলে পড়ুন, তারপর “I have studied this lesson” চাপলে প্রশ্নটি খোলা হবে।', reveal: 'উত্তরের ব্যাখ্যা দেখুন', answer: 'উত্তরের ব্যাখ্যা', evidence: 'আপনার শেখার তথ্য', caution: 'এই ছোট প্রশ্নগুলো অনুশীলনের তথ্য রাখে; এগুলো দক্ষতায় পূর্ণ দখল বা চাকরির প্রস্তুতির প্রমাণ নয়।', first: 'প্রথম উত্তর', attempts: 'চেষ্টার সংখ্যা', hints: 'চাওয়া ইঙ্গিতের সংখ্যা', correctLabel: 'সঠিক', incorrectLabel: 'ভুল', pending: 'এখনও চেষ্টা করেননি', oldCheck: 'আগের দুই প্রশ্নের যাচাই এবং অনুশীলনের workspace নিচে English-এ ব্যবহার করা যাবে।' },
      objectives: ['একটি copy এবং একটি reference-এর পার্থক্য ব্যাখ্যা করা।', 'function কোন variable বদলাতে পারে তা ধাপে ধাপে বোঝা।', 'caller-এর variable বদলাতে হলে reference parameter বেছে নেওয়া।'],
      concepts: [
        { title: 'variable ও copy দিয়ে শুরু', text: 'int variable একটি পূর্ণসংখ্যা রাখে। int copy = score; লিখলে score-এর বর্তমান মান copy-তে যায়। copy-র জন্য আলাদা জায়গা থাকে, তাই পরে copy বদলালে score বদলায় না। = দিয়ে মান বসানো হয়; += বর্তমান মানের সঙ্গে যোগ করে এবং -= বিয়োগ করে।' },
        { title: 'reference হলো একই object-এর আরেকটি নাম', text: 'int& alias = score; লিখলে alias আগে থেকে থাকা score variable-এর আরেকটি নাম হয়। alias দিয়ে মান বদলালে score-ই বদলায়। এখানে declaration-এর & reference বোঝায়, নতুন copy নয়। reference ঘোষণা করার সময়ই কোন object-কে বোঝাবে তা নির্ধারণ করতে হয়। পরে সেটিকে অন্য object-এর reference বানানো যায় না।' },
        { title: 'function-এ copy বা reference পাঠানো', text: 'function কিছু নির্দেশনা একসঙ্গে রাখে, যাতে বারবার ব্যবহার করা যায়। void add(int value)-তে value হলো parameter: caller যে argument দেয়, তার একটি স্থানীয় copy। caller হলো যে অংশ থেকে function ডাকা হয়। void মানে function কোনো মান return করে না। void add(int& value)-তে parameter সরাসরি caller-এর variable-কে বোঝায়। একাধিক parameter কমা দিয়ে আলাদা করা হয়। ছোট input-এর জন্য copy যথেষ্ট; caller-এর object ইচ্ছাকৃতভাবে বদলাতে non-const reference ব্যবহার করুন। const int& দিয়ে সেই reference ব্যবহার করে পড়া যায়, কিন্তু লেখা যায় না।' }
      ],
      examples: [
        { title: '১ · copy ও একই variable-এর অন্য নাম', output: '12 15', text: 'copy আলাদাভাবে 15 হয়। alias আসলে score-এর নাম, তাই alias-এর মাধ্যমে 2 যোগ করলে score 10 থেকে 12 হয়। std::cout মান দেখায়; " " একটি space এবং "\\n" নতুন লাইন যোগ করে।' },
        { title: '২ · দুটি function call', output: '4\n7', text: 'প্রথম call কেবল স্থানীয় parameter বদলায়, তাই points-এর মান 4 থাকে। দ্বিতীয় call reference parameter ব্যবহার করে points-কে 7 করে। parameter-এর নাম caller-এর variable-এর নাম থেকে আলাদা হতে পারে।' },
        { title: '৩ · টিকিট কেনার পর বাজেট বদলানো', output: 'Balance: 70', text: 'balance হলো wallet-এর reference, আর cost পায় 30-এর একটি copy। cost বিয়োগ করলে caller-এর wallet বদলে যায়। এই ছোট উদাহরণে টিকিট কেনার মতো টাকা আছে ধরে নেওয়া হয়েছে; input যাচাই পরের বিষয়। এখানে input বা বাড়তি library লাগে না।' }
      ],
      wrongText: 'এটি বৈধ C++ code, কিন্তু caller-এর variable-এ point যোগ করার উদ্দেশ্য পূরণ করে না। function শুধু copy বদলায়। তাই 15 নয়, 10 দেখায়।',
      rightText: 'parameter declaration-এ & যোগ করুন। এখন points হলো score-এর reference, তাই 15 দেখাবে। function শেষ হলে প্রত্যাশিত পরিবর্তন না থাকলে parameter copy নাকি reference, তা পরীক্ষা করুন।',
      mistakes: ['copy বদলালে আসল variable-ও বদলাবে ধরে নেওয়া।', 'কোন object বোঝাবে তা না বলে reference ঘোষণা করা।', 'reference parameter সব সময় ভালো ধরে নেওয়া; এতে caller-এর তথ্য অনিচ্ছাকৃতভাবে বদলে যেতে পারে।'],
      takeaways: ['copy-র মান আলাদা; reference একই object-এর নাম।', 'output অনুমান করার আগে প্রতিটি assignment ও parameter ধাপে ধাপে দেখুন।', 'caller-এর তথ্য বদলানো উদ্দেশ্য হলে তবেই reference parameter ব্যবহার করুন।'],
      think: { prompt: 'এই code কী দেখাবে?', options: ['4', '9', '13'], hint: 'apples এবং basket আলাদা int variable। দ্বিতীয় assignment-এর বাম পাশে কোন নাম আছে?', explanation: '4 দেখাবে। basket একটি copy পেয়েছে, তাই basket-এ 9 বসালে apples বদলায় না।' },
      check: { prompt: 'একটি game-এ bonus দেওয়া হচ্ছে। function call-এর পর কী দেখাবে?', options: ['6', '8', '2'], hint: 'parameter declaration-এর & দেখুন। parameter কি caller-এর variable-এর নাম, নাকি আলাদা copy?', explanation: '8 দেখাবে। int& parameter caller-এর points-কে বোঝায়। 2 যোগ করলে একই variable-এর মান 6 থেকে 8 হয়।' }
    },
    wrongCode: '#include <iostream>\nvoid addPoints(int points) { points += 5; }\nint main() {\n    int score = 10;\n    addPoints(score);\n    std::cout << score << "\\n";\n}',
    rightCode: '#include <iostream>\nvoid addPoints(int& points) { points += 5; }\nint main() {\n    int score = 10;\n    addPoints(score);\n    std::cout << score << "\\n";\n}'
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = CPP_BILINGUAL_LESSONS;
