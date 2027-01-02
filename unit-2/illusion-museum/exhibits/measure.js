/* Exhibit: Measure the illusion (Light and Color's annex, the right nook, a pedestal). Format: registry.js, EXHIBIT and PUZZLES. A puzzle: four
   classic illusions, one after another (FIGURES). In each, two things look different and one of them can be changed: make them
   look equal, press Done, and see how far apart they really are.
   - The four: the Müller-Lyer illusion (one line, divided by an arrowhead you slide), the Ponzo illusion (two bars between converging lines), the
     Ebbinghaus illusion (two circles, among small circles and among large ones) and a checkerboard with a shadow (two
     squares, one in the light and one in the shade; the picture's arithmetic is that of exhibits/checker-shadow.js).
   - What is measured is a ratio, r: the thing you change over the one you match it to (for the squares, of their lightness, CIE L*, from 0
     black to 100 white). 1 is equal. The difference shown is |r − 1| as a percentage.
   - Done fades the rest of the figure away (FADE), then a copy of the thing to match slides onto the other or beside it, with what's left over in red.
     The line at the top of the picture, which otherwise asks for the match, says what was set, in words (engine/card.js). Try again starts the same figure
     once more; Next goes on, once a try was near enough. Both are off while they can't be used, so the controls never change size.
   - An illusion is done when a try is within WITHIN of equal; the puzzle is solved when all four are. The first try at each is
     kept between visits (sctx.keep()), with which are done, and More lists them beside what people usually do (usual). A figure's typical
     is a published value, a percentage with its source, or null for none: it then has the words alone.
   - A try starts well off to one side, and the next to the other (startAt()), and the slider's range is shifted each time (RANGES).
   - Controls: drag anywhere on the picture (the handle follows), the slider, or the arrow keys; Enter is Done, Try again or Next; the numbers choose a figure.
   - Everything is one canvas (PIC) on one mesh, unlit and not tone mapped, painted again only when something changes; the picture's ground
     runs on as the scene's background.
   - Under reduced motion the fades and the slide are at once.
   Colours: --art-measure-* and --art-checker-light, --art-checker-same (style.css). Where to change what: the figures, their words and their paint, FIGURES;
   sizes on the picture, in each paint(); how close counts, WITHIN. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var PIC = { w: 12.4, h: 9, px: 130 };             // the picture in its own units (0, 0 its middle, y up), and pixels to a unit
  var WITHIN = 0.05, STEP = 0.005;                  // how near equal counts; what an arrow key changes
  var LAST = 3;                                       // seconds the last picture's own result stands before the puzzle is solved
  var FADE = 0.7, SLIDE = 0.8, SWAP = [0.15, 0.35];   // seconds: the rest of the figure fading, the copy sliding, one figure going and the next coming
  var RANGES = [0, -0.12, 0.1, -0.05, 0.14];        // the slider's range is moved by one of these at each try
  var SPAN = [0.55, 1.6], START = [0.68, 1.42];     // the range (r), before it's moved, and where a try starts

  function pct(r) { return Math.round(Math.abs(r - 1) * 100); }
  function ease(k) { return k * k * (3 - 2 * k); }

  /* ---------- Lightness ---------- */
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function srgb(l) { l = Math.max(0, Math.min(1, l)); return Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
  function lightness(v) { var y = lin(v); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; }
  function grayFor(L) { var f = (L + 16) / 116; return srgb(L > 8 ? f * f * f : L / 903.3); }

  /* ---------- The checkerboard: a top seen from straight above, a round post on it and the post's shadow ---------- */
  var BOARD = { nx: 7, ny: 5, s: 1.24, post: { x: 6, y: 1, r: 1 }, dir: [-Math.SQRT1_2, Math.SQRT1_2], len: 4.6, soft: [0.05, 0.05], lit: { i: 2, j: 1 }, shaded: { i: 4, j: 2 } };   // places in squares, from the top left
  function litAt(x, y) {   // 0 in the shadow's core, 1 in the light
    var p = BOARD.post, px = x - p.x, py = y - p.y, t = Math.max(0, Math.min(BOARD.len, px * BOARD.dir[0] + py * BOARD.dir[1])), d = Math.hypot(px - BOARD.dir[0] * t, py - BOARD.dir[1] * t) - p.r, s = BOARD.soft[0] + BOARD.soft[1] * t;
    var k = Math.max(0, Math.min(1, (d + s) / (2 * s)));
    return k * k * (3 - 2 * k);
  }
  function boardCheck() {   // the square to match lies wholly in the light and the other wholly in the shadow's core
    function range(q) { var lo = 1, hi = 0; for (var a = 0; a <= 12; a++) for (var b = 0; b <= 12; b++) { var v = litAt(q.i + a / 12, q.j + b / 12); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; }
    return range(BOARD.lit)[0] === 1 && range(BOARD.shaded)[1] === 0 && (BOARD.lit.i + BOARD.lit.j) % 2 === 1 && (BOARD.shaded.i + BOARD.shaded.j) % 2 === 0;
  }
  function boardPicture(light, same, ink) {
    var px = 48, cv = document.createElement('canvas'); cv.width = BOARD.nx * px; cv.height = BOARD.ny * px;
    var g = cv.getContext('2d'), img = g.createImageData(cv.width, cv.height), d = img.data, aL = lin(light), aD = lin(same), shade = aD / aL;
    for (var y = 0; y < cv.height; y++) for (var x = 0; x < cv.width; x++) {
      var X = (x + 0.5) / px, Y = (y + 0.5) / px, a = (Math.floor(X) + Math.floor(Y)) % 2 ? aD : aL, k = litAt(X, Y), v = srgb(a * (shade + (1 - shade) * k)), o = (y * cv.width + x) * 4;
      d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return cv;
  }

  /* ---------- The figures. paint(g, C, r, c, k): the setting, how much of the rest of the figure shows (1 to 0), how far the copy has slid (0 to 1);
     follow(dx, dy, r): the setting after a drag of that much on the picture ---------- */
  function line(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function disc(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); }
  function handle(g, C, x, y, up) {   // a round grip with an arrowhead each way
    g.fillStyle = C.mark; disc(g, x, y, 0.27); g.fill();
    g.save(); g.translate(x, y); if (up) g.rotate(Math.PI / 2); g.fillStyle = C.paper;
    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(s * 0.19, 0); g.lineTo(s * 0.06, 0.1); g.lineTo(s * 0.06, -0.1); g.closePath(); g.fill(); });
    g.restore();
  }
  function fins(g, x, y, way, size, slope) { var a = slope * D2R; [-1, 1].forEach(function (s) { line(g, x, y, x + way * Math.cos(a) * size, y + s * Math.sin(a) * size); }); }
  var ML = { half: 4.7, fin: 1.25, slope: 40, y: 0.5 };
  function mlMid(r) { return -ML.half + 2 * ML.half * r / (1 + r); }   // where the arrowhead divides the line, so that left is r times right
  var PZ = { bar: 3.3, y0: -2.5, y1: 1.75, foot: 4.6, top: 0.95 };
  var EB = { r: 0.82, x0: -3.35, x1: 2.35, small: 0.27, large: 1.12, near: 0.18, far: 0.55 };
  var FIGURES = [
    {
      id: 'muller-lyer', name: 'Müller-Lyer', ask: 'Make the two halves of the line look equally long.', short: ['the left half', 'longer', 'shorter'], control: 'Where the middle arrowhead is',
      set: function (r) { return pct(r) === 0 ? 'You made the two halves equal.' : 'You made the left half ' + pct(r) + '% ' + (r > 1 ? 'longer' : 'shorter') + ' than the right one.'; },
      usual: 'Most people make the left half longer than the right one, so the half between arrowheads must look shorter than it is.', typical: { percent: 33, source: 'Axelrod and others, 2017' },
      why: 'The arrowheads change how long a line looks. One explanation is that they look like corners: the edge of a box pointing at you, or the far corner of a room. Your brain allows for distance, and sees the line that seems to be in a far corner as longer.',
      follow: function (dx, dy, r) { var m = Math.max(-ML.half * 0.6, Math.min(ML.half * 0.6, mlMid(r) + dx)); return (m + ML.half) / (ML.half - m); },
      paint: function (g, C, r, c, k) {
        var m = mlMid(r), H = ML.half, y = ML.y, right = H - m, left = m + H;
        g.strokeStyle = C.ink; g.lineWidth = 0.075; g.lineCap = 'round'; line(g, -H, y, H, y);
        g.globalAlpha *= c; fins(g, -H, y, 1, ML.fin, ML.slope); fins(g, m, y, -1, ML.fin, ML.slope); fins(g, H, y, 1, ML.fin, ML.slope); handle(g, C, m, y - 1.55); g.lineWidth = 0.03; g.strokeStyle = C.mark; line(g, m, y - 0.25, m, y - 1.25);
        g.globalAlpha /= Math.max(c, 1e-9); if (c === 0) g.globalAlpha = g.base;
        if (c < 1) { var a = g.globalAlpha; g.globalAlpha = a * (1 - c); g.strokeStyle = C.ink; g.lineWidth = 0.05; [-H, m, H].forEach(function (x) { line(g, x, y - 0.28, x, y + 0.28); }); g.globalAlpha = a; }
        if (k > 0) {   // the right half, under the left one, from the same end
          var e = ease(k), a0 = g.globalAlpha, yy = y - 0.8 * e, x0 = m + (-H - m) * e, lo = -H + Math.min(left, right), hi = -H + Math.max(left, right);
          g.globalAlpha = a0 * Math.min(1, k * 4); g.lineWidth = 0.075; g.strokeStyle = C.copy; line(g, x0, yy, x0 + right, yy);
          if (k === 1 && hi - lo > 0.02) { g.strokeStyle = C.mark; g.lineWidth = 0.13; g.lineCap = 'butt'; line(g, lo, left > right ? y : yy, hi, left > right ? y : yy); }
          g.globalAlpha = a0;
        }
      }
    },
    {
      id: 'ponzo', name: 'Ponzo', ask: 'Make the two black bars look equally long.', short: ['the top bar', 'longer', 'shorter'], control: 'How long the top bar is',
      set: function (r) { return pct(r) === 0 ? 'You made the two bars equal.' : 'You made the top bar ' + pct(r) + '% ' + (r > 1 ? 'longer' : 'shorter') + ' than the bottom one.'; },
      usual: 'Most people make the top bar shorter than the bottom one, so it must look longer than it is.', typical: { percent: 10, source: 'Axelrod and others, 2017' },
      why: 'Lines that come together look like a road or a railroad track running away from you (linear perspective), so the top bar seems farther off. Something farther off that takes up as much room in the picture has to be bigger, and that’s how you see it.',
      follow: function (dx, dy, r) { return r + 2 * dx / PZ.bar; },
      paint: function (g, C, r, c, k) {
        var b = PZ.bar / 2, t = b * r, a0 = g.globalAlpha;
        g.globalAlpha = a0 * c; g.strokeStyle = C.ink; g.lineCap = 'round'; g.lineWidth = 0.11; [-1, 1].forEach(function (s) { line(g, s * PZ.foot, -4, s * PZ.top, 3.6); });
        g.strokeStyle = C.faint; g.lineWidth = 0.05; for (var n = 0; n < 11; n++) { var q = Math.pow(0.82, n), y = 4.75 - 8.4 * q; if (y > 3.5) break; var w = PZ.foot + (PZ.top - PZ.foot) * (y + 4) / 7.6; line(g, -w, y, w, y); }
        g.globalAlpha = a0; g.fillStyle = C.ink; g.fillRect(-b, PZ.y0 - 0.13, 2 * b, 0.26); g.fillRect(-t, PZ.y1 - 0.13, 2 * t, 0.26);
        g.globalAlpha = a0 * c; handle(g, C, t + 0.42, PZ.y1); g.globalAlpha = a0;
        if (k > 0) {   // the bottom bar, under the top one
          var e = ease(k), y2 = PZ.y0 + (PZ.y1 - 0.42 - PZ.y0) * e; g.fillStyle = C.copy; g.fillRect(-b, y2 - 0.13, 2 * b, 0.26);
          if (k === 1) { g.fillStyle = C.mark; var lo = Math.min(b, t), hi = Math.max(b, t), Y = t > b ? PZ.y1 : y2; [-hi, lo].forEach(function (x) { g.fillRect(x, Y - 0.13, hi - lo, 0.26); }); }
        }
      }
    },
    {
      id: 'ebbinghaus', name: 'Ebbinghaus', ask: 'Make the two orange circles look the same size.', short: ['the right circle', 'wider', 'narrower'], control: 'How big the right orange circle is',
      set: function (r) { return pct(r) === 0 ? 'You made the two circles equal.' : 'You made the right circle ' + pct(r) + '% ' + (r > 1 ? 'wider' : 'narrower') + ' than the left one.'; },
      usual: 'Most people make the right circle larger than the left one, so among large circles it must look smaller than it is.', typical: { percent: 25, source: 'Axelrod and others, 2017' },
      why: 'You judge a size against what’s next to it. Among small circles the orange one is the biggest thing there; among large ones it’s the smallest. Your brain takes its surroundings into account, and you can’t tell it not to.',
      follow: function (dx, dy, r) { return r + dx / EB.r; },
      paint: function (g, C, r, c, k) {
        var a0 = g.globalAlpha, n, a, d; g.globalAlpha = a0 * c; g.fillStyle = C.ring;
        for (n = 0; n < 8; n++) { a = n / 8 * 2 * Math.PI; d = EB.r + EB.near + EB.small; disc(g, EB.x0 + Math.cos(a) * d, 0.3 + Math.sin(a) * d, EB.small); g.fill(); }
        for (n = 0; n < 6; n++) { a = (n + 0.5) / 6 * 2 * Math.PI; d = EB.r + EB.far + EB.large; disc(g, EB.x1 + Math.cos(a) * d, 0.3 + Math.sin(a) * d, EB.large); g.fill(); }
        g.globalAlpha = a0; g.fillStyle = C.fruit; disc(g, EB.x0, 0.3, EB.r); g.fill(); disc(g, EB.x1, 0.3, EB.r * r); g.fill();
        g.globalAlpha = a0 * c; handle(g, C, EB.x1 + EB.r * r + 0.02, 0.3); g.globalAlpha = a0;
        if (k > 0) {   // the left circle, over the right one
          var x = EB.x0 + (EB.x1 - EB.x0) * ease(k), lo = Math.min(1, r) * EB.r, hi = Math.max(1, r) * EB.r;
          if (k === 1 && hi - lo > 0.01) { g.fillStyle = C.mark; g.beginPath(); g.arc(EB.x1, 0.3, hi, 0, 2 * Math.PI); g.arc(EB.x1, 0.3, lo, 0, 2 * Math.PI, true); g.fill(); }
          g.strokeStyle = C.ink; g.lineWidth = 0.055; disc(g, x, 0.3, EB.r); g.stroke();
        }
      }
    },
    {
      id: 'shadow', name: 'Checker shadow', gray: true, ask: 'Make the two marked squares look equally dark.', short: ['the shaded square', 'lighter', 'darker'], control: 'How light the square in the shadow is',
      set: function (r) { return pct(r) === 0 ? 'You made the two squares equal.' : 'You made the square in the shadow ' + pct(r) + '% ' + (r > 1 ? 'lighter' : 'darker') + ' than the other one.'; },
      usual: 'Most people make the square in the shadow darker than the other one, so in the shadow it must look lighter than it is.', typical: null,
      why: 'A square in a shadow sends less light to your eye than the same square in the open. Your brain allows for the shadow, so that a light square goes on looking light (perceptual constancy). It does it even when you’re asked about the light on the screen.',
      follow: function (dx, dy, r) { return r + dy / 5; },
      paint: function (g, C, r, c, k) {
        var a0 = g.globalAlpha, S = BOARD.s, x0 = -BOARD.nx * S / 2, y0 = BOARD.ny * S / 2 + 0.25, L = lightness(C.same), v = grayFor(Math.max(0, Math.min(100, L * r))), A = BOARD.lit, B = BOARD.shaded;
        function at(q) { return [x0 + q.i * S, y0 - (q.j + 1) * S]; }
        g.globalAlpha = a0 * c; g.save(); g.translate(x0, y0); g.scale(1, -1); g.imageSmoothingEnabled = true; g.fillStyle = C.edge; g.fillRect(-0.18, -0.18, BOARD.nx * S + 0.36, BOARD.ny * S + 0.36); g.drawImage(C.board, 0, 0, BOARD.nx * S, BOARD.ny * S); g.restore();
        var p = BOARD.post, X = x0 + p.x * S, Y = y0 - p.y * S; g.fillStyle = C.postSide; disc(g, X, Y, p.r * S); g.fill(); g.fillStyle = C.post; disc(g, X - 0.05, Y + 0.05, p.r * S * 0.9); g.fill(); g.fillStyle = C.postSide; disc(g, X, Y, p.r * S * 0.62); g.fill(); g.fillStyle = C.post; disc(g, X - 0.04, Y + 0.04, p.r * S * 0.55); g.fill();
        g.globalAlpha = a0;
        var a = at(A), b = at(B), e = ease(k), ax = a[0] + (b[0] - S - a[0]) * e, ay = a[1] + (b[1] - a[1]) * e;   // the one in the light slides up against the other
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(b[0], b[1], S, S);
        g.fillStyle = 'rgb(' + C.same + ',' + C.same + ',' + C.same + ')'; g.fillRect(ax, ay, S, S);
        g.globalAlpha = a0 * c; g.strokeStyle = C.mark; g.lineWidth = 0.07; g.lineCap = 'butt';
        [a, b].forEach(function (q) { [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (n) { var cx = q[0] + n[0] * S, cy = q[1] + n[1] * S, sx = n[0] ? -1 : 1, sy = n[1] ? -1 : 1; g.beginPath(); g.moveTo(cx + sx * 0.3, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + sy * 0.3); g.stroke(); }); });
        handle(g, C, b[0] + S / 2, b[1] - 0.42, true); g.globalAlpha = a0;
      }
    }
  ];

  function colours(pal) {
    function css(c) { return '#' + c.getHexString(); }
    function level(c) { return Math.round(c.clone().convertLinearToSRGB().r * 255); }
    var same = level(pal.checkerSame);
    return { paper: css(pal.measurePaper), gray: css(pal.measureGray), ink: css(pal.measureInk), faint: css(pal.measureFaint), mark: css(pal.measureMark), copy: css(pal.measureCopy), ring: css(pal.measureRing), fruit: css(pal.measureCircle),
      edge: css(pal.checkerFrame), post: css(pal.checkerDrum), postSide: css(pal.measurePost), same: same, board: boardPicture(level(pal.checkerLight), same) };
  }
  // the whole picture: figure f at setting r, in amounts from 0 to 1
  function paintPicture(cv, C, f, r, c, k, shown) {
    var g = cv.getContext('2d'), S = cv.width / PIC.w;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = f.gray ? C.gray : C.paper; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(S, 0, 0, -S, cv.width / 2, cv.height / 2); g.lineJoin = 'miter'; g.globalAlpha = g.base = shown;
    f.paint(g, C, r, c, k); g.globalAlpha = 1;
  }
  function canvas(px) { var cv = document.createElement('canvas'); cv.width = Math.round(PIC.w * px); cv.height = Math.round(PIC.h * px); return cv; }
  function texture(THREE, cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

  // what the line says of a try, in few words
  function brief(f, r) { return pct(r) === 0 ? 'You set them exactly equal.' : 'You set ' + f.short[0] + ' ' + pct(r) + '% ' + f.short[r > 1 ? 1 : 2] + '.'; }
  var first = {};   // each figure's first try, a ratio, once made: for more()
  function usual(f) { return f.usual + (f.typical ? ' In one study the difference was about ' + f.typical.percent + '% on average (' + f.typical.source + ').' : ''); }
  function more() {
    var out = [];
    FIGURES.forEach(function (f) { out.push(f.name + '. ' + f.why + '\n\n' + (first[f.id] ? 'Your first try: ' + f.set(first[f.id]) + ' ' : '') + usual(f)); });
    out.push('How strong an illusion is depends on how it’s drawn, and the pictures in that study weren’t drawn exactly like these.');
    return out.join('\n\n');
  }

  var EYE = 30;
  M.exhibit({
    id: 'measure',
    title: 'Measure the illusion',
    fox: 'You can find out how far your own eyes are off in one of the nooks. Have you measured yet?',
    room: 'light-and-color-annex',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    puzzle: true,
    terms: ['perceptual-constancy', 'linear-perspective', 'relative-size', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.B.3', '2.1.A.1', '2.1.A.3'],
    keeps: 'your first tries in Measure the illusion',
    figures: FIGURES, within: WITHIN,   // for scripted checks
    card: {
      start: { text: 'In each picture, make the two things look equal, then press Done. Go by what you see.',
        keys: 'Drag, use the slider, or press the left and right arrow keys.', touch: 'Drag anywhere on the picture.' },
      why: 'The difference you ended up with is how big each illusion is for you. It isn’t a mistake. It shows how much your brain changed what your eyes sent, going by everything around the thing you were looking at. That’s **top-down processing**.',
      more: more,
      then: { title: 'Do one again', text: 'Match one again without thinking about last time. Do you stop in the same place?' }
    },
    views: [{ id: 'see', label: 'See it', eye: [0, 0, EYE], look: [0, 0, 0], fov: 18 }],

    // the small model: the first figure on a card, leaning back a little (one mesh, lit by the hall)
    build: function (ctx) {
      var THREE = ctx.THREE, cv = canvas(40), W = 0.74, H = W * PIC.h / PIC.w, C = colours(ctx.pal);
      paintPicture(cv, C, FIGURES[0], 1, 1, 0, 1);
      var g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = C.ink; g.lineWidth = 14; g.strokeRect(0, 0, cv.width, cv.height);
      var geo = new THREE.PlaneGeometry(W, H); geo.translate(0, H / 2, 0);
      var card = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texture(THREE, cv), side: THREE.DoubleSide }));
      card.name = 'measure-model'; card.receiveShadow = true; card.rotation.x = -0.12; ctx.kit.place(card);
    },

    space: function (sctx) {
      if (!boardCheck()) throw new Error('measure: a marked square lies across the shadow’s edge');
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, C = colours(pal), cv = canvas(PIC.px), tex = texture(THREE, cv);
      var mat = new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }), board = new THREE.Mesh(new THREE.PlaneGeometry(PIC.w, PIC.h), mat); board.name = 'measure-picture'; sc.add(board);
      var kept = sctx.kept() || {}, done = {}, tries = {}, k, f0;
      first = {};
      FIGURES.forEach(function (f) {
        var v = kept.first && kept.first[f.id]; if (typeof v === 'number' && v > 0.2 && v < 3) first[f.id] = v;
        done[f.id] = sctx.isSolved() || !!(kept.done && kept.done.indexOf(f.id) >= 0 && first[f.id]); tries[f.id] = first[f.id] ? 1 : 0;
      });
      var cur = 0, r = 1, range = SPAN, phase = 'set', c = 1, shown = 1, next = -1, dirty = true, unit = 50, ui = null, begun = false, last = '', wait = null;   // phase: "set", then "fade", "slide" and "shown" after Done; begun: its card has been read; last: the line at the top; wait: seconds until it's solved, all four being finished
      for (f0 = 0; f0 < FIGURES.length - 1 && done[FIGURES[f0].id]; f0++); if (done[FIGURES[f0].id]) f0 = 0;
      function fig() { return FIGURES[cur]; }
      function clamp(v) { return Math.max(range[0], Math.min(range[1], v)); }
      function startAt() {   // a new try at this figure
        var n = cur + tries[fig().id], d = RANGES[(cur * 2 + tries[fig().id] * 3) % RANGES.length];
        range = [SPAN[0] + d, SPAN[1] + d]; r = clamp(START[n % 2] + d * 0.4); phase = 'set'; c = 1; k = 0; dirty = true;
      }
      function keep() { var d = FIGURES.map(function (f) { return f.id; }).filter(function (id) { return done[id]; }); if (Object.keys(first).length) sctx.keep({ first: Object.assign({}, first), done: d }); }
      function set(v) { if (phase !== 'set' || next >= 0) return; v = clamp(v); if (v !== r) { r = v; dirty = true; read(); } }
      function finish() {
        if (phase !== 'set' || next >= 0) return;
        var f = fig(); if (Math.abs(r - 1) < STEP / 2) r = 1;
        if (!first[f.id]) first[f.id] = r;
        tries[f.id]++; if (Math.abs(r - 1) <= WITHIN + 1e-9) done[f.id] = true;
        keep(); phase = 'fade'; dirty = true;
        if (sctx.reduced()) { c = 0; k = 1; phase = 'shown'; }
        read();
        if (!sctx.isSolved() && FIGURES.every(function (q) { return done[q.id]; })) { wait = LAST; sctx.rest(true); }
      }
      function go(i) {
        if (i === cur && next < 0 && phase === 'set') return;
        if (sctx.reduced()) { cur = i; next = -1; shown = 1; startAt(); read(); return; }
        next = i; read();
      }
      function again() { go(cur); }
      function following() { for (var n = 1; n <= FIGURES.length; n++) { var i = (cur + n) % FIGURES.length; if (!done[FIGURES[i].id]) return i; } return (cur + 1) % FIGURES.length; }
      function act() { if (phase === 'set') finish(); else if (done[fig().id]) go(following()); else again(); }   // (Enter)
      function read() {
        if (!ui) return;
        var i = next >= 0 ? next : cur, f = FIGURES[i], open = phase === 'set' || next >= 0, ok = done[f.id];
        ui.tabs.forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); b.setAttribute('aria-label', FIGURES[n].name + (done[FIGURES[n].id] ? ', finished' : '')); b.title = FIGURES[n].name; b.classList.toggle('is-done', done[FIGURES[n].id]); });
        ui.slider.min = range[0]; ui.slider.max = range[1]; ui.slider.value = r; ui.slider.disabled = !open; ui.slider.setAttribute('aria-label', f.control);
        ui.slider.setAttribute('aria-valuetext', Math.round((r - range[0]) / (range[1] - range[0]) * 100) + ' of 100');
        ui.done.textContent = open ? 'Done' : 'Next'; ui.done.disabled = !open && !ok; ui.again.disabled = open;
        if (!ok && !open && document.activeElement === document.body) ui.again.focus({ preventScroll: true });   // (the keyboard was on Done)
        var s = open ? f.ask : brief(f, r) + (ok ? '' : ' Get within ' + Math.round(WITHIN * 100) + '% to finish this one.') + (tries[f.id] > 1 && first[f.id] ? ' First try: ' + pct(first[f.id]) + '%.' : '');
        if (begun && s !== last) { last = s; sctx.line(s); }
      }
      function draw() { if (!dirty) return; dirty = false; paintPicture(cv, C, fig(), r, ease(c), k, shown); tex.needsUpdate = true; sc.background = fig().gray ? pal.measureGray : pal.measurePaper; }
      cur = f0; startAt(); draw();

      return {
        update: function (dt) {
          if (!begun) { begun = true; read(); }
          if (next >= 0) { shown = Math.max(0, shown - dt / SWAP[0]); dirty = true; if (shown === 0) { cur = next; next = -1; startAt(); read(); } }
          else if (shown < 1) { shown = Math.min(1, shown + dt / SWAP[1]); dirty = true; }
          else if (phase === 'fade') { c = Math.max(0, c - dt / FADE); dirty = true; if (c === 0) phase = 'slide'; }
          else if (phase === 'slide') { k = Math.min(1, k + dt / SLIDE); dirty = true; if (k === 1) phase = 'shown'; }
          draw();
          if (wait != null && (wait -= dt) <= 0) { wait = null; sctx.solve(); }
        },
        // the whole picture above the controls, on any stage, and a little below the middle, clear of the line at the top
        camera: function (id, out) {
          var h = Math.max(PIC.h / out.share, PIC.w / out.aspect) * 1.0; out.fov = 2 * Math.atan(h / 2 / EYE) / D2R; unit = document.getElementById('view') ? document.getElementById('view').clientHeight / h : 50;   // pixels to a unit
          out.eye.y = out.look.y = out.aspect < 1 ? 1.5 : 0.4;
        },
        drag: function (dx, dy) { set(fig().follow(dx / unit, -dy / unit, r)); },
        controls: function (el) {
          ui = { tabs: [] };
          var seg = document.createElement('div'); seg.className = 'segmented measure-tabs'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Illusion');
          FIGURES.forEach(function (f, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = String(i + 1); b.addEventListener('click', function () { go(i); }); ui.tabs.push(b); seg.appendChild(b); });
          var lab = document.createElement('label'); lab.className = 'view-range'; ui.slider = document.createElement('input'); ui.slider.type = 'range'; ui.slider.step = STEP; ui.slider.style.width = 'min(120px, 24vw)'; ui.slider.addEventListener('input', function () { set(+ui.slider.value); }); lab.appendChild(ui.slider);
          ui.done = document.createElement('button'); ui.done.type = 'button'; ui.done.className = 'btn measure-done'; ui.done.addEventListener('click', function () { if (phase === 'set') finish(); else go(following()); });
          ui.again = document.createElement('button'); ui.again.type = 'button'; ui.again.className = 'btn alt'; ui.again.textContent = 'Try again'; ui.again.addEventListener('click', again);
          ui.done.style.minWidth = ui.again.style.minWidth = '8em';
          var row = document.createElement('div'); row.className = 'view-free'; row.style.maxWidth = 'calc(100vw - 92px)';   // (on a phone: beside the light bulb)
          [seg, lab, ui.done, ui.again].forEach(function (n) { row.appendChild(n); });
          el.appendChild(row); begun = false; last = '';
          read();
        },
        key: function (code) {
          var m = /^(?:Digit|Numpad)([1-4])$/.exec(code), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[code];
          if (m) { go(m[1] - 1); return true; }
          if (d) { set(r + d * STEP); return true; }
          if (code === 'Enter' || code === 'NumpadEnter') { act(); return true; }
          return false;
        },
        solved: function () { read(); },
        leave: function () { if (wait != null) { wait = null; sctx.solve(); } ui = null; begun = false; last = ''; if (phase !== 'set' || next >= 0) { if (next >= 0) cur = next; else if (done[fig().id]) cur = following(); next = -1; shown = 1; startAt(); } draw(); },
        again: function () { first = {}; FIGURES.forEach(function (f) { done[f.id] = false; tries[f.id] = 0; }); sctx.keep({ first: {}, done: [] }); cur = 0; startAt(); draw(); },
        // for scripted checks: the state; put(r) puts the setting there, and bare(r) paints it without the rest of the figure (null: as it was)
        bare: function (v) { if (v == null) { dirty = true; draw(); return; } paintPicture(cv, C, fig(), v, 0, 0, 1); tex.needsUpdate = true; },
        put: function (v) { r = v; dirty = true; read(); draw(); },
        debug: function () { return { figure: fig().id, r: r, range: range.slice(), phase: next >= 0 ? 'going' : phase, context: c, slid: k, first: Object.assign({}, first), done: Object.keys(done).filter(function (id) { return done[id]; }), tries: Object.assign({}, tries), unit: unit, same: C.same, lightness: lightness(C.same), solved: sctx.isSolved(), said: last, ml: ML, pz: PZ, eb: EB, board: BOARD, pic: PIC }; }
      };
    }
  });
})();
