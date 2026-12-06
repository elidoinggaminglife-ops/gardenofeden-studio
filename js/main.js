/* Garden of Eden Web Studio — site scripts
   Small, dependency-free, and the site still works if this file fails to load. */
(function () {
  'use strict';

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset when resizing up to the desktop layout
    var desktop = window.matchMedia('(min-width: 1001px)');
    var onChange = function (e) { if (e.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ---------- Footer year ---------- */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });

  /* ---------- Hero sprout ----------
     With a mouse, the seed sprouts on hover (pure CSS). Touch screens can't hover,
     so there it sprouts on its own shortly after load, and a tap replays it. */
  var heroTitle = document.querySelector('.hero-title');
  if (heroTitle && window.matchMedia && window.matchMedia('(hover: none)').matches) {
    window.setTimeout(function () { heroTitle.classList.add('is-grown'); }, 900);
    heroTitle.addEventListener('click', function () { heroTitle.classList.toggle('is-grown'); });
  }

  /* ---------- Contact / intake form ---------- */
  var form = document.querySelector('form[data-validate]');
  if (!form) return;

  form.noValidate = true; // we show our own accessible messages instead of browser bubbles

  var summary = form.querySelector('.error-summary');
  var summaryList = summary ? summary.querySelector('ul') : null;
  var status = document.getElementById('form-status');
  var contactEmail = form.getAttribute('data-contact-email') || '';
  var submitBtn = form.querySelector('[type="submit"]');
  var submitLabel = submitBtn ? submitBtn.textContent : '';

  // Pre-select the offer from links like contact.html?offer=review
  try {
    var offer = new URLSearchParams(window.location.search).get('offer');
    if (offer) {
      var match = form.querySelector('input[name="offer"][data-offer="' + offer.replace(/[^a-z-]/gi, '') + '"]');
      if (match) match.checked = true;
    }
  } catch (e) { /* older browsers: ignore */ }

  var validatable = Array.prototype.filter.call(
    form.querySelectorAll('input, select, textarea'),
    function (f) { return f.id && f.type !== 'radio' && f.type !== 'checkbox' && f.type !== 'hidden' && !f.closest('.honeypot'); }
  );

  function messageFor(field) {
    if (field.validity.valueMissing) return field.getAttribute('data-error-required') || 'This field is required';
    if (field.validity.typeMismatch || field.validity.patternMismatch) {
      return field.getAttribute('data-error-format') || 'Check the format of this answer';
    }
    return field.validationMessage;
  }

  function showFieldError(field, message) {
    var el = document.getElementById(field.id + '-error');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (el) el.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (el) el.textContent = '';
    }
  }

  // Once a field has been flagged, clear the message as soon as it's fixed
  validatable.forEach(function (field) {
    var recheck = function () {
      if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
        showFieldError(field, '');
      }
    };
    field.addEventListener('input', recheck);
    field.addEventListener('change', recheck);
  });

  function showStatus(type, title, message, withEmail) {
    if (!status) return;
    status.hidden = false;
    status.className = 'form-status' + (type === 'error' ? ' is-error' : '');
    status.textContent = '';

    var strong = document.createElement('strong');
    strong.textContent = title;
    var p = document.createElement('p');
    p.textContent = message;
    if (withEmail && contactEmail) {
      p.appendChild(document.createTextNode(' '));
      var a = document.createElement('a');
      a.href = 'mailto:' + contactEmail;
      a.textContent = contactEmail;
      p.appendChild(a);
      p.appendChild(document.createTextNode('.'));
    }
    status.appendChild(strong);
    status.appendChild(p);
    status.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var errors = [];
    validatable.forEach(function (field) {
      if (field.checkValidity()) {
        showFieldError(field, '');
      } else {
        var msg = messageFor(field);
        showFieldError(field, msg);
        errors.push({ field: field, message: msg });
      }
    });

    if (errors.length) {
      if (status) status.hidden = true;
      if (summary && summaryList) {
        summaryList.textContent = '';
        errors.forEach(function (item) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + item.field.id;
          a.textContent = item.message;
          a.addEventListener('click', function (e) {
            e.preventDefault();
            item.field.focus();
          });
          li.appendChild(a);
          summaryList.appendChild(li);
        });
        summary.hidden = false;
        summary.focus();
      } else {
        errors[0].field.focus();
      }
      return;
    }

    if (summary) summary.hidden = true;

    var endpoint = form.getAttribute('action') || '';
    if (!endpoint || endpoint.indexOf('YOUR_FORM_ID') !== -1) {
      showStatus('error', 'This form isn’t connected yet.',
        'Please email us directly at', true);
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    fetch(endpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Request failed');
        form.reset();
        showStatus('success', 'Thanks! Your request is on its way.',
          'We’ll get back to you within two business days with next steps.', false);
      })
      .catch(function () {
        showStatus('error', 'Sorry, something went wrong sending your request.',
          'Please try again, or email us at', true);
      })
      .then(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }
      });
  });
})();
