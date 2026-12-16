/* Exhibit: the checker shadow (Light and Color bay 1 south, a pedestal). Format: registry.js, EXHIBIT.
   A gray checkerboard with a terracotta drum standing on it, lit from the back right, so the
   drum's soft shadow falls across the middle of the board. Square A (a dark square in the light)
   and square B (a light square in the shadow) are the same colour on the screen, pixel for
   pixel, yet A looks dark and B looks light. Our own picture of the illusion Edward Adelson
   published in 1995 (the idea is free to use; his image isn't copied).
   - See it: the board from the front, looking down. Walk around: the same from any side (it
     isn't a trick of the angle).
   - Controls: Join the squares (two bars of the one gray run from A to B, and their ends can't be
     told from the squares) and Sample colors (the colour sampler, engine/sampler.js: a loupe that
     shows the real colour of the pixel under the pointer), with Square A and Square B to put it
     on each square and a line that keeps both readings. Leaving puts both away.
   - The model is BOARD below: one unit is a square; x is to the viewer's right, z toward the
     viewer, the board's top at y = 0.
   Why it's made this way (keep these unless a test shows otherwise):
   - Nothing here is lit by Three.js. The claim is about the pixels, so every colour is worked
     out in BOARD (albedo × light, in linear light, as a real board would be) and drawn unlit
     with toneMapped: false; the museum's tone mapping would change A and B alike but not
     the bars. The board's top is one canvas texture (squares, shadow and letters).
   - A and B are exactly --art-checker-same on screen because the shadow's strength is derived
     from it: shade = same / light (linear), so a light square in full shadow comes out as the
     same number as a dark square in full light. A lies wholly outside the shadow's soft edge
     and B wholly inside its core (BOARD.check() proves it, and the build fails loudly if a
     change to the numbers breaks it), so each is one flat colour.
   - The shadow runs along the board's diagonal, through B's middle: the dark squares on all
     four sides of B are then mostly in shadow (darker than B), and A, two columns left and one
     row back, has light squares in the light on all four sides. Local contrast and the soft
     edge (which reads as a shadow, not paint) are what the illusion needs.
   - The drum is wide (1.3 squares in radius): a narrower one can't hold a whole square in the
     core of its shadow. The soft edge widens away from the drum, as a real shadow's does.
   - The letters are the same dark ink on both squares, darker again in the shadow like
     everything else; a light letter on one and a dark one on the other would add its own
     contrast. The sampler's buttons aim beside the letter, in a corner the bars don't cross.
   - Two bars, not one, so the letters stay in view between them.
   - The pedestal's small model stands tilted toward the nave so it reads from there; it's lit
     by the museum (Lambert), so only the jump in shows the exact colours.
   Colours: the --art-checker-* group in style.css. debug() gives the test script the squares'
   aim points and the expected colour (tools/tests/illusion-museum.py). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  /* ---------- The board: where everything is and what colour every point is (no Three.js) ---------- */
  var BOARD = (function () {
    var N = 7, HALF = N / 2;                      // squares a side; the board runs from −HALF to HALF
    var FRAME = 0.3, THICK = 0.4;                 // the border round the squares; the slab's thickness
    var DRUM = { x: 1.9, z: -1.9, r: 1.3, h: 2.2 };
    var ELEV = 40 * D2R;                          // the light's height above the board
    var DIR = [-Math.SQRT1_2, Math.SQRT1_2];      // the way the shadow runs on the board (x, z): to the front left
    var LEN = DRUM.h / Math.tan(ELEV);            // how far the drum's top is thrown
    var SOFT = [0.06, 0.075];                     // the soft edge's half width: at the drum's foot, and added per unit along the shadow
    var A = { i: 1, j: 2 }, B = { i: 3, j: 3 };   // column, row (row 0 is the far edge)
    var TO_LIGHT = [-DIR[0] * Math.cos(ELEV), Math.sin(ELEV), -DIR[1] * Math.cos(ELEV)];

    function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    function srgb(l) { l = Math.max(0, Math.min(1, l)); return Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
    function light(i, j) { return (i + j) % 2 === 0; }
    function centre(q) { return [q.i + 0.5 - HALF, q.j + 0.5 - HALF]; }
    // how lit a point of the board's top is: 0 in the shadow's core, 1 in the light, smooth between
    function litAt(x, z) {
      var px = x - DRUM.x, pz = z - DRUM.z, t = Math.max(0, Math.min(LEN, px * DIR[0] + pz * DIR[1]));
      var d = Math.hypot(px - DIR[0] * t, pz - DIR[1] * t) - DRUM.r, p = SOFT[0] + SOFT[1] * t;
      var k = Math.max(0, Math.min(1, (d + p) / (2 * p)));
      return k * k * (3 - 2 * k);
    }
    // the colours' arithmetic, from the palette's two grays (0–255): same is what A and B both come to
    function tones(lightV, sameV) {
      var aL = lin(lightV), aD = lin(sameV), shade = aD / aL;
      return {
        aL: aL, aD: aD, shade: shade,
        value: function (albedo, lit) {   // albedo (linear) under the light there → 0–255
          if (lit >= 1) return srgb(albedo);
          return srgb(albedo * (shade + (1 - shade) * lit));
        },
        // a face's brightness from its normal (the board's top is 1, anything turned away is shade)
        face: function (nx, ny, nz) {
          var d = Math.max(0, nx * TO_LIGHT[0] + ny * TO_LIGHT[1] + nz * TO_LIGHT[2]);
          return shade + (1 - shade) * d / TO_LIGHT[1];
        }
      };
    }
    // A must be wholly in the light and B wholly in the shadow's core, their neighbours on the other side of the contrast
    function check() {
      var bad = [];
      function range(q) {
        var c = centre(q), lo = 1, hi = 0;
        for (var a = 0; a <= 20; a++) for (var b = 0; b <= 20; b++) { var v = litAt(c[0] - 0.5 + a / 20, c[1] - 0.5 + b / 20); lo = Math.min(lo, v); hi = Math.max(hi, v); }
        return [lo, hi];
      }
      var ra = range(A), rb = range(B);
      if (light(A.i, A.j)) bad.push('A must be a dark square');
      if (!light(B.i, B.j)) bad.push('B must be a light square');
      if (ra[0] < 1) bad.push('A reaches into the shadow');
      if (rb[1] > 0) bad.push('B reaches out of the shadow’s core');
      return bad;
    }

    /* Paint the board's top into a canvas, ppu pixels to a square: squares × light, with the
       letters in ink. Row 0 of the canvas is the far edge (−z). Returns the canvas. */
    function paint(canvas, ppu, T, ink) {
      var W = N * ppu;
      canvas.width = canvas.height = W;
      var g = canvas.getContext('2d', { willReadFrequently: true });
      // the letters, as a mask
      g.clearRect(0, 0, W, W);
      g.fillStyle = '#000';
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '700 ' + Math.round(0.5 * ppu) + 'px Lato, Arial, sans-serif';
      [[A, 'A'], [B, 'B']].forEach(function (l) {
        var m = g.measureText(l[1]), up = m.actualBoundingBoxAscent || 0.36 * ppu, down = m.actualBoundingBoxDescent || 0;
        g.fillText(l[1], (l[0].i + 0.5) * ppu, (l[0].j + 0.5) * ppu + (up - down) / 2);
      });
      var mask = g.getImageData(0, 0, W, W).data;
      var img = g.createImageData(W, W), d = img.data, inkL = lin(ink);
      for (var y = 0; y < W; y++) {
        var z = (y + 0.5) / ppu - HALF, j = Math.min(N - 1, Math.floor(y / ppu));
        for (var x = 0; x < W; x++) {
          var o = (y * W + x) * 4, i = Math.min(N - 1, Math.floor(x / ppu));
          var alb = light(i, j) ? T.aL : T.aD, m = mask[o + 3] / 255;
          if (m > 0) alb += (inkL - alb) * m;
          var v = T.value(alb, litAt((x + 0.5) / ppu - HALF, z));
          d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      return canvas;
    }
    return { N: N, HALF: HALF, FRAME: FRAME, THICK: THICK, DRUM: DRUM, ELEV: ELEV, DIR: DIR, LEN: LEN, A: A, B: B,
      lin: lin, srgb: srgb, light: light, centre: centre, litAt: litAt, tones: tones, check: check, paint: paint };
  })();

  function v255(c) { return Math.round(c * 255); }
  // a palette colour (a THREE.Color, linear) times a brightness, as a new colour
  function shaded(c, k) { return c.clone().multiplyScalar(k); }

  /* The board, its frame and the drum as a group, in BOARD's units. o.exact: unlit, every colour
     set here (the jump-in); otherwise Lambert, for the small model in the museum's light. */
  function model(THREE, pal, o) {
    var g = new THREE.Group(), exact = !!o.exact;
    var same = v255(pal.checkerSame.clone().convertLinearToSRGB().r), lightV = v255(pal.checkerLight.clone().convertLinearToSRGB().r);
    var T = BOARD.tones(lightV, same);
    function flat(color) {
      return exact ? new THREE.MeshBasicMaterial({ color: color, toneMapped: false, fog: false }) : new THREE.MeshLambertMaterial({ color: color });
    }
    // the top: one texture
    var tex = new THREE.CanvasTexture(BOARD.paint(document.createElement('canvas'), o.ppu, T, v255(pal.checkerInk.clone().convertLinearToSRGB().r)));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    var topMat = exact ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }) : new THREE.MeshLambertMaterial({ map: tex });
    var top = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.N, BOARD.N), topMat);
    top.rotation.x = -Math.PI / 2; top.position.y = 0.002;
    g.add(top);
    // the slab and its frame: a box whose faces are each one shade
    var w = BOARD.N + 2 * BOARD.FRAME, slab = new THREE.BoxGeometry(w, BOARD.THICK, w);
    var normals = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    var slabMesh = new THREE.Mesh(slab, exact ? normals.map(function (n) { return flat(shaded(pal.checkerFrame, T.face(n[0], n[1], n[2]))); }) : flat(pal.checkerFrame));
    slabMesh.position.y = -BOARD.THICK / 2;
    g.add(slabMesh);
    // the drum: its side shaded round, its top in the full light
    var D = BOARD.DRUM, drum = new THREE.CylinderGeometry(D.r, D.r, D.h, 72, 1);
    var drumMat;
    if (exact) {
      var pos = drum.attributes.position, nor = drum.attributes.normal, col = new Float32Array(pos.count * 3);
      for (var i = 0; i < pos.count; i++) {
        var k = Math.min(1.15, T.face(nor.getX(i), nor.getY(i), nor.getZ(i)));
        col[i * 3] = Math.min(1, pal.checkerDrum.r * k); col[i * 3 + 1] = Math.min(1, pal.checkerDrum.g * k); col[i * 3 + 2] = Math.min(1, pal.checkerDrum.b * k);
      }
      drum.setAttribute('color', new THREE.BufferAttribute(col, 3));
      drumMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
    } else drumMat = flat(pal.checkerDrum);
    var drumMesh = new THREE.Mesh(drum, drumMat);
    drumMesh.position.set(D.x, D.h / 2, D.z);
    g.add(drumMesh);
    return { group: g, tones: T, same: same, flat: flat };
  }

  // a convex outline round a set of [x, z] points (the slab's shadow on the table)
  function hull(pts) {
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], hi = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], pts[i]) <= 0) hi.pop(); hi.push(pts[i]); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }

  var VIEW_Y = 0.4;   // what the cameras look at: a little above the board's middle
  // beside each letter, in the corner of its square the bars don't cross: where Square A and Square B aim
  function aimAt(q) { var c = BOARD.centre(q); return [c[0] + 0.33, 0.002, c[1] + 0.33]; }

  M.exhibit({
    id: 'checker-shadow',
    title: 'Checker shadow',
    room: 'light-and-color',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['perceptual-constancy', 'top-down-processing'],
    ced: ['2.1.A.3', '2.1.B.3', '2.1.A.1'],
    hint: {
      keys: 'Color sampler: point at any spot (in See it, the arrow keys move it too).',
      touch: 'Color sampler: touch any spot.'
    },
    placard: {
      saw: 'A checkerboard with a drum standing on it, casting a soft shadow. Square A looks dark and square B looks light.\n\nOn your screen, A and B are exactly the same gray.',
      why: 'Your eyes only get the light that bounces off a surface, but what you want to know is what the surface is like. A square in shadow sends less light to your eye than the same square in the open, so your brain allows for the shadow: B is in the shade and still sends as much light as A, so B must be a lighter square. That is perceptual constancy. A surface keeps looking the same shade when the light on it changes, which is nearly always the right answer.\n\nContext supplies the clues (top-down processing). B is surrounded by darker squares and A by lighter ones, and the shadow’s soft edge tells your brain it’s a shadow and not paint. You don’t see the light itself. You see your brain’s best guess about the board.',
      tryThis: 'Press Join the squares. Two bars of that one gray run from A to B, and you can’t tell where the bars end and the squares begin.\n\nThen press Sample colors and try Square A and Square B, or point anywhere on the picture. The loupe shows the real color of the pixel under it: its red, green and blue, each from 0 to 255.\n\nKnowing all this doesn’t make the illusion go away. Remove the bars and A looks dark again, every time.'
    },
    views: [
      { id: 'see', label: 'See it', eye: [-1.6, 10.6, 14.4], look: [0, VIEW_Y, 0.35], fov: 27, hfov: 31 },
      { id: 'around', label: 'Walk around', eye: [8.5, 7.5, 9.5], look: [0, VIEW_Y, 0], fov: 38, hfov: 40, orbit: { pitch: [12, 85] } }
    ],

    // the small model: the board about 0.6 m across, propped up toward the nave
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.078, TILT = 38 * D2R;
      var mdl = model(THREE, ctx.pal, { ppu: 48 });
      var w = (BOARD.HALF + BOARD.FRAME) * S;
      mdl.group.scale.setScalar(S);
      mdl.group.rotation.x = TILT;
      // its near edge rests on the pedestal; a block behind props it up
      mdl.group.position.set(0, Math.sin(TILT) * w + BOARD.THICK * S * Math.cos(TILT), 0.04);
      ctx.kit.place(mdl.group);
      var hgt = Math.sin(TILT) * w * 2;
      ctx.kit.box(0, hgt * 0.36, 0.04 - Math.cos(TILT) * w * 0.55, w * 1.5, hgt * 0.72, 0.05, ctx.kit.mat.stoneDark, { collide: false });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      var bad = BOARD.check();
      if (bad.length) throw new Error('checker shadow: ' + bad.join('; '));
      var mdl = model(THREE, pal, { exact: true, ppu: sctx.quality === 'low' ? 96 : 160 }), T = mdl.tones;
      sc.add(mdl.group);
      // the table the board stands on, and the slab's own shadow on it
      var table = new THREE.Mesh(new THREE.CircleGeometry(11, 64), mdl.flat(pal.checkerTable));
      table.rotation.x = -Math.PI / 2; table.position.y = -BOARD.THICK;
      sc.add(table);
      var hw = BOARD.HALF + BOARD.FRAME, off = BOARD.THICK / Math.tan(BOARD.ELEV), pts = [];
      [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].forEach(function (c) { pts.push(c, [c[0] + BOARD.DIR[0] * off, c[1] + BOARD.DIR[1] * off]); });
      var shape = new THREE.Shape(hull(pts).map(function (p) { return new THREE.Vector2(p[0], -p[1]); }));   // drawn in (x, −z): laid flat by the turn below
      var cast = new THREE.Mesh(new THREE.ShapeGeometry(shape), mdl.flat(shaded(pal.checkerTable, T.shade)));
      cast.rotation.x = -Math.PI / 2; cast.position.y = -BOARD.THICK + 0.004;
      sc.add(cast);

      // the bars: two strips of the one gray from A to B, either side of the letters
      var a = BOARD.centre(BOARD.A), b = BOARD.centre(BOARD.B), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      var barMat = new THREE.MeshBasicMaterial({ color: pal.checkerSame, toneMapped: false, fog: false, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      var bars = new THREE.Group();
      [-1, 1].forEach(function (s) {
        var geo = new THREE.PlaneGeometry(len + 0.5, 0.2);
        geo.rotateX(-Math.PI / 2);
        var m = new THREE.Mesh(geo, barMat);
        m.rotation.y = -Math.atan2(dz, dx);
        m.position.set((a[0] + b[0]) / 2 - dz / len * 0.32 * s, 0.008, (a[1] + b[1]) / 2 + dx / len * 0.32 * s);
        bars.add(m);
      });
      bars.visible = false;
      sc.add(bars);

      var joined = false, fade = 0, sampling = false, ui = {}, read = { A: null, B: null }, aims = { A: aimAt(BOARD.A), B: aimAt(BOARD.B) };
      function rgbText(c) { return 'R ' + c[0] + ', G ' + c[1] + ', B ' + c[2]; }
      function sync() {
        if (ui.join) ui.join.textContent = joined ? 'Remove bars' : 'Join the squares';
        if (ui.sample) ui.sample.textContent = sampling ? 'Stop sampling' : 'Sample colors';
        if (ui.a) { ui.a.hidden = ui.b.hidden = !sampling; ui.read.hidden = !sampling; }
        if (ui.read) {
          var t = [];
          if (read.A) t.push('Square A: ' + rgbText(read.A));
          if (read.B) t.push('Square B: ' + rgbText(read.B));
          if (read.A && read.B) t.push(read.A.join() === read.B.join() ? 'the same color' : 'not the same');
          var s = t.join(' · ');
          if (ui.read.textContent !== s) ui.read.textContent = s;
        }
      }
      function setJoined(on) {
        joined = on;
        if (sctx.reduced()) fade = on ? 1 : 0;
        sync();
      }
      // the sampler's reading: kept for a square while the loupe sits where its button put it
      function onRead(rgb, where) {
        if (!where) return;
        ['A', 'B'].forEach(function (k) { if (Math.abs(where[0] - aims[k][0]) < 1e-6 && Math.abs(where[2] - aims[k][2]) < 1e-6) read[k] = rgb; });
        sync();
      }
      function setSampling(on) {
        sampling = on;
        if (!on) read.A = read.B = null;
        sctx.sampler.show(on, onRead);
        sync();
      }
      function button(label, cls, fn) {
        var el = document.createElement('button');
        el.type = 'button'; el.className = cls; el.textContent = label;
        el.addEventListener('click', fn);
        return el;
      }

      return {
        update: function (dt) {
          var to = joined ? 1 : 0;
          if (fade !== to) fade = to > fade ? Math.min(1, fade + dt / 0.5) : Math.max(0, fade - dt / 0.3);
          bars.visible = fade > 0;
          barMat.opacity = fade;
        },
        controls: function (el) {
          ui.join = button('', 'btn alt', function () { setJoined(!joined); });
          ui.sample = button('', 'btn alt', function () { setSampling(!sampling); });
          ui.a = button('Square A', 'btn ghost', function () { sctx.sampler.aim(aims.A); });
          ui.b = button('Square B', 'btn ghost', function () { sctx.sampler.aim(aims.B); });
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
          [ui.join, ui.sample, ui.a, ui.b, ui.read].forEach(function (n) { el.appendChild(n); });
          sync();
        },
        leave: function () { ui = {}; joined = false; fade = 0; bars.visible = false; barMat.opacity = 0; sampling = false; read.A = read.B = null; },
        debug: function () { return { joined: joined, bars: +fade.toFixed(2), sampling: sampling, same: [mdl.same, mdl.same, mdl.same], a: aims.A, b: aims.B, read: read, shade: +T.shade.toFixed(4) }; }
      };
    }
  });
})();
