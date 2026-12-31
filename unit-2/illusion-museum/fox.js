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
 *   night(k)  its eyes and markings, from the day's look (0) to the night's (1)
 *   carry(m)  the world moved by m (a rigid THREE.Matrix4) and the fox with it, in one frame (a
 *             passage's carry() returning "all": the spiral stair's loop): moves the motes too
 * }
 * opts.glowTex: a soft round texture for the halo, the floor glow and the motes (kit.tex.glow).
 * opts.tails: how many tails, 1 to 9 (default TAILS; script.js passes ?dev&tails=<n>).
 * Colours: the --art-fox-* group in style.css (pal.foxCore, foxRim, foxEye, foxGlow, foxMark), and at night
 * --art-night-fox-* (pal.nightFoxMark, nightFoxCore, nightFoxDim).
 *
 * The white fox. Its body is a sculpted model: fox-body.js's triangles (load that file first; its header says where the
 * model is from and its licence). Its tails are made here, so each can sway: a tube round a long curve for each, fuller when there is only one
 * (tailLayout() says where each runs, tailTubes() makes the tubes: TAIL_PTS, TUBE). Each tail has its own slow S, every
 * other one sweeps further back and lower, and soft ridges of fur wind round them. They grow from one point inside the rump,
 * open at the root, where the body hides them. Body and tails are one mesh, skinned to a small skeleton (pelvis, chest,
 * head, three bones a leg, a tail base and four bones a tail). shape()'s guide pieces (points with radii down the spine, the
 * head and each leg, each naming its bones) give the bones their places and the body's vertices their weights (weigh()); a
 * tail's points follow its own four bones by how far along it they are.
 * Its eyes and its markings (a crescent moon on the forehead; along each flank five stars joined by lines, the same
 * figure mirrored) are flat triangles lying on the body, from fox-body.js too: one more skinned mesh, so they move
 * with the skin. By day the markings are gold and the eyes dark. At night both glow an icy blue: pale stars with a
 * haze round them, on a body a shade dimmer just under them. markLook() has the two looks, night(k) goes between them.
 *
 * Drawing: two passes of the same skinned mesh, after everything else that's see-through: depth
 * only, then the glow (so only its front surface shows, never the tails through the body), plus
 * the eyes and markings, a halo, the floor glow and the motes: 6 draw calls. Its light on the floor is faked:
 * a soft glowing disc under it, not a light (a fifth real light would recompile every shader and
 * cost every pixel). It casts no shadow.
 *
 * On a white fox added light doesn't show and pale colours hardly do: by day the markings are drawn in a strong gold,
 * at night the blue is drawn on the fox and only the light round it is added.
 * Pitfalls: boundingSphere is set by hand on the skinned meshes (computing it skins every vertex
 * on the CPU; it must hold the tails folded back at a run); the two passes share one vertex shader
 * so their depths match. A tube's faces must wind outward (only front faces are drawn). The guide pieces and SIT fit this model's legs: for another model, move the guide's
 * points onto its joints and re-solve SIT so that, sitting, the rump and all four paws reach the floor
 * (pitch and drop go together; the hind legs' three angles fold them under). The model's left legs
 * stand a little behind its right ones. The eyes are fox-body.js's, laid on the sculpted eyes, drawn after the glow with a
 * polygon offset.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;

  var TAILS = 1;          // the default
  var MAX_TAILS = 9;
  var STRIDE = 0.75;      // metres a full trot cycle
  // sitting (solved so the rump and all four paws reach the floor and the front legs stay upright):
  // the pelvis turns up this far and drops, the hind legs fold; the chest turns back a little
  // (chest), so it stands upright over the front legs instead of jutting forward
  var SIT = { pitch: 0.67, drop: 0.194, back: 0.02, hip: 0.4, stifle: -1.6, hock: 1.6, chest: -0.2 };

  /* ---------- The shape (metres; facing −z, paws at y = 0; x is the fox's left/right) ----------
     A piece: { k: blend within the piece, s: [sx, sy, sz] squash (≥ 1 makes it thinner along that
     axis), pts: [[x, y, z, radius, bones], …] }, where bones is { boneName: weight } for that point.
     A guide piece isn't drawn: it follows the body's model (fox-body.js) and gives the bones their
     places and the vertices their weights; the spine is piece 0. The root and the tails are the
     pieces that become a mesh. */
  function shape(n) {
    var P = [];
    function guide(name, pts) { P.push({ name: name, guide: true, k: 0.03, s: [1, 1, 1], pts: pts }); }
    // spine: rump → hips → waist → chest → neck
    guide('body', [
      [0, 0.33, 0.275, 0.07, { pelvis: 1 }],
      [0, 0.315, 0.17, 0.1, { pelvis: 1 }],
      [0, 0.305, 0.02, 0.1, { pelvis: 0.55, chest: 0.45 }],
      [0, 0.31, -0.12, 0.1, { chest: 1 }],
      [0, 0.41, -0.215, 0.075, { chest: 0.35, head: 0.65 }]
    ]);
    // the head, out to the snout, and the ears
    guide('skull', [[0, 0.5, -0.3, 0.09, { head: 1 }], [0, 0.44, -0.43, 0.035, { head: 1 }]]);
    [-1, 1].forEach(function (s) {
      guide('ear', [[s * 0.085, 0.56, -0.31, 0.04, { head: 1 }], [s * 0.115, 0.65, -0.32, 0.01, { head: 1 }]]);
    });
    // the ruff down the front of the chest: it stays with the chest when the head turns
    guide('ruff', [[0, 0.3, -0.22, 0.075, { chest: 1 }], [0, 0.25, -0.235, 0.05, { chest: 1 }]]);
    // legs: shoulder/hip → elbow/stifle → wrist/hock → paw. The model stands with its left legs a
    // little behind its right ones (dz).
    [-1, 1].forEach(function (s) {
      var L = s < 0 ? 'L' : 'R', dz = s < 0 ? 0.007 : -0.007;
      var sh = {}, el = {};
      sh['shoulder' + L] = 1; el['elbow' + L] = 1;
      guide('front' + L, [
        [s * 0.055, 0.31, -0.157 + dz, 0.05, sh],
        [s * 0.056, 0.205, -0.162 + dz, 0.036, el],
        [s * 0.056, 0.05, -0.18 + dz, 0.024, el],
        [s * 0.056, 0.018, -0.212 + dz, 0.022, el]
      ]);
      var hp = {}, st = {}, hk = {};
      hp['hip' + L] = 1; st['stifle' + L] = 1; hk['hock' + L] = 1;
      dz = s < 0 ? 0.005 : -0.005;
      guide('hind' + L, [
        [s * 0.068, 0.32, 0.215 + dz, 0.055, hp],
        [s * 0.074, 0.21, 0.18 + dz, 0.04, st],
        [s * 0.075, 0.115, 0.275 + dz, 0.024, hk],
        [s * 0.075, 0.02, 0.222 + dz, 0.022, hk]
      ]);
      // the haunch: the back of the thigh
      var hm = {}; hm['hip' + L] = 0.6; hm['stifle' + L] = 0.4;
      guide('haunch' + L, [[s * 0.06, 0.31, 0.25 + dz, 0.06, hp], [s * 0.07, 0.225, 0.215 + dz, 0.042, hm]]);
    });
    return { pieces: P, tails: tailLayout(n) };
  }

  /* ---------- The tails: where each runs (tailLayout()) and its surface (tailTubes()) ---------- */
  var TAIL_ROOT = [0, 0.345, 0.268];   // inside the rump: every tail grows from here
  // one tail's middle line in its own plane: b straight back and f up along its fan direction. It
  // sweeps back and up in one long curve, its tip turning straight up.
  var TAIL_PTS = [[0, 0], [0.085, 0.05], [0.185, 0.125], [0.28, 0.23], [0.355, 0.35], [0.4, 0.47], [0.39, 0.57]];
  // which of a tail's four bones each point follows (the bones sit at points 0, 2, 3 and 4)
  var TAIL_BONE_OF = [{ 0: 1 }, { 0: 0.5, 1: 0.5 }, { 1: 1 }, { 2: 1 }, { 3: 1 }, { 3: 1 }, { 3: 1 }];
  var TAIL_BONE_AT = [0, 2, 3, 4];
  // a tail's surface: a tube of RINGS rings of AROUND points round its middle line, HALF at its
  // fullest (a little slimmer with more tails), slim at the root, fullest past the middle, drawn out
  // to a point; LOBES soft ridges of fur wind round it TWIST times, RIDGE deep
  var TUBE = { rings: 40, around: 14, half: 0.056, root: 0.38, lobes: 4, ridge: 0.14, twist: 1.25 };
  var LONE = { full: 1.75, long: 1.15 };   // a tail by itself: this much fuller and longer than one of a fan
  function tailLayout(n) {
    var spread = n > 1 ? Math.min(125, 34 * (n - 1)) * Math.PI / 180 : 0;   // degrees across the fan
    var alone = n === 1, slim = alone ? LONE.full : 1 - 0.25 * Math.max(0, Math.min(1, (n - 3) / 6));
    var out = [], last = TAIL_PTS.length - 1;
    for (var i = 0; i < n; i++) {
      var u = n > 1 ? i / (n - 1) * 2 - 1 : 0;          // −1 to 1 across the fan
      var phi = spread * u / 2;
      var alt = n > 4 ? (i % 2 ? 1 : -1) : 0;            // every other tail sweeps further back and lower, so they layer
      var len = (1 - 0.13 * Math.abs(u)) * (1 + 0.08 * alt) * (alone ? LONE.long : 1);   // the outer tails a little shorter
      var back = 1 + 0.3 * alt, up = 1 - 0.3 * alt;
      var sx = Math.sin(phi), cy = Math.cos(phi);
      out.push({ phi: phi, slim: slim, pts: TAIL_PTS.map(function (q, j) {
        // each tail has its own slow S: a sway back and forth along it, and one out of its plane
        var t = j / last, wave = Math.sin(6.2832 * (0.85 * t + 0.23 * i)) * 0.05 * t, side = Math.sin(6.2832 * (0.7 * t + 0.37 * i + 0.25)) * 0.045 * t;
        var b = (q[0] * back + wave) * len, f = q[1] * up * len;
        return [TAIL_ROOT[0] + f * sx + side * len * cy, TAIL_ROOT[1] + f * cy - side * len * sx, TAIL_ROOT[2] + b];
      }) });
    }
    return out;
  }
  // every tail's tube as one mesh, with each point's bones (a tail's own four) and how far along it is
  function tailTubes(tails, boneIndex) {
    var RN = TUBE.rings, AN = TUBE.around, per = RN * AN + 1, nt = tails.length;
    var pos = new Float32Array(nt * per * 3), si = new Uint16Array(nt * per * 4), sw = new Float32Array(nt * per * 4), tip = new Float32Array(nt * per), idx = [];
    tails.forEach(function (t, i) {
      // the middle line: a smooth curve through the tail's points (Catmull-Rom), with the length along it
      var Q = t.pts, last = Q.length - 1, S = 96, C = [], len = [0], k, a;
      for (k = 0; k <= S; k++) {
        var u = k / S * last, k0 = Math.min(Math.floor(u), last - 1), f = u - k0, c = [0, 0, 0, u];
        var p0 = Q[Math.max(0, k0 - 1)], p1 = Q[k0], p2 = Q[k0 + 1], p3 = Q[Math.min(last, k0 + 2)];
        for (a = 0; a < 3; a++) c[a] = 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * f * f + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * f * f * f);
        C.push(c);
        if (k) len.push(len[k - 1] + Math.sqrt(Math.pow(c[0] - C[k - 1][0], 2) + Math.pow(c[1] - C[k - 1][1], 2) + Math.pow(c[2] - C[k - 1][2], 2)));
      }
      var L = len[S], base = i * per, j = 0;
      var B = [Math.cos(t.phi), -Math.sin(t.phi), 0];   // across the tail's plane; carried along the curve so the tube never twists
      function put(v, x, y, z, s, cu) {
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; tip[v] = s;
        var j0 = Math.min(Math.floor(cu), last - 1), fr = cu - j0, m0 = TAIL_BONE_OF[j0], m1 = TAIL_BONE_OF[j0 + 1], w = [0, 0, 0, 0], b, q = 0;
        for (b in m0) w[b] += m0[b] * (1 - fr);
        for (b in m1) w[b] += m1[b] * fr;
        for (b = 0; b < 4; b++) if (w[b] > 0) { si[v * 4 + q] = boneIndex['tail' + i + '_' + b]; sw[v * 4 + q] = w[b]; q++; }
      }
      for (var r = 0; r <= RN; r++) {
        var s = r / RN, d = s * L;
        while (j < S - 1 && len[j + 1] < d) j++;
        var g = (d - len[j]) / ((len[j + 1] - len[j]) || 1), c0 = C[j], c1 = C[j + 1];
        var cx = c0[0] + (c1[0] - c0[0]) * g, cyy = c0[1] + (c1[1] - c0[1]) * g, cz = c0[2] + (c1[2] - c0[2]) * g, cu = c0[3] + (c1[3] - c0[3]) * g;
        if (r === RN) { put(base + per - 1, cx, cyy, cz, 1, cu); break; }   // the tip
        var tx = c1[0] - c0[0], ty = c1[1] - c0[1], tz = c1[2] - c0[2], tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
        tx /= tl; ty /= tl; tz /= tl;
        var bd = B[0] * tx + B[1] * ty + B[2] * tz; B[0] -= bd * tx; B[1] -= bd * ty; B[2] -= bd * tz;
        var bl = Math.sqrt(B[0] * B[0] + B[1] * B[1] + B[2] * B[2]) || 1; B[0] /= bl; B[1] /= bl; B[2] /= bl;
        var nx = ty * B[2] - tz * B[1], ny = tz * B[0] - tx * B[2], nz = tx * B[1] - ty * B[0];
        var R = TUBE.half * t.slim * (TUBE.root * Math.pow(1 - s, 3) + Math.pow(Math.sin(Math.PI * Math.pow(s, 1.5)), 0.75));
        var rw = Math.max(0, Math.min(1, (s - 0.05) / 0.25)); rw = rw * rw * (3 - 2 * rw);   // no ridges at the root
        for (a = 0; a < AN; a++) {
          var th = 6.2832 * a / AN, rr = R * (1 + TUBE.ridge * rw * Math.sin(TUBE.lobes * th + 6.2832 * TUBE.twist * s + i * 1.3));
          var co = Math.cos(th) * rr, so = Math.sin(th) * rr;
          put(base + r * AN + a, cx + nx * co + B[0] * so, cyy + ny * co + B[1] * so, cz + nz * co + B[2] * so, s, cu);
        }
        if (r) for (a = 0; a < AN; a++) {
          var a2 = (a + 1) % AN, v0 = base + (r - 1) * AN + a, v1 = base + (r - 1) * AN + a2, v2 = base + r * AN + a, v3 = base + r * AN + a2;
          idx.push(v0, v2, v1, v1, v2, v3);
        }
      }
      for (a = 0; a < AN; a++) idx.push(base + (RN - 1) * AN + (a + 1) % AN, base + (RN - 1) * AN + a, base + per - 1);
    });
    return { pos: pos, nor: normals(pos, idx), idx: idx, si: si, sw: sw, tip: tip };
  }

  /* ---------- Distance to a guide piece ---------- */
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
    return d;
  }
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
        pc.segs.push(c);
      }
      pc.lo = [1e9, 1e9, 1e9]; pc.hi = [-1e9, -1e9, -1e9];
      pc.segs.forEach(function (c) { for (var a = 0; a < 3; a++) { pc.lo[a] = Math.min(pc.lo[a], c.lo[a]); pc.hi[a] = Math.max(pc.hi[a], c.hi[a]); } });
      for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pc.lo[a]); hi[a] = Math.max(hi[a], pc.hi[a]); }
    });
    sh.lo = lo; sh.hi = hi;
    return sh;
  }
  /* ---------- The body: fox-body.js's triangles ---------- */
  function bytes(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  // smooth normals: each face's normal (weighted by its area) added to its corners
  function normals(pos, idx) {
    var nor = new Float32Array(pos.length), i;
    for (i = 0; i < idx.length; i += 3) {
      var a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
      var ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
      var vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      nor[a] += nx; nor[a + 1] += ny; nor[a + 2] += nz; nor[b] += nx; nor[b + 1] += ny; nor[b + 2] += nz; nor[c] += nx; nor[c + 1] += ny; nor[c + 2] += nz;
    }
    for (i = 0; i < pos.length; i += 3) {
      var l = Math.sqrt(nor[i] * nor[i] + nor[i + 1] * nor[i + 1] + nor[i + 2] * nor[i + 2]) || 1;
      nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l;
    }
    return nor;
  }
  function bodyMesh(D) {
    var q = new Uint16Array(bytes(D.pos)), idx = new Uint16Array(bytes(D.idx)), pos = new Float32Array(q.length), k = D.size / 65535;
    for (var i = 0; i < q.length; i++) pos[i] = D.lo[i % 3] + q[i] * k;
    return { pos: pos, nor: normals(pos, idx), idx: idx };
  }
  /* ---------- The eyes and the markings: fox-body.js's flat triangles, coloured by kind ----------
     For each kind (fox-body.js's header): its colour and strength by day, its colour and strength at night, and
     whether it's added as light (1) or drawn on the fox (0). */
  function markLook(pal) {
    var gold = pal.foxMark, ice = pal.nightFoxMark, pale = pal.nightFoxCore, dim = pal.nightFoxDim, eye = pal.foxEye;
    return [
      [eye, 1, ice, 1, 0],            // 0 an eye's rim
      [gold, 1, pale, 0.85, 0],       // 1 a star, or the crescent
      [gold, 0.9, pale, 0.95, 0],     // 2 a line
      [ice, 0, ice, 0.75, 0],         // 3 the haze round a star or the crescent
      [dim, 0, dim, 0.55, 0],         // 4 the dimmer body under them
      [gold, 0, pale, 1, 0],          // 5 a star's or the crescent's pale core
      [ice, 0, ice, 0.3, 1],          // 6 the light round them, beyond the body too
      [ice, 0, ice, 0.55, 1],         // 7 the light round an eye
      [eye, 1, pale, 1, 0],           // 8 an eye's middle
      [ice, 0, ice, 0.75, 0]          // 9 the haze along a line
    ];
  }
  function marksMesh(D, look) {
    var pos = new Float32Array(bytes(D.pos)), kind = new Uint8Array(bytes(D.kind)), al = new Uint8Array(bytes(D.a)), u8 = new Uint8Array(bytes(D.uv));
    var nv = kind.length, day = new Float32Array(nv * 4), night = new Float32Array(nv * 4), add = new Float32Array(nv), uv = new Float32Array(nv * 2);
    for (var i = 0; i < nv; i++) {
      var L = look[kind[i]], a = al[i] / 255;
      day.set([L[0].r, L[0].g, L[0].b, L[1] * a], i * 4); night.set([L[2].r, L[2].g, L[2].b, L[3] * a], i * 4);
      add[i] = L[4]; uv[i * 2] = u8[i * 2] / 255; uv[i * 2 + 1] = u8[i * 2 + 1] / 255;
    }
    return { pos: pos, day: day, night: night, add: add, uv: uv };
  }

  /* ---------- Skinning: each vertex to the bones of the pieces nearest it ---------- */
  function weigh(sh, pos, boneIndex) {
    var nv = pos.length / 3, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4);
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
      for (s = 0; s < ns; s++) {
        if (ds[s] > best + 0.06) continue;
        c = segs[s];
        var w = Math.exp(-(ds[s] - best) / SIG), t = ts[s];
        for (j = 0; j < c.bA.length; j += 2) acc[c.bA[j]] += w * (1 - t) * c.bA[j + 1];
        for (j = 0; j < c.bB.length; j += 2) acc[c.bB[j]] += w * t * c.bB[j + 1];
      }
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
    return { si: si, sw: sw };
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
    var body = bodyMesh(M.foxBody);
    var bl = boneList(sh), boneIndex = {}, bones = {}, list = [];
    bl.forEach(function (b, i) { boneIndex[b.name] = i; });
    var tailMesh = tailTubes(sh.tails, boneIndex), tailSkin = tailMesh, bodySkin = weigh(sh, body.pos, boneIndex);
    var nb = body.pos.length / 3, nt = tailMesh.pos.length / 3;
    function both(A, B, size, Type) { var o = new Type((nb + nt) * size); o.set(A, 0); o.set(B, nb * size); return o; }
    var mesh = { pos: both(body.pos, tailMesh.pos, 3, Float32Array), idx: Array.prototype.slice.call(body.idx) };
    for (var ti = 0; ti < tailMesh.idx.length; ti++) mesh.idx.push(tailMesh.idx[ti] + nb);

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(both(body.nor, tailMesh.nor, 3, Float32Array), 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(both(bodySkin.si, tailSkin.si, 4, Uint16Array), 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(both(bodySkin.sw, tailSkin.sw, 4, Float32Array), 4));
    geo.setAttribute('aTip', new THREE.BufferAttribute(both(new Float32Array(nb), tailSkin.tip, 1, Float32Array), 1));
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
      s.boundingSphere = new THREE.Sphere(new V3(0, 0.5, 0.2), 1.25);
      return s;
    }
    // after everything else that's see-through (the hub's shafts are renderOrder 3)
    var prepass = skinned(depthMat, 5), skin1 = skinned(mat, 6);
    prepass.add(bones.pelvis);
    root.add(prepass); root.add(skin1);
    root.updateMatrixWorld(true);
    prepass.bind(skeleton);
    skin1.bind(skeleton, prepass.bindMatrix);

    // the eyes and the markings: flat triangles lying on the body, skinned like it, drawn after the glow with a
    // polygon offset so they never flicker into it. The glow texture gives a haze and the lines their soft edges;
    // solid pieces take its middle. uN runs from the day's look (0) to the night's (1). A point is drawn on the fox or
    // added as light in the same pass: its colour comes already multiplied by its strength, and light adds none of its
    // strength to what it covers. Not tone mapped, like the fox's own glow: tone mapped, the gold washes out to pale
    // yellow in the sunlit rooms.
    var mk = marksMesh(M.foxBody.marks, markLook(pal)), mkSkin = weigh(sh, mk.pos, boneIndex);
    var markGeo = new THREE.BufferGeometry();
    markGeo.setAttribute('position', new THREE.BufferAttribute(mk.pos, 3));
    markGeo.setAttribute('aDay', new THREE.BufferAttribute(mk.day, 4));
    markGeo.setAttribute('aNight', new THREE.BufferAttribute(mk.night, 4));
    markGeo.setAttribute('aAdd', new THREE.BufferAttribute(mk.add, 1));
    markGeo.setAttribute('uv', new THREE.BufferAttribute(mk.uv, 2));
    markGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(mkSkin.si, 4));
    markGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(mkSkin.sw, 4));
    var eyeM = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, premultipliedAlpha: true, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { map: { value: glowTex }, uN: { value: 0 }, uA: { value: 1 } },
      vertexShader: [
        '#include <common>', '#include <skinning_pars_vertex>',
        'attribute vec4 aDay; attribute vec4 aNight; attribute float aAdd; uniform float uN;',
        'varying vec4 vC; varying float vAdd; varying vec2 vUv;',
        'void main(){',
        '#include <skinbase_vertex>', '#include <begin_vertex>', '#include <skinning_vertex>',
        '  vC = mix(aDay, aNight, uN); vAdd = aAdd; vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);',
        '}'].join('\n'),
      fragmentShader: [
        'uniform sampler2D map; uniform float uA; varying vec4 vC; varying float vAdd; varying vec2 vUv;',
        'void main(){',
        '  float a = vC.a * texture2D(map, vUv).a * uA;',
        '  gl_FragColor = vec4(linearToOutputTexel(vec4(vC.rgb, 1.0)).rgb * a, a * (1.0 - vAdd));',
        '}'].join('\n')
    });
    eyeM.customProgramCacheKey = function () { return 'fox-marks'; };
    var eyes = new THREE.SkinnedMesh(markGeo, eyeM);
    eyes.renderOrder = 7; eyes.castShadow = false; eyes.receiveShadow = false;
    eyes.boundingSphere = new THREE.Sphere(new V3(0, 0.5, 0.2), 1.25);
    root.add(eyes);
    eyes.bind(skeleton, prepass.bindMatrix);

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

    root.userData.fox = { tails: n, vertices: nb + nt, triangles: mesh.idx.length / 3, body: nb, bones: list.length,
      buildMs: Math.round(((window.performance && performance.now()) || 0) - t0) };

    /* ---------- Motion ---------- */
    var phase = 0, t = 0, mi = 0, emitAcc = 0, alpha = 1, _t = new V3(), run = 0;
    var tailBones = sh.tails.map(function (tl, k) { return [0, 1, 2, 3].map(function (s) { return bones['tail' + k + '_' + s]; }); });
    function fade(a) {
      alpha = Math.max(0, Math.min(1, a));
      mat.uniforms.uA.value = alpha; eyeM.uniforms.uA.value = alpha; poolMat.opacity = 0.5 * alpha; motesMat.opacity = 0.8 * alpha;
      prepass.visible = skin1.visible = eyes.visible = alpha > 0.02;
    }
    function night(k) { eyeM.uniforms.uN.value = k; }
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
    return { root: root, extras: [motes], update: update, fade: fade, night: night, carry: carry };
  }

  M.fox = { create: create, TAILS: TAILS, MAX_TAILS: MAX_TAILS,
    _SIT: SIT,   // for tests: the sitting pose's numbers, to try others
    // for tests (node): the guide pieces, and the tails' tubes as plain arrays, no Three.js
    _build: function (n) { var sh = prepare(shape(n)), bi = {}; boneList(sh).forEach(function (b, i) { bi[b.name] = i; }); return { sh: sh, bones: bi, tails: tailTubes(sh.tails, bi) }; } };
})();
