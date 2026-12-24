/* Skewed Distributions — the stage: the neon palettes and a histogram built from glowing dots,
 * one dot per score, drawn on a canvas. Sets window.APPSYCH_SKEW (the activity's one namespace).
 * The lesson (lesson.js) and Explore (script.js) each make their own with APPSYCH_SKEW.createStage().
 *
 * APPSYCH_SKEW.palette      .key, .list, .set(key), .css(key), .rampCss(), .onChange(fn): the same five palettes as Normal
 *                           Distributions
 * APPSYCH_SKEW.ramp(t, a)   a palette color as CSS, t from 0 (short bar) to 1 (tall bar)
 * APPSYCH_SKEW.sample(gen, n, seed)   n values from gen(rand), spread evenly through the shape (a
 *                           stratified draw: the shape stays close to the intended one)
 * APPSYCH_SKEW.createStage({ wrap, canvas, rand, height(W), announce(text), onGrab(), onKey(e) })
 * (onGrab: a drag or a key has begun, so the lesson can wake; onKey: the owner's own keys on the
 * stage, tried first; true if it used the key) returns
 *   set(cfg, { instant, hold })   a new picture. cfg: lo, hi (the axis), b0, bw (the first bin's left
 *                   edge and the bins' width), values, build ('rain': dots fall into their bars;
 *                   'race': they run from the left edge to their value, then fall; 'place': they
 *                   are there at once), rainMs, raceMs, measures (those this picture may show, of
 *                   'mode', 'median', 'mean'), fmt(v) (a value on a label), tick(v), ticks (a list,
 *                   else worked out), axis (the title under it), title and count (for the canvas's
 *                   label), cats (names: a category axis), gap (the gap between bars, as a share
 *                   of a bar), pixelBins (a dot plot with no fixed bins, for the town), you (one
 *                   more score, marked "You"), mini (a small picture with short labels), short
 *                   (labels without values), pMax (the largest dot pitch), room (how much of the
 *                   plot's height bars may fill), flash (the race starts from a light),
 *                   draggable, dragOnly (the one dot that can be dragged, by index), handles
 *                   (a handle under each bar moves the whole bar), snap (a dragged score's step).
 *                   instant: the dots are in place at once. hold: nothing falls until go().
 *   go()            start the build (after hold)
 *   reveal(name, on, instant)   fade in or out 'mode' (the tallest bar outlined in white, with
 *                   its label on top of the bar), 'median' (a dashed line with the count on each
 *                   side, and the dots in two colors), 'mean' (a pivot under the axis: the balance
 *                   point; it starts at the median and slides out) or 'you' (the "You" dot's label)
 *   curve(on, instant)   a smooth curve over the bars, drawn in from the left; dots(on, instant)
 *                   fades the dots and bars out or in, leaving only the curve (filled faintly),
 *                   with the mode marked by a line to the curve's peak; peak() is that score
 *   show            { mode, line, split, mean, trails }: Explore's Show boxes; colorBy 'count' or 'sd'
 *   overlay         fn(ctx, kit) drawn over the dots each frame (the lesson's arrows and labels);
 *                   kit: { G, xOf, pill, barTop(v), colors, font }
 *   tick(dt)        advance by dt ms and draw what changed; true while something is moving. The
 *                   owner calls it every frame (the lesson player's clock, or Explore's), so a
 *                   pause stops the dots too.
 *   addHer()        the billionaire (pixelBins): she streaks off to the right while the view zooms
 *                   out to follow, then the view slides back; onPhase('done') when it ends
 *   addPoint(v), values(), measures() ({ N, mean, med, modes, sd, skew, half }), modeValue(),
 *   settled(), skip() (finish the build now), select(i), setValue(i, v), touch(), resize(), recolor()
 *   onChange(M)     after a score changes (a drag, a key, a new point); onRelease(M) when a drag
 *                   ends or a key has moved a score; onSettle() once every dot has landed
 *
 * How it is drawn:
 * - While dots fall, a bar fills row by row in the order they arrive, so nothing jumps; once all
 *   have landed, each bar's dots are sorted by value into the same slots (relayout), so the
 *   median's two colors sit on the right sides of its line. The bar's outline doesn't change and
 *   its dots share a color then, so the sort can't be seen.
 * - The mode is a still white outline.
 * - The curve is colored by height like the bars, with a dark edge so it reads over the dots.
 * - The median's sides are by rank, not position (ties broken by id), so the counts are equal.
 * - The billionaire's streak is kept as values, not pixels, so it stretches back toward the town
 *   as the view zooms out.
 * - Painting is most of a frame: bars glow with two wide faint strokes instead of shadowBlur, dot
 *   glows are sprites drawn once per color and size, and cores and trails are batched by color.
 * - Text sizes (real pixels): labels 14, axis numbers 13 (12 and 11 in a mini picture).
 * - Resizing: the owner watches the wrap's width only and calls resize() one frame later.
 */
