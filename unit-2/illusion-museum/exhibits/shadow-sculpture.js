/* Exhibit: the shadow sculpture (Light and Color's annex, the left nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A tangle of balls on thin rods stands between a fixed lamp and a screen. Its shadow is a scatter of
   blobs until the sculpture is turned just the right way; then the blobs close up into the shadow of a
   sitting fox. Turning it is the puzzle (one moon shard); the placard keeps its explanation until then.
   - See it: straight at the screen from far off (a narrow lens, so the screen is seen flat): the lamp at
     the left, the sculpture in front of the screen's left edge, its shadow in the middle of the screen.
     From the lamp: the camera where the lamp's light comes from, where the sculpture covers its own
     shadow exactly (a shadow is what the lamp can't see). Walk around opens from the side, where there
     is no fox anywhere in the sculpture.
   - Turning: a drag anywhere (0.45° a pixel) or the arrow keys (5° a press): left and right turn it
     about its upright axis (all the way round), up and down tip it toward you or away (to ±TILT). Within
     TOL of the one pose that works it settles into it (a short ease: its key moment; at once under
     reduced motion) and is solved. It starts 140° round and tipped 30°, both multiples of the keys' 5°,
     so the keys can reach the pose exactly. Leaving keeps it where you left it.
   - Once solved (and on later visits), a button mixes it up and lines it up again, and a line says
     which (nothing offers the answer before). It can still be turned by hand, and settles again
     when it comes to the pose from outside TOL (armed: inside TOL it stays where it's put, or a
     slow drag could never leave the pose).
   - How it works (design()): the fox (FOX: a list of points) is laid on the screen where its shadow must fall, then seen
     from the lamp: its outline in a plane square to the lamp's aim, at the sculpture's distance. That outline is covered
     with circles (pack(): the biggest circle that fits at the point farthest from every edge, again and again where nothing
     is covered yet, down to PACK.min), and each circle becomes a ball somewhere along the line from the lamp through it
     (DEPTH: 0.83 to 1.17 of the way to the sculpture's middle, chosen by a seeded random number, the same in the hall's
     model and the space; its size grows with its distance, so its shadow doesn't; much more depth than that and the
     sculpture is plainly longest along the lamp's aim). A shadow keeps a ball's direction from the lamp and loses its
     distance: that is the whole trick, and why the balls look scattered from anywhere else.
     The rods join balls whose circles overlap (a tree from the ball over the pivot; the shortest rods
     first), so every rod's shadow lies inside two balls' shadows and adds nothing to the fox. The
     pivot's own shadow is the fox's middle; the post under it throws a line down from the fox's belly,
     like a shadow puppet's stick.
   - The shadow is drawn, not shadow-mapped: the sculpture's own triangles once more, flattened onto the screen from the
     lamp's point by a projection matrix (shadowMatrix()) in one flat colour, the screen's colour under the room's dim light
     alone (what the lamp doesn't reach). So it is sharp, the same at High and Low (Low has no shadow maps), costs one draw
     call, and from the lamp's point it is exactly behind the sculpture. Its material is a small shader: the flattened
     points keep their fourth coordinate, so the place on the screen is worked out per pixel (vOn.xy / vOn.z; dividing per
     vertex would bend it across a triangle), and pixels beyond the screen's edge are dropped (the post's shadow runs off
     the bottom; the plinth's falls below it).
   - The lamp's light has no fall-off with distance (decay 0): the sculpture is 2.4 times nearer the
     lamp than the screen and would otherwise be nearly six times as bright.
   - The lamp's shade sits wholly behind the point its light comes from, so the camera can stand at
     that point (From the lamp) without anything to hide.
   - The hall's small model is one mesh (design()'s balls and rods at a lower detail, coloured by
     vertex) turning slowly on a post that is part of the pedestal's dark stone; no lamp or shadow.
   Colours: --art-sculpt-* (style.css); the rods, post, stands and the gallery's dim light are the
   hollow mask's. debug() gives scripted checks the state. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180, ID = 'shadow-sculpture';

  /* ---------- The shadow to find: a sitting fox, facing left (x right, y up, its feet on y = 0) ---------- */
  var FOX = [[0.7, 0], [1.22, 0], [1.25, 0.225], [1.295, 0.42], [1.365, 0.66], [1.455, 0.815], [1.565, 0.885], [1.665, 0.845], [1.755, 0.695], [1.795, 0.505], [1.785, 0.275], [1.76, 0.12], [1.7, 0], [2.86, 0],
    [2.965, 0.075], [3.1, 0.09], [3.3, 0.07], [3.51, 0.12], [3.73, 0.24], [3.91, 0.42], [4.05, 0.66], [4.15, 0.935], [4.21, 1.245], [4.22, 1.56], [4.18, 1.88], [4.105, 2.175], [3.995, 2.445], [3.875, 2.695], [3.68, 3.04],
    [3.59, 2.65], [3.57, 2.385], [3.59, 2.115], [3.59, 1.855], [3.57, 1.605], [3.52, 1.395], [3.44, 1.225], [3.34, 1.105], [3.22, 1.035], [3.13, 1.025], [3.04, 1.1],
    [3.04, 1.4], [3.01, 1.61], [2.95, 1.83], [2.86, 2.04], [2.74, 2.24], [2.62, 2.41], [2.5, 2.55], [2.405, 2.69], [2.335, 2.83], [2.3, 2.965], [2.3, 3.095], [2.32, 3.22], [2.36, 3.34], [2.395, 3.57],
    [2.44, 4.08], [2.185, 3.765], [2.07, 3.635], [1.98, 3.56], [1.76, 4.12], [1.64, 3.7], [1.555, 3.5], [1.465, 3.38], [1.345, 3.26], [1.195, 3.14], [0.985, 3.02], [0.58, 2.84], [0.54, 2.7],
    [0.825, 2.625], [0.99, 2.575], [1.13, 2.525], [1.24, 2.45], [1.36, 2.3], [1.46, 2.42], [1.415, 2.18], [1.35, 2.01], [1.25, 1.83], [1.17, 1.63], [1.11, 1.41], [1.07, 1.15], [1.05, 0.85], [1.03, 0.585], [1.01, 0.355],
    [0.965, 0.22], [0.895, 0.18], [0.82, 0.15], [0.7, 0.12]];
  var FOX_MID = [2.4, 1.95], FOX_H = 4.12;   // the point of it that is the pivot's shadow (inside its body), and its height

  /* ---------- The space: the screen is the plane z = 0 facing +z, the fox's middle at the origin ---------- */
  var SHADOW_H = 3.0;                                   // the fox's height on the screen
  var LAMP = { az: 38, el: 8, far: 9, mag: 2.4 };       // the lamp: this far round to the left of the screen's normal and above it (degrees), this far from the fox's middle; the screen is mag times as far from it as the sculpture's pivot
  var DEPTH = [0.83, 1.17];                              // a ball's distance from the lamp, as a share of the pivot's
  var PACK = { step: 0.03, max: 0.46, min: 0.055, cover: 0.98, most: 90 };   // in fox units: the grid, the biggest and smallest circle, when to stop
  var ROD = 0.009, JOINT = 0.05;                        // the rods' radius and the pivot's ball
  var SCREEN = { x: 0.55, y: -0.13, hw: 3.2, hh: 2.55, frame: 0.16, depth: 0.12 };   // its middle, half its width and height (the shadow's whole reach at any pose, which the slanting light stretches to the right, and a margin)
  var START = { yaw: 140, pitch: -30 }, TILT = 60, TOL = 6, STEP = 5;   // degrees
  var TURN = 0.45;                                      // degrees a pixel of drag
  var SETTLE = 0.45, MIX = 0.7;                         // seconds: settling into the pose, and the button's moves
  var LIGHT = { sky: 0.55, lamp: 2.6, angle: 34, soft: 0.3 };
  var POST = { to: -1.55, r: 0.03 };                    // the post under the pivot, down to the plinth's top (from the pivot)
  var EPS = 0.006;                                      // the shadow is drawn this far in front of the screen

  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }

  // where things stand: the lamp's point (lamp), its aim (aim, a unit vector toward the fox's middle), the sculpture's
  // pivot and how far it is from the lamp (d0), and the lamp's own right and up (e1, e2: square to its aim)
  var PLACE = (function () {
    var az = LAMP.az * D2R, el = LAMP.el * D2R, to = [-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    var lamp = mul(to, LAMP.far), aim = mul(to, -1), d0 = LAMP.far / LAMP.mag, e1 = cross(aim, [0, 1, 0]);
    e1 = mul(e1, 1 / len(e1));
    return { lamp: lamp, aim: aim, d0: d0, pivot: add(lamp, mul(aim, d0)), e1: e1, e2: cross(e1, aim) };
  })();

  /* Circles that cover a polygon (poly: [[x, y], …]; sizes in units of u): the cells of a grid inside it, each with its
     distance to the nearest edge; then, again and again, the uncovered cell farthest from every edge gets the biggest
     circle that fits there. → [[x, y, r], …], the biggest first. */
  function pack(poly, u) {
    var n = poly.length, step = PACK.step * u, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, i, k;
    poly.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    function inside(x, y) {
      var c = false;
      for (var a = 0, b = n - 1; a < n; b = a++) if ((poly[a][1] > y) !== (poly[b][1] > y) && x < (poly[b][0] - poly[a][0]) * (y - poly[a][1]) / (poly[b][1] - poly[a][1]) + poly[a][0]) c = !c;
      return c;
    }
    function edge(x, y) {
      var best = Infinity;
      for (var a = 0; a < n; a++) {
        var p = poly[a], q = poly[(a + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)));
        var ex = x - p[0] - t * dx, ey = y - p[1] - t * dy, d = ex * ex + ey * ey;
        if (d < best) best = d;
      }
      return Math.sqrt(best);
    }
    var cx = [], cy = [], cd = [], open = [];
    for (var y = y0 + step / 2; y < y1; y += step) for (var x = x0 + step / 2; x < x1; x += step) if (inside(x, y)) { cx.push(x); cy.push(y); cd.push(edge(x, y)); open.push(true); }
    var total = cx.length, left = total, out = [];
    while (left > total * (1 - PACK.cover) && out.length < PACK.most) {
      var best = -1;
      for (i = 0; i < total; i++) if (open[i] && (best < 0 || cd[i] > cd[best])) best = i;
      if (best < 0 || cd[best] < PACK.min * u) break;
      var r = Math.min(cd[best], PACK.max * u), bx = cx[best], by = cy[best];
      out.push([bx, by, r]);
      for (k = 0; k < total; k++) if (open[k] && (cx[k] - bx) * (cx[k] - bx) + (cy[k] - by) * (cy[k] - by) <= r * r) { open[k] = false; left--; }
    }
    return out;
  }

  /* The sculpture, worked out once (the header says how). → { balls: [{ p: [x, y, z] from the pivot, r, tone: 0 to 1 }],
     rods: [[a, b], …] (points from the pivot), wall: the fox's outline on the screen ([[x, y], …]), reach: the farthest
     any part of it gets from the pivot } */
  var made = null;
  function design() {
    if (made) return made;
    var P = PLACE, s = SHADOW_H / FOX_H;
    var wall = FOX.map(function (p) { return [(p[0] - FOX_MID[0]) * s, (p[1] - FOX_MID[1]) * s]; });
    // the outline as the lamp sees it: in the plane square to its aim through the pivot, in the lamp's own right and up
    var seen = wall.map(function (p) { var v = sub([p[0], p[1], 0], P.lamp), t = P.d0 / dot(v, P.aim); return [dot(v, P.e1) * t, dot(v, P.e2) * t]; });
    var discs = pack(seen, s / LAMP.mag), rnd = M.rng(M.seedFor(ID));
    var reach = 0;
    var balls = discs.map(function (d) {
      var k = DEPTH[0] + (DEPTH[1] - DEPTH[0]) * rnd(), v = add(mul(P.aim, P.d0), add(mul(P.e1, d[0]), mul(P.e2, d[1])));
      var b = { p: sub(add(P.lamp, mul(v, k)), P.pivot), r: d[2] * k * P.d0 / len(v), tone: rnd(), at: d };   // (a ball off the lamp's aim is farther away for the same k, and looks smaller: × d0 / |v|)
      reach = Math.max(reach, len(b.p) + b.r);
      return b;
    });
    // the rods: a tree from the ball over the pivot (its circle holds the middle, or is nearest it). Each joins a ball to
    // one already joined whose circle overlaps its own by enough to hide the rod's shadow, the shortest rod first; a
    // ball that overlaps none well enough (a tip's) joins the one whose circle is nearest
    var root = 0, gap = Infinity;
    discs.forEach(function (d, i) { var g = Math.sqrt(d[0] * d[0] + d[1] * d[1]) - d[2]; if (g < gap) { gap = g; root = i; } });
    function hides(i, j) {   // half the width of the two circles' overlap, where the line between their centres crosses it
      var a = discs[i], b = discs[j], d = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
      if (d >= a[2] + b[2]) return 0;
      if (d <= Math.abs(a[2] - b[2])) return Math.min(a[2], b[2]);
      var m = (d * d + a[2] * a[2] - b[2] * b[2]) / (2 * d);
      return Math.sqrt(Math.max(0, a[2] * a[2] - m * m));
    }
    var joined = [root], free = balls.map(function (b, i) { return i; }).filter(function (i) { return i !== root; }), rods = [[[0, 0, 0], balls[root].p]];
    while (free.length) {
      var pick = null, strict = true;
      for (var pass = 0; pass < 2 && !pick; pass++) {
        strict = pass === 0;
        free.forEach(function (i) {
          joined.forEach(function (j) {
            var a = discs[i], b = discs[j];
            var cost = strict ? (hides(i, j) >= 3 * ROD ? len(sub(balls[i].p, balls[j].p)) : Infinity) : Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])) - a[2] - b[2];
            if (cost < Infinity && (!pick || cost < pick.cost)) pick = { i: i, j: j, cost: cost };
          });
        });
      }
      rods.push([balls[pick.j].p, balls[pick.i].p]);
      joined.push(pick.i); free.splice(free.indexOf(pick.i), 1);
    }
    made = { balls: balls, rods: rods, wall: wall, reach: reach };
    return made;
  }

  /* The sculpture as one BufferGeometry (position, normal, color; not indexed), about its pivot: the balls (seg: [round,
     up] segments), the rods and the pivot's ball. tones: { a, b, rod } as THREE.Color (a ball is somewhere from a to b). */
  function geometry(THREE, seg, tones) {
    var d = design(), pos = [], nor = [], col = [], c = new THREE.Color(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    function take(g, colour) {
      var gp = g.attributes.position.array, gn = g.attributes.normal.array;
      for (var i = 0; i < gp.length; i += 3) { pos.push(gp[i], gp[i + 1], gp[i + 2]); nor.push(gn[i], gn[i + 1], gn[i + 2]); col.push(colour.r, colour.g, colour.b); }
      g.dispose();
    }
    function ball(p, r, colour) { var g = new THREE.SphereGeometry(r, seg[0], seg[1]).toNonIndexed(); g.translate(p[0], p[1], p[2]); take(g, colour); }
    d.balls.forEach(function (b) { ball(b.p, b.r, c.copy(tones.a).lerp(tones.b, b.tone)); });
    d.rods.forEach(function (r) {
      v.set(r[1][0] - r[0][0], r[1][1] - r[0][1], r[1][2] - r[0][2]);
      var l = v.length(), g = new THREE.CylinderGeometry(ROD, ROD, l, 6, 1, true).toNonIndexed();
      g.applyQuaternion(q.setFromUnitVectors(up, v.multiplyScalar(1 / l)));
      g.translate((r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2, (r[0][2] + r[1][2]) / 2);
      take(g, tones.rod);
    });
    ball([0, 0, 0], JOINT, tones.rod);
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return out;
  }
  function tonesOf(pal) { return { a: pal.sculptLump, b: pal.sculptLumpDeep, rod: pal.maskStand }; }
  // the pose: turned yaw about its upright axis, then tipped pitch about the axis across the screen (degrees)
  function pose(THREE, q, yaw, pitch) { return q.setFromEuler(new THREE.Euler(pitch * D2R, yaw * D2R, 0, 'XYZ')); }

  var SEE_X = -1.0;   // See it's camera stands this far left of the fox's middle: the lamp, the sculpture and the screen all in a wide picture, the sculpture and the screen in a narrow one
  M.exhibit({
    id: ID,
    title: 'Shadow sculpture',
    fox: 'That tangle of balls and rods casts a shadow. Have you tried turning it?',
    room: 'light-and-color-annex',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    puzzle: true,
    terms: ['top-down-processing', 'closure', 'figure-and-ground'],
    ced: ['2.1.A.1', '2.1.A.4'],
    hint: {
      keys: 'Sculpture: in See it or From the lamp, drag it, or use the arrow keys, to turn it.',
      touch: 'Sculpture: in See it or From the lamp, drag to turn it.'
    },
    placard: {
      goal: 'Turn the sculpture until its shadow becomes something you recognize.\n\nDrag it, or use the arrow keys: left and right turn it, up and down tip it.',
      goalOnly: true,
      saw: 'A tangle of balls on rods, with a shadow that was only scattered blobs. Turned just the right way, the blobs closed up into the shadow of a fox, sitting with its tail curled up behind it.',
      why: 'A shadow is flat. It keeps the direction of each ball from the lamp and throws away how far along that line the ball is. The balls are spread out at different distances, so from anywhere but the lamp they look like a jumble. Only along the lamp’s line of sight do they fall into place.\n\nEven then the shadow isn’t a clean outline. It’s a crowd of round blobs with bumps and gaps. Your brain fills in the gaps and sees one whole shape (closure), a dark figure standing out from the lit screen behind it (figure and ground).\n\nAnd it isn’t just any shape. As soon as there are ears, a snout and a tail, what you already know about foxes takes over and you see a fox (top-down processing). Once you’ve seen it, it’s hard to go back to seeing only blobs.',
      tryThis: 'Look From the lamp: the sculpture exactly covers its own shadow, because a shadow is whatever the lamp can’t see past. Then Walk around: there’s no fox anywhere in the sculpture.\n\nTurn the sculpture a little way off and back again. How far can you turn it before the fox falls apart? And when it has, can you still see a fox?'
    },
    views: [
      { id: 'see', label: 'See it', eye: [SEE_X, SCREEN.y, 24], look: [SEE_X, SCREEN.y, 0], fov: 18.5, hfov: 24.5 },   // fov: the whole screen above the view bar when the bar is three rows high
      { id: 'lamp', label: 'From the lamp', eye: PLACE.lamp, look: [0, 0, 0], fov: 54, hfov: 38 },
      { id: 'around', label: 'Walk around', eye: [PLACE.pivot[0] + 10.5, PLACE.pivot[1] + 2.2, PLACE.pivot[2] + 1.5], look: [PLACE.pivot[0] + 0.6, PLACE.pivot[1] - 0.3, PLACE.pivot[2] - 1.2], fov: 36, orbit: { pitch: [5, 70] } }
    ],

    // the small model: the sculpture about 50 cm across on its post, mixed up and turning slowly; one mesh
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, S = 0.27, H = 0.5;
      var mesh = new THREE.Mesh(geometry(THREE, [8, 6], tonesOf(ctx.pal)), new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'shadow-sculpture-model';
      mesh.scale.setScalar(S); mesh.position.y = H;
      pose(THREE, mesh.quaternion, START.yaw, START.pitch);
      k.place(mesh);
      var post = new THREE.CylinderGeometry(0.011, 0.011, H, 6); post.translate(0, H / 2, 0);
      k.add(post, k.mat.stoneDark, { shadow: false });
      ctx.animate(function (t) { pose(THREE, mesh.quaternion, START.yaw + t * 14, START.pitch); });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, P = PLACE, d = design();
      var V = function (a) { return new THREE.Vector3(a[0], a[1], a[2]); };
      var dark = new THREE.MeshStandardMaterial({ color: pal.maskStand, roughness: 0.7 });

      // the room's dim light and the lamp's (no fall-off: the header says why)
      var hemi = new THREE.HemisphereLight(pal.maskKey, pal.maskGround, LIGHT.sky);
      var spot = new THREE.SpotLight(pal.sculptLight, LIGHT.lamp, 0, LIGHT.angle * D2R, LIGHT.soft, 0);
      spot.position.copy(V(P.lamp)); spot.target.position.set(SCREEN.x, SCREEN.y, 0);
      sc.add(hemi, spot, spot.target);

      // the screen (its face is the plane z = 0), its frame and its two legs
      var screen = new THREE.Mesh(new THREE.BoxGeometry(2 * SCREEN.hw, 2 * SCREEN.hh, SCREEN.depth), new THREE.MeshLambertMaterial({ color: pal.sculptScreen }));
      screen.position.set(SCREEN.x, SCREEN.y, -SCREEN.depth / 2);
      var frameMat = new THREE.MeshLambertMaterial({ color: pal.sculptFrame }), f = SCREEN.frame, bars = [];
      [[0, SCREEN.hh + f / 2, 2 * SCREEN.hw + 2 * f, f], [0, -SCREEN.hh - f / 2, 2 * SCREEN.hw + 2 * f, f], [-SCREEN.hw - f / 2, 0, f, 2 * SCREEN.hh], [SCREEN.hw + f / 2, 0, f, 2 * SCREEN.hh],
        [-SCREEN.hw * 0.72, -SCREEN.hh - f - 1.6, f, 3.2], [SCREEN.hw * 0.72, -SCREEN.hh - f - 1.6, f, 3.2]].forEach(function (b) {
        var g = new THREE.BoxGeometry(b[2], b[3], SCREEN.depth + 0.1); g.translate(SCREEN.x + b[0], SCREEN.y + b[1], -SCREEN.depth / 2);
        bars.push(g);
      });
      var frame = new THREE.Mesh(THREE.mergeGeometries(bars, false), frameMat);
      sc.add(screen, frame);

      // the sculpture on its post and plinth
      var turner = new THREE.Group();
      turner.position.copy(V(P.pivot));
      var geo = geometry(THREE, [22, 16], tonesOf(pal));
      var body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
      turner.add(body);
      var postGeo = new THREE.CylinderGeometry(POST.r, POST.r, -POST.to - JOINT * 0.5, 12); postGeo.translate(0, (POST.to - JOINT * 0.5) / 2, 0);
      var post = new THREE.Mesh(postGeo, dark);
      post.position.copy(turner.position);
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 3.6, 48), dark);
      plinth.position.set(P.pivot[0], P.pivot[1] + POST.to - 1.8, P.pivot[2]);
      sc.add(turner, post, plinth);

      // the lamp: a shade wholly behind the point its light comes from, its bulb, an arm and a stand
      var lampHead = new THREE.Group();
      lampHead.position.copy(V(P.lamp)); lampHead.lookAt(0, 0, 0);   // its +z toward the fox's middle, so −z is behind the light
      var brass = new THREE.MeshStandardMaterial({ color: pal.sculptFrame, emissive: pal.sculptFrame, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide });   // it glows a little, or the lamp is a black shape against the dark gallery
      var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 0.42, 28, 1, true), brass);
      shade.rotation.x = -Math.PI / 2; shade.position.z = -0.24;          // its wide mouth toward the screen, 3 cm behind the light's point
      var cap = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), shade.material); cap.position.z = -0.45;
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: pal.sculptLight, toneMapped: false })); bulb.position.z = -0.16;
      lampHead.add(shade, cap, bulb);
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6, 10), brass);
      stand.position.set(P.lamp[0] - P.aim[0] * 0.5, P.lamp[1] - 3.2, P.lamp[2] - P.aim[2] * 0.5);
      sc.add(lampHead, stand);

      /* the shadow: the sculpture's and the post's triangles flattened onto the screen from the lamp's point (header) */
      var shade0 = pal.sculptScreen.clone().multiply(pal.maskKey.clone().add(pal.maskGround).multiplyScalar(0.5 * LIGHT.sky / Math.PI));   // the screen under the dim light alone (a wall's share of a hemisphere light, Lambert)
      var shadowMat = new THREE.ShaderMaterial({
        uniforms: { col: { value: shade0 }, box: { value: new THREE.Vector4(SCREEN.x - SCREEN.hw, SCREEN.y - SCREEN.hh, SCREEN.x + SCREEN.hw, SCREEN.y + SCREEN.hh) } },
        vertexShader: 'varying vec3 vOn; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vOn = w.xyw; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform vec3 col; uniform vec4 box; varying vec3 vOn;\nvoid main(){ vec2 p = vOn.xy / vOn.z; if (p.x < box.x || p.y < box.y || p.x > box.z || p.y > box.w) discard; gl_FragColor = vec4(col, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
        side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2
      });
      var flat = shadowMatrix(THREE, P.lamp);
      function flattened(g) {
        var m = new THREE.Mesh(g, shadowMat);
        m.matrixAutoUpdate = false; m.frustumCulled = false;
        sc.add(m);
        return m;
      }
      var bodyShadow = flattened(geo), postShadow = flattened(postGeo);
      post.updateMatrixWorld(true);
      postShadow.matrix.multiplyMatrices(flat, post.matrixWorld); postShadow.matrixWorldNeedsUpdate = true;

      /* state: where it's turned, the move it's making by itself (settling into the pose, or the button's), the controls */
      var solvedHere = sctx.isSolved();
      var yaw = solvedHere ? 0 : START.yaw, pitch = solvedHere ? 0 : START.pitch, move = null, ui = {};
      var armed = !solvedHere;   // it settles into the pose only on coming to it from outside TOL, or a drag could never leave it
      var qNow = new THREE.Quaternion(), qA = new THREE.Quaternion();
      function off() { return 2 * Math.acos(Math.min(1, Math.abs(pose(THREE, qA, yaw, pitch).w))) / D2R; }   // degrees from the pose that works
      function place() {
        if (move) qNow.slerpQuaternions(move.from, move.to, move.k * move.k * (3 - 2 * move.k));
        else pose(THREE, qNow, yaw, pitch);
        turner.quaternion.copy(qNow);
        turner.updateMatrixWorld(true);
        bodyShadow.matrix.multiplyMatrices(flat, body.matrixWorld); bodyShadow.matrixWorldNeedsUpdate = true;
      }
      function wrap(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
      // glide to a pose (at once under reduced motion); then: what to do on arriving
      function glideTo(y, p, secs, then) {
        var from = qNow.clone(), to = pose(THREE, new THREE.Quaternion(), y, p);
        yaw = y; pitch = p;
        if (sctx.reduced()) { move = null; place(); if (then) then(); }
        else move = { from: from, to: to, k: 0, secs: secs, then: then };
        refresh();
      }
      function lined() { return !move && off() < 0.01; }
      function check() {
        if (off() >= TOL) armed = true;
        if (move || !armed || off() >= TOL) return;
        armed = false;
        glideTo(0, 0, SETTLE, function () { if (!sctx.isSolved()) { sctx.solve(); showControls(); } refresh(); });
      }
      function turn(dy, dp) {
        if (move) return;
        yaw = wrap(yaw + dy); pitch = Math.max(-TILT, Math.min(TILT, pitch + dp));
        place(); refresh(); check();
      }
      function refresh() {
        if (!ui.btn) return;
        var on = lined() || (move && yaw === 0 && pitch === 0);
        ui.btn.textContent = on ? 'Mix it up' : 'Line it up';
        var text = lined() ? 'Lined up: the shadow is a fox.' : 'Mixed up.';
        if (ui.read.textContent !== text) ui.read.textContent = text;
      }
      // the button and its line, only once it's solved (no "show the answer" before)
      function showControls() {
        if (!ui.el || ui.btn || !sctx.isSolved()) return;
        ui.btn = document.createElement('button');
        ui.btn.type = 'button'; ui.btn.className = 'btn alt';
        ui.btn.addEventListener('click', function () {
          if (move) return;
          if (lined()) glideTo(START.yaw, START.pitch, MIX, function () { armed = true; }); else { armed = false; glideTo(0, 0, MIX); }
        });
        ui.read = document.createElement('span');
        ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
        ui.el.appendChild(ui.btn); ui.el.appendChild(ui.read);
        ui.el.hidden = false;
        refresh();
      }
      place();

      return {
        update: function (dt) {
          if (!move) return;
          move.k = Math.min(1, move.k + dt / move.secs);
          var done = move.k >= 1, then = move.then;
          place();
          if (done) { move = null; place(); if (then) then(); refresh(); }
        },
        controls: function (el) { ui = { el: el }; showControls(); },
        drag: function (dx, dy) { turn(dx * TURN, dy * TURN); },
        key: function (code) {
          var k = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[code];
          if (!k) return false;
          turn(k[0], k[1]);
          return true;
        },
        leave: function () { if (move) { var then = move.then; move = null; place(); if (then) then(); } ui = {}; },
        // for scripted checks: the pose, how far it is from the one that works, and where everything is in the space
        debug: function () {
          turner.updateMatrixWorld(true);
          var v = new THREE.Vector3();
          return { yaw: yaw, pitch: pitch, off: +off().toFixed(3), moving: !!move, lined: lined(), solved: sctx.isSolved(), tol: TOL, step: STEP, tilt: TILT, start: START,
            lamp: P.lamp, pivot: P.pivot, reach: d.reach, screen: SCREEN, eps: EPS, shade: '#' + shade0.getHexString(),
            fox: d.wall, balls: d.balls.map(function (b) { v.set(b.p[0], b.p[1], b.p[2]).applyMatrix4(turner.matrixWorld); return [v.x, v.y, v.z, b.r]; }), rods: d.rods.length };
        }
      };
    }
  });

  /* The matrix that flattens a point onto the plane z = EPS along the line from the lamp's point through it (a point's
     fourth coordinate comes out as its distance in front of the lamp along z, so everything between lamp and screen is kept) */
  function shadowMatrix(THREE, lamp) {
    var k = lamp[2] - EPS;
    return new THREE.Matrix4().set(
      k, 0, -lamp[0], lamp[0] * EPS,
      0, k, -lamp[1], lamp[1] * EPS,
      0, 0, -EPS, lamp[2] * EPS,
      0, 0, -1, lamp[2]);
  }
})();
