/* Hall of Illusions — engine part "exhibits": rings, the prompt and viewing an exhibit (See it,
   Reveal it, Explain it). Owns mode ("walk", or "view" while an exhibit is open), open (the open
   exhibit, one of shows), its view, transitions (seq: runSeq(), fades(), once()), the fade, the
   fox's fade during a full-size view, and bubbleOpen. For an exhibit that shows something from beginning to end: holdBar() (the
   bar's buttons off) and cut() (a change in the dark, for reduced motion). The camera going round by itself: startTour() (ctx.tour, EXHIBIT views way), stepTour(), endTour(); Skip: setSkip(). Entering (enterExhibit(): a pedestal's lean
   and its own space, buildSpace(); a full-size exhibit's glide), views (openView(), stepView(),
   viewPose(): orbit, split, glides, the camera hook; setCam(): a view's far lens, deep), leaving (leaveExhibit()), the view bar (fillViewBar();
   its rows: layoutBar(); its icons and shared buttons: controls.js) and the placard (term help), what E does now and its prompt (findTarget(), setPrompt(), act(): an exhibit's ring, a
   shard, the moon circle, the day and night dial's ring, a lever, a skip, the fox), the hint under the
   stage (setHint()), the rings (buildRings(); toHerRing(): an exhibit can have several, EXHIBIT rings; showRings(): a ring can be there only some of the time, EXHIBIT on), the reduced-motion skips through passages
   (buildSkips(), skipThrough(), showSkips(): a skip can be there only some of the time, ROOM skips on),
   levers (addLever(), ctx.lever: a thing E pulls where it stands, with no ring and no view) and a move
   of the building's that the player waits through (hold(), ctx.hold), and a built exhibit's record (showFor()).
   Also seen and visited. An exhibit with a card of its own has its controls, its button and its words from engine/card.js.
   RING (in a ring: distance) and TIME (the jump in, fades, glides).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Term help on a placard: term-help.js mounted with a stand-in question and a label on each term
   (without one its "(…)" text is "[object Object]"), then .th-title renamed and .th-where removed;
   recheck if term-help.js changes. The lean into a pedestal passes through the Traveler's hood,
   so during a transition the character hides within 1.4 m of the camera.
   Where to change what: what E does and in what order, findTarget() and setPrompt(); transition
   timings, TIME; the hint, setHint() (an exhibit's own line is its hint, as plain text); what a
   pedestal's space gets, buildSpace() with SPACE CONTEXT in registry.js's header (change both). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('exhibits', function (E, M) {
  'use strict';
  var $ = E.$, CAM = E.CAM, D2R = E.D2R, DEV = E.DEV, FOX = E.FOX, Q = E.Q,
    SCENERY_SEED = E.SCENERY_SEED, THREE = E.THREE, UI = E.UI, V3 = E.V3, cam = E.cam,
    camera = E.camera, canvas = E.canvas, closeBubble = E.closeBubble, ctl = E.ctl,
    floorDisc = E.floorDisc, followTarget = E.followTarget, fox = E.fox, frameAxes = E.frameAxes,
    keys = E.keys, kit = E.kit, openBubble = E.openBubble, pal = E.pal, placeAt = E.placeAt,
    qualityOf = E.qualityOf, reducedMotion = E.reducedMotion, scene = E.scene, upAt = E.upAt;
  var _fwd = new V3(), _right = new V3(), _t = new V3();   // scratch
  E.act = act; E.addLever = addLever; E.buildRings = buildRings; E.buildSkips = buildSkips; E.callHook = callHook; E.hold = hold; E.showRings = showRings; E.showSkips = showSkips;
  E.curView = curView; E.ease = ease; E.enterExhibit = enterExhibit; E.explainLabel = explainLabel;
  E.fades = fades; E.findTarget = findTarget; E.flat = flat; E.hooksOf = hooksOf;
  E.leaveExhibit = leaveExhibit; E.holdBar = holdBar; E.cut = cut; E.once = once; E.openPlacard = openPlacard; E.openView = openView;
  E.runSeq = runSeq; E.setHint = setHint; E.setPrompt = setPrompt; E.showFor = showFor;
  E.openFrom = openFrom; E.stepSeq = stepSeq; E.stepView = stepView; E.viewOf = viewOf; E.walking = walking;

  var RING = { r: 0.75, dy: 1.2 };   // in a ring: within r of its centre on the floor (and dy of its height)
  var LEVER = { r: 1.1 };            // at a lever: within r of its foot on the floor (and dy of its height), unless it gives its own
  var TIME = { lean: 0.65, fadeOut: 0.3, fadeIn: 0.35, glide: 0.9, view: 0.8, cut: 0.2 };   // seconds: the jump in, fades, glides

  /* ---------- Exhibits: rings, the prompt, and viewing one (See it, Reveal it, Explain it) ----------
     mode is "walk", or "view" while an exhibit is open. A transition (seq) runs the jump into a
     pedestal (lean toward the model and fade, then its own space fades in), the glide to a
     full-size exhibit's eye point, leaving, and warping; while one runs nothing else acts. */
  var shows = [];            // built exhibits: { def, kind, ring (V3), facing, nook, lean (pose), hooks, space }
  E.mode = 'walk';
  E.open = null;           // the open exhibit (one of shows)
  var viewI = 0;             // its current view (an index into def.views)
  E.viewing = false;       // its views drive the camera (false while gliding in or out)
  E.inside = false;        // drawing a pedestal's own space instead of the museum
  E.seq = null;            // { list: [{ dur, tick(k) }], i, t }
  E.fadeA = 0, E.fadeShown = -1;
  E.foxVis = 1;            // the fox fades out while a full-size exhibit is viewed
  E.glide = null;          // { from (pose), t, dur }: gliding between views
  var orbit = { yaw: 0, pitch: 0, dist: 5, d0: 5, min: 0, max: 0 };
  var PLANES = [camera.near, camera.far];   // the cameras' near and far planes, but in a view with deep (setCam())
  var camera2 = new THREE.PerspectiveCamera(50, 1, PLANES[0], PLANES[1]);   // a split view's second camera
  var seen = new Set(), visited = new Set();
  var target = null;   // what E does now: { kind: "shard" | "moon" | "exhibit" | "dial" | "lever" | "skip" | "fox", … }
  E.promptKey = '';   // the prompt's text
  E.bubbleOpen = false;

  function walking() { return E.mode === 'walk' && !E.seq && !E.bubbleOpen; }
  function newPose() { return { eye: new V3(), look: new V3(), fov: CAM.fov, up: new V3(0, 1, 0), deep: 0 }; }
  var pose = newPose(), _pose = newPose(), _pose2 = newPose();
  function copyPose(a, b) { a.eye.copy(b.eye); a.look.copy(b.look); a.fov = b.fov; a.up.copy(b.up); a.deep = b.deep; return a; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function mixPose(out, a, b, k) {
    out.eye.lerpVectors(a.eye, b.eye, k); out.look.lerpVectors(a.look, b.look, k);
    out.fov = a.fov + (b.fov - a.fov) * k;
    out.up.lerpVectors(a.up, b.up, k);
    if (out.up.lengthSq() < 0.25) out.up.copy(b.up); else out.up.normalize();
    out.deep = Math.max(a.deep || 0, b.deep || 0);
    return out;
  }
  /* A view's deep (registry.js, EXHIBIT views): a lens so far off and so narrow that it has no perspective to
     speak of (the impossible track's, from 3 km). The camera's near and far planes then close in to within deep of
     the point it looks at, whatever its distance (an orbit view's zoom, a glide between two such views), or depth
     would be too coarse to sort the faces; every other pose keeps the planes the cameras were made with. */
  function setCam(c, p) {
    c.position.copy(p.eye); c.up.copy(p.up); c.lookAt(p.look);
    var d = p.deep ? p.eye.distanceTo(p.look) : 0;
    var near = p.deep ? Math.max(PLANES[0], d - p.deep) : PLANES[0], far = p.deep ? Math.max(PLANES[1], d + p.deep) : PLANES[1];
    if (Math.abs(c.fov - p.fov) > 1e-4 || c.near !== near || c.far !== far) { c.fov = p.fov; c.near = near; c.far = far; c.updateProjectionMatrix(); }
  }
  function camPose(out) {
    out.eye.copy(camera.position); out.look.copy(camera.position).add(camera.getWorldDirection(_t).multiplyScalar(5));
    out.fov = camera.fov; out.up.copy(camera.up); out.deep = 0;
    return out;
  }
  function hooksOf(s) { return (s.kind === 'pedestal' ? s.space && s.space.hooks : s.hooks) || {}; }
  function callHook(s, name) {
    var h = hooksOf(s), args = Array.prototype.slice.call(arguments, 2);
    if (typeof h[name] !== 'function') return undefined;
    try { return h[name].apply(h, args); }
    catch (err) { console.error('[museum] exhibit ' + s.def.id + ': ' + name + '() failed', err); return undefined; }
  }
  function viewOf(id) { return E.open ? E.open.def.views.filter(function (v) { return v.id === id; })[0] : null; }
  function curView() { return E.open ? E.open.def.views[viewI] : null; }

  // a view's camera: its eye and look, or (an orbit view now open) round look at the player's angle
  function viewPose(v, out) {
    out.look.fromArray(v.look);
    if (v.orbit && v === curView()) {
      var cp = Math.cos(orbit.pitch);
      out.eye.set(Math.sin(orbit.yaw) * cp, Math.sin(orbit.pitch), Math.cos(orbit.yaw) * cp).multiplyScalar(orbit.dist);
      if (E.open.roll) out.eye.applyQuaternion(E.open.roll);   // an inverted room's orbit turns in the room's terms
      out.eye.add(out.look);
    } else out.eye.fromArray(v.eye);
    out.fov = v.fov || 50;
    out.deep = v.deep || 0; out.aspect = camera.aspect; out.share = $('viewBar').hidden ? 1 : 1 - E.card.barNow() / Math.max(1, E.canvas.clientHeight);
    if (!v.orbit) callHook(E.open, 'camera', v.id, out);   // an exhibit that moves its own view's camera
    // a view's own "up" (a room whose walls are floors), then an inverted room's, then the place's
    if (E.open && E.open.kind === 'full') { if (v.up) out.up.fromArray(v.up).normalize(); else if (E.open.roomUp) out.up.copy(E.open.roomUp); else upAt(out.eye, out.up); }
    else out.up.set(0, 1, 0);
    return out;
  }

  /* transitions: each step runs for dur seconds with k from 0 to 1 (dur 0: once) */
  function runSeq(list) { E.seq = { list: list, i: 0, t: 0 }; }
  function stepSeq(dt) {
    while (E.seq) {
      var s = E.seq.list[E.seq.i];
      E.seq.t += dt; dt = 0;
      var k = s.dur > 0 ? Math.min(1, E.seq.t / s.dur) : 1;
      s.tick(k);
      if (k < 1) return;
      E.seq.t = 0; E.seq.i++;
      if (E.seq.i >= E.seq.list.length) E.seq = null;
    }
  }
  function fades(dur, from, to) { return { dur: dur, tick: function (k) { E.fadeA = from + (to - from) * k; } }; }
  function once(fn) { return { dur: 0, tick: fn }; }

  function away(s) { return s.kind === 'full' && !!s.def.away; }   // See it is from somewhere else than the ring (registry.js, EXHIBIT away)

  /* Entering: a pedestal leans toward its model and fades into its own space; a full-size
     exhibit glides to its eye point (both a short fade under reduced motion) */
  function enterExhibit(s) {
    if (!walking() || !s) return false;
    closeBubble(false);
    setPrompt(null);
    var stays = !!s.def.company;   // the fox is in the picture (registry.js, EXHIBIT company)
    E.mode = 'view'; E.open = s; viewI = 0; E.viewing = false; E.inside = false; E.glide = null;
    seen.add(s.def.id);
    E.link(s.def.id);
    var red = reducedMotion() || away(s), from = camPose(newPose()), list = [];
    // face the exhibit (its compass facing, in the character's own frame: E.headingFor, as an upside-down room needs)
    function turn() { ctl.heading = cam.yaw = E.headingFor(s.facing); cam.lastManual = E.clock; }
    if (s.kind === 'pedestal') {
      if (red) list.push(fades(TIME.cut, 0, 1));
      else list.push({ dur: TIME.lean, tick: function (k) { setCam(camera, mixPose(pose, from, s.lean, ease(k))); E.fadeA = Math.max(0, (k - 0.45) / 0.55); } });
      list.push(once(function () {
        turn();
        if (!buildSpace(s)) { endView(); return; }   // its space failed to build: back to the hall
        E.inside = true;
        beginView();
      }));
      list.push(fades(TIME.fadeIn, 1, 0));
    } else {
      if (red) list.push(fades(TIME.cut, 0, 1));
      else list.push({ dur: s.def.glide || TIME.glide, tick: function (k) {
        viewPose(s.def.views[0], _pose);
        setCam(camera, mixPose(pose, from, _pose, ease(k)));
        if (!stays) E.foxVis = 1 - k;
      } });
      list.push(once(function () { E.foxVis = stays ? 1 : 0; if (stays && red) { fox.pos.fromArray(s.def.company); fox.vel.set(0, 0, 0); } turn(); beginView(); }));
      if (red) list.push(fades(TIME.cut, 1, 0));
    }
    runSeq(list);
    return true;
  }
  /* Opening a pedestal from somewhere else than its ring (the listening stand: engine/listen.js), and the next one from
     there: a short fade straight into its own space. She stays where she stands, so Back brings her there again */
  function openFrom(s) {
    if (!s || s.kind !== 'pedestal' || E.seq || (E.open ? !E.viewing : !walking())) return false;
    closeBubble(false);
    setPrompt(null);
    if (E.open) { callHook(E.open, 'leave'); hideViewBar(); }
    E.mode = 'view'; E.viewing = false;
    runSeq([fades(TIME.cut, 0, 1), once(function () {
      if (E.open) endView();
      E.mode = 'view'; E.open = s; viewI = 0; E.glide = null;
      seen.add(s.def.id);
      E.link(s.def.id);
      if (!buildSpace(s)) { endView(); return; }
      E.inside = true;
      beginView();
    }), fades(TIME.cut, 1, 0)]);
    return true;
  }
  /* The open exhibit as it was before its first visit, in the dark (its card: engine/card.js). A puzzle stays solved for everything else;
     here it can be solved again until it's left (E.fresh; solvedHere()); one solved on foot (a spot, a reach), after it's left (E.afresh) */
  E.fresh = null; E.afresh = null;
  function solvedHere(s) { return E.solved.has(s.def.id) && E.fresh !== s.def.id && E.afresh !== s.def.id; }
  function restart() {
    var s = E.open;
    if (!s || !E.viewing || E.seq) return false;
    runSeq([fades(TIME.cut, 0, 1), once(function () {
      callHook(s, 'leave'); hideViewBar(); E.sampler.show(false);
      E.told.delete(s.def.id); E.told.delete(s.def.id + ':guide'); E.told.delete(s.def.id + ':why');
      E.fresh = s.def.id; viewI = 0; E.glide = null;
      if (s.def.puzzle && (s.spot || s.reach) && E.solved.has(s.def.id)) { E.afresh = s.def.id; if (s.reach) s.reach.got.length = 0; if (s.spot) s.spot.still = true; }   // (still: she's on the spot, and has to leave it first)
      callHook(s, 'again');
      beginView();
    }), fades(TIME.cut, 1, 0)]);
    return true;
  }
  E.solvedHere = solvedHere; E.restart = restart;
  // the views take over: See it, the view bar, the exhibit's own controls
  function beginView() {
    E.viewing = true;
    E.pieceI = -1; E.pieceDrag = null;
    fillViewBar(E.open);
    openView(0, true);
    // a puzzle with pieces starts on the 3D view (Tab steps through the pieces), as does an exhibit with one view (no view buttons); others on See it
    var first = $('viewBtns').querySelector('button');
    if (E.piecesOf(E.open).length || $('viewBtns').hidden) canvas.focus({ preventScroll: true });
    else if (first) first.focus({ preventScroll: true });
    E.standFocus();
    E.card.begin(E.open);
  }
  function openView(i, instant) {
    var vs = E.open.def.views;
    if (i < 0 || i >= vs.length) return;
    var v = vs[i];
    var way = !instant && !reducedMotion() && v.way && E.viewing ? v.way(vs[viewI].id) : null;   // (registry.js, EXHIBIT views way)
    if (!way && !instant && !reducedMotion() && !v.split && !vs[viewI].split) E.glide = { from: copyPose(newPose(), pose), t: 0, dur: TIME.view };
    else E.glide = null;
    viewI = i;
    if (v.orbit) {
      var d = new V3().fromArray(v.eye).sub(new V3().fromArray(v.look)), pr = (v.orbit.pitch || [5, 80]);
      if (E.open.rollInv) d.applyQuaternion(E.open.rollInv);
      orbit.dist = orbit.d0 = d.length() || 1;
      orbit.yaw = Math.atan2(d.x, d.z); orbit.pitch = Math.asin(Math.max(-1, Math.min(1, d.y / orbit.dist)));
      orbit.min = pr[0] * D2R; orbit.max = pr[1] * D2R;
    }
    M.controls.close(false);
    Array.prototype.forEach.call($('viewBtns').children, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    $('viewNow').textContent = vs.length > 1 && M.controls.iconFor(v.label) ? v.label : '';
    setHint();
    callHook(E.open, 'view', v.id);
    resetBar();
    if (!E.viewing) return;
    if (way) startTour((way.stops || []).concat([{ view: v, secs: way.secs }]));
    stepView(0);
  }

  // one of the open exhibit's views, by its id, as its button opens it (one with no button too); false if it's open already or something else is going on
  E.showView = function (id) {
    var i = E.open && E.viewing && !E.seq ? E.open.def.views.findIndex(function (v) { return v.id === id; }) : -1;
    if (i < 0 || i === viewI) return false;
    openView(i); return true;
  };

  /* A tour: the camera goes by itself, slowly, past a few places (ctx.tour; a view's way). Between two it follows one smooth
     curve, its eye and its direction both, easing to a stand only where it's to stay (hold) and at the end. Skip, in place of the
     controls, ends it. Under reduced motion it's a short fade to each place it stays at, and no more */
  var skip = $('skipBtn'), skipTo = null;
  // Skip in place of the controls, for whatever an exhibit shows by itself: fn is what it does (null: take it away)
  function setSkip(fn) {
    var was = skipTo, a = document.activeElement;
    skipTo = fn || null; if (!!was === !!fn) return;
    E.card.skip(!!fn); skip.hidden = !fn;
    if (fn && (!a || a === document.body || $('viewBar').contains(a))) skip.focus({ preventScroll: true });
    else if (!fn && a === skip) E.canvas.focus({ preventScroll: true });
  }
  skip.addEventListener('click', function () { if (skipTo && !E.seq) skipTo(); });
  E.setSkip = setSkip;
  var tour = null;   // { stops: [{ eye, dir, far, up, fov, secs, hold, on }], i (the one it's going to), t, done, cut }
  function tourStop(o) {
    var p = newPose();
    if (o.view) viewPose(o.view, p);
    else {
      p.eye.fromArray(o.eye); p.look.fromArray(o.look); p.fov = o.fov || pose.fov;
      if (E.open.kind !== 'full') p.up.set(0, 1, 0); else if (o.up) p.up.fromArray(o.up).normalize(); else if (E.open.roomUp) p.up.copy(E.open.roomUp); else upAt(p.eye, p.up);
    }
    return asStop(p, o);
  }
  function asStop(p, o) { var d = new V3().subVectors(p.look, p.eye), far = d.length() || 1; return { eye: p.eye, dir: d.divideScalar(far), far: far, up: p.up, fov: p.fov, secs: Math.max(0.01, o.secs || 1), hold: o.hold || 0, on: o.on || null }; }
  function startTour(stops, done) {
    if (!E.viewing || !E.open || !stops.length) return false;
    E.glide = null;
    var list = [asStop(copyPose(newPose(), pose), {})].concat(stops.map(tourStop));
    if (reducedMotion()) list = list.filter(function (s, i) { return i === 0 || s.hold || i === list.length - 1; });
    tour = { stops: list, i: 1, t: 0, done: done || null, cut: false };
    setSkip(function () { endTour(); if (E.viewing && !E.seq) stepView(0); });
    return true;
  }
  // (quiet: the exhibit is closing: nothing comes after it)
  function endTour(quiet) {
    if (!tour) return;
    var done = tour.done;
    tour = null; setSkip(null);
    if (done && !quiet) done();
  }
  function mixStops(a, b, c, d, h, k) {   // from b to c in h seconds, a and d the ones before and after (none: it stands at that end)
    var k2 = k * k, k3 = k2 * k, h00 = 2 * k3 - 3 * k2 + 1, h10 = k3 - 2 * k2 + k, h01 = 3 * k2 - 2 * k3, h11 = k3 - k2;
    function at(x0, x1, v0, v1) { return h00 * x0 + h10 * h * v0 + h01 * x1 + h11 * h * v1; }
    function vec(out, n) { ['x', 'y', 'z'].forEach(function (q) { out[q] = at(b[n][q], c[n][q], a ? (c[n][q] - a[n][q]) / (b.secs + h) : 0, d ? (d[n][q] - b[n][q]) / (h + d.secs) : 0); }); return out; }
    vec(pose.eye, 'eye'); vec(_t, 'dir'); if (_t.lengthSq() < 1e-6) _t.copy(c.dir);
    pose.look.copy(pose.eye).addScaledVector(_t.normalize(), b.far + (c.far - b.far) * k);
    vec(pose.up, 'up'); if (pose.up.lengthSq() < 0.05) pose.up.copy(c.up); pose.up.normalize();
    pose.fov = b.fov + (c.fov - b.fov) * h01; pose.deep = 0;
  }
  function stepTour(dt) {
    var L = tour.stops, c = L[tour.i], arrived = false;
    tour.t += dt;
    if (reducedMotion() || tour.cut) {
      if (!tour.cut) { if (E.cut(function () { if (tour) { mixStops(null, c, c, null, 1, 1); setCam(camera, pose); if (c.on) c.on(); } })) { tour.cut = true; tour.t = 0; } return; }
      if (E.seq || tour.t < c.hold) { setCam(camera, pose); return; }
      tour.cut = false; arrived = true;
    } else {
      var b = L[tour.i - 1], k = Math.min(1, tour.t / c.secs);
      mixStops(tour.i > 1 && !b.hold ? L[tour.i - 2] : null, b, c, !c.hold && tour.i < L.length - 1 ? L[tour.i + 1] : null, c.secs, k);
      setCam(camera, pose);
      if (k >= 1 && !c.told) { c.told = true; if (c.on) c.on(); }
      arrived = tour && tour.t >= c.secs + c.hold;
    }
    if (!arrived || !tour) return;
    tour.t = 0; tour.i++;
    if (tour.i >= L.length) endTour();
  }
  E.tour = startTour; E.touring = function () { return !!tour; };
  function stepView(dt) {
    if (tour) { stepTour(dt); return; }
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
    if (E.glide) {
      E.glide.t += dt;
      var k = Math.min(1, E.glide.t / E.glide.dur);
      mixPose(pose, E.glide.from, _pose, ease(k));
      if (k >= 1) E.glide = null;
    } else copyPose(pose, _pose);
    setCam(camera, pose);
  }

  function leaveExhibit() {
    if (E.mode !== 'view' || E.seq || !E.open) return false;
    var s = E.open, red = reducedMotion() || away(s), list = [];
    closeBubble(false);
    callHook(s, 'leave');
    hideViewBar();
    E.standLeft();
    if (s.kind === 'pedestal' || red) {
      list.push(fades(red ? TIME.cut : TIME.fadeOut, 0, 1));
      list.push(once(function () { E.viewing = false; E.inside = false; endView(); }));
      list.push(fades(red ? TIME.cut : TIME.fadeIn, 1, 0));
    } else {
      E.viewing = false;
      var from = copyPose(newPose(), pose), to = newPose();
      list.push({ dur: s.def.glide || TIME.glide, tick: function (k) { followTarget(to); setCam(camera, mixPose(pose, from, to, ease(k))); if (!s.def.company) E.foxVis = k; } });
      list.push(once(endView));
    }
    runSeq(list);
    canvas.focus({ preventScroll: true });
    return true;
  }
  function endView() {
    if (E.pieceI >= 0) E.setPieceFocus(-1);
    E.pieceDrag = null;
    E.link(null); E.explained = null; E.fresh = null;
    E.earsOff();
    E.mode = 'walk'; E.open = null; E.viewing = false; E.inside = false; E.glide = null; E.foxVis = 1;
    camera.clearViewOffset();
    if (camera.near !== PLANES[0] || camera.far !== PLANES[1]) { camera.near = PLANES[0]; camera.far = PLANES[1]; camera.updateProjectionMatrix(); }   // a view's deep (setCam())
    hideViewBar();
    setHint();
    E.sampler.show(false);
  }

  // a pedestal's own space, built the first time the player jumps in
  function buildSpace(s) {
    if (s.space) return !s.space.failed;
    var sc = new THREE.Scene();
    sc.background = pal.gallery.clone();
    var sctx = {
      THREE: THREE, pal: pal, scene: sc, group: sc, dev: DEV, quality: E.quality, reduced: reducedMotion,
      rng: M.rng(SCENERY_SEED + 1000 + M.seedFor(s.def.id)), frame: M.frame(0), collide: function () {},
      solve: function (goal) { E.solvePuzzle(s, goal); }, isSolved: function (goal) { return goal ? E.solved.has(goal) : solvedHere(s); },
      kept: function () { return E.kept[s.def.id] || null; }, keep: function (v) { E.kept[s.def.id] = v; },
      sampler: E.sampler, sound: E.ear, tour: function (stops, done) { return E.open === s && E.tour(stops, done); }, skip: function (fn) { if (E.open === s) setSkip(fn); }, leave: function () { return E.open === s && leaveExhibit(); }, line: function (text, quiet) { E.card.line(text, quiet); }, rest: function (on) { E.card.rest(s, on); },
      announce: function (text) { if (UI && UI.announce) UI.announce(text); },
      guided: function () { return E.told.has(s.def.id + ':guide'); }, guide: function (on, again) { E.card.guide(s.def.id, on, again); }, finish: function () { if (E.open === s) E.card.open('end'); }, show: function (id) { return E.open === s && E.showView(id); }
    };
    sctx.kit = kit.builder(sctx);
    try {
      var hooks = s.def.space(sctx) || {};
      sctx.kit.flush();
      s.space = { scene: sc, hooks: hooks };
      qualityOf(sc);
      // its shaders and textures are made ready now, while the screen is dark, and the long frame doesn't count
      // toward the fade that follows
      E.renderer.compile(sc, E.camera);
      sc.traverse(function (o) {
        [].concat(o.material || []).forEach(function (m) { ['map', 'emissiveMap', 'alphaMap'].forEach(function (k) { if (m[k] && m[k].isTexture) E.renderer.initTexture(m[k]); }); });
      });
      E.longFrame = true;
    } catch (err) {
      s.space = { failed: true, scene: sc, hooks: {} };
      E.problems.push({ level: 'error', where: 'exhibit ' + s.def.id, text: 'space() failed: ' + err.message });
      console.error('[museum] exhibit ' + s.def.id + ': space() failed', err);
      return false;
    }
    return true;
  }

  /* The view bar: title, view buttons, the exhibit's own controls, the placard, Back. A view has an icon if its label
     does (controls.js), with its word beside it while it's open (style.css); any other shows its words. */
  function fillViewBar(s) {
    E.card.float(E.card.has(s));
    $('viewTitle').textContent = s.def.title;
    var btns = $('viewBtns');
    btns.textContent = '';
    s.def.views.forEach(function (v, i) {
      var b = document.createElement('button');
      var word = document.createElement('span'), ic = M.controls.iconFor(v.label);
      b.type = 'button'; word.className = 'word'; word.textContent = v.label || v.id;
      if (ic) { b.innerHTML = M.controls.icon(ic); b.className = 'has-icon'; b.title = v.label; b.setAttribute('aria-label', v.label); }
      b.appendChild(word);
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () { if (E.viewing && !E.seq && i !== viewI) openView(i); });
      btns.appendChild(b);
    });
    laterViews(s);
    $('viewNote').hidden = true;
    explainLabel();
    var ctrl = $('viewControls');
    ctrl.textContent = '';
    callHook(s, 'controls', ctrl);
    ctrl.hidden = !ctrl.children.length;
    E.standBar(s);
    $('viewBar').hidden = false;
    resetBar();
  }
  // a puzzle's views marked later have no button until it's solved, nor another exhibit's while it asks its questions, and a view that's only half of a split never has one
  function laterViews(s) {
    var btns = $('viewBtns'), wait = s.def.puzzle ? !solvedHere(s) : E.guiding, n = 0;
    s.def.views.forEach(function (v, i) { var b = btns.children[i]; b.hidden = !!v.half || (wait && !!v.later); if (!b.hidden) n++; });
    btns.hidden = n < 2;
  }
  E.laterViews = laterViews;
  function hideViewBar() { endTour(true); setSkip(null); M.controls.close(false); holdBar(false); E.card.gone(); $('viewBar').hidden = true; }
  // the views' buttons and the placard's, off while an exhibit shows something from beginning to end (ctx.holdBar)
  function holdBar(on) { [].concat(Array.prototype.slice.call($('viewBtns').children), $('explainBtn')).forEach(function (b) { b.disabled = !!on; }); }
  // a change of an open exhibit's picture in the dark, for reduced motion (ctx.cut); false if something else is going on
  function cut(fn) { if (E.seq || !E.viewing) return false; runSeq([fades(TIME.cut, 0, 1), once(fn), fades(TIME.cut, 1, 0)]); return true; }

  /* The bar's rows. One, if the exhibit's own controls fit between the views and the placard's button: centred there when
     a view opens, and from then on their first button stays where it is, so nothing moves when another appears after it or
     the words before it change. Otherwise two (class two): they start under the first view button. If even the title, the
     views and the last two buttons don't fit side by side, or on a phone, the bar is stacked (class stack). A line of words
     among the controls may take two lines, which are as high as a button. Two rows stay two until another view opens or
     the width changes. */
  var GAP = 16, SPACE = 8, phone = window.matchMedia('(max-width: 759px)');
  var rows = { two: false, first: null };   // first: where the first button is, from the left of the room there is
  function resetBar() { rows.two = false; rows.first = null; layoutBar(); }
  function layoutBar() {
    var main = $('viewMain'), btns = $('viewBtns'), ctrl = $('viewControls'), acts = $('viewActs');
    if ($('viewBar').hidden || !main.clientWidth) return;
    if (E.card.has(E.open)) { main.className = 'view-main'; ctrl.style.paddingLeft = ''; return; }   // (floating: style.css lays it out)
    main.className = 'view-main measure'; ctrl.style.paddingLeft = '';
    var free = main.clientWidth - $('viewHead').offsetWidth - acts.offsetWidth - GAP - (btns.hidden ? 0 : btns.offsetWidth + GAP);
    // the widths of the words before the first button and of everything from it on: as they are, and with every line of words on two lines
    var lead = 0, leadMin = 0, rest = 0, restMin = 0, words = null;
    if (!ctrl.hidden) Array.prototype.forEach.call(ctrl.children, function (c) {
      c.style.maxWidth = '';
      var w = c.offsetWidth, text = c.classList.contains('view-read') || c.classList.contains('view-key');
      if (!w) return;
      var least = text ? Math.min(w, Math.max(180, w * 0.55)) : w;
      if (text && !rest) { lead += w + SPACE; leadMin += least + SPACE; words = c; }
      else { rest += (rest ? SPACE : 0) + w; restMin += (restMin ? SPACE : 0) + least; }
    });
    var any = lead + rest > 0, stack = phone.matches || free < 0;
    if (any) free -= GAP;
    if (leadMin + restMin > free) rows.two = true;
    main.className = 'view-main' + (stack ? ' stack' : any && rows.two ? ' two' : '');
    if (stack || !any || rows.two) return;
    var first = rows.first == null ? Math.max(0, (free - lead - rest) / 2) + Math.min(lead, free - rest) : rows.first;
    rows.first = first = Math.max(leadMin, Math.min(first, free - restMin));
    if (words) words.style.maxWidth = (first - SPACE) + 'px';
    ctrl.style.paddingLeft = Math.max(0, first - lead) + 'px';
  }
  new MutationObserver(layoutBar).observe($('viewControls'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  var barWidth = 0;
  new ResizeObserver(function () { var w = $('viewMain').clientWidth; if (w && w !== barWidth) { barWidth = w; resetBar(); } }).observe($('viewBar'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resetBar);
  $('backBtn').innerHTML = M.controls.icon('back') + '<span class="word">Back</span>';
  $('backBtn').addEventListener('click', function () { leaveExhibit(); });
  $('explainBtn').addEventListener('click', function () { if (E.card.has(E.open)) E.card.press(); else openPlacard(); });

  /* The placard: what you saw, why, try this, and the terms with their definitions (term help) */
  function paras(el, text, marked) {   // marked: with the icons of the buttons it names
    el.textContent = '';
    String(text || '').split(/\n\s*\n/).forEach(function (t) {
      if (!t.trim()) return;
      var p = document.createElement('p'); p.appendChild(marked ? M.controls.mark(t.trim()) : document.createTextNode(t.trim())); el.appendChild(p);
    });
  }
  // an exhibit's words for the placard: with a card, the card's own
  function words(d) { var c = d.card; return !c ? d.placard || {} : { goal: d.puzzle ? c.start.text : '', goalOnly: !!d.puzzle, saw: c.why, why: c.more, brief: true }; }
  // a puzzle whose explanation waits until it's solved (placard.goalOnly) shows only its goal
  // (unless a link has opened its explanation: engine/save.js)
  function locked(s) { return !!(s && s.def.puzzle && words(s.def).goalOnly && !solvedHere(s) && E.explained !== s.def.id); }
  function explainLabel() {
    var lock = !!E.open && locked(E.open), word = document.createElement('span');
    word.textContent = lock ? 'What’s the goal?' : 'What’s going on?';
    if (E.card.has(E.open) && E.guiding) word.textContent = 'What do I do?';
    $('explainBtn').innerHTML = M.controls.icon(lock ? 'goal' : 'why'); $('explainBtn').appendChild(word);
    if (E.card.has(E.open)) { $('explainBtn').setAttribute('aria-label', word.textContent); $('explainBtn').title = word.textContent; }   // (only its icon shows)
    else { $('explainBtn').removeAttribute('aria-label'); $('explainBtn').removeAttribute('title'); }
  }
  // the open exhibit's, or s's, read from the hall
  function openPlacard(s) {
    s = E.open || s;
    if (!s || !UI || !UI.openModal) return;
    closeBubble(false);
    var d = s.def, pl = words(d), lock = locked(s);
    $('placardBack').textContent = E.open ? 'Back to the exhibit' : 'Keep playing';
    $('placardTitle').textContent = d.title;
    var goal = !!(d.puzzle && pl.goal && !solvedHere(s));
    $('placardGoalWrap').hidden = !goal;
    $('placardLocked').hidden = !lock;
    paras($('placardGoal'), goal ? pl.goal : '');
    var art = $('placardGoalArt'), ga = goal && pl.goalArt;   // a picture of the goal, drawn by the exhibit (registry.js, EXHIBIT placard)
    art.hidden = !ga; art.innerHTML = ga ? ga.svg : '';
    if (ga) art.setAttribute('aria-label', ga.alt); else art.removeAttribute('aria-label');
    $('placardMain').hidden = lock;
    $('placardSawHead').textContent = pl.brief ? 'What’s going on' : 'What you saw'; $('placardWhyHead').hidden = !!pl.brief;
    paras($('placardSaw'), pl.saw, pl.brief); paras($('placardWhy'), typeof pl.why === 'function' ? pl.why() : pl.why, pl.brief);
    $('placardTryWrap').hidden = !pl.tryThis;
    paras($('placardTry'), pl.tryThis, true);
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
    UI.openModal('placard', { onClose: function () { if (!E.open) { E.explained = null; E.link(null); canvas.focus({ preventScroll: true }); } } });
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
    if (!walking() || E.free || !E.ready || E.place.here != null) return null;   // (nothing of the museum's is in reach from the second place)
    // a moon shard you can reach, then the moon circle (with shards to place), then a ring (an exhibit's, the dial's), then the fox
    for (var j = 0; j < E.shardList.length; j++) {
      var sh = E.shardList[j];
      if (sh.state !== 'hover' && sh.state !== 'rise') continue;
      var hy = flat(sh.pos, _rd);
      if (_rd.lengthSq() < E.SHARD.prompt * E.SHARD.prompt && hy > -0.5 && hy < 2.6) return { kind: 'shard', shard: sh };
    }
    if (E.moonCircle && E.shardsCarried > 0 && E.shardsPlaced < E.SHARDS_NEEDED && !E.filling) {
      var my = flat(E.moonCircle.at, _rd);
      if (_rd.lengthSq() < M.moon.MOON.R * M.moon.MOON.R && Math.abs(my) < RING.dy) return { kind: 'moon' };
    }
    for (var i = 0; i < shows.length; i++) {
      var s = shows[i];
      if (s.mid) toHerSide(s);
      if (s.rings) toHerRing(s);
      if (s.ringHidden && !E.solved.has(s.def.id)) continue;   // a find-the-spot puzzle's ring: only once found
      if (s.on && !ringOn(s)) continue;                        // a ring that is there only some of the time (EXHIBIT on)
      _rd.subVectors(ctl.pos, s.ring);
      var dy = _rd.dot(ctl.up);
      _rd.addScaledVector(ctl.up, -dy);
      if (_rd.lengthSq() < RING.r * RING.r && Math.abs(dy) < RING.dy) return { kind: 'exhibit', show: s };
    }
    if (E.dial && E.dial.ready) {   // the day and night dial's ring (engine/time.js)
      var ty = flat(E.dial.ring, _rd);
      if (_rd.lengthSq() < RING.r * RING.r && Math.abs(ty) < RING.dy) return { kind: 'dial' };
    }
    var best = null, bestD = Infinity;   // the nearest lever in reach (two stand back to back only if a room puts them so)
    for (var l = 0; l < levers.length; l++) {
      var ly = flat(levers[l].at, _rd), ld = _rd.lengthSq();
      if (ld < levers[l].r * levers[l].r && Math.abs(ly) < RING.dy && ld < bestD) { best = levers[l]; bestD = ld; }
    }
    if (best) return { kind: 'lever', lever: best };
    if (skips.length && reducedMotion()) for (var q = 0; q < skips.length; q++) {
      if (skips[q].on && !skips[q].on()) continue;   // a skip that is there only some of the time (ROOM skips, on)
      var sy = flat(skips[q].at, _rd);
      if (_rd.lengthSq() < RING.r * RING.r && Math.abs(sy) < RING.dy) return { kind: 'skip', skip: skips[q] };
    }
    if (fox.blink === 0 && E.foxVis > 0.5) {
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
  // an exhibit with several rings (EXHIBIT rings): its ring is the one nearest her
  function toHerRing(s) {
    var best = s.ringI, bd = ctl.pos.distanceToSquared(s.rings[best].at) - 0.01;
    for (var i = 0; i < s.rings.length; i++) { var d = ctl.pos.distanceToSquared(s.rings[i].at); if (d < bd) { bd = d; best = i; } }
    if (best === s.ringI) return;
    s.ringI = best; s.ring.copy(s.rings[best].at); s.facing = s.rings[best].facing;
    callHook(s, 'ring', best);
  }
  // an exhibit that is the same from behind (EXHIBIT twoSided): everything about it that has a place is on the side she's on
  function toHerSide(s) {
    var back = (ctl.pos.x - s.mid.x) * s.out.x + (ctl.pos.z - s.mid.z) * s.out.z < 0, d = s.def, x = 2 * s.mid.x, z = 2 * s.mid.z;
    if (back === s.back) return;
    s.back = back;
    function over(p) { if (Array.isArray(p)) { p[0] = x - p[0]; p[2] = z - p[2]; } }
    s.ring.set(x - s.ring.x, s.ring.y, z - s.ring.z); s.facing = (s.facing + 180) % 360;
    over(d.company); if (d.shard) { over(d.shard.at); over(d.shard.from); }
    d.views.forEach(function (v) { over(v.eye); over(v.look); });
    if (s.hooks && s.hooks.side) callHook(s, 'side', back);
  }
  function setPrompt(t) {
    target = t;
    var text = !t ? '' : t.kind === 'fox' ? 'Talk to the fox' : t.kind === 'shard' ? 'Take the moon shard' : t.kind === 'moon' ? 'Place shards' : t.kind === 'skip' ? t.skip.label : t.kind === 'lever' ? t.lever.label : t.kind === 'dial' ? E.dialPrompt() :
      (t.show.kind === 'pedestal' ? 'Jump in: ' : 'Look: ') + t.show.def.title;
    if (text === E.promptKey) return;
    E.promptKey = text;
    $('promptText').textContent = text;
    $('prompt').hidden = !text;
  }
  function act() {
    if (!target || !walking()) return false;
    if (target.kind === 'fox') { openBubble(); return true; }
    if (target.kind === 'shard') { E.takeShard(target.shard); return true; }
    if (target.kind === 'moon') { E.placeShards(); return true; }
    if (target.kind === 'skip') return skipThrough(target.skip);
    if (target.kind === 'dial') return E.turnDial();   // acts at once: no view to step into
    if (target.kind === 'lever') return pullLever(target.lever);
    return enterExhibit(target.show);
  }

  /* Levers (BUILD CONTEXT, ctx.lever): something E works where it stands, with no ring on the floor and no view to
     step into (the wall-walking room's eight). The room or exhibit builds the lever itself and gives where its
     foot is, the prompt's words and what a pull does; a pull that returns false did nothing (the prompt stays).
     They are found after the rings and before the skips and the fox. */
  var levers = [];
  function addLever(o) {
    var it = { at: new V3().fromArray(o.at), r: o.within > 0 ? o.within : LEVER.r, label: String(o.label || 'Pull the lever'), pull: o.pull };
    levers.push(it);
    return it;
  }
  function pullLever(lv) {
    if (!walking()) return false;
    var used;
    try { used = lv.pull(); } catch (err) { console.error('[museum] a lever\'s pull() failed', err); return false; }
    if (used === false) return false;
    canvas.focus({ preventScroll: true });
    return true;
  }
  /* A move of the building's that the player waits through (BUILD CONTEXT, ctx.hold): tick(k) runs each frame with
     k from 0 to 1 over dur seconds, then done(). While it runs it is a transition like any other (seq): the
     Traveler stands still, the camera holds, and nothing else acts. Under reduced motion nothing is seen to
     move: the screen fades to dark, tick(1) and done() run there, and it fades back. False if something else
     is going on. If the move leaves the fox inside something (a staircase brought round onto where it sat), it
     blinks to the Traveler's side, as it does when it falls far behind. */
  function hold(dur, tick, done) {
    if (!walking()) return false;
    closeBubble(false);
    setPrompt(null);
    function end() {
      try { if (done) done(); } catch (err) { console.error('[museum] a held move failed', err); }
      if (fox.blink === 0 && E.world.inside(_t.copy(fox.pos).addScaledVector(fox.up, 0.3), 0)) {
        frameAxes(ctl.heading, _fwd, _right);
        fox.blink = 0.5; fox.blinkTo = ctl.pos.clone().addScaledVector(_fwd, -1.2).addScaledVector(_right, -0.6);
      }
    }
    function run(k) { try { tick(k); } catch (err) { console.error('[museum] a held move failed', err); } }
    if (reducedMotion()) runSeq([fades(TIME.cut, 0, 1), once(function () { run(1); end(); }), fades(TIME.cut, 1, 0)]);
    else runSeq([{ dur: Math.max(0.05, dur || 0), tick: run }, once(end)]);
    return true;
  }
  $('prompt').addEventListener('click', function () { act(); });

  /* The hint under the stage: the walking keys, or how to leave (and turn an orbit view) */
  E.walkHint = $('stageHint').innerHTML;
  function setHint() {
    var own = (E.open && E.open.def.hint) || {};   // the exhibit's own line (EXHIBIT, hint), as plain text
    var v = E.mode === 'view' ? curView() : null, orb = !!(v && v.orbit), pcs = !!(v && !v.split && own.pieces !== false && E.piecesOf(E.open).length);
    $('stageHint').innerHTML = E.mode !== 'view' ? E.walkHint :
      '<span class="keys-hint"><b>Leave:</b> Esc or <span class="named">' + M.controls.icon('back') + 'Back</span>.' + (pcs ? ' <b>Pieces:</b> drag one, or Tab to one and use the arrow keys.' : '') + (orb ? ' <b>Camera:</b> drag, or the arrow keys; scroll to zoom.' : '') + plainHint(own.keys) + '</span>' +
      '<span class="touch-hint"><b>Leave:</b> <span class="named">' + M.controls.icon('back') + 'Back</span>.' + (pcs ? ' <b>Pieces:</b> drag one.' : '') + (orb ? ' <b>Camera:</b> drag.' : '') + plainHint(own.touch) + '</span>';
  }
  function plainHint(t) {
    if (typeof t !== 'string' || !t) return '';
    var d = document.createElement('span'); d.textContent = t;
    return ' ' + d.innerHTML;
  }
  // The exhibits' rings: one mesh for them all (kit.mat.ring pulses in step()), except a
  // find-the-spot puzzle's, its own mesh, hidden until the spot is found, and a ring that is there only
  // some of the time (EXHIBIT on), its own mesh in its exhibit's group (so it's left undrawn with the
  // exhibit: engine/sight.js), shown while on() says so (showRings(), each frame). The dial's ring is one of them
  var ringsOwn = [];
  function ringOn(s) { try { return !!s.on(); } catch (err) { return false; } }
  function showRings() { for (var i = 0; i < ringsOwn.length; i++) ringsOwn[i].ringMesh.visible = ringOn(ringsOwn[i]); }
  // the dial's ring is part of the one mesh, so it comes and goes by its vertices: under the floor until the dial is up
  function dialRing(group) {
    var D = E.dial, at = [];
    group.traverse(function (o) {
      var p = o.isMesh && o.geometry.attributes.position; if (!p) return;
      for (var i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - D.ring.x, p.getZ(i) - D.ring.z) < RING.r * 2.6 && Math.abs(p.getY(i) - D.ring.y) < 0.2) at.push([p, i, p.getY(i)]);
    });
    D.showRing = function (on) { at.forEach(function (a) { a[0].setY(a[1], on ? a[2] : a[2] - 5); a[0].needsUpdate = true; }); };
    D.showRing(D.ready);
  }
  function buildRings() {
    if (!shows.length && !E.dial) return;
    var group = new THREE.Group();
    group.name = 'exhibit-rings';
    scene.add(group);
    var b = kit.builder({ THREE: THREE, group: group, frame: M.frame(0), collide: function () {} });
    function ringGeo(s) { return floorDisc(s.ring, RING.r * 2.3, 0.025); }
    shows.forEach(function (s) {
      if (s.ringHidden) {
        s.ringMesh = new THREE.Mesh(ringGeo(s), kit.mat.ring);
        s.ringMesh.renderOrder = 2;
        s.ringMesh.visible = E.solved.has(s.def.id);
        group.add(s.ringMesh);
      } else if (s.on) {
        s.ringMesh = new THREE.Mesh(ringGeo(s), kit.mat.ring);
        s.ringMesh.name = 'ring-at-times'; s.ringMesh.renderOrder = 2; s.ringMesh.userData.notAlone = true;
        (s.group || group).add(s.ringMesh); ringsOwn.push(s);
      } else {
        b.addWorld(ringGeo(s), kit.mat.ring);
        if (s.rings) s.rings.slice(1).forEach(function (r) { b.addWorld(floorDisc(r.at, RING.r * 2.3, 0.025), kit.mat.ring); });
        if (s.mid) b.addWorld(floorDisc(new V3(2 * s.mid.x - s.ring.x, s.ring.y, 2 * s.mid.z - s.ring.z), RING.r * 2.3, 0.025), kit.mat.ring);
      }
    });
    if (E.dial) b.addWorld(floorDisc(E.dial.ring, RING.r * 2.3, 0.025), kit.mat.ring);
    b.flush();
    if (E.dial) dialRing(group);
    showRings();
  }

  // Skips (ROOM skips): rings at a passage's ends, shown only under reduced motion; E fades you
  // through. One mesh for them all, its own material (kit.mat.ring's pulse is copied in step()); a skip
  // that is there only some of the time (on: the wall-walking room's, on a staircase that turns with the
  // middle of its hall) has a mesh of its own, shown while on() says so
  var skips = [], skipsOwn = [];
  E.skipMesh = null;
  function buildSkips() {
    var b = null;
    M.rooms().forEach(function (r) {
      if (r._bad) return;
      (r.skips || []).forEach(function (sk) {
        var it = { at: new V3().fromArray(sk.at), to: new V3().fromArray(sk.to), facing: sk.facing || 0, toward: sk.toward ? new V3().fromArray(sk.toward) : null, label: sk.label, on: typeof sk.on === 'function' ? sk.on : null, mesh: null };
        skips.push(it);
        if (it.on) {
          it.mesh = new THREE.Mesh(floorDisc(it.at, RING.r * 2.3, 0.025), kit.mat.ring);
          it.mesh.name = 'skip-ring'; it.mesh.renderOrder = 2; it.mesh.visible = false;
          scene.add(it.mesh); skipsOwn.push(it);
          return;
        }
        if (!b) b = [];
        b.push(floorDisc(it.at, RING.r * 2.3, 0.025));
      });
    });
    if (b) {
      E.skipMesh = new THREE.Mesh(b.length === 1 ? b[0] : THREE.mergeGeometries(b, false), kit.mat.ring);
      E.skipMesh.name = 'skip-rings'; E.skipMesh.renderOrder = 2;
      scene.add(E.skipMesh);
    }
    showSkips(reducedMotion());
  }
  // each frame (script.js, step()): the skips' rings show only under reduced motion, and a skip's own only while it's there
  function showSkips(reduced) {
    if (E.skipMesh) E.skipMesh.visible = reduced;
    for (var i = 0; i < skipsOwn.length; i++) skipsOwn[i].mesh.visible = reduced && !!skipsOwn[i].on();
  }
  function skipThrough(sk) {
    if (E.seq || E.mode !== 'walk') return false;
    closeBubble(false);
    setPrompt(null);
    runSeq([fades(TIME.fadeOut, 0, 1), once(function () { placeAt(sk.to, sk.facing, sk.toward); }), fades(TIME.fadeIn, 1, 0)]);
    canvas.focus({ preventScroll: true });
    return true;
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
    if (d.rings && !job.nook) { s.ringI = 0; s.rings = [d.ring].concat(d.rings).map(function (r) { return { at: new V3().fromArray(r.at), facing: r.facing || 0 }; }); }
    if (d.twoSided && !job.nook) { s.mid = { x: d.twoSided[0], z: d.twoSided[1] }; s.out = { x: s.ring.x - s.mid.x, z: s.ring.z - s.mid.z }; s.back = false; }
    // in an inverted room the views' "up" is the room's, and orbit views turn in its terms (a full-size exhibit's:
    // a pedestal's views are in its own space, which is the right way up wherever its nook is)
    var roll = d.kind === 'full' ? M.kit.rollOf(job.room) : null;
    if (roll) { s.roll = new Q().setFromRotationMatrix(roll); s.rollInv = s.roll.clone().invert(); s.roomUp = new V3(0, 1, 0).applyQuaternion(s.roll); }
    if (d.kind === 'full' && typeof d.on === 'function') s.on = d.on;   // its ring is there only while on() says so
    if (d.puzzle && d.spot && d.kind === 'full') {
      s.ringHidden = true;
      s.spot = { eye: new V3().fromArray(d.spot.eye), look: new V3().fromArray(d.spot.look), within: d.spot.within || 0.6, cos: Math.cos((d.spot.angle || 25) * D2R), hold: d.spot.hold || 0, settle: !!d.spot.settle, since: null };
    }
    // a reach-the-place puzzle's places (one, or several to reach in any order) and the ones reached so far (engine/puzzles.js)
    if (d.puzzle && d.reach && d.kind === 'full') s.reach = { got: [], places: (d.reach.places || [d.reach]).map(function (pl) { return { at: new V3().fromArray(pl.at), within: pl.within || 1.5 }; }) };
    return s;
  }

  E.cardLocked = function () { return locked(E.open); };
  E.TIME = TIME; E.camera2 = camera2; E.orbit = orbit; E.seen = seen; E.shows = shows;
  E.visited = visited;
});
