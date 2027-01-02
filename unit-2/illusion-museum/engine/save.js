/* Hall of Illusions — engine part "save": what is kept on this device from one visit to the next, links to an
   exhibit, and starting over.
   Saved (illusion-museum.progress, through APPSYCH_UI.store): where the Traveler stands and faces, the exhibits
   seen, the cards read (engine/card.js, told), the rooms visited, the puzzles solved, the moon shards found and placed, the shards risen but not taken
   (they come back hovering), the tokens found for a puzzle not solved yet (engine/puzzles.js), what an exhibit keeps of its own (registry.js, EXHIBIT keeps), whether the garden's gate has opened and whether the basement is lit (that it is open follows from the shards placed). In the second place (engine/place.js) the
   place kept is in front of its opening. Not saved: an open view, or a puzzle part way (but for its tokens and what it keeps). The quality and the time of
   day are settings of their own (engine/scene.js, engine/time.js).
   Loading: load() runs as this part does, before anything is built, so a room or an exhibit can ask ctx.isSolved()
   and ctx.shards() as it's built and stand as it was left; arrive() runs once all is built: the shards still out, the
   gate, then where to stand. An id that is gone or no longer a puzzle's is passed over, and the count of
   shards stays; a place with no floor under it any more gives way to the start. A save of another VERSION, or one
   that doesn't read as one, is dropped.
   Saving: stepSave() looks every EVERY seconds whether anything has changed; pagehide and a hidden tab save at once.
   Links: ?exhibit=<id> opens the museum at that exhibit, whatever was saved; the address names the open exhibit
   (link()), so copying it gives the link. With &explain its explanation opens too, a puzzle's as well, which
   stays unsolved and gives no shard; it can be read until the exhibit is closed. A link opens nothing that is shut:
   where a find-the-spot puzzle isn't solved, or the exhibit's ring isn't there now, it only takes you to the room,
   for a side room with no warp point to its parent, and for a room still hidden (ROOM hidden) to the one it opens from (the rotunda for the basement).
   Whether night is unlocked follows from the shards placed (engine/time.js). startOver() clears the save and the time of day and loads the page afresh, so every room and puzzle is as new.
   ?dev neither loads nor saves progress, unless &save is there too.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   Where to change what: what is saved, take() and load() (a change to either that an older save can't fill needs a new
   VERSION); what Start over says will go, losses(). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('save', function (E, M) {
  'use strict';
  var V3 = E.V3, UI = E.UI, ctl = E.ctl, store = UI && UI.store;
  var KEY = 'illusion-museum.progress', VERSION = 1, EVERY = 0.5, MOST = 50;
  var params = new URLSearchParams(location.search);
  var on = !!store && (!E.DEV || params.has('save')), was = null, last = '', wait = 0;
  E.arrive = arrive; E.stepSave = stepSave; E.startOver = startOver; E.losses = losses; E.link = link;
  E.kept = {};          // what each exhibit keeps of its own, by its id
  E.explained = null;   // the id of the exhibit whose explanation a link has opened

  /* ---------- What there is to save ---------- */
  function gates() { return M.rooms().filter(function (r) { return !r._bad && r.gate; }); }
  function r2(v) { return v.toArray().map(function (n) { return Math.round(n * 100) / 100; }); }
  var stand = null, _f = new V3(), _r = new V3();
  function take() {
    if (E.place.here != null) { var d = E.place.door(); stand = { at: r2(d.at), to: r2(d.to) }; }
    else if (ctl.grounded && !E.free) { E.frameAxes(ctl.heading, _f, _r); stand = { at: r2(ctl.pos), to: r2(_f.multiplyScalar(4).add(ctl.pos)) }; }
    return {
      version: VERSION, stand: stand, seen: Array.from(E.seen), visited: Array.from(E.visited), solved: Array.from(E.solved),
      found: E.shardsFound, placed: E.shardsPlaced,
      out: E.shardList.filter(function (s) { return s.state !== 'take'; }).map(function (s) { return s.id; }),
      gates: gates().filter(function (r) { return r.gate.isOpen(); }).map(function (r) { return r.id; }),
      lit: E.basement.lit, told: Array.from(E.told), tokens: Object.assign({}, E.tokens), kept: Object.assign({}, E.kept)
    };
  }
  function save() {
    if (!on || !E.ready) return;
    var now = take(), key = JSON.stringify(now);
    if (key === last) return;
    last = key;
    store.set(KEY, now);
  }
  function stepSave(dt) {
    wait += dt;
    if (wait < EVERY) return;
    wait = 0; save();
  }
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

  /* ---------- Loading ---------- */
  function ids(a) { return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; }
  function count(n) { return typeof n === 'number' && n >= 0 && n <= MOST ? Math.floor(n) : 0; }
  function point(p) { return Array.isArray(p) && p.length === 3 && p.every(function (n) { return typeof n === 'number' && isFinite(n); }) ? new V3().fromArray(p) : null; }
  (function load() {
    var d = on ? store.get(KEY, null) : null;
    if (!d) return;
    if (typeof d !== 'object' || d.version !== VERSION) { store.remove(KEY); return; }
    was = d;
    var known = {}, goals = {}, rooms = {};
    M.exhibits().forEach(function (x) { known[x.id] = x; if (x.puzzle) (x.more || []).forEach(function (g) { goals[g] = true; }); });
    M.rooms().forEach(function (r) { rooms[r.id] = true; });
    ids(d.seen).forEach(function (id) { if (known[id]) E.seen.add(id); });
    ids(d.told).forEach(function (t) { if (known[t.replace(/:(guide|why)$/, '')]) E.told.add(t); });
    ids(d.visited).forEach(function (id) { if (rooms[id]) E.visited.add(id); });
    ids(d.solved).forEach(function (id) { if (goals[id] || (known[id] && known[id].puzzle)) E.solved.add(id); });
    M.exhibits().forEach(function (x) { var v = x.keeps && d.kept && d.kept[x.id]; if (v && typeof v === 'object') E.kept[x.id] = v; });
    M.exhibits().forEach(function (x) { Object.keys(x.tokens || {}).forEach(function (t) { var k = x.id + ':' + t, v = d.tokens && d.tokens[k]; if (v === 1 || v === 2) E.tokens[k] = v; }); });
    E.basement.lit = d.lit === true;
    E.shardsFound = count(d.found);
    E.shardsPlaced = Math.min(count(d.placed), E.shardsFound, E.SHARDS_NEEDED);
    E.shardsCarried = E.shardsFound - E.shardsPlaced;
  })();

  E.checkTime();   // a saved night waits for the shards that unlock it (engine/time.js)

  /* ---------- Arriving: once everything is built ---------- */
  function arrive() {
    if (was) {
      ids(was.out).forEach(function (id) { var s = E.goalShow(id); if (s && E.solved.has(id)) E.returnShard(s, id === s.def.id ? null : id); });
      var open = ids(was.gates);
      gates().forEach(function (r) { if (open.indexOf(r.id) >= 0) r.gate.open(); });
    }
    if (arriveByLink()) return;
    var at = was && was.stand && point(was.stand.at), to = at && point(was.stand.to);
    if (!at || !to || !standAt(at, to)) E.goToStart();
  }
  // she stands there again if there's still a floor under her feet and nothing where she is
  var _o = new V3(), _d = new V3();
  function standAt(at, to) {
    E.placeAt(at, 0, to);
    _o.copy(at).addScaledVector(ctl.up, 0.5); _d.copy(ctl.up).negate();
    var t = E.world.floorRay(_o, _d, 1.2);
    return t != null && !E.world.inside(_o.addScaledVector(ctl.up, 0.4), 0.1);
  }

  /* ---------- Links ---------- */
  function hidden(r) { try { return typeof r.hidden === 'function' && !!r.hidden(); } catch (err) { return false; } }
  function warpIn(r) { var w = r.warps && r.warps[0]; if (!w && r.kind === 'side') return warpIn(M.getRoom(r.parent)); if (w) E.placeAt(new V3().fromArray(w.at), w.facing || 0); return !!w; }
  function arriveByLink() {
    var id = params.get('exhibit'), s = id && E.byId(id), room = s && M.getRoom(s.def.room);
    if (!s || !room || room._bad) return false;
    var shut = hidden(room), rests = false;
    try { rests = !!s.on && !s.on(); } catch (err) { rests = true; }
    var closed = shut || rests || (s.ringHidden && !E.solved.has(id));
    if (shut) { room = M.getRoom((room.portals && room.portals[0] || { to: 'hub' }).to); if (!room) return false; }
    if (closed) { if (!warpIn(room)) return false; } else E.placeAt(s.ring, s.facing);
    var explain = params.has('explain');
    if (explain) E.explained = id;
    E.onReady = function () {
      if (closed) { if (explain) E.openPlacard(s); return; }
      if (E.enterExhibit(s) && explain && E.seq) E.seq.list.push(E.once(function () { E.openPlacard(); }));
    };
    return true;
  }
  // the address names the open exhibit (null: none)
  function link(id) {
    try {
      var u = new URL(location.href), q = u.searchParams;
      if (id) q.set('exhibit', id); else q.delete('exhibit');
      if (!id || E.explained !== id) q.delete('explain');
      var to = u.pathname + u.search.replace(/=(?=&|$)/g, '') + u.hash;
      if (to !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', to);
    } catch (err) { /* some browsers don't allow it from a local folder */ }
  }

  /* ---------- Starting over ---------- */
  // what would be lost, in words, or '' if nothing would
  function losses() {
    var n = E.shardsFound, p = Array.from(E.solved).filter(function (id) { return E.byId(id); }).length, x = E.seen.size, out = [];
    if (n) out.push(n === 1 ? 'your moon shard' : 'your ' + n + ' moon shards');
    if (p) out.push(p === 1 ? 'the puzzle you’ve solved' : 'the ' + p + ' puzzles you’ve solved');
    if (x) out.push(x === 1 ? 'the exhibit you’ve seen' : 'the ' + x + ' exhibits you’ve seen');
    M.exhibits().forEach(function (e) { Object.keys(e.tokens || {}).forEach(function (t) { if (E.tokens[e.id + ':' + t] && !E.solved.has(e.id)) out.push(e.tokens[t].name); }); });
    M.exhibits().forEach(function (e) { if (e.keeps && E.kept[e.id]) out.push(e.keeps); });
    if (!out.length) return '';
    return out.length < 2 ? out[0] : out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1];
  }
  function startOver() {
    on = false;   // nothing more is saved on the way out
    if (store) store.remove(KEY);
    if (store) store.remove('illusion-museum.time');
    link(null);
    location.reload();
  }
});
