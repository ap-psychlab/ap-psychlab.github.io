/* The Neuron — the pictures the lesson and Explore are made of: APPSYCH_NEURON (after look.js
 * and cell.js, which hold the looks and the neuron)
 *
 * Four pictures, each a function draw…(c, K, st) that draws one frame from a plain state object
 * st, so the lesson's scenes (lesson.js) and Explore (script.js) share them and neither owns any
 * drawing. K is the stage's kit (look.js).
 *   drawCell   the whole neuron: growing in, parts faded back while one is named, the parts'
 *              labels or letters, glial cells, one message running through
 *   drawFire   the neuron above a graph of its charge; each stimulation is an event
 *              { k (stimulation, 0-1), fire, tau (seconds since it began, on the graph's slowed
 *              clock) } that draws one sweep, and the events before the last are ghosted behind it
 *   drawTube   a bare stretch of axon, close up, with plus and minus signs for the charge, the
 *              band of depolarization and the hatched refractory stretch behind it
 *   drawRace   two axons side by side, a message on each
 * Each lays itself out for the stage's two layouts (LAYOUTS: wide, and narrow for a phone), from
 * geo(G). Labels are drawn in stage units outside any transform, so they keep their size.
 *
 * What is drawn:
 * - Charge is plus and minus signs, never ions or channels.
 * - The graph's numbers (−70, −55, +40 mV) sit on its axis only; its time has no units and is
 *   slowed a great deal. The dip below rest after the spike is drawn but not named.
 * - The close-up is a bare stretch of axon (SPOT, before the terminals).
 * - With myelin the message is shown arriving sooner, not jumping from gap to gap.
 */
