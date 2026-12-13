/* Digital Hall of Illusions — the page: WebGL check, loading screen, renderer, lights and sky,
   the quality setting, building the registered rooms and exhibits (registry.js) with the kit
   (kit.js) and their collision shapes (collision.js), the warp stones, the character (its model
   in traveler.js) and its controller, the follow camera, the fox (its model in fox.js) following
   your footsteps, the exhibits (rings, the prompt, the jump into a pedestal's own space, the
   locked camera of a full-size one, See it / Reveal it views, the placard), puzzles (pieces
   picked by pointer and Tab, find-the-spot, solving), moon shards (rising, taking them, the
   counter) and the moon circle (moon.js), talking to the fox (its speech bubble, the directory
   in directory.js, warping), passages that carry you (ROOM carry: the twisting hall) and the
   reduced-motion skips through them (ROOM skips), the sun's shadow box (following the camera
   once the rooms outgrow it), the draw loop, and ?dev.

   Test options (listed here and in the plan):
     ?dev   readout (frame time, draw calls, triangles, size, quality, camera, where you are,
            "up", speed, the fox, lamps lit, collision shapes, registry problems), the registry's
            problems in the console, C shows the collision shapes, V switches to a free camera
            and back (W A S D or ↑ ↓ to fly, ← → to turn, Q / E down and up, Shift faster), Home
            puts you back at the start, and window.__museum for scripted checks and screenshots:
            .view(x, y, z, yawDeg, pitchDeg) (free camera there), .follow() (back to the
            character), .place(x, y, z, facingDeg), .warp(id), .tick(seconds, keyCodes, dt)
            (steps the game with keys held, e.g. ["KeyW"]), .cam(yawDeg, pitchDeg, zoom),
            .motion(reduced: true / false / null for the device's setting), .loop(on), .render(),
            .state(), .problems(), .quality("low"), .shapes(on), .probe(x, y, z),
            .map(x0, z0, x1, z1, step, y); exhibits and the fox: .act() (what E does now),
            .enter(exhibitId) (from its ring), .leave(), .show(viewId), .placard(), .fox() (the
            speech bubble), .directory(), .go(warpId) (warp with the fade); puzzles and shards:
            .solve(exhibitId) (as if the player solved it), .piece(i) (the keyboard on piece i of
            the open exhibit, -1 none), state().puzzles and state().shards
            The test exhibits (exhibits/test.js) register only with ?dev.
     ?still (with ?dev) no draw loop: nothing moves until a script calls .tick() and .render()
     ?tails=<n> (with ?dev) the fox with n tails, 1 to 9, to compare (fox.js's TAILS is the default)
   No player-facing randomness, so no ?seed (the scenery uses a fixed seed: registry.js rng; the
   Traveler's blinks and the fox's motes use Math.random, which changes nothing that matters).
   Drawing: once the museum is built, a frame is drawn every animation frame (something always
   moves: the character breathes, the fox's glow pulses), except while the page is covered
   (APPSYCH_UI.pause: a popover, a dialog, a hidden tab), when the loop stops and keys are let
   go. A quality change draws one frame behind the settings popover, so the change shows. */
