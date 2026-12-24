/* Normal Distributions — the page: modes, settings, the Sandbox, and starting the lesson
 * (CED 0.5: the normal curve, mean, median and mode, standard deviation, regression toward the mean)
 *
 * Files: board.js (palettes and the Galton board), charts.js (SVG charts), shared/lesson-player.js
 * and lesson-player.css (the lesson player every lesson shares: a change there changes them
 * all), lesson.js (the
 * slides' words and the stage scenes), narration.js and assets/narration/ (the recorded lines: generated, never edited by
 * hand), this file. They share one namespace, APPSYCH_ND, plus the player's APPSYCH_LESSON. Where to change what: a slide's
 * words or what the stage does on it, lesson.js; how any slide plays (controls, timing, Your turn, saving),
 * lesson-player.js; how the board or a chart looks, board.js or charts.js; the Sandbox's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=sandbox     open in the Sandbox (default: the Lesson, which isn't written)
 *   ?rows=N           the Sandbox's rows of pegs, 2 to 15 (default 10)
 *   ?chapter=N        start the lesson at chapter N (1 to 5). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; Sandbox: Tilt,
 *                     "Drop 10,000 instantly", "Show segment counts"; window.__nd for scripted checks
 *                     (__nd.player.advance(ms) steps the lesson's clock by hand)
 *   ?seed=N           repeatable bounces
 *   ?tilt=N           Sandbox: percent of bounces that go right, 10 to 90 (with ?dev)
 *
 * Saved on the device (APPSYCH_UI.store): normal-distributions.palette, .pace (comfort settings,
 * not in the address) and .progress (the lesson: lesson-player.js). The Sandbox's beads aren't saved, and clearing it
 * doesn't ask.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, ND = window.APPSYCH_ND;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const DEV = params.has('dev');
  const seed = params.get('seed');
  const rand = seed !== null && seed !== '' && !isNaN(+seed) ? ND.mulberry32(+seed) : Math.random;
  const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const clamp = ND.clamp, fmt = v => v.toLocaleString('en-US');
  const MIN_ROWS = 2, MAX_ROWS = 15;
  function setParam(key, value) {
    try {
      const u = new URL(location.href);
      if (value == null) u.searchParams.delete(key); else u.searchParams.set(key, value);
      history.replaceState(null, '', u.pathname + u.search.replace(/=(?=&|$)/g, '') + u.hash);
    } catch (e) { /* file:// may refuse */ }
  }

  /* ---------- The lesson ---------- */
  const lesson = ND.createLesson({ wrap: $('lWrap'), canvas: $('lBoard'), hist: $('lHist'), chart: $('lChart'), extra: $('lExtra'), sketch: $('lSketch'), legend: $('lLegend') }, { rand: rand });
  const player = window.APPSYCH_LESSON.create({
    key: 'normal-distributions.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: ND.narration ? { base: 'assets/narration/', lines: ND.narration.lines, turns: ND.narration.turns || {}, more: ND.narration.more || {}, intros: ND.narration.intros || {}, dones: ND.narration.dones || {}, questions: ND.narration.questions || {}, feedback: ND.narration.feedback || {}, openers: ND.narration.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.sandbox = () => setMode('sandbox');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.save = () => player.save();

  /* ---------- The Sandbox ---------- */
  let n = clamp(parseInt(params.get('rows'), 10) || 10, MIN_ROWS, MAX_ROWS);
  let pRight = DEV ? clamp((parseFloat(params.get('tilt')) || 50) / 100, 0.1, 0.9) : 0.5;
  const sb = ND.createBoard({ canvas: $('sBoard'), hist: $('sHist'), wrap: $('sWrap'), tip: $('tip'), rand: rand, rows: n,
    view: { center: true, anim: !reduced.matches }, onChange: updateStats, onIdle: announce });
  sb.setTilt(pRight);
  const num = v => Number.isInteger(v) ? String(v) : v.toFixed(2);
  const compact = v => v >= 10000 ? Math.round(v / 1000) + 'k' : v >= 1000 ? (v / 1000).toFixed(1).replace('.0', '') + 'k' : String(v);
  function updateStats() {
    const st = sb.state(), cs = sb.stats();
    $('nBeads').textContent = fmt(st.total);
    if (!cs) { ['sMean', 'sMedian', 'sMode', 'sSD'].forEach(id => { $(id).textContent = '–'; }); $('skewLine').textContent = ''; }
    else {
      $('sMean').textContent = cs.mean.toFixed(2);
      $('sMedian').textContent = num(cs.med);
      $('sMode').textContent = cs.modes.length > 3 ? cs.modes.length + ' tied' : cs.modes.join(', ');
      $('sSD').textContent = cs.sd.toFixed(2);
      // Skewness: about ±0.2 or less reads as roughly symmetric
      const sk = cs.skew, word = st.total < 30 ? 'too few beads to judge' : Math.abs(sk) < 0.2 ? 'about symmetric' : sk < 0 ? 'negative skew (tail on the left)' : 'positive skew (tail on the right)';
      $('skewLine').textContent = 'Skewness: ' + (sk >= 0 ? '' : '−') + Math.abs(sk).toFixed(2) + ', ' + word + '.';
    }
    $('expected').textContent = 'Expected with ' + n + ' rows' + (pRight === 0.5 ? '' : ' and ' + Math.round(pRight * 100) + '% right') + ': mean ' + num(Math.round(sb.expMean() * 100) / 100) + ', standard deviation ' + sb.expSD().toFixed(2) + '.';
    $('rampHi').textContent = compact(Math.max(1, st.dropCount));
    $('lgPaths').style.visibility = sb.view.paths && st.dropCount ? 'visible' : 'hidden';
    $('lgLatest').style.visibility = sb.view.latest && st.latest ? 'visible' : 'hidden';
    $('lgCurve').hidden = !sb.view.curve;
    $('lgCurveText').textContent = pRight === 0.5 ? 'Expected (normal curve)' : 'Normal curve with the same mean and SD';
    $('lgCenter').hidden = !sb.view.center || !st.total;
    if (DEV) $('devInfo').textContent = 'seed: ' + (seed === null ? 'none' : seed) + ' · in flight ' + st.inFlight + ' · queued ' + st.queued;
  }
  function announce() {
    const st = sb.state();
    UI.announce(fmt(st.total) + ' beads so far. Counts by bin: ' + st.bins.map((c, k) => k + ': ' + c).join(', ') + '.');
  }
  // The Sandbox's own frame loop: runs only while beads are falling and nothing covers the page
  let raf = 0, last = 0, covered = UI.pause.active(), mode = 'lesson';
  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    if (mode !== 'sandbox' || covered) return;
    if (sb.tick(dt)) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && mode === 'sandbox' && !covered) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  UI.pause.onChange(function (on) { covered = on; kick(); });
  function redrawSandbox() { sb.redraw(); updateStats(); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-drop]'), b => b.addEventListener('click', function () { sb.drop(+b.getAttribute('data-drop')); kick(); }));
  $('resetBtn').addEventListener('click', function () { sb.clear(); redrawSandbox(); UI.announce('Board cleared.'); });
  const rowsIn = $('rows'), tiltIn = $('tilt');
  rowsIn.value = n;
  function rowsLabel() { $('rowsOut').textContent = n + ' rows · ' + n * (n + 1) / 2 + ' pegs · ' + (n + 1) + ' bins'; }
  rowsIn.addEventListener('input', function () {
    n = +rowsIn.value; rowsLabel(); sb.setRows(n); redrawSandbox();
    setParam('rows', n === 10 ? null : n);
  });
  function tiltUI() {
    const pct = Math.round(pRight * 100);
    $('tiltOut').textContent = pct === 50 ? 'Level (50/50)' : pct > 50 ? 'Right: ' + pct + '% of bounces' : 'Left: ' + (100 - pct) + '% of bounces';
    $('boardHint').textContent = (pct === 50 ? 'At every peg a bead goes left or right, 50/50.' : 'At every peg a bead goes right ' + pct + '% of the time and left ' + (100 - pct) + '% of the time.') +
      ' Busier paths are brighter and thicker. Hover over or tap a bin to see its count. Changing the rows clears the board.';
  }
  tiltIn.value = Math.round((pRight - 0.5) * 100);
  tiltIn.addEventListener('input', function () { pRight = 0.5 + (+tiltIn.value) / 100; tiltUI(); sb.setTilt(pRight); redrawSandbox(); });
  [['optPaths', 'paths'], ['optLatest', 'latest'], ['optCurve', 'curve'], ['optCenter', 'center'], ['optAnim', 'anim']].forEach(function (p) {
    const box = $(p[0]);
    if (p[1] === 'anim' && reduced.matches) box.checked = false;
    box.addEventListener('change', function () { sb.view[p[1]] = box.checked; redrawSandbox(); });
  });
  if (DEV) {
    $('devCard').hidden = false; $('tiltField').hidden = false;
    $('devBig').addEventListener('click', function () { const was = sb.view.anim; sb.view.anim = false; sb.drop(10000); sb.view.anim = was; sb.tick(0); });
    $('devCounts').addEventListener('change', function () { sb.view.devCounts = $('devCounts').checked; sb.redraw(); });
  }

  /* ---------- Settings: path colors and lesson pace (comfort settings: saved, not in the address) ---------- */
  function paint() {
    const ramp = ND.palette.rampCss();
    Array.prototype.forEach.call(document.querySelectorAll('.ramp i'), function (el) { el.style.background = ramp; });
    Array.prototype.forEach.call(document.querySelectorAll('.sw-bar'), function (el) { el.style.background = ND.ramp(0.7, 0.25); el.style.borderColor = ND.ramp(0.7); });
    Array.prototype.forEach.call(document.querySelectorAll('.sw-dot, .sw-sd'), function (el) { el.style.background = ND.ramp(1); el.style.borderColor = ND.ramp(1); });
    Array.prototype.forEach.call(document.querySelectorAll('.sw-bands i'), function (el, k) { el.style.background = ND.ramp([1, 0.5, 0.12][k % 3], 0.6); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-pal]'), b => b.setAttribute('aria-pressed', String(b.getAttribute('data-pal') === ND.palette.key)));
  }
  $('palList').innerHTML = ND.palette.list.map(p => '<button type="button" class="pal" data-pal="' + p.key + '" aria-pressed="false"><span class="pal-bar" style="background:' + ND.palette.css(p.key) + '"></span>' + p.label + '</button>').join('');
  $('palList').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pal]');
    if (!b) return;
    ND.palette.set(b.getAttribute('data-pal'));
    UI.store.set('normal-distributions.palette', ND.palette.key);
  });
  ND.palette.onChange(function () { paint(); lesson.recolor(); redrawSandbox(); });
  function setPace(x) {
    player.setPace(x);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pace]'), b => b.setAttribute('aria-pressed', String(+b.getAttribute('data-pace') === x)));
  }
  $('paceSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pace]');
    if (!b) return;
    setPace(+b.getAttribute('data-pace'));
    UI.store.set('normal-distributions.pace', +b.getAttribute('data-pace'));
  });

  /* ---------- Modes ---------- */
  // The switch and the address change at once; the view itself fades through (its change always
  // shows the latest choice, since a second click may come before it runs)
  let want = 'lesson';
  function setMode(m, write) {
    want = m === 'sandbox' ? 'sandbox' : 'lesson';
    $('modeLesson').setAttribute('aria-pressed', String(want === 'lesson'));
    $('modeSandbox').setAttribute('aria-pressed', String(want === 'sandbox'));
    if (write !== false) setParam('mode', want === 'sandbox' ? 'sandbox' : null);
    if (write === false) showMode(); else if (want !== mode) UI.motion.through(document.querySelector('main'), showMode);
  }
  function showMode() {
    mode = want;
    $('lessonView').hidden = mode !== 'lesson'; $('sandboxView').hidden = mode !== 'sandbox';
    if (mode === 'sandbox') { sb.relayout(); updateStats(); kick(); } else lesson.resize();
    player.setActive(mode === 'lesson');
  }
  $('modeLesson').addEventListener('click', () => setMode('lesson'));
  $('modeSandbox').addEventListener('click', () => setMode('sandbox'));

  /* ---------- Resizing, light and dark, fonts ---------- */
  // Watch widths only and redraw one frame later (board.js, Pitfalls)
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
  watch($('sWrap'), function () { if (mode === 'sandbox') sb.relayout(); });
  UI.theme.onChange(function () { lesson.recolor(); sb.recolor(); sb.redraw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lesson.recolor(); });

  /* ---------- Start ---------- */
  ND.palette.set(UI.store.get('normal-distributions.palette', 'aurora'));
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('normal-distributions.pace', 1)) >= 0 ? UI.store.get('normal-distributions.pace', 1) : 1);
  rowsLabel(); tiltUI();
  setMode(params.get('mode') === 'sandbox' ? 'sandbox' : 'lesson', false);
  if (DEV) window.__nd = { player: player, lesson: lesson, sandbox: sb };
})();
