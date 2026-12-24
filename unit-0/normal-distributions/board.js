/* Normal Distributions — the board: the neon palettes and a Galton board drawn on a canvas, with
 * its histogram (charts.js) underneath. Sets window.APPSYCH_ND (the activity's one namespace).
 * The Lesson and the Sandbox each make their own board with APPSYCH_ND.createBoard().
 *
 * Scripted fall, not physics: each peg is a coin flip (chance pRight of going right; 0.5 unless
 * tilted with ?dev), so results are exact binomial counts, fast, and repeat with ?seed.
 *
 * APPSYCH_ND.palette     .key, .list (student palettes), .set(key), .css(key) (a preview gradient),
 *                        .onChange(fn)
 * APPSYCH_ND.ramp(t, a)  a palette color as CSS, t from 0 (rare) to 1 (common); rampRGB(t) as [r,g,b]
 * APPSYCH_ND.logT(c, max) where a count falls on the palette (log scale)
 * APPSYCH_ND.createBoard({ canvas, hist, wrap, tip, rand, rows, view, onChange, onIdle }) returns
 *   view            what to show; change it, then call redraw() (relayout() after rows, refRows
 *                   or maxBinW): paths, latest, curve, center, anim, counts, percent, binNames,
 *                   title, sketch, tags, band, hideHist, devCounts, overlay(ctx, G, board);
 *                   refRows keeps the canvas as tall as a board with that many rows (the smaller
 *                   board sits at the bottom); maxBinW caps a small board's bin width.
 *                   For motion (the lesson tweens them; all 1 at rest): grow (the bars' height,
 *                   0–1, from zero or from growFrom: charts.js, hist), ink (opacity of what the
 *                   beads left: paths, lit pegs, counts, and of beads and the overlay), curveP
 *                   (how much of the expected curve is drawn), centerA (the center lines drawing
 *                   up), latestP (how much of the latest bead's path is drawn)
 *   drop(k, speed, pathFn)   queue k beads (speed: { d: ms per segment, gap: ms between beads },
 *                   default SPEEDS[k]); instant when view.anim is false. pathFn(i) gives a bead a
 *                   fixed path (path(dirs))
 *   tick(dt)        advance the fall by dt ms and draw what changed; true while beads or bars are moving.
 *                   (onIdle comes when the last bead has landed; the bars catch up a moment later.)
 *                   The owner calls it every frame (the lesson player's clock, or the Sandbox's),
 *                   so a pause stops the beads too
 *   clear(), setRows(n), setTilt(p), fillAllPaths() (every possible path once: bin k gets C(n, k))
 *   halt()          stop a drop where it is: beads in the air and those waiting are dropped, and
 *                   onIdle isn't called (the lesson, before it takes a picture off the stage)
 *   snapshot() / restore(s)   the counts, to keep a result between slides or in saved progress
 *   stats()         { mean, med, modes, sd, skew } of the beads so far, or null
 *   trace(dirs, p)  for view.overlay: draw the first share p of a path, return its tip [x, y]
 *   state()         { n, bins, total, dropCount, busy, latest }; geom() the last layout and
 *                   histogram measurements; expMean(), expSD()
 *
 * Pitfalls:
 * - Strand cache: strands are drawn to an offscreen canvas only when counts change (at most every
 *   70 ms during a drop); the glow is one blurred copy of that layer.
 * - Thickness from overlap: with a 24-line cap, busy segments differ by color only. A palette's
 *   first color has extra weight because, on the log scale, only the few edge paths use it.
 * - The histogram is drawn again only when a bead lands or the view is touched. A drop that starts
 *   in the same frame as a clear must still draw the cleared histogram (tick: `dirty` first), or
 *   the old bars stay until the first bead lands.
 * - The bars flow: a landing bead changes the counts at once, but each bar's height (and the
 *   chart's scale) follows its count through a short filter (LAG), so bars rise smoothly and run a
 *   little behind. Two filters in a row: it starts gently and never overshoots. A drop onto an
 *   empty board is drawn on the scale it will end on (plan), so bars fill up from the floor. Counts set all at
 *   once (every path, a restored set, no animation) snap().
 * - Resizing: the owner watches the wrap's width only and calls relayout() one frame later;
 *   redrawing inside a ResizeObserver callback changes the height and the browser reports a loop.
 */
