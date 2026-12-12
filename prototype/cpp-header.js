// One sticky header and ONE shared menu for every SkillBridge platform page (journey, roadmap,
// assessment/practice, lessons). The menu is defined only here. Existing theme buttons keep their listeners.
const SkillBridgeNav = (() => {
    const groups = [
        {id: 'career', label: ['Career journey', 'ক্যারিয়ার যাত্রা'], items: [
            ['home', 'journey.html#home', 'Career home', 'ক্যারিয়ার হোম'],
            ['explore', 'journey.html#explore', 'Explore careers', 'ক্যারিয়ার অন্বেষণ'],
            ['industry', 'journey.html#industry', 'Industry', 'পেশাগত প্রমাণ'],
            ['gaps', 'journey.html#gaps', 'Skill gaps', 'দক্ষতার ঘাটতি'],
            ['plan', 'journey.html#plan', 'My plan', 'আমার পরিকল্পনা'],
            ['impact', 'journey.html#impact', 'Impact', 'শেখার ফল']]},
        {id: 'learn', label: ['Software Engineer learning', 'সফটওয়্যার ইঞ্জিনিয়ারিং শেখা'], items: [
            ['roadmap', 'cpp-roadmap.html', 'Roadmap', 'রোডম্যাপ'],
            ['assessment', 'cpp.html#assessment', 'Assessment', 'মূল্যায়ন'],
            ['practice', 'cpp.html#practice', 'AI practice', 'AI অনুশীলন'],
            ['progress', 'cpp.html#progress', 'Progress', 'অগ্রগতি']]}
    ];
    let language = 'en';
    function current(page = location.pathname.split('/').pop() || 'journey.html', hash = location.hash.slice(1)) {
        if (page === 'journey.html') return hash.startsWith('career=') || ['compare', 'discover'].includes(hash) ? 'explore' : ['guide', 'academic'].includes(hash) ? null : hash || 'home';
        if (page === 'cpp-roadmap.html' || page === 'cpp-lesson.html') return 'roadmap';
        if (page === 'cpp.html') return ({practice: 'practice', 'cpp-ai-exercises': 'practice', progress: 'progress', 'cpp-plan-title': 'progress'})[hash] || 'assessment';
        return null;
    }
    function build(nav) {
        nav.replaceChildren();
        nav.setAttribute('aria-label', 'SkillBridge');
        for (const group of groups) {
            const box = document.createElement('div'); box.className = 'nav-group'; box.dataset.navGroup = group.id;
            const label = document.createElement('span'); label.className = 'nav-group-label'; label.dataset.navGroupLabel = group.id; box.append(label);
            for (const [id, href] of group.items) { const a = document.createElement('a'); a.href = href; a.dataset.nav = id; box.append(a); }
            nav.append(box);
        }
        paint(nav);
    }
    function paint(nav = document.querySelector('.platform-nav')) {
        if (!nav) return;
        const i = language === 'bn' ? 1 : 0, active = current();
        for (const group of groups) {
            const label = nav.querySelector(`[data-nav-group-label="${group.id}"]`); if (label) { label.textContent = group.label[i]; label.lang = language; }
            for (const [id, , en, bn] of group.items) {
                const a = nav.querySelector(`[data-nav="${id}"]`); if (!a) continue;
                a.textContent = i ? bn : en; a.lang = language;
                if (id === active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
            }
        }
    }
    function setLanguage(value) { language = value === 'bn' ? 'bn' : 'en'; paint(); }
    if (typeof document !== 'undefined') {
        const header = document.querySelector('.topbar');
        let nav = document.querySelector('.platform-nav');
        if (header) {
            if (!nav) { nav = document.createElement('nav'); nav.className = 'platform-nav'; }
            build(nav);
            const shell = document.createElement('div'); shell.className = 'sticky-platform-header';
            header.before(shell); shell.append(header, nav);
            const menu = document.createElement('button'); menu.type = 'button'; menu.className = 'mobile-menu-toggle'; menu.textContent = 'Menu';
            menu.setAttribute('aria-controls', 'platform-menu'); menu.setAttribute('aria-expanded', 'false');
            nav.id = 'platform-menu'; header.insertBefore(menu, header.querySelector('[data-theme-toggle]'));
            const close = () => { shell.classList.remove('menu-open'); menu.setAttribute('aria-expanded', 'false'); };
            menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); shell.classList.toggle('menu-open', open); });
            nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
            shell.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); menu.focus(); } });
            window.addEventListener('hashchange', () => { close(); paint(); });
        }
    }
    return {groups, current, setLanguage, paint};
})();
if (typeof module !== 'undefined') module.exports = SkillBridgeNav;
