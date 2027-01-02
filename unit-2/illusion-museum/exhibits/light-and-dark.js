/* Exhibit: Light and dark (a puzzle), full size: the portrait in the Gestalt Garden's outer garden, on both faces of the
   standing stone beside the arch. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   The portrait has only the outline of the Traveler. In each of the two black and white woods (rooms/black-and-white-woods.js,
   through the arch) something in color can be found, a sun by day and a full moon by night: the puzzle's two tokens. Each
   fills one half of the figure, in the color she has in that wood: black on your left, white on your right. On her chest each half
   carries half an emblem in the other color, split down the middle: a white crescent on the black, half a black sun on the white. With both in,
   the puzzle is solved and the shard rises beside the portrait. Either order works.
   How it behaves:
   - A half fills from the foot up once she is back in the garden within NEAR metres with the portrait in the picture for LOOK
     seconds, or in See it (watching(), ctx.inPicture); one half at a time. Under reduced motion it fades in where it is.
   - In See it the portrait says its riddle, then the fox, which sits beside it (EXHIBIT company), says a line that goes by
     which tokens she has found (FOX); Read the riddle says both again (ctx.say). Neither speaks, and no half fills, while a card is up or the solved
     picture is left alone (shut()); and it isn't solved in See it until their bubble has been closed.
   - Its card says why once it's solved, the next time she looks at it (engine/card.js). Start again empties the portrait, and it fills again as she watches: what she
     found stays found.
   - The tokens are saved (engine/save.js), so a half that is in stays in.
   How it's drawn: one mesh, one material, lit as the stone round it is, for both faces. What each point of the picture is comes from a mask
   drawn once from the Traveler's own model (traveler.js, statue()), seen from the front: red where the figure is, green where
   its outline is, blue where the whole one is white (its right half and the crescent, but not the sun). The shader puts the ground, the line and the two halves together, with how far each half has filled
   (uFill), so nothing is drawn afresh while one fills. The frame is the same mesh, colored by vertex. LIFT adds a little light
   of its own (it dims at night with the sky light: ctx.time), so that white is white on the stone's shaded face.
   Coordinates: the mesh's own, metres: x to your right as you look at it from the court's side, y up from the ground, z out of the stone's
   face there. The other face is the same, turned half round the stone's middle (EXHIBIT twoSided).
   Where to change what: sizes, W, H, Y0; the emblem's place and size, EMBLEM; where it hangs, PORTRAIT in rooms/gestalt-garden.js; where she and the fox stand and the
   shard rises, RING, COMPANY, SHARD; timings, FILL. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'gestalt-garden', G = M.getRoom(ROOM), PL = G && G.grounds && G.grounds.portrait;
  if (!PL) return;
  var MID0 = M.frame(G.bearing).at(PL.u, PL.v), FACE = PL.facing * Math.PI / 180, HALF = PL.thick / 2;   // the stone's middle; the bearing you look along
  var A = [MID0[0] - Math.sin(FACE) * HALF, MID0[1] + Math.cos(FACE) * HALF];   // the foot of the face toward the court
  // a place by the portrait as world coordinates: r to your right, d out from the stone, y up
  function P(r, d, y) { return [A[0] + Math.cos(FACE) * r - Math.sin(FACE) * d, y || 0, A[1] + Math.sin(FACE) * r + Math.cos(FACE) * d]; }
  var W = 1.18, H = 1.96, Y0 = 0.52, BAR = 0.11;     // the picture's width and height, how high it hangs, its frame's width
  var RING = 2.7, COMPANY = [1.25, 0.75], SHARD = [-1.3, 1.1];
  var MID = Y0 + H / 2;
  var NEAR = 5.5, LOOK = 0.5, FILL = 2.4, FADE = 0.4, REST = 0.6;   // m; seconds: looked at before a half fills, filling, fading in, between the two
  var WAIT = 0.6;                                    // seconds in See it before the portrait speaks
  var RIDDLE = 'Light and Dark,\nNight and Day,\nEnter both and find your way.';
  var FOX = {
    none: 'It seems like a riddle.',
    sun: 'Half of you is as bright as day. Where would the other half be?',
    moon: 'Half of you is as dark as night. Where would the other half be?',
    both: 'There you are, all of you.'
  };

  M.exhibit({
    id: 'light-and-dark',
    title: 'Light and dark',
    fox: 'There’s a portrait on the stone beside the arch. Somebody’s missing from it.',
    room: ROOM,
    kind: 'full',
    puzzle: true,
    ring: { at: P(0, RING), facing: PL.facing },
    twoSided: MID0,
    company: P(COMPANY[0], COMPANY[1]),
    shard: { at: P(SHARD[0], SHARD[1]), from: P(0, 0.2, MID) },
    keep: [[0, 0.4, 1.0], [0, RING, 0.95], [COMPANY[0], COMPANY[1], 0.5]].reduce(function (l, c) { var p = P(c[0], c[1]); return l.concat([[p[0], p[2], c[2]], [2 * MID0[0] - p[0], 2 * MID0[1] - p[2], c[2]]]); }, []),
    tokens: {
      sun: { name: 'the sun you found', found: 'You found a sun. Something in the garden is waiting for it.', placed: 'The right half of the portrait fills with white, with half a black sun on it.' },
      moon: { name: 'the full moon you found', found: 'You found a full moon. Something in the garden is waiting for it.', placed: 'The left half of the portrait fills with black, with a white crescent moon on it.' }
    },
    terms: ['figure-and-ground', 'monocular-depth-cues', 'interposition', 'relative-size'],
    ced: ['2.1.A.4', '2.1.B.2'],
    card: {
      start: { text: 'The portrait is only an outline. Work out its riddle to fill it in.' },
      why: 'You see a shape only where it’s different from what’s behind it. In the open woods you were the same color as the ground, so you vanished. In front of a tree your edges came back. Telling an object from its background is **figure and ground**.',
      more: 'The portrait’s ground is gray, so its black half and its white half both show. The woods had no shading and no shadows, but other **monocular depth cues** still told you which trees were near: they cover the far ones (**interposition**) and look bigger (**relative size**).',
      then: { title: 'Go back in', text: 'Walk past a tree in the woods and watch which parts of you appear.' }
    },
    views: [{ id: 'see', label: 'See it', eye: P(0, RING, 1.45), look: P(0, 0, 1.24), fov: 71, hfov: 42 }],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal;

      /* ---------- The mask: the Traveler from the front, and a line round her ---------- */
      var PX = 520, LINE = 0.011, FOOT = 0.16;   // pixels a metre; half the outline's width; from the picture's lower edge to her feet
      var EMBLEM = { y: 1.03, r: 0.13, moon: 0.52, sun: 0.56 };   // how high its middle is above her feet, its radius (m); as shares of that, the crescent's thickness and the sun's disc
      // what is white once both halves are in, in blue: the right half but for the sun, and on the left the crescent
      function whites(e, w, h, y, r) {
        var x = w / 2;
        var t = r * (1 - EMBLEM.moon), c = (r * r - t * t) / (2 * t), b = Math.atan2(r, c), k, a, o;   // the crescent's inner edge: a circle through its two horns
        e.fillStyle = '#00f'; e.fillRect(x, 0, x, h);
        e.beginPath(); e.arc(x, y, r, -Math.PI / 2, Math.PI / 2, true); e.arc(x + c, y, Math.hypot(c, r), Math.PI - b, Math.PI + b); e.fill();
        e.globalCompositeOperation = 'destination-out';
        e.beginPath(); e.arc(x, y, r * EMBLEM.sun, -Math.PI / 2, Math.PI / 2); e.fill();
        for (k = -3; k < 3; k++) {
          a = (k + 0.5) * Math.PI / 6; o = k % 2 ? 0.96 : 1.12;
          e.beginPath(); e.moveTo(x + Math.cos(a - 0.18) * r * 0.68, y + Math.sin(a - 0.18) * r * 0.68); e.lineTo(x + Math.cos(a) * r * o, y + Math.sin(a) * r * o); e.lineTo(x + Math.cos(a + 0.18) * r * 0.68, y + Math.sin(a + 0.18) * r * 0.68); e.fill();
        }
      }
      function mask() {
        var w = Math.round(W * PX), h = Math.round(H * PX), g = M.traveler.statue(THREE, pal), p = g.attributes.position.array;
        function sheet() { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
        // every triangle, turned the same way round, as one path; the thin stroke closes the hairlines between them
        var fig = sheet(), f = fig.getContext('2d');
        f.fillStyle = f.strokeStyle = '#f00'; f.lineWidth = 0.8; f.lineJoin = 'round'; f.beginPath();
        for (var i = 0; i < p.length; i += 9) {
          var q = [0, 3, 6].map(function (j) { return [w / 2 - p[i + j] * PX, h - (FOOT + p[i + j + 1]) * PX]; });
          if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0) q.reverse();
          f.moveTo(q[0][0], q[0][1]); f.lineTo(q[1][0], q[1][1]); f.lineTo(q[2][0], q[2][1]); f.closePath();
        }
        f.fill(); f.stroke();
        g.dispose();
        // the outline: the figure moved a little every way, in green, less the figure moved as little inward
        var line = sheet(), l = line.getContext('2d'), n = 24, r = LINE * PX;
        function ringOf(c, src, by) { for (var a = 0; a < n; a++) c.drawImage(src, Math.cos(a / n * Math.PI * 2) * by, Math.sin(a / n * Math.PI * 2) * by); }
        ringOf(l, fig, r);
        l.globalCompositeOperation = 'source-in'; l.fillStyle = '#0f0'; l.fillRect(0, 0, w, h);
        var hole = sheet(), o = hole.getContext('2d');   // what is not the figure, grown by r: its complement is the figure shrunk by r
        var not = sheet(), t = not.getContext('2d'); t.fillStyle = '#000'; t.fillRect(0, 0, w, h); t.globalCompositeOperation = 'destination-out'; t.drawImage(fig, 0, 0);
        ringOf(o, not, r); o.drawImage(not, 0, 0);
        l.globalCompositeOperation = 'destination-in'; l.drawImage(hole, 0, 0);
        var out = sheet(), c = out.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'; c.drawImage(fig, 0, 0); c.drawImage(line, 0, 0);
        var em = sheet(); whites(em.getContext('2d'), w, h, h - (FOOT + EMBLEM.y) * PX, EMBLEM.r * PX); c.drawImage(em, 0, 0);
        var tex = new THREE.CanvasTexture(out); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
        return tex;
      }

      /* ---------- One mesh: the picture and its frame ---------- */
      var list = [];
      function piece(g, col, pic) {   // pic: a part of the picture (its color comes from the mask)
        g = g.index ? g.toNonIndexed() : g;
        var n = g.attributes.position.count, c = new Float32Array(n * 3), k = new Float32Array(n);
        for (var i = 0; i < n; i++) { col.toArray(c, i * 3); k[i] = pic ? 1 : 0; }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('pic', new THREE.BufferAttribute(k, 1)); list.push(g);
      }
      function bar(x0, x1, y0, y1, z0, z1, col) { var g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); piece(g, col); }
      var DARK = pal.gardenBasalt, GOLD = pal.robeGold, hw = W / 2, IN = 0.022;
      piece(new THREE.PlaneGeometry(W, H).translate(0, MID, 0.05), new THREE.Color(1, 1, 1), true);
      [-1, 1].forEach(function (s) {
        bar(Math.min(s * hw, s * (hw + BAR)), Math.max(s * hw, s * (hw + BAR)), Y0 - BAR, Y0 + H + BAR, 0, 0.12, DARK);
        bar(Math.min(s * (hw - IN), s * hw), Math.max(s * (hw - IN), s * hw), Y0, Y0 + H, 0, 0.085, GOLD);
      });
      [[Y0 - BAR, Y0, Y0, Y0 + IN], [Y0 + H, Y0 + H + BAR, Y0 + H - IN, Y0 + H]].forEach(function (y) { bar(-hw, hw, y[0], y[1], 0, 0.12, DARK); bar(-hw + IN, hw - IN, y[2], y[3], 0, 0.085, GOLD); });
      bar(-hw - BAR - 0.05, hw + BAR + 0.05, Y0 + H + BAR, Y0 + H + BAR + 0.05, 0, 0.16, DARK);    // a cap and a sill
      bar(-hw - BAR - 0.05, hw + BAR + 0.05, Y0 - BAR - 0.05, Y0 - BAR, 0, 0.16, DARK);

      var U = {
        uMask: { value: mask() }, uFill: { value: new THREE.Vector2(0, 0) }, uSeen: { value: new THREE.Vector2(1, 1) }, uLift: { value: new THREE.Color(1, 1, 1) },
        uGround: { value: pal.portraitGround }, uLine: { value: pal.portraitLine }, uLight: { value: pal.woodsWhite }, uDark: { value: pal.woodsBlack }, uEdge: { value: [pal.woodsMoon, pal.woodsDay] }, uTexel: { value: 1 / Math.round(W * PX) }
      };
      var LIFT = 0.62, mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.name = 'portrait';
      mat.onBeforeCompile = function (sh) {
        Object.keys(U).forEach(function (k) { sh.uniforms[k] = U[k]; });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float pic; varying float vPic; varying vec2 vAt;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n vPic = pic; vAt = uv;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPic; varying vec2 vAt;\n' +
          'uniform sampler2D uMask; uniform vec2 uFill, uSeen; uniform vec3 uLift, uGround, uLine, uLight, uDark, uEdge[2]; uniform float uTexel;')
          .replace('#include <color_fragment>', '#include <color_fragment>\n if (vPic > 0.5) {\n' +
            // which half (a pixel wide where they meet; each is read from the mask no nearer the line than two of its pixels, so neither shows in the other), how far it has filled, and the bright edge of what is filling
            '  vec2 m = texture2D(uMask, vAt).rg; vec2 half1 = vec2(min(vAt.x, 0.5 - 2.0 * uTexel), vAt.y), half2 = vec2(max(vAt.x, 0.5 + 2.0 * uTexel), vAt.y); float px = max(fwidth(vAt.x), 1e-5), right = smoothstep(-px, px, vAt.x - 0.5);\n' +
            '  float to = mix(uFill.y, uFill.x, right) * 1.06, seen = mix(uSeen.y, uSeen.x, right), y = vAt.y - to;\n' +
            '  float full = (1.0 - smoothstep(-0.012, 0.0, y)) * step(0.0001, to) * seen, edge = exp(-abs(y + 0.006) * 70.0) * step(0.0001, to) * step(to, 1.055);\n' +
            '  vec3 c = mix(uGround, uLine, m.g * (1.0 - full));\n' +
            '  c = mix(c, mix(uDark, uLight, mix(texture2D(uMask, half1).b, texture2D(uMask, half2).b, right)), m.r * full);\n' +
            '  c = mix(c, mix(uEdge[0], uEdge[1], right), m.r * edge);\n' +
            '  diffuseColor.rgb = c;\n }')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLift;');
      };
      mat.customProgramCacheKey = function () { return 'portrait'; };
      ctx.time(function (night, tint) { U.uLift.value.copy(tint).multiplyScalar(LIFT); });
      var front = THREE.mergeGeometries(list), mesh = new THREE.Mesh(THREE.mergeGeometries([front, front.clone().rotateY(Math.PI).translate(0, 0, -2 * HALF)]), mat);
      mesh.name = 'portrait'; mesh.position.set(A[0], 0, A[1]); mesh.rotation.y = -FACE;
      ctx.kit.object(mesh);

      /* ---------- Filling it in ---------- */
      var IDS = ['sun', 'moon'], fill = U.uFill.value, seen = U.uSeen.value, going = null, looked = 0, rest = 0, open = false, spoke = false, inView = 0, back = false;
      function here(r, d, y) { var p = P(r, d, y); return back ? [2 * MID0[0] - p[0], p[1], 2 * MID0[1] - p[2]] : p; }   // as P(), on the side she's on
      function set(v, i, k) { if (i) v.y = k; else v.x = k; }
      IDS.forEach(function (id, i) { if (ctx.token(id) === 2) set(fill, i, 1); });
      function watching(at) { return Math.hypot(at.x - A[0], at.z - A[1]) < NEAR && ctx.inPicture(here(0, 0.05, MID), 0.12); }
      function shut() { return open && (!document.getElementById('viewCard').hidden || /\b(holds|rests)\b/.test(document.getElementById('stage').className)); }   // a card is up, or the picture is left alone
      function whole() {   // both halves are in: solved, once nobody is speaking over it
        if (fill.x === 1 && fill.y === 1 && !ctx.isSolved() && !(open && !document.getElementById('bubble').hidden)) ctx.solve();
      }
      ctx.watch(function (dt, at) {
        if (shut()) return;
        if (going) {
          going.t += dt;
          var k = Math.min(1, going.t / (going.still ? FADE : FILL));
          if (going.still) set(seen, going.i, k); else set(fill, going.i, k);
          if (k < 1) return;
          set(fill, going.i, 1); set(seen, going.i, 1); going = null; rest = REST;
          whole();
          return;
        }
        if (rest > 0) { rest -= dt; return; }
        if (fill.x === 1 && fill.y === 1) { whole(); return; }
        var i = ctx.token('sun') && !fill.x ? 0 : ctx.token('moon') && !fill.y ? 1 : -1;
        if (i < 0) { looked = 0; return; }
        if (ctx.isSolved()) looked = LOOK;   // (solved some other way: both at once)
        else looked = watching(at) ? looked + dt : 0;
        if (looked < LOOK) return;
        ctx.placeToken(IDS[i]);
        going = { i: i, t: 0, still: ctx.reduced() };
        if (going.still) { set(seen, i, 0); set(fill, i, 1); }
      });

      function speak() {
        var sun = ctx.token('sun') > 0, moon = ctx.token('moon') > 0;
        spoke = true;
        return ctx.say([{ who: 'The portrait', text: RIDDLE, at: here(-1.68, 0.3, 1.35) }, { who: 'The fox', fox: true, text: FOX[sun && moon ? 'both' : sun ? 'sun' : moon ? 'moon' : 'none'] }]);
      }
      return {
        side: function (b) { back = b; },
        view: function () { if (!open) { open = true; spoke = false; inView = 0; } },
        update: function (dt) { inView = shut() ? 0 : inView + dt; if (!spoke && inView > WAIT) speak(); },
        controls: function (el) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'btn alt'; b.textContent = 'Read the riddle';
          b.addEventListener('click', speak);
          var free = document.createElement('div'); free.className = 'view-free few four'; free.appendChild(b); el.appendChild(free);
        },
        leave: function () { open = false; },
        again: function () { fill.set(0, 0); seen.set(1, 1); going = null; looked = rest = 0; },
        debug: function () { return { fill: [fill.x, fill.y], seen: [seen.x, seen.y], going: going ? IDS[going.i] : null, back: back, centre: here(0, 0.05, MID), width: W, height: H, y0: Y0, bar: BAR, corners: [here(-hw - BAR, 0.1, Y0 - BAR), here(hw + BAR, 0.1, Y0 + H + BAR)], halves: [here(0.09, 0.05, Y0 + 0.75), here(-0.09, 0.05, Y0 + 0.75)], emblem: [here(0.03, 0.05, Y0 + FOOT + EMBLEM.y), here(-0.1, 0.05, Y0 + FOOT + EMBLEM.y)], ground: here(-0.5, 0.05, Y0 + 1.7), ring: here(0, RING), facing: (PL.facing + (back ? 180 : 0)) % 360 }; }
      };
    }
  });
})();
