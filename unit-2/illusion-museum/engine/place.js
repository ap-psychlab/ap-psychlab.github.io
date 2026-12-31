/* Hall of Illusions — engine part "place": the second place, reached on foot through an opening that stands in one
   of the rooms (registry.js, PLACE: the black and white woods, through the garden's arch). The museum and the place share one
   set of coordinates, so stepping through the opening moves nothing: from then on she is in the other one, with
   its own floor, collision shapes and picture.
   Which is which: null is the museum; 0 and 1 are the place's two sides, entered through the opening's two faces
   (0 going the way its normal points, 1 going against it). Every crossing takes her from the museum to the place or
   back: out of a side through either face she is in the museum again.
   Owns E.tones ("pure" or "soft": how black and white are drawn there) and E.place:
     here   where she is (null, 0 or 1)
     view   where the camera is
     on     whether the line from her head to the camera passes through the opening: the two are then in different
            ones, and the camera follows through the same opening (walked(), looked()). While it does, the camera
            is wherever it was before she crossed, and going back takes her to where the camera is
     world()             the collision world she walks in; inside(from, p, m): whether the camera, at p on the line from
                         her head (from), would be in something solid (of whichever place that part of the line is
                         in; the opening's frame blocks it in both)
     walked(a, b)        a physics step took her from a to b
     looked(from, eye)   the camera is at eye
     steer(from, cam, dt)   turns the camera a little (turn, tilt: radians added to cam.yaw and cam.pitch) so that
                         the line keeps to the opening as she walks away from it, and eases that out again after
     apart(p)            how well away from the opening p is, 0 (at it, or the camera beyond it) to 1; between(a, b): whether the line from a to b
                         passes through it
     at()                where she is as far as the museum goes: her own place, or the opening while she is beyond it
     post()              where the fox waits meanwhile (null while she is in the museum)
     reset()             she has been put somewhere in the museum
     eye(k)              ?dev: which one the free camera looks round in; put(k, x, z, turn): her in the place's side k, at x, z in its own
                         metres, facing its far end (turn: degrees to the right of that)
     step(dt), busy()    the place's own moves; whether something in it is moving
     warm()              its shaders made ready while the museum loads, so the first look through the opening doesn't stall
     picture(camera, rect, split)   draws the museum's or the place's frame in rect ([x, y, w, h], CSS pixels from the bottom left)
   Drawing: what lies beyond the opening is drawn first, in the part of the screen the opening covers; then the depth is wiped
   and the opening's own shape is written into it; then the picture the camera is in, whole. Behind the opening that second
   picture fails the depth test, so what was drawn there stays, and anything in front of it (the frame, the fox, its
   glow) lies over it as it should. No stencil, no clipping planes and nothing to compile: the first picture is cut
   off at the opening by moving the camera's near side onto it (cutAt()).
   With the camera in the opening its shape is set back a centimetre or two, or the camera's near side would cut a hole in it.
   She is drawn in both while she is within REACH of the opening, each showing the part of her on its own side.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state they share
   (APPSYCH_MUSEUM.engine). The first lines take what this part uses from E (from earlier parts; a later part's, or a
   value that changes, is read as E.<name> where it's used), then share this part's functions.
   Pitfalls: the shadow map holds her only while she is in the museum, or her shadow would fall wherever in the museum her
   coordinates are. Everything in the museum that asks where she is must ask at().
   Where to change what: how far off the museum is still drawn beyond the opening, FADE; how far the camera
   may be turned to keep to the opening, STEER. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('place', function (E, M) {
  'use strict';
  var THREE = E.THREE, UI = E.UI, V3 = E.V3, ctl = E.ctl, fox = E.fox, renderer = E.renderer, scene = E.scene,
    traveler = E.traveler, world = E.world;
  E.buildPlace = buildPlace;

  /* ---------- Black and white, pure or softer (the menu's buttons; saved on this device): the place reads it as soft() ---------- */
  var TONES_KEY = 'illusion-museum.tones', tonesBtns = Array.prototype.slice.call(document.querySelectorAll('[data-tones]'));
  E.tones = UI && UI.store && UI.store.get(TONES_KEY, 'pure') === 'soft' ? 'soft' : 'pure';
  function showTones() { tonesBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tones') === E.tones ? 'true' : 'false'); }); }
  tonesBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      E.tones = b.getAttribute('data-tones');
      if (UI && UI.store) UI.store.set(TONES_KEY, E.tones);
      showTones();
      if (E.ready) E.draw(performance.now());   // once, even behind the menu, so the change shows
    });
  });
  showTones();

  var REACH = 0.9, SHADE = 0.45;       // m from the opening: she is drawn on both sides of it; she still casts a shadow in the museum
  var FADE = [24, 30];                 // m: seen from the place, the museum beyond the opening gives way to a plain stand-in between these
  var STEER = { most: 0.95, in: 0.27, deep: 0.5, clear: 0.75, ease: 2.2 };   // radians the camera may be turned; m kept clear of the frame, as far as this beyond the opening's plane (the frame is thick); how fast it eases back
  var NEAR = 0.015;                    // m: the camera's near side while it is in the opening (it cuts the frame's two halves apart by as much)
  var SLACK = 0.04;                    // m the opening's shape laps into its frame
  var def = null, P = null, W = null, box = null, outline = [], hole = null, holeScene = null, led = false, off = 9;   // off: how far the camera is from the opening's plane
  var _a = new V3(), _b = new V3(), _at = new V3(), _post = new V3();

  var S = E.place = { here: null, view: null, on: false, turn: 0, tilt: 0, ready: false,
    world: function () { return S.here == null ? world : P.world(S.here); },
    inside: inside, walked: walked, looked: looked, steer: steer, at: at, post: post, reset: reset, eye: eye, step: step, picture: picture, warm: warm, put: put,
    busy: function () { return S.here != null && P.busy(); },
    soft: function () { return S.here == null || !P.soft || !!P.soft(S.here, ctl.pos); },
    door: door, apart: apart, between: function (a, b) { return S.ready && across(a, b) === 'open'; },
    debug: function () { return P ? Object.assign(P.debug(), { model: P.runner, way: W }) : null; } };

  /* ---------- Building it (script.js, once every room and exhibit stands) ---------- */
  function buildPlace(ctx) {
    def = ctx.def;
    var w = def.way, n = w.facing * Math.PI / 180;
    W = { o: new V3(w.at[0], 0, w.at[1]), n: new V3(Math.sin(n), 0, -Math.cos(n)), t: new V3(Math.cos(n), 0, Math.sin(n)), hw: w.w / 2, spring: w.spring, ring: w.ring };
    ctx.way = W; ctx.traveler = traveler; ctx.camera = E.camera;
    P = def.build(ctx);
    var r = W.hw + SLACK, i, pts = [[-r, 0], [r, 0]];
    for (i = 0; i <= 16; i++) pts.push([r * Math.cos(Math.PI * i / 16), W.spring + r * Math.sin(Math.PI * i / 16)]);
    box = new THREE.Box3();
    outline = pts.map(function (p) { var v = new V3().copy(W.o).addScaledVector(W.t, p[0]); v.y = p[1]; box.expandByPoint(v); return v; });
    var g = new THREE.BufferGeometry().setFromPoints(outline), idx = [];
    for (i = 1; i < outline.length - 1; i++) idx.push(0, i, i + 1);
    g.setIndex(idx);
    hole = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, depthFunc: THREE.AlwaysDepth }));
    hole.frustumCulled = false;
    holeScene = new THREE.Scene(); holeScene.add(hole);
    S.ready = true;
  }

  /* ---------- Where she is, and where the camera is ---------- */
  function side(p) { return (p.x - W.o.x) * W.n.x + (p.z - W.o.z) * W.n.z; }     // m from the opening's plane, + on the side its normal points to
  function along(p) { return (p.x - W.o.x) * W.t.x + (p.z - W.o.z) * W.t.z; }    // m from its middle, along it
  // the line from a to b across the opening's plane: "open" (through it), "frame" (through the stone round it) or null
  function across(a, b) {
    var sa = side(a), sb = side(b);
    if ((sa < 0) === (sb < 0)) return null;
    var t = sa / (sa - sb), u = along(a) + (along(b) - along(a)) * t, up = Math.max(0, a.y + (b.y - a.y) * t - W.spring), d = up ? Math.hypot(u, up) : Math.abs(u);
    return d < W.hw ? 'open' : d < W.hw + W.ring + 0.15 ? 'frame' : null;
  }
  // where a line that starts in `from` is once it has passed through the opening to the side p is on
  function beyond(from, p) { return from != null ? null : side(p) > 0 ? 0 : 1; }
  function inside(from, p, m) {
    if (!S.ready || (S.here == null && Math.abs(side(from)) > 12)) return S.world().inside(p, m);
    var how = across(from, p);
    if (how === 'frame') return true;
    var k = how ? (S.on ? S.view : beyond(S.here, p)) : S.here;
    return (k == null ? world : P.world(k)).inside(p, m);
  }
  function walked(a, b) {
    if (S.here != null) {   // (a place that repeats: out of one side of its stretch and in at the other)
      var by = P.roll(S.here, b);
      if (by) { ctl.vis.add(by); a.add(by); b.add(by); }
    }
    if (!S.ready || (side(a) < 0) === (side(b) < 0) || Math.abs(along(b)) > W.hw + 0.2 || b.y > W.spring) return;
    var was = S.here;
    if (S.on) { S.here = S.view; S.on = false; led = false; }   // toward the camera: she joins it
    else { S.here = beyond(was, b); S.view = was; S.on = led = true; }
    if (S.here != null) P.enter(S.here, b);
    else if ((side(fox.pos) < 0) !== (side(b) < 0) && fox.blink === 0) {   // out by the other face: the fox comes round to her
      fox.blink = 0.5; fox.blinkTo = new V3().copy(b).addScaledVector(W.n, side(b) < 0 ? -1 : 1).addScaledVector(W.t, 0.8);
    }
    if (UI && UI.announce) UI.announce(S.here == null ? def.left : def.entered);
  }
  function looked(from, eyeAt) {
    if (!S.ready) return;
    off = Math.abs(side(eyeAt));
    if (across(from, eyeAt) === 'open') { if (!S.on) { S.on = true; led = false; S.view = beyond(S.here, eyeAt); } }
    else { S.on = led = false; S.view = S.here; }
  }
  // (once she has walked through with the camera behind her: from off to one side, or from high up, the frame would come between them)
  function steer(from, cam, dt) {
    var k = off < STEER.clear && !led ? 1 : Math.exp(-dt * STEER.ease);   // (held until the camera itself is clear of the frame)
    S.turn = Math.abs(S.turn) < 1e-4 ? 0 : S.turn * k; S.tilt = Math.abs(S.tilt) < 1e-4 ? 0 : S.tilt * k;
    if (!S.on || !led) return;
    var yaw = cam.yaw + S.turn, pn = side(from), pu = along(from), s = pn < 0 ? -1 : 1, h = Math.abs(pn) + STEER.deep;
    var x = Math.sin(yaw), z = Math.cos(yaw), dn = -s * (x * W.n.x + z * W.n.z), du = x * W.t.x + z * W.t.z, U = W.hw - STEER.in;
    if (dn < 0.02) { led = false; return; }
    var to = Math.max(-U, Math.min(U, pu + h * du / dn)), d = Math.atan2(to - pu, h) - Math.atan2(du, dn);
    // (which way round: a turn of the line toward +t is a turn of yaw one way seen from one face, the other from the other)
    var turn = S.turn + d * (W.t.x * -s * W.n.z - W.t.z * -s * W.n.x > 0 ? 1 : -1);
    var top = Math.atan2(W.spring + Math.sqrt(Math.max(0, U * U - to * to)) - from.y, Math.hypot(to - pu, h));
    if (Math.abs(turn) > STEER.most) { led = false; return; }
    S.turn = turn;
    if (cam.pitch + S.tilt > top) S.tilt = top - cam.pitch;
  }
  function apart(p) {
    if (!S.ready) return 1;
    if (S.on) return 0;
    return Math.max(0, Math.min(1, (Math.hypot(p.x - W.o.x, p.z - W.o.z) - 3) / 2));
  }
  function at() { return S.here == null ? ctl.pos : _at.copy(W.o); }
  function post() {
    if (S.here == null) return null;
    return _post.copy(W.o).addScaledVector(W.n, side(fox.pos) < 0 ? -2.15 : 2.15).addScaledVector(W.t, 0.8);
  }
  // in front of the opening on the museum's side, facing it, by the face the fox waits at: { at, to }
  function door() {
    var s = side(fox.pos) < 0 ? -1 : 1;
    return { at: new V3().copy(W.o).addScaledVector(W.n, s * 1.8), to: new V3().copy(W.o) };
  }
  function reset() { S.here = S.view = null; S.on = led = false; S.turn = S.tilt = 0; }
  function eye(k) { S.on = led = false; S.view = S.ready && (k === 0 || k === 1) ? k : null; }
  function put(k, x, z, turn) {
    if (!S.ready) return false;
    E.placeAt(new V3().fromArray(P.point(k, x, z)), def.way.facing + (k ? 180 : 0) + (turn || 0));
    S.here = S.view = k; P.enter(k, ctl.pos);
    return true;
  }
  function step(dt) {
    if (!S.ready) return;
    if (E.mode !== 'walk') { S.on = led = false; S.view = S.here; }
    P.step(dt, S.here, S.view);
  }

  function warm() {
    if (!S.ready) return;
    P.scene.add(traveler.root); P.dress(true);
    renderer.compile(P.scene, E.camera); renderer.compile(holeScene, E.camera);
    P.dress(false); scene.add(traveler.root);
  }

  /* ---------- Drawing ---------- */
  var cut = new THREE.PerspectiveCamera(), _pm = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _fr = new THREE.Frustum(), _pl = new THREE.Plane(), _q = new THREE.Vector4(), _c = new THREE.Vector4(), _shift = new V3();
  // the part of the opening's shape in the picture (a list of world points), or null
  function openingIn(c) {
    _fr.setFromProjectionMatrix(_pm.multiplyMatrices(c.projectionMatrix, _inv.copy(c.matrixWorld).invert()));
    var poly = outline.map(function (p) { return p.clone().add(_shift); });
    for (var i = 0; i < 6; i++) {
      var pl = _fr.planes[i], out = [];
      for (var j = 0; j < poly.length; j++) {
        var p = poly[j], q = poly[(j + 1) % poly.length], a = pl.distanceToPoint(p), b = pl.distanceToPoint(q);
        if (a >= 0) out.push(p);
        if ((a >= 0) !== (b >= 0)) out.push(new V3().lerpVectors(p, q, a / (a - b)));
      }
      if (out.length < 3) return null;
      poly = out;
    }
    return poly;
  }
  // how far the camera's near side reaches toward the opening's plane (s: which way that is along its normal)
  function nearReach(c, s) {
    var e = c.projectionMatrixInverse, m = 0;
    for (var i = 0; i < 4; i++) { _a.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, -1).applyMatrix4(e).applyMatrix4(c.matrixWorld).sub(_b.setFromMatrixPosition(c.matrixWorld)); m = Math.max(m, _a.dot(W.n) * s); }
    return m;
  }
  // the camera c with its near side laid on the opening, so nothing on this side of it is drawn (Lengyel's oblique near plane)
  function cutAt(c, s) {
    cut.matrixAutoUpdate = cut.matrixWorldAutoUpdate = false;
    cut.matrixWorld.copy(c.matrixWorld); cut.matrixWorldInverse.copy(cut.matrixWorld).invert();
    cut.near = c.near; cut.far = c.far; cut.fov = c.fov; cut.aspect = c.aspect; cut.layers.mask = c.layers.mask;
    cut.projectionMatrix.copy(c.projectionMatrix); cut.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    _a.copy(W.n).multiplyScalar(s); _pl.setFromNormalAndCoplanarPoint(_a, _b.copy(W.o).add(_shift)).applyMatrix4(cut.matrixWorldInverse);
    var e = cut.projectionMatrix.elements;
    _c.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant);
    _q.set((Math.sign(_c.x) + e[8]) / e[0], (Math.sign(_c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    _c.multiplyScalar(2 / _c.dot(_q));
    e[2] = _c.x; e[6] = _c.y; e[10] = _c.z + 1; e[14] = _c.w;
    cut.projectionMatrixInverse.copy(cut.projectionMatrix).invert();
    return cut;
  }
  function near(m) { return Math.abs(side(ctl.vis)) < m && Math.abs(along(ctl.vis)) < W.hw; }
  var shown = true;
  function shadow(c) { traveler.root.visible = shown && (S.here == null || near(SHADE)); E.shadowPass(c); }
  // over: on top of what is drawn already. (A scene with a color for its background clears the canvas whatever autoClear says)
  function draw(sc, c, over) {
    var bg = sc.background;
    if (over) { sc.background = null; renderer.autoClear = false; }
    renderer.render(sc, c);
    sc.background = bg; renderer.autoClear = true;
  }
  function museum(c, over) { traveler.root.visible = shown && (S.here == null || near(REACH)); draw(scene, c, over); }
  function other(k, c, view, poly, fade, over) {   // the place's side k; poly: the part of the opening it is seen through, or null
    var her = shown && (S.here === k || (S.here == null && near(REACH)));
    P.ready(k, view, poly, her ? ctl.vis : null, fade);
    traveler.root.visible = her;
    if (her) { P.scene.add(traveler.root); P.dress(true); }
    draw(P.scene, c, over);
    if (her) { P.dress(false); scene.add(traveler.root); }
  }
  function picture(c, r, split) {
    if (!S.ready) { if (!split) E.shadowPass(c); E.see(c); renderer.render(scene, c); return; }
    c.updateMatrixWorld(); shown = traveler.root.visible;
    _b.setFromMatrixPosition(c.matrixWorld);
    var near0 = c.near;
    if (Math.abs(side(_b)) < 0.25 && Math.abs(along(_b)) < W.hw + 0.3) { c.near = NEAR; c.updateProjectionMatrix(); }
    draws(c, r, split);
    if (c.near !== near0) { c.near = near0; c.updateProjectionMatrix(); }
    traveler.root.visible = shown;
  }
  function draws(c, r, split) {
    _b.setFromMatrixPosition(c.matrixWorld);
    var d = side(_b), s = d < 0 ? 1 : -1;   // s: which way along the normal the opening is from here
    var back = Math.max(0, nearReach(c, s) + 0.004 - Math.abs(d));
    _shift.copy(W.n).multiplyScalar(s * back); hole.position.copy(_shift);
    var poly = openingIn(c), k = S.view, plain = false;
    if (k == null) {
      if (!split) shadow(c);
      E.see(c);
      if (!poly || !E.sightShows(def.room, box)) { museum(c); return; }
      renderer.setClearColor(scene.background, 1); renderer.clear();
      frame(poly, c, r); other(S.on ? S.here : beyond(null, W.o.clone().addScaledVector(W.n, s)), cutAt(c, s), c, poly, 0); seal(c); unframe(r, split);
      museum(c, true);
    } else {
      var far = _b.setY(0).distanceTo(W.o), fade = Math.max(0, Math.min(1, (far - FADE[0]) / (FADE[1] - FADE[0])));
      plain = !poly || fade >= 1;
      if (!plain) {
        shadow(c); E.see(c, { room: def.room, poly: poly });
        renderer.setClearColor(scene.background, 1); renderer.clear();
        frame(poly, c, r); museum(cutAt(c, s), true); seal(c); unframe(r, split);
      } else E.sightDrawn.length = 0;
      other(k, c, c, null, plain ? 1 : fade, !plain);
    }
  }
  // only the rectangle round the opening is drawn in
  function frame(poly, c, r) {
    var x0 = 1, y0 = 1, x1 = -1, y1 = -1;
    poly.forEach(function (p) { _a.copy(p).project(c); x0 = Math.min(x0, _a.x); x1 = Math.max(x1, _a.x); y0 = Math.min(y0, _a.y); y1 = Math.max(y1, _a.y); });
    var X0 = Math.max(0, Math.floor((x0 + 1) / 2 * r[2]) - 2), Y0 = Math.max(0, Math.floor((y0 + 1) / 2 * r[3]) - 2);
    renderer.setScissorTest(true);
    renderer.setScissor(r[0] + X0, r[1] + Y0, Math.min(r[2], Math.ceil((x1 + 1) / 2 * r[2]) + 2) - X0, Math.min(r[3], Math.ceil((y1 + 1) / 2 * r[3]) + 2) - Y0);
  }
  function unframe(r, split) { renderer.setScissor(r[0], r[1], r[2], r[3]); renderer.setScissorTest(!!split); }
  function seal(c) { renderer.clearDepth(); draw(holeScene, c, true); }
});
