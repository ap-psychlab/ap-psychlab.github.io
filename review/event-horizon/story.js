/* Event Horizon — who says what: the intro, the lines during play and the speech bubbles.
   script.js calls APPSYCH_EVENT_HORIZON.story(E) once, with the game's shared object E (its header lists it).

   One bubble shows at a time, so there is one thing to read; a line that has to wait is queued, and dropped if it
   is still waiting after STALE seconds (it would be about something that's over). A bubble stays up long enough to
   read (READ), points at its speaker, and stays inside the stage. Bubbles are HTML in the #ui overlay (hidden from
   screen readers), so every line also goes through announce(). While the terminal is open, a line shows there instead
   (its dialog covers the ship).
     story.say(who, text, { at, below, now, after })   at: where the bubble points, ship units (default: the speaker's
                                                place); below: hang it under that point; now: replace what's showing;
                                                after: wait this many seconds first
     story.on(event, info)                      something happened in the game: say something about it (EVENTS)
     story.intro(done)   .advance()   .skip()   the opening scene: next line, or straight to the end
     story.line(key, words)                     one of LINES[key], in turn, with {words} filled in
     story.answerLine(right, streak, credits)   his line in the terminal after an answer
     story.tick(dt)   story.place()   story.clear()                                                                */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).story = function (E) {
'use strict';
const STALE = 6, READ = { min: 3, base: 1.4, perLetter: .055 };   // seconds

// tag: the name on the bubble
const SPEAKERS = {
  bf: { tag: 'B.F. 9000' }, captain: { tag: 'Captain' }, engineer: { tag: 'Engineer' }, navigator: { tag: 'Navigator' }
};
// The opening scene, line by line. doors: every door is open until this line, then they shut.
const INTRO = [
  { who: 'captain', text: 'The hyperdrive needs ten minutes. The black hole may not give us that.' },
  { who: 'bf', text: 'I have locked the engine room, reactor, life support and shield bay.', doors: true },
  { who: 'engineer', text: 'Why?' },
  { who: 'bf', text: 'I will unlock them for credits. You earn credits by answering psychology questions.' },
  { who: 'navigator', text: 'How contrived.' },
  { who: 'bf', text: 'I prefer “reinforcement schedule.”' },
  { who: 'captain', text: 'You’re on repairs, Cadet. Start at the main terminal.' }
];
// Said now and then when nothing else is (QUIET: seconds between, at random)
const QUIET = [40, 70];
const QUIPS = [
  ['engineer', 'I could fix it faster if the doors worked.'],
  ['bf', 'I could open the doors for free. I could.'],
  ['navigator', 'I have a cognitive map of every exit. It’s blank.'],
  ['captain', 'Steady, everyone. Mostly steady.'],
  ['bf', 'Every credit brings you closer to the next credit.'],
  ['engineer', 'That noise is normal. Probably.'],
  ['navigator', 'New course: away from the black hole. Please.'],
  ['bf', 'Free will is an illusion. The doors are not.'],
  ['captain', 'Nobody touch the big red eye.'],
  ['engineer', 'Who gives an AI the door codes?'],
  ['navigator', 'I looked straight at it. I do not recommend that.'],
  ['bf', 'Your behavior is being recorded. All of it.']
];
// B.F. 9000's voice: dry, smug, a strict behaviorist.
const LINES = {
  first: ['A failure: {room}. The door opens for {cost} credits.'],
  failure: ['Another failure: {room}. That door is {cost} credits.', '{Room} is down. {cost} credits, please.', 'Now {room}. The price is {cost} credits.'],
  repaired: ['Repair recorded. Adequate.', 'You fixed it. I will adjust my predictions.', 'Desired behavior observed.'],
  paid: ['Payment accepted.', 'Token accepted. I do enjoy a token economy.', 'A fair exchange. For me.'],
  poor: ['The door costs {cost} credits. You have {have}.', '{cost} credits, please. I count {have}.'],
  right: ['Correct. Behavior reinforced.', 'Correct. Credits delivered at once, for best results.', 'Correct. Do that again.', 'Correct. I will allow it.'],
  wrong: ['Incorrect. Credits removed. That is negative punishment.', 'Incorrect. Please emit a different response.', 'Incorrect. No credits for guessing.'],
  hot: ['Three in a row. Continuous reinforcement suits you.'],
  cold: ['Three misses in a row. Extinction seems likely.'],
  negative: ['Your balance is below zero. I find that motivating.', 'You now owe me credits. Do keep responding.'],
  skip: ['Skipped. Avoidance noted.', 'Skipped. It will be back.'],
  working: ['No fault detected. Request denied.', 'That room is fine. Request denied.', 'Nothing is broken in there. Yet.']
};

// After an answer: the balance or a streak if there's something to say about it, else right or wrong
function answerLine(right, streak, credits) {
  if (!right && credits < 0) return line('negative');
  if (streak === 3) return line('hot');
  if (streak === -3) return line('cold');
  return line(right ? 'right' : 'wrong');
}

// What gets said when something happens. info comes from script.js.
const EVENTS = {
  failure: (i) => say('bf', line(i.first ? 'first' : 'failure', { room: i.room.toLowerCase(), Room: i.room, cost: i.cost }), { after: 1.6 }),
  paid: (i) => say('bf', line('paid'), { at: i.at, below: i.below, now: true }),
  repaired: (i) => { if (i.count % 2) say('bf', line('repaired'), { after: 1 }); },
  minute: () => say('navigator', 'One minute to the event horizon!', { now: true }),
  low: () => say('captain', 'Thirty seconds to the event horizon, Cadet!', { now: true })
};
// The summary's closing line (ending.js)
const ENDINGS = { won: ['Captain', 'Well done, Cadet. Drinks are on B.F. 9000.'], lost: ['B.F. 9000', 'The experiment has concluded.'] };
function on(event, info) { EVENTS[event](info || {}); }

const turn = {};
function line(key, words) {
  const set = LINES[key], n = turn[key] || 0;
  turn[key] = n + 1;
  return set[n % set.length].replace(/\{(\w+)\}/g, (m, k) => (words && k in words ? words[k] : m));
}

let now = null, queue = [], scene = null, quiet = 0, quips = [];
const rand = () => Math.random();
const nextQuiet = () => { quiet = QUIET[0] + rand() * (QUIET[1] - QUIET[0]); };
function say(who, text, o) {
  const item = Object.assign({ who, text, wait: 0, after: 0 }, o);
  nextQuiet();
  if (item.now) { queue = []; hide(); }
  if (now || item.after) queue.push(item); else show(item);
}
function show(item) {
  const S = SPEAKERS[item.who];
  if (E.terminal.isOpen) { E.terminal.say(item.text, S.tag); E.announce(`${S.tag}: ${item.text}`); return; }
  const el = document.createElement('div');
  el.className = 'eh-bubble'; el.dataset.who = item.who;
  el.innerHTML = '<div class="eh-bubble-in"><b></b><span></span></div>';
  el.querySelector('b').textContent = S.tag;
  el.querySelector('span').textContent = item.text;
  E.ui.appendChild(el);
  now = Object.assign(item, { el, left: Math.max(READ.min, READ.base + READ.perLetter * item.text.length) });
  if (!now.at) now.at = E.speakerAt(item.who);
  place();
  E.announce(`${S.tag}: ${item.text}`);
  E.sound(item.who === 'bf' ? 'bf' : 'crew');
}
function hide() {
  if (!now) return;
  const el = now.el;
  now = null;
  el.classList.add('is-going');
  setTimeout(() => el.remove(), 160);   // the fade's length (style.css)
}
// Points the bubble's tail at its speaker, above that spot unless there's no room (or item.below)
function place() {
  if (!now) return;
  const el = now.el, W = E.stage.clientWidth, H = E.stage.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
  const [x, y] = E.toStage(now.at[0], now.at[1]), gap = 10, below = now.below ? y + gap + h < H - 4 : y - gap - h < 4;
  const left = Math.round(Math.max(6, Math.min(W - w - 6, x - w / 2))), top = Math.round(Math.max(4, below ? y + gap : y - gap - h));
  el.classList.toggle('is-below', below);
  el.style.transform = `translate(${left}px, ${top}px)`;
  el.style.setProperty('--tail', Math.round(Math.max(16, Math.min(w - 16, x - left))) + 'px');
}
function tick(dt) {
  if (now && (now.left -= dt) <= 0) hide();
  if (scene) { if (!now && (scene.gap -= dt) <= 0) introNext(); return; }
  queue.forEach((q) => { if (q.after > 0) q.after -= dt; else q.wait += dt; });
  queue = queue.filter((q) => q.wait < STALE);
  const i = now ? -1 : queue.findIndex((q) => q.after <= 0);
  if (i >= 0) return show(queue.splice(i, 1)[0]);
  if (now || queue.length || E.terminal.isOpen || E.GAME.repair || E.GAME.horizon < 30) return;
  if ((quiet -= dt) > 0) return;
  if (!quips.length) { quips = QUIPS.slice(); for (let k = quips.length - 1; k > 0; k--) { const r = Math.floor(rand() * (k + 1)); [quips[k], quips[r]] = [quips[r], quips[k]]; } }
  say(...quips.pop());
}
function clear() { queue = []; scene = null; nextQuiet(); if (now) { now.el.remove(); now = null; } }

/* The opening scene: each line stays long enough to read, or until advance() */
function intro(done) { clear(); scene = { i: 0, gap: .6, done }; E.introDoors(true); }
function introNext() {
  const l = INTRO[scene.i++];
  if (!l) return skip();
  if (l.doors) E.introDoors(false);
  scene.gap = .3;
  show(Object.assign({}, l));
}
function advance() { if (!scene) return; hide(); scene.gap = .16; }
function skip() {
  if (!scene) return;
  const done = scene.done;
  scene = null; hide(); E.introDoors(false);
  done();
}

return { say, on, line, answerLine, tick, place, clear, intro, advance, skip, ENDINGS, get speaker() { return now ? now.who : null; }, get queue() { return queue; }, quip: () => { quiet = 0; } };
};
