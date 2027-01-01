/* The Synapse — the pictures the lesson and Explore are made of: APPSYCH_SYNAPSE (after
 * ../neuron/look.js and ../neuron/cell.js, which hold the looks and the neuron)
 *
 * Four pictures, each a function draw…(c, K, st) that draws one frame from a plain state object
 * st, so the lesson's scenes (lesson.js) and Explore (script.js) share them and neither owns any
 * drawing. K is the stage's kit (look.js).
 *   drawPair   two neurons, a message running through the first; then into the gap between them
 *   drawSyn    one synapse, close up: a run (below), a drug, the next neuron's charge, or a muscle
 *              in the next neuron's place
 *   drawSum    five synapses on one neuron, and its charge adding up
 *   drawArc    a hand, the spinal cord and the three neurons of a reflex arc
 * Each lays itself out for the stage's two layouts (LAYOUTS: wide, and narrow for a phone). Labels
 * are drawn in stage units outside any transform, so they keep their size.
 *
 * A run of the synapse is a time, tau (seconds), through these stages (STOPS has where each ends):
 *   arrive   0 to 1.2    the action potential reaches the axon terminal
 *   release  to 2.4      three vesicles move to the edge and let go of their neurotransmitters
 *   bind     to 3.7      some of them cross and bind to receptor sites
 *   let go   to 5.7      they act on the next neuron, then drift back into the gap
 *   reuptake to 8.4      the sending neuron takes them back in
 *   clear    to 9.8      only with a reuptake inhibitor: what was left in the gap drifts off
 * At a muscle nothing is taken back in: what is left in the gap fades (to 7.6), and no reuptake
 * channels are drawn.
 * What a run does depends on its setup, { add, site }: add is '' or a drug ('agonist',
 * 'antagonist', 'inhibitor'), site is 'neuron', 'muscle' or 'mg' (a muscle with most of its
 * receptor sites out of use). plan(setup) works out each neurotransmitter's path and when it is
 * bound; level(setup, tau, drug) is how far the next neuron's charge has moved, 0 (resting) to 1
 * (the threshold). Each site in use adds a fifth.
 *
 * What is drawn:
 * - Excitatory neurotransmitters are round and inhibitory ones square, as well as different colors.
 * - A drug is never drawn as either: an agonist is a drop with a point, an antagonist a plug with a
 *   flat back, a reuptake inhibitor a long capsule.
 * - Messages travel from left to right; in the reflex arc the motor neuron leads back to the arm.
 */
