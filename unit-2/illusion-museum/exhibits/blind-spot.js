/* Exhibit: the blind spot (Light and Color bay 2 south, a pedestal). Format: registry.js, EXHIBIT.
   A pale card with a + and a red dot. Close your left eye, look at the + with your right and move
   nearer to the screen or farther away: at one distance the dot vanishes, and the card looks
   whole and blank where it was. The illusion is in the player's own eye, not in the picture, so
   this is the one exhibit that works on the real screen rather than in the 3D scene.
   - See it: the card head-on, spanning the stage's width. The red dot is the only target. Spread says where the dot sits along its
     path (← → or a drag in See it move it too), and Other eye swaps the card round: the + on the right, for your left eye. The line at the
     top says which eye to close (words()).
   - The first time there are only Spread, Other eye and It's gone. It's gone (gone()) opens Inside the eye, whose line stands for
     SHOWN seconds before the explanation; the other view and the part buttons come after it.
   - Inside the eye (an orbit view): a model eye, cut through its middle, seen from above and behind, in front of the card and
     looking at the +, with the light from the + (pale yellow) reaching the fovea and the light
     from the dot (red) landing beside it. Fovea, Blind spot and Visual nerve put a ring round that part, and the line says what it
     is. Otherwise the line says whether the dot's light lands on the blind spot, and that the card is drawn closer than it is. Spread works
     there too, so the red ray can be moved on and off the spot. Other eye goes back to See it.
   - Where the player's dot vanished needn't be on the model's blind spot (the next paragraph but one: the model stands at one distance). When
     It's gone opens the view the dot is then put at the spot's middle (lend()), and back at the player's own place in See it, unless Spread was moved.
   - In Inside the eye the card is drawn nearer the eye and smaller, both by the share NEAR about the
     eye's nodal point (near()), so that card and eye fit in one picture with the eye large. Every
     point of the card stays on its own line through the nodal point, so its light lands exactly where
     it does from the card's own place. See it has the card in its own place, full size. Between
     the two the card fades out in one place and in again in the other (fading()).
   The model is SPOT below, in units of the card: the paper is 10 by 3.3, x is to the right, y up,
   z toward the viewer, the card's face at z = 0. The model eye's nodal point (where the rays
   cross) is in front of the card's middle, NZ (about 17) out, where the player's eye is: See it's
   camera stands on the same line. Angles are measured in the model eye's own frame (frame()), as
   seen from its nodal point.
   How it works:
   - The card spans the stage's width on every screen (See it's fov is tiny, so its hfov, which
     fits VIEW_W, always governs: script.js, fitWidth()), so the dot's range in pixels scales with
     the stage. The + is near the left edge and the dot can go to near the right edge, more than
     85% of the stage's width away, so on a phone held upright it can vanish at about 20 cm.
   - The dot starts about 600 CSS pixels from the + (REF_PX, clamped to its range), read from the
     stage's width when the controls are built, until the player moves it: roughly where it
     vanishes at 45 to 60 cm from a laptop or a monitor. Leaving keeps the eye and the dot.
   - The real angle depends on how far the player sits from the screen, which a page can't know,
     so the model is fixed at one distance: the one where the dot's starting place on a 1366 × 768
     laptop (REF_STAGE) is 15.5° from the +. Its degrees are the model eye's, not the player's,
     so the line gives none. On a bigger screen the starting place is
     fewer degrees in the model; on a phone, more.
   - The blind spot is SPOT.disc: centred 15.5° to the side of where you look and 1.5° below,
     about 5.5° wide and 7.5° high (typical adult values). The dot slides along a straight line
     from the + that drops (PHI, solved at load) so that at 15.5° out it is 1.5° down, through the
     spot's middle; in the model it drops close to 1.5° for every 15.5° all along. onSpot() and
     edges() test the dot's real place, so the line at the top, where the ray lands and the pale band
     on the cut face agree.
   - The model eye is cut through its middle, the plane its axis and the rays lie in (they're
     drawn just above the cut face). The spot is drawn where it really is: on the cut face, the
     wall turns pale across the stretch of the dot's path that lands in it, and in the bowl below
     the cut is the part of the spot that light from above the + reaches (most of the spot lies
     above the cut, since it sits 1.5° below the + in the field, so above it on the retina). The
     visual nerve and the fovea are cut too, so each has a face on the cut, where the part
     buttons' rings lie. The fovea is darker than the retina, so it isn't told apart by hue alone.
   - Everything on the card is unlit with toneMapped: false and the paper is one flat colour: the
     brain fills the hole with what's round it, and any gradient or texture there would show the
     trick. At the widest spreads on a phone the spot reaches past the card's bottom edge; the
     paper round the dot itself is always plain.
   - The model eye stands behind See it's camera (about 17 units out, the camera at 9), so See it
     never shows it; the rays belong to the near card, and come and go with it (instantly under
     reduced motion).
   - Left eye: the +, the dot's path and the eye's turn are mirrored (side()), with the eye's
     nodal point still in front of the card's middle, so the views' cameras, which stand on that
     middle line, serve both eyes and no view is changed.
   - The pedestal's small model (the card on a stand and an anatomy-model eye beside it) is one
     mesh: one Lambert material whose map holds the card and, in a strip below it, the eye's front
     (the nerve takes the strip's white, tinted by its vertex colours), so the nook adds one draw
     call beyond its pedestal and pool (smallModel()).
   Colours: the --art-blind-* group in style.css. debug() gives scripted checks the layout, the angles and where the dot's
   light lands. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  /* ---------- The model: card, eye and the blind spot (no Three.js) ---------- */
  var SPOT = (function () {
    var CARD = { w: 10, h: 3.3, border: 0.15 }, VIEW_W = 10.4;   // the paper and its board's border; the width See it shows
    var PLUS = { x: 4.45, y: 0.4 };                               // the +: this far left of the middle (right eye), and up
    var DOT_X = 4.6;                                              // how far right of the middle the dot can go (left, for the left eye)
    var REF_PX = 600, REF_STAGE = 1326;                           // the dot's starting place, CSS px from the +; the stage's width on a 1366 × 768 laptop
    var DOT_R = 0.25, CROSS = { arm: 0.24, t: 0.055 };
    var EYE_R = 1.25, NODAL = 0.42, RETINA = 0.9;                 // the eye's radius; its nodal point, in front of its centre (× radius); the retina (× radius)
    var disc = { x: 15.5, y: -1.5, w: 2.75, h: 3.75 };            // the blind spot in the field: centre (degrees out, up) and half width, half height
    var S_REF = REF_PX * VIEW_W / REF_STAGE;                      // the starting place on that laptop, along the path (card units)
    var S_MIN = 1.2;
    var NEAR = 0.22;                                              // how near the eye, and how small, Inside the eye draws the card: a share of its own distance and size
    var NZ = 17, PHI = 0.1;                                       // the nodal point's distance; the path's drop (radians): solved below
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
    function side(eye) { return eye === 'left' ? -1 : 1; }
    function plus(eye) { return [-PLUS.x * side(eye), PLUS.y, 0]; }
    function dotAt(eye, S) { var p = plus(eye); return [p[0] + side(eye) * S * Math.cos(PHI), p[1] - S * Math.sin(PHI), 0]; }
    // the model eye's frame: nodal point n, forward f (toward the +), right r, up u, centre c
    function frame(eye) {
      var n = [0, PLUS.y, NZ], f = norm(sub(plus(eye), n)), r = norm([-f[2], 0, f[0]]);
      var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      return { n: n, f: f, r: r, u: u, c: add(n, f, -NODAL * EYE_R) };
    }
    // a point's place in the field: [degrees out (to the temporal side), degrees up]
    function angles(eye, p) {
      var F = frame(eye), d = sub(p, F.n), z = dot(d, F.f);
      return [Math.atan2(side(eye) * dot(d, F.r), z) / D2R, Math.atan2(dot(d, F.u), z) / D2R];
    }
    // the angle between the lines of sight to the + and to point p
    function apart(eye, p) {
      var F = frame(eye), a = norm(sub(plus(eye), F.n)), b = norm(sub(p, F.n));
      return Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / D2R;
    }
    // a point of the field as a point in the scene (on a line through the nodal point)
    function fieldPoint(eye, ax, ay) {
      var F = frame(eye), d = add(add(F.f, F.r, side(eye) * Math.tan(ax * D2R)), F.u, Math.tan(ay * D2R));
      return add(F.n, d, NZ);
    }
    // where light from point p, through the nodal point, lands on the retina
    function land(eye, p) {
      var F = frame(eye), d = norm(sub(F.n, p)), o = sub(F.n, F.c), b = dot(o, d);
      return add(F.n, d, -b + Math.sqrt(b * b - dot(o, o) + Math.pow(RETINA * EYE_R, 2)));
    }
    // a point of the card as Inside the eye draws it: nearer the nodal point, on the same line through it
    function near(p) { var n = [0, PLUS.y, NZ]; return add(n, sub(p, n), NEAR); }
    function inside(eye, S) {
      var a = angles(eye, dotAt(eye, S)), x = (a[0] - disc.x) / disc.w, y = (a[1] - disc.y) / disc.h;
      return x * x + y * y;
    }
    function onSpot(eye, S) { return inside(eye, S) <= 1; }
    // the stretch of the path that's in the spot: [S at its near edge, S at its far edge]
    function edges(eye) {
      function cross(lo, hi) {   // lo outside, hi inside, or the other way round
        var out = inside(eye, lo) > 1;
        for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if ((inside(eye, m) > 1) === out) lo = m; else hi = m; }
        return (lo + hi) / 2;
      }
      return [cross(S_MIN, S_REF), cross(S_MAX, S_REF)];
    }
    var S_MAX = (DOT_X + PLUS.x);   // set properly once PHI is known
    // the distance and the drop that put the starting place on a 1366 × 768 laptop at the spot's middle (15.5° out, 1.5° down)
    for (var it = 0; it < 40; it++) {
      var a0 = angles('right', dotAt('right', S_REF));
      NZ *= Math.tan(a0[0] * D2R) / Math.tan(disc.x * D2R);
      PHI += (a0[1] - disc.y) * D2R * 0.9;
    }
    S_MAX = (DOT_X + PLUS.x) / Math.cos(PHI);
    return { CARD: CARD, VIEW_W: VIEW_W, PLUS: PLUS, REF_PX: REF_PX, S_REF: S_REF, S_MIN: S_MIN, S_MAX: S_MAX, NZ: NZ, PHI: PHI,
      DOT_R: DOT_R, CROSS: CROSS, EYE_R: EYE_R, NODAL: NODAL, RETINA: RETINA, disc: disc,
      side: side, plus: plus, dotAt: dotAt, frame: frame, angles: angles, apart: apart, fieldPoint: fieldPoint, land: land, near: near, NEAR: NEAR,
      onSpot: onSpot, edges: edges, sub: sub, dot: dot, norm: norm };
  })();

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- The small model in the hall: one mesh ----------
     One canvas: the card on top, and a strip below it holding the eye's front (white, the iris, the pupil) as seen
     straight on; the eye's sphere takes its front from that picture (projected along its axis) and the rest, like
     the nerve, from the strip's white, tinted by vertex colour. */
  function smallModel(THREE, pal) {
    var W = 256, CARD_H = Math.round(W * SPOT.CARD.h / SPOT.CARD.w), STRIP = 64, H = CARD_H + STRIP;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    function hex(c) { return '#' + c.getHexString(THREE.SRGBColorSpace); }
    g.fillStyle = hex(pal.blindPaper); g.fillRect(0, 0, W, CARD_H);
    g.fillStyle = '#ffffff'; g.fillRect(0, CARD_H, W, STRIP);
    var u = W / SPOT.CARD.w, p = SPOT.plus('right'), d = SPOT.dotAt('right', SPOT.S_REF);
    function X(x) { return (x + SPOT.CARD.w / 2) * u; }
    function Y(y) { return (SPOT.CARD.h / 2 - y) * u; }
    g.fillStyle = hex(pal.blindInk);
    var arm = SPOT.CROSS.arm * u * 1.3, t = SPOT.CROSS.t * u * 1.3;
    g.fillRect(X(p[0]) - arm, Y(p[1]) - t, 2 * arm, 2 * t);
    g.fillRect(X(p[0]) - t, Y(p[1]) - arm, 2 * t, 2 * arm);
    g.fillStyle = hex(pal.blindDot);
    g.beginPath(); g.arc(X(d[0]), Y(d[1]), SPOT.DOT_R * 1.4 * u, 0, Math.PI * 2); g.fill();
    // the eye's front in the strip: a disc of white STRIP across, the iris and the pupil (their size: sin of their angle from the front)
    var ex = W - STRIP / 2, ey = CARD_H + STRIP / 2, er = STRIP / 2;
    g.fillStyle = hex(pal.blindSclera); g.beginPath(); g.arc(ex, ey, er, 0, Math.PI * 2); g.fill();
    g.fillStyle = hex(pal.blindIris); g.beginPath(); g.arc(ex, ey, er * 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = hex(pal.blindPupil); g.beginPath(); g.arc(ex, ey, er * 0.33, 0, Math.PI * 2); g.fill();
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    function U(px) { return px / W; }
    function V(py) { return 1 - py / H; }   // the canvas's rows count down; v counts up (flipY)
    var whiteU = U(16), whiteV = V(CARD_H + STRIP / 2);

    function tint(geo, col) {
      var n = geo.attributes.position.count, c = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
      return geo;
    }
    var WHITE = new THREE.Color(1, 1, 1);
    // the card: 0.52 m wide, leaning back on its stand, the canvas's card part only
    var CW = 0.52, CH = CW * SPOT.CARD.h / SPOT.CARD.w, card = new THREE.PlaneGeometry(CW, CH);
    var cuv = card.attributes.uv, i;
    for (i = 0; i < cuv.count; i++) cuv.setY(i, V(CARD_H) + cuv.getY(i) * (1 - V(CARD_H)));
    card.rotateX(-12 * D2R); card.translate(-0.11, 0.045 + CH / 2 * Math.cos(12 * D2R), -0.14);
    tint(card, WHITE);
    // the eye, facing you: its front from the picture, its back plain white
    var R = 0.075, eye = new THREE.SphereGeometry(R, 40, 28), ep = eye.attributes.position, euv = eye.attributes.uv;
    for (i = 0; i < ep.count; i++) {
      var x = ep.getX(i), y = ep.getY(i), z = ep.getZ(i);
      if (z > 0) euv.setXY(i, U(ex + x / R * er), V(ey - y / R * er));
      else euv.setXY(i, whiteU, whiteV);
    }
    tint(eye, WHITE);
    eye.translate(0.235, 0.19, 0.11);
    // the visual nerve, leaving its back
    var nerve = new THREE.CylinderGeometry(0.018, 0.022, 0.12, 12, 1, true), nuv = nerve.attributes.uv;
    for (i = 0; i < nuv.count; i++) nuv.setXY(i, whiteU, whiteV);
    nerve.rotateX(Math.PI / 2 + 0.25); nerve.translate(0.2, 0.18, 0.11 - R - 0.045);
    tint(nerve, pal.blindNerve);
    var mesh = new THREE.Mesh(THREE.mergeGeometries([card, eye, nerve], false), new THREE.MeshLambertMaterial({ map: tex, vertexColors: true }));
    mesh.name = 'blind-spot-model';
    return mesh;
  }

  var SEE_D = 9;                                                   // See it's camera, this far in front of the card
  var EYE_Z = SPOT.frame('right').c[2];                            // the model eye's centre, out from the card
  var SHOWN = 8;                                                   // seconds Inside the eye stands, after It's gone, before the explanation
  // Inside the eye's camera: behind the eye and above it, looking at a place between the eye and the near card (on: how much nearer the card than the
  // middle; on a phone farther, and the lens wider, as the line at the top and the controls leave less room)
  var IN = { dist: 12.5, pitch: 50 * D2R, fov: 35, on: 0.25, phone: { fov: 42, on: 1.5 } };
  function inside(on) { var z = (EYE_Z + 0.9 + SPOT.near([0, 0, 0])[2]) / 2 - on; return { eye: [0, IN.dist * Math.sin(IN.pitch), z + IN.dist * Math.cos(IN.pitch)], look: [0, 0, z] }; }
  var PARTS = [
    { id: 'fovea', label: 'Fovea', text: 'Fovea: the middle of the retina, where the cross’s light lands. Vision is sharpest here.' },
    { id: 'spot', label: 'Blind spot', text: 'Blind spot: where the visual nerve leaves the eye. It has no rods or cones.' },
    { id: 'nerve', label: 'Visual nerve', text: 'Visual nerve: it carries the retina’s signals to the brain.' }
  ];
  var CLOSER = ' (The card is drawn closer than it really is.)';

  var DEF = {
    id: 'blind-spot',
    title: 'Blind spot',
    fox: 'Have you found the card with the red dot? Keep an eye on it.',
    room: 'light-and-color',
    kind: 'pedestal',
    slot: { bay: 2, side: 'left' },
    terms: ['blind-spot', 'visual-nerve'],
    ced: ['1.6.B.1'],
    card: {
      start: { text: 'Close your left eye and look at the + with your right eye. Move the dot until it disappears.',
        keys: 'Use Spread, or the left and right arrow keys. Sit still, about an arm’s length away.',
        touch: 'Hold your phone about 8 inches (20 cm) from your eye and use Spread.' },
      why: 'Everyone has a **blind spot**. Where the nerve leaves the back of your eye there’s no room for the cells that sense light, so what lands there isn’t seen. You don’t notice a hole, because your brain fills it in with what’s around it: here, plain card.',
      more: 'Signals leave your eye along the **visual nerve**. You hardly ever notice the gap, because with both eyes open, each eye sees what falls in the other’s blind spot.',
      then: { title: 'The other eye', text: 'Press Other eye and do it again with your right eye closed. Then open both eyes: the dot comes back.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 0, SEE_D], look: [0, 0, 0], fov: 5, hfov: 2 * Math.atan(SPOT.VIEW_W / 2 / SEE_D) / D2R },
      { id: 'inside', label: 'Inside the eye', eye: inside(IN.on).eye, look: inside(IN.on).look, fov: IN.fov, hfov: IN.fov, later: true, orbit: { pitch: [10, 88] } }
    ],

    build: function (ctx) {
      ctx.kit.place(smallModel(ctx.THREE, ctx.pal));
      var k = ctx.kit, sd = k.mat.stoneDark;
      k.box(-0.11, 0.02, -0.12, 0.6, 0.04, 0.12, sd, { collide: false, shadow: false });       // the card's ledge
      k.box(-0.11, 0.11, -0.205, 0.56, 0.2, 0.025, sd, { collide: false, shadow: false });     // its back board
      k.box(0.235, 0.064, 0.11, 0.025, 0.128, 0.025, sd, { collide: false, shadow: false });   // the eye's rod
      k.box(0.235, 0.008, 0.11, 0.09, 0.016, 0.09, sd, { collide: false, shadow: false });     // and its foot
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, views = DEF.views;
      var C = SPOT.CARD, R = SPOT.EYE_R, RI = R * SPOT.RETINA, BAND = 0.05 * R;
      function basic(color, o) {
        var m = new THREE.MeshBasicMaterial({ color: color, toneMapped: false, fog: false });
        if (o) Object.keys(o).forEach(function (k) { m[k] = o[k]; });
        return m;
      }
      function lambert(color, o) {
        var m = new THREE.MeshLambertMaterial({ color: color });
        if (o) Object.keys(o).forEach(function (k) { m[k] = o[k]; });
        return m;
      }
      function V3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
      // light for the eye model (the card is unlit)
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.blindBoard, 1.3));
      var key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 9, 30); sc.add(key);

      /* the card on its board (cardG: in its own place, or nearer the eye: put()). The + and the dot lie just over the paper;
         those gaps aren't made smaller with the card, or its faces would flicker through one another */
      var cardG = new THREE.Group(), isNear = false; sc.add(cardG);
      var board = new THREE.Mesh(new THREE.BoxGeometry(C.w + 2 * C.border, C.h + 2 * C.border, 0.2), lambert(pal.blindBoard)), paper = new THREE.Mesh(new THREE.PlaneGeometry(C.w, C.h), basic(pal.blindPaper));
      board.position.z = -0.11; cardG.add(board, paper);
      var inkMat = basic(pal.blindInk), dotMat = basic(pal.blindDot);
      var crossG = new THREE.Group(), x1 = new THREE.Mesh(new THREE.PlaneGeometry(2 * SPOT.CROSS.arm, 2 * SPOT.CROSS.t), inkMat), x2 = x1.clone();
      x2.rotation.z = Math.PI / 2; crossG.add(x1, x2); crossG.position.z = 0.004; cardG.add(crossG);
      var dot = new THREE.Mesh(new THREE.CircleGeometry(SPOT.DOT_R, 64), dotMat); dot.position.z = 0.006; cardG.add(dot);
      var cardMats = [board.material, paper.material, inkMat, dotMat];
      function put(nearer) {
        isNear = nearer;
        cardG.position.fromArray(nearer ? SPOT.near([0, 0, 0]) : [0, 0, 0]); if (nearer) cardG.position.z -= 0.006 * (1 - SPOT.NEAR);   // (so that the dot, 0.006 over the paper, is exactly on its line)
        cardG.scale.set(nearer ? SPOT.NEAR : 1, nearer ? SPOT.NEAR : 1, 1);
        crossG.scale.setScalar(nearer ? 2 : 1); inkMat.depthTest = !nearer; x1.renderOrder = x2.renderOrder = nearer ? 5 : 0;   // over its own ray, which comes from its middle and would hide it
      }
      // k from 0 (See it) to 1 (Inside the eye): the card fades out in one place, then in again in the other
      function fading(k) {
        var a = Math.abs(1 - 2 * k);
        put(k >= 0.5);
        cardMats.forEach(function (m) { var see = a < 1 || (isNear && m === inkMat); if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = a; });   // (the near + too: see-through things are drawn after solid ones, and its ray is one)
      }

      /* the model eye, cut through its middle, built in its own frame (eyeG: x right, y up, −z toward the +): the white of
         the eye (sclera) open at the front for the cornea, the retina lining it, the cut face (a white band and the
         retina's band inside it), the iris, the lens and the cornea */
      var eyeG = new THREE.Group(); sc.add(eyeG);
      var FRONT = 32 * D2R, RET_FRONT = 58 * D2R;   // the opening for the cornea; where the retina starts (angles from the front)
      // a sphere's lower half with its pole toward the front (−z), from angle t0 (from the front) to the back
      function bowl(r, t0, m) {
        var g = new THREE.SphereGeometry(r, 64, 40, Math.PI, Math.PI, t0, Math.PI - t0);
        g.rotateX(-Math.PI / 2);
        return new THREE.Mesh(g, m);
      }
      // a flat ring in the cut (y = 0) from r0 to r1, between angles a0 and a1 (in the cut, from +x; +π/2 is the front)
      function bandGeo(r0, r1, a0, a1) {
        var g = new THREE.RingGeometry(r0, r1, Math.max(4, Math.ceil(Math.abs(a1 - a0) / 0.05)), 1, a0, a1 - a0);
        g.rotateX(-Math.PI / 2);
        return g;
      }
      var whiteMat = lambert(pal.blindSclera, { side: THREE.DoubleSide }), retinaMat = lambert(pal.blindRetina, { side: THREE.DoubleSide });
      eyeG.add(bowl(R, FRONT, lambert(pal.blindSclera)));
      eyeG.add(bowl(RI, RET_FRONT, lambert(pal.blindRetina, { side: THREE.BackSide })));
      var cut1 = new THREE.Mesh(bandGeo(RI + BAND, R, Math.PI / 2 + FRONT, Math.PI * 2.5 - FRONT), whiteMat); cut1.position.y = 0.001;
      var cut2 = new THREE.Mesh(bandGeo(RI, RI + BAND, Math.PI / 2 + RET_FRONT, Math.PI * 2.5 - RET_FRONT), retinaMat); cut2.position.y = 0.002;
      eyeG.add(cut1, cut2);
      var glass = pal.blindLens;
      var iris = new THREE.Mesh(new THREE.RingGeometry(0.2 * R, 0.56 * R, 48, 1, Math.PI, Math.PI), lambert(pal.blindIris, { side: THREE.DoubleSide }));
      iris.position.z = -0.8 * R; eyeG.add(iris);
      var lensMat = lambert(glass, { side: THREE.DoubleSide });
      var lens = bowl(1, 0, lensMat); lens.scale.set(0.4 * R, 0.4 * R, 0.17 * R); lens.position.z = -0.64 * R; eyeG.add(lens);
      var lensTop = new THREE.Mesh(new THREE.CircleGeometry(1, 40), lensMat); lensTop.rotation.x = -Math.PI / 2;
      lensTop.scale.set(0.4 * R, 0.17 * R, 1); lensTop.position.set(0, 0.001, -0.64 * R); eyeG.add(lensTop);
      // the cornea: a clear bulge over the opening (its rim meets the opening's)
      var hole = R * Math.sin(FRONT), rc = 0.62 * R;
      var corneaGeo = new THREE.SphereGeometry(rc, 32, 12, Math.PI, Math.PI, 0, Math.asin(hole / rc)); corneaGeo.rotateX(-Math.PI / 2);
      var cornea = new THREE.Mesh(corneaGeo, lambert(glass, { side: THREE.DoubleSide, transparent: true, opacity: 0.3, depthWrite: false }));
      cornea.position.z = -R * Math.cos(FRONT) + Math.sqrt(rc * rc - hole * hole); eyeG.add(cornea);
      // the parts that depend on the eye: the blind spot (pale band on the cut face, its patch in the bowl), the fovea (dark
      // band, its patch), the visual nerve (cut in half, its cut face flat with the eye's); rebuilt by place()
      var nerveMat = lambert(pal.blindNerve, { side: THREE.DoubleSide, emissive: pal.blindNerve.clone().multiplyScalar(0.2) });
      var foveaMat = lambert(pal.blindFovea, { side: THREE.DoubleSide });
      var spotBand = new THREE.Mesh(new THREE.BufferGeometry(), nerveMat), spotPatch = new THREE.Mesh(new THREE.BufferGeometry(), nerveMat);
      var foveaBand = new THREE.Mesh(new THREE.BufferGeometry(), foveaMat), foveaPatch = new THREE.Mesh(new THREE.BufferGeometry(), foveaMat);
      var nerve = new THREE.Mesh(new THREE.BufferGeometry(), lambert(pal.blindNerve, { side: THREE.DoubleSide }));
      spotBand.position.y = 0.003; foveaBand.position.y = 0.003;
      eyeG.add(spotBand, spotPatch, foveaBand, foveaPatch, nerve);
      // the part buttons' rings, flat on the cut face
      var ringMat = basic(pal.ring, { side: THREE.DoubleSide });
      var ringGeo = new THREE.RingGeometry(0.82, 1, 64); ringGeo.rotateX(-Math.PI / 2);
      var ring = new THREE.Mesh(ringGeo, ringMat); ring.visible = false; ring.renderOrder = 3; eyeG.add(ring);
      var ringAt = {};   // each part's place on the cut face (eye frame) and radius

      /* the rays: light from the + and from the dot, to the nodal point and on to the retina (drawn just above the cut) */
      var RAY_Y = 0.04, RAY_W = 0.018;   // the rays' height above the cut; their radius
      var rayMats = [basic(pal.blindRay, { transparent: true, opacity: 0 }), basic(pal.blindDot, { transparent: true, opacity: 0 })];
      var rayGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false); rayGeo.translate(0, 0.5, 0);
      var hitGeo = new THREE.SphereGeometry(1, 16, 10);
      function ray(m) {
        var g = new THREE.Group(), a = new THREE.Mesh(rayGeo, m), b = new THREE.Mesh(rayGeo, m), h = new THREE.Mesh(hitGeo, m);
        h.scale.setScalar(0.04); g.add(a, b, h); sc.add(g);
        return { group: g, a: a, b: b, hit: h };
      }
      var rays = [ray(rayMats[0]), ray(rayMats[1])];
      var _p = new THREE.Vector3(), _q = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
      function up(p) { return [p[0], p[1] + RAY_Y, p[2]]; }
      function segment(m, p, q) {
        _p.fromArray(p); _q.fromArray(q).sub(_p);
        m.position.copy(_p); m.scale.set(RAY_W, _q.length(), RAY_W);
        m.quaternion.setFromUnitVectors(_up, _q.normalize());
      }
      // from: a point of the card in its own place; the ray begins where the near card has it
      function setRay(r, from, e) {
        var n = SPOT.frame(e).n, hit = SPOT.land(e, from);
        segment(r.a, up(SPOT.near(from)), up(n)); segment(r.b, up(n), up(hit)); r.hit.position.fromArray(up(hit));
      }

      // the eye's frame as a matrix, and a scene point in its terms
      var F = null;
      function local(p) { var d = SPOT.sub(p, F.c); return [SPOT.dot(d, F.r), SPOT.dot(d, F.u), -SPOT.dot(d, F.f)]; }
      function cutAngle(l) { return Math.atan2(-l[2], l[0]); }   // a point's angle round the cut (bandGeo's terms)
      function fan(pts, mid) {   // triangles from mid to each pair of neighbouring points
        var a = [];
        for (var i = 0; i + 1 < pts.length; i++) a.push(mid[0], mid[1], mid[2], pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals();
        return g;
      }
      function inward(l, k) { return [l[0] * k, l[1] * k, l[2] * k]; }
      // a patch of the retina below the cut: the field round (ax, ay) out to (w, h), the part of it above ay0 (which lands below)
      function patch(e, ax, ay, w, h) {
        var t0 = ay < 0 ? Math.asin(Math.min(1, -ay / h)) : 0, pts = [], N = 24;
        for (var i = 0; i <= N; i++) {
          var t = t0 + i / N * (Math.PI - 2 * t0);
          pts.push(inward(local(SPOT.land(e, SPOT.fieldPoint(e, ax + w * Math.cos(t), ay + h * Math.sin(t)))), 0.994));
        }
        return fan(pts, inward(local(SPOT.land(e, SPOT.fieldPoint(e, ax, 0))), 0.994));
      }
      // the visual nerve: half a tube below the cut, from the outside of the eye at base, along dir (both in the eye's frame), and its cut face
      function nerveGeo(base, dir, len, r0, r1) {
        var sideV = SPOT.norm([-dir[2], 0, dir[0]]), pos = [], idx = [], SEG = 20, i;
        for (var end = 0; end < 2; end++) {
          var o = [base[0] + dir[0] * len * end, 0, base[2] + dir[2] * len * end], rr = end ? r1 : r0;
          for (i = 0; i <= SEG; i++) { var a = Math.PI + i / SEG * Math.PI; pos.push(o[0] + sideV[0] * rr * Math.cos(a), rr * Math.sin(a), o[2] + sideV[2] * rr * Math.cos(a)); }
        }
        for (i = 0; i < SEG; i++) idx.push(i, i + 1, SEG + 1 + i, i + 1, SEG + 2 + i, SEG + 1 + i);
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        var top = [], e0 = [base[0], 0, base[2]], e1 = [base[0] + dir[0] * len, 0, base[2] + dir[2] * len];
        [[e0, r0, -1], [e0, r0, 1], [e1, r1, 1], [e1, r1, -1]].forEach(function (q) { top.push([q[0][0] + sideV[0] * q[1] * q[2], 0.002, q[0][2] + sideV[2] * q[1] * q[2]]); });
        var tg = new THREE.BufferGeometry();
        tg.setAttribute('position', new THREE.Float32BufferAttribute([].concat(top[0], top[1], top[2], top[0], top[2], top[3]), 3)); tg.computeVertexNormals();
        var cap = [];   // the far end, a half disc
        for (i = 0; i <= SEG; i++) { var b = Math.PI + i / SEG * Math.PI; cap.push([e1[0] + sideV[0] * r1 * Math.cos(b), r1 * Math.sin(b), e1[2] + sideV[2] * r1 * Math.cos(b)]); }
        return THREE.mergeGeometries([g.toNonIndexed(), tg, fan(cap, e1)], false);
      }

      var state = { eye: 'right', s: SPOT.S_REF, moved: false, part: null }, fade = 0, grow = 0, ui = {}, viewId = 'see', last = '';
      var asking = false, begun = false, showing = null, own = null;   // asking: its first time, until the explanation; begun: its card has been read; showing: seconds Inside the eye has stood, after It's gone; own: where the player's dot was, while it's lent

      function placeDot() {
        var e = state.eye, d = SPOT.dotAt(e, state.s);
        dot.position.x = d[0]; dot.position.y = d[1];
        setRay(rays[1], [d[0], d[1], 0.006], e);
        read();
      }
      function place() {
        var e = state.eye, p = SPOT.plus(e);
        F = SPOT.frame(e);
        crossG.position.x = p[0]; crossG.position.y = p[1];
        eyeG.position.fromArray(F.c);
        eyeG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(F.r), V3(F.u), V3(F.f).negate()));
        // the blind spot: the stretch of the path that lands in it, on the cut face; the part of the spot below the cut, in the bowl
        var ed = SPOT.edges(e), la = local(SPOT.land(e, SPOT.dotAt(e, ed[0]))), lb = local(SPOT.land(e, SPOT.dotAt(e, ed[1])));
        var a0 = cutAngle(la), a1 = cutAngle(lb);
        if (a1 < a0) { var t = a0; a0 = a1; a1 = t; }
        spotBand.geometry.dispose(); spotBand.geometry = bandGeo(RI - 0.004 * R, R * 1.004, a0, a1);   // through the whole wall, as the nerve's fibers go
        spotPatch.geometry.dispose(); spotPatch.geometry = patch(e, SPOT.disc.x, SPOT.disc.y, SPOT.disc.w, SPOT.disc.h);
        // the fovea: 3° round where the +'s light lands, on the retina's band and in the bowl
        var lf = local(SPOT.land(e, p)), af = cutAngle(lf), FOV = (RI + SPOT.NODAL * R) * Math.tan(3 * D2R) / RI;   // 3° at the nodal point, as an angle round the centre
        foveaBand.geometry.dispose(); foveaBand.geometry = bandGeo(RI - 0.004 * R, RI + BAND, af - FOV, af + FOV);
        foveaPatch.geometry.dispose(); foveaPatch.geometry = patch(e, 0, 0, 3, 3);
        // the nerve: from the outside of the eye behind the spot, out and back toward the brain
        var mid = local(SPOT.land(e, SPOT.dotAt(e, (ed[0] + ed[1]) / 2))), rad = SPOT.norm([mid[0], 0, mid[2]]);
        var dir = SPOT.norm([rad[0], 0, rad[2] + 0.9]), base = [rad[0] * R * 0.97, 0, rad[2] * R * 0.97], LEN = 1.1 * R;
        nerve.geometry.dispose(); nerve.geometry = nerveGeo(base, dir, LEN, 0.15 * R, 0.17 * R);
        // the part rings' places
        ringAt.fovea = { at: [lf[0], 0, lf[2]], r: 0.2 * R };
        ringAt.spot = { at: [rad[0] * RI, 0, rad[2] * RI], r: 0.2 * R };
        ringAt.nerve = { at: [base[0] + dir[0] * LEN * 0.6, 0, base[2] + dir[2] * LEN * 0.6], r: 0.3 * R, tip: [base[0] + dir[0] * LEN, 0, base[2] + dir[2] * LEN] };
        setRay(rays[0], [p[0], p[1], 0.006], e);
        setPart(state.part, true);
        placeDot();
        sync();
      }

      function words() {
        if (viewId === 'see') return 'Close your ' + (state.eye === 'right' ? 'left' : 'right') + ' eye and look at the +.';
        var part = state.part && PARTS.filter(function (q) { return q.id === state.part; })[0];
        if (part) return part.text;
        return (SPOT.onSpot(state.eye, state.s) ? 'The dot’s light lands where the nerve leaves your eye.' : 'The dot’s light lands on cells that sense light.') + CLOSER;
      }
      function deg() { return SPOT.apart(state.eye, SPOT.dotAt(state.eye, state.s)); }
      function read() {
        if (!ui.range) return;
        var t = words();
        if (begun && t !== last) { last = t; sctx.line(t); }
        if (Math.abs(+ui.range.value - state.s) > 0.005) ui.range.value = state.s;
      }
      function sync() {
        if (ui.parts) ui.parts.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.part === state.part ? 'true' : 'false'); b.disabled = viewId !== 'inside'; });
        if (ui.seg) ui.seg.style.opacity = viewId === 'inside' ? '' : '.5';
        if (ui.gone) { ui.gone.hidden = !asking; ui.seg.hidden = asking; ui.row.style.maxWidth = asking ? 'calc(100vw - 92px)' : ''; }   // (on a phone: beside the light bulb)
        read();
      }
      // the player's dot goes to the middle of the model's blind spot, if its light lands beside it; and back (while the card is out of sight: update())
      function lend() { if (own == null && !SPOT.onSpot(state.eye, state.s)) { var ed = SPOT.edges(state.eye); own = state.s; setS((ed[0] + ed[1]) / 2); } }
      function giveBack() { if (own != null) { var s = own; own = null; setS(s); } }
      function gone() {
        if (!asking || showing != null) return;
        showing = 0;                                     // (before the view opens: view() asks)
        if (sctx.show('inside')) sctx.rest(true); else showing = null;
      }
      function mode(on) { asking = on; sctx.guide(on); sync(); }
      function otherEye() {
        if (viewId !== 'see' && !sctx.show('see')) return;
        giveBack(); state.eye = state.eye === 'right' ? 'left' : 'right'; place();
      }
      function setPart(id, keepGrow) {
        state.part = id;
        if (!keepGrow) grow = sctx.reduced() ? 1 : 0;
        var at = id && ringAt[id];
        ring.visible = !!at;
        if (at) { ring.position.set(at.at[0], 0.012, at.at[2]); ring.scale.setScalar(at.r * Math.max(0.01, grow)); ring.userData.r = at.r; }
        sync();
      }
      function setS(v, byPlayer) {
        state.s = clamp(v, SPOT.S_MIN, SPOT.S_MAX);
        if (byPlayer) { state.moved = true; own = null; }
        placeDot();
      }
      function button(label, cls, fn) {
        var el = document.createElement('button');
        el.type = 'button'; el.className = cls; el.textContent = label;
        el.addEventListener('click', fn);
        return el;
      }
      // card units per CSS pixel in See it: its hfov always governs, so the stage's width shows VIEW_W
      function unitsPerPx() { var st = document.getElementById('stage'); return SPOT.VIEW_W / Math.max(1, st ? st.clientWidth : SPOT.REF_STAGE); }
      place();

      return {
        view: function (id) {
          viewId = id;
          if (id === 'inside') { var st = document.getElementById('stage'), small = st && st.clientWidth < 760, q = inside(small ? IN.phone.on : IN.on); views[1].eye = q.eye; views[1].look = q.look; views[1].fov = views[1].hfov = small ? IN.phone.fov : IN.fov; }
          if (showing != null && id === 'inside') lend();
          if (sctx.reduced()) fade = id === 'see' ? 0 : 1;
          if (id !== 'inside' && state.part) { state.part = null; ring.visible = false; }
          sync();
        },
        update: function (dt, view) {
          var to = view === 'see' ? 0 : 1;
          if (!begun) { begun = true; read(); }
          if (showing != null) { showing += dt; if (showing >= SHOWN) { showing = null; mode(false); sctx.finish(); } }
          if (to === 0 && fade < 0.5) giveBack();
          if (sctx.reduced()) fade = to;
          else if (fade !== to) fade = to > fade ? Math.min(1, fade + dt / 0.5) : Math.max(0, fade - dt / 0.4);
          fading(fade);
          rays.forEach(function (r) { r.group.visible = fade > 0.5; });
          rayMats.forEach(function (m) { m.opacity = Math.max(0, 2 * fade - 1); });
          if (ring.visible && grow < 1) {
            grow = sctx.reduced() ? 1 : Math.min(1, grow + dt / 0.25);
            var k = 1 - Math.pow(1 - grow, 3);
            ring.scale.setScalar(ring.userData.r * Math.max(0.01, k));
          }
        },
        controls: function (el) {
          if (!state.moved) state.s = clamp(SPOT.REF_PX * unitsPerPx(), SPOT.S_MIN, SPOT.S_MAX);   // about 600 px from the +, on this screen
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Spread'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = SPOT.S_MIN; r.max = SPOT.S_MAX; r.step = 0.01; r.value = state.s;
          r.setAttribute('aria-label', 'Spread: how far the dot is from the +');
          r.addEventListener('input', function () { setS(+r.value, true); });
          r.style.width = 'min(120px, 24vw)';   // (beside Other eye on a phone)
          lab.appendChild(r);
          ui.range = r;
          ui.eye = button('Other eye', 'btn alt', otherEye);
          ui.gone = button('It’s gone', 'btn', gone);
          ui.seg = document.createElement('span'); ui.seg.className = 'segmented'; ui.seg.setAttribute('role', 'group'); ui.seg.setAttribute('aria-label', 'Parts of the eye');
          ui.parts = PARTS.map(function (q) {
            var b = button(q.label, '', function () { setPart(state.part === q.id ? null : q.id); });
            b.dataset.part = q.id; ui.seg.appendChild(b);
            return b;
          });
          var row = document.createElement('div'); row.className = 'view-free';
          ui.eye.style.minWidth = ui.gone.style.minWidth = '8em';
          [lab, ui.eye, ui.gone, ui.seg].forEach(function (n) { row.appendChild(n); });
          el.appendChild(row); ui.row = row;
          begun = false; last = ''; showing = null;
          mode(!sctx.guided());
          placeDot();
          sync();
        },
        drag: function (dx, dy, view) {
          if (view !== 'see' || showing != null) return;
          setS(state.s + SPOT.side(state.eye) * dx * unitsPerPx() / Math.cos(SPOT.PHI), true);
        },
        key: function (code, view) {
          if (view === 'inside') return false;   // an orbit view: the arrow keys turn the camera
          if (code === 'ArrowLeft' || code === 'ArrowRight') {
            setS(state.s + SPOT.side(state.eye) * (code === 'ArrowRight' ? 1 : -1) * 12 * unitsPerPx(), true);   // 12 px a press
            return true;
          }
          return false;
        },
        // the eye and the dot stay as the player left them; any ring goes
        leave: function () { giveBack(); ui = {}; asking = begun = false; showing = null; last = ''; viewId = 'see'; fade = 0; fading(0); state.part = null; ring.visible = false; placeDot(); },
        again: function () { state.eye = 'right'; state.moved = false; state.s = SPOT.S_REF; place(); },
        debug: function () {
          var e = state.eye, d = SPOT.dotAt(e, state.s), ed = SPOT.edges(e), f = SPOT.frame(e);
          return { eye: e, s: state.s, moved: state.moved, asking: asking, showing: showing, own: own, SHOWN: SHOWN, range: [SPOT.S_MIN, SPOT.S_MAX], sRef: SPOT.S_REF, refPx: SPOT.REF_PX, viewW: SPOT.VIEW_W,
            deg: deg(), field: SPOT.angles(e, d), onSpot: SPOT.onSpot(e, state.s), edges: ed, rays: +fade.toFixed(2),
            plus: SPOT.plus(e).slice(0, 2).concat([0.004]), dot: [d[0], d[1], 0.006],
            near: isNear, NEAR: SPOT.NEAR, drawn: { plus: crossG.getWorldPosition(new THREE.Vector3()).toArray(), dot: dot.getWorldPosition(new THREE.Vector3()).toArray(), cardZ: cardG.position.z, size: board.getWorldScale(new THREE.Vector3()).toArray() },
            rayFrom: rays.map(function (r) { return r.a.position.toArray(); }), rayDir: rays.map(function (r) { return [r.a, r.b].map(function (m) { return new THREE.Vector3(0, 1, 0).applyQuaternion(m.quaternion).toArray(); }); }), rayHit: rays.map(function (r) { return r.hit.position.toArray(); }), rayY: RAY_Y, dotR: SPOT.DOT_R, phi: SPOT.PHI, card: [C.w, C.h, C.border],
            centre: f.c, nodal: f.n, right: f.r, forward: f.f, eyeR: R, lands: SPOT.land(e, d), fovea: SPOT.land(e, SPOT.plus(e)),
            spotEdges: [SPOT.land(e, SPOT.dotAt(e, ed[0])), SPOT.land(e, SPOT.dotAt(e, ed[1]))],
            nerveTip: eyeG.localToWorld(new THREE.Vector3().fromArray(ringAt.nerve.tip)).toArray(),
            rayW: [rays[0].a.scale.x, rays[1].a.scale.x], part: state.part, ring: ring.visible ? +ring.scale.x.toFixed(4) / ring.userData.r : 0,
            ringAt: state.part ? eyeG.localToWorld(new THREE.Vector3().fromArray(ringAt[state.part].at)).toArray() : null,
            views: views.map(function (v) { return [v.eye.slice(), v.look.slice()]; }) };
        }
      };
    }
  };
  M.exhibit(DEF);
})();
