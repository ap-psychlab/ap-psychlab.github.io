/* Event Horizon — the main terminal: the topics, the deck of questions, the question dialog and what answers earn.
   script.js calls APPSYCH_EVENT_HORIZON.terminal(E) once, with the game's shared object E (its header lists it).

   The game keeps running behind the dialog (failures keep coming, the clocks run), so the terminal is never a free
   pause; the strip at its top shows the clocks, the balance and what has failed. All its times are mission time, from
   tick(dt), so whatever stops the game stops them too.
     Credits    right: RIGHT plus a speed bonus (BONUS for the first BONUS_FULL seconds, then falling to 0 at
                BONUS_END); wrong: −WRONG, and the next question unlocks after LOCK seconds; skip: nothing, and the
                question goes to the back of the deck. (SETTINGS)
     Its clock  a question's seconds count only while it's on screen, so leaving for a repair doesn't cost the bonus.
     Deck       the chosen topics' questions, shuffled; when it runs out it's reshuffled, missed questions first.
     Answers    no explanations during play (the review after the game has them: ending.js); the right choice is marked.
     log        every question answered or skipped, for that review: { id, order (choice order as bank indexes),
                pick (bank index, null = skipped), right, secs, credits }
   A course change (the site bar's menu) switches to that course's own saved game, or its start screen (script.js).
   Questions, topics, figures and the notice come from the shared files. */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).terminal = function (E) {
'use strict';
const { $, GAME, SETTINGS: SET, UI } = E, LETTERS = ['A', 'B', 'C', 'D'];
const dlg = $('terminal');
let deck = [], item = null, drawn = null, log = [], lock = 0, streak = 0, rand = Math.random, open = false;

/* ---------- Topics and the deck ---------- */
const BANK = window.APPSYCH_TOPICS.questions(), question = (id) => BANK.find((q) => q.id === id) || null;
const picker = window.APPSYCH_TOPIC_PICKER.create({
  items: BANK, kind: 'questions', noun: ['question', 'questions'],
  openButton: $('topicsBtn'), summary: $('topicSummary'),
  intro: 'The terminal asks questions from the topics you check.',
  onChange: () => ready()
});
function ready() {   // the start screen: is there anything to ask?
  const none = !picker.pool().length;
  $('startBtn').disabled = none;
  $('startNote').textContent = !none ? '' : picker.label() === 'All topics' ? 'This course has no questions yet.' : 'These topics have no questions yet. Choose other topics to play.';
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function deal() {
  if (!deck.length) {
    const last = {};
    log.forEach((l) => { if (l.pick !== null) last[l.id] = l.right; });   // how each question went the last time it was answered
    const pool = shuffle(picker.pool().slice()), missed = (q) => last[q.id] === false;
    deck = pool.filter(missed).concat(pool.filter((q) => !missed(q)));
    if (item && deck.length > 1 && deck[0] === item.q) deck.push(deck.shift());   // never the same one twice running
  }
  const q = deck.shift(), order = q.choices.map((c, i) => i);
  item = { q, order: q.shuffle === false ? order : shuffle(order), t: 0, pick: null, credits: 0 };
  lock = 0;
}
function newGame() {
  rand = E.seeded(2);
  deck = []; item = null; drawn = null; log = []; streak = 0; lock = 0;
  if (picker.pool().length) deal();
}

// For a saved game (save.js): questions as ids; answered log entries as they are
function pack() {
  return { deck: deck.map((q) => q.id), log, streak, lock: Math.max(0, Math.ceil(lock)),
    item: item && { id: item.q.id, order: item.order, t: Math.round(item.t), pick: item.pick, credits: item.credits } };
}
function unpack(p) {   // false if a question it needs is gone
  const qs = p.deck.map(question), q = p.item && question(p.item.id);
  if (!q || qs.includes(null) || p.log.some((l) => !question(l.id))) return false;
  deck = qs; log = p.log; streak = p.streak; lock = p.lock;
  item = { q, order: p.item.order, t: p.item.t, pick: p.item.pick, credits: p.item.credits };
  return true;
}

/* ---------- The dialog ---------- */
const bonus = (t) => (t <= SET.BONUS_FULL ? SET.BONUS : Math.max(0, SET.BONUS * (1 - (t - SET.BONUS_FULL) / (SET.BONUS_END - SET.BONUS_FULL))));
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
function show() {
  if (open || !item) return;
  open = true;
  UI.openModal('terminal', { backdropClose: false, onClose: () => { open = false; E.terminalClosed(); } });
  render(); say('');
  $('tStem').focus({ preventScroll: true });
}
const close = () => UI.closeModal('terminal');
// One choice's button; shown: answers are shown, so the right one and the player's pick are marked (the review uses it too)
function choiceRow(q, orig, pos, pick, shown) {
  const b = el('button', 'eh-choice state-layer'), body = el('span', 'eh-cbody'), right = orig === q.answer, mine = orig === pick;
  b.type = 'button'; b.dataset.orig = orig;
  b.append(el('span', 'eh-letter', LETTERS[pos]), body);
  b.firstChild.setAttribute('aria-hidden', 'true');
  body.append(el('span', 'sr-only', `Choice ${LETTERS[pos]}: `), el('span', '', q.choices[orig]));
  if (shown && right) b.classList.add('is-answer'); else if (shown && mine) b.classList.add('is-wrong');
  if (shown && (right || mine)) {
    const tag = el('span', 'eh-tag', right ? (mine ? ' Your answer: correct' : ' Correct answer') : ' Your answer: incorrect');
    tag.prepend(window.APPSYCH_UI.glyph(right ? 'check' : 'cross'));
    body.append(tag);
  }
  return b;
}
function render() {
  const q = item.q, done = item.pick !== null;
  drawn = item;
  $('tStem').textContent = q.stem;
  window.APPSYCH_FIGURES.mount($('tFigure'), q.figure);
  window.APPSYCH_QUESTION_NOTICE.mount($('tNotice'), q);
  const list = $('tChoices');
  list.textContent = '';
  item.order.forEach((orig, pos) => {
    const li = el('li'), b = choiceRow(q, orig, pos, item.pick, done);
    if (done) b.setAttribute('aria-disabled', 'true');
    b.addEventListener('click', () => choose(orig));
    li.append(b); list.append(li);
  });
  $('tResult').hidden = !done;
  if (done) {
    const right = item.pick === q.answer;
    $('tResult').className = 'eh-result ' + (right ? 'is-right' : 'is-wrong');
    $('tResult').textContent = ` ${right ? 'Correct' : 'Incorrect'}: ${E.signed(item.credits)} credits`;
    $('tResult').prepend(window.APPSYCH_UI.glyph(right ? 'check' : 'cross'));
  }
  $('tBonus').hidden = done;
  $('tNext').hidden = !done;
  $('tSkip').hidden = done;
  shown = {}; draw();
}
// The parts that change with time: the bonus bar, the locked Next button. Only a changed value touches the page.
let shown = {};
function put(key, v, how) { if (shown[key] !== v) { shown[key] = v; how(v); } }
function draw() {
  if (drawn !== item) return;
  if (item.pick === null) {
    const b = bonus(item.t);
    put('bar', Math.round(b / SET.BONUS * 200) / 200, (v) => { $('tBar').style.transform = `scaleX(${v})`; });
    put('bonus', Math.round(b), (v) => { $('tBonusN').textContent = '+' + v; });
  } else {
    put('lock', Math.max(0, Math.ceil(lock)), (v) => {
      $('tNext').textContent = v ? `Next question in ${v}` : 'Next question';
      $('tNext').setAttribute('aria-disabled', v ? 'true' : 'false');
    });
  }
}
function choose(orig) {
  if (!open || drawn !== item || item.pick !== null || GAME.state !== 'play') return;
  const right = orig === item.q.answer, n = right ? SET.RIGHT + Math.round(bonus(item.t)) : -SET.WRONG;
  item.pick = orig; item.credits = n;
  streak = right ? Math.max(1, streak + 1) : Math.min(-1, streak - 1);
  lock = right ? 0 : SET.LOCK;
  GAME.answered++; if (right) GAME.right++;
  E.addCredits(n);
  record(right);
  render();
  const line = E.story.answerLine(right, streak, GAME.credits);
  say(line);
  announce(`${right ? 'Correct' : `Incorrect. The answer is ${LETTERS[item.order.indexOf(item.q.answer)]}`}. ${n < 0 ? 'Minus' : 'Plus'} ${Math.abs(n)} credits; you have ${GAME.credits}. ${line}`);
  E.sound(right ? 'right' : 'wrong');
  E.saveNow();
  $('tNext').focus({ preventScroll: true });
}
function record(right) { log.push({ id: item.q.id, order: item.order, pick: item.pick, right, secs: Math.round(item.t), credits: item.credits }); }
function next() {
  if (!open || drawn !== item || item.pick === null || lock > 0) return;
  deal(); swap(); E.saveNow();
}
function skip() {
  if (!open || drawn !== item || item.pick !== null) return;
  record(null);
  if (deck.length) deck.push(item.q);   // with nothing left in the deck, the reshuffle brings it back
  deal(); swap(); E.saveNow();
  say(E.story.line('skip'));
}
// The new question fades through; until it's drawn (drawn !== item) no key or click counts
function swap() {
  UI.motion.through($('tQuestion'), () => { render(); dlg.scrollTop = 0; $('tStem').focus({ preventScroll: true }); });
}
function say(text, tag) { $('tSay').textContent = text; $('tSayTag').textContent = tag || 'B.F. 9000'; $('tSayBox').classList.toggle('is-empty', !text); }   // an empty line keeps its room, so the buttons don't move
// While the dialog is open the rest of the page is inert, so screen readers are told things from inside it
function announce(text) { const l = $('tLive'); l.textContent = ''; setTimeout(() => { l.textContent = text; }, 30); }

$('tNext').addEventListener('click', next);
$('tSkip').addEventListener('click', skip);
$('tBack').addEventListener('click', close);
dlg.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;   // a walking key still held down (A, D) isn't an answer
  const k = e.key.toUpperCase(), i = '1234'.indexOf(k) >= 0 ? +k - 1 : LETTERS.indexOf(k);
  if (i >= 0 && item && i < item.order.length) { e.preventDefault(); choose(item.order[i]); }
  else if (e.key === 'Enter' && item.pick !== null && !(e.target.closest('button') && e.target !== $('tNext')) && !e.target.closest('summary')) { e.preventDefault(); next(); }
});

