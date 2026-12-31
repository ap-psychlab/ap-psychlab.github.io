/* Room: the observation deck (south-west; open to the sky), through the gate in the Gestalt Garden's far wall.
   Registers with APPSYCH_MUSEUM (format: registry.js).
   A paved causeway 6 m wide between low parapets runs out from the gate (u 43.5 to 60.3 in the garden's frame, bearing
   225, v + to the right), then two steps up to a round platform (its middle 64 m out, 2.6 m to its parapet) with a
   ring of paving round the star dial's view circle and a low stone dial stand at its far side. It ends 67 m out;
   nothing is built beyond that.
   The gate. The garden cuts the arch in its wall (rooms/gestalt-garden.js) and this room closes it: two stone leaves,
   each half the arch, carved with a column of four diamonds between two lines (the Traveler's cape has the same
   figure), with a crescent in each diamond (moon.js's crescent).
   By day they stay shut and dark. At night, while the Traveler is near on the garden's side (NEAR), the lines and
   the diamonds glow white, then the crescents light one after another from the bottom, one for each moon shard
   found so far (ctx.shards(); NEED of them fill all four). Walking away, or day, puts them out. With all four
   lit and the Traveler right at the gate (CLOSE), the leaves slide apart into the wall (TIMES; under reduced
   motion the carving is lit or dark at once and the gate simply open), and they never close again: by day or
   night the way stays open. Opening takes no shards. Until then the room is hidden from the directory (ROOM
   hidden). A screen reader hears how many shards the gate asks for and how many you have, each time the carving
   lights, and that the gate is open.
   The room's entry carries the gate for the engine and for scripted checks: gate.isOpen(), gate.says(n) (the fox's line about it, with n
   shards found), gate.open() (at once), gate.shut() and gate.state() ({ open, phase: shut, slide or open, k: 0 shut to 1 open, glow: the lines
   and diamonds, 0 to 1, lit: each crescent from the bottom, 0 to 1, near, need }).
   How it's drawn: everything of stone is one mesh coloured by vertex (the paving's slabs are its own quads over a
   sunk bed, 2 cm down), the leaves included: sliding them moves their vertices. The glow is a second small mesh
   over the carving, each part's strength in its vertices' alpha, drawn only while any of it glows.
   Sight (engine/sight.js): the deck is open to the sky beside the garden, so the two can see each other through the
   gate and over the far wall, and nowhere else. Its portals are the gate's arch and three rectangles standing on
   that wall's top (OVER: the top is 5.4 m for 3 m either side of the gate's middle and never under 3 m beyond that:
   HEIGHTS.far in rooms/gestalt-garden.js; if that wall changes, change OVER), and each room names the other as
   unseen, so the deck is drawn only when one of those shows. That wall is the garden's, outer face and all, so
   looking out from the deck the garden is in sight wherever the wall is: one more portal, the whole of the wall's
   outer face and the sky above it (FACE_W wide), that counts from the deck's side only.
   Light: no lamps. The sun and the moon reach all of it (lit()).
   Where to change what: sizes, DECK, STEP and ROUND; where a parapet is broken, BROKEN; how many shards the gate
   asks for, NEED; its reach and timing, NEAR, CLOSE and TIMES; the carving, motif() and crescent(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ID = 'observation-deck', BEARING = 225, F = M.frame(BEARING);
  var WALL = { u0: 43, u1: 43.5 };                                   // the garden's far wall: its inner and outer faces
  var GATE = { w: 3, spring: 2.5, at: 43.12, depth: 0.3 };           // the arch; the leaves' near face (u) and their thickness
  var OVER = [{ v: 0, w: 6, y: 5.4 }, { v: -13.25, w: 20.5, y: 3 }, { v: 13.25, w: 20.5, y: 3 }];   // the sky over the garden's far wall, as portals
  var FACE_W = 47;                                                   // that wall's outer face from end to end, its side walls' ends included (rooms/gestalt-garden.js: SIDE.hw and T)
  var DECK = { end: 67, hw: 3, wall: 0.4, par: 0.95, cope: 0.1 };    // its far end and half-width; a parapet's thickness, height and coping
  var STEP = { u: 60.3, run: 0.4, rise: 0.16, n: 2 };                // the steps up to the round platform
  var ROUND = { u: 64, r: 2.6 };                                     // the platform's middle and the inside of its parapet
  var TOP = STEP.rise * STEP.n;                                      // the platform's height
  var STAND = { u: 66.05, r: 0.42, h: 0.95 };                        // the dial stand
  var BROKEN = [[-1, 49.2, 51.0, 0.45], [1, 54.4, 55.6, 0.45], [-1, 57.0, 57.9, 0.55]];   // fallen stretches of parapet: side, from, to (u), what's left (m): over 0.35, or she steps over it
  var NEED = 4;                                                      // moon shards found before the gate opens: one to a crescent
  var NEAR = { u: 35.5, v: 4.5 };                                    // the carving glows while the Traveler is beyond u, within v of the axis, at night
  var CLOSE = { u: 40.7, v: 2.0 };                                   // and the gate opens when she's this close
  var TIMES = { glow: 0.7, out: 0.4, lit: 0.45, next: 0.28, hold: 0.25, slide: 2.0 };   // seconds: the lines and diamonds light; go out; a crescent lights; the next one starts after; a wait; the leaves slide
  var SLIDE = GATE.w / 2 + 0.08;                                     // how far each leaf slides into the wall
  var D2R = Math.PI / 180;

  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var outline = [F.at(WALL.u1, -DECK.hw), F.at(ROUND.u, -DECK.hw)];
  for (var a = -75; a <= 75; a += 15) outline.push(F.at(ROUND.u + DECK.hw * Math.cos(a * D2R), DECK.hw * Math.sin(a * D2R)));
  outline.push(F.at(ROUND.u, DECK.hw), F.at(WALL.u1, DECK.hw));

  var WORDS = ['none', 'one', 'two', 'three', 'four'];
  // the gate, shared with the engine and scripted checks (the header); build() fills in what it does
  var state = { open: false, phase: 'shut', k: 0, glow: 0, lit: [0, 0, 0, 0], near: false, fade: 1, t: 0 }, show = function () {};
  function setOpen(on) {
    state.open = on; state.phase = on ? 'open' : 'shut'; state.k = on ? 1 : 0; state.glow = 0; state.lit = [0, 0, 0, 0]; state.near = false; state.fade = 1; state.t = 0;
    show();
  }
  var gate = {
    isOpen: function () { return state.open; },
    open: function () { setOpen(true); },
    shut: function () { setOpen(false); },
    says: function (have) { return have >= NEED ? 'You have the ' + WORDS[NEED] + ' moon shards the gate asks for. Walk right up to it.' : 'The gate opens with ' + WORDS[NEED] + ' moon shards. You have ' + (WORDS[have] || have) + '.'; },
    state: function () { return { open: state.open, phase: state.phase, k: state.k, glow: state.glow, lit: state.lit.slice(), near: state.near, need: NEED }; }
  };

  M.room({
    id: ID,
    name: 'Observation deck',
    fox: { here: 'You can see more stars here than anywhere else.', to: 'on the observation deck' },
    air: 1,
    label: 'deck',
    sub: 'beyond the garden gate',
    order: 62,
    kind: 'space',
    bearing: BEARING,
    gate: gate,
    hidden: function () { return !state.open; },
    portals: [{ to: 'gestalt-garden', at: WALL.u0, w: GATE.w, h: GATE.spring + GATE.w / 2 }].concat(OVER.map(function (o) {
      return { to: 'gestalt-garden', at: WALL.u0, v: o.v, w: o.w, y: o.y, h: 60 };
    })).concat([{ to: 'gestalt-garden', at: WALL.u1, w: FACE_W, h: 60, out: true }]),   // (from the deck: the garden's whole far side, its wall's outer face included)
    unseen: ['gestalt-garden', 'balcony', 'twisting-hall'],   // (the garden shows through this room's portals; the other two from nowhere on the deck)
    outline: [outline],
    warps: [{ id: ID, name: 'Observation deck', at: P(49.5, 0), facing: BEARING, stone: P(49.0, 1.7) }],
    lit: function () { return true; },

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3, rnd = ctx.rng, C = M.collision;
      var STONE = pal.stone, DARK = pal.stoneDark, GROUT = pal.grout, INK = pal.dialNight, GOLD = pal.hallSun;

      /* ---------- One mesh, coloured by vertex. Points are given as (u, v, y) and kept frame-local (x = v, y, z = −u) ---------- */
      var pos = [], nor = [], col = [], cast = [];
      var _a = new V3(), _b = new V3(), _c = new V3(), _n = new V3();
      function L(p) { return [p[1], p[2], -p[0]]; }
      // a triangle facing n (a frame-local direction: its corners are put in the order that faces that way)
      function tri(p0, p1, p2, n, c, shade) {
        var A = L(p0), B = L(p1), Cc = L(p2);
        _n.crossVectors(_a.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]), _b.set(Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]));
        if (_n.dot(n) < 0) { var t = B; B = Cc; Cc = t; }
        pos.push(A[0], A[1], A[2], B[0], B[1], B[2], Cc[0], Cc[1], Cc[2]);
        for (var i = 0; i < 3; i++) { nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); }
        if (shade) cast.push(A[0], A[1], A[2], B[0], B[1], B[2], Cc[0], Cc[1], Cc[2]);
      }
      function quad(p0, p1, p2, p3, n, c, shade) { tri(p0, p1, p2, n, c, shade); tri(p0, p2, p3, n, c, shade); }
      var UP = new V3(0, 1, 0);
      // a flat polygon of (u, v) points at height y, facing up
      function flat(poly, y, c) { for (var i = 1; i < poly.length - 1; i++) tri([poly[0][0], poly[0][1], y], [poly[i][0], poly[i][1], y], [poly[i + 1][0], poly[i + 1][1], y], UP, c); }
      // an upright block over a convex (u, v) polygon, from y0 to y1: its sides and its top
      function prism(poly, y0, y1, c, shade, top) {
        var mu = 0, mv = 0, n = poly.length;
        poly.forEach(function (q) { mu += q[0] / n; mv += q[1] / n; });
        for (var i = 0; i < n; i++) {
          var p = poly[i], q = poly[(i + 1) % n];
          _c.set(q[1] - p[1], 0, -(q[0] - p[0]));                       // the edge, frame-local
          _n.set(-_c.z, 0, _c.x).normalize();                           // square to it
          if (_n.x * ((p[1] + q[1]) / 2 - mv) + _n.z * (-(p[0] + q[0]) / 2 + mu) < 0) _n.negate();   // pointing out from the middle
          quad([p[0], p[1], y0], [q[0], q[1], y0], [q[0], q[1], y1], [p[0], p[1], y1], _n.clone(), c, shade);
        }
        if (top !== false) flat(poly, y1, c);
        if (shade) for (i = 1; i < n - 1; i++) { var s0 = L([poly[0][0], poly[0][1], y1]), s1 = L([poly[i][0], poly[i][1], y1]), s2 = L([poly[i + 1][0], poly[i + 1][1], y1]); cast.push(s0[0], s0[1], s0[2], s1[0], s1[1], s1[2], s2[0], s2[1], s2[2]); }
      }
      function rect(u0, u1, v0, v1) { return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; }
      function block(u0, u1, v0, v1, y0, y1, c, shade) { prism(rect(u0, u1, v0, v1), y0, y1, c, shade); }
      function slabTone() { return pal.floorA.clone().lerp(pal.floorB, rnd()).offsetHSL(0, 0, (rnd() - 0.5) * 0.03); }

      /* ---------- Paving: slabs over a sunk bed (the joints are the bed showing between them) ---------- */
      var BED = 0.02, JOINT = 0.035;
      function rows(u0, u1, v0, v1, y, len, wide) {
        flat(rect(u0, u1, v0, v1), y - BED, GROUT);
        var row = 0;
        for (var ua = u0; ua < u1 - 0.01; ua += len, row++) {
          var ub = Math.min(u1, ua + len);
          for (var va = v0 - (row % 2 ? wide / 2 : 0); va < v1 - 0.01; va += wide) {
            var a0 = Math.max(v0, va), a1 = Math.min(v1, va + wide);
            if (a1 - a0 < 0.12) continue;
            flat(rect(ua + JOINT / 2, ub - JOINT / 2, a0 + JOINT / 2, a1 - JOINT / 2), y, slabTone());
          }
        }
      }
      function sector(cu, cv, r0, r1, t0, t1, y, c, parts) {   // a slab between two radii and two angles (0 is straight out, + toward v +)
        for (var i = 0; i < parts; i++) {
          var a0 = t0 + (t1 - t0) * i / parts, a1 = t0 + (t1 - t0) * (i + 1) / parts;
          flat([[cu + r0 * Math.cos(a0), cv + r0 * Math.sin(a0)], [cu + r1 * Math.cos(a0), cv + r1 * Math.sin(a0)], [cu + r1 * Math.cos(a1), cv + r1 * Math.sin(a1)], [cu + r0 * Math.cos(a1), cv + r0 * Math.sin(a1)]], y, c);
        }
      }
      var IN = DECK.hw - DECK.wall;   // the paving's half-width, between the parapets
      // the threshold in the arch: a slab, the leaves' track, a slab; then the causeway
      flat(rect(WALL.u0, WALL.u1 + 0.4, -GATE.w / 2, GATE.w / 2), -BED, GROUT);
      flat(rect(WALL.u0 + 0.01, GATE.at - 0.03, -GATE.w / 2, GATE.w / 2), 0, slabTone());
      flat(rect(GATE.at - 0.02, GATE.at + GATE.depth + 0.02, -GATE.w / 2, GATE.w / 2), -0.008, DARK.clone().multiplyScalar(0.55));
      flat(rect(GATE.at + GATE.depth + 0.03, WALL.u1, -GATE.w / 2, GATE.w / 2), 0, slabTone());
      rows(WALL.u1, STEP.u, -IN, IN, 0, 1.6, 1.73);
      // the steps (each a tread with its riser), and the platform: a kerb, plain stone in the corners, and rings of slabs
      for (var st = 0; st < STEP.n; st++) {
        var su = STEP.u + st * STEP.run, sy = (st + 1) * STEP.rise;
        quad([su, -IN, sy - STEP.rise], [su, IN, sy - STEP.rise], [su, IN, sy], [su, -IN, sy], new V3(0, 0, 1), DARK);
        if (st < STEP.n - 1) flat(rect(su, su + STEP.run, -IN, IN), sy, pal.floorB);
      }
      var PU = STEP.u + (STEP.n - 1) * STEP.run;   // where the platform begins
      flat(rect(PU, ROUND.u, -IN, IN), TOP - BED, GROUT);
      flat(rect(PU, PU + 0.3, -IN, IN), TOP, DARK);
      sector(ROUND.u, 0, 0, ROUND.r, -Math.PI / 2, Math.PI / 2, TOP - BED, GROUT, 12);
      // (the square corners between the kerb and the round paving: one plain stone each side)
      (function () {
        var n = 8, uA = PU + 0.3 + JOINT;
        [-1, 1].forEach(function (s) {
          var poly = [[uA, s * IN]], t0 = Math.acos(Math.min(1, (ROUND.u - uA) / (ROUND.r + JOINT)));
          for (var i = 0; i <= n; i++) { var t = Math.PI / 2 + (Math.PI - t0 - Math.PI / 2) * i / n; poly.push([ROUND.u + (ROUND.r + JOINT) * Math.cos(t), s * (ROUND.r + JOINT) * Math.sin(t)]); }
          for (i = 1; i < poly.length - 1; i++) tri([poly[0][0], poly[0][1], TOP], [poly[i][0], poly[i][1], TOP], [poly[i + 1][0], poly[i + 1][1], TOP], UP, pal.floorB);
        });
        tri([uA, -IN, TOP], [uA, IN, TOP], [ROUND.u - ROUND.r - JOINT, 0, TOP], UP, pal.floorB);   // and the wedge between them
      })();
      var BANDS = [[0, 0.98, 1], [1.02, 1.12, 0], [1.16, 1.86, 10], [1.9, ROUND.r, 14]];   // from the middle: a plain disc (under the view circle), a dark ring, two rings of slabs
      BANDS.forEach(function (bd) {
        var whole = bd[2] <= 1, n = whole ? 1 : bd[2], full = Math.PI * 2;
        for (var i = 0; i < n; i++) {
          var a0 = full * i / n, a1 = full * (i + 1) / n, gap = whole ? 0 : JOINT / 2 / ((bd[0] + bd[1]) / 2);
          // (only the part of each ring the square causeway doesn't cover: all of it, since the platform is as wide as the ring)
          sector(ROUND.u, 0, bd[0], bd[1], a0 + gap, a1 - gap, TOP, bd[2] === 0 ? DARK : bd[2] === 1 ? pal.floorA : slabTone(), whole ? 40 : 4);
        }
      });

      /* ---------- Parapets: along both sides (with fallen stretches), round the platform's far half; piers at the steps ---------- */
      function parapet(side, u0, u1, base, h, whole) {
        var v0 = side * IN, v1 = side * DECK.hw;
        block(u0, u1, Math.min(v0, v1), Math.max(v0, v1), base - 0.05, base + h, STONE, true);
        if (whole) block(u0, u1, Math.min(v0, v1) - 0.04, Math.max(v0, v1) + 0.04, base + h, base + h + DECK.cope, DARK);
        k.wbox(u0, u1, Math.min(v0, v1), Math.max(v0, v1), base, base + h + (whole ? DECK.cope : 0), null);
      }
      [-1, 1].forEach(function (side) {
        var cuts = BROKEN.filter(function (b) { return b[0] === side; }).sort(function (p, q) { return p[1] - q[1]; }), at = WALL.u1;
        cuts.forEach(function (b) {
          parapet(side, at, b[1], 0, DECK.par, true);
          parapet(side, b[1], b[2], 0, b[3], false);
          at = b[2];
        });
        parapet(side, at, STEP.u - 0.1, 0, DECK.par, true);
        // a pier beside the steps, then the platform's straight side
        var v0 = side > 0 ? IN - 0.12 : -DECK.hw, v1 = side > 0 ? DECK.hw : -IN + 0.12;
        block(STEP.u - 0.1, PU + 0.1, v0, v1, -0.05, TOP + 1.45, STONE, true);
        block(STEP.u - 0.16, PU + 0.16, v0 - 0.06, v1 + 0.06, TOP + 1.45, TOP + 1.57, DARK);
        k.wbox(STEP.u - 0.1, PU + 0.1, v0, v1, 0, TOP + 1.57, null);
        parapet(side, PU + 0.1, ROUND.u, TOP, DECK.par, true);
      });
      (function () {
        var n = 14, r0 = ROUND.r, r1 = DECK.hw;
        function at(r, t) { return [ROUND.u + r * Math.cos(t), r * Math.sin(t)]; }
        for (var i = 0; i < n; i++) {
          var t0 = -Math.PI / 2 + Math.PI * i / n, t1 = -Math.PI / 2 + Math.PI * (i + 1) / n;
          prism([at(r0, t0), at(r1, t0), at(r1, t1), at(r0, t1)], TOP - 0.37, TOP + DECK.par, STONE, true);
          prism([at(r0 - 0.04, t0), at(r1 + 0.04, t0), at(r1 + 0.04, t1), at(r0 - 0.04, t1)], TOP + DECK.par, TOP + DECK.par + DECK.cope, DARK);
        }
        var mid = k.toWorld(0, 0, -ROUND.u);
        k.collide(new C.Ring(mid.x, mid.z, r0, DECK.wall, TOP, TOP + DECK.par + DECK.cope, [{ b: BEARING - 180, half: 90, y0: -1, y1: 99 }]));
      })();
      // what the platform stands on, seen from outside: a plain drum wall under its parapet's straight sides is the parapet's own foot (base − 0.05 down to the ground)
      [-1, 1].forEach(function (side) { block(PU + 0.1, ROUND.u, Math.min(side * IN, side * DECK.hw), Math.max(side * IN, side * DECK.hw), -0.05, TOP, STONE, false); });

      /* ---------- The dial stand: a low drum whose top shows three small discs of night sky, set as the sky's three are ---------- */
      (function () {
        function ngon(cu, cv, r, n) { var out = []; for (var i = 0; i < n; i++) out.push([cu + r * Math.cos(i / n * Math.PI * 2), cv + r * Math.sin(i / n * Math.PI * 2)]); return out; }
        prism(ngon(STAND.u, 0, STAND.r, 14), TOP, TOP + STAND.h, STONE, true);
        prism(ngon(STAND.u, 0, STAND.r + 0.07, 14), TOP + STAND.h, TOP + STAND.h + 0.08, DARK);
        var y = TOP + STAND.h + 0.08;
        // as you stand before it, looking out: one disc up and to the left, one to the right, one down and to the left (v + is your right, u + is "up")
        [[0.13, -0.13, 0.13], [-0.05, 0.16, 0.135], [-0.17, -0.12, 0.105]].forEach(function (d) {
          flat(ngon(STAND.u + d[0], d[1], d[2] + 0.018, 18), y + 0.006, GOLD);
          flat(ngon(STAND.u + d[0], d[1], d[2], 18), y + 0.012, INK);
        });
        var w = k.toWorld(0, 0, -STAND.u);
        k.collide(new C.Cyl(w.x, w.z, STAND.r + 0.07, TOP, TOP + STAND.h + 0.08));
      })();

      /* ---------- The gate's frame on this side: a pier either side of the arch, each with a cap ---------- */
      [-1, 1].forEach(function (s) {
        var v0 = s * (GATE.w / 2 + 0.12), v1 = s * (GATE.w / 2 + 0.62);
        block(WALL.u1, WALL.u1 + 0.14, Math.min(v0, v1), Math.max(v0, v1), 0, 4.5, STONE, false);
        block(WALL.u1, WALL.u1 + 0.2, Math.min(v0, v1) - 0.08, Math.max(v0, v1) + 0.08, 4.5, 4.74, DARK, false);
      });

      /* ---------- The gate's leaves: half the arch each, with the carving on the garden's side. Their vertices are the
         mesh's last, so sliding them is a write to the end of its positions ---------- */
      var firstLeaf = pos.length / 3, leafSide = [];          // one entry a vertex: −1 or 1
      var glowPos = [], glowSide = [], glowPart = [];          // (a part: 0 the lines and diamonds, 1 to 4 the crescents from the bottom)
      var HW = GATE.w / 2 + 0.02, CARVE = DARK.clone().multiplyScalar(0.62);
      function leaf(s) {
        var sh = new THREE.Shape();
        sh.moveTo(0, -0.02); sh.lineTo(s * HW, -0.02); sh.lineTo(s * HW, GATE.spring);
        sh.absarc(0, GATE.spring, HW, s > 0 ? 0 : Math.PI, Math.PI / 2, s < 0);
        sh.closePath();
        var g = new THREE.ExtrudeGeometry(sh, { depth: GATE.depth, bevelEnabled: false, curveSegments: 10 });
        if (g.index) g = g.toNonIndexed();
        g.translate(0, 0, -(GATE.at + GATE.depth));
        var p = g.attributes.position.array, nn = g.attributes.normal.array;
        for (var i = 0; i < p.length; i += 3) {
          pos.push(p[i], p[i + 1], p[i + 2]); nor.push(nn[i], nn[i + 1], nn[i + 2]); col.push(DARK.r, DARK.g, DARK.b); leafSide.push(s);
        }
        g.dispose();
      }
      var ROWS = 4, Y0 = 1.0, PITCH = 0.65;   // the diamonds: how many, the lowest one's middle, and from one to the next
      // the lines and diamonds, as (v, y) polygons on one leaf: a line, half of each diamond's outline, and the links between them
      function motif(s) {
        var out = [[[s * 0.44, 0.55], [s * 0.5, 0.55], [s * 0.5, 3.45], [s * 0.44, 3.45]]], hh = 0.29, hw = 0.3, q = 0.74;
        for (var i = 0; i < ROWS; i++) {
          var yc = Y0 + i * PITCH;
          out.push([[0, yc + hh], [s * hw, yc], [s * q * hw, yc], [0, yc + q * hh]]);
          out.push([[s * hw, yc], [0, yc - hh], [0, yc - q * hh], [s * q * hw, yc]]);
          if (i < ROWS - 1) out.push([[0, yc + hh], [s * 0.022, yc + hh], [s * 0.022, yc + PITCH - hh], [0, yc + PITCH - hh]]);
        }
        return out;
      }
      // a crescent in a diamond, as (v, y) polygons: moon.js's (a circle less a circle 0.82 as big, 0.42 to the right),
      // in strips from horn to horn, set a little to the right so it sits in the middle
      var CRES = { r: 0.13, cut: 0.82, off: 0.42, shift: 0.2, n: 14 };
      function crescent(yc) {
        var R = CRES.r, cx = CRES.shift * R, out = [];
        var xt = (1 - CRES.cut * CRES.cut + CRES.off * CRES.off) / (2 * CRES.off), yt = Math.sqrt(1 - xt * xt);   // the horns, on the unit circle
        var a0 = Math.atan2(yt, xt), b0 = Math.atan2(yt, xt - CRES.off);   // the upper horn's angle on each circle
        function outer(t) { var a = a0 + (2 * Math.PI - 2 * a0) * t; return [cx + R * Math.cos(a), yc + R * Math.sin(a)]; }
        function inner(t) { var b = b0 + (2 * Math.PI - 2 * b0) * t; return [cx + R * (CRES.off + CRES.cut * Math.cos(b)), yc + R * CRES.cut * Math.sin(b)]; }
        for (var i = 0; i < CRES.n; i++) out.push([outer(i / CRES.n), outer((i + 1) / CRES.n), inner((i + 1) / CRES.n), inner(i / CRES.n)]);
        return out;
      }
      // the part of a convex polygon on one leaf (v's sign s): cut along the line between the leaves
      function onLeaf(poly, s) {
        var out = [];
        for (var i = 0; i < poly.length; i++) {
          var a = poly[i], b = poly[(i + 1) % poly.length], ina = a[0] * s >= 0, inb = b[0] * s >= 0;
          if (ina) out.push(a);
          if (ina !== inb) { var t = a[0] / (a[0] - b[0]); out.push([0, a[1] + (b[1] - a[1]) * t]); }
        }
        return out.length >= 3 ? out : null;
      }
      var FRONT = new V3(0, 0, 1);   // toward the garden
      function carve(poly, s, part) {
        for (var i = 1; i < poly.length - 1; i++) {
          var before = pos.length / 3;
          tri([GATE.at - 0.012, poly[0][0], poly[0][1]], [GATE.at - 0.012, poly[i][0], poly[i][1]], [GATE.at - 0.012, poly[i + 1][0], poly[i + 1][1]], FRONT, CARVE);
          for (var q = before; q < pos.length / 3; q++) leafSide.push(s);
          [poly[0], poly[i], poly[i + 1]].forEach(function (pt) { glowPos.push(pt[0], pt[1], -(GATE.at - 0.02)); glowSide.push(s); glowPart.push(part); });
        }
      }
      [-1, 1].forEach(function (s) {
        leaf(s);
        motif(s).forEach(function (poly) { carve(poly, s, 0); });
        for (var i = 0; i < ROWS; i++) crescent(Y0 + i * PITCH).forEach(function (poly) { var half = onLeaf(poly, s); if (half) carve(half, s, 1 + i); });
      });

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
      var stone = new THREE.MeshLambertMaterial({ vertexColors: true }); stone.name = 'deck-stone';
      var mesh = new THREE.Mesh(geo, stone);
      mesh.name = 'observation-deck'; mesh.receiveShadow = true;
      k.place(mesh);
      var cg = new THREE.BufferGeometry();
      cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cast), 3));
      k.shade(cg);

      var glowGeo = new THREE.BufferGeometry(), glowCol = new Float32Array(glowPart.length * 4).fill(1);
      glowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(glowPos), 3));
      glowGeo.setAttribute('color', new THREE.BufferAttribute(glowCol, 4));   // white, with each part's strength as its alpha
      var glowMat = new THREE.MeshBasicMaterial({ color: pal.moon, vertexColors: true, transparent: true, side: THREE.DoubleSide, toneMapped: false, fog: false, depthWrite: false });
      glowMat.name = 'deck-gate-glow';
      var glow = new THREE.Mesh(glowGeo, glowMat);
      glow.name = 'observation-deck-glow'; glow.visible = false;
      k.place(glow);

      /* ---------- The floor, the steps, and the gate's own collision shape (off once it's open) ---------- */
      k.wbox(WALL.u0, DECK.end, -DECK.hw, DECK.hw, -0.3, 0, null);
      for (st = 0; st < STEP.n; st++) k.wbox(STEP.u + st * STEP.run, DECK.end, -DECK.hw, DECK.hw, st * STEP.rise, (st + 1) * STEP.rise, null);
      var o = k.toWorld(0, 0, 0), ax = k.toWorld(1, 0, 0).sub(o).normalize(), az = k.toWorld(0, 0, 1).sub(o).normalize();
      var shut = ctx.collide(new C.Box(k.toWorld(0, 2, -(WALL.u0 + WALL.u1) / 2), ax, new V3(0, 1, 0), az, new V3(GATE.w / 2, 2, (WALL.u1 - WALL.u0) / 2)));

      /* ---------- The carving's glow, and opening ---------- */
      var base = geo.attributes.position.array.slice(firstLeaf * 3), gbase = glowGeo.attributes.position.array.slice();
      function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
      show = function () {
        var s = SLIDE * state.k, p = geo.attributes.position, gp = glowGeo.attributes.position, gc = glowGeo.attributes.color, i, any = 0;
        for (i = 0; i < leafSide.length; i++) p.array[(firstLeaf + i) * 3] = base[i * 3] + leafSide[i] * s;
        p.needsUpdate = true;
        for (i = 0; i < glowSide.length; i++) {
          gp.array[i * 3] = gbase[i * 3] + glowSide[i] * s;
          var a = ease(glowPart[i] ? state.lit[glowPart[i] - 1] : state.glow) * state.fade;
          gc.array[i * 4 + 3] = a; if (a > any) any = a;
        }
        gp.needsUpdate = true; gc.needsUpdate = true;
        glow.visible = any > 0.004;
        shut.off = state.open;
      };
      var night = 0, UI = window.APPSYCH_UI;
      ctx.time(function (kn) { night = kn; });
      function toward(v, to, dt, secs) { return to > v ? Math.min(to, v + dt / secs) : Math.max(to, v - dt / secs); }
      ctx.watch(function (dt, at) {
        if (state.phase === 'open') return;
        if (state.phase === 'slide') {
          state.t += dt;
          var x = Math.min(1, Math.max(0, state.t - TIMES.hold) / TIMES.slide);
          state.k = ease(x); state.fade = 1 - Math.max(0, (x - 0.7) / 0.3);
          if (x >= 1) finish(); else show();
          return;
        }
        // shut: the carving is lit while the Traveler is near at night, a crescent for each shard found
        var du = at.x * F.x(1, 0) + at.z * F.z(1, 0), dv = at.x * F.x(0, 1) + at.z * F.z(0, 1), inside = du <= WALL.u0 + 0.3 && Math.abs(at.y) < 2;
        var near = night > 0.5 && inside && du >= NEAR.u && Math.abs(dv) <= NEAR.v, have = Math.min(ROWS, Math.floor(ctx.shards() * ROWS / NEED)), i;
        var still = ctx.reduced(), was = state.glow + state.lit[0] + state.lit[1] + state.lit[2] + state.lit[3];
        if (near && !state.near && UI && UI.announce && ctx.shards() < NEED) UI.announce('The garden gate opens with ' + NEED + ' moon shards. You have ' + ctx.shards() + '.');
        state.near = near;
        state.glow = still ? (near ? 1 : 0) : toward(state.glow, near ? 1 : 0, dt, near ? TIMES.glow : TIMES.out);
        for (i = 0; i < ROWS; i++) {
          // (each waits for the lines, then for the one below it to be part way)
          var on = near && i < have && (still || (i ? state.lit[i - 1] >= TIMES.next / TIMES.lit : state.glow >= 1));
          state.lit[i] = still ? (on ? 1 : 0) : toward(state.lit[i], on ? 1 : 0, dt, on ? TIMES.lit : TIMES.out);
        }
        if (near && have >= ROWS && state.lit[ROWS - 1] >= 1 && du >= CLOSE.u && Math.abs(dv) <= CLOSE.v) {
          if (still) { finish(); return; }
          state.phase = 'slide'; state.t = 0;
        }
        if (was || state.glow) show();
      });
      function finish() {
        setOpen(true);
        if (UI && UI.announce) UI.announce('The garden gate is open.');
      }
      show();
    }
  });
})();
