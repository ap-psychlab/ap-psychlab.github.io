/* Hall of Illusions — engine part "basement": the way down under the moon circle, and the dark at the bottom of it.
   The room itself is rooms/basement.js, through its deep (registry.js, ROOM deep); the elevator's cage is lift.js.
   The elevator. Once all nine notches of the moon circle are filled the way is open (isOpen(): it follows from the shards placed, so there is
   nothing of its own to save). As the last one fills, or whenever E is pressed by the circle, she steps back off it and it rises with the cage under
   it (raise()); E in the cage takes her down, and from the basement's cage up again (ride(): the cage sinks or climbs a little way as the screen goes
   dark, and comes to rest at the other end as it clears; under reduced motion a fade alone). The cage goes back into the rotunda's floor
   by itself once she is AWAY m from it, so nothing stands in the middle of the hall. Its prompts are two levers (engine/exhibits.js) whose words and
   reach are set here every frame.
   The dark (here and not lit). No sky light and no sun, and the fog black (E.setMurk(), engine/scene.js); the only light is at her back, from her cape's
   motif (cape: a lamp of its own among the lamps, which follows her, so it is always one of the four with a real light). From the lever comes a
   low double note every BEAT.every s, from its own side and louder as she nears it (E.sfx 'beacon'), and the glow swells with it, more the nearer she is
   (near()): the same news for someone with no sound. Under reduced motion the glow holds still and only its strength says how near.
   On arriving in the dark with sound off she is asked once a visit whether to turn it on.
   The lever (pulled()): the lamps come on one after another (LIGHTING), the light at her back goes out, and the room stays lit for good: saved
   (engine/save.js), and found in the directory from then on (ROOM hidden).
   Owns E.basement: { lit, isOpen(), under(), state() for scripted checks, set(lit) } E.liftMoving and E.rideY (how far she is from
   her own feet's place, going up or down with the cage: script.js, step()).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine). It comes before "save", which fills in lit.
   Where to change what: how the cage moves, RISE, SINK and RIDE; the glow at her back, CAPE; the sound's pace and reach, BEAT; how the lamps come on,
   LIGHTING; how far one sees, MURK; the words, here. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('basement', function (E, M) {
  'use strict';
  var V3 = E.V3, UI = E.UI, ctl = E.ctl, cam = E.cam, pal = E.pal, ease = E.ease, reducedMotion = E.reducedMotion, traveler = E.traveler;
  E.buildBasement = build; E.stepBasement = step;

  var RISE = { back: 0.8, first: 3.2, again: 1.7, clear: 1.75, near: 1.9 };   // s she takes to step back, s the cage takes to rise the first time and later; how far off she ends, and how near E works (m)
  var SINK = 1.6, AWAY = 5;                                    // s to go back down by itself, once she is this far off (m)
  var RIDE = { secs: 1.1, by: 1.1, in: 0.72 };                 // half a ride: seconds, how far it's seen to move (m), and how near the middle she must stand
  var CAPE = { power: 7, range: 8.5, back: 0.75, up: 1.35 };   // the light at her back
  var BEAT = { every: 3, up: 0.28, down: 1.05, near: 1.6, far: 25 };   // s from one to the next; how the glow swells and dies away (s); m from the lever where it's at its strongest and its weakest
  var LIGHTING = { pull: 0.7, each: 0.75, secs: 0.55 };        // s before the first lamp, between two, and for one to come up
  var MURK = { dark: [7, 17], lit: [22, 75] };                 // the fog's near and far (m)
  var LEVER_R = 1.35;                                          // m: how near the lever E works
  var SKYLESS = new V3(1e5, 0, 1e5), beyond = [SKYLESS, SKYLESS, SKYLESS, SKYLESS, SKYLESS];   // (outside the sun's shadow map: nothing there shades the motif)

  var room = null, deep = null, cage = null, goUp = null, call = null, lever = null, cape = null, posts = [];
  var k = 0, going = 0, placedWas = null, wasHere = false, arrive = false, asked = false, last = null;
  var clock = 0, glow = 0, lightK = 0, lighting = false, mid = new V3(), _f = new V3(), _r = new V3(), _d = new V3();
  E.liftMoving = false; E.rideY = 0;
  E.basement = { lit: false, isOpen: isOpen, under: under, state: state, set: set };

  function isOpen() { return !!room && E.shardsPlaced >= E.SHARDS_NEEDED; }
  function under() { return !!room && E.place.here == null && E.underAt(ctl.pos) === room; }
  function announce(t) { if (UI && UI.announce) UI.announce(t); }

  /* ---------- Once the museum is built ---------- */
  function build(hubGroup) {
    room = M.rooms().filter(function (r) { return r.deep && !r._bad; })[0] || null;
    if (!room || !E.moonCircle || !hubGroup || !M.lift) { room = null; return; }
    deep = room.deep; mid.copy(E.moonCircle.at);
    cage = M.lift.create(E.THREE, pal);
    cage.root.position.copy(mid); hubGroup.add(cage.root);
    var C = M.collision, L = M.lift.LIFT;   // the posts stop her but not the camera, which would jump past each
    [[mid, posts, 0], [new V3().fromArray(deep.lift), [], -deep.turn * E.D2R]].forEach(function (e) {
      for (var i = 0; i < 4; i++) {
        var a = e[2] + Math.PI / 4 + i * Math.PI / 2, c = new C.Cyl(e[0].x + Math.sin(a) * L.POST, e[0].z + Math.cos(a) * L.POST, 0.05, e[0].y, e[0].y + L.CLEAR);
        c.inside = function () { return false; };
        E.world.add(c); e[1].push(c);
      }
      if (e[1] === posts) posts.push(E.world.add(new C.Cyl(e[0].x, e[0].z, L.R, e[0].y + L.CLEAR, e[0].y + L.H)));   // (the roof stops the camera: it would fill the picture; the basement's is its shaft)
    });
    call = E.addLever({ at: mid.toArray(), label: 'Raise the elevator', pull: function () { return k >= 1 ? ride(true) : raise(false); } });
    goUp = E.addLever({ at: deep.lift, label: 'Ride up', within: RIDE.in, pull: function () { return ride(false); } });
    lever = E.addLever({ at: deep.lever, label: 'Pull the lever', within: LEVER_R, pull: pulled });
    cape = { at: [0, 0, 0], color: pal.nightMotif.clone(), power: 0, range: CAPE.range, far: 0, d: 0, room: 'cape', slot: null };
    E.lamps.push(cape);
    show(); set(E.basement.lit);
  }
  function set(lit) {   // lit or dark, at once (a saved visit; scripted checks)
    E.basement.lit = !!lit; lightK = lit ? 1 : 0;
    if (!deep) return;
    for (var i = 0; i < deep.lamps; i++) deep.lamp(i, lightK);
    deep.pull(lightK); deep.cage.glow(lit); deep.stone.visible = !!lit;
  }

  /* ---------- The elevator in the rotunda ---------- */
  function show(down) {   // k: 0 in the floor to 1 up; down: m it has gone on a ride
    var H = M.lift.LIFT.H, y = H * ease(k) - (down || 0);
    cage.root.visible = k > 0; cage.root.position.y = mid.y + y - H;
    E.moonCircle.root.position.y = mid.y + Math.max(0, y);
    posts.forEach(function (c) { c.off = k < 1; });
  }
  // she steps back off the circle, and it rises
  function raise(isFirst) {
    if (!isOpen() || k > 0) return false;
    var from = ctl.pos.clone(), to = from.clone(), d = Math.hypot(from.x - mid.x, from.z - mid.z), secs = isFirst ? RISE.first : RISE.again;
    if (d < RISE.clear) {
      if (d > 0.3) _d.set(from.x - mid.x, 0, from.z - mid.z); else { E.frameAxes(ctl.heading, _f, _r); _d.copy(_f).negate(); }
      to.copy(mid).addScaledVector(_d.normalize(), RISE.clear); to.y = from.y;
    }
    var back = to.distanceTo(from), total = (back > 0.01 ? RISE.back : 0) + secs, off = (total - secs) / total, h0 = ctl.heading, h1 = Math.atan2(-(mid.x - to.x), -(mid.z - to.z)), turn = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0));
    var ok = E.hold(total, function (t) {
      var a = off ? Math.min(1, t / off) : 1;
      ctl.pos.x = from.x + (to.x - from.x) * ease(a); ctl.pos.z = from.z + (to.z - from.z) * ease(a); ctl.vel.set(0, 0, 0);
      ctl.vis.x = ctl.pos.x; ctl.vis.z = ctl.pos.z;
      if (a < 1) ctl.speed = back / RISE.back;
      ctl.heading = h0 + turn * ease(Math.min(1, a * 1.2));
      k = Math.max(0, (t - off) / (1 - off)); E.liftMoving = k > 0 && k < 1;
      show();
    }, function () { k = 1; going = 1; E.liftMoving = false; show(); if (isFirst) E.note('The moon circle has opened the way down. Step under it.'); else announce('The elevator is up. Step under the moon circle.'); });
    return ok;
  }
  // down from the rotunda (down: true), or up from the basement
  function ride(down) {
    if (!E.walking()) return false;
    E.closeBubble(false); E.setPrompt(null);
    var here = down ? mid : new V3().fromArray(deep.lift), there = down ? new V3().fromArray(deep.lift) : mid, from = ctl.pos.clone(), sg = down ? -1 : 1;
    function at(y, lower) {   // both cages, y m from where they stand
      if (lower) deep.cage.root.position.y = deep.lift[1] + y; else { cage.root.visible = true; show(-y); }
      E.rideY = y;   // (she goes with it; the camera holds)
    }
    function land() {
      E.rideY = 0; E.noteOff();
      if (down) deep.cage.root.position.y = deep.lift[1]; else { k = going = 1; show(); }
      E.placeAt(there, down ? deep.facing : 0);
    }
    function rest() { deep.cage.root.position.y = deep.lift[1]; show(); E.liftMoving = false; E.rideY = 0; E.tell = (down ? room.name : 'Rotunda') + '.'; }
    if (reducedMotion()) { E.runSeq([E.fades(E.TIME.cut, 0, 1), E.once(land), E.fades(E.TIME.cut, 1, 0), E.once(rest)]); return true; }
    E.runSeq([
      { dur: RIDE.secs, tick: function (t) {
        var a = ease(Math.min(1, t * 2.5)); E.liftMoving = true;
        ctl.pos.x = from.x + (here.x - from.x) * a; ctl.pos.z = from.z + (here.z - from.z) * a; ctl.vis.x = ctl.pos.x; ctl.vis.z = ctl.pos.z; ctl.vel.set(0, 0, 0);
        at(sg * RIDE.by * t * t, !down);
        E.fadeA = Math.max(0, (t - 0.35) / 0.65);
      } },
      E.once(land),
      { dur: RIDE.secs, tick: function (t) { at(-sg * RIDE.by * (1 - t) * (1 - t), down); E.fadeA = 1 - Math.min(1, t / 0.7); } },
      E.once(rest)
    ]);
    return true;
  }

  /* ---------- The lever, and the lamps ---------- */
  function pulled() {
    if (E.basement.lit || lighting) return false;
    var n = deep.lamps, total = LIGHTING.pull + LIGHTING.each * (n - 1) + LIGHTING.secs + 0.3, on = [], clunk = false;
    return E.hold(total, function (t) {
      var s = t * total, sum = 0;
      if (!clunk) { clunk = true; E.sfx('clunk'); }
      lighting = true;
      deep.pull(ease(Math.min(1, s / 0.45)));
      for (var i = 0; i < n; i++) {
        var v = Math.max(0, Math.min(1, (s - LIGHTING.pull - LIGHTING.each * i) / LIGHTING.secs));
        if (v > 0 && !on[i]) { on[i] = true; if (!reducedMotion() || i === n - 1) E.sfx('lamp', i); }
        deep.lamp(i, ease(v)); sum += ease(v);
      }
      lightK = sum / n;
    }, function () { lighting = false; set(true); E.note('The lights are on. You can warp to the basement from now on.'); });
  }

  /* ---------- Every frame ---------- */
  function near() { var d = Math.hypot(ctl.pos.x - deep.lever[0], ctl.pos.z - deep.lever[2]); return 1 - Math.max(0, Math.min(1, (d - BEAT.near) / (BEAT.far - BEAT.near))); }
  function swell(t) { return t < BEAT.up ? ease(t / BEAT.up) : Math.exp(-(t - BEAT.up) / BEAT.down * 2.2); }
  // the note, from the side of her the lever is on as the camera looks; dulled when it's behind
  function beat(n) {
    _d.set(deep.lever[0] - ctl.pos.x, 0, deep.lever[2] - ctl.pos.z); var d = _d.length();
    if (d > 1e-3) _d.divideScalar(d);
    _f.set(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)); _r.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
    var wide = Math.min(1, d / 1.5);
    last = { v: 0.1 + 0.9 * n * n, side: _d.dot(_r) * wide * 0.9, front: _d.dot(_f) };
    E.sfx('beacon', last);
  }
  function step(dt) {
    if (!room) return;
    var here = under(), open = isOpen(), dark = here && !E.basement.lit, still = reducedMotion();
    // the way down: its words, and how near they count
    var d = E.place.here == null ? mid.distanceTo(ctl.pos) : 99;
    call.r = !open || (k > 0 && k < 1) ? 0 : k >= 1 ? RIDE.in : RISE.near;
    call.label = k >= 1 ? 'Ride down' : 'Raise the elevator';
    goUp.r = here ? RIDE.in : 0;
    lever.r = dark && !lighting ? LEVER_R : 0;
    if (placedWas !== null && placedWas < E.SHARDS_NEEDED && open && !E.filling && d < RISE.near && E.walking() && E.ready) { if (raise(true)) placedWas = E.shardsPlaced; }
    else if (placedWas === null || !open || d >= RISE.near) placedWas = E.shardsPlaced;
    if (k >= 1 && going && !here && !E.seq && (d > AWAY || !open)) going = 0;
    if (!going && k > 0 && !E.seq) { k = still ? 0 : Math.max(0, k - dt / SINK); E.liftMoving = k > 0; show(); }
    // what one sees by: nothing of the sky's, and the lamps' share as they come on
    var eye = E.free ? E.underAt(E.camera.position) === room : here;
    E.setMurk(eye ? { sky: deep.sky * lightK, near: MURK.dark[0] + (MURK.lit[0] - MURK.dark[0]) * lightK, far: MURK.dark[1] + (MURK.lit[1] - MURK.dark[1]) * lightK } : null);
    // the glow at her back, and the sound it goes with
    var was = glow;
    if (dark) {
      var n = near(), quiet = lighting || E.mode !== 'walk' || (E.seq && E.fadeA > 0.5);
      if (!quiet) { clock += dt; if (clock >= BEAT.every) { clock -= BEAT.every; beat(n); } }
      glow = still ? 0.15 + 0.85 * n : 0.1 + 0.1 * n + (0.2 + 0.7 * n) * (quiet && !lighting ? 0 : swell(clock));
      glow *= 1 - Math.min(1, lightK * 1.4);
      E.frameAxes(ctl.heading, _f, _r);
      _d.copy(ctl.vis).addScaledVector(ctl.upS, CAPE.up).addScaledVector(_f, -CAPE.back).toArray(cape.at); cape.at[1] += E.rideY;
      cape.power = CAPE.power * (0.32 + 1.3 * glow) * (1 - Math.min(1, lightK * 1.4)); cape.far = cape.power > 0.001 ? CAPE.range + 8 : 0;
    } else { glow = 0; clock = BEAT.every - 1.2; cape.power = 0; cape.far = 0; }
    if (glow > 0 || was > 0) traveler.moonlight(glow, beyond);
    // arriving, by whatever way
    if (here && !wasHere) arrive = true;
    wasHere = here;
    if (!here) arrive = false;
    else if (arrive && E.ready && !E.seq && E.mode === 'walk') { arrive = false; arrived(); }
  }
  function arrived() {
    if (E.basement.lit) return;
    var S = UI && UI.sound, words = 'It’s dark down here, and something is calling.';
    if (!S || S.on || asked) { E.note(words); return; }
    asked = true;
    var open = UI.confirm && UI.confirm({
      title: 'It’s dark down here', text: 'Something is calling from the dark, and it’s easier to find with sound on. Without sound, watch your cape: it glows brighter as you get closer.',
      ok: 'Turn sound on', cancel: 'Continue without sound',
      onAnswer: function (yes) { if (yes) S.set(true); E.canvas.focus({ preventScroll: true }); }
    });
    if (!open) E.note(words);
  }

  function state() {
    return { open: isOpen(), lit: E.basement.lit, here: under(), k: +k.toFixed(3), circle: E.moonCircle ? +E.moonCircle.root.position.y.toFixed(3) : null, glow: +glow.toFixed(3), light: +lightK.toFixed(3), lighting: lighting, lever: deep && deep.lever.slice(), cape: cape && { at: cape.at.slice(), power: +cape.power.toFixed(3) }, beat: last, near: deep ? +near().toFixed(3) : 0 };
  }
});
