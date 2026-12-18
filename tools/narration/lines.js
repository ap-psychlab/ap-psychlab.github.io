/* Prints a lesson's narration lines as JSON, for tools/narration/render.py.
 *   node tools/narration/lines.js unit-0/normal-distributions
 * Loads the activity's board.js, charts.js and lesson.js (whichever exist) with a stub window,
 * then reads APPSYCH_ND.SLIDES. Output: [{ id: "1-1", n: 1, text: "…" }, …]; n counts a slide's
 * lines from 1; text is the line's `say` if it has one, else its `t`. For a slide's Your turn:
 * its intro as { id, n: "intro", text } (spoken in the tag's place; recorded alone, because said
 * in one breath with the prompt Kokoro raised the pitch at the end of it and ran on into the
 * prompt), its prompt as { id, n: "turn", text } (its `say` if it has one), each later prompt in
 * turn.more as { id, n: "turn-2", text } (then "turn-3" …), and each conclusion in fixed words as
 * { id, n: "done", text } (then "done-2" …): turn.done (a string or a list; a { t, say } entry is
 * read like a line), or for a choices turn its right choice's fb (its fbSay if it has one). The
 * same rule as player.js's dones().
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
win.APPSYCH_ND.SLIDES.forEach(function (s) {
  (s.lines || []).forEach(function (l, i) { out.push({ id: s.id, n: i + 1, text: said(l) }); });
  const t = s.turn;
  if (!t) return;
  if (t.intro) out.push({ id: s.id, n: 'intro', text: t.intro });
  if (t.say || t.prompt) out.push({ id: s.id, n: 'turn', text: t.say || t.prompt });
  (t.more || []).forEach(function (m, k) { out.push({ id: s.id, n: 'turn-' + (k + 2), text: said(m) }); });
  const ok = (t.choices || []).filter(c => c.ok)[0];
  const done = t.done != null ? [].concat(t.done) : ok ? [{ t: ok.fb, say: ok.fbSay }] : [];
  done.forEach(function (d, k) { out.push({ id: s.id, n: k ? 'done-' + (k + 1) : 'done', text: said(d) }); });
});
process.stdout.write(JSON.stringify(out));
