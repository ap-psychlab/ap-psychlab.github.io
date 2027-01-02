/* Hall of Illusions — engine part "puzzles": puzzles and moon shards. Pieces (piecesOf(),
   picked by pointer: pickPiece(), pointerNdc(); by Tab: tabPiece(), setPieceFocus()), solving
   (solvePuzzle(): the ring shows, a shard spawns, the view bar says so; a puzzle with more goals than one is solved once for each,
   by the goal's own id: goalShow() finds whose it is), find-the-spot and
   reach-the-place (checkSpots(): the walking camera near a spot's eye, looking at it; the
   character within reach of a place, or of each of several in any order: a show's reach holds
   its places and the ones reached so far, got), and moon shards (spawnShard(),
   stepShards(): rising, hovering, taken by walking into them or by E; takeShard(); or given by their exhibit, giveShard()), the moon
   circle (buildMoonCircle(), placeShards(): one notch every FILL_GAP s) and the counter
   (updateCounter()). Also tokens: things a puzzle needs that are found somewhere else (registry.js, PUZZLES tokens; the two in the
   black and white woods): tokenAt() says how far one has got (0 not found, 1 found, 2 put in its place), takeToken() and
   placeToken() move it on; and the note over the picture that says what was found (note(), stepNote()). Owns solved, tokens, the shard counts (found, carried, placed), shardList and the
   piece the keyboard or a drag is on (pieceI, pieceDrag). SHARD holds hover heights, reach and
   timings; SHARDS_NEEDED the moon circle's notches.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Picking: a ray from the camera through the pointer over the whole canvas (the view offset is in
   the projection, so setFromCamera already allows for the view bar; an hfov view's extra width is
   not, so pointerNdc() puts it back for the cast); split views have no picking;
   a hit on any child of a listed piece picks that piece; a drag that starts on a piece belongs to
   it until the pointer lifts. Find the spot tests the camera, not the character (the camera is
   what lines up), so a spot's eye is a camera position about 5 m behind the character.
   A spot can ask that the camera stay there a moment (hold), and have the character take the last step so that the
   camera ends exactly at the spot (settle(): a move of hers, not of the camera's, so the camera is handed back where it is).
   Where to change what: how long a note stays, NOTE; shard timings and reach, SHARD; how long the last step takes, SETTLE; where a pedestal's shard hovers,
   spawnShard(); how spots are tested, checkSpots(); the solved note's wording, solvePuzzle(); the
   counter's, updateCounter(). The models are moon.js's. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('puzzles', function (E, M) {
  'use strict';
  var $ = E.$, THREE = E.THREE, V3 = E.V3, callHook = E.callHook, camera = E.camera,
    canvas = E.canvas, ctl = E.ctl, curView = E.curView, ease = E.ease,
    explainLabel = E.explainLabel, flat = E.flat, hooksOf = E.hooksOf, kit = E.kit, pal = E.pal,
    reducedMotion = E.reducedMotion, scene = E.scene, shows = E.shows, upAt = E.upAt,
    walking = E.walking;
  var _rd = new V3(), _t = new V3();   // scratch
  E.buildMoonCircle = buildMoonCircle; E.byId = byId; E.checkSpots = checkSpots;
  E.pickPiece = pickPiece; E.piecesOf = piecesOf; E.placeShards = placeShards;
  E.pointerNdc = pointerNdc; E.returnShard = returnShard; E.setPieceFocus = setPieceFocus; E.solvePuzzle = solvePuzzle;
  E.stepShards = stepShards; E.tabPiece = tabPiece; E.takeShard = takeShard; E.giveShard = giveShard;
  E.goalShow = goalShow; E.updateCounter = updateCounter; E.note = note; E.tokenAt = tokenAt; E.takeToken = takeToken; E.placeToken = placeToken;

  // moon shards: hover this high (m), taken within take m on the floor (E within prompt m); rise and fly-to-you seconds
  var SHARD = { hover: 1.25, pedestalHover: 1.4, take: 0.55, prompt: 1.5, rise: 2.4, fly: 0.35 };
  var SHARDS_NEEDED = 9;      // the moon circle's notches (moon.js, MOON.NOTCHES); placing fills one every fillGap s
  var FILL_GAP = 0.3;

  /* ---------- Puzzles: pieces (pointer and Tab), solving, find-the-spot ---------- */
  var solved = new Set();
  var raycaster = new THREE.Raycaster(), _ndc = new THREE.Vector2();
  E.pieceI = -1;            // the piece that has the keyboard (an index into the open exhibit's pieces)
  E.pieceDrag = null;       // { id (pointer), piece, x, y }
  function piecesOf(s) {
    if (!s) return [];
    var p = hooksOf(s).pieces;
    if (typeof p === 'function') { try { p = p(); } catch (err) { p = null; } }
    return Array.isArray(p) ? p.filter(Boolean) : [];
  }
  function setPieceFocus(i) {
    var list = piecesOf(E.open);
    E.pieceI = i >= 0 && i < list.length ? i : -1;
    if (E.open) callHook(E.open, 'focus', E.pieceI >= 0 ? list[E.pieceI] : null);
  }
  // Tab and Shift+Tab on the 3D view: the next piece, or (past either end) on to the page
  function tabPiece(back) {
    var list = piecesOf(E.open);
    if (!list.length) return false;
    var n = E.pieceI < 0 ? (back ? list.length - 1 : 0) : E.pieceI + (back ? -1 : 1);
    if (n < 0 || n >= list.length) { setPieceFocus(-1); return false; }
    setPieceFocus(n);
    return true;
  }
  function pointerNdc(e) {
    var r = canvas.getBoundingClientRect();
    _ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    // a view with an hfov is drawn wider on a narrow stage and the camera put back afterwards
    // (script.js, fitWidth()), so the ray is cast with the width that was drawn
    var f0 = camera.fov, f = E.mode === 'view' && E.fovDrawn ? E.fovDrawn : f0;
    if (Math.abs(f - f0) > 1e-4) { camera.fov = f; camera.updateProjectionMatrix(); }
    raycaster.setFromCamera(_ndc, camera);
    if (camera.fov !== f0) { camera.fov = f0; camera.updateProjectionMatrix(); }
    return raycaster.ray;
  }
  // the piece under the pointer (a split view has none), and where it was hit
  function pickPiece(e) {
    if (!E.open || !E.viewing || E.seq) return null;
    var v = curView(), list = piecesOf(E.open);
    if (!list.length || v.split) return null;
    pointerNdc(e);
    var hits = raycaster.intersectObjects(list, true);
    for (var i = 0; i < hits.length; i++) {
      for (var o = hits[i].object; o; o = o.parent) if (list.indexOf(o) >= 0) return { piece: o, point: hits[i].point.clone() };
    }
    return null;
  }
  function byId(id) { return shows.filter(function (x) { return x.def.id === id; })[0] || null; }
  // whose goal an id is: a puzzle's own, or one of its others (registry.js, PUZZLES more)
  function goalShow(id) { return shows.filter(function (x) { return x.def.puzzle && (x.def.id === id || (x.def.more || []).indexOf(id) >= 0); })[0] || null; }
  // the puzzles that give one moon shard together with s and aren't solved yet (registry.js, PUZZLES set)
  function leftIn(s) { return s.def.set ? shows.filter(function (x) { return x.def.puzzle && x.def.set === s.def.set && !solved.has(x.def.id); }) : []; }
  function solvePuzzle(s, goal, shown) {   // goal: one of its others, by its id; shown: what the line at the top says when the exhibit has shown its solution itself
    var again = !!s && !goal && (E.fresh === s.def.id || E.afresh === s.def.id);   // (started again: solved as before, but with no second shard)
    if (again) { E.fresh = null; E.afresh = null; callHook(s, 'solved'); E.card.solved(s, '', null, shown); explainLabel(); E.laterViews(s); return true; }
    if (!s || !s.def.puzzle || (goal && (s.def.more || []).indexOf(goal) < 0) || solved.has(goal || s.def.id)) return false;
    solved.add(goal || s.def.id);
    if (s.ringMesh) s.ringMesh.visible = true;
    var left = leftIn(s), given = s.def.noShard || (s.def.shard && s.def.shard.given);
    if (!left.length && !s.def.noShard) spawnShard(s, goal);
    callHook(s, 'solved', goal);
    if (E.open === s) {
      var where = given ? '' : left.length ? 'For a moon shard, solve these too: ' + left.map(function (x) { return x.def.title; }).join(', ') + '.' : (goal ? 'Another' : 'A') + ' moon shard is waiting for you' + (s.kind === 'pedestal' ? ' by the pedestal.' : '.');
      var said = E.card.solved(s, where, goal, shown);   // (its card says so: engine/card.js)
      $('viewNote').textContent = 'Solved!' + (where ? ' ' + where : '');
      $('viewNote').hidden = said;
      explainLabel(); E.laterViews(s);
    }
    return true;
  }
  // find the spot: the walking camera near a spot's eye, with its look point near the middle of the view
  // reach the place (PUZZLES, reach): the character, on its feet, within reach of a point
  var _sd = new V3();
  // each place counts once, in any order (the hook reached(i, n): place i, the n-th reached); the last one solves it
  function reachPlaces(s) {
    var r = s.reach;
    for (var i = 0; i < r.places.length; i++) {
      var pl = r.places[i];
      if (r.got.indexOf(i) >= 0 || ctl.pos.distanceToSquared(pl.at) > pl.within * pl.within) continue;
      r.got.push(i);
      callHook(s, 'reached', i, r.got.length);
      if (r.got.length === r.places.length) { solvePuzzle(s); return; }
    }
  }
  function checkSpots() {
    for (var i = 0; i < shows.length; i++) {
      var s = shows[i];
      var open = !solved.has(s.def.id) || E.afresh === s.def.id;
      if (s.reach && open && ctl.grounded) reachPlaces(s);
      if (!s.spot || !open) continue;
      if (!onSpot(s)) { s.spot.since = null; s.spot.still = false; continue; }
      if (s.spot.still) continue;
      if (s.spot.since == null) s.spot.since = E.clock;
      if (E.clock - s.spot.since < s.spot.hold) continue;
      solvePuzzle(s);
      if (s.spot.settle) settle(s);
    }
  }
  function onSpot(s) {
    if (camera.position.distanceTo(s.spot.eye) > s.spot.within) return false;
    _sd.subVectors(s.spot.look, camera.position).normalize();
    return camera.getWorldDirection(_t).dot(_sd) >= s.spot.cos;
  }
  // the character's last step onto the ring, the camera easing to its usual place behind her: it ends exactly at the spot
  var SETTLE = 0.9;
  function settle(s) {
    var cam = E.cam, from = ctl.pos.clone(), yaw = E.headingFor(s.facing), h0 = ctl.heading, y0 = cam.yaw, p0 = cam.pitch, z0 = cam.zoom, oy = cam.oy, op = cam.op;
    function turn(a, b, k) { var d = b - a; return a + Math.atan2(Math.sin(d), Math.cos(d)) * k; }
    function at(k) {
      ctl.pos.lerpVectors(from, s.ring, k);
      ctl.heading = turn(h0, yaw, k); cam.yaw = turn(y0, yaw, k); cam.pitch = p0 + (E.CAM.pitch * E.D2R - p0) * k; cam.zoom = z0 + (1 - z0) * k;
      cam.oy = oy * (1 - k); cam.op = op * (1 - k); cam.tgt = [0, 0]; cam.lastManual = E.clock;
      ctl.vel.set(0, 0, 0);
    }
    if (reducedMotion()) { E.runSeq([E.fades(E.TIME.cut, 0, 1), E.once(function () { at(1); cam.cur = 99; }), E.fades(E.TIME.cut, 1, 0)]); return; }
    E.runSeq([{ dur: SETTLE, tick: function (k) { at(ease(k)); } }]);
  }

  /* ---------- Tokens: found somewhere else, for a puzzle here ---------- */
  var tokens = {};   // "<puzzle's id>:<token's id>": 1 found, 2 put in its place
  function tokenDef(ex, id) { var d = M.getExhibit(ex); return d && !d._bad && d.tokens && d.tokens[id] || null; }
  function tokenAt(ex, id) { return !tokenDef(ex, id) || solved.has(ex) ? 2 : tokens[ex + ':' + id] || 0; }
  function takeToken(ex, id) {
    if (tokenAt(ex, id)) return false;
    tokens[ex + ':' + id] = 1;
    E.sfx('shard');
    note(tokenDef(ex, id).found);
    return true;
  }
  function placeToken(ex, id) {
    if (tokenAt(ex, id) !== 1) return false;
    tokens[ex + ':' + id] = 2;
    E.sfx('notch', Object.keys(tokens).length);
    if (E.UI && E.UI.announce) E.UI.announce(tokenDef(ex, id).placed);
    return true;
  }

  /* A line over the picture for a few seconds of the game's clock, read aloud too */
  var NOTE = 7, noteLeft = 0;
  var noteStays = false;   // it's about the open exhibit, so a view doesn't put it away
  function note(text, inView, quiet) { noteStays = !!inView; $('stageNote').textContent = text; $('stageNote').classList.add('on'); noteLeft = inView ? Infinity : NOTE; if (!quiet && E.UI && E.UI.announce) E.UI.announce(text); }
  E.noteOff = function () { noteLeft = 0; $('stageNote').classList.remove('on'); };
  function stepNote(dt) {   // (looking at an exhibit puts it away: it would lie over the view)
    if (noteLeft > 0 && ((E.mode === 'view' && !noteStays) || (noteLeft -= dt) <= 0)) { noteLeft = 0; $('stageNote').classList.remove('on'); }
  }

  /* ---------- Moon shards and the moon circle (moon.js) ---------- */
  var moon = M.moon.create(THREE, pal, kit.tex.glow);
  var shardList = [];         // { id (the goal's), show, model, from, at, up, pos, t, state: wait | rise | hover | take }
  E.shardsFound = 0, E.shardsCarried = 0, E.shardsPlaced = 0;
  E.moonCircle = null;      // { root, fill, at (V3) }
  E.filling = null;         // { left, t }: placing shards, one notch every FILL_GAP s
  function spawnShard(s, goal) {
    var from = new V3(), at = new V3(), up = new V3();
    if (s.kind === 'pedestal') {
      // out of the model, then hovering in the nook a little in front of the pedestal
      from.set(0, 0.3, 0).applyMatrix4(s.nook.matrix);
      var ped = new V3().fromArray(s.nook.pedestal);
      at.copy(s.ring).lerp(ped, Math.min(1, 0.9 / Math.max(0.01, ped.distanceTo(s.ring))));
      upAt(at, up); at.addScaledVector(up, SHARD.pedestalHover);
    } else {
      // (a puzzle of several places with no shard of its own: over the place reached last, or the list's last if it was solved another way)
      var sd = s.def.shard || {}, r = s.reach;
      if (sd.at) at.fromArray(sd.at); else at.copy(r.places[r.got.length === r.places.length ? r.got[r.got.length - 1] : r.places.length - 1].at);
      upAt(at, up);
      if (sd.from) from.fromArray(sd.from); else from.copy(at).addScaledVector(up, 0.1);
      at.addScaledVector(up, SHARD.hover);
    }
    var model = moon.shard();
    scene.add(model.root);
    var sh = { id: goal || s.def.id, show: s, model: model, from: from, at: at, up: up, pos: from.clone(), t: 0, state: 'wait', given: !!(s.def.shard && s.def.shard.given) };
    model.alpha(0);
    shardList.push(sh);
    startShard(sh);
    return sh;
  }
  // a shard that had risen on an earlier visit and wasn't taken: it hovers there (engine/save.js), or is hers if its exhibit gives it or gives none now
  function returnShard(s, goal) {
    if (s.def.noShard || (s.def.shard && s.def.shard.given)) { E.shardsFound++; E.shardsCarried++; updateCounter(); return; }
    var sh = spawnShard(s, goal);
    if (waits(sh)) return;
    sh.state = 'hover'; sh.t = 0; sh.pos.copy(sh.at); sh.model.alpha(1);
  }
  // two shards of one puzzle have one place: the later waits until the first is taken
  function waits(sh) { return shardList.some(function (x, i) { return x.show === sh.show && i < shardList.indexOf(sh); }); }
  // a pedestal's shard waits until the player is back in the hall, and so does a full-size exhibit's with a card (its solved
  // picture is left alone); under reduced motion it's simply there
  function startShard(sh) {
    if ((E.open === sh.show && (E.inside || (E.viewing && E.card.has(sh.show)))) || waits(sh)) return;
    sh.t = 0;
    if (reducedMotion()) { sh.state = 'hover'; sh.pos.copy(sh.at); sh.model.alpha(1); }
    else sh.state = 'rise';
  }
  // a shard its exhibit gives (registry.js, PUZZLES shard given), to the place `to` ([x, y, z]; without one, to her)
  function giveShard(s, to) {
    var sh = shardList.filter(function (x) { return s && x.id === s.def.id; })[0];
    if (!sh || sh.state === 'take') return false;
    if (sh.state === 'wait') sh.state = 'hover';
    if (to) sh.to = new V3().fromArray(to);
    takeShard(sh);
    if (E.open === s) $('viewNote').textContent = 'Solved! You have the moon shard.';
    return true;
  }
  function takeShard(sh) {
    if (!sh || (sh.state !== 'hover' && sh.state !== 'rise')) return false;
    E.shardsFound++; E.shardsCarried++;
    E.sfx('shard');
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
    stepNote(dt);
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
        if (sh.to) _sp2.copy(sh.to).addScaledVector(sh.up, 1.0); else _sp2.copy(ctl.vis).addScaledVector(ctl.upS, 1.0);
        sh.pos.lerpVectors(sh.from, _sp2, ease(kt));
        sh.model.alpha(1 - kt);
        sh.model.root.scale.setScalar(1 - kt * 0.6);
        if (kt >= 1) { dropShard(sh); continue; }
      }
      sh.model.root.position.copy(sh.pos);
      sh.model.update(dt, camera, reduced);
      // walking into it takes it
      if (walking() && !E.free && E.place.here == null && !sh.given && (sh.state === 'hover' || (sh.state === 'rise' && sh.t > SHARD.rise * 0.6))) {
        var hy = flat(sh.pos, _rd);
        if (_rd.lengthSq() < SHARD.take * SHARD.take && hy > 0 && hy < 2.2) takeShard(sh);
      }
    }
    if (E.filling) {
      E.filling.t -= dt;
      while (E.filling && E.filling.t <= 0) {
        E.shardsCarried--; E.shardsPlaced++;
        E.moonCircle.fill(E.shardsPlaced);
        E.sfx('notch', E.shardsPlaced);
        E.filling.left--;
        if (E.filling.left > 0) E.filling.t += FILL_GAP; else E.filling = null;
      }
      updateCounter();
    }
  }
  function placeShards() {
    if (!E.moonCircle || E.filling) return false;
    var n = Math.min(E.shardsCarried, SHARDS_NEEDED - E.shardsPlaced);
    if (n <= 0) return false;
    if (reducedMotion()) {
      E.shardsCarried -= n; E.shardsPlaced += n;
      E.moonCircle.fill(E.shardsPlaced);
      E.sfx('notch', E.shardsPlaced);
      updateCounter();
    } else E.filling = { left: n, t: 0 };
    return true;
  }
  // the counter at the top left: shards found, of the nine the circle needs
  var counterKey = '';
  function updateCounter() {
    var el = $('shardCount'), key = E.ready + ':' + E.shardsFound;
    if (key === counterKey) return;
    counterKey = key;
    el.hidden = !E.ready || E.shardsFound < 1;
    $('shardNum').textContent = E.shardsFound > SHARDS_NEEDED ? String(E.shardsFound) : E.shardsFound + ' / ' + SHARDS_NEEDED;
    $('shardSr').textContent = 'Moon shards found: ' + E.shardsFound + ' of ' + SHARDS_NEEDED;
  }

  // The moon circle, where the hub says (ROOM, moon)
  function buildMoonCircle() {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0];
    if (!hub || !Array.isArray(hub.moon)) return;
    var c = moon.circle(hub.moon[0], hub.moon[1]);
    c.at = new V3(hub.moon[0], 0, hub.moon[1]);
    c.fill(E.shardsPlaced);
    scene.add(c.root);
    E.moonCircle = c;
  }

  E.SHARD = SHARD; E.SHARDS_NEEDED = SHARDS_NEEDED; E.shardList = shardList; E.solved = solved; E.tokens = tokens;
});
