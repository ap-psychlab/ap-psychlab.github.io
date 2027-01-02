/* Exhibit: Zoetrope (an illusion that didn't work out), full size, in the basement, between two of its columns: what you face as you step out of the
   elevator. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT); its card says what it was meant to show and why it didn't work (card.meant).
   A drum 3.5 m across turning on a stone plinth: twelve slits round it at eye height and, inside,
   a strip of twelve pictures of a galloping horse (drawn in code: paintHorse()). See it looks from the ring on the elevator's
   side through the slits at the far side of the strip, where the horse gallops on the spot once the drum turns fast enough.
   From above looks over the rim, where no slit comes between you and the strip: the pictures only streak round. The strip
   shows the same twelve pictures laid out on a stone table by the wall behind it, in order, top row then bottom row. Side by side
   is See it beside From above, which has no button of its own.
   The first time (stepRun()): a while at the slits, then Side by side, then the explanation (SHOW).
   Its own controls: Pause / Turn, Speed (pictures a second, 0 to RATE.max; a line says how many),
   Next picture (turns it one picture on by hand); drag it, or ← →, to turn it by hand; Space
   starts and stops it. It turns by itself in the room too (ctx.animate), from the moment the lamps are on;
   under reduced motion it stands still until you press Turn, and stops again when you leave.

   HOW IT'S DRAWN. A real zoetrope shows each picture for an instant through a passing slit and the dark wall in between: a
   screen can't show that (a slit would cross the view in two or three frames), and the whole view would flash 12 times a
   second (the safe limit is three flashes a second). So the drum is drawn as the eye sums it:
   - Slowly (up to RATE.solid slits a second past any spot) it's the real thing: a solid wall
     with slits, the strip inside turning with it.
   - From there to RATE.veil the slitted wall (band) fades out and a plain see-through band of
     the same colour (veil) fades in at VEIL strength, as a wall of passing slits blurs to the
     eye, so the slits never pass at more than three a second while they can be told apart. (A
     real drum's blur is far darker than VEIL, about nine parts wall to one part slit; this one
     is lightened so the pictures can be seen.)
   - Over the same range what's seen through the slits goes from the strip as it turns to the
     strip as the slits sample it: held where it was when a slit last lined up (STEP·floor(θ/STEP)),
     so each picture's place shows the next picture, then the next. That is all a zoetrope does,
     and it's exactly why the horse gallops on the spot. The far wall's own slits freeze with it,
     as they do in a real one.
   - A camera that sees the strip over the rim (inside01(): the line from the camera to the far
     side of the strip passes above the near rim) gets the strip as it really turns. The same
     drum is drawn both ways in one frame for Side by side, so the choice is made per draw, in
     the inner mesh's onBeforeRender (its matrix is turned for that draw and turned back after).
   The drum's speed eases toward what's asked (EASE), so Pause winds down through the jerky
   speeds to a standstill, and the fades above follow the speed it has now.
   Nothing that turns fast has a pattern on it: the lower wall and the rim are plain and
   rotationally the same, so they're part of the room's merged stone (they don't turn at all),
   and only the slitted band and the inside turn.

   The pictures: one canvas (atlas), six across and two down, plus a plain strip of the paper's
   colour along its bottom for the rest of the inside wall, so the inside is one mesh. frameUV(i)
   is picture i's place on it; the drum's strip and the table's tiles take their UVs from ORDER
   (which picture each place shows: 0 to 11 in order). Pictures run in time order to the right as you face the strip, the
   horse faces left, and the drum turns so the strip moves left: each place then shows the next picture.
   Places are in the frame of bearing AT (u out from the room's middle, v to the right) and heights over the room's floor (P() adds it). The
   pieces are built in the same frame (x = v, z = −u); the table in one turned to face the drum. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM, ROOM = M && M.getRoom('basement');
  if (!ROOM) return;
  var AT = 45, F = M.frame(AT), FLOOR = ROOM.floor;
  function P(u, v, y) { var a = F.at(u, v); return [a[0], FLOOR + (y || 0), a[1]]; }
  function lit() { return !!(M.engine.basement && M.engine.basement.lit); }
  var U0 = 8, R = 1.75, N = 12, STEP = Math.PI * 2 / N;     // the drum's centre (u; v is 0), radius and pictures
  var Y0 = 0.45, Y1 = 1.95, SLIT = [1.27, 1.8], SLIT_W = 0.07;  // the wall's foot and rim; the slits' foot and top, and width
  var STRIP = [0.62, 1.22];                                     // the pictures' foot and top on the inside wall
  var PLINTH = { r: 2.1, h: 0.3 };
  var RATE = { max: 20, start: 12, solid: 1.2, veil: 3 };       // pictures (slits) a second; see the header
  var VEIL = 0.3, EASE = 0.4;                                   // the blurred band's strength; seconds for the speed to follow
  var RING_U = U0 - 3.05, EYE_H = 1.55;
  var TABLE = { u: 14.7, w: 3.6, d: 0.96, y: 0.9, tilt: 0.34, tile: 0.52, gap: 0.04 };
  var SHOW = { look: 7, both: 6, still: 2.5 };                  // the first time: seconds at the slits, then side by side (under reduced motion, only at the slits)
  var CELL = { w: 340, h: 221, cols: 6, rows: 2, pad: 14 };     // the atlas, in pixels
  var ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  function smooth(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }

  /* A galloping horse in one picture, W × H, at a phase of its stride (0 to 1), facing right. Each hoof is
     placed first (on the ground and sliding back while it bears weight, lifted and tucked while it swings)
     and its leg is solved back to the shoulder or hip, so hooves never slip or sink. The stride is a real
     gallop's: the hind feet land one after the other, then the fore feet, then all four are off the ground,
     gathered under the body (never stretched out fore and aft, as painters drew it before photographs). */
  function paintHorse(g, W, H, phase, col) {
    var S = H / 208, GROUND = 178 * S, TAU = Math.PI * 2;
    function fr(x) { return x - Math.floor(x); }
    var bob = -7 * S * Math.cos(TAU * (phase - 0.8)), pitch = 0.085 * Math.cos(TAU * (phase - 0.02));
    var cx = W * 0.47, cy = 82 * S + bob;
    function body(px, py) {   // a point in the body's own terms (x toward the head, y down), rocked by pitch
      var c = Math.cos(-pitch), s = Math.sin(-pitch);
      return [cx + (px * c - py * s) * S, cy + (px * s + py * c) * S];
    }
    var L1 = 43 * S, L2 = 45 * S, DUTY = 0.25;
    // each leg: where it joins the body, when its hoof lands, how far ahead of and behind the joint it reaches, which way its middle joint points
    var LEGS = [
      { at: [-42, 4], off: 0.00, f: 30, b: -52, bend: -1, far: true },
      { at: [38, 14], off: 0.30, f: 50, b: -34, bend: 1, far: true },
      { at: [-45, 4], off: 0.09, f: 34, b: -50, bend: -1, far: false },
      { at: [41, 14], off: 0.40, f: 56, b: -30, bend: 1, far: false }
    ];
    function leg(L) {
      var j = body(L.at[0], L.at[1]), t = fr(phase - L.off), x, y;
      if (t < DUTY) { x = j[0] + (L.f + (L.b - L.f) * t / DUTY) * S; y = GROUND - 7 * S; }
      else {
        var s = (t - DUTY) / (1 - DUTY), e = smooth(s);
        x = j[0] + (L.b + (L.f - L.b) * e) * S + (L.bend > 0 ? -10 : 14) * S * Math.sin(Math.PI * s);
        y = GROUND - 7 * S - (L.bend > 0 ? 50 : 40) * S * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.08)), 0.75);
      }
      var dx = x - j[0], dy = y - j[1], d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5), a = Math.atan2(dy, dx);
      var k = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * L.bend;
      return { j: j, m: [j[0] + Math.cos(a - k) * L1, j[1] + Math.sin(a - k) * L1], e: [j[0] + Math.cos(a) * d, j[1] + Math.sin(a) * d], stance: t < DUTY, hind: L.bend < 0 };
    }
    function limb(p, q, w0, w1) {   // a tapered piece from p to q, round at both ends
      var a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
      g.beginPath();
      g.moveTo(p[0] + nx * w0, p[1] + ny * w0); g.lineTo(q[0] + nx * w1, q[1] + ny * w1);
      g.arc(q[0], q[1], w1, a + Math.PI / 2, a - Math.PI / 2, true);
      g.lineTo(p[0] - nx * w0, p[1] - ny * w0);
      g.arc(p[0], p[1], w0, a - Math.PI / 2, a + Math.PI / 2, true);
      g.fill();
    }
    function drawLeg(l) {
      limb(l.j, l.m, (l.hind ? 17 : 12) * S, (l.hind ? 6.4 : 5.6) * S);
      limb(l.m, l.e, 5.4 * S, 3.6 * S);
      var a = Math.atan2(l.e[1] - l.m[1], l.e[0] - l.m[0]), t = l.stance ? Math.PI / 2 : a + 0.5;   // the hoof: flat in stance, hanging in swing
      g.save(); g.translate(l.e[0], l.e[1]); g.rotate(t - Math.PI / 2);
      g.beginPath(); g.moveTo(-4.2 * S, -1 * S); g.lineTo(4 * S, -1 * S); g.lineTo(7 * S, 7 * S); g.lineTo(-4.6 * S, 7 * S); g.closePath(); g.fill();
      g.restore();
    }
    var legs = LEGS.map(leg), i;
    g.fillStyle = col.far; legs.forEach(function (l, q) { if (LEGS[q].far) drawLeg(l); });   // the far legs first, in the lighter tone
    g.fillStyle = col.near;
    // tail: streaming back, lifting and falling with the stride
    var tw = Math.sin(TAU * (phase - 0.15)), t0 = body(-62, -10), t1 = body(-92, -22 - 8 * tw), t2 = body(-118, -2 + 12 * tw), t3 = body(-128, 14 + 10 * tw);
    g.beginPath(); g.moveTo(t0[0], t0[1] - 6 * S); g.bezierCurveTo(t1[0], t1[1] - 9 * S, t2[0], t2[1] - 11 * S, t3[0], t3[1]);
    g.bezierCurveTo(t2[0], t2[1] + 8 * S, t1[0], t1[1] + 12 * S, t0[0], t0[1] + 9 * S); g.closePath(); g.fill();
    // trunk: rump, croup, back, withers, chest, belly (deep at the chest, tucked up at the flank)
    var T = [[-69, -2], [-63, -21], [-40, -28], [-6, -22], [28, -29], [50, -18], [61, 2], [50, 22], [20, 28], [-18, 21], [-48, 17], [-66, 12]].map(function (p) { return body(p[0], p[1]); });
    g.beginPath();
    for (i = 0; i < T.length; i++) {
      var a = T[i], b = T[(i + 1) % T.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(a[0], a[1], mx, my);
    }
    g.quadraticCurveTo(T[0][0], T[0][1], (T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2);
    g.closePath(); g.fill();
    // neck and head: stretched forward, nodding against the body's rocking
    var na = -0.66 + 0.09 * Math.cos(TAU * (phase - 0.5)) - pitch;   // the neck's angle (0 is straight ahead, - is up)
    var w0 = body(24, -27), c0 = body(60, 6), base = body(46, -10);
    var poll = [base[0] + Math.cos(na) * 50 * S, base[1] + Math.sin(na) * 50 * S];
    var ux = Math.cos(na), uy = Math.sin(na), vx = -uy, vy = ux;      // along the neck, and across it (toward the throat)
    var crest = [poll[0] - vx * 9 * S, poll[1] - vy * 9 * S], throat = [poll[0] + vx * 11 * S - ux * 4 * S, poll[1] + vy * 11 * S - uy * 4 * S];
    var qx = (w0[0] + crest[0]) / 2 - vx * 9 * S, qy = (w0[1] + crest[1]) / 2 - vy * 9 * S;
    g.beginPath(); g.moveTo(w0[0], w0[1]); g.quadraticCurveTo(qx, qy, crest[0], crest[1]); g.lineTo(throat[0], throat[1]);
    g.quadraticCurveTo((c0[0] + throat[0]) / 2 - vx * 5 * S, (c0[1] + throat[1]) / 2 - vy * 5 * S, c0[0], c0[1]);
    g.closePath(); g.fill();
    g.save(); g.translate(poll[0], poll[1]); g.rotate(na + 1.02);   // the head hangs from the poll, nose forward and down
    g.beginPath(); g.moveTo(-7 * S, -10 * S); g.quadraticCurveTo(6 * S, -13 * S, 20 * S, -9 * S); g.lineTo(37 * S, -5.5 * S);
    g.quadraticCurveTo(43 * S, -3 * S, 42 * S, 3 * S); g.quadraticCurveTo(40 * S, 7.5 * S, 33 * S, 7 * S);
    g.quadraticCurveTo(20 * S, 8 * S, 12 * S, 13 * S); g.quadraticCurveTo(0, 17 * S, -8 * S, 9 * S); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-6 * S, -8 * S); g.quadraticCurveTo(-12 * S, -15 * S, -9 * S, -22 * S); g.quadraticCurveTo(-2 * S, -17 * S, 2 * S, -10 * S); g.closePath(); g.fill();   // ear
    g.restore();
    for (var m = 0; m < 3; m++) {   // mane: three locks along the crest, blown back
      var f = 0.18 + m * 0.3, lw = Math.sin(TAU * (phase + m * 0.17));
      var bx = (1 - f) * (1 - f) * crest[0] + 2 * f * (1 - f) * qx + f * f * w0[0], by = (1 - f) * (1 - f) * crest[1] + 2 * f * (1 - f) * qy + f * f * w0[1];
      g.beginPath(); g.moveTo(bx + ux * 9 * S, by + uy * 9 * S);
      g.quadraticCurveTo(bx - vx * (10 + 2 * lw) * S - ux * 4 * S, by - vy * (10 + 2 * lw) * S - uy * 4 * S, bx - ux * (22 + 3 * lw) * S - vx * (5 - 3 * lw) * S, by - uy * (22 + 3 * lw) * S - vy * (5 - 3 * lw) * S);
      g.quadraticCurveTo(bx - ux * 8 * S, by - uy * 8 * S, bx - ux * 10 * S + vx * 4 * S, by - uy * 10 * S + vy * 4 * S);
      g.closePath(); g.fill();
    }
    legs.forEach(function (l, q) { if (!LEGS[q].far) drawLeg(l); });   // the near legs on top
  }

  // picture i's place on the atlas: [u0, v0, u1, v1] (v up); PLAIN is a point on its plain strip
  var ATLAS_W = CELL.w * CELL.cols, ATLAS_H = CELL.h * CELL.rows + CELL.pad;
  function frameUV(i) {
    var c = i % CELL.cols, r = Math.floor(i / CELL.cols);
    return [c / CELL.cols, 1 - (r + 1) * CELL.h / ATLAS_H, (c + 1) / CELL.cols, 1 - r * CELL.h / ATLAS_H];
  }
  var PLAIN = [0.5, CELL.pad / 2 / ATLAS_H];

  M.exhibit({
    id: 'zoetrope',
    title: 'Zoetrope',
    fox: 'The big drum has pictures inside. Have you looked through its slits?',
    room: 'basement',
    kind: 'full',
    indoors: true,
    on: lit,   // (nothing to see in the dark)
    ring: { at: P(RING_U, 0), facing: AT },
    terms: ['apparent-movement'],
    ced: ['2.1.B.4'],
    card: {
      start: { text: 'Look through the slits at the strip of pictures inside.' },
      meant: 'Twelve still pictures, seen one after another through the slits, join up in your brain as one galloping horse. Seeing motion in a row of still pictures is **apparent movement**.',
      why: 'In a real drum the slits flash past about 12 times a second, with darkness in between. A screen can’t show flashes that short, and flashing that fast can cause seizures in some people. So the flicker was left out, and what’s left is a cartoon behind a faded wall.',
      more: 'Your screen already works like a zoetrope: it shows you one still picture after another, too fast for you to notice. So this is one zoetrope inside another, and the outer one does the work. The slits do matter, though. Each one lets you glimpse a single picture, and the dark wall hides it until the next has moved into its place. Over the rim nothing separates the pictures, so they smear.',
      then: { title: 'Slow it down', text: 'Slide Speed down. At how many pictures a second does the gallop fall apart? Then look at The strip: twelve horses, and none of them moves.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: P(RING_U, 0, EYE_H), look: P(U0 + R, 0, 1.22), fov: 28, hfov: 36 },
      { id: 'above', label: 'From above', eye: P(U0 - 1.5, 0, 4.4), look: P(U0 + 0.9, 0, 0.75), fov: 50, hfov: 46, half: true },
      { id: 'strip', label: 'The strip', eye: P(TABLE.u - 3.2, 0, 3.2), look: P(TABLE.u - 0.05, 0, TABLE.y), fov: 34, hfov: 54, later: true },
      { id: 'both', label: 'Side by side', split: ['see', 'above'], later: true }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit.sub(new THREE.Matrix4().makeTranslation(0, FLOOR, 0)).frame(AT), mat = k.mat;
      function css(c) { return '#' + c.getHexString(); }

      /* ---------- The pictures (the atlas) ---------- */
      var canvas = document.createElement('canvas');
      canvas.width = ATLAS_W; canvas.height = ATLAS_H;
      (function () {
        var g = canvas.getContext('2d'), col = { near: css(pal.zoeInk), far: css(pal.zoeInkFar) };
        g.fillStyle = css(pal.zoePaper); g.fillRect(0, 0, ATLAS_W, ATLAS_H);
        for (var i = 0; i < N; i++) {
          var x = (i % CELL.cols) * CELL.w, y = Math.floor(i / CELL.cols) * CELL.h;
          g.save(); g.translate(x, y);
          g.beginPath(); g.rect(0, 0, CELL.w, CELL.h); g.clip();
          g.fillStyle = css(pal.zoeLine); g.fillRect(0, CELL.h * 178 / 208, CELL.w, 2);          // the ground
          g.fillRect(0, 0, 3, CELL.h); g.fillRect(CELL.w - 3, 0, 3, CELL.h);                      // a line between pictures
          g.translate(CELL.w, 0); g.scale(-1, 1);                                                 // the horse faces left
          paintHorse(g, CELL.w, CELL.h, i / N, col);
          g.restore();
        }
      })();
      var atlas = new THREE.CanvasTexture(canvas);
      atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8;

      /* ---------- Materials ---------- */
      // the paper is lit, and partly lit by itself too, so the pictures read alike wherever the room's four real lights are just now
      var paper = { map: atlas, emissiveMap: atlas, emissive: new THREE.Color(0.42, 0.42, 0.42) };
      var insideMat = new THREE.MeshLambertMaterial(Object.assign({ side: THREE.BackSide }, paper));
      var tileMat = new THREE.MeshLambertMaterial(paper);
      // the drum's paint keeps some of its blue in the lamps' shade (without it the drum is nearly black against the pale
      // hall)
      var paint = { color: pal.zoeDrum, emissive: pal.zoeDrum.clone().multiplyScalar(0.3) };
      var drumMat = new THREE.MeshLambertMaterial(paint);
      var bandMat = new THREE.MeshLambertMaterial(Object.assign({ transparent: true }, paint));
      var veilMat = new THREE.MeshLambertMaterial(Object.assign({ transparent: true, opacity: 0, depthWrite: false }, paint));
      var trimMat = new THREE.MeshLambertMaterial({ color: pal.zoeTrim });
      insideMat.name = 'zoetrope-inside'; tileMat.name = 'zoetrope-tiles'; drumMat.name = 'zoetrope-drum'; bandMat.name = 'zoetrope-band'; veilMat.name = 'zoetrope-veil'; trimMat.name = 'zoetrope-trim';

      /* ---------- What doesn't turn: the plinth, the hub, the drum's floor, its lower wall and rim (plain, so they needn't) ---------- */
      function ring(r, y0, y1, seg) { var g = new THREE.CylinderGeometry(r, r, y1 - y0, seg || 64, 1, true); g.translate(0, (y0 + y1) / 2, -U0); return g; }
      function solid(r0, r1, y0, y1) { var g = new THREE.CylinderGeometry(r0, r1, y1 - y0, 48); g.translate(0, (y0 + y1) / 2, -U0); return g; }
      k.add(k.metreUVs(solid(PLINTH.r - 0.06, PLINTH.r, 0, PLINTH.h)), mat.stoneDark, { shadow: false });
      k.add(k.metreUVs(solid(0.5, 0.62, PLINTH.h, Y0 - 0.03)), mat.stoneDark, { shadow: false });
      k.add(solid(R, R, Y0 - 0.03, Y0), drumMat, { shadow: false });   // the floor of the drum (you see its top from above)
      k.add(ring(R, Y0, SLIT[0]), drumMat, { shadow: false });
      k.add(ring(R, SLIT[1], Y1), drumMat, { shadow: false });
      [Y0 + 0.02, SLIT[0] - 0.02, SLIT[1] + 0.02, Y1 - 0.02].forEach(function (y) { k.add(ring(R + 0.012, y - 0.02, y + 0.02), trimMat, { shadow: false }); });
      ctx.collide(new M.collision.Cyl(P(U0, 0)[0], P(U0, 0)[2], PLINTH.r, FLOOR, FLOOR + Y1 + 0.2));

      /* ---------- What turns: the slitted band outside, and the whole inside ----------
         An arc of the wall at radius r between two angles (b: 0 faces the ring, and grows to the right
         as you face the wall from inside) and two heights; uv(t, s) gives each corner's place on the atlas, or null
         for the plain paper. Triangles are wound to face outward. */
      function arc(pos, uvs, r, b0, b1, y0, y1, uv) {
        var seg = Math.max(1, Math.ceil(Math.abs(b1 - b0) / 0.09));
        for (var i = 0; i < seg; i++) {
          var t0 = i / seg, t1 = (i + 1) / seg, a0 = b0 + (b1 - b0) * t0, a1 = b0 + (b1 - b0) * t1;
          var x0 = -r * Math.sin(a0), z0 = r * Math.cos(a0), x1 = -r * Math.sin(a1), z1 = r * Math.cos(a1);
          var q = [[x0, y0, z0, t0, 0], [x1, y0, z1, t1, 0], [x1, y1, z1, t1, 1], [x0, y1, z0, t0, 1]];
          [0, 2, 1, 0, 3, 2].forEach(function (c) {
            pos.push(q[c][0], q[c][1], q[c][2]);
            var w = uv ? uv(q[c][3], q[c][4]) : PLAIN; uvs.push(w[0], w[1]);
          });
        }
      }
      function meshOf(pos, uvs, material) {
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        g.computeVertexNormals();
        var m = new THREE.Mesh(g, material);
        m.position.set(0, 0, -U0);
        return m;
      }
      var half = SLIT_W / R / 2, bp = [], bu = [], ip = [], iu = [], n;
      for (n = 0; n < N; n++) {   // a slit above the middle of each picture
        arc(bp, bu, R, n * STEP + half, (n + 1) * STEP - half, SLIT[0], SLIT[1], null);
        arc(ip, iu, R - 0.002, n * STEP + half, (n + 1) * STEP - half, SLIT[0], SLIT[1], null);
      }
      arc(ip, iu, R - 0.002, 0, Math.PI * 2, Y0, SLIT[0], null);
      arc(ip, iu, R - 0.002, 0, Math.PI * 2, SLIT[1], Y1, null);
      function stripUV(slot) { var f = frameUV(ORDER[slot]); return function (t, s) { return [f[0] + (f[2] - f[0]) * t, f[1] + (f[3] - f[1]) * s]; }; }
      for (n = 0; n < N; n++) arc(ip, iu, R - 0.012, (n - 0.5) * STEP, (n + 0.5) * STEP, STRIP[0], STRIP[1], stripUV(n));
      var band = meshOf(bp, bu, bandMat), inside = meshOf(ip, iu, insideMat);
      var veil = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.003, R + 0.003, SLIT[1] - SLIT[0], 64, 1, true), veilMat);
      veil.position.set(0, (SLIT[0] + SLIT[1]) / 2, -U0);
      band.renderOrder = 1; veil.renderOrder = 2; veil.visible = false;
      [inside, band, veil].forEach(function (m) { m.name = 'zoetrope-' + (m === inside ? 'inside' : m === band ? 'band' : 'veil'); k.place(m); });

      /* ---------- The table of pictures by the wall behind: six and six, in order ---------- */
      (function () {
        // its own frame: x out from the room's middle, z to the right as you face the wall
        var d = k.sub(new THREE.Matrix4().makeRotationY(Math.PI / 2)), T = TABLE, th = T.tile * CELL.h / CELL.w, c = Math.cos(T.tilt), s = Math.sin(T.tilt);
        var top = new THREE.BoxGeometry(T.d, 0.09, T.w); top.translate(0, -0.05, 0); top.rotateZ(T.tilt); top.translate(T.u, T.y, 0);
        d.add(d.metreUVs(top), mat.stoneDark, { shadow: false });
        [-1, 1].forEach(function (e) { d.wbox(e * (T.w / 2 - 0.45) - 0.16, e * (T.w / 2 - 0.45) + 0.16, T.u - 0.3, T.u + 0.3, 0, T.y - 0.1, mat.stoneDark, { collide: false, shadow: false }); });
        d.wbox(-T.w / 2, T.w / 2, T.u - T.d / 2, T.u + T.d / 2 + 0.1, 0, T.y + 0.3, null);
        var pos = [], uvs = [];
        ORDER.forEach(function (pic, slot) {
          var col = slot % 6, row = Math.floor(slot / 6), f = frameUV(pic);
          var z0 = (col - 2.5) * (T.tile + T.gap) - T.tile / 2, z1 = z0 + T.tile;       // left to right as you face the wall: +z
          var t0 = (row ? -th - T.gap / 2 : T.gap / 2), t1 = t0 + th;                         // up the slope, toward the wall
          function pt(z, t) { return [T.u + t * c - 0.006 * s, T.y + t * s + 0.006 * c, z]; }
          var q = [[pt(z0, t0), f[0], f[1]], [pt(z1, t0), f[2], f[1]], [pt(z1, t1), f[2], f[3]], [pt(z0, t1), f[0], f[3]]];
          [0, 1, 2, 0, 2, 3].forEach(function (i) { pos.push(q[i][0][0], q[i][0][1], q[i][0][2]); uvs.push(q[i][1], q[i][2]); });
        });
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        g.computeVertexNormals();
        d.add(g, tileMat, { shadow: false });
      })();

      /* ---------- Turning ---------- */
      var theta = 0, rate = RATE.start, now = 0, turning = !ctx.reduced(), blend = 0, ui = {}, run = null;   // run: the first time: { both, t }
      var _r = new THREE.Matrix4(), _c = new THREE.Vector3(), _w = new THREE.Vector3(), delta = 0;
      // 1 when a camera sees the far side of the strip over the near rim (or is over the drum), 0 when it looks through the slits
      function inside01(camera) {
        _c.setFromMatrixPosition(camera.matrixWorld); _w.setFromMatrixPosition(inside.matrixWorld);
        var d = Math.hypot(_c.x - _w.x, _c.z - _w.z), hc = _c.y - _w.y, ys = (STRIP[0] + STRIP[1]) / 2;
        if (d <= R) return hc > Y1 ? 1 : 0;
        return smooth((hc - (hc - ys) * (d - R) / (d + R) - (Y1 - 0.05)) / 0.15);
      }
      inside.onBeforeRender = function (renderer, scene, camera) {
        delta = -(theta - STEP * Math.floor(theta / STEP + 1e-6)) * blend * (1 - inside01(camera));   // back to where a slit last lined up
        if (delta) inside.matrixWorld.multiply(_r.makeRotationY(delta));
      };
      inside.onAfterRender = function () { if (delta) inside.matrixWorld.multiply(_r.makeRotationY(-delta)); };
      function apply() {
        blend = smooth((now - RATE.solid) / (RATE.veil - RATE.solid));
        band.rotation.y = inside.rotation.y = theta;
        band.visible = blend < 0.995; bandMat.opacity = 1 - blend; bandMat.depthWrite = blend < 0.02;
        veil.visible = blend > 0.005; veilMat.opacity = VEIL * blend;
      }
      function spin(dt) {
        var to = turning && lit() ? rate : 0;
        if (now !== to) { now += (to - now) * (1 - Math.exp(-dt / EASE)); if (Math.abs(to - now) < 0.02) now = to; }
        theta += now * STEP * dt;
        if (theta > 1e4) theta -= Math.PI * 2 * Math.floor(theta / (Math.PI * 2));
        apply(); read();
      }
      function read() {
        if (!ui.read) return;
        var r = Math.round(rate), t = !turning ? 'Paused' : r === 0 ? 'Still' : r + (r === 1 ? ' picture a second' : ' pictures a second');
        if (ui.read.textContent !== t) ui.read.textContent = t;
      }
      function setTurning(on) {
        turning = on;
        M.controls.playing(ui.turn, on);
        read();
      }
      function byHand(by) { setTurning(false); now = 0; theta += by; apply(); }
      apply();
      ctx.animate(function (t, dt) { spin(dt); });   // in the room and while it's open; not under reduced motion (update() turns it then)

      function stepRun(dt) {
        run.t += dt;
        if (!run.both && run.t >= (ctx.reduced() ? SHOW.still : SHOW.look)) {
          if (ctx.reduced()) done(); else { run.both = true; run.t = 0; ctx.show('both'); ctx.line('Over the rim, the same pictures only streak past.'); }
        } else if (run.both && run.t >= SHOW.both) done();
      }
      function done() { run = null; ctx.guide(false); ctx.finish(); }
      return {
        update: function (dt) {
          if (ui.ask) { ui.ask = false; run = { both: false, t: 0 }; ctx.rest(true); }   // (once the card has been read)
          if (run) stepRun(dt);
          if (ctx.reduced()) spin(dt);
        },
        controls: function (el) {
          if (ctx.reduced()) { turning = false; now = 0; apply(); }   // on opening: it stands still until asked
          ui.turn = M.controls.play(turning, 'Turn', function () { setTurning(!turning); });
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = 0; r.max = RATE.max; r.step = 1; r.value = rate;
          r.addEventListener('input', function () { rate = +r.value; read(); });
          lab.appendChild(r);
          var next = M.controls.next('Next picture', function () { byHand(STEP); });
          r.style.width = 'min(120px, 24vw)';
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status'); ui.read.style.minWidth = '10.5em'; ui.read.style.whiteSpace = 'nowrap';   // (so the bar keeps its size)
          var row = document.createElement('div'); row.className = 'view-free';
          [ui.turn, lab, next, ui.read].forEach(function (n) { row.appendChild(n); });
          el.appendChild(row);
          ui.ask = !ctx.guided(); if (ui.ask) ctx.guide(true);
          read();
        },
        drag: function (dx) { byHand(dx * 0.005); },
        key: function (code) {
          if (code === 'Space') { setTurning(!turning); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { byHand(code === 'ArrowRight' ? STEP : -STEP); return true; }
          return false;
        },
        leave: function () { ui = {}; run = null; rate = RATE.start; setTurning(!ctx.reduced()); if (ctx.reduced()) { now = 0; apply(); } },
        debug: function () {
          return { run: run ? (run.both ? 'both' : 'look') : null, rate: rate, now: +now.toFixed(3), turning: turning, theta: +theta.toFixed(4), blend: +blend.toFixed(3), picture: ((Math.floor(theta / STEP + 1e-6) % N) + N) % N,
            band: band.visible ? +bandMat.opacity.toFixed(3) : 0, veil: veil.visible ? +veilMat.opacity.toFixed(3) : 0, max: RATE.max, n: N };
        }
      };
    }
  });
})();
