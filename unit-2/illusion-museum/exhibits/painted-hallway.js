/* Exhibit: the painted hallway (full size), on the rotunda's north-north-west niche. Registers with APPSYCH_MUSEUM (format:
   registry.js, EXHIBIT). From its ring the niche is an opening onto a long hall; from anywhere else it is paint on stone.

   The spot (EYE) is where the follow camera sits (5 m back, 16° down: engine/controller.js CAM) when the Traveler stands on
   the ring facing the niche with the camera's default tilt and zoom. Its line to the niche runs between two columns.

   The hall (hall(), below) is real geometry in a scene of its own, in metres from the foot of the opening: x to the right,
   y up, and away from you along −z. ctx.still draws it once, from the spot, through a window exactly as wide and as high as
   the niche's own opening carried down to the floor (AREA), and it's then thrown away: only the picture is kept.
   The picture is painted on the niche's back, its sides, its sill and the underside of its arch, and on the wall between the
   sill and the floor, by paint.js: one mesh. The sill and the wall below it are why it falls apart so plainly from the side.
   All the paint has the wall's own direction for its light (NORMAL), or the sill would be the brightest thing in the hall.
   GAIN is how brightly the picture answers the light round it: at night, and at Low quality, it changes as the stone does.

   Walking into it (bump(), in build()): she is thrown back a little (engine/controller.js, bump()), there's a soft knock, and a
   line says what it was; under reduced motion only the line. It happens again once she has gone back to REARM.
   The wall behind the paint is the rotunda's, collision shape and all: it's no way through, and the map doesn't show one.

   In step with rooms/hub.js: R, NICHE (the opening's width, spring and sill) and the niche's depth.
   Views: See it (the spot) and From the side. The first time From the side is opened, the picture is left alone for ALONE seconds and then
   the card says what's going on; until then its button brings the first card again. debug() gives what scripted checks need. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.paint || !M.getRoom('hub')) return;
  var D2R = Math.PI / 180, BEARING = 337.5, F = M.frame(BEARING);
  var R = 15, HALF = 1.2, SPRING = 6.5, SILL = 1.2, TOP = SPRING + HALF, BACK = 16.1;   // the wall's face, half the opening, where its arch springs, its sill, its crown, its back
  var CAM_BACK = 5 * Math.cos(16 * D2R), CAM_UP = 1.55 + 5 * Math.sin(16 * D2R);        // engine/controller.js CAM: dist, pitch, height
  var RING_U = 9, EYE_U = RING_U - CAM_BACK, D = R - EYE_U;                             // the ring, the spot, and from the spot to the wall
  var AREA = [-HALF / D, HALF / D, -CAM_UP / D, (TOP - CAM_UP) / D];
  var GAIN = 3.3, TINT = 1, PX = [608, 1952];                                         // the picture's size in pixels (as the window's shape)
  var BUMP_AT = R - 0.34, REARM = 13.9, FAST = 1.2;                                     // how far out she is when she touches the wall (its face less her radius), where it can happen again, and how fast she must come (m/s)
  var ALONE = 3;                                                                        // seconds from the side before the explanation, the first time
  var LINE = 'Bonk. That’s paint: there’s no hallway here, only a wall.';

  function P(u, v, y) { var q = F.at(u, v); return [q[0], y, q[1]]; }
  function dir(du, dv) { var a = F.at(0, 0), b = F.at(du, dv); return [b[0] - a[0], 0, b[1] - a[1]]; }
  var EYE = P(EYE_U, 0, CAM_UP), AHEAD = dir(1, 0), RIGHT = dir(0, 1), NORMAL = dir(-1, 0);

  /* ---- the hall that was painted: a scene of its own ---- */
  var W = 1.55, WALL = 6.4, LONG = 37, BAY = 4, MOUTH = 1.2, TILE = 2 * W / 5;           // half its width, where its vault springs, its length, a bay, the thickness of the wall at its mouth, a floor tile
  function hall(THREE, pal, tex) {
    var sc = new THREE.Scene(), made = [];
    var stone = { p: [], n: [], c: [], t: [] }, plain = { p: [], n: [], c: [], t: [] }, bright = { p: [], n: [], c: [], t: [] }, light = { p: [], n: [], c: [], t: [] };   // under the hall's light, with stone's courses or without; bright by itself; and light that falls on something
    function shade(c, k) { return [c.r * k, c.g * k, c.b * k]; }
    function mixed(a, b, k) { return a.clone().lerp(b, k); }
    // a flat four-cornered face (drawn from both sides, so its corners may go round either way); cols: one colour, or one a corner; uv: its texture, in metres
    function face(to, q, cols, uv) {
      var a = new THREE.Vector3().fromArray(q[0]), e = new THREE.Vector3().fromArray(q[1]).sub(a), g = new THREE.Vector3().fromArray(q[2]).sub(a), n = e.cross(g).normalize();
      [0, 1, 2, 0, 2, 3].forEach(function (i) {
        var c = cols.length === 4 && cols[0].length ? cols[i] : cols;
        to.p.push(q[i][0], q[i][1], q[i][2]); to.n.push(n.x, n.y, n.z); to.c.push(c[0], c[1], c[2]);
        if (uv) to.t.push(uv[i][0], uv[i][1]);
        else if (Math.abs(n.x) > 0.7) to.t.push(q[i][2], q[i][1]); else if (Math.abs(n.y) > 0.7) to.t.push(q[i][0], q[i][2]); else to.t.push(q[i][0], q[i][1]);
      });
    }
    // a box, without the faces that point away from the mouth or down
    function box(to, x0, x1, y0, y1, z0, z1, c) {   // z0 nearer the mouth than z1 (z0 > z1)
      face(to, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], c);
      face(to, [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], c);
      face(to, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], c);
      face(to, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c);
      face(to, [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], c);
    }
    function round(geo, x, y, z, c, lift) {   // a turned piece (a pot, a tree, a lantern): its own normals, a touch darker at its foot
      var g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal;
      for (var i = 0; i < p.count; i++) {
        plain.p.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); plain.n.push(n.getX(i), n.getY(i), n.getZ(i)); plain.t.push(0, 0);
        var k = lift == null ? 1 : lift + (1 - lift) * Math.max(0, Math.min(1, n.getY(i) * 0.5 + 0.5)); plain.c.push(c.r * k, c.g * k, c.b * k);
      }
      geo.dispose();
    }
    var CREAM = pal.hallwayWall, TRIM = pal.hallwayTrim, i, j, k, s, z;

    /* the mouth: the thickness of the rotunda's own wall */
    [-1, 1].forEach(function (sd) {
      var x = sd * HALF, q = sd < 0 ? [[x, 0, -MOUTH], [x, 0, 0.2], [x, SPRING, 0.2], [x, SPRING, -MOUTH]] : [[x, 0, 0.2], [x, 0, -MOUTH], [x, SPRING, -MOUTH], [x, SPRING, 0.2]];
      face(stone, q, shade(CREAM, 0.62));
    });
    function arc(to, r, y, z0, z1, n, col, inward) {   // the inside of a half round from the left to the right
      for (var a = 0; a < n; a++) {
        var A = Math.PI * (1 - a / n), B = Math.PI * (1 - (a + 1) / n);
        var p = [Math.cos(A) * r, y + Math.sin(A) * r], q = [Math.cos(B) * r, y + Math.sin(B) * r], mid = Math.sin((A + B) / 2), c = shade(col, 0.82 + 0.18 * mid);
        face(to, [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], c, [[r * (Math.PI - A), z0], [r * (Math.PI - B), z0], [r * (Math.PI - B), z1], [r * (Math.PI - A), z1]]);
      }
    }
    function ringFace(to, r0, r1, y, z, n, c) {   // the flat front of an arch
      for (var a = 0; a < n; a++) {
        var A = Math.PI * a / n, B = Math.PI * (a + 1) / n;
        face(to, [[Math.cos(A) * r0, y + Math.sin(A) * r0, z], [Math.cos(A) * r1, y + Math.sin(A) * r1, z], [Math.cos(B) * r1, y + Math.sin(B) * r1, z], [Math.cos(B) * r0, y + Math.sin(B) * r0, z]], c);
      }
    }
    arc(stone, HALF, SPRING, 0.2, -MOUTH, 20, CREAM.clone().multiplyScalar(0.6));

    /* the floor: squares of two stones, five across, a dark border along each wall's foot */
    var nz = Math.ceil((LONG + 0.2) / TILE);
    for (j = 0; j < nz; j++) for (i = 0; i < 5; i++) {
      var tone = 0.94 + 0.12 * Math.abs(Math.sin(i * 12.9898 + j * 78.233)), c = shade((i + j) % 2 ? pal.hallwayTileA : pal.hallwayTileB, tone), x0 = -W + i * TILE;
      z = 0.2 - j * TILE;
      face(plain, [[x0, 0, z], [x0 + TILE, 0, z], [x0 + TILE, 0, z - TILE], [x0, 0, z - TILE]], c);
    }

    /* the walls, bay by bay: windows on the left, hangings on the right; darker toward the floor and the vault */
    var ROWS = [[0, 0.7], [0.7, 0.92], [2.1, 1], [5, 1], [WALL, 0.86]], WIN = { y0: 2.1, y1: 5, half: 0.75, deep: 0.55 };
    function wall(sd, z0, z1, rows) {
      for (var r = 0; r + 1 < rows.length; r++) {
        var a = rows[r], b = rows[r + 1], x = sd * W, lo = shade(CREAM, a[1]), hi = shade(CREAM, b[1]);
        if (sd < 0) face(stone, [[x, a[0], z1], [x, a[0], z0], [x, b[0], z0], [x, b[0], z1]], [lo, lo, hi, hi]);
        else face(stone, [[x, a[0], z0], [x, a[0], z1], [x, b[0], z1], [x, b[0], z0]], [lo, lo, hi, hi]);
      }
    }
    var bays = Math.floor((LONG - MOUTH) / BAY), z0 = -MOUTH;
    for (k = 0; k <= bays; k++) {
      var za = z0 - k * BAY, zb = Math.max(-LONG, za - BAY), zm = za - BAY / 2;
      if (za - zb < 0.1) break;
      wall(1, za, zb, ROWS);
      if (k < bays) {
        var w0 = zm + WIN.half, w1 = zm - WIN.half;
        wall(-1, za, w0, ROWS); wall(-1, w1, zb, ROWS); wall(-1, w0, w1, ROWS.slice(0, 3)); wall(-1, w0, w1, ROWS.slice(3));
        // the window's far side and sill, in the light, and the sky in it
        face(plain, [[-W - WIN.deep, WIN.y0, w1], [-W, WIN.y0, w1], [-W, WIN.y1, w1], [-W - WIN.deep, WIN.y1, w1]], shade(pal.hallwayLight, 0.95));
        face(plain, [[-W - WIN.deep, WIN.y0, w0], [-W, WIN.y0, w0], [-W, WIN.y0, w1], [-W - WIN.deep, WIN.y0, w1]], shade(pal.hallwayLight, 0.9));
        face(bright, [[-W - WIN.deep, WIN.y0, w1], [-W - WIN.deep, WIN.y0, w0], [-W - WIN.deep, WIN.y1, w0], [-W - WIN.deep, WIN.y1, w1]], shade(pal.hallwayLight, 1));
        // its light on the floor, slanting toward the mouth
        for (j = 0; j < 2; j++) {   // two panes, as long as the window is wide
          var xa = -0.75 + j * 0.92, xb = xa + 0.78, slant = 0.95;
          face(light, [[xa, 0.012, w0 + (xa + W) * slant - 0.4], [xb, 0.012, w0 + (xb + W) * slant - 0.4], [xb, 0.012, w1 + (xb + W) * slant - 0.4], [xa, 0.012, w1 + (xa + W) * slant - 0.4]], shade(pal.hallwayPatch, 0.2));
        }
        // a hanging on the wall opposite, with a band at its foot
        var cloth = k % 2 ? pal.hallwayClothA : pal.hallwayClothB;
        box(plain, W - 0.06, W, 2.3, 5.2, zm + 0.7, zm - 0.7, shade(cloth, 1));
        box(plain, W - 0.07, W, 2.3, 2.5, zm + 0.7, zm - 0.7, shade(pal.hallwayGold, 1));
        box(plain, W - 0.1, W, 5.2, 5.28, zm + 0.8, zm - 0.8, shade(pal.hallwayGold, 0.8));
      } else wall(-1, za, zb, ROWS);
      arc(stone, W, WALL, za, zb, 22, CREAM);

      /* where two bays meet: a pilaster each side and an arch over the hall; a tree in a pot at each foot; a lantern in every other bay */
      if (k) {
        [-1, 1].forEach(function (sd) {
          function post(out, y0, y1, half, c) { box(stone, Math.min(sd * W, sd * (W - out)), Math.max(sd * W, sd * (W - out)), y0, y1, za + half, za - half, c); }
          post(0.15, 0.3, WALL - 0.3, 0.24, shade(TRIM, 1)); post(0.21, 0, 0.32, 0.3, shade(TRIM, 0.78)); post(0.22, WALL - 0.3, WALL, 0.32, shade(TRIM, 1.05));
        });
        ringFace(stone, W - 0.15, W, WALL, za + 0.24, 22, shade(TRIM, 1.02)); arc(stone, W - 0.15, WALL, za + 0.24, za - 0.24, 22, TRIM);
      }
      if (k < bays) [-1, 1].forEach(function (sd) {
        var tx = sd * (W - 0.42), tz = za - 0.75;
        round(new THREE.LatheGeometry([[0.001, 0], [0.19, 0], [0.27, 0.42], [0.31, 0.44], [0.31, 0.52], [0.25, 0.52], [0.24, 0.48], [0.001, 0.48]].map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 18), tx, 0, tz, pal.hallwayPot, 0.6);
        round(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 8), tx, 0.75, tz, pal.hallwayTrunk, 0.7);
        var ball = new THREE.IcosahedronGeometry(0.38, 3), p = ball.attributes.position, v = new THREE.Vector3();
        for (var q = 0; q < p.count; q++) { v.fromBufferAttribute(p, q); v.multiplyScalar(1 + 0.05 * Math.sin(v.x * 31) * Math.sin(v.y * 29 + 1) * Math.sin(v.z * 27 + 2)); p.setXYZ(q, v.x, v.y, v.z); }
        round(ball, tx, 1.32, tz, pal.hallwayLeaf, 0.45);
      });
      if (k < bays && k % 2 === 0) {
        var lz = zm;
        box(plain, -0.012, 0.012, 5.75, WALL + W, lz + 0.012, lz - 0.012, shade(pal.hallwayIron, 1));
        round(new THREE.CylinderGeometry(0.03, 0.26, 0.2, 8), 0, 5.7, lz, pal.hallwayIron);
        round(new THREE.CylinderGeometry(0.2, 0.15, 0.06, 8), 0, 5.12, lz, pal.hallwayIron);
        var g = new THREE.CylinderGeometry(0.2, 0.16, 0.46, 8).toNonIndexed(), gp = g.attributes.position;
        for (var q = 0; q < gp.count; q++) { bright.p.push(gp.getX(q), gp.getY(q) + 5.38, gp.getZ(q) + lz); bright.n.push(0, 0, 1); bright.t.push(0, 0); var h = 0.86 + 0.14 * Math.abs(Math.cos(Math.atan2(gp.getX(q), gp.getZ(q)) * 4)); bright.c.push(pal.lamp.r * h, pal.lamp.g * h, pal.lamp.b * h); }
        g.dispose();
        var glow = new THREE.PointLight(pal.lamp, 3.4, 9, 1.5); glow.position.set(0, 4.9, lz); sc.add(glow);
      }
    }
    // the cornice the vault stands on, the length of the hall: two more lines to the vanishing point
    [-1, 1].forEach(function (sd) {
      box(stone, Math.min(sd * W, sd * (W - 0.09)), Math.max(sd * W, sd * (W - 0.09)), WALL - 0.12, WALL + 0.06, -MOUTH, -LONG, shade(TRIM, 1));
      box(plain, Math.min(sd * W, sd * (W - 0.05)), Math.max(sd * W, sd * (W - 0.05)), 0, 0.2, -MOUTH, -LONG, shade(pal.hallwayIron, 1.6));
    });

    /* the far end: a tall arch onto a garden */
    var OP = 0.95, OS = 3.6, zE = -LONG, end = [];
    end.push([[-W, 0, zE], [-OP, 0, zE], [-OP, OS, zE], [-W, OS, zE]], [[OP, 0, zE], [W, 0, zE], [W, OS, zE], [OP, OS, zE]]);
    for (k = 0; k < 16; k++) {   // from the arch out to the vault
      var A = Math.PI * k / 16, B = Math.PI * (k + 1) / 16;
      end.push([[Math.cos(A) * OP, OS + Math.sin(A) * OP, zE], [Math.cos(A) * W, OS + Math.sin(A) * W, zE], [Math.cos(B) * W, OS + Math.sin(B) * W, zE], [Math.cos(B) * OP, OS + Math.sin(B) * OP, zE]],
        [[Math.cos(A) * W, OS + Math.sin(A) * W, zE], [Math.cos(A) * W, WALL + Math.sin(A) * W, zE], [Math.cos(B) * W, WALL + Math.sin(B) * W, zE], [Math.cos(B) * W, OS + Math.sin(B) * W, zE]]);
    }
    end.forEach(function (q) { face(stone, q, shade(CREAM, 0.95)); });
    ringFace(stone, OP, OP + 0.2, OS, zE + 0.05, 16, shade(TRIM, 1.05));
    [-1, 1].forEach(function (sd) { box(stone, sd < 0 ? -OP - 0.2 : OP, sd < 0 ? -OP : OP + 0.2, 0, OS, zE + 0.05, zE, shade(TRIM, 1.05)); });
    // sky, two hills, a path between hedges, and cypresses
    var S = 16, top = pal.skyTop.clone(), low = pal.hallwayLight;
    face(bright, [[-S, 0, zE - 30], [S, 0, zE - 30], [S, 7, zE - 30], [-S, 7, zE - 30]], [shade(low, 1), shade(low, 1), shade(top, 1), shade(top, 1)]);
    function hill(x, w, h, z, c) { for (var a = 0; a < 24; a++) { var u = a / 24, v = (a + 1) / 24, y0 = Math.sin(u * Math.PI) * h, y1 = Math.sin(v * Math.PI) * h; face(bright, [[x + (u - 0.5) * w, 0, z], [x + (v - 0.5) * w, 0, z], [x + (v - 0.5) * w, y1, z], [x + (u - 0.5) * w, y0, z]], shade(c, 1)); } }
    hill(-3, 16, 3.1, zE - 28, mixed(pal.hallwayLeaf, low, 0.62)); hill(4.5, 14, 2.3, zE - 26, mixed(pal.hallwayLeaf, low, 0.45));
    face(bright, [[-S, 0, zE], [S, 0, zE], [S, 0, zE - 26], [-S, 0, zE - 26]], shade(mixed(pal.hallwayLeaf, low, 0.22), 1.15));
    face(bright, [[-0.85, 0.01, zE], [0.85, 0.01, zE], [0.5, 0.01, zE - 25], [-0.5, 0.01, zE - 25]], shade(low, 0.93));
    [[-1.5, 4], [1.5, 4], [-1.35, 10], [1.35, 10], [-1.25, 17], [1.25, 17]].forEach(function (q) {
      var g = new THREE.ConeGeometry(0.42, 3.4, 12).toNonIndexed(), p = g.attributes.position, c = mixed(pal.hallwayLeaf, low, q[1] / 45);
      for (var i = 0; i < p.count; i++) { bright.p.push(p.getX(i) + q[0], p.getY(i) + 1.75, p.getZ(i) + zE - q[1]); bright.n.push(0, 0, 1); bright.t.push(0, 0); var h = 0.75 + 0.35 * Math.max(0, -p.getX(i) / 0.42); bright.c.push(c.r * h, c.g * h, c.b * h); }
      g.dispose();
    });

    /* the light: from the windows and the vault, the lanterns' own (above), and the garden's at the far end */
    sc.add(new THREE.HemisphereLight(0xffffff, pal.hallwayPatch, 1.27));
    var far = new THREE.PointLight(pal.hallwayLight, 9, 14, 1.4); far.position.set(0, 2.6, -LONG + 2.2); sc.add(far);
    sc.fog = new THREE.Fog(pal.hallwayLight, 14, 130);
    sc.background = pal.skyTop.clone();
    [[stone, new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.wall, side: THREE.DoubleSide })], [plain, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })], [bright, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })],
      [light, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })]].forEach(function (q) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(q[0].p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q[0].n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(q[0].c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q[0].t, 2));
      sc.add(new THREE.Mesh(g, q[1])); made.push(g, q[1]);
    });
    return { scene: sc, free: function () { made.forEach(function (m) { m.dispose(); }); sc.clear(); } };
  }

  M.exhibit({
    id: 'painted-hallway',
    title: 'Painted hallway',
    fox: 'There’s something odd about the long hallway in the rotunda. Walk right up to it and see.',
    room: 'hub',
    kind: 'full',
    away: true, closes: true,
    ring: { at: P(RING_U, 0, 0), facing: BEARING },
    terms: ['linear-perspective', 'relative-size', 'monocular-depth-cues'],
    ced: ['2.1.B.2'],
    card: {
      start: { text: 'Look down the hallway. Then see it From the side.' },
      why: 'There’s no hallway. It’s one picture, painted across a shallow niche. Its edges run together toward one point, as parallel lines seem to do in the distance. That’s **linear perspective**, and your brain reads it as depth.',
      more: 'The trees and lanterns get smaller, so they look farther away (**relative size**). Both are **monocular depth cues**, which work even on a flat surface. Each line was worked out from this one spot, so the paint fits together only from here. Painters call this trompe l’oeil, French for “deceive the eye.”',
      then: { title: 'Walk into it', text: 'Go Back and walk to one side, watching the foot of the hallway. Where does it first come apart?' }
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: P(R, 0, 3.75), fov: 47, hfov: 34 },
      { id: 'side', label: 'From the side', eye: P(13.3, 1.55, 1.8), look: P(15.7, -0.75, 2.2), fov: 70, hfov: 46 }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, room = ctx.built('hub'), kit = ctx.kit;
      if (!room) throw new Error('the room isn’t built');

      /* ---- the picture ---- */
      var made = hall(THREE, ctx.pal, kit.tex), cam = new THREE.PerspectiveCamera(), near = 1;
      cam.position.set(0, CAM_UP, D); cam.updateMatrixWorld(true);
      // the window, with a hair to spare on every side, so nothing at the picture's edge is taken from past it
      var hair = 0.004, w = AREA[1] - AREA[0], h = AREA[3] - AREA[2], A = [AREA[0] - w * hair, AREA[1] + w * hair, AREA[2] - h * hair, AREA[3] + h * hair];
      cam.projectionMatrix.makePerspective(A[0] * near, A[1] * near, A[3] * near, A[2] * near, near, 120, cam.coordinateSystem);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      var picture = ctx.still(made.scene, cam, PX[0], PX[1]);
      made.free();

      /* ---- on the stone: the niche itself, and the wall from its sill down to the floor ---- */
      var stone = [], up = [0, 1, 0];
      room.updateMatrixWorld(true);
      room.traverse(function (o) { if (o.isMesh && !o.userData.caster && (o.material === kit.mat.wall || o.material === kit.mat.stone)) stone.push(o); });
      function plane(n, p) { return [n, n[0] * p[0] + n[1] * p[1] + n[2] * p[2]]; }
      var IN = [plane(AHEAD, P(R - 0.02, 0, 0)), plane(NORMAL, P(BACK + 0.02, 0, 0)), plane(up, [0, 0.002, 0])];
      var WALLFACE = IN.concat([plane([0, -1, 0], [0, SILL, 0])]);
      var parts = M.paint.cut({ meshes: stone, eye: EYE, ahead: AHEAD, right: RIGHT, up: up, area: A, normal: NORMAL,
        planes: function (tri) {   // on the wall's own face, only what is under the sill
          return tri.every(function (p) { return Math.abs(p[0] * AHEAD[0] + p[2] * AHEAD[2] - R) < 0.02; }) ? WALLFACE : IN;
        } });
      var mat = M.paint.material(THREE, picture, { gain: GAIN, tint: TINT });
      var mesh = new THREE.Mesh(M.paint.geometry(THREE, parts), mat);
      mesh.name = 'painted-hallway'; mesh.receiveShadow = true;
      kit.object(mesh);

      /* ---- walking into it ---- */
      var last = null, came = 0, armed = true, bumps = 0;
      ctx.watch(function (dt, at) {
        var u = at.x * AHEAD[0] + at.z * AHEAD[2], v = at.x * RIGHT[0] + at.z * RIGHT[2], du = last == null ? 0 : u - last;
        last = u;
        if (u < REARM || u > R || Math.abs(v) > 3) { armed = u < R; came = 0; }
        if (dt > 0 && Math.abs(du) < 0.5) came = Math.max(du / dt, came - 8 * dt);   // how fast she has been coming, for a moment after the wall has stopped her
        if (!armed || u < BUMP_AT || u > R || Math.abs(v) > HALF || came < FAST) return;
        armed = false; came = 0; bumps++;
        if (!ctx.reduced()) { ctx.bump(NORMAL); ctx.sfx('bump'); }
        ctx.note(LINE);
      });

      // the first time: seconds since From the side was opened (null before that)
      var first = false, side = null;
      return {
        controls: function () { first = !ctx.guided(); side = null; if (first) ctx.guide(true); },
        view: function (id) { if (first && side == null && id === 'side') side = 0; },
        update: function (dt) {
          if (side == null) return;
          if (!side) ctx.rest(true);
          side += dt;
          if (side >= ALONE) { first = false; side = null; ctx.guide(false); ctx.finish(); }
        },
        leave: function () { first = false; side = null; },
        debug: function () {
          return { eye: EYE, eye0: EYE_U, ring: P(RING_U, 0, 0), area: A, triangles: parts.position.length / 9, size: [picture.image.width, picture.image.height], freed: picture.image.data === null,
            bumps: bumps, armed: armed, line: LINE, wall: BUMP_AT, half: HALF, top: TOP, gain: mat.userData.gain.value };
        }
      };
    }
  });
})();
