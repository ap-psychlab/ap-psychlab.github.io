/* Exhibit: Spot the change (change blindness), a pedestal exhibit in the Attention gallery's right
   (north-east) nook. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   In its own space: a cabinet of curiosities, COLS × ROWS shelves of books, jars, a globe and so
   on, in front of a plain wall. Press Start and the cabinet goes gray for a moment about once a
   second; each time it comes back, one thing in it has changed, then changed back (the flicker
   task, Rensink and others, 1997). Tap the thing that changes. There are five changes, one at
   a time (ROUNDS: something comes and goes, a colour, a place, a size, and a large piece of the
   background), each counted in swaps. Show me, or a right tap, draws a box round it; Remove the
   gap then swaps the two pictures with nothing between them, and the change is plain at once.
   Side by side shows the two pictures at rest, the change boxed in both.
   How it works:
   - The gap is the point. A change makes a small flicker where it happens, and that flicker
     calls your attention to it; the gray gap makes everything flicker at once, so the change
     has to be found by looking at one thing after another. Remove the gap is the proof.
   - It is slow (well under three flashes a second): a picture stays SHOW seconds and the gap is a quick fade to gray and
     back (GAP), about three swaps in four seconds. The gray is close to the cabinet's own average brightness
     (--art-change-gap), so the gap is a soft blink, not a flash.
   - Only the cabinet goes gray (a shutter in front of it): the wall and the floor stay.
   - It always waits for Start. Under reduced motion nothing swaps by itself: a Swap button
     does one swap, through the gap as a cut (and the box and the marks appear at once).
   - Everything is one mesh in vertex colours (cabinet()), but each change's two versions,
     which are small meshes of their own switched on and off, so both pictures are exactly the same everywhere else.
   - What can be tapped is one unseen sheet over the cabinet (pieces): a tap within PAD of the
     change's box is right. By keyboard: Tab to the cabinet, the arrow keys move a frame from
     shelf to shelf, Enter chooses it (right if the change is on that shelf).
   - Both views frame the cabinet from the stage's own size (the camera hook: frame()), so it
     is as large as fits above the view bar on any screen; Side by side stacks the two on a
     tall stage. The lens is long and far off (FOV, about 60 m), so there's next to no
     perspective: with an ordinary lens the two cabinets side by side would each be seen from an angle, and every shelf would
     differ between them. What's left of that angle (3°, a few pixels of each upright's side) is taken out by leaning each
     cabinet's depth toward the camera (place(): a shear), so both are the picture See it shows. The floor is a band of the
     wall's own plane (seen from so far and so low, a real floor is a hairline).
   States: phase ready → look (searching) → found (by a tap or shown), then the next change;
   after the last, Start over. Leaving stops the swapping and keeps where you were.
   Colours: --art-change-* (style.css). Where to change what: the shelves' contents and the
   five changes, cabinet(); how fast, SHOW and GAP; how near a tap must be, PAD; the wording of
   each change, the `what` of its round. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var COLS = 4, ROWS = 3;
  // the cabinet (the space's units, metres): a shelf's inside width and height, the boards' thickness, the plinth,
  // how deep it is, and the crown on top. Its middle is x = 0, its foot y = 0, its back z = 0
  var CAB = { cw: 1.2, ch: 0.95, t: 0.07, base: 0.35, depth: 0.55, crown: 0.14 };
  CAB.w = COLS * CAB.cw + (COLS + 1) * CAB.t;
  CAB.h = CAB.base + ROWS * CAB.ch + (ROWS + 1) * CAB.t;
  CAB.top = CAB.h + CAB.crown;
  var SHOW = 1.1, GAP = { fade: 0.08, hold: 0.16 };   // seconds a picture stays; the gap: its fade each way, and how long it is fully gray
  var PAD = 0.3;                                      // a tap this far outside the change's box still counts
  var FOV = 5, DEEP = 10;                             // the views' lens: long, from far off (below), with its planes kept near the cabinet (EXHIBIT views, deep)
  var MARGIN = 0.3, BETWEEN = 0.8;                    // the room left round the cabinet, and between the two side by side
  var MISS = 0.7, GROW = 0.3;                         // seconds a wrong tap's mark stays, and the box takes to draw in

  function cellX(c) { return -CAB.w / 2 + CAB.t + c * (CAB.cw + CAB.t); }       // a shelf's left inside edge
  function shelfY(r) { return CAB.base + CAB.t + r * (CAB.ch + CAB.t); }         // the top of its board (r 0 is the lowest)

  /* The cabinet and its five changes: { base (one geometry, vertex colours), rounds: [{ a, b (the change's two
     versions: a geometry or null), box: [x0, y0, x1, y1], cells: [[c, r], …], what }] }. Shapes are low-poly. */
  function cabinet(THREE, pal) {
    var ZC = 0.27;   // where things stand, front to back
    function put(list, g, col) {
      var src = g.index ? g.toNonIndexed() : g, out = new THREE.BufferGeometry();
      if (!src.getAttribute('normal')) src.computeVertexNormals();
      out.setAttribute('position', src.getAttribute('position'));
      out.setAttribute('normal', src.getAttribute('normal'));
      var n = src.getAttribute('position').count, c = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
      out.setAttribute('color', new THREE.BufferAttribute(c, 3));
      list.push(out);
    }
    // the shapes: x is the middle, y the foot, z the middle
    function box(list, w, h, d, x, y, z, col) { var g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); put(list, g, col); }
    function cyl(list, rt, rb, h, x, y, z, col, seg) { var g = new THREE.CylinderGeometry(rt, rb, h, seg || 10); g.translate(x, y + h / 2, z); put(list, g, col); }
    function ball(list, r, x, y, z, col, sx, sy, sz) { var g = new THREE.SphereGeometry(r, 12, 8); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); put(list, g, col); }
    function lathe(list, pts, x, y, z, col, s) {
      var g = new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0] * (s || 1), p[1] * (s || 1)); }), 12);
      g.translate(x, y, z); put(list, g, col);
    }
    var JAR = [[0, 0], [0.15, 0], [0.19, 0.09], [0.19, 0.27], [0.12, 0.36], [0.1, 0.42], [0.13, 0.46]];
    var URN = [[0, 0], [0.1, 0], [0.07, 0.06], [0.19, 0.24], [0.21, 0.4], [0.12, 0.55], [0.1, 0.64], [0.15, 0.68]];
    function jar(list, x, y, col, s) { lathe(list, JAR, x, y, ZC, col, s); }
    function urn(list, x, y, col, s) { lathe(list, URN, x, y, ZC, col, s); }
    function bottle(list, x, y, col, h) { lathe(list, [[0, 0], [0.1, 0], [0.1, h * 0.55], [0.035, h * 0.72], [0.035, h], [0.05, h]], x, y, ZC, col); }
    function globe(list, x, y) {
      cyl(list, 0.11, 0.13, 0.05, x, y, ZC, pal.changeWoodDark); cyl(list, 0.02, 0.02, 0.14, x, y + 0.05, ZC, pal.changeGold, 6);
      ball(list, 0.19, x, y + 0.37, ZC, pal.changeTeal);
      var ring = new THREE.TorusGeometry(0.215, 0.013, 5, 20); ring.rotateX(Math.PI / 2 - 0.4); ring.translate(x, y + 0.37, ZC); put(list, ring, pal.changeGold);
    }
    function candle(list, x, y) {
      lathe(list, [[0, 0], [0.1, 0], [0.04, 0.05], [0.03, 0.18], [0.075, 0.22]], x, y, ZC, pal.changeGold);
      cyl(list, 0.032, 0.032, 0.24, x, y + 0.2, ZC, pal.changeCream, 8);
      var f = new THREE.ConeGeometry(0.028, 0.09, 6); f.translate(x, y + 0.49, ZC); put(list, f, pal.changeGold);
    }
    function hourglass(list, x, y) {
      cyl(list, 0.13, 0.13, 0.03, x, y, ZC, pal.changeWoodDark); cyl(list, 0.13, 0.13, 0.03, x, y + 0.43, ZC, pal.changeWoodDark);
      cyl(list, 0.012, 0.1, 0.2, x, y + 0.03, ZC, pal.changeCream); cyl(list, 0.1, 0.012, 0.2, x, y + 0.23, ZC, pal.changeCream);
      for (var i = 0; i < 3; i++) { var a = i / 3 * Math.PI * 2 + 0.5; cyl(list, 0.012, 0.012, 0.4, x + Math.cos(a) * 0.115, y + 0.03, ZC + Math.sin(a) * 0.115, pal.changeWoodDark, 5); }
    }
    function bust(list, x, y) {
      box(list, 0.26, 0.12, 0.22, x, y, ZC, pal.stoneDark);
      lathe(list, [[0, 0], [0.13, 0], [0.15, 0.1], [0.06, 0.2], [0.05, 0.26]], x, y + 0.12, ZC, pal.stone);
      ball(list, 0.1, x, y + 0.47, ZC, pal.stone, 0.9, 1.1, 0.95);
    }
    function fruit(list, x, y) {
      lathe(list, [[0, 0], [0.09, 0], [0.23, 0.11], [0.25, 0.13]], x, y, ZC, pal.changeCream);
      ball(list, 0.075, x - 0.09, y + 0.16, ZC, pal.changeRed); ball(list, 0.075, x + 0.08, y + 0.16, ZC, pal.changeGold); ball(list, 0.07, x, y + 0.22, ZC - 0.02, pal.changeGreen);
    }
    function plant(list, x, y) {
      lathe(list, [[0, 0], [0.1, 0], [0.14, 0.2], [0.15, 0.2]], x, y, ZC, pal.changeClay);
      [-0.55, -0.25, 0, 0.3, 0.6].forEach(function (lean, i) {
        var g = new THREE.ConeGeometry(0.05, 0.3 + (i % 2) * 0.08, 5); g.translate(0, 0.17, 0); g.rotateZ(-lean); g.translate(x, y + 0.2, ZC); put(list, g, pal.changeGreen);
      });
      ball(list, 0.05, x + 0.02, y + 0.56, ZC, pal.changePlum);
    }
    function frame(list, x, y) {   // a small picture standing against the back
      box(list, 0.42, 0.54, 0.04, x, y, 0.1, pal.changeGold); box(list, 0.33, 0.45, 0.045, x, y + 0.045, 0.1, pal.changeCream);
      ball(list, 0.2, x, y + 0.06, 0.12, pal.changeGreen, 0.8, 0.6, 0.06); ball(list, 0.055, x + 0.07, y + 0.38, 0.12, pal.changeRed, 1, 1, 0.1);
    }
    function chest(list, x, y) {
      box(list, 0.6, 0.27, 0.34, x, y, ZC, pal.changeWoodDark); box(list, 0.64, 0.1, 0.38, x, y + 0.27, ZC, pal.changeWood);
      box(list, 0.05, 0.38, 0.385, x - 0.2, y, ZC, pal.changeGold); box(list, 0.05, 0.38, 0.385, x + 0.2, y, ZC, pal.changeGold);
      box(list, 0.07, 0.09, 0.02, x, y + 0.2, ZC + 0.185, pal.changeGold);
    }
    function scrolls(list, x, y) {
      [[-0.11, 0.05], [0, 0.05], [0.11, 0.05], [-0.055, 0.145], [0.055, 0.145]].forEach(function (p) {
        var g = new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8); g.rotateX(Math.PI / 2); g.translate(x + p[0], y + p[1], ZC); put(list, g, pal.changeCream);
      });
    }
    function bell(list, x, y) {
      lathe(list, [[0.15, 0], [0.13, 0.05], [0.09, 0.18], [0.05, 0.25], [0, 0.27]], x, y, ZC, pal.changeGold);
      cyl(list, 0.014, 0.014, 0.08, x, y + 0.26, ZC, pal.changeWoodDark, 6); ball(list, 0.03, x, y + 0.36, ZC, pal.changeWoodDark);
    }
    function orb(list, x, y, col) { cyl(list, 0.05, 0.08, 0.05, x, y, ZC, pal.changeWoodDark, 8); ball(list, 0.1, x, y + 0.14, ZC, col); }
    // one book: its spine toward you, a band across it. Returns its box
    function book(list, x0, y, w, h, col, band) {
      box(list, w, h, 0.32, x0 + w / 2, y, ZC, col); box(list, w + 0.004, 0.03, 0.324, x0 + w / 2, y + h * 0.72, ZC, band || pal.changeGold);
      return [x0, y, x0 + w, y + h];
    }
    // a row of books from x0: [[width, height, colour, band], …]; returns where the row ends
    function books(list, x0, y, specs) { var x = x0; specs.forEach(function (s) { book(list, x, y, s[0], s[1], s[2], s[3]); x += s[0] + 0.008; }); return x; }
    function stack(list, x, y, cols) { cols.forEach(function (c, i) { box(list, 0.4 - (i % 2) * 0.05, 0.08, 0.3, x + (i % 2) * 0.02, y + i * 0.08, ZC, c); }); }

    var base = [], P = pal, y0 = shelfY(0), y1 = shelfY(1), y2 = shelfY(2);
    // the carcass: plinth, uprights, boards, crown, and the back of the lowest and the highest row (the middle row's is a change)
    box(base, CAB.w + 0.1, CAB.base, CAB.depth + 0.05, 0, 0, CAB.depth / 2, P.changeWoodDark);
    for (var c = 0; c <= COLS; c++) box(base, CAB.t, CAB.h - CAB.base, CAB.depth, -CAB.w / 2 + CAB.t / 2 + c * (CAB.cw + CAB.t), CAB.base, CAB.depth / 2, P.changeWood);
    for (var r = 0; r <= ROWS; r++) box(base, CAB.w, CAB.t, CAB.depth, 0, CAB.base + r * (CAB.ch + CAB.t), CAB.depth / 2, P.changeWood);
    box(base, CAB.w + 0.24, CAB.crown, CAB.depth + 0.12, 0, CAB.h, CAB.depth / 2, P.changeWoodDark);
    function back(list, row, col) { box(list, CAB.w - 2 * CAB.t, CAB.ch, 0.03, 0, shelfY(row), 0.015, col); }
    back(base, 0, P.changeBack); back(base, 2, P.changeBack);

    // the top row
    books(base, cellX(0) + 0.08, y2, [[0.1, 0.62, P.changeBlue], [0.08, 0.7, P.changeRed, P.changeCream], [0.12, 0.56, P.changeGreen], [0.09, 0.66, P.changePlum], [0.11, 0.6, P.changeClay, P.changeCream]]);
    orb(base, cellX(0) + 0.95, y2, P.changeCream);
    stack(base, cellX(1) + 0.97, y2, [P.changeRed, P.changeCream, P.changeTeal]);
    bust(base, cellX(2) + 0.36, y2);
    books(base, cellX(2) + 0.72, y2, [[0.1, 0.58, P.changeTeal], [0.09, 0.68, P.changeGold, P.changeWoodDark], [0.12, 0.52, P.changeRed]]);
    urn(base, cellX(3) + 0.36, y2, P.changeTeal, 1); candle(base, cellX(3) + 0.88, y2);
    // the middle row
    plant(base, cellX(0) + 0.32, y1); frame(base, cellX(0) + 0.86, y1);
    var x = books(base, cellX(1) + 0.08, y1, [[0.09, 0.66, P.changeGreen, P.changeCream], [0.11, 0.58, P.changeBlue], [0.08, 0.72, P.changeClay]]);
    var BOOK = { x: x, w: 0.11, h: 0.63 };   // the book that changes colour stands here
    books(base, x + BOOK.w + 0.008, y1, [[0.1, 0.7, P.changePlum], [0.12, 0.55, P.changeTeal, P.changeCream], [0.09, 0.64, P.changeGold, P.changeWoodDark]]);
    bell(base, cellX(1) + 1.0, y1);
    hourglass(base, cellX(2) + 0.26, y1); jar(base, cellX(2) + 0.96, y1, P.changeCream, 0.8);
    chest(base, cellX(3) + 0.42, y1); scrolls(base, cellX(3) + 0.97, y1);
    // the lowest row
    urn(base, cellX(0) + 0.3, y0, P.changeClay, 1.2); stack(base, cellX(0) + 0.86, y0, [P.changeBlue, P.changeGold, P.changePlum, P.changeGreen]);
    fruit(base, cellX(1) + 0.36, y0); candle(base, cellX(1) + 0.78, y0); bottle(base, cellX(1) + 1.03, y0, P.changeGreen, 0.5);
    books(base, cellX(2) + 0.08, y0, [[0.12, 0.6, P.changeRed, P.changeCream], [0.09, 0.7, P.changeTeal], [0.1, 0.54, P.changeGold, P.changeWoodDark], [0.11, 0.66, P.changeBlue]]);
    bell(base, cellX(3) + 0.28, y0); bottle(base, cellX(3) + 0.68, y0, P.changeTeal, 0.66); bottle(base, cellX(3) + 0.96, y0, P.changeRed, 0.44);

    function merged(list) { return list.length ? THREE.mergeGeometries(list, false) : null; }
    function made(fn) { var l = []; fn(l); return merged(l); }
    var JX = cellX(2) + 0.92, GX = [cellX(1) + 0.29, cellX(1) + 0.53], BX = cellX(2) + 0.62, BH = [0.62, 0.4];
    var rounds = [
      { what: 'the blue jar on the bottom shelf comes and goes', cells: [[2, 0]], box: [JX - 0.19, y0, JX + 0.19, y0 + 0.46],
        a: made(function (l) { jar(l, JX, y0, P.changeBlue, 1); }), b: null },
      { what: 'a book on the middle shelf turns from red to green', cells: [[1, 1]], box: [BOOK.x, y1, BOOK.x + BOOK.w, y1 + BOOK.h],
        a: made(function (l) { book(l, BOOK.x, y1, BOOK.w, BOOK.h, P.changeRed); }), b: made(function (l) { book(l, BOOK.x, y1, BOOK.w, BOOK.h, P.changeGreen); }) },
      { what: 'the globe on the top shelf slides from side to side', cells: [[1, 2]], box: [GX[0] - 0.23, y2, GX[1] + 0.23, y2 + 0.6],
        a: made(function (l) { globe(l, GX[0], y2); }), b: made(function (l) { globe(l, GX[1], y2); }) },
      { what: 'the purple bottle on the middle shelf grows and shrinks', cells: [[2, 1]], box: [BX - 0.1, y1, BX + 0.1, y1 + BH[0]],
        a: made(function (l) { bottle(l, BX, y1, P.changePlum, BH[0]); }), b: made(function (l) { bottle(l, BX, y1, P.changePlum, BH[1]); }) },
      { what: 'the whole back of the middle shelf turns lighter and darker', cells: [[0, 1], [1, 1], [2, 1], [3, 1]], box: [-CAB.w / 2 + CAB.t, y1, CAB.w / 2 - CAB.t, y1 + CAB.ch],
        a: made(function (l) { back(l, 1, P.changeBack); }), b: made(function (l) { back(l, 1, P.changeBackB); }) }
    ];
    return { base: merged(base), rounds: rounds };
  }

  // a rectangle's outline, t thick, as one flat geometry at z = 0 (the box round a change, the keyboard's frame)
  function outline(THREE, b, t) {
    var x0 = b[0] - t, y0 = b[1] - t, x1 = b[2] + t, y1 = b[3] + t, v = [];
    function quad(ax, ay, bx, by) { v.push(ax, ay, 0, bx, ay, 0, bx, by, 0, ax, ay, 0, bx, by, 0, ax, by, 0); }
    quad(x0, y0, x1, y0 + t); quad(x0, y1 - t, x1, y1); quad(x0, y0 + t, x0 + t, y1 - t); quad(x1 - t, y0 + t, x1, y1 - t);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    return g;
  }

  M.exhibit({
    id: 'change-blindness',
    title: 'Spot the change',
    fox: 'There’s a cabinet that keeps changing. Can you catch it?',
    room: 'attention',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    terms: ['change-blindness', 'selective-attention'],
    ced: ['2.1.A.5.ii'],
    hint: { pieces: false, keys: 'Click the thing that changes, or Tab to the cabinet, move the frame with the arrow keys and press Enter. Space starts and pauses.', touch: 'Tap the thing that changes.' },
    placard: {
      saw: 'A cabinet of books, jars and curiosities that went gray for a moment about once a second. Each time it came back, one thing was different, then the same again, over and over. Finding it probably took many swaps, even when the change was as big as the whole back of a shelf. With the gap taken out, each change was plain at once.',
      why: 'This is change blindness: failing to notice that something in front of you has changed. You feel as if you see the whole cabinet in detail, but you take in only the few things you are attending to at any moment. The rest is a rough sketch, and a rough sketch can’t tell you that a jar is missing.\n\nUsually a change gives itself away. It makes a small flicker in one place, and that flicker pulls your attention straight to it. The gray gap makes everything flicker at once, so nothing points to the change. All that is left is selective attention: checking one thing at a time, and remembering what it looked like a second ago.\n\nReal life has gaps of its own. A blink, a glance away, a cut in a film or a car passing in front of you can each hide a change in the same way.',
      tryThis: 'Find a change, then press Remove the gap and watch the same swap with nothing in between. Then open Side by side: with both pictures at rest, how long would you need to find the change without the box? Try it on someone else and count the swaps they need.'
    },
    views: [
      // (frame() sets each view's eye and look from the stage's size; these are its answers on a laptop)
      { id: 'see', label: 'See it', eye: [0, CAB.top / 2, 59], look: [0, CAB.top / 2, 0], fov: FOV, deep: DEEP },
      { id: 'both', label: 'Side by side', eye: [(CAB.w + BETWEEN) / 2, CAB.top / 2, 62], look: [(CAB.w + BETWEEN) / 2, CAB.top / 2, 0], fov: FOV, deep: DEEP }
    ],

    // the small model: the cabinet itself, an eighth of its size, one mesh lit by the hall
    build: function (ctx) {
      var THREE = ctx.THREE, C = cabinet(THREE, ctx.pal), S = 0.13;
      var g = THREE.mergeGeometries([C.base].concat(C.rounds.map(function (r) { return r.a; })), false);
      g.translate(0, 0, -CAB.depth / 2); g.scale(S, S, S);
      var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      m.name = 'change-model';
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.2));
      var key = new THREE.DirectionalLight(pal.sun, 1.3); key.position.set(-2.5, 5, 9); sc.add(key);
      function flat(o) { o.fog = false; o.toneMapped = false; o.depthTest = false; o.transparent = true; return new THREE.MeshBasicMaterial(o); }
      var wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshLambertMaterial({ color: pal.changeWall }));
      wall.position.set(0, 10, -0.01);
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshLambertMaterial({ color: pal.changeFloor }));   // (header: a band of the wall)
      floor.position.set(0, -15, 0);
      sc.add(wall, floor);

      /* ---------- Two cabinets: the one you watch, and a second for Side by side ---------- */
      var C = cabinet(THREE, pal), N = C.rounds.length, wood = new THREE.MeshLambertMaterial({ vertexColors: true });
      function stand(name) {
        var g = new THREE.Group(), items = C.rounds.map(function (r) {
          var a = r.a ? new THREE.Mesh(r.a, wood) : null, b = r.b ? new THREE.Mesh(r.b, wood) : null;
          if (a) g.add(a); if (b) g.add(b);
          return { a: a, b: b };
        });
        g.add(new THREE.Mesh(C.base, wood));
        g.name = name; g.matrixAutoUpdate = false; sc.add(g);
        return { g: g, items: items };
      }
      var main = stand('change-cabinet'), copy = stand('change-cabinet-after');
      function dress(s, version) {   // version of the round's change: 0 as it is, 1 changed; the other rounds' as they are
        s.items.forEach(function (it, i) { var ch = i === round && version === 1; if (it.a) it.a.visible = !ch; if (it.b) it.b.visible = ch; });
      }
      // the shutter (the gray gap), the box round a change, the keyboard's frame and a wrong tap's mark: flat, over everything
      var ZF = CAB.depth + 0.1;
      var SHUT = [-CAB.w / 2 - 0.15, -0.02, CAB.w / 2 + 0.15, CAB.top + 0.04];   // what the gap covers: the cabinet and a finger's width round it
      var shutter = new THREE.Mesh(new THREE.PlaneGeometry(SHUT[2] - SHUT[0], SHUT[3] - SHUT[1]), flat({ color: pal.changeGap, opacity: 0 }));
      shutter.position.set(0, (SHUT[1] + SHUT[3]) / 2, ZF); shutter.renderOrder = 5; shutter.visible = false; shutter.name = 'change-shutter';
      var lineMat = flat({ color: pal.ring }), markMat = flat({ color: pal.changeMiss });
      function lineMesh(order) { var m = new THREE.Mesh(new THREE.BufferGeometry(), lineMat); m.position.z = ZF + 0.01; m.renderOrder = order; m.visible = false; return m; }
      var boxA = lineMesh(6), boxB = lineMesh(6), cursor = lineMesh(7);
      var mark = new THREE.Mesh((function () {   // an ×
        var a = new THREE.PlaneGeometry(0.34, 0.05), b = new THREE.PlaneGeometry(0.34, 0.05); a.rotateZ(Math.PI / 4); b.rotateZ(-Math.PI / 4);
        return THREE.mergeGeometries([a, b], false);
      })(), markMat);
      mark.position.z = ZF + 0.02; mark.renderOrder = 8; mark.visible = false; mark.name = 'change-miss';
      var sheet = new THREE.Mesh(new THREE.PlaneGeometry(CAB.w, CAB.top), new THREE.MeshBasicMaterial({ visible: false }));
      sheet.position.set(0, CAB.top / 2, CAB.depth); sheet.name = 'change-sheet';
      sc.add(shutter, cursor, mark, sheet); main.g.add(boxA); copy.g.add(boxB);

      /* ---------- The state ---------- */
      var round = 0, phase = 'ready', how = null, running = false, gap = true, ver = 0, stage = 'show', clock = 0, shut = 0;
      var swaps = 0, found = 0, view = 'see', layout = 'wide', cell = null, missT = 0, grow = 1, note = '', hand = false, ui = {};
      function setShut(k) { shut = k; shutter.material.opacity = k; shutter.visible = k > 0 && view === 'see'; }
      function boxes() {
        var r = C.rounds[round], g = outline(THREE, r.box, 0.045);
        boxA.geometry.dispose(); boxA.geometry = g; boxB.geometry = g;
      }
      function show() {   // what's drawn, from the state
        var both = view === 'both';
        copy.g.visible = both;
        dress(main, both ? 0 : ver); dress(copy, 1);
        boxA.visible = phase === 'found' || both; boxB.visible = both;
        var k = both ? 1 : grow, r = C.rounds[round].box, cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, s = 1 + 0.25 * (1 - k);
        boxA.scale.set(s, s, 1); boxA.position.x = cx * (1 - s); boxA.position.y = cy * (1 - s); lineMat.opacity = 1;
        shutter.visible = shut > 0 && !both;
        floor.visible = !(both && layout === 'tall');   // stacked, the second cabinet hangs below the first, where the floor would be
        cursor.visible = !!cell && !both && phase === 'look';
        mark.visible = missT > 0 && !both;
      }
      function flip() { ver = 1 - ver; }
      function rest() { stage = 'show'; clock = 0; hand = false; setShut(0); }
      function begin(r) {   // start looking for change r
        round = r; phase = 'look'; how = null; swaps = 0; ver = 0; gap = true; note = ''; missT = 0; grow = 1;
        rest(); running = !sctx.reduced(); boxes(); show(); draw();
      }
      function reveal(by) {
        if (phase !== 'look') return;
        phase = 'found'; how = by; note = ''; missT = 0; grow = sctx.reduced() ? 1 : 0;
        if (by === 'tap') found++;
        running = !sctx.reduced() && view === 'see';
        show(); draw();
      }
      function swapOnce() {   // by hand (reduced motion): one swap, the gap a cut
        if (stage !== 'show') return;
        if (gap) { stage = 'hold'; clock = 0; hand = true; setShut(1); flip(); } else { flip(); swaps++; }
        show(); draw();
      }
      // a tap at (x, y) on the cabinet's face, or a shelf chosen by keyboard
      function choose(x, y, byCell) {
        if (phase !== 'look' || view !== 'see') return;
        var r = C.rounds[round], b = r.box, ok;
        if (byCell) ok = r.cells.some(function (c) { return c[0] === byCell[0] && c[1] === byCell[1]; });
        else ok = x >= b[0] - PAD && x <= b[2] + PAD && y >= b[1] - PAD && y <= b[3] + PAD;
        if (ok) { reveal('tap'); return; }
        note = 'Not there. '; missT = MISS; mark.position.x = x; mark.position.y = y; markMat.opacity = 1;
        show(); draw();
      }
      function setCell(c) {
        cell = c;
        if (c) { cursor.geometry.dispose(); cursor.geometry = outline(THREE, [cellX(c[0]), shelfY(c[1]), cellX(c[0]) + CAB.cw, shelfY(c[1]) + CAB.ch], 0.025); }
        show();
      }

      /* ---------- Its controls: a line of words and the buttons for the state it's in ---------- */
      function button(text, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; b.className = cls;
        b.addEventListener('click', fn);
        return b;
      }
      function lineText() {
        var n = 'Change ' + (round + 1) + ' of ' + N + '. ';
        if (view === 'both') return (layout === 'tall' ? 'Top: before. Bottom: after.' : 'Left: before. Right: after.') + ' The box marks what changes.';
        if (phase === 'ready') return 'One thing in this cabinet changes each time it comes back. Tap it when you find it.';
        if (phase === 'look') return n + note + 'Swaps: ' + swaps + '.' + (running || sctx.reduced() ? '' : ' Paused.');
        var s = (how === 'tap' ? 'Found after ' + swaps + (swaps === 1 ? ' swap: ' : ' swaps: ') : 'Here it is: ') + C.rounds[round].what + '.';
        return n + s + (round === N - 1 ? ' You found ' + found + ' of ' + N + ' yourself.' : '');
      }
      function draw() {   // the whole row again (when the state changes); a count alone goes through read()
        var el = ui.el;
        if (!el) return;
        el.textContent = '';
        ui.line = document.createElement('span');
        ui.line.className = 'view-read'; ui.line.setAttribute('role', 'status'); ui.line.textContent = ui.said = lineText();
        var kids = [ui.line], still = sctx.reduced();
        if (view === 'both') { /* the line is all */ }
        else if (phase === 'ready') kids.push(button('Start', 'btn', function () { begin(0); }));
        else if (phase === 'look') {
          kids.push(still ? button('Swap', 'btn', swapOnce) : button(running ? 'Pause' : 'Go', 'btn ghost', toggle), button('Show me', 'btn alt', function () { reveal('shown'); }));
        } else {
          kids.push(round < N - 1 ? button('Next change', 'btn', function () { begin(round + 1); }) : button('Start over', 'btn', function () { found = 0; begin(0); }));
          kids.push(button(gap ? 'Remove the gap' : 'Add the gap', 'btn alt', function () { gap = !gap; if (stage !== 'show') rest(); show(); draw(); }));
          if (still) kids.push(button('Swap', 'btn alt', swapOnce));
        }
        kids.forEach(function (k) { el.appendChild(k); });
      }
      function read() { var t = lineText(); if (ui.line && t !== ui.said) { ui.said = t; ui.line.textContent = t; } }
      function toggle() { if (phase === 'ready') { begin(0); return; } running = !running; if (!running) rest(); show(); draw(); }

      /* ---------- Framing: the cabinet (or both) as large as fits above the view bar ---------- */
      var copyAt = [0, 0];
      // a cabinet at (x, y), its depth leaning toward a camera at (cx, cy) d away (header: both then look straight on)
      function place(s, x, y, cx, cy, d) {
        var m = s.g.matrix.identity();
        m.elements[8] = (cx - x) / d; m.elements[9] = (cy - (y + CAB.top / 2)) / d; m.elements[12] = x; m.elements[13] = y;
        s.g.matrixWorldNeedsUpdate = true;
      }
      function frame(id, out) {
        var st = document.getElementById('stage'), bar = document.getElementById('viewBar');
        var w = Math.max(1, st ? st.clientWidth : 1200), h = Math.max(1, st ? st.clientHeight : 600), above = Math.max(1, h - (bar && !bar.hidden ? bar.offsetHeight : 0));
        var needW = CAB.w + 0.24 + 2 * MARGIN, needH = CAB.top + 2 * MARGIN, cx = 0, cy = CAB.top / 2;
        if (id === 'both') {
          var tall = w / above < 1.5;
          if ((tall ? 'tall' : 'wide') !== layout) { layout = tall ? 'tall' : 'wide'; show(); read(); }
          if (tall) { copyAt = [0, -(CAB.top + BETWEEN)]; cy = -BETWEEN / 2; needH = 2 * CAB.top + BETWEEN + 2 * MARGIN; }
          else { copyAt = [CAB.w + 0.24 + BETWEEN, 0]; cx = (CAB.w + 0.24 + BETWEEN) / 2; needW = 2 * (CAB.w + 0.24) + BETWEEN + 2 * MARGIN; }
        }
        var k = 2 * Math.tan(FOV * Math.PI / 360), d = Math.max(needH / (k * above / h), needW / (k * w / h));
        if (id === 'both') {
          // the second cabinet a whole number of pixels from the first (4 of the page's, whole on any screen's own), so
          // the two are the same picture pixel for pixel, edges and all
          var step = 4 * k * (d + CAB.depth / 2) / h;
          copyAt[0] = Math.round(copyAt[0] / step) * step; copyAt[1] = Math.round(copyAt[1] / step) * step;
          place(main, 0, 0, cx, cy, d); place(copy, copyAt[0], copyAt[1], cx, cy, d);
        } else place(main, 0, 0, 0, CAB.top / 2, d);
        out.look.set(cx, cy, CAB.depth / 2); out.eye.set(cx, cy, CAB.depth / 2 + d);
      }

      boxes(); show();
      return {
        pieces: [sheet],
        update: function (dt, v) {
          if (v !== 'see') return;
          if (missT > 0) { missT = Math.max(0, missT - dt); markMat.opacity = sctx.reduced() ? 1 : Math.min(1, missT / 0.25); if (!missT) { note = ''; read(); } show(); }
          if (phase === 'found' && grow < 1) { grow = Math.min(1, grow + dt / GROW); show(); }
          if (stage === 'show' && !running) return;
          clock += dt;
          if (stage === 'show') {
            if (clock < SHOW) return;
            clock = 0;
            if (gap) stage = 'in'; else { flip(); swaps++; show(); read(); }
          } else if (stage === 'in') {
            setShut(Math.min(1, clock / GAP.fade));
            if (shut >= 1) { stage = 'hold'; clock = 0; flip(); show(); }
          } else if (stage === 'hold') {
            if (clock >= (hand ? GAP.hold + 2 * GAP.fade : GAP.hold)) { stage = hand ? 'show' : 'out'; clock = 0; if (hand) { hand = false; setShut(0); swaps++; show(); read(); } }
          } else {
            setShut(Math.max(0, 1 - clock / GAP.fade));
            if (shut <= 0) { stage = 'show'; clock = 0; swaps++; show(); read(); }
          }
        },
        view: function (id) {
          view = id;
          if (id === 'both') { if (phase === 'ready') begin(0); reveal('shown'); running = false; ver = 0; rest(); }   // it shows the answer, so the change counts as shown
          else if (phase === 'found') running = !sctx.reduced();
          show(); draw();
        },
        camera: frame,
        controls: function (el) { ui.el = el; draw(); },
        grab: function (piece, point) { ui.down = point ? [point.x, point.y] : null; return true; },
        drop: function () { if (ui.down) choose(ui.down[0], ui.down[1]); ui.down = null; },
        focus: function (piece) { setCell(piece ? cell || [0, ROWS - 1] : null); },
        key: function (code, v, piece) {
          if (v !== 'see') return false;
          if (piece && cell) {
            var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[code];
            if (d) { setCell([Math.max(0, Math.min(COLS - 1, cell[0] + d[0])), Math.max(0, Math.min(ROWS - 1, cell[1] + d[1]))]); return true; }
            if (code === 'Enter' || code === 'NumpadEnter') { choose(cellX(cell[0]) + CAB.cw / 2, shelfY(cell[1]) + CAB.ch / 2, cell); return true; }
          }
          if (code === 'Space') { if (sctx.reduced() && phase !== 'ready') swapOnce(); else toggle(); return true; }
          return false;
        },
        leave: function () { ui = {}; view = 'see'; running = false; ver = 0; missT = 0; note = ''; cell = null; rest(); show(); },
        // for scripted checks: the state, and where things are (the space's coordinates)
        debug: function () {
          var r = C.rounds[round];
          return { phase: phase, round: round, rounds: N, how: how, running: running, gap: gap, ver: ver, stage: stage, shut: +shut.toFixed(3), swaps: swaps, found: found, view: view, layout: layout,
            cell: cell, miss: missT > 0, box: r.box, cells: r.cells, what: r.what, z: CAB.depth, show: SHOW, gapT: [GAP.fade, GAP.hold], pad: PAD,
            size: [CAB.w + 0.24, CAB.top], copy: copy.g.visible ? copyAt.slice() : null, cols: COLS, rows: ROWS,
            cellAt: [0, 1, 2, 3].map(function (c) { return [0, 1, 2].map(function (rr) { return [cellX(c) + CAB.cw / 2, shelfY(rr) + CAB.ch / 2]; }); }),
            gapColor: '#' + pal.changeGap.getHexString(), gapBox: SHUT, meshes: main.g.children.length };
        }
      };
    }
  });
})();
