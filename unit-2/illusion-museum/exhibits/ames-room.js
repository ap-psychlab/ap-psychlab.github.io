/* Exhibit: the Ames room (full size), behind the right-hand wall of the Expectations wing's
   bay 2 (rooms/expectations.js gives the wall its peephole and a low door). Registers with
   APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Through the peephole you see an ordinary rectangular room with a checkered floor, two windows
   and two identical statues, one in each back corner: one looks like a giant, the other tiny.
   The real room is the ordinary one ("the virtual room": 4.4 m wide, 4.4 m deep, 3.2 m high,
   with the peephole in the middle of its front wall at 1.6 m) pushed along the lines of sight
   from the peephole by a map that keeps every line of sight and turns planes into planes:
     real = virtual / (1 + A · l)   (eye-relative; l is the virtual distance across, along u)
   so from the peephole every corner, tile edge and window lands exactly where the virtual room's
   would, while the real back wall runs away at a slant: its deep corner (6.6 m away; on the
   right as you look through) is twice as far as the other (3.3 m), and the floor and ceiling
   slope (the floor 13.6°, rising toward the near corner; the ceiling falling). The two statues are the same real size, standing where the
   virtual room's back corners would put them, so the far one makes the smaller image.
   Everything painted is drawn unlit, with its shading baked in the virtual room's terms (vertex
   colours), so no lamp gives the shape away; the statues' shading is baked the same way, facing
   the peephole, so both look alike. Every surface faces into the room (front faces only), so the
   From above view sees in, as into a doll's house.
   Why it's made this way: one map from the peephole (not modelled corner by corner) lines up
   everything exactly, and its strength is one number, A. Unlit with baked shading because a lamp
   would shade the slanted walls differently and give the shape away (and a point light would dim
   the far statue); one lamp light inside lights only you and the fox. The floor slopes because
   real Ames rooms' floors do, and standing beside the two equal statues is the strongest reveal.
   From above draws the room alone (the view's alone) against the dark gallery: drawn in place,
   the wing's walls and vaults filled the picture. See it's hfov keeps both back corners on a
   phone held upright. The painted cells are cut along every edge (paint()) rather than drawn
   over each other, and the checkerboard is real quads (a texture on the slanted floor would warp
   from the peephole); triangles are wound to face the room's middle (tri()); the painted front
   wall sits 2 cm inside the wall, behind the near plane at the peephole. The material is
   MeshBasicMaterial with vertex colours, tone-mapped like the rest. The nave-side frames round
   the peephole and door are marked userData.notAlone, so From above leaves them out.
   Walking in: the low door's threshold step (0.27 m) up to the sloping floor; collision slabs
   behind the floor, ceiling and walls, and a cylinder round each statue.
   Reveal it: From above (an orbit), Side by side, and walking in through the low door: the two
   statues are the same size. Coordinates below are the wing's frame before its roll (kit.js,
   FRAME-LOCAL: x = v, y up from the floor, z = −u); ctx.kit and roomFrame() roll them. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RF = M.roomFrame('expectations');
  if (!RF) return;
  // the peephole (the eye) in the wing's frame: u along the wing, v out from the nave wall's room side, y up
  var EYE = { u: 56.6, v: 3.5, y: 1.6 };
  var HW = 2.2, D = 4.4, YF = 1.6, YC = 1.6;   // the virtual room: half its width, its depth, the floor below and ceiling above the eye
  var A = 1 / (3 * HW);                          // the map's strength: the left back corner twice as far as the right one
  var STATUES = [[-1.75, 3.7], [1.75, 3.7]];     // where they stand in the virtual room: [across, deep]

  // a point of the virtual room (l across, y up from the eye, d away from the eye) → the real room, frame-local
  function mapV(l, y, d) { var s = 1 / (1 + A * l); return [EYE.v + d * s, EYE.y + y * s, -(EYE.u + l * s)]; }
  // a real point given eye-relative (l', y', d') → frame-local
  function real(l, y, d) { return [EYE.v + d, EYE.y + y, -(EYE.u + l)]; }
  function wp(l, y, d) { var p = mapV(l, y, d); return RF.point(-p[2], p[0], p[1]); }   // a virtual point → world [x, y, z]

  // See it looks a little below level, so the statues' feet and the back wall's top both show
  var SEE_EYE = RF.point(EYE.u, EYE.v, EYE.y), SEE_LOOK = wp(0, -0.4, D);
  // From above: over the nave, toward the deep corner's side, so the slanted back wall's height shows
  var ABOVE_LOOK = RF.point(55.8, 6.6, 0.6), ABOVE_EYE = RF.point(53.4, 1.2, 8.6);

  M.exhibit({
    id: 'ames-room',
    title: 'Ames room',
    room: 'expectations',
    kind: 'full',
    ring: { at: RF.point(EYE.u, 2.4, 0), facing: 0 },   // in the nave at the peephole, facing it (your right: world north)
    terms: ['top-down-processing', 'schema', 'perceptual-constancy', 'relative-size', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.A.2', '2.1.B.2', '2.1.B.3'],
    placard: {
      saw: 'Through the peephole: an ordinary room with a checkered floor and two windows, and two statues, one in each back corner. One looks like a giant; the other looks tiny.',
      why: 'The room isn’t the shape it seems. Its back wall runs away from you at a slant, so its right corner is twice as far from the peephole as its left corner, and the floor and ceiling slope. Every corner, window and floor tile was placed so that, from the peephole and only from there, it lands exactly where it would in an ordinary rectangular room. The two statues are the same size; the far one simply makes a smaller image on your retina.\n\nYou know what rooms are like (a schema): floors are level, walls meet at right angles, and both back corners are the same distance away. Top-down processing applies that knowledge, so you see both statues at the same distance, and then relative size says one must be much smaller. Perceptual constancy usually keeps a far-away person looking normal-sized, but it depends on judging the distance correctly, and here the room’s linear perspective was built to agree with the wrong answer. A single eye at a peephole gets no other clue.',
      tryThis: 'Look From above to see the room’s real shape. Then go Back and walk in through the low door beside the peephole: stand next to each statue and see that they’re the same size.'
    },
    views: [
      { id: 'see', label: 'See it', eye: SEE_EYE, look: SEE_LOOK, fov: 54, hfov: 62 },   // hfov: both back corners, on a phone too
      { id: 'above', label: 'From above', eye: ABOVE_EYE, look: ABOVE_LOOK, fov: 50, orbit: { pitch: [30, 85] }, alone: true },
      { id: 'both', label: 'Side by side', split: ['see', 'above'] }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, pal = ctx.pal, C = M.collision, V3 = THREE.Vector3;
      var pos = [], col = [];
      var inner = new V3().fromArray(mapV(0, 0, D / 2));   // inside the room: every surface faces this way
      var _a = new V3(), _b = new V3(), _c = new V3(), _n = new V3(), _m = new V3();
      function shade(c, f) { return [c.r * f, c.g * f, c.b * f]; }
      // a triangle facing into the room (its winding flipped if need be), with a colour per corner
      function tri(a, b, c, ca, cb, cc) {
        _a.fromArray(a); _b.fromArray(b); _c.fromArray(c);
        _n.subVectors(_b, _a).cross(_m.subVectors(_c, _a));
        _m.copy(_a).add(_b).add(_c).multiplyScalar(1 / 3).sub(inner).negate();
        if (_n.dot(_m) < 0) { var t = b; b = c; c = t; var tc = cb; cb = cc; cc = tc; }
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
      }
      function quad(p, c) { tri(p[0], p[1], p[2], c[0], c[1], c[2]); tri(p[0], p[2], p[3], c[0], c[2], c[3]); }

      /* Paint a wall of the virtual room: plane(u, w) → [l, y, d]; a base colour and rectangles
         painted over it in order ({ u0, u1, w0, w1, color }), cut into cells along every edge so
         nothing overlaps; lit(u, w) is the baked light, a factor on the colour */
      function paint(plane, u0, u1, w0, w1, base, rects, lit) {
        var us = [u0, u1], ws = [w0, w1];
        rects.forEach(function (r) { us.push(r.u0, r.u1); ws.push(r.w0, r.w1); });
        function uniq(a, lo, hi) { return a.filter(function (x) { return x >= lo && x <= hi; }).sort(function (x, y) { return x - y; }).filter(function (x, i, arr) { return !i || x - arr[i - 1] > 1e-6; }); }
        us = uniq(us, u0, u1); ws = uniq(ws, w0, w1);
        for (var i = 0; i < us.length - 1; i++) for (var j = 0; j < ws.length - 1; j++) {
          var cu = (us[i] + us[i + 1]) / 2, cw = (ws[j] + ws[j + 1]) / 2, c = base;
          rects.forEach(function (r) { if (cu > r.u0 && cu < r.u1 && cw > r.w0 && cw < r.w1) c = r.color; });
          if (!c) continue;   // a hole
          var cs = [[us[i], ws[j]], [us[i + 1], ws[j]], [us[i + 1], ws[j + 1]], [us[i], ws[j + 1]]];
          quad(cs.map(function (q) { var v = plane(q[0], q[1]); return mapV(v[0], v[1], v[2]); }),
            cs.map(function (q) { return shade(c, lit(q[0], q[1])); }));
        }
      }
      var WALL = pal.amesWall, WAIN = pal.amesWall.clone().multiplyScalar(0.86), TRIM = pal.amesTrim, SKY = pal.amesWindow;
      // the trims every wall has (w is height from the eye): skirting, the wainscot under a dado rail, a picture rail
      function trims() {
        return [
          { u0: -99, u1: 99, w0: -YF, w1: -0.6, color: WAIN },
          { u0: -99, u1: 99, w0: -YF, w1: -YF + 0.14, color: TRIM },
          { u0: -99, u1: 99, w0: -0.63, w1: -0.57, color: TRIM },
          { u0: -99, u1: 99, w0: YC - 0.3, w1: YC - 0.25, color: TRIM }
        ];
      }
      // a window: a frame, four panes and the bars between them (sky painted lighter toward the top)
      function windowAt(list, c, wdt, w0, w1) {
        var f = 0.07, b = 0.025, mu = c, mw = (w0 + w1) / 2;
        list.push({ u0: c - wdt / 2, u1: c + wdt / 2, w0: w0, w1: w1, color: TRIM });
        [[c - wdt / 2 + f, mu - b, w0 + f, mw - b], [mu + b, c + wdt / 2 - f, w0 + f, mw - b], [c - wdt / 2 + f, mu - b, mw + b, w1 - f], [mu + b, c + wdt / 2 - f, mw + b, w1 - f]]
          .forEach(function (q) { list.push({ u0: q[0], u1: q[1], w0: q[2], w1: q[3], color: SKY, sky: true }); });
        return list;
      }
      var H = YF + YC;
      function wallLit(u, w, depthU) { return 0.84 + 0.13 * (w + YF) / H + (depthU == null ? 0.03 : 0.05 * (1 - depthU / D)); }
      // back wall (u across, w up), left and right walls (u away from you, w up)
      paint(function (u, w) { return [u, w, D]; }, -HW, HW, -YF, YC, WALL, windowAt(windowAt(trims(), -1.1, 1.0, -0.35, 0.95), 1.1, 1.0, -0.35, 0.95), function (u, w) { return wallLit(u, w) + 0.02; });
      [-1, 1].forEach(function (s) {
        paint(function (u, w) { return [s * HW, w, u]; }, 0, D, -YF, YC, WALL, windowAt(trims(), 2.2, 1.0, -0.35, 0.95), function (u, w) { return wallLit(u, w, u); });
      });
      // the ceiling, with a border
      var CEIL = pal.amesCeil;
      paint(function (u, w) { return [u, YC, w]; }, -HW, HW, 0, D, CEIL,
        [{ u0: -HW, u1: -HW + 0.14, w0: 0, w1: D, color: TRIM }, { u0: HW - 0.14, u1: HW, w0: 0, w1: D, color: TRIM }, { u0: -HW, u1: HW, w0: D - 0.14, w1: D, color: TRIM }],
        function (u, w) { return 0.9 + 0.04 * (1 - w / D); });
      // the floor: a checkerboard, 8 × 8 tiles, a little darker toward the back
      var N = 8, ts = 2 * HW / N, td = D / N;
      for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
        var c = (i + j) % 2 ? pal.amesTileB : pal.amesTileA, l0 = -HW + i * ts, d0 = j * td;
        var cs = [[l0, d0], [l0 + ts, d0], [l0 + ts, d0 + td], [l0, d0 + td]];
        quad(cs.map(function (q) { return mapV(q[0], -YF, q[1]); }), cs.map(function (q) { return shade(c, 0.86 + 0.14 * (1 - q[1] / D)); }));
      }
      // the front wall (only seen from inside the room), painted on the real wall's plane, with
      // the peephole and the door left open
      (function () {
        var Lr = -HW * 1.5, Rr = HW * 0.75, dF = 0.02;   // its real ends (the virtual room's front corners pushed along the map)
        function fl(l) { return -YF * (1 - A * l); } function ce(l) { return YC * (1 - A * l); }
        var DOOR = [57.25 - EYE.u, 58.15 - EYE.u, 2.3 - EYE.y], PEEP = [-0.12, 0.12, -0.12, 0.12];
        var wc = shade(WALL, 0.82);
        function strip(la, lb, ya, yb) {   // real l from la to lb; heights from ya(l) to yb(l)
          quad([real(la, ya(la), dF), real(lb, ya(lb), dF), real(lb, yb(lb), dF), real(la, yb(la), dF)], [wc, wc, wc, wc]);
        }
        function k0(v) { return function () { return v; }; }
        strip(Lr, PEEP[0], fl, ce);
        strip(PEEP[0], PEEP[1], fl, k0(PEEP[2])); strip(PEEP[0], PEEP[1], k0(PEEP[3]), ce);
        strip(PEEP[1], DOOR[0], fl, ce);
        strip(DOOR[0], DOOR[1], k0(DOOR[2]), ce);
        strip(DOOR[1], Rr, fl, ce);
      })();

      /* The two statues: the same model, standing where the virtual room's back corners put
         them, each turned to face the peephole; their shading baked as if lit from the front */
      var model = (function () {
        var parts = [];
        var plinth = new THREE.BoxGeometry(0.5, 0.4, 0.5); plinth.translate(0, 0.05, 0); parts.push(plinth.toNonIndexed());
        var prof = [[0.001, 0], [0.24, 0], [0.25, 0.05], [0.2, 0.45], [0.16, 0.8], [0.17, 1.0], [0.21, 1.1], [0.19, 1.16], [0.09, 1.2], [0.001, 1.21]]
          .map(function (q) { return new THREE.Vector2(q[0], q[1]); });
        var body = new THREE.LatheGeometry(prof, 24); body.translate(0, 0.25, 0); parts.push(body.toNonIndexed());
        var head = new THREE.SphereGeometry(0.12, 18, 12); head.scale(1, 1.12, 1); head.translate(0, 0.25 + 1.33, 0); parts.push(head.toNonIndexed());
        var hood = new THREE.SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.62); hood.rotateX(-0.35); hood.translate(0, 0.25 + 1.36, -0.03); parts.push(hood.toNonIndexed());
        parts.forEach(function (g) { g.deleteAttribute('uv'); });   // each keeps its own smooth normals
        return THREE.mergeGeometries(parts, false);
      })();
      var LIGHT = new V3(-0.45, 0.75, 0.9).normalize(), STONE = pal.amesStatue;
      var statueSpots = [];
      STATUES.forEach(function (sv) {
        var p = new V3().fromArray(mapV(sv[0], -YF, sv[1]));
        var yaw = Math.atan2(EYE.v - p.x, -EYE.u - p.z);   // turn local +z toward the peephole
        var m = new THREE.Matrix4().makeRotationY(yaw).setPosition(p), nm = new THREE.Matrix3().getNormalMatrix(m);
        var P = model.attributes.position, Nn = model.attributes.normal, v = new V3(), n = new V3();
        for (var q = 0; q < P.count; q++) {
          v.fromBufferAttribute(P, q).applyMatrix4(m); n.fromBufferAttribute(Nn, q);
          var f = 0.5 + 0.5 * Math.max(0, n.dot(LIGHT)) + 0.08 * Math.max(0, n.y);   // in the statue's own terms, so both match
          n.applyMatrix3(nm);
          pos.push(v.x, v.y, v.z); col.push(STONE.r * f, STONE.g * f, STONE.b * f);
        }
        statueSpots.push(p);
      });

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var room = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
      room.name = 'ames-room';
      k.place(room);
      // a dark base under the room, seen round it from above
      var base = new THREE.PlaneGeometry(12.5, 13); base.rotateX(-Math.PI / 2); base.translate(7.25, -0.95, -56);   // under every floor round about
      k.add(base, k.mat.stoneDark, { shadow: false });
      // a lamp in the room for you and the fox when you walk in (the room itself is unlit)
      ctx.lamp({ at: k.toWorld(5.7, 2.9, -EYE.u).toArray(), power: 5, range: 6 });

      /* Collision: slabs behind the floor, ceiling and walls, the statues, and the door's threshold */
      var F = k.F, rot = new THREE.Matrix4().extractRotation(F);
      function slab(p00, p10, p01, t) {
        var o = new V3().fromArray(p00), e1 = new V3().fromArray(p10).sub(o), e2 = new V3().fromArray(p01).sub(o);
        var n = new V3().crossVectors(e1, e2).normalize();
        if (n.dot(new V3().subVectors(inner, o)) > 0) n.negate();   // outward
        var c = o.clone().addScaledVector(e1, 0.5).addScaledVector(e2, 0.5).addScaledVector(n, t / 2);
        var h = new V3(e1.length() / 2, e2.length() / 2, t / 2);
        k.collide(new C.Box(c.applyMatrix4(F), e1.normalize().applyMatrix4(rot), e2.normalize().applyMatrix4(rot), n.applyMatrix4(rot), h));
      }
      function fl(l, d) { return real(l, -YF * (1 - A * l), d); }
      function ce(l, d) { return real(l, YC * (1 - A * l), d); }
      var L0 = -HW * 1.5 - 0.15, R0 = HW * 0.75 + 0.15, DD = D * 1.5 + 0.15;
      slab(fl(L0, -0.05), fl(R0, -0.05), fl(L0, DD), 0.3);
      slab(ce(L0, -0.05), ce(R0, -0.05), ce(L0, DD), 0.3);
      slab(real(-HW * 1.5, -2.6, -0.05), real(-HW * 1.5, -2.6, DD), real(-HW * 1.5, 2.6, -0.05), 0.3);   // left (deep) wall
      slab(real(HW * 0.75, -2.6, -0.05), real(HW * 0.75, -2.6, D * 0.75 + 0.15), real(HW * 0.75, 2.6, -0.05), 0.3);   // right wall
      (function () {   // the back wall, from its deep corner to its shallow one (a little past each)
        var a = new V3().fromArray(real(-HW * 1.5, -2.6, D * 1.5)), b = new V3().fromArray(real(HW * 0.75, -2.6, D * 0.75)), e = b.clone().sub(a).multiplyScalar(0.06);
        a.sub(e); b.add(e);
        slab(a.toArray(), b.toArray(), a.clone().setY(a.y + 5.2).toArray(), 0.3);
      })();
      statueSpots.forEach(function (p) {
        var w = new V3().copy(p).applyMatrix4(F), top = new V3(p.x, p.y + 1.85, p.z).applyMatrix4(F);
        k.collide(new C.Cyl(w.x, w.z, 0.32, Math.min(w.y, top.y), Math.max(w.y, top.y)));
      });
      k.wbox(57.25, 58.15, 3, 3.5, -0.3, 0.27, null);   // the door's threshold, a step up into the room (drawn below)

      /* The nave side: the threshold stone and a dark frame round the peephole and round the
         door. They're the wing's, not the room's, so they stay out of the From above cutaway */
      var fz = [2.95, 3.0], hallParts = [];
      function piece(u0, u1, v0, v1, y0, y1) {
        var g = new THREE.BoxGeometry(Math.abs(v1 - v0), y1 - y0, u1 - u0); g.translate((v0 + v1) / 2, (y0 + y1) / 2, -(u0 + u1) / 2);
        hallParts.push(g.toNonIndexed());
      }
      piece(57.25, 58.15, 3, 3.5, -0.3, 0.27);
      [[56.35, 56.85, 1.72, 1.85], [56.35, 56.85, 1.35, 1.48], [56.35, 56.48, 1.48, 1.72], [56.72, 56.85, 1.48, 1.72],
        [57.13, 57.25, 0, 2.42], [58.15, 58.27, 0, 2.42], [57.13, 58.27, 2.3, 2.42]].forEach(function (b) { piece(b[0], b[1], fz[0], fz[1], b[2], b[3]); });
      var frames = new THREE.Mesh(THREE.mergeGeometries(hallParts, false), k.mat.stoneDark);
      frames.name = 'ames-room-frames'; frames.receiveShadow = true;
      frames.userData.notAlone = true;
      k.place(frames);
      return {};
    }
  });
})();
