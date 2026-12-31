/* Waves — the three looks, the canvas they are drawn on and the drawing pieces: window.APPSYCH_WAVES
 * (pictures.js adds the pictures the lesson and Explore are made of; lesson.js the lesson)
 *
 *
 *
 * The looks (the student chooses under the settings gear):
 *   ink    a black pen line and poster inks on paper, with a watercolor wash between a wave and
 *          its midline (the default). The drawing is made on its own layer and multiplied onto
 *          the paper, so inks darken where they overlap and a white halo under a label is paper.
 *   blue   Blueprint: a white line on deep blue with a faint drafting grid; the wash is hatching.
 *          It is drawn straight onto the sheet (no layer).
 *   board  Blackboard: colored chalk on black slate that has been wiped; the wash is the side of
 *          the chalk. The drawing is made on its own layer, which the slate's grain wears away
 *          (chalkOn). The grain stays with the slate, so a moving wave slides over it. The words
 *          are written over the chalk, clean.
 * They differ only in their palette (style.css: one --wv-<look>-… variable per name in COLORS,
 * read into L.<name> as [r, g, b]) and in mode, fill, night, tint and solid (shapes with no pen outline).
 * Colors by meaning, the same in every step: spot marks a wavelength, sun marks an amplitude (and
 * is the light); each mark also has its word beside it. A light wave is drawn in the color it
 * looks; any other wave is the pen line.
 *
 * What is drawn when: the background is painted once per size and look and kept; a wash's mask is only as large as its wave,
 * not the whole canvas; a stage is drawn only when something has changed or a wave is moving.
 *
 * APPSYCH_WAVES.looks()            [{ id, name }]
 * APPSYCH_WAVES.createStage({ canvas, wrap, layouts: { wide: { W, H }, narrow: { W, H } },
 *                             narrowBelow, maxHeight() })
 *   →  { fit(), setLook(id), draw(fn), kit, look(), geom() }
 *   fit() sizes the canvas to its wrap and picks the layout: wide, or narrow where the wrap is
 *   under narrowBelow px (a phone: a squarer stage in fewer units, so the drawing is larger).
 *   maxHeight() (optional, css px) keeps a wide stage inside the window. draw(fn) lays down the
 *   background, then calls fn(c, kit) to draw the picture in stage units.
 *   kit (K): K.L the look, K.G the geometry { W, H, narrow, scale (device px per unit), css (css
 *   px per unit), id (changes with every fit or look) }, and the pieces below. Text is never
 *   smaller than MIN_PX on the screen, whatever the stage's size, and is kept inside its sides.
 */
