/* Room: the rotunda (the hub). Registers with APPSYCH_MUSEUM (format: registry.js).
   The four arches sit on the compass axes: the drum of 16 panels (arches, diagonal doors and niches), 16 columns with three
   broken off, the coffered dome with its oculus and the fallen-in hole on the north-east side, the ruins in two heaps
   either side of the sunlit path to the garden door, grass, vines, dust in the beam, the light shafts and (at Low quality)
   the sun pools.
   The hole decides where the sun shines from: build() aims the sun through it (ctx.aimSun).
   Each arch and door leads to a room; until that room is registered its opening is closed by
   a slab, so a new section only has to register itself. The north-east panel has two doors, one over the other: the spiral
   stair's on the ground and the balcony's 6.4 m up (OPENINGS, upper), which the stair comes back to. The ground outside has
   holes where a room reaches below it (ROOM below).
   The moon circle at the centre is named here (moon) and built by script.js; the broken square
   south-east of the start is its own exhibit (exhibits/broken-square.js), and so are the lamps
   over the hall side of the Motion arch (exhibits/chasing-lights.js, which takes R, ARCH_W and
   ARCH_SPRING from here: keep them in step).
   Day and night: the dial stands on the floor to the west-north-west, between the ways to two doors (DIAL; dial names its
   place for the engine, which builds it and raises it out of the floor once night is unlocked: dial.js, engine/time.js; this
   file lays the ring of stone round it). The shafts, the dust and Low's pools turn pale blue with the night (ctx.time, at the end of
   build()). lit() says whether the sun's or the moon's light reaches a point through the hole or the oculus, for the glow
   of the Traveler's cape: it asks about the dome's panels exactly as the mesh is cut (isBroken() at a panel's middle), so
   its answer ends where the lit patch does; the columns' shadows are left to the shadow map (engine/time.js).
   Over four of the ways out hangs a sign of what lies through them (SIGNS, in build(); sizes: VINES, GLASS, DOVES, SPIRAL): flowering
   vines round the Gestalt Garden's door, a fan of colored glass in the top of the Light and Color arch with its colors on the
   floor in front of it, a row of stone doves over the Attention gallery's door (one faces the other way) and a spiral over the
   stair's. They have no collision shapes: only the vines come lower than the top of an opening, and those keep flat to the wall and
   clear of the way through. All but the glass are part of meshes the rotunda has anyway (its stone, and the leaves of the vines on the
   broken edge, colored one by one); the glass and the colors on the floor are one mesh more, unlit, dimmed at night by ctx.time.
   The north-north-west niche is painted (exhibits/painted-hallway.js, which takes R, DRUM_T and NICHE from here: keep them in step).
   Six more hold the paintings (exhibits/paintings.js); the south-south-west one stays bare, behind the ruins. The ruins leave clear what an exhibit asks for (EXHIBIT keep).
   Pitfalls: the signs' random numbers are their own (garlandLeaves()). seal() draws 20 random numbers, so an opening whose room exists draws 20 too (or each
   new room would move the ruins: broken columns, the dome's edge, rubble, grass). The ground is a
   220 m shape with a hole for each room's below polygons, drawn in (x, −z) because the shape is
   laid flat by a −90° turn; holes mustn't overlap (the triangulation breaks). The light shafts
   are additive: their shader outputs vec4(color, alpha), not color times alpha (that squares the
   alpha and the beams vanish). The dome's far side has a second skin that only matters to the
   shadow map (at "The sun, through the hole"): without it the oculus leaks a streak of sun outside. */
