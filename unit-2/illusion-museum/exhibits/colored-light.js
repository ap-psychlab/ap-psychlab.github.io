/* Exhibit: the colored-light room (full size), behind the wide doorway in the right-hand wall of the Light and Color wing's bay 2
   (rooms/light-and-color.js gives that wall its opening and draws the room on the map: ROOM there must match SPACE here). Registers
   with APPSYCH_MUSEUM (format: registry.js, EXHIBIT). A small room with a table of fruit under strong colored light. The tomatoes
   look red, the bananas yellow and the pears green under every light; under one of them, none of their pixels are.
   - The light works as it does in a room with some mist in the air. Every corner of the room's one mesh holds what the paint or the fruit gives
     back in white light, times how brightly it's lit there; a pixel is that times the light, and on top of it a little of the light itself,
     from the air between (veil). Unlit and not tone mapped, so the pixels are exactly those numbers, in linear light (tint(), a
     patched MeshBasicMaterial).
   - Each light that isn't white is chosen for one fruit (LIGHTS, star): where the fruit is brightest its pixel is gray, and everywhere darker, or
     in the lamp's glint, it leans to the light's color. So no pixel of the tomatoes in blue-green light has more red than green or
     blue, none of the bananas' in blue light has more red or green than blue (yellow is red and green), and none of
     the pears' in purple light has more green than red or blue. check() proves it for the paints as they are, and the build fails if a change breaks it.
   - A change of light eases over (EASE); it never flashes, and is at once under reduced motion.
   - Gray out the rest: a neutral gray (--art-fruit-gray) comes down over everything but the light's own fruit, whose pixels stay
     exactly as they were, and the same fruit in white light appears beside it. Sample colors: the color sampler (engine/sampler.js), which
     starts on the tomatoes; once it holds still, what it shows is said to a screen reader.
   - The first time, it asks what color the fruit appears in each of the three lights (STEPS; guide.js), one right after another. Then, by itself
     (SHOW, stepShow()), each light comes again while the gray comes down round its fruit, and at the end all three lie on the gray, each still
     in its own light. Under the explanation the light is white; then its controls come.
   - Nobody walks in: the table stands right behind the doorway. See it's camera is in the doorway, so that nothing in the
     picture is outside the colored light.
   - In the hall the room is one mesh, with a second for the light that falls out on the wing's floor, and each is drawn only where it can be
     seen (ctx.watch); the three fruits are drawn again by themselves only over the gray.
   Colours: --art-fruit-* (style.css). Where to change what: the fruit's colors and the lights, PAINT, LIGHTS; the questions, STEPS; what is shown after them and for how long, SHOW; where things stand, the calls at the end of
   furnish(); the room's size, SPACE. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RF = M.roomFrame('light-and-color');
  if (!RF) return;
  // the room, in its own terms: x to your right as you look in from the nave, y up, z toward you, from the middle of the doorway's far face
  var SPACE = { u: 26, v: 3.5, hw: 2.7, d: 3.5, h: 3.7, wall: 0.5 };
  var TABLE = { hw: 1.95, z0: -0.45, z1: -1.75, y: 0.86 };   // its top: half as wide, from near to far, how high
  var SPILL = [10, 15];                                      // how far from the doorway (m) the light on the floor begins to fade, and is gone
  var EASE = 0.9, GRAY = 0.6;                                 // seconds: from one light to another; the gray coming down
  function world(x, y, z) { return RF.point(SPACE.u - x, SPACE.v - z, y); }

  /* ---------- Color ---------- */
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  // light: what the lamp gives of red, green and blue; veil: what the air adds; star: the fruit that has none of its own color left in it, and
  // own: which of red, green and blue make that color (each must stay at or under the others)
  var LIGHTS = [
    { id: 'white', name: 'White', light: [1, 1, 1], veil: [0, 0, 0] },
    { id: 'cyan', name: 'Blue-green', light: [0.45, 0.9, 1], veil: [0, 0.2, 0.213], star: 'tomato', own: [0] },
    { id: 'blue', name: 'Blue', light: [0.42, 0.575, 1], veil: [0, 0, 0.262], star: 'banana', own: [0, 1] },
    { id: 'purple', name: 'Purple', light: [0.85, 0.54, 1], veil: [0.055, 0, 0.19], star: 'pear', own: [1] }
  ];
  function check(paints) {
    return LIGHTS.filter(function (l) {
      if (!l.star) return false;
      var others = [0, 1, 2].filter(function (i) { return l.own.indexOf(i) < 0; });
      function at(c, i) { return c * l.light[i] + l.veil[i]; }
      return !l.own.every(function (o) { return others.every(function (i) { return at(paints[l.star][o], o) <= at(paints[l.star][i], i) && at(1, o) <= at(1, i) && l.veil[o] <= l.veil[i]; }); });
    }).map(function (l) { return l.id; });
  }
  var STARS = { tomato: { name: 'Tomato', many: 'tomatoes', look: 'red' }, banana: { name: 'Banana', many: 'bananas', look: 'yellow' }, pear: { name: 'Pear', many: 'pears', look: 'green' } };
  // the questions (guide.js), one for each light that isn't white: what color its own fruit appears. Nothing is given away until all three are answered
  function step(light, name, many, choices) { return { light: light, name: name, ask: 'What color do the ' + many + ' appear?', choices: choices }; }
  var STEPS = [
    step('cyan', 'Blue-green light', 'tomatoes', ['Red', 'Gray', 'Blue-green']),
    step('blue', 'Blue light', 'bananas', ['Yellow', 'Gray', 'Blue']),
    step('purple', 'Purple light', 'pears', ['Green', 'Gray', 'Purple'])
  ];
  // then, by itself, each light again while the gray comes down round its fruit, and at the end all three on the gray
  var SHOW = { light: 1.3, gray: 1.1, rest: 0.7, back: 0.5, all: 3.4, join: 0.6 };   // seconds: a light before the gray, the gray coming down, then still; the room coming back; all three; the other two joining
  function saidOf(a) {
    a = a.map(function (w) { return w.toLowerCase(); });
    return 'You said ' + (a[0] === a[1] && a[1] === a[2] ? a[0] + ' each time' : a[0] + ', ' + a[1] + ' and ' + a[2]) + '. Now watch the room disappear.';
  }
  function lightAt(id) { return LIGHTS.map(function (l) { return l.id; }).indexOf(id); }
  function says(l) { return l.star ? 'The ' + STARS[l.star].many + ' may look ' + STARS[l.star].look + '. On your screen, they’re close to gray.' : 'White light: every color is as it seems.'; }

  /* ---------- Shapes: triangles with a color and a brightness at every corner ---------- */
  var SUN = (function () { var v = [-0.5, 0.95, 0.62], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (c) { return c / l; }); })();   // toward the lamp
  var EYE_AT = [0, 1.62, 0.45];
  function maker() {
    var pos = [], col = [];
    function put(p, c, b) { pos.push(p[0], p[1], p[2]); col.push(c[0] * b, c[1] * b, c[2] * b); }
    // a sheet of points at(i, j) → { p, c, b }, i of n across and j of m along, both sides the same
    function sheet(n, m, at) {
      var rows = [], i, j;
      for (j = 0; j <= m; j++) { rows.push([]); for (i = 0; i <= n; i++) rows[j].push(at(i / n, j / m)); }
      for (j = 0; j < m; j++) for (i = 0; i < n; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (q) { var a = rows[j + q[1]][i + q[0]]; put(a.p, a.c, a.b); });
    }
    function flat(pts, c, b) { [0, 1, 2, 0, 2, 3].forEach(function (i) { put(pts[i], c, typeof b === 'number' ? b : b[i]); }); }
    function box(x0, x1, y0, y1, z0, z1, c, k) {
      k = k || 1;
      flat([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], c, k);
      flat([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c, k * 0.74);
      flat([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], c, k * 0.82);
      flat([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], c, k * 0.52);
      flat([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c, k * 0.4);
    }
    // how bright a rounded thing is at p with normal n: the lamp, the room's own light, a little dark where it meets what it stands on (foot, over reach)
    function lit(p, n, foot, reach) {
      var d = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2], s = 0.42 + 0.58 * Math.max(0, d) + 0.06 * n[1], t = Math.max(0, Math.min(1, (p[1] - foot) / reach));
      return Math.max(0.12, Math.min(1, s * (0.62 + 0.38 * t * (2 - t))));   // (never over 1: check() proves the lights for 1 and less)
    }
    // the lamp's glint: how much of the light comes straight back at the eye
    function glint(p, n, sharp) {
      var e = [EYE_AT[0] - p[0], EYE_AT[1] - p[1], EYE_AT[2] - p[2]], l = Math.hypot(e[0], e[1], e[2]), h = [e[0] / l + SUN[0], e[1] / l + SUN[1], e[2] / l + SUN[2]], hl = Math.hypot(h[0], h[1], h[2]);
      return Math.pow(Math.max(0, (n[0] * h[0] + n[1] * h[1] + n[2] * h[2]) / hl), sharp);
    }
    // a closed surface from at(a, t) → point (a round it, t along it, 0 to 1); its normals are measured. o: paint (or a function of a, t), foot, reach, shine, turn (a THREE.Matrix4-free
    // turn: [round y, tip about x, tip about z]) and where it stands
    function round(n, m, at, o) {
      var place = o.at || [0, 0, 0], tn = o.turn || [0, 0, 0];
      function spot(a, t) {
        var p = at(a, t), x = p[0], y = p[1], z = p[2], c, s, q;
        c = Math.cos(tn[2]); s = Math.sin(tn[2]); q = x * c - y * s; y = x * s + y * c; x = q;
        c = Math.cos(tn[1]); s = Math.sin(tn[1]); q = y * c - z * s; z = y * s + z * c; y = q;
        c = Math.cos(tn[0]); s = Math.sin(tn[0]); q = x * c + z * s; z = -x * s + z * c; x = q;
        return [x + place[0], y + place[1], z + place[2]];
      }
      sheet(n, m, function (a, t) {
        var E = 0.004, tt = Math.max(0.006, Math.min(0.994, t)), p = spot(a * 2 * Math.PI, t), a0 = spot((a - E) * 2 * Math.PI, tt), a1 = spot((a + E) * 2 * Math.PI, tt), t0 = spot(a * 2 * Math.PI, tt - E), t1 = spot(a * 2 * Math.PI, tt + E);
        var u = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]], v = [t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]], N = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(N[0], N[1], N[2]) || 1;
        N = N.map(function (k) { return k / l * (o.flip ? -1 : 1); });
        var c = typeof o.paint === 'function' ? o.paint(a, t) : o.paint, b = lit(p, N, o.foot == null ? place[1] : o.foot, o.reach || 0.1), g = (o.shine || 0) * glint(p, N, o.sharp || 60);
        return { p: p, c: c.map(function (k) { return k * b * (1 - g) + 0.78 * g; }), b: 1 };
      });
    }
    // a turned shape: profile [[radius, height], …] from the bottom up, smoothed between
    function lathe(profile, o, n, m) {
      var k = profile.length - 1;
      function along(t, i) {
        var x = t * k, a = Math.min(k - 1, Math.floor(x)), f = x - a, p0 = profile[Math.max(0, a - 1)][i], p1 = profile[a][i], p2 = profile[a + 1][i], p3 = profile[Math.min(k, a + 2)][i];
        if (o.hard) return p1 + (p2 - p1) * f;
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
      }
      round(n || 28, m || k * 4, function (a, t) { var r = Math.max(0, along(t, 0)); return [Math.cos(a) * r, along(t, 1), Math.sin(a) * r]; }, o);
    }
    return { pos: pos, col: col, sheet: sheet, flat: flat, box: box, round: round, lathe: lathe };
  }
  function ball(g, r, o, n) {   // a ball standing on o.at; o.squash: how tall it is for its width; o.lobes: how deep its ribs are
    var q = o.squash || 1, lobes = o.lobes || 0;
    g.round(n || 28, Math.round((n || 28) * 0.6), function (a, t) {
      var e = (t - 0.5) * Math.PI, c = Math.cos(e), k = r * (1 - lobes * (0.5 + 0.5 * Math.cos(a * 5)) * Math.pow(t, 2)), dip = lobes ? 0.16 * Math.exp(-c * c * 14) * (t > 0.5 ? 1 : 0) : 0;
      return [Math.cos(a) * c * k, r * q * (1 + Math.sin(e)) - dip * r, Math.sin(a) * c * k];
    }, o);
  }

  /* ---------- What stands in the room. P: the paints, linear. Returns { rest, tomato, banana, pear }, each a maker, and where to sample ---------- */
  function furnish(P) {
    var g = maker(), star = { tomato: maker(), banana: maker(), pear: maker() }, S = SPACE, T = TABLE, y0 = T.y, i;
    var spots = [];   // what darkens the cloth: [x, z, reach across, reach along, how much]
    function shadow(x, z, rx, rz, k) { spots.push([x + 0.35 * rx, z - 0.42 * rz, rx * 1.25, rz * 1.25, k]); spots.push([x, z, rx * 0.95, rz * 0.95, 0.5]); }

    /* the fruit, left to right: tomatoes, a bowl of oranges and plums, bananas, pears and grapes */
    [[-1.02, -0.92, 0.135, 0.3], [-0.76, -1.06, 0.125, 1.4], [-0.83, -0.76, 0.12, 2.6]].forEach(function (t) {
      var o = { paint: P.tomato, at: [t[0], y0, t[1]], squash: 0.82, lobes: 0.07, shine: 0.75, sharp: 90, reach: t[2], turn: [t[3], 0, 0] };
      ball(star.tomato, t[2], o, 36); shadow(t[0], t[1], t[2], t[2], 0.5);
      var top = y0 + t[2] * 1.51;   // its green star
      for (var k = 0; k < 5; k++) {
        var a = t[3] + k * 1.2566, c = Math.cos(a), s = Math.sin(a), w = 0.017, L = t[2] * 0.62;
        star.tomato.flat([[t[0], top, t[1]], [t[0] + c * L * 0.45 - s * w, top + 0.02, t[1] + s * L * 0.45 + c * w], [t[0] + c * L, top - 0.012, t[1] + s * L], [t[0] + c * L * 0.45 + s * w, top + 0.02, t[1] + s * L * 0.45 - c * w]], P.leaf, 0.8);
      }
      star.tomato.lathe([[0.009, top - 0.01], [0.007, top + 0.02], [0.009, top + 0.045]], { paint: P.leaf, at: [t[0], 0, t[1]], foot: y0, hard: true }, 6, 2);
    });
    // bananas: a bent tube, five-sided and soft at the corners, thin at both ends
    function banana(x, z, turn, tip, size, lift) {
      var R = 0.27 * size, arc = 2.0, r = 0.045 * size;
      star.banana.round(20, 30, function (a, t) {
        var e = Math.min(1, Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.05 + t * 0.92))), 0.42) * 1.06), w = r * (t < 0.04 || t > 0.97 ? 0.32 : 0.3 + 0.7 * e) * (1 + 0.05 * Math.cos(5 * a)), th = (t - 0.5) * arc, rr = R + Math.cos(a) * w;
        return [Math.sin(th) * rr, Math.sin(a) * w, Math.cos(th) * rr - R];
      }, { paint: function (a, t) { return t < 0.035 || t > 0.975 ? P.stem : P.banana; }, at: [x, y0 + lift, z], turn: [turn, tip, 0], foot: y0, reach: 0.12, shine: 0.22, sharp: 26 });
    }
    banana(0.42, -0.98, 0.1, 0.35, 1.12, 0.07); banana(0.44, -0.86, 0.02, 0.12, 1.16, 0.055); banana(0.47, -0.74, -0.08, -0.12, 1.1, 0.05);
    shadow(0.44, -0.94, 0.34, 0.2, 0.5);
    [[1.0, -0.88, 0.115, 0.05, 0.4], [1.24, -1.04, 0.12, -0.06, 2]].forEach(function (p) {
      var r = p[2];
      star.pear.lathe([[0, 0.02], [r * 0.62, 0], [r * 1.02, r * 0.55], [r, r * 1.05], [r * 0.66, r * 1.7], [r * 0.45, r * 2.15], [r * 0.3, r * 2.42], [0, r * 2.46]], { paint: P.pear, at: [p[0], y0, p[1]], turn: [p[4], 0, p[3]], reach: r, shine: 0.45, sharp: 45 }, 32, 30);
      star.pear.lathe([[0.007, r * 2.4], [0.006, r * 2.75]], { paint: P.stem, at: [p[0], y0, p[1]], turn: [p[4], 0, p[3]], hard: true }, 6, 2);
      shadow(p[0], p[1], r, r, 0.5);
    });
    // a white bowl with oranges and plums
    var bx = -0.24, bz = -1.22;
    g.lathe([[0, 0.02], [0.12, 0], [0.13, 0.025], [0.24, 0.09], [0.3, 0.17], [0.315, 0.2]], { paint: P.china, at: [bx, y0, bz], reach: 0.16, shine: 0.3, sharp: 40 }, 40, 16);
    g.lathe([[0.315, 0.2], [0.3, 0.2], [0.22, 0.1], [0, 0.05]], { paint: P.china, at: [bx, y0, bz], reach: 0.3, flip: false }, 40, 9);
    g.lathe([[0.3105, 0.178], [0.3185, 0.192]], { paint: P.vase, at: [bx, y0, bz], hard: true }, 40, 1);
    shadow(bx, bz, 0.3, 0.24, 0.55);
    [[-0.12, 0.07, 0.115], [0.12, 0.08, 0.11], [0.0, -0.1, 0.115]].forEach(function (o) { ball(g, o[2], { paint: P.orange, at: [bx + o[0], y0 + 0.1, bz + o[1]], foot: y0 + 0.08, reach: 0.18, shine: 0.35, sharp: 30 }, 22); });
    [[0.01, 0.15, 0.07, 0.14], [-0.02, 0.01, 0.075, 0.25]].forEach(function (o) { ball(g, o[2], { paint: P.plum, at: [bx + o[0], y0 + o[3], bz + o[1]], foot: y0 + 0.08, reach: 0.2, squash: 1.08, shine: 0.4, sharp: 40 }, 20); });
    ball(g, 0.075, { paint: P.plum, at: [0.02, y0, -0.7], reach: 0.08, squash: 1.05, shine: 0.45, sharp: 40 }, 22); shadow(0.02, -0.7, 0.075, 0.075, 0.5);
    // grapes, heaped
    var rnd = M.rng(77);
    for (i = 0; i < 24; i++) { var row = i < 12 ? 0 : i < 20 ? 1 : 2, a = rnd() * 6.28, d = Math.sqrt(rnd()) * (0.17 - row * 0.05), gx = 0.56 + Math.cos(a) * d * 1.25, gz = -1.42 + Math.sin(a) * d; ball(g, 0.036, { paint: P.grape, at: [gx, y0 + row * 0.046, gz], foot: y0, reach: 0.1, shine: 0.5, sharp: 30 }, 10); }
    shadow(0.56, -1.42, 0.2, 0.16, 0.5);

    /* the table: a white cloth with two stripes and its front hanging down */
    function clothShade(x, z) { var b = 0.84 - 0.04 * Math.abs(x) / T.hw + 0.03 * z; spots.forEach(function (s) { var q = Math.hypot((x - s[0]) / s[2], (z - s[1]) / s[3]), k = Math.max(0, Math.min(1, (1.25 - q) / 0.75)); b *= 1 - s[4] * k * k * (3 - 2 * k); }); return Math.max(0.2, b); }
    g.sheet(84, 30, function (s, t) { var x = -T.hw + 2 * T.hw * s, z = T.z0 + (T.z1 - T.z0) * t; return { p: [x, y0, z], c: P.china, b: clothShade(x, z) }; });
    [-1, 1].forEach(function (s) { [0.1, 0.17].forEach(function (o) { var x = s * (T.hw - o); g.sheet(1, 30, function (e, t) { var z = T.z0 + (T.z1 - T.z0) * t; return { p: [x + (e - 0.5) * 0.035, y0 + 0.0012, z], c: P.vase, b: clothShade(x, z) }; }); }); });
    g.sheet(78, 2, function (s, t) { var x = -T.hw + 2 * T.hw * s; return { p: [x, y0 - 0.62 * t, T.z0 + (0.012 + Math.sin(s * 44) * 0.018) * t], c: P.china, b: (0.7 + 0.12 * Math.cos(s * 44) * t) * (1 - 0.18 * t) }; });
    [-1, 1].forEach(function (s) { g.flat([[s * T.hw, y0, T.z0], [s * T.hw, y0, T.z1], [s * T.hw, y0 - 0.62, T.z1], [s * T.hw, y0 - 0.62, T.z0]], P.china, s < 0 ? 0.6 : 0.45); });
    [-1, 1].forEach(function (s) { g.box(s * (T.hw - 0.12) - 0.05, s * (T.hw - 0.12) + 0.05, 0, y0 - 0.5, T.z0 - 0.14, T.z0 - 0.04, P.wood, 0.7); });

    /* the room: floor, plaster over a painted dado, a shelf with pots, the lamp */
    var F = -S.d, wallB = function (x, y) { return 0.86 - 0.05 * Math.abs(x) - 0.12 * Math.max(0, y - 2.2) + 0.12 * Math.exp(-((x + 0.3) * (x + 0.3) + (y - 1.7) * (y - 1.7)) / 1.6); };
    g.sheet(1, 1, function (s, t) { return { p: [-S.hw + 2 * S.hw * s, 0, S.wall - (S.d + S.wall) * t], c: P.floor, b: 0.62 - 0.16 * t }; });
    for (i = 0; i < 7; i++) g.flat([[-S.hw, 0.002, 0.3 - i * 0.7], [S.hw, 0.002, 0.3 - i * 0.7], [S.hw, 0.002, 0.27 - i * 0.7], [-S.hw, 0.002, 0.27 - i * 0.7]], P.wood, 0.45);
    g.sheet(14, 8, function (s, t) { var x = -S.hw + 2 * S.hw * s, y = 0.72 + (S.h - 0.72) * t; return { p: [x, y, F], c: P.plaster, b: wallB(x, y) }; });
    g.sheet(1, 1, function (s, t) { return { p: [-S.hw + 2 * S.hw * s, 0.72 * t, F], c: P.dado, b: 0.72 }; });
    g.box(-S.hw, S.hw, 0.7, 0.76, F, F + 0.05, P.wood, 0.95);
    [-1, 1].forEach(function (s) {
      var b = s < 0 ? 0.62 : 0.74;   // (the lamp hangs to the left of the middle)
      g.flat([[s * S.hw, 0.72, 0], [s * S.hw, 0.72, F], [s * S.hw, S.h, F], [s * S.hw, S.h, 0]], P.plaster, [b * 0.8, b, b, b * 0.75]);
      g.flat([[s * S.hw, 0, 0], [s * S.hw, 0, F], [s * S.hw, 0.72, F], [s * S.hw, 0.72, 0]], P.dado, [b * 0.7, b * 0.85, b * 0.85, b * 0.7]);
    });
    g.flat([[-S.hw, S.h, 0], [S.hw, S.h, 0], [S.hw, S.h, F], [-S.hw, S.h, F]], P.plaster, 0.6);
    g.flat([[-S.hw, 0, 0.0], [-1.5, 0, 0], [-1.5, S.h, 0], [-S.hw, S.h, 0]], P.plaster, 0.5); g.flat([[1.5, 0, 0], [S.hw, 0, 0], [S.hw, S.h, 0], [1.5, S.h, 0]], P.plaster, 0.5);
    var sy = 1.08, sz = F + 0.17;
    g.box(-1.75, 1.75, sy - 0.05, sy, F, F + 0.32, P.wood, 1); [-1.3, 1.3].forEach(function (x) { g.box(x - 0.03, x + 0.03, sy - 0.25, sy - 0.05, F, F + 0.2, P.wood, 0.8); });
    g.flat([[-1.7, sy - 0.05, F + 0.004], [1.7, sy - 0.05, F + 0.004], [1.85, sy - 0.3, F + 0.004], [-1.55, sy - 0.3, F + 0.004]], P.plaster, [0.42, 0.42, 0.78, 0.78]);
    function pot(x, profile, paint, shine) { g.lathe(profile, { paint: paint, at: [x, sy, sz], reach: 0.1, shine: shine || 0.35, sharp: 40 }, 18, (profile.length - 1) * 3); }
    pot(-1.42, [[0, 0], [0.09, 0], [0.14, 0.12], [0.12, 0.24], [0.06, 0.31], [0.075, 0.36]], P.vase);
    pot(-1.0, [[0, 0], [0.1, 0], [0.13, 0.17], [0.135, 0.18], [0.135, 0.22]], P.clay, 0.05);
    pot(-0.55, [[0, 0], [0.07, 0], [0.075, 0.2], [0.03, 0.29], [0.028, 0.38]], P.leaf, 0.6);
    pot(0.62, [[0, 0], [0.08, 0], [0.12, 0.1], [0.1, 0.2], [0.115, 0.26]], P.gold);
    pot(1.03, [[0, 0], [0.11, 0], [0.12, 0.05], [0.12, 0.24], [0.1, 0.27]], P.china);
    pot(1.42, [[0, 0], [0.07, 0], [0.13, 0.14], [0.09, 0.27], [0.05, 0.33], [0.06, 0.4]], P.plum);
    [[-0.1, 0.3, P.tomato], [-0.03, 0.27, P.vase], [0.04, 0.31, P.gold], [0.115, 0.25, P.china]].forEach(function (b) { g.box(b[0] - 0.032, b[0] + 0.032, sy, sy + b[1], sz - 0.1, sz + 0.1, b[2], 0.95); });
    g.box(-0.62, -0.58, 2.95, S.h, -1.52, -1.48, P.wood, 0.6);
    g.lathe([[0.03, 0.22], [0.1, 0.2], [0.24, 0.02]], { paint: P.vase, at: [-0.6, 2.75, -1.5], foot: 0, hard: true, shine: 0.2 }, 28, 4);
    g.lathe([[0, -0.03], [0.09, 0.0], [0.13, 0.08], [0.08, 0.16]], { paint: [1.25, 1.25, 1.25], at: [-0.6, 2.72, -1.5], foot: 0 }, 20);
    return { rest: g, star: star, aims: { tomato: [-0.8, y0 + 0.125, -0.655], banana: [0.5, y0 + 0.052, -0.695], pear: [1.0, y0 + 0.1, -0.768] } };
  }

  // See it: from the doorway, over the table; a narrow stage keeps the three fruits (hfov)
  var SEE = { eye: world(0.1, 1.72, 0.42), look: world(0.1, 1.03, -1.0), fov: 47, hfov: 88 };

  M.exhibit({
    id: 'colored-light',
    title: 'Colored-light room',
    fox: 'There’s a table of fruit in a room with odd lighting. What color would you say the tomatoes are?',
    room: 'light-and-color',
    kind: 'full',
    ring: { at: RF.point(SPACE.u, 2.55, 0), facing: 0 },   // in front of the doorway, facing it (world north)
    indoors: true,
    terms: ['perceptual-constancy', 'top-down-processing'],
    ced: ['2.1.B.3', '2.1.A.1'],
    lights: LIGHTS, stars: STARS,   // for scripted checks
    card: {
      start: { text: 'Look at the fruit in each light, then answer a quick question.' },
      why: 'Your brain noticed the colored light and corrected for it, using everything else in the room as a guide. So the fruit can still look red, yellow or green. This is **color constancy**: things seem to keep their color even when the light changes.',
      more: 'It’s one of the **perceptual constancies**: things also seem to keep their size and their shape as you move around them. Knowing what color tomatoes usually are helps a little, which is **top-down processing**, but the room does most of the work.',
      then: { title: 'Now you try', text: 'Change the light, gray out the rest of the room, or sample any color.' }
    },
    views: [{ id: 'see', label: 'See it', eye: SEE.eye, look: SEE.look, fov: SEE.fov, hfov: SEE.hfov }],

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, pal = ctx.pal, S = SPACE;
      var P = {};
      ['tomato', 'banana', 'pear', 'orange', 'plum', 'grape', 'leaf', 'stem', 'china', 'wood', 'floor', 'plaster', 'dado', 'vase', 'clay', 'gold'].forEach(function (n) { var c = pal['fruit' + n[0].toUpperCase() + n.slice(1)]; P[n] = [c.r, c.g, c.b]; });
      var bad = check(P);
      if (bad.length) throw new Error('colored-light room: a fruit keeps some of its color in ' + bad.join(', '));
      var F = furnish(P), turn = new THREE.Matrix4().makeTranslation(world(0, 0, 0)[0], 0, world(0, 0, 0)[2]);   // (its x is the world's east, its z the world's south)
      function geometry(list) {
        var pos = [], col = [];
        list.forEach(function (g) { for (var i = 0; i < g.pos.length; i++) { pos.push(g.pos[i]); col.push(g.col[i]); } });
        var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        geo.applyMatrix4(turn); return geo;
      }
      function flat(o) { o.fog = false; o.toneMapped = false; o.side = THREE.DoubleSide; return new THREE.MeshBasicMaterial(o); }
      // a flat material whose color is multiplied by the light and has the veil added
      var veil = { value: new THREE.Vector3() };
      function tint(m, veil) {
        m.onBeforeCompile = function (sh) { sh.uniforms.veil = veil; sh.fragmentShader = 'uniform vec3 veil;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += veil;\n#include <opaque_fragment>'); };
        m.customProgramCacheKey = function () { return 'colored-light'; };
        return m;
      }
      function both(l) { return l.light.concat(l.veil); }   // the light, then the veil: six numbers that ease together
      var light = both(LIGHTS[1]), from = light, target = 1, ease = 1;   // it stands in blue-green light until someone changes it
      var mat = tint(flat({ vertexColors: true }), veil);
      var room = new THREE.Mesh(geometry([F.rest, F.star.tomato, F.star.banana, F.star.pear]), mat); room.name = 'colored-light-room';
      k.object(room);
      // the light that falls out of the doorway onto the wing's floor
      var sp = [], sc = [], O = world(0, 0.012, 0);
      [[-1.5, 0.5, 0.2], [1.5, 0.5, 0.2], [2.1, 2.5, 0], [-1.5, 0.5, 0.2], [2.1, 2.5, 0], [-2.1, 2.5, 0]].forEach(function (q) { sp.push(O[0] + q[0], O[1], O[2] + q[1]); sc.push(q[2], q[2], q[2]); });
      var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
      var spillMat = flat({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); spillMat.forceSinglePass = true;
      var spill = new THREE.Mesh(sg, spillMat); spill.name = 'colored-light-spill'; k.object(spill);

      /* The gray and what stays on it: a sheet in front of the camera, over everything, then the light's own fruit again, and the same fruit in
         white light to its right. The fruit is drawn against the room's own depths, so just what showed of it shows */
      var grayMat = flat({ color: pal.fruitGray, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
      var gray = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), grayMat), E = world(0, 0, 0);
      gray.position.fromArray(SEE.eye).lerp(new THREE.Vector3().fromArray(SEE.look), 0.2); gray.lookAt(new THREE.Vector3().fromArray(SEE.eye)); gray.renderOrder = 20;
      var whiteMat = flat({ vertexColors: true, transparent: true, opacity: 0, depthTest: true, depthWrite: true }), stars = {}, over = new THREE.Group();
      over.add(gray); over.visible = false; over.name = 'colored-light-gray'; k.object(over);
      // the light's own fruit stays in its own light whatever the room's is: as the gray lifts it fades into the room as it is by then
      function starMat(n) {
        var l = LIGHTS.filter(function (x) { return x.star === n; })[0], m = tint(flat({ vertexColors: true, transparent: true, depthFunc: THREE.LessEqualDepth, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), { value: new THREE.Vector3().fromArray(l.veil) });
        m.color.setRGB(l.light[0], l.light[1], l.light[2]); return m;
      }
      // how far to the right its twin stands, and how far toward you, so that it's clear of everything
      var BESIDE = { tomato: [0.72, 0], banana: [-0.86, 0], pear: [-0.72, 0] };
      Object.keys(STARS).forEach(function (n) {
        var a = new THREE.Mesh(geometry([F.star[n]]), starMat(n)), b = new THREE.Mesh(a.geometry, whiteMat);
        a.renderOrder = 21; b.renderOrder = 23; b.position.set(BESIDE[n][0], 0, BESIDE[n][1]); a.visible = b.visible = false; b.name = 'colored-light-white-' + n; a.name = 'colored-light-star-' + n;
        over.add(a, b); stars[n] = { a: a, b: b, k: 0 };   // k: how far it has come in
      });
      // the twin is drawn over the gray whatever stood there: the depths are cleared before it
      whiteMat.depthTest = true;
      Object.keys(stars).forEach(function (n) { stars[n].b.onBeforeRender = function (r) { r.clearDepth(); }; });

      /* ---------- Collision: you can stand in the doorway, and the table stops you there ---------- */
      k.wbox(S.u - S.hw, S.u + S.hw, 3, S.v + S.d, -0.3, 0, null);
      k.wbox(S.u - S.hw, S.u + S.hw, S.v - 0.12, S.v + S.d, 0, S.h, null);
      /* ---------- State ---------- */
      var nearby = 1, grayed = false, g = 0, last = LIGHTS[1].star, sampling = false, ui = {}, open = false;
      var drawn = 0, show = null, all = false, pace = GRAY, heard = null;   // show: what's being shown by itself, { i, t }; all: the three fruits on the gray together; pace: seconds for the gray; heard: a reading not said yet
      function paint() { mat.color.setRGB(light[0], light[1], light[2]); veil.value.set(light[3], light[4], light[5]); var c = [0, 1, 2].map(function (i) { return light[i] + light[i + 3]; }), low = Math.min(c[0], c[1], c[2]) * 0.8; spillMat.color.setRGB(c[0] - low, c[1] - low, c[2] - low).multiplyScalar(0.8 * nearby); }
      function star() { return LIGHTS[target].star || last; }
      function showGray() {
        over.visible = g > 0; grayMat.opacity = g; whiteMat.opacity = Math.max(0, g * 2 - 1);
        Object.keys(stars).forEach(function (n) {
          var s = stars[n], own = n === star();
          if (!show && !all) s.k = own ? 1 : 0;
          s.a.visible = s.k > 0; s.a.material.opacity = grayed ? s.k : Math.min(s.k, g);
          s.b.visible = own && !show && g > 0.5;
        });
      }
      // another light under the gray, where it can't be seen changing
      function under(i) { if (LIGHTS[i].star) last = LIGHTS[i].star; target = i; ease = 1; light = both(LIGHTS[i]); paint(); }
      function setLight(i) {
        if (i === target) return;
        if (grayed && !LIGHTS[i].star) setGray(false);   // (in white light there's nothing for the gray to show)
        if (LIGHTS[target].star) last = LIGHTS[target].star;
        from = light.slice(); target = i; ease = ctx.reduced() ? 1 : 0;
        if (LIGHTS[i].star) last = LIGHTS[i].star;
        if (ease === 1) { light = both(LIGHTS[i]); paint(); }
        showGray(); read();
        if (ui.free && !ui.free.hidden) ctx.announce(says(LIGHTS[i]));
      }
      function setGray(on) { grayed = on; if (ctx.reduced()) { g = on ? 1 : 0; showGray(); } read(); }
      // what the loupe shows, for a screen reader, once it has held still
      function onRead(rgb) { var s = 'Red ' + rgb[0] + ', green ' + rgb[1] + ', blue ' + rgb[2]; if (!heard || heard.s !== s) heard = { s: s, t: 0 }; }
      function aim(n) { var a = F.aims[n]; return [E[0] + a[0], a[1], E[2] + a[2]]; }
      function setSampling(on) { sampling = on; heard = null; ctx.sampler.show(on, onRead); if (on) ctx.sampler.aim(aim('tomato')); read(); }
      /* The questions, what they come to, then the room to play with */
      var guide = M.guide({
        steps: STEPS.map(function (s) { return { name: s.name, ask: s.ask, choices: s.choices, enter: function () { setLight(lightAt(s.light)); } }; }),
        done: function (answers) { ctx.rest(true); ctx.line(saidOf(answers)); show = { i: 0, t: 0 }; setLight(lightAt(STEPS[0].light)); },
        say: ctx.announce
      });
      function stepShow(dt) {
        var was = show.t, n = STEPS.length; show.t += dt;
        function at(t) { return was < t && show.t >= t; }
        if (show.i < n) {
          if (at(SHOW.light)) { pace = SHOW.gray; stars[star()].k = 1; setGray(true); }
          if (at(SHOW.light + SHOW.gray + SHOW.rest)) {
            show.i++; show.t = 0;
            if (show.i < n) { under(lightAt(STEPS[show.i].light)); pace = SHOW.back; setGray(false); }
            else { all = true; ctx.line('On your screen, all three are close to gray.'); }
          }
        } else if (at(SHOW.all)) {
          show = null; under(lightAt('white')); pace = SHOW.back; grayed = false; mode(false); ctx.finish();
          if (ctx.reduced()) setGray(false);
        }
      }
      function mode(asking) { ui.guide.hidden = !asking; ui.free.hidden = asking; ctx.guide(asking); if (asking) guide.start(); read(); }
      function button(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', fn); return b; }
      function read() {
        if (!ui.gray) return;
        ui.lights.forEach(function (b) { b.el.setAttribute('aria-pressed', b.i === target ? 'true' : 'false'); });
        M.controls.say(ui.opener, 'Light: ' + LIGHTS[target].name.toLowerCase());
        ui.gray.disabled = !LIGHTS[target].star; ui.gray.textContent = grayed ? 'Show the rest' : 'Gray out the rest'; ui.sample.textContent = sampling ? 'Stop sampling' : 'Sample colors';
      }
      paint();
      /* Drawn only where it can be seen: from down the wing's axis or beside the doorway, the wall's own thickness hides the room (a line of sight
         that comes in at one jamb leaves at the other), and the light on the floor fades away with distance */
      ctx.watch(function (dt, at, eye) {
        if (!eye) return;
        var x = Math.abs(eye.x - E[0]), z = eye.z - (E[2] + S.wall), k = Math.max(0, Math.min(1, (SPILL[1] - Math.hypot(eye.x - E[0], eye.z - E[2])) / (SPILL[1] - SPILL[0])));
        room.visible = z < 0.1 || x < 1.5 + 3 * z / S.wall + 2;
        spill.visible = k > 0; if (k !== nearby) { nearby = k; paint(); }
      });

      return {
        update: function (dt) {
          if (ease < 1) {
            ease = Math.min(1, ease + dt / EASE); var e = ease * ease * (3 - 2 * ease), to = both(LIGHTS[target]);
            light = from.map(function (c, i) { return c + (to[i] - c) * e; }); if (ease === 1) light = to.slice(); paint();
          }
          if (show) stepShow(dt);
          if (show && !grayed && g === 0) Object.keys(stars).forEach(function (n) { stars[n].k = 0; });
          var want = grayed ? 1 : 0, joining = all && Object.keys(stars).some(function (n) { return stars[n].k < 1; });
          if (joining) Object.keys(stars).forEach(function (n) { stars[n].k = ctx.reduced() ? 1 : Math.min(1, stars[n].k + dt / SHOW.join); });
          if (g !== want) g = want > g ? Math.min(1, g + dt / pace) : Math.max(0, g - dt / (show || all ? pace : GRAY * 0.6));
          if (g !== want || joining || g !== drawn) { drawn = g; showGray(); }
          if (!want && g === 0 && all) { all = false; pace = GRAY; showGray(); }
          if (heard && heard.t < 0.7 && (heard.t += dt) >= 0.7) ctx.announce(heard.s);
        },
        controls: function (el) {
          ui = { lights: [] };
          function row() { var d = document.createElement('div'); d.className = 'segmented'; LIGHTS.forEach(function (l, i) { var b = button(l.name, '', function () { setLight(i); }); ui.lights.push({ i: i, el: b }); d.appendChild(b); }); return d; }
          var wide = row(); wide.classList.add('when-wide'); wide.setAttribute('role', 'group'); wide.setAttribute('aria-label', 'Light');
          ui.opener = M.controls.opens('Light', row()); ui.opener.classList.add('when-narrow');
          ui.gray = button('', 'btn alt', function () { setGray(!grayed); });
          ui.sample = button('', 'btn alt', function () { setSampling(!sampling); });
          ui.free = document.createElement('div'); ui.free.className = 'fruit-free';
          [wide, ui.opener, ui.gray, ui.sample].forEach(function (n) { ui.free.appendChild(n); });
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          open = true; mode(!ctx.guided());
        },
        key: function (code) { var m = /^(?:Digit|Numpad)([1-4])$/.exec(code); if (!m || !ui.free || ui.free.hidden) return false; setLight(m[1] - 1); return true; },
        leave: function () { ui = {}; open = false; show = null; all = false; pace = GRAY; grayed = false; g = drawn = 0; sampling = false; heard = null; target = 1; ease = 1; last = LIGHTS[1].star; light = both(LIGHTS[1]); paint(); showGray(); },
        // for scripted checks: the light, the gray, and where to read each fruit
        debug: function () { return { light: LIGHTS[target].id, color: light.slice(), lights: LIGHTS.map(function (l) { return { id: l.id, star: l.star || null, own: l.own || [], color: both(l) }; }), easing: ease < 1, grayed: grayed, gray: +g.toFixed(3), star: star(), sampling: sampling, aims: { tomato: aim('tomato'), banana: aim('banana'), pear: aim('pear') }, beside: BESIDE, table: world(0, TABLE.y, TABLE.z0), showing: show ? { i: show.i, t: +show.t.toFixed(2) } : null, all: all, stars: Object.keys(stars).map(function (n) { return [n, stars[n].a.visible ? +stars[n].a.material.opacity.toFixed(3) : 0]; }), asking: !!ui.guide && !ui.guide.hidden, guide: guide.at(), steps: STEPS }; }
      };
    }
  });
})();
