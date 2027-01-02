/* Hall of Illusions — forced-perspective paths: APPSYCH_MUSEUM.paths
 *
 * Load after registry.js and collision.js, before the exhibits. A path (a bridge, a stair) stands in pieces that hang apart, each
 * at its own distance and its own size. From one spot, up in the air, they can be turned and slid until they make the picture of one
 * unbroken path. They stay apart: once they're in line the Traveler crosses by herself, in the picture, and from anywhere but the
 * spot she is seen to go from piece to piece and to change size with each. An exhibit gives the path (its shape, its pieces, where
 * it stands, the way she walks) and gets back its hooks: exhibits/broken-bridge.js is the example.
 *
 * HOW IT WORKS
 *   The path is described whole, as it looks from the spot, in metres. A piece hangs at its scale times that distance from the eye, and
 *   is that many times as large (a point p of it is drawn at eye + scale × (p − eye)). Every point then stays on its own line of
 *   sight, so once a piece's own move (a turn or a slide) is back at 0, the picture from the eye is the whole path's, whatever
 *   the scales are.
 *   The Traveler is placed by the same rule: she walks the whole path at a steady speed, and while she is on a piece she stands at
 *   eye + scale × (p − eye), scale times her own size. From the eye nothing happens at a joint; from anywhere else she is in
 *   another place, another size, from one frame to the next. A small glow marks both places, but not from the spot.
 *   Pieces meet at joints. A joint is cut along the plane through the eye and the joint's line on the floor: the cut is seen edge
 *   on, so no cut face shows from the spot and neither piece covers the other, whichever is nearer. She does reach over it, so from
 *   the spot she changes piece a step (OVER) on the farther one's side: she is always on the nearer of the two where she's over both.
 *   What still has to be right in the path itself: a piece that covers part of another from the eye (not its neighbour across a
 *   joint) needs the smaller scale of the two.
 *   Colours are flat tones by which way a face points, unlit: two pieces at different distances from a lamp would never match.
 *   Everything is one mesh; a piece that moves has its vertices written again.
 *
 * WHAT HAPPENS (the exhibit's See it; SHOW has the order and the times)
 *   It opens from the side (aside), and once its card has been read the camera glides to the spot; a line says what to do until a
 *   piece is taken. When the last piece falls into line: Solved!, and the light runs along the line; the way opens and she walks across
 *   and takes the moon shard; the camera swings aside; she walks back; the way shuts; the camera goes back to the spot, and the card says what's going
 *   on. Meanwhile there is only Skip, and a line over the picture says what is shown. Then its controls are there: Walk across (she sets off, or turns
 *   round), Mix them up (and Line them up, which puts the pieces back), Step aside (a slider, a drag or ← →, between the spot and the side). Leaving at any point
 *   ends it, with the shard taken. Started again, the pieces are out of line as at first, and she crosses without a shard. Under reduced motion the camera's
 *   moves are cuts, and she stands on each piece in turn.
 *
 * COORDINATES — the path's own: u ahead, v to the right, y up (world height). frame: { at: [x, z], bearing } puts u = v = 0
 *   and points u along a compass bearing.
 *
 * paths.create(ctx, o) → the exhibit's hooks (registry.js, HOOKS). o:
 *   frame, eye    as above; eye: [u, v, y], which is also the See it view's eye
 *   aside         { turn, up, down, pan, fov }: from the spot to the side: how far round the point See it looks at (degrees, + is clockwise
 *                 from above), how much higher and how much lower it then looks (m), how far left of that (degrees), and the field of view
 *                 there
 *   pieces        [{ id, scale, turn: true, or slide: [du, dv, dy] (a unit vector), range: [lo, hi], start, tol, step }, …]:
 *                 turn moves round an upright line through its middle (start, tol and step in degrees), slide along a line
 *                 (metres, where it hangs). tol: let go this near, it settles into line; step: an arrow key's move (more than tol).
 *                 A piece with neither stays put (give it scale 1)
 *   joints        [{ between: [id, id], line: [[u, v, y], [u, v, y]], beyond: [u, v, y] }], in the order she comes to them: beyond is
 *                 any point on the second's side
 *   solids        [{ in: [id, …], lo: [u, v, y], hi: [u, v, y], tone }] or, for an upright prism, { in, ring: [[u, v], …], y: [y0, y1],
 *                 tone }. in: the piece it belongs to, or the pieces in a row it runs through, cut at each joint between them.
 *                 Convex only. tone: stone, kerb, edge or line (the inlaid line, which lights up when the path is whole)
 *   along(u, v)   how far along the path a point is (m), for the light running down the line
 *   walk          [[u, v, y], …]: the way her feet go, from the exhibit's ring to the shard
 *   way(open)     called when she sets off (true) and when she's back (false): open and shut what is in her way
 *   plan          the ids of the views that show the lines of sight and the spot
 *   words         { mix, line: the buttons that put the pieces out of line and back; crossing, aside, back: the line over the picture as she
 *                 crosses, as the camera swings and as she comes back; again: as she crosses with no shard to take; done: said at the end, to a
 *                 screen reader }
 *
 * Collision: every piece has a box that goes with it, for the camera that follows her through the hall. The box's reach (br) is given
 * with room to spare before the world is built, since the world's grid is made once. Nothing here can be walked on. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE || !M.collision) return;
  var THREE = window.THREE, V3 = THREE.Vector3, C = M.collision, D2R = Math.PI / 180;
  // seconds: the look from the side before the camera goes to the spot, and that glide; the light along the line and the rest after it;
  // from the way opening to her setting off; the rest at the shard; the swing aside (and back again) and the rest after it; the rest at the spot, at
  // the end; and, under reduced motion, how long she stands on each piece
  var SHOW = { look: 0.7, glide: 1.8, light: 1.1, lit: 1.9, set: 0.7, taken: 1.1, swing: 2.4, seen: 1.2, end: 0.8, stand: 0.9 };
  var WALK = 1.9, TURN = 5;                  // her speed along the whole path (m/s) and how fast she turns (radians/s)
  var OVER = 0.42, TAKE = 0.5;               // how far past a joint she changes piece, from the spot; how near the shard she takes it (m)
  var PUFF = 0.45;                           // how long the glow lasts where she leaves a piece and where she lands (s)
  var HAIR = 0.004;                          // each piece runs this far over a joint (m), or a hairline of what's behind would show between the two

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
      return { i: i, d: d, id: d.id, hangs: d.scale, moves: !!(d.turn || d.slide), solids: [], q: 0, to: null, tol: d.tol * (d.turn ? D2R : 1), step: d.step * (d.turn ? D2R : 1), start: (d.start || 0) * (d.turn ? D2R : 1) };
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

    var lit = 0, focused = null;   // lit: how far down the line the light has run (0 to 1)
    var longest = 0;
    list.forEach(function (p) { p.run = p.pts.map(function (v, i) { return p.tone[i] === 'line' ? o.along(v[0], v[1]) : 0; }); longest = Math.max(longest, Math.max.apply(null, p.run)); });
    // a point of piece p (the path's coordinates, as it looks from the spot) where it is now
    function now(p, v) {
      var s = p.d.scale, x = v[0], y = v[1], z = v[2], d = p.d;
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
    var hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }), _x = new V3(), _y = new V3(), _z = new V3(), _m = new THREE.Matrix4();
    function put(p) {
      var s = p.d.scale;
      for (var i = 0; i < p.pts.length; i++) { var w = world(now(p, p.pts[i])), j = (p.from + i) * 3; pos[j] = w[0]; pos[j + 1] = w[1]; pos[j + 2] = w[2]; }
      geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
      var a = p.d.turn ? p.q : 0;
      _x.copy(dir([Math.cos(a), Math.sin(a), 0])); _z.copy(dir([-Math.sin(a), Math.cos(a), 0])); _y.set(0, 1, 0);
      _m.makeBasis(_x, _y, _z);
      p.hit.position.fromArray(world(now(p, p.mid))); p.hit.scale.setScalar(s);
      p.hit.quaternion.setFromRotationMatrix(_m);
      p.hit.updateMatrixWorld();
      p.box.c.copy(p.hit.position); p.box.a[0].copy(_x); p.box.a[1].copy(_y); p.box.a[2].copy(_z);
      p.box.h.set((p.hi[0] - p.lo[0]) / 2, (p.hi[2] - p.lo[2]) / 2, (p.hi[1] - p.lo[1]) / 2).multiplyScalar(s);
    }
    var movers = list.filter(function (p) { return p.moves; });
    list.forEach(function (p) {
      // (what the pointer picks is the piece's own shape, so the point it's taken by is on its surface and stays under the pointer)
      var h = new Float32Array(p.pts.length * 3), g = new THREE.BufferGeometry();
      p.pts.forEach(function (v, i) { h[i * 3] = v[0] - p.mid[0]; h[i * 3 + 1] = v[2] - p.mid[2]; h[i * 3 + 2] = v[1] - p.mid[1]; });
      g.setAttribute('position', new THREE.BufferAttribute(h, 3));
      p.hit = new THREE.Mesh(g, hitMat);
      k.object(p.hit);
      p.box = ctx.collide(new C.Box(new V3(), new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1), new V3(1, 1, 1)));
    });

    /* ---------- The view of the lines of sight: one through each joint's middle, from a mark at the spot ---------- */
    var plan = new THREE.Group(); plan.name = 'path-plan'; plan.visible = false; k.object(plan);
    (function () {
      var gold = new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: 0.85, toneMapped: false, fog: false }), parts = [new THREE.SphereGeometry(0.13, 16, 12).translate(EYE.x, EYE.y, EYE.z)];
      o.joints.forEach(function (j) {   // each as long as it takes to reach the farther of its two pieces
        var d = new V3().fromArray(world(mid(j.line))).sub(EYE), l = d.length() * Math.max(piece(j.between[0]).d.scale, piece(j.between[1]).d.scale);
        parts.push(new THREE.CylinderGeometry(0.016, 0.016, l, 6, 1, true).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())).translate(EYE.x, EYE.y, EYE.z));
      });
      plan.add(new THREE.Mesh(THREE.mergeGeometries(parts, false), gold));
    })();

    /* ---------- The Traveler: how far along the whole path she is, and where that puts her ---------- */
    var way = [], LONG = 0;   // the stretches of her way: { a, b, from, l, yaw }
    o.walk.forEach(function (p, i) {
      if (!i) return;
      var a = o.walk[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]), t = dir([(p[0] - a[0]) / l, (p[1] - a[1]) / l, 0]);
      way.push({ a: a, b: p, from: LONG, l: l, yaw: Math.atan2(-t.x, -t.z) }); LONG += l;
    });
    function stretch(d) { for (var i = way.length - 1; i > 0; i--) if (d >= way[i].from) return way[i]; return way[0]; }
    function foot(d) { var w = stretch(d), t = Math.max(0, Math.min(1, (d - w.from) / w.l)); return [0, 1, 2].map(function (n) { return w.a[n] + (w.b[n] - w.a[n]) * t; }); }
    // where her way crosses each joint, and which way to be sooner or later so that she stays on the nearer piece
    var crossings = o.joints.map(function (j) {
      var l = j.line, nx = l[1][1] - l[0][1], ny = l[0][0] - l[1][0], at = null;
      function off(p) { return (p[0] - l[0][0]) * nx + (p[1] - l[0][1]) * ny; }
      way.forEach(function (w) { var s0 = off(w.a), s1 = off(w.b); if (at == null && (s0 < 0) !== (s1 < 0)) at = w.from + w.l * s0 / (s0 - s1); });
      return { at: at, near: piece(j.between[1]).d.scale < piece(j.between[0]).d.scale ? -1 : 1 };
    });
    function on(d) { var i = 0; while (i < crossings.length && d >= crossings[i].at + crossings[i].near * OVER * (1 - turn)) i++; return i; }
    // the middle of piece i's stretch of her way
    function middle(i) { var a = i ? crossings[i - 1].at : crossings[0].at / 2, b = i < crossings.length ? crossings[i].at : LONG; return i === list.length - 1 ? LONG : (a + b) / 2; }
    function stand(d, i) { var p = foot(d), s = list[i].d.scale; return world([0, 1, 2].map(function (n) { return eye[n] + (p[n] - eye[n]) * s; })); }

    var her = { d: 0, to: null, yaw: 0, speed: 0, out: false, i: 0, hold: 0 };   // out: she's on her way (or over there), not at the ring
    var puffs = null;
    function puff(d, i, n) { var m = puffs.list[n]; m.position.fromArray(stand(d, i)); m.position.y += 0.85 * list[i].d.scale; m.scale.setScalar(2.4 * list[i].d.scale); }
    function buildPuffs() {   // (made the first time she crosses)
      var g = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ map: k.tex.glow, color: pal.pathLit, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      puffs = { t: 9, mat: mat, list: [new THREE.Mesh(g, mat), new THREE.Mesh(g, mat)] };
      puffs.list.forEach(function (m) { m.renderOrder = 4; m.visible = false; m.onBeforeRender = function (r, sc, cam) { m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); }; ctx.group.add(m); });
    }
    function glow(dt) {
      if (!puffs || puffs.t > PUFF) return;
      puffs.t += dt;
      var q = Math.min(1, puffs.t / PUFF), a = 0.8 * (1 - q) * (1 - q) * turn;
      puffs.mat.opacity = a; puffs.list.forEach(function (m) { m.visible = a > 0.01; });
    }
    function setHer(d, i) {
      if (i !== her.i && her.out && turn > 0 && !ctx.reduced()) { if (!puffs) buildPuffs(); puffs.t = 0; puff(d, her.i, 0); puff(d, i, 1); }
      her.d = d; her.i = i;
    }
    var INWARD = Math.atan2(-A[0], -A[2]);   // the way she faces at the ring
    function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
    function face(yaw, dt) { var g = wrap(yaw - her.yaw), m = TURN * dt; her.yaw = Math.abs(g) <= m ? yaw : her.yaw + Math.sign(g) * m; return Math.abs(wrap(yaw - her.yaw)); }
    function send(to) {   // off she goes, to that end of her way
      if (!her.out) { her.out = true; her.d = 0; her.i = 0; her.yaw = INWARD; }
      her.to = to; her.hold = 0;
      if (to) o.way(true);
    }
    function home() { her.out = false; her.d = 0; her.i = 0; her.to = null; her.speed = 0; o.way(false); if (puffs) { puffs.t = 9; puffs.list.forEach(function (m) { m.visible = false; }); } }
    // one frame of her walk; true once she's there
    function walk(dt) {
      her.speed = 0;
      if (her.to == null) return true;
      if (ctx.reduced()) {   // a stand on each piece, the way she's going
        her.hold -= dt;
        if (her.hold > 0) return false;
        her.hold = SHOW.stand;
        if (her.to ? her.d >= LONG : her.d <= 0 || her.i === 0) { var end = her.to; her.to = null; if (!end) home(); return true; }
        var n = her.to ? (her.d ? her.i + 1 : 0) : her.i - 1, m = middle(n);
        her.yaw = stretch(m).yaw + (her.to ? 0 : Math.PI);
        setHer(m, n);
        return false;
      }
      if (her.d === her.to) {
        if (her.to) { her.to = null; return true; }
        if (face(INWARD, dt) > 0.01) return false;   // home: she turns back to the bridge
        home(); return true;
      }
      var ahead = her.to > her.d ? 1 : -1, off = face(stretch(her.d + ahead * 0.12).yaw + (ahead > 0 ? 0 : Math.PI), dt);
      if (off > 1) return false;
      her.speed = WALK;
      var d = her.d + ahead * WALK * dt;
      if (ahead > 0 ? d > her.to : d < her.to) d = her.to;
      setHer(d, on(d));
      return false;
    }

    /* ---------- The camera: turn is how far round it is, from the spot (0) to the side (1) ---------- */
    var turn = 1, turnTo = null, turnT = 0, turnFrom = 0, turnDur = 1;
    function swing(to, dur) { if (ctx.reduced()) { turnTo = null; if (turn !== to) ctx.cut(function () { turn = to; sync(); }); return; } turnFrom = turn; turnTo = to; turnT = 0; turnDur = dur; }
    function swinging(dt) {
      if (turnTo == null) return;
      turnT += dt;
      var q = Math.min(1, turnT / turnDur);
      turn = turnFrom + (turnTo - turnFrom) * q * q * (3 - 2 * q);
      if (q >= 1) { turn = turnTo; turnTo = null; }
      read();
    }
    var _v = new V3(), UP = new V3(0, 1, 0);

    /* ---------- Playing ---------- */
    var ui = {}, open = false, view = null, drag = null, mixed = false, gone = 9, here = 0;   // gone: seconds since it was left; here: seconds since it opened
    var show = null;   // { i, t }: which step of what happens once it's in line, and for how long
    var fresh = false; // the light is running down the line after Mix them up: no walk follows
    var again = false, tip = false;   // started again; the line that says what to do is there
    function all() { list.forEach(function (p) { put(p); shade(p); }); }
    function inLine() { return movers.every(function (p) { return p.q === 0; }); }
    function limit(p, q) { return p.d.turn ? wrap(q) : Math.max(p.d.range[0], Math.min(p.d.range[1], q)); }
    function set(p, q) { p.q = Math.abs(q) < 1e-6 ? 0 : q; put(p); if (p.d.turn) shade(p); }
    function glide(p, q) { if (ctx.reduced()) { p.to = null; set(p, q); } else p.to = q; }
    function free() { return !ctx.isSolved() || mixed; }   // whether the pieces can be taken
    function light(x) { lit = x; list.forEach(shade); }
    function rest() {   // a piece has stopped
      if (movers.some(function (p) { return p.to != null; })) return;
      if (free() && inLine()) {
        if (focused) { var was = focused; focused = null; shade(was); }   // (nothing can be taken now)
        if (ctx.isSolved()) { mixed = false; if (ctx.reduced()) light(1); else fresh = true; }
        else { ctx.solve(); start(); }
      }
      sync();
    }
    function settle(p) { if (Math.abs(p.q) <= p.tol && p.q !== 0) glide(p, 0); rest(); }

    /* What happens once it's in line: each step runs until it returns true */
    var STEPS = [
      function (t) { light(ctx.reduced() ? 1 : Math.min(1, t / SHOW.light)); return t >= SHOW.light + SHOW.lit; },
      function (t) { if (!her.out) { o.way(true); say(again ? 'again' : 'crossing'); } return t >= SHOW.set; },
      function (t, dt) { if (!her.out) send(LONG); var there = walk(dt); if (her.d > LONG - TAKE) take(); return there; },
      function (t) { return t >= SHOW.taken; },
      function () { if (turnTo == null && turn < 1) { say('aside'); swing(1, SHOW.swing); } return turn === 1; },
      function (t) { return t >= SHOW.seen; },
      function (t, dt) { if (her.to == null && her.out) { say('back'); send(0); } return walk(dt); },
      function () { if (turnTo == null && turn > 0) { ctx.line(''); swing(0, SHOW.swing); } return turn === 0; },
      function (t) { return t >= SHOW.end; }
    ];
    function take() { ctx.takeShard(her.out ? stand(her.d, her.i) : null); }
    function start() { show = { i: 0, t: 0 }; ctx.rest(false); ctx.skip(end); }   // (its line is the puzzle's own, Solved!)
    function end() {   // over, or skipped
      if (!show) return;
      show = null; light(1); home(); take(); ctx.skip(null); ctx.line('');
      swing(0, 0.6);
      sync(); ctx.announce(o.words.done); ctx.finish();
    }
    var said = null;   // the line said last (a step asks for its own on every frame until it's over)
    function say(id) { if (said !== id) { said = id; ctx.line(o.words[id]); } }
    function told() { if (tip) { tip = false; ctx.line(''); } }   // a piece has been taken

    function mix() { mixed = true; fresh = false; home(); light(0); swing(0, 0.9); movers.forEach(function (p) { glide(p, p.start); }); sync(); }
    function unmix() { movers.forEach(function (p) { glide(p, 0); }); if (ctx.reduced()) rest(); }

    /* Its controls: they come with solving it (nothing offers the answer before). One that can't be used just now is off */
    function button(words, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = words; b.addEventListener('click', fn); ui.box.appendChild(b); return b; }
    function build() {
      ui.box = document.createElement('div'); ui.box.className = 'view-free few'; ui.el.appendChild(ui.box);
      ui.walk = button('Walk across', function () { if (show || mixed) return; send(her.out && (her.to == null || her.to > 0) ? 0 : LONG); sync(); });
      ui.mix = button(o.words.mix, function () { if (show) return; if (mixed) unmix(); else mix(); });
      var lab = ui.lab = document.createElement('label'), r = ui.range = document.createElement('input');
      lab.className = 'view-range'; lab.appendChild(document.createTextNode('Step aside'));
      r.type = 'range'; r.min = 0; r.max = 100; r.step = 1; r.style.width = '150px';
      r.addEventListener('input', function () { aside(+r.value / 100); });
      lab.appendChild(r); ui.box.appendChild(lab);
      ui.el.hidden = false;
    }
    function aside(x) { if (show || mixed) return; turnTo = null; turn = Math.max(0, Math.min(1, x)); read(); }
    function degrees() { var d = Math.round(Math.abs(o.aside.turn) * turn); return d ? d + '° aside' : 'On the spot'; }
    function read() { if (!ui.range) return; ui.range.value = Math.round(turn * 100); ui.range.setAttribute('aria-valuetext', degrees()); }
    function sync() {
      if (!ui.el || !ctx.isSolved()) return;
      if (!ui.range) build();
      ui.walk.disabled = ui.range.disabled = mixed; ui.lab.style.opacity = mixed ? 0.5 : '';
      ui.mix.textContent = mixed ? o.words.line : o.words.mix;
      ui.walk.textContent = her.out && (her.to == null || her.to > 0) ? 'Walk back' : 'Walk across';
      read();
    }
    // how far along its slide the point a piece was taken by has gone: the point of its line nearest the pointer's ray
    var _d = new V3(), _w = new V3();
    function slid(p, ray) {
      _d.copy(dir(p.d.slide)); _w.subVectors(drag.point, ray.origin);
      var c = _d.dot(ray.direction), den = 1 - c * c;
      return den < 1e-3 ? p.q : drag.q0 + (c * _w.dot(ray.direction) - _w.dot(_d)) / den;
    }

    if (ctx.isSolved()) lit = 1; else movers.forEach(function (p) { p.q = p.start; });
    all();
    // (room to spare in each box's reach for wherever its piece can go: header, Collision)
    list.forEach(function (p) { p.box.br = p.box.h.length() + (p.d.range ? Math.max(Math.abs(p.d.range[0] - p.q), Math.abs(p.d.range[1] - p.q)) : 0) + 0.5; });
    // once it's left and out of the picture, the next look at it starts from the side again
    ctx.watch(function (dt) { if (open || gone > 1) return; gone += dt; if (gone > 0.3) { turn = 1; turnTo = null; gone = 9; } });

    return {
      pieces: function () { return free() && view === 'see' ? movers.map(function (p) { return p.hit; }) : []; },
      grab: function (h, point) {
        var p = movers.filter(function (x) { return x.hit === h; })[0];
        if (!p || !free() || turn) return false;   // (only from the spot)
        if (p.to != null) { set(p, p.to); p.to = null; }
        told(); drag = { p: p, q0: p.q, point: point.clone() };
        return true;
      },
      drag: function (dx, dy, v, h, ray) {
        if (!h) { if (ctx.isSolved()) aside(turn + (o.aside.turn > 0 ? 1 : -1) * dx * 0.004); return; }   // the pieces go with the pointer
        if (!drag) return;
        var p = drag.p;
        set(p, limit(p, p.d.turn ? p.q - dx * 0.01 : slid(p, ray)));
      },
      drop: function () { var p = drag && drag.p; drag = null; if (p) settle(p); },
      focus: function (h) {
        var was = focused; focused = movers.filter(function (x) { return x.hit === h; })[0] || null;
        if (was) shade(was); if (focused) shade(focused);
      },
      key: function (code, v, h) {
        var p = movers.filter(function (x) { return x.hit === h; })[0], s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[code];
        if (!s) return false;
        if (!p) { if (!ctx.isSolved() || show || mixed || (code !== 'ArrowLeft' && code !== 'ArrowRight')) return false; aside(turn + s * 0.05); return true; }
        if (!free() || turn) return false;
        told(); if (p.to != null) { set(p, p.to); p.to = null; }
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
        if (here < SHOW.look && (here += dt) >= SHOW.look) swing(0, SHOW.glide);
        swinging(dt); glow(dt);
        if (fresh) { light(Math.min(1, lit + dt / SHOW.light)); if (lit >= 1) fresh = false; }
        if (show) {
          show.t += dt;
          if (STEPS[show.i](show.t, dt)) { show.i++; show.t = 0; if (show.i >= STEPS.length) end(); }
        } else if (her.out && walk(dt)) sync();
      },
      camera: function (id, out) {
        if (id !== 'see' || !turn) return;
        var a = -o.aside.turn * turn * D2R;
        _v.subVectors(out.eye, out.look).applyAxisAngle(UP, a);
        out.eye.addVectors(out.look, _v); out.eye.y += o.aside.up * turn; out.look.y -= o.aside.down * turn;
        out.look.sub(out.eye).applyAxisAngle(UP, o.aside.pan * turn * D2R).add(out.eye);
        out.fov += (o.aside.fov - out.fov) * turn;
      },
      traveler: function (out) {
        if (!her.out) return false;
        out.pos.fromArray(stand(her.d, her.i)); out.yaw = her.yaw; out.scale = list[her.i].d.scale; out.speed = her.speed;
        return true;
      },
      view: function (id) {   // (two views at once: See it's half is from the spot, to compare)
        view = id; plan.visible = o.plan.indexOf(id) >= 0;
        if (id === 'both' && !show) { turnTo = null; here = 9; turn = 0; }
        sync();
      },
      controls: function (el) { open = true; here = 0; said = null; tip = !ctx.isSolved(); ui = { el: el }; sync(); },
      solved: function () { if (!open) { movers.forEach(function (p) { p.to = null; set(p, 0); }); light(1); take(); } },
      leave: function () {
        open = false; gone = 0; view = null; plan.visible = false; drag = null; fresh = false;
        if (show) { show = null; take(); }
        home();
        if (ctx.isSolved() || again) {   // (started again and left unsolved, it's as it was)
          again = false; mixed = false; movers.forEach(function (p) { p.to = null; set(p, 0); }); light(1);
        } else movers.forEach(function (p) { if (p.to != null) { set(p, p.to); p.to = null; } });
        ui = {};
      },
      again: function () { again = true; gone = 9; turn = 1; turnTo = null; movers.forEach(function (p) { set(p, p.start); }); light(0); },
      /* for scripted checks only: a piece's move ({ piece, q }: degrees or metres), how far round the camera is ({ turn }), every piece at its
         true size and distance, as one bridge ({ whole }), her place ({ at, on }: metres along
         her way and the piece's number, or at: null for the ring) */
      set: function (a) {
        if (a.turn != null) { here = 9; turnTo = null; turn = a.turn; read(); }
        if (a.at !== undefined) { if (a.at == null) home(); else { her.out = true; her.to = null; her.d = a.at; her.i = a.on != null ? a.on : on(a.at); her.yaw = stretch(a.at).yaw; } }
        if (a.whole != null) { list.forEach(function (x) { x.d.scale = a.whole ? 1 : x.hangs; }); all(); }
        if (a.piece != null) { var p = piece(a.piece); p.to = null; set(p, limit(p, a.q * (p.d.turn ? D2R : 1))); }
      },
      debug: function () {
        return { eye: EYE.toArray(), lit: lit, mixed: mixed, turn: turn, show: show ? show.i : null, moving: movers.some(function (p) { return p.to != null; }) || turnTo != null || !!show || fresh, triangles: total / 3,
          her: her.out ? { d: her.d, on: her.i, at: stand(her.d, her.i), scale: list[her.i].d.scale, to: her.to } : null, long: LONG, crossings: crossings.map(function (c, i) { return { at: c.at, near: c.near, ends: [stand(c.at, i), stand(c.at, i + 1)] }; }),
          pieces: list.map(function (p) {
            var w = [];
            for (var i = 0; i < p.pts.length; i++) w.push(world(now(p, p.pts[i])));
            return { id: p.id, moves: p.moves, turn: !!p.d.turn, q: p.q / (p.d.turn ? D2R : 1), scale: p.d.scale, tol: p.d.tol, step: p.d.step, start: p.d.start, range: p.d.range || null, pts: w, mid: world(now(p, p.mid)) };
          }),
          joints: o.joints.map(function (j) { return { between: j.between, ends: j.between.map(function (id) { var p = piece(id); return j.line.map(function (v) { return world(now(p, v)); }); }) }; }) };
      }
    };
  }

  M.paths = { create: create };
})();
