/* Correlation — the pictures the lesson and Explore are made of, each drawn from a plain object of numbers: APPSYCH_CORR
 *
 * LAYOUTS     the stage's two shapes: wide, and narrow for a phone
 * plotBox(G, side)   the plot's edges { x0, x1, y0, y1 }. side (0 to 1) makes room for r beside the plot (above it on a phone)
 * toStage(b, p), toPlot(b, x, y)   between the plot (0 to 1, y upward) and stage units
 * AXES        what an axis can measure: name, and either ends (words at its two ends) or ticks
 * drawPlot(c, K, st, sw)       a scatterplot of the swarm sw (stage.js). st, all 0 to 1 unless said:
 *     side, xL yL (the axes drawn), x y (AXES ids) and xA yA (how strongly their words show), dots, one (index of the dot being
 *     read) with hi (its color and ring), pick (the dot the keys move: a ring) and guide (its lines to the axes), fit (the line of best fit drawn), band, tint (days in
 *     their temperature's color), rd (r shown), rule (its number line), mark (r's place on it), guess with g (-1 to 1: the
 *     student's estimate), hold (the dots hollow: waiting for an answer), third (temperature behind both), two (sleep and mood) with ab ba (the arrows), pens (two groups), ask (what is compared between them)
 * drawGym(c, K, Y, st, sw)     the same places on the gym's floor; folk 1: students, 0: dots
 * drawPair(c, K, st)           graphs A and B: { a, b: { pts, r }, fit, num }
 * drawRange(c, K, st)          seven small graphs along the number line: { m: [7 strengths] }
 * drawCards(c, K, st)          three explanations of one correlation: { k: [3] (what is in each card), same (the graphs under them), pts }
 * drawScale(c, K, st)          the number line alone, large: { at: [[r, strength], …], num (a value of r shown over it) }
 * chip(cv, name, L)            a legend's swatch
 * dragger(canvas, o)           lets the student move a swarm's dots, by pointer or by keys (Enter or N: the next dot; the arrow
 *     keys move it; Shift: farther). o: { stage, swarm(), side(), grab(), change(released) }. → { on(bool), pick() }: pick is the
 *     index of the dot the keys move while the canvas has the focus, or -1
 */
