/* Exhibit: Shepard tables (Depth's dome, the south-west nook, a pedestal). Format: registry.js, EXHIBIT and PUZZLES. A puzzle: a long, narrow
   table, a wide one, and four lids. Cover both tabletops. In the picture the two tops are one and the same shape, turned, so the two lids
   that are alike are the ones that fit; the two others are the shapes the tables seem to have. The illusion is Roger Shepard's
   (Mind Sights, 1990); the tables and the lids are ours.
   - The tables are real models (tableGeometry()): the left one 4.8 by 1.4, the right one 2.5 by 2.6. See it is drawn from FAR off, looking down TILT
     (the view's deep: registry.js, EXHIBIT views), where a point is drawn by its x and by y cos TILT − z sin TILT, wherever it is along the
     line of sight. tilts() works out the turn (T) for which the same parallelogram (TOP: its two sides and the angle between them),
     laid down at two angles, is the picture of a rectangle both times: a point (u, v) of the picture is (u, −v / sin TILT) on the
     floor, and the two sides meet at a right angle there only if the sum of their two angles is ± one number.
   - The lids are flat cutouts in the picture's plane (the group sheet, facing See it's camera), never foreshortened: LIDS has their
     sides; a lid fits if its sides are TOP's. They would fit from nowhere else, so See it is the only view.
   - Moving a lid: drag it. Near a table (REACH) it turns to line up with the top, whichever lid it is; let go there, it lies down on
     it. One that fits lies flush; one that doesn't stays raised, rocks for a moment (ROCK) and leaves part of the top bare, and the line
     says so. Let go anywhere else, or when another lid takes its table, it goes back to its place. Keyboard: Tab picks a lid (a bright
     edge), ← and → put it on the left and the right table, ↓ takes it back.
   - Solved when both tops are covered by lids that fit. Then the lids stay, each top's sides get their lengths in pixels, as they
     are on the player's screen (sizeMarks(); MARK), and Slide a lid across moves the left table's lid to the right one
     and turns it by T on the way (SLIDE): it lands on the other exactly.
   - Two layouts (LAYOUTS): the lids to both sides of the tables, or under them on a narrow stage; the lens is worked out to fit
     (the camera hook).
   - Under reduced motion lids are where they go at once, and Slide a lid across is a cut.
   - Everything is unlit, in flat tones by the way a face points; no lens and no light says how far off anything is.
   Colours: --art-shep-* (style.css). Where to change what: the tops' shape, TOP and TILT (the tables follow; T is in debug()); the lids, LIDS;
   where things stand, SPOTS and LAYOUTS; the words, SAY. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var TILT = 30 * D2R, FAR = 3000, DEEP = 40;
  var TOP = { l: 2.5, w: 1.35, angle: 76 * D2R };    // the one shape both tops have in the picture: its sides and the angle between them
  var H = 1, SLAB = 0.13, LEG = 0.15;                // the tables: how high the top is, how thick, and a leg's width
  // the lengths: which sides of each table have one (from corner to corner, as corners() gives them), how far out, the line's and its ends' size, seconds to come
  var MARK = { sides: [[2, 1], [0, 1]], out: 0.24, line: 0.035, tick: 0.2, fade: 0.5 };
  var REACH = 1.1, MOVE = 0.28, ROCK = 0.8, SLIDE = 1.8;   // how near a top a lid counts as over it; seconds: a lid's glide, its rocking, the slide across
  var SPOTS = [{ x: -1.75, y: 0.35 }, { x: 1.62, y: -0.1 }];   // the middles of the two tops, in the picture (units; y up)
  var FLOOR = { z: 1.25, r: 3.75 };
  // the angles (from the picture's x axis) of the long side in the left table and in the right one, by which both are rectangles
  function tilts() {
    var s2 = Math.pow(Math.sin(TILT), 2), sum = Math.acos(Math.cos(TOP.angle) * (1 + s2) / (1 - s2));
    return [(sum + TOP.angle) / 2, (TOP.angle - sum) / 2];
  }
  var ANGLE = tilts(), T = ANGLE[1] - ANGLE[0];
  // long and short sides (l, w); at: which place in the layouts it starts from, and how it lies there (degrees)
  var LIDS = [
    { id: 'gold', name: 'gold', l: TOP.l * 1.2, w: TOP.w * 0.79, turn: 24 },
    { id: 'blue', name: 'blue', l: TOP.l, w: TOP.w, turn: -17 },
    { id: 'red', name: 'red', l: TOP.l, w: TOP.w, turn: 38 },
    { id: 'green', name: 'green', l: TOP.l * 0.83, w: TOP.w * 1.24, turn: 8 }
  ];
  function fits(lid) { return Math.abs(lid.l - TOP.l) < 1e-9 && Math.abs(lid.w - TOP.w) < 1e-9; }
  // the lids' places, and the picture's size and middle with them: beside the tables, or under them
  var LAYOUTS = [
    { homes: [[-5.1, 0.95], [-5.1, -1.65], [5.15, 0.75], [5.15, -1.6]], w: 13.8, h: 5, y: -0.4 },
    { homes: [[-1.7, -3.35], [1.75, -3.35], [-1.7, -5.25], [1.75, -5.25]], w: 7, h: 8.4, y: -2.2 }
  ];
  var RIGHT = [1, 0, 0], UP = [0, Math.cos(TILT), -Math.sin(TILT)], TOWARD = [0, Math.sin(TILT), Math.cos(TILT)];
  function onSheet(x, y, off) { return [0, 1, 2].map(function (i) { return RIGHT[i] * x + UP[i] * y + TOWARD[i] * (off || 0); }); }   // a place in the picture, in the space
  function lensOf(o, aspect, share) { return 2 * Math.atan(Math.max(o.h / share, o.w / aspect) / 2 * 1.04 / FAR) / D2R; }
  function layoutFor(aspect, share) { return aspect / share < 1.5 ? 1 : 0; }
  function corners(l, w, grow) {   // a parallelogram's corners round its middle, its long side along x; grow: moved out by that much on every side
    var c = Math.cos(TOP.angle), s = Math.sin(TOP.angle), e = (grow || 0) / s, L = l / 2 + e, W = w / 2 + e;   // the short side goes down from the long one's end, at TOP.angle to it
    return [[-L - W * c, W * s], [L - W * c, W * s], [L + W * c, -W * s], [-L + W * c, -W * s]];
  }
  var SAY = {
    back: function (n) { return 'The ' + n + ' lid is back in its place.'; },
    yes: function (n) { return 'The ' + n + ' lid fits. Now the other table.'; },
    no: function (n) { return 'The ' + n + ' lid doesn’t fit: too long one way, too short the other.'; },
    across: 'One lid covers both tables.', focus: function (n) { return 'The ' + n + ' lid.'; }
  };

  /* A table's middle on the floor, its real length and width, and which way its long side runs (radians round y), from its place in the picture */
  function realTable(i) {
    var s = Math.sin(TILT), a = ANGLE[i], b = a - TOP.angle;
    var e1 = [TOP.l * Math.cos(a), -TOP.l * Math.sin(a) / s], e2 = [TOP.w * Math.cos(b), -TOP.w * Math.sin(b) / s];
    return { x: SPOTS[i].x, z: (H * Math.cos(TILT) - SPOTS[i].y) / s, l: Math.hypot(e1[0], e1[1]), w: Math.hypot(e2[0], e2[1]), yaw: Math.atan2(-e1[1], e1[0]), square: (e1[0] * e2[0] + e1[1] * e2[1]) };
  }
  // both tables as one geometry, each face in its tone; inlay: a dark line a little in from the edge of each top
  function tableGeometry(THREE, pal) {
    var parts = [], tones = { top: pal.shepTop, front: pal.shepSide, side: pal.shepShade, under: pal.shepShade };
    function box(t, x, y, z, sx, sy, sz, top) {
      var g = new THREE.BoxGeometry(sx, sy, sz).toNonIndexed(); g.translate(x, y, z); g.rotateY(t.yaw); g.translate(t.x, 0, t.z);
      var n = g.attributes.normal, col = [];
      for (var i = 0; i < n.count; i++) {
        var c = n.getY(i) > 0.5 ? (top || tones.front) : n.getY(i) < -0.5 ? tones.under : n.getZ(i) > Math.abs(n.getX(i)) ? tones.front : tones.side;
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv');
      parts.push(g);
    }
    [0, 1].forEach(function (i) {
      var t = realTable(i), dx = t.l / 2 - LEG * 0.9, dz = t.w / 2 - LEG * 0.9;
      box(t, 0, H - SLAB / 2, 0, t.l, SLAB, t.w, tones.top);
      [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(t, a * dx, (H - SLAB) / 2, b * dz, LEG, H - SLAB, LEG); }); });
    });
    return THREE.mergeGeometries(parts, false);
  }

  M.exhibit({
    id: 'shepard-tables',
    title: 'Shepard tables',
    fox: 'There are two tables without their lids in one of the nooks. Can you find the ones that fit?',
    room: 'depth-annex',
    kind: 'pedestal',
    slot: { nook: 225 },
    puzzle: true,
    terms: ['top-down-processing', 'perceptual-constancy', 'monocular-depth-cues'],
    ced: ['2.1.A.1', '2.1.B.2', '2.1.B.3'],
    card: {
      start: { text: 'Find the lid that covers each tabletop exactly, edge to edge. Two of the four are spares.', keys: 'Drag a lid onto a table. With the keyboard, Tab picks a lid, the left and right arrow keys put it on a table, and the down arrow key takes it back.', touch: 'Drag a lid onto a table.' },
      why: 'The two tabletops are the same shape and the same size. One is only turned. But your brain sees solid tables, not flat shapes. Edges that run away from you take up less room in a picture, so it stretches them back: the left table looks longer, the right one wider.',
      more: 'This is usually a help. It’s how a half-open door still looks like a rectangle, which is **perceptual constancy**. Your brain uses what it knows about tables and floors before you can do anything about it, which is **top-down processing**, so knowing the answer doesn’t make the tops look alike. The psychologist Roger Shepard published this illusion in 1990.',
      tip: 'Drag a lid onto each table',
      then: { title: 'Check for yourself', text: 'The numbers are each side’s length on your screen, in pixels. Slide a lid across: one lid covers both tables.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: onSheet(0, LAYOUTS[0].y, FAR), look: onSheet(0, LAYOUTS[0].y), deep: DEEP, fov: lensOf(LAYOUTS[0], 9, 0.85) }
    ],

    // the small model: the two tables (one mesh, lit by the hall; its tones made lighter, since a nook is dim)
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.112, g = tableGeometry(THREE, ctx.pal);
      g.translate(-0.12, 0, -FLOOR.z); g.scale(S, S, S);
      var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, color: new THREE.Color(2.4, 2.4, 2.4) })); m.name = 'shepard-tables-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, solved = sctx.isSolved();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      /* ---------- The tables, on a round floor, each with its shadow straight under it ---------- */
      var tables = new THREE.Mesh(tableGeometry(THREE, pal), flat({ vertexColors: true })); tables.name = 'shepard-tables';
      var floor = new THREE.Mesh(new THREE.CylinderGeometry(FLOOR.r, FLOOR.r, 0.25, 96), [flat({ color: pal.shepFloorEdge }), flat({ color: pal.shepFloor }), flat({ color: pal.shepFloorEdge })]);
      floor.position.set(0, -0.125, FLOOR.z); floor.name = 'shepard-floor';
      var under = [0, 1].map(function (i) { var t = realTable(i), g = new THREE.PlaneGeometry(t.l, t.w); g.rotateX(-Math.PI / 2); g.rotateY(t.yaw); g.translate(t.x, 0.004, t.z); return g; });
      sc.add(floor, new THREE.Mesh(THREE.mergeGeometries(under, false), flat({ color: pal.shepUnder })), tables);

      /* ---------- The lids, on a sheet that faces See it's camera, over everything ---------- */
      var sheet = new THREE.Group(); sheet.name = 'shepard-lids'; sheet.position.fromArray(TOWARD).multiplyScalar(8);
      sheet.rotation.x = -TILT; sc.add(sheet);
      function over(o) { o.transparent = true; o.depthTest = false; o.depthWrite = false; return flat(o); }
      function shape(pts, hole) {
        var s = new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
        if (hole) s.holes.push(new THREE.Path(hole.map(function (p) { return new THREE.Vector2(p[0], p[1]); })));
        return new THREE.ShapeGeometry(s);
      }
      var shadeMat = over({ color: 0x000000, opacity: 0.3 }), edgeMat = over({ color: pal.shepFocus });
      var lids = LIDS.map(function (L, i) {
        var g = new THREE.Group(), color = pal['shep' + L.id[0].toUpperCase() + L.id.slice(1)], line = color.clone().lerp(pal.shepFocus, 0.45);
        var shade = new THREE.Mesh(shape(corners(L.l, L.w)), shadeMat), fill = new THREE.Mesh(shape(corners(L.l, L.w)), over({ color: color }));
        var inlay = new THREE.Mesh(shape(corners(L.l, L.w, -0.13), corners(L.l, L.w, -0.165)), over({ color: line }));
        var edge = new THREE.Mesh(shape(corners(L.l, L.w, 0.09), corners(L.l, L.w, 0.02)), edgeMat);
        fill.name = 'shepard-lid-' + L.id; edge.visible = false;
        g.add(shade, edge, fill, inlay); sheet.add(g);
        return { i: i, L: L, g: g, shade: shade, parts: [shade, edge, fill, inlay], edge: edge, x: 0, y: 0, a: L.turn * D2R, lift: 0, on: -1, held: false, go: null, rock: 0 };
      });
      var stack = [], layout = 0, ui = {}, said = '', slide = null, across = false, shift = null;
      function restack(l) {   // l on top of the others
        stack = stack.filter(function (q) { return q !== l; }); stack.push(l);
        stack.forEach(function (q, n) { q.g.position.z = n * 0.01; q.parts.forEach(function (m, k) { m.renderOrder = 10 + n * 5 + k; }); });
      }
      lids.forEach(restack);
      function put(l) {
        l.g.position.x = l.x; l.g.position.y = l.y;
        var a = l.a + (l.rock > 0 ? 0.07 * Math.sin((ROCK - l.rock) / ROCK * 3 * Math.PI) * l.rock / ROCK : 0);
        l.g.rotation.z = a;
        // its shadow falls straight down the picture, by how far it's lifted
        var d = 0.02 + 0.13 * l.lift; l.shade.position.set(-d * Math.sin(a), -d * Math.cos(a), 0); l.shade.visible = l.lift > 0.01;
      }
      function near(to, from) { var d = (to - from) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI; return from + d; }   // the same lie of a lid (half a turn changes nothing) that's the least turn away
      function overTable(l) { var b = -1; SPOTS.forEach(function (s, i) { if (Math.hypot(l.x - s.x, l.y - s.y) < REACH) b = i; }); return b; }
      function home(l) { var h = LAYOUTS[layout].homes[l.i]; return { x: h[0], y: h[1], a: near(l.L.turn * D2R, l.a), lift: 0.45 }; }
      function lieOn(l, t) { return { x: SPOTS[t].x, y: SPOTS[t].y, a: near(ANGLE[t], l.a), lift: fits(l.L) ? 0 : 0.45 }; }
      function send(l, to, then) {   // a glide to a place, or at once
        l.go = { from: { x: l.x, y: l.y, a: l.a, lift: l.lift }, to: to, k: 0, then: then };
        if (sctx.reduced()) finish(l);
      }
      function finish(l) { var g = l.go; l.go = null; l.x = g.to.x; l.y = g.to.y; l.a = g.to.a; l.lift = g.to.lift; put(l); if (g.then) g.then(); }
      function tell(t) { said = t; sctx.line(t); }
      function takeOff(l, quiet) { l.on = -1; l.rock = 0; send(l, home(l)); if (!quiet) tell(SAY.back(l.L.name)); }
      function layDown(l, t) {
        lids.forEach(function (q) { if (q !== l && q.on === t) takeOff(q, true); });
        l.on = t; l.rock = 0; restack(l);
        send(l, lieOn(l, t), function () {
          if (l.on !== t) return;
          if (!fits(l.L)) { if (!sctx.reduced()) l.rock = ROCK; tell(SAY.no(l.L.name)); return; }
          if (lids.filter(function (q) { return q.on >= 0 && fits(q.L); }).length === 2) { solved = true; said = ''; focus(null); sctx.solve(); read(); }
          else tell(SAY.yes(l.L.name));
        });
      }
      function focus(piece) { lids.forEach(function (l) { l.edge.visible = !!piece && l.g === piece && !solved; if (l.edge.visible) { restack(l); tell(l.on >= 0 ? (fits(l.L) ? 'The ' + l.L.name + ' lid, on the ' + (l.on ? 'right' : 'left') + ' table.' : SAY.no(l.L.name)) : SAY.focus(l.L.name)); } }); }
      function byPiece(p) { return lids.filter(function (l) { return l.g === p; })[0] || null; }
      function lay(all) {   // everything where it belongs, at once (all: the solved lids on their tables)
        if (all) { var n = 0; lids.forEach(function (l) { if (fits(l.L)) l.on = n++; }); }
        lids.forEach(function (l) { l.go = null; l.rock = 0; l.held = false; var p = l.on >= 0 ? lieOn(l, l.on) : home(l); l.x = p.x; l.y = p.y; l.a = p.a; l.lift = p.lift; put(l); });
      }

      /* ---------- Solved: one lid slides from the left table to the right one and back ---------- */
      function slider() { return lids.filter(function (l) { return l.on === 0; })[0]; }
      function setSlide(k) {
        var l = slider(), e = k * k * (3 - 2 * k), a = ANGLE[0] + T * e;
        l.x = SPOTS[0].x + (SPOTS[1].x - SPOTS[0].x) * e; l.y = SPOTS[0].y + (SPOTS[1].y - SPOTS[0].y) * e; l.a = a; l.lift = Math.sin(Math.PI * k); put(l);
      }
      function goAcross() {
        if (!solved || !slider()) return;
        across = !across; restack(slider());
        if (slide == null) slide = across ? 0 : 1;
        if (sctx.reduced()) { slide = across ? 1 : 0; setSlide(slide); slide = null; }
        tell(across ? SAY.across : ''); read();
      }

      var plane = new THREE.Plane(), _p = new THREE.Vector3(), _n = new THREE.Vector3().fromArray(TOWARD);
      function onRay(ray) { plane.setFromNormalAndCoplanarPoint(_n, sheet.position); return ray && ray.intersectPlane(plane, _p) ? sheet.worldToLocal(_p) : null; }
      function read() {
        if (!ui.go) return;
        ui.go.hidden = !solved; ui.go.textContent = across ? 'Slide it back' : 'Slide a lid across';
      }
      lay(solved);

      /* ---------- Solved: how long each top's sides are on the player's screen, in pixels ---------- */
      var inkMat = over({ color: pal.shepFocus }), marks = { k: solved ? 1 : 0, px: 0, labels: [] };
      SPOTS.forEach(function (s, i) {
        var g = new THREE.Group(), c = corners(TOP.l, TOP.w), cosA = Math.cos(ANGLE[i]), sinA = Math.sin(ANGLE[i]);
        g.position.set(s.x, s.y, 0.2); sheet.add(g);
        c = c.map(function (p) { return [p[0] * cosA - p[1] * sinA, p[0] * sinA + p[1] * cosA]; });
        MARK.sides[i].forEach(function (n) {   // n: the side from corner n to the next
          var p = c[n], q = c[(n + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], o = [d[1], -d[0]];
          if (o[0] * (p[0] + q[0]) + o[1] * (p[1] + q[1]) < 0) o = [-o[0], -o[1]];   // (away from the middle)
          function bar(x, y, along, len, w) { var b = new THREE.PlaneGeometry(len, w); b.rotateZ(Math.atan2(along[1], along[0])); b.translate(x, y, 0); return b; }
          function at(k, out) { return [p[0] + d[0] * l * k + o[0] * out, p[1] + d[1] * l * k + o[1] * out]; }
          var e0 = at(0, MARK.out), e1 = at(1, MARK.out), m = at(0.5, MARK.out), line = new THREE.Mesh(THREE.mergeGeometries([bar(m[0], m[1], d, l, MARK.line), bar(e0[0], e0[1], o, MARK.tick, MARK.line), bar(e1[0], e1[1], o, MARK.tick, MARK.line)], false), inkMat);
          line.renderOrder = 60; g.add(line);
          var cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
          var tag = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), over({ map: tex })); tag.name = 'shepard-length'; tag.renderOrder = 61; tag.position.set(at(0.5, MARK.out)[0], at(0.5, MARK.out)[1], 0); g.add(tag);
          marks.labels.push({ tag: tag, cv: cv, tex: tex, len: l, out: o, mid: tag.position.clone(), text: '' });
        });
      });
      function css(c) { return '#' + c.getHexString(); }
      // the numbers, drawn for the size the picture has now: px is how many of the screen's pixels a unit of the picture takes
      function sizeMarks(px) {
        if (Math.abs(px - marks.px) < 0.02) return;
        marks.px = px;
        var size = Math.max(13, Math.min(20, px * 0.24)), R = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
        marks.labels.forEach(function (b) {
          var g = b.cv.getContext('2d'), font = '700 ' + size * R + 'px Lato, sans-serif';
          b.text = Math.round(b.len * px) + ' px'; g.font = font;
          var w = Math.ceil(g.measureText(b.text).width + 12 * R), h = Math.ceil(size * 1.5 * R);
          b.cv.width = w; b.cv.height = h; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillStyle = css(pal.gallery); g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill();
          g.fillStyle = css(pal.shepFocus); g.fillText(b.text, w / 2, h * 0.53);
          b.tex.dispose(); b.tex.needsUpdate = true;
          b.tag.scale.set(w / R / px, h / R / px, 1);
        });
      }
      function showMarks() {
        inkMat.opacity = marks.k; inkMat.visible = marks.k > 0;
        marks.labels.forEach(function (b) { b.tag.material.opacity = marks.k; b.tag.visible = marks.k > 0; });
      }
      showMarks();

      return {
        pieces: function () { return solved ? [] : lids.map(function (l) { return l.g; }); },
        grab: function (piece, point) {
          var l = byPiece(piece);
          if (!l || solved) return false;
          l.go = null; l.rock = 0; l.on = -1; l.held = true; restack(l);
          sheet.worldToLocal(_p.copy(point)); shift = [l.x - _p.x, l.y - _p.y];
          return true;
        },
        drag: function (dx, dy, id, piece, ray) {
          var l = byPiece(piece), p = l && l.held && onRay(ray);
          if (!p) return;
          var o = LAYOUTS[layout], w = o.w / 2 - 0.6, h = o.h / 2 - 0.5;
          l.x = Math.max(-w, Math.min(w, p.x + shift[0])); l.y = Math.max(o.y - h, Math.min(o.y + h, p.y + shift[1])); put(l);
        },
        drop: function (piece) {
          var l = byPiece(piece); if (!l) return;
          l.held = false;
          var t = overTable(l); if (t >= 0) layDown(l, t); else takeOff(l);
        },
        focus: focus,
        key: function (code, id, piece) {
          if (code === 'Space' && solved) { goAcross(); return true; }
          var l = byPiece(piece); if (!l || solved) return false;
          if (code === 'ArrowLeft' || code === 'ArrowRight') { var t = code === 'ArrowRight' ? 1 : 0; if (l.on !== t) layDown(l, t); return true; }
          if (code === 'ArrowDown') { if (l.on >= 0) takeOff(l); return true; }
          return code === 'ArrowUp';
        },
        update: function (dt) {
          lids.forEach(function (l) {
            if (l.held) {   // turning to line up with the table it's over, or back as it lay
              var t = overTable(l), a = near(t >= 0 ? ANGLE[t] : l.L.turn * D2R, l.a), k = sctx.reduced() ? 1 : 1 - Math.exp(-dt * 12);
              l.a += (a - l.a) * k; l.lift += (1 - l.lift) * k; put(l);
            } else if (l.go) {
              var g = l.go; g.k = Math.min(1, g.k + dt / (MOVE + 0.05 * Math.hypot(g.to.x - g.from.x, g.to.y - g.from.y)));
              if (g.k >= 1) { finish(l); return; }
              var e = 1 - Math.pow(1 - g.k, 3);
              l.x = g.from.x + (g.to.x - g.from.x) * e; l.y = g.from.y + (g.to.y - g.from.y) * e; l.a = g.from.a + (g.to.a - g.from.a) * e; l.lift = g.from.lift + (g.to.lift - g.from.lift) * e; put(l);
            } else if (l.rock > 0) { l.rock = Math.max(0, l.rock - dt); put(l); }
          });
          if (solved && marks.k < 1) { marks.k = sctx.reduced() ? 1 : Math.min(1, marks.k + dt / MARK.fade); showMarks(); }
          if (slide != null) {
            slide = Math.max(0, Math.min(1, slide + (across ? dt : -dt) / SLIDE)); setSlide(slide);
            if (slide === (across ? 1 : 0)) slide = null;
          }
        },
        camera: function (id, out) {
          var n = layoutFor(out.aspect, out.share), o = LAYOUTS[n];
          if (n !== layout) { layout = n; lids.forEach(function (l) { if (l.on < 0 && !l.held) { var h = home(l); l.go = null; l.x = h.x; l.y = h.y; put(l); } }); }
          if (!marks.h) marks.h = document.getElementById('view');
          // (the picture fits between the line along the top and the controls, in the middle of what's left)
          var high = Math.max(1, marks.h.clientHeight), top = marks.h.clientWidth < 760 ? 112 : 56;
          out.fov = lensOf(o, out.aspect, Math.max(0.3, out.share - top / high));
          var px = high / (2 * FAR * Math.tan(out.fov * D2R / 2)), y = o.y + top / 2 / px;
          out.eye.fromArray(onSheet(0, y, FAR)); out.look.fromArray(onSheet(0, y)); sizeMarks(px);
        },
        controls: function (el) {
          ui.go = document.createElement('button'); ui.go.type = 'button'; ui.go.className = 'btn alt'; ui.go.addEventListener('click', goAcross);
          el.appendChild(ui.go); read();
        },
        leave: function () { ui = {}; said = ''; slide = null; across = false; lids.forEach(function (l) { l.edge.visible = false; }); lay(false); marks.k = solved ? 1 : 0; showMarks(); },
        again: function () { solved = false; lids.forEach(function (l) { l.on = -1; }); lay(false); marks.k = 0; showMarks(); },
        // for scripted checks: what lies where, in the picture's units and as places in the space, and the tables as they really are
        debug: function () {
          return { solved: solved, across: across, marks: { k: marks.k, px: marks.px, text: marks.labels.map(function (b) { return b.text; }) }, layout: layout, spots: SPOTS, angle: ANGLE, turn: T, top: TOP, said: said, moving: slide != null || lids.some(function (l) { return !!l.go || l.rock > 0; }),
            real: [0, 1].map(realTable), homes: LAYOUTS[layout].homes, size: [LAYOUTS[layout].w, LAYOUTS[layout].h, LAYOUTS[layout].y],
            at: SPOTS.map(function (s) { return onSheet(s.x, s.y, 8); }), topColor: '#' + pal.shepTop.getHexString(),
            lids: lids.map(function (l) { return { id: l.L.id, l: l.L.l, w: l.L.w, fits: fits(l.L), on: l.on, x: l.x, y: l.y, a: l.a, lift: l.lift, edge: l.edge.visible, at: onSheet(l.x, l.y, 8), color: '#' + pal['shep' + l.L.id[0].toUpperCase() + l.L.id.slice(1)].getHexString() }; }) };
        }
      };
    }
  });
})();
