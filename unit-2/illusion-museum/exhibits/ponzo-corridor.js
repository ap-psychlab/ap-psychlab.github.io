/* Exhibit: the Ponzo painting (full size, on the back wall of Depth's bay 2 west nook). Registers with APPSYCH_MUSEUM (format:
   registry.js, EXHIBIT).
   A painting of a long hall with the same traveler painted in it twice, exactly the same size: one near, low in the picture,
   and one far up the hall, who looks like a giant. It's the Ponzo illusion (two equal lines drawn over converging rails; the
   upper one looks longer) with a hall for rails and people for lines.
   - The two travelers are the same drawing, so they are equal in every way, and stay equal however near you walk.
   - One view, See it, square to the canvas.
   - The first time, it asks which traveler looks bigger (STEP; guide.js). Then, by itself (SHOW, stepShow()), the hall fades to bare canvas, the far
     traveler slides down beside the near one, and both go back, the traveler first. Then the explanation, and its controls.
   - The rest is done to the painting: drag either traveler anywhere on it
     (or Tab to one and use the arrow keys) and he seems to grow up the hall and shrink back down it; Slide one over / Put them back
     moves the far one onto the near one, inside a thin red frame, and covers him exactly; Take the hall out / Put the hall
     back fades the painted hall to bare canvas. Neither can be moved before the explanation. Under reduced motion a slide is at once (the fades stay). Leaving puts everything back.
   - The travelers are one mesh of two equal quads with one texture, and moving one only moves its quad, so nothing here can
     change a size.
   - The hall is drawn in paintHall(), through a camera of its own (CAM, metres): every edge runs to one point at eye level,
     and slabs, stones and ribs get smaller and closer together toward it. The near figure stands 3 m from that camera and the far
     one 8.7 m, so if they were real the far one would be 2.9 times as tall. Colours are the hall's own stone, paler with distance;
     fine strokes over it all make it paint. The figure is the Traveler's statue (traveler.js, statue()) seen straight on, drawn once in
     flat greens.
   - Drawn unlit, warmed toward the lamplight and toned at night as the stone round it is (ctx.time), and the nook has no
     lamp of its own.
   Four draw calls (frame, hall, shadows, travelers), and two more pieces only while they're in use (the bare canvas, the red frame).
   Where to change what: the question, STEP; what is said after it, SAME; what is shown and for how long, SHOW.
   Coordinates in here: the painting's own, metres from its middle, x to your right, y up, z out of the wall. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RF = M.roomFrame('depth');
  if (!RF) return;
  var AT = { u: 26, v: -5.94, y: 1.68 }, RING_V = -3.35;   // the painting's middle, on the nook's back wall (v −6), and its ring in the nook's mouth
  var W = 3.04, H = 1.71, RIM = 0.09;                      // the canvas and its frame's width (m); the nook is 4 m wide
  var TEX = { w: 2048, h: 1152 }, PX = W / TEX.w;          // the canvas's pixels, and one of them in metres
  // the painted hall's camera and size: focal length and vanishing point (canvas px), eye height, half its width, where its vault springs, its length (m)
  var CAM = { f: 1000, x: 1024, y: 461, eye: 1.6, half: 3.2, spring: 3.4, end: 27, bay: 3 };
  var FIG = { h: 0.34 * H, near: { x: 1452, z: 3.02 }, far: { x: 838, z: 8.7 } };   // a figure's height (m), and where each stands: canvas px across, metres up the painted hall
  var MOVE = { slide: 1.7, fade: 0.6, frame: 0.3, step: 0.05 };                     // seconds; an arrow key's step (m)

  function foot(p) { return [(p.x - TEX.w / 2) * PX, (TEX.h / 2 - (CAM.y + CAM.f * CAM.eye / p.z)) * PX]; }   // where a figure's feet are on the canvas
  var HOME = [foot(FIG.near), foot(FIG.far)];   // 0 the near one, 1 the far one

  // the question (guide.js); then the line at the top of the picture once the two stand side by side
  var STEP = { name: 'Quick question', ask: 'Which traveler looks bigger?', choices: ['The far one', 'The near one', 'They look the same'] };
  var SAME = 'They’re exactly the same size.';
  // then, by itself, one after another, seconds: a wait, the hall fades out, another wait, the far one slides down, they stand side by side, he slides back, the hall comes back, and it's there again
  var SHOW = [['wait', 0.8], ['out', 2.2], ['bare', 0.6], ['down', 2], ['same', 3.6], ['up', 2], ['in', 2.2], ['rest', 1]];
  var BESIDE = 1.15;   // how far to the near one's left the far one comes to stand, in their own widths

  M.exhibit({
    id: 'ponzo-corridor',
    title: 'Ponzo painting',
    fox: 'There’s a painting of two travelers. Which one looks bigger to you?',
    room: 'depth',
    kind: 'full',
    ring: { at: RF.point(AT.u, RING_V, 0), facing: 270 },
    indoors: true,
    terms: ['linear-perspective', 'texture-gradient', 'relative-size', 'perceptual-constancy'],
    ced: ['2.1.B.2', '2.1.B.3'],
    card: {
      start: { text: 'Look at the two travelers in the painting.' },
      why: 'The two travelers are exactly the same size. The hall’s lines draw together, so one of them looks far away. That clue is **linear perspective**. Your brain knows that things look smaller from far off and makes up for it, so the far one seems like a giant.',
      more: 'The floor’s slabs get smaller and closer together too (**texture gradient**). Making up for distance is usually a help: it’s why people don’t seem to shrink as they walk away from you (**perceptual constancy**). With the hall gone only **relative size** is left, and the two look equally big and equally far away. It’s called the Ponzo illusion, after the psychologist Mario Ponzo.',
      then: { title: 'Move them', text: 'Drag a traveler up the hall and back down. It seems to grow and shrink, but its size never changes.' }
    },
    views: [{ id: 'see', label: 'See it', eye: RF.point(AT.u, RING_V, AT.y), look: RF.point(AT.u, AT.v, AT.y), fov: 56, hfov: 68 }],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, V3 = THREE.Vector3;
      var root = new THREE.Group(); root.name = 'ponzo-painting';
      root.position.fromArray(RF.point(AT.u, AT.v, AT.y)); root.rotation.y = Math.PI / 2;   // facing east, out of the nook
      ctx.group.add(root);
      var toned = [], WARM = new THREE.Color(1, 1, 1).lerp(pal.lamp, 0.35);
      function paint(o) { var m = new THREE.MeshBasicMaterial(Object.assign({ color: WARM }, o)); toned.push(m); return m; }
      ctx.time(function (night, tint) { toned.forEach(function (m) { m.color.copy(m.userData.day || WARM).multiply(tint); }); });
      function texture(cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
      function sheet(w, h, z, mat, order) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, 0, z), mat); m.renderOrder = order; root.add(m); return m; }

      // the frame: four mitre-less bars, standing a little proud of the canvas
      var bars = [[0, (H + RIM) / 2, W + 2 * RIM, RIM], [0, -(H + RIM) / 2, W + 2 * RIM, RIM], [-(W + RIM) / 2, 0, RIM, H], [(W + RIM) / 2, 0, RIM, H]].map(function (b) { return new THREE.BoxGeometry(b[2], b[3], 0.06).translate(b[0], b[1], 0); });
      root.add(new THREE.Mesh(THREE.mergeGeometries(bars, false), new THREE.MeshLambertMaterial({ color: pal.amesTrim })));

      var bare = sheet(W, H, 0, paint({}), 0); bare.material.userData.day = pal.ponzoCanvas.clone().multiply(WARM); bare.visible = false;
      var hall = sheet(W, H, 0.004, paint({ map: texture(paintHall(pal, ctx.rng)), transparent: true }), 1);

      /* The two travelers: one mesh, two equal quads (the near one's first, so the far one is drawn over him), and their shadows the same way */
      var drawn = paintTraveler(THREE, pal), FW = FIG.h * drawn.width / drawn.height, at = [HOME[0].slice(), HOME[1].slice()];
      function pair(w, h, z, up, mat, order) {
        var g = THREE.mergeGeometries([new THREE.PlaneGeometry(w, h), new THREE.PlaneGeometry(w, h)], false), m = new THREE.Mesh(g, mat), P = g.attributes.position;
        m.renderOrder = order; m.frustumCulled = false; root.add(m);
        m.put = function () {
          [0, 1].forEach(function (i) { [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c, j) { P.setXYZ(i * 4 + j, at[i][0] + c[0] * w / 2, at[i][1] + up + c[1] * h / 2, z); }); });
          P.needsUpdate = true;
        };
        return m;
      }
      var shadows = pair(FW * 1.5, FIG.h * 0.13, 0.007, 0, new THREE.MeshBasicMaterial({ map: texture(paintShadow()), transparent: true, depthWrite: false }), 2);
      var figures = pair(FW, FIG.h, 0.01, FIG.h / 2, paint({ map: texture(drawn), transparent: true, depthWrite: false }), 3); figures.name = 'ponzo-travelers';

      // what the pointer picks: an unseen plane over each traveler, a little bigger than it
      var unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), pieces = [0, 1].map(function (i) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(FW * 1.25, FIG.h * 1.06), unseen); m.visible = false; m.userData.i = i; root.add(m); return m;
      });
      // an outline fitted to a traveler: red round the near one's place, pale round the one that has the keyboard
      function outline(color, pad, line, z) {
        var s = new THREE.Shape(), o = new THREE.Path();
        [[s, pad + line], [o, pad]].forEach(function (q) { var x = FW / 2 + q[1], y0 = -q[1], y1 = FIG.h + q[1]; q[0].moveTo(-x, y0); q[0].lineTo(x, y0); q[0].lineTo(x, y1); q[0].lineTo(-x, y1); q[0].closePath(); });
        s.holes.push(o);
        var m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
        m.position.z = z; m.renderOrder = 4; m.visible = false; root.add(m); return m;
      }
      var red = outline(pal.paint, 0.006, 0.007, 0.013), focus = outline(pal.ring, 0.02, 0.008, 0.014); focus.material.opacity = 1;
      red.position.set(HOME[0][0], HOME[0][1], 0.013); red.name = 'ponzo-frame';

      var show = -1, since = 0, asking = false;   // show: which part of SHOW it's at (-1: none), and for how many seconds; asking: the first time isn't over
      var hallOn = true, hallIn = 1, redOn = false, redIn = 0, slide = null, held = -1, off = null, ui = {}, plane = new THREE.Plane(), _v = new V3();
      function away() { return [0, 1].some(function (i) { return Math.hypot(at[i][0] - HOME[i][0], at[i][1] - HOME[i][1]) > 1e-4; }); }
      function over() { return Math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1]) < 1e-4; }
      function draw() {
        figures.put(); shadows.put();
        pieces.forEach(function (m, i) { m.position.set(at[i][0], at[i][1] + FIG.h / 2, 0.02); });
        if (held >= 0) focus.position.set(at[held][0], at[held][1], 0.014);
        focus.visible = held >= 0;
        hall.material.opacity = hallIn; shadows.material.opacity = hallIn; hall.visible = shadows.visible = hallIn > 0; bare.visible = hallIn < 1;
        red.material.opacity = redIn; red.visible = redIn > 0;
      }
      function words() {
        if (!ui.slide) return;
        ui.slide.textContent = (slide ? slide.out : away()) ? 'Put them back' : 'Slide one over';
        ui.hall.textContent = hallOn ? 'Take the hall out' : 'Put the hall back';
      }
      function moveTo(near, far, out) {   // out: away from their places (so the button offers to put them back)
        redOn = out;
        if (ctx.reduced()) { at = [near.slice(), far.slice()]; slide = null; redIn = out ? 1 : 0; }
        else slide = { t: 0, from: [at[0].slice(), at[1].slice()], to: [near.slice(), far.slice()], out: out };
        words(); draw();
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { show = 0; since = 0; ctx.rest(true); },
        say: ctx.announce
      });
      function mode(on) { asking = on; ui.guide.hidden = !on; ui.free.hidden = on; ctx.guide(on); if (on) guide.start(); }
      // what the question comes to: the hall out, the far one down beside the near one and back again, and the hall back
      function stepShow(dt) {
        var part = SHOW[show], k, beside = [HOME[0][0] - BESIDE * FW, HOME[0][1]];
        since += dt; k = Math.min(1, since / part[1]); k = k * k * (3 - 2 * k);
        if (part[0] === 'out') hallIn = 1 - k; else if (part[0] === 'in') hallIn = k;
        else if (part[0] === 'down' || part[0] === 'up') {
          if (ctx.reduced()) k = 1;
          if (part[0] === 'up') k = 1 - k;
          at[1] = [HOME[1][0] + (beside[0] - HOME[1][0]) * k, HOME[1][1] + (beside[1] - HOME[1][1]) * k];
        }
        if (since < part[1]) return;
        since = 0; show++;
        if (show === SHOW.length) { show = -1; put0(); mode(false); ctx.finish(); return; }
        if (SHOW[show][0] === 'same') ctx.line(SAME); else if (SHOW[show][0] === 'up') ctx.line('');
      }
      function put0() { at = [HOME[0].slice(), HOME[1].slice()]; hallOn = true; hallIn = 1; }
      function put(i, x, y) {   // by hand, kept on the canvas
        slide = null;
        at[i][0] = Math.max(-W / 2 + FW / 2, Math.min(W / 2 - FW / 2, x));
        at[i][1] = Math.max(-H / 2 + 0.01, Math.min(H / 2 - FIG.h - 0.01, y));
        words(); draw();
      }
      function onCanvas(ray) {   // where the pointer's ray meets the painting
        plane.setFromNormalAndCoplanarPoint(_v.set(0, 0, 1).transformDirection(root.matrixWorld), root.getWorldPosition(new V3()));
        var hit = ray.intersectPlane(plane, new V3());
        return hit ? root.worldToLocal(hit) : null;
      }
      function button(cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.addEventListener('click', fn); return b; }
      draw();

      return {
        pieces: function () { return asking ? [] : pieces; },
        grab: function (piece, point) {
          var i = piece.userData.i, p = root.worldToLocal(point.clone());
          if (over()) i = 1;   // the far one is on top
          off = { i: i, x: at[i][0] - p.x, y: at[i][1] - p.y };
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !off || !ray) return;
          var p = onCanvas(ray); if (p) put(off.i, p.x + off.x, p.y + off.y);
        },
        drop: function () { off = null; },
        focus: function (piece) { held = piece ? piece.userData.i : -1; draw(); },
        key: function (code, view, piece) {
          var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[code];
          if (!d || !piece) return false;
          var i = piece.userData.i; put(i, at[i][0] + d[0] * MOVE.step, at[i][1] + d[1] * MOVE.step);
          return true;
        },
        update: function (dt) {
          if (show >= 0) { stepShow(dt); draw(); return; }
          if (slide) {
            // the frame first, on its own; then the traveler
            if (!redOn || redIn === 1) slide.t = Math.min(1, slide.t + dt / MOVE.slide);
            var e = 1 - Math.pow(1 - slide.t, 3);
            at = slide.from.map(function (f, i) { return [f[0] + (slide.to[i][0] - f[0]) * e, f[1] + (slide.to[i][1] - f[1]) * e]; });
            if (slide.t === 1) { at = slide.to; slide = null; words(); }
          }
          redIn = redOn ? Math.min(1, redIn + dt / MOVE.frame) : Math.max(0, redIn - 2 * dt / MOVE.frame);
          hallIn = hallOn ? Math.min(1, hallIn + dt / MOVE.fade) : Math.max(0, hallIn - dt / MOVE.fade);
          draw();
        },
        controls: function (host) {
          ui.slide = button('btn alt', function () { if (slide ? slide.out : away()) moveTo(HOME[0], HOME[1], false); else moveTo(HOME[0], HOME[0], true); });
          ui.hall = button('btn alt', function () { hallOn = !hallOn; words(); });
          ui.free = document.createElement('div'); ui.free.className = 'view-free few';
          ui.free.appendChild(ui.slide); ui.free.appendChild(ui.hall);
          ui.guide = guide.el;
          host.appendChild(ui.guide); host.appendChild(ui.free);
          words(); mode(!ctx.guided());
        },
        leave: function () { ui = {}; put0(); asking = false; show = -1; since = 0; slide = off = null; held = -1; redOn = false; redIn = 0; draw(); },
        // for scripted checks: each traveler's box and the canvas's corners in the world, and what's on
        debug: function () {
          root.updateWorldMatrix(true, false);
          function w(x, y) { return new V3(x, y, 0.01).applyMatrix4(root.matrixWorld).toArray(); }
          return { at: at.map(function (p) { return p.slice(); }), home: HOME, boxes: at.map(function (p) { return [w(p[0] - FW / 2, p[1] + FIG.h), w(p[0] + FW / 2, p[1])]; }),
            canvas: [w(-W / 2 - RIM, H / 2 + RIM), w(W / 2 + RIM, -H / 2 - RIM)], hall: hallIn, frame: redIn, sliding: !!slide, part: show < 0 ? null : SHOW[show][0], SHOW: SHOW, SAME: SAME, focus: held, w: FW, h: FIG.h };
        }
      };
    }
  });

  /* ---------- The paint ---------- */
  function paintHall(pal, rng) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), C = CAM, Z0 = 1.3; cv.width = TEX.w; cv.height = TEX.h;
    var AIR = pal.stone.clone().lerp(pal.glow, 0.35);
    function P(x, y, z) { return [C.x + C.f * x / z, C.y - C.f * (y - C.eye) / z]; }
    // a colour darkened (or, over 1, lightened) and faded toward the bright far end
    function ink(c, k, z) { return c.clone().multiplyScalar(k * k).lerp(AIR, 0.8 * (1 - Math.exp(-(z - Z0) / 26))).getStyle(); }   // k squared: about how it looks (the colours are linear light)
    function poly(pts, fill, line, w) {
      g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
      g.fillStyle = fill; g.fill(); g.strokeStyle = line || fill; g.lineWidth = line ? w : 0.8; g.stroke();
    }
    function thick(z, m) { return Math.max(0.8, C.f * m / z); }   // a joint m wide, z away
    var h = C.half, z, i;
    // the end wall, with a bright doorway in it
    g.fillStyle = ink(pal.stoneDark, 0.92, 12); g.fillRect(0, 0, TEX.w, TEX.h);
    var a = P(-1.3, 0, C.end), b = P(1.3, 2.6, C.end), r = (b[0] - a[0]) / 2;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], b[1]); g.arc((a[0] + b[0]) / 2, b[1], r, Math.PI, 0); g.lineTo(b[0], a[1]); g.closePath(); g.fillStyle = pal.sun.clone().lerp(pal.stone, 0.4).getStyle(); g.fill();
    // far to near: floor, walls and vault, a course of slabs or stones at a time
    var rows = []; for (z = C.end; z > Z0; z -= 1.5) rows.push([Math.max(Z0, z - 1.5), z]);
    rows.forEach(function (q, n) {
      var z0 = q[0], z1 = q[1], zm = (z0 + z1) / 2;
      for (i = 0; i < 5; i++) {   // five long rows of slabs, every other one starting half a slab on
        var x0 = -h + i * 2 * h / 5, x1 = x0 + 2 * h / 5, half = i % 2 ? (z0 + z1) / 2 : null;
        (half ? [[half, z1], [z0, half]] : [[z0, z1]]).forEach(function (s) {
          var c = (i + n) % 2 ? pal.floorA : pal.floorB;
          poly([P(x0, 0, s[0]), P(x1, 0, s[0]), P(x1, 0, s[1]), P(x0, 0, s[1])], ink(c, 0.72 + rng() * 0.12, zm), ink(pal.grout, 0.5, zm), thick(s[0], 0.028));
        });
      }
      [-1, 1].forEach(function (sd) {   // the walls: four courses, their upright joints staggered
        var k = sd < 0 ? 0.62 : 0.74;
        for (i = 0; i < 4; i++) {
          var y0 = i * C.spring / 4, y1 = y0 + C.spring / 4, cut = i % 2 ? z0 + 0.45 : z0 + 1.05;
          [[z0, Math.min(z1, cut)], [Math.min(z1, cut), z1]].forEach(function (s) {
            if (s[1] - s[0] < 0.02) return;
            poly([P(sd * h, y0, s[0]), P(sd * h, y1, s[0]), P(sd * h, y1, s[1]), P(sd * h, y0, s[1])], ink(pal.stoneDark, k + rng() * 0.09, zm), ink(pal.grout, 0.48, zm), thick(s[0], 0.024));
          });
        }
      });
      for (i = 0; i < 12; i++) {   // the vault, twelve boards round
        var t0 = Math.PI * i / 12, t1 = Math.PI * (i + 1) / 12, arc = function (t, zz) { return P(Math.cos(t) * h, C.spring + Math.sin(t) * h, zz); };
        poly([arc(t0, z0), arc(t1, z0), arc(t1, z1), arc(t0, z1)], ink(pal.stoneDark, 0.52 + 0.1 * (1 - i / 12) + ((i + n) % 2) * 0.05, zm), ink(pal.grout, 0.4, zm), thick(z0, 0.02));
      }
    });
    // a pilaster on each wall and a rib over them at every bay
    for (z = Math.floor((C.end - 0.5) / C.bay) * C.bay; z >= Z0 + 0.5; z -= C.bay) {
      var zb = z + 0.55, d = h - 0.32;
      [-1, 1].forEach(function (sd) {
        var k = sd < 0 ? 0.8 : 0.92;
        poly([P(sd * d, 0, z), P(sd * d, C.spring, z), P(sd * d, C.spring, zb), P(sd * d, 0, zb)], ink(pal.stone, k * 0.92, z));   // its side to the hall
        poly([P(sd * d, 0, z), P(sd * d, C.spring, z), P(sd * h, C.spring, z), P(sd * h, 0, z)], ink(pal.stoneDark, k * 0.62, z));   // its face to you, in shade
        poly([P(sd * (d - 0.08), 0, z - 0.06), P(sd * (d - 0.08), 0.3, z - 0.06), P(sd * h, 0.3, z - 0.06), P(sd * h, 0, z - 0.06)], ink(pal.stoneDark, k * 0.52, z));
      });
      for (i = 0; i < 24; i++) {
        var u0 = Math.PI * i / 24, u1 = Math.PI * (i + 1) / 24, on = function (t, rr, zz) { return P(Math.cos(t) * rr, C.spring + Math.sin(t) * rr, zz); };
        poly([on(u0, d, z), on(u1, d, z), on(u1, d, zb), on(u0, d, zb)], ink(pal.stone, 0.74 + 0.1 * (1 - i / 24), z));
        poly([on(u0, d, z), on(u1, d, z), on(u1, h, z), on(u0, h, z)], ink(pal.stoneDark, 0.5, z));
      }
    }
    // light from the far doorway along the floor, then brush strokes over everything
    var glow = g.createRadialGradient(C.x, C.y + 30, 10, C.x, C.y + 30, 520), gl = pal.glow.getStyle().replace('rgb(', 'rgba(');
    glow.addColorStop(0, gl.replace(')', ',0.5)')); glow.addColorStop(1, gl.replace(')', ',0)')); g.fillStyle = glow; g.fillRect(0, 0, TEX.w, TEX.h);
    g.lineCap = 'round';
    for (i = 0; i < 5200; i++) {
      var x = rng() * TEX.w, y = rng() * TEX.h, l = 14 + rng() * 34, t = (rng() - 0.5) * 0.7;
      g.strokeStyle = rng() < 0.5 ? 'rgba(255,244,220,0.05)' : 'rgba(60,40,20,0.05)'; g.lineWidth = 2 + rng() * 5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke();
    }
    return cv;
  }

  // the Traveler seen straight on, with no perspective, cropped to its outline: its triangles far to near in flat greens
  function paintTraveler(THREE, pal) {
    var geo = M.traveler.statue(THREE, pal), P = geo.attributes.position.array, N = geo.attributes.normal.array, S = geo.attributes.shade.array, tris = [], i, k;
    geo.computeBoundingBox(); var b = geo.boundingBox, px = 760 / (b.max.y - b.min.y), cv = document.createElement('canvas');
    cv.width = Math.ceil((b.max.x - b.min.x) * px); cv.height = 760;
    var g = cv.getContext('2d'), L = new THREE.Vector3(0.45, 0.6, -0.66).normalize(), q = new THREE.Color();
    for (i = 0; i < P.length; i += 9) {
      var n = [0, 0, 0]; for (k = 0; k < 9; k++) n[k % 3] += N[i + k] / 3;
      if (n[2] < 0.05) tris.push({ i: i, z: P[i + 2] + P[i + 5] + P[i + 8], n: n, y: (P[i + 1] + P[i + 4] + P[i + 7]) / 3 });   // it faces −z
    }
    tris.sort(function (a, c) { return c.z - a.z; });
    tris.forEach(function (t) {
      var lit = Math.max(0, t.n[0] * L.x + t.n[1] * L.y + t.n[2] * L.z), sh = S[t.i / 3];
      q.copy(t.y < 0.5 ? pal.legs : pal.robe).lerp(pal.stone, 0.01 + 0.13 * lit * lit).multiplyScalar(sh < 0.5 ? 0.35 : sh);
      g.fillStyle = g.strokeStyle = q.getStyle(); g.lineWidth = 0.9; g.beginPath();
      for (k = 0; k < 9; k += 3) { var x = (b.max.x - P[t.i + k]) * px, y = (b.max.y - P[t.i + k + 1]) * px; if (k) g.lineTo(x, y); else g.moveTo(x, y); }   // seen from the front, its right is on your left
      g.closePath(); g.fill(); g.stroke();
    });
    geo.dispose();
    return cv;
  }
  function paintShadow() {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = 64;
    var f = g.createRadialGradient(32, 32, 6, 32, 32, 32); f.addColorStop(0, 'rgba(38,24,12,0.6)'); f.addColorStop(1, 'rgba(38,24,12,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    return cv;
  }
})();
