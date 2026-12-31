/* Waves — the page: modes, settings, Explore, and starting the lesson
 * (CED 1.6.C.1: wavelength and amplitude, pitch and loudness; 1.6.B.4.i: cones and short, medium
 * and long wavelengths)
 *
 * Files: stage.js (the three looks, the canvas they are drawn on, the drawing pieces); pictures.js
 * (the pictures, which the lesson and Explore both draw with); tone.js (the tones a sound wave is
 * heard as); shared/lesson-player.js and lesson-player.css (the lesson player every lesson
 * shares); lesson.js (the slides' words and the scenes); narration.js and assets/narration/ (the
 * recorded lines: generated, never edited by hand); this file. Namespaces:
 * APPSYCH_WAVES (everything here), APPSYCH_LESSON (the player).
 * Where to change what: a slide's words or what the stage does on it, lesson.js; how any slide
 * plays (controls, timing, Your turn, saving), lesson-player.js; how a picture is drawn or laid
 * out, pictures.js; a look's color, style.css; how a wave, its wash or a label is drawn,
 * stage.js; Explore's controls, here.
 *
 * Public options (kept in the address when they differ from the default):
 *   ?mode=explore     open in Explore (default: the Lesson, which isn't written)
 *   ?chapter=N        start the lesson at chapter N (1 to 4). A teacher's link: it wins over the
 *                     saved place once, then is taken out of the address (lesson-player.js).
 * Test options:
 *   ?dev              Lesson: a slide jump menu and "Complete this Your turn"; window.__waves for scripted checks
 *                     (__waves.player.advance(ms) steps the lesson's clock by hand,
 *                     __waves.explore.advance(ms) Explore's)
 *   ?dev&look=ink|blue|board    open in a look without saving it
 * Nothing here is random (the air's molecules are placed from a fixed seed), so there is no ?seed.
 *
 * Until a look is chosen in the settings, the page's light mode shows Ink and its dark mode Blackboard.
 * Saved on the device (APPSYCH_UI.store): waves.look (once chosen), waves.pace (comfort settings, not in the
 * address) and waves.progress (the lesson: lesson-player.js). Explore isn't saved. Its Light | Sound switch isn't in the
 * address either.
 */
