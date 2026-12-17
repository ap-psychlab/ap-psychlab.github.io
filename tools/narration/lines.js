/* Prints a lesson's narration lines as JSON, for tools/narration/render.py.
 *   node tools/narration/lines.js unit-0/normal-distributions
 * Loads the activity's board.js, charts.js and lesson.js (whichever exist) with a stub window,
 * then reads APPSYCH_ND.SLIDES. Output: [{ id: "1-1", n: 1, text: "…" }, …]; n counts a slide's
 * lines from 1; text is the line's `say` if it has one, else its `t`. A slide whose Your turn has
 * a prompt also gets { id, n: "turn", text: "<prompt>" } (its `say` if it has one), and each tag
 * once ("Your turn", or a turn's own tag) as { id: "tag", n: "your-turn", text }: a recording of
 * its own. text is the lesson's TAG_SAY for that tag if it has one, else the tag ended with a
 * period. Said in one breath with the prompt, Kokoro raised the pitch on "turn" (about 320 Hz,
 * then back up into the prompt, whether a colon or a period followed); alone it falls like a
 * finished statement. The card still shows the tag as written ("What next?"). Each later prompt in
 * a turn.more gets { id, n: "turn-2", text } (then "turn-3" …; a { t, say } entry is read like a
 * line).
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
const out = [], tags = {};
// The same rule as player.js's tagClip: "What next?" → "what-next"
const tagSlug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
win.APPSYCH_ND.SLIDES.forEach(function (s) {
  (s.lines || []).forEach(function (l, i) { out.push({ id: s.id, n: i + 1, text: typeof l === 'string' ? l : (l.say || l.t) }); });
  const t = s.turn;
  if (t && (t.say || t.prompt)) {
    const tag = t.tag || 'Your turn', slug = tagSlug(tag);
    const said = (win.APPSYCH_ND.TAG_SAY || {})[tag] || tag.replace(/[.?!:]+$/, '') + '.';
    if (!tags[slug]) { tags[slug] = 1; out.push({ id: 'tag', n: slug, text: said }); }
    out.push({ id: s.id, n: 'turn', text: t.say || t.prompt });
  }
  ((t && t.more) || []).forEach(function (m, k) { out.push({ id: s.id, n: 'turn-' + (k + 2), text: typeof m === 'string' ? m : (m.say || m.t) }); });
});
process.stdout.write(JSON.stringify(out));