(function () {
  'use strict';
  const W = window.APPSYCH_CORR, lerp = W.lerp, clamp = W.clamp, TAU = W.TAU;
  const LAYOUTS = { wide: { W: 1000, H: 620 }, narrow: { W: 600, H: 600 } };
  function plotBox(G, side) {
    return G.narrow ? { x0: 84, x1: 574, y0: lerp(26, 156, side), y1: 498 } : { x0: 98, x1: lerp(952, 640, side), y0: 38, y1: 510 };
  }
  const court = G => { const b = plotBox(G, 0); return { x0: b.x0 - 6, y1: b.y1 + 6 }; };
  const toStage = (b, p) => [lerp(b.x0, b.x1, p[0]), lerp(b.y1, b.y0, p[1])];
  const toPlot = (b, x, y) => [(x - b.x0) / (b.x1 - b.x0), (b.y1 - y) / (b.y1 - b.y0)];
  const num = (name, lo, hi, step, from) => ({ name: name, ticks: (function () { const t = []; for (let v = from == null ? lo : from; v <= hi; v += step) t.push(v); return t; })(), at: v => (v - lo) / (hi - lo) });
  const AXES = {
    height: { name: 'Height', ends: ['Shorter', 'Taller'] },
    shoe: { name: 'Shoe size', ends: ['Smaller', 'Bigger'] },
    phone: num('Hours on a phone', 0, 6, 1),
    sleep: num('Hours of sleep', 4, 11, 1),
    digit: num('Last digit of phone number', -.5, 9.5, 1, 0),
    practice: { name: 'Hours of practice', ends: ['Fewer', 'More'] },
    throws: { name: 'Free throws made', ends: ['Fewer', 'More'] },
    absent: { name: 'Days absent', ends: ['Fewer', 'More'] },
    grades: { name: 'Class grade', ends: ['Lower', 'Higher'] },
    pets: { name: 'Number of pets', ends: ['Fewer', 'More'] },
    ice: { name: 'Ice cream sold', ends: ['Less', 'More'] },
    rescue: { name: 'Water rescues', ends: ['Fewer', 'More'] },
    asleep: { name: 'Hours of sleep', ends: ['Fewer', 'More'] },
    mood: { name: 'Mood rating', ends: ['Lower', 'Higher'] },
    games: { name: 'Hours of video games', ends: ['Fewer', 'More'] },
    homework: { name: 'Homework finished', ends: ['Less', 'More'] },
    crew: { name: 'Firefighters sent', ends: ['Fewer', 'More'] },
    damage: { name: 'Damage from the fire', ends: ['Less', 'More'] },
    social: { name: 'Time on social media', ends: ['Less', 'More'] },
    lonely: { name: 'Loneliness', ends: ['Lower', 'Higher'] },
    v1: { name: 'Variable 1', ends: ['Lower', 'Higher'] },
    v2: { name: 'Variable 2', ends: ['Lower', 'Higher'] }
  };
  const TURN = -Math.PI / 2;

  // The words along the two axes. o: color, soft (the ends' color), halo
  function axisWords(c, K, b, st, o) {
    const n = K.G.narrow, mid = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, X = AXES[st.x], Y = AXES[st.y], lit = st.guide || 0;
    const y1 = b.y1 + (n ? 34 : 32), y2 = b.y1 + (n ? 74 : 70), x1 = b.x0 - 26, x2 = b.x0 - (n ? 60 : 68);
    if (X && st.xA > 0) {
      const t = { a: st.xA, size: 21, color: o.soft, halo: o.halo, w: 400 };
      if (X.ends) { K.text(c, X.ends[0], b.x0 + 4, y1, Object.assign({ align: 'left' }, t)); K.text(c, X.ends[1], b.x1 - 4, y1, Object.assign({ align: 'right' }, t)); K.text(c, X.name, mid, y1, { a: st.xA, size: 23, color: o.color, halo: o.halo }); }
      else { X.ticks.forEach(v => K.text(c, String(v), lerp(b.x0, b.x1, X.at(v)), y1, { a: st.xA, size: 21, color: o.color, halo: o.halo, w: 700 })); K.text(c, X.name, mid, y2, { a: st.xA, size: 23, color: o.color, halo: o.halo }); }
    }
    if (Y && st.yA > 0) {
      const t = { a: st.yA, size: 21, color: o.soft, halo: o.halo, w: 400, rot: TURN };
      if (Y.ends) { const x = n ? b.x0 - 32 : b.x0 - 36; K.text(c, Y.ends[0], x, b.y1 - 4, Object.assign({ align: 'left' }, t)); K.text(c, Y.ends[1], x, b.y0 + 4, Object.assign({ align: 'right' }, t)); K.text(c, Y.name, x, my, { a: st.yA, size: 23, color: o.color, halo: o.halo, rot: TURN }); }
      else { Y.ticks.forEach(v => K.text(c, String(v), x1, lerp(b.y1, b.y0, Y.at(v)), { a: st.yA, size: 21, color: o.color, halo: o.halo, w: 700, keep: false })); K.text(c, Y.name, x2, my, { a: st.yA, size: 23, color: o.color, halo: o.halo, rot: TURN }); }
    }
  }
  function axisLines(c, K, b, xL, yL) {
    const t = { w: 4, cap: 'square', lift: 2 };
    if (yL > 0) K.line(c, [[b.x0, b.y1], [b.x0, lerp(b.y1, b.y0, yL)]], t);
    if (xL > 0) K.line(c, [[b.x0, b.y1], [lerp(b.x0, b.x1, xL), b.y1]], t);
  }
  // The line of best fit across the dots, drawn from left to right (p 0 to 1), kept inside the plot
  function fitLine(c, K, b, s, p, w) {
    if (p <= 0 || s.hi - s.lo < .02) return;
    let x0 = s.lo - .02, x1 = s.hi + .02;
    if (Math.abs(s.m) > .01) { const u = (0.01 - s.k) / s.m, v = (.99 - s.k) / s.m; x0 = Math.max(x0, Math.min(u, v)); x1 = Math.min(x1, Math.max(u, v)); }
    if (x1 <= x0) return;
    const f = x => toStage(b, [x, s.k + s.m * x]), e = lerp(x0, x1, p);
    K.line(c, [f(x0), f(e)], { w: w || 6, color: K.L.fit, lift: 3 });
  }
  // The shape around the dots: an ellipse that follows their spread and holds them all
  function bandShape(c, K, b, s, pts, a) {
    if (a <= 0) return;
    const sx = b.x1 - b.x0, sy = b.y1 - b.y0, A = s.vx * sx * sx, D = s.vy * sy * sy, B = -s.cxy * sx * sy, m = (A + D) / 2, q = Math.hypot((A - D) / 2, B);
    const l1 = m + q, l2 = Math.max(m - q, 30), t = .5 * Math.atan2(2 * B, A - D), cs = Math.cos(t), sn = Math.sin(t), o = toStage(b, [s.mx, s.my]);
    let k = 0;
    pts.forEach(function (p) { const e = toStage(b, p), x = e[0] - o[0], y = e[1] - o[1], u = x * cs + y * sn, v = -x * sn + y * cs; k = Math.max(k, u * u / l1 + v * v / l2); });
    k = Math.sqrt(k);
    const r1 = Math.sqrt(l1) * k + 13, r2 = Math.sqrt(l2) * k + 13;
    c.save(); c.beginPath(); c.rect(b.x0 + 2, b.y0 - 14, b.x1 - b.x0 + 14, b.y1 - b.y0 + 12); c.clip();
    K.shape(c, function (k) { k.beginPath(); k.ellipse(o[0], o[1], r1, r2, t, 0, TAU); }, { fill: K.L.band, fa: K.L.mode === 'chalk' ? .16 : .15, stroke: K.L.band, w: 3, a: a });
    c.restore();
  }
  function dots(c, K, b, st, sw, r) {
    const L = K.L, sx = b.x1 - b.x0, sy = b.y1 - b.y0, tint = st.tint || 0, T = [L.t0, L.t1, L.t2];
    const one = function (d, i) {
      const p = toStage(b, [d.x, d.y]), q = W.stretch(d, sx, sy), hi = i === st.one ? st.hi || 0 : 0, k = Math.floor(i / 8) % 3;
      let col = L.dot; if (tint > 0) col = W.mix(col, T[k], tint); if (hi > 0) col = W.mix(col, L.hi, hi);
      K.dot(c, p[0], p[1], r * (1 + .15 * hi), col, { a: sw.alpha() * (st.dots == null ? 1 : st.dots), k: q.k, ang: q.ang, ring: i === st.pick ? 1 : hi, mark: tint > 0 ? k : 0, markA: tint, hollow: st.hold || 0 });
    };
    sw.list.forEach(function (d, i) { if (i !== st.one) one(d, i); });
    if (st.one != null && st.one >= 0) one(sw.list[st.one], st.one);
  }
  // r as a number line. at: { a, b, y } its ends and height; size: its labels'
  function ruler(c, K, at, a, marks, size) {
    if (a <= 0) return;
    const t = { w: 4, a: a, lift: 2 }, X = r => lerp(at.a, at.b, (r + 1) / 2);
    K.line(c, [[at.a, at.y], [at.b, at.y]], t);
    [-1, 0, 1].forEach(function (r) { K.line(c, [[X(r), at.y - 9], [X(r), at.y + 9]], t); K.text(c, r < 0 ? '−1' : r ? '+1' : '0', X(r), at.y + 34, { a: a, size: size || 21 }); });
    (marks || []).forEach(function (m) {
      if (m.a <= 0) return;
      if (m.open) { K.shape(c, k => { k.beginPath(); k.arc(X(m.r), at.y, 15, 0, TAU); }, { fill: K.L.halo, fa: K.L.mode === 'chalk' ? 0 : 1, stroke: K.L.text, w: 4, a: a * m.a }); return; }
      K.dot(c, X(m.r), at.y, m.r1 || 12, K.L.text, { a: a * m.a });
    });
  }
  // A named box, and an arrow between two of them (cut short of both)
  function node(c, K, x, y, str, a, w) {
    if (a <= 0) return;
    const h = K.G.narrow ? 50 : 52, L = K.L; w = w || K.width(c, str, 22) + 34;
    K.shape(c, k => { k.beginPath(); k.roundRect(x - w / 2, y - h / 2, w, h, 12); }, { fill: L.card, fa: L.mode === 'chalk' ? 0 : 1, stroke: L.lift ? null : L.line, w: 3, a: a, lift: 3 });
    K.text(c, str, x, y + 1, { a: a, size: 22, halo: false, keep: false });
  }
  function drawPlot(c, K, st, sw) {
    const G = K.G, n = G.narrow, b = plotBox(G, st.side || 0), L = K.L, base = sw.base(), s = W.stats(base), side = clamp((st.side || 0) * 2 - 1);
    if (st.pens > 0) pens(c, K, b, st.pens);
    if (st.ask > 0) { const p = toStage(b, [.5, .065]); K.text(c, 'Does mood differ between the groups?', p[0], p[1], { a: st.ask, size: 25 }); }
    if (L.id === 'clean') {          // faint lines at the numbers on a scale
      const X = AXES[st.x], Y = AXES[st.y], g = a => ({ w: 1.2, color: L.grid, a: a });
      if (X && X.ticks) X.ticks.forEach(t => { const x = lerp(b.x0, b.x1, X.at(t)); K.line(c, [[x, b.y1], [x, b.y0]], g(st.xA * st.xL)); });
      if (Y && Y.ticks) Y.ticks.forEach(t => { const y = lerp(b.y1, b.y0, Y.at(t)); K.line(c, [[b.x0, y], [b.x1, y]], g(st.yA * st.yL)); });
    }
    bandShape(c, K, b, s, base, (st.band || 0) * sw.alpha());
    axisLines(c, K, b, st.xL, st.yL);
    axisWords(c, K, b, st, { color: L.text, soft: L.muted });
    if (st.guide > 0 && st.one >= 0) {
      const d = sw.list[st.one], p = toStage(b, [d.x, d.y]), g = { w: 3, dash: [2, 9], color: L.text };
      K.line(c, [[p[0], p[1] + 20], [p[0], lerp(p[1] + 20, b.y1 - 6, st.guide)]], g); K.line(c, [[p[0] - 20, p[1]], [lerp(p[0] - 20, b.x0 + 6, st.guide), p[1]]], g);
    }
    fitLine(c, K, b, s, st.fit || 0);
    dots(c, K, b, st, sw, n ? 11 - 3 * (st.hold || 0) : 10.5);
    // r, beside the plot (above it on a phone)
    const at = n ? { a: 330, b: 552, y: 50 } : { a: 704, b: 916, y: 268 }, cx = n ? 172 : 810;
    if (st.rd > 0) {
      const a = st.rd * side;
      K.text(c, 'Correlation coefficient', cx, n ? 24 : 104, { a: a, size: 21, color: L.muted });
      K.text(c, 'r = ' + W.signed(s.r), cx, n ? 76 : 170, { a: a, size: n ? 46 : 52 });
    }
    ruler(c, K, at, (st.rule || 0) * side, [{ r: st.g || 0, a: st.guess || 0, open: true }, { r: s.r, a: st.mark || 0, r1: st.guess > 0 ? 9 : 12 }]);
    if (st.third > 0) third(c, K, st.third * side);
    if (st.two > 0) two(c, K, st.two * side, st.ab || 0, st.ba || 0);
  }
  // Temperature behind both ice cream and rescues
  function third(c, K, a) {
    const n = K.G.narrow, T = n ? [306, 76] : [806, 190], I = n ? [90, 76] : [742, 380], R = n ? [518, 76] : [896, 380];
    const wide = t => (K.width(c, t, 22) + 34) / 2;
    c.save(); c.globalAlpha *= a;
    if (n) { K.arrow(c, [T[0] - wide('Temperature') - 5, 76], [I[0] + wide('Ice cream') + 5, 76], a, K.L.text, 5); K.arrow(c, [T[0] + wide('Temperature') + 5, 76], [R[0] - wide('Rescues') - 5, 76], a, K.L.text, 5); }
    else { K.arrow(c, [788, 222], [752, 350], a, K.L.text); K.arrow(c, [824, 222], [886, 350], a, K.L.text); }
    c.restore();
    node(c, K, T[0], T[1], 'Temperature', a); node(c, K, I[0], I[1], 'Ice cream', a); node(c, K, R[0], R[1], 'Rescues', a);
  }
  // Sleep and mood, with an arrow each way
  function two(c, K, a, ab, ba) {
    const n = K.G.narrow, A = n ? [120, 76] : [810, 160], B = n ? [480, 76] : [810, 400];
    c.save(); c.globalAlpha *= a;
    if (n) { K.arrow(c, [178, 62], [424, 62], ab, K.L.text); K.arrow(c, [424, 92], [178, 92], ba, K.L.text); }
    else { K.arrow(c, [786, 194], [786, 366], ab, K.L.text); K.arrow(c, [834, 366], [834, 194], ba, K.L.text); }
    K.text(c, '?', n ? 300 : 752, n ? 36 : 280, { a: ab, size: 30 }); K.text(c, '?', n ? 300 : 868, n ? 122 : 280, { a: ba, size: 30 });
    c.restore();
    node(c, K, A[0], A[1], 'Sleep', a, 108); node(c, K, B[0], B[1], 'Mood', a, 108);
  }
  // Two groups of an experiment
  function pens(c, K, b, a) {
    ['Sleep 6 hours', 'Sleep 9 hours'].forEach(function (t, i) {
      const p = toStage(b, [.0 + .54 * i, .74]), q = toStage(b, [.46 + .54 * i, .2]);
      K.shape(c, k => { k.beginPath(); k.roundRect(p[0], p[1], q[0] - p[0], q[1] - p[1], 18); }, { fill: K.L.card, fa: K.L.mode === 'chalk' ? 0 : 1, stroke: K.L.lift ? null : K.L.line, w: 3, a: a, lift: 4 });
      K.text(c, 'Group ' + (i + 1), (p[0] + q[0]) / 2, p[1] - 66, { a: a, size: 26 }); K.text(c, t, (p[0] + q[0]) / 2, p[1] - 30, { a: a, size: 22, w: 400 });
    });
  }

  function drawGym(c, K, Y, st, sw) {
    const n = K.G.narrow, b = plotBox(K.G, 0), sx = b.x1 - b.x0, folk = st.folk == null ? 1 : st.folk;
    axisWords(c, K, b, st, { color: Y.paint, soft: Y.paint, halo: false });
    // Those lower on the floor are drawn last, so nearer students overlap the ones behind them
    const o = sw.list.map((d, i) => i).sort((i, j) => sw.list[j].y - sw.list[i].y);
    if (folk > 0) { c.save(); c.globalAlpha *= folk * sw.alpha(); o.forEach(function (i) { const d = sw.list[i], p = toStage(b, [d.x, d.y]); K.person(c, p[0], p[1], n ? .74 : 1, i, { ang: d.ang, gait: d.gait, go: d.go, hi: 0 }); }); c.restore(); }
    if (folk < 1) { c.save(); c.globalAlpha *= 1 - folk; sw.list.forEach(function (d) { const p = toStage(b, [d.x, d.y]); c.fillStyle = W.css(Y.shirt); c.beginPath(); c.arc(p[0], p[1], n ? 11 : 10.5, 0, TAU); c.fill(); }); c.restore(); }
  }

  function little(c, K, b, pts, r, col, a) { axisLines(c, K, b, 1, 1); pts.forEach(p => { const q = toStage(b, p); K.dot(c, q[0], q[1], r, col || K.L.dot, { a: a }); }); }
  function drawPair(c, K, st) {
    const n = K.G.narrow;
    [st.a, st.b].forEach(function (g, i) {
      const b = n ? { x0: 34 + i * 292, x1: 274 + i * 292, y0: 112, y1: 400 } : { x0: 84 + i * 452, x1: 464 + i * 452, y0: 104, y1: 444 }, m = (b.x0 + b.x1) / 2;
      axisLines(c, K, b, 1, 1); fitLine(c, K, b, W.stats(g.pts), st.fit == null ? 1 : st.fit);
      g.pts.forEach(p => { const q = toStage(b, p); K.dot(c, q[0], q[1], n ? 9 : 10, K.L.dot); });
      K.text(c, 'Graph ' + 'AB'[i], m, n ? 72 : 62, { size: 26 });
      K.text(c, 'r = ' + W.signed(g.r), m, n ? 448 : 502, { size: n ? 32 : 38, a: st.num });
    });
  }
  const RANGE = [-1, -.7, -.3, 0, .3, .7, 1];
  function drawRange(c, K, st) {
    const n = K.G.narrow, w = n ? 70 : 112, a = n ? 47 : 90, z = n ? 553 : 910, y = n ? 372 : 414, top = n ? 200 : 178, L = K.L;
    K.line(c, [[a, y], [z, y]], { w: 5, lift: 2 });
    [-1, 0, 1].forEach(function (r) { const x = lerp(a, z, (r + 1) / 2); K.line(c, [[x, y - 10], [x, y + 10]], { w: 5 }); K.text(c, r < 0 ? '−1' : r ? '+1' : '0', x, y + 38, { size: 23 }); });
    K.text(c, 'Correlation coefficient (r)', (a + z) / 2, n ? 130 : 96, { size: 25 });
    RANGE.forEach(function (r, i) {
      const x = lerp(a, z, i / 6), at = lerp(a, z, (r + 1) / 2), k = st.m[i];
      if (k > 0) {
        c.save(); c.globalAlpha *= k;
        const b = { x0: x - w / 2 + 3, x1: x + w / 2, y0: top, y1: top + w };
        axisLines(c, K, b, 1, 1); W.DATA['n' + i].forEach(p => { const q = toStage(b, [.53 + (p[0] - .5) * .86, .53 + (p[1] - .5) * .86]); K.dot(c, q[0], q[1], n ? 4.6 : 6, L.dot); });
        K.line(c, [[x, top + w + 14], [at, y - 16]], { w: 2.5, dash: [2, 8], color: L.muted });
        K.dot(c, at, y, n ? 9 : 11, L.text); if (r && Math.abs(r) < 1) K.text(c, r ? (r < 0 ? '−' : '+') + Math.abs(r) : '0', at, y + 38, { size: 23 }); c.restore();
      }
    });
    if (st.ends > 0) { K.text(c, 'Negative', lerp(a, z, .25), y + 92, { size: 25, a: st.ends }); K.text(c, 'Positive', lerp(a, z, .75), y + 92, { size: 25, a: st.ends }); }
  }
  function drawCards(c, K, st) {
    const n = K.G.narrow, w = n ? 190 : 296, L = K.L;
    [0, 1, 2].forEach(function (i) {
      const x = (n ? 103 : 180) + i * (n ? 197 : 320), k = st.k[i], y0 = n ? 60 : 40, nw = n ? 82 : 104;
      K.shape(c, q => { q.beginPath(); q.roundRect(x - w / 2, y0, w, n ? 300 : 322, 16); }, { fill: L.card, fa: L.mode === 'chalk' ? 0 : .6, stroke: L.lift ? null : L.muted, w: 2, lift: 3 });
      const a = [x, y0 + 62], b = [x, y0 + (n ? 238 : 256)], d = n ? 46 : 68;
      c.save(); c.globalAlpha *= k;
      if (i < 2) {
        if (i) K.arrow(c, [x, b[1] - 32], [x, a[1] + 32], 1, L.text); else K.arrow(c, [x, a[1] + 32], [x, b[1] - 32], 1, L.text);
        node(c, K, a[0], a[1], 'Sleep', 1, nw); node(c, K, b[0], b[1], 'Mood', 1, nw);
      } else {
        K.arrow(c, [x - 14, a[1] + 32], [x - d, b[1] - 32], 1, L.text); K.arrow(c, [x + 14, a[1] + 32], [x + d, b[1] - 32], 1, L.text);
        node(c, K, a[0], a[1], 'Stress', 1, nw + 6); node(c, K, x - d, b[1], 'Sleep', 1, nw); node(c, K, x + d, b[1], 'Mood', 1, nw);
      }
      c.restore();
      if (st.same > 0) {
        c.save(); c.globalAlpha *= st.same;
        const h = n ? 130 : 170, q = { x0: x - (n ? 72 : 108), x1: x + (n ? 72 : 108), y0: n ? 400 : 398, y1: (n ? 400 : 398) + h };
        axisLines(c, K, q, 1, 1); st.pts.forEach(p => { const e = toStage(q, p); K.dot(c, e[0], e[1], n ? 5 : 6, L.dot); }); c.restore();
      }
    });
  }
  function drawScale(c, K, st) {
    const n = K.G.narrow;
    if (st.num != null) { if (!n) K.text(c, 'Correlation coefficient', 500, 190, { size: 23, color: K.L.muted }); K.text(c, 'r = ' + W.signed(st.num), n ? 300 : 500, n ? 210 : 256, { size: 64 }); }
    else K.text(c, 'Correlation coefficient (r)', n ? 300 : 500, n ? 230 : 210, { size: 25 });
    ruler(c, K, n ? { a: 60, b: 540, y: 330 } : { a: 170, b: 830, y: st.num == null ? 300 : 380 }, 1, (st.at || []).map(p => ({ r: p[0], a: p[1] })), 26);
  }

  function chip(cv, name, L) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, col = W.css;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = col(L.paper); c.fillRect(0, 0, w, h);
    const disc = (k, r) => { c.beginPath(); c.arc(w / 2, h / 2, r || 13, 0, TAU); c.fillStyle = col(k); c.fill(); };
    if (name === 'dot') disc(L.dot);
    if (name === 'hold') { c.beginPath(); c.arc(w / 2, h / 2, 11, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = col(L.dot); c.stroke(); }
    if (name === 'hi') { disc(L.hi, 11); c.beginPath(); c.arc(w / 2, h / 2, 17, 0, TAU); c.lineWidth = 3.5; c.strokeStyle = col(L.text); c.stroke(); }
    if (name === 'fit') { c.lineWidth = 8; c.strokeStyle = col(L.fit); c.beginPath(); c.moveTo(6, h - 10); c.lineTo(w - 6, 10); c.stroke(); }
    if (name === 'band') { c.beginPath(); c.ellipse(w / 2, h / 2, w * .4, h * .27, -.3, 0, TAU); c.fillStyle = col(L.band, .2); c.fill(); c.lineWidth = 4; c.strokeStyle = col(L.band); c.stroke(); }
    const t = ['t0', 't1', 't2'].indexOf(name);
    if (t >= 0) { disc(L[name], 15); c.fillStyle = c.strokeStyle = col(L.mark); c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); if (t === 1) { c.moveTo(w / 2 - 7, h / 2); c.lineTo(w / 2 + 7, h / 2); c.stroke(); } if (t === 2) { c.arc(w / 2, h / 2, 6, 0, TAU); c.fill(); } }
    if (name === 'guess') { c.beginPath(); c.arc(w / 2, h / 2, 12, 0, TAU); c.lineWidth = 5; c.strokeStyle = col(L.text); c.stroke(); }
  }
  function dragger(cv, o) {
    let live = false, held = -1, sel = -1, keys = false;
    const box = () => plotBox(o.stage.geom(), o.side());
    const spot = function (e) { const r = cv.getBoundingClientRect(), g = o.stage.geom(); return [(e.clientX - r.left) / r.width * g.W, (e.clientY - r.top) / r.height * g.H]; };
    const near = function (p, reach) {
      const b = box(); let best = -1, m = reach / o.stage.geom().css;
      o.swarm().list.forEach(function (d, i) { const q = toStage(b, [d.x, d.y]), k = Math.hypot(q[0] - p[0], q[1] - p[1]); if (k < m) { m = k; best = i; } });
      return best;
    };
    const set = function (i, x, y) { const d = o.swarm().list[i]; d.x = d.bx = d.tx = clamp(x, .02, .98); d.y = d.by = d.ty = clamp(y, .025, .98); d.vx = d.vy = d.bvx = d.bvy = 0; d.on = false; };
    const order = () => o.swarm().list.map((d, i) => i).sort((i, j) => o.swarm().list[i].x - o.swarm().list[j].x);
    cv.addEventListener('pointerdown', function (e) {
      if (!live) return;
      const i = near(spot(e), e.pointerType === 'touch' ? 34 : 24); if (i < 0) return;
      e.preventDefault(); cv.setPointerCapture(e.pointerId); held = sel = i; keys = false; cv.classList.add('dragging'); o.grab(); o.change(false);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!live) return;
      const p = spot(e);
      if (held < 0) { cv.style.cursor = near(p, 24) >= 0 ? 'grab' : ''; return; }
      const q = toPlot(box(), p[0], p[1]); set(held, q[0], q[1]); o.grab(); o.change(false);
    });
    const end = function () { if (held < 0) return; held = -1; cv.classList.remove('dragging'); o.change(true); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('keydown', function (e) {
      if (!live || e.altKey || e.ctrlKey || e.metaKey) return;
      const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], k = e.shiftKey ? .06 : .02, l = order();
      if (e.key === 'Enter' || e.key === 'n' || e.key === 'N') sel = l[(l.indexOf(sel) + 1) % l.length];
      else if (go) { if (sel < 0) sel = l[0]; const d = o.swarm().list[sel]; set(sel, d.x + go[0] * k, d.y + go[1] * k); }
      else return;
      e.preventDefault(); e.stopPropagation();          // the lesson player's arrow keys change steps: these are the picture's
      keys = true; o.grab(); o.change(!!go);
    });
    cv.addEventListener('focus', function () { if (live && cv.matches(':focus-visible')) { keys = true; if (sel < 0) sel = order()[0]; } o.change(false); });
    cv.addEventListener('blur', function () { keys = false; o.change(false); });
    return {
      held: () => held >= 0,
      pick: () => live && keys && document.activeElement === cv ? sel : -1,
      on: function (yes) {
        live = yes; held = sel = -1; keys = false; cv.style.cursor = ''; cv.classList.toggle('grabbable', yes); cv.classList.remove('dragging');
        if (yes) { cv.tabIndex = 0; cv.setAttribute('aria-roledescription', 'draggable scatterplot'); } else { cv.removeAttribute('tabindex'); cv.removeAttribute('aria-roledescription'); cv.removeAttribute('aria-describedby'); }
      }
    };
  }
  Object.assign(W, { dragger: dragger, LAYOUTS: LAYOUTS, AXES: AXES, plotBox: plotBox, court: court, toStage: toStage, toPlot: toPlot, drawPlot: drawPlot, drawGym: drawGym, drawPair: drawPair, drawRange: drawRange, drawCards: drawCards, drawScale: drawScale, chip: chip });
})();
