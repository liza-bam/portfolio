// Open accordion ancestors when following a link to content inside them.
function revealAccordionTarget() {
 const id=decodeURIComponent(location.hash.slice(1));
 const target=id&&document.getElementById(id);
 if(!target)return;
 let ancestor=target.parentElement,opened=false;
 while(ancestor){if(ancestor.matches('details.portfolio-accordion')&&!ancestor.open){ancestor.open=true;opened=true;}ancestor=ancestor.parentElement;}
 if(opened)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange',revealAccordionTarget);
revealAccordionTarget();

// Case-study video story: open in a dialog, pause when closed.
(() => {
 const dialog=document.getElementById('case-video-dialog');
 const opener=document.querySelector('.video-open');
 if(!dialog||!opener)return;
 const video=dialog.querySelector('video');
 opener.addEventListener('click',()=>{dialog.showModal();video.play().catch(()=>{});});
 dialog.querySelector('.video-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>video.pause());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
})();

// Contribution pills: show only elements tagged data-topics with the chosen key.
(() => {
 const buttons=[...document.querySelectorAll('[data-contribution]')];
 const header=document.querySelector('.masthead');
 const study=document.querySelector('.original-study');
 if(!buttons.length||!study)return;
 const roots=[...study.children].filter(e=>e.matches('.case-story-step'));
 const openingResults=document.querySelector('.opening > .portfolio-card-grid');
 let active=null;
 function apply(key){
  study.querySelectorAll('.portfolio-contribution-hidden').forEach(e=>e.classList.remove('portfolio-contribution-hidden'));
  active=active===key?null:key;
  buttons.forEach(b=>{if(b.dataset.contribution==='reset')return;b.setAttribute('aria-pressed',String(b.dataset.contribution===active));});
  openingResults?.classList.toggle('portfolio-contribution-hidden',!!active);
  if(!active){document.dispatchEvent(new CustomEvent('portfolio:contribution-changed'));return;}
  const selected=[...study.querySelectorAll('[data-topics~="'+active+'"]')];
  function visit(node){
   if(selected.includes(node))return;
   if(!selected.some(item=>node.contains(item))){node.classList.add('portfolio-contribution-hidden');return;}
   for(const child of node.children){if(child.matches('.case-story-heading'))continue;visit(child);}
  }
  roots.forEach(visit);
  document.dispatchEvent(new CustomEvent('portfolio:contribution-changed',{detail:active}));
  const first=roots.find(root=>!root.classList.contains('portfolio-contribution-hidden'));
  requestAnimationFrame(()=>first?.scrollIntoView({block:'start',behavior:'instant'}));
 }
 buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.contribution==='reset'?null:b.dataset.contribution)));
 document.addEventListener('portfolio:reset-contribution',()=>apply(null));
 new ResizeObserver(()=>document.documentElement.style.setProperty('--portfolio-header-height',header.getBoundingClientRect().height+'px')).observe(header);
})();
// Links inside an accordion summary open normally instead of toggling the accordion.
document.querySelectorAll('summary a').forEach(a=>a.addEventListener('click',e=>e.stopPropagation()));

(()=>{const mq=matchMedia('(max-width:700px) and (pointer:coarse)');const pills=[...document.querySelectorAll('.portfolio-filter-pill[data-short]')];const swap=()=>pills.forEach(p=>{p.textContent=mq.matches?p.dataset.short:p.dataset.full;});swap();mq.addEventListener('change',swap);})();

// The close X returns to the homepage exactly where it was left.
// The close button is a plain link to the homepage, so it always opens at the top of the page.

// Any button with data-dialog-open opens the dialog with that id, closing any dialog already open, so a set of dialogs can be stepped through.
(() => {
 document.querySelectorAll('[data-dialog-open]').forEach(btn=>{
  const dialog=document.getElementById(btn.dataset.dialogOpen);
  if(!dialog)return;
  btn.addEventListener('click',()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());dialog.showModal();});
  dialog.querySelectorAll('[data-dialog-close]').forEach(c=>c.addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 });
})();

// An embed marked data-fit shows the whole page, scaled to its frame and never scrolled. The device follows the frame's width; data-fit-h fixes the screen's height for apps that fill the window.
(() => {
 document.querySelectorAll('iframe[data-fit]').forEach(f => {
  const box = f.parentElement;
  let dev = null, ro = null;
  const pick = () => box.clientWidth >= 1000 ? ['small', 1200] : box.clientWidth >= 640 ? ['tablet', 834] : ['phone', 390];
  const fit = () => {
   const doc = f.contentDocument;
   if (!doc || !doc.body) return;
   const site = doc.getElementById('site');
   if (site && f.dataset.fitH) site.style.height = f.dataset.fitH + 'px';
   const w = Math.max(doc.documentElement.scrollWidth, pick()[1] + 48), h = site ? site.offsetTop + site.offsetHeight + 24 : doc.documentElement.scrollHeight;
   const s = Math.min(1, box.clientWidth / w);
   f.style.width = w + 'px';
   f.style.height = h + 'px';
   f.style.transform = 'scale(' + s + ')';
   box.style.height = Math.ceil(h * s) + 'px';
  };
  const load = () => {
   const [d, w] = pick();
   if (d === dev) return fit();
   dev = d;
   f.style.width = (w + 48) + 'px';
   const u = new URL(f.dataset.fit, location.href);
   u.searchParams.set('dev', d);
   f.src = u;
  };
  f.addEventListener('load', () => {
   if (ro) ro.disconnect();
   ro = new ResizeObserver(fit);
   ro.observe(f.contentDocument.body);
   fit();
  });
  addEventListener('resize', load);
  let bw = box.clientWidth;
  new ResizeObserver(() => { if (box.clientWidth !== bw) { bw = box.clientWidth; load(); } }).observe(box);
  load();
 });
})();

// A thumbnail gallery opens its pictures in a viewer with a row of thumbnails to move between them.
document.querySelectorAll('.thumb-gallery').forEach((gallery, n) => {
 const links = [...gallery.querySelectorAll('a')];
 const dialog = document.createElement('dialog');
 dialog.className = 'diagram-image-dialog thumb-lightbox';
 dialog.setAttribute('aria-labelledby', 'thumb-lightbox-title-' + n);
 dialog.innerHTML = '<header class="diagram-image-header"><h3 class="figure-title" id="thumb-lightbox-title-' + n + '"></h3><button class="painpoints-close" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3L17 17M17 3L3 17"/></svg></button></header><img class="diagram-full-image" alt=""><div class="thumb-lightbox-row"></div>';
 const title = dialog.querySelector('h3'), big = dialog.querySelector('.diagram-full-image'), row = dialog.querySelector('.thumb-lightbox-row');
 let current = 0;
 const show = i => {
  current = (i + links.length) % links.length;
  const img = links[current].querySelector('img');
  big.src = links[current].href; big.alt = img.alt; title.textContent = img.alt;
  buttons.forEach((b, j) => b.setAttribute('aria-current', j === current));
  const b = buttons[current];
  row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2 });
 };
 const buttons = links.map((a, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', a.querySelector('img').alt);
  b.innerHTML = '<img src="' + a.querySelector('img').src + '" alt="">';
  b.addEventListener('click', () => show(i));
  row.append(b);
  return b;
 });
 links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); dialog.showModal(); show(i); }));
 dialog.querySelector('.painpoints-close').addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', e => { if (e.target !== dialog) return; const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); });
 dialog.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(current + 1); if (e.key === 'ArrowLeft') show(current - 1); });
 dialog.addEventListener('close', () => links[current].focus());
 document.body.append(dialog);
});
