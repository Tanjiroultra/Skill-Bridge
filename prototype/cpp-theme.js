(() => {
    const key = 'skillbridge.cpp.theme.v1';
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* Theme still works in memory. */ }
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    function apply(value) {
        document.documentElement.dataset.cppTheme = value;
        document.querySelectorAll('[data-theme-toggle]').forEach(button => {
            button.textContent = value === 'dark' ? 'Light mode' : 'Dark mode';
            button.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' mode');
        });
    }
    apply(saved === 'dark' || saved === 'light' ? saved : system.matches ? 'dark' : 'light');
    document.addEventListener('DOMContentLoaded', () => {
        apply(document.documentElement.dataset.cppTheme);
        document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => {
            const next = document.documentElement.dataset.cppTheme === 'dark' ? 'light' : 'dark';
            apply(next);
            try { localStorage.setItem(key, next); } catch { /* Do not block navigation when storage is unavailable. */ }
        }));
    });
    window.addEventListener('storage', event => { if (event.key === key && ['light','dark'].includes(event.newValue)) apply(event.newValue); });
})();
