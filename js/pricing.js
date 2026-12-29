/* Pricing page: the Tier 2 demo.
   Press play and a short film runs, then the made-up homepage opens. Each press of the
   button after that moves to the next section, with its own transition.
   Without JavaScript the finished homepage is shown instead. */
(function () {
  'use strict';

  var demo = document.querySelector('[data-demo]');
  if (!demo) return;

  var film = demo.querySelector('.demo-film');
  var play = demo.querySelector('[data-play]');
  var next = demo.querySelector('[data-next]');
  var caption = demo.querySelector('[data-caption]');
  var count = demo.querySelector('[data-count]');
  var basket = demo.querySelector('[data-apples]');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timer = 0;

  var SCENES = {
    poster: { say: 'A cinematic intro plays first, then the homepage opens.' },
    intro: { say: 'The intro sets the mood and shows what the business is about.', button: 'Skip intro', next: 'home' },
    home: { say: 'Then the homepage opens, right where the film ends.', button: 'Next section', next: 'pick' },
    pick: { say: 'Every section has its own transition, and something to do.', button: 'Next section', next: 'visit' },
    visit: { say: 'The last section leads to the next step: visit, call, or book.', button: 'Watch again', next: 'intro' }
  };

  /* Apples to pick: [left, top] inside the branch area */
  var APPLES = [[13, 30], [31, 52], [49, 38], [67, 56], [85, 32]];

  function hangApples() {
    basket.textContent = '';
    count.textContent = 'Pick an apple.';
    var picked = 0;
    APPLES.forEach(function (spot, i) {
      var stem = document.createElement('span');
      stem.className = 'br-stem';
      stem.style.setProperty('--x', spot[0] + '%');
      stem.style.setProperty('--y', spot[1] + '%');
      basket.appendChild(stem);

      var apple = document.createElement('button');
      apple.type = 'button';
      apple.className = 'demo-apple';
      apple.setAttribute('aria-label', 'Pick apple ' + (i + 1));
      apple.style.setProperty('--x', spot[0] + '%');
      apple.style.setProperty('--y', spot[1] + '%');
      apple.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><use href="#logo"/></svg>';
      apple.addEventListener('click', function () {
        if (apple.classList.contains('is-picked')) return;
        apple.classList.add('is-picked');
        apple.tabIndex = -1;
        apple.setAttribute('aria-hidden', 'true');
        picked += 1;
        count.textContent = picked === APPLES.length ? 'You picked them all.' : picked + ' picked.';
        var left = basket.querySelector('.demo-apple:not(.is-picked)');
        (left || next).focus({ preventScroll: true });
      });
      basket.appendChild(apple);
    });
  }

  function show(name) {
    window.clearTimeout(timer);
    var scene = SCENES[name];
    demo.setAttribute('data-scene', name);
    caption.textContent = scene.say;
    play.hidden = name !== 'poster';
    next.hidden = name === 'poster';
    if (scene.button) next.textContent = scene.button;

    // Only the section on screen can be reached with the keyboard or a screen reader
    Array.prototype.forEach.call(demo.querySelectorAll('[data-part]'), function (part) {
      part.inert = part.getAttribute('data-part') !== name;
    });

    if (name === 'pick') hangApples();
    if (name === 'intro') startFilm();
    else film.pause();
  }

  function startFilm() {
    // People who turn motion off get the still picture and move on when they're ready
    if (calm.matches) return;
    film.currentTime = 0;
    var started = film.play();
    if (started && started.catch) started.catch(function () { /* the picture stays up; the timer moves on */ });
    timer = window.setTimeout(function () { openHome(); }, 9000);
  }

  function openHome() { if (demo.getAttribute('data-scene') === 'intro') show('home'); }

  film.addEventListener('ended', openHome);
  play.addEventListener('click', function () { show('intro'); next.focus({ preventScroll: true }); });
  next.addEventListener('click', function () { show(SCENES[demo.getAttribute('data-scene')].next); });

  show('poster');
})();
