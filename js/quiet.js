(() => {
  function initQuietTheme() {
    const toggle = document.getElementById('quiet-theme-toggle');
    if (toggle && !toggle.dataset.bound) {
      toggle.dataset.bound = 'true';
      toggle.addEventListener('click', () => {
        const original = document.getElementById('darkmode');
        if (original) original.click();
        else {
          const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.dataset.theme = next;
          localStorage.setItem('theme', next);
        }
      });
    }
    const here = location.pathname;
    document.querySelectorAll('#nav .menus_item > a').forEach(link => {
      link.classList.toggle('quiet-active', link.getAttribute('href') === here);
    });
  }
  document.addEventListener('DOMContentLoaded', initQuietTheme);
  document.addEventListener('pjax:complete', initQuietTheme);
  initQuietTheme();
})();

/* Music entry cards: keep the original Markdown easy to edit. */
(() => {
 function decorateMusicEntries(){
  if(!/^\/music(?:\/|$)/.test(location.pathname))return;
  const root=document.getElementById('article-container');
  if(!root||root.querySelector('.music-entry'))return;
  const headings=Array.from(root.children).filter(el=>el.tagName==='H2');
  headings.forEach((heading,index)=>{
   const card=document.createElement('section');card.className='music-entry';
   card.style.setProperty('--music-number','"'+String(index+1).padStart(2,'0')+'"');
   card.setAttribute('aria-label',heading.textContent);
   root.insertBefore(card,heading);
   let node=heading;
   while(node&&!(node!==heading&&node.nodeType===1&&node.tagName==='H2')){
    const next=node.nextSibling;card.appendChild(node);node=next;
   }
  });
 }
 document.addEventListener('DOMContentLoaded',decorateMusicEntries);
 document.addEventListener('pjax:complete',decorateMusicEntries);
 decorateMusicEntries();
})();

(() => {
 function enhanceMusicCards(){
  const cards=document.querySelectorAll('#article-container .music-entry:not([data-motion-ready])');
  if(!cards.length)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observer=!reduced&&'IntersectionObserver'in window?new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('music-pending');entry.target.classList.add('music-arrived');observer.unobserve(entry.target);}});},{threshold:.08}):null;
  cards.forEach(card=>{
   card.dataset.motionReady='true';
   for(const name of ['music-record','music-light']){const decoration=document.createElement('span');decoration.className=name;decoration.setAttribute('aria-hidden','true');card.appendChild(decoration);}
   if(observer){card.classList.add('music-pending');observer.observe(card);}
   if(!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches){let frame=0;card.addEventListener('pointermove',event=>{if(frame)return;frame=requestAnimationFrame(()=>{const rect=card.getBoundingClientRect();card.style.setProperty('--music-x',(event.clientX-rect.left)+'px');card.style.setProperty('--music-y',(event.clientY-rect.top)+'px');frame=0;});},{passive:true});}
  });
 }
 document.addEventListener('DOMContentLoaded',enhanceMusicCards);
 document.addEventListener('pjax:complete',enhanceMusicCards);
 enhanceMusicCards();
})();
