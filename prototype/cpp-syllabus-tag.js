// Adds a small "aligned to the public CPA syllabus" note above a lesson (additive; lessons outside CPA get nothing).
// Wording rule: "aligned to the public syllabus", never "certified" or "official preparation".
(function () {
    function init() {
        const map = window.CPP_SYLLABUS_MAP || (typeof CPP_SYLLABUS_MAP !== 'undefined' ? CPP_SYLLABUS_MAP : null);
        const anchor = document.getElementById('cpp-lesson-content');
        if (!map || !anchor || document.getElementById('cpa-tag')) return;
        const params = new URLSearchParams(window.location.search);
        const id = params.get('skill'), topic = params.get('topic') || params.get('lesson');
        const entry = map.lessons[id] || map.lessons[topic];
        if (!entry || entry.area !== 'cpa') return;
        const title = o => (map.blocks.flatMap(b => b.objectives).find(x => x.id === o) || {}).title || o;
        const blocks = entry.blocks.map(b => b + ' ' + map.blocks.find(x => x.id === b).title).join(', ');
        const tag = document.createElement('aside');
        tag.id = 'cpa-tag';
        tag.className = 'panel lesson-panel';
        const p = document.createElement('p');
        p.innerHTML = '<strong>Syllabus alignment:</strong> ';
        p.append(document.createTextNode('aligned to the public syllabus of the C++ Institute CPA exam (' + blocks + '). '
            + (entry.covered.length ? 'Covers: ' + entry.covered.map(title).join('; ') + '. ' : '')
            + (entry.partial.length ? 'Partly: ' + entry.partial.map(title).join('; ') + '. ' : '')
            + 'Not certified and not official exam preparation. '));
        const a = document.createElement('a');
        a.href = map.certification.sourceUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'CPA syllabus';
        p.append(a);
        tag.append(p);
        anchor.parentNode.insertBefore(tag, anchor);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
