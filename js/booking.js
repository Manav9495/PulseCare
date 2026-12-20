/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* PulseCare booking flow: centres listing -> centre detail (date, slot,
   tests, family members) -> checkout checkpoint (members, centre address
   confirmation, pay online or at centre) -> booking detail page with
   confirmed / payment-failed / cancelled / not-found states.
   Demo only: bookings live in localStorage, payments are simulated.
   Declined demo card: any card number ending in 0002. */
(function () {
  'use strict';

  var DRAFT_KEY = 'pulsecare-booking-draft-v1';
  var BOOKINGS_KEY = 'pulsecare-bookings-v1';
  var BASKET_KEY = 'pulsecare-basket-v1';
  var SESSION_KEY = 'pulsecare-session-v1';
  var ACCOUNT_KEY = 'pulsecare-account-v1';
  var SLOTS = ['Morning (8–11 am)', 'Afternoon (11 am–4 pm)', 'Evening (4–8 pm)'];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function offPct(item) { return Math.round((1 - item.price / item.mrp) * 100); }
  function icon(id) { return '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function validEmail(raw) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim()); }
  function validPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }
  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
  }
  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  /* ---------- catalogue ---------- */
  var DATA = window.PULSECARE_DATA || { pathology: [], radiology: [], packages: [] };
  var CATALOG = {};
  var FAMILIES = {};
  function flatten(groups, kindName, kindKey) {
    (groups || []).forEach(function (g) {
      FAMILIES[g.id] = { id: g.id, name: g.name, kindKey: kindKey };
      g.tests.forEach(function (t) {
        CATALOG[t.id] = {
          id: t.id, name: t.name, code: t.code, desc: t.desc, price: t.price, mrp: t.mrp,
          sample: t.sample, time: t.time, kind: kindName, familyId: g.id, familyName: g.name
        };
      });
    });
  }
  flatten(DATA.pathologyGroups, 'Pathology test', 'pathology');
  flatten(DATA.radiologyGroups, 'Radiology test', 'radiology');
  (DATA.packages || []).forEach(function (pkg, i) {
    CATALOG[pkg.id] = {
      id: pkg.id, name: pkg.name, code: 'PC-H-00' + (i + 1), desc: pkg.desc, price: pkg.price, mrp: pkg.mrp,
      sample: 'Home visit', time: pkg.testsCount ? pkg.testsCount + ' tests included' : 'Reports in 24 hrs',
      kind: 'Health package', familyId: 'packages', familyName: 'Health Packages'
    };
  });
  FAMILIES['packages'] = { id: 'packages', name: 'Health Packages', kindKey: 'packages' };

  var CENTRES = window.PULSECARE_CENTRES || [];
  var CENTRE_BY_ID = {};
  CENTRES.forEach(function (c) { CENTRE_BY_ID[c.id] = c; });

  function centreOffers(centre, item) {
    return centre.families.indexOf(item.familyId) !== -1;
  }
  function centrePrice(item, centre) {
    return Math.max(10, Math.round((item.price * centre.priceFactor) / 10) * 10);
  }
  function centreTotal(testIds, centre) {
    return testIds.reduce(function (sum, id) { return sum + centrePrice(CATALOG[id], centre); }, 0);
  }

  /* ---------- storage helpers ---------- */
  function getBasketIds() {
    var ids = readJSON(BASKET_KEY) || [];
    return ids.filter(function (id) { return CATALOG[id]; });
  }
  function getDraft() { return readJSON(DRAFT_KEY) || {}; }
  function saveDraft(patch) {
    var d = Object.assign({}, getDraft(), patch);
    writeJSON(DRAFT_KEY, d);
    return d;
  }
  function getBookings() { return readJSON(BOOKINGS_KEY) || []; }
  function saveBookings(list) { writeJSON(BOOKINGS_KEY, list); }
  function getSession() { return readJSON(SESSION_KEY); }
  function getAccount() { return readJSON(ACCOUNT_KEY); }

  var params = new URLSearchParams(window.location.search);

  function paramTestIds() {
    var raw = params.get('tests') || params.get('test') || '';
    return raw.split(',').map(function (s) { return s.trim(); }).filter(function (id) { return CATALOG[id]; });
  }
  function selectedTestIds() {
    var fromParams = paramTestIds();
    if (fromParams.length) return fromParams;
    var draft = getDraft();
    if (draft.testIds && draft.testIds.length) {
      return draft.testIds.filter(function (id) { return CATALOG[id]; });
    }
    return getBasketIds();
  }
  function makeRef() {
    var existing = getBookings().map(function (b) { return b.ref; });
    var ref;
    do { ref = 'PC-' + Math.floor(10000 + Math.random() * 90000); } while (existing.indexOf(ref) !== -1);
    return ref;
  }

  /* ---------- toast ---------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }

  function showError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }
  function fail(errorEl, field, msg) {
    showError(errorEl, msg);
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      if (field.scrollIntoView) field.scrollIntoView({ block: 'center' });
    }
  }
  function starsHTML(rating, reviews) {
    var icons = '';
    for (var i = 0; i < 5; i++) {
      icons += '<svg class="icon" aria-hidden="true"><use href="#i-star"/></svg>';
    }
    return '<span class="bk-stars" role="img" aria-label="Rated ' + rating + ' out of 5">' + icons + '</span>' +
      '<span class="mono">' + rating.toFixed(1) + '</span><span>(' + Number(reviews).toLocaleString('en-IN') + ' ratings)</span>';
  }

  /* ---------- shared chrome: basket count, menu, auth name, newsletter ---------- */
  function syncBasketCount() {
    var n = getBasketIds().length;
    $all('[data-basket-count]').forEach(function (el) {
      el.textContent = String(n);
      el.hidden = n === 0;
    });
  }
  function initChrome() {
    syncBasketCount();
    var menuBtn = $('#menu-btn');
    var mobileNav = $('#mobile-nav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', function () {
        var openNow = mobileNav.hidden;
        mobileNav.hidden = !openNow;
        menuBtn.setAttribute('aria-expanded', openNow ? 'true' : 'false');
      });
      $all('#mobile-nav a').forEach(function (a) {
        a.addEventListener('click', function () { mobileNav.hidden = true; });
      });
    }
    var session = getSession();
    if (session && session.name) {
      var first = String(session.name).trim().split(' ')[0];
      ['#header-login', '#mobile-login'].forEach(function (sel) {
        var link = $(sel);
        if (link && first) {
          link.textContent = first;
          link.setAttribute('aria-label', 'Account: ' + session.name);
        }
      });
    }
    var newsForm = $('#newsletter-form');
    if (newsForm) {
      var input = $('#newsletter-email');
      var err = $('#newsletter-error');
      newsForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!validEmail(input.value)) {
          input.setAttribute('aria-invalid', 'true');
          showError(err, 'Enter a valid email address, like name@example.com.');
          input.focus();
          return;
        }
        input.removeAttribute('aria-invalid');
        showError(err, '');
        newsForm.reset();
        toast('You are on the list. This demo does not send email.');
      });
      input.addEventListener('input', function () {
        input.removeAttribute('aria-invalid');
        showError(err, '');
      });
    }
  }

  function carryParams(extra) {
    var q = new URLSearchParams(extra || {});
    var draft = getDraft();
    var pairs = {
      date: params.get('date') || draft.date || '',
      slot: params.get('slot') || draft.slot || '',
      phone: params.get('phone') || draft.phone || '',
      location: params.get('location') || draft.location || ''
    };
    Object.keys(pairs).forEach(function (k) { if (pairs[k] && !q.has(k)) q.set(k, pairs[k]); });
    return q.toString();
  }

  /* ================= CENTRES LISTING ================= */
  function initCentresPage() {
    var testIds = selectedTestIds();
    var errorPanel = $('#centres-error');
    var mainWrap = $('#centres-main');
    var chipsWrap = $('#selected-chips');
    var listEl = $('#centres-list');
    var countEl = $('#centres-count');
    var emptyEl = $('#centres-empty');
    var searchEl = $('#centre-search');
    var cityEl = $('#centre-city');
    var sortEl = $('#centre-sort');

    if (!testIds.length) {
      errorPanel.hidden = false;
      mainWrap.hidden = true;
      return;
    }

    /* carry entry context into the draft */
    saveDraft({
      testIds: testIds,
      date: params.get('date') || getDraft().date || todayISO(),
      slot: params.get('slot') || getDraft().slot || SLOTS[0],
      phone: params.get('phone') || getDraft().phone || '',
      location: params.get('location') || getDraft().location || ''
    });

    var cities = [];
    CENTRES.forEach(function (c) { if (cities.indexOf(c.city) === -1) cities.push(c.city); });
    cities.sort();
    cityEl.innerHTML = '<option value="">All cities</option>' + cities.map(function (c) {
      return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
    }).join('');

    function renderChips() {
      chipsWrap.innerHTML = testIds.map(function (id) {
        var t = CATALOG[id];
        return '<span class="bk-chip">' + esc(t.name) +
          '<button type="button" data-remove-test="' + esc(id) + '" aria-label="Remove ' + esc(t.name) + ' from booking">' + icon('i-x') + '</button></span>';
      }).join('');
      $('#selected-summary').textContent =
        'Centres that offer ' + testIds.map(function (id) { return CATALOG[id].name; }).join(', ') + '.';
    }

    function renderList() {
      var city = cityEl.value;
      var q = searchEl.value.trim().toLowerCase();
      var sort = sortEl.value;
      var matched = CENTRES.filter(function (c) {
        if (city && c.city !== city) return false;
        if (q && (c.name + ' ' + c.area + ' ' + c.city).toLowerCase().indexOf(q) === -1) return false;
        return testIds.every(function (id) { return centreOffers(c, CATALOG[id]); });
      });
      matched.sort(function (a, b) {
        if (sort === 'distance') return a.distanceKm - b.distanceKm;
        if (sort === 'rating') return b.rating - a.rating;
        if (sort === 'price') return centreTotal(testIds, a) - centreTotal(testIds, b);
        return (b.rating - a.rating) || (a.distanceKm - b.distanceKm);
      });
      countEl.textContent = matched.length === 1
        ? '1 centre offers all selected tests'
        : matched.length + ' centres offer all selected tests';
      emptyEl.hidden = matched.length > 0;
      listEl.innerHTML = matched.map(function (c) {
        var query = carryParams({ centre: c.id, tests: testIds.join(',') });
        var total = centreTotal(testIds, c);
        var facilities = c.facilities.map(function (f) {
          return '<span class="bk-facility">' + esc(f) + '</span>';
        }).join('');
        return '<article class="bk-panel bk-centre-card">' +
          '<a class="bk-centre-media" href="centre.html?' + esc(query) + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + esc(c.img) + '" alt="" width="800" height="600" loading="lazy" decoding="async"></a>' +
          '<div>' +
            '<h3 class="bk-centre-name"><a href="centre.html?' + esc(query) + '">' + esc(c.name) + '</a></h3>' +
            '<p class="bk-centre-meta"><span>' + icon('i-pin') + ' ' + esc(c.area) + ', ' + esc(c.city) + ' · ' + c.distanceKm.toFixed(1) + ' km</span>' +
            '<span>' + starsHTML(c.rating, c.reviews) + '</span>' +
            '<span>' + icon('i-clock') + ' ' + esc(c.hours) + '</span></p>' +
            '<div class="bk-facilities">' + facilities + '</div>' +
          '</div>' +
          '<div class="bk-centre-side">' +
            '<span class="family-card-from">selected tests<strong>' + inr(total) + '</strong></span>' +
            '<a class="btn btn-block" href="centre.html?' + esc(query) + '">View centre &amp; book</a>' +
          '</div>' +
        '</article>';
      }).join('');
    }

    chipsWrap.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-remove-test]') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-remove-test');
      testIds = testIds.filter(function (x) { return x !== id; });
      saveDraft({ testIds: testIds });
      if (!testIds.length) {
        window.location.href = 'centres.html';
        return;
      }
      var url = new URLSearchParams(carryParams({ tests: testIds.join(',') }));
      window.history.replaceState({}, '', 'centres.html?' + url.toString());
      renderChips();
      renderList();
    });
    [searchEl, cityEl, sortEl].forEach(function (el) {
      el.addEventListener('input', renderList);
      el.addEventListener('change', renderList);
    });

    renderChips();
    renderList();
  }

  /* ================= CENTRE DETAIL ================= */
  function initCentrePage() {
    var centreId = params.get('centre') || getDraft().centreId || '';
    var centre = CENTRE_BY_ID[centreId];
    var errorPanel = $('#centre-error');
    if (!centre) {
      errorPanel.hidden = false;
      $('#centre-layout').hidden = true;
      return;
    }
    saveDraft({ centreId: centre.id });

    $('#centre-name').textContent = centre.name;
    $('#centre-meta').innerHTML = icon('i-pin') + ' ' + esc(centre.area) + ', ' + esc(centre.city) +
      ' · ' + centre.distanceKm.toFixed(1) + ' km · ' + esc(centre.hours);
    $('#centre-rating').innerHTML = starsHTML(centre.rating, centre.reviews);
    $('#centre-address-text').textContent = centre.address;
    $('#centre-phone').textContent = centre.phoneDisplay;
    $('#centre-phone').href = 'tel:+917303157792';
    $('#centre-media-img').src = centre.img;
    $('#centre-media-img').alt = centre.name + ' — ' + centre.area + ', ' + centre.city;
    $('#centre-facilities').innerHTML = centre.facilities.map(function (f) {
      return '<span class="bk-facility">' + esc(f) + '</span>';
    }).join('');
    $('#centre-services').innerHTML = centre.families.map(function (fid) {
      var fam = FAMILIES[fid];
      return '<span class="bk-facility">' + esc(fam ? fam.name : fid) + '</span>';
    }).join('');
    $('#centre-back').href = 'centres.html?' + carryParams({ tests: selectedTestIds().join(',') });

    var selected = new Set(selectedTestIds().filter(function (id) { return centreOffers(centre, CATALOG[id]); }));
    var members = (getDraft().members || []).slice();
    var memName = $('#member-name'), memAge = $('#member-age'), memGender = $('#member-gender'),
        memRelation = $('#member-relation'), memPhone = $('#member-phone');
    var memberError = $('#member-error');
    var dateEl = $('#bk-date'), slotEl = $('#bk-slot');
    var today = todayISO();
    dateEl.min = today;
    dateEl.value = params.get('date') || getDraft().date || today;
    if (dateEl.value < today) dateEl.value = today;
    slotEl.innerHTML = SLOTS.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
    slotEl.value = params.get('slot') || getDraft().slot || SLOTS[0];

    /* prefill member form from signed-in account/session */
    var who = getSession() || getAccount();
    if (who) {
      if (who.name && !memName.value) memName.value = who.name;
      if (who.phone && !memPhone.value) memPhone.value = who.phone;
    }

    function availableTests() {
      return Object.keys(CATALOG).filter(function (id) { return centreOffers(centre, CATALOG[id]); });
    }
    function renderTests() {
      var wrap = $('#selected-tests-list');
      if (!selected.size) {
        wrap.innerHTML = '<p class="bk-field-error" role="alert">None of your tests are selected yet — tick at least one test below, or add one available at this centre.</p>';
      } else {
        wrap.innerHTML = Array.from(selected).map(function (id) {
          var t = CATALOG[id];
          return '<label class="bk-check-row"><input type="checkbox" data-test-check="' + esc(id) + '" checked>' +
            '<span><strong>' + esc(t.name) + '</strong><br><small class="mono">' + esc(t.code) + ' · ' + esc(t.time) + '</small></span>' +
            '<span class="bk-check-price mono">' + inr(centrePrice(t, centre)) + '</span></label>';
        }).join('');
      }
      /* add-another dropdown */
      var addSel = $('#add-test-select');
      var remaining = availableTests().filter(function (id) { return !selected.has(id); });
      var groups = {};
      remaining.forEach(function (id) {
        var t = CATALOG[id];
        if (!groups[t.familyId]) groups[t.familyId] = [];
        groups[t.familyId].push(t);
      });
      addSel.innerHTML = '<option value="">Choose another test available here…</option>' +
        Object.keys(groups).map(function (fid) {
          var fam = FAMILIES[fid];
          return '<optgroup label="' + esc(fam ? fam.name : fid) + '">' + groups[fid].map(function (t) {
            return '<option value="' + esc(t.id) + '">' + esc(t.name) + ' · ' + inr(centrePrice(t, centre)) + '</option>';
          }).join('') + '</optgroup>';
        }).join('');
      $('#add-test-btn').disabled = !remaining.length;
    }
    function renderMembers() {
      var wrap = $('#members-list');
      if (!members.length) {
        wrap.innerHTML = '<p style="color:var(--muted);font-size:var(--text-sm)">No family members added yet — add at least one person this booking is for.</p>';
        return;
      }
      wrap.innerHTML = members.map(function (m) {
        var initials = m.name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
        return '<div class="bk-member"><span class="bk-member-avatar" aria-hidden="true">' + esc(initials) + '</span>' +
          '<span><strong>' + esc(m.name) + '</strong><br><small>' + esc(m.relation) + ' · Age ' + esc(m.age) + ' · ' + esc(m.gender) + '</small></span>' +
          '<button class="bk-member-remove" type="button" data-remove-member="' + esc(m.id) + '">Remove</button></div>';
      }).join('');
    }
    function newMemberId() { return 'm' + Date.now().toString(36) + Math.floor(Math.random() * 999); }

    $('#selected-tests-list').addEventListener('change', function (ev) {
      var cb = ev.target.closest ? ev.target.closest('[data-test-check]') : null;
      if (!cb) return;
      if (cb.checked) selected.add(cb.getAttribute('data-test-check'));
      else selected.delete(cb.getAttribute('data-test-check'));
      renderTests();
    });
    $('#add-test-btn').addEventListener('click', function () {
      var id = $('#add-test-select').value;
      if (!id) return;
      selected.add(id);
      renderTests();
      toast('Added ' + CATALOG[id].name + ' — available at this centre.');
    });
    $('#add-member-btn').addEventListener('click', function () {
      var name = memName.value.trim();
      var age = parseInt(memAge.value, 10);
      if (name.length < 3) { fail(memberError, memName, 'Enter the family member\u2019s full name.'); return; }
      if (!age || age < 1 || age > 120) { fail(memberError, memAge, 'Enter a valid age (1–120).'); return; }
      if (!memGender.value) { fail(memberError, memGender, 'Select a gender so the lab report is formatted correctly.'); return; }
      if (memPhone.value.trim() && !validPhone(memPhone.value)) { fail(memberError, memPhone, 'Enter a valid 10-digit mobile number, or leave it blank.'); return; }
      showError(memberError, '');
      members.push({
        id: newMemberId(), name: name, age: age, gender: memGender.value,
        relation: memRelation.value, phone: memPhone.value.trim()
      });
      memName.value = ''; memAge.value = ''; memGender.value = ''; memRelation.value = 'Self'; memPhone.value = '';
      memName.focus();
      renderMembers();
    });
    $('#members-list').addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-remove-member]') : null;
      if (!btn) return;
      members = members.filter(function (m) { return m.id !== btn.getAttribute('data-remove-member'); });
      renderMembers();
    });

    $('#continue-btn').addEventListener('click', function () {
      var formError = $('#centre-form-error');
      if (!dateEl.value || dateEl.value < today) { fail(formError, dateEl, 'Pick today or a future date for your visit.'); return; }
      if (!selected.size) {
        showError(formError, 'Select at least one test available at this centre to continue.');
        $('#selected-tests-list').scrollIntoView({ block: 'center' });
        return;
      }
      if (!members.length) {
        showError(formError, 'Add at least one family member (including yourself) this booking is for.');
        memName.focus();
        return;
      }
      showError(formError, '');
      saveDraft({
        centreId: centre.id,
        testIds: Array.from(selected),
        date: dateEl.value,
        slot: slotEl.value,
        members: members,
        phone: (members[0] && members[0].phone) || params.get('phone') || getDraft().phone || ''
      });
      window.location.href = 'checkout.html';
    });

    renderTests();
    renderMembers();
  }

  /* ================= CHECKOUT (final checkpoint) ================= */
  function initCheckoutPage() {
    var draft = getDraft();
    var centre = draft.centreId ? CENTRE_BY_ID[draft.centreId] : null;
    var testIds = (draft.testIds && draft.testIds.length ? draft.testIds : getBasketIds())
      .filter(function (id) { return CATALOG[id]; });
    var errorPanel = $('#checkout-error-panel');
    if (!centre || !testIds.length) {
      errorPanel.hidden = false;
      $('#checkout-layout').hidden = true;
      return;
    }
    var members = (draft.members || []).slice();
    members.forEach(function (m) { if (!m.id) m.id = 'm' + Math.random().toString(36).slice(2, 8); });
    var selectedMembers = new Set(members.map(function (m) { return m.id; }));

    $('#centre-summary').innerHTML =
      '<h3 style="font-size:var(--text-lg)">' + esc(centre.name) + '</h3>' +
      '<p style="margin-top:var(--space-2);color:var(--ink-2);font-size:var(--text-sm)">' + esc(centre.address) + '<br>' +
      esc(centre.area) + ', ' + esc(centre.city) + ' · ' + centre.distanceKm.toFixed(1) + ' km away<br>' +
      icon('i-clock') + ' ' + esc(centre.hours) + ' · ' + icon('i-phone') + ' ' + esc(centre.phoneDisplay) + '</p>' +
      '<p style="margin-top:var(--space-3)"><a href="centres.html?' + esc(carryParams({ tests: testIds.join(',') })) + '">Change centre</a></p>';

    var dateEl = $('#co-date'), slotEl = $('#co-slot');
    var today = todayISO();
    dateEl.min = today;
    dateEl.value = draft.date && draft.date >= today ? draft.date : today;
    slotEl.innerHTML = SLOTS.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
    slotEl.value = draft.slot && SLOTS.indexOf(draft.slot) !== -1 ? draft.slot : SLOTS[0];

    var payerName = $('#payer-name'), payerPhone = $('#payer-phone'), payerEmail = $('#payer-email');
    var who = getSession() || getAccount() || {};
    payerName.value = draft.payer && draft.payer.name ? draft.payer.name : (who.name || '');
    payerPhone.value = draft.payer && draft.payer.phone ? draft.payer.phone : (who.phone || draft.phone || '');
    payerEmail.value = draft.payer && draft.payer.email ? draft.payer.email : (who.email || '');

    function totals() {
      var subtotal = centreTotal(testIds, centre);
      var mrpTotal = testIds.reduce(function (s, id) { return s + CATALOG[id].mrp; }, 0);
      return { subtotal: subtotal, mrpTotal: mrpTotal, savings: mrpTotal - subtotal, total: subtotal };
    }
    function renderTests() {
      var wrap = $('#co-tests');
      if (!testIds.length) {
        wrap.innerHTML = '<p class="bk-field-error" role="alert">No tests selected. Go back and choose at least one test.</p>';
      } else {
        wrap.innerHTML = testIds.map(function (id) {
          var t = CATALOG[id];
          return '<div class="bk-test-row"><span><strong>' + esc(t.name) + '</strong><br><small class="mono">' + esc(t.code) + ' · ' + esc(t.familyName) + '</small></span>' +
            '<span class="bk-row-price mono">' + inr(centrePrice(t, centre)) + '</span>' +
            '<button class="bk-row-remove" type="button" data-remove-test="' + esc(id) + '">Remove</button></div>';
        }).join('');
      }
      renderTotals();
    }
    function renderMembers() {
      var wrap = $('#co-members');
      if (!members.length) {
        wrap.innerHTML = '<p class="bk-field-error" role="alert">No family members yet — add at least one below.</p>';
      } else {
        wrap.innerHTML = members.map(function (m) {
          var checked = selectedMembers.has(m.id) ? ' checked' : '';
          return '<label class="bk-member-row" style="cursor:pointer"><input type="checkbox" data-member-check="' + esc(m.id) + '"' + checked + ' style="width:1.1rem;height:1.1rem;accent-color:var(--accent)">' +
            '<span><strong>' + esc(m.name) + '</strong><br><small>' + esc(m.relation) + ' · Age ' + esc(m.age) + ' · ' + esc(m.gender) + '</small></span>' +
            '<button class="bk-row-remove" type="button" data-remove-member="' + esc(m.id) + '">Remove</button></label>';
        }).join('');
      }
    }
    function renderTotals() {
      var t = totals();
      $('#sum-subtotal').textContent = inr(t.subtotal);
      $('#sum-mrp').textContent = inr(t.mrpTotal);
      $('#sum-savings').textContent = 'You save ' + inr(t.savings);
      $('#sum-total').textContent = inr(t.total);
      $('#pay-centre-amount').textContent = inr(t.total);
    }

    renderTests();
    renderMembers();
    renderTotals();

    $('#co-tests').addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-remove-test]') : null;
      if (!btn) return;
      testIds = testIds.filter(function (id) { return id !== btn.getAttribute('data-remove-test'); });
      saveDraft({ testIds: testIds });
      renderTests();
    });
    $('#co-members').addEventListener('change', function (ev) {
      var cb = ev.target.closest ? ev.target.closest('[data-member-check]') : null;
      if (!cb) return;
      if (cb.checked) selectedMembers.add(cb.getAttribute('data-member-check'));
      else selectedMembers.delete(cb.getAttribute('data-member-check'));
    });
    $('#co-members').addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-remove-member]') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-remove-member');
      members = members.filter(function (m) { return m.id !== id; });
      selectedMembers.delete(id);
      saveDraft({ members: members });
      renderMembers();
    });
    $('#co-add-member').addEventListener('click', function () {
      var err = $('#co-member-error');
      var nameEl = $('#cm-name'), ageEl = $('#cm-age'), genderEl = $('#cm-gender'), relationEl = $('#cm-relation');
      var name = nameEl.value.trim();
      var age = parseInt(ageEl.value, 10);
      if (name.length < 3) { fail(err, nameEl, 'Enter the family member\u2019s full name.'); return; }
      if (!age || age < 1 || age > 120) { fail(err, ageEl, 'Enter a valid age (1–120).'); return; }
      if (!genderEl.value) { fail(err, genderEl, 'Select a gender.'); return; }
      showError(err, '');
      var m = { id: 'm' + Date.now().toString(36) + Math.floor(Math.random() * 999), name: name, age: age, gender: genderEl.value, relation: relationEl.value, phone: '' };
      members.push(m);
      selectedMembers.add(m.id);
      saveDraft({ members: members });
      nameEl.value = ''; ageEl.value = ''; genderEl.value = ''; relationEl.value = 'Self';
      renderMembers();
    });

    /* payment method toggle */
    var onlinePanel = $('#online-panel');
    $all('input[name="paymethod"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        onlinePanel.hidden = radio.value !== 'online' || !radio.checked;
      });
    });
    var cardEl = $('#card-number');
    cardEl.addEventListener('input', function () {
      var digits = cardEl.value.replace(/\D/g, '').slice(0, 16);
      cardEl.value = digits.replace(/(.{4})/g, '$1 ').trim();
      cardEl.removeAttribute('aria-invalid');
    });
    var expEl = $('#card-expiry');
    expEl.addEventListener('input', function () {
      var digits = expEl.value.replace(/\D/g, '').slice(0, 4);
      expEl.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
    });

    function alertFail(field, msg) {
      var alertEl = $('#checkout-alert');
      alertEl.textContent = msg;
      alertEl.hidden = false;
      alertEl.setAttribute('role', 'alert');
      alertEl.scrollIntoView({ block: 'center' });
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      }
    }

    $('#confirm-booking-btn').addEventListener('click', function () {
      var alertEl = $('#checkout-alert');
      alertEl.hidden = true;
      [payerName, payerPhone, payerEmail, cardEl, expEl, $('#card-cvv')].forEach(function (el) {
        if (el) el.removeAttribute('aria-invalid');
      });
      if (!testIds.length) { alertFail(null, 'Add at least one test before confirming your booking.'); return; }
      if (!selectedMembers.size) { alertFail(null, 'Select at least one family member this booking is for.'); return; }
      if (!dateEl.value || dateEl.value < today) { alertFail(dateEl, 'Pick today or a future date for your visit.'); return; }
      if (payerName.value.trim().length < 3) { alertFail(payerName, 'Enter your full name for the booking confirmation.'); return; }
      var phone = validPhone(payerPhone.value);
      if (!phone) { alertFail(payerPhone, 'Enter a valid 10-digit mobile number — your booking ID arrives by SMS.'); return; }
      var email = payerEmail.value.trim();
      if (email && !validEmail(email)) { alertFail(payerEmail, 'Enter a valid email address, or leave it blank.'); return; }

      var method = ($('input[name="paymethod"]:checked') || {}).value || 'centre';
      var cardDigits = '';
      if (method === 'online') {
        cardDigits = cardEl.value.replace(/\D/g, '');
        if (cardDigits.length !== 16) { alertFail(cardEl, 'Enter the 16-digit card number. Demo success card: 4242 4242 4242 4242.'); return; }
        var expParts = expEl.value.split('/');
        var expOk = expParts.length === 2 && /^\d{2}$/.test(expParts[0]) && /^\d{2}$/.test(expParts[1]) &&
          Number(expParts[0]) >= 1 && Number(expParts[0]) <= 12;
        if (!expOk) { alertFail(expEl, 'Enter the card expiry as MM/YY.'); return; }
        var expDate = new Date(2000 + Number(expParts[1]), Number(expParts[0]), 1);
        if (expDate <= new Date()) { alertFail(expEl, 'This card has expired — enter a future expiry date.'); return; }
        if (!/^\d{3,4}$/.test($('#card-cvv').value.trim())) { alertFail($('#card-cvv'), 'Enter the 3-digit CVV on the back of the card.'); return; }
      }

      var btn = $('#confirm-booking-btn');
      btn.disabled = true;
      btn.textContent = method === 'online' ? 'Processing payment…' : 'Confirming booking…';

      var t = totals();
      var chosenMembers = members.filter(function (m) { return selectedMembers.has(m.id); });
      var booking = {
        ref: makeRef(),
        createdAt: new Date().toISOString(),
        status: 'booked_pay_at_centre',
        testIds: testIds.slice(),
        tests: testIds.map(function (id) {
          var item = CATALOG[id];
          return { id: item.id, name: item.name, code: item.code, familyName: item.familyName, price: centrePrice(item, centre), mrp: item.mrp };
        }),
        total: t.total,
        mrpTotal: t.mrpTotal,
        savings: t.savings,
        centre: { id: centre.id, name: centre.name, address: centre.address, area: centre.area, city: centre.city, phoneDisplay: centre.phoneDisplay, hours: centre.hours },
        date: dateEl.value,
        slot: slotEl.value,
        members: chosenMembers,
        payer: { name: payerName.value.trim(), phone: phone, email: email },
        paymentMethod: method,
        paidAmount: 0,
        paymentError: null,
        cancelledAt: null
      };

      function finish() {
        var bookings = getBookings();
        bookings.unshift(booking);
        saveBookings(bookings);
        var remaining = getBasketIds().filter(function (id) { return testIds.indexOf(id) === -1; });
        writeJSON(BASKET_KEY, remaining);
        removeKey(DRAFT_KEY);
        window.location.href = 'booking.html?ref=' + encodeURIComponent(booking.ref);
      }

      if (method === 'online') {
        setTimeout(function () {
          if (cardDigits.slice(-4) === '0002') {
            booking.status = 'payment_failed';
            booking.paymentError = 'Your card was declined by the bank (demo decline). No amount was charged — retry payment or pay at the centre.';
            finish();
          } else {
            booking.status = 'confirmed';
            booking.paidAmount = booking.total;
            finish();
          }
        }, 900);
      } else {
        finish();
      }
    });
  }

  /* ================= BOOKING DETAIL ================= */
  var STATUS_META = {
    confirmed: { label: 'Confirmed — Paid Online', cls: 'bk-status-ok' },
    booked_pay_at_centre: { label: 'Confirmed — Pay at Centre', cls: 'bk-status-warn' },
    payment_failed: { label: 'Payment Not Processed', cls: 'bk-status-error' },
    cancelled: { label: 'Cancelled', cls: 'bk-status-error' }
  };

  function updateBooking(updated) {
    var list = getBookings().map(function (b) { return b.ref === updated.ref ? updated : b; });
    saveBookings(list);
  }

  function initBookingPage() {
    var ref = (params.get('ref') || '').trim().toUpperCase();
    var bookings = getBookings();

    $('#booking-search-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = $('#booking-ref-input').value.trim().toUpperCase();
      if (!v) { $('#booking-ref-input').focus(); return; }
      window.location.href = 'booking.html?ref=' + encodeURIComponent(v);
    });

    if (!ref) {
      $('#booking-list-mode').hidden = false;
      $('#booking-detail-mode').hidden = true;
      var listWrap = $('#my-bookings');
      if (!bookings.length) {
        $('#booking-empty').hidden = false;
        listWrap.innerHTML = '';
        return;
      }
      $('#booking-empty').hidden = true;
      listWrap.innerHTML = bookings.map(function (b) {
        var meta = STATUS_META[b.status] || STATUS_META.cancelled;
        return '<a class="bk-booking-card" href="booking.html?ref=' + encodeURIComponent(b.ref) + '">' +
          '<strong class="mono">' + esc(b.ref) + '</strong>' +
          '<span>' + esc(b.tests.map(function (t) { return t.name; }).join(', ')) + '</span>' +
          '<span>' + esc(b.centre.name) + ' · ' + esc(fmtDate(b.date)) + '</span>' +
          '<span style="margin-inline-start:auto"><span class="bk-status ' + meta.cls + '">' + esc(meta.label) + '</span></span></a>';
      }).join('');
      return;
    }

    $('#booking-list-mode').hidden = true;
    var booking = null;
    bookings.forEach(function (b) { if (b.ref === ref) booking = b; });
    if (!booking) {
      $('#booking-notfound').hidden = false;
      $('#booking-detail-mode').hidden = true;
      return;
    }
    $('#booking-notfound').hidden = true;
    $('#booking-detail-mode').hidden = false;
    renderBookingDetail(booking);
  }

  function renderBookingDetail(booking) {
    var meta = STATUS_META[booking.status] || STATUS_META.cancelled;
    $('#bk-ref').textContent = booking.ref;
    var chip = $('#bk-status-chip');
    chip.textContent = meta.label;
    chip.className = 'bk-status ' + meta.cls;

    var banner = $('#bk-banner');
    banner.className = 'bk-alert ' + (booking.status === 'confirmed' ? 'bk-alert-ok' : (booking.status === 'booked_pay_at_centre' ? 'bk-alert-warn' : 'bk-alert-error'));
    if (booking.status === 'confirmed') {
      banner.innerHTML = '<strong>Booking confirmed.</strong> ' + inr(booking.paidAmount) + ' paid online. Show your booking ID at the centre when you arrive.';
    } else if (booking.status === 'booked_pay_at_centre') {
      banner.innerHTML = '<strong>Booking confirmed — pay at centre.</strong> Pay ' + inr(booking.total) + ' at ' + esc(booking.centre.name) + ' on ' + esc(fmtDate(booking.date)) + '. Show your booking ID when you arrive.';
    } else if (booking.status === 'payment_failed') {
      banner.innerHTML = '<strong>Payment was not processed.</strong> ' + esc(booking.paymentError || 'The payment did not go through.') + ' Your booking is saved but is not confirmed until payment succeeds, or you switch to pay-at-centre below.';
    } else {
      banner.innerHTML = '<strong>This booking was cancelled and will not be processed.</strong> Cancelled on ' +
        esc(booking.cancelledAt ? fmtDate(booking.cancelledAt.slice(0, 10)) : '—') + '. No amount is due for this booking.';
    }

    $('#bk-when').textContent = fmtDate(booking.date) + ' · ' + booking.slot;
    $('#bk-centre-name').textContent = booking.centre.name;
    $('#bk-centre-address').textContent = booking.centre.address + ', ' + booking.centre.area + ', ' + booking.centre.city;
    $('#bk-centre-phone').textContent = booking.centre.phoneDisplay;
    $('#bk-tests').innerHTML = booking.tests.map(function (t) {
      return '<div class="bk-test-row"><span><strong>' + esc(t.name) + '</strong><br><small class="mono">' + esc(t.code) + ' · ' + esc(t.familyName) + '</small></span>' +
        '<span class="bk-row-price mono">' + inr(t.price) + '</span></div>';
    }).join('');
    $('#bk-members').innerHTML = booking.members.map(function (m) {
      return '<div class="bk-member-row"><span><strong>' + esc(m.name) + '</strong><br><small>' + esc(m.relation) + ' · Age ' + esc(m.age) + ' · ' + esc(m.gender) + '</small></span></div>';
    }).join('');
    $('#bk-payer').textContent = booking.payer.name + ' · +91 ' + booking.payer.phone + (booking.payer.email ? ' · ' + booking.payer.email : '');
    $('#bk-total').textContent = inr(booking.total);
    $('#bk-savings').textContent = 'You save ' + inr(booking.savings);
    $('#bk-paid').textContent = booking.status === 'confirmed' ? inr(booking.paidAmount) + ' paid online' :
      (booking.status === 'booked_pay_at_centre' ? inr(booking.total) + ' due at centre' : 'Nothing charged yet');

    /* actions by status */
    var actions = $('#bk-actions');
    actions.innerHTML = '';
    if (booking.status === 'payment_failed') {
      actions.innerHTML =
        '<div class="bk-panel" style="margin-top:var(--space-6)">' +
          '<h2>Retry payment</h2>' +
          '<p style="font-size:var(--text-sm);color:var(--ink-2)">Demo: 4242 4242 4242 4242 succeeds; a card ending 0002 is declined.</p>' +
          '<div class="bk-three" style="margin-top:var(--space-4)">' +
            '<div class="field"><label class="bk-label" for="retry-card">Card number</label><input class="bk-input mono" id="retry-card" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242"></div>' +
            '<div class="field"><label class="bk-label" for="retry-expiry">Expiry</label><input class="bk-input mono" id="retry-expiry" inputmode="numeric" autocomplete="cc-exp" placeholder="12/28"></div>' +
            '<div class="field"><label class="bk-label" for="retry-cvv">CVV</label><input class="bk-input mono" id="retry-cvv" inputmode="numeric" autocomplete="cc-csc" placeholder="123"></div>' +
          '</div>' +
          '<p class="bk-field-error" id="retry-error" role="alert" hidden></p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:var(--space-3);margin-top:var(--space-4)">' +
            '<button class="btn" type="button" id="retry-pay-btn">Retry payment · ' + inr(booking.total) + '</button>' +
            '<button class="btn btn-ghost" type="button" id="pay-at-centre-btn">Switch to pay at centre</button>' +
          '</div></div>';
      var retryCard = $('#retry-card');
      retryCard.addEventListener('input', function () {
        var digits = retryCard.value.replace(/\D/g, '').slice(0, 16);
        retryCard.value = digits.replace(/(.{4})/g, '$1 ').trim();
      });
      $('#retry-pay-btn').addEventListener('click', function () {
        var err = $('#retry-error');
        var digits = retryCard.value.replace(/\D/g, '');
        if (digits.length !== 16) { fail(err, retryCard, 'Enter the 16-digit card number.'); return; }
        if (!/^\d{2}\/\d{2}$/.test($('#retry-expiry').value.trim())) { fail(err, $('#retry-expiry'), 'Enter the card expiry as MM/YY.'); return; }
        if (!/^\d{3,4}$/.test($('#retry-cvv').value.trim())) { fail(err, $('#retry-cvv'), 'Enter the 3-digit CVV.'); return; }
        showError(err, '');
        if (digits.slice(-4) === '0002') {
          booking.paymentError = 'Your card was declined by the bank (demo decline). No amount was charged — try a different card, or pay at the centre.';
          updateBooking(booking);
          renderBookingDetail(booking);
          toast('Payment declined — no amount was charged.');
          return;
        }
        booking.status = 'confirmed';
        booking.paymentMethod = 'online';
        booking.paidAmount = booking.total;
        booking.paymentError = null;
        updateBooking(booking);
        renderBookingDetail(booking);
        toast('Payment successful — booking confirmed.');
      });
      $('#pay-at-centre-btn').addEventListener('click', function () {
        booking.status = 'booked_pay_at_centre';
        booking.paymentMethod = 'centre';
        booking.paymentError = null;
        booking.paidAmount = 0;
        updateBooking(booking);
        renderBookingDetail(booking);
        toast('Switched to pay at centre — booking confirmed.');
      });
    } else if (booking.status !== 'cancelled') {
      actions.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:var(--space-3);margin-top:var(--space-6)">' +
          '<button class="btn btn-ghost" type="button" id="cancel-start-btn">Cancel booking</button>' +
          '<button class="btn btn-ghost" type="button" id="print-btn">Print / save booking</button>' +
        '</div>' +
        '<div class="bk-alert bk-alert-error" id="cancel-confirm" role="alert" hidden style="margin-top:var(--space-4)">' +
          '<strong>Cancel this booking?</strong> It will be marked cancelled and will not be processed at the centre. ' +
          '<div style="display:flex;flex-wrap:wrap;gap:var(--space-3);margin-top:var(--space-3)">' +
            '<button class="btn btn-sm" type="button" id="cancel-confirm-btn">Yes, cancel booking</button>' +
            '<button class="btn btn-sm btn-ghost" type="button" id="cancel-keep-btn">Keep booking</button>' +
          '</div></div>';
      $('#print-btn').addEventListener('click', function () { window.print(); });
      $('#cancel-start-btn').addEventListener('click', function () {
        $('#cancel-confirm').hidden = false;
        $('#cancel-confirm-btn').focus();
      });
      $('#cancel-keep-btn').addEventListener('click', function () {
        $('#cancel-confirm').hidden = true;
      });
      $('#cancel-confirm-btn').addEventListener('click', function () {
        booking.status = 'cancelled';
        booking.cancelledAt = new Date().toISOString();
        if (booking.paymentMethod === 'online') booking.paidAmount = 0;
        updateBooking(booking);
        renderBookingDetail(booking);
        toast('Booking cancelled. It will not be processed at the centre.');
      });
    }
  }

  /* ---------- boot ---------- */
  var pageName = window.location.pathname.split('/').pop().replace(/\.html$/, '');
  initChrome();
  if (pageName === 'centres') initCentresPage();
  else if (pageName === 'centre') initCentrePage();
  else if (pageName === 'checkout') initCheckoutPage();
  else if (pageName === 'booking') initBookingPage();
})();
