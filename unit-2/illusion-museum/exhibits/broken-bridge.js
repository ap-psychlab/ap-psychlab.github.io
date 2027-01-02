/* Exhibit: the broken bridge (a puzzle), full size, out from the balcony's rail over the rotunda. Registers with
   APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). A forced-perspective path: how one works, and what happens
   when it's in line, is in paths.js; this file has its shape, its pieces, the way she walks and its words.
   Four pieces of a bridge hang beside the balcony, each at its own distance and its own size, between a stone stage at the rail and
   a round landing that stay put. The steps and the last stretch turn, the slab slides away from you and back, the stairs slide up and
   down. From one spot up in the air, a little off the rotunda's middle, they can make the picture of one bridge that runs from left
   to right: out from the rail and round to the right, five steps down, a slab, three steps up, a level stretch and the landing, 0.4 m
   lower than the deck. They never stand together, and there is nothing here to walk on: the Traveler crosses in the picture.
   - Where the pieces hang (SCALE in PIECES): clear of one another, of the columns, the deck and the wall wherever they're moved, higher
     than a head over the floor, and out of the light shafts, which are drawn over what is behind them and would tell a near piece from
     a far one. The eye and the way to its side are out of them too.
   - It is over the rotunda's floor though it belongs to the balcony, so it's drawn with the rotunda (drawnWith).
   - The balustrade (rooms/balcony.js, its rail) slides open while she's out there and shuts when she's back.
   Where to change what: the shape, STEP and solids(); how the pieces hang and start, PIECES; the way she walks, WALK; the
   spot and the side, EYE, LOOK and ASIDE; colours, --art-path-* (style.css). After any but the last, look at the picture in line: one
   bridge, with nothing at the joints. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.paths || !M.getRoom('balcony') || !M.getRoom('balcony').rail) return;
  var RAIL = M.getRoom('balcony').rail, DECK = M.getRoom('balcony').floor, D2R = Math.PI / 180;
  var B = RAIL.middle * D2R, OUT = [Math.sin(B), -Math.cos(B)];           // from the rotunda's middle toward the rail
  function polar(r, y) { return [OUT[0] * r, y, OUT[1] * r]; }
  // the path's own coordinates (paths.js): u ahead from the deck's edge, v to the right as you face the rotunda, y up. The bridge runs along −v
  var FRAME = { at: [OUT[0] * RAIL.r, OUT[1] * RAIL.r], bearing: (RAIL.middle + 180) % 360 }, F = M.frame(FRAME.bearing);
  function world(p) { var q = F.at(p[0], p[1]); return [FRAME.at[0] + q[0], p[2], FRAME.at[1] + q[1]]; }

  var EYE = [10, -4, DECK + 4.4], LOOK = [2.4, -3.8, DECK - 0.45], ASIDE = { turn: -55, up: 1.6, down: 0.65, pan: 4, fov: 62 };
  var SIZE = { thick: 0.35, kerb: 0.14, high: 0.22 }, W = 0.8;            // the slabs' thickness, the kerbs' width and height; half the bridge's width
  var MID = 2.6, NEAR = MID + W, FAR = MID - W;                           // the bridge's middle and its two sides
  var STEP = { rise: 0.2, down: 0.28, up: 0.3 };
  var V = { steps: -1, slab: -2.4, stairs: -4.3, end: -5.2, landing: -6.95 };   // where each part begins
  var LOW = DECK - 5 * STEP.rise, FOOT = LOW + 3 * STEP.rise;             // the slab's height, and the last stretch's and the landing's
  var ROUND = { at: [MID, -7.9], r: 1.25 };
  // each piece: how many times its true distance it hangs from the eye, how it moves, where it starts
  var PIECES = [
    { id: 'stage', scale: 1 },
    { id: 'steps', scale: 0.62, turn: true, start: 100, tol: 4, step: 5 },
    { id: 'slab', scale: 1.25, slide: [1, 0, 0], range: [-0.3, 2.4], start: 1.7, tol: 0.1, step: 0.2 },
    { id: 'stairs', scale: 0.42, slide: [0, 0, 1], range: [-1.2, 0.3], start: -1, tol: 0.06, step: 0.1 },
    { id: 'end', scale: 0.75, turn: true, start: 150, tol: 4, step: 5 },
    { id: 'landing', scale: 1 }
  ];

  function solids() {
    var out = [], T = SIZE.thick, K = SIZE.kerb, H = SIZE.high, L = 0.06, LH = 0.012, i, y, a;
    function add(ins, lo, hi, tone) { out.push({ in: ins, lo: lo, hi: hi, tone: tone || 'stone' }); }
    // a stretch along the bridge from v0 to v1 at height y, with its kerbs and the line down its middle
    function run(ins, v0, v1, y) {
      add(ins, [FAR, v0, y - T], [NEAR, v1, y]);
      add(ins, [FAR, v0, y], [FAR + K, v1, y + H], 'kerb'); add(ins, [NEAR - K, v0, y], [NEAR, v1, y + H], 'kerb');
      add(ins, [MID - L, v0, y], [MID + L, v1, y + LH], 'line');
    }
    function edge(ins, v, y) { add(ins, [FAR + K, v, y], [NEAR - K, v + 0.05, y + 0.006], 'edge'); }   // a step's edge, at its lower side
    // the stage: out from the rail, then open on the side the bridge leaves by
    var S = ['stage'];
    add(S, [0.08, -W, DECK - T], [NEAR, W, DECK]);
    add(S, [0.08, W - K, DECK], [NEAR, W, DECK + H], 'kerb'); add(S, [NEAR - K, -W, DECK], [NEAR, W - K, DECK + H], 'kerb'); add(S, [0.08, -W, DECK], [FAR + K, -W + K, DECK + H], 'kerb');
    add(S, [0.08, -L, DECK], [MID + L, L, DECK + LH], 'line'); add(S, [MID - L, -W, DECK], [MID + L, -L, DECK + LH], 'line');
    run(['stage', 'steps'], V.steps, -W, DECK); edge(['steps'], V.steps, DECK);
    for (i = 0; i < 5; i++) { a = V.steps - i * STEP.down; y = DECK - (i + 1) * STEP.rise; run(i === 4 ? ['steps', 'slab'] : ['steps'], a - STEP.down, a, y); if (i < 4) edge(['steps'], a - STEP.down, y); }
    run(['steps', 'slab', 'stairs'], V.stairs, V.slab, LOW);
    for (i = 0; i < 3; i++) { a = V.stairs - i * STEP.up; y = LOW + (i + 1) * STEP.rise; run(['stairs'], a - STEP.up, a, y); add(['stairs'], [FAR + K, a - 0.05, y], [NEAR - K, a, y + 0.006], 'edge'); }
    run(['stairs', 'end', 'landing'], V.landing, V.end, FOOT);
    // the landing: a round slab, a kerb round it but where the bridge comes in, and the line running on into a ring
    var N = 24, ring = [];
    function at(r, i) { var b = (i - 0.5) / N * 2 * Math.PI; return [ROUND.at[0] + r * Math.sin(b), ROUND.at[1] + r * Math.cos(b)]; }   // from the way in, all the way round
    for (i = 0; i < N; i++) {
      ring.push(at(ROUND.r, i));
      if (i > 2 && i < N - 2) out.push({ in: ['landing'], ring: [at(ROUND.r - K, i), at(ROUND.r, i), at(ROUND.r, i + 1), at(ROUND.r - K, i + 1)], y: [FOOT, FOOT + H], tone: 'kerb' });
      out.push({ in: ['landing'], ring: [at(0.7, i), at(0.82, i), at(0.82, i + 1), at(0.7, i + 1)], y: [FOOT, FOOT + LH], tone: 'line' });
    }
    out.push({ in: ['end', 'landing'], ring: ring, y: [FOOT - T, FOOT], tone: 'stone' });
    add(['landing'], [MID - L, ROUND.at[1] + 0.8, FOOT], [MID + L, V.landing, FOOT + LH], 'line');
    return out;
  }
  var JOINTS = [['stage', 'steps', -0.9, DECK], ['steps', 'slab', -2.6, LOW], ['slab', 'stairs', -4.1, LOW], ['stairs', 'end', -5.6, FOOT], ['end', 'landing', -6.8, FOOT]]
    .map(function (j) { return { between: [j[0], j[1]], line: [[FAR, j[2], j[3]], [NEAR, j[2], j[3]]], beyond: [MID, -9, j[3]] }; });
  // from the ring over the deck and the stage, round to the right, down, along, up and to the landing's middle
  var RING = -1.05, WALK = [[RING, 0, DECK], [MID - 0.7, 0, DECK], [MID - 0.2, -0.2, DECK], [MID, -0.7, DECK], [MID, V.steps + 0.05, DECK], [MID, V.slab + 0.05, LOW], [MID, V.stairs + 0.2, LOW], [MID, V.end + 0.25, FOOT], [MID, ROUND.at[1], FOOT]];

  M.exhibit({
    id: 'broken-bridge',
    title: 'Broken bridge',
    fox: 'A bridge used to run from this rail to that round landing. Its pieces are still hanging in the air.',
    room: 'balcony',
    drawnWith: 'hub',
    kind: 'full',
    indoors: true,
    puzzle: true,
    glide: 1.6,
    ring: { at: polar(RAIL.r - RING, DECK), facing: FRAME.bearing },
    shard: { at: world([ROUND.at[0], ROUND.at[1], FOOT]), given: true },
    terms: ['linear-perspective', 'relative-size', 'interposition', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.A.1'],
    card: {
      start: { text: 'Move the four loose pieces until you see one unbroken bridge.', keys: 'Drag a piece. With the keyboard, Tab picks one and the left and right arrow keys move it.', touch: 'Drag a piece.' },
      why: 'There’s no bridge, only six pieces hung far apart, some more than twice the size of others. From this one spot their edges line up, and edges that line up nearly always belong to one thing. So you saw one bridge. That’s **top-down processing**.',
      more: 'A small thing nearby and a big thing far away can make exactly the same picture, so **relative size** alone can’t tell you which it is. The other cues agreed. The bridge’s sides drew together (**linear perspective**), and no piece covered another to show which was nearer (**interposition**).',
      then: { title: 'Step aside', text: 'Press Walk across, then move Step aside while she walks. The joints open and she starts to jump.' },
      tip: 'Make one bridge out of the pieces'
    },
    views: [
      { id: 'see', label: 'See it', eye: world(EYE), look: world(LOOK), fov: 51, hfov: 70 },
      { id: 'above', label: 'From above', eye: world([7.6, -4.4, DECK + 14]), look: world([6, -4.3, DECK]), fov: 56, hfov: 56, half: true },
      { id: 'both', label: 'Side by side', split: ['see', 'above'], later: true }
    ],

    build: function (ctx) {
      return M.paths.create(ctx, {
        frame: FRAME, eye: EYE, aside: ASIDE, pieces: PIECES, joints: JOINTS, solids: solids(), walk: WALK,
        along: function (u, v) { return Math.max(0, u) + Math.max(0, -v); },
        way: function (open) { RAIL.slide(open); },
        plan: ['both'],
        words: {
          mix: 'Mix them up', line: 'Line them up',
          crossing: 'She walks across and takes the moon shard.', again: 'She walks across.', aside: 'Now from the side.', back: 'The same walk, back again.',
          done: 'The pieces never came together. You have the moon shard.'
        }
      });
    }
  });
})();
