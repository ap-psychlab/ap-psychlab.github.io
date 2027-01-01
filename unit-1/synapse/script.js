/* The Synapse — the page: modes, settings, Explore, and starting the lesson
 * (CED 1.3.B.1, 1.3.B.2, 1.3.C.1, 1.3.A.2: neural transmission and reuptake; excitatory and
 * inhibitory neurotransmitters; agonists, antagonists and reuptake inhibitors; myasthenia gravis;
 * the reflex arc)
 *
 * Files: ../neuron/look.css, look.js and cell.js (the two looks, the canvas and the neuron, shared
 * with The Neuron); stage.js (this lesson's four pictures, which the lesson and Explore both draw
 * with); shared/lesson-player.js and lesson-player.css (the lesson player every lesson shares);
 * lesson.js (the slides' words and the scenes); narration.js and assets/narration/ (the recorded
 * lines: generated, never edited by hand); this file. Namespaces: APPSYCH_NEURO (look.js, cell.js),
 * APPSYCH_SYNAPSE (the rest), APPSYCH_LESSON (the player).
 * Where to change what: a slide's words or what the stage does on it, lesson.js; how any slide
 * plays (controls, timing, Your turn, saving), lesson-player.js; how a picture is drawn or laid
 * out, or what a drug does to a run, stage.js; a color, ../neuron/look.css; Explore's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=explore     open in Explore (default: the Lesson, which isn't written)
 *   ?chapter=N        start the lesson at chapter N (1 to 5). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; window.__synapse for scripted checks
 *                     (__synapse.player.advance(ms) steps the lesson's clock by hand,
 *                     __synapse.explore.advance(ms) Explore's)
 *   ?dev&look=ink|stain   open in a look without saving it
 * Nothing here is random, so there is no ?seed.
 *
 * Saved on the device (APPSYCH_UI.store): neuron.look (one setting for The Neuron and this lesson),
 * synapse.pace (comfort settings, not in the address) and synapse.progress (the lesson:
 * lesson-player.js). Explore isn't saved, and its switches aren't in the address.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, N = window.APPSYCH_NEURO, SY = window.APPSYCH_SYNAPSE;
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
  const lesson = SY.createLesson({ wrap: $('lWrap'), view: $('lView'), canvas: $('lStage'), legend: $('lLegend') }, { look: look, maxHeight: maxHeight });
  const A = SY.narration;
  const player = window.APPSYCH_LESSON.create({
    key: 'synapse.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: A ? { base: 'assets/narration/', lines: A.lines, turns: A.turns || {}, more: A.more || {}, intros: A.intros || {}, dones: A.dones || {}, questions: A.questions || {}, feedback: A.feedback || {}, openers: A.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.explore = () => setMode('explore');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.wake = () => player.wake();

  /* ---------- Explore ---------- */
  // Its own stage, drawn with the lesson's picture (stage.js, drawSyn). A run goes on Explore's
  // own clock; changing a switch in the middle of one clears the synapse for the next.
  const ES = N.createStage({ canvas: $('eStage'), wrap: $('eWrap'), layouts: SY.LAYOUTS, narrowBelow: 560, maxHeight: maxHeight });
  const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // plain: a run without a drug has been seen with this neurotransmitter, so its mark can show
  const ex = { type: 'exc', add: '', tau: 0, live: false, drug: 0, plain: { exc: false, inh: false }, dirty: true };
  ES.setLook(look);
  const setup = () => ({ add: ex.add, site: 'neuron' });
  function drawEx() {
    const still = reduced.matches;
    ES.draw(function (c, K) {
      SY.drawSyn(c, K, { type: ex.type, add: ex.add, tau: still ? SY.stepped(ex.tau, setup()) : ex.tau, still: still, drug: ex.drug, track: 1,
        peak: { lv: .6, a: ex.add && ex.plain[ex.type] ? 1 : 0 }, lab: { syn: 1, rec: ES.geom().narrow ? 0 : 1, re: ex.add ? 0 : 1, drug: ex.add ? ex.drug : 0 },
        drugName: { agonist: 'Agonist', antagonist: 'Antagonist', inhibitor: 'Reuptake inhibitor' }[ex.add] });
    });
    ex.dirty = false;
  }
  const say = t => { $('eStatus').textContent = t; };
  const RESULT = {
    exc: { '': 'The excitatory message moved the charge toward the threshold. The next neuron is more likely to fire.',
      agonist: 'The agonist acts like the neurotransmitter, so together they brought the charge to the threshold. The next neuron fired.',
      antagonist: 'The antagonist blocked most of the receptor sites, so the charge moved only a little.',
      inhibitor: 'Most of the reuptake channels are blocked. Most of the neurotransmitters stayed in the synapse, kept acting, and brought the charge to the threshold.' },
    inh: { '': 'The inhibitory message moved the charge away from the threshold. The next neuron is less likely to fire.',
      agonist: 'The agonist acts like this neurotransmitter, which is inhibitory. The charge moved even farther from the threshold.',
      antagonist: 'The antagonist blocked most of the receptor sites, so the charge moved only a little.',
      inhibitor: 'Most of the reuptake channels are blocked. Most of the neurotransmitters stayed in the synapse, kept acting, and moved the charge even farther from the threshold.' }
  };
  const ADDED = { '': 'No drug. The next neuron is at rest.', agonist: 'An agonist fits the receptor sites and acts like the neurotransmitter. Now fire the synapse.',
    antagonist: 'An antagonist fits the receptor sites and blocks most of them. Now fire the synapse.', inhibitor: 'A reuptake inhibitor blocks most of the channels for reuptake. Now fire the synapse.' };
  function fire() {
    if (ex.live) return;
    ex.tau = 0; ex.live = true; ex.told = false; if (ex.add) ex.drug = 1;
    $('eGo').disabled = true; say('The action potential arrives, and the vesicles release their neurotransmitters.');
    ex.dirty = true; kick();
  }
  function rest() { ex.live = false; ex.tau = 0; $('eGo').disabled = false; }
  function tickEx(dt) {
    let moving = false;
    if (ex.add && ex.drug < 1) { ex.drug = reduced.matches ? 1 : Math.min(1, ex.drug + dt / 1800); moving = true; }
    if (ex.live) {
      ex.tau += dt / 1000; moving = true;
      if (!ex.told && ex.tau > (ex.add === 'inhibitor' ? 7 : 4.4)) { ex.told = true; say(RESULT[ex.type][ex.add]); if (!ex.add) ex.plain[ex.type] = true; }
      if (ex.tau >= SY.runEnd(setup())) rest();
    }
    if (moving || ex.dirty) drawEx();
    return moving;
  }
  $('eGo').addEventListener('click', fire);
  function exUI() {
    each('[data-type]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-type') === ex.type)));
    each('[data-add]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-add') === ex.add)));
    const keys = ['msg', ex.type === 'inh' ? 'nt2' : 'nt', 'rec', 'chan', 'thr'].concat(ex.add ? ['drug-' + ex.add] : []);
    Array.prototype.forEach.call($('eLegend').children, el => { el.hidden = keys.indexOf(el.getAttribute('data-lg')) < 0; });
  }
  // A new neurotransmitter is a new picture, so it fades through; a drug comes into the one there
  $('typeSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-type]');
    if (!b || b.getAttribute('data-type') === ex.type) return;
    ex.type = b.getAttribute('data-type'); rest(); exUI();
    say(ex.type === 'inh' ? 'Now the neurotransmitter is inhibitory. The next neuron is at rest.' : 'Now the neurotransmitter is excitatory. The next neuron is at rest.');
    UI.motion.through($('eWrap'), drawEx);
  });
  $('addSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-add]');
    if (!b || b.getAttribute('data-add') === ex.add) return;
    const swap = !!ex.add || ex.live;
    ex.add = b.getAttribute('data-add'); ex.drug = 0; rest(); exUI(); say(ADDED[ex.add]); ex.dirty = true;
    if (swap) UI.motion.through($('eWrap'), function () { drawEx(); kick(); }); else kick();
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
      const c = cv.getContext('2d'), kind = el.getAttribute('data-chip'), drug = kind.indexOf('drug-') ? '' : kind.slice(5);
      c.setTransform(1, 0, 0, 1, 0, 0); c.setLineDash([]); c.shadowBlur = 0; c.clearRect(0, 0, 72, 48);
      c.fillStyle = css(L.glow && !drug && kind !== 'plus' && kind !== 'minus' ? L.tube : L.paper); c.fillRect(0, 0, 72, 48);
      if (kind === 'msg' || kind === 'thr') {
        c.strokeStyle = css(kind === 'msg' ? L.signal : L.gold); c.lineWidth = kind === 'msg' ? 10 : 6; c.lineCap = kind === 'msg' ? 'round' : 'butt';
        if (kind === 'thr') c.setLineDash([10, 8]); else if (L.glow) { c.shadowColor = css(L.signal, .95); c.shadowBlur = 12; }
        c.beginPath(); c.moveTo(12, 24); c.lineTo(60, 24); c.stroke();
      }
      if (kind === 'nt' || kind === 'nt2') { c.save(); c.scale(2, 2); [[10, 8], [19, 15], [27, 8]].forEach(p => SY.molecule(c, L, kind === 'nt2', p[0], p[1])); c.restore(); }
      if (kind === 'rec') { c.strokeStyle = css(L.rec); c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.arc(34, 24, 15, Math.PI * .5, Math.PI * 1.5, true); c.stroke(); }
      if (kind === 'chan') { c.strokeStyle = css(L.chan); c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, 12); c.lineTo(24, 36); c.moveTo(48, 12); c.lineTo(48, 36); c.stroke(); }
      if (kind === 'plus' || kind === 'minus') { c.save(); c.scale(1.25, 1.25); SY.mark(c, L, kind === 'plus' ? 1 : -1, 28.8, 19.2); c.restore(); }
      if (drug) { const q = { agonist: [1.25, 10.8], antagonist: [1.1, 8.5], inhibitor: [1.1, 0] }[drug]; c.save(); c.translate(36, 24); c.scale(q[0], q[0]); SY.drugShape(c, L, drug, q[1], 0, 0); c.restore(); }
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
    UI.store.set('synapse.pace', +b.getAttribute('data-pace'));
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
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('synapse.pace', 1)) >= 0 ? UI.store.get('synapse.pace', 1) : 1);
  exUI();
  setMode(params.get('mode') === 'explore' ? 'explore' : 'lesson', false);
  if (DEV) window.__synapse = { player: player, lesson: lesson, explore: { state: ex, stage: ES, fire: fire, advance: function (ms) { for (let t = 0; t < ms; t += 50) tickEx(Math.min(50, ms - t)); } } };
})();
