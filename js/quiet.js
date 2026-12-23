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

/* Global pointer decoration; native cursor and controls remain intact. */
(() => {
 if(window.__quietPointerMotion)return;window.__quietPointerMotion=true;
 const eligible=matchMedia('(hover:hover) and (pointer:fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let cleanup=()=>{};
 function setup(){
  cleanup();if(!eligible.matches||reduced.matches||!document.body)return;
  const dot=document.createElement('div'),ring=document.createElement('div');
  dot.className='quiet-pointer-dot';ring.className='quiet-pointer-ring';
  for(const el of [dot,ring]){el.setAttribute('aria-hidden','true');document.body.appendChild(el);}
  let x=0,y=0,rx=0,ry=0,frame=0,seen=false;const ripples=new Set(),timers=new Set();
  function draw(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;ring.style.transform='translate('+(rx-ring.offsetWidth/2)+'px,'+(ry-ring.offsetHeight/2)+'px)';if(Math.abs(x-rx)+Math.abs(y-ry)>.2)frame=requestAnimationFrame(draw);else frame=0;}
  function move(event){if(event.pointerType&&event.pointerType!=='mouse')return;x=event.clientX;y=event.clientY;if(!seen){rx=x;ry=y;seen=true;}dot.style.transform='translate('+(x-2.5)+'px,'+(y-2.5)+'px)';dot.style.opacity='1';ring.style.opacity='1';ring.classList.toggle('is-link',!!event.target.closest('a,button,[role="button"],input,textarea,select'));if(!frame)frame=requestAnimationFrame(draw);}
  function hide(){dot.style.opacity='0';ring.style.opacity='0';seen=false;if(frame){cancelAnimationFrame(frame);frame=0;}}
  function click(event){if(event.button!==0||event.pointerType&&event.pointerType!=='mouse'||ripples.size>=5)return;const el=document.createElement('div');el.className='quiet-click-ripple';el.setAttribute('aria-hidden','true');el.style.left=event.clientX+'px';el.style.top=event.clientY+'px';document.body.appendChild(el);ripples.add(el);const timer=setTimeout(()=>{el.remove();ripples.delete(el);timers.delete(timer);},750);timers.add(timer);}
  function visibility(){if(document.hidden)hide();}
  document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerdown',click,{passive:true});document.documentElement.addEventListener('pointerleave',hide);document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',hide);
  cleanup=()=>{if(frame)cancelAnimationFrame(frame);document.removeEventListener('pointermove',move);document.removeEventListener('pointerdown',click);document.documentElement.removeEventListener('pointerleave',hide);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',hide);timers.forEach(clearTimeout);ripples.forEach(el=>el.remove());dot.remove();ring.remove();};
 }
 eligible.addEventListener('change',setup);reduced.addEventListener('change',setup);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();

(() => {
 function loadVisitorStats(){
  const ids=['busuanzi_value_site_uv','busuanzi_value_site_pv'];const counters=ids.map(id=>document.getElementById(id));if(!counters.every(Boolean))return;
  if(['localhost','127.0.0.1','::1'].includes(location.hostname)){counters.forEach(el=>el.textContent='发布后显示');return;}
  if(!document.getElementById('quiet-visitor-service')){const script=document.createElement('script');script.id='quiet-visitor-service';script.async=true;script.src='https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';script.onerror=()=>counters.forEach(el=>el.textContent='暂不可用');document.head.appendChild(script);}
  setTimeout(()=>counters.forEach(el=>{if(el.textContent==='加载中')el.textContent='暂不可用';}),10000);
 }
 document.addEventListener('DOMContentLoaded',loadVisitorStats);document.addEventListener('pjax:complete',loadVisitorStats);loadVisitorStats();
})();
