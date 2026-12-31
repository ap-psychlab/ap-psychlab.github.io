/* Exhibit: Shell game (selective attention; a puzzle), full size, in the nook of the Attention gallery's annex.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   A moon shard under one of the cups on a table. Shuffle, and the cups trade places; then you pick one (a click or a tap;
   by keyboard its number, counted from the front left, or Tab to it and Enter). Five rounds (ROUNDS), with one, two and
   then three rows of cups, one trade at a time and then two or three at once. A wrong pick starts its own round again
   with a new shuffle. The fifth right pick solves it.
   While the cups move, things happen round them (SHOW): a bird lands on a perch and flies off, the lantern swings, a bell
   rings off to one side (with sound on), and in round 1 an extra cup slides in from the end of the table and back.
   What makes it fair:
   - The cup is raised over the shard until you press Shuffle, and only trades move it (path()): each pair goes round its own
     middle, one in front and one behind. Neighbours trade, along a row or slantwise between two (and in round 1 the two
     end cups, round the middle one), so no cup passes through another.
   - Trades at once share no cup, and deal() takes only those that stay CLEAR of one another all the way (meets()).
   - Nothing that happens covers a cup on screen, from either view: the bird and the lantern stay behind the cups and
     above them, and the extra cup stops clear of the end of the row. See it looks down at 37°, so that cups passing
     in front of another hide less than half of it.
   - Nothing flashes: the lantern's glow keeps its strength as it swings.
   What makes it hard: the shard's cup is in at least two thirds of a round's moves and never rests for two in a row (deal()).
   How it behaves:
   - The shuffles come from ctx.rng, a fresh one each time: a round played again is another shuffle, while a visit's first
     is always the same.
   - Every cup is always there: a row that isn't in play yet waits on the table behind the curtain (WAIT). Between rounds the
     curtain lifts and the next row slides out, all cups down, before the shard's cup is raised (phase "set", CHANGE);
     playing again sends them back the same way.
   - Reduced motion: the trades are slower (SLOW), a cup is up or down at once, a new row is there at once, the bird only
     fades in and out on its perch, and the lantern and the extra cup stay still.
   - Leaving, or shuffling again, puts everything back; the round is kept.
   - Once it's solved the shard is yours, and a stone crescent takes its place for playing again.
   - You can't walk round the table: an unseen block fills the nook behind its front edge.
   How it's drawn: the table, its cloth, the frame, the perch and the curtain's two ends are one mesh coloured by vertex, the
   part of the curtain that lifts another; the nine cups one instanced mesh; the lantern hangs from the frame's beam as a
   mesh of its own with a glow; the bird (a body and two wings) is there only while it visits. It has no real light of its
   own. indoors: nothing of it shows from outside.
   Places: r to your right as you face the table, d in from the nave's wall, y up (P()); the pieces hang on one group in
   those terms (x = r, z = −d).
   Where to change what: the rounds, ROUNDS; what happens and when, SHOW; where things stand, SLOT, WAIT, TABLE, EDGE, PERCH,
   LAMP, CURTAIN; how a trade goes, path(); how long a cup takes to rise, LIFT; how a new row comes in, CHANGE. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('attention-annex')) return;
  var ROOM = M.getRoom('attention-annex'), F = M.frame(315), UC = ROOM.bays[0].u + 3, NAVE = M.kit.WING.NAVE;
  function P(r, d, y) { var a = F.at(UC + r, -(NAVE + d)); return [a[0], y || 0, a[1]]; }

  var TABLE = { front: 0.58, back: 2.92, w: 1.32, y: 0.92 };   // its front and back edges, half its width, and its top
  var CUP = { r: 0.135, top: 0.092, h: 0.23 };                // a cup's sizes
  // the places, from the front left: three rows, each half a place along from the one in front, every neighbour PITCH away
  var PITCH = 0.52, ROW = PITCH * Math.sqrt(3) / 2, FRONT = 1.05;
  var SLOT = [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [-1, 2], [0, 2], [1, 2]].map(function (p) { return { r: p[0] * PITCH, d: FRONT + p[1] * ROW, row: p[1] }; });
  var WAIT = [0, 2.65, 2.75];                                 // how far in each row waits, behind the curtain
  var EDGE = { rest: 1.12, near: 0.84 };                      // the extra cup: where it stands, and how near it slides
  var LAMP = { r: 0.82, d: 2.25, y: 2.5, drop: 1.0 };         // the lantern: where it hangs from, and how far down its middle is
  var PERCH = { r: -0.82, d: LAMP.d, y: 1.45 }, AWAY = { r: -1.7, d: 1.95, y: 2.9 };   // the bird's perch, hung from the beam, and where it comes from
  var CURTAIN = { d: 2.45, w: 3.5, top: 2.54, lift: 0.31 };   // lift: how far its middle rises to let a row through
  var LIFT = { up: 0.3, t: 0.3, hold: 0.45 };                 // a raised cup (m), how long it takes, and how long an empty one stays up (s)
  // a round: its cups, its moves, how many of them are two trades at once and three, seconds a move, and what it's like
  var ROUNDS = [{ cups: 3, n: 7, two: 0, three: 0, t: 0.5 }, { cups: 5, n: 8, two: 0, three: 0, t: 0.5, says: 'more cups' }, { cups: 5, n: 10, two: 5, three: 0, t: 0.45, says: 'two at once' },
    { cups: 8, n: 10, two: 8, three: 0, t: 0.45, says: 'more cups' }, { cups: 8, n: 12, two: 8, three: 4, t: 0.4, says: 'the fastest' }];
  var GAP = 0.035, SLOW = 1.7;                                // seconds between two moves; how many times as long a trade is under reduced motion
  // a new row (s): how long the shard's cup stays up first, the curtain's lift, a row's slide, when a slide starts after the curtain, and how much later the row in front leaves
  var CHANGE = { hold: 0.5, curtain: 0.35, slide: 0.8, after: 0.25, later: 0.25 };
  // what happens in each round: [which move it starts with, what]
  var SHOW = [[[1, 'bird'], [2, 'edge']], [[1, 'lamp'], [5, 'bell']], [[2, 'bird'], [6, 'bell']], [[1, 'lamp'], [4, 'bell'], [5, 'bird']], [[1, 'bird'], [3, 'bell'], [5, 'lamp'], [9, 'bell']]];

  /* A trade between places a and b (a < b), k from 0 to 1: where the cup that starts at a is (sign 1) and the one that
     starts at b (sign −1), as [r, d]. They go half way round the middle between them; front: which passes nearer you */
  var WIDE = { near: 0.15, far: 0.31 };   // how far to the side each goes: two neighbours, and two with a cup between them
  function path(a, b, k, sign, front) {
    var A = SLOT[a], B = SLOT[b], hr = (B.r - A.r) / 2, hd = (B.d - A.d) / 2, half = Math.hypot(hr, hd), t = k * Math.PI;
    var c = sign * Math.cos(t), s = sign * front * (half > PITCH * 0.6 ? WIDE.far : WIDE.near) * Math.sin(t) / half, turn = hr < 0 ? -1 : 1;
    return [A.r + hr - hr * c + turn * hd * s, A.d + hd - hd * c - turn * hr * s];
  }
  // every pair that can trade, by how many cups there are, each as two trades (either cup in front): [a, b, front]
  var CLEAR = 0.015, TRADES = {};
  ROUNDS.forEach(function (R) {
    if (TRADES[R.cups]) return;
    var list = TRADES[R.cups] = [];
    for (var a = 0; a < R.cups; a++) for (var b = a + 1; b < R.cups; b++) {
      if (Math.hypot(SLOT[a].r - SLOT[b].r, SLOT[a].d - SLOT[b].d) < PITCH * 1.01 || R.cups === 3) list.push([a, b, 1], [a, b, -1]);
    }
  });
  /* Do two trades at once get nearer than CLEAR, or share a cup? */
  var met = {};
  function meets(p, q) {
    var id = p.join() + ' ' + q.join();
    if (id in met) return met[id];
    var near = p[0] === q[0] || p[0] === q[1] || p[1] === q[0] || p[1] === q[1] ? 0 : 9;
    for (var i = 0; i <= 24 && near; i++) [1, -1].forEach(function (s) { [1, -1].forEach(function (t) {
      var x = path(p[0], p[1], i / 24, s, p[2]), y = path(q[0], q[1], i / 24, t, q[2]); near = Math.min(near, Math.hypot(x[0] - y[0], x[1] - y[1]));
    }); });
    return (met[id] = near < 2 * CUP.r + CLEAR);
  }
  function mixed(list, rng) { for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = list[i]; list[i] = list[j]; list[j] = x; } return list; }
  /* A round's moves, each a list of trades made at once ([a, b, front]). from: the shard's place before them. No pair trades
     in two moves running; the shard's cup is in at least two thirds of the moves and never rests for two in a row */
  function deal(R, from, rng) {
    for (;;) {
      var sizes = [], list = [], at = from, own = 0, rested = false, last = [];
      for (var i = 0; i < R.n; i++) sizes.push(i < R.three ? 3 : i < R.three + R.two ? 2 : 1);
      mixed(sizes, rng);
      for (i = 0; i < R.n; i++) {
        var mine = rested || rng() < 0.8, move = [], all = mixed(TRADES[R.cups].slice(), rng);
        var has = function (p) { return p[0] === at || p[1] === at; };
        var fits = function (p) { return move.length < sizes[i] && last.indexOf(p[0] + ' ' + p[1]) < 0 && !move.some(function (q) { return meets(p, q); }); };
        if (mine) move = all.filter(function (p) { return has(p) && fits(p); }).slice(0, 1);
        all.forEach(function (p) { if (!has(p) && fits(p)) move.push(p); });
        if (move.length < sizes[i] || mine && !has(move[0])) break;
        list.push(move); last = move.map(function (p) { return p[0] + ' ' + p[1]; }); rested = !mine;
        if (mine) { own++; at = move[0][0] === at ? move[0][1] : move[0][0]; }
      }
      if (list.length === R.n && own * 3 >= R.n * 2) return list;
    }
  }

  M.exhibit({
    id: 'shell-game',
    title: 'Shell game',
    fox: 'A few cups and one moon shard. I’d watch closely, if I were you.',
    room: 'attention-annex',
    kind: 'full',
    puzzle: true,
    indoors: true,
    ring: { at: P(0, -0.75), facing: 225 },
    shard: { at: P(1.0, -1.9), from: P(0, FRONT, TABLE.y + 0.15) },   // out in the hall, behind See it's camera
    terms: ['selective-attention'],
    ced: ['2.1.A.5.ii'],
    hint: { keys: 'Cups: Space shuffles. Click a cup, or press its number, to pick it (1 is at the front left).', touch: 'Cups: tap one to pick it.', pieces: false },
    placard: {
      goal: 'There’s a moon shard under one of the cups. Press Shuffle, follow its cup as the cups change places, then pick the cup you think it’s under.\n\nFind it in five rounds. More cups come in along the way, and more of them move at once. A wrong pick only starts that round again.',
      goalOnly: true,
      saw: 'Cups changing places, one pair at a time and then two or three pairs at once. While you followed one of them, a bird landed and flew off, a lantern swung, an extra cup slid along the table and, if your sound was on, a bell rang off to one side. None of it ever touched or hid the cups you were choosing from. How much of it did you notice?',
      why: 'Following one cup takes selective attention: focusing on one thing and tuning out the rest. Attention is limited, so what goes to the cup can’t also go to the bird. As long as yours stays on the right cup, nothing that happens around it can beat you.\n\nBut new and sudden things pull at attention, whether you want them to or not. If yours leaves for a moment, the cups go on without it. Cups that all look the same give you no way to find your place again.\n\nMagicians count on this. They call it misdirection: a joke, a glance or a wave of one hand draws your attention there, while the other hand does the trick. Often nothing is hidden at all. You miss it because your attention is somewhere else.',
      tryThis: 'Press Play again and this time watch the bird, the lantern and the extra cup at the end of the table. Can you say everything they did and still find the cup?'
    },
    views: [
      { id: 'see', label: 'See it', eye: P(0, -0.9, 2.9), look: P(0, 1.5, 1.1), fov: 41, hfov: 39 },
      { id: 'above', label: 'From above', eye: P(0, 1.2, 3.85), look: P(0, 1.5, 0.92), fov: 44, hfov: 40 }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;
      var stage = new THREE.Group();
      stage.position.fromArray(P(0, 0, 0)); stage.rotation.y = -225 * Math.PI / 180;
      k.object(stage);
      function lit(name) { var m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.name = name; return m; }
      function paint(g, c) {   // one colour all over, and no UVs, so that shapes can be joined
        g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
        var n = g.attributes.position.count, a = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) c.toArray(a, i * 3);
        g.setAttribute('color', new THREE.BufferAttribute(a, 3));
        return g;
      }
      function join(list) { var g = THREE.mergeGeometries(list, false); list.forEach(function (x) { x.dispose(); }); return g; }
      function box(r, d, y, w, deep, h, c) { var g = new THREE.BoxGeometry(w, h, deep); g.translate(r, y, -d); return paint(g, c); }
      function add(g, m, name, to) { var o = new THREE.Mesh(g, m); o.name = name; o.receiveShadow = true; (to || stage).add(o); return o; }

      /* ---------- What stands still ---------- */
      var wood = pal.changeWood, dark = pal.changeWoodDark, T = TABLE, set = [];
      var mid = (T.front + T.back) / 2, long = T.back - T.front;
      set.push(box(0, mid, T.y - 0.04, 2 * T.w, long, 0.08, pal.shellCloth), box(0, mid, T.y - 0.1, 2 * T.w + 0.04, long + 0.04, 0.04, pal.shellTrim));   // the top, and a gold edge under it
      set.push(box(0, mid, (T.y - 0.12) / 2, 2 * T.w - 0.06, long - 0.06, T.y - 0.12, pal.shellCloth));   // the cloth, to the floor
      SLOT.forEach(function (p) { var g = new THREE.RingGeometry(CUP.r + 0.024, CUP.r + 0.036, 36); g.rotateX(-Math.PI / 2); g.translate(p.r, T.y + 0.002, -p.d); set.push(paint(g, pal.shellTrim)); });   // the places
      [-1.78, 1.78].forEach(function (r) { set.push(box(r, LAMP.d, 1.35, 0.12, 0.12, 2.7, wood), box(r, LAMP.d, 0.05, 0.26, 0.26, 0.1, dark)); });   // the frame: two posts and a beam
      set.push(box(0, LAMP.d, 2.62, 3.76, 0.14, 0.16, wood));
      function curtain(r0, r1, foot) {   // from r0 to r1, in folds, hung from y = 0 at the frame's beam
        var h = CURTAIN.top - foot, n = Math.round((r1 - r0) * 28), g = new THREE.PlaneGeometry(r1 - r0, h, n, 1), p = g.attributes.position;
        g.translate((r0 + r1) / 2, -h / 2, 0);
        for (var i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.cos(p.getX(i) / CURTAIN.w * 2 * Math.PI * 16));
        g.computeVertexNormals(); return paint(g, pal.shellCurtain);
      }
      var side = T.w - 0.005;
      [[-CURTAIN.w / 2, -side], [side, CURTAIN.w / 2]].forEach(function (e) { var g = curtain(e[0], e[1], 0.02); g.translate(0, CURTAIN.top, -CURTAIN.d); set.push(g); });
      var bar = new THREE.CylinderGeometry(0.02, 0.02, 0.42, 10); bar.rotateZ(Math.PI / 2); bar.translate(PERCH.r, PERCH.y - 0.018, -PERCH.d); set.push(paint(bar, dark));   // the perch, on two cords
      [-0.19, 0.19].forEach(function (x) { var h = CURTAIN.top - PERCH.y + 0.02, g = new THREE.CylinderGeometry(0.007, 0.007, h, 6); g.translate(PERCH.r + x, PERCH.y - 0.02 + h / 2, -PERCH.d); set.push(paint(g, dark)); });
      set.push(box(0, 2.97, 0.8, 3.7, 0.04, 1.6, dark));   // dark behind the curtain, for when it lifts
      add(join(set), lit('shell-game-set'), 'shell-game-set');
      var drape = add(curtain(-side, side, T.y + 0.005), lit('shell-game-curtain'), 'shell-game-curtain');   // the part over the table, which lifts
      drape.position.set(0, CURTAIN.top, -CURTAIN.d);
      k.wbox(UC - 2, UC + 2, -(NAVE + 3), -(NAVE + T.front - 0.1), 0, 4, null);   // no walking round the table

      /* ---------- The cups: 0 to 7 the ones that trade places, 8 the one at the end of the table ---------- */
      var cupGeo = (function () {
        var R = CUP.r, t = CUP.top, h = CUP.h;
        function turned(pts, c) { return paint(new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36), c); }
        var g = join([turned([[R - 0.016, 0], [R, 0], [R, 0.028]], pal.shellBand),   // a dark band round the rim
          turned([[R, 0.028], [R - 0.01, 0.036], [t + 0.01, h - 0.04], [t, h - 0.016], [t - 0.024, h], [0.032, h + 0.003], [0.024, h + 0.024], [0, h + 0.028]], pal.shellCup)]);
        return g;
      })();
      var cups = new THREE.InstancedMesh(cupGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), SLOT.length + 1);
      cups.name = 'shell-game-cups'; cups.frustumCulled = false; cups.receiveShadow = true;
      stage.add(cups);
      var hitMat = new THREE.MeshBasicMaterial({ visible: false });
      var list = SLOT.map(function (p, i) {   // by place: a cup's id never matters to the player, so a trade ends by renaming them
        var hit = new THREE.Mesh(new THREE.CylinderGeometry(CUP.top + 0.02, CUP.r + 0.03, CUP.h + 0.05, 16), hitMat);
        stage.add(hit);
        return { i: i, r: p.r, d: p.d, up: 0, to: 0, out: p.row ? 0 : 1, hit: hit };   // out: 1 in its place, 0 behind the curtain
      });
      var edge = { i: SLOT.length, r: EDGE.rest, d: FRONT, up: 0, out: 1 };
      // which cup has the keyboard: a bright ring on the table round it
      var ringGeo = new THREE.RingGeometry(CUP.r + 0.016, CUP.r + 0.05, 40); ringGeo.rotateX(-Math.PI / 2);
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false }));
      ring.position.y = T.y + 0.006; ring.visible = false; stage.add(ring);

      // the shard (moon.js), about half its size, standing on the table; a stone one once it's solved
      var prize = M.moon.create(THREE, pal, k.tex.glow).shard().root;
      prize.name = 'shell-game-shard'; prize.children[1].visible = false; prize.scale.setScalar(0.48);
      stage.add(prize);
      function stone() { prize.children[0].material.color.copy(pal.stoneDark); }

      /* ---------- The lantern, on a group that swings about the beam ---------- */
      var swing = new THREE.Group(), lampParts = [];
      swing.position.set(LAMP.r, LAMP.y, -LAMP.d);
      (function () {
        var y = -LAMP.drop, chain = new THREE.CylinderGeometry(0.008, 0.008, LAMP.drop - 0.17, 6); chain.translate(0, -(LAMP.drop - 0.17) / 2, 0);
        lampParts.push(paint(chain, dark));
        var glass = new THREE.CylinderGeometry(0.085, 0.07, 0.2, 6); glass.translate(0, y, 0); lampParts.push(paint(glass, pal.lamp));
        var cap = new THREE.ConeGeometry(0.13, 0.09, 6); cap.translate(0, y + 0.145, 0); lampParts.push(paint(cap, dark));
        var foot = new THREE.CylinderGeometry(0.095, 0.095, 0.025, 6); foot.translate(0, y - 0.11, 0); lampParts.push(paint(foot, dark));
        for (var i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * Math.PI, b = new THREE.BoxGeometry(0.012, 0.2, 0.012); b.translate(Math.sin(a) * 0.08, y, Math.cos(a) * 0.08); lampParts.push(paint(b, dark)); }
      })();
      add(join(lampParts), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 'shell-game-lantern', swing);
      var halo = new THREE.PlaneGeometry(0.75, 0.75); halo.translate(0, -LAMP.drop, 0.1);
      var glow = new THREE.Mesh(halo, k.mat.glow); glow.renderOrder = 2; swing.add(glow);
      stage.add(swing);

      /* ---------- The bird: a body and two wings, facing +x (to your right) ---------- */
      var bird = new THREE.Group(), birdMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true });
      var wings = [1, -1].map(function (s) {
        var w = new THREE.SphereGeometry(1, 12, 8); w.scale(0.085, 0.012, 0.13); w.translate(-0.015, 0, s * 0.12);
        var o = new THREE.Mesh(paint(w, pal.shellBird), birdMat); o.position.set(0, 0.15, s * 0.05); o.userData.s = s; bird.add(o); return o;
      });
      (function () {
        function ball(x, y, z, sx, sy, sz, c, tilt) { var g = new THREE.SphereGeometry(1, 16, 12); g.scale(sx, sy, sz); if (tilt) g.rotateZ(tilt); g.translate(x, y, z); return paint(g, c); }
        var beak = new THREE.ConeGeometry(0.018, 0.055, 8); beak.rotateZ(-Math.PI / 2); beak.translate(0.165, 0.215, 0);
        var tail = new THREE.BoxGeometry(0.15, 0.014, 0.07); tail.rotateZ(0.35); tail.translate(-0.16, 0.085, 0);
        var legs = [-0.025, 0.025].map(function (z) { var g = new THREE.CylinderGeometry(0.005, 0.005, 0.06, 5); g.translate(0.01, 0.03, z); return paint(g, dark); });
        var body = new THREE.Mesh(join([ball(0, 0.12, 0, 0.115, 0.075, 0.07, pal.shellBird, 0.35), ball(0.045, 0.115, 0, 0.075, 0.062, 0.058, pal.shellBreast, 0.5), ball(0.105, 0.21, 0, 0.055, 0.052, 0.05, pal.shellBird),
          ball(0.135, 0.225, 0.036, 0.009, 0.009, 0.009, pal.filmInk), ball(0.135, 0.225, -0.036, 0.009, 0.009, 0.009, pal.filmInk), paint(beak, pal.attnBeak), paint(tail, pal.shellBird)].concat(legs)), birdMat);
        body.name = 'shell-game-bird'; bird.add(body);
      })();
      bird.visible = false; bird.position.set(PERCH.r, PERCH.y, -PERCH.d); stage.add(bird);

      /* ---------- State ---------- */
      var st = { phase: 'idle', round: 0, at: 1 };   // phase: idle (the shard's cup is up), down (it's lowered), shuffle, pick, look (an empty cup is up), set (rows come in or go); at: the shard's place
      var plan = null;        // the shuffle: { list, i, t, dur }
      var change = null;      // the table being set for a round: { t (0 as the last cup is down), at (the shard's place from then on), line, was (each cup's out before) }
      var look = null;        // a wrong pick: { cup, t }
      var acts = [];          // what's happening round the table: { kind, t }
      var msg = '', ui = {}, focused = null, over = false;   // over: every round done, for the line and the button
      function red() { return ctx.reduced(); }
      function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
      var _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(1, 1, 1), _v = new V3(), _tip = new V3(1, 0, 0);
      function place(c) {   // a raised cup tips back a little
        cups.setMatrixAt(c.i, _m.compose(_v.set(c.r, T.y + 0.003 + c.up * LIFT.up, -c.d), _q.setFromAxisAngle(_tip, c.up * -0.35), _s));
        cups.instanceMatrix.needsUpdate = true;
        if (c.hit) c.hit.position.set(c.r, T.y + CUP.h / 2 + c.up * LIFT.up, -c.d);
      }
      function placeAll() {
        list.forEach(place); place(edge);
        var c = list[st.at];
        prize.visible = c.up > 0.001; prize.position.set(c.r, T.y + 0.09, -c.d);
      }
      function count() { return ROUNDS[st.round].cups; }
      // the row a cup stands in, and whether it's in play this round (the extra cup only in the round it slides in)
      function rowOf(c) { return c === edge ? 1 : SLOT[c.i].row; }
      function wanted(c) { return c === edge ? (SHOW[st.round].some(function (s) { return s[1] === 'edge'; }) ? 1 : 0) : c.i < count() ? 1 : 0; }
      function stand(c, out) { var home = c === edge ? FRONT : SLOT[c.i].d; c.out = out; c.d = home + (WAIT[rowOf(c)] - home) * (1 - out); }
      function part(k) { drape.scale.y = 1 - k * CURTAIN.lift / (CURTAIN.top - T.y); }   // the curtain, 0 down to 1 lifted
      function raise(i, on) { list[i].to = on ? 1 : 0; if (red()) list[i].up = list[i].to; }

      function read() {
        if (!ui.read) return;
        ui.read.textContent = msg; ui.btn.textContent = over && st.phase === 'idle' ? 'Play again' : 'Shuffle';
        ui.btn.disabled = st.phase !== 'idle';
      }
      function say(t) { msg = t; read(); }
      function nth() { return 'Round ' + (st.round + 1) + ' / ' + ROUNDS.length; }
      function rest(line) {   // ready for a shuffle: every cup in its place, and the shard's up
        st.phase = 'idle'; plan = look = change = null; part(0); edge.r = EDGE.rest; stand(edge, wanted(edge));
        list.forEach(function (c, i) { c.r = SLOT[i].r; stand(c, wanted(c)); raise(i, i === st.at); });
        say(line);
      }
      /* Setting the table for the round now in st: the cups that join or leave go under the curtain with every cup down, and
         then the shard's is raised. at: the shard's place from then on */
      function lay(line, at, hold) {
        if (red()) { st.at = at; rest(line); return; }
        st.phase = 'set'; change = { t: -LIFT.t - hold, at: at, line: line, was: list.concat(edge).map(function (c) { return c.out; }) };
        say(line);
      }
      function setting(dt) {
        var C = change, C0 = CHANGE; C.t += dt;
        if (C.t < -LIFT.t) return;
        if (list[st.at].to) raise(st.at, false);
        if (C.t < 0 || list[st.at].up) return;
        st.at = C.at;
        var last = 0;
        list.concat(edge).forEach(function (c, i) {
          var was = C.was[i], to = wanted(c); if (was === to) return;
          var t0 = C0.after + (!to && c !== edge && rowOf(c) === 1 ? C0.later : 0);   // going back, the row behind is out of the way first
          last = Math.max(last, t0 + C0.slide); stand(c, was + (to - was) * smooth((C.t - t0) / C0.slide));
        });
        part(smooth(C.t / C0.curtain) - smooth((C.t - last) / C0.curtain));
        if (C.t >= last + C0.curtain) rest(C.line);
      }
      function shuffle() {
        if (st.phase !== 'idle') return;
        if (ui.btn && document.activeElement === ui.btn) document.getElementById('view').focus({ preventScroll: true });   // the button is off meanwhile, and the cups are on the 3D view
        if (over) {
          over = false;
          if (st.round) { st.round = 0; lay(nth() + ' · It’s under the raised cup.', 1, 0); say(nth()); return; }
        }
        st.phase = 'down'; raise(st.at, false);
        say(nth() + ' · Follow the cup.');
      }
      function begin() {
        var R = ROUNDS[st.round];
        st.phase = 'shuffle'; plan = { list: deal(R, st.at, ctx.rng), i: 0, t: 0, dur: R.t * (red() ? SLOW : 1) };
        happen(0);
      }
      function happen(i) { SHOW[st.round].forEach(function (s) { if (s[0] === i) start(s[1]); }); }
      function trade(dt) {
        plan.t += dt;
        while (plan && plan.t >= plan.dur + GAP) {
          // the cups have changed places: the places keep their numbers, and the shard goes with its cup
          var was = st.at;
          plan.list[plan.i].forEach(function (s) {
            if (was === s[0]) st.at = s[1]; else if (was === s[1]) st.at = s[0];
            [s[0], s[1]].forEach(function (i) { list[i].r = SLOT[i].r; list[i].d = SLOT[i].d; });
          });
          plan.t -= plan.dur + GAP; plan.i++;
          if (plan.i >= plan.list.length) { plan = null; st.phase = 'pick'; say('Which cup is it under?'); return; }
          happen(plan.i);
        }
        var f = smooth(plan.t / plan.dur);
        plan.list[plan.i].forEach(function (q) { [1, -1].forEach(function (s, i) { var p = path(q[0], q[1], f, s, q[2]), c = list[q[i]]; c.r = p[0]; c.d = p[1]; }); });
      }
      function pick(i) {
        if (st.phase !== 'pick' || !(i >= 0 && i < count())) return false;
        focused = null; ring.visible = false; raise(i, true);
        if (i !== st.at) { st.phase = 'look'; look = { cup: i, t: 0 }; say('Not that one.'); return true; }
        if (st.round + 1 < ROUNDS.length) {
          var before = count(); st.round++;
          var line = 'That’s it! ' + nth() + ': ' + ROUNDS[st.round].says + '.';
          if (count() === before) rest(line); else lay(line, st.at, LIFT.t + CHANGE.hold);
          return true;
        }
        over = true; rest('That’s it! All five rounds.');
        ctx.solve();
        return true;
      }

      /* ---------- What happens round the table ---------- */
      var FLY = 1.0, STAY = 2.6, OFF = 0.8;             // the bird: in, on its perch, out (s)
      var SWING = { t: 5.2, a: 0.5, w: 2 * Math.PI / 1.5 };   // the lantern: how long, how far (radians), how fast
      var SLIDE = [0.6, 1.1, 0.7];                        // the extra cup: in, there, back (s)
      function start(kind) {
        if (kind === 'bell') { ctx.sfx('ring', st.round % 2 ? 0.9 : -0.9); return; }
        if (red() && kind !== 'bird') return;
        acts = acts.filter(function (a) { return a.kind !== kind; });
        acts.push({ kind: kind, t: 0 });
      }
      function flap(a) { wings.forEach(function (w) { w.rotation.set(-w.userData.s * a, 0, 0); }); }
      function fold() { wings.forEach(function (w) { w.rotation.set(w.userData.s * 1.1, -w.userData.s * 1.35, 0); }); }   // along its sides
      var DO = {
        bird: function (t) {
          var end = FLY + STAY + OFF, inn = Math.min(1, t / FLY), out = Math.max(0, (t - FLY - STAY) / OFF);
          bird.visible = t < end; if (!bird.visible) return false;
          birdMat.opacity = Math.min(1, t / 0.3, (end - t) / 0.3);
          if (red()) { fold(); bird.rotation.set(0, 0, 0); return true; }
          var f = out > 0 ? out * out : 1 - (1 - inn) * (1 - inn), away = out > 0 ? f : 1 - f;   // 0 on its perch to 1 where it comes from
          bird.position.set(PERCH.r + (AWAY.r - PERCH.r) * away, PERCH.y + (AWAY.y - PERCH.y) * away, -(PERCH.d + (AWAY.d - PERCH.d) * away));
          bird.rotation.y = out > 0 ? Math.PI * Math.min(1, out * 4) : 0;
          if (away > 0.001) flap(Math.sin(t * 34) * 0.9); else {   // on its perch: wings in, two hops and a look round
            var s = t - FLY, hop = Math.max(0, Math.sin((s - 0.5) * 7)) * (s > 0.5 && s < 1.4 ? 1 : 0);
            fold(); bird.position.y += hop * 0.05; bird.rotation.y = s > 1.5 && s < 2.3 ? -0.9 * Math.sin((s - 1.5) / 0.8 * Math.PI) : 0;
          }
          return true;
        },
        lamp: function (t) {
          swing.rotation.z = t < SWING.t ? SWING.a * Math.sin(SWING.w * t) * smooth(t / 0.5) * Math.pow(1 - t / SWING.t, 0.8) : 0;
          return t < SWING.t;
        },
        edge: function (t) {
          var k0 = smooth(t / SLIDE[0]) - smooth((t - SLIDE[0] - SLIDE[1]) / SLIDE[2]);
          edge.r = EDGE.rest + (EDGE.near - EDGE.rest) * k0;
          return t < SLIDE[0] + SLIDE[1] + SLIDE[2];
        }
      };
      function quiet() { acts = []; bird.visible = false; swing.rotation.z = 0; edge.r = EDGE.rest; part(0); }

      if (ctx.isSolved()) { stone(); over = true; }
      list[st.at].up = 1;
      rest(over ? 'Play it again any time.' : nth() + ' · It’s under the raised cup.');
      placeAll();

      return {
        pieces: function () { return st.phase === 'pick' ? list.slice(0, count()).map(function (c) { return c.hit; }) : []; },
        grab: function (piece) {
          var i = list.map(function (c) { return c.hit; }).indexOf(piece);
          return i >= 0 && pick(i);
        },
        focus: function (piece) {
          focused = list.filter(function (c) { return c.hit === piece; })[0] || null;
          ring.visible = !!focused; if (focused) { ring.position.x = focused.r; ring.position.z = -focused.d; }
        },
        key: function (code, view, piece) {
          var n = /^(?:Digit|Numpad)([1-8])$/.exec(code);
          if (n) return pick(+n[1] - 1);
          if (code !== 'Space' && code !== 'Enter') return false;
          if (st.phase === 'pick') { if (focused) { pick(list.indexOf(focused)); } }
          else shuffle();
          return true;
        },
        update: function (dt) {
          list.forEach(function (c) { if (c.up !== c.to) c.up = c.to > c.up ? Math.min(c.to, c.up + dt / LIFT.t) : Math.max(c.to, c.up - dt / LIFT.t); });
          if (st.phase === 'down' && !list[st.at].up) begin();
          else if (st.phase === 'shuffle') trade(dt);
          else if (st.phase === 'set') setting(dt);
          else if (st.phase === 'look') { look.t += dt; if (look.t > LIFT.t + LIFT.hold) rest('It was this one. ' + nth() + ' again.'); }
          acts = acts.filter(function (a) { a.t += dt; return DO[a.kind](a.t); });
          placeAll();
        },
        controls: function (el) {
          ui = { btn: document.createElement('button'), read: document.createElement('span') };
          ui.btn.type = 'button'; ui.btn.className = 'btn alt'; ui.btn.addEventListener('click', shuffle);
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
          el.appendChild(ui.btn); el.appendChild(ui.read);
          read();
        },
        solved: function () { stone(); },
        leave: function () {
          var mid = st.phase !== 'idle';
          quiet(); focused = null; ring.visible = false;
          if (mid) rest(nth() + ' · It’s under the raised cup.');
          list.forEach(function (c) { c.up = c.to; });
          placeAll(); ui = {};
        },
        // for scripted checks: a round's shuffle from a place with random numbers of the check's own, and where a trade's cup is
        shuffles: function (round, from, rng) { return deal(ROUNDS[round], from, rng); }, path: path,
        // the state, and where things are in the hall
        debug: function () {
          stage.updateWorldMatrix(true, true);
          function out(x, y, z, o) { return (o || stage).localToWorld(new V3(x, y, z)).toArray(); }
          function corners(o) { var b = new THREE.Box3().setFromObject(o, true), c = []; [b.min.x, b.max.x].forEach(function (x) { [b.min.y, b.max.y].forEach(function (y) { [b.min.z, b.max.z].forEach(function (z) { c.push([x, y, z]); }); }); }); return c; }
          function shape(c) {   // points round a cup's rim and its top
            var p = []; for (var a = 0; a < 12; a++) { var x = Math.cos(a * Math.PI / 6), z = Math.sin(a * Math.PI / 6); p.push(out(c.r + x * CUP.r, T.y + c.up * LIFT.up, -c.d + z * CUP.r), out(c.r + x * CUP.top, T.y + CUP.h + c.up * LIFT.up, -c.d + z * CUP.top)); }
            p.push(out(c.r, T.y + CUP.h + 0.028 + c.up * LIFT.up, -c.d));
            return p;
          }
          return {
            phase: st.phase, round: st.round, rounds: ROUNDS, at: st.at, places: SLOT, curtain: { d: CURTAIN.d, up: (1 - drape.scale.y) * (CURTAIN.top - T.y) }, over: over, msg: msg, trade: plan ? plan.i : -1, trades: plan ? plan.list : null, show: SHOW, r: CUP.r,
            cups: list.map(function (c) { return { r: c.r, d: c.d, up: c.up, on: c.i < count(), mid: out(c.r, T.y + CUP.h / 2 + c.up * LIFT.up, -c.d), shape: shape(c) }; }), edge: { r: edge.r, d: edge.d, up: edge.up, shape: shape(edge) },
            shard: prize.visible, acts: acts.map(function (a) { return a.kind; }), bird: bird.visible ? { at: bird.position.toArray(), corners: corners(bird), alpha: birdMat.opacity } : null,
            lantern: { a: swing.rotation.z, corners: corners(swing.children[0]) }, focus: focused ? list.indexOf(focused) : -1
          };
        }
      };
    }
  });
})();
