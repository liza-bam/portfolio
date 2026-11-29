// Pleasant Street case: the contents menu on narrow screens
document.querySelectorAll('.ps-contents').forEach(nav=>{
  const button=nav.querySelector('.ps-contents-toggle');
  const set=open=>{nav.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open))};
  button.addEventListener('click',()=>set(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
});
