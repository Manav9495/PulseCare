/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* PulseCare account page: login / sign-up / forgot-password demo.
   No backend — accounts and sessions live in localStorage only.
   Passwords are never stored in plain text (demo-grade hash, not security). */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var ACCOUNT_KEY = 'pulsecare-account-v1';
  var SESSION_KEY = 'pulsecare-session-v1';

  function validEmail(raw) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim());
  }

  function validPhone(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }

  function hashPassword(pw) {
    var h = 5381;
    var s = String(pw);
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36);
  }

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.hidden = !msg;
  }

  var toastEl = $('#auth-toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }

  function fail(form, field, msg) {
    showError(form.errorEl, msg);
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }

  function clearField(field, errorEl) {
    field.removeAttribute('aria-invalid');
    showError(errorEl, '');
  }

  /* ---------- tabs / panels ---------- */
  var tabs = {
    login: $('#tab-login'),
    signup: $('#tab-signup')
  };
  var panels = {
    login: $('#panel-login'),
    signup: $('#panel-signup'),
    forgot: $('#panel-forgot')
  };
  var successPanel = $('#panel-success');

  function showPanel(name) {
    Object.keys(panels).forEach(function (key) {
      panels[key].hidden = key !== name;
    });
    successPanel.hidden = true;
    var activeTab = name === 'signup' ? 'signup' : 'login';
    Object.keys(tabs).forEach(function (key) {
      var on = key === activeTab;
      tabs[key].classList.toggle('is-active', on);
      tabs[key].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[key].tabIndex = on ? 0 : -1;
    });
    var panel = panels[name];
    var heading = panel.querySelector('h2');
    if (heading) {
      panel.focus({ preventScroll: true });
    }
  }

  function showSuccess(title, body) {
    Object.keys(panels).forEach(function (key) { panels[key].hidden = true; });
    $('#auth-success-title').textContent = title;
    $('#auth-success-body').textContent = body;
    successPanel.hidden = false;
    successPanel.querySelector('.btn').focus();
  }

  Object.keys(tabs).forEach(function (key) {
    tabs[key].addEventListener('click', function () { showPanel(key); });
    tabs[key].addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      ev.preventDefault();
      var next = key === 'login' ? 'signup' : 'login';
      showPanel(next);
      tabs[next].focus();
    });
  });

  $all('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () { showPanel(btn.getAttribute('data-goto')); });
  });
  $all('[data-forgot]').forEach(function (btn) {
    btn.addEventListener('click', function () { showPanel('forgot'); });
  });
  $all('[data-google]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast('Google sign-in is disabled in this demo — use email and password.');
    });
  });

  /* ---------- password visibility ---------- */
  $all('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.getAttribute('data-toggle-password'));
      var showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', showing ? 'false' : 'true');
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      btn.querySelector('use').setAttribute('href', showing ? '#i-eye' : '#i-eye-off');
      input.focus();
    });
  });

  /* ---------- password strength (sign-up) ---------- */
  var pwInput = $('#signup-password');
  var pwFill = $('#pw-fill');
  var pwLabel = $('#pw-label');
  function strength(pw) {
    var score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0-5
  }
  pwInput.addEventListener('input', function () {
    var pw = pwInput.value;
    var score = strength(pw);
    var states = [
      ['0%', '', 'Password strength'],
      ['18%', 'is-weak', 'Weak'],
      ['38%', 'is-weak', 'Weak'],
      ['58%', 'is-good', 'Good'],
      ['78%', 'is-good', 'Good'],
      ['100%', 'is-strong', 'Strong']
    ];
    var s = states[score];
    pwFill.style.width = s[0];
    pwFill.className = 'auth-strength-fill' + (s[1] ? ' ' + s[1] : '');
    pwLabel.textContent = pw ? s[2] : 'Password strength';
  });

  /* ---------- shared field wiring ---------- */
  function wireInput(id, errorEl) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () { clearField(el, errorEl); });
    return el;
  }

  function startSession(account, message) {
    writeJSON(SESSION_KEY, {
      name: account.name,
      email: account.email,
      phone: account.phone,
      at: new Date().toISOString()
    });
    var first = String(account.name || '').trim().split(' ')[0] || 'there';
    showSuccess('Welcome' + (message === 'login' ? ' back' : '') + ', ' + first, 'You are signed in as ' + account.email + '. This demo stores your session only in this browser.');
    toast('Signed in — redirecting is disabled in this demo. Use “Continue to PulseCare”.');
  }

  /* ---------- login ---------- */
  var loginError = $('#login-error');
  var loginEmail = wireInput('login-email', loginError);
  var loginPassword = wireInput('login-password', loginError);

  $('#login-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    [loginEmail, loginPassword].forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var email = loginEmail.value.trim().toLowerCase();
    if (!validEmail(email)) {
      fail({ errorEl: loginError }, loginEmail, 'Enter a valid email address, like name@example.com.');
      return;
    }
    if (!loginPassword.value) {
      fail({ errorEl: loginError }, loginPassword, 'Enter your password. Forgot it? Use “Forgot password?” below.');
      return;
    }
    var saved = readJSON(ACCOUNT_KEY);
    if (saved && saved.email === email) {
      if (hashPassword(loginPassword.value) !== saved.passwordHash) {
        fail({ errorEl: loginError }, loginPassword, 'That password does not match this account. Try again or reset it.');
        return;
      }
      startSession(saved, 'login');
      return;
    }
    if (saved) {
      fail({ errorEl: loginError }, loginEmail, 'No account with this email on this device yet. Create one on the Sign up tab.');
      return;
    }
    /* Demo convenience: no stored account yet — sign in with any valid email. */
    startSession({ name: email.split('@')[0], email: email, phone: '' }, 'login');
  });

  /* ---------- sign-up ---------- */
  var signupError = $('#signup-error');
  var signupName = wireInput('signup-name', signupError);
  var signupPhone = wireInput('signup-phone', signupError);
  var signupEmail = wireInput('signup-email', signupError);
  wireInput('signup-password', signupError);
  var signupTerms = $('#signup-terms');

  $('#signup-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    [signupName, signupPhone, signupEmail, pwInput].forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var name = signupName.value.trim();
    var phone = validPhone(signupPhone.value);
    var email = signupEmail.value.trim().toLowerCase();

    if (name.length < 3) {
      fail({ errorEl: signupError }, signupName, 'Enter your full name as it should appear on your reports.');
      return;
    }
    if (!phone) {
      fail({ errorEl: signupError }, signupPhone, 'Enter a valid 10-digit mobile number — reports arrive by SMS.');
      return;
    }
    if (!validEmail(email)) {
      fail({ errorEl: signupError }, signupEmail, 'Enter a valid email address, like name@example.com.');
      return;
    }
    if (pwInput.value.length < 8 || !/[A-Za-z]/.test(pwInput.value) || !/\d/.test(pwInput.value)) {
      fail({ errorEl: signupError }, pwInput, 'Use at least 8 characters with a letter and a number.');
      return;
    }
    if (!signupTerms.checked) {
      showError(signupError, 'Please agree to the Terms and Privacy Policy to create your account.');
      signupTerms.focus();
      return;
    }
    var account = {
      name: name,
      phone: phone,
      email: email,
      passwordHash: hashPassword(pwInput.value)
    };
    writeJSON(ACCOUNT_KEY, account);
    startSession(account, 'signup');
  });

  /* ---------- forgot password ---------- */
  var forgotError = $('#forgot-error');
  var forgotEmail = wireInput('forgot-email', forgotError);

  $('#forgot-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = forgotEmail.value.trim();
    if (!validEmail(email)) {
      fail({ errorEl: forgotError }, forgotEmail, 'Enter a valid email address, like name@example.com.');
      return;
    }
    showError(forgotError, '');
    toast('Demo only — a reset link would be emailed to ' + email + '. No email was sent.');
  });

  /* URL entry points: login.html?mode=signup */
  var mode = new URLSearchParams(window.location.search).get('mode');
  showPanel(mode === 'signup' ? 'signup' : 'login');
})();
