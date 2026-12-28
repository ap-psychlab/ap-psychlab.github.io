/* Exhibit: Shell game (selective attention; a puzzle), full size, in the nook of the Attention gallery's annex.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   A moon shard under one of three cups on a table. Shuffle, and the cups trade places two at a time; then you pick
   one (a click or a tap; by keyboard 1, 2 or 3, or Tab to a cup and Enter). Three rounds (ROUNDS), each with more trades
   and faster ones; a wrong pick starts its own round again with a new shuffle. The third right pick solves it.
   While the cups move, things happen round them (SHOW): a bird lands on a perch and flies off, the lantern swings, a bell
   rings off to one side (with sound on), and a fourth cup slides in from the end of the table and back.
   What makes it fair:
   - The cup is raised over the shard until you press Shuffle, and only trades of two cups at a time move it (path()):
     each pair goes round its own middle, one in front and one behind, and no cup passes through another.
   - Nothing that happens covers a cup on screen, from either view: the bird and the lantern stay behind the table and
     above the cups, and the fourth cup stops clear of the third place. See it looks down at 33°, so that a cup passing
     in front of another hides less than half of it.
   - Nothing flashes: the lantern's glow keeps its strength as it swings.
   How it behaves:
   - The shuffles come from ctx.rng, a fresh one each time: a round played again is another shuffle, while a visit's first
     is always the same. deal() leaves no trade straight back and gives the shard's cup at least half the trades.
   - Reduced motion: the trades are slower (SLOW), a cup is up or down at once, the bird only fades in and out on its perch, and the
     lantern and the fourth cup stay still.
   - Leaving, or shuffling again, puts everything back; the round is kept.
   - Once it's solved the shard is yours, and a stone crescent takes its place for playing again.
   - You can't walk round the table: an unseen block fills the nook behind its front edge.
   How it's drawn: the table, its cloth, the curtain, the frame and the perch are one mesh coloured by vertex; the four cups one
   instanced mesh; the lantern hangs from the frame's beam as a mesh of its own with a glow; the bird (a body and two wings)
   is there only while it visits. It has no real light of its own. indoors: nothing of it shows from outside.
   Places: r to your right as you face the table, d in from the nave's wall, y up (P()); the pieces hang on one group in
   those terms (x = r, z = −d).
   Where to change what: the rounds, ROUNDS; what happens and when, SHOW; where things stand, SLOT, TABLE, EDGE, PERCH, LAMP;
   how a trade goes, path(); how long a cup takes to rise, LIFT. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('attention-annex')) return;
  var ROOM = M.getRoom('attention-annex'), F = M.frame(315), UC = ROOM.bays[0].u + 3, NAVE = M.kit.WING.NAVE;
  function P(r, d, y) { var a = F.at(UC + r, -(NAVE + d)); return [a[0], y || 0, a[1]]; }

  var TABLE = { d: 1.3, w: 1.55, deep: 0.72, y: 0.92 };      // its middle, half its width and depth, and its top
  var SLOT = [-0.58, 0, 0.58], CUP = { r: 0.17, top: 0.115, h: 0.29 };   // the three places (r), and a cup's sizes
  var EDGE = { rest: 1.36, near: 1.0 };                       // the fourth cup: where it stands, and how near it slides
  var PERCH = { r: -1.0, d: 2.25, y: 1.34 }, AWAY = { r: -1.7, d: 2.55, y: 2.9 };   // the bird's perch, and where it comes from
  var LAMP = { r: 1.0, d: 2.25, y: 2.5, drop: 1.0 };         // the lantern: where it hangs from, and how far down its middle is
  var LIFT = { up: 0.36, t: 0.3, hold: 0.45 };                // a raised cup (m), how long it takes, and how long an empty one stays up (s)
  var ROUNDS = [{ n: 5, t: 0.72 }, { n: 7, t: 0.56 }, { n: 9, t: 0.45 }], GAP = 0.07;   // trades, and seconds each; between two
  var SLOW = 1.7;
  // what happens in each round: [which trade it starts with, what]
  var SHOW = [[[1, 'bird']], [[1, 'lamp'], [4, 'bell']], [[1, 'edge'], [3, 'bird'], [5, 'bell'], [6, 'lamp']]];

  /* A trade between places a and b (a < b), k from 0 to 1: where the cup that starts at a is (sign 1) and the one that
     starts at b (sign −1), as [r, d]. They go half way round the middle between them; front: which passes nearer you */
  function path(a, b, k, sign, front) {
    var mid = (SLOT[a] + SLOT[b]) / 2, half = (SLOT[b] - SLOT[a]) / 2, t = k * Math.PI;
    return [mid - sign * half * Math.cos(t), TABLE.d - sign * front * (b - a > 1 ? 0.43 : 0.28) * Math.sin(t)];
  }
  /* A round's trades: [a, b, front] each. from: the shard's place before them. No trade undoes the one before; the shard's
     cup is in at least half of them */
  function deal(n, from, rng) {
    for (;;) {
      var list = [], at = from, own = 0, last = '';
      while (list.length < n) {
        var p = [[0, 1], [1, 2], [0, 2]][Math.floor(rng() * 3)];
        if (p.join() === last) continue;
        last = p.join(); list.push([p[0], p[1], rng() < 0.5 ? 1 : -1]);
        if (p.indexOf(at) >= 0) { own++; at = p[0] === at ? p[1] : p[0]; }
      }
      if (own * 2 >= n) return list;
    }
  }

  M.exhibit({
    id: 'shell-game',
    title: 'Shell game',
    fox: 'Three cups and one moon shard. I’d watch closely, if I were you.',
    room: 'attention-annex',
    kind: 'full',
    puzzle: true,
    indoors: true,
    ring: { at: P(0, -0.75), facing: 225 },
    shard: { at: P(1.0, -1.9), from: P(0, TABLE.d, TABLE.y + 0.15) },   // out in the hall, behind See it's camera
    terms: ['selective-attention', 'attention'],
    ced: ['2.1.A.5.ii'],
    hint: { keys: 'Cups: Space shuffles. Click a cup, or press 1, 2 or 3, to pick it.', touch: 'Cups: tap one to pick it.', pieces: false },
    placard: {
      goal: 'There’s a moon shard under one of the three cups. Press Shuffle, follow its cup as the cups change places, then pick the cup you think it’s under.\n\nFind it in three rounds, each faster than the last. A wrong pick only starts that round again.',
      goalOnly: true,
      saw: 'Three cups changing places. While you followed one of them, a bird landed and flew off, a lantern swung, a fourth cup slid along the table and, if your sound was on, a bell rang off to one side. None of it ever touched or hid the three cups. How much of it did you notice?',
      why: 'Following one cup takes selective attention: focusing on one thing and tuning out the rest. Attention is limited, so what goes to the cup can’t also go to the bird. As long as yours stays on the right cup, nothing that happens around it can beat you.\n\nBut new and sudden things pull at attention, whether you want them to or not. If yours leaves for a moment, the cups go on without it. Three cups that look the same give you no way to find your place again.\n\nMagicians count on this. They call it misdirection: a joke, a glance or a wave of one hand draws your attention there, while the other hand does the trick. Often nothing is hidden at all. You miss it because your attention is somewhere else.',
      tryThis: 'Press Play again and this time watch the bird, the lantern and the fourth cup. Can you say everything they did and still find the cup?'
    },
    views: [
      { id: 'see', label: 'See it', eye: P(0, -0.9, 2.45), look: P(0, 1.3, 1.0), fov: 49, hfov: 50 },
      { id: 'above', label: 'From above', eye: P(0, 1.0, 3.85), look: P(0, 1.3, 0.92), fov: 44, hfov: 46 }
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
      set.push(box(0, T.d, T.y - 0.04, 2 * T.w, 2 * T.deep, 0.08, pal.shellCloth), box(0, T.d, T.y - 0.1, 2 * T.w + 0.04, 2 * T.deep + 0.04, 0.04, pal.shellTrim));   // the top, and a gold edge under it
      set.push(box(0, T.d, (T.y - 0.12) / 2, 2 * T.w - 0.06, 2 * T.deep - 0.06, T.y - 0.12, pal.shellCloth));   // the cloth, to the floor
      SLOT.forEach(function (r) { var g = new THREE.RingGeometry(CUP.r + 0.03, CUP.r + 0.045, 36); g.rotateX(-Math.PI / 2); g.translate(r, T.y + 0.002, -T.d); set.push(paint(g, pal.shellTrim)); });   // the three places
      [-1.78, 1.78].forEach(function (r) { set.push(box(r, LAMP.d, 1.35, 0.12, 0.12, 2.7, wood), box(r, LAMP.d, 0.05, 0.26, 0.26, 0.1, dark)); });   // the frame: two posts and a beam
      set.push(box(0, LAMP.d, 2.62, 3.76, 0.14, 0.16, wood));
      (function () {   // the curtain behind, in folds
        var n = 96, w = 3.5, g = new THREE.PlaneGeometry(w, 2.52, n, 1), p = g.attributes.position;
        for (var i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.cos(p.getX(i) / w * 2 * Math.PI * 16));
        g.computeVertexNormals(); g.translate(0, 1.28, -(LAMP.d + 0.25)); set.push(paint(g, pal.shellCurtain));
      })();
      var pole = new THREE.CylinderGeometry(0.022, 0.03, PERCH.y - 0.02, 10); pole.translate(PERCH.r, (PERCH.y - 0.02) / 2, -PERCH.d); set.push(paint(pole, dark));
      var bar = new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10); bar.rotateZ(Math.PI / 2); bar.translate(PERCH.r, PERCH.y - 0.02, -PERCH.d); set.push(paint(bar, dark));
      add(join(set), lit('shell-game-set'), 'shell-game-set');
      k.wbox(UC - 2, UC + 2, -(NAVE + 3), -(NAVE + T.d - T.deep - 0.1), 0, 4, null);   // no walking round the table

      /* ---------- The cups: 0 to 2 the three that trade places, 3 the one at the end of the table ---------- */
      var cupGeo = (function () {
        var R = CUP.r, t = CUP.top, h = CUP.h;
        function turned(pts, c) { return paint(new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36), c); }
        var g = join([turned([[R - 0.02, 0], [R, 0], [R, 0.035]], pal.shellBand),   // a dark band round the rim
          turned([[R, 0.035], [R - 0.012, 0.045], [t + 0.012, h - 0.05], [t, h - 0.02], [t - 0.03, h], [0.04, h + 0.004], [0.03, h + 0.03], [0, h + 0.035]], pal.shellCup)]);
        return g;
      })();
      var cups = new THREE.InstancedMesh(cupGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 4);
      cups.name = 'shell-game-cups'; cups.frustumCulled = false; cups.receiveShadow = true;
      stage.add(cups);
      var hitMat = new THREE.MeshBasicMaterial({ visible: false });
      var list = [0, 1, 2].map(function (i) {   // by place: a cup's id never matters to the player, so a trade ends by renaming them
        var hit = new THREE.Mesh(new THREE.BoxGeometry(2 * CUP.r + 0.1, CUP.h + 0.14, 2 * CUP.r + 0.1), hitMat);
        stage.add(hit);
        return { i: i, r: SLOT[i], d: T.d, up: 0, to: 0, hit: hit };
      });
      var edge = { i: 3, r: EDGE.rest, d: T.d, up: 0 };
      // which cup has the keyboard: a bright ring on the table round it
      var ringGeo = new THREE.RingGeometry(CUP.r + 0.02, CUP.r + 0.055, 40); ringGeo.rotateX(-Math.PI / 2);
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false }));
      ring.position.set(0, T.y + 0.006, -T.d); ring.visible = false; stage.add(ring);

      // the shard (moon.js), half its size, standing on the table; a stone one once it's solved
      var prize = M.moon.create(THREE, pal, k.tex.glow).shard().root;
      prize.name = 'shell-game-shard'; prize.children[1].visible = false; prize.scale.setScalar(0.6);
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
      var st = { phase: 'idle', round: 0, at: 1 };   // phase: idle (the shard's cup is up), down (it's lowered), shuffle, pick, look (an empty cup is up); at: the shard's place
      var plan = null;        // the shuffle: { list, i, t, dur }
      var look = null;        // a wrong pick: { cup, t }
      var acts = [];          // what's happening round the table: { kind, t }
      var msg = '', ui = {}, focused = null, over = false;   // over: three rounds done, for the line and the button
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
        prize.visible = c.up > 0.001; prize.position.set(c.r, T.y + 0.112, -c.d);
      }
      function raise(i, on) { list[i].to = on ? 1 : 0; if (red()) list[i].up = list[i].to; }

      function read() {
        if (!ui.read) return;
        ui.read.textContent = msg; ui.btn.textContent = over && st.phase === 'idle' ? 'Play again' : 'Shuffle';
        ui.btn.disabled = st.phase !== 'idle';
      }
      function say(t) { msg = t; read(); }
      function nth() { return 'Round ' + (st.round + 1) + ' / ' + ROUNDS.length; }
      function rest(line) {   // ready for a shuffle: the shard's cup is up
        st.phase = 'idle'; plan = look = null;
        list.forEach(function (c, i) { c.r = SLOT[i]; c.d = T.d; raise(i, i === st.at); });
        say(line);
      }
      function shuffle() {
        if (st.phase !== 'idle') return;
        if (over) { over = false; st.round = 0; }
        if (ui.btn && document.activeElement === ui.btn) document.getElementById('view').focus({ preventScroll: true });   // the button is off meanwhile, and the cups are on the 3D view
        st.phase = 'down'; raise(st.at, false);
        say(nth() + ' · Follow the cup.');
      }
      function begin() {
        var R = ROUNDS[st.round];
        st.phase = 'shuffle'; plan = { list: deal(R.n, st.at, ctx.rng), i: 0, t: 0, dur: R.t * (red() ? SLOW : 1) };
        happen(0);
      }
      function happen(i) { SHOW[st.round].forEach(function (s) { if (s[0] === i) start(s[1]); }); }
      function trade(dt) {
        plan.t += dt;
        while (plan && plan.t >= plan.dur + GAP) {
          var s = plan.list[plan.i], a = list[s[0]], b = list[s[1]];
          // the two have changed places: the places keep their numbers, and the shard goes with its cup
          if (st.at === s[0]) st.at = s[1]; else if (st.at === s[1]) st.at = s[0];
          a.r = SLOT[s[0]]; b.r = SLOT[s[1]]; a.d = b.d = T.d;
          plan.t -= plan.dur + GAP; plan.i++;
          if (plan.i >= plan.list.length) { plan = null; st.phase = 'pick'; say('Which cup is it under?'); return; }
          happen(plan.i);
        }
        var q = plan.list[plan.i], f = smooth(plan.t / plan.dur), pa = path(q[0], q[1], f, 1, q[2]), pb = path(q[0], q[1], f, -1, q[2]);
        list[q[0]].r = pa[0]; list[q[0]].d = pa[1]; list[q[1]].r = pb[0]; list[q[1]].d = pb[1];
      }
      function pick(i) {
        if (st.phase !== 'pick' || !list[i]) return false;
        raise(i, true);
        if (i !== st.at) { st.phase = 'look'; look = { cup: i, t: 0 }; say('Not that one.'); return true; }
        if (st.round + 1 < ROUNDS.length) { st.round++; rest('That’s it! ' + nth() + ' is faster.'); return true; }
        over = true; rest('That’s it! All three rounds.');
        ctx.solve();
        return true;
      }

      /* ---------- What happens round the table ---------- */
      var FLY = 1.0, STAY = 2.6, OFF = 0.8;             // the bird: in, on its perch, out (s)
      var SWING = { t: 5.2, a: 0.5, w: 2 * Math.PI / 1.5 };   // the lantern: how long, how far (radians), how fast
      var SLIDE = [0.6, 1.1, 0.7];                        // the fourth cup: in, there, back (s)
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
      function quiet() { acts = []; bird.visible = false; swing.rotation.z = 0; edge.r = EDGE.rest; }

      if (ctx.isSolved()) { stone(); over = true; }
      list[st.at].up = 1;
      rest(over ? 'Play it again any time.' : nth() + ' · It’s under the raised cup.');
      placeAll();

      return {
        pieces: function () { return st.phase === 'pick' ? list.map(function (c) { return c.hit; }) : []; },
        grab: function (piece) {
          var i = list.map(function (c) { return c.hit; }).indexOf(piece);
          return i >= 0 && pick(i);
        },
        focus: function (piece) {
          focused = list.filter(function (c) { return c.hit === piece; })[0] || null;
          ring.visible = !!focused; if (focused) ring.position.x = focused.r;
        },
        key: function (code, view, piece) {
          var n = /^(?:Digit|Numpad)([1-3])$/.exec(code);
          if (n) return pick(+n[1] - 1);
          if (code !== 'Space' && code !== 'Enter') return false;
          if (st.phase === 'pick') { if (focused) { var i = list.indexOf(focused); focused = null; ring.visible = false; pick(i); } }
          else shuffle();
          return true;
        },
        update: function (dt) {
          list.forEach(function (c) { if (c.up !== c.to) c.up = c.to > c.up ? Math.min(c.to, c.up + dt / LIFT.t) : Math.max(c.to, c.up - dt / LIFT.t); });
          if (st.phase === 'down' && !list[st.at].up) begin();
          else if (st.phase === 'shuffle') trade(dt);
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
        // for scripted checks: the state, and where things are in the hall
        debug: function () {
          stage.updateWorldMatrix(true, true);
          function out(x, y, z, o) { return (o || stage).localToWorld(new V3(x, y, z)).toArray(); }
          function corners(o) { var b = new THREE.Box3().setFromObject(o, true), c = []; [b.min.x, b.max.x].forEach(function (x) { [b.min.y, b.max.y].forEach(function (y) { [b.min.z, b.max.z].forEach(function (z) { c.push([x, y, z]); }); }); }); return c; }
          function shape(c) {   // points round a cup's rim and its top
            var p = []; for (var a = 0; a < 12; a++) { var x = Math.cos(a * Math.PI / 6), z = Math.sin(a * Math.PI / 6); p.push(out(c.r + x * CUP.r, T.y + c.up * LIFT.up, -c.d + z * CUP.r), out(c.r + x * CUP.top, T.y + CUP.h + c.up * LIFT.up, -c.d + z * CUP.top)); }
            return p;
          }
          return {
            phase: st.phase, round: st.round, rounds: ROUNDS, at: st.at, over: over, msg: msg, trade: plan ? plan.i : -1, trades: plan ? plan.list : null, show: SHOW, r: CUP.r,
            cups: list.map(function (c) { return { r: c.r, d: c.d, up: c.up, mid: out(c.r, T.y + CUP.h / 2 + c.up * LIFT.up, -c.d), shape: shape(c) }; }), edge: { r: edge.r, shape: shape(edge) },
            shard: prize.visible, acts: acts.map(function (a) { return a.kind; }), bird: bird.visible ? { at: bird.position.toArray(), corners: corners(bird), alpha: birdMat.opacity } : null,
            lantern: { a: swing.rotation.z, corners: corners(swing.children[0]) }, focus: focused ? list.indexOf(focused) : -1
          };
        }
      };
    }
  });
})();
