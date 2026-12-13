/* Preloader dismissal: fade out on window load after a minimum display
   time so the heart-fill animation is visible; a CSS auto-hide is the
   no-JS fallback, and a hard 4s safety hides it even if load stalls. */
(function () {
  'use strict';

  var el = document.getElementById('preloader');
  if (!el) return;

  var start = Date.now();
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minWait = reduceMotion ? 0 : 900;
  var done = false;

  function hide() {
    if (done) return;
    done = true;
    var wait = Math.max(0, minWait - (Date.now() - start));
    setTimeout(function () {
      el.classList.add('is-done');
      document.documentElement.classList.remove('is-loading');
      setTimeout(function () {
        el.hidden = true;
        el.remove();
      }, 550);
    }, wait);
  }

  if (document.readyState === 'complete') {
    hide();
  } else {
    window.addEventListener('load', hide);
  }
  setTimeout(hide, 4000);
})();
