/* Hall of Illusions — engine part "dev": ?dev's tools (script.js's header lists the options). The
   free camera (V: setFree(), devFly(), placeFreeCamera(); owns free, false unless ?dev turns it
   on), the collision shapes as lines (C: showShapes()), the readout (readout(); R hides and
   shows it: showReadout(), which owns readoutOn), the number of moon shards found (- and =:
   setShards()), and window.__museum for scripted checks (only with ?dev). Owns problems (the registry's, plus
   build() failures) and slow (how fast the game's clock runs: 1, or less in ?dev's slow motion,
   M: cycleSlow(); script.js's loop multiplies each frame's time by E.slow).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Also a panel for trying her speeds and the follow camera's numbers (TUNE, tune(), buildPanel(), tuneKey()).
   Where to change what: a new test hook, window.__museum below (and script.js's header); the readout's lines, readout(). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('dev', function (E, M) {
  'use strict';
  var $ = E.$, D2R = E.D2R, DEV = E.DEV, STILL = E.STILL, THREE = E.THREE, V3 = E.V3, act = E.act,
    byId = E.byId, cam = E.cam, camera = E.camera, ctl = E.ctl, curView = E.curView,
    enterExhibit = E.enterExhibit, findTarget = E.findTarget, fox = E.fox, foxModel = E.foxModel,
    keys = E.keys, lamps = E.lamps, leaveExhibit = E.leaveExhibit, openBubble = E.openBubble,
    openDirectory = E.openDirectory, openPlacard = E.openPlacard, openView = E.openView,
    placeAt = E.placeAt, reducedMotion = E.reducedMotion, renderer = E.renderer, roomAt = E.roomAt,
    scene = E.scene, seen = E.seen, setPieceFocus = E.setPieceFocus, setPrompt = E.setPrompt,
    setQuality = E.setQuality, shardList = E.shardList, shows = E.shows,
    solvePuzzle = E.solvePuzzle, solved = E.solved, traveler = E.traveler, visited = E.visited,
    warpTo = E.warpTo, world = E.world;
  var _t = new V3();   // scratch
  E.devFly = devFly; E.placeFreeCamera = placeFreeCamera; E.readout = readout; E.setFree = setFree;
  E.showShapes = showShapes; E.cycleSlow = cycleSlow; E.showReadout = showReadout; E.setShards = setShards; E.tuneKey = tuneKey;

  /* ---------- ?dev slow motion (M): for judging how something moves ---------- */
  E.slow = 1;
  var SLOW = [1, 0.25, 0.1];
  function cycleSlow() { E.slow = SLOW[(SLOW.indexOf(E.slow) + 1) % SLOW.length]; return E.slow; }

  /* ---------- ?dev: her speeds and the follow camera, to try (engine/controller.js, MOVE and CAM; a reload puts them back) ----------
     A panel of sliders (the Tune button), with the values as text to copy. Keys: [ ] her usual speed (Shift: the run), ; ' how far
     back the camera starts, K whether it turns aside for walls */
  var MOVE = E.MOVE, CAM = E.CAM;
  var TUNE = [   // name, where it lives, label, least, most, step, unit
    ['usual', MOVE, 'Usual speed', 2, 7, 0.05, 'm/s'], ['run', MOVE, 'Run (Shift, full stick)', 2, 8, 0.05, 'm/s'], ['dist', CAM, 'Camera distance', 3, 8, 0.25, 'm'],
    ['keyTurn', CAM, 'Arrow keys turn', 20, 200, 5, '°/s'], ['keyEase', CAM, 'Arrow keys ease', 0, 0.8, 0.05, 's'],
    ['mouseTurn', CAM, 'Mouse drag across', 40, 500, 10, '°'], ['touchTurn', CAM, 'Finger drag across', 40, 500, 10, '°'],
    ['lag', CAM, 'Catch-up', 0, 0.8, 0.02, 's'], ['buffer', CAM, 'Buffer', 0, 1.5, 0.05, 'm'], ['wallTurn', CAM, 'Turn aside for walls', 0, 150, 5, '°/s'], ['stickFollow', CAM, 'Touch stick: turns by itself']
  ];
  TUNE.forEach(function (t) { t.usual = t[1][t[0]]; });
  function tune(o) {
    var out = {};
    TUNE.forEach(function (t) { if (o === false) t[1][t[0]] = t.usual; else if (o && o[t[0]] != null) t[1][t[0]] = o[t[0]]; out[t[0]] = t[1][t[0]]; });
    if (E.readoutOn && E.ready) readout();
    if (panel) panel.show();
    return out;
  }
  function tuneKey(code, shift) {
    var o = {}, which = shift ? 'run' : 'usual';
    if (code === 'BracketLeft' || code === 'BracketRight') o[which] = Math.max(1, Math.min(8, +(MOVE[which] + (code === 'BracketLeft' ? -0.1 : 0.1)).toFixed(2)));
    else if (code === 'Semicolon' || code === 'Quote') o.dist = Math.max(3, Math.min(8, CAM.dist + (code === 'Quote' ? 0.25 : -0.25)));
    else if (code === 'KeyK') o.wallTurn = CAM.wallTurn ? 0 : TUNE.filter(function (t) { return t[0] === 'wallTurn'; })[0].usual || 60;
    else return false;
    tune(o);
    return true;
  }
  var panel = null;
  function buildPanel() {
    var btn = document.createElement('button'), box = document.createElement('div'), rows = [], text = document.createElement('textarea'), back = document.createElement('button'), view3d = E.canvas;
    btn.type = back.type = 'button'; btn.className = 'dev-tune-btn'; btn.textContent = 'Tune'; btn.setAttribute('aria-expanded', 'false');
    box.className = 'dev-tune'; box.hidden = true;
    TUNE.forEach(function (t) {
      var l = document.createElement('label'), name = document.createElement('span'), i = document.createElement('input'), v = document.createElement('output');
      name.textContent = t[2];
      if (t.length < 5) i.type = 'checkbox'; else { i.type = 'range'; i.min = t[3]; i.max = t[4]; i.step = t[5]; }
      i.addEventListener('input', function () { var o = {}; o[t[0]] = i.type === 'checkbox' ? i.checked : +i.value; tune(o); });
      i.addEventListener('pointerup', function () { setTimeout(function () { view3d.focus({ preventScroll: true }); }); });   // the keys go on moving her
      l.append(name, i, v); box.append(l);
      rows.push(function () { var x = t[1][t[0]]; if (i.type === 'checkbox') i.checked = x; else { i.value = x; v.textContent = +x.toFixed(2) + ' ' + t[6]; } l.classList.toggle('changed', x !== t.usual); });
    });
    text.readOnly = true; text.rows = 4; text.setAttribute('aria-label', 'The values, to copy');
    text.addEventListener('focus', function () { text.select(); });
    back.textContent = 'Put them all back'; back.addEventListener('click', function () { tune(false); });
    box.append(text, back);
    btn.addEventListener('click', function () { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', box.hidden ? 'false' : 'true'); showReadout(box.hidden); view3d.focus({ preventScroll: true }); });
    $('loupeDot').before(btn, box);   // (the colour sampler's pieces stay last in the stage)
    panel = { show: function () { rows.forEach(function (f) { f(); }); text.value = TUNE.map(function (t) { var x = t[1][t[0]]; return t[2] + ' ' + (t[6] ? +x.toFixed(2) + ' ' + t[6] : x ? 'on' : 'off'); }).join(', '); } };
    panel.show();
  }

  /* ---------- ?dev free camera: V switches; fly with W A S D / ↑ ↓, ← → turn, Q / E down and up ---------- */
  E.free = false;
  var view = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 };   // yaw: compass radians (0 north); pitch: up +
  var PITCH_MAX = 1.2;
  function setFree(on, place) {   // place: which one the camera is in (engine/place.js, view), if not the one it's in now
    if (on && !E.free) {
      var d = camera.getWorldDirection(_t);
      view.x = camera.position.x; view.y = camera.position.y; view.z = camera.position.z;
      view.yaw = Math.atan2(d.x, -d.z); view.pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
    }
    E.free = on;
    if (on && (place !== undefined || E.place.on)) E.place.eye(place === undefined ? E.place.view : place);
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
    view.y = Math.max(view.y < -1 ? -35.8 : 0.2, view.y + u * sp);   // not through the floor she is on: the basement's lies at −36
  }

  /* ?dev: the collision shapes as lines (C) */
  E.shapesShown = false;
  var shapeLines = null;
  function showShapes(on) {
    E.shapesShown = on;
    if (on && shapeLines) { scene.remove(shapeLines); shapeLines.geometry.dispose(); shapeLines.material.dispose(); shapeLines = null; }   // drawn afresh each time: shapes can be switched off (collision.js)
    if (on) {
      var pts = [], v = new V3();
      var EDGES = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      world.shapes.forEach(function (s) {
        if (s.off) return;
        if (s.kind === 'box') {
          var c = [];
          for (var i = 0; i < 8; i++) {
            v.copy(s.c).addScaledVector(s.a[0], (i & 1 ? 1 : -1) * s.h.x).addScaledVector(s.a[1], (i & 2 ? 1 : -1) * s.h.y).addScaledVector(s.a[2], (i & 4 ? 1 : -1) * s.h.z);
            c.push(v.clone());
          }
          EDGES.forEach(function (e) { pts.push(c[e[0]], c[e[1]]); });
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

  /* ---------- ?dev: how many moon shards have been found (- and =). No puzzle is solved by it: one more is one
     more carried; one fewer comes off those carried, then off those placed in the moon circle ---------- */
  var SHARDS_MOST = 20;
  function setShards(n) {
    n = Math.max(0, Math.min(SHARDS_MOST, Math.round(n)));
    if (E.filling) return E.shardsFound;   // (shards are on their way into the moon circle)
    while (E.shardsFound < n) { E.shardsFound++; E.shardsCarried++; }
    while (E.shardsFound > n) {
      E.shardsFound--;
      if (E.shardsCarried > 0) E.shardsCarried--;
      else { E.shardsPlaced--; if (E.moonCircle) E.moonCircle.fill(E.shardsPlaced); }
    }
    E.updateCounter();
    return E.shardsFound;
  }

  /* ---------- ?dev readout (R hides it and shows it again) ---------- */
  E.problems = [];
  E.readoutOn = true;
  function showReadout(on) {
    E.readoutOn = !!on;
    $('readout').hidden = !E.readoutOn;
    if (E.readoutOn && E.ready) readout();
    return E.readoutOn;
  }
  function f1(v) { return v.toFixed(1); }
  function readout() {
    var info = renderer.info.render, size = renderer.getDrawingBufferSize(new THREE.Vector2());
    var d = camera.getWorldDirection(_t), deg = ((Math.atan2(d.x, -d.z) / D2R) % 360 + 360) % 360;
    var errs = E.problems.filter(function (p) { return p.level === 'error'; }).length;
    var room = roomAt(E.place.at());
    $('readout').textContent =
      (E.fps && !STILL ? Math.round(E.fps) + ' fps' + (E.idle ? ' (idle)' : '') + ' · ' : '') + E.frameMs.toFixed(1) + ' ms to submit' + (E.slow !== 1 ? ' · slow motion ×' + E.slow + ' (T)' : '') + '\n' +
      info.calls + ' draw calls · ' + (info.triangles / 1000).toFixed(1) + 'k triangles\n' +
      size.x + '×' + size.y + ' px (ratio ' + renderer.getPixelRatio().toFixed(2) + ') · ' + (E.quality === 'high' ? 'High' : 'Low') + (reducedMotion() ? ' · reduced motion' : '') + '\n' +
      E.time + (E.timeMoving ? ' (changing, ' + E.night.toFixed(2) + ')' : '') + ' · moonlight on the cape ' + E.moonGlow.toFixed(2) + (E.night > 0.5 ? (E.moonRay ? ' (the ray reaches the moon)' : ' (the ray is blocked)') : '') + '\n' +
      (E.free ? 'free camera (V: back) ' : 'camera (V: free) ') + f1(camera.position.x) + ', ' + f1(camera.position.y) + ', ' + f1(camera.position.z) + ' facing ' + Math.round(deg) + '°' + (E.free ? '' : ' · ' + cam.cur.toFixed(1) + ' m back') + '\n' +
      'you: ' + (room ? room.name : 'outside the rooms') + (E.place.here != null ? ' (beyond its opening, side ' + E.place.here + ')' : '') + ' · ' + f1(ctl.pos.x) + ', ' + ctl.pos.y.toFixed(2) + ', ' + f1(ctl.pos.z) + ' · up ' + ctl.up.toArray().map(function (v) { return v.toFixed(2); }).join(', ') + '\n' +
      ctl.speed.toFixed(1) + ' m/s' + (ctl.grounded ? '' : ' · in the air') + ' · fox (' + foxModel.root.userData.fox.tails + ' tail' + (foxModel.root.userData.fox.tails === 1 ? '' : 's') + ') ' + fox.pos.distanceTo(ctl.pos).toFixed(1) + ' m away' + (fox.sit > 0.5 ? ', sitting' : '') + '\n' +
      E.lampsLit + ' of ' + lamps.length + ' lamps lit, ' + E.lampsNear + ' in reach · sky light ×' + E.skyGain.toFixed(2) + ' · ' + world.shapes.length + ' collision shapes' + (E.shapesShown ? ' (shown)' : ' (C shows)') + '\n' +
      'puzzles ' + solved.size + ' solved · shards: ' + E.shardsFound + ' found (- and = change it), ' + E.shardsCarried + ' carried, ' + E.shardsPlaced + ' placed, ' + shardList.length + ' out\n' +
      (E.mode === 'view' && E.open ? 'viewing ' + E.open.def.id + ' · ' + curView().id + (E.inside ? ' (its own space)' : '') : 'E: ' + (E.promptKey || '—')) + (E.seq ? ' · moving' : '') + (E.bubbleOpen ? ' · bubble open' : '') + '\n' +
      M.rooms().length + ' rooms (' + (E.sight.on ? E.sightDrawn.length + ' drawn' : 'all drawn: hiding is off') + ') · ' + M.exhibits().length + ' exhibits · ' +
      (E.problems.length ? errs + ' errors, ' + (E.problems.length - errs) + ' warnings (console)' : 'registry OK') + '\n' +
      'speed ([ ]; Shift: the run): ' + MOVE.usual.toFixed(2) + ' m/s, run ' + MOVE.run.toFixed(2) + ' m/s\n' +
      'camera: starts ' + CAM.dist.toFixed(2) + ' m back (; \') · turns aside for walls: ' + (CAM.wallTurn ? 'yes' : 'no') + ' (K)\nR hides this';
  }

  if (DEV) {
    buildPanel();
    window.__museum = {
      view: function (x, y, z, yawDeg, pitchDeg, place) {   // place: 0 or 1, a side of the second place
        setFree(true, place == null ? null : place);
        view.x = x; view.y = y; view.z = z;
        view.yaw = (yawDeg || 0) * D2R; view.pitch = (pitchDeg || 0) * D2R;
        placeFreeCamera();
        E.lightSnap = true;   // the lamps and the sky light as they are there, with no fade
      },
      follow: function () { setFree(false); E.step(0); },
      place: function (x, y, z, facingDeg) { setFree(false); placeAt(new V3(x, y, z), facingDeg || 0); E.step(0); },
      beyond: function (k, x, z, turnDeg) { setFree(false); var ok = E.place.put(k, x, z, turnDeg); E.step(0); return ok; },   // her in the second place's side k (engine/place.js, put())
      warp: function (id) {
        var w = null;
        M.rooms().forEach(function (r) { (r.warps || []).forEach(function (x) { if (x.id === id) w = x; }); });
        if (!w) return false;
        setFree(false); placeAt(new V3().fromArray(w.at), w.facing || 0); E.step(0);
        return true;
      },
      tick: function (seconds, keyList, fixed) {
        var ks = keyList || [], dt = fixed || 1 / 60, n = Math.round(seconds / dt);
        ks.forEach(function (k) { keys.add(k); });
        for (var i = 0; i < n; i++) { E.step(dt); E.animate(E.clock, dt); }
        ks.forEach(function (k) { keys.delete(k); });
      },
      cam: function (yawDeg, pitchDeg, zoom) {
        if (yawDeg != null) cam.yaw = -yawDeg * D2R;
        if (pitchDeg != null) cam.pitch = pitchDeg * D2R;
        if (zoom != null) cam.zoom = zoom;
        cam.cur = 9; cam.lastManual = E.clock;
        if (!E.free) E.step(0);
      },
      // her speeds (m/s) and the follow camera's numbers, by their names in MOVE and CAM (engine/controller.js); false puts them all back; gives what's set
      tune: tune,
      placed: function (n) { setShards(Math.max(n, E.shardsFound)); E.shardsPlaced = n; E.shardsCarried = E.shardsFound - n; if (E.moonCircle) E.moonCircle.fill(n); E.updateCounter(); return n; },   // n shards in the moon circle
      basement: function (lit) { if (lit != null) E.basement.set(lit); E.step(0); return E.basement.state(); },   // lit or dark, at once
      tails: function (n) { E.setTails(n); return foxModel.root.userData.fox.tails; },   // the fox with n tails, 1 to 9
      motion: function (reduced) { E.motionOverride = reduced == null ? null : !!reduced; },
      loop: function (on) { if (on) { E.running = false; E.start(); } else E.running = false; },
      render: function (t) { E.draw(t == null ? performance.now() : t * 1000); },
      lights: function () { if (!(E.inside && E.open && E.open.space)) E.lights(); },   // the lamps and the sky light as the next frame would set them
      state: function () {
        var room = roomAt(E.place.at());
        function r3(v) { return v.toArray().map(function (n) { return +n.toFixed(3); }); }
        return {
          ready: E.ready, running: E.running, quality: E.quality, free: E.free, reduced: reducedMotion(),
          pos: r3(ctl.pos), up: r3(ctl.up), upS: r3(ctl.upS), grounded: ctl.grounded, speed: +ctl.speed.toFixed(2),
          facing: +((((-ctl.heading / D2R) % 360) + 360) % 360).toFixed(1), room: room ? room.id : null,
          camPos: r3(camera.position), camDist: +cam.cur.toFixed(2), camYaw: +((((-cam.yaw / D2R) % 360) + 360) % 360).toFixed(1), zoom: cam.zoom, characterShown: traveler.root.visible,
          fox: r3(fox.pos), foxDist: +fox.pos.distanceTo(ctl.pos).toFixed(2), foxFacing: +((((-fox.heading / D2R) % 360) + 360) % 360).toFixed(1), foxSit: +fox.sit.toFixed(2), foxBlink: fox.blink > 0, foxModel: Object.assign({}, foxModel.root.userData.fox),
          calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: world.shapes.length, lamps: lamps.length, lampsLit: E.lampsLit, lampsNear: E.lampsNear,
          lampSlots: E.lampSlots.map(function (s) { return s.lamp ? { i: lamps.indexOf(s.lamp), at: s.lamp.at.slice(), room: s.lamp.room, full: s.lamp.power, k: +s.k.toFixed(3), power: +s.light.intensity.toFixed(3) } : null; }), sky: +E.skyGain.toFixed(3),
          view: Object.assign({}, view),
          mode: E.mode, exhibit: E.open ? E.open.def.id : null, exhibitView: E.open ? curView().id : null, viewing: E.viewing, inside: E.inside,
          moving: !!E.seq, fade: +E.fadeA.toFixed(2), prompt: E.promptKey, bubble: E.bubbleOpen, foxVis: +E.foxVis.toFixed(2),
          exhibits: shows.map(function (s) { return { id: s.def.id, kind: s.kind, ring: r3(s.ring), facing: +s.facing.toFixed(1) }; }),
          seen: Array.from(seen), visited: Array.from(visited),
          puzzles: { solved: Array.from(solved), tokens: Object.assign({}, E.tokens), piece: E.pieceI, dragging: !!E.pieceDrag,
            reached: shows.reduce(function (o, sh) { if (sh.reach && sh.reach.places.length > 1) o[sh.def.id] = sh.reach.got.slice(); return o; }, {}) },
          shards: { found: E.shardsFound, carried: E.shardsCarried, placed: E.shardsPlaced, filling: !!E.filling,
            out: shardList.map(function (sh) { return { id: sh.id, state: sh.state, pos: r3(sh.pos), alpha: +sh.model.root.children[0].material.opacity.toFixed(2) }; }) },
          counter: $('shardCount').hidden ? null : $('shardNum').textContent,
          card: { kind: E.card.kind(), holds: E.card.holds(), guiding: E.guiding, told: Array.from(E.told) }, sampler: E.sampler.value(), drawn: E.sightDrawn.slice(), idle: E.idle,
          place: { here: E.place.here, view: E.place.view, through: E.place.on, ready: E.place.ready },
          basement: E.basement.state(), sound: E.soundState(), time: E.time, night: +E.night.toFixed(3), timeMoving: E.timeMoving, moonlight: { glow: +E.moonGlow.toFixed(3), ray: E.moonRay }
        };
      },
      sight: function (on) { E.sight.on = on !== false; return E.sight.on; },
      // the frame drawn with every room and with only those in sight: how many pixels differ (0 unless something
      // in view was hidden, or a hidden room's shadow or light is missed)
      sightDiff: function () {
        var gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, was = E.sight.on;
        function shot() { E.draw(performance.now()); var b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }
        E.sight.on = false; var all = shot(), callsAll = renderer.info.render.calls;
        E.sight.on = true; var some = shot(), calls = renderer.info.render.calls, n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (var i = 0; i < all.length; i += 4) if (all[i] !== some[i] || all[i + 1] !== some[i + 1] || all[i + 2] !== some[i + 2]) {
          n++; var px = (i / 4) % w, py = h - 1 - Math.floor(i / 4 / w);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
        E.sight.on = was;
        return { pixels: n, box: n ? [x0, y0, x1, y1] : null, drawn: E.sightDrawn.slice(), calls: [calls, callsAll] };
      },
      problems: function () { return E.problems.slice(); },
      act: function () { setPrompt(findTarget()); return act(); },
      enter: function (id) {
        var sh = shows.filter(function (x) { return x.def.id === id; })[0];
        if (!sh) return false;
        if (E.mode === 'view') return false;
        setFree(false); placeAt(sh.ring, sh.facing); E.step(0);
        return enterExhibit(sh);
      },
      leave: function () { return leaveExhibit(); },
      show: function (id) {
        if (!E.viewing) return false;
        var i = E.open.def.views.map(function (v) { return v.id; }).indexOf(id);
        if (i < 0) return false;
        openView(i); return true;
      },
      placard: function () { openPlacard(); return !!E.open; },
      // every exhibit's card read and its questions done (only: the cards alone), as on a later visit
      told: function (only) { shows.forEach(function (s) { if (!s.def.card) return; E.told.add(s.def.id); if (!only) { E.told.add(s.def.id + ':guide'); if (E.card.afoot(s)) E.told.add(s.def.id + ':why'); } }); return Array.from(E.told); },
      fox: function () { return openBubble(); },
      directory: function () { return openDirectory(); },
      go: function (id) { return warpTo(id); },
      solve: function (id) { return solvePuzzle(byId(id)); },
      piece: function (i) { setPieceFocus(i); return E.pieceI; },
      quality: setQuality,
      // day and night, as the dial does (instant: no change-over); with no argument, what it is
      time: function (t, instant) { if (t) { E.setTime(t, !!instant); if (instant) E.step(0); } return E.time; },
      // slow(f) sets how fast the game's clock runs in the draw loop (1 is normal; T steps through ×1, ×0.25, ×0.1)
      slow: function (f) { if (f > 0) E.slow = f; return E.slow; },
      shapes: function (on) { showShapes(on !== false); },
      readout: function (on) { return showReadout(on !== false); },
      shards: function (n) { return n == null ? E.shardsFound : setShards(n); },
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

  E.FLY = FLY; E.PITCH_MAX = PITCH_MAX; E.view = view;
});
