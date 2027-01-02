/* Room: Wing 5, the Gestalt Garden (south-west; open to the sky). Registers with
   APPSYCH_MUSEUM (format: registry.js).
   Through the rotunda's south-west door: a roofless passage 4 m wide (u 16.2 to 21), then the inner court,
   14 × 14 m (u 21 to 35, v −7 to 7; v + is north-west), inside ruined walls with a lawn, a paved path that
   rings the middle of the lawn, ivy, wild flowers and cypresses over the walls. Round three sides of the
   court lies the outer garden, out to the far wall 43 m out (FAR) and 23 m to each side (SIDE); flagstones cross the
   court's lawn to each of its two side openings (PAD):
     the pond garden, south-east, through an opening in the court's wall (BREACH.se): a pond with an island,
       an arched bridge you walk over (BRIDGE, on the opening's line), a path round the water, a channel
       from the foot of the stepping stones' wall, a maple, lanterns and bamboo;
     the arch garden, north-west, through an opening in that wall (BREACH.nw): a free-standing stone arch
       (ARCH: a ring of stone on two piers, a sun on one face of its keystone and a crescent on the other; the way
       into the black and white woods: rooms/black-and-white-woods.js, which takes its stone from archStone())
       with a stone fox on a plinth before each pier, a bed of raked gravel with three standing stones
       (GRAVEL), a clipped pine and bamboo; beside the arch and in line with it a standing stone (PORTRAIT) with
       the portrait on both its faces (exhibits/light-and-dark.js, which takes the place from there);
     the far garden between them (u 35 to 43), through the gap in the court's far wall (GAP): the path on to
       the gate, a path across from one side garden to the other, lanterns by the gate.
   The side gardens' long walls run beside the wings next door, keeping u − |v| at SIDE.lim, then straight out.
   The gate in the far wall leads to the observation deck in the strip beyond it (rooms/observation-deck.js
   builds the gate's two leaves and opens them; while that room isn't registered, a slab seals the gate here
   and rubble lies at its foot). Kind "space": not the wing kit.
   What stands where in the court (each exhibit's own file holds its numbers; this file only keeps its
   planting out of their way, through each exhibit's keep circles: registry.js, EXHIBIT keep):
     the figure-ground columns against the north-west wall (its plain stretch, PLAIN, is theirs),
     the stone circles on the lawn inside the ring path,
     the stepping stones' pool along the south-east wall,
     the Kanizsa stones in the south corner.
   Light: the garden has no lamps. At High the rotunda's dome shades the near part of the court's lawn
   (the sun comes over it from the north-east, about 48° up; the shadow's edge crosses the lawn
   about u 30 to 31, a little nearer by the south-east wall) and the far part is sunlit. Every
   puzzle is placed wholly on one side of that edge, so its pieces are never lit two ways (a
   second grouping the player didn't ask for): the stone circles and the pool in
   the shade, the Kanizsa stones in the sun. On a wall the shadow ends in a slanting line (higher
   up it ends sooner), which is why the figure-ground piers are unlit (exhibits/figure-ground.js).
   At Low there is no sun and the whole garden is evenly lit. If the ring path or an exhibit
   moves, check it against the edge again. At night the moon shines from where the sun did, so the
   shadow's edge is the same; lit() says the whole garden is open to it (the Traveler's cape glows in
   moonlight: engine/time.js), and at High the shadow map takes the dome's and the walls' shadows out
   of that. The lanterns glow at night: a soft unlit glow at each and a pool on the ground, no lights; the
   butterflies are away at night.
   Walls: each is one extruded panel whose top steps down where it has fallen (HEIGHTS, one number
   per metre), with a collision box per run of equal height, only as tall as the stone, so the
   camera can rise over a low stretch. Corners: the long walls run the full length and the end walls fit
   between them, so no two faces share a plane. The two slanting walls are built in a frame turned 45°.
   How the outer garden is drawn: its lawn, paths and walls join the court's meshes (the same materials);
   everything else of it (bridge, water, bank stones, trees, bamboo, lanterns, foxes, the arch, the gravel
   bed) is one mesh coloured by vertex, the court's cypresses and bushes with it, and a copy of its solid
   pieces is among the room's shadow casters.
   The stone foxes are the spirit fox's own model (fox.js), set sitting, with far fewer triangles.
   Random numbers: the court's planting draws from the room's own sequence in a fixed order (walls, loose
   blocks, rubble, bushes, grass, flowers, ivy, butterflies), so a piece that is left out still draws its
   numbers; the outer garden and the court's north corner (CORNER) draw from sequences of their own.
   Pitfalls: paths and terraces are thin planes 1.2 cm over the lawn (anything lower z-fights from
   the rotunda), and flat layers over them keep 1.2 cm apart; the cypresses stand within 2.5 m of the court's
   walls; nothing stands in a future-hallway strip. If the far wall's heights change, the observation deck's
   portals over it change too (OVER in rooms/observation-deck.js). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ID = 'gestalt-garden', BEARING = 225, F = M.frame(BEARING);
  var START = 16.2, P_END = 21, P_HW = 2, C_END = 35, C_HW = 7, T = 0.5;
  var FAR = 43;                                         // the far wall's inner face (the gate is in it)
  var SIDE = { u0: 25, lim: 12, hw: 23 };               // the side gardens: where they start; their long walls keep u − |v| at lim, then run straight out at |v| = hw
  var GAP = [-3, 3];                                    // the stretch of the court's far wall that is gone (v)
  var BREACH = { se: [28.5, 30.5], nw: [32.5, 34.5] };  // the openings in the court's side walls (u)
  var RING = { u: 27.3, v: 0, r0: 2.7, r1: 3.8 };   // the ring path round the middle of the lawn
  var PATH_HW = 1.1, LIFT = 0.012;
  var CORNER = [[22.1, 4.2, 2.3], [25, 4.2, 0.95], [24, 2.1, 0.5]], TUFTS = 190;   // the court's north corner, as circles (u, v, r): planted by itself, with this many blades
  var GATE = { w: 3, spring: 2.5 };
  var PLAIN = [24.5, 30.5];                             // the north-west wall's intact, plain stretch (u), behind the columns
  // wall tops, one height per metre (0.5 m steps are added by chance, except on PLAIN)
  var HEIGHTS = {
    nw: [4.5, 4.5, 4, 4.5, 5.2, 5.2, 5.2, 5.2, 5.2, 5.2, 4.5, 3.5, 2.5, 3.5, 4.5],      // v +7, u 20.5 → 35.5
    se: [4.5, 3.5, 3, 2, 1.5, 1.5, 2.5, 3.5, 3, 2, 2.5, 3.5, 4, 4, 4.5],                // v −7, u 20.5 → 35.5
    sw: [4.5, 3.5, 2.5, 3.5, 5.4, 5.4, 5.4, 5.4, 5.4, 5.4, 3.5, 2.5, 3, 4.5],           // u 35, v −7 → 7 (the court's far wall; GAP is gone)
    neA: [4.5, 3.5, 2.5, 3, 4.5],                                                        // u 21, v −7 → −2
    neB: [4.8, 4.8, 4.8, 4.8, 4.8],                                                      // u 21, v 2 → 7
    pA: [4.5, 4, 3, 3.5, 4.5],                                                           // the passage, v −2.5, u 16.2 → 20.5
    pB: [4.5, 4.5, 3.5, 2.5, 4],                                                         // the passage, v +2, u 16.2 → 20.5
    // the outer garden (never under 4 m, so 3.5 m with a step down)
    far: [5, 4.5, 5, 4.5, 4, 4.5, 5, 5, 4.5, 4, 4.5, 5, 4.5, 4, 4.5, 5, 4.5, 4, 4.5, 5, 5.4, 5.4, 5.4, 5.4, 5.4, 5.4,
      5, 4.5, 4, 4.5, 5, 4.5, 4, 4.5, 5, 4.5, 4, 4.5, 5, 5, 4.5, 4, 4.5, 5, 4.5, 5],     // u 43, v −23 → 23 (the gate in the middle)
    near: [4.5, 4, 4.5, 4.5, 4, 4.5],                                                    // u 24.5, from the court's wall outward
    long: [4.5, 4.5, 5, 5, 4.5, 4, 4.5, 5, 5, 5, 4.5, 4.5, 5, 5, 5, 5],                  // the slanting walls, from the rotunda's end
    out: [4.5, 4, 4.5, 5, 5, 4.5, 4, 4.5, 5]                                             // |v| 23, u 35 → 43.5
  };
  var TREES = [[23.5, -9.3, 7.5], [25.9, -8.7, 9], [41.6, -17.5, 6.8], [22.2, 9.2, 8.2], [34.0, 21.0, 7.6]];   // cypresses: [u, v, height]

  /* ---------- The outer garden's layout (u, v) ---------- */
  var PATHS = [   // half-width, then the middle line
    { hw: 0.75, pts: [[29.55, -7], [29.55, -7.7], [30, -9.62]] },                                                                         // from the court's opening to the bridge
    { hw: 0.45, pts: [[30, -15.9], [30.5, -16.9], [31.6, -18.4], [33.2, -18.9], [34.4, -17.6], [34.5, -10.6], [33.6, -8.4], [30.9, -8.3]] },   // round the pond
    { hw: 0.45, pts: [[34.5, -14], [36.6, -13.6], [38.9, -13]] },                                                                         // and on to the far garden
    { hw: 0.75, pts: [[33.3, 7], [33.3, 8], [31.6, 10.8]] },                                                                              // from the court's opening to the arch
    { hw: 0.6, pts: [[31.6, 10.8], [31.6, 14.6]] },                                                                                       // through it
    { hw: 0.45, pts: [[31.6, 10.8], [29.1, 10.8], [28.9, 13.9], [31.6, 14.6], [35.2, 15.6], [37.1, 14.4], [37.1, 11.4], [35.2, 10.3], [31.6, 10.8]] },   // round it and the portrait's stone
    { hw: 0.5, pts: [[28.9, 8.1], [28.9, 12.2]] },                                                                                        // along the gravel bed
    { hw: 0.45, pts: [[37.1, 13.0], [38.9, 13]] },                                                                          // and on to the far garden
    { hw: 0.6, pts: [[39.6, -19.2], [38.9, -13], [39.5, -6], [39.4, 0], [39.5, 6], [38.9, 13], [39.6, 19.2]] }                            // across the far garden
  ];
  var PAD = { r: 0.4, step: 0.8, lines: [[[28.75, -4.55], [29.5, -6.72]], [[33.3, 1.7], [33.3, 6.6]]] };   // flagstones across the court's lawn to each opening: from, to
  var PADS = [];
  PAD.lines.forEach(function (l) {
    var du = l[1][0] - l[0][0], dv = l[1][1] - l[0][1], len = Math.hypot(du, dv), n = Math.round(len / PAD.step);
    for (var i = 0; i <= n; i++) PADS.push([l[0][0] + du * i / n - dv / len * (i % 2 ? 0.08 : -0.08), l[0][1] + dv * i / n + du / len * (i % 2 ? 0.08 : -0.08)]);
  });
  var POND = [[26.2, -11.6], [26.9, -10.8], [28.0, -10.7], [29.2, -10.0], [30.0, -9.8], [30.9, -10.0], [31.4, -10.7], [32.3, -11.0], [33.1, -11.6], [33.6, -13.0],
    [33.6, -15.2], [33.2, -16.9], [32.3, -17.6], [31.3, -16.9], [30.7, -15.9], [30.0, -15.6], [29.2, -14.9], [28.3, -13.6], [27.3, -12.9], [26.5, -12.6]];   // the water's edge
  var ISLAND = [32.2, -13.7, 0.7];
  var BRIDGE = { u: 30, v0: -9.5, v1: -15.9, w: 1.5, rise: 0.7, n: 14 };   // along v; its width; how high its middle is; pieces
  var RILL = [[26.9, -7.5], [26.9, -9.8], [27.3, -10.8]];                    // the pool's overflow
  var LANTERNS = [[34.45, -19.5, 1], [33.35, -11.25, 0], [27.6, 12.9, 1], [41.8, -2.7, 1], [41.8, 2.7, 1]];   // [u, v, 1 tall or 0 low]
  var FOXES = [[30.15, 11.9], [33.05, 11.9]];
  var PINES = [[32.2, -13.7, 0.55], [25.95, 12.3, 1], [40.9, -9.6, 0.9], [37.6, 19.2, 0.9]];   // clipped pines: [u, v, size]
  var MAPLES = [[33.5, -20.2, 0.9], [41.2, 8.6, 1]];
  var BAMBOO = [[26.3, -13.7, 28.6, -16.0], [30.2, 17.6, 33.2, 20.6], [36.5, 22.3, 41.5, 22.3], [36.5, -22.3, 40.0, -22.3]];   // rows, from [u, v] to [u, v]
  var ROCKS = [[37.3, -4.7, 0.5, 0.7], [37.9, -5.5, 0.3, 0.3], [37.2, 4.9, 0.42, 0.5]];       // [u, v, radius, height]
  var GRAVEL = { bed: [25.6, 28.3, 8.3, 12.0], stones: [[26.35, 9.4, 0.36, 0.85], [27.3, 10.9, 0.32, 0.45], [26.7, 11.35, 0.22, 0.24]] };
  var ARCH = { u: 31.6, v: 13, open: 2.2, spring: 2.3, ring: 0.46, depth: 0.5 };            // its middle; the opening; where the round top springs; the ring's and piers' width
  var PORTRAIT = { u: 35.2, v: 13, facing: 315, w: 1.8, thick: 0.34, h: 2.72, rise: 0.3 };    // the portrait's stone: its middle; the bearing you face to look at it from the court's side; its width, thickness, height at the sides and how much more in the middle
  var GONE = { bushes: [[34.0, 5.9], [33.4, 6.3], [28.9, -6.2]], blocks: [[29.6, -6.4]] };   // the court's pieces that would stand in the way to an opening

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  function poly(pts) { return pts.map(function (p) { return F.at(p[0], p[1]); }); }
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  function segD(u, v, a, b) { var du = b[0] - a[0], dv = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * du + (v - a[1]) * dv) / (du * du + dv * dv))); return Math.hypot(u - a[0] - du * t, v - a[1] - dv * t); }
  function onPath(u, v, margin) {
    for (var i = 0; i < PATHS.length; i++) for (var j = 0; j < PATHS[i].pts.length - 1; j++) if (segD(u, v, PATHS[i].pts[j], PATHS[i].pts[j + 1]) < PATHS[i].hw + margin) return true;
    return PADS.some(function (c) { return Math.hypot(u - c[0], v - c[1]) < PAD.r + margin; });
  }
  function paved(u, v) {   // stone underfoot (the bridge counts as stone); the lawns and the gravel are soft
    var d = Math.hypot(u - RING.u, v - RING.v), a = Math.abs(v);
    if (u < P_END || (a < PATH_HW && Math.abs(u - RING.u) > RING.r0) || (d > RING.r0 - 0.09 && d < RING.r1 + 0.09) || onPath(u, v, 0)) return true;
    if (a > C_HW - 0.05 && a < C_HW + T + 0.05) { var b = v < 0 ? BREACH.se : BREACH.nw; return u > b[0] && u < b[1]; }
    return Math.abs(u - BRIDGE.u) < BRIDGE.w / 2 && v < BRIDGE.v0 && v > BRIDGE.v1;
  }
  function inOuter(u, v, m) {   // on the outer garden's ground, m clear of its walls
    var a = Math.abs(v);
    if (u < SIDE.u0 + m || u > FAR - m || a > SIDE.hw - m || (u - a - SIDE.lim) / Math.SQRT2 < m) return false;
    return u > C_END + T + m || a > C_HW + T + m;
  }

  // a shape drawn in (u, y), as thick as depth along v from v0 (frame-local)
  function prismOf(THREE, shape, depth, v0) {
    var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 24 }); g.rotateY(Math.PI / 2); g.translate(v0, 0, 0); return g;
  }
  // the arch's solid pieces, frame-local (x = v, z = −u): the ring with its piers, the keystone, and the imposts and plinths
  function archStone(THREE) {
    var A = ARCH, hw = A.open / 2, ro = hw + A.ring, v0 = A.v - A.depth / 2, top = A.spring + hw, trim = [];
    var s = new THREE.Shape(); s.moveTo(A.u - ro, 0); s.lineTo(A.u - hw, 0); s.lineTo(A.u - hw, A.spring); s.absarc(A.u, A.spring, hw, Math.PI, 0, true); s.lineTo(A.u + hw, 0);
    s.lineTo(A.u + ro, 0); s.lineTo(A.u + ro, A.spring); s.absarc(A.u, A.spring, ro, 0, Math.PI, false); s.lineTo(A.u - ro, 0);
    var ks = new THREE.Shape(); ks.moveTo(A.u - 0.15, top - 0.05); ks.lineTo(A.u + 0.15, top - 0.05); ks.lineTo(A.u + 0.24, top + A.ring + 0.1); ks.lineTo(A.u - 0.24, top + A.ring + 0.1); ks.closePath();
    function band(u0, u1, y0, y1, out) { var g = new THREE.BoxGeometry(A.depth + 2 * out, y1 - y0, u1 - u0); g.translate(A.v, (y0 + y1) / 2, -(u0 + u1) / 2); trim.push(g); }
    [-1, 1].forEach(function (sd) {
      var c = A.u + sd * (hw + A.ring / 2);
      band(c - A.ring / 2 - 0.07, c + A.ring / 2 + 0.07, A.spring - 0.2, A.spring, 0.07);
      band(c - A.ring / 2 - 0.06, c + A.ring / 2 + 0.06, 0, 0.3, 0.06);
    });
    return { ring: prismOf(THREE, s, A.depth, v0), keystone: prismOf(THREE, ks, A.depth + 0.12, v0 - 0.06), trim: trim };
  }

  M.room({
    id: ID,
    name: 'Gestalt Garden',
    fox: { here: 'I like the garden best as a whole.', to: 'in the Gestalt Garden' },
    air: 1, soft: function (x, z) { return !paved(x * F.x(1, 0) + z * F.z(1, 0), x * F.x(0, 1) + z * F.z(0, 1)); },
    sub: 'wing 5',
    order: 60,
    kind: 'space',
    bearing: BEARING,
    portals: [{ to: 'hub', at: 16.2, w: 3, h: 4 }],   // the rotunda's south-west door
    // open to the sky: which rooms can't be seen over its walls from anywhere in it (engine/sight.js; the
    // rest are drawn while the garden is in sight, so a new room next door is never missing). From the outer
    // garden every other room shows somewhere, the balcony through the hole in the dome
    // (the observation deck shows through the gate and over the far wall: its own portals say where, engine/sight.js)
    unseen: ['observation-deck'],
    // the court first: the map's label sits on it; then the passage, the two side gardens and the far garden
    outline: [rect(P_END, C_END, -C_HW, C_HW), rect(START, P_END, -P_HW, P_HW),
      poly([[SIDE.u0, -C_HW], [C_END, -C_HW], [C_END, -SIDE.hw], [SIDE.u0, -(SIDE.u0 - SIDE.lim)]]), poly([[SIDE.u0, C_HW], [C_END, C_HW], [C_END, SIDE.hw], [SIDE.u0, SIDE.u0 - SIDE.lim]]),
      rect(C_END, FAR, -SIDE.hw, SIDE.hw)],
    // on the path a few metres in, so the camera behind you is in the middle of the passage (beside
    // a wall it fills with ivy); the stone on the lawn to your right
    warps: [{ id: ID, name: 'Gestalt Garden', at: P(24.6, 0), facing: BEARING, stone: P(24.0, 1.6) }],
    lit: function () { return true; },   // open to the sky everywhere; shadows are the shadow map's (registry.js, ROOM lit)
    // where the outer garden's walls, openings, water, bridge and arch are, in this room's u and v, for scripted checks
    grounds: { court: { end: C_END, hw: C_HW }, far: FAR, side: SIDE, gap: GAP, breach: BREACH, pond: POND, island: ISLAND, bridge: BRIDGE, arch: ARCH, portrait: PORTRAIT },
    archStone: archStone,   // the arch's pieces, for the woods on its other side

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, mat = k.mat, rnd = ctx.rng;
      function rr(a, b) { return a + (b - a) * rnd(); }
      var o3 = new THREE.Object3D();
      function W(u, v, y) { return k.toWorld(v, y || 0, -u); }

      /* ---------- Where the planting must stay clear: the paths and the exhibits' keep circles ---------- */
      var keep = CORNER.map(function (c) { var p = F.at(c[0], c[1]); return [p[0], p[1], c[2]]; });   // (the corner is planted by itself, below)
      M.exhibits().forEach(function (x) { if (x.room === ID && Array.isArray(x.keep)) x.keep.forEach(function (c) { keep.push(c); }); });
      function clear(u, v, margin) {
        margin = margin || 0;
        if (u < P_END + 0.2) return Math.abs(v) > 0.9;                            // the passage: its edges only
        if (Math.abs(v) < PATH_HW + margin && (u < RING.u - RING.r0 || u > RING.u + RING.r0)) return false;   // the straight paths
        var d = Math.hypot(u - RING.u, v - RING.v);
        if (d > RING.r0 - margin && d < RING.r1 + margin) return false;           // the ring path
        var w = F.at(u, v);
        for (var i = 0; i < keep.length; i++) if (Math.hypot(w[0] - keep[i][0], w[1] - keep[i][1]) < keep[i][2] + margin) return false;
        return true;
      }

      /* ---------- Floors: the passage's slabs, the lawn, the paths ---------- */
      var lawnTex = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 512;
        var g = c.getContext('2d'), a = '#' + pal.gardenLawn.getHexString(), b = pal.gardenLawnDeep;
        g.fillStyle = a; g.fillRect(0, 0, 512, 512);
        for (var i = 0; i < 110; i++) {   // soft darker and lighter patches, wrapped so the tile repeats cleanly
          var x = rnd() * 512, y = rnd() * 512, r = rr(18, 70), dark = rnd() < 0.6;
          for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) {
            var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
            gr.addColorStop(0, dark ? 'rgba(' + Math.round(b.r * 255) + ',' + Math.round(b.g * 255) + ',' + Math.round(b.b * 255) + ',.13)' : 'rgba(222,232,160,.2)');
            gr.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
          }
        }
        for (i = 0; i < 5000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(70,104,48,.12)' : 'rgba(228,238,176,.13)'; g.fillRect(rnd() * 512, rnd() * 512, 2, rr(2, 5)); }
        var t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(1 / 7, 1 / 7);
        return t;
      })();
      var lawn = new THREE.MeshLambertMaterial({ map: lawnTex }); lawn.name = 'garden-lawn';

      /* ---------- One mesh coloured by vertex (frame-local: x = v, z = −u): the cypresses and bushes, and all the outer garden's pieces ---------- */
      var solid = [], level = [], shadow = [];   // pieces that cast the sun's shadow, ones that don't (flat or thin), and plainer shapes that only cast
      function put(g, col, isFlat) {
        g = g.index ? g.toNonIndexed() : g;
        g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
        var c = col, n = g.attributes.position.count, a = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(a, 3));
        (isFlat ? level : solid).push(g);
      }
      function at(g, u, v, y) { g.translate(v, y || 0, -u); return g; }

      // a flat piece from an outline of [u, v] points, facing up, y above the ground
      function flat(pts, y) {
        var g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p[1], p[0]); })), 6);
        g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
        var p = g.attributes.position, ix = g.index.array, ab = new THREE.Vector3(), ac = new THREE.Vector3(), a = new THREE.Vector3();
        a.fromBufferAttribute(p, ix[0]); ab.fromBufferAttribute(p, ix[1]).sub(a); ac.fromBufferAttribute(p, ix[2]).sub(a);
        if (ab.cross(ac).y < 0) for (var i = 0; i < ix.length; i += 3) { var t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
        g.computeVertexNormals();
        return g;
      }

      k.wbox(START, P_END, -P_HW, P_HW, -0.3, 0, mat.floor, { shadow: false });
      k.wbox(P_END, C_END, -C_HW, C_HW, -0.3, 0, lawn, { shadow: false });
      // the outer garden's lawn: one piece round the court, and the ground under it to stand on
      var outer = flat([[SIDE.u0, -C_HW], [SIDE.u0, -(SIDE.u0 - SIDE.lim)], [C_END, -SIDE.hw], [FAR, -SIDE.hw], [FAR, SIDE.hw], [C_END, SIDE.hw], [SIDE.u0, SIDE.u0 - SIDE.lim], [SIDE.u0, C_HW],
        [C_END, C_HW], [C_END, -C_HW]], 0);
      k.metreUVs(outer); k.add(outer, lawn, { shadow: false });
      // (each piece of ground laps over its neighbours: a point exactly on a seam between two boxes has no floor)
      k.wbox(C_END - 0.05, FAR, -SIDE.hw, SIDE.hw, -0.3, 0, null);
      for (var su = SIDE.u0; su < C_END; su++) [-1, 1].forEach(function (s) { k.wbox(su - 0.02, su + 1.02, s * (C_HW - 0.05), s * (su + 1.5 - SIDE.lim), -0.3, 0, null); });
      function strip(u0, u1) {
        var g = new THREE.PlaneGeometry(2 * PATH_HW, u1 - u0); g.rotateX(-Math.PI / 2); g.translate(0, LIFT, -(u0 + u1) / 2);
        k.metreUVs(g); k.add(g, mat.floor, { shadow: false });
      }
      strip(P_END, RING.u - RING.r0 - 0.4); strip(RING.u + RING.r0 + 0.4, C_END); strip(C_END, FAR);
      var ringGeo = new THREE.RingGeometry(RING.r0, RING.r1, 64); ringGeo.rotateX(-Math.PI / 2); ringGeo.translate(RING.v, LIFT, -RING.u);
      k.metreUVs(ringGeo); k.add(ringGeo, mat.floor, { shadow: false });
      // a kerb of darker stone either side of the ring path
      [RING.r0 - 0.09, RING.r1].forEach(function (r) {
        var g = new THREE.RingGeometry(r, r + 0.09, 64); g.rotateX(-Math.PI / 2); g.translate(RING.v, LIFT + 0.004, -RING.u);
        k.add(g, mat.stoneDark, { shadow: false });
      });
      // the outer garden's paths: a strip for each stretch, a disc at each bend and end; the thresholds in the openings; the flagstones
      PATHS.forEach(function (p) {
        p.pts.forEach(function (a, i) {
          var d = new THREE.CircleGeometry(p.hw, 20); d.rotateX(-Math.PI / 2); d.translate(a[1], LIFT, -a[0]); k.metreUVs(d); k.add(d, mat.floor, { shadow: false });
          var b = p.pts[i + 1];
          if (!b) return;
          var du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv), nu = -dv / l * p.hw, nv = du / l * p.hw;
          var g = flat([[a[0] + nu, a[1] + nv], [a[0] - nu, a[1] - nv], [b[0] - nu, b[1] - nv], [b[0] + nu, b[1] + nv]], LIFT);
          k.metreUVs(g); k.add(g, mat.floor, { shadow: false });
        });
      });
      k.wbox(BREACH.se[0], BREACH.se[1], -C_HW - T, -C_HW, -0.3, LIFT, mat.floor, { shadow: false, collide: false });
      k.wbox(BREACH.nw[0], BREACH.nw[1], C_HW, C_HW + T, -0.3, LIFT, mat.floor, { shadow: false, collide: false });
      PADS.forEach(function (c, i) {
        var g = new THREE.CircleGeometry(PAD.r, 7); g.rotateX(-Math.PI / 2); g.scale(1.12, 1, 0.9); g.rotateY(i * 2.4); g.translate(c[1], LIFT, -c[0]);
        k.metreUVs(g); k.add(g, mat.floor, { shadow: false });
      });

      /* ---------- Walls: one panel each, stepping down where it has fallen ---------- */
      function tops(hs, a0, plain, len, rand) {   // half-metre steps: [[a0, a1, h], …], cut off at len
        var out = [], end = a0 + (len || hs.length);
        hs.forEach(function (h, i) {
          for (var j = 0; j < 2; j++) {
            var x0 = a0 + i + j * 0.5, hh = h;
            if (x0 >= end - 1e-6) return;
            if (!(plain && x0 >= plain[0] && x0 < plain[1]) && h < 5.3 && rand() < 0.4) hh += rand() < 0.5 ? -0.5 : 0.5;
            out.push([x0, Math.min(end, x0 + 0.5), Math.max(1.2, hh)]);
          }
        });
        return out;
      }
      function outlineOf(ts) {
        var pts = [[ts[0][0], -0.05], [ts[ts.length - 1][1], -0.05]];
        for (var i = ts.length - 1; i >= 0; i--) {
          if (i === ts.length - 1 || ts[i][2] !== ts[i + 1][2]) pts.push([ts[i][1], ts[i][2]]);
          if (i === 0 || ts[i][2] !== ts[i - 1][2]) pts.push([ts[i][0], ts[i][2]]);
        }
        return pts;
      }
      var loose = [];   // a loose block on some of the broken tops
      var built = {};   // key → { across, face (the inner face), inward, ts, gone }: the ivy hangs from these
      // across "u": the wall runs along u at v = at (thickness toward +v); across "v": along v at u = at (thickness outward)
      // o.gone: a stretch that isn't built ([from, to] along the wall); o.own: the outer garden's (its own random numbers, o.kit its frame)
      function wall(key, across, at, a0, hs, o) {
        o = o || {};
        var kk = o.kit || k, ts = tops(hs, a0, o.plain, o.len, o.own || rnd), gone = o.gone;
        function away(s) { return !!gone && s[0] >= gone[0] - 1e-6 && s[1] <= gone[1] + 1e-6; }
        built[key] = { across: across, face: o.inward > 0 ? at + T : at, inward: o.inward, ts: ts, gone: gone };
        var runs = [], cur = null;
        ts.forEach(function (s) { if (away(s)) cur = null; else if (cur) cur.push(s); else runs.push(cur = [s]); });
        runs.forEach(function (r) { kk.panel({ across: across, at: at, depth: T, outline: outlineOf(r), holes: o.holes }); });
        var gaps = o.gaps || [], run = null;
        function box(x0, x1, y0, y1) {
          if (across === 'u') kk.wbox(x0, x1, at, at + T, y0, y1, null); else kk.wbox(at, at + T, x0, x1, y0, y1, null);
        }
        ts.forEach(function (s, i) {
          if (!away(s)) {
            var gap = gaps.filter(function (g) { return s[0] >= g[0] - 1e-6 && s[1] <= g[1] + 1e-6; })[0];
            var y0 = gap ? gap[2] : 0;
            if (run && run[2] === s[2] && run[3] === y0 && Math.abs(run[1] - s[0]) < 1e-6) run[1] = s[1];
            else { if (run) box(run[0], run[1], run[3], run[2]); run = [s[0], s[1], s[2], y0]; }
          }
          if (o.own) return;
          var low = i > 0 && i < ts.length - 1 && s[2] < ts[i - 1][2] && s[2] <= ts[i + 1][2];
          if (low && rnd() < 0.5) loose.push(across === 'u' ? [s[0] + 0.25, at + T / 2, s[2], away(s)] : [at + T / 2, s[0] + 0.25, s[2], away(s)]);
        });
        if (run) box(run[0], run[1], run[3], run[2]);
      }
      wall('nw', 'u', C_HW, P_END - T, HEIGHTS.nw, { plain: PLAIN, inward: -1, gone: BREACH.nw });
      wall('se', 'u', -C_HW - T, P_END - T, HEIGHTS.se, { inward: 1, gone: BREACH.se });
      wall('sw', 'v', C_END, -C_HW, HEIGHTS.sw, { plain: [-2.5, 2.5], inward: -1, gone: GAP });
      wall('neA', 'v', P_END - T, -C_HW, HEIGHTS.neA, { inward: 1 });
      wall('neB', 'v', P_END - T, P_HW, HEIGHTS.neB, { plain: [P_HW, C_HW], inward: 1 });
      wall('pA', 'u', -P_HW - T, START, HEIGHTS.pA, { len: P_END - T - START, inward: 1 });
      wall('pB', 'u', P_HW, START, HEIGHTS.pB, { len: P_END - T - START, inward: -1 });
      loose.forEach(function (b) {
        var s = rr(0.32, 0.5), w = s * rr(1.1, 1.6), ry = rr(-0.5, 0.5);
        if (!b[3]) k.box(b[1], b[2] + s * 0.32, -b[0], w, s * 0.64, s, mat.wall, { ry: ry, collide: false });
      });
      // a coping course on the plain stretch, and a plinth course along the foot of the court's long walls (not across the openings)
      k.wbox(PLAIN[0], PLAIN[1], C_HW - 0.06, C_HW + T + 0.06, 5.2, 5.38, mat.stoneDark, { collide: false, shadow: false });
      [[P_END, BREACH.nw[0], C_HW - 0.07, C_HW], [BREACH.nw[1], C_END, C_HW - 0.07, C_HW], [P_END, BREACH.se[0], -C_HW, -C_HW + 0.07], [BREACH.se[1], C_END, -C_HW, -C_HW + 0.07]].forEach(function (c) {
        k.wbox(c[0], c[1], c[2], c[3], 0, 0.32, mat.stoneDark, { collide: false, shadow: false });
      });

      /* ---------- The outer garden's walls (its own random numbers from here on) ---------- */
      var own = M.rng(M.seedFor(ID + '-outer'));
      function q(a, b) { return a + (b - a) * own(); }
      var lim45 = SIDE.lim / Math.SQRT2, from45 = (2 * SIDE.u0 - SIDE.lim) / Math.SQRT2 - T, len45 = (C_END - SIDE.u0) * Math.SQRT2 + 2 * T;   // the slanting walls, in a frame turned 45°
      wall('far', 'v', FAR, -SIDE.hw, HEIGHTS.far, { holes: [k.archOutline(GATE.w, GATE.spring)], gaps: [[-GATE.w / 2, GATE.w / 2, GATE.spring + GATE.w / 2]], plain: [-2.5, 2.5], inward: -1, own: own });
      wall('seN', 'v', SIDE.u0 - T, -(SIDE.u0 - SIDE.lim) - T, HEIGHTS.near.slice().reverse(), { inward: 1, own: own });
      wall('nwN', 'v', SIDE.u0 - T, C_HW + T, HEIGHTS.near, { inward: 1, own: own });
      wall('seL', 'u', lim45 - T, from45, HEIGHTS.long, { len: len45, own: own, kit: k.frame(-45) });
      wall('nwL', 'u', -lim45, from45, HEIGHTS.long, { len: len45, own: own, kit: k.frame(45) });
      wall('seO', 'u', -SIDE.hw - T, C_END, HEIGHTS.out, { len: FAR + T - C_END, inward: 1, own: own });
      wall('nwO', 'u', SIDE.hw, C_END, HEIGHTS.out, { len: FAR + T - C_END, inward: -1, own: own });

      /* ---------- The gate: piers, a cornice with a crescent, and (until a room is registered beyond it) the slab that seals it ---------- */
      var sealed = !ctx.hasRoom('observation-deck');
      [-1, 1].forEach(function (s) {
        k.wbox(FAR - 0.14, FAR, s * (GATE.w / 2 + 0.12), s * (GATE.w / 2 + 0.62), 0, 4.5, mat.wall, { collide: false });
        k.wbox(FAR - 0.2, FAR, s * (GATE.w / 2 + 0.04), s * (GATE.w / 2 + 0.7), 4.5, 4.74, mat.stoneDark, { collide: false, shadow: false });
      });
      k.wbox(FAR - 0.2, FAR + T + 0.06, -2.5, 2.5, 5.4, 5.62, mat.stoneDark, { collide: false, shadow: false });
      var moonShape = new THREE.Shape();
      moonShape.absarc(0, 0, 0.34, 61.9 * Math.PI / 180, 298.1 * Math.PI / 180, false);   // the two circles cross at (0.16, ±0.3)
      moonShape.absarc(0.16, 0, 0.3, Math.PI * 1.5, Math.PI * 0.5, true);
      var crescent = new THREE.ExtrudeGeometry(moonShape, { depth: 0.07, bevelEnabled: false, curveSegments: 14 });
      crescent.translate(0, 4.95, -FAR);
      k.add(crescent, mat.stoneDark, { shadow: false });
      if (sealed) {
        k.panel({ across: 'v', at: FAR + 0.12, depth: 0.3, outline: k.archOutline(GATE.w + 0.04, GATE.spring), mat: mat.stoneDark, shadow: false });
        k.wbox(FAR, FAR + T, -GATE.w / 2, GATE.w / 2, 0, GATE.spring + GATE.w / 2, null);
      }
      for (var j = 0; j < 5; j++) {   // rubble at a sealed gate's foot (the numbers are drawn either way, so the planting after them stays where it is)
        var s = rr(0.22, 0.5), rx = rr(-1.3, 1.3), ru = rr(0.1, 0.7), rw = rr(1, 1.5), ra = rr(0, 3);
        if (sealed) k.box(rx, s * 0.3, -(FAR - ru), s * rw, s * 0.6, s, mat.stoneDark, { ry: ra, collide: false, shadow: false });
      }

      /* ---------- Fallen blocks at the foot of the broken stretches (shapes to step onto or walk round) ---------- */
      [[31.4, 6.2, 0.9, 0.5, 0.6, 0.5], [32.4, 5.9, 0.6, 0.36, 0.5, 2.0], [29.6, -6.4, 0.8, 0.44, 0.55, 0.3], [34.2, 4.6, 0.8, 0.44, 0.55, 1.1],
        [18.3, 1.45, 0.7, 0.4, 0.5, 0.4], [19.4, -1.5, 0.55, 0.34, 0.45, 2.4]].forEach(function (b) {
        if (GONE.blocks.some(function (g) { return g[0] === b[0] && g[1] === b[1]; })) return;
        k.box(b[1], b[3] / 2, -b[0], b[2], b[3], b[4], mat.wall, { ry: b[5] });
      });

      /* ---------- Cypresses over the court's walls, and a few round bushes inside ---------- */
      TREES.forEach(function (t) {
        var h = t[2], g = new THREE.ConeGeometry(h * 0.13, h, 9, 4), pos = g.attributes.position;
        for (var i = 0; i < pos.count; i++) {   // a little swelling low down and a lean, so no two are alike
          var y = (pos.getY(i) + h / 2) / h, sw = 1 + 0.55 * Math.sin(Math.min(1, y * 1.6) * Math.PI) * (1 - y);
          pos.setX(i, pos.getX(i) * sw); pos.setZ(i, pos.getZ(i) * sw);
        }
        g.computeVertexNormals(); g.translate(t[1], h / 2 + 0.5, -t[0]);
        put(g, pal.gardenHedge);
        var trunk = new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6); trunk.translate(t[1], 0.3, -t[0]);
        k.add(trunk, mat.stoneDark, { shadow: false });
      });
      var bushSpots = [[34.0, 5.9, 0.7], [33.4, 6.3, 0.5], [34.3, 2.6, 0.55], [28.2, -6.4, 0.5], [28.9, -6.2, 0.62], [21.7, -3.6, 0.5]];
      bushSpots.forEach(function (b) {
        var g = new THREE.IcosahedronGeometry(1, 1);
        g.rotateY(rr(0, 3)); g.scale(b[2], b[2] * 0.8, b[2]); g.translate(b[1], b[2] * 0.7, -b[0]);
        if (GONE.bushes.some(function (x) { return x[0] === b[0] && x[1] === b[1]; })) return;
        put(g, pal.gardenHedge);
        var w = W(b[0], b[1], 0);
        k.collide(new M.collision.Cyl(w.x, w.z, b[2] * 0.8, 0, b[2] * 1.4));
      });

      /* ---------- Grass: tufts over the lawn, thicker along the walls; none on the paths or by the exhibits ---------- */
      var blade = new THREE.BufferGeometry();
      blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.04, 0, 0, 0.04, 0, 0, 0, 1, 0.02], 3));
      blade.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      blade.computeVertexNormals();
      // the court's blades are drawn as a set of BLADES (a blade on one of the outer garden's paths is left out); the outer garden's follow
      var BLADES = 3600, MORE = 4600 + TUFTS, count = 0, drawn = 0, gc = new THREE.Color();
      var grass = new THREE.InstancedMesh(blade, mat.grass, BLADES + MORE);
      function tuft(u, v, n, spread, hmax) {
        for (var q = 0; q < n && drawn < BLADES; q++) {
          var a = rr(0, Math.PI * 2), d = Math.pow(rnd(), 0.6) * spread, gu = u + Math.cos(a) * d, gv = v + Math.sin(a) * d;
          if (gu < START + 0.3 || gu > C_END - 0.1 || Math.abs(gv) > (gu < P_END ? P_HW : C_HW) - 0.08 || !clear(gu, gv, 0.05)) continue;
          o3.position.copy(W(gu, gv, 0));
          o3.rotation.set(rr(-0.35, 0.35), rr(0, Math.PI * 2), rr(-0.35, 0.35));
          o3.scale.set(1, rr(0.2, hmax) * (1 - d / spread * 0.5), 1);
          o3.updateMatrix(); gc.copy(pal.grass).lerp(pal.grassDeep, rnd());
          drawn++;
          if (onPath(gu, gv, -0.05)) continue;
          grass.setMatrixAt(count, o3.matrix); grass.setColorAt(count, gc);
          count++;
        }
      }
      for (j = 0; j < 46; j++) {   // along the foot of the walls
        var side = Math.floor(rnd() * 4), a = rr(P_END + 0.3, C_END - 0.3), b = rr(-C_HW + 0.3, C_HW - 0.3);
        if (side === 0) tuft(a, C_HW - 0.4, 44, 1.1, 0.7); else if (side === 1) tuft(a, -C_HW + 0.4, 44, 1.1, 0.7);
        else if (side === 2) tuft(C_END - 0.4, b, 44, 1.1, 0.7); else tuft(P_END + 0.4, b, 44, 1.1, 0.7);
      }
      for (j = 0; j < 60; j++) tuft(rr(P_END + 0.6, C_END - 0.6), rr(-C_HW + 0.6, C_HW - 0.6), 22, 0.9, 0.42);
      for (j = 0; j < 9; j++) tuft(rr(START + 0.5, P_END), (rnd() < 0.5 ? -1 : 1) * rr(1.3, 1.9), 30, 0.6, 0.55);

      /* ---------- Wild flowers in drifts, and ivy down the walls ---------- */
      var PETALS = [pal.gardenPetalSun, pal.gardenPetalRose, pal.gardenPetalMoon, pal.gardenPetalDusk];
      // the court's flowers are drawn as a set of N_FL (one on a flagstone is left out); the outer garden's follow. They join the mesh coloured by vertex
      var N_FL = 260, FL_MORE = 240, bloom = new THREE.IcosahedronGeometry(0.055, 0), toFrame = k.F.clone().invert(), fi = 0, fd = 0;
      function flower(col) { var g = bloom.clone(); g.applyMatrix4(o3.matrix).applyMatrix4(toFrame); put(g, col, true); fi++; }
      var stems = [];
      for (j = 0; j < 30 && fd < N_FL; j++) {
        var du = rr(P_END + 0.7, C_END - 0.7), dv = rr(-C_HW + 0.7, C_HW - 0.7), colr = PETALS[Math.floor(rnd() * PETALS.length)];
        for (var q0 = 0; q0 < 12 && fd < N_FL; q0++) {
          var fu = du + rr(-0.8, 0.8), fv = dv + rr(-0.8, 0.8), fh = rr(0.16, 0.36);
          if (Math.abs(fv) > C_HW - 0.2 || fu < P_END + 0.2 || fu > C_END - 0.2 || !clear(fu, fv, 0.12)) continue;
          o3.position.copy(W(fu, fv, fh)); o3.rotation.set(rr(0, 3), rr(0, 3), 0); o3.scale.set(1, 0.6, 1);
          o3.updateMatrix(); fd++;
          if (onPath(fu, fv, -0.1)) continue;
          flower(colr);
          var st = new THREE.CylinderGeometry(0.008, 0.008, fh, 3); st.translate(fv, fh / 2, -fu); stems.push(st);
        }
      }

      // the north corner, by numbers of its own: tufts along the two walls and over the grass, a drift of flowers
      (function () {
        var own = M.rng(M.seedFor(ID + '-corner')), were = fi;
        function r(a, b) { return a + (b - a) * own(); }
        function free(u, v) { return CORNER.some(function (c) { return Math.hypot(u - c[0], v - c[1]) < c[2]; }) && u > P_END + 0.15 && v < C_HW - 0.15 && !onPath(u, v, -0.05) && v > PATH_HW + 0.1 && !(Math.abs(Math.hypot(u - RING.u, v - RING.v) - (RING.r0 + RING.r1) / 2) < (RING.r1 - RING.r0) / 2 + 0.05); }
        for (var n = 0, tries = 0; n < TUFTS && tries < 4000; tries++) {
          var u = r(P_END + 0.2, 25.9), v = r(1.7, C_HW - 0.2), edge = Math.min(u - P_END, C_HW - v);
          if (!free(u, v)) continue;
          o3.position.copy(W(u, v, 0)); o3.rotation.set(r(-0.35, 0.35), r(0, Math.PI * 2), r(-0.35, 0.35)); o3.scale.set(1, r(0.2, edge < 1 ? 0.62 : 0.38), 1);
          o3.updateMatrix(); gc.copy(pal.grass).lerp(pal.grassDeep, own()); grass.setMatrixAt(count, o3.matrix); grass.setColorAt(count, gc); count++; n++;
        }
        [[22.3, 5.1, 2], [23.2, 3.4, 3]].forEach(function (d) {
          for (var i = 0; i < 9; i++) {
            var fu = d[0] + r(-0.8, 0.8), fv = d[1] + r(-0.8, 0.8), h = r(0.16, 0.36);
            if (!free(fu, fv)) continue;
            o3.position.copy(W(fu, fv, h)); o3.rotation.set(r(0, 3), r(0, 3), 0); o3.scale.set(1, 0.6, 1); o3.updateMatrix(); flower(PETALS[d[2]]);
            var st = new THREE.CylinderGeometry(0.008, 0.008, h, 3); st.translate(fv, h / 2, -fu); stems.push(st);
          }
        });
        fi = were;   // (they aren't counted among the others)
      })();

      // ivy hangs from a wall's top down its inner face: [wall (built), where along it]. A run's leaves reach 0.85 m either side of
      // that; the stepping stones' tablet on 'se' takes 23.25 to 25.15
      var LEAVES = 16, leaf = new THREE.IcosahedronGeometry(0.2, 0);
      function hang(run, rand) {
        var w = built[run[0]], top = w.ts.filter(function (s) { return run[1] >= s[0] && run[1] < s[1]; })[0], h = top ? top[2] : 3;
        var skip = !!w.gone && run[1] >= w.gone[0] && run[1] <= w.gone[1];
        function r(a, b) { return a + (b - a) * rand(); }
        var len = r(1.2, Math.max(1.4, h - 0.7));
        for (var n = 0; n < LEAVES; n++) {
          var t = n / (LEAVES - 1), along = run[1] + r(-0.55, 0.55) * (0.4 + t * 0.6), off = w.face + w.inward * r(0.03, 0.14), y = h + 0.1 - t * len + r(-0.12, 0.12);
          var ls = r(0.7, 1.35) * (1 - t * 0.35), g = leaf.clone();
          g.rotateX(r(0, 3)); g.rotateY(r(0, 3)); g.scale(ls, ls * 0.55, ls);
          if (w.across === 'u') g.translate(off, y, -along); else g.translate(along, y, -off);
          if (!skip) k.add(g, mat.vine, { shadow: false });
        }
      }
      [['nw', 23.9], ['nw', 31.2], ['nw', 33.3], ['nw', 34.7], ['se', 21.6], ['se', 26.05], ['se', 26.8], ['se', 29.3], ['se', 32.5], ['se', 34.4],
        ['sw', -5.6], ['sw', -3.4], ['sw', 2.9], ['sw', 5.8], ['neA', -5.2], ['neA', -3.2], ['pA', 18.6], ['pB', 19.6], ['pB', 17.3]].forEach(function (run) { hang(run, rnd); });

      /* ---------- Butterflies over the lawn (still, wings half open, under reduced motion): one mesh, a wing an instance ---------- */
      // they keep to the court's far corners, out of the exhibits' views
      var BF_HOMES = [[33.2, 4.6], [34.0, 2.3], [32.4, 5.9], [33.9, -1.2], [33.6, 0.9]], N_BF = BF_HOMES.length, wing = new THREE.BufferGeometry();
      wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.085, 0, 0.055, 0.08, 0, -0.055, 0, 0, 0, 0.055, 0, -0.08, 0.015, 0, -0.025], 3));
      wing.computeVertexNormals();
      var wings = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), N_BF * 2), bf = [];
      for (j = 0; j < N_BF; j++) {
        var home = BF_HOMES[j % BF_HOMES.length];
        bf.push({ u: home[0], v: home[1], y: rr(0.6, 1.5), r: rr(0.35, 0.8), w: rr(0.35, 0.7) * (rnd() < 0.5 ? -1 : 1), ph: rr(0, 6.28), fl: rr(9, 13) });
        wings.setColorAt(j * 2, PETALS[j % PETALS.length]); wings.setColorAt(j * 2 + 1, PETALS[j % PETALS.length]);
      }
      var mirrorX = new THREE.Matrix4().makeScale(-1, 1, 1), mR = new THREE.Matrix4();
      function butterflies(t) {
        bf.forEach(function (b, i) {
          var a = b.ph + t * b.w, flap = 0.25 + 0.6 * Math.abs(Math.sin(t * b.fl + b.ph)), yaw = -a * 1.3 + (b.w < 0 ? Math.PI : 0);
          o3.position.copy(W(b.u + Math.cos(a) * b.r, b.v + Math.sin(a * 1.3) * b.r, b.y + Math.sin(t * 0.9 + b.ph) * 0.25));
          o3.scale.set(1, 1, 1);
          o3.rotation.set(0, yaw, flap, 'YXZ'); o3.updateMatrix(); wings.setMatrixAt(i * 2, o3.matrix);
          o3.rotation.set(0, yaw, -flap, 'YXZ'); o3.updateMatrix(); wings.setMatrixAt(i * 2 + 1, mR.copy(o3.matrix).multiply(mirrorX));
        });
        wings.instanceMatrix.needsUpdate = true;
      }
      butterflies(0);
      wings.frustumCulled = false;
      k.object(wings);
      ctx.animate(function (t) { butterflies(t); });

      /* ================= The outer garden's pieces (they join the mesh coloured by vertex) ================= */
      function cyl(u, v, r, h) { var w = W(u, v, 0); k.collide(new M.collision.Cyl(w.x, w.z, r, 0, h)); }
      function prism(shape, depth, v0) { return prismOf(THREE, shape, depth, v0); }
      var STONE = pal.stone, DARK = pal.gardenBasalt, PEB = pal.gardenPebble, WATER = pal.gardenWaterDeep.clone().lerp(pal.gardenWater, 0.45);

      /* ---------- The pond: water, a ring of bank stones (and an unseen kerb: you can't wade in), the island, the channel ---------- */
      var edge = new THREE.CatmullRomCurve3(POND.map(function (p) { return new THREE.Vector3(p[1], 0, -p[0]); }), true).getPoints(96);
      edge.pop();
      var shore = edge.map(function (p) { return [-p.z, p.x]; });
      function inPond(u, v) { var c = false; for (var i = 0, n = shore.length - 1; i < shore.length; n = i++) { var a = shore[i], b = shore[n]; if ((a[0] > u) !== (b[0] > u) && v < (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; }
      put(flat(shore, 0.036), WATER, true);
      [1.0, 1.4].forEach(function (r) { var g = new THREE.RingGeometry(r, r + 0.045, 40); g.rotateX(-Math.PI / 2); at(g, ISLAND[0], ISLAND[1], 0.05); put(g, pal.gardenWater, true); });
      edge.forEach(function (p, i) {
        var n = edge[(i + 1) % edge.length], dx = n.x - p.x, dz = n.z - p.z, l = Math.hypot(dx, dz), um = -(p.z + n.z) / 2;
        if (Math.abs(um - BRIDGE.u) > BRIDGE.w / 2 + 0.05) k.box((p.x + n.x) / 2, 0.3, (p.z + n.z) / 2, l + 0.12, 0.6, 0.16, null, { ry: Math.atan2(-dz, dx) });
        if (i % 2) return;
        var s = q(0.14, 0.3), g = new THREE.IcosahedronGeometry(s, 0); g.rotateY(q(0, 3)); g.scale(q(1, 1.6), 0.6, 1); g.translate(p.x + q(-0.08, 0.08), s * 0.2, p.z + q(-0.08, 0.08));
        put(g, own() < 0.5 ? DARK : PEB);
      });
      put(at(new THREE.CylinderGeometry(ISLAND[2] * 0.8, ISLAND[2], 0.3, 12), ISLAND[0], ISLAND[1], 0.12), pal.gardenLawnDeep);
      RILL.forEach(function (a, i) {   // a paved channel, level with the ground
        var b = RILL[i + 1];
        if (!b) return;
        var du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv), nu = -dv / l, nv = du / l, eu = du / l * 0.2, ev = dv / l * 0.2;
        function band(hw, y, col) { put(flat([[a[0] - eu + nu * hw, a[1] - ev + nv * hw], [a[0] - eu - nu * hw, a[1] - ev - nv * hw], [b[0] + eu - nu * hw, b[1] + ev - nv * hw], [b[0] + eu + nu * hw, b[1] + ev + nv * hw]], y), col, true); }
        band(0.31, 0.024, PEB); band(0.15, 0.036, WATER);
      });
      put(at(new THREE.BoxGeometry(0.5, 0.3, 0.3), RILL[0][0], RILL[0][1] - 0.15, 0.15), PEB);   // its spout at the foot of the wall

      /* ---------- The bridge: an arched deck along v, rails and posts; you walk over it ---------- */
      var B = BRIDGE, span = B.v1 - B.v0, uAxis = W(1, 0, 0).sub(W(0, 0, 0)).normalize();
      function by(t) { return 0.04 + B.rise * (1 + Math.cos(Math.PI * (2 * t - 1))) / 2; }
      for (var bi = 0; bi < B.n; bi++) {
        var t0 = bi / B.n, t1 = (bi + 1) / B.n, va = B.v0 + span * t0, vb = B.v0 + span * t1, ya = by(t0), yb = by(t1), bl = Math.hypot(vb - va, yb - ya), slope = Math.atan2(yb - ya, vb - va);
        var deck = new THREE.BoxGeometry(bl + 0.04, 0.1, B.w); deck.rotateZ(slope); put(at(deck, B.u, (va + vb) / 2, (ya + yb) / 2 - 0.05), pal.gardenWood);
        [-1, 1].forEach(function (sd) {
          [[0.42, 0.05], [0.8, 0.09]].forEach(function (r) { var rail = new THREE.BoxGeometry(bl + 0.03, r[1], r[1]); rail.rotateZ(slope); put(at(rail, B.u + sd * (B.w / 2 - 0.06), (va + vb) / 2, (ya + yb) / 2 + r[0]), pal.gardenLacquer); });
          k.wbox(B.u + sd * (B.w / 2 - 0.12), B.u + sd * (B.w / 2 + 0.3), va, vb, 0, Math.max(ya, yb) + 0.95, null);
        });
        // the deck to stand on: a box whose top lies along this piece
        var pa = W(B.u, va, ya), pb = W(B.u, vb, yb), along = pb.clone().sub(pa).normalize(), up = new THREE.Vector3().crossVectors(uAxis, along);
        if (up.y < 0) up.negate();
        k.collide(new M.collision.Box(pa.clone().add(pb).multiplyScalar(0.5).addScaledVector(up, -0.1), along, up, uAxis.clone(), new THREE.Vector3(bl / 2 + 0.03, 0.1, B.w / 2)));
      }
      for (bi = 0; bi <= B.n; bi += 2) [-1, 1].forEach(function (sd) {
        var t = bi / B.n, end = bi === 0 || bi === B.n, h = end ? 1.08 : 0.88;
        put(at(new THREE.BoxGeometry(0.12, h, 0.12), B.u + sd * (B.w / 2 - 0.06), B.v0 + span * t, by(t) + h / 2 - 0.05), pal.gardenLacquer);
        if (end) { var cap = new THREE.SphereGeometry(0.1, 8, 6); cap.scale(1, 1.3, 1); put(at(cap, B.u + sd * (B.w / 2 - 0.06), B.v0 + span * t, by(t) + h + 0.02), DARK); }
      });

      /* ---------- Lanterns (their glow at night is a mesh of its own, below) ---------- */
      var glows = [];
      LANTERNS.forEach(function (l) {
        var u = l[0], v = l[1], y = 0;
        function add(g, h, col) { put(at(g, u, v, y + h / 2), col || PEB); y += h; }
        if (l[2]) { add(new THREE.CylinderGeometry(0.3, 0.34, 0.16, 6), 0.16); add(new THREE.CylinderGeometry(0.1, 0.12, 0.95, 6), 0.95); add(new THREE.CylinderGeometry(0.3, 0.16, 0.12, 6), 0.12); }
        else { [0, 2.1, 4.2].forEach(function (a) { put(at(new THREE.BoxGeometry(0.12, 0.36, 0.12), u + Math.cos(a) * 0.24, v + Math.sin(a) * 0.24, 0.18), PEB); }); y = 0.36; add(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 6), 0.08); }
        glows.push([u, v, y + 0.16]);
        add(new THREE.BoxGeometry(0.32, 0.32, 0.32), 0.32, pal.gardenPlaster);
        add(new THREE.ConeGeometry(l[2] ? 0.52 : 0.66, l[2] ? 0.3 : 0.24, 6), l[2] ? 0.3 : 0.24); add(new THREE.SphereGeometry(0.075, 8, 6), 0.13);
        cyl(u, v, 0.32, y);
      });

      /* ---------- Trees: clipped pines, maples, bamboo; a few rocks ---------- */
      function blob(u, v, y, r, squash, col, detail) { var g = new THREE.IcosahedronGeometry(r, detail || 0); g.rotateY(q(0, 3)); g.scale(1, squash, 1); put(at(g, u, v, y), col); }
      function trunk(pts, r, col) {
        for (var i = 0; i < pts.length - 1; i++) {
          var a = pts[i], b = pts[i + 1], d = new THREE.Vector3(b[1] - a[1], b[2] - a[2], -(b[0] - a[0])), l = d.length();
          var g = new THREE.CylinderGeometry(r * 0.85, r, l + 0.05, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
          put(at(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), col || pal.gardenSoil);
        }
      }
      PINES.forEach(function (p) {
        var u = p[0], v = p[1], s = p[2];
        trunk([[u, v, 0], [u + 0.25 * s, v - 0.2 * s, 1.0 * s], [u - 0.15 * s, v - 0.55 * s, 1.9 * s], [u + 0.1 * s, v - 0.3 * s, 2.7 * s]], 0.11 * s);
        [[0.55, -0.35, 1.15, 0.6], [-0.5, -0.9, 1.95, 0.7], [0.45, -0.1, 2.2, 0.5], [0.1, -0.3, 2.85, 0.62], [-0.55, 0.2, 1.5, 0.42]].forEach(function (b) { blob(u + b[0] * s, v + b[1] * s, b[2] * s, b[3] * s, 0.38, pal.gardenPine, 1); });
        if (s > 0.6) cyl(u, v, 0.2, 2);
      });
      MAPLES.forEach(function (p) {
        var u = p[0], v = p[1], s = p[2];
        trunk([[u, v, 0], [u + 0.1 * s, v + 0.25 * s, 1.3 * s], [u - 0.2 * s, v + 0.6 * s, 2.3 * s]], 0.12 * s); trunk([[u + 0.1 * s, v + 0.25 * s, 1.3 * s], [u + 0.6 * s, v + 0.3 * s, 2.3 * s]], 0.08 * s);
        [[0, 0.5, 2.7, 1.0], [0.8, 0.4, 2.6, 0.8], [-0.7, 0.9, 2.5, 0.8], [0.2, 1.2, 3.0, 0.75], [-0.3, 0.1, 3.3, 0.7], [0.7, 1.0, 3.3, 0.6]].forEach(function (b, i) {
          blob(u + b[0] * s, v + b[1] * s, b[2] * s, b[3] * s, 0.5, i % 2 ? pal.gardenMaple.clone().lerp(pal.gardenPetalSun, 0.18) : pal.gardenMaple, 1);
        });
        cyl(u, v, 0.2, 2);
      });
      BAMBOO.forEach(function (b) {
        var du = b[2] - b[0], dv = b[3] - b[1], l = Math.hypot(du, dv), n = Math.round(l * 5.5);
        for (var i = 0; i < n; i++) {
          var t = own(), u = b[0] + du * t + q(-0.12, 0.12), v = b[1] + dv * t + q(-0.2, 0.2), h = q(3.8, 5.6);
          var g = new THREE.CylinderGeometry(0.03, 0.04, h, 4, 1, true); g.rotateZ(q(-0.05, 0.05)); put(at(g, u, v, h / 2), pal.gardenBamboo, true);   // a stalk is thinner than a texel of the shadow map
          for (var m = 0; m < 3; m++) blob(u + q(-0.25, 0.25), v + q(-0.25, 0.25), h * q(0.62, 1), q(0.24, 0.4), 0.45, m % 2 ? pal.gardenBamboo.clone().lerp(pal.gardenHedge, 0.55) : pal.gardenBamboo.clone().lerp(pal.gardenHedge, 0.3));
        }
        k.box((b[1] + b[3]) / 2, 1.5, -(b[0] + b[2]) / 2, l + 0.4, 3, 0.5, null, { ry: Math.atan2(du, dv) });
      });
      ROCKS.forEach(function (s) { var g = new THREE.IcosahedronGeometry(1, 1); g.rotateY(q(0, 3)); g.scale(s[2], s[3], s[2] * 0.8); put(at(g, s[0], s[1], s[3] * 0.7), own() < 0.5 ? DARK : PEB); cyl(s[0], s[1], s[2] * 0.85, s[3] * 1.4); });

      /* ---------- The gravel bed: raked lines, a ring of them round each standing stone, a low kerb ---------- */
      var gb = GRAVEL.bed, RAKE = pal.gardenGravel.clone().lerp(DARK, 0.3);
      put(flat([[gb[0], gb[2]], [gb[1], gb[2]], [gb[1], gb[3]], [gb[0], gb[3]]], 0.03), pal.gardenGravel, true);
      for (var gu0 = gb[0] + 0.1; gu0 < gb[1] - 0.04; gu0 += 0.15) put(flat([[gu0, gb[2] + 0.06], [gu0 + 0.035, gb[2] + 0.06], [gu0 + 0.035, gb[3] - 0.06], [gu0, gb[3] - 0.06]], 0.042), RAKE, true);
      GRAVEL.stones.forEach(function (s) {
        function disc(r, y, col) { var g = new THREE.CircleGeometry(r, 28); g.rotateX(-Math.PI / 2); put(at(g, s[0], s[1], y), col, true); }
        disc(s[2] + 0.58, 0.054, pal.gardenGravel);
        for (var r = s[2] + 0.2; r < s[2] + 0.56; r += 0.15) { var g = new THREE.RingGeometry(r, r + 0.035, 28); g.rotateX(-Math.PI / 2); put(at(g, s[0], s[1], 0.066), RAKE, true); }
        disc(s[2] + 0.1, 0.078, pal.moss);
        var rock = new THREE.IcosahedronGeometry(1, 1); rock.rotateY(q(0, 3)); rock.scale(s[2], s[3], s[2] * 0.75); put(at(rock, s[0], s[1], s[3] * 0.72), DARK.clone().lerp(PEB, 0.25));
        cyl(s[0], s[1], s[2] * 0.85, s[3] * 1.5);
      });
      [[gb[0] - 0.1, gb[1] + 0.1, gb[2] - 0.1, gb[2]], [gb[0] - 0.1, gb[1] + 0.1, gb[3], gb[3] + 0.1], [gb[0] - 0.1, gb[0], gb[2], gb[3]], [gb[1], gb[1] + 0.1, gb[2], gb[3]]].forEach(function (e) {
        var g = new THREE.BoxGeometry(e[3] - e[2], 0.08, e[1] - e[0]); put(at(g, (e[0] + e[1]) / 2, (e[2] + e[3]) / 2, 0.04), pal.stoneDark);
      });

      /* ---------- The stone foxes: the spirit fox's model, sitting, with far fewer triangles ---------- */
      (function () {
        var fx = M.fox.create(THREE, pal, { glowTex: k.tex.glow, tails: 1 }), body = null;
        fx.update(1 / 60, { speed: 0, sit: 1, reduced: true }); fx.root.updateMatrixWorld(true);
        fx.root.traverse(function (o) { if (o.isSkinnedMesh && (!body || o.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = o; });
        // vertices that share a cell of a grid become one, at their middle: a finer grid for the fox that is drawn, a coarse one for its shadow
        function thinned(CELL) {
          var src = body.geometry, ix = src.index.array, cells = new Map(), sums = [], id = new Int32Array(src.attributes.position.count), v3 = new THREE.Vector3(), i;
          for (i = 0; i < id.length; i++) {
            body.getVertexPosition(i, v3).applyMatrix4(body.matrixWorld);
            var key = Math.round(v3.x / CELL) + ',' + Math.round(v3.y / CELL) + ',' + Math.round(v3.z / CELL), n = cells.get(key);
            if (n === undefined) { n = sums.length; cells.set(key, n); sums.push([0, 0, 0, 0]); }
            sums[n][0] += v3.x; sums[n][1] += v3.y; sums[n][2] += v3.z; sums[n][3]++; id[i] = n;
          }
          var pos = new Float32Array(sums.length * 3), tri = [];
          sums.forEach(function (s, n) { pos[n * 3] = s[0] / s[3]; pos[n * 3 + 1] = s[1] / s[3]; pos[n * 3 + 2] = s[2] / s[3]; });
          for (i = 0; i < ix.length; i += 3) { var a = id[ix[i]], b = id[ix[i + 1]], c = id[ix[i + 2]]; if (a !== b && b !== c && a !== c) tri.push(a, b, c); }
          var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(tri); g.computeVertexNormals();
          return g;
        }
        var fox = thinned(0.027), plain = thinned(0.075);
        FOXES.forEach(function (f, n) {
          put(at(new THREE.BoxGeometry(1.2, 0.8, 0.8), f[0], f[1], 0.4), STONE); put(at(new THREE.BoxGeometry(1.32, 0.12, 0.92), f[0], f[1], 0.86), pal.stoneDark);
          k.wbox(f[0] - 0.42, f[0] + 0.42, f[1] - 0.62, f[1] + 0.62, 0, 0.92, null);
          [fox, plain].forEach(function (src, casts) {
            var g = src.clone(); g.scale(1.8, 1.8, 1.8); g.rotateY(Math.PI / 2 + (n ? -0.3 : 0.3));   // facing the court, turned a little toward the path
            at(g, f[0], f[1] + 0.05, 0.92);
            if (casts) { g = g.toNonIndexed(); g.deleteAttribute('normal'); shadow.push(g); } else put(g, STONE, true);
          });
        });
      })();

      /* ---------- The arch: a ring of pale stone on two piers, with joints, a keystone, a sun on one face and a crescent on the other ---------- */
      (function () {
        var A = ARCH, S = archStone(THREE), hw = A.open / 2, v0 = A.v - A.depth / 2, v1 = A.v + A.depth / 2, top = A.spring + hw, PALE = pal.gardenArch, JOINT = pal.gardenArch.clone().lerp(pal.stoneDark, 0.75);
        put(S.ring, PALE);
        function slab(u0, u1, y0, y1, out, col, thin) { var g = new THREE.BoxGeometry(A.depth + 2 * out, y1 - y0, u1 - u0); put(at(g, (u0 + u1) / 2, A.v, (y0 + y1) / 2), col, thin); }
        [-1, 1].forEach(function (sd) {
          var c = A.u + sd * (hw + A.ring / 2);
          put(S.trim[sd < 0 ? 0 : 2], PALE.clone().lerp(pal.stoneDark, 0.3)); put(S.trim[sd < 0 ? 1 : 3], PALE.clone().lerp(pal.stoneDark, 0.3));   // an impost and a plinth
          k.wbox(c - A.ring / 2, c + A.ring / 2, v0, v1, 0, A.spring + 0.5, null);
          for (var y = 0.3 + 0.44; y < A.spring - 0.25; y += 0.44) slab(c - A.ring / 2 - 0.004, c + A.ring / 2 + 0.004, y - 0.012, y + 0.012, 0.004, JOINT, true);   // the piers' courses
        });
        for (var a = 15; a < 180; a += 15) {   // the ring's joints, but where the keystone is
          if (Math.abs(a - 90) < 10) continue;
          var g = new THREE.BoxGeometry(A.depth + 0.008, 0.024, A.ring + 0.008); g.rotateX(a * Math.PI / 180);
          put(at(g, A.u + Math.cos(a * Math.PI / 180) * (hw + A.ring / 2), A.v, A.spring + Math.sin(a * Math.PI / 180) * (hw + A.ring / 2)), JOINT, true);
        }
        put(S.keystone, PALE);
        var cy = top + 0.26, CARVE = pal.stoneDark.clone().lerp(DARK, 0.25);
        var sun = new THREE.Shape(); sun.absarc(A.u, cy, 0.085, 0, Math.PI * 2, false); put(prism(sun, 0.03, v0 - 0.09), CARVE);
        for (var r = 0; r < 8; r++) {
          var ra = r * Math.PI / 4, rs = new THREE.Shape(), cx = A.u + Math.cos(ra) * 0.15, ry = cy + Math.sin(ra) * 0.15, px = -Math.sin(ra) * 0.018, py = Math.cos(ra) * 0.018, qx = Math.cos(ra) * 0.04, qy = Math.sin(ra) * 0.04;
          rs.moveTo(cx - qx + px, ry - qy + py); rs.lineTo(cx + qx, ry + qy); rs.lineTo(cx - qx - px, ry - qy - py); rs.closePath(); put(prism(rs, 0.03, v0 - 0.09), CARVE);
        }
        var mo = new THREE.Shape(); mo.absarc(A.u, cy, 0.13, 61.9 * Math.PI / 180, 298.1 * Math.PI / 180, false); mo.absarc(A.u + 0.061, cy, 0.115, Math.PI * 1.5, Math.PI * 0.5, true);
        put(prism(mo, 0.03, v1 + 0.06), CARVE);
      })();

      /* ---------- The portrait's stone, of the arch's: a slab with a curved top on a plinth ---------- */
      (function () {
        var Q = PORTRAIT, PALE = pal.gardenArch, hw = Q.w / 2, v0 = Q.v - Q.thick / 2, R = (hw * hw + Q.rise * Q.rise) / (2 * Q.rise), a = Math.asin(hw / R), s = new THREE.Shape();
        s.moveTo(Q.u - hw, 0); s.lineTo(Q.u + hw, 0); s.lineTo(Q.u + hw, Q.h); s.absarc(Q.u, Q.h + Q.rise - R, R, Math.PI / 2 - a, Math.PI / 2 + a, false); s.closePath();
        put(prism(s, Q.thick, v0), PALE);
        put(at(new THREE.BoxGeometry(Q.thick + 0.16, 0.24, Q.w + 0.16), Q.u, Q.v, 0.12), PALE.clone().lerp(pal.stoneDark, 0.3));
        k.wbox(Q.u - hw - 0.04, Q.u + hw + 0.04, v0 - 0.04, v0 + Q.thick + 0.04, 0, Q.h + Q.rise * 0.7, null);
      })();

      /* ---------- The outer garden's grass and flowers ---------- */
      var outerKeep = keep.filter(function (c) { return inOuter(c[0] * F.x(1, 0) + c[1] * F.z(1, 0), c[0] * F.x(0, 1) + c[1] * F.z(0, 1), 0); });   // the exhibits out here
      function free(u, v, m) {
        if (!inOuter(u, v, 0.15) || onPath(u, v, m) || (Math.abs(v) < PATH_HW + m && u > C_END) || inPond(u, v)) return false;
        if (u > gb[0] - 0.2 && u < gb[1] + 0.2 && v > gb[2] - 0.2 && v < gb[3] + 0.2) return false;
        if (Math.abs(u - ARCH.u) < ARCH.open / 2 + ARCH.ring + 0.1 && Math.abs(v - ARCH.v) < 0.5) return false;
        if (Math.abs(u - PORTRAIT.u) < PORTRAIT.w / 2 + 0.15 && Math.abs(v - PORTRAIT.v) < PORTRAIT.thick / 2 + 0.15) return false;
        var w = F.at(u, v);
        if (outerKeep.some(function (c) { return Math.hypot(w[0] - c[0], w[1] - c[1]) < c[2] + m; })) return false;
        return !FOXES.some(function (f) { return Math.abs(u - f[0]) < 0.6 && Math.abs(v - f[1]) < 0.8; });
      }
      for (j = 0; j < 420 && count < BLADES + MORE; j++) {
        var cu = q(SIDE.u0, FAR), cv = q(-SIDE.hw, SIDE.hw), by0 = own() < 0.3;
        for (var m = 0; m < 26 && count < BLADES + MORE; m++) {
          var bu = cu + q(-0.8, 0.8), bv = cv + q(-0.8, 0.8), bh = q(0.2, by0 ? 0.62 : 0.42), tilt = [q(-0.35, 0.35), q(0, Math.PI * 2), q(-0.35, 0.35)], shade = own();
          if (!free(bu, bv, 0.08)) continue;
          o3.position.copy(W(bu, bv, 0)); o3.rotation.set(tilt[0], tilt[1], tilt[2]); o3.scale.set(1, bh, 1); o3.updateMatrix();
          grass.setMatrixAt(count, o3.matrix); grass.setColorAt(count, gc.copy(pal.grass).lerp(pal.grassDeep, shade)); count++;
        }
      }
      grass.count = count;
      grass.receiveShadow = true;
      k.object(grass);
      for (j = 0; j < 46 && fi < N_FL + FL_MORE; j++) {
        var ou = q(SIDE.u0 + 0.7, FAR - 0.7), ov = q(-SIDE.hw + 0.7, SIDE.hw - 0.7), petal = PETALS[Math.floor(own() * PETALS.length)];
        for (m = 0; m < 10 && fi < N_FL + FL_MORE; m++) {
          var pu = ou + q(-0.8, 0.8), pv = ov + q(-0.8, 0.8), ph = q(0.16, 0.36), turn = [q(0, 3), q(0, 3)];
          if (!free(pu, pv, 0.14)) continue;
          o3.position.copy(W(pu, pv, ph)); o3.rotation.set(turn[0], turn[1], 0); o3.scale.set(1, 0.6, 1); o3.updateMatrix();
          flower(petal);
          var stem = new THREE.CylinderGeometry(0.008, 0.008, ph, 3); stem.translate(pv, ph / 2, -pu); stems.push(stem);
        }
      }
      stems.forEach(function (st) { k.add(st, mat.vine, { shadow: false }); });
      [['far', -19.4], ['far', -11.6], ['far', -5.2], ['far', 6.3], ['far', 14.7], ['far', 20.8], ['seO', 37.6], ['seO', 41.2], ['nwO', 39.4], ['seN', -10.6], ['nwN', 9.4]].forEach(function (run) { hang(run, own); });


      /* ---------- The mesh, its shadow, and the lanterns' glow at night ---------- */
      var paint = new THREE.MeshLambertMaterial({ vertexColors: true }); paint.name = 'garden-outer';
      var cast = THREE.mergeGeometries(solid.map(function (g) { var c = new THREE.BufferGeometry(); c.setAttribute('position', g.attributes.position); return c; }).concat(shadow), false), pieces = new THREE.Mesh(THREE.mergeGeometries(solid.concat(level), false), paint);
      pieces.name = 'garden-outer'; pieces.receiveShadow = true;
      k.place(pieces);
      k.shade(cast);
      var gpos = [], guv = [];
      function quad(a, b, c, d) { [a, b, c, a, c, d].forEach(function (p, i) { gpos.push(p[0], p[1], p[2]); guv.push([0, 1, 1, 0, 1, 0][i], [0, 0, 1, 0, 1, 1][i]); }); }
      glows.forEach(function (g) {
        var u = g[0], v = g[1], y = g[2], r = 0.42, d = 0.18, p = 1.5;
        quad([v - r, y - r, -(u - d)], [v + r, y - r, -(u - d)], [v + r, y + r, -(u - d)], [v - r, y + r, -(u - d)]); quad([v - r, y - r, -(u + d)], [v + r, y - r, -(u + d)], [v + r, y + r, -(u + d)], [v - r, y + r, -(u + d)]);
        quad([v - d, y - r, -(u - r)], [v - d, y - r, -(u + r)], [v - d, y + r, -(u + r)], [v - d, y + r, -(u - r)]); quad([v + d, y - r, -(u - r)], [v + d, y - r, -(u + r)], [v + d, y + r, -(u + r)], [v + d, y + r, -(u - r)]);
        quad([v - p, 0.06, -(u - p)], [v + p, 0.06, -(u - p)], [v + p, 0.06, -(u + p)], [v - p, 0.06, -(u + p)]);
      });
      var glowGeo = new THREE.BufferGeometry();
      glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3)); glowGeo.setAttribute('uv', new THREE.Float32BufferAttribute(guv, 2));
      var glowMat = new THREE.MeshBasicMaterial({ map: k.tex.glow, color: pal.lamp.clone().lerp(pal.gardenPetalSun, 0.45), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      var glow = new THREE.Mesh(glowGeo, glowMat); glow.name = 'garden-lanterns'; glow.renderOrder = 2; glow.visible = false;
      k.place(glow);

      // unlit pieces follow the night: the butterflies take the sky light's tone, like the lawn under them, and are gone once it's night;
      // the lanterns' glow comes up
      ctx.time(function (night, tint) { wings.material.color.copy(tint); wings.visible = night < 0.99; glowMat.opacity = 0.7 * night; glow.visible = night > 0.01; });
    }
  });
})();
