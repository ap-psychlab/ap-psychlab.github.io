/* Digital Hall of Illusions — the page: WebGL check, loading screen, renderer, lights and sky,
   the quality setting, building the registered rooms and exhibits (registry.js) with the kit
   (kit.js) and their collision shapes (collision.js), the warp stones, the view and ?dev.
   Steps 5–6: the camera stands at the start and looks around; walking (step 7), exhibits and
   the fox (step 8) come later.

   Test options:
     ?dev   readout (frame time, draw calls, triangles, size, camera, quality, lamps lit,
            collision shapes, registry problems), the registry's problems in the console, a free
            camera (W A S D or ↑ ↓ to fly, Q / E down and up, Shift faster, Home back to the
            start), C shows the collision shapes, and window.__museum for scripted screenshots:
            .view(x, y, z, yawDeg, pitchDeg), .render(), .state(), .problems(), .quality("low"),
            .probe(x, y, z) (inside a shape? how far down to the floor?), .map(x0, z0, x1, z1,
            step, y) (a text map of the collision shapes at height y), .shapes(on)
   No player-facing randomness, so no ?seed (the scenery uses a fixed seed: registry.js rng).
   Drawing is on demand: a frame is drawn only when something changed (step 7 draws every frame
   while the player moves), and never while the page is covered (APPSYCH_UI.pause), except once
   after the quality setting changes, so the change shows behind the settings popover. */