(function () {
  'use strict';
  var R = 15;              // rotunda radius to the inside of the drum
  var DRUM_T = 1.2;        // drum wall thickness
  var WALL_H = 13;         // drum height
  var DOME_H = 12;         // dome rise above the drum
  var COL_R = 13.7;        // columns stand this far from the centre
  var BROKEN = { 213.75: 0.3, 236.25: 0.7, 258.75: 0.45 };   // columns broken off (bearing: part left standing)
  var HOLE = { b: 52.76, el: 0.62, size: 0.42 };              // where the dome has fallen in (bearing°, elevation and size in radians)
  var SUN_TARGET = [-4.5, 0, 3.5];                            // where the sun lands, on the path to the garden door
  var HEAPS = [[-10.4, 3.6, 2.4], [-3.6, 10.4, 2.4]];         // ruins: [x, z, radius], either side of that path (and clear of the
                                                              // west and south arches' approaches)
  var D2R = Math.PI / 180;
  // the day and night dial, on the floor: its bearing, how far out it stands, and its ring ([bearing, how far out], a little to one side, so she doesn't hide the disc)
  var DIAL = { bearing: 292.5, out: 6.9, ring: [300, 5.4], shape: null };
  /* The signs over four of the ways out (build(), SIGNS), each on the bearing of its opening; metres, on the drum's inner face.
     VINES: over the garden's door, leaves a metre of stem and how large they are; GLASS: the fan in the top of the west arch (the arch's
     own half circle), its panes, and its colors on the floor (from u0 to u1 m from the middle, as wide as the fan times wide), and how
     strong both are by day and at night; DOVES: their ledge's foot, its half width, how many and which one faces the other way (from
     the left); SPIRAL: its middle's height, its size and its turns */
  var VINES = { bearing: 225, leaves: 30, size: [0.62, 1.12] };
  var GLASS = { bearing: 270, r: 2.4, panes: 7, hub: 0.62, bar: 0.05, u: 15.4, u0: 14.5, u1: 11.1, wide: 0.72, day: [1, 0.92], night: [0.5, 0.36] };
  var DOVES = { bearing: 315, y: 4.14, half: 1.98, n: 5, back: 3, size: 0.95 };
  var SPIRAL = { bearing: 45, y: 4.28, r: 0.93, turns: 2.6 };
  function onBearing(b, r, y) { return [+(Math.sin(b * D2R) * r).toFixed(3), y, +(-Math.cos(b * D2R) * r).toFixed(3)]; }

  /* The dome's surface and where it has fallen in (shared by build() and lit()): the dome is NA × NE panels, each
     whole or missing, and a panel is missing if isBroken() says so at its middle */
  var NA = 128, NE = 40, EL_TOP = Math.asin(1 - 1.6 / DOME_H), DOME_R = R + 0.2;   // stop short of the top: the oculus
  var holeAz = HOLE.b * D2R;
  function isBroken(az, el) {
    var a = az - Math.PI / 2;   // the angle the hole's ragged outline is worked out from
    var dAz = Math.atan2(Math.sin(az - holeAz), Math.cos(az - holeAz)) * Math.cos(el);
    var d = Math.hypot(dAz, (el - HOLE.el) * 1.1);
    var edge = HOLE.size * (1 + 0.28 * Math.sin(a * 7 + 1.3) + 0.18 * Math.sin(el * 13 + 0.4) + 0.12 * Math.sin(a * 23));
    return d < edge;
  }
  // whether light from dir (a unit vector toward the sun or the moon) reaches the point p in the rotunda: the ray from
  // p leaves through the hole or the oculus, not through the drum's wall or a panel of the dome (ROOM lit)
  function lit(p, dir) {
    if (dir.y <= 0 || p.y >= WALL_H) return false;
    var t13 = (WALL_H - p.y) / dir.y;   // at the top of the drum it must still be inside it
    if (Math.hypot(p.x + dir.x * t13, p.z + dir.z * t13) > R) return false;
    // where it leaves the dome: an ellipsoid DOME_R wide and DOME_H high standing on the drum (y is scaled to make it a sphere)
    var s = DOME_R / DOME_H, oy = (p.y - WALL_H) * s, dy = dir.y * s;
    var a = dir.x * dir.x + dy * dy + dir.z * dir.z, b = 2 * (p.x * dir.x + oy * dy + p.z * dir.z), c = p.x * p.x + oy * oy + p.z * p.z - DOME_R * DOME_R;
    var disc = b * b - 4 * a * c;
    if (disc < 0) return false;
    var t = (-b + Math.sqrt(disc)) / (2 * a), y = p.y + dir.y * t;
    if (t <= 0 || y < WALL_H) return false;
    var el = Math.asin(Math.min(1, (y - WALL_H) / DOME_H));
    if (el >= EL_TOP) return true;   // the oculus
    var az = Math.atan2(p.x + dir.x * t, -(p.z + dir.z * t));
    if (az < 0) az += Math.PI * 2;
    return isBroken((Math.floor(az / (Math.PI * 2) * NA) + 0.5) / NA * Math.PI * 2, (Math.floor(el / EL_TOP * NE) + 0.5) / NE * EL_TOP);
  }

  // The 16 drum panels, by bearing: arches on the compass axes, doors on the diagonals, niches between.
  // to: the room the opening leads to (sealed until it's registered; null: always sealed)
  var OPENINGS = {
    0:   { kind: 'arch', to: 'depth' },
    90:  { kind: 'arch', to: 'twisting-hall' },
    180: { kind: 'arch', to: 'motion' },
    270: { kind: 'arch', to: 'light-and-color' },
    // the stair's door, and over it the balcony's (cut once both rooms are registered): each 2.6 m high, under the
    // stair's own steps (rooms/spiral-stair.js, DOOR; rooms/balcony.js, DECK: keep the three in step).
    // shade: the stair casts no shadow (its file says why), so an unseen block behind these doors, the size of the
    // stair's neck ([half its width, its height, its depth]) and no taller than the drum, keeps the sun out of them
    45:  { kind: 'door', w: 2.4, spring: 1.4, to: 'spiral-stair', upper: { y: 6.4, to: 'balcony' }, shade: [1.9, 9.5, 1.8] },
    135: { kind: 'door', w: 3, spring: 2.5, to: 'auditory' },
    225: { kind: 'door', w: 3, spring: 2.5, to: 'gestalt-garden' },
    315: { kind: 'door', w: 3, spring: 2.5, to: 'attention' }
  };
  var ARCH_W = 4.8, ARCH_SPRING = 5.6;          // top of the arch at 8 m, the height of a wing's vault
  var NICHE = { w: 2.4, spring: 6.5, base: 1.2 };

  function circle(r, n) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2;
      pts.push([+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2)]);
    }
    return pts;
  }

  APPSYCH_MUSEUM.room({
    id: 'hub',
    name: 'Rotunda',
    fox: { here: 'Every way out of here leads to a different kind of illusion.', to: 'in the rotunda' },
    air: 0.45,
    sub: 'start',
    order: 0,
    kind: 'hub',
    outline: [circle(R, 48)],
    portals: [],   // every room off the rotunda names its own arch or door (engine/sight.js)
    warps: [{ id: 'rotunda', name: 'Rotunda', at: [1.2, 0, 0], facing: 0, stone: [2.3, 0, 0.9] }],
    start: 'rotunda',
    moon: [0, 0],   // the moon circle, set in the floor at the centre (moon.js; script.js builds it)
    // the day and night dial, facing the middle of the hall, and where you stand to turn it
    dial: { at: onBearing(DIAL.bearing, DIAL.out, 0), facing: (DIAL.bearing + 180) % 360, ring: onBearing(DIAL.ring[0], DIAL.ring[1], 0), shape: function () { return DIAL.shape; } },
    lit: lit,

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, mat = k.mat, rnd = ctx.rng;
      var C = APPSYCH_MUSEUM.collision, V3 = THREE.Vector3;
      function rr(a, b) { return a + (b - a) * rnd(); }
      var o3 = new THREE.Object3D();

      /* ---------- Ground outside, and the floor ---------- */
      // the ground has holes where a room reaches below it (ROOM below: the twisting hall, the
      // upside-down wing), or it would show inside them. The shape is drawn in (x, −z)
      var gShape = new THREE.Shape();
      for (var gi = 0; gi < 64; gi++) { var ga = gi / 64 * Math.PI * 2; if (gi) gShape.lineTo(Math.cos(ga) * 220, Math.sin(ga) * 220); else gShape.moveTo(220, 0); }
      APPSYCH_MUSEUM.rooms().forEach(function (r) {
        if (r.kind === 'hub' || !r.below || !ctx.hasRoom(r.id)) return;
        r.below.forEach(function (poly) {
          var h = new THREE.Path();
          poly.forEach(function (q, j) { if (j) h.lineTo(q[0], -q[1]); else h.moveTo(q[0], -q[1]); });
          gShape.holes.push(h);
        });
      });
      var ground = new THREE.Mesh(new THREE.ShapeGeometry(gShape), new THREE.MeshLambertMaterial({ color: pal.grassDeep.clone().lerp(pal.haze, 0.35) }));
      ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; ground.receiveShadow = true;
      ground.userData.always = true;   // drawn even while the rotunda is out of sight: it shows through hairline gaps at the foot of other rooms' walls (engine/sight.js)
      k.object(ground);
      var floor = new THREE.CircleGeometry(R + DRUM_T + 0.05, 96);
      floor.rotateX(-Math.PI / 2);
      k.metreUVs(floor);
      k.add(floor, mat.floor, { shadow: false });
      k.collide(new C.Box(new V3(0, -0.15, 0), new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1), new V3(R + DRUM_T, 0.15, R + DRUM_T)));
      // the floor under each arch and door (the disc's edge is curved), with the same world-space
      // UVs as the disc, so where they overlap they draw the same slabs
      Object.keys(OPENINGS).forEach(function (bb) {
        var w = OPENINGS[bb].kind === 'arch' ? ARCH_W : OPENINGS[bb].w;
        var p = new THREE.PlaneGeometry(w + 0.2, 1.8);
        p.rotateX(-Math.PI / 2); p.translate(0, 0, -(R + DRUM_T - 0.9)); p.rotateY(-bb * D2R);
        k.metreUVs(p);
        k.addWorld(p, mat.floor, { shadow: false });
      });

      /* ---------- The drum: 16 flat panels, each with its opening ---------- */
      var HW = 3.25;   // half a panel's width: a little wider than the 16-gon's, so the joints close
      for (var i = 0; i < 16; i++) {
        var bearing = i * 22.5, op = OPENINGS[bearing], f = k.frame(bearing);
        var outline = [[-HW, -0.05], [HW, -0.05], [HW, WALL_H], [-HW, WALL_H]];
        var w, spring, base = -0.02;
        if (op && op.kind === 'arch') { w = ARCH_W; spring = ARCH_SPRING; }
        else if (op) { w = op.w; spring = op.spring; }
        else { w = NICHE.w; spring = NICHE.spring; base = NICHE.base; }
        // a second door over the first (the balcony's, over the stair's), once both rooms are there
        var up = op && op.upper && ctx.hasRoom(op.to) && ctx.hasRoom(op.upper.to) ? op.upper : null;
        var holes = [k.archOutline(w, spring, w / 2, 0, base)];
        if (up) holes.push(k.archOutline(w, up.y + spring, w / 2, 0, up.y));
        f.panel({ across: 'v', at: R, depth: DRUM_T, outline: outline, holes: holes });
        // collision: the wall either side of the opening and above it (a niche is solid)
        if (op) {
          f.wbox(R, R + DRUM_T, -HW, -w / 2, 0, WALL_H, null);
          f.wbox(R, R + DRUM_T, w / 2, HW, 0, WALL_H, null);
          if (up) {   // the wall between the two doors is the upper one's floor
            f.wbox(R, R + DRUM_T, -w / 2, w / 2, spring + w / 2, up.y, null);
            f.wbox(R, R + DRUM_T, -w / 2, w / 2, up.y + spring + w / 2, WALL_H, null);
          } else f.wbox(R, R + DRUM_T, -w / 2, w / 2, spring + w / 2, WALL_H, null);
          if (op.shade && ctx.hasRoom(op.to)) {
            var plug = new THREE.BoxGeometry(2 * op.shade[0], op.shade[1], op.shade[2]);
            plug.translate(0, op.shade[1] / 2, -(R + DRUM_T + op.shade[2] / 2));
            f.shade(plug);   // only casts (kit.js): part of the hub's own shadow mesh, so no draw call more
          }
          if (!op.to || !ctx.hasRoom(op.to)) seal(f, w, spring);
          else for (var sk = 0; sk < 20; sk++) rnd();   // what seal() would draw, so the ruins don't move when a room opens
        } else {
          f.wbox(R, R + DRUM_T, -HW, HW, 0, WALL_H, null);
          // the niche's back: thick, so the sun's shadow map doesn't leak round a thin slab's edge
          f.wbox(R + DRUM_T - 0.1, R + DRUM_T + 0.5, -w / 2 - 0.6, w / 2 + 0.6, base - 0.4, spring + w / 2 + 0.5, mat.stone, { collide: false });
        }
      }
      // the dial's place on the floor: a ring of dark stone round where it comes up, and what stops her there once it is up
      // (the engine turns that on: engine/time.js). No random numbers here
      (function () {
        var c = onBearing(DIAL.bearing, DIAL.out, 0), rim = APPSYCH_MUSEUM.dial ? APPSYCH_MUSEUM.dial.DIAL.BASE : 0.8;
        var g = new THREE.RingGeometry(rim + 0.02, rim + 0.14, 56); g.rotateX(-Math.PI / 2); g.translate(c[0], 0.012, c[2]);
        k.addWorld(g, mat.stoneDark, { shadow: false });
        DIAL.shape = new C.Cyl(c[0], c[2], rim + 0.02, 0, 1.4); DIAL.shape.off = true; k.collide(DIAL.shape);
      })();
      function seal(f, w, spring) {
        // a slab set into the opening, a little back from the hall, and some fallen stone at its foot
        // (20 draws from rnd: an open arch skips as many, above)
        f.panel({ across: 'v', at: R + 0.75, depth: 0.3, outline: k.archOutline(w + 0.04, spring), mat: mat.stoneDark });
        f.wbox(R + 0.6, R + DRUM_T, -w / 2, w / 2, 0, spring + w / 2, null);
        for (var j = 0; j < 4; j++) {
          var s = rr(0.2, 0.45);
          f.box(rr(-w / 2 + 0.3, w / 2 - 0.3), s * 0.3, -(R + rr(0.05, 0.55)), s, s * 0.6, s * rr(0.7, 1.2), mat.stoneDark, { ry: rr(0, 3), collide: false });
        }
      }
      // cornice on top of the drum, and a ledge just below it
      var cornice = new THREE.CylinderGeometry(R + 0.2, R + 0.2, 0.9, 96, 1, true);
      cornice.translate(0, WALL_H - 0.45, 0);
      var inside = cornice.clone(), cn = inside.attributes.normal;   // its two faces, so that it can be part of the dark stone's mesh
      inside.setIndex(Array.prototype.slice.call(inside.index.array).reverse());
      for (var ci = 0; ci < cn.count; ci++) cn.setXYZ(ci, -cn.getX(ci), -cn.getY(ci), -cn.getZ(ci));
      k.add(cornice, mat.stoneDark); k.add(inside, mat.stoneDark, { shadow: false });
      var ledge = new THREE.TorusGeometry(R - 0.1, 0.35, 8, 96);
      ledge.rotateX(Math.PI / 2); ledge.translate(0, WALL_H - 1.1, 0);
      k.add(ledge, mat.stone);

      /* ---------- Columns: base, shaft, capital; three broken off (mat.column, darker than the walls) ---------- */
      var colH = WALL_H - 1.7;
      for (i = 0; i < 16; i++) {
        var cb = 11.25 + i * 22.5, cx = Math.sin(cb * D2R) * COL_R, cz = -Math.cos(cb * D2R) * COL_R;
        var g = new THREE.CylinderGeometry(0.95, 1.0, 0.6, 24); g.translate(cx, 0.3, cz); k.add(g, mat.column);
        k.collide(new C.Cyl(cx, cz, 1.0, 0, 0.6));
        var part = BROKEN[cb];
        if (part) {
          var hh = colH * part;
          g = new THREE.CylinderGeometry(0.62, 0.7, hh, 24, 3);
          var pos = g.attributes.position;
          for (var q = 0; q < pos.count; q++) if (pos.getY(q) > hh / 2 - 0.01) pos.setY(q, pos.getY(q) + rr(-0.6, 0.15));
          g.computeVertexNormals();
          g.translate(cx, 0.6 + hh / 2, cz); k.add(g, mat.column);
          k.collide(new C.Cyl(cx, cz, 0.7, 0.6, 0.6 + hh));
        } else {
          g = new THREE.CylinderGeometry(0.62, 0.7, colH, 24); g.translate(cx, 0.6 + colH / 2, cz); k.add(g, mat.column);
          g = new THREE.CylinderGeometry(1.0, 0.7, 0.7, 24); g.translate(cx, 0.6 + colH + 0.35, cz); k.add(g, mat.column);
          k.collide(new C.Cyl(cx, cz, 0.7, 0.6, WALL_H));
        }
      }

      /* ---------- The dome: coffered, with an oculus and the fallen-in hole ---------- */
      function domePoint(az, el, out) {   // az: bearing in radians
        return out.set(Math.sin(az) * Math.cos(el) * DOME_R, WALL_H + Math.sin(el) * DOME_H, -Math.cos(az) * Math.cos(el) * DOME_R);
      }
      var dPos = [], dUv = [], dIdx = [], v3 = new V3(), edgeSpots = [], e;
      for (e = 0; e <= NE; e++) for (q = 0; q <= NA; q++) {
        domePoint(q / NA * Math.PI * 2, e / NE * EL_TOP, v3);
        dPos.push(v3.x, v3.y, v3.z); dUv.push(q / NA * 32, e / NE * 9);
      }
      for (e = 0; e < NE; e++) for (q = 0; q < NA; q++) {
        var azc = (q + 0.5) / NA * Math.PI * 2, elc = (e + 0.5) / NE * EL_TOP;
        var a0 = e * (NA + 1) + q, b0 = a0 + 1, c0 = a0 + NA + 1, d0 = c0 + 1;
        if (isBroken(azc, elc)) continue;
        dIdx.push(a0, c0, b0, b0, c0, d0);
        var dA = 1.5 * Math.PI * 2 / NA, dE = 1.5 * EL_TOP / NE;
        if ((isBroken(azc + dA, elc) || isBroken(azc - dA, elc) || isBroken(azc, elc + dE) || isBroken(azc, elc - dE)) && rnd() < 0.55) edgeSpots.push([azc, elc]);
      }
      var domeGeo = new THREE.BufferGeometry();
      domeGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
      domeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2));
      domeGeo.setIndex(dIdx); domeGeo.computeVertexNormals();
      k.add(domeGeo, mat.coffer);
      // loose blocks along the broken edge show how thick the dome really is
      var blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat.stone, edgeSpots.length);
      edgeSpots.forEach(function (sp, n) {
        domePoint(sp[0], sp[1], o3.position);
        var out = o3.position.clone().setY(o3.position.y - WALL_H).normalize();
        o3.position.addScaledVector(out, 0.5);
        o3.rotation.set(0, 0, 0);
        o3.lookAt(0, WALL_H, 0); o3.rotateZ(rr(-0.5, 0.5)); o3.rotateX(rr(-0.4, 0.4));
        o3.scale.set(rr(0.6, 1.3), rr(0.5, 1.1), rr(1.0, 1.6));
        o3.updateMatrix(); blocks.setMatrixAt(n, o3.matrix);
      });
      blocks.castShadow = blocks.receiveShadow = true;
      k.object(blocks);
      // the oculus ring
      var ocR = Math.cos(EL_TOP) * (R + 0.2), ocY = WALL_H + Math.sin(EL_TOP) * DOME_H;
      g = new THREE.TorusGeometry(ocR, 0.4, 8, 48); g.rotateX(Math.PI / 2); g.translate(0, ocY, 0);
      k.add(g, mat.stone);

      /* ---------- The sun, through the hole ---------- */
      var holeCentre = domePoint(holeAz, HOLE.el, new V3());
      var target = new V3().fromArray(SUN_TARGET);
      var sunDir = holeCentre.clone().sub(target).normalize();
      ctx.aimSun(sunDir, target);
      // The dome casts shadows from its sunny face only (kit.mat.coffer), so the side away from the
      // sun casts none, and sunlight that comes in through the oculus would carry on out over the
      // drum and land as a thin bright arc about 28 m out (across the Gestalt Garden). A second
      // skin 0.4 m outside that side, wound to face inward, casts the missing shadow. It's part
      // of the dome's own mesh (no extra draw call) and from outside looks like the rest of it.
      var awayAz = Math.atan2(-sunDir.x, sunDir.z), S_NA = 56, S_SPAN = 200 * D2R;   // the bearing the light travels toward
      var sPos = [], sUv = [], sIdx = [];
      for (e = 0; e <= NE; e++) for (q = 0; q <= S_NA; q++) {
        var sAz = awayAz + (q / S_NA - 0.5) * S_SPAN, sEl = e / NE * EL_TOP;
        sPos.push(Math.sin(sAz) * Math.cos(sEl) * (R + 0.6), WALL_H + Math.sin(sEl) * (DOME_H + 0.4), -Math.cos(sAz) * Math.cos(sEl) * (R + 0.6));
        sUv.push(sAz / (Math.PI * 2) * 32, e / NE * 9);
      }
      for (e = 0; e < NE; e++) for (q = 0; q < S_NA; q++) {
        var sa = e * (S_NA + 1) + q, sb = sa + 1, sc = sa + S_NA + 1, sd = sc + 1;
        sIdx.push(sa, sb, sc, sb, sd, sc);
      }
      var skin = new THREE.BufferGeometry();
      skin.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      skin.setAttribute('uv', new THREE.Float32BufferAttribute(sUv, 2));
      skin.setIndex(sIdx); skin.computeVertexNormals();
      k.add(skin, mat.coffer);

      // light shafts: soft see-through beams, brighter where they face you, fading at both ends. The oculus's meets the drum's
      // wall before the floor, so nothing of a shaft is drawn from the middle of the wall's thickness (WALL_IN) outward
      var WALL_IN = R + 0.5;
      var shaftMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
        uniforms: { col: { value: pal.shaft.clone() }, strength: { value: 0.22 }, wall: { value: WALL_IN } },
        vertexShader: 'varying float vY; varying float vRim; varying vec2 vAt; void main(){ vY = uv.y; vAt = position.xz; vec4 mv = modelViewMatrix*vec4(position,1.0);' +
          ' vec3 n = normalize(normalMatrix*normal); vRim = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix*mv; }',
        // vec4(col, a), not col * a: with additive blending that would square the alpha and the beams vanish
        fragmentShader: 'uniform vec3 col; uniform float strength; uniform float wall; varying float vY; varying float vRim; varying vec2 vAt;' +
          'void main(){ if (length(vAt) > wall) discard; float ends = smoothstep(0.0,0.25,vY)*smoothstep(1.0,0.75,vY); float a = pow(vRim,1.6)*ends*strength; gl_FragColor = vec4(col, a); }'
      });
      shaftMat.name = 'light-shafts';
      // the three beams are one mesh (being additive, their order doesn't matter)
      var shafts = [];
      function shaft(from, to, r0, r1) {
        var len = from.distanceTo(to), g = new THREE.CylinderGeometry(r0, r1, len, 32, 1, true);
        g.applyMatrix4(new THREE.Matrix4().compose(from.clone().add(to).multiplyScalar(0.5),
          new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), from.clone().sub(to).normalize()), new V3(1, 1, 1)));
        shafts.push(g);
      }
      var shaftTop = holeCentre.clone().addScaledVector(sunDir, -1);
      shaft(shaftTop, target, 4.2, 3.6);
      shaft(shaftTop, target.clone().add(new V3(1.2, 0, -0.8)), 2.2, 1.8);
      var ocTop = new V3(0, ocY, 0), ocFloor = ocTop.clone().addScaledVector(sunDir, -ocTop.y / sunDir.y);
      shaft(ocTop, ocFloor, 1.9, 1.9);
      var shaftMesh = new THREE.Mesh(THREE.mergeGeometries(shafts, false), shaftMat);
      shaftMesh.renderOrder = 3;
      k.object(shaftMesh);

      // Low quality has no shadow map: the sun is replaced by glowing pools where it would land, one on the floor and the
      // oculus's on the drum's wall (a curved piece just inside it)
      var poolMat = new THREE.MeshBasicMaterial({ map: k.tex.glow, color: pal.sun, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      poolMat.name = 'sun-pools';
      var pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), poolMat);
      pool.rotation.x = -Math.PI / 2; pool.rotation.z = 37 * D2R;   // stretched along the sun's direction
      pool.position.copy(target).setY(0.03);
      var wallR = R - 0.03, wide = 4.2 / wallR;
      var wallPool = new THREE.Mesh(new THREE.CylinderGeometry(wallR, wallR, 5.6, 12, 1, true, Math.atan2(ocFloor.x, ocFloor.z) - wide / 2, wide), poolMat);
      wallPool.position.y = ocY * (1 - wallR / Math.hypot(ocFloor.x, ocFloor.z));   // as high as the beam is there
      [pool, wallPool].forEach(function (m) { m.renderOrder = 1; m.userData.quality = 'low'; k.object(m); });

      /* ---------- The ruins: two heaps either side of the sunlit path to the garden door ---------- */
      var rubbleGeo = new THREE.DodecahedronGeometry(1, 0), N_RUB = 34;
      var rubble = new THREE.InstancedMesh(rubbleGeo, mat.stone, N_RUB * HEAPS.length), ri = 0;
      // what an exhibit keeps clear (registry.js, EXHIBIT keep: the ring behind the western heap, and the way to it): a stone there is left out, its random numbers drawn all the same
      var clear = [];
      APPSYCH_MUSEUM.exhibits().forEach(function (x) { if (x.room === 'hub' && Array.isArray(x.keep)) clear = clear.concat(x.keep); });
      HEAPS.forEach(function (h) {
        for (var n = 0; n < N_RUB; n++) {
          var ang = rr(0, Math.PI * 2), dist = Math.pow(rnd(), 0.7) * h[2], sc = rr(0.15, 0.7);
          var sx = sc * rr(0.8, 1.5), sz = sc * rr(0.8, 1.4), yaw = rr(0, Math.PI * 2);
          var x = h[0] + Math.cos(ang) * dist, z = h[1] + Math.sin(ang) * dist;
          o3.position.set(x, sc * 0.45, z);
          o3.rotation.set(rr(-0.3, 0.3), yaw, rr(-0.3, 0.3)); o3.scale.set(sx, sc, sz);
          if (clear.some(function (c) { return Math.hypot(x - c[0], z - c[1]) < c[2] + sc; })) { o3.scale.setScalar(0); o3.updateMatrix(); rubble.setMatrixAt(ri++, o3.matrix); continue; }
          o3.updateMatrix(); rubble.setMatrixAt(ri++, o3.matrix);
          // stones you could trip on get a shape you can step onto (the character steps up 0.45 m)
          if (sc > 0.3) k.collide(new C.Box(new V3(x, sc * 0.6, z), new V3(Math.cos(yaw), 0, -Math.sin(yaw)), new V3(0, 1, 0), new V3(Math.sin(yaw), 0, Math.cos(yaw)), new V3(sx * 0.75, sc * 0.6, sz * 0.75)));
        }
      });
      rubble.castShadow = rubble.receiveShadow = true;
      k.object(rubble);
      // fallen column drums and big blocks (from the broken columns and the dome)
      var drum = function (x, z, yaw, len) {
        g = new THREE.CylinderGeometry(0.65, 0.65, len, 20);
        g.rotateZ(Math.PI / 2); g.rotateY(yaw); g.translate(x, 0.65, z);
        k.add(g, mat.column);
        k.box(x, 0.65, z, len, 1.3, 1.3, null, { ry: yaw });
      };
      drum(-9.2, 5.6, 0.4, 1.6); drum(-12.2, 3.4, 1.9, 1.6); drum(-5.0, 10.2, 2.6, 1.6); drum(-5.4, 12.6, 0.9, 2.2);
      k.box(-8.6, 0.6, 2.4, 2.6, 1.3, 1.6, mat.stone, { ry: 0.7 });
      k.box(-3.0, 0.55, 8.2, 2.2, 1.1, 1.4, mat.stone, { ry: 2.2 });

      /* ---------- Grass: around the ruins, in the sunlit patch and along the foot of the wall ---------- */
      var blade = new THREE.BufferGeometry();
      blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.04, 0, 0, 0.04, 0, 0, 0, 1, 0.02], 3));
      blade.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      blade.computeVertexNormals();
      var BLADES = 4200, count = 0;
      var grass = new THREE.InstancedMesh(blade, mat.grass, BLADES), gc = new THREE.Color();
      function grassAt(x, z, n, spread, hmax) {
        for (var j = 0; j < n && count < BLADES; j++) {
          var aa = rr(0, Math.PI * 2), dd = Math.pow(rnd(), 0.6) * spread;
          var gx = x + Math.cos(aa) * dd, gz = z + Math.sin(aa) * dd;
          if (Math.hypot(gx, gz) > R - 0.15) continue;
          o3.position.set(gx, 0, gz);
          o3.rotation.set(rr(-0.35, 0.35), rr(0, Math.PI * 2), rr(-0.35, 0.35));
          o3.scale.set(1, rr(0.25, hmax) * (1 - dd / spread * 0.6), 1);
          o3.updateMatrix(); grass.setMatrixAt(count, o3.matrix);
          grass.setColorAt(count, gc.copy(pal.grass).lerp(pal.grassDeep, rnd()));
          count++;
        }
      }
      grassAt(HEAPS[0][0], HEAPS[0][1], 1000, HEAPS[0][2] + 1.6, 0.9);
      grassAt(HEAPS[1][0], HEAPS[1][1], 1000, HEAPS[1][2] + 1.6, 0.9);
      grassAt(target.x, target.z, 320, 3.2, 0.4);
      for (i = 0; i < 26; i++) { var wa = rr(0, Math.PI * 2); grassAt(Math.sin(wa) * (R - 0.5), -Math.cos(wa) * (R - 0.5), 70, 1.4, 0.6); }
      grass.count = count;
      grass.receiveShadow = true;
      k.object(grass);

      /* ---------- Vines hanging from the broken edge ---------- */
      var leafGeo = new THREE.IcosahedronGeometry(0.22, 0), white = new THREE.Color(1, 1, 1), vineSpots = edgeSpots.filter(function (_, n) { return n % 5 === 0; }).slice(0, 14);
      var garland = garlandLeaves(leafGeo);   // the garden door's, in the same mesh: [matrix, color]
      var leaves = new THREE.InstancedMesh(leafGeo, mat.vine, vineSpots.length * 14 + garland.length), li = 0;
      vineSpots.forEach(function (sp) {
        var top = domePoint(sp[0], sp[1], new V3());
        var len = rr(3, 9), sway = new V3(rr(-1, 1), 0, rr(-1, 1));
        var curve = new THREE.CatmullRomCurve3([top, top.clone().add(new V3(0, -len * 0.4, 0)).addScaledVector(sway, 0.5), top.clone().add(new V3(0, -len, 0)).add(sway)]);
        k.add(new THREE.TubeGeometry(curve, 12, 0.05, 4, false), mat.vine, { shadow: false });
        for (var n = 0; n < 14; n++) {
          o3.position.copy(curve.getPoint(n / 13)).add(new V3(rr(-0.2, 0.2), 0, rr(-0.2, 0.2)));
          o3.rotation.set(rr(0, 3), rr(0, 3), 0);
          var ls = rr(0.6, 1.3); o3.scale.set(ls, ls * 0.5, ls);
          o3.updateMatrix(); leaves.setMatrixAt(li, o3.matrix); leaves.setColorAt(li++, white);
        }
      });
      garland.forEach(function (g) { leaves.setMatrixAt(li, g[0]); leaves.setColorAt(li++, g[1]); });
      leaves.name = 'vines'; leaves.userData.garland = vineSpots.length * 14;   // where the garden door's begin
      k.object(leaves);

      /* ---------- SIGNS: what lies through four of the ways out, told over each opening. They take their random numbers
         from a sequence of their own ---------- */
      // the carved signs are in the shade, where the light comes from above and is darker from below: turning a piece's normals up
      // (by > 0) makes it a lighter stone, down a darker one;
      // round: how much more its own rounding shows
      function toned(g, by, round) {
        var n = g.attributes.normal, v = new V3();
        for (var j = 0; j < n.count; j++) { v.set(n.getX(j), n.getY(j) * (round || 1) + by, n.getZ(j)).normalize(); n.setXYZ(j, v.x, v.y, v.z); }
        return g;
      }

      // Vines over the garden's door: stems up both sides that cross over the arch, one more climbing on up the wall.
      // The leaves and flowers join the instanced leaves above (returned as [matrix, color]); the leaves' shadows are cast by an unseen copy
      function garlandLeaves(leaf) {
        var f = k.frame(VINES.bearing), own = APPSYCH_MUSEUM.rng(APPSYCH_MUSEUM.seedFor('hub-vines')), out = [], cast = [];
        function or(a, b) { return a + (b - a) * own(); }
        var HALF = OPENINGS[VINES.bearing].w / 2, SPRING = OPENINGS[VINES.bearing].spring;
        function P(v, y, off) { return new V3(v, y, -(R - off)); }   // on the wall, off m out from it
        function over(deg, r) { return [Math.cos(deg * D2R) * r, SPRING + Math.sin(deg * D2R) * r]; }   // round the arch, from its right springing
        var tip = new THREE.Matrix4().makeRotationZ(Math.PI / 2 - Math.atan2((1 + Math.sqrt(5)) / 2, 1));   // a corner of the leaf's shape turned to point along its length
        var x = new V3(), y = new V3(), n = new V3(), m = new THREE.Matrix4(), one = mat.vine.color;
        // a leaf at p (frame-local), facing about face, its length about along down; w, l and t: its width, length and thickness; shade: it may cast a shadow (every other one does: they overlap)
        function put(p, face, down, w, l, t, col, shade) {
          n.copy(face).normalize(); y.copy(down).addScaledVector(n, -down.dot(n)).normalize().negate(); x.crossVectors(y, n);
          m.makeBasis(x, y, n).scale(new V3(w, l, t)).multiply(tip).setPosition(p);
          if (shade && out.length % 2) { var g = leaf.clone(); g.applyMatrix4(m); cast.push(g); }
          out.push([f.F.clone().multiply(m), new THREE.Color(col.r / one.r, col.g / one.g, col.b / one.b)]);
        }
        function green() { return pal.moss.clone().lerp(own() < 0.6 ? pal.grassDeep : pal.grass, own()).multiplyScalar(or(0.85, 1.08)); }
        // how far a point of the wall is from the opening's edge (less than 0: over the opening)
        function clear(v, h) { return h < SPRING ? Math.abs(v) - HALF : Math.hypot(v, h - SPRING) - HALF; }
        // one leaf over the point (v, h) of the wall: those farther out are lighter, as the ones under them are in their shade
        function leafOn(v, h, size) {
          var c = clear(v, h);
          if (c < (h < SPRING ? -0.06 : 0.04) || h < 0.1) return;   // the opening stays clear, and the camera's way through it
          var q = own(), side = or(-0.7, 0.7), col = pal.grassDeep.clone().lerp(pal.moss, Math.min(1, q * 1.6)).lerp(pal.grass, Math.max(0, q - 0.55) * 1.4).multiplyScalar(or(0.86, 1.04) + 0.16 * q);
          put(P(v, h, 0.05 + q * (h < 3.2 ? 0.08 : 0.17)), new V3(side * 0.6, or(-0.1, 0.7), 1), new V3(side + or(-0.5, 0.5), -1, 0.2), 0.64 * size, 1.08 * size, 0.2, col, true);
        }
        // pts: [v, height, how far the leaves stray there, how many there (1 the usual)] along a stem r thick
        function stem(pts, r) {
          var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return P(q[0], q[1], 0.05); }));
          f.add(new THREE.TubeGeometry(curve, pts.length * 6, r, 5, false), mat.stoneDark);   // woody, and part of a mesh that's in every view of the hall
          for (var i = 0; i < pts.length - 1; i++) {
            var a = pts[i], b = pts[i + 1], N = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * VINES.leaves * (a[3] + b[3]) / 2);
            for (var j = 0; j < N; j++) {
              var t = (j + own()) / N, p = curve.getPoint((i + t) / (pts.length - 1)), s = a[2] + (b[2] - a[2]) * t, g = own() * Math.PI * 2, d = Math.sqrt(own()) * s;
              leafOn(p.x + Math.cos(g) * d, p.y + Math.sin(g) * d, or(VINES.size[0], VINES.size[1]) * Math.min(1, 0.55 + s * 1.6) * (1 - 0.25 * d / (s + 0.01)));
            }
          }
        }
        function arcs(a0, a1, r0, r1, s0, s1) { var o = []; for (var j = 0; j <= 4; j++) o.push(over(a0 + (a1 - a0) * j / 4, r0 + (r1 - r0) * j / 4).concat(s0 + (s1 - s0) * j / 4, 1)); return o; }
        stem([[-1.98, -0.05, 0.3, 1], [-2.08, 0.9, 0.16, 0.8], [-1.78, 1.75, 0.24, 1], [-1.86, 2.4, 0.2, 0.9]].concat(arcs(160, 60, 1.8, 1.92, 0.26, 0.34), [[1.62, 4.75, 0.2, 0.6]]), 0.055);
        stem([[1.98, -0.05, 0.34, 1.1], [1.74, 0.85, 0.2, 0.9], [2.0, 1.7, 0.17, 0.8], [1.8, 2.4, 0.24, 1]].concat(arcs(16, 116, 1.78, 1.95, 0.34, 0.24), [[-1.45, 4.55, 0.24, 0.8], [-2.0, 4.8, 0.17, 0.7], [-2.45, 4.6, 0.13, 0.6], [-2.62, 4.0, 0.08, 0.5], [-2.6, 3.45, 0.03, 0.5]]), 0.05);
        // one climbs on up the wall
        stem([[1.4, 3.9, 0.36, 1], [1.7, 4.65, 0.3, 0.95], [1.38, 5.4, 0.25, 0.8], [1.62, 6.15, 0.19, 0.7], [1.36, 6.85, 0.12, 0.6], [1.5, 7.45, 0.04, 0.5]], 0.035);
        // thicker where they cross at the shoulders
        [[-1.3, 3.75, 0.46, 34], [1.42, 3.85, 0.5, 40], [0.3, 4.34, 0.36, 22], [-0.55, 4.42, 0.3, 14], [1.62, 4.7, 0.36, 16], [2.0, 0.25, 0.4, 14], [-2.05, 0.2, 0.36, 12]].forEach(function (q) {
          for (var j = 0; j < q[3]; j++) { var g = own() * Math.PI * 2, d = Math.sqrt(own()) * q[2]; leafOn(q[0] + Math.cos(g) * d, q[1] + Math.sin(g) * d * 0.8, or(0.85, 1.25)); }
        });
        // and round into the opening, flat on its stone
        for (var i = 0; i < 46; i++) {
          var a = or(8, 172), d = Math.pow(own(), 1.6) * 0.6, q = over(a, HALF - or(0.02, 0.07)), nv = new V3(-Math.cos(a * D2R), -Math.sin(a * D2R), 0.5);
          put(new V3(q[0], q[1], -(R + d)), nv, new V3(or(-0.4, 0.4), -0.6, -or(0.2, 1)), 0.5, or(0.6, 0.85), 0.22, green());
        }
        // flowers: five petals round a gold middle ([across, up, size, 1: white])
        [[-1.88, 1.45, 0.95, 0], [-1.8, 2.7, 1.1, 1], [-1.62, 3.5, 0.9, 0], [-1.02, 4.12, 1.25, 0], [0.2, 4.45, 1.25, 1], [0.72, 4.12, 0.85, 0], [1.42, 3.72, 1.3, 0], [1.92, 2.6, 0.95, 1], [1.88, 1.15, 0.9, 0],
          [1.5, 5.15, 1.0, 1], [1.58, 6.3, 0.8, 0], [-2.1, 4.72, 0.95, 1]].forEach(function (q) {
          var c = P(q[0], q[1], q[1] < 3.2 ? 0.19 : 0.27), turn = own() * 6.3, col = q[3] ? pal.gardenPetalMoon : pal.gardenPetalRose, face = new V3(or(-0.25, 0.25), or(0, 0.3), 1);
          for (var j = 0; j < 5; j++) {
            var b = turn + j * Math.PI * 0.4, dir = new V3(Math.cos(b), Math.sin(b), 0), at = c.clone().addScaledVector(dir, 0.115 * q[2]);
            put(at, face.clone().addScaledVector(dir, -0.35), dir, 0.44 * q[2], 0.56 * q[2], 0.2, col);
          }
          put(c.clone().add(new V3(0, 0, 0.035)), face, new V3(0, -1, 0), 0.24 * q[2], 0.24 * q[2], 0.24, pal.gardenPetalSun);
        });
        f.shade(THREE.mergeGeometries(cast, false));
        return out;
      }

      // The fan of colored glass in the west arch: stone tracery (part of the drum's dark stone), and one mesh for its panes and
      // the colors they throw on the floor, both worked out from where a point is on the fan (aAt; aFloor: 1 on the floor)
      var glass = (function () {
        var f = k.frame(GLASS.bearing), G = GLASS, step = Math.PI / G.panes, half = step / 2, NO = { shadow: false }, i, j;
        function arc(cx, cy, r, a0, a1, n, into) { for (var j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n; into.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return into; }
        var inner = G.hub + 0.16, hs = Math.sin(half), c = (G.r - 0.14 + G.bar) / (1 + hs), head = c * hs - G.bar;   // a pane's round head: its middle, how far out, and its radius
        var frame = new THREE.Shape();
        [[-G.r - 0.06, -0.1], [G.r + 0.06, -0.1], [G.r + 0.06, 0]].concat(arc(0, 0, G.r + 0.06, 0, Math.PI, 40, [])).forEach(function (q, j) { if (j) frame.lineTo(q[0], q[1]); else frame.moveTo(q[0], q[1]); });
        frame.closePath();
        function hole(pts) { var h = new THREE.Path(); pts.forEach(function (q, j) { if (j) h.lineTo(q[0], q[1]); else h.moveTo(q[0], q[1]); }); h.closePath(); frame.holes.push(h); }
        hole(arc(0, 0.06, G.hub - 0.04, 0, Math.PI, 20, []));
        for (i = 0; i < G.panes; i++) {
          var m = half + i * step, e = Math.asin(G.bar / inner), pts = arc(0, 0, inner, m + half - e, m - half + e, 5, []);
          hole(arc(Math.cos(m) * c, Math.sin(m) * c, head, m - Math.PI / 2 - half, m + Math.PI / 2 + half, 18, pts));
          if (i) hole(arc(Math.cos(i * step) * (G.r - 0.22), Math.sin(i * step) * (G.r - 0.22), 0.1, 0, Math.PI * 2, 12, []).slice(1));
        }
        var tracery = new THREE.ExtrudeGeometry(frame, { depth: 0.14, bevelThickness: 0.03, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 1, curveSegments: 1 });
        tracery.translate(0, ARCH_SPRING, -(G.u + 0.07)); f.add(tracery, mat.stoneDark, NO);
        // the panes: a half disc in the middle of the tracery; the floor's: the same half disc laid flat, its foot toward the arch
        var pos = [], at = [], floor = [];
        function P(a, r, lay) { var x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(lay ? x * G.wide : x, lay ? 0.014 : ARCH_SPRING + y, lay ? -(G.u0 + (G.u1 - G.u0) * y / G.r) : -G.u); at.push(x, y); floor.push(lay); }
        [0, 1].forEach(function (lay) {
          var r = lay ? G.r * 1.08 : G.r;
          for (j = 0; j < 40; j++) { var a = j / 40 * Math.PI, b = (j + 1) / 40 * Math.PI; P(0, 0, lay); P(a, r, lay); P(b, r, lay); }
        });
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aAt', new THREE.Float32BufferAttribute(at, 2)); geo.setAttribute('aFloor', new THREE.Float32BufferAttribute(floor, 1));
        geo.applyMatrix4(f.F);
        var pane = []; for (i = G.panes; i > 0; i--) pane.push(pal['glass-' + i]);   // (from the right springing round, so left to right as you face it)
        var glassMat = new THREE.ShaderMaterial({
          transparent: true, depthWrite: true, premultipliedAlpha: true, side: THREE.DoubleSide, fog: false,
          defines: { N: G.panes, HUB: G.hub.toFixed(3), INNER: inner.toFixed(3), RIM: G.r.toFixed(3), HEAD: (G.r - 0.22).toFixed(3) },
          uniforms: { uPane: { value: pane }, uSun: { value: pal.glassSun }, uPale: { value: pal.glassPale }, uLit: { value: new THREE.Vector2(1, 1) } },
          vertexShader: 'attribute vec2 aAt; attribute float aFloor; varying vec2 vAt; varying float vFloor; void main(){ vAt = aAt; vFloor = aFloor; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: 'uniform vec3 uPane[N]; uniform vec3 uSun; uniform vec3 uPale; uniform vec2 uLit; varying vec2 vAt; varying float vFloor;\n' +
            'void main(){ float r = length(vAt), t = clamp(atan(vAt.y, vAt.x) / 3.14159265, 0.0, 0.9999) * float(N), i = floor(t), q = abs(fract(t) - 0.5) * 2.0;\n' +   // q: 0 down a pane's middle, 1 at the bars beside it
            ' vec3 col = uPane[int(i)];\n' +
            ' if (vFloor > 0.5) {\n' +   // soft-edged, the bars a little darker, fading at the rim and toward its far side
            '  float ends = smoothstep(0.0, 0.16, vAt.y), bars = 1.0 - 0.55 * smoothstep(0.8, 1.0, q) * smoothstep(0.7, 1.1, r);\n' +
            '  col = mix(uSun, col, smoothstep(HUB - 0.05, INNER + 0.1, r)); float a = bars * ends * (1.0 - smoothstep(RIM * 0.9, RIM * 1.08, r)) * uLit.y;\n' +
            '  gl_FragColor = vec4(col * 0.52, a);\n' +
            ' } else {\n' +   // lighter toward the middle of a pane and its head, as if lit from behind
            '  float e = floor(t + 0.5) / float(N) * 3.14159265; if (r < INNER - 0.08) col = uSun; else if (length(vAt - HEAD * vec2(cos(e), sin(e))) < 0.13) col = uPale;\n' +
            '  float lit = 0.78 + 0.3 * smoothstep(0.4, 2.2, r) * (1.0 - 0.5 * q * q) + 0.05 * sin(vAt.x * 7.0 + sin(vAt.y * 5.0) * 1.7);\n' +
            '  gl_FragColor = vec4(col * lit * uLit.x, 1.0);\n }\n #include <colorspace_fragment>\n' +
            ' float a = gl_FragColor.a; gl_FragColor = vFloor > 0.5 ? vec4(gl_FragColor.rgb * a, 0.45 * a) : vec4(gl_FragColor.rgb, 1.0) * 0.94;\n}'
        });
        glassMat.name = 'west-glass';
        var mesh = new THREE.Mesh(geo, glassMat); mesh.name = 'west-glass'; mesh.renderOrder = 1; mesh.userData.inner = true;
        k.object(mesh);
        return glassMat;
      })();

      // Stone doves on a ledge over the Attention gallery's door, in a row, one of them facing the other way
      (function () {
        var f = k.frame(DOVES.bearing), D = DOVES, NO = { shadow: false }, OFF = { shadow: false, collide: false }, top = D.y + 0.24, i, j;
        f.wbox(R - 0.2, R, -D.half + 0.12, D.half - 0.12, D.y, D.y + 0.12, mat.stoneDark, OFF);
        f.wbox(R - 0.36, R, -D.half, D.half, D.y + 0.12, top, mat.stoneDark, OFF);
        var slab = new THREE.BoxGeometry(2 * D.half - 0.12, 0.8, 0.05); slab.translate(0, top + 0.4, -(R - 0.025)); f.add(toned(slab, -0.8), mat.stoneDark, NO);   // the plain dark slab behind them
        // a dove from the tip of its tail to its beak: [along, up, half its height there, half its width]
        var RINGS = [[-0.42, 0.12, 0.012, 0.08], [-0.3, 0.13, 0.034, 0.088], [-0.2, 0.15, 0.08, 0.1], [-0.08, 0.185, 0.135, 0.135], [0.05, 0.215, 0.16, 0.148], [0.16, 0.265, 0.145, 0.13], [0.225, 0.34, 0.1, 0.096], [0.255, 0.41, 0.082, 0.082], [0.295, 0.46, 0.074, 0.072], [0.34, 0.468, 0.046, 0.046], [0.37, 0.456, 0.02, 0.02], [0.42, 0.436, 0.003, 0.003]];
        var SEG = 14, pos = [], idx = [];
        RINGS.forEach(function (q, n) {
          var a = RINGS[Math.max(0, n - 1)], b = RINGS[Math.min(RINGS.length - 1, n + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
          for (j = 0; j < SEG; j++) { var t = j / SEG * Math.PI * 2, h = Math.cos(t) * q[2]; pos.push(q[0] - ty * h, q[1] + tx * h, Math.sin(t) * q[3]); }
        });
        for (i = 0; i < RINGS.length - 1; i++) for (j = 0; j < SEG; j++) { var a = i * SEG + j, b = i * SEG + (j + 1) % SEG; idx.push(a, b, a + SEG, b, b + SEG, a + SEG); }
        var body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setIndex(idx); body.computeVertexNormals();
        var parts = [body];
        [-1, 1].forEach(function (s) { var w = new THREE.SphereGeometry(1, 14, 8); w.scale(0.25, 0.085, 0.05); w.rotateZ(0.24); w.translate(-0.1, 0.235, s * 0.13); parts.push(w); });   // its folded wings
        parts = parts.map(function (g) { g.deleteAttribute('uv'); return g.toNonIndexed(); });
        var dove = THREE.mergeGeometries(parts, false), pitch = (2 * D.half - 0.8) / (D.n - 1);
        for (i = 0; i < D.n; i++) {
          var g = dove.clone(); g.scale(D.size, D.size, D.size); if (i === D.back) g.rotateY(Math.PI);
          g.translate((i - (D.n - 1) / 2) * pitch, top - 0.045, -(R - 0.2)); f.add(toned(g, 0.75, 1.8), mat.stone, NO);
        }
      })();

      // A spiral carved on a round plaque over the stair's door
      (function () {
        var f = k.frame(SPIRAL.bearing), S = SPIRAL, NO = { shadow: false }, disc = S.r + 0.2, i, j;
        var plaque = new THREE.CylinderGeometry(disc, disc, 0.08, 48); plaque.rotateX(Math.PI / 2); plaque.translate(0, S.y, -(R - 0.03)); f.add(toned(plaque, -0.8), mat.stoneDark, NO);
        var rim = new THREE.TorusGeometry(disc, 0.075, 8, 56); rim.translate(0, S.y, -(R - 0.05)); f.add(rim, mat.stoneDark, NO);
        // a rounded band that narrows toward the middle, standing out from the plaque
        var N = 150, ACROSS = 6, pos = [], idx = [];
        for (i = 0; i <= N; i++) {
          var t = i / N, a = -Math.PI / 2 - t * S.turns * Math.PI * 2, r = S.r * (1 - 0.93 * t), w = (0.105 - 0.05 * t) * Math.min(1, i / 5 + 0.15);
          for (j = 0; j <= ACROSS; j++) { var b = j / ACROSS * Math.PI, q = r + Math.cos(b) * w; pos.push(Math.cos(a) * q, S.y + Math.sin(a) * q, -(R - 0.065 - Math.sin(b) * 0.075)); }
        }
        for (i = 0; i < N; i++) for (j = 0; j < ACROSS; j++) { var p = i * (ACROSS + 1) + j; idx.push(p, p + 1, p + ACROSS + 1, p + 1, p + ACROSS + 2, p + ACROSS + 1); }
        var band = new THREE.BufferGeometry(); band.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); band.setIndex(idx); band.computeVertexNormals(); f.add(toned(band, 0.8), mat.stone, NO);
        var boss = new THREE.SphereGeometry(0.12, 16, 10); boss.scale(1, 1, 0.8); boss.translate(0, S.y, -(R - 0.07)); f.add(toned(boss, 0.8), mat.stone, NO);
      })();

      /* ---------- Dust drifting in the sunbeam ---------- */
      var DUST = 360, dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
      for (i = 0; i < DUST; i++) {
        var base = target.clone().lerp(holeCentre, rnd() * 0.8);
        dustPos[i * 3] = base.x + rr(-3.2, 3.2); dustPos[i * 3 + 1] = base.y + rr(-1, 1); dustPos[i * 3 + 2] = base.z + rr(-3.2, 3.2);
        dustSeed[i] = rr(0, 100);
      }
      var dustHome = dustPos.slice(), dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: pal.shaft, size: 0.07, map: k.tex.glow, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      dust.frustumCulled = false;
      k.object(dust);
      ctx.animate(function (t) {
        for (var n = 0; n < DUST; n++) {
          var s = dustSeed[n];
          dustPos[n * 3] = dustHome[n * 3] + Math.sin(t * 0.21 + s) * 0.35;
          dustPos[n * 3 + 1] = dustHome[n * 3 + 1] + Math.sin(t * 0.13 + s * 1.7) * 0.5;
          dustPos[n * 3 + 2] = dustHome[n * 3 + 2] + Math.cos(t * 0.17 + s * 0.6) * 0.35;
        }
        dustGeo.attributes.position.needsUpdate = true;
      });

      /* ---------- Night: the shafts, the dust in them and Low's pools turn pale blue and a little fainter (k: 0 by day, 1 at night) ---------- */
      ctx.time(function (night) {
        shaftMat.uniforms.col.value.copy(pal.shaft).lerp(pal.nightShaft, night);
        shaftMat.uniforms.strength.value = 0.22 - 0.07 * night;
        dust.material.color.copy(pal.shaft).lerp(pal.nightShaft, night);
        dust.material.opacity = 0.8 - 0.25 * night;
        poolMat.color.copy(pal.sun).lerp(pal.nightMoon, night);
        poolMat.opacity = 0.85 - 0.3 * night;
        glass.uniforms.uLit.value.set(GLASS.day[0] + (GLASS.night[0] - GLASS.day[0]) * night, GLASS.day[1] + (GLASS.night[1] - GLASS.day[1]) * night);
      });
    }
  });
})();
