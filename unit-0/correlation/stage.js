/* Correlation — the looks, the canvas, the gym with its people, and how dots travel: APPSYCH_CORR
 * (data.js has the points; pictures.js draws the graphs the lesson and Explore are made of)
 *
 * The looks (chosen under the settings gear):
 *   clean   flat dots on a pale page
 *   board   colored chalk on black slate: the drawing is made on its own layer, then laid on the slate with the
 *           slate's grain showing through (the grain stays still while a dot slides over it)
 *   paper   cut paper: every piece lies a little above the sheet and casts a shadow
 * They differ in their palette (style.css: --co-<look>-<name> for each name in COLORS, read into L.<name> as [r, g, b]) and in
 * mode and lift. The gym (style.css: --co-gym-…) is the same in every look: a second picture laid over the first and faded away.
 * Colors by meaning: dot a student or a day, hi the one dot being read (it also has a ring), fit the line of best fit,
 * band the shape around the dots, t0 t1 t2 cool, warm and hot days (each also has its own mark).
 *
 * APPSYCH_CORR.looks()           [{ id, name }]
 * APPSYCH_CORR.createStage({ canvas, wrap, layouts: { wide: { W, H }, narrow: { W, H } }, narrowBelow, maxHeight() })
 *   →  { fit(), setLook(id), draw(fn, gym, gymFn), kit, look(), geom() }
 *   draw lays down the look's background and calls fn(c, kit); where gym (0 to 1) is over 0 it then lays the gym, drawn by
 *   gymFn(c, kit), over it that strongly. Sizes are stage units; text is never under MIN_PX on the screen.
 * APPSYCH_CORR.swarm(n)          the students or dots: where each one is and how it gets to its next place. A place is
 *   [x, y] in the plot, 0 to 1, y upward.
 *   put(pts)                     there at once           fadeIn()          and come in from nothing
 *   to(pts, { walk, spread })    on their way: walking (feet, arms and shoulders move; each faces where it is going and keeps
 *                                out of the others' way), or as dots: a spring each, so a dot starts from the speed it has,
 *                                curves a little, runs slightly past its place and settles. spread: ms over which they set off
 *   tick(dt, sx, sy) → moving    sx, sy: the plot's size in stage units
 *   base()                       the same journey with no running past, for the line of best fit and r
 *   list                         [{ x, y, vx, vy, … }]
 */
