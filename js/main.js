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

  /* ---------- Phone layout: swipe hint under card rows ----------
     On phones, rows of cards scroll sideways (see styles.css); this little
     note tells people there's more. It's hidden on wider screens. */
  Array.prototype.forEach.call(document.querySelectorAll('main .grid, main .pricing-grid, main .steps'), function (row) {
    if (row.children.length < 2) return;
    var hint = document.createElement('p');
    hint.className = 'swipe-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Swipe for more \u2192';
    row.parentNode.insertBefore(hint, row.nextSibling);
  });

  /* ---------- Phone layout: collapsible sections ----------
     On phones, each section folds into a tappable box (title + "+") so the page
     reads like a short table of contents. Tap a box to open it. Nothing here
     changes the HTML for tablets or computers: if the screen gets wider (or this
     script doesn't run), every section is shown as normal. */
  var phone = window.matchMedia ? window.matchMedia('(max-width: 640px)') : null;
  var accItems = [];
  var accCount = 0;

  function elementChildren(el) {
    return Array.prototype.filter.call(el.children, function (c) { return c.nodeType === 1; });
  }

  // Short label shown above the title inside the box ("Step 1 · Week 1", eyebrows)
  function kickerFor(heading) {
    var prev = heading.previousElementSibling;
    while (prev) {
      if (prev.matches('.eyebrow, .timeline-meta')) return prev;
      prev = prev.previousElementSibling;
    }
    return null;
  }

  function iconFor(heading) {
    var prev = heading.previousElementSibling;
    while (prev) {
      if (prev.matches('.icon-badge')) return prev;
      prev = prev.previousElementSibling;
    }
    return null;
  }

  function addItem(opts) {
    if (!opts.heading || !opts.parts.length) return;
    accItems.push(opts);
  }

  function collectAccordionItems() {
    var main = document.getElementById('main');
    if (!main) return;

    // 1. Whole page sections with a visible title
    Array.prototype.forEach.call(main.querySelectorAll(':scope > section[aria-labelledby]'), function (section) {
      // data-fold="off": the section has its own open/close boxes already (FAQ page)
      if (section.matches('.hero, .page-header, .section-tight, .industries, [data-fold="off"]')) return;
      var heading = document.getElementById(section.getAttribute('aria-labelledby'));
      var container = section.querySelector(':scope > .container');
      if (!heading || heading.tagName !== 'H2' || !container) return;

      var children = elementChildren(container);
      var isHead = function (c) { return c.tagName === 'H2' || c.matches('.section-head'); };
      var heads = children.filter(isHead);

      if (heads.length > 1) {
        // A section with sub-sections (e.g. packages + student portfolios): one box each
        heads.forEach(function (head, i) {
          var start = children.indexOf(head);
          var end = i + 1 < heads.length ? children.indexOf(heads[i + 1]) : children.length;
          addItem({
            section: section,
            insertBefore: head,
            heading: head.tagName === 'H2' ? head : head.querySelector('h2'),
            parts: children.slice(start, end)
          });
        });
      } else {
        addItem({ section: section, insertBefore: children[0], heading: heading, parts: children });
      }
    });

    // 2. Repeated items inside a section (services, process steps, contact cards)
    Array.prototype.forEach.call(main.querySelectorAll('.service-row, .timeline-card, .contact-aside > .card'), function (root) {
      var children = elementChildren(root);
      addItem({ root: root, insertBefore: children[0], heading: root.querySelector('h2'), parts: children });
    });

    // 3. Long text split by headings (privacy policy)
    Array.prototype.forEach.call(main.querySelectorAll('.prose'), function (prose) {
      var children = elementChildren(prose);
      var heads = children.filter(function (c) { return c.tagName === 'H2'; });
      heads.forEach(function (head, i) {
        var start = children.indexOf(head);
        var end = i + 1 < heads.length ? children.indexOf(heads[i + 1]) : children.length;
        addItem({ insertBefore: head, heading: head, parts: children.slice(start, end) });
      });
    });
  }

  function setItemOpen(item, open) {
    if (!item.button) return;
    item.button.setAttribute('aria-expanded', String(open));
    item.panel.hidden = !open;
    if (item.section) {
      var sectionOpen = accItems.some(function (other) {
        return other.section === item.section && other.button && other.button.getAttribute('aria-expanded') === 'true';
      });
      item.section.classList.toggle('acc-open', sectionOpen);
    }
    if (item.root) item.root.classList.toggle('acc-open', open);
  }

  function enhanceItem(item) {
    var id = 'acc-panel-' + (++accCount);
    var kicker = kickerFor(item.heading);
    var icon = iconFor(item.heading);

    var head = document.createElement('h2');
    head.className = 'acc-head';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'acc-toggle';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);

    if (icon) {
      var iconWrap = icon.cloneNode(true);
      iconWrap.className = 'acc-icon';
      iconWrap.removeAttribute('id');
      button.appendChild(iconWrap);
    }
    var text = document.createElement('span');
    text.className = 'acc-text';
    if (kicker) {
      var small = document.createElement('span');
      small.className = 'acc-kicker';
      small.textContent = kicker.textContent;
      text.appendChild(small);
    }
    var title = document.createElement('span');
    title.className = 'acc-title';
    title.textContent = item.heading.textContent.replace(/\s+/g, ' ').trim();
    text.appendChild(title);
    button.appendChild(text);
    var sign = document.createElement('span');
    sign.className = 'acc-sign';
    sign.setAttribute('aria-hidden', 'true');
    button.appendChild(sign);
    head.appendChild(button);

    var panel = document.createElement('div');
    panel.className = 'acc-panel';
    panel.id = id;
    item.insertBefore.parentNode.insertBefore(head, item.insertBefore);
    head.parentNode.insertBefore(panel, head.nextSibling);
    item.parts.forEach(function (part) { panel.appendChild(part); });

    // The box now carries the title, so hide the originals it repeats
    item.heading.classList.add('acc-replaced');
    if (kicker) kicker.classList.add('acc-replaced');
    if (icon) icon.classList.add('acc-replaced');
    item.hidden = [item.heading, kicker, icon].filter(Boolean);

    if (item.section) item.section.classList.add('acc-section');
    if (item.root) item.root.classList.add('acc-root');

    button.addEventListener('click', function () {
      setItemOpen(item, button.getAttribute('aria-expanded') !== 'true');
    });

    item.head = head;
    item.button = button;
    item.panel = panel;
    setItemOpen(item, false);
  }

  function restoreItem(item) {
    if (!item.button) return;
    var parent = item.panel.parentNode;
    item.parts.forEach(function (part) { parent.insertBefore(part, item.panel); });
    parent.removeChild(item.panel);
    parent.removeChild(item.head);
    item.hidden.forEach(function (el) { el.classList.remove('acc-replaced'); });
    if (item.section) item.section.classList.remove('acc-section', 'acc-open');
    if (item.root) item.root.classList.remove('acc-root', 'acc-open');
    item.button = item.panel = item.head = null;
  }

  function itemFor(target) {
    for (var i = 0; i < accItems.length; i++) {
      var item = accItems[i];
      if (!item.panel) continue;
      if (item.panel.contains(target) || target.contains(item.panel) ||
          (item.root && item.root === target) || (item.section && item.section === target)) {
        return item;
      }
    }
    return null;
  }

  // Links to a spot on the page (e.g. services#accessibility) open its box first
  function openForHash(hash) {
    if (!hash || hash.length < 2 || !document.documentElement.classList.contains('acc-on')) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    if (!target) return;
    var item = itemFor(target);
    if (item) setItemOpen(item, true);
  }

  function applyPhoneLayout() {
    var on = phone && phone.matches;
    document.documentElement.classList.toggle('acc-on', !!on);
    accItems.forEach(on ? function (item) { if (!item.button) enhanceItem(item); } : restoreItem);
    if (on) openForHash(window.location.hash);
  }

  if (phone && document.querySelector && 'matches' in document.documentElement) {
    collectAccordionItems();
    if (accItems.length) {
      applyPhoneLayout();
      if (phone.addEventListener) phone.addEventListener('change', applyPhoneLayout);
      else if (phone.addListener) phone.addListener(applyPhoneLayout);

      window.addEventListener('hashchange', function () { openForHash(window.location.hash); });
      document.addEventListener('click', function (event) {
        var link = event.target.closest && event.target.closest('a[href*="#"]');
        if (link && link.pathname === window.location.pathname && link.hash) openForHash(link.hash);
      });
    }
  }

  // A link to one question (e.g. faq#q-cost) opens that question's answer
  function openQuestionForHash() {
    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    var details = target && target.closest ? target.closest('details') : null;
    if (details) details.open = true;
  }
  if (document.querySelector('details[id]')) {
    openQuestionForHash();
    window.addEventListener('hashchange', openQuestionForHash);
  }

  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var canObserve = 'IntersectionObserver' in window;

  /* ---------- Phone layout: hero slider ----------
     On phones the concept designs in the hero become slides you swipe through
     (see "Hero slider" in styles.css). This adds dots and a pause button, and
     moves to the next design every few seconds while the slider is on screen.
     It stops for good as soon as someone swipes, taps a dot, or pauses it,
     and never moves on its own for people who turn off animations. */
  (function () {
    var strip = document.querySelector('.hero-slides');
    if (!strip || !phone || !canObserve || !strip.scrollTo) return;
    var slides = Array.prototype.slice.call(strip.children);
    if (slides.length < 2) return;

    var PAUSE_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><rect x="2" y="1.5" width="2.6" height="9" rx=".6"/><rect x="7.4" y="1.5" width="2.6" height="9" rx=".6"/></svg>';
    var PLAY_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 1.6v8.8c0 .5.5.8.9.5l6.6-4.4c.4-.2.4-.8 0-1L3.9 1.1c-.4-.3-.9 0-.9.5z"/></svg>';
    var ui = null, dots = [], pauseBtn = null;
    var current = 0, playing = false, userStopped = false, inView = false, active = false;
    var autoScrollUntil = 0, frame = 0;

    function nameOf(slide) {
      var b = slide.querySelector('.hero-slide-cap b');
      return b ? b.textContent : '';
    }

    function setCurrent(i) {
      current = i;
      slides.forEach(function (slide, k) { slide.classList.toggle('is-current', k === i); });
      dots.forEach(function (dot, k) {
        if (k === i) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    function goTo(i) {
      var slide = slides[i];
      var left = slide.offsetLeft - (strip.clientWidth - slide.offsetWidth) / 2;
      autoScrollUntil = Date.now() + 900;
      strip.scrollTo({ left: left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      setCurrent(i);
    }

    // Which slide is closest to the middle of the strip
    function nearest() {
      var middle = strip.scrollLeft + strip.clientWidth / 2;
      var best = 0, bestDistance = Infinity;
      slides.forEach(function (slide, k) {
        var distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
        if (distance < bestDistance) { bestDistance = distance; best = k; }
      });
      return best;
    }

    function setPlaying(on) {
      playing = on;
      if (!ui) return;
      ui.classList.toggle('is-playing', on);
      pauseBtn.hidden = reduceMotion.matches; // nothing to pause when it never moves on its own
      var paused = userStopped || reduceMotion.matches;
      pauseBtn.innerHTML = paused ? PLAY_ICON : PAUSE_ICON;
      pauseBtn.setAttribute('aria-label', paused ? 'Play the slideshow' : 'Pause the slideshow');
    }

    function update() {
      setPlaying(active && inView && !userStopped && !reduceMotion.matches && document.visibilityState !== 'hidden');
    }

    function stop() {
      autoScrollUntil = 0;
      if (userStopped) return;
      userStopped = true;
      update();
    }

    function build() {
      ui = document.createElement('div');
      ui.className = 'hero-slider-ui';
      var dotsWrap = document.createElement('div');
      dotsWrap.className = 'hero-dots';
      slides.forEach(function (slide, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hero-dot';
        dot.setAttribute('aria-label', 'Show design ' + (i + 1) + ' of ' + slides.length + ': ' + nameOf(slide));
        dot.addEventListener('click', function () { stop(); goTo(i); });
        // The fill animation on the current dot sets the pace: when it ends, move on
        dot.addEventListener('animationend', function () {
          if (playing && i === current) goTo((current + 1) % slides.length);
        });
        dots.push(dot);
        dotsWrap.appendChild(dot);
      });
      pauseBtn = document.createElement('button');
      pauseBtn.type = 'button';
      pauseBtn.className = 'hero-pause';
      pauseBtn.addEventListener('click', function () {
        if (playing) { stop(); return; }
        userStopped = false;
        update();
      });
      ui.appendChild(dotsWrap);
      ui.appendChild(pauseBtn);
      strip.parentNode.insertBefore(ui, strip.nextSibling);

      // Someone swiping, scrolling or tabbing into the slides takes over from autoplay
      ['pointerdown', 'wheel', 'keydown', 'focusin'].forEach(function (type) {
        strip.addEventListener(type, stop, { passive: true });
      });
      strip.addEventListener('scroll', function () {
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          if (Date.now() < autoScrollUntil) return;
          var i = nearest();
          if (i !== current) setCurrent(i);
        });
      }, { passive: true });

      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0.6 }).observe(strip);
      document.addEventListener('visibilitychange', update);
      if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', update);
    }

    function applySlider() {
      active = phone.matches;
      if (active && !ui) build();
      if (active) {
        strip.setAttribute('role', 'region');
        strip.setAttribute('aria-roledescription', 'carousel');
        strip.setAttribute('aria-label', 'Concept designs');
        strip.tabIndex = 0;
        slides.forEach(function (slide, i) {
          slide.setAttribute('role', 'group');
          slide.setAttribute('aria-roledescription', 'slide');
          slide.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
        });
        strip.classList.add('is-ready');
        setCurrent(nearest());
      } else {
        ['role', 'aria-roledescription', 'aria-label', 'tabindex'].forEach(function (name) { strip.removeAttribute(name); });
        slides.forEach(function (slide) {
          ['role', 'aria-roledescription', 'aria-label'].forEach(function (name) { slide.removeAttribute(name); });
        });
        strip.classList.remove('is-ready');
      }
      update();
    }

    applySlider();
    if (phone.addEventListener) phone.addEventListener('change', applySlider);
    else if (phone.addListener) phone.addListener(applySlider);
  })();

  /* ---------- Phone layout: fade in on scroll ----------
     The boxes, call-to-action band and footer columns below the first screen
     fade up as they scroll into view. Phones only, and skipped for people who
     turn off animations. Anything already on screen is left alone. */
  (function () {
    if (!phone || !phone.matches || reduceMotion.matches || !canObserve) return;
    var targets = document.querySelectorAll('.industries li, .acc-head, .acc-root, .cta-band, .footer-grid > *');
    var observer = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        // Boxes that arrive together come in one after another
        entry.target.style.transitionDelay = (shown++ * 70) + 'ms';
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    Array.prototype.forEach.call(targets, function (el) {
      if (el.closest('.acc-root') && el.classList.contains('acc-head')) return; // its box fades in already
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal');
      observer.observe(el);
    });

    // Back on a wider screen, show everything at once
    var undo = function () {
      if (phone.matches) return;
      Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
        el.classList.remove('reveal', 'is-in');
        el.style.transitionDelay = '';
        observer.unobserve(el);
      });
    };
    if (phone.addEventListener) phone.addEventListener('change', undo);
    else if (phone.addListener) phone.addListener(undo);
  })();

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
