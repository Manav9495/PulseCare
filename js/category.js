/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Shared behaviour for the About / Pathology / Radiology / family / test
   pages: header basket count + add-to-basket toggles (same localStorage
   basket as the homepage), mobile menu, signed-in name, newsletter form. */
(function () {
  'use strict';

  var DATA = window.PULSECARE_DATA || { pathology: [], radiology: [], packages: [] };
  var CATALOG = {};

  /* data.js ships grouped families; flatten like the homepage does */
  (DATA.pathologyGroups || []).forEach(function (group) {
    group.tests.forEach(function (test) {
      test.kind = 'Pathology test';
      DATA.pathology.push(test);
    });
  });
  (DATA.radiologyGroups || []).forEach(function (group) {
    group.tests.forEach(function (test) {
      test.kind = 'Radiology test';
      DATA.radiology.push(test);
    });
  });

  function register(list, kind) {
    (list || []).forEach(function (item) {
      CATALOG[item.id] = {
        id: item.id,
        name: item.name,
        code: item.code || item.id,
        kind: kind,
        price: item.price
      };
    });
  }
  register(DATA.pathology, 'Pathology test');
  register(DATA.radiology, 'Radiology test');
  register(DATA.packages, 'Health package');

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- basket (shared key with homepage) ---------- */
  var basket = new Set();
  try {
    JSON.parse(localStorage.getItem('pulsecare-basket-v1') || '[]').forEach(function (id) {
      if (CATALOG[id]) basket.add(id);
    });
  } catch (e) { /* private mode — basket still works in memory */ }

  function saveBasket() {
    try { localStorage.setItem('pulsecare-basket-v1', JSON.stringify(Array.from(basket))); } catch (e) {}
  }

  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }

  function syncBasket() {
    $all('[data-basket-count]').forEach(function (el) {
      el.textContent = String(basket.size);
      el.hidden = basket.size === 0;
    });
    $all('[data-add]').forEach(function (btn) {
      var added = basket.has(btn.getAttribute('data-add'));
      btn.classList.toggle('is-added', added);
      btn.setAttribute('aria-pressed', added ? 'true' : 'false');
      var label = btn.querySelector('[data-add-label]');
      if (label) label.textContent = added ? 'Added to basket' : 'Add to basket';
      btn.querySelectorAll('.add-state-icon use').forEach(function (u) {
        u.setAttribute('href', added ? '#i-check' : '#i-basket');
      });
    });
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-add]') : null;
    if (!btn) return;
    var id = btn.getAttribute('data-add');
    var item = CATALOG[id];
    if (basket.has(id)) {
      basket.delete(id);
      toast('Removed ' + (item ? item.name : 'item') + ' from your basket.');
    } else {
      basket.add(id);
      toast('Added ' + (item ? item.name : 'item') + ' to your basket. Open the basket on the homepage to book.');
    }
    saveBasket();
    syncBasket();
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menu-btn');
  var mobileNav = $('#mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $all('#mobile-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* ---------- signed-in first name in header/mobile login links ---------- */
  (function syncAuthLinks() {
    var session = null;
    try { session = JSON.parse(localStorage.getItem('pulsecare-session-v1') || 'null'); } catch (e) { session = null; }
    if (!session || !session.name) return;
    var first = String(session.name).trim().split(' ')[0];
    if (!first) return;
    ['#header-login', '#mobile-login'].forEach(function (sel) {
      var link = $(sel);
      if (link) {
        link.textContent = first;
        link.setAttribute('aria-label', 'Account: ' + session.name);
      }
    });
  })();

  /* ---------- footer newsletter (same behaviour as homepage) ---------- */
  var newsForm = $('#newsletter-form');
  if (newsForm) {
    var newsInput = $('#newsletter-email');
    var newsError = $('#newsletter-error');
    function validEmail(raw) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim());
    }
    newsForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!validEmail(newsInput.value)) {
        newsInput.setAttribute('aria-invalid', 'true');
        newsError.textContent = 'Enter a valid email address, like name@example.com.';
        newsError.hidden = false;
        newsInput.focus();
        return;
      }
      newsInput.removeAttribute('aria-invalid');
      newsError.textContent = '';
      newsError.hidden = true;
      newsForm.reset();
      toast('You are on the list. This demo does not send email.');
    });
    newsInput.addEventListener('input', function () {
      newsInput.removeAttribute('aria-invalid');
      newsError.textContent = '';
      newsError.hidden = true;
    });
  }

  /* ---------- hub live search (pathology.html / radiology.html) ---------- */
  var hubSearch = $('#hub-search');
  if (hubSearch) {
    var hubCount = $('#hub-count');
    var hubEmpty = $('#hub-empty');
    var totalRows = $all('.test-index-row').length;
    var totalFamilies = $all('.test-index-group').length;
    function applyGroups() {
      var q = hubSearch.value.trim().toLowerCase();
      $all('[data-index-group]').forEach(function (group) {
        var panel = group.querySelector('.test-index-panel');
        var btn = group.querySelector('[data-index-toggle]');
        if (!panel || !btn) return;
        var collapsed = !q && group.getAttribute('data-collapsed') === 'true';
        panel.hidden = collapsed;
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        var label = btn.querySelector('[data-index-toggle-label]');
        if (label) label.textContent = collapsed ? 'Show tests' : 'Hide tests';
      });
    }
    function applyHubFilter() {
      var q = hubSearch.value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      var visible = 0;
      $all('.test-index-row').forEach(function (row) {
        var blob = (row.getAttribute('data-search') || '').replace(/[^a-z0-9]/g, '');
        var show = !q || blob.indexOf(q) !== -1;
        row.hidden = !show;
        if (show) visible++;
      });
      $all('.test-index-group').forEach(function (group) {
        group.hidden = !group.querySelector('.test-index-row:not([hidden])');
      });
      if (hubEmpty) hubEmpty.hidden = visible > 0;
      if (hubCount) {
        hubCount.textContent = q
          ? visible + ' of ' + totalRows + ' tests match \u201C' + hubSearch.value.trim() + '\u201D'
          : totalRows + ' tests \u00B7 ' + totalFamilies + ' families';
      }
      applyGroups();
    }
    hubSearch.addEventListener('input', applyHubFilter);
    var hubForm = $('#hub-search-form');
    if (hubForm) {
      hubForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var target = $('#all-tests');
        if (target) target.scrollIntoView({ block: 'start' });
      });
    }
    $all('[data-index-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('[data-index-group]');
        var panel = group ? group.querySelector('.test-index-panel') : null;
        if (!group || !panel) return;
        var collapsed = !panel.hidden;
        group.setAttribute('data-collapsed', collapsed ? 'true' : 'false');
        panel.hidden = collapsed;
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        var label = btn.querySelector('[data-index-toggle-label]');
        if (label) label.textContent = collapsed ? 'Show tests' : 'Hide tests';
      });
    });
    var hubClear = $('#hub-clear');
    if (hubClear) {
      hubClear.addEventListener('click', function () {
        hubSearch.value = '';
        applyHubFilter();
        hubSearch.focus();
      });
    }
  }

  syncBasket();
})();
