/* Memory Span Test — short-term memory span (CED 2.5.A.1, 2.3.A.3)
 *
 * Simon-style: each round adds one random color; the player repeats the whole sequence.
 * The game ends at the first mistake. Score = the longest sequence repeated correctly.
 *
 * Test options (URL):
 *   ?seed=N   the colors come from a seeded stream (N is any whole number), so a reload repeats
 *             every run exactly. Never written to the address.
 *
 * Title bar, ⓘ, sound, the restart question (APPSYCH_UI.confirm) and the pause hook come from
 * ../../shared/ui.js (APPSYCH_UI); finished results from ../../shared/results.js. Sound is the site-wide saved setting; tone()
 * checks APPSYCH_UI.sound.playable() (on, and the page has had a click), so no AudioContext is made
 * before the browser allows one.
 * No saved progress (plan, Facts): a run lasts a minute or two, and resuming after a reload would
 * replay a sequence the player has already seen.
 *
 * States: idle (before the first run), watch (sequence playing), input (player's turn),
 * wait (correct; next round starts in 1 s), paused (the restart question, a popover, a dialog or
 * a hidden tab stopped a watch or wait; `was` holds which), over.
 * Finished results (recipe Finished Results): a run ends at game over (the first mistake) and
 * records only its score as "Best span" (higher wins); no settings, count or past attempts: the
 * experiment's point is the span. A restart mid-run records nothing. The Best tile shows the saved
 * best, read fresh after each game; with storage blocked, this visit's best instead.
 * token cancels async work: playback and the wait before the next round check it after every
 * await or timer; pausing, restarting and game over bump it.
 */
