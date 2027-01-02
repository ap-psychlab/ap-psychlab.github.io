/* Exhibit: the train ride (Motion's annex, a pedestal). Format: registry.js, EXHIBIT. The view from the front of a train on a long straight track,
   at one steady speed. With only the middle of the picture showing the ride seems slow, with only the edges fast: what lies straight ahead
   hardly moves, and what is beside the track sweeps past. After Akiyoshi Kitaoka's train film (2020).
   - The country is ours, drawn in code: LAP metres of it (plan()), laid end to end. The camera stands still at the start of the
     space's −z axis and the country comes toward it: `gone` is how far the train has come, and everything is placed by it.
   - The first time (run()): once its card is read it rides PART seconds with the sides covered and PART with the middle covered, the gauge under a lid. Then it asks
     when the train went faster (STEP; guide.js), and rides on. Then everything is uncovered, the gauge last, and the line says what it read (TOLD); then the
     explanation, and its controls. Should something stop it meanwhile, the run begins again, or after the question it just rides on.
   - The speed is SPEED whenever it rides, from the first frame to the last: a start goes through a moment of dark (DARK), so there is no pulling
     away to see, and Stop holds the picture at once. The gauge reads the speed: MPH while it rides, 0 while it stands.
   - After that it rides only after Start, and stops when the exhibit is left, when a dialog or a popover opens and when the tab is hidden; it never
     starts again by itself. The card, and the line at the top while it stands, say that a ride can make some people queasy.
   - Show all, Cover the sides, Cover the middle: one plain cover with a window in it (WINDOW, the same part of the view on any screen), or
     only the window's own place covered.
   - Nothing flashes or strobes: whatever comes past again and again stands well apart (the poles and fence posts, plan()), and the sleepers, which would pass 25
     times a second, are drawn as an eye sums them over about a tenth of a second (TIES.sum): distinct while the train stands, a soft streak while it rides.
   - Under reduced motion it never rides. The picture is still, and arrows show how far each part of it would move in a second (arrows()); the covers, the question and the lines are the same.
   - Drawn in eight meshes, unlit and not tone mapped: the sky with the hills (they are too far off to move), the ground, everything that stands on it
     (its light and shade are in its colors), the wires and the fence's rails, the arrows, the cover with the driver's desk, the gauge and its lid.
   - The small model in the hall is a steam engine on a bit of track, one mesh.
   Colours: --art-ride-* (style.css). Where to change what: the speed, MPH; how wide the view is, LENS; what stands where, plan(); how it
   looks, paintGround(), paintSky() and solids(); how soon the haze hides things, HAZE; the first ride's times, PART and TOLD; the words, STEP and words(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('motion-annex')) return;
  var MPH = 40, SPEED = MPH * 0.44704;                // miles an hour, and metres a second
  var LAP = 420, LAPS = 3, EYE = 2.9;                 // metres before the country repeats; how many are laid out ahead; how high the camera is
  var LENS = { side: 0.84, tall: 0.62 };              // the most the picture shows to each side, and up and down, as tangents
  var WINDOW = { x: 0.2, y: 0.125, round: 0.022 };    // half the window, in the same measure
  var DARK = [0.15, 0.35], COVER = 0.35;              // seconds: the picture going dark at Start and coming back; a cover coming or going
  var PART = 8, TOLD = { clear: 0.8, lid: 2, end: 6.5 };   // seconds: the first ride with each part covered; then, from the answer: until the gauge's lid begins to fade, how long it takes, and until the explanation
  var STEP = { name: 'Quick question', ask: 'When did the train go faster?', choices: ['With the sides covered', 'With the middle covered', 'The same both times'] };   // (guide.js)
  var TIES = { every: 0.7, wide: 0.27, half: 1.3, sum: 3 }, RAIL = 0.72;   // the sleepers (LAP is a whole number of them), and how many of them are summed while it rides; how far each rail is from the middle
  var HAZE = { soft: 430, from: 560, to: 830 };       // m: how fast it thickens; where it begins to hide everything, and has
  var OUT = 10;                                       // how far in front of the camera the flat pieces hang

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(k) { return k * k * (3 - 2 * k); }
  function css(c, a) { return a == null ? '#' + c.getHexString() : 'rgba(' + [c.r, c.g, c.b].map(function (v) { return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }).join(',') + ',' + a + ')'; }

  /* ---------- What stands where: x to the right of the track, d along it, sizes in metres ---------- */
  function plan(rnd) {
    var out = { poles: [], posts: [], trees: [], bushes: [], houses: [], bales: [] }, i, d, x, s;
    for (d = 21; d < LAP; d += 42) out.poles.push([5.6, d]);
    for (d = 5; d < LAP; d += 10.5) out.posts.push([-5.2, d]);
    for (i = 0; i < 30; i++) { s = i % 2 ? 1 : -1; out.bushes.push([s * (8 + 6 * rnd()), (i + 0.3 + 0.6 * rnd()) * LAP / 30, 0.7 + 0.8 * rnd()]); }
    for (i = 0; i < 22; i++) { s = i % 2 ? 1 : -1; out.trees.push([s * (12 + 12 * rnd()), (i + 0.2 + 0.6 * rnd()) * LAP / 22, 5 + 3.5 * rnd(), rnd() < 0.3 ? 1 : 0]); }
    [[-34, 60, 9], [38, 215, 10], [-60, 330, 11], [70, 100, 9]].forEach(function (g) {   // clumps
      for (i = 0; i < g[2]; i++) out.trees.push([g[0] + 24 * (rnd() - 0.5), (g[1] + 46 * (rnd() - 0.5) + LAP) % LAP, 6 + 4 * rnd(), rnd() < 0.15 ? 1 : 0]);
    });
    for (i = 0; i < 34; i++) { s = i % 2 ? 1 : -1; out.trees.push([s * (105 + 28 * rnd()), i * LAP / 34, 8 + 5 * rnd(), 0]); }        // the far hedges
    for (i = 0; i < 9; i++) out.trees.push([27 + 0.5 * i, 300 + 8 * i, 11 + 2 * rnd(), 1]);                                            // a row of poplars
    out.houses.push([-29, 205, 8, 11, 3.6, 0], [-41, 222, 9, 15, 4.6, 1], [33, 25, 7.5, 10, 3.4, 0], [58, 385, 9, 14, 4.4, 1]);         // x, d, across, along, how high the walls, a barn
    for (i = 0; i < 9; i++) out.bales.push([-(17 + 13 * rnd()), 105 + 9 * i + 5 * rnd()]);
    return out;
  }

  M.exhibit({
    id: 'train-ride',
    title: 'Train ride',
    fox: 'The little engine is ready when you are. It only knows one speed.',
    room: 'motion-annex',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['linear-perspective'],
    ced: ['2.1.B.2'],
    card: {
      start: { text: 'Ride the train and notice how fast it feels.', keys: 'If riding makes you queasy, press Back to stop.', touch: 'If riding makes you queasy, press Back to stop.' },
      why: 'The train never changed speed. As you ride, what’s straight ahead hardly moves and what’s beside you rushes past, and your brain judges your speed from both. Cover the sides and only the slow part is left. Cover the middle and only the fast part is.',
      more: 'This streaming pattern is called optic flow. The rails show how far ahead you’re looking: they stay the same distance apart but seem to meet (**linear perspective**). The psychologist Akiyoshi Kitaoka showed this illusion with a film of a train ride in 2020. Read more in “The zooming-speed illusion: A meta illusion?” (i-Perception, 2023).',
      then: { title: 'Make it jump', text: 'Cover the sides, wait until the ride feels slow, then press Show all. Does the train seem to leap ahead? Check the gauge.' }
    },
    views: [{ id: 'see', label: 'See it', eye: [0, EYE, 0], look: [0, EYE, -500], fov: 45, deep: 497 }],   // (deep: from 3 m to 997 m)

    // the small model: a steam engine
    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, parts = [];
      function tint(g, c) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); var n = g.attributes.position.count, a = new Float32Array(n * 3); for (var i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g); }
      function box(w, h, d, x, y, z, c) { tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c); }
      function tube(r0, r1, l, x, y, z, c, up) { var g = new THREE.CylinderGeometry(r0, r1, l, 28); if (up === 'x') g.rotateZ(Math.PI / 2); if (up === 'z') g.rotateX(Math.PI / 2); tint(g.translate(x, y, z), c); }
      var body = pal.rideRoof, iron = pal.rideInk, brass = pal.rideWheat;
      box(0.78, 0.03, 0.3, 0, 0.015, 0, pal.rideGravel);
      for (var i = -4; i <= 4; i++) box(0.035, 0.016, 0.24, i * 0.085, 0.037, 0, pal.rideSleeper);
      [-0.075, 0.075].forEach(function (z) { box(0.78, 0.016, 0.012, 0, 0.052, z, pal.rideRail); });
      box(0.6, 0.03, 0.15, 0, 0.145, 0, iron);                                                    // the frame
      tube(0.075, 0.075, 0.36, -0.08, 0.235, 0, body, 'x'); tube(0.078, 0.078, 0.03, -0.25, 0.235, 0, iron, 'x'); tube(0.05, 0.05, 0.02, -0.268, 0.235, 0, brass, 'x');   // the boiler and its door
      [-0.16, 0.0].forEach(function (x) { tube(0.0765, 0.0765, 0.012, x, 0.235, 0, brass, 'x'); });
      tube(0.036, 0.024, 0.09, -0.2, 0.345, 0, iron); tube(0.041, 0.041, 0.014, -0.2, 0.394, 0, brass);                                  // the chimney
      tint(new THREE.SphereGeometry(0.032, 20, 12).translate(-0.05, 0.312, 0), brass);
      box(0.17, 0.05, 0.17, 0.185, 0.185, 0, body); box(0.17, 0.115, 0.012, 0.185, 0.265, 0, body);
      [[0.108, 0.075], [0.262, 0.075], [0.108, -0.075], [0.262, -0.075]].forEach(function (p) { box(0.014, 0.16, 0.014, p[0], 0.285, p[1], body); });
      box(0.21, 0.018, 0.2, 0.185, 0.372, 0, iron);                                               // the cab and its roof
      [[-0.2, 0.042], [-0.08, 0.042], [0.03, 0.056], [0.16, 0.056]].forEach(function (w) { [-1, 1].forEach(function (s) { tube(w[1], w[1], 0.018, w[0], 0.06 + w[1], s * 0.078, iron, 'z'); tube(w[1] * 0.72, w[1] * 0.72, 0.022, w[0], 0.06 + w[1], s * 0.078, body, 'z'); tube(0.012, 0.012, 0.028, w[0], 0.06 + w[1], s * 0.078, brass, 'z'); }); });
      [-1, 1].forEach(function (s) { box(0.28, 0.012, 0.008, -0.03, 0.108, s * 0.097, pal.rideRail); });      // the rods
      box(0.02, 0.05, 0.19, -0.315, 0.125, 0, body); [-0.055, 0.055].forEach(function (z) { tube(0.017, 0.017, 0.03, -0.335, 0.13, z, iron, 'x'); });   // the buffers
      var g = THREE.mergeGeometries(parts, false); g.rotateY(-0.5); g.scale(1.12, 1.12, 1.12);
      var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.name = 'train-ride-model'; m.receiveShadow = true; ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, rnd = sctx.rng, things = plan(rnd);
      var SUN = new THREE.Vector3(-0.62, 0.66, 0.42).normalize();   // toward the sun: high on the left, behind you
      sc.background = pal.rideHaze;
      function canvas(w, h, paint) { var c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); return c; }
      function texture(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
      function add(geo, mat, name, order) { var m = new THREE.Mesh(geo, mat); m.name = 'ride-' + name; m.renderOrder = order || 0; m.frustumCulled = false; sc.add(m); return m; }
      var uni = { gone: { value: 0 }, blur: { value: 0 }, haze: { value: pal.rideHaze }, px: { value: 0.001 } };   // gone: metres into the lap; blur: metres the sleepers are summed over; px: a pixel's size a metre away
      var HAZY = 'float hazy(float d) { return max(1.0 - exp(-pow(d / ' + HAZE.soft.toFixed(1) + ', 1.7)), smoothstep(' + HAZE.from.toFixed(1) + ', ' + HAZE.to.toFixed(1) + ', d)); }\n';
      function shader(name, u, vert, frag, o) { return new THREE.ShaderMaterial(Object.assign({ name: 'ride-' + name, uniforms: Object.assign({}, uni, u), vertexShader: vert, fragmentShader: frag, toneMapped: false, fog: false }, o)); }

      /* ---------- The sky and the hills ---------- */
      function paintSky(g, W, H) {   // the horizon is HZ of the way down; the picture is as wide as the widest view, and a little more
        var hz = H * 0.8, i, j, gr = g.createLinearGradient(0, 0, 0, hz);
        gr.addColorStop(0, css(pal.rideSky)); gr.addColorStop(0.55, css(pal.rideSky.clone().lerp(pal.rideHaze, 0.45))); gr.addColorStop(1, css(pal.rideHaze)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (i = 0; i < 13; i++) {   // clouds: flat below, heaped above, smaller and paler toward the horizon
          var far = (i * 0.38 + 0.1 * rnd()) % 1, cy = hz * (0.2 + 0.64 * far), cx = W * ((i + 0.2 + 0.6 * rnd()) / 13), s = W * 0.034 * (1.3 - far), heap = [], n = 4 + i % 3;
          for (j = 0; j < n; j++) { var q = (j + 0.5) / n * 2 - 1; heap.push([cx + q * s * 1.5, s * (0.3 + 0.42 * (1 - q * q) + 0.16 * (rnd() - 0.5))]); }
          [[0, pal.rideSky, 0.62], [-0.13, pal.rideCloud, 0.1]].forEach(function (c) {   // its shaded underside, then its light
            g.fillStyle = css(c[1].clone().lerp(pal.rideHaze, c[2] + (1 - c[2]) * 0.7 * far)); g.save(); g.beginPath(); g.rect(cx - 4 * s, cy - 4 * s, 8 * s, 4 * s + s * c[0]); g.clip(); g.beginPath();
            heap.forEach(function (h) { g.moveTo(h[0] + h[1], cy - h[1] * 0.25 + s * c[0]); g.arc(h[0], cy - h[1] * 0.25 + s * c[0], h[1], 0, 7); }); g.fill(); g.restore();
          });
        }
        [[pal.rideHillFar, 0.088, 3, 0.5], [pal.rideHill, 0.052, 5, 0.42], [pal.rideHillNear, 0.026, 9, 0.35]].forEach(function (h, k) {   // color, height, how many humps, haze at the foot
          var a = [1.3 + k * 2.1, 4.2 + k, 0.7 + 3 * k], top = 0, x; g.beginPath(); g.moveTo(0, hz + 4);
          for (x = 0; x <= W; x += 4) { var u = x / W * h[2] * 2 * Math.PI, y = (0.5 + 0.28 * Math.sin(u * 0.5 + a[0]) + 0.16 * Math.sin(u * 1.13 + a[1]) + 0.06 * Math.sin(u * 2.7 + a[2])) * (0.55 + 0.45 * Math.min(1, Math.abs(x / W - 0.5) * 5)); top = Math.max(top, y); g.lineTo(x, hz - H * h[1] * y); }
          g.lineTo(W, hz + 4); g.closePath(); var f = g.createLinearGradient(0, hz - H * h[1] * top, 0, hz); f.addColorStop(0, css(h[0])); f.addColorStop(1, css(h[0].clone().lerp(pal.rideHaze, 0.45 + h[3]))); g.fillStyle = f; g.fill();
        });
        g.fillStyle = css(pal.rideHaze); g.fillRect(0, hz, W, H - hz);
      }
      var FAR = 940, wide = 2 * 0.95 * FAR, high = wide * 0.5;
      add(new THREE.PlaneGeometry(wide, high).translate(0, EYE + high * 0.3, -FAR), new THREE.MeshBasicMaterial({ map: texture(canvas(2048, 1024, paintSky)), toneMapped: false, fog: false, depthWrite: false }), 'sky', -2);

      /* ---------- The ground: a lap of it painted from above, with the track drawn over it in the shader ---------- */
      var MAP = { side: 150, w: 1024, h: 2048 };
      function paintGround(g, W, H) {
        var kx = W / (2 * MAP.side), kd = H / LAP, i;
        function X(x) { return (x + MAP.side) * kx; }
        function rect(x0, x1, d0, d1, c) { [-LAP, 0, LAP].forEach(function (o) { g.fillStyle = c; g.fillRect(X(x0), (d0 + o) * kd, (x1 - x0) * kx, (d1 - d0) * kd); }); }
        function spot(x, d, rx, rd, c) { [-LAP, 0, LAP].forEach(function (o) { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), (d + o) * kd, rx * kx, rd * kd, 0, 0, 7); g.fill(); }); }
        g.fillStyle = css(pal.rideGrass); g.fillRect(0, 0, W, H);
        var crops = [pal.rideWheat, pal.rideGrass.clone().lerp(pal.rideGrassDeep, 0.6), pal.rideSoil.clone().lerp(pal.rideGrass, 0.35), pal.rideGrass.clone().lerp(pal.rideWheat, 0.45), pal.rideGrassDeep.clone().lerp(pal.rideLeafPale, 0.4)];
        [[-1, 15, 62, 100, 0, [0, 3, 1, 4]], [-1, 62, 104, 140, 50, [1, 2, 3]], [-1, 104, 150, 210, 20, [3, 4]], [1, 24, 60, 105, 30, [3, 1, 0, 4]], [1, 60, 104, 140, 0, [4, 0, 2]], [1, 104, 150, 210, 90, [1, 3]]].forEach(function (b) {   // side, from, to, how long each field, where the first begins, their crops
          b[5].forEach(function (c, n) {
            var d0 = b[4] + n * b[3], x0 = b[0] > 0 ? b[1] : -b[2], x1 = b[0] > 0 ? b[2] : -b[1]; rect(x0, x1, d0 + 1.2, d0 + b[3] - 1.2, css(crops[c]));
            for (var x = x0 + 1; x < x1 - 0.5; x += 2.4) rect(x, x + 1.1, d0 + 1.2, d0 + b[3] - 1.2, css(pal.rideGrassDeep, 0.13));   // rows, all along the track
          });
        });
        for (i = 0; i < 900; i++) spot((rnd() * 2 - 1) * MAP.side, rnd() * LAP, 2 + 5 * rnd(), 4 + 9 * rnd(), css(rnd() < 0.5 ? pal.rideGrassDeep : pal.rideLeafPale, 0.07));   // light and dark patches, faint
        for (i = 0; i < 700; i++) spot((rnd() < 0.5 ? -1 : 1) * (2.6 + 11 * rnd()), rnd() * LAP, 0.3 + 0.6 * rnd(), 1 + 2.5 * rnd(), css(rnd() < 0.5 ? pal.rideGrassDeep : pal.rideLeafPale, 0.16));
        var lane = css(pal.rideSoil.clone().lerp(pal.rideHaze, 0.55)); rect(-60, 60, 168, 171.5, lane); rect(-35, -32, 168, 215, lane); rect(40, 43, 10, 170, lane);   // a lane across the track, and to the farms
        function shade(x, d, r, h) { spot(x + 0.5 * h, d - 0.2 * h, r * 1.15 + 0.25 * h, r, css(pal.rideGrassDeep.clone().multiplyScalar(0.45), 0.42)); }
        things.trees.forEach(function (t) { shade(t[0], t[1], t[2] * (t[3] ? 0.16 : 0.32), t[2] * 0.6); }); things.bushes.forEach(function (t) { shade(t[0], t[1], t[2] * 0.95, t[2] * 0.7); });
        things.houses.forEach(function (t) { rect(t[0] - t[2] / 2, t[0] + t[2] / 2 + t[4] * 0.9, t[1] - t[3] / 2 - t[4] * 0.4, t[1] + t[3] / 2 - 0.4, css(pal.rideGrassDeep.clone().multiplyScalar(0.45), 0.42)); });
        things.bales.forEach(function (t) { shade(t[0], t[1], 0.8, 1); });
      }
      var map = texture(canvas(MAP.w, MAP.h, paintGround)); map.wrapS = THREE.MirroredRepeatWrapping; map.wrapT = THREE.RepeatWrapping; map.flipY = false;
      add(new THREE.PlaneGeometry(2400, 960).rotateX(-Math.PI / 2).translate(0, 0, -470), shader('ground', { map: { value: map }, gravel: { value: pal.rideGravel }, tie: { value: pal.rideSleeper }, rail: { value: pal.rideRail }, dark: { value: pal.rideInk } },
        'varying vec3 vAt;\nvoid main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        'uniform sampler2D map; uniform float gone, blur; uniform vec3 haze, gravel, tie, rail, dark; varying vec3 vAt;\n' + HAZY +
        // how much of a stretch of length l about a the sleepers cover
        'float run(float t) { return floor(t) * ' + (TIES.wide / TIES.every).toFixed(5) + ' + min(fract(t), ' + (TIES.wide / TIES.every).toFixed(5) + '); }\n' +
        'float ties(float a, float l) { l = max(l, 0.002) / ' + TIES.every.toFixed(3) + '; a /= ' + TIES.every.toFixed(3) + '; return (run(a + l * 0.5) - run(a - l * 0.5)) / l; }\n' +
        'float within(float x, float a, float b, float w) { return clamp((x - a) / w + 0.5, 0.0, 1.0) * clamp((b - x) / w + 0.5, 0.0, 1.0); }\n' +
        'void main() { float a = gone - vAt.z, x = vAt.x, ax = abs(x), wx = max(fwidth(x), 0.004), wa = max(fwidth(vAt.z), 0.002);\n' +
        ' vec3 c = texture2D(map, vec2((x + ' + MAP.side.toFixed(1) + ') / ' + (2 * MAP.side).toFixed(1) + ', a / ' + LAP.toFixed(1) + ')).rgb;\n' +
        ' float bed = 1.0 - smoothstep(1.75 - wx, 2.35 + wx, ax + 0.12 * sin(a * ' + (60 * Math.PI / LAP).toFixed(6) + ') + 0.08 * sin(a * ' + (120 * Math.PI / LAP).toFixed(6) + ' + x)); c = mix(c, gravel * (0.96 + 0.05 * sin(x * 21.0) * min(1.0, 0.02 / wx)), bed);\n' +
        ' c = mix(c, tie, ties(a, blur + wa) * within(ax, -1.0, ' + TIES.half.toFixed(2) + ', wx) * 0.92);\n' +
        ' float r = ax - ' + RAIL.toFixed(2) + '; c = mix(c, dark, 0.55 * within(r, -0.085, 0.085, max(wx, 0.02)) * min(1.0, 0.17 / wx)); c = mix(c, rail, within(r, -0.036, 0.036, wx) * min(1.0, 0.09 / wx));\n' +
        ' c = mix(c, haze, hazy(-vAt.z)); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}'), 'ground', -1);

      /* ---------- What stands on it, and the wires. Each piece of a lap is drawn LAPS times, a lap farther on each time ---------- */
      function laid(g) { var q = new THREE.InstancedBufferGeometry(); Object.keys(g.attributes).forEach(function (n) { q.setAttribute(n, g.attributes[n]); }); var laps = []; for (var i = 0; i < LAPS; i++) laps.push(i); q.setAttribute('lap', new THREE.InstancedBufferAttribute(new Float32Array(laps), 1)); q.instanceCount = LAPS; return q; }
      var ALONG = 'attribute float lap; uniform float gone;\nvec3 along(vec3 p) { p.z += gone - lap * ' + LAP.toFixed(1) + '; return p; }\n';
      function solids() {
        var parts = [], n3 = new THREE.Vector3(), col = new THREE.Color(), cool = pal.rideSky.clone().lerp(pal.rideInk, 0.55);
        function put(g, c, top) {   // its light and shade go into its colors; top: a second color, toward the light
          g = g.index ? g.toNonIndexed() : g; var p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count * 3);
          for (var i = 0; i < p.count; i++) { var l = clamp(n3.fromBufferAttribute(n, i).dot(SUN) * 0.62 + 0.42, 0, 1); col.copy(c).lerp(cool, 0.5 * (1 - l)).multiplyScalar(0.72 + 0.34 * l); if (top) col.lerp(top, 0.55 * l * l); col.toArray(a, i * 3); }
          var q = new THREE.BufferGeometry(); q.setAttribute('position', p); q.setAttribute('tone', new THREE.BufferAttribute(a, 3)); parts.push(q);
        }
        function box(w, h, l, x, y, d, c) { put(new THREE.BoxGeometry(w, h, l).translate(x, y, -d), c); }
        function lump(x, y, d, rx, ry, seed, c, top) {
          var g = new THREE.IcosahedronGeometry(1, rx > 1.6 ? 2 : 1), p = g.attributes.position, v = new THREE.Vector3();
          for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var r = 1 + 0.1 * Math.sin(v.x * 5 + seed) + 0.09 * Math.sin(v.y * 6 + seed * 2) + 0.09 * Math.sin(v.z * 5.5 + seed * 3); p.setXYZ(i, v.x * r, v.y * r, v.z * r); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); }
          g.scale(rx, ry, rx); g.translate(x, y, -d); put(g, c, top);
        }
        things.poles.forEach(function (q) {
          put(new THREE.CylinderGeometry(0.1, 0.15, 7.6, 8).translate(q[0], 3.8, -q[1]), pal.rideWood); box(1.9, 0.13, 0.12, q[0], 6.95, q[1], pal.rideWood);
          [-0.8, 0.8].forEach(function (s) { put(new THREE.CylinderGeometry(0.055, 0.07, 0.2, 8).translate(q[0] + s, 7.1, -q[1]), pal.rideWall); });
        });
        things.posts.forEach(function (q) { box(0.15, 1.25, 0.15, q[0], 0.62, q[1], pal.rideWood.clone().lerp(pal.rideGrass, 0.25)); });
        things.trees.forEach(function (q, i) {
          var h = q[2], leaf = i % 3 ? pal.rideLeaf : pal.rideLeaf.clone().lerp(pal.rideGrassDeep, 0.5);
          put(new THREE.CylinderGeometry(h * 0.022, h * 0.034, h * 0.42, 7).translate(q[0], h * 0.21, -q[1]), pal.rideWood);
          if (q[3]) { lump(q[0], h * 0.56, q[1], h * 0.13, h * 0.44, i, leaf, pal.rideLeafPale); return; }
          lump(q[0], h * 0.62, q[1], h * 0.3, h * 0.29, i, leaf, pal.rideLeafPale);
          if (Math.abs(q[0]) < 100) { lump(q[0] - h * 0.2, h * 0.5, q[1] + h * 0.1, h * 0.2, h * 0.18, i + 2, leaf, pal.rideLeafPale); lump(q[0] + h * 0.19, h * 0.54, q[1] - h * 0.12, h * 0.21, h * 0.2, i + 5, leaf, pal.rideLeafPale); }
        });
        things.bushes.forEach(function (q, i) { lump(q[0], q[2] * 0.42, q[1], q[2], q[2] * 0.72, i, pal.rideLeaf.clone().lerp(pal.rideGrass, 0.35), pal.rideLeafPale); });
        things.houses.forEach(function (q) {
          var x = q[0], d = q[1], w = q[2], l = q[3], h = q[4], barn = q[5], wall = barn ? pal.rideRoof : pal.rideWall, roof = barn ? pal.rideWood : pal.rideRoof, up = w * 0.42;
          box(w, h, l, x, h / 2, d, wall);
          var s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, up); s.closePath(); put(new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }).translate(x, h, -d - l / 2), wall);
          var t = new THREE.Shape(), e = 0.5; t.moveTo(-w / 2 - e, -e * 0.84); t.lineTo(0, up); t.lineTo(w / 2 + e, -e * 0.84); t.lineTo(w / 2 + e, -e * 0.84 + 0.3); t.lineTo(0, up + 0.36); t.lineTo(-w / 2 - e, -e * 0.84 + 0.3); t.closePath(); put(new THREE.ExtrudeGeometry(t, { depth: l + 0.9, bevelEnabled: false }).translate(x, h, -d - l / 2 - 0.45), roof);
          var near = x > 0 ? -1 : 1, front = d - l / 2 - 0.03, side = x + near * (w / 2 + 0.03), ink = pal.rideInk.clone().lerp(pal.rideSky, 0.18);
          if (barn) { box(2.8, 3, 0.1, x, 1.5, front, pal.rideWall); box(2.4, 2.8, 0.14, x, 1.4, front, pal.rideWood); }
          else { box(1.1, 2.1, 0.1, x + 0.4, 1.05, front, pal.rideWood); [[-2.1, 1.7]].forEach(function (o) { box(1, 1.1, 0.1, x + o[0], o[1], front, ink); }); [-3, 0, 3].forEach(function (o) { box(0.1, 1.1, 1.1, side, 1.7, d + o, ink); }); box(0.8, 1.7, 0.8, x + w * 0.2, h + up * 0.9, d + l * 0.22, pal.rideRoof); }
        });
        things.bales.forEach(function (q, i) { put(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 16).rotateZ(Math.PI / 2).rotateY(i * 0.7).translate(q[0], 0.72, -q[1]), pal.rideWheat.clone().lerp(pal.rideSoil, 0.2), pal.rideWheat); });
        return THREE.mergeGeometries(parts, false);
      }
      add(laid(solids()), shader('solids', {}, ALONG + 'attribute vec3 tone; varying vec3 vTone; varying float vFar;\nvoid main() { vTone = tone; vec4 q = modelViewMatrix * vec4(along(position), 1.0); vFar = -q.z; gl_Position = projectionMatrix * q; }',
        'uniform vec3 haze; varying vec3 vTone; varying float vFar;\n' + HAZY + 'void main() { gl_FragColor = vec4(mix(vTone, haze, hazy(vFar)), 1.0);\n#include <colorspace_fragment>\n}'), 'solids');
      // thin things that run along the track, as ribbons turned to the eye: never thinner than a pixel, but fainter instead
      (function () {
        var pos = [], way = [], wide = [], tone = [];
        function ribbon(pts, w, c) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; [[a, 1], [b, 1], [a, -1], [a, -1], [b, 1], [b, -1]].forEach(function (q) { pos.push(q[0][0], q[0][1], q[0][2]); way.push(t[0], t[1], t[2]); wide.push(q[1] * w); tone.push(c.r, c.g, c.b); }); } }
        [-0.8, 0.8].forEach(function (s) { things.poles.forEach(function (p) { var pts = []; for (var i = 0; i <= 14; i++) { var k = i / 14; pts.push([p[0] + s, 7.2 - 4 * 0.75 * k * (1 - k), -(p[1] + 42 * k)]); } ribbon(pts, 0.035, pal.rideInk); }); });
        [0.55, 1.05].forEach(function (y) { var pts = []; for (var d = 0; d <= LAP; d += 10.5) pts.push([-5.2 + 0.09, y, -d]); ribbon(pts, 0.07, pal.rideWood.clone().lerp(pal.rideGrass, 0.15)); });
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(way, 3)); g.setAttribute('wide', new THREE.Float32BufferAttribute(wide, 1)); g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 3));
        add(laid(g), shader('wires', {}, ALONG + 'attribute vec3 way, tone; attribute float wide; uniform float px; varying vec4 vTone; varying float vFar;\nvoid main() { vec3 p = (modelViewMatrix * vec4(along(position), 1.0)).xyz; vec3 n = normalize(cross(way, p)); vFar = -p.z; float w = max(abs(wide), 1.2 * px * max(vFar, 0.1)); vTone = vec4(tone, abs(wide) / w); gl_Position = projectionMatrix * vec4(p + n * sign(wide) * w * 0.5, 1.0); }',
          'uniform vec3 haze; varying vec4 vTone; varying float vFar;\n' + HAZY + 'void main() { gl_FragColor = vec4(mix(vTone.rgb, haze, hazy(vFar)), vTone.a);\n#include <colorspace_fragment>\n}', { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'wires', 1);
      })();

      /* ---------- The cover, the driver's desk and the gauge, flat before the camera; and the arrows ---------- */
      var FLAT = { transparent: true, depthTest: false, depthWrite: false };
      var veil = { sides: { value: 0 }, mid: { value: 0 }, dim: { value: 0 }, foot: { value: 0.3 }, tone: { value: pal.rideCover }, desk: { value: pal.rideDesk }, edge: { value: pal.rideRail } };
      add(new THREE.PlaneGeometry(6 * OUT, 6 * OUT).translate(0, EYE, -OUT), shader('cover', veil, 'varying vec2 vT;\nvoid main() { vT = (position.xy - vec2(0.0, ' + EYE.toFixed(2) + ')) / ' + OUT.toFixed(1) + '; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        'uniform float sides, mid, dim, foot; uniform vec3 tone, desk, edge; varying vec2 vT;\nvoid main() { vec2 q = abs(vT) - vec2(' + (WINDOW.x - WINDOW.round) + ', ' + (WINDOW.y - WINDOW.round) + '); float s = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ' + WINDOW.round + ', w = fwidth(vT.x);\n' +
        ' float inn = clamp(0.5 - s / w, 0.0, 1.0); float a = max(inn * mid, (1.0 - inn) * sides); vec3 c = tone;\n' +
        ' float d = foot * (-1.0 + 0.13 - 0.05 * vT.x * vT.x / (foot * foot)) - vT.y; float on = clamp(d / w + 0.5, 0.0, 1.0); c = mix(c, mix(desk, edge, 0.3 * clamp(1.0 - abs(d - 2.0 * w) / w, 0.0, 1.0)), on); a = max(a, on);\n' +
        ' c = mix(c, tone, dim); a = max(a, dim); gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}', FLAT), 'cover', 6);
      var dialC = canvas(320, 320, function () {}), dialT = texture(dialC), dial = add(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial(Object.assign({ map: dialT, toneMapped: false, fog: false }, FLAT)), 'gauge', 7), reads = -1;
      function gauge(v) {
        if (v === reads) return; reads = v;
        var g = dialC.getContext('2d'), i, a; function turn(m) { return (-225 + 270 * m / 80) * Math.PI / 180; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 320); g.translate(160, 160);
        g.fillStyle = css(pal.rideWood); g.beginPath(); g.arc(0, 0, 156, 0, 7); g.fill(); g.fillStyle = css(pal.rideDial); g.beginPath(); g.arc(0, 0, 141, 0, 7); g.fill();
        g.strokeStyle = g.fillStyle = css(pal.rideInk); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 34px Lato, sans-serif';
        for (i = 0; i <= 80; i += 5) { a = turn(i); g.lineWidth = i % 20 ? 4 : 8; g.beginPath(); g.moveTo(Math.cos(a) * 130, Math.sin(a) * 130); g.lineTo(Math.cos(a) * (i % 20 ? 117 : 108), Math.sin(a) * (i % 20 ? 117 : 108)); g.stroke(); if (i % 20 === 0) g.fillText(String(i), Math.cos(a) * 86, Math.sin(a) * 86); }
        g.font = '700 54px Lato, sans-serif'; g.fillText(String(v), 0, 74); g.font = '700 26px Lato, sans-serif'; g.fillText('mph', 0, 110);
        a = turn(v); g.strokeStyle = css(pal.rideNeedle); g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(-Math.cos(a) * 24, -Math.sin(a) * 24); g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); g.fillStyle = css(pal.rideInk); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
        dialT.needsUpdate = true;
      }
      var lid = add(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial(Object.assign({ map: texture(canvas(320, 320, function (g) {
        g.translate(160, 160); [[157, pal.rideWood], [141, pal.rideDesk.clone().lerp(pal.rideWood, 0.5)], [20, pal.rideWood]].forEach(function (c) { g.fillStyle = css(c[1]); g.beginPath(); g.arc(0, 0, c[0], 0, 7); g.fill(); });
      })), toneMapped: false, fog: false }, FLAT)), 'lid', 8);
      // each from where a point is now to where it would be a second later: x and height of the point, and how far off it is
      var RAYS = [[-5.2, 0.1], [4.6, 0], [6.4, 6.6], [-11, 7.6], [-14, 2.9], [15, 2.9]], AT = [25, 52, 110, 240], shown = [];
      var arrow = add(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, toneMapped: false, fog: false }, FLAT)), 'arrows', 5); arrow.visible = false;
      function arrows(size) {   // size: the shaft's half width, as a tangent
        var pos = [], col = []; shown = [];
        function shape(a, b, w, c) {   // a shaft and a head from a to b, w wide; a spot where it's too short for one
          var L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], head = Math.min(L * 0.6, w * 4.2), hw = Math.min(w * 2.6, head * 0.75), sw = Math.min(w, hw * 0.45);
          function p(k, s) { pos.push((a[0] + u[0] * k + n[0] * s) * OUT, EYE + (a[1] + u[1] * k + n[1] * s) * OUT, -OUT); col.push(c.r, c.g, c.b); }
          p(0, -sw); p(L - head, -sw); p(L - head, sw); p(0, -sw); p(L - head, sw); p(0, sw); p(L - head, -hw); p(L, 0); p(L - head, hw);
        }
        [1, 0].forEach(function (under) { RAYS.forEach(function (q) { AT.forEach(function (d) {
          var a = [q[0] / d, (q[1] - EYE) / d], b = [q[0] / (d - SPEED), (q[1] - EYE) / (d - SPEED)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = size * 0.55;
          if (!under) shown.push({ x: q[0], y: q[1], d: d, from: a, to: b });
          if (under) { var u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; shape([a[0] - u[0] * e, a[1] - u[1] * e], [b[0] + u[0] * e * 2.2, b[1] + u[1] * e * 2.2], size + e, pal.rideInk); } else shape(a, b, size, pal.rideCloud);
        }); }); });
        arrow.geometry.dispose(); arrow.geometry = new THREE.BufferGeometry(); arrow.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); arrow.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      }

      /* ---------- Riding ---------- */
      var UI = window.APPSYCH_UI, riding = false, going = 0, dim = 0, cover = 'all', ui = {}, gone = 0, far = 0, view = null;   // going: 1 while it's dark before the ride; gone: metres into the lap; far: in all since the exhibit was opened
      function still() { return sctx.reduced(); }
      function stop() { if (!riding && !going) return; riding = false; going = 0; read(); }
      function start() { if (riding || going || still()) return; going = 1; read(); }
      function press() { if (riding || going) stop(); else start(); }
      function choose(id) { cover = id; read(); }
      var asking = false, begun = false, asked = false, told = null, t = 0, last = '';   // asking: the first ride is on; begun: its card has been read; told: seconds since the answer; t: seconds ridden with something covered; last: the line at the top
      function words() {
        if (still()) return 'The arrows show how far each part would move in a second.';
        return riding || going || asking ? '' : 'Riding forward can make some people queasy. You can stop at any time.';
      }
      function say(text) { if (text !== last) { last = text; sctx.line(text); } }
      function read() {
        gauge(riding || still() || asking ? MPH : 0); arrow.visible = still(); uni.blur.value = riding ? TIES.sum * TIES.every : 0;
        if (!ui.go) return;
        if (begun && told == null) say(asked ? '' : words());
        ui.go.disabled = still(); var w = riding || going ? 'Stop' : 'Start'; if (ui.go.textContent !== w) ui.go.textContent = w;
        ui.set.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cover === cover ? 'true' : 'false'); });
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { told = 0; sctx.rest(true); cover = 'all'; say(''); },
        say: sctx.announce
      });
      function mode(on) { asking = on; kL = on ? 1 : 0; ui.guide.hidden = !on; ui.free.hidden = on; sctx.guide(on); if (on) guide.start(); read(); }
      function run(dt) {
        if (!riding && !going && !still()) { if (!asked) { t = 0; cover = 'sides'; } start(); }   // (also after something has stopped it)
        if (told != null) {
          var was = told; told += dt;
          if (told > TOLD.clear) kL = Math.max(0, 1 - (told - TOLD.clear) / TOLD.lid);
          if (was < TOLD.clear + TOLD.lid / 2 && told >= TOLD.clear + TOLD.lid / 2) say('The gauge read ' + MPH + ' miles an hour the whole time.');
          if (told >= TOLD.end) { told = null; asked = false; mode(false); sctx.finish(); }
        } else if (!asked) {
          if (still()) { if (cover === 'all') cover = 'sides'; t += dt; } else if (riding) t += dt;
          if (t >= PART) cover = 'middle';
          if (t >= 2 * PART) { asked = true; read(); sctx.rest(false); guide.next(); }
        }
      }
      function toward(v, to, by) { return v < to ? Math.min(to, v + by) : Math.max(to, v - by); }
      var kS = 0, kM = 0, kL = 0;   // how much is covered: the sides, the middle, the gauge
      function show() { veil.sides.value = ease(kS); veil.mid.value = ease(kM); veil.dim.value = ease(dim); uni.gone.value = gone; lid.material.opacity = ease(kL); lid.visible = kL > 0; }
      if (UI && UI.pause) UI.pause.onChange(function (on) { if (on) stop(); });
      read(); show();

      return {
        update: function (dt) {
          if (!begun) { begun = true; if (asking) sctx.rest(true); read(); }
          if (asking) run(dt);
          if (still() && (riding || going)) stop();
          if (still() !== arrow.visible) read();
          var s = cover === 'sides' ? 1 : 0, m = cover === 'middle' ? 1 : 0, by = still() ? 1 : dt / COVER; kS = toward(kS, s, by); kM = toward(kM, m, by);
          if (going) { dim = Math.min(1, dim + dt / DARK[0]); if (dim === 1) { going = 0; riding = true; if (asking && !asked) { kS = 1; kM = 0; } read(); } }
          else { dim = Math.max(0, dim - dt / DARK[1]); if (riding) { gone = (gone + SPEED * dt) % LAP; far += SPEED * dt; } }
          show();
        },
        // the vanishing point in the middle of the picture above the view bar; the gauge at its foot
        camera: function (id, out) {
          var a = out.aspect / out.share, side = Math.min(LENS.side, LENS.tall * a), tall = side / a; out.fov = 2 * Math.atan(tall / out.share) * 180 / Math.PI;
          var key = [side.toFixed(4), tall.toFixed(4), sctx.quality].join(), E = document.getElementById('view'), h = E ? E.clientHeight : 600; if (key === view) return; view = key;
          uni.px.value = 2 * tall / out.share / h; veil.foot.value = tall;
          var r = clamp(46 * uni.px.value, 0.17 * tall, 0.24 * tall); dial.scale.set(r * OUT, r * OUT, 1); dial.position.set(0, EYE + (r * 1.12 - tall) * OUT, -OUT); lid.scale.copy(dial.scale); lid.position.copy(dial.position);
          arrows(2.6 * uni.px.value);
        },
        controls: function (el) {
          ui = { set: [] };
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          var seg = document.createElement('div'); seg.className = 'segmented ride-cover'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'What’s covered');
          [['all', 'Show all'], ['sides', 'Cover the sides'], ['middle', 'Cover the middle']].forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.dataset.cover = c[0]; b.textContent = c[1]; b.addEventListener('click', function () { choose(c[0]); }); ui.set.push(b); seg.appendChild(b); });
          ui.go = document.createElement('button'); ui.go.type = 'button'; ui.go.className = 'btn'; ui.go.addEventListener('click', press);
          ui.free.appendChild(seg); ui.free.appendChild(ui.go); el.appendChild(ui.guide); el.appendChild(ui.free);
          begun = asked = false; told = null; t = 0; last = '';
          mode(!sctx.guided()); show();
        },
        key: function (code) {
          var m = /^(?:Digit|Numpad)([1-3])$/.exec(code);
          if (m) { choose(['all', 'sides', 'middle'][m[1] - 1]); return true; }
          if (code === 'Space') { press(); return true; }
          return false;
        },
        leave: function () { asking = begun = asked = false; told = null; t = kL = 0; last = ''; riding = false; going = 0; ui = {}; cover = 'all'; dim = kS = kM = 0; far = 0; read(); show(); },
        // for scripted checks: its state; to(m) puts the train m metres into the lap
        to: function (m) { gone = m % LAP; show(); },
        debug: function () { return { riding: riding, going: going, dim: dim, gone: gone, far: far, cover: cover, sides: kS, middle: kM, gauge: reads, arrows: arrow.visible, shown: shown, blur: uni.blur.value, SPEED: SPEED, MPH: MPH, LAP: LAP, EYE: EYE, window: WINDOW, tall: veil.foot.value, ties: TIES, dial: dial.position.toArray(), lid: kL, asking: asking, asked: asked, told: told, t: t, PART: PART, TOLD: TOLD }; }
      };
    }
  });
})();