(function () {
  'use strict';
  const ND = window.APPSYCH_ND = window.APPSYCH_ND || {};

  // The board's proportions and strands
  const LOOK = { arc: 0.1, rowsp: 0.85, peg: 0.04, wobble: 20, spread: 1.6, strands: 24, alpha: 0.4, lw: 0.35, blend: 0.65, glow: 12 };
  // Pace per drop size (ms per segment, ms between launches)
  const SPEEDS = { 1: { d: 253, gap: 187 }, 10: { d: 220, gap: 187 }, 100: { d: 190, gap: 56 }, 1000: { d: 137, gap: 9.1 } };
  ND.SPEEDS = SPEEDS;
  const LAG = 90;   // ms, each of the two filters a bar's height follows its count through

  // Neon colors: the art palette's --neon-* variables (style.css). A palette is an ordered list of
  // [color, weight], fewest beads first.
  const cssVar = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const NEON = {};
  ['violet', 'blue', 'aqua', 'green', 'yellow', 'orange', 'pink', 'magenta'].forEach(function (k) { NEON[k] = cssVar('--neon-' + k); });
  ND.cssVar = cssVar;
  const PRESETS = {
    aurora: { label: 'Aurora', mix: [['violet', 75], ['blue', 35], ['aqua', 10], ['green', 45]] },
    citrus: { label: 'Citrus', mix: [['aqua', 70], ['green', 30], ['yellow', 35], ['orange', 50]] },
    ultra: { label: 'Ultraviolet', mix: [['blue', 75], ['violet', 35], ['magenta', 30], ['pink', 45]] },
    orchid: { label: 'Orchid', mix: [['blue', 70], ['violet', 40], ['magenta', 45]] },
    neon: { label: 'Neon rainbow', mix: [['blue', 80], ['green', 70], ['yellow', 60], ['orange', 50], ['pink', 40], ['magenta', 30]] }
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  ND.clamp = clamp;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash2(a, b) { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return h >>> 0; }
  ND.mulberry32 = mulberry32;
  ND.hash2 = hash2;
  function hexRgb(h) { const v = parseInt(String(h).replace('#', ''), 16); return isNaN(v) ? [255, 255, 255] : [v >> 16 & 255, v >> 8 & 255, v & 255]; }

  /* ---------- Palette ---------- */
  // Each color owns a share of the 0–1 range (band [s, e], center m): solid near its center, a
  // blend around the boundary with its neighbor (LOOK.blend = the share of the gap that blends).
  let ACTIVE = [];
  const palFns = [];
  function buildStops(key) {
    const mix = PRESETS[key].mix, W = mix.reduce((a, m) => a + m[1], 0);
    let s = 0;
    ACTIVE = mix.map(m => { const w = m[1] / W, o = { rgb: hexRgb(NEON[m[0]]), s: s, e: s + w, m: s + w / 2 }; s += w; return o; });
  }
  function rampRGB(u) {
    u = clamp(u, 0, 1);
    const A = ACTIVE, L = A.length - 1;
    if (!L || u <= A[0].m) return A[0].rgb;
    if (u >= A[L].m) return A[L].rgb;
    let i = 0; while (u > A[i + 1].m) i++;
    const a = A[i], b = A[i + 1], f = (u - a.m) / (b.m - a.m), fb = (a.e - a.m) / (b.m - a.m), bl = LOOK.blend;
    const g = f < fb ? 0.5 * Math.max(0, 1 - (fb - f) / (bl * fb)) : 0.5 + 0.5 * Math.min(1, (f - fb) / (bl * (1 - fb)));
    return a.rgb.map((v, j) => Math.round(v + (b.rgb[j] - v) * g));
  }
  const rgba = (c, a) => a === undefined ? 'rgb(' + c + ')' : 'rgba(' + c + ',' + a + ')';
  ND.rampRGB = rampRGB;
  ND.ramp = (t, a) => rgba(rampRGB(t), a);
  ND.logT = (c, max) => max <= 1 ? 1 : Math.log(Math.max(1, c)) / Math.log(max);
  ND.palette = {
    key: 'aurora',
    list: Object.keys(PRESETS).map(k => ({ key: k, label: PRESETS[k].label })),
    set: function (key) {
      if (!PRESETS[key]) key = 'aurora';
      this.key = key; buildStops(key);
      palFns.forEach(fn => fn(key));
    },
    // Preview: each color at the center of its share
    css: function (key) {
      const mix = PRESETS[key].mix, W = mix.reduce((a, m) => a + m[1], 0);
      let s = 0;
      return 'linear-gradient(90deg,' + mix.map(m => { const at = (s + m[1] / 2) / W * 100; s += m[1]; return NEON[m[0]] + ' ' + at.toFixed(1) + '%'; }).join(',') + ')';
    },
    rampCss: () => 'linear-gradient(90deg,' + Array.from({ length: 13 }, (_, i) => ND.ramp(i / 12)).join(',') + ')',
    onChange: fn => palFns.push(fn)
  };
  buildStops('aurora');

  let boardUid = 0;

  ND.createBoard = function (o) {
    const canvas = o.canvas, ctx = canvas.getContext('2d'), hist = o.hist, wrap = o.wrap, tip = o.tip || null;
    const layer = document.createElement('canvas'), lctx = layer.getContext('2d');   // cached strands
    const rand = o.rand || Math.random, uid = 'b' + (++boardUid);
    const view = Object.assign({
      paths: true, latest: false, curve: true, center: false, anim: true, counts: true, percent: false,
      binNames: null, title: null, sketch: null, tags: null, band: null, hideHist: false, devCounts: false,
      refRows: 0, maxBinW: 0, overlay: null, grow: 1, growFrom: null, ink: 1, curveP: 1, centerA: 1, latestP: 1
    }, o.view);
    let n = o.rows || 10, pRight = 0.5;
    let bins, seg, dropCount, total, beads, queue, lastQueued, latest, simNow = 0, busy = false, pendingIdle = false;
    let layerDirty = true, layerAt = 0, dirty = true, G = {}, C = {}, HG = null;
    let plan = 0, flowA = null, flow = null;   // the size of a drop onto an empty board; the drawn heights ([each bin …, the scale])

    function clear() {
      bins = new Array(n + 1).fill(0);
      seg = [];                                   // seg[row][peg] = [beads that went left, right]
      for (let r = 0; r < n; r++) seg.push(Array.from({ length: r + 1 }, () => [0, 0]));
      dropCount = 0; total = 0; beads = []; queue = []; lastQueued = -Infinity; latest = null; busy = false; plan = 0; flow = null;
      layerDirty = true; dirty = true;
    }
    function path(dirs) { const ks = [0]; dirs.forEach((d, r) => ks.push(ks[r] + d)); return { dirs: dirs, ks: ks }; }
    function makePath() { const dirs = []; for (let r = 0; r < n; r++) dirs.push(rand() < pRight ? 1 : 0); return path(dirs); }
    function countPath(p) {
      dropCount++;
      for (let r = 0; r < n; r++) seg[r][p.ks[r]][p.dirs[r]]++;
      bins[p.ks[n]]++; total++; latest = p; layerDirty = true;
    }

    /* ---------- Geometry (real pixels, recomputed when the width changes) ---------- */
    function dims(rows, W, maxBinW) {
      const binW = Math.min(W / (rows + 1), maxBinW || 1e9), rowH = Math.min(binW * LOOK.rowsp, 96);
      const top = Math.max(28, rowH * 0.75), slotH = Math.max(22, Math.min(rowH * 0.6, 36));
      return { binW: binW, rowH: rowH, top: top, slotH: slotH, H: Math.ceil(top + rows * rowH + slotH + 2) };
    }
    function layout() {
      const W = wrap.clientWidth || 600, d = dims(n, W, view.maxBinW);
      const H = view.refRows ? Math.max(d.H, dims(view.refRows, W).H) : d.H, off = H - d.H;
      const dpr = window.devicePixelRatio || 1;
      G = { W: W, H: H, binW: d.binW, rowH: d.rowH, top: d.top + off, binTop: d.top + off + n * d.rowH, slotH: d.slotH,
        pegR: clamp(d.binW * LOOK.peg, 1, 12), beadR: clamp(d.binW * 0.075, 2.5, 6), x0: (W - d.binW * (n + 1)) / 2 };
      G.funnelY = Math.max(off + 6, G.top - d.rowH * 0.8);
      canvas.width = layer.width = Math.round(W * dpr); canvas.height = layer.height = Math.round(H * dpr);
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerDirty = true; dirty = true;
    }
    const pegX = (r, k) => G.W / 2 + (k - r / 2) * G.binW;
    const pegY = r => G.top + r * G.rowH;
    const binX = k => G.x0 + (k + 0.5) * G.binW;
    const nodeX = (j, k) => j < n ? pegX(j, k) : binX(k);   // node n = top of bin k

    /* Segments are arcs from the top of one peg to the top of the next, with a small upward kick:
       y(t) = y0 - a·t + (dy + a)·t², apex = LOOK.arc × rowH. Drawn as quadratic Béziers. */
    function kick(dy) { const h = LOOK.arc * G.rowH; return h > 0 ? 2 * h + 2 * Math.sqrt(h * h + h * dy) : 0; }
    const lift = () => G.pegR + G.beadR;
    function segGeom(r, k, d) {
      const L = lift(), x0 = pegX(r, k), y0 = pegY(r) - L;
      const x1 = nodeX(r + 1, k + d), y1 = r + 1 < n ? pegY(r + 1) - L : G.binTop;
      const a = kick(y1 - y0);
      return { x0: x0, y0: y0, x1: x1, y1: y1, a: a, cx: (x0 + x1) / 2, cy: y0 - a / 2 };
    }
    function funnelGeom() {
      const x = G.W / 2, y0 = G.funnelY, y1 = pegY(0) - lift();
      return { x0: x, y0: y0, x1: x, y1: y1, a: 0, cx: x, cy: (y0 + y1) / 2 };
    }

    function readColors() {
      const s = getComputedStyle(document.documentElement), g = k => s.getPropertyValue(k).trim();
      C = { latest: g('--latest'), peg: g('--peg'), bead: g('--bead'), casing: g('--board-bg'), line: g('--art-line') };
    }

    /* ---------- Path strands ----------
       Each bead adds one thin line to the segment it took (up to LOOK.strands), drawn with additive
       blending, so busy segments get thicker and brighter where the lines overlap. Each line has a
       fixed small "error": its ends sit somewhere inside the peg and its middle bows a little. */
    const segId = (r, k, d) => r < 0 ? 0 : 1 + (r * (r + 1) / 2 + k) * 2 + d;
    function strands(c2, g, id, m, endR) {
      const dx = g.x1 - g.x0, dy = g.y1 - g.y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = 0; i < m; i++) {
        const r = mulberry32(hash2(id, i));
        const a0 = r() * 6.2832, r0 = Math.sqrt(r()) * endR, a1 = r() * 6.2832, r1 = Math.sqrt(r()) * endR, w = (r() * 2 - 1) * LOOK.wobble;
        c2.moveTo(g.x0 + Math.cos(a0) * r0, g.y0 + Math.sin(a0) * r0);
        c2.quadraticCurveTo(g.cx + nx * w, g.cy + ny * w, g.x1 + Math.cos(a1) * r1, g.y1 + Math.sin(a1) * r1);
      }
    }
    function segList() {
      const list = [];
      if (dropCount) list.push({ c: dropCount, id: 0, g: funnelGeom() });
      for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) for (let d = 0; d < 2; d++) {
        const c = seg[r][k][d];
        if (c) list.push({ c: c, id: segId(r, k, d), g: segGeom(r, k, d) });
      }
      return list.sort((a, b) => a.c - b.c);
    }
    function buildLayer() {
      lctx.save(); lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height); lctx.restore();
      layerDirty = false; layerAt = performance.now();
      if (!dropCount) return;
      lctx.globalCompositeOperation = 'lighter';
      lctx.lineCap = 'round'; lctx.lineWidth = LOOK.lw;
      const endR = LOOK.spread * G.beadR;
      for (const s of segList()) {
        lctx.strokeStyle = ND.ramp(ND.logT(s.c, dropCount), LOOK.alpha);
        lctx.beginPath(); strands(lctx, s.g, s.id, Math.min(Math.ceil(s.c), LOOK.strands), endR); lctx.stroke();
      }
      lctx.globalCompositeOperation = 'source-over';
    }
    // Canvas blur filter (for the glow); browsers without it just skip the glow
    const FILTER_OK = (() => { try { ctx.filter = 'blur(1px)'; const ok = ctx.filter === 'blur(1px)'; ctx.filter = 'none'; return ok; } catch (e) { return false; } })();

    /* ---------- Drawing the board ---------- */
    const pegVisits = (r, k) => r === 0 ? dropCount : (k > 0 ? seg[r - 1][k - 1][1] : 0) + (k < r ? seg[r - 1][k][0] : 0);
    // The points along a path (funnel, each arc, then down into its bin when the path is complete)
    function pathPts(dirs) {
      const f = funnelGeom(), pts = [[f.x0, f.y0]];
      let k = 0;
      for (let r = 0; r < dirs.length; r++) {
        const g = segGeom(r, k, dirs[r]);
        for (let j = 0; j <= 8; j++) { const t = j / 8, a = 1 - t; pts.push([a * a * g.x0 + 2 * a * t * g.cx + t * t * g.x1, a * a * g.y0 + 2 * a * t * g.cy + t * t * g.y1]); }
        k += dirs[r];
      }
      if (dirs.length === n) pts.push([binX(k), G.H - 6]);
      return pts;
    }
    function trace(dirs, p, color, width) {
      const pts = pathPts(dirs), m = Math.max(1, Math.round((pts.length - 1) * clamp(p, 0, 1)));
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      [[C.casing, (width || 2) + 3, 0], [color || C.latest, width || 2, 8]].forEach(function (s) {
        ctx.strokeStyle = s[0]; ctx.lineWidth = s[1]; ctx.shadowColor = s[0]; ctx.shadowBlur = s[2];
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i <= m; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
      return pts[m];
    }
    function drawBoard() {
      const W = G.W, H = G.H, binW = G.binW, pegR = G.pegR;
      ctx.clearRect(0, 0, W, H);

      // Bin dividers and floor
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.lineCap = 'butt';
      ctx.beginPath();
      for (let k = 0; k <= n + 1; k++) { const x = clamp(G.x0 + k * binW, 1, W - 1); ctx.moveTo(x, G.binTop + G.rowH * 0.15); ctx.lineTo(x, H - 1); }
      ctx.moveTo(clamp(G.x0, 0, W), H - 1); ctx.lineTo(clamp(G.x0 + binW * (n + 1), 0, W), H - 1);
      ctx.stroke();

      // Path strands (rebuilt at most every 70 ms while beads fall), plus a blurred copy for the glow
      const ink = clamp(view.ink, 0, 1);
      if (view.paths && dropCount && ink > 0) {
        if (layerDirty && (!busy || performance.now() - layerAt > 70)) buildLayer();
        ctx.globalAlpha = ink;
        ctx.globalCompositeOperation = 'lighter';
        if (FILTER_OK) { ctx.filter = 'blur(' + LOOK.glow + 'px)'; ctx.drawImage(layer, 0, 0, W, H); ctx.filter = 'none'; }
        ctx.drawImage(layer, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        if (view.devCounts) {
          ctx.font = '10px Lato, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (const s of segList()) { const g = s.g, x = (g.x0 + 2 * g.cx + g.x1) / 4, y = (g.y0 + 2 * g.cy + g.y1) / 4; ctx.fillStyle = C.casing; ctx.fillRect(x - 11, y - 6, 22, 12); ctx.fillStyle = C.latest; ctx.fillText(s.c, x, y); }
        }
      }

      // The latest bead's whole path, with a casing so it reads on top of the strands
      if (view.latest && latest && view.latestP > 0) { ctx.globalAlpha = ink; trace(latest.dirs, view.latestP); ctx.globalAlpha = 1; }

      // Pegs as nodes, lit by how many beads hit them (the light fades with the ink)
      ctx.lineWidth = 1.5;
      for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) {
        const v = view.paths && ink > 0 ? pegVisits(r, k) : 0;
        if (!v || ink < 1) { ctx.fillStyle = ctx.strokeStyle = C.peg; ctx.shadowBlur = 0; ctx.beginPath(); ctx.arc(pegX(r, k), pegY(r), pegR, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        if (!v) continue;
        const col = ND.ramp(ND.logT(v, dropCount));
        ctx.globalAlpha = ink; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = LOOK.glow * 1.5;
        ctx.beginPath(); ctx.arc(pegX(r, k), pegY(r), pegR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.shadowBlur = 0;

      // Funnel mark
      ctx.strokeStyle = C.peg; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W / 2 - 10, G.funnelY - 6); ctx.lineTo(W / 2 - 3, G.funnelY); ctx.moveTo(W / 2 + 10, G.funnelY - 6); ctx.lineTo(W / 2 + 3, G.funnelY); ctx.stroke();

      ctx.globalAlpha = ink;
      if (view.overlay) view.overlay(ctx, G, api);

      // Beads in flight
      if (beads.length) {
        ctx.fillStyle = C.bead; ctx.shadowColor = C.bead; ctx.shadowBlur = beads.length > 150 ? 0 : 8; ctx.beginPath();
        for (const b of beads) { const p = beadPos(b); ctx.moveTo(p[0] + G.beadR, p[1]); ctx.arc(p[0], p[1], G.beadR, 0, Math.PI * 2); }
        ctx.fill(); ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    }
    // A bead follows the same curve as the strands. On the floor of its bin it bounces once, low (a
    // physical thing may settle; its count and bar come when it has).
    function beadPos(b) {
      const t = b.t, s = b.s, ks = b.p.ks;
      if (s === -1) { const f = funnelGeom(); return [f.x0, f.y0 + (f.y1 - f.y0) * t * t]; }
      if (s === n) {
        const drop = G.H - 2 - G.beadR - G.binTop, a = t / 0.7, q = (t - 0.7) / 0.3;
        return [binX(ks[n]), G.binTop + drop * (t < 0.7 ? a * a : 1 - 0.64 * q * (1 - q))];
      }
      const g = segGeom(s, ks[s], b.p.dirs[s]);
      return [g.x0 + (g.x1 - g.x0) * t, g.y0 - g.a * t + (g.y1 - g.y0 + g.a) * t * t];
    }

    /* ---------- Center and spread ---------- */
    const expMean = () => n * pRight, expSD = () => Math.sqrt(n * pRight * (1 - pRight));
    function valueAt(i) { let cum = 0; for (let k = 0; k <= n; k++) { cum += bins[k]; if (i < cum) return k; } return n; }
    function stats() {
      if (!total) return null;
      let sum = 0; bins.forEach((c, k) => { sum += c * k; });
      const mean = sum / total;
      let m2 = 0, m3 = 0; bins.forEach((c, k) => { const d = k - mean; m2 += c * d * d; m3 += c * d * d * d; });
      m2 /= total; m3 /= total;
      const med = (valueAt(Math.floor((total - 1) / 2)) + valueAt(Math.floor(total / 2))) / 2;
      const maxC = Math.max.apply(null, bins), modes = bins.map((c, k) => c === maxC ? k : -1).filter(k => k >= 0);
      return { mean: mean, med: med, modes: modes, sd: Math.sqrt(m2), skew: m2 > 0 ? m3 / Math.pow(m2, 1.5) : 0 };
    }

    // What the bars and the scale are heading for: a count (or share) for each bin, then the top of
    // the scale (the rules are charts.js's, hist: the tallest bar, the curve's peak)
    function heading() {
      const pc = view.percent, N = pc ? Math.max(total, plan, 1) : 1, vals = bins.map(c => c / N);
      const pk = 1 / (Math.max(0.05, expSD()) * Math.sqrt(2 * Math.PI));
      let top = Math.max.apply(null, vals);
      if (view.curve && (total > 0 || pc)) top = Math.max(top, pc ? pk : total * pk);
      if (!pc) top = Math.max(1, top, 0.92 * plan * mostLikely());
      return vals.concat(Math.max(0.0001, top));
    }
    function mostLikely() {   // the largest share any bin is expected to get
      let best = 0, c = 1;
      for (let k = 0; k <= n; k++) { best = Math.max(best, c * Math.pow(pRight, k) * Math.pow(1 - pRight, n - k)); c = c * (n - k) / (k + 1); }
      return best;
    }
    function snap() { flow = heading(); flowA = flow.slice(); }
    // Move the drawn heights along; true while they still have some way to go
    function flowOn(dt) {
      const to = heading(), a = 1 - Math.exp(-dt / LAG);
      if (!flow || flow.length !== to.length) { flowA = to.map(() => 0); flowA[to.length - 1] = to[to.length - 1]; flow = flowA.slice(); }
      const eps = to[to.length - 1] * 0.002;
      let left = false;
      to.forEach(function (x, i) {
        flowA[i] += (x - flowA[i]) * a; flow[i] += (flowA[i] - flow[i]) * a;
        if (Math.abs(x - flow[i]) > eps || Math.abs(x - flowA[i]) > eps) left = true;
      });
      if (!left) { flow = to; flowA = to.slice(); }
      return left;
    }

    /* ---------- Histogram (charts.js draws it; the bins line up with the board's) ---------- */
    function drawHist() {
      hist.style.display = view.hideHist ? 'none' : '';
      if (view.hideHist) return;
      const cs = view.center && stats();
      if (!flow || flow.length !== n + 2) snap();
      HG = ND.charts.hist({
        id: uid, W: G.W, x0: G.x0, binW: G.binW, bins: bins, total: total, colorMax: Math.max(1, dropCount),
        counts: view.counts, percent: view.percent, binNames: view.binNames, sketch: view.sketch, tags: view.tags, band: view.band,
        vals: flow.slice(0, -1), scale: flow[n + 1],
        grow: view.grow, from: view.growFrom, fade: view.ink,
        title: view.title != null ? view.title : 'Bin: times the bead went right · count above',
        curve: view.curve && (total > 0 || view.percent) ? { mu: expMean(), sd: Math.max(0.05, expSD()), dash: true, p: view.curveP } : null,
        lines: cs ? [{ name: 'Mean', v: cs.mean }, { name: 'Median', v: cs.med, dash: '6 4' }].concat(cs.modes.slice(0, 3).map(m => ({ name: 'Mode', v: m, dash: '1.5 4' }))).map(l => Object.assign(l, { alpha: view.centerA })) : null,
        hits: !!tip
      });
      hist.setAttribute('viewBox', '0 0 ' + G.W + ' ' + HG.H);
      hist.style.height = HG.H + 'px';
      hist.innerHTML = HG.html;
      hist.setAttribute('aria-label', total ? 'Histogram of ' + total.toLocaleString('en-US') + ' beads. Counts by bin: ' + bins.map((c, k) => k + ': ' + c).join(', ') : 'Histogram: no beads yet');
    }
    function drawAll() { dirty = false; drawBoard(); drawHist(); }

    // Hover or tap a bin (Sandbox)
    if (tip) {
      const showTip = function (e) {
        const t = e.target.closest ? e.target.closest('.hit') : null;
        if (!t) { tip.hidden = true; return; }
        const k = +t.getAttribute('data-k'), c = bins[k], pct = total ? (c / total * 100).toFixed(1) : '0';
        tip.textContent = 'Bin ' + k + ' (right ' + k + ' of ' + n + '): ' + c.toLocaleString('en-US') + (c === 1 ? ' bead' : ' beads') + ' · ' + pct + '%';
        tip.style.left = clamp(binX(k), 110, Math.max(110, G.W - 110)) + 'px';
        tip.style.top = (canvas.offsetHeight + 4) + 'px';
        tip.hidden = false;
      };
      hist.addEventListener('pointermove', showTip);
      hist.addEventListener('pointerdown', showTip);
      hist.addEventListener('pointerleave', function () { tip.hidden = true; });
    }

    /* ---------- Dropping ---------- */
    function drop(k, sp, pathFn) {
      if (!view.anim) {
        for (let i = 0; i < k; i++) countPath(pathFn ? pathFn(i) : makePath());
        snap(); dirty = true; pendingIdle = true; return;
      }
      if (!total && !busy) { plan = k; snap(); }
      sp = sp || SPEEDS[k] || SPEEDS[1000];
      let at = Math.max(simNow, lastQueued + sp.gap);
      for (let i = 0; i < k; i++) { queue.push({ at: at, d: sp.d, p: pathFn ? pathFn(i) : null }); lastQueued = at; at += sp.gap; }
      busy = true;
    }
    function tick(dt) {
      if (busy) {
        simNow += dt;
        while (queue.length && queue[0].at <= simNow) { const q = queue.shift(); beads.push({ p: q.p || makePath(), s: -1, t: (simNow - q.at) / q.d, d: q.d }); }
        let landed = false;
        for (let i = beads.length - 1; i >= 0; i--) {
          const b = beads[i];
          b.t += dt / b.d;
          while (b.t >= 1 && b.s <= n) {
            b.t -= 1;
            if (b.s === -1) { dropCount++; layerDirty = true; }
            else if (b.s < n) { seg[b.s][b.p.ks[b.s]][b.p.dirs[b.s]]++; layerDirty = true; }
            else { bins[b.p.ks[n]]++; total++; latest = b.p; landed = true; }
            b.s++;
          }
          if (b.s > n) beads.splice(i, 1);
        }
        if (landed && o.onChange) o.onChange();   // first, so a title the owner changes is drawn
        const flowing = flowOn(dt);
        if (!beads.length && !queue.length) { busy = false; drawAll(); if (o.onIdle) o.onIdle(); return flowing; }
        if (dirty) drawAll(); else { drawBoard(); if (landed || flowing) drawHist(); }
        return true;
      }
      const flowing = flow && flowOn(dt);
      if (pendingIdle && o.onChange) o.onChange();
      if (dirty) drawAll(); else if (flowing) drawHist();
      if (pendingIdle) { pendingIdle = false; if (o.onIdle) o.onIdle(); }
      return !!flowing;
    }

    // Every possible path, once: segment (r, k, d) carries C(r, k) × 2^(n − r − 1) paths
    function fillAllPaths() {
      clear();
      const row = [1];
      for (let r = 0; r < n; r++) {
        const w = Math.pow(2, n - r - 1);
        for (let k = 0; k <= r; k++) seg[r][k] = [row[k] * w, row[k] * w];
        for (let k = row.length; k > 0; k--) row[k] = (row[k] || 0) + row[k - 1];
      }
      bins = row.slice(); dropCount = total = Math.pow(2, n);
      snap();
    }

    const api = {
      view: view, path: path, trace: trace, stats: stats, drop: drop, tick: tick, fillAllPaths: fillAllPaths,
      expMean: expMean, expSD: expSD, binX: binX,
      clear: clear,
      halt: function () { queue = []; beads = []; busy = false; pendingIdle = false; lastQueued = -Infinity; dirty = true; },
      setRows: function (rows) { n = rows; clear(); layout(); },
      setTilt: function (p) { pRight = p; clear(); },
      setLatest: function (dirs) { latest = dirs ? path(dirs) : null; dirty = true; },
      relayout: function () { layout(); if (!busy) snap(); drawAll(); },
      redraw: function () { if (!busy) snap(); layerDirty = true; dirty = true; drawAll(); },
      touch: function () { dirty = true; },
      recolor: function () { readColors(); layerDirty = true; dirty = true; },
      state: () => ({ n: n, bins: bins, total: total, dropCount: dropCount, busy: busy, latest: latest, pRight: pRight, inFlight: beads.length, queued: queue.length }),
      geom: () => ({ G: G, hist: HG }),
      snapshot: () => ({ n: n, bins: bins.slice(), seg: seg.map(r => r.map(s => s.slice())), dropCount: dropCount, total: total }),
      restore: function (s) {
        if (s.n !== n) { n = s.n; layout(); }
        clear();
        bins = s.bins.slice(); seg = s.seg.map(r => r.map(x => x.slice())); dropCount = s.dropCount; total = s.total;
        snap();
      },
      settle: function () { snap(); drawHist(); }   // the bars at their counts now (before the lesson measures them)
    };
    readColors(); clear(); layout();
    return api;
  };
})();