(function () {
  'use strict';
  const W = window.APPSYCH_WAVES = window.APPSYCH_WAVES || {};
  const TAU = Math.PI * 2, MIN_PX = 13;
  const clamp = (x, a, b) => { a = a == null ? 0 : a; b = b == null ? 1 : b; return x < a ? a : x > b ? b : x; };
  const lerp = (a, b, t) => a + (b - a) * t;
  // The lessons' even curve: it speeds up, peaks and slows down
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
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
  // y = ym − A cos(2π((x − x0)/lam − ph)): ph in cycles, counted at the source x0. A new wavelength
  // or amplitude changes the whole wave at once
  function wave(x0, x1, ym, A, lam, ph) { const pts = []; for (let x = x0; x <= x1; x += 1.5) pts.push([x, ym - A * Math.cos(TAU * ((x - x0) / lam - ph))]); return pts; }

  /* ---------- The looks ---------- */
  const DUST_A = .034;          // how strong the dust on the blackboard is
  const COLORS = ['paper', 'line', 'wash', 'spot', 'sun', 'dark', 'text', 'muted', 'halo', 'white'];
  const diag = G => Math.hypot(G.W, G.H);
  const DEFS = [
    { id: 'ink', name: 'Ink', mode: 'multiply', fill: 'wash', night: false, extra: ['grain', 'vignette'],
      tint: c => c.map(v => v * .9),
      paintBg: function (c, G) {
        c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H);
        const g0 = this.grain;
        c.fillStyle = c.createPattern(noise(160, r => [g0[0], g0[1], g0[2], r * r * 10], 2), 'repeat'); c.fillRect(0, 0, G.W, G.H);
        const d = diag(G), g = c.createRadialGradient(G.W / 2, G.H / 2, d * .255, G.W / 2, G.H / 2, d * .544);
        g.addColorStop(0, css(this.vignette, 0)); g.addColorStop(1, css(this.vignette, .16)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      } },
    { id: 'blue', name: 'Blueprint', mode: 'source-over', fill: 'hatch', night: true, extra: ['glow', 'shade', 'grid'],
      tint: c => mix(c, [255, 255, 255], .2),
      paintBg: function (c, G) {
        c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H);
        const d = diag(G), g = c.createRadialGradient(G.W / 2, G.H * .48, d * .17, G.W / 2, G.H / 2, d * .6);
        g.addColorStop(0, css(this.glow, .22)); g.addColorStop(1, css(this.shade, .3)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
        for (let x = 0; x <= G.W; x += 20) { c.fillStyle = css(this.grid, x % 100 ? .045 : .11); c.fillRect(x - .5, 0, 1, G.H); }
        for (let y = 10; y <= G.H; y += 20) { c.fillStyle = css(this.grid, (y - 10) % 100 ? .045 : .11); c.fillRect(0, y - .5, G.W, 1); }
      } },
    { id: 'board', name: 'Blackboard', mode: 'chalk', fill: 'smear', night: true, solid: true, extra: ['dust'],
      tint: c => mix(c, [255, 255, 255], .2),
      paintBg: function (c, G) {
        c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H);
        c.imageSmoothingQuality = 'high'; c.drawImage(dust(this.dust, G.H / G.W), 0, 0, G.W, G.H);
        const d = diag(G), g = c.createRadialGradient(G.W / 2, G.H * .42, d * .22, G.W / 2, G.H / 2, d * .6);
        g.addColorStop(0, css([0, 0, 0], 0)); g.addColorStop(1, css([0, 0, 0], .32)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      } }
  ];
  // Smooth noise, 0 to 1, that repeats every n cells
  function cells(n, seed) {
    const R = rng(seed), g = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) g[i] = R();
    return function (x, y) {
      x = ((x % n) + n) % n; y = ((y % n) + n) % n;
      const a = x | 0, b = y | 0, u = ease(x - a), v = ease(y - b), a1 = (a + 1) % n, b1 = (b + 1) % n;
      return lerp(lerp(g[b * n + a], g[b * n + a1], u), lerp(g[b1 * n + a], g[b1 * n + a1], u), v);
    };
  }
  const step = (a, b, x) => ease((x - a) / (b - a));
  // Blackboard: the dust left on the slate, in faint uneven patches (kept for each shape of stage)
  const DUST = {};
  function dust(col, tall) {
    const w = 500, h = Math.round(w * tall), key = css(col) + h;
    if (DUST[key]) return DUST[key];
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'), D = x.createImageData(w, h), nz = cells(256, 23);
    const layers = (px, py, n) => { let t = 0, a = .5, m = 0; for (let q = 0; q < n; q++) { t += a * nz(px, py); m += a; px = px * 2.03 + 17.3; py = py * 2.03 + 9.1; a *= .68; } return t / m; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const big = layers(i / 75, j / 57, 6), mid = layers(i / 26 + 60, j / 21 + 20, 5);
      D.data.set([col[0], col[1], col[2], 255 * DUST_A * (.2 + .42 * step(.4, .64, big) + .5 * step(.42, .64, mid)) * (.74 + .52 * nz(i * 1.3, j * 1.3))], (j * w + i) * 4);
    }
    x.putImageData(D, 0, 0); return DUST[key] = cv;
  }
  function readLook(def) {
    const st = getComputedStyle(document.documentElement), L = Object.assign({}, def);
    COLORS.concat(def.extra).forEach(function (k) { const v = st.getPropertyValue('--wv-' + def.id + '-' + k).trim(); L[k] = /^#[0-9a-f]{6}$/i.test(v) ? hex(v) : [128, 128, 128]; });
    return L;
  }
  W.looks = () => DEFS.map(d => ({ id: d.id, name: d.name }));

  /* ---------- A stage ---------- */
  W.createStage = function (o) {
    const cv = o.canvas, ctx = cv.getContext('2d');
    const ink = document.createElement('canvas'), ic = ink.getContext('2d');
    const tmp = document.createElement('canvas'), tc = tmp.getContext('2d');
    const later = [];         // what over() holds back until the ink is on the paper
    const rim = document.createElement('canvas'), rc = rim.getContext('2d');
    let L = readLook(DEFS[0]), G = null, bgc = null, gid = 0, hatch = null, smear = null, grain = null;

    // A paint is a color [r, g, b], or { color, x0, x1, f0, f1 }: the color fading in over f0 units
    // from x0 and out over f1 units before x1. The ends of a moving wave fade.
    function style(k, p) {
      if (Array.isArray(p)) return css(p);
      const w = p.x1 - p.x0; if (w < 2) return css(p.color, 0);
      const g = k.createLinearGradient(p.x0, 0, p.x1, 0);
      g.addColorStop(0, css(p.color, p.f0 ? 0 : 1)); g.addColorStop(Math.min(.5, (p.f0 || 0) / w), css(p.color));
      g.addColorStop(Math.max(.5, 1 - (p.f1 || 0) / w), css(p.color)); g.addColorStop(1, css(p.color, p.f1 ? 0 : 1));
      return g;
    }
    function words(c, str, x, y, t) {
      t = t || {};
      const a = t.a == null ? 1 : t.a; if (a <= 0) return;
      const size = Math.max(t.size || 19, MIN_PX / G.css);
      c.save(); c.globalAlpha *= a;
      c.font = (t.w || 700) + ' ' + size.toFixed(1) + 'px Lato, system-ui, sans-serif'; c.textAlign = t.align || 'center'; c.textBaseline = t.base || 'middle';
      if (t.keep !== false) {
        const w = c.measureText(str).width, left = c.textAlign === 'center' ? x - w / 2 : c.textAlign === 'right' ? x - w : x;
        if (left < 6) x += 6 - left; else if (left + w > G.W - 6) x -= left + w - (G.W - 6);
      }
      if (t.halo !== false) { c.lineJoin = 'round'; c.lineWidth = t.hw || 7; c.strokeStyle = css(L.halo); c.strokeText(str, x, y); }
      c.fillStyle = css(t.color || L.text); c.fillText(str, x, y); c.restore();
    }
    const K = {
      L: L, G: null,
      // Draws fn(c) as it is, on top of the inks: on a multiplied layer white is the paper, here it is white. On
      // the blackboard it goes on the slate under the chalk, so a faint shape stays even
      over: function (c, fn) {
        if (L.mode === 'chalk') { ctx.save(); ctx.setTransform(c.getTransform()); ctx.globalAlpha = c.globalAlpha; fn(ctx); ctx.restore(); return; }
        if (L.mode !== 'multiply') { fn(c); return; }
        later.push({ m: c.getTransform(), a: c.globalAlpha, fn: fn });
      },
      // A label, with a halo so it reads on top of the lines it sits near. On the blackboard it is held
      // back until the chalk is on
      text: function (c, str, x, y, t) {
        if (L.mode === 'chalk') { later.push({ m: c.getTransform(), a: c.globalAlpha, fn: k => words(k, str, x, y, t) }); return; }
        words(c, str, x, y, t);
      },
      // The size a label will be drawn at (stage units), for laying things out around it
      size: s => Math.max(s || 19, MIN_PX / G.css),
      // How wide a label will be (stage units)
      width: function (c, str, size) { c.save(); c.font = '700 ' + Math.max(size || 19, MIN_PX / G.css).toFixed(1) + 'px Lato, system-ui, sans-serif'; const w = c.measureText(str).width; c.restore(); return w; },
      // A stroked line. t: color or paint (a fading color), w, dash, a, cap, halo (a measuring
      // mark reads on top of the wave it crosses)
      line: function (c, pts, t) {
        if (pts.length < 2) return; t = t || {};
        const w = t.w || 5, a = t.a == null ? 1 : t.a; if (a <= 0) return;
        c.save(); c.globalAlpha *= a; c.lineCap = t.cap || (t.paint ? 'butt' : 'round'); c.lineJoin = 'round'; c.setLineDash(t.dash || []); trace(c, pts);
        if (t.halo) { c.save(); if (L.mode === 'chalk') c.globalCompositeOperation = 'destination-out'; c.strokeStyle = css(L.halo); c.lineWidth = w + 7; c.stroke(); c.restore(); }
        if (L.mode === 'multiply') c.globalCompositeOperation = 'multiply';     // inks darken where they overlap
        c.strokeStyle = style(c, t.paint || t.color || L.line); c.lineWidth = w; c.stroke(); c.restore();
      },
      // The area between a wave and its midline, drawn as a mask just large enough for the wave
      // (Ink: a wash with more pigment toward the wave and a darker edge where it dried;
      // Blueprint: drafting lines; Blackboard: the side of the chalk, under everything else), then given its paint
      fillWave: function (c, pts, ym, paint, amp) {
        if (pts.length < 2 || amp < .5) return;
        const s = G.scale, ox = Math.floor((pts[0][0] - 3) * s), oy = Math.floor((ym - amp - 4) * s);
        const pw = Math.min(G.pw, Math.ceil((pts[pts.length - 1][0] + 3) * s)) - ox, ph = Math.ceil((ym + amp + 4) * s) - oy;
        if (pw < 2 || ph < 2) return;
        if (tmp.width < pw || tmp.height < ph) { tmp.width = Math.max(tmp.width, pw); tmp.height = Math.max(tmp.height, ph); }
        tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, pw, ph);
        tc.setTransform(s, 0, 0, s, -ox, -oy);
        tc.beginPath(); tc.moveTo(pts[0][0], ym); for (let i = 0; i < pts.length; i++) tc.lineTo(pts[i][0], pts[i][1]); tc.lineTo(pts[pts.length - 1][0], ym); tc.closePath();
        if (L.fill === 'hatch') {
          if (!hatch) {
            hatch = document.createElement('canvas'); hatch.width = hatch.height = 24;
            const x = hatch.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.6; x.beginPath();
            [-24, 0, 24].forEach(function (d) { x.moveTo(d - 2, 26); x.lineTo(d + 26, -2); }); x.stroke();
          }
          const p = tc.createPattern(hatch, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().scale(.5)); tc.fillStyle = p; tc.fill();
        } else if (L.fill === 'smear') {
          const p = tc.createPattern(smearTile(), 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().scale(10.5 / 84)); tc.fillStyle = p; tc.fill();
        } else {
          const g = tc.createLinearGradient(0, ym - amp, 0, ym + amp); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.5, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,.42)');
          tc.fillStyle = g; tc.fill(); tc.lineJoin = 'round'; tc.lineWidth = 2.5; tc.strokeStyle = 'rgba(255,255,255,.3)'; tc.stroke();
        }
        tc.globalCompositeOperation = 'source-in'; tc.fillStyle = style(tc, paint); tc.fillRect(ox / s, oy / s, pw / s + 1, ph / s + 1);
        if (L.mode === 'chalk') {
          tc.setTransform(1, 0, 0, 1, -ox, -oy); wear(tc, tiles().fill, ox, oy, pw, ph);
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = c.globalAlpha; ctx.drawImage(tmp, 0, 0, pw, ph, ox, oy, pw, ph); ctx.restore(); return;
        }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (L.mode === 'multiply') c.globalCompositeOperation = 'multiply';
        c.drawImage(tmp, 0, 0, pw, ph, ox, oy, pw, ph); c.restore();
      },
      dot: function (c, x, y, r, col, a) { if (r <= 0) return; c.save(); c.globalAlpha *= a == null ? 1 : a; c.fillStyle = css(col); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); },
      // A measuring mark made of several lines, [{ pts, a }]: the halos of all of them, then the lines, so no
      // line's halo cuts into another. Lines equally opaque are one stroke: an ink would darken where two meet
      mark: function (c, parts, w, col, halo) {
        parts = parts.filter(p => p.a > 0);
        [halo == null ? 7 : halo, 0].forEach(function (wide) {
          const done = [];
          parts.forEach(function (p) {
            if (done.indexOf(p.a) >= 0) return;
            done.push(p.a);
            c.save(); c.globalAlpha *= p.a; c.lineCap = c.lineJoin = 'round'; c.beginPath();
            parts.forEach(function (q) { if (q.a === p.a) q.pts.forEach(function (pt, i) { c[i ? 'lineTo' : 'moveTo'](pt[0], pt[1]); }); });
            if (!wide && L.mode === 'multiply') c.globalCompositeOperation = 'multiply';
            if (wide && L.mode === 'chalk') c.globalCompositeOperation = 'destination-out';      // rubbed out: the slate shows
            c.strokeStyle = css(wide ? L.halo : col); c.lineWidth = w + wide; c.stroke(); c.restore();
          });
        });
      },
      // A bracket over a stretch, drawn from one end to the other
      bracket: function (c, xa, xb, y, p, col) {
        if (p <= 0) return;
        K.mark(c, [{ pts: [[xa, y - 10], [xa, y + 10]], a: clamp(p * 6) }, { pts: [[xa, y], [lerp(xa, xb, p), y]], a: 1 }, { pts: [[xb, y - 10], [xb, y + 10]], a: clamp((p - .85) * 7) }], 4, col);
      },
      // An arrow from the midline out to a peak
      varrow: function (c, x, y0, y1, p, col) {
        if (p <= 0 || Math.abs(y1 - y0) < 4) return;
        const y = lerp(y0, y1, p), d = y1 < y0 ? 1 : -1, len = Math.abs(y1 - y0), h = Math.min(10, len * .3), w = h * .8, a = clamp((p - .8) * 6);     // a short arrow is finer
        K.mark(c, [{ pts: [[x, y0], [x, y]], a: 1 }, { pts: [[x - w, y + h * d], [x, y], [x + w, y + h * d]], a: a }, { pts: [[x - w, y0 - h * d], [x, y0], [x + w, y0 - h * d]], a: a }], Math.min(4.5, len * .14), col, 4);
      },
      // A key moment's ring, spreading from (x, y): k runs 0 to 1
      ring: function (c, x, y, r0, r1, k, col) {
        if (k <= 0 || k >= 1) return;
        c.save(); c.globalAlpha *= 1 - k; c.beginPath(); c.arc(x, y, lerp(r0, r1, ease(k)), 0, TAU); c.lineWidth = 5; c.strokeStyle = css(col || L.spot); c.stroke(); c.restore();
      },
      // A check that draws in on a disc: m is seconds since the match
      check: function (c, cx, cy, m, r) {
        if (m <= 0) return;
        r = r || 38;
        const k = ease((m - .45) / .5), s = r / 38, all = mkPath([[cx - 20 * s, cy + 2 * s], [cx - 6 * s, cy + 17 * s], [cx + 22 * s, cy - 16 * s]]);
        c.save(); c.globalAlpha *= ease((m - .35) / .3); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = css(L.sun); c.fill(); c.restore();
        K.line(c, sub(all, 0, all.len * k), { w: 8 * s, color: L.night ? L.paper : L.text });
      }
    };
    // Blackboard: the slate's grain, one tile for each use, at the canvas's own pixels. line and fill
    // take chalk away; edge is where the chalk has caught just outside a shape
    function tiles() {
      if (grain && grain.s === G.scale) return grain;
      const n = Math.max(64, Math.round(256 / Math.max(1, G.scale))), px = Math.round(n * 1.15 * G.scale), A = cells(n, 11), B = cells(n, 31), low = cells(Math.max(8, Math.round(n / 5)), 41), k = n / px, kl = Math.max(8, Math.round(n / 5)) / px;
      const tile = function (f) {
        const t = document.createElement('canvas'); t.width = t.height = px;
        const x = t.getContext('2d'), D = x.createImageData(px, px);
        for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) D.data[(j * px + i) * 4 + 3] = 255 * f(A(i * k, j * k), B(i * k, j * k), low(i * kl, j * kl));
        x.putImageData(D, 0, 0); return x.createPattern(t, 'repeat');
      };
      return grain = { s: G.scale, line: tile((a, b, m) => .17 * (1 - a) + .08 * (1 - m)), edge: tile((a, b) => step(.44, .62, b)), fill: tile((a, b, m) => .55 * step(.35, .75, a) * (.5 + .5 * m)) };
    }
    function wear(k, p, x, y, w, h, op) { k.save(); k.globalAlpha = 1; k.globalCompositeOperation = op || 'destination-out'; k.fillStyle = p; k.fillRect(x, y, w, h); k.restore(); }
    function smearTile() {
      if (smear) return smear;
      smear = document.createElement('canvas'); smear.width = 84; smear.height = 153;
      const x = smear.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 52; x.beginPath();
      [-84, 0, 84, 168].forEach(function (d) { x.moveTo(d - 84, 306); x.lineTo(d + 84, 0); x.lineTo(d + 168, -153); }); x.stroke();
      return smear;
    }
    // Lays the drawing on the slate as chalk: a rough edge just outside each shape, then the shape with
    // the grain showing through it
    function chalkOn() {
      const w = ink.width, h = ink.height, r = 1.25 * G.scale, t = tiles();
      if (rim.width !== w || rim.height !== h) { rim.width = w; rim.height = h; }
      rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalAlpha = .55; rc.globalCompositeOperation = 'copy';
      [[0, -r], [.87 * r, .5 * r], [-.87 * r, .5 * r]].forEach(function (d) { rc.drawImage(ink, d[0], d[1]); rc.globalCompositeOperation = 'source-over'; });
      wear(rc, t.edge, 0, 0, w, h, 'destination-in');
      rc.globalAlpha = 1; rc.drawImage(ink, 0, 0);
      wear(rc, t.line, 0, 0, w, h);
      ctx.drawImage(rim, 0, 0);
    }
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
        const b = bgc.getContext('2d'); b.setTransform(G.scale, 0, 0, G.scale, 0, 0); L.paintBg(b, G);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      if (L.mode === 'source-over') { ctx.setTransform(G.scale, 0, 0, G.scale, 0, 0); ctx.save(); fn(ctx, K); ctx.restore(); return; }
      ic.setTransform(1, 0, 0, 1, 0, 0); ic.clearRect(0, 0, ink.width, ink.height);
      ic.setTransform(G.scale, 0, 0, G.scale, 0, 0); ic.save(); fn(ic, K); ic.restore();
      if (L.mode === 'chalk') { ctx.setTransform(1, 0, 0, 1, 0, 0); chalkOn(); }
      else { ctx.globalCompositeOperation = L.mode; ctx.drawImage(ink, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
      later.splice(0).forEach(function (o) { ctx.save(); ctx.setTransform(o.m); ctx.globalAlpha = o.a; o.fn(ctx); ctx.restore(); });
    }
    return {
      fit: fit, draw: draw, kit: K, look: () => L, geom: () => G,
      // Reads the palette again too, so it also serves a change of the page's colors
      setLook: function (id) { L = K.L = readLook(DEFS.filter(d => d.id === id)[0] || DEFS[0]); bgc = null; if (G) G = K.G = Object.assign({}, G, { id: ++gid }); }
    };
  };

  Object.assign(W, { TAU: TAU, clamp: clamp, lerp: lerp, ease: ease, rng: rng, hex: hex, css: css, mix: mix, mkPath: mkPath, at: at, sub: sub, trace: trace, wave: wave });
})();
