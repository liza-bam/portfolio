// Makes the captured carousels' arrows scroll their row.
document.querySelectorAll('.fusionCarousel').forEach(function (box) {
  var track = box.querySelector('[class*="fusionSlides-"]');
  var left = box.querySelector('[class*="fusionCarouselLeft"]');
  var right = box.querySelector('[class*="fusionCarouselRight"]');
  if (!track) return;
  var x = 0;
  function update() {
    var max = Math.max(0, track.scrollWidth - box.clientWidth);
    x = Math.min(Math.max(x, 0), max);
    track.style.transform = 'translateX(' + -x + 'px)';
    if (left) left.style.visibility = x > 0 ? 'visible' : 'hidden';
    if (right) right.style.visibility = x < max ? 'visible' : 'hidden';
  }
  function move(dir) { x += dir * box.clientWidth * 0.8; update(); }
  if (left) left.addEventListener('click', function () { move(-1); });
  if (right) right.addEventListener('click', function () { move(1); });
  update();
});
