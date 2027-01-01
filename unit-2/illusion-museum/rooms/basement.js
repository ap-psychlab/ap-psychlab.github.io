/* Room: the basement (under the rotunda, reached by the elevator under the moon circle). Registers with APPSYCH_MUSEUM (format:
   registry.js). A round, low undercroft 26 m across, FLOOR m down, where the museum keeps what isn't on show. It is dark until its lever is
   pulled; the dark, the sound that leads to the lever, the elevator and the lamps coming on are engine/basement.js's, through this room's
   deep (registry.js, ROOM deep).
   What stands where, by compass bearing and metres from the middle:
   - the middle: the elevator's cage (lift.js) under its shaft;
   - four columns, COL.r out on the compass axes, joined by beams;
   - the wall, with eight piers halfway between the eighths, and a blind doorway to the north and to the south (DOORS: nothing behind them);
   - six places along the wall between the piers, at 45, 90, 135, 225, 270 and 315, each about 8 m wide and 5 m deep. What is stored in them
     (STORE) is scenery;
   - the lever (LEVER), by the wall to the west, behind a column and a stack of crates;
   - four hanging lamps, LAMP.r out at 45, 135, 225 and 315.
   All of it is below the ground and no room can be seen from it, nor it from any: nothing casts a shadow here, and the sun never comes in.
   The stored things are one mesh, colored by vertex; the lever's arm is a mesh of its own, and so are each lamp's flame and glow.
   Where to change what: how deep it lies, FLOOR; the room's size, R and H; what is stored and where, STORE (kinds: crate, cloth, drum, frame, ladder,
   table); where the lever stands, LEVER (the sound comes from there by itself); how bright it is once lit, LAMP and deep's sky. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.lift) return;
  var FLOOR = -36, R = 13, H = 5.6, T = 0.8, D2R = Math.PI / 180;
  var COL = { r: 6.4, shaft: 0.56, base: 0.82 }, DOORS = [0, 180];
  var LAMP = { r: 7, y: H - 1.55, power: 25, range: 15, far: 30 };
  var LEVER = { at: 279, r: 11.9, arm: 0.95, lean: 30 };
  var ARRIVE = { at: 225, r: 4.4, facing: 45 };   // the warp point: the elevator ahead, and a clear way behind
  // what is stored: kind, bearing and metres out from the middle, its own turn (degrees from facing the middle), and its size
  var STORE = [
    ['crate', 268, 10.1, 8, 1.15], ['crate', 274.5, 10.0, -14, 0.95], ['crate', 269, 10.15, 20, 0.8, 1.15], ['crate', 262, 10.6, 30, 0.7], ['crate', 286.5, 11.7, 5, 0.9],
    ['cloth', 36, 11.2, 0, 1.75], ['cloth', 43, 11.5, 0, 1.25], ['frame', 52, 12.35, 0, 1.5], ['frame', 56, 12.25, 6, 1.05],
    ['table', 90, 10.9, 0, 2.6], ['cloth', 105, 11.3, 0, 1.5],
    ['drum', 128, 11.0, 25, 0.62], ['drum', 135, 11.6, 80, 0.62], ['drum', 130.5, 9.9, 130, 0.5], ['ladder', 143, 12.45, 0, 3.4],
    ['crate', 218, 11.4, 12, 1.0], ['crate', 224, 11.6, -20, 0.75], ['cloth', 234, 11.2, 0, 1.9],
    ['cloth', 308, 11.1, 0, 1.4], ['cloth', 316, 11.4, 0, 2.0], ['frame', 325, 12.3, -4, 1.7], ['drum', 301, 11.4, 60, 0.55]
  ];
  function on(b, r, v) { var a = b * D2R; return [Math.sin(a) * r + Math.cos(a) * (v || 0), -Math.cos(a) * r + Math.sin(a) * (v || 0)]; }
  function world(b, r, v, y) { var p = on(b, r, v); return [p[0], FLOOR + (y || 0), p[1]]; }
  var circle = [];
  for (var i = 0; i < 48; i++) circle.push(on(i * 7.5, R));

  var lamps = [], arm = null;
  var deep = {
    lift: [0, FLOOR, 0], facing: ARRIVE.facing, turn: 45,   // (turn: so that no post stands right behind her as she arrives)
    lever: world(LEVER.at, LEVER.r), sky: 0.22,
    lamps: 4,
    lamp: function (i, k) { if (lamps[i]) lamps[i](k); },   // lamp i, from 0 (out) to 1
    pull: function (k) { if (arm) arm.rotation.x = (LEVER.lean - 2 * LEVER.lean * k) * D2R; },   // the lever's arm, from 0 (as it's found) to 1
    cage: null                                              // the elevator's cage (lift.js), once it's built
  };

  M.room({
    id: 'basement',
    name: 'Basement',
    sub: 'under the rotunda',
    fox: { here: function () {
      return M.engine.basement && M.engine.basement.lit ? 'Everything down here is waiting for something.' : 'I can’t see much either. Watch your cape: the closer you get to that sound, the brighter it glows.';
    }, to: 'in the basement' },
    order: 90,
    kind: 'space',
    roofed: true,
    bearing: 0,
    floor: FLOOR,
    top: FLOOR + H + 1,
    sunless: true,
    hidden: function () { return !(M.engine.basement && M.engine.basement.lit); },
    portals: [],
    outline: [circle],
    warps: [{ id: 'basement', name: 'Basement', at: world(ARRIVE.at, ARRIVE.r), facing: ARRIVE.facing, stone: false }],
    deep: deep,

    build: function (ctx) {
      var THREE = ctx.THREE, V3 = THREE.Vector3, pal = ctx.pal, C = M.collision, NO = { shadow: false }, BARE = { shadow: false, collide: false };
      var k = ctx.kit.sub(new THREE.Matrix4().makeTranslation(0, FLOOR, 0)), mat = k.mat;
      function post(x, z, r, y0, y1) { return ctx.collide(new C.Cyl(x, z, r, FLOOR + y0, FLOOR + y1)); }

      /* ---------- Floor, ceiling and wall ---------- */
      var floor = new THREE.CircleGeometry(R + 0.1, 96); floor.rotateX(-Math.PI / 2); k.metreUVs(floor); k.add(floor, mat.floor, NO);
      var roof = new THREE.CircleGeometry(R + 0.1, 96); roof.rotateX(Math.PI / 2); roof.translate(0, H, 0); k.add(roof, mat.stone, NO);
      k.box(0, -0.2, 0, 2 * R + 2, 0.4, 2 * R + 2, null);
      k.box(0, H + 0.3, 0, 2 * R + 2, 0.6, 2 * R + 2, null);
      function inward(r, y0, y1, matl) {   // the inside of a round wall, its texture in metres
        var g = new THREE.CylinderGeometry(r, r, y1 - y0, 96, 1, true), uv = g.attributes.uv, n = g.attributes.normal, j;
        g.translate(0, (y0 + y1) / 2, 0);
        g.setIndex(Array.prototype.slice.call(g.index.array).reverse());
        for (j = 0; j < n.count; j++) { n.setXYZ(j, -n.getX(j), -n.getY(j), -n.getZ(j)); uv.setXY(j, uv.getX(j) * Math.round(2 * Math.PI * r / 4) * 4, y0 + uv.getY(j) * (y1 - y0)); }
        k.add(g, matl, NO);
      }
      inward(R, 0, H, mat.wall);
      inward(R - 0.1, 0, 0.42, mat.stoneDark);
      var lip = new THREE.RingGeometry(R - 0.1, R + 0.02, 96); lip.rotateX(-Math.PI / 2); lip.translate(0, 0.42, 0); k.add(lip, mat.stoneDark, NO);
      ctx.collide(new C.Ring(0, 0, R - 0.1, T, FLOOR - 0.1, FLOOR + H, []));
      [[R - 4.1, R - 3.95], [1.3, 1.45]].forEach(function (q) { var g = new THREE.RingGeometry(q[0], q[1], 96); g.rotateX(-Math.PI / 2); g.translate(0, 0.01, 0); k.add(g, mat.stoneDark, NO); });

      for (var i = 0; i < 8; i++) {
        var f = k.frame(22.5 + 45 * i);
        f.wbox(R - 0.95, R + 0.1, -0.48, 0.48, 0, H, mat.stone, NO);
        f.wbox(R - 1.05, R + 0.1, -0.58, 0.58, 0, 0.5, mat.stoneDark, BARE);
        f.wbox(R - 1.05, R + 0.1, -0.58, 0.58, H - 0.75, H - 0.5, mat.stoneDark, BARE);
      }
      // a blind doorway: an arch in a flat block, closed by a slab
      DOORS.forEach(function (b) {
        var f = k.frame(b);
        f.panel({ across: 'v', at: R - 0.95, depth: 0.95, outline: k.rectOutline(4.8, -0.05, H), holes: [k.archOutline(3, 2.5)], shadow: false });
        f.panel({ across: 'v', at: R - 0.5, depth: 0.3, outline: k.archOutline(3.04, 2.5), mat: mat.stoneDark, shadow: false });
        f.wbox(R - 0.95, R + 0.1, -2.4, 2.4, 0, H, null);
      });

      /* ---------- Columns and beams ---------- */
      for (i = 0; i < 4; i++) {
        var p = on(90 * i, COL.r), g = new THREE.CylinderGeometry(COL.base - 0.08, COL.base, 0.5, 28); g.translate(p[0], 0.25, p[1]); k.add(g, mat.column, NO);
        g = new THREE.CylinderGeometry(COL.shaft - 0.04, COL.shaft, H - 1.3, 28); g.translate(p[0], 0.5 + (H - 1.3) / 2, p[1]); k.add(g, mat.column, NO);
        g = new THREE.CylinderGeometry(COL.base, COL.shaft - 0.02, 0.5, 28); g.translate(p[0], H - 0.55, p[1]); k.add(g, mat.column, NO);
        post(p[0], p[1], COL.base, 0, 0.5); post(p[0], p[1], COL.shaft, 0.5, H);
        k.frame(90 * i).wbox(0.9, R - 0.9, -0.32, 0.32, H - 0.45, H, mat.stoneDark, BARE);
        k.frame(90 * i + 45).wbox(COL.r * Math.SQRT1_2 - 0.26, COL.r * Math.SQRT1_2 + 0.26, -COL.r * Math.SQRT1_2, COL.r * Math.SQRT1_2, H - 0.4, H, mat.stoneDark, BARE);
      }

      /* ---------- The elevator: its shaft, and the cage under it ---------- */
      var L = M.lift.LIFT, shaft = new THREE.CylinderGeometry(L.R + 0.1, L.R + 0.1, H - L.H + 0.08, 48); shaft.translate(0, (H + L.H - 0.08) / 2, 0);
      k.add(shaft, mat.stone, NO);
      post(0, 0, L.R + 0.1, L.CLEAR, H);
      deep.cage = M.lift.create(THREE, pal);
      deep.cage.root.position.set(0, FLOOR, 0); deep.cage.root.rotation.y = -deep.turn * D2R;
      deep.cage.glow(false);
      k.object(deep.cage.root);

      /* ---------- What is stored here ---------- */
      var parts = [], wood = pal.deepWood, woodDark = pal.deepWoodDark, cloth = pal.deepCloth, paper = pal.deepPaper, gilt = pal.deepGilt, rnd = ctx.rng;
      function put(g, m, color) {
        g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.applyMatrix4(m);
        var n = g.attributes.position.count, c = new Float32Array(n * 3);
        for (var j = 0; j < n; j++) color.toArray(c, j * 3);
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); parts.push(g);
      }
      // a place on the floor as a frame: x to the right as you look out from the middle, z toward the middle
      function stand(b, r, turn, y) { var p = on(b, r); return new THREE.Matrix4().makeRotationY(-(b + (turn || 0)) * D2R).setPosition(p[0], FLOOR + (y || 0), p[1]); }
      function bar(m, x, y, z, sx, sy, sz, color, tilt) { var g = new THREE.BoxGeometry(sx, sy, sz); if (tilt) g.rotateX(tilt); g.translate(x, y, z); put(g, m, color); }
      function block(b, r, turn, sx, sy, sz, y) {
        var p = on(b, r), a = -(b + turn) * D2R;
        ctx.collide(new C.Box(new V3(p[0], FLOOR + (y || 0) + sy / 2, p[1]), new V3(Math.cos(a), 0, -Math.sin(a)), new V3(0, 1, 0), new V3(Math.sin(a), 0, Math.cos(a)), new V3(sx / 2, sy / 2, sz / 2)));
      }
      var MAKE = {
        crate: function (b, r, turn, s, y) {
          var m = stand(b, r, turn, y), e = 0.07 * s, h = s / 2, q;
          bar(m, 0, h, 0, s - 0.06, s - 0.06, s - 0.06, woodDark);
          [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) {
            q = h - e;
            bar(m, x * q, h, z * q, 2 * e, s, 2 * e, wood); bar(m, 0, z * q + h, x * q, s, 2 * e, 2 * e, wood); bar(m, x * q, z * q + h, 0, 2 * e, 2 * e, s, wood);
          }); });
          for (q = -1; q < 2; q++) [-1, 1].forEach(function (z) { bar(m, q * s * 0.24, h, z * (h - 0.025), s * 0.19, s - 2 * e, 0.03, wood); });
          block(b, r, turn, s, s, s, y);
        },
        cloth: function (b, r, turn, h) {   // something tall under a sheet
          var pts = [[0.01, h], [0.13, h - 0.02], [0.2, h - 0.12], [0.24, h * 0.72], [0.36, h * 0.52], [0.46, h * 0.28], [0.58, 0.02]].map(function (q) { return new THREE.Vector2(q[0] * (0.7 + h * 0.2), q[1]); }).reverse();
          var g = new THREE.LatheGeometry(pts, 40), p = g.attributes.position, seed = rnd() * 6, folds = 6 + Math.floor(rnd() * 3);
          for (var j = 0; j < p.count; j++) {
            var x = p.getX(j), y = p.getY(j), z = p.getZ(j), a = Math.atan2(x, z), w = Math.pow(1 - y / h, 0.8);
            var s = 1 + w * (0.11 * Math.sin(a * folds + seed) + 0.05 * Math.sin(a * (folds + 5) + 2 * seed));
            p.setXYZ(j, x * s, y, z * s);
          }
          g.computeVertexNormals();
          put(g, stand(b, r, turn), cloth);
          var c = on(b, r); post(c[0], c[1], 0.5, 0, h);
        },
        drum: function (b, r, turn, s) {   // a fallen piece of a column, lying down
          var g = new THREE.CylinderGeometry(s, s * 1.04, 1.1, 28); g.rotateZ(Math.PI / 2); g.translate(0, s, 0);
          put(g, stand(b, r, turn), pal.column);
          block(b, r, turn, 1.1, 2 * s, 1.5 * s);
        },
        frame: function (b, r, turn, w) {   // an empty picture frame, leaning on the wall
          var m = stand(b, r, turn), h = w * 0.78, lean = -0.16, e = 0.09;
          m.multiply(new THREE.Matrix4().makeRotationX(lean));
          [[0, e / 2, w, e], [0, h - e / 2, w, e]].forEach(function (q) { bar(m, q[0], q[1], 0, q[2], q[3], 0.07, gilt); });
          [-1, 1].forEach(function (x) { bar(m, x * (w - e) / 2, h / 2, 0, e, h, 0.07, gilt); });
          bar(m, 0, h / 2, -0.02, w - e, h - e, 0.02, woodDark);
        },
        ladder: function (b, r, turn, h) {
          var m = stand(b, r - 0.45, turn).multiply(new THREE.Matrix4().makeRotationX(-0.17));
          [-1, 1].forEach(function (x) { bar(m, x * 0.24, h / 2, 0, 0.07, h, 0.05, wood); });
          for (var y = 0.3; y < h - 0.1; y += 0.34) bar(m, 0, y, 0, 0.46, 0.04, 0.04, woodDark);
          block(b, r - 0.3, turn, 0.6, 2, 0.7);
        },
        table: function (b, r, turn, w) {   // a board on two trestles, with rolled and open drawings
          var m = stand(b, r, turn), y = 0.92, d = 1.15;
          bar(m, 0, y, 0, w, 0.06, d, wood);
          [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { bar(m, x * (w / 2 - 0.35), y / 2, z * 0.3, 0.08, y, 0.08, woodDark, z * -0.3); }); bar(m, x * (w / 2 - 0.35), y - 0.08, 0, 0.1, 0.1, d - 0.2, woodDark); });
          bar(m, -0.35, y + 0.034, 0.05, 0.95, 0.006, 0.66, paper); bar(m, 0.2, y + 0.04, -0.1, 0.7, 0.006, 0.5, paper);
          [[0.75, 0.1, 0.5], [0.82, -0.12, 0.3]].forEach(function (q) { var g = new THREE.CylinderGeometry(0.035, 0.035, 0.6, 12); g.rotateX(Math.PI / 2); g.rotateY(q[2]); g.translate(q[0], y + 0.065, q[1]); put(g, m, paper); });
          block(b, r, turn, w, y, d);
        }
      };
      STORE.forEach(function (s) { MAKE[s[0]](s[1], s[2], s[3], s[4], s[5]); });

      /* ---------- The lever: a stone foot, and an arm that goes over ---------- */
      var lv = new THREE.Matrix4().makeRotationY(-LEVER.at * D2R).setPosition(deep.lever[0], FLOOR, deep.lever[2]);
      bar(lv, 0, 0.13, 0, 0.44, 0.26, 0.62, pal.stoneDark); bar(lv, 0, 0.3, 0, 0.3, 0.1, 0.42, pal.column);
      var a1 = new THREE.CylinderGeometry(0.026, 0.034, LEVER.arm, 10); a1.translate(0, LEVER.arm / 2, 0);
      var a2 = new THREE.SphereGeometry(0.075, 16, 12); a2.translate(0, LEVER.arm + 0.03, 0);
      var stored = parts; parts = [];
      var I = new THREE.Matrix4(); put(a1, I, pal.deepIron); put(a2, I, pal.trackKnobRed);
      var painted = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      painted.name = 'basement-store';
      arm = new THREE.Mesh(THREE.mergeGeometries(parts, false), painted); arm.name = 'basement-lever';
      var hinge = new THREE.Group(); hinge.applyMatrix4(lv); hinge.translateY(0.3); hinge.add(arm); k.object(hinge);
      deep.pull(0);
      var mesh = new THREE.Mesh(THREE.mergeGeometries(stored, false), painted); mesh.name = 'basement-store'; k.object(mesh);
      ctx.collide(new C.Cyl(deep.lever[0], deep.lever[2], 0.3, FLOOR, FLOOR + 1.1));

      /* ---------- The lamps: each comes on by itself ---------- */
      for (i = 0; i < 4; i++) (function (b) {
        var q = on(b, LAMP.r), y = LAMP.y;
        var chain = new THREE.CylinderGeometry(0.02, 0.02, H - y, 5); chain.translate(q[0], (H + y) / 2, q[1]); k.add(chain, mat.stoneDark, NO);
        var cage = new THREE.CylinderGeometry(0.3, 0.2, 0.5, 10, 1, true); cage.translate(q[0], y - 0.1, q[1]); k.add(cage, mat.stoneDark, NO);
        var at = [q[0], FLOOR + y - 0.16, q[1]];
        var flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), mat.flame); flame.position.fromArray(at);
        var glowMat = mat.glow.clone(), glow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), glowMat); glow.renderOrder = 2; glowMat.side = THREE.DoubleSide;
        glow.position.fromArray(at); glow.rotation.y = -b * D2R;
        var cross = glow.clone(); cross.rotation.y += Math.PI / 2;
        k.object(flame); k.object(glow); k.object(cross);
        var light = ctx.lamp({ at: at, power: LAMP.power, range: LAMP.range, far: LAMP.far }), strong = mat.glow.opacity;
        lamps.push(function (v) {
          flame.visible = glow.visible = cross.visible = v > 0.001;
          flame.scale.setScalar(0.35 + 0.65 * v); glowMat.opacity = strong * v;
          light.power = LAMP.power * v; light.far = v > 0.001 ? LAMP.far : 0;
        });
        lamps[lamps.length - 1](0);
      })(45 + 90 * i);

      /* ---------- The warp stone, there once the room is lit ---------- */
      var ws = on(ARRIVE.at, ARRIVE.r, 1.2), stone = new THREE.Group();
      var sg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.12, 6), mat.warp); sg.position.set(ws[0], FLOOR + 0.06, ws[1]);
      var halo = new THREE.PlaneGeometry(1.5, 1.5); halo.rotateX(-Math.PI / 2); var hm = new THREE.Mesh(halo, mat.warpGlow); hm.position.set(ws[0], FLOOR + 0.13, ws[1]); hm.renderOrder = 2;
      stone.add(sg, hm); stone.visible = false; k.object(stone);
      deep.stone = stone;
    }
  });
})();
