/* Exhibit: the star dial (a puzzle), full size, on the observation deck. Registers with APPSYCH_MUSEUM (format:
   registry.js, EXHIBIT and PUZZLES).
   At night a view circle lies in the middle of the deck's round platform (by day it isn't there: EXHIBIT on). From it
   you look up at the south-west sky, where three round dials each hold some of the stars. A dial turns its stars a
   quarter turn at a time about its own middle (tap or click it; drag it round; ← → with the keyboard on it): 64 ways
   to set the three, one right. Set right, the brighter stars inside the dials meet the ones outside them along one
   dotted outline, a sea turtle seen from above, though nothing joins the dots (closure). Solving it is the discovery:
   its card says what's going on only then.
   How it behaves:
   - The stars are in the sky from the garden and the deck too, at night, as you left them. The dials' gold rims show
     only from the view circle.
   - When it's solved the dials' rims go, and a faint line comes up round the outline, stands there for 3 seconds and fades (END, stepEnd());
     its card follows. The puzzle counts as solved part way through that, so that the card comes as the line has gone.
   - From then on Trace the figure shows the line on request, and Show the dials brings the rims back (with them hidden, the dial the keyboard is
     on keeps its own). The dials can still be turned, rims or not, to watch the turtle fall apart and come back; each time it does, the line
     runs round it once (not under reduced motion).
   - Under reduced motion a dial is at its new place at once, and the line at the end comes and goes in short fades.
   How it works:
   - The figure (STARS) is 50 points along the turtle's outline, about evenly spaced, in the figure's own units (x right,
     y up). DISCS are the three dials ([x, y, radius]: over its head, its left side and its right side, down to the rear
     flippers); a star inside one turns with it, the rest are fixed, which is what makes only one setting right. prove() (the entry's dial.prove, for scripted
     checks) counts, for all 64 settings, the neighbours along the outline that a setting pulls apart: none when set
     right, several for every other setting, and no star turned to a wrong place lands beside a star outside its dial.
   - It is drawn on a flat sheet far off in the sky (DIST m from the view circle, square to the line of sight, SCALE
     degrees to a unit), as one mesh with one small shader, in this order: each dial's patch of sky (the sky's own
     gradient, worked out per pixel as engine/scene.js's sky does, so the patch can't be told from the sky round it:
     it only hides the sky's own stars there, which wouldn't turn), the rims, the outline's line, then the stars
     (soft dots, added to the sky). The stars in a dial are turned in the vertex shader by that dial's angle. A dial's
     faint stars are its own, placed by the exhibit's seeded random numbers.
   - No two stars need look alike: each has its own size, brightness and tint (LOOKS), from the same random numbers.
     The figure's stars are always the bigger and the brighter: the faintest of them is brighter than the brightest
     faint star (debug().looks gives both ranges).
   - Like the sky, the shader isn't tone mapped and writes its colours as they are.
   - The pointer picks a dial through an unseen disc over it.
   Where to change what: the figure and the dials, STARS and DISCS (then prove()); where the dials start, START; the
   sheet's place and size, AIM, DIST and SCALE; how fast a dial turns, RATE; the stars' looks, SIZE, LOOKS and the shader. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(225), D2R = Math.PI / 180;
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var SPOT = [64, 0, 0.32];                       // the view circle: the middle of the deck's platform (u, v, its height)
  var AIM = 38, DIST = 240, SCALE = 8.2;          // the sheet: degrees above the horizon, metres off, degrees to one of the figure's units
  var MID = [2.46, 2.2];                          // the point of the figure the view looks at
  var STARS = [[2.04, 3.57], [1.68, 3.36], [1.4, 3.05], [1, 3.04], [0.63, 2.87], [0.35, 2.59], [0.15, 2.24], [0, 1.86], [0.36, 1.95], [0.71, 2.08], [1.04, 2.27], [0.99, 1.9],
    [1, 1.55], [1.1, 1.19], [1.29, 0.88], [1.01, 0.69], [0.82, 0.42], [0.71, 0.1], [1.07, 0.12], [1.4, 0.23], [1.69, 0.44], [2.03, 0.22], [2.35, 0], [2.68, 0.22], [3.01, 0.44],
    [3.3, 0.23], [3.64, 0.12], [3.99, 0.1], [3.89, 0.42], [3.7, 0.69], [3.42, 0.88], [3.6, 1.19], [3.71, 1.55], [3.72, 1.9], [3.67, 2.27], [3.99, 2.08], [4.34, 1.95], [4.7, 1.86],
    [4.55, 2.24], [4.36, 2.59], [4.07, 2.87], [3.71, 3.04], [3.3, 3.05], [3.02, 3.36], [2.67, 3.57], [2.76, 3.95], [2.68, 4.32], [2.35, 4.51], [2.03, 4.32], [1.94, 3.95]];
  var DISCS = [[2.72, 3.28, 1.15], [1.44, 1.04, 1.1], [3.76, 1.04, 1.15]];   // head, left side, right side
  var START = [2, 3, 2];                          // quarter turns clockwise from right, each dial
  var RATE = 3.4;                                 // radians a second while a dial turns to its place
  // once it's solved (s): when the line has come up and when it has gone again, and how long each takes; the rims' going; when it counts as solved
  // (its card comes 3 seconds later: engine/card.js). cut: each fade under reduced motion
  var END = { rims: 0.8, line: 1.8, rise: 1.2, gone: 5.8, fall: 1, solve: 3, cut: 0.3 };
  var SIZE = { star: 0.125, faint: 0.05, rim: 0.011, line: 0.009 };   // half-sizes in the figure's units: a bright star's dot with its halo, a faint star's, the rim's and the line's half-widths
  // how much one star differs from the next: size as a share of SIZE's, brightness (1 is full), and how far its color leans warm or cool
  var LOOKS = { star: { size: [0.7, 1.26], bright: [0.66, 1] }, faint: { size: [0.65, 1.3], bright: [0.14, 0.5] }, tint: 0.1 };
  var FAINT = 2.4;                                // faint stars to a square unit of dial (about as many as the sky's own)

  function ownerOf(p) { for (var k = 0; k < DISCS.length; k++) if (Math.hypot(p[0] - DISCS[k][0], p[1] - DISCS[k][1]) < DISCS[k][2]) return k; return -1; }
  var OWN = STARS.map(ownerOf);
  function quarter(p, c, q) { var x = p[0] - c[0], y = p[1] - c[1], t; for (q = ((q % 4) + 4) % 4; q > 0; q--) { t = x; x = y; y = -t; } return [c[0] + x, c[1] + y]; }   // clockwise
  function placed(turns) { return STARS.map(function (p, i) { return OWN[i] < 0 ? p : quarter(p, DISCS[OWN[i]], turns[OWN[i]]); }); }
  // for scripted checks: every setting, by how many neighbours along the outline it pulls apart
  function prove() {
    var n = STARS.length, home = placed([0, 0, 0]), right = 0, fewest = Infinity, nearest = Infinity, a, b, c, i, j;
    function gap(pts, i) { var q = pts[(i + 1) % n]; return Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]); }
    for (a = 0; a < 4; a++) for (b = 0; b < 4; b++) for (c = 0; c < 4; c++) {
      var pts = placed([a, b, c]), apart = 0;
      for (i = 0; i < n; i++) if (gap(pts, i) > 1.6 * gap(home, i)) apart++;
      if (!apart) right++; else fewest = Math.min(fewest, apart);
      if (a + b + c) for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        if (OWN[i] >= 0 && [a, b, c][OWN[i]] && OWN[j] !== OWN[i]) nearest = Math.min(nearest, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
      }
    }
    return { stars: n, inDials: DISCS.map(function (d, k) { return OWN.filter(function (o) { return o === k; }).length; }), fixed: OWN.filter(function (o) { return o < 0; }).length, ways: 64, right: right, fewest: fewest, nearest: nearest };
  }

  /* ---------- Where the sheet hangs: square to the line of sight from the view circle ---------- */
  var eye = P(SPOT[0], SPOT[1], SPOT[2] + 1.55), ca = Math.cos(AIM * D2R), sa = Math.sin(AIM * D2R);
  var dir = [F.x(1, 0) * ca, sa, F.z(1, 0) * ca];                                    // toward the sheet's middle
  var rl = Math.hypot(dir[2], dir[0]), right = [-dir[2] / rl, 0, dir[0] / rl];       // dir × up: to your right as you look
  var up = [right[1] * dir[2] - right[2] * dir[1], right[2] * dir[0] - right[0] * dir[2], right[0] * dir[1] - right[1] * dir[0]];
  var centre = [eye[0] + dir[0] * DIST, eye[1] + dir[1] * DIST, eye[2] + dir[2] * DIST];
  var UNIT = DIST * Math.tan(SCALE * D2R);                                           // metres to a unit, on the sheet
  var reach = Math.max.apply(null, DISCS.map(function (d) { return Math.hypot(d[0] - MID[0], d[1] - MID[1]) + d[2]; })) * UNIT + 6;
  var night = 0;   // 0 by day to 1 at night (set once it's built: ctx.time)

  M.exhibit({
    id: 'star-dial',
    title: 'Star dial',
    fox: 'Come to the circle at the end of the deck at night, and look up.',
    room: 'observation-deck',
    kind: 'full',
    puzzle: true,
    on: function () { return night > 0.5; },
    ring: { at: P(SPOT[0], SPOT[1], SPOT[2]), facing: 225 },
    shard: { at: P(SPOT[0] - 1.0, 1.75, SPOT[2]) },
    bounds: [[eye[0], eye[1] - 1, eye[2], 2.2], [centre[0], centre[1], centre[2], reach]],
    dial: { stars: STARS, discs: DISCS, start: START, prove: prove },
    terms: ['closure', 'gestalt-psychology'],
    ced: ['2.1.A.4'],
    card: {
      start: { text: 'Turn the three dials until the brighter stars join up into one figure.', keys: 'Click a dial to turn it a quarter turn, or drag it round.', touch: 'Tap a dial to turn it a quarter turn.' },
      why: 'There’s no turtle in the sky, only dots with gaps between them. Your brain joined the dots that lie along a smooth path and filled in the rest. Seeing a whole figure where parts are missing is **closure**.',
      more: 'Closure is one of the **Gestalt** principles, which describe how you organize pieces into wholes. It’s also why people everywhere have seen hunters, bears and scorpions in scattered stars. With one dial out of place, the same stars are all still there, but the turtle is gone.',
      tip: 'Turn the dials until the stars join up',
      then: { title: 'Take it apart', text: 'Press Show the dials and turn one a quarter turn. Then bring the turtle back. Trace the figure draws its outline again.' }
    },
    // (the field of view leaves room for the line at the top, and for the controls at their tallest)
    views: [{ id: 'see', label: 'See it', eye: eye, look: centre, fov: 57, hfov: 46 }],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3, rnd = ctx.rng;

      /* ---------- The sheet: its own frame (x and y in the figure's units, z toward the view circle) ---------- */
      var dial = new THREE.Group();
      dial.name = 'star-dial';
      var X = new V3().fromArray(right).multiplyScalar(UNIT), Y = new V3().fromArray(up).multiplyScalar(UNIT), Z = new V3().fromArray(dir).negate();
      var C = new V3().fromArray(centre);
      dial.matrix.makeBasis(X, Y, Z).setPosition(C.clone().addScaledVector(X, -MID[0]).addScaledVector(Y, -MID[1]));
      dial.matrixAutoUpdate = false; dial.matrixWorldNeedsUpdate = true;
      k.object(dial);

      var pos = [], disc = [], kind = [], uv = [], col = [];
      function vert(x, y, d, kd, u, v, c, b) { pos.push(x, y, 0); disc.push(d); kind.push(kd); uv.push(u, v); col.push(c.r, c.g, c.b, b); }
      function quadAt(x, y, h, d, kd, c, b) {   // a square of half-size h round (x, y)
        var cs = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
        cs.forEach(function (q) { vert(x + q[0] * h, y + q[1] * h, d, kd, q[0], q[1], c, b); });
      }
      var WHITE = new THREE.Color(1, 1, 1), SEG = 72, i, j;
      // each dial's patch of sky
      DISCS.forEach(function (d, kd) {
        for (i = 0; i < SEG; i++) {
          var a0 = i / SEG * Math.PI * 2, a1 = (i + 1) / SEG * Math.PI * 2;
          vert(d[0], d[1], kd, 0, 0, 0, WHITE, 1);
          vert(d[0] + d[2] * Math.cos(a0), d[1] + d[2] * Math.sin(a0), kd, 0, 0, 0, WHITE, 1);
          vert(d[0] + d[2] * Math.cos(a1), d[1] + d[2] * Math.sin(a1), kd, 0, 0, 0, WHITE, 1);
        }
      });
      // the rims: a thin band round each dial (u: −1 at its inner edge to 1 at its outer)
      DISCS.forEach(function (d, kd) {
        for (i = 0; i < SEG; i++) {
          var a0 = i / SEG * Math.PI * 2, a1 = (i + 1) / SEG * Math.PI * 2, r0 = d[2] - SIZE.rim, r1 = d[2] + SIZE.rim;
          var q = [[r0, a0, -1], [r1, a0, 1], [r1, a1, 1], [r0, a0, -1], [r1, a1, 1], [r0, a1, -1]];
          q.forEach(function (e) { vert(d[0] + e[0] * Math.cos(e[1]), d[1] + e[0] * Math.sin(e[1]), kd, 2, e[2], 0, WHITE, 1); });
        }
      });
      // the outline's line, from each star to the next (only ever shown with the dials set right)
      STARS.forEach(function (p, n) {
        var q = STARS[(n + 1) % STARS.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), nx = -dy / len * SIZE.line, ny = dx / len * SIZE.line;
        [[p, -1], [q, -1], [q, 1], [p, -1], [q, 1], [p, 1]].forEach(function (e) { vert(e[0][0] + nx * e[1], e[0][1] + ny * e[1], -1, 3, e[1], 0, WHITE, 1); });
      });
      // faint stars in each dial (they turn with it), then the figure's
      var faintCol = pal.nightStar, brightCol = pal.nightDisc, faint = 0;
      var looks = { star: { size: [9, 0], bright: [9, 0] }, faint: { size: [9, 0], bright: [9, 0] } };   // what was dealt, for scripted checks
      function span(r, x) { return r[0] + (r[1] - r[0]) * x; }
      function note(o, size, b) { o.size = [Math.min(o.size[0], size), Math.max(o.size[1], size)]; o.bright = [Math.min(o.bright[0], b), Math.max(o.bright[1], b)]; }
      function tinted(c, x) { var t = (x - 0.5) * 2 * LOOKS.tint; return new THREE.Color(c.r * (1 + Math.max(0, t) * 0.5), c.g, c.b * (1 - t)); }   // warm one way, cool the other
      DISCS.forEach(function (d, kd) {
        var want = Math.round(Math.PI * d[2] * d[2] * FAINT), tries = 0, made = [];
        while (made.length < want && tries++ < 400) {
          var r = Math.sqrt(rnd()) * (d[2] - 0.09), a = rnd() * Math.PI * 2, x = d[0] + r * Math.cos(a), y = d[1] + r * Math.sin(a), b = span(LOOKS.faint.bright, Math.pow(rnd(), 2.2));
          // not on top of the figure's stars, wherever the dial stands, nor on each other
          var clear = STARS.every(function (p, n) { if (OWN[n] !== kd) return true; return Math.hypot(p[0] - x, p[1] - y) > 0.2; }) && made.every(function (m) { return Math.hypot(m[0] - x, m[1] - y) > 0.14; });
          if (!clear) continue;
          var fs = SIZE.faint * span(LOOKS.faint.size, (b - LOOKS.faint.bright[0]) / (LOOKS.faint.bright[1] - LOOKS.faint.bright[0]));   // (the brighter, the bigger)
          made.push([x, y]); quadAt(x, y, fs, kd, 1, faintCol, b); note(looks.faint, fs, b); faint++;
        }
      });
      // (the figure's stars take their looks last, from numbers of their own, so the faint stars stay where they were)
      var own = M.rng(M.seedFor('star-dial') + 39);
      STARS.forEach(function (p, n) {
        var x = own(), b = span(LOOKS.star.bright, x), ss = SIZE.star * span(LOOKS.star.size, 0.65 * x + 0.35 * own());
        quadAt(p[0], p[1], ss, OWN[n], 1, tinted(brightCol, own()), b); note(looks.star, ss, b);
      });

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      geo.setAttribute('aDisc', new THREE.BufferAttribute(new Float32Array(disc), 1));
      geo.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(kind), 1));
      geo.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2));
      geo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(col), 4));
      var U = {
        turn: { value: [0, 0, 0] }, centre: { value: DISCS.map(function (d) { return new THREE.Vector2(d[0], d[1]); }) },
        rim: { value: [0, 0, 0] }, trace: { value: 0 }, night: { value: 0 },
        top: { value: pal.skyTop.clone() }, horizon: { value: pal.skyHorizon.clone() },
        rimCol: { value: pal.hallSun }, lineCol: { value: pal.moonGlow }
      };
      var mat = new THREE.ShaderMaterial({
        uniforms: U, transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false,
        vertexShader: 'attribute float aDisc; attribute float aKind; attribute vec2 aUv; attribute vec4 aCol; uniform float turn[3]; uniform vec2 centre[3];' +
          'varying float vKind; varying float vDisc; varying vec2 vUv; varying vec4 vCol; varying vec3 vWorld;' +
          'void main(){ vec3 p = position;' +
          ' if (aKind > 0.5 && aKind < 1.5 && aDisc > -0.5) { int n = int(aDisc + 0.5); float a = turn[n]; vec2 c = centre[n]; vec2 d = p.xy - c;' +
          '  p.xy = c + vec2(d.x * cos(a) + d.y * sin(a), d.y * cos(a) - d.x * sin(a)); }' +
          ' vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; vKind = aKind; vDisc = aDisc; vUv = aUv; vCol = aCol;' +
          ' gl_Position = projectionMatrix * viewMatrix * w; }',
        // (the sky's gradient: engine/scene.js's, at the point of its 300 m sphere, centred under the camera, that this pixel covers)
        fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform float night; uniform float rim[3]; uniform float trace; uniform vec3 rimCol; uniform vec3 lineCol;' +
          'varying float vKind; varying float vDisc; varying vec2 vUv; varying vec4 vCol; varying vec3 vWorld;' +
          'void main(){' +
          ' if (vKind < 0.5) { vec3 d = normalize(vWorld - cameraPosition); float oy = cameraPosition.y; float b = oy * d.y;' +
          '  float t = -b + sqrt(b * b - oy * oy + 90000.0); float h = clamp((oy + t * d.y) / 300.0, 0.0, 1.0);' +
          '  gl_FragColor = vec4(mix(horizon, top, pow(h, 0.55)), 1.0); return; }' +
          ' float s;' +
          ' if (vKind < 1.5) { float r = length(vUv); s = (smoothstep(0.38, 0.16, r) + 0.2 * pow(max(0.0, 1.0 - r), 2.0)) * vCol.a * night; gl_FragColor = vec4(vCol.rgb * s, 0.0); return; }' +
          ' s = 1.0 - smoothstep(0.3, 1.0, abs(vUv.x));' +
          ' if (vKind < 2.5) { int n = int(vDisc + 0.5); gl_FragColor = vec4(rimCol * (s * rim[n] * night), 0.0); return; }' +
          ' gl_FragColor = vec4(lineCol * (s * trace * night), 0.0); }'
      });
      mat.name = 'star-dial';
      var mesh = new THREE.Mesh(geo, mat);
      mesh.name = 'star-dial-sky'; mesh.visible = false;
      dial.add(mesh);
      // the sky's colours, as engine/scene.js sets them for its own gradient
      ctx.time(function (kn) {
        night = kn;
        U.night.value = kn; U.top.value.copy(pal.skyTop).lerp(pal.nightSkyTop, kn); U.horizon.value.copy(pal.skyHorizon).lerp(pal.nightSkyHorizon, kn);
        mesh.visible = kn > 0.002;
      });

      /* ---------- The dials: what the pointer and Tab pick, and where each stands ---------- */
      var hitMat = new THREE.MeshBasicMaterial({ visible: false });
      var list = DISCS.map(function (d, n) {
        var hit = new THREE.Mesh(new THREE.CircleGeometry(d[2], 28), hitMat);
        hit.position.set(d[0], d[1], 0.02);
        dial.add(hit);
        var q = ctx.isSolved() ? 0 : START[n];   // (solved on an earlier visit: all three right)
        return { i: n, d: d, q: q, a: q * Math.PI / 2, to: null, hit: hit };
      });
      function byHit(h) { return list.filter(function (s) { return s.hit === h; })[0] || null; }
      var viewing = false, focused = null, traced = false, bare = false, pulse = -1, end = -1, ui = {}, drag = null, aligned = false;   // end: seconds since it was solved, while it shows the figure
      function mod4(q) { return ((q % 4) + 4) % 4; }
      function allRight() { return list.every(function (s) { return s.to == null && mod4(s.q) === 0; }); }
      function ramp(t, secs) { var k = Math.max(0, Math.min(1, t / secs)); return k * k * (3 - 2 * k); }
      function paint() {
        var ending = end >= 0, red = ctx.reduced(), rims = ending ? 0.5 * (1 - ramp(end, red ? END.cut : END.rims)) : 0;
        list.forEach(function (s) { U.turn.value[s.i] = s.a; U.rim.value[s.i] = !viewing ? 0 : ending ? rims : s === focused ? 1 : bare ? 0 : 0.5; });
        var line = ending ? Math.min(ramp(end - END.line + END.rise, red ? END.cut : END.rise), ramp(END.gone - end, red ? END.cut : END.fall)) : traced ? 1 : pulse >= 0 ? Math.sin(Math.min(1, pulse / 2.8) * Math.PI) : 0;
        U.trace.value = aligned ? 0.85 * line : 0;
      }
      // the turtle has come together for the first time: nothing can be turned while it's shown
      function stepEnd(dt) {
        var was = end; end += dt;
        if (was < END.solve && end >= END.solve) ctx.solve();
        if (end >= END.gone) end = -1;
        paint();
      }
      function setTraced(on) {
        traced = on;
        if (ui.trace) ui.trace.setAttribute('aria-pressed', on ? 'true' : 'false');
        paint();
      }
      function setBare(on) {
        bare = on;
        if (ui.bare) ui.bare.textContent = on ? 'Show the dials' : 'Hide the dials';
        paint();
      }
      function settle(s) {   // a dial has stopped on a quarter
        s.to = null; s.a = mod4(s.q) * Math.PI / 2; s.q = mod4(s.q);
        var now = allRight();
        if (now && !aligned) {
          if (!ctx.isSolved() && viewing) { end = 0; setBare(true); ctx.rest(true); ctx.line('Solved!', true); }
          else if (!ctx.reduced() && !traced) pulse = 0;   // (come together again: the line runs round it once)
        }
        aligned = now;
        paint();
      }
      function step(s, n) {
        if (s.to == null) s.a = s.q * Math.PI / 2;
        s.q += n; aligned = false; turned();
        if (ctx.reduced()) settle(s); else { s.to = s.q * Math.PI / 2; paint(); }
      }
      function turned() { if (!ctx.isSolved()) ctx.line(''); }   // (the line that says what to do has done its work)
      function sync() { if (ui.free) ui.free.hidden = !ctx.isSolved(); }
      // the pointer's place on the sheet, as an angle round a dial's middle (clockwise, like the dials' own)
      var _p = new V3(), _n = new V3().fromArray(dir).negate();
      function angleAt(s, point) {
        dial.updateWorldMatrix(true, false);
        _p.copy(point); dial.worldToLocal(_p);
        var dx = _p.x - s.d[0], dy = _p.y - s.d[1];
        return Math.hypot(dx, dy) < 0.08 ? null : -Math.atan2(dy, dx);
      }
      aligned = bare = allRight();
      paint();

      return {
        pieces: list.map(function (s) { return s.hit; }),
        grab: function (piece, point) {
          var s = byHit(piece);
          if (!s) return false;
          if (s.to != null) { s.a = s.to; s.to = null; }
          drag = { s: s, moved: 0, last: angleAt(s, point) };
          return true;
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !drag || !ray) return;
          drag.moved += Math.abs(dx) + Math.abs(dy);
          if (drag.moved < 8) return;   // a tap wobbles a little
          var den = ray.direction.dot(_n), t = den ? _p.copy(C).sub(ray.origin).dot(_n) / den : -1;
          if (!(t > 0)) return;
          var a = angleAt(drag.s, _p.copy(ray.origin).addScaledVector(ray.direction, t));
          if (a == null) return;        // too near the middle to say which way
          if (drag.last != null) {
            var d = a - drag.last;
            drag.s.a += Math.atan2(Math.sin(d), Math.cos(d)); aligned = false; paint(); turned();
          }
          drag.last = a;
        },
        drop: function (piece) {
          var s = byHit(piece), d = drag;
          drag = null;
          if (!s || !d) return;
          if (d.moved < 8) { step(s, 1); return; }           // a tap: a quarter turn on
          s.q = Math.round(s.a / (Math.PI / 2));             // a drag: the nearest quarter
          if (ctx.reduced()) settle(s); else { s.to = s.q * Math.PI / 2; paint(); }
        },
        focus: function (piece) { focused = byHit(piece); paint(); },
        key: function (code, view, piece) {
          var s = byHit(piece);
          if (!s) return false;
          if (code === 'ArrowRight' || code === 'ArrowDown' || code === 'Space' || code === 'Enter') { step(s, 1); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowUp') { step(s, -1); return true; }
          return false;
        },
        view: function () { viewing = true; paint(); },
        update: function (dt) {
          list.forEach(function (s) {
            if (s.to == null) return;
            var d = s.to - s.a, m = dt * RATE;
            if (Math.abs(d) <= m) settle(s); else { s.a += Math.sign(d) * m; paint(); }
          });
          if (end >= 0) stepEnd(dt);
          if (pulse >= 0) { pulse += dt; if (pulse > 2.8) pulse = -1; paint(); }
        },
        controls: function (el) {
          ui.trace = document.createElement('button');
          ui.trace.type = 'button'; ui.trace.className = 'btn alt'; ui.trace.textContent = 'Trace the figure';
          ui.trace.addEventListener('click', function () { setTraced(!traced); });
          ui.bare = document.createElement('button');
          ui.bare.type = 'button'; ui.bare.className = 'btn alt';
          ui.bare.addEventListener('click', function () { setBare(!bare); });
          ui.free = document.createElement('div'); ui.free.className = 'view-free few four';
          ui.free.appendChild(ui.trace); ui.free.appendChild(ui.bare); el.appendChild(ui.free);
          setTraced(traced); setBare(bare); sync();
        },
        solved: function () { sync(); },
        debug: function () {
          dial.updateWorldMatrix(true, false);
          function world(x, y) { return new V3(x, y, 0).applyMatrix4(dial.matrixWorld).toArray(); }
          var turns = list.map(function (s) { return mod4(s.q); });
          return {
            turns: turns, turning: list.some(function (s) { return s.to != null; }), aligned: aligned, traced: traced, trace: U.trace.value, rims: U.rim.value.slice(),
            night: night, shown: mesh.visible, faint: faint, bare: bare, end: end,
            // each kind's range of sizes and of brightness, and of brightness times its color's own (the most of r, g, b)
            looks: { star: looks.star, faint: looks.faint, peak: { star: looks.star.bright.map(function (b) { return b * Math.max(brightCol.r, brightCol.g, brightCol.b); }), faint: looks.faint.bright.map(function (b) { return b * Math.max(faintCol.r, faintCol.g, faintCol.b); }) } },
            dials: list.map(function (s) { return { at: world(s.d[0], s.d[1]), edge: world(s.d[0] + s.d[2], s.d[1]), inside: world(s.d[0] + s.d[2] * 0.55, s.d[1] + s.d[2] * 0.55), angle: s.a }; }),
            // each of the figure's stars where it is drawn now, and where it belongs
            stars: STARS.map(function (p, n) {
              if (OWN[n] < 0) return world(p[0], p[1]);
              var s = list[OWN[n]], dx = p[0] - s.d[0], dy = p[1] - s.d[1], ca = Math.cos(s.a), sn = Math.sin(s.a);
              return world(s.d[0] + dx * ca + dy * sn, s.d[1] + dy * ca - dx * sn);
            }),
            home: STARS.map(function (p) { return world(p[0], p[1]); }),
            // points just inside and just outside each rim, in pairs all the way round, for comparing a dial's patch with the sky beside it
            sky: list.map(function (s) {
              var out = [];
              for (var a = 0; a < 360; a += 20) { var c = Math.cos(a * D2R), sn = Math.sin(a * D2R); out.push([world(s.d[0] + c * (s.d[2] - 0.06), s.d[1] + sn * (s.d[2] - 0.06)), world(s.d[0] + c * (s.d[2] + 0.06), s.d[1] + sn * (s.d[2] + 0.06))]); }
              return out;
            })
          };
        },
        leave: function () {
          viewing = false; end = -1;
          list.forEach(function (s) { if (s.to != null) settle(s); });
          drag = null; pulse = -1; ui = {}; focused = null; setTraced(false);
          aligned = bare = allRight();
          if (aligned) ctx.solve();
          paint();
        },
        again: function () { list.forEach(function (s, n) { s.to = null; s.q = START[n]; s.a = s.q * Math.PI / 2; }); aligned = bare = false; paint(); }
      };
    }
  });
})();
