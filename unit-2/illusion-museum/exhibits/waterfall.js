/* Exhibit: the waterfall (full size, against the east wall of the Motion wing's open hall, north of the projector). Registers with APPSYCH_MUSEUM
   (format: registry.js, EXHIBIT). Water falls from a stone spout under the ceiling into a pool, beside a tall face of still rock. Watch the water for half
   a minute, then look at the rocks: they seem to drift upward. The motion aftereffect: it's in the player's own eyes and brain, so it works on any screen.
   - How it runs: Start counts STARE seconds down in the line while you look at a dot on the water; then the view turns to the
     rocks by itself (TURN) with the dot always in the middle of the picture, and the water comes to a stop as it turns, so that
     nothing in the picture moves at all while the rocks seem to. Look at the rocks now ends the wait early; Again goes back to the water.
   - Show lines lays a still grid over the rocks, to check them against.
   - The water (flow(), the shader): every part of it goes straight down at one steady speed (SPEED), long pale tongues of foam on dark water,
     long enough (FOAM) that no place in the picture goes from dark to light more than three times a second. The finer streaks between them are faint. In
     the hall it falls all the time; under reduced motion it stands still until Start.
   - Built of three meshes: the rock (a bent sheet with a painted texture, a few boulders at its foot), the spout and the pool's kerb
     (the kit's dark stone), and the water (the fall, the pool and the white at its foot: one mesh, told apart by the attribute kind). The dot and the lines are only drawn while it's open. The rock stands
     thick enough to cover the wall's sconce behind it.
   - It's heard in the hall, softly (water: registry.js, EXHIBIT).
   Colours: --art-fall-* (style.css). Where to change what: the times, STARE and TURN; how fast it falls, SPEED; the foam, FOAM and paintWater();
   the rock's shape, deep(), and its look, paintRock(); where all of it stands, AT; the views, EYE and the two places looked at, LOOK; the words, words(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('motion')) return;
  var F = M.frame(180), WALL = -6;                       // the hall's east wall (v)
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var STARE = 30, TURN = 0.8, FADES = 9;                 // seconds: how long to look; the turn to the rocks; after how long at the rocks the line says more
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
    placard: {
      saw: 'You watched the water fall for half a minute. Then the rocks beside it seemed to drift slowly upward, without ever getting anywhere. Nothing on the screen was moving, not even the water.',
      why: 'Some cells in your brain answer best to things that move down, others to things that move up. When you look at something still, the two sides balance.\n\nWhile you stared at the water, the cells for “down” answered less and less. That’s sensory adaptation: you become less sensitive to something that doesn’t change, here a steady motion. When you looked at the rocks, the cells for “up” were still fresh. They won for a few seconds, so the rocks seemed to rise.\n\nIt’s called the motion aftereffect, or the waterfall illusion. Robert Addams described it in 1834, after watching the Falls of Foyers in Scotland. It isn’t the same as apparent movement, where still pictures shown one after another seem to move. Here nothing changes at all.',
      tryThis: 'Keep your eyes on the dot the whole time: if they follow the water down, the effect is weaker. Once the rocks seem to rise, press Show lines and pick a stone near one. It seems to move, yet it never gets any closer to the line. Then press Again, but turn to the rocks after only a few seconds. Do they still drift?'
    },
    water: { at: P((AT.fall[0] + AT.fall[1]) / 2, WALL + 1, 1), on: function () { return pouring; } },
    views: [
      { id: 'see', label: 'See it', eye: P(EYE[0], EYE[1], EYE[2]), look: P(LOOK.water[0], LOOK.water[1], LOOK.water[2]), fov: 40, hfov: 40 },
      { id: 'whole', label: 'Step back', eye: P(24.5, 3.6, 2.1), look: P(26.7, -5.6, 4.1), fov: 60, hfov: 46 }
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
      var A = at(LOOK.water), B = at(LOOK.rocks), from = at(EYE), aimed = A.clone();
      function over(g, c, order) { var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })); m.renderOrder = order; m.visible = false; return m; }
      var dot = new THREE.Group(), rim = over(new THREE.CircleGeometry(0.05, 32), pal.fallFoam, 21), mid = over(new THREE.CircleGeometry(0.032, 32), pal.fallDot, 22); dot.name = 'waterfall-dot'; dot.add(rim, mid); dot.position.copy(A); dot.lookAt(from); ctx.group.add(dot);
      var bars = [], u; for (u = 26.75; u < 29.4; u += 0.5) bars.push(new THREE.PlaneGeometry(0.014, 3.5).translate(u - 28, 0, 0)); for (var y = -1.75; y <= 1.76; y += 0.5) bars.push(new THREE.PlaneGeometry(2.514, 0.014).translate(0, y, 0));
      var lines = over(THREE.mergeGeometries(bars, false), pal.fallFoam, 20); lines.name = 'waterfall-lines'; lines.rotation.y = -Math.PI / 2; lines.position.copy(at([28, -5.02, 2.55])); ctx.group.add(lines);

      /* ---------- Falling, and the turn to the rocks ---------- */
      var phase = 'ready', left = STARE, view = '', turnK = 0, pace = 1, since = 0, grid = false, ui = {};   // pace: how fast it falls now, as a share of SPEED
      function flow(dt) { uni.drop.value = (uni.drop.value + SPEED * pace * dt) % FOAM.tile; uni.rip.value = (uni.rip.value + 0.35 * pace * dt) % (2 * Math.PI / 15); }
      function set(p) {
        phase = p; since = 0;
        if (p === 'ready') { left = STARE; turnK = 0; grid = false; }
        if (p === 'rocks' && ctx.reduced()) ctx.cut(function () { turnK = 1; });
        read();
      }
      function press() { set(phase === 'ready' ? 'stare' : phase === 'stare' ? 'rocks' : 'ready'); }
      function words() {
        if (view === 'whole') return 'The fall and the rocks, from across the hall.';
        return phase === 'ready' ? 'Press Start, then keep your eyes on the dot for ' + STARE + ' seconds.' : phase === 'stare' ? 'Keep your eyes on the dot: ' + Math.ceil(left - 1e-6)
          : since < FADES ? 'Keep looking at the dot. Do the rocks seem to drift up?' : 'It fades after a while. Nothing on the screen is moving.';
      }
      function read() {
        if (!ui.read) return;
        var t = words(), b = phase === 'ready' ? 'Start' : phase === 'stare' ? 'Look at the rocks now' : 'Again', see = view !== 'whole';
        if (ui.read.textContent !== t) ui.read.textContent = t;
        if (ui.go.textContent !== b) ui.go.textContent = b;
        ui.go.hidden = !see; ui.grid.hidden = !see || phase !== 'rocks'; ui.grid.textContent = grid ? 'Hide lines' : 'Show lines';
        rim.visible = mid.visible = see; lines.visible = see && grid && turnK === 1;
      }
      ctx.animate(function (t, dt) { flow(dt); });   // in the hall and while it's open; not under reduced motion (update() runs it then)

      return {
        update: function (dt) {
          if (ctx.reduced() && phase === 'stare') { pace = 1; flow(dt); }
          if (phase === 'stare') { left -= dt; if (left <= 0) { left = 0; set('rocks'); } else read(); }
          if (phase === 'rocks') {
            var was = since; since += dt;
            if (turnK < 1 && !ctx.reduced()) { turnK = Math.min(1, turnK + dt / TURN); if (turnK === 1) read(); }
            if (was < FADES && since >= FADES || lines.visible !== (grid && turnK === 1)) read();
          }
          pace = ctx.reduced() ? (phase === 'stare' ? 1 : 0) : phase === 'rocks' ? 1 - ease(turnK) : 1;
          pouring = pace > 0;
          aimed.lerpVectors(A, B, ease(turnK));
        },
        view: function (id) { view = id; set('ready'); },
        camera: function (id, out) { if (id !== 'see') return; out.look.copy(aimed); dot.position.copy(aimed); dot.lookAt(from); },   // (moved together, so the dot never leaves the middle)
        controls: function (el) {
          function button(cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.addEventListener('click', fn); el.appendChild(b); return b; }
          ui.go = button('btn', press); ui.grid = button('btn alt', function () { grid = !grid; read(); });
          ui.read = document.createElement('span'); ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status'); el.appendChild(ui.read);
          read();
        },
        key: function (code) { if (code === 'Space' && view !== 'whole') { press(); return true; } return false; },
        leave: function () { ui = {}; view = ''; set('ready'); rim.visible = mid.visible = lines.visible = false; aimed.copy(A); dot.position.copy(A); pace = ctx.reduced() ? 0 : 1; pouring = pace > 0; },
        // for scripted checks: its state; wait(s) sets how many seconds are left
        wait: function (s) { if (phase === 'stare') { left = s; read(); } },
        debug: function () { return { phase: phase, left: left, view: view, turn: turnK, pace: pace, drop: uni.drop.value, since: since, grid: grid, lines: lines.visible, dot: rim.visible, at: dot.position.toArray(), stare: STARE, SPEED: SPEED, TURN: TURN, FADES: FADES, tile: FOAM.tile, AT: AT, LOOK: LOOK }; }
      };
    }
  });
  var pouring = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);   // whether it's falling now (its sound follows)
})();
