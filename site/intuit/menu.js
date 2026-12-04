// My apps panel: open and close app groups, and mark the current page.
(function () {
  var here = location.pathname.split('/').pop();
  var C = 'AccordionItemBody-collapsed-6661eca', E = 'AccordionItemBody-expanded-6661eca';

  function setOpen(btn, open) {
    var body = document.getElementById(btn.getAttribute('aria-controls'));
    if (!body) return;
    btn.setAttribute('aria-expanded', open);
    btn.parentElement.setAttribute('aria-expanded', open);
    body.classList.toggle(C, !open);
    body.classList.toggle(E, open);
    body.style.height = open ? 'auto' : '0px';
    body.style.overflow = open ? '' : 'hidden';
    var chev = btn.querySelector('svg');
    if (chev) chev.classList.toggle('AccordionItemHeader-chevronRightExpanded-3757853', open);
  }

  var heads = document.querySelectorAll('.left-panel--app-item');
  heads.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setOpen(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  // On rebuilt pages, open the group of the current page and highlight it.
  if (here.indexOf('b-') !== 0) return;
  var link = document.querySelector('.left-panel a[href="' + here + '"]');
  if (!link) return;
  heads.forEach(function (btn) { setOpen(btn, false); });
  document.querySelectorAll('.left-panel-nav-item--active').forEach(function (w) {
    w.classList.remove('left-panel-nav-item--active', 'flwfSh');
    w.classList.add('BCrZa');
  });
  document.querySelectorAll('.fusion-leftrail--item.active').forEach(function (r) { r.classList.remove('active'); });
  var wrap = link.parentElement;
  wrap.classList.remove('BCrZa');
  wrap.classList.add('flwfSh', 'left-panel-nav-item--active');
  var body = link.closest('.left-panel--accordion-body');
  if (body) {
    var btn = document.querySelector('[aria-controls="' + body.id + '"]');
    if (btn) setOpen(btn, true);
  }
})();
