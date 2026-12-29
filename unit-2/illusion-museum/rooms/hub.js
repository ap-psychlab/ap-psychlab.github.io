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
   Day and night: the dial hangs in the west-north-west niche (DIAL; dial names its place for the engine, which builds the
   disc and its ring: dial.js, engine/time.js; this file builds the bracket behind it and the marker over it, part of the
   drum's own dark stone). The shafts, the dust and Low's pools turn pale blue with the night (ctx.time, at the end of
   build()). lit() says whether the sun's or the moon's light reaches a point through the hole or the oculus, for the glow
   of the Traveler's cape: it asks about the dome's panels exactly as the mesh is cut (isBroken() at a panel's middle), so
   its answer ends where the lit patch does; the columns' shadows are left to the shadow map (engine/time.js).
   Pitfalls: seal() draws 20 random numbers, so an opening whose room exists draws 20 too (or each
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
  // the day and night dial: in the niche at this bearing, its centre y m up and `out` m beyond the drum's inner face; its ring `ring` m from the centre
  var DIAL = { bearing: 292.5, y: 2.25, out: 0.4, ring: 13.1 };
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
    // the day and night dial in the west-north-west niche, facing the middle of the hall, and where you stand to turn it
    dial: { at: onBearing(DIAL.bearing, R + DIAL.out, DIAL.y), facing: (DIAL.bearing + 180) % 360, ring: onBearing(DIAL.bearing, DIAL.ring, 0) },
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
      // the dial's niche: a bracket from the niche's back to the disc, and over the disc an arm with a marker pointing
      // down at whichever half is at the top (the disc itself is the engine's: dial.js). No random numbers here
      (function () {
        var f = k.frame(DIAL.bearing), DR = APPSYCH_MUSEUM.dial ? APPSYCH_MUSEUM.dial.DIAL : { R: 0.7, T: 0.14 };
        var face = R + DIAL.out - DR.T / 2, back = R + DRUM_T - 0.1, top = DIAL.y + DR.R, NO = { shadow: false };
        var axle = new THREE.CylinderGeometry(0.16, 0.24, back - face - DR.T, 16);
        axle.rotateX(Math.PI / 2); axle.translate(0, DIAL.y, -(face + DR.T + (back - face - DR.T) / 2));
        f.add(axle, mat.stoneDark, NO);
        f.wbox(face - 0.05, back, -0.06, 0.06, top + 0.3, top + 0.42, mat.stoneDark, { collide: false, shadow: false });
        var tip = new THREE.ConeGeometry(0.1, 0.24, 4);
        tip.rotateX(Math.PI); tip.rotateY(Math.PI / 4); tip.translate(0, top + 0.18, -(face + 0.01));
        f.add(tip, mat.stoneDark, NO);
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
      k.add(cornice, new THREE.MeshLambertMaterial({ color: pal.stoneDark, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }));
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
      HEAPS.forEach(function (h) {
        for (var n = 0; n < N_RUB; n++) {
          var ang = rr(0, Math.PI * 2), dist = Math.pow(rnd(), 0.7) * h[2], sc = rr(0.15, 0.7);
          var sx = sc * rr(0.8, 1.5), sz = sc * rr(0.8, 1.4), yaw = rr(0, Math.PI * 2);
          var x = h[0] + Math.cos(ang) * dist, z = h[1] + Math.sin(ang) * dist;
          o3.position.set(x, sc * 0.45, z);
          o3.rotation.set(rr(-0.3, 0.3), yaw, rr(-0.3, 0.3)); o3.scale.set(sx, sc, sz);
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
      var leafGeo = new THREE.IcosahedronGeometry(0.22, 0), vineSpots = edgeSpots.filter(function (_, n) { return n % 5 === 0; }).slice(0, 14);
      var leaves = new THREE.InstancedMesh(leafGeo, mat.vine, vineSpots.length * 14), li = 0;
      vineSpots.forEach(function (sp) {
        var top = domePoint(sp[0], sp[1], new V3());
        var len = rr(3, 9), sway = new V3(rr(-1, 1), 0, rr(-1, 1));
        var curve = new THREE.CatmullRomCurve3([top, top.clone().add(new V3(0, -len * 0.4, 0)).addScaledVector(sway, 0.5), top.clone().add(new V3(0, -len, 0)).add(sway)]);
        k.add(new THREE.TubeGeometry(curve, 12, 0.05, 4, false), mat.vine, { shadow: false });
        for (var n = 0; n < 14; n++) {
          o3.position.copy(curve.getPoint(n / 13)).add(new V3(rr(-0.2, 0.2), 0, rr(-0.2, 0.2)));
          o3.rotation.set(rr(0, 3), rr(0, 3), 0);
          var ls = rr(0.6, 1.3); o3.scale.set(ls, ls * 0.5, ls);
          o3.updateMatrix(); leaves.setMatrixAt(li++, o3.matrix);
        }
      });
      k.object(leaves);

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
      });
    }
  });
})();