(function () {
  'use strict';
  const UI = window.APPSYCH_UI, W = window.APPSYCH_WAVES;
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
  const themeLook = () => UI.theme.get() === 'dark' ? 'board' : 'ink';
  // The look the student chose (or a test's), which light and dark mode don't change; null until then
  let chosen = [DEV && params.get('look'), UI.store.get('waves.look', null)].filter(isLook)[0] || null;
  let look = chosen || themeLook();
  // The most height a wide stage may take, so the picture and its legend fit the window
  const maxHeight = () => window.innerHeight - 236;
  const reduced = () => UI.motion.reduced();

  /* ---------- The lesson ---------- */
  const lesson = W.createLesson({ wrap: $('lWrap'), view: $('lView'), canvas: $('lStage'), legend: $('lLegend') }, { look: look, maxHeight: maxHeight });
  const A = W.narration;
  const player = window.APPSYCH_LESSON.create({
    key: 'waves.progress', chapters: lesson.chapters, slides: lesson.slides, stage: lesson.stage,
    card: $('lCard'), bar: $('lBar'), start: $('lStart'), panel: $('lPanel'), dev: DEV,
    audio: A ? { base: 'assets/narration/', lines: A.lines, turns: A.turns || {}, more: A.more || {}, intros: A.intros || {}, dones: A.dones || {}, questions: A.questions || {}, feedback: A.feedback || {}, openers: A.openers || {} } : null
  });
  lesson.hooks.go = id => player.go(player.indexOf(id));
  lesson.hooks.explore = () => setMode('explore');
  lesson.hooks.restart = () => player.restart();
  lesson.hooks.wake = () => player.wake();
  lesson.hooks.speaking = () => player.state().speaking;      // a tone never plays over the voice

  /* ---------- Explore ---------- */
  // Its own stage, drawn with the lesson's pictures (pictures.js), on its own clock. Each kind of
  // wave keeps its own slider settings (0 to 100).
  const ES = W.createStage({ canvas: $('eStage'), wrap: $('eWrap'), layouts: W.LAYOUTS, narrowBelow: 560, maxHeight: maxHeight });
  const ex = { kind: 'light', set: { light: [80, 80], sound: [50, 70] }, ph: { light: 0, sound: 0 }, paused: false, flow: 1, meas: 0, n: null, dirty: true };      // n: the bunch the measuring marks stand on
  ES.setLook(look);
  const lerp = W.lerp;
  // What the sliders mean: a light's wavelength in nanometers, a sound's from 0 (short) to 1 (long)
  const val = function () {
    const s = ex.set[ex.kind];
    return ex.kind === 'light' ? { nm: lerp(W.NM[0], W.NM[1], s[0] / 100), amp: lerp(.12, 1, s[1] / 100) } : { wl: s[0] / 100, amp: lerp(.15, 1, s[1] / 100) };
  };
  function drawEx() {
    const x = val();
    ES.draw(function (c, K) {
      if (ex.kind === 'light') W.drawLight(c, K, { nm: x.nm, amp: x.amp, ph: ex.ph.light, front: 1, lit: 1, read: 1, spec: 1, cones: 1 });
      else W.drawSound(c, K, { wl: x.wl, amp: x.amp, ph: ex.ph.sound, n: ex.n, reach: 1, graph: 1, meas: ex.meas, brk: 1, lWl: 1, arr: 1, lAmp: 1, readP: 1, readL: 1 });
    });
    ex.dirty = false;
  }
  function readUI() {
    const x = val(), light = ex.kind === 'light';
    $('eV1').textContent = light ? W.hue(x.nm) : W.pitch(x.wl);
    $('eV2').textContent = light ? W.bright(x.amp) : W.loud(x.amp);
    if (W.tone.on()) W.tone.set(W.tone.freq(x.wl), W.tone.vol(x.amp));
  }
  function tickEx(dt) {
    const x = val(), still = reduced();
    let moving = false;
    if (ex.kind === 'light') { if (!still) { ex.ph.light += dt / 1000 * 180 / lerp(70, 215, (x.nm - 400) / 300); moving = true; } }
    else {
      // The wave slows to a stop when paused and the measuring marks fade in (at once under reduced motion)
      const to = ex.paused ? 0 : 1, k = still ? 1 : Math.min(1, dt / 1000 * 5);
      if (Math.abs(ex.flow - to) > .002 || Math.abs(ex.meas - (1 - to)) > .002) { ex.flow += (to - ex.flow) * k; ex.meas += (1 - to - ex.meas) * k; moving = true; }
      else { ex.flow = to; ex.meas = 1 - to; if (to) ex.n = null; }
      if (!still && ex.flow > 0) { ex.ph.sound += dt / 1000 * 170 / lerp(90, 260, x.wl) * ex.flow; moving = true; }
    }
    if (moving || ex.dirty) drawEx();
    return moving;
  }
  const note = t => { $('eNote').textContent = t; };
  function stopTone() { W.tone.stop(); $('eTone').textContent = 'Play tone'; $('eTone').setAttribute('aria-pressed', 'false'); }
  const TRY = {
    light: ['Find the wavelength that makes the light look green.', 'Change the amplitude. Does the color change?', 'Watch the three kinds of cones as you go from short wavelengths to long ones. The clearer a cone’s white outline is, the more it responds.'],
    sound: ['Pause the wave, then compare the distance between peaks at a short wavelength and at a long one.', 'Make a soft sound with the highest pitch you can. Then make a loud one with the lowest pitch.', 'Turn sound on and select Play tone. Listen as you move each slider.']
  };
  function kindUI() {
    const light = ex.kind === 'light', s = ex.set[ex.kind];
    each('[data-kind]', b => b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === ex.kind)));
    $('eWl').value = s[0]; $('eAmp').value = s[1];
    $('eWlNote').textContent = light ? 'sets the color' : 'sets the pitch';
    $('eAmpNote').textContent = light ? 'sets the brightness' : 'sets the loudness';
    $('eSoundBtns').hidden = light;
    $('eReadTitle').textContent = light ? 'What you see' : 'What you hear';
    $('eK1').textContent = light ? 'Color' : 'Pitch'; $('eK2').textContent = light ? 'Brightness' : 'Loudness';
    $('eStage').setAttribute('aria-label', light ? 'A light wave traveling from a light to an eye, above the spectrum and the three kinds of cones' : 'A speaker, the air between it and an ear, and a graph of how tightly the air molecules are bunched');
    $('eHint').textContent = light ? 'Drag the sliders to change the wave. The eye shows the light you would see, and the marker shows the wavelength on the spectrum.'
      : 'Drag the sliders to change the wave. Pause the wave to measure it. Play tone lets you hear it (sound is off until you turn it on).';
    $('eTry').innerHTML = TRY[ex.kind].map(t => '<li>' + t + '</li>').join('');
    Array.prototype.forEach.call($('eLegend').children, el => { el.hidden = light || false; });
    note(''); readUI();
  }
  $('kindSeg').addEventListener('click', function (e) {
    const b = e.target.closest('[data-kind]');
    if (!b || b.getAttribute('data-kind') === ex.kind) return;
    stopTone();
    // The two kinds are different pictures, so one fades through to the other
    UI.motion.through($('eWrap'), function () { ex.kind = b.getAttribute('data-kind'); kindUI(); drawEx(); kick(); });
    each('[data-kind]', x => x.setAttribute('aria-pressed', String(x === b)));
  });
  [['eWl', 0], ['eAmp', 1]].forEach(function (p) {
    $(p[0]).addEventListener('input', function () {
      const was = val().wl;
      ex.set[ex.kind][p[1]] = +$(p[0]).value;
      if (ex.kind === 'sound' && ex.n != null) ex.ph.sound = W.holdBunch(ex.ph.sound, ex.n, was, val().wl);      // the marked bunch stays put
      readUI(); ex.dirty = true; if (mode === 'explore' && !raf) drawEx(); kick(); });
  });
  $('ePause').addEventListener('click', function () {
    ex.paused = !ex.paused;
    if (ex.paused && ex.n == null) { const wl = val().wl; ex.n = W.pickBunch(wl, ex.ph.sound, reduced() ? 0 : .2 * 170 / lerp(90, 260, wl)); }      // it covers 0.2 s of its way as it slows
    $('ePause').textContent = ex.paused ? 'Play wave' : 'Pause wave';
    note(ex.paused ? 'The wave is paused. The bracket marks one wavelength, and the arrow marks the amplitude.' : '');
    kick();
  });
  $('eTone').addEventListener('click', function () {
    if (W.tone.on()) { stopTone(); return; }
    const x = val();
    if (!W.tone.start(W.tone.freq(x.wl), W.tone.vol(x.amp))) { note('Sound is off. Turn it on with the speaker button at the top of the page to hear the tone.'); return; }
    $('eTone').textContent = 'Stop tone'; $('eTone').setAttribute('aria-pressed', 'true');
    if (!ex.paused) note('');
  });
  UI.sound.onChange(function (on) { if (!on) { W.tone.stop(); stopTone(); } });
  // Explore's own frame loop: runs while Explore is showing, nothing covers the page and something moves
  let raf = 0, last = 0, covered = UI.pause.active(), mode = 'lesson';
  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    if (mode !== 'explore' || covered) return;
    if (tickEx(dt)) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && mode === 'explore' && !covered) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  // A cover (a popover, a dialog, a hidden tab) stops the waves and any tone
  UI.pause.onChange(function (on) { covered = on; if (on) { W.tone.stop(); stopTone(); } kick(); });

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
    const v = k => 'var(--wv-' + el.getAttribute('data-swatch') + '-' + k + ')';
    el.style.background = 'linear-gradient(90deg, ' + v('paper') + ' 0 30%, ' + v('line') + ' 30% 56%, ' + v('spot') + ' 56% 76%, ' + v('sun') + ' 76% 90%, ' + v('paper') + ' 90%)';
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
    UI.store.set('waves.look', chosen);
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
    UI.store.set('waves.pace', +b.getAttribute('data-pace'));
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
    W.tone.stop(); stopTone();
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
  setPace([0.75, 1, 1.35].indexOf(UI.store.get('waves.pace', 1)) >= 0 ? UI.store.get('waves.pace', 1) : 1);
  kindUI();
  setMode(params.get('mode') === 'explore' ? 'explore' : 'lesson', false);
  if (DEV) window.__waves = { player: player, lesson: lesson, tone: W.tone, explore: { state: ex, stage: ES, value: val, advance: function (ms) { for (let t = 0; t < ms; t += 50) tickEx(Math.min(50, ms - t)); } } };
})();
