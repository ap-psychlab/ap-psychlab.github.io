/* Exhibit: the checker shadow (Light and Color bay 1 south, a pedestal). Format: registry.js, EXHIBIT.
   A gray checkerboard with a terracotta drum standing on it, lit from the back right, so the
   drum's soft shadow falls across the middle of the board. Square A (a dark square in the light)
   and square B (a light square in the shadow) are the same colour on the screen, pixel for
   pixel, yet A looks dark and B looks light. The illusion was published by Edward Adelson in 1995.
   - One view, See it: the board from the front, looking down.
   - The first time, it asks which square looks darker (STEP; guide.js). Then, by itself (SHOW, stepShow()), everything but A and B
     fades to one plain gray, the two stay there by themselves, exactly as they were, and the board comes back. Then the
     explanation, and its controls.
   - Controls: Join the squares (two bars of the one gray run from A to B, and their ends can't be
     told from the squares) and Sample colors (the colour sampler, engine/sampler.js: a loupe that
     shows the real colour of the pixel under the pointer; it starts on square A). Leaving puts both away.
   - The model is BOARD below: one unit is a square; x is to the viewer's right, z toward the
     viewer, the board's top at y = 0.
   How it works:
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
     contrast. The sampler starts beside A's letter, in a corner the bars don't cross.
   - Two bars, not one, so the letters stay in view between them.
   - The plain gray is a sheet before the camera, over everything, and A and B are drawn again on it from the same texture, a hair
     smaller (INSET), so that no edge pixel holds any of the squares round them.
   - The pedestal's small model stands tilted toward the nave so it reads from there; it's lit
     by the museum (Lambert), so only the jump in shows the exact colours.
   Colours: the --art-checker-* group in style.css. Where to change what: the question, STEP; what is shown after it and for how long, SHOW. debug() gives scripted checks the squares' aim points and the expected
   colour. */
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
    return { group: g, tones: T, same: same, flat: flat, top: tex };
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

  var SEE = { eye: [-1.6, 10.6, 14.4], look: [0, 0.95, 0.35], fov: 30, hfov: 32 };   // (the drum's top stays clear of the line at the top, and the board of the question)
  var INSET = 0.02;   // squares: how much smaller A and B are on each side when they're alone
  // the question (guide.js), and what it's answered with at the top of the picture
  var STEP = { name: 'Quick question', ask: 'Which square looks darker?', choices: ['Square A', 'Square B', 'Neither'] };
  var SAID = { 'Square A': 'You said A looks darker.', 'Square B': 'You said B looks darker.', 'Neither': 'You said neither looks darker.' };
  // then, by itself: seconds the board stays, fades away, A and B alone before the line that says what they are, and after it; the board coming back, and there again
  var SHOW = { stay: 1.6, fade: 2.2, alone: 0.8, told: 3.4, back: 2.2, rest: 1.4 };
  // beside each letter, in the corner of its square the bars don't cross: where the sampler is put
  function aimAt(q) { var c = BOARD.centre(q); return [c[0] + 0.33, 0.002, c[1] + 0.33]; }

  M.exhibit({
    id: 'checker-shadow',
    title: 'Checker shadow',
    fox: 'There’s a checkerboard with a drum on it. Look closely at its squares.',
    room: 'light-and-color',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['perceptual-constancy', 'top-down-processing'],
    ced: ['2.1.A.3', '2.1.B.3', '2.1.A.1'],
    card: {
      start: { text: 'Look at squares A and B, then answer a quick question.' },
      why: 'Your brain noticed the shadow and corrected for it. B is in the shade but sends your eye as much light as A, so your brain sees it as a lighter square. This is **perceptual constancy**: things seem to stay the same even when the light on them changes.',
      more: 'The squares around them help: B has darker neighbors and A has lighter ones. The shadow’s soft edge also tells your brain that it’s a shadow and not paint. Using what you know about shadows to make sense of a picture is **top-down processing**.\n\nKnowing how it works doesn’t make the illusion go away.',
      then: { title: 'Now you try', text: 'Join the squares with two bars of the same gray, or sample any color.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: SEE.eye, look: SEE.look, fov: SEE.fov, hfov: SEE.hfov }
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

      // everything but A and B gone: a plain sheet before the camera, over everything, then the two squares again
      var sheetMat = new THREE.MeshBasicMaterial({ color: pal.checkerBare, toneMapped: false, fog: false, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
      var bare = new THREE.Group(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), sheetMat), eye = new THREE.Vector3().fromArray(SEE.eye);
      sheet.position.copy(eye).lerp(new THREE.Vector3().fromArray(SEE.look), 0.2); sheet.lookAt(eye); sheet.renderOrder = 20;
      bare.add(sheet);
      var aloneMat = new THREE.MeshBasicMaterial({ map: mdl.top, toneMapped: false, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      [BOARD.A, BOARD.B].forEach(function (q) {
        var c = BOARD.centre(q), geo = new THREE.PlaneGeometry(1 - 2 * INSET, 1 - 2 * INSET), pos = geo.attributes.position, uv = geo.attributes.uv;
        for (var i = 0; i < pos.count; i++) uv.setXY(i, (c[0] + pos.getX(i) + BOARD.HALF) / BOARD.N, 1 - (c[1] - pos.getY(i) + BOARD.HALF) / BOARD.N);
        var m = new THREE.Mesh(geo, aloneMat);
        m.rotation.x = -Math.PI / 2; m.position.set(c[0], 0.002, c[1]); m.renderOrder = 21;
        bare.add(m);
      });
      bare.visible = false;
      sc.add(bare);

      var joined = false, fade = 0, sampling = false, ui = {}, aims = { A: aimAt(BOARD.A), B: aimAt(BOARD.B) };
      var show = null, gone = 0;   // show: seconds into what's being shown by itself; gone: how far the rest of the board has faded
      function sync() {
        if (!ui.join) return;
        ui.join.textContent = joined ? 'Remove bars' : 'Join the squares';
        ui.sample.textContent = sampling ? 'Stop sampling' : 'Sample colors';
      }
      function setGone(k) { gone = k; bare.visible = k > 0; sheetMat.opacity = k * k * (3 - 2 * k); }
      // what the question comes to: the board fades away round A and B, and comes back
      function stepShow(dt) {
        var was = show, told = SHOW.stay + SHOW.fade + SHOW.alone, back = told + SHOW.told, end = back + SHOW.back + SHOW.rest;
        show += dt;
        function at(t) { return was < t && show >= t; }
        function part(from, secs) { return sctx.reduced() ? (show >= from ? 1 : 0) : Math.max(0, Math.min(1, (show - from) / secs)); }
        setGone(part(SHOW.stay, SHOW.fade) - part(back, SHOW.back));
        if (at(told)) sctx.line('On your screen, A and B are exactly the same gray.');
        if (at(end)) { show = null; setGone(0); mode(false); sctx.finish(); }
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function (answers) { sctx.rest(true); sctx.line(SAID[answers[0]] + ' Now watch the board disappear.'); show = 0; },
        say: sctx.announce
      });
      function mode(asking) { ui.guide.hidden = !asking; ui.free.hidden = asking; sctx.guide(asking); if (asking) guide.start(); }
      function setJoined(on) {
        joined = on;
        if (sctx.reduced()) fade = on ? 1 : 0;
        sync();
      }
      function setSampling(on) {
        sampling = on;
        sctx.sampler.show(on);
        if (on) sctx.sampler.aim(aims.A);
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
          if (show != null) stepShow(dt);
        },
        controls: function (el) {
          ui.join = button('', 'btn alt', function () { setJoined(!joined); });
          ui.sample = button('', 'btn alt', function () { setSampling(!sampling); });
          ui.free = document.createElement('div'); ui.free.className = 'view-free few';
          ui.free.appendChild(ui.join); ui.free.appendChild(ui.sample);
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          sync(); mode(!sctx.guided());
        },
        leave: function () { ui = {}; joined = false; fade = 0; bars.visible = false; barMat.opacity = 0; sampling = false; show = null; setGone(0); },
        debug: function () { return { joined: joined, bars: +fade.toFixed(2), sampling: sampling, same: [mdl.same, mdl.same, mdl.same], a: aims.A, b: aims.B, showing: show, gone: +gone.toFixed(3), shade: +T.shade.toFixed(4) }; }
      };
    }
  });
})();
