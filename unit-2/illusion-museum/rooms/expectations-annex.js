/* Room: Expectations' annex (east, beyond the Expectations wing): the wall-walking room. Registers with
   APPSYCH_MUSEUM (format: registry.js). Built with the annex kit (kit.js, THE ANNEX KIT) and, like its
   parent, upside down (ROOM inverted: its floor is 4 m up and "down" points up the world; mirrored, so
   your left is world south). Expectations' sealed doorway opens onto the doorway's passage, a plain
   vestibule one bay long (the warp point stands in it, so the camera behind you is inside too), then an
   open hall whose four long faces are all floors (the kit's hall with floors: true: the side walls and
   the ceiling paved like the floor), square across, 12 × 12 m, and three 12 m sections long, then the
   apse and a sealed doorway of its own, 128.3 m from the centre. The hall lies along the annex's own strip; the strip beyond
   its doorway stays clear. Nothing else stands this far east.

   THE HALL (the puzzle is exhibits/wall-walking-room.js; this file is the architecture, "down", the
   layout and the middle that turns)
   - LAYOUT is the whole puzzle as one table: which staircases each section has, which faces of the
     middle a cross wall closes, where the moon plates are and how the middle stands at first. This file builds from it, and
     the solver beside it reads it (links(), search(), solve(), prove(): what can be walked to from where, the shortest way,
     and the proof that nothing can get you stuck). PLACE holds the places in metres (where along the hall and across a face
     each piece is). Changing the puzzle is an edit to these two.
   - Sections: near (0 to 12 m from the inside of the near wall), middle (12 to 24) and far (24 to 36).
     The near and far ones never move. The MIDDLE TURNS: a lever turns everything on its four faces a
     quarter turn about the hall's length (clockwise seen from the way in: ceiling to right wall to
     floor to left wall), always the same way, so four pulls bring it back. What turns is one mesh
     (mid): a square tube TUBE thick, each of its four faces in its own colour (the twisting hall's
     four, so how it stands reads at a glance: A sand, B rose, C blue-gray, D green), with its
     staircase and its cross walls, all coloured by vertex. The kit builds no hall there (hall.gap):
     the tube turns in a round HOUSING, a stone drum round the hall's length with a wall at each end
     pierced by the hall, wide enough for the tube's corners to swing clear. At rest the tube's
     faces are flush with the fixed sections' paving and nothing of the housing shows; part way
     round, the tube's mouth stands at an angle to the hall's and the housing shows through the four
     corners. (A 12 m square turned 45° is 17 m from corner to corner.) Square across, the tube is the same whichever way it
     stands, so what you walk on in the middle (four shapes, always on) and "down" never change.
   - Getting about: a staircase crosses a corner between two faces (below), a cross wall closes a face
     half way along the middle from corner to corner, and a face of the middle with no wall is an
     open lane. Nothing is one-way and a lit plate stays lit, so no move can't be undone.
   - Levers: one on every face of both fixed sections, beside the middle's mouth (eight; none in the
     middle, so it never turns with you in it). E there (ctx.lever) turns the middle: TURN seconds,
     during which you stand still (ctx.hold; a short fade under reduced motion). Each lever's arm is
     an instance of one mesh; the one pulled swings over and back.
   - Collision: the tube's four faces are fixed shapes; the middle's staircase and walls have their
     shapes made four times, once for each way it can stand, and only the current set is on
     (collision.js, off). They change over when a turn ends.
   - A staircase is a 45° flight of STEP-high steps across a corner (S across and S up) between two
     parapets. A step's tread for one face is a riser for the other, so the same flight is a staircase from both floors it
     joins. It is a slab, open underneath (you can walk under one along either of its faces, as under a bridge). You walk it
     on a ramp through the middle of its steps (the steps are for the eye): a box tilted 45°, as thick as the slab (down to X
     + Y = UNDER), and the parapets are boxes too. Their far corners reach a little way out through the hall's faces behind
     the corner, where nothing is. How brisk the turn feels is S: a bigger flight turns you more gently.
   - "Down" (up(), below) depends only on where you are across the hall, so the middle's turning
     changes nothing in it. On a face it is that face's. In a corner's square (SQ on a side) it turns
     with the angle between the two faces, by how far you are from each: on a flight that is a quarter
     turn spread evenly along its length, about 18° a metre, which the controller eases further
     (engine/controller.js, stepController()). So "down" never jumps where anyone can stand: on a face
     the turn is nought however near the corner, which is why you can walk up to a wall without it
     becoming the floor, and a flight is the only place both distances are more than nought. Beyond
     the square it fades to the nearest face's over FADE. The end walls are never floors (the entry
     and the apse open through them).
   - What makes each face a floor: its paving, its levers, the plates, the staircases and a blind
     doorway standing on it in each end wall (the floor's own are the way in and the apse's arch).
   - Light: no lamps and no lamp posts in the hall. The sky light alone lights it: it follows your "up", so the face you
     stand on is the brightest and the one overhead the darkest, and it turns with you on a staircase. The room asks for it
     stronger while you're in it (ROOM sky: SKY, by day and at night; what a room adds has the lamps' colour). It lights
     Expectations through the doorway too, while you're in here. The vestibule keeps the annex kit's lamp under its vault
     (VESTIBULE).
   - sunless: on the ceiling you are the right way up in the world, so the sun would be at full strength
     (script.js, step(): it fades only as "up" tilts away from the sky), and at High hairlines of sunlight show where the
     kit's pieces meet, here and in Expectations seen through the doorway. The room switches the sun off while you're in it
     (ROOM sunless).
   - Reduced motion: a ring at each end of each flight (skips) fades you to the other end facing on,
     instead of the quarter turn. The middle's flight has a pair for each way it can stand, there only
     while it stands that way (skips, on). The flights can still be walked.
   - `faces` (below) gives the exhibit and scripted checks the hall's numbers, the layout, the solver and the middle, so they
     are written once.
   Sides, frames and numbers: s is metres along the hall from the inside of its near wall, v across
   (+ your right as you walk in), y up from the floor you came in on. Faces go round the hall as seen
   from the way in: 0 the floor, 1 the right wall, 2 the ceiling, 3 the left wall; edge e is the corner
   between face e and face e + 1. A corner's own frame (corner()): X and Y are the distances from face
   e and from face e + 1, so a flight is built once and turned into place; a face's own frame (face()):
   X across it (+ toward the next face), Y up from it. The middle's own face m stands on the hall's
   face (m + turn) mod 4.
   From the Gestalt Garden it can be seen, far off beyond Expectations, when the camera is zoomed out
   and high, so it is not in the garden's unseen list and is drawn whenever the garden is in sight.
   Pitfalls: the meshes made here (the middle, the levers' arms) are left to the frustum like any
   other: with frustumCulled off they cost draw calls from the balcony's warp point, where the annex is in sight through the
   openings but out of the picture. The hall stands 3 m taller than Expectations' apse in front of it, so with every room
   drawn its near wall shows through a hairline at the edge of that apse's vault (two pixels in one of the impossible
   triangle's views). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('expectations')) return;
  var W = M.kit.WING, ID = 'expectations-annex', PARENT = 'expectations';
  var parent = M.getRoom(PARENT), FLOOR = parent.inverted, PARENT_START = parent.portals[0].at;   // the wing's floor height, and where its own entry wall begins (the twisting hall's far end)
  var F = M.frame(parent.bearing, true);
  var IN = M.kit.annexEntry({ parent: PARENT }, PARENT_START);   // Expectations' doorway: start (the outer face of its back wall), w, spring, top
  var BAYS = [{ u: IN.start + W.ENTRY, left: 'wall', right: 'wall' }];
  var SEC = 12;                                                    // a section's length; the hall is as wide and as high
  var HALL = { length: 3 * SEC + W.WALL, width: SEC, height: SEC, floors: true, gap: [SEC, 2 * SEC] };   // (gap: the middle section is this file's to build)
  var ENDS = M.kit.wingEnds({ bays: BAYS, hall: HALL }, IN.start);
  var U0 = ENDS.end + W.WALL, U1 = ENDS.hallEnd, LEN = U1 - U0, HW = HALL.width / 2, H = HALL.height;   // the hall inside: from U0 to U1 out, HW to either side, H high

  /* ---------- The puzzle as a table, and its solver (header, LAYOUT) ----------
     nearStairs, farStairs   the fixed sections' staircases, by edge: 0 = floor to right wall
     midStairs               the middle's: [edge between its own faces, half (0 the near half, 1 the far half)]
     midWalls                the middle's faces closed by a cross wall half way along
     plates                  [section (0 near, 1 far), face]
     start                   how the middle stands at first: its face m is on the hall's face (m + turn) mod 4
     pull                    one pull: -1 moves every face of the middle to the face before it */
  var LAYOUT = { nearStairs: [0], farStairs: [], midStairs: [[2, 0]], midWalls: [2, 3], plates: [[0, 1], [1, 2], [1, 3]], start: 0, pull: -1 };
  // in metres: along the hall (s), and across a face (X, + toward the next face)
  var PLACE = {
    nearStair: 6, farStair: 30, midStair: [15, 21], wall: 18,   // each flight's middle, and the cross walls
    lever: [10.5, 25.5], leverX: -3.2,                          // beside each mouth of the middle, 2.8 m from the corner with the face before
    plate: [3.6, 31.8], plateX: 2.6,                            // 3.4 m from the corner with the next face
    tally: 2.3                                                  // the three crescents by the way in, on the floor
  };
  // places: 0-3 the near section by face, 4-7 the far section by face, 8-15 the middle's own faces: 8 + 2 * m + half
  function links(L, turn) {
    var a = [], i; for (i = 0; i < 16; i++) a.push([]);
    function link(x, y) { a[x].push(y); a[y].push(x); }
    L.nearStairs.forEach(function (e) { link(e, (e + 1) % 4); });
    L.farStairs.forEach(function (e) { link(4 + e, 4 + (e + 1) % 4); });
    L.midStairs.forEach(function (s) { link(8 + 2 * s[0] + s[1], 8 + 2 * ((s[0] + 1) % 4) + s[1]); });
    for (var m = 0; m < 4; m++) if (L.midWalls.indexOf(m) < 0) link(8 + 2 * m, 9 + 2 * m);
    for (var f = 0; f < 4; f++) { var mm = (f - turn + 4) % 4; link(f, 8 + 2 * mm); link(4 + f, 9 + 2 * mm); }
    return a;
  }
  function plateBit(L, place) { var b = 0; L.plates.forEach(function (p, i) { if (p[0] * 4 + p[1] === place) b = 1 << i; }); return b; }
  function key(place, turn, lit) { return (place * 4 + turn) * 8 + lit; }
  // every state from `from`, cheapest first. by 'pulls': each quarter turn costs 1000; by 'visits': a stop at a lever does, however many pulls
  function search(L, from, by) {
    var A = [0, 1, 2, 3].map(function (t) { return links(L, t); }), N = 512, BIG = 1e9, dist = [], prev = [], how = [], done = [], i;
    for (i = 0; i < N; i++) { dist.push(BIG); prev.push(-1); how.push(''); done.push(false); }
    var s0 = key(from.place, from.turn, from.lit | plateBit(L, from.place)); dist[s0] = 0;
    for (;;) {
      var u = -1, best = BIG; for (i = 0; i < N; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0) break; done[u] = true;
      var lit = u & 7, turn = (u >> 3) & 3, place = u >> 5;
      A[turn][place].forEach(function (q) { var v = key(q, turn, lit | plateBit(L, q)); if (best + 1 < dist[v]) { dist[v] = best + 1; prev[v] = u; how[v] = 'walk'; } });
      if (place < 8) for (var n = 1; n <= (by === 'visits' ? 3 : 1); n++) {
        var w = key(place, (turn + n * L.pull + 16) % 4, lit), c = best + (by === 'visits' ? 1000 : 1000 * n);
        if (c < dist[w]) { dist[w] = c; prev[w] = u; how[w] = 'pull'; }
      }
    }
    return { dist: dist, prev: prev, how: how };
  }
  function solve(L, from, by) {
    var r = search(L, from || { place: 0, turn: L.start, lit: 0 }, by || 'pulls'), goal = -1, i, states = 0, free = 0;
    for (i = 0; i < 512; i++) if (r.dist[i] < 1e9) { states++; if (r.dist[i] < 1000) free |= i & 7; if ((i & 7) === 7 && (goal < 0 || r.dist[i] < r.dist[goal])) goal = i; }
    if (goal < 0) return { ok: false, states: states, free: free, reach: r.dist };
    var path = []; for (i = goal; i >= 0; i = r.prev[i]) path.push({ place: i >> 5, turn: (i >> 3) & 3, lit: i & 7, how: r.how[i] });
    return { ok: true, states: states, free: free, count: Math.floor(r.dist[goal] / 1000), steps: r.dist[goal] % 1000, path: path.reverse(), reach: r.dist };
  }
  // the proof: from every state the puzzle can get into, all three plates can still be lit
  function prove(L) {
    var all = solve(L), stuck = 0;
    for (var i = 0; i < 512; i++) if (all.reach[i] < 1e9 && !solve(L, { place: i >> 5, turn: (i >> 3) & 3, lit: i & 7 }).ok) stuck++;
    return { states: all.states, stuck: stuck };
  }

  /* ---------- Sizes ---------- */
  var S = 3.5, STEP = 0.25, WIDE = 2.6, RAIL = 0.3, RAIL_TOP = S + 1.3;   // a flight: S across and S up in steps of STEP, WIDE between parapets RAIL thick whose tops are RAIL_TOP from the corner (X + Y)
  var RAMP = S + STEP / 2;      // the ramp you walk on: X + Y = RAMP, through the middle of the steps
  var UNDER = S - 0.7;          // a flight's underside (and its parapets'): X + Y = UNDER
  var SQ = S + 0.5, FADE = 1.5; // "down" turns inside a corner's square SQ on a side, and fades to the nearest face's over FADE beyond it
  var XWALL = { h: 2.5, t: 0.4 };   // a cross wall: across its face from corner to corner, h high and t thick
  var TUBE = 0.3;               // the middle's tube: how thick its four faces are
  // its housing: a drum r inside (the tube's corners reach √2 × (HW + TUBE) = 8.91 m from the hall's axis) and `wall` thick, with an end
  // wall `end` thick at each seam whose square hole is `hole` from the axis each way (inside the fixed sections' own walls and floor,
  // so its edge never shows) and whose face stands `in` inside the drum (in the plane of the hall's cut ends the two would flicker)
  var HOUSING = { r: 9.2, wall: 0.5, end: 0.3, hole: 6.15, in: 0.02 };
  var TURN = 1.5;               // seconds for a quarter turn of the middle
  var LEVER = { base: 0.3, arm: 0.95, lean: 28 };   // a lever: its base's height, its arm's length, and how far the arm leans (degrees) either side of upright
  var PLATE = { r: 1.0, tally: 0.42 };              // a moon plate's stone, and a tally stone's, by the way in
  var VESTIBULE = { power: 14 };                    // the annex kit's lamp under the vestibule's vault
  var SKY = [1.6, 1.7];          // the sky light while you're in the room, by day and at night, as a share of the usual (ROOM sky)
  var DOOR_X = [null, 0, 0, 0]; // each face's blind doorways in the end walls: X across the face (the floor's own are the way in and the apse)
  // the corners (edges), each as its frame's place and quarter turns; the faces, each as its frame's quarter turns and where its middle line is
  var EDGES = [{ sv: 1, sy: 0, q: 1 }, { sv: 1, sy: 1, q: 2 }, { sv: -1, sy: 1, q: 3 }, { sv: -1, sy: 0, q: 0 }];
  var FACES = [{ id: 'floor', q: 0, o: [0, 0] }, { id: 'right', q: 1, o: [HW, H / 2] }, { id: 'ceiling', q: 2, o: [0, H] }, { id: 'left', q: 3, o: [-HW, H / 2] }];
  var COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1];

  // the room's own coordinates (x = v, y up from its floor, z = −u: what ctx.kit builds in) to the world's
  function world(x, y, z) { return [-z, FLOOR - y, -x]; }
  // a point of a corner's frame (X, Y from its two faces) at s along the hall, in the world
  function cornerWorld(e, s, X, Y) { var c = EDGES[e]; return world(c.sv * HW + X * COS[c.q] - Y * SIN[c.q], c.sy * H + X * SIN[c.q] + Y * COS[c.q], -(U0 + s)); }
  // a point of a face's frame (X across the face, Y up from it, s along the hall) in the world, and the face's "up" there
  function faceWorld(fi, X, Y, s) { var f = FACES[fi]; return world(f.o[0] + X * COS[f.q] - Y * SIN[f.q], f.o[1] + X * SIN[f.q] + Y * COS[f.q], -(U0 + s)); }
  function faceUp(fi) { var a = faceWorld(fi, 0, 0, 0), b = faceWorld(fi, 0, 1, 0); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; }

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  // (the hall's takes in half the thickness of its side walls: you stand on their faces, and "you're in" goes by the outline)
  var outline = [rect(IN.start, ENDS.end, -W.NAVE, W.NAVE), rect(ENDS.end, U1 + W.WALL, -HW - W.WALL / 2, HW + W.WALL / 2), rect(U1 + W.WALL, ENDS.apseEnd, -2.5, 2.5)];
  // everything below the ground, with room for the walls (Expectations' own hole ends 0.1 m short of this one: holes mustn't overlap)
  // (wider round the middle, for its housing)
  var D0 = U0 + SEC - HOUSING.end - 0.3, D1 = U0 + 2 * SEC + HOUSING.end + 0.3, DR = HOUSING.r + HOUSING.wall + 0.3;
  var below = [[[IN.start + 0.3, -3.7], [ENDS.end - 0.1, -3.7], [ENDS.end - 0.1, -HW - 0.7], [D0, -HW - 0.7], [D0, -DR], [D1, -DR], [D1, -HW - 0.7], [U1 + 0.6, -HW - 0.7], [U1 + 0.6, -3.2], [ENDS.door + 0.2, -3.2],
    [ENDS.door + 0.2, 3.2], [U1 + 0.6, 3.2], [U1 + 0.6, HW + 0.7], [D1, HW + 0.7], [D1, DR], [D0, DR], [D0, HW + 0.7], [ENDS.end - 0.1, HW + 0.7], [ENDS.end - 0.1, 3.7], [IN.start + 0.3, 3.7]].map(function (q) { return F.at(q[0], q[1]); })];

  /* ---------- How the middle stands ---------- */
  var turn = LAYOUT.start, moving = false;       // its face m is on the hall's face (m + turn) mod 4; moving: a quarter turn is under way
  var mid = null, sets = [[], [], [], []];       // the mesh that turns, and the collision shapes of each way it can stand
  var arms = null, armAt = [], armPulled = -1;   // the levers' arms (one instanced mesh), each one's frame, and the one being pulled
  function stand(t) {   // the middle stands at turn t, at once
    turn = ((t % 4) + 4) % 4;
    if (mid) mid.rotation.z = turn * Math.PI / 2;
    sets.forEach(function (set, i) { set.forEach(function (sh) { sh.off = i !== turn; }); });
  }
  // every flight as it stands now: [edge, s along the hall]
  function flightsNow(t) {
    var out = [];
    LAYOUT.nearStairs.forEach(function (e) { out.push([e, PLACE.nearStair]); });
    LAYOUT.midStairs.forEach(function (st) { out.push([(st[0] + t) % 4, PLACE.midStair[st[1]]]); });
    LAYOUT.farStairs.forEach(function (e) { out.push([e, PLACE.farStair]); });
    return out;
  }

  // reduced motion: a ring GAP before each end of each flight; E fades you to the other end, PAST beyond its ring
  // (so a second press doesn't send you straight back), facing on. The middle's flight has a pair for each turn
  var skips = [], GAP = 1.0, PAST = 1.4, LABEL = 'Fade to the other end of the stairs';
  function skipPair(e, s, on) {
    var d = RAMP + GAP;
    var a = { at: cornerWorld(e, s, d, 0), to: cornerWorld(e, s, 0, d + PAST), toward: cornerWorld(e, s, 0, d + PAST + 3), label: LABEL };
    var b = { at: cornerWorld(e, s, 0, d), to: cornerWorld(e, s, d + PAST, 0), toward: cornerWorld(e, s, d + PAST + 3, 0), label: LABEL };
    if (on) a.on = b.on = on;
    skips.push(a, b);
  }
  LAYOUT.nearStairs.forEach(function (e) { skipPair(e, PLACE.nearStair); });
  LAYOUT.farStairs.forEach(function (e) { skipPair(e, PLACE.farStair); });
  LAYOUT.midStairs.forEach(function (st) {
    [0, 1, 2, 3].forEach(function (t) { skipPair((st[0] + t) % 4, PLACE.midStair[st[1]], function () { return turn === t && !moving; }); });
  });

  /* "Up" across the hall, in the room's own terms (out[0] along v, out[1] along y). a and b are the distances to
     the nearer of floor and ceiling and to the nearer wall; t runs from 0 (that floor's or ceiling's "up") to 1
     (that wall's) and the turn is t quarter turns: the nearest face's alone, except in a corner's square, where t
     is a's share of a + b (header). */
  function across(v, y, out) {
    var dF = y, dC = H - y, dR = HW - v, dL = HW + v;
    var a = Math.max(0, Math.min(dF, dC)), ny = dF <= dC ? 1 : -1;
    var b = Math.max(0, Math.min(dR, dL)), nv = dR <= dL ? -1 : 1;
    var t = a <= b ? 0 : 1, m = Math.max(a, b);
    if (m < SQ + FADE && a + b > 1e-6) t += (a / (a + b) - t) * (m <= SQ ? 1 : 1 - (m - SQ) / FADE);
    var th = t * Math.PI / 2;
    out[0] = nv * Math.sin(th); out[1] = ny * Math.cos(th);
    return out;
  }
  var _f = [0, 1];

  // the plates and the levers, for the build below and for the exhibit
  var plates = LAYOUT.plates.map(function (p) {
    // its tally stone by the way in stands where the plate is: the right wall's to the right, the ceiling's in the middle, the left wall's to the left
    // (the middle one a little further in, so the three make a shallow arc)
    var tx = p[1] === 1 ? 1.15 : p[1] === 3 ? -1.15 : 0, ts = PLACE.tally + (tx ? 0 : 0.35);
    return { section: p[0], face: p[1], X: PLACE.plateX, s: PLACE.plate[p[0]], at: faceWorld(p[1], PLACE.plateX, 0, PLACE.plate[p[0]]), up: faceUp(p[1]), r: PLATE.r,
      tallyX: tx, tallyS: ts, tally: faceWorld(0, tx, 0, ts), tallyR: PLATE.tally };
  });
  var levers = [];
  [0, 1].forEach(function (sec) { for (var f = 0; f < 4; f++) levers.push({ section: sec, face: f, X: PLACE.leverX, s: PLACE.lever[sec], at: faceWorld(f, PLACE.leverX, 0, PLACE.lever[sec]) }); });

  var pullLever = function () { return false; };   // set by build(): what E does at a lever

  M.room({
    id: ID,
    name: 'Expectations annex',
    fox: { here: 'Every wall in here is somebody’s floor.', to: 'in the hall beyond Expectations' },
    sub: 'beyond wing 2',
    order: 32,
    kind: 'annex',
    parent: PARENT,
    bearing: parent.bearing,
    mirrored: true,
    inverted: FLOOR,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // Expectations' doorway, at the outer face of its back wall (4 m high under a floor 4 m up: from the ground to the floor either way up)
    bays: BAYS,
    hall: HALL,
    sunless: true,   // on the ceiling you're the right way up in the world, and the sun would be on (header)
    sky: SKY,        // no lamps in the hall: the sky light, a little stronger (header, Light)
    outline: outline,
    below: below,
    skips: skips,
    // in the vestibule, 5 m in, so the camera behind you is inside it too (kit.js, PITFALLS, Annexes); the stone on your left
    warps: [{ id: ID, name: 'Expectations annex', at: world(0, 0, -(ENDS.end - 1)), facing: parent.bearing, stone: world(-2.3, 0, -(ENDS.end - 0.9)) }],
    /* For the exhibit (exhibits/wall-walking-room.js) and scripted checks: the hall whose long faces are floors (0 the
       floor, 1 the right wall, 2 the ceiling, 3 the left wall; at(face, X, Y, s): a world point X across that face, Y
       up from it and s along the hall; up(face): its "up" in the world), its sizes, the layout and its solver, the
       plates ({ section, face, at, up, r, tally, tallyR }: a plate's middle on its face, and its tally stone's by the
       way in) and the levers ({ section, face, at }), and the middle: turn() (how it stands), moving(), pull() (what E
       does at a lever), set(t) (stands it at once: for scripted checks), flights(t) (each flight as the middle stands,
       or would at turn t: where its ramp meets the face it leaves and the face it reaches, going round, and the places
       it joins: links()'s numbers) and where to stand in each of links()'s places (spot(place, t)) */
    faces: {
      length: LEN, section: SEC, width: [2 * HW, H, 2 * HW, H], height: [H, 2 * HW, H, 2 * HW], at: faceWorld, up: faceUp,
      layout: LAYOUT, puzzle: { links: links, search: search, solve: solve, prove: prove, plateBit: plateBit },
      plates: plates, levers: levers, wall: { s: PLACE.wall, h: XWALL.h, t: XWALL.t }, housing: { r: HOUSING.r, reach: Math.SQRT2 * (HW + TUBE) },
      middle: {
        turn: function () { return turn; }, moving: function () { return moving; },
        pull: function () { return pullLever(); }, set: function (t) { if (!moving) stand(t); return turn; }
      },
      flights: function (t) {
        t = t == null ? turn : t;
        var near = LAYOUT.nearStairs.length, midN = LAYOUT.midStairs.length;
        return flightsNow(t).map(function (fl, i) {
          var e = fl[0], st = i >= near && i < near + midN ? LAYOUT.midStairs[i - near] : null;
          var joins = st ? [8 + 2 * st[0] + st[1], 8 + 2 * ((st[0] + 1) % 4) + st[1]] : i < near ? [e, (e + 1) % 4] : [4 + e, 4 + (e + 1) % 4];
          return { edge: e, s: fl[1], ends: [cornerWorld(e, fl[1], 0, RAMP), cornerWorld(e, fl[1], RAMP, 0)], joins: joins };
        });
      },
      // on the face's middle line, clear of every flight, wall, lever and plate
      spot: function (place, t) {
        t = t == null ? turn : t;
        if (place < 4) return faceWorld(place, 0, 0, 9);
        if (place < 8) return faceWorld(place - 4, 0, 0, 27);
        return faceWorld((((place - 8) >> 1) + t) % 4, 0, 0, (place - 8) & 1 ? 21 : 14.6);
      }
    },

    // Expectations answers for its own doorway (to 82 m out) before this is asked; the vestibule and the apse are
    // upside down like the wing, and in the hall "up" is across()
    up: function (p, out) {
      var u = p.x, v = -p.z, y = FLOOR - p.y;
      if (u <= IN.start || u > ENDS.door + 0.4 || Math.abs(v) > HW + 1 || y < -1.4 || y > H + 1.6) return false;
      if (u < U0 - 0.05 || u > U1 + 0.05) { out.set(0, -1, 0); return true; }
      across(v, y, _f);
      out.set(0, -_f[1], -_f[0]);
      return true;
    },

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, mat = k.mat, pal = ctx.pal, C = M.collision, V3 = THREE.Vector3, M4 = THREE.Matrix4;
      var NO = { shadow: false }, R2 = Math.SQRT1_2;
      ctx.kit.annex({ parentStart: PARENT_START, nave: VESTIBULE });

      // frames in the room's own coordinates: a corner's (X, Y from its two faces, z along the hall) and a face's (X
      // across it, Y up from it, z along the hall), each at s along the hall
      function cornerM(e, s) { var c = EDGES[e]; return new M4().makeTranslation(c.sv * HW, c.sy * H, -(U0 + s)).multiply(new M4().makeRotationZ(c.q * Math.PI / 2)); }
      function faceM(fi, X, s) { var f = FACES[fi]; return new M4().makeTranslation(f.o[0], f.o[1], -(U0 + s)).multiply(new M4().makeRotationZ(f.q * Math.PI / 2)).multiply(new M4().makeTranslation(X, 0, 0)); }
      function toWorld(m) { return k.F.clone().multiply(m); }
      function boxShape(Wm, cx, cy, cz, ax, ay, az, half) {   // a collision box given in a frame Wm takes to the world
        return new C.Box(new V3(cx, cy, cz).applyMatrix4(Wm), ax.clone().transformDirection(Wm), ay.clone().transformDirection(Wm), az.clone().transformDirection(Wm), half);
      }
      var AX = new V3(1, 0, 0), AY = new V3(0, 1, 0), AZ = new V3(0, 0, 1);

      /* ---------- A flight, in its corner's frame: its pieces ([geometry, "stone" or "dark"]) and its shapes ---------- */
      // the steps' profile: up a riser, along a tread, from (S, 0) on one face to (0, S) on the other
      var N = Math.round(S / STEP), prof = new THREE.Shape();
      prof.moveTo(UNDER, 0); prof.lineTo(S, 0);
      for (var i = 1; i <= N; i++) { prof.lineTo(S - (i - 1) * STEP, i * STEP); prof.lineTo(S - i * STEP, i * STEP); }
      prof.lineTo(0, UNDER); prof.lineTo(UNDER, 0);
      var side = new THREE.Shape();
      side.moveTo(UNDER, 0); side.lineTo(RAIL_TOP, 0); side.lineTo(0, RAIL_TOP); side.lineTo(0, UNDER); side.lineTo(UNDER, 0);
      function flightPieces() {
        var out = [], steps = new THREE.ExtrudeGeometry(prof, { depth: WIDE, bevelEnabled: false });
        steps.translate(0, 0, -WIDE / 2);
        out.push([steps, 'stone']);
        [-1, 1].forEach(function (sg) {
          var z = sg * (WIDE / 2 + RAIL / 2);
          var g = new THREE.ExtrudeGeometry(side, { depth: RAIL, bevelEnabled: false });
          g.translate(0, 0, z - RAIL / 2);
          out.push([g, 'stone']);
          // a dark coping along the parapet's top
          var cap = new THREE.BoxGeometry(RAIL_TOP * Math.SQRT2 - 0.2, 0.1, RAIL + 0.1);
          cap.applyMatrix4(new M4().makeTranslation(RAIL_TOP / 2 + 0.035, RAIL_TOP / 2 + 0.035, z).multiply(new M4().makeRotationZ(-Math.PI / 4)));
          out.push([cap, 'dark']);
        });
        return out;
      }
      function flightShapes(Wm) {
        var along = new V3(R2, -R2, 0), out = new V3(R2, R2, 0), list = [];
        function slab(top, z, halfZ) {   // a box between the planes X + Y = UNDER and X + Y = top
          var m = (top + UNDER) / 4;
          list.push(boxShape(Wm, m, m, z, along, out, AZ, new V3(top * R2, (top - UNDER) * R2 / 2, halfZ)));
        }
        slab(RAMP, 0, WIDE / 2);
        [-1, 1].forEach(function (sg) { slab(RAIL_TOP, sg * (WIDE / 2 + RAIL / 2), RAIL / 2); });
        return list;
      }
      /* ---------- A cross wall, in its face's frame (x0 to x1 across; its coping from c0 to c1) ---------- */
      function wallPieces(c0, c1) {
        var body = new THREE.BoxGeometry(2 * HW, XWALL.h, XWALL.t); body.translate(0, XWALL.h / 2, 0);
        var cap = new THREE.BoxGeometry(c1 - c0, 0.1, XWALL.t + 0.1); cap.translate((c0 + c1) / 2, XWALL.h + 0.05, 0);
        return [[body, 'stone'], [cap, 'dark']];
      }
      function wallShape(Wm) { return boxShape(Wm, 0, XWALL.h / 2, 0, AX, AY, AZ, new V3(HW, XWALL.h / 2, XWALL.t / 2)); }

      /* ---------- The fixed sections' flights ---------- */
      function fixed(pieces, m) { pieces.forEach(function (p) { p[0].applyMatrix4(m); k.add(p[0], p[1] === 'dark' ? mat.stoneDark : mat.stone, NO); }); }
      LAYOUT.nearStairs.map(function (e) { return [e, PLACE.nearStair]; }).concat(LAYOUT.farStairs.map(function (e) { return [e, PLACE.farStair]; })).forEach(function (fl) {
        var m = cornerM(fl[0], fl[1]);
        fixed(flightPieces(), m);
        flightShapes(toWorld(m)).forEach(function (sh) { k.collide(sh); });
      });

      /* ---------- The middle: one mesh that turns about the hall's length (header) ---------- */
      var PIVOT = [0, H / 2, -(U0 + PLACE.wall)], geos = [];
      var TINT = [pal.tubeFloor, pal.tubeA, pal.tubeCeil, pal.tubeB], TONE = { stone: pal.stone, dark: pal.stoneDark };
      function turning(pieces, m, color) {   // pieces in a frame m takes to the room's coordinates, as the middle stands at turn 0
        pieces.forEach(function (p) {
          var g = p[0].index ? p[0].toNonIndexed() : p[0], c = color || TONE[p[1]];
          g.applyMatrix4(m); g.translate(-PIVOT[0], -PIVOT[1], -PIVOT[2]);
          g.deleteAttribute('uv');
          var n = g.attributes.position.count, col = new Float32Array(n * 3);
          for (var j = 0; j < n; j++) { col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b; }
          g.setAttribute('color', new THREE.BufferAttribute(col, 3));
          geos.push(g);
        });
      }
      var walled = function (m) { return LAYOUT.midWalls.indexOf(((m % 4) + 4) % 4) >= 0; };
      for (var m = 0; m < 4; m++) {
        // a face of the tube in its colour: a slab from the corner before it to the inside of the next face (the four go round like a
        // pinwheel, so none lies in another's planes), with a darker band at each seam and a rib every 3 m, so it reads as a floor
        var fm = faceM(m, 0, PLACE.wall), tint = TINT[m], deep = tint.clone().multiplyScalar(0.72);
        var slab = new THREE.BoxGeometry(2 * HW + TUBE, TUBE, SEC); slab.translate(-TUBE / 2, -TUBE / 2, 0);
        turning([[slab, '']], fm, tint);
        [-SEC / 2 + 0.2, -3, 0, 3, SEC / 2 - 0.2].forEach(function (z, zi) {
          var rib = new THREE.BoxGeometry(2 * HW - 0.02, 0.012, zi === 0 || zi === 4 ? 0.4 : 0.14); rib.translate(0, 0.006, z);
          turning([[rib, '']], fm, deep);
        });
        // what you walk on: the same whichever way the tube stands (as thick as the hall's own walls, to keep the camera in)
        k.sub(fm).box(0, -W.WALL / 2, 0, 2 * HW + 2 * W.WALL, W.WALL, SEC, null);
        if (walled(m)) turning(wallPieces(walled(m - 1) ? -HW + XWALL.h : -HW, walled(m + 1) ? HW - XWALL.h : HW), fm);
      }
      LAYOUT.midStairs.forEach(function (st) { turning(flightPieces(), cornerM(st[0], PLACE.midStair[st[1]])); });
      var midMat = new THREE.MeshLambertMaterial({ vertexColors: true });
      midMat.name = 'wall-walking-middle';
      mid = new THREE.Mesh(THREE.mergeGeometries(geos, false), midMat);
      mid.name = 'wall-walking-middle';
      mid.position.set(PIVOT[0], PIVOT[1], PIVOT[2]);
      k.place(mid);
      // its shapes, for each way it can stand (only the current set is on)
      [0, 1, 2, 3].forEach(function (t) {
        LAYOUT.midStairs.forEach(function (st) { sets[t] = sets[t].concat(flightShapes(toWorld(cornerM((st[0] + t) % 4, PLACE.midStair[st[1]])))); });
        LAYOUT.midWalls.forEach(function (mw) { sets[t].push(wallShape(toWorld(faceM((mw + t) % 4, 0, PLACE.wall)))); });
        sets[t].forEach(function (sh) { k.collide(sh); });
      });
      stand(LAYOUT.start);

      /* ---------- The middle's housing: a drum round the hall's length, and a wall at each end with the hall through it ---------- */
      (function () {
        var kh = k.sub(new M4().makeTranslation(PIVOT[0], PIVOT[1], PIVOT[2])), RI = HOUSING.r, RO = HOUSING.r + HOUSING.wall, len = SEC;
        function drum(r, inward) {   // an open cylinder along the hall, its stone courses running round it
          var g = new THREE.CylinderGeometry(r, r, len, 64, 1, true), uv = g.attributes.uv;
          for (var j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 2 * Math.PI * r, uv.getY(j) * len);
          g.rotateX(Math.PI / 2);
          if (inward) { g.scale(-1, 1, 1); g.computeVertexNormals(); }   // seen from inside
          return g;
        }
        kh.add(drum(RI, true), mat.wall, NO);
        kh.add(drum(RO, false), mat.wall, NO);
        var plate = new THREE.Shape(), hole = new THREE.Path(), q = HOUSING.hole;
        plate.absarc(0, 0, RO, 0, Math.PI * 2, false);
        hole.moveTo(-q, -q); hole.lineTo(-q, q); hole.lineTo(q, q); hole.lineTo(q, -q); hole.lineTo(-q, -q);
        plate.holes.push(hole);
        [-1, 1].forEach(function (sd) {   // (extruded along z, which is back along the hall: the near end's is the one at +z)
          var g = new THREE.ExtrudeGeometry(plate, { depth: HOUSING.end + HOUSING.in, bevelEnabled: false, curveSegments: 32 });
          g.translate(0, 0, sd > 0 ? len / 2 - HOUSING.in : -len / 2 - HOUSING.end);
          kh.add(k.metreUVs(g), mat.wall, NO);
        });
      })();

      /* ---------- The levers: a base on each face of both fixed sections, and the arms (one instanced mesh) ---------- */
      var arm = new THREE.CylinderGeometry(0.035, 0.045, LEVER.arm, 8); arm.translate(0, LEVER.arm / 2, 0);
      var knob = new THREE.SphereGeometry(0.1, 12, 8); knob.translate(0, LEVER.arm + 0.04, 0);
      [arm, knob].forEach(function (g, gi) {
        var c = gi ? pal.hallSun : pal.stoneDark, n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (var j = 0; j < n; j++) { col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      });
      var armMat = new THREE.MeshLambertMaterial({ vertexColors: true });
      armMat.name = 'wall-walking-levers';
      arms = new THREE.InstancedMesh(THREE.mergeGeometries([arm, knob], false), armMat, levers.length);
      arms.name = 'wall-walking-levers';
      var _am = new M4(), _ar = new M4();
      function setArm(i, a) {   // a: −1 at rest (leaning away from the middle) to +1 pulled right over (toward it)
        var toward = levers[i].section === 0 ? -1 : 1;   // the middle is further along the hall (−z) from the near levers, back (+z) from the far ones
        arms.setMatrixAt(i, _am.copy(armAt[i]).multiply(_ar.makeRotationX(toward * a * LEVER.lean * Math.PI / 180)));
        arms.instanceMatrix.needsUpdate = true;
      }
      levers.forEach(function (lv, i) {
        var kf = k.sub(faceM(lv.face, lv.X, lv.s));
        kf.box(0, 0.04, 0, 0.62, 0.08, 0.62, mat.stone, { shadow: false, collide: false });               // a foot slab
        kf.box(0, LEVER.base / 2 + 0.08, 0, 0.36, LEVER.base, 0.5, mat.stoneDark, { shadow: false, collide: false });   // the housing
        // its shape is waist high: enough to stop you, and low enough that the camera's line to you passes over it
        kf.box(0, 0.5, 0, 0.4, 1.0, 0.5, null);
        armAt.push(toWorld(faceM(lv.face, lv.X, lv.s)).multiply(new M4().makeTranslation(0, LEVER.base + 0.02, 0)));
        setArm(i, -1);
        ctx.lever({ at: lv.at, label: 'Pull the lever', pull: function () { armPulled = i; return pullLever(); } });
      });
      arms.computeBoundingSphere();   // (from the arms at rest: a pulled arm stays well inside it)
      k.object(arms);

      /* ---------- A pull: the middle turns a quarter turn, always the same way ---------- */
      function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
      pullLever = function () {
        if (moving) return false;
        var from = turn, pulled = armPulled;
        var ok = ctx.hold(TURN, function (x) {
          // the arm goes over in the first fifth, the middle turns, and the arm comes back in the last fifth
          mid.rotation.z = (from + LAYOUT.pull * ease(Math.max(0, Math.min(1, (x - 0.12) / 0.76)))) * Math.PI / 2;
          if (pulled >= 0) setArm(pulled, x < 0.2 ? -1 + 2 * ease(x / 0.2) : x > 0.8 ? 1 - 2 * ease((x - 0.8) / 0.2) : 1);
        }, function () {
          if (pulled >= 0) setArm(pulled, -1);
          moving = false;
          stand(from + LAYOUT.pull);
        });
        if (ok) moving = true;
        armPulled = -1;
        return ok;
      };

      /* ---------- The plates and their tally stones by the way in: the stone only (the exhibit lights them) ---------- */
      plates.forEach(function (p) {
        var kp = k.sub(faceM(p.face, p.X, p.s));
        var rim = new THREE.CylinderGeometry(p.r, p.r, 0.02, 48); rim.translate(0, 0.01, 0);
        kp.add(rim, mat.stoneDark, NO);
        var disc = new THREE.CylinderGeometry(p.r - 0.14, p.r - 0.14, 0.03, 48); disc.translate(0, 0.015, 0);
        kp.add(disc, mat.stone, NO);
        var kt = k.sub(faceM(0, p.tallyX, p.tallyS));
        var stone = new THREE.CylinderGeometry(p.tallyR, p.tallyR, 0.02, 32); stone.translate(0, 0.01, 0);
        kt.add(stone, mat.stoneDark, NO);
      });

      /* ---------- A blind doorway on each end wall, standing on each face but the floor: a stone surround round a dark leaf ---------- */
      FACES.forEach(function (f, fi) {
        if (DOOR_X[fi] == null) return;
        [LEN, 0].forEach(function (s) {
          var m = faceM(fi, DOOR_X[fi], s);
          if (s === 0) m.multiply(new M4().makeRotationY(Math.PI));   // the near wall's faces the other way along the hall
          var kd = k.sub(m), DW = 1.5, SP = 1.7, FR = 0.22;
          var frame = new THREE.Shape(), leaf = new THREE.Shape(), hole = new THREE.Path();
          k.archOutline(DW + 2 * FR, SP, DW / 2 + FR, 0, 0).forEach(function (p, j) { if (j) frame.lineTo(p[0], p[1]); else frame.moveTo(p[0], p[1]); });
          k.archOutline(DW, SP, DW / 2, 0, 0).forEach(function (p, j) { if (j) { hole.lineTo(p[0], p[1]); leaf.lineTo(p[0], p[1]); } else { hole.moveTo(p[0], p[1]); leaf.moveTo(p[0], p[1]); } });
          frame.holes.push(hole);
          kd.add(new THREE.ExtrudeGeometry(frame, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }), mat.stone, NO);
          kd.add(new THREE.ExtrudeGeometry(leaf, { depth: 0.04, bevelEnabled: false, curveSegments: 6 }), mat.stoneDark, NO);
          kd.box(0, 0.05, 0.12, DW + 2 * FR + 0.3, 0.1, 0.24, mat.stoneDark, { shadow: false, collide: false });   // its sill
        });
      });
    }
  });
})();
