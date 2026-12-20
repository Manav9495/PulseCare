/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* PulseCare — rendering, filtering, basket, booking, accordion, reveal.
   Data comes from js/data.js (window.PULSECARE_DATA). No network calls. */
(function () {
  'use strict';

  var DATA = window.PULSECARE_DATA || { pathology: [], radiology: [], packages: [], blogs: [], cities: [] };

  /* Grouped catalogue: each group holds its bookable sub-tests. Flatten the
     sub-tests into the lists used by the basket, selects and filters. */
  DATA.pathology = DATA.pathology || [];
  DATA.radiology = DATA.radiology || [];
  (DATA.pathologyGroups || []).forEach(function (group) {
    group.tests.forEach(function (test) {
      test.familyId = group.id;
      test.familyName = group.name;
      test.familyCode = group.code;
      DATA.pathology.push(test);
    });
  });
  (DATA.radiologyGroups || []).forEach(function (group) {
    group.tests.forEach(function (test) {
      test.familyId = group.id;
      test.familyName = group.name;
      test.familyCode = group.code;
      DATA.radiology.push(test);
    });
  });

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function offPct(item) { return Math.round((1 - item.price / item.mrp) * 100); }
  function icon(id, cls) { return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function makeRef() { return 'PC-' + Math.floor(10000 + Math.random() * 90000); }

  /* Give packages accession codes too, and build the lookup for the basket. */
  DATA.packages.forEach(function (p, i) { p.code = 'PC-H-00' + (i + 1); p.kind = 'Health package'; });
  DATA.pathology.forEach(function (t) { t.kind = 'Pathology test'; });
  DATA.radiology.forEach(function (t) { t.kind = 'Radiology test'; });

  var CATALOG = {};
  var GOLD_ITEM = { id: 'pulsecare-gold', code: 'PC-GOLD', name: 'PulseCare Gold membership, 1 year', kind: 'Membership', price: 999, mrp: 1999 };
  [GOLD_ITEM].concat(DATA.pathology, DATA.radiology, DATA.packages).forEach(function (item) {
    CATALOG[item.id] = item;
  });

  /* ---------- basket state ---------- */
  var basket = new Set();
  try {
    JSON.parse(localStorage.getItem('pulsecare-basket-v1') || '[]').forEach(function (id) {
      if (CATALOG[id]) basket.add(id);
    });
  } catch (e) { /* private mode — basket still works in memory */ }

  function saveBasket() {
    try { localStorage.setItem('pulsecare-basket-v1', JSON.stringify(Array.from(basket))); } catch (e) {}
  }

  var basketCount = $('#basket-count');
  var basketItems = $('#basket-items');
  var basketEmpty = $('#basket-empty');
  var basketFoot = $('#basket-foot');
  var basketTotal = $('#basket-total');
  var basketSave = $('#basket-save');

  function syncAddButtons() {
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

  function renderBasket() {
    var ids = Array.from(basket);
    basketCount.textContent = String(ids.length);
    basketCount.hidden = ids.length === 0;

    basketEmpty.hidden = ids.length > 0;
    basketFoot.hidden = ids.length === 0;

    var total = 0;
    var savings = 0;
    basketItems.innerHTML = ids.map(function (id) {
      var item = CATALOG[id];
      total += item.price;
      savings += item.mrp - item.price;
      return '<div class="basket-item">' +
        '<div class="basket-item-body"><strong>' + esc(item.name) + '</strong>' +
        '<span class="mono">' + esc(item.code) + ' · ' + esc(item.kind) + (item.familyName ? ' · ' + esc(item.familyName) : '') + '</span><br>' +
        '<button class="basket-remove" type="button" data-remove="' + esc(item.id) + '">Remove</button></div>' +
        '<span class="basket-item-price">' + inr(item.price) + '</span></div>';
    }).join('');

    if (ids.length) {
      basketTotal.textContent = inr(total);
      basketSave.textContent = 'You save ' + inr(savings) + ' against MRP on this booking';
    }
    syncAddButtons();
  }

  function toggleBasket(id, btn) {
    var item = CATALOG[id];
    if (!item) return;
    if (basket.has(id)) {
      basket.delete(id);
      toast('Removed ' + item.name + ' from your basket');
    } else {
      basket.add(id);
      toast(item.name + ' added to your basket');
    }
    saveBasket();
    renderBasket();
    if (btn) btn.focus();
  }

  /* ---------- toast ---------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }

  /* ---------- grouped tests + filtering ---------- */
  var FILTERS = {
    pathology: { q: '', filter: 'all', grid: '#pathology-grid', empty: '#pathology-empty' },
    radiology: { q: '', filter: 'all', grid: '#radiology-grid', empty: '#radiology-empty' }
  };
  var GROUPS = {
    pathology: DATA.pathologyGroups || [],
    radiology: DATA.radiologyGroups || []
  };
  var OPEN_GROUPS = { pathology: new Set(), radiology: new Set() };
  ['pathology', 'radiology'].forEach(function (kind) {
    if (GROUPS[kind].length) OPEN_GROUPS[kind].add(GROUPS[kind][0].id);
  });

  function minPrice(list) {
    return list.reduce(function (min, item) { return item.price < min ? item.price : min; }, list[0].price);
  }

  function normText(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function matchText(item, q) {
    if (!q) return true;
    return normText(item.name + ' ' + item.desc + ' ' + item.code).indexOf(normText(q)) !== -1;
  }

  function matchFilter(item, filter) {
    if (filter === 'popular') return item.tag === 'Popular';
    if (filter === 'fasting') return item.tag === 'Fasting required';
    if (filter === 'under500') return item.price < 500;
    return true;
  }

  function visibleTests(group, state) {
    var q = state.q;
    var familyHit = !q || normText(group.name + ' ' + group.desc + ' ' + group.code).indexOf(normText(q)) !== -1;
    return group.tests.filter(function (item) {
      if (!matchFilter(item, state.filter)) return false;
      if (q && !familyHit && !matchText(item, q)) return false;
      return true;
    });
  }

  function subtestRow(item) {
    var added = basket.has(item.id);
    var tag = item.tag ? '<span class="test-tag mono">' + esc(item.tag) + '</span>' : '';
    return '<div class="subtest-row">' +
      '<div class="subtest-body">' +
        '<p class="test-code-row"><span class="test-code mono">' + esc(item.code) + '</span>' + tag + '</p>' +
        '<h4 class="subtest-name">' + esc(item.name) + '</h4>' +
        '<p class="subtest-desc">' + esc(item.desc) + '</p>' +
        '<p class="test-meta mono">' + esc(item.sample) + ' · ' + esc(item.time) + '</p>' +
      '</div>' +
      '<div class="subtest-buy">' +
        '<p class="price-row"><span class="price">' + inr(item.price) + '</span><span class="price-mrp">' + inr(item.mrp) + '</span><span class="price-off">' + offPct(item) + '% off</span></p>' +
        '<button class="btn btn-ghost add-btn add-btn-row' + (added ? ' is-added' : '') + '" type="button" data-add="' + esc(item.id) + '" aria-pressed="' + added + '">' +
          '<span class="add-state-icon">' + icon(added ? 'i-check' : 'i-basket') + '</span><span data-add-label>' + (added ? 'Added to basket' : 'Add to basket') + '</span></button>' +
      '</div></div>';
  }

  function testGroup(family, tests, kind, expanded) {
    var panelId = kind + '-panel-' + family.id;
    var filtered = tests.length !== family.tests.length;
    var count = tests.length;
    var countText = count + (count === 1 ? ' test' : ' tests');
    if (filtered) countText = count + ' of ' + family.tests.length + ' tests';
    var tag = family.tag ? '<span class="test-tag mono">' + esc(family.tag) + '</span>' : '';
    var alt = kind === 'radiology'
      ? family.name + ' imaging at a PulseCare partner centre'
      : family.name + ' sample processing at a PulseCare partner laboratory';
    return '<article class="test-group" id="' + kind + '-group-' + esc(family.id) + '">' +
      '<h3 class="test-group-title">' +
        '<button class="test-group-head" type="button" data-group-toggle="' + esc(family.id) + '" data-group-kind="' + kind + '" aria-expanded="' + (expanded ? 'true' : 'false') + '" aria-controls="' + esc(panelId) + '">' +
          '<img class="test-group-thumb" src="' + esc(family.img) + '" alt="' + esc(alt) + '" width="800" height="600" loading="lazy" decoding="async">' +
          '<span class="test-group-body">' +
            '<span class="test-code-row"><span class="test-code mono">' + esc(family.code) + '</span>' + tag + '<span class="test-group-count mono">' + countText + '</span></span>' +
            '<span class="test-name">' + esc(family.name) + '</span>' +
            '<span class="test-desc">' + esc(family.desc) + '</span>' +
            '<span class="test-meta mono">' + esc(family.meta) + '</span>' +
          '</span>' +
          '<span class="test-group-side">' +
            '<span class="test-group-from"><span class="mono">from</span><strong>' + inr(minPrice(tests)) + '</strong></span>' +
            '<span class="test-group-toggle"><span data-toggle-label>' + (expanded ? 'Hide tests' : 'View ' + countText) + '</span>' + icon('i-chevron', 'group-chevron') + '</span>' +
          '</span>' +
        '</button>' +
      '</h3>' +
      '<div class="test-group-panel" id="' + esc(panelId) + '"' + (expanded ? '' : ' hidden') + '>' +
        '<div class="subtest-list">' + tests.map(subtestRow).join('') + '</div>' +
      '</div>' +
    '</article>';
  }

  function syncExpandAll(kind) {
    var expand = document.querySelector('[data-expand-all="' + kind + '"]');
    if (!expand) return;
    var toggles = $all('[data-group-kind="' + kind + '"]');
    var allOpen = toggles.length > 0 && toggles.every(function (btn) {
      return btn.getAttribute('aria-expanded') === 'true';
    });
    expand.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
    var label = expand.querySelector('[data-expand-label]');
    if (label) label.textContent = allOpen ? 'Collapse all' : 'Expand all';
  }

  function syncCatalogue(kind, shownTests, shownGroups, filtering) {
    var summary = document.getElementById(kind + '-summary');
    if (summary) {
      summary.textContent = filtering
        ? shownTests + ' test' + (shownTests === 1 ? '' : 's') + ' match · ' + shownGroups + ' group' + (shownGroups === 1 ? '' : 's')
        : DATA[kind].length + ' tests · ' + GROUPS[kind].length + ' groups';
    }
    syncExpandAll(kind);
  }

  function setGroupOpen(btn, open) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var kind = btn.getAttribute('data-group-kind');
    if (!panel) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.hidden = !open;
    var rows = panel.querySelectorAll('.subtest-row').length;
    var label = btn.querySelector('[data-toggle-label]');
    if (label) label.textContent = open ? 'Hide tests' : 'View ' + rows + (rows === 1 ? ' test' : ' tests');
    if (kind && OPEN_GROUPS[kind]) {
      if (open) OPEN_GROUPS[kind].add(btn.getAttribute('data-group-toggle'));
      else OPEN_GROUPS[kind].delete(btn.getAttribute('data-group-toggle'));
    }
  }

  function renderTests(kind) {
    var state = FILTERS[kind];
    var filtering = !!state.q || state.filter !== 'all';
    var shownTests = 0;
    var shownGroups = 0;
    var html = GROUPS[kind].map(function (family) {
      var tests = visibleTests(family, state);
      if (!tests.length) return '';
      shownTests += tests.length;
      shownGroups += 1;
      var expanded = filtering || OPEN_GROUPS[kind].has(family.id);
      return testGroup(family, tests, kind, expanded);
    }).join('');
    $(state.grid).innerHTML = html;
    $(state.empty).hidden = shownTests > 0;
    syncCatalogue(kind, shownTests, shownGroups, filtering);
  }

  /* ---------- packages ---------- */
  function renderPackages() {
    $('#packages-grid').innerHTML = DATA.packages.map(function (p) {
      var added = basket.has(p.id);
      return '<article class="package-row' + (p.popular ? ' is-popular' : '') + '">' +
        '<div class="package-main">' +
          (p.popular ? '<span class="package-flag mono">Most booked</span>' : '') +
          '<h3 class="package-name">' + esc(p.name) + '</h3>' +
          '<p class="package-count mono">' + p.testsCount + ' tests · ' + esc(p.code) + '</p>' +
          '<p class="package-desc">' + esc(p.desc) + '</p>' +
        '</div>' +
        '<ul class="package-features">' + p.features.map(function (f) {
          return '<li>' + icon('i-check') + '<span>' + esc(f) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="package-buy">' +
          '<p class="price-row"><span class="price">' + inr(p.price) + '</span><span class="price-mrp">' + inr(p.mrp) + '</span><span class="price-off">' + offPct(p) + '% off</span></p>' +
          '<button class="btn add-btn' + (added ? ' is-added' : '') + '" type="button" data-add="' + esc(p.id) + '" aria-pressed="' + added + '">' +
            '<span class="add-state-icon">' + icon(added ? 'i-check' : 'i-basket') + '</span><span data-add-label>' + (added ? 'Added to basket' : 'Add to basket') + '</span></button>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- blogs ---------- */
  function renderBlogs() {
    $('#blogs-grid').innerHTML = DATA.blogs.map(function (b) {
      return '<a class="blog-row" href="#blogs" data-blog aria-label="Read: ' + esc(b.title) + '">' +
        '<span class="blog-date mono">' + esc(b.date) + '<br>' + b.mins + ' min read</span>' +
        '<span class="blog-body"><span class="blog-cat mono">' + esc(b.cat) + '</span>' +
        '<span class="blog-title">' + esc(b.title) + '</span>' +
        '<span class="blog-excerpt">' + esc(b.excerpt) + '</span></span>' +
        '<img src="' + esc(b.img) + '" alt="" width="800" height="500" loading="lazy" decoding="async">' +
        '<svg class="icon blog-arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>';
    }).join('');
  }

  /* ---------- cities accordion ---------- */
  function renderCities() {
    $('#cities-list').innerHTML = DATA.cities.map(function (c, i) {
      var panelId = 'city-panel-' + i;
      return '<div class="city-item">' +
        '<button class="city-btn" type="button" aria-expanded="false" aria-controls="' + panelId + '" data-city="' + i + '">' +
          '<span class="city-num mono">' + ('0' + (i + 1)).slice(-2) + '</span>' +
          '<span><span class="city-name">' + esc(c.name) + '</span> <span class="city-centres mono">' + c.centres + ' centres</span></span>' +
          icon('i-chevron') +
        '</button>' +
        '<div class="city-panel" id="' + panelId + '" hidden>' +
          c.areas.map(function (a) { return '<span class="city-area">' + esc(a) + '</span>'; }).join('') +
        '</div></div>';
    }).join('');
  }

  /* ---------- booking selects ---------- */
  function fillTestSelect(selectEl, category) {
    var items = DATA[category] || [];
    selectEl.innerHTML = items.map(function (item) {
      return '<option value="' + esc(item.id) + '">' + esc(item.name) + ' · ' + inr(item.price) + '</option>';
    }).join('');
  }

  function validPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }

  function validEmail(raw) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim());
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.hidden = !msg;
  }

  var confirmDialog = $('#booking-dialog');
  function confirmBooking(ref, body) {
    $('#confirm-ref').textContent = 'Booking reference ' + ref;
    $('#confirm-body').textContent = body;
    if (typeof confirmDialog.showModal === 'function') confirmDialog.showModal();
    else confirmDialog.setAttribute('open', '');
  }

  /* Hero booking form: category tabs + filtered test, location, phone, date/slot */
  var heroTest = $('#hero-test');
  var heroRef = $('#hero-ref');
  var heroCategory = 'pathology';

  function fillHeroTestSelect(category) {
    var items = DATA[category] || [];
    heroTest.innerHTML = '<option value="" disabled selected>Select a test…</option>' + items.map(function (item) {
      return '<option value="' + esc(item.id) + '">' + esc(item.name) + ' · ' + inr(item.price) + '</option>';
    }).join('');
  }

  function syncHeroSummary() {
    var item = CATALOG[heroTest.value];
    var codeEl = $('#hero-summary-code');
    var metaEl = $('#hero-summary-meta');
    var priceEl = $('#hero-summary-price');
    heroRef.textContent = item ? 'Ref ' + item.code : 'Ref PC-·····';
    if (!item) {
      codeEl.textContent = 'No test selected';
      metaEl.textContent = 'Price, sample & report time appear here';
      priceEl.innerHTML = '';
      return;
    }
    codeEl.textContent = item.code + ' · ' + item.kind;
    metaEl.textContent = item.sample && item.time
      ? item.sample + ' · ' + item.time
      : (item.testsCount ? item.testsCount + ' tests included · Home visit' : item.kind);
    priceEl.innerHTML = esc(inr(item.price)) + '<s>' + esc(inr(item.mrp)) + '</s>';
  }

  function clearHeroInvalid(el) {
    el.removeAttribute('aria-invalid');
    showError($('#hero-error'), '');
  }

  function setHeroToday() {
    var dateEl = $('#hero-date');
    var now = new Date();
    var iso = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
    dateEl.min = iso;
    dateEl.value = iso;
  }

  function heroFail(field, msg) {
    showError($('#hero-error'), msg);
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }

  function initHeroForm() {
    var cities = $('#hero-cities');
    if (cities) {
      cities.innerHTML = (DATA.cities || []).map(function (c) {
        return '<option value="' + esc(c.name) + '"></option>';
      }).join('');
    }
    fillHeroTestSelect(heroCategory);
    setHeroToday();
    syncHeroSummary();

    $all('[data-hero-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $all('[data-hero-cat]').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        heroCategory = btn.getAttribute('data-hero-cat');
        fillHeroTestSelect(heroCategory);
        heroTest.removeAttribute('aria-invalid');
        syncHeroSummary();
      });
    });

    heroTest.addEventListener('change', function () {
      clearHeroInvalid(heroTest);
      syncHeroSummary();
    });

    ['#hero-location', '#hero-phone', '#hero-date'].forEach(function (sel) {
      $(sel).addEventListener('input', function (ev) { clearHeroInvalid(ev.target); });
    });

    $('#hero-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      ['#hero-test', '#hero-location', '#hero-phone', '#hero-date', '#hero-slot'].forEach(function (sel) {
        $(sel).removeAttribute('aria-invalid');
      });
      var err = $('#hero-error');
      var item = CATALOG[heroTest.value];
      var locationEl = $('#hero-location');
      var phoneEl = $('#hero-phone');
      var dateEl = $('#hero-date');
      var slotEl = $('#hero-slot');

      if (!item) {
        heroFail(heroTest, 'Select a pathology test, radiology test or package to continue.');
        return;
      }
      var location = locationEl.value.trim();
      if (location.length < 2) {
        heroFail(locationEl, 'Enter your city or PIN code so we can find a centre near you.');
        return;
      }
      var phone = validPhone(phoneEl.value);
      if (!phone) {
        heroFail(phoneEl, 'Enter a valid 10-digit mobile number — your report link arrives by SMS.');
        return;
      }
      if (!dateEl.value || dateEl.value < dateEl.min) {
        heroFail(dateEl, 'Pick today or a future date for your visit.');
        return;
      }

      showError(err, '');
      /* Booking flow: hand off to the centres listing for this test */
      var heroParams = new URLSearchParams({
        test: item.id,
        location: location,
        phone: phone,
        date: dateEl.value,
        slot: slotEl.value
      });
      window.location.href = 'centres.html?' + heroParams.toString();
    });
  }

  /* Hero slides (prev / dots / next) */
  function initHeroSlides() {
    var slides = $all('.hero-slide');
    var dots = $all('.hero-dot');
    if (!slides.length) return;
    var idx = 0;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var active = i === idx;
        s.classList.toggle('is-active', active);
        if (active) s.removeAttribute('aria-hidden');
        else s.setAttribute('aria-hidden', 'true');
      });
      dots.forEach(function (d, i) {
        var active = i === idx;
        d.classList.toggle('is-active', active);
        if (active) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
    var prev = $('#hero-prev');
    var next = $('#hero-next');
    if (prev) prev.addEventListener('click', function () { show(idx - 1); });
    if (next) next.addEventListener('click', function () { show(idx + 1); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { show(Number(d.getAttribute('data-slide'))); });
    });
  }

  /* Partner form */
  function initPartnerForm() {
    var cat = $('#partner-category');
    var test = $('#partner-test');
    fillTestSelect(test, cat.value);
    cat.addEventListener('change', function () { fillTestSelect(test, cat.value); });

    $('#partner-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var phone = validPhone($('#partner-phone').value);
      var err = $('#partner-error');
      if (!phone) {
        showError(err, 'Enter a valid 10-digit mobile number so the centre can confirm your visit.');
        $('#partner-phone').focus();
        return;
      }
      showError(err, '');
      var item = CATALOG[test.value];
      var centre = $('#partner-centre').value;
      var centreIdByArea = {
        'Indiranagar': 'pulsecare-indiranagar',
        'Koramangala': 'pulsecare-koramangala',
        'Whitefield': 'pulsecare-whitefield'
      };
      var mappedCentre = null;
      Object.keys(centreIdByArea).forEach(function (area) {
        if (centre.indexOf(area) !== -1) mappedCentre = centreIdByArea[area];
      });
      var partnerParams = new URLSearchParams({ test: item.id, phone: phone });
      window.location.href = mappedCentre
        ? 'centre.html?' + new URLSearchParams(Object.assign({ centre: mappedCentre }, { test: item.id, phone: phone })).toString()
        : 'centres.html?' + partnerParams.toString();
    });
  }

  /* ---------- dialogs ---------- */
  var lastTrigger = null;
  function openDialog(dlg, trigger) {
    lastTrigger = trigger || document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
  function closeDialog(dlg) {
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();
    else dlg.removeAttribute('open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  function initDialogs() {
    var basketDialog = $('#basket-dialog');
    var callbackDialog = $('#callback-dialog');

    $('#basket-btn').addEventListener('click', function (ev) { openDialog(basketDialog, ev.currentTarget); });
    $all('#callback-btn, [data-callback]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) { openDialog(callbackDialog, ev.currentTarget); });
    });

    $all('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dlg = btn.closest('dialog');
        if (dlg) closeDialog(dlg);
      });
    });

    [basketDialog, callbackDialog, confirmDialog].forEach(function (dlg) {
      dlg.addEventListener('click', function (ev) {
        if (ev.target === dlg) closeDialog(dlg);
      });
      dlg.addEventListener('close', function () {
        if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
        lastTrigger = null;
      });
    });

    $('#basket-checkout').addEventListener('click', function () {
      var ids = Array.from(basket);
      if (!ids.length) return;
      /* Booking flow: choose a centre that offers every basket test */
      closeDialog(basketDialog);
      window.location.href = 'centres.html?tests=' + encodeURIComponent(ids.join(','));
    });

    $('#callback-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var phone = validPhone($('#callback-phone').value);
      var err = $('#callback-error');
      if (!phone) {
        showError(err, 'Enter a valid 10-digit mobile number and we will call you back.');
        $('#callback-phone').focus();
        return;
      }
      showError(err, '');
      closeDialog(callbackDialog);
      toast('Request received. We will call +91 ' + phone + ' within working hours.');
      ev.target.reset();
    });

    $('#gold-join').addEventListener('click', function () {
      if (!basket.has(GOLD_ITEM.id)) {
        basket.add(GOLD_ITEM.id);
        saveBasket();
        renderBasket();
      }
      toast('PulseCare Gold membership added to your basket');
      openDialog(basketDialog, this);
    });
  }

  /* ---------- global click delegation ---------- */
  document.addEventListener('click', function (ev) {
    var addBtn = ev.target.closest ? ev.target.closest('[data-add]') : null;
    if (addBtn) { toggleBasket(addBtn.getAttribute('data-add'), addBtn); return; }

    var removeBtn = ev.target.closest ? ev.target.closest('[data-remove]') : null;
    if (removeBtn) { toggleBasket(removeBtn.getAttribute('data-remove'), null); return; }

    var groupBtn = ev.target.closest ? ev.target.closest('[data-group-toggle]') : null;
    if (groupBtn) {
      setGroupOpen(groupBtn, groupBtn.getAttribute('aria-expanded') !== 'true');
      syncExpandAll(groupBtn.getAttribute('data-group-kind'));
      return;
    }

    var expandAll = ev.target.closest ? ev.target.closest('[data-expand-all]') : null;
    if (expandAll) {
      var expandKind = expandAll.getAttribute('data-expand-all');
      var openAll = expandAll.getAttribute('aria-expanded') !== 'true';
      $all('[data-group-kind="' + expandKind + '"]').forEach(function (btn) {
        setGroupOpen(btn, openAll);
      });
      syncExpandAll(expandKind);
      return;
    }

    var chip = ev.target.closest ? ev.target.closest('[data-chip-group] .chip') : null;
    if (chip) {
      var group = chip.parentElement.getAttribute('data-chip-group');
      $all('[data-chip-group="' + group + '"] .chip').forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      FILTERS[group].filter = chip.getAttribute('data-filter');
      renderTests(group);
      return;
    }

    var concern = ev.target.closest ? ev.target.closest('[data-concern]') : null;
    if (concern) {
      var concernKind = concern.getAttribute('data-kind');
      var query = concern.getAttribute('data-query');
      FILTERS[concernKind].q = query;
      FILTERS[concernKind].filter = 'all';
      var searchInput = $(concernKind === 'pathology' ? '#path-search' : '#rad-search');
      if (searchInput) searchInput.value = query;
      $all('[data-chip-group="' + concernKind + '"] .chip').forEach(function (c) {
        c.classList.toggle('is-active', c.getAttribute('data-filter') === 'all');
      });
      renderTests(concernKind);
      var catalogue = document.getElementById(concernKind);
      if (catalogue) {
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        catalogue.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
      return;
    }

    var faqBtn = ev.target.closest ? ev.target.closest('[data-faq]') : null;
    if (faqBtn) {
      var willOpen = faqBtn.getAttribute('aria-expanded') !== 'true';
      $all('[data-faq]').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
        var panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = true;
      });
      if (willOpen) {
        faqBtn.setAttribute('aria-expanded', 'true');
        var faqPanel = document.getElementById(faqBtn.getAttribute('aria-controls'));
        if (faqPanel) faqPanel.hidden = false;
      }
      return;
    }

    var reset = ev.target.closest ? ev.target.closest('[data-reset]') : null;
    if (reset) {
      var kind = reset.getAttribute('data-reset');
      FILTERS[kind] = { q: '', filter: 'all', grid: FILTERS[kind].grid, empty: FILTERS[kind].empty };
      var searchId = kind === 'pathology' ? '#path-search' : '#rad-search';
      $(searchId).value = '';
      $all('[data-chip-group="' + kind + '"] .chip').forEach(function (c) {
        c.classList.toggle('is-active', c.getAttribute('data-filter') === 'all');
      });
      renderTests(kind);
      return;
    }

    var blog = ev.target.closest ? ev.target.closest('[data-blog]') : null;
    if (blog) {
      ev.preventDefault();
      toast('Article pages sit outside this recreation demo. The full blog would open here.');
      return;
    }

    var cityBtn = ev.target.closest ? ev.target.closest('[data-city]') : null;
    if (cityBtn) {
      var willOpen = cityBtn.getAttribute('aria-expanded') !== 'true';
      $all('[data-city]').forEach(function (b) {
        var open = willOpen && b === cityBtn;
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        var panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = !open;
      });
    }
  });

  /* ---------- search inputs ---------- */
  function initSearch(kind, inputSel) {
    var input = $(inputSel);
    if (!input) return;
    input.addEventListener('input', function () {
      FILTERS[kind].q = input.value.trim();
      renderTests(kind);
    });
  }

  /* ---------- steps ---------- */
  var STEP_COPY = [
    { title: 'Select a category', desc: 'Start with pathology, radiology, or a full health package.' },
    { title: 'Select your tests', desc: 'Add single tests to your basket, or pick a bundled package and save against buying them separately.' },
    { title: 'Select your centre', desc: 'Choose home sample collection, or the partner centre nearest you. Radiology tests always happen at a centre.' },
    { title: 'Book your test', desc: 'Confirm your slot in the basket. Pay online, or pay at your centre visit. Your report arrives on your phone.' }
  ];

  function initSteps() {
    $all('.step-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-step'));
        $all('.step-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        $('#step-detail-title').textContent = STEP_COPY[idx].title;
        $('#step-detail-desc').textContent = STEP_COPY[idx].desc;
      });
    });
  }

  /* ---------- mobile menu ---------- */
  function initMenu() {
    var btn = $('#menu-btn');
    var nav = $('#mobile-nav');
    btn.addEventListener('click', function () {
      var open = nav.hidden;
      nav.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $all('#mobile-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var els = $all('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- nav scroll-spy (Pathology Tests / Radiology Tests / Health Packages) ---------- */
  function initScrollSpy() {
    var links = $all('[data-nav]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byNav = {};
    links.forEach(function (l) { byNav[l.getAttribute('data-nav')] = l; });
    var sectionMap = {
      top: byNav.top || null,
      about: byNav.about || null,
      pathology: byNav.pathology || null,
      radiology: byNav.radiology || null,
      packages: byNav.packages || null,
      blogs: null
    };
    var sections = Object.keys(sectionMap).map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);
    if (!sections.length) return;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var activeLink = sectionMap[entry.target.id];
        links.forEach(function (l) {
          var active = l === activeLink;
          l.classList.toggle('is-active', active);
          if (active) l.setAttribute('aria-current', 'location');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Pathology Tests + Radiology Tests mega menus ---------- */
  function initMegaMenu() {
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
      function toggle() {
        if (menu.hidden) open();
        else close();
      }
      var closeTimer = null;
      function cancelClose() {
        if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      }
      function scheduleClose() {
        if (!hoverOK.matches) return;
        cancelClose();
        /* Grace period so the pointer can cross from the button into the
           panel (including diagonal moves) without the menu closing. */
        closeTimer = setTimeout(close, 500);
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
        if (menu.contains(ev.relatedTarget)) return; /* moving into the panel */
        scheduleClose();
      });
      menu.addEventListener('mouseenter', function () { cancelClose(); });
      menu.addEventListener('mouseleave', function (ev) {
        if (wrap.contains(ev.relatedTarget)) return; /* moving back to the button */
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
  }

  /* ---------- newsletter ---------- */
  function initNewsletter() {
    var form = $('#newsletter-form');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('#newsletter-email');
      var err = $('#newsletter-error');
      if (!validEmail(input.value)) {
        input.setAttribute('aria-invalid', 'true');
        showError(err, 'Enter a valid email address, like name@example.com.');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      showError(err, '');
      form.reset();
      toast('You are on the list. This demo does not send email.');
    });
    var input = $('#newsletter-email');
    input.addEventListener('input', function () {
      input.removeAttribute('aria-invalid');
      showError($('#newsletter-error'), '');
    });
  }

  /* ---------- page chrome: progress line + elevated sticky header ---------- */
  function initChrome() {
    var bar = $('#scroll-progress');
    var header = $('#site-header');
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- account link: show the signed-in first name (demo session) ---------- */
  function syncAuthLinks() {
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
  }

  /* ---------- init ---------- */
  syncAuthLinks();
  renderTests('pathology');
  renderTests('radiology');
  renderPackages();
  renderBlogs();
  renderCities();
  renderBasket();
  initSearch('pathology', '#path-search');
  initSearch('radiology', '#rad-search');
  initHeroForm();
  initPartnerForm();
  initDialogs();
  /* Sub-pages link here with ?basket=1 after adding a test */
  if (new URLSearchParams(window.location.search).get('basket') === '1') {
    openDialog($('#basket-dialog'), $('#basket-btn'));
  }
  initNewsletter();
  initChrome();
  initSteps();
  initMenu();
  initScrollSpy();
  initMegaMenu();
  initHeroSlides();
  initReveal();

  /* Deep links from the mega menu: open the target family. On a cold load the
     browser cannot scroll to the family before JS renders it, so scroll once
     here; later hash changes let the browser handle the scroll. */
  function revealHashGroup(coldLoad) {
    var match = /^#(pathology|radiology)-group-([a-z0-9-]+)$/.exec(window.location.hash);
    if (!match) return;
    var group = document.getElementById(match[1] + '-group-' + match[2]);
    var btn = document.querySelector('[data-group-toggle="' + match[2] + '"][data-group-kind="' + match[1] + '"]');
    if (!group || !btn) return;
    setGroupOpen(btn, true);
    syncExpandAll(match[1]);
    if (!coldLoad) return;
    requestAnimationFrame(function () {
      var header = document.getElementById('site-header');
      var offset = (header ? header.offsetHeight : 0) + 24;
      var root = document.documentElement;
      var previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, Math.max(0, group.getBoundingClientRect().top + window.scrollY - offset));
      root.style.scrollBehavior = previous;
    });
  }

  if (window.location.hash) revealHashGroup(true);
  window.addEventListener('hashchange', function () { revealHashGroup(false); });
})();
