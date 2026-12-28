/* Room: the balcony (kind "upper"). Registers with APPSYCH_MUSEUM (format: registry.js).
   A curved stone deck inside the rotunda, 6.4 m up along the north-east wall, from the column beside
   the north arch to the column beside the east arch (bearings 13.5° to 76.5°: its ends die into those
   two columns) and 3.6 m deep. Two more of the rotunda's columns pass up through it (the hub builds
   them and their collision), a balustrade runs along its edge, and its only door, in the middle of its
   wall, is the upper door of the spiral stair (rooms/spiral-stair.js; the hub cuts it: rooms/hub.js,
   OPENINGS). Its warp point is the other way up (it lands you just outside that door). From it you look
   down on the rotunda: the moon circle, the ruins and the sunlit path, with the hole in the dome right
   overhead.
   The two niches behind it (NNE and ENE) reach 1.3 m above the deck; a slab in each carries the
   deck's floor into them, so from the balcony they are low alcoves and from below their ceilings.
   Sight (engine/sight.js): the balcony is part of the rotunda's own space, in view from
   everywhere in it, so its portal is the whole cross-section of the rotunda along the chord
   just inside the deck (9.6 m out along bearing 45, reaching far below the floor, for a camera
   in the stair looking steeply down through the door): every line of sight from the rest of the rotunda
   to the deck crosses it. A camera beyond that chord is either over the outline below or within
   sight.js's NEAR of it; that is why the outline runs 1.5° past each end of the deck (to the
   columns' middles) and takes in the door's threshold through the drum. Nothing here casts the
   sun's shadow: the sun comes in over it and lands far from it, so it is never lit.
   The balustrade has an opening (OPEN) where the bridge starts (exhibits/broken-bridge.js), once that is registered. A piece of
   balustrade in two halves closes it; rail.open() sends each half along the curve into the balustrade beside it by a whole
   number of balusters, so that it ends exactly on what is there, and it's then taken away. It opens for good.
   floor: 6.4 tells "you're in" which of the two rooms you stand in (their outlines overlap).
   Where to change what: the deck, DECK; the balustrade, RAIL; the opening in it, OPEN. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var R = 15;                                                       // the rotunda's wall (rooms/hub.js)
  var DECK = { r0: 11.4, a0: 13.5, a1: 76.5, y: 6.4, thick: 0.3 };  // y matches the hub's upper door and the stair's
  var RAIL = { h: 1.05, w: 0.22, piers: 5 };
  var DOOR_W = 2.4, DRUM_T = 1.2;
  var RM = DECK.r0 + RAIL.w / 2, STEP = 0.26 / RM / D2R;            // the balustrade's middle, and a baluster every 26 cm (degrees)
  // the opening, between balusters: from the middle of the gap after baluster `from`, `left` balusters wide on one side of where it
  // parts and `right` on the other; and how long it takes to open (s)
  var OPEN = { from: 37, left: 4, right: 3, time: 1.3 };
  function edge(n) { return DECK.a0 + STEP * (n + 0.5); }
  OPEN.a0 = edge(OPEN.from); OPEN.part = edge(OPEN.from + OPEN.left); OPEN.a1 = edge(OPEN.from + OPEN.left + OPEN.right);
  var leaves = null;   // the closed opening, once built: { shapes, to(k), at (how far open, 0 to 1), want }

  function at(r, a, y) { return [r * Math.sin(a * D2R), y, -r * Math.cos(a * D2R)]; }
  function flat(r, a) { return [+(r * Math.sin(a * D2R)).toFixed(2), +(-r * Math.cos(a * D2R)).toFixed(2)]; }
  var F = M.frame(45);
  var outline = (function () {
    var pts = [], a;
    for (a = DECK.a0 - 1.5; a <= DECK.a1 + 1.5 + 1e-6; a += 3) pts.push(flat(R, a));
    for (a = DECK.a1 + 1.5; a >= DECK.a0 - 1.5 - 1e-6; a -= 3) pts.push(flat(DECK.r0 - 0.1, a));
    return [pts, [F.at(R - 0.3, -DOOR_W / 2), F.at(R + DRUM_T, -DOOR_W / 2), F.at(R + DRUM_T, DOOR_W / 2), F.at(R - 0.3, DOOR_W / 2)]];
  })();

  M.room({
    id: 'balcony',
    name: 'Balcony',
    fox: { here: 'You can see the whole rotunda from up here.', to: 'up on the balcony' },
    air: 0.5,
    sub: 'up the spiral stair',
    order: 10,
    kind: 'upper',
    bearing: 45,
    floor: DECK.y,
    portals: [{ to: 'hub', at: 9.6, w: 23.2, y: -40, h: 53 }],   // the chord just inside the deck, right across the rotunda (header)
    outline: outline,
    // the opening in the balustrade: its middle (a bearing), the deck's edge there, open(now) (now: at once, with no slide) and isOpen()
    rail: { middle: (OPEN.a0 + OPEN.a1) / 2, r: DECK.r0, open: function (now) { if (!leaves) return; leaves.want = 1; if (now) leaves.to(1); }, isOpen: function () { return !leaves || leaves.at >= 1; } },
    // just out of the stair's door, looking across the rotunda, so the camera has the doorway behind it for room
    warps: [{ id: 'balcony', name: 'Balcony', at: at(13.3, 45, DECK.y), facing: 225, stone: at(12.3, 39.5, DECK.y) }],

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, mat = k.mat, C = M.collision, V3 = THREE.Vector3;
      var NO = { shadow: false };

      // a piece of a ring about the rotunda's centre: radii r0…r1, bearings a0…a1, heights y0…y1 (world coordinates)
      function sector(r0, r1, a0, a1, y0, y1, material, topMat) {
        k.addWorld(ring(r0, r1, a0, a1, y0, y1, topMat), material, NO);
        if (topMat) k.addWorld(topOf, topMat, NO);
      }
      var topOf = null;   // the last ring's top, when it has a material of its own
      function ring(r0, r1, a0, a1, y0, y1, topMat) {
        var segs = Math.max(1, Math.ceil((a1 - a0) / 2)), pos = [], nor = [], top = [], topN = [];
        function quad(p, n, into, intoN) {
          [0, 1, 2, 0, 2, 3].forEach(function (j) { into.push(p[j][0], p[j][1], p[j][2]); intoN.push(n[0], n[1], n[2]); });
        }
        for (var i = 0; i < segs; i++) {
          var a = a0 + (a1 - a0) * i / segs, b = a0 + (a1 - a0) * (i + 1) / segs, am = (a + b) / 2 * D2R, o = [Math.sin(am), 0, -Math.cos(am)];
          quad([at(r0, a, y1), at(r0, b, y1), at(r1, b, y1), at(r1, a, y1)], [0, 1, 0], topMat ? top : pos, topMat ? topN : nor);
          quad([at(r0, a, y0), at(r1, a, y0), at(r1, b, y0), at(r0, b, y0)], [0, -1, 0], pos, nor);
          quad([at(r1, a, y0), at(r1, a, y1), at(r1, b, y1), at(r1, b, y0)], o, pos, nor);
          quad([at(r0, a, y0), at(r0, b, y0), at(r0, b, y1), at(r0, a, y1)], [-o[0], 0, -o[2]], pos, nor);
        }
        var ta = a0 * D2R, tb = a1 * D2R;
        quad([at(r0, a0, y0), at(r0, a0, y1), at(r1, a0, y1), at(r1, a0, y0)], [-Math.cos(ta), 0, -Math.sin(ta)], pos, nor);
        quad([at(r0, a1, y0), at(r1, a1, y0), at(r1, a1, y1), at(r0, a1, y1)], [Math.cos(tb), 0, Math.sin(tb)], pos, nor);
        function geo(p, n) {
          var g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
          return k.metreUVs(g);
        }
        topOf = topMat ? geo(top, topN) : null;
        return geo(pos, nor);
      }
      // a box standing r out at bearing a: w along the wall, d deep, from y0 to y1; with its collision shape if asked
      function block(r, a, w, d, y0, y1, material, collide, into) {
        var o = new V3(Math.sin(a * D2R), 0, -Math.cos(a * D2R)), t = new V3(Math.cos(a * D2R), 0, Math.sin(a * D2R)), c = new V3(o.x * r, (y0 + y1) / 2, o.z * r);
        var shape = collide ? ctx.collide(new C.Box(c, t, new V3(0, 1, 0), o.clone().negate(), new V3(w / 2, (y1 - y0) / 2, d / 2))) : null;
        if (material || into) {
          var g = new THREE.BoxGeometry(w, y1 - y0, d);
          k.metreUVs(g);
          g.applyMatrix4(new THREE.Matrix4().makeBasis(t, new V3(0, 1, 0), o.clone().negate()).setPosition(c));
          if (into) into(g); else k.addWorld(g, material, NO);
        }
        return shape;
      }

      /* ---------- The deck: a slab from the edge to the wall, its floor the rotunda's slabs, a darker band along its edge ---------- */
      var y = DECK.y, a0 = DECK.a0, a1 = DECK.a1, r0 = DECK.r0;
      sector(r0, R + 0.05, a0, a1, y - DECK.thick, y, mat.stone, mat.floor);
      sector(r0 - 0.08, r0 + 0.02, a0, a1, y - DECK.thick - 0.14, y + 0.02, mat.stoneDark);
      for (var a = a0 + 1; a < a1; a += 2) block((r0 + R) / 2, a, 2 * R * Math.tan(1.05 * D2R), R - r0, y - DECK.thick, y, null, true);
      // the two niches behind it: the deck's floor carried into each (header)
      [22.5, 67.5].forEach(function (b) { block(R + 0.56, b, 2.4, 1.12, y - DECK.thick, y, mat.stone); });
      [22.5, 67.5].forEach(function (b) {
        var g = new THREE.PlaneGeometry(2.4, 1.12); g.rotateX(-Math.PI / 2); g.translate(0, y + 0.002, -(R + 0.56)); g.rotateY(-b * D2R);
        k.addWorld(k.metreUVs(g), mat.floor, NO);
      });

      /* ---------- The balustrade: a kerb, square balusters and a rail between piers, and a low wall across each end ---------- */
      var rm = RM, span = (a1 - a0) / (RAIL.piers - 1), i;
      var bridge = M.getExhibit('broken-bridge'), gap = !!bridge && !bridge._bad;   // (without the bridge the balustrade has no opening)
      // the kerb and the rail over a stretch of it, then its balusters (the n-th from the end by the north arch)
      function run(b0, b1, into) {
        [[r0, r0 + RAIL.w, y, y + 0.1], [r0 - 0.03, r0 + RAIL.w + 0.03, y + RAIL.h - 0.13, y + RAIL.h]].forEach(function (s) {
          if (into) into(ring(s[0], s[1], b0, b1, s[2], s[3]), mat.stoneDark); else sector(s[0], s[1], b0, b1, s[2], s[3], mat.stoneDark);
        });
        for (var n = 1; a0 + STEP * n < a1 - STEP / 2; n++) {
          var b = a0 + STEP * n;
          if (b > b0 && b < b1) block(rm, b, 0.11, 0.11, y + 0.1, y + RAIL.h - 0.13, mat.stone, false, into && function (g) { into(g, mat.stone); });
        }
      }
      (gap ? [[a0, OPEN.a0], [OPEN.a1, a1]] : [[a0, a1]]).forEach(function (s) { run(s[0], s[1]); });
      for (i = 0; i < RAIL.piers; i++) {
        var pa = a0 + span * i, inset = i === 0 ? 0.9 : i === RAIL.piers - 1 ? -0.9 : 0;   // the end piers stand just inside the end walls
        block(rm, pa + inset, 0.34, 0.34, y, y + RAIL.h + 0.08, mat.stone);
        block(rm, pa + inset, 0.42, 0.42, y + RAIL.h + 0.08, y + RAIL.h + 0.16, mat.stoneDark);
      }
      // what stops you: a box every 2 degrees or so, over the opening too while it's closed
      function stop(b0, b1) {
        var n = Math.ceil((b1 - b0) / 2 - 1e-6), w = (b1 - b0) / n, out = [];
        for (var j = 0; j < n; j++) out.push(block(rm, b0 + (j + 0.5) * w, 2 * rm * Math.tan((w / 2 + 0.05) * D2R), RAIL.w, y, y + RAIL.h, null, true));
        return out;
      }
      if (!gap) stop(a0, a1);
      else {
        stop(a0, OPEN.a0); stop(OPEN.a1, a1);
        // the opening's two halves: one mesh in the stones' colours, its vertices turned about the rotunda's middle as it opens
        var halves = [[OPEN.a0, OPEN.part, -OPEN.left], [OPEN.part, OPEN.a1, OPEN.right]], parts = [], ends = [], count = 0;
        halves.forEach(function (h) {
          run(h[0], h[1], function (g, m) {
            if (g.index) g = g.toNonIndexed();
            g.deleteAttribute('uv');
            var c = new Float32Array(g.attributes.position.count * 3);
            for (var q = 0; q < c.length; q += 3) m.color.toArray(c, q);
            g.setAttribute('color', new THREE.BufferAttribute(c, 3));
            parts.push(g); count += g.attributes.position.count;
          });
          ends.push(count);
        });
        var geoL = THREE.mergeGeometries(parts, false), P = geoL.attributes.position, home = P.array.slice();
        var mesh = new THREE.Mesh(geoL, new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.name = 'balcony-rail'; mesh.receiveShadow = true;
        mesh.userData.inner = true;   // (nothing of it shows from outside the rotunda: engine/sight.js)
        k.object(mesh);
        leaves = { shapes: stop(OPEN.a0, OPEN.a1), at: 0, want: 0, to: function (e) {
          leaves.at = e;
          for (var q = 0; q < P.count; q++) {
            var t = halves[q < ends[0] ? 0 : 1][2] * STEP * D2R * e, x = home[q * 3], z = home[q * 3 + 2], c = Math.cos(t), s = Math.sin(t);
            P.setXYZ(q, x * c - z * s, home[q * 3 + 1], x * s + z * c);
          }
          P.needsUpdate = true;
          if (e >= 1) mesh.removeFromParent();   // (not only hidden: engine/sight.js shows and hides an inner piece itself)
          leaves.shapes.forEach(function (b) { b.off = e >= 1; });
        } };
        var run0 = 0;   // seconds into opening
        ctx.watch(function (dt) {
          if (leaves.at >= leaves.want) return;
          run0 += dt;
          var q = ctx.reduced() ? 1 : Math.min(1, run0 / OPEN.time);
          leaves.to(q * q * (3 - 2 * q));
        });
      }
      [a0, a1].forEach(function (ea) {
        var o = new V3(Math.sin(ea * D2R), 0, -Math.cos(ea * D2R)), t = new V3(Math.cos(ea * D2R), 0, Math.sin(ea * D2R)), len = R - r0;
        var c = new V3(o.x * (r0 + R) / 2, y + RAIL.h / 2, o.z * (r0 + R) / 2);
        var g = new THREE.BoxGeometry(len, RAIL.h, 0.2);
        k.metreUVs(g);
        g.applyMatrix4(new THREE.Matrix4().makeBasis(o, new V3(0, 1, 0), t).setPosition(c));
        k.addWorld(g, mat.stone, NO);
        var cop = new THREE.BoxGeometry(len, 0.08, 0.28);
        cop.applyMatrix4(new THREE.Matrix4().makeBasis(o, new V3(0, 1, 0), t).setPosition(c.clone().setY(y + RAIL.h + 0.04)));
        k.addWorld(cop, mat.stoneDark, NO);
        ctx.collide(new C.Box(c, o, new V3(0, 1, 0), t, new V3(len / 2, RAIL.h / 2, 0.1)));
      });
    }
  });
})();
