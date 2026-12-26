/* Exhibit: the Ames window (Depth's dome, against its west wall, full size, with a jump). Format: registry.js, EXHIBIT.
   A flat board cut and painted to look like a window seen from one side turns all the way round
   on a rod, yet seems to swing back and forth; a rod pushed through one pane turns the way it
   really does, so it seems to pass through the frame.
   - Two of it, one exhibit: the big one in the dome (3.2 m wide, BIG), which turns whether or not you're looking and which
     you can walk right up to and see go round; and one in a dark space of its own, which you jump into from the ring beside
     the big one's (the jump field). perform() builds and runs either, so their views, controls and keys are the same.
   - See it: the big one from its own ring, straight across the dome, 9.6 m from its axis with its
     middle at eye level. From there real perspective makes whichever side is nearer at most 1.4
     times the other, less than the 1.75 to 1 painted into the board, so the tall side is the taller on
     screen at every angle, which is what keeps it looking like the near one (a ring nearer than about
     6 m would lose that at some angles). The jump's is straight on through a narrow lens (fov 9 from 30
     units away, the hollow mask's idea), where real perspective changes the two sides by only 12%. From
     above and Side by side show what's really there; the big one's From above leaves the dome out (its
     hanging lamp and ceiling would be in the way) and has its floor.
   - Controls: Pause / Turn, Speed, Add the rod / Remove the rod (it slides in through the pane
     and lands softly, and leaves quicker, gathering speed; at once under reduced motion), and a line that counts the full turns made, so the proof is
     there without leaving See it. Drag turns it by hand; ← → turn it 15°; Space starts and stops
     it. Under reduced motion it turns only when asked, in the hall too. Leaving keeps its angle and speed, takes
     the rod out, sets it turning again and starts the count again.
   - You can't reach the board as it turns: a round shape a little wider than its sweep stands
     round it, taller than the board, which keeps the camera out as well. The rod is only ever in while
     the exhibit is open.
   - It would stand in the hollow dragon's See it when you move far to the left there, so it isn't drawn
     while that's open (that exhibit's without field). The dragon is out of this one's See it.
   - The picture (BOARD below) is worked out: a real window frame (W0 × H0, bars BAR wide and DEEP deep, COLS × ROWS panes)
     turned YAW about its upright axis and seen from D away at the height of its middle, projected onto a flat sheet. Every
     face that would show from there becomes a flat patch of paint: the front of the bars, the left outer side and the
     right-hand side of every pane's opening (all face the same way, so all are one shade), the sills of the lower panes
     (lightest) and the undersides over the upper ones (darkest). What would be seen through each pane is cut out, so the rod
     can pass through.
     Painted the same on both sides (the back is the front seen from behind), as a real one is.
   - The numbers: YAW 45° and D 5.7 make the tall side 1.75 times the short one (a strong slant that still reads as an
     ordinary window) on a board 1.2 times as wide as it is tall;
     DEEP 0.34 makes the painted sides a quarter of a pane wide, enough to read as thickness. The sills and
     undersides come out thin (the eye is level with the middle bar); a higher eye would show
     more of them but slope the top and bottom edges differently, and the trapezoid must stay
     symmetric to turn evenly.
   - The board is unlit (its paint is the only shading, as it turns it never darkens: a real
     change of shading would be a true cue to its turn) and not tone mapped, so its colours are
     the palette's. The rod, its ball and the stand are lit: their shading, and the rod's
     covering and being covered by the frame, are what show its real turn.
   - The rod crosses the board at the middle of the upper middle pane's opening, ROD.lean off the
     board's normal, so it and the board are never both edge-on.
   - The hall's is unlit too, but tone mapped with the hall and warmed toward its lamplight, like the
     dragon's paper; the board and the stand it turns on are one mesh, coloured by vertex.
   - THICK is as thin as a real one's plywood for its size: a thick sheet's cut edges show on one
     side of every pane as it turns, a true cue to which way it faces.
   - bounds: the big one turns in the hall by itself, so where it is can't be measured from where it was built; a
     sphere round its whole sweep, the rod's too, says when Depth's doorway doesn't show it (engine/sight.js).
   Colours: --art-trap-* (style.css); the jump's lights and both stands are the hollow mask's. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  /* ---------- The painted board ----------
     Board coordinates: x across (0 on the turning axis, the middle of the board's width; the tall
     side at −x), y up (0 at the height of the eye it was drawn for), the sheet in the plane z = 0
     and THICK thick. patches(): every patch of paint as { pts: [[x, y], …] (counter-clockwise,
     convex), tone: "face" | "side" | "sill" | "under" }; holes: the cut-out of each pane, by
     [row][col]; outline: the sheet's edge. */
  var BOARD = (function () {
    var W0 = 4.4, H0 = 2, BAR = 0.2, DEEP = 0.34, COLS = 3, ROWS = 2, YAW = 45 * D2R, D = 5.7, THICK = 0.024;
    var cs = Math.cos(YAW), sn = Math.sin(YAW);
    // a point of the real frame (x across, y up, z toward the viewer from its front face) on the sheet
    function raw(x, y, z) { var X = x * cs + z * sn, Z = -x * sn + z * cs, s = D / (D - Z); return [X * s, y * s]; }
    var xl = raw(-W0 / 2, H0 / 2, -DEEP)[0], xr = raw(W0 / 2, 0, 0)[0], MID = (xl + xr) / 2;
    function P(x, y, z) { var p = raw(x, y, z || 0); return [p[0] - MID, p[1]]; }
    function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
    function ccw(p) { return area(p) < 0 ? p.slice().reverse() : p; }
    // the part of a convex polygon inside another (both counter-clockwise)
    function clip(subject, by) {
      var out = subject;
      for (var i = 0; i < by.length && out.length; i++) {
        var a = by[i], b = by[(i + 1) % by.length], inp = out; out = [];
        var side = function (p) { return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); };
        for (var k = 0; k < inp.length; k++) {
          var p = inp[k], q = inp[(k + 1) % inp.length], sp = side(p), sq = side(q);
          if (sp >= 0) out.push(p);
          if ((sp >= 0) !== (sq >= 0)) { var t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
        }
      }
      return out;
    }
    function rect(x0, x1, y0, y1, z) { return ccw([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]); }
    var pw = (W0 - (COLS + 1) * BAR) / COLS, ph = (H0 - (ROWS + 1) * BAR) / ROWS;
    var patches = [], holes = [], r, c;
    function paint(pts, tone) { if (pts.length >= 3 && Math.abs(area(pts)) > 1e-7) patches.push({ pts: pts, tone: tone }); }
    for (r = 0; r <= ROWS; r++) { var ry = -H0 / 2 + r * (ph + BAR); paint(rect(-W0 / 2, W0 / 2, ry, ry + BAR), 'face'); }   // the rails
    for (r = 0; r < ROWS; r++) {
      var y0 = -H0 / 2 + BAR + r * (ph + BAR), y1 = y0 + ph;
      holes.push([]);
      for (c = 0; c <= COLS; c++) { var bx = -W0 / 2 + c * (pw + BAR); paint(rect(bx, bx + BAR, y0, y1), 'face'); }             // the upright bars
      for (c = 0; c < COLS; c++) {
        var x0 = -W0 / 2 + BAR + c * (pw + BAR), x1 = x0 + pw, open = rect(x0, x1, y0, y1, 0);
        // inside the opening: the side of the bar on its right, its sill (below the eye) or the underside over it (above)
        paint(clip(ccw([P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, -DEEP), P(x1, y0, -DEEP)]), open), 'side');
        if (y0 < 0) paint(clip(ccw([P(x0, y0, 0), P(x1, y0, 0), P(x1, y0, -DEEP), P(x0, y0, -DEEP)]), open), 'sill');
        if (y1 > 0) paint(clip(ccw([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, -DEEP), P(x0, y1, -DEEP)]), open), 'under');
        holes[r].push(clip(rect(x0, x1, y0, y1, -DEEP), open));                                                                 // what's seen through it
      }
    }
    paint(ccw([P(-W0 / 2, -H0 / 2, 0), P(-W0 / 2, H0 / 2, 0), P(-W0 / 2, H0 / 2, -DEEP), P(-W0 / 2, -H0 / 2, -DEEP)]), 'side');   // the frame's outer side
    var outline = ccw([P(-W0 / 2, -H0 / 2, -DEEP), P(-W0 / 2, -H0 / 2, 0), P(W0 / 2, -H0 / 2, 0), P(W0 / 2, H0 / 2, 0), P(-W0 / 2, H0 / 2, 0), P(-W0 / 2, H0 / 2, -DEEP)]);
    function centre(p) { var x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; }
    var tall = P(-W0 / 2, H0 / 2, 0), short = P(W0 / 2, H0 / 2, 0);
    // the height of the sheet's lower edge at x (under the turning axis: where the stand's rod meets it)
    function foot(x) { var a = P(-W0 / 2, -H0 / 2, 0), b = P(W0 / 2, -H0 / 2, 0); return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }

    /* geometry(THREE, tones, stand) → a BufferGeometry (position, normal, color; not indexed): both painted faces
       (the back is the front seen from behind), the cut edge round the sheet and round each pane, and, with
       stand: { to, r, color }, the rod it turns on from the sheet's lower edge down to y = to, so a small model is
       one mesh. tones: { face, side, sill, under, edge } as THREE.Color. */
    function geometry(THREE, tones, stand) {
      var pos = [], nor = [], col = [], h = THICK / 2;
      function tri(a, b, c2, n, t) { [a, b, c2].forEach(function (p) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(t.r, t.g, t.b); }); }
      patches.forEach(function (pt) {
        var p = pt.pts, t = tones[pt.tone];
        for (var i = 1; i < p.length - 1; i++) {
          tri([p[0][0], p[0][1], h], [p[i][0], p[i][1], h], [p[i + 1][0], p[i + 1][1], h], [0, 0, 1], t);
          tri([p[0][0], p[0][1], -h], [p[i + 1][0], p[i + 1][1], -h], [p[i][0], p[i][1], -h], [0, 0, -1], t);
        }
      });
      function wall(poly, out) {   // the cut edge along a loop; out: facing away from its inside (the sheet's own edge) or into it (a pane's)
        for (var i = 0; i < poly.length; i++) {
          var a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
          var n = out ? [dy / l, -dx / l, 0] : [-dy / l, dx / l, 0];
          var A = [a[0], a[1], h], B = [b[0], b[1], h], C = [b[0], b[1], -h], Dn = [a[0], a[1], -h];
          if (out) { tri(A, Dn, C, n, tones.edge); tri(A, C, B, n, tones.edge); } else { tri(A, C, Dn, n, tones.edge); tri(A, B, C, n, tones.edge); }
        }
      }
      wall(outline, true);
      holes.forEach(function (row) { row.forEach(function (hole) { wall(hole, false); }); });
      if (stand) {
        var top = foot(0), cyl = new THREE.CylinderGeometry(stand.r, stand.r, top - stand.to, 10, 1, false).toNonIndexed();
        cyl.translate(0, (top + stand.to) / 2, 0);
        var cp = cyl.attributes.position.array, cn = cyl.attributes.normal.array;
        for (var i = 0; i < cp.length; i += 3) { pos.push(cp[i], cp[i + 1], cp[i + 2]); nor.push(cn[i], cn[i + 1], cn[i + 2]); col.push(stand.color.r, stand.color.g, stand.color.b); }
        cyl.dispose();
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    }
    return { geometry: geometry, patches: patches, holes: holes, outline: outline, centre: centre, foot: foot, THICK: THICK,
      tall: tall, short: short, half: (xr - xl) / 2 };   // the top corners of the tall and the short side; half the sheet's width
  })();

  var SPEED = { min: 10, max: 90, start: 30 };   // degrees a second (30: a turn every 12 s)
  var LIGHT = { key: [0.7, 1.6, 3.2], fill: [-3, 0.3, 2], keyPower: 1.7, fillPower: 0.3, sky: 0.45 };   // the hollow mask's gallery
  var LOOK_Y = -0.3;                             // the height the cameras look at: a little under the board's middle, so the stand shows
  var STAND = { to: -1.9, r: 0.035 };            // the rod the board turns on: down to the plinth's top
  var ROD = { length: 3, r: 0.045, ball: 0.15, lean: 30 * D2R, slide: 0.7, out: 0.45 };   // the rod through the pane; slide, out: seconds to push it in and to pull it out
  var ROD_AT = BOARD.centre(BOARD.holes[1][1]);  // where it crosses the board: the upper middle pane

  /* The hall's: metres to a unit, the height of its middle (metres), its axis (u out from the rotunda, v to the east), its
     ring's v, straight across the dome, and the jump's ring, beside that one (to your right as you look at the window):
     both clear of the dome's warp point, its stone and the way in */
  var BIG = { S: 1.6 / BOARD.half, y: 1.75, u: 44, v: -5.4, ring: 4.2, eye: 1.65, clear: 0.2, foot: 0.24, floor: 5 };
  var JUMP = { u: BIG.u + 2.6, v: BIG.ring };
  // a point of the big window's (x to the right and z toward you, seen from its ring), in the hall
  function hall(x, y, z) { return [BIG.v + z * BIG.S, BIG.y + y * BIG.S, -BIG.u - x * BIG.S]; }

  function tonesOf(pal) { return { face: pal.trapFace, side: pal.trapSide, sill: pal.trapSill, under: pal.trapUnder, edge: pal.trapEdge }; }

  /* One window and what you can do with it, the same in the hall and in the jump's own space. root: the group everything
     that turns goes in, in the board's units (its middle at the origin). o: THREE, pal, root, reduced(), board (its
     material), rod (the rod's), stand (BOARD.geometry's: the rod it turns on, in the same mesh), hall (true: ctx.animate
     turns it, so update() needn't unless under reduced motion). Returns the exhibit's hooks, and spin(dt) */
  function perform(o) {
    var THREE = o.THREE, pal = o.pal, turner = o.root;
    var board = new THREE.Mesh(BOARD.geometry(THREE, tonesOf(pal), o.stand), o.board);
    board.name = 'ames-window-board';
    turner.add(board);
    // the rod through the pane: built along its own z, its middle where it crosses the board, a ball on its front end
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(ROD.r, ROD.r, ROD.length, 20), o.rod);
    shaft.rotation.x = Math.PI / 2;
    var ball = new THREE.Mesh(new THREE.SphereGeometry(ROD.ball, 24, 16), o.rod);
    ball.position.z = ROD.length / 2;
    var rod = new THREE.Group(), rodAim = new THREE.Group();
    rod.add(shaft, ball);
    rodAim.position.set(ROD_AT[0], ROD_AT[1], 0); rodAim.rotation.y = ROD.lean;
    rodAim.add(rod); rodAim.visible = false;
    turner.add(rodAim);

    var base = turner.rotation.y, angle = 0, speed = SPEED.start, turning = !o.reduced(), turned = 0, hasRod = false, rodIn = 0, ui = {};
    function setTurning(on) {
      turning = on;
      if (ui.turn) ui.turn.textContent = on ? 'Pause' : 'Turn';
    }
    function setRod(on) {
      hasRod = on;
      if (o.reduced()) rodIn = on ? 1 : 0;
      if (ui.rod) ui.rod.textContent = on ? 'Remove the rod' : 'Add the rod';
      place();
    }
    function turns() { return Math.floor(Math.abs(turned) / 360 + 1e-6); }
    function read() {
      var n = turns();
      if (ui.read && ui.shown !== n) { ui.shown = n; ui.read.textContent = 'Full turns: ' + n; }
    }
    // the rod's place: pushed in from behind the board (rodIn 0: its ball end just short of the pane; 1: its middle in the pane)
    function place() {
      var e = 1 - Math.pow(1 - rodIn, 3);
      rod.position.z = -(1 - e) * (ROD.length / 2 + ROD.ball + 0.3);
      rodAim.visible = rodIn > 0;
      turner.rotation.y = base + angle * D2R;
    }
    function spin(dt) {
      if (!turning) return;
      angle -= speed * dt; turned += speed * dt;   // counter-clockwise seen from above, always
      place();
    }
    function button(label, cls, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = label;
      b.addEventListener('click', fn);
      return b;
    }
    place();

    return {
      spin: spin,
      update: function (dt) {
        if (!o.hall || o.reduced()) spin(dt);
        var to = hasRod ? 1 : 0;
        if (rodIn !== to) rodIn = o.reduced() ? to : Math.max(0, Math.min(1, rodIn + (to > rodIn ? dt / ROD.slide : -dt / ROD.out)));
        place(); read();
      },
      controls: function (el) {
        turned = 0;   // the count is this visit's (the hall's has been turning all along)
        if (o.reduced()) setTurning(false);
        ui.turn = button(turning ? 'Pause' : 'Turn', 'btn', function () { setTurning(!turning); });
        var lab = document.createElement('label');
        lab.className = 'view-range';
        lab.appendChild(document.createTextNode('Speed'));
        var r = document.createElement('input');
        r.type = 'range'; r.min = SPEED.min; r.max = SPEED.max; r.step = 1; r.value = speed;
        r.addEventListener('input', function () { speed = +r.value; });
        lab.appendChild(r);
        ui.rod = button('', 'btn alt', function () { setRod(!hasRod); });
        ui.read = document.createElement('span');
        ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
        ui.shown = -1;
        [ui.turn, lab, ui.rod, ui.read].forEach(function (n) { el.appendChild(n); });
        setRod(hasRod); read();
      },
      drag: function (dx) { setTurning(false); angle += dx * 0.45; place(); },
      key: function (code) {
        if (code === 'Space') { setTurning(!turning); return true; }
        if (code === 'ArrowLeft' || code === 'ArrowRight') { setTurning(false); angle += code === 'ArrowLeft' ? -15 : 15; place(); return true; }
        return false;
      },
      leave: function () { ui = {}; hasRod = false; rodIn = 0; turned = 0; setTurning(!o.reduced()); place(); },
      // for scripted checks: where it is, and the board's two top corners (tall side, short side) and the rod's two ends in
      // the scene; axis: the point it turns about, front: how far the tall side is on your side of it
      debug: function () {
        turner.updateWorldMatrix(true, true);
        function w(ob, x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(ob.matrixWorld).toArray(); }
        return { angle: angle, turning: turning, speed: speed, turns: turns(), rod: hasRod, rodIn: +rodIn.toFixed(3), axis: w(turner, 0, 0, 0),
          front: -BOARD.tall[0] * Math.sin(angle * D2R),
          tall: w(turner, BOARD.tall[0], BOARD.tall[1], 0), short: w(turner, BOARD.short[0], BOARD.short[1], 0),
          tallFoot: w(turner, BOARD.tall[0], -BOARD.tall[1], 0), shortFoot: w(turner, BOARD.short[0], -BOARD.short[1], 0),
          rodEnds: [w(rod, 0, 0, -ROD.length / 2), w(rod, 0, 0, ROD.length / 2)], ratio: BOARD.tall[1] / BOARD.short[1], half: BOARD.half };
      }
    };
  }

  // the views' names and order are the same for both
  function views(see, above) {
    return [
      Object.assign({ id: 'see', label: 'See it' }, see),
      Object.assign({ id: 'above', label: 'From above' }, above),   // the whole sweep of the board and the rod, in half a split too
      { id: 'both', label: 'Side by side', split: ['see', 'above'] }
    ];
  }

  M.exhibit({
    id: 'ames-window',
    title: 'Ames window',
    fox: 'Have you watched the big window turn?',
    room: 'depth-annex',
    kind: 'full',
    ring: { at: [BIG.ring, 0, -BIG.u], facing: 270 },
    indoors: true,
    bounds: [BIG.v, 1.5, -BIG.u, 3.4],   // the board all the way round, the rod pushed through it or drawn back, and the stone under them
    terms: ['top-down-processing', 'linear-perspective', 'perceptual-constancy'],
    ced: ['2.1.A.1', '2.1.B.2', '2.1.B.3'],
    hint: {
      keys: 'Window: drag it, or use the left and right arrow keys, to turn it by hand; Space starts or stops it.',
      touch: 'Window: drag to turn it by hand.'
    },
    placard: {
      saw: 'The window turned all the way round, again and again, always the same way. But it probably looked as if it swung back and forth like a door, with its tall side always the nearer one.\n\nWith the rod added, the rod seemed to turn by itself and pass straight through the frame.',
      why: 'The window isn’t a rectangle. It’s a flat board with one side taller than the other, painted with shadows so that it looks like an ordinary window seen from one side.\n\nWhenever a real window is turned away from you, its nearer side looks taller and its top and bottom edges seem to come together toward the far side (linear perspective). You know windows are rectangles, and you see them as keeping that shape however they’re turned (perceptual constancy). So what you know (top-down processing) tells you the tall side must be the near one, even when it’s really at the back, and a turn that carries it away from you looks like a swing back toward you.\n\nThe rod has no painted perspective, so you see it turn the way it really does. For half of every turn the rod and the window seem to go opposite ways, and then the rod seems to cut through the frame.',
      tryThis: 'Look From above: the window turns all the way round and never swings back. Side by side shows both at once.\n\nAdd the rod and watch where it meets the frame. Pause the window and turn it by hand, slowly, until its short side is the one nearest you. Can you see it that way?\n\nThen go Back and walk right up to the big window. The closer you are, the harder it is to miss that it really goes round.'
    },
    views: views(
      { eye: [BIG.ring, BIG.eye, -BIG.u], look: [BIG.v, BIG.eye - 0.02, -BIG.u], fov: 30, hfov: 27 },
      { eye: hall(0, 11, 4.4), look: hall(0, -0.2, 0), fov: 28, hfov: 22, alone: true }),

    // the big window, in the dome: it turns all the time (still under reduced motion)
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, root = new THREE.Group();
      root.position.fromArray(hall(0, 0, 0)); root.rotation.y = Math.PI / 2; root.scale.setScalar(BIG.S); root.name = 'ames-window-big';
      ctx.group.add(root);
      var paint = new THREE.MeshBasicMaterial({ vertexColors: true });
      paint.color.lerp(ctx.pal.lamp, 0.35);   // it hangs in lamplight: plain white paint looks cold against the stone
      var hooks = perform({ THREE: THREE, pal: ctx.pal, root: root, reduced: ctx.reduced, hall: true, board: paint,
        rod: new THREE.MeshLambertMaterial({ color: ctx.pal.trapRod }), stand: { to: (BIG.foot - BIG.y) / BIG.S, r: 0.05, color: ctx.pal.maskStand } });
      // the stone it stands on: a low round step (nothing casts: the dome's lamps cast no shadows)
      [[1.05, 0.12, 0], [0.72, BIG.foot - 0.12, 0.12]].forEach(function (c) {
        var g = new THREE.CylinderGeometry(c[0], c[0] + 0.04, c[1], 48); g.translate(BIG.v, c[2] + c[1] / 2, -BIG.u);
        k.add(g, k.mat.stoneDark, { shadow: false });
      });
      // From above leaves the dome out (alone), so it has a piece of floor of its own, on the layer only such a view draws
      var floor = new THREE.Mesh(k.metreUVs(new THREE.CircleGeometry(BIG.floor, 64).rotateX(-Math.PI / 2).translate(BIG.v, 0, -BIG.u)),
        new THREE.MeshBasicMaterial({ map: k.mat.floor.map, color: ctx.pal.dragonTable.clone().multiplyScalar(0.8), fog: false }));
      floor.layers.set(1); ctx.group.add(floor);
      ctx.collide(new M.collision.Cyl(BIG.v, -BIG.u, 1.6 + BIG.clear, 0, BIG.y + BOARD.tall[1] * BIG.S + 0.3));   // round its whole sweep
      ctx.animate(function (t, dt) { hooks.spin(dt); });
      return hooks;
    },

    // the jump: the same window in a dark space of its own, through a far lens
    jump: {
      ring: { at: [JUMP.v, 0, -JUMP.u], facing: (Math.atan2(BIG.v - JUMP.v, BIG.u - JUMP.u) / D2R + 360) % 360 },
      look: hall(0, 0, 0),
      views: views(
        { eye: [0, LOOK_Y, 30], look: [0, LOOK_Y, 0], fov: 9, hfov: 8 },
        { eye: [0, 11, 4.4], look: [0, 0, 0], fov: 28, hfov: 22 }),
      space: function (sctx) {
        var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
        var turner = new THREE.Group();   // everything that turns: the board, its rod stand, the rod through it
        var hooks = perform({ THREE: THREE, pal: pal, root: turner, reduced: sctx.reduced, board: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
          rod: new THREE.MeshStandardMaterial({ color: pal.trapRod, roughness: 0.55 }) });
        var dark = new THREE.MeshStandardMaterial({ color: pal.maskStand, roughness: 0.7 });
        var foot = BOARD.foot(0), post = new THREE.Mesh(new THREE.CylinderGeometry(STAND.r, STAND.r, foot - STAND.to, 16), dark);
        post.position.y = (foot + STAND.to) / 2;
        turner.add(post);
        var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.6, 64), dark);
        plinth.position.y = STAND.to - 0.8;
        sc.add(turner, plinth);
        var hemi = new THREE.HemisphereLight(pal.maskKey, pal.maskGround, LIGHT.sky);
        var key = new THREE.DirectionalLight(pal.maskKey, LIGHT.keyPower), fill = new THREE.DirectionalLight(pal.maskFill, LIGHT.fillPower);
        key.position.fromArray(LIGHT.key); fill.position.fromArray(LIGHT.fill);
        sc.add(hemi, key, fill);
        return hooks;
      }
    }
  });
})();
