/* Hall of Illusions — the page and the engine's start-up: the checks (every file downloaded,
   WebGL 2), the loading screen and the failure cards, the renderer, running the engine's parts
   (engine/<part>.js, in PARTS order, sharing E = APPSYCH_MUSEUM.engine; each part's header says
   what it owns), then one frame of the game (step()), drawing (draw(): a pedestal's own space or
   the museum, split views, alone views, hfov), the draw loop and pausing, resizing, and building
   whatever is registered (build(): each room's and exhibit's build() with its context,
   contextFor(); a pedestal's surroundings, buildPedestal(); the warp stones; then the dial, rings,
   skips and moon circle from the parts) before starting.
   Drawing order (the museum): the sun's shadow map with every room showing, then the rooms out of
   sight are hidden, then the picture (engine/sight.js says why); the renderer's own shadow pass is
   off for it (shadowMap.autoUpdate) and its counts are reset by hand, once a frame, so the
   readout's draw calls are the shadow map's and the picture's together.
   Drawing pitfalls: an alone view draws with the camera on layer 1 (the exhibit's group, put on
   layer 1 the first time, minus pieces marked userData.notAlone; the lights are on both layers; other
   exhibits, whose pieces may be on layer 1 too, are hidden for it: engine/sight.js);
   hfov widens the field of view at draw time only (fitWidth()), so glides still ease between
   views (the width it drew with is kept as E.fovDrawn, for picking); in a view the picture is centred above the view bar with camera.setViewOffset(); a split
   view clears the canvas first (scissoring leaves the rest), draws each half with its own
   viewport, scissor and aspect (WebGL's y counts from the bottom), then resets them. Physics steps
   are at most 1/30 s, so a slow frame never passes through a wall.
   Rules for the engine's parts: a part may take an earlier part's value at its top (var cam = E.cam) only if it's never
   reassigned; a value that changes lives on E only, its owner included; a later part's value is read as E.name where it's
   used, never at load time; each part makes its own scratch vectors. A compass bearing becomes a heading only through
   E.headingFor() (or placeAt()), never as −bearing: in an upside-down room the character's frame is rolled, so −bearing
   faces the mirror way.
   Which part does what:
     engine/scene.js       palette, quality, reduced motion, scene, sky, sun, lamps, kit, collision
                           world, "up" (upAt), roomAt, the sun's shadow box, what night looks
                           like (applyTime)
     engine/sight.js       which rooms are drawn: only those the camera can see through the
                           openings between them (see()); the sun's shadow map, drawn first with
                           every room showing (shadowPass())
     engine/controller.js  the character and its controller, the follow camera, keys held (MOVE, CAM)
     engine/companion.js   the fox following you, its speech bubble and what it says, the directory
                           and warping
     engine/place.js       the second place, reached through an opening in a room (the black and white woods): where
                           she and the camera are, and drawing one through the other (picture())
     engine/exhibits.js    rings, the prompt and E, viewing an exhibit, the view bar and placard,
                           the hint, skips, levers and a move of the building's that you wait
                           through (mode, open, seq live here)
     engine/card.js        an exhibit's card, the controls that float over the picture, and what has been read
     engine/puzzles.js     pieces, solving, find-the-spot, moon shards, the moon circle, the counter
     engine/time.js        day and night: the switch (saved), the change-over, the dial in the
                           rotunda, the button's words, the moonlight on the Traveler's cape
     engine/basement.js    the way down under the moon circle once nine shards are placed (the elevator), and the basement's dark:
                           the glow on her cape, the sound that leads to the lever, the lamps coming on
     engine/save.js        progress saved on the device and brought back, links to an exhibit, starting over
     engine/sound.js       every sound (made with Web Audio), and what is heard where
     engine/listen.js      the listening stand: a list of a room's sounds, opened from one spot, and going on
                           from one to the next
     engine/bar.js         the buttons along the top (warp, night, fox, sound, full screen, menu) and the menu
     engine/sampler.js     the colour sampler: a loupe showing the real colour of the pixel under
                           the pointer, for exhibits that ask (ctx.sampler)
     engine/input.js       keys, pointer, joystick and wheel
     engine/dev.js         ?dev: the free camera, collision lines, the readout, window.__museum
   Where to change what across files: a new room, exhibit or puzzle, registry.js's header (and a
   <script> line in index.html); what a build gets, contextFor() here with BUILD CONTEXT in
   registry.js's header (change both, and check() there); one frame's order, step().

   In the address: ?exhibit=<id> opens the museum at that exhibit (it names the open one, so copying the address
   gives its link); &explain with it opens its explanation too, without solving a puzzle (engine/save.js).
   Test options:
     ?dev   readout (frame time, draw calls, triangles, size, quality, day or night and the
            moonlight on the cape, camera, where you are,
            "up", speed, the fox, lamps lit and in reach, the sky light's strength, collision shapes, registry problems), the registry's
            problems in the console, C shows the collision shapes, V switches to a free camera
            and back (W A S D or ↑ ↓ to fly, ← → to turn, Q / E down and up, Shift faster), Home
            puts you back at the start, M steps through slow motion (×1, ×0.25, ×0.1; shown in
            the readout, scripted as .slow(f)), R hides the readout and shows it again (.readout(on)),
            the Tune button opens sliders for her speeds and the follow camera's numbers, with the values as text to copy; [ and ]
            change her usual speed (with Shift, the run), ; and ' how far back the camera starts, K switches off its
            turning aside for walls and on again (.tune({ usual, run, dist, … }), by their names in engine/dev.js, TUNE; .tune(false) puts them back);
            .placed(n) puts n of them in the moon circle; B switches the fox between one tail and nine (.tails(n) for any number),
            - and = take a moon shard away and give one (.shards(n) sets how many have been found; no
            puzzle is solved by it), and window.__museum for scripted checks and screenshots:
            .view(x, y, z, yawDeg, pitchDeg, side) (free camera there; side: in the second place), .follow() (back to the
            character), .place(x, y, z, facingDeg), .beyond(side, x, z, turnDeg) (in the second place: engine/place.js,
            put(); state().place says where she and the camera are), .warp(id), .tick(seconds, keyCodes, dt)
            (steps the game with keys held, e.g. ["KeyW"]), .cam(yawDeg, pitchDeg, zoom),
            .motion(reduced: true / false / null for the device's setting), .loop(on), .render(),
            .state(), .problems(), .quality("low"), .shapes(on), .probe(x, y, z),
            .map(x0, z0, x1, z1, step, y); exhibits and the fox: .act() (what E does now),
            .enter(exhibitId) (from its ring), .leave(), .show(viewId), .placard(), .fox() (the
            speech bubble), .directory(), .go(warpId) (warp with the fade), .told(only) (every card read and every exhibit's questions done, or the
            cards alone; state().card); puzzles and shards:
            .solve(exhibitId) (as if the player solved it), .piece(i) (the keyboard on piece i of
            the open exhibit, -1 none), state().puzzles (.reached: for a puzzle of several places to
            reach, the ones reached so far; .tokens: the ones found, 1, or in place, 2) and state().shards; state().sampler (the
            colour sampler's reading, { x, y, rgb }, or null); what's drawn: .sight(on) (false
            draws every room, to compare), state().drawn (the rooms drawn in the last frame) and
            .sightDiff() (draws the frame with and without hiding and counts the pixels that
            differ: { pixels, drawn, calls: [hiding, all] }); day and night: .time("night" or
            "day", instant) (as the dial does; instant: true skips the change-over; no argument:
            what it is) and state().time, .night (0 by day to 1 at night) and .moonlight ({ glow,
            ray }: the cape's glow before the shadow map's share, and what the ray to the moon said)
            the basement: state().basement (open, lit, here; k, how far up the cage is; glow and near; the last note's side and loudness: engine/basement.js,
            state()), .basement(lit) (lit or dark at once)
            sound: state().sound ({ made: there is an audio context, live: it's playing, state, levels })
            lamps and the sky light: state().lampsLit (lamps with a real light), .lampsNear (lamps in reach of
            the Traveler: at most four, or they trade lights by fading), .lampSlots ([{ i, at, room, full, k, power }]: each
            light's lamp, how far its fade has got and its strength now) and .sky (the sky light's strength
            for the room, 1 the usual); .view(), .place() and .warp() set them at once, with no fade; .lights()
            sets them as a frame would, without drawing one (to follow their fades frame by frame)
     ?save  (with ?dev) progress is loaded and saved as it is for players (?dev alone does neither)
     ?still (with ?dev) no draw loop: nothing moves until a script calls .tick() and .render()
     ?sky=<n> (with ?dev) the sky light's strength in every room that sets its own (ROOM sky), to compare (1 is
            the usual light everywhere else)
     ?tails=<n> (with ?dev) the fox with n tails, 1 to 9, to compare (fox.js's TAILS is the default)
   No player-facing randomness, so no ?seed (the scenery uses a fixed seed: registry.js rng; the
   Traveler's blinks and the fox's motes use Math.random, which changes nothing that matters).
   Drawing: once the museum is built, a frame is drawn every animation frame (something always
   moves: the character breathes, the fox's glow pulses), or about 30 a second while you stand
   still and touch nothing (loop(), IDLE_AFTER), except while the page is covered
   (APPSYCH_UI.pause: a popover, a dialog, a hidden tab), when the loop stops and keys are let
   go. A change of quality or of the black and white draws one frame behind the menu, so it shows. */
