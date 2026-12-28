/* Exhibit: the broken bridge (a puzzle), full size, out from the balcony's rail over the rotunda. Registers with
   APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). A forced-perspective path: how one works is in
   paths.js; this file has its shape, its pieces and its words.
   Four pieces of a bridge hang past the rail, each at its own distance and its own size, between a stone stage at the rail and
   a round landing that stay put. The steps slide sideways, the slab slides away from you and back (so it shrinks and grows), the
   corner and the stairs turn. Lined up from the rail they make one bridge; the pieces then come together, the rail opens
   (rooms/balcony.js, its rail) and you can walk down to the landing, where the moon shard is.
   - The bridge leaves the rail at the middle of its opening, square to it: 1 m of stage, five steps down, a slab, a corner to
     the left, three steps down and the landing, 1.6 m lower than the deck. Low kerbs run along it, with unseen walls on them.
   - The eye is over the rail (EYE): from over the ring, a step back, the rail would stand in front of the near pieces.
   - Where the pieces hang (SCALE): clear of one another wherever they're moved, high enough to walk under, and out of
     the light shafts, which are drawn over what is behind them and would tell a near piece from a far one. The slab covers a corner
     of the stairs, so it has the smaller scale.
   - The corner is square, so a quarter turn off it has the right outline and the wrong kerbs.
   - It is over the rotunda's floor though it belongs to the balcony, so it's drawn with the rotunda (drawnWith).
   Where to change what: the shape, STEP, SIZE and solids(); how the pieces hang and start, PIECES; colours, --art-path-* (style.css).
   After either of the first two, look at the picture whole and apart: it must be the same to the pixel. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.paths || !M.getRoom('balcony') || !M.getRoom('balcony').rail) return;
  var RAIL = M.getRoom('balcony').rail, DECK = M.getRoom('balcony').floor, D2R = Math.PI / 180;
  var B = RAIL.middle * D2R, OUT = [Math.sin(B), -Math.cos(B)];           // from the rotunda's middle toward the rail
  function polar(r, y) { return [OUT[0] * r, y, OUT[1] * r]; }
  // the path's own coordinates (paths.js): u ahead from the deck's edge, v to the right, y up
  var FRAME = { at: [OUT[0] * RAIL.r, OUT[1] * RAIL.r], bearing: (RAIL.middle + 180) % 360 }, F = M.frame(FRAME.bearing);
  function world(u, v, y) { var p = F.at(u, v); return [FRAME.at[0] + p[0], y, FRAME.at[1] + p[1]]; }

  var EYE = [-0.1, 0, DECK + 1.6];
  var SIZE = { half: 0.8, thick: 0.35, kerb: 0.14, high: 0.22 }, W = SIZE.half;   // half the bridge's width, the slabs' thickness, the kerbs' width and height
  var STEP = { rise: 0.2, run: 0.28 }, U = { stage: 0.08, steps: 1, first: 1.2, slab: 2.6, corner: 4.1, end: 5.7 };   // where each piece begins along u
  var LOW = DECK - 5 * STEP.rise, FOOT = LOW - 3 * STEP.rise;             // the slab's and the corner's height, and the landing's
  var V = { stairs: -W, first: -1.1, foot: -2, landing: -2.5 };           // and along v, to the left
  var ROUND = { at: [(U.corner + U.end) / 2, -3.6], r: 1.3 };
  // each piece: how many times its true distance it hangs from the eye, how it moves, where it starts
  var PIECES = [
    { id: 'stage', scale: 1 },
    { id: 'steps', scale: 1.7, slide: [0, 1, 0], range: [-0.15, 1.6], start: 1, tol: 0.12, step: 0.2 },
    { id: 'slab', scale: 0.5, slide: [1, 0, 0], range: [-0.3, 2], start: 1.5, tol: 0.07, step: 0.1 },
    { id: 'corner', scale: 0.66, turn: true, start: 110, tol: 4, step: 5 },
    { id: 'stairs', scale: 0.83, turn: true, start: -130, tol: 4, step: 5 },
    { id: 'landing', scale: 1 }
  ];
  var treads = [], stairs = [];   // the steps down: [from, to, height], along u and along v
  for (var i = 0; i < 5; i++) treads.push([U.first + i * STEP.run, U.first + (i + 1) * STEP.run, DECK - (i + 1) * STEP.rise]);
  for (i = 0; i < 3; i++) stairs.push([V.first - (i + 1) * 0.3, V.first - i * 0.3, LOW - (i + 1) * STEP.rise]);

  function solids() {
    var out = [], T = SIZE.thick, K = SIZE.kerb, H = SIZE.high, L = 0.06, LH = 0.012;
    function add(ins, lo, hi, tone) { out.push({ in: ins, lo: lo, hi: hi, tone: tone || 'stone' }); }
    // a stretch straight ahead from u0 to u1 at height y, with its kerbs and the line down its middle
    function ahead(ins, u0, u1, y, left) {
      add(ins, [u0, -W, y - T], [u1, W, y]);
      add(ins, [u0, W - K, y], [u1, W, y + H], 'kerb');
      if (left !== false) add(ins, [u0, -W, y], [u1, -W + K, y + H], 'kerb');
      add(ins, [u0, -L, y], [u1, L, y + LH], 'line');
    }
    function edgeU(ins, u, y) { add(ins, [u - 0.05, -W + K, y], [u, W - K, y + 0.006], 'edge'); }
    function across(ins, v0, v1, y) {   // and one to the left, from v1 to v0
      var c = ROUND.at[0];
      add(ins, [U.corner, v0, y - T], [U.end, v1, y]);
      [[U.corner, U.corner + K], [U.end - K, U.end]].forEach(function (k) { add(ins, [k[0], v0, y], [k[1], v1, y + H], 'kerb'); });
      add(ins, [c - L, v0, y], [c + L, v1, y + LH], 'line');
    }
    function edgeV(ins, v, y) { add(ins, [U.corner + K, v, y], [U.end - K, v + 0.05, y + 0.006], 'edge'); }
    ahead(['stage', 'steps'], U.stage, U.first, DECK); edgeU(['steps'], U.first, DECK);
    treads.forEach(function (t, i) { ahead(i === 4 ? ['steps', 'slab'] : ['steps'], t[0], t[1], t[2]); if (i < 4) edgeU(['steps'], t[1], t[2]); });
    ahead(['steps', 'slab', 'corner'], U.slab, U.corner, LOW);
    // the corner: open to the left
    var c = ['slab', 'corner', 'stairs'], m = ROUND.at[0];
    add(c, [U.corner, -W, LOW - T], [U.end, W, LOW]);
    add(['slab', 'corner'], [U.corner, W - K, LOW], [U.end, W, LOW + H], 'kerb');
    add(['corner', 'stairs'], [U.end - K, -W, LOW], [U.end, W - K, LOW + H], 'kerb');
    add(['slab', 'corner'], [U.corner, -L, LOW], [m + L, L, LOW + LH], 'line'); add(['corner', 'stairs'], [m - L, -W, LOW], [m + L, -L, LOW + LH], 'line');
    across(['corner', 'stairs'], V.first, V.stairs, LOW); edgeV(['stairs'], V.first, LOW);
    stairs.forEach(function (t, i) { across(['stairs'], t[0], t[1], t[2]); if (i < 2) edgeV(['stairs'], t[0], t[2]); });
    across(['stairs', 'landing'], V.landing - 0.12, V.foot, FOOT);
    // the landing: a round slab, a kerb round it but where the stairs come in, and the line running on into a ring
    var N = 24, ring = [], both = ['stairs', 'landing'];
    function at(r, i) { var a = (i - 0.5) / N * 2 * Math.PI; return [ROUND.at[0] + r * Math.sin(a), ROUND.at[1] + r * Math.cos(a)]; }   // from the way in, all the way round
    for (var i = 0; i < N; i++) {
      ring.push(at(ROUND.r, i));
      if (i > 2 && i < N - 2) out.push({ in: ['landing'], ring: [at(ROUND.r - K, i), at(ROUND.r, i), at(ROUND.r, i + 1), at(ROUND.r - K, i + 1)], y: [FOOT, FOOT + H], tone: 'kerb' });
      out.push({ in: ['landing'], ring: [at(0.74, i), at(0.86, i), at(0.86, i + 1), at(0.74, i + 1)], y: [FOOT, FOOT + LH], tone: 'line' });
    }
    out.push({ in: both, ring: ring, y: [FOOT - T, FOOT], tone: 'stone' });
    add(['landing'], [m - L, ROUND.at[1] + 0.86, FOOT], [m + L, V.landing - 0.12, FOOT + LH], 'line');
    return out;
  }
  function joint(a, b, p, q, y, beyond) { return { between: [a, b], line: [[p[0], p[1], y], [q[0], q[1], y]], beyond: beyond }; }
  var JOINTS = [
    joint('stage', 'steps', [U.steps, -W], [U.steps, W], DECK, [3, 0, LOW]),
    joint('steps', 'slab', [U.slab, -W], [U.slab, W], LOW, [5, 0, LOW]),
    joint('slab', 'corner', [U.corner, -W], [U.corner, W], LOW, [6, 0, LOW]),
    joint('corner', 'stairs', [U.corner, -W], [U.end, -W], LOW, [5, -4, LOW]),
    joint('stairs', 'landing', [U.corner, V.landing], [U.end, V.landing], FOOT, [5, -5, FOOT])
  ];
  function floors() {
    var T = SIZE.thick, out = [{ lo: [-0.2, -W, DECK - T], hi: [U.first, W, DECK] }];
    treads.forEach(function (t) { out.push({ lo: [t[0], -W, t[2] - T], hi: [t[1], W, t[2]] }); });
    out.push({ lo: [U.slab, -W, LOW - T], hi: [U.end, W, LOW] }, { lo: [U.corner, V.first, LOW - T], hi: [U.end, -W, LOW] });
    stairs.forEach(function (t) { out.push({ lo: [U.corner, t[0], t[2] - T], hi: [U.end, t[1], t[2]] }); });
    out.push({ lo: [U.corner, V.landing - 0.12, FOOT - T], hi: [U.end, V.foot, FOOT] }, { at: ROUND.at, r: ROUND.r, y: [FOOT - T, FOOT] });
    return out;
  }
  function walls() {   // each with the path on its left
    var w = W - SIZE.kerb, e = U.end - SIZE.kerb, c = U.corner + SIZE.kerb, out = [], a;
    function both(u0, u1, y) { out.push([[u0, w], [u1, w], y], [[u1, -w], [u0, -w], y]); }
    both(-0.15, U.first, DECK);
    treads.forEach(function (t) { both(t[0], t[1], t[2]); });
    out.push([[U.slab, w], [e, w], LOW], [[c, -w], [U.slab, -w], LOW], [[e, w], [e, V.first], LOW], [[c, V.first], [c, -w], LOW]);
    stairs.concat([[V.landing, V.foot, FOOT]]).forEach(function (t) { out.push([[e, t[1]], [e, t[0]], t[2]], [[c, t[0]], [c, t[1]], t[2]]); });
    var r = ROUND.r - SIZE.kerb, N = 16;   // round the landing, from one side of the way in to the other
    function at(i) { a = (34 + (326 - 34) * i / N) * D2R; return [ROUND.at[0] + r * Math.sin(a), ROUND.at[1] + r * Math.cos(a)]; }
    for (var i = 0; i < N; i++) out.push([at(i), at(i + 1), FOOT]);
    return out;
  }

  M.exhibit({
    id: 'broken-bridge',
    title: 'Broken bridge',
    fox: 'A bridge used to run from this rail down to that round landing. Its pieces are still hanging in the air.',
    room: 'balcony',
    drawnWith: 'hub',
    kind: 'full',
    indoors: true,
    puzzle: true,
    ring: { at: polar(RAIL.r + 1.05, DECK), facing: FRAME.bearing },
    shard: { at: world(ROUND.at[0], ROUND.at[1], FOOT) },
    terms: ['linear-perspective', 'relative-size', 'interposition', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.A.1'],
    hint: {
      keys: 'Two pieces slide and two turn.',
      touch: 'Two pieces slide and two turn.'
    },
    placard: {
      goal: 'Move the four loose pieces until, from here, you see one unbroken bridge running from the rail to the round landing. Two of them slide and two of them turn.',
      goalOnly: true,
      saw: 'One bridge, from the rail to the landing. When you lined it up, there wasn’t one: its four pieces hung at four different distances. The slab was half its proper size and close to you. The steps beside it were more than half as big again as they should be, and much farther away.',
      why: 'The picture in your eye is flat. A small thing near you and a big thing far away can make exactly the same picture, so size alone can’t tell you which it is. That is the trouble with relative size as a depth cue: it only works if you know how big things really are. You took all the pieces to be parts of one bridge, so you saw them at the sizes and distances one bridge would have.\n\nThe other cues agreed. The bridge’s sides drew together as they ran away from you (linear perspective). Nothing gave the joints away either: when one thing covers part of another, you know which is nearer (interposition), but these pieces only touched, edge to edge.\n\nEdges that line up nearly always belong to one thing, and you know what a bridge looks like. Your brain went with that (top-down processing). In this museum, that was enough: the pieces slid along your lines of sight until the bridge was really there.',
      tryThis: 'Press Pull it apart in See it. The pieces go back to their own distances, and nothing changes in your view. Now do the same From the side.\n\nThen go Back and walk down the bridge.'
    },
    views: [
      { id: 'see', label: 'See it', eye: world(EYE[0], EYE[1], EYE[2]), look: world(3.3, -0.75, LOW - 0.3), fov: 58, hfov: 78 },
      { id: 'side', label: 'From the side', eye: world(3.2, 12.5, DECK + 2.2), look: world(3, -1, DECK - 1.15), fov: 35, hfov: 46, alone: true },
      { id: 'both', label: 'Side by side', split: ['see', 'side'] }
    ],

    build: function (ctx) {
      return M.paths.create(ctx, {
        frame: FRAME, eye: EYE, pieces: PIECES, joints: JOINTS, solids: solids(), floors: floors(), walls: walls(),
        along: function (u, v) { return Math.max(0, u) + Math.max(0, -v); },
        figure: [-0.4, 0, DECK], plan: ['side', 'both'],
        whole: function (built) { RAIL.open(built); },
        words: { apart: 'Pull it apart', together: 'Bring it together', mix: 'Mix them up', line: 'Line them up', whole: 'One bridge. You can walk it.', spread: 'Four pieces, at four distances.' }
      });
    }
  });
})();