/* ---------- The strip at the top (from the HUD, script.js) ---------- */
let strip = '';
function status(s) {
  if (!open) return;
  const key = JSON.stringify(s);
  if (key === strip) return;
  strip = key;
  $('tHyper').textContent = s.hyper; $('tHorizon').textContent = s.horizon; $('tHorizonS').textContent = s.word;
  $('tHorizonBox').dataset.mode = s.mode; $('tHorizonBox').classList.toggle('is-low', s.low);
  $('tCredits').textContent = s.credits; $('tCreditsS').textContent = s.change;
  $('tCreditsBox').dataset.mode = s.changeMode;
  $('tDown').innerHTML = s.down.map((d) => `<li>${E.icon('broken', 'eh-ico-s')}<span></span></li>`).join('') || '<li class="is-ok"></li>';
  if (s.down.length) s.down.forEach((d, i) => { $('tDown').children[i].lastChild.textContent = `${d.name}: door ${d.cost} credits`; });
  else $('tDown').firstChild.textContent = 'All systems OK';
}

function tick(dt) {
  if (lock > 0) lock -= dt;
  if (!open || !item) return;
  if (item.pick === null && drawn === item) item.t += dt;
  draw();
}
ready();

return { question, choiceRow, pack, unpack, newGame, open: show, close, tick, choose, next, status, say, announce, picker, get isOpen() { return open; }, get log() { return log; }, get item() { return item; }, get deck() { return deck; }, bonus };
};
