/* The Neuron and The Synapse — the neuron itself: APPSYCH_NEURO.cell (after look.js)
 *
 * One fixed drawing, the same for every student and in both looks: seed 82 of look.js's generator. The shape depends on the
 * order of the calls below. It is in 1000 x 620 units; a scene places it with a transform T = { x, y, k }.
 *
 * cell.SOMA, .dend, .AX (the axon's path), .MY (the myelin segments, as distances along AX, with
 * bare gaps between), .TERM (the axon terminals' paths), .tips (three ways in, from a far dendrite
 * tip to the cell body), .WAY (one message's whole path), .BOX (the drawing's bounds), .FULL.
 * cell.fitTo(rect) → the T that fits the whole neuron in { x, y, w, h }
 * cell.paint(c, K, slot, T, g, dim, alpha)   draws it. g: how much of each part has grown
 *   ({ soma 0-1, dend (distance), axon 0-1, my [0-1 x5], term (distance) }; FULL when left out);
 *   dim: how far each part is faded toward the background ({ dend, soma, axon, my, term }, 0-1:
 *   the others, while one part is being named). The finished picture is kept as a layer per slot
 *   (a name: one per place the cell is drawn in a frame) and redrawn only when T, g, dim, the look
 *   or the stage's size changes: the cell is about 600 short strokes, too many to draw every frame
 *   on a school Chromebook.
 * cell.parts(c, g, col, L, edge)    the strokes themselves, for a caller's own colors
 * cell.back(c, L, G)                Stain's other cells, out of focus (drawn once, in the background)
 */
