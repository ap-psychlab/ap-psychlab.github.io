/* Exhibit: The paintings (a puzzle; full size), in six of the rotunda's niches. Registers with APPSYCH_MUSEUM (format:
   registry.js, EXHIBIT and PUZZLES). Six paintings of one harbor. Two are exactly the same; in each of the others one or two
   things are different. Each has a ring of its own (rings), and its ring opens it alone.

   How it's solved: look at the two that match, one right after the other, and press "This matches the last one". Looking isn't
   enough by itself, so going round them in order solves nothing, and the two that match (PAIR) never stand side by side in
   the row of numbers. A wrong claim says only that something is different, never what or how much. Which two match is fixed.
   Between two paintings the picture goes gray for a moment (GAP), or a change would show as a flicker.
   After it's solved the placard explains, and Compare lays any two side by side with a ring round each thing that differs.

   Where they hang (AT): the free niches a Traveler can walk up to, numbered clockwise from the north. The one between Motion's
   arch and the garden's door stays bare, since the ruins lie in front of it. The niche of 5 is in the sun by day, so while a
   painting is open all six are shown in one even light (EVEN: paint.js, even), or that one would seem to differ. In the hall
   they take the light that falls on them, as the stone does.

   How it's made: the five different pictures are drawn once on one sheet (sheet(): a canvas of COLS by ROWS cells), with the
   frames' gold and the numbers' plates in the sixth cell. The pair shows the same cell, so it's the same to the pixel. The six
   paintings and their frames are one mesh with one material (paint.js). The gray gap and Compare are a few flat pieces held in front of
   the camera (rig), hidden unless they're needed.
   Where to change what: what differs, WHAT (its words, and where to ring it) and PICTURES (who has which); the scene, scene().
   A change must be found by a careful look and missed by a glance: nothing smaller than about a twentieth of the picture's height.
   In step with rooms/hub.js: the niches' bearings, their width (2.4 m), sill (1.2 m) and back (16.1 m out), and rooms/balcony.js: the
   balcony closes niches 1 and 2 at 6.1 m. debug() gives what scripted checks need. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.paint || !M.getRoom('hub')) return;
  var AT = [22.5, 67.5, 112.5, 157.5, 247.5, 292.5];                  // the niches' bearings, 1 to 6
  var RING = 12.3, BACK = 16.1, MID = 2.98;                           // how far out the rings are and the niches' backs; the paintings' middles above the floor (m)
  var W = 1.8, H = 2.34, BAR = 0.1, DEEP = 0.09;                      // a painting's size, its frame's width and depth (m)
  var CELL = [640, 832], COLS = 3, ROWS = 2, INSET = 3;               // the sheet's cells (px, as a painting's shape) and how much of a cell's edge is left out
  var GAP = { fade: 0.12, hold: 0.45 };                               // the gray between two paintings: its fade each way and how long it's fully gray (s)
  var GAIN = 1.5, FOV = 36, TOOLS = 54;                               // how strongly the paint answers the light; the views' lens (degrees); the height of the buttons along the top (px)
  var EVEN = { day: [0.72, 0.7, 0.655], night: [0.6, 0.635, 0.715] };   // the even light while one is open

  /* What can differ: the words Compare uses, and where it is in the picture: [middle x, middle y, half width, half height], in the
     cell's pixels, y down (a thing that has moved is ringed where it is in each) */
  var WHAT = {
    roof: { words: 'the roof', at: [497, 497, 108, 52] },
    trees: { words: 'the trees', at: [96, 594, 98, 118] },
    balloon: { words: 'the balloon', at: [300, 142, 72, 92], moved: [428, 176, 72, 92] },
    sail: { words: 'the sail', at: [322, 468, 66, 84] },
    tower: { words: 'the stripes', at: [128, 322, 48, 120] },
    pot: { words: 'the flowers', at: [548, 724, 68, 84] }
  };
  var PICTURES = [['roof', 'trees'], ['balloon'], [], ['sail'], ['tower', 'pot'], []], PAIR = [2, 5];   // what is different in each of the six, from the pair

  function frameAt(i) { return M.frame(AT[i]); }
  function P(i, u, v, y) { var q = frameAt(i).at(u, v); return [+q[0].toFixed(3), y, +q[1].toFixed(3)]; }
  function rings() { return AT.map(function (b, i) { return { at: P(i, RING, 0, 0), facing: b }; }); }
  var ALL = rings(), SHARD = { at: P(0, RING + 1.35, 0, 0) };

  /* ---- the scene: a harbor in the evening, on a cell of the sheet; has(what) says whether that thing is the other way ---- */
  function scene(g, C, has) {
    var w = CELL[0], h = CELL[1];
    function grad(x0, y0, x1, y1, stops) { var q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
    function poly(pts, fill) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); }
    function oval(x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
    function curve(d, fill) { g.fillStyle = fill; g.fill(new Path2D(d)); }
    function line(d, stroke, width) { g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = 'round'; g.stroke(new Path2D(d)); }
    var SEA = 430;
    // the sky, the sun and its glow, two long clouds
    g.fillStyle = grad(0, 0, 0, SEA, [[0, C.sky], [0.55, C.skyLow], [1, C.glow]]); g.fillRect(0, 0, w, SEA + 2);
    var sun = g.createRadialGradient(520, 372, 20, 520, 372, 230); sun.addColorStop(0, C.sun); sun.addColorStop(1, C.sun + '00');
    g.fillStyle = sun; g.fillRect(0, 0, w, SEA); oval(520, 372, 40, 40, C.sun);
    [[470, 66, 1.05], [84, 118, 0.8], [600, 262, 0.7]].forEach(function (c) {
      var x = c[0], y = c[1], s = c[2];
      g.globalAlpha = 0.85; oval(x, y, 84 * s, 17 * s, C.cloud); oval(x - 26 * s, y - 14 * s, 34 * s, 20 * s, C.cloud); oval(x + 24 * s, y - 18 * s, 40 * s, 25 * s, C.cloud); g.globalAlpha = 1;
    });
    // mountains, the far ones paler
    poly([[150, SEA], [236, 338], [296, 384], [372, 300], [452, 380], [512, 340], [640, 420], [640, SEA]], C.far);
    poly([[372, 300], [340, 334], [362, 330], [376, 344], [394, 326], [414, 342]], C.snow);
    poly([[230, SEA], [330, 392], [410, 412], [500, 384], [640, 410], [640, SEA]], C.near);
    // three birds
    [[206, 232, 1], [246, 212, 0.8], [250, 250, 0.7]].forEach(function (b) { var s = b[2]; g.save(); g.translate(b[0], b[1]); g.scale(s, s); line('M-20 -5Q-10 -14 0 0Q10 -14 20 -5', C.ink, 4); g.restore(); });
    // the balloon
    var B = has('balloon') ? WHAT.balloon.moved : WHAT.balloon.at;
    g.save(); g.translate(B[0], B[1] - 22);
    g.beginPath(); g.moveTo(0, 78); g.bezierCurveTo(-30, 44, -58, 26, -58, -8); g.arc(0, -8, 58, Math.PI, 0); g.bezierCurveTo(58, 26, 30, 44, 0, 78); g.closePath(); g.save(); g.clip();
    g.fillStyle = C.balloonA; g.fillRect(-60, -70, 120, 150); oval(0, 0, 38, 90, C.balloonB); oval(0, 0, 15, 90, C.balloonA);
    g.fillStyle = grad(-58, 0, 58, 0, [[0, C.shade + '00'], [0.6, C.shade + '10'], [1, C.shade + '60']]); g.fillRect(-60, -70, 120, 150); g.restore();
    line('M-9 66L-9 88M9 66L9 88', C.ink, 2); g.fillStyle = C.wood; g.fillRect(-13, 86, 26, 18); g.fillStyle = C.woodDark; g.fillRect(-13, 86, 26, 5); g.restore();
    // the sea: bands of light under the sun
    g.fillStyle = grad(0, SEA, 0, 640, [[0, C.seaLow], [0.35, C.sea], [1, C.seaDeep]]); g.fillRect(0, SEA, w, 230);
    [[520, 440, 60], [510, 454, 46], [530, 468, 34], [250, 458, 40], [214, 520, 52], [404, 560, 44], [262, 590, 60], [190, 474, 26], [420, 492, 30]].forEach(function (l, i) { g.globalAlpha = i < 3 ? 0.9 : 0.4; oval(l[0], l[1], l[2], 2.6, i < 3 ? C.sun : C.cloud); }); g.globalAlpha = 1;
    // the cliff and the lighthouse
    curve('M0 418C40 402 60 424 104 424C150 424 176 440 196 470C178 494 120 506 0 520Z', C.cliff); curve('M0 418C40 402 60 424 104 424C150 424 176 440 196 470C150 446 90 452 0 446Z', C.grass);
    var S0 = has('tower') ? C.stripe : C.white, S1 = has('tower') ? C.white : C.stripe;   // (its bands the other way round)
    poly([[104, 428], [114, 236], [144, 236], [154, 428]], S0);
    [[384, 428], [308, 346], [240, 276]].forEach(function (y) { function e(yy, s) { var k = (428 - yy) / 192; return s < 0 ? 104 + 10 * k : 154 - 10 * k; } poly([[e(y[1], -1), y[1]], [e(y[1], 1), y[1]], [e(y[0], 1), y[0]], [e(y[0], -1), y[0]]], S1); });
    poly([[129, 428], [129, 236], [144, 236], [154, 428]], C.shade + '38');
    g.fillStyle = C.ink; g.fillRect(106, 228, 46, 9); g.fillStyle = C.lamp; g.fillRect(116, 204, 26, 25); g.fillStyle = C.ink; g.fillRect(127, 204, 4, 25); poly([[110, 206], [129, 182], [148, 206]], C.stripe);
    g.fillStyle = C.ink; g.beginPath(); g.arc(129, 412, 8, Math.PI, 0); g.fill(); g.fillRect(121, 412, 16, 16);
    // the boat
    var SAIL = has('sail') ? C.sailB : C.sailA;
    g.globalAlpha = 0.35; oval(322, 556, 60, 7, C.shade); g.globalAlpha = 1;
    curve('M264 526L382 526C376 546 362 554 346 554L298 554C280 554 270 544 264 526Z', C.wood); g.fillStyle = C.white; g.fillRect(263, 522, 120, 7);
    g.fillStyle = C.woodDark; g.fillRect(320, 390, 5, 134); curve('M328 392C366 430 382 474 380 510L328 510Z', SAIL); curve('M316 408C296 446 276 484 272 510L316 510Z', SAIL);
    curve('M328 392C366 430 382 474 380 510L362 510C364 470 350 426 328 392Z', C.shade + '30');
    // the shore, with the house on it
    curve('M640 520C560 532 440 536 392 572C350 604 250 612 170 604C100 598 40 584 0 590L0 832L640 832Z', C.grass);
    curve('M640 520C560 532 440 536 392 572C350 604 250 612 170 604C100 598 40 584 0 590L0 604C60 600 110 614 180 620C270 626 372 616 412 584C460 550 570 548 640 536Z', C.sand);
    g.fillStyle = C.brick; g.fillRect(548, 432, 26, 50); g.fillStyle = C.woodDark; g.fillRect(544, 428, 34, 8);
    [[566, 412, 12], [578, 392, 16], [600, 372, 20]].forEach(function (c, i) { g.globalAlpha = 0.6 - i * 0.12; oval(c[0], c[1], c[2], c[2] * 0.8, C.cloud); }); g.globalAlpha = 1;
    g.fillStyle = C.wall; g.fillRect(414, 530, 168, 96); g.fillStyle = C.shade + '28'; g.fillRect(540, 530, 42, 96);
    poly([[394, 536], [436, 460], [560, 460], [602, 536]], has('roof') ? C.roofB : C.roofA); poly([[394, 536], [398, 528], [598, 528], [602, 536]], C.shade + '40');
    [[430, 556], [540, 556]].forEach(function (p) { g.fillStyle = C.woodDark; g.fillRect(p[0] - 4, p[1] - 4, 36, 40); g.fillStyle = C.lamp; g.fillRect(p[0], p[1], 28, 32); g.fillStyle = C.woodDark; g.fillRect(p[0] + 12, p[1], 4, 32); g.fillRect(p[0], p[1] + 14, 28, 4); });
    g.fillStyle = C.door; g.beginPath(); g.arc(501, 578, 16, Math.PI, 0); g.fill(); g.fillRect(485, 578, 32, 48);
    // the path from its door
    curve('M486 626C480 660 380 690 340 740C316 772 300 800 296 832L420 832C420 790 440 756 474 726C506 698 520 662 518 626Z', C.path);
    // tall trees on the left
    (has('trees') ? [[40, 706, 1.02], [146, 716, 0.94]] : [[34, 706, 1.02], [96, 690, 0.86], [158, 718, 0.94]]).forEach(function (t) {
      g.save(); g.translate(t[0], t[1]); g.scale(t[2], t[2]); g.fillStyle = C.woodDark; g.fillRect(-5, -14, 10, 24);
      curve('M0 -218C24 -170 34 -100 28 -46C26 -20 14 -8 0 -8C-14 -8 -26 -20 -28 -46C-34 -100 -24 -170 0 -218Z', C.tree); curve('M0 -218C-24 -170 -34 -100 -28 -46C-26 -20 -14 -8 -4 -8C-14 -60 -12 -150 0 -218Z', C.treeLight); g.restore();
    });
    // the fox, sitting by the path, looking out to sea
    g.save(); g.translate(250, 774);
    curve('M34 0C70 4 92 -14 88 -44C86 -62 74 -72 66 -66C74 -50 62 -34 38 -30Z', C.fox); curve('M88 -44C86 -62 74 -72 66 -66C71 -57 70 -48 64 -41C72 -38 82 -38 88 -44Z', C.white);
    curve('M-26 0C-30 -30 -26 -62 -12 -82C2 -92 24 -80 34 -52C42 -30 42 -10 38 0Z', C.fox); curve('M-26 0C-30 -30 -26 -62 -14 -80C-4 -66 -6 -30 -10 0Z', C.white);
    curve('M-54 -92C-40 -100 -34 -112 -30 -128C-22 -120 -18 -116 -12 -114C-4 -116 0 -122 6 -132C12 -112 14 -92 2 -78C-8 -68 -26 -72 -36 -82C-44 -84 -52 -86 -54 -92Z', C.fox); curve('M-54 -92C-46 -92 -36 -90 -28 -80C-32 -78 -36 -82 -36 -82C-44 -84 -52 -86 -54 -92Z', C.white);
    oval(-30, -98, 3.4, 4, C.ink); oval(-53, -92, 4, 3.4, C.ink); g.restore();
    // flowers in the grass, and the pot of them
    [[60, 772], [92, 800], [150, 784], [26, 806], [482, 792], [456, 770], [508, 812], [612, 792], [604, 664], [580, 652]].forEach(function (f, i) { oval(f[0], f[1], 6, 6, i % 2 ? C.cloud : C.flower); oval(f[0], f[1], 2.4, 2.4, C.lamp); });
    if (!has('pot')) {
      g.save(); g.translate(548, 800); g.globalAlpha = 0.3; oval(4, 0, 46, 8, C.shade); g.globalAlpha = 1;
      line('M0 -56L-30 -104M0 -56L0 -124M0 -56L30 -106M0 -56L-14 -84M0 -56L18 -82', C.tree, 5);
      [[-32, -108, 17], [0, -128, 19], [32, -110, 17], [-14, -86, 14], [19, -84, 14]].forEach(function (f) { for (var a = 0; a < 6; a++) oval(f[0] + Math.cos(a * 1.047) * f[2] * 0.62, f[1] + Math.sin(a * 1.047) * f[2] * 0.62, f[2] * 0.42, f[2] * 0.42, C.flower); oval(f[0], f[1], f[2] * 0.4, f[2] * 0.4, C.lamp); });
      poly([[-34, -62], [34, -62], [24, 0], [-24, 0]], C.pot); poly([[8, -62], [34, -62], [24, 0], [6, 0]], C.shade + '30'); g.fillStyle = C.potRim; g.fillRect(-39, -70, 78, 13); g.restore();
    }
  }

  /* ---- the sheet: a cell for each different picture, then the gold, its shade and the numbers' plates ---- */
  function keyOf(i) { return PICTURES[i].join(' '); }
  var CELLS = PICTURES.map(function (p, i) { return keyOf(i); }).filter(function (k, i, a) { return a.indexOf(k) === i; }), SPARE = COLS * ROWS - 1;
  function cellAt(n) { return [(n % COLS) * CELL[0], Math.floor(n / COLS) * CELL[1]]; }
  var GOLD = [160, 60], GOLD_DARK = [480, 60], PLATE = { x: 20, y: 140, w: 280, h: 200 };   // in the spare cell
  function sheet(pal) {
    var c = document.createElement('canvas'), g, C = {};
    c.width = CELL[0] * COLS; c.height = CELL[1] * ROWS; g = c.getContext('2d');
    ['sky', 'skyLow', 'glow', 'sun', 'cloud', 'far', 'near', 'snow', 'ink', 'shade', 'balloonA', 'balloonB', 'seaLow', 'sea', 'seaDeep', 'cliff', 'grass', 'sand', 'white', 'stripe', 'lamp', 'wood', 'woodDark', 'sailA', 'sailB',
      'brick', 'wall', 'roofA', 'roofB', 'door', 'path', 'tree', 'treeLight', 'fox', 'flower', 'pot', 'potRim', 'gold', 'goldDark'].forEach(function (n) { C[n] = '#' + pal['harbor' + n.charAt(0).toUpperCase() + n.slice(1)].getHexString(); });
    CELLS.forEach(function (key, n) {
      var o = cellAt(n), parts = key ? key.split(' ') : [];
      g.save(); g.beginPath(); g.rect(o[0], o[1], CELL[0], CELL[1]); g.clip(); g.translate(o[0], o[1]);
      scene(g, C, function (what) { return parts.indexOf(what) >= 0; });
      g.restore();
    });
    var s = cellAt(SPARE); g.save(); g.translate(s[0], s[1]);
    g.fillStyle = C.gold; g.fillRect(0, 0, CELL[0], CELL[1]); g.fillStyle = C.goldDark; g.fillRect(320, 0, 320, 120);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 150px Lato, sans-serif';
    AT.forEach(function (b, i) {
      var x = PLATE.x + (i % 2) * 320, y = PLATE.y + Math.floor(i / 2) * 230;
      g.fillStyle = C.goldDark; g.fillRect(x, y, PLATE.w, PLATE.h); g.fillStyle = C.gold; g.fillRect(x + 12, y + 12, PLATE.w - 24, PLATE.h - 24); g.fillStyle = C.ink; g.fillText(String(i + 1), x + PLATE.w / 2, y + PLATE.h / 2 + 8);
    });
    g.restore();
    return c;
  }
  // a rectangle of the sheet, in cell n's pixels, as picture coordinates [left, bottom, right, top]
  function onSheet(n, x, y, w, h) { var o = cellAt(n), SW = CELL[0] * COLS, SH = CELL[1] * ROWS; return [(o[0] + x) / SW, 1 - (o[1] + y + h) / SH, (o[0] + x + w) / SW, 1 - (o[1] + y) / SH]; }
  function pictureOf(i) { return onSheet(CELLS.indexOf(keyOf(i)), INSET, INSET, CELL[0] - 2 * INSET, CELL[1] - 2 * INSET); }
  function swatch(p) { return onSheet(SPARE, p[0] - 4, p[1] - 4, 8, 8); }

  // what differs between two of them: [{ words, a: where in the first, b: where in the second }, …]
  function differences(i, j) {
    return Object.keys(WHAT).filter(function (k) { return (PICTURES[i].indexOf(k) >= 0) !== (PICTURES[j].indexOf(k) >= 0); }).map(function (k) {
      function at(n) { return PICTURES[n].indexOf(k) >= 0 && WHAT[k].moved || WHAT[k].at; }
      return { id: k, words: WHAT[k].words, a: at(i), b: at(j) };
    });
  }
  function listed(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (l.length > 2 ? ',' : '') + ' and ' + l[l.length - 1]; }

  M.exhibit({
    id: 'paintings',
    title: 'The paintings',
    fox: 'Six paintings hang around the rotunda, all of the same harbor. Or are they? Step into the ring in front of one.',
    room: 'hub',
    kind: 'full',
    puzzle: true,
    away: true,
    ring: ALL[0],
    rings: ALL.slice(1),
    keep: [[P(4, RING, 0, 0)[0], P(4, RING, 0, 0)[2], 0.95], [P(4, 12.1, -1.35, 0)[0], P(4, 12.1, -1.35, 0)[2], 0.75]],   // no fallen stones on the fifth ring, nor on the way to it from the sunlit path
    shard: SHARD,
    terms: ['change-blindness', 'selective-attention'],
    ced: ['2.1.A.5.ii'],
    hint: { pieces: false, keys: 'Go to a painting with its number, or with the left and right arrow keys.', touch: 'Tap a number to go to that painting.' },
    placard: {
      goal: 'Six paintings hang around the rotunda. Two of them are exactly the same, and in each of the others something is different. Find the two that match: look at one, go straight to the other, and press “This matches the last one.” Walk from ring to ring, or use the numbers.',
      goalOnly: true,
      saw: 'Six paintings of one harbor, seen one at a time. They probably looked alike at first, though a roof, a sail, a balloon, a tree, a lighthouse’s stripes or a whole pot of flowers was different in four of them. Only two, 3 and 6, are exactly the same.',
      why: 'This is change blindness: failing to notice that something in front of you has changed. You feel as if you take in a whole painting, but you hold on to only the few things you attend to (selective attention). Compare the sails, and you know about the sails. A different roof goes by unnoticed.\n\nUsually a change gives itself away with a flicker that draws your eye. The walk between two paintings, or the moment of gray, hides the flicker, so the only way to find a change is to pick one thing, remember it and check it in the next painting.',
      tryThis: 'Press Compare and lay any two side by side. Once they’re ringed, the differences look too big to miss. Then ask a friend which two match, and watch what they check first.'
    },
    views: [{ id: 'see', label: 'See it', eye: P(0, 10.5, 0, MID), look: P(0, BACK, 0, MID), fov: FOV }],   // (the camera hook puts it in front of the painting that's open)

    build: function (ctx) {
      var THREE = ctx.THREE, V3 = THREE.Vector3, kit = ctx.kit;
      var canvas = sheet(ctx.pal), tex = new THREE.CanvasTexture(canvas), size = [canvas.width, canvas.height];
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      ctx.warm(tex);
      canvas.width = canvas.height = 1;   // it's on the graphics card
      var mat = M.paint.material(THREE, tex, { gain: GAIN, tint: 1 }), even = mat.userData.even.value;

      /* ---- the six, their frames and their plates: one mesh ---- */
      var parts = { position: [], normal: [], pic: [] };
      function quad(to, place, q, n, r) {   // four corners from the lower left, anticlockwise, and their piece r of the sheet
        [0, 1, 2, 0, 2, 3].forEach(function (k) {
          var p = place(q[k]), d = place(n, true);
          to.position.push(p[0], p[1], p[2]); to.normal.push(d[0], d[1], d[2]);
          to.pic.push(k === 0 || k === 3 ? r[0] : r[2], k < 2 ? r[1] : r[3], 1);
        });
      }
      var gold = swatch(GOLD), dark = swatch(GOLD_DARK);
      AT.forEach(function (b, i) {
        // local places: x to the right as you face it, y up from its middle, z out from the niche's back
        function place(p, isDir) {
          var f = frameAt(i), o = isDir ? f.at(0, 0) : [0, 0], q = isDir ? f.at(-p[2], p[0]) : f.at(BACK - p[2], p[0]);
          return [q[0] - o[0], isDir ? p[1] : MID + p[1], q[1] - o[1]];
        }
        var x = W / 2, y = H / 2, X = x + BAR, Y = y + BAR, z = DEEP, Z = [0, 0, 1];
        quad(parts, place, [[-x, -y, 0.03], [x, -y, 0.03], [x, y, 0.03], [-x, y, 0.03]], Z, pictureOf(i));
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (s) {   // each bar of the frame: its front, its outer side, and its inner side down to the picture
          var side = s[0], a, inner = 0.028;
          if (side) {
            a = side < 0 ? [-X, -x] : [x, X];
            quad(parts, place, [[a[0], -Y, z], [a[1], -Y, z], [a[1], Y, z], [a[0], Y, z]], Z, gold);
            quad(parts, place, side < 0 ? [[-X, -Y, 0], [-X, -Y, z], [-X, Y, z], [-X, Y, 0]] : [[X, -Y, z], [X, -Y, 0], [X, Y, 0], [X, Y, z]], [side, 0, 0], dark);
            quad(parts, place, side < 0 ? [[-x, -y, z], [-x + inner, -y, 0.031], [-x + inner, y, 0.031], [-x, y, z]] : [[x - inner, -y, 0.031], [x, -y, z], [x, y, z], [x - inner, y, 0.031]], [-side * 0.8, 0, 0.6], dark);
          } else {
            var t = s[1]; a = t < 0 ? [-Y, -y] : [y, Y];
            quad(parts, place, [[-x, a[0], z], [x, a[0], z], [x, a[1], z], [-x, a[1], z]], Z, gold);
            quad(parts, place, t > 0 ? [[-X, Y, z], [X, Y, z], [X, Y, 0], [-X, Y, 0]] : [[-X, -Y, 0], [X, -Y, 0], [X, -Y, z], [-X, -Y, z]], [0, t, 0], t > 0 ? gold : dark);
            quad(parts, place, t > 0 ? [[-x, y - inner, 0.031], [x, y - inner, 0.031], [x, y, z], [-x, y, z]] : [[-x, -y, z], [x, -y, z], [x, -y + inner, 0.031], [-x, -y + inner, 0.031]], [0, -t * 0.8, 0.6], dark);
          }
        });
        var pw = 0.17, py = -Y - 0.17;
        quad(parts, place, [[-pw, py - pw * PLATE.h / PLATE.w, 0.03], [pw, py - pw * PLATE.h / PLATE.w, 0.03], [pw, py + pw * PLATE.h / PLATE.w, 0.03], [-pw, py + pw * PLATE.h / PLATE.w, 0.03]], Z,
          onSheet(SPARE, PLATE.x + (i % 2) * 320, PLATE.y + Math.floor(i / 2) * 230, PLATE.w, PLATE.h));
      });
      var mesh = new THREE.Mesh(M.paint.geometry(THREE, parts), mat);
      mesh.name = 'paintings'; mesh.receiveShadow = true;
      kit.object(mesh);

      /* ---- the rig: what is held in front of the camera, a metre away: the gray, and Compare's two pictures on a plain ground ---- */
      var rig = new THREE.Group(); rig.name = 'paintings-rig'; rig.visible = false; kit.object(rig);
      function hold(on) { rig.visible = on; rig.scale.setScalar(on ? 1 : 0.01); }   // small while hidden, since hidden pieces count in the exhibit's box (engine/sight.js)
      rig.position.set(frameAt(0).at(BACK, 0)[0], MID, frameAt(0).at(BACK, 0)[1]); hold(false);
      function flat(color, order) { return Object.assign(new THREE.MeshBasicMaterial({ color: color, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), { name: 'paintings-flat' + order }); }
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), flat(ctx.pal.harborGap, 0)); ground.renderOrder = 60; ground.name = 'paintings-gray'; ground.frustumCulled = false;
      var overMat = M.paint.material(THREE, tex, { gain: GAIN, tint: 1 }); overMat.depthTest = false; overMat.depthWrite = false; overMat.transparent = true; overMat.fog = false; overMat.userData.even.value = even;
      var two = new THREE.Mesh(new THREE.BufferGeometry(), overMat); two.renderOrder = 61; two.frustumCulled = false; two.name = 'paintings-two';
      var marks = new THREE.Mesh(new THREE.BufferGeometry(), flat(0xffffff, 1)); marks.material.vertexColors = true; marks.renderOrder = 62; marks.frustumCulled = false; marks.name = 'paintings-marks';
      rig.add(ground, two, marks);

      /* ---- its state ---- */
      var near = 0, looked = false;   // the ring she stands in, and whether she has looked at any yet
      var cur = 0, last = null, open = false, shut = 0, going = null, comparing = false, pick = [0, 1], line = '', ui = {}, laid = '', shape = { aspect: 1.5, share: 0.85, top: 0 }, night_ = 0, leaving = 0, wrong = 0;
      function setEven() { var a = EVEN.day, b = EVEN.night; even.set(a[0] + (b[0] - a[0]) * night_, a[1] + (b[1] - a[1]) * night_, a[2] + (b[2] - a[2]) * night_, open ? 1 : Math.max(0, Math.min(1, leaving))); }
      ctx.time(function (night) { night_ = night; setEven(); });

      function goTo(i) {   // to painting i, through the gray
        if (going || comparing || i === cur) return;
        going = { to: i, t: 0 }; line = ''; sync();
      }
      function arrive(i) { last = cur; cur = i; }
      function claim() {
        if (last == null || going || comparing || ctx.isSolved()) return;
        if (PAIR.indexOf(cur) >= 0 && PAIR.indexOf(last) >= 0 && cur !== last) {
          P(near, RING + 1.35, 0, 0).forEach(function (x, i) { SHARD.at[i] = x; });   // the shard rises by the ring she came in by
          line = 'Yes: ' + (PAIR[0] + 1) + ' and ' + (PAIR[1] + 1) + ' are exactly the same.'; ctx.solve(); sync(true);
        } else { wrong++; line = 'Not a match. Something is different.'; sync(); }
      }

      /* ---- Compare: two pictures side by side, what differs ringed in both ---- */
      function lay() {
        // the room there is, a metre from the camera, above the bar and under the buttons along the top
        var vh = 2 * Math.tan(FOV * Math.PI / 360), room = [vh * shape.aspect, vh * (shape.share - shape.top)], down = -vh * shape.top / 2, key = [pick, room.map(function (x) { return x.toFixed(3); })].join();
        if (key === laid) return;
        laid = key;
        var m = Math.min(room[0], room[1]) * 0.045, h = Math.min(room[1] - 2 * m, (room[0] - 3 * m) / 2 * CELL[1] / CELL[0]), w = h * CELL[0] / CELL[1], t = { position: [], normal: [], pic: [] }, q = { p: [], c: [] };
        var X = [-(w + m) / 2, (w + m) / 2], edge = Math.min(m * 0.22, 0.006), diff = differences(pick[0], pick[1]);
        function here(p, isDir) { return isDir ? p : [p[0], p[1] + down, p[2]]; }
        X.forEach(function (x, s) {
          quad(t, here, [[x - w / 2 - edge, -h / 2 - edge, 0], [x + w / 2 + edge, -h / 2 - edge, 0], [x + w / 2 + edge, h / 2 + edge, 0], [x - w / 2 - edge, h / 2 + edge, 0]], [0, 0, 1], gold);
          quad(t, here, [[x - w / 2, -h / 2, 0], [x + w / 2, -h / 2, 0], [x + w / 2, h / 2, 0], [x - w / 2, h / 2, 0]], [0, 0, 1], pictureOf(pick[s]));
          diff.forEach(function (d) {
            var a = s ? d.b : d.a, k = h / CELL[1], cx = x + (a[0] - CELL[0] / 2) * k, cy = down - (a[1] - CELL[1] / 2) * k, rx = Math.max(a[2] * k, 0.012), ry = Math.max(a[3] * k, 0.012);
            [[0.0062, ctx.pal.harborInk], [0.0036, ctx.pal.harborMark]].forEach(function (b) {   // a dark band with a bright one on it
              for (var i = 0; i < 40; i++) {
                var A = i / 40 * Math.PI * 2, B = (i + 1) / 40 * Math.PI * 2, e = b[0] / 2;
                function at(r, o) { return [cx + Math.cos(r) * (rx + o), cy + Math.sin(r) * (ry + o), 0]; }
                [at(A, -e), at(A, e), at(B, e), at(A, -e), at(B, e), at(B, -e)].forEach(function (v) { q.p.push(v[0], v[1], v[2]); q.c.push(b[1].r, b[1].g, b[1].b); });
              }
            });
          });
        });
        two.geometry.dispose(); two.geometry = M.paint.geometry(THREE, t);
        marks.geometry.dispose(); marks.geometry = new THREE.BufferGeometry();
        marks.geometry.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); marks.geometry.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3));
        marks.visible = q.p.length > 0;
      }
      function show() {
        hold(open && (comparing || shut > 0));
        ground.material.opacity = comparing ? 1 : shut; two.visible = comparing; if (!comparing) marks.visible = false;
      }

      /* ---- its controls ---- */
      function numbers(name, on, fn) {   // the six numbers, one of them pressed
        var g = document.createElement('span'); g.className = 'segmented paint-pick'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', name);
        AT.forEach(function (b, i) {
          var n = document.createElement('button'); n.type = 'button'; n.textContent = String(i + 1); n.setAttribute('aria-label', 'Painting ' + (i + 1));
          n.addEventListener('click', function () { fn(i); }); g.appendChild(n);
        });
        g.set = function (k) { Array.prototype.forEach.call(g.children, function (n, i) { n.setAttribute('aria-pressed', i === k ? 'true' : 'false'); }); };
        g.set(on); return g;
      }
      function button(text, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn); return b; }
      function words() {
        if (comparing) {
          var d = differences(pick[0], pick[1]);
          return pick[0] === pick[1] ? 'The same painting twice.' : d.length ? 'Different: ' + listed(d.map(function (x) { return x.words; })) + '.' : 'Exactly the same.';
        }
        return line || 'Painting ' + ((going ? going.to : cur) + 1) + '.' + (last != null || going ? ' The last one was ' + ((going ? cur : last) + 1) + '.' : '');
      }
      function sync(rebuild) {
        var el = ui.el;
        if (!el) return;
        if (rebuild || !ui.line) {
          var had = document.activeElement && el.contains(document.activeElement);
          el.textContent = '';
          ui.line = document.createElement('span'); ui.line.className = 'view-read steady'; ui.line.setAttribute('role', 'status'); el.appendChild(ui.line);
          ui.claim = ui.compare = ui.go = null;
          if (comparing) {
            ui.a = numbers('On the left', pick[0], function (i) { pick[0] = i; ui.a.set(i); sync(); }); ui.b = numbers('On the right', pick[1], function (i) { pick[1] = i; ui.b.set(i); sync(); });
            el.appendChild(ui.a); el.appendChild(ui.b);
          } else { ui.go = numbers('Go to a painting', cur, goTo); el.appendChild(ui.go); }
          if (ctx.isSolved()) {
            ui.compare = button(comparing ? 'One at a time' : 'Compare', 'btn', function () { if (going) return; comparing = !comparing; if (comparing) pick = last != null && last !== cur ? [Math.min(cur, last), Math.max(cur, last)] : cur ? [0, cur] : [0, 1]; line = ''; laid = ''; show(); sync(true); });
            el.appendChild(ui.compare); if (had) ui.compare.focus({ preventScroll: true });
          } else { ui.claim = button('This matches the last one', 'btn', claim); el.appendChild(ui.claim); }
        }
        ui.line.textContent = words();
        if (ui.go) ui.go.set(going ? going.to : cur);
        if (ui.claim) ui.claim.disabled = last == null && !going;
      }

      ctx.watch(function (dt) { if (!open && leaving > 0) { leaving -= dt * 2.5; setEven(); } });   // the hall's own light comes back in the dark, as she leaves

      return {
        ring: function (i) { near = i; },
        controls: function (el) {   // opened: the painting whose ring she stands in; the one she looked at before, from this ring or another, is the last one
          if (!looked) cur = near; else if (near !== cur) arrive(near);
          looked = open = true; comparing = false; going = null; shut = 0; line = ''; ui = { el: el }; setEven(); show(); sync(true);
        },
        leave: function () { open = false; leaving = 1.6; if (going) { arrive(going.to); going = null; } comparing = false; shut = 0; show(); ui = {}; },
        update: function (dt) {
          if (going) {
            var red = ctx.reduced(), f = red ? 0 : GAP.fade; going.t += dt;
            if (!going.there && going.t >= f) { going.there = true; arrive(going.to); }
            shut = going.t < f ? going.t / f : going.t < f + GAP.hold ? 1 : Math.max(0, f ? 1 - (going.t - f - GAP.hold) / f : 0);
            if (going.t >= 2 * f + GAP.hold) { going = null; shut = 0; sync(); }
            show();
          }
          if (comparing) { lay(); show(); }
        },
        key: function (code) {
          if (code !== 'ArrowLeft' && code !== 'ArrowRight' || comparing) return false;
          goTo((cur + (code === 'ArrowRight' ? 1 : AT.length - 1)) % AT.length); return true;
        },
        camera: function (id, out) {
          var f = frameAt(cur), k = 2 * Math.tan(FOV * Math.PI / 360); shape.aspect = out.aspect || shape.aspect; shape.share = out.share || shape.share;
          shape.top = TOOLS / Math.max(1, document.getElementById('stage').clientHeight);
          // as near as shows it whole, with its frame, its plate and a little stone round it (on a narrow stage, under the buttons along the top)
          var top = shape.aspect < 1.2 ? shape.top : 0, up = H / 2 + BAR + 0.09, low = -H / 2 - BAR - 0.36;
          var d = Math.max((up - low) / (k * (shape.share - top)), (W + 2 * BAR + 0.16) / (k * shape.aspect)), e = f.at(BACK - d, 0), l = f.at(BACK, 0), y = MID + (up + low) / 2 + top * k * d / 2;
          out.eye.set(e[0], y, e[1]); out.look.set(l[0], y, l[1]);
          if (rig.visible) { rig.position.copy(out.eye).add(new V3(l[0] - e[0], 0, l[1] - e[1]).normalize()); rig.lookAt(out.eye); }
        },
        debug: function () {
          return { at: AT, rings: ALL.map(function (r) { return r.at; }), pair: PAIR, pictures: PICTURES, what: WHAT, cell: CELL, size: size, cells: CELLS.length, cur: cur, last: last, near: near, open: open, going: !!going, shut: shut, comparing: comparing, pick: pick.slice(), wrong: wrong,
            even: even.w, line: ui.line ? ui.line.textContent : '', gap: GAP, mid: MID, w: W, h: H, back: BACK, shard: SHARD.at.slice(), solved: ctx.isSolved(), diff: differences(pick[0], pick[1]).map(function (x) { return x.id; }) };
        }
      };
    }
  });
})();
