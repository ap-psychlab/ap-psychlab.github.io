/* Skewed Distributions — the page: modes, settings, Explore, and starting the lesson
 * (CED 0.5: positively and negatively skewed and bimodal distributions; mean, median and mode)
 *
 * Files: stage.js (the palettes and the dot histogram both modes draw with), shared/lesson-player.js
 * and lesson-player.css (the lesson player every lesson shares: a change there changes them
 * all), lesson.js (the slides' words and the stage scenes), narration.js and
 * assets/narration/ (the recorded lines: generated, never edited by hand), this file. They share one namespace,
 * APPSYCH_SKEW, plus the player's APPSYCH_LESSON. Where to change what: a slide's words or what the stage does on it,
 * lesson.js; how any slide plays (controls, timing, Your turn, saving), lesson-player.js; how the dots, bars and the three
 * measures look, stage.js; Explore's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=explore     open in Explore (default: the Lesson, which isn't written)
 *   ?chapter=N        start the lesson at chapter N (1 to 5). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; window.__skew for scripted checks
 *                     (__skew.player.advance(ms) steps the lesson's clock by hand)
 *   ?seed=N           other made-up data and arrival order (the lesson's is seed 3 without it,
 *                     so every student sees the same pictures; Explore's Random uses it too)
 *
 * Saved on the device (APPSYCH_UI.store): skewed-distributions.palette, .pace (comfort settings,
 * not in the address) and .progress (the lesson: lesson-player.js, with the student's reaction time).
 * Explore's dots aren't saved, and a "Start from" shape replaces them without asking.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, SK = window.APPSYCH_SKEW;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const DEV = params.has('dev');
  const seedP = params.get('seed'), seed = seedP !== null && seedP !== '' && !isNaN(+seedP) ? +seedP : null;
  const rand = seed === null ? Math.random : SK.mulberry32(seed * 97 + 13);
  function setParam(key, value) {
    try {
      const u = new URL(location.href);
      if (value == null) u.searchParams.delete(key); else u.searchParams.set(key, value);
      history.replaceState(null, '', u.pathname + u.search.replace(/=(?=&|$)/g, '') + u.hash);
    } catch (e) { /* file:// may refuse */ }
  }

  /* ---------- The lesson ---------- */
  const lesson = SK.createLesson({ wrap: $('lWrap'), view: $('lView'), canvas: $('lStage'), trio: $('lTrio'), legend: $('lLegend') }, { seed: seed });
  const N = SK.narration;
  const player = window.APPSYCH_LESSON.create({
    key: 'skewed-distributions.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: N ? { base: 'assets/narration/', lines: N.lines, turns: N.turns || {}, more: N.more || {}, intros: N.intros || {}, dones: N.dones || {}, questions: N.questions || {}, feedback: N.feedback || {}, openers: N.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.explore = () => setMode('explore');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.save = () => player.save();
  lesson.hooks.wake = () => player.wake();

  /* ---------- Explore ---------- */
  // Every score sits on its bar's value (a multiple of 5: snap), and the mean and median show as whole numbers
  const num1 = v => Number.isInteger(v) ? String(v) : (Math.round(v * 10) / 10).toFixed(1);
  const whole = v => String(Math.round(v));
  const BASE = { title: 'Your distribution', count: 'scores', lo: 0, hi: 100, b0: -2.5, bw: 5, snap: 5, room: 0.8, pMax: 26, build: 'rain', rainMs: 700, fmt: whole,
    measures: ['mode', 'median', 'mean'], axis: 'Score', draggable: true, handles: true, canDelete: true };
  const POS = [10, 10, 15, 15, 15, 20, 20, 20, 20, 25, 25, 30, 30, 35, 40, 50, 60, 80];
  const PRESETS = {
    normal: () => [25, 35, 40, 40, 45, 45, 45, 50, 50, 50, 50, 55, 55, 55, 60, 60, 65, 75],
    positive: () => POS.slice(),
    negative: () => POS.map(x => 100 - x).reverse(),
    bimodal: () => [15, 20, 20, 25, 25, 25, 30, 30, 35, 65, 70, 70, 75, 75, 75, 80, 80, 85],
    random: () => Array.from({ length: 18 }, () => 5 * Math.round(1 + rand() * 18)).sort((a, b) => a - b)
  };
  const ex = SK.createStage({ wrap: $('eWrap'), canvas: $('eStage'), rand: rand, announce: t => UI.announce(t) });
  function shapeText(m) {
    if (!m || m.N < 5) return 'Add more dots to see the shape.';
    if (m.modes.length === 2 && Math.abs(m.modes[0] - m.modes[1]) >= 4) return 'Two peaks: bimodal. Example: arrival times at a cafeteria with two lunch periods.';
    if (m.skew > 0.35 && m.mean > m.med) return 'Positive skew: the tail is on the right, and the mean is above the median. Example: reaction times.';
    if (m.skew < -0.35 && m.mean < m.med) return 'Negative skew: the tail is on the left, and the mean is below the median. Example: scores on an easy test.';
    return 'About symmetric: the mean and the median are close together. Example: IQ scores.';
  }
  let statKey = '';
  function updateStats(m) {
    m = m || ex.measures();
    const mode = !m || !m.modes.length ? '–' : m.modes.length > 3 ? 'None' : m.modes.map(k => whole(BASE.b0 + (k + 0.5) * BASE.bw)).join(', ');
    const vals = m ? [whole(m.mean), whole(m.med), mode, num1(m.sd)] : ['–', '–', '–', '–'];
    const key = vals.join('|');
    if (key === statKey) return;
    statKey = key;
    ['sMean', 'sMedian', 'sMode', 'sSD'].forEach((id, i) => { $(id).textContent = vals[i]; });
    $('shape').textContent = shapeText(m);
  }
  ex.onChange = updateStats;
  function preset(name) {
    ex.set(Object.assign({}, BASE, { values: PRESETS[name]() }));
    ['mode', 'median', 'mean'].forEach(k => ex.reveal(k, true, true));
    ex.curve($('optCurve').checked, true);
    statKey = ''; updateStats(); kick();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), b => b.addEventListener('click', function () {
    preset(b.getAttribute('data-preset'));
    UI.announce('Started from ' + b.textContent + '.');
  }));
  $('addBtn').addEventListener('click', function () { ex.addPoint(5 * Math.round(1 + rand() * 18)); kick(); });
  $('optCurve').addEventListener('change', function () { ex.curve($('optCurve').checked); legendUI(); kick(); });
  [['optMode', 'mode'], ['optLine', 'line'], ['optSplit', 'split'], ['optMean', 'mean'], ['optTrails', 'trails']].forEach(function (p) {
    $(p[0]).addEventListener('change', function () { ex.show[p[1]] = $(p[0]).checked; legendUI(); ex.touch(); kick(); });
  });
  $('colorBy').addEventListener('click', function (e) {
    const b = e.target.closest('[data-colorby]');
    if (!b) return;
    ex.colorBy = b.getAttribute('data-colorby'); legendUI(); ex.touch(); kick();
  });
  function legendUI() {
    const sd = ex.colorBy === 'sd';
    $('eLgColor').textContent = sd ? 'Color: distance from the mean' : 'Color: bar height';
    $('eRampLo').textContent = sd ? '3 or more SD' : 'short'; $('eRampHi').textContent = sd ? 'at the mean' : 'tall';
    Array.prototype.forEach.call(document.querySelectorAll('[data-colorby]'), b => b.setAttribute('aria-pressed', String(b.getAttribute('data-colorby') === ex.colorBy)));
    $('eLgCurve').hidden = !$('optCurve').checked; $('eLgMode').hidden = !ex.show.mode; $('eLgMedian').hidden = !ex.show.line && !ex.show.split; $('eLgMean').hidden = !ex.show.mean;
  }
  // Explore's own frame loop: runs while Explore is showing and nothing covers the page
  let raf = 0, last = 0, covered = UI.pause.active(), mode = 'lesson';
  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    if (mode !== 'explore' || covered) return;
    ex.tick(dt);
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && mode === 'explore' && !covered) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  UI.pause.onChange(function (on) { covered = on; kick(); });

  /* ---------- Settings: colors and lesson pace (comfort settings: saved, not in the address) ---------- */
  function paint() {
    const ramp = SK.palette.rampCss(), sides = SK.sides();
    Array.prototype.forEach.call(document.querySelectorAll('.ramp i'), function (el) { el.style.background = ramp; });
    Array.prototype.forEach.call(document.querySelectorAll('.lg-dot'), function (el) { el.style.fill = SK.ramp(0.7); });
    Array.prototype.forEach.call(document.querySelectorAll('.lg-curve'), function (el) { el.style.stroke = SK.ramp(0.85); });
    Array.prototype.forEach.call(document.querySelectorAll('.lg-left'), function (el) { el.style.fill = sides[0]; });
    Array.prototype.forEach.call(document.querySelectorAll('.lg-right'), function (el) { el.style.fill = sides[1]; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-pal]'), b => b.setAttribute('aria-pressed', String(b.getAttribute('data-pal') === SK.palette.key)));
  }
  $('palList').innerHTML = SK.palette.list.map(p => '<button type="button" class="pal" data-pal="' + p.key + '" aria-pressed="false"><span class="pal-bar" style="background:' + SK.palette.css(p.key) + '"></span>' + p.label + '</button>').join('');
  $('palList').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pal]');
    if (!b) return;
    SK.palette.set(b.getAttribute('data-pal'));
    UI.store.set('skewed-distributions.palette', SK.palette.key);
  });
  SK.palette.onChange(function () { paint(); lesson.recolor(); ex.recolor(); });
  function setPace(x) {
    player.setPace(x);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pace]'), b => b.setAttribute('aria-pressed', String(+b.getAttribute('data-pace') === x)));
  }
  $('paceSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pace]');
    if (!b) return;
    setPace(+b.getAttribute('data-pace'));
    UI.store.set('skewed-distributions.pace', +b.getAttribute('data-pace'));
  });

  /* ---------- Modes ---------- */
  // The switch and the address change at once; the view itself fades through (its change always
  // shows the latest choice, since a second click may come before it runs)
  let want = 'lesson', explored = false;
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
    if (mode === 'explore') { ex.resize(); if (!explored) { explored = true; preset('normal'); } kick(); } else lesson.resize();
    player.setActive(mode === 'lesson');
  }
  $('modeLesson').addEventListener('click', () => setMode('lesson'));
  $('modeExplore').addEventListener('click', () => setMode('explore'));

  /* ---------- Resizing, light and dark, fonts ---------- */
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
  watch($('lWrap'), function () { if (mode === 'lesson') lesson.resize(); });
  watch($('eWrap'), function () { if (mode === 'explore') ex.resize(); });
  UI.theme.onChange(function () { lesson.recolor(); ex.recolor(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lesson.recolor(); ex.recolor(); });

  /* ---------- Start ---------- */
  SK.palette.set(UI.store.get('skewed-distributions.palette', 'ultra'));
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('skewed-distributions.pace', 1)) >= 0 ? UI.store.get('skewed-distributions.pace', 1) : 1);
  legendUI(); paint();
  setMode(params.get('mode') === 'explore' ? 'explore' : 'lesson', false);
  if (DEV) window.__skew = { player: player, lesson: lesson, explore: ex };
})();
