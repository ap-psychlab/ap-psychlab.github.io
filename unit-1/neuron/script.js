/* The Neuron — the page: modes, settings, Explore, and starting the lesson
 * (CED 1.3.A.1, 1.3.B.1: neurons and glial cells; resting potential, threshold, action
 * potential, the all-or-none principle, depolarization, the refractory period, multiple sclerosis)
 *
 * Files: look.css and look.js (the two looks and the canvas they are drawn on) and cell.js (the neuron itself); stage.js
 * (this lesson's four pictures, which the lesson and Explore both draw with); shared/lesson-player.js and lesson-player.css
 * (the lesson player every lesson shares); lesson.js (the slides' words and the scenes); narration.js and assets/narration/
 * (the recorded lines: generated, never edited by hand); this file. Namespaces:
 * APPSYCH_NEURO (look.js, cell.js), APPSYCH_NEURON (the rest), APPSYCH_LESSON (the player).
 * Where to change what: a slide's words or what the stage does on it, lesson.js; how any slide
 * plays (controls, timing, Your turn, saving), lesson-player.js; how a picture is drawn or laid
 * out, stage.js; a color, look.css; the neuron's shape, cell.js; Explore's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=explore     open in Explore (default: the Lesson, which isn't written)
 *   ?chapter=N        start the lesson at chapter N (1 to 5). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; window.__neuron for scripted checks
 *                     (__neuron.player.advance(ms) steps the lesson's clock by hand,
 *                     __neuron.explore.advance(ms) Explore's)
 *   ?dev&look=ink|stain   open in a look without saving it
 * Nothing here is random (the neuron's shape is fixed), so there is no ?seed.
 *
 * Saved on the device (APPSYCH_UI.store): neuron.look, neuron.pace (comfort settings, not in the
 * address) and neuron.progress (the lesson: lesson-player.js). Explore isn't saved, and its ↺ clears it without asking. Its
 * view and myelin switches aren't in the address either.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, N = window.APPSYCH_NEURO, NR = window.APPSYCH_NEURON;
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
  const LOOKS = N.looks(), isLook = id => LOOKS.some(l => l.id === id);
  let look = DEV && isLook(params.get('look')) ? params.get('look') : isLook(UI.store.get('neuron.look', 'ink')) ? UI.store.get('neuron.look', 'ink') : 'ink';
  // The most height a wide stage may take, so the picture and its legend fit the window
  const maxHeight = () => window.innerHeight - 236;

  /* ---------- The lesson ---------- */
  const lesson = NR.createLesson({ wrap: $('lWrap'), view: $('lView'), canvas: $('lStage'), legend: $('lLegend') }, { look: look, maxHeight: maxHeight });
  const A = NR.narration;
  const player = window.APPSYCH_LESSON.create({
    key: 'neuron.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: A ? { base: 'assets/narration/', lines: A.lines, turns: A.turns || {}, more: A.more || {}, intros: A.intros || {}, dones: A.dones || {}, questions: A.questions || {}, feedback: A.feedback || {}, openers: A.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.explore = () => setMode('explore');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.wake = () => player.wake();

  /* ---------- Explore ---------- */
  // Its own stage, drawn with the lesson's pictures (stage.js). An event on the graph runs on
  // Explore's own clock, at the graph's full speed; the last three sweeps stay, the older two faded.
  const ES = N.createStage({ canvas: $('eStage'), wrap: $('eWrap'), layouts: NR.LAYOUTS, narrowBelow: 560, maxHeight: maxHeight });
  const T = NR.TUBE;
  const ex = { view: 'neuron', myelin: 'healthy', evs: [], bands: [], stim: 0, fired: 0, dirty: true };
  ES.setLook(look);
  function drawEx() {
    ES.draw(function (c, K) {
      if (ex.view === 'neuron') NR.drawFire(c, K, { a0: 1, thr: 1, lab: { rest: 1, thr: 1 }, evs: ex.evs, myelin: ex.myelin === 'damaged' ? 'damaged' : null });
      else NR.drawTube(c, K, { bands: ex.bands, names: { dep: 1, refr: 1 }, inset: 1 });
    });
    ex.dirty = false;
  }
  const say = t => { $('eStatus').textContent = t; };
  function statsUI() { $('sStim').textContent = String(ex.stim); $('sFired').textContent = String(ex.fired); }
  const RESETTING = 'The neuron can’t fire again yet. It is still resetting: this is its refractory period.';
  function stimulate() {
    const n = +$('eLevel').value, k = n / 10, fire = NR.fires(k);
    if (ex.view === 'neuron') {
      const last = ex.evs[ex.evs.length - 1];
      if (last && last.live && last.fire && last.tau < NR.busyFor(last)) { say(RESETTING); return; }
      const ev = { k: k, fire: fire, tau: 0, live: true };
      // Damaged myelin: the trip down the axon takes longer, and every second message dies out on the way
      if (fire && ex.myelin === 'damaged') { ev.slow = 2.4; ev.fail = ex.fired % 2 === 1; }
      ex.evs.push(ev); if (ex.evs.length > 3) ex.evs.shift();
      say(!fire ? 'Level ' + n + ': below the threshold. The neuron did not fire.'
        : ev.fail ? 'Level ' + n + ': the neuron fired, but the message died out in the damaged myelin before it reached the axon terminals.'
        : ev.slow ? 'Level ' + n + ': the neuron fired, but the message crossed the damaged myelin slowly.'
        : 'Level ' + n + ': the neuron fired an action potential.' + (ex.fired ? ' It is the same size as the last one.' : ''));
    } else {
      if (ex.bands.some(b => !b.weak && b.x - T.BAND - T.REFR < 0)) { say(RESETTING); return; }
      ex.bands.push(fire ? { x: -30 } : { x: -30, weak: 1 });
      say(fire ? 'Level ' + n + ': the neuron fired. Positive charge rushes in (depolarization), and the stretch behind it resets (the refractory period).'
        : 'Level ' + n + ': below the threshold. The charge rises a little and fades away.');
    }
    ex.stim++; if (fire) ex.fired++;
    statsUI(); ex.dirty = true; kick();
  }
  function tickEx(dt) {
    let moving = false;
    const e = ex.evs[ex.evs.length - 1], W = ES.geom() ? ES.geom().W : 1000;
    if (e && e.live) {
      e.tau += dt / 1000; moving = true;
      if (e.tau > Math.max(NR.SWEEP, NR.busyFor(e)) + .05) { e.live = false; e.tau = 99; }
    }
    ex.bands.forEach(function (b) { b.x += dt / 1000 * T.SPEED; if (b.weak) b.weak = Math.max(0, 1 - (b.x + 30) / 260); moving = true; });
    ex.bands = ex.bands.filter(b => b.weak ? b.weak > 0 : b.x - T.BAND - T.REFR <= W + 40);
    if (moving || ex.dirty) drawEx();
    return moving;
  }
  $('eLevel').addEventListener('input', function () { $('eLevelOut').textContent = $('eLevel').value; });
  $('eGo').addEventListener('click', stimulate);
  $('eReset').innerHTML = UI.icons.restart;
  $('eReset').addEventListener('click', function () {
    ex.evs = []; ex.bands = []; ex.stim = 0; ex.fired = 0;
    statsUI(); say('Cleared. The neuron is at its resting potential.'); ex.dirty = true; kick();
  });
  function viewUI() {
    const axon = ex.view === 'axon';
    each('[data-view]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === ex.view)));
    each('[data-my]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-my') === ex.myelin)));
    $('myBox').hidden = axon;
    $('eStage').setAttribute('aria-label', axon ? 'A stretch of axon, close up, with plus and minus signs for its charge' : 'A neuron above a graph of its charge');
    $('eHint').textContent = axon ? 'Set the stimulation, then select Stimulate. A band of positive charge crosses the axon; the hatched stretch behind it is resetting.'
      : 'Set the stimulation, then select Stimulate. Earlier sweeps stay on the graph, faded, so you can compare their sizes.';
    const keys = axon ? ['pos', 'neg', 'refr'] : ['msg', 'thr', 'refr'];
    Array.prototype.forEach.call($('eLegend').children, el => { el.hidden = keys.indexOf(el.getAttribute('data-lg')) < 0; });
  }
  $('viewSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-view]');
    if (!b || b.getAttribute('data-view') === ex.view) return;
    // The two views are different pictures, so one fades through to the other. Whatever was
    // running in the old view is dropped (the counts stay).
    UI.motion.through($('eWrap'), function () {
      ex.view = b.getAttribute('data-view'); ex.bands = [];
      ex.evs.forEach(function (ev) { ev.live = false; ev.tau = 99; });
      viewUI(); drawEx();
    });
    each('[data-view]', x => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('mySeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-my]');
    if (!b) return;
    ex.myelin = b.getAttribute('data-my'); viewUI();
    say(ex.myelin === 'damaged' ? 'The myelin sheath is damaged in two places, as in multiple sclerosis.' : 'The myelin sheath is healthy again.');
    ex.dirty = true; kick();
  });
  // Explore's own frame loop: runs while Explore is showing, nothing covers the page and something moves
  let raf = 0, last = 0, covered = UI.pause.active(), mode = 'lesson';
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
    const L = ES.look(), css = N.css;
    each('[data-chip]', function (el) {
      let cv = el.firstChild;
      if (!cv) { cv = document.createElement('canvas'); cv.width = 72; cv.height = 48; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv); }
      const c = cv.getContext('2d'), kind = el.getAttribute('data-chip'), line = (col, w, dash) => { c.strokeStyle = css(col); c.lineWidth = w; c.lineCap = dash ? 'butt' : 'round'; c.setLineDash(dash || []); c.beginPath(); c.moveTo(12, 24); c.lineTo(60, 24); c.stroke(); c.setLineDash([]); };
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 72, 48);
      c.fillStyle = css(kind === 'pos' || kind === 'neg' || kind === 'refr' ? L.tube : kind === 'msg' && L.glow ? L.cell : L.paper); c.fillRect(0, 0, 72, 48);
      if (kind === 'msg') { if (L.glow) { c.shadowColor = css(L.signal, .95); c.shadowBlur = 12; } line(L.signal, 10); c.shadowBlur = 0; }
      if (kind === 'thr') line(L.gold, 6, [10, 8]);
      if (kind === 'my') { line(L.myEdge, 26); line(L.my, 18); }
      if (kind === 'pos' || kind === 'neg') {
        c.strokeStyle = css(kind === 'pos' ? L.posIn : L.negIn); c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(22, 24); c.lineTo(50, 24); if (kind === 'pos') { c.moveTo(36, 10); c.lineTo(36, 38); } c.stroke();
      }
      if (kind === 'refr') {
        c.fillStyle = css(L.refr, .42); c.fillRect(0, 0, 72, 48);
        c.strokeStyle = css(L.refr, .9); c.lineWidth = 4; c.beginPath();
        for (let x = -48; x < 72; x += 18) { c.moveTo(x, 48); c.lineTo(x + 48, 0); }
        c.stroke();
      }
    });
  }

  /* ---------- Settings: the look and the lesson's pace (comfort settings: saved, not in the address) ---------- */
  $('lookList').innerHTML = LOOKS.map(l => '<button type="button" class="look-btn state-layer" data-look="' + l.id + '" aria-pressed="false"><span class="look-swatch" data-swatch="' + l.id + '"></span>' + l.name + '</button>').join('');
  each('[data-swatch]', function (el) {
    const v = k => 'var(--' + el.getAttribute('data-swatch') + '-' + k + ')';
    el.style.background = 'linear-gradient(90deg, ' + v('paper') + ' 0 30%, ' + v('cell') + ' 30% 62%, ' + v('signal') + ' 62% 80%, ' + v('paper') + ' 80%)';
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
    setLook(b.getAttribute('data-look'));
    UI.store.set('neuron.look', look);
  });
  function setPace(x) {
    player.setPace(x);
    each('[data-pace]', b => b.setAttribute('aria-pressed', String(+b.getAttribute('data-pace') === x)));
  }
  $('paceSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-pace]');
    if (!b) return;
    setPace(+b.getAttribute('data-pace'));
    UI.store.set('neuron.pace', +b.getAttribute('data-pace'));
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
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('neuron.pace', 1)) >= 0 ? UI.store.get('neuron.pace', 1) : 1);
  viewUI(); statsUI();
  setMode(params.get('mode') === 'explore' ? 'explore' : 'lesson', false);
  if (DEV) window.__neuron = { player: player, lesson: lesson, explore: { state: ex, stage: ES, advance: function (ms) { for (let t = 0; t < ms; t += 50) tickEx(Math.min(50, ms - t)); }, stimulate: stimulate } };
})();
