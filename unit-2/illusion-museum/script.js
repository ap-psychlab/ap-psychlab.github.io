/* Digital Hall of Illusions — the page: WebGL check, loading screen, renderer, lights and sky,
   the quality setting, building the registered rooms and exhibits (registry.js) with the kit
   (kit.js) and their collision shapes (collision.js), the warp stones, the character (its model
   in traveler.js) and its controller, the follow camera, the fox (its model in fox.js) following
   your footsteps, the draw loop, and ?dev. Exhibits, the prompt and the fox's warps: step 8.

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
            .map(x0, z0, x1, z1, step, y)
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
  var SHADOW_MAX = 90;        // the sun's shadow box grows to fit the rooms, up to this size (m)
  var SCENERY_SEED = 7;
  var QUALITY_KEY = 'illusion-museum.quality';
  // the character and the camera (your playtest of Prototype v5; plan, Character, camera and controls)
  var MOVE = { walk: 1.9, run: 5.2 };                 // m/s; running is the default, Shift walks
  var CAM = { dist: 5.0, height: 1.55, pitch: 16, fov: 55, zoomMin: 0.45, zoomMax: 1.7, hideBelow: 0.7, followAfter: 1.2 };
  var BODY = { radius: 0.3, spheres: [0.65, 1.35], stepUp: 0.45, snap: 0.4, gravity: 20 };
  var FOX = { gap: 1.8, side: 0.75, blinkAfter: 9, talk: 1.4 };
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
  if (!window.THREE || !M || !M.collision || !M.kit || !M.traveler || !M.fox) {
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
    'legs', 'hood-shade', 'eyes', 'fox-core', 'fox-rim', 'fox-eye', 'fox-glow'];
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
      if (r._bad || !r.outline) continue;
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
    fox.heading = yaw; fox.vel.set(0, 0, 0); fox.blink = 0; fox.blinkTo = null; fox.sit = 0; fox.idle = 0;
    upAt(fox.pos, fox.up);
    foxModel.fade(1);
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
    ctl.pos.addScaledVector(ctl.vel, dt).addScaledVector(up, ctl.vUp * dt);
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
  var fox = { pos: new V3(), vel: new V3(), up: new V3(0, 1, 0), heading: 0, idle: 0, blink: 0, blinkTo: null, sit: 0, speed: 0 };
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
    if (fox.blink > 0) {   // fading out, then in beside the character
      fox.blink -= dt;
      foxModel.fade(Math.abs(fox.blink - 0.25) / 0.25);
      if (fox.blink < 0.25 && fox.blinkTo) { fox.pos.copy(fox.blinkTo); fox.blinkTo = null; }
      if (fox.blink <= 0) { fox.blink = 0; foxModel.fade(1); }
    } else if (dist > FOX.blinkAfter) { fox.blink = 0.5; fox.blinkTo = _ft.clone(); }
    var want = dist < 0.25 ? 0 : Math.min(MOVE.run * 1.25, dist * 2.6);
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
    if (keys.has('ArrowLeft')) turn += 1;
    if (keys.has('ArrowRight')) turn -= 1;
    if (turn) { cam.yaw += turn * 2.2 * dt; cam.lastManual = clock; }
    // swing in behind the character while it walks, unless the player turned the camera lately
    if (ctl.speed > 0.5 && clock - cam.lastManual > CAM.followAfter) {
      var d = ctl.heading - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 2.3) cam.yaw += d * (1 - Math.exp(-dt * 1.1 * ctl.speed / MOVE.run));
    }
    cam.dist = CAM.dist * cam.zoom;
    followPose(dt, cam.pos, cam.look);
    camera.position.copy(cam.pos); camera.up.copy(ctl.upS); camera.lookAt(cam.look);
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
    var reduced = reducedMotion();
    traveler.root.position.copy(ctl.vis);
    traveler.root.quaternion.copy(ctl.frameQ).multiply(_hq.setFromAxisAngle(WORLD_UP, ctl.heading));
    traveler.update(dt, ctl.speed, { walk: MOVE.walk, run: MOVE.run, reduced: reduced });
    foxModel.root.position.copy(fox.pos);
    foxModel.root.quaternion.copy(_fq.setFromUnitVectors(WORLD_UP, fox.up)).multiply(_hq.setFromAxisAngle(WORLD_UP, fox.heading));
    foxModel.update(dt, { speed: fox.speed, sit: fox.sit, reduced: reduced });
    if (free) { devFly(dt); placeFreeCamera(); traveler.root.visible = true; }
    else { stepCamera(dt); traveler.root.visible = cam.cur > CAM.hideBelow; }
    // the sky light follows the player's "up"; the sun fades as that "up" tilts away from the sky
    hemi.position.copy(ctl.upS);
    sun.intensity = SUN * Math.max(0, ctl.upS.y);
  }

  /* ---------- Drawing ---------- */
  var ready = false, running = false, lastFrame = 0, frameMs = 0, fps = 0, readoutAt = 0;
  function paused() { return UI && UI.pause ? UI.pause.active() : document.hidden; }
  function draw(now) {
    sky.position.set(camera.position.x, 0, camera.position.z);
    updateLamps(camera.position);
    var t0 = performance.now();
    renderer.render(scene, camera);
    frameMs = performance.now() - t0;
    if (DEV && (now - readoutAt > 250 || STILL)) { readoutAt = now; readout(); }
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
    scene.traverse(function (o) {
      if (o.userData.quality) o.visible = o.userData.quality === quality;
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; });
    });
    qualityBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quality') === quality ? 'true' : 'false'); });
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
  window.addEventListener('keydown', function (e) {
    if (!ready || paused() || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (DEV && !e.repeat) {
      if (e.code === 'KeyC') { showShapes(!shapesShown); e.preventDefault(); return; }
      if (e.code === 'KeyV') { setFree(!free); e.preventDefault(); return; }
      if (e.code === 'Home') { setFree(false); goToStart(); e.preventDefault(); return; }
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
    var r = canvas.getBoundingClientRect();
    if (e.pointerType === 'touch' && !free && e.clientX - r.left < r.width * 0.45 && joy.id == null) {
      joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; joy.active = true;
      var jd = $('joy');
      jd.hidden = false; jd.style.left = (e.clientX - r.left) + 'px'; jd.style.top = (e.clientY - r.top) + 'px';
      $('joyKnob').style.transform = '';
    } else looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (looks.size) canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', function (e) {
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
    cam.yaw -= ddx * s; cam.pitch = Math.max(-0.35, Math.min(1.2, cam.pitch + ddy * s)); cam.lastManual = clock;
  });
  function endPointer(e) {
    if (e.pointerId === joy.id) { joy.id = null; joy.active = false; joy.x = joy.y = 0; $('joy').hidden = true; }
    looks.delete(e.pointerId);
    if (!looks.size) canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', endPointer);
  canvas.addEventListener('wheel', function (e) {
    if (!ready) return;
    e.preventDefault();
    cam.zoom = Math.max(CAM.zoomMin, Math.min(CAM.zoomMax, cam.zoom * (e.deltaY > 0 ? 1.1 : 1 / 1.1)));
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
      rng: M.rng(SCENERY_SEED + i),
      collide: function (s) { shapes.push(s); return s; },
      lamp: function (o) {
        lamps.push({ at: o.at.slice(), color: o.color ? new THREE.Color(o.color) : pal.lamp.clone(), power: o.power || 10, range: o.range || 10, d: 0, room: room.id });
      },
      animate: function (fn) { animations.push(fn); },
      hasRoom: function (id) { var r = M.getRoom(id); return !!(r && !r._bad); },
      annexes: M.rooms().filter(function (r) { return r.kind === 'annex' && r.parent === room.id && !r._bad; }),
      aimSun: function (dir, target) { if (room.kind === 'hub') aimSun(dir, target); }
    };
    ctx.kit = kit.builder(ctx);
    return ctx;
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
        var g = new THREE.CylinderGeometry(0.3, 0.38, 0.12, 6); g.translate(at[0], at[1] + 0.06, at[2]);
        b.addWorld(g, kit.mat.warp, { shadow: false });
        var gl = new THREE.PlaneGeometry(1.5, 1.5); gl.rotateX(-Math.PI / 2); gl.translate(at[0], at[1] + 0.13, at[2]);
        b.addWorld(gl, kit.mat.warpGlow);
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
    if (DEV && (hi.x - lo.x > SHADOW_MAX || hi.y - lo.y > SHADOW_MAX)) console.warn('[museum] the rooms are wider than the sun’s shadow box (' + SHADOW_MAX + ' m): the shadow box needs to follow the player now');
  }

  function build() {
    problems = M.check();
    if (problems.length && DEV) problems.forEach(function (p) {
      console[p.level === 'error' ? 'error' : 'warn']('[museum] ' + p.where + ': ' + p.text);
    });
    var rooms = M.rooms().filter(function (r) { return !r._bad; });
    var exhibits = M.exhibits().filter(function (x) { return !x._bad; });
    var jobs = rooms.map(function (r) { return { label: r.name, def: r, room: r, type: 'room' }; })
      .concat(exhibits.map(function (x) { return { label: x.title, def: x, room: M.getRoom(x.room), type: 'exhibit' }; }));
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
          job.def.build(ctx);
          ctx.kit.flush();
          shapes.forEach(function (s) { world.add(s); });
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
      buildWarpStones();
      world.build();
      fitShadow();
      upRooms = M.rooms().filter(function (r) { return !r._bad && typeof r.up === 'function'; });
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
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D view of the museum. W A S D or the up and down arrow keys move you (hold Shift to walk); the left and right arrow keys turn the camera.' +
      (DEV ? ' Dev: V switches to a free camera, C shows the collision shapes, Home goes back to the start.' : ''));
    if (DEV) {
      $('readout').hidden = false;
      readout();
      $('stageHint').textContent = 'Dev: V free camera (W A S D / ↑ ↓ fly, ← → turn, Q / E down and up, Shift faster), C collision shapes, Home back to the start.';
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
          view: Object.assign({}, view)
        };
      },
      problems: function () { return problems.slice(); },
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
