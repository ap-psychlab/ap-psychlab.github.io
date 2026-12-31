/* Hall of Illusions — engine part "time": day and night. Owns time ("day" or "night": what was
   chosen, saved on this device as illusion-museum.time; never in the address), the change-over
   (stepTime(): CHANGE seconds, eased; a short plain fade of the same light under reduced motion),
   whether night is unlocked (unlocked(): NEED moon shards placed in the moon circle; until then it's day, a saved night
   is passed over (E.checkTime(), once the save is read), and lockNote() says what unlocks it),
   the dial in the rotunda (buildDial(): dial.js's model at the hub's dial, the ring in front of it, both in the floor until
   night is unlocked: stepDial() raises them, at once under reduced motion; turnDial(), what E does there), the words of the Night button along the top (the same switch:
   engine/bar.js), and the
   moonlight on the Traveler (moonlight(): whether the moon's light reaches her, for the glow of
   her cape's motif).
   What night looks like is engine/scene.js's applyTime(k); this part only decides k (E.night).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   The change-over: a clock (0 by day, 1 at night) runs toward what was chosen and is eased into
   k, so a second press while it runs turns it back from where it is. It runs in step(), so it
   stops with everything else behind a popover or a dialog, and keeps the page drawing at full
   rate until it's done (E.timeMoving: script.js, busy()).
   The moonlight: each frame a ray from the Traveler's back (GLOW.up m above her feet) toward the
   moon asks the room she's in (ROOM lit: the rotunda knows the hole in its dome; a room without
   one is never lit, so not in a wing or a passage). The answer is eased over GLOW.fade seconds
   and given to the Traveler with a few points round her, pushed a little toward the moon so her
   own shadow doesn't count: at High her motif's shader looks those points up in the moon's shadow
   map and dims the glow by how many are shaded (a column's shadow, the dome's ragged edge), which
   the ray can't know. At Low there's no shadow map, and the ray decides alone.
   In moonlight the glow swells and dims slowly (PULSE); under reduced motion it holds still.
   Where to change what: how many shards unlock night, NEED; how long the change takes, CHANGE; the dial's rise, RISE; the glow's ray and fade, GLOW; the
   prompt's and the button's wording, promptText() and labels(); what night looks like,
   engine/scene.js (applyTime(), NIGHT) and style.css (--art-night-*). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('time', function (E, M) {
  'use strict';
  var $ = E.$, THREE = E.THREE, UI = E.UI, V3 = E.V3, applyTime = E.applyTime, ctl = E.ctl, ease = E.ease, pal = E.pal,
    reducedMotion = E.reducedMotion, roomAt = E.roomAt, sunDir = E.sunDir, traveler = E.traveler;
  E.buildDial = buildDial; E.dialPrompt = promptText; E.moonlight = moonlight; E.setTime = setTime;
  E.stepTime = stepTime; E.turnDial = turnDial; E.nightUnlocked = unlocked; E.lockNote = lockNote; E.checkTime = checkTime;

  var CHANGE = { full: 3, reduced: 0.5 };   // seconds from day to night (reduced motion: a short fade, and the dial doesn't turn: it's just the other way up)
  var GLOW = { up: 1.2, toward: 0.6, spread: 0.22, fade: 0.4 };   // the ray starts this far up her back; the shadow map is read this far toward the moon, at points this far apart; seconds to fade
  var NEED = 3, WORDS = ['no', 'one', 'two', 'three'];
  var RISE = { secs: 2.6, deep: 1.5 };      // the dial comes up out of the floor: seconds, and from how deep (m)
  var PULSE = { secs: 4.5, low: 0.55 };     // the glow in moonlight: seconds from bright to bright, and its dimmest as a share of its fullest
  var TIME_KEY = 'illusion-museum.time';

  E.time = UI && UI.store ? UI.store.get(TIME_KEY, 'day') : 'day';
  if (E.time !== 'day' && E.time !== 'night') E.time = 'day';
  var clock = E.time === 'night' ? 1 : 0;   // 0 by day, 1 at night: runs toward what was chosen
  E.timeMoving = false;
  E.dial = null;            // { model, at (V3), ring (V3) } once built
  E.moonGlow = 0;           // the motif's glow, 0 to 1 (before the shadow map's share)
  E.moonRay = false;        // what the ray said in the last frame
  applyTime(clock);

  /* ---------- Night is earned ---------- */
  function unlocked() { return E.shardsPlaced >= NEED; }
  function lockNote() { E.note('Place ' + WORDS[NEED] + ' moon shards in the moon circle, in the middle of the rotunda, to unlock night. Placed: ' + E.shardsPlaced + ' / ' + NEED); }
  function checkTime() {
    if (E.time === 'night' && !unlocked()) { E.time = 'day'; clock = 0; E.timeMoving = false; applyTime(0); }
    labels();
  }

  /* ---------- The switch ---------- */
  function setTime(t, instant) {
    if (t !== 'day' && t !== 'night') return E.time;
    E.time = t;
    if (UI && UI.store) UI.store.set(TIME_KEY, t);
    if (instant) { clock = t === 'night' ? 1 : 0; E.timeMoving = false; show(); }
    else { E.timeMoving = true; if (UI && UI.announce) UI.announce(t === 'night' ? 'Night.' : 'Day.'); }   // as the site bar says "Dark mode."
    labels();
    return E.time;
  }
  function show() {
    var k = ease(clock);
    applyTime(k);
    // under reduced motion the disc doesn't turn: it is the new way up from the first frame of the fade
    if (E.dial) E.dial.model.set(reducedMotion() ? (E.time === 'night' ? 1 : 0) : k);
  }
  function stepTime(dt) {
    stepDial(dt);
    if (!E.timeMoving) return;
    var to = E.time === 'night' ? 1 : 0, rate = dt / (reducedMotion() ? CHANGE.reduced : CHANGE.full);
    clock = to > clock ? Math.min(to, clock + rate) : Math.max(to, clock - rate);
    if (clock === to) E.timeMoving = false;
    show();
  }
  function other() { return E.time === 'night' ? 'day' : 'night'; }
  function turnDial() { setTime(other()); return true; }
  function promptText() { return 'Turn the dial to ' + other(); }
  var moons = Array.prototype.slice.call(document.querySelectorAll('#timeLocks svg'));
  function labels() {   // the button names what pressing it brings, or how far it is from unlocked
    var b = $('timeBtn'), locked = E.time === 'day' && !unlocked(), said = locked ? 'Night, locked: ' + (E.shardsPlaced || 0) + ' of ' + NEED + ' moon shards placed' : 'Make it ' + other();
    b.setAttribute('data-is', locked ? 'locked' : E.time);
    $('timeWord').textContent = E.time === 'night' ? 'Day' : 'Night';
    b.setAttribute('aria-label', said); b.title = said + ' (N)';
    moons.forEach(function (m, i) { m.classList.toggle('on', i < (E.shardsPlaced || 0)); });
  }
  labels();

  /* ---------- The dial (dial.js) on the hub's floor, in the hub's own group so it's hidden with the rotunda ---------- */
  function buildDial(hubGroup) {
    var hub = M.rooms().filter(function (r) { return r.kind === 'hub' && !r._bad; })[0], d = hub && hub.dial;
    if (!d || !M.dial || !hubGroup || !Array.isArray(d.at) || !Array.isArray(d.ring)) return;
    var model = M.dial.create(THREE, pal);
    model.root.position.fromArray(d.at);
    model.root.visible = false;
    model.root.rotation.y = Math.PI - (d.facing || 0) * Math.PI / 180;   // its face (+z) toward the compass bearing it faces
    hubGroup.add(model.root);
    // up: 0 in the floor to 1; ready: it's up, and can be turned; showRing: script.js's rings (engine/exhibits.js, buildRings()) fill it in
    E.dial = { model: model, at: new V3().fromArray(d.at), ring: new V3().fromArray(d.ring), shape: d.shape ? d.shape() : null, up: unlocked() ? 1 : 0, ready: false, showRing: null };
    placeDial(); show();
  }
  E.dialMoving = false;
  var placedWas = -1;
  function placeDial() {
    var D = E.dial, up = D.up;
    D.ready = up >= 1;
    D.model.root.visible = up > 0;
    D.model.root.position.y = D.at.y - RISE.deep * (1 - ease(up));
    if (D.shape) D.shape.off = up <= 0;
    if (D.showRing) D.showRing(D.ready);
  }
  function stepDial(dt) {
    if (E.shardsPlaced !== placedWas) { placedWas = E.shardsPlaced; labels(); }
    var D = E.dial, on = unlocked() && !E.filling;
    E.dialMoving = false;
    if (!D || (on ? D.up >= 1 : D.up <= 0 || !!E.filling)) return;
    if (!on) { D.up = 0; placeDial(); if (E.time === 'night') setTime('day'); return; }   // (only ?dev takes a placed shard back)
    if (!D.up) E.note('A dial rises from the floor. You’ve unlocked night: turn the dial, or use the Night button.');
    D.up = reducedMotion() ? 1 : Math.min(1, D.up + dt / RISE.secs);
    E.dialMoving = D.up < 1;
    placeDial();
  }

  /* ---------- Moonlight on the Traveler: the glow of her cape's motif ---------- */
  var _o = new V3(), _a = new V3(), _b = new V3(), taps = [new V3(), new V3(), new V3(), new V3(), new V3()], shown = 0, beat = 0;
  function moonlight(dt) {
    var want = 0;
    E.moonRay = false;
    if (E.night > 0.5) {
      _o.copy(ctl.vis).addScaledVector(ctl.upS, GLOW.up);
      var room = E.place.here == null ? roomAt(ctl.pos) : null;
      E.moonRay = !!(room && typeof room.lit === 'function' && room.lit(_o, sunDir));
      if (E.moonRay) want = (E.night - 0.5) * 2;
    }
    var stepBy = dt / GLOW.fade;
    E.moonGlow = want > E.moonGlow ? Math.min(want, E.moonGlow + stepBy) : Math.max(want, E.moonGlow - stepBy);
    if (E.moonGlow <= 0 && shown <= 0) { beat = 0; return; }
    beat += dt / PULSE.secs;
    shown = E.moonGlow;
    // five points across the moon's light, a little toward the moon from her back (the same texels of the shadow map
    // as her back, but in front of her own shadow)
    _a.crossVectors(sunDir, _b.set(0, 1, 0)).normalize(); _b.crossVectors(sunDir, _a).normalize();
    _o.copy(ctl.vis).addScaledVector(ctl.upS, GLOW.up).addScaledVector(sunDir, GLOW.toward);
    taps[0].copy(_o);
    taps[1].copy(_o).addScaledVector(_a, GLOW.spread); taps[2].copy(_o).addScaledVector(_a, -GLOW.spread);
    taps[3].copy(_o).addScaledVector(_b, GLOW.spread); taps[4].copy(_o).addScaledVector(_b, -GLOW.spread);
    E.moonPulse = reducedMotion() ? 1 : 1 - (1 - PULSE.low) * (0.5 - 0.5 * Math.cos(2 * Math.PI * beat));
    traveler.moonlight(E.moonGlow * E.moonPulse, taps);
  }

  E.CHANGE = CHANGE;
});
