/* Correlation — the page: modes, settings, Explore, and starting the lesson
 * (CED Science Practices 3.C: scatterplots and the correlation coefficient; 2.C: directionality and third variables)
 *
 * Files: data.js (the made-up data, r and the line of best fit); stage.js (the three looks, the canvas they are drawn on, the gym,
 * how students walk and dots travel); pictures.js (the pictures, which the lesson and Explore both draw with, and dragging dots);
 * shared/lesson-player.js and lesson-player.css (the lesson player every lesson shares); lesson.js (the slides' words and the
 * scenes); narration.js and assets/narration/ (the recorded lines: generated, never edited by hand); this file. Namespaces:
 * APPSYCH_CORR (everything here), APPSYCH_LESSON (the player).
 * Where to change what: a slide's words or what the stage does on it, lesson.js; how any slide
 * plays (controls, timing, Your turn, saving), lesson-player.js; how a picture is drawn or laid
 * out, or what an axis says, pictures.js; a look's color, style.css; how a dot, a student or a label is drawn or moves,
 * stage.js; Explore's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=explore     open in Explore (default: the Lesson, which isn't written)
 *   ?chapter=N        start the lesson at chapter N (1 to 5). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; window.__corr for scripted checks
 *                     (__corr.player.advance(ms) steps the lesson's clock by hand,
 *                     __corr.explore.advance(ms) Explore's)
 *   ?dev&look=clean|board|paper    open in a look without saving it
 *   ?seed=N           Explore's New dots repeat exactly
 *
 * Until a look is chosen in the settings, the page's light mode shows Clean and its dark mode Blackboard.
 * Saved on the device (APPSYCH_UI.store): correlation.look (once chosen), correlation.pace (comfort settings, not in the
 * address) and correlation.progress (the lesson: lesson-player.js). Explore isn't saved.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, W = window.APPSYCH_CORR;
  const $ = id => document.getElementById(id);
  const each = (sel, fn) => Array.prototype.forEach.call(document.querySelectorAll(sel), fn);
  const params = new URLSearchParams(location.search);
  const DEV = params.has('dev');
  function setParam(key, value) {
    try {
      const u = new URL(location.href);
      if (value == null) u.searchParams.delete(key); else u.searchParams.set(key, value);
      history.replaceState(null, '', u.pathname + u.search.replace(/=(?=&|$)/g, '') + u.hash);
    } catch (e) { /* file:// may refuse */ }
  }
  const LOOKS = W.looks(), isLook = id => LOOKS.some(l => l.id === id);
  const themeLook = () => UI.theme.get() === 'dark' ? 'board' : 'clean';
  // The look the student chose (or a test's), which light and dark mode don't change; null until then
  let chosen = [DEV && params.get('look'), UI.store.get('correlation.look', null)].filter(isLook)[0] || null;
  let look = chosen || themeLook();
  // The most height a wide stage may take, so the picture and its legend fit the window
  const maxHeight = () => window.innerHeight - 236;
  const reduced = () => UI.motion.reduced();

  /* ---------- The lesson ---------- */
  const lesson = W.createLesson({ wrap: $('lWrap'), view: $('lView'), canvas: $('lStage'), legend: $('lLegend') }, { look: look, maxHeight: maxHeight });
  const A = W.narration;
  const player = window.APPSYCH_LESSON.create({
    key: 'correlation.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: A ? { base: 'assets/narration/', lines: A.lines, turns: A.turns || {}, more: A.more || {}, intros: A.intros || {}, dones: A.dones || {}, questions: A.questions || {}, feedback: A.feedback || {}, openers: A.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.explore = () => setMode('explore');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.wake = () => player.wake();

  /* ---------- Explore ---------- */
  // Its own stage and its own 24 dots, drawn with the lesson's pictures (pictures.js), on its own clock. The slider sends the dots
  // to a set with that r (data.js, family); dragging a dot changes r, and the slider follows.
  const ES = W.createStage({ canvas: $('eStage'), wrap: $('eWrap'), layouts: W.LAYOUTS, court: W.court, narrowBelow: 560, maxHeight: maxHeight });
  const rnd = params.has('seed') ? W.rng(+params.get('seed') || 0) : Math.random;
  const ex = { r: .6, rest: null, dots: W.swarm(24), fit: 1, band: 0, goal: { fit: 1, band: 0 }, pick: -1, dirty: true };
  ex.dots.put(W.family(ex.r));
  const rNow = () => W.stats(ex.dots.base()).r;
  function drawEx() {
    ES.draw(function (c, K) { W.drawPlot(c, K, { side: 1, xL: 1, yL: 1, x: 'v1', y: 'v2', xA: 1, yA: 1, fit: ex.fit, band: ex.band, rd: 1, rule: 1, mark: 1, one: -1, pick: ex.pick }, ex.dots); }, 0);
    ex.dirty = false;
  }
  function readEx() { const r = rNow(); $('eDir').textContent = W.direction(r); $('eStr').textContent = W.strength(r); }
  function send() { const p = W.family(ex.r, ex.rest); if (reduced()) { ex.dots.put(p); ex.dots.fadeIn(); } else ex.dots.to(p, { spread: 120 }); kick(); }
  const spokenR = r => 'r is ' + W.signed(r).replace('−', 'negative ').replace('+', 'positive ');
  function tickEx(dt) {
    let moving = false;
    ['fit', 'band'].forEach(function (k) { const d = ex.goal[k] - ex[k]; if (d) { ex[k] = reduced() || Math.abs(d) < dt / 300 ? ex.goal[k] : ex[k] + Math.sign(d) * dt / 300; moving = true; } });
    if (ex.dots.moving()) { const b = W.plotBox(ES.geom(), 1); ex.dots.tick(dt, b.x1 - b.x0, b.y1 - b.y0); readEx(); moving = true; }
    if (moving || ex.dirty) drawEx();
    return moving;
  }
  const sayR = r => $('eR').setAttribute('aria-valuetext', W.signed(r).replace('−', 'negative ').replace('+', 'positive '));
  $('eR').addEventListener('input', function () { ex.r = +$('eR').value / 100; sayR(ex.r); send(); });
  $('eFit').addEventListener('change', function () { ex.goal.fit = this.checked ? 1 : 0; legendEx(); kick(); });
  $('eBand').addEventListener('change', function () { ex.goal.band = this.checked ? 1 : 0; legendEx(); kick(); });
  $('eNew').addEventListener('click', function () { ex.rest = W.leftovers(rnd); send(); $('eSay').textContent = 'New dots.'; });
  function legendEx() { each('#eLegend [data-lg]', function (el) { const k = el.getAttribute('data-lg'); el.hidden = k !== 'one' && !ex.goal[k]; }); }
  const drag = W.dragger($('eStage'), { stage: ES, swarm: () => ex.dots, side: () => 1, grab: function () {},
    change: function (done) {
      ex.pick = drag.pick(); const r = rNow(); readEx(); ex.r = Math.round(r * 100) / 100; $('eR').value = Math.round(r * 100); sayR(r);
      if (done) $('eSay').textContent = spokenR(r) + ', ' + W.direction(r) + ', ' + W.strength(r) + '.';
      ex.dirty = true; if (raf) return; if (mode === 'explore') drawEx();
    } });
  // Explore's own frame loop: runs while Explore is showing, nothing covers the page and something moves
  let raf = 0, last = 0, covered = UI.pause.active(), mode = 'lesson';
  drag.on(true); $('eStage').setAttribute('aria-describedby', 'eHint');
  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    if (mode !== 'explore' || covered) return;
    if (tickEx(dt)) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && mode === 'explore' && !covered) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  UI.pause.onChange(function (on) { covered = on; kick(); });

  /* ---------- The legends' swatches: each a small piece of the picture, in the chosen look ---------- */
  function paintChips() {
    each('[data-chip]', function (el) {
      let cv = el.firstChild;
      if (!cv) { cv = document.createElement('canvas'); cv.width = 72; cv.height = 48; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv); }
      W.chip(cv, el.getAttribute('data-chip'), ES.look());
    });
  }

  /* ---------- Settings: the look and the lesson's pace (comfort settings: saved, not in the address) ---------- */
  $('lookList').innerHTML = LOOKS.map(l => '<button type="button" class="look-btn state-layer" data-look="' + l.id + '" aria-pressed="false"><span class="look-swatch" data-swatch="' + l.id + '"></span>' + l.name + '</button>').join('');
  each('[data-swatch]', function (el) {
    const v = k => 'var(--co-' + el.getAttribute('data-swatch') + '-' + k + ')';
    el.style.background = 'linear-gradient(90deg, ' + v('paper') + ' 0 34%, ' + v('dot') + ' 34% 58%, ' + v('fit') + ' 58% 76%, ' + v('band') + ' 76% 88%, ' + v('paper') + ' 88%)';
  });
  function setLook(id) {
    look = id;
    lesson.setLook(id); ES.setLook(id); paintChips();
    each('[data-look]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-look') === id)));
    if (mode === 'explore') drawEx(); else ex.dirty = true;
  }
  $('lookList').addEventListener('click', function (e) {
    const b = e.target.closest('[data-look]');
    if (!b) return;
    chosen = b.getAttribute('data-look');
    setLook(chosen);
    UI.store.set('correlation.look', chosen);
  });
  UI.theme.onChange(function () { if (!chosen && themeLook() !== look) setLook(themeLook()); });
  function setPace(x) {
    player.setPace(x);
    each('[data-pace]', b => b.setAttribute('aria-pressed', String(+b.getAttribute('data-pace') === x)));
  }
  $('paceSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pace]');
    if (!b) return;
    setPace(+b.getAttribute('data-pace'));
    UI.store.set('correlation.pace', +b.getAttribute('data-pace'));
  });

  /* ---------- Modes ---------- */
  // The switch and the address change at once; the view itself fades through (its change always
  // shows the latest choice, since a second click may come before it runs)
  let want = 'lesson';
  function setMode(m, write) {
    want = m === 'explore' ? 'explore' : 'lesson';
    $('modeLesson').setAttribute('aria-pressed', String(want === 'lesson'));
    $('modeExplore').setAttribute('aria-pressed', String(want === 'explore'));
    if (write !== false) setParam('mode', want === 'explore' ? 'explore' : null);
    if (write === false) showMode(); else if (want !== mode) UI.motion.through(document.querySelector('main'), showMode);
  }
  function showMode() {
    mode = want;
    $('lessonView').hidden = mode !== 'lesson'; $('exploreView').hidden = mode !== 'explore';
    if (mode === 'explore') { ES.fit(); drawEx(); kick(); } else lesson.resize();
    player.setActive(mode === 'lesson');
  }
  $('modeLesson').addEventListener('click', () => setMode('lesson'));
  $('modeExplore').addEventListener('click', () => setMode('explore'));

  /* ---------- Resizing and fonts ---------- */
  // Watch widths only and redraw one frame later: redrawing inside a ResizeObserver callback
  // changes the height and the browser reports a loop
  function watch(el, fn) {
    if (!window.ResizeObserver) return;
    let lastW = 0, f = 0;
    new ResizeObserver(function (entries) {
      const w = Math.round(entries[0].contentRect.width);
      if (!w || w === lastW) return;
      lastW = w;
      cancelAnimationFrame(f);
      f = requestAnimationFrame(fn);
    }).observe(el);
  }
  const refit = function () { if (mode === 'lesson') lesson.resize(); else { ES.fit(); drawEx(); } };
  watch($('lWrap'), function () { if (mode === 'lesson') lesson.resize(); });
  watch($('eWrap'), function () { if (mode === 'explore') { ES.fit(); drawEx(); } });
  let lastH = window.innerHeight;
  window.addEventListener('resize', function () { if (window.innerHeight !== lastH) { lastH = window.innerHeight; refit(); } });   // the window's height limits a wide stage
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lesson.redraw(); if (mode === 'explore') drawEx(); });

  /* ---------- Start ---------- */
  setLook(look);
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('correlation.pace', 1)) >= 0 ? UI.store.get('correlation.pace', 1) : 1);
  legendEx(); sayR(ex.r); readEx();
  setMode(params.get('mode') === 'explore' ? 'explore' : 'lesson', false);
  if (DEV) window.__corr = { player: player, lesson: lesson, explore: { state: ex, stage: ES, r: rNow, advance: function (ms) { for (let t = 0; t < ms; t += 50) tickEx(Math.min(50, ms - t)); } } };
})();
