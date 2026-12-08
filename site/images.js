// Pictures never open in a new window: a click on a link to an image file stays on the page.
document.addEventListener('click', e => {
 const a = e.target.closest('a[href]');
 if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
 if (/\.(webp|png|jpe?g|gif|svg)(\?|#|$)/i.test(a.getAttribute('href'))) e.preventDefault();
});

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