(function () {
  'use strict';
  var UI = window.APPSYCH_UI, M = window.APPSYCH_MUSEUM;
  var params = new URLSearchParams(location.search);
  var DEV = params.has('dev');
  var STILL = DEV && params.has('still');
  var TAILS = DEV && params.has('tails') ? parseInt(params.get('tails'), 10) || null : null;
  var PIXEL_RATIO = { high: 1.5, low: 1 };   // caps
  var HEMI = { high: 0.95, low: 1.15 };      // Low has no sun, so the sky light makes up for it
  var SUN = 3.4;
  var LAMP_SLOTS = 4;         // real lights for the lamps nearest the camera (a fixed number: no shader recompiles)
  var SHADOW_MAX = 90;        // the sun's shadow box grows to fit the rooms, up to this size (m); past it, it follows the camera
  var SCENERY_SEED = 7;
  var QUALITY_KEY = 'illusion-museum.quality';
  // the character and the camera (your playtest of Prototype v5; plan, Character, camera and controls)
  var MOVE = { walk: 1.9, run: 5.2 };                 // m/s; running is the default, Shift walks
  var CAM = { dist: 5.0, height: 1.55, pitch: 16, fov: 55, zoomMin: 0.45, zoomMax: 1.7, hideBelow: 0.7, followAfter: 1.2 };
  var BODY = { radius: 0.3, spheres: [0.65, 1.35], stepUp: 0.45, snap: 0.4, gravity: 20 };
  var FOX = { gap: 1.8, side: 0.75, blinkAfter: 9, talk: 1.4, faceCos: 0.34, stay: 2.6 };   // talk: within 1.4 m and facing it (within 70°); a seated fox stays while you're within stay m
  var RING = { r: 0.75, dy: 1.2 };   // in a ring: within r of its centre on the floor (and dy of its height)
  var TIME = { lean: 0.65, fadeOut: 0.3, fadeIn: 0.35, glide: 0.9, view: 0.8, cut: 0.2 };   // seconds: the jump in, fades, glides
  // moon shards: hover this high (m), taken within take m on the floor (E within prompt m); rise and fly-to-you seconds
  var SHARD = { hover: 1.25, pedestalHover: 1.4, take: 0.55, prompt: 1.5, rise: 2.4, fly: 0.35 };
  var SHARDS_NEEDED = 9;      // the moon circle's notches (moon.js, MOON.NOTCHES); placing fills one every fillGap s
  var FILL_GAP = 0.3;
  var D2R = Math.PI / 180;

  function $(id) { return document.getElementById(id); }
  var stage = $('stage'), canvas = $('view');

  function show(id) {
    ['loading', 'noGl', 'failed'].forEach(function (m) { $(m).hidden = m !== id; });
    $('stageHint').hidden = id === 'noGl' || id === 'failed';
  }
  var failed = false;
  function fail(title, text) {
    failed = true;
    $('failTitle').textContent = title;
    $('failText').textContent = text;
    canvas.hidden = true;
    $('joy').hidden = true;
    show('failed');
  }
  $('reloadBtn').addEventListener('click', function () { location.reload(); });

  /* ---------- Can this device draw it? ---------- */
  if (!window.THREE || !M || !M.collision || !M.kit || !M.traveler || !M.fox || !M.moon || !M.directory) {
    fail('The museum didn’t load', 'Part of this activity didn’t download. Check your connection and reload the page.');
    return;
  }
  var THREE = window.THREE, V3 = THREE.Vector3, Q = THREE.Quaternion;
  function hasWebGL2() {
    try { var c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); }
    catch (e) { return false; }
  }
  if (!hasWebGL2()) { show('noGl'); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: DEV });
  } catch (e) { show('noGl'); return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.type = THREE.PCFShadowMap;   // r187 dropped PCFSoftShadowMap

  /* ---------- Art palette: style.css's --art-* colors, read once ---------- */
  var PAL_NAMES = ['stone', 'stone-dark', 'column', 'floor-a', 'floor-b', 'grout', 'moss', 'grass', 'grass-deep',
    'sky-top', 'sky-horizon', 'sky-light', 'sun', 'haze', 'bounce', 'shaft', 'glow', 'lamp', 'warp',
    'robe', 'robe-cape', 'robe-gold', 'robe-key', 'robe-line', 'robe-fold-dark', 'robe-fold-light', 'robe-motif',
    'legs', 'hood-shade', 'eyes', 'fox-core', 'fox-rim', 'fox-eye', 'fox-glow', 'ring', 'gallery', 'moon', 'moon-glow', 'beam',
    'plaster', 'mask-stand', 'mask-key', 'mask-fill', 'mask-ground', 'tube-floor', 'tube-a', 'tube-ceil', 'tube-b',
    'ames-wall', 'ames-trim', 'ames-ceil', 'ames-tile-a', 'ames-tile-b', 'ames-window', 'ames-statue'];
  var pal = {};
  (function () {
    var cs = getComputedStyle(document.documentElement);
    PAL_NAMES.forEach(function (n) {
      var key = n.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      pal[key] = new THREE.Color(cs.getPropertyValue('--art-' + n).trim() || '#ff00ff');
    });
  })();

  /* ---------- Quality (the title bar's settings; saved on this device) ---------- */
  var quality = UI && UI.store ? UI.store.get(QUALITY_KEY, 'high') : 'high';
  if (quality !== 'high' && quality !== 'low') quality = 'high';

  /* ---------- Reduced motion ---------- */
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var motionOverride = null;   // ?dev: __museum.motion()
  function reducedMotion() { return motionOverride != null ? motionOverride : !!(motionQuery && motionQuery.matches); }

  /* ---------- Scene, sky and light ---------- */
  var scene = new THREE.Scene();
  scene.background = pal.skyHorizon.clone();
  scene.fog = new THREE.Fog(pal.haze, 32, 115);

  var sunDir = new V3(0.6, 0.66, -0.45).normalize();   // toward the sun; the hub aims it through the dome
  var sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { top: { value: pal.skyTop }, horizon: { value: pal.skyHorizon }, sunDir: { value: sunDir }, sunCol: { value: pal.sun } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vDir;' +
      'void main(){ float h = clamp(vDir.y,0.0,1.0); vec3 c = mix(horizon, top, pow(h,0.55));' +
      ' float s = max(dot(normalize(vDir), normalize(sunDir)),0.0); c += sunCol * (pow(s,600.0)*2.0 + pow(s,12.0)*0.35);' +
      ' gl_FragColor = vec4(c,1.0); }'
  }));
  sky.renderOrder = -1;
  scene.add(sky);

  // the sky light points along the player's "up" (set each frame), so a place upside down is lit like any other
  var hemi = new THREE.HemisphereLight(pal.skyLight, pal.bounce, HEMI[quality]);
  var sun = new THREE.DirectionalLight(pal.sun, SUN);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  hemi.layers.enable(1); sun.layers.enable(1);   // they light an exhibit's own view too (alone views: layer 1)
  function aimSun(dir, target) {
    sunDir.copy(dir).normalize();
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(sunDir, 80);
  }
  aimSun(sunDir, new V3());

  // Lamps: rooms register them (ctx.lamp); the nearest few get one of a fixed set of real lights
  var lamps = [], lampLights = [], lampsLit = 0;
  for (var li = 0; li < LAMP_SLOTS; li++) {
    var pl = new THREE.PointLight(pal.lamp, 0, 10, 1.6);
    pl.layers.enable(1);
    lampLights.push(pl); scene.add(pl);
  }
  var _lp = new V3();
  function byDistance(a, b) { return a.d - b.d; }
  function updateLamps(eye) {
    lamps.forEach(function (l) { l.d = _lp.fromArray(l.at).distanceTo(eye); });
    var near = lamps.filter(function (l) { return l.d < l.range + 26; }).sort(byDistance);
    lampsLit = Math.min(LAMP_SLOTS, near.length);
    lampLights.forEach(function (light, i) {
      var l = near[i];
      if (!l) { light.intensity = 0; return; }
      light.position.fromArray(l.at);
      light.color.copy(l.color);
      light.distance = l.range;
      light.intensity = l.power * Math.min(1, (l.range + 26 - l.d) / 8);   // fades out before it's dropped
    });
  }

  var camera = new THREE.PerspectiveCamera(CAM.fov, 1, 0.05, 600);

  /* ---------- The kit, the collision world and "up" for each place ---------- */
  var kit = M.kit.create(THREE, pal);
  var world = new M.collision.World();
  var WORLD_UP = new V3(0, 1, 0);
  var upRooms = [];             // built rooms with an up() (registry.js, ROOM)
  function upAt(p, out) {
    for (var i = 0; i < upRooms.length; i++) if (upRooms[i].up(p, out)) return out.normalize();
    return out.copy(WORLD_UP);
  }
  // which room a point is in, from the rooms' floor outlines (the readout; later, saved progress)
  function inPoly(x, z, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  function roomAt(p) {
    var rs = M.rooms();
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      if (r._bad || !r.outline || r.kind === 'passage') continue;
      for (var k = 0; k < r.outline.length; k++) if (inPoly(p.x, p.z, r.outline[k])) return r;
    }
    return null;
  }

  /* ---------- The character (traveler.js) and its controller ---------- */
  var traveler = M.traveler.create(THREE, pal);
  scene.add(traveler.root);
  var ctl = {
    pos: new V3(), vel: new V3(), vUp: 0, grounded: true, heading: 0, speed: 0,
    up: new V3(0, 1, 0), upS: new V3(0, 1, 0), frameQ: new Q(), visOff: 0, vis: new V3()
  };
  // yaw: radians, + turns left (counter-clockwise from above); 0 faces north. pitch: + looks down from above
  var cam = { yaw: 0, pitch: CAM.pitch * D2R, dist: CAM.dist, cur: CAM.dist, zoom: 1, lastManual: -10, pos: new V3(), look: new V3(), tgt: [0, 0], oy: 0, op: 0 };
  var trail = [];   // the character's footsteps, for the fox to follow
  var clock = 0;
  var _wish = new V3(), _fwd = new V3(), _right = new V3(), _push = new V3(), _sp = new V3(), _o = new V3(), _down = new V3(), _q1 = new Q(), _u2 = new V3(), _t = new V3();

  function frameAxes(yaw, fwd, right) {
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)).applyQuaternion(ctl.frameQ);
    right.set(Math.cos(yaw), 0, -Math.sin(yaw)).applyQuaternion(ctl.frameQ);
  }
  // put the character (and the fox beside it) at p, facing a compass bearing; the frame is set
  // directly from "up" there (a half turn has no single smallest rotation, so it rolls about the
  // way you face)
  function placeAt(p, facingDeg) {
    var yaw = -(facingDeg || 0) * D2R;
    ctl.pos.copy(p); ctl.vel.set(0, 0, 0); ctl.vUp = 0; ctl.grounded = true; ctl.visOff = 0; ctl.speed = 0;
    upAt(ctl.pos, ctl.up); ctl.upS.copy(ctl.up);
    if (ctl.up.y < -0.999) ctl.frameQ.setFromAxisAngle(new V3(-Math.sin(yaw), 0, -Math.cos(yaw)), Math.PI);
    else ctl.frameQ.setFromUnitVectors(WORLD_UP, ctl.up);
    ctl.vis.copy(ctl.pos);
    ctl.heading = yaw; cam.yaw = yaw; cam.pitch = CAM.pitch * D2R; cam.cur = 99; cam.tgt = [0, 0]; cam.oy = cam.op = 0;   // the camera starts as far back as there's room
    trail.length = 0; trail.push(ctl.pos.clone());
    frameAxes(yaw, _fwd, _right);
    fox.pos.copy(ctl.pos).addScaledVector(_right, -0.9).addScaledVector(_fwd, -0.4);   // on the left: the start's warp stone is on the right
    fox.heading = yaw; fox.vel.set(0, 0, 0); fox.blink = 0; fox.blinkA = 1; fox.blinkTo = null; fox.sit = 0; fox.idle = 0;
    upAt(fox.pos, fox.up);
    var r = roomAt(ctl.pos);
    if (r) visited.add(r.id);
  }
  function startWarp() {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0];
    return hub && hub.warps.filter(function (x) { return x.id === hub.start; })[0];
  }
  function goToStart() {
    var w = startWarp();
    placeAt(w ? new V3().fromArray(w.at) : new V3(), w ? w.facing : 0);
  }

  /* ---------- Input: keys, mouse and touch ---------- */
  var keys = new Set();
  var joy = { id: null, x: 0, y: 0, ox: 0, oy: 0, active: false };
  var looks = new Map();
  function letGo() {
    keys.clear();
    looks.clear();
    joy.id = null; joy.active = false; joy.x = joy.y = 0;
    $('joy').hidden = true;
    canvas.classList.remove('dragging');
  }
  function inputVec() {
    if (!walking()) return { x: 0, y: 0, m: 0, run: false };   // a view, the bubble or a fade is in charge
    var x = 0, y = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1;
    if (keys.has('KeyD')) x += 1;
    if (keys.has('KeyA')) x -= 1;
    var m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; m = 1; }
    var run = !(keys.has('ShiftLeft') || keys.has('ShiftRight'));
    if (joy.active) { x = joy.x; y = joy.y; m = Math.min(1, Math.hypot(x, y)); run = m > 0.8; }
    return { x: x, y: y, m: m, run: run };
  }

  /* Passages that move you as you walk (registry.js, ROOM carry): the first that answers wins.
     "you" moves the character (its position and velocity); "all" moves the fox, its trail and
     the character's frame (so the camera) too, a jump that can't be seen. */
  var carryRooms = [], _prev = new V3(), _cm = new THREE.Matrix4(), _cq = new Q();
  function carry(prev) {
    for (var i = 0; i < carryRooms.length; i++) {
      var how = carryRooms[i].carry(prev, ctl.pos, _cm);
      if (!how) continue;
      _cq.setFromRotationMatrix(_cm);
      ctl.pos.applyMatrix4(_cm); ctl.vel.applyQuaternion(_cq);
      if (how === 'all') {
        fox.pos.applyMatrix4(_cm); fox.vel.applyQuaternion(_cq);
        if (fox.blinkTo) fox.blinkTo.applyMatrix4(_cm);
        for (var j = 0; j < trail.length; j++) trail[j].applyMatrix4(_cm);
        ctl.frameQ.premultiply(_cq); ctl.upS.applyQuaternion(_cq); ctl.up.applyQuaternion(_cq);
      }
      return how;
    }
    return false;
  }

  /* One physics step: "up" (exact for the physics, eased for the camera and the model, with the
     frame carried along so turning never jumps), the wish to move, then move, push out of walls
     (sideways only) and find the floor. */
  function stepController(dt) {
    upAt(ctl.pos, ctl.up);
    var k = 1 - Math.exp(-dt / 0.14);
    _u2.copy(ctl.upS).lerp(ctl.up, k).normalize();
    if (_u2.dot(ctl.upS) > -0.99) { _q1.setFromUnitVectors(ctl.upS, _u2); ctl.frameQ.premultiply(_q1).normalize(); ctl.upS.copy(_u2); }
    var up = ctl.up;
    // where the player wants to go, relative to the camera
    var inp = free ? { x: 0, y: 0, m: 0, run: false } : inputVec();
    frameAxes(cam.yaw, _fwd, _right);
    _wish.set(0, 0, 0).addScaledVector(_fwd, inp.y).addScaledVector(_right, inp.x);
    _wish.addScaledVector(up, -_wish.dot(up));
    var wl = _wish.length();
    var target = inp.m < 0.05 ? 0 : (joy.active ? THREE.MathUtils.lerp(MOVE.walk * 0.6, MOVE.run, Math.min(1, Math.max(0, (inp.m - 0.2) / 0.6))) : (inp.run ? MOVE.run : MOVE.walk));
    if (wl > 1e-4) _wish.multiplyScalar(target / wl);
    ctl.vel.addScaledVector(up, -ctl.vel.dot(up));
    ctl.vel.lerp(_wish, 1 - Math.exp(-dt * (ctl.grounded ? 10 : 2)));   // speed eases in and out
    ctl.speed = ctl.vel.length();
    if (wl > 1e-4) {   // turn the model toward where it's going (in the frame's own terms)
      var lx = _wish.dot(_right), ly = _wish.dot(_fwd), targetH = cam.yaw + Math.atan2(-lx, ly);
      var d = targetH - ctl.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      ctl.heading += d * Math.min(1, dt * 11);
    }
    if (!ctl.grounded) ctl.vUp = Math.max(-30, ctl.vUp - BODY.gravity * dt);
    _prev.copy(ctl.pos);
    ctl.pos.addScaledVector(ctl.vel, dt).addScaledVector(up, ctl.vUp * dt);
    carry(_prev);   // a passage that moves you as you go (the twisting hall turns you round with it)
    for (var it = 0; it < 4; it++) {
      _push.set(0, 0, 0);
      var any = false;
      for (var s = 0; s < BODY.spheres.length; s++) { _sp.copy(ctl.pos).addScaledVector(up, BODY.spheres[s]); if (world.push(_sp, BODY.radius, _push)) any = true; }
      if (!any) break;
      _push.addScaledVector(up, -_push.dot(up));
      var pl = _push.length();
      if (pl < 1e-6) break;
      ctl.pos.add(_push); _push.divideScalar(pl);
      var into = ctl.vel.dot(_push);
      if (into < 0) ctl.vel.addScaledVector(_push, -into);
    }
    _o.copy(ctl.pos).addScaledVector(up, BODY.stepUp); _down.copy(up).negate();
    var t = world.floorRay(_o, _down, BODY.stepUp + (ctl.grounded ? BODY.snap : 0));
    if (t != null && ctl.vUp <= 0) {
      var dh = BODY.stepUp - t;
      ctl.pos.addScaledVector(up, dh); ctl.visOff -= dh; ctl.vUp = 0; ctl.grounded = true;
    } else ctl.grounded = false;
    // the step snap is hidden by an offset that eases the model and the camera back in about 0.1 s
    ctl.visOff = Math.max(-0.5, Math.min(0.5, ctl.visOff)) * Math.exp(-dt * 14);
    ctl.vis.copy(ctl.pos).addScaledVector(ctl.upS, ctl.visOff);
    if (ctl.pos.y < -12 || ctl.pos.y > 40) goToStart();   // a safety net: never fall forever
    // footsteps for the fox
    if (!trail.length || trail[trail.length - 1].distanceToSquared(ctl.pos) > 0.06) { trail.push(ctl.pos.clone()); if (trail.length > 400) trail.shift(); }
  }

  /* ---------- The fox (fox.js): follows your footsteps, to one side when there's room ---------- */
  var foxModel = M.fox.create(THREE, pal, { glowTex: kit.tex.glow, tails: TAILS });
  scene.add(foxModel.root);
  foxModel.extras.forEach(function (o) { scene.add(o); });
  var fox = { pos: new V3(), vel: new V3(), up: new V3(0, 1, 0), heading: 0, idle: 0, blink: 0, blinkA: 1, blinkTo: null, sit: 0, speed: 0 };
  var _ft = new V3(), _fd = new V3(), _fq = new Q(), _fu = new V3(), _fr = new V3(), _fi = new Q(), _fl = new V3();
  function stepFox(dt) {
    // a point on the trail FOX.gap metres behind the character, nudged to one side when that side is clear
    var need = FOX.gap, i = trail.length - 1;
    _ft.copy(ctl.pos);
    for (; i > 0 && need > 0; i--) {
      var seg = trail[i].distanceTo(trail[i - 1]);
      if (seg >= need) { _ft.lerpVectors(trail[i], trail[i - 1], need / seg); need = 0; break; }
      need -= seg; _ft.copy(trail[i - 1]);
    }
    upAt(_ft, _fu);
    frameAxes(ctl.heading, _fd, _fr);
    var sideOk = !world.inside(_t.copy(_ft).addScaledVector(_fr, FOX.side).addScaledVector(_fu, 0.3), 0.2) &&
      !world.inside(_t.copy(_ft).addScaledVector(_fr, FOX.side).addScaledVector(_fu, 0.6), 0.2);
    if (sideOk) _ft.addScaledVector(_fr, FOX.side);
    _fd.subVectors(_ft, fox.pos);
    var dist = _fd.length();
    if (fox.blink > 0) {   // fading out, then in beside the character (step() applies blinkA)
      fox.blink -= dt;
      fox.blinkA = Math.min(1, Math.abs(fox.blink - 0.25) / 0.25);
      if (fox.blink < 0.25 && fox.blinkTo) { fox.pos.copy(fox.blinkTo); fox.blinkTo = null; }
      if (fox.blink <= 0) { fox.blink = 0; fox.blinkA = 1; }
    } else if (dist > FOX.blinkAfter) { fox.blink = 0.5; fox.blinkTo = _ft.clone(); }
    // a seated fox stays put while you're near it, so you can turn to it and talk
    var stay = fox.sit > 0.5 && fox.pos.distanceTo(ctl.pos) < FOX.stay && fox.blink === 0;
    var want = dist < 0.25 || stay ? 0 : Math.min(MOVE.run * 1.25, dist * 2.6);
    _fd.normalize().multiplyScalar(want);
    fox.vel.lerp(_fd, 1 - Math.exp(-dt * 6));
    fox.pos.addScaledVector(fox.vel, dt);
    // stay on the floor
    upAt(fox.pos, fox.up);
    _o.copy(fox.pos).addScaledVector(fox.up, 0.6); _down.copy(fox.up).negate();
    var t = world.floorRay(_o, _down, 1.4);
    if (t != null) fox.pos.copy(_o).addScaledVector(_down, t);
    fox.speed = fox.vel.length();
    // face the way it trots, or the character when it stops; sit after a moment
    _fq.setFromUnitVectors(WORLD_UP, fox.up);
    if (fox.speed > 0.3) _fl.copy(fox.vel); else _fl.subVectors(ctl.pos, fox.pos);
    _fl.applyQuaternion(_fi.copy(_fq).invert());
    if (_fl.x * _fl.x + _fl.z * _fl.z > 1e-4) {
      var d = Math.atan2(-_fl.x, -_fl.z) - fox.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      fox.heading += d * Math.min(1, dt * 8);
    }
    fox.idle = fox.speed < 0.2 ? fox.idle + dt : 0;
    fox.sit += ((fox.idle > 1.6 ? 1 : 0) - fox.sit) * Math.min(1, dt * 4);
  }

  /* ---------- The follow camera: behind the character, never through a wall ---------- */
  var _off = new V3(), _pv = new V3(), _cp = new V3(), _co = new V3();
  // how far the camera can go from the pivot in direction (yaw, pitch) before it would enter a wall
  function clearance(yaw, pitch, maxD, step, out) {
    out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(ctl.frameQ);
    for (var s = 0.25; s <= maxD; s += step) { _cp.copy(_pv).addScaledVector(out, s); if (world.inside(_cp, 0.22)) return Math.max(0.3, s - step * 1.5); }
    return maxD;
  }
  // when the space behind is tight (the spiral stair, a nook), try a few nearby angles and glide toward the roomiest
  var CANDS = [[0, 0], [0, 0.35], [0.35, 0.15], [-0.35, 0.15], [0.7, 0.3], [-0.7, 0.3], [0, 0.75], [1.1, 0.35], [-1.1, 0.35]];
  function score(c, want) { return clearance(cam.yaw + c[0], Math.min(1.3, cam.pitch + c[1]), want, 0.15, _co) - 0.45 * (Math.abs(c[0]) + Math.abs(c[1])); }
  function followPose(dt, outPos, outLook) {
    _pv.copy(ctl.vis).addScaledVector(ctl.upS, CAM.height);
    var want = Math.min(cam.dist, 2.8);
    var base = clearance(cam.yaw, cam.pitch, cam.dist, 0.15, _co);
    if (base >= want) cam.tgt = [0, 0];
    else if (dt > 0) {
      var best = null, bestS = -1e9;
      CANDS.forEach(function (c) { var sc = score(c, want); if (sc > bestS) { bestS = sc; best = c; } });
      if (bestS > score(cam.tgt || [0, 0], want) + 0.25) cam.tgt = best;   // a little stickiness, so it doesn't flip between two
    }
    var k = dt > 0 ? 1 - Math.exp(-dt * 2.2) : 1;
    cam.oy += (cam.tgt[0] - cam.oy) * k; cam.op += (cam.tgt[1] - cam.op) * k;
    var yaw = cam.yaw + cam.oy, pitch = Math.min(1.3, cam.pitch + cam.op);
    var hit = clearance(yaw, pitch, cam.dist, 0.08, _off);
    cam.cur = hit < cam.cur ? hit : cam.cur + (hit - cam.cur) * (1 - Math.exp(-dt * 2.5));   // in at once, out gently
    outPos.copy(_pv).addScaledVector(_off, cam.cur);
    outLook.copy(_pv);
  }
  function stepCamera(dt) {
    var turn = 0;
    if (walking() && keys.has('ArrowLeft')) turn += 1;
    if (walking() && keys.has('ArrowRight')) turn -= 1;
    if (turn) { cam.yaw += turn * 2.2 * dt; cam.lastManual = clock; }
    // swing in behind the character while it walks, unless the player turned the camera lately
    if (ctl.speed > 0.5 && clock - cam.lastManual > CAM.followAfter) {
      var d = ctl.heading - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 2.3) cam.yaw += d * (1 - Math.exp(-dt * 1.1 * ctl.speed / MOVE.run));
    }
    cam.dist = CAM.dist * cam.zoom;
    followPose(dt, cam.pos, cam.look);
    camera.position.copy(cam.pos); camera.up.copy(ctl.upS); camera.lookAt(cam.look);
    if (camera.fov !== CAM.fov) { camera.fov = CAM.fov; camera.updateProjectionMatrix(); }
  }
  // the follow camera's pose with no easing (where leaving a full-size exhibit glides back to)
  function followTarget(out) {
    cam.dist = CAM.dist * cam.zoom; cam.cur = 99; cam.tgt = [0, 0]; cam.oy = cam.op = 0;
    followPose(0, out.eye, out.look);
    out.fov = CAM.fov; out.up.copy(ctl.upS);
    return out;
  }

  /* ---------- Exhibits: rings, the prompt, and viewing one (See it, Reveal it, Explain it) ----------
     mode is "walk", or "view" while an exhibit is open. A transition (seq) runs the jump into a
     pedestal (lean toward the model and fade, then its own space fades in), the glide to a
     full-size exhibit's eye point, leaving, and warping; while one runs nothing else acts. */
  var shows = [];            // built exhibits: { def, kind, ring (V3), facing, nook, lean (pose), hooks, space }
  var mode = 'walk';
  var open = null;           // the open exhibit (one of shows)
  var viewI = 0;             // its current view (an index into def.views)
  var viewing = false;       // its views drive the camera (false while gliding in or out)
  var inside = false;        // drawing a pedestal's own space instead of the museum
  var seq = null;            // { list: [{ dur, tick(k) }], i, t }
  var fadeA = 0, fadeShown = -1;
  var foxVis = 1;            // the fox fades out while a full-size exhibit is viewed
  var glide = null;          // { from (pose), t, dur }: gliding between views
  var orbit = { yaw: 0, pitch: 0, dist: 5, d0: 5, min: 0, max: 0 };
  var camera2 = new THREE.PerspectiveCamera(50, 1, 0.05, 600);   // a split view's second camera
  var seen = new Set(), visited = new Set();
  var target = null, promptKey = '';   // what E does now: { kind: "shard" | "moon" | "exhibit" | "fox", … }
  var bubbleOpen = false;

  function walking() { return mode === 'walk' && !seq && !bubbleOpen; }
  function newPose() { return { eye: new V3(), look: new V3(), fov: CAM.fov, up: new V3(0, 1, 0) }; }
  var pose = newPose(), _pose = newPose(), _pose2 = newPose();
  function copyPose(a, b) { a.eye.copy(b.eye); a.look.copy(b.look); a.fov = b.fov; a.up.copy(b.up); return a; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function mixPose(out, a, b, k) {
    out.eye.lerpVectors(a.eye, b.eye, k); out.look.lerpVectors(a.look, b.look, k);
    out.fov = a.fov + (b.fov - a.fov) * k;
    out.up.lerpVectors(a.up, b.up, k);
    if (out.up.lengthSq() < 0.25) out.up.copy(b.up); else out.up.normalize();
    return out;
  }
  function setCam(c, p) {
    c.position.copy(p.eye); c.up.copy(p.up); c.lookAt(p.look);
    if (Math.abs(c.fov - p.fov) > 1e-4) { c.fov = p.fov; c.updateProjectionMatrix(); }
  }
  function camPose(out) {
    out.eye.copy(camera.position); out.look.copy(camera.position).add(camera.getWorldDirection(_t).multiplyScalar(5));
    out.fov = camera.fov; out.up.copy(camera.up);
    return out;
  }
  function hooksOf(s) { return (s.kind === 'pedestal' ? s.space && s.space.hooks : s.hooks) || {}; }
  function callHook(s, name) {
    var h = hooksOf(s), args = Array.prototype.slice.call(arguments, 2);
    if (typeof h[name] !== 'function') return undefined;
    try { return h[name].apply(h, args); }
    catch (err) { console.error('[museum] exhibit ' + s.def.id + ': ' + name + '() failed', err); return undefined; }
  }
  function viewOf(id) { return open ? open.def.views.filter(function (v) { return v.id === id; })[0] : null; }
  function curView() { return open ? open.def.views[viewI] : null; }

  // a view's camera: its eye and look, or (an orbit view now open) round look at the player's angle
  function viewPose(v, out) {
    out.look.fromArray(v.look);
    if (v.orbit && v === curView()) {
      var cp = Math.cos(orbit.pitch);
      out.eye.set(Math.sin(orbit.yaw) * cp, Math.sin(orbit.pitch), Math.cos(orbit.yaw) * cp).multiplyScalar(orbit.dist);
      if (open.roll) out.eye.applyQuaternion(open.roll);   // an inverted room's orbit turns in the room's terms
      out.eye.add(out.look);
    } else out.eye.fromArray(v.eye);
    out.fov = v.fov || 50;
    if (open && open.kind === 'full') { if (open.roomUp) out.up.copy(open.roomUp); else upAt(out.eye, out.up); }
    else out.up.set(0, 1, 0);
    return out;
  }

  /* transitions: each step runs for dur seconds with k from 0 to 1 (dur 0: once) */
  function runSeq(list) { seq = { list: list, i: 0, t: 0 }; }
  function stepSeq(dt) {
    while (seq) {
      var s = seq.list[seq.i];
      seq.t += dt; dt = 0;
      var k = s.dur > 0 ? Math.min(1, seq.t / s.dur) : 1;
      s.tick(k);
      if (k < 1) return;
      seq.t = 0; seq.i++;
      if (seq.i >= seq.list.length) seq = null;
    }
  }
  function fades(dur, from, to) { return { dur: dur, tick: function (k) { fadeA = from + (to - from) * k; } }; }
  function once(fn) { return { dur: 0, tick: fn }; }

  /* Entering: a pedestal leans toward its model and fades into its own space; a full-size
     exhibit glides to its eye point (both a short fade under reduced motion) */
  function enterExhibit(s) {
    if (!walking() || !s) return false;
    closeBubble(false);
    setPrompt(null);
    mode = 'view'; open = s; viewI = 0; viewing = false; inside = false; glide = null;
    seen.add(s.def.id);
    var red = reducedMotion(), from = camPose(newPose()), list = [];
    var faceYaw = -s.facing * D2R;
    function turn() { ctl.heading = cam.yaw = faceYaw; cam.lastManual = clock; }
    if (s.kind === 'pedestal') {
      if (red) list.push(fades(TIME.cut, 0, 1));
      else list.push({ dur: TIME.lean, tick: function (k) { setCam(camera, mixPose(pose, from, s.lean, ease(k))); fadeA = Math.max(0, (k - 0.45) / 0.55); } });
      list.push(once(function () {
        turn();
        if (!buildSpace(s)) { endView(); return; }   // its space failed to build: back to the hall
        inside = true;
        beginView();
      }));
      list.push(fades(TIME.fadeIn, 1, 0));
    } else {
      if (red) list.push(fades(TIME.cut, 0, 1));
      else list.push({ dur: TIME.glide, tick: function (k) {
        viewPose(s.def.views[0], _pose);
        setCam(camera, mixPose(pose, from, _pose, ease(k)));
        foxVis = 1 - k;
      } });
      list.push(once(function () { foxVis = 0; turn(); beginView(); }));
      if (red) list.push(fades(TIME.cut, 1, 0));
    }
    runSeq(list);
    return true;
  }
  // the views take over: See it, the view bar, the exhibit's own controls
  function beginView() {
    viewing = true;
    pieceI = -1; pieceDrag = null;
    fillViewBar(open);
    openView(0, true);
    // a puzzle with pieces starts on the 3D view (Tab steps through the pieces); others on See it
    var first = $('viewBtns').querySelector('button');
    if (piecesOf(open).length) canvas.focus({ preventScroll: true });
    else if (first) first.focus({ preventScroll: true });
  }
  function openView(i, instant) {
    var vs = open.def.views;
    if (i < 0 || i >= vs.length) return;
    var v = vs[i];
    if (!instant && !reducedMotion() && !v.split && !vs[viewI].split) glide = { from: copyPose(newPose(), pose), t: 0, dur: TIME.view };
    else glide = null;
    viewI = i;
    if (v.orbit) {
      var d = new V3().fromArray(v.eye).sub(new V3().fromArray(v.look)), pr = (v.orbit.pitch || [5, 80]);
      if (open.rollInv) d.applyQuaternion(open.rollInv);
      orbit.dist = orbit.d0 = d.length() || 1;
      orbit.yaw = Math.atan2(d.x, d.z); orbit.pitch = Math.asin(Math.max(-1, Math.min(1, d.y / orbit.dist)));
      orbit.min = pr[0] * D2R; orbit.max = pr[1] * D2R;
    }
    Array.prototype.forEach.call($('viewBtns').children, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    setHint();
    callHook(open, 'view', v.id);
    if (!viewing) return;
    stepView(0);
  }
  function stepView(dt) {
    var v = curView();
    if (v.split) {
      setCam(camera, viewPose(viewOf(v.split[0]), pose));
      setCam(camera2, viewPose(viewOf(v.split[1]), _pose2));
      return;
    }
    if (v.orbit && dt > 0) {
      var t = 0, p = 0;
      if (keys.has('ArrowLeft')) t -= 1;
      if (keys.has('ArrowRight')) t += 1;
      if (keys.has('ArrowUp')) p += 1;
      if (keys.has('ArrowDown')) p -= 1;
      orbit.yaw += t * 1.4 * dt;
      orbit.pitch = Math.max(orbit.min, Math.min(orbit.max, orbit.pitch + p * 1.0 * dt));
    }
    viewPose(v, _pose);
    if (glide) {
      glide.t += dt;
      var k = Math.min(1, glide.t / glide.dur);
      mixPose(pose, glide.from, _pose, ease(k));
      if (k >= 1) glide = null;
    } else copyPose(pose, _pose);
    setCam(camera, pose);
  }

  function leaveExhibit() {
    if (mode !== 'view' || seq || !open) return false;
    var s = open, red = reducedMotion(), list = [];
    callHook(s, 'leave');
    hideViewBar();
    if (s.kind === 'pedestal' || red) {
      list.push(fades(red ? TIME.cut : TIME.fadeOut, 0, 1));
      list.push(once(function () { viewing = false; inside = false; endView(); }));
      list.push(fades(red ? TIME.cut : TIME.fadeIn, 1, 0));
    } else {
      viewing = false;
      var from = copyPose(newPose(), pose), to = newPose();
      list.push({ dur: TIME.glide, tick: function (k) { followTarget(to); setCam(camera, mixPose(pose, from, to, ease(k))); foxVis = k; } });
      list.push(once(endView));
    }
    runSeq(list);
    canvas.focus({ preventScroll: true });
    return true;
  }
  function endView() {
    if (pieceI >= 0) setPieceFocus(-1);
    pieceDrag = null;
    mode = 'walk'; open = null; viewing = false; inside = false; glide = null; foxVis = 1;
    camera.clearViewOffset();
    hideViewBar();
    setHint();
  }

  // a pedestal's own space, built the first time the player jumps in
  function buildSpace(s) {
    if (s.space) return !s.space.failed;
    var sc = new THREE.Scene();
    sc.background = pal.gallery.clone();
    var sctx = {
      THREE: THREE, pal: pal, scene: sc, group: sc, dev: DEV, quality: quality, reduced: reducedMotion,
      rng: M.rng(SCENERY_SEED + 1000 + shows.indexOf(s)), frame: M.frame(0), collide: function () {},
      solve: function () { solvePuzzle(s); }, isSolved: function () { return solved.has(s.def.id); }
    };
    sctx.kit = kit.builder(sctx);
    try {
      var hooks = s.def.space(sctx) || {};
      sctx.kit.flush();
      s.space = { scene: sc, hooks: hooks };
      qualityOf(sc);
    } catch (err) {
      s.space = { failed: true, scene: sc, hooks: {} };
      problems.push({ level: 'error', where: 'exhibit ' + s.def.id, text: 'space() failed: ' + err.message });
      console.error('[museum] exhibit ' + s.def.id + ': space() failed', err);
      return false;
    }
    return true;
  }

  /* The view bar: title, view buttons, the placard, Back; the exhibit's own controls below */
  function fillViewBar(s) {
    $('viewTitle').textContent = s.def.title;
    var btns = $('viewBtns');
    btns.textContent = '';
    s.def.views.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = v.label || v.id;
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () { if (viewing && !seq && i !== viewI) openView(i); });
      btns.appendChild(b);
    });
    btns.hidden = s.def.views.length < 2;
    $('viewNote').hidden = true;
    explainLabel();
    var ctrl = $('viewControls');
    ctrl.textContent = '';
    callHook(s, 'controls', ctrl);
    ctrl.hidden = !ctrl.children.length;
    $('viewBar').hidden = false;
    $('foxBtn').hidden = true;
  }
  function hideViewBar() { $('viewBar').hidden = true; }
  $('backBtn').addEventListener('click', function () { leaveExhibit(); });
  $('explainBtn').addEventListener('click', function () { openPlacard(); });

  /* The placard: what you saw, why, try this, and the terms with their definitions (term help) */
  function paras(el, text) {
    el.textContent = '';
    String(text || '').split(/\n\s*\n/).forEach(function (t) {
      if (!t.trim()) return;
      var p = document.createElement('p'); p.textContent = t.trim(); el.appendChild(p);
    });
  }
  // a puzzle whose explanation waits until it's solved (placard.goalOnly) shows only its goal
  function locked(s) { return !!(s && s.def.puzzle && s.def.placard && s.def.placard.goalOnly && !solved.has(s.def.id)); }
  function explainLabel() { $('explainBtn').textContent = open && locked(open) ? 'What’s the goal?' : 'What’s going on?'; }
  function openPlacard() {
    if (!open || !UI || !UI.openModal) return;
    var d = open.def, pl = d.placard || {}, lock = locked(open);
    $('placardTitle').textContent = d.title;
    var goal = !!(d.puzzle && pl.goal && !solved.has(d.id));
    $('placardGoalWrap').hidden = !goal;
    $('placardLocked').hidden = !lock;
    paras($('placardGoal'), goal ? pl.goal : '');
    $('placardMain').hidden = lock;
    paras($('placardSaw'), pl.saw); paras($('placardWhy'), pl.why);
    $('placardTryWrap').hidden = !pl.tryThis;
    paras($('placardTry'), pl.tryThis);
    var th = $('placardTerms'), T = window.APPSYCH_TOPICS, TH = window.APPSYCH_TERM_HELP;
    var ids = (d.terms || []).filter(function (id) { return T && T.getTerm && T.getTerm(id); });
    if (lock) th.hidden = true;
    else if (TH && ids.length) {
      // term-help.js lists a question's terms; a placard has no question, so its heading is
      // changed and the "(Choice …)" labels are dropped
      TH.mount(th, { id: 'exhibit:' + d.id, term: null, stem: '', choiceRefs: ids }, ids.map(function (id, i) { return { label: 'placard', orig: i }; }));
      var title = th.querySelector('.th-title');
      if (title) title.textContent = 'Terms in this exhibit';
      Array.prototype.forEach.call(th.querySelectorAll('.th-where'), function (n) { n.remove(); });
    } else th.hidden = true;
    UI.openModal('placard');
  }

  /* What E does now, and the prompt that shows it */
  var _rd = new V3();
  function flat(p, out) {   // p's offset from the character along the floor; returns its height above the feet
    out.subVectors(p, ctl.pos);
    var dy = out.dot(ctl.up);
    out.addScaledVector(ctl.up, -dy);
    return dy;
  }
  function findTarget() {
    if (!walking() || free || !ready) return null;
    // a moon shard you can reach, then the moon circle (with shards to place), then a ring, then the fox
    for (var j = 0; j < shardList.length; j++) {
      var sh = shardList[j];
      if (sh.state !== 'hover' && sh.state !== 'rise') continue;
      var hy = flat(sh.pos, _rd);
      if (_rd.lengthSq() < SHARD.prompt * SHARD.prompt && hy > -0.5 && hy < 2.6) return { kind: 'shard', shard: sh };
    }
    if (moonCircle && shardsCarried > 0 && shardsPlaced < SHARDS_NEEDED && !filling) {
      var my = flat(moonCircle.at, _rd);
      if (_rd.lengthSq() < M.moon.MOON.R * M.moon.MOON.R && Math.abs(my) < RING.dy) return { kind: 'moon' };
    }
    for (var i = 0; i < shows.length; i++) {
      var s = shows[i];
      if (s.ringHidden && !solved.has(s.def.id)) continue;   // a find-the-spot puzzle's ring: only once found
      _rd.subVectors(ctl.pos, s.ring);
      var dy = _rd.dot(ctl.up);
      _rd.addScaledVector(ctl.up, -dy);
      if (_rd.lengthSq() < RING.r * RING.r && Math.abs(dy) < RING.dy) return { kind: 'exhibit', show: s };
    }
    if (skips.length && reducedMotion()) for (var q = 0; q < skips.length; q++) {
      var sy = flat(skips[q].at, _rd);
      if (_rd.lengthSq() < RING.r * RING.r && Math.abs(sy) < RING.dy) return { kind: 'skip', skip: skips[q] };
    }
    if (fox.blink === 0 && foxVis > 0.5) {
      _rd.subVectors(fox.pos, ctl.pos);
      var d = _rd.length();
      if (d < FOX.talk) {
        frameAxes(ctl.heading, _fwd, _right);
        _rd.addScaledVector(ctl.up, -_rd.dot(ctl.up));
        if (_rd.lengthSq() < 1e-4 || _rd.normalize().dot(_fwd) > FOX.faceCos) return { kind: 'fox' };
      }
    }
    return null;
  }
  function setPrompt(t) {
    target = t;
    var text = !t ? '' : t.kind === 'fox' ? 'Talk to the fox' : t.kind === 'shard' ? 'Take the moon shard' : t.kind === 'moon' ? 'Place shards' : t.kind === 'skip' ? t.skip.label :
      (t.show.kind === 'pedestal' ? 'Jump in: ' : 'Look: ') + t.show.def.title;
    if (text === promptKey) return;
    promptKey = text;
    $('promptText').textContent = text;
    $('prompt').hidden = !text;
  }
  function act() {
    if (!target || !walking()) return false;
    if (target.kind === 'fox') { openBubble(); return true; }
    if (target.kind === 'shard') { takeShard(target.shard); return true; }
    if (target.kind === 'moon') { placeShards(); return true; }
    if (target.kind === 'skip') return skipThrough(target.skip);
    return enterExhibit(target.show);
  }
  $('prompt').addEventListener('click', function () { act(); });

  /* The fox's speech bubble (E near the fox, the Fox button or F from anywhere) */
  var _bp = new V3();
  function openBubble() {
    if (!walking() || !ready) return false;
    if (fox.pos.distanceTo(ctl.pos) > 4 && fox.blink === 0) {   // too far to talk to: it blinks to your side
      frameAxes(ctl.heading, _fwd, _right);
      fox.blink = 0.5; fox.blinkTo = ctl.pos.clone().addScaledVector(_fwd, -1.5).addScaledVector(_right, -0.6);
    }
    bubbleOpen = true;
    setPrompt(null);
    $('foxBtn').hidden = true;
    $('bubble').hidden = false;
    placeBubble();
    $('warpBtn').focus({ preventScroll: true });
    return true;
  }
  function closeBubble(refocus) {
    if (!bubbleOpen) return;
    bubbleOpen = false;
    $('bubble').hidden = true;
    if (refocus) canvas.focus({ preventScroll: true });
  }
  // over the fox's head, kept inside the stage; at the bottom with no tail if the fox is off screen
  function placeBubble() {
    var b = $('bubble'), w = stage.clientWidth, h = stage.clientHeight, bw = b.offsetWidth, bh = b.offsetHeight;
    _bp.copy(fox.pos).addScaledVector(fox.up, 0.8).project(camera);
    var on = _bp.z < 1 && Math.abs(_bp.x) < 1 && Math.abs(_bp.y) < 1;
    var x = on ? (_bp.x + 1) / 2 * w : w / 2, y = on ? (1 - _bp.y) / 2 * h - 16 : h - 24;
    var left = Math.max(8, Math.min(w - bw - 8, x - bw / 2)), top = Math.max(8, Math.min(h - bh - 8, y - bh));
    b.style.left = left + 'px'; b.style.top = top + 'px';
    b.style.setProperty('--tail', Math.max(20, Math.min(bw - 20, x - left)) + 'px');
    b.classList.toggle('no-tail', !on || top + bh > y + 2);
  }
  $('bubbleClose').addEventListener('click', function () { closeBubble(true); });
  $('warpBtn').addEventListener('click', function () { closeBubble(false); openDirectory(); });
  $('foxBtn').addEventListener('click', function () { if (bubbleOpen) closeBubble(true); else openBubble(); });

  /* The directory (directory.js draws it) and warping */
  function findWarp(id) {
    var w = null;
    M.rooms().forEach(function (r) { if (!r._bad) (r.warps || []).forEach(function (x) { if (x.id === id) w = x; }); });
    return w;
  }
  function openDirectory() {
    if (!UI || !UI.openModal) return false;
    var here = roomAt(ctl.pos), chosen = null;
    M.directory.render($('dirMap'), $('dirList'), {
      you: [ctl.pos.x, ctl.pos.z],
      go: function (id) { chosen = id; UI.closeModal('directory'); },
      passages: M.rooms().filter(function (r) { return !r._bad && r.kind === 'passage' && r.outline; }).map(function (r) { return { outline: r.outline }; }),
      rooms: M.rooms().filter(function (r) { return !r._bad && r.kind !== 'passage'; }).map(function (r) {
        return {
          id: r.id, name: r.name, sub: r.sub, kind: r.kind, outline: r.outline, warps: r.warps || [],
          here: !!here && here.id === r.id, visited: visited.has(r.id),
          exhibits: shows.filter(function (s) { return s.def.room === r.id; }).map(function (s) { return { id: s.def.id, title: s.def.title, seen: seen.has(s.def.id), puzzle: !!s.def.puzzle, solved: solved.has(s.def.id) }; })
        };
      })
    });
    UI.openModal('directory', { onClose: function () {
      if (chosen) warpTo(chosen);
      else canvas.focus({ preventScroll: true });
    } });
    return true;
  }
  function warpTo(id) {
    var w = findWarp(id);
    if (!w || seq || mode !== 'walk') return false;
    closeBubble(false);
    setPrompt(null);
    runSeq([fades(TIME.fadeOut, 0, 1), once(function () { placeAt(new V3().fromArray(w.at), w.facing || 0); }), fades(TIME.fadeIn, 1, 0)]);
    canvas.focus({ preventScroll: true });
    return true;
  }

  /* The hint under the stage: the walking keys, or how to leave (and turn an orbit view) */
  var walkHint = $('stageHint').innerHTML;
  function setHint() {
    var v = mode === 'view' ? curView() : null, orb = !!(v && v.orbit), pcs = !!(v && !v.split && piecesOf(open).length);
    var own = (open && open.def.hint) || {};   // the exhibit's own line (EXHIBIT, hint), as plain text
    $('stageHint').innerHTML = mode !== 'view' ? walkHint :
      '<span class="keys-hint"><b>Leave:</b> Esc or Back.' + (pcs ? ' <b>Pieces:</b> drag one, or Tab to one and use the arrow keys.' : '') + (orb ? ' <b>Camera:</b> drag, or the arrow keys; scroll to zoom.' : '') + plainHint(own.keys) + '</span>' +
      '<span class="touch-hint"><b>Leave:</b> Back.' + (pcs ? ' <b>Pieces:</b> drag one.' : '') + (orb ? ' <b>Camera:</b> drag.' : '') + plainHint(own.touch) + '</span>';
  }
  function plainHint(t) {
    if (typeof t !== 'string' || !t) return '';
    var d = document.createElement('span'); d.textContent = t;
    return ' ' + d.innerHTML;
  }

  /* ---------- Puzzles: pieces (pointer and Tab), solving, find-the-spot ---------- */
  var solved = new Set();
  var raycaster = new THREE.Raycaster(), _ndc = new THREE.Vector2();
  var pieceI = -1;            // the piece that has the keyboard (an index into the open exhibit's pieces)
  var pieceDrag = null;       // { id (pointer), piece, x, y }
  function piecesOf(s) {
    if (!s) return [];
    var p = hooksOf(s).pieces;
    if (typeof p === 'function') { try { p = p(); } catch (err) { p = null; } }
    return Array.isArray(p) ? p.filter(Boolean) : [];
  }
  function setPieceFocus(i) {
    var list = piecesOf(open);
    pieceI = i >= 0 && i < list.length ? i : -1;
    if (open) callHook(open, 'focus', pieceI >= 0 ? list[pieceI] : null);
  }
  // Tab and Shift+Tab on the 3D view: the next piece, or (past either end) on to the page
  function tabPiece(back) {
    var list = piecesOf(open);
    if (!list.length) return false;
    var n = pieceI < 0 ? (back ? list.length - 1 : 0) : pieceI + (back ? -1 : 1);
    if (n < 0 || n >= list.length) { setPieceFocus(-1); return false; }
    setPieceFocus(n);
    return true;
  }
  function pointerNdc(e) {
    var r = canvas.getBoundingClientRect();
    _ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(_ndc, camera);
    return raycaster.ray;
  }
  // the piece under the pointer (a split view has none), and where it was hit
  function pickPiece(e) {
    if (!open || !viewing || seq) return null;
    var v = curView(), list = piecesOf(open);
    if (!list.length || v.split) return null;
    pointerNdc(e);
    var hits = raycaster.intersectObjects(list, true);
    for (var i = 0; i < hits.length; i++) {
      for (var o = hits[i].object; o; o = o.parent) if (list.indexOf(o) >= 0) return { piece: o, point: hits[i].point.clone() };
    }
    return null;
  }
  function byId(id) { return shows.filter(function (x) { return x.def.id === id; })[0] || null; }
  function solvePuzzle(s) {
    if (!s || !s.def.puzzle || solved.has(s.def.id)) return false;
    solved.add(s.def.id);
    if (s.ringMesh) s.ringMesh.visible = true;
    spawnShard(s);
    callHook(s, 'solved');
    if (open === s) {
      $('viewNote').textContent = s.kind === 'pedestal' ? 'Solved! A moon shard is waiting for you by the pedestal.' : 'Solved! A moon shard is waiting for you.';
      $('viewNote').hidden = false;
      explainLabel();
    }
    return true;
  }
  // find the spot: the walking camera near a spot's eye, with its look point near the middle of the view
  var _sd = new V3();
  function checkSpots() {
    for (var i = 0; i < shows.length; i++) {
      var s = shows[i];
      if (!s.spot || solved.has(s.def.id)) continue;
      if (camera.position.distanceTo(s.spot.eye) > s.spot.within) continue;
      _sd.subVectors(s.spot.look, camera.position).normalize();
      if (camera.getWorldDirection(_t).dot(_sd) >= s.spot.cos) solvePuzzle(s);
    }
  }

  /* ---------- Moon shards and the moon circle (moon.js) ---------- */
  var moon = M.moon.create(THREE, pal, kit.tex.glow);
  var shardList = [];         // { id, model, from, at, up, pos, t, state: wait | rise | hover | take }
  var shardsFound = 0, shardsCarried = 0, shardsPlaced = 0;
  var moonCircle = null;      // { root, fill, at (V3) }
  var filling = null;         // { left, t }: placing shards, one notch every FILL_GAP s
  function spawnShard(s) {
    var from = new V3(), at = new V3(), up = new V3();
    if (s.kind === 'pedestal') {
      // out of the model, then hovering in the nook a little in front of the pedestal
      from.set(0, 0.3, 0).applyMatrix4(s.nook.matrix);
      var ped = new V3().fromArray(s.nook.pedestal);
      at.copy(s.ring).lerp(ped, Math.min(1, 0.9 / Math.max(0.01, ped.distanceTo(s.ring))));
      upAt(at, up); at.addScaledVector(up, SHARD.pedestalHover);
    } else {
      at.fromArray(s.def.shard.at); upAt(at, up);
      if (s.def.shard.from) from.fromArray(s.def.shard.from); else from.copy(at).addScaledVector(up, 0.1);
      at.addScaledVector(up, SHARD.hover);
    }
    var model = moon.shard();
    scene.add(model.root);
    var sh = { id: s.def.id, model: model, from: from, at: at, up: up, pos: from.clone(), t: 0, state: 'wait' };
    model.alpha(0);
    shardList.push(sh);
    startShard(sh);
    return sh;
  }
  // a pedestal's shard waits until the player is back in the hall; under reduced motion it's simply there
  function startShard(sh) {
    if (inside && open && open.def.id === sh.id) return;
    sh.t = 0;
    if (reducedMotion()) { sh.state = 'hover'; sh.pos.copy(sh.at); sh.model.alpha(1); }
    else sh.state = 'rise';
  }
  function takeShard(sh) {
    if (!sh || (sh.state !== 'hover' && sh.state !== 'rise')) return false;
    shardsFound++; shardsCarried++;
    updateCounter();
    if (reducedMotion()) { dropShard(sh); return true; }
    sh.state = 'take'; sh.t = 0; sh.from = sh.pos.clone();
    return true;
  }
  function dropShard(sh) {
    scene.remove(sh.model.root);
    shardList.splice(shardList.indexOf(sh), 1);
  }
  var _sp2 = new V3();
  function stepShards(dt) {
    var reduced = reducedMotion();
    for (var i = shardList.length - 1; i >= 0; i--) {
      var sh = shardList[i];
      if (sh.state === 'wait') { startShard(sh); if (sh.state === 'wait') continue; }
      if (sh.state === 'rise') {
        sh.t += dt;
        var k = Math.min(1, sh.t / SHARD.rise), e = 1 - Math.pow(1 - k, 3);
        sh.pos.lerpVectors(sh.from, sh.at, e);
        sh.model.alpha(Math.min(1, k * 2.5));
        if (k >= 1) { sh.state = 'hover'; sh.t = 0; }
      } else if (sh.state === 'hover') {
        sh.t += dt;
        sh.pos.copy(sh.at);
        if (!reduced) sh.pos.addScaledVector(sh.up, Math.sin(sh.t * 1.6) * 0.05);
      } else if (sh.state === 'take') {
        sh.t += dt;
        var kt = Math.min(1, sh.t / SHARD.fly);
        _sp2.copy(ctl.vis).addScaledVector(ctl.upS, 1.0);
        sh.pos.lerpVectors(sh.from, _sp2, ease(kt));
        sh.model.alpha(1 - kt);
        sh.model.root.scale.setScalar(1 - kt * 0.6);
        if (kt >= 1) { dropShard(sh); continue; }
      }
      sh.model.root.position.copy(sh.pos);
      sh.model.update(dt, camera, reduced);
      // walking into it takes it
      if (walking() && !free && (sh.state === 'hover' || (sh.state === 'rise' && sh.t > SHARD.rise * 0.6))) {
        var hy = flat(sh.pos, _rd);
        if (_rd.lengthSq() < SHARD.take * SHARD.take && hy > 0 && hy < 2.2) takeShard(sh);
      }
    }
    if (filling) {
      filling.t -= dt;
      while (filling && filling.t <= 0) {
        shardsCarried--; shardsPlaced++;
        moonCircle.fill(shardsPlaced);
        filling.left--;
        if (filling.left > 0) filling.t += FILL_GAP; else filling = null;
      }
      updateCounter();
    }
  }
  function placeShards() {
    if (!moonCircle || filling) return false;
    var n = Math.min(shardsCarried, SHARDS_NEEDED - shardsPlaced);
    if (n <= 0) return false;
    if (reducedMotion()) {
      shardsCarried -= n; shardsPlaced += n;
      moonCircle.fill(shardsPlaced);
      updateCounter();
    } else filling = { left: n, t: 0 };
    return true;
  }
  // the counter beside the Fox button: shards found, of the nine the circle needs
  var counterKey = '';
  function updateCounter() {
    var el = $('shardCount'), key = ready + ':' + shardsFound;
    if (key === counterKey) return;
    counterKey = key;
    el.hidden = !ready || shardsFound < 1;
    $('shardNum').textContent = shardsFound > SHARDS_NEEDED ? String(shardsFound) : shardsFound + ' / ' + SHARDS_NEEDED;
    $('shardSr').textContent = 'Moon shards found: ' + shardsFound + ' of ' + SHARDS_NEEDED;
  }

  /* ---------- ?dev free camera: V switches; fly with W A S D / ↑ ↓, ← → turn, Q / E down and up ---------- */
  var free = false;
  var view = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 };   // yaw: compass radians (0 north); pitch: up +
  var PITCH_MAX = 1.2;
  function setFree(on) {
    if (on && !free) {
      var d = camera.getWorldDirection(_t);
      view.x = camera.position.x; view.y = camera.position.y; view.z = camera.position.z;
      view.yaw = Math.atan2(d.x, -d.z); view.pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
    }
    free = on;
    if (on) { ctl.vel.set(0, 0, 0); ctl.speed = 0; }
    camera.up.set(0, 1, 0);
  }
  function placeFreeCamera() {
    camera.position.set(view.x, view.y, view.z);
    camera.up.set(0, 1, 0);
    camera.lookAt(_t.set(view.x + Math.sin(view.yaw) * Math.cos(view.pitch), view.y + Math.sin(view.pitch), view.z - Math.cos(view.yaw) * Math.cos(view.pitch)));
  }
  var FLY = { KeyW: [1, 0, 0], ArrowUp: [1, 0, 0], KeyS: [-1, 0, 0], ArrowDown: [-1, 0, 0], KeyA: [0, -1, 0], KeyD: [0, 1, 0], KeyQ: [0, 0, -1], KeyE: [0, 0, 1] };
  function devFly(dt) {
    var f = 0, r = 0, u = 0;
    keys.forEach(function (k) { var v = FLY[k]; if (v) { f += v[0]; r += v[1]; u += v[2]; } });
    if (keys.has('ArrowLeft')) view.yaw -= 1.6 * dt;
    if (keys.has('ArrowRight')) view.yaw += 1.6 * dt;
    var sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 18 : 5) * dt;
    var sy = Math.sin(view.yaw), cy = Math.cos(view.yaw);
    view.x += (sy * f + cy * r) * sp;
    view.z += (-cy * f + sy * r) * sp;
    view.y = Math.max(0.2, view.y + u * sp);
  }

  /* ---------- Animations from the rooms (ctx.animate): never under reduced motion ---------- */
  var animations = [];
  function animate(t, dt) {
    if (reducedMotion()) return;
    for (var i = 0; i < animations.length; i++) animations[i](t, dt);
  }

  /* ---------- One frame of the game ---------- */
  var _hq = new Q();
  function step(dt) {
    // physics in steps of at most 1/30 s, so a slow frame never lets the character through a wall
    var n = Math.max(1, Math.ceil(dt / (1 / 30))), h = dt / n;
    for (var i = 0; i < n; i++) {
      clock += h;
      if (!free) stepController(h);
      stepFox(h);
    }
    if (seq) stepSeq(dt);
    var reduced = reducedMotion();
    traveler.root.position.copy(ctl.vis);
    traveler.root.quaternion.copy(ctl.frameQ).multiply(_hq.setFromAxisAngle(WORLD_UP, ctl.heading));
    traveler.update(dt, ctl.speed, { walk: MOVE.walk, run: MOVE.run, reduced: reduced });
    foxModel.root.position.copy(fox.pos);
    foxModel.root.quaternion.copy(_fq.setFromUnitVectors(WORLD_UP, fox.up)).multiply(_hq.setFromAxisAngle(WORLD_UP, fox.heading));
    foxModel.update(dt, { speed: fox.speed, sit: fox.sit, reduced: reduced });
    foxModel.fade(fox.blinkA * foxVis);
    if (free) { devFly(dt); placeFreeCamera(); traveler.root.visible = true; }
    else if (mode === 'walk') { stepCamera(dt); traveler.root.visible = cam.cur > CAM.hideBelow; }
    else {
      if (viewing) stepView(dt);
      // a full-size exhibit's eye is where the character's head is: hide it as the camera gets there
      // (and while the camera leans or glides past it, a little sooner)
      _t.copy(ctl.vis).addScaledVector(ctl.upS, CAM.height);
      traveler.root.visible = camera.position.distanceTo(_t) > (seq ? 1.4 : 0.9);
    }
    if (viewing && !seq) callHook(open, 'update', dt, curView().id);
    if (mode === 'walk' && !seq && !free && ready) checkSpots();
    stepShards(dt);
    // the sky light follows the player's "up"; the sun fades as that "up" tilts away from the sky
    hemi.position.copy(ctl.upS);
    sun.intensity = SUN * Math.max(0, ctl.upS.y);
    // the rings pulse gently (still under reduced motion); E's prompt; the rooms you've been in
    kit.mat.ring.opacity = reduced ? 0.8 : 0.68 + 0.2 * Math.sin(clock * 2.4);
    if (skipMesh) skipMesh.visible = reduced;
    setPrompt(findTarget());
    $('foxBtn').hidden = !ready || free || mode !== 'walk' || bubbleOpen;
    if (mode === 'walk' && clock - visitAt > 0.25) { visitAt = clock; var vr = roomAt(ctl.pos); if (vr) visited.add(vr.id); }
    if (fadeA !== fadeShown) { fadeShown = fadeA; $('fade').style.opacity = fadeA.toFixed(3); }
  }
  var visitAt = 0;

  /* ---------- Drawing ---------- */
  var ready = false, running = false, lastFrame = 0, frameMs = 0, fps = 0, readoutAt = 0;
  function paused() { return UI && UI.pause ? UI.pause.active() : document.hidden; }
  function draw(now) {
    var sc = scene, v = viewing ? curView() : null;
    if (inside && open && open.space) sc = open.space.scene;
    else { sky.position.set(camera.position.x, 0, camera.position.z); updateLamps(camera.position); followShadow(camera.position); }
    var w = stage.clientWidth, h = stage.clientHeight;
    // in a view, the picture is centred in the part of the stage above the view bar
    var barH = mode === 'view' && !$('viewBar').hidden ? $('viewBar').offsetHeight : 0;
    var t0 = performance.now();
    if (v && v.split) drawSplit(sc, w, h - barH, barH, viewOf(v.split[0]), viewOf(v.split[1]));
    else {
      if (Math.abs(camera.aspect - w / h) > 1e-4) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
      if (barH) camera.setViewOffset(w, h, 0, barH / 2, w, h);
      else if (camera.view && camera.view.enabled) camera.clearViewOffset();
      alone(camera, v);
      var f0 = camera.fov;
      fitWidth(camera, v);
      renderer.render(sc, camera);
      alone(camera, null);
      if (camera.fov !== f0) { camera.fov = f0; camera.updateProjectionMatrix(); }
    }
    frameMs = performance.now() - t0;
    if (bubbleOpen) placeBubble();
    if (DEV && (now - readoutAt > 250 || STILL)) { readoutAt = now; readout(); }
  }
  // two views side by side (stacked when the area is taller than wide), with a thin seam
  // a full-size exhibit's view with alone: true shows only the exhibit's own group (layer 1),
  // against the dark gallery; everything else in the museum (layer 0) is left out
  var skyBg = scene.background, galleryBg = pal.gallery.clone();
  function alone(c, v) {
    var on = !!(v && v.alone && open && open.kind === 'full' && open.group && !inside);
    if (on && !open.layered) { open.group.traverse(function (o) { if (!o.userData.notAlone && !(o.parent && o.parent.userData.notAlone)) o.layers.enable(1); }); open.layered = true; }
    c.layers.set(on ? 1 : 0);
    scene.background = on ? galleryBg : skyBg;
  }
  // a view's hfov: the least horizontal field of view it needs, so a narrow stage (a phone held
  // upright) widens the camera instead of cutting off the sides
  function fitWidth(c, v) {
    if (!v || !v.hfov) return;
    var need = 2 * Math.atan(Math.tan(v.hfov * D2R / 2) / c.aspect) / D2R;
    if (need > c.fov + 0.01) { c.fov = need; c.updateProjectionMatrix(); }
  }
  function drawSplit(sc, w, h, barH, va, vb) {
    var wide = w >= h, gap = 2;
    var a = wide ? [0, barH, Math.floor(w / 2) - gap, h] : [0, barH + Math.ceil(h / 2) + gap, w, Math.floor(h / 2) - gap];
    var b = wide ? [Math.ceil(w / 2) + gap, barH, Math.floor(w / 2) - gap, h] : [0, barH, w, Math.floor(h / 2) - gap];
    camera.clearViewOffset();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, stage.clientHeight);
    renderer.clear();
    renderer.setScissorTest(true);
    [[camera, a, va], [camera2, b, vb]].forEach(function (cv) {
      var c = cv[0], r = cv[1];
      c.aspect = r[2] / r[3]; c.updateProjectionMatrix();
      renderer.setViewport(r[0], r[1], r[2], r[3]); renderer.setScissor(r[0], r[1], r[2], r[3]);
      alone(c, cv[2]);
      fitWidth(c, cv[2]);
      renderer.render(sc, c);
      alone(c, null);
    });
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, stage.clientHeight);
    camera.aspect = w / stage.clientHeight; camera.updateProjectionMatrix();
  }
  function loop(now) {
    if (!running) return;
    if (paused() || failed) { running = false; lastFrame = 0; return; }   // resumes through pause.onChange
    var dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 1 / 60;
    lastFrame = now;
    step(dt);
    animate(now / 1000, dt);
    draw(now);
    fps = fps ? fps * 0.95 + (1 / dt) * 0.05 : 1 / dt;
    requestAnimationFrame(loop);
  }
  function start() {
    if (running || !ready || STILL || failed || paused()) return;
    running = true; lastFrame = 0;
    requestAnimationFrame(loop);
  }

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (ready && !running) draw(performance.now());   // a still page (or one paused) shows its new size
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);

  if (UI && UI.pause) UI.pause.onChange(function (on) {
    if (on) letGo();
    else start();
  });
  else document.addEventListener('visibilitychange', function () { if (document.hidden) letGo(); else start(); });

  canvas.addEventListener('webglcontextlost', function () {
    fail('The 3D view stopped', 'Your device paused the 3D graphics (this can happen when memory runs low). Reload to carry on.');
  });

  /* ---------- Quality: High = real sun and shadows; Low = no shadow map, sun pools, pixel ratio 1 ---------- */
  var qualityBtns = Array.prototype.slice.call(document.querySelectorAll('[data-quality]'));
  function applyQuality() {
    var high = quality === 'high';
    renderer.setPixelRatio(Math.min(PIXEL_RATIO[quality], window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = high;
    sun.castShadow = high;
    sun.visible = high;
    hemi.intensity = HEMI[quality];
    qualityOf(scene);
    shows.forEach(function (s) { if (s.space) qualityOf(s.space.scene); });
    qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === quality ? 'true' : 'false'); });
  }
  function qualityOf(sc) {
    sc.traverse(function (o) {
      if (o.userData.quality) o.visible = o.userData.quality === quality;
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
    });
  }
  function setQuality(q) {
    if (q !== 'high' && q !== 'low') return;
    quality = q;
    if (UI && UI.store) UI.store.set(QUALITY_KEY, q);
    applyQuality();
    if (!ready) return;
    resize();
    draw(performance.now());   // once, even behind the settings popover, so the change shows
  }
  qualityBtns.forEach(function (b) {
    b.addEventListener('click', function () { setQuality(b.getAttribute('data-quality')); });
  });
  qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === quality ? 'true' : 'false'); });

  /* ---------- Keys: anywhere on the page, except in form fields and while something covers the stage ---------- */
  var GAME_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
  function typing(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el.isContentEditable;
  }
  function onButton(e) { return (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && e.target.closest && e.target.closest('button, a, summary, [role="button"]'); }
  window.addEventListener('keydown', function (e) {
    if (!ready || paused() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing(e.target) && !(e.code === 'Escape' && e.target.type === 'range')) return;   // Esc still leaves from a slider
    if (e.code === 'Escape') {   // closes the bubble, or leaves an exhibit
      if (bubbleOpen) { closeBubble(true); e.preventDefault(); }
      else if (mode === 'view') { leaveExhibit(); e.preventDefault(); }
      return;
    }
    if (mode === 'view') {   // an exhibit: Tab through its pieces, an orbit view's camera keys, else the exhibit's own keys
      if (!viewing || seq) return;
      if (e.code === 'Tab' && e.target === canvas) { if (tabPiece(e.shiftKey)) e.preventDefault(); return; }
      if (onButton(e)) return;
      var v = curView(), piece = pieceI >= 0 ? piecesOf(open)[pieceI] || null : null;
      if (v.orbit && !piece && e.code.indexOf('Arrow') === 0) { keys.add(e.code); e.preventDefault(); return; }
      if (callHook(open, 'key', e.code, v.id, piece) === true) e.preventDefault();
      return;
    }
    if (bubbleOpen || seq) return;
    if (DEV && !e.repeat) {
      if (e.code === 'KeyC') { showShapes(!shapesShown); e.preventDefault(); return; }
      if (e.code === 'KeyV') { setFree(!free); e.preventDefault(); return; }
      if (e.code === 'Home') { setFree(false); goToStart(); e.preventDefault(); return; }
    }
    if (!free && !e.repeat && !onButton(e)) {
      if (e.code === 'KeyE') { if (act()) e.preventDefault(); return; }
      if (e.code === 'KeyF') { openBubble(); e.preventDefault(); return; }
    }
    if (GAME_KEYS.indexOf(e.code) >= 0 || (free && FLY[e.code])) {
      keys.add(e.code);
      if (e.code.indexOf('Arrow') === 0) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) { keys.delete(e.code); });
  window.addEventListener('blur', letGo);

  /* ---------- Pointer: drag to look; on a touch screen the left part is a joystick ---------- */
  var JOY_R = 50;    // px the knob travels; all the way out runs
  canvas.addEventListener('pointerdown', function (e) {
    if (!ready) return;
    canvas.focus({ preventScroll: true });
    if (bubbleOpen) closeBubble(false);
    var r = canvas.getBoundingClientRect();
    if (mode === 'view' && !pieceDrag) {   // a puzzle's piece under the pointer: drag it
      var hit = pickPiece(e);
      if (hit && callHook(open, 'grab', hit.piece, hit.point) !== false) {
        pieceDrag = { id: e.pointerId, piece: hit.piece, x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('dragging');
        return;
      }
    }
    if (e.pointerType === 'touch' && !free && mode === 'walk' && e.clientX - r.left < r.width * 0.45 && joy.id == null) {
      joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; joy.active = true;
      var jd = $('joy');
      jd.hidden = false; jd.style.left = (e.clientX - r.left) + 'px'; jd.style.top = (e.clientY - r.top) + 'px';
      $('joyKnob').style.transform = '';
    } else looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (looks.size) canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', function (e) {
    if (pieceDrag && e.pointerId === pieceDrag.id) {
      var px = e.clientX - pieceDrag.x, py = e.clientY - pieceDrag.y;
      pieceDrag.x = e.clientX; pieceDrag.y = e.clientY;
      if (open && viewing && !seq) callHook(open, 'drag', px, py, curView().id, pieceDrag.piece, pointerNdc(e).clone());
      return;
    }
    if (e.pointerId === joy.id) {
      var dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, m = Math.hypot(dx, dy), k = m > JOY_R ? JOY_R / m : 1;
      joy.x = dx * k / JOY_R; joy.y = -dy * k / JOY_R;
      $('joyKnob').style.transform = 'translate(' + (dx * k) + 'px,' + (dy * k) + 'px)';
      return;
    }
    var l = looks.get(e.pointerId);
    if (!l) return;
    var ddx = e.clientX - l.x, ddy = e.clientY - l.y;
    l.x = e.clientX; l.y = e.clientY;
    var s = e.pointerType === 'touch' ? 0.007 : 0.005;
    if (free) {   // as the stand-in did: drag right to turn right, down to look down
      view.yaw += ddx * s; view.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, view.pitch - ddy * s));
      return;
    }
    if (mode === 'view') {   // an orbit view turns round its point; any other passes the drag to the exhibit
      if (!viewing || seq) return;
      var v = curView();
      if (v.orbit) { orbit.yaw -= ddx * s; orbit.pitch = Math.max(orbit.min, Math.min(orbit.max, orbit.pitch + ddy * s)); glide = null; }
      else callHook(open, 'drag', ddx, ddy, v.id, null, null);
      return;
    }
    if (mode !== 'walk') return;
    cam.yaw -= ddx * s; cam.pitch = Math.max(-0.35, Math.min(1.2, cam.pitch + ddy * s)); cam.lastManual = clock;
  });
  function endPointer(e) {
    if (pieceDrag && e.pointerId === pieceDrag.id) {
      var pd = pieceDrag;
      pieceDrag = null;
      canvas.classList.remove('dragging');
      if (open) callHook(open, 'drop', pd.piece);
      return;
    }
    if (e.pointerId === joy.id) { joy.id = null; joy.active = false; joy.x = joy.y = 0; $('joy').hidden = true; }
    looks.delete(e.pointerId);
    if (!looks.size) canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', endPointer);
  canvas.addEventListener('blur', function () { if (pieceI >= 0) setPieceFocus(-1); });
  canvas.addEventListener('wheel', function (e) {
    if (!ready) return;
    e.preventDefault();
    var f = e.deltaY > 0 ? 1.1 : 1 / 1.1;
    if (mode === 'view') {
      var v = viewing && curView();
      if (v && v.orbit) orbit.dist = Math.max(orbit.d0 * 0.5, Math.min(orbit.d0 * 1.8, orbit.dist * f));
      return;
    }
    cam.zoom = Math.max(CAM.zoomMin, Math.min(CAM.zoomMax, cam.zoom * f));
  }, { passive: false });

  /* ?dev: the collision shapes as lines (C) */
  var shapesShown = false, shapeLines = null;
  function showShapes(on) {
    shapesShown = on;
    if (on && !shapeLines) {
      var pts = [], v = new V3();
      var E = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      world.shapes.forEach(function (s) {
        if (s.kind === 'box') {
          var c = [];
          for (var i = 0; i < 8; i++) {
            v.copy(s.c).addScaledVector(s.a[0], (i & 1 ? 1 : -1) * s.h.x).addScaledVector(s.a[1], (i & 2 ? 1 : -1) * s.h.y).addScaledVector(s.a[2], (i & 4 ? 1 : -1) * s.h.z);
            c.push(v.clone());
          }
          E.forEach(function (e) { pts.push(c[e[0]], c[e[1]]); });
        } else if (s.kind === 'cyl') {
          for (var k = 0; k < 16; k++) {
            var a0 = k / 16 * Math.PI * 2, a1 = (k + 1) / 16 * Math.PI * 2;
            [s.y0, s.y1].forEach(function (y) {
              pts.push(new V3(s.x + Math.cos(a0) * s.R, y, s.z + Math.sin(a0) * s.R), new V3(s.x + Math.cos(a1) * s.R, y, s.z + Math.sin(a1) * s.R));
            });
            if (k % 4 === 0) pts.push(new V3(s.x + Math.cos(a0) * s.R, s.y0, s.z + Math.sin(a0) * s.R), new V3(s.x + Math.cos(a0) * s.R, s.y1, s.z + Math.sin(a0) * s.R));
          }
        }
      });
      shapeLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff2d6f, depthTest: false, fog: false }));
      shapeLines.renderOrder = 10;
      scene.add(shapeLines);
    }
    if (shapeLines) shapeLines.visible = on;
  }

  /* ---------- ?dev readout ---------- */
  var problems = [];
  function f1(v) { return v.toFixed(1); }
  function readout() {
    var info = renderer.info.render, size = renderer.getDrawingBufferSize(new THREE.Vector2());
    var d = camera.getWorldDirection(_t), deg = ((Math.atan2(d.x, -d.z) / D2R) % 360 + 360) % 360;
    var errs = problems.filter(function (p) { return p.level === 'error'; }).length;
    var room = roomAt(ctl.pos);
    $('readout').textContent =
      (fps && !STILL ? Math.round(fps) + ' fps · ' : '') + frameMs.toFixed(1) + ' ms to submit\n' +
      info.calls + ' draw calls · ' + (info.triangles / 1000).toFixed(1) + 'k triangles\n' +
      size.x + '×' + size.y + ' px (ratio ' + renderer.getPixelRatio().toFixed(2) + ') · ' + (quality === 'high' ? 'High' : 'Low') + (reducedMotion() ? ' · reduced motion' : '') + '\n' +
      (free ? 'free camera (V: back) ' : 'camera (V: free) ') + f1(camera.position.x) + ', ' + f1(camera.position.y) + ', ' + f1(camera.position.z) + ' facing ' + Math.round(deg) + '°' + (free ? '' : ' · ' + cam.cur.toFixed(1) + ' m back') + '\n' +
      'you: ' + (room ? room.name : 'outside the rooms') + ' · ' + f1(ctl.pos.x) + ', ' + ctl.pos.y.toFixed(2) + ', ' + f1(ctl.pos.z) + ' · up ' + ctl.up.toArray().map(function (v) { return v.toFixed(2); }).join(', ') + '\n' +
      ctl.speed.toFixed(1) + ' m/s' + (ctl.grounded ? '' : ' · in the air') + ' · fox (' + foxModel.root.userData.fox.tails + ' tails) ' + fox.pos.distanceTo(ctl.pos).toFixed(1) + ' m away' + (fox.sit > 0.5 ? ', sitting' : '') + '\n' +
      lampsLit + ' of ' + lamps.length + ' lamps lit · ' + world.shapes.length + ' collision shapes' + (shapesShown ? ' (shown)' : ' (C shows)') + '\n' +
      'puzzles ' + solved.size + ' solved · shards: ' + shardsFound + ' found, ' + shardsCarried + ' carried, ' + shardsPlaced + ' placed, ' + shardList.length + ' out\n' +
      (mode === 'view' && open ? 'viewing ' + open.def.id + ' · ' + curView().id + (inside ? ' (its own space)' : '') : 'E: ' + (promptKey || '—')) + (seq ? ' · moving' : '') + (bubbleOpen ? ' · bubble open' : '') + '\n' +
      M.rooms().length + ' rooms · ' + M.exhibits().length + ' exhibits · ' +
      (problems.length ? errs + ' errors, ' + (problems.length - errs) + ' warnings (console)' : 'registry OK');
  }

  /* ---------- Build what's registered, with progress ---------- */
  function nextFrame() { return new Promise(function (res) { requestAnimationFrame(function () { setTimeout(res, 0); }); }); }
  function progress(done, total, text) {
    $('loadFill').style.width = Math.round(done / Math.max(1, total) * 100) + '%';
    if (text) $('loadText').textContent = text;
  }

  function contextFor(job, group, i, shapes) {
    var room = job.room;
    var ctx = {
      THREE: THREE, group: group, pal: pal, room: room, dev: DEV, quality: quality,
      frame: M.frame(room.bearing || 0, room.mirrored),
      // a pedestal builds in its nook frame; anything in an inverted room in the room's rolled frame
      nook: job.nook || null, matrix: job.nook ? job.nook.matrix : (typeof room.inverted === 'number' ? M.kit.roomMatrix(room) : null),
      rng: M.rng(SCENERY_SEED + i),
      collide: function (s) { shapes.push(s); return s; },
      lamp: function (o) {
        lamps.push({ at: o.at.slice(), color: o.color ? new THREE.Color(o.color) : pal.lamp.clone(), power: o.power || 10, range: o.range || 10, d: 0, room: room.id });
      },
      animate: function (fn) { animations.push(fn); },
      hasRoom: function (id) { var r = M.getRoom(id); return !!(r && !r._bad); },
      annexes: M.rooms().filter(function (r) { return r.kind === 'annex' && r.parent === room.id && !r._bad; }),
      aimSun: function (dir, target) { if (room.kind === 'hub') aimSun(dir, target); },
      solve: function () { solvePuzzle(byId(job.def.id)); },
      isSolved: function () { return solved.has(job.def.id); }
    };
    ctx.kit = kit.builder(ctx);
    return ctx;
  }

  // A pedestal exhibit's surroundings (in the nook frame): the pedestal, a lamp over it (one of
  // the lamps sharing the real lights) and a pool of its light on the nook's back wall
  function buildPedestal(ctx) {
    var k = ctx.kit, P = M.kit.PEDESTAL;
    k.pedestal();
    var pool = new THREE.PlaneGeometry(2.6, 2.6); pool.translate(0, 0.95, -P.back + 0.03);
    k.add(pool, kit.mat.pool);
    var floorPool = new THREE.PlaneGeometry(2.2, 2.2); floorPool.rotateX(-Math.PI / 2); floorPool.translate(0, -P.top + 0.02, 0);
    k.add(floorPool, kit.mat.pool);
    ctx.lamp({ at: k.toWorld(0, 2.9, 0.35).toArray(), power: 6, range: 5 });
  }
  // The exhibits' rings: one mesh for them all (kit.mat.ring pulses in step()), except a
  // find-the-spot puzzle's, its own mesh, hidden until the spot is found
  function buildRings() {
    if (!shows.length) return;
    var group = new THREE.Group();
    group.name = 'exhibit-rings';
    scene.add(group);
    var b = kit.builder({ THREE: THREE, group: group, frame: M.frame(0), collide: function () {} });
    function ringGeo(s) { return floorDisc(s.ring, RING.r * 2.3, 0.025); }
    shows.forEach(function (s) {
      if (s.ringHidden) {
        s.ringMesh = new THREE.Mesh(ringGeo(s), kit.mat.ring);
        s.ringMesh.renderOrder = 2;
        s.ringMesh.visible = solved.has(s.def.id);
        group.add(s.ringMesh);
      } else b.addWorld(ringGeo(s), kit.mat.ring);
    });
    b.flush();
  }

  // a square plane lying on the floor at p (along "up" there), raised by lift
  var _fq2 = new Q(), _fu2 = new V3();
  function floorDisc(p, size, lift) {
    var g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2);
    upAt(p, _fu2);
    g.applyQuaternion(_fq2.setFromUnitVectors(WORLD_UP, _fu2));
    g.translate(p.x + _fu2.x * lift, p.y + _fu2.y * lift, p.z + _fu2.z * lift);
    return g;
  }

  // Skips (ROOM skips): rings at a passage's ends, shown only under reduced motion; E fades you
  // through. One mesh for them all, its own material (kit.mat.ring's pulse is copied in step())
  var skips = [], skipMesh = null;
  function buildSkips() {
    var b = null;
    M.rooms().forEach(function (r) {
      if (r._bad) return;
      (r.skips || []).forEach(function (sk) {
        var it = { at: new V3().fromArray(sk.at), to: new V3().fromArray(sk.to), facing: sk.facing || 0, label: sk.label };
        skips.push(it);
        if (!b) b = [];
        b.push(floorDisc(it.at, RING.r * 2.3, 0.025));
      });
    });
    if (!b) return;
    skipMesh = new THREE.Mesh(b.length === 1 ? b[0] : THREE.mergeGeometries(b, false), kit.mat.ring);
    skipMesh.name = 'skip-rings'; skipMesh.renderOrder = 2; skipMesh.visible = reducedMotion();
    scene.add(skipMesh);
  }
  function skipThrough(sk) {
    if (seq || mode !== 'walk') return false;
    closeBubble(false);
    setPrompt(null);
    runSeq([fades(TIME.fadeOut, 0, 1), once(function () { placeAt(sk.to, sk.facing); }), fades(TIME.fadeIn, 1, 0)]);
    canvas.focus({ preventScroll: true });
    return true;
  }

  // The moon circle, where the hub says (ROOM, moon)
  function buildMoonCircle() {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0];
    if (!hub || !Array.isArray(hub.moon)) return;
    var c = moon.circle(hub.moon[0], hub.moon[1]);
    c.at = new V3(hub.moon[0], 0, hub.moon[1]);
    c.fill(shardsPlaced);
    scene.add(c.root);
    moonCircle = c;
  }

  // The warp stones: a low glowing stone beside each warp point, to the left of where you arrive
  function buildWarpStones() {
    var group = new THREE.Group();
    group.name = 'warp-stones';
    scene.add(group);
    var ctx = { THREE: THREE, group: group, frame: M.frame(0), collide: function () {} };
    var b = kit.builder(ctx);
    M.rooms().forEach(function (r) {
      if (r._bad) return;
      (r.warps || []).forEach(function (w) {
        var f = (w.facing || 0) * Math.PI / 180;
        var at = w.stone || [w.at[0] - Math.cos(f) * 1.1, w.at[1], w.at[2] - Math.sin(f) * 1.1];
        var p = new V3().fromArray(at), u = upAt(p, new V3());   // on the floor, wherever "down" points
        var g = new THREE.CylinderGeometry(0.3, 0.38, 0.12, 6);
        g.applyQuaternion(_fq2.setFromUnitVectors(WORLD_UP, u)); g.translate(p.x + u.x * 0.06, p.y + u.y * 0.06, p.z + u.z * 0.06);
        b.addWorld(g, kit.mat.warp, { shadow: false });
        b.addWorld(floorDisc(p, 1.5, 0.13), kit.mat.warpGlow);
      });
    });
    b.flush();
  }

  // Fit the sun's shadow box to the registered rooms' outlines, so roofed rooms stay shaded
  function fitShadow() {
    var xs = [], zs = [];
    M.rooms().forEach(function (r) {
      if (r._bad) return;
      (r.outline || []).forEach(function (poly) { poly.forEach(function (p) { xs.push(p[0]); zs.push(p[1]); }); });
    });
    if (!xs.length) return;
    var x0 = Math.min.apply(null, xs) - 2, x1 = Math.max.apply(null, xs) + 2, z0 = Math.min.apply(null, zs) - 2, z1 = Math.max.apply(null, zs) + 2;
    var centre = new V3((x0 + x1) / 2, 0, (z0 + z1) / 2);
    sun.target.position.copy(centre);
    sun.position.copy(centre).addScaledVector(sunDir, 100);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    var sc = sun.shadow.camera, lv = new THREE.Matrix4().lookAt(sun.position, sun.target.position, new V3(0, 1, 0));
    lv.setPosition(sun.position); lv.invert();
    var lo = new V3(Infinity, Infinity, Infinity), hi = new V3(-Infinity, -Infinity, -Infinity), p = new V3();
    [x0, x1].forEach(function (x) { [z0, z1].forEach(function (z) { [-1, 26].forEach(function (y) { p.set(x, y, z).applyMatrix4(lv); lo.min(p); hi.max(p); }); }); });
    var w = Math.min(SHADOW_MAX, hi.x - lo.x), h = Math.min(SHADOW_MAX, hi.y - lo.y), cx = (lo.x + hi.x) / 2, cy = (lo.y + hi.y) / 2;
    sc.left = cx - w / 2; sc.right = cx + w / 2; sc.bottom = cy - h / 2; sc.top = cy + h / 2;
    sc.near = Math.max(1, -hi.z - 5); sc.far = -lo.z + 5;
    sc.updateProjectionMatrix();
    // wider than the cap: the box keeps its size and follows the camera, in whole texels (so the
    // shadows' edges don't crawl as it moves); the sun stays where it is
    var fx = hi.x - lo.x > SHADOW_MAX, fy = hi.y - lo.y > SHADOW_MAX;
    shadowFollow = fx || fy ? { lv: lv, w: w, h: h, fx: fx, fy: fy, x0: cx, y0: cy, tx: w / sun.shadow.mapSize.x, ty: h / sun.shadow.mapSize.y, cx: NaN, cy: NaN } : null;
  }
  var shadowFollow = null, _sv = new V3();
  function followShadow(eye) {
    var f = shadowFollow;
    if (!f) return;
    _sv.copy(eye).applyMatrix4(f.lv);
    var cx = f.fx ? Math.round(_sv.x / f.tx) * f.tx : f.x0, cy = f.fy ? Math.round(_sv.y / f.ty) * f.ty : f.y0;
    if (cx === f.cx && cy === f.cy) return;
    f.cx = cx; f.cy = cy;
    var sc = sun.shadow.camera;
    sc.left = cx - f.w / 2; sc.right = cx + f.w / 2; sc.bottom = cy - f.h / 2; sc.top = cy + f.h / 2;
    sc.updateProjectionMatrix();
  }

  // a built exhibit: where its ring is, which way it faces, and (a pedestal) the lean toward its model
  function showFor(job, hooks) {
    var d = job.def, s = { def: d, kind: d.kind, hooks: d.kind === 'full' ? hooks || {} : null, space: null };
    if (job.nook) {
      s.nook = job.nook; s.ring = new V3().fromArray(job.nook.ring); s.facing = job.nook.facing;
      s.lean = newPose();
      s.lean.eye.set(0, 0.45, 1.35).applyMatrix4(job.nook.matrix);
      s.lean.look.set(0, 0.25, 0).applyMatrix4(job.nook.matrix);
      s.lean.up.set(0, 1, 0).transformDirection(job.nook.matrix);   // the nook's up (an inverted room's points down the world)
    } else { s.ring = new V3().fromArray(d.ring.at); s.facing = d.ring.facing || 0; }
    // in an inverted room the views' "up" is the room's, and orbit views turn in its terms
    var roll = M.kit.rollOf(job.room);
    if (roll) { s.roll = new Q().setFromRotationMatrix(roll); s.rollInv = s.roll.clone().invert(); s.roomUp = new V3(0, 1, 0).applyQuaternion(s.roll); }
    if (d.puzzle && d.spot && d.kind === 'full') {
      s.ringHidden = true;
      s.spot = { eye: new V3().fromArray(d.spot.eye), look: new V3().fromArray(d.spot.look), within: d.spot.within || 0.6, cos: Math.cos((d.spot.angle || 25) * D2R) };
    }
    return s;
  }

  function build() {
    problems = M.check();
    if (problems.length && DEV) problems.forEach(function (p) {
      console[p.level === 'error' ? 'error' : 'warn']('[museum] ' + p.where + ': ' + p.text);
    });
    var rooms = M.rooms().filter(function (r) { return !r._bad; });
    var exhibits = M.exhibits().filter(function (x) { return !x._bad; });
    var jobs = rooms.map(function (r) { return { label: r.name, def: r, room: r, type: 'room' }; })
      .concat(exhibits.map(function (x) {
        var room = M.getRoom(x.room), job = { label: x.title, def: x, room: room, type: 'exhibit' };
        // an inverted room's nook is worked out before the roll (its frame not mirrored), then rolled with it
        if (x.kind === 'pedestal') job.nook = M.kit.nook(M.frame(room.bearing || 0, typeof room.inverted === 'number' ? false : room.mirrored), room.bays[x.slot.bay - 1], x.slot.side, M.kit.rollOf(room));
        return job;
      }));
    var i = 0;
    progress(0, jobs.length + 1, 'Building the museum…');
    function next() {
      if (i >= jobs.length) return Promise.resolve();
      var job = jobs[i];
      progress(i, jobs.length + 1, 'Building ' + (job.type === 'room' ? 'the ' : '') + job.label + '…');
      return nextFrame().then(function () {
        var group = new THREE.Group();
        group.name = job.type + ':' + job.def.id;
        scene.add(group);
        var shapes = [], nLamps = lamps.length, nAnims = animations.length;
        try {
          var ctx = contextFor(job, group, i, shapes);
          if (job.nook) buildPedestal(ctx);
          var hooks = job.def.build(ctx);
          ctx.kit.flush();
          shapes.forEach(function (s) { world.add(s); });
          if (job.type === 'exhibit') { var sh = showFor(job, hooks); sh.group = group; shows.push(sh); }
        } catch (err) {
          scene.remove(group);
          lamps.length = nLamps; animations.length = nAnims;
          job.def._bad = true;
          problems.push({ level: 'error', where: job.type + ' ' + job.def.id, text: 'build() failed: ' + err.message });
          console.error('[museum] ' + job.type + ' ' + job.def.id + ': build() failed', err);
        }
        i++;
        return next();
      });
    }
    return next().then(function () {
      // "up" first: the warp stones, rings and skips lie on the floor wherever "down" points
      upRooms = M.rooms().filter(function (r) { return !r._bad && typeof r.up === 'function'; });
      carryRooms = M.rooms().filter(function (r) { return !r._bad && typeof r.carry === 'function'; });
      buildWarpStones();
      buildRings();
      buildSkips();
      buildMoonCircle();
      world.build();
      fitShadow();
    });
  }

  build().then(function () {
    progress(1, 1);
    applyQuality();
    goToStart();
    step(0);
    renderer.compile(scene, camera);
    ready = true;
    canvas.hidden = false;
    resize();
    draw(performance.now());   // draw once before the loading screen goes, so nothing flashes
    show(null);
    updateCounter();
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D view of the museum. W A S D or the up and down arrow keys move you (hold Shift to walk); the left and right arrow keys turn the camera. E steps into an exhibit when you stand in its ring, takes a moon shard and, on the moon circle in the middle of the rotunda, places your shards; F talks to the fox, who can warp you to any room.' +
      (DEV ? ' Dev: V switches to a free camera, C shows the collision shapes, Home goes back to the start.' : ''));
    if (DEV) {
      $('readout').hidden = false;
      readout();
      walkHint = 'Dev: V free camera (W A S D / ↑ ↓ fly, ← → turn, Q / E down and up, Shift faster), C collision shapes, Home back to the start. E acts, F the fox.';
      setHint();
    }
    start();
  }).catch(function (err) {
    console.error('[museum] start-up failed', err);
    fail('Something went wrong', 'The museum couldn’t be built on this device. Reload to try again.');
  });

  if (DEV) {
    window.__museum = {
      view: function (x, y, z, yawDeg, pitchDeg) {
        setFree(true);
        view.x = x; view.y = y; view.z = z;
        view.yaw = (yawDeg || 0) * D2R; view.pitch = (pitchDeg || 0) * D2R;
        placeFreeCamera();
      },
      follow: function () { setFree(false); step(0); },
      place: function (x, y, z, facingDeg) { setFree(false); placeAt(new V3(x, y, z), facingDeg || 0); step(0); },
      warp: function (id) {
        var w = null;
        M.rooms().forEach(function (r) { (r.warps || []).forEach(function (x) { if (x.id === id) w = x; }); });
        if (!w) return false;
        setFree(false); placeAt(new V3().fromArray(w.at), w.facing || 0); step(0);
        return true;
      },
      tick: function (seconds, keyList, fixed) {
        var ks = keyList || [], dt = fixed || 1 / 60, n = Math.round(seconds / dt);
        ks.forEach(function (k) { keys.add(k); });
        for (var i = 0; i < n; i++) { step(dt); animate(clock, dt); }
        ks.forEach(function (k) { keys.delete(k); });
      },
      cam: function (yawDeg, pitchDeg, zoom) {
        if (yawDeg != null) cam.yaw = -yawDeg * D2R;
        if (pitchDeg != null) cam.pitch = pitchDeg * D2R;
        if (zoom != null) cam.zoom = zoom;
        cam.cur = 9; cam.lastManual = clock;
        if (!free) step(0);
      },
      motion: function (reduced) { motionOverride = reduced == null ? null : !!reduced; },
      loop: function (on) { if (on) { running = false; start(); } else running = false; },
      render: function (t) { draw(t == null ? performance.now() : t * 1000); },
      state: function () {
        var room = roomAt(ctl.pos);
        function r3(v) { return v.toArray().map(function (n) { return +n.toFixed(3); }); }
        return {
          ready: ready, running: running, quality: quality, free: free, reduced: reducedMotion(),
          pos: r3(ctl.pos), up: r3(ctl.up), upS: r3(ctl.upS), grounded: ctl.grounded, speed: +ctl.speed.toFixed(2),
          facing: +((((-ctl.heading / D2R) % 360) + 360) % 360).toFixed(1), room: room ? room.id : null,
          camPos: r3(camera.position), camDist: +cam.cur.toFixed(2), camYaw: +((((-cam.yaw / D2R) % 360) + 360) % 360).toFixed(1), zoom: cam.zoom, characterShown: traveler.root.visible,
          fox: r3(fox.pos), foxDist: +fox.pos.distanceTo(ctl.pos).toFixed(2), foxFacing: +((((-fox.heading / D2R) % 360) + 360) % 360).toFixed(1), foxSit: +fox.sit.toFixed(2), foxBlink: fox.blink > 0, foxModel: Object.assign({}, foxModel.root.userData.fox),
          calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: world.shapes.length, lamps: lamps.length, lampsLit: lampsLit,
          view: Object.assign({}, view),
          mode: mode, exhibit: open ? open.def.id : null, exhibitView: open ? curView().id : null, viewing: viewing, inside: inside,
          moving: !!seq, fade: +fadeA.toFixed(2), prompt: promptKey, bubble: bubbleOpen, foxVis: +foxVis.toFixed(2),
          exhibits: shows.map(function (s) { return { id: s.def.id, kind: s.kind, ring: r3(s.ring), facing: +s.facing.toFixed(1) }; }),
          seen: Array.from(seen), visited: Array.from(visited),
          puzzles: { solved: Array.from(solved), piece: pieceI, dragging: !!pieceDrag },
          shards: { found: shardsFound, carried: shardsCarried, placed: shardsPlaced, filling: !!filling,
            out: shardList.map(function (sh) { return { id: sh.id, state: sh.state, pos: r3(sh.pos), alpha: +sh.model.root.children[0].material.opacity.toFixed(2) }; }) },
          counter: $('shardCount').hidden ? null : $('shardNum').textContent
        };
      },
      problems: function () { return problems.slice(); },
      act: function () { setPrompt(findTarget()); return act(); },
      enter: function (id) {
        var sh = shows.filter(function (x) { return x.def.id === id; })[0];
        if (!sh) return false;
        if (mode === 'view') return false;
        setFree(false); placeAt(sh.ring, sh.facing); step(0);
        return enterExhibit(sh);
      },
      leave: function () { return leaveExhibit(); },
      show: function (id) {
        if (!viewing) return false;
        var i = open.def.views.map(function (v) { return v.id; }).indexOf(id);
        if (i < 0) return false;
        openView(i); return true;
      },
      placard: function () { openPlacard(); return !!open; },
      fox: function () { return openBubble(); },
      directory: function () { return openDirectory(); },
      go: function (id) { return warpTo(id); },
      solve: function (id) { return solvePuzzle(byId(id)); },
      piece: function (i) { setPieceFocus(i); return pieceI; },
      quality: setQuality,
      shapes: function (on) { showShapes(on !== false); },
      probe: function (x, y, z) {
        var p = new V3(x, y, z), t = world.floorRay(p, new V3(0, -1, 0), 50);
        return { inside: world.inside(p, 0), floorBelow: t == null ? null : +(y - t).toFixed(3) };
      },
      map: function (x0, z0, x1, z1, stepM, y) {
        var rows = [], p = new V3();
        for (var z = z0; z <= z1 + 1e-9; z += stepM) {
          var row = '';
          for (var x = x0; x <= x1 + 1e-9; x += stepM) row += world.inside(p.set(x, y, z), 0) ? '#' : '.';
          rows.push(row);
        }
        return rows.join('\n');
      }
    };
  }
})();
