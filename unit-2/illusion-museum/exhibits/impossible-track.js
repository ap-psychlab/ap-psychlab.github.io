/* Exhibit: the impossible track (Expectations, bay 1's right nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A ball, a cup, and a stone track between them that is broken until its blue pieces are turned.
   Three tracks, one after another (LEVELS); the third ends at the foot of the tower it starts on top
   of. Every join the ball has to cross is between pieces at different heights, with open air between
   them: they meet only on screen. One moon shard for all three; the placard explains once solved.
   - See it is drawn from 3 km away through a lens a fifth of a degree wide (FAR; the view's deep:
     registry.js, EXHIBIT views), looking down the cube's diagonal (SEE = 1, 1, 1). From there a point
     looks the same wherever it is along that line, so a tile whose top is at height y over (x, z) is
     drawn exactly where a tile on the floor at (x − y, z − y) would be: its screen cell. The rules
     know nothing else: two tiles are joined when their screen cells are neighbours and their channels
     open toward each other, whatever their heights. A join between pieces at one height is real; any
     other is the illusion. A nearer lens can't do it: at 33 m (the hollow mask's) a join 6 m off the
     middle between pieces 7 m apart in depth would miss by more than a metre; at 3 km, by under 2 cm
     (a pixel).
   - Nothing covers anything (the placard's interposition): the layout keeps every tile's top clear of
     every post standing nearer than it, in every way the pieces can be turned, and no two tiles ever
     share a screen cell (prove() checks both, and that nothing shares a place in space).
   - What makes a join seamless: tiles are thin slabs with a gap between them (GAP), and a tile's
     four sides are one tone. Through a gap you see a sliver of the next tile's side; at a join between
     two heights the nearer tile's side lies across the farther tile's edge and makes the same sliver.
     Thick blocks, or sides in two tones, would show a join as a step.
   - Heights are told by the posts alone: each raised piece stands on one (a long one on two), down to
     the floor slab. Everything but the ball is drawn unlit in flat tones (a top, and a tone for each
     way a side faces), with no shadows: a shadow on the floor would give every height away.
   - Pieces: a turning piece (blue, a gold ring round its pivot) is an arm that turns a quarter turn at
     a time about the post under its pivot tile. A tap or click turns it clockwise (seen from above); a
     drag turns it with the pointer and lets it settle on the nearest quarter; with the keyboard, Tab
     to it (a pale ring shows which) and ← → turn it. An unseen box round each arm is what the pointer
     picks, so a finger needn't land on a tile 22 px wide. A turn carries the ball if it's on the arm.
   - The ball: Roll (the button, Space or Enter) sends it on along its channel until the next tile
     isn't joined; if it can't go on at all, it rolls back the way it came (roll()). So a pivot's dead
     end is a place to ride: roll onto the arm, turn it, roll off. Nothing is one-way, and prove() walks
     every state of every level to show the cup can still be reached from each (no soft lock). A channel has two openings at
     most, so the way on is never a choice.
     Where the ball changes piece it jumps along the line of sight at the tile's edge: nothing to see
     in See it, a leap across open air in every other view. In See it alone the ball is drawn over
     everything (its depth test is switched off for a camera looking down SEE): on the far side of a
     join it's behind the nearer tile in space, and its top would be cut off.
   - Level 3's decoy: beside the second arm stands a short track at the arm's own height. That join is
     real, and it's a dead end (the placard's Try this).
   - Levels: the next one comes by itself, through a short fade to the gallery's dark (a sphere round
     everything, drawn last). Once all three are done (solved), a Level control replays any of them.
     Leaving keeps the level and the pieces where they are.
   - Views: From the side and From above use the same far lens, so the glide from See it is the
     structure turning and the track coming apart; Move the camera orbits with it. Side by side has no
     picking (the engine's rule): Roll and the keyboard still work there.
   - Reduced motion: pieces turn and the ball moves at once; the fade between levels stays (short).
   - The hall's small model is level 3 as it starts, as one lit mesh, a corner toward the ring and tipped
     up 30° on a prop, so the ring sees it much as See it does.
   Each level is centred on the views' look point by its own picture from SEE (frameOf()), and the
   views' fields of view are worked out from the levels (VIEW), so a new or changed level still fits.
   The layout is LEVELS, read by the rules, the drawing, prove() and scripted checks (through debug() and the entry's own
   field, track). Colours: --art-track-* (style.css) with the hall's stone.
   Where to change what: a level, LEVELS (then check it with prove()); sizes, GAP, THICK, CH, POST, BALL; how fast things
   move, TURN, SPEED; the lens, FAR and DEEP. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ID = 'impossible-track', D2R = Math.PI / 180;

  /* ---------- The tracks (the layout table) ----------
     Cells are 1 unit; x runs down the screen to the right, z down to the left, y up. A piece: at [x, y, z] (its
     first tile's cell, y the height of its tiles' tops), tiles [dx, dz, openings] from there (openings: the sides
     its channel reaches, E +x, S +z, W −x, N −z), posts (which tiles stand on a post; default the first, none at
     height 0). A turning piece (turn: true) is listed pointing east and starts turned r quarter turns clockwise
     (seen from above: east, south, west, north); its first tile is its pivot. floor: the slab, [x0, z0, x1, z1].
     start, goal: [piece, tile]. Screen cells (x − y, z − y) are noted where a join depends on them. */
  var E_ = 0, S_ = 1, W_ = 2, N_ = 3, DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
  function arm(n) { var t = [[0, 0, [E_]]]; for (var i = 1; i <= n; i++) t.push([i, 0, [E_, W_]]); return t; }
  var LEVELS = [
    // 1: a bridge on a tower, a path on the floor. The ball starts on the pivot (screen 6, 1); pointing west, the
    //    bridge's tip (4, 1) meets the path's end (3, 1), three levels below it
    { floor: [0.4, 0.4, 10.6, 5.6], start: [0, 0], goal: [1, 4], pieces: [
      { at: [9, 3, 4], turn: true, r: 0, tiles: arm(2) },
      { at: [1, 0, 1], tiles: [[2, 0, [E_, W_]], [1, 0, [E_, W_]], [0, 0, [E_, S_]], [0, 1, [N_, S_]], [0, 2, [N_]]] }
    ] },
    // 2: ride the bridge. From the floor (screen 0..2, 2) onto the arm pointing west (3..5, 2), up to its pivot; turned
    //    north (5, 1..0) it meets the top of the tall tower (5, −1), two levels above it, and the cup is up there
    { floor: [-0.6, 1.4, 10.6, 5.6], start: [0, 0], goal: [2, 2], pieces: [
      { at: [0, 0, 2], tiles: [[0, 0, [E_]], [1, 0, [E_, W_]], [2, 0, [E_, W_]]] },
      { at: [7, 2, 4], turn: true, r: 1, tiles: arm(2) },
      { at: [9, 4, 2], tiles: [[0, 0, [S_, E_]], [0, 1, [N_, S_]], [1, 0, [W_]]] }
    ] },
    // 3: from the top of a tower to its own foot. Screen: the start (3, 0); the first arm east (0..2, 0) then south
    //    (0, 0..2); the raised track (0, 3..4 and 1..2, 4); the second arm west (3..4, 4) then east (4..5, 4); the cup
    //    (6, 4), on the floor beside the tower's foot (6, 3). South, the second arm really does touch the short track
    //    (4, 6 and 5, 6), which goes nowhere
    { floor: [0.4, 0.4, 7.6, 8.6], start: [0, 0], goal: [4, 0], pieces: [
      { at: [6, 3, 3], tiles: [[0, 0, [W_]]] },
      { at: [1, 1, 1], turn: true, r: 3, tiles: arm(2) },
      { at: [2, 2, 5], posts: [1], tiles: [[0, 0, [N_, S_]], [0, 1, [N_, E_]], [1, 1, [W_, E_]], [2, 1, [W_, E_]]] },
      { at: [5, 1, 5], turn: true, r: 1, tiles: arm(1) },
      { at: [6, 0, 4], tiles: [[0, 0, [W_]]] },
      { at: [5, 1, 7], tiles: [[0, 0, [N_, E_]], [1, 0, [W_]]] }
    ] }
  ];

  /* ---------- The rules (no drawing): where tiles are, what joins what, rolling, and the proof ----------
     rs: each piece's quarter turns (0 for a fixed one). ball: { p, t, from }: its piece and tile, and the side of
     that tile (in the piece's own terms, so it turns with the piece) it rolled in through; −1 at the start. */
  function quarter(dx, dz, r) { for (; r > 0; r--) { var t = dx; dx = -dz; dz = t; } return [dx, dz]; }
  function startOf(L) { return { rs: L.pieces.map(function (P) { return P.turn ? P.r : 0; }), ball: { p: L.start[0], t: L.start[1], from: -1 } }; }
  // tile t of piece p as it stands: its cell, its height and its screen cell (a, b)
  function place(L, rs, p, t) {
    var P = L.pieces[p], d = quarter(P.tiles[t][0], P.tiles[t][1], rs[p]);
    var x = P.at[0] + d[0], y = P.at[1], z = P.at[2] + d[1];
    return { x: x, y: y, z: z, a: x - y, b: z - y };
  }
  function board(L, rs) {   // screen cell → [piece, tile]
    var map = {};
    L.pieces.forEach(function (P, p) { P.tiles.forEach(function (T, t) { var q = place(L, rs, p, t); map[q.a + ',' + q.b] = [p, t]; }); });
    return map;
  }
  // through side s (the piece's own terms) of a tile: the tile joined to it there, as a ball arriving on it, or null
  function next(L, rs, map, p, t, s) {
    if (L.pieces[p].tiles[t][2].indexOf(s) < 0) return null;
    var w = (s + rs[p]) % 4, q = place(L, rs, p, t), hit = map[(q.a + DX[w]) + ',' + (q.b + DZ[w])];
    if (!hit) return null;
    var back = (w + 2 - rs[hit[0]] + 4) % 4;
    return L.pieces[hit[0]].tiles[hit[1]][2].indexOf(back) >= 0 ? { p: hit[0], t: hit[1], from: back, side: w } : null;
  }
  /* Roll: on through the opening the ball didn't come in by, tile after tile, until the next isn't joined or it's in
     the cup; if it can't go on at all, back the way it came instead. Returns the tiles it passes, the first where it is */
  function roll(L, rs, ball) {
    var map = board(L, rs), path = [{ p: ball.p, t: ball.t, from: ball.from }], cur = path[0], first = true;
    for (;;) {
      if (cur.p === L.goal[0] && cur.t === L.goal[1]) break;
      var opens = L.pieces[cur.p].tiles[cur.t][2], ways = opens.filter(function (s) { return s !== cur.from; });
      if (first && cur.from >= 0) ways.push(cur.from);
      var n = null;
      for (var i = 0; i < ways.length && !n; i++) n = next(L, rs, map, cur.p, cur.t, ways[i]);
      if (!n || path.length > 200) break;
      path.push(n); cur = n; first = false;
    }
    return path;
  }
  function won(L, ball) { return ball.p === L.goal[0] && ball.t === L.goal[1]; }
  /* The proof for one level. Over every way its pieces can be turned: no two tiles in one screen cell, nothing sharing
     a place in space (tiles, posts), no tile's top behind a post standing nearer, no tile in front of a post of another
     height (a post that seems to stand on a tile, or to pass behind one). Then every state a player can reach
     (turning any piece either way, rolling): the cup can be reached from each, and the fewest moves from the start. */
  function prove(L) {
    var turners = [], out = { layouts: 0, overlaps: 0, clashes: 0, hidden: 0, crossed: 0, states: 0, stuck: 0, moves: -1, turns: -1 };
    L.pieces.forEach(function (P, p) { if (P.turn) turners.push(p); });
    function posts(rs) {
      var list = [];
      L.pieces.forEach(function (P, p) { if (P.at[1] > 0) (P.posts || [0]).forEach(function (t) { var q = place(L, rs, p, t); list.push({ x: q.x, z: q.z, h: q.y, p: p }); }); });
      return list;
    }
    for (var n = 0, all = Math.pow(4, turners.length); n < all; n++) {
      var rs = L.pieces.map(function () { return 0; }), cells = {}, solid = {};
      turners.forEach(function (p, i) { rs[p] = Math.floor(n / Math.pow(4, i)) % 4; });
      out.layouts++;
      var ps = posts(rs), tiles = [];
      L.pieces.forEach(function (P, p) { P.tiles.forEach(function (T, t) { tiles.push(place(L, rs, p, t)); }); });
      tiles.forEach(function (q) {
        var k = q.a + ',' + q.b, k3 = q.x + ',' + q.y + ',' + q.z;
        if (cells[k]) out.overlaps++; cells[k] = 1;
        if (solid[k3]) out.clashes++; solid[k3] = 1;
        ps.forEach(function (o) {
          if (o.x === q.x && o.z === q.z && q.y < o.h) out.clashes++;   // a tile inside a post
          // the post's square (POST wide, in the middle of its cell) at height h is drawn at its place less h both ways;
          // it covers part of this tile's top wherever it's higher than the tile there
          var lo = Math.max(o.x + 0.5 - POST / 2 - (q.a + 1), o.z + 0.5 - POST / 2 - (q.b + 1), 0), hi = Math.min(o.x + 0.5 + POST / 2 - q.a, o.z + 0.5 + POST / 2 - q.b, o.h - THICK);
          if (hi - Math.max(lo, q.y) > 1e-6) out.hidden++;
          // …and wherever it's lower, the tile covers part of the post: as it should beside a post at its own height
          // (its piece's own, or a piece really joined to it), clutter anywhere else
          if (q.y !== o.h && Math.min(hi, q.y - THICK) - lo > 1e-6) out.crossed++;
        });
      });
    }
    // every state a player can reach, and the moves between them
    var s0 = startOf(L), seen = {}, list = [], edges = [];
    function key(s) { return s.rs.join('') + ':' + s.ball.p + ',' + s.ball.t + ',' + s.ball.from; }
    function add(s, d, turns) { var k = key(s); if (seen[k] == null) { seen[k] = list.length; list.push({ s: s, d: d, turns: turns }); edges.push([]); } return seen[k]; }
    add(s0, 0, 0);
    for (var i = 0; i < list.length; i++) {
      var cur = list[i], here = cur.s;
      if (won(L, here.ball)) { if (out.moves < 0) { out.moves = cur.d; out.turns = cur.turns; } continue; }
      turners.forEach(function (p) {
        [1, 3].forEach(function (d) { var rs2 = here.rs.slice(); rs2[p] = (rs2[p] + d) % 4; edges[i].push(add({ rs: rs2, ball: here.ball }, cur.d + 1, cur.turns + 1)); });
      });
      var path = roll(L, here.rs, here.ball);
      if (path.length > 1) { var e = path[path.length - 1]; edges[i].push(add({ rs: here.rs, ball: { p: e.p, t: e.t, from: e.from } }, cur.d + 1, cur.turns)); }
    }
    out.states = list.length;
    // which states can still reach the cup: back along the moves from the states where it's in
    var can = list.map(function (o) { return won(L, o.s.ball); }), grew = true;
    while (grew) { grew = false; for (var j = 0; j < list.length; j++) if (!can[j] && edges[j].some(function (k) { return can[k]; })) { can[j] = grew = true; } }
    out.stuck = can.filter(function (c) { return !c; }).length;
    return out;
  }

  /* ---------- Sizes, the lens and the views ---------- */
  var GAP = 0.06, THICK = 0.16, CH = 0.3;   // between tiles; a tile's thickness; its channel's width
  var POST = 0.5, SLAB = 0.5, BALL = 0.23;  // a post's width, the floor slab's thickness, the ball's radius
  var TURN = 0.32, SPEED = 4.5;             // a quarter turn (s); the ball (cells a second)
  var FAR = 3000, DEEP = 80;                // how far off the views' cameras are, and how much depth they keep (a view's deep)
  function unit(v) { var n = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }
  function dirOf(az, el) { return [Math.cos(el * D2R) * Math.sin(az * D2R), Math.sin(el * D2R), Math.cos(el * D2R) * Math.cos(az * D2R)]; }   // az from +z toward +x
  var SEE = unit([1, 1, 1]), SIDE = dirOf(78, 9), ABOVE = dirOf(45, 78), AROUND = dirOf(8, 24);
  // a camera looking back along dir: its right and up
  function axesOf(d) { var r = unit([d[2], 0, -d[0]]); return { d: d, r: r, u: [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]] }; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  // every corner a level can show: the slab, each tile however its piece is turned, and the ball on it
  function cornersOf(L) {
    var pts = [], f = L.floor;
    [f[0], f[2]].forEach(function (x) { [f[1], f[3]].forEach(function (z) { pts.push([x, -THICK, z], [x, -THICK - SLAB, z]); }); });
    L.pieces.forEach(function (P, p) {
      for (var r = 0; r < (P.turn ? 4 : 1); r++) P.tiles.forEach(function (T) {
        var d = quarter(T[0], T[1], r), x = P.at[0] + d[0], z = P.at[2] + d[1];
        [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { pts.push([x + i, P.at[1], z + j]); }); });
        pts.push([x + 0.5, P.at[1] + 2 * BALL, z + 0.5]);
      });
    });
    return pts;
  }
  /* Each level is put on the views' look point by its picture from SEE (the middle of that picture's box, and of its
     depth), and is as big as SEE's frame allows: the frame is the biggest level's picture, and a smaller level is
     scaled up to fill it (k), so the first tracks' tiles are bigger. FIT: each level's { c, k } */
  var FIT = (function () {
    var ax = axesOf(SEE), W = 0, H = 0;
    var fits = LEVELS.map(function (L) {
      var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      cornersOf(L).forEach(function (q) { [dot(q, ax.r), dot(q, ax.u), dot(q, ax.d)].forEach(function (v, i) { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); });
      var m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      W = Math.max(W, hi[0] - lo[0]); H = Math.max(H, hi[1] - lo[1]);
      var c = [0, 1, 2].map(function (i) { return ax.r[i] * m[0] + ax.u[i] * m[1] + ax.d[i] * m[2]; });
      // SEE's picture doesn't change with depth, so the depth is the one that best centres the other views' pictures
      var num = 0, den = 0;
      [SIDE, ABOVE].forEach(function (dir) {
        var o = axesOf(dir), l2 = [1e9, 1e9], h2 = [-1e9, -1e9];
        cornersOf(L).forEach(function (q) { [dot(q, o.r) - dot(c, o.r), dot(q, o.u) - dot(c, o.u)].forEach(function (v, i) { l2[i] = Math.min(l2[i], v); h2[i] = Math.max(h2[i], v); }); });
        [o.r, o.u].forEach(function (a, i) { var off = (l2[i] + h2[i]) / 2, g = dot(ax.d, a); num += off * g; den += g * g; });
      });
      var shift = num / den;
      return { c: c.map(function (v, i) { return v + ax.d[i] * shift; }), w: hi[0] - lo[0], h: hi[1] - lo[1] };
    });
    fits.forEach(function (f) { f.k = Math.min(W / f.w, H / f.h, 1.5); });
    return fits;
  })();
  // half the width and height of the biggest picture of a level from dir, and how far its farthest corner is from the middle
  function sizeFrom(dir) {
    var ax = axesOf(dir), w = 0, h = 0, far = 0;
    LEVELS.forEach(function (L, i) {
      cornersOf(L).forEach(function (q) {
        var f = FIT[i], v = [(q[0] - f.c[0]) * f.k, (q[1] - f.c[1]) * f.k, (q[2] - f.c[2]) * f.k];
        w = Math.max(w, Math.abs(dot(v, ax.r))); h = Math.max(h, Math.abs(dot(v, ax.u))); far = Math.max(far, Math.sqrt(dot(v, v)));
      });
    });
    return { w: w, h: h, far: far };
  }
  /* A view from dir: the whole of every level in the part of the stage above the view bar. BAR: the least share of the
     stage's height that's left there on a wide screen. On a narrow one the hfov sets the size, and what's left above
     the bar can be as tall as it is wide and no taller (NARROW: that part's height over its width, at most), so a
     picture taller than that asks for more width */
  var BAR = 0.74, NARROW = 1.05;
  function viewFrom(id, label, dir, more) {
    var s = sizeFrom(dir), v = { id: id, label: label, eye: dir.map(function (c) { return c * FAR; }), look: [0, 0, 0], deep: DEEP,
      fov: 2 * Math.atan(s.h * 1.05 / BAR / FAR) / D2R, hfov: 2 * Math.atan(Math.max(s.w, s.h * NARROW) * 1.05 / FAR) / D2R };
    if (more && more.orbit) { v.orbit = more.orbit; v.fov = 2 * Math.atan(s.far / BAR / FAR) / D2R; v.hfov = 2 * Math.atan(s.far * NARROW / FAR) / D2R; }
    return v;
  }
  var VIEWS = [
    viewFrom('see', 'See it', SEE),
    viewFrom('side', 'From the side', SIDE),
    viewFrom('above', 'From above', ABOVE),
    viewFrom('around', 'Move the camera', AROUND, { orbit: { pitch: [6, 84] } }),
    { id: 'both', label: 'Side by side', split: ['see', 'side'] }
  ];

  /* ---------- Drawing: flat-toned boxes and discs, gathered into one geometry ---------- */
  function Buf() { this.p = []; this.c = []; }
  Buf.prototype.quad = function (a, b, c, d, col) {   // counter-clockwise seen from outside
    var p = this.p, cl = this.c;
    [a, b, c, a, c, d].forEach(function (v) { p.push(v[0], v[1], v[2]); cl.push(col.r, col.g, col.b); });
  };
  // a box; cols: { top, e, s, w, n }: a face without a colour is left out
  Buf.prototype.box = function (x0, y0, z0, x1, y1, z1, cols) {
    if (cols.top) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], cols.top);
    if (cols.e) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cols.e);
    if (cols.s) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cols.s);
    if (cols.w) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cols.w);
    if (cols.n) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cols.n);
  };
  // a flat ring (r0 0: a disc) lying at height y
  Buf.prototype.ring = function (cx, y, cz, r0, r1, col, n) {
    for (var i = 0; i < n; i++) {
      var a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      this.quad([cx + c0 * r0, y, cz - s0 * r0], [cx + c0 * r1, y, cz - s0 * r1], [cx + c1 * r1, y, cz - s1 * r1], [cx + c1 * r0, y, cz - s1 * r0], col);
    }
  };
  Buf.prototype.sphere = function (THREE, cx, cy, cz, r, colour) {
    var g = new THREE.SphereGeometry(r, 18, 12).toNonIndexed(), a = g.attributes.position;
    for (var i = 0; i < a.count; i++) { var c = colour(a.getY(i) / r); this.p.push(cx + a.getX(i), cy + a.getY(i), cz + a.getZ(i)); this.c.push(c.r, c.g, c.b); }
    g.dispose();
  };
  Buf.prototype.geometry = function (THREE, lit) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (lit) g.computeVertexNormals();
    return g;
  };
  /* The tones. Unlit (the space): a top, and a tone for each way a side faces, as if lit from the upper left; a
     tile's sides are one tone all round (header). lit (the hall's model): the plain colours, for the lamp to shade */
  function tonesOf(pal, lit) {
    function k(c, f) { return c.clone().multiplyScalar(lit ? 1 : f); }
    function sides(c, fs) { return { e: k(c, fs[0]), s: k(c, fs[1]), w: k(c, fs[2]), n: k(c, fs[3]) }; }
    var floor = sides(pal.trackFloor, [0.74, 0.55, 0.48, 0.64]), post = sides(pal.stoneDark, [0.84, 0.62, 0.52, 0.72]);
    floor.top = pal.trackFloor;
    return {
      floor: floor, post: post,
      tile: { top: pal.stone, groove: pal.grout, side: k(pal.grout, 0.7) },
      turn: { top: pal.trackTurn, groove: pal.trackTurnGroove, side: k(pal.trackTurnGroove, 0.82) },
      knob: pal.hallSun, cup: pal.robeLine, rim: pal.moon, ball: pal.trackBall, band: pal.stone
    };
  }
  // one tile, its middle at (cx, cz) and its top at y: a thin slab, its top in nine patches so the channel is part of it
  function drawTile(b, cx, y, cz, opens, tone) {
    var side = { e: tone.side, s: tone.side, w: tone.side, n: tone.side };
    b.box(cx - 0.5 + GAP / 2, y - THICK, cz - 0.5 + GAP / 2, cx + 0.5 - GAP / 2, y, cz + 0.5 - GAP / 2, side);
    var xs = [cx - 0.5 + GAP / 2, cx - CH / 2, cx + CH / 2, cx + 0.5 - GAP / 2], zs = [cz - 0.5 + GAP / 2, cz - CH / 2, cz + CH / 2, cz + 0.5 - GAP / 2];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var ch = (i === 1 && j === 1) || (i === 2 && j === 1 && opens.indexOf(E_) >= 0) || (i === 1 && j === 2 && opens.indexOf(S_) >= 0) ||
        (i === 0 && j === 1 && opens.indexOf(W_) >= 0) || (i === 1 && j === 0 && opens.indexOf(N_) >= 0);
      b.quad([xs[i], y, zs[j]], [xs[i], y, zs[j + 1]], [xs[i + 1], y, zs[j + 1]], [xs[i + 1], y, zs[j]], ch ? tone.groove : tone.top);
    }
  }
  // a piece's tiles. A turning piece is drawn about its pivot's middle (its mesh turns), or (r given: the hall's model) in place
  function drawPiece(b, L, p, tones, r) {
    var P = L.pieces[p], tone = P.turn ? tones.turn : tones.tile, local = P.turn && r == null;
    P.tiles.forEach(function (T, t) {
      var d = quarter(T[0], T[1], r || 0), opens = T[2].map(function (s) { return (s + (r || 0)) % 4; });
      var cx = local ? d[0] : P.at[0] + d[0] + 0.5, cz = local ? d[1] : P.at[2] + d[1] + 0.5;
      drawTile(b, cx, P.at[1], cz, opens, tone);
      if (P.turn && t === 0) b.ring(cx, P.at[1] + 0.004, cz, 0.31, 0.41, tones.knob, 28);
      if (p === L.goal[0] && t === L.goal[1]) b.ring(cx, P.at[1] + 0.004, cz, 0, 0.29, tones.cup, 24);
    });
  }
  // what never moves: the slab, the posts and the fixed pieces
  function drawFixed(b, L, tones) {
    var f = L.floor;
    b.box(f[0], -THICK - SLAB, f[1], f[2], -THICK, f[3], tones.floor);
    L.pieces.forEach(function (P, p) {
      if (P.at[1] > 0) (P.posts || [0]).forEach(function (t) {
        var cx = P.at[0] + P.tiles[t][0] + 0.5, cz = P.at[2] + P.tiles[t][1] + 0.5;
        b.box(cx - POST / 2, -THICK, cz - POST / 2, cx + POST / 2, P.at[1] - THICK, cz + POST / 2, tones.post);
      });
      if (!P.turn) drawPiece(b, L, p, tones);
    });
  }
  // the cup's rim, apart from the rest so it can light up
  function rimOf(THREE, L) {
    var b = new Buf(), q = place(L, startOf(L).rs, L.goal[0], L.goal[1]);
    b.ring(q.x + 0.5, q.y + 0.008, q.z + 0.5, 0.29, 0.38, { r: 1, g: 1, b: 1 }, 28);
    return b.geometry(THREE);
  }

  M.exhibit({
    id: ID,
    title: 'Impossible track',
    fox: 'There’s a ball in one of these alcoves that needs help getting into its cup.',
    room: 'expectations',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    puzzle: true,
    terms: ['top-down-processing', 'interposition', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.B.2'],
    track: { levels: LEVELS, prove: prove, roll: roll, start: startOf },   // the layout and its rules, for scripted checks
    hint: {
      keys: 'Track: click a blue piece to turn it, or Tab to it and press the left or right arrow key. Space rolls the ball.',
      touch: 'Track: tap a blue piece to turn it.'
    },
    placard: {
      goal: 'Get the ball into the cup, on three tracks, one after another.\n\nThe blue pieces turn: tap or click one, or Tab to it and press the left or right arrow key. Roll sends the ball along the track as far as it can go.',
      goalOnly: true,
      saw: 'A ball rolling along a stone track into its cup. Each track only joined up once you turned its blue pieces, and the ball rolled across every join without a bump.\n\nOn the last track the ball started on top of a tower and finished at that tower’s foot, and the track was flat all the way.',
      why: 'The pieces never touched. Each stands at its own height, some much nearer to you than others, with open air between them. They line up only from the one place you were looking from.\n\nTwo depth cues would usually give that away. Farther things look smaller, and parallel edges seem to draw together in the distance (linear perspective). And a nearer thing covers part of whatever is behind it (interposition). This view has neither. It’s drawn from so far away that a far piece is as big as a near one, and the pieces are placed so that none covers another.\n\nWith nothing to say otherwise, your brain goes by what it knows about tracks: edges that meet belong to one path (top-down processing). The towers tell you the pieces are at different heights. The track tells you it’s flat. You can see both, and they can’t both be true.',
      tryThis: 'Look From the side or From above and press Roll: the ball leaps across open air every time it changes piece. Then Move the camera and look for the one direction where the track joins up again.\n\nOn the third track, turn the second blue piece toward the short track beside it. Those two really do touch. Where does that way lead?'
    },
    views: VIEWS,

    // the small model: level 3 as it starts, a corner toward you and tipped up on a prop, so the ring sees it much
    // as See it does; one lit mesh (the prop is part of the pedestal's dark stone)
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, L = LEVELS[2], b = new Buf(), tones = tonesOf(ctx.pal, true), f = L.floor, s0 = startOf(L);
      var S = 0.066, TIP = 30 * D2R, reach = (f[2] - f[0] + f[3] - f[1]) / 2 / Math.SQRT2 * S;   // from the slab's middle to its near corner
      drawFixed(b, L, tones);
      L.pieces.forEach(function (P, p) { if (P.turn) drawPiece(b, L, p, tones, P.r); });
      var q = place(L, s0.rs, L.start[0], L.start[1]);
      b.sphere(THREE, q.x + 0.5, q.y + BALL, q.z + 0.5, BALL, function () { return tones.ball; });
      var g = b.geometry(THREE, true);
      g.translate(-(f[0] + f[2]) / 2, THICK + SLAB, -(f[1] + f[3]) / 2);
      var mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'impossible-track-model';
      mesh.scale.setScalar(S); mesh.rotation.set(TIP, -Math.PI / 4, 0);
      mesh.position.set(0, reach * Math.sin(TIP) + 0.004, 0.04);
      k.place(mesh);
      var back = -0.55 * reach * Math.cos(TIP), h = reach * Math.sin(TIP) - back * Math.tan(TIP);   // the slab's underside, that far back
      k.box(0, h / 2 - 0.004, 0.04 + back, 0.26, h - 0.008, 0.05, k.mat.stoneDark, { collide: false, shadow: false });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, tones = tonesOf(pal, false);
      // only the ball is lit
      var key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-0.2, 1, 0.45);
      sc.add(new THREE.HemisphereLight(0xffffff, pal.gallery, 1.5), key);
      var flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      var unseen = new THREE.MeshBasicMaterial({ visible: false });
      var focusMat = new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false });

      // every level, built now (they're small) and shown one at a time
      var levels = LEVELS.map(function (L, i) {
        var root = new THREE.Group(), c = FIT[i].c, k = FIT[i].k, b = new Buf(), turners = [];
        root.scale.setScalar(k); root.position.set(-c[0] * k, -c[1] * k, -c[2] * k);
        drawFixed(b, L, tones);
        root.add(new THREE.Mesh(b.geometry(THREE), flat));
        var rim = new THREE.Mesh(rimOf(THREE, L), new THREE.MeshBasicMaterial({ color: tones.rim, toneMapped: false }));
        root.add(rim);
        L.pieces.forEach(function (P, p) {
          if (!P.turn) return;
          var g = new THREE.Group(), pb = new Buf(), n = P.tiles.length - 1;
          drawPiece(pb, L, p, tones);
          g.position.set(P.at[0] + 0.5, 0, P.at[2] + 0.5);
          g.add(new THREE.Mesh(pb.geometry(THREE), flat));
          // what the pointer picks: a box round the arm, bigger than the tiles
          var grip = new THREE.Mesh(new THREE.BoxGeometry(n + 1.7, 0.9, 1.7), unseen);
          grip.position.set(n / 2, P.at[1] + 0.15, 0);
          var fb = new Buf(); fb.ring(0, P.at[1] + 0.012, 0, 0.5, 0.64, { r: 1, g: 1, b: 1 }, 36);
          var focus = new THREE.Mesh(fb.geometry(THREE), focusMat);
          focus.visible = false;
          g.add(grip, focus);
          g.userData = { p: p, ang: P.r, from: P.r, to: P.r, t: 1, focus: focus };
          root.add(g); turners.push(g);
        });
        root.visible = false;
        sc.add(root);
        return { L: L, root: root, turners: turners, rim: rim, k: k };
      });

      // the ball: red with a pale band, so its rolling shows
      var bb = new Buf();
      bb.sphere(THREE, 0, 0, 0, BALL, function (y) { return Math.abs(y) < 0.28 ? tones.band : tones.ball; });
      var ball = new THREE.Mesh(bb.geometry(THREE, true), new THREE.MeshLambertMaterial({ vertexColors: true }));
      ball.renderOrder = 10;
      // in See it the ball is drawn over everything (header); from anywhere else it takes its place in depth
      var _look = new THREE.Vector3(), seeIn = new THREE.Vector3(-SEE[0], -SEE[1], -SEE[2]);
      ball.onBeforeRender = function (r, s, cam) { ball.material.depthTest = cam.getWorldDirection(_look).dot(seeIn) < 0.9999995; };
      sc.add(ball);

      // the fade between levels: a sphere of the gallery's dark round everything, drawn last
      var curtain = new THREE.Mesh(new THREE.SphereGeometry(DEEP * 0.8, 24, 16), new THREE.MeshBasicMaterial({ color: pal.gallery, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
      curtain.renderOrder = 1000; curtain.visible = false;
      sc.add(curtain);

      var st = { level: 0, rs: [], ball: null, done: LEVELS.map(function () { return false; }) };
      var run = null;        // the ball rolling: { path, places, t, dur, goal }
      var sink = null;       // the ball settling into the cup: { t }
      var bump = null;       // the ball rocking where it can't roll: { t, side }
      var swap = null;       // a change of level: { to, t, phase: "wait" | "out" | "in" }
      var queued = false;    // Roll pressed while a piece was still turning
      var grabbed = null;    // a piece under the pointer: { g, px, moved, base }
      var msg = '', ui = {}, proof = null;
      var _p = new THREE.Vector3(), _axis = new THREE.Vector3(), _q = new THREE.Quaternion();
      function lv() { return levels[st.level]; }
      function ease(k) { return 1 - Math.pow(1 - k, 3); }
      function easeBoth(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
      function turnerOf(p) { return lv().turners.filter(function (g) { return g.userData.p === p; })[0] || null; }
      function turning() { return lv().turners.some(function (g) { return g.userData.t < 1; }); }
      function locked() { return !!(run || sink || swap); }

      // the middle of a tile's top in the scene, with its piece wherever its turn has got to
      function topOf(p, t, out) {
        var L = lv().L, P = L.pieces[p], g = P.turn ? turnerOf(p) : null;
        if (g) { var a = -g.userData.ang * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), T = P.tiles[t]; out.set(g.position.x + T[0] * c + T[1] * s, P.at[1], g.position.z - T[0] * s + T[1] * c); }
        else out.set(P.at[0] + P.tiles[t][0] + 0.5, P.at[1], P.at[2] + P.tiles[t][1] + 0.5);
        return out.multiplyScalar(lv().k).add(lv().root.position);
      }
      function placeBall() {
        var k = lv().k;
        ball.scale.setScalar(k);
        if (run) {
          var n = run.path.length - 1, s = n * easeBoth(Math.min(1, run.t)), i = Math.min(n - 1, Math.floor(s)), f = s - i;
          var side = run.path[i + 1].side, on = f < 0.5 ? i : i + 1, off = f < 0.5 ? f : f - 1;
          topOf(run.path[on].p, run.path[on].t, _p);
          ball.position.set(_p.x + DX[side] * off * k, _p.y + BALL * k, _p.z + DZ[side] * off * k);
          var moved = s - run.s; run.s = s;
          ball.quaternion.premultiply(_q.setFromAxisAngle(_axis.set(DZ[side], 0, -DX[side]), moved / BALL));
          return;
        }
        topOf(st.ball.p, st.ball.t, _p);
        ball.position.set(_p.x, _p.y + BALL * k, _p.z);
        if (bump) { var o = Math.sin(Math.PI * Math.min(1, bump.t)) * 0.1 * k; ball.position.x += DX[bump.side] * o; ball.position.z += DZ[bump.side] * o; }
        if (won(lv().L, st.ball)) ball.position.y -= 0.1 * k * (sink ? ease(Math.min(1, sink.t)) : 1);
      }
      function placePieces() { lv().turners.forEach(function (g) { g.rotation.y = -g.userData.ang * Math.PI / 2; }); }
      function cupLit(on) { lv().rim.material.color.copy(on ? pal.glow : tones.rim); }

      function load(i) {
        var s0 = startOf(LEVELS[i]);
        st.level = i; st.rs = s0.rs; st.ball = s0.ball;
        run = sink = bump = null; queued = false; grabbed = null; msg = '';
        levels.forEach(function (o, j) { o.root.visible = j === i; });
        lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.from = u.to = st.rs[u.p]; u.t = 1; });
        ball.quaternion.identity();
        cupLit(false);
        placePieces(); placeBall(); refresh();
      }
      function refresh() {
        // (once the Level control is there it says which level this is)
        if (ui.read) ui.read.textContent = ui.levels ? msg : 'Level ' + (st.level + 1) + ' / ' + LEVELS.length + (msg ? ' · ' + msg : '');
        if (ui.levels) ui.levels.forEach(function (b, j) { b.setAttribute('aria-pressed', j === st.level ? 'true' : 'false'); });
      }
      function say(text) { msg = text; refresh(); }

      // a quarter turn (dir 1: clockwise seen from above), carrying the ball if it's on the piece
      function turn(g, dir) {
        if (locked() || !g) return false;
        var u = g.userData;
        st.rs[u.p] = (st.rs[u.p] + dir + 4) % 4;
        u.from = u.ang; u.to += dir; u.t = 0;
        if (sctx.reduced()) { u.ang = u.to; u.t = 1; placePieces(); placeBall(); }
        bump = null; say('');
        return true;
      }
      function rollNow() {
        var L = lv().L, path = roll(L, st.rs, st.ball);
        queued = false; bump = null;
        if (path.length < 2) {
          if (won(L, st.ball)) return;
          // nowhere to go: the ball rocks toward the way on
          var T = L.pieces[st.ball.p].tiles[st.ball.t][2], way = T.filter(function (s) { return s !== st.ball.from; })[0];
          if (way == null) way = T[0];
          if (!sctx.reduced()) bump = { t: 0, side: (way + st.rs[st.ball.p]) % 4 };
          say('No track to roll onto');
          return;
        }
        var end = path[path.length - 1];
        st.ball = { p: end.p, t: end.t, from: end.from };
        say('');
        if (sctx.reduced()) { arrive(); return; }
        run = { path: path, t: 0, s: 0, dur: 0.3 + (path.length - 1) / SPEED };
      }
      function onRoll() {
        if (locked() || won(lv().L, st.ball)) return;
        if (turning()) { queued = true; return; }
        rollNow();
      }
      // the ball has stopped: in the cup, or where the track does
      function arrive() {
        run = null;
        if (!won(lv().L, st.ball)) { placeBall(); say('The track stops here'); return; }
        if (sctx.reduced()) { cupLit(true); placeBall(); finish(); }
        else sink = { t: 0 };
      }
      function finish() {
        sink = null;
        var first = !sctx.isSolved();
        st.done[st.level] = true;
        say('In the cup!');
        if (first && st.level + 1 < LEVELS.length) swap = { to: st.level + 1, t: 0, phase: 'wait' };
        else if (first && st.done.every(Boolean)) sctx.solve();
      }
      function goTo(i) {
        if (i === st.level && !won(lv().L, st.ball) && st.rs.join() === startOf(lv().L).rs.join() && st.ball.from < 0) return;
        if (run || sink) { run = sink = null; }
        swap = { to: i, t: 0, phase: 'out' };
      }

      function showControls() {
        var el = ui.el;
        if (!el) return;
        var had = el.contains(document.activeElement);   // solving rebuilds the row: the keyboard stays on Roll
        el.textContent = '';
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'btn alt'; btn.textContent = 'Roll';
        btn.addEventListener('click', onRoll);
        el.appendChild(btn);
        ui.levels = null;
        if (sctx.isSolved()) {   // every level is done: any of them again
          var box = document.createElement('div'), name = document.createElement('span'), seg = document.createElement('div');
          box.className = 'view-range';
          name.id = 'trackLevelLabel'; name.textContent = 'Level';
          seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', 'trackLevelLabel');
          ui.levels = LEVELS.map(function (L, j) {
            var b = document.createElement('button');
            b.type = 'button'; b.textContent = String(j + 1);
            b.addEventListener('click', function () { if (!swap) goTo(j); });
            seg.appendChild(b);
            return b;
          });
          box.appendChild(name); box.appendChild(seg); el.appendChild(box);
        }
        ui.read = document.createElement('span');
        ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
        el.appendChild(ui.read);
        el.hidden = false;
        if (had) btn.focus({ preventScroll: true });
        refresh();
      }

      load(0);

      return {
        pieces: function () { return lv().turners; },
        update: function (dt) {
          var busy = false;
          lv().turners.forEach(function (g) {
            var u = g.userData;
            if (u.t >= 1) return;
            u.t = Math.min(1, u.t + dt / TURN);
            u.ang = u.from + (u.to - u.from) * ease(u.t);
            if (u.t < 1) busy = true;
          });
          placePieces();
          if (queued && !busy && !grabbed) rollNow();
          if (run) { run.t += dt / run.dur; if (run.t >= 1) { run.t = 1; placeBall(); arrive(); } }
          if (sink) { sink.t += dt / 0.3; if (sink.t >= 0.5) cupLit(true); if (sink.t >= 1) { placeBall(); finish(); } }
          if (bump) { bump.t += dt / 0.3; if (bump.t >= 1) bump = null; }
          if (swap) {
            swap.t += dt;
            if (swap.phase === 'wait' && swap.t >= 0.9) { swap.phase = 'out'; swap.t = 0; }
            if (swap.phase === 'out') {
              curtain.visible = true; curtain.material.opacity = Math.min(1, swap.t / 0.15);
              if (swap.t >= 0.15) { load(swap.to); swap.phase = 'in'; swap.t = 0; curtain.material.opacity = 1; }
            } else if (swap.phase === 'in') {
              curtain.material.opacity = 1 - Math.min(1, swap.t / 0.35);
              if (swap.t >= 0.35) { curtain.visible = false; swap = null; }
            }
          }
          placeBall();
        },
        controls: function (el) { ui = { el: el }; showControls(); },
        solved: function () { showControls(); },
        grab: function (g) {
          if (locked()) return false;
          grabbed = { g: g, px: 0, moved: 0, base: g.userData.to };
          return true;
        },
        // a drag turns the piece with the pointer: its near side goes the way the pointer does
        drag: function (dx, dy, view, g) {
          if (!g || !grabbed || grabbed.g !== g) return;
          grabbed.px += dx; grabbed.moved += Math.abs(dx) + Math.abs(dy);
          if (grabbed.moved <= 8) return;
          var u = g.userData;
          u.ang = grabbed.base - Math.max(-2, Math.min(2, grabbed.px / 90)); u.from = u.to = u.ang; u.t = 1;
          placePieces(); placeBall();
        },
        drop: function (g) {
          var gr = grabbed, u = g.userData;
          grabbed = null;
          if (!gr || gr.g !== g) return;
          if (gr.moved <= 8) { turn(g, 1); return; }   // a tap or a click: a quarter turn clockwise
          var to = Math.round(u.ang), d = to - gr.base;
          st.rs[u.p] = (((st.rs[u.p] + d) % 4) + 4) % 4;
          u.from = u.ang; u.to = to; u.t = sctx.reduced() ? 1 : 0;
          if (u.t === 1) { u.ang = to; placePieces(); placeBall(); }
          if (d) { bump = null; say(''); }
        },
        focus: function (g) { levels.forEach(function (o) { o.turners.forEach(function (x) { x.userData.focus.visible = x === g; }); }); },
        key: function (code, view, g) {
          if (code === 'Space' || code === 'Enter') { onRoll(); return true; }
          if (g && (code === 'ArrowRight' || code === 'ArrowLeft')) { turn(g, code === 'ArrowRight' ? 1 : -1); return true; }
          return false;
        },
        // everything comes to rest where it was going; the level and the pieces stay as they are
        leave: function () {
          grabbed = null; queued = false; bump = null;
          lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.to; u.t = 1; });
          if (run) { run = null; if (won(lv().L, st.ball)) { cupLit(true); finish(); } else say('The track stops here'); }
          if (sink) { cupLit(true); finish(); }
          if (swap) { if (swap.phase !== 'in') load(swap.to); swap = null; curtain.visible = false; }
          placePieces(); placeBall();
          ui = {};
        },
        // for scripted checks: the state, where things are in the space, and each level's proof
        debug: function () {
          var L = lv().L, v = new THREE.Vector3();
          function at(p, t) { topOf(p, t, v); return [v.x, v.y, v.z]; }
          if (!proof) proof = LEVELS.map(prove);
          return {
            level: st.level, levels: LEVELS.length, rs: st.rs.slice(), ball: { p: st.ball.p, t: st.ball.t, from: st.ball.from }, done: st.done.slice(), solved: sctx.isSolved(),
            busy: locked() || turning(), rolling: !!run, swapping: !!swap, msg: msg, won: won(L, st.ball),
            ballAt: ball.position.toArray(), ballOnTop: !ball.material.depthTest, cup: at(L.goal[0], L.goal[1]), start: at(L.start[0], L.start[1]),
            turners: lv().turners.map(function (g) { var P = L.pieces[g.userData.p]; return { p: g.userData.p, r: st.rs[g.userData.p], pivot: at(g.userData.p, 0), tip: at(g.userData.p, P.tiles.length - 1), focus: g.userData.focus.visible }; }),
            tiles: L.pieces.map(function (P, p) { return P.tiles.map(function (T, t) { var q = place(L, st.rs, p, t); return { at: at(p, t), cell: [q.a, q.b], y: q.y }; }); }),
            corners: cornersOf(L).map(function (q) { var f = FIT[st.level]; return [(q[0] - f.c[0]) * f.k, (q[1] - f.c[1]) * f.k, (q[2] - f.c[2]) * f.k]; }),
            scale: lv().k, see: SEE, far: FAR, gap: GAP, proof: proof
          };
        }
      };
    }
  });
})();
