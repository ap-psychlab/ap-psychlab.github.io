/* Exhibit: drifting shapes (Motion bay 1 east, a pedestal). Format: registry.js, EXHIBIT.
   A gray shape on a gray card seems to drift up, sideways and down, then to grow and shrink. It never
   moves: the card behind it gets lighter and darker, and a thin strip round the shape's edge does
   the same a moment earlier or later. The idea is Flynn and Shapiro's Perpetual Diamond (i-Perception,
   2018; the edge effect goes back to Anstis and Rogers, and Gregory and Heard).
   - How it works. The shape is mid gray and never changes. The card's gray goes MID ± AMP as a sine,
     HZ times a second, and so does the strip, ahead of the card or behind it by up to a quarter of a
     cycle (its phase). Where the strip is ahead, brightness seems to pass from the strip out to the
     card, and that edge seems to move outward; where it's behind, inward. (For a strip S and a card
     B changing as sines, the motion energy across the edge, −⟨dL/dt · dL/dx⟩, comes to
     AMP² ω sin(phase) / 2 outward.)
     So for a drift along v the phase of an edge whose outward normal is n is asin(GAIN × n·v),
     clamped to a quarter cycle: the sine of the phase is how fast that edge would move if the shape
     really slid along v. GAIN (√2) lets a diamond's four slanted edges reach the full quarter cycle.
     Grow is a quarter cycle ahead all the way round; shrink, a quarter behind.
   - The shapes are outlines (SHAPES: a bird seen from above with its wings spread, the Traveler, a circle and a diamond).
     Each edge of an outline gets its own strip piece with that edge's own normal, mitred to its neighbours, so a straight
     side is one phase from end to end.
   - Nothing strobes: the changes are sines, at most HZ.max (2.5) a second, under the limit of three flashes a second. A
     change of direction slides each edge's phase to its new value (TURN) instead of jumping.
   - The first time (run()): once its card is read, it asks after LOOK seconds what the shape did (STEP; guide.js). Then the still box comes in round it, the
     line says to watch the gap between them, and the colours stop (SHOW); then the explanation, its controls and Up close. The colours stay stopped until one of
     Go, Remove edges or Up close is pressed (wake()).
   - In turn (the start) goes up, left, right, down, grow, shrink, HOLD seconds each. The arrow keys
     pick a direction; Space stops and starts the colours.
   - What shows it isn't moving: Add box draws a still, thin box round the shape (the gap between
     them never changes); Pause stops the colours and the drift with them; Remove edges takes the
     strip away, and the card still changes but the shape stays put (the strip is the cause).
     Up close puts the camera on the top of the shape, where the strip can be seen changing out of
     step with the card (the camera hook follows the shape chosen).
   - Reduced motion: the colours wait for Got it on the card, and on later visits for Go.
   - Everything is unlit and not tone mapped: the grays on screen are the ones worked out here.
   - The shape and the direction are each a button that opens its choices over the picture, which goes on
     changing behind them.
   - The small model in the hall is a card with the bird on it, one mesh, still.
   Colours: grays worked out from MID and AMP; --art-drift-wall and --art-drift-box (style.css).
   Where to change what: a shape, SHAPES (points anticlockwise, any size: fit() scales it); how
   strong, AMP and STRIP; how fast, HZ; the order and pace of In turn, TOUR and HOLD; the first time's question and times, STEP, LOOK and SHOW. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var MID = 0.5, AMP = 0.22;                    // the grays, as sRGB values from 0 to 1: the shape's, and how far the card and the strip go either side
  var STRIP = 0.045;                            // the strip's width (the shape is about 2 across)
  var GAIN = Math.SQRT2;
  var HZ = { min: 0.5, max: 2.5, start: 1.5, step: 0.1 };   // changes a second
  var HOLD = 3.2, TURN = 0.35;                  // In turn: seconds on each; seconds for a phase to slide a quarter cycle
  var CARD = 1.85, BOX = 1.32, LINE = 0.022;    // half the card's side, half the box's side, the box's line
  var MOVES = [['turn', 'In turn'], ['up', 'Up'], ['left', 'Left'], ['right', 'Right'], ['down', 'Down'], ['grow', 'Grow'], ['shrink', 'Shrink']];
  var TOUR = ['up', 'left', 'right', 'down', 'grow', 'shrink'];
  var DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  var LOOK = 8, SHOW = { box: 2, gap: 6.5, still: 3.5 };   // seconds: looking, before the question; then the box fading in, all the time for watching the gap, and the line after the colours stop
  var STEP = { name: 'Quick question', ask: 'What did the shape do?', choices: ['It moved', 'It stayed still', 'I’m not sure'] };   // (guide.js)
  var SAYS = { up: 'drift up', down: 'drift down', left: 'drift left', right: 'drift right', grow: 'grow', shrink: 'shrink' };

  /* ---------- The shapes: outlines, anticlockwise ---------- */
  function mirror(half) {   // a shape that is the same left and right, from its right-hand half (top to bottom, x ≥ 0)
    var out = half.slice().reverse();   // up the right side: anticlockwise
    for (var i = 0; i < half.length; i++) if (half[i][0] > 1e-9) out.push([-half[i][0], half[i][1]]);
    return out;
  }
  function ring(n, r) { var out = []; for (var i = 0; i < n; i++) out.push([Math.cos(i / n * 2 * Math.PI) * r, Math.sin(i / n * 2 * Math.PI) * r]); return out; }
  // scaled and centred to fit a box 2 × `size` on its longer side
  function fit(pts, size) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var s = 2 * size / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return pts.map(function (p) { return [(p[0] - cx) * s, (p[1] - cy) * s]; });
  }
  var SHAPES = [
    { id: 'bird', label: 'Bird', size: 1.08, pts: mirror([   // from above, wings spread: beak, head, a wing's leading edge to its tip, its feathered trailing edge, the tail's fan
      [0, 1.0], [0.07, 0.87], [0.12, 0.75], [0.1, 0.63], [0.17, 0.53], [0.45, 0.5], [0.8, 0.42], [1.1, 0.28], [1.28, 0.1],
      [1.17, -0.05], [1.05, -0.02], [0.94, -0.15], [0.8, -0.1], [0.68, -0.23], [0.52, -0.18], [0.38, -0.29], [0.22, -0.26],
      [0.16, -0.4], [0.12, -0.6], [0.3, -0.95], [0.15, -0.9], [0.08, -1.0], [0, -0.94]]) },
    { id: 'traveler', label: 'Traveler', size: 1.02, pts: mirror([   // from the front: hood, shoulder cape, a sleeve and its cuff, the robe to the knee, a leg and its foot
      [0, 1.0], [0.12, 0.975], [0.2, 0.9], [0.235, 0.79], [0.2, 0.68], [0.3, 0.61], [0.37, 0.5], [0.39, 0.33], [0.33, 0.3],
      [0.41, 0.08], [0.45, -0.12], [0.35, -0.15], [0.33, -0.1], [0.37, -0.42], [0.39, -0.52], [0.15, -0.52], [0.14, -0.9],
      [0.22, -0.94], [0.22, -1.0], [0.05, -1.0], [0.05, -0.54], [0, -0.54]]) },
    { id: 'circle', label: 'Circle', size: 0.9, pts: ring(72, 1) },
    { id: 'diamond', label: 'Diamond', size: 1.0, pts: [[1, 0], [0, 1], [-1, 0], [0, -1]] }
  ];
  // for each shape: its fitted points, each edge's outward normal, and each corner's mitre (where the strip's outer edge turns)
  SHAPES.forEach(function (S) {
    var p = S.pts = fit(S.pts, S.size), n = p.length, i;
    S.normals = []; S.outer = [];
    for (i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy); S.normals.push([dy / l, -dx / l]); }
    for (i = 0; i < n; i++) {
      var n0 = S.normals[(i + n - 1) % n], n1 = S.normals[i], d = 1 + n0[0] * n1[0] + n0[1] * n1[1];
      var mx = (n0[0] + n1[0]) / Math.max(d, 0.35), my = (n0[1] + n1[1]) / Math.max(d, 0.35);   // (a sharp corner's mitre is cut short)
      S.outer.push([p[i][0] + mx * STRIP, p[i][1] + my * STRIP]);
    }
    S.top = p.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
  });
  // an edge's phase (radians) for a way of seeming to move
  function phaseFor(nrm, move) {
    if (move === 'grow') return Math.PI / 2;
    if (move === 'shrink') return -Math.PI / 2;
    var v = DIRS[move];
    return Math.asin(Math.max(-1, Math.min(1, GAIN * (nrm[0] * v[0] + nrm[1] * v[1]))));
  }
  function gray(t, phase) { return MID + AMP * Math.sin(t + phase); }
  var VIEW = { z: 9, fov: 36, hfov: 32, closeZ: 1.7, closeFov: 20 };   // See it: the whole card on a wide screen; on a narrow one the box, with the card running off the sides of what the view bar leaves

  // the shape (and, for the hall's card, its strip) drawn on a canvas
  function card(shape) {
    var cv = document.createElement('canvas'), S = 110, g;
    cv.width = cv.height = Math.round(2 * CARD * S);
    g = cv.getContext('2d');
    var css = function (v) { var c = Math.round(v * 255); return 'rgb(' + c + ',' + c + ',' + c + ')'; };
    g.fillStyle = css(MID + AMP * 0.9); g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(S, 0, 0, -S, cv.width / 2, cv.height / 2);
    function path(pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
    path(shape.outer); g.fillStyle = css(MID - AMP * 0.9); g.fill();
    path(shape.pts); g.fillStyle = css(MID); g.fill();
    return cv;
  }

  M.exhibit({
    id: 'drifting-shapes',
    title: 'Drifting shapes',
    fox: 'One of the cards has a shape on it that won’t sit still. Have you seen it?',
    room: 'motion',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['apparent-movement'],
    ced: ['2.1.B.4'],
    drift: { shapes: SHAPES.map(function (s) { return { id: s.id, pts: s.pts, top: s.top }; }), mid: MID, amp: AMP, strip: STRIP, box: BOX, card: CARD, tour: TOUR, hold: HOLD, hz: HZ },   // for scripted checks
    card: {
      start: { text: 'Keep your eyes on the shape for a few seconds.' },
      why: 'The shape never moves. Only the brightness changes: the card’s, and a thin strip’s around the shape’s edge. Your eyes find movement by comparing brightness in neighboring spots, so the edges seem to slide. Seeing motion when nothing is moving is **apparent movement**.',
      more: 'When a spot brightens just before the spot beside it, that’s just what a moving edge would do. Along the top of the shape the strip is ahead of the card, and along the bottom it’s behind, so both edges seem to go the same way and the whole shape drifts. Films rely on apparent movement too, with still pictures shown one after another.',
      then: { title: 'Stop it', text: 'Remove edges stops the drift, though the card goes on changing. Up close shows the strip and the card out of step.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 0, VIEW.z], look: [0, 0, 0], fov: VIEW.fov, hfov: VIEW.hfov },
      { id: 'close', label: 'Up close', eye: [0, 1, VIEW.closeZ], look: [0, 1, 0], fov: VIEW.closeFov, later: true }
    ],

    // the small model: a card with the bird on it, standing on the pedestal (one mesh, lit by the hall, still)
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.2;
      var g = new THREE.PlaneGeometry(2 * CARD * S, 2 * CARD * S);
      g.translate(0, CARD * S, 0);
      var tex = new THREE.CanvasTexture(card(SHAPES[0])); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      var mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
      mesh.name = 'drifting-shapes-model';
      mesh.rotation.x = -0.12;
      ctx.kit.place(mesh);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      var _c = new THREE.Color();
      function lin(v) { return _c.setRGB(v, v, v, THREE.SRGBColorSpace).r; }   // a gray's sRGB value as the renderer's linear one
      var wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), flat({ color: pal.driftWall }));
      var cardMat = flat({ color: 0xffffff });
      var back = new THREE.Mesh(new THREE.PlaneGeometry(2 * CARD, 2 * CARD), cardMat);
      back.position.z = 0.01; back.name = 'drifting-shapes-card';
      // the still box: four thin bars
      var bg = [], bars = [[0, BOX, BOX + LINE / 2, LINE / 2], [0, -BOX, BOX + LINE / 2, LINE / 2], [BOX, 0, LINE / 2, BOX + LINE / 2], [-BOX, 0, LINE / 2, BOX + LINE / 2]];
      bars.forEach(function (b) { bg.push(b[0] - b[2], b[1] - b[3], 0, b[0] + b[2], b[1] - b[3], 0, b[0] + b[2], b[1] + b[3], 0, b[0] - b[2], b[1] - b[3], 0, b[0] + b[2], b[1] + b[3], 0, b[0] - b[2], b[1] + b[3], 0); });
      var boxGeo = new THREE.BufferGeometry(); boxGeo.setAttribute('position', new THREE.Float32BufferAttribute(bg, 3));
      var box = new THREE.Mesh(boxGeo, flat({ color: pal.driftBox, transparent: true }));
      box.position.z = 0.02; box.visible = false; box.name = 'drifting-shapes-box';
      sc.add(wall, back, box);
      // each shape: its fill (mid gray, never changed) and its strip (a quad for each edge, coloured by vertex each frame)
      var fillMat = flat({ color: new THREE.Color().setRGB(MID, MID, MID, THREE.SRGBColorSpace) }), stripMat = flat({ vertexColors: true });
      var built = SHAPES.map(function (S) {
        var sh = new THREE.Shape(S.pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
        var fill = new THREE.Mesh(new THREE.ShapeGeometry(sh), fillMat);
        fill.position.z = 0.04; fill.name = 'drifting-shapes-fill';
        var n = S.pts.length, pos = [], i;
        for (i = 0; i < n; i++) {
          var a = S.pts[i], b = S.pts[(i + 1) % n], ao = S.outer[i], bo = S.outer[(i + 1) % n];
          pos.push(a[0], a[1], 0, ao[0], ao[1], 0, bo[0], bo[1], 0, a[0], a[1], 0, bo[0], bo[1], 0, b[0], b[1], 0);
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
        var strip = new THREE.Mesh(g, stripMat);
        strip.position.z = 0.03; strip.name = 'drifting-shapes-strip';
        var grp = new THREE.Group(); grp.add(fill, strip); grp.visible = false; sc.add(grp);
        return { S: S, group: grp, strip: strip, phase: S.normals.map(function () { return 0; }) };
      });

      var shape = 0, move = 'turn', now = TOUR[0], held = 0, t = 0, hz = HZ.start, running = !sctx.reduced(), boxOn = false, edges = true, view = 'see', ui = {};
      var asking = false, begun = false, asked = false, told = null, seen = 0, rested = false;   // asking: the first time; begun: its card has been read; told: seconds since the answer; seen: seconds looked; rested: the colours were stopped by it, not by the player
      function target(b, i) { return edges ? phaseFor(b.S.normals[i], now) : 0; }
      function colours() {
        var b = built[shape], col = b.strip.geometry.attributes.color, a = col.array;
        for (var i = 0; i < b.phase.length; i++) { var v = lin(gray(t, b.phase[i])); for (var k = 0; k < 18; k++) a[i * 18 + k] = v; }
        col.needsUpdate = true;
        var c = gray(t, 0); cardMat.color.setRGB(c, c, c, THREE.SRGBColorSpace);
      }
      function show() {
        built.forEach(function (b, i) { b.group.visible = i === shape; });
        box.visible = boxOn;
      }
      function snap() { var b = built[shape]; for (var i = 0; i < b.phase.length; i++) b.phase[i] = target(b, i); colours(); }
      // what a change of the player's came to, for a screen reader
      function tell() {
        sctx.announce(!running ? 'Colors stopped.' : !edges ? 'No edges: the card still changes, and the shape stays put.' : 'It seems to ' + SAYS[now] + '.');
      }
      function go(on) { running = on; rested = false; if (!on) snap(); read(); tell(); }
      function wake() { if (rested) { rested = false; running = true; read(); } }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { told = 0; sctx.rest(true); },
        say: sctx.announce
      });
      function mode(on) { asking = on; ui.guide.hidden = !on; ui.free.hidden = on; sctx.guide(on); if (on) guide.start(); }
      function run(dt) {
        if (!begun) { begun = true; running = true; sctx.rest(true); }
        if (told == null) { seen += dt; if (!asked && seen >= LOOK) { asked = true; sctx.rest(false); guide.next(); } return; }
        var was = told; told += dt;
        function at(s) { return was < s && told >= s; }
        boxOn = true; box.material.opacity = sctx.reduced() ? 1 : Math.min(1, told / SHOW.box); show();
        if (at(SHOW.box / 2)) sctx.line('Watch the gap between the shape and the box.');
        if (at(SHOW.gap)) { running = false; rested = true; sctx.line('It never moved.'); }
        if (at(SHOW.gap + SHOW.still)) { told = null; mode(false); read(); sctx.finish(); }
      }
      function read() {
        if (!ui.go) return;
        M.controls.playing(ui.go, running);
        ui.box.textContent = boxOn ? 'Remove box' : 'Add box';
        ui.edges.textContent = edges ? 'Remove edges' : 'Add edges';
        M.controls.say(ui.shapePick, 'Shape: ' + SHAPES[shape].label.toLowerCase());
        M.controls.say(ui.movePick, 'Moves: ' + MOVES.filter(function (m) { return m[0] === move; })[0][1].toLowerCase());
        ui.shapes.forEach(function (el, i) { el.setAttribute('aria-pressed', i === shape ? 'true' : 'false'); });
        ui.moves.forEach(function (el, i) { el.setAttribute('aria-pressed', MOVES[i][0] === move ? 'true' : 'false'); });
      }
      function setShape(i) { shape = (i + SHAPES.length) % SHAPES.length; show(); snap(); read(); }
      function setMove(m) { move = m; held = 0; now = m === 'turn' ? TOUR[0] : m; if (sctx.reduced() || !running) snap(); read(); tell(); }
      function button(label, cls, fn) {
        var el = document.createElement('button');
        el.type = 'button'; if (cls) el.className = cls; el.textContent = label;
        el.addEventListener('click', fn);
        return el;
      }
      function pick(name, items, fn) {   // a button that opens its choices
        var seg = document.createElement('div');
        seg.className = 'segmented';
        var els = items.map(function (it, i) { var el = button(it, '', function () { fn(i); }); seg.appendChild(el); return el; });
        return { opener: M.controls.opens(name, seg), els: els };
      }
      show(); snap();

      return {
        update: function (dt) {
          if (asking) run(dt);
          if (!running) return;
          t += dt * hz * 2 * Math.PI;
          if (move === 'turn') { held += dt; if (held >= HOLD) { held = 0; now = TOUR[(TOUR.indexOf(now) + 1) % TOUR.length]; read(); } }
          var b = built[shape], most = dt / TURN * Math.PI / 2;
          for (var i = 0; i < b.phase.length; i++) { var d = target(b, i) - b.phase[i]; b.phase[i] += Math.max(-most, Math.min(most, d)); }
          colours();
        },
        view: function (id) { view = id; if (id === 'close') wake(); },
        // See it: on a tall stage a little below the middle, clear of the line at the top. Up close follows the shape: the top of it, with the strip, the card and the box's line in the picture
        camera: function (id, out) {
          if (id !== 'close') { out.eye.y = out.look.y = out.aspect < 1 ? 0.55 : 0; return; }
          var top = SHAPES[shape].top;
          out.look.set(top[0], top[1] + 0.06, 0); out.eye.set(top[0], top[1] + 0.06, VIEW.closeZ);
        },
        controls: function (el) {
          if (sctx.reduced()) running = false;
          ui.go = M.controls.play(running, 'Go', function () { go(!running); });
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = HZ.min; r.max = HZ.max; r.step = HZ.step; r.value = hz;
          r.addEventListener('input', function () { hz = +r.value; });
          lab.appendChild(r);
          var sg = pick('Shape', SHAPES.map(function (s) { return s.label; }), setShape);
          var mg = pick('Moves', MOVES.map(function (m) { return m[1]; }), function (i) { setMove(MOVES[i][0]); });
          ui.shapes = sg.els; ui.moves = mg.els; ui.shapePick = sg.opener; ui.movePick = mg.opener;
          ui.box = button('', 'btn alt', function () { boxOn = !boxOn; show(); read(); });
          ui.edges = button('', 'btn alt', function () { edges = !edges; wake(); if (sctx.reduced() || !running) snap(); read(); tell(); });
          ui.box.style.minWidth = ui.edges.style.minWidth = '8.5em';
          ui.free = document.createElement('div'); ui.free.className = 'view-free'; ui.guide = guide.el;
          [ui.go, M.controls.speed(lab), ui.shapePick, ui.movePick, ui.box, ui.edges].forEach(function (x) { ui.free.appendChild(x); });
          el.appendChild(ui.guide); el.appendChild(ui.free);
          begun = asked = false; told = null; seen = 0;
          mode(!sctx.guided());
          read();
        },
        key: function (code) {
          if (asking) return false;
          if (code === 'Space') { go(!running); return true; }
          var m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[code];
          if (m) { setMove(m); return true; }
          return false;
        },
        leave: function () { ui = {}; asking = begun = asked = rested = false; told = null; seen = 0; box.material.opacity = 1; boxOn = false; edges = true; move = 'turn'; now = TOUR[0]; held = 0; running = !sctx.reduced(); show(); snap(); },
        again: function () { shape = 0; hz = HZ.start; t = 0; show(); snap(); },
        // for scripted checks: its state; at(cycles) sets where in a cycle the colours are (and settles every edge's phase)
        at: function (cycles) { t = cycles * 2 * Math.PI; snap(); },
        debug: function () { return { shape: SHAPES[shape].id, move: move, now: now, running: running, hz: hz, box: boxOn, boxOpacity: box.material.opacity, edges: edges, asking: asking, asked: asked, told: told, LOOK: LOOK, SHOW: SHOW, view: view, cycles: t / (2 * Math.PI), wall: '#' + pal.driftWall.getHexString(), boxColor: '#' + pal.driftBox.getHexString() }; }
      };
    }
  });
})();
