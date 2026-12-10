// One compact sticky header across C++ pages; existing theme buttons keep their listeners.
(() => {
    const header=document.querySelector('.topbar'),nav=document.querySelector('.platform-nav');
    if(!header||!nav)return;
    if(!document.querySelector('#journey-content')){
        const explore=document.createElement('a');explore.href='journey.html';explore.textContent='Explore careers';nav.append(explore);
    }
    const shell=document.createElement('div');shell.className='sticky-platform-header';
    header.before(shell);shell.append(header,nav);
    const menu=document.createElement('button');menu.type='button';menu.className='mobile-menu-toggle';menu.textContent='Menu';
    menu.setAttribute('aria-controls','platform-menu');menu.setAttribute('aria-expanded','false');
    nav.id='platform-menu';header.insertBefore(menu,header.querySelector('[data-theme-toggle]'));
    const close=()=>{shell.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');};
    menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));shell.classList.toggle('menu-open',open);});
    nav.addEventListener('click',event=>{if(event.target.closest('a'))close();});
    shell.addEventListener('keydown',event=>{if(event.key==='Escape'){close();menu.focus();}});
    window.addEventListener('hashchange',close);
})();
