/* First screen. "/" redirects to journey.html?start=1. First-time visitors stay on the journey
   page (Explore Careers / Develop My Skills / Prepare for Industry); learners with saved C++
   progress in this browser continue on their roadmap. Loaded synchronously before the page renders. */
const SkillBridgeLanding = (() => {
    // Display preferences are not learning progress.
    const preferenceKeys = new Set(['skillbridge.cpp.theme.v1', 'skillbridge.cpp.lessonLanguage.v1', 'skillbridge.cpp.tree.v1']);
    function hasCppProgress(storage) {
        for (let i = 0; i < storage.length; i++) {
            const key = storage.key(i);
            if (key && key.startsWith('skillbridge.cpp.') && !preferenceKeys.has(key) && storage.getItem(key)) return true;
        }
        return false;
    }
    // Returns 'cpp-roadmap.html' to redirect, '' to stay, or null when the page was not opened from "/".
    function target(search, storage) {
        if (!new URLSearchParams(search).has('start')) return null;
        try { return hasCppProgress(storage) ? 'cpp-roadmap.html' : ''; } catch { return ''; }
    }
    if (typeof module !== 'undefined') return {hasCppProgress, target};
    let storage = null;
    try { storage = localStorage; } catch { /* Storage blocked: stay on the journey page. */ }
    const next = storage ? target(location.search, storage) : (new URLSearchParams(location.search).has('start') ? '' : null);
    if (next) location.replace(next);
    else if (next === '') history.replaceState(null, '', location.pathname + location.hash);
    return {hasCppProgress, target};
})();
if (typeof module !== 'undefined') module.exports = SkillBridgeLanding;
