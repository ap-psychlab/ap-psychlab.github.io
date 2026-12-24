/* Event Horizon — a game in progress, saved on the device.
   script.js calls APPSYCH_EVENT_HORIZON.save(E) once, with the game's shared object E (its header lists it).
     save.now()      save the game (in play only); script.js calls it on every failure, repair, payment and pause,
                     terminal.js on every answer, skip and new question
     save.begin()    a new game starts: note its topics
     save.tick(dt)   …and every EVERY seconds of mission time (the player's spot, the clocks)
     save.load()     put the current course's game back; true if there was one that still fits. The caller pauses it
     save.drop()     forget the current course's game (it ended, or the player started over)
   Saved as "event-horizon.game" (APPSYCH_UI.store): { version, slots: { <course id>: game } }, so a course change never
   loses one. A game that no longer fits is dropped without asking: another version, other topics (sig), a question
   gone from the bank. Finished games aren't saved. Nothing is saved or restored under ?seed, so a seeded run repeats.
   A repair in progress is saved as still broken. Change what's saved, and VERSION goes up. */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).save = function (E) {
'use strict';
const { UI, GAME, SYS, PL, ROOMS, DOORS } = E, KEY = 'event-horizon.game', VERSION = 1, EVERY = 5;
const FIELDS = ['t', 'horizon', 'next', 'last', 'credits', 'earned', 'answered', 'right', 'repairs', 'failures', 'doorsPaid', 'warned'];
const off = E.SEED !== null, round = (n) => Math.round(n * 100) / 100;
let since = 0, made = '';   // made: the topics of the game in play (a course change moves the picker before the old game is saved)

function sig() {   // the topics the game was made from
  const p = E.terminal.picker, t = p.topics();
  return t.view + ':' + t.ids.slice().sort().join(',') + (p.unitExam() ? ':exam' : '');
}
function read() { const d = UI.store.get(KEY, null); return d && d.version === VERSION && d.slots ? d : { version: VERSION, slots: {} }; }
function now(course) {
  if (off || GAME.state !== 'play') return;
  since = 0;
  const g = { sig: made, at: [round(PL.x), round(PL.y), PL.dir], terminal: E.terminal.pack(),
    sys: ROOMS.map((r) => { const S = SYS[r.id]; return S.state === 'ok' ? null : [S.fail, S.cost]; }),
    doors: DOORS.map((d) => (d.want && !d.dev ? (d.visited ? 2 : 1) : 0)) };
  FIELDS.forEach((k) => { g[k] = typeof GAME[k] === 'number' ? round(GAME[k]) : GAME[k]; });
  const d = read();
  d.slots[course || UI.course.get()] = g;
  UI.store.set(KEY, d);
}
function tick(dt) { if ((since += dt) >= EVERY) now(); }
function drop() {
  if (off) return;
  const d = read(), c = UI.course.get();
  if (!d.slots[c]) return;
  delete d.slots[c];
  if (Object.keys(d.slots).length) UI.store.set(KEY, d); else UI.store.remove(KEY);
}
function load() {
  if (off) return false;
  const g = read().slots[UI.course.get()];
  if (!g) return false;
  try {
    if (g.sig !== sig() || FIELDS.some((k) => !(k in g))) throw new Error('other topics');
    E.resetGame();
    if (!E.terminal.unpack(g.terminal)) throw new Error('a question is gone');
    FIELDS.forEach((k) => { GAME[k] = g[k]; });
    ROOMS.forEach((r, i) => { if (g.sys[i]) Object.assign(SYS[r.id], { state: 'broken', fail: g.sys[i][0], cost: g.sys[i][1] }); });
    DOORS.forEach((d, i) => { if (g.doors[i]) { Object.assign(d, { want: true, open: true, t: 1, visited: g.doors[i] === 2 }); E.drawDoor(d); } });
    [PL.x, PL.y, PL.dir] = g.at;
    E.hole.size = 1 - GAME.horizon / E.SETTINGS.HORIZON;
    if (!E.free(PL.x, PL.y)) Object.assign(PL, { x: E.SETTINGS.START.x, y: E.SETTINGS.START.y });   // the floor plan changed since
    return true;
  } catch (e) { drop(); return false; }
}
return { now, tick, load, drop, KEY, begin: () => { made = sig(); } };
};