(function () {
  'use strict';

  var UI = window.APPSYCH_UI || null;
  var NAMES = ['Red', 'Green', 'Yellow', 'Blue'], LET = ['R', 'G', 'Y', 'B'];
  var FREQ = [261.63, 329.63, 392.00, 493.88]; // C4, E4, G4, B4
  var KEYS = { r: 0, g: 1, y: 2, b: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
  var pads = [].slice.call(document.querySelectorAll('.pad'));
  var $ = function (id) { return document.getElementById(id); };
  var statusEl = $('status'), startBtn = $('startBtn'), restartBtn = $('restartBtn');
  var stacked = window.matchMedia ? window.matchMedia('(max-width: 999px)') : null;  // .split stacks
  var results = window.APPSYCH_RESULTS ? window.APPSYCH_RESULTS.create({
    best: { label: 'Best span' },
    empty: 'Finish a game to see your best span here.'
  }) : null;
  var seq = [], pos = 0, score = 0, best = 0, state = 'idle', was = null, entered = [], token = 0, ctx = null;

  // ?seed=N: a seeded stream (mulberry32) instead of Math.random, for repeatable test runs.
  var SEED = /^\d+$/.test(new URLSearchParams(location.search).get('seed') || '')
    ? Number(new URLSearchParams(location.search).get('seed')) : null;
  var random = SEED === null ? Math.random : (function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  })(SEED);

  function say(t) { statusEl.textContent = t; }
  function updateStats() {
    $('roundV').textContent = seq.length; $('scoreV').textContent = score; $('bestV').textContent = shownBest();
  }
  // The saved best (another tab's games included), or this visit's best when nothing can be saved.
  function shownBest() {
    if (results && results.available) { var b = results.best(''); return b ? b.value : 0; }
    return best;
  }
  function setPads(enabled) { pads.forEach(function (p) { p.disabled = !enabled; }); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function inRun() { return state === 'watch' || state === 'input' || state === 'wait'; }

  /* ---------- Sound (Web Audio) ---------- */
  function audio() {
    try {
      if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
      if (ctx && ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, dur, type, vol) {
    if (!UI || !UI.sound.playable()) return;
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime, d = dur / 1000;
    o.type = type || 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  function buzz() { tone(110, 450, 'sawtooth', 0.18); }

  /* ---------- Playback ---------- */
  function flash(i, ms) {
    pads[i].classList.add('lit'); tone(FREQ[i], ms);
    return sleep(ms).then(function () { pads[i].classList.remove('lit'); });
  }

  // Faster every 5 rounds, down to 350 ms on / 150 ms gap.
  function timing() {
    var step = Math.floor((seq.length - 1) / 5);
    return { on: Math.max(350, 600 - step * 50), gap: Math.max(150, 250 - step * 20) };
  }

  async function playback() {
    if (covered()) { pause('watch'); return; }   // e.g. Keep playing while the tab is hidden
    var my = ++token, t = timing();
    state = 'watch'; setPads(false);
    say('Watch…');
    await sleep(600);
    for (var k = 0; k < seq.length; k++) {
      if (my !== token) return;
      await flash(seq[k], t.on);
      if (my !== token) return;
      await sleep(t.gap);
    }
    if (my !== token) return;
    state = 'input'; pos = 0; entered = []; setPads(true);
    yourTurn();
  }
  function yourTurn() {
    say(pos ? 'Your turn: keep going from color ' + (pos + 1) + ' of ' + seq.length + '.'
      : 'Your turn: repeat ' + seq.length + ' color' + (seq.length > 1 ? 's' : '') + '.');
  }

  function nextRound() {
    seq.push(Math.floor(random() * 4));
    updateStats(); playback();
  }

  function startGame() {
    if (UI && UI.sound.playable()) audio();
    token++;
    seq = []; score = 0; pos = 0; entered = [];
    $('over').hidden = true;
    startBtn.hidden = true; restartBtn.disabled = false;
    nextRound();
  }

  /* ---------- Game over ---------- */
  function chips(arr, badIdx) {
    return arr.map(function (c, k) {
      return '<span class="chip' + (k === badIdx ? ' bad' : '') + '" data-c="' + c + '" title="' + NAMES[c] + '">' + LET[c] + '</span>';
    }).join('');
  }

  function gameOver() {
    state = 'over'; setPads(false); token++;
    buzz();
    if (score > best) best = score;
    var line = results ? results.finish({ value: score }).text : null;   // "Best span: 7 · New best!"
    $('resultLine').textContent = line || '';
    $('resultLine').hidden = !line;
    updateStats();
    say('Game over. Score: ' + score + '.' + (stacked && stacked.matches ? ' Your results are below.' : ''));
    $('finalV').textContent = score;
    $('finalMsg').textContent = score === 0
      ? 'You missed the first color. Press Play again to try another run.'
      : 'You repeated ' + score + ' color' + (score === 1 ? '' : 's') + ' correctly in a row. You missed one in round ' + seq.length + ' (a sequence of ' + seq.length + ').';
    $('correctRow').innerHTML = chips(seq);
    var bad = entered.length - 1;
    $('enteredRow').innerHTML = chips(entered, bad);
    $('missNote').textContent = '(missed at color ' + (bad + 1) + ')';
    $('over').hidden = false;
    startBtn.textContent = 'Play again'; startBtn.hidden = false; restartBtn.disabled = true;
    startBtn.focus();
  }

  /* ---------- Input ---------- */
  function press(i) {
    if (state !== 'input') return;
    entered.push(i);
    if (i !== seq[pos]) {
      pads[i].classList.add('lit');
      setTimeout(function () { pads[i].classList.remove('lit'); }, 250);
      gameOver(); return;
    }
    flash(i, 280);
    pos++;
    if (pos === seq.length) {
      state = 'wait'; setPads(false);
      score = seq.length;
      updateStats();
      say('Correct! ' + score + ' in a row.');
      var my = token;
      setTimeout(function () { if (my === token && state === 'wait') nextRound(); }, 1000);
    }
  }

  pads.forEach(function (p) { p.addEventListener('click', function () { press(+p.dataset.c); }); });
  // Document listeners still fire behind an open <dialog>, so keys aimed at a dialog or a form
  // field are ignored.
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || state !== 'input') return;
    if (e.target.closest && e.target.closest('input, select, textarea, dialog')) return;
    var k = KEYS[e.key.toLowerCase()];
    if (k !== undefined) { e.preventDefault(); press(k); }
  });

  startBtn.addEventListener('click', startGame);

  /* ---------- Pausing ---------- */
  // A playing sequence or a pending next round stops while something covers the game (the
  // restart question, the ⓘ, another dialog, a hidden tab) and picks up afterwards: a sequence
  // replays from the start, a pending round starts. The player's turn has no clock, so input
  // isn't paused.
  function covered() { return !!(UI && UI.pause && UI.pause.active()); }
  function pause(from) {
    token++; was = from; state = 'paused'; setPads(false);
    say('Paused.');
  }
  function resume() {
    var from = was; was = null;
    if (from === 'watch') playback();
    else if (from === 'wait') nextRound();
    else { state = 'input'; setPads(true); yourTurn(); }
  }
  if (UI && UI.pause) UI.pause.onChange(function (on) {
    if (on && (state === 'watch' || state === 'wait')) pause(state);
    // Resume only a pause the cover made: the restart question resumes in its onAnswer, and the
    // hook reports that dialog closing a moment later, when state is no longer 'paused'.
    else if (!on && state === 'paused' && !confirming) resume();
  });

  /* ---------- Restart (↺): asks only when there's progress to lose ---------- */
  var confirming = false;
  restartBtn.addEventListener('click', function () {
    if (!inRun() && state !== 'paused') return;
    if (!(score > 0 || seq.length > 1) || !UI) { startGame(); return; }
    if (state !== 'paused') pause(state);
    confirming = true;
    var asked = UI.confirm({
      title: 'Restart the game?',
      text: 'Your current run will end.',
      ok: 'Restart',
      cancel: 'Keep playing',
      onAnswer: function (yes) {
        confirming = false;
        if (yes) startGame();
        else if (covered()) return;   // still covered (e.g. hidden tab): the pause hook resumes
        else resume();
      }
    });
    if (asked === false) confirming = false;
  });

  // Audible feedback when sound is turned on.
  if (UI) UI.sound.onChange(function (on) { if (on) tone(FREQ[2], 160); });

  updateStats();
})();
