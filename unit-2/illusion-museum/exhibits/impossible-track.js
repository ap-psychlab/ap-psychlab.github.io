/* Exhibit: the impossible track (Expectations, bay 1's right nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A ball, a cup, and a stone track between them in pieces at different heights. The whole diorama turns about its
   upright axis and rests at four corners; pieces meet only from the right corner. Three tracks, one after another
   (LEVELS); the second has one blue piece that turns by itself, the third two, and it ends at the foot of the tower it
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
     would-be join with one end hidden (half), any two tiles in one screen cell (buried), any tile but the cup's behind a post (hidden) and any
     join whose higher tile isn't the lower on screen (ledge, below): 0 in every level, from
     every corner and in every way the blue pieces can be turned.
   - What makes a join seamless: tiles are thin slabs with a gap between them (GAP), and a tile's
     four sides are one tone. Through a gap you see a sliver of the farther tile's side. At a join between
     two heights the higher tile is always the one lower on screen, so its edge covers all but the same sliver; the
     other way round, its whole side would show across the join (THICK, where the sliver is GAP).
   - Heights are told by the posts alone: each raised piece stands on one, down to
     the floor slab. Everything but the ball is drawn unlit in flat tones with no shadows. The posts' and the slab's sides
     are toned by where they face on screen, the left-hand one lighter, and change as the diorama turns (shade()).
   - Turning the diorama: a drag anywhere on the stage turns it with the pointer and it settles on the nearest corner;
     Turn left and Turn right, or ← →, a quarter turn. Under reduced motion it's a short fade to the next corner.
   - Blue pieces: a turning piece (blue, a gold ring round its pivot) is an arm that turns a quarter turn at
     a time about the post under its pivot tile, carrying the ball if it's on it. A tap or click turns it clockwise (seen from above); with the keyboard, Tab
     to it (a pale ring shows which) and ← → turn it. An unseen box round each arm is what the pointer
     picks, so a finger needn't land on a tile. A drag that starts on one turns the diorama.
   - ← → and a drag go the same way for both: the near side follows the arrow or the pointer.
   - The ball: Roll (the button, Space or Enter) sends it on along its channel until the next tile
     isn't joined; if it can't go on at all, it rolls back the way it came (roll()). It stays on its tile while the
     diorama turns. Nothing is one-way, and prove() walks
     every state of every level to show the cup can still be reached from each. A channel has two openings at
     most, so the way on is never a choice.
     Where the ball changes piece it jumps along the line of sight at the tile's edge: nothing to see from that corner.
     At rest at a corner the ball is drawn over
     everything (no depth test) while its tile is in plain sight: on the far side of a
     join it's behind the nearer tile in space, and its top would be cut off. During a turn it takes its place in depth.
   - Pressed while the ball rolls or a track changes, a turn of the diorama waits its turn (later); Roll waits for whatever is turning (queued).
   - Level 3's real join: beside its first arm stands a short track at the arm's own height, a dead end (the placard's Try this).
   - Levels: the next one comes by itself, through a short fade to the gallery's dark (a sphere round
     everything, drawn last). Once all three are done (solved), a Level control replays any of them.
     Leaving keeps the level, the corner and the pieces where they are.
   - The hall's small model is level 3 as it starts, as one lit mesh, tipped
     up 30° toward the ring on a round plate, turning slowly (still under reduced motion).
   Each level turns about the middle of its own slab, its height set by its pictures from the four corners (FIT), and the
   view's field of view is worked out from the levels (VIEW), so a new or changed level still fits.
   The layout is LEVELS, read by the rules, the drawing, prove() and scripted checks (through debug() and the entry's own
   field, track). Colours: --art-track-* (style.css) with the hall's stone.
   Where to change what: a level, LEVELS (then check it with prove()); sizes, GAP, THICK, CH, POST, BALL; how fast things
   move, TURN, SPIN, SPEED; how far a drag goes, DRAG; the lens, FAR and DEEP. */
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
    // 2: off a tower onto the arm, off it down to the winding path, and up to the cup: three joins, three corners (0, 3, 2)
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

  /* ---------- The rules (no drawing): where tiles are, what joins what, rolling, and the proof ----------
     rs: each piece's quarter turns (0 for a fixed one). v: the corner (LEVELS, view). ball: { p, t, from }: its piece and tile, and the side of
     that tile (in the piece's own terms, so it turns with the piece) it rolled in through; −1 at the start. */
  function quarter(dx, dz, r) { for (; r > 0; r--) { var t = dx; dx = -dz; dz = t; } return [dx, dz]; }
  function startOf(L) { return { v: L.view, rs: L.pieces.map(function (P) { return P.turn ? P.r : 0; }), ball: { p: L.start[0], t: L.start[1], from: -1 } }; }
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
  // through side s (the piece's own terms) of a tile: the tile joined to it there, as a ball arriving on it, or null.
  // side: which way that is on the diorama itself
  function next(L, rs, v, b, p, t, s) {
    if (L.pieces[p].tiles[t][2].indexOf(s) < 0 || !plain(b, p, t)) return null;
    var w = (s + rs[p] + v) % 4, q = place(L, rs, v, p, t), hit = b.cells[(q.a + DX[w]) + ',' + (q.b + DZ[w])], back = (w + 2) % 4;
    if (!hit || hit.cov || !opens(L, rs, v, hit, back)) return null;
    return { p: hit.p, t: hit.t, from: (back - rs[hit.p] - v + 8) % 4, side: (s + rs[p]) % 4 };
  }
  /* Roll: on through the opening the ball didn't come in by, tile after tile, until the next isn't joined or it's in
     the cup; if it can't go on at all, back the way it came instead. Returns the tiles it passes, the first where it is */
  function roll(L, rs, v, ball) {
    var b = board(L, rs, v), path = [{ p: ball.p, t: ball.t, from: ball.from }], cur = path[0], first = true;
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
  function won(L, ball) { return isGoal(L, ball.p, ball.t); }
  /* The proof for one level. Over every way its blue pieces can be turned: nothing sharing a place in space or off the slab (clashes);
     and from every corner, two tiles in one screen cell (buried), a tile but the cup's partly behind a post (hidden), a would-be join with an end partly
     hidden (half) or with the higher tile the upper on screen (ledge); how many corners each join between two heights holds from (twice: more than one) and each real one (short: fewer than four). Then
     every state a player can reach (turning the diorama or any piece either way, rolling): the cup can be reached from each (stuck),
     the ball's tile is in plain sight in each but in the cup (lost), and the shortest way from the start: its moves, the moves
     themselves (way: "v+1", "v-1" the diorama, "2+1" piece 2, "roll") and the corners it rolls from (views). */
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
    function add(v, rs, ball, by, how) {
      var k = v + rs.join('') + ':' + ball.p + ',' + ball.t + ',' + ball.from;
      if (seen[k] == null) { seen[k] = list.length; list.push({ v: v, rs: rs, ball: ball, by: by, how: how }); edges.push([]); }
      if (by >= 0) edges[by].push(seen[k]);
    }
    var s0 = startOf(L);
    add(s0.v, s0.rs, s0.ball, -1, '');
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (won(L, c.ball)) { if (end < 0) end = i; continue; }
      if (!plain(boards[c.v + c.rs.join('')], c.ball.p, c.ball.t)) out.lost++;
      [1, 3].forEach(function (d) {
        add((c.v + d) % 4, c.rs, c.ball, i, d === 1 ? 'v+1' : 'v-1');
        turners.forEach(function (p) { var r2 = c.rs.slice(); r2[p] = (r2[p] + d) % 4; add(c.v, r2, c.ball, i, p + (d === 1 ? '+1' : '-1')); });
      });
      var path = roll(L, c.rs, c.v, c.ball), e = path[path.length - 1];
      if (path.length > 1) add(c.v, c.rs, { p: e.p, t: e.t, from: e.from }, i, 'roll');
    }
    out.states = list.length;
    for (var j = end; j > 0; j = list[j].by) { out.way.unshift(list[j].how); if (list[j].how === 'roll' && out.views.indexOf(list[j].v) < 0) out.views.unshift(list[j].v); }
    if (end >= 0) out.moves = out.way.length;
    // which states can still reach the cup: back along the moves from the states where it's in
    var can = list.map(function (o) { return won(L, o.ball); }), grew = true;
    while (grew) { grew = false; for (var m = 0; m < list.length; m++) if (!can[m] && edges[m].some(function (k) { return can[k]; })) { can[m] = grew = true; } }
    out.stuck = can.filter(function (ok) { return !ok; }).length;
    return out;
  }

  /* ---------- Sizes, the lens and the view ---------- */
  var GAP = 0.06, THICK = 0.16, CH = 0.3;   // between tiles; a tile's thickness; its channel's width
  var POST = 0.5, SLAB = 0.5, BALL = 0.23;  // a post's width, the floor slab's thickness, the ball's radius
  var TURN = 0.32, SPIN = 0.5, SPEED = 4.5; // a quarter turn of a piece, of the diorama (s); the ball (cells a second)
  var DRAG = 200;                           // a drag of the diorama: pixels to a quarter turn
  var FAR = 3000, DEEP = 80;                // how far off the view's camera is, and how much depth it keeps (a view's deep)
  function unit(v) { var n = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }
  var SEE = unit([1, 1, 1]), RIGHT = unit([1, 0, -1]), UP = unit([-1, 2, -1]);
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
  function Buf() { this.p = []; this.c = []; this.sides = []; }   // sides: which vertices are toned by where they face (shade()): { at, n, dir, tone }
  Buf.prototype.quad = function (a, b, c, d, col) {   // counter-clockwise seen from outside
    var p = this.p, cl = this.c;
    [a, b, c, a, c, d].forEach(function (v) { p.push(v[0], v[1], v[2]); cl.push(col.r, col.g, col.b); });
  };
  // a quad whose tone depends on which way it faces on screen (dir: 0 east, 1 south, 2 west, 3 north, on the diorama itself)
  Buf.prototype.side = function (a, b, c, d, dir, tone) { this.sides.push({ at: this.c.length, n: 6, dir: dir, tone: tone }); this.quad(a, b, c, d, tone.lit ? tone.col : shaded(tone, dir, 0)); };
  // a box; cols: { top, e, s, w, n }: a face without a colour is left out; or { top, sides }, a tone for all four sides (tonesOf())
  Buf.prototype.box = function (x0, y0, z0, x1, y1, z1, cols) {
    if (cols.top) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], cols.top);
    if (cols.sides) {
      this.side([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], E_, cols.sides);
      this.side([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], S_, cols.sides);
      this.side([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], W_, cols.sides);
      this.side([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], N_, cols.sides);
    }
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
  /* The tones. Unlit (the space): a tile's sides are one tone all round (header); a post's or the slab's runs from hi, facing
     the lower left of the screen, to lo, facing the lower right. lit (the hall's model): the plain colours, for the lamp to shade */
  function tonesOf(pal, lit) {
    function k(c, f) { return c.clone().multiplyScalar(lit ? 1 : f); }
    return {
      floor: { top: pal.trackFloor, sides: { col: pal.trackFloor, hi: 0.76, lo: 0.52, lit: lit } }, post: { sides: { col: pal.stoneDark, hi: 0.86, lo: 0.58, lit: lit } },
      tile: { top: pal.stone, groove: pal.grout, side: k(pal.grout, 0.7) },
      turn: { top: pal.trackTurn, groove: pal.trackTurnGroove, side: k(pal.trackTurnGroove, 0.82) },
      knob: pal.hallSun, cup: pal.robeLine, rim: pal.moon, ball: pal.trackBall, band: pal.stone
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
  // what never moves on the diorama: the slab, the posts and the fixed pieces
  function drawFixed(b, L, tones) {
    var f = L.floor;
    b.box(f[0], -THICK - SLAB, f[1], f[2], -THICK, f[3], tones.floor);
    L.pieces.forEach(function (P, p) {
      if (P.at[1] > 0) {
        var T = P.tiles[P.post || 0], cx = P.at[0] + T[0] + 0.5, cz = P.at[2] + T[1] + 0.5;
        b.box(cx - POST / 2, -THICK, cz - POST / 2, cx + POST / 2, P.at[1] - THICK, cz + POST / 2, tones.post);
      }
      if (!P.turn) drawPiece(b, L, p, tones);
    });
  }
  // the cup's rim, apart from the rest so it can light up
  function rimOf(THREE, L) {
    var b = new Buf(), q = place(L, startOf(L).rs, 0, L.goal[0], L.goal[1]);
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
      keys: 'Track: drag it, or press the left or right arrow key, to turn it. Click a blue piece to turn that piece. Space rolls the ball.',
      touch: 'Track: drag it to turn it. Tap a blue piece to turn that piece.',
      pieces: false
    },
    placard: {
      goal: 'Get the ball into the cup, on three tracks, one after another.\n\nTurn the whole track to see it from another corner: drag it, press Turn left or Turn right, or use the left and right arrow keys. Roll sends the ball along the track as far as it can go.\n\nThe second and third tracks have blue pieces that also turn by themselves: tap or click one, or Tab to it and press the left or right arrow key.',
      goalOnly: true,
      saw: 'A ball rolling along a stone track into its cup. Pieces that stood well apart joined into one track when you turned it to the right corner, and came apart again as you turned on. The ball rolled across every join without a bump.\n\nOn the last track the ball started on top of a tower and finished at that tower’s foot, though every stretch it rolled along looked flat.',
      why: 'The pieces never touched. They stand at different heights, with open air between them, and each join works from only one of the four corners.\n\nFrom that corner, nothing tells you that the two ends are at different heights. Two depth cues usually would. Farther things look smaller, and parallel edges seem to draw together in the distance (linear perspective), but this view is drawn from so far away that a far piece is as big as a near one. And a nearer thing covers part of whatever is behind it (interposition), but nothing covers any part of a join.\n\nSo your brain goes by what it knows about tracks: edges that meet belong to one path (top-down processing). The towers tell you the pieces are at different heights. The track tells you it’s flat. You can see both, and they can’t both be true.',
      tryThis: 'Line up a join, then drag the track slowly and watch the join open.\n\nOn the third track, one join holds from every corner. To find it, turn the second blue piece the ball rides toward the short track beside it. Those two really do touch. Where does that way lead?'
    },
    views: [VIEW],

    // the small model: level 3 as it starts, tipped up toward the ring on a round plate and turning about its own upright; one lit
    // mesh (the plate and the prop under it are part of the pedestal's dark stone)
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, L = LEVELS[2], b = new Buf(), tones = tonesOf(ctx.pal, true), f = L.floor, s0 = startOf(L);
      var S = 0.066, TIP = 30 * D2R, reach = Math.sqrt(Math.pow(f[2] - f[0], 2) + Math.pow(f[3] - f[1], 2)) / 2 * S;   // from the slab's middle to its corners
      var R = 0.2, PLATE = 0.03, sin = Math.sin(TIP), cos = Math.cos(TIP), lift = reach * sin + 0.012, z0 = 0.03;   // the plate's radius and thickness; the height of the middle of the slab's underside
      drawFixed(b, L, tones);
      L.pieces.forEach(function (P, p) { if (P.turn) drawPiece(b, L, p, tones, P.r); });
      var q = place(L, s0.rs, 0, L.start[0], L.start[1]);
      b.sphere(THREE, q.x + 0.5, q.y + BALL, q.z + 0.5, BALL, function () { return tones.ball; });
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
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, tones = tonesOf(pal, false);
      // only the ball is lit
      var key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-0.2, 1, 0.45);
      sc.add(new THREE.HemisphereLight(0xffffff, pal.gallery, 1.5), key);
      var flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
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
        var rim = new THREE.Mesh(rimOf(THREE, L), new THREE.MeshBasicMaterial({ color: tones.rim, toneMapped: false }));
        body.add(rim);
        L.pieces.forEach(function (P, p) {
          if (!P.turn) return;
          var g = new THREE.Group(), pb = new Buf(), n = P.tiles.length - 1;
          drawPiece(pb, L, p, tones);
          g.position.set(P.at[0] + 0.5, 0, P.at[2] + 0.5);
          g.add(new THREE.Mesh(pb.geometry(THREE), flat));
          // what the pointer picks: a box round the arm, bigger than the tiles
          var grip = new THREE.Mesh(new THREE.BoxGeometry(n + 1.5, 0.9, 1.5), unseen);
          grip.position.set(n / 2, P.at[1] + 0.15, 0);
          var fb = new Buf(); fb.ring(0, P.at[1] + 0.012, 0, 0.5, 0.64, { r: 1, g: 1, b: 1 }, 36);
          var focus = new THREE.Mesh(fb.geometry(THREE), focusMat);
          focus.visible = false;
          g.add(grip, focus);
          g.userData = { p: p, ang: P.r, from: P.r, to: P.r, t: 1, focus: focus };
          body.add(g); turners.push(g);
        });
        root.visible = false;
        sc.add(root);
        return { L: L, root: root, body: body, turners: turners, rim: rim, k: FIT[i].k, geo: geo, sides: b.sides };
      });

      // the ball: red with a pale band, so its rolling shows. It stands on the diorama (load() moves it to the level's body)
      var bb = new Buf();
      bb.sphere(THREE, 0, 0, 0, BALL, function (y) { return Math.abs(y) < 0.28 ? tones.band : tones.ball; });
      var ball = new THREE.Mesh(bb.geometry(THREE, true), new THREE.MeshLambertMaterial({ vertexColors: true }));
      ball.renderOrder = 10;

      // the fade between levels (and between corners under reduced motion): a sphere of the gallery's dark round everything, drawn last
      var curtain = new THREE.Mesh(new THREE.SphereGeometry(DEEP * 0.8, 24, 16), new THREE.MeshBasicMaterial({ color: pal.gallery, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      curtain.renderOrder = 1000; curtain.visible = false;
      sc.add(curtain);

      var st = { level: 0, v: 0, rs: [], ball: null, done: LEVELS.map(function () { return false; }) };
      var spin = { ang: 0, from: 0, to: 0, t: 1 };   // the diorama, in quarter turns clockwise seen from above
      var run = null;        // the ball rolling: { path, t, s, dur }
      var sink = null;       // the ball settling into the cup: { t }
      var bump = null;       // the ball rocking where it can't roll: { t, side }
      var swap = null;       // a change in the dark: { act, t, phase: "wait" | "out" | "in" }
      var queued = false;    // Roll pressed while something was still turning
      var later = 0;         // a turn of the diorama pressed while it couldn't turn
      var held = null;       // a drag: { g (the blue piece it began on, or null), px, moved, base }
      var msg = '', ui = {}, proof = null;
      var _p = new THREE.Vector3(), _axis = new THREE.Vector3(), _q = new THREE.Quaternion();
      function lv() { return levels[st.level]; }
      function ease(k) { return 1 - Math.pow(1 - k, 3); }
      function easeBoth(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
      function turnerOf(p) { return lv().turners.filter(function (g) { return g.userData.p === p; })[0] || null; }
      function dragging() { return !!held && held.moved > 8; }
      function settled() { return spin.t >= 1 && !dragging(); }
      function turning() { return !settled() || lv().turners.some(function (g) { return g.userData.t < 1; }); }
      function locked() { return !!(run || sink || swap); }

      // the middle of a tile's top on the diorama (the body's coordinates), with its piece wherever its turn has got to
      function topOf(p, t, out) {
        var P = lv().L.pieces[p], g = P.turn ? turnerOf(p) : null, T = P.tiles[t];
        if (!g) return out.set(P.at[0] + T[0] + 0.5, P.at[1], P.at[2] + T[1] + 0.5);
        var a = g.userData.ang * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        return out.set(g.position.x + T[0] * c - T[1] * s, P.at[1], g.position.z + T[0] * s + T[1] * c);
      }
      function placeBall() {
        // over everything only at rest at a corner, on a tile in plain sight (or rolling: every tile it crosses is)
        ball.material.depthTest = !(settled() && (run || plain(board(lv().L, st.rs, st.v), st.ball.p, st.ball.t)));
        if (run) {
          var n = run.path.length - 1, s = n * easeBoth(Math.min(1, run.t)), i = Math.min(n - 1, Math.floor(s)), f = s - i;
          var side = run.path[i + 1].side, on = f < 0.5 ? i : i + 1, off = f < 0.5 ? f : f - 1;
          topOf(run.path[on].p, run.path[on].t, _p);
          ball.position.set(_p.x + DX[side] * off, _p.y + BALL, _p.z + DZ[side] * off);
          var moved = s - run.s; run.s = s;
          ball.quaternion.premultiply(_q.setFromAxisAngle(_axis.set(DZ[side], 0, -DX[side]), moved / BALL));
          return;
        }
        topOf(st.ball.p, st.ball.t, _p);
        ball.position.set(_p.x, _p.y + BALL, _p.z);
        if (bump) { var o = Math.sin(Math.PI * Math.min(1, bump.t)) * 0.1; ball.position.x += DX[bump.side] * o; ball.position.z += DZ[bump.side] * o; }
        if (won(lv().L, st.ball)) ball.position.y -= 0.1 * (sink ? ease(Math.min(1, sink.t)) : 1);
      }
      function placePieces() { lv().turners.forEach(function (g) { g.rotation.y = -g.userData.ang * Math.PI / 2; }); }
      function placeAll() {
        var o = lv(), a = -spin.ang * Math.PI / 2;
        if (o.root.rotation.y !== a || o.shown !== spin.ang) { o.root.rotation.y = a; o.shown = spin.ang; shade(o.geo, o.sides, spin.ang); }
        placePieces(); placeBall();
      }
      function cupLit(on) { lv().rim.material.color.copy(on ? pal.glow : tones.rim); }

      function load(i) {
        var s0 = startOf(LEVELS[i]);
        st.level = i; st.v = s0.v; st.rs = s0.rs; st.ball = s0.ball;
        run = sink = bump = null; queued = false; later = 0; held = null; msg = '';
        spin.ang = spin.from = spin.to = s0.v; spin.t = 1;
        levels.forEach(function (o, j) { o.root.visible = j === i; });
        lv().body.add(ball);
        lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.from = u.to = st.rs[u.p]; u.t = 1; });
        ball.quaternion.identity();
        cupLit(false);
        placeAll(); refresh();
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
      // a quarter turn of a blue piece (dir 1: clockwise seen from above), carrying the ball if it's on it
      function turn(g, dir) {
        if (locked() || !g) return false;
        var u = g.userData;
        st.rs[u.p] = (st.rs[u.p] + dir + 4) % 4;
        u.from = u.ang; u.to += dir; u.t = 0;
        if (sctx.reduced()) { u.ang = u.to; u.t = 1; placeAll(); }
        bump = null; say('');
        return true;
      }
      function rollNow() {
        var L = lv().L, path = roll(L, st.rs, st.v, st.ball);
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
        later = 0;
        if (sctx.reduced()) { cupLit(true); placeBall(); finish(); }
        else sink = { t: 0 };
      }
      function finish() {
        sink = null;
        var first = !sctx.isSolved();
        st.done[st.level] = true;
        say('In the cup!');
        if (first && st.level + 1 < LEVELS.length) dark(load.bind(null, st.level + 1), true);
        else if (first && st.done.every(Boolean)) sctx.solve();
      }
      function goTo(i) {
        var s0 = startOf(lv().L);
        if (i === st.level && st.v === s0.v && !won(lv().L, st.ball) && st.rs.join() === s0.rs.join() && st.ball.from < 0) return;
        run = sink = null;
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
        el.appendChild(button('Roll', onRoll));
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

      // a drag, wherever it began, turns the diorama with the pointer: its near side goes the way the pointer does
      function pull(dx, dy) {
        held.px += dx; held.moved += Math.abs(dx) + Math.abs(dy);
        if (!dragging() || locked() || sctx.reduced()) return;
        spin.ang = spin.from = spin.to = held.base - held.px / DRAG; spin.t = 1;
        placeAll();
      }
      function letGo() {
        var h = held;
        if (!h) return;
        if (h.moved <= 8) { held = null; if (h.g) turn(h.g, 1); else if (spin.ang !== Math.round(spin.ang)) spinBy(0); return; }   // a tap or a click: the piece, a quarter turn clockwise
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
          if (queued && !turning() && !held && !locked()) rollNow();
          if (run) { run.t += dt / run.dur; if (run.t >= 1) { run.t = 1; placeBall(); arrive(); } }
          if (sink) { sink.t += dt / 0.3; if (sink.t >= 0.5) cupLit(true); if (sink.t >= 1) { placeBall(); finish(); } }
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
          placeAll();
        },
        controls: function (el) { ui = { el: el }; showControls(); },
        solved: function () { showControls(); },
        grab: function (g) {
          if (locked()) return false;
          held = { g: g, px: 0, moved: 0, base: spin.ang };
          return true;
        },
        drag: function (dx, dy, view, g) {
          if (!held) { if (g || locked()) return; held = { g: null, px: 0, moved: 0, base: spin.ang }; }
          pull(dx, dy);
        },
        drop: letGo,
        released: letGo,
        focus: function (g) { levels.forEach(function (o) { o.turners.forEach(function (x) { x.userData.focus.visible = x === g; }); }); },
        key: function (code, view, g) {
          if (code === 'Space' || code === 'Enter') { onRoll(); return true; }
          if (code !== 'ArrowRight' && code !== 'ArrowLeft') return false;
          var dir = code === 'ArrowRight' ? -1 : 1;
          if (g) turn(g, dir); else spinBy(dir);
          return true;
        },
        // everything comes to rest where it was going; the level, the corner and the pieces stay as they are
        leave: function () {
          if (held) { spinBy(0); held = null; }
          queued = false; later = 0; bump = null;
          lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.to; u.t = 1; });
          spin.ang = spin.from = spin.to = st.v; spin.t = 1;
          if (run) { run = null; if (won(lv().L, st.ball)) { cupLit(true); finish(); } else say('The track stops here'); }
          if (sink) { cupLit(true); finish(); }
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
            level: st.level, levels: LEVELS.length, view: st.v, ang: spin.ang, rs: st.rs.slice(), ball: { p: st.ball.p, t: st.ball.t, from: st.ball.from }, done: st.done.slice(), solved: sctx.isSolved(),
            busy: locked() || turning(), rolling: !!run, swapping: !!swap, dark: curtain.visible ? curtain.material.opacity : 0, msg: msg, won: won(L, st.ball),
            ballAt: out(v.copy(ball.position)), ballOnTop: !ball.material.depthTest, cup: at(L.goal[0], L.goal[1]), start: at(L.start[0], L.start[1]),
            turners: lv().turners.map(function (g) { var P = L.pieces[g.userData.p]; return { p: g.userData.p, r: st.rs[g.userData.p], pivot: at(g.userData.p, 0), tip: at(g.userData.p, P.tiles.length - 1), focus: g.userData.focus.visible }; }),
            tiles: L.pieces.map(function (P, p) { return P.tiles.map(function (T, t) { var q = b.tiles.filter(function (o) { return o.p === p && o.t === t; })[0]; return { at: at(p, t), cell: [q.a, q.b], y: q.y, hidden: q.cov }; }); }),
            corners: cornersOf(L).map(function (q) { return out(v.fromArray(q)); }),
            scale: lv().k, see: SEE, far: FAR, gap: GAP, proof: proof
          };
        }
      };
    }
  });
})();
