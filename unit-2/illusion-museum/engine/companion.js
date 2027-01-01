/* Hall of Illusions — engine part "companion": the fox (its model in fox.js) following your
   footsteps (stepFox(): to one side when there's room, blinking to you when far behind, sitting
   when you stop, staying put while you're near a seated fox; while an exhibit that has it for company is open, EXHIBIT
   company, it sits there), its speech bubble (openBubble(), closeBubble(), placeBubble(): over its head, kept inside the
   stage; say(): what an exhibit has said in the same bubble, one line after another, by the fox or by something else:
   ctx.say), what it says (gateLine(): at night, what opens a gate that is shut here; says(): a line about the room
   she's in, then something there she hasn't seen, or else the nearest puzzle she hasn't solved, or else a room with
   something left to see; the words are the rooms' and the exhibits' own, their fox fields: registry.js; it never says
   how a puzzle is solved, and never speaks of a room that's still hidden) and the directory hand-off
   (openDirectory(): directory.js draws it; a room that says it's hidden, ROOM hidden, is left out of it)
   and warping (warpTo(), a fade). setTails(n) draws the fox with another number of tails (?dev). FOX holds the distances. While the Traveler is in the second place (engine/place.js)
   the fox waits by the opening she went through (post()); its bubble then opens in the middle of the picture.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Where to change what: following and talking distances, FOX; the width under which an exhibit's line goes to the bottom, NARROW; what the fox says and in what order, says();
   what the directory lists, openDirectory(). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('companion', function (E, M) {
  'use strict';
  var $ = E.$, MOVE = E.MOVE, Q = E.Q, TAILS = E.TAILS, THREE = E.THREE, UI = E.UI, V3 = E.V3,
    WORLD_UP = E.WORLD_UP, camera = E.camera, canvas = E.canvas, ctl = E.ctl,
    frameAxes = E.frameAxes, kit = E.kit, pal = E.pal, placeAt = E.placeAt, roomAt = E.roomAt,
    scene = E.scene, stage = E.stage, trail = E.trail, upAt = E.upAt, world = E.world;
  var _down = new V3(), _fwd = new V3(), _o = new V3(), _right = new V3(), _t = new V3();   // scratch
  E.closeBubble = closeBubble; E.openBubble = openBubble; E.openDirectory = openDirectory;
  E.nextLine = nextLine; E.placeBubble = placeBubble; E.say = say; E.stepFox = stepFox; E.warpTo = warpTo; E.setTails = setTails;

  var FOX = { gap: 1.8, side: 0.75, blinkAfter: 9, talk: 1.4, faceCos: 0.34, stay: 2.6 };   // talk: within 1.4 m and facing it (within 70°); a seated fox stays while you're within stay m

  /* ---------- The fox (fox.js): follows your footsteps, to one side when there's room ---------- */
  var foxModel = {}, foxes = {};   // the one that is drawn; each made once, by its number of tails
  setTails(TAILS || M.fox.TAILS);
  function setTails(n) {
    var old = foxModel.root, m = foxes[n] = foxes[n] || M.fox.create(THREE, pal, { glowTex: kit.tex.glow, tails: n });
    if (old) { scene.remove(old); foxModel.extras.forEach(function (o) { scene.remove(o); }); m.root.position.copy(old.position); m.root.quaternion.copy(old.quaternion); }
    Object.assign(foxModel, m);
    scene.add(m.root); m.extras.forEach(function (o) { scene.add(o); });
    m.night(E.night);
  }
  E.timeHooks.push(function (k) { foxModel.night(k); });   // its eyes and markings follow day and night
  var fox = { pos: new V3(), vel: new V3(), up: new V3(0, 1, 0), heading: 0, idle: 0, blink: 0, blinkA: 1, blinkTo: null, sit: 0, speed: 0 };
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
    var waits = E.place.post() || company();
    if (waits) _ft.copy(waits);
    upAt(_ft, _fu);
    frameAxes(ctl.heading, _fd, _fr);
    var sideOk = !waits && !world.inside(_t.copy(_ft).addScaledVector(_fr, FOX.side).addScaledVector(_fu, 0.3), 0.2) &&
      !world.inside(_t.copy(_ft).addScaledVector(_fr, FOX.side).addScaledVector(_fu, 0.6), 0.2);
    if (sideOk) _ft.addScaledVector(_fr, FOX.side);
    _fd.subVectors(_ft, fox.pos);
    var dist = _fd.length();
    if (fox.blink > 0) {   // fading out, then in beside the character (step() applies blinkA)
      fox.blink -= dt;
      fox.blinkA = Math.min(1, Math.abs(fox.blink - 0.25) / 0.25);
      if (fox.blink < 0.25 && fox.blinkTo) { fox.pos.copy(fox.blinkTo); fox.blinkTo = null; }
      if (fox.blink <= 0) { fox.blink = 0; fox.blinkA = 1; }
    } else if (dist > FOX.blinkAfter) { fox.blink = 0.5; fox.blinkTo = _ft.clone(); }
    // a seated fox stays put while you're near it, so you can turn to it and talk
    var stay = !waits && fox.sit > 0.5 && fox.pos.distanceTo(ctl.pos) < FOX.stay && fox.blink === 0;
    var want = dist < 0.25 || stay ? 0 : Math.min(MOVE.run * 1.25, dist * 2.6);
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

  // where the fox sits while an exhibit that has it for company is open (EXHIBIT company), or null
  var _co = new V3();
  function company() { var c = E.open && E.open.def.company; return c ? _co.fromArray(c) : null; }

  /* The speech bubble (the fox's: E near it, the Fox button or F from anywhere; an exhibit's lines: say()) */
  var _bp = new V3(), lines = [], lineI = 0, shownAt = 0;
  function openBubble() {
    if (!E.walking() || !E.ready) return false;
    if (E.place.here == null && fox.pos.distanceTo(ctl.pos) > 4 && fox.blink === 0) {   // too far to talk to: it blinks to your side
      frameAxes(ctl.heading, _fwd, _right);
      fox.blink = 0.5; fox.blinkTo = ctl.pos.clone().addScaledVector(_fwd, -1.5).addScaledVector(_right, -0.6);
    }
    return say(gateLine().concat([{ fox: true, text: says() }]));
  }
  // list: [{ text, fox, who, at }, …] (registry.js, BUILD CONTEXT ctx.say); its button leads on to the next, and from the last closes it
  function say(list) {
    if (!E.ready || E.seq || !list.length) return false;
    lines = list; lineI = -1;
    E.bubbleOpen = true;
    E.setPrompt(null);
    nextLine(true);
    return true;
  }
  function nextLine(refocus) {
    if (!E.bubbleOpen) return;
    if (lineI + 1 >= lines.length) { closeBubble(refocus); return; }
    var l = lines[++lineI];
    $('bubbleWho').textContent = l.who || ''; $('bubbleWho').hidden = !l.who;
    $('bubbleText').textContent = l.text;
    $('bubbleClose').textContent = lineI + 1 < lines.length ? 'Next' : 'Thanks';
    $('bubble').classList.toggle('verse', !l.fox);
    $('bubble').hidden = false;
    if (l.fox) E.sfx('fox');
    placeBubble();
    $('bubbleClose').focus({ preventScroll: true });
    if (lineI && UI && UI.announce) UI.announce((l.who ? l.who + ': ' : '') + l.text);   // (the keyboard was on the button already, so nothing would be read)
    shownAt = performance.now();
  }
  function closeBubble(refocus) {
    if (!E.bubbleOpen) return;
    E.bubbleOpen = false; lines = [];
    $('bubble').hidden = true;
    if (refocus) canvas.focus({ preventScroll: true });
  }
  // over the fox's head, kept inside the stage; at the bottom with no tail if the fox is off screen, and in the middle if it
  // isn't in the same place as the Traveler at all. In an exhibit, above the view bar. A line that isn't the fox's has no tail
  // and stands with its middle at its own place (at), or at the bottom on a narrow stage
  var NARROW = 760;
  function placeBubble() {
    var b = $('bubble'), w = stage.clientWidth, h = stage.clientHeight, bw = b.offsetWidth, bh = b.offsetHeight, l = lines[lineI] || {}, own = !l.fox;
    if (E.mode === 'view' && !$('viewBar').hidden) h -= $('viewBar').offsetHeight;
    var f0 = camera.fov, f = E.mode === 'view' && E.fovDrawn ? E.fovDrawn : f0;   // (as the picture was drawn: an hfov view is wider on a narrow stage)
    if (f !== f0) { camera.fov = f; camera.updateProjectionMatrix(); }
    if (own) _bp.fromArray(l.at || [0, 0, 0]); else _bp.copy(fox.pos).addScaledVector(fox.up, 0.8);
    _bp.project(camera);
    if (f !== f0) { camera.fov = f0; camera.updateProjectionMatrix(); }
    var away = E.place.here != null, on = !away && _bp.z < 1 && Math.abs(_bp.x) < 1 && Math.abs(_bp.y) < 1 && (!own || (!!l.at && w >= NARROW));
    var x = on ? (_bp.x + 1) / 2 * w : w / 2, y = on ? (1 - _bp.y) / 2 * stage.clientHeight + (own ? bh / 2 : -16) : away ? (h + bh) / 2 : h - (E.mode === 'view' ? 8 : 24);
    var left = Math.max(8, Math.min(w - bw - 8, x - bw / 2)), top = Math.max(8, Math.min(h - bh - 8, y - bh));
    b.style.left = left + 'px'; b.style.top = top + 'px';
    b.style.setProperty('--tail', Math.max(20, Math.min(bw - 20, x - left)) + 'px');
    b.classList.toggle('no-tail', own || !on || top + bh > y + 2);
  }
  $('bubbleClose').addEventListener('click', function () { if (lineI && performance.now() - shownAt < 300) return; nextLine(true); });   // (a double click doesn't skip a line)

  // first, at night in a room whose way on is a gate still shut: what opens it (ROOM gate, says)
  function gateLine() {
    if (E.place.here != null || E.night < 0.5) return [];
    var here = roomAt(E.place.at(), true), r = here && M.rooms().filter(function (x) { return !x._bad && x.gate && x.gate.says && !x.gate.isOpen() && (x.portals || []).some(function (p) { return p.to === here.id; }); })[0];
    return r ? [{ fox: true, text: r.gate.says(E.shardsFound) }] : [];
  }
  /* What the fox says. An exhibit with no fox line of its own (?dev's test ones) is never mentioned */
  function says() {
    var place = E.place.here != null && M.places()[0];
    if (place && place.fox) return place.fox;
    var at = E.place.at(), here = roomAt(at, true), id = here && here.id, first = here && here.fox && here.fox.here ? (typeof here.fox.here === 'function' ? here.fox.here() : here.fox.here) + ' ' : '';
    if (here && here.deep && !E.basement.lit) return first.trim();   // (in the dark there's one thing to do)
    var known = E.shows.filter(function (s) { var r = M.getRoom(s.def.room); return s.def.fox && r && !r._bad && !unlisted(r); });
    function left(s) { return !E.seen.has(s.def.id) && !E.solved.has(s.def.id); }
    function unsolved(s) { return s.def.puzzle && !E.solved.has(s.def.id); }
    // the nearest that passes: what is only to look at comes before a puzzle
    function nearest(list, test) {
      var best = null, bd = Infinity;
      list.forEach(function (s) { if (!test(s)) return; var d = s.ring.distanceTo(at) + (s.def.puzzle ? 1000 : 0); if (d < bd) { bd = d; best = s; } });
      return best;
    }
    function where(s) { return M.getRoom(s.def.room).fox.to; }
    var inRoom = known.filter(function (s) { return s.def.room === id; }), others = known.filter(function (s) { return s.def.room !== id; });
    var s = nearest(inRoom, left);
    if (s) return first + s.def.fox;
    s = nearest(inRoom, unsolved);
    if (s) return first + 'There’s still a puzzle to solve here: ' + s.def.title + '.';
    s = nearest(others, unsolved);
    if (s) return first + 'There’s a puzzle you haven’t solved ' + where(s) + '.';
    s = nearest(others, left);
    if (s) return first + 'There’s something you haven’t seen ' + where(s) + '.';
    return first + 'You’ve seen everything I know about.';
  }

  /* The directory (directory.js draws it) and warping */
  // a room that isn't to be found from the directory yet (ROOM hidden): not on its map or list, and no warping there
  function unlisted(r) { try { return typeof r.hidden === 'function' && !!r.hidden(); } catch (err) { return false; } }
  function findWarp(id) {
    var w = null;
    M.rooms().forEach(function (r) { if (!r._bad && !unlisted(r)) (r.warps || []).forEach(function (x) { if (x.id === id) w = x; }); });
    return w;
  }
  function openDirectory() {
    if (!UI || !UI.openModal) return false;
    var at = E.place.at(), here = roomAt(at), chosen = null;   // (in the second place: the room its way in stands in)
    // a side room (ROOM kind "side") is part of its parent here: its floor, its exhibits, "you're here" and "visited"
    function sides(r) { return M.rooms().filter(function (x) { return !x._bad && x.kind === 'side' && x.parent === r.id; }); }
    if (here && here.kind === 'side') here = M.getRoom(here.parent);
    M.directory.render($('dirMap'), $('dirList'), {
      you: [at.x, at.z],
      go: function (id) { chosen = id; UI.closeModal('directory'); },
      passages: M.rooms().filter(function (r) { return !r._bad && r.kind === 'passage' && r.outline; }).map(function (r) { return { outline: r.outline }; }),
      rooms: M.rooms().filter(function (r) { return !r._bad && r.kind !== 'passage' && r.kind !== 'side' && !unlisted(r); }).map(function (r) {
        var parts = [r].concat(sides(r)), ids = parts.map(function (x) { return x.id; });
        return {
          id: r.id, name: r.name, label: r.label, sub: r.sub, kind: r.kind, outline: [].concat.apply([], parts.map(function (x) { return x.outline || []; })), warps: r.warps || [], under: r.top != null,
          here: !!here && here.id === r.id, visited: ids.some(function (id) { return E.visited.has(id); }),
          exhibits: E.shows.filter(function (s) { return ids.indexOf(s.def.room) >= 0; }).map(function (s) { return { id: s.def.id, title: s.def.title, seen: E.seen.has(s.def.id), puzzle: !!s.def.puzzle, solved: E.solved.has(s.def.id) }; })
        };
      })
    });
    UI.openModal('directory', { onClose: function () {
      if (chosen) warpTo(chosen);
      else canvas.focus({ preventScroll: true });
    } });
    return true;
  }
  function warpTo(id) {
    var w = findWarp(id);
    if (!w || E.seq || E.mode !== 'walk') return false;
    closeBubble(false);
    E.setPrompt(null);
    E.runSeq([E.fades(E.TIME.fadeOut, 0, 1), E.once(function () { placeAt(new V3().fromArray(w.at), w.facing || 0); }), E.fades(E.TIME.fadeIn, 1, 0), E.once(function () { E.tell = w.name + '.'; })]);
    canvas.focus({ preventScroll: true });
    return true;
  }

  E.FOX = FOX; E.fox = fox; E.foxModel = foxModel;
});
