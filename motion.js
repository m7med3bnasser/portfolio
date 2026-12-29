(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = document.querySelectorAll('.reveal, .reveal-img');
  var root = document.documentElement;

  function showAll() {
    for (var i = 0; i < reveals.length; i++) reveals[i].classList.add('in');
    var p = document.querySelector('.progress');
    if (p) p.style.transform = 'scaleX(1)';
  }

  if (reduce) { showAll(); return; }

  /* scroll reveals */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('in');
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    for (var i = 0; i < reveals.length; i++) {
      if (!reveals[i].closest('.hero')) io.observe(reveals[i]);
    }
  } else {
    showAll();
  }

  /* scroll-driven: progress line, hero line drift, screenshot parallax */
  var progress = document.querySelector('.progress');
  var lines = document.querySelectorAll('.hero-name .line');
  var parallax = document.querySelectorAll('[data-parallax]');
  var ticking = false;
  var vh = window.innerHeight;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop;
    var max = root.scrollHeight - vh;
    if (progress && max > 0) progress.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';

    var drift = Math.min(y * 0.07, 26);
    for (var i = 0; i < lines.length; i++) {
      lines[i].style.transform = 'translate3d(0,' + (i ? -drift : drift * 0.55) + 'px,0)';
    }

    for (var j = 0; j < parallax.length; j++) {
      var el = parallax[j];
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-parallax'));
      el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(frame); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); }, { passive: true });
  frame();

  /* magnetic primary buttons, pointer only */
  if (window.matchMedia('(pointer: fine)').matches) {
    var mags = document.querySelectorAll('.magnetic');
    for (var m = 0; m < mags.length; m++) {
      (function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
          var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          el.style.transform = 'translate3d(' + (dx * 10).toFixed(1) + 'px,' + (dy * 7).toFixed(1) + 'px,0)';
        });
        el.addEventListener('pointerleave', function () { el.style.transform = ''; });
      })(mags[m]);
    }
  }
})();
