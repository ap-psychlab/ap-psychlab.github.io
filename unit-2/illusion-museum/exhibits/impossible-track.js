/* Exhibit: the impossible track (Expectations, bay 1's right nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A little ghost, its lantern, and a stone track between them in pieces at different heights. The whole diorama turns about its
   upright axis and rests at four corners; pieces meet only from the right corner. Three tracks, one after another
   (LEVELS); the second has one blue tower that turns by itself, the third two, and it ends at the foot of the tower it
   starts on top of. One moon shard for all three; the placard explains once solved.
   - The view: 3 km away through a lens a fifth of a degree wide (FAR; the view's deep: registry.js, EXHIBIT views),
     looking down the cube's diagonal (SEE = 1, 1, 1). The camera never moves; the diorama turns in front of it. From there a point
     looks the same wherever it is along that line, so a tile whose top is at height y over (x, z) is
     drawn exactly where a tile on the floor at (x − y, z − y) would be: its screen cell, x and z being
     its place once the diorama is turned. At 33 m (the hollow mask's lens) a join 6 m off the
     middle between pieces 7 m apart in depth would miss by more than a metre; at 3 km, by under 2 cm
     (a pixel).
   - The rules: at a corner, two tiles are joined when their screen cells are neighbours, their channels
     open toward each other and both are in plain sight, whatever their heights. A join between pieces at one height is
     real and holds from every corner; any other holds from one. A tile partly behind a post joins nothing, and prove() counts any
     would-be join with one end hidden (half), any two tiles in one screen cell (buried), any tile but the lantern's behind a post (hidden) and any
     join whose higher tile isn't the lower on screen (ledge, below): 0 in every level, from
     every corner and in every way the blue towers can be turned.
   - What makes a join seamless: tiles are thin slabs with a gap between them (GAP), and a tile's
     four sides are one tone. Through a gap you see a sliver of the farther tile's side. At a join between
     two heights the higher tile is always the one lower on screen, so its edge covers all but the same sliver; the
     other way round, its whole side would show across the join (THICK, where the sliver is GAP).
   - Heights are told by the posts alone: each raised piece stands on one, down to
     the floor slab. Nothing is lit and nothing casts a shadow. The posts' and the slab's sides
     are toned by where they face on screen, the left-hand one lighter, and change as the diorama turns (shade()).
   - The stone is one picture painted in code as the space is built (stonePicture(), REG); the colours of the faces only make it lighter or darker.
   - Turning the diorama: it stands in a gold ring with an arrowhead on either side of its left and right corners. A click or tap beside the track turns
     it a quarter turn the way the nearest arrowhead points (wayAt()); a drag turns it with the pointer and it settles on the nearest corner;
     Turn left and Turn right, or ← →, a quarter turn. Under reduced motion it's a short fade to the next corner.
   - Blue towers: a turning piece (turn: true; blue, its post too, with a gold arrow spiralling round it and a gold ring on its pivot) is an arm that turns a quarter turn at
     a time about its own post, carrying the ghost if it's on it. A click or tap on the tower or its platform turns it clockwise (seen from above), the way its arrow goes;
     a drag turns it either way (by its platform, the platform stays under the pointer) and it settles on the nearest quarter turn; with the keyboard, Tab
     to it (a pale ring shows which) and ← → turn it. Unseen boxes round the arm and the post are what the pointer
     picks, so a finger needn't land on a tile.
   - A second click within TWICE of the last on the same thing doesn't count, so a double click is one turn.
   - The arrows light up while the pointer, the keyboard or a turn is on what they turn (signs()); of the ring, only its arrowheads.
   - ← → and a drag go the same way for both: the near side follows the arrow or the pointer.
   - The ghost: Go (the button, Space or Enter) sends it on along its channel until the next tile
     isn't joined; if it can't go on at all, it walks back the way it came (walk()). It stays on its tile while the
     diorama turns. Nothing is one-way, and prove() walks
     every state of every level to show the lantern can still be reached from each. A channel has two openings at
     most, so the way on is never a choice. It looks where it walks, and at you when it stands (look()); with no way on, it steps toward the edge and tilts its head.
     Where it changes piece it jumps along the line of sight at the tile's edge: nothing to see from that corner.
     While it walks, and at rest at a corner with its tile in plain sight, it's moved toward the eye along the line of sight, in front of the whole track (front(), KEEP):
     the same picture, but on the far side of a join the nearer tile would cut its head off. During a turn it takes its place in depth. The lantern does the same.
   - Pressed while the ghost walks or a track changes, a turn of the diorama waits its turn (later); Go waits for whatever is turning (queued).
   - Level 3's real join: beside its first arm stands a short track at the arm's own height, a dead end (the placard's Try this).
   - Levels: the next one comes by itself, through a short fade to the gallery's dark (a sphere round
     everything, drawn last). Once all three are done (solved), a Level control replays any of them.
     Leaving keeps the level, the corner and the pieces where they are.
   - The hall's small model is level 3 as it starts, in the stone's plain colours, as one lit mesh, the ghost and the lantern included (Buf.gather()), tipped
     up 30° toward the ring on a round plate, turning slowly (still under reduced motion).
   Each level turns about the middle of its own slab, its height set by its pictures from the four corners, the gold ring included (FIT), and the
   view's field of view is worked out from the levels (VIEW), so a new or changed level still fits.
   The layout is LEVELS, read by the rules, the drawing, prove() and scripted checks (through debug() and the entry's own
   field, track). Colours: --art-track-*, --art-ghost*, --art-lantern* (style.css).
   Where to change what: a level, LEVELS (then check it with prove()); sizes, GAP, THICK, CH, POST; the ring's radius, REACH, its band's width and its arrowheads, hoop() and arrowhead();
   the stone, stonePicture(); the ghost's shape, GHOST and makeGhost(); how fast things move, TURN, SPIN, STRIDE; how far a drag goes, DRAG and PULL; the lens, FAR and DEEP. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ID = 'impossible-track', D2R = Math.PI / 180;

  /* ---------- The tracks (the layout table) ----------
     Cells are 1 unit; seen from corner 0, x runs down the screen to the right, z down to the left; y is up. A piece: at [x, y, z] (its
     first tile's cell, y the height of its tiles' tops), tiles [dx, dz, openings] from there (openings: the sides
     its channel reaches, E +x, S +z, W −x, N −z), post (the tile that stands on one; default the first, none at
     height 0). A turning piece (turn: true) is listed pointing east and starts turned r quarter turns clockwise
     (seen from above: east, south, west, north); its first tile is its pivot. floor: the slab, [x0, z0, x1, z1].
     start, goal: [piece, tile]. view: the corner it starts at, 0 to 3: how many quarter turns clockwise (seen from above) the diorama has made. */
  var E_ = 0, S_ = 1, W_ = 2, N_ = 3, DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
  function arm(n) { var t = [[0, 0, [E_]]]; for (var i = 1; i <= n; i++) t.push([i, 0, [E_, W_]]); return t; }
  var LEVELS = [
    // 1: from the floor up to a tower, and down to a lower one. Each of the two joins has a corner of its own (3, then 0)
    { floor: [-0.25, -0.25, 5.25, 5.25], view: 1, start: [0, 0], goal: [2, 2], pieces: [
      { at: [3, 0, 0], tiles: [[0, 0, [S_]], [0, 1, [N_, W_]], [-1, 1, [E_, S_]]] },
      { at: [0, 2, 4], post: 1, tiles: [[0, 0, [N_, E_]], [1, 0, [W_, E_]], [2, 0, [W_, N_]], [2, -1, [S_, W_]]] },
      { at: [0, 1, 2], tiles: [[0, 0, [E_, N_]], [0, -1, [S_, N_]], [0, -2, [S_]]] }
    ] },
    // 2: off a tower onto the arm, off it down to the winding path, and up to the lantern: three joins, three corners (0, 3, 2)
    { floor: [-0.25, -0.25, 6.25, 5.25], view: 2, start: [0, 0], goal: [3, 0], pieces: [
      { at: [0, 2, 0], tiles: [[0, 0, [S_]]] },
      { at: [1, 3, 3], turn: true, r: 3, tiles: arm(1) },
      { at: [5, 1, 1], tiles: [[0, 0, [W_, S_]], [0, 1, [N_, S_]], [0, 2, [N_, W_]]] },
      { at: [2, 3, 1], tiles: [[0, 0, [E_]]] }
    ] },
    // 3: from the top of a tower to its own foot, by both arms: four joins, three corners. Pointing north, the second arm really does
    //    touch the short track beside it, which goes nowhere
    { floor: [-0.25, -0.25, 7.25, 6.25], view: 2, start: [0, 0], goal: [4, 0], pieces: [
      { at: [6, 4, 4], tiles: [[0, 0, [N_]]] },
      { at: [5, 3, 1], turn: true, r: 3, tiles: arm(1) },
      { at: [3, 1, 5], post: 1, tiles: [[0, 0, [N_, W_]], [-1, 0, [E_, W_]], [-2, 0, [E_, W_]], [-3, 0, [E_, N_]]] },
      { at: [1, 2, 2], turn: true, r: 3, tiles: arm(1) },
      { at: [5, 0, 4], tiles: [[0, 0, [W_]]] },
      { at: [1, 2, 0], post: 1, tiles: [[0, 0, [S_, E_]], [1, 0, [W_]]] }
    ] }
  ];

  /* ---------- The rules (no drawing): where tiles are, what joins what, walking, and the proof ----------
     rs: each piece's quarter turns (0 for a fixed one). v: the corner (LEVELS, view). walker: { p, t, from }: the ghost's piece and tile, and the side of
     that tile (in the piece's own terms, so it turns with the piece) it came in by; −1 at the start. */
  function quarter(dx, dz, r) { for (; r > 0; r--) { var t = dx; dx = -dz; dz = t; } return [dx, dz]; }
  function startOf(L) { return { v: L.view, rs: L.pieces.map(function (P) { return P.turn ? P.r : 0; }), walker: { p: L.start[0], t: L.start[1], from: -1 } }; }
  function isGoal(L, p, t) { return p === L.goal[0] && t === L.goal[1]; }
  // tile t of piece p as it stands: its cell and height, its cell once the diorama is turned (X, Z), and its screen cell (a, b)
  function place(L, rs, v, p, t) {
    var P = L.pieces[p], d = quarter(P.tiles[t][0], P.tiles[t][1], rs[p]);
    var x = P.at[0] + d[0], y = P.at[1], z = P.at[2] + d[1], q = quarter(x + 0.5, z + 0.5, v), X = q[0] - 0.5, Z = q[1] - 0.5;
    return { p: p, t: t, x: x, y: y, z: z, X: X, Z: Z, a: X - y, b: Z - y };
  }
  // whether the post under tile o hides part of tile q's top: its square (POST wide, in the middle of its cell) at height h is
  // drawn at its place less h both ways, and lies in front of the tile wherever it's higher there
  function hides(o, q) {
    var lo = Math.max(o.X + 0.5 - POST / 2 - (q.a + 1), o.Z + 0.5 - POST / 2 - (q.b + 1), q.y), hi = Math.min(o.X + 0.5 + POST / 2 - q.a, o.Z + 0.5 + POST / 2 - q.b, o.y - THICK);
    return hi - lo > 1e-6;
  }
  // the board from corner v: every tile, whether a post hides part of it (cov), and what each screen cell shows (the nearest tile there)
  function board(L, rs, v) {
    var posts = [], out = { cells: {}, tiles: [], buried: 0 };
    L.pieces.forEach(function (P, p) { if (P.at[1] > 0) posts.push(place(L, rs, v, p, P.post || 0)); });
    L.pieces.forEach(function (P, p) { P.tiles.forEach(function (T, t) {
      var q = place(L, rs, v, p, t), k = q.a + ',' + q.b, there = out.cells[k];
      q.cov = posts.some(function (o) { return hides(o, q); });
      out.tiles.push(q);
      if (there) out.buried++;
      if (!there || there.y < q.y) out.cells[k] = q;
    }); });
    return out;
  }
  function opens(L, rs, v, q, w) { return L.pieces[q.p].tiles[q.t][2].indexOf((w - rs[q.p] - v + 8) % 4) >= 0; }   // whether tile q's channel reaches its side w on screen
  function plain(b, p, t) { return b.tiles.some(function (q) { return q.p === p && q.t === t && !q.cov && b.cells[q.a + ',' + q.b] === q; }); }
  // through side s (the piece's own terms) of a tile: the tile joined to it there, as the ghost arriving on it, or null.
  // side: which way that is on the diorama itself
  function next(L, rs, v, b, p, t, s) {
    if (L.pieces[p].tiles[t][2].indexOf(s) < 0 || !plain(b, p, t)) return null;
    var w = (s + rs[p] + v) % 4, q = place(L, rs, v, p, t), hit = b.cells[(q.a + DX[w]) + ',' + (q.b + DZ[w])], back = (w + 2) % 4;
    if (!hit || hit.cov || !opens(L, rs, v, hit, back)) return null;
    return { p: hit.p, t: hit.t, from: (back - rs[hit.p] - v + 8) % 4, side: (s + rs[p]) % 4 };
  }
  /* Go: on through the opening the ghost didn't come in by, tile after tile, until the next isn't joined or it's at
     the lantern; if it can't go on at all, back the way it came instead. Returns the tiles it passes, the first where it is */
  function walk(L, rs, v, walker) {
    var b = board(L, rs, v), path = [{ p: walker.p, t: walker.t, from: walker.from }], cur = path[0], first = true;
    for (;;) {
      if (isGoal(L, cur.p, cur.t)) break;
      var ways = L.pieces[cur.p].tiles[cur.t][2].filter(function (s) { return s !== cur.from; });
      if (first && cur.from >= 0) ways.push(cur.from);
      var n = null;
      for (var i = 0; i < ways.length && !n; i++) n = next(L, rs, v, b, cur.p, cur.t, ways[i]);
      if (!n || path.length > 200) break;
      path.push(n); cur = n; first = false;
    }
    return path;
  }
  function won(L, walker) { return isGoal(L, walker.p, walker.t); }
  /* The proof for one level. Over every way its blue towers can be turned: nothing sharing a place in space or off the slab (clashes);
     and from every corner, two tiles in one screen cell (buried), a tile but the lantern's partly behind a post (hidden), a would-be join with an end partly
     hidden (half) or with the higher tile the upper on screen (ledge); how many corners each join between two heights holds from (twice: more than one) and each real one (short: fewer than four). Then
     every state a player can reach (turning the diorama or any piece either way, walking): the lantern can be reached from each (stuck),
     the ghost's tile is in plain sight in each but the lantern's (lost), and the shortest way from the start: its moves, the moves
     themselves (way: "v+1", "v-1" the diorama, "2+1" piece 2, "walk") and the corners it walks from (views). */
  function prove(L) {
    var turners = [], boards = {};
    var out = { layouts: 0, clashes: 0, buried: 0, hidden: 0, half: 0, ledge: 0, cross: 0, twice: 0, real: 0, short: 0, states: 0, stuck: 0, lost: 0, moves: -1, way: [], views: [] };
    L.pieces.forEach(function (P, p) { if (P.turn) turners.push(p); });
    for (var n = 0, all = Math.pow(4, turners.length); n < all; n++) {
      var rs = L.pieces.map(function () { return 0; }), solid = {}, joins = {}, f = L.floor;
      turners.forEach(function (p, i) { rs[p] = Math.floor(n / Math.pow(4, i)) % 4; });
      out.layouts++;
      L.pieces.forEach(function (P, p) { P.tiles.forEach(function (T, t) {
        var q = place(L, rs, 0, p, t), k = q.x + ',' + q.z + ',' + q.y;
        if (solid[k] || q.x < f[0] || q.z < f[1] || q.x + 1 > f[2] || q.z + 1 > f[3]) out.clashes++;
        solid[k] = 1;
        L.pieces.forEach(function (O, o) { if (O.at[1] > q.y) { var c = place(L, rs, 0, o, O.post || 0); if (c.x === q.x && c.z === q.z) out.clashes++; } });   // a tile inside a post
      }); });
      for (var v = 0; v < 4; v++) {
        var b = boards[v + rs.join('')] = board(L, rs, v);
        out.buried += b.buried;
        b.tiles.forEach(function (q) {
          if (q.cov && !isGoal(L, q.p, q.t)) out.hidden++;
          for (var w = 0; w < 4; w++) if (opens(L, rs, v, q, w)) b.tiles.forEach(function (o) {
            if (o.a !== q.a + DX[w] || o.b !== q.b + DZ[w] || !opens(L, rs, v, o, (w + 2) % 4)) return;
            if (q.cov || o.cov) out.half++;
            else if (q.p < o.p) { if (o.y !== q.y && (o.y > q.y) !== (w < 2)) out.ledge++; var k = [q.p, q.t, o.p, o.t].join(); joins[k] = (joins[k] || 0) + 1; }
          });
        });
      }
      Object.keys(joins).forEach(function (k) {
        var a = k.split(',');
        if (L.pieces[a[0]].at[1] === L.pieces[a[2]].at[1]) { out.real++; if (joins[k] < 4) out.short++; }
        else { out.cross++; if (joins[k] > 1) out.twice++; }
      });
    }
    // every state a player can reach, and the moves between them
    var seen = {}, list = [], edges = [], end = -1;
    function add(v, rs, walker, by, how) {
      var k = v + rs.join('') + ':' + walker.p + ',' + walker.t + ',' + walker.from;
      if (seen[k] == null) { seen[k] = list.length; list.push({ v: v, rs: rs, walker: walker, by: by, how: how }); edges.push([]); }
      if (by >= 0) edges[by].push(seen[k]);
    }
    var s0 = startOf(L);
    add(s0.v, s0.rs, s0.walker, -1, '');
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (won(L, c.walker)) { if (end < 0) end = i; continue; }
      if (!plain(boards[c.v + c.rs.join('')], c.walker.p, c.walker.t)) out.lost++;
      [1, 3].forEach(function (d) {
        add((c.v + d) % 4, c.rs, c.walker, i, d === 1 ? 'v+1' : 'v-1');
        turners.forEach(function (p) { var r2 = c.rs.slice(); r2[p] = (r2[p] + d) % 4; add(c.v, r2, c.walker, i, p + (d === 1 ? '+1' : '-1')); });
      });
      var path = walk(L, c.rs, c.v, c.walker), e = path[path.length - 1];
      if (path.length > 1) add(c.v, c.rs, { p: e.p, t: e.t, from: e.from }, i, 'walk');
    }
    out.states = list.length;
    for (var j = end; j > 0; j = list[j].by) { out.way.unshift(list[j].how); if (list[j].how === 'walk' && out.views.indexOf(list[j].v) < 0) out.views.unshift(list[j].v); }
    if (end >= 0) out.moves = out.way.length;
    // which states can still reach the lantern: back along the moves from the states where it's there
    var can = list.map(function (o) { return won(L, o.walker); }), grew = true;
    while (grew) { grew = false; for (var m = 0; m < list.length; m++) if (!can[m] && edges[m].some(function (k) { return can[k]; })) { can[m] = grew = true; } }
    out.stuck = can.filter(function (ok) { return !ok; }).length;
    return out;
  }

  /* ---------- Sizes, the lens and the view ---------- */
  var GAP = 0.06, THICK = 0.16, CH = 0.3;   // between tiles; a tile's thickness; its channel's width
  var POST = 0.5, SLAB = 0.5;               // a post's width; the floor slab's thickness
  var REACH = 1.25;                         // the gold ring's radius, as a share of the way from the slab's middle to a corner
  var TURN = 0.32, SPIN = 0.5, STRIDE = 2.6; // a quarter turn of a blue tower, of the diorama (s); the ghost's walk (cells a second)
  var DRAG = 200, PULL = 110;               // a drag of the diorama, of a blue tower by its post: pixels to a quarter turn
  var TWICE = 350;                          // two clicks closer together than this (ms) count as one
  var KEEP = 6, IN = 0.7;                   // how near the eye the ghost is drawn (front()); its size in the lantern
  var FAR = 3000, DEEP = 80;                // how far off the view's camera is, and how much depth it keeps (a view's deep)
  function unit(v) { var n = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }
  var SEE = unit([1, 1, 1]), RIGHT = unit([1, 0, -1]), UP = unit([-1, 2, -1]);
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  // every corner a level can show: the slab, each tile however its piece is turned, and the ghost on it
  function cornersOf(L) {
    var pts = [], f = L.floor;
    [f[0], f[2]].forEach(function (x) { [f[1], f[3]].forEach(function (z) { pts.push([x, -THICK, z], [x, -THICK - SLAB, z]); }); });
    L.pieces.forEach(function (P, p) {
      for (var r = 0; r < (P.turn ? 4 : 1); r++) P.tiles.forEach(function (T) {
        var d = quarter(T[0], T[1], r), x = P.at[0] + d[0], z = P.at[2] + d[1];
        [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { pts.push([x + i, P.at[1], z + j]); }); });
        pts.push([x + 0.5, P.at[1] + 0.8, z + 0.5]);
      });
    });
    return pts;
  }
  // a point of a level, from its middle c, with the diorama turned ang quarter turns clockwise
  function turned(q, c, ang) {
    var a = ang * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a), x = q[0] - c[0], z = q[2] - c[2];
    return [x * cs - z * sn, q[1] - c[1], x * sn + z * cs];
  }
  /* Each level turns about the middle of its slab, at the height that centres its pictures from the four corners, and is
     as big as the frame allows: the frame is the biggest level's pictures, and a smaller level is
     scaled up to fill it (k). FIT: each level's { c, k }; FRAME: half the frame's width and height */
  var FRAME = { w: 0, h: 0 };
  var FIT = (function () {
    var fits = LEVELS.map(function (L) {
      var f = L.floor, c = [(f[0] + f[2]) / 2, 0, (f[1] + f[3]) / 2], w = 0, lo = 1e9, hi = -1e9, pts = cornersOf(L);
      for (var v = 0; v < 4; v++) pts.forEach(function (q) { var t = turned(q, c, v), u = dot(t, UP); w = Math.max(w, Math.abs(dot(t, RIGHT))); lo = Math.min(lo, u); hi = Math.max(hi, u); });
      var ring = Math.sqrt(Math.pow(f[2] - f[0], 2) + Math.pow(f[3] - f[1], 2)) / 2 * REACH;   // the ring's radius
      w = Math.max(w, ring + 0.15); lo = Math.min(lo, -ring * 0.577 - 0.62); hi = Math.max(hi, ring * 0.577 - 0.4);
      c[1] = (lo + hi) / 2 / UP[1];
      return { c: c, w: w, h: (hi - lo) / 2 };
    });
    fits.forEach(function (f) { FRAME.w = Math.max(FRAME.w, f.w); FRAME.h = Math.max(FRAME.h, f.h); });
    fits.forEach(function (f) { f.k = Math.min(FRAME.w / f.w, FRAME.h / f.h, 1.5); });
    return fits;
  })();
  /* The view: the whole of every level, from every corner, in the part of the stage above the view bar. BAR: the least share of the
     stage's height that's left there on a wide screen. On a narrow one the hfov sets the size, and what's left above
     the bar can be as tall as it is wide and no taller (NARROW: that part's height over its width, at most), so a
     picture taller than that asks for more width */
  var BAR = 0.74, NARROW = 1.05;
  var VIEW = { id: 'see', label: 'See it', eye: SEE.map(function (c) { return c * FAR; }), look: [0, 0, 0], deep: DEEP,
    fov: 2 * Math.atan(FRAME.h * 1.05 / BAR / FAR) / D2R, hfov: 2 * Math.atan(Math.max(FRAME.w, FRAME.h * NARROW) * 1.05 / FAR) / D2R };

  /* ---------- Drawing: flat-toned boxes and discs, gathered into one geometry ---------- */
  function Buf() { this.p = []; this.c = []; this.uv = []; this.sides = []; }   // sides: which vertices are toned by where they face (shade()): { at, n, dir, tone }
  Buf.prototype.quad = function (a, b, c, d, col, uv) {   // counter-clockwise seen from outside. uv: its corners' places in the material's picture
    var p = this.p, cl = this.c, t = this.uv, w = uvOf('white', 0, 0), q = uv || [w, w, w, w];
    [0, 1, 2, 0, 2, 3].forEach(function (i) { t.push(q[i][0], q[i][1]); });
    [a, b, c, a, c, d].forEach(function (v) { p.push(v[0], v[1], v[2]); cl.push(col.r, col.g, col.b); });
  };
  // a quad whose tone depends on which way it faces on screen (dir: 0 east, 1 south, 2 west, 3 north, on the diorama itself)
  Buf.prototype.side = function (a, b, c, d, dir, tone, uv) { this.sides.push({ at: this.c.length, n: 6, dir: dir, tone: tone }); this.quad(a, b, c, d, tone.lit ? tone.col : shaded(tone, dir, 0), uv); };
  // a box; cols: { top, e, s, w, n }: a face without a colour is left out; or { top, sides }, a tone for all four sides (tonesOf())
  Buf.prototype.box = function (x0, y0, z0, x1, y1, z1, cols) {
    var self = this, h = y1 - y0;
    function wall(len, i) {   // a side's place in the picture (cols.map: its name), its top edge at the top; neighbouring sides of a post carry on round the corner
      if (!cols.map) return null;
      var o = cols.wrap ? (i % 2) * len : 0;
      return [uvOf(cols.map, o, h), uvOf(cols.map, o + len, h), uvOf(cols.map, o + len, 0), uvOf(cols.map, o, 0)];
    }
    if (cols.top) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], cols.top, cols.mapTop ? [uvOf(cols.mapTop, 0, 0), uvOf(cols.mapTop, 0, z1 - z0), uvOf(cols.mapTop, x1 - x0, z1 - z0), uvOf(cols.mapTop, x1 - x0, 0)] : null);
    [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cols.e, z1 - z0], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cols.s, x1 - x0],
      [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cols.w, z1 - z0], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cols.n, x1 - x0]].forEach(function (w, i) {
      if (cols.sides) self.side(w[0], w[1], w[2], w[3], i, cols.sides, wall(w[5], i));
      if (w[4]) self.quad(w[0], w[1], w[2], w[3], w[4], wall(w[5], i));
    });
  };
  // a flat ring (r0 0: a disc) lying at height y
  Buf.prototype.ring = function (cx, y, cz, r0, r1, col, n) {
    for (var i = 0; i < n; i++) {
      var a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      this.quad([cx + c0 * r0, y, cz - s0 * r0], [cx + c0 * r1, y, cz - s0 * r1], [cx + c1 * r1, y, cz - s1 * r1], [cx + c1 * r0, y, cz - s1 * r0], col);
    }
  };
  // a group's solid meshes in their own plain colours, moved by m (a THREE.Matrix4); outlines and see-through pieces are left out
  Buf.prototype.gather = function (THREE, group, m) {
    var self = this, v = new THREE.Vector3(), c = new THREE.Color();
    group.updateMatrixWorld(true);
    group.traverse(function (o) {
      if (!o.isMesh || o.material.transparent || o.material.side === THREE.BackSide) return;
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = g.attributes.position, k = o.material.vertexColors && g.attributes.color;
      for (var i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(m); self.p.push(v.x, v.y, v.z); self.uv.push(0, 0);
        c.copy(o.material.color); if (k) { c.r *= k.getX(i); c.g *= k.getY(i); c.b *= k.getZ(i); }
        self.c.push(c.r, c.g, c.b);
      }
    });
  };
  Buf.prototype.geometry = function (THREE, lit) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (lit) g.computeVertexNormals();
    return g;
  };
  /* The tones. In the space the stone's picture has the colours (map: the names of its pieces, REG) and a tone says only how light a face is: a tile's
     sides are one tone all round (header); a post's or the slab's run from hi, facing the lower left of the screen, to lo, facing the lower right.
     lit (the hall's model): plain colours, for the lamp to shade. many: how many pictures a tile's top and its channel can take */
  function tonesOf(THREE, pal, lit) {
    var one = new THREE.Color(1, 1, 1);
    function tone(top, groove, side, map) { return lit ? { top: top, groove: groove, side: side } : { top: one, groove: one, side: one, map: map }; }
    function post(col, map, hi, lo) { return lit ? { sides: { col: col, lit: true } } : { map: map, wrap: true, sides: { col: one, hi: hi, lo: lo } }; }
    return {
      floor: lit ? { top: pal.trackFloor, sides: { col: pal.trackFloor, lit: true } } : { top: one, mapTop: 'slab', map: 'slabside', sides: { col: one, hi: 0.76, lo: 0.52 } },
      post: post(pal.trackPost, 'post', 0.86, 0.58), pillar: post(pal.trackBluePost, 'pillar', 0.92, 0.66),
      tile: tone(pal.trackStone, pal.trackGroove, pal.trackSide, { top: 'top', gro: 'gro', side: 'side', many: [4, 4] }),
      turn: tone(pal.trackBlue, pal.trackBlueGroove, pal.trackBlueSide, { top: 'ttop', gro: 'tgro', side: 'tside', many: [2, 2] }),
      knob: pal.hallSun
    };
  }
  // a side's colour with the diorama turned ang quarter turns: by how far it faces the lower left (+z) rather than the lower right (+x)
  function shaded(tone, dir, ang) {
    var a = (dir + ang) * Math.PI / 2, left = Math.sin(a) - Math.cos(a);
    return tone.col.clone().multiplyScalar((tone.hi + tone.lo) / 2 + (tone.hi - tone.lo) / 2 * left);
  }
  function shade(geo, sides, ang) {
    var at = geo.attributes.color, arr = at.array;
    sides.forEach(function (s) { var c = shaded(s.tone, s.dir, ang); for (var i = 0; i < s.n; i++) { arr[s.at + 3 * i] = c.r; arr[s.at + 3 * i + 1] = c.g; arr[s.at + 3 * i + 2] = c.b; } });
    at.needsUpdate = true;
  }
  // one tile, its middle at (cx, cz) and its top at y: a thin slab, its top in nine patches so the channel is part of it. n: which of the stone's
  // pictures it takes, and which of four ways that's turned
  function drawTile(b, cx, y, cz, opens, tone, n) {
    var side = { e: tone.side, s: tone.side, w: tone.side, n: tone.side, map: tone.map && tone.map.side }, i, j;
    b.box(cx - 0.5 + GAP / 2, y - THICK, cz - 0.5 + GAP / 2, cx + 0.5 - GAP / 2, y, cz + 0.5 - GAP / 2, side);
    var xs = [cx - 0.5 + GAP / 2, cx - CH / 2, cx + CH / 2, cx + 0.5 - GAP / 2], zs = [cz - 0.5 + GAP / 2, cz - CH / 2, cz + CH / 2, cz + 0.5 - GAP / 2];
    function open(i, j) { return (i === 1 && j === 1) || (i === 2 && j === 1 && opens.indexOf(E_) >= 0) || (i === 1 && j === 2 && opens.indexOf(S_) >= 0) || (i === 0 && j === 1 && opens.indexOf(W_) >= 0) || (i === 1 && j === 0 && opens.indexOf(N_) >= 0); }
    function at(name, x, z) { var K = 1 / (1 - GAP), u = (x - cx) * K, v = (z - cz) * K, q = quarter(u, v, n % 4); return uvOf(name, q[0] + 0.5, q[1] + 0.5); }
    function patch(x0, z0, x1, z1, col, name, up) { b.quad([x0, y + up, z0], [x0, y + up, z1], [x1, y + up, z1], [x1, y + up, z0], col, name && [at(name, x0, z0), at(name, x0, z1), at(name, x1, z1), at(name, x1, z0)]); }
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      var ch = open(i, j), m = tone.map;
      patch(xs[i], zs[j], xs[i + 1], zs[j + 1], ch ? tone.groove : tone.top, m && (ch ? m.gro + n % m.many[1] : m.top + n % m.many[0]), 0);
      if (!m || !ch) continue;
      // the channel's edges, a darker line where it has a wall
      if (i === 1 && !open(0, j)) cut(xs[1], zs[j], xs[1] + 0.028, zs[j + 1]);
      if (i === 1 && !open(2, j)) cut(xs[2] - 0.028, zs[j], xs[2], zs[j + 1]);
      if (j === 1 && !open(i, 0)) cut(xs[i], zs[1], xs[i + 1], zs[1] + 0.028);
      if (j === 1 && !open(i, 2)) cut(xs[i], zs[2] - 0.028, xs[i + 1], zs[2]);
    }
    function cut(x0, z0, x1, z1) { var c = uvOf('cut', 0, 0), u = 0.002; b.quad([x0, y + u, z0], [x0, y + u, z1], [x1, y + u, z1], [x1, y + u, z0], tone.top, [c, c, c, c]); }
  }
  // a piece's tiles. A turning piece is drawn about its pivot's middle (its mesh turns), or (r given: the hall's model) in place
  function drawPiece(b, L, p, tones, r) {
    var P = L.pieces[p], tone = P.turn ? tones.turn : tones.tile, local = P.turn && r == null;
    P.tiles.forEach(function (T, t) {
      var d = quarter(T[0], T[1], r || 0), opens = T[2].map(function (s) { return (s + (r || 0)) % 4; });
      var cx = local ? d[0] : P.at[0] + d[0] + 0.5, cz = local ? d[1] : P.at[2] + d[1] + 0.5;
      drawTile(b, cx, P.at[1], cz, opens, tone, p * 5 + t * 3 + (P.turn ? 1 : 0));
      if (P.turn && t === 0) b.ring(cx, P.at[1] + 0.004, cz, 0.31, 0.41, tones.knob, 28);
    });
  }
  // what never moves on the diorama: the slab, the posts and the fixed pieces (model: the hall's, which has the blue towers' posts too)
  function drawFixed(b, L, tones, model) {
    var f = L.floor;
    b.box(f[0], -THICK - SLAB, f[1], f[2], -THICK, f[3], tones.floor);
    L.pieces.forEach(function (P, p) {
      if (P.at[1] > 0 && (!P.turn || model)) {
        var T = P.tiles[P.post || 0], cx = P.at[0] + T[0] + 0.5, cz = P.at[2] + T[1] + 0.5;
        b.box(cx - POST / 2, -THICK, cz - POST / 2, cx + POST / 2, P.at[1] - THICK, cz + POST / 2, P.turn ? tones.pillar : tones.post);
      }
      if (!P.turn) drawPiece(b, L, p, tones);
    });
  }
  /* ---------- The stone: one picture holds every surface, painted in code ----------
     REG: where each surface is in it, [x, y, its pixels to a cell]; SIZE: how many cells it covers, if not one by one. The vertex colours then say only
     how light each face is. Each tile has a picture of its own, turned its own way, and nothing in one runs on to the next: a pattern that did would
     break at a join between two heights */
  var ATLAS = 2048, PAD = 16, REG = { white: [2030, 20, 1], cut: [1900, 700, 1], side: [1040, 272, 224], tside: [1296, 272, 224], slab: [16, 528, 128], slabside: [16, 1600, 128], post: [1088, 528, 224], pillar: [1360, 528, 224],
    top0: [16, 16, 224], top1: [272, 16, 224], top2: [528, 16, 224], top3: [784, 16, 224], gro0: [1040, 16, 224], gro1: [1296, 16, 224], gro2: [1552, 16, 224], gro3: [1552, 272, 224],
    ttop0: [16, 272, 224], ttop1: [272, 272, 224], tgro0: [528, 272, 224], tgro1: [784, 272, 224] };
  var SIZE = { side: [1, THICK], tside: [1, THICK], slab: [8, 8], slabside: [8, SLAB], post: [1, 5], pillar: [1, 5] };
  function uvOf(name, u, v) { var r = REG[name]; return [(r[0] + u * r[2]) / ATLAS, 1 - (r[1] + v * r[2]) / ATLAS]; }
  function stonePicture(THREE, pal) {
    var seed = 7;   // its own random numbers: the same picture every time
    function R() { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    function span(a, b) { return a + (b - a) * R(); }
    var P = PAD;
    function css(c) { return '#' + c.getHexString(); }
    function fill(g, w, h, c) { g.fillStyle = c; g.fillRect(-P, -P, w + 2 * P, h + 2 * P); }
    function cloud(g, w, h, c, size, alpha) {   // soft uneven patches about size px across
      var nx = Math.max(3, Math.ceil((w + 2 * P) / size)), ny = Math.max(3, Math.ceil((h + 2 * P) / size)), k = document.createElement('canvas'); k.width = nx; k.height = ny;
      var x = k.getContext('2d'); x.fillStyle = c;
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) { x.globalAlpha = R() * R(); x.fillRect(i, j, 1, 1); }
      g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(k, -P, -P, w + 2 * P, h + 2 * P); g.restore();
    }
    function speck(g, w, h, c, per, r0, r1, alpha) {   // per: how many in 100 × 100 px
      g.save(); g.fillStyle = c;
      for (var n = (w + 2 * P) * (h + 2 * P) / 1e4 * per; n > 0; n--) { g.globalAlpha = alpha * span(0.4, 1); g.beginPath(); g.ellipse(span(-P, w + P), span(-P, h + P), span(r0, r1), span(r0, r1), span(0, 3), 0, 7); g.fill(); }
      g.restore();
    }
    function crack(g, x, y, a, len, wob, c, width, alpha) {
      g.save(); g.strokeStyle = c; g.globalAlpha = alpha; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
      for (var d = 0; d < len; d += 9) { a += span(-wob, wob); x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
      g.lineWidth = width; g.stroke(); g.restore();
    }
    function edge(g, w, h, c, width, alpha) { g.save(); g.strokeStyle = c; g.globalAlpha = alpha; g.lineWidth = width * 2; g.strokeRect(0, 0, w, h); g.restore(); }
    function chips(g, w, h, c, n) {   // worn bites along the edges
      g.save(); g.fillStyle = c;
      for (; n > 0; n--) { var t = span(0.05, 0.95), s = Math.floor(R() * 4), x = s < 2 ? t * w : (s - 2) * w, y = s < 2 ? s * h : t * h, r = span(4, 11); g.globalAlpha = span(0.4, 0.8); g.beginPath(); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.28, q = r * span(0.6, 1.2); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
      g.restore();
    }
    function block(g, x, y, w, h, line, gap, tint) {   // one block, a little lighter or darker than the rest, in its joint
      g.save(); g.globalAlpha = tint * R(); g.fillStyle = R() < 0.5 ? 'black' : 'white'; g.fillRect(x, y, w, h); g.restore();
      g.save(); g.strokeStyle = line; g.lineWidth = gap; g.strokeRect(x, y, w, h); g.restore();
    }
    function blocks(g, w, h, bw, bh, line, gap, tint) {   // coursed blocks, a light edge along the top of each
      for (var y = 0, row = 0; y < h + P; y += bh, row++) for (var x = -(row % 2) * bw / 2; x < w + P; x += bw) {
        block(g, x, y, bw, bh, line, gap, tint);
        g.save(); g.globalAlpha = 0.28; g.strokeStyle = 'white'; g.lineWidth = gap * 0.5; g.beginPath(); g.moveTo(x + gap, y + gap * 1.1); g.lineTo(x + bw - gap, y + gap * 1.1); g.stroke(); g.restore();
      }
    }
    function flags(g, w, h, n, line, gap, tint) {   // paving of uneven slabs, about n px each
      for (var y = 0; y < h;) {
        var rh = Math.round(n * span(0.75, 1.15)), x = -n * R();
        if (h - y - rh < n * 0.5) rh = h - y;
        while (x < w) { var rw = Math.round(n * span(0.8, 1.7)); block(g, x, y, rw, rh, line, gap, tint); x += rw; }
        y += rh;
      }
    }
    function rough(g, w, h, dark, light, k) { cloud(g, w, h, dark, 60, 0.35 * k); cloud(g, w, h, light, 34, 0.4 * k); speck(g, w, h, dark, 26, 0.6, 1.8, 0.3 * k); speck(g, w, h, light, 20, 0.6, 1.6, 0.45 * k); }

    // a tile's top, the floor of its channel, its sides; a post's courses
    function top(c, d, l) { return function (g, w, h, i) { fill(g, w, h, c); rough(g, w, h, d, l, 1); if (i % 2) crack(g, span(0, w), 0, 1.5, span(60, 150), 0.5, d, 1.8, 0.55); edge(g, w, h, l, 7, 0.55); edge(g, w, h, d, 2.5, 0.45); chips(g, w, h, d, 3); }; }
    function low(c, d, l) { return function (g, w, h) { fill(g, w, h, c); cloud(g, w, h, d, 40, 0.5); speck(g, w, h, d, 30, 0.7, 2.2, 0.35); speck(g, w, h, l, 10, 0.6, 1.6, 0.3); }; }
    function thin(c, d, per) { return function (g, w, h) { fill(g, w, h, c); speck(g, w, h, d, per, 0.6, 1.6, 0.4); }; }
    function wall(c, d, l, line) { return function (g, w, h) { fill(g, w, h, c); rough(g, w, h, d, l, 1); blocks(g, w, h, w / 2, h / 5 * 0.36, line, 5, 0.16); }; }
    var d = css(pal.trackStoneDark), l = css(pal.trackStoneLight), bd = css(pal.trackBlueDark), bl = css(pal.trackBlueLight), slab = css(pal.trackFloor), joint = css(pal.trackFloorLine);
    var how = {
      top: top(css(pal.trackStone), d, l), gro: low(css(pal.trackGroove), d, l), side: thin(css(pal.trackSide), d, 20), post: wall(css(pal.trackPost), d, l, css(pal.trackPostLine)),
      ttop: top(css(pal.trackBlue), bd, bl), tgro: low(css(pal.trackBlueGroove), bd, bl), tside: thin(css(pal.trackBlueSide), bd, 14), pillar: wall(css(pal.trackBluePost), bd, bl, css(pal.trackBluePostLine)),
      slab: function (g, w, h) { fill(g, w, h, slab); rough(g, w, h, d, l, 0.8); flags(g, w, h, 150, joint, 4, 0.16); for (var i = 0; i < 9; i++) crack(g, span(0, w), span(0, h), span(0, 6), span(50, 160), 0.6, joint, 1.6, 0.6); },
      slabside: function (g, w, h) { fill(g, w, h, slab); rough(g, w, h, d, l, 1); blocks(g, w, h, 96, 32, joint, 3, 0.18); }
    };
    var c = document.createElement('canvas'), x;
    c.width = c.height = ATLAS; x = c.getContext('2d');
    x.fillStyle = 'white'; x.fillRect(0, 0, ATLAS, ATLAS);
    Object.keys(REG).forEach(function (name) {
      if (name === 'white') return;
      var r = REG[name], s = SIZE[name] || [1, 1], w = s[0] * r[2], h = s[1] * r[2], n = /\d$/.exec(name);
      if (name === 'cut') { x.fillStyle = css(pal.trackCut); x.fillRect(r[0] - 12, r[1] - 12, 24, 24); return; }
      x.save(); x.beginPath(); x.rect(r[0] - PAD, r[1] - PAD, w + 2 * PAD, h + 2 * PAD); x.clip(); x.translate(r[0], r[1]);   // painted PAD px past its edges, so that none shows a neighbour's colour
      how[name.replace(/\d$/, '')](x, w, h, n ? +n[0] : 0);
      x.restore();
    });
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  /* ---------- The ghost and its lantern ----------
     The ghost: a sheet over a head (a dome that flares to a wavy hem), a face, two feet; unlit, with a dark outline (the same shape a little
     bigger, seen from inside). It looks the way +z goes. few: the hall's model, with fewer faces */
  var GHOST = { h: 0.78, r: 0.27, hem: 0.29, foot: 0.13 };   // its height, its head's radius, the hem's, and how far the hem hangs off the ground
  function sheet(THREE, pal, few, fat) {   // fat: how much bigger all round (the outline)
    var NU = few ? 28 : 48, NV = few ? 10 : 22, p = [], c = [], ix = [], col = new THREE.Color(), i, j;
    for (j = 0; j <= NV; j++) for (i = 0; i <= NU; i++) {
      var v = j / NV, a = i / NU * 2 * Math.PI, r, y, dome = 0.45, k;
      if (v < dome) { k = v / dome * Math.PI / 2; r = GHOST.r * Math.sin(k); y = GHOST.h - GHOST.r + GHOST.r * Math.cos(k); }
      else { k = (v - dome) / (1 - dome); r = GHOST.r + (GHOST.hem - GHOST.r) * k * k; y = (GHOST.h - GHOST.r) * (1 - k) + GHOST.foot * k; }
      var d = v < dome ? 0 : (v - dome) / (1 - dome), w = Math.cos(a * 7);   // the folds deepen toward the hem
      r += 0.026 * d * d * w; y += 0.022 * d * d * d * w;
      var n = r + (fat || 0) * (v < 0.05 ? v / 0.05 : 1), up = (fat || 0) * (v < dome ? Math.cos(v / dome * Math.PI / 2) : -0.7 * d);
      p.push(Math.sin(a) * n, y + up, Math.cos(a) * n);
      col.copy(pal.ghost).lerp(pal.ghostLow, Math.pow(v, 1.7)).lerp(pal.ghostFold, d * d * Math.max(0, -w) * 0.75);
      c.push(col.r, col.g, col.b);
    }
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { var q = j * (NU + 1) + i; ix.push(q, q + NU + 1, q + 1, q + 1, q + NU + 1, q + NU + 2); }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
    return g;
  }
  function paint(THREE, o) { o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
  function egg(THREE, m, few, at, size) { var o = new THREE.Mesh(new THREE.SphereGeometry(1, few ? 8 : 16, few ? 6 : 12), m); o.position.fromArray(at); o.scale.fromArray(size); return o; }
  function makeGhost(THREE, pal, few) {
    var root = new THREE.Group(), body = new THREE.Group(), feet = [], R = GHOST.r, y = 0.53;
    var cloth = paint(THREE, { vertexColors: true, side: THREE.DoubleSide }), line = paint(THREE, { color: pal.ghostLine, side: THREE.BackSide });
    var eye = paint(THREE, { color: pal.ghostEye }), blush = paint(THREE, { color: pal.ghostBlush }), shoe = paint(THREE, { color: pal.ghostFeet }), glint = paint(THREE, { color: 0xffffff });
    root.add(body);
    body.add(new THREE.Mesh(sheet(THREE, pal, few), cloth), new THREE.Mesh(sheet(THREE, pal, few, 0.02), line));
    [-1, 1].forEach(function (s) {
      function on(m, a, up, out, size) { var o = egg(THREE, m, few, [Math.sin(a) * (R + out), up, Math.cos(a) * (R + out)], size); o.rotation.y = a; body.add(o); return o; }
      on(eye, s * 0.37, y, 0, [0.036, 0.058, 0.02]);
      on(glint, s * 0.37, y + 0.022, 0.017, [0.011, 0.014, 0.007]).position.x -= 0.008;
      on(blush, s * 0.72, y - 0.085, 0, [0.038, 0.022, 0.012]);
      var f = new THREE.Group();
      f.add(egg(THREE, shoe, few, [0, 0, 0], [0.066, 0.055, 0.09]), egg(THREE, line, few, [0, 0, 0], [0.084, 0.073, 0.108]));
      f.position.set(s * 0.105, 0.06, 0.2); root.add(f); feet.push(f);
    });
    var shade = new THREE.Mesh(new THREE.CircleGeometry(0.31, 32), paint(THREE, { color: pal.gallery, transparent: true, opacity: 0.28, depthWrite: false }));
    shade.rotation.x = -Math.PI / 2; shade.position.y = 0.012; root.add(shade);
    return { root: root, body: body, feet: feet, cloth: cloth, shade: shade };
  }
  // the lantern: open is the side it's entered from, which has no bar. light(k): 0 cold to 1 lit
  function makeLantern(THREE, pal, few, open) {
    var root = new THREE.Group(), brass = paint(THREE, { color: pal.lantern }), dark = paint(THREE, { color: pal.lanternDark }), inside = paint(THREE, { color: pal.lanternInside });
    function cyl(r0, r1, h, y, m, n) { var o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, few ? Math.min(n || 16, 6) + 6 : n || 32), m); o.position.y = y; root.add(o); return o; }
    cyl(0.33, 0.36, 0.05, 0.035, brass); cyl(0.36, 0.38, 0.02, 0.01, dark); cyl(0.29, 0.29, 0.004, 0.064, inside);
    for (var s = 0; s < 4; s++) if (s !== open) { var bar = cyl(0.02, 0.02, 0.64, 0.38, dark, 10); bar.position.x = DX[s] * 0.3; bar.position.z = DZ[s] * 0.3; }
    cyl(0.31, 0.33, 0.035, 0.71, dark); cyl(0.11, 0.31, 0.15, 0.8, brass); cyl(0.1, 0.11, 0.05, 0.9, dark); cyl(0.02, 0.12, 0.06, 0.95, brass);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.017, few ? 5 : 8, few ? 12 : 28), dark);
    ring.position.y = 1.05; root.add(ring);
    if (few) return { root: root };
    var glass = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.64, 32, 1, true), paint(THREE, { color: pal.lanternGlass, transparent: true, opacity: 0.22, depthWrite: false }));
    glass.position.y = 0.38; glass.renderOrder = 12; root.add(glass);
    var cv = document.createElement('canvas'), x = cv.getContext('2d');
    cv.width = cv.height = 128;
    var gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.35, 'rgba(255,255,255,.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: pal.lanternWarm, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
    halo.scale.set(2.5, 2.5, 1); halo.renderOrder = 9; root.add(halo);
    return { root: root, halo: halo, ring: ring, light: function (k) {
      halo.material.opacity = 0.85 * k; glass.material.color.copy(pal.lanternGlass).lerp(pal.lanternWarm, k);
      brass.color.copy(pal.lanternCold).lerp(pal.lantern, k); dark.color.copy(pal.lanternDarkCold).lerp(pal.lanternDark, k); inside.color.copy(pal.lanternInside).lerp(pal.lanternInsideLit, k);
    } };
  }

  /* ---------- The gold arrows that say what turns ----------
     Each is one mesh with a colour of its own, so that it can light up alone (signs()) */
  // round a blue tower, rising clockwise seen from above, the way a click turns it. h: the tower's height; angle 0 faces the viewer
  function spiral(THREE, pal, h) {
    var R = 0.43, FROM = 1.15, SWEEP = 2 * Math.PI + 1.75, RISE = Math.min(0.95, h - 0.75), y0 = (h - RISE) / 2 - 0.16, HEAD = 0.115, HALF = 0.066, WIDE = 0.2;
    var ks = [], p = [], ix = [], i;   // ks: [how far along, half the band's width there]
    for (i = 0; i <= 64; i++) ks.push([i / 64 * (1 - HEAD), HALF]);
    for (i = 0; i <= 8; i++) ks.push([1 - HEAD + HEAD * i / 8, WIDE * (1 - i / 8)]);
    ks.forEach(function (k) { [-1, 1].forEach(function (s) { var a = FROM - SWEEP * k[0]; p.push(Math.sin(a) * R, y0 + RISE * k[0] + s * k[1], Math.cos(a) * R); }); });
    for (i = 0; i < ks.length - 1; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    return new THREE.Mesh(g, paint(THREE, { color: pal.trackSign.clone(), side: THREE.DoubleSide }));
  }
  // a flat piece along a circle round the slab, at the height of its sides' middle. ks: [angle from the front, half its width there]; th: its thickness
  function onCircle(THREE, pal, R, ks, th) {
    var p = [], c = [], y = -SLAB / 2, t = y + th, dir = ks[ks.length - 1][0] > ks[0][0] ? 1 : -1;
    function edge(k, s) { var r = R + s * k[1]; return [Math.sin(k[0]) * r, Math.cos(k[0]) * r]; }
    function quad(a, b, d, f, tone) { [a, b, d, a, d, f].forEach(function (v) { p.push(v[0], v[1], v[2]); c.push(tone, tone, tone); }); }
    for (var i = 0; i < ks.length - 1; i++) {
      var o0 = edge(ks[i], 1), o1 = edge(ks[i + 1], 1), n0 = edge(ks[i], -1), n1 = edge(ks[i + 1], -1);
      quad([o0[0], t, o0[1]], [o1[0], t, o1[1]], [n1[0], t, n1[1]], [n0[0], t, n0[1]], 1);
      [[o0, o1, 1], [n0, n1, -1]].forEach(function (w) {   // its sides, darker, by which way they face
        var dx = w[1][0] - w[0][0], dz = w[1][1] - w[0][1], l = Math.hypot(dx, dz);
        if (l > 1e-6) quad([w[0][0], y, w[0][1]], [w[1][0], y, w[1][1]], [w[1][0], t, w[1][1]], [w[0][0], t, w[0][1]], 0.52 + 0.13 * dz / l * w[2] * dir);
      });
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return new THREE.Mesh(g, paint(THREE, { color: pal.trackSign.clone(), vertexColors: true, side: THREE.DoubleSide }));
  }
  // the ring the diorama turns in. d: from the slab's middle to a corner
  function hoop(THREE, pal, d) { var ks = [], i; for (i = 0; i <= 144; i++) ks.push([-Math.PI + 2 * Math.PI * i / 144, 0.025]); return onCircle(THREE, pal, d * REACH, ks, 0.012); }
  // an arrowhead on it. s: by the left (-1) or the right (1) corner; f: the one nearer the viewer (1) or the farther (-1)
  function arrowhead(THREE, pal, d, s, f) {
    var R = d * REACH, A = s * Math.PI / 2, to = -s * f, a = 1.45 / R, HEAD = 0.78 / R;
    return onCircle(THREE, pal, R, [[A + to * a, 0], [A + to * a, 0.3], [A + to * (a + HEAD), 0]], 0.045);
  }

  M.exhibit({
    id: ID,
    title: 'Impossible track',
    fox: 'There’s a little ghost in one of these alcoves who can’t find the way home to its lantern.',
    room: 'expectations',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    puzzle: true,
    terms: ['top-down-processing', 'interposition', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.B.2'],
    track: { levels: LEVELS, prove: prove, board: board, next: next, isGoal: isGoal, walk: walk, start: startOf },   // the layout and its rules, for scripted checks
    hint: {
      keys: 'Track: click or drag to turn it, or press the left or right arrow key. Click or drag a blue tower to turn just that tower. Space sets the ghost walking.',
      touch: 'Track: tap or drag to turn it. Tap or drag a blue tower to turn just that tower.',
      pieces: false
    },
    placard: {
      goal: 'Get the little ghost home to its lantern, on three tracks, one after another.\n\nTurn the whole track to see it from another corner: click or drag beside it, press Turn left or Turn right, or use the left and right arrow keys. Go sends the ghost along the track as far as it can walk.\n\nThe second and third tracks have blue towers that also turn by themselves: click or drag one, or Tab to it and press the left or right arrow key.',
      goalOnly: true,
      saw: 'A ghost walking home along a stone track. Pieces that stood well apart joined into one track when you turned it to the right corner, and came apart again as you turned on. The ghost crossed every join without a jump.\n\nOn the last track it started on top of a tower and finished at that tower’s foot, though every stretch it walked looked flat.',
      why: 'The pieces never touched. They stand at different heights, with open air between them, and each join works from only one of the four corners.\n\nFrom that corner, nothing tells you that the two ends are at different heights. Two depth cues usually would. Farther things look smaller, and parallel edges seem to draw together in the distance (linear perspective), but this view is drawn from so far away that a far piece is as big as a near one. And a nearer thing covers part of whatever is behind it (interposition), but nothing covers any part of a join.\n\nSo your brain goes by what it knows about tracks: edges that meet belong to one path (top-down processing). The towers tell you the pieces are at different heights. The track tells you it’s flat. You can see both, and they can’t both be true.',
      tryThis: 'Line up a join, then drag the track slowly and watch the join open.\n\nOn the third track, one join holds from every corner. To find it, turn the second blue tower the ghost comes to so that its platform points at the short track beside it. Those two really do touch. Where does that way lead?'
    },
    views: [VIEW],

    // the small model: level 3 as it starts, tipped up toward the ring on a round plate and turning about its own upright; one lit
    // mesh (the plate and the prop under it are part of the pedestal's dark stone)
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, L = LEVELS[2], b = new Buf(), tones = tonesOf(THREE, ctx.pal, true), f = L.floor, s0 = startOf(L);
      var S = 0.066, TIP = 30 * D2R, reach = Math.sqrt(Math.pow(f[2] - f[0], 2) + Math.pow(f[3] - f[1], 2)) / 2 * S;   // from the slab's middle to its corners
      var R = 0.2, PLATE = 0.03, sin = Math.sin(TIP), cos = Math.cos(TIP), lift = reach * sin + 0.012, z0 = 0.03;   // the plate's radius and thickness; the height of the middle of the slab's underside
      drawFixed(b, L, tones, true);
      L.pieces.forEach(function (P, p) { if (P.turn) drawPiece(b, L, p, tones, P.r); });
      [[L.start, makeGhost(THREE, ctx.pal, true)], [L.goal, makeLantern(THREE, ctx.pal, true, L.pieces[L.goal[0]].tiles[L.goal[1]][2][0])]].forEach(function (o) {
        var q = place(L, s0.rs, 0, o[0][0], o[0][1]);
        if (o[0] === L.start) o[1].root.rotation.y = Math.PI / 4 + L.view * Math.PI / 2;   // it starts out looking at the ring
        b.gather(THREE, o[1].root, new THREE.Matrix4().makeTranslation(q.x + 0.5, q.y, q.z + 0.5));
      });
      var g = b.geometry(THREE, true);
      g.translate(-(f[0] + f[2]) / 2, THICK + SLAB, -(f[1] + f[3]) / 2);
      var mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'impossible-track-model';
      function turnTo(a) { mesh.rotation.set(TIP, a, 0); }   // about its own upright first, then tipped
      mesh.scale.setScalar(S); turnTo(-Math.PI / 4 - L.view * Math.PI / 2);
      mesh.position.set(0, lift, z0);
      k.place(mesh);
      var plate = new THREE.CylinderGeometry(R, R, PLATE, 32);
      plate.translate(0, -PLATE / 2 - 0.002, 0); plate.rotateX(TIP); plate.translate(0, lift, z0);
      k.add(plate, k.mat.stoneDark, { shadow: false });
      var h = lift - PLATE / cos;   // the plate's underside, over the middle
      k.box(0, h / 2, z0, 0.1, h, 0.1, k.mat.stoneDark, { collide: false, shadow: false });
      ctx.animate(function (t) { turnTo(-Math.PI / 4 - L.view * Math.PI / 2 + t * 0.25); });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, tones = tonesOf(THREE, pal, false);
      var flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, map: stonePicture(THREE, pal) });
      var unseen = new THREE.MeshBasicMaterial({ visible: false });
      var focusMat = new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false });

      // every level, built now (they're small) and shown one at a time: root turns about the slab's middle, body holds the
      // level in its own coordinates (LEVELS')
      var levels = LEVELS.map(function (L, i) {
        var root = new THREE.Group(), body = new THREE.Group(), c = FIT[i].c, b = new Buf(), turners = [];
        root.scale.setScalar(FIT[i].k); body.position.set(-c[0], -c[1], -c[2]); root.add(body);
        drawFixed(b, L, tones);
        var geo = b.geometry(THREE);
        body.add(new THREE.Mesh(geo, flat));
        L.pieces.forEach(function (P, p) {
          if (!P.turn) return;
          var g = new THREE.Group(), pb = new Buf(), n = P.tiles.length - 1;
          pb.box(-POST / 2, -THICK, -POST / 2, POST / 2, P.at[1] - THICK, POST / 2, tones.pillar);
          drawPiece(pb, L, p, tones);
          g.position.set(P.at[0] + 0.5, 0, P.at[2] + 0.5);
          var pgeo = pb.geometry(THREE), sign = spiral(THREE, pal, P.at[1]), hold = new THREE.Mesh(new THREE.BoxGeometry(1.05, P.at[1], 1.05), unseen);
          hold.position.y = P.at[1] / 2 - THICK;
          sign.position.copy(g.position); sign.position.y = -THICK; body.add(sign);
          g.add(new THREE.Mesh(pgeo, flat), hold);
          // what the pointer picks: a box round the arm, bigger than the tiles
          var grip = new THREE.Mesh(new THREE.BoxGeometry(n + 1.5, 0.9, 1.5), unseen);
          grip.position.set(n / 2, P.at[1] + 0.15, 0);
          var fb = new Buf(); fb.ring(0, P.at[1] + 0.012, 0, 0.5, 0.64, { r: 1, g: 1, b: 1 }, 36);
          var focus = new THREE.Mesh(fb.geometry(THREE), focusMat);
          focus.visible = false;
          g.add(grip, focus);
          g.userData = { sign: sign, geo: pgeo, sides: pb.sides, p: p, ang: P.r, from: P.r, to: P.r, t: 1, focus: focus };
          body.add(g); turners.push(g);
        });
        // the ring and its arrowheads: they lie still while the diorama turns in them
        var still = new THREE.Group(), d = Math.sqrt(Math.pow(L.floor[2] - L.floor[0], 2) + Math.pow(L.floor[3] - L.floor[1], 2)) / 2;
        var arrows = [[-1, 1], [-1, -1], [1, 1], [1, -1]].map(function (w) { var m = arrowhead(THREE, pal, d, w[0], w[1]); m.userData.way = w[0] * w[1]; m.userData.at = w; return m; });   // way: which way a click by it turns the diorama
        still.add(hoop(THREE, pal, d)); arrows.forEach(function (m) { still.add(m); });
        still.scale.setScalar(FIT[i].k); still.position.y = (-c[1] - THICK - SLAB / 2) * FIT[i].k; still.rotation.y = Math.PI / 4;
        still.visible = false; sc.add(still);
        root.visible = false;
        sc.add(root);
        return { still: still, arrows: arrows, L: L, root: root, body: body, turners: turners, k: FIT[i].k, geo: geo, sides: b.sides };
      });

      // the ghost stands on the diorama (load() moves it to the level's body); foot: where, before front(); yaw: the way it looks; puzzled, glow: 1 to 0, 0 to 1
      var ghost = makeGhost(THREE, pal), figure = ghost.root, foot = new THREE.Vector3(), yaw = 0, puzzled = 0, glow = 0;
      var lamps = LEVELS.map(function (L, i) {
        var o = makeLantern(THREE, pal, false, L.pieces[L.goal[0]].tiles[L.goal[1]][2][0]);
        levels[i].body.add(o.root);
        return o;
      });

      // the fade between levels (and between corners under reduced motion): a sphere of the gallery's dark round everything, drawn last
      var curtain = new THREE.Mesh(new THREE.SphereGeometry(DEEP * 0.8, 24, 16), new THREE.MeshBasicMaterial({ color: pal.gallery, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      curtain.renderOrder = 1000; curtain.visible = false;
      sc.add(curtain);

      var st = { level: 0, v: 0, rs: [], walker: null, done: LEVELS.map(function () { return false; }) };
      var spin = { ang: 0, from: 0, to: 0, t: 1 };   // the diorama, in quarter turns clockwise seen from above
      var run = null;        // the ghost walking: { path, t, s, side, dur }
      var settling = null;   // the ghost in its lantern, before the level is over: { t }
      var bump = null;       // the ghost stepping toward where it can't walk: { t, side }
      var swap = null;       // a change in the dark: { act, t, phase: "wait" | "out" | "in" }
      var queued = false;    // Go pressed while something was still turning
      var later = 0;         // a turn of the diorama pressed while it couldn't turn
      // a press or a drag: { g (the blue tower it began on, or null), px, moved, base }; on a tower also turned (quarter turns so far), arm (whether it's held
      // by its platform) and last (the pointer's angle round its post)
      var held = null;
      var over = { g: null, at: null };    // what the pointer is over: a blue tower, or by which arrowhead (wayAt())
      var clicked = { what: null, at: 0 }; // the last click that counted (again())
      var msg = '', ui = {}, proof = null;
      var _p = new THREE.Vector3(), _plane = new THREE.Plane(), _hit = new THREE.Vector3(), _mid = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
      function lv() { return levels[st.level]; }
      function ease(k) { return 1 - Math.pow(1 - k, 3); }
      function turnerOf(p) { return lv().turners.filter(function (g) { return g.userData.p === p; })[0] || null; }
      function dragging() { return !!held && !held.g && held.moved > 8; }
      function settled() { return spin.t >= 1 && !dragging(); }
      function turning() { return !settled() || !!(held && held.g && held.moved > 8) || lv().turners.some(function (g) { return g.userData.t < 1; }); }
      function locked() { return !!(run || settling || swap); }

      // the middle of a tile's top on the diorama (the body's coordinates), with its piece wherever its turn has got to
      function topOf(p, t, out) {
        var P = lv().L.pieces[p], g = P.turn ? turnerOf(p) : null, T = P.tiles[t];
        if (!g) return out.set(P.at[0] + T[0] + 0.5, P.at[1], P.at[2] + T[1] + 0.5);
        var a = g.userData.ang * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        return out.set(g.position.x + T[0] * c - T[1] * s, P.at[1], g.position.z + T[0] * s + T[1] * c);
      }
      // moved toward the eye along the line of sight until its foot is KEEP up: the same picture, in front of the whole track
      function front(o, on) {
        if (!on) return;
        var d = quarter(1, 1, (4 - st.v) % 4), n = KEEP - o.position.y;
        o.position.x += d[0] * n; o.position.z += d[1] * n; o.position.y += n;
      }
      function placeGhost() {
        var L = lv().L, b = board(L, st.rs, st.v), lamp = lamps[st.level], back = quarter(1, 1, (4 - st.v) % 4);
        topOf(L.goal[0], L.goal[1], lamp.root.position); front(lamp.root, settled() && plain(b, L.goal[0], L.goal[1]));
        lamp.halo.position.set(-back[0] * 0.6, -0.2, -back[1] * 0.6);   // behind the lantern on the line of sight: 0.4 up, 0.6 back
        ghost.body.rotation.set(0, 0, 0); ghost.body.position.set(0, 0, 0); figure.scale.setScalar(1); ghost.shade.visible = true;
        ghost.feet.forEach(function (o) { o.position.y = 0.06; o.position.z = 0.2; });
        if (run) {
          var n = run.path.length - 1, s = n * Math.min(1, run.t), i = Math.min(n - 1, Math.floor(s)), f = s - i;
          var side = run.path[i + 1].side, on = f < 0.5 ? i : i + 1, off = f < 0.5 ? f : f - 1;
          topOf(run.path[on].p, run.path[on].t, _p);
          foot.set(_p.x + DX[side] * off, _p.y, _p.z + DZ[side] * off);
          run.s = s; run.side = side;
          var w = s * Math.PI * 2;   // two steps to a tile
          ghost.body.rotation.z = 0.11 * Math.sin(w); ghost.body.rotation.x = 0.06; ghost.body.position.y = 0.03 * Math.abs(Math.cos(w));
          ghost.feet.forEach(function (o, j) { var q = w + (j ? Math.PI : 0); o.position.z = 0.1 + 0.11 * Math.cos(q); o.position.y = 0.06 + 0.05 * Math.max(0, -Math.sin(q)); });
          figure.position.copy(foot);
          if (won(L, st.walker) && s > n - 0.95) enter(Math.min(1, (s - n + 0.95) / 0.55));
          front(figure, true);
          return;
        }
        topOf(st.walker.p, st.walker.t, foot);
        if (bump) { var o = Math.sin(Math.PI * Math.min(1, bump.t)) * 0.09; foot.x += DX[bump.side] * o; foot.z += DZ[bump.side] * o; }
        figure.position.copy(foot);
        if (puzzled > 0) ghost.body.rotation.z = 0.24 * Math.sin(Math.PI * Math.min(1, puzzled));
        if (won(L, st.walker)) enter(1);
        front(figure, settled() && plain(b, st.walker.p, st.walker.t));
      }
      function enter(k) { figure.scale.setScalar(1 - (1 - IN) * k); figure.position.y += 0.06 * k; ghost.shade.visible = k < 0.5; }   // into the lantern: a little smaller, up on its base
      function puzzle() { if (!sctx.reduced()) puzzled = 1; }   // its head to one side
      // which way it looks (the body's coordinates): where it walks, and at you when it stands. No dt: at once
      function look(dt) {
        var to = run && run.side != null ? Math.atan2(DX[run.side], DZ[run.side]) : Math.PI / 4 + spin.ang * Math.PI / 2;
        var d = Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw));
        yaw += dt == null || !run && turning() ? d : d * Math.min(1, dt * 11);
        figure.rotation.y = yaw;
      }
      function placePieces() {
        lv().turners.forEach(function (g) {
          var u = g.userData, a = u.ang + spin.ang;
          g.rotation.y = -u.ang * Math.PI / 2;
          u.sign.rotation.y = Math.PI / 4 + spin.ang * Math.PI / 2;   // the spiral always shows you the same side
          if (u.shown !== a) { u.shown = a; shade(u.geo, u.sides, a); }
        });
      }
      // where a ray meets the ring's plane: by which side corner (s: -1 left, 1 right), on the viewer's side of it (f: 1) or not (-1), and which way a click
      // there turns the diorama, as the arrowhead there points (turn, as spinBy()'s n). null: nowhere
      function wayAt(ray) {
        _plane.setComponents(0, 1, 0, -lv().still.position.y);
        if (!ray || !ray.intersectPlane(_plane, _hit)) return null;
        var s = _hit.x - _hit.z < 0 ? -1 : 1, f = _hit.x + _hit.z < 0 ? -1 : 1;
        return { s: s, f: f, turn: s * f };
      }
      // the arrows, lit while the pointer, the keyboard or a turn is on what they turn
      function signs(dt) {
        function to(m, on) { var u = m.userData; u.k = (u.k || 0) + ((on ? 1 : 0) - (u.k || 0)) * Math.min(1, dt * 14); m.material.color.copy(pal.trackSign).lerp(pal.trackSignLit, u.k); }
        lv().turners.forEach(function (g) { var u = g.userData; to(u.sign, over.g === g || u.focus.visible || u.t < 1 || !!held && held.g === g); });
        var way = spin.t < 1 && !dragging() ? (spin.to > spin.from ? 1 : -1) : 0, o = over.at;
        lv().arrows.forEach(function (m) { var u = m.userData; to(m, dragging() || way === u.way || !way && !!o && o.s === u.at[0] && o.f === u.at[1]); });
      }
      function again(what) { var t = performance.now(), yes = clicked.what === what && t - clicked.at < TWICE; if (!yes) clicked = { what: what, at: t }; return yes; }   // the second click of a double one
      function placeAll() {
        var o = lv(), a = -spin.ang * Math.PI / 2;
        if (o.root.rotation.y !== a || o.shown !== spin.ang) { o.root.rotation.y = a; o.shown = spin.ang; shade(o.geo, o.sides, spin.ang); }
        placePieces(); placeGhost();
      }

      function load(i) {
        var s0 = startOf(LEVELS[i]);
        st.level = i; st.v = s0.v; st.rs = s0.rs; st.walker = s0.walker;
        run = settling = bump = null; queued = false; later = 0; held = null; msg = '';
        spin.ang = spin.from = spin.to = s0.v; spin.t = 1;
        levels.forEach(function (o, j) { o.root.visible = o.still.visible = j === i; });
        lv().body.add(figure);
        lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.from = u.to = st.rs[u.p]; u.t = 1; });
        puzzled = 0; glow = 0; lamps[i].light(0); over.g = over.at = null;
        look(); placeAll(); refresh();
      }
      function refresh() {
        // (once the Level control is there it says which level this is)
        if (ui.read) ui.read.textContent = ui.levels ? msg : 'Level ' + (st.level + 1) + ' / ' + LEVELS.length + (msg ? ' · ' + msg : '');
        if (ui.levels) ui.levels.forEach(function (b, j) { b.setAttribute('aria-pressed', j === st.level ? 'true' : 'false'); });
      }
      function say(text) { msg = text; refresh(); }
      function dark(act, wait) { swap = { act: act, t: 0, phase: wait ? 'wait' : 'out' }; }

      // the diorama on to the corner n quarter turns clockwise from the nearest one (0: settling there after a drag)
      function spinBy(n) {
        if (locked()) { later = n; return; }
        var to = (held || spin.t >= 1 ? Math.round(spin.ang) : spin.to) + n;
        bump = null; if (((to % 4) + 4) % 4 !== st.v) say('');
        function there() { st.v = ((to % 4) + 4) % 4; }
        if (sctx.reduced()) { if (n) dark(function () { there(); spin.ang = spin.from = spin.to = to; spin.t = 1; placeAll(); }); return; }
        there();
        spin.from = spin.ang; spin.to = to; spin.t = Math.abs(to - spin.ang) < 1e-6 ? 1 : 0;
      }
      // a quarter turn of a blue tower (dir 1: clockwise seen from above), carrying the ghost if it's on it
      function turn(g, dir) {
        if (locked() || !g) return false;
        var u = g.userData;
        st.rs[u.p] = (st.rs[u.p] + dir + 4) % 4;
        u.from = u.ang; u.to += dir; u.t = 0;
        if (sctx.reduced()) { u.ang = u.to; u.t = 1; placeAll(); }
        bump = null; say('');
        return true;
      }
      function go() {
        var L = lv().L, path = walk(L, st.rs, st.v, st.walker);
        queued = false; bump = null;
        if (path.length < 2) {
          if (won(L, st.walker)) return;
          // nowhere to go: the ghost steps toward the way on
          var T = L.pieces[st.walker.p].tiles[st.walker.t][2], way = T.filter(function (s) { return s !== st.walker.from; })[0];
          if (way == null) way = T[0];
          if (!sctx.reduced()) bump = { t: 0, side: (way + st.rs[st.walker.p]) % 4 };
          puzzle(); say('No track to walk onto');
          return;
        }
        var end = path[path.length - 1];
        st.walker = { p: end.p, t: end.t, from: end.from };
        say('');
        if (sctx.reduced()) { arrive(); return; }
        run = { path: path, t: 0, s: 0, dur: (path.length - 1) / STRIDE };
      }
      function onGo() {
        if (locked() || won(lv().L, st.walker)) return;
        if (turning()) { queued = true; return; }
        go();
      }
      // the ghost has stopped: at its lantern, or where the track does
      function arrive() {
        run = null;
        if (!won(lv().L, st.walker)) { puzzle(); placeGhost(); say('The track stops here'); return; }
        later = 0;
        if (sctx.reduced()) { placeGhost(); finish(); }
        else settling = { t: 0 };
      }
      function finish() {
        settling = null;
        var first = !sctx.isSolved();
        st.done[st.level] = true;
        say('Home safe!');
        if (first && st.level + 1 < LEVELS.length) dark(load.bind(null, st.level + 1), true);
        else if (first && st.done.every(Boolean)) sctx.solve();
      }
      function goTo(i) {
        var s0 = startOf(lv().L);
        if (i === st.level && st.v === s0.v && !won(lv().L, st.walker) && st.rs.join() === s0.rs.join() && st.walker.from < 0) return;
        run = settling = null;
        dark(load.bind(null, i));
      }

      function button(word, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn alt'; b.textContent = word;
        b.addEventListener('click', fn);
        return b;
      }
      function showControls() {
        var el = ui.el;
        if (!el) return;
        var had = Array.prototype.indexOf.call(el.children, document.activeElement);   // solving rebuilds the row: the keyboard stays on its button
        el.textContent = '';
        el.appendChild(button('Go', onGo));
        el.appendChild(button('Turn left', function () { spinBy(1); }));
        el.appendChild(button('Turn right', function () { spinBy(-1); }));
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
        if (had >= 0 && had < 3) el.children[had].focus({ preventScroll: true });
        refresh();
      }

      load(0);

      // a drag: a blue tower or its platform turns with the pointer; anywhere else turns the diorama, its near side going the way the pointer does
      function angleOf(at) { held.g.getWorldPosition(_mid); return Math.atan2(at.z - _mid.z, at.x - _mid.x); }   // a point's angle round the held tower, clockwise seen from above
      function pull(dx, dy, ray) {
        held.px += dx; held.moved += Math.abs(dx) + Math.abs(dy);
        if (held.moved <= 8 || locked()) return;
        if (held.g) {
          var u = held.g.userData;
          if (held.arm && ray && ray.intersectPlane(_plane, _hit)) {   // held by its platform: the tile stays under the pointer
            var a = angleOf(_hit), d = Math.atan2(Math.sin(a - held.last), Math.cos(a - held.last));
            held.last = a; held.turned += d / (Math.PI / 2);
          } else if (!held.arm) held.turned = -held.px / PULL;
          bump = null; u.ang = u.from = u.to = held.base + held.turned; u.t = 1;
          placeAll();
          return;
        }
        if (sctx.reduced()) return;
        spin.ang = spin.from = spin.to = held.base - held.px / DRAG; spin.t = 1;
        placeAll();
      }
      // ray: through where a press on the stage was let go, or null
      function letGo(ray) {
        var h = held;
        if (!h || h.moved <= 8) {
          held = null;
          if (h && h.g) { if (!again(h.g)) turn(h.g, 1); }
          else if (ray && !again('base')) { var w = wayAt(ray); if (w) spinBy(w.turn); }
          else if (h && spin.ang !== Math.round(spin.ang)) spinBy(0);
          return;
        }
        if (h.g) {   // on to the nearest quarter turn
          var u = h.g.userData;
          held = null;
          u.from = u.ang; u.to = Math.round(u.ang); st.rs[u.p] = ((u.to % 4) + 4) % 4; u.t = Math.abs(u.to - u.ang) < 1e-6 ? 1 : 0;
          if (sctx.reduced()) { u.ang = u.to; u.t = 1; }
          say(''); placeAll();
          return;
        }
        if (sctx.reduced()) { held = null; spinBy(Math.max(-1, Math.min(1, Math.round(-h.px / DRAG * 1.5)))); return; }
        spinBy(0); held = null;
      }

      return {
        pieces: function () { return lv().turners; },
        update: function (dt) {
          lv().turners.forEach(function (g) {
            var u = g.userData;
            if (u.t >= 1) return;
            u.t = Math.min(1, u.t + dt / TURN);
            u.ang = u.from + (u.to - u.from) * ease(u.t);
          });
          if (spin.t < 1) { spin.t = Math.min(1, spin.t + dt / SPIN); spin.ang = spin.t < 1 ? spin.from + (spin.to - spin.from) * ease(spin.t) : spin.to; }
          if (later && !locked()) { var n = later; later = 0; spinBy(n); }
          if (queued && !turning() && !held && !locked()) go();
          if (run) { run.t += dt / run.dur; if (run.t >= 1) { run.t = 1; placeGhost(); arrive(); } }
          if (settling) { settling.t += dt / 0.3; if (settling.t >= 1) { placeGhost(); finish(); } }
          if (bump) { bump.t += dt / 0.3; if (bump.t >= 1) bump = null; }
          if (swap) {
            swap.t += dt;
            if (swap.phase === 'wait' && swap.t >= 0.9) { swap.phase = 'out'; swap.t = 0; }
            if (swap.phase === 'out') {
              curtain.visible = true; curtain.material.opacity = Math.min(1, swap.t / 0.15);
              if (swap.t >= 0.15) { swap.act(); swap.phase = 'in'; swap.t = 0; curtain.material.opacity = 1; }
            } else if (swap.phase === 'in') {
              curtain.material.opacity = 1 - Math.min(1, swap.t / 0.35);
              if (swap.t >= 0.35) { curtain.visible = false; swap = null; }
            }
          }
          puzzled = Math.max(0, puzzled - dt / 0.9);
          glow += ((won(lv().L, st.walker) && !run ? 1 : 0) - glow) * Math.min(1, dt * 7);
          lamps[st.level].light(glow); ghost.cloth.color.setRGB(1, 1 - 0.05 * glow, 1 - 0.22 * glow);   // warm in its light
          lamps[st.level].ring.rotation.y = Math.PI / 4 + spin.ang * Math.PI / 2;
          signs(dt); look(sctx.reduced() ? null : dt); placeAll();
        },
        controls: function (el) { ui = { el: el }; showControls(); },
        solved: function () { showControls(); },
        grab: function (g, point) {
          if (locked()) return false;
          held = { g: g, px: 0, moved: 0, base: g.userData.to, turned: 0, arm: false, last: 0 };
          g.userData.ang = g.userData.from = g.userData.to; g.userData.t = 1;
          if (point) {
            g.getWorldPosition(_mid);
            var top = _mid.y + lv().L.pieces[g.userData.p].at[1] * lv().k, up = point.y - top;
            _hit.set(point.x - up, top, point.z - up);   // the hit, on the unseen box, moved along the line of sight to the tiles' own height
            held.arm = up > -0.31 * lv().k && Math.hypot(_hit.x - _mid.x, _hit.z - _mid.z) > 0.6 * lv().k;   // on the platform's box, not the post's, and off its middle
            _plane.setFromNormalAndCoplanarPoint(_up, _hit); held.last = angleOf(_hit);
          }
          return true;
        },
        drag: function (dx, dy, view, g, ray) {
          if (!held) { if (g || locked()) return; held = { g: null, px: 0, moved: 0, base: spin.ang }; }
          pull(dx, dy, ray);
        },
        drop: function () { letGo(null); },
        released: function (view, ray) { letGo(ray); },
        hover: function (g, ray) { over.g = g; over.at = g ? null : wayAt(ray); },
        focus: function (g) { levels.forEach(function (o) { o.turners.forEach(function (x) { x.userData.focus.visible = x === g; }); }); },
        key: function (code, view, g) {
          if (code === 'Space' || code === 'Enter') { onGo(); return true; }
          if (code !== 'ArrowRight' && code !== 'ArrowLeft') return false;
          var dir = code === 'ArrowRight' ? -1 : 1;
          if (g) turn(g, dir); else spinBy(dir);
          return true;
        },
        // everything comes to rest where it was going; the level, the corner and the pieces stay as they are
        leave: function () {
          if (held && held.moved <= 8) held = null;
          if (held) letGo(null);
          queued = false; later = 0; bump = null;
          lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.to; u.t = 1; });
          spin.ang = spin.from = spin.to = st.v; spin.t = 1;
          if (run) { run = null; if (won(lv().L, st.walker)) finish(); else say('The track stops here'); }
          if (settling) finish();
          if (swap) { if (swap.phase !== 'in') swap.act(); swap = null; curtain.visible = false; }
          placeAll();
          ui = {};
        },
        // for scripted checks: the state, where things are in the space, and each level's proof
        debug: function () {
          var L = lv().L, v = new THREE.Vector3();
          lv().root.updateWorldMatrix(true, true);
          function out(p) { return lv().body.localToWorld(p).toArray(); }
          function at(p, t) { return out(topOf(p, t, v)); }
          if (!proof) proof = LEVELS.map(prove);
          var b = board(L, st.rs, st.v);
          return {
            level: st.level, levels: LEVELS.length, view: st.v, ang: spin.ang, rs: st.rs.slice(), walker: { p: st.walker.p, t: st.walker.t, from: st.walker.from }, done: st.done.slice(), solved: sctx.isSolved(),
            busy: locked() || turning(), walking: !!run, swapping: !!swap, dark: curtain.visible ? curtain.material.opacity : 0, msg: msg, won: won(L, st.walker),
            ghostAt: out(v.copy(foot)), inFront: figure.position.y > KEEP - 0.1, looks: yaw, lantern: at(L.goal[0], L.goal[1]), start: at(L.start[0], L.start[1]),
            turners: lv().turners.map(function (g) { var P = L.pieces[g.userData.p]; return { p: g.userData.p, r: st.rs[g.userData.p], pivot: at(g.userData.p, 0), tip: at(g.userData.p, P.tiles.length - 1), focus: g.userData.focus.visible, lit: g.userData.sign.userData.k || 0 }; }),
            tiles: L.pieces.map(function (P, p) { return P.tiles.map(function (T, t) { var q = b.tiles.filter(function (o) { return o.p === p && o.t === t; })[0]; return { at: at(p, t), cell: [q.a, q.b], y: q.y, hidden: q.cov }; }); }),
            corners: cornersOf(L).map(function (q) { return out(v.fromArray(q)); }),
            heads: lv().arrows.map(function (m) { return { way: m.userData.way, lit: m.userData.k || 0, at: m.localToWorld(v.fromBufferAttribute(m.geometry.attributes.position, 0)).toArray() }; }),
            scale: lv().k, see: SEE, far: FAR, gap: GAP, proof: proof
          };
        }
      };
    }
  });
})();
