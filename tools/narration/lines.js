/* Prints a lesson's narration lines as JSON, for tools/narration/render.py.
 *   node tools/narration/lines.js unit-0/normal-distributions
 * Loads the activity's board.js, charts.js and lesson.js (whichever exist) with a stub window,
 * then reads APPSYCH_ND.SLIDES. Output: [{ id: "1-1", n: 1, text: "…" }, …]; n counts a slide's
 * lines from 1; text is the line's `say` if it has one, else its `t`.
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
win.APPSYCH_ND.SLIDES.forEach(function (s) {
  (s.lines || []).forEach(function (l, i) { out.push({ id: s.id, n: i + 1, text: typeof l === 'string' ? l : (l.say || l.t) }); });
});
process.stdout.write(JSON.stringify(out));
