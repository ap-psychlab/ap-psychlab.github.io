/* Exhibit: the hollow dragon (Depth's dome, at the back, full size, with a jump). Format: registry.js, EXHIBIT.
   A folded paper dragon sits still while you sway from side to side: its body turns past you as any
   solid thing does, but its head is hollow, printed inside a dent, and seems to follow you.
   - Two of it, one exhibit: the big one in the dome (2.6 m tall, BIG), which you can walk up to and all the way
     round, its head following you across the dome; and a small one on a table (TABLE_TOP), in a space of its own
     you jump into from the circle beside the big one's (the jump field). perform() builds and runs either, so
     their views, controls and keys are the same.
   - See it: your own place, swaying gently to either side (SWAY): the big one from the front of the dome,
     13.4 m away at eye level, behind its circle; the small one through a far lens (45 units away). Close up
     the illusion is weaker, and so it is the bigger the dragon. The dragon never moves: the view's camera does
     (the camera hook), so the floor, the table and the body all show that it's you. From above has you on an arc
     (the Traveler in stone, labelled, with your line of sight) while the head stays put; Walk around turns
     freely, and past about 45° the head suddenly shows as hollow; Side by side is See it and From above. The big
     one's From above and Walk around leave the dome out (its hanging lamp and wall would be in the way) and keep
     its floor.
   - Controls: Pause / Sway, and Head: Hollow / Solid, which folds the nose out through the frill (at
     once under reduced motion): the same picture from straight ahead, but it no longer follows. That's
     the comparison that shows the hollow is the cause. Drag, or the arrow keys, to move by hand (35°
     either side, 0 to 30° up); Space starts and stops the sway. Under reduced motion it sways only when
     asked. Leaving puts everything back: the hall's dragon is hollow.
   How it works:
   - The head (DRAGON below) is a front view: every point is (x, y) in a flat drawing, and out(x, y) says
     how far a solid head would stand out there: two cheeks at 45° either side of the nose's edge and a
     brow sloping back from its tip. The hollow head has the same depths with the sign changed (fold()),
     so from straight in front the two are one picture, and from d° to one side a hollow head makes the
     picture a solid one would make turned 2d° toward you, through a lens with no perspective.
   - 45° cheeks: the inside of the hollow is all in sight up to 45° to one side; a deeper nose would
     hide part of itself inside the sway and give the hollow away.
   - The frill, horns and ears are flat, in the plane the depths are measured from: they're the same
     for both heads, and they hide the hollow's outside from the front.
   - Everything is unlit, its light painted (LIGHT: from above and your left). The head's is a solid
     head's light, a bright brow and one dark cheek, which is what a real one is printed with; real light in
     a hollow would show it as one. The body, the bare paper and the table have the light they'd really get.
   - The paper is printed on one side: the outside of the head, the frill's back and the wings' backs are
     bare, so from above or behind a pale point at the back of the head shows where the nose really is.
   - The body is plainly solid and the mat has a grid, so there's something that can't be mistaken for
     turning with you.
   - The dragon is an original drawing.
   Colours: --art-dragon-* (style.css); the figure is the Ames room's stone, the arc the rings' gold. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  /* ---------- The paper dragon ----------
     Units: the head is 2 wide and the dragon about 3.8 tall; y = 0 is the table, +z toward the
     viewer. Each function below says what it makes. */
  var DRAGON = (function () {
    var HEAD = { y: 2.2, z: 1.2, tilt: 10 * D2R, bridge: 1.15 };   // the nose's height, how far forward the frill stands, how far the head looks up, the brow's slope
    var BR = 1 / HEAD.bridge;                                      // the height at which the brow meets the frill
    var LIGHT = (function () { var v = [-0.45, 0.8, 0.5], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (c) { return c / l; }); })();
    var ATLAS = 2048, HB = { x: 0, y: 0, w: 1200, h: 1200, x0: -1.9, y0: -1.15, s: 1200 / 3.8 };   // the head's painting: px, and units to px
    var CB = { x: 1210, y: 0, w: 640, h: 800, x0: -1, y0: -0.05, s: 320 };                         // the chest's
    var WHITE = [1980, 1980];
    function shade(t) { return Math.pow(t, 2.2); }

    /* how far a point of the head's front view stands out from the frill (0) toward the viewer, for a solid head; the
       hollow one is the same with the sign changed */
    function out(x, y) { return Math.max(0, Math.min(1 - Math.abs(x), y > 0 ? 1 - HEAD.bridge * y : 1)); }

    // the head's outline and the frill's (front view, right half; the left is its mirror)
    var CHEEK = [[0, 0], [0, -0.74], [0.4, -0.68], [0.78, -0.42], [1, -0.05], [1, BR]];
    var FRILL = [   // flat pieces in the frill's plane, round the head
      [[1, -0.05], [1.3, -0.2], [1.22, 0.1], [1.62, 0.12], [1.42, 0.42], [1.78, 0.66], [1.4, 0.8], [1.5, 1.12], [1, BR]],
      [[0, BR], [1, BR], [1.18, 1.0], [1.2, 1.28], [1.05, 1.6], [0.95, 1.3], [0.72, 1.06], [0.42, 1.04], [0.24, 1.2], [0, 1.46]]
    ];

    // the printed sheet, as a size × size canvas: the head at the left, the chest at the right, the rest white (plain colours)
    function paint(pal, size) {
      var cv = document.createElement('canvas'); cv.width = cv.height = size;
      var g = cv.getContext('2d'), hex = function (c) { return '#' + c.getHexString(); };
      g.scale(size / ATLAS, size / ATLAS);
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, ATLAS, ATLAS);
      var skin = hex(pal.dragonSkin), gold = hex(pal.dragonGold), paper = hex(pal.dragonPaper), ink = hex(pal.dragonInk), wing = hex(pal.dragonWing);
      function path(b, pts, m) {
        g.beginPath();
        pts.forEach(function (p, i) { var x = b.x + (p[0] * (m || 1) - b.x0) * b.s, y = b.y + b.h - (p[1] - b.y0) * b.s; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      }
      function both(fn) { [-1, 1].forEach(fn); }
      g.lineJoin = g.lineCap = 'round';
      /* the head: everything as seen from straight in front */
      g.save(); g.beginPath(); g.rect(HB.x, HB.y, HB.w, HB.h); g.clip();
      g.fillStyle = gold; g.fillRect(HB.x, HB.y, HB.w, HB.h);
      var u = HB.s;
      both(function (m) {   // the frill: gold spines on the wings' colour
        path(HB, [[0.9, -0.3], [1.9, -0.3], [1.9, 1.3], [0.9, 1.3]], m); g.fillStyle = wing; g.fill();
        g.strokeStyle = gold; g.lineWidth = 0.05 * u;
        [[1.3, -0.2], [1.62, 0.12], [1.78, 0.66], [1.5, 1.12]].forEach(function (t) { path(HB, [[0.7, 0.35], t], m); g.stroke(); });
        path(HB, [[0.9, BR], [1.18, 1.0], [1.24, 1.3], [1.05, 1.65], [0.9, 1.3], [0.7, 1.0]], m); g.fillStyle = gold; g.fill();   // the horns
        g.strokeStyle = ink; g.globalAlpha = 0.35; g.lineWidth = 0.02 * u;
        [[0.84, 1.1, 1.17, 1.05], [0.95, 1.26, 1.2, 1.2], [1.0, 1.42, 1.16, 1.38]].forEach(function (h) { path(HB, [[h[0], h[1]], [h[2], h[3]]], m); g.stroke(); });
        g.globalAlpha = 1;
      });
      path(HB, [[-0.74, BR], [0.74, BR], [0.74, 1.05], [0.42, 1.04], [0.24, 1.2], [0, 1.5], [-0.24, 1.2], [-0.42, 1.04], [-0.74, 1.05]]); g.fillStyle = skin; g.fill();
      // the three faces, each in the light a solid head would be in: from above and your left
      function tone(n) { var d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / Math.hypot(n[0], n[1], n[2]); return 0.5 + 0.56 * d; }
      function tint(css, t) { var c = pal.dragonSkin.clone().set(css); c.multiplyScalar(shade(t)); return hex(c); }
      both(function (m) {
        var t = tone([m, 0, 1]), W = 1.04;
        function px(x) { return HB.x + (x * m - HB.x0) * u; }
        function py(y) { return HB.y + HB.h - (y - HB.y0) * u; }
        g.save();
        path(HB, [[0, 0], [0, -0.8], [0.42, -0.74], [0.82, -0.46], [W, -0.06], [W, W * BR]], m); g.clip();
        g.fillStyle = tint(skin, t); g.fillRect(HB.x, HB.y, HB.w, HB.h);
        // scales toward the back of the cheek
        g.strokeStyle = tint(skin, t * 0.8); g.lineWidth = 0.018 * u;
        for (var r = 0; r < 7; r++) for (var c = 0; c < 3; c++) {
          g.beginPath(); g.arc(px(1.0 - c * 0.13), py(-0.34 + r * 0.13 + (c % 2) * 0.065 - c * 0.02), 0.075 * u, m > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, m > 0 ? Math.PI * 1.5 : Math.PI * 0.5); g.stroke();
        }
        // the jaw, the mouth and its teeth
        g.fillStyle = tint(gold, t);
        g.beginPath(); g.moveTo(px(-0.02), py(-0.42)); g.quadraticCurveTo(px(0.36), py(-0.4), px(0.72), py(-0.2)); g.lineTo(px(0.8), py(-0.6)); g.lineTo(px(0), py(-0.9)); g.closePath(); g.fill();
        g.fillStyle = tint(paper, t);
        for (var i = 0; i < 6; i++) {
          var a = 0.015 + i * 0.1, b = a + 0.1, ya = -0.42 + 0.31 * a * a, yb = -0.42 + 0.31 * b * b;
          g.beginPath(); g.moveTo(px(a), py(ya)); g.lineTo(px(b), py(yb)); g.lineTo(px((a + b) / 2), py((ya + yb) / 2 - (i === 1 ? 0.19 : 0.1))); g.closePath(); g.fill();
        }
        g.strokeStyle = tint(ink, t); g.lineWidth = 0.032 * u;
        g.beginPath(); g.moveTo(px(-0.02), py(-0.42)); g.quadraticCurveTo(px(0.36), py(-0.41), px(0.74), py(-0.18)); g.stroke();
        // the eye: an almond, its pupil toward the nose, a heavy lid
        g.save(); g.translate(px(0.52), py(0.13)); g.scale(m * u, -u); g.rotate(0.42);
        g.beginPath(); g.moveTo(-0.25, -0.02); g.quadraticCurveTo(-0.02, 0.22, 0.27, 0.03); g.quadraticCurveTo(0.02, -0.2, -0.25, -0.02); g.closePath();
        g.fillStyle = tint(paper, Math.min(1, t * 1.12)); g.fill(); g.save(); g.clip();
        g.fillStyle = tint(gold, t); g.beginPath(); g.arc(-0.035, 0.01, 0.125, 0, 7); g.fill();
        g.fillStyle = tint(ink, t); g.beginPath(); g.ellipse(-0.045, 0.01, 0.045, 0.115, -0.42, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-0.085, 0.065, 0.024, 0, 7); g.fill();
        g.restore();
        g.strokeStyle = tint(ink, t); g.lineWidth = 0.03; g.stroke();
        g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.28, 0.0); g.quadraticCurveTo(-0.02, 0.25, 0.31, 0.05); g.stroke();
        g.restore();
        g.restore();
      });
      // the brow and the bridge of the nose
      g.save(); path(HB, [[0, 0], [1.02, 1.02 * BR], [-1.02, 1.02 * BR]]); g.clip();
      var tb = tone([0, HEAD.bridge, 1]);
      g.fillStyle = tint(skin, tb); g.fillRect(HB.x, HB.y, HB.w, HB.h);
      var X = function (x) { return HB.x + (x - HB.x0) * u; }, Y = function (y) { return HB.y + HB.h - (y - HB.y0) * u; };
      g.fillStyle = tint(gold, tb);
      for (var k = 0; k < 4; k++) { var yk = 0.36 + k * 0.145, w = 0.045 + k * 0.022; g.beginPath(); g.moveTo(X(0), Y(yk - 0.065)); g.lineTo(X(w), Y(yk)); g.lineTo(X(0), Y(yk + 0.07)); g.lineTo(X(-w), Y(yk)); g.closePath(); g.fill(); }
      both(function (m) {
        g.fillStyle = tint(ink, tb); g.beginPath(); g.ellipse(X(m * 0.085), Y(0.17), 0.042 * u, 0.026 * u, m * 0.5, 0, 7); g.fill();
        g.strokeStyle = tint(skin, tb * 0.8); g.lineWidth = 0.02 * u;
        [0.3, 0.46, 0.62].forEach(function (d) { g.beginPath(); g.moveTo(X(m * d * 0.95), Y(d + 0.12)); g.quadraticCurveTo(X(m * d * 0.62), Y(d + 0.2), X(m * d * 0.3), Y(d + 0.14)); g.stroke(); });
      });
      g.restore();
      // the folds: a lighter line where a solid head's edges would catch the light
      g.strokeStyle = tint(paper, 1); g.globalAlpha = 0.45; g.lineWidth = 0.014 * u;
      both(function (m) { path(HB, [[0, 0], [1, BR]], m); g.stroke(); }); path(HB, [[0, 0], [0, -0.74]]); g.stroke();
      g.globalAlpha = 1;
      g.restore();

      /* the chest: belly plates, from straight in front */
      g.save(); g.beginPath(); g.rect(CB.x, CB.y, CB.w, CB.h); g.clip();
      g.fillStyle = skin; g.fillRect(CB.x, CB.y, CB.w, CB.h);
      path(CB, [[-0.5, -0.1], [-0.42, 1], [-0.2, 2.5], [0.2, 2.5], [0.42, 1], [0.5, -0.1]]); g.fillStyle = gold; g.fill(); g.clip();
      g.strokeStyle = ink; g.globalAlpha = 0.4; g.lineWidth = 7;
      for (var q = 0; q < 12; q++) { path(CB, [[-0.6, 0.1 + q * 0.2], [0, 0.02 + q * 0.2], [0.6, 0.1 + q * 0.2]]); g.stroke(); }
      g.restore();
      return cv;
    }

    /* a list of triangles: tri(a, b, c, colour, uv function or null, tone) facing the side they're counter-clockwise from */
    function sheet(THREE) {
      var pos = [], uv = [], col = [];
      function vert(p, c, t, map) {
        pos.push(p[0], p[1], p[2]); col.push(c.r * t, c.g * t, c.b * t);
        var q = map ? map(p) : [WHITE[0] / ATLAS, 1 - WHITE[1] / ATLAS]; uv.push(q[0], q[1]);
      }
      function normal(a, b, c) {
        var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        var n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(n[0], n[1], n[2]) || 1;
        return [n[0] / l, n[1] / l, n[2] / l];
      }
      function lit(n, low) { return shade(low + (1 - low) * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) + 0.08 * n[1]); }
      return {
        pos: pos,
        // o: color, map, back (a second colour: the sheet's other side), tone (a fixed one instead of the light's)
        tri: function (a, b, c, o) {
          var t = o.tone == null ? lit(normal(a, b, c), 0.56) : o.tone;
          [a, b, c].forEach(function (p) { vert(p, o.color, t, o.map); });
          if (o.back) { t = lit(o.fold ? o.fold(a, c, b) : normal(a, c, b), 0.76); [a, c, b].forEach(function (p) { vert(p, o.back, t, null); }); }
        },
        geometry: function () {
          var g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
          return g;
        }
      };
    }
    function fan(s, pts, o) { for (var i = 1; i < pts.length - 1; i++) s.tri(pts[0], pts[i], pts[i + 1], o); }
    function uvIn(b) { return function (p) { return [(b.x + (p[0] - b.x0) * b.s) / ATLAS, 1 - (b.y + b.h - (p[1] - b.y0) * b.s) / ATLAS]; }; }

    // the way a face of the hollow head's outside points (the flat pieces' straight back)
    function behind(a, b, c) {
      var x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3;
      if (out(x, y) < 1e-3) return [0, 0, -1];
      var n = y > Math.abs(x) * BR ? [0, HEAD.bridge, -1] : [x < 0 ? -1 : 1, 0, -1], l = Math.hypot(n[0], n[1], n[2]);
      return n.map(function (v) { return v / l; });
    }
    // the head, flat in its own frame (z = 0): fold() below gives it its depth
    function headSheet(THREE, pal) {
      var s = sheet(THREE), white = new THREE.Color(1, 1, 1), o = { color: white, map: uvIn(HB), back: pal.dragonPaper, tone: 1, fold: behind };
      function flat(pts, m) { var p = pts.map(function (q) { return [q[0] * m, q[1], 0]; }); return m > 0 ? p : p.reverse(); }
      fan(s, [[0, 0, 0], [1, BR, 0], [-1, BR, 0]], o);   // the brow
      [1, -1].forEach(function (m) {
        var c = flat(CHEEK, m); fan(s, c, o);
        FRILL.forEach(function (f) { var sh = new THREE.Shape(f.map(function (q) { return new THREE.Vector2(q[0] * m, q[1]); })), g = new THREE.ShapeGeometry(sh), P = g.attributes.position, I = g.index;
          for (var i = 0; i < I.count; i += 3) s.tri([P.getX(I.getX(i)), P.getY(I.getX(i)), 0], [P.getX(I.getX(i + 1)), P.getY(I.getX(i + 1)), 0], [P.getX(I.getX(i + 2)), P.getY(I.getX(i + 2)), 0], o); });
      });
      return s;
    }
    /* fold(geo, k): the head's depth: k = -1 hollow (the nose behind the frill), 1 solid (in front), 0 flat. The
       picture from straight in front is the same for every k. */
    function fold(geo, k) {
      var P = geo.attributes.position;
      for (var i = 0; i < P.count; i++) P.setZ(i, k * out(P.getX(i), P.getY(i)));
      P.needsUpdate = true; geo.computeBoundingSphere();
    }

    // the body: a folded tube sitting up, legs, wings, a spine and a tail; its outside is the skin
    function bodySheet(THREE, pal) {
      var s = sheet(THREE), white = new THREE.Color(1, 1, 1), skin = pal.dragonSkin, gold = pal.dragonGold;
      var L = [[0, 0.98, 0.8, 0, -0.95], [0.95, 0.74, 0.62, -0.05, -0.7], [1.6, 0.4, 0.2, -0.25, -0.62], [2.5, 0.28, 0.17, -0.2, -0.42]];   // y, half width, front, side, back
      function quad(a, b, c, d, o) { s.tri(a, b, c, o); s.tri(a, c, d, o); }
      for (var i = 0; i < 3; i++) {
        var a = L[i], b = L[i + 1], front = { color: white, map: uvIn(CB) }, back = { color: skin };
        quad([0, a[0], a[2]], [a[1], a[0], a[3]], [b[1], b[0], b[3]], [0, b[0], b[2]], front);
        quad([-a[1], a[0], a[3]], [0, a[0], a[2]], [0, b[0], b[2]], [-b[1], b[0], b[3]], front);
        quad([a[1], a[0], a[3]], [0, a[0], a[4]], [0, b[0], b[4]], [b[1], b[0], b[3]], back);
        quad([0, a[0], a[4]], [-a[1], a[0], a[3]], [-b[1], b[0], b[3]], [0, b[0], b[4]], back);
        for (var q = 0; q < 2; q++) {   // the spine's plates
          var y0 = a[0] + (b[0] - a[0]) * (q + 0.15) / 2, y1 = a[0] + (b[0] - a[0]) * (q + 0.95) / 2, zb = function (y) { return a[4] + (b[4] - a[4]) * (y - a[0]) / (b[0] - a[0]); };
          s.tri([0, y0, zb(y0)], [0, (y0 + y1) / 2 + 0.1, zb(y1) - 0.3], [0, y1, zb(y1)], { color: gold, back: gold });
        }
      }
      var top = L[3]; quad([0, top[0], top[2]], [top[1], top[0], top[3]], [0, top[0], top[4]], [-top[1], top[0], top[3]], { color: skin });
      [1, -1].forEach(function (m) {
        function T(p) { return [p[0] * m, p[1], p[2]]; }
        function face(pts, o) { var p = pts.map(T); fan(s, m > 0 ? p : p.reverse(), o); }
        // a leg: its side view (z, y), front to back over the top, folded out of a strip from x0 to x1
        function leg(side, x0, x1, o) {
          face(side.map(function (p) { return [x1, p[1], p[0]]; }), o);
          face(side.map(function (p) { return [x0, p[1], p[0]]; }).reverse(), o);
          side.forEach(function (p, i) { if (i) { var q = side[i - 1]; face([[x0, q[1], q[0]], [x1, q[1], q[0]], [x1, p[1], p[0]], [x0, p[1], p[0]]], o); } });
        }
        leg([[0.72, 0], [0.8, 0.3], [0.42, 0.88], [-0.2, 1.1], [-0.72, 0.7], [-0.8, 0]], 0.7, 1.2, { color: skin });
        leg([[1.45, 0], [1.38, 0.15], [0.85, 0.42], [0.4, 0.42], [0.4, 0]], 0.32, 0.84, { color: skin });
        for (var c = 0; c < 3; c++) { var x = 0.41 + 0.17 * c; face([[x - 0.07, 0.17, 1.375], [x, 0.012, 1.62], [x + 0.07, 0.17, 1.375]], { color: pal.dragonPaper, back: pal.dragonPaper }); }
        // a wing: a fan of paper folded back and forth from the shoulder
        var S = [0.36, 1.3, -0.3], tips = [[0.95, 3.05], [1.72, 2.95], [2.2, 2.4], [2.3, 1.7], [1.95, 1.05]], pts = [];
        tips.forEach(function (t, i) {
          pts.push([t[0], t[1], 0.1]);
          if (i < tips.length - 1) { var n = tips[i + 1]; pts.push([S[0] + ((t[0] + n[0]) / 2 - S[0]) * 0.86, S[1] + ((t[1] + n[1]) / 2 - S[1]) * 0.86, -0.1]); }
        });
        pts = pts.map(function (p) { return [p[0], p[1], S[2] - 0.42 * Math.hypot(p[0] - S[0], p[1] - S[1]) + p[2]]; });
        for (var w = 0; w < pts.length - 1; w++) face([S, pts[w + 1], pts[w]], { color: pal.dragonWing, back: pal.dragonPaper });
      });
      // the tail: a ridge of folded paper round the dragon's left, ending in a spade
      var N = 14, prev = null;
      for (var t = 0; t <= N; t++) {
        var f = t / N, an = (-90 + 190 * f) * D2R, R = 1.35 + 0.75 * f, cx = Math.cos(an) * R * 1.05, cz = Math.sin(an) * R * 0.95 + 0.12, wd = 0.3 * (1 - f * 0.72), h = 0.34 * (1 - f * 0.75);
        var nx = Math.cos(an), nz = Math.sin(an), cur = [[cx - nx * wd, 0, cz - nz * wd], [cx, h, cz], [cx + nx * wd, 0, cz + nz * wd]];
        if (prev) { quad(prev[0], cur[0], cur[1], prev[1], { color: skin, back: skin }); quad(prev[1], cur[1], cur[2], prev[2], { color: skin, back: skin }); }
        prev = cur;
        if (t === N) {   // the spade
          var dx = -nz, dz = nx, E = [cx, h * 0.8, cz];
          var tip = [cx + dx * 0.62, 0.03, cz + dz * 0.62], l = [cx - nx * 0.3 - dx * 0.08, 0.02, cz - nz * 0.3 - dz * 0.08], r2 = [cx + nx * 0.3 - dx * 0.08, 0.02, cz + nz * 0.3 - dz * 0.08];
          s.tri(E, tip, l, { color: gold, back: gold }); s.tri(E, r2, tip, { color: gold, back: gold });
        }
      }
      return s;
    }
    // a point of the head (its front view, and its depth k: fold()) in the dragon's space
    function point(x, y, k) { var z = k * out(x, y), c = Math.cos(HEAD.tilt), s = Math.sin(HEAD.tilt); return [x, HEAD.y + y * c + z * s, HEAD.z - y * s + z * c]; }

    /* the table's top, a canvas TABLE.r either side of the middle: planks, a cutting mat with its grid, and the dragon's
       soft shadow (painted: nothing here is lit) */
    var TABLE = { r: 3.2, mat: 2.05, grid: 0.45 };
    function paintTable(pal, size) {
      var cv = document.createElement('canvas'); cv.width = cv.height = size;
      var g = cv.getContext('2d'), u = size / (2 * TABLE.r), hex = function (c) { return '#' + c.getHexString(); }, i;
      g.fillStyle = hex(pal.dragonTable); g.fillRect(0, 0, size, size);
      g.translate(size / 2, size / 2); g.scale(u, u);   // x right, y toward the viewer
      g.strokeStyle = hex(pal.dragonInk); g.globalAlpha = 0.35; g.lineWidth = 0.03;
      for (i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 0.7 + 0.35, -4); g.lineTo(i * 0.7 + 0.35, 4); g.stroke(); }
      g.globalAlpha = 1;
      var m = TABLE.mat;
      g.save(); g.translate(0, 0.3);
      g.fillStyle = hex(pal.dragonMat); g.beginPath(); g.roundRect(-m, -m, 2 * m, 2 * m, 0.16); g.fill();
      g.strokeStyle = hex(pal.dragonMatLine); g.lineWidth = 0.022; g.globalAlpha = 0.6;
      for (i = -4; i <= 4; i++) { var a = i * TABLE.grid, e = 4 * TABLE.grid; g.beginPath(); g.moveTo(a, -e); g.lineTo(a, e); g.moveTo(-e, a); g.lineTo(e, a); g.stroke(); }
      g.globalAlpha = 1; g.restore();
      function soft(x, y, rx, ry, dark) {
        g.save(); g.translate(x, y); g.scale(rx, ry);
        var f = g.createRadialGradient(0, 0, 0.45, 0, 0, 1); f.addColorStop(0, 'rgba(0,0,0,' + dark + ')'); f.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
      }
      soft(0.15, 0.1, 1.75, 1.65, 0.5);
      return cv;
    }
    return { HEAD: HEAD, BR: BR, TABLE: TABLE, paint: paint, paintTable: paintTable, headSheet: headSheet, bodySheet: bodySheet, fold: fold, point: point };
  })();

  var LOOK = [0, 1.62, 0.4];                                  // what you move round: the middle of the dragon
  var SWAY = { to: 15, seconds: 14, start: 2, stop: 1 };      // degrees either side, seconds there and back, seconds to get going and to stop (both eased)
  var POP = 0.7;                                              // seconds for the head to fold from hollow to solid
  /* The two dragons, in the dragon's units. stand: where you stand: how far, how high (degrees) and the limits of a drag.
     you: the figure From above: its distance, its size (the Traveler is about 1.7 m tall), its label's size
     and place (across, and out past it), and the line of sight's and the arc's thickness */
  var TABLE_TOP = {   // the jump: a dragon on a table, through a far lens
    stand: { dist: 45, el: 11, elMin: 0, elMax: 30, side: 35 },
    you: { r: 3.9, size: 1.05, tag: 1, tagX: 0.8, tagR: 0.05, line: 0.02, arc: 0.06 }
  };
  // the hall's: metres to a unit, its place (metres from the rotunda's centre, north), its ring's, and from: where See it is
  // seen from, behind the ring (near the dome's front wall: the farther back, the better the head follows)
  var BIG = { S: 0.68, u: 50.3, ring: 41, from: 36.6, floor: { u: 44, r: 10 } };
  BIG.stand = { dist: (BIG.u - LOOK[2] * BIG.S - BIG.from) / BIG.S, el: 2, elMin: 0, elMax: 30, side: 35 };
  BIG.you = { r: BIG.stand.dist, size: 1 / BIG.S, tag: 2 / BIG.S, tagX: 0, tagR: 1.25 / BIG.S, line: 0.022 / BIG.S, arc: 0.08 / BIG.S };   // (its label and lines in metres)
  var JUMP = { u: BIG.ring, v: -2.6 };                        // the jump's ring, beside the big one's (to your left as you come in)
  function hall(x, y, z) { return [x * BIG.S, y * BIG.S, z * BIG.S - BIG.u]; }   // a point of the big dragon's, in the hall

  var sheets = {};
  function material(THREE, pal, toned) {   // one printed sheet for both dragons; toned: the hall's
    if (!sheets.tex) {
      sheets.tex = new THREE.CanvasTexture(DRAGON.paint(pal, 2048));
      sheets.tex.colorSpace = THREE.SRGBColorSpace; sheets.tex.anisotropy = 8;
    }
    var m = new THREE.MeshBasicMaterial({ map: sheets.tex, vertexColors: true, toneMapped: !!toned });
    if (toned) m.color.lerp(pal.lamp, 0.35);   // the hall's stands in lamplight: plain white paper looks cold against the stone
    return m;
  }

  // a word that always faces the camera
  function label(THREE, text, color) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = 256; cv.height = 128;
    g.font = '700 84px Lato, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#' + color.getHexString(); g.fillText(text, 128, 66);
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false }));
    sp.scale.set(1.3, 0.65, 1);
    return sp;
  }

  /* One dragon and what you can do with it, the same in the hall and in the jump's own space: builds the paper (its
     body, and its head in the head's own frame, so it can fold) and the figure of you in root, a group in the dragon's
     units, and returns the exhibit's hooks. o: THREE, pal, root, reduced(), toned, stand and you (above) */
  function perform(o) {
    var THREE = o.THREE, pal = o.pal, root = o.root, STAND = o.stand, YOU = o.you;
    var paper = material(THREE, pal, o.toned), head = new THREE.Mesh(DRAGON.headSheet(THREE, pal).geometry(), paper), body = new THREE.Mesh(DRAGON.bodySheet(THREE, pal).geometry(), paper);
    head.name = 'dragon-head'; body.name = 'dragon-body';
    head.position.set(0, DRAGON.HEAD.y, DRAGON.HEAD.z); head.rotation.x = -DRAGON.HEAD.tilt;
    root.add(body, head);
    // you, From above and in its half of Side by side: the Traveler in stone on the arc you move along, and your line of sight to the nose
    var you = new THREE.Group(), fig = M.traveler.statue(THREE, pal), N = fig.attributes.normal, Sh = fig.attributes.shade, col = [], lit = new THREE.Vector3(-0.45, 0.8, 0.5).normalize(), n = new THREE.Vector3();
    for (var i = 0; i < N.count; i++) { var f = (0.45 + 0.55 * Math.max(0, n.fromBufferAttribute(N, i).dot(lit))) * Sh.getX(i); col.push(pal.amesStatue.r * f, pal.amesStatue.g * f, pal.amesStatue.b * f); }
    fig.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    var figure = new THREE.Mesh(fig, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), carrier = new THREE.Group();
    figure.scale.setScalar(YOU.size); figure.position.z = YOU.r; carrier.add(figure);
    function glow(opacity) { return new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: opacity, toneMapped: false, fog: false }); }
    var arc = new THREE.Mesh(new THREE.RingGeometry(YOU.r - YOU.arc, YOU.r + YOU.arc, 64, 1, (-90 - STAND.side) * D2R, 2 * STAND.side * D2R), glow(0.45));
    arc.rotation.x = -Math.PI / 2; arc.position.y = o.arcY;
    var line = new THREE.Mesh(new THREE.CylinderGeometry(YOU.line, YOU.line, 1, 8, 1, true).rotateX(Math.PI / 2), glow(0.75));
    var tag = label(THREE, 'You', pal.ring); tag.scale.multiplyScalar(YOU.tag); tag.position.set(YOU.tagX, 1.9, YOU.r + YOU.tagR); carrier.add(tag);
    figure.name = 'dragon-you';
    you.position.set(LOOK[0], 0, LOOK[2]); you.add(carrier, arc); you.visible = line.visible = false; root.add(you, line);

    var yaw = 0, el = STAND.el, phase = 0, amp = SWAY.to, rate = 0, swaying = !o.reduced();   // where you stand (degrees: + to your right, up), and the sway
    var solid = false, k = -1, pop = null;   // the head: k is its depth (fold())
    var ui = {}, viewId = 'see', shown = 0;
    function setSwaying(on) {
      if (on && !swaying) { amp = Math.max(SWAY.to, Math.abs(yaw)); phase = Math.asin(yaw / amp); rate = 0; }   // carries on from where you are
      swaying = on;
      if (ui.sway) ui.sway.textContent = on ? 'Pause' : 'Sway';
    }
    function move(dYaw, dEl) {
      setSwaying(false); rate = 0;
      yaw = Math.max(-STAND.side, Math.min(STAND.side, yaw + dYaw));
      el = Math.max(STAND.elMin, Math.min(STAND.elMax, el + dEl));
      place();
    }
    function foldHead() { DRAGON.fold(head.geometry, k); }
    function setSolid(on) {
      solid = on;
      var to = on ? 1 : -1;
      if (o.reduced()) { k = to; pop = null; foldHead(); place(); } else if (k !== to) pop = { from: k, to: to, t: 0 };
      if (ui.head) ui.head.forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-head') === 'solid') === on ? 'true' : 'false'); });
    }
    var nose = new THREE.Vector3(), eye = new THREE.Vector3(), _w = new THREE.Vector3();
    function place() {
      carrier.rotation.y = yaw * D2R;
      eye.set(LOOK[0] + Math.sin(yaw * D2R) * (YOU.r - 0.25), 1.52 * YOU.size, LOOK[2] + Math.cos(yaw * D2R) * (YOU.r - 0.25));
      nose.fromArray(DRAGON.point(0, 0, k));
      line.position.lerpVectors(eye, nose, 0.5); line.scale.z = eye.distanceTo(nose);
      line.quaternion.setFromUnitVectors(_w.set(0, 0, 1), new THREE.Vector3().subVectors(nose, eye).normalize());   // in root's own terms (lookAt() takes the world's)
    }
    function world(p) { root.updateWorldMatrix(true, false); return _w.fromArray(p).applyMatrix4(root.matrixWorld).toArray(); }
    foldHead(); place();
    function button(label, cls, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = label;
      b.addEventListener('click', fn);
      return b;
    }

    return {
      // what only From above shows, for a space that has to tell its cameras apart (the jump's; the hall's uses layers)
      show: function (on) { you.visible = line.visible = on && shown > 0; },
      parts: [figure, tag, arc, line],
      nose: nose,
      update: function (dt) {
        rate = Math.max(0, Math.min(1, rate + (swaying ? dt / SWAY.start : -dt / SWAY.stop)));
        var pace = rate * rate * (3 - 2 * rate);   // gathers and loses speed gently
        if (rate > 0) {
          phase += dt * pace * 2 * Math.PI / SWAY.seconds;
          amp += (SWAY.to - amp) * Math.min(1, dt * pace);
          yaw = amp * Math.sin(phase);
        }
        if (pop) {
          pop.t += dt;
          var p = Math.min(1, pop.t / POP);
          k = pop.from + (pop.to - pop.from) * (1 - Math.pow(1 - p, 3));
          if (p >= 1) pop = null;
          foldHead();
        }
        var want = viewId === 'above' || viewId === 'both' ? 1 : 0;
        if (shown !== want) shown = o.reduced() ? want : Math.max(0, Math.min(1, shown + (want ? dt / 0.5 : -dt / 0.25)));
        var e = 1 - Math.pow(1 - shown, 3);   // the figure grows in, the rest fades in
        you.visible = line.visible = shown > 0;
        figure.scale.setScalar(Math.max(0.001, YOU.size * e));
        tag.material.opacity = e; arc.material.opacity = 0.45 * e; line.material.opacity = 0.75 * e;
        place();
      },
      // See it's camera is where you stand
      camera: function (id, out) {
        if (id !== 'see') return;
        var c = Math.cos(el * D2R) * STAND.dist;
        out.eye.fromArray(world([LOOK[0] + Math.sin(yaw * D2R) * c, LOOK[1] + Math.sin(el * D2R) * STAND.dist, LOOK[2] + Math.cos(yaw * D2R) * c]));
      },
      view: function (id) {
        viewId = id;
        if (ui.sway) ui.sway.hidden = id === 'round';   // the sway doesn't show there
      },
      controls: function (host) {
        ui.sway = button(swaying ? 'Pause' : 'Sway', 'btn', function () { setSwaying(!swaying); });
        var wrap = document.createElement('div'), name = document.createElement('span'), seg = document.createElement('div');
        wrap.className = 'view-range'; name.id = 'dragonHeadLabel'; name.textContent = 'Head';
        seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', 'dragonHeadLabel');
        ui.head = [['hollow', 'Hollow'], ['solid', 'Solid']].map(function (h) {
          var b = button(h[1], '', function () { setSolid(h[0] === 'solid'); });
          b.setAttribute('data-head', h[0]); seg.appendChild(b);
          return b;
        });
        wrap.appendChild(name); wrap.appendChild(seg);
        host.appendChild(ui.sway); host.appendChild(wrap);
        setSolid(solid);
      },
      drag: function (dx, dy) { move(-dx * 0.2, dy * 0.12); },   // the dragon goes with the pointer
      key: function (code) {
        if (code === 'Space') { if (viewId !== 'round') setSwaying(!swaying); return true; }
        var d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[code];
        if (!d) return false;
        move(d[0], d[1]);
        return true;
      },
      // back where it started, with the hollow head: the hall's is always hollow while you walk about
      leave: function () {
        ui = {}; pop = null; solid = false; k = -1; foldHead();
        yaw = 0; el = STAND.el; phase = 0; amp = SWAY.to; rate = 0; shown = 0; viewId = 'see'; you.visible = line.visible = false;
        setSwaying(!o.reduced()); place();
      },
      // for scripted checks: where you stand, the head, and points of it and of the body (in the scene's coordinates)
      debug: function () {
        var at = [[0, 0], [0, -0.74], [1, DRAGON.BR], [-1, DRAGON.BR], [1, -0.05], [-1, -0.05]];
        function pts(k) { return at.map(function (p) { return world(DRAGON.point(p[0], p[1], k)); }); }
        return { yaw: yaw, el: el, swaying: swaying, solid: solid, k: k, shown: shown, look: world(LOOK), head: pts(k), hollow: pts(-1), bulging: pts(1),
          centre: world([0, DRAGON.HEAD.y, DRAGON.HEAD.z]), reach: [[-2.3, 1.7, -1.1], [2.3, 1.7, -1.1], [0.95, 3.05, -1.1], [-1.78, 2.85, 1.1], [1.78, 2.85, 1.1], [1.05, 3.78, 1], [-1.05, 3.78, 1], [-0.6, 0, 2.3], [2, 0, 0.4]].map(world),
          figure: world([LOOK[0] + Math.sin(yaw * D2R) * YOU.r, 0, LOOK[2] + Math.cos(yaw * D2R) * YOU.r]) };
      }
    };
  }

  // the views' names and order are the same for both
  function views(see, above, round) {
    return [
      Object.assign({ id: 'see', label: 'See it' }, see),
      Object.assign({ id: 'above', label: 'From above' }, above),
      Object.assign({ id: 'round', label: 'Walk around', orbit: { pitch: [2, 80] } }, round),
      { id: 'both', label: 'Side by side', split: ['see', 'above'] }
    ];
  }
  function eyeAt(st) { return [0, LOOK[1] + st.dist * Math.sin(st.el * D2R), LOOK[2] + st.dist * Math.cos(st.el * D2R)]; }

  M.exhibit({
    id: 'hollow-dragon',
    title: 'Hollow dragon',
    fox: 'Have you said hello to the dragon? Walk past it slowly.',
    room: 'depth-annex',
    kind: 'full',
    ring: { at: [0, 0, -BIG.ring], facing: 0 },
    indoors: true,
    away: true,   // See it is from behind its ring
    without: ['ames-window'],   // it stands between you and the dragon when you move far to the left
    terms: ['top-down-processing', 'monocular-depth-cues', 'retinal-disparity'],
    ced: ['2.1.A.1', '2.1.B.1', '2.1.B.2'],
    hint: {
      keys: 'Dragon: drag, or the arrow keys, to move round it; Space starts or stops the swaying.',
      touch: 'Dragon: drag to move round it.'
    },
    placard: {
      saw: 'The paper dragon sat still while you moved from side to side. Its body showed you one side and then the other, as any solid thing would, but its head probably seemed to turn and keep watching you.',
      why: 'The head is hollow. The tip of its nose is the part farthest from you, and its cheeks and brow come forward from it, like the inside corner of a box.\n\nEvery head you’ve ever seen bulges outward, so that’s what you expect to see, and you see it (top-down processing). The paint helps: it’s shaded like a solid head lit from above. Shading is one of the monocular depth cues, and here it points the wrong way.\n\nWhen you step to your right, you see more of the right-hand cheek of a solid head, but more of the left-hand cheek of a hollow one. A solid head could look like that only if it had turned to follow you, so that’s what you see it do.\n\nWith a real paper dragon, each of your eyes sees it from a slightly different angle (retinal disparity), and up close that shows the head is hollow. A screen gives both eyes the same picture, so that clue is missing.',
      tryThis: 'Set the head to Solid. From straight ahead the picture is the same, but now the head stays pointed the same way as the body. Set it back to Hollow and it follows you again.\n\nLook From above to see what’s really there: the point of the nose is at the back of the head, and you’re looking at the plain outside of the paper. In Walk around, keep going to one side until the head suddenly looks hollow.\n\nThen go Back and walk across the dome. The big dragon’s head follows you, until you’re so far round it that you can see it’s hollow.'
    },
    views: views(
      { eye: hall.apply(null, eyeAt(BIG.stand)), look: hall.apply(null, LOOK), fov: 27, hfov: 27 },
      { eye: [0, 23, -43.3], look: [0, 0, -43.9], fov: 53, hfov: 42, alone: true },
      { eye: [4, 3.2, -45.4], look: hall.apply(null, LOOK), fov: 42, hfov: 34, alone: true }),

    // the big dragon, in the dome: it never moves, so its head follows you wherever you walk
    build: function (ctx) {
      var THREE = ctx.THREE, root = new THREE.Group();
      root.position.set(0, 0, -BIG.u); root.scale.setScalar(BIG.S); root.name = 'hollow-dragon-big';
      ctx.group.add(root);
      var hooks = perform({ THREE: THREE, pal: ctx.pal, root: root, reduced: ctx.reduced, toned: true, stand: BIG.stand, you: BIG.you, arcY: 0.02 });
      // its soft shadow on the slabs (painted: the lamps cast none)
      var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = 128;
      var f = g.createRadialGradient(64, 64, 26, 64, 64, 64); f.addColorStop(0, 'rgba(0,0,0,0.5)'); f.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = f; g.fillRect(0, 0, 128, 128);
      var shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 4.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.set(0.12, 0.012, 0.1); root.add(shadow);
      // From above and Walk around leave the dome out (alone), so they have its floor of their own; it, and the figure of
      // you, are on the layer only such a view draws, so See it's half of Side by side never has them
      var floor = new THREE.Mesh(ctx.kit.metreUVs(new THREE.CircleGeometry(BIG.floor.r, 72).rotateX(-Math.PI / 2).translate(0, 0, -BIG.floor.u)),
        new THREE.MeshBasicMaterial({ map: ctx.kit.mat.floor.map, color: ctx.pal.dragonTable.clone().multiplyScalar(0.8), fog: false }));   // dark and unlit, so the gold line and arc show on it
      ctx.group.add(floor);
      hooks.parts.concat(floor).forEach(function (m) { m.layers.set(1); });
      // you can walk all round it
      ctx.collide(new M.collision.Cyl(0, -BIG.u, 2.35 * BIG.S, 0, 3.8 * BIG.S));
      return hooks;
    },

    // the jump: the same dragon on a table, through a far lens
    jump: {
      ring: { at: [JUMP.v, 0, -JUMP.u], facing: Math.atan2(-JUMP.v, BIG.u - JUMP.u) / D2R },
      look: hall(0, DRAGON.HEAD.y, DRAGON.HEAD.z),
      views: views(
        { eye: eyeAt(TABLE_TOP.stand), look: LOOK, fov: 9, hfov: 8.4 },
        { eye: [0, 15.6, 2.3], look: [0, 0.4, 1.45], fov: 33, hfov: 23 },
        { eye: [5.4, 4.2, 6.6], look: LOOK, fov: 40, hfov: 32 }),
      space: function (sctx) {
        var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
        var hooks = perform({ THREE: THREE, pal: pal, root: sc, reduced: sctx.reduced, stand: TABLE_TOP.stand, you: TABLE_TOP.you, arcY: -0.01 });
        // the table
        var topTex = new THREE.CanvasTexture(DRAGON.paintTable(pal, 1024)), R = DRAGON.TABLE.r;
        topTex.colorSpace = THREE.SRGBColorSpace; topTex.anisotropy = 8;
        function flat(c, k) { return new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k), toneMapped: false }); }
        var top = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshBasicMaterial({ map: topTex, toneMapped: false }));
        top.rotation.x = -Math.PI / 2;
        var edge = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.22, 72, 1, true), flat(pal.dragonTable, 0.42));
        edge.position.y = -0.11;
        var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 3, 32, 1, true), flat(pal.dragonTable, 0.16));
        foot.position.y = -1.72;
        sc.add(top, edge, foot);
        // what only From above shows: drawn or not for each camera, as Side by side draws the same space twice
        sc.onBeforeRender = function (r, s, camera) { hooks.show(camera.position.distanceTo(hooks.nose) < TABLE_TOP.stand.dist * 0.7); };
        return hooks;
      }
    }
  });
})();