(function () {
  'use strict';
  const N = window.APPSYCH_NEURO, clamp = N.clamp, lerp = N.lerp, mix = N.mix, css = N.css, mkPath = N.mkPath, sub = N.sub, trace = N.trace, TAU = N.TAU;

  /* ---------- The shape ---------- */
  const R = N.rng(82), SOMA = { x: 300, y: 312, r: 46 }, dend = [];
  function grow(x, y, a, len, w, depth, d0, parent) {
    const n = Math.max(4, Math.round(len / 11)), pts = [[x, y]], bend = (R() - .5) * .1;
    for (let i = 0; i < n; i++) { a += bend + (R() - .5) * .24; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; pts.push([x, y]); }
    const id = dend.push({ path: mkPath(pts), w0: w, w1: w * .62, d0: d0, parent: parent }) - 1;
    if (depth < 3) { const k = depth === 0 || R() < .72 ? 2 : 1; for (let j = 0; j < k; j++) grow(x, y, a + (k === 2 ? (j ? 1 : -1) * (.32 + R() * .36) : (R() - .5) * .5), len * (.6 + R() * .2), w * .62, depth + 1, d0 + len, id); }
  }
  [-2.7, -2.0, -1.28, 3.12, 2.4, 1.55].forEach(function (a) { grow(SOMA.x + Math.cos(a) * SOMA.r * .8, SOMA.y + Math.sin(a) * SOMA.r * .8, a, 72 + R() * 22, 12, 0, 0, -1); });
  const BLOB = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = SOMA.r * (1 + (R() - .5) * .16); BLOB.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const AX = mkPath(Array.from({ length: 49 }, function (_, i) { const u = i / 48; return [SOMA.x + SOMA.r - 8 + u * 446, SOMA.y + 20 * Math.sin(u * Math.PI * 1.1) - 10 * u]; }));
  const MY = [0, 1, 2, 3, 4].map(k => [44 + k * 75, 106 + k * 75]);
  const AXE = AX.pts[AX.pts.length - 1], TERM = [-1.0, -.52, -.04, .46, .98].map(function (a0) {
    const len = 80 + R() * 32, pts = [AXE.slice()]; let a = a0, x = AXE[0], y = AXE[1];
    for (let i = 0; i < 7; i++) { a += (R() - .5) * .12; x += Math.cos(a) * len / 7; y += Math.sin(a) * len / 7; pts.push([x, y]); }
    return mkPath(pts);
  });
  const chainOf = function (id) { let pts = []; for (let i = id; i >= 0; i = dend[i].parent) pts = pts.concat(dend[i].path.pts.slice().reverse()); pts.push([SOMA.x, SOMA.y]); return mkPath(pts); };
  const tips = [3, 0, 5].map(function (root) { let best = -1; dend.forEach(function (d, i) { let r = i; while (dend[r].parent >= 0) r = dend[r].parent; if (r === root && (best < 0 || d.d0 > dend[best].d0)) best = i; }); return chainOf(best); });
  const WAY = mkPath(tips[0].pts.concat(AX.pts));
  const FULL = { soma: 1, dend: 1e4, axon: 1, my: [1, 1, 1, 1, 1], term: 1e4 };
  const BOX = (function () {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const see = (p, m) => { x0 = Math.min(x0, p[0] - m); y0 = Math.min(y0, p[1] - m); x1 = Math.max(x1, p[0] + m); y1 = Math.max(y1, p[1] + m); };
    dend.forEach(d => d.path.pts.forEach(p => see(p, 6))); TERM.forEach(t => t.pts.forEach(p => see(p, 10)));
    see([SOMA.x, SOMA.y], SOMA.r * 1.1); AX.pts.forEach(p => see(p, 14));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  })();

  /* ---------- Drawing ---------- */
  // g: how much of each part has grown; col(part): its color
  function parts(c, g, col, L, edge) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = css(col('dend'));
    dend.forEach(function (d) {
      const p = clamp((g.dend - d.d0) / d.path.len); if (p <= 0) return;
      const n = d.path.pts.length - 1, m = p * n;
      for (let i = 0; i < m; i++) { const a = d.path.pts[i], f = Math.min(1, m - i), b = d.path.pts[i + 1]; c.lineWidth = lerp(d.w0, d.w1, i / n); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); c.stroke(); }
    });
    if (g.axon > 0) {
      c.strokeStyle = css(col('axon'));
      if (trace(c, sub(AX, 0, AX.len * g.axon))) { c.lineWidth = 9; c.stroke(); }
      if (trace(c, sub(AX, 0, Math.min(34, AX.len * g.axon)))) { c.lineWidth = 20; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round'; }    // the thick start of the axon
    }
    c.strokeStyle = css(col('term')); c.fillStyle = css(col('term'));
    TERM.forEach(function (t) {
      const p = clamp(g.term / t.len); if (p <= 0) return;
      if (trace(c, sub(t, 0, t.len * p))) { c.lineWidth = 5.5; c.stroke(); }
      const k = clamp((g.term - t.len) / 14);
      if (k > 0) { const e = t.pts[t.pts.length - 1]; c.beginPath(); c.arc(e[0], e[1], 8.5 * k, 0, TAU); c.fill(); }
    });
    if (g.soma > 0) {
      c.fillStyle = css(col('soma')); c.beginPath();
      for (let i = 0; i <= BLOB.length; i++) { const a = BLOB[i % 14], b = BLOB[(i + 1) % 14], mx = SOMA.x + (a[0] + b[0]) / 2 * g.soma, my = SOMA.y + (a[1] + b[1]) / 2 * g.soma; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(SOMA.x + a[0] * g.soma, SOMA.y + a[1] * g.soma, mx, my); }
      c.fill();
      if (!edge) { c.fillStyle = css(mix(L.nuc, col('soma'), 1 - clamp((g.soma - .7) / .3))); c.beginPath(); c.arc(SOMA.x - 4, SOMA.y + 2, 15 * g.soma, 0, TAU); c.fill(); }
    }
    MY.forEach(function (ab, k) {
      const m = g.my[k]; if (m <= 0) return;
      const mid = (ab[0] + ab[1]) / 2, h = ((ab[1] - ab[0]) / 2 - 11) * m, pts = sub(AX, mid - h, mid + h);     // round ends reach 12 further
      c.lineCap = 'round';
      if (trace(c, pts)) { c.strokeStyle = css(col('my')); c.lineWidth = 24; c.stroke(); if (!edge) { c.strokeStyle = css(col('myFill')); c.lineWidth = 18; c.stroke(); } }
    });
  }
  function drawCell(c, L, g, dim) {
    const col = part => part === 'myFill' ? mix(L.my, L.fade, dim.my || 0) : part === 'my' ? mix(L.myEdge, L.fade, dim.my || 0) : mix(L.cell, L.fade, dim[part] || 0);
    parts(c, g, col, L);
  }
  const r3 = x => Math.round(x * 1000) / 1000;
  function paint(c, K, slot, T, g, dim, alpha) {
    g = g || FULL; dim = dim || {};
    if (alpha != null && alpha <= 0) return;
    const G = K.G, layers = K.layers = K.layers || {};
    const key = [G.id, K.L.id, r3(T.x), r3(T.y), r3(T.k), r3(g.soma), Math.round(g.dend), r3(g.axon), g.my.map(r3).join(' '), Math.round(g.term),
      ['dend', 'soma', 'axon', 'my', 'term'].map(p => r3(dim[p] || 0)).join(' ')].join('|');
    let lay = layers[slot];
    if (!lay) lay = layers[slot] = { cv: document.createElement('canvas'), key: '' };
    if (lay.key !== key) {
      lay.key = key;
      if (lay.cv.width !== G.pw || lay.cv.height !== G.ph) { lay.cv.width = G.pw; lay.cv.height = G.ph; }
      const x = lay.cv.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, G.pw, G.ph);
      x.setTransform(G.scale * T.k, 0, 0, G.scale * T.k, G.scale * T.x, G.scale * T.y);
      drawCell(x, K.L, g, dim);
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (alpha != null) c.globalAlpha *= alpha; c.drawImage(lay.cv, 0, 0); c.restore();
  }
  // Stain's other cells, out of focus behind the slide. Drawn sharp on a canvas of their own, then
  // blurred once with the canvas filter where the browser has one (a blur per stroke takes seconds
  // without a graphics chip); where it doesn't (Safari), drawn small and stretched back up, which
  // blurs too.
  function back(c, L, G) {
    const CELLS = [[640, 90, .62, 2.6, .2], [90, 470, .5, -.5, .15], [820, 560, .7, 3.4, .16]];
    const put = function (t, b) { t.translate(b[0] * G.W / 1000, b[1] * G.H / 620); t.rotate(b[3]); t.scale(b[2], b[2]); t.translate(-SOMA.x, -SOMA.y); parts(t, FULL, () => L.back, L, true); };
    if ('filter' in c) {
      const flat = document.createElement('canvas'), t = flat.getContext('2d'); flat.width = c.canvas.width; flat.height = c.canvas.height;
      CELLS.forEach(function (b) { t.save(); t.setTransform(c.getTransform()); t.globalAlpha = b[4]; put(t, b); t.restore(); });
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(7px)'; c.drawImage(flat, 0, 0); c.restore();
      return;
    }
    CELLS.forEach(function (b) {
      c.save(); c.globalAlpha = b[4];
      const s = 1 / 6, small = document.createElement('canvas'); small.width = Math.ceil(G.W * s); small.height = Math.ceil(G.H * s);
      const t = small.getContext('2d'); t.scale(s, s); put(t, b);
      c.imageSmoothingEnabled = true; c.drawImage(small, 0, 0, G.W, G.H);
      c.restore();
    });
  }
  function fitTo(r) { const k = Math.min(r.w / BOX.w, r.h / BOX.h); return { k: k, x: r.x + (r.w - BOX.w * k) / 2 - BOX.x * k, y: r.y + (r.h - BOX.h * k) / 2 - BOX.y * k }; }

  N.cell = { SOMA: SOMA, dend: dend, AX: AX, MY: MY, TERM: TERM, tips: tips, WAY: WAY, FULL: FULL, BOX: BOX, parts: parts, paint: paint, back: back, fitTo: fitTo };
})();
