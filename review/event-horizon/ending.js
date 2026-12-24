/* Event Horizon — the end of a game: the scene (the ship jumps away, or falls into the black hole), then the summary
   with the questions to review.
   script.js calls APPSYCH_EVENT_HORIZON.ending(E) once, with the game's shared object E (its header lists it).
     ending.play(result)   'won' or 'lost': the scene, then the summary (tick() counts the scene's time)
     ending.skip()         straight to the summary (a key or a tap during the scene)
     ending.hold(on)       stop and start the scene with the rest of the game
     ending.clear()        put the ship back (every new game)
   The scene moves the ship's drawn layers as pictures (Web Animations on their transform), so nothing is redrawn.
   Under reduced motion the ship only fades. The summary is a shared modal; closing it (Escape) goes to the start
   screen.
   The review lists each question missed or skipped once, from terminal.log. A question's details are built when it's
   opened: every choice with its feedback (the right answer's and the player's own open), the explanation and the
   terms used.
   Finished results (../../shared/results.js): a game is recorded once, in play(), when it's won or lost; quitting
   records nothing. Setting keys are saved: never change them. */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).ending = function (E) {
'use strict';
const { $, UI, GAME } = E, LETTERS = ['A', 'B', 'C', 'D'];
const SCENE = { won: 3.2, lost: 3.8, still: .5 };   // seconds before the summary (still: reduced motion)
let anims = [], left = 0, result = null, after = '';

/* ---------- Finished results ---------- */
const results = window.APPSYCH_RESULTS.create({
  id: 'event-horizon', name: 'Event Horizon',
  settings: [{ key: 'normal', label: 'Normal' }],
  best: { label: 'Most correct answers' },
  count: { label: 'Games finished' },
  attempts: { columns: [
    { label: 'Result', value: (a) => (a.won ? 'Escaped' : 'Lost') },
    { label: 'Correct', value: (a) => `${a.right} / ${a.answered}` },
    { label: 'Accuracy', value: (a) => (a.answered ? Math.round(100 * a.right / a.answered) + '%' : '–') },
    { label: 'Topics', value: (a) => a.topics }] },
  empty: 'Finish a game to see your results here.'
});
let line = null;
function record() {
  line = results.finish({ setting: 'normal', value: GAME.right, attempt: { won: result === 'won', right: GAME.right, answered: GAME.answered,
    credits: GAME.earned, repairs: GAME.repairs, topics: E.terminal.picker.label().slice(0, 60) } }).text;
}

/* ---------- The scene ---------- */
const layer = (id) => $(id);
function animate(els, frames, ms, ease, delay) {
  els.forEach((el) => { if (el) anims.push(el.animate(frames, { duration: ms, delay: delay || 0, easing: ease, fill: 'both' })); });
}
function play(r) {
  result = r; record(); clear(); left = E.REDUCE ? SCENE.still : SCENE[r];
  const ship = ['eh-skysvg', 'ship', 'eh-frontsvg'].map(layer), sky = layer('eh-bgsvg'), hole = layer('eh-hole');
  const [cx, cy] = E.shipCenter(), w = E.stage.clientWidth;
  ship.forEach((el) => { el.style.transformOrigin = `${cx}px ${cy}px`; });
  if (E.REDUCE) return animate(ship, [{ opacity: 1 }, { opacity: 0 }], 300, 'ease');
  if (r === 'won') {
    // draws back, then leaps out of the picture, stretched by its speed; the stars streak and the black hole falls behind
    animate(ship, [
      { transform: 'none', easing: 'cubic-bezier(.4, 0, .4, 1)' },
      { transform: `translateX(${-w * .035}px) scaleX(.985)`, offset: .5, easing: 'cubic-bezier(.7, 0, 1, .6)' },
      { transform: `translateX(${w * 1.7}px) scaleX(1.9)` }], 1900, 'linear', 250);
    animate([hole], [{ transform: 'none' }, { transform: `translateX(${-w * .55}px) scaleX(1.5)`, opacity: 0 }], 800, 'cubic-bezier(.6, 0, .8, 1)', 1500);
    animate([sky], [{ transform: 'none', easing: 'cubic-bezier(.7, 0, 1, 1)' }, { transform: `translateX(${-w * .3}px) scaleX(5)`, offset: .45, easing: 'cubic-bezier(0, 0, .2, 1)' }, { transform: 'none' }], 1500, 'linear', 1350);
  } else {
    // turns and shrinks along a curve into the hole
    const h = E.holePlace(), dx = h.x - cx, dy = h.y - cy;
    animate(ship, [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.5, 0, .8, .6)' },
      { transform: `translate(${dx * .4}px, ${dy * .4 + E.stage.clientHeight * .1}px) rotate(-14deg) scale(.62, .56)`, offset: .55, opacity: 1, easing: 'cubic-bezier(.3, .3, .8, 1)' },
      { transform: `translate(${dx * .9}px, ${dy * .9 + E.stage.clientHeight * .03}px) rotate(-52deg) scale(.17, .08)`, offset: .9, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(-90deg) scale(.03, .01)`, opacity: 0 }], 3000, 'linear', 200);
  }
}
function tick(dt) { if (left > 0 && (left -= dt) <= 0) summary(); }
function skip() { if (left > 0) { left = 0; anims.forEach((a) => a.finish()); summary(); } }
function hold(on) { anims.forEach((a) => { if (on) { if (a.playState === 'running') a.pause(); } else if (a.playState === 'paused') a.play(); }); }
function clear() { anims.forEach((a) => a.cancel()); anims = []; left = 0; }

/* ---------- The summary ---------- */
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
function summary() {
  const won = result === 'won', G = GAME, [who, said] = E.story.ENDINGS[result];
  $('endTitle').textContent = won ? 'You escaped!' : 'Lost to the black hole';
  $('endText').textContent = won ? `The hyperdrive engaged with ${E.mmss(G.horizon)} left on the event horizon clock.`
    : `The ship crossed the event horizon with ${E.mmss(E.hyperLeft())} still to go on the hyperdrive.`;
  $('endSay').textContent = `${who}: “${said}”`;
  const stats = $('endStats');
  stats.textContent = '';
  [['Correct', `${G.right} / ${G.answered}`], ['Accuracy', G.answered ? Math.round(100 * G.right / G.answered) + '%' : '–'],
    ['Repairs', `${G.repairs} / ${G.failures}`], ['Credits earned', String(G.earned)]].forEach(([label, value]) => {
    const d = el('div', 'stat'); d.append(el('span', '', label), el('strong', '', value)); stats.append(d);
  });
  $('endLine').textContent = line || ''; $('endLine').hidden = !line;
  $('endPast').hidden = !results.available;
  review();
  after = 'start';
  UI.openModal('endDialog', { backdropClose: false, onClose: () => {
    if (after === 'again') E.beginGame();
    else { E.toStart(true); if (after === 'topics') E.terminal.picker.open(); }
  } });
  $('endDialog').scrollTop = 0;
  $('endTitle').focus({ preventScroll: true });
}
const leave = (how) => () => { after = how; UI.closeModal('endDialog'); };
$('again').addEventListener('click', leave('again'));
$('endPast').addEventListener('click', () => results.open());
$('endTopics').addEventListener('click', leave('topics'));

/* ---------- The questions to review ---------- */
// Once each, in the order first met: { l: the last miss (or the skip), later: right on a later try }
function toReview(log) {
  const seen = new Map();
  log.forEach((l) => {
    const e = seen.get(l.id);
    if (l.right) { if (e) e.later = true; }
    else if (!e) seen.set(l.id, { l, later: false });
    else { if (l.pick !== null || e.l.pick === null) e.l = l; e.later = false; }
  });
  // a question skipped and then answered correctly was never missed
  return [...seen.values()].filter((e) => !(e.later && e.l.pick === null));
}
function review() {
  const items = toReview(E.terminal.log), list = $('endList');
  list.textContent = '';
  $('endListH').textContent = items.length ? `Questions to review (${items.length})` : 'Questions to review';
  $('endNone').hidden = items.length > 0;
  $('endNone').textContent = GAME.answered ? 'None: you got every question right.' : 'You didn’t answer any questions this time.';
  $('endHow').hidden = !items.length;
  items.forEach(({ l, later }) => {
    const q = E.terminal.question(l.id);
    if (!q) return;
    const li = el('li'), d = el('details', 'eh-rv'), s = el('summary'), skipped = l.pick === null;
    const badges = el('span', 'eh-badges');
    const bad = el('span', 'eh-badge' + (skipped ? '' : ' is-wrong'), skipped ? 'Skipped' : ' Incorrect');
    if (!skipped) bad.prepend(window.APPSYCH_UI.glyph('cross'));
    badges.append(bad);
    if (later) { const ok = el('span', 'eh-badge is-right', ' Correct later'); ok.prepend(window.APPSYCH_UI.glyph('check')); badges.append(ok); }
    s.append(el('span', 'eh-rv-stem', q.stem), badges);
    d.append(s); li.append(d); list.append(li);
    d.addEventListener('toggle', () => { if (d.open && d.children.length === 1) d.append(details(q, l)); });
  });
}
function details(q, l) {
  const box = el('div', 'eh-rv-body'), main = el('div'), terms = el('aside', 'card term-help'), fig = el('div', 'q-figure'), ol = el('ol', 'eh-choices'), notice = el('p', 'q-notice');
  terms.setAttribute('aria-label', 'Terms used in this question'); ol.setAttribute('aria-label', 'Answer choices');
  main.append(fig, ol);
  l.order.forEach((orig, pos) => {
    const li = el('li'), b = E.terminal.choiceRow(q, orig, pos, l.pick, true), right = orig === q.answer;
    const fb = el('p', 'eh-fb ' + (right ? 'is-good' : 'is-bad'), q.feedback[orig]);
    const show = (on) => { fb.hidden = !on; b.setAttribute('aria-expanded', on); };
    show(right || orig === l.pick);
    b.addEventListener('click', () => show(fb.hidden));
    li.append(b, fb); ol.append(li);
  });
  const ex = el('p', 'eh-explain'); ex.append(el('strong', '', 'Explanation: '), q.explanation);
  main.append(ex, notice);
  box.append(main, terms);
  requestAnimationFrame(() => window.APPSYCH_FIGURES.mount(fig, q.figure));   // drawn to its width, so once it's on the page
  window.APPSYCH_QUESTION_NOTICE.mount(notice, q);
  window.APPSYCH_TERM_HELP.mount(terms, q, l.order.map((orig, pos) => ({ letter: LETTERS[pos], orig })));
  return box;
}

return { play, skip, tick, hold, clear, toReview, get playing() { return left > 0; } };
};
