/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Shared mega-menu behaviour for sub-pages (About, Pathology, Radiology,
   family/test pages and the booking flow). The homepage runs the same
   logic from js/app.js; this file keeps the identical navbar working on
   every other page. Links navigate on click for hover-capable screens;
   on touch the first tap opens the menu and the second tap navigates. */
(function () {
  'use strict';

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  var activeClose = null;
  $all('.nav-item-mega').forEach(function (wrap) {
    var btn = wrap.querySelector('.nav-mega-btn');
    var menu = wrap.querySelector('.mega-menu');
    if (!btn || !menu) return;
    var hoverOK = window.matchMedia('(hover: hover) and (min-width: 62rem)');
    function open() {
      if (activeClose && activeClose !== close) activeClose();
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      activeClose = close;
    }
    function close() {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (activeClose === close) activeClose = null;
    }
    function cancelClose() {
      if (close.timer) { clearTimeout(close.timer); close.timer = null; }
    }
    function scheduleClose() {
      if (!hoverOK.matches) return;
      cancelClose();
      /* Grace period so the pointer can cross from the button into the
         panel (including diagonal moves) without the menu closing. */
      close.timer = setTimeout(close, 500);
    }
    btn.addEventListener('click', function (ev) {
      var isLink = btn.tagName === 'A';
      if (hoverOK.matches) {
        /* Hover/focus already previewed the menu — a link click goes to
           its page; a button just (re)opens the menu. */
        if (!isLink) {
          ev.stopPropagation();
          open();
        }
        return;
      }
      /* Touch: first tap opens the mega menu; a second tap on a link
         navigates to its page. */
      ev.preventDefault();
      ev.stopPropagation();
      if (menu.hidden) open();
      else if (isLink) window.location.href = btn.getAttribute('href');
      else close();
    });
    wrap.addEventListener('mouseenter', function () {
      cancelClose();
      if (hoverOK.matches) open();
    });
    wrap.addEventListener('mouseleave', function (ev) {
      if (menu.contains(ev.relatedTarget)) return;
      scheduleClose();
    });
    menu.addEventListener('mouseenter', function () { cancelClose(); });
    menu.addEventListener('mouseleave', function (ev) {
      if (wrap.contains(ev.relatedTarget)) return;
      scheduleClose();
    });
    wrap.addEventListener('focusin', function () { cancelClose(); open(); });
    wrap.addEventListener('focusout', function (ev) {
      if (!wrap.contains(ev.relatedTarget)) close();
    });
    document.addEventListener('click', function (ev) {
      if (!wrap.contains(ev.target)) close();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !menu.hidden) {
        close();
        btn.focus();
      }
    });
    menu.addEventListener('click', function () { close(); });
  });

  /* Scroll reveal for [data-reveal] blocks (app panel bars etc.) */
  var revealEls = $all('[data-reveal]');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    }
  }
})();
