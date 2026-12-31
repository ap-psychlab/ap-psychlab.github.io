/* Place: the black and white woods, through the stone arch in the Gestalt Garden's outer garden. Registers with
   APPSYCH_MUSEUM (format: registry.js, PLACE; engine/place.js takes the Traveler and the camera there and back).
   Two woods, one through each face of the arch: from the court's side (the sun on its keystone) day, side 0, where the sky, the
   ground and the Traveler are white and the trees black; from the other (the crescent) night, side 1, the reverse.
   White and black are pure, or a softer pair if the player chose it in the menu (ctx.soft()).
   Everything in them is one flat color, with no light, shadow or outline, so equal colors are equal pixels: she shows only
   where a tree, a rock or the grass is behind her. The museum's day and night change nothing here.
   Coordinates in this file: metres from the arch's middle, x along the arch, z out of the woods (the trees lie at −z), y up.
   Both sides are the same woods, turned round for night so that its trees lie on the arch's other side (turn[k]).
   What stands where:
     the arch, all of it in the side's own color; the garden's lawn and path run on through it, FRONT metres in and BACK metres
       out behind it, in the garden's own colors as they are by day, with a ragged edge among tufts of grass (LAWN, PATH);
     the trees from EDGE to FAR, sparse at first and closer together the deeper, until three rows close the far end; rocks
       (solid) and tufts of grass among them;
     behind the arch nothing but a straight line on the ground, LINE metres out, where you can go no farther.
   They repeat for ever to the left and right: what is dealt is one stretch, WIDE metres of it, drawn as many times as can be
   seen. The Traveler is always in the middle one (roll()). WIDE is a whole number of the lawn's and the path's tiles, so the
   arch that comes round again is the same to the pixel.
   What is drawn (grow()): only what is in the picture and no trunk that nearer ones hide, as instances. From CLEAR metres
   off a tree is drawn thinner and thinner until at SIGHT there is none; one between the camera and her, or right by the
   camera, slims away. Trunks run up out of sight. The museum shows through the arch from nearby; farther off, and in the
   arches of the other stretches, a plain stand-in fills it.
   TOKENS: in each wood something in color to find, for the garden's portrait (exhibits/light-and-dark.js): by day a sun, by night
   a full moon. Each hangs in three places, close behind a tree far in and off to one side; once she has taken one, the other two
   of its kind are gone. See "The tokens".
   RUNNER: now and then another Traveler, in the trees' color, runs across in the distance: see "The runner".
   Where to change what: sizes and spacing, the constants below; how far you see, CLEAR and SIGHT; the runner, RUN; where the tokens are, TOKEN; the colors,
   --art-woods-* in style.css. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'gestalt-garden', G = M.getRoom(ROOM);
  if (!G || !G.grounds || !G.archStone) return;
  var ARCH = G.grounds.arch, F = M.frame(G.bearing);
  var WIDE = 84, EDGE = -10, FAR = -110, LINE = 12;       // the stretch's width; where the trees begin and end; the line behind the arch
  var CLEAR = 24, SIGHT = 50, TOP = 110;                  // how far off a tree starts to thin, and is gone; how tall a trunk is
  var FRONT = 8.4, BACK = 2.8;                            // how far the garden's ground runs in, and out behind the arch
  var AGAIN = [100, 135];                                 // an arch farther off than the first is drawn smaller, and from the second not at all
  var NEAR = 14;                                          // nearer than this a tree has its finer shape
  var RUN = { every: 10, into: 12, near: 9, far: 32, thin: 0.3, wide: 0.34, clear: 0.42, shy: 6 };
  // the tokens: the puzzle they belong to; each side's, near which places in its wood; how high they float; within how far she takes one; the
  // distances from the camera between which one shrinks away (short of the nearest anyone in the garden can be to it); seconds it flies to her
  var TOKEN = { puzzle: 'light-and-dark', ids: ['sun', 'moon'], near: [[[25, -65], [-25, -81], [34, -99]], [[-26, -65], [24, -81.5], [-35, -99]]], y: 1.25, take: 0.8, seen: [30, 38], fly: 0.35 };
  var BODY = 0.3;                                         // her collision radius (engine/controller.js)

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function ease(k) { return k * k * (3 - 2 * k); }

  M.place({
    id: 'black-and-white-woods',
    fox: 'I’ll wait here by the arch. It’s the only way in, and the only way out.',
    room: ROOM,
    way: { at: F.at(ARCH.u, ARCH.v), facing: G.bearing + 90, w: ARCH.open, spring: ARCH.spring, ring: ARCH.ring },
    entered: 'Through the arch: woods in black and white.',
    left: 'Back in the garden.',

    build: function (ctx) {
      var THREE = ctx.THREE, V3 = THREE.Vector3, pal = ctx.pal, rnd = ctx.rng, W = ctx.way, HW = W.hw;
      var scene = new THREE.Scene(), root = new THREE.Group();
      scene.background = pal.woodsWhite.clone(); scene.add(root);
      function flat(c, side) { return new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false, side: side || THREE.DoubleSide }); }
      var paper = flat(pal.woodsWhite), ink = flat(pal.woodsBlack), bark = flat(pal.woodsBlack, THREE.FrontSide), tint = flat(pal.woodsDay), skin = flat(pal.woodsBlack);
      skin.transparent = true;
      paper.name = 'woods-paper'; ink.name = bark.name = 'woods-ink'; tint.name = 'woods-arch';

      /* ---------- The two sides: the same coordinates, turned half round ---------- */
      var into = Math.atan2(-W.n.x, -W.n.z), turn = [into, into + Math.PI].map(function (a) {
        var m = new THREE.Matrix4().makeRotationY(a).setPosition(W.o);
        return { angle: a, m: m, inv: m.clone().invert(), c: Math.cos(a), s: Math.sin(a) };
      });
      function local(k, p, out) { return out.copy(p).applyMatrix4(turn[k].inv); }
      function toWorldDir(k, x, z, out) { var t = turn[k]; return out.set(x * t.c + z * t.s, 0, -x * t.s + z * t.c); }

      /* ---------- The garden's ground, running in: its own textures, lit as open ground is by day (pctx.dayLight) ---------- */
      function find(name) { var hit = null, g = ctx.built(ROOM); if (g) g.traverse(function (o) { if (!hit && o.isMesh && o.material.name === name) hit = o.material; }); return hit; }
      var maps = ['garden-lawn', 'floor'].map(find), light = new THREE.Color(1, 1, 1);
      var ground = maps.map(function (m, i) { var g = new THREE.MeshBasicMaterial({ map: m && m.map || null, fog: false }); g.name = 'woods-ground-' + i; return g; });
      function ragged(half, z0, z1, step, rough) {   // an outline round the z axis: half(z) wide either side, its edge uneven
        var r = [], l = [], z;
        for (z = z0; z <= z1 + 1e-6; z += step) {
          var w = half(z);
          r.push([Math.max(0.04, w + (rnd() - 0.5) * rough * (r.length % 2 ? 2 : 1)), z + (rnd() - 0.5) * step * 0.5]);
          l.push([-Math.max(0.04, w + (rnd() - 0.5) * rough * (l.length % 2 ? 1 : 2)), z + (rnd() - 0.5) * step * 0.5]);
        }
        return r.concat(l.reverse());
      }
      function round(t) { return Math.sqrt(Math.max(0, 1 - t * t)); }
      var lawnEdge = ragged(function (z) { return z < 0 ? (2.75 - 0.7 * ease(clamp(-z / FRONT, 0, 1))) * round(clamp((-z - FRONT * 0.45) / (FRONT * 0.55), 0, 1)) : 2.75 * round(z / BACK); }, -FRONT, BACK, 0.24, 0.2);
      var pathEdge = ragged(function (z) { return 0.6 * (z < 0 ? round(clamp((-z - 5.6) / 0.7, 0, 1)) : round(clamp((z - 1.5) / 0.6, 0, 1))); }, -6.3, 2.1, 0.3, 0.07);
      // side k's own copy: the texture lies as it does on the garden's ground, so it runs on under the arch without a seam
      function patch(edge, y, k, map) {
        var g = new THREE.ShapeGeometry(new THREE.Shape(edge.map(function (p) { return new THREE.Vector2(p[0], -p[1]); })));
        g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
        var p = g.attributes.position, uv = g.attributes.uv, v = new V3();
        for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(turn[k].m); uv.setXY(i, v.x * F.x(0, 1) + v.z * F.z(0, 1), -(v.x * F.x(1, 0) + v.z * F.z(1, 0))); }
        var m = new THREE.InstancedMesh(g, ground[map], 5); m.frustumCulled = false; m.count = 0; root.add(m);
        return m;
      }
      var lawns = [0, 1].map(function (k) { return [patch(lawnEdge, 0, k, 0), patch(pathEdge, 0.012, k, 1)]; });

      /* ---------- The arch, the stand-in for what shows through it, and the line ---------- */
      function merged(list) { return THREE.mergeGeometries(list.map(function (g) { var c = new THREE.BufferGeometry(); g = g.index ? g.toNonIndexed() : g; c.setAttribute('position', g.attributes.position); return c; })); }
      var stone = G.archStone(THREE), archGeo = merged([stone.ring, stone.keystone].concat(stone.trim));
      archGeo.applyMatrix4(new THREE.Matrix4().makeRotationY(F.yaw)).applyMatrix4(turn[0].inv);
      var arches = new THREE.InstancedMesh(archGeo, tint, 5); arches.frustumCulled = false; root.add(arches);
      var STAND = 0.5;   // the garden seen through the arch from far off: its ground up to here, what stands behind it above
      function upTo(y0, y1) {   // the part of the opening between two heights
        var s = new THREE.Shape(), r = HW + 0.02;
        s.moveTo(-r, y0); s.lineTo(r, y0);
        if (y1 > W.spring) { s.lineTo(r, W.spring); s.absarc(0, W.spring, r, 0, Math.PI, false); } else { s.lineTo(r, y1); s.lineTo(-r, y1); }
        s.closePath();
        var g = new THREE.ShapeGeometry(s, 12).toNonIndexed(), n = g.attributes.position.count;
        g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal');
        return g;
      }
      var low = upTo(0, STAND), lows = low.attributes.position.count, standGeo = THREE.mergeGeometries([low, upTo(STAND, 9)]);
      function standFor(k) {   // side k's two colors
        var c = standGeo.attributes.color, a = k ? pal.woodsNightGround : pal.woodsDayGround, b = k ? pal.woodsNightWall : pal.woodsDayWall;
        for (var i = 0; i < c.count; i++) (i < lows ? a : b).toArray(c.array, i * 3);
        c.needsUpdate = true;
      }
      standFor(0);
      function standMat(see) { return new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide, transparent: see, polygonOffset: see, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }); }
      var stands = new THREE.InstancedMesh(standGeo, standMat(false), 5), stand = new THREE.Mesh(standGeo, standMat(true));   // the other arches', and the one that is a way through
      stands.frustumCulled = false; root.add(stands, stand);
      ctx.time(function (night, t) { [stands, stand].forEach(function (m) { m.material.color.copy(t); }); });
      var line = new THREE.Mesh(new THREE.PlaneGeometry(600, 0.16).rotateX(-Math.PI / 2).translate(0, 0.002, LINE), ink); line.frustumCulled = false; root.add(line);

      // the sky and the ground, where the canvas isn't simply cleared to their color: when the museum is drawn first, in the arch
      var backdrop = new THREE.Mesh(new THREE.BoxGeometry(560, 560, 560), new THREE.MeshBasicMaterial({ color: pal.woodsWhite, toneMapped: false, fog: false, side: THREE.BackSide, depthWrite: false }));
      backdrop.renderOrder = -1; backdrop.frustumCulled = false; root.add(backdrop);

      /* The Traveler: every opaque piece in the paper's color; her cape's motif, cut out of its strip, is left out */
      var cloth = [];
      ctx.traveler.root.traverse(function (o) { if (o.isMesh) { var m = Array.isArray(o.material) ? o.material[0] : o.material; cloth.push({ o: o, mat: o.material, hide: m.transparent || m.alphaTest > 0, was: true }); } });
      function dress(on) { cloth.forEach(function (c) { if (on) { c.was = c.o.visible; c.o.material = paper; if (c.hide) c.o.visible = false; } else { c.o.material = c.mat; c.o.visible = c.was; } }); }

      /* ---------- Shapes: a trunk's are for a radius of 1, made as thick as each tree is ---------- */
      function own(seed) { return M.rng(seed); }
      function trunk(near, i) {   // flared at the foot, thinning upward, not quite straight, with a few bare branches
        var r = own(41 + i * 7), lean = r() * 7, sides = near ? 18 : 7, ys = near ? [0, 0.1, 0.25, 0.5, 1, 2, 3.5, 5.5, 8, 11, 15, 20, 30, TOP] : [0, 0.25, 1, 4, 9, 18, TOP], pos = [], idx = [];
        function mid(y) { var a = 0.95 * (1 - Math.exp(-y / 4)); return [a * Math.sin(y * 0.33 + lean) - a * Math.sin(lean), a * Math.cos(y * 0.27 + lean * 2) - a * Math.cos(lean * 2)]; }
        function thick(y) { return (1 + 0.8 * Math.exp(-y / 0.22)) * (1 - 0.55 * Math.min(1, y / 26)); }
        function tube(rings) {
          var at = pos.length / 3, n = rings[0].n;
          rings.forEach(function (g) { for (var s = 0; s < n; s++) { var a = s / n * Math.PI * 2, c = Math.cos(a) * g.r, d = Math.sin(a) * g.r; pos.push(g.c[0] + g.u[0] * c + g.v[0] * d, g.c[1] + g.u[1] * c + g.v[1] * d, g.c[2] + g.u[2] * c + g.v[2] * d); } });
          for (var j = 0; j + 1 < rings.length; j++) for (var s = 0; s < n; s++) { var p = at + j * n + s, q = at + j * n + (s + 1) % n; idx.push(p, q, p + n, q, q + n, p + n); }
        }
        tube(ys.map(function (y) { var c = mid(y); return { n: sides, c: [c[0], y, c[1]], u: [1, 0, 0], v: [0, 0, -1], r: thick(y) }; }));
        var K = 3.1, n = near ? 6 : 3;   // K: across, a branch is in trunk radii (about 0.32 m)
        for (var b = 0, y = 3.4 + r() * 1.4; b < 9; b++, y += 0.9 + r() * 1.5) (function () {
          var a = b * 2.4 + r(), long = (3.2 + r() * 2.6) * (1 - y / 40), rise = 0.5 + r() * 0.5, c = mid(y), w = 0.34 * thick(y);
          function ring(d, p, q) { return { n: n, c: p, u: [0, q * 0.32, 0], v: [-d[1] * q, 0, d[0] * q], r: 1 }; }
          function on(d, t, up) { return [c[0] + d[0] * long * K * t, y + long * rise * up, c[1] + d[1] * long * K * t]; }
          var d = [Math.cos(a), Math.sin(a)], elbow = on(d, 0.42, 0.24);
          tube([ring(d, on(d, 0, 0), w), ring(d, elbow, w * 0.7), ring(d, on(d, 1, 1), 0.03)]);
          var e = a + (b % 2 ? 0.9 : -0.9), g = [Math.cos(e), Math.sin(e)], l2 = long * 0.5;
          tube([ring(g, elbow, w * 0.5), ring(g, [elbow[0] + g[0] * l2 * K, elbow[1] + l2 * 0.7, elbow[2] + g[1] * l2 * K], 0.02)]);
        })();
        return geo(pos, idx);
      }
      function geo(pos, idx) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; }
      function tuft() {   // a few bent blades from one spot
        var r = own(91), pos = [], idx = [];
        for (var b = 0; b < 8; b++) {
          var a = r() * 7, h = 0.24 + r() * 0.3, out = 0.05 + r() * 0.2, w = 0.016, x = (r() - 0.5) * 0.16, z = (r() - 0.5) * 0.16, c = Math.cos(a), s = Math.sin(a), n = pos.length / 3;
          pos.push(x - s * w, 0, z + c * w, x + s * w, 0, z - c * w, x + c * out * 0.35 - s * w * 0.8, h * 0.6, z + s * out * 0.35 + c * w * 0.8, x + c * out * 0.35 + s * w * 0.8, h * 0.6, z + s * out * 0.35 - c * w * 0.8, x + c * out, h, z + s * out);
          idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
        }
        return geo(pos, idx);
      }
      function boulder() {
        var r = own(10), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, seen = {};
        for (var v = 0; v < p.count; v++) { var key = [p.getX(v), p.getY(v), p.getZ(v)].map(function (q) { return q.toFixed(2); }).join(), k = seen[key] = seen[key] || 0.8 + r() * 0.35; p.setXYZ(v, p.getX(v) * k, Math.max(-0.05, p.getY(v) * k * 0.62 + 0.12), p.getZ(v) * k * 0.85); }
        return g;
      }
      var VARIANTS = 3;
      function bunch(geometry, material, most) { var m = new THREE.InstancedMesh(geometry, material, most); m.frustumCulled = false; m.count = 0; root.add(m); return m; }
      var meshes = { near: [], far: [], grass: bunch(tuft(), ink, 1600), rock: bunch(boulder(), ink, 400) }, all = [meshes.grass, meshes.rock];
      for (var i = 0; i < VARIANTS; i++) { meshes.near.push(bunch(trunk(true, i), bark, 200)); meshes.far.push(bunch(trunk(false, i), bark, 900)); }
      all = all.concat(meshes.near, meshes.far);

      /* ---------- Dealing the woods: one stretch of them, the same every visit ---------- */
      var trees = [], tufts = [], rocks = [];
      function apart(ax, bx) { var d = Math.abs(ax - bx) % WIDE; return Math.min(d, WIDE - d); }   // across, the short way round
      (function () {
        var cells = {}, C = 9, across = Math.floor(WIDE / C), i, t;
        function gap(z) { var u = clamp((EDGE - z) / (EDGE - FAR), 0, 1); return 1.75 + 7 * Math.pow(1 - u, 1.6); }   // between two trees: wide at the edge, too narrow to pass at the far end
        function cell(x, z) { return (Math.floor((x + WIDE / 2) / WIDE * across) + across) % across + '|' + Math.floor(z / C); }
        function plant(t) { trees.push(t); var k = cell(t.x, t.z); (cells[k] = cells[k] || []).push(t); }
        function clear(x, z, r) {
          for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var list = cells[cell(x + a * WIDE / across, z + b * C)]; if (list) for (var j = 0; j < list.length; j++) if (Math.hypot(apart(x, list[j].x), z - list[j].z) < r(list[j])) return false; }
          return true;
        }
        for (var row = 0; row < 3; row++) for (i = 0; i < WIDE; i++)   // the far end: three rows too close to pass between
          plant({ x: i + 0.5 * (row % 2) - WIDE / 2 + (rnd() - 0.5) * 0.24, z: FAR + 1.4 + row * 0.85 + (rnd() - 0.5) * 0.3, r: 0.24 + 0.14 * rnd(), v: Math.floor(rnd() * VARIANTS), a: rnd() * 7 });
        for (i = 0; i < WIDE * (EDGE - FAR) * 3; i++) {
          var z = FAR + rnd() * (EDGE - FAR), x = (rnd() - 0.5) * WIDE, big = rnd(), g = gap(z) * 0.8;
          if (!clear(x, z, function () { return g; })) continue;
          plant({ x: x, z: z, r: 0.16 + 0.17 * rnd() + (big > 0.86 ? 0.2 : 0), v: Math.floor(rnd() * VARIANTS), a: rnd() * 7 });
        }
        for (i = 0; i < WIDE * (EDGE - FAR) / 45; i++) {   // rocks, alone or with a small one beside
          var rz = FAR + rnd() * (EDGE + 6 - FAR), rx = (rnd() - 0.5) * WIDE, rr = 0.25 + rnd() * rnd() * 0.75;
          if (!clear(rx, rz, function (q) { return q.r + rr + 0.75; }) || (Math.abs(rx) < 3.4 && rz > -FRONT - 6)) continue;
          rocks.push({ x: rx, z: rz, r: rr, a: rnd() * 7 });
          if (rnd() < 0.5) { var ra = rnd() * 7; rocks.push({ x: rx + Math.cos(ra) * rr * 1.25, z: rz + Math.sin(ra) * rr * 1.25, r: rr * 0.45, a: rnd() * 7 }); }
        }
        for (i = 0; i < WIDE * (EDGE - FAR) / 26; i++) {   // grass, in patches
          var gx = (rnd() - 0.5) * WIDE, gz = FAR + rnd() * (EDGE + 7 - FAR), n = 2 + Math.floor(rnd() * 6);
          for (var j = 0; j < n; j++) { var ga = rnd() * 7, gd = rnd() * 1.5, tx = gx + Math.cos(ga) * gd, tz = gz + Math.sin(ga) * gd, s = 0.7 + rnd() * 0.6, ang = rnd() * 7; if (!(Math.abs(tx) < 2.9 && tz > -FRONT)) tufts.push({ x: tx, z: tz, r: s, a: ang }); }
        }
        // and all along the edge of the garden's ground
        lawnEdge.forEach(function (p, i) {
          var q = lawnEdge[(i + 1) % lawnEdge.length], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.17);
          for (var j = 0; j < m; j++) { var f = (j + rnd()) / m, off = (rnd() - 0.35) * 0.3, l = Math.hypot(p[0], p[1] + 2) || 1; tufts.push({ x: p[0] + (q[0] - p[0]) * f + p[0] / l * off, z: p[1] + (q[1] - p[1]) * f + (p[1] + 2) / l * off, r: 0.45 + rnd() * 0.5, a: rnd() * 7 }); }
        });
      })();

      /* ---------- The tokens: flat, always turned to the camera, in two tones of their color so that they read on the ground
         and on a trunk alike. Each hangs behind a trunk as seen from the arch, with room to walk up to it; it is drawn in whichever
         stretch is nearest (the next is out of its reach), never through the arch ---------- */
      function behindOf(t) { var l = Math.hypot(t.x, t.z), k = t.r + 0.5; return [t.x + t.x / l * k, t.z + t.z / l * k]; }
      function placeNear(near) {   // the spot behind the nearest tree that will do
        var at = null, best = 1e9;
        trees.forEach(function (t) {
          if (t.r < 0.29) return;
          var p = behindOf(t), d = Math.hypot(t.x - near[0], t.z - near[1]);
          if (d < best && trees.concat(rocks).every(function (q) { return q === t || Math.hypot(apart(p[0], q.x), p[1] - q.z) > q.r * 1.25 + 1.1; })) { best = d; at = p; }
        });
        return at;
      }
      function tokenShape(k) {
        var c = k ? pal.woodsMoon : pal.woodsDay, deep = c.clone().multiplyScalar(k ? 0.27 : 0.5), list = [];
        function piece(shape, col, z) {
          var g = new THREE.ShapeGeometry(shape, 28).toNonIndexed(), n = g.attributes.position.count, a = new Float32Array(n * 3);
          for (var i = 0; i < n; i++) col.toArray(a, i * 3);
          g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(0, 0, z); list.push(g);
        }
        function disc(x, y, r) { var s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2, false); return s; }
        if (k) {   // a full moon: a disc with a rim and a few seas
          piece(disc(0, 0, 0.3), deep, 0); piece(disc(0, 0, 0.27), c, 0.004);
          [[-0.09, 0.08, 0.075], [0.1, 0.11, 0.045], [0.06, -0.09, 0.09], [-0.12, -0.1, 0.04]].forEach(function (q) { piece(disc(q[0], q[1], q[2]), deep, 0.008); });
        } else {   // a sun: a disc with a rim, and rays
          piece(disc(0, 0, 0.23), deep, 0.004); piece(disc(0, 0, 0.195), c, 0.008);
          for (var r = 0; r < 12; r++) {
            var a = r * Math.PI / 6, l = r % 2 ? 0.34 : 0.42, w = 0.13, s = new THREE.Shape();
            s.moveTo(Math.cos(a - w * 1.7) * 0.25, Math.sin(a - w * 1.7) * 0.25); s.lineTo(Math.cos(a) * l, Math.sin(a) * l); s.lineTo(Math.cos(a + w * 1.7) * 0.25, Math.sin(a + w * 1.7) * 0.25); s.closePath(); piece(s, deep, 0);
          }
        }
        return THREE.mergeGeometries(list);
      }
      var tokens = [], tokenMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide });
      TOKEN.ids.forEach(function (id, k) {
        var shape = tokenShape(k);
        TOKEN.near[k].forEach(function (near) {
          var m = new THREE.Mesh(shape, tokenMat);
          m.name = 'woods-token-' + id; m.visible = false; m.frustumCulled = false; root.add(m);
          tokens.push({ id: id, side: k, at: placeNear(near), mesh: m, fly: null, bob: tokens.length });
        });
      });
      function nearestCopy(x, to) { return x + Math.round((to - x) / WIDE) * WIDE; }
      function left(t) { return !!t.at && !ctx.token(TOKEN.puzzle, t.id); }   // (one found counts for all of its kind)
      function showTokens(k, through) {   // for the picture from eye
        tokens.forEach(function (t) {
          var m = t.mesh; m.visible = false; if (t.side !== k || through || !(t.fly || left(t))) return;
          var x = nearestCopy(t.at[0], eye.x), z = t.at[1], y = TOKEN.y + Math.sin(t.bob * 1.6) * 0.06, s;
          s = clamp((TOKEN.seen[1] - Math.hypot(x - eye.x, z - eye.z)) / (TOKEN.seen[1] - TOKEN.seen[0]), 0, 1);
          if (t.fly) { var f = ease(clamp(t.fly.t / TOKEN.fly, 0, 1)); x += (me.x - x) * f; z += (me.z - z) * f; y += (1 - y) * f; s *= 1 - f; }
          if (s < 0.01) return;
          m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = Math.atan2(eye.x - x, eye.z - z);
        });
      }
      function stepTokens(dt, k) {   // she takes one by walking into it
        tokens.forEach(function (t) {
          if (t.side !== k) return;
          if (!ctx.reduced()) t.bob += dt;
          if (t.fly && (t.fly.t += dt) >= TOKEN.fly) t.fly = null;
          if (!left(t) || Math.hypot(nearestCopy(t.at[0], me.x) - me.x, t.at[1] - me.z) > TOKEN.take) return;
          if (ctx.takeToken(TOKEN.puzzle, t.id) && !ctx.reduced()) t.fly = { t: 0 };
        });
      }

      /* ---------- What is near her, the next stretches' included: for walking, and for the runner ---------- */
      var me = new V3(), eye = new V3(), rounds = [], pillars = [], stones = [], from = [1e9, 1e9];
      function nearby(force) {
        if (!force && Math.hypot(me.x - from[0], me.z - from[1]) < 3) return;
        from = [me.x, me.z]; rounds = []; pillars = []; stones = [];
        for (var k = -1; k <= 1; k++) [[trees, pillars, 1.25], [rocks, stones, 0.85]].forEach(function (g) {
          g[0].forEach(function (t) {
            var x = t.x + k * WIDE; if (Math.abs(x - me.x) > 48 || Math.abs(t.z - me.z) > 48) return;
            g[1].push({ x: x, z: t.z, r: t.r }); if (Math.hypot(x - me.x, t.z - me.z) < 8) rounds.push([x, t.z, t.r * g[2]]);
          });
        });
      }

      /* ---------- Walking: flat ground, trunks and rocks, the arch's piers, the line behind it and the end of the woods ---------- */
      var _l = new V3(), _m = new V3(), PIER = [HW, HW + W.ring, ARCH.depth / 2, W.spring + 0.5];
      function pierNear(p, r) {   // how far p is from the nearer pier, as [dx, dz, distance]; null if no nearer than r
        if (p.y - r > PIER[3]) return null;
        var s = p.x < 0 ? -1 : 1, x = clamp(p.x * s, PIER[0], PIER[1]) * s, z = clamp(p.z, -PIER[2], PIER[2]), d = Math.hypot(p.x - x, p.z - z);
        return d < r ? [p.x - x, p.z - z, d] : null;
      }
      var worlds = [0, 1].map(function (k) {
        return {
          push: function (s, r, out) {
            local(k, s, _l); var x = 0, z = 0, hit = false, i, d, p = pierNear(_l, r);
            if (p) { hit = true; if (p[2] > 1e-6) { x += p[0] / p[2] * (r - p[2]); z += p[1] / p[2] * (r - p[2]); } else z += (_l.z < 0 ? -1 : 1) * (PIER[2] + r - Math.abs(_l.z)); }
            for (i = 0; i < rounds.length; i++) { var c = rounds[i], dx = _l.x - c[0], dz = _l.z - c[1], R = r + c[2]; d = dx * dx + dz * dz; if (d < R * R) { d = Math.sqrt(d) || 1e-6; x += dx / d * (R - d); z += dz / d * (R - d); hit = true; } }
            if (_l.z > LINE - r) { z -= _l.z - LINE + r; hit = true; }
            if (_l.z < FAR + r) { z += FAR + r - _l.z; hit = true; }
            if (hit) out.add(toWorldDir(k, x, z, _m));
            return hit;
          },
          inside: function (p, m) { return p.y < m || (local(k, p, _l), !!pierNear(_l, Math.max(m, 1e-6))); },   // (the camera: a tree in its way slims instead)
          floorRay: function (o, dir, most) { return dir.y < -0.999 && o.y >= 0 && o.y <= most ? o.y : null; }
        };
      });

      /* ---------- What is drawn of them ---------- */
      var BINS = 1800, cover = new Uint8Array(BINS), list = [], drawn = { trees: 0, grass: 0, rocks: 0 }, walker = false;
      function put(mesh, x, z, sx, sy, a) {
        var i = mesh.count; if (i >= mesh.instanceMatrix.count) return;
        mesh.count++; var e = mesh.instanceMatrix.array, o = i * 16, c = Math.cos(a), s = Math.sin(a);
        e[o] = c * sx; e[o + 1] = 0; e[o + 2] = -s * sx; e[o + 3] = 0; e[o + 4] = 0; e[o + 5] = sy; e[o + 6] = 0; e[o + 7] = 0; e[o + 8] = s * sx; e[o + 9] = 0; e[o + 10] = c * sx; e[o + 11] = 0; e[o + 12] = x; e[o + 13] = 0; e[o + 14] = z; e[o + 15] = 1;
      }
      function thin(d) { return clamp((SIGHT - d) / (SIGHT - CLEAR), 0, 1); }
      // how much of its thickness a trunk is drawn with: less the farther off, and less when it is right by the camera or between it
      // and her, so none ever fills the picture or hides her
      function slim(x, z, r, ex, ez) {
        var dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz), k = thin(d) * clamp((d - r - 0.3) / 1.9, 0, 1);
        if (!walker) return k;
        var hx = me.x - ex, hz = me.z - ez, l = Math.hypot(hx, hz) || 1, t = (dx * hx + dz * hz) / l;
        if (t > 0 && t < l) { var off = clamp((Math.abs(dx * hz - dz * hx) / l - 0.1) / (r + 0.45), 0, 1), fore = clamp((l - t - 0.35) / 0.5, 0, 1); k *= 1 - fore * (1 - Math.max(0.1, off * off * (3 - 2 * off))); }
        return k;
      }
      var _d = new V3(), one = new THREE.Matrix4();
      function grow(ex, ez, ahead, half, lone) {   // from ex, ez, the picture half wide either side of ahead (radians); lone: seen through the arch, from this far off
        var K = lone < 0 ? Math.ceil((SIGHT + WIDE / 2) / WIDE) : 0, i, k, t, d, s;
        all.forEach(function (m) { m.count = 0; }); list.length = 0; cover.fill(0);
        function sees(x, z, r, range) { var dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz); if (d > range) return 0; if (d < r + 4) return Math.max(d, 0.01); return Math.abs(wrap(Math.atan2(dx, dz) - ahead)) < half + Math.asin(Math.min(1, r / d)) ? d : 0; }
        for (k = -K; k <= K; k++) for (i = 0; i < trees.length; i++) { t = trees[i]; d = sees(t.x + k * WIDE, t.z, 1.6, SIGHT); if (d) list.push([d, t.x + k * WIDE, t]); }
        list.sort(function (a, b) { return a[0] - b[0]; });
        var perBin = BINS / (2 * Math.PI); drawn.trees = drawn.grass = drawn.rocks = 0;
        for (i = 0; i < list.length; i++) {
          var q = list[i], dd = q[0]; t = q[2]; var tr = t.r * slim(q[1], t.z, t.r, ex, ez); if (tr < 0.004) continue;
          if (dd > t.r + 0.4) {   // counted as hiding only what its thinnest part hides, hidden only if its widest is
            var a = Math.atan2(q[1] - ex, t.z - ez) + Math.PI, w = Math.asin(Math.min(1, tr * 0.42 / dd)), wide = (t.r * 1.25 + (dd < 45 ? 1.6 : 0.12)) / dd, b, hid = true;
            for (b = Math.floor((a - wide) * perBin); b <= Math.ceil((a + wide) * perBin); b++) if (!cover[(b + BINS) % BINS]) { hid = false; break; }
            if (hid) continue;
            for (b = Math.ceil((a - w) * perBin); b < Math.floor((a + w) * perBin); b++) cover[(b + BINS) % BINS] = 1;
          }
          put((dd < NEAR ? meshes.near : meshes.far)[t.v], q[1], t.z, tr, 1, t.a); drawn.trees++;
        }
        // (from farther off than a few metres in front of the arch the grass and the rocks are left out: they shrink away first)
        var small = lone < 0 ? 1 : clamp((17 - lone) / 6, 0, 1);
        if (small) for (k = -K; k <= K; k++) {
          for (i = 0; i < tufts.length; i++) { t = tufts[i]; d = sees(t.x + k * WIDE, t.z, 0.4, 42); if (d) { s = small * t.r * Math.min(1, (42 - d) / 8); put(meshes.grass, t.x + k * WIDE, t.z, s, s, t.a); drawn.grass++; } }
          for (i = 0; i < rocks.length; i++) { t = rocks[i]; d = sees(t.x + k * WIDE, t.z, t.r * 1.3, SIGHT); if (d) { s = small * t.r * thin(d); put(meshes.rock, t.x + k * WIDE, t.z, s, s, t.a); drawn.rocks++; } }
        }
        all.forEach(function (m) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; });
      }
      var painted = 0;   // the side the two colors are set for, and 2 more if they're the softer pair
      function paint(k) {
        var soft = ctx.soft(), as = k + (soft ? 2 : 0), white = soft ? pal.woodsSoftWhite : pal.woodsWhite, black = soft ? pal.woodsSoftBlack : pal.woodsBlack;
        if (as === painted) return; painted = as;
        var a = k ? black : white, b = k ? white : black;
        scene.background.copy(a); paper.color.copy(a); backdrop.material.color.copy(a); ink.color.copy(b); bark.color.copy(b); skin.color.copy(b); tint.color.copy(k ? pal.woodsNight : pal.woodsDay); standFor(k);
      }
      function ready(k, view, poly, her, fade) {
        paint(k); root.rotation.y = turn[k].angle; root.position.copy(W.o);
        local(k, _d.setFromMatrixPosition(view.matrixWorld), eye); walker = !!her; if (her) local(k, her, me);
        var ahead, half, i, x, d, s;
        if (poly) {   // through the arch: only what the part of it in the picture shows
          var lo = 1e9, hi = -1e9; ahead = null;
          poly.forEach(function (p) { local(k, p, _d); var a = Math.atan2(_d.x - eye.x, _d.z - eye.z); if (ahead == null) ahead = a; a = wrap(a - ahead); lo = Math.min(lo, a); hi = Math.max(hi, a); });
          half = (hi - lo) / 2 + 0.02; ahead += (lo + hi) / 2;
        } else {
          view.getWorldDirection(_d); var t = turn[k], fx = _d.x * t.c - _d.z * t.s, fz = _d.x * t.s + _d.z * t.c, level = Math.hypot(fx, fz);
          ahead = Math.atan2(fx, fz); half = level < 0.75 ? 4 : Math.atan(Math.tan(view.fov * Math.PI / 360) * view.aspect) / level + 0.1;
        }
        grow(eye.x, eye.z, ahead, half, poly ? Math.hypot(eye.x, eye.z) : -1);
        // the arches in the picture (theirs is the only color, so they show from far off), the ground under them and what fills them
        ctx.dayLight(light); ground.forEach(function (g) { g.color.copy(light); });
        lawns.forEach(function (l, j) { l[0].visible = l[1].visible = j === k; l[0].count = l[1].count = 0; });
        arches.count = stands.count = 0;
        for (i = poly ? 0 : -2; i <= (poly ? 0 : 2); i++) {
          x = i * WIDE; d = Math.hypot(x - eye.x, eye.z); s = clamp((AGAIN[1] - d) / (AGAIN[1] - AGAIN[0]), 0, 1);
          if (!s || (d > 14 && Math.abs(wrap(Math.atan2(x - eye.x, -eye.z) - ahead)) > half + Math.asin(9 / d))) continue;
          one.makeScale(s, s, s).setPosition(x, 0, 0);
          [arches, lawns[k][0], lawns[k][1]].concat(i ? [stands] : []).forEach(function (m) { m.setMatrixAt(m.count++, one); m.instanceMatrix.needsUpdate = true; });
        }
        [arches, stands].concat(lawns[k]).forEach(function (m) { m.visible = m.count > 0; });
        showTokens(k, !!poly);
        backdrop.visible = !poly && fade < 1; backdrop.position.copy(eye);
        stand.visible = !poly && fade > 0; stand.material.opacity = fade; line.visible = !poly; line.position.x = eye.x;
        if (runner.on && poly) other.root.visible = false; else other.root.visible = runner.on;
      }

      /* ---------- The runner: another Traveler who runs across in the distance, one at a time, in the trees' color, once you are RUN.into
         metres among the trees. She starts hidden behind a tree and runs along an arc round you to another such place, clear of
         every trunk and rock. There she goes on until something hides her from where you are by then, and is gone. If you come near, or
         nothing hides her in time, she fades. None under reduced motion ---------- */
      var other = M.traveler.create(THREE, pal), run = own(77), runner = { on: false, x: 0, z: 0, heading: 0, speed: 0, path: null, at: 0, fade: 1, late: 0, wait: RUN.every, to: null, seen: 0 }, drafting = null;
      other.root.visible = false; root.add(other.root);
      other.root.traverse(function (o) { if (o.isMesh) { var m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent || m.alphaTest > 0) o.visible = false; else o.material = skin; } });
      function shut(ex, ez, tx, tz, from, share) {   // does a trunk, as thick as it is drawn, stand on the line from ex, ez along tx, tz, past from (0 to 1) of the way?
        var q = tx * tx + tz * tz;
        for (var i = 0; i < pillars.length; i++) {
          var p = pillars[i], px = p.x - ex, pz = p.z - ez, t = (px * tx + pz * tz) / q; if (t <= from || t >= 1) continue;
          var dx = t * tx - px, dz = t * tz - pz, d = dx * dx + dz * dz, r = p.r * share; if (d >= r * r) continue;
          r *= slim(p.x, p.z, p.r, ex, ez); if (d < r * r) return true;
        }
        return false;
      }
      function hides(ex, ez, x, z, wide) {   // is all of her, at x, z, behind trunks as seen from ex, ez?
        var dx = x - ex, dz = z - ez, l = Math.hypot(dx, dz) || 1, nx = -dz / l * wide, nz = dx / l * wide;
        return [1, -1, 1 / 3, -1 / 3].every(function (f) { return shut(ex, ez, dx + nx * f, dz + nz * f, 0, 0.9); });
      }
      function free(x, z) {
        if (z < FAR + 5 || z > EDGE + 5) return false;
        for (var i = 0; i < pillars.length; i++) { var p = pillars[i], dx = p.x - x, dz = p.z - z, r = p.r + RUN.clear; if (dx * dx + dz * dz < r * r) return false; }
        for (i = 0; i < stones.length; i++) { p = stones[i]; dx = p.x - x; dz = p.z - z; r = p.r * 0.8 + 0.3; if (dx * dx + dz * dz < r * r) return false; }
        return true;
      }
      function behind(p, ex, ez) { var dx = p.x - ex, dz = p.z - ez, l = Math.hypot(dx, dz) || 1, k = p.r + 0.5; return [p.x + dx / l * k, p.z + dz / l * k]; }
      function against(ex, ez, x, z) {   // is there a trunk behind her, as seen from there? The camera looks down on her, so only so far back: beyond that it is ground
        var k = eye.y / Math.max(0.3, eye.y - 1.1); return shut(ex, ez, (x - ex) * k, (z - ez) * k, 1 / k, 1);
      }
      // a way across what the camera sees, null if there is none, undefined while still looking (a few tries each frame, so it
      // never holds one up): of the first few found, the one that shows her most
      function plan(look, half) {
        var ex = eye.x, ez = eye.z, D = drafting;
        if (!D) D = drafting = { look: look, ex: ex, ez: ez, spots: [], best: null, found: 0, tries: 0, next: 0, list: pillars };
        if (D.list !== pillars || Math.hypot(ex - D.ex, ez - D.ez) > 1) { drafting = null; return null; }
        for (var n0 = 0; n0 < 60 && D.next < pillars.length; n0++) {
          var p0 = pillars[D.next++], b0 = behind(p0, ex, ez), dx0 = b0[0] - ex, dz0 = b0[1] - ez, d0 = Math.hypot(dx0, dz0), a0 = wrap(Math.atan2(dx0, dz0) - D.look);
          if (d0 > RUN.near + 4 && d0 < RUN.far && Math.abs(a0) < half && hides(ex, ez, b0[0], b0[1], RUN.thin) && free(b0[0], b0[1])) D.spots.push({ p: p0, a: a0, d: d0 });
        }
        if (D.next < pillars.length) return undefined;
        for (var go = 0; go < 10 && D.tries < 200 && D.found < 8 && D.spots.length > 1; go++, D.tries++) {
          var A = D.spots[Math.floor(run() * D.spots.length)], B = D.spots[Math.floor(run() * D.spots.length)], turnBy = B.a - A.a, long = Math.abs(turnBy) * (A.d + B.d) / 2;
          if (long < 6 || long > 32 || Math.abs(A.d - B.d) > 8) continue;
          var bulge = (run() * 2 - 1) * 4, n = Math.ceil(long / 0.25), path = [], seen = 0;
          for (var i = 0; i <= n; i++) {
            var u = i / n, d = A.d + (B.d - A.d) * ease(u) + bulge * Math.sin(Math.PI * u), a = D.look + A.a + turnBy * u, x = ex + Math.sin(a) * d, z = ez + Math.cos(a) * d;
            if (!free(x, z)) break;
            path.push([x, z]); if (i % 2 === 0 && !hides(ex, ez, x, z, 0.15) && !against(ex, ez, x, z)) seen += 2;
          }
          if (path.length === n + 1 && seen > 10) { D.found++; if (!D.best || seen > D.best.seen) D.best = { path: path, to: B.p, seen: seen }; }
        }
        if (D.tries < 200 && D.found < 8 && D.spots.length > 1) return undefined;
        drafting = null; var best = D.best; return best && hides(ex, ez, best.path[0][0], best.path[0][1], RUN.thin) ? best : null;
      }
      function endRun() { runner.on = false; other.root.visible = false; drafting = null; runner.wait = RUN.every * (0.7 + 0.6 * run()); }
      function stepRunner(dt, k) {
        if (ctx.reduced()) { if (runner.on) endRun(); return; }
        if (!runner.on) {
          if (me.z > EDGE - RUN.into) return;
          runner.wait -= dt; if (runner.wait > 0) return;
          var c = ctx.camera; c.getWorldDirection(_d); var t = turn[k];
          var way = plan(Math.atan2(_d.x * t.c - _d.z * t.s, _d.x * t.s + _d.z * t.c), Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) * 0.95);
          if (!way) { if (way === null) runner.wait = 0.3; return; }
          runner.on = true; runner.seen++; runner.path = way.path; runner.to = way.to; runner.at = runner.speed = runner.late = 0; runner.fade = 1; runner.x = way.path[0][0]; runner.z = way.path[0][1];
          runner.heading = Math.atan2(-(way.path[2][0] - runner.x), -(way.path[2][1] - runner.z));
        }
        var ox = runner.x, oz = runner.z, last = runner.path.length - 1, leaving = Math.hypot(runner.x - me.x, runner.z - me.z) < RUN.shy;
        runner.speed += (ctx.move.run - runner.speed) * (1 - Math.exp(-dt * 7)); runner.at += runner.speed * dt / 0.25;
        if (runner.at < last) { var i = Math.floor(runner.at), f = runner.at - i, p = runner.path[i], q = runner.path[i + 1]; runner.x = p[0] + (q[0] - p[0]) * f; runner.z = p[1] + (q[1] - p[1]) * f; }
        else {   // round the last tree, to behind it as you see it now
          runner.late += dt; var g = behind(runner.to, eye.x, eye.z), dx = g[0] - runner.x, dz = g[1] - runner.z, l = Math.hypot(dx, dz), s = Math.min(l, runner.speed * dt);
          if (l > 0.01) { runner.x += dx / l * s; runner.z += dz / l * s; }
          if (hides(eye.x, eye.z, runner.x, runner.z, RUN.wide)) { endRun(); return; }
          if (runner.late > 0.5) leaving = true;
        }
        if (leaving || runner.fade < 1) { runner.fade -= dt / 0.3; if (runner.fade <= 0) { endRun(); return; } }
        var vx = runner.x - ox, vz = runner.z - oz, v = dt > 0 ? Math.hypot(vx, vz) / dt : 0; if (v > 0.3) runner.heading += wrap(Math.atan2(-vx, -vz) - runner.heading) * Math.min(1, dt * 11);
        skin.opacity = clamp(runner.fade, 0, 1); other.root.position.set(runner.x, 0, runner.z); other.root.rotation.y = runner.heading; other.update(dt, v, { walk: ctx.move.walk, run: ctx.move.run, reduced: false });
      }

      return {
        scene: scene, dress: dress, ready: ready,
        world: function (k) { return worlds[k]; },
        enter: function (k, p) { endRun(); local(k, p, me); nearby(true); },
        roll: function (k, p) {
          local(k, p, me); var s = me.x > WIDE / 2 ? -WIDE : me.x < -WIDE / 2 ? WIDE : 0;
          if (s) {
            me.x += s; from[0] += s; drafting = null;
            [pillars, stones].forEach(function (l) { l.forEach(function (q) { q.x += s; }); }); rounds.forEach(function (c) { c[0] += s; });
            if (runner.on) { runner.x += s; runner.path.forEach(function (q) { q[0] += s; }); }
          }
          nearby(false);
          return s ? toWorldDir(k, s, 0, _m) : null;
        },
        step: function (dt, here, view) {
          if (here != null) stepTokens(dt, here); else tokens.forEach(function (t) { t.fly = null; });
          if (here == null || view !== here) { if (runner.on) endRun(); return; }
          walker = true; local(here, _d.setFromMatrixPosition(ctx.camera.matrixWorld), eye);
          stepRunner(dt, here);
        },
        soft: function (k, p) { local(k, p, _l); return Math.abs(_l.x) > 0.6 || _l.z < -6 || _l.z > 2; },   // the path under the arch is stone (pathEdge)
        busy: function () { return runner.on || tokens.some(function (t) { return !!t.fly; }); },
        debug: function () {
          return { wide: WIDE, edge: EDGE, far: FAR, line: LINE, front: FRONT, back: BACK, me: me.toArray(), eye: eye.toArray(), drawn: Object.assign({}, drawn), dealt: { trees: trees.length, rocks: rocks.length, tufts: tufts.length },
            runner: { on: runner.on, x: runner.x, z: runner.z, fade: runner.fade, seen: runner.seen, wait: runner.wait }, trees: trees,
            tokens: tokens.map(function (t) { return { id: t.id, side: t.side, at: t.at, left: left(t), shown: t.mesh.visible, scale: t.mesh.visible ? t.mesh.scale.x : 0, pos: t.mesh.position.toArray(), mesh: t.mesh }; }), rocks: rocks, paper: paper, tall: TOP, sight: SIGHT };
        },
        point: function (k, x, z) { return new V3(x, 0, z).applyMatrix4(turn[k].m).toArray(); },
        runner: other.root   // (scripted checks)
      };
    }
  });
})();
