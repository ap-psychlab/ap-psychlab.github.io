/* The Neuron and The Synapse — the two looks and the canvas they are drawn on:
 * window.APPSYCH_NEURO (with cell.js, which adds the neuron itself as APPSYCH_NEURO.cell)
 *
 * This file, look.css and cell.js hold only the looks, the canvas and the neuron's shape, nothing about either lesson's
 * steps, and have a namespace of their own. Both lessons load them: ../synapse/ by relative path.
 *
 * The looks (the student chooses under the settings gear):
 *   ink     a pen drawing on paper (the default). The drawing is multiplied onto the paper, so a
 *           white halo under a label lets the paper show through and hides the lines beneath it.
 *   stain   a dark cell on an amber slide, with other cells out of focus behind it; the message
 *           glows.
 * They differ only in their palette (look.css: one --ink-… or --stain-… variable per name in
 * COLORS, read into L.<camelCase> as [r, g, b]) and three flags (mode, glow, backCells).
 * Colors by meaning, the same in every step: signal is the message and positive charge; cool is rest and negative charge;
 * gold is the threshold; refr is the refractory stretch (always hatched as well). Each also has a label, a sign or a
 * pattern. The names from ves on are The Synapse's.
 *
 * APPSYCH_NEURO.looks()            [{ id, name }]
 * APPSYCH_NEURO.createStage({ canvas, wrap, layouts: { wide: { W, H }, narrow: { W, H } },
 *                             narrowBelow, maxHeight() })
 *   →  { fit(), setLook(id), draw(fn), kit, look(), geom() }
 *   fit() sizes the canvas to its wrap and picks the layout: wide, or narrow where the wrap is
 *   under narrowBelow px (a phone: a taller stage in fewer units, so the drawing is larger). maxHeight() (optional, css px)
 *   keeps a wide stage inside
 *   the window. draw(fn) paints the look's background (drawn once per size and look, kept as a
 *   layer), then calls fn(c, kit) to draw the picture in stage units, then lays it over the
 *   background in the look's way.
 *   kit (K): K.L the look, K.G the geometry { W, H, narrow, scale (device px per unit), css (css
 *   px per unit), id (changes with every fit or look: for cached layers) }, and the drawing pieces
 *   below. Text is never smaller than MIN_PX on the screen, whatever the stage's size, and is
 *   kept inside the stage's sides.
 */
