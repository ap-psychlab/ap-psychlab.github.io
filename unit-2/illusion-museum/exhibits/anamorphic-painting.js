/* Exhibit: the painted rings (full size; an anamorphic painting), in the Expectations wing's nave.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT). From the ring just inside the wing,
   two thin rings hang in the air, one inside the other, round the far end of the nave, with ten
   phases of the moon between them: five across the top, the full moon in the middle, and five
   across the foot, the new moon in the middle. It is all paint on the stone: patches on the floor,
   both walls, the piers between bays 2 and 3 and the vault, from 3 to 15 m away, that only from
   that one spot land in the view where the design would. A step aside and it breaks; from farther
   in the rings are long smears and the moons long ovals.

   The motif. Everything is drawn in the eye's own flat picture (x to the right, y up, at one
   unit's distance, looking along F: straight down the nave, tipped up TILT), which is what See it
   shows, so a circle there is a circle on screen. inside(x, y) says whether a point of it is
   paint, and pieces() cuts the same shapes into four-sided pieces no bigger than a cell: the two
   rings (RINGS) and, for each moon (MOON, MOONS), its lit part and the outline of its dark limb.
   The two must agree (debug() gives inside(), to check the picture against). A new shape is a few lines in each.
     - The moons are on the vault and the floor only: the walls carry just the two thin rings (debug()'s moonY: the
       highest moon paint on the floor and the lowest on the vault).
     - The terminator moves by the same amount from each moon to the next, all the way round (MOONS), so every step shows.

   How the paint is worked out (the Ames room's idea: follow each line of sight). Each piece is a
   cell, and rays from the eye through a cell find the stone they land on: the room's own
   built meshes (ctx.built), so the paint follows whatever the wing kit made, mouldings and all,
   and nothing about the nave is written down twice. A cell whose rays all land on one flat face
   becomes one flat patch there, its corners pushed along their own rays onto that face. A cell on
   two faces is cut along the straight line between them (an edge of stone is a straight line in
   the eye's picture, whether it's a fold or one stone in front of another; found by halving along
   the cell's sides, then checked just either side of the line) and each part goes to its own
   face. Anything busier is split in four and tried again, DEPTH times at most: cells are then
   about 3 mm across at the far end, and what's left goes to the face in its middle.
   Details that matter:
     - A whole cell is probed with 25 rays, not 9, before it's taken for flat: the string course's
       underside and a capital's lip are strips narrower than the gap between nine rays.
     - Every patch is lifted LIFT off its face toward the eye, along its own rays, so it never
       fights the stone for a pixel and still lines up exactly; and it reaches OVER past its own
       outline, or pinholes show where three patches meet. (A moon's outline and its lit part
       overlap near its tips: the same paint twice, which shows nowhere.)
     - The room's triangles are sorted once into a grid over the eye's picture: every ray starts
       at the eye, so a ray only meets the triangles in its own square. About 90,000 rays when it's built.
     - From the spot every pixel inside the motif is paint and none outside is, at High and Low,
       by day and at night; a pixel or two where the bay 2/3 rib meets the vault is a quarter stone.
   The result is one unlit mesh (one draw call, about 14,600 triangles) in one flat colour, the
   same on every face, near or far: no fog, not tone mapped, so from the spot nothing but the
   outline tells one patch from the next, and they read as one flat shape. (Lit by the lamps, each
   face would have its own shade and the faces would show.) At night it follows the sky light
   (ctx.time), as the stone in shade beside it does.

   Where the numbers come from. The spot is on the nave's centre line 1.2 m inside the entry wall,
   at eye height. From there the paint has to stay on the nave's own stone, which leaves one band,
   from the inner ring's inner edge to the outer ring's outer edge:
     - within 45° of straight ahead no ray enters bay 1's nooks;
     - the band's foot has to reach the wall before bay 3 (whose left side is a nook, its
       right the Ames room's peephole and door): its inner edge at least 21° out, with the centre
       3° above level; its top then lands on bay 3's vault, short of the open hall;
     - it passes clear of the sconces on the piers and of their halos, which can't take
       paint: the bay 2/3 pair's halos reach 20° out, the bay 1/2 pair's begin at 31°;
     - its foot is 3.2 m ahead, clear of the warp point's glow.
   So the rings are wide (the outer one 59° across) and frame the open hall and its lamp. The
   moons' arcs stop short of the string course (about 44° either side of straight up) and of the
   floor's edge (about 59° either side of straight down): MOON's n and step.
   See it's lens is wider still (FOV): a view's lens is the stage's whole height, and the view bar covers its foot (at 66°
   the outer ring touches the picture's top on a 1366 x 768 screen). debug() reports what the rays met, for scripted checks:
   none may miss, none may pass through a lamp or its glow, and none may land outside the nave.
   If the nave changes, the paint follows by itself, but a ray through a new opening finds nothing unless what's behind is
   in the room's own group (ctx.built gives the room's, not another exhibit's).

   Views: See it (the spot); A step aside (1.2 m to the right: the near patches have slid against
   the far ones, and the rings still read as rings); From the far end (looking back from bay 3:
   smears on the floor, the walls and the vault, the Traveler on the ring); The paint alone (the
   view's alone, an orbit: the patches hanging in the dark, with a small light at the spot and
   lines of sight from it to each ring, drawn only in that view: two more draw calls there);
   Side by side. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'expectations', RF = M.roomFrame(ROOM);
  if (!RF) return;
  var D2R = Math.PI / 180;
  var SPOT = { u: 49, v: 0, y: 1.6 };            // the eye, in the wing's frame (u out, v to your right, y up from the floor)
  var TILT = 3;                                  // the rings' centre: degrees above level, straight down the nave
  var RINGS = [[21.3, 22.2], [28.7, 29.6]];      // each thin ring's inner and outer edge, degrees from the centre
  var MOON = { n: 5, step: 16, r: 0.057, line: 0.01 };   // the moons between the rings: how many in each arc (the top's and the foot's), degrees
                                                 // between them round the centre, a moon's radius and its outline's width (picture units)
  var CELL = 0.65, DEPTH = 5, PROBE = 4;         // a cell's size in degrees; how many times a busy cell is split in four; rays along a whole cell's side, less one
  var LIFT = 0.004;                              // metres between the paint and the stone
  var OVER = 2e-5;                               // how far a patch overlaps its neighbours, in the picture's units (about 0.001°)
  var SIGHTS = 20;                               // The paint alone: lines of sight drawn to each ring
  var FOV = 70;                                  // See it's lens (vertical; hfov the same, so a phone held upright keeps the rings)

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mix(a, b, c, x, y, z) { return [a[0] * x + b[0] * y + c[0] * z, a[1] * x + b[1] * y + c[1] * z, a[2] * x + b[2] * y + c[2] * z]; }
  function P(u, v, y) { return RF.point(u, v, y); }
  var EYE = P(SPOT.u, SPOT.v, SPOT.y);
  var AHEAD = sub(P(SPOT.u + 1, SPOT.v, SPOT.y), EYE), RIGHT = sub(P(SPOT.u, SPOT.v + 1, SPOT.y), EYE), UP = RF.up;
  var ct = Math.cos(TILT * D2R), st = Math.sin(TILT * D2R);
  var F = mix(AHEAD, UP, RIGHT, ct, st, 0), U = mix(UP, AHEAD, RIGHT, ct, -st, 0);   // the picture's axis and its "up"
  function along(d) { return [EYE[0] + F[0] * d, EYE[1] + F[1] * d, EYE[2] + F[2] * d]; }
  var LOOK = along(10);
  var ASIDE = P(SPOT.u, SPOT.v + 1.2, SPOT.y);
  var FAR_EYE = P(63.6, -1.1, 1.7), FAR_LOOK = P(55.5, 0.3, 2.7);
  var MID = P(54.5, 0, 3.2), OUT_EYE = P(50.5, -15, 7.5);    // The paint alone: round a point between the spot and the paint, from outside the wall

  /* ---- the motif, in the eye's picture (x to the right, y up, one unit away) ---- */
  function T(deg) { return Math.tan(deg * D2R); }
  var BAND = RINGS.map(function (r) { return [T(r[0]), T(r[1])]; });
  // Ten moons, five across the top and five across the foot, the month running clockwise from the full moon at the top
  // to the new moon at the foot. c is where a moon's terminator is, from −1 (full) through 0 (half) to 1 (new), as a
  // share of the disc's half-width at each height; it moves by the same amount from each moon to the next, the two half
  // moons falling in the gaps at the sides. lit: which side is lit, +1 the right (waxing, on the left of the ring), −1
  // the left (waning)
  var MOONS = (function () {
    var out = [], rho = (BAND[0][1] + BAND[1][0]) / 2, half = (MOON.n - 1) / 2;
    for (var i = 0; i < 2 * MOON.n; i++) {
      var top = i < MOON.n, k = (top ? i : i - MOON.n) - half;        // its place in its arc: from the left across the top, from the right across the foot
      var a = ((top ? 90 : 270) - k * MOON.step) * D2R, c = (1 - Math.abs(k) * 2 / MOON.n) * (top ? -1 : 1);
      out.push({ x: Math.cos(a) * rho, y: Math.sin(a) * rho, r: MOON.r, c: Math.round(c * 1000) / 1000, lit: (top ? k <= 0 : k > 0) ? 1 : -1 });
    }
    return out;
  })();
  // whether a point of the picture is paint (scripted checks read the picture back against this)
  function inside(x, y) {
    var rho = Math.sqrt(x * x + y * y), i;
    for (i = 0; i < BAND.length; i++) if (rho >= BAND[i][0] && rho <= BAND[i][1]) return true;
    for (i = 0; i < MOONS.length; i++) {
      var m = MOONS[i], dx = (x - m.x) * m.lit, dy = y - m.y, d2 = dx * dx + dy * dy;
      if (d2 > m.r * m.r) continue;
      if (dx >= m.c * Math.sqrt(m.r * m.r - dy * dy)) return true;                       // its lit part
      if (d2 >= (m.r - MOON.line) * (m.r - MOON.line) && (dx <= 0 || m.c >= 1)) return true;   // the dark limb's outline (all the way round a new moon)
    }
    return false;
  }
  // The motif as four-sided pieces no bigger than `size`, each with its kind ("ring" or "moon"): what the paint's cells start from
  function pieces(size) {
    var out = [];
    function arc(cx, cy, r0, r1, a0, a1, kind) {
      var na = Math.max(2, Math.ceil((a1 - a0) * (r0 + r1) / 2 / size)), nr = Math.max(1, Math.ceil((r1 - r0) / size));
      function pt(i, j) { var a = a0 + (a1 - a0) * i / na, r = r0 + (r1 - r0) * j / nr; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
      for (var i = 0; i < na; i++) for (var j = 0; j < nr; j++) out.push({ q: [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)], kind: kind });
    }
    BAND.forEach(function (b) { arc(0, 0, b[0], b[1], 0, 2 * Math.PI, 'ring'); });
    MOONS.forEach(function (m) {
      if (m.c < 1) {
        // the lit part: rows from the foot of the disc to its top, each from the terminator to the limb
        var nt = Math.max(4, Math.ceil(Math.PI * m.r / size)), ns = Math.max(1, Math.ceil((1 - m.c) * m.r / size));
        var pt = function (i, j) { var t = -Math.PI / 2 + Math.PI * i / nt, w = m.r * Math.cos(t), x = m.c * w + (w - m.c * w) * j / ns; return [m.x + m.lit * x, m.y + m.r * Math.sin(t)]; };
        var mid2 = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
        for (var i = 0; i < nt; i++) for (var j = 0; j < ns; j++) {
          var a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j + 1), d = pt(i + 1, j);
          // at the foot and the top a row comes to a point: a triangle, given a fourth corner halfway along its far side
          out.push({ q: i === 0 ? [a, d, mid2(d, c), c] : i === nt - 1 ? [d, b, mid2(b, a), a] : [a, b, c, d], kind: 'moon' });
        }
      }
      // the dark limb's outline: the half away from the lit side, or all the way round a new moon
      var from = m.c >= 1 ? 0 : (m.lit > 0 ? Math.PI / 2 : -Math.PI / 2);
      arc(m.x, m.y, m.r - MOON.line, m.r, from, from + (m.c >= 1 ? 2 * Math.PI : Math.PI), 'moon');
    });
    return out;
  }

  M.exhibit({
    id: 'anamorphic-painting',
    title: 'Painted rings',
    fox: 'Someone has painted all over the walls in here. Does it make sense from anywhere?',
    room: ROOM,
    kind: 'full',
    ring: { at: P(SPOT.u, SPOT.v, 0), facing: 90 },
    terms: ['closure', 'linear-perspective'],
    ced: ['2.1.A.4', '2.1.B.2'],
    placard: {
      saw: 'From this spot, two thin rings hang in the air in front of you, one inside the other, with the phases of the moon between them: the full moon at the top, the new moon at the foot. Walk on and it all comes apart. There are no rings and no moons: the paint is spread over the floor, both walls and the vault in long, stretched patches, some 3 m from you and some 15 m.',
      why: 'Your eye only gets a flat picture, and a flat picture doesn’t say how far away anything is. Every patch was worked out from this one spot: a line from your eye through each point of the rings and the moons was followed until it met stone, and the paint went there. So from here, and only from here, the patches land in your view exactly where the flat design would, edge to edge.\n\nYour brain does the rest. It groups the patches into the simplest wholes that fit, two complete rings and ten round moons (closure), and it doesn’t let go easily: a small step aside opens gaps between the patches, and you still see rings.\n\nThe design also seems to float in front of the hall. The hall’s floor joints and walls draw together as they run away from you (linear perspective), so you see it as deep. The paint gives no such cue: a patch 3 m away and a patch at the far end are the same color and just as wide in your view, so together they look like one flat shape, facing you. A painting made to line up from a single spot like this is called anamorphic.',
      tryThis: 'Take A step aside and see how far the rings hold together. Look From the far end, where the moons on the floor are long ovals, then at The paint alone, which you can turn. Then leave and walk down the hall, over the paint, and look back.'
    },
    motif: { inside: inside, moons: MOONS, bands: BAND, right: RIGHT, up: U },   // for scripted checks, which read the picture back against inside()
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: LOOK, fov: FOV, hfov: FOV },
      { id: 'aside', label: 'A step aside', eye: ASIDE, look: LOOK, fov: FOV, hfov: FOV },
      { id: 'far', label: 'From the far end', eye: FAR_EYE, look: FAR_LOOK, fov: 62, hfov: 62 },
      { id: 'alone', label: 'The paint alone', eye: OUT_EYE, look: MID, fov: 50, orbit: { pitch: [-20, 80] }, alone: true },
      { id: 'both', label: 'Side by side', split: ['see', 'far'] }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit;
      var t0 = (window.performance || Date).now();
      var stats = { rays: 0, missed: 0, through: 0, cells: 0, cuts: 0, coarse: 0, faces: 0, triangles: 0, ms: 0, u: [1e9, -1e9], v: [1e9, -1e9], y: [1e9, -1e9], moonY: [-1e9, 1e9] };
      var kind = 'ring';   // what the cell being painted belongs to
      var stone = ctx.built(ROOM);
      if (!stone) throw new Error('the room isn’t built');
      stone.updateMatrixWorld(true);

      /* ---- the room's triangles, sorted into a grid over the eye's picture ---- */
      var G = Math.tan((RINGS[RINGS.length - 1][1] + 1.5) * D2R), NB = 56, ZN = 0.25;   // the grid's half-size, its squares a side, the near cut
      var bins = [], tris = [], planes = [];
      for (var b = 0; b < NB * NB; b++) bins.push([]);
      var ghosts = [k.mat.flame, k.mat.glow, k.mat.nookGlow];   // a lamp's glass and the soft glows: paint can't go on them
      function eyeSpace(p) { var d = sub(p, EYE); return [d[0] * RIGHT[0] + d[1] * RIGHT[1] + d[2] * RIGHT[2], d[0] * U[0] + d[1] * U[1] + d[2] * U[2], d[0] * F[0] + d[1] * F[1] + d[2] * F[2]]; }
      function planeOf(n, c) {
        for (var i = 0; i < planes.length; i++) {
          var q = planes[i];
          if (q.n[0] * n[0] + q.n[1] * n[1] + q.n[2] * n[2] > 0.999999 && Math.abs(q.c - c) < 5e-4) return i;
        }
        planes.push({ n: n, c: c });
        return planes.length - 1;
      }
      function addTri(a, b2, c, ghost) {
        var e1 = sub(b2, a), e2 = sub(c, a);
        var n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        var len = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
        if (len < 1e-10) return;
        n = [n[0] / len, n[1] / len, n[2] / len];
        var c0 = n[0] * a[0] + n[1] * a[1] + n[2] * a[2], side = n[0] * EYE[0] + n[1] * EYE[1] + n[2] * EYE[2] - c0;
        if (Math.abs(side) < 1e-6) return;                       // edge on to the eye
        if (side < 0) { n = [-n[0], -n[1], -n[2]]; c0 = -c0; }   // every face is kept facing the eye
        // its place in the eye's picture: cut at the near plane, then its box
        var pts = [eyeSpace(a), eyeSpace(b2), eyeSpace(c)], cut = [], i, j;
        for (i = 0; i < 3; i++) {
          var p = pts[i], q = pts[(i + 1) % 3];
          if (p[2] >= ZN) cut.push(p);
          if ((p[2] >= ZN) !== (q[2] >= ZN)) { var s = (ZN - p[2]) / (q[2] - p[2]); cut.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, ZN]); }
        }
        if (cut.length < 3) return;
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        cut.forEach(function (p2) { var x = p2[0] / p2[2], y = p2[1] / p2[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
        if (x1 < -G || x0 > G || y1 < -G || y0 > G) return;
        var t = { a: a, e1: e1, e2: e2, plane: ghost ? -2 : planeOf(n, c0) }, ti = tris.length;
        tris.push(t);
        var i0 = Math.max(0, Math.floor((x0 + G) / (2 * G) * NB)), i1 = Math.min(NB - 1, Math.floor((x1 + G) / (2 * G) * NB));
        var j0 = Math.max(0, Math.floor((y0 + G) / (2 * G) * NB)), j1 = Math.min(NB - 1, Math.floor((y1 + G) / (2 * G) * NB));
        for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) bins[j * NB + i].push(ti);
      }
      var _v = new THREE.Vector3();
      stone.traverse(function (o) {
        if (!o.isMesh || o.userData.caster || !o.geometry || !o.geometry.attributes.position) return;
        var mats = Array.isArray(o.material) ? o.material : [o.material];
        var ghost = mats.some(function (m) { return ghosts.indexOf(m) >= 0 || m.transparent; });
        var pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
        function at(i) { _v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld); return [_v.x, _v.y, _v.z]; }
        for (var i = 0; i + 2 < n; i += 3) addTri(at(i), at(i + 1), at(i + 2), ghost);
      });

      /* ---- a ray from the eye through a point of the picture: the face it lands on (−1: nothing) ---- */
      var seenAt = new Map();
      function dirOf(x, y) { return [F[0] + RIGHT[0] * x + U[0] * y, F[1] + RIGHT[1] * x + U[1] * y, F[2] + RIGHT[2] * x + U[2] * y]; }
      function face(x, y) {
        var key = Math.round(x * 4e7) + ',' + Math.round(y * 4e7), got = seenAt.get(key);
        if (got !== undefined) return got;
        stats.rays++;
        var i = Math.floor((x + G) / (2 * G) * NB), j = Math.floor((y + G) / (2 * G) * NB), best = 1e9, plane = -1, ghostT = 1e9;
        if (i >= 0 && i < NB && j >= 0 && j < NB) {
          var d = dirOf(x, y), list = bins[j * NB + i];
          for (var n = 0; n < list.length; n++) {
            var t = tris[list[n]], e1 = t.e1, e2 = t.e2;
            // Möller–Trumbore, either side
            var px = d[1] * e2[2] - d[2] * e2[1], py = d[2] * e2[0] - d[0] * e2[2], pz = d[0] * e2[1] - d[1] * e2[0];
            var det = e1[0] * px + e1[1] * py + e1[2] * pz;
            if (det > -1e-12 && det < 1e-12) continue;
            var inv = 1 / det, tx = EYE[0] - t.a[0], ty = EYE[1] - t.a[1], tz = EYE[2] - t.a[2];
            var uu = (tx * px + ty * py + tz * pz) * inv;
            if (uu < -1e-9 || uu > 1 + 1e-9) continue;
            var qx = ty * e1[2] - tz * e1[1], qy = tz * e1[0] - tx * e1[2], qz = tx * e1[1] - ty * e1[0];
            var vv = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
            if (vv < -1e-9 || uu + vv > 1 + 1e-9) continue;
            var tt = (e2[0] * qx + e2[1] * qy + e2[2] * qz) * inv;
            if (tt < 1e-4) continue;
            if (t.plane === -2) { if (tt < ghostT) ghostT = tt; }
            else if (tt < best) { best = tt; plane = t.plane; }
          }
        }
        if (plane < 0) stats.missed++;
        else if (ghostT < best) stats.through++;
        seenAt.set(key, plane);
        return plane;
      }

      // where that ray lands: [x, y, z], or null
      function land(x, y) {
        var pi = face(x, y);
        if (pi < 0) return null;
        var d = dirOf(x, y), pl = planes[pi], t = (pl.c - (pl.n[0] * EYE[0] + pl.n[1] * EYE[1] + pl.n[2] * EYE[2])) / (pl.n[0] * d[0] + pl.n[1] * d[1] + pl.n[2] * d[2]);
        return [EYE[0] + d[0] * t, EYE[1] + d[1] * t, EYE[2] + d[2] * t];
      }

      /* ---- patches ---- */
      var out = [];
      var fwd = new THREE.Vector3().fromArray(AHEAD), rgt = new THREE.Vector3().fromArray(RIGHT), upv = new THREE.Vector3().fromArray(UP);
      function emit(poly, pi) {
        if (pi < 0 || poly.length < 3) return;
        var pl = planes[pi], n = pl.n, pts = [], i, cx = 0, cy = 0;
        for (i = 0; i < poly.length; i++) { cx += poly[i][0] / poly.length; cy += poly[i][1] / poly.length; }
        for (i = 0; i < poly.length; i++) {
          // each patch reaches a hair past its outline (OVER), so no pinhole shows where three patches meet
          var ox = poly[i][0] - cx, oy = poly[i][1] - cy, ol = Math.sqrt(ox * ox + oy * oy) || 1;
          var d = dirOf(poly[i][0] + ox / ol * OVER, poly[i][1] + oy / ol * OVER), nd = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
          if (nd > -1e-9) return;   // the face is edge on here: nothing to paint
          var t = (pl.c - (n[0] * EYE[0] + n[1] * EYE[1] + n[2] * EYE[2])) / nd;
          t -= LIFT / -nd;          // lifted off the face, along the ray
          pts.push([EYE[0] + d[0] * t, EYE[1] + d[1] * t, EYE[2] + d[2] * t]);
        }
        for (i = 1; i + 1 < pts.length; i++) { out.push(pts[0][0], pts[0][1], pts[0][2], pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]); }
        stats.faces++;
        pts.forEach(function (p) {
          var d2 = _v.set(p[0] - EYE[0], p[1] - EYE[1], p[2] - EYE[2]), uu = SPOT.u + d2.dot(fwd), vv = SPOT.v + d2.dot(rgt), yy = SPOT.y + d2.dot(upv);
          stats.u[0] = Math.min(stats.u[0], uu); stats.u[1] = Math.max(stats.u[1], uu);
          stats.v[0] = Math.min(stats.v[0], vv); stats.v[1] = Math.max(stats.v[1], vv);
          stats.y[0] = Math.min(stats.y[0], yy); stats.y[1] = Math.max(stats.y[1], yy);
          if (kind === 'moon') { if (yy < 2) stats.moonY[0] = Math.max(stats.moonY[0], yy); else stats.moonY[1] = Math.min(stats.moonY[1], yy); }   // the highest moon paint on the floor, the lowest on the vault
        });
      }
      function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      // where the face changes along a side from a (face fa) to b (face fb); null if a third face turns up
      function change(a, b, fa, fb) {
        for (var i = 0; i < 22; i++) {
          var m = mid(a, b), fm = face(m[0], m[1]);
          if (fm === fa) a = m; else if (fm === fb) b = m; else return null;
        }
        return mid(a, b);
      }
      function cell(q, depth) {
        var c = q.map(function (p) { return face(p[0], p[1]); });
        var mids = q.map(function (p, i) { return mid(p, q[(i + 1) % 4]); });
        var m = mids.map(function (p) { return face(p[0], p[1]); });
        var ctr = mid(mids[0], mids[2]), fc = face(ctr[0], ctr[1]);
        var all = c.concat(m, [fc]), same = all.every(function (f) { return f === all[0]; });
        // a whole cell is looked at more closely before it's taken for flat or cut in two: a moulding's edge can be a
        // strip narrower than the gaps between nine rays (PROBE × PROBE of them, a sixth of a degree apart)
        if (!depth) {
          for (var a = 0; same && a <= PROBE; a++) for (var b = 0; same && b <= PROBE; b++) {
            var s = a / PROBE, t = b / PROBE;
            same = face((q[0][0] * (1 - s) + q[1][0] * s) * (1 - t) + (q[3][0] * (1 - s) + q[2][0] * s) * t, (q[0][1] * (1 - s) + q[1][1] * s) * (1 - t) + (q[3][1] * (1 - s) + q[2][1] * s) * t) === fc;
          }
        }
        if (same) { emit(q, fc); stats.cells++; if (!depth) stats.coarse++; return; }
        var parts = depth ? cutInTwo(q, c, m, ctr, fc) : null;
        if (parts) { emit(parts[0], parts[2]); emit(parts[1], parts[3]); stats.cells++; stats.cuts++; return; }
        if (depth >= DEPTH) {   // as small as cells get: all of it goes to the face in its middle (a few mm out at most)
          emit(q, fc); stats.cells++; return;
        }
        cell([q[0], mids[0], ctr, mids[3]], depth + 1); cell([mids[0], q[1], mids[1], ctr], depth + 1);
        cell([ctr, mids[1], q[2], mids[2]], depth + 1); cell([mids[3], ctr, mids[2], q[3]], depth + 1);
      }
      // a cell on exactly two faces with one straight edge between them: [part on A, part on B, A, B], or null
      function cutInTwo(q, c, m, ctr, fc) {
        var i, turns = [];
        for (i = 0; i < 4; i++) {
          var a = c[i], b = c[(i + 1) % 4];
          if (a !== b) turns.push(i);
          else if (m[i] !== a) return null;          // a side that leaves its face and comes back
        }
        if (turns.length !== 2) return null;
        var A = c[(turns[0] + 1) % 4], B = c[turns[0]];
        for (i = 0; i < 4; i++) if (c[i] !== A && c[i] !== B) return null;
        if (fc !== A && fc !== B) return null;
        var x0 = change(q[turns[0]], q[(turns[0] + 1) % 4], B, A), x1 = change(q[turns[1]], q[(turns[1] + 1) % 4], A, B);
        if (!x0 || !x1) return null;
        var pa = [x0], pb = [x1];
        for (i = turns[0] + 1; i <= turns[1]; i++) pa.push(q[i]);
        pa.push(x1);
        for (i = turns[1] + 1; i <= turns[0] + 4; i++) pb.push(q[i % 4]);
        pb.push(x0);
        // is the edge really straight? just either side of it, a quarter, half and three quarters along
        var nx = -(x1[1] - x0[1]), ny = x1[0] - x0[0], nl = Math.sqrt(nx * nx + ny * ny);
        if (nl < 1e-12) return null;
        var eps = Math.tan(CELL * D2R) / Math.pow(2, DEPTH + 1);
        nx *= eps / nl; ny *= eps / nl;
        // which side is A's: the corner after the first turn
        var ca = q[(turns[0] + 1) % 4], sgn = ((ca[0] - x0[0]) * nx + (ca[1] - x0[1]) * ny) > 0 ? 1 : -1;
        for (i = 1; i <= 3; i++) {
          var px = x0[0] + (x1[0] - x0[0]) * i / 4, py = x0[1] + (x1[1] - x0[1]) * i / 4;
          if (face(px + nx * sgn, py + ny * sgn) !== A || face(px - nx * sgn, py - ny * sgn) !== B) return null;
        }
        return [pa, pb, A, B];
      }
      pieces(T(CELL)).forEach(function (p) { kind = p.kind; cell(p.q, 0); });
      stats.triangles = out.length / 9;
      stats.planes = planes.length; stats.stone = tris.length;

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3));
      geo.computeBoundingSphere();
      var PAINT = ctx.pal.paint.clone();
      var paint = new THREE.MeshBasicMaterial({ color: PAINT.clone(), side: THREE.DoubleSide, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      paint.name = 'painted-rings';
      var mesh = new THREE.Mesh(geo, paint);
      mesh.name = 'painted-rings';
      k.object(mesh);
      // at night the paint is toned as lit stone in shade is, or it would glow in the dim nave
      ctx.time(function (night, tint) { paint.color.copy(PAINT).multiply(tint); });

      // The paint alone: a small light at the spot and lines of sight from it to the middle of each ring, all the way
      // round, so the patches read as what they are (where the lines land). Shown only in that view
      var lines = [];
      RINGS.forEach(function (r) {
        var rho = Math.tan((r[0] + r[1]) / 2 * D2R);
        for (var i = 0; i < SIGHTS; i++) {
          var a = (i + 0.5) / SIGHTS * 2 * Math.PI, p = land(Math.cos(a) * rho, Math.sin(a) * rho);
          if (!p) continue;
          var len = Math.sqrt(Math.pow(p[0] - EYE[0], 2) + Math.pow(p[1] - EYE[1], 2) + Math.pow(p[2] - EYE[2], 2)), f = 1 - 0.06 / len;   // stops 6 cm short: clear of the paint
          lines.push(EYE[0], EYE[1], EYE[2], EYE[0] + (p[0] - EYE[0]) * f, EYE[1] + (p[1] - EYE[1]) * f, EYE[2] + (p[2] - EYE[2]) * f);
        }
      });
      var lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines), 3));
      var sights = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: ctx.pal.moonGlow, transparent: true, opacity: 0.4, fog: false, toneMapped: false, depthWrite: false }));
      var sg = new THREE.SphereGeometry(0.12, 16, 12); sg.translate(EYE[0], EYE[1], EYE[2]);
      var spot = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: ctx.pal.moon, fog: false, toneMapped: false }));
      sights.name = 'painted-rings-sights'; spot.name = 'painted-rings-spot';
      sights.visible = spot.visible = false;
      k.object(sights); k.object(spot);
      function guides(on) { sights.visible = spot.visible = on; }

      stats.ms = Math.round(((window.performance || Date).now() - t0) * 10) / 10;
      return {
        view: function (id) { guides(id === 'alone'); },
        leave: function () { guides(false); },
        debug: function () { return { stats: stats, guides: sights.visible && spot.visible, eye: EYE.slice(), look: LOOK.slice(), rings: RINGS.map(function (r) { return r.slice(); }), moons: MOONS.length, tilt: TILT, fov: FOV, color: '#' + paint.color.getHexString() }; }
      };
    }
  });
})();
