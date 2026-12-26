/* Room: the spiral stair (a passage, north-east). Registers with APPSYCH_MUSEUM (format: registry.js).
   Through the rotunda's low north-east door, a round tower 9 m across beside the drum, 21.4 m out,
   with a stair 2.85 m wide winding clockwise round a 1.8 m column, 3.2 m a turn (16 steps of 0.2 m).
   Two turns up (6.4 m) a second door opens back through the drum onto the balcony (rooms/balcony.js).
   Keep climbing and the stair quietly loops: one step past LOOP.hi (12.8 m) everything is moved down
   one turn (to LOOP.lo, 9.6 m) in a single step of the game (carry() returning "all": the character,
   the camera, the fox, its footsteps and its motes), so you can climb for ever, and whenever you turn
   round the balcony's door is one to two turns below you. (An open well in place of the column would give the loop away.)
   What keeps the jump from being seen: the stair is the same one turn apart, exactly. Every
   turn has the same 16 steps and the same four lamps (north, east, south and west of the
   column, so none beside a door); the wall's courses are 0.8 m here, four to a turn, and its
   blocks go seven times round (UVs, at "The wall"); nothing in it is random. The only things
   that differ are the doors and the top, and none can be seen from either end of the jump:
   the furthest the camera can get from you is one sight line across the stair (about 143°
   round it), and the furthest it can see from there is another (about 152°), so anything
   within about 300° of stair (2.7 m of height) might be in the picture. From the bottom of
   the jump the balcony's door is a whole turn below, and the steps go on to 19.2 m, above the highest ceiling in sight.
   The sun never lights the inside: everything in the tower and its passages is made of the kit's stone with the sun's
   light left out of the shader (sunless(), below), and nothing of the stair casts a shadow. A tower 20 m high standing
   between the sun and the hole in the dome would cut the tip off the rotunda's sunlit patch, and a shadow map can leak a
   speck of sun between steps in one place and not a turn lower. So the outside is lit by the sun like any wall, the inside
   only by its lamps and the sky light (the same at any height). With the tower casting nothing, the sun would shine in
   through the two doors: the hub closes them with an unseen block that only casts, the size of the neck between drum and
   tower (rooms/hub.js, OPENINGS, shade).
   Light. The four lamps a turn are brackets, flames and glows. The real lights are one a turn, on
   the tower's axis inside the column (AXIS, at "Lamps": a lamp's light isn't stopped by stone, so
   from there it reaches the wall and the steps evenly all round), let go a little under two turns
   away, so at most four are ever in reach (engine/scene.js, LAMPS) and each fades up as you climb
   toward it. They carry on in the same pattern above the tower's top, or the top of the loop would
   be lit differently from the bottom, and the jump hands each light, with its fade, to its twin a
   turn below (carryLamps()). The column, which those lights can't reach, has the lamps' own light
   worked out for each of its vertices (at "The column"), the same every turn.
   Sight (engine/sight.js): both doors are openings in the rotunda's drum, so their portals
   name the hub; the balcony is found through the hub. The upper door has two, one at each face of
   the drum: the passage's floor runs through the drum's thickness between the hub's jambs, so
   each room has stone on the other's side of either face. The tower's outside is one mesh that is
   always drawn (one draw call when it's in front of the camera): from the rotunda its top
   shows through the hole in the dome, and from Expectations a single pixel of it shows through a hairline gap in that wing's
   wall. The rest of the stair can't be seen from the Gestalt Garden (its unseen list).
   Collision: collision.js's Stair (worked out from angles) with the last two sectors of the
   first turn left open over the ground door, a Ring for the tower's wall with the two doors,
   a Cyl for the column, boxes for the passages through the neck between drum and tower. The
   doors are 2.4 m wide with round tops (2.6 m high, under the steps that pass over them 2.75 m
   up); their collision is square, with small boxes in the arches' corners to keep the camera out.
   Climbing by keyboard: W with → (the camera turns 2.2 rad/s, which is the stair's curve at a
   run: two turns in about 6 s); the follow camera slides to the roomiest angle
   (engine/controller.js, CANDS) and stays about 2 m behind.
   Where to change what: sizes, ST; the loop, LOOP (a whole turn apart); the doors, DOOR (with OPENINGS in rooms/hub.js and
   DECK in rooms/balcony.js); lamps, at "Lamps". */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var BEARING = 45, TU = 21.4;        // the tower's centre, 21.4 m out to the north-east
  var MOUTH = 16.2;                   // the drum's outer face, where the passages start
  var ST = { r0: 0.9, r1: 3.75, wallT: 0.75, sweep: 22.5, turnRise: 3.2, turns: 6, thick: 0.25, open: 2, height: 20 };
  var DOOR = { w: 2.4, spring: 1.4, facing: 225 };   // both doors, as the hub cuts them (rooms/hub.js, OPENINGS); facing: their bearing from the tower's centre
  var UPPER = 6.4;                    // the balcony door's floor: two turns up
  var LOOP = { lo: 9.6, hi: 12.8 };   // past hi, everything moves down to lo (one turn)
  var NECK = { hw: 1.9, end: 17.5, top: 9.5 };   // the block between drum and tower that the passages run through

  var F = M.frame(BEARING), TC = F.at(TU, 0);
  var DOOR_TOP = DOOR.spring + DOOR.w / 2, HALF = Math.asin(DOOR.w / 2 / ST.r1) / D2R;
  var N = Math.round(360 / ST.sweep), RISE = ST.turnRise / N, B0 = DOOR.facing + ST.sweep;   // the door is under the first turn's last two steps

  function circle(r, n) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; pts.push([+(TC[0] + Math.sin(a) * r).toFixed(2), +(TC[1] - Math.cos(a) * r).toFixed(2)]); }
    return pts;
  }

  M.room({
    id: 'spiral-stair',
    name: 'Spiral stair',
    fox: { here: 'Keep climbing, or turn around when you’ve had enough.' },
    air: 0.15,
    order: 15,
    kind: 'passage',
    bearing: BEARING,
    // its two doors through the drum (the tower's outside is always drawn: at "outside", below)
    portals: [
      { to: 'hub', at: MOUTH, w: DOOR.w, h: DOOR_TOP },
      { to: 'hub', at: MOUTH, w: DOOR.w, y: UPPER, h: DOOR_TOP },
      { to: 'hub', at: MOUTH - 1.2, w: DOOR.w, y: UPPER, h: DOOR_TOP }   // (and at the drum's inner face: the upper passage's floor starts there, under the hub's own jambs)
    ],
    outline: [circle(ST.r1 + ST.wallT, 32), [F.at(MOUTH, -NECK.hw), F.at(NECK.end, -NECK.hw), F.at(NECK.end, NECK.hw), F.at(MOUTH, NECK.hw)]],

    // the loop: one turn down, for everything at once
    carry: function (prev, next, m) {
      if (next.y <= LOOP.hi) return false;
      var dx = next.x - TC[0], dz = next.z - TC[1];
      if (dx * dx + dz * dz > ST.r1 * ST.r1) return false;
      m.makeTranslation(0, LOOP.lo - LOOP.hi, 0);
      return 'all';
    },

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, mat = k.mat, pal = ctx.pal, C = M.collision, V3 = THREE.Vector3;
      var cx = TC[0], cz = TC[1];

      /* ---------- Stone the sun never lights: the kit's materials with the sun's light left out of their
         shaders (header, The sun). Everything inside the tower and its passages is made of these, and
         nothing of the stair's casts a shadow (the hub closes the two doors to the sun: rooms/hub.js,
         OPENINGS, shade) ---------- */
      var NO = { shadow: false };
      function sunless(m) {
        var c = m.clone();
        c.name = m.name + '-sunless';
        c.onBeforeCompile = function (sh) {
          sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_DIR_LIGHTS/g, '0'));
        };
        c.customProgramCacheKey = function () { return 'sunless'; };
        return c;
      }
      var inside = { wall: sunless(mat.wall), floor: sunless(mat.floor), stone: sunless(mat.stone) };
      // the steps, the column and the lamps' brackets are one mesh, coloured by vertex (fewer draw calls)
      inside.stone.color.set(0xffffff); inside.stone.vertexColors = true;
      // and it takes light worked out once for each vertex (its "bake": the light falling there, as a real light's would
      // be given to the shader), added to the real lights'. The column's is the lamps' own light (at "The column")
      inside.stone.onBeforeCompile = function (sh) {
        sh.vertexShader = 'attribute vec3 bake;\nvarying vec3 vBake;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = bake;');
        sh.fragmentShader = 'varying vec3 vBake;\n' + sh.fragmentShader
          .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_DIR_LIGHTS/g, '0'))
          .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += vBake * diffuseColor.rgb * RECIPROCAL_PI;');
      };
      inside.stone.customProgramCacheKey = function () { return 'sunless-bake'; };

      /* ---------- Collision ---------- */
      var stair = new C.Stair({ cx: cx, cz: cz, r0: ST.r0, r1: ST.r1, b0: B0, sweep: ST.sweep, turnRise: ST.turnRise, turns: ST.turns, thick: ST.thick, open: ST.open });
      ctx.collide(stair);
      ctx.collide(new C.Ring(cx, cz, ST.r1, ST.wallT, 0, ST.height, [
        { b: DOOR.facing, half: HALF, y0: 0, y1: DOOR_TOP },
        { b: DOOR.facing, half: HALF, y0: UPPER, y1: UPPER + DOOR_TOP }
      ]));
      ctx.collide(new C.Cyl(cx, cz, ST.r0, 0, ST.height));
      ctx.collide(new C.Box(new V3(cx, -0.15, cz), new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1), new V3(ST.r1 + ST.wallT, 0.15, ST.r1 + ST.wallT)));

      /* ---------- Faces gathered by hand: p0…p3 round a quad, with its normal(s) and UVs ---------- */
      var _a = new V3(), _b = new V3(), _n = new V3();
      function Soup() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.bake = []; }
      Soup.prototype.quad = function (p, n, uv, c) {   // n: one normal, or one for each corner; uv: one pair for each corner (or none); c: a colour (the stone mesh)
        _a.set(p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]); _b.set(p[3][0] - p[1][0], p[3][1] - p[1][1], p[3][2] - p[1][2]);
        _n.crossVectors(_a, _b);   // the quad's own facing, from its diagonals
        var n0 = Array.isArray(n[0]) ? n[0] : n, order = _n.x * n0[0] + _n.y * n0[1] + _n.z * n0[2] >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
        for (var i = 0; i < 6; i++) {
          var j = order[i], nn = Array.isArray(n[0]) ? n[j] : n;
          this.pos.push(p[j][0], p[j][1], p[j][2]); this.nor.push(nn[0], nn[1], nn[2]);
          this.uv.push(uv ? uv[j][0] : 0, uv ? uv[j][1] : 0);
          if (c) { this.col.push(c.r, c.g, c.b); this.bake.push(0, 0, 0); }
        }
      };
      // a whole geometry (in one colour, for the stone mesh); lit: function (position, normal) giving a vertex's baked light, [r, g, b]
      Soup.prototype.take = function (g, c, lit) {
        g = g.index ? g.toNonIndexed() : g;
        var P = g.attributes.position.array, Nn = g.attributes.normal.array, U = g.attributes.uv.array;
        for (var i = 0; i < P.length; i += 3) {
          this.pos.push(P[i], P[i + 1], P[i + 2]); this.nor.push(Nn[i], Nn[i + 1], Nn[i + 2]); this.uv.push(U[i / 3 * 2], U[i / 3 * 2 + 1]);
          if (c) { this.col.push(c.r, c.g, c.b); var b = lit ? lit([P[i], P[i + 1], P[i + 2]], [Nn[i], Nn[i + 1], Nn[i + 2]]) : [0, 0, 0]; this.bake.push(b[0], b[1], b[2]); }
        }
      };
      Soup.prototype.mesh = function (material) {   // its own mesh (with its colours: the kit merges positions, normals and UVs only)
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
        if (this.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
        if (this.bake.length) g.setAttribute('bake', new THREE.Float32BufferAttribute(this.bake, 3));
        var m = new THREE.Mesh(g, material);
        m.name = material.name;
        return k.object(m);
      };
      Soup.prototype.add = function (material, opts, local) {
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
        if (local) k.add(g, material, opts); else k.addWorld(g, material, opts);
      };
      // a point r from the tower's axis at compass bearing a (degrees), y up: world coordinates
      function P(r, a, y) { return [cx + r * Math.sin(a * D2R), y, cz - r * Math.cos(a * D2R)]; }
      function out(a) { return [Math.sin(a * D2R), 0, -Math.cos(a * D2R)]; }
      function along(a) { return [Math.cos(a * D2R), 0, Math.sin(a * D2R)]; }   // the way the stair climbs
      function neg(v) { return [-v[0], -v[1], -v[2]]; }

      /* ---------- The steps: tops in stone, risers and undersides darker, so each edge reads ---------- */
      var stone = new Soup(), SEG = 3, UP = [0, 1, 0], DOWN = [0, -1, 0], LIGHT = pal.stone, DARK = pal.stoneDark;
      for (var st = 0; st < N * ST.turns; st++) {
        var s = st % N, a0 = B0 + s * ST.sweep, a1 = a0 + ST.sweep, sp = stair.span(s, st), ri = ST.r0 - 0.02, ro = ST.r1 + 0.02;
        for (var q = 0; q < SEG; q++) {
          var b0 = a0 + ST.sweep * q / SEG, b1 = a0 + ST.sweep * (q + 1) / SEG;
          stone.quad([P(ri, b0, sp[1]), P(ro, b0, sp[1]), P(ro, b1, sp[1]), P(ri, b1, sp[1])], UP, null, LIGHT);
          if (sp[0] > 0) stone.quad([P(ri, b0, sp[0]), P(ro, b0, sp[0]), P(ro, b1, sp[0]), P(ri, b1, sp[0])], DOWN, null, DARK);
        }
        stone.quad([P(ri, a0, sp[0]), P(ro, a0, sp[0]), P(ro, a0, sp[1]), P(ri, a0, sp[1])], neg(along(a0)), null, DARK);   // the riser
        stone.quad([P(ri, a1, sp[0]), P(ro, a1, sp[0]), P(ro, a1, sp[1]), P(ri, a1, sp[1])], along(a1), null, DARK);        // its back, seen from below
      }

      /* ---------- The column ---------- */
      /* The stair's real lights are on the tower's axis, inside the column (AXIS, at "Lamps"), so they can't light the
         column's own face. The lamps' light on it is worked out here instead, once for each of its vertices (rings 0.4 m
         apart): what a light at each lamp would give it (Three.js's own fall-off), the same every turn */
      var col = new THREE.CylinderGeometry(ST.r0, ST.r0, ST.height, 28, Math.round(ST.height / 0.4), true);
      col.translate(cx, ST.height / 2, cz);
      var glows = [], GLOW = { power: 5, range: 4.5, decay: 1.6 };
      for (var gs = 1; RISE * (gs + 1) < ST.height + 3; gs += 4) glows.push(P(ST.r1 - 1.4, B0 + (gs % N) * ST.sweep, RISE * (gs + 1) + 1.75 + 0.3));
      stone.take(col, pal.column, function (p, n) {
        var sum = 0;
        for (var gi = 0; gi < glows.length; gi++) {
          var dx = glows[gi][0] - p[0], dy = glows[gi][1] - p[1], dz = glows[gi][2] - p[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d >= GLOW.range) continue;
          var facing = (dx * n[0] + dy * n[1] + dz * n[2]) / d, cut = 1 - Math.pow(d / GLOW.range, 4);
          if (facing > 0) sum += GLOW.power * facing * cut * cut / Math.max(Math.pow(d, GLOW.decay), 0.01);
        }
        return [pal.lamp.r * sum, pal.lamp.g * sum, pal.lamp.b * sum];
      });

      /* ---------- The wall. Inside, its courses are 0.8 m (four to a turn) and its blocks go seven times
         round, so it is the same one turn up; the doors are cut out of it with their round tops ---------- */
      var wall = new Soup(), SU = 28 / (2 * Math.PI * ST.r1), SV = 4 / ST.turnRise;
      function archOver(x) { return DOOR.spring + Math.sqrt(Math.max(0, DOOR.w * DOOR.w / 4 - x * x)); }   // the door's top, x from its middle
      var edges = [-180], e;
      for (e = -175; e < -HALF - 2; e += 5) edges.push(e);
      for (e = 0; e <= 24; e++) edges.push(-HALF + 2 * HALF * e / 24);
      for (e = Math.ceil((HALF + 2) / 5) * 5; e < 180; e += 5) edges.push(e);
      edges.push(180);
      function wallQuad(d0, d1, y00, y01, y10, y11) {   // between bearings d0 and d1 from the doors' middle; from y00, y01 (at d0, d1) up to y10, y11
        var A = DOOR.facing + d0, B = DOOR.facing + d1, u0 = d0 * D2R * ST.r1 * SU, u1 = d1 * D2R * ST.r1 * SU;
        wall.quad([P(ST.r1, A, y00), P(ST.r1, B, y01), P(ST.r1, B, y11), P(ST.r1, A, y10)], [neg(out(A)), neg(out(B)), neg(out(B)), neg(out(A))],
          [[u0, y00 * SV], [u1, y01 * SV], [u1, y11 * SV], [u0, y10 * SV]]);
      }
      for (e = 0; e < edges.length - 1; e++) {
        var d0 = edges[e], d1 = edges[e + 1];
        if (Math.abs((d0 + d1) / 2) < HALF) {
          var h0 = archOver(ST.r1 * Math.sin(d0 * D2R)), h1 = archOver(ST.r1 * Math.sin(d1 * D2R));
          wallQuad(d0, d1, h0, h1, UPPER, UPPER);
          wallQuad(d0, d1, UPPER + h0, UPPER + h1, ST.height, ST.height);
        } else wallQuad(d0, d1, 0, 0, ST.height, ST.height);
      }
      wall.add(inside.wall, NO);
      // outside: the plain round wall, a band round its top and the rim, one mesh in the kit's wall that is always drawn
      // (userData.always: engine/sight.js). It shows through the hole in the rotunda's dome, and through hairline gaps in
      // other rooms' walls, by a pixel
      var RO = ST.r1 + ST.wallT;
      var shell = new Soup(), NECK_A = Math.asin(NECK.hw / RO) / D2R - 1;   // left out where the neck joins it, or it would close the passages
      for (e = 0; e < 72; e++) {
        var s0 = -180 + e * 5, s1 = s0 + 5, low = Math.abs(s0 + 2.5) < NECK_A ? NECK.top : 0, A0 = DOOR.facing + s0, A1 = DOOR.facing + s1;
        shell.quad([P(RO, A0, low), P(RO, A1, low), P(RO, A1, ST.height), P(RO, A0, ST.height)], [out(A0), out(A1), out(A1), out(A0)],
          [[s0 * D2R * RO, low], [s1 * D2R * RO, low], [s1 * D2R * RO, ST.height], [s0 * D2R * RO, ST.height]]);
      }
      var band = new THREE.CylinderGeometry(RO + 0.18, RO + 0.18, 0.7, 48, 1, true);
      band.translate(cx, ST.height - 0.35, cz);
      shell.take(band);
      [[ST.height, ST.r1, RO + 0.18, 1], [ST.height - 0.7, RO, RO + 0.18, -1]].forEach(function (r) {
        var ring = new THREE.RingGeometry(r[1], r[2], 48);
        ring.rotateX(-r[3] * Math.PI / 2); ring.translate(cx, r[0], cz);
        shell.take(ring);
      });
      var cap = new THREE.CircleGeometry(ST.r0, 28);
      cap.rotateX(-Math.PI / 2); cap.translate(cx, ST.height, cz);
      shell.take(cap);
      var outside = shell.mesh(mat.wall);
      outside.receiveShadow = true; outside.userData.always = true;

      /* ---------- The floor inside, and the two passages through the neck (frame-local: x = v, z = −u) ---------- */
      var disc = new THREE.CircleGeometry(ST.r1 + 0.05, 48);
      disc.rotateX(-Math.PI / 2); disc.translate(0, 0, -TU);
      k.add(k.metreUVs(disc), inside.floor, NO);
      function L(u, v, y) { return [v, y, -u]; }
      function inner(v) { return TU - Math.sqrt(ST.r1 * ST.r1 - v * v); }   // where the passage meets the tower's inside face
      var hw = DOOR.w / 2, lining = new Soup(), floors = new Soup();
      [[0, MOUTH], [UPPER, MOUTH - 1.2]].forEach(function (pass) {   // [its floor, where its floor starts: the upper one's covers the drum's sill too]
        var base = pass[0], j;
        [-1, 1].forEach(function (sg) {   // the last of each side wall, inside the tower's wall
          var v = sg * hw;
          lining.quad([L(NECK.end, v, base), L(inner(v), v, base), L(inner(v), v, base + DOOR.spring), L(NECK.end, v, base + DOOR.spring)], [-sg, 0, 0],
            [[NECK.end, base], [inner(v), base], [inner(v), base + DOOR.spring], [NECK.end, base + DOOR.spring]]);
        });
        for (j = 0; j < 16; j++) {   // the vault
          var t0 = j / 16 * Math.PI, t1 = (j + 1) / 16 * Math.PI, v0 = hw * Math.cos(t0), v1 = hw * Math.cos(t1);
          var y0 = base + DOOR.spring + hw * Math.sin(t0), y1 = base + DOOR.spring + hw * Math.sin(t1);
          var n0 = [-Math.cos(t0), -Math.sin(t0), 0], n1 = [-Math.cos(t1), -Math.sin(t1), 0];
          lining.quad([L(MOUTH, v0, y0), L(inner(v0), v0, y0), L(inner(v1), v1, y1), L(MOUTH, v1, y1)], [n0, n0, n1, n1],
            [[MOUTH, hw * t0], [inner(v0), hw * t0], [inner(v1), hw * t1], [MOUTH, hw * t1]]);
        }
        for (j = 0; j < 8; j++) {   // the floor, to the tower's inside face (the upper one 3 mm proud of the step it meets)
          var f0 = -hw + DOOR.w * j / 8, f1 = -hw + DOOR.w * (j + 1) / 8, fy = base + (base ? 0.003 : 0);
          floors.quad([L(pass[1], f0, fy), L(inner(f0), f0, fy), L(inner(f1), f1, fy), L(pass[1], f1, fy)], UP,
            [[f0, -pass[1]], [f0, -inner(f0)], [f1, -inner(f1)], [f1, -pass[1]]]);
        }
        // the camera stays out of the arch's corners (the doors' collision is square)
        [-1, 1].forEach(function (sg) {
          k.wbox(MOUTH - 1.2, NECK.end + 0.4, sg * 0.95, sg * hw, base + 1.95, base + DOOR_TOP, null);
          k.wbox(MOUTH - 1.2, NECK.end + 0.4, sg * 0.6, sg * 0.95, base + 2.35, base + DOOR_TOP, null);
        });
      });
      lining.add(inside.wall, NO, true);
      floors.add(inside.floor, NO, true);
      // the neck: a wall either side of the passages (their inner faces are the passages' walls), the stone between
      // the two (the upper one's floor) and over the upper one
      [-1, 1].forEach(function (sg) { k.wbox(MOUTH, NECK.end, sg * hw, sg * NECK.hw, 0, NECK.top, inside.wall, NO); });
      k.wbox(MOUTH, NECK.end, -hw, hw, DOOR_TOP, UPPER - 0.3, null);
      k.wbox(MOUTH, NECK.end + 0.4, -hw, hw, UPPER - 0.3, UPPER, null);
      k.wbox(MOUTH, NECK.end, -hw, hw, UPPER + DOOR_TOP, NECK.top, inside.wall, NO);

      /* ---------- Lamps: four a turn, on the wall north, east, south and west of the column (45° from the doors),
         the same every turn: brackets, flames and glows. The real lights (AXIS) are one a turn, and go on in the
         same places for most of a turn above the tower's top, so both ends of the loop are lit alike ---------- */
      /* The real lights aren't at the lamps. A lamp's light isn't stopped by stone, so one light a turn on the tower's own
         axis, inside the column, reaches the wall and the steps all the way round, the same every turn. It is let go a
         little under two turns away (far): at most four are ever in reach, so each simply fades up as you climb toward it
         and down behind you, the same at both ends of the loop's jump. (With four a turn at the lamps, more than four would
         always be in reach, and they'd trade lights all the way up) */
      var AXIS = { up: 0.6, power: 14, range: 5.7, far: 6.4 };
      var halo = new Soup();
      function lampAt(a, y, lightOnly) {
        var o = out(a), t = along(a), rw = ST.r1;
        function at(dr, dt, dy) { return [cx + o[0] * (rw - dr) + t[0] * dt, y + dy, cz + o[2] * (rw - dr) + t[2] * dt]; }
        if (lightOnly) return;
        // a bracket out from the wall and a strut under it
        [[0.3, -0.32, -0.24], [0.05, -0.52, -0.24]].forEach(function (b, bi) {
          var d0 = 0, d1 = b[0];
          [[-1, 0], [1, 0]].forEach(function (sd) {   // its two sides
            stone.quad([at(d0, sd[0] * 0.05, b[1]), at(d1, sd[0] * 0.05, b[1]), at(d1, sd[0] * 0.05, b[2]), at(d0, sd[0] * 0.05, b[2])], [t[0] * sd[0], 0, t[2] * sd[0]], null, DARK);
          });
          stone.quad([at(d1, -0.05, b[1]), at(d1, 0.05, b[1]), at(d1, 0.05, b[2]), at(d1, -0.05, b[2])], neg(o), null, DARK);
          if (!bi) {
            stone.quad([at(d0, -0.05, b[1]), at(d1, -0.05, b[1]), at(d1, 0.05, b[1]), at(d0, 0.05, b[1])], DOWN, null, DARK);
            stone.quad([at(d0, -0.05, b[2]), at(d1, -0.05, b[2]), at(d1, 0.05, b[2]), at(d0, 0.05, b[2])], UP, null, DARK);
          }
        });
        var c = at(0.3, 0, 0);
        var bowl = new THREE.CylinderGeometry(0.15, 0.07, 0.1, 10); bowl.translate(c[0], y - 0.19, c[2]);
        stone.take(bowl, DARK);
        var fl = new THREE.SphereGeometry(0.05, 8, 6); fl.scale(1, 1.9, 1); fl.translate(c[0], y - 0.06, c[2]);
        k.addWorld(fl, mat.flame);
        // its glow on the wall, bent to the wall's curve
        for (var hq = 0; hq < 6; hq++) {
          var g0 = -0.75 + 0.25 * hq, g1 = g0 + 0.25, A = a + g0 / rw / D2R, B = a + g1 / rw / D2R;
          halo.quad([P(rw - 0.03, A, y - 0.7), P(rw - 0.03, B, y - 0.7), P(rw - 0.03, B, y + 0.8), P(rw - 0.03, A, y + 0.8)], neg(o),
            [[hq / 6, 0], [(hq + 1) / 6, 0], [(hq + 1) / 6, 1], [hq / 6, 1]]);
        }
      }
      for (st = 1; RISE * (st + 1) < ST.height + 3; st += 4) {
        var ly = RISE * (st + 1) + 1.75;
        lampAt(B0 + (st % N) * ST.sweep, ly, ly > ST.height - 1.5);
        // the real light: one a turn, on the tower's axis (AXIS, above)
        if (st % N === 1) ctx.lamp({ at: [cx, ly + AXIS.up, cz], power: AXIS.power, range: AXIS.range, far: AXIS.far });
      }
      halo.add(mat.glow);
      stone.mesh(inside.stone);
    }
  });
})();