(function () {
  'use strict';
  const N = window.APPSYCH_NEURO = window.APPSYCH_NEURO || {};
  const TAU = Math.PI * 2, MIN_PX = 13;
  const clamp = (x, a, b) => { a = a == null ? 0 : a; b = b == null ? 1 : b; return x < a ? a : x > b ? b : x; };
  const lerp = (a, b, t) => a + (b - a) * t;
  // The lessons' even curve: it speeds up, peaks and slows down
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  // A small seeded generator: the neuron's shape is its seed 82, so it must not change
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')';
  const mix = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));

  /* ---------- Paths as point lists ---------- */
  function mkPath(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts: pts, cum: cum, len: cum[cum.length - 1] }; }
  function at(p, s) { s = clamp(s, 0, p.len); let i = 1; while (i < p.cum.length - 1 && p.cum[i] < s) i++; const a = p.pts[i - 1], b = p.pts[i], f = (s - p.cum[i - 1]) / ((p.cum[i] - p.cum[i - 1]) || 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }
  function sub(p, s0, s1) { s0 = clamp(s0, 0, p.len); s1 = clamp(s1, 0, p.len); if (s1 <= s0) return []; const out = [at(p, s0)]; for (let i = 0; i < p.pts.length; i++) if (p.cum[i] > s0 && p.cum[i] < s1) out.push(p.pts[i]); out.push(at(p, s1)); return out; }
  function trace(c, pts) { if (pts.length < 2) return false; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); return true; }
  function noise(n, f, seed) {
    const cv = document.createElement('canvas'); cv.width = cv.height = n;
    const x = cv.getContext('2d'), d = x.createImageData(n, n), R = rng(seed || 1);
    for (let i = 0; i < n * n; i++) d.data.set(f(R()), i * 4);
    x.putImageData(d, 0, 0); return cv;
  }

  /* ---------- The looks ---------- */
  const COLORS = ['paper', 'fade', 'cell', 'my', 'my-edge', 'nuc', 'glia', 'signal', 'cool', 'refr', 'gold', 'pos-out', 'neg-out', 'pos-in', 'neg-in',
    'tube', 'wall', 'text', 'muted', 'in-text', 'in-muted', 'halo', 'chip',
    'ves', 'ves-edge', 'nt', 'nt2', 'rec', 'chan', 'drug', 'drug-edge', 'muscle', 'body', 'body-2'];
  const diag = G => Math.hypot(G.W, G.H);
  const DEFS = [
    { id: 'ink', name: 'Ink', mode: 'multiply', glow: false, backCells: false, haloA: 1, extra: ['grain', 'vignette'],
      paintBase: function (c, G) { c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H); },
      paintGrain: function (c, G) {
        const g0 = this.grain;
        c.fillStyle = c.createPattern(noise(160, r => [g0[0], g0[1], g0[2], r * r * 10], 2), 'repeat'); c.fillRect(0, 0, G.W, G.H);
        const d = diag(G), g = c.createRadialGradient(G.W / 2, G.H / 2, d * .255, G.W / 2, G.H / 2, d * .544);
        g.addColorStop(0, css(this.vignette, 0)); g.addColorStop(1, css(this.vignette, .16)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      } },
    { id: 'stain', name: 'Stain', mode: 'source-over', glow: true, backCells: true, haloA: .92, extra: ['bg-1', 'bg-2', 'bg-3', 'blot-dark', 'blot-light', 'back', 'grain'],
      paintBase: function (c, G) {
        const d = diag(G);
        let g = c.createRadialGradient(G.W * .47, G.H * .468, d * .051, G.W / 2, G.H / 2, d * .595);
        g.addColorStop(0, css(this.bg1)); g.addColorStop(.6, css(this.bg2)); g.addColorStop(1, css(this.bg3)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
        const R = rng(9);
        for (let i = 0; i < 40; i++) {
          const x = R() * G.W, y = R() * G.H, r = 40 + R() * 160, dark = R() < .5;
          g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, dark ? css(this.blotDark, .07) : css(this.blotLight, .09)); g.addColorStop(1, css(this.blotDark, 0)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
        }
      },
      paintGrain: function (c, G) { const g0 = this.grain; c.fillStyle = c.createPattern(noise(160, r => [g0[0], g0[1], g0[2], r * r * 30], 4), 'repeat'); c.fillRect(0, 0, G.W, G.H); } }
  ];
  const camel = s => s.replace(/-(\w)/g, (m, ch) => ch.toUpperCase());
  function readLook(def) {
    const st = getComputedStyle(document.documentElement), L = Object.assign({}, def);
    COLORS.concat(def.extra).forEach(function (k) { const v = st.getPropertyValue('--' + def.id + '-' + k).trim(); L[camel(k)] = /^#[0-9a-f]{6}$/i.test(v) ? hex(v) : [128, 128, 128]; });
    return L;
  }
  N.looks = () => DEFS.map(d => ({ id: d.id, name: d.name }));

  /* ---------- A stage ---------- */
  N.createStage = function (o) {
    const cv = o.canvas, ctx = cv.getContext('2d');
    const ink = document.createElement('canvas'), ic = ink.getContext('2d');
    let L = readLook(DEFS[0]), G = null, bgc = null, gid = 0;
    const K = {
      L: L, G: null,
      // A label, with a halo so it reads on top of the lines it sits near
      text: function (c, str, x, y, t) {
        t = t || {};
        const a = t.a == null ? 1 : t.a; if (a <= 0) return;
        const size = Math.max(t.size || 19, MIN_PX / G.css);
        c.save(); c.globalAlpha *= a;
        c.font = (t.w || 700) + ' ' + size.toFixed(1) + 'px Lato, system-ui, sans-serif'; c.textAlign = t.align || 'center'; c.textBaseline = t.base || 'middle';
        if (t.keep !== false) {
          const w = c.measureText(str).width, left = c.textAlign === 'center' ? x - w / 2 : c.textAlign === 'right' ? x - w : x;
          if (left < 6) x += 6 - left; else if (left + w > G.W - 6) x -= left + w - (G.W - 6);
        }
        if (t.halo !== false) { c.lineJoin = 'round'; c.lineWidth = t.hw || 7; c.strokeStyle = typeof t.halo === 'string' ? t.halo : css(L.halo, L.haloA); c.strokeText(str, x, y); }
        c.fillStyle = css(t.color || L.text); c.fillText(str, x, y); c.restore();
      },
      // The size a label will be drawn at (stage units), for laying things out around it
      size: s => Math.max(s || 19, MIN_PX / G.css),
      seg: function (c, pts, col, w, t) {
        if (pts.length < 2) return; t = t || {};
        c.save(); c.globalAlpha *= t.a == null ? 1 : t.a; c.lineCap = t.cap || 'round'; c.lineJoin = 'round'; c.setLineDash(t.dash || []);
        if (t.halo) { trace(c, pts); c.strokeStyle = css(L.halo, L.haloA); c.lineWidth = w + 6; c.stroke(); }
        trace(c, pts); c.strokeStyle = css(col); c.lineWidth = w; c.stroke(); c.restore();
      },
      // A lit stretch of a path: the message
      glow: function (c, pts, col, w, a) {
        a = a == null ? 1 : a;
        if (pts.length < 2 || a <= 0) return;
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
        if (L.glow) { c.shadowColor = css(col, .95); c.shadowBlur = 16 * G.scale; } else { trace(c, pts); c.strokeStyle = css(L.halo); c.lineWidth = w + 5; c.stroke(); }
        trace(c, pts); c.strokeStyle = css(col); c.lineWidth = w; c.stroke(); c.restore();
      },
      dot: function (c, x, y, r, col, a) { if (r <= 0) return; c.save(); c.globalAlpha *= a == null ? 1 : a; c.fillStyle = css(col); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); },
      // A label with a line to what it names. u runs 0 to 1 over about 1.3 s: the line draws,
      // then the words fade in. t: { align, dx, dy, gap (the line stops short of the words), color, alpha }
      named: function (c, str, lx, ly, tx, ty, u, t) {
        t = t || {};
        const p = ease((u * 1.3 - .3) / .6), al = t.alpha == null ? 1 : t.alpha; if (p <= 0 || al <= 0) return;
        const col = t.color || L.text, q = p * (1 - (t.gap || 0));
        c.save(); c.globalAlpha *= al;
        K.seg(c, [[tx, ty], [lerp(tx, lx, q), lerp(ty, ly, q)]], col, 2.5);
        K.dot(c, tx, ty, 4.5 * clamp(p * 3), col);
        K.text(c, str, lx + (t.dx || 0), ly + (t.dy || 0), { a: ease((u * 1.3 - .9) / .4), size: 21, align: t.align || 'center', color: t.color });
        c.restore();
      },
      // A bracket over a stretch, drawn from its left end
      span: function (c, xa, xb, y, p, col) {
        if (p <= 0) return;
        const parts = [[[xa, y], [lerp(xa, xb, p), y], 1], [[xa, y - 9], [xa, y + 9], clamp(p * 6)], [[xb, y - 9], [xb, y + 9], clamp((p - .85) * 7)]];
        [1, 0].forEach(h => parts.forEach(q => K.seg(c, q.slice(0, 2), col, 3.5, { a: q[2], halo: h })));     // every halo first, so none covers another part
      }
    };
    function fit() {
      const wrapW = o.wrap.clientWidth || 600, narrow = wrapW < (o.narrowBelow || 560), lay = narrow ? o.layouts.narrow : o.layouts.wide;
      let w = wrapW;
      if (!narrow && o.maxHeight) w = Math.min(w, Math.max(480, Math.round(o.maxHeight() * lay.W / lay.H)));
      const d = Math.min(2, window.devicePixelRatio || 1), h = Math.round(w * lay.H / lay.W);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = ink.width = Math.round(w * d); cv.height = ink.height = Math.round(h * d);
      G = K.G = { W: lay.W, H: lay.H, narrow: narrow, scale: cv.width / lay.W, css: w / lay.W, pw: cv.width, ph: cv.height, id: ++gid };
      bgc = null;
    }
    function draw(fn) {
      if (!G) fit();
      if (!bgc) {
        bgc = document.createElement('canvas'); bgc.width = cv.width; bgc.height = cv.height;
        const b = bgc.getContext('2d'); b.setTransform(G.scale, 0, 0, G.scale, 0, 0);
        L.paintBase(b, G); if (L.backCells && N.cell) N.cell.back(b, L, G); L.paintGrain(b, G);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      ic.setTransform(1, 0, 0, 1, 0, 0); ic.clearRect(0, 0, ink.width, ink.height);
      ic.setTransform(G.scale, 0, 0, G.scale, 0, 0); ic.save(); fn(ic, K); ic.restore();
      ctx.globalCompositeOperation = L.mode; ctx.drawImage(ink, 0, 0); ctx.globalCompositeOperation = 'source-over';
    }
    return {
      fit: fit, draw: draw, kit: K, look: () => L, geom: () => G,
      // Reads the palette again too, so it also serves a change of the page's colors
      setLook: function (id) { L = K.L = readLook(DEFS.filter(d => d.id === id)[0] || DEFS[0]); bgc = null; if (G) G = K.G = Object.assign({}, G, { id: ++gid }); }
    };
  };

  Object.assign(N, { TAU: TAU, clamp: clamp, lerp: lerp, ease: ease, rng: rng, hex: hex, css: css, mix: mix, mkPath: mkPath, at: at, sub: sub, trace: trace });
})();
