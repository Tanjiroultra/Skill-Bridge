/* English/Bangla language switch for topic lessons (careers/cpp-topic-lessons.js).
   Exposes the same interface cpp-lesson.js uses for the interactive C++ lesson, so the
   knowledge check, feedback and practice workspace switch language the same way.
   The language preference is shared with the interactive lesson. Code is never translated. */
const CppTopicLesson = (() => {
    const UI = {
        en: {
            language: 'Lesson language', kicker: 'INTRODUCTORY LESSON · About 10–15 minutes', objectives: 'Learning objectives',
            mistakes: 'Common mistakes', takeaways: 'Key takeaways',
            track: 'Track your learning', trackNote: 'Marking a lesson studied records that you reviewed it. It does not demonstrate understanding.',
            studied: 'I have studied this lesson', check: 'Check your understanding',
            checkNote: 'Answer both questions correctly to pass. Your latest submitted result is saved. You may retry; this short check does not establish mastery.',
            submit: 'Check my answers', retry: 'Retry knowledge check', knowledgeTitle: 'Lesson knowledge check', progress: 'Progress',
            states: { 'Not started': 'Not started', 'Lesson opened': 'Lesson opened', 'Lesson studied': 'Lesson studied', 'Knowledge check completed': 'Knowledge check completed', 'Knowledge check passed': 'Knowledge check passed' },
            saved: 'Progress saved in this browser.', unsaved: 'Progress could not be saved. Existing records were kept; the lesson remains readable.',
            passed: 'Passed', notPassed: 'Completed; not yet passed', correct: 'Correct', incorrect: 'Incorrect',
            retryNote: 'Try again. Your previous result remains saved until you submit a new complete attempt.',
            missing: 'Please answer every question before checking your answers.', practiceLanguage: 'Practice language',
            steps: ['1 · Lesson', '2 · Knowledge check', '3 · Practice'], next: 'Continue to knowledge check', back: '← Back to '
        },
        bn: {
            language: 'পাঠের ভাষা', kicker: 'প্রাথমিক পাঠ · প্রায় ১০–১৫ মিনিট', objectives: 'এই পাঠে যা শিখবেন',
            mistakes: 'যেসব ভুল এড়িয়ে চলবেন', takeaways: 'মূল কথা',
            track: 'আপনার শেখার অগ্রগতি', trackNote: 'পাঠটি পড়া হয়েছে বলে চিহ্নিত করলে শুধু পর্যালোচনার তথ্য রাখা হয়। এটি বোঝাপড়ার প্রমাণ নয়।',
            studied: 'আমি এই পাঠ পড়েছি', check: 'আপনার বোঝাপড়া যাচাই করুন',
            checkNote: 'উত্তীর্ণ হতে দুটি প্রশ্নেরই সঠিক উত্তর দিন। আপনার সর্বশেষ জমা দেওয়া ফল সংরক্ষিত থাকে। আবার চেষ্টা করতে পারেন; এই ছোট যাচাই দক্ষতায় পূর্ণ দখলের প্রমাণ নয়।',
            submit: 'আমার উত্তর যাচাই করুন', retry: 'আবার চেষ্টা করুন', knowledgeTitle: 'পাঠের বোঝাপড়া যাচাই', progress: 'অগ্রগতি',
            states: { 'Not started': 'এখনও শুরু হয়নি', 'Lesson opened': 'পাঠ খোলা হয়েছে', 'Lesson studied': 'পাঠ পড়া হয়েছে', 'Knowledge check completed': 'বোঝাপড়া যাচাইয়ে চেষ্টা করেছেন', 'Knowledge check passed': 'বোঝাপড়া যাচাইয়ে উত্তীর্ণ হয়েছেন' },
            saved: 'অগ্রগতি এই browser-এ সংরক্ষিত হয়েছে।', unsaved: 'অগ্রগতি সংরক্ষণ করা যায়নি। আগের তথ্য অক্ষত আছে; পাঠটি পড়া যাবে।',
            passed: 'উত্তীর্ণ', notPassed: 'চেষ্টা শেষ হয়েছে; এখনও উত্তীর্ণ হননি', correct: 'সঠিক', incorrect: 'ভুল',
            retryNote: 'আবার চেষ্টা করুন। নতুন করে সব উত্তর জমা না দেওয়া পর্যন্ত আগের ফল সংরক্ষিত থাকবে।',
            missing: 'যাচাই করার আগে দুটি প্রশ্নেরই উত্তর দিন।', practiceLanguage: 'অনুশীলনের ভাষা',
            steps: ['১ · পাঠ', '২ · বোঝাপড়া যাচাই', '৩ · অনুশীলন'], next: 'বোঝাপড়া যাচাইয়ে যান', back: '← ফিরে যান: '
        }
    };
    const PRACTICE = {
        en: {
            title: 'Apply what you learned', submission: 'Deliverable: ',
            passed: 'You passed the knowledge check. Apply the concept in the exercise below, running code or commands yourself in your own practice environment.',
            notPassed: 'You completed the check but have not passed yet. Review the explanations and retry. You can also use the exercise below to explore the concept.',
            source: 'This is an authored exercise matched to this lesson, not an AI-generated exercise. Your saved general AI exercises and solutions remain in AI Practice.',
            aiPractice: 'Generate or revisit AI practice exercises', beforeFollowup: 'After practising and reviewing feedback, ', followup: 'take the follow-up assessment', afterFollowup: '.'
        },
        bn: {
            title: 'যা শিখেছেন, তা অনুশীলন করুন', submission: 'জমা দিন: ',
            passed: 'আপনি বোঝাপড়া যাচাইয়ে উত্তীর্ণ হয়েছেন। এবার নিচের অনুশীলনে ধারণাটি কাজে লাগান; কোড বা command নিজের কম্পিউটারে চালিয়ে দেখুন।',
            notPassed: 'আপনি যাচাই শেষ করেছেন, তবে এখনও উত্তীর্ণ হননি। ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করুন। ধারণাটি বুঝতে নিচের অনুশীলনও করতে পারেন।',
            source: 'এই অনুশীলনটি এই পাঠের জন্য লেখা হয়েছে; এটি AI-এর তৈরি নয়। আপনার আগের সাধারণ AI অনুশীলন ও সমাধান AI Practice-এ আছে।',
            aiPractice: 'AI অনুশীলন তৈরি করুন বা আগেরগুলো দেখুন', beforeFollowup: 'অনুশীলন ও মতামত পর্যালোচনার পর ', followup: 'পরবর্তী মূল্যায়নে অংশ নিন', afterFollowup: '।'
        }
    };
    // Workspace labels per exercise kind. English falls back to cpp-workspace.js defaults.
    const WORKSPACE_BN = {
        common: { save: 'আমার উত্তর সংরক্ষণ করুন', saved: 'আপনার উত্তর সংরক্ষণ করা হয়েছে।', saveFailed: 'আপনার উত্তর সংরক্ষণ করা যায়নি।',
            submissionHelp: 'এখানে কোড, command ও পরীক্ষার ফলের বিবরণ টেক্সট হিসেবে পেস্ট করুন। ফাইল বা স্ক্রিনশট আপলোড করা যায় না।',
            privacy: 'AI পর্যালোচনার জন্য আপনার লেখা GroqCloud-এ পাঠানো হয়। পাসওয়ার্ড, API key বা গোপন কোড দেবেন না।',
            tooLong: 'আপনার উত্তর 6000 অক্ষরের মধ্যে হতে হবে।', correct: 'যা সঠিক মনে হচ্ছে', issues: 'সম্ভাব্য সমস্যা', hint: 'উন্নতির ইঙ্গিত', test: 'প্রস্তাবিত পরীক্ষা',
            reviewed: 'AI পর্যালোচনা শেষ হয়েছে। এটি কেবল পরামর্শ; কিছুই চালানো হয়নি।', reviewFailed: 'পর্যালোচনা করা যায়নি: ' },
        cpp: { solution: 'আপনার C++ সমাধান', placeholder: 'আপনার C++ সমাধান লিখুন বা পেস্ট করুন...', review: 'AI দিয়ে আমার কোড পর্যালোচনা করুন', empty: 'আগে আপনার C++ সমাধান লিখুন।', reviewing: 'AI আপনার কোড পর্যালোচনা করছে...' },
        git: { solution: 'আপনার Git command ও ব্যাখ্যা', placeholder: 'আপনার Git command ও ব্যাখ্যা এখানে লিখুন...', review: 'AI দিয়ে আমার Git কাজ পর্যালোচনা করুন', empty: 'আগে আপনার Git command ও ব্যাখ্যা লিখুন।', reviewing: 'AI আপনার কাজ পর্যালোচনা করছে...' },
        self: { solution: 'আপনার উত্তর', placeholder: 'আপনার উত্তর, কোড বা command এখানে লিখুন...', selfCheck: 'AI পর্যালোচনা শুধু C++ ও Git অনুশীলনের জন্য। অনুশীলনের ধাপ ও পাঠের মূল কথার সঙ্গে মিলিয়ে নিজের উত্তর যাচাই করুন।' }
    };
    function mount(id, root, storage = localStorage) {
        const lesson = typeof cppLessonContent === 'function' ? cppLessonContent(id) : null;
        if (!lesson || !lesson.topicId || !lesson.bn) return null;
        const store = typeof CppLessonEvidence !== 'undefined' ? CppLessonEvidence : null;
        let language = store ? store.language(storage) : 'en';
        let refreshLegacy = () => {};
        const controls = [];
        const ui = () => UI[language];
        const text = () => language === 'bn' ? lesson.bn : lesson;
        const kind = lesson.exercise.review === 'self' ? 'self' : lesson.exercise.skill_id === 'git' ? 'git' : 'cpp';
        function el(tag, value, parent, className) {
            const node = document.createElement(tag);
            if (value !== undefined) node.textContent = value;
            if (className) node.className = className;
            if (parent) parent.appendChild(node);
            return node;
        }
        function setText(selector, value) { const node = document.querySelector(selector); if (node) { node.textContent = value; node.lang = language; } }
        function languageControl(parent, controlId = 'topic-lesson-language') {
            if (!parent) return;
            const tools = el('div', undefined, parent, 'lesson-language');
            const label = el('label', controlId === 'practice-language' ? ui().practiceLanguage : ui().language, tools); label.htmlFor = controlId;
            const select = el('select', undefined, tools); select.id = controlId;
            for (const [value, title] of [['en', 'English'], ['bn', 'বাংলা']]) { const option = el('option', title, select); option.value = value; }
            select.value = language;
            select.addEventListener('change', () => setLanguage(select.value));
            controls.push(select);
        }
        function setLanguage(value) {
            if (!UI[value] || value === language) return;
            language = value;
            try { store?.setLanguage(language, storage); } catch { /* The page keeps working in the chosen language. */ }
            render();
            refreshLegacy();
            document.dispatchEvent(new CustomEvent('cpp-lesson-language'));
        }
        // Navigation added by cpp-navigation.js (it runs after this script).
        function pageChrome() {
            if (typeof document.querySelectorAll !== 'function') return;
            document.querySelectorAll('.lesson-steps a').forEach((link, i) => { if (ui().steps[i]) { link.textContent = ui().steps[i]; link.lang = language; } });
            setText('#lesson-study-area a[href="#check"]', ui().next);
            setText('[data-lesson-back]', ui().back + (language === 'bn' ? lesson.bn.title : (typeof CPP_CURRICULUM !== 'undefined' && [...CPP_CURRICULUM.topics, ...CPP_CURRICULUM.futureTopics].find(t => t.id === lesson.topicId)?.title) || lesson.title));
        }
        if (typeof document.addEventListener === 'function') document.addEventListener('DOMContentLoaded', pageChrome);
        function render() {
            const content = text();
            root.replaceChildren();
            root.lang = language;
            controls.length = 0;
            languageControl(root);
            el('p', ui().kicker, root);
            el('h1', content.title, root);
            document.title = content.title + ' — SkillBridge';
            const section = (title, values) => { const s = el('section', undefined, root, 'lesson-block'); el('h2', title, s); const ul = el('ul', undefined, s); values.forEach(v => el('li', v, ul)); };
            section(ui().objectives, content.objectives);
            lesson.blocks.forEach((block, i) => {
                const s = el('section', undefined, root, 'lesson-block');
                el('h2', content.blocks[i].title, s);
                el('p', content.blocks[i].text, s);
                if (block.code) { const pre = el('pre', undefined, s); pre.lang = 'en'; el('code', block.code, pre); }
            });
            section(ui().mistakes, content.mistakes);
            section(ui().takeaways, content.takeaways);
            setText('#lesson-study-area > h2', ui().track);
            setText('#lesson-study-area > p', ui().trackNote);
            setText('#mark-studied', ui().studied);
            setText('#lesson-check-area > h2', ui().check);
            setText('#lesson-check-area > p', ui().checkNote);
            setText('#lesson-check-form button[type="submit"]', ui().submit);
            setText('#retry-check', ui().retry);
            pageChrome();
            const practiceSelect = document.querySelector('#practice-language');
            if (practiceSelect) { practiceSelect.value = language; controls.push(practiceSelect); }
        }
        render();
        return {
            setProgress() {},
            onLanguageChange(callback) { refreshLegacy = callback; },
            questions(original) { return language === 'en' ? original : original.map((q, i) => ({ ...q, ...lesson.bn.questions[i] })); },
            exercise(original) { return language === 'bn' ? { ...original, ...lesson.bn.exercise } : original; },
            mountLanguageControl: languageControl,
            language() { return language; },
            practiceLabels() { return language === 'bn' ? { ...PRACTICE.bn, ...WORKSPACE_BN.common, ...WORKSPACE_BN[kind] } : PRACTICE.en; },
            labels() { return ui(); },
            start() {}
        };
    }
    return { mount, languages: Object.keys(UI) };
})();
if (typeof module !== 'undefined') module.exports = CppTopicLesson;
