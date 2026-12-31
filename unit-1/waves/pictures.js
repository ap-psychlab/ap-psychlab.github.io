/* Waves — the pictures the lesson and Explore are made of: APPSYCH_WAVES (after stage.js)
 *
 * Each picture is a function draw…(c, K, st) that draws one frame from a plain state object st,
 * so the lesson's scenes (lesson.js) and Explore (script.js) share them and neither owns any
 * drawing. K is the stage's kit (stage.js).
 *   drawParts   one still wave with its two measurements: a bracket from peak to peak and an
 *               arrow from the midline to another peak, each with its name above it
 *   drawIntro   a light wave on its way to an eye, above a sound wave on its way to an ear
 *   drawLight   a light, its wave and the eye it reaches (the iris shows the color and
 *               brightness seen, dark until the light arrives), the spectrum with a marker at
 *               the wave's wavelength, and the three kinds of cones
 *   drawMatch   a light to make and the light your wave makes, side by side (they are sources,
 *               not what is seen: discs with rays), with the wave under them
 *   drawSound   a speaker, the air between it and an ear, and under the air a graph of how
 *               tightly the molecules are bunched; the measuring marks while the wave is stopped
 *   drawPair    two sound waves, A and B, each a strip of air and its graph
 *   drawRows    two plain still waves, A and B (the quick check)
 *   drawTable   two properties by two senses: what each sets
 * Each lays itself out for the stage's two layouts (LAYOUTS: wide, and narrow for a phone) from
 * geo(G). A state's numbers don't depend on the layout: a light's wavelength is in nanometers
 * (NM), any other wave's is 0 to 1 from short to long (wl), and an amplitude is 0 to 1.
 *
 * What is drawn:
 * - Light and sound cross the stage at a similar speed, and nothing is said about speed.
 * - Sound is air molecules that bunch up and spread out; the graph rises where
 *   they are bunched. A marked pair of bunches (pickBunch, holdBunch) stays the same pair while
 *   the wave slows to a stop and while its wavelength changes.
 * - A light's source and its wave have the light's color and brightness.
 * - What is seen is an eye whose iris takes the light's color and brightness.
 * - The cones are placed under the spectrum where each responds best (short, medium, long); a cone
 *   keeps its color, and an outline shows how strongly it responds: a smooth hump around that place, not
 *   measured data.
 */
