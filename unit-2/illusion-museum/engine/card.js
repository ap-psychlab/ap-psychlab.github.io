/* Hall of Illusions — engine part "card": what an exhibit with a card (registry.js, EXHIBIT card) has in place of
   the full-width view bar and the placard's button with words.
   - Its card (#viewCard): what to do, in a sentence, when it opens for the first time. It holds the exhibit (holds():
     its keys and drags wait, and its controls aren't there yet; waits(): so does its update hook) until Got it is pressed, and then shrinks into
     the button at the end of the controls. That button, an icon alone, opens it again: a flag while there's a goal to
     reach, a light bulb otherwise.
   - Once a puzzle is solved, or the exhibit's questions are done (guide.js), the same card says what's going on, in
     a few words, and holds the exhibit again: END seconds after a puzzle is solved, with Solved! over the picture at once. While an exhibit
     shows something by itself (rest()), as a puzzle does from the moment its pieces settle, its controls are away and nothing in it can be moved. From then on the button opens it. More opens the placard, with the rest and the terms.
   - An illusion that didn't work out (its card has meant) says two things there, each under a heading: what it was meant to show, and why it didn't work.
   - Then, if the exhibit has one (then), a last card, just above the controls, says what to try with them. It holds nothing, and goes
     at Got it or as soon as one of them is used.
   - A puzzle's shard waits until the player has left the picture (engine/puzzles.js).
   - Start again, on the same card, makes the exhibit as it was before its first visit, for the next player on the same device (E.restart(), engine/exhibits.js):
     a puzzle can be solved again, but gives no second shard.
   - A line at the top of the picture (line(); engine/puzzles.js, note()) says what to do until it's been done (an exhibit's tip), or what is being shown.
   - Its controls float over the picture (the stage's class floats: style.css), with Back and the title at the top left (float() moves
     the view bar's own pieces there and back). The picture stays centered above them, and eases when their height changes (barNow()).
   - told: the exhibits whose card has been read, "<id>:guide" for those whose questions are done or skipped, and "<id>:why" for a puzzle solved
     while she walks that has explained itself since (begin()); saved (engine/save.js).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state they share (APPSYCH_MUSEUM.engine).
   Under reduced motion the card comes and goes at once.
   Where to change what: the words, the exhibit's card; how long a solved picture is left alone, END; how fast the card comes and goes, IN and OUT; the card's place and look, style.css (The card). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('card', function (E, M) {
  'use strict';
  var $ = E.$, UI = E.UI, canvas = E.canvas, reducedMotion = E.reducedMotion;
  var END = 3, THEN = 0.15, GAP = 12;   // seconds from solved to the card, and from that one to the last; px between the controls and the picture's foot (and the card)
  var IN = 260, OUT = 170;              // ms: the card growing from its button, and shrinking back into it
  var EASE = 9;                      // how fast the picture settles when the controls' height changes (per second)
  var stage = $('stage'), box = $('viewCard'), ok = $('viewCardOk'), more = $('viewCardMore'), anew = $('viewCardAnew');
  var kind = null, brief = false, shard = '', wait = null, room = null, anim = null, shown = false;   // shown: the exhibit has shown a puzzle's solution itself; kind: "start", "end" (what's going on, by itself), "then" or "why" (from the button); shard: where a puzzle's shard is; wait: { t, kind }, the card to come; brief: it only says that another goal is solved, and where its shard is; room: the controls' height as the picture has it
  E.told = new Set();
  E.guiding = false;                 // the open exhibit's questions are being asked

  function has(s) { return !!(s && s.def.card); }
  function holds() { return ['holds', 'rests', 'tours'].some(function (c) { return stage.classList.contains(c); }); }
  function waits() { return kind === 'start' && holds(); }   // nothing in the exhibit moves before it has begun
  function unread(s) { return !E.told.has(s.def.id) && !E.solvedHere(s) && E.explained !== s.def.id; }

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
  // a paragraph; a term between two pairs of asterisks is bold (controls.js, mark())
  function para(text, cls, tag) { var p = document.createElement(tag || 'p'); if (cls) p.className = cls; p.appendChild(M.controls.mark(text)); $('viewCardText').appendChild(p); }
  function fill(s) {
    var c = s.def.card, title = s.def.title;
    $('viewCardText').textContent = '';
    if (kind === 'start') {
      para(c.start.text);
      if (c.start.keys) para(c.start.keys, 'keys-hint');
      if (c.start.touch) para(c.start.touch, 'touch-hint');
    } else if (kind === 'then') { title = c.then.title; para(c.then.text); }
    else {
      title = kind === 'end' && s.def.puzzle && !shown ? 'Solved!' : 'What’s going on?';
      if (!(kind === 'end' && brief)) {
        if (c.meant) { para('What it was meant to show', null, 'h3'); para(c.meant); para('Why it didn’t work', null, 'h3'); }
        para(c.why);
      }
      if (kind === 'end' && shard) para(shard, 'strong');
    }
    $('viewCardTitle').textContent = title;
    more.hidden = kind === 'start' || kind === 'then' || (kind === 'end' && brief); anew.hidden = kind !== 'why';
  }
  // from the button (into: back into it)
  function fly(into, done) {
    if (anim) { anim.cancel(); anim = null; }
    if (reducedMotion() || typeof box.animate !== 'function') { if (done) done(); return; }
    var a = box.getBoundingClientRect(), b = $('explainBtn').getBoundingClientRect();
    var small = { opacity: 0, transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(.08)' }, full = { opacity: 1, transform: 'none' };
    var css = getComputedStyle(stage), mine = box.animate(into ? [full, { opacity: 1, offset: 0.6 }, small] : [small, { opacity: 1, offset: 0.4 }, full], { duration: into ? OUT : IN, easing: css.getPropertyValue(into ? '--ease-leave' : '--ease-arrive').trim() || 'ease' });
    anim = mine;
    mine.finished.then(function () { if (anim === mine) anim = null; if (done) done(); }, function () { /* another took its place */ });
  }
  function open(k) {
    var s = E.open;
    if (!has(s) || !E.viewing) return false;
    M.controls.close(false); E.closeBubble(false);
    var first = k === 'start' && unread(s) || k === 'end';
    kind = k; wait = null;
    stage.classList.toggle('holds', first); stage.classList.remove('rests');
    if (first) E.noteOff();
    fill(s);
    box.classList.toggle('low', k === 'then');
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
    kind = null;
    if (was === 'start' && s) { E.told.add(s.def.id); if (first) tip(s); }
    if (was === 'end' && s && s.def.puzzle && afoot(s)) E.told.add(s.def.id + ':why');
    if (was === 'end' && s && s.def.card.then && !brief) wait = { t: THEN, kind: 'then' };
    stage.classList.remove('holds');
    $('explainBtn').setAttribute('aria-expanded', 'false');
    box.classList.add('going');
    fly(true, function () { if (!kind) { box.hidden = true; box.classList.remove('going'); } });
    // (a puzzle with pieces: to the picture, where Tab goes through them)
    if (refocus === false || (refocus && was === 'start' && first && E.piecesOf(E.open).length)) canvas.focus({ preventScroll: true });
    else if (refocus) { var b = first ? Array.prototype.filter.call($('viewBar').querySelectorAll('button'), function (x) { return x.offsetParent && getComputedStyle(x).visibility !== 'hidden'; })[0] : null; (b || $('explainBtn')).focus({ preventScroll: true }); }
    return true;
  }
  ok.addEventListener('click', function (e) { close(e.detail === 0); });
  more.addEventListener('click', function () { close(null); E.openPlacard(); });
  anew.addEventListener('click', function () { close(null); E.restart(); });
  // the last card goes once what it's about is used
  $('viewBar').addEventListener('click', function (e) { if (kind === 'then' && e.target.closest('button')) close(null); });

  // the button at the end of the controls
  function press() {
    if (kind) { close(null); return; }
    open(E.cardLocked() || E.guiding ? 'start' : 'why');
  }

  /* ---------- From the rest of the engine ---------- */
  // a puzzle that is solved while she walks (a spot, a reach, tokens) explains itself the first time it's opened after that
  function afoot(s) { return !!(s.spot || s.reach || s.def.tokens); }
  function begin(s) {
    room = null; if (!has(s)) return;
    if (unread(s)) open('start');
    else if (s.def.puzzle && afoot(s) && E.solvedHere(s) && !E.told.has(s.def.id + ':why') && E.explained !== s.def.id) { wait = { t: END, kind: 'end' }; rest(s, true); }
    else tip(s);
  }
  // the line at the top ('' takes it away); quiet: not said to a screen reader
  function line(text, quiet) { if (text) E.note(text, true, quiet); else E.noteOff(); }
  function tip(s) { if (s.def.card.tip && !E.solvedHere(s)) line(s.def.card.tip); }
  function rest(s, on) { if (has(s) && E.open === s) { if (on) close(null); stage.classList.toggle('rests', !!on); } }
  // only Skip is left of the controls (engine/exhibits.js, setSkip())
  function skip(on) { if (on) close(null); stage.classList.toggle('tours', on); }
  function gone() {
    kind = null; brief = shown = false; shard = ''; wait = null; E.guiding = false;
    if (anim) { anim.cancel(); anim = null; }
    box.hidden = true; box.classList.remove('going'); stage.classList.remove('holds', 'rests', 'tours');
    E.noteOff();
    $('explainBtn').removeAttribute('aria-expanded');
    float(false);
  }
  function solved(s, text, goal, said) {
    if (!has(s) || E.open !== s) return false;
    wait = s.def.shard && s.def.shard.given ? null : { t: END, kind: 'end' };   // (one that shows something first, and gives its shard there, asks for the card itself: finish())
    shard = text; brief = !!goal; shown = !!said;
    if (E.pieceI >= 0) E.setPieceFocus(-1);
    rest(s, true);
    line(said || 'Solved!');
    return true;
  }
  // an exhibit's questions have begun (true), or are over (false); again: only for this visit
  function guide(id, on, again) {
    if (!on && !again) E.told.add(id + ':guide');
    if (!E.open || E.open.def.id !== id) return;
    E.guiding = on; E.explainLabel(); E.laterViews(E.open);
  }
  function step(dt) {
    if (!E.viewing || !has(E.open)) return;
    var to = roomNow();
    if (stage.classList.contains('rests') && E.curView().split) room = 0;   // (two pictures take the whole stage while there are no controls: stacked on a phone, they'd be too small)
    if (stage.classList.contains('rests') || stage.classList.contains('tours') || (kind === 'end' && room != null)) to = room == null ? to : room;   // (the picture keeps still until the card has gone)
    if (room == null || reducedMotion() || E.seq || Math.abs(to - room) < 0.5) room = to; else room += (to - room) * Math.min(1, dt * EASE);
    if (wait && !E.seq && (wait.t -= dt) <= 0) open(wait.kind);
  }
  new ResizeObserver(function () { if (kind) place(); }).observe($('viewBar'));

  E.card = { has: has, holds: holds, waits: waits, float: float, barNow: barNow, open: open, close: close, press: press, begin: begin, gone: gone, solved: solved, guide: guide, line: line, rest: rest, skip: skip, afoot: afoot, step: step, kind: function () { return kind; } };
});
