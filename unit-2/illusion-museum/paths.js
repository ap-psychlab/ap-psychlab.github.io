/* Hall of Illusions — forced-perspective paths: APPSYCH_MUSEUM.paths
 *
 * Load after registry.js and collision.js, before the exhibits. A path (a bridge, a stair) stands in pieces that hang apart, each
 * at its own distance. From one spot they can be turned and slid until they make the picture of one unbroken path; then
 * they come together along the lines of sight, and the path can be walked. An exhibit gives the path (its shape, its
 * pieces, where it stands) and gets back its hooks: exhibits/broken-bridge.js is the example.
 *
 * HOW IT WORKS
 *   The path is described whole, as it is walked, in metres. A piece hangs at its scale times that distance from the eye, and is
 *   that many times as large (a point p of it is drawn at eye + scale × (p − eye)). Every point then stays on its own line of
 *   sight, so once a piece's own move (a turn or a slide) is back at 0, the picture from the eye is the whole path's, whatever
 *   the scales are.
 *   Pieces meet at joints. A joint is cut along the plane through the eye and the joint's line on the floor: the cut is seen edge
 *   on, so no cut face shows from the spot and neither piece covers the other, whichever is nearer.
 *   What still has to be right in the path itself: a piece that covers part of another from the eye (not its neighbour across a
 *   joint) needs the smaller scale of the two.
 *   Colours are flat tones by which way a face points, unlit: two pieces at different distances from a lamp would never match.
 *   Everything is one mesh; a piece that moves has its vertices written again.
 *
 * COORDINATES — the path's own: u ahead, v to the right, y up (world height). frame: { at: [x, z], bearing } puts u = v = 0
 *   and points u along a compass bearing.
 *
 * paths.create(ctx, o) → the exhibit's hooks (registry.js, HOOKS). o:
 *   frame, eye    as above; eye: [u, v, y]
 *   pieces        [{ id, scale, turn: true, or slide: [du, dv, dy] (a unit vector), range: [lo, hi], start, tol, step }, …]:
 *                 turn moves round an upright line through its middle (start, tol and step in degrees), slide along a line
 *                 (metres, where it hangs). tol: let go this near, it settles into line; step: an arrow key's move (more than tol).
 *                 A piece with neither stays put (give it scale 1)
 *   joints        [{ between: [id, id], line: [[u, v, y], [u, v, y]], beyond: [u, v, y] }]: beyond is any point on the second's side
 *   solids        [{ in: [id, …], lo: [u, v, y], hi: [u, v, y], tone }] or, for an upright prism, { in, ring: [[u, v], …], y: [y0, y1],
 *                 tone }. in: the piece it belongs to, or the pieces in a row it runs through, cut at each joint between them.
 *                 Convex only. tone: stone, kerb, edge or line (the inlaid line, which lights up when the path is whole)
 *   along(u, v)   how far along the path a point is (m), for the light running down the line
 *   floors        [{ lo, hi } or { at: [u, v], r, y: [y0, y1] }, …]: what is walked on once the path is whole
 *   walls         [[[u, v], [u, v], y], …]: unseen walls from one point to the next, standing on height y, that keep her on it (the
 *                 path is on their left, looking from the first point to the second)
 *   figure        [u, v, y]: where the figure of you stands in the view named by plan
 *   plan          the ids of the views that show the lines of sight and the figure
 *   whole(built)  called when the path can be walked, and again at each leaving (open what leads to it here); built: true when it
 *                 was solved before and has just been built, so nothing should be seen to open
 *   words         { apart, together, mix, line, whole, spread }: the buttons once it's solved and what the line beside them says
 *
 * Collision: a piece hanging apart has a box that goes with it, for the camera. The box's reach (br) is given with room to spare
 * before the world is built, since the world's grid is made once. The path's floors and walls are on only once it's solved.
 * Its walls don't stop the camera, and a low unseen strip outside each tells the fox there is no floor there. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE || !M.collision) return;
  var THREE = window.THREE, V3 = THREE.Vector3, C = M.collision, D2R = Math.PI / 180;
  var REST = 0.6, JOIN = 1.5, LIGHT = 1.1;   // solved: the pause before the pieces come together, how long they take, and the light along the line (s)
  var HAIR = 0.004;                          // each piece runs this far over a joint (m), or a hairline of what's behind would show between the two
  var WALL = 1.1, STRIP = { out: 1, h: 0.45 };

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mid(pts) { var m = [0, 0, 0]; pts.forEach(function (p) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(function (x) { return x / pts.length; }); }

  /* Solids: a list of flat faces { pts, tone } */
  function prism(ring, y0, y1, tone) {
    var out = [{ tone: tone, pts: ring.map(function (p) { return [p[0], p[1], y1]; }) }, { tone: tone, pts: ring.map(function (p) { return [p[0], p[1], y0]; }) }];
    ring.forEach(function (p, i) { var q = ring[(i + 1) % ring.length]; out.push({ tone: tone, pts: [[p[0], p[1], y0], [q[0], q[1], y0], [q[0], q[1], y1], [p[0], p[1], y1]] }); });
    return out;
  }
  function solidOf(s) {
    if (s.ring) return prism(s.ring, s.y[0], s.y[1], s.tone);
    return prism([[s.lo[0], s.lo[1]], [s.hi[0], s.lo[1]], [s.hi[0], s.hi[1]], [s.lo[0], s.hi[1]]], s.lo[2], s.hi[2], s.tone);
  }
  // the part of a solid where n·p ≤ c, closed with a cut face
  function cut(solid, n, c) {
    var out = [], rim = [];
    solid.forEach(function (f) {
      var pts = [];
      f.pts.forEach(function (p, i) {
        var q = f.pts[(i + 1) % f.pts.length], sp = dot(n, p) - c, sq = dot(n, q) - c;
        if (sp <= 1e-9) pts.push(p);
        if ((sp < -1e-9 && sq > 1e-9) || (sp > 1e-9 && sq < -1e-9)) { var t = sp / (sp - sq), m = [0, 1, 2].map(function (k) { return p[k] + (q[k] - p[k]) * t; }); pts.push(m); rim.push(m); }
        else if (Math.abs(sp) <= 1e-9) rim.push(p);
      });
      if (pts.length >= 3) out.push({ tone: f.tone, pts: pts });
    });
    if (!out.some(function (f) { return f.pts.some(function (p) { return dot(n, p) < c - 1e-6; }); })) return [];
    rim = rim.filter(function (p, i) { return rim.every(function (q, j) { return j >= i || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-7; }); });
    if (rim.length < 3) return out;
    var m = mid(rim), ax = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0])), ay = cross(n, ax);
    rim = rim.map(function (p) { var d = sub(p, m); return { p: p, a: Math.atan2(dot(d, ay), dot(d, ax)) }; }).sort(function (x, y) { return x.a - y.a; });
    out.push({ tone: 'cut', pts: rim.map(function (r) { return r.p; }) });
    return out;
  }

  function create(ctx, o) {
    var pal = ctx.pal, k = ctx.kit, eye = o.eye;
    var b = o.frame.bearing * D2R, A = [Math.sin(b), 0, -Math.cos(b)], R = [Math.cos(b), 0, Math.sin(b)];   // ahead and to the right, in the world
    function world(p) { return [o.frame.at[0] + A[0] * p[0] + R[0] * p[1], p[2], o.frame.at[1] + A[2] * p[0] + R[2] * p[1]]; }
    function dir(d) { return new V3(A[0] * d[0] + R[0] * d[1], d[2], A[2] * d[0] + R[2] * d[1]); }
    var EYE = new V3().fromArray(world(eye));

    /* ---------- The pieces, cut from the whole path ---------- */
    var list = o.pieces.map(function (d, i) {
      return { i: i, d: d, id: d.id, moves: !!(d.turn || d.slide), solids: [], q: 0, to: null, tol: d.tol * (d.turn ? D2R : 1), step: d.step * (d.turn ? D2R : 1), start: (d.start || 0) * (d.turn ? D2R : 1) };
    });
    function piece(id) { return list.filter(function (p) { return p.id === id; })[0]; }
    // the plane to cut a joint by, its line moved hair metres toward the second piece's side
    function joint(a, c, hair) {
      var j = o.joints.filter(function (x) { return x.between[0] === a && x.between[1] === c; })[0], l = j.line;
      var side = unit([l[0][1] - l[1][1], l[1][0] - l[0][0], 0]), way = dot(side, sub(j.beyond, l[0])) > 0 ? hair : -hair;
      l = l.map(function (p) { return [p[0] + side[0] * way, p[1] + side[1] * way, p[2]]; });
      var n = unit(cross(sub(l[0], eye), sub(l[1], eye))), at = dot(n, eye);
      if (dot(n, j.beyond) < at) { n = n.map(function (x) { return -x; }); at = -at; }
      return { n: n, c: at };
    }
    o.solids.forEach(function (s) {
      var rest = solidOf(s);
      for (var i = 0; i < s.in.length - 1; i++) {
        var a = joint(s.in[i], s.in[i + 1], HAIR), c = joint(s.in[i], s.in[i + 1], -HAIR), near = cut(rest, a.n, a.c);
        if (near.length) piece(s.in[i]).solids.push(near);
        rest = cut(rest, c.n.map(function (x) { return -x; }), -c.c);
        if (!rest.length) return;
      }
      piece(s.in[s.in.length - 1]).solids.push(rest);
    });

    /* ---------- One mesh: each piece's own vertices, written again when it moves ---------- */
    var TONES = { stone: pal.pathStone, kerb: pal.pathKerb, edge: pal.pathEdge, line: pal.pathLine, cut: pal.pathCut }, total = 0;
    list.forEach(function (p) {
      p.pts = []; p.nor = []; p.tone = [];
      var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      p.solids.forEach(function (faces) {
        var c = mid([].concat.apply([], faces.map(function (f) { return f.pts; })));
        faces.forEach(function (f) {
          for (var q = 1; q < f.pts.length - 1; q++) {
            // (u ahead, v right and y up are left-handed: the turn is the other way round from the usual)
            var t = [f.pts[0], f.pts[q], f.pts[q + 1]], n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))), out = dot(n, sub(t[0], c)) > 0;
            if (out) t = [t[0], t[2], t[1]]; else n = n.map(function (x) { return -x; });
            t.forEach(function (v) { p.pts.push(v); p.nor.push(n); p.tone.push(f.tone); for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], v[a]); hi[a] = Math.max(hi[a], v[a]); } });
          }
        });
      });
      p.lo = lo; p.hi = hi; p.mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      p.from = total; total += p.pts.length;
    });
    var geo = new THREE.BufferGeometry(), pos = new Float32Array(total * 3), col = new Float32Array(total * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var paint = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }); paint.name = 'path-stone';
    var mesh = new THREE.Mesh(geo, paint); mesh.name = 'path';
    k.object(mesh);
    // (at night the stone, cool already, takes only part of the sky light's blue, and is dimmer)
    ctx.time(function (night, tint) { var g = 0.3 * tint.r + 0.6 * tint.g + 0.1 * tint.b; paint.color.setRGB(g, g, g).lerp(tint, 1 - 0.6 * night).multiplyScalar(1 - 0.38 * night); });

    var apart = 1, lit = 0, focused = null;   // apart: 1 each piece at its own distance, 0 all in their true places. lit: how far down the line the light has run (0 to 1)
    var longest = 0;
    list.forEach(function (p) { p.run = p.pts.map(function (v, i) { return p.tone[i] === 'line' ? o.along(v[0], v[1]) : 0; }); longest = Math.max(longest, Math.max.apply(null, p.run)); });
    function size(p) { return Math.pow(p.d.scale, apart); }
    // a point of piece p (the path's coordinates, as it stands whole) where it is now
    function now(p, v, s) {
      var x = v[0], y = v[1], z = v[2], d = p.d;
      if (d.turn && p.q) { var c = Math.cos(p.q), sn = Math.sin(p.q), du = x - p.mid[0], dv = y - p.mid[1]; x = p.mid[0] + du * c - dv * sn; y = p.mid[1] + du * sn + dv * c; }
      x = eye[0] + (x - eye[0]) * s; y = eye[1] + (y - eye[1]) * s; z = eye[2] + (z - eye[2]) * s;
      if (d.slide && p.q) { x += d.slide[0] * p.q; y += d.slide[1] * p.q; z += d.slide[2] * p.q; }
      return [x, y, z];
    }
    var _c = new THREE.Color();
    function shade(p) {
      var c = p.d.turn ? Math.cos(p.q) : 1, sn = p.d.turn ? Math.sin(p.q) : 0;
      for (var i = 0; i < p.pts.length; i++) {
        var n = p.nor[i], t = p.tone[i], u = n[0] * c - n[1] * sn, v = n[0] * sn + n[1] * c, f = 1;
        _c.copy(TONES[t]);
        if (t === 'line') _c.lerp(pal.pathLit, Math.max(0, Math.min(1, (lit * (longest + 1) - p.run[i]) / 1)));
        else {
          f = 0.64 + (n[2] > 0 ? 0.36 : 0.24) * n[2] + (1 - Math.abs(n[2])) * (0.1 * v - 0.08 * u);
          if (focused === p) _c.lerp(pal.ring, 0.45);
        }
        _c.multiplyScalar(f).toArray(col, (p.from + i) * 3);
      }
      geo.attributes.color.needsUpdate = true;
    }
    var hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }), _x = new V3(), _y = new V3(), _z = new V3();
    function put(p) {
      var s = size(p);
      for (var i = 0; i < p.pts.length; i++) { var w = world(now(p, p.pts[i], s)), j = (p.from + i) * 3; pos[j] = w[0]; pos[j + 1] = w[1]; pos[j + 2] = w[2]; }
      geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
      if (!p.moves) return;
      var a = p.d.turn ? p.q : 0;
      _x.copy(dir([Math.cos(a), Math.sin(a), 0])); _z.copy(dir([-Math.sin(a), Math.cos(a), 0])); _y.set(0, 1, 0);
      p.hit.position.fromArray(world(now(p, p.mid, s))); p.hit.scale.setScalar(s);
      p.hit.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(_x, _y, _z));
      p.hit.updateMatrixWorld();
      p.box.c.copy(p.hit.position); p.box.a[0].copy(_x); p.box.a[1].copy(_y); p.box.a[2].copy(_z);
      p.box.h.set((p.hi[0] - p.lo[0]) / 2, (p.hi[2] - p.lo[2]) / 2, (p.hi[1] - p.lo[1]) / 2).multiplyScalar(s);
    }
    var movers = list.filter(function (p) { return p.moves; });
    movers.forEach(function (p) {
      // (what the pointer picks is the piece's own shape, so the point it's taken by is on its surface and stays under the pointer)
      var h = new Float32Array(p.pts.length * 3), g = new THREE.BufferGeometry();
      p.pts.forEach(function (v, i) { h[i * 3] = v[0] - p.mid[0]; h[i * 3 + 1] = v[2] - p.mid[2]; h[i * 3 + 2] = v[1] - p.mid[1]; });
      g.setAttribute('position', new THREE.BufferAttribute(h, 3));
      p.hit = new THREE.Mesh(g, hitMat);
      k.object(p.hit);
      p.box = ctx.collide(new C.Box(new V3(), new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1), new V3(1, 1, 1)));
    });

    /* ---------- What is walked on, once it's whole ---------- */
    var ground = [];
    function never() { return false; }
    function box(lo, hi, turn) {   // turn: a box along another direction, { at, along, across, half: [along, y, across] }
      var c = turn ? new V3().fromArray(world(turn.at)) : new V3().fromArray(world([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]));
      var h = turn ? new V3().fromArray(turn.half) : new V3((hi[0] - lo[0]) / 2, (hi[2] - lo[2]) / 2, (hi[1] - lo[1]) / 2);
      var s = ctx.collide(new C.Box(c, turn ? dir(turn.along) : dir([1, 0, 0]), new V3(0, 1, 0), turn ? dir(turn.across) : dir([0, 1, 0]), h));
      ground.push(s);
      return s;
    }
    o.floors.forEach(function (f) {
      if (!f.at) { box(f.lo, f.hi); return; }
      var w = world([f.at[0], f.at[1], 0]);
      ground.push(ctx.collide(new C.Cyl(w[0], w[2], f.r, f.y[0], f.y[1])));
    });
    o.walls.forEach(function (w) {
      var a = w[0], c = w[1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), al = [(c[0] - a[0]) / l, (c[1] - a[1]) / l, 0], out = [-al[1], al[0], 0];   // out: to the right of the way from a to c
      var m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      box(0, 0, { at: [m[0] + out[0] * 0.07, m[1] + out[1] * 0.07, w[2] + WALL / 2], along: al, across: out, half: [l / 2, WALL / 2, 0.07] }).inside = never;
      var s = box(0, 0, { at: [m[0] + out[0] * STRIP.out / 2, m[1] + out[1] * STRIP.out / 2, w[2] + STRIP.h / 2], along: al, across: out, half: [l / 2, STRIP.h / 2, STRIP.out / 2] });
      s.push = never; s.ray = null;
    });
    function walk(on) { ground.forEach(function (s) { s.off = !on; }); movers.forEach(function (p) { p.box.off = on; }); }

    /* ---------- The view of the lines of sight: one through each joint's middle, and you at the spot ---------- */
    var rays = [];
    function reach() { rays.forEach(function (r) { r.mesh.scale.y = Math.max(size(r.a), size(r.b)); }); }
    var plan = new THREE.Group(); plan.name = 'path-plan'; plan.visible = false; k.object(plan);
    (function () {
      var gold = new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: 0.85, toneMapped: false, fog: false });
      o.joints.forEach(function (j) {   // each as long as it takes to reach the farther of its two pieces (reach())
        var d = new V3().fromArray(world(mid(j.line))).sub(EYE);
        var m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, d.length(), 6, 1, true).translate(0, d.length() / 2, 0), gold);
        m.position.copy(EYE); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
        rays.push({ mesh: m, a: piece(j.between[0]), b: piece(j.between[1]) }); plan.add(m);
      });
      var foot = new THREE.RingGeometry(0.42, 0.5, 40).rotateX(-Math.PI / 2), f = world(o.figure); foot.translate(f[0], f[1] + 0.01, f[2]);
      plan.add(new THREE.Mesh(foot, gold));
      var you = M.traveler.statue(THREE, pal), N = you.attributes.normal, S = you.attributes.shade, yc = [], light = new V3(0.5, 0.8, 0.3).normalize(), n = new V3();
      for (var i = 0; i < N.count; i++) { var g = (0.45 + 0.55 * Math.max(0, n.fromBufferAttribute(N, i).dot(light))) * S.getX(i); yc.push(pal.ring.r * g, pal.ring.g * g, pal.ring.b * g); }
      you.setAttribute('color', new THREE.Float32BufferAttribute(yc, 3));
      var figure = new THREE.Mesh(you, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }));
      figure.position.fromArray(f); figure.rotation.y = -b; plan.add(figure);
      plan.traverse(function (x) { x.layers.set(1); });
    })();

    /* ---------- Playing ---------- */
    var ui = {}, open = false, drag = null, mixed = false, joining = null;   // joining: seconds since the last piece fell into line
    var want = null;                                                         // the value apart is on its way to, or null
    function all() { list.forEach(function (p) { put(p); shade(p); }); reach(); }
    function inLine() { return movers.every(function (p) { return p.q === 0; }); }
    function moving() { return movers.some(function (p) { return p.to != null; }) || want != null || joining != null; }
    function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
    function limit(p, q) { return p.d.turn ? wrap(q) : Math.max(p.d.range[0], Math.min(p.d.range[1], q)); }
    function set(p, q) { p.q = Math.abs(q) < 1e-6 ? 0 : q; put(p); if (p.d.turn) shade(p); }
    function send(p, q) { if (ctx.reduced()) { p.to = null; set(p, q); } else p.to = q; }
    function free() { return !ctx.isSolved() || mixed; }   // whether the pieces can be taken
    function whole(built) {   // the path as it's walked, whatever was going on
      movers.forEach(function (p) { p.to = null; p.q = 0; });
      apart = 0; want = null; joining = null; lit = 1; mixed = false; drag = null;
      all(); walk(true); o.whole(built === true);
    }
    function rest() {   // a piece has stopped
      if (movers.some(function (p) { return p.to != null; }) || joining != null) return;
      if (free() && inLine()) {
        mixed = false; joining = 0;
        if (focused) { var was = focused; focused = null; shade(was); }   // (nothing can be taken now)
        ctx.solve();
        if (ctx.reduced()) { joining = null; lit = 1; apart = 0; all(); }
      }
      sync();
    }
    function settle(p) { if (Math.abs(p.q) <= p.tol && p.q !== 0) send(p, 0); rest(); }
    function mix() { mixed = true; joining = null; lit = 0; apart = 1; want = null; all(); movers.forEach(function (p) { send(p, p.start); }); sync(); }
    function spread(to) { if (ctx.reduced()) { apart = to; all(); } else want = to; sync(); }
    function sync() {   // its controls come with solving it (nothing offers the answer before)
      if (!ui.el || !ctx.isSolved()) return;
      if (!ui.join) {
        ui.join = document.createElement('button'); ui.mix = document.createElement('button');
        [ui.join, ui.mix].forEach(function (x) { x.type = 'button'; x.className = 'btn alt'; ui.el.appendChild(x); });
        ui.join.addEventListener('click', function () { if (!mixed && joining == null) spread((want == null ? apart : want) > 0.5 ? 0 : 1); });
        ui.mix.addEventListener('click', function () { if (joining != null) return; if (mixed) { movers.forEach(function (p) { send(p, 0); }); if (ctx.reduced()) rest(); } else mix(); });
        ui.line = document.createElement('span'); ui.line.className = 'view-read'; ui.line.setAttribute('role', 'status');
        ui.el.appendChild(ui.line); ui.el.hidden = false;
      }
      var far = joining != null ? false : (want == null ? apart : want) > 0.5;
      ui.join.hidden = mixed;
      ui.join.textContent = far ? o.words.together : o.words.apart;
      ui.mix.textContent = mixed ? o.words.line : o.words.mix;
      ui.line.textContent = mixed ? '' : far ? o.words.spread : o.words.whole;
    }
    // how far along its slide the point a piece was taken by has gone: the point of its line nearest the pointer's ray
    var _d = new V3(), _w = new V3();
    function slid(p, ray) {
      _d.copy(dir(p.d.slide)); _w.subVectors(drag.point, ray.origin);
      var c = _d.dot(ray.direction), den = 1 - c * c;
      return den < 1e-3 ? p.q : drag.q0 + (c * _w.dot(ray.direction) - _w.dot(_d)) / den;
    }

    if (ctx.isSolved()) whole(true); else { movers.forEach(function (p) { p.q = p.start; }); all(); walk(false); }
    // (room to spare in each box's reach for wherever its piece can go: header, Collision)
    movers.forEach(function (p) { p.box.br = p.box.h.length() + (p.d.range ? Math.max(Math.abs(p.d.range[0] - p.q), Math.abs(p.d.range[1] - p.q)) : 0) + 0.5; });

    return {
      pieces: function () { return free() && joining == null ? movers.map(function (p) { return p.hit; }) : []; },
      grab: function (h, point) {
        var p = movers.filter(function (x) { return x.hit === h; })[0];
        if (!p || joining != null) return false;
        if (p.to != null) { set(p, p.to); p.to = null; }
        drag = { p: p, q0: p.q, point: point.clone() };
        return true;
      },
      drag: function (dx, dy, view, h, ray) {
        if (!h || !drag) return;
        var p = drag.p;
        set(p, limit(p, p.d.turn ? p.q - dx * 0.01 : slid(p, ray)));
      },
      drop: function () { var p = drag && drag.p; drag = null; if (p) settle(p); },
      focus: function (h) {
        var was = focused; focused = movers.filter(function (x) { return x.hit === h; })[0] || null;
        if (was) shade(was); if (focused) shade(focused);
      },
      key: function (code, view, h) {
        var p = movers.filter(function (x) { return x.hit === h; })[0], s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[code];
        if (!p || !s || joining != null) return false;
        if (p.to != null) { set(p, p.to); p.to = null; }
        set(p, limit(p, p.q + (p.d.turn ? -s : s) * p.step));
        settle(p);
        return true;
      },
      update: function (dt) {
        var stopped = false;
        movers.forEach(function (p) {
          if (p.to == null) return;
          var d = p.d.turn ? wrap(p.to - p.q) : p.to - p.q, m = dt * Math.max(p.d.turn ? 0.5 : 0.3, Math.abs(d) * 6);
          if (Math.abs(d) <= m) { set(p, p.to); p.to = null; stopped = true; } else set(p, p.q + Math.sign(d) * m);
        });
        if (stopped) rest();
        if (joining != null) {
          joining += dt;
          lit = Math.min(1, joining / LIGHT);
          var j = Math.max(0, Math.min(1, (joining - REST) / JOIN));
          apart = 1 - j * j * (3 - 2 * j);
          if (j >= 1) { joining = null; apart = 0; }
          all(); if (joining == null) sync();
        } else if (want != null) {
          var g = want - apart, st = dt / JOIN;
          if (Math.abs(g) <= st) { apart = want; want = null; } else apart += Math.sign(g) * st;
          list.forEach(put); reach();
        }
      },
      view: function (id) { open = true; plan.visible = o.plan.indexOf(id) >= 0; },
      controls: function (el) { open = true; ui = { el: el }; sync(); },
      solved: function () { if (!open) whole(); },   // (solved with its view open, it comes together there: update())
      leave: function () {
        open = false; ui = {}; plan.visible = false;
        if (ctx.isSolved()) whole();
        else { drag = null; movers.forEach(function (p) { if (p.to != null) { set(p, p.to); p.to = null; } }); }
      },
      /* for scripted checks only: a piece's move ({ piece, q }: degrees or metres) or how far apart they stand ({ apart }) */
      set: function (a) { if (a.apart != null) { apart = a.apart; want = null; all(); } if (a.piece != null) { var p = piece(a.piece); p.to = null; set(p, limit(p, a.q * (p.d.turn ? D2R : 1))); } },
      debug: function () {
        return { eye: EYE.toArray(), apart: apart, lit: lit, mixed: mixed, moving: moving(), triangles: total / 3,
          pieces: list.map(function (p) {
            var s = size(p), w = [];
            for (var i = 0; i < p.pts.length; i++) w.push(world(now(p, p.pts[i], s)));
            return { id: p.id, moves: p.moves, turn: !!p.d.turn, q: p.q / (p.d.turn ? D2R : 1), scale: p.d.scale, tol: p.d.tol, step: p.d.step, start: p.d.start, range: p.d.range || null, pts: w, mid: world(now(p, p.mid, s)), off: p.moves ? !!p.box.off : null };
          }),
          joints: o.joints.map(function (j) { return { between: j.between, ends: j.between.map(function (id) { var p = piece(id), s = size(p); return j.line.map(function (v) { return world(now(p, v, s)); }); }) }; }),
          walk: ground.map(function (g) { return !g.off; }) };
      }
    };
  }

  M.paths = { create: create };
})();
