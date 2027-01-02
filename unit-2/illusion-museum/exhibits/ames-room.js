/* Exhibit: the Ames room (full size), behind the right-hand wall of the Expectations wing's
   bays 2 and 3 (rooms/expectations.js gives bay 3's wall its peephole and a low door, and draws
   the room's outline on the map: AMES there must match EYE, HW, D and A here). Registers with
   APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Through the peephole you see an ordinary rectangular room with a checkered floor, four windows
   and two identical travelers in stone, one near each back corner: one looks like
   a giant, the other tiny. The real room is the ordinary one ("the virtual room": 10 m wide,
   6.8 m deep, 3.4 m high, with the peephole in the middle of its front wall at 1.6 m) pushed along
   the lines of sight from the peephole by a map that keeps every line of sight and turns planes
   into planes:
     real = virtual / (1 + A · l)   (eye-relative; l is the virtual distance across, along u)
   so from the peephole every corner, tile edge and window lands exactly where the virtual room's
   would, while the real back wall runs away at a slant: its deep corner (about 12.7 m away; on
   the right as you look through, toward the rotunda) is twice as far as the other (about 6.3 m),
   and the floor and ceiling slope (the floor about 6°, rising toward the near corner; the
   ceiling falling). The two travelers are the same real size, standing where the virtual room's
   back corners would put them (a little in from them), so the far one makes the smaller image
   (about 1.8 times smaller: (1 + A·4.3) / (1 − A·4.3)).
   - A card (engine/card.js), then one question (STEP; guide.js). Then, by itself (stepShow()), the two walk past each other along the back of
     the room and stand in each other's corners: as they go, one shrinks and the other grows. Then the explanation, Move the camera, and
     Trade places, which has them walk again.
   Everything painted is drawn unlit, with its shading baked in the virtual room's terms (vertex
   colours), so no lamp gives the shape away. Every surface faces into the room
   (front faces only), so Move the camera sees in, as into a doll's house.
   The two travelers are the Traveler's own model (traveler.js, create()), 1.6 m tall, without her eyes and the cape's motif. Its pieces are gathered into one mesh
   (gather()), drawn twice in one draw call, in one stone colour; its light is worked out as if each were lit from the peephole's side
   (turn: how far she has turned from facing it), so both look alike wherever they stand. They stand on the sloping floor itself. Only while they walk is the model moved and
   gathered again, and they walk only while the exhibit is open; left part way, each is at once where she was going. In the nave they're drawn only where the door or
   the peephole shows them (watch()).
   The walk: two lanes in the virtual room (lane()), one bowed toward the peephole, so that they pass more than a metre apart; PACE is their real
   speed, and each turns the way she goes, and to the peephole as she stops. Under reduced motion they stand in the middle of the room between two short fades, and then in each other's corners.
   The map's strength is one number, A = 1 / (3·HW), which keeps the deep corner twice as far as the near one whatever the
   room's size. One lamp light inside lights only you and the fox.
   Move the camera draws the room alone (the view's alone) against the dark gallery: drawn in place, the wing's walls and vaults
   would fill the picture. See it's hfov keeps both back corners on a phone held upright or a squarer screen (the travelers
   reach about 39° either side of the middle). The painted cells are cut along every edge (paint()) rather than drawn over
   each other, and the checkerboard is real quads (a texture on the slanted floor would warp from the peephole); the room's
   triangles are wound to face the room's middle (tri()). The painted
   front wall sits 2 cm inside the wall, behind the near plane at the peephole. The material is MeshBasicMaterial with vertex
   colours, tone-mapped like the rest. The nave-side frames round the peephole and door are marked userData.notAlone, so Move
   the camera leaves them out.
   Walking in: the low door's threshold step (0.3 m) up to the sloping floor; collision slabs
   behind the floor, ceiling and walls, and a cylinder in each of the two corners they stand in.
   Where to change what: the question and the lines, STEP and TOLD; the walk, PACE, BOW and TIME; where they stand, STAND. Coordinates below are the wing's frame before its roll (kit.js,
   FRAME-LOCAL: x = v, y up from the floor, z = −u); ctx.kit and roomFrame() roll them. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RF = M.roomFrame('expectations');
  if (!RF) return;
  // the peephole (the eye) in the wing's frame: u along the wing, v out from the nave wall's room side, y up
  var EYE = { u: 60.8, v: 3.5, y: 1.6 };
  var HW = 5, D = 6.8, YF = 1.6, YC = 1.8;     // the virtual room: half its width, its depth, the floor below and ceiling above the eye
  var A = 1 / (3 * HW);                          // the map's strength: the left back corner twice as far as the right one
  var STAND = [[-4.3, 6.0], [4.3, 6.0]];         // where they stand in the virtual room: [across, deep]
  var PACE = 1.5, BOW = [1.15, -0.1];            // how fast they walk (m/s); how far each one's lane bows toward the peephole in the middle, in the virtual room (m)
  var TIME = { start: 0.7, turn: 0.9, rest: 0.9, before: 1.3, after: 3.4, half: 2.2 };   // seconds: to get up to PACE, and to stop; to turn; for her cape to come to rest; before they set off the first time, and the last line after it; standing half way (reduced motion)
  // the question (guide.js), and the lines at the top of the picture while they walk, and after
  var STEP = { name: 'Quick question', ask: 'Which traveler looks bigger?', choices: ['The left one', 'The right one', 'They look the same'] };
  var TOLD = { walk: 'Watch them trade places.', done: 'Neither one changed size.' };
  var DOOR = { u0: 63.45, u1: 64.35, h: 2.3, sill: 0.3 };   // the low door in the nave wall (u, its top, the threshold's top); bay 3's opening

  // a point of the virtual room (l across, y up from the eye, d away from the eye) → the real room, frame-local
  function mapV(l, y, d) { var s = 1 / (1 + A * l); return [EYE.v + d * s, EYE.y + y * s, -(EYE.u + l * s)]; }
  // a real point given eye-relative (l', y', d') → frame-local
  function real(l, y, d) { return [EYE.v + d, EYE.y + y, -(EYE.u + l)]; }
  function wp(l, y, d) { var p = mapV(l, y, d); return RF.point(-p[2], p[0], p[1]); }   // a virtual point → world [x, y, z]

  // See it looks a little below level, so the travelers' feet and the back wall's top both show
  var SEE_EYE = RF.point(EYE.u, EYE.v, EYE.y), SEE_LOOK = wp(0, -0.3, D);
  // Move the camera starts over the nave, toward the deep corner's side, so the slanted back wall's height shows
  var ABOVE_LOOK = RF.point(59.2, 8.2, 0.8), ABOVE_EYE = RF.point(54.2, -2.8, 17.5);

  M.exhibit({
    id: 'ames-room',
    title: 'Ames room',
    fox: 'There’s a hole in the wall you can look through. Have you tried it?',
    room: 'expectations',
    kind: 'full',
    ring: { at: RF.point(EYE.u, 2.4, 0), facing: 0 },   // in the nave at the peephole, facing it (world north)
    terms: ['top-down-processing', 'schema', 'perceptual-constancy', 'relative-size', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.A.2', '2.1.B.2', '2.1.B.3'],
    card: {
      start: { text: 'Look through the peephole at the two travelers.' },
      why: 'The room isn’t the shape it seems. Its right corner is twice as far from you as its left one, and the floor slopes. But you know that rooms have level floors and square corners, so you see both travelers at the same distance. That’s **top-down processing**, and it makes one a giant.',
      more: 'What you know about rooms is a **schema**. Seen at the same distance, the one that makes a smaller picture must be smaller (**relative size**). Usually **perceptual constancy** keeps someone far away looking their normal size, but it depends on judging the distance right, and here the room’s **linear perspective** was built to fool you.',
      then: { title: 'See the real room', text: 'Move the camera shows the room’s true shape. Then go Back and walk in through the low door beside the peephole.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: SEE_EYE, look: SEE_LOOK, fov: 54, hfov: 84 },   // hfov: both travelers whole (about 39° either side), on a phone too
      { id: 'around', label: 'Move the camera', eye: ABOVE_EYE, look: ABOVE_LOOK, fov: 38, hfov: 40, orbit: { pitch: [8, 85] }, alone: true, later: true }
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
      // back wall (u across, w up; two windows), left and right walls (u away from you, w up; one each)
      var WIN = { w: 1.4, w0: -0.35, w1: 1.2 };
      paint(function (u, w) { return [u, w, D]; }, -HW, HW, -YF, YC, WALL, windowAt(windowAt(trims(), -HW / 2, WIN.w, WIN.w0, WIN.w1), HW / 2, WIN.w, WIN.w0, WIN.w1), function (u, w) { return wallLit(u, w) + 0.02; });
      [-1, 1].forEach(function (s) {
        paint(function (u, w) { return [s * HW, w, u]; }, 0, D, -YF, YC, WALL, windowAt(trims(), D / 2, WIN.w, WIN.w0, WIN.w1), function (u, w) { return wallLit(u, w, u); });
      });
      // the ceiling, with a border
      var CEIL = pal.amesCeil;
      paint(function (u, w) { return [u, YC, w]; }, -HW, HW, 0, D, CEIL,
        [{ u0: -HW, u1: -HW + 0.14, w0: 0, w1: D, color: TRIM }, { u0: HW - 0.14, u1: HW, w0: 0, w1: D, color: TRIM }, { u0: -HW, u1: HW, w0: D - 0.14, w1: D, color: TRIM }],
        function (u, w) { return 0.9 + 0.04 * (1 - w / D); });
      // the floor: a checkerboard of about 0.84 m tiles, 12 across and 8 deep, a little darker toward the back
      var NX = 12, N = 8, ts = 2 * HW / NX, td = D / N;
      for (var i = 0; i < NX; i++) for (var j = 0; j < N; j++) {
        var c = (i + j) % 2 ? pal.amesTileB : pal.amesTileA, l0 = -HW + i * ts, d0 = j * td;
        var cs = [[l0, d0], [l0 + ts, d0], [l0 + ts, d0 + td], [l0, d0 + td]];
        quad(cs.map(function (q) { return mapV(q[0], -YF, q[1]); }), cs.map(function (q) { return shade(c, 0.86 + 0.14 * (1 - q[1] / D)); }));
      }
      // the front wall (only seen from inside the room), painted on the real wall's plane, with
      // the peephole and the door left open
      (function () {
        var Lr = -HW * 1.5, Rr = HW * 0.75, dF = 0.02;   // its real ends (the virtual room's front corners pushed along the map)
        function fl(l) { return -YF * (1 - A * l); } function ce(l) { return YC * (1 - A * l); }
        var DR = [DOOR.u0 - EYE.u, DOOR.u1 - EYE.u, DOOR.h - EYE.y], PEEP = [-0.12, 0.12, -0.12, 0.12];
        var wc = shade(WALL, 0.82);
        function strip(la, lb, ya, yb) {   // real l from la to lb; heights from ya(l) to yb(l)
          quad([real(la, ya(la), dF), real(lb, ya(lb), dF), real(lb, yb(lb), dF), real(la, yb(la), dF)], [wc, wc, wc, wc]);
        }
        function k0(v) { return function () { return v; }; }
        strip(Lr, PEEP[0], fl, ce);
        strip(PEEP[0], PEEP[1], fl, k0(PEEP[2])); strip(PEEP[0], PEEP[1], k0(PEEP[3]), ce);
        strip(PEEP[1], DR[0], fl, ce);
        strip(DR[0], DR[1], k0(DR[2]), ce);
        strip(DR[1], Rr, fl, ce);
      })();

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var room = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
      room.name = 'ames-room';
      k.place(room);
      // a dark base under the room, seen round it from above
      var base = new THREE.PlaneGeometry(15.5, 15); base.rotateX(-Math.PI / 2); base.translate(8.6, -0.95, -(EYE.u - 1.6));   // under every floor round about
      k.add(base, k.mat.stoneDark, { shadow: false });
      // a lamp in the room for you and the fox when you walk in (the room itself is unlit)
      ctx.lamp({ at: k.toWorld(7.2, 3.0, -(EYE.u - 1.2)).toArray(), power: 6, range: 9 });

      /* ---------- The two travelers ---------- */
      var her = M.traveler.create(THREE, pal), bits = [], LIGHT = new V3(-0.45, 0.75, -0.9).normalize();   // (she faces −z: lit from her front)
      var figure = (function () {   // every piece of the model in one geometry; gather() copies them in as they are now
        var n = 0, index = [], g = new THREE.BufferGeometry();
        her.root.updateMatrixWorld(true);
        her.root.traverse(function (o) {
          if (!o.isMesh || o.userData.noStatue) return;
          var q = o.geometry, c = q.attributes.position.count, i;
          if (q.index) for (i = 0; i < q.index.count; i++) index.push(n + q.index.getX(i)); else for (i = 0; i < c; i++) index.push(n + i);
          bits.push({ o: o, at: n, n: c }); n += c;
        });
        ['position', 'normal'].forEach(function (a) { g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.attributes[a].setUsage(THREE.DynamicDrawUsage); });
        var shade = new Float32Array(n); bits.forEach(function (b) { shade.fill(b.o.userData.statueShade || 1, b.at, b.at + b.n); });
        g.setAttribute('shade', new THREE.BufferAttribute(shade, 1)); g.setIndex(index);
        g.setAttribute('turn', new THREE.InstancedBufferAttribute(new Float32Array(2), 1)); g.attributes.turn.setUsage(THREE.DynamicDrawUsage);
        return g;
      })();
      var tall = 0, _nm = new THREE.Matrix3(), _p = new V3();
      function gather() {
        var P = figure.attributes.position, N = figure.attributes.normal;
        her.root.updateMatrixWorld(true); tall = 0;
        bits.forEach(function (b) {
          var p = b.o.geometry.attributes.position, q = b.o.geometry.attributes.normal;
          _nm.getNormalMatrix(b.o.matrixWorld);
          for (var i = 0; i < b.n; i++) {
            _p.fromBufferAttribute(p, i).applyMatrix4(b.o.matrixWorld); P.setXYZ(b.at + i, _p.x, _p.y, _p.z); if (_p.y > tall) tall = _p.y;
            _p.fromBufferAttribute(q, i).applyMatrix3(_nm); N.setXYZ(b.at + i, _p.x, _p.y, _p.z);
          }
        });
        P.needsUpdate = N.needsUpdate = true;
      }
      var stone = new THREE.MeshBasicMaterial({ color: pal.amesTraveler, side: THREE.DoubleSide });
      stone.onBeforeCompile = function (sh) {
        sh.uniforms.uLight = { value: LIGHT };
        sh.vertexShader = 'attribute float shade; attribute float turn; varying vec3 vFace; varying float vShade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float tc = cos(turn), ts = sin(turn); vFace = vec3(tc * normal.x + ts * normal.z, normal.y, tc * normal.z - ts * normal.x); vShade = shade;');
        sh.fragmentShader = 'uniform vec3 uLight; varying vec3 vFace; varying float vShade;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 nFace = normalize(vFace) * (gl_FrontFacing ? 1.0 : -1.0); diffuseColor.rgb *= (0.5 + 0.5 * max(0.0, dot(nFace, uLight)) + 0.08 * max(0.0, nFace.y)) * (gl_FrontFacing ? vShade : 0.6);');
      };
      stone.customProgramCacheKey = function () { return 'ames-travelers'; };
      var both = new THREE.InstancedMesh(figure, stone, 2);
      both.name = 'ames-travelers';
      both.boundingSphere = new THREE.Sphere(new V3().fromArray(mapV(-1.4, -YF + 0.8, 6)), 7.5);   // wherever they walk
      k.place(both);

      // a lane: her way from one corner to the other, as real points with the length to each. f, how far along (0 the left corner, 1 the right)
      var LANES = BOW.map(function (bow) {
        var pts = [], n = 96, len = 0;
        for (var i = 0; i <= n; i++) {
          var f = i / n, w = Math.sin(Math.PI * f), p = new V3().fromArray(mapV(STAND[0][0] + (STAND[1][0] - STAND[0][0]) * f, -YF, STAND[0][1] - bow * w * w));
          if (i) len += p.distanceTo(pts[i - 1].p); pts.push({ p: p, len: len });
        }
        return { pts: pts, len: len };
      });
      function lane(w, f, out) {
        var L = LANES[w], to = Math.max(0, Math.min(1, f)) * L.len, i = 1; while (i < L.pts.length - 1 && L.pts[i].len < to) i++;
        var a = L.pts[i - 1], b = L.pts[i], t = (to - a.len) / (b.len - a.len); out.p.lerpVectors(a.p, b.p, t); out.dx = b.p.x - a.p.x; out.dz = b.p.z - a.p.z; return out;
      }
      function yawOf(dx, dz) { return Math.atan2(dx, dz) + Math.PI; }
      function toEye(p) { return yawOf(EYE.v - p.x, -EYE.u - p.z); }
      function swing(a, b, t) { var d = b - a; return a + Math.atan2(Math.sin(d), Math.cos(d)) * t; }
      function soft(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
      // where each is: home[w], her corner (0 left, 1 right); walk: { t, secs }, on the way to the other
      var home = [0, 1], walk = null, figs = [0, 1].map(function () { return { p: new V3(), yaw: 0, dx: 0, dz: 0 }; }), _m = new THREE.Matrix4();
      function put(w, f, turned) {   // turned: how far she faces the way she goes, not the peephole
        var o = lane(w, f, figs[w]), way = home[w] ? -1 : 1, eye = toEye(o.p);
        o.yaw = turned ? swing(eye, yawOf(o.dx * way, o.dz * way), turned) : eye;
        both.setMatrixAt(w, _m.makeRotationY(o.yaw).setPosition(o.p)); figure.attributes.turn.setX(w, o.yaw - eye);
        both.instanceMatrix.needsUpdate = figure.attributes.turn.needsUpdate = true;
      }
      function stand(part) { her.update(1, 0, { reduced: true }); gather(); [0, 1].forEach(function (w) { put(w, home[w] ? 1 - (part || 0) : part || 0, 0); }); }   // part: how far on their way they stand (0: in their corners)
      var SECS = (LANES[0].len + LANES[1].len) / 2 / PACE + TIME.start;
      function setOff() { walk = { t: 0 }; sync(); }
      function arrive() { if (!walk) return; walk = null; home.reverse(); stand(); sync(); }
      function stepWalk(dt) {
        if (ctx.reduced()) {   // standing half way, between two fades
          if (!walk.part) { if (ctx.cut(function () { stand(0.36); })) walk.part = 1; }
          else if (walk.part === 1) { walk.t += dt; if (walk.t >= TIME.half && ctx.cut(function () { home.reverse(); stand(); home.reverse(); })) walk.part = 2; }
          else { walk.t += dt; if (walk.t >= TIME.half + 0.5) arrive(); }
          return;
        }
        walk.t += dt;
        var t = walk.t, r = TIME.start, v = PACE * Math.max(0, Math.min(1, t / r, (SECS - t) / r));
        var gone = t < r ? t * t / (2 * r) : t < SECS - r ? t - r / 2 : SECS - r - Math.pow(Math.max(0, SECS - t), 2) / (2 * r), f = gone / (SECS - r);   // how far, of the whole way
        her.update(dt, v, { reduced: true }); gather();
        var turned = Math.min(soft(t / TIME.turn), soft((SECS + TIME.turn / 2 - t) / TIME.turn));
        [0, 1].forEach(function (w) { put(w, home[w] ? 1 - f : f, turned); });
        if (t >= SECS + TIME.rest) arrive();
      }
      stand();
      // in the nave, whether the door or the peephole shows either of them from where the camera is
      var HOLES = [[DOOR.u0, DOOR.u1, DOOR.sill, DOOR.h], [EYE.u - 0.15, EYE.u + 0.15, EYE.y - 0.15, EYE.y + 0.15]], open = false, back = new THREE.Matrix4().copy(k.F).invert(), _e = new V3();
      function shows(eye) {
        _e.copy(eye).applyMatrix4(back);
        if (_e.x > 3.2) return true;
        return figs.some(function (o) { return [-0.4, 0.4].some(function (side) { return [0.05, 0.6, 1.1, 1.6].some(function (up) {
          var t = (3.25 - _e.x) / (o.p.x - _e.x), y = _e.y + (o.p.y + up - _e.y) * t, u = -(_e.z + (o.p.z + side - _e.z) * t);
          return HOLES.some(function (h) { return u > h[0] - 0.3 && u < h[1] + 0.3 && y > h[2] - 0.5 && y < h[3] + 0.5; });
        }); }); });
      }
      ctx.watch(function (dt, at, eye) { both.visible = open || shows(eye); });

      /* Collision: slabs behind the floor, ceiling and walls, the two corners they stand in, and the door's threshold */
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
      var YLO = -YF * 1.5 - 0.3, YHI = YC * 1.5 + 0.3;   // below the deep floor, above the deep ceiling
      slab(real(-HW * 1.5, YLO, -0.05), real(-HW * 1.5, YLO, DD), real(-HW * 1.5, YHI, -0.05), 0.3);   // left (deep) wall
      slab(real(HW * 0.75, YLO, -0.05), real(HW * 0.75, YLO, D * 0.75 + 0.15), real(HW * 0.75, YHI, -0.05), 0.3);   // right wall
      (function () {   // the back wall, from its deep corner to its shallow one (a little past each)
        var a = new V3().fromArray(real(-HW * 1.5, YLO, D * 1.5)), b = new V3().fromArray(real(HW * 0.75, YLO, D * 0.75)), e = b.clone().sub(a).multiplyScalar(0.06);
        a.sub(e); b.add(e);
        slab(a.toArray(), b.toArray(), a.clone().setY(a.y + YHI - YLO).toArray(), 0.3);
      })();
      STAND.forEach(function (q) {   // (in each corner one of them always stands)
        var p = mapV(q[0], -YF, q[1]), w = new V3().fromArray(p).applyMatrix4(F), top = new V3(p[0], p[1] + 1.7, p[2]).applyMatrix4(F);
        k.collide(new C.Cyl(w.x, w.z, 0.4, Math.min(w.y, top.y), Math.max(w.y, top.y)));
      });
      k.wbox(DOOR.u0, DOOR.u1, 3, 3.5, -0.3, DOOR.sill, null);   // the door's threshold, a step up into the room (drawn below)

      /* The nave side: the threshold stone and a dark frame round the peephole and round the
         door. They're the wing's, not the room's, so they stay out of Move the camera's cutaway */
      var fz = [2.95, 3.0], hallParts = [];
      function piece(u0, u1, v0, v1, y0, y1) {
        var g = new THREE.BoxGeometry(Math.abs(v1 - v0), y1 - y0, u1 - u0); g.translate((v0 + v1) / 2, (y0 + y1) / 2, -(u0 + u1) / 2);
        hallParts.push(g.toNonIndexed());
      }
      piece(DOOR.u0, DOOR.u1, 3, 3.5, -0.3, DOOR.sill);
      var e = EYE.u, d0 = DOOR.u0, d1 = DOOR.u1, dh = DOOR.h;
      [[e - 0.25, e + 0.25, 1.72, 1.85], [e - 0.25, e + 0.25, 1.35, 1.48], [e - 0.25, e - 0.12, 1.48, 1.72], [e + 0.12, e + 0.25, 1.48, 1.72],
        [d0 - 0.12, d0, 0, dh + 0.12], [d1, d1 + 0.12, 0, dh + 0.12], [d0 - 0.12, d1 + 0.12, dh, dh + 0.12]].forEach(function (b) { piece(b[0], b[1], fz[0], fz[1], b[2], b[3]); });
      var frames = new THREE.Mesh(THREE.mergeGeometries(hallParts, false), k.mat.stoneDark);
      frames.name = 'ames-room-frames'; frames.receiveShadow = true;
      frames.userData.notAlone = true;
      k.place(frames);
      /* ---------- The question, what it's answered with, and Trade places ---------- */
      var ui = {}, show = null;   // show: seconds into what it shows by itself, or null
      function sync() { if (ui.trade) ui.trade.disabled = !!walk; }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { ctx.rest(true); ctx.line(TOLD.walk); show = { t: 0, part: 'before' }; },
        say: ctx.announce
      });
      function mode(asking) { ui.guide.hidden = !asking; ui.free.hidden = asking; ctx.guide(asking); if (asking) guide.start(); }
      function stepShow(dt) {
        show.t += dt;
        if (show.part === 'before' && show.t >= TIME.before) { show = { t: 0, part: 'walk' }; setOff(); }
        else if (show.part === 'walk' && !walk) { show = { t: 0, part: 'after' }; ctx.line(TOLD.done); }
        else if (show.part === 'after' && show.t >= TIME.after) { show = null; mode(false); ctx.finish(); }
      }
      return {
        update: function (dt) { if (walk) stepWalk(dt); if (show) stepShow(dt); },
        view: function () { open = true; both.visible = true; },
        controls: function (el) {
          ui.guide = guide.el; ui.free = document.createElement('div'); ui.free.className = 'view-free few';
          ui.trade = document.createElement('button'); ui.trade.type = 'button'; ui.trade.className = 'btn alt'; ui.trade.textContent = 'Trade places';
          ui.trade.addEventListener('click', function () { if (!walk) setOff(); });
          ui.free.appendChild(ui.trade); el.appendChild(ui.guide); el.appendChild(ui.free);
          sync(); mode(!ctx.guided());
        },
        leave: function () { ui = {}; show = null; open = false; arrive(); },
        again: function () { home = [0, 1]; stand(); },
        /* for scripted checks: each one's corner, feet and head (world), how far she is turned from facing the peephole, and the height of the model as drawn */
        debug: function () {
          return { home: home.slice(), walking: !!walk, t: walk ? walk.t : 0, secs: SECS, showing: show && show.part, drawn: both.visible, tall: tall, lanes: LANES.map(function (L) { return L.len; }),
            figs: figs.map(function (o) { return { at: [o.p.x, o.p.y, o.p.z], feet: k.toWorld(o.p.x, o.p.y, o.p.z).toArray(), head: k.toWorld(o.p.x, o.p.y + tall, o.p.z).toArray(), turned: +Math.atan2(Math.sin(o.yaw - toEye(o.p)), Math.cos(o.yaw - toEye(o.p))).toFixed(3), slope: YF * (1 - A * (-o.p.z - EYE.u)) - (EYE.y - o.p.y) }; }) };
        }
      };
    }
  });
})();
