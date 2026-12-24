/* Room: Wing 5, the Gestalt Garden (south-west; open to the sky). Registers with
   APPSYCH_MUSEUM (format: registry.js).
   Through the rotunda's south-west door: a roofless passage 4 m wide (u 16.2 to 21), then a walled
   courtyard 14 × 14 m (u 21 to 35, v −7 to 7; v + is north-west) with ruined walls, a lawn, a
   paved path that rings the middle of the lawn, ivy, wild flowers and cypresses over the walls,
   and a gate in the far wall (35 m out), which leads to the observation deck in the strip beyond it
   (u 35.5 to 59, v ±3: rooms/observation-deck.js builds the gate's two leaves and opens them; while
   that room isn't registered, a slab seals the gate here and rubble lies at its foot). Kind "space":
   not the wing kit.
   What stands where (each exhibit's own file holds its numbers; this file only keeps its planting
   out of their way, through each exhibit's keep circles: registry.js, EXHIBIT keep):
     the figure-ground columns against the north-west wall (its plain stretch, PLAIN, is theirs),
     the moonflower bank in the north corner, against the entry wall,
     the stone circles on the lawn inside the ring path,
     the stepping stones' pool along the south-east wall,
     the Kanizsa stones in the south corner.
   Light: the garden has no lamps. At High the rotunda's dome shades the near part of the lawn
   (the sun comes over it from the north-east, about 48° up; the shadow's edge crosses the lawn
   about u 30 to 31, a little nearer by the south-east wall) and the far part is sunlit. Every
   puzzle is placed wholly on one side of that edge, so its pieces are never lit two ways (a
   second grouping the player didn't ask for): the stone circles, the pool and the flower bank in
   the shade, the Kanizsa stones in the sun. On a wall the shadow ends in a slanting line (higher
   up it ends sooner), which is why the figure-ground piers are unlit (exhibits/figure-ground.js).
   At Low there is no sun and the whole garden is evenly lit. If the ring path or an exhibit
   moves, check it against the edge again. At night the moon shines from where the sun did, so the
   shadow's edge is the same; lit() says the whole garden is open to it (the Traveler's cape glows in
   moonlight: engine/time.js), and at High the shadow map takes the dome's and the walls' shadows out
   of that.
   Walls: each is one extruded panel whose top steps down where it has fallen (HEIGHTS, one number
   per metre), with a collision box per run of equal height, only as tall as the stone, so the
   camera can rise over a low stretch. Corners: the long walls (v ±7) run the full length and the
   end walls fit between them, so no two faces share a plane.
   Pitfalls: paths and terraces are thin planes 1.2 cm over the lawn (anything lower z-fights from
   the rotunda); the cypresses stand within 2.5 m of the walls, outside every future-hallway strip. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ID = 'gestalt-garden', BEARING = 225, F = M.frame(BEARING);
  var START = 16.2, P_END = 21, P_HW = 2, C_END = 35, C_HW = 7, T = 0.5;
  var RING = { u: 27.3, v: 0, r0: 2.7, r1: 3.8 };   // the ring path round the middle of the lawn
  var PATH_HW = 1.1, LIFT = 0.012;
  var GATE = { w: 3, spring: 2.5 };
  var PLAIN = [24.5, 30.5];                             // the north-west wall's intact, plain stretch (u), behind the columns
  // wall tops, one height per metre (0.5 m steps are added by chance, except on PLAIN)
  var HEIGHTS = {
    nw: [4.5, 4.5, 4, 4.5, 5.2, 5.2, 5.2, 5.2, 5.2, 5.2, 4.5, 3.5, 2.5, 3.5, 4.5],      // v +7, u 20.5 → 35.5
    se: [4.5, 3.5, 3, 2, 1.5, 1.5, 2.5, 3.5, 3, 2, 2.5, 3.5, 4, 4, 4.5],                // v −7, u 20.5 → 35.5
    sw: [4.5, 3.5, 2.5, 3.5, 5.4, 5.4, 5.4, 5.4, 5.4, 5.4, 3.5, 2.5, 3, 4.5],           // u 35, v −7 → 7 (the gate in the middle)
    neA: [4.5, 3.5, 2.5, 3, 4.5],                                                        // u 21, v −7 → −2
    neB: [4.8, 4.8, 4.8, 4.8, 4.8],                                                      // u 21, v 2 → 7 (behind the moonflower bank)
    pA: [4.5, 4, 3, 3.5, 4.5],                                                           // the passage, v −2.5, u 16.2 → 20.5
    pB: [4.5, 4.5, 3.5, 2.5, 4]                                                          // the passage, v +2, u 16.2 → 20.5
  };
  var TREES = [[23.5, -9.3, 7.5], [27.6, -9.0, 9], [32.2, -9.6, 6.8], [22.2, 9.2, 8.2], [33.0, 9.4, 7.6]];   // cypresses: [u, v, height]

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }

  M.room({
    id: ID,
    name: 'Gestalt Garden',
    sub: 'wing 5',
    order: 60,
    kind: 'space',
    bearing: BEARING,
    portals: [{ to: 'hub', at: 16.2, w: 3, h: 4 }],   // the rotunda's south-west door
    // open to the sky: which rooms can't be seen over its walls from anywhere in it (engine/sight.js; the
    // rest are drawn while the garden is in sight, so a new room next door is never missing)
    // (the observation deck shows through the gate and over the far wall: its own portals say where, engine/sight.js)
    unseen: ['depth', 'balcony', 'spiral-stair', 'observation-deck'],
    outline: [rect(P_END, C_END, -C_HW, C_HW), rect(START, P_END, -P_HW, P_HW)],   // the courtyard first: the map's label sits on it
    // on the path a few metres in, so the camera behind you is in the middle of the passage (beside
    // a wall it fills with ivy); the stone on the lawn to your right
    warps: [{ id: ID, name: 'Gestalt Garden', at: P(24.6, 0), facing: BEARING, stone: P(24.0, 1.6) }],
    lit: function () { return true; },   // open to the sky everywhere; shadows are the shadow map's (registry.js, ROOM lit)

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, mat = k.mat, rnd = ctx.rng;
      function rr(a, b) { return a + (b - a) * rnd(); }
      var o3 = new THREE.Object3D();
      function W(u, v, y) { return k.toWorld(v, y || 0, -u); }

      /* ---------- Where the planting must stay clear: the paths and the exhibits' keep circles ---------- */
      var keep = [];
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
      var hedge = new THREE.MeshLambertMaterial({ color: pal.gardenHedge }); hedge.name = 'garden-hedge';

      k.wbox(START, P_END, -P_HW, P_HW, -0.3, 0, mat.floor, { shadow: false });
      k.wbox(P_END, C_END, -C_HW, C_HW, -0.3, 0, lawn, { shadow: false });
      function strip(u0, u1) {
        var g = new THREE.PlaneGeometry(2 * PATH_HW, u1 - u0); g.rotateX(-Math.PI / 2); g.translate(0, LIFT, -(u0 + u1) / 2);
        k.metreUVs(g); k.add(g, mat.floor, { shadow: false });
      }
      strip(P_END, RING.u - RING.r0 - 0.4); strip(RING.u + RING.r0 + 0.4, C_END);
      var ringGeo = new THREE.RingGeometry(RING.r0, RING.r1, 64); ringGeo.rotateX(-Math.PI / 2); ringGeo.translate(RING.v, LIFT, -RING.u);
      k.metreUVs(ringGeo); k.add(ringGeo, mat.floor, { shadow: false });
      // a kerb of darker stone either side of the ring path
      [RING.r0 - 0.09, RING.r1].forEach(function (r) {
        var g = new THREE.RingGeometry(r, r + 0.09, 64); g.rotateX(-Math.PI / 2); g.translate(RING.v, LIFT + 0.004, -RING.u);
        k.add(g, mat.stoneDark, { shadow: false });
      });

      /* ---------- Walls: one panel each, stepping down where it has fallen ---------- */
      function tops(hs, a0, plain, len) {   // half-metre steps: [[a0, a1, h], …], cut off at len
        var out = [], end = a0 + (len || hs.length);
        hs.forEach(function (h, i) {
          for (var j = 0; j < 2; j++) {
            var x0 = a0 + i + j * 0.5, hh = h;
            if (x0 >= end - 1e-6) return;
            if (!(plain && x0 >= plain[0] && x0 < plain[1]) && h < 5.3 && rnd() < 0.4) hh += rnd() < 0.5 ? -0.5 : 0.5;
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
      var built = {};   // key → { across, face (the inner face), inward, ts }: the ivy hangs from these
      // across "u": the wall runs along u at v = at (thickness toward +v); across "v": along v at u = at (thickness outward)
      function wall(key, across, at, a0, hs, o) {
        o = o || {};
        var ts = tops(hs, a0, o.plain, o.len);
        built[key] = { across: across, face: o.inward > 0 ? at + T : at, inward: o.inward, ts: ts };
        k.panel({ across: across, at: at, depth: T, outline: outlineOf(ts), holes: o.holes });
        var gaps = o.gaps || [], run = null;
        function box(x0, x1, y0, y1) {
          if (across === 'u') k.wbox(x0, x1, at, at + T, y0, y1, null); else k.wbox(at, at + T, x0, x1, y0, y1, null);
        }
        ts.forEach(function (s, i) {
          var gap = gaps.filter(function (g) { return s[0] >= g[0] - 1e-6 && s[1] <= g[1] + 1e-6; })[0];
          var y0 = gap ? gap[2] : 0;
          if (run && run[2] === s[2] && run[3] === y0) run[1] = s[1];
          else { if (run) box(run[0], run[1], run[3], run[2]); run = [s[0], s[1], s[2], y0]; }
          var low = i > 0 && i < ts.length - 1 && s[2] < ts[i - 1][2] && s[2] <= ts[i + 1][2];
          if (low && rnd() < 0.5) loose.push(across === 'u' ? [s[0] + 0.25, at + T / 2, s[2]] : [at + T / 2, s[0] + 0.25, s[2]]);
        });
        if (run) box(run[0], run[1], run[3], run[2]);
      }
      wall('nw', 'u', C_HW, P_END - T, HEIGHTS.nw, { plain: PLAIN, inward: -1 });
      wall('se', 'u', -C_HW - T, P_END - T, HEIGHTS.se, { inward: 1 });
      wall('sw', 'v', C_END, -C_HW, HEIGHTS.sw, { holes: [k.archOutline(GATE.w, GATE.spring)], gaps: [[-GATE.w / 2, GATE.w / 2, GATE.spring + GATE.w / 2]], plain: [-2.5, 2.5], inward: -1 });
      wall('neA', 'v', P_END - T, -C_HW, HEIGHTS.neA, { inward: 1 });
      wall('neB', 'v', P_END - T, P_HW, HEIGHTS.neB, { plain: [P_HW, C_HW], inward: 1 });
      wall('pA', 'u', -P_HW - T, START, HEIGHTS.pA, { len: P_END - T - START, inward: 1 });
      wall('pB', 'u', P_HW, START, HEIGHTS.pB, { len: P_END - T - START, inward: -1 });
      loose.forEach(function (b) {
        var s = rr(0.32, 0.5);
        k.box(b[1], b[2] + s * 0.32, -b[0], s * rr(1.1, 1.6), s * 0.64, s, mat.wall, { ry: rr(-0.5, 0.5), collide: false });
      });
      // a coping course on the plain stretch, and a plinth course along the foot of the long walls
      k.wbox(PLAIN[0], PLAIN[1], C_HW - 0.06, C_HW + T + 0.06, 5.2, 5.38, mat.stoneDark, { collide: false, shadow: false });
      k.wbox(P_END, C_END, C_HW - 0.07, C_HW, 0, 0.32, mat.stoneDark, { collide: false, shadow: false });
      k.wbox(P_END, C_END, -C_HW, -C_HW + 0.07, 0, 0.32, mat.stoneDark, { collide: false, shadow: false });

      /* ---------- The gate: piers, a cornice with a crescent, and (until a room is registered beyond it) the slab that seals it ---------- */
      var sealed = !ctx.hasRoom('observation-deck');
      [-1, 1].forEach(function (s) {
        k.wbox(C_END - 0.14, C_END, s * (GATE.w / 2 + 0.12), s * (GATE.w / 2 + 0.62), 0, 4.5, mat.wall, { collide: false });
        k.wbox(C_END - 0.2, C_END, s * (GATE.w / 2 + 0.04), s * (GATE.w / 2 + 0.7), 4.5, 4.74, mat.stoneDark, { collide: false, shadow: false });
      });
      k.wbox(C_END - 0.2, C_END + T + 0.06, -2.5, 2.5, 5.4, 5.62, mat.stoneDark, { collide: false, shadow: false });
      var moonShape = new THREE.Shape();
      moonShape.absarc(0, 0, 0.34, 61.9 * Math.PI / 180, 298.1 * Math.PI / 180, false);   // the two circles cross at (0.16, ±0.3)
      moonShape.absarc(0.16, 0, 0.3, Math.PI * 1.5, Math.PI * 0.5, true);
      var crescent = new THREE.ExtrudeGeometry(moonShape, { depth: 0.07, bevelEnabled: false, curveSegments: 14 });
      crescent.translate(0, 4.95, -C_END);
      k.add(crescent, mat.stoneDark, { shadow: false });
      if (sealed) {
        k.panel({ across: 'v', at: C_END + 0.12, depth: 0.3, outline: k.archOutline(GATE.w + 0.04, GATE.spring), mat: mat.stoneDark, shadow: false });
        k.wbox(C_END, C_END + T, -GATE.w / 2, GATE.w / 2, 0, GATE.spring + GATE.w / 2, null);
      }
      for (var j = 0; j < 5; j++) {   // rubble at a sealed gate's foot (the numbers are drawn either way, so the planting after them stays where it is)
        var s = rr(0.22, 0.5), rx = rr(-1.3, 1.3), ru = rr(0.1, 0.7), rw = rr(1, 1.5), ra = rr(0, 3);
        if (sealed) k.box(rx, s * 0.3, -(C_END - ru), s * rw, s * 0.6, s, mat.stoneDark, { ry: ra, collide: false, shadow: false });
      }

      /* ---------- Fallen blocks at the foot of the broken stretches (shapes to step onto or walk round) ---------- */
      [[31.4, 6.2, 0.9, 0.5, 0.6, 0.5], [32.4, 5.9, 0.6, 0.36, 0.5, 2.0], [29.6, -6.4, 0.8, 0.44, 0.55, 0.3], [34.2, 4.6, 0.8, 0.44, 0.55, 1.1],
        [18.3, 1.45, 0.7, 0.4, 0.5, 0.4], [19.4, -1.5, 0.55, 0.34, 0.45, 2.4]].forEach(function (b) {
        k.box(b[1], b[3] / 2, -b[0], b[2], b[3], b[4], mat.wall, { ry: b[5] });
      });

      /* ---------- Cypresses over the walls, and a few round bushes inside ---------- */
      TREES.forEach(function (t) {
        var h = t[2], g = new THREE.ConeGeometry(h * 0.13, h, 9, 4), pos = g.attributes.position;
        for (var i = 0; i < pos.count; i++) {   // a little swelling low down and a lean, so no two are alike
          var y = (pos.getY(i) + h / 2) / h, sw = 1 + 0.55 * Math.sin(Math.min(1, y * 1.6) * Math.PI) * (1 - y);
          pos.setX(i, pos.getX(i) * sw); pos.setZ(i, pos.getZ(i) * sw);
        }
        g.computeVertexNormals(); g.translate(t[1], h / 2 + 0.5, -t[0]);
        k.add(g, hedge);
        var trunk = new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6); trunk.translate(t[1], 0.3, -t[0]);
        k.add(trunk, mat.stoneDark, { shadow: false });
      });
      var bushSpots = [[34.0, 5.9, 0.7], [33.4, 6.3, 0.5], [34.3, 2.6, 0.55], [28.2, -6.4, 0.5], [28.9, -6.2, 0.62], [21.7, -3.6, 0.5]];
      bushSpots.forEach(function (b) {
        var g = new THREE.IcosahedronGeometry(1, 1);
        g.rotateY(rr(0, 3)); g.scale(b[2], b[2] * 0.8, b[2]); g.translate(b[1], b[2] * 0.7, -b[0]);
        k.add(g, hedge);
        var w = W(b[0], b[1], 0);
        k.collide(new M.collision.Cyl(w.x, w.z, b[2] * 0.8, 0, b[2] * 1.4));
      });

      /* ---------- Grass: tufts over the lawn, thicker along the walls; none on the paths or by the exhibits ---------- */
      var blade = new THREE.BufferGeometry();
      blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.04, 0, 0, 0.04, 0, 0, 0, 1, 0.02], 3));
      blade.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      blade.computeVertexNormals();
      var BLADES = 3600, count = 0, gc = new THREE.Color();
      var grass = new THREE.InstancedMesh(blade, mat.grass, BLADES);
      function tuft(u, v, n, spread, hmax) {
        for (var q = 0; q < n && count < BLADES; q++) {
          var a = rr(0, Math.PI * 2), d = Math.pow(rnd(), 0.6) * spread, gu = u + Math.cos(a) * d, gv = v + Math.sin(a) * d;
          if (gu < START + 0.3 || gu > C_END - 0.1 || Math.abs(gv) > (gu < P_END ? P_HW : C_HW) - 0.08 || !clear(gu, gv, 0.05)) continue;
          o3.position.copy(W(gu, gv, 0));
          o3.rotation.set(rr(-0.35, 0.35), rr(0, Math.PI * 2), rr(-0.35, 0.35));
          o3.scale.set(1, rr(0.2, hmax) * (1 - d / spread * 0.5), 1);
          o3.updateMatrix(); grass.setMatrixAt(count, o3.matrix);
          grass.setColorAt(count, gc.copy(pal.grass).lerp(pal.grassDeep, rnd()));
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
      grass.count = count;
      grass.receiveShadow = true;
      k.object(grass);

      /* ---------- Wild flowers in drifts, and ivy down the walls ---------- */
      var PETALS = [pal.gardenPetalSun, pal.gardenPetalRose, pal.gardenPetalMoon, pal.gardenPetalDusk];
      var N_FL = 260, fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), N_FL), fi = 0;
      var stems = [];
      for (j = 0; j < 30 && fi < N_FL; j++) {
        var du = rr(P_END + 0.7, C_END - 0.7), dv = rr(-C_HW + 0.7, C_HW - 0.7), colr = PETALS[Math.floor(rnd() * PETALS.length)];
        for (var q = 0; q < 12 && fi < N_FL; q++) {
          var fu = du + rr(-0.8, 0.8), fv = dv + rr(-0.8, 0.8), fh = rr(0.16, 0.36);
          if (Math.abs(fv) > C_HW - 0.2 || fu < P_END + 0.2 || fu > C_END - 0.2 || !clear(fu, fv, 0.12)) continue;
          o3.position.copy(W(fu, fv, fh)); o3.rotation.set(rr(0, 3), rr(0, 3), 0); o3.scale.set(1, 0.6, 1);
          o3.updateMatrix(); fl.setMatrixAt(fi, o3.matrix); fl.setColorAt(fi, colr); fi++;
          var st = new THREE.CylinderGeometry(0.008, 0.008, fh, 3); st.translate(fv, fh / 2, -fu); stems.push(st);
        }
      }
      fl.count = fi; fl.receiveShadow = true;
      k.object(fl);
      stems.forEach(function (st) { k.add(st, mat.vine, { shadow: false }); });

      // ivy hangs from a wall's top down its inner face: [wall (built), where along it]
      var ivyRuns = [['nw', 23.9], ['nw', 31.2], ['nw', 33.3], ['nw', 34.7], ['se', 21.6], ['se', 25.2], ['se', 26.8], ['se', 29.3], ['se', 32.5], ['se', 34.4],
        ['sw', -5.6], ['sw', -3.4], ['sw', 2.9], ['sw', 5.8], ['neA', -5.2], ['neA', -3.2], ['pA', 18.6], ['pB', 19.6], ['pB', 17.3]].map(function (r) {
        var w = built[r[0]], top = w.ts.filter(function (s) { return r[1] >= s[0] && r[1] < s[1]; })[0];
        return [w.across, w.face, r[1], top ? top[2] : 3, w.inward];
      });
      var LEAVES = 16, leaf = new THREE.IcosahedronGeometry(0.2, 0);
      ivyRuns.forEach(function (r) {
        var inward = r[4], len = rr(1.2, Math.max(1.4, r[3] - 0.7));
        for (var n = 0; n < LEAVES; n++) {
          var t = n / (LEAVES - 1), along = r[2] + rr(-0.55, 0.55) * (0.4 + t * 0.6), off = r[1] + inward * rr(0.03, 0.14), y = r[3] + 0.1 - t * len + rr(-0.12, 0.12);
          var ls = rr(0.7, 1.35) * (1 - t * 0.35), g = leaf.clone();
          g.rotateX(rr(0, 3)); g.rotateY(rr(0, 3)); g.scale(ls, ls * 0.55, ls);
          if (r[0] === 'u') g.translate(off, y, -along); else g.translate(along, y, -off);
          k.add(g, mat.vine, { shadow: false });
        }
      });

      /* ---------- Butterflies over the lawn (still, wings half open, under reduced motion): one mesh, a wing an instance ---------- */
      // they keep to the far corners, out of the exhibits' views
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
      ctx.time(function (night, tint) { wings.material.color.copy(tint); });   // unlit: at night they take the sky light's tone, like the lawn under them
    }
  });
})();