(function () {
  'use strict';
  const SK = window.APPSYCH_SKEW = window.APPSYCH_SKEW || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  SK.clamp = clamp; SK.mulberry32 = mulberry32; SK.gauss = gauss;
  const cssVar = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  SK.cssVar = cssVar;

  /* ---------- Palette (Normal Distributions' five, from the same --neon-* colors) ---------- */
  const PRESETS = {
    aurora: { label: 'Aurora', mix: [['violet', 75], ['blue', 35], ['aqua', 10], ['green', 45]] },
    citrus: { label: 'Citrus', mix: [['aqua', 70], ['green', 30], ['yellow', 35], ['orange', 50]] },
    ultra: { label: 'Ultraviolet', mix: [['blue', 75], ['violet', 35], ['magenta', 30], ['pink', 45]] },
    orchid: { label: 'Orchid', mix: [['blue', 70], ['violet', 40], ['magenta', 45]] },
    neon: { label: 'Neon rainbow', mix: [['blue', 80], ['green', 70], ['yellow', 60], ['orange', 50], ['pink', 40], ['magenta', 30]] }
  };
  const BLEND = 0.65, WHITE = [255, 255, 255];
  const neon = id => cssVar('--neon-' + id);
  function hexRgb(h) { const v = parseInt(String(h).replace('#', ''), 16); return isNaN(v) ? [255, 255, 255] : [v >> 16 & 255, v >> 8 & 255, v & 255]; }
  let ACTIVE = [];
  const palFns = [], rampCache = new Map();
  function buildStops(key) {
    const mix = PRESETS[key].mix, W = mix.reduce((a, m) => a + m[1], 0);
    let s = 0;
    ACTIVE = mix.map(m => { const w = m[1] / W, o = { rgb: hexRgb(neon(m[0])), s: s, e: s + w, m: s + w / 2 }; s += w; return o; });
    rampCache.clear();
  }
  function mixRGB(u) {
    const A = ACTIVE, L = A.length - 1;
    if (!L || u <= A[0].m) return A[0].rgb;
    if (u >= A[L].m) return A[L].rgb;
    let i = 0; while (u > A[i + 1].m) i++;
    const a = A[i], b = A[i + 1], f = (u - a.m) / (b.m - a.m), fb = (a.e - a.m) / (b.m - a.m);
    const g = f < fb ? 0.5 * Math.max(0, 1 - (fb - f) / (BLEND * fb)) : 0.5 + 0.5 * Math.min(1, (f - fb) / (BLEND * (1 - fb)));
    return a.rgb.map((v, j) => Math.round(v + (b.rgb[j] - v) * g));
  }
  // Quantized to 24 steps so dots can be batched by color
  function rampRGB(t) { const q = Math.round(clamp(t, 0, 1) * 24); let c = rampCache.get(q); if (!c) { c = mixRGB(q / 24); rampCache.set(q, c); } return c; }
  const rgba = (c, a) => a === undefined ? 'rgb(' + c + ')' : 'rgba(' + c + ',' + a + ')';
  const mixC = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const logT = (c, max) => max <= 1 ? 1 : Math.log(Math.max(1, c)) / Math.log(max);
  SK.rampRGB = rampRGB;
  SK.ramp = (t, a) => rgba(rampRGB(t), a);
  // The median's two sides: the two ends of the palette
  const leftRGB = () => rampRGB(0.1), rightRGB = () => rampRGB(0.95);
  SK.sides = () => [rgba(leftRGB()), rgba(rightRGB())];
  SK.palette = {
    key: 'ultra',
    list: Object.keys(PRESETS).map(k => ({ key: k, label: PRESETS[k].label })),
    set: function (key) { if (!PRESETS[key]) key = 'ultra'; this.key = key; buildStops(key); palFns.forEach(fn => fn(key)); },
    css: function (key) {
      const mix = PRESETS[key].mix, W = mix.reduce((a, m) => a + m[1], 0);
      let s = 0;
      return 'linear-gradient(90deg,' + mix.map(m => { const at = (s + m[1] / 2) / W * 100; s += m[1]; return neon(m[0]) + ' ' + at.toFixed(1) + '%'; }).join(',') + ')';
    },
    rampCss: () => 'linear-gradient(90deg,' + Array.from({ length: 13 }, (_, i) => SK.ramp(i / 12)).join(',') + ')',
    onChange: fn => palFns.push(fn)
  };
  buildStops('ultra');

  /* ---------- Made-up data ---------- */
  SK.sample = function (gen, n, seed) {
    const g = mulberry32((seed >>> 0) ^ 0x5BD1E995), r = mulberry32((seed >>> 0) + 977), big = [];
    for (let i = 0; i < 12000; i++) big.push(gen(g));
    big.sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < n; i++) { const p = (i + 0.15 + 0.7 * r()) / n; out.push(big[Math.min(big.length - 1, Math.floor(p * big.length))]); }
    return out;
  };
  // Mean, median, modal bins, standard deviation and skewness of a list of values
  SK.stats = function (vals, b0, bw, nb) {
    const N = vals.length;
    if (!N) return null;
    const s = vals.slice().sort((a, b) => a - b), h = Math.floor(N / 2);
    let sum = 0; s.forEach(v => { sum += v; });
    const mean = sum / N, med = N % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
    let m2 = 0, m3 = 0; s.forEach(v => { const d = v - mean; m2 += d * d; m3 += d * d * d; });
    m2 /= N; m3 /= N;
    let modes = [];
    if (bw) {
      const cnt = new Array(nb).fill(0);
      s.forEach(v => { cnt[clamp(Math.floor((v - b0) / bw), 0, nb - 1)]++; });
      const mx = Math.max.apply(null, cnt);
      modes = cnt.map((c, k) => c === mx ? k : -1).filter(k => k >= 0);
    }
    return { N: N, mean: mean, med: med, modes: modes, half: h, sd: Math.sqrt(m2), skew: m2 > 0 ? m3 / Math.pow(m2, 1.5) : 0 };
  };

  const BILLION = 1e6, TOWN_EDGE = 420, FOCUS_HI = 25000;   // thousands of dollars
  const PHASE_MS = { streak: 9000, hold: 1200, focus: 1000 };   // streak: a steady pace (the view grows by the same factor every second)
  const GRAV = 0.0026;   // px per ms², falling dots
  const REV_MS = 450;    // a measure's fade
  const CURVE_MS = 1600; // the curve drawing in over the bars
  const FONT = '"Lato", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  SK.money = function (k) {   // k: thousands of dollars
    const trim = v => String(Math.round(v * 10) / 10);
    if (k === 0) return '$0';
    if (k < 1000) return '$' + Math.round(k) + 'k';
    if (k < 1e6) return '$' + trim(k / 1000) + 'M';
    return '$' + trim(k / 1e6) + 'B';
  };

  SK.createStage = function (o) {
    const canvas = o.canvas, ctx = canvas.getContext('2d'), wrap = o.wrap;
    const rand = o.rand || Math.random;
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const RM = () => reduced.matches;
    let S = null, parts = [], clock = 0, view = { lo: 0, hi: 1 }, order = 'arrival';
    let bins = [], pitch = 10, cols = 1, maxCount = 1;
    let started = false, t0 = 0, settleAt = null, sorted = false, M = null, meanD = null, medD = null;
    let phase = 'build', phaseAt = 0, her = null;
    let sel = null, dragP = null, stackDrag = null, barMode = false, hoverK = null, handles = [];
    let cv = { a: 0, to: 0, u: 0 }, dotsA = { a: 1, to: 1 }, kde = null;
    let rev = {}, CS = { mean: 0, sd: 1 }, G = { W: 0 }, C = {}, dirty = true, changed = false, statKey = '', annT = 0;
    const barH = new Map(), spriteCache = new Map();
    const self = {
      show: { mode: true, line: true, split: true, mean: true, trails: true }, colorBy: 'count',
      overlay: null, onChange: null, onRelease: null, onSettle: null, onPhase: null
    };

    /* ---------- Geometry ---------- */
    function layout() {
      const W = wrap.clientWidth || 600;
      const H = o.height ? o.height(W) : Math.round(clamp(W * 0.56, W < 500 ? 380 : 330, Math.max(W < 500 ? 380 : 340, Math.min(620, window.innerHeight - 220))));
      const mini = S && S.mini, pad = mini ? 12 : W < 500 ? 18 : 30;
      G = { W: W, H: H, L: pad, R: W - pad, top: mini ? 52 : 68, axisY: H - (mini ? 30 : 70), mini: mini, fs: mini ? 12 : W < 500 ? 13 : 14, fsS: mini ? 11 : W < 500 ? 12 : 13 };
      G.plotH = G.axisY - G.top;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      G.dpr = dpr;
      spriteCache.clear();
    }
    const xOf = v => G.L + (v - view.lo) / (view.hi - view.lo) * (G.R - G.L);
    const vOf = x => view.lo + (x - G.L) / (G.R - G.L) * (view.hi - view.lo);
    const nBins = () => Math.floor((S.hi - S.b0) / S.bw - 1e-9) + 1;
    const binIndex = v => clamp(Math.floor((v - S.b0) / S.bw), 0, nBins() - 1);
    const binCenter = k => S.b0 + (k + 0.5) * S.bw;
    const laneY = f => G.top + G.plotH * f;

    /* ---------- Stacking: each dot gets a slot in its bar ---------- */
    function relayout(ord) {
      if (ord) order = ord;
      if (!S) return;
      const list = parts.filter(p => p.st !== 'drag' && p.st !== 'streak');
      if (S.pixelBins) { layoutPixel(list); return; }
      const scale = (G.R - G.L) / (view.hi - view.lo), binPx = S.bw * scale, gap = S.gap ? binPx * S.gap : clamp(binPx * 0.12, 2, 8), nb = nBins();
      const by = Array.from({ length: nb }, () => []);
      list.forEach(p => { p.bin = binIndex(p.v); by[p.bin].push(p); });
      maxCount = Math.max.apply(null, [1].concat(by.map(a => a.length)));
      const avail = G.plotH * (S.room || 0.8), room = binPx - gap;
      let p = S.pMax || 16, Cn = 1;
      for (; p > 2; p -= 0.25) {
        Cn = Math.max(1, Math.floor(room / p));
        if (Cn === 1 && p > room && room >= 2) continue;
        if (Math.ceil(maxCount / Cn) * p <= avail) break;
      }
      pitch = p; cols = Cn;
      bins = by.map(function (arr, k) {
        const x0 = xOf(S.b0 + k * S.bw) + gap / 2, x1 = xOf(S.b0 + (k + 1) * S.bw) - gap / 2;
        return { k: k, c: arr.length, x0: x0, x1: x1, cx: (x0 + x1) / 2, n: 0 };
      });
      by.forEach(function (arr, k) {
        if (order === 'value') arr.sort((a, b) => a.v - b.v || a.id - b.id); else arr.sort((a, b) => a.arr - b.arr);
        // A bar's slots fill row by row, and are the same slots in both orders, so the bar's outline
        // never changes when its dots are sorted. Sorted by value, the dots take those slots column by
        // column (lower scores on the left); the "You" dot keeps the slot it landed in.
        const c = arr.length, used = Math.min(cols, c), ct = logT(c, maxCount);
        let slots = arr.map((q, s) => s);
        if (order === 'value') {
          const keep = arr.filter(q => q.you && q.slot != null && q.slot < c);
          slots = slots.filter(s => !keep.some(q => q.slot === s)).sort((a, b) => a % cols - b % cols || a - b);
          let n = 0;
          arr.forEach(q => { if (keep.indexOf(q) < 0) q.slot = slots[n++]; });
        } else arr.forEach((q, s) => { q.slot = s; });
        arr.forEach(function (q) {
          q.tx = bins[k].cx - used * p / 2 + (q.slot % cols + 0.5) * p;
          q.ty = G.axisY - (Math.floor(q.slot / cols) + 0.5) * p - 1;
          q.ct = ct;
        });
      });
    }
    // The town: a dot plot whose columns are a few pixels wide, so zooming out squeezes it into one column
    function layoutPixel(list) {
      const avail = G.plotH * (S.room || 0.8);
      let p = S.pMax || 12, cnt = new Map();
      for (let it = 0; it < 4; it++) {
        cnt = new Map();
        list.forEach(q => { q.bin = Math.floor((xOf(q.v) - G.L) / p); cnt.set(q.bin, (cnt.get(q.bin) || 0) + 1); });
        const m = Math.max.apply(null, [1].concat(Array.from(cnt.values())));
        if (m * p <= avail) break;
        p = Math.max(1.5, avail / m);
      }
      pitch = p; cols = 1; bins = [];
      maxCount = Math.max.apply(null, [1].concat(Array.from(cnt.values())));
      const by = new Map();
      list.forEach(q => { if (!by.has(q.bin)) by.set(q.bin, []); by.get(q.bin).push(q); });
      by.forEach(function (arr, k) {
        arr.sort((a, b) => a.v - b.v || a.id - b.id);
        const ct = logT(arr.length, maxCount);
        arr.forEach((q, s) => { q.tx = G.L + (k + 0.5) * p; q.ty = G.axisY - (s + 0.5) * p - 1; q.ct = ct; });
      });
    }

    /* ---------- A new picture ---------- */
    function newPart(v, i) { return { id: i, v: v, x: 0, y: 0, tx: 0, ty: 0, st: 'wait', t0: 0, vy: 0, rv: 0, lane: 0, trail: [], arr: i, landed: false, ct: 0.5, bin: 0 }; }
    function place() {
      parts.forEach(p => { if (p.st !== 'streak') { p.st = 'rest'; p.landed = true; p.trail = []; } });
      relayout('value'); sorted = true;
      parts.forEach(p => { if (p.st === 'rest') { p.x = p.tx; p.y = p.ty; } });
      started = true; settleAt = clock;
      if (S.pixelBins && phase === 'build') phase = 'town';
    }
    self.set = function (cfg, opt) {
      opt = opt || {};
      const wasMini = S && S.mini;
      S = cfg;
      if (!G.W || wasMini !== S.mini) layout();
      clock = 0; started = false; t0 = -1e9; settleAt = null; sorted = false; M = null; meanD = medD = null;
      phase = 'build'; phaseAt = 0; her = null; sel = null; dragP = null; stackDrag = null; barMode = false; hoverK = null;
      barH.clear(); rev = {}; statKey = ''; self.overlay = null; cv = { a: 0, to: 0, u: 0 }; dotsA = { a: 1, to: 1 }; kde = null;
      view = { lo: S.lo, hi: S.hi };
      const vals = S.values.slice();
      parts = vals.map(newPart);
      if (S.you != null) { const p = newPart(S.you, parts.length); p.you = true; parts.push(p); }
      canvas.classList.toggle('drag', !!S.draggable);
      canvas.style.cursor = '';
      relayout(S.build === 'place' ? 'value' : 'arrival');
      if (S.build === 'place' || opt.instant || RM()) place();
      else if (!opt.hold) self.go();
      if (S.draggable) sel = S.dragOnly != null ? parts[S.dragOnly] : parts.reduce((a, b) => b.v > a.v ? b : a);
      dirty = true; changed = true;
    };
    self.go = function () {
      if (started || !S) return;
      started = true; t0 = clock;
      if (RM()) { place(); dirty = true; return; }
      if (S.build === 'rain') {
        // Random arrival times; slots are reserved in arrival order
        const ts = parts.map(() => rand() * (S.rainMs || 2400)).sort((a, b) => a - b);
        for (let i = parts.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)), t = parts[i]; parts[i] = parts[j]; parts[j] = t; }
        parts.forEach((p, i) => { p.t0 = t0 + 150 + ts[i]; p.arr = i; p.jx = (rand() - 0.5) * 6; p.y0 = -8 - rand() * 40; });
      } else if (S.build === 'race') {
        // Everyone leaves the flash together; the fastest reach their bars first
        parts.slice().sort((a, b) => a.v - b.v || a.id - b.id).forEach((p, i) => { p.arr = i; });
        parts.forEach(p => { p.t0 = t0 + 700; p.lane = 0.05 + 0.3 * rand(); });
      }
      relayout('arrival');
      dirty = true;
    };
    self.skip = function () {
      if (!S) return;
      place(); dirty = true;
    };
    self.settled = () => sorted;
    self.reveal = function (name, on, instant) {
      const r = rev[name] || (rev[name] = { a: 0, to: 0 });
      r.to = on ? 1 : 0;
      if (instant || RM()) r.a = r.to;
      dirty = true;
    };
    // The smooth curve over the bars: it draws in from the left (CURVE_MS) and fades out. With the
    // dots off (dots(false)) only the curve is left, filled faintly, and the mode is marked at its peak.
    self.curve = function (on, instant) {
      if (on && cv.a === 0 && !cv.to) cv.u = 0;
      cv.to = on ? 1 : 0;
      if (on) cv.a = 1;
      if (instant || RM()) { cv.a = cv.to; cv.u = 1; }
      dirty = true;
    };
    self.dots = function (on, instant) { dotsA.to = on ? 1 : 0; if (instant || RM()) dotsA.a = dotsA.to; dirty = true; };
    self.peak = function () { const k = curveData(); return k ? k.peak : null; };
    // 'line' and 'split' are the median's two looks; both come with the median
    function alphaOf(m) {
      const key = m === 'line' || m === 'split' ? 'median' : m;
      if (!S || !rev[key]) return 0;
      if (key !== 'you' && ((S.measures || []).indexOf(key) < 0 || !self.show[m])) return 0;
      return rev[key].a;
    }

    self.addHer = function () {
      if (phase !== 'town') return false;
      her = newPart(TOWN_EDGE, parts.length);
      her.st = 'streak'; her.hist = []; her.ct = 1; her.her = true;
      parts.push(her);
      phase = 'streak'; phaseAt = clock;
      if (RM()) {
        her.v = BILLION; view.hi = FOCUS_HI; phase = 'done'; her.st = 'rest'; her.landed = true; relayout();
        parts.forEach(p => { p.x = p.tx; p.y = p.ty; });
        if (self.onPhase) self.onPhase('done');
      }
      dirty = true; changed = true;
      return true;
    };
    self.phase = () => phase;

    /* ---------- Update ---------- */
    function update(dt) {
      clock += dt;
      const ease = 1 - Math.exp(-dt / 70);
      let moving = false;
      for (const k in rev) {
        const r = rev[k];
        if (r.a !== r.to) { r.a = r.to > r.a ? Math.min(r.to, r.a + dt / REV_MS) : Math.max(r.to, r.a - dt / (REV_MS * 0.6)); moving = true; }
      }
      if (cv.to && cv.u < 1) { cv.u = Math.min(1, cv.u + dt / CURVE_MS); moving = true; }
      if (!cv.to && cv.a > 0) { cv.a = Math.max(0, cv.a - dt / 300); moving = true; }
      if (dotsA.a !== dotsA.to) { dotsA.a = dotsA.to > dotsA.a ? Math.min(1, dotsA.a + dt / 600) : Math.max(0, dotsA.a - dt / 600); moving = true; }
      const trails = self.show.trails && !RM();
      for (const p of parts) {
        if (p.st === 'wait') {
          if (!started || clock < p.t0) { if (started) moving = true; continue; }
          if (S.build === 'race') { p.st = 'race'; p.rv = 0; p.x = xOf(S.lo); p.y = laneY(p.lane); }
          else { p.st = 'fall'; p.x = p.tx + (p.jx || 0); p.y = p.y0 == null ? -10 : p.y0; p.vy = 0.15; }
        }
        if (p.st === 'race') {
          p.rv += (S.hi - S.lo) / (S.raceMs || 3400) * dt;
          if (p.rv >= p.v - S.lo) { p.rv = p.v - S.lo; p.st = 'fall'; p.vy = 0; }
          p.x = xOf(S.lo + p.rv); p.y = laneY(p.lane); moving = true;
        } else if (p.st === 'fall') {
          p.vy += GRAV * dt; p.y += p.vy * dt; p.x += (p.tx - p.x) * ease; moving = true;
          if (p.y >= p.ty) { p.y = p.ty; p.x = p.tx; p.st = 'rest'; p.landed = true; changed = true; if (p.selOnLand) { sel = p; p.selOnLand = false; } }
        } else if (p.st === 'rest') {
          if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.3) { p.x += (p.tx - p.x) * ease; p.y += (p.ty - p.y) * ease; moving = true; }
          else { p.x = p.tx; p.y = p.ty; }
        }
        // Trails: moving dots leave one, resting ones let theirs shrink away
        const len = p.her ? 22 : 6;
        if ((p.st === 'fall' || p.st === 'race') && trails) { p.trail.push(p.x, p.y); if (p.trail.length > len * 2) p.trail.splice(0, 2); }
        else if (p.trail.length) { p.trail.splice(0, 2); moving = true; }
      }
      // Once every dot has landed: sort each bar by value (one frame; see the header)
      if (started && settleAt === null && parts.every(p => p.landed || p.st === 'streak')) settleAt = clock + 250;
      if (settleAt !== null && !sorted) {
        moving = true;
        if (clock >= settleAt) {
          relayout('value'); sorted = true;
          for (const p of parts) if (p.st === 'rest') { p.x = p.tx; p.y = p.ty; }
          if (S.pixelBins && phase === 'build') phase = 'town';
          changed = true;
          if (self.onSettle) self.onSettle();
        }
      }
      if (her && updateHer()) moving = true;
      M = measure();
      // The displayed median and mean glide to their values; the mean starts at the median
      if (M) {
        if (medD === null || !S.draggable) medD = M.med;
        else if (Math.abs(M.med - medD) > 1e-4 * (view.hi - view.lo)) { medD += (M.med - medD) * (1 - Math.exp(-dt / 110)); moving = true; } else medD = M.med;
        if (alphaOf('mean') > 0 || (rev.mean && rev.mean.to)) {
          if (meanD === null) meanD = S.draggable || rev.mean.a >= 1 ? M.mean : M.med;
          const snap = her && phase !== 'town';
          if (snap || Math.abs(M.mean - meanD) <= 1e-4 * (view.hi - view.lo)) meanD = M.mean;
          else { meanD += (M.mean - meanD) * (1 - Math.exp(-dt / (S.draggable ? 140 : 300))); moving = true; }
        } else meanD = null;
      }
      return moving || !!dragP || !!stackDrag;
    }
    function updateHer() {
      if (phase === 'streak') {
        const u = clamp((clock - phaseAt) / PHASE_MS.streak, 0, 1);
        her.v = Math.exp(lerp(Math.log(TOWN_EDGE), Math.log(BILLION), u));
        view.hi = Math.max(S.hi, her.v * 1.12);
        relayout();
        her.x = xOf(her.v); her.y = laneY(0.32);
        her.hist.push(her.v); if (her.hist.length > 36) her.hist.shift();
        if (u >= 1) { her.v = BILLION; her.st = 'fall'; her.vy = 0; relayout(); phase = 'hold'; phaseAt = clock; }
        return true;
      }
      if (phase === 'hold') {
        her.hist.splice(0, 3);
        if (clock - phaseAt > PHASE_MS.hold) { phase = 'focus'; phaseAt = clock; }
        return true;
      }
      if (phase === 'focus') {
        const u = clamp((clock - phaseAt) / PHASE_MS.focus, 0, 1), e = easeIO(u);
        view.hi = Math.exp(lerp(Math.log(BILLION * 1.12), Math.log(FOCUS_HI), e));
        relayout();
        if (u >= 1) { phase = 'done'; if (self.onPhase) self.onPhase('done'); }
        return true;
      }
      return false;
    }
    // From the dots that have landed (or are being dragged): the measures, and each dot's side of the median
    function measure() {
      const list = parts.filter(p => p.landed || p.st === 'drag' || p.st === 'streak');
      const N = list.length;
      if (!N) return null;
      list.sort((a, b) => a.v - b.v || a.id - b.id);
      const h = Math.floor(N / 2);
      list.forEach((p, i) => { p.side = N % 2 && i === h ? 0 : i < h ? -1 : 1; });
      return SK.stats(list.map(p => p.v), S.b0, S.pixelBins ? 0 : S.bw, S.pixelBins ? 0 : nBins());
    }
    self.measures = function () { return M || (S ? measure() : null); };
    self.modeValue = function () { const m = self.measures(); return m && m.modes.length ? binCenter(m.modes[0]) : null; };
    self.values = () => parts.filter(p => !p.her).map(p => p.v);
    self.you = () => parts.filter(p => p.you)[0] || null;

    /* ---------- Drawing ---------- */
    function readColors() { C = { bg: cssVar('--board-bg'), line: cssVar('--art-line'), text: cssVar('--art-text'), muted: cssVar('--art-muted'), mark: cssVar('--latest') }; }
    // A soft glow drawn once per color and size, then stamped under each dot
    function sprite(rgb, r) {
      const key = (rgb[0] * 65536 + rgb[1] * 256 + rgb[2]) * 1000 + Math.round(r * 10);
      let s = spriteCache.get(key);
      if (s) return s;
      const R = r * 3, px = Math.max(2, Math.ceil(R * 2 * G.dpr)), c = document.createElement('canvas');
      c.width = c.height = px;
      const g = c.getContext('2d'), gr = g.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2);
      gr.addColorStop(0, rgba(rgb, 0.55)); gr.addColorStop(0.3, rgba(rgb, 0.22)); gr.addColorStop(1, rgba(rgb, 0));
      g.fillStyle = gr; g.fillRect(0, 0, px, px);
      s = { c: c, R: R };
      spriteCache.set(key, s);
      return s;
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    // A label on a dark pill, so it reads over the dots and lines. Returns its left and right edges.
    function pillBox(text, x, align, extra) {
      ctx.font = '700 ' + G.fs + 'px ' + FONT;
      const w = ctx.measureText(text).width + 16 + (extra || 0);
      let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
      x0 = clamp(x0, 2, G.W - w - 2);
      return { x0: x0, x1: x0 + w, w: w };
    }
    // arrow: a right-pointing arrow after the text, drawn (the font has no such symbol)
    function pill(text, x, y, align, a, border, arrow) {
      const ar = arrow ? G.fs * 1.1 : 0, b = pillBox(text, x, align, ar), h = G.fs + 10;
      if (a <= 0) return b;
      ctx.globalAlpha = a;
      roundRect(b.x0, y - h / 2, b.w, h, 6); ctx.fillStyle = C.bg; ctx.fill();
      if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(text, b.x0 + 8, y + 0.5);
      if (arrow) {
        const x1 = b.x1 - 8, x0 = x1 - ar + G.fs * 0.35, k = G.fs * 0.28;
        ctx.save();
        ctx.strokeStyle = C.text; ctx.lineWidth = Math.max(1.5, G.fs * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x1 - k, y - k); ctx.lineTo(x1, y); ctx.lineTo(x1 - k, y + k); ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      return b;
    }
    // Distance from the mean, by bar: the mean itself = 1, 3 SD or more away = 0
    function sdT(x) { return 1 - clamp(Math.abs(x - CS.mean) / (3 * CS.sd), 0, 1); }
    function tOf(p) { return self.colorBy === 'sd' ? sdT(S.pixelBins ? p.v : binCenter(binIndex(p.v))) : p.ct; }
    function dotColor(p, aMed) {
      if (p.her || p.you) return WHITE;
      const base = rampRGB(tOf(p));
      if (aMed <= 0 || p.side === undefined) return base;
      const side = p.side === 0 ? WHITE : p.side < 0 ? leftRGB() : rightRGB();
      return aMed >= 1 ? side : mixC(base, side, Math.round(aMed * 5) / 5);
    }
    function barTop(b) { return G.axisY - (barH.get(b.k) || 0); }
    // The curve: every landed score spread into a small bell (a kernel density estimate), scaled so
    // its height matches the bars'. Each bell is about as wide as a bar (0.7 to 1.2 bar widths,
    // wider for spread-out data): wider ones would flatten a narrow peak well below its bars.
    function curveData() {
      if (!S || S.pixelBins) return null;
      const vals = [];
      let key = cols + '|' + pitch + '|' + G.W;
      for (const p of parts) if ((p.landed || p.st === 'drag') && !p.her) { vals.push(p.v); key += '|' + p.v; }
      if (kde && kde.key === key) return kde;
      const N = vals.length;
      if (N < 3) return (kde = null);
      const st = SK.stats(vals, 0, 0, 0), sorted = vals.slice().sort((a, b) => a - b);
      const iqr = sorted[Math.floor(N * 0.75)] - sorted[Math.floor(N * 0.25)];
      const h = clamp(0.9 * Math.min(st.sd, iqr / 1.34 || st.sd) * Math.pow(N, -0.2), 0.7 * S.bw, 1.2 * S.bw);
      const K = G.mini ? 72 : 144, xs = [], hs = [], k0 = S.bw / (h * Math.sqrt(2 * Math.PI)) / cols * pitch;
      let peak = S.lo, top = 0;
      for (let i = 0; i <= K; i++) {
        const x = S.lo + (S.hi - S.lo) * i / K;
        let sum = 0;
        for (let j = 0; j < N; j++) { const z = (x - vals[j]) / h; if (z > -4 && z < 4) sum += Math.exp(-0.5 * z * z); }
        const y = sum * k0;
        xs.push(x); hs.push(y);
        if (y > top) { top = y; peak = x; }
      }
      return (kde = { key: key, xs: xs, hs: hs, peak: peak, top: top });
    }
    const evenEase = u => u * u * (3 - 2 * u);
    function drawCurve(dA) {
      const k = cv.a > 0 ? curveData() : null;
      if (!k || k.top < 1) return;
      const L = G.L, R = G.R, axisY = G.axisY, n = k.xs.length;
      ctx.save();
      ctx.beginPath(); ctx.rect(L - 6, 0, (R - L + 12) * evenEase(cv.u), G.H); ctx.clip();
      const grad = ctx.createLinearGradient(0, axisY, 0, axisY - k.top);
      [0, 0.25, 0.5, 0.75, 1].forEach(t => grad.addColorStop(t, rgba(rampRGB(t))));
      const path = function (close) {
        ctx.beginPath(); ctx.moveTo(xOf(k.xs[0]), axisY - k.hs[0]);
        for (let i = 1; i < n; i++) ctx.lineTo(xOf(k.xs[i]), axisY - k.hs[i]);
        if (close) { ctx.lineTo(xOf(k.xs[n - 1]), axisY); ctx.lineTo(xOf(k.xs[0]), axisY); ctx.closePath(); }
      };
      if (dA < 1) { path(true); ctx.globalAlpha = 0.16 * (1 - dA) * cv.a; ctx.fillStyle = grad; ctx.fill(); }
      path(false);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      // Over the dots the line needs a dark edge to read; alone it glows like the bars
      ctx.globalAlpha = cv.a * 0.55 * dA; ctx.strokeStyle = C.bg; ctx.lineWidth = G.mini ? 5 : 7; ctx.stroke();
      ctx.strokeStyle = grad;
      ctx.globalAlpha = cv.a * 0.14; ctx.lineWidth = G.mini ? 8 : 11; ctx.stroke();
      ctx.globalAlpha = cv.a; ctx.lineWidth = G.mini ? 2.5 : 3.5; ctx.stroke();
      ctx.restore();
    }
    const label = (name, v) => S.short || S.mini ? name : name + ' ' + S.fmt(v);
    function niceTicks(lo, hi, n) {
      const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
      const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag, out = [];
      for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
      return out;
    }

    function draw(dt) {
      dirty = false;
      if (!S || !G.W) return;
      const W = G.W, H = G.H, L = G.L, R = G.R, axisY = G.axisY;
      ctx.clearRect(0, 0, W, H);
      const dA = dotsA.a;
      const aMode = alphaOf('mode'), aMed = alphaOf('line'), aSplit = alphaOf('split') * dA, aMean = alphaOf('mean'), aYou = alphaOf('you') * dA;
      const r = clamp(pitch * 0.36, 1.2, 6.5);
      if (self.colorBy === 'sd' && parts.length) {
        let s1 = 0; parts.forEach(p => { if (!p.her) s1 += p.v; });
        const n = parts.length - (her ? 1 : 0), m = s1 / n; let s2 = 0; parts.forEach(p => { if (!p.her) s2 += (p.v - m) * (p.v - m); });
        CS = { mean: m, sd: Math.max(1e-9, Math.sqrt(s2 / n)) };
      }
      for (const p of parts) { if (p.st === 'wait') continue; p.col = dotColor(p, aSplit); p.ck = p.col[0] * 65536 + p.col[1] * 256 + p.col[2]; }

      // Bars: a bar's box counts the dots that have landed or are falling into it, so it grows while its dot falls
      if (!S.pixelBins) {
        bins.forEach(b => { b.n = 0; });
        for (const p of parts) if ((p.landed || p.st === 'fall') && p.st !== 'drag' && bins[p.bin]) bins[p.bin].n++;
        const e = dt > 0 && !RM() ? 1 - Math.exp(-dt / 90) : 1;
        for (const b of bins) {
          const target = Math.ceil(b.n / cols) * pitch, h = barH.get(b.k);
          const now = h === undefined || Math.abs(target - h) < 0.4 ? target : h + (target - h) * e;
          if (now !== target) dirty = true;
          barH.set(b.k, now);
        }
      }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

      const modeBins = M && aMode > 0 && !S.pixelBins && M.modes.length <= 3 ? M.modes.map(k => bins[k]).filter(b => b && b.n) : [];
      ctx.globalAlpha = dA;

      // Bars as neon tubes around their dots; dimmer while the median's two colors are on the dots
      if (!S.pixelBins) {
        for (const b of bins) {
          if (!b.n && !(barH.get(b.k) > 0.5)) continue;
          const bt = barTop(b) - 2, col = rampRGB(self.colorBy === 'sd' ? sdT(binCenter(b.k)) : logT(b.c, maxCount));
          const x = b.x0 - 1, w = b.x1 - b.x0 + 2, rr = Math.min(4, w / 2), a = (1 - 0.5 * aSplit) * 0.9;
          ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, bt + rr); ctx.quadraticCurveTo(x, bt, x + rr, bt); ctx.lineTo(x + w - rr, bt); ctx.quadraticCurveTo(x + w, bt, x + w, bt + rr); ctx.lineTo(x + w, axisY);
          ctx.fillStyle = rgba(col, 0.1); ctx.fill();
          ctx.strokeStyle = rgba(col, 0.07 * a); ctx.lineWidth = 9; ctx.stroke();
          ctx.strokeStyle = rgba(col, 0.16 * a); ctx.lineWidth = 4.5; ctx.stroke();
          ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 1.5; ctx.stroke();
          // Mode: the tallest bar's outline in white (still; its label sits on top of the bar)
          if (modeBins.indexOf(b) >= 0) {
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.22 * aMode) + ')'; ctx.lineWidth = 7; ctx.stroke();
            ctx.globalAlpha = dA * aMode; ctx.strokeStyle = C.mark; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = dA;
          }
        }
      }
      ctx.globalAlpha = 1;

      // The axis (the seesaw's beam)
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L - 8, axisY); ctx.lineTo(R + 8, axisY); ctx.stroke();

      // Mean: a faint line up from the pivot
      if (aMean > 0 && meanD !== null) {
        const x = xOf(meanD);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 * aMean) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, G.top - 4); ctx.stroke();
      }

      // The light that starts the race
      const tf = clock - t0;
      if (S.flash && started && !RM() && tf < 1700) {
        const x = xOf(S.lo), y = laneY(0.2), u = tf / 700;
        const a = tf < 700 ? u : Math.max(0, 1 - (tf - 700) / 600), rad = 18 + 60 * Math.min(1, tf / 900);
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, 'rgba(255,255,255,' + (0.9 * a) + ')'); g.addColorStop(0.25, rgba(rampRGB(0.6), 0.5 * a)); g.addColorStop(1, rgba(rampRGB(0.6), 0));
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); ctx.globalCompositeOperation = 'source-over';
        if (tf > 200) pill('The light flashes', x + 10, laneY(0.2) - 34, 'left', Math.min(1, a * 1.5));
        dirty = true;
      }

      ctx.globalAlpha = dA;
      // Trails: grouped by color and age, drawn additively
      if (self.show.trails && !RM()) {
        ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        const groups = new Map();
        for (const p of parts) { if (p.trail.length < 4 || !p.col) continue; if (!groups.has(p.ck)) groups.set(p.ck, { c: p.col, ps: [] }); groups.get(p.ck).ps.push(p); }
        groups.forEach(function (g) {
          const Lmax = Math.max.apply(null, g.ps.map(p => p.trail.length / 2));
          for (let a = 0; a < Lmax - 1; a++) {
            const f = 1 - a / Lmax;
            ctx.strokeStyle = rgba(g.c, 0.5 * f * f); ctx.lineWidth = Math.max(0.6, r * 1.3 * f);
            ctx.beginPath();
            for (const p of g.ps) {
              const t = p.trail, n = t.length / 2; if (a + 1 >= n) continue;
              const i = (n - 1 - a) * 2, j = i - 2;
              ctx.moveTo(t[i], t[i + 1]); ctx.lineTo(t[j], t[j + 1]);
            }
            ctx.stroke();
          }
        });
        ctx.globalCompositeOperation = 'source-over';
      }

      // The billionaire's streak
      if (her && her.hist.length > 1) {
        const h = her.hist, y = laneY(0.32), n = h.length, tip = rampRGB(0.6);
        ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let i = 1; i < n; i++) {
          const f = i / n;
          ctx.strokeStyle = rgba(mixC(tip, WHITE, f), 0.7 * f); ctx.lineWidth = 1 + 3 * f;
          ctx.beginPath(); ctx.moveTo(xOf(h[i - 1]), y); ctx.lineTo(i === n - 1 && her.st === 'streak' ? her.x : xOf(h[i]), y); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // Dots: a glow pass (additive), then solid cores batched by color
      const big = p => p.her ? r * 1.6 + 1 : p === dragP ? r * 1.35 : p.you ? r * 1.15 : r;
      const vis = parts.filter(p => p.st !== 'wait' && p.x > -20 && p.x < W + 20);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of vis) { const s = sprite(p.col, big(p)); ctx.drawImage(s.c, p.x - s.R, p.y - s.R, s.R * 2, s.R * 2); }
      ctx.globalCompositeOperation = 'source-over';
      const cores = new Map();
      for (const p of vis) { if (!cores.has(p.ck)) cores.set(p.ck, { c: p.col, ps: [] }); cores.get(p.ck).ps.push(p); }
      cores.forEach(function (g) {
        ctx.fillStyle = rgba(mixC(g.c, WHITE, 0.3)); ctx.beginPath();
        for (const p of g.ps) { const rr = big(p); ctx.moveTo(p.x + rr, p.y); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); }
        ctx.fill();
      });
      // The middle dot of an odd count is the median itself: ringed
      if (aSplit > 0 && M && M.N % 2) {
        const p = parts.find(q => q.side === 0 && q.st !== 'wait');
        if (p) { ctx.globalAlpha = dA; ctx.strokeStyle = 'rgba(255,255,255,' + aSplit + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2); ctx.stroke(); }
      }
      // The "You" dot: a ring, and its label once revealed
      const you = parts.find(p => p.you && p.st !== 'wait');
      if (you) {
        ctx.strokeStyle = C.mark; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(you.x, you.y, big(you) + 3.5, 0, Math.PI * 2); ctx.stroke();
      }
      // The selected dot (or its bar)
      if (S.draggable && sel && (sel.st === 'rest' || sel.st === 'drag') && !stackDrag) {
        ctx.strokeStyle = C.text; ctx.lineWidth = 2; ctx.setLineDash(document.activeElement === canvas ? [] : [3, 3]);
        if (barMode && bins[sel.bin]) { const b = bins[sel.bin], bt = barTop(b) - 6; roundRect(b.x0 - 5, bt, b.x1 - b.x0 + 10, axisY - bt + 3, 5); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(sel.x, sel.y, big(sel) + 5, 0, Math.PI * 2); ctx.stroke(); }
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
      drawCurve(dA);
      // A handle under each bar moves the whole bar
      handles = [];
      if (S.draggable && S.handles) {
        const active = stackDrag ? binIndex(stackDrag.dots[0].v) : null;
        for (const b of bins) {
          if (!b.c) continue;
          const hw = clamp((b.x1 - b.x0) / 2 - 1, 6, 15), y = axisY + 6, on = b.k === active || b.k === hoverK || (barMode && sel && sel.bin === b.k);
          roundRect(b.cx - hw, y, hw * 2, 8, 4); ctx.fillStyle = on ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.28)'; ctx.fill();
          ctx.strokeStyle = C.bg; ctx.lineWidth = 1; ctx.beginPath();
          [-3, 0, 3].forEach(dx => { ctx.moveTo(b.cx + dx, y + 2); ctx.lineTo(b.cx + dx, y + 6); });
          ctx.stroke();
          handles.push({ k: b.k, x0: Math.min(b.x0, b.cx - 12), x1: Math.max(b.x1, b.cx + 12), y0: axisY + 1, y1: axisY + 26 });
        }
      }

      // Top labels. The median's line and label first, so the mode's label, on its bar, is on top of the line.
      const ROW = G.mini ? [13, 37] : [18, 46];
      if (aMed > 0 && M && medD !== null) {
        const x = xOf(medD), text = label('Median', M.med);
        const y = ROW[0];
        ctx.globalAlpha = aMed; ctx.strokeStyle = C.text; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, axisY); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        pill(text, x, y, 'center', aMed);
        if (!G.mini && dA > 0) {
          // The count on each side of the line, each with a dot in its side's color
          const cy = y + G.fs + 14, n = String(M.half);
          ctx.globalAlpha = aMed * dA; ctx.font = '700 ' + G.fsS + 'px ' + FONT; ctx.textBaseline = 'middle';
          const tw = ctx.measureText(n).width, half = tw + 26, cx = clamp(x, half + 2, W - half - 2);
          ctx.fillStyle = C.bg; ctx.fillRect(cx - half, cy - 10, half * 2, 20);
          ctx.fillStyle = C.text; ctx.textAlign = 'right'; ctx.fillText(n, cx - 8, cy); ctx.textAlign = 'left'; ctx.fillText(n, cx + 8, cy);
          ctx.fillRect(cx - 1, cy - 8, 2, 16);
          ctx.globalAlpha = aMed * aSplit;
          ctx.fillStyle = rgba(leftRGB()); ctx.beginPath(); ctx.arc(cx - tw - 16, cy, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgba(rightRGB()); ctx.beginPath(); ctx.arc(cx + tw + 16, cy, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      // Mode: its label sits just above the tallest bar. With only the curve showing, a line runs
      // up to the curve's peak instead.
      const modeTops = [];
      const half = (G.fs + 10) / 2;
      if (modeBins.length && dA > 0) {
        modeBins.forEach(function (b) {
          const y = Math.max(half + 2, barTop(b) - 10 - half);
          const box = pill(label('Mode', S.cats ? b.k : binCenter(b.k)), b.cx, y, 'center', aMode * dA);
          modeTops.push({ x0: box.x0, x1: box.x1, y: y });
        });
      }
      if (aMode > 0 && dA < 1 && cv.a > 0 && kde && M && M.modes.length <= 3) {
        const x = xOf(kde.peak), yTop = axisY - kde.top, a = aMode * (1 - dA) * cv.a;
        ctx.globalAlpha = a; ctx.strokeStyle = C.mark; ctx.lineWidth = 2.5; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, yTop); ctx.stroke(); ctx.globalAlpha = 1;
        pill(label('Mode', binCenter(M.modes[0])), x, Math.max(half + 2, yTop - 8 - half), 'center', a);
      }

      // The axis's numbers and title
      const meanText = aMean > 0 && meanD !== null && M ? label('Mean', M.mean) : null, meanX = meanText ? xOf(meanD) : 0;
      const meanBox = meanText && meanX <= R + 20 ? pillBox(meanText, meanX, 'center') : null;
      const ticks = S.cats ? S.cats.map((c, k) => k) : S.ticks || niceTicks(view.lo, view.hi, Math.max(3, Math.floor((R - L) / (G.mini ? 60 : 80))));
      const tickY = G.mini ? axisY + 17 : axisY + 26;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
      let lastX1 = -1e9;
      for (const t of ticks) {
        const x = xOf(t), text = S.cats ? S.cats[t] : S.tick ? S.tick(t) : String(t);
        if (x < L - 1 || x > R + 1) continue;
        ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, axisY + 5); ctx.stroke();
        ctx.font = (S.cats ? '700 ' : '') + G.fsS + 'px ' + FONT;
        const hw = ctx.measureText(text).width / 2;
        if (x - hw < lastX1 + 6) continue;
        if (meanBox && aMean > 0.5 && x + hw > meanBox.x0 - 3 && x - hw < meanBox.x1 + 3) continue;   // under the mean's label
        lastX1 = x + hw;
        ctx.fillStyle = S.cats ? C.text : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, clamp(x, hw + 2, W - hw - 2), tickY);
      }
      if (!G.mini && S.axis) { ctx.font = G.fsS + 'px ' + FONT; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S.axis, W / 2, axisY + 54); }

      // Mean: the glowing pivot under the axis, with its label below
      if (aMean > 0 && meanD !== null) {
        const x = xOf(meanD), s = G.mini ? 7 : 9;
        ctx.globalAlpha = aMean; ctx.fillStyle = C.mark; ctx.shadowColor = rgba(rampRGB(0.6)); ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(x, axisY + 1); ctx.lineTo(x + s, axisY + s * 1.7); ctx.lineTo(x - s, axisY + s * 1.7); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        if (meanBox) pill(meanText, x, tickY + (G.mini ? 0 : 2), 'center', aMean);
      }

      // The billionaire: her label while on screen, a marker at the edge once she is off it
      if (her) {
        if (her.x > R + 4) pill('Billionaire: ' + SK.money(her.v), R + 8, laneY(0.32), 'right', 1, C.mark, true);
        else if (phase === 'streak') pill('Billionaire', her.x, her.y - 22, 'center', 1);
      }
      if (you && aYou > 0) {
        ctx.globalAlpha = aYou; ctx.strokeStyle = C.mark; ctx.lineWidth = 1.5;
        let ly = Math.min(you.y - 30, laneY(0.5));
        modeTops.forEach(function (m) { if (you.x > m.x0 - 24 && you.x < m.x1 + 24 && Math.abs(ly - m.y) < G.fs + 14) ly = m.y - G.fs - 16; });   // clear of the mode's label
        ctx.beginPath(); ctx.moveTo(you.x, you.y - big(you) - 5); ctx.lineTo(you.x, ly + 10); ctx.stroke(); ctx.globalAlpha = 1;
        pill('You', you.x, ly, 'center', aYou, C.mark);
      }
      if (self.overlay) self.overlay(ctx, { G: G, xOf: xOf, pill: pill, pillBox: pillBox, colors: C, font: FONT, r: r, barTop: function (v) { const b = bins[binIndex(v)]; return b ? barTop(b) : axisY; }, bin: function (v) { return bins[binIndex(v)] || null; } });
      ctx.restore();
      describe();
    }

    /* ---------- The canvas's label, for a screen reader ---------- */
    function modeText() { return !M || S.pixelBins || !M.modes.length ? '' : M.modes.length > 3 ? 'none' : M.modes.map(k => S.cats ? S.cats[k] : S.fmt(binCenter(k))).join(' and '); }
    function describe() {
      const key = M ? [M.N, M.mean.toFixed(2), M.med, M.modes.join()].join('|') : '';
      if (key === statKey) return;
      statKey = key;
      const what = (S.count || 'scores');
      let s = (S.title || 'Histogram') + (M ? ': ' + M.N + ' ' + what + '.' : '.');
      if (M && !S.cats && (S.measures || []).length) s += ' Mean ' + S.fmt(M.mean) + ', median ' + S.fmt(M.med) + (modeText() ? ', mode ' + modeText() : '') + '.';
      canvas.setAttribute('aria-label', s);
    }
    function announceSoon() {
      if (!o.announce) return;
      clearTimeout(annT);
      annT = setTimeout(function () {
        const m = self.measures();
        if (!m || !S) return;
        o.announce((sel ? (barMode ? 'Bar at ' + S.fmt(binCenter(binIndex(sel.v))) : 'Dot at ' + S.fmt(sel.v)) + '. ' : '') + 'Mean ' + S.fmt(m.mean) + ', median ' + S.fmt(m.med) + (modeText() ? ', mode ' + modeText() : '') + '.');
      }, 350);
    }

    /* ---------- Dragging ---------- */
    const snapV = v => { const s = S.snap || 1; return Math.round(v / s) * s; };
    const canDrag = p => S.dragOnly == null || p === parts[S.dragOnly];
    const minOf = p => S.dragOnly != null && S.dragMin != null ? S.dragMin : S.lo;
    function nearest(x, y, maxD) {
      let best = null, bd = maxD;
      for (const p of parts) { if (p.st === 'wait' || !canDrag(p)) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
      return best;
    }
    function localXY(e) { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function setDragPos(p, x, y) {
      p.v = clamp(snapV(vOf(x)), minOf(p), S.hi);
      p.x = xOf(p.v); p.y = clamp(y, G.top, G.axisY - pitch);
    }
    const handleAt = (x, y) => S && S.draggable && S.handles ? handles.find(h => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) : null;
    function startStack(k) {
      const dots = parts.filter(p => p.st === 'rest' && p.bin === k);
      return dots.length ? { dots: dots, base: dots.map(p => p.v), d: 0 } : null;
    }
    function moveStack(sd, d) {
      const lo = Math.min.apply(null, sd.base), hi = Math.max.apply(null, sd.base);
      d = clamp(d, Math.ceil((S.lo - lo) / S.bw), Math.floor((S.hi - hi) / S.bw));
      if (d === sd.d) return false;
      sd.d = d; sd.dots.forEach((p, i) => { p.v = sd.base[i] + d * S.bw; });
      relayout(); dirty = true; changed = true;
      return true;
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (!S || !S.draggable) return;
      const xy = localXY(e), x = xy[0], y = xy[1], h = handleAt(x, y);
      if (o.onGrab) o.onGrab();
      if (h) {
        const sd = startStack(h.k); if (!sd) return;
        e.preventDefault(); canvas.setPointerCapture(e.pointerId);
        stackDrag = sd; sd.x0 = x; sel = sd.dots[sd.dots.length - 1]; canvas.classList.add('dragging'); dirty = true;
        return;
      }
      const p = nearest(x, y, e.pointerType === 'touch' ? 34 : 24);
      if (!p) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      dragP = sel = p; p.st = 'drag'; p.landed = true; canvas.classList.add('dragging');
      setDragPos(p, x, y); relayout(); dirty = true; changed = true;
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!S || !S.draggable) return;
      const xy = localXY(e), x = xy[0], y = xy[1];
      if (stackDrag) { moveStack(stackDrag, Math.round((vOf(x) - vOf(stackDrag.x0)) / S.bw)); return; }
      if (dragP) { setDragPos(dragP, x, y); relayout(); dirty = true; changed = true; return; }
      const h = handleAt(x, y), k = h ? h.k : null;
      if (k !== hoverK) { hoverK = k; dirty = true; }
      canvas.style.cursor = h ? 'ew-resize' : nearest(x, y, 24) ? 'grab' : 'default';
    });
    canvas.addEventListener('pointerleave', function () { if (hoverK !== null) { hoverK = null; dirty = true; } });
    function endDrag() {
      if (stackDrag) { stackDrag = null; canvas.classList.remove('dragging'); }
      else if (dragP) { dragP.st = 'rest'; dragP = null; canvas.classList.remove('dragging'); relayout(); }
      else return;
      dirty = true; changed = true; announceSoon();
      M = measure();
      if (self.onRelease) self.onRelease(M);
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('keydown', function (e) {
      if (o.onKey && o.onKey(e)) { e.preventDefault(); e.stopPropagation(); return; }
      if (!S || !S.draggable || !sel || e.altKey || e.ctrlKey || e.metaKey) return;
      const byV = parts.filter(p => p.st !== 'wait' && canDrag(p)).sort((a, b) => a.v - b.v || a.id - b.id), i = byV.indexOf(sel), step = (S.snap || 1) * (e.shiftKey ? 5 : 1);
      const lr = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (lr && barMode && S.handles) { const sd = startStack(sel.bin); if (sd) moveStack(sd, lr); }
      else if (lr) { sel.v = clamp(sel.v + lr * step, minOf(sel), S.hi); relayout(); }
      else if ((e.key === 'b' || e.key === 'B') && S.handles) { barMode = !barMode; if (o.announce) o.announce(barMode ? 'Moving the whole bar.' : 'Moving one dot.'); dirty = true; e.preventDefault(); e.stopPropagation(); return; }
      else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && S.dragOnly == null) sel = byV[clamp(i + (e.key === 'ArrowUp' ? 1 : -1), 0, byV.length - 1)];
      else if ((e.key === 'Delete' || e.key === 'Backspace') && S.canDelete && byV.length > 3) { parts.splice(parts.indexOf(sel), 1); sel = byV[i + 1] || byV[i - 1] || parts[0]; relayout(); }
      else return;
      // The lesson player's own arrow keys step slides: these keys are the stage's
      e.preventDefault(); e.stopPropagation();
      if (o.onGrab) o.onGrab();
      dirty = true; changed = true; announceSoon();
      M = measure();
      if (self.onRelease) self.onRelease(M);
    });
    canvas.addEventListener('focus', function () { dirty = true; });
    canvas.addEventListener('blur', function () { dirty = true; });
    self.addPoint = function (v) {
      const p = newPart(v, Math.max.apply(null, [-1].concat(parts.map(q => q.id))) + 1);
      p.st = 'fall'; p.vy = 0.15;
      parts.push(p); relayout();
      p.x = p.tx; p.y = -10;
      // Selected once it lands
      if (RM()) { p.y = p.ty; p.st = 'rest'; p.landed = true; sel = p; } else p.selOnLand = true;
      dirty = true; changed = true; announceSoon();
    };
    self.select = function (i) { sel = parts[i] || sel; dirty = true; };
    // For scripted checks: where the resting dots are, and how much of the curve and the dots shows
    self.spots = () => parts.filter(p => p.st === 'rest').map(p => Math.round(p.tx) + ',' + Math.round(p.ty)).sort();
    self.look = () => ({ curve: cv.a * cv.u, dots: dotsA.a });
    // A score set from outside (the lesson's dev tools and scripted checks)
    self.setValue = function (i, val) { if (!parts[i]) return; parts[i].v = val; relayout(); parts.forEach(p => { if (p.st === 'rest') { p.x = p.tx; p.y = p.ty; } }); M = measure(); dirty = true; changed = true; };

    /* ---------- What the owner calls ---------- */
    self.tick = function (dt) {
      if (!S) return false;
      let busy = false;
      if (dt > 0) busy = update(dt); else if (!M) M = measure();
      if (changed) { changed = false; if (self.onChange) self.onChange(M); }
      if (busy || dirty) draw(dt);
      return busy;
    };
    self.touch = function () { dirty = true; };
    self.resize = function () {
      layout(); relayout();
      for (const p of parts) if (p.st === 'rest') { p.x = p.tx; p.y = p.ty; }
      if (her && her.st === 'streak') { her.x = xOf(her.v); her.y = laneY(0.32); }
      barH.clear(); dirty = true; self.tick(0);
    };
    self.recolor = function () { readColors(); spriteCache.clear(); dirty = true; self.tick(0); };
    self.geom = () => G;
    self.xOf = xOf;
    readColors(); layout();
    return self;
  };
})();
