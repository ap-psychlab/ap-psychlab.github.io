/* Hall of Illusions — the spirit fox's model: APPSYCH_MUSEUM.fox
 *
 * Load after registry.js. Only the look and the fox's own motion (trot, sitting, tails, glow,
 * light motes) live here; following the character, catching up and warping are in
 * engine/companion.js.
 *
 * APPSYCH_MUSEUM.fox.create(THREE, pal, opts) → {
 *   root      a THREE.Group, paws at its origin, facing −z; the engine places and turns it
 *   extras    objects that live in world space (the light motes); engine/companion.js adds them to
 *             the scene once. They read root's position and turn in update().
 *   update(dt, s)   once per frame, after root is placed: s = { speed (m/s), sit (0 standing to
 *             1 sitting), reduced (reduced motion: no motes, no glow pulse, no tail sway) }
 *   fade(a)   how visible it is, 0 to 1 (the engine fades it when it blinks to you)
 *   carry(m)  the world moved by m (a rigid THREE.Matrix4) and the fox with it, in one frame (a
 *             passage's carry() returning "all": the spiral stair's loop): moves the motes too
 * }
 * opts.glowTex: a soft round texture for the halo, the floor glow and the motes (kit.tex.glow).
 * opts.tails: how many tails, 1 to 9 (default TAILS; script.js passes ?dev&tails=<n>).
 * Colours: the --art-fox-* group in style.css (pal.foxCore, foxRim, foxEye, foxGlow).
 *
 * The white fox (step 7b). Its body is ONE surface with no joins: the shape is written as
 * smoothly blended round cones (SHAPE: a spine from rump to neck, the skull, cheeks and snout, the
 * chest, ears, legs and haunches, the tails, each piece a list of points with radii) and turned
 * into a mesh at load by surface nets on a CELL
 * grid (polygonize()), the points pulled onto the exact surface and the normals taken from it.
 * The mesh is skinned to a small skeleton (pelvis, chest, head, three bones a leg, a tail base and four bones a tail),
 * each vertex weighted to the bones of the pieces nearest it, so the blends bend smoothly.
 *
 * Drawing: two passes of the same skinned mesh, after everything else that's see-through: depth
 * only, then the glow (so only its front surface shows, never the tails through the body), plus
 * the eyes, a halo, the floor glow and the motes: 6 draw calls. Its light on the floor is faked:
 * a soft glowing disc under it, not a light (a fifth real light would recompile every shader and
 * cost every pixel). It casts no shadow.
 *
 * Why: a white fox with nine tails, your call. One blended body because separate meshes show
 * their joins through a see-through glow; the tails stay blended in too (once the rump was lowered
 * and the tails' roots made steeper with a narrower join, step 8c). ?dev&tails=<n> compares.
 * Ray-marching it in a shader was rejected (too slow on Chromebooks). The look (step 8c, your
 * review): the back curves down into the haunches; the face is flat round the eyes with cheeks and
 * a slim snout set into it; the eyes lie flat on the face; the chest is small and stands upright
 * over the front legs when it sits (SIT.chest).
 * Pitfalls: boundingSphere is set by hand on the skinned meshes (computing it skins every vertex
 * on the CPU); the two passes share one vertex shader so their depths match. Blends between pieces
 * of one tail made rings (now one smooth curve blended by 0.003); leg tops outside the body showed
 * as crescents; blending the legs by 0.1 webbed them; tails spread 160° stuck out like arms (140°);
 * a wide tail join (0.06) puffed the rump out (now 0.035). A squash under 1 in a piece's s widens
 * it along that axis (the skull and cheeks use it). Re-solve SIT if a leg's points move (the
 * haunches are their own pieces, so the hip bone stays put). The eyes are flat ovals found by
 * stepping from in front of the face onto its surface, laid along its normal 1.2 mm out, drawn
 * after the glow with a polygon offset: moving the skull or cheeks moves them; check them from the
 * side and three-quarter front. The build takes about 0.3 s at load (step 12 checks Chromebooks).
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;

  var TAILS = 9;          // the default (your call: nine)
  var MAX_TAILS = 9;
  var CELL = 0.012;       // the surface-nets grid (m): fine enough for the ears' edges and the tail tips
  var STRIDE = 0.75;      // metres a full trot cycle
  // sitting (worked out so the rump and hocks reach the floor and the front legs stay upright):
  // the pelvis turns up this far and drops, the hind legs fold; the chest turns back a little
  // (chest), so it stands upright over the front legs instead of jutting forward
  var SIT = { pitch: 0.85, drop: 0.23, back: 0.02, hip: 0.4, stifle: -1.6, hock: 1.6, chest: -0.2 };

  /* ---------- The shape (metres; facing −z, paws at y = 0; x is the fox's left/right) ----------
     A piece: { k: blend within the piece, join: blend into the body, s: [sx, sy, sz] squash
     (≥ 1 makes it thinner along that axis), pts: [[x, y, z, radius, bones], …] }, where bones
     is { boneName: weight } for that point. The body is piece 0; every other piece is blended
     into what's built so far. */
  function shape(n) {
    var P = [];
    // spine: rump → hips → waist → chest → neck (the rump sits low, so the back curves down
    // into the haunches rather than running on level to the tails)
    P.push({ name: 'body', k: 0.045, s: [1.12, 1, 1], pts: [
      [0, 0.345, 0.225, 0.048, { pelvis: 1 }],
      [0, 0.34, 0.16, 0.074, { pelvis: 1 }],
      [0, 0.33, 0.02, 0.064, { pelvis: 0.55, chest: 0.45 }],
      [0, 0.325, -0.125, 0.08, { chest: 1 }],
      [0, 0.42, -0.215, 0.054, { chest: 0.35, head: 0.65 }]
    ] });
    // the head (step 8c): a skull wider than it is deep, so the face round the eyes is flat;
    // a bar of cheeks under the eyes; then the snout, a slim cone set into the face
    P.push({ name: 'skull', k: 0.03, join: 0.045, s: [0.9, 1.06, 1.2], pts: [
      [0, 0.497, -0.252, 0.06, { head: 1 }], [0, 0.49, -0.282, 0.055, { head: 1 }]
    ] });
    P.push({ name: 'cheeks', k: 0.02, join: 0.03, s: [1, 1.3, 1.25], pts: [
      [-0.036, 0.468, -0.29, 0.03, { head: 1 }], [0.036, 0.468, -0.29, 0.03, { head: 1 }]
    ] });
    P.push({ name: 'snout', k: 0.01, join: 0.026, s: [1, 1, 1], pts: [
      [0, 0.465, -0.315, 0.033, { head: 1 }], [0, 0.455, -0.393, 0.013, { head: 1 }]
    ] });
    // the chest (the fox's ruff), blended in softly; small, so it doesn't jut out (most of all sitting)
    P.push({ name: 'ruff', k: 0.03, join: 0.05, s: [1.15, 1, 1], pts: [
      [0, 0.3, -0.13, 0.046, { chest: 1 }], [0, 0.285, -0.155, 0.028, { chest: 0.7, head: 0.3 }]
    ] });
    // ears: thin front to back (squashed in z), pointed
    [-1, 1].forEach(function (s) {
      P.push({ name: 'ear', k: 0.01, join: 0.022, s: [1, 1, 2.6], pts: [
        [s * 0.04, 0.53, -0.262, 0.03, { head: 1 }], [s * 0.066, 0.645, -0.25, 0.003, { head: 1 }]
      ] });
    });
    // legs: shoulder/hip → elbow/stifle → wrist/hock → paw (paws squashed in y); the top of each
    // leg is inside the body, so the leg grows out from under it rather than bulging on its side
    [-1, 1].forEach(function (s) {
      var L = s < 0 ? 'L' : 'R';
      var sh = {}, el = {};
      sh['shoulder' + L] = 1; el['elbow' + L] = 1;
      P.push({ name: 'front' + L, k: 0.03, join: 0.065, s: [1, 1, 1], pts: [
        [s * 0.038, 0.29, -0.125, 0.034, sh],
        [s * 0.045, 0.18, -0.135, 0.023, el],
        [s * 0.048, 0.055, -0.145, 0.016, el],
        [s * 0.048, 0.022, -0.168, 0.02, el]
      ] });
      var hp = {}, st = {}, hk = {};
      hp['hip' + L] = 1; st['stifle' + L] = 1; hk['hock' + L] = 1;
      P.push({ name: 'hind' + L, k: 0.03, join: 0.065, s: [1, 1, 1], pts: [
        [s * 0.04, 0.3, 0.15, 0.034, hp],
        [s * 0.048, 0.19, 0.105, 0.03, st],
        [s * 0.05, 0.085, 0.175, 0.018, hk],
        [s * 0.049, 0.022, 0.158, 0.02, hk]
      ] });
      // the haunch: the back of the thigh, so the rump curves down into the hind leg
      var hm = {}; hm['hip' + L] = 0.6; hm['stifle' + L] = 0.4;
      P.push({ name: 'haunch' + L, k: 0.03, join: 0.045, s: [1.15, 1, 1], pts: [
        [s * 0.036, 0.3, 0.185, 0.044, hp],
        [s * 0.045, 0.215, 0.145, 0.03, hm]
      ] });
    });
    // tails: rising from one root and fanning out behind, each thick past its middle with a
    // pointed tip; with more tails each is a little slimmer so they stay apart
    var tails = tailLayout(n);
    tails.forEach(function (t, i) {
      // a smooth curve through the tail's points (Catmull-Rom, SUB pieces between each pair), so
      // its pieces meet with almost no change of slope and need almost no blending (a blend
      // between pieces of one tail bulges into a ring)
      var Q = t.pts, last = Q.length - 1, pts = [];
      for (var k = 0; k <= last * TAIL_SUB; k++) {
        var u = k / TAIL_SUB, k0 = Math.min(Math.floor(u), last - 1), f = u - k0, c = [];
        var p0 = Q[Math.max(0, k0 - 1)], p1 = Q[k0], p2 = Q[k0 + 1], p3 = Q[Math.min(last, k0 + 2)];
        for (var a = 0; a < 4; a++) c.push(0.5 * (2 * p1[a] + (p2[a] - p0[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * f * f + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * f * f * f));
        var b = {}, m0 = TAIL_BONE_OF[k0], m1 = TAIL_BONE_OF[k0 + 1], x;
        for (x in m0) b['tail' + i + '_' + x] = (b['tail' + i + '_' + x] || 0) + m0[x] * (1 - f);
        for (x in m1) b['tail' + i + '_' + x] = (b['tail' + i + '_' + x] || 0) + m1[x] * f;
        pts.push([c[0], c[1], c[2], Math.max(0.002, c[3]), b, u / last]);
      }
      P.push({ name: 'tail', tail: i, k: 0.003, join: 0.06, s: [1, 1, 1], pts: pts });
    });
    return { pieces: P, tails: tails };
  }

  var TAIL_ROOT = [0, 0.37, 0.235];
  // one tail in its own plane: f up along its fan direction, b straight back, and its radius:
  // slim at the root, fullest past the middle, a long point that curls forward at the tip
  // (step 8c: the first stretch rises more steeply, so the tails don't run on behind the rump)
  var TAIL_PTS = [[0, 0, 0.024], [0.055, 0.1, 0.034], [0.125, 0.21, 0.048], [0.185, 0.33, 0.06],
    [0.22, 0.45, 0.056], [0.2, 0.56, 0.034], [0.15, 0.64, 0.003]];
  // which of a tail's four bones each point follows (the bones sit at points 0, 2, 3 and 4)
  var TAIL_BONE_OF = [{ 0: 1 }, { 0: 0.5, 1: 0.5 }, { 1: 1 }, { 2: 1 }, { 3: 1 }, { 3: 1 }, { 3: 1 }];
  var TAIL_BONE_AT = [0, 2, 3, 4];
  var TAIL_SUB = 1;
  function tailLayout(n) {
    var spread = n > 1 ? Math.min(140, 36 * (n - 1)) * Math.PI / 180 : 0;   // degrees across the fan
    var slim = 1 - 0.28 * Math.max(0, Math.min(1, (n - 3) / 6));
    var out = [];
    for (var i = 0; i < n; i++) {
      var u = n > 1 ? i / (n - 1) * 2 - 1 : 0;          // −1 to 1 across the fan
      var phi = spread * u / 2;
      var len = 1 - 0.12 * Math.abs(u);                  // the outer tails a little shorter
      var lean = n > 4 ? 1 + 0.3 * (i % 2 ? 1 : -1) : 1; // every other tail leans further back, so they layer
      var sx = Math.sin(phi), cy = Math.cos(phi);
      out.push({ phi: phi, pts: TAIL_PTS.map(function (q) {
        var b = q[0] * lean * len, f = q[1] * len;
        return [TAIL_ROOT[0] + f * sx, TAIL_ROOT[1] + f * cy, TAIL_ROOT[2] + b, q[2] * slim];
      }) });
    }
    return out;
  }

  /* ---------- Distance to the shape ---------- */
  function smin(a, b, k) {
    var h = k - Math.abs(a - b);
    return h <= 0 ? Math.min(a, b) : Math.min(a, b) - h * h * 0.25 / k;
  }
  // a round cone between two points (Inigo Quilez's exact distance), in the piece's squashed space
  function cone(a, b, r1, r2, s) {
    var ax = a[0] * s[0], ay = a[1] * s[1], az = a[2] * s[2];
    var bx = b[0] * s[0] - ax, by = b[1] * s[1] - ay, bz = b[2] * s[2] - az;
    var l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr;
    var c = { ax: ax, ay: ay, az: az, bx: bx, by: by, bz: bz, l2: l2, rr: rr, a2: a2, il2: 1 / l2, r1: r1, r2: r2,
      sx: s[0], sy: s[1], sz: s[2], smax: Math.max(s[0], s[1], s[2]), t: 0,
      // world-space box, for skipping pieces far from a point
      lo: [Math.min(a[0], b[0]) - r1 - r2, Math.min(a[1], b[1]) - r1 - r2, Math.min(a[2], b[2]) - r1 - r2],
      hi: [Math.max(a[0], b[0]) + r1 + r2, Math.max(a[1], b[1]) + r1 + r2, Math.max(a[2], b[2]) + r1 + r2] };
    return c;
  }
  function coneDist(c, px, py, pz) {
    var x0 = px * c.sx - c.ax, y0 = py * c.sy - c.ay, z0 = pz * c.sz - c.az;
    var y = x0 * c.bx + y0 * c.by + z0 * c.bz, z = y - c.l2;
    var qx = x0 * c.l2 - c.bx * y, qy = y0 * c.l2 - c.by * y, qz = z0 * c.l2 - c.bz * y;
    var x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * c.l2, z2 = z * z * c.l2;
    var k = (c.rr > 0 ? 1 : c.rr < 0 ? -1 : 0) * c.rr * c.rr * x2;
    c.t = y <= 0 ? 0 : y >= c.l2 ? 1 : y * c.il2;
    var d;
    if ((z > 0 ? 1 : -1) * c.a2 * z2 > k) d = Math.sqrt(x2 + z2) * c.il2 - c.r2;
    else if ((y > 0 ? 1 : -1) * c.a2 * y2 < k) d = Math.sqrt(x2 + y2) * c.il2 - c.r1;
    else d = (Math.sqrt(x2 * c.a2 * c.il2) + y * c.rr) * c.il2 - c.r1;
    // a squashed piece's distance can be up to smax times too far; BOUND asks for a value that's
    // never too far (for skipping empty blocks)
    return BOUND ? d / c.smax : d;
  }
  var BOUND = false;
  function boxDist(lo, hi, px, py, pz) {
    var dx = Math.max(lo[0] - px, 0, px - hi[0]), dy = Math.max(lo[1] - py, 0, py - hi[1]), dz = Math.max(lo[2] - pz, 0, pz - hi[2]);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function prepare(sh) {
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    sh.pieces.forEach(function (pc) {
      pc.segs = [];
      for (var i = 0; i + 1 < pc.pts.length; i++) {
        var A = pc.pts[i], B = pc.pts[i + 1];
        var c = cone(A, B, A[3], B[3], pc.s);
        c.bonesA = A[4]; c.bonesB = B[4];
        c.tipA = A[5] || 0; c.tipB = B[5] || 0; c.isTail = pc.tail != null;
        pc.segs.push(c);
      }
      pc.lo = [1e9, 1e9, 1e9]; pc.hi = [-1e9, -1e9, -1e9];
      pc.segs.forEach(function (c) { for (var a = 0; a < 3; a++) { pc.lo[a] = Math.min(pc.lo[a], c.lo[a]); pc.hi[a] = Math.max(pc.hi[a], c.hi[a]); } });
      for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pc.lo[a]); hi[a] = Math.max(hi[a], pc.hi[a]); }
    });
    sh.lo = lo; sh.hi = hi;
    // the tails blend with each other only a little, and into the body as one
    sh.body = sh.pieces.filter(function (p) { return p.tail == null; });
    sh.tailPieces = sh.pieces.filter(function (p) { return p.tail != null; });
    if (sh.tailPieces.length) {
      sh.tlo = [1e9, 1e9, 1e9]; sh.thi = [-1e9, -1e9, -1e9];
      sh.tailPieces.forEach(function (p) { for (var a = 0; a < 3; a++) { sh.tlo[a] = Math.min(sh.tlo[a], p.lo[a]); sh.thi[a] = Math.max(sh.thi[a], p.hi[a]); } });
    }
    return sh;
  }
  var TAIL_K = 0.014, TAIL_JOIN = 0.035;   // a wide join into the body puffs the rump out behind
  function pieceDist(pc, px, py, pz) {
    var d = 1e9, segs = pc.segs, k = pc.k;
    for (var i = 0; i < segs.length; i++) {
      var c = segs[i], lo = c.lo, hi = c.hi, lim = d + k;
      var dx = lo[0] - px > 0 ? lo[0] - px : px - hi[0] > 0 ? px - hi[0] : 0;
      var dy = lo[1] - py > 0 ? lo[1] - py : py - hi[1] > 0 ? py - hi[1] : 0;
      var dz = lo[2] - pz > 0 ? lo[2] - pz : pz - hi[2] > 0 ? pz - hi[2] : 0;
      if (lim > 0 && dx * dx + dy * dy + dz * dz > lim * lim) continue;
      d = smin(d, coneDist(c, px, py, pz), k);
    }
    return d;
  }
  function dist(sh, px, py, pz) {
    var d = pieceDist(sh.body[0], px, py, pz), i, pc;
    for (i = 1; i < sh.body.length; i++) {
      pc = sh.body[i];
      if (boxDist(pc.lo, pc.hi, px, py, pz) > d + pc.join) continue;
      d = smin(d, pieceDist(pc, px, py, pz), pc.join);
    }
    if (sh.tailPieces.length && boxDist(sh.tlo, sh.thi, px, py, pz) <= d + TAIL_JOIN) {
      var t = 1e9;
      for (i = 0; i < sh.tailPieces.length; i++) {
        pc = sh.tailPieces[i];
        if (boxDist(pc.lo, pc.hi, px, py, pz) > t + TAIL_K) continue;
        t = smin(t, pieceDist(pc, px, py, pz), TAIL_K);
      }
      d = smin(d, t, TAIL_JOIN);
    }
    return d;
  }

  /* ---------- Surface nets: the shape as a mesh ---------- */
  function polygonize(sh) {
    var h = CELL, pad = 2 * h;
    var ox = sh.lo[0] - pad, oy = Math.max(-0.01, sh.lo[1] - pad), oz = sh.lo[2] - pad;
    var nx = Math.ceil((sh.hi[0] + pad - ox) / h) + 1, ny = Math.ceil((sh.hi[1] + pad - oy) / h) + 1, nz = Math.ceil((sh.hi[2] + pad - oz) / h) + 1;
    var N = nx * ny * nz, val = new Float32Array(N), exact = new Uint8Array(N);
    var i, j, k, idx;
    // blocks of S cells: one value at the centre (a distance that's never too far) says whether
    // the surface can pass through; if not, its corners take that value's sign, otherwise it
    // splits in eight, down to blocks of 2 whose corners get exact values
    function block(i0, j0, k0, S) {
      if (i0 >= nx - 1 || j0 >= ny - 1 || k0 >= nz - 1) return;
      BOUND = true;
      var dc = dist(sh, ox + (i0 + S / 2) * h, oy + (j0 + S / 2) * h, oz + (k0 + S / 2) * h);
      BOUND = false;
      var i1 = Math.min(i0 + S, nx - 1), j1 = Math.min(j0 + S, ny - 1), k1 = Math.min(k0 + S, nz - 1), a, b, c;
      if (Math.abs(dc) > S * h * 0.8660254 + 0.016) {
        for (c = k0; c <= k1; c++) for (b = j0; b <= j1; b++) for (a = i0; a <= i1; a++) { idx = a + nx * (b + ny * c); if (!exact[idx]) val[idx] = dc; }
      } else if (S <= 2) {
        for (c = k0; c <= k1; c++) for (b = j0; b <= j1; b++) for (a = i0; a <= i1; a++) {
          idx = a + nx * (b + ny * c);
          if (!exact[idx]) { val[idx] = dist(sh, ox + a * h, oy + b * h, oz + c * h); exact[idx] = 1; }
        }
      } else {
        var H = S / 2;
        for (c = 0; c < 2; c++) for (b = 0; b < 2; b++) for (a = 0; a < 2; a++) block(i0 + a * H, j0 + b * H, k0 + c * H, H);
      }
    }
    for (k = 0; k < nz - 1; k += 16) for (j = 0; j < ny - 1; j += 16) for (i = 0; i < nx - 1; i += 16) block(i, j, k, 16);
    var cellV = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
    var pos = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    var cv = new Float32Array(8);
    for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      var inside = 0;
      for (var c = 0; c < 8; c++) {
        cv[c] = val[(i + (c & 1)) + nx * ((j + ((c >> 1) & 1)) + ny * (k + ((c >> 2) & 1)))];
        if (cv[c] < 0) inside++;
      }
      if (inside === 0 || inside === 8) continue;
      var sx = 0, sy = 0, sz = 0, m = 0;
      for (var e = 0; e < 12; e++) {
        var a = E[e][0], b = E[e][1];
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        var t = cv[a] / (cv[a] - cv[b]);
        sx += (a & 1) + t * ((b & 1) - (a & 1));
        sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
        sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
        m++;
      }
      cellV[i + (nx - 1) * (j + (ny - 1) * k)] = pos.length / 3;
      pos.push(ox + (i + sx / m) * h, oy + (j + sy / m) * h, oz + (k + sz / m) * h);
    }
    // faces: a quad across every grid edge the surface crosses
    var tri = [];
    function cell(ci, cj, ck) { return cellV[ci + (nx - 1) * (cj + (ny - 1) * ck)]; }
    function quad(v0, v1, v2, v3, flip) {
      if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return;
      if (flip) tri.push(v0, v2, v1, v0, v3, v2); else tri.push(v0, v1, v2, v0, v2, v3);
    }
    for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) {
      var v = val[i + nx * (j + ny * k)], inV = v < 0;
      // edge along x from (i,j,k): cells around it share j-1..j, k-1..k
      if (i < nx - 1 && (val[i + 1 + nx * (j + ny * k)] < 0) !== inV)
        quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !inV);
      if (j < ny - 1 && (val[i + nx * (j + 1 + ny * k)] < 0) !== inV)
        quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !inV);
      if (k < nz - 1 && (val[i + nx * (j + ny * (k + 1))] < 0) !== inV)
        quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !inV);
    }
    // pull each point onto the exact surface, and take its normal from the shape
    var nv = pos.length / 3, nor = new Float32Array(nv * 3), e2 = 0.001;
    for (var q = 0; q < nv; q++) {
      var px = pos[q * 3], py = pos[q * 3 + 1], pz = pos[q * 3 + 2], gx, gy, gz, gl;
      var d0 = dist(sh, px, py, pz);
      gx = dist(sh, px + e2, py, pz) - d0;
      gy = dist(sh, px, py + e2, pz) - d0;
      gz = dist(sh, px, py, pz + e2) - d0;
      gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
      var step = Math.max(-h * 0.5, Math.min(h * 0.5, d0));
      px -= step * gx / gl; py -= step * gy / gl; pz -= step * gz / gl;
      pos[q * 3] = px; pos[q * 3 + 1] = py; pos[q * 3 + 2] = pz;
      nor[q * 3] = gx / gl; nor[q * 3 + 1] = gy / gl; nor[q * 3 + 2] = gz / gl;
    }
    return { pos: new Float32Array(pos), nor: nor, idx: tri };
  }

  /* ---------- Skinning: each vertex to the bones of the pieces nearest it ---------- */
  function weigh(sh, pos, boneIndex) {
    var nv = pos.length / 3, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), tip = new Float32Array(nv);
    var SIG = 0.012, segs = [], nb = 0, name;
    for (name in boneIndex) nb = Math.max(nb, boneIndex[name] + 1);
    function idx(m) { var o = []; for (var x in m) o.push(boneIndex[x], m[x]); return o; }
    sh.pieces.forEach(function (pc) { pc.segs.forEach(function (c) { c.bA = idx(c.bonesA); c.bB = idx(c.bonesB); segs.push(c); }); });
    var ns = segs.length, ds = new Float64Array(ns), ts = new Float64Array(ns), acc = new Float64Array(nb), top = [0, 0, 0, 0], topW = [0, 0, 0, 0];
    for (var v = 0; v < nv; v++) {
      var px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2], s, c, j, best = 1e9;
      for (s = 0; s < ns; s++) {
        c = segs[s];
        if (boxDist(c.lo, c.hi, px, py, pz) > best + 0.06) { ds[s] = 1e9; continue; }
        ds[s] = coneDist(c, px, py, pz); ts[s] = c.t;
        if (ds[s] < best) best = ds[s];
      }
      acc.fill(0);
      var wt = 0, tipW = 0;
      for (s = 0; s < ns; s++) {
        if (ds[s] > best + 0.06) continue;
        c = segs[s];
        var w = Math.exp(-(ds[s] - best) / SIG), t = ts[s];
        for (j = 0; j < c.bA.length; j += 2) acc[c.bA[j]] += w * (1 - t) * c.bA[j + 1];
        for (j = 0; j < c.bB.length; j += 2) acc[c.bB[j]] += w * t * c.bB[j + 1];
        if (c.isTail) tipW += w * (c.tipA + (c.tipB - c.tipA) * t);
        wt += w;
      }
      tip[v] = wt ? tipW / wt : 0;
      // the four strongest bones
      topW[0] = topW[1] = topW[2] = topW[3] = 0;
      for (j = 0; j < nb; j++) {
        var x = acc[j];
        if (x <= topW[3]) continue;
        var q = 3;
        while (q > 0 && x > topW[q - 1]) { topW[q] = topW[q - 1]; top[q] = top[q - 1]; q--; }
        topW[q] = x; top[q] = j;
      }
      var sum = topW[0] + topW[1] + topW[2] + topW[3] || 1;
      for (j = 0; j < 4; j++) { si[v * 4 + j] = topW[j] > 0 ? top[j] : 0; sw[v * 4 + j] = topW[j] / sum; }
    }
    return { si: si, sw: sw, tip: tip };
  }

  /* ---------- Bones (rest positions, world, from the shape) ---------- */
  function boneList(sh) {
    var body = sh.pieces[0].pts, L = [];
    function find(name) { for (var i = 0; i < sh.pieces.length; i++) if (sh.pieces[i].name === name) return sh.pieces[i]; }
    L.push({ name: 'pelvis', parent: null, at: body[1] });
    L.push({ name: 'chest', parent: 'pelvis', at: body[3] });
    L.push({ name: 'head', parent: 'chest', at: body[4] });
    ['L', 'R'].forEach(function (s) {
      var f = find('front' + s).pts, b = find('hind' + s).pts;
      L.push({ name: 'shoulder' + s, parent: 'chest', at: f[0] });
      L.push({ name: 'elbow' + s, parent: 'shoulder' + s, at: f[1] });
      L.push({ name: 'hip' + s, parent: 'pelvis', at: b[0] });
      L.push({ name: 'stifle' + s, parent: 'hip' + s, at: b[1] });
      L.push({ name: 'hock' + s, parent: 'stifle' + s, at: b[2] });
    });
    L.push({ name: 'tails', parent: 'pelvis', at: TAIL_ROOT });   // turns all the tails together
    sh.tails.forEach(function (t, i) {
      for (var k = 0; k < 4; k++) L.push({ name: 'tail' + i + '_' + k, parent: k ? 'tail' + i + '_' + (k - 1) : 'tails', at: t.pts[TAIL_BONE_AT[k]], rotZ: k ? 0 : -t.phi });
    });
    return L;
  }

  function create(THREE, pal, opts) {
    opts = opts || {};
    var V3 = THREE.Vector3;
    var glowTex = opts.glowTex;
    var n = Math.max(1, Math.min(MAX_TAILS, Math.round(opts.tails) || TAILS));
    var t0 = (window.performance && performance.now()) || 0;

    var sh = prepare(shape(n));
    var mesh = polygonize(sh);
    var bl = boneList(sh), boneIndex = {}, bones = {}, list = [];
    bl.forEach(function (b, i) { boneIndex[b.name] = i; });
    var skin = weigh(sh, mesh.pos, boneIndex);

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(mesh.nor, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin.si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skin.sw, 4));
    geo.setAttribute('aTip', new THREE.BufferAttribute(skin.tip, 1));
    geo.setIndex(mesh.idx);

    var root = new THREE.Group();
    root.name = 'fox';

    // bones in their rest pose
    bl.forEach(function (b) {
      var bone = new THREE.Bone();
      bone.name = b.name;
      bone.rotation.order = 'ZXY';
      var par = b.parent ? bones[b.parent] : null;
      if (par) { par.add(bone); par.updateMatrixWorld(true); bone.position.copy(par.worldToLocal(new V3(b.at[0], b.at[1], b.at[2]))); }
      else bone.position.set(b.at[0], b.at[1], b.at[2]);
      if (b.rotZ) bone.rotation.z = b.rotZ;
      bone.userData.rest = { p: bone.position.clone(), z: bone.rotation.z };
      bone.updateMatrixWorld(true);
      bones[b.name] = bone; list.push(bone);
    });
    var skeleton = new THREE.Skeleton(list);

    // glowing, slightly see-through (50–95%), brighter toward its edges and the tail tips
    var VS = [
      '#include <common>', '#include <skinning_pars_vertex>',
      'attribute float aTip; varying vec3 vN; varying vec3 vV; varying float vTip; varying float vUp;',
      'void main(){',
      '#include <skinbase_vertex>', '#include <beginnormal_vertex>', '#include <skinnormal_vertex>',
      '#include <begin_vertex>', '#include <skinning_vertex>',
      '  vec4 mv = modelViewMatrix * vec4(transformed, 1.0);',
      '  vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz); vTip = aTip; vUp = normalize(objectNormal).y;',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n');
    var mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uCore: { value: pal.foxCore.clone() }, uRim: { value: pal.foxRim.clone() }, uA: { value: 1 } },
      vertexShader: VS,
      fragmentShader: [
        'uniform vec3 uCore; uniform vec3 uRim; uniform float uA;',
        'varying vec3 vN; varying vec3 vV; varying float vTip; varying float vUp;',
        'void main(){',
        '  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6);',
        '  float tip = smoothstep(0.55, 1.0, vTip);',
        '  vec3 c = mix(uCore, uRim, f) * (0.92 + 0.1 * vUp + 0.35 * f + 0.45 * tip);',
        '  gl_FragColor = vec4(c, clamp(0.5 + 0.45 * max(f, tip), 0.0, 0.95) * uA);',
        '  #include <colorspace_fragment>',
        '}'].join('\n')
    });
    mat.customProgramCacheKey = function () { return 'fox-glow'; };
    var depthMat = new THREE.ShaderMaterial({
      transparent: true, colorWrite: false, depthWrite: true, vertexShader: VS,
      fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }'
    });
    depthMat.customProgramCacheKey = function () { return 'fox-depth'; };

    function skinned(m, order) {
      var s = new THREE.SkinnedMesh(geo, m);
      s.renderOrder = order; s.castShadow = false; s.receiveShadow = false;
      s.boundingSphere = new THREE.Sphere(new V3(0, 0.45, 0.1), 0.9);
      return s;
    }
    // after everything else that's see-through (the hub's shafts are renderOrder 3)
    var prepass = skinned(depthMat, 5), skin1 = skinned(mat, 6);
    prepass.add(bones.pelvis);
    root.add(prepass); root.add(skin1);
    root.updateMatrixWorld(true);
    prepass.bind(skeleton);
    skin1.bind(skeleton, prepass.bindMatrix);

    // eyes: small, dark and flat on the face (step 8c: spheres bulged), found by moving in from in
    // front of the face to its surface, then laid along the surface there, a hair above it, tilted
    // up a little at the outer corner. Drawn after the glow with a polygon offset, so they never
    // flicker into the face.
    var eyeM = new THREE.MeshBasicMaterial({ color: pal.foxEye, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    var eyeGeos = [];
    [-1, 1].forEach(function (s) {
      var p = new V3(s * 0.085, 0.503, -0.37), dir = new V3(-s * 0.75, 0, 1).normalize();   // toward the skull
      for (var i = 0; i < 60; i++) { var d = dist(sh, p.x, p.y, p.z); if (d < 0.0003) break; p.addScaledVector(dir, Math.max(0.0003, d)); }
      var e = 0.001, d0 = dist(sh, p.x, p.y, p.z);
      var nrm = new V3(dist(sh, p.x + e, p.y, p.z) - d0, dist(sh, p.x, p.y + e, p.z) - d0, dist(sh, p.x, p.y, p.z + e) - d0).normalize();
      var tx = new V3().crossVectors(new V3(0, 1, 0), nrm).normalize(), ty = new V3().crossVectors(nrm, tx);
      var g = new THREE.CircleGeometry(0.0115, 16);
      g.scale(1.4, 0.72, 1);
      g.rotateZ(-s * 0.28);   // the outer corner a little higher (the eye's x runs outward on the left, inward on the right)
      g.applyMatrix4(new THREE.Matrix4().makeBasis(tx, ty, nrm));
      var local = bones.head.worldToLocal(p.clone().addScaledVector(nrm, 0.0012));
      g.translate(local.x, local.y, local.z);
      eyeGeos.push(g);
    });
    var eyes = new THREE.Mesh(THREE.mergeGeometries ? THREE.mergeGeometries(eyeGeos) : mergeTwo(THREE, eyeGeos), eyeM);
    eyes.renderOrder = 7;
    bones.head.add(eyes);

    // a soft halo, and a pale glow on the floor under it (instead of a light)
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: pal.foxGlow, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1.7, 1.7, 1); halo.position.set(0, 0.45, 0.05); root.add(halo);
    var poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: pal.foxGlow, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    var poolGeo = new THREE.PlaneGeometry(1.8, 1.8); poolGeo.rotateX(-Math.PI / 2);
    var pool = new THREE.Mesh(poolGeo, poolMat); pool.position.set(0, 0.03, 0.08); pool.renderOrder = 1; root.add(pool);

    // light motes drifting up from the tails (world space)
    var NM = 40, mpos = new Float32Array(NM * 3), mlife = new Float32Array(NM), mvel = [], i;
    for (i = 0; i < NM; i++) { mvel.push(new V3()); mpos[i * 3 + 1] = -999; }
    var mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
    var motesMat = new THREE.PointsMaterial({ map: glowTex, color: pal.foxRim, size: 0.08, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    var motes = new THREE.Points(mg, motesMat);
    motes.frustumCulled = false; motes.name = 'fox-motes';

    root.userData.fox = { tails: n, vertices: mesh.pos.length / 3, triangles: mesh.idx.length / 3, bones: list.length,
      buildMs: Math.round(((window.performance && performance.now()) || 0) - t0) };

    /* ---------- Motion ---------- */
    var phase = 0, t = 0, mi = 0, emitAcc = 0, alpha = 1, _t = new V3(), run = 0;
    var tailBones = sh.tails.map(function (tl, k) { return [0, 1, 2, 3].map(function (s) { return bones['tail' + k + '_' + s]; }); });
    function fade(a) {
      alpha = Math.max(0, Math.min(1, a));
      mat.uniforms.uA.value = alpha; eyeM.opacity = alpha; poolMat.opacity = 0.5 * alpha; motesMat.opacity = 0.8 * alpha;
      prepass.visible = skin1.visible = eyes.visible = alpha > 0.02;
    }
    function rest(b) { var r = b.userData.rest; b.position.copy(r.p); b.rotation.set(0, 0, r.z); }
    function update(dt, s) {
      var speed = s.speed || 0, sitK = s.sit || 0, reduced = !!s.reduced;
      t += dt; phase += speed * dt / STRIDE * Math.PI * 2;
      var mv = Math.min(1, speed / 1.0);
      run += (Math.max(0, Math.min(1, (speed - 1.2) / 3)) - run) * Math.min(1, dt * 4);
      list.forEach(rest);
      // body: a light bob at the trot; sitting drops the rump to the floor and raises the chest
      var P = bones.pelvis, bob = Math.abs(Math.sin(phase)) * 0.02 * mv;
      var pitch = SIT.pitch * sitK;
      P.position.y += bob - SIT.drop * sitK; P.position.z += SIT.back * sitK;
      P.rotation.x = pitch + 0.03 * run;
      var chestX = SIT.chest * sitK;   // the chest's own turn; the head and front legs take it back out
      bones.chest.rotation.x = chestX;
      bones.head.rotation.x = -0.8 * pitch - chestX - 0.12 * run + Math.sin(phase * 2) * 0.03 * mv;
      // legs in diagonal pairs (front left with hind right)
      ['L', 'R'].forEach(function (side, k) {
        var ph = phase + (k ? Math.PI : 0), sw = Math.sin(ph) * 0.55 * mv, lift = Math.max(0, Math.cos(ph)) * mv;
        // front: swing about the shoulder; the forearm folds back as it lifts; upright when sitting
        bones['shoulder' + side].rotation.x = sw - pitch - chestX;
        bones['elbow' + side].rotation.x = -0.8 * lift;
        // hind (the other phase): swing about the hip; the hock lifts; folded under when sitting
        var hs = -Math.sin(ph) * 0.5 * mv, hl = Math.max(0, -Math.cos(ph)) * mv;
        bones['hip' + side].rotation.x = hs + SIT.hip * sitK;
        bones['stifle' + side].rotation.x = -0.5 * hl + SIT.stifle * sitK;
        bones['hock' + side].rotation.x = 0.6 * hl + SIT.hock * sitK;
      });
      // tails: upright whatever the body does; each sways a little out of step with the others;
      // running folds them back and closes the fan
      bones.tails.rotation.x = -1.05 * pitch;
      tailBones.forEach(function (ch, k) {
        var phi = sh.tails[k].phi, off = k * 1.7, sway = reduced ? 0 : 1;
        ch[0].rotation.z = -phi * (1 - 0.45 * run - 0.15 * sitK) + sway * Math.sin(t * 1.3 + off) * 0.07 * (1 - 0.5 * run);
        ch[0].rotation.x = 0.95 * run + sway * Math.sin(t * 1.1 + off * 0.7) * 0.04;
        for (var j = 1; j < 4; j++) {
          ch[j].rotation.z = sway * (Math.sin(t * 1.3 + off - j * 0.7) * 0.12 * (1 + 0.6 * run) + Math.sin(phase + off) * 0.05 * run);
          ch[j].rotation.x = 0.22 * run + sway * Math.sin(t * 1.1 + off * 0.7 - j * 0.6) * 0.06;
        }
      });
      halo.material.opacity = (0.26 + (reduced ? 0 : 0.05 * Math.sin(t * 2.4))) * alpha;
      // motes, from among the tails
      emitAcc += dt * (reduced ? 0 : (6 + speed * 8));
      while (emitAcc > 1) {
        emitAcc -= 1; mi = (mi + 1) % NM;
        _t.set((Math.random() - 0.5) * 0.6, 0.4 + Math.random() * 0.45 - 0.25 * run, 0.3 + Math.random() * 0.35 + 0.2 * run).applyQuaternion(root.quaternion).add(root.position);
        mpos[mi * 3] = _t.x; mpos[mi * 3 + 1] = _t.y; mpos[mi * 3 + 2] = _t.z;
        mlife[mi] = 1.2; mvel[mi].set((Math.random() - 0.5) * 0.1, 0.12, (Math.random() - 0.5) * 0.1).applyQuaternion(root.quaternion);
      }
      for (var q = 0; q < NM; q++) {
        if (mlife[q] <= 0 || reduced) { mlife[q] = 0; mpos[q * 3 + 1] = -999; continue; }
        mlife[q] -= dt; mpos[q * 3] += mvel[q].x * dt; mpos[q * 3 + 1] += mvel[q].y * dt; mpos[q * 3 + 2] += mvel[q].z * dt;
      }
      mg.attributes.position.needsUpdate = true;
    }
    // the world moved under the fox (the spiral stair's loop): the motes already in the air move with it
    function carry(m) {
      for (var q = 0; q < NM; q++) {
        if (mlife[q] <= 0) continue;
        _t.set(mpos[q * 3], mpos[q * 3 + 1], mpos[q * 3 + 2]).applyMatrix4(m);
        mpos[q * 3] = _t.x; mpos[q * 3 + 1] = _t.y; mpos[q * 3 + 2] = _t.z;
        var sp = mvel[q].length(); mvel[q].transformDirection(m).multiplyScalar(sp);
      }
      mg.attributes.position.needsUpdate = true;
    }
    update(0, { speed: 0, sit: 0, reduced: true });
    return { root: root, extras: [motes], update: update, fade: fade, carry: carry };
  }

  // two small geometries as one (if BufferGeometryUtils isn't exposed)
  function mergeTwo(THREE, geos) {
    var pos = [], nor = [], idx = [], base = 0;
    geos.forEach(function (g) {
      var p = g.attributes.position.array, nn = g.attributes.normal.array, ix = g.index.array;
      for (var i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(nn[i]); }
      for (i = 0; i < ix.length; i++) idx.push(ix[i] + base);
      base += p.length / 3;
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setIndex(idx);
    return out;
  }

  M.fox = { create: create, TAILS: TAILS, MAX_TAILS: MAX_TAILS,
    // for tests (node): the shape as plain arrays, no Three.js
    _build: function (n) { var sh = prepare(shape(n)), m = polygonize(sh); return { sh: sh, mesh: m, skin: weigh(sh, m.pos, (function () { var o = {}; boneList(sh).forEach(function (b, i) { o[b.name] = i; }); return o; })()) }; } };
})();
