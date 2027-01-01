/* Hall of Illusions — engine part "card": what an exhibit with a card (registry.js, EXHIBIT card) has in place of
   the full-width view bar and the placard's button with words.
   - Its card (#viewCard): what to do, in a sentence or two, when it opens for the first time. It holds the exhibit (holds():
     its keys, drags and update hook wait, and its controls aren't there yet) until Got it is pressed, and then shrinks into
     the button at the end of the controls. That button, an icon alone, opens it again: a flag while there's a goal to
     reach, a light bulb otherwise.
   - Once a puzzle is solved, or the exhibit's questions are done (guide.js), the same card says what's going on, in
     a few words: by itself the first time (END seconds after a puzzle is solved), and from the button from then on. More opens the placard, with
     the rest and the terms.
   - Its controls float over the picture (the stage's class floats: style.css), with Back and the title at the top left (float() moves
     the view bar's own pieces there and back). The picture stays centered above them, and eases when their height changes (barNow()).
   - told: the exhibits whose card has been read, and "<id>:guide" for those whose questions are done or skipped; saved (engine/save.js).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state they share (APPSYCH_MUSEUM.engine).
   Under reduced motion the card comes and goes at once.
   Where to change what: the words, the exhibit's card; how long a solved picture is left alone, END; the card's place and look, style.css (The card). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('card', function (E, M) {
  'use strict';
  var $ = E.$, UI = E.UI, canvas = E.canvas, reducedMotion = E.reducedMotion;
  var END = 2, GAP = 12;             // seconds from solved to the card; px between the controls and the picture's foot (and the card)
  var EASE = 9;                      // how fast the picture settles when the controls' height changes (per second)
  var phone = window.matchMedia('(max-width: 759px)');
  var stage = $('stage'), box = $('viewCard'), ok = $('viewCardOk'), more = $('viewCardMore');
  var kind = null, after = null, wait = null, room = null, anim = null;   // kind: "start", "why" or "end"; after: what the end card adds; wait: seconds until it comes; room: the controls' height as the picture has it
  E.told = new Set();
  E.guiding = false;                 // the open exhibit's questions are being asked

  function has(s) { return !!(s && s.def.card); }
  function holds() { return kind === 'start' && stage.classList.contains('holds'); }
  function unread(s) { return !E.told.has(s.def.id) && !E.solved.has(s.def.id) && E.explained !== s.def.id; }

  /* ---------- The controls, floating ---------- */
  var head = $('viewHead'), back = $('backBtn'), top = $('viewTop');
  function float(on) {
    if (on === stage.classList.contains('floats')) return;
    stage.classList.toggle('floats', on);
    top.hidden = !on;
    if (on) { top.appendChild(back); top.appendChild(head); }
    else { $('viewMain').insertBefore(head, $('viewMain').firstChild); $('viewActs').appendChild(back); }
    room = null;
  }
  function roomNow() { return $('viewBar').hidden ? 0 : $('viewBar').offsetHeight + (has(E.open) ? GAP : 0); }
  // how much of the stage's foot the controls take, for the picture (script.js, draw())
  function barNow() { return E.mode !== 'view' ? 0 : has(E.open) && room != null ? room : roomNow(); }

  /* ---------- The card ---------- */
  function para(text, cls) { var p = document.createElement('p'); if (cls) p.className = cls; p.textContent = text; $('viewCardText').appendChild(p); }
  function fill(s) {
    var c = s.def.card, st = c.start, short = false;
    $('viewCardText').textContent = '';
    if (kind === 'start') {
      $('viewCardTitle').textContent = s.def.title;
      para(st.text);
      if (st.keys) para(st.keys, 'keys-hint');
      if (st.touch) para(st.touch, 'touch-hint');
    } else {
      short = kind === 'end' && E.cardPuzzle() && phone.matches;   // a phone has no room for the words beside the picture that was just solved
      $('viewCardTitle').textContent = (kind === 'end' && after && after.title) || 'What’s going on?';
      if (!short) para(c.why);
      if (kind === 'end' && after && after.text) para(after.text, 'strong');
    }
    ok.textContent = (kind === 'end' && after && after.ok) || 'Got it';
    more.hidden = kind === 'start';
    more.textContent = short ? 'What’s going on?' : 'More';
  }
  // from the button (into: back into it)
  function fly(into, done) {
    if (anim) { anim.cancel(); anim = null; }
    if (reducedMotion() || typeof box.animate !== 'function') { if (done) done(); return; }
    var a = box.getBoundingClientRect(), b = $('explainBtn').getBoundingClientRect();
    var small = { opacity: 0, transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(.08)' }, full = { opacity: 1, transform: 'none' };
    var css = getComputedStyle(stage), mine = box.animate(into ? [full, { opacity: 1, offset: 0.6 }, small] : [small, { opacity: 1, offset: 0.4 }, full], { duration: into ? 320 : 380, easing: css.getPropertyValue(into ? '--ease-leave' : '--ease-arrive').trim() || 'ease' });
    anim = mine;
    mine.finished.then(function () { if (anim === mine) anim = null; if (done) done(); }, function () { /* another took its place */ });
  }
  function open(k, extra) {
    var s = E.open;
    if (!has(s) || !E.viewing) return false;
    M.controls.close(false);
    var first = k === 'start' && unread(s);
    kind = k; after = extra || null; wait = null;
    stage.classList.toggle('holds', first);
    fill(s);
    box.classList.toggle('middle', k === 'start');
    box.classList.remove('going');
    place();
    box.hidden = false;
    if (first) { if (anim) { anim.cancel(); anim = null; } if (!reducedMotion() && box.animate) box.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' }); }
    else fly(false);
    $('explainBtn').setAttribute('aria-expanded', 'true');
    ok.focus({ preventScroll: true });
    return true;
  }
  function place() { stage.style.setProperty('--bar-room', roomNow() + 'px'); }
  // refocus: true from the keyboard (on to the controls), false by the pointer (to the picture), null to leave it
  function close(refocus) {
    if (!kind) return false;
    var was = kind, s = E.open, first = holds();
    kind = null; after = null;
    if (was === 'start' && s) E.told.add(s.def.id);
    stage.classList.remove('holds');
    $('explainBtn').setAttribute('aria-expanded', 'false');
    box.classList.add('going');
    fly(true, function () { if (!kind) { box.hidden = true; box.classList.remove('going'); } });
    if (refocus === false) canvas.focus({ preventScroll: true });
    else if (refocus) { var b = first ? Array.prototype.filter.call($('viewBar').querySelectorAll('button'), function (x) { return x.offsetParent && getComputedStyle(x).visibility !== 'hidden'; })[0] : null; (b || $('explainBtn')).focus({ preventScroll: true }); }
    return true;
  }
  ok.addEventListener('click', function (e) { close(e.detail === 0); });
  more.addEventListener('click', function () { var words = more.textContent !== 'More'; close(null); if (words) open('why'); else E.openPlacard(); });

  // the button at the end of the controls
  function press() {
    if (kind) { close(null); return; }
    open(E.cardLocked() || E.guiding ? 'start' : 'why');
  }

  /* ---------- From the rest of the engine ---------- */
  function begin(s) { room = null; if (has(s) && unread(s)) open('start'); }
  function gone() {
    kind = null; after = null; wait = null; E.guiding = false;
    if (anim) { anim.cancel(); anim = null; }
    box.hidden = true; box.classList.remove('going'); stage.classList.remove('holds');
    $('explainBtn').removeAttribute('aria-expanded');
    float(false);
  }
  function solved(s, text) { if (!has(s) || E.open !== s) return false; wait = { t: END, text: text }; if (UI && UI.announce) UI.announce('Solved!'); return true; }
  // an exhibit's questions have begun (true), or are over (false)
  function guide(id, on) {
    if (!on) E.told.add(id + ':guide');
    if (!E.open || E.open.def.id !== id) return;
    E.guiding = on; E.explainLabel(); E.setHint();
  }
  function step(dt) {
    if (!E.viewing || !has(E.open)) return;
    var to = roomNow();
    if (room == null || reducedMotion() || E.seq || Math.abs(to - room) < 0.5) room = to; else room += (to - room) * Math.min(1, dt * EASE);
    if (wait && !E.seq && (wait.t -= dt) <= 0) { var t = wait.text; wait = null; open('end', { title: 'Solved!', text: t }); }
  }
  new ResizeObserver(function () { if (kind) place(); }).observe($('viewBar'));

  E.card = { has: has, holds: holds, float: float, barNow: barNow, open: open, close: close, press: press, begin: begin, gone: gone, solved: solved, guide: guide, step: step, kind: function () { return kind; } };
});
