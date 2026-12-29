/* Exhibit: the impossible track (Expectations, bay 1's right nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A little ghost, its lantern, and a stone track between them in pieces at different heights. The whole diorama turns about its
   upright axis and rests at four corners; pieces meet only from the right corner. Nine tracks, one after another
   (LEVELS): the second has one blue tower that turns by itself, the third two, and it ends at the foot of the tower it
   starts on top of; from the fourth on, levers raise and lower platforms. One moon shard after the third, when the placard explains, and
   another after the ninth (SHARDS; registry.js, PUZZLES more).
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
   - Each level is made of a stone (LEVELS, stone; track-stone.js), one picture painted in code while the screen is dark; the colours of the faces only make it lighter or darker.
   - Turning the diorama: it stands in a gold ring with an arrowhead on either side of its left and right corners. A click or tap beside the track turns
     it a quarter turn the way the nearest arrowhead points (wayAt()); a drag turns it with the pointer and it settles on the nearest corner;
     Turn left and Turn right, or ← →, a quarter turn. Under reduced motion it's a short fade to the next corner.
   - Blue towers: a turning piece (turn: true; blue, its post too, with a gold arrow spiralling round it and a gold ring on its pivot) is an arm that turns a quarter turn at
     a time about its own post, carrying the ghost if it's on it. A click or tap on the tower or its platform turns it clockwise (seen from above), the way its arrow goes;
     a drag turns it either way (by its platform, the platform stays under the pointer) and it settles on the nearest quarter turn; with the keyboard, Tab
     to it (a pale ring shows which) and ← → turn it. Unseen boxes round the arm and the post are what the pointer
     picks, so a finger needn't land on a tile.
   - Levers: each stands on a bit of floor of its own beside the slab, in the same place on the screen however the diorama turns (aside()), and has two places.
     It moves the platforms of its color, each between two heights (LEVELS, lift and by): the first lever red, with a ball for a knob, the second jade, with a diamond.
     Raising a platform moves it straight up the screen, as moving it farther back would, so it meets other neighbours. An arrow on each pillar says which way it goes
     next, with the knob's mark at its tail where there are two levers. A click or tap on the lever, or on any platform or pillar it moves, pulls it, or any arrow key with the
     keyboard on it; the ghost rides along. A drag that starts on such a platform turns the diorama. No platform is ever at height 0, so there's always a pillar for its arrow.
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
   - Levels: they open in order. The next one comes by itself, through a short fade to the gallery's dark (a sphere round
     everything, drawn last), but not after a shard is won or when a level is played again: there Go turns into Keep playing or Next level. The Level button opens
     the choice of any level that's open. Leaving keeps the level, the corner and the pieces where they are; how many levels are done, and which one she was on, is saved (sctx.keep()).
   - The hall's small model is level 3 as it starts, in the stone's plain colours, as one lit mesh, the ghost and the lantern included (Buf.gather()), tipped
     up 30° toward the ring on a round plate, turning slowly (still under reduced motion).
   Each level turns about the middle of its own slab, its height set by its pictures from the four corners, the gold ring and the levers included, and the
   view's field of view is worked out from the levels, so a new or changed level still fits. There are two layouts (LAYOUTS), for a wide stage and a narrow one, where the ring is
   smaller and the levers stand lower and closer; the view's camera hook picks one by the stage's shape.
   The layout is LEVELS, read by the rules, the drawing, prove() and scripted checks (through debug() and the entry's own
   field, track). Colours: --art-track-*, --art-ghost*, --art-lantern* (style.css).
   Where to change what: a level, LEVELS (then check it with prove()); sizes, GAP, THICK, CH, POST; where a lever stands, aside(); the ring's radius, REACH, its band's width and its arrowheads, hoop() and arrowhead();
   the ghost's shape, GHOST and makeGhost(); how fast things move, TURN, SPIN, LIFT, STRIDE; when a shard is won, SHARDS; how far a drag goes, DRAG and PULL; the lens, FAR and DEEP. */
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
     (seen from above: east, south, west, north); its first tile is its pivot. A platform a lever moves has lift, its other height, and by, which lever (0, left
     out, or 1); neither height is 0. floor: the slab, [x0, z0, x1, z1].
     start, goal: [piece, tile]. view: the corner it starts at, 0 to 3: how many quarter turns clockwise (seen from above) the diorama has made.
     stone: its material (track-stone.js). say: a line as it opens. */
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
    ] },
    // 4: the first lever, and one red platform: pull, Go, one turn, Go
    { floor: [-0.25, -0.25, 5.25, 3.25], view: 3, start: [0, 0], goal: [2, 0], pieces: [
      { at: [3, 1, 0], tiles: [[0, 0, [E_]], [1, 0, [W_, S_]]] },
      { at: [3, 1, 2], lift: 2, tiles: [[0, 0, [N_, W_]]] },
      { at: [0, 0, 0], tiles: [[0, 0, [E_]]] }
    ] },
    // 5: two red platforms: one rises as the other sinks
    { floor: [-0.25, -0.25, 3.25, 5.25], view: 3, start: [0, 0], goal: [3, 0], pieces: [
      { at: [2, 2, 3], tiles: [[0, 0, [W_]]] },
      { at: [0, 2, 4], lift: 3, tiles: [[0, 0, [E_, N_]]] },
      { at: [2, 4, 1], lift: 3, tiles: [[0, 0, [S_, W_]]] },
      { at: [0, 4, 0], tiles: [[0, 0, [E_]]] }
    ] },
    // 6: three red platforms
    { floor: [-0.25, -0.25, 5.25, 7.25], view: 1, start: [0, 0], goal: [5, 0], pieces: [
      { at: [2, 2, 0], tiles: [[0, 0, [E_]]] },
      { at: [4, 2, 1], lift: 1, tiles: [[0, 0, [N_, W_]], [0, -1, [S_, W_]]] },
      { at: [2, 2, 1], tiles: [[0, 0, [S_, E_]], [0, 1, [N_, S_]]] },
      { at: [0, 1, 5], lift: 4, tiles: [[0, 0, [S_, N_]], [0, 1, [N_, E_]]] },
      { at: [2, 2, 5], lift: 1, tiles: [[0, 0, [W_, E_]]] },
      { at: [4, 2, 6], tiles: [[0, 0, [W_]]] }
    ] },
    // 7: a second lever: two red platforms and a jade one
    { floor: [-0.25, -0.25, 6.25, 7.25], view: 0, start: [0, 0], goal: [5, 0], pieces: [
      { at: [5, 2, 5], tiles: [[0, 0, [W_]]] },
      { at: [3, 3, 4], lift: 1, tiles: [[0, 0, [E_, W_]]] },
      { at: [0, 3, 6], tiles: [[0, 0, [N_, E_]], [0, -1, [S_, E_]], [1, -1, [W_, N_]]] },
      { at: [0, 2, 3], lift: 1, by: 1, tiles: [[0, 0, [S_, E_]]] },
      { at: [4, 4, 0], lift: 3, tiles: [[0, 0, [W_, S_]]] },
      { at: [5, 2, 2], tiles: [[0, 0, [N_]]] }
    ] },
    // 8: two levers and a blue tower
    { floor: [-0.25, -0.25, 6.25, 7.25], view: 1, start: [0, 0], goal: [5, 0], pieces: [
      { at: [2, 2, 6], tiles: [[0, 0, [E_]], [1, 0, [W_, E_]]] },
      { at: [5, 2, 5], lift: 3, tiles: [[0, 0, [W_, N_]]] },
      { at: [4, 3, 2], turn: true, r: 0, tiles: [[0, 0, [E_]], [1, 0, [E_, W_]]] },
      { at: [1, 3, 3], lift: 4, by: 1, tiles: [[0, 0, [E_, N_]]] },
      { at: [0, 3, 1], lift: 4, tiles: [[0, 0, [S_, E_]]] },
      { at: [2, 3, 0], tiles: [[0, 0, [W_]]] }
    ] },
    // 9: two levers, a platform each, and two blue towers
    { floor: [-0.25, -0.25, 6.25, 7.25], view: 1, start: [0, 0], goal: [5, 0], pieces: [
      { at: [2, 4, 1], tiles: [[0, 0, [E_]], [1, 0, [W_, E_]]] },
      { at: [5, 2, 0], lift: 5, tiles: [[0, 0, [S_, W_]], [0, 1, [N_, S_]]] },
      { at: [3, 4, 5], turn: true, r: 1, tiles: [[0, 0, [E_]], [1, 0, [E_, W_]]] },
      { at: [0, 3, 6], lift: 5, by: 1, tiles: [[0, 0, [E_, N_]]] },
      { at: [1, 4, 3], turn: true, r: 0, tiles: [[0, 0, [E_]], [1, 0, [E_, W_]]] },
      { at: [0, 3, 0], tiles: [[0, 0, [S_]]] }
    ] }
  ];
  ['Sandstone', 'Sandstone', 'Sandstone', 'Overgrown sandstone', 'Mossy ruins', 'Marble ruins', 'Marble on sandstone', 'Marble', 'Marble'].forEach(function (name, i) { LEVELS[i].stone = name; });
  LEVELS[3].say = 'Pull the lever to move the red platform';
  LEVELS[6].say = 'Two levers: each moves its own color';
  var SHARDS = [3, 9], NINTH = 'impossible-track-ninth';   // finishing this many levels gives a moon shard; the second one's own id
  // a piece with lift stands at at[1], or at lift with its lever thrown. The levers' places are one more number each at the end of rs, after the pieces' (0 or 1)
  function levers(L) { return L.pieces.reduce(function (n, P) { return P.lift != null ? Math.max(n, (P.by || 0) + 1) : n; }, 0); }
  function bits(n, k) { var o = []; for (var i = 0; i < k; i++) o.push(n >> i & 1); return o; }
  function heightOf(L, rs, p) { var P = L.pieces[p]; return P.lift != null && rs[L.pieces.length + (P.by || 0)] ? P.lift : P.at[1]; }

  /* ---------- The rules (no drawing): where tiles are, what joins what, walking, and the proof ----------
     rs: each piece's quarter turns (0 for a fixed one), then each lever's place (0 or 1). v: the corner (LEVELS, view). walker: { p, t, from }: the ghost's piece and tile, and the side of
     that tile (in the piece's own terms, so it turns with the piece) it came in by; −1 at the start. */
  function quarter(dx, dz, r) { for (; r > 0; r--) { var t = dx; dx = -dz; dz = t; } return [dx, dz]; }
  function startOf(L) { return { v: L.view, rs: L.pieces.map(function (P) { return P.turn ? P.r : 0; }).concat(bits(0, levers(L))), walker: { p: L.start[0], t: L.start[1], from: -1 } }; }
  function isGoal(L, p, t) { return p === L.goal[0] && t === L.goal[1]; }
  // tile t of piece p as it stands: its cell and height, its cell once the diorama is turned (X, Z), and its screen cell (a, b)
  function place(L, rs, v, p, t) {
    var P = L.pieces[p], d = quarter(P.tiles[t][0], P.tiles[t][1], rs[p]);
    var x = P.at[0] + d[0], y = heightOf(L, rs, p), z = P.at[2] + d[1], q = quarter(x + 0.5, z + 0.5, v), X = q[0] - 0.5, Z = q[1] - 0.5;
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
    L.pieces.forEach(function (P, p) { if (heightOf(L, rs, p) > 0) posts.push(place(L, rs, v, p, P.post || 0)); });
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
  /* The proof for one level. Over every way its blue towers can be turned and its levers thrown: nothing sharing a place in space or off the slab, nor a platform passing through a tile on its way (clashes);
     and from every corner, two tiles in one screen cell (buried), a tile but the lantern's partly behind a post (hidden), a would-be join with an end partly
     hidden (half) or with the higher tile the upper on screen (ledge); how many corners each join between two heights holds from (twice: more than one) and each real one (short: fewer than four). Then
     every state a player can reach (turning the diorama or any piece either way, pulling a lever, walking): the lantern can be reached from each (stuck),
     the ghost's tile is in plain sight in each but the lantern's (lost), and the shortest way from the start: its moves, the moves
     themselves (way: "v+1", "v-1" the diorama, "2+1" piece 2, "lever0", "walk") and the corners it walks from (views). */
  function prove(L) {
    var turners = [], boards = {};
    var out = { layouts: 0, clashes: 0, buried: 0, hidden: 0, half: 0, ledge: 0, cross: 0, twice: 0, real: 0, short: 0, states: 0, stuck: 0, lost: 0, moves: -1, way: [], views: [] };
    L.pieces.forEach(function (P, p) { if (P.turn) turners.push(p); });
    for (var n = 0, all = Math.pow(4, turners.length), pulls = levers(L); n < all << pulls; n++) {
      var rs = L.pieces.map(function () { return 0; }).concat(bits(Math.floor(n / all), pulls)), solid = {}, joins = {}, f = L.floor;
      turners.forEach(function (p, i) { rs[p] = Math.floor(n / Math.pow(4, i)) % 4; });
      out.layouts++;
      L.pieces.forEach(function (P, p) { P.tiles.forEach(function (T, t) {
        var q = place(L, rs, 0, p, t), k = q.x + ',' + q.z + ',' + q.y;
        if (solid[k] || q.x < f[0] || q.z < f[1] || q.x + 1 > f[2] || q.z + 1 > f[3]) out.clashes++;
        solid[k] = 1;
        L.pieces.forEach(function (O, o) {
          var c = place(L, rs, 0, o, O.post || 0);
          if (c.y > q.y && c.x === q.x && c.z === q.z) out.clashes++;   // a tile inside a post
          if (O.lift != null && o !== p) O.tiles.forEach(function (U, u) { var e = place(L, rs, 0, o, u); if (e.x === q.x && e.z === q.z && q.y >= Math.min(O.at[1], O.lift) && q.y <= Math.max(O.at[1], O.lift)) out.clashes++; });   // or in a platform's way
        });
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
        if (heightOf(L, rs, a[0]) === heightOf(L, rs, a[2])) { out.real++; if (joins[k] < 4) out.short++; }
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
      for (var g = 0; g < pulls; g++) { var r3 = c.rs.slice(); r3[L.pieces.length + g] ^= 1; add(c.v, r3, c.walker, i, 'lever' + g); }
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
  var REACH = [1.25, 1.1];                  // the gold ring's radius, as a share of the way from the slab's middle to a corner: on a wide stage, on a narrow one
  var TURN = 0.32, SPIN = 0.5, LIFT = 0.55, STRIDE = 2.6; // a quarter turn of a blue tower, of the diorama, a pull of a lever (s); the ghost's walk (cells a second)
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
        [P.at[1], P.lift == null ? P.at[1] : P.lift].forEach(function (y) {
          [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { pts.push([x + i, y, z + j]); }); });
          pts.push([x + 0.5, y + 0.8, z + 0.5]);
        });
      });
    });
    return pts;
  }
  // a point of a level, from its middle c, with the diorama turned ang quarter turns clockwise
  function turned(q, c, ang) {
    var a = ang * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a), x = q[0] - c[0], z = q[2] - c[2];
    return [x * cs - z * sn, q[1] - c[1], x * sn + z * cs];
  }
  function halfOf(L) { var f = L.floor; return Math.sqrt(Math.pow(f[2] - f[0], 2) + Math.pow(f[3] - f[1], 2)) / 2; }   // from the slab's middle to a corner
  // where lever j's platform floats, across the screen and toward the viewer from the slab's middle: outside the circle the slab's corners go round, its
  // knob too, and clear of the ring; the first to the right, the second to the left. On a narrow stage further in and lower
  function aside(L, j, narrow) {
    var d = halfOf(L), at = narrow ? [d * 0.62 + 1.15, d * 0.8 + 2.95] : [1.65 + d * 1.03, 2.7 + d * 0.48];
    return [j ? -at[0] : at[0], at[1]];
  }
  /* Two ways to lay the stage out: 0 wide, 1 narrow (a phone held upright), with a smaller ring and the levers underneath. In each, a level turns about the
     middle of its slab, at the height that centres its pictures from the four corners, ring and levers included, and is as big as the frame allows: the
     frame is the biggest level's, and a smaller level is scaled up to fill it (k).
     Of a layout: fit, each level's { c, k }; w, h, half the frame's width and height. A narrow stage's frame is as wide as its widest level and
     TALL times as tall, and a level taller than that is scaled down to it.
     The view takes in the whole frame, in the part of the stage above the view bar (lensOf()) */
  var TALL = 1.05;
  var LAYOUTS = [0, 1].map(function (narrow) {
    var o = { w: 0, h: 0 };
    o.fit = LEVELS.map(function (L) {
      var f = L.floor, c = [(f[0] + f[2]) / 2, 0, (f[1] + f[3]) / 2], w = 0, lo = 1e9, hi = -1e9, pts = cornersOf(L), ring = halfOf(L) * REACH[narrow];
      for (var v = 0; v < 4; v++) pts.forEach(function (q) { var t = turned(q, c, v), u = dot(t, UP); w = Math.max(w, Math.abs(dot(t, RIGHT))); lo = Math.min(lo, u); hi = Math.max(hi, u); });
      w = Math.max(w, ring + 0.15); lo = Math.min(lo, -ring * 0.577 - 0.62); hi = Math.max(hi, ring * 0.577 - 0.4);
      if (levers(L)) { var at = aside(L, 0, narrow); w = Math.max(w, at[0] + 0.8); lo = Math.min(lo, -at[1] * 0.577 - 0.85); }
      c[1] = (lo + hi) / 2 / UP[1];
      return { c: c, w: w, h: (hi - lo) / 2 };
    });
    o.fit.forEach(function (f) { o.w = Math.max(o.w, f.w); o.h = Math.max(o.h, f.h); });
    if (narrow) o.h = Math.min(o.h, o.w * TALL);
    o.fit.forEach(function (f) { f.k = Math.min(narrow ? o.w / f.w : 9, o.h / f.h, 1.5); });
    o.fit.forEach(function (f) { o.w = Math.max(o.w, f.w * f.k); });   // (a wide stage has width to spare)
    return o;
  });
  // the lens (degrees) for a stage aspect times as wide as it's tall, with this share of its height above the view bar
  function lensOf(o, aspect, share) { return 2 * Math.atan(Math.max(o.h / share, o.w / aspect) * 1.05 / FAR) / D2R; }
  function narrowAt(aspect, share) { return aspect < LAYOUTS[0].w * share / LAYOUTS[0].h ? 1 : 0; }   // too narrow for the wide one at its full size
  var VIEW = { id: 'see', label: 'See it', eye: SEE.map(function (c) { return c * FAR; }), look: [0, 0, 0], deep: DEEP, fov: lensOf(LAYOUTS[0], 9, 0.85) };

  /* ---------- Drawing: flat-toned boxes and discs, gathered into one geometry ---------- */
  var uvOf = null;   // where a surface is in the stone's picture (track-stone.js), once the space is built
  function Buf() { this.p = []; this.c = []; this.uv = []; this.sides = []; }   // sides: which vertices are toned by where they face (shade()): { at, n, dir, tone }
  Buf.prototype.quad = function (a, b, c, d, col, uv) {   // counter-clockwise seen from outside. uv: its corners' places in the material's picture
    var p = this.p, cl = this.c, t = this.uv, w = uvOf ? uvOf('white', 0, 0) : [0, 0], q = uv || [w, w, w, w];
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
      post: post(pal.trackStonePost, 'post', 0.86, 0.58), pillar: post(pal.trackBluePost, 'pillar', 0.92, 0.66),
      tile: tone(pal.trackStone, pal.trackStoneGroove, pal.trackStoneSide, { top: 'top', gro: 'gro', side: 'side', many: [4, 4] }),
      lift: tone(pal.trackRed, pal.trackRedGroove, pal.trackRedSide, { top: 'ltop', gro: 'lgro', side: 'lside', many: [1, 1] }), liftPost: post(pal.trackRedPost, 'lpillar', 0.94, 0.68),
      lift2: tone(pal.trackJade, pal.trackJadeGroove, pal.trackJadeSide, { top: 'jtop', gro: 'jgro', side: 'jside', many: [1, 1] }), lift2Post: post(pal.trackJadePost, 'jpillar', 0.94, 0.68),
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
    var P = L.pieces[p], tone = P.turn ? tones.turn : P.lift != null ? (P.by ? tones.lift2 : tones.lift) : tones.tile, local = P.turn && r == null;
    P.tiles.forEach(function (T, t) {
      var d = quarter(T[0], T[1], r || 0), opens = T[2].map(function (s) { return (s + (r || 0)) % 4; });
      var cx = local ? d[0] : P.at[0] + d[0] + 0.5, cz = local ? d[1] : P.at[2] + d[1] + 0.5;
      drawTile(b, cx, P.at[1], cz, opens, tone, p * 5 + t * 3 + (P.turn ? 1 : 0));
      if (P.turn && t === 0) b.ring(cx, P.at[1] + 0.004, cz, 0.31, 0.41, tones.knob, 28);
    });
  }
  // what never moves on the diorama: the slab, the posts and the fixed pieces (not what a lever moves; model: the hall's, which has the blue towers' posts too)
  function drawFixed(b, L, tones, model) {
    var f = L.floor;
    b.box(f[0], -THICK - SLAB, f[1], f[2], -THICK, f[3], tones.floor);
    L.pieces.forEach(function (P, p) {
      if (P.lift != null) return;
      if (P.at[1] > 0 && (!P.turn || model)) {
        var T = P.tiles[P.post || 0], cx = P.at[0] + T[0] + 0.5, cz = P.at[2] + T[1] + 0.5;
        b.box(cx - POST / 2, -THICK, cz - POST / 2, cx + POST / 2, P.at[1] - THICK, cz + POST / 2, P.turn ? tones.pillar : tones.post);
      }
      if (!P.turn) drawPiece(b, L, p, tones);
    });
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
  // the ring the diorama turns in, R its radius
  function hoop(THREE, pal, R) { var ks = [], i; for (i = 0; i <= 144; i++) ks.push([-Math.PI + 2 * Math.PI * i / 144, 0.025]); return onCircle(THREE, pal, R, ks, 0.012); }
  // an arrowhead on it. s: by the left (-1) or the right (1) corner; f: the one nearer the viewer (1) or the farther (-1)
  function arrowhead(THREE, pal, R, s, f) {
    var A = s * Math.PI / 2, to = -s * f, a = 1.45 / R, HEAD = 0.78 / R;
    return onCircle(THREE, pal, R, [[A + to * a, 0], [A + to * a, 0.3], [A + to * (a + HEAD), 0]], 0.045);
  }

  // the placard's why, and what it adds once a level with a lever is done
  var seenLift = false;
  var WHY = 'The pieces never touched. They stand at different heights, with open air between them, and each join works from only one of the four corners.\n\nFrom that corner, nothing tells you that the two ends are at different heights. Two depth cues usually would. Farther things look smaller, and parallel edges seem to draw together in the distance (linear perspective), but this view is drawn from so far away that a far piece is as big as a near one. And a nearer thing covers part of whatever is behind it (interposition), but nothing covers any part of a join.\n\nSo your brain goes by what it knows about tracks: edges that meet belong to one path (top-down processing). The towers tell you the pieces are at different heights. The track tells you it’s flat. You can see both, and they can’t both be true.';
  var LIFTS = '\n\nFrom the fourth track on, platforms rise and sink as well. In a picture like this one, higher up and farther back can look exactly the same. So a platform that rises seems to slide back across the floor, and it meets new neighbors without coming any nearer to them.';

  /* ---------- The levers, and what they move ---------- */
  function flatPaint(THREE, color, side) { return paint(THREE, { color: color, side: side || THREE.DoubleSide }); }
  // an arrow on a pillar, facing the viewer and pointing up, h long, its middle at 0. mark: with two levers, which one's knob it carries at its tail (0 a ball, 1 a diamond)
  function upArrow(THREE, pal, h, mark) {
    var o = new THREE.Group(), a = h / 2, w = 0.2, t = 0.075, n = a - 0.24, p = [[-t, -a], [t, -a], [t, n], [-t, n], [-w, n], [w, n], [0, a]], v = [], g = new THREE.BufferGeometry();
    [0, 1, 2, 0, 2, 3, 4, 5, 6].forEach(function (i) { v.push(p[i][0], p[i][1], 0); });
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    var back = new THREE.Mesh(g, flatPaint(THREE, pal.trackSignEdge)), front = new THREE.Mesh(g, flatPaint(THREE, pal.trackSign.clone()));
    back.position.set(0.028, -0.03, -0.02);
    o.add(back, front); o.front = front;
    if (mark != null) [[0.15, pal.trackSignEdge, 0.004], [0.112, mark ? pal.trackKnobJade : pal.trackKnobRed, 0.008]].forEach(function (q) {
      var m = new THREE.Mesh(new THREE.CircleGeometry(q[0] * (mark ? 1.2 : 1), mark ? 4 : 24), flatPaint(THREE, q[1]));
      m.position.set(0, -0.31, q[2]); o.add(m);
    });
    return o;
  }
  // lever j on its own bit of floor: a tile of the level's stone on broken rock. arm leans left and right as you see it
  function makeLever(THREE, pal, j, tones, flat, unseen, focusMat) {
    var stand = new THREE.Group(), b = new Buf(), arm = new THREE.Group(), D = 0.47, F = -THICK - 0.2, rock = tones.floor.sides;
    drawTile(b, 0, 0, 0, [], tones.tile, 2);
    b.box(-D, F, -D, D, -THICK, D, { map: 'slabside', sides: rock });
    var tip = [0.08, -1.0, -0.05], mid = [[-0.36, -0.55, -0.3], [-0.3, -0.62, 0.34], [0.33, -0.55, 0.3], [0.34, -0.6, -0.34]], rim = [[-D, F, -D], [-D, F, D], [D, F, D], [D, F, -D]];
    [[1, 2, S_], [2, 3, E_], [3, 0, N_], [0, 1, W_]].forEach(function (e, i) {
      var u = i * 1.1, uv = [[0.1, 0.45], [0.8, 0.45], [0.94, 0.12], [0, 0.12]].map(function (q) { return uvOf('slabside', u + q[0], q[1]); });
      b.side(mid[e[0]], mid[e[1]], rim[e[1]], rim[e[0]], e[2], { col: rock.col, hi: 0.66, lo: 0.44 }, uv);
      b.side(tip, tip, mid[e[1]], mid[e[0]], e[2], { col: rock.col, hi: 0.54, lo: 0.36 }, uv);
    });
    var metal = flatPaint(THREE, pal.lanternCold, THREE.FrontSide), dim = flatPaint(THREE, pal.lanternDarkCold, THREE.FrontSide), line = flatPaint(THREE, pal.ghostLine, THREE.BackSide), knob = flatPaint(THREE, (j ? pal.trackKnobJade : pal.trackKnobRed).clone(), THREE.FrontSide);
    function piece(to, geo, m, y) { var o = new THREE.Mesh(geo, m); o.position.y = y; to.add(o); return o; }
    piece(arm, new THREE.CylinderGeometry(0.045, 0.045, 0.72, 14), metal, 0.36); piece(arm, new THREE.CylinderGeometry(0.062, 0.062, 0.72, 14), line, 0.36);
    if (j) [[0.17, knob], [0.2, line]].forEach(function (q) { piece(arm, new THREE.OctahedronGeometry(q[0]), q[1], 0.82).scale.y = 1.15; });
    else arm.add(egg(THREE, knob, false, [0, 0.8, 0], [0.13, 0.13, 0.13]), egg(THREE, line, false, [0, 0.8, 0], [0.15, 0.15, 0.15]), egg(THREE, flatPaint(THREE, pal.trackKnobGlint, THREE.FrontSide), false, [-0.045, 0.85, 0.095], [0.035, 0.03, 0.02]));
    var face = new THREE.Group(), fb = new Buf();
    face.rotation.y = Math.PI / 4; face.add(arm);
    stand.add(new THREE.Mesh(b.geometry(THREE), flat), face);
    piece(stand, new THREE.CylinderGeometry(0.2, 0.24, 0.12, 24), dim, 0.06); piece(stand, new THREE.CylinderGeometry(0.2, 0.2, 0.012, 24), metal, 0.125);
    piece(stand, new THREE.BoxGeometry(1.5, 1.8, 1.5), unseen, 0.35);   // what the pointer picks
    fb.ring(0, 0.012, 0, 0.36, 0.45, { r: 1, g: 1, b: 1 }, 36);
    var focus = new THREE.Mesh(fb.geometry(THREE), focusMat);
    focus.visible = false; stand.add(focus);
    return { stand: stand, arm: arm, knob: knob, focus: focus };
  }

  M.exhibit({
    id: ID,
    title: 'Impossible track',
    fox: 'There’s a little ghost in one of these alcoves who can’t find the way home to its lantern.',
    room: 'expectations',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    puzzle: true,
    more: [NINTH],
    keeps: 'how far you’ve got in Impossible track',
    terms: ['top-down-processing', 'interposition', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.B.2'],
    track: { levels: LEVELS, prove: prove, board: board, next: next, isGoal: isGoal, walk: walk, start: startOf },   // the layout and its rules, for scripted checks
    hint: {
      keys: 'Track: click or drag to turn it, or press the left or right arrow key. Click or drag a blue tower to turn just that tower. Click a lever to move the platforms of its color. Space sets the ghost walking.',
      touch: 'Track: tap or drag to turn it. Tap or drag a blue tower to turn just that tower. Tap a lever to move the platforms of its color.',
      pieces: false
    },
    placard: {
      goal: 'Get the little ghost home to its lantern. The third track wins a moon shard, and the ninth and last wins another.\n\nTurn the whole track to see it from another corner: click or drag beside it, press Turn left or Turn right, or use the left and right arrow keys. Go sends the ghost along the track as far as it can walk.\n\nThe second and third tracks have blue towers that also turn by themselves: click or drag one, or Tab to it and press the left or right arrow key.',
      goalOnly: true,
      saw: 'A ghost walking home along a stone track. Pieces that stood well apart joined into one track when you turned it to the right corner, and came apart again as you turned on. The ghost crossed every join without a jump.\n\nOn the third track it started on top of a tower and finished at that tower’s foot, though every stretch it walked looked flat.',
      why: function () { return WHY + (seenLift ? LIFTS : ''); },
      tryThis: 'Line up a join, then drag the track slowly and watch the join open.\n\nOn the third track, one join holds from every corner. To find it, turn the second blue tower the ghost comes to so that its platform points at the short track beside it. Those two really do touch. Where does that way lead?\n\nSix more tracks follow the third, with levers that raise and lower platforms. The ninth wins a second moon shard.'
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
      var stone = M.trackStone.make(THREE, pal, { thick: THICK, slab: SLAB });
      uvOf = stone.uvOf;
      var flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, map: stone.picture(LEVELS[0].stone) });
      var unseen = new THREE.MeshBasicMaterial({ visible: false });
      var focusMat = new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false });

      // every level, built now (they're small) and shown one at a time: root turns about the slab's middle, body holds the
      // level in its own coordinates (LEVELS')
      var levels = LEVELS.map(function (L, i) {
        var root = new THREE.Group(), body = new THREE.Group(), b = new Buf(), turners = [], many = levers(L);
        root.add(body);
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
        // the platforms the levers move: each a group that rises and sinks, on a pillar that grows and shrinks under it
        var lifts = [];
        L.pieces.forEach(function (P, p) {
          if (P.lift == null) return;
          var g = new THREE.Group(), tb = new Buf(), pb = new Buf(), T = P.tiles[P.post || 0], cx = P.at[0] + T[0] + 0.5, cz = P.at[2] + T[1] + 0.5;
          drawPiece(tb, L, p, tones);
          pb.box(cx - POST / 2, -THICK, cz - POST / 2, cx + POST / 2, P.at[1] - THICK, cz + POST / 2, P.by ? tones.lift2Post : tones.liftPost);
          var pgeo = pb.geometry(THREE), sign = upArrow(THREE, pal, 0.62, many > 1 ? P.by || 0 : null);
          g.add(new THREE.Mesh(tb.geometry(THREE), flat), new THREE.Mesh(pgeo, flat)); body.add(g, sign);
          lifts.push({ P: P, g: g, geo: pgeo, sides: pb.sides, sign: sign, cx: cx, cz: cz, by: P.by || 0 });
        });
        // the levers: they keep their places on the screen. Each is one piece for the pointer with the platforms it moves (unseen boxes that follow them)
        var pulls = [];
        for (var j = 0; j < many; j++) pulls.push((function (j) {
          var g = new THREE.Group(), u = makeLever(THREE, pal, j, tones, flat, unseen, focusMat), grips = new THREE.Group(), gb = new THREE.Group();
          grips.add(gb);
          lifts.forEach(function (o) {
            if (o.by !== j) return;
            o.grips = o.P.tiles.map(function (T) { var m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 1), unseen); m.position.set(o.P.at[0] + T[0] + 0.5, 0, o.P.at[2] + T[1] + 0.5); gb.add(m); return m; });
            o.post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.8), unseen); o.post.position.set(o.cx, 0, o.cz); gb.add(o.post);
          });
          g.add(u.stand, grips); g.visible = false; sc.add(g);
          u.lever = true; u.j = j; u.grips = grips; u.gripBody = gb; g.userData = u;
          return g;
        })(j));
        // the ring and its arrowheads, one set for each layout: they lie still while the diorama turns in them
        var still = new THREE.Group();
        var rings = REACH.map(function (reach) {
          var o = new THREE.Group(), R = halfOf(L) * reach;
          o.arrows = [[-1, 1], [-1, -1], [1, 1], [1, -1]].map(function (w) { var m = arrowhead(THREE, pal, R, w[0], w[1]); m.userData.way = w[0] * w[1]; m.userData.at = w; return m; });   // way: which way a click by it turns the diorama
          o.add(hoop(THREE, pal, R)); o.arrows.forEach(function (m) { o.add(m); });
          still.add(o);
          return o;
        });
        still.rotation.y = Math.PI / 4; still.visible = false; sc.add(still);
        root.visible = false;
        sc.add(root);
        return { still: still, rings: rings, L: L, root: root, body: body, turners: turners, lifts: lifts, levers: pulls, k: 1, geo: geo, sides: b.sides };
      });
      // every level where the layout has it (LAYOUTS)
      var layout = -1, SNAP = 0.4, snap = SNAP, lens = { now: VIEW.fov, to: VIEW.fov, aspect: 0 };   // snap: how long the lens still changes at once (s)
      function arrange(n) {
        layout = n;
        levels.forEach(function (o, i) {
          var fit = LAYOUTS[n].fit[i], c = fit.c, k = fit.k;
          o.k = k;
          o.root.scale.setScalar(k); o.body.position.set(-c[0], -c[1], -c[2]);
          o.still.scale.setScalar(k); o.still.position.y = (-c[1] - THICK - SLAB / 2) * k;
          o.rings.forEach(function (g, j) { g.visible = j === n; });
          o.levers.forEach(function (g, j) {
            var at = aside(o.L, j, n), u = g.userData;
            u.stand.scale.setScalar(k); u.stand.position.set((at[0] + at[1]) * Math.SQRT1_2 * k, -c[1] * k, (at[1] - at[0]) * Math.SQRT1_2 * k);
            u.grips.scale.setScalar(k); u.gripBody.position.copy(o.body.position);
          });
        });
      }
      arrange(0);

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

      var st = { level: 0, v: 0, rs: [], walker: null, done: 0 };   // done: how many levels have been finished, in order
      var spin = { ang: 0, from: 0, to: 0, t: 1 };   // the diorama, in quarter turns clockwise seen from above
      var ups = [0, 1].map(function () { return { k: 0, from: 0, to: 0, t: 1 }; });   // each lever: 0 as the level starts, 1 thrown
      var run = null;        // the ghost walking: { path, t, s, side, dur }
      var settling = null;   // the ghost in its lantern, before the level is over: { t }
      var bump = null;       // the ghost stepping toward where it can't walk: { t, side }
      var swap = null;       // a change in the dark: { act, t, phase: "wait" | "out" | "in" }
      var queued = false;    // Go pressed while something was still turning
      var later = 0;         // a turn of the diorama pressed while it couldn't turn
      // a press or a drag: { g (the blue tower or the lever it began on, or null), px, moved, base }; on a lever, lever: true and onStand (on the lever itself,
      // not a platform it moves); on a tower also turned (quarter turns so far), arm (whether it's held
      // by its platform) and last (the pointer's angle round its post)
      var held = null;
      var over = { g: null, at: null };    // what the pointer is over: a blue tower, or by which arrowhead (wayAt())
      var clicked = { what: null, at: 0 }; // the last click that counted (again())
      var msg = '', ui = {}, proof = null;
      var _p = new THREE.Vector3(), _plane = new THREE.Plane(), _hit = new THREE.Vector3(), _mid = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
      function lv() { return levels[st.level]; }
      function ease(k) { return 1 - Math.pow(1 - k, 3); }
      function easeBoth(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
      function turnerOf(p) { return lv().turners.filter(function (g) { return g.userData.p === p; })[0] || null; }
      function dragging() { return !!held && !held.g && held.moved > 8; }
      function moving() { return ups.some(function (u) { return u.t < 1; }); }
      function settled() { return spin.t >= 1 && !dragging(); }
      function turning() { return !settled() || !!(held && held.g && !held.lever && held.moved > 8) || moving() || lv().turners.some(function (g) { return g.userData.t < 1; }); }
      function locked() { return !!(run || settling || swap); }

      // the middle of a tile's top on the diorama (the body's coordinates), with its piece wherever its turn has got to
      function topOf(p, t, out) {
        var P = lv().L.pieces[p], g = P.turn ? turnerOf(p) : null, T = P.tiles[t];
        if (!g) return out.set(P.at[0] + T[0] + 0.5, P.at[1] + (P.lift == null ? 0 : (P.lift - P.at[1]) * ups[P.by || 0].k), P.at[2] + T[1] + 0.5);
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
      function placeLifts() {
        var o = lv(), turn = Math.PI / 4 + spin.ang * Math.PI / 2;
        o.lifts.forEach(function (l) {
          var k = ups[l.by].k, by = (l.P.lift - l.P.at[1]) * k, h = l.P.at[1] + by, a = l.geo.attributes.position, t = l.geo.attributes.uv, foot = uvOf('lpillar', 0, h)[1];
          l.g.position.y = by;
          for (var i = 0; i < a.count; i++) if (i % 6 === 0 || i % 6 === 1 || i % 6 === 3) { a.setY(i, -THICK - by); t.setY(i, foot); }   // the pillar's foot stays on the slab
          a.needsUpdate = t.needsUpdate = true;
          if (l.shown !== spin.ang) { l.shown = spin.ang; shade(l.geo, l.sides, spin.ang); }
          l.sign.rotation.y = turn; l.sign.position.set(l.cx + Math.sin(turn) * 0.38, h / 2 - 0.1, l.cz + Math.cos(turn) * 0.38);
          l.sign.scale.set(1, (l.P.lift > l.P.at[1] ? 1 : -1) * Math.cos(Math.PI * k) * Math.min(1, (h - 0.2) / 0.8), 1);   // it points the way the platform goes next
          l.grips.forEach(function (m) { m.position.y = h; }); l.post.position.y = h / 2 - THICK; l.post.scale.y = Math.max(0.1, h);
        });
        o.levers.forEach(function (g, j) { g.userData.arm.rotation.z = (j ? -0.5 : 0.5) * Math.cos(Math.PI * ups[j].k); g.userData.grips.rotation.y = -spin.ang * Math.PI / 2; });
      }
      function pullLever(j) {
        if (locked() || j >= lv().levers.length) return false;
        var n = lv().L.pieces.length + j, u = ups[j];
        st.rs[n] ^= 1;
        u.from = u.k; u.to = st.rs[n]; u.t = 0;
        if (sctx.reduced()) { u.k = u.to; u.t = 1; }
        bump = null; puzzled = 0; say(''); placeAll();
        return true;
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
        function near(u, on) { return u.k = (u.k || 0) + ((on ? 1 : 0) - (u.k || 0)) * Math.min(1, dt * 14); }
        function to(m, on) { m.material.color.copy(pal.trackSign).lerp(pal.trackSignLit, near(m.userData, on)); }
        lv().turners.forEach(function (g) { var u = g.userData; to(u.sign, over.g === g || u.focus.visible || u.t < 1 || !!held && held.g === g); });
        var way = spin.t < 1 && !dragging() ? (spin.to > spin.from ? 1 : -1) : 0, o = over.at;
        lv().levers.forEach(function (g, j) {
          var v = g.userData, on = over.g === g || v.focus.visible || ups[j].t < 1;
          v.knob.color.copy(j ? pal.trackKnobJade : pal.trackKnobRed).lerp(j ? pal.trackKnobJadeLit : pal.trackKnobRedLit, near(v, on));
          lv().lifts.forEach(function (l) { if (l.by === j) to(l.sign.front, on); });
        });
        lv().rings[layout].arrows.forEach(function (m) { var u = m.userData; to(m, dragging() || way === u.way || !way && !!o && o.s === u.at[0] && o.f === u.at[1]); });
      }
      function again(what) { var t = performance.now(), yes = clicked.what === what && t - clicked.at < TWICE; if (!yes) clicked = { what: what, at: t }; return yes; }   // the second click of a double one
      function placeAll() {
        var o = lv(), a = -spin.ang * Math.PI / 2;
        if (o.root.rotation.y !== a || o.shown !== spin.ang) { o.root.rotation.y = a; o.shown = spin.ang; shade(o.geo, o.sides, spin.ang); }
        placePieces(); placeLifts(); placeGhost();
      }

      function load(i) {
        var s0 = startOf(LEVELS[i]);
        st.level = i; st.v = s0.v; st.rs = s0.rs; st.walker = s0.walker;
        run = settling = bump = null; queued = false; later = 0; held = null; msg = LEVELS[i].say || '';
        ups.forEach(function (u) { u.k = u.from = u.to = 0; u.t = 1; });
        flat.map = stone.picture(LEVELS[i].stone);
        spin.ang = spin.from = spin.to = s0.v; spin.t = 1;
        levels.forEach(function (o, j) { o.root.visible = o.still.visible = j === i; o.levers.forEach(function (g) { g.visible = j === i; }); });
        lv().body.add(figure);
        lv().turners.forEach(function (g) { var u = g.userData; u.ang = u.from = u.to = st.rs[u.p]; u.t = 1; });
        puzzled = 0; glow = 0; lamps[i].light(0); over.g = over.at = null;
        look(); placeAll(); refresh();
      }
      // how far she has got (sctx.keep()): finished levels stay open, and so does the next. A puzzle solved with nothing kept has its first three done
      (function () {
        var was = sctx.kept(), n = was && was.done >= 0 && was.done <= LEVELS.length ? Math.floor(was.done) : 0;
        st.done = Math.max(n, sctx.isSolved(NINTH) ? SHARDS[1] : sctx.isSolved() ? SHARDS[0] : 0);
        st.begin = Math.min(st.done, LEVELS.length - 1);
        if (was && was.level >= 0 && was.level <= st.begin) st.begin = Math.floor(was.level);
        seenLift = st.done > 3;
      })();
      function keep() { if (st.done) sctx.keep({ done: st.done, level: st.level }); }
      function nextOpen() { return won(lv().L, st.walker) && !locked() && st.level + 1 < LEVELS.length && st.level < st.done; }   // home, with another level to go on to
      function refresh() {
        if (!ui.go) return;
        ui.read.textContent = msg;
        ui.go.textContent = !nextOpen() ? 'Go' : st.level + 1 === SHARDS[0] && st.done === SHARDS[0] ? 'Keep playing' : 'Next level';
        M.controls.say(ui.pick, 'Level ' + (st.level + 1));
        var of = document.createElement('span'); of.className = 'when-wide'; of.textContent = ' / ' + LEVELS.length; ui.pick.button.appendChild(of);
        ui.levels.forEach(function (b, j) { b.disabled = j > st.done; b.setAttribute('aria-pressed', j === st.level ? 'true' : 'false'); });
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
        if (nextOpen()) { goTo(st.level + 1); return; }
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
        var first = st.level >= st.done;
        if (first) { st.done = st.level + 1; seenLift = st.done > 3; }
        keep(); say('Home safe!');
        if (!first) return;
        if (st.done === SHARDS[0]) sctx.solve();
        else if (st.done === SHARDS[1]) sctx.solve(NINTH);
        else dark(function () { load(st.level + 1); keep(); }, true);
      }
      function goTo(i) {
        var s0 = startOf(lv().L);
        if (i === st.level && st.v === s0.v && !won(lv().L, st.walker) && st.rs.join() === s0.rs.join() && st.walker.from < 0) return;
        run = settling = null;
        dark(function () { load(i); keep(); });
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
        el.textContent = '';
        el.appendChild(ui.go = button('Go', onGo));
        el.appendChild(button('Turn left', function () { spinBy(1); }));
        el.appendChild(button('Turn right', function () { spinBy(-1); }));
        var seg = document.createElement('div');
        seg.className = 'segmented';
        ui.levels = LEVELS.map(function (L, j) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = String(j + 1); b.setAttribute('aria-label', 'Level ' + (j + 1));
          b.addEventListener('click', function () { M.controls.close(true); if (!swap) goTo(j); });
          seg.appendChild(b);
          return b;
        });
        el.appendChild(ui.pick = M.controls.opens('Level', seg));
        ui.read = document.createElement('span');
        ui.read.className = 'view-read steady'; ui.read.setAttribute('role', 'status');
        el.appendChild(ui.read);
        el.hidden = false;
        refresh();
      }

      load(st.begin);

      // a drag: a blue tower or its platform turns with the pointer; anywhere else turns the diorama, its near side going the way the pointer does
      function angleOf(at) { held.g.getWorldPosition(_mid); return Math.atan2(at.z - _mid.z, at.x - _mid.x); }   // a point's angle round the held tower, clockwise seen from above
      function pull(dx, dy, ray) {
        held.px += dx; held.moved += Math.abs(dx) + Math.abs(dy);
        if (held.lever) { if (held.onStand || held.moved <= 8) return; held = { g: null, px: held.px, moved: held.moved, base: spin.ang }; }   // a drag from a platform a lever moves turns the diorama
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
        if (h && h.lever) { held = null; if (!again(h.g)) pullLever(h.g.userData.j); return; }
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
        pieces: function () { return lv().turners.concat(lv().levers); },
        update: function (dt) {
          lv().turners.forEach(function (g) {
            var u = g.userData;
            if (u.t >= 1) return;
            u.t = Math.min(1, u.t + dt / TURN);
            u.ang = u.from + (u.to - u.from) * ease(u.t);
          });
          snap = Math.max(0, snap - dt); lens.now += (lens.to - lens.now) * Math.min(1, dt * 8);
          ups.forEach(function (u) { if (u.t < 1) { u.t = Math.min(1, u.t + dt / LIFT); u.k = u.from + (u.to - u.from) * easeBoth(u.t); } });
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
              if (swap.t >= 0.35) { curtain.visible = false; swap = null; refresh(); }
            }
          }
          puzzled = Math.max(0, puzzled - dt / 0.9);
          glow += ((won(lv().L, st.walker) && !run ? 1 : 0) - glow) * Math.min(1, dt * 7);
          lamps[st.level].light(glow); ghost.cloth.color.setRGB(1, 1 - 0.05 * glow, 1 - 0.22 * glow);   // warm in its light
          lamps[st.level].ring.rotation.y = Math.PI / 4 + spin.ang * Math.PI / 2;
          signs(dt); look(sctx.reduced() ? null : dt); placeAll();
        },
        controls: function (el) { ui = { el: el }; snap = SNAP; showControls(); },
        solved: function () { refresh(); },
        // the lens follows the stage's shape at once, and eases when only the view bar grows or shrinks
        camera: function (id, out) {
          var n = narrowAt(out.aspect, out.share), to = lensOf(LAYOUTS[n], out.aspect, out.share);
          if (n !== layout) { arrange(n); placeAll(); snap = SNAP; }
          if (lens.aspect !== out.aspect || snap > 0 || sctx.reduced()) lens.now = to;
          lens.aspect = out.aspect; lens.to = to; out.fov = lens.now;
        },
        grab: function (g, point) {
          if (locked()) return false;
          if (g.userData.lever) { g.userData.stand.getWorldPosition(_mid); held = { g: g, lever: true, px: 0, moved: 0, onStand: !point || point.distanceTo(_mid) < 1.7 * lv().k }; return true; }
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
        focus: function (g) { levels.forEach(function (o) { o.turners.concat(o.levers).forEach(function (x) { x.userData.focus.visible = x === g; }); }); },
        key: function (code, view, g) {
          if (code === 'Space' || code === 'Enter') { onGo(); return true; }
          if (g && g.userData.lever && code.indexOf('Arrow') === 0) { pullLever(g.userData.j); return true; }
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
          ups.forEach(function (u) { u.k = u.to; u.t = 1; });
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
            level: st.level, levels: LEVELS.length, view: st.v, ang: spin.ang, rs: st.rs.slice(), walker: { p: st.walker.p, t: st.walker.t, from: st.walker.from }, done: st.done, layout: layout, stone: L.stone, solved: sctx.isSolved(),
            busy: locked() || turning(), walking: !!run, swapping: !!swap, dark: curtain.visible ? curtain.material.opacity : 0, msg: msg, won: won(L, st.walker),
            ghostAt: out(v.copy(foot)), inFront: figure.position.y > KEEP - 0.1, looks: yaw, lantern: at(L.goal[0], L.goal[1]), start: at(L.start[0], L.start[1]),
            turners: lv().turners.map(function (g) { var P = L.pieces[g.userData.p]; return { p: g.userData.p, r: st.rs[g.userData.p], pivot: at(g.userData.p, 0), tip: at(g.userData.p, P.tiles.length - 1), focus: g.userData.focus.visible, lit: g.userData.sign.userData.k || 0 }; }),
            tiles: L.pieces.map(function (P, p) { return P.tiles.map(function (T, t) { var q = b.tiles.filter(function (o) { return o.p === p && o.t === t; })[0]; return { at: at(p, t), cell: [q.a, q.b], y: q.y, hidden: q.cov }; }); }),
            half: halfOf(L) * lv().k, slab: [-THICK - SLAB, -THICK].map(function (y) { return (y + lv().body.position.y) * lv().k; }), corners: cornersOf(L).map(function (q) { return out(v.fromArray(q)); }),
            levers: lv().levers.map(function (g, j) { var u = g.userData; return { at: u.stand.localToWorld(v.set(0, 0.5, 0)).toArray(), thrown: st.rs[L.pieces.length + j], k: ups[j].k, lit: u.k || 0, focus: u.focus.visible, box: [[-0.5, 0], [0.5, 0], [0, -1], [0, 0.95]].map(function (q) { return u.stand.localToWorld(v.set(q[0], q[1], -q[0])).toArray(); }) }; }),
            lifts: lv().lifts.map(function (l) { return { by: l.by, up: l.sign.scale.y, lit: l.sign.front.userData.k || 0, at: at(L.pieces.indexOf(l.P), 0) }; }),
            heads: lv().rings[layout].arrows.map(function (m) { return { way: m.userData.way, lit: m.userData.k || 0, at: m.localToWorld(v.fromBufferAttribute(m.geometry.attributes.position, 0)).toArray() }; }),
            scale: lv().k, see: SEE, far: FAR, gap: GAP, proof: proof
          };
        }
      };
    }
  });
})();