(function () {
  'use strict';
  const W = window.APPSYCH_WAVES;
  const clamp = W.clamp, lerp = W.lerp, ease = W.ease, css = W.css, mix = W.mix, TAU = W.TAU, wave = W.wave;

  W.LAYOUTS = { wide: { W: 1000, H: 620 }, narrow: { W: 600, H: 600 } };
  W.NM = [400, 700];
  const GEO = {
    wide: {
      parts: { x0: 60, x1: 940, ym: 340, xp: 240, lam: [110, 330], amp: [30, 125] },
      light: { sx: 85, sr: 26, x0: 114, x1: 744, ym: 205, A: 92, ex: 842, ek: 1, lam: [70, 215], vl: 180,
        spec: { x0: 150, x1: 712, y: 388, h: 28 }, cone: { y: 514, k: 1.3, cap: 604 }, read: { x: 842, y: 298, dy: 30 } },
      intro: {
        light: { sx: 85, sr: 24, x0: 112, x1: 744, ym: 170, A: 66, ex: 842, ek: .8, lam: [70, 215], vl: 180 }, lightLab: [469, 58],
        sound: { sp: { x: 62, y: 452, k: .85 }, ear: { x: 910, y: 452, k: .85 }, x0: 150, x1: 868, ay0: 388, ay1: 516, lam: [90, 260], vs: 170 }, soundLab: [469, 352] },
      match: { xa: 330, xb: 670, y: 196, r: 76, lab: 40, name: 350, x0: 110, x1: 890, ym: 486, A: 74, lam: [70, 215], vl: 180 },
      sound: { sp: { x: 58, y: 156, k: 1 }, ear: { x: 908, y: 156, k: 1 }, x0: 150, x1: 868, ay0: 66, ay1: 246, gy: 462, ga: 72, lam: [90, 260], vs: 170,
        read: 592, side: true, ok: [316, 34] },
      pair: { lam: [90, 260], vs: 170, panels: [
        { x0: 50, x1: 470, ay0: 130, ay1: 262, gy: 410, ga: 64, lab: [260, 84, 'center'], tag: [260, 530, 'center'] },
        { x0: 530, x1: 950, ay0: 130, ay1: 262, gy: 410, ga: 64, lab: [740, 84, 'center'], tag: [740, 530, 'center'] }] },
      rows: { x0: 150, x1: 930, ys: [180, 440], A: 96, lam: [110, 330], lx: 78 },
      table: { cx: [250, 620], cw: 340, cy: [130, 366], ch: 216, head: 76, side: 128 }
    },
    narrow: {
      parts: { x0: 24, x1: 576, ym: 330, xp: 76, lam: [80, 230], amp: [30, 120] },
      light: { sx: 45, sr: 19, x0: 71, x1: 436, ym: 170, A: 80, ex: 518, ek: .7, lam: [44, 134], vl: 112,
        spec: { x0: 30, x1: 570, y: 356, h: 26 }, cone: { y: 478, k: 1.1, cap: 574 }, read: { x: 586, y: 274, dy: 27, align: 'right' } },
      intro: {
        light: { sx: 45, sr: 19, x0: 71, x1: 436, ym: 160, A: 62, ex: 518, ek: .7, lam: [44, 134], vl: 112 }, lightLab: [272, 50],
        sound: { sp: { x: 10, y: 440, k: .62 }, ear: { x: 548, y: 440, k: .62 }, x0: 62, x1: 520, ay0: 380, ay1: 500, lam: [57.4, 165.9], vs: 108, fine: .76 }, soundLab: [272, 338] },
      match: { xa: 165, xb: 435, y: 178, r: 58, lab: 30, name: 318, x0: 30, x1: 570, ym: 468, A: 70, lam: [44, 134], vl: 112 },
      // Sound's wavelengths are the same shares of its width as in the wide layout, so a phase means the same in both
      sound: { sp: { x: 10, y: 114, k: .62 }, ear: { x: 548, y: 114, k: .62 }, x0: 62, x1: 520, ay0: 40, ay1: 188, gy: 408, ga: 60, lam: [57.4, 165.9], vs: 108, fine: .76,
        read: 570, side: false, ok: [262, 28] },
      pair: { lam: [62, 180], vs: 112, panels: [
        { x0: 30, x1: 570, ay0: 58, ay1: 160, gy: 222, ga: 44, lab: [30, 32, 'left'], tag: [570, 32, 'right'], fine: .72 },
        { x0: 30, x1: 570, ay0: 352, ay1: 454, gy: 516, ga: 44, lab: [30, 326, 'left'], tag: [570, 326, 'right'], fine: .72 }] },
      rows: { x0: 96, x1: 584, ys: [170, 430], A: 92, lam: [80, 230], lx: 46 },
      table: { cx: [112, 358], cw: 232, cy: [96, 342], ch: 226, head: 52, side: 56 }
    }
  };
  const geo = G => GEO[G.narrow ? 'narrow' : 'wide'];
  W.geo = geo;

  /* ---------- Light: a wavelength in nanometers to the color it looks ---------- */
  function wl2rgb(w) {
    let r = 0, g = 0, b = 0;
    if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
    const f = w < 420 ? .45 + .55 * (w - 380) / 40 : 1;
    return [r, g, b].map(v => 255 * Math.pow(clamp(v) * f, .8));
  }
  // The words for what is seen and heard (the readouts, the card and Explore all use these)
  W.hue = w => w < 440 ? 'violet' : w < 478 ? 'blue' : w < 500 ? 'blue-green' : w < 565 ? 'green' : w < 590 ? 'yellow' : w < 625 ? 'orange' : 'red';
  W.bright = a => a < .42 ? 'dim' : a < .72 ? 'medium' : 'bright';
  W.pitch = wl => wl > .676 ? 'low' : wl > .265 ? 'medium' : 'high';
  W.loud = a => a < .42 ? 'soft' : a < .72 ? 'medium' : 'loud';
  // A light in words: how bright it is, then its color
  W.lightName = (nm, amp) => W.bright(amp) + (W.bright(amp) === 'medium' ? '-bright ' : ' ') + W.hue(nm);
  W.wl2rgb = wl2rgb;
  // The three kinds of cones: where on the spectrum each responds best
  const CONES = [{ name: 'Short', at: 440, w: 70 }, { name: 'Medium', at: 535, w: 75 }, { name: 'Long', at: 640, w: 100 }];      // w: how wide a range each responds to (nm)
  const coneResp = (nm, cn) => Math.exp(-Math.pow((nm - cn.at) / cn.w, 2));

  /* ---------- Pieces ---------- */
  // A light on its way (its source and its wave) at brightness b: never so dark that it's lost on the background
  const glow = (L, rgb, b) => mix(L.dark, L.tint(rgb), L.night ? .42 + .58 * b : .3 + .7 * b);
  // The light a wave leaves: a disc with rays, in the light's color and brightness b (open: no rays on the
  // side the wave leaves from)
  function sun(c, K, x, y, r, a, open, rgb, b) {
    if (a <= 0) return;
    const L = K.L, col = glow(L, rgb, b);
    c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = css(col); c.fill(); c.restore();
    for (let i = 0; i < 10; i++) {
      const an = i / 10 * TAU;
      if (open && (an < .7 || TAU - an < .7)) continue;
      K.line(c, [[x + Math.cos(an) * r * 1.38, y + Math.sin(an) * r * 1.38], [x + Math.cos(an) * r * 1.92, y + Math.sin(an) * r * 1.92]], { w: 5 * r / 26, color: col, a: a });
    }
  }
  // A light in a matching turn: a patch of its color with rays. b: brightness 0 to 1
  function disc(c, K, x, y, r, rgb, b) {
    const L = K.L, col = L.tint(rgb), lit = mix(L.dark, col, .1 + .9 * b);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, r0 = r + 14, r1 = r0 + 6 + 34 * b * r / 76;
      K.line(c, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { w: 5, color: lit });
    }
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = css(lit); c.fill(); if (!L.solid) { c.lineWidth = 4; c.strokeStyle = css(L.line); c.stroke(); }
  }
  // The eye the light reaches: its iris shows the color and brightness it sees
  function eye(c, K, x, y, k, rgb, b, a) {
    if (a <= 0) return;
    const L = K.L, lit = mix(L.dark, L.tint(rgb), .06 + .94 * b), w = 100, h = 96;
    const lids = function () { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -h, w, 0); c.quadraticCurveTo(0, h, -w, 0); c.closePath(); };
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k);
    lids(); c.fillStyle = css(L.white, L.night && !L.solid ? .16 : 1); c.fill();
    c.save(); lids(); c.clip();
    c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fillStyle = css(lit); c.fill(); if (!L.solid) { c.lineWidth = 4; c.strokeStyle = css(L.line); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fillStyle = css(L.dark); c.fill();
    c.beginPath(); c.arc(-15, -16, 6.5, 0, TAU); c.fillStyle = css(L.white, .92); c.fill();
    c.restore();
    lids(); c.lineJoin = 'round'; c.lineWidth = 5.5; c.strokeStyle = css(L.line); c.stroke(); c.restore();
  }
  // The speaker: its cone moves by d with the air it pushes
  function speaker(c, K, x, y, k, d) {
    const L = K.L;
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = css(L.line); c.beginPath(); if (c.roundRect) c.roundRect(0, -38, 30, 76, 4); else c.rect(0, -38, 30, 76); c.fill();
    c.beginPath(); c.moveTo(30, -24); c.lineTo(64 + d, -68); c.lineTo(64 + d, 68); c.lineTo(30, 24); c.closePath(); c.fillStyle = css(L.spot); c.fill();
    c.restore();
  }
  function ear(c, K, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = css(K.L.line);
    c.beginPath(); c.moveTo(0, -28); c.bezierCurveTo(50, -58, 75, 4, 48, 34); c.bezierCurveTo(36, 48, 30, 54, 26, 72); c.stroke();
    c.beginPath(); c.moveTo(16, -6); c.bezierCurveTo(36, -14, 44, 10, 30, 22); c.stroke();
    c.restore();
  }
  // The air's molecules at rest: a loose grid, the same every time (kept per strip). k: under 1, a
  // finer grid of smaller molecules, for a thin strip
  const AIR = {};
  function airPts(x0, x1, y0, y1, k) {
    const key = [x0, x1, y0, y1].join(',');
    if (AIR[key]) return AIR[key];
    const R = W.rng(4), cols = Math.round((x1 - x0) / (15.6 * k)), rows = Math.round((y1 - y0) / (16.4 * k)), dx = (x1 - x0) / cols, dy = (y1 - y0) / rows, out = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out.push([x0 + (i + .5) * dx + (R() - .5) * 6 * k, y0 + (j + .5) * dy + (R() - .5) * 12 * k]);
    return AIR[key] = out;
  }
  // A plain wave: the pen line over its wash, its ends fading
  function penWave(c, K, pts, ym, amp, x0, x1, w) {
    const L = K.L, f = Math.min(46, (x1 - x0) * .12), fade = col => ({ color: col, x0: x0, x1: x1, f0: f, f1: f });
    K.fillWave(c, pts, ym, fade(L.wash), amp); K.line(c, pts, { w: w || 9, paint: fade(L.line) });
  }
  const midline = (c, K, x0, x1, y, a) => K.line(c, [[x0, y], [x1, y]], { w: 2.5, color: K.L.muted, dash: [2, 10], a: a });

  // A light wave from its light to an eye. st: nm, amp, ph, front (how far it has slid out of the
  // light, 0 to 1), src, eyeA, lit (the eye has the light, 0 to 1)
  function lightRow(c, K, g, st) {
    const L = K.L, lam = lerp(g.lam[0], g.lam[1], (st.nm - 400) / 300), rgb = wl2rgb(st.nm);
    const front = lerp(g.x0, g.x1, st.front == null ? 1 : st.front), f = Math.min(46, (g.x1 - g.x0) * .12);
    if (front - g.x0 > 4) {
      const pts = wave(g.x0, front, g.ym, st.amp * g.A, lam, st.ph || 0), paint = { color: glow(L, rgb, st.amp), x0: g.x0, x1: front, f0: f, f1: f * 1.13 };
      K.fillWave(c, pts, g.ym, paint, st.amp * g.A); K.line(c, pts, { w: 9, paint: paint });
    }
    sun(c, K, g.sx, g.ym, g.sr, st.src == null ? 1 : st.src, true, rgb, st.amp);
    eye(c, K, g.ex, g.ym, g.ek, rgb, st.amp * (st.lit == null ? 1 : st.lit), st.eyeA == null ? 1 : st.eyeA);
  }
  // A sound wave from a speaker to an ear, and its graph. st: wl, amp, ph, reach (how far the first
  // sound has spread, 0 to 1), graph (how much of the graph is drawn, 0 to 1). Returns what the
  // measuring marks need.
  function soundRow(c, K, g, st) {
    const L = K.L, lam = lerp(g.lam[0], g.lam[1], st.wl), x0 = g.x0, x1 = g.x1, ph = st.ph || 0;
    const reach = st.reach == null ? 1 : st.reach, front = x0 + reach * (x1 - x0 + 110);
    const e = reach >= 1 ? () => 1 : x => ease((front - x) / 110);      // the first sound spreads out at the wave's own speed
    const D = st.amp * .9 * lam / TAU, phase = x => TAU * ((x - x0) / lam - ph), Ag = st.amp * (g.ga || 0);
    if (g.sp) speaker(c, K, g.sp.x, g.sp.y, g.sp.k, D * e(x0) * Math.sin(phase(x0)) * .7);
    const fine = g.fine || 1, air = airPts(x0, x1, g.ay0, g.ay1, fine), ar = 3.6 * (fine < 1 ? .5 + .5 * fine : 1);
    c.beginPath();
    for (let i = 0; i < air.length; i++) { const x = air[i][0], xx = x + D * e(x) * Math.sin(phase(x)); c.moveTo(xx + ar, air[i][1]); c.arc(xx, air[i][1], ar, 0, TAU); }
    c.fillStyle = css(L.line); c.fill();
    if (g.ear) ear(c, K, g.ear.x, g.ear.y, g.ear.k);
    const gp = st.graph || 0;
    if (gp > 0 && g.gy) {
      const tip = lerp(x0, x1, gp), pts = [];
      midline(c, K, x0, tip, g.gy);
      for (let x = x0; x <= tip; x += 3) pts.push([x, g.gy + Ag * e(x) * Math.cos(phase(x))]);
      penWave(c, K, pts, g.gy, Ag, x0, tip, 8);
    }
    return { lam: lam, Ag: Ag, ph: ph };
  }

  /* ---------- 1. The parts of a wave ---------- */
  // st: wl, amp (0 to 1), dots, brk, lWl, arr, lAmp (each mark's progress), ask (the bracket's
  // label is a question mark: the quick check)
  W.drawParts = function (c, K, st) {
    const L = K.L, g = geo(K.G).parts, lam = lerp(g.lam[0], g.lam[1], st.wl), amp = lerp(g.amp[0], g.amp[1], st.amp), ym = g.ym, xp = g.xp;
    midline(c, K, g.x0, g.x1, ym);
    penWave(c, K, wave(g.x0, g.x1, ym, amp, lam, (xp - g.x0) / lam), ym, amp, g.x0, g.x1);
    const yb = ym - amp - 36;
    if (st.dots > 0) [xp, xp + lam].forEach(function (x) { K.dot(c, x, ym - amp, 8 * st.dots, L.spot); });
    K.bracket(c, xp, xp + lam, yb, st.brk || 0, L.spot);
    K.text(c, st.ask ? '?' : 'Wavelength', xp + lam / 2, yb - 26, { a: st.lWl || 0, size: st.ask ? 30 : 22 });
    K.varrow(c, xp + 2 * lam, ym, ym - amp + 13, st.arr || 0, L.sun);
    K.text(c, 'Amplitude', xp + 2 * lam, ym - amp - 26, { a: st.lAmp || 0, size: 22 });
  };

  /* ---------- 2. Light and sound, on their way to an eye and an ear ---------- */
  // st: nm, lamp, lph, lf, lit; wl, samp, sph, reach
  W.drawIntro = function (c, K, st) {
    const L = K.L, g = geo(K.G).intro;
    lightRow(c, K, g.light, { nm: st.nm, amp: st.lamp, ph: st.lph, front: st.lf, lit: st.lit });
    K.text(c, 'Light', g.lightLab[0], g.lightLab[1], { size: 22, color: L.muted });
    soundRow(c, K, g.sound, { wl: st.wl, amp: st.samp, ph: st.sph, reach: st.reach });
    K.text(c, 'Sound', g.soundLab[0], g.soundLab[1], { size: 22, color: L.muted });
  };

  /* ---------- 3. Light ---------- */
  function cone(c) {
    c.beginPath(); c.moveTo(-14, 6); c.lineTo(-4, -32); c.quadraticCurveTo(0, -38, 4, -32); c.lineTo(14, 6); c.quadraticCurveTo(14, 26, 0, 26); c.quadraticCurveTo(-14, 26, -14, 6); c.closePath();
  }
  // The outline of a cone that responds: white, with a thin dark edge so it shows on any background. Kept as
  // one picture (60 x 100 units around the cone), so its two lines fade as one
  let ring = null;
  function outline(c, L) {
    const m = c.getTransform(), k = Math.ceil(Math.hypot(m.a, m.b) * 4) / 4, key = [k, css(L.dark), css(L.white)].join();
    if (ring && ring.key === key) return ring.cv;
    const cv = document.createElement('canvas'), o = cv.getContext('2d');
    cv.width = Math.ceil(60 * k); cv.height = Math.ceil(100 * k);
    o.setTransform(cv.width / 60, 0, 0, cv.height / 100, 0, 0); o.translate(30, 56); o.lineJoin = 'round';
    cone(o); o.lineWidth = 19; o.strokeStyle = css(L.dark); o.stroke(); o.lineWidth = 14; o.strokeStyle = css(L.white); o.stroke();
    o.globalCompositeOperation = 'destination-out'; o.fill(); o.lineWidth = 3; o.stroke();      // the cone itself shows through
    ring = { key: key, cv: cv };
    return cv;
  }
  // st: nm, amp, ph, front, lit, read (the words for what is seen), spec (the spectrum), cones,
  // flash (the key moment's ring at the eye, 0 to 1)
  W.drawLight = function (c, K, st) {
    const L = K.L, g = geo(K.G).light, R = g.read, lit = st.lit == null ? 1 : st.lit;
    lightRow(c, K, g, st);
    K.ring(c, g.ex, g.ym, 60 * g.ek, 150 * g.ek, st.flash || 0, L.sun);
    K.text(c, 'What you see', R.align ? R.x : g.ex, g.ym - 86 * g.ek - (K.G.narrow ? 8 : 0), { color: L.muted, size: 18, align: R.align, a: st.eyeA == null ? 1 : st.eyeA });
    const ra = st.read == null ? lit : st.read, t1 = 'Color: ' + W.hue(st.nm), t2 = 'Brightness: ' + W.bright(st.amp);
    K.text(c, t1, R.x, R.y, { a: ra, size: 20, align: R.align }); K.text(c, t2, R.x, R.y + R.dy, { a: ra, size: 20, align: R.align });
    const sa = st.spec || 0, S = g.spec;
    if (sa > 0) {
      const gr = c.createLinearGradient(S.x0, 0, S.x1, 0);
      for (let i = 0; i <= 30; i++) gr.addColorStop(i / 30, css(L.tint(wl2rgb(400 + i * 10))));
      c.save(); c.globalAlpha *= sa; c.fillStyle = gr; c.beginPath(); if (c.roundRect) c.roundRect(S.x0, S.y, S.x1 - S.x0, S.h, 6); else c.rect(S.x0, S.y, S.x1 - S.x0, S.h); c.fill();
      const mx = lerp(S.x0, S.x1, (st.nm - 400) / 300);
      c.beginPath(); c.moveTo(mx, S.y - 4); c.lineTo(mx - 11, S.y - 22); c.lineTo(mx + 11, S.y - 22); c.closePath(); c.fillStyle = css(L.text); c.fill(); c.restore();
      K.line(c, [[mx, S.y - 4], [mx, S.y + S.h + 6]], { w: 3.5, color: L.text, a: sa });
      K.text(c, 'Short wavelength', S.x0, S.y + S.h + 26, { align: 'left', size: 18, color: L.muted, a: sa });
      K.text(c, 'Long wavelength', S.x1, S.y + S.h + 26, { align: 'right', size: 18, color: L.muted, a: sa });
    }
    const ca = st.cones || 0, C = g.cone;
    if (ca > 0) {
      const at = nm => lerp(S.x0, S.x1, (nm - 400) / 300);
      CONES.forEach(function (cn) {
        const x = at(cn.at), r = coneResp(st.nm, cn) * lit;
        c.save(); c.globalAlpha *= ca; c.translate(x, C.y); c.scale(C.k, C.k);
        if (r > .01) { c.save(); c.globalAlpha *= r; K.over(c, function (k) { k.drawImage(outline(k, L), -30, -56, 60, 100); }); c.restore(); }      // it responds
        cone(c); c.lineJoin = 'round'; c.fillStyle = css(L.tint(wl2rgb(cn.at))); c.fill(); if (!L.solid) { c.lineWidth = 3.5; c.strokeStyle = css(L.dark); c.stroke(); } c.restore();
        K.text(c, cn.name, x, C.y + 26 * C.k + 27, { a: ca, size: 19 });
      });
      K.text(c, 'The three kinds of cones', (at(CONES[0].at) + at(CONES[2].at)) / 2, C.cap, { a: ca, size: 18, color: L.muted });
    }
  };
  W.cones = nm => CONES.map(cn => coneResp(nm, cn));

  /* ---------- 4. Match a light ---------- */
  // st: goal { nm, amp }, nm, amp, ph, m (seconds since they matched; 0 or less: not yet)
  W.drawMatch = function (c, K, st) {
    const L = K.L, g = geo(K.G).match, rgb = wl2rgb(st.nm), G2 = st.goal, m = st.m || 0;
    K.text(c, 'Make this', g.xa, g.lab, { color: L.muted, size: 19 }); K.text(c, 'Your light', g.xb, g.lab, { color: L.muted, size: 19 });
    disc(c, K, g.xa, g.y, g.r, wl2rgb(G2.nm), G2.amp); disc(c, K, g.xb, g.y, g.r, rgb, st.amp);
    K.text(c, W.lightName(G2.nm, G2.amp), g.xa, g.name, { size: 19 });
    K.text(c, W.lightName(st.nm, st.amp), g.xb, g.name, { size: 19 });
    if (m > 0) {             // the key moment: a ring from each light, meeting at the check
      [g.xa, g.xb].forEach(function (x) { K.ring(c, x, g.y, g.r + 8, g.r + 158, m / .8); });
      K.check(c, (g.xa + g.xb) / 2, g.y, m, K.G.narrow ? 28 : 38);
    }
    const lam = lerp(g.lam[0], g.lam[1], (st.nm - 400) / 300), pts = wave(g.x0, g.x1, g.ym, st.amp * g.A, lam, st.ph || 0);
    const paint = { color: glow(L, rgb, st.amp), x0: g.x0, x1: g.x1, f0: 52, f1: 52 };
    K.fillWave(c, pts, g.ym, paint, st.amp * g.A); K.line(c, pts, { w: 9, paint: paint });
  };

  /* ---------- 5. Sound ---------- */
  // Where the measuring marks stand: on bunch number n and the next one. pickBunch picks n: a pair
  // near the middle, inside the air at any wavelength it is then given; ahead: how many waves
  // will still pass before the wave has stopped. While a pair is marked, a new wavelength comes with a new
  // phase (holdBunch), so its first bunch stays where it is and the others move.
  const lamOf = (g, wl) => lerp(g.lam[0], g.lam[1], wl);
  function pickIn(g, lam, ph) { return Math.ceil((Math.min(g.x0 + .3 * (g.x1 - g.x0), g.x1 - 2 * lam - 10) - g.x0) / lam - ph - .5); }
  W.pickBunch = (wl, ph, ahead) => pickIn(GEO.wide.sound, lamOf(GEO.wide.sound, wl), ph + (ahead || 0));
  W.holdBunch = (ph, n, wl0, wl1) => (ph + .5 + n) * lamOf(GEO.wide.sound, wl0) / lamOf(GEO.wide.sound, wl1) - .5 - n;
  function bunches(g, r, n) {
    const xa = g.x0 + r.lam * (r.ph + .5 + (n == null ? pickIn(g, r.lam, r.ph) : n));
    return [xa, xa + r.lam];
  }
  // st: wl, amp, ph, reach, graph, gLab (the graph's two labels), meas (the measuring marks: guides,
  // the two dashed lines from the bunches down to the graph's peaks, can be left out), n (the marked bunch: bunches()), brk, lWl,
  // arr, lAmp, readP, readL (the words for what is heard), m (seconds since a match)
  W.drawSound = function (c, K, st) {
    const L = K.L, g = geo(K.G).sound, r = soundRow(c, K, g, st), gp = st.graph || 0, la = (st.gLab == null ? 1 : st.gLab) * gp;
    if (la > 0) {
      if (g.side) { K.text(c, 'Bunched up', g.x0 - 14, g.gy - 62, { align: 'right', size: 17, color: L.muted, a: la }); K.text(c, 'Spread out', g.x0 - 14, g.gy + 62, { align: 'right', size: 17, color: L.muted, a: la }); }
      else { K.text(c, 'Bunched up', 10, g.gy - g.ga - 27, { align: 'left', size: 17, color: L.muted, a: la }); K.text(c, 'Spread out', 10, g.gy + g.ga + 28, { align: 'left', size: 17, color: L.muted, a: la }); }
    }
    const m = st.meas || 0;
    if (m > .01) {
      const b = bunches(g, r, st.n), xa = b[0], xb = b[1], ga = m * (st.guides == null ? 1 : st.guides), brk = st.brk || 0, lWl = st.lWl || 0;
      // The bracket spans two of the graph's peaks, its name above it. Where the name is wider than the bracket,
      // the dashed lines stop above the name
      const yb = g.gy - r.Ag - 28, end = lerp(g.gy - r.Ag - 9, yb - 14, brk), name = K.width(c, 'Wavelength', 21), fits = Math.max(1 - lWl, clamp((xb - xa - name - 12) / 16));
      let yn = yb - 27;
      if (!g.side) {         // on a phone it goes up a line when it would stand right beside the graph's own label
        const near = clamp((10 + K.width(c, 'Bunched up', 17) + 50 - ((xa + xb) / 2 - name / 2)) / 16);
        yn = lerp(yn, Math.min(yn, g.gy - g.ga - 58), near);
      }
      [xa, xb].forEach(function (x) {
        K.line(c, [[x, g.ay0 - 8], [x, yn - 18]], { w: 2.5, color: L.spot, dash: [7, 8], a: ga, cap: 'butt' });
        c.save(); c.lineDashOffset = yn - 18 - (g.ay0 - 8);      // the dashes carry on where the first part ends
        K.line(c, [[x, yn - 18], [x, end]], { w: 2.5, color: L.spot, dash: [7, 8], a: ga * fits, cap: 'butt' });
        c.restore();
      });
      c.save(); c.globalAlpha *= m;
      K.bracket(c, xa, xb, yb, brk, L.spot); K.text(c, 'Wavelength', (xa + xb) / 2, yn, { a: lWl, size: 21 });
      K.varrow(c, xb, g.gy, g.gy - r.Ag + 6, st.arr || 0, L.sun);
      if (st.guides === 0) K.text(c, 'Amplitude', xb, g.gy - r.Ag - 24, { a: st.lAmp || 0, size: 21 });
      else K.text(c, 'Amplitude', xb, g.gy + r.Ag + 26, { a: st.lAmp || 0, size: 21 });      // under the wave: the bracket is above
      c.restore();
    }
    const cx = (g.x0 + g.x1) / 2;
    K.text(c, 'Pitch: ' + W.pitch(st.wl), cx - 16, g.read, { size: 20, a: st.readP || 0, align: 'right' });
    K.text(c, 'Loudness: ' + W.loud(st.amp), cx + 16, g.read, { size: 20, a: st.readL || 0, align: 'left' });
    if (st.m > 0) {            // the key moment: a check between the air and the graph, with a ring of its own
      const y = g.ok[0], r = g.ok[1];
      K.ring(c, cx, y, r, r + 22, (st.m - .45) / .8, L.sun); K.check(c, cx, y, st.m, r);
    }
  };
  W.bunches = (G, st) => { const g = geo(G).sound; return bunches(g, { lam: lamOf(g, st.wl), ph: st.ph || 0 }, st.n); };

  /* ---------- 6. Two sound waves ---------- */
  // st: waves [{ wl, amp, ph }, { … }], tags ['Lower pitch', 'Higher pitch'], tagA (their fade),
  // on [0 to 1, 0 to 1]: how strongly each is picked out (its tone is playing)
  W.drawPair = function (c, K, st) {
    const L = K.L, g = geo(K.G).pair;
    g.panels.forEach(function (p, i) {
      const w = st.waves[i], on = st.on ? st.on[i] : 0;
      soundRow(c, K, { x0: p.x0, x1: p.x1, ay0: p.ay0, ay1: p.ay1, gy: p.gy, ga: p.ga, lam: g.lam, fine: p.fine }, { wl: w.wl, amp: w.amp, ph: w.ph, graph: 1 });
      K.text(c, 'Wave ' + 'AB'[i], p.lab[0], p.lab[1], { size: 24, align: p.lab[2] });
      if (st.tags) K.text(c, st.tags[i], p.tag[0], p.tag[1], { size: 21, align: p.tag[2], a: (st.tagA || 0) * (.45 + .55 * Math.max(on, st.rest == null ? 1 : st.rest)) });
      if (on > 0) { c.save(); c.globalAlpha *= on * .9; K.line(c, [[p.x0, p.gy + p.ga + 16], [p.x1, p.gy + p.ga + 16]], { w: 5, color: L.spot }); c.restore(); }
    });
  };

  /* ---------- 7. Two plain waves, standing still (the quick check) ---------- */
  // st: rows [{ wl, amp }, { … }]
  W.drawRows = function (c, K, st) {
    const g = geo(K.G).rows;
    st.rows.forEach(function (r, i) {
      const ym = g.ys[i], lam = lerp(g.lam[0], g.lam[1], r.wl), amp = r.amp * g.A;
      midline(c, K, g.x0, g.x1, ym);
      penWave(c, K, wave(g.x0, g.x1, ym, amp, lam, .25), ym, amp, g.x0, g.x1);
      K.text(c, 'AB'[i], g.lx, ym, { size: 34 });
    });
  };

  /* ---------- 8. Two properties, two senses ---------- */
  // st: frame (the headings and empty cells, 0 to 1), cells [color, brightness, pitch, loudness] (0 to 1 each)
  W.drawTable = function (c, K, st) {
    const L = K.L, g = geo(K.G).table, fa = st.frame == null ? 1 : st.frame, nar = K.G.narrow;
    const COLS = [['Wavelength', L.spot], ['Amplitude', L.sun]], ROWS = ['Light', 'Sound'];
    COLS.forEach(function (h, i) {
      const x = g.cx[i] + g.cw / 2, tw = nar ? 64 : 74;
      K.text(c, h[0], x, g.head, { size: 24, a: fa });
      K.line(c, [[x - tw, g.head + (nar ? 22 : 24)], [x + tw, g.head + (nar ? 22 : 24)]], { w: 5, color: h[1], a: fa });
    });
    ROWS.forEach(function (t, j) { K.text(c, t, g.side, g.cy[j] + g.ch / 2, { size: 24, a: fa }); });
    const cell = function (i, j, a, word, lo, hi, art) {
      const x = g.cx[i], y = g.cy[j], w = g.cw - 14, h = g.ch - 14, mx = x + w / 2;
      c.save(); c.globalAlpha *= fa * (.35 + .65 * a); c.lineWidth = 3; c.strokeStyle = css(L.line); c.setLineDash(a > .5 ? [] : [6, 8]);
      c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 14); else c.rect(x, y, w, h); c.stroke(); c.restore();
      if (a <= 0) return;
      c.save(); c.globalAlpha *= a;
      K.text(c, word, mx, y + (nar ? 40 : 44), { size: 27 });
      art(x + 26, x + w - 26, y + h * .56, nar ? 26 : 30);
      // The words at the art's two ends: one line each, or a list of lines
      [[lo, x + 22, 'left'], [hi, x + w - 22, 'right']].forEach(function (e) {
        const ls = [].concat(e[0]);
        ls.forEach(function (t, k) { K.text(c, t, e[1], y + h - (nar ? 24 : 28) - (ls.length - 1 - k) * 25, { size: 17, align: e[2], color: L.muted, keep: false }); });
      });
      c.restore();
    };
    const A = st.cells || [0, 0, 0, 0];
    // Each column's art runs the same way: short to long wavelength, low to high amplitude (on a
    // phone the sound cells' end words take two lines)
    cell(0, 0, A[0], 'Color', 'Short', 'Long', function (xa, xb, y, s) {
      const gr = c.createLinearGradient(xa, 0, xb, 0);
      for (let i = 0; i <= 30; i++) gr.addColorStop(i / 30, css(L.tint(wl2rgb(400 + i * 10))));
      c.fillStyle = gr; c.beginPath(); if (c.roundRect) c.roundRect(xa, y - s * .45, xb - xa, s * .9, 6); else c.rect(xa, y - s * .45, xb - xa, s * .9); c.fill();
    });
    cell(1, 0, A[1], 'Brightness', 'Low', 'High', function (xa, xb, y, s) {
      for (let i = 0; i < 4; i++) {
        c.beginPath(); c.arc(lerp(xa + s * .7, xb - s * .7, i / 3), y, s * .62, 0, TAU);
        c.fillStyle = css(mix(L.dark, L.sun, .12 + .88 * i / 3)); c.fill(); c.lineWidth = 3; c.strokeStyle = css(L.line); c.stroke();
      }
    });
    cell(0, 1, A[2], 'Pitch', nar ? ['Short:', 'high'] : 'Short: high', nar ? ['Long:', 'low'] : 'Long: low', function (xa, xb, y, s) {
      const pts = []; let ph = 0;      // the wavelength grows from left to right
      for (let x = xa; x <= xb; x += 2) { const lam = lerp(16, 86, Math.pow((x - xa) / (xb - xa), 1.4)); ph += 2 / lam; pts.push([x, y - s * .8 * Math.cos(TAU * ph)]); }
      K.line(c, pts, { w: 5 });
    });
    cell(1, 1, A[3], 'Loudness', nar ? ['Low:', 'soft'] : 'Low: soft', nar ? ['High:', 'loud'] : 'High: loud', function (xa, xb, y, s) {
      const pts = [];                    // the amplitude grows from left to right
      for (let x = xa; x <= xb; x += 2) { const u = (x - xa) / (xb - xa); pts.push([x, y - s * lerp(.12, 1, u) * Math.cos(TAU * (x - xa) / 38)]); }
      K.line(c, pts, { w: 5 });
    });
  };

  /* ---------- The legends' swatches: each a small piece of the picture, in the look ---------- */
  W.chip = function (cv, kind, L) {
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 72, 48);
    c.fillStyle = css(L.paper); c.fillRect(0, 0, 72, 48);
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (kind === 'wl') { c.strokeStyle = css(L.spot); c.lineWidth = 7; c.beginPath(); c.moveTo(12, 12); c.lineTo(12, 36); c.moveTo(12, 24); c.lineTo(60, 24); c.moveTo(60, 12); c.lineTo(60, 36); c.stroke(); }
    if (kind === 'amp') { c.strokeStyle = css(L.sun); c.lineWidth = 7; c.beginPath(); c.lineWidth = 6; c.moveTo(36, 41); c.lineTo(36, 7); c.moveTo(26, 16); c.lineTo(36, 6); c.lineTo(46, 16); c.moveTo(26, 32); c.lineTo(36, 42); c.lineTo(46, 32); c.stroke(); }
    if (kind === 'mid') { c.strokeStyle = css(L.muted); c.lineWidth = 6; c.setLineDash([2, 13]); c.beginPath(); c.moveTo(8, 24); c.lineTo(66, 24); c.stroke(); c.setLineDash([]); }
    if (kind === 'air') { c.fillStyle = css(L.line); [[14, 14], [30, 30], [44, 12], [56, 34], [18, 38], [62, 16]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 5.5, 0, TAU); c.fill(); }); }
  };
})();
