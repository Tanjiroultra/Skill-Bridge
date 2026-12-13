/* "Ask AI Tutor" at the bottom of every lesson page. Always visible. Explains the lesson with different
   examples and hints; the server never gives the knowledge-check answers or the full practice solution.
   Same /api/cpp/tutor endpoint, budget, rate limits and answer-leak protection as the rest of the tutor.
   The core lesson's own per-activity tutor is separate and unchanged. Conversation stays in this tab only. */
(function () {
    const LANG_KEY = 'skillbridge.cpp.lessonLanguage.v1';
    const UI = {
        en: { title: 'Ask AI Tutor', intro: 'Stuck on an idea in this lesson? Ask a question. The tutor explains with different examples and gives hints. It will not give the knowledge-check answers or the full practice solution.', question: 'Your question', send: 'Ask', loading: 'Thinking…', you: 'You', tutor: 'Tutor', error: 'The tutor is unavailable right now. Re-read the lesson sections and try again later.', limited: 'The tutor is busy or its limit was reached. Please try again later.', privacy: 'Do not share personal information. Tutor replies can be wrong; check them against the lesson.' },
        bn: { title: 'AI টিউটরকে জিজ্ঞাসা করুন', intro: 'এই পাঠের কোনো ধারণায় আটকে গেছেন? প্রশ্ন করুন। টিউটর ভিন্ন উদাহরণ ও ইঙ্গিত দিয়ে বোঝাবে। knowledge check-এর উত্তর বা practice-এর পুরো সমাধান সে বলবে না।', question: 'আপনার প্রশ্ন', send: 'জিজ্ঞাসা করুন', loading: 'ভাবছি…', you: 'আপনি', tutor: 'টিউটর', error: 'টিউটর এখন পাওয়া যাচ্ছে না। পাঠের অংশগুলো আবার পড়ুন এবং পরে চেষ্টা করুন।', limited: 'টিউটর এখন ব্যস্ত বা সীমা শেষ। পরে আবার চেষ্টা করুন।', privacy: 'ব্যক্তিগত তথ্য শেয়ার করবেন না। টিউটরের উত্তর ভুল হতে পারে; পাঠের সাথে মিলিয়ে নিন।' }
    };
    const lang = () => { try { return localStorage.getItem(LANG_KEY) === 'bn' ? 'bn' : 'en'; } catch { return 'en'; } };
    function init() {
        const id = new URLSearchParams(window.location.search).get('skill');
        const main = document.querySelector('main');
        if (!main || typeof cppLessonContent !== 'function' || !id) return;
        try { if (!cppLessonContent(id)) return; } catch { return; }
        const messages = []; let busy = false, status = '', draft = '';
        const host = document.createElement('section');
        host.id = 'lesson-tutor'; host.className = 'panel lesson-panel lesson-tutor';
        main.append(host);
        const el = (tag, text, parent, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; parent.appendChild(n); return n; };
        let shown = lang();
        function render() {
            shown = lang();
            const t = UI[lang()];
            host.replaceChildren(); host.lang = lang(); host.setAttribute('aria-label', t.title);
            el('h2', t.title, host); el('p', t.intro, host, 'muted');
            const log = el('div', undefined, host, 'lesson-tutor-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-label', t.title);
            for (const m of messages) {
                const row = el('article', undefined, log); el('strong', m.role === 'user' ? t.you : t.tutor, row);
                const body = el('div', undefined, row, 'lesson-tutor-msg');
                if (m.role === 'assistant' && typeof CppTutorMarkdown !== 'undefined') CppTutorMarkdown.render(m.content, body); else body.textContent = m.content;
            }
            const st = el('p', busy ? t.loading : status ? t[status] : '', host); st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');
            const form = el('form', undefined, host);
            const label = el('label', t.question, form); const input = el('textarea', undefined, form); input.id = 'lesson-tutor-question'; label.htmlFor = input.id;
            input.maxLength = 1000; input.rows = 3; input.value = draft; input.disabled = busy; input.addEventListener('input', () => { draft = input.value; });
            const send = el('button', busy ? t.loading : t.send, form, 'button button-primary'); send.type = 'submit'; send.disabled = busy;
            form.addEventListener('submit', e => { e.preventDefault(); ask(); });
            el('p', t.privacy, host, 'muted');
        }
        async function ask() {
            const question = draft.trim(); if (!question || busy) return;
            const history = messages.slice(-6); if (history.length % 2) history.shift();
            busy = true; status = ''; draft = ''; messages.push({ role: 'user', content: question }); render();
            try {
                const res = await fetch('/api/cpp/tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000),
                    body: JSON.stringify({ version: 2, lessonId: id, activityId: 'lesson-content', language: lang(), question, history: history.map(m => ({ role: m.role, content: m.content })), interaction: null }) });
                const data = await res.json();
                if (!res.ok) { status = res.status === 429 || res.status === 503 ? 'limited' : 'error'; throw Error('unavailable'); }
                if (typeof data?.help?.reply !== 'string' || !data.help.reply.trim()) throw Error('invalid');
                messages.push({ role: 'assistant', content: data.help.reply });
            } catch { status ||= 'error'; messages.pop(); draft = question; }
            finally { busy = false; render(); }
        }
        const sync = () => { if (lang() !== shown) render(); };
        document.addEventListener('cpp-lesson-language', sync);
        document.addEventListener('change', () => setTimeout(sync, 0));   // the core lesson's language selector
        window.addEventListener('storage', e => { if (e.key === LANG_KEY) sync(); });
        render();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