(function () {
  'use strict';
  const N = window.APPSYCH_NEURO, C = N.cell, SY = window.APPSYCH_SYNAPSE = window.APPSYCH_SYNAPSE || {};
  const clamp = N.clamp, lerp = N.lerp, ease = N.ease, css = N.css, mix = N.mix, at = N.at, sub = N.sub, TAU = N.TAU;
  const win = (x, a, b, fa, fb) => ease((x - a) / (fa || .4)) * (1 - ease((x - b) / (fb || .4)));   // 1 between a and b, eased at both ends

  SY.LAYOUTS = { wide: { W: 1000, H: 620 }, narrow: { W: 600, H: 660 } };

  // A smooth path through a few points
  function smooth(pts, per) {
    const out = [], n = per || 14;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return N.mkPath(out);
  }
  // A drawing kept as a layer and redrawn only when its key, the look or the stage's size changes
  function layer(c, K, slot, key, alpha, fn) {
    if (alpha <= 0) return;
    const G = K.G, layers = K.layers = K.layers || {}, k = [G.id, K.L.id, key].join('|');
    let l = layers[slot];
    if (!l) l = layers[slot] = { cv: document.createElement('canvas'), key: '' };
    if (l.key !== k) {
      l.key = k;
      if (l.cv.width !== G.pw || l.cv.height !== G.ph) { l.cv.width = G.pw; l.cv.height = G.ph; }
      const x = l.cv.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, G.pw, G.ph); x.setTransform(G.scale, 0, 0, G.scale, 0, 0);
      x.save(); fn(x); x.restore();
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; c.drawImage(l.cv, 0, 0); c.restore();
  }
  const caps = u => ease((u * 1.3 - .9) / .4);     // a label's words, when its u runs with a line's (K.named)

  /* ---------- 1. Two neurons ---------- */
  const PAIR = {
    wide: { a: { k: .6, x: -34, y: 132 }, b: { k: .6, x: 488, y: 104 } },
    narrow: { a: { k: .72, x: -366, y: 110 }, b: { k: .72, x: 262, y: 76 } }
  };
  const END = C.TERM[2].pts[C.TERM[2].pts.length - 1];     // the axon terminal the close-up zooms into
  // st: { a (alpha), msg (seconds into the message's run, or -1), box (the frame around the gap,
  //       0-1), z (the zoom, 0-1), names (0-1: "Sending neuron", "Next neuron") }
  SY.drawPair = function (c, K, st) {
    const L = K.L, G = K.G, g = PAIR[G.narrow ? 'narrow' : 'wide'], a = st.a == null ? 1 : st.a, z = st.z || 0;
    if (a <= 0) return;
    const e0 = [g.a.x + END[0] * g.a.k, g.a.y + END[1] * g.a.k], f = lerp(1, 7, z), aim = G.narrow ? [270, 330] : [500, 300];
    const cx = lerp(e0[0], aim[0], z), cy = lerp(e0[1], aim[1], z);
    const T = t => ({ k: t.k * f, x: cx + (t.x - e0[0]) * f, y: cy + (t.y - e0[1]) * f });
    const A = T(g.a), B = T(g.b);
    C.paint(c, K, 'pairA', A, null, null, a); C.paint(c, K, 'pairB', B, null, null, a);
    c.save(); c.globalAlpha *= a;
    c.save(); c.translate(A.x, A.y); c.scale(A.k, A.k);
    const m = st.msg == null ? -1 : st.msg, s = m / 2.3 * C.WAY.len;
    if (m > 0 && s < C.WAY.len + 90) K.glow(c, sub(C.WAY, s - 80, s), L.signal, 10);
    const q = (m - 2.3) / .45;
    if (q > 0 && q < 1.8) C.TERM.forEach(function (tm) {
      K.glow(c, sub(tm, tm.len * (q - .5), tm.len * q), L.signal, 8);
      const e = tm.pts[tm.pts.length - 1], k = win(q, .9, 1.3, .2, .5);
      if (k > 0) K.dot(c, e[0], e[1], 8.5 + 6 * k, L.signal);
    });
    c.restore();
    if (st.box > 0) { c.save(); c.globalAlpha *= st.box; c.strokeStyle = css(L.signal); c.lineWidth = 4; c.strokeRect(cx - 24, cy - 24, 60, 48); c.restore(); }
    const na = (st.names || 0) * (1 - clamp(z * 4));
    if (na > 0) {
      const y = G.narrow ? 560 : 520;
      K.text(c, 'Sending neuron', G.narrow ? 130 : 250, y, { a: na, size: 21 });
      K.text(c, 'Next neuron', G.narrow ? 470 : 740, y, { a: na, size: 21 });
    }
    c.restore();
  };

  /* ---------- 2. One synapse, close up ---------- */
  const VES = [[402, 232], [420, 300], [402, 368], [300, 205], [272, 300], [300, 395]], CUPS = [190, 245, 300, 355, 410], CUPX = y => 584 + (y - 300) * (y - 300) * .00151;     // along the next neuron's edge
  const STOPS = SY.STOPS = { start: 0, arrive: 1.2, release: 2.4, bind: 3.7, act: 4.4, letGo: 5.7, end: 8.4, clear: 9.8 };
  // The reuptake channels along the sending neuron's edge: [x, y, the direction out of the cell]. A
  // reuptake inhibitor leaves one of them open (OPEN).
  const CHANS = [[476, 190, -Math.PI / 4], [503, 266, 0], [503, 334, 0], [476, 410, Math.PI / 4]], OPEN = 1;
  const out = (k, d) => [CHANS[k][0] + Math.cos(CHANS[k][2]) * d, CHANS[k][1] + Math.sin(CHANS[k][2]) * d];     // d outside channel k (or inside, below 0)
  const BROKEN = [0, 2, 3, 4];                      // the receptor sites out of use in myasthenia gravis
  const PLANS = {}, BACK = { 1: [.2, 452, 262], 7: [.45, 428, 280], 8: [.7, 446, 292] };      // which neurotransmitters, how much later, and where each waits inside
  // Each neurotransmitter's path: keyframes [tau, x, y]; hold: when it is bound to a site
  function plan(o) {
    const add = o.add || '', site = o.site || 'neuron', key = add + '|' + site;
    if (PLANS[key]) return PLANS[key];
    const R = N.rng(31), list = [], stay = add === 'inhibitor', fades = site !== 'neuron';
    // The sites this run can bind to: three in a neuron, all five in a muscle
    const wants = site === 'neuron' ? { 0: 0, 6: 2, 12: 4 } : { 0: 0, 3: 1, 6: 2, 9: 3, 12: 4 };
    for (let i = 0; i < 15; i++) {
      const v = i / 5 | 0, j = i % 5, a = j / 5 * TAU + v, ox = Math.cos(a) * 10, oy = Math.sin(a) * 10, hx = VES[v][0], hy = VES[v][1];
      const g1 = [522 + R() * 40, clamp(hy + (R() - .5) * 150, 175, 425)], g2 = [520 + R() * 40, clamp(g1[1] + (R() - .5) * 60, 175, 425)], chan = g2[1] < 228 ? 0 : g2[1] < 300 ? 1 : g2[1] < 372 ? 2 : 3;
      if (stay && Math.abs(g2[1] - CHANS[2][1]) < 24) g2[1] = CHANS[2][1] + (g2[1] < CHANS[2][1] ? -24 : 24);     // clear of the drug in the gap
      const s = j * .05 + v * .04, u = 6 + i * .055, kf = [[0, hx + ox, hy + oy], [.8, hx + ox, hy + oy], [1.6, 478 + ox, hy + oy], [2.3 + s, g1[0], g1[1]]];
      const cup = wants[i], y = CUPS[cup], x = CUPX(y) + 3;
      const blocked = cup != null && ((add === 'antagonist' && PLACES.antagonist.indexOf(cup) >= 0) || (site === 'mg' && BROKEN.indexOf(cup) >= 0));
      let hold = null, kept = false;
      if (cup != null && blocked) kf.push([2.5 + s, g1[0], g1[1]], [3.3, x - 34, y], [3.6, x - 34, y], [4.6, g2[0], g2[1]]);
      else if (cup != null) {
        const off = stay ? STOPS.end + .3 : 5;
        kf.push([2.5 + s, g1[0], g1[1]], [3.3 + s * .5, x, y], [off, x, y], [off + .6, g2[0], g2[1]]); hold = [3.3, off];
      } else if (stay && (i === 4 || i === 10)) {   // with reuptake blocked, two more find a site
        const y2 = CUPS[i === 4 ? 1 : 3], x2 = CUPX(y2) + 3;
        kf.push([4.9, g2[0], g2[1]], [5.9, x2, y2], [STOPS.end + .3, x2, y2], [STOPS.end + .9, g2[0], g2[1]]); hold = [5.9, STOPS.end + .3];
      } else kf.push([5.6, g2[0], g2[1]]);
      if (fades) kf.push([6, g2[0], g2[1]]);
      else if (!stay) kf.push([u, g2[0], g2[1]], [u + .6].concat(out(chan, 40)), [u + .9].concat(out(chan, 0)), [u + 1.2].concat(out(chan, -40)), [u + 1.75, hx + ox, hy + oy]);
      else if (i === 2 || i === 13) kf.push([6, g2[0], g2[1]], [6.7].concat(out(i === 2 ? 0 : 3, 78)), [7.4, g2[0], g2[1]]);   // turned away at a blocked channel
      else if (BACK[i]) {                           // three get back in through the one left open
        kept = true;
        kf.push([5.6 + BACK[i][0], g2[0], g2[1]], [6.2 + BACK[i][0]].concat(out(OPEN, 40)), [6.5 + BACK[i][0]].concat(out(OPEN, 0)), [7.1 + BACK[i][0], BACK[i][1], BACK[i][2]], [9.2, BACK[i][1], BACK[i][2]], [9.7, hx + ox, hy + oy]);
      }
      list.push({ kf: kf, hold: hold, i: i, home: [hx + ox, hy + oy], kept: kept, free: 5.6 });
    }
    // clear: when what is left in the gap fades (Infinity: it is taken back in); back: when the three vesicles are there again
    const p = PLANS[key] = { list: list, clear: stay ? 8.7 : fades ? 6.2 : Infinity, back: stay ? 9.2 : fades ? 7 : 7.5, fires: null };
    return p;
  }
  function ntPos(n, tau, still) {
    const k = n.kf; let i = 1;
    while (i < k.length - 1 && k[i][0] < tau) i++;
    const a = k[i - 1], b = k[i], f = ease((tau - a[0]) / ((b[0] - a[0]) || 1));
    const w = still ? 0 : win(tau, 2.2, STOPS.end, .4, .4) * (n.hold ? 1 - win(tau, n.hold[0] - .4, n.hold[1] + .2) : 1) * (tau > b[0] || (a[1] === b[1] && a[2] === b[2]) || tau < 6 ? 1 : .3);
    return [lerp(a[1], b[1], f) + w * 5 * Math.sin(tau * 3.1 + n.i * 1.7), lerp(a[2], b[2], f) + w * 5 * Math.cos(tau * 2.3 + n.i * 2.3)];
  }
  const level = SY.level = function (o, tau, drug) {
    let v = o.add === 'agonist' ? .4 * ease(((drug == null ? 1 : drug) - .6) / .4) : 0;
    if (tau > 0) plan(o).list.forEach(function (n) { if (n.hold) v += .2 * win(tau, n.hold[0], n.hold[1], .8, .8); });
    return Math.min(1, v);
  };
  // When a run first brings the next neuron to its threshold (Infinity when it never does)
  const firesAt = SY.firesAt = function (o) {
    const p = plan(o);
    if (p.fires == null) { p.fires = Infinity; for (let t = 0; t < STOPS.end; t += .02) if (level(o, t, 1) > .985) { p.fires = t; break; } }
    return p.fires;
  };
  // A run goes on past reuptake only where a reuptake inhibitor left something in the gap
  SY.runEnd = o => o.add === 'inhibitor' ? STOPS.clear : STOPS.end;
  // With motion reduced a run steps from the end of one stage to the end of the next
  const REST = [0, .8, 2.4, 4.4, 5.7];
  SY.stepped = function (tau, o) {
    if (tau >= STOPS.end - .4) return tau >= STOPS.end || !(o && o.add === 'inhibitor') ? (tau >= 9 ? STOPS.clear : STOPS.end) : 7.9;
    let r = 0; REST.forEach(function (t, i) { if (tau >= (i ? (REST[i - 1] + t) / 2 : 0)) r = t; });
    return o && o.add === 'inhibitor' && tau > 6.4 ? 7.9 : r;
  };

  const SYN = {
    wide: { x: 0, y: 0, mx: 850, side: 1, next: [760, 106], cap: [850, 150], send: [104, 364], syn: 545,
      ves: { to: [278, 205], at: [150, 196], o: { dy: -16 } }, nt: { to: [300, 408], at: [250, 540], o: { dy: 18 } }, rec: [624, 272],
      re: { to: [470, 186], at: [386, 92], o: { dy: -16 } }, drugR: { to: [579, 422], at: [545, 540], o: { dy: 18 } }, drugC: { to: [511, 446], at: [450, 540], o: { dy: 18 } },
      off: { to: [602, 425], at: [545, 548], o: { dy: 18 } } },
    narrow: { x: -235, y: 30, mx: 562, side: -1, next: [500, 66], cap: [512, 172], send: [112, 66], syn: 545,
      ves: { to: [300, 184], at: [296, 116], o: { dy: -14 } }, nt: { to: [300, 408], at: [356, 540], o: { dy: 18 } }, rec: { to: [617, 420], at: [742, 466] },
      re: { to: [470, 414], at: [386, 540], o: { dy: 18 } }, drugR: { to: [579, 422], at: [560, 540], o: { dy: 18 } }, drugC: { to: [511, 446], at: [450, 540], o: { dy: 18 } },
      off: { to: [602, 425], at: [470, 548], o: { dy: 18 } } }
  };
  const sender = c => { c.beginPath(); c.moveTo(-20, 262); c.lineTo(190, 262); c.bezierCurveTo(250, 262, 250, 140, 370, 140); c.bezierCurveTo(470, 140, 505, 220, 505, 300); c.bezierCurveTo(505, 380, 470, 460, 370, 460); c.bezierCurveTo(250, 460, 250, 338, 190, 338); c.lineTo(-20, 338); c.closePath(); };
  const taker = c => { c.beginPath(); c.moveTo(1040, 80); c.lineTo(668, 80); c.bezierCurveTo(606, 150, 585, 230, 585, 300); c.bezierCurveTo(585, 370, 606, 450, 668, 520); c.lineTo(1040, 520); c.closePath(); };
  function solid(c, L, shape) {
    shape(c); c.fillStyle = L.id === 'ink' ? css(L.cell, .09) : css(L.tube); c.fill();
    c.strokeStyle = css(L.wall); c.lineWidth = L.id === 'ink' ? 5 : 3; c.lineJoin = 'round'; c.stroke();
  }
  // The muscle: the same edge as the next neuron's, striped; q (0-1) draws the stripes together as it contracts
  function muscle(c, L, q) {
    const b = 24 * q;
    const shape = () => { c.beginPath(); c.moveTo(1040, 80 - b * .4); c.bezierCurveTo(900, 80 - b * 1.6, 780, 80 - b * 1.6, 668, 80); c.bezierCurveTo(606, 150, 585, 230, 585, 300); c.bezierCurveTo(585, 370, 606, 450, 668, 520); c.bezierCurveTo(780, 520 + b * 1.6, 900, 520 + b * 1.6, 1040, 520 + b * .4); c.closePath(); };
    c.save(); shape(); c.fillStyle = css(L.muscle); c.fill(); c.clip();
    c.strokeStyle = css(L.wall, .3); c.lineCap = 'butt';
    const step = lerp(34, 23, q);
    c.lineWidth = lerp(9, 11, q); c.beginPath();
    for (let x = 664; x < 1050; x += step) { c.moveTo(x, 20); c.lineTo(x, 580); } c.stroke();
    c.strokeStyle = css(L.wall, .55); c.lineWidth = 3; c.beginPath();
    [168, 256, 344, 432].forEach(function (y) { const yy = 300 + (y - 300) * (1 + .1 * q); c.moveTo(650, yy); c.lineTo(1050, yy); }); c.stroke();
    c.restore(); shape(); c.strokeStyle = css(L.wall); c.lineWidth = L.id === 'ink' ? 5 : 3; c.stroke();
  }
  // One drug molecule at its place: (x, y) is where its nose sits; ang its direction
  function drugShape(c, L, kind, x, y, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.beginPath();
    if (kind === 'agonist') { c.arc(0, 0, 8.5, -Math.PI * .62, Math.PI * .62); c.lineTo(-30, 0); c.closePath(); }
    else if (kind === 'antagonist') { c.arc(0, 0, 8.5, -Math.PI / 2, Math.PI / 2); c.lineTo(-13, 8.5); c.lineTo(-13, 17); c.lineTo(-25, 17); c.lineTo(-25, -17); c.lineTo(-13, -17); c.lineTo(-13, -8.5); c.closePath(); }
    else { c.arc(-17, 0, 9, Math.PI / 2, -Math.PI / 2); c.arc(17, 0, 9, -Math.PI / 2, Math.PI / 2); c.closePath(); }
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = css(L.drugEdge); c.stroke(); c.fillStyle = css(L.drug); c.fill();
    if (kind === 'inhibitor') { c.strokeStyle = css(L.drugEdge); c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); }
    c.restore();
  }
  SY.drugShape = drugShape;
  const PLACES = { agonist: [1, 3], antagonist: [0, 1, 3, 4] };     // the sites a drug sits in: an antagonist leaves one open, as a reuptake inhibitor does a channel (OPEN)
  function drugs(c, L, kind, u) {
    if (!kind || u <= 0) return;
    const spots = kind === 'inhibitor' ? [0, 2, 3].map(k => out(k, 32.5).concat(CHANS[k][2])) : PLACES[kind].map(k => [CUPX(CUPS[k]) - 1, CUPS[k], 0]);
    spots.forEach(function (p, i) {               // each comes down (or up) the gap to its place
      const f = ease(clamp(u * 1.5 - i * .5 / spots.length)), low = p[1] > 300, y0 = low ? 660 : -60;
      const w = Math.sin(f * Math.PI);
      if (f > 0) drugShape(c, L, kind, lerp(545, p[0], ease(clamp(f * 1.6 - .6))) - 6 * w, lerp(y0, p[1], f), p[2] + (1 - f) * (low ? 1.1 : -1.1));
    });
  }
  function molecule(c, L, inh, x, y) {
    c.beginPath(); if (inh) c.rect(x - 5.2, y - 5.2, 10.4, 10.4); else c.arc(x, y, 5.8, 0, TAU);
    c.fillStyle = css(inh ? L.nt2 : L.nt); c.fill();
    if (L.id !== 'ink') { c.lineWidth = 1.5; c.strokeStyle = css(L.wall); c.stroke(); }
  }
  SY.molecule = molecule;
  // st: { a (alpha), type ('exc' | 'inh'), add, site, tau, still (no drifting), drug (0-1: the
  //       drug's arrival), track (0-1: the next neuron's charge), peak { lv, a } (a dashed mark at
  //       the level a run without the drug reached), broken (0-1: the muscle's sites going out of
  //       use), cap (0 hides the words above the track), look (0-1: a box drawn around the track), lab { syn, ves, nt, rec, re, drug, off } (each u 0-1), drugName, labA, sides (0-1) }
  SY.drawSyn = function (c, K, st) {
    const L = K.L, G = K.G, g = SYN[G.narrow ? 'narrow' : 'wide'], a = st.a == null ? 1 : st.a, inh = st.type === 'inh', nt = inh ? L.nt2 : L.nt;
    if (a <= 0) return;
    const site = st.site || 'neuron', flesh = site !== 'neuron', o = { add: st.add || '', site: site }, tau = st.tau || 0, p = plan(o), drug = st.drug == null ? (st.add ? 1 : 0) : st.drug;
    const X = x => x + g.x, Y = y => y + g.y;
    const lv = level(o, tau, drug), pull = flesh ? lv : 0;
    c.save(); c.globalAlpha *= a;
    layer(c, K, 'syn', flesh ? 'm' : 'n', 1, function (x) { x.translate(g.x, g.y); solid(x, L, sender); if (!flesh) solid(x, L, taker); });
    c.save(); c.translate(g.x, g.y);
    if (flesh) muscle(c, L, pull);
    // The action potential arriving
    if (tau > 0 && tau < 1.5) {
      const x = lerp(-60, 330, clamp(tau / .8)), k = win(tau, .6, 1, .3, .5);
      K.glow(c, [[x - 110, 300], [x, 300]], L.signal, 12, 1 - ease((tau - .8) / .5));
      if (k > 0) { c.save(); sender(c); c.clip(); c.fillStyle = css(L.signal, .3 * k); c.fillRect(180, 130, 340, 340); c.restore(); }
    }
    // Reuptake channels: two posts across the edge at each
    if (!flesh) CHANS.forEach((q, k) => [-8, 8].forEach(function (d) { const a = out(k, -12.7), b = out(k, 12.7), x = -Math.sin(q[2]) * d, y = Math.cos(q[2]) * d; K.seg(c, [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y]], L.chan, 7); }));
    // Receptor sites
    const bad = site === 'mg' ? (st.broken == null ? 1 : st.broken) : 0;
    CUPS.forEach(function (y, k) {
      const x = CUPX(y), out = bad && BROKEN.indexOf(k) >= 0 ? bad : 0, held = p.list.filter(n => n.hold && Math.abs(n.kf.filter(f => f[0] >= n.hold[0] - .01)[0][2] - y) < 1)[0];
      let hit = held && tau > 0 ? win(tau, held.hold[0], held.hold[1], .3, .4) : 0;
      if (st.add === 'agonist' && PLACES.agonist.indexOf(k) >= 0) hit = Math.max(hit, ease((drug - .6) / .4));
      if (hit > 0) { c.save(); c.globalAlpha *= hit * .5; c.fillStyle = css(L.rec); c.beginPath(); c.arc(x + 4, y, 23, 0, TAU); c.fill(); c.restore(); }
      c.save(); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = css(mix(L.rec, L.inMuted, out));
      c.beginPath(); c.arc(x + 4, y, 11.5, Math.PI * .5, Math.PI * 1.5, true); c.stroke(); c.restore();
      if (out > 0) [[L.halo, L.glow ? 6.5 : 0], [L.text, 3.5]].forEach(q => q[1] && [-1, 1].forEach(s => K.seg(c, [[x - 11, y - 17 * s], [x + 21, y + 17 * s]], q[0], q[1], { a: out })));
    });
    // Vesicles: the first three open into the gap, and are there again once the run is over
    const back = p.back;
    VES.forEach(function (q, v) {
      let x = q[0], al = 1;
      if (v < 3) { x = lerp(q[0], 478, ease((tau - .8) / .8)); if (tau > 1.6) al = 1 - ease((tau - 1.6) / .5); if (tau > back - .3) { x = q[0]; al = ease((tau - back) / .6); } }
      if (al <= 0) return;
      c.save(); c.globalAlpha *= al; c.beginPath(); c.arc(x, q[1], 23, 0, TAU); c.fillStyle = css(L.ves); c.fill(); c.lineWidth = 3.5; c.strokeStyle = css(L.vesEdge); c.stroke(); c.restore();
    });
    drugs(c, L, st.add, drug);
    // Neurotransmitters: the fifteen that cross, then those waiting in the other vesicles
    const left = p.clear < Infinity, gone = left ? ease((tau - p.clear) / (flesh ? .8 : .5)) : 0, home = left ? ease((tau - back) / .6) : 0;
    p.list.forEach(function (n) {
      const q = ntPos(n, tau, st.still);
      if (gone < 1 || n.kept) { c.save(); c.globalAlpha *= n.kept ? 1 : 1 - gone; molecule(c, L, inh, q[0], q[1]); c.restore(); }
      if (home > 0 && !n.kept) { c.save(); c.globalAlpha *= home; molecule(c, L, inh, n.home[0], n.home[1]); c.restore(); }
    });
    for (let v = 3; v < 6; v++) for (let j = 0; j < 5; j++) { const q = j / 5 * TAU + v; molecule(c, L, inh, VES[v][0] + Math.cos(q) * 10, VES[v][1] + Math.sin(q) * 10); }
    c.restore();
    // The next neuron's charge: a marker on a track
    const ta = flesh ? 0 : st.track || 0;
    if (ta > 0) {
      const mx = g.mx, rest = Y(345), th = Y(225), dir = inh ? 1 : -1, off = lv * (inh ? 100 : 120), yv = rest + dir * off, it = L.inText, im = L.inMuted, lx = mx + 34 * g.side, al = g.side > 0 ? 'left' : 'right';
      c.save(); c.globalAlpha *= ta;
      K.seg(c, [[mx, Y(180)], [mx, Y(458)]], im, 5, { a: .55 });
      K.seg(c, [[mx - 24, th], [mx + 24, th]], L.gold, 4, { dash: [7, 6], cap: 'butt' }); K.seg(c, [[mx - 14, rest], [mx + 14, rest]], im, 3.5);
      if (st.peak && st.peak.a > 0) {
        const py = rest + dir * st.peak.lv * (inh ? 100 : 120);
        K.seg(c, [[mx - 20, py], [mx + 20, py]], it, 3, { dash: [4, 5], cap: 'butt', a: st.peak.a });
        K.text(c, 'No drug', lx, py, { align: al, size: 18, color: it, halo: false, a: st.peak.a });
      }
      K.dot(c, mx, yv, 14.5, L.wall); K.dot(c, mx, yv, 12, mix(L.id === 'ink' ? L.cell : it, nt, clamp(lv * 2)));
      K.text(c, 'Threshold', lx, th, { align: al, size: 18, color: it, halo: false }); K.text(c, 'Resting', lx, rest, { align: al, size: 18, color: im, halo: false });
      if (st.look > 0) {
        const x0 = mx - (G.narrow ? 160 : 36), x1 = mx + (G.narrow ? 30 : 134), y0 = Y(166), y1 = Y(472), r = N.mkPath([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
        K.seg(c, sub(r, 0, r.len * st.look), L.signal, 4.5);
      }
      const f = inh ? Infinity : firesAt(o), fired = tau >= f && lv > .9;
      const says = fired ? ['It fires'] : G.narrow ? [inh ? 'Less likely' : 'More likely', 'to fire'] : [inh ? 'Less likely to fire' : 'More likely to fire'];
      says.forEach((s, i) => K.text(c, s, g.cap[0], g.cap[1] - (says.length - 1 - i) * 25, { size: 19, color: it, halo: false, a: st.add === 'antagonist' ? 0 : clamp(lv * 2.5) * (st.cap == null ? 1 : st.cap) }));
      const s = st.still ? 0 : (tau - f) / .7;       // its own message, on its way
      if (s > 0 && s < 1.4) { const x0 = X(700), x1 = x0 + (G.W + 100 - x0) / 1.25, x = lerp(x0, x1, s); c.save(); c.beginPath(); c.rect(x0, 0, G.W, G.H); c.clip(); K.glow(c, [[x - 90, Y(492)], [x, Y(492)]], L.signal, 11); c.restore(); }
      c.restore();
    }
    const sides = st.sides == null ? 1 : st.sides, inside = !G.narrow;
    K.text(c, 'Sending neuron', g.send[0], g.send[1], { size: 19, color: L.muted, a: sides });
    if (flesh) K.text(c, 'Muscle', G.narrow ? 500 : 820, G.narrow ? 60 : 26, { size: 19, color: L.muted, a: sides });
    else K.text(c, 'Next neuron', g.next[0], g.next[1], { size: 19, color: inside ? L.inMuted : L.muted, halo: !inside, a: sides });
    if (flesh && lv > .02) K.text(c, site === 'mg' ? 'A weak contraction' : 'The muscle contracts', G.narrow ? 498 : 850, G.narrow ? 638 : 568, { size: 20, a: clamp(lv * 5) });
    // Names
    const lab = st.lab || {}, la = st.labA == null ? 1 : st.labA;
    if (la > 0) {
      c.save(); c.globalAlpha *= la;
      if (lab.syn > 0) { K.span(c, X(507), X(583), Y(112), ease(lab.syn * 1.2 / .8), L.text); K.text(c, 'Synapse', X(545), Y(86), { a: caps(lab.syn), size: 21 }); }
      const tag = function (str, u, n) { if (u > 0) K.named(c, str, X(n.at[0]), Y(n.at[1]), X(n.to[0]), Y(n.to[1]), u, n.o); };
      tag('Vesicle', lab.ves, g.ves); tag('Neurotransmitters', lab.nt, g.nt); tag('Reuptake', lab.re, g.re);
      if (st.add) tag(st.drugName || 'Drug', lab.drug, st.add === 'inhibitor' ? g.drugC : st.add === 'agonist' ? Object.assign({}, g.drugR, { to: [566, 362] }) : g.drugR);
      tag('Blocked or destroyed', lab.off, g.off);
      if (lab.rec > 0 && G.narrow) {               // inside the next neuron, so in the colors of the text there
        const r = g.rec, u = ease((lab.rec * 1.3 - .3) / .6), col = flesh ? L.text : L.inText, x0 = X(r.to[0]), y0 = Y(r.to[1]);
        K.seg(c, [[x0, y0], [lerp(x0, X(r.at[0]), u), lerp(y0, Y(r.at[1]), u)]], col, 2.5); K.dot(c, x0, y0, 4.5 * clamp(u * 3), col);
        K.text(c, 'Receptor sites', X(r.at[0]), Y(r.at[1] + 18), { size: 21, color: col, halo: flesh, a: caps(lab.rec) });
      } else if (lab.rec > 0) K.text(c, 'Receptor sites', X(g.rec[0]), Y(g.rec[1]), { align: 'left', size: 21, color: flesh ? L.text : L.inText, halo: flesh, a: caps(lab.rec) });
      c.restore();
    }
    c.restore();
  };

  /* ---------- 3. Adding up ---------- */
  const SUM = {
    wide: { s: [430, 330], r: 78, x0: -20, ys: [70, 190, 330, 470, 575], mx: 850, rest: 340, step: 44, axon: [[500, 350], [620, 420], [780, 520], [1020, 556]], cap: [850, 128], name: [445, 452] },
    narrow: { s: [250, 410], r: 72, x0: -20, ys: [150, 270, 405, 530, 636], mx: 500, rest: 250, step: 42, axon: [[316, 428], [400, 490], [500, 560], [620, 590]], cap: [470, 56], name: [300, 524] }
  };
  SY.SUM_STEP = 1;                                  // seconds from one message to the next
  const sumPaths = {};
  function sumGeo(G) {
    const key = G.narrow ? 'narrow' : 'wide';
    if (sumPaths[key]) return sumPaths[key];
    const g = SUM[key], ang = [-2.25, -2.72, Math.PI, 2.72, 2.25];
    const ends = ang.map(t => [g.s[0] + Math.cos(t) * (g.r + 36), g.s[1] + Math.sin(t) * (g.r + 36)]);
    return sumPaths[key] = { g: g, ends: ends, touch: ang.map(t => [g.s[0] + Math.cos(t) * g.r, g.s[1] + Math.sin(t) * g.r]),
      paths: ends.map((e, i) => smooth([[g.x0, g.ys[i]], [lerp(g.x0, e[0], .55), lerp(g.ys[i], e[1], .25)], e])), axon: smooth(g.axon) };
  }
  // The charge, in steps, t seconds into the messages of mix (each 1 or -1, one after another)
  const sumAt = SY.sumAt = function (mix, t) { let v = 0; mix.forEach(function (m, i) { v += m * ease((t - i * SY.SUM_STEP - .75) / .5); }); return v; };
  SY.sumEnd = mix => mix.length * SY.SUM_STEP + .4;
  // A synapse's mark: round and plus (sg 1), or square and minus (-1)
  SY.mark = function (c, L, sg, x, y) {
    c.fillStyle = css(sg > 0 ? L.nt : L.nt2); c.strokeStyle = css(L.drugEdge); c.lineWidth = 2.5;
    c.beginPath(); if (sg > 0) c.arc(x, y, 15.5, 0, TAU); else c.rect(x - 14, y - 14, 28, 28); c.fill(); c.stroke();
    c.strokeStyle = css(L.id === 'ink' ? L.chip : L.wall); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); if (sg > 0) { c.moveTo(x, y - 7); c.lineTo(x, y + 7); } c.stroke();
  };
  // st: { a, mix (five of 1 or -1), t (seconds, or -1), track, show (0-1: the synapses' marks), sum
  //       (0-1: the caption) }
  SY.drawSum = function (c, K, st) {
    const L = K.L, G = K.G, q = sumGeo(G), g = q.g, a = st.a == null ? 1 : st.a, m = st.mix, t = st.t == null ? -1 : st.t, end = SY.sumEnd(m), v = t > 0 ? sumAt(m, t) : 0;
    const fires = m.reduce((x, y) => x + y, 0) >= 3, show = st.show == null ? 1 : st.show;
    c.save(); c.globalAlpha *= a;
    layer(c, K, 'sum', 's', 1, function (x) {
      K.seg(x, q.axon.pts, L.cell, 15); q.paths.forEach(p => K.seg(x, p.pts, L.cell, 8));
      x.fillStyle = css(L.cell); x.beginPath(); x.arc(g.s[0], g.s[1], g.r, 0, TAU); x.fill();
      x.fillStyle = css(L.nuc); x.beginPath(); x.arc(g.s[0] + 4, g.s[1] + 2, 25, 0, TAU); x.fill();
    });
    m.forEach(function (sg, i) {
      const e = q.ends[i], p = q.paths[i], tt = t - i * SY.SUM_STEP, col = sg > 0 ? L.nt : L.nt2, s = tt / .6 * p.len, r = 22;
      if (tt > 0 && s < p.len + 60) K.glow(c, sub(p, s - 60, s), L.signal, 9);
      K.dot(c, e[0], e[1], r, L.cell);
      const hit = win(tt, .55, .9, .2, .5);
      if (hit > 0) { const u = q.touch[i]; K.dot(c, lerp(e[0], u[0], .8), lerp(e[1], u[1], .8), 17 * hit, col, .85); }
      if (show > 0) { c.save(); c.globalAlpha *= show; SY.mark(c, L, sg, e[0], e[1]); c.restore(); }
    });
    const done = t - end;
    if (fires && done > 0) { const s = done / .9 * q.axon.len; K.dot(c, g.s[0], g.s[1], g.r * .8, L.signal, win(done, 0, .2, .2, .7)); if (s < q.axon.len + 90) K.glow(c, sub(q.axon, s - 90, s), L.signal, 15); }
    K.text(c, 'Next neuron', g.name[0], g.name[1], { size: 19 });
    const ta = st.track == null ? 1 : st.track;
    if (ta > 0) {
      const y = n => g.rest - n * g.step, mx = g.mx, sd = G.narrow ? -1 : 1, al = G.narrow ? 'right' : 'left';
      c.save(); c.globalAlpha *= ta;
      K.seg(c, [[mx, y(4.2)], [mx, y(-2.4)]], L.muted, 5, { a: .7 });
      for (let n = -2; n <= 4; n++) if (n && n !== 3) K.seg(c, [[mx - 9, y(n)], [mx + 9, y(n)]], L.muted, 3);
      K.seg(c, [[mx - 26, y(3)], [mx + 26, y(3)]], L.gold, 5, { dash: [8, 6], cap: 'butt' }); K.seg(c, [[mx - 16, y(0)], [mx + 16, y(0)]], L.text, 4);
      K.text(c, 'Threshold', mx + 38 * sd, y(3), { align: al, size: 19 }); K.text(c, 'Resting', mx + 38 * sd, y(0), { align: al, size: 19, color: L.muted });
      K.dot(c, mx, y(v), 19, L.halo); K.dot(c, mx, y(v), 14.5, L.text); K.dot(c, mx, y(v), 12, mix(L.text, v > 0 ? L.nt : L.nt2, clamp(Math.abs(v) * 1.5)));
      c.restore();
    }
    if (done > 0 && st.sum !== 0) K.text(c, fires ? 'It fires' : 'It doesn\u2019t fire', g.cap[0], g.cap[1], { size: 22, a: ease(done / .4) * (st.sum == null ? 1 : st.sum) });
    c.restore();
  };

  /* ---------- 4. The reflex arc ---------- */
  // The arm is in its own units (A), turning at the elbow; the spinal cord in its own (S)
  const ARC = {
    wide: { A: { k: 1, x: 0, y: 0 }, S: { k: 1, x: 0, y: 0 }, s1: [[566, 330], [612, 184]], m1: [[742, 330], [782, 420]], brain: [790, 22],
      lab: { sens: { at: [430, 250], p: .68, dy: -16 }, inter: { at: [900, 308], dy: 16 }, motor: { at: [820, 376], p: .55, align: 'left', dx: 8 } }, let: { sens: [460, 250], inter: [916, 318], motor: [838, 372] }, cord: [905, 92], skin: [140, 408], mus: { to: [752, 510], at: [668, 428], o: { dy: -16 } } },
    narrow: { A: { k: .62, x: -24, y: 262 }, S: { k: 1, x: -372, y: 10 }, s1: [[306, 440], [262, 250]], m1: [[376, 350], [436, 460]], brain: [420, 24],
      lab: { sens: { at: [124, 236], p: .7, dy: -16 }, inter: { at: [500, 330], dy: 16 }, motor: { at: [452, 404], p: .5, align: 'left', dx: 8 } }, let: { sens: [128, 226], inter: [530, 336], motor: [500, 410] }, cord: [530, 92], skin: [86, 500], mus: { to: [442, 578], at: [370, 506], o: { dy: -16 } } }
  };
  const ELBOW = [680, 549], LIFT = .27;
  const P = (T, p) => [T.x + p[0] * T.k, T.y + p[1] * T.k];
  const turn = (p, th) => { const x = p[0] - ELBOW[0], y = p[1] - ELBOW[1], cs = Math.cos(th), sn = Math.sin(th); return [ELBOW[0] + x * cs - y * sn, ELBOW[1] + x * sn + y * cs]; };
  const TIP = [110, 489];                           // in the index finger's tip, over the flame
  let arcMemo = {};
  // The three neurons' paths for how far the hand has lifted (0-1)
  function arcPaths(G, lift) {
    const key = (G.narrow ? 'n' : 'w') + Math.round(lift * 200);
    if (arcMemo[key]) return arcMemo[key];
    if (Object.keys(arcMemo).length > 420) arcMemo = {};
    const g = ARC[G.narrow ? 'narrow' : 'wide'], th = LIFT * lift, arm = p => P(g.A, turn(p, th)), S = p => P(g.S, p);
    return arcMemo[key] = {
      sens: smooth([arm(TIP), arm([160, 480]), arm([226, 472]), arm([320, 494]), arm([420, 508]), arm([500, 486])].concat(g.s1, [S([676, 124]), S([724, 134])])),
      inter: smooth([S([752, 156]), S([776, 184]), S([764, 210])]),
      motor: smooth([S([738, 246])].concat(g.m1, [P(g.A, [806, 490])])),
      up: smooth([S([742, 126]), S([772, 112]), S([788, 86]), S([790, 46])])
    };
  }
  SY.drawArc = function (c, K, st) {
    const L = K.L, G = K.G, g = ARC[G.narrow ? 'narrow' : 'wide'], a = st.a == null ? 1 : st.a, lift = st.lift || 0, th = LIFT * lift, flex = st.flex || 0;
    const w = arcPaths(G, lift), dim = st.dim || {}, line = L.id === 'ink' ? 4.5 : 3.5;
    c.save(); c.globalAlpha *= a;
    // The candle
    const A = g.A;
    c.save(); c.translate(A.x, A.y); c.scale(A.k, A.k); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.translate(18, 0);
    c.fillStyle = css(L.body2); c.strokeStyle = css(L.cell); c.lineWidth = line; c.beginPath(); c.rect(62, 560, 44, 90); c.fill(); c.stroke();
    K.seg(c, [[84, 560], [84, 546]], L.cell, 4);
    const flame = (s, col) => { c.beginPath(); c.moveTo(84, 552); c.bezierCurveTo(84 - 26 * s, 540, 84 - 14 * s, 524, 84, lerp(552, 502, s)); c.bezierCurveTo(84 + 14 * s, 524, 84 + 26 * s, 540, 84, 552); c.fillStyle = css(col); c.fill(); };
    flame(1, L.id === 'ink' ? L.signal : L.posOut); flame(.55, L.gold); c.restore();
    // The arm: the upper arm comes down from the shoulder (in a sleeve) to the elbow; the forearm and
    // hand turn at the elbow. Outlines first, then the fills, so the two parts join without a line.
    const both = function (fn) { fn(); c.strokeStyle = css(L.cell); c.lineWidth = line * 2; c.stroke(); }, full = function (fn) { fn(); c.fillStyle = css(L.body); c.fill(); };
    const fore = function (fn) { c.save(); c.translate(ELBOW[0], ELBOW[1]); c.rotate(th); c.translate(-ELBOW[0], -ELBOW[1]); fn(); c.restore(); };
    const upper = function () {
      const b = 10 * flex;
      c.beginPath(); c.moveTo(690, 503); c.bezierCurveTo(740, 492, 780, 456 - b, 846, 448 - b); c.bezierCurveTo(910, 438, 980, 410, 1060, 386);
      c.lineTo(1060, 492); c.bezierCurveTo(940, 530, 800, 595, 680, 595); c.closePath();
    };
    const elbow = function () { c.beginPath(); c.arc(ELBOW[0], ELBOW[1], 46, 0, TAU); };
    // The forearm and the back of the hand are one shape, with the index finger pointing at the flame
    const lower = function () {
      c.beginPath(); c.moveTo(694, 505);
      c.bezierCurveTo(650, 482, 600, 480, 540, 479); c.bezierCurveTo(470, 478, 400, 474, 345, 470);       // the forearm, down to the wrist
      c.bezierCurveTo(306, 466, 268, 448, 232, 457); c.lineTo(107, 478);                                  // the back of the hand, over the knuckle, along the finger
      c.bezierCurveTo(92, 481, 93, 503, 110, 500); c.lineTo(206, 485);                                    // its tip, and back under it
      c.bezierCurveTo(196, 504, 202, 540, 224, 556); c.bezierCurveTo(244, 568, 276, 564, 296, 553);       // the curled fingers and the palm
      c.bezierCurveTo(312, 543, 326, 531, 348, 530); c.bezierCurveTo(420, 540, 520, 582, 600, 592); c.bezierCurveTo(630, 595, 655, 595, 680, 595); c.closePath();
    };
    both(upper); both(elbow); fore(function () { both(lower); });
    full(upper); full(elbow);
    fore(function () {
      full(lower);
      // The other three fingers curled into the palm, then the thumb across them
      [[[264, 543], [222, 545], 19], [[272, 524], [212, 526], 20], [[272, 504], [208, 505], 21], [[308, 508], [270, 496], [232, 497], 21]].forEach(function (f) {
        const p = f.slice(0, -1), d = f[f.length - 1];
        K.seg(c, p, L.cell, d + line * 1.5); K.seg(c, p, L.body, d);
      });
      c.fillStyle = css(L.body); c.beginPath(); c.ellipse(312, 508, 24, 15, .35, 0, TAU); c.fill();       // the thumb's base runs into the wrist
    });
    // The muscle that lifts the hand: it shortens and thickens as it contracts
    c.save(); c.translate(812, 504 - 4 * flex); c.rotate(-.24); const ml = lerp(88, 72, flex), mh = lerp(25, 35, flex);
    c.beginPath(); c.ellipse(0, 0, ml, mh, 0, 0, TAU); c.fillStyle = css(L.muscle); c.fill(); c.strokeStyle = css(L.cell); c.lineWidth = 3; c.stroke();
    c.strokeStyle = css(L.wall, .4); c.lineWidth = 2; c.beginPath(); [-.45, 0, .45].forEach(function (f) { c.moveTo(-ml * .82, f * mh * .5); c.quadraticCurveTo(0, f * mh * 1.8, ml * .82, f * mh * .5); }); c.stroke(); c.restore();
    // The sleeve
    c.beginPath(); c.moveTo(914, 420); c.lineTo(1060, 372); c.lineTo(1060, 508); c.lineTo(940, 556); c.quadraticCurveTo(940, 484, 914, 420); c.closePath();
    c.fillStyle = css(L.body2); c.fill(); c.strokeStyle = css(L.cell); c.lineWidth = line; c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(930, 416); c.quadraticCurveTo(956, 480, 956, 549); c.stroke();
    c.restore();
    // The spinal cord, cut across
    c.save(); c.translate(g.S.x, g.S.y); c.scale(g.S.k, g.S.k);
    c.beginPath(); c.ellipse(790, 192, 122, 96, 0, 0, TAU); c.fillStyle = css(L.body); c.fill(); c.strokeStyle = css(L.cell); c.lineWidth = line; c.stroke();
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = css(L.body2);
    [[34, [[750, 140], [762, 192], [748, 240]]], [34, [[830, 140], [818, 192], [832, 240]]], [26, [[762, 192], [818, 192]]]].forEach(function (q) { c.lineWidth = q[0]; N.trace(c, q[1]); c.stroke(); });
    c.restore();
    // The neurons
    const S = p => P(g.S, p), k = G.narrow ? .9 : 1;
    const neuron = function (id, path, body, fork, thin) {       // thin: how much of its start is drawn thinner, growing to full width
      const d = dim[id] || 0, col = mix(L.cell, L.fade, d), n = 16;
      if (thin) for (let i = 0; i < n; i++) K.seg(c, sub(path, thin * i / n, thin * (i + 1) / n + 1), col, lerp(3.6, 8, ease(clamp((i / n - .45) / .5))) * k);
      K.seg(c, thin ? sub(path, thin, path.len) : path.pts, col, 8 * k);
      const e = path.pts[path.pts.length - 1], b = at(path, path.len - 14), an = Math.atan2(e[1] - b[1], e[0] - b[0]);
      [-.8, 0, .8].forEach(function (f) { const q = [e[0] + Math.cos(an + f) * fork, e[1] + Math.sin(an + f) * fork]; K.seg(c, [b, q], col, 4.5 * k); K.dot(c, q[0], q[1], 4.8 * k, col); });
      if (body) { if (body.stalk) K.seg(c, [body.stalk, body.at], col, 6 * k); K.dot(c, body.at[0], body.at[1], body.r, col); K.dot(c, body.at[0], body.at[1], body.r * .36, mix(L.nuc, L.fade, d)); }
    };
    const st0 = at(w.sens, w.sens.len * .86);
    neuron('sens', w.sens, { at: [st0[0] - 4, st0[1] - 30], stalk: st0, r: 15 }, 11, 320 * A.k);
    neuron('motor', w.motor, { at: S([738, 246]), r: 14 }, 16);
    neuron('inter', w.inter, { at: S([775, 184]), r: 11 }, 8);
    const i0 = w.inter.pts[0]; [-.5, .5, 1.5].forEach(function (f) { K.seg(c, [i0, [i0[0] - 8 * Math.cos(f), i0[1] - 8 * Math.sin(f)]], mix(L.cell, L.fade, dim.inter || 0), 3.5 * k); });
    const t0 = w.sens.pts[0]; [-.9, 0, .9].forEach(function (f) { const t = f + th; K.seg(c, [t0, [t0[0] - 8 * A.k * Math.cos(t), t0[1] - 8 * A.k * Math.sin(t)]], mix(L.cell, L.fade, dim.sens || 0), 3 * k); });
    // Messages: s runs from 0 to 1 along each neuron
    const msg = function (path, s, len) { if (s > 0 && s < 1.3) { const x = s * (path.len + len * .4); K.glow(c, sub(path, x - len, x), L.signal, 10 * k); } };
    msg(w.sens, st.mS || 0, 90); msg(w.inter, st.mI || 0, 46); msg(w.motor, st.mM || 0, 80);
    // The way up to the brain, from where the sensory neuron ends
    if (st.upLine > 0) K.seg(c, sub(w.up, 0, w.up.len * st.upLine), L.text, 4, { dash: [3, 9] });
    if (st.up > 0 && st.up < 1) { const x = st.up * (w.up.len + 26); K.glow(c, sub(w.up, x - 26, x), L.signal, 9); }
    // Names
    const lab = st.lab || {}, mid = { sens: at(w.sens, w.sens.len * (g.lab.sens.p)), inter: S([780, 193]), motor: at(w.motor, w.motor.len * g.lab.motor.p) }, NAMES = { sens: 'Sensory neuron', inter: 'Interneuron', motor: 'Motor neuron' };
    ['sens', 'inter', 'motor'].forEach(function (id) {
      const o = g.lab[id], u = lab[id] || 0, z = (st.letters || {})[id] || 0;
      if (u > 0) K.named(c, NAMES[id], o.at[0], o.at[1], mid[id][0], mid[id][1], u, { align: o.align, dx: o.dx, dy: o.dy, gap: .08 });
      if (z > 0) {
        const q = g.let[id], r = Math.max(17, K.size(21) * .8);
        c.save(); c.globalAlpha *= ease(z);
        K.seg(c, [mid[id], q], L.text, 2.5); K.dot(c, mid[id][0], mid[id][1], 4.5, L.text); K.dot(c, q[0], q[1], r + 2.5, L.text); K.dot(c, q[0], q[1], r, L.halo);
        K.text(c, { sens: 'A', inter: 'B', motor: 'C' }[id], q[0], q[1] + 1, { size: 21, halo: false, keep: false });
        const nm = (st.named || {})[id] || 0;
        if (nm > 0) K.text(c, NAMES[id], q[0], q[1] + (id === 'sens' ? -(r + 16) : r + 17), { size: 20, a: ease(nm) });
        c.restore();
      }
    });
    if (st.places !== 0) {
      const pa = st.places == null ? 1 : st.places;
      K.text(c, 'Spinal cord', g.cord[0], g.cord[1], { size: 19, color: L.muted, a: pa, align: 'left' }); K.named(c, 'Skin', g.skin[0], g.skin[1], P(A, [158, 470])[0], P(A, [158, 470])[1], 1, { color: L.muted, alpha: pa * (1 - clamp(lift * 3)), dy: -16 }); K.named(c, 'Muscle', g.mus.at[0], g.mus.at[1], g.mus.to[0], g.mus.to[1], 1, Object.assign({ color: L.muted, alpha: pa }, g.mus.o));
    }
    if (st.upName > 0) K.text(c, 'To the brain', g.brain[0], g.brain[1], { size: 19, a: ease(st.upName) });
    c.restore();
  };
})();
