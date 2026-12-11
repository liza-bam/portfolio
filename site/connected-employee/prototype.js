document.querySelectorAll('.px').forEach(function(px){
  var ss=Array.prototype.slice.call(px.querySelectorAll('.px-s')),cnt=px.querySelector('[data-count]');
  function go(k){ss.forEach(function(s,i){var on=s.dataset.s===k;s.classList.toggle('on',on);if(on&&cnt)cnt.textContent='Screen '+(i+1)+' of '+ss.length;var b=s.querySelector('.px-body');if(on&&b)b.scrollTop=0})}
  px.addEventListener('click',function(e){var r=e.target.closest('[data-reset]');if(r){go(ss[0].dataset.s);return}var t=e.target.closest('.px-next');if(t&&t.dataset.go)go(t.dataset.go)});
  go(ss[0].dataset.s);
});