(function () {
  'use strict';
  var UI = window.APPSYCH_UI, M = window.APPSYCH_MUSEUM;
  var params = new URLSearchParams(location.search);
  var DEV = params.has('dev');
  var EYE = 1.6;              // eye height for the stand-in view (m)
  var PIXEL_RATIO = { high: 1.5, low: 1 };   // caps
  var HEMI = { high: 0.95, low: 1.15 };      // Low has no sun, so the sky light makes up for it
  var LAMP_SLOTS = 4;         // real lights for the lamps nearest the camera (a fixed number: no shader recompiles)
  var SHADOW_MAX = 90;        // the sun's shadow box grows to fit the rooms, up to this size (m)
  var SCENERY_SEED = 7;
  var QUALITY_KEY = 'illusion-museum.quality';

  function $(id) { return document.getElementById(id); }
  var stage = $('stage'), canvas = $('view');

  function show(id) {
    ['loading', 'noGl', 'failed'].forEach(function (m) { $(m).hidden = m !== id; });
    $('stageHint').hidden = id === 'noGl' || id === 'failed';
  }
  function fail(title, text) {
    $('failTitle').textContent = title;
    $('failText').textContent = text;
    canvas.hidden = true;
    show('failed');
  }
  $('reloadBtn').addEventListener('click', function () { location.reload(); });

  /* ---------- Can this device draw it? ---------- */
  if (!window.THREE || !M || !M.collision || !M.kit) {
    fail('The museum didn’t load', 'Part of this activity didn’t download. Check your connection and reload the page.');
    return;
  }
  var THREE = window.THREE;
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
  var PAL_NAMES = ['stone', 'stone-dark', 'floor-a', 'floor-b', 'grout', 'moss', 'grass', 'grass-deep',
    'sky-top', 'sky-horizon', 'sky-light', 'sun', 'haze', 'bounce', 'shaft', 'glow', 'lamp', 'warp'];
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

  /* ---------- Scene, sky and light ---------- */
  var scene = new THREE.Scene();
  scene.background = pal.skyHorizon.clone();
  scene.fog = new THREE.Fog(pal.haze, 32, 115);

  var sunDir = new THREE.Vector3(0.6, 0.66, -0.45).normalize();   // toward the sun; the hub aims it through the dome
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

  var hemi = new THREE.HemisphereLight(pal.skyLight, pal.bounce, HEMI[quality]);
  var sun = new THREE.DirectionalLight(pal.sun, 3.4);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  function aimSun(dir, target) {
    sunDir.copy(dir).normalize();
    sun.target.position.copy(target);
    sun.position.copy(target).addScaledVector(sunDir, 80);
  }
  aimSun(sunDir, new THREE.Vector3());

  // Lamps: rooms register them (ctx.lamp); the nearest few get one of a fixed set of real lights
  var lamps = [], lampLights = [], lampsLit = 0;
  for (var li = 0; li < LAMP_SLOTS; li++) {
    var pl = new THREE.PointLight(pal.lamp, 0, 10, 1.6);
    lampLights.push(pl); scene.add(pl);
  }
  var _lp = new THREE.Vector3();
  function updateLamps(eye) {
    lamps.forEach(function (l) { l.d = _lp.fromArray(l.at).distanceTo(eye); });
    var near = lamps.filter(function (l) { return l.d < l.range + 26; }).sort(function (a, b) { return a.d - b.d; });
    lampsLit = Math.min(LAMP_SLOTS, near.length);
    lampLights.forEach(function (pl, i) {
      var l = near[i];
      if (!l) { pl.intensity = 0; return; }
      pl.position.fromArray(l.at);
      pl.color.copy(l.color);
      pl.distance = l.range;
      pl.intensity = l.power * Math.min(1, (l.range + 26 - l.d) / 8);   // fades out before it's dropped
    });
  }

  var camera = new THREE.PerspectiveCamera(55, 1, 0.05, 600);
  camera.rotation.order = 'YXZ';

  /* ---------- View: where the camera stands and looks ---------- */
  var view = { x: 0, y: EYE, z: 0, yaw: 0, pitch: 0 };   // yaw: compass radians (0 north); pitch: up +
  function placeCamera() {
    sky.position.set(view.x, 0, view.z);
    camera.position.set(view.x, view.y, view.z);
    camera.rotation.set(view.pitch, -view.yaw, 0);
    updateLamps(camera.position);
  }
  function goToStart() {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0];
    var w = hub && hub.warps.filter(function (x) { return x.id === hub.start; })[0];
    view.x = w ? w.at[0] : 0; view.z = w ? w.at[2] : 0; view.y = (w ? w.at[1] : 0) + EYE;
    view.yaw = (w ? w.facing || 0 : 0) * Math.PI / 180;
    view.pitch = 0.12;   // a little up, toward the arch and the dome
  }

  /* ---------- Reduced motion: animations (ctx.animate) don't run ---------- */
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reducedMotion() { return !!(motionQuery && motionQuery.matches); }
  var animations = [];
  function animate(t, dt) {
    if (reducedMotion()) return;
    for (var i = 0; i < animations.length; i++) animations[i](t, dt);
  }

  /* ---------- Drawing on demand ---------- */
  var ready = false, frameQueued = false, lastFrame = 0, frameMs = 0, fps = 0;
  function paused() { return UI && UI.pause ? UI.pause.active() : document.hidden; }
  function invalidate() {
    if (frameQueued || !ready) return;
    frameQueued = true;
    requestAnimationFrame(frame);
  }
  function draw(now) {
    placeCamera();
    animate(now / 1000, 0);
    var t0 = performance.now();
    renderer.render(scene, camera);
    frameMs = performance.now() - t0;
    if (DEV) readout();
  }
  function frame(now) {
    frameQueued = false;
    if (paused()) return;          // resumes through pause.onChange
    var dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    var moving = devFly(dt);
    draw(now);
    if (dt) fps = fps ? fps * 0.9 + (1 / dt) * 0.1 : 1 / dt;
    if (moving) invalidate(); else lastFrame = 0;
  }

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    invalidate();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);

  if (UI && UI.pause) UI.pause.onChange(function (on) {
    if (on) keys = {};
    else invalidate();
  });
  if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', invalidate);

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

  /* ---------- Looking around: drag, or ← → (and ↑ ↓ with ?dev's free camera) ---------- */
  var drag = null;
  var PITCH_MAX = 1.2;
  function look(dYaw, dPitch) {
    view.yaw += dYaw;
    view.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, view.pitch + dPitch));
    invalidate();
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (!ready) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var k = 2.4 / Math.max(300, stage.clientWidth);   // a drag across the stage turns about 140°
    look((e.clientX - drag.x) * k, -(e.clientY - drag.y) * k);   // as in the prototype: drag right to turn right, down to look down
    drag.x = e.clientX; drag.y = e.clientY;
  });
  function endDrag(e) { if (drag && e.pointerId === drag.id) drag = null; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  var keys = {};
  var TURN_KEYS = { ArrowLeft: -1, ArrowRight: 1 };
  canvas.addEventListener('keydown', function (e) {
    if (!ready || paused() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (TURN_KEYS[e.key]) { look(TURN_KEYS[e.key] * 0.12, 0); e.preventDefault(); return; }
    if (!DEV) return;
    if (e.key === 'Home') { goToStart(); invalidate(); e.preventDefault(); return; }
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'c' && !e.repeat) { showShapes(!shapesShown); invalidate(); e.preventDefault(); return; }
    if (FLY[k]) { keys[k] = true; e.preventDefault(); invalidate(); }
    if (e.key === 'Shift') keys.shift = true;
  });
  canvas.addEventListener('keyup', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    delete keys[k];
    if (e.key === 'Shift') delete keys.shift;
  });
  canvas.addEventListener('blur', function () { keys = {}; });

  /* ?dev free camera: fly with W A S D / ↑ ↓, Q / E down and up, Shift faster */
  var FLY = { w: [1, 0, 0], ArrowUp: [1, 0, 0], s: [-1, 0, 0], ArrowDown: [-1, 0, 0], a: [0, -1, 0], d: [0, 1, 0], q: [0, 0, -1], e: [0, 0, 1] };
  function devFly(dt) {
    if (!DEV) return false;
    var f = 0, r = 0, u = 0, any = false;
    Object.keys(keys).forEach(function (k) { var v = FLY[k]; if (v) { f += v[0]; r += v[1]; u += v[2]; any = true; } });
    if (!any) return false;
    var sp = (keys.shift ? 18 : 5) * dt;
    var sy = Math.sin(view.yaw), cy = Math.cos(view.yaw);
    view.x += (sy * f + cy * r) * sp;
    view.z += (-cy * f + sy * r) * sp;
    view.y = Math.max(0.2, view.y + u * sp);
    return true;
  }

  /* ---------- Collision world (the character walks in it from step 7) ---------- */
  var world = new M.collision.World();

  /* ?dev: the collision shapes as lines (C) */
  var shapesShown = false, shapeLines = null;
  function showShapes(on) {
    shapesShown = on;
    if (on && !shapeLines) {
      var pts = [], v = new THREE.Vector3();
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
              pts.push(new THREE.Vector3(s.x + Math.cos(a0) * s.R, y, s.z + Math.sin(a0) * s.R), new THREE.Vector3(s.x + Math.cos(a1) * s.R, y, s.z + Math.sin(a1) * s.R));
            });
            if (k % 4 === 0) pts.push(new THREE.Vector3(s.x + Math.cos(a0) * s.R, s.y0, s.z + Math.sin(a0) * s.R), new THREE.Vector3(s.x + Math.cos(a0) * s.R, s.y1, s.z + Math.sin(a0) * s.R));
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
  function readout() {
    var info = renderer.info.render, size = renderer.getDrawingBufferSize(new THREE.Vector2());
    var deg = ((view.yaw * 180 / Math.PI) % 360 + 360) % 360;
    var errs = problems.filter(function (p) { return p.level === 'error'; }).length;
    $('readout').textContent =
      (fps ? Math.round(fps) + ' fps · ' : '') + frameMs.toFixed(1) + ' ms to submit\n' +
      info.calls + ' draw calls · ' + (info.triangles / 1000).toFixed(1) + 'k triangles\n' +
      size.x + '×' + size.y + ' px (ratio ' + renderer.getPixelRatio().toFixed(2) + ') · ' + (quality === 'high' ? 'High' : 'Low') + '\n' +
      'camera ' + view.x.toFixed(1) + ', ' + view.y.toFixed(1) + ', ' + view.z.toFixed(1) + ' facing ' + Math.round(deg) + '°\n' +
      lampsLit + ' of ' + lamps.length + ' lamps lit · ' + world.shapes.length + ' collision shapes' + (shapesShown ? ' (shown)' : ' (C shows)') + '\n' +
      M.rooms().length + ' rooms · ' + M.exhibits().length + ' exhibits · ' +
      (problems.length ? errs + ' errors, ' + (problems.length - errs) + ' warnings (console)' : 'registry OK');
  }

  /* ---------- Build what's registered, with progress ---------- */
  var kit = M.kit.create(THREE, pal);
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
    var centre = new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2);
    sun.target.position.copy(centre);
    sun.position.copy(centre).addScaledVector(sunDir, 100);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    var cam = sun.shadow.camera, lv = new THREE.Matrix4().lookAt(sun.position, sun.target.position, new THREE.Vector3(0, 1, 0));
    lv.setPosition(sun.position); lv.invert();
    var lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity), p = new THREE.Vector3();
    [x0, x1].forEach(function (x) { [z0, z1].forEach(function (z) { [-1, 26].forEach(function (y) { p.set(x, y, z).applyMatrix4(lv); lo.min(p); hi.max(p); }); }); });
    var w = Math.min(SHADOW_MAX, hi.x - lo.x), h = Math.min(SHADOW_MAX, hi.y - lo.y), cx = (lo.x + hi.x) / 2, cy = (lo.y + hi.y) / 2;
    cam.left = cx - w / 2; cam.right = cx + w / 2; cam.bottom = cy - h / 2; cam.top = cy + h / 2;
    cam.near = Math.max(1, -hi.z - 5); cam.far = -lo.z + 5;
    cam.updateProjectionMatrix();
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
    function step() {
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
          problems.push({ level: 'error', where: job.type + ' ' + job.def.id, text: 'build() failed: ' + err.message });
          console.error('[museum] ' + job.type + ' ' + job.def.id + ': build() failed', err);
        }
        i++;
        return step();
      });
    }
    return step().then(function () {
      buildWarpStones();
      world.build();
      fitShadow();
    });
  }

  goToStart();
  build().then(function () {
    progress(1, 1);
    applyQuality();
    placeCamera();
    renderer.compile(scene, camera);
    ready = true;
    canvas.hidden = false;
    resize();
    draw(performance.now());   // draw once before the loading screen goes, so nothing flashes
    show(null);
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D view of the museum’s rotunda, looking toward the Depth wing. Drag, or press the left and right arrow keys, to look around.' +
      (DEV ? ' Free camera: W A S D to fly.' : ''));
    if (DEV) {
      $('readout').hidden = false;
      readout();
      $('stageHint').textContent = 'Dev: drag or ← → to look; W A S D or ↑ ↓ to fly, Q / E down and up, Shift faster, Home back to the start, C collision shapes.';
    } else {
      $('stageHint').textContent = 'A first look at the museum: drag, or press ← →, to look around. Walking, the exhibits and the fox are on their way.';
    }
    invalidate();
  });

  if (DEV) {
    window.__museum = {
      view: function (x, y, z, yawDeg, pitchDeg) {
        view.x = x; view.y = y; view.z = z;
        view.yaw = (yawDeg || 0) * Math.PI / 180; view.pitch = (pitchDeg || 0) * Math.PI / 180;
        placeCamera();
      },
      render: function (t) { draw(t == null ? performance.now() : t * 1000); },
      state: function () { return { ready: ready, quality: quality, view: Object.assign({}, view), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: world.shapes.length, lamps: lamps.length, lampsLit: lampsLit }; },
      problems: function () { return problems.slice(); },
      quality: setQuality,
      shapes: function (on) { showShapes(on !== false); },
      probe: function (x, y, z) {
        var p = new THREE.Vector3(x, y, z), t = world.floorRay(p, new THREE.Vector3(0, -1, 0), 50);
        return { inside: world.inside(p, 0), floorBelow: t == null ? null : +(y - t).toFixed(3) };
      },
      map: function (x0, z0, x1, z1, step, y) {
        var rows = [], p = new THREE.Vector3();
        for (var z = z0; z <= z1 + 1e-9; z += step) {
          var row = '';
          for (var x = x0; x <= x1 + 1e-9; x += step) row += world.inside(p.set(x, y, z), 0) ? '#' : '.';
          rows.push(row);
        }
        return rows.join('\n');
      }
    };
  }
})();
