/* Exhibit: the waterfall (full size, against the east wall of the Motion wing's open hall, north of the projector). Registers with APPSYCH_MUSEUM
   (format: registry.js, EXHIBIT). Water falls from a stone spout under the ceiling into a pool, beside a tall face of still rock. Watch the water for half
   a minute, then look at the rocks: they seem to drift upward. The motion aftereffect: it's in the player's own eyes and brain, so it works on any screen.
   - One view, See it: a dot on the water, in the middle of the picture, or the same dot on the rocks.
   - The first time (run()): once its card is read, STARE seconds are counted down in the line at the top while you look at the dot on the water. In one frame the
     view is then on the rocks, the dot in the middle as before and the water still, so nothing in the picture moves at all while the rocks
     seem to. LOOKING seconds later it asks what they seemed to do (STEP; guide.js), and says what was answered and that nothing moved (TOLD).
     Its controls are away until the question, and the picture is never moved for them (engine/card.js). Then the explanation, and its controls.
   - Controls: Start counts down again, See the rocks ends the wait early, and Again goes back to the water. Show lines lays a still grid over the
     rocks, to check them against; it's off anywhere else. The buttons keep their size.
   - The water (flow(), the shader): every part of it goes straight down at one steady speed (SPEED), long pale tongues of foam on dark water,
     long enough (FOAM) that no place in the picture goes from dark to light more than three times a second. The finer streaks between them are faint. In
     the hall it falls all the time; under reduced motion it stands still until Start.
   - Built of three meshes: the rock (a bent sheet with a painted texture, a few boulders at its foot), the spout and the pool's kerb
     (the kit's dark stone), and the water (the fall, the pool and the white at its foot: one mesh, told apart by the attribute kind). The dot and the lines are only drawn while it's open. The rock stands
     thick enough to cover the wall's sconce behind it.
   - It's heard in the hall, softly (water: registry.js, EXHIBIT).
   Colours: --art-fall-* (style.css). Where to change what: the times, STARE, LOOKING and TOLD; the question, STEP; how fast it falls, SPEED; the foam, FOAM and paintWater();
   the rock's shape, deep(), and its look, paintRock(); where all of it stands, AT; the views, EYE and the two places looked at, LOOK; the line at the top, words(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('motion')) return;
  var F = M.frame(180), WALL = -6;                       // the hall's east wall (v)
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var STARE = 30, LOOKING = 6;                           // seconds: how long to look at the water; then at the rocks, before the question (or before the line at the top goes)
  // the question (guide.js), what it's answered with at the top of the picture, and for how many seconds: that, then that nothing moved
  var STEP = { name: 'Quick question', ask: 'What did the rocks seem to do?', choices: ['Drift up', 'Drift down', 'Stay still'] };
  var SAID = { 'Drift up': 'You said the rocks drifted up.', 'Drift down': 'You said the rocks drifted down.', 'Stay still': 'You said the rocks stayed still.' };
  var TOLD = { said: 1.8, still: 3.2 };
  var SPEED = 0.95;                                      // m/s, everywhere
  var FOAM = { tile: 2.8, cols: 26, rows: 11 };          // metres the painted water covers before it repeats; how many random numbers across it, and down it (fewer: longer tongues)
  var AT = { u0: 23.62, u1: 29.9, top: 8.95, fall: [24.0, 26.4], lip: 7.75, out: 0.95, pool: 0.34 };   // the rock's two ends and height; the fall's two sides, where it leaves the spout and how far out from the wall; the pool's level
  var POOL = { u: 25.35, v: WALL + 0.35, ru: 1.72, rv: 1.62, kerb: 0.26, h: 0.44 };   // the pool: its middle, half its length and how far out it reaches; the kerb's width and height
  var EYE = [26.6, -1.95, 1.55], LOOK = { water: [25.2, -5.0, 2.1], rocks: [28.0, -5.0, 2.1] };   // u, v, height

  // smooth random numbers over the plane, 0 to 1
  function noise(seed) {
    function h(i, j) { var n = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); }
    return function (x, y) {
      var i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
    };
  }
  var N1 = noise(3), N2 = noise(8);
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  // how far the rock stands out from the wall (m)
  function deep(u, y) {
    var ledge = N1(u * 0.7 + 5, y * 0.9), d = 0.5 + 0.34 * ledge + 0.16 * N2(u * 1.9, y * 2.3) + 0.05 * N1(u * 5, y * 6) + 0.3 * Math.pow(1 - clamp(y / 2.4, 0, 1), 2);
    var c = ease((AT.fall[1] + 0.35 - u) / 0.5) * ease((u - AT.fall[0] + 0.3) / 0.35);   // set back behind the water
    d = d * (1 - c) + c * (0.3 + 0.1 * ledge);
    return d;
  }

  M.exhibit({
    id: 'waterfall',
    title: 'Waterfall',
    fox: 'I could watch the waterfall for ages. The rocks look odd afterward, though.',
    room: 'motion',
    kind: 'full',
    indoors: true,   // under the hall's roof: nothing of it shows from outside
    ring: { at: P(EYE[0], EYE[1]), facing: 90 },
    terms: ['sensory-adaptation'],
    ced: ['1.6.A.2'],
    card: {
      start: { text: 'Keep your eyes on the dot for 30 seconds, then answer a quick question.' },
      why: 'While you watched the water, the brain cells that respond to downward motion began to answer less. That’s **sensory adaptation**: you become less sensitive to something that doesn’t change. The cells for upward motion were still fresh, so still rocks can seem to drift up.',
      more: 'It’s called the motion aftereffect, or the waterfall illusion. Robert Addams described it in 1834, after watching the Falls of Foyers in Scotland. When you look at something still, the cells for up and the cells for down usually balance. After the water they don’t, for a few seconds.\n\nIt isn’t the same as apparent movement, where still pictures shown one after another seem to move. Here nothing changes at all.\n\nIf the rocks stayed still for you, your eyes may have followed the water down. Try again, and keep them on the dot.',
      then: { title: 'Now you try', text: 'Go again, then show the lines: do the rocks ever reach one? Or see the rocks after only a few seconds.' }
    },
    water: { at: P((AT.fall[0] + AT.fall[1]) / 2, WALL + 1, 1), on: function () { return pouring; } },
    views: [
      { id: 'see', label: 'See it', eye: P(EYE[0], EYE[1], EYE[2]), look: P(LOOK.water[0], LOOK.water[1], LOOK.water[2]), fov: 40, hfov: 40 }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, mat = k.mat, V3 = THREE.Vector3, rnd = ctx.rng;
      function css(c) { return '#' + c.getHexString(); }
      function canvas(w, h, paint, mirror) {
        var c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
        var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.anisotropy = 4; return t;
      }

      /* ---------- The rock ---------- */
      // stones laid over one another, each with a pale upper edge, a dark lower one and a few scratches: ROCK metres across
      var ROCK = 4.2;
      function paintRock(g, W, H) {
        var S = W / ROCK, a = pal.fallRock, b = pal.fallRockDark, c = pal.fallRockPale;
        g.fillStyle = css(b); g.fillRect(0, 0, W, H);
        for (var i = 0; i < 760; i++) {   // the largest first, so that the smaller lie in the gaps
          var x = rnd() * W, y = rnd() * H, w = (0.62 - 0.44 * Math.sqrt(i / 760) + 0.14 * rnd()) * S, h = w * (0.45 + 0.4 * rnd()), n = 6 + Math.floor(rnd() * 4), pts = [], lean = (rnd() - 0.5) * 0.5;
          for (var j = 0; j < n; j++) { var q = (j + 0.7 * (rnd() - 0.5)) / n * 2 * Math.PI, r = 0.8 + 0.3 * rnd(), px = Math.cos(q) * w / 2 * r, py = Math.sin(q) * h / 2 * r; pts.push([x + px * Math.cos(lean) - py * Math.sin(lean), y + px * Math.sin(lean) + py * Math.cos(lean)]); }
          var tone = a.clone().lerp(rnd() < 0.5 ? b : c, 0.5 * rnd());
          (function () {
            function way(dy) { g.beginPath(); pts.forEach(function (p, m) { g[m ? 'lineTo' : 'moveTo'](p[0], p[1] + dy); }); g.closePath(); }
            g.lineJoin = 'round';
            way(0.028 * S); g.fillStyle = css(b.clone().multiplyScalar(0.6)); g.fill();
            way(0); g.fillStyle = css(tone); g.fill();
            g.save(); way(0); g.clip();
            way(0.022 * S); g.lineWidth = 0.034 * S; g.strokeStyle = css(tone.clone().lerp(c, 0.55)); g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
            var gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, 'rgba(255,240,214,.16)'); gr.addColorStop(1, 'rgba(20,14,8,.3)'); g.fillStyle = gr; g.fillRect(x - w, y - h, 2 * w, 2 * h);
            for (var s = 0; s < 9; s++) { g.fillStyle = rnd() < 0.5 ? 'rgba(30,20,12,.28)' : 'rgba(255,240,215,.22)'; g.fillRect(x + (rnd() - 0.5) * w, y + (rnd() - 0.5) * h, (0.01 + 0.03 * rnd()) * S, 0.009 * S); }
            g.restore();
          })();
        }
      }
      var rockTex = canvas(1024, 1024, paintRock, true); rockTex.colorSpace = THREE.SRGBColorSpace;
      function tinted(g, fn) {   // a colour for each vertex: moss near the water and at the foot
        var p = g.attributes.position, c = new Float32Array(p.count * 3), white = new THREE.Color(1, 1, 1), col = new THREE.Color();
        for (var i = 0; i < p.count; i++) {
          var u = -p.getZ(i), y = p.getY(i), wet = 1 - clamp(Math.min(Math.abs(u - AT.fall[0]), Math.abs(u - AT.fall[1])) / 0.55, 0, 1), foot = 1 - clamp(y / 0.9, 0, 1), m = clamp((0.75 * wet + 0.7 * foot) * (0.35 + 1.1 * N2(u * 3 + 9, y * 2.6)) - 0.12, 0, 0.85);
          col.copy(white).lerp(pal.fallMoss, m); if (u > AT.fall[0] && u < AT.fall[1]) col.multiplyScalar(0.62); c[3 * i] = col.r; c[3 * i + 1] = col.g; c[3 * i + 2] = col.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
      }
      function rockUV(g, n) { var p = g.attributes.position, uv = new Float32Array(p.count * 2); for (var i = 0; i < p.count; i++) { uv[2 * i] = 0.13 * n + 0.22 * (-p.getZ(i) + 0.6 * p.getX(i)) / ROCK; uv[2 * i + 1] = 0.31 * n + 0.22 * (p.getY(i) + 0.3 * p.getX(i)) / ROCK; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }   // a boulder: a small piece of the painted rock, much larger
      var parts = [];
      (function () {   // the face: a sheet from the floor to the ceiling, bent back to the wall at both ends
        var NX = 64, NY = 84, pos = [], idx = [], flat = [], run = 0;
        for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) {
          var a = i / NX, b = j / NY, last = pos.length - 3, u = AT.u0 + (AT.u1 - AT.u0) * a, y = AT.top * b, rag = 0.28 * N1(3, y * 1.3) + 0.16 * N2(1, y * 3.1), e = ease((AT.u1 - rag - u) / 0.42) * ease((u - AT.u0) / 0.2);
          pos.push(WALL + deep(u, y) * e + (e < 0.02 ? -0.02 : 0), y, -Math.min(u, AT.u1 - rag * 0.5));
          run = i ? run + Math.hypot(pos[last + 3] - pos[last], pos[last + 5] - pos[last + 2]) : 0; flat.push((AT.u0 + run) / ROCK, y / ROCK);   // the texture follows the face round its bends
        }
        for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var q = j * (NX + 1) + i; idx.push(q, q + NX + 1, q + 1, q + 1, q + NX + 1, q + NX + 2); }
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(flat, 2)); g.setIndex(idx); g.computeVertexNormals();
        if (g.attributes.normal.getX(Math.floor(pos.length / 6)) < 0) { for (i = 0; i < idx.length; i += 3) { var t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
        parts.push(g.toNonIndexed());
      })();
      [[27.35, 1.05, 0.42, 0.36], [28.15, 1.2, 0.58, 0.44], [29.05, 1.0, 0.46, 0.4], [29.65, 0.8, 0.3, 0.24], [27.75, 1.55, 0.27, 0.22], [23.72, 1.15, 0.24, 0.32]].forEach(function (q, n) {   // boulders: along, out from the wall, radius, height
        var g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = new V3();
        for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); var r = 0.82 + 0.34 * N1(v.x * 1.6 + n * 7, v.y * 1.6 + v.z * 1.3); p.setXYZ(i, WALL + q[1] + v.x * q[2] * r, Math.max(-0.02, q[3] * 0.55 + v.y * q[3] * r), -q[0] + v.z * q[2] * 1.15 * r); }
        g.computeVertexNormals(); g.deleteAttribute('uv'); parts.push(rockUV(g.index ? g.toNonIndexed() : g, n + 1));
        ctx.collide(new M.collision.Cyl(P(q[0], WALL + q[1])[0], P(q[0], WALL + q[1])[2], q[2] * 0.85, 0, q[3]));
      });
      parts = parts.map(function (g) { return tinted(g); });
      var rock = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ map: rockTex, vertexColors: true })); rock.name = 'waterfall-rock'; rock.receiveShadow = true;
      rock.geometry.applyMatrix4(new THREE.Matrix4().makeRotationY(ctx.frame.yaw)); ctx.group.add(rock);
      k.wbox(AT.u0, AT.u1, WALL, WALL + 0.72, 0, AT.top, null);

      /* ---------- The spout and the pool's kerb ---------- */
      var NO = { collide: false, shadow: false }, w0 = AT.fall[0] - 0.22, w1 = AT.fall[1] + 0.22;
      k.wbox(w0, w1, WALL, WALL + AT.out + 0.06, AT.lip - 0.34, AT.lip - 0.12, mat.stoneDark, NO);                     // the lip it pours over
      [w0, w1 - 0.24].forEach(function (u) { k.wbox(u, u + 0.24, WALL, WALL + AT.out + 0.14, AT.lip - 0.42, AT.lip + 0.62, mat.stoneDark, NO); });   // its cheeks
      k.wbox(w0 - 0.14, w1 + 0.14, WALL, WALL + AT.out + 0.22, AT.lip + 0.62, AT.lip + 0.86, mat.stoneDark, NO);       // and the slab over it
      function half(ru, rv, back) { var pts = []; for (var i = 0; i <= 36; i++) { var a = Math.PI * i / 36; pts.push(new THREE.Vector2(POOL.v + Math.pow(Math.sin(a), 0.8) * rv, POOL.u + Math.cos(a) * ru)); } if (back != null) { pts.push(new THREE.Vector2(back, POOL.u - ru), new THREE.Vector2(back, POOL.u + ru)); } return pts; }
      (function () {
        var out = half(POOL.ru + POOL.kerb, POOL.rv + POOL.kerb), inn = half(POOL.ru, POOL.rv).reverse(), sh = new THREE.Shape(out.concat(inn));
        var g = new THREE.ExtrudeGeometry(sh, { depth: POOL.h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.0, 0); k.metreUVs(g); k.add(g, mat.stoneDark, { shadow: false });
        for (var i = 0; i < 7; i++) { var a = Math.PI * (i + 0.5) / 7, v = POOL.v + Math.pow(Math.sin(a), 0.8) * (POOL.rv - 0.1), u = POOL.u + Math.cos(a) * (POOL.ru - 0.1), q = P(u, v); ctx.collide(new M.collision.Cyl(q[0], q[2], 0.42, 0, POOL.h + 0.1)); }
        k.wbox(POOL.u - POOL.ru - POOL.kerb, POOL.u + POOL.ru + POOL.kerb, WALL, POOL.v + 0.75, 0, POOL.h + 0.1, null);
      })();

      /* ---------- The water ---------- */
      // red: the foam, long ragged tongues from smooth random numbers stretched downward; green: finer streaks. Both join up at the tile's edges
      function paintWater(g, W, H) {
        var im = g.createImageData(W, H), d = im.data;
        function sheet(nx, ny, seed) {   // nx by ny random numbers, eased between, going round at the edges
          var v = [], n = nx * ny; for (var i = 0; i < n; i++) v.push(rnd());
          return function (x, y) {
            x = x / W * nx; y = y / H * ny; var i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); i = (i % nx + nx) % nx; j = (j % ny + ny) % ny;
            var p = (i + 1) % nx, q = ((j + 1) % ny) * nx, r = j * nx;
            return (v[r + i] * (1 - a) + v[r + p] * a) * (1 - b) + (v[q + i] * (1 - a) + v[q + p] * a) * b;
          };
        }
        var big = sheet(FOAM.cols, FOAM.rows), mid = sheet(FOAM.cols * 2 + 5, Math.round(FOAM.rows * 1.5)), thin = sheet(FOAM.cols * 6, FOAM.rows), hair = sheet(FOAM.cols * 9, Math.round(FOAM.rows * 0.7)), bend = sheet(5, 7), o = 0;
        for (var y = 0; y < H; y++) for (var x = 0; x < W; x++, o += 4) {
          var bx = x + (bend(x, y) - 0.5) * W * 0.05, f = 0.56 * big(bx, y) + 0.27 * mid(bx, y) + 0.17 * thin(bx, y);
          d[o] = clamp((f - 0.4) / 0.24, 0, 1) * 255; d[o + 1] = clamp((0.55 * hair(bx, y) + 0.45 * thin(bx + 31, y) - 0.3) / 0.45, 0, 1) * 255; d[o + 3] = 255;
        }
        g.putImageData(im, 0, 0);
      }
      var waterTex = canvas(512, 512, paintWater), pos = [], uv = [], kind = [], wide = AT.fall[1] - AT.fall[0];
      function tri(a, b, c, kd) { [a, b, c].forEach(function (q) { pos.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); kind.push(kd); }); }
      (function () {   // the fall: over the lip and down, a little rounded; uv: across (0 to 1) and along (m)
        var line = [], NX = 14, s = 0, j, i;
        for (j = 0; j <= 6; j++) { var a = j / 6 * Math.PI / 2; line.push([WALL + AT.out - 0.32 + 0.36 * Math.sin(a), AT.lip - 0.3 + 0.36 * Math.cos(a)]); }
        for (j = 1; j <= 14; j++) line.push([WALL + AT.out + 0.04 + 0.02 * Math.sin(j), AT.lip - 0.3 - (AT.lip - 0.3 - AT.pool) * j / 14]);
        line.unshift([WALL + 0.3, AT.lip + 0.06]);
        var rows = line.map(function (q, n) { if (n) s += Math.hypot(q[0] - line[n - 1][0], q[1] - line[n - 1][1]); var row = []; for (i = 0; i <= NX; i++) { var x = i / NX, round = 0.16 * (1 - Math.pow(2 * x - 1, 2)); row.push([q[0] + (n > 1 ? round : 0), q[1], -(AT.fall[0] + wide * x), x, s]); } return row; });
        for (j = 0; j < rows.length - 1; j++) for (i = 0; i < NX; i++) { var A = rows[j][i], B = rows[j][i + 1], C = rows[j + 1][i], D = rows[j + 1][i + 1]; tri(A, C, B, 0); tri(B, C, D, 0); }
      })();
      (function () {   // the pool: uv: metres from the fall's foot, along and out
        var edge = half(POOL.ru + 0.02, POOL.rv + 0.02, WALL + 0.1), m = [WALL + AT.out, AT.pool, -(AT.fall[0] + wide / 2)];
        function at(q) { return [q.x, AT.pool, -q.y, q.y - (AT.fall[0] + wide / 2), q.x - (WALL + AT.out)]; }
        edge.forEach(function (q, i) { var n = edge[(i + 1) % edge.length]; tri([m[0], m[1], m[2], 0, 0], at(n), at(q), 1); });
      })();
      (function () {   // the white at its foot: an upright, soft-edged sheet before it, uv from its foot's middle
        var v = WALL + AT.out + 0.32, a = AT.fall[0] - 0.12, b = AT.fall[1] + 0.12, y0 = AT.pool - 0.01, y1 = AT.pool + 0.62, A = [v, y0, -a, -1, 0], B = [v, y0, -b, 1, 0], C = [v - 0.1, y1, -a, -1, 1], D = [v - 0.1, y1, -b, 1, 1]; tri(A, B, C, 2); tri(B, D, C, 2);
      })();
      var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
      geo.applyMatrix4(new THREE.Matrix4().makeRotationY(ctx.frame.yaw)); geo.computeBoundingSphere();
      var uni = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { drop: { value: 0 }, rip: { value: 0 }, tile: { value: FOAM.tile }, wide: { value: wide }, deepC: { value: pal.fallDeep }, midC: { value: pal.fallWater }, foamC: { value: pal.fallFoam }, poolC: { value: pal.fallPool }, map: { value: null } }]); uni.map.value = waterTex;
      var water = new THREE.Mesh(geo, new THREE.ShaderMaterial({ name: 'waterfall-water', uniforms: uni, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
        vertexShader: 'attribute float kind; varying vec2 vUv; varying float vKind;\n#include <fog_pars_vertex>\nvoid main() { vUv = uv; vKind = kind; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform sampler2D map; uniform float drop, rip, tile, wide; uniform vec3 deepC, midC, foamC, poolC; varying vec2 vUv; varying float vKind;\n#include <fog_pars_fragment>\nvoid main() { vec3 c; float a = 1.0;\n' +
          ' if (vKind < 0.5) { vec4 t = texture2D(map, vec2(vUv.x * wide / tile, (drop - vUv.y) / tile)); float side = min(vUv.x, 1.0 - vUv.x) * wide;\n' +
          '  c = mix(deepC, midC, 0.35 + 0.65 * t.g); c = mix(c, foamC, t.r * 0.95); c *= 0.9 + 0.1 * smoothstep(0.0, 0.5, side);\n' +
          '  a = smoothstep(0.0, 0.1, side - 0.1 * (1.0 - t.r)); }\n' +
          ' else if (vKind < 1.5) { float d = length(vec2(max(0.0, abs(vUv.x) - wide * 0.42), max(0.0, vUv.y))); float w = sin((d - rip) * 15.0 + 1.2 * sin(vUv.x * 3.0)); c = mix(poolC, midC, 0.25 + 0.16 * w * exp(-d * 1.1)); c = mix(c, foamC, 0.75 * exp(-d * 3.2)); }\n' +
          ' else { float n = texture2D(map, vec2(vUv.x * wide * 0.5 / tile + 0.3, vUv.y * 0.16)).g; c = foamC; a = 0.8 * pow(max(0.0, 1.0 - vUv.y), 1.6) * smoothstep(0.0, 0.16, 1.0 - abs(vUv.x)) * (0.75 + 0.35 * n); }\n' +
          ' gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' }));
      water.name = 'waterfall-water'; ctx.group.add(water);

      /* ---------- The dot and the lines ---------- */
      function at(q) { return new V3().fromArray(P(q[0], q[1], q[2])); }
      var A = at(LOOK.water), B = at(LOOK.rocks), from = at(EYE);
      function over(g, c, order) { var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })); m.renderOrder = order; m.visible = false; return m; }
      var dot = new THREE.Group(), rim = over(new THREE.CircleGeometry(0.05, 32), pal.fallFoam, 21), mid = over(new THREE.CircleGeometry(0.032, 32), pal.fallDot, 22); dot.name = 'waterfall-dot'; dot.add(rim, mid); dot.position.copy(A); dot.lookAt(from); ctx.group.add(dot);
      var bars = [], u; for (u = 26.75; u < 29.4; u += 0.5) bars.push(new THREE.PlaneGeometry(0.014, 3.5).translate(u - 28, 0, 0)); for (var y = -1.75; y <= 1.76; y += 0.5) bars.push(new THREE.PlaneGeometry(2.514, 0.014).translate(0, y, 0));
      var lines = over(THREE.mergeGeometries(bars, false), pal.fallFoam, 20); lines.name = 'waterfall-lines'; lines.rotation.y = -Math.PI / 2; lines.position.copy(at([28, -5.02, 2.55])); ctx.group.add(lines);

      /* ---------- The wait, the cut to the rocks and the question ---------- */
      var phase = 'ready', left = STARE, since = 0, there = false, pace = 1, grid = false, ui = {};   // phase: ready, stare or rocks; there: the view is on the rocks (camera() moves it, the frame after phase changes, and the water falls until then); since: seconds at the rocks; pace: how fast it falls now, as a share of SPEED
      var asking = false, begun = false, asked = false, told = null, last = '';        // asking: the first time's run is on; begun: its card has been read; told: seconds since the answer; last: the line at the top
      function flow(dt) { uni.drop.value = (uni.drop.value + SPEED * pace * dt) % FOAM.tile; uni.rip.value = (uni.rip.value + 0.35 * pace * dt) % (2 * Math.PI / 15); }
      function pour() { pace = there || (ctx.reduced() && (phase === 'ready' || (asking && !begun))) ? 0 : 1; pouring = pace > 0; }
      function set(p) {
        phase = p; since = 0;
        if (p !== 'rocks') { left = STARE; grid = false; }
        pour(); read();
      }
      function press() { set(phase === 'ready' ? 'stare' : phase === 'stare' ? 'rocks' : 'ready'); }
      function words() {
        if (phase === 'ready') return 'Press Start, then keep your eyes on the dot.';
        if (phase === 'stare') return 'Keep your eyes on the dot: ' + Math.ceil(left - 1e-6);
        return since < LOOKING ? 'Keep looking at the dot.' : '';
      }
      // the line at the top: the seconds aren't said to a screen reader one by one
      function say(t, quiet) { if (t !== last) { last = t; ctx.line(t, quiet); } }
      function read() {
        if (!ui.go) return;
        if (told == null && (!asking || begun)) say(words(), phase === 'stare' && left < STARE);
        ui.go.textContent = phase === 'ready' ? 'Start' : phase === 'stare' ? 'See the rocks' : 'Again';
        ui.grid.disabled = phase !== 'rocks'; ui.grid.textContent = grid ? 'Hide lines' : 'Show lines';
        rim.visible = mid.visible = true; lines.visible = grid;
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function (answers) { told = 0; ctx.rest(true); say(SAID[answers[0]]); },
        say: ctx.announce
      });
      function mode(on) { asking = on; ui.guide.hidden = !on; ui.free.hidden = on; ctx.guide(on); if (on) guide.start(); }
      function ask() {
        asked = true;
        ctx.rest(false); guide.start(); ctx.announce(STEP.ask);
        if (document.activeElement === document.body) ui.guide.querySelector('button').focus({ preventScroll: true });   // (the keyboard was on a button that went away for the wait)
      }
      function run(dt) {
        if (!begun) { begun = true; ctx.rest(true); pour(); read(); }
        if (phase === 'rocks' && !asked && since >= LOOKING) ask();
        if (told == null) return;
        var was = told; told += dt;
        if (was < TOLD.said && told >= TOLD.said) say('On your screen, nothing moved.');
        if (told >= TOLD.said + TOLD.still) { told = null; last = ''; mode(false); read(); ctx.finish(); }
      }
      ctx.animate(function (t, dt) { flow(dt); });   // in the hall and while it's open; not under reduced motion (update() runs it then)

      return {
        update: function (dt) {
          if (asking) run(dt);
          if (ctx.reduced()) flow(dt);
          if (phase === 'stare') { left -= dt; if (left <= 0) { left = 0; set('rocks'); } else read(); }
          else if (phase === 'rocks') { var was = since; since += dt; if (was < LOOKING && since >= LOOKING) read(); }
          pour();
        },
        view: function () { set(asking ? 'stare' : 'ready'); },
        camera: function (id, out) { there = phase === 'rocks'; var q = there ? B : A; out.look.copy(q); dot.position.copy(q); dot.lookAt(from); },   // (moved together, so the dot never leaves the middle)
        controls: function (el) {
          function button(cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.addEventListener('click', fn); return b; }
          ui.go = button('btn', press); ui.grid = button('btn alt', function () { grid = !grid; read(); });
          ui.free = document.createElement('div'); ui.free.className = 'view-free few'; ui.free.appendChild(ui.go); ui.free.appendChild(ui.grid);
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          begun = asked = false; told = null; last = '';
          mode(!ctx.guided());
        },
        key: function (code) { if (code === 'Space' && !asking) { press(); return true; } return false; },
        leave: function () { ui = {}; asking = begun = asked = false; told = null; last = ''; there = false; set('ready'); rim.visible = mid.visible = lines.visible = false; dot.position.copy(A); },
        // for scripted checks: its state; wait(s) sets how many seconds are left
        wait: function (s) { if (phase === 'stare') { left = s; read(); } },
        debug: function () { return { phase: phase, left: left, pace: pace, drop: uni.drop.value, since: since, grid: grid, lines: lines.visible, dot: rim.visible, asking: asking, asked: asked, told: told, at: dot.position.toArray(), stare: STARE, SPEED: SPEED, LOOKING: LOOKING, TOLD: TOLD, tile: FOAM.tile, AT: AT, LOOK: LOOK }; }
      };
    }
  });
  var pouring = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);   // whether it's falling now (its sound follows)
})();
