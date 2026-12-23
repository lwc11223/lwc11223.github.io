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

/* Global pointer decoration; enhanced desktop cursor. */
(() => {
 if(window.__quietPointerMotion)return;window.__quietPointerMotion=true;
 const eligible=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let cleanup=()=>{};
 function setup(){cleanup();if(!eligible.matches||reduced.matches||!document.body)return;
 const nodes=[],timers=new Set(),particles=new Set();
 function make(cls){const el=document.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');document.body.appendChild(el);nodes.push(el);return el;}
 const dot=make('quiet-pointer-dot'),ring=make('quiet-pointer-ring'),trails=Array.from({length:7},(_,i)=>{const el=make('quiet-pointer-trail');el.style.setProperty('--trail-opacity',String(.38-i*.045));el.style.width=el.style.height=(7-i*.65)+'px';return{x:0,y:0,el};});
 let x=0,y=0,rx=0,ry=0,frame=0,seen=false,active=null;
 function position(el,a,b){el.style.transform='translate('+a+'px,'+b+'px) translate(-50%,-50%)';}
 function draw(){let tx=x,ty=y;if(active&&active.isConnected){const r=active.getBoundingClientRect();tx=x+(r.left+r.width/2-x)*.16;ty=y+(r.top+r.height/2-y)*.16;}rx+=(tx-rx)*.2;ry+=(ty-ry)*.2;position(ring,rx,ry);let px=x,py=y,delta=Math.abs(tx-rx)+Math.abs(ty-ry);trails.forEach(p=>{p.x+=(px-p.x)*.28;p.y+=(py-p.y)*.28;position(p.el,p.x,p.y);delta+=Math.abs(px-p.x)+Math.abs(py-p.y);px=p.x;py=p.y;});frame=delta>.25?requestAnimationFrame(draw):0;}
 function move(e){if(e.pointerType&&e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;if(!seen){rx=x;ry=y;trails.forEach(p=>{p.x=x;p.y=y;});seen=true;}position(dot,x,y);nodes.forEach(el=>el.style.opacity='1');active=e.target.closest('a,button,[role="button"],input,textarea,select');ring.classList.toggle('is-link',!!active);if(!frame)frame=requestAnimationFrame(draw);}
 function hide(){nodes.forEach(el=>el.style.opacity='0');seen=false;if(frame)cancelAnimationFrame(frame);frame=0;}
 function click(e){if(e.button!==0||e.pointerType&&e.pointerType!=='mouse'||particles.size>40)return;for(let i=0;i<8;i++){const el=document.createElement('i');el.className='quiet-cursor-spark';el.setAttribute('aria-hidden','true');el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';const angle=Math.PI*2*i/8;el.style.setProperty('--spark-x',Math.cos(angle)*44+'px');el.style.setProperty('--spark-y',Math.sin(angle)*44+'px');document.body.appendChild(el);particles.add(el);const timer=setTimeout(()=>{el.remove();particles.delete(el);timers.delete(timer);},700);timers.add(timer);}}
 function visibility(){if(document.hidden)hide();}
 document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerdown',click,{passive:true});document.documentElement.addEventListener('pointerleave',hide);document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',hide);document.documentElement.classList.add('quiet-custom-cursor');
 cleanup=()=>{document.documentElement.classList.remove('quiet-custom-cursor');if(frame)cancelAnimationFrame(frame);document.removeEventListener('pointermove',move);document.removeEventListener('pointerdown',click);document.documentElement.removeEventListener('pointerleave',hide);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',hide);timers.forEach(clearTimeout);particles.forEach(el=>el.remove());nodes.forEach(el=>el.remove());};
 }
 eligible.addEventListener('change',setup);reduced.addEventListener('change',setup);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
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
