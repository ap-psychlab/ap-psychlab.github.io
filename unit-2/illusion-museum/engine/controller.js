/* Hall of Illusions — engine part "controller": the character (its model in traveler.js) and
   its controller, and the follow camera. MOVE (speeds), CAM (camera distance, height, angle,
   zoom, field of view), BODY (collision size, step up, gravity); the camera (THREE camera);
   placing the character and the fox at a point (placeAt(), goToStart()); a compass bearing as a
   heading in the character's own frame (headingFor(): rolled in an upside-down room); the keys, joystick and
   drags held now (keys, joy, looks: input.js fills them; letGo() clears them); passages that
   carry you (carry(), ROOM carry); one physics step (stepController(): "up", the wish to move,
   walls, floor, the fox's trail); the follow camera (stepCamera(), never through a wall, sliding
   to the roomiest nearby angle in tight spaces; followTarget(), its pose with no easing). Owns
   clock (game seconds). While she is in the second place (engine/place.js), she walks on its own floor
   among its own collision shapes; the rooms' up() and carry() are the museum's and aren't asked.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Where to change what: speeds and the camera, MOVE and CAM; the body, BODY; how the camera
   chooses an angle in tight spaces, CANDS and followPose(); turning toward where you walk,
   stepController(). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('controller', function (E, M) {
  'use strict';
  var $ = E.$, D2R = E.D2R, Q = E.Q, THREE = E.THREE, V3 = E.V3, WORLD_UP = E.WORLD_UP,
    canvas = E.canvas, pal = E.pal, roomAt = E.roomAt, scene = E.scene, upAt = E.upAt,
    world = E.world;
  E.followTarget = followTarget; E.frameAxes = frameAxes; E.headingFor = headingFor; E.goToStart = goToStart; E.letGo = letGo;
  E.placeAt = placeAt; E.stepCamera = stepCamera; E.stepController = stepController;

  // the character and the camera
  var MOVE = { walk: 1.9, run: 5.2 };                 // m/s; running is the default, Shift walks
  var CAM = { dist: 5.0, height: 1.55, pitch: 16, fov: 55, zoomMin: 0.45, zoomMax: 1.7, hideBelow: 0.7, followAfter: 1.2 };
  var BODY = { radius: 0.3, spheres: [0.65, 1.35], stepUp: 0.45, snap: 0.4, gravity: 20 };

  var camera = new THREE.PerspectiveCamera(CAM.fov, 1, 0.05, 600);

  /* ---------- The character (traveler.js) and its controller ---------- */
  var traveler = M.traveler.create(THREE, pal);
  scene.add(traveler.root);
  var ctl = {
    pos: new V3(), vel: new V3(), vUp: 0, grounded: true, heading: 0, speed: 0,
    up: new V3(0, 1, 0), upS: new V3(0, 1, 0), frameQ: new Q(), visOff: 0, vis: new V3()
  };
  // yaw: radians, + turns left (counter-clockwise from above); 0 faces north. pitch: + looks down from above
  var cam = { yaw: 0, pitch: CAM.pitch * D2R, dist: CAM.dist, cur: CAM.dist, zoom: 1, lastManual: -10, pos: new V3(), look: new V3(), tgt: [0, 0], oy: 0, op: 0, settle: false };
  var trail = [];   // the character's footsteps, for the fox to follow
  E.clock = 0;
  var _wish = new V3(), _fwd = new V3(), _right = new V3(), _push = new V3(), _sp = new V3(), _o = new V3(), _down = new V3(), _q1 = new Q(), _u2 = new V3(), _t = new V3();

  function frameAxes(yaw, fwd, right) {
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)).applyQuaternion(ctl.frameQ);
    right.set(Math.cos(yaw), 0, -Math.sin(yaw)).applyQuaternion(ctl.frameQ);
  }
  // the heading (in the character's frame, as ctl.heading and cam.yaw) that faces a compass
  // bearing from where the character stands. In an upside-down room the frame is rolled, so
  // −bearing would face the mirror way (north and south swapped when rolled about the east axis)
  var _hq = new Q(), _hd = new V3();
  function headingFor(facingDeg) {
    var f = (facingDeg || 0) * D2R;
    _hd.set(Math.sin(f), 0, -Math.cos(f)).applyQuaternion(_hq.copy(ctl.frameQ).invert());
    return Math.atan2(-_hd.x, -_hd.z);
  }
  // put the character (and the fox beside it) at p, facing a compass bearing (or toward a point,
  // if given); the frame is set directly from "up" there (a half turn has no single smallest
  // rotation, so it rolls about the way you face)
  function placeAt(p, facingDeg, toward) {
    var yaw = -(facingDeg || 0) * D2R;
    ctl.pos.copy(p); ctl.vel.set(0, 0, 0); ctl.vUp = 0; ctl.grounded = true; ctl.visOff = 0; ctl.speed = 0;
    upAt(ctl.pos, ctl.up); ctl.upS.copy(ctl.up);
    // toward: a point to face instead of a compass bearing (on a wall that's a floor, a bearing can't say which way).
    // Where "up" is straight down the frame is rolled about the way you face, so the heading comes first there
    if (toward) { _hd.subVectors(toward, p); _hd.addScaledVector(ctl.up, -_hd.dot(ctl.up)); }
    if (toward && ctl.up.y < -0.999) yaw = Math.atan2(-_hd.x, -_hd.z);
    if (ctl.up.y < -0.999) ctl.frameQ.setFromAxisAngle(new V3(-Math.sin(yaw), 0, -Math.cos(yaw)), Math.PI);
    else ctl.frameQ.setFromUnitVectors(WORLD_UP, ctl.up);
    if (toward && ctl.up.y >= -0.999) { _hd.applyQuaternion(_hq.copy(ctl.frameQ).invert()); yaw = Math.atan2(-_hd.x, -_hd.z); }
    ctl.vis.copy(ctl.pos);
    ctl.heading = yaw; cam.yaw = yaw; cam.pitch = CAM.pitch * D2R; cam.cur = 99; cam.tgt = [0, 0]; cam.oy = cam.op = 0; cam.settle = true;   // the camera starts as far back as there's room, at its roomiest angle (followPose())
    trail.length = 0; trail.push(ctl.pos.clone());
    E.place.reset();   // wherever she was, she's in the museum now
    frameAxes(yaw, _fwd, _right);
    E.fox.pos.copy(ctl.pos).addScaledVector(_right, -0.9).addScaledVector(_fwd, -0.4);   // on the left: the start's warp stone is on the right
    E.fox.heading = yaw; E.fox.vel.set(0, 0, 0); E.fox.blink = 0; E.fox.blinkA = 1; E.fox.blinkTo = null; E.fox.sit = 0; E.fox.idle = 0;
    upAt(E.fox.pos, E.fox.up);
    var r = roomAt(ctl.pos);
    if (r) E.visited.add(r.id);
    E.sunFor(r); E.skyFor(r || roomAt(ctl.pos, true));
    E.lightSnap = true;   // the lamps and the sky light are right for the new place at once (engine/scene.js, LAMPS)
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
    if (!E.walking()) return { x: 0, y: 0, m: 0, run: false };   // a view, the bubble or a fade is in charge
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
     "you" moves the character (its position and velocity); "all" moves the fox, its motes, its
     trail and the character's frame (so the camera) too, a jump that can't be seen: nothing
     else that's drawn keeps a place in the world from one frame to the next (the camera, the
     model and the cape are worked out afresh from the character each frame). */
  E.carryRooms = [];
  var _prev = new V3(), _cm = new THREE.Matrix4(), _cq = new Q();
  function carry(prev) {
    for (var i = 0; i < E.carryRooms.length; i++) {
      var how = E.carryRooms[i].carry(prev, ctl.pos, _cm);
      if (!how) continue;
      _cq.setFromRotationMatrix(_cm);
      ctl.pos.applyMatrix4(_cm); ctl.vel.applyQuaternion(_cq);
      if (how === 'all') {
        E.fox.pos.applyMatrix4(_cm); E.fox.vel.applyQuaternion(_cq);
        if (E.fox.blinkTo) E.fox.blinkTo.applyMatrix4(_cm);
        for (var j = 0; j < trail.length; j++) trail[j].applyMatrix4(_cm);
        E.foxModel.carry(_cm);   // its motes already in the air
        E.carryLamps(_cm);       // the lamps' real lights, with their fades (engine/scene.js)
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
    var out = E.place.here != null, ground = E.place.world();   // out: in the second place, off the museum's own floors
    if (out) ctl.up.copy(WORLD_UP); else upAt(ctl.pos, ctl.up);
    var k = 1 - Math.exp(-dt / 0.14);
    _u2.copy(ctl.upS).lerp(ctl.up, k).normalize();
    if (_u2.dot(ctl.upS) > -0.99) { _q1.setFromUnitVectors(ctl.upS, _u2); ctl.frameQ.premultiply(_q1).normalize(); ctl.upS.copy(_u2); }
    var up = ctl.up;
    // where the player wants to go, relative to the camera
    var inp = E.free ? { x: 0, y: 0, m: 0, run: false } : inputVec();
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
    if (!out) carry(_prev);   // a passage that moves you as you go (the twisting hall turns you round with it)
    for (var it = 0; it < 4; it++) {
      _push.set(0, 0, 0);
      var any = false;
      for (var s = 0; s < BODY.spheres.length; s++) { _sp.copy(ctl.pos).addScaledVector(up, BODY.spheres[s]); if (ground.push(_sp, BODY.radius, _push)) any = true; }
      if (!any) break;
      _push.addScaledVector(up, -_push.dot(up));
      var pl = _push.length();
      if (pl < 1e-6) break;
      ctl.pos.add(_push); _push.divideScalar(pl);
      var into = ctl.vel.dot(_push);
      if (into < 0) ctl.vel.addScaledVector(_push, -into);
    }
    _o.copy(ctl.pos).addScaledVector(up, BODY.stepUp); _down.copy(up).negate();
    var t = ground.floorRay(_o, _down, BODY.stepUp + (ctl.grounded ? BODY.snap : 0));
    if (t != null && ctl.vUp <= 0) {
      var dh = BODY.stepUp - t;
      ctl.pos.addScaledVector(up, dh); ctl.visOff -= dh; ctl.vUp = 0; ctl.grounded = true;
    } else ctl.grounded = false;
    // the step snap is hidden by an offset that eases the model and the camera back in about 0.1 s
    ctl.visOff = Math.max(-0.5, Math.min(0.5, ctl.visOff)) * Math.exp(-dt * 14);
    ctl.vis.copy(ctl.pos).addScaledVector(ctl.upS, ctl.visOff);
    if (ctl.pos.y < -12 || ctl.pos.y > 40) goToStart();   // a safety net: never fall forever
    E.place.walked(_prev, ctl.pos);   // through the opening, to the second place or back
    // footsteps for the fox
    if (E.place.here == null && (!trail.length || trail[trail.length - 1].distanceToSquared(ctl.pos) > 0.06)) { trail.push(ctl.pos.clone()); if (trail.length > 400) trail.shift(); }
  }

  /* ---------- The follow camera: behind the character, never through a wall ---------- */
  var _off = new V3(), _pv = new V3(), _cp = new V3(), _co = new V3();
  // how far the camera can go from the pivot in direction (yaw, pitch) before it would enter a wall
  function clearance(yaw, pitch, maxD, step, out) {
    out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(ctl.frameQ);
    for (var s = 0.25; s <= maxD; s += step) { _cp.copy(_pv).addScaledVector(out, s); if (E.place.inside(_pv, _cp, 0.22)) return Math.max(0.3, s - step * 1.5); }
    return maxD;
  }
  // when the space behind is tight (the spiral stair, a nook), try a few nearby angles and glide toward the roomiest
  var aim = [0, 0];   // the angle asked for: cam's yaw and pitch, turned a little to follow her through an opening (engine/place.js, steer())
  var CANDS = [[0, 0], [0, 0.35], [0.35, 0.15], [-0.35, 0.15], [0.7, 0.3], [-0.7, 0.3], [0, 0.75], [1.1, 0.35], [-1.1, 0.35]];
  function score(c, want) { return clearance(aim[0] + c[0], Math.min(1.3, aim[1] + c[1]), want, 0.15, _co) - 0.45 * (Math.abs(c[0]) + Math.abs(c[1])); }
  function followPose(dt, outPos, outLook) {
    _pv.copy(ctl.vis).addScaledVector(ctl.upS, CAM.height);
    E.place.steer(_pv, cam, dt); aim[0] = cam.yaw + E.place.turn; aim[1] = cam.pitch + E.place.tilt;
    var want = Math.min(cam.dist, 2.8);
    var base = clearance(aim[0], aim[1], cam.dist, 0.15, _co);
    if (base >= want) cam.tgt = [0, 0];
    else if (dt > 0 || cam.settle) {
      var best = null, bestS = -1e9;
      CANDS.forEach(function (c) { var sc = score(c, want); if (sc > bestS) { bestS = sc; best = c; } });
      if (cam.settle || bestS > score(cam.tgt || [0, 0], want) + 0.25) cam.tgt = best;   // a little stickiness, so it doesn't flip between two
    }
    // just placed (a warp, a skip): the camera starts at the angle it would glide to. (Gliding there from close behind her
    // would be a zoom in, then a swing out and to one side, wherever there's a wall behind her)
    if (cam.settle) { cam.oy = cam.tgt[0]; cam.op = cam.tgt[1]; cam.settle = false; }
    var k = dt > 0 ? 1 - Math.exp(-dt * 2.2) : 1;
    cam.oy += (cam.tgt[0] - cam.oy) * k; cam.op += (cam.tgt[1] - cam.op) * k;
    var yaw = aim[0] + cam.oy, pitch = Math.min(1.3, aim[1] + cam.op);
    var hit = clearance(yaw, pitch, cam.dist, 0.08, _off);
    cam.cur = hit < cam.cur ? hit : cam.cur + (hit - cam.cur) * (1 - Math.exp(-dt * 2.5));   // in at once, out gently
    outPos.copy(_pv).addScaledVector(_off, cam.cur);
    outLook.copy(_pv);
  }
  function stepCamera(dt) {
    var turn = 0;
    if (E.walking() && keys.has('ArrowLeft')) turn += 1;
    if (E.walking() && keys.has('ArrowRight')) turn -= 1;
    if (turn) { cam.yaw += turn * 2.2 * dt; cam.lastManual = E.clock; }
    // swing in behind the character while it walks, unless the player turned the camera lately
    if (ctl.speed > 0.5 && E.clock - cam.lastManual > CAM.followAfter) {
      var d = ctl.heading - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 2.3) cam.yaw += d * (1 - Math.exp(-dt * 1.1 * ctl.speed / MOVE.run));
    }
    cam.dist = CAM.dist * cam.zoom;
    followPose(dt, cam.pos, cam.look);
    E.place.looked(cam.look, cam.pos);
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

  E.CAM = CAM; E.MOVE = MOVE; E.cam = cam; E.camera = camera; E.ctl = ctl; E.joy = joy;
  E.keys = keys; E.looks = looks; E.trail = trail; E.traveler = traveler;
});