(function () {
  'use strict';
  const N = window.APPSYCH_NEURO, C = N.cell, NR = window.APPSYCH_NEURON = window.APPSYCH_NEURON || {};
  const clamp = N.clamp, lerp = N.lerp, ease = N.ease, css = N.css, mix = N.mix, at = N.at, sub = N.sub, TAU = N.TAU;
  const win = (x, a, b, fa, fb) => ease((x - a) / (fa || .4)) * (1 - ease((x - b) / (fb || .4)));   // 1 between a and b, eased at both ends

  NR.LAYOUTS = { wide: { W: 1000, H: 620 }, narrow: { W: 600, H: 660 } };
  const SPOT = 428, BAND = 190, REFR = 240;     // SPOT: the bare stretch of axon the close-up zooms into
  const GEO = {};
  function geo(G) {
    const key = G.narrow ? 'narrow' : 'wide';
    if (GEO[key]) return GEO[key];
    return GEO[key] = G.narrow ? {
      cell: C.fitTo({ x: 6, y: 205, w: 588, h: 320 }),
      arrow: { x0: 170, x1: 430, y: 588, ty: 622 },
      fire: C.fitTo({ x: 40, y: 6, w: 520, h: 300 }),
      graph: { x0: 84, x1: 590, yt: 366, yb: 612 },
      tube: { yt: 236, yb: 356, hold: 520, inset: C.fitTo({ x: 150, y: 476, w: 300, h: 160 }) },
      race: { x0: 44, x1: 556, ya: 250, yb: 440 }
    } : {
      cell: { k: 1, x: 0, y: 0 },
      arrow: { x0: 430, x1: 800, y: 470, ty: 500 },
      fire: { k: .76, x: 138, y: -52 },
      graph: { x0: 170, x1: 910, yt: 410, yb: 592 },
      tube: { yt: 222, yb: 342, hold: 610, inset: { k: .24, x: 770, y: 462 } },
      race: { x0: 150, x1: 850, ya: 215, yb: 400 }
    };
  }
  const P = (T, p) => [T.x + p[0] * T.k, T.y + p[1] * T.k];
  function inCell(c, T, fn) { c.save(); c.translate(T.x, T.y); c.scale(T.k, T.k); fn(); c.restore(); }

  /* ---------- 1. The whole neuron ---------- */
  // Each part: its label, its letter in "Name the parts", what the label points to (cell units),
  // and where the label sits from there in each layout (stage units)
  const a113 = at(C.AX, 113), m225 = at(C.AX, 225), t14 = C.TERM[1].pts[4];
  const PARTS = [
    { id: 'dend', name: 'Dendrites', letter: 'A', to: [168, 150], wide: { off: [-38, -98], dy: -16, gap: .12 }, narrow: { off: [-6, -74], dy: -16, gap: .12 } },
    { id: 'soma', name: 'Cell body', letter: 'B', to: [340, 296], wide: { off: [58, -34], align: 'left', dx: 8, dy: -6 }, narrow: { off: [40, -150], dy: -16, gap: .12 } },
    { id: 'axon', name: 'Axon', letter: 'C', to: [a113[0], a113[1] + 8], wide: { off: [0, 84], dy: 16, gap: .12 }, narrow: { off: [0, 84], dy: 16, gap: .12 } },
    { id: 'my', name: 'Myelin sheath', letter: 'D', to: [m225[0], m225[1] - 16], wide: { off: [40, -80], dy: -16, gap: .12 }, narrow: { off: [20, -96], dy: -16, gap: .12 } },
    { id: 'term', name: 'Axon terminals', letter: 'E', to: [t14[0], t14[1] - 6], wide: { off: [842 - t14[0], 124 - t14[1]], dy: -16, gap: .12 }, narrow: { off: [-10, -150], dy: -16, gap: .12 } }
  ];
  NR.PARTS = PARTS;
  // Glial cells: small star-shaped cells in the gaps around the neuron (cell units, turn, size)
  const GLIA = [[468, 196, .3, 1], [612, 238, 1.4, .85], [545, 398, 2.2, 1], [690, 404, .8, .8], [392, 452, 3.1, .9], [742, 168, 4.0, .9], [236, 196, 5.2, .7]];
  function glial(c, K, x, y, rot, size, grow) {
    if (grow <= 0) return;
    const R = N.rng(Math.round(x * 7 + y)), L = K.L;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(size * grow, size * grow);
    c.strokeStyle = css(L.glia); c.fillStyle = css(L.glia); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 7; i++) {
      let a = i / 7 * TAU + (R() - .5) * .5, px = Math.cos(a) * 7, py = Math.sin(a) * 7;
      const len = 20 + R() * 14;
      c.beginPath(); c.moveTo(px, py);
      for (let j = 0; j < 4; j++) { a += (R() - .5) * .7; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4; c.lineTo(px, py); }
      c.lineWidth = 3.2; c.stroke();
    }
    c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill();
    c.restore();
  }
  // st: { g (growth; left out when full), dim, labels { id: u }, labelA, letters { id: u }, named
  //       { id: true } (a letter answered: its name shows too), glia 0-1, gliaLab u, msg (seconds
  //       into the message's run, or -1), arrow 0-1, arrowText 0-1 }
  NR.drawCell = function (c, K, st) {
    const L = K.L, G = K.G, g = geo(G), T = st.T || g.cell, lay = G.narrow ? 'narrow' : 'wide';
    C.paint(c, K, 'cell', T, st.g, st.dim, st.alpha);
    inCell(c, T, function () {
      if (st.glia > 0) GLIA.forEach(function (s, i) { glial(c, K, s[0], s[1], s[2], s[3], ease(clamp(st.glia * 1.9 - i * .15))); });
      // One message, in at a dendrite and out at the terminals
      const m = st.msg == null ? -1 : st.msg, s = m / 2.3 * C.WAY.len;
      if (m > 0 && s < C.WAY.len + 90) K.glow(c, sub(C.WAY, s - 70, s), L.signal, 8);
      const q = (m - 2.3) / .45;
      if (q > 0 && q < 1.6) C.TERM.forEach(function (tm) {
        K.glow(c, sub(tm, tm.len * (q - .5), tm.len * q), L.signal, 6);
        const e = tm.pts[tm.pts.length - 1], k = win(q, .9, 1.2, .2, .4);
        if (k > 0) K.dot(c, e[0], e[1], 8.5 + 5 * k, L.signal);
      });
    });
    PARTS.forEach(function (p) {
      const o = p[lay], to = P(T, p.to), lx = to[0] + o.off[0], ly = to[1] + o.off[1];
      const u = st.labels ? st.labels[p.id] || 0 : 0;
      if (u > 0) K.named(c, p.name, lx, ly, to[0], to[1], u, { align: o.align, dx: o.dx, dy: o.dy, gap: o.gap, alpha: st.labelA == null ? 1 : st.labelA });
      const w = st.letters ? st.letters[p.id] || 0 : 0;
      if (w > 0) {
        const done = st.named && st.named[p.id], r = Math.max(17, K.size(21) * .8), a = ease(w);
        c.save(); c.globalAlpha *= a;
        K.seg(c, [to, [lx, ly]], L.text, 2.5); K.dot(c, to[0], to[1], 4.5, L.text);
        K.dot(c, lx, ly, r + 2.5, L.text); K.dot(c, lx, ly, r, L.halo);
        K.text(c, p.letter, lx, ly + 1, { size: 21, halo: false, keep: false });
        if (done) K.text(c, p.name, lx, ly + (o.dy < 0 ? -(r + 16) : r + 16), { size: 20, a: ease(st.named[p.id]) });
        c.restore();
      }
    });
    if (st.gliaLab > 0) { const s0 = GLIA[1], to = P(T, [s0[0] + 4, s0[1] - 12]); K.named(c, 'Glial cells', to[0] + (G.narrow ? -10 : 60), to[1] - (G.narrow ? 150 : 76), to[0], to[1], st.gliaLab, { dy: -16, gap: .12, alpha: st.gliaA == null ? 1 : st.gliaA }); }
    const ar = st.arrow || 0, A = g.arrow;
    if (ar > 0) {
      const x = lerp(A.x0, A.x1, ar);
      K.seg(c, [[A.x0, A.y], [x, A.y]], L.text, 4); K.seg(c, [[x - 12, A.y - 10], [x, A.y], [x - 12, A.y + 10]], L.text, 4, { a: clamp(ar * 4) });
      K.text(c, 'Direction of the message', (A.x0 + A.x1) / 2, A.ty, { a: st.arrowText || 0, size: 20 });
    }
  };

  /* ---------- 2. The threshold; all or none ---------- */
  const TH = .6;                      // stimulation at or above this reaches the threshold
  function volt(tau, k, fire) {       // millivolts, tau seconds after a stimulation (slowed down a great deal)
    if (tau < 0) return -70;
    const b = fire ? 15 : k / TH * 13;
    if (tau < .5) return -70 + b * Math.sin(tau / .5 * Math.PI / 2);
    if (!fire) return -70 + b * Math.exp(-(tau - .5) / .4);
    if (tau < .64) return lerp(-55, 40, ease((tau - .5) / .14));
    if (tau < .9) return lerp(40, -82, ease((tau - .64) / .26));
    return -70 - 12 * Math.exp(-(tau - .9) / .45);
  }
  // An event that fires more than once (ev.train spikes, ev.gap apart: "it fires more often"):
  // each later spike rises from wherever the last one left the charge
  function charge(ev, tau) {
    if (!ev.train || tau < ev.gap) return volt(tau, ev.k, ev.fire);
    const j = Math.min(ev.train - 1, Math.floor(tau / ev.gap)), t = tau - j * ev.gap;
    return t < .5 ? lerp(volt(ev.gap, ev.k, true), -55, Math.sin(t / .5 * Math.PI / 2)) : volt(t, ev.k, true);
  }
  NR.TH = TH; NR.volt = volt;
  NR.SWEEP = 3.1;                     // a sweep's length on the graph's clock
  NR.fires = k => k >= TH - 1e-9;
  // How long an event keeps the stage busy (the action potential has left the terminals; a weak
  // message has faded)
  NR.busyFor = ev => !ev.fire ? 1.5 : ((ev.train || 1) - 1) * (ev.gap || 0) + (ev.slow ? 1.5 + .95 * (ev.slow - 1) : 1.5) + .8;
  // st: { a0 (the neuron and the axes), thr (the threshold line, 0-1 from the left), lab { rest,
  //       thr, ap, dep, refr } (label alphas), evs, evA (the sweeps' alpha), myelin: 'damaged'
  //       (the sheath broken in places), gauge (false hides the ring around the cell body),
  //       peak (0-1: a dashed mark at the height the last action potential reached, so the
  //       next one can be compared with it) }
  // An event may add: slow (how many times longer the trip down the axon takes), fail (the
  // message fades out before the terminals), train and gap (above).
  const DAMAGED = [1, 3];
  NR.drawFire = function (c, K, st) {
    const L = K.L, G = K.G, g = geo(G), T = g.fire, gr = g.graph, a0 = st.a0 == null ? 1 : st.a0, lab = st.lab || {};
    const evs = st.evs || [], e = evs[evs.length - 1], tau = e ? e.tau : 99, v = e ? charge(e, tau) : -70, AX = C.AX;
    const bad = st.myelin === 'damaged', evA = st.evA == null ? 1 : st.evA;
    C.paint(c, K, 'fire', T, bad ? { soma: 1, dend: 1e4, axon: 1, my: [1, 0, 1, 0, 1], term: 1e4 } : null, null, a0);
    inCell(c, T, function () {
      c.globalAlpha *= a0;
      if (bad) DAMAGED.forEach(function (k) { sheath(c, K, AX, C.MY[k][0] + 1, C.MY[k][1] - 1, .8, 1); });
      if (e && tau < .5) C.tips.forEach(function (ch) { const s = ch.len * tau / .46; K.glow(c, sub(ch, s - 26 - 30 * e.k, s), L.signal, 4 + 5 * e.k); });
      const lvl = clamp((v + 70) / 15), hot = clamp((v + 55) / 95), S = C.SOMA;
      if (hot > 0) K.dot(c, S.x, S.y, S.r * .86, L.signal, hot);
      if (st.gauge !== false) {
        const ring = f => Array.from({ length: 41 }, function (_, i) { const a = -Math.PI / 2 + i / 40 * TAU * f; return [S.x + Math.cos(a) * 64, S.y + Math.sin(a) * 64]; });
        K.seg(c, ring(1), L.muted, 4, { a: .5, dash: [2, 9] });
        if (lvl > .01) K.seg(c, ring(lvl), L.gold, 8, { halo: 1 });
      }
      if (e && e.fire) for (let j = 0; j < (e.train || 1); j++) {   // each action potential runs down the axon, a resetting stretch behind it
        const tj = tau - j * (e.gap || 0), slow = e.slow || 1, s = (tj - .56) / (.95 * slow) * AX.len, fade = e.fail ? 1 - ease((s / AX.len - .45) / .3) : 1;
        if (s > 0 && s < AX.len + 260 && fade > 0) { K.seg(c, sub(AX, s - 250, s - 80), L.refr, 9, { dash: [3, 9], a: .95 * fade }); K.glow(c, sub(AX, s - 80, s), L.signal, 11, fade); }
        const q = (tj - .56 - .95 * slow + .01) / .4;
        if (!e.fail && q > 0 && q < 2) C.TERM.forEach(function (tm) {
          K.glow(c, sub(tm, tm.len * (q - .5), tm.len * q), L.signal, 6);
          const en = tm.pts[tm.pts.length - 1], k = win(q, .9, 1.3, .2, .5);
          if (k > 0) K.dot(c, en[0], en[1], 8.5 + 6 * k, L.signal);
        });
      }
    });
    // The graph: the charge at the start of the axon, one sweep per stimulation
    const gx = t => gr.x0 + (t + .5) / 3.6 * (gr.x1 - gr.x0), gy = mv => lerp(gr.yb, gr.yt, (mv + 90) / 140);
    K.seg(c, [[gr.x0, gr.yt - 6], [gr.x0, gr.yb + 4]], L.muted, 2.5, { a: a0 }); K.seg(c, [[gr.x0, gy(-70)], [gr.x1, gy(-70)]], L.muted, 2, { a: a0 * .8 });
    if (st.thr > 0) K.seg(c, [[gr.x0, gy(-55)], [lerp(gr.x0, gr.x1, st.thr), gy(-55)]], L.gold, 3, { dash: [9, 8], cap: 'butt' });
    [[40, '+40 mV', 0], [-55, '\u221255', -6], [-70, '\u221270', 6]].forEach(function (r) { K.text(c, r[1], gr.x0 - 10, gy(r[0]) + r[2], { align: 'right', size: 16, color: L.muted, a: a0, keep: false }); });
    K.text(c, 'Threshold', gr.x1 - 2, gy(-55) - 15, { align: 'right', size: 19, a: lab.thr || 0 });
    // Under the line at its left end, where no sweep ever dips
    // (on a phone the label is larger, so it goes under the dip as well)
    K.text(c, 'Resting potential', gr.x0 + 8, G.narrow ? gy(-82) + 20 : gy(-70) + 17, { align: 'left', size: 19, a: lab.rest || 0 });
    if (st.peak > 0) {
      K.seg(c, [[gx(-.32), gy(40)], [lerp(gx(-.32), gx(.56), st.peak), gy(40)]], L.muted, 2.5, { dash: [5, 7], cap: 'butt' });
      K.text(c, 'The last one', gx(-.32), gy(40) - 15, { align: 'left', size: 17, color: L.muted, a: clamp(st.peak * 2 - 1) });
    }
    evs.forEach(function (ev, i) {
      const now = i === evs.length - 1, end = NR.SWEEP, Tn = Math.min(ev.tau, end), pts = [];
      for (let x = -.5; x <= Tn; x += .01) pts.push([gx(x), gy(charge(ev, x))]);
      K.seg(c, pts, now ? L.text : L.muted, now ? 4.5 : 3, { a: (now ? 1 : .4) * evA });
      if (now && Tn < end && pts.length) { const p = pts[pts.length - 1]; K.dot(c, p[0], p[1], 7, L.signal, evA); }
      if (now && ev.fire && !ev.train && lab.ap !== 0) K.text(c, 'Action potential', gx(.64) + 26, gy(40) + 8, { align: 'left', size: 19, a: (lab.ap == null ? 1 : lab.ap) * evA * ease((Tn - .75) / .4) });
    });
    if (!e || evA < 1) K.seg(c, [[gx(-.5), gy(-70)], [gx(lerp(-.5, NR.SWEEP, st.rest == null ? 1 : st.rest)), gy(-70)]], L.text, 4.5, { a: a0 * (e ? 1 - evA : 1) });
    // The review's two extra names, beside the part of the sweep each belongs to
    if (lab.dep > 0) { K.seg(c, [[gx(.5) - 12, gy(-50)], [gx(.5) - 12, gy(34)]], L.signal, 4, { a: lab.dep, halo: 1 }); K.text(c, 'Depolarization', gx(.5) - 24, gy(-8), { align: 'right', size: 19, a: lab.dep }); }
    if (lab.refr > 0) { const x0 = gx(G.narrow ? .97 : .72), x1 = gx(1.9), y = gy(-88); K.seg(c, [[x0, y], [x1, y]], L.refr, 4, { a: lab.refr, dash: [3, 8], halo: 1 }); K.text(c, 'Refractory period', G.narrow ? gr.x1 - 2 : (x0 + x1) / 2, y + 17, { size: 19, a: lab.refr, align: G.narrow ? 'right' : 'center' }); }
  };

  /* ---------- 3. Inside the axon ---------- */
  function glyph(c, x, y, plus, col, a) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = css(col); c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.stroke();
    if (plus > .02) { c.globalAlpha *= plus; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x, y + 8); c.stroke(); }
    c.restore();
  }
  NR.TUBE = { BAND: BAND, REFR: REFR, SPEED: 175, hold: G => geo(G).tube.hold };
  // st: { z (the zoom, 0 the whole neuron to 1 the close-up; left out when in), box (the frame
  //       around the stretch before the zoom), cellA (the zooming neuron's alpha), a (the tube),
  //       ga (the signs), bands [{ x (where the band's front is), weak (a message too weak to
  //       fire: a faint glow, 0-1, fading as it goes) }] (two can be on the stage at once, one
  //       leaving as the next comes in; they never overlap, since the start of the stretch can't
  //       fire while it is resetting), bandA (all the bands' alpha), names { rest, dep, refr,
  //       ahead } (each u 0-1: its bracket draws, then its word; they go with the newest band),
  //       namesA, arrow, back (the crossed-out arrow over the refractory stretch), inset (the
  //       small neuron that shows where we are) }
  NR.drawTube = function (c, K, st) {
    const L = K.L, G = K.G, g = geo(G), tb = g.tube, YT = tb.yt, YB = tb.yb, W = G.W, A = at(C.AX, SPOT), T0 = g.cell;
    const z = st.z == null ? 1 : st.z;
    if (z < 1 || st.cellA > 0) {             // the whole neuron, then into the axon
      const k = lerp(1, 9, z), A0 = P(T0, A), cx = lerp(A0[0], W / 2, z), cy = lerp(A0[1], (YT + YB) / 2, z), kk = T0.k * k;
      const T = { k: kk, x: cx - A[0] * kk, y: cy - A[1] * kk }, ca = st.cellA == null ? 1 : st.cellA;
      C.paint(c, K, 'zoom', T, null, null, ca);
      if (st.box > 0) inCell(c, T, function () { c.globalAlpha *= st.box; c.strokeStyle = css(L.signal); c.lineWidth = 4; c.strokeRect(A[0] - 26, A[1] - 20, 52, 40); });
    }
    const ta = st.a == null ? 1 : st.a; if (ta <= 0) return;
    const bands = (st.bands || []).filter(b => b && b.x != null), full = bands.filter(b => !b.weak), ba = st.bandA == null ? 1 : st.bandA;
    const lead = full[full.length - 1], has = !!lead && ba > 0, xb = lead ? lead.x : -1e4;
    const most = f => { let m = 0; full.forEach(function (b) { m = Math.max(m, f(b.x)); }); return m * ba; };
    const dep = x => most(b => clamp((b - x) / 30) * clamp((x - (b - BAND)) / 30)), ref = x => most(b => clamp((b - BAND - x) / 30) * clamp((x - (b - BAND - REFR)) / 70));
    c.save(); c.globalAlpha *= ta;
    c.fillStyle = css(L.tube); c.fillRect(-10, YT, W + 20, YB - YT);
    c.fillStyle = css(L.cool, .13); c.fillRect(-10, YT, W + 20, YB - YT);
    c.save(); c.globalAlpha *= ba;
    bands.forEach(function (b) {
      const bx = b.x;
      if (b.weak) {                          // a message too weak to fire: a faint glow that dies away
        const g0 = c.createLinearGradient(bx - 120, 0, bx + 10, 0); g0.addColorStop(0, css(L.signal, 0)); g0.addColorStop(.7, css(L.signal, .3 * b.weak)); g0.addColorStop(1, css(L.signal, 0));
        c.fillStyle = g0; c.fillRect(bx - 120, YT, 130, YB - YT);
        return;
      }
      const x0 = bx - BAND - REFR, x1 = bx + 10, gd = c.createLinearGradient(x0, 0, x1, 0), stop = (x, col, a) => gd.addColorStop(clamp((x - x0) / (x1 - x0)), css(col, a));
      stop(x0, L.refr, 0); stop(x0 + 70, L.refr, .42); stop(bx - BAND - 28, L.refr, .42); stop(bx - BAND + 6, L.signal, .3); stop(bx - 30, L.signal, .3); stop(bx + 6, L.signal, 0);
      c.fillStyle = gd; c.fillRect(x0, YT, x1 - x0, YB - YT);
      c.save(); c.beginPath(); c.rect(x0 + 20, YT, REFR - 30, YB - YT); c.clip(); c.strokeStyle = css(L.refr, .8); c.lineWidth = 2.5; c.beginPath();
      for (let x = x0 - 140; x < bx - BAND; x += 16) { c.moveTo(x, YB); c.lineTo(x + 120, YT); }
      c.stroke(); c.restore();
    });
    c.restore();
    K.seg(c, [[-10, YT], [W + 10, YT]], L.wall, 9, { cap: 'butt' }); K.seg(c, [[-10, YB], [W + 10, YB]], L.wall, 9, { cap: 'butt' });
    const ga = st.ga == null ? 1 : st.ga;
    for (let x = 20; x < W; x += 40) {
      const d = dep(x);
      glyph(c, x, YT + 32, d, mix(L.negIn, L.posIn, d), ga); glyph(c, x, YB - 32, d, mix(L.negIn, L.posIn, d), ga);
      glyph(c, x, YT - 30, 1 - d, mix(L.posOut, L.negOut, d), ga); glyph(c, x, YB + 30, 1 - d, mix(L.posOut, L.negOut, d), ga);
    }
    K.text(c, 'Inside the axon', W / 2, (YT + YB) / 2, { color: L.inMuted, size: 19, a: ga * (1 - .75 * Math.max(dep(W / 2), ref(W / 2))), halo: false });
    K.text(c, 'Outside', W / 2, YB + 68, { color: L.muted, size: 19, a: ga });
    // Names: a bracket over the stretch, then its word
    const nm = st.names || {}, na = st.namesA == null ? 1 : st.namesA, y = YT - 64, word = u => ease((u * 1.2 - .8) / .4), line = u => ease(u * 1.2 / .8);
    // (a stretch that is partly off the stage loses its name: two names squeezed against the
    // stage's side would run into each other)
    const name = function (str, xa, xe, u, col) {
      if (!(u > 0)) return;
      const full = xe - xa;
      xa = Math.max(xa, 14); xe = Math.min(xe, W - 14);
      const on = clamp(((xe - xa) / full - .7) / .25); if (on <= 0) return;
      c.save(); c.globalAlpha *= na * on; K.span(c, xa, xe, y, line(u), col); K.text(c, str, (xa + xe) / 2, y - 26, { a: word(u), size: 21 }); c.restore();
    };
    name('Resting potential', G.narrow ? 60 : 210, G.narrow ? W - 60 : 790, nm.rest, L.text);
    if (has) {
      c.save(); c.globalAlpha *= ba;
      name('Depolarization', xb - BAND + 8, xb - 8, nm.dep, L.posOut);
      name('Refractory period', xb - BAND - REFR + 30, xb - BAND - 12, nm.refr, L.refr);
      name('Resting potential', xb + 22, W - 35, nm.ahead, L.text);
      const ax = xb + 34, ay = (YT + YB) / 2, aa = st.arrow || 0;
      if (aa > 0) { K.seg(c, [[ax - 14, ay - 12], [ax, ay], [ax - 14, ay + 12]], L.inText, 4.5, { a: aa }); K.seg(c, [[ax - 44, ay], [ax, ay]], L.inText, 4.5, { a: aa }); }
      const bk = st.back || 0;
      if (bk > 0) {                          // it can't turn back: an arrow pointing back, crossed out
        const bx = xb - BAND - REFR / 2, by = (YT + YB) / 2;
        K.seg(c, [[bx + 30, by], [bx - 30, by]], L.inText, 4.5, { a: bk }); K.seg(c, [[bx - 16, by - 12], [bx - 30, by], [bx - 16, by + 12]], L.inText, 4.5, { a: bk });
        K.seg(c, [[bx - 18, by - 22], [bx + 18, by + 22]], L.posOut, 5, { a: bk, halo: 1 }); K.seg(c, [[bx - 18, by + 22], [bx + 18, by - 22]], L.posOut, 5, { a: bk, halo: 1 });
      }
      c.restore();
    }
    c.restore();
    // Where we are: the whole neuron, small
    if (st.inset > 0) {
      C.paint(c, K, 'inset', tb.inset, null, null, st.inset);
      inCell(c, tb.inset, function () { c.globalAlpha *= st.inset; c.strokeStyle = css(L.signal); c.lineWidth = 3.4 / tb.inset.k; c.strokeRect(A[0] - 34, A[1] - 28, 68, 56); });
    }
  };

  /* ---------- 4. Myelin: two axons, one message each ---------- */
  // A myelin segment from s0 to s1 along a path; d (0-1) breaks it into three shrinking pieces
  function sheath(c, K, path, s0, s1, d, a) {
    const L = K.L, len = (s1 - s0) / 3;
    c.save(); c.globalAlpha *= a == null ? 1 : a; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < (d > 0 ? 3 : 1); i++) {
      const mid = d > 0 ? s0 + len * (i + .5) : (s0 + s1) / 2, h = d > 0 ? Math.max(1, (len / 2 - 5) * (1 - .72 * d * (i === 1 ? 1.15 : .9))) : (s1 - s0) / 2 - 11;
      const pts = sub(path, mid - h, mid + h);
      if (!N.trace(c, pts)) continue;
      c.strokeStyle = css(L.myEdge); c.lineWidth = d > 0 ? lerp(24, 19, d) : 24; c.stroke();
      c.strokeStyle = css(L.my); c.lineWidth = d > 0 ? lerp(18, 13, d) : 18; c.stroke();
    }
    c.restore();
  }
  NR.RACE_SEGS = 5;
  // Where each row's myelin segments are, as shares of its length (the same on both rows)
  const segOf = k => [.05 + k * .19, .05 + k * .19 + .16];
  // How fast a message moves at share s of a row (shares per second): slow on a bare axon, fast
  // under myelin, slow again wherever the myelin is broken
  NR.raceSpeed = function (row, s) {
    if (!row.my) return .2;
    for (let k = 0; k < 5; k++) { const sg = segOf(k); if (s >= sg[0] - .015 && s <= sg[1] + .015 && row.my[k] > 0) return lerp(.62, .1, row.my[k]); }
    return .62;
  };
  // st: { a, rows: [{ label, my (null: a bare axon; else each segment's damage, 0-1), s (the
  //       message's place, 0-1, or -1), msgA, lit (the terminal's flash, 0-1), tag, tagA }],
  //       start (the start line, 0-1) }
  NR.drawRace = function (c, K, st) {
    const L = K.L, G = K.G, r = geo(G).race, a = st.a == null ? 1 : st.a, len = r.x1 - r.x0;
    c.save(); c.globalAlpha *= a;
    (st.rows || []).forEach(function (row, i) {
      const y0 = i ? r.yb : r.ya, ra = row.a == null ? 1 : row.a;
      if (ra <= 0) return;
      const path = N.mkPath(Array.from({ length: 41 }, function (_, j) { const u = j / 40; return [r.x0 - 60 + u * (len + 60), y0 + 9 * Math.sin(u * Math.PI * 1.2 + i)]; }));
      const sAt = f => 60 + f * (path.len - 60);     // the start line is 60 along; f is a share of the rest
      c.save(); c.globalAlpha *= ra;
      K.seg(c, path.pts, L.cell, 9);
      const e = path.pts[path.pts.length - 1];
      K.dot(c, e[0], e[1], 8.5, L.cell);
      if (row.my) for (let k = 0; k < 5; k++) { const sg = segOf(k); sheath(c, K, path, sAt(sg[0]), sAt(sg[1]), row.my[k], 1); }
      if (row.s >= 0 && (row.msgA == null ? 1 : row.msgA) > 0) { const s = sAt(Math.min(1, row.s)); K.glow(c, sub(path, s - 70, s), L.signal, 11, row.msgA == null ? 1 : row.msgA); }
      if (row.lit > 0) K.dot(c, e[0], e[1], 8.5 + 7 * row.lit, L.signal);
      c.restore();
      K.text(c, row.label, r.x0 + 14, y0 - (G.narrow ? 52 : 50), { align: 'left', size: 21, a: ra * (row.labelA == null ? 1 : row.labelA) });
      if (row.tag && row.tagA > 0) K.text(c, row.tag, r.x1 + 12, y0 + (G.narrow ? 46 : 44), { align: 'right', size: 19, a: ra * row.tagA, color: row.tagCol || L.text });
    });
    if (st.start > 0) {
      const x = r.x0, y0 = r.ya - 30, y1 = r.yb + 30;
      K.seg(c, [[x, y0], [x, lerp(y0, y1, st.start)]], L.muted, 3, { dash: [4, 8], cap: 'butt' });
      K.text(c, 'Start', x, y1 + 22, { size: 18, color: L.muted, a: clamp(st.start * 2 - 1) });
    }
    c.restore();
  };
  NR.geo = geo;
})();
