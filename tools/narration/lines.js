/* Prints a lesson's narration lines as JSON, for tools/narration/render.py.
 *   node tools/narration/lines.js unit-0/normal-distributions
 * Loads the activity's board.js, charts.js and lesson.js (whichever exist) with a stub window,
 * then reads APPSYCH_ND.SLIDES and APPSYCH_ND.OPENERS. Output: [{ id: "1-1", n: 1, text: "…" }, …];
 * n counts a slide's lines from 1; text is what the voice says: the line's `say` if it has one,
 * else its `t`. For a slide's Your turn:
 *   intro      { id, n: "intro", text }: spoken in the tag's place; recorded alone, because said in
 *              one breath with the prompt Kokoro raised the pitch at its end and ran on
 *   turn       its prompt (its `say` if it has one); turn-2, turn-3 … the prompts in turn.more
 *   done       each conclusion in fixed words (then done-2 …): turn.done (a string or a list), or
 *              for a choices turn its right choice's fb. The same rule as player.js's dones().
 *   q1, q2 …   the quick check's questions (turn.questions[].q), with card: the text shown
 *   fb-1 …     every feedback text in fixed words, once each even when choices share it, with
 *              card: the text shown (the player finds a recording by it): turn.fb's values, the
 *              fb of turn.choices, turn.options and each question's choices, in that order. Not
 *              a text already recorded as a conclusion.
 * And { id: "opener", n: "right" (then "right-2" …) | "wrong" …, text }: OPENERS, spoken before
 * recorded feedback. A { t, say } entry is read like a line; a choice's fbSay is its fb's say.
 * Feedback the voice reads drops a leading "Correct." (the right opener takes its place), so the
 * card can keep it without a `say` on every choice.
 * fb numbers follow the order above, so a slide whose feedback changed is rendered whole.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.resolve(process.argv[2] || '.');
const win = {};
const ctx = vm.createContext({
  window: win, console: console,
  document: { documentElement: {}, createElement: () => ({ getContext: () => ({}) }) },
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  matchMedia: () => ({ matches: false })
});
win.matchMedia = ctx.matchMedia;
['board.js', 'charts.js', 'lesson.js'].forEach(function (f) {
  const p = path.join(dir, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f });
});
const out = [];
const said = x => typeof x === 'string' ? x : (x.say || x.t);
const shown = x => typeof x === 'string' ? x : x.t;
const voiced = x => said(x).replace(/^Correct\.\s+/, '');
const asFb = c => ({ t: c.fb, say: c.fbSay });
win.APPSYCH_ND.SLIDES.forEach(function (s) {
  (s.lines || []).forEach(function (l, i) { out.push({ id: s.id, n: i + 1, text: said(l) }); });
  const t = s.turn;
  if (!t) return;
  if (t.intro) out.push({ id: s.id, n: 'intro', text: t.intro });
  if (t.say || t.prompt) out.push({ id: s.id, n: 'turn', text: t.say || t.prompt });
  (t.more || []).forEach(function (m, k) { out.push({ id: s.id, n: 'turn-' + (k + 2), text: said(m) }); });
  const ok = (t.choices || []).filter(c => c.ok)[0];
  const done = t.done != null ? [].concat(t.done) : ok ? [asFb(ok)] : [];
  done.forEach(function (d, k) { out.push({ id: s.id, n: k ? 'done-' + (k + 1) : 'done', text: voiced(d) }); });
  (t.questions || []).forEach(function (Q, k) { out.push({ id: s.id, n: 'q' + (k + 1), text: Q.say || Q.q, card: Q.q }); });
  const fbs = Object.keys(t.fb || {}).map(k => t.fb[k]);
  [t.choices, t.options].concat((t.questions || []).map(Q => Q.choices)).forEach(function (list) {
    (list || []).forEach(function (c) { if (c.fb) fbs.push(asFb(c)); });
  });
  const seen = {}, doneCards = done.map(shown);
  fbs.forEach(function (f) {
    const card = shown(f);
    if (seen[card] || doneCards.indexOf(card) >= 0) return;
    seen[card] = 1;
    out.push({ id: s.id, n: 'fb-' + Object.keys(seen).length, text: voiced(f), card: card });
  });
});
const O = win.APPSYCH_ND.OPENERS || {};
Object.keys(O).forEach(function (kind) {
  [].concat(O[kind]).forEach(function (t, k) { out.push({ id: 'opener', n: k ? kind + '-' + (k + 1) : kind, text: t }); });
});
process.stdout.write(JSON.stringify(out));