(function () {
  'use strict';
  const W = window.APPSYCH_CORR = window.APPSYCH_CORR || {};
  const TAU = Math.PI * 2, MIN_PX = 13;
  const clamp = (x, a, b) => { a = a == null ? 0 : a; b = b == null ? 1 : b; return x < a ? a : x > b ? b : x; };
  const lerp = (a, b, t) => a + (b - a) * t;
  // The lessons' even curve: it speeds up, peaks and slows down
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')';
  const mix = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
  function trace(c, pts, close) { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (close) c.closePath(); }
  function canvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }

  /* ---------- The looks ---------- */
  const DUST_A = .034;          // how strong the dust on the blackboard is
  const COLORS = ['paper', 'line', 'grid', 'text', 'muted', 'halo', 'card', 'dot', 'hi', 'fit', 'band', 't0', 't1', 't2', 'mark'];
  const DEFS = [
    { id: 'clean', name: 'Clean', mode: 'flat', extra: [],
      paintBg: function (c, G) { c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H); } },
    { id: 'board', name: 'Blackboard', mode: 'chalk', extra: ['dust'],
      paintBg: function (c, G) {
        c.fillStyle = css(this.paper); c.fillRect(0, 0, G.W, G.H);
        c.imageSmoothingQuality = 'high'; c.drawImage(dust(this.dust, G.H / G.W), 0, 0, G.W, G.H);
        const d = Math.hypot(G.W, G.H), g = c.createRadialGradient(G.W / 2, G.H * .42, d * .22, G.W / 2, G.H / 2, d * .6);
        g.addColorStop(0, css([0, 0, 0], 0)); g.addColorStop(1, css([0, 0, 0], .32)); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      } },
    { id: 'paper', name: 'Cut Paper', mode: 'flat', lift: true, extra: ['back', 'shade'],
      paintBg: function (c, G, s) {
        c.fillStyle = css(this.back); c.fillRect(0, 0, G.W, G.H);
        const w = G.W, h = G.H, m = G.narrow ? 7 : 12;
        c.save(); c.shadowColor = css(this.shade, .4); c.shadowBlur = 12 * s; c.shadowOffsetX = 2 * s; c.shadowOffsetY = 5 * s; c.fillStyle = css(this.paper);
        trace(c, [[m, m + 6], [w * .3, m - 1], [w * .66, m + 3], [w - m - 2, m], [w - m + 2, h * .45], [w - m - 3, h - m - 2], [w * .6, h - m + 3], [w * .27, h - m - 1], [m + 3, h - m + 1], [m - 2, h * .52]], true); c.fill(); c.restore();
        const n = canvas(200, 124), x = n.getContext('2d'), D = x.createImageData(200, 124), R = rng(8);
        for (let i = 0; i < 200 * 124; i++) { const k = R() * 255; D.data.set([k, k, k, 255], i * 4); }
        x.putImageData(D, 0, 0); c.globalAlpha = .03; c.drawImage(n, 0, 0, w, h); c.globalAlpha = 1;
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
    const cv = canvas(w, h), x = cv.getContext('2d'), D = x.createImageData(w, h), nz = cells(256, 23);
    const layers = (px, py, n) => { let t = 0, a = .5, m = 0; for (let q = 0; q < n; q++) { t += a * nz(px, py); m += a; px = px * 2.03 + 17.3; py = py * 2.03 + 9.1; a *= .68; } return t / m; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const big = layers(i / 75, j / 57, 6), mid = layers(i / 26 + 60, j / 21 + 20, 5);
      D.data.set([col[0], col[1], col[2], 255 * DUST_A * (.2 + .42 * step(.4, .64, big) + .5 * step(.42, .64, mid)) * (.74 + .52 * nz(i * 1.3, j * 1.3))], (j * w + i) * 4);
    }
    x.putImageData(D, 0, 0); return DUST[key] = cv;
  }
  const varOf = (id, k) => getComputedStyle(document.documentElement).getPropertyValue('--co-' + id + '-' + k).trim();
  const color = v => /^#[0-9a-f]{6}$/i.test(v) ? hex(v) : [128, 128, 128];
  function readLook(def) {
    const L = Object.assign({}, def);
    COLORS.concat(def.extra).forEach(k => { L[k] = color(varOf(def.id, k)); });
    return L;
  }
  // The gym's colors; hair and skin are lists, one pair for each kind of student
  function readGym() {
    const g = {};
    ['wood', 'plank', 'seam', 'band', 'paint', 'shirt', 'sleeve', 'spot', 'shoe', 'shade'].forEach(k => { g[k] = color(varOf('gym', k)); });
    ['hair', 'skin'].forEach(k => { g[k] = varOf('gym', k).split(/\s+/).map(color); });
    return g;
  }
  W.looks = () => DEFS.map(d => ({ id: d.id, name: d.name }));

  /* ---------- A stage ---------- */
  W.createStage = function (o) {
    const cv = o.canvas, ctx = cv.getContext('2d');
    const ink = canvas(1, 1), ic = ink.getContext('2d'), rim = canvas(1, 1), rc = rim.getContext('2d'), over = canvas(1, 1), oc = over.getContext('2d');
    const later = [];         // on the blackboard: words, held back until the chalk is on
    let L = readLook(DEFS[0]), Y = null, G = null, bgc = null, floor = null, gid = 0, grain = null, plain = false;

    function words(c, str, x, y, t) {
      t = t || {};
      const a = t.a == null ? 1 : t.a; if (a <= 0) return;
      const size = K.size(t.size);
      c.save(); c.globalAlpha *= a; c.shadowColor = 'transparent';
      if (t.rot) { c.translate(x, y); c.rotate(t.rot); x = y = 0; }
      c.font = (t.w || 700) + ' ' + size.toFixed(1) + 'px Lato, system-ui, sans-serif'; c.textAlign = t.align || 'center'; c.textBaseline = 'middle';
      if (!t.rot && t.keep !== false) {
        const w = c.measureText(str).width, left = c.textAlign === 'center' ? x - w / 2 : c.textAlign === 'right' ? x - w : x, m = G.narrow ? 12 : 20;
        if (left < m) x += m - left; else if (left + w > G.W - m) x -= left + w - (G.W - m);
      }
      if (t.halo !== false && !plain) { c.lineJoin = 'round'; c.lineWidth = t.hw || 7; c.strokeStyle = css(t.halo || L.halo); c.strokeText(str, x, y); }
      c.fillStyle = css(t.color || L.text); c.fillText(str, x, y); c.restore();
    }
    // Cut paper: what is drawn next lies h units above the sheet
    function lift(c, h) { if (!L.lift || plain) return; const s = G.scale; c.shadowColor = css(L.shade, .42); c.shadowBlur = h * 1.6 * s; c.shadowOffsetX = h * .5 * s; c.shadowOffsetY = h * s; }
    const K = {
      L: L, G: null,
      text: function (c, str, x, y, t) {
        if (L.mode === 'chalk' && !plain) { later.push({ m: c.getTransform(), a: c.globalAlpha, fn: k => words(k, str, x, y, t) }); return; }
        words(c, str, x, y, t);
      },
      // The size a label will be drawn at, and how wide it will be (stage units)
      size: s => Math.max(s || 21, MIN_PX / G.css),
      width: function (c, str, size) { c.save(); c.font = '700 ' + K.size(size).toFixed(1) + 'px Lato, system-ui, sans-serif'; const w = c.measureText(str).width; c.restore(); return w; },
      line: function (c, pts, t) {
        t = t || {}; const a = t.a == null ? 1 : t.a; if (a <= 0 || pts.length < 2) return;
        c.save(); c.globalAlpha *= a; c.lineCap = t.cap || 'round'; c.lineJoin = 'round'; c.setLineDash(t.dash || []); if (t.lift) lift(c, t.lift);
        c.strokeStyle = css(t.color || L.line); c.lineWidth = t.w || 4; trace(c, pts); c.stroke(); c.restore();
      },
      // A dot. t: mark (0 to 2: plain, a dash, a hole, so its color isn't the only sign), ring, hollow, and stretch by k along ang
      dot: function (c, x, y, r, col, t) {
        t = t || {}; const a = t.a == null ? 1 : t.a; if (a <= 0 || r <= 0) return;
        c.save(); c.globalAlpha *= a; c.translate(x, y);
        if (t.ring > 0) { c.save(); c.globalAlpha *= t.ring; c.beginPath(); c.arc(0, 0, r + 6, 0, TAU); c.lineWidth = 3; c.strokeStyle = css(L.text); c.stroke(); c.restore(); }
        if (t.k) { c.rotate(t.ang); c.scale(1 + t.k, 1 - t.k * .55); }
        if (t.hollow > 0) { c.save(); c.globalAlpha *= t.hollow; c.beginPath(); c.arc(0, 0, r - 1.5, 0, TAU); c.lineWidth = 3; c.strokeStyle = css(col); c.stroke(); c.restore(); c.globalAlpha *= 1 - t.hollow; }
        lift(c, 2.6); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = css(col, L.id === 'clean' ? .84 : 1); c.fill(); c.shadowColor = 'transparent';
        if (L.id === 'clean') { c.lineWidth = 1.6; c.strokeStyle = css(L.paper); c.stroke(); }
        if (t.k) { c.scale(1 / (1 + t.k), 1 / (1 - t.k * .55)); c.rotate(-t.ang); }
        const m = t.markA == null ? 1 : t.markA;
        if (t.mark && m > 0) {
          if (L.mode === 'chalk') c.globalCompositeOperation = 'destination-out';
          c.globalAlpha *= m; c.fillStyle = c.strokeStyle = css(L.mark); c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath();
          if (t.mark === 1) { c.moveTo(-r * .45, 0); c.lineTo(r * .45, 0); c.stroke(); } else { c.arc(0, 0, r * .4, 0, TAU); c.fill(); }
        }
        c.restore();
      },
      // A filled shape with an edge. t: fill, fa (how strong the fill is), stroke, w
      shape: function (c, path, t) {
        const a = t.a == null ? 1 : t.a; if (a <= 0) return;
        c.save(); c.globalAlpha *= a;
        if (t.fill) { c.save(); if (t.lift) lift(c, t.lift); path(c); c.fillStyle = css(t.fill, t.fa == null ? 1 : t.fa); c.fill(); c.restore(); }
        if (t.stroke) { path(c); c.lineWidth = t.w || 3; c.strokeStyle = css(t.stroke); c.stroke(); }
        c.restore();
      },
      arrow: function (c, a, b, p, col, w) {
        if (p <= 0) return; w = w || 6;
        const t = Math.atan2(b[1] - a[1], b[0] - a[0]), e = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)], h = w * 2.7;
        c.save(); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = css(col || L.line); c.lineWidth = w; trace(c, [a, [e[0] - Math.cos(t) * h * .7, e[1] - Math.sin(t) * h * .7]]); c.stroke();
        c.translate(e[0], e[1]); c.rotate(t); c.globalAlpha *= clamp(p * 5); trace(c, [[0, 0], [-h, -h * .6], [-h, h * .6]], true); c.fill(); c.restore();
      },
      // A student from above, facing ang (0 is up the floor). t: gait (where in its stride), go (how fast, 0 to 1), hi
      person: function (c, x, y, k, i, t) {
        const R = rng(i * 71 + 5), who = (i * 11 + (i >> 2) * 3) % Y.hair.length, s = Math.sin(t.gait) * t.go, shirt = mix(Y.shirt, Y.spot, t.hi || 0);
        c.save(); c.translate(x, y); c.scale(k, k);
        c.save(); c.translate(2.5, 4); c.rotate(t.ang); c.globalAlpha *= .28; c.fillStyle = css(Y.shade); c.beginPath(); c.ellipse(0, 1, 18.5, 11, 0, 0, TAU); c.fill(); c.restore();
        c.rotate(t.ang);
        [-1, 1].forEach(function (d) {         // the shoes: one forward, one back
          c.fillStyle = css(Y.shoe); c.beginPath(); c.ellipse(d * 5.4, -2 - d * s * 12, 3.6, 7, 0, 0, TAU); c.fill();
        });
        c.save(); c.translate(Math.cos(t.gait) * 1.2 * t.go, 0); c.rotate(s * .2);
        [-1, 1].forEach(function (d) {         // the arms swing the other way
          c.strokeStyle = css(mix(shirt, Y.sleeve, .35)); c.lineWidth = 6.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 14, 0); c.lineTo(d * 15.5, d * s * 8.5 - 1); c.stroke();
          c.fillStyle = css(Y.skin[who]); c.beginPath(); c.arc(d * 15.8, d * s * 11.5 - 1.5, 2.9, 0, TAU); c.fill();
        });
        c.fillStyle = css(shirt); c.beginPath(); c.ellipse(0, 0, 16, 8.6, 0, 0, TAU); c.fill();
        c.fillStyle = css(Y.sleeve, .25); c.beginPath(); c.ellipse(0, 3.4, 13.5, 4.6, 0, 0, TAU); c.fill();
        c.restore();
        c.fillStyle = css(Y.skin[who]); c.beginPath(); c.ellipse(0, -3.6, 6.4, 6.6, 0, 0, TAU); c.fill();
        c.fillStyle = css(Y.hair[who]); c.beginPath(); c.arc(0, -.6, 8, 0, TAU); c.fill();
        if (i % 3 === 0) { c.beginPath(); c.ellipse(0, 7.4, 4, 5, 0, 0, TAU); c.fill(); }      // some have a ponytail
        c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-2.2, -2.6, 3.4, 2.6, -.5, 0, TAU); c.fill();
        c.restore();
      }
    };
    // The gym's floor: planks, and a painted border along the left and the bottom where the axes are
    function paintFloor(c, x0, y1) {
      const R = rng(5), h = G.narrow ? 22 : 25;
      for (let y = 0; y < G.H; y += h) {
        let x = -R() * 260;
        while (x < G.W) {
          const l = 190 + R() * 210;
          c.fillStyle = css(mix(Y.wood, Y.plank, R() * .75)); c.fillRect(x, y, l + 1, h + 1);
          c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip();
          for (let g = 0; g < 4; g++) { c.strokeStyle = css(Y.seam, .05 + .07 * R()); c.lineWidth = .8; const yy = y + R() * h, a = R() * 3; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + l * .3, yy + a, x + l * .6, yy - a, x + l, yy + a * .5); c.stroke(); }
          c.restore();
          c.fillStyle = css(Y.seam, .3); c.fillRect(x, y, 1, h); x += l;
        }
        c.fillStyle = css(Y.seam, .2); c.fillRect(0, y, G.W, 1);
      }
      const g = c.createLinearGradient(0, 0, G.W, G.H); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,40,10,.1)'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      c.fillStyle = css(Y.band, .95); c.fillRect(0, 0, x0, G.H); c.fillRect(0, y1, G.W, G.H - y1);
      c.strokeStyle = css(Y.paint); c.lineWidth = 5; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0, y1); c.lineTo(G.W, y1); c.stroke();
    }
    // Blackboard: the slate's grain, one tile for each use, at the canvas's own pixels. line takes chalk away; edge is where
    // the chalk has caught just outside a shape
    function tiles() {
      if (grain && grain.s === G.scale) return grain;
      const n = Math.max(64, Math.round(256 / Math.max(1, G.scale))), px = Math.round(n * 1.15 * G.scale), nl = Math.max(8, Math.round(n / 5)), A = cells(n, 11), B = cells(n, 31), low = cells(nl, 41), k = n / px, kl = nl / px;
      const tile = function (f) {
        const t = canvas(px, px), x = t.getContext('2d'), D = x.createImageData(px, px);
        for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) D.data[(j * px + i) * 4 + 3] = 255 * f(A(i * k, j * k), B(i * k, j * k), low(i * kl, j * kl));
        x.putImageData(D, 0, 0); return x.createPattern(t, 'repeat');
      };
      return grain = { s: G.scale, line: tile((a, b, m) => .17 * (1 - a) + .08 * (1 - m)), edge: tile((a, b) => step(.44, .62, b)) };
    }
    function wear(k, p, w, h, op) { k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = op; k.fillStyle = p; k.fillRect(0, 0, w, h); k.restore(); }
    // Lays the drawing on the slate as chalk: a rough edge just outside each shape, then the shape with the grain showing through it
    function chalkOn() {
      const w = ink.width, h = ink.height, r = 1.25 * G.scale, t = tiles();
      if (rim.width !== w || rim.height !== h) { rim.width = w; rim.height = h; }
      rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalAlpha = .55; rc.globalCompositeOperation = 'copy';
      [[0, -r], [.87 * r, .5 * r], [-.87 * r, .5 * r]].forEach(function (d) { rc.drawImage(ink, d[0], d[1]); rc.globalCompositeOperation = 'source-over'; });
      wear(rc, t.edge, w, h, 'destination-in');
      rc.globalAlpha = 1; rc.drawImage(ink, 0, 0);
      wear(rc, t.line, w, h, 'destination-out');
      ctx.drawImage(rim, 0, 0);
    }
    function fit() {
      const wrapW = o.wrap.clientWidth || 600, narrow = wrapW < (o.narrowBelow || 560), lay = narrow ? o.layouts.narrow : o.layouts.wide;
      let w = wrapW;
      if (!narrow && o.maxHeight) w = Math.min(w, Math.max(480, Math.round(o.maxHeight() * lay.W / lay.H)));
      const d = Math.min(2, window.devicePixelRatio || 1), h = Math.round(w * lay.H / lay.W);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = ink.width = over.width = Math.round(w * d); cv.height = ink.height = over.height = Math.round(h * d);
      G = K.G = { W: lay.W, H: lay.H, narrow: narrow, scale: cv.width / lay.W, css: w / lay.W, id: ++gid };
      bgc = floor = null;
    }
    const units = c => c.setTransform(G.scale, 0, 0, G.scale, 0, 0);
    function draw(fn, gym, gymFn) {
      if (!G) fit();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      if (!(gym >= 1)) {
        if (!bgc) { bgc = canvas(cv.width, cv.height); const b = bgc.getContext('2d'); units(b); L.paintBg(b, G, G.scale); }
        ctx.drawImage(bgc, 0, 0);
        if (L.mode !== 'chalk') { units(ctx); ctx.save(); fn(ctx, K); ctx.restore(); }
        else {
          ic.setTransform(1, 0, 0, 1, 0, 0); ic.clearRect(0, 0, ink.width, ink.height); units(ic); ic.save(); fn(ic, K); ic.restore();
          ctx.setTransform(1, 0, 0, 1, 0, 0); chalkOn();
          later.splice(0).forEach(function (o) { ctx.save(); ctx.setTransform(o.m); ctx.globalAlpha = o.a; o.fn(ctx); ctx.restore(); });
        }
      }
      if (!(gym > 0) || !gymFn) return;
      if (!Y) Y = readGym();
      plain = true;
      if (!floor) { floor = canvas(cv.width, cv.height); const f = floor.getContext('2d'); units(f); const b = o.court(G); paintFloor(f, b.x0, b.y1); }
      oc.setTransform(1, 0, 0, 1, 0, 0); oc.drawImage(floor, 0, 0); units(oc); oc.save(); gymFn(oc, K, Y); oc.restore();
      plain = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = gym; ctx.drawImage(over, 0, 0); ctx.globalAlpha = 1;
    }
    return {
      fit: fit, draw: draw, kit: K, look: () => L, geom: () => G || (fit(), G),
      setLook: function (id) { L = K.L = readLook(DEFS.filter(d => d.id === id)[0] || DEFS[0]); bgc = null; if (G) G = K.G = Object.assign({}, G, { id: ++gid }); }
    };
  };

  /* ---------- The students and dots ---------- */
  const SUB = 1000 / 120;               // the springs are stepped this often (ms), so a journey is the same at any frame rate
  const WALK = 200, NEAR = 31;          // a student's top speed (units a second), and how close two may pass
  W.swarm = function (n) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const R = rng(i * 31 + 7);
      list.push({ x: .5, y: .5, vx: 0, vy: 0, bx: .5, by: .5, bvx: 0, bvy: 0, tx: .5, ty: .5, wait: 0, walk: false, on: false, gait: R() * TAU, go: 0, ang: 0, rest: (R() - .5) * .5, pace: .9 + R() * .22, om: 5.1 + R() * 1.1, skew: (R() - .5) * .16, hit: 9, jig: 0 });
      list[i].ang = list[i].rest;
    }
    let left = 0, fade = 1;
    const off = d => { const a = d.rest - d.ang; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    const busy = d => d.on || d.hit < .6 || d.walk && (d.go > .02 || off(d) > .02);
    const S = {
      list: list,
      alpha: () => fade,
      put: function (pts) {
        list.forEach(function (d, i) { const p = pts[i]; d.x = d.bx = d.tx = p[0]; d.y = d.by = d.ty = p[1]; d.vx = d.vy = d.bvx = d.bvy = 0; d.on = false; d.go = 0; d.hit = 9; d.ang = d.rest; }); left = 0;
      },
      fadeIn: function () { fade = 0; },
      to: function (pts, o) {
        o = o || {}; const spread = o.spread == null ? 220 : o.spread;
        list.forEach(function (d, i) { const p = pts[i]; d.tx = p[0]; d.ty = p[1]; if (d.walk !== !!o.walk) { d.walk = !!o.walk; d.vx = d.vy = 0; } if (!d.on) d.wait = spread * rng(i * 13 + 3)(); d.on = true; d.hit = 9; });
      },
      at: pts => list.every((d, i) => Math.abs(d.tx - pts[i][0]) < 1e-6 && Math.abs(d.ty - pts[i][1]) < 1e-6),
      moving: () => fade < 1 || list.some(busy),
      // Every one at its place, now
      finish: function () { list.forEach(d => { d.x = d.bx = d.tx; d.y = d.by = d.ty; d.vx = d.vy = d.bvx = d.bvy = 0; d.on = false; d.go = 0; d.hit = 9; }); fade = 1; },
      base: () => list.map(d => [d.bx, d.by]),
      tick: function (dt, sx, sy) {
        if (fade < 1) fade = Math.min(1, fade + dt / 350);
        left += dt; let any = fade < 1;
        while (left >= SUB) { left -= SUB; stepAll(SUB / 1000, sx, sy); }
        return any || list.some(busy);
      }
    };
    function stepAll(h, sx, sy) {
      list.forEach(function (d, i) {
        if (d.hit < .6) d.hit += h;
        if (!d.on) { d.go = Math.max(0, d.go - h * 5); if (d.walk) turn(d, d.rest, h, 4); return; }
        if (d.wait > 0) { d.wait -= h * 1000; return; }
        const dx = (d.tx - d.x) * sx, dy = (d.ty - d.y) * sy, D = Math.hypot(dx, dy);
        if (d.walk) {
          const top = Math.min(WALK * d.pace * sx / 850, Math.sqrt(2 * 300 * D)); let wx = D ? dx / D * top : 0, wy = D ? dy / D * top : 0;
          list.forEach(function (q, j) {          // step around the others
            if (j === i) return;
            const ex = (d.x - q.x) * sx, ey = (d.y - q.y) * sy, m = Math.hypot(ex, ey), lim = NEAR * Math.min(1, sx / 850);
            if (m < lim && m > .01) { const k = (lim - m) / lim * 210 * Math.min(1, D / 70); wx += (ex / m - ey / m * .5) * k; wy += (ey / m + ex / m * .5) * k; }
          });
          const k = Math.min(1, h * 7);
          d.vx += (wx - d.vx) * k; d.vy += (wy - d.vy) * k;           // units a second while walking
          d.x += d.vx * h / sx; d.y += d.vy * h / sy;
          const v = Math.hypot(d.vx, d.vy);
          d.gait += v * h / 21 * Math.PI * .72; d.go += (Math.min(1, v / 70) - d.go) * Math.min(1, h * 9);
          if (v > 12) turn(d, Math.atan2(d.vx, d.vy), h, 9);
          if (D < 1.2 && v < 40) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; d.on = false; }
          d.bx = d.x; d.by = d.y; d.bvx = d.bvy = 0; return;
        }
        const a = d.om * (1 + d.skew), b = d.om * (1 - d.skew), z = .72;
        d.vx += (a * a * (d.tx - d.x) - 2 * z * a * d.vx) * h; d.vy += (b * b * (d.ty - d.y) - 2 * z * b * d.vy) * h;
        d.x += d.vx * h; d.y += d.vy * h;
        const w = 5.4;
        d.bvx += (w * w * (d.tx - d.bx) - 2 * w * d.bvx) * h; d.bvy += (w * w * (d.ty - d.by) - 2 * w * d.bvy) * h;
        d.bx += d.bvx * h; d.by += d.bvy * h;
        const v = Math.hypot(d.vx * sx, d.vy * sy);
        if (d.hit > 1 && D < 7) { d.hit = 0; d.jig = Math.min(.2, v / 1300); }          // it wobbles as it lands
        if (D < .5 && v < 5 && Math.hypot((d.tx - d.bx) * sx, (d.ty - d.by) * sy) < .4) { d.x = d.bx = d.tx; d.y = d.by = d.ty; d.vx = d.vy = d.bvx = d.bvy = 0; d.on = false; }
      });
    }
    function turn(d, to, h, k) { let a = to - d.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); d.ang += a * Math.min(1, h * k); }
    return S;
  };
  // How a dot's shape follows its speed and its landing: { k, ang } for kit.dot
  W.stretch = function (d, sx, sy) {
    const v = Math.hypot(d.vx * sx, d.vy * sy), k = d.walk ? 0 : clamp((v - 60) / 2600, 0, .26);
    if (k > .012) return { k: k, ang: Math.atan2(-d.vy * sy, d.vx * sx) };
    if (d.hit < .6 && d.jig > .01) return { k: d.jig * Math.exp(-6 * d.hit) * Math.sin(24 * d.hit), ang: 0 };
    return { k: 0, ang: 0 };
  };

  Object.assign(W, { TAU: TAU, clamp: clamp, lerp: lerp, ease: ease, rng: rng, hex: hex, css: css, mix: mix, trace: trace });
})();