(function () {
  'use strict';
  var UI = window.APPSYCH_UI, M = window.APPSYCH_MUSEUM;
  var params = new URLSearchParams(location.search);
  var DEV = params.has('dev');
  var STILL = DEV && params.has('still');
  var TAILS = DEV && params.has('tails') ? parseInt(params.get('tails'), 10) || null : null;
  var SKY_TEST = DEV && params.has('sky') ? Math.max(0.3, Math.min(3, parseFloat(params.get('sky')))) || null : null;
  var SCENERY_SEED = 7;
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
  var PARTS = ['scene', 'sight', 'controller', 'companion', 'place', 'exhibits', 'card', 'puzzles', 'time', 'basement', 'save', 'sound', 'listen', 'bar', 'sampler', 'input', 'dev'];   // engine/<part>.js, run in this order
  if (!window.THREE || !M || !M.collision || !M.kit || !M.traveler || !M.fox || !M.moon || !M.directory || !M.dial || !M.lift || !M.paths || !M.player || !M.engine ||
    PARTS.some(function (p) { return !M.engine.parts[p]; })) {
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
  renderer.info.autoReset = false;                // draw() resets the counts: a frame is the shadow map and the picture

  /* ---------- The engine: each part (engine/<part>.js) runs once, in order, sharing E ---------- */
  var E = M.engine;
  E.$ = $; E.D2R = D2R; E.DEV = DEV; E.Q = Q; E.SCENERY_SEED = SCENERY_SEED; E.STILL = STILL;
  E.TAILS = TAILS; E.THREE = THREE; E.UI = UI; E.V3 = V3; E.canvas = canvas; E.renderer = renderer;
  E.stage = stage;
  PARTS.forEach(function (p) { E.parts[p](E, M); });
  E.skyTest = SKY_TEST;
  var CAM = E.CAM, MOVE = E.MOVE, WORLD_UP = E.WORLD_UP, aimSun = E.aimSun,
    applyQuality = E.applyQuality, buildDial = E.buildDial, buildMoonCircle = E.buildMoonCircle, buildRings = E.buildRings,
    buildSkips = E.buildSkips, byId = E.byId, callHook = E.callHook, cam = E.cam,
    camera = E.camera, camera2 = E.camera2, checkSpots = E.checkSpots, ctl = E.ctl,
    curView = E.curView, devFly = E.devFly, findTarget = E.findTarget, fitShadow = E.fitShadow,
    floorDisc = E.floorDisc, followShadow = E.followShadow, fox = E.fox, foxModel = E.foxModel,
    hemi = E.hemi, kit = E.kit, lamps = E.lamps, letGo = E.letGo,
    pal = E.pal, placeBubble = E.placeBubble, placeFreeCamera = E.placeFreeCamera,
    readout = E.readout, reducedMotion = E.reducedMotion, roomAt = E.roomAt,
    sampleFrame = E.sampleFrame, scene = E.scene, see = E.see, shadowPass = E.shadowPass,
    setHint = E.setHint, setPrompt = E.setPrompt, showFor = E.showFor, shows = E.shows,
    sky = E.sky, solvePuzzle = E.solvePuzzle, solved = E.solved, stepCamera = E.stepCamera,
    stepController = E.stepController, stepFox = E.stepFox, stepSeq = E.stepSeq,
    stepShards = E.stepShards, stepTime = E.stepTime, stepView = E.stepView, sun = E.sun, traveler = E.traveler,
    upAt = E.upAt, updateCounter = E.updateCounter, updateLamps = E.updateLamps, viewOf = E.viewOf,
    visited = E.visited, world = E.world;
  var _fq = new Q(), _fq2 = new Q(), _t = new V3();   // scratch
  E.animate = animate; E.draw = draw; E.lights = lights; E.paused = paused; E.resize = resize; E.start = start;
  E.step = step;

  /* ---------- Animations from the rooms (ctx.animate): never under reduced motion ---------- */
  var animations = [];
  // is the world point p in the picture, no nearer its edges than the share m of it (0: anywhere in it), and the camera in the museum? (ctx.inPicture)
  var _ip = new V3();
  function inPicture(p, m) {
    if (E.place.here != null || E.place.view != null || E.fadeA > 0.5 || E.inside) return false;
    _ip.fromArray(p).project(camera);
    return _ip.z < 1 && Math.abs(_ip.x) < 1 - m && Math.abs(_ip.y) < 1 - m;
  }
  // what a room or an exhibit watches for on every frame of the game, reduced motion or not (ctx.watch)
  var watchers = [];
  function animate(t, dt) {
    if (reducedMotion()) return;
    for (var i = 0; i < animations.length; i++) animations[i](t, dt);
  }

  /* ---------- One frame of the game ---------- */
  var _hq = new Q(), _her = { pos: new V3(), yaw: 0, scale: 1, speed: 0 };
  function step(dt) {
    // physics in steps of at most 1/30 s, so a slow frame never lets the character through a wall
    var n = Math.max(1, Math.ceil(dt / (1 / 30))), h = dt / n;
    for (var i = 0; i < n; i++) {
      E.clock += h;
      if (!E.free) stepController(h);
      stepFox(h);
    }
    if (E.seq) stepSeq(dt);
    var reduced = reducedMotion();
    // (an open exhibit may have her somewhere in its picture: registry.js, HOOKS traveler)
    var her = E.mode === 'view' && E.open && callHook(E.open, 'traveler', _her) === true;
    traveler.root.position.copy(her ? _her.pos : ctl.vis); traveler.root.position.y += E.rideY;   // (rideY: on the elevator, engine/basement.js)
    if (her) traveler.root.quaternion.setFromAxisAngle(WORLD_UP, _her.yaw); else traveler.root.quaternion.copy(ctl.frameQ).multiply(_hq.setFromAxisAngle(WORLD_UP, ctl.heading));
    traveler.root.scale.setScalar(her ? _her.scale : 1);
    traveler.update(dt, her ? _her.speed : ctl.speed, { walk: MOVE.walk, run: MOVE.run, reduced: reduced });
    foxModel.root.position.copy(fox.pos);
    foxModel.root.quaternion.copy(_fq.setFromUnitVectors(WORLD_UP, fox.up)).multiply(_hq.setFromAxisAngle(WORLD_UP, fox.heading));
    foxModel.update(dt, { speed: fox.speed, sit: fox.sit, reduced: reduced });
    foxModel.fade(fox.blinkA * E.foxVis);
    if (E.free) { devFly(dt); placeFreeCamera(); traveler.root.visible = true; }
    else if (E.mode === 'walk') { stepCamera(dt); traveler.root.visible = cam.cur > CAM.hideBelow; }
    else {
      if (E.viewing) stepView(dt);
      // a full-size exhibit's eye is where the character's head is: hide it as the camera gets there
      // (and while the camera leans or glides past it, a little sooner)
      _t.copy(ctl.vis).addScaledVector(ctl.upS, CAM.height);
      traveler.root.visible = her || camera.position.distanceTo(_t) > (E.seq ? 1.4 : 0.9) &&
        !(E.viewing && E.open.kind === 'full' && E.open.def.away);   // (seen from behind her: registry.js, EXHIBIT away)
    }
    E.card.step(dt);
    if (E.viewing && !E.seq && !E.card.waits()) callHook(E.open, 'update', dt, curView().id);
    E.place.step(dt);
    if (E.mode === 'walk' && !E.seq && !E.free && E.ready && E.place.here == null) checkSpots();
    stepShards(dt);
    E.stepSave(dt);
    E.stepSound(dt);
    stepTime(dt);        // day and night changing over (engine/time.js)
    for (var wi = 0; wi < watchers.length; wi++) watchers[wi](dt, E.place.at(), camera.position);   // (ctx.watch: the garden's gate)
    E.moonlight(dt);     // the cape's motif in moonlight
    E.stepBasement(dt);  // the elevator, and the dark under it (after moonlight(): down there the motif glows by its own rule)
    // the sky light follows the player's "up"; the sun (the moon at night: E.sunPower) fades as that "up" tilts away from the sky
    hemi.position.copy(ctl.upS);
    sun.intensity = E.sunless ? 0 : E.sunPower * Math.max(0, ctl.upS.y);   // (and is off in a room that says so: ROOM sunless)
    // the rings pulse gently (still under reduced motion); E's prompt; the rooms you've been in
    kit.mat.ring.opacity = E.viewing && E.card.has(E.open) ? 0 : reduced ? 0.8 : 0.68 + 0.2 * Math.sin(E.clock * 2.4);
    kit.mat.warp.visible = kit.mat.warpGlow.visible = !(E.viewing && E.card.has(E.open));   // (behind floating controls, one could be in the picture)
    E.showSkips(reduced);
    E.showRings();
    setPrompt(findTarget());
    if (E.tell && !E.seq) { if (UI && UI.announce) UI.announce(E.tell + (E.promptKey ? ' Press E: ' + E.promptKey + '.' : '')); E.tell = ''; }   // where she has just arrived, and what E does there, for a screen reader
    E.stepBar();
    if (E.mode === 'walk' && E.clock - visitAt > 0.25) { visitAt = E.clock; var at = E.place.at(), vr = roomAt(at); if (vr) visited.add(vr.id); E.sunFor(vr); E.skyFor(vr || roomAt(at, true)); }
    // the lamps' fades and the sky light's easing take the time that has passed when the next frame is drawn (draw());
    // while the screen is dark (a warp, a cut to a view) they're set at once instead
    E.lightDt += dt;
    if (E.fadeA > 0.98) E.lightSnap = true;
    if (E.fadeA !== E.fadeShown) { E.fadeShown = E.fadeA; $('fade').style.opacity = E.fadeA.toFixed(3); }
  }
  var visitAt = 0;

  /* ---------- Drawing ---------- */
  E.ready = false, E.running = false, E.frameMs = 0, E.fps = 0;
  var lastFrame = 0, readoutAt = 0;
  function paused() { return UI && UI.pause ? UI.pause.active() : document.hidden; }
  function draw(now) {
    var sc = scene, v = E.viewing ? curView() : null;
    if (E.inside && E.open && E.open.space) sc = E.open.space.scene;
    else { sky.position.set(camera.position.x, 0, camera.position.z); lights(); followShadow(E.place.view == null ? camera.position : E.place.at()); }
    var museum = sc === scene;
    renderer.info.reset();
    renderer.shadowMap.autoUpdate = !museum;   // the museum's shadow map is drawn by shadowPass(), before the rooms out of sight are hidden (for the walking camera, by E.place.picture())
    var w = stage.clientWidth, h = stage.clientHeight;
    // in a view, the picture is centred in the part of the stage above the view bar
    var barH = E.card.barNow();
    var t0 = performance.now();
    if (v && v.split) {
      if (museum) shadowPass(camera);
      drawSplit(sc, w, h - barH, barH, viewOf(v.split[0]), viewOf(v.split[1]), E.card.has(E.open) ? barH : 0); sampleFrame(null, w, h, barH);
    }
    else {
      if (Math.abs(camera.aspect - w / h) > 1e-4) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
      if (barH) camera.setViewOffset(w, h, 0, barH / 2, w, h);
      else if (camera.view && camera.view.enabled) camera.clearViewOffset();
      alone(camera, v);
      var f0 = camera.fov;
      fitWidth(camera, v);
      E.fovDrawn = camera.fov;   // picking must use the field of view the picture was drawn with (engine/puzzles.js, pointerNdc)
      if (museum && !(v && v.alone)) E.place.picture(camera, [0, 0, w, h], false);
      else { if (museum) { shadowPass(camera); see(camera); } renderer.render(sc, camera); }
      sampleFrame(camera, w, h, barH);   // the colour sampler reads the frame just drawn, with the camera as it drew
      alone(camera, null);
      if (camera.fov !== f0) { camera.fov = f0; camera.updateProjectionMatrix(); }
    }
    E.frameMs = performance.now() - t0;
    if (E.bubbleOpen) placeBubble();
    if (DEV && E.readoutOn && (now - readoutAt > 250 || STILL)) { readoutAt = now; readout(); }
  }
  // The lamps' real lights and the sky light's strength for this frame (engine/scene.js: LAMPS, THE SKY LIGHT IN A
  // ROOM). They go by where the Traveler is, so turning or zooming the camera changes nothing; the camera stands in
  // for her while a view is open (she may be out of the picture) and for ?dev's free camera (she may be far away).
  // The point they go by slides from one to the other over EYE_SLIDE seconds, so that handing over never jumps a
  // lamp at the edge of its reach
  var EYE_SLIDE = 0.6, _eye = new V3(), eyeK = 0;
  function lights() {
    var dt = E.lightDt, snap = E.lightSnap || dt > 1.5, stand = E.free || E.mode !== 'walk' ? 1 : 0;
    E.lightDt = 0; E.lightSnap = false;
    eyeK = snap ? stand : eyeK + Math.max(-dt / EYE_SLIDE, Math.min(dt / EYE_SLIDE, stand - eyeK));
    if (E.free) E.skyFor(roomAt(camera.position, true));
    _eye.copy(E.place.here == null ? ctl.vis : E.place.at()).addScaledVector(ctl.upS, 1).lerp(camera.position, eyeK * eyeK * (3 - 2 * eyeK));
    updateLamps(_eye, dt, snap);
    E.easeSky(dt, snap);
  }
  // two views side by side (stacked when the area is taller than wide), with a thin seam
  // a full-size exhibit's view with alone: true shows only the exhibit's own group (layer 1),
  // against the dark gallery; everything else in the museum (layer 0) is left out
  var skyBg = scene.background, galleryBg = pal.gallery.clone();
  function alone(c, v) {
    var on = !!(v && v.alone && E.open && E.open.kind === 'full' && E.open.group && !E.inside);
    if (on && !E.open.layered) { E.open.group.traverse(function (o) { if (!o.userData.notAlone && !(o.parent && o.parent.userData.notAlone)) o.layers.enable(1); }); E.open.layered = true; }
    c.layers.set(on ? 1 : 0);
    scene.background = on ? galleryBg : skyBg;
  }
  // a view's hfov: the least horizontal field of view it needs, so a narrow stage (a phone held
  // upright) widens the camera instead of cutting off the sides
  function fitWidth(c, v) {
    if (!v || !v.hfov) return;
    var need = 2 * Math.atan(Math.tan(v.hfov * D2R / 2) / c.aspect) / D2R;
    if (need > c.fov + Math.min(0.01, c.fov * 0.002)) { c.fov = need; c.updateProjectionMatrix(); }   // (a far lens's whole fov is a fraction of a degree)
  }
  // under: how far the picture runs on behind the controls, when they float over it. Each half then keeps its subject in the middle
  // of what shows of it: above the controls and, stacked, below the buttons along the top
  var TOP_ROW = 56;
  function drawSplit(sc, w, h, barH, va, vb, under) {
    var wide = w >= h, gap = 2, top = under && !wide ? TOP_ROW : 0;
    var a = wide ? [0, barH, Math.floor(w / 2) - gap, h] : [0, barH + Math.ceil(h / 2) + gap, w, Math.floor(h / 2) - gap];
    var b = wide ? [Math.ceil(w / 2) + gap, barH, Math.floor(w / 2) - gap, h] : [0, barH, w, Math.floor(h / 2) - gap];
    // what each half has covered: [at its top, at its foot]
    var hid = [[top, wide ? under : 0], [0, under]];
    if (under && wide) { a[1] = b[1] = 0; a[3] = b[3] = h + barH; }
    else if (under) { var half = (h - top) / 2; a = [0, barH + Math.ceil(half) + gap, w, top + Math.floor(half) - gap]; b = [0, 0, w, barH + Math.floor(half) - gap]; }
    camera.clearViewOffset();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, stage.clientHeight);
    // the seam is the second view's background (the sky, the dark gallery of an alone view, or a pedestal's own
    // space's), said outright: the renderer's clear colour may still be the shadow map's
    if (sc === scene) { alone(camera2, vb); renderer.setClearColor(scene.background, 1); alone(camera2, null); }
    else if (sc.background && sc.background.isColor) renderer.setClearColor(sc.background, 1);
    renderer.clear();
    renderer.setScissorTest(true);
    [[camera, a, va], [camera2, b, vb]].forEach(function (cv, i) {
      var c = cv[0], r = cv[1], clear = r[3] - hid[i][0] - hid[i][1];
      if (under) c.setViewOffset(r[2], clear, 0, -hid[i][0], r[2], r[3]);   // (sets the aspect of the clear part)
      else { c.aspect = r[2] / r[3]; c.updateProjectionMatrix(); }
      renderer.setViewport(r[0], r[1], r[2], r[3]); renderer.setScissor(r[0], r[1], r[2], r[3]);
      alone(c, cv[2]);
      fitWidth(c, cv[2]);
      if (sc === scene && !cv[2].alone) E.place.picture(c, r, true);
      else { if (sc === scene) see(c); renderer.render(sc, c); }
      alone(c, null);
      if (DEV) c.userData.drawn = { rect: r, hid: hid[i], m: c.projectionMatrix.clone().multiply(c.matrixWorldInverse) };   // (for scripted checks)
      if (under) c.clearViewOffset();
    });
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, stage.clientHeight);
    camera.aspect = w / stage.clientHeight; camera.updateProjectionMatrix();
  }
  /* While nothing needs a full frame rate (you're standing still in the hall and haven't touched anything for
     IDLE_AFTER seconds), frames are drawn at about IDLE_FPS: the fox's glow, the dust and the banners look the
     same, and a device left on a placard-less hall does half the work. Anything you do brings the next frame at once */
  var IDLE_AFTER = 1.5, IDLE_FPS = 30;
  E.busyAt = 0; E.idle = false;
  function busy() {
    return E.mode !== 'walk' || !!E.seq || E.free || E.bubbleOpen || !!E.filling || E.timeMoving || E.dialMoving || E.liftMoving || ctl.speed > 0.02 || E.place.busy() || !ctl.grounded || fox.speed > 0.05 || E.fadeA > 0;
  }
  ['keydown', 'keyup', 'pointerdown', 'pointermove', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { E.busyAt = performance.now(); }, { passive: true, capture: true });
  });
  function loop(now) {
    if (!E.running) return;
    if (paused() || failed) { E.running = false; lastFrame = 0; return; }   // resumes through pause.onChange
    if (busy()) E.busyAt = performance.now();
    E.idle = performance.now() - E.busyAt > IDLE_AFTER * 1000;
    if (E.idle && lastFrame && now - lastFrame < 1000 / IDLE_FPS - 4) { requestAnimationFrame(loop); return; }   // not yet
    var real = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 1 / 60, dt = real * E.slow;   // E.slow: 1, or ?dev's slow motion (engine/dev.js)
    lastFrame = now;
    step(dt);
    animate(now / 1000, dt);
    draw(now);
    E.fps = E.fps ? E.fps * 0.95 + (1 / real) * 0.05 : 1 / real;
    if (E.longFrame) { E.longFrame = false; lastFrame = performance.now(); }   // a frame that built something: the next one starts from now
    requestAnimationFrame(loop);
  }
  function start() {
    if (E.running || !E.ready || STILL || failed || paused()) return;
    E.running = true; lastFrame = 0;
    requestAnimationFrame(loop);
  }

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (E.ready && !E.running) draw(performance.now());   // a still page (or one paused) shows its new size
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

  /* ---------- Build what's registered, with progress ---------- */
  function nextFrame() { return new Promise(function (res) { requestAnimationFrame(function () { setTimeout(res, 0); }); }); }
  function progress(done, total, text) {
    $('loadFill').style.width = Math.round(done / Math.max(1, total) * 100) + '%';
    if (text) $('loadText').textContent = text;
  }

  /* A scene drawn once into a texture (ctx.still). It's drawn into a render target, read back and made an ordinary texture,
     and the target is freed. The renderer is left as it was found: its target (and so the canvas's own viewport and scissor),
     whether the shadow map draws itself, and its counts */
  function still(sc, cam, w, h) {
    var size = Math.min(1, renderer.capabilities.maxTextureSize / Math.max(w, h));
    w = Math.round(w * size); h = Math.round(h * size);
    var target = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    var was = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, data = new Uint8Array(w * h * 4);
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target);
    renderer.render(sc, cam);
    renderer.readRenderTargetPixels(target, 0, 0, w, h, data);
    renderer.setRenderTarget(was);
    renderer.shadowMap.autoUpdate = auto;
    target.dispose();
    renderer.info.reset();
    var tex = new THREE.DataTexture(data, w, h);
    tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 8;
    tex.onUpdate = function () { tex.image.data = null; tex.onUpdate = null; };   // on the graphics card: the copy here can go
    tex.needsUpdate = true;
    renderer.initTexture(tex);
    return tex;
  }

  function contextFor(job, group, shapes) {
    var room = job.room;
    var ctx = {
      THREE: THREE, group: group, pal: pal, room: room, dev: DEV, quality: E.quality,
      frame: M.frame(room.bearing || 0, room.mirrored),
      // a pedestal builds in its nook frame; anything in an inverted room in the room's rolled frame
      nook: job.nook || null, matrix: job.nook ? job.nook.matrix : (typeof room.inverted === 'number' ? M.kit.roomMatrix(room) : null),
      rng: M.rng(SCENERY_SEED + M.seedFor(job.def.id)),
      collide: function (s) { shapes.push(s); return s; },
      lamp: function (o) {
        var range = o.range || 10;
        var l = { at: o.at.slice(), color: o.color ? new THREE.Color(o.color) : pal.lamp.clone(), power: o.power || 10, range: range, far: o.far || range + 8, d: 0, room: room.id, slot: null };
        lamps.push(l);
        return l;
      },
      animate: function (fn) { animations.push(fn); },
      watch: function (fn) { watchers.push(fn); },
      warm: function (texture) { renderer.initTexture(texture); E.longFrame = true; },
      still: still,
      time: function (fn) { E.timeHooks.push(fn); },
      // something E pulls where it stands, and a move of the building's that the player waits through (engine/exhibits.js)
      lever: function (o) { return E.addLever(o); },
      hold: function (dur, tick, done) { return E.hold(dur, tick, done); },
      say: function (list) { return E.say(list); },
      token: function (id) { return E.tokenAt(job.def.id, id); },
      placeToken: function (id) { return E.placeToken(job.def.id, id); },
      inPicture: function (p, m) { return inPicture(p, m || 0); },
      reduced: reducedMotion,
      shards: function () { return E.shardsFound; },
      hasRoom: function (id) { var r = M.getRoom(id); return !!(r && !r._bad); },
      annexes: M.rooms().filter(function (r) { return r.kind === 'annex' && r.parent === room.id && !r._bad; }),
      // a room's group once it's built (every room is, before any exhibit): for a piece worked out from the stone itself
      built: function (id) { return scene.getObjectByName('room:' + (id || room.id)) || null; },
      aimSun: function (dir, target) { if (room.kind === 'hub') aimSun(dir, target); },
      solve: function () { solvePuzzle(byId(job.def.id)); },
      isSolved: function () { return solved.has(job.def.id) && E.fresh !== job.def.id && E.afresh !== job.def.id; },   // (started again: not solved)
      takeShard: function (to) { return E.giveShard(byId(job.def.id), to); },
      line: function (text, quiet) { E.card.line(text, quiet); },
      skip: function (fn) { if (E.open && E.open.def === job.def) E.setSkip(fn); },
      enter: function () { return E.enterExhibit(byId(job.def.id)); },
      leave: function () { return !!E.open && E.open.def === job.def && E.leaveExhibit(); },
      tour: function (stops, done) { return !!E.open && E.open.def === job.def && E.tour(stops, done); },
      rest: function (on) { E.card.rest(byId(job.def.id), on); },
      guided: function () { return E.told.has(job.def.id + ':guide'); },
      guide: function (on, again) { E.card.guide(job.def.id, on, again); },
      finish: function () { if (E.open && E.open.def === job.def) E.card.open('end'); },
      show: function (id) { return !!E.open && E.open.def === job.def && E.showView(id); },
      holdBar: function (on) { if (E.open && E.open.def === job.def) E.holdBar(on); },
      cut: function (fn) { return E.cut(fn); },
      sfx: function (name, n) { E.sfx(name, n); },
      listen: function () { return E.openStand(room.id); },
      announce: function (text) { if (UI && UI.announce) UI.announce(text); },
      note: function (text) { E.note(text); },
      bump: function (dir) { E.bump(dir); },
      sampler: E.sampler
    };
    ctx.kit = kit.builder(ctx);
    return ctx;
  }

  // A pedestal exhibit's surroundings (in the nook frame): the pedestal and a painted glow, so the nook reads as lit.
  // It has no lamp (the lamps share four real lights): one pool (kit.mat.nookGlow) on each of the back wall, the side
  // walls, the floor and the ceiling, one additive mesh, each inside its own face of the nook. One layer only: two on the
  // back wall make a white spot behind the model
  function buildPedestal(ctx) {
    var k = ctx.kit, P = M.kit.PEDESTAL, W = M.kit.WING;
    var hw = W.NOOK_W / 2 - 0.03, y0 = -P.top, y1 = W.NOOK_H - P.top, zm = (W.NOOK_D - 2 * P.back) / 2;
    function glow(w, h, place) { var g = new THREE.PlaneGeometry(w, h); place(g); k.add(g, kit.mat.nookGlow); }
    k.pedestal();
    glow(2 * hw, y1 - y0 - 0.1, function (g) { g.translate(0, (y0 + y1) / 2, -P.back + 0.04); });
    [-1, 1].forEach(function (sd) { glow(W.NOOK_D - 0.3, y1 - y0 - 0.3, function (g) { g.rotateY(-sd * Math.PI / 2); g.translate(sd * hw, (y0 + y1) / 2, zm); }); });
    glow(2 * hw, W.NOOK_D - 0.2, function (g) { g.rotateX(-Math.PI / 2); g.translate(0, y0 + 0.03, zm); });
    glow(2 * hw, W.NOOK_D - 0.2, function (g) { g.rotateX(Math.PI / 2); g.translate(0, y1 - 0.03, zm); });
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
        if (w.stone === false) return;   // (the room builds its own)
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

  function build() {
    E.problems = M.check();
    if (E.problems.length && DEV) E.problems.forEach(function (p) {
      console[p.level === 'error' ? 'error' : 'warn']('[museum] ' + p.where + ': ' + p.text);
    });
    var rooms = M.rooms().filter(function (r) { return !r._bad; });
    var exhibits = M.exhibits().filter(function (x) { return !x._bad; });
    var jobs = rooms.map(function (r) { return { label: r.name, def: r, room: r, type: 'room' }; })
      .concat(exhibits.map(function (x) {
        var room = M.getRoom(x.room), job = { label: x.title, def: x, room: room, type: 'exhibit' };
        if (x.kind === 'pedestal') job.nook = M.kit.nookOf(room, x.slot);
        return job;
      }));
    var i = 0, roomGroups = {}, exhibitGroups = [];   // for engine/sight.js
    progress(0, jobs.length + 1, 'Building the museum…');
    function next() {
      if (i >= jobs.length) return Promise.resolve();
      var job = jobs[i];
      progress(i, jobs.length + 1, 'Building ' + (job.type === 'room' ? 'the ' : '') + job.label + '…');
      return nextFrame().then(function () {
        var group = new THREE.Group();
        group.name = job.type + ':' + job.def.id;
        scene.add(group);
        var shapes = [], nLamps = lamps.length, nAnims = animations.length, nTimes = E.timeHooks.length, nWatch = watchers.length;
        try {
          var ctx = contextFor(job, group, shapes);
          ctx.casters = true;   // its casting pieces become one unseen mesh a side (kit.js, CASTERS)
          if (job.nook) buildPedestal(ctx);
          var hooks = job.def.build(ctx);
          ctx.kit.flush();
          // a pedestal stands in a roofed nook, where the sun never reaches: its pieces don't cast (each would be a draw
          // call in the sun's shadow map on every frame: kit.js, PITFALLS)
          if (job.nook) group.children.slice().forEach(function (o) {
            if (o.userData.caster) group.remove(o);   // never drawn, so nothing to free
            else o.traverse(function (c) { if (c.isMesh) c.castShadow = false; });
          });
          shapes.forEach(function (s) { world.add(s); });
          if (job.type === 'exhibit') { var sh = showFor(job, hooks); sh.group = group; shows.push(sh); exhibitGroups.push({ room: job.room.id, group: group, show: sh }); }
          else roomGroups[job.def.id] = group;
        } catch (err) {
          scene.remove(group);
          lamps.length = nLamps; animations.length = nAnims; E.timeHooks.length = nTimes; watchers.length = nWatch;
          job.def._bad = true;
          E.problems.push({ level: 'error', where: job.type + ' ' + job.def.id, text: 'build() failed: ' + err.message });
          console.error('[museum] ' + job.type + ' ' + job.def.id + ': build() failed', err);
        }
        i++;
        return next();
      });
    }
    return next().then(function () {
      // "up" first: the warp stones, rings and skips lie on the floor wherever "down" points
      E.upRooms = M.rooms().filter(function (r) { return !r._bad && typeof r.up === 'function'; });
      E.carryRooms = M.rooms().filter(function (r) { return !r._bad && typeof r.carry === 'function'; });
      buildWarpStones();
      buildDial(roomGroups.hub);   // before the rings: its ring is one of theirs
      buildRings();
      buildSkips();
      buildMoonCircle();
      E.buildBasement(roomGroups.hub);   // (its levers after the rings, its shapes before the world's grid)
      world.build();
      fitShadow();
      E.sightSetup(roomGroups, exhibitGroups);
      buildSecond();
    });
  }

  // The second place (registry.js, PLACE), once the room its way in stands in is built. Without it, its opening is scenery
  function buildSecond() {
    var def = M.places()[0], room = def && M.getRoom(def.room);
    if (!def || def._bad || !room || room._bad) return;
    try {
      E.buildPlace({ def: def, THREE: THREE, pal: pal, kit: kit, rng: M.rng(SCENERY_SEED + M.seedFor(def.id)), reduced: reducedMotion, move: MOVE,
        time: function (fn) { E.timeHooks.push(fn); }, dayLight: E.dayLight, quality: function () { return E.quality; }, soft: function () { return E.tones === 'soft'; },
        token: E.tokenAt, takeToken: E.takeToken,
        built: function (id) { return scene.getObjectByName('room:' + id) || null; } });
    } catch (err) {
      E.problems.push({ level: 'error', where: 'place ' + def.id, text: 'build() failed: ' + err.message });
      console.error('[museum] place ' + def.id + ': build() failed', err);
    }
  }

  build().then(function () {
    progress(1, 1);
    applyQuality();
    E.setTime(E.time, true);   // day or night as saved, with the rooms' own pieces (ctx.time) now built
    E.arrive();                // where she was, where a link leads, or the start (engine/save.js)
    step(0);
    renderer.compile(scene, camera);
    E.place.warm();
    E.ready = true;
    canvas.hidden = false;
    resize();
    draw(performance.now());   // draw once before the loading screen goes, so nothing flashes
    show(null);
    updateCounter();
    E.stepBar();
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D view of the museum. W A S D or the up and down arrow keys move you (hold the left Shift key to run); the left and right arrow keys turn the camera, and Q puts it behind you. E steps into an exhibit when you stand in its ring, takes a moon shard, turns the day and night dial in the rotunda and, on the moon circle in the middle of the rotunda, places your shards; F talks to the fox, who points out something you haven’t seen; T warps you to any room; N changes day to night, once three shards are placed.' +
      (DEV ? ' Dev: V switches to a free camera, C shows the collision shapes, Home goes back to the start.' : ''));
    if (DEV) {
      $('readout').hidden = false;
      readout();
      E.walkHint = 'Dev: V free camera (W A S D / ↑ ↓ fly, ← → turn, Q / E down and up, Shift faster), C collision shapes, R the readout, - and = moon shards, B one tail or nine, M slow motion, Home back to the start. E acts, F the fox.';
      setHint();
    }
    if (E.onReady) E.onReady();
    start();
  }).catch(function (err) {
    console.error('[museum] start-up failed', err);
    fail('Something went wrong', 'The museum couldn’t be built on this device. Reload to try again.');
  });
})();
