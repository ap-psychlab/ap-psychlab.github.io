/* Exhibit: the depth cue switchboard (Depth bay 2 east, a pedestal). Format: registry.js, EXHIBIT. A painted
   landscape (a road, trees, the Traveler, a broken arch, a domed temple, mountains) with a switch for each of the five
   monocular depth cues: relative clarity, relative size, texture gradient, linear perspective and interposition.
   With all five on the picture looks deep; with all off, the same things are a flat pattern.
   - Each switch changes its own cue and nothing else (paint(), by how far on each cue is, 0 to 1):
       clarity      a veil of haze over whatever is far, by how far it is (haze), and over the ground toward the
                    horizon. Off, everything is as sharp and strong as what is near.
       size         the trees' height: as far as they are, or all the same (TREES). No tree moves.
       texture      the grass tufts and the rows of the road's paving: coarse near and fine far, or all alike.
       perspective  the road's edges, its long joints and the stripes of the fields: meeting at one point on the
                    horizon, or parallel.
       interposition where the Traveler, the arch, the temple and the mountains stand from left to right (THINGS, x: [off, on]):
                    on, the nearer covers part of the farther; off, they stand apart and nothing covers anything but the ground.
     The places in THINGS and TREES keep this true with any mix of switches: covers() lists what covers what, and it's
     empty whenever interposition is off.
   - A switch eases its cue over (a spring that never runs past its end, PACE); All off, or All on once all are off, goes one cue after another
     (STAGGER). Under reduced motion every change is at once.
   - The picture is one canvas (PIC), painted again only while something changes, on a framed board; unlit and not tone
     mapped. The Traveler in it is drawn from her 3D model (herPicture()).
   - The switches are there as soon as the first card is read. The explanation comes by itself once all five cues have been off for NONE seconds,
     the first time only; the light bulb has it at any time.
   - Controls: on a wide stage the five switches stand in the bar; on a narrow one a button (Cues: 3 of 5) opens them over
     the picture. Each is a real switch (role="switch"). The number keys 1 to 5 press them; 0 is the button All off (All on). A
     screen reader hears what each did (CUES, SAY).
   - The small model in the hall is the picture with every cue on, as a framed card on the pedestal (one mesh).
   Colours: --art-cue-* (style.css), and the Traveler's. Where to change what: where things stand, THINGS and TREES (then covers());
   what each thing looks like, draw's functions; the ground, ground(); the words, CUES. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var PIC = { w: 16, h: 9, px: 100 };               // the picture, in its own units (x from −8 to 8, y up from its foot), and pixels to a unit
  var HZ = 5.2;                                      // the horizon's height; every parallel line meets there at x = 0
  var PACE = 7, STAGGER = 0.4;                       // the spring's rate (about 0.8 s to settle); seconds between cues in All on and All off
  var ROAD = { off: 1.15, on: 2.75, cols: 6 };       // half the road's width at the picture's foot, without perspective and with it; stones across
  var NONE = 3;                                      // seconds with all five off before the explanation comes
  var CUES = [   // what a screen reader hears when each is switched on, and off
    { id: 'clarity', label: 'Relative clarity', on: 'Far things turn hazy.', off: 'Near and far are equally sharp.' },
    { id: 'size', label: 'Relative size', on: 'The far trees look smaller.', off: 'Every tree is the same height.' },
    { id: 'texture', label: 'Texture gradient', on: 'Grass and paving get finer far away.', off: 'Grass and paving are the same all over.' },
    { id: 'perspective', label: 'Linear perspective', on: 'The road’s edges seem to meet.', off: 'The road’s edges stay parallel.' },
    { id: 'interposition', label: 'Interposition', on: 'Near things cover part of far ones.', off: 'Nothing covers anything else.' }
  ];
  var SAY = { all: 'All five cues are on. Switch one off.', none: 'All five are off. Switch one on.' };
  // the trees: the same tree four times. x, the foot's height, how tall with relative size (without it: SAME), haze
  var SAME = 1.55;
  var TREES = [
    { x: -6.55, y: 0.7, h: 4.0, haze: 0 },
    { x: -3.3, y: 1.95, h: 2.85, haze: 0.08 },
    { x: -5.15, y: 3.45, h: 1.55, haze: 0.34 },
    { x: -4.05, y: 4.4, h: 0.7, haze: 0.56 }
  ];
  // everything else, farthest first. x: [without interposition, with it]; y: the foot; w, h: its box; haze: how far off it is
  var THINGS = [
    { id: 'peak-far', x: [8.35, 3.3], y: HZ, w: 5.9, h: 2.75, haze: 0.8 },
    { id: 'peak-mid', x: [-7.3, -3.5], y: HZ, w: 5.5, h: 2.2, haze: 0.7 },
    { id: 'peak-near', x: [-0.5, -0.1], y: HZ, w: 5.6, h: 1.55, haze: 0.58 },
    { id: 'temple', x: [4.1, 5.05], y: 4.05, w: 2.3, h: 2.5, haze: 0.42 },
    { id: 'arch', x: [6.7, 6.0], y: 2.55, w: 2.1, h: 2.55, haze: 0.16 },
    { id: 'traveler', x: [3.95, 5.1], y: 1.15, w: 1.15, h: 2.3, haze: 0 }
  ];
  function lerp(a, b, k) { return a + (b - a) * k; }
  function treeWidth(h) { return h * 0.3; }
  // where everything stands with the cues at k: [{ id, x0, x1, y0, y1, order }], nearest last
  function boxes(k) {
    var out = THINGS.map(function (t) { var x = lerp(t.x[0], t.x[1], k.interposition); return { id: t.id, x0: x - t.w / 2, x1: x + t.w / 2, y0: t.y, y1: t.y + t.h }; });
    TREES.forEach(function (t, i) { var h = lerp(SAME, t.h, k.size), w = treeWidth(h); out.push({ id: 'tree-' + (i + 1), x0: t.x - w / 2, x1: t.x + w / 2, y0: t.y, y1: t.y + h }); });
    return out;
  }
  // which pairs of boxes cover one another inside the picture
  function covers(k) {
    var b = boxes(k), out = [];
    for (var i = 0; i < b.length; i++) for (var j = i + 1; j < b.length; j++) {
      var x0 = Math.max(b[i].x0, b[j].x0, -PIC.w / 2), x1 = Math.min(b[i].x1, b[j].x1, PIC.w / 2), y0 = Math.max(b[i].y0, b[j].y0), y1 = Math.min(b[i].y1, b[j].y1);
      if (x1 - x0 > 1e-6 && y1 - y0 > 1e-6) out.push([b[i].id, b[j].id]);
    }
    return out;
  }

  /* ---------- The painting ---------- */
  function painter(pal) {
    var C = {};
    ['cueSky', 'cueHaze', 'cueField', 'cueFieldB', 'cueTuft', 'cueFlower', 'cueRoad', 'cueRoadLine', 'cueTree', 'cueTreeLight', 'cueTrunk', 'cuePeak', 'cuePeakLight', 'cueSnow', 'cueStone', 'cueStoneDark', 'cueStoneDeep', 'cueRoof', 'cueInk',
      'robe', 'robeCape', 'robeGold', 'robeMotif', 'legs'].forEach(function (n) { C[n] = pal[n]; });
    var her = herPicture(pal), rnd = M.rng(41), tufts = [];
    // the grass: each tuft's place across and up the field, its size and whether it has a flower. The same tufts with the cue and without it
    var ROWS = 17;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < 34; c++) tufts.push({ x: (c + 0.5 + (r % 2) * 0.5 + (rnd() - 0.5) * 0.5) / 34 * 17 - 8.5, v: (r + 0.5 + (rnd() - 0.5) * 0.4) / ROWS, s: 0.85 + rnd() * 0.3, f: rnd() < 0.16 });
    var g, haze = 0;
    // a colour with the haze that lies on what is being drawn
    var _c = pal.cueSky.clone();
    function tint(name, more) { return '#' + _c.copy(C[name]).convertLinearToSRGB().lerp(_h, Math.min(1, haze + (more || 0))).convertSRGBToLinear().getHexString(); }
    var _h = pal.cueHaze.clone().convertLinearToSRGB();
    function poly(pts, fill, line) {
      g.beginPath();
      pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.closePath();
      if (fill) { g.fillStyle = tint(fill); g.fill(); }
      if (line) { g.strokeStyle = tint('cueInk'); g.lineWidth = line; g.stroke(); }
    }
    function box(x, y, w, h, fill, line) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, line); }

    // how far up the ground a row is: evenly, or closing up toward the horizon; and how big its details are there
    var FAR = 0.035;
    function near(v) { return FAR + (1 - FAR) * (1 - v) * (1 - v); }   // 1 at the picture's foot, nearly 0 at the horizon
    function rowY(v, k) { return HZ * lerp(v, 1 - near(v), k); }
    function half(y, p) { return lerp(ROAD.off, ROAD.on * Math.max(0.012, 1 - y / HZ), p); }   // half the road's width at height y
    function ground(k) {
      g.save(); g.beginPath(); g.rect(-8, 0, 16, HZ); g.clip();   // no tuft stands up over the horizon
      g.fillStyle = tint('cueField'); g.fillRect(-8, 0, 16, HZ);
      // the fields' stripes, alternate ones darker
      var n, p = k.perspective, STR = 1.5;
      g.fillStyle = tint('cueFieldB');
      function top(x) { return lerp(x, x * 0.012, p); }
      function foot(x) { return lerp(x, x * (ROAD.on / ROAD.off), p); }
      for (n = 0; n < 60; n++) {
        if (n % 2) continue;
        [-1, 1].forEach(function (s) {
          var a = s * (ROAD.off + n * STR), b = s * (ROAD.off + (n + 1) * STR);
          g.beginPath(); g.moveTo(foot(a), 0); g.lineTo(foot(b), 0); g.lineTo(top(b), HZ); g.lineTo(top(a), HZ); g.closePath(); g.fill();
        });
      }
      // the grass
      tufts.forEach(function (t) {
        var y = rowY(t.v, k.texture), s = 0.2 * t.s * lerp(1, 1.75 * near(t.v) + 0.05, k.texture);
        g.globalAlpha = lerp(1, Math.min(1, 0.25 + 1.6 * near(t.v)), k.texture);
        g.strokeStyle = tint('cueTuft'); g.lineWidth = s * 0.2; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(t.x, y); g.quadraticCurveTo(t.x - s * 0.1, y + s * 0.6, t.x - s * 0.5, y + s * 0.85);
        g.moveTo(t.x, y); g.lineTo(t.x, y + s * 1.15);
        g.moveTo(t.x, y); g.quadraticCurveTo(t.x + s * 0.1, y + s * 0.6, t.x + s * 0.5, y + s * 0.85);
        g.stroke();
        if (t.f) { g.fillStyle = tint('cueFlower'); g.beginPath(); g.arc(t.x, y + s * 1.25, s * 0.24, 0, 7); g.fill(); }
      });
      g.globalAlpha = 1;
      // the road: its bed, the paving's rows (texture) and long joints (perspective), its edges
      var b0 = half(0, p), b1 = half(HZ, p), RN = 20, i;
      poly([[-b0, 0], [b0, 0], [b1, HZ], [-b1, HZ]], 'cueRoad');
      g.strokeStyle = tint('cueRoadLine'); g.lineCap = 'butt';
      for (i = 0; i < RN; i++) {
        var y0 = rowY(i / RN, k.texture), y1 = rowY((i + 1) / RN, k.texture), h0 = half(y0, p), h1 = half(y1, p), v = near(i / RN);
        g.lineWidth = 0.05 * lerp(1, 1.6 * v + 0.12, k.texture);
        g.globalAlpha = lerp(1, Math.min(1, 0.3 + 1.6 * v), k.texture);
        g.beginPath();
        if (i) { g.moveTo(-h0, y0); g.lineTo(h0, y0); }
        for (var c = 1; c <= ROAD.cols; c++) { var q = (c - (i % 2 ? 0.5 : 1)) / ROAD.cols * 2 - 1; if (q > -0.999) { g.moveTo(q * h0, y0); g.lineTo(q * h1, y1); } }
        g.stroke();
      }
      g.globalAlpha = 1;
      [-1, 1].forEach(function (s) { var e = 0.09, e1 = lerp(e, 0.004, p), e0 = lerp(e, 0.2, p); poly([[s * b0, 0], [s * (b0 + e0), 0], [s * (b1 + e1), HZ], [s * b1, HZ]], 'cueStoneDeep'); });
      g.restore();
    }
    function veil(k) {   // the haze over the ground, toward the horizon
      var a = g.createLinearGradient(0, 0, 0, HZ), h = '#' + pal.cueHaze.getHexString();
      a.addColorStop(0.2, h + '00'); a.addColorStop(0.62, h + '30'); a.addColorStop(1, h + 'BE');
      g.globalAlpha = k.clarity; g.fillStyle = a; g.fillRect(-8, 0, 16, HZ);
      var s = g.createLinearGradient(0, HZ, 0, 9);
      s.addColorStop(0, h + 'E6'); s.addColorStop(1, h + '00');
      g.fillStyle = s; g.fillRect(-8, HZ, 16, 9 - HZ);
      g.globalAlpha = 1;
    }
    // each thing is drawn with its foot's middle at 0, 0, in units of its own height (w is its width in them)
    var draw = {
      peak: function (w, peaks) {   // peaks: the ridge from left to right, x −1 to 1 of half its width, y of its height
        var p = peaks.map(function (q) { return [q[0] * w / 2, q[1]]; }), t = p.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
        poly(p, 'cuePeak');
        // the sunlit side: from the top down a broken line, and right along the ridge
        var i = p.indexOf(t), lit = p.slice(i).concat([[t[0] + w * 0.02, 0], [t[0] - w * 0.05, 0.3], [t[0] + w * 0.045, 0.52], [t[0] - w * 0.015, 0.76]]);
        poly(lit, 'cuePeakLight');
        // the snow
        function at(y, side) { for (var j = i; side > 0 ? j < p.length - 1 : j > 0; j += side) { var a = p[j], b = p[j + side]; if (b[1] <= y) { var u = (a[1] - y) / (a[1] - b[1]); return [a[0] + (b[0] - a[0]) * u, y]; } } return t; }
        var l = at(0.76, -1), r = at(0.74, 1), dx = r[0] - l[0];
        poly([t, r, [l[0] + dx * 0.78, 0.83], [l[0] + dx * 0.62, 0.71], [l[0] + dx * 0.45, 0.82], [l[0] + dx * 0.25, 0.7], l], 'cueSnow');
        poly(p, null, 0.016);
      },
      temple: function (w) {   // steps, columns, a drum and a dome
        var i, h = w / 2, L = 0.013;
        box(-h, 0, w, 0.045, 'cueStoneDark', L); box(-h * 0.93, 0.045, w * 0.93, 0.045, 'cueStone', L);
        box(-h * 0.85, 0.09, w * 0.85, 0.3, 'cueStoneDeep', L);
        for (i = 0; i < 7; i++) { var x = lerp(-h * 0.8, h * 0.8, i / 6); box(x - 0.021, 0.09, 0.042, 0.3, 'cueStone', L * 0.7); }
        box(-h * 0.9, 0.39, w * 0.9, 0.065, 'cueStone', L);
        box(-h * 0.56, 0.455, w * 0.56, 0.13, 'cueStoneDark', L);
        for (i = 0; i < 5; i++) box(lerp(-h * 0.44, h * 0.44, i / 4) - 0.014, 0.485, 0.028, 0.07, 'cueStoneDeep');
        g.beginPath(); g.ellipse(0, 0.585, h * 0.54, 0.31, 0, 0, Math.PI); g.closePath(); g.fillStyle = tint('cueRoof'); g.fill(); g.strokeStyle = tint('cueInk'); g.lineWidth = L; g.stroke();
        g.lineWidth = L * 0.6; [0.36, 0.74].forEach(function (q) { g.beginPath(); g.ellipse(0, 0.585, h * 0.54 * q, 0.31, 0, 0, Math.PI); g.stroke(); });
        box(-0.022, 0.89, 0.044, 0.06, 'cueStone', L); g.beginPath(); g.arc(0, 0.972, 0.026, 0, 7); g.fillStyle = tint('robeGold'); g.fill(); g.stroke();
      },
      arch: function (w) {   // two piers and a round arch, broken at the top right
        var h = w / 2, r = h * 0.56, s = 0.5, L = 0.013, p = [[-h, 0], [-h, 0.93], [-h * 0.62, 0.96], [-h * 0.4, 1], [-0.02, 0.985], [0.05, 0.93], [0.13, 0.95], [0.19, 0.86], [h * 0.72, 0.84], [h * 0.8, 0.74], [h, 0.72], [h, 0], [r, 0], [r, s]], i;
        for (i = 1; i < 16; i++) p.push([Math.cos(i / 16 * Math.PI) * r, s + Math.sin(i / 16 * Math.PI) * r]);
        p.push([-r, s], [-r, 0]);
        poly(p, 'cueStone', L);
        // its courses, on the piers, and the ring of the arch's own stones
        g.save(); g.beginPath(); p.forEach(function (q, j) { if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.clip();
        g.strokeStyle = tint('cueStoneDeep'); g.lineWidth = L * 0.75; g.beginPath();
        for (i = 1; i < 11; i++) { var y = i * 0.0835, o = i % 2 ? 0.3 : 0.62; g.moveTo(-h, y); g.lineTo(h, y); g.moveTo(-h + (h - r) * o, y); g.lineTo(-h + (h - r) * o, y + 0.0835); g.moveTo(h - (h - r) * o, y); g.lineTo(h - (h - r) * o, y + 0.0835); }
        g.stroke();
        g.fillStyle = tint('cueStoneDark'); g.beginPath(); g.arc(0, s, r + 0.085, 0, Math.PI); g.arc(0, s, r, Math.PI, 0, true); g.closePath(); g.fill();
        g.beginPath(); g.arc(0, s, r + 0.085, 0, Math.PI); for (i = 0; i <= 11; i++) { var a = i / 11 * Math.PI; g.moveTo(Math.cos(a) * r, s + Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 0.085), s + Math.sin(a) * (r + 0.085)); } g.stroke();
        g.restore();
        poly(p, null, L);
        box(-h - 0.02, s - 0.03, h - r + 0.03, 0.04, 'cueStoneDark', L); box(r - 0.01, s - 0.03, h - r + 0.03, 0.04, 'cueStoneDark', L);
      },
      traveler: function () {   // from behind, looking out over the valley (herPicture()); over her, as much haze as lies on her
        g.scale(1, -1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        [[her.painted, 1], [her.hazed, haze]].forEach(function (p) { if (!p[1]) return; g.globalAlpha = p[1]; g.drawImage(p[0], -her.w / 2, -1 - her.edge, her.w, 1 + 2 * her.edge); });
        g.globalAlpha = 1;
      },
      tree: function () {   // a cypress: trunk, body, its lit side
        var L = 0.013;
        box(-0.022, 0, 0.044, 0.12, 'cueTrunk', L);
        function body(w, dx) { g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(w * 0.42 + dx, 0.82, w * 1.1 + dx, 0.36, w * 0.72, 0.12); g.quadraticCurveTo(0, 0.055, -w * 0.72, 0.12); g.bezierCurveTo(-w * 1.1, 0.36, -w * 0.42, 0.82, 0, 1); g.closePath(); }
        body(0.158, 0); g.fillStyle = tint('cueTree'); g.fill();
        g.save(); body(0.158, 0); g.clip(); g.fillStyle = tint('cueTreeLight');
        g.beginPath(); g.moveTo(0, 1.02); g.bezierCurveTo(0.03, 0.8, 0.0, 0.62, 0.045, 0.5); g.bezierCurveTo(0.0, 0.42, 0.075, 0.3, 0.035, 0.05); g.lineTo(0.2, 0.05); g.lineTo(0.2, 1.02); g.closePath(); g.fill(); g.restore();
        body(0.158, 0); g.strokeStyle = tint('cueInk'); g.lineWidth = L; g.stroke();
      }
    };
    var RIDGE = {
      'peak-far': [[-1, 0], [-0.72, 0.3], [-0.5, 0.46], [-0.33, 0.72], [-0.08, 1], [0.12, 0.8], [0.27, 0.66], [0.5, 0.42], [0.74, 0.27], [1, 0]],
      'peak-mid': [[-1, 0], [-0.7, 0.27], [-0.48, 0.57], [-0.3, 0.63], [0.05, 1], [0.24, 0.76], [0.44, 0.6], [0.7, 0.24], [1, 0]],
      'peak-near': [[-1, 0], [-0.74, 0.32], [-0.52, 0.5], [-0.24, 0.83], [-0.02, 1], [0.2, 0.74], [0.42, 0.62], [0.7, 0.3], [1, 0]]
    };
    // the whole picture, with each cue as far on as k says
    return function (cv, k) {
      var S = cv.width / PIC.w;
      g = cv.getContext('2d');
      g.setTransform(S, 0, 0, -S, cv.width / 2, cv.height);
      g.lineJoin = 'round'; haze = 0;
      g.fillStyle = tint('cueSky'); g.fillRect(-8, 0, 16, 9);
      ground(k); veil(k);
      function put(x, y, h, far, fn) { g.save(); g.translate(x, y); g.scale(h, h); haze = far * k.clarity; fn(); haze = 0; g.restore(); }
      function thing(id) {
        var t = THINGS.filter(function (q) { return q.id === id; })[0], w = t.w / t.h;
        put(lerp(t.x[0], t.x[1], k.interposition), t.y, t.h, t.haze, function () { if (RIDGE[id]) draw.peak(w, RIDGE[id]); else draw[id](w); });
      }
      function tree(i) { var t = TREES[i]; put(t.x, t.y, lerp(SAME, t.h, k.size), t.haze, draw.tree); }
      ['peak-far', 'peak-mid', 'peak-near'].forEach(thing);
      tree(3); thing('temple'); tree(2); thing('arch'); tree(1); thing('traveler'); tree(0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      return cv;
    };
  }
  /* The Traveler for the painting, drawn once from her statue (traveler.js) as seen from behind, with no perspective: the nearest surface at
     each pixel, in three flat tones of its color by the painting's light (from the upper right, as on the trees and the peaks), gold where
     a piece of the cloth ends, ink where one piece passes in front of another and round her, and the diamonds down her cape.
     Returns { painted, hazed (the same shape in the haze's color), w (the width of both), edge (the margin round her) }, in units of her height */
  var HER = { px: 690, edge: 0.012, light: [0.66, 0.5, 0.56], tones: [0.74, 1, 1.34], step: 0.02, hem: 0.03, line: 0.006, legs: [0.5, 0.1], hood: 1.4, diamonds: [1.08, 0.62, 6] };   // metres, but px (her height in pixels), edge and line (shares of it); legs: below this height and nearer the front than this; hood: above this; diamonds: the top one's height, the lowest's, how many
  var herDrawn = null;
  function herPicture(pal) {
    if (herDrawn) return herDrawn;
    var THREE = window.THREE, geo = M.traveler.statue(THREE, pal), P = geo.attributes.position.array, N = geo.attributes.normal.array;
    geo.computeBoundingBox();
    var box = geo.boundingBox, k = HER.px / (box.max.y - box.min.y), m = Math.ceil(HER.edge * HER.px), W = Math.ceil((box.max.x - box.min.x) * k) + 2 * m, H = HER.px + 2 * m;
    var far = new Float32Array(W * H).fill(-9), lit = new Float32Array(W * H), L = HER.light, i, x, y, q;
    function X(v) { return (v - box.min.x) * k + m; }
    function Y(v) { return (box.max.y - v) * k + m; }
    function high(row) { return box.max.y - (row + 0.5 - m) / k; }   // a row's height, metres
    for (i = 0; i < P.length; i += 9) {
      var ax = X(P[i]), ay = Y(P[i + 1]), bx = X(P[i + 3]), by = Y(P[i + 4]), cx = X(P[i + 6]), cy = Y(P[i + 7]), d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(d) < 1e-9 || N[i + 2] + N[i + 5] + N[i + 8] < -0.3) continue;   // (she faces -z: what faces the front is out of sight)
      for (y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= Math.min(H - 1, Math.max(ay, by, cy)); y++) for (x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(W - 1, Math.max(ax, bx, cx)); x++) {
        var u = ((by - cy) * (x + 0.5 - cx) + (cx - bx) * (y + 0.5 - cy)) / d, v = ((cy - ay) * (x + 0.5 - cx) + (ax - cx) * (y + 0.5 - cy)) / d, w = 1 - u - v;
        if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        var z = u * P[i + 2] + v * P[i + 5] + w * P[i + 8]; q = y * W + x;
        if (z <= far[q]) continue;
        far[q] = z; lit[q] = [0, 1, 2].reduce(function (s, c) { return s + L[c] * (u * N[i + c] + v * N[i + 3 + c] + w * N[i + 6 + c]); }, 0);
      }
    }
    geo.dispose();
    function rgb(name) { var c = pal[name].clone().convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; }
    var C = { robe: rgb('robe'), cape: rgb('robeCape'), gold: rgb('robeGold'), legs: rgb('legs'), ink: rgb('cueInk') };
    function sheet() { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; }
    var flat = sheet(), g = flat.getContext('2d'), img = g.createImageData(W, H), reach = Math.max(1, Math.round(HER.line * HER.px / 2)), hem = Math.round(HER.hem * k);
    for (x = 0; x < W; x++) {
      var ends = 1e9, piece = 'robe';   // up this column: the row where the piece of cloth it's on ends, and what it is
      for (y = H - 1; y >= 0; y--) {
        q = y * W + x; if (far[q] < -8) { ends = 1e9; continue; }
        var h = high(y), leg = h < HER.legs[0] && far[q] < HER.legs[1], under = y + 1 < H ? far[q + W] : -9;
        if (!leg && h < HER.hood && far[q] - under > HER.step) { ends = y; piece = far[q] > 0.17 ? 'cape' : 'robe'; }
        var c = leg ? C.legs : h < 1 && ends - y < hem ? C.gold : h > HER.hood ? C.robe : h > 1.15 ? C.cape : C[piece], t = HER.tones[lit[q] > 0.74 ? 2 : lit[q] > 0.3 ? 1 : 0];
        for (i = -reach; i <= reach; i++) {   // ink on the farther of two surfaces, beside where the nearer one ends
          var s0 = far[q + i], s1 = y + i >= 0 && y + i < H ? far[q + i * W] : -9;
          if (Math.max(s0, s1) - far[q] > 2 * HER.step && h < HER.hood + 0.05) { c = C.ink; t = 1; break; }
        }
        for (i = 0; i < 3; i++) img.data[q * 4 + i] = Math.min(255, c[i] * t);
        img.data[q * 4 + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = '#' + pal.robeMotif.getHexString();
    for (i = 0; i < HER.diamonds[2]; i++) { var r = 0.021 * k, dy = Y(HER.diamonds[0] + (HER.diamonds[1] - HER.diamonds[0]) * i / (HER.diamonds[2] - 1)), dx = X(0); g.beginPath(); g.moveTo(dx, dy - 1.5 * r); g.lineTo(dx + r, dy); g.lineTo(dx, dy + 1.5 * r); g.lineTo(dx - r, dy); g.closePath(); g.fill(); }
    // the same shape in one color, and the ink round her: her shape in ink, a little way out every way, with her on top
    function shape(of, name) { var cv = sheet(), q = cv.getContext('2d'); q.drawImage(of, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#' + pal[name].getHexString(); q.fillRect(0, 0, W, H); return cv; }
    var painted = sheet(), o = painted.getContext('2d'), ink = shape(flat, 'cueInk');
    for (i = 0; i < 24; i++) o.drawImage(ink, Math.cos(i / 12 * Math.PI) * m * 0.75, Math.sin(i / 12 * Math.PI) * m * 0.75);
    o.drawImage(flat, 0, 0);
    herDrawn = { painted: painted, hazed: shape(painted, 'cueHaze'), w: W / HER.px, edge: m / HER.px };
    return herDrawn;
  }
  function every(v) { var k = {}; CUES.forEach(function (c) { k[c.id] = v; }); return k; }
  function canvas(px) { var cv = document.createElement('canvas'); cv.width = PIC.w * px; cv.height = PIC.h * px; return cv; }

  /* a framed board in the space's units (one unit is one of the picture's): its frame, as one mesh coloured by vertex, by the way each face points */
  var FRAME = { w: 0.42, d: 0.42, lip: 0.14 };
  function frameGeometry(THREE, pal, S) {
    var W = PIC.w / 2, H = PIC.h / 2, w = FRAME.w, d = FRAME.d, lip = FRAME.lip, pos = [], col = [];
    var tone = { face: pal.cueFrame, up: pal.cueFrameLight, down: pal.cueFrameDark, side: pal.cueFrameDark };
    function quad(a, b, c, e, t) { [a, b, c, a, c, e].forEach(function (p) { pos.push(p[0] * S, p[1] * S, p[2] * S); col.push(tone[t].r, tone[t].g, tone[t].b); }); }
    // four mitred bars: the face, a lip sloping in to the picture, the outer edge
    [[1, 0, W, H], [0, 1, H, W], [-1, 0, W, H], [0, -1, H, W]].forEach(function (n, i) {
      var tx = -n[1], ty = n[0], near = n[2], len = n[3], inner = i === 1 || i === 0 ? 'down' : 'up';
      function p(out, along, z) { return [n[0] * out + tx * along, n[1] * out + ty * along, z]; }
      var o = near + w, a = len + w, m = near + lip, b = len + lip;
      quad(p(o, -a, lip), p(o, a, lip), p(m, b, lip), p(m, -b, lip), 'face');
      quad(p(m, -b, lip), p(m, b, lip), p(near, len, 0), p(near, -len, 0), inner);
      quad(p(o, -a, lip - d), p(o, a, lip - d), p(o, a, lip), p(o, -a, lip), i === 1 ? 'up' : 'side');
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return geo;
  }
  function texture(THREE, cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

  // See it: the frame whole between the buttons along the top and the controls, with a little wall round it
  // (up: how far over its middle the eye is, so that it stands under those buttons; down: on a stage taller than it's wide the eye is that far
  // below its middle, so that the open switches leave the picture in sight)
  var VIEW = { z: 26, fov: 29, hfov: 40, up: 0.72, down: 3 };

  M.exhibit({
    id: 'depth-cues',
    title: 'Depth cue switchboard',
    fox: 'There’s a painting with switches under it. Try them one at a time.',
    room: 'depth',
    kind: 'pedestal',
    slot: { bay: 2, side: 'right' },
    terms: ['monocular-depth-cues', 'relative-clarity', 'relative-size', 'texture-gradient', 'linear-perspective', 'interposition'],
    ced: ['2.1.B.2'],
    cues: { list: CUES, trees: TREES, same: SAME, things: THINGS, horizon: HZ, pic: PIC, covers: covers, boxes: boxes },   // for scripted checks
    card: {
      start: { text: 'Five clues give this painting its depth. Switch them off one at a time and see what’s left.' },
      why: 'A painting is flat. Your brain works out the depth from clues like these, called **monocular depth cues** because they work with just one eye. Take all five away and only a pattern is left.',
      more: '**Relative clarity:** hazy things look farther away than sharp ones.\n\n**Relative size:** of things you take to be equally big, the smaller one looks farther away.\n\n**Texture gradient:** grass and paving look farther away as they get finer.\n\n**Linear perspective:** a road’s edges seem to come together as it runs away from you.\n\n**Interposition:** what covers part of something else looks closer.',
      then: { title: 'One at a time', text: 'Switch on just one cue. Which adds the most depth by itself? Then close one eye: the painting looks just as deep.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 0, VIEW.z], look: [0, 0, 0], fov: VIEW.fov, hfov: VIEW.hfov }
    ],

    // the small model: the framed picture as a card on the pedestal, leaning back a little (one mesh, lit by the hall)
    build: function (ctx) {
      var THREE = ctx.THREE, W = 0.92, S = W / PIC.w, F = 0.6, cv = canvas(40), full = document.createElement('canvas'), m = F * 40;
      painter(ctx.pal)(cv, every(1));
      full.width = cv.width + 2 * m; full.height = cv.height + 2 * m;
      var g = full.getContext('2d');
      g.fillStyle = '#' + ctx.pal.cueFrame.getHexString(); g.fillRect(0, 0, full.width, full.height);
      g.fillStyle = '#' + ctx.pal.cueFrameDark.getHexString(); g.fillRect(m - 5, m - 5, cv.width + 10, cv.height + 10);
      g.drawImage(cv, m, m);
      var w = (PIC.w + 2 * F) * S, h = (PIC.h + 2 * F) * S, geo = new THREE.PlaneGeometry(w, h);
      geo.translate(0, h / 2, 0);
      var card = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texture(THREE, full), side: THREE.DoubleSide }));
      card.name = 'depth-cues-model'; card.receiveShadow = true; card.rotation.x = -0.12;
      ctx.kit.place(card);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, C = M.controls;
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      var paint = painter(pal), cv = canvas(PIC.px), k = every(1), want = every(1), speed = every(0), wait = every(0), dirty = false;
      paint(cv, k);
      var tex = texture(THREE, cv);
      var board = new THREE.Mesh(new THREE.PlaneGeometry(PIC.w, PIC.h), flat({ map: tex }));
      board.name = 'depth-cues-picture';
      var frame = new THREE.Mesh(frameGeometry(THREE, pal, 1), flat({ vertexColors: true }));
      frame.name = 'depth-cues-frame';
      var wall = new THREE.Mesh(new THREE.PlaneGeometry(1200, 400), flat({ color: pal.cueWall }));
      wall.position.z = FRAME.lip - FRAME.d; wall.name = 'depth-cues-wall';
      sc.add(wall, board, frame);
      sc.background = pal.cueWall;   // (the wall goes on past the camera's far plane)

      var ui = null, off = 0;   // off: for how many seconds all five have been off
      function count() { return CUES.filter(function (c) { return want[c.id]; }).length; }
      function read() {
        if (!ui) return;
        ui.switches.forEach(function (s) { s.el.setAttribute('aria-checked', want[s.id] ? 'true' : 'false'); });
        C.say(ui.opener, 'Cues: ' + count() + ' of ' + CUES.length);
        ui.all.textContent = count() ? 'All off' : 'All on';
      }
      function set(id, on, delay) {
        want[id] = on ? 1 : 0; wait[id] = delay || 0;
        if (sctx.reduced()) { k[id] = want[id]; speed[id] = 0; wait[id] = 0; dirty = true; }
      }
      function press(id) {
        set(id, !want[id]);
        var c = CUES.filter(function (q) { return q.id === id; })[0];
        sctx.announce(want[id] ? c.on : c.off);
        read();
      }
      function all(on) {
        var n = 0;
        CUES.forEach(function (c) { if (!!want[c.id] !== on) set(c.id, on, STAGGER * n++); });
        sctx.announce(on ? SAY.all : SAY.none);
        read();
      }
      function draw() { if (!dirty) return; dirty = false; paint(cv, k); tex.needsUpdate = true; }
      function step(dt) {   // each cue is a spring that comes to rest at its end without passing it
        CUES.forEach(function (c) {
          var id = c.id;
          if (wait[id] > 0) { wait[id] -= dt; if (wait[id] > 0) return; }
          var d = k[id] - want[id];
          if (!d && !speed[id]) return;
          var e = Math.exp(-PACE * dt), j = speed[id] + PACE * d;
          k[id] = want[id] + (d + j * dt) * e; speed[id] = (speed[id] - PACE * j * dt) * e;
          if (Math.abs(k[id] - want[id]) < 0.002 && Math.abs(speed[id]) < 0.02) { k[id] = want[id]; speed[id] = 0; }
          dirty = true;
        });
      }
      function reset() { CUES.forEach(function (c) { k[c.id] = want[c.id] = 1; speed[c.id] = wait[c.id] = 0; }); off = 0; dirty = true; draw(); }

      return {
        update: function (dt) {
          step(dt); draw();
          off = CUES.some(function (c) { return want[c.id] || k[c.id]; }) ? 0 : off + dt;
          if (off >= NONE && !sctx.guided()) { sctx.guide(false); sctx.finish(); }
        },
        camera: function (id, out) { out.eye.y = out.look.y = out.aspect < 1 ? -VIEW.down : VIEW.up; },
        controls: function (el) {
          ui = { switches: [] };
          function row(box) {   // the five switches
            CUES.forEach(function (c) {
              var b = document.createElement('button');
              b.type = 'button'; b.className = 'cue-switch'; b.setAttribute('role', 'switch');
              b.textContent = c.label;
              b.addEventListener('click', function () { press(c.id); });
              ui.switches.push({ id: c.id, el: b });
              box.appendChild(b);
            });
            return box;
          }
          function group(cls) { var d = document.createElement('div'); d.className = cls; return d; }
          var wide = row(group('cue-row when-wide'));
          wide.setAttribute('role', 'group'); wide.setAttribute('aria-label', 'Depth cues');
          ui.opener = C.opens('Depth cues', row(group('cue-row')));
          ui.opener.classList.add('when-narrow');
          ui.all = document.createElement('button');
          ui.all.type = 'button'; ui.all.className = 'btn alt cue-all';
          ui.all.addEventListener('click', function () { all(!count()); });
          [wide, ui.opener, ui.all].forEach(function (x) { el.appendChild(x); });
          read();
        },
        key: function (code) {
          var m = /^(?:Digit|Numpad)([0-5])$/.exec(code);
          if (!m) return false;
          if (m[1] === '0') all(!count()); else press(CUES[m[1] - 1].id);
          return true;
        },
        leave: function () { ui = null; reset(); },
        // for scripted checks: how far on each cue is, which are switched on, and what the picture shows
        set: function (o) { CUES.forEach(function (c) { if (c.id in o) { k[c.id] = o[c.id]; want[c.id] = o[c.id] ? 1 : 0; speed[c.id] = wait[c.id] = 0; } }); dirty = true; draw(); read(); },
        picture: function () { return cv; },
        debug: function () { return { k: Object.assign({}, k), want: Object.assign({}, want), covers: covers(k), off: off, size: [PIC.w, PIC.h], frame: FRAME.w }; }
      };
    }
  });
})();
