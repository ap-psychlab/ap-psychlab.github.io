/* Digital Hall of Illusions — the page: WebGL check, loading screen, renderer, building the
   registered rooms and exhibits (registry.js), the view and the ?dev readout.
   Step 5 (the repo shell): the camera stands at the start and looks around; walking (step 7),
   exhibits and the fox (step 8) come later.

   Test options:
     ?dev   readout (frame time, draw calls, triangles, size, camera, registry problems), the
            registry's problems in the console, a free camera (W A S D or ↑ ↓ to fly, Q / E down
            and up, Shift faster, Home back to the start), and window.__museum for scripted
            screenshots: .view(x, y, z, yawDeg, pitchDeg), .render(), .state(), .problems()
   No player-facing randomness, so no ?seed (the scenery uses a fixed seed: registry.js rng).
   Drawing is on demand: a frame is drawn only when something changed (step 7 draws every frame
   while the player moves), and never while the page is covered (APPSYCH_UI.pause). */
(function () {
  'use strict';
  var UI = window.APPSYCH_UI, M = window.APPSYCH_MUSEUM;
  var params = new URLSearchParams(location.search);
  var DEV = params.has('dev');
  var EYE = 1.6;              // eye height for the stand-in view (m)
  var MAX_PIXEL_RATIO = 1.5;  // High quality's cap (the Low setting comes in step 6)
  var SCENERY_SEED = 7;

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
  if (!window.THREE || !M) {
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
  renderer.setPixelRatio(Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.type = THREE.PCFShadowMap;   // r187 dropped PCFSoftShadowMap

  /* ---------- Art palette: style.css's --art-* colors, read once ---------- */
  var PAL_NAMES = ['stone', 'stone-dark', 'floor-a', 'floor-b', 'grout', 'moss', 'grass', 'grass-deep',
    'sky-top', 'sky-horizon', 'sun', 'haze', 'bounce', 'shaft', 'glow'];
  var pal = {};
  (function () {
    var cs = getComputedStyle(document.documentElement);
    PAL_NAMES.forEach(function (n) {
      var key = n.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      pal[key] = new THREE.Color(cs.getPropertyValue('--art-' + n).trim() || '#ff00ff');
    });
  })();

  /* ---------- Scene, sky and light ---------- */
  var scene = new THREE.Scene();
  scene.background = pal.skyHorizon.clone();
  scene.fog = new THREE.Fog(pal.haze, 45, 130);

  var sky = (function () {
    var geo = new THREE.SphereGeometry(300, 32, 16);
    var pos = geo.attributes.position, cols = [], c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var t = Math.max(0, pos.getY(i) / 300);
      c.copy(pal.skyHorizon).lerp(pal.skyTop, Math.pow(t, 0.6));
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -1;
    return m;
  })();
  scene.add(sky);

  var hemi = new THREE.HemisphereLight(pal.skyTop.clone().lerp(new THREE.Color(1, 1, 1), 0.7), pal.bounce, 2.2);
  var sun = new THREE.DirectionalLight(pal.sun, 2.4);
  sun.position.set(14, 38, -17);   // high in the north-east, through the dome's hole (step 6)
  sun.target.position.set(-4.5, 0, 3.5);
  scene.add(hemi, sun, sun.target);

  var camera = new THREE.PerspectiveCamera(55, 1, 0.05, 600);
  camera.rotation.order = 'YXZ';

  /* ---------- View: where the camera stands and looks ---------- */
  var view = { x: 0, y: EYE, z: 0, yaw: 0, pitch: 0 };   // yaw: compass radians (0 north); pitch: up +
  function placeCamera() {
    sky.position.set(view.x, 0, view.z);
    camera.position.set(view.x, view.y, view.z);
    camera.rotation.set(view.pitch, -view.yaw, 0);
  }
  function goToStart() {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0];
    var w = hub && hub.warps.filter(function (x) { return x.id === hub.start; })[0];
    view.x = w ? w.at[0] : 0; view.z = w ? w.at[2] : 0; view.y = (w ? w.at[1] : 0) + EYE;
    view.yaw = (w ? w.facing || 0 : 0) * Math.PI / 180;
    view.pitch = 0.16;   // a little up, toward the drum and the sky
  }

  /* ---------- Drawing on demand ---------- */
  var ready = false, frameQueued = false, lastFrame = 0, frameMs = 0, fps = 0;
  function paused() { return UI && UI.pause ? UI.pause.active() : document.hidden; }
  function invalidate() {
    if (frameQueued || !ready) return;
    frameQueued = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    frameQueued = false;
    if (paused()) return;          // resumes through pause.onChange
    var dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    var moving = devFly(dt);
    placeCamera();
    var t0 = performance.now();
    renderer.render(scene, camera);
    frameMs = performance.now() - t0;
    if (dt) fps = fps ? fps * 0.9 + (1 / dt) * 0.1 : 1 / dt;
    if (DEV) readout();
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

  canvas.addEventListener('webglcontextlost', function () {
    fail('The 3D view stopped', 'Your device paused the 3D graphics (this can happen when memory runs low). Reload to carry on.');
  });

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

  /* ---------- ?dev readout ---------- */
  var problems = [];
  function readout() {
    var info = renderer.info.render, size = renderer.getDrawingBufferSize(new THREE.Vector2());
    var deg = ((view.yaw * 180 / Math.PI) % 360 + 360) % 360;
    var errs = problems.filter(function (p) { return p.level === 'error'; }).length;
    $('readout').textContent =
      (fps ? Math.round(fps) + ' fps · ' : '') + frameMs.toFixed(1) + ' ms to submit\n' +
      info.calls + ' draw calls · ' + (info.triangles / 1000).toFixed(1) + 'k triangles\n' +
      size.x + '×' + size.y + ' px (ratio ' + renderer.getPixelRatio().toFixed(2) + ')\n' +
      'camera ' + view.x.toFixed(1) + ', ' + view.y.toFixed(1) + ', ' + view.z.toFixed(1) + ' facing ' + Math.round(deg) + '°\n' +
      M.rooms().length + ' rooms · ' + M.exhibits().length + ' exhibits · ' +
      (problems.length ? errs + ' errors, ' + (problems.length - errs) + ' warnings (console)' : 'registry OK');
  }

  /* ---------- Build what's registered, with progress ---------- */
  function nextFrame() { return new Promise(function (res) { requestAnimationFrame(function () { setTimeout(res, 0); }); }); }
  function progress(done, total, text) {
    $('loadFill').style.width = Math.round(done / Math.max(1, total) * 100) + '%';
    if (text) $('loadText').textContent = text;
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
        try {
          job.def.build({
            THREE: THREE, group: group, pal: pal, room: job.room, dev: DEV, quality: 'high',
            frame: M.frame(job.room.bearing || 0, job.room.mirrored),
            rng: M.rng(SCENERY_SEED + i)
          });
        } catch (err) {
          scene.remove(group);
          problems.push({ level: 'error', where: job.type + ' ' + job.def.id, text: 'build() failed: ' + err.message });
          console.error('[museum] ' + job.type + ' ' + job.def.id + ': build() failed', err);
        }
        i++;
        return step();
      });
    }
    return step();
  }

  goToStart();
  build().then(function () {
    progress(1, 1);
    renderer.compile(scene, camera);
    ready = true;
    canvas.hidden = false;
    resize();
    placeCamera();
    renderer.render(scene, camera);   // draw once before the loading screen goes, so nothing flashes
    show(null);
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D view of the museum’s rotunda. Drag, or press the left and right arrow keys, to look around.' +
      (DEV ? ' Free camera: W A S D to fly.' : ''));
    if (DEV) {
      $('readout').hidden = false;
      readout();
      $('stageHint').textContent = 'Dev: drag or ← → to look; W A S D or ↑ ↓ to fly, Q / E down and up, Shift faster, Home back to the start.';
    } else {
      $('stageHint').textContent = 'A first look at the museum’s rotunda: drag, or press ← →, to look around. Walking, the exhibits and the fox are on their way.';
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
      render: function () { placeCamera(); renderer.render(scene, camera); readout(); },
      state: function () { return { ready: ready, view: Object.assign({}, view), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
      problems: function () { return problems.slice(); }
    };
  }
})();
