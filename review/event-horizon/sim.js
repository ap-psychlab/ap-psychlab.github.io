/* Event Horizon — simulated players, for balancing. Test tool: script.js loads this file only with ?sim.
   Plays thousands of games in numbers alone (no drawing), with the real SETTINGS and the real walking distances
   (walk.js), and shows how often each kind of player wins, in a table under the ship.
   A player answers questions at the terminal; when something is broken and there's enough credit, finishes the question
   on screen, walks there, pays, repairs, and moves on to the next affordable failure or back to the terminal.
     __ehSim.run(n, changes)   the same table for n games with some SETTINGS changed, e.g. { DRAIN: .8 }                */
(function () {
'use strict';
const PLAYERS = [   // share of right answers, seconds to answer, slowness getting around (extra seconds a trip)
  ['Perfect', 1, 12, 1], ['Good', .75, 20, 2], ['Average', .6, 25, 3], ['Weak', .45, 30, 4], ['Guessing', .25, 6, 3]];
window.APPSYCH_EVENT_HORIZON.sim = function (E) {
  const { ROOMS, walk } = E, T = [1112, 512], near = (r) => [r.door.x, r.at.y + (r.door.side === 's' ? 60 : -60)];
  const D = {};
  const spots = { t: T }; ROOMS.forEach((r) => { spots[r.id] = near(r); });
  Object.keys(spots).forEach((a) => Object.keys(spots).forEach((b) => { D[a + b] = a === b ? 0 : walk.distance(spots[a], spots[b]); }));
  function game(S, [, skill, secs, slow]) {
    const st = { t: 0, h: S.HORIZON, credits: S.CREDITS, next: 0, last: null, down: {}, fixed: 0, answered: 0, right: 0, repairing: false };
    // time passes: failures come, the clock drains; false when the game is over
    const pass = (s) => {
      for (let d = .25; s > 0; s -= d) {
        const dt = Math.min(d, s); st.t += dt;
        while (st.next < S.FAILURES.length && st.t >= S.FAILURES[st.next][0]) {
          const cost = S.FAILURES[st.next++][1], ok = ROOMS.filter((r) => !(r.id in st.down)), fresh = ok.filter((r) => r.id !== st.last), pool = fresh.length ? fresh : ok;
          if (pool.length) { const r = pool[Math.floor(Math.random() * pool.length)].id; st.down[r] = cost; st.last = r; }
        }
        if (Object.keys(st.down).length && !st.repairing) st.h -= S.DRAIN * dt;
        if (st.t >= S.HYPERDRIVE || st.h <= 0) return false;
      }
      return true;
    };
    let at = 't';
    for (;;) {
      const id = Object.keys(st.down).filter((r) => st.down[r] <= st.credits).sort((a, b) => D[at + a] - D[at + b])[0];
      if (id) {
        if (!pass(D[at + id] / S.SPEED + slow)) break;
        at = id; st.credits -= st.down[id]; st.repairing = true;
        const on = pass(S.REPAIR_TIME); st.repairing = false;
        if (!on) break;
        delete st.down[id]; st.h = Math.min(S.HORIZON, st.h + S.REPAIR_BONUS); st.fixed++;
        continue;
      }
      if (at !== 't') { if (!pass(D[at + 't'] / S.SPEED + slow)) break; at = 't'; continue; }
      const q = secs * (.6 + Math.random() * .8);
      if (!pass(q)) break;
      st.answered++;
      if (Math.random() < skill) { st.right++; st.credits += S.RIGHT + Math.round(q <= S.BONUS_FULL ? S.BONUS : Math.max(0, S.BONUS * (1 - (q - S.BONUS_FULL) / (S.BONUS_END - S.BONUS_FULL)))); if (!pass(1.5)) break; }
      else { st.credits -= S.WRONG; if (!pass(S.LOCK)) break; }
    }
    return Object.assign(st, { won: st.h > 0 });
  }
  function run(n, changes) {
    const S = Object.assign({}, E.SETTINGS, changes);
    return PLAYERS.map((p) => {
      const g = Array.from({ length: n || 2000 }, () => game(S, p)), mean = (f) => Math.round(g.reduce((a, x) => a + f(x), 0) / g.length);
      return { player: p[0], wins: Math.round(100 * g.filter((x) => x.won).length / g.length) + '%', answered: mean((x) => x.answered), repairs: mean((x) => x.fixed), left: mean((x) => Math.max(0, x.h)), credits: mean((x) => x.credits) };
    });
  }
  window.__ehSim = { run, distances: D };
  const rows = run(), box = document.createElement('section');
  box.className = 'card eh-dev'; box.id = 'sim';
  box.innerHTML = '<strong>Simulated players (2,000 games each)</strong><table class="rs-table"><thead><tr><th>Player</th><th>Wins</th><th>Answered</th><th>Repairs</th><th>Horizon left, s</th><th>Credits left</th></tr></thead><tbody>' +
    rows.map((r) => `<tr>${Object.values(r).map((v) => `<td>${v}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
  document.querySelector('main').append(box);
};
})();
