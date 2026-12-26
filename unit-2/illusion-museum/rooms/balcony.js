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
   floor: 6.4 tells "you're in" which of the two rooms you stand in (their outlines overlap).
   Where to change what: the deck, DECK; the balustrade, RAIL. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var R = 15;                                                       // the rotunda's wall (rooms/hub.js)
  var DECK = { r0: 11.4, a0: 13.5, a1: 76.5, y: 6.4, thick: 0.3 };  // y matches the hub's upper door and the stair's
  var RAIL = { h: 1.05, w: 0.22, piers: 5 };
  var DOOR_W = 2.4, DRUM_T = 1.2;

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
    fox: { here: 'You can see the whole rotunda from up here.' },
    air: 0.5,
    sub: 'up the spiral stair',
    order: 10,
    kind: 'upper',
    bearing: 45,
    floor: DECK.y,
    portals: [{ to: 'hub', at: 9.6, w: 23.2, y: -40, h: 53 }],   // the chord just inside the deck, right across the rotunda (header)
    outline: outline,
    // just out of the stair's door, looking across the rotunda, so the camera has the doorway behind it for room
    warps: [{ id: 'balcony', name: 'Balcony', at: at(13.3, 45, DECK.y), facing: 225, stone: at(12.3, 39.5, DECK.y) }],

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, mat = k.mat, C = M.collision, V3 = THREE.Vector3;
      var NO = { shadow: false };

      // a piece of a ring about the rotunda's centre: radii r0…r1, bearings a0…a1, heights y0…y1 (world coordinates)
      function sector(r0, r1, a0, a1, y0, y1, material, topMat) {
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
        k.addWorld(geo(pos, nor), material, NO);
        if (topMat) k.addWorld(geo(top, topN), topMat, NO);
      }
      // a box standing r out at bearing a: w along the wall, d deep, from y0 to y1; with its collision shape if asked
      function block(r, a, w, d, y0, y1, material, collide) {
        var o = new V3(Math.sin(a * D2R), 0, -Math.cos(a * D2R)), t = new V3(Math.cos(a * D2R), 0, Math.sin(a * D2R)), c = new V3(o.x * r, (y0 + y1) / 2, o.z * r);
        if (material) {
          var g = new THREE.BoxGeometry(w, y1 - y0, d);
          k.metreUVs(g);
          g.applyMatrix4(new THREE.Matrix4().makeBasis(t, new V3(0, 1, 0), o.clone().negate()).setPosition(c));
          k.addWorld(g, material, NO);
        }
        if (collide) ctx.collide(new C.Box(c, t, new V3(0, 1, 0), o.clone().negate(), new V3(w / 2, (y1 - y0) / 2, d / 2)));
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
      var rm = r0 + RAIL.w / 2, span = (a1 - a0) / (RAIL.piers - 1), i;
      sector(r0, r0 + RAIL.w, a0, a1, y, y + 0.1, mat.stoneDark);
      sector(r0 - 0.03, r0 + RAIL.w + 0.03, a0, a1, y + RAIL.h - 0.13, y + RAIL.h, mat.stoneDark);
      for (i = 0; i < RAIL.piers; i++) {
        var pa = a0 + span * i, inset = i === 0 ? 0.9 : i === RAIL.piers - 1 ? -0.9 : 0;   // the end piers stand just inside the end walls
        block(rm, pa + inset, 0.34, 0.34, y, y + RAIL.h + 0.08, mat.stone);
        block(rm, pa + inset, 0.42, 0.42, y + RAIL.h + 0.08, y + RAIL.h + 0.16, mat.stoneDark);
      }
      var step = 0.26 / rm / D2R;   // a baluster every 26 cm
      for (a = a0 + step; a < a1 - step / 2; a += step) block(rm, a, 0.11, 0.11, y + 0.1, y + RAIL.h - 0.13, mat.stone);
      for (a = a0 + 1; a < a1; a += 2) block(rm, a, 2 * rm * Math.tan(1.05 * D2R), RAIL.w, y, y + RAIL.h, null, true);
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
