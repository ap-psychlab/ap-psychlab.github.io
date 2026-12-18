/* Lights Off — algorithms vs. heuristics (CED 2.2.A.3–2.2.A.5)
 *
 * Test options (URL):
 *   ?dev      debug tools (buttons under the side panel)
 *   ?seed=N   repeatable scrambles (any whole number); the challenge (tutorial step
 *             "Heuristic or algorithm?") uses its own seeded stream, so its puzzles repeat
 *             whatever came before
 * Public option:
 *   ?mode=practice | timed   open in that mode (default: the Tutorial, which isn't written).
 *             Choosing a mode writes it to the address, so teachers can copy the address bar
 *             to share a mode.
 *
 * Saved on this device (APPSYCH_UI.store; see "Saved progress" below): "lights-off.progress"
 * (Practice's puzzle per difficulty and the last difficulty; the tutorial's step, done steps,
 * mental set result and challenge) and "lights-off.color" (the light color). Under ?seed nothing
 * is restored or saved, so a seeded run repeats and doesn't overwrite real progress.
 * Finished results ("appsych.results.lights-off", shared/results.js; see "Finished results"
 * below): nothing is recorded under ?seed or ?dev.
 *
 * Title bar, ⓘ, sound and the settings popover come from ../../shared/ui.js (APPSYCH_UI).
 * Sound is the site-wide saved setting; tone() checks APPSYCH_UI.sound.playable() (on, and the
 * page has had a click), so no AudioContext is made before the browser allows one.
 *
 * Dev tools (?dev): Turn all off, Time left 10 s, Show fewest-moves solution, Show algorithm
 * steps, Solve one step, Solve all (algorithm), Load mental set board, tutorial Jump to step,
 * auto-play (Heuristic, Algorithm, Heuristic then algorithm), Fill results (challenge), plus an
 * info line (in the challenge it also shows each press: A = algorithm step, h = not).
 * In tutorial steps that only accept the ringed cells, the dev buttons press a ringed cell
 * (devNextPress: the step's own target, or ringCells(curStep), not curStep.cells: a doubled
 * top-row cell's second press isn't ringed until its light comes up). "Turn all off" counts as
 * one move, and in the tutorial runs the algorithm instead so the tutorial's checks see real presses.
 *
 * Board cells are numbered 0–24, row by row (cell = row × 5 + column, 0-based).
 * The plan ("Lights Off - Plan.md") lists the remaining build steps.
 */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var DEV = params.has('dev');
  var N = 5, TOTAL = 25, ROUND = 90;
  var LEVELS = {
    easy: { min: 3, max: 4, label: 'Easy' },
    medium: { min: 6, max: 8, label: 'Medium' },
    hard: { min: 11, max: 15, label: 'Hard' }
  };
  // Stuck alert (Practice only): fires once per puzzle when moves reach fewest possible +
  // STUCK_EXTRA_MOVES, or when the lit count hasn't gone below its lowest so far for
  // STUCK_FLAT_PRESSES presses in a row.
  var STUCK_EXTRA_MOVES = 10, STUCK_FLAT_PRESSES = 8;
  // The mental set board (tutorial "Solve this one"; dev "Load mental set board" in Practice):
  // from all off, press top row column 2, top row column 5, row 4 column 4.
  var MENTAL_SET_PRESSES = [1, 4, 18];
  // Tutorial boards, defined by the presses that make them (checked with the solver):
  // How to play: r1c1, r2c4, r5c3; the three shapes don't overlap, so each reads as one press.
  // Try a harder one (and board 1 of Practice with less help): a fixed Medium board, r1c4, r1c5,
  //   r2c5, r3c2, r3c3, r4c1, r4c3: fewest 7, 12 lights, shapes overlapping, the chase leaves
  //   lights in row 5 (the algorithm takes 17). Fixed, so students meet the board they couldn't
  //   crack again and watch the algorithm solve it.
  // The chase: the chase alone solves it (5 presses; row 1 has two lights);
  // The bottom row: the chase leaves row 5 columns 1, 3, 4 lit (both methods: press top-row 5),
  //   so column 2 is off between two lit ones: the skip note.
  var TUT_BOARD_EASY = [0, 8, 22];
  var TUT_BOARD_TRY = [3, 4, 9, 11, 12, 15, 17];
  var TUT_BOARD_CHASE = [5, 7, 10, 16, 21];
  var TUT_BOARD_BOTTOM = [4, 8, 12];
  // Try a harder one: the "No worries" note after TRY_SECONDS (counted only while the step shows
  // and nothing pauses the page) or TRY_PRESSES presses, whichever comes first. A hidden limit,
  // not a countdown: a visible timer pushes toward rushing.
  var TRY_SECONDS = 30, TRY_PRESSES = 15;
  // "Heuristic or algorithm?" challenge (tutorial)
  var CHALLENGE_LEVELS = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium']; // shuffled
  var QUALIFY_GAP = 4;          // use only boards where the algorithm takes ≥ fewest + 4, chased
                                //   any way (all 8 turns): a short turned algorithm would read as one
  var CLASS_RUN_MIN = 6;        // switch point: the rest is a run of at least 6 presses,
  var CLASS_RUN_RATE = 0.75;    //   starting with an algorithm step, ≥ 75% algorithm steps
  var CLASS_SWITCH_AFTER = 3;   // Heuristic, then algorithm: switch after ≥ 3 presses, and
  var CLASS_PREFIX_MAX = 0.5;   //   fewer than half of the presses before it were algorithm steps
  var CLASS_ALGO_RATE = 0.8;    // Algorithm: a switch point and ≥ 80% algorithm steps overall
  var CLASS_HEUR_EXTRA = 2;     // Heuristic: solved within fewest possible + 2 moves
  var CLASS_TURN_RUN = 7;       // a turned or mirrored run counts with ≥ 7 algorithm steps in its run

  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var svg = $('board');

  /* ---------- Random numbers (seeded with ?seed=N) ---------- */
  function seeded(seed) { // mulberry32
    seed = seed >>> 0;
    return function () {
      seed = (seed + 0x6D2B79F5) >>> 0;
      var t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = Math.random, chRand = Math.random;
  if (params.has('seed')) {
    var seedN = parseInt(params.get('seed'), 10) || 0;
    rand = seeded(seedN);
    chRand = seeded(seedN + 1000003);
  }

  /* ---------- Board model ---------- */
  function neighbors(i) {
    var r = Math.floor(i / N), c = i % N, out = [i];
    if (r > 0) out.push(i - N);
    if (r < N - 1) out.push(i + N);
    if (c > 0) out.push(i - 1);
    if (c < N - 1) out.push(i + 1);
    return out;
  }
  function applyPress(b, i) { neighbors(i).forEach(function (j) { b[j] = !b[j]; }); }
  function emptyBoard() { var b = []; for (var i = 0; i < TOTAL; i++) b.push(false); return b; }
  function boardFrom(presses) { var b = emptyBoard(); presses.forEach(function (i) { applyPress(b, i); }); return b; }
  function allOff(b) { return b.every(function (x) { return !x; }); }
  function litCount(b) { return b.filter(Boolean).length; }

  // Start from all off and press k different cells, so every puzzle is solvable.
  function scramble(level, rng) {
    var L = LEVELS[level], b, k, idx, i, j, t;
    rng = rng || rand;
    do {
      k = L.min + Math.floor(rng() * (L.max - L.min + 1));
      b = emptyBoard(); idx = [];
      for (i = 0; i < TOTAL; i++) idx.push(i);
      for (i = TOTAL - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
      for (i = 0; i < k; i++) applyPress(b, idx[i]);
    } while (litCount(b) < 3);
    return b;
  }

  /* ---------- Chase and the bottom-row lookup table ---------- */
  // Chase rows 1–4 down: for each lit light, press the cell below it. Returns the presses.
  function chase(b) {
    var out = [];
    for (var r = 0; r < N - 1; r++) {
      for (var c = 0; c < N; c++) {
        if (b[r * N + c]) { applyPress(b, (r + 1) * N + c); out.push((r + 1) * N + c); }
      }
    }
    return out;
  }
  // Bottom-row pattern (columns 1–5 that are on, e.g. "1,2") → the top-row presses that
  // finish the puzzle in the fewest total presses (top-row presses + the second chase).
  // Each pattern has 4 working top-row sets; ties go to fewer top-row presses.
  function lookupTable() {
    var best = {}, cost = {};
    for (var s = 1; s < 32; s++) {
      var b = emptyBoard(), cols = [], c;
      for (c = 0; c < N; c++) if (s & (1 << c)) { applyPress(b, c); cols.push(c + 1); }
      var total = cols.length + chase(b).length;
      var bottom = [];
      for (c = 0; c < N; c++) if (b[(N - 1) * N + c]) bottom.push(c + 1);
      var key = bottom.join(',');
      if (key && (!best[key] || total < cost[key] || (total === cost[key] && cols.length < best[key].length))) {
        best[key] = cols; cost[key] = total;
      }
    }
    return best;
  }
  var LOOKUP = null;
  // Fixing the bottom row. The game teaches ONE algorithm, the shortcut: for each light that's
  // on in columns 1–3 of the bottom row, press its top-row cells (column 1 → 4, 5; column 2 →
  // 2, 5; column 3 → 4), even when a cell comes up twice. 'simple' (pairs cancelled) and
  // 'lookup' (fewest total presses) are shortcuts a student may find; the classifier accepts them,
  // and the wrap-up mentions them. All return top-row cells (0–4) to press.
  var SHORTCUT_RULES = [[3, 4], [1, 4], [3]];
  function bottomOf(b) { var out = []; for (var c = 0; c < N; c++) out.push(b[(N - 1) * N + c]); return out; }
  function shortcutGroups(bottom) {
    var out = [];
    for (var c = 0; c < 3; c++) if (bottom[c]) out.push({ col: c, tops: SHORTCUT_RULES[c].slice(), left: SHORTCUT_RULES[c].slice() });
    return out;
  }
  function shortcutPresses(bottom) {
    return shortcutGroups(bottom).reduce(function (a, g) { return a.concat(g.tops); }, []);
  }
  function simplePresses(bottom) {
    var count = {}, out = [];
    shortcutPresses(bottom).forEach(function (t) { count[t] = (count[t] || 0) + 1; });
    Object.keys(count).forEach(function (t) { if (count[t] % 2) out.push(+t); });
    return out.sort();
  }
  function lookupPresses(bottom) {
    var key = [];
    bottom.forEach(function (on, c) { if (on) key.push(c + 1); });
    return (LOOKUP[key.join(',')] || []).map(function (col) { return col - 1; });
  }

  /* ---------- Solver ---------- */
  // Press order doesn't matter, and once the top-row presses are chosen the chase decides
  // every other press. So try all 32 top-row press sets; exactly 4 solve a solvable board.
  function allSolutions(b) {
    var sols = [];
    for (var s = 0; s < 32; s++) {
      var x = b.slice(), tops = [];
      for (var c = 0; c < N; c++) if (s & (1 << c)) { applyPress(x, c); tops.push(c); }
      var rest = chase(x);
      if (allOff(x)) sols.push(tops.concat(rest));
    }
    return sols.sort(function (p, q) { return p.length - q.length; });
  }
  function fewestSolution(b) { return allSolutions(b)[0] || []; }
  function fewest(b) { return fewestSolution(b).length; }
  var PRESSERS = { shortcut: shortcutPresses, simple: simplePresses, lookup: lookupPresses };
  // Presses the algorithm makes from board b: chase, fix the bottom row, chase again.
  // method defaults to the taught algorithm ('shortcut'); 'simple' and 'lookup' for comparison.
  function algorithmMoves(b, method) {
    var x = b.slice(), n = chase(x).length;
    if (!allOff(x)) {
      var tops = PRESSERS[method || 'shortcut'](bottomOf(x));
      tops.forEach(function (t) { applyPress(x, t); });
      n += tops.length + chase(x).length;
    }
    return n;
  }

  /* ---------- Stepper: the algorithm's valid presses from any board ---------- */
  // makeStepper(['shortcut']) follows the taught algorithm; ['shortcut', 'simple', 'lookup']
  // accepts any of them (the classifier). step(b) returns the valid set, not one cell:
  //   { phase: 'chase', row, cols, cells, from }   row = highest lit row (0–3); press below each light
  //   { phase: 'bottom', cells, fresh, group, groups, repeat }  top-row presses to fix the bottom row
  //   { phase: 'done', cells: [] }
  // pending (method → top-row cells still to press; a cell can appear twice) is needed because
  // after the first top-row press rows 1–2 light up again, and a stateless rule would jump back
  // to chasing. For 'shortcut' the presses are also kept per bottom-row light (groups), so the
  // guide can take one light at a time: group = the first light with presses left.
  function chaseStep(b) {
    for (var r = 0; r < N - 1; r++) {
      var cols = [];
      for (var c = 0; c < N; c++) if (b[r * N + c]) cols.push(c);
      if (cols.length) {
        return {
          phase: 'chase', row: r, cols: cols,
          cells: cols.map(function (c) { return (r + 1) * N + c; }),
          from: cols.map(function (c) { return r * N + c; })
        };
      }
    }
    return null;
  }
  function makeStepper(methods) {
    var pending = null, afterTop = false, groups = null, pressedTops = [];
    function removeOne(list, i) { var k = list.indexOf(i); if (k >= 0) list.splice(k, 1); }
    function open() { return pending ? methods.filter(function (m) { return pending[m] && pending[m].length; }) : []; }
    function finished() { return pending ? methods.filter(function (m) { return pending[m] && !pending[m].length; }) : []; }
    function step(b) {
      if (allOff(b)) return { phase: 'done', cells: [] };
      var fresh = false;
      if (pending && !open().length) { pending = null; afterTop = true; }
      if (!pending) {
        var ch = chaseStep(b);
        if (ch) { ch.again = afterTop; return ch; }
        // Rows 1–4 are dark and row 5 isn't: fill pending with each method's top-row presses.
        pending = {};
        methods.forEach(function (m) { pending[m] = PRESSERS[m](bottomOf(b)); });
        groups = methods.indexOf('shortcut') >= 0 ? shortcutGroups(bottomOf(b)) : null;
        pressedTops = [];
        fresh = true;
      }
      var cells = [];
      open().forEach(function (m) { pending[m].forEach(function (t) { if (cells.indexOf(t) < 0) cells.push(t); }); });
      var res = { phase: 'bottom', cells: cells.sort(function (p, q) { return p - q; }), fresh: fresh, methods: open() };
      if (groups && pending.shortcut && pending.shortcut.length) {
        var g = groups.filter(function (x) { return x.left.length; })[0];
        if (g) {
          res.group = g; res.groups = groups;
          res.repeat = g.left.filter(function (t) { return pressedTops.indexOf(t) >= 0; });
        }
      }
      // A method whose top-row presses are all made has moved on to the second chase.
      if (finished().length) {
        var ch2 = chaseStep(b);
        if (ch2) { res.chase = ch2; res.cells = res.cells.concat(ch2.cells); }
      }
      return res;
    }
    // Call with the board BEFORE press i. Returns true if i was one of the algorithm's steps.
    function note(b, i) {
      var s = step(b), ok = s.cells.indexOf(i) >= 0;
      if (!ok) { pending = null; afterTop = false; groups = null; return false; }
      if (s.phase === 'chase') { afterTop = s.again; return true; }
      if (s.chase && s.chase.cells.indexOf(i) >= 0) { pending = null; groups = null; afterTop = true; return true; }
      methods.forEach(function (m) {
        if (!pending[m] || !pending[m].length || pending[m].indexOf(i) < 0) delete pending[m];
        else removeOne(pending[m], i);
      });
      if (groups) {
        if (!pending.shortcut) groups = null;
        else {
          var g = groups.filter(function (x) { return x.left.indexOf(i) >= 0; })[0];
          if (g) removeOne(g.left, i);
        }
      }
      pressedTops.push(i);
      return true;
    }
    function reset() { pending = null; afterTop = false; groups = null; pressedTops = []; }
    return { step: step, note: note, reset: reset };
  }

  /* ---------- Classifier: which approach did the player use? (challenge) ---------- */
  // Replay the presses through a stepper that accepts any method and mark each press as an
  // algorithm step (in the valid set at that moment) or not; then apply the rules (constants above).
  var ANY_METHOD = ['shortcut', 'simple', 'lookup'];
  var APPROACH = {
    heuristic: 'Heuristic', algorithm: 'Algorithm',
    'switch': 'Heuristic, then algorithm', trial: 'Trial and error / unclear'
  };
  // The board's 8 rotations and reflections, each a map from a cell to its new place. The
  // algorithm works chased in any direction (its bottom-row rules turn with the board), so a run
  // is replayed in each. dir: the way the player chased, for the evidence ("down" includes the
  // left-right mirror, which only flips the bottom-row rules).
  var TURNS = [[1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0]].map(function (m) {
    var h = (N - 1) / 2, map = [];
    for (var i = 0; i < N * N; i++) {
      var dr = Math.floor(i / N) - h, dc = i % N - h;
      map.push((m[0] * dr + m[1] * dc + h) * N + (m[2] * dr + m[3] * dc + h));
    }
    return { map: map, dir: m[0] === 1 ? 'down' : m[0] === -1 ? 'up' : m[1] === 1 ? 'right' : 'left' };
  });
  function turnBoard(b, t) { var o = []; b.forEach(function (v, i) { o[t.map[i]] = v; }); return o; }
  // Algorithm steps in one turn of the run.
  function algoFlags(start, presses, t) {
    var b = turnBoard(start, t), st = makeStepper(ANY_METHOD);
    return presses.map(function (i) { var j = t.map[i], ok = st.note(b, j); applyPress(b, j); return ok; });
  }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : /s$/.test(word) ? 'es' : 's'); }
  // One turn's flags against the rules: where a steady run of algorithm steps starts (sw), the
  // algorithm steps before it (pre) and in it (tail), and its slips. label: 'switch',
  // 'algorithm' or null (heuristic or trial, decided by moves alone).
  function judge(flags) {
    var n = flags.length, algo = flags.filter(Boolean).length, sw = -1, k;
    for (k = 0; k + CLASS_RUN_MIN <= n; k++) {
      if (!flags[k]) continue;
      var rest = flags.slice(k), a = rest.filter(Boolean).length;
      if (a / rest.length >= CLASS_RUN_RATE) { sw = k; break; }
    }
    var pre = sw > 0 ? flags.slice(0, sw).filter(Boolean).length : 0;
    var tail = sw >= 0 ? algo - pre : 0, slips = sw >= 0 ? (n - sw) - tail : 0;
    var label = sw >= CLASS_SWITCH_AFTER && pre / sw < CLASS_PREFIX_MAX ? 'switch'
      : sw >= 0 && algo / n >= CLASS_ALGO_RATE ? 'algorithm' : null;
    return { flags: flags, algo: algo, sw: sw, slips: slips, tail: tail, label: label };
  }
  // The run as dealt counts unless a turned or mirrored one is the algorithm with a run of at
  // least CLASS_TURN_RUN algorithm steps (seven extra chances to match by accident need the
  // higher bar) and more algorithm steps than the one chosen so far.
  function classify(start, presses, fewestN) {
    var n = presses.length, j = null;
    TURNS.forEach(function (t, k) {
      var r = judge(algoFlags(start, presses, t));
      r.dir = t.dir;
      if (!k) j = r;
      else if (r.label && r.tail >= CLASS_TURN_RUN && (!j.label || r.algo > j.algo)) j = r;
    });
    var sw = j.sw, algo = j.algo, slips = j.slips, way = j.dir === 'down' ? '' : ', chasing ' + j.dir;
    var label = j.label, evidence;
    if (label === 'switch') {
      evidence = 'You made ' + plural(sw, 'press') + ' of your own, then used the algorithm' + way + ' for the last ' + (n - sw) +
        (slips ? ', with ' + plural(slips, 'slip') : '') + '.';
    } else if (label === 'algorithm') {
      evidence = algo + ' of your ' + plural(n, 'press') + ' were algorithm steps' + way + '.';
    } else if (n <= fewestN + CLASS_HEUR_EXTRA) {
      label = 'heuristic';
      evidence = 'You took ' + plural(n, 'move') + ', and the fewest possible was ' + fewestN + '.';
    } else {
      label = 'trial';
      evidence = 'You took ' + plural(n, 'move') + ', and the fewest possible was ' + fewestN + '. ' + (algo ? algo + ' of your presses were algorithm steps, but not in a steady run.' : 'None of your presses were algorithm steps.');
    }
    return { label: label, evidence: evidence, flags: j.flags, algoSteps: algo, switchAt: sw, slips: slips, dir: j.dir };
  }

  /* ---------- Sound (Web Audio) ---------- */
  var UI = window.APPSYCH_UI || null, actx = null;
  function audio() {
    try {
      if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) { actx = null; }
    return actx;
  }
  function tone(freq, delay, dur, vol) {
    if (!UI || !UI.sound.playable()) return;
    var a = audio(); if (!a) return;
    var t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function clickSound() { tone(440, 0, 0.14, 0.05); }
  function chime() { tone(523, 0, 0.35, 0.06); tone(659, 0.12, 0.35, 0.06); tone(784, 0.24, 0.5, 0.06); }
  function endTone() { tone(392, 0, 0.5, 0.05); tone(294, 0.2, 0.7, 0.05); }

  /* ---------- Drawing ---------- */
  var cells = [], tiles = [], rings = [];
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function buildBoard() {
    for (var i = 0; i < TOTAL; i++) {
      var r = Math.floor(i / N), c = i % N, x = c * 100, y = r * 100;
      var g = el('g', { 'class': 'cell', role: 'button', tabindex: i === 0 ? '0' : '-1' }, svg);
      tiles.push(el('rect', { x: x + 6, y: y + 6, width: 88, height: 88, rx: 12, 'class': 'tile' }, g));
      el('circle', { cx: x + 50, cy: y + 50, r: 46, 'class': 'halo' }, g);
      el('circle', { cx: x + 50, cy: y + 50, r: 28, 'class': 'bulb' }, g);
      el('ellipse', { cx: x + 41, cy: y + 39, rx: 9, ry: 6, 'class': 'shine' }, g);
      rings.push(el('rect', { x: x + 6, y: y + 6, width: 88, height: 88, rx: 12, 'class': 'will-ring' }, g));
      cells.push(g);
      (function (idx) {
        g.addEventListener('click', function () { focusIdx = idx; setRoving(); press(idx); });
        g.addEventListener('mouseenter', function () { preview(idx); });
        g.addEventListener('mouseleave', clearPreview);
        g.addEventListener('focus', function () { preview(idx); });
        g.addEventListener('blur', clearPreview);
        g.addEventListener('keydown', function (e) { keyNav(e, idx); });
      })(i);
    }
    guideLayer = el('g', { 'class': 'guide-layer', 'aria-hidden': 'true' }, svg);
  }

  // Algorithm-step highlight: a pulsing ring on every valid press (any order works), each with
  // an arrow from the light it deals with: down from the light it chases, or (bottom-row phase)
  // up from the bottom-row light being fixed to each of its top-row presses. Drawn on a layer
  // above the cells; ignores the pointer.
  var guideLayer = null;
  // src: a bottom-row light being fixed (dashed ring, no pulse) in the bottom-row phase.
  function drawGuide(cellsToRing, from, src) {
    while (guideLayer.firstChild) guideLayer.removeChild(guideLayer.firstChild);
    if (src != null) {
      var sx = (src % N) * 100, sy = Math.floor(src / N) * 100;
      el('rect', { x: sx + 13, y: sy + 13, width: 74, height: 74, rx: 9, 'class': 'guide-case' }, guideLayer);
      el('rect', { x: sx + 13, y: sy + 13, width: 74, height: 74, rx: 9, 'class': 'guide-src' }, guideLayer);
    }
    cellsToRing.forEach(function (i, k) {
      var x = (i % N) * 100, y = Math.floor(i / N) * 100;
      var g = el('g', { 'class': 'guide' }, guideLayer);
      el('rect', { x: x + 13, y: y + 13, width: 74, height: 74, rx: 9, 'class': 'guide-case' }, g);
      el('rect', { x: x + 13, y: y + 13, width: 74, height: 74, rx: 9, 'class': 'guide-ring' }, g);
      var src = from && from[k];
      if (src != null) drawArrow(g, src, i);
    });
  }

  // An arrow from cell a to cell b: it leaves a's light on the side facing b and its tip touches
  // b's ring (top edge going down, bottom edge going up), so diagonal arrows work too.
  function drawArrow(g, a, b) {
    var down = Math.floor(b / N) > Math.floor(a / N);
    var x0 = (a % N) * 100 + 50, y0 = Math.floor(a / N) * 100 + (down ? 80 : 20);
    var x1 = (b % N) * 100 + 50, y1 = Math.floor(b / N) * 100 + (down ? 12 : 88);
    var len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    var ex = x1 - 8 * ux, ey = y1 - 8 * uy, bx = x1 - 11 * ux, by = y1 - 11 * uy;
    el('line', { x1: x0, y1: y0, x2: ex, y2: ey, 'class': 'guide-case' }, g);
    el('line', { x1: x0, y1: y0, x2: ex, y2: ey, 'class': 'guide-arrow' }, g);
    el('polygon', { points: (bx - 8 * uy) + ',' + (by + 8 * ux) + ' ' + (bx + 8 * uy) + ',' + (by - 8 * ux) + ' ' + x1 + ',' + y1, 'class': 'guide-head' }, g);
  }

  var focusIdx = 0;
  function keyNav(e, i) {
    var r = Math.floor(i / N), c = i % N, t = null;
    if (e.key === 'ArrowUp' && r > 0) t = i - N;
    else if (e.key === 'ArrowDown' && r < N - 1) t = i + N;
    else if (e.key === 'ArrowLeft' && c > 0) t = i - 1;
    else if (e.key === 'ArrowRight' && c < N - 1) t = i + 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(i); return; }
    else return;
    e.preventDefault();
    focusIdx = t; setRoving(); cells[t].focus();
  }
  function setRoving() { cells.forEach(function (g, k) { g.setAttribute('tabindex', k === focusIdx ? '0' : '-1'); }); }

  function preview(i) {
    clearPreview();
    if (locked || (mode === 'tutorial' && tut.hold)) return;
    neighbors(i).forEach(function (j) { rings[j].classList.add('will'); });
  }
  function clearPreview() { rings.forEach(function (r) { r.classList.remove('will'); }); }

  /* ---------- Game state ---------- */
  var board = emptyBoard(), startBoard = [], moves = 0, locked = true, puzzleFewest = 0;
  var mode = 'practice', practiceLevel = 'easy';
  // Timed: msLeft counts down only while the clock runs (stopped under the pause hook);
  // nextWait is the 0.9 s before the next puzzle, counted on the same clock.
  var running = false, msLeft = 0, lastTick = 0, nextWait = 0, timer = null, solved = 0, totalMoves = 0, totalFewest = 0;
  // Practice: each difficulty's puzzle (see "Saved progress"); hinted: Guide me used on this one.
  var pSlots = { easy: null, medium: null, hard: null }, hinted = false;
  // Timed: the level of the puzzle on the board and the clock when it was dealt (for its time).
  var puzzleLevel = 'easy', dealMsLeft = 0;

  /* ---------- Finished results (shared/results.js; recipe Finished Results) ---------- */
  // A run is one solved puzzle in Practice or Timed; the tutorial, a round running out, New
  // puzzle and ↺ record nothing. Bests and counts are split by mode and difficulty (setting keys
  // never change once used). Only Timed solves have a best (seconds from the deal, on the
  // pausable clock); Practice solves only count, "with hints" when Guide me was used.
  var results = window.APPSYCH_RESULTS ? window.APPSYCH_RESULTS.create({
    settings: ['practice', 'timed'].reduce(function (list, m) {
      return list.concat(Object.keys(LEVELS).map(function (lv) {
        return { key: m + '.' + lv, label: (m === 'practice' ? 'Practice' : 'Timed') + ' · ' + LEVELS[lv].label };
      }));
    }, []),
    best: {
      label: 'Fastest Timed solve', better: 'lower',
      format: function (v, info) { return fmtTime(v) + (typeof info.moves === 'number' ? ' (' + plural(info.moves, 'move') + ')' : ''); }
    },
    count: { label: 'Puzzles solved' },
    empty: 'Solve a puzzle to see your results here.'
  }) : null;
  // Called once, from onSolved, at the moment of the solve; returns the summary line (or null).
  function recordSolve() {
    if (!results) return null;
    if (mode === 'practice') return results.finish({ setting: 'practice.' + practiceLevel, hints: hinted }).text;
    var left = msLeft - (timer ? Date.now() - lastTick : 0); // the clock up to this moment
    var secs = Math.max(1, Math.round((dealMsLeft - left) / 1000));
    return results.finish({ setting: 'timed.' + puzzleLevel, value: secs, info: { moves: moves } }).text;
  }
  // A Practice puzzle restored already solved shows its difficulty's count without recording
  // (same wording as results.js's line).
  function practiceCountLine() {
    var c = results && results.available && results.count('practice.' + practiceLevel);
    return c ? 'Puzzles solved (Practice · ' + LEVELS[practiceLevel].label + '): ' + c.n + (c.hints ? ' (' + c.hints + ' with hints)' : '') : null;
  }
  // How many of the player's moves were algorithm steps (a solve that mixed in other presses).
  function followedLine(n) {
    return '<p class="compare">' + (n === moves ? 'All' : n === 0 ? 'None' : n) + ' of your moves followed the algorithm.</p>';
  }
  function lineHtml(t) { return t ? '<p class="result-line">' + esc(t) + '</p>' : ''; }
  // Guided mode and the stuck alert (Practice)
  var stepper = makeStepper(['shortcut']), curStep = null, prevStep = null;
  var guiding = false, guideStartMoves = 0, guidedPresses = 0, offScript = 0, devSteps = false;
  var stuckShown = false, lowestLit = 0, flatPresses = 0;
  // Tutorial progress (see the Tutorial section; created at Start, after the step list exists)
  var tut = null;

  // Rings + arrows on the algorithm's valid presses: guided Practice, tutorial steps that use
  // them (or "Show next step"), and the dev toggle.
  function ringsWanted() {
    if (locked || !curStep || !curStep.cells.length || mode === 'timed') return false;
    if (mode === 'tutorial' && tut.target) return false;
    if (devSteps) return true;
    if (mode === 'practice') return guiding;
    return !tut.hold && (tut.rings || tut.peek);
  }
  // How to play rings its own cells (tut.target), with no arrows and no "Algorithm step" legend:
  // they aren't the algorithm's steps.
  function targetsWanted() { return mode === 'tutorial' && !locked && tut.target && tut.target.length ? tut.target : null; }
  function render() {
    var showRings = ringsWanted(), ringed = showRings ? ringCells(curStep) : [];
    var targets = targetsWanted();
    for (var i = 0; i < TOTAL; i++) {
      var on = board[i];
      cells[i].classList.toggle('on', on);
      tiles[i].classList.toggle('lit', on);
      var mark = showRings && ringed.indexOf(i) >= 0, aim = targets && targets.indexOf(i) >= 0;
      cells[i].setAttribute('aria-label', 'Row ' + (Math.floor(i / N) + 1) + ', column ' + (i % N + 1) + ', ' + (on ? 'on' : 'off') + (mark ? ', algorithm step' : aim ? ', ringed' : ''));
      cells[i].setAttribute('aria-disabled', locked ? 'true' : 'false');
    }
    svg.classList.toggle('locked', locked);
    $('pMoves').textContent = moves;
    $('tMoves').textContent = moves;
    $('tSolved').textContent = solved;
    $('tTotal').textContent = totalMoves;
    $('pFewest').textContent = puzzleFewest;
    $('tFewest').textContent = puzzleFewest;
    $('uMoves').textContent = moves;
    $('uFewest').textContent = tut.hideFewest ? '?' : puzzleFewest;
    // The dashed ring: the bottom-row light being fixed, or (The bottom row) the off light to skip.
    var src = showRings && curStep.group ? (N - 1) * N + curStep.group.col : null;
    if (mode === 'tutorial' && tut.skip != null && !locked) src = (N - 1) * N + tut.skip;
    drawGuide(targets || ringed, showRings ? stepFrom(curStep, ringed) : null, src);
    $('legendGuide').classList.toggle('show', showRings);
    if (DEV) devRender();
  }
  // Source light for each ringed press: the light it chases, or for a top-row press the
  // bottom-row light it's fixing (null when the guide isn't on one light: "Keep going").
  function stepFrom(st, ringed) {
    if (st.phase === 'chase') return st.from;
    var fix = st.group ? (N - 1) * N + st.group.col : null;
    var out = ringed.map(function (c) { return c < N ? fix : null; });
    if (st.chase) st.chase.cells.forEach(function (c, k) { var at = ringed.indexOf(c); if (at >= 0) out[at] = st.chase.from[k]; });
    return out;
  }

  function say(t) { var l = $('live'); l.textContent = ''; setTimeout(function () { l.textContent = t; }, 30); }
  function msgBox() { return $({ practice: 'pMsg', tutorial: 'uMsg', timed: 'tMsg' }[mode]); }
  function showMsg(html, warn) { var m = msgBox(); m.innerHTML = html; m.classList.toggle('warn', !!warn); m.hidden = false; }
  function hideMsg() { $('pMsg').hidden = true; $('tMsg').hidden = true; $('uMsg').hidden = true; }
  // Narrow screens (panel below the board): a copy of the current step's text right under the
  // board. Hidden from 1000px wide (style.css) and from screen readers (the live region says it).
  function setBoardNote(t, lead) {
    var n = $('boardNote');
    n.textContent = '';
    if (lead) { var b = document.createElement('strong'); b.textContent = lead + ' '; n.appendChild(b); }
    n.appendChild(document.createTextNode(t || ''));
    n.hidden = !t && !lead;
  }

  // cur, mv: a restored puzzle's current board and moves (Practice); otherwise from the start.
  function loadBoard(b, cur, mv) {
    board = cur ? cur.slice() : b; startBoard = b.slice(); moves = mv || 0; locked = false;
    puzzleFewest = fewest(b);
    endGuide(); hideStuck(); devStopAll(); hinted = false;
    lowestLit = litCount(board); flatPresses = 0;
    stepper.reset(); prevStep = null; curStep = stepper.step(board);
    clearPreview(); render();
  }
  function loadPuzzle(level) {
    loadBoard(scramble(level));
    puzzleLevel = level; dealMsLeft = msLeft;
    $('tLevel').textContent = LEVELS[level].label;
  }

  function press(i) {
    if (locked) return;
    if (mode === 'tutorial' && !tutAllows(i)) return;
    var track = mode !== 'timed';
    var ok = track ? stepper.note(board, i) : true;
    applyPress(board, i); moves++;
    clickSound();
    if (track) {
      prevStep = curStep; curStep = stepper.step(board);
      if (mode === 'practice' && guiding) { if (ok) guidedPresses++; else offScript++; }
      if (mode === 'tutorial') tutLog(i, ok);
    }
    clearPreview(); render();
    // How to play's first presses are on an empty board, so all off there isn't a solve.
    if (allOff(board) && !(mode === 'tutorial' && tut.sandbox)) { onSolved(); return; }
    save();
    preview(i);
    if (mode === 'practice') {
      if (guiding) updateGuideText(!ok);
      else checkStuck();
    } else if (mode === 'tutorial') tutAfterPress(ok, i);
  }

  function onSolved() {
    if (mode === 'tutorial') { locked = true; tut.peek = false; render(); chime(); tutSolved(); return; }
    var wasGuiding = guiding;
    endGuide(); hideStuck();
    locked = true; render(); chime();
    var line = lineHtml(recordSolve());
    if (mode === 'practice' && wasGuiding) {
      var pure = guideStartMoves === 0 && offScript === 0;
      showMsg('<h2>Solved in ' + moves + ' move' + (moves === 1 ? '' : 's') + '!</h2>' +
        (pure
          ? '<p class="compare">Algorithm: <strong>' + moves + '</strong> moves · Fewest possible: <strong>' + puzzleFewest + '</strong></p>' +
            '<p>Following the algorithm step by step guaranteed a solution' +
            (moves > puzzleFewest ? ', but it took ' + (moves - puzzleFewest) + ' more press' + (moves - puzzleFewest === 1 ? '' : 'es') + ' than the fewest possible. That\'s the cost of certainty: an algorithm always works, but it isn\'t always the shortest path.</p>' : ', and this time it matched the fewest possible.</p>')
          : '<p class="compare">You: <strong>' + moves + '</strong> moves · Fewest possible: <strong>' + puzzleFewest + '</strong></p>' + followedLine(guidedPresses) +
            '<p>The algorithm picked up from the board as it was and still reached a solution. Press <strong>Restart this puzzle</strong> and then <strong>Guide me</strong> to see the algorithm on its own.</p>') + line);
      say('Solved in ' + moves + ' moves. The fewest possible was ' + puzzleFewest + '.');
    } else if (mode === 'practice') {
      showMsg('<h2>Solved in ' + moves + ' move' + (moves === 1 ? '' : 's') + '!</h2>' +
        '<p class="compare">You: <strong>' + moves + '</strong> · Fewest possible: <strong>' + puzzleFewest + '</strong>' +
        (moves === puzzleFewest ? ' · You matched it!' : '') + '</p>' +
        '<p>Did you rely on hunches and trial and error (a heuristic) or follow a step-by-step procedure (an algorithm)? Press <strong>Restart this puzzle</strong> to try the other way on the same board.</p>' + line);
      say('Solved in ' + moves + ' moves. The fewest possible was ' + puzzleFewest + '.');
    } else {
      solved++; totalMoves += moves; totalFewest += puzzleFewest; render();
      showMsg('<p><strong>Puzzle ' + solved + ' solved in ' + moves + ' move' + (moves === 1 ? '' : 's') +
        '</strong> (fewest possible: ' + puzzleFewest + '). Next puzzle loading.</p>' + line);
      say('Solved. Next puzzle.');
      nextWait = 900; // counted by tick(), so it waits while the clock is paused
    }
    save();
  }
  // A Practice puzzle restored already solved: the result, without the approach-specific text
  // (guidance isn't saved).
  function restoredSolvedMsg() {
    showMsg('<h2>Solved in ' + plural(moves, 'move') + '!</h2>' +
      '<p class="compare">You: <strong>' + moves + '</strong> · Fewest possible: <strong>' + puzzleFewest + '</strong></p>' +
      '<p>Press <strong>New puzzle</strong> for another, or <strong>Restart this puzzle</strong> to try this one again.</p>' + lineHtml(practiceCountLine()));
  }
  // Work in hand: a board with moves that isn't solved. Untouched and solved boards reset at once.
  function hasProgress() { return moves > 0 && !locked && !allOff(board); }
  // Ask before a reset that would lose moves (APPSYCH_UI.confirm), then run go().
  function askFirst(opts, go) {
    if (!hasProgress() || !UI) { go(); return; }
    UI.confirm({ title: opts.title, text: opts.text, ok: opts.ok, onAnswer: function (yes) { if (yes) go(); } });
  }
  var LOSE_MOVES = 'Your moves will be lost and the board will go back to the start.';

  /* ---------- Practice ---------- */
  // The Algorithm reference: Practice (under its buttons) and Practice with less help show all
  // three parts in a <details>; The bottom row shows part 2 only, in a card, once the chase stops.
  // Strict, not shortest: every listed top-row cell is pressed, even one that comes up twice
  // (cancelling pairs is in the wrap-up's "Going further").
  function algoRefHtml(partTwoOnly) {
    var fix = '<strong>Fix the bottom row:</strong> look only at columns 1, 2 and 3 of the bottom row. For each of those lights that\'s on, press the top-row cells in the table. Skip any that are off.';
    var table = '<table class="tut-table"><thead><tr><th>Bottom-row light on</th><th>Press in top row</th></tr></thead><tbody>' +
      SHORTCUT_RULES.map(function (tops, c) { return '<tr><td>Column ' + (c + 1) + '</td><td>' + tops.map(function (t) { return t + 1; }).join(', ') + '</td></tr>'; }).join('') +
      '</tbody></table><p class="hint">If a top-row cell comes up twice, press it twice. Columns are numbered 1 to 5 from the left.</p>';
    if (partTwoOnly) return '<div class="card ref-card"><p>' + fix + '</p>' + table + '</div>';
    return '<details class="card strategy ref"><summary>Algorithm reference</summary><ol class="algo-ref">' +
      '<li><strong>Chase:</strong> in the highest row with lights on, press the cell right below each light. Keep going row by row until the only lights left are in the bottom row, or none are left.</li>' +
      '<li><p>' + fix + '</p>' + table + '</li>' +
      '<li><strong>Chase the lights down again.</strong> This always solves the puzzle.</li></ol></details>';
  }

  function newPractice() {
    stuckShown = false;
    hideMsg(); loadPuzzle(practiceLevel);
    save();
    say('New ' + LEVELS[practiceLevel].label.toLowerCase() + ' puzzle. ' + litCount(board) + ' lights on.');
  }
  // Show the current difficulty's puzzle (kept or restored, solved ones drawn solved), or deal one.
  function showPractice() {
    var s = pSlots[practiceLevel];
    diffBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-level') === practiceLevel ? 'true' : 'false'); });
    if (!s) { newPractice(); return; }
    stuckShown = false; hideMsg();
    loadBoard(s.start, s.board, s.moves);
    hinted = s.hinted;
    if (allOff(board)) { locked = true; render(); restoredSolvedMsg(); }
  }
  $('newBtn').addEventListener('click', function () {
    askFirst({ title: 'Start a new puzzle?', text: 'Your moves on this puzzle will be lost.', ok: 'New puzzle' }, newPractice);
  });
  $('restartBtn').addEventListener('click', function () {
    if (!startBoard.length) return;
    askFirst({ title: 'Restart this puzzle?', text: LOSE_MOVES, ok: 'Restart' }, function () {
      hideMsg(); loadBoard(startBoard.slice());
      save();
      say('Puzzle restarted.');
    });
  });
  // Each difficulty keeps its own puzzle, so switching never asks.
  var diffBtns = Array.prototype.slice.call(document.querySelectorAll('#diffSeg button'));
  diffBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lv = btn.getAttribute('data-level');
      if (lv === practiceLevel) return;
      var had = !!pSlots[lv];
      practiceLevel = lv;
      showPractice();
      save();
      if (had) say(LEVELS[lv].label + ' puzzle' + (locked ? ', solved.' : '. ' + litCount(board) + ' lights on.'));
    });
  });

  /* ---------- Guided mode (Practice) ---------- */
  // Strict algorithm, never optimal play: guidance follows the chase even when a shortcut exists.
  function colList(cols) {
    var n = cols.map(function (c) { return c + 1; });
    return n.length === 1 ? String(n[0]) : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  function chaseText(st) {
    var r = st.row + 1, one = st.cols.length === 1;
    var t = one
      ? 'Row ' + r + ' has a light in column ' + colList(st.cols) + '. Press the cell right below it, in row ' + (r + 1) + ', to turn it off.'
      : 'Row ' + r + ' has lights in columns ' + colList(st.cols) + '. Press the cell right below each one, in row ' + (r + 1) + ', in any order. Each press turns off the light above it and leaves the rest of row ' + r + ' alone.';
    if (st.again && prevStep && prevStep.phase === 'bottom') t = 'That\'s the top row done. Now chase the lights down again. ' + t;
    return t;
  }
  function uniq(list) { return list.filter(function (t, k) { return list.indexOf(t) === k; }).sort(function (a, b) { return a - b; }); }
  function pressText(cells) {
    return 'Press ' + (cells.length > 1 ? 'cells ' : 'cell ') + colList(cells) + ' in the top row' + (cells.length > 1 ? ', in any order.' : '.');
  }
  // Bottom-row phase, one bottom-row light at a time (the dashed ring marks it).
  function bottomText(st) {
    var g = st.group;
    if (!g) return 'Keep going with the top row. ' + pressText(uniq(st.cells.filter(function (c) { return c < N; }))) + ' Then chase the lights down again.';
    var t = '', col = g.col + 1, first = g.left.length === g.tops.length;
    if (st.fresh) {
      var lit = [];
      bottomOf(board).forEach(function (on, c) { if (on) lit.push(c); });
      t = 'Rows 1 to 4 are dark, but row 5 still has ' + (lit.length === 1 ? 'a light in column ' : 'lights in columns ') + colList(lit) +
        '. The chase can\'t go any further, because there\'s no row below. So the algorithm fixes it from the top. ' +
        'Take the lights in columns 1 to 3 of the bottom row, one at a time.' +
        (lit.some(function (c) { return c > 2; }) ? ' Columns 4 and 5 don\'t need a rule of their own.' : '') + ' ';
    }
    if (first) t += (st.fresh ? 'Column ' : 'Next, column ') + col + ' of the bottom row is on, so ' + pressText(g.tops).charAt(0).toLowerCase() + pressText(g.tops).slice(1);
    else t += 'For column ' + col + ', now ' + pressText(uniq(g.left)).charAt(0).toLowerCase() + pressText(uniq(g.left)).slice(1).replace(', in any order.', '.');
    if (st.repeat && st.repeat.length) t += ' Yes, ' + (st.repeat.length > 1 ? 'cells ' : 'cell ') + colList(st.repeat) + ' again. The two presses cancel each other out, and that\'s fine. The algorithm still works.';
    var more = st.groups.filter(function (x) { return x !== g && x.left.length; });
    if (!more.length && g.left.length === 1) t += ' Then chase the lights down again.';
    return t;
  }
  function guideText(st) {
    if (st.phase === 'chase') return chaseText(st);
    if (st.phase !== 'bottom') return '';
    return bottomText(st);
  }
  // The presses the guide rings: in the bottom-row phase only the current light's top-row cells
  // (any press in the pending list is still accepted as an algorithm step).
  function ringCells(st) { return st.group ? uniq(st.group.left) : st.cells; }
  function updateGuideText(off) {
    var note = $('guideNote');
    note.hidden = !off;
    var text = guideText(curStep);
    $('guideText').textContent = text;
    setBoardNote(text, off ? 'That wasn\'t one of the algorithm\'s steps.' : '');
    say((off ? 'That wasn\'t one of the algorithm\'s steps. ' : '') + text);
  }
  function startGuide() {
    if (locked || mode !== 'practice') return;
    hideStuck(); hideMsg();
    guiding = true; guideStartMoves = moves; guidedPresses = 0; offScript = 0;
    hinted = true; save();
    stepper.reset(); prevStep = null; curStep = stepper.step(board);
    $('guideBtn').hidden = true;
    $('guideCard').hidden = false;
    render();
    updateGuideText(false);
  }
  function endGuide() {
    if (guiding) setBoardNote('');
    guiding = false;
    $('guideBtn').hidden = false;
    $('guideCard').hidden = true;
    $('guideNote').hidden = true;
  }
  $('guideBtn').addEventListener('click', startGuide);
  $('stopGuide').addEventListener('click', function () { endGuide(); render(); say('Guidance off.'); $('guideBtn').focus(); });

  /* ---------- Stuck alert (Practice) ---------- */
  function checkStuck() {
    var n = litCount(board);
    if (n < lowestLit) { lowestLit = n; flatPresses = 0; } else flatPresses++;
    if (stuckShown) return;
    if (moves >= puzzleFewest + STUCK_EXTRA_MOVES || flatPresses >= STUCK_FLAT_PRESSES) {
      stuckShown = true;
      $('stuckMsg').hidden = false;
      $('guideBtn').hidden = true; // the alert has its own Guide me button
      say('Stuck? Hunches are fast but don\'t always work. An algorithm always does.');
    }
  }
  function hideStuck() { $('stuckMsg').hidden = true; if (!guiding) $('guideBtn').hidden = false; }
  $('stuckGuide').addEventListener('click', startGuide);
  $('stuckKeep').addEventListener('click', function () { hideStuck(); say('Keep trying.'); });

  /* ---------- Tutorial (the panel drives, the board is on the left) ---------- */
  // Steps are referred to by id, never by number, so adding a step never means renumbering;
  // the progress bar and "Step n of N" count this list. Text stays close to the CED's wording.
  // Guidance and the steps follow the algorithm strictly, never optimal play, from The chase on:
  // the lesson is that an algorithm is followed mechanically and guarantees a result. How to play
  // guides by shape (press each shape's center), which is itself a heuristic.
  var TUT_STEPS = [
    { id: 'play', title: 'How to play', show: showPlay },
    { id: 'try', title: 'Try a harder one', show: showTry },
    { id: 'ways', title: 'Two ways to solve a problem', show: showWays },
    { id: 'chase', title: 'The chase', show: showChase },
    { id: 'bottom', title: 'The bottom row', show: showBottom },
    { id: 'less', title: 'Practice with less help', show: function () { tutLoadLess(0); } },
    { id: 'mental', title: 'Solve this one', show: showMental },
    { id: 'challenge', title: 'Heuristic or algorithm?', show: showChallenge },
    { id: 'wrap', title: 'Wrap-up', show: showWrap }
  ];
  function stepIndex(id) { for (var k = 0; k < TUT_STEPS.length; k++) if (TUT_STEPS[k].id === id) return k; return -1; }
  function stepNum(id) { return stepIndex(id) + 1; }
  function stepTitle(id) { return TUT_STEPS[stepIndex(id)].title; }
  var FIRST_STEP = TUT_STEPS[0].id, LAST_STEP = TUT_STEPS[TUT_STEPS.length - 1].id;
  // Steps that are only read: Next works from the start, no stats, and narrow screens scroll to
  // the panel rather than the board.
  var READING_STEPS = ['ways', 'wrap'];

  var LESS_BOARDS = [
    { help: 'rings', title: 'Board 1 of 3: rings and directions', intro: 'Remember the board from Try a harder one? Solve it with the algorithm this time. Follow the rings and the directions.' },
    { help: 'text', title: 'Board 2 of 3: directions only', intro: 'No rings this time. Read the directions and find the cells yourself.' },
    { help: 'none', title: 'Board 3 of 3: on your own', intro: 'No help this time. Run the algorithm from memory. If you get stuck, press <strong>Show next step</strong>.' }
  ];
  var NOTE_STRICT = 'That isn\'t one of the algorithm\'s steps. Press one of the ringed cells.';
  var NOTE_OFF = 'That wasn\'t one of the algorithm\'s steps. That\'s OK: the algorithm works from any board.';
  var NOTE_TARGET = 'Press the ringed light.';
  function newTut() {
    return {
      step: FIRST_STEP, done: {},   // done: step id → true once Next may go on
      hold: false,       // presses ignored (The bottom row while the skip note shows)
      strict: false,     // only the algorithm's steps count (The chase, The bottom row)
      target: null,      // How to play: the only cells that may be pressed (ringed, no arrows)
      sandbox: false,    // How to play's empty-board presses: all off isn't a solve
      play: 'c1',        // How to play: c1, c2 (center, twice) → k1, k2 (corner, twice) → easy
      rings: false, text: false, peek: false, hideFewest: false,
      good: 0, off: 0,   // algorithm steps / other presses on the current board
      bottom: 'chase',   // The bottom row: 'chase' → 'fix'
      fixCols: [], skipped: [], skip: null, // The bottom row: lit / skipped columns 0–2; skip note's column
      tryMs: 0, tryPresses: 0, tryNoted: false, // Try a harder one: the hidden limit
      less: 0,           // Practice with less help: board 0–2
      log: [],           // presses on the current board (Solve this one, the challenge)
      mental: null,      // Solve this one, first solve: { moves, matched, label }
      mentalTries: 0,
      ch: null           // the challenge: { order, boards, results, t0 }
    };
  }
  function setBody(html) { $('tutBody').innerHTML = html; }
  function setExtra(html) { $('tutExtra').innerHTML = html; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // The guide card (one prompt or the step text for the current press) and its copy under the
  // board.
  function tutPrompt(text, note) {
    $('tutGuide').hidden = !text;
    $('tutNote').hidden = !note;
    $('tutNote').textContent = note || '';
    $('tutGuideText').textContent = text || '';
    setBoardNote(text, note);
    say((note ? note + ' ' : '') + (text || ''));
  }
  function tutGuideRefresh(note) {
    var show = (tut.text || tut.peek) && !tut.hold && !locked && curStep && curStep.phase !== 'done';
    var noteText = note === 'strict' ? NOTE_STRICT : note === 'off' ? NOTE_OFF : '';
    if (!show) {
      $('tutGuide').hidden = true;
      $('tutNote').hidden = !noteText; $('tutNote').textContent = noteText;
      if (noteText) say(noteText);
      return;
    }
    tutPrompt(guideText(curStep), noteText);
  }
  function tutAllows(i) {
    if (tut.hold) { if (tut.skip != null) say('Press Got it to go on.'); return false; }
    if (tut.target) {
      if (tut.target.indexOf(i) < 0) { tutPrompt($('tutGuideText').textContent, NOTE_TARGET); return false; }
      return true;
    }
    if (tut.strict && curStep && ringCells(curStep).indexOf(i) < 0) { tutGuideRefresh('strict'); return false; }
    return true;
  }
  function tutLog(i, ok) {
    if (ok) tut.good++; else tut.off++;
    tut.log.push(i);
  }
  function tutAfterPress(ok, i) {
    var id = tut.step;
    if (id === 'play') playAfterPress(i);
    else if (id === 'try') { tut.tryPresses++; if (tut.tryPresses >= TRY_PRESSES) tryNote(); }
    else if (id === 'chase') tutGuideRefresh(null);
    else if (id === 'bottom') {
      if (tut.bottom === 'chase' && curStep.phase === 'bottom') {
        // The chase has stopped with lights in row 5: show part 2 of the reference beside the guide.
        tut.bottom = 'fix';
        tut.fixCols = (curStep.groups || []).map(function (g) { return g.col; });
        setExtra(algoRefHtml(true));
      }
      if (!skipCheck()) tutGuideRefresh(null);
    } else if (id === 'less') {
      var wasPeek = tut.peek;
      tut.peek = false;
      if (wasPeek) render();
      if (tut.text) tutGuideRefresh(ok ? null : 'off');
      else { $('tutGuide').hidden = true; setBoardNote(LESS_BOARDS[tut.less].title + '. Run the algorithm on your own.'); }
    }
  }
  function compareLine(pure) {
    return pure
      ? '<p class="compare">Algorithm: <strong>' + moves + '</strong> moves · Fewest possible: <strong>' + puzzleFewest + '</strong></p>'
      : '<p class="compare">You: <strong>' + moves + '</strong> moves · Fewest possible: <strong>' + puzzleFewest + '</strong></p>' + followedLine(tut.good);
  }
  function tutLoad(b) {
    tut.good = 0; tut.off = 0; tut.log = []; tut.peek = false;
    loadBoard(b);
  }

  /* Step set-ups */
  // How to play: one prompt at a time on an empty board, strict to the ring, then an easy board
  // whose shapes don't overlap (press each shape's center).
  var PLAY_CENTER = 12, PLAY_CORNER = 0;
  var PLAY_PROMPTS = {
    c1: 'Press the ringed light in the middle of the board.',
    c2: 'See the plus sign? The light you pressed and its four neighbors all flipped on. Press the middle again.',
    k1: 'All off again. Pressing a light twice undoes it. Now press the ringed corner.',
    k2: 'Only three lights flipped, because a corner has only two neighbors. Press the corner again.',
    easy: 'Here\'s a puzzle. Each shape was made by one press. Press the middle of each shape to turn it off.'
  };
  function showPlay() {
    setBody('<p>When you press a light, it flips, and so do the lights right above, below, left and right of it. Off turns on, and on turns off.</p>' +
      '<p>Your goal is to turn every light off.</p>');
    tut.play = 'c1'; tut.sandbox = true; tut.target = [PLAY_CENTER];
    tutLoad(emptyBoard());
    tutPrompt(PLAY_PROMPTS.c1);
  }
  function playLoadEasy() {
    tut.play = 'easy'; tut.sandbox = false; tut.target = TUT_BOARD_EASY.slice();
    hideMsg();
    tutLoad(boardFrom(TUT_BOARD_EASY));
    tutNav();
    tutPrompt(PLAY_PROMPTS.easy);
  }
  function playAfterPress(i) {
    var next = { c1: 'c2', c2: 'k1', k1: 'k2' }[tut.play];
    if (next) {
      tut.play = next;
      tut.target = [next.charAt(0) === 'c' ? PLAY_CENTER : PLAY_CORNER];
      render(); tutPrompt(PLAY_PROMPTS[next]);
    } else if (tut.play === 'k2') playLoadEasy();
    else if (tut.play === 'easy') {
      tut.target = tut.target.filter(function (c) { return c !== i; });
      render();
    }
  }

  // Try a harder one: a fixed Medium board, no help, fewest possible hidden until it's solved.
  // Next works from the start; nothing is recorded.
  var tryTimer = null, tryLast = 0;
  function showTry() {
    setBody('<p>Now try a harder one on your own. Turn every light off.</p>');
    tut.hideFewest = true; tut.done.try = true;
    tut.tryMs = 0; tut.tryPresses = 0; tut.tryNoted = false;
    tutLoad(boardFrom(TUT_BOARD_TRY));
    setBoardNote('Now try a harder one on your own. Turn every light off.');
    tryStart();
  }
  function tryStart() { tryStop(); tryLast = Date.now(); tryTimer = setInterval(tryTick, 250); }
  function tryStop() { clearInterval(tryTimer); tryTimer = null; }
  function tryTick() {
    var now = Date.now(), dt = Math.min(now - tryLast, 500); // capped: a throttled or hidden tab doesn't count
    tryLast = now;
    if (mode !== 'tutorial' || tut.step !== 'try' || locked || tut.tryNoted) return;
    if (UI && UI.pause.active()) return;
    tut.tryMs += dt;
    if (tut.tryMs >= TRY_SECONDS * 1000) tryNote();
  }
  if (UI) UI.pause.onChange(function () { tryLast = Date.now(); });
  var TRY_NOTE = 'No worries. Boards like this are hard to solve by spotting patterns. Next, you\'ll learn an algorithm that solves every one. Keep playing if you like, or go on to the next step.';
  function tryNote() {
    if (tut.tryNoted || locked) return;
    tut.tryNoted = true; tryStop();
    showMsg('<p>' + TRY_NOTE + '</p>');
    setBoardNote(TRY_NOTE);
  }

  function showWays() {
    setBody('<p>Psychologists describe two main ways to solve problems.</p>' +
      '<p>An <strong>algorithm</strong> is a step-by-step procedure that works through a problem until it finds the correct solution. If you follow it exactly, it\'s guaranteed to work, but it can take a long time.</p>' +
      '<p>A <strong>heuristic</strong> is a mental shortcut, like a hunch, a rule of thumb, spotting a pattern, or trial and error. Heuristics are often faster, but they can lead to mistakes and dead ends.</p>' +
      '<p>In the last step, you probably used heuristics. You looked for patterns and tried presses to see what would happen. Maybe that worked, or maybe you ran out of ideas. That\'s how heuristics go: often fast, but not guaranteed.</p>');
    tutLoad(boardFrom(TUT_BOARD_CHASE));
    locked = true; render();
  }
  function showChase() {
    setBody('<p>Now let\'s solve the puzzle with an algorithm.</p>' +
      '<p>The algorithm starts by <strong>chasing</strong> the lights down the board, one row at a time. Pressing a cell turns off the light right above it. So find the highest row with lights on, and press the cell below each light. Then do the same with the next row, all the way down.</p>' +
      '<p class="hint">Follow the rings. Each arrow shows which light that press turns off.</p>');
    tut.strict = true; tut.rings = true; tut.text = true;
    tutLoad(boardFrom(TUT_BOARD_CHASE));
    tutGuideRefresh(null);
  }
  function showBottom() {
    setBody('<p>This board needs the second part of the algorithm. Start with the chase by following the rings, and watch what happens at the bottom. A dashed ring marks the bottom-row light you\'re fixing, and arrows point from it to the top-row cells it needs.</p>');
    tut.strict = true; tut.rings = true; tut.text = true;
    tut.bottom = 'chase'; tut.fixCols = []; tut.skipped = []; tut.skip = null;
    tutLoad(boardFrom(TUT_BOARD_BOTTOM));
    tutGuideRefresh(null);
  }
  // The bottom row: when a column among 1–3 that's off comes up in column order (before the next
  // lit one, or before the second chase), the board holds and a dashed ring marks it until Got it.
  // Tutorial only: Practice's guidance and the stepper don't change. The note sits over the board
  // (#boardPop, over rows 1 to 3, so the dashed ring in row 5 stays in view; no rings show while
  // it holds), with Got it focused; the panel's guide card hides meanwhile.
  function skipCheck() {
    if (tut.step !== 'bottom' || tut.bottom !== 'fix' || locked) return false;
    var upTo = curStep && curStep.phase === 'bottom' && curStep.group ? curStep.group.col : 3;
    for (var c = 0; c < upTo; c++) {
      if (tut.fixCols.indexOf(c) < 0 && tut.skipped.indexOf(c) < 0) {
        tut.skip = c; tut.hold = true; clearPreview(); render();
        var t = 'Column ' + (c + 1) + ' of the bottom row is off, so it doesn\'t need any top-row presses. Skip it.';
        $('tutGuide').hidden = true; $('tutNote').hidden = true; setBoardNote('');
        $('boardPopText').textContent = t; $('boardPop').hidden = false;
        say(t);
        $('boardPopBtn').focus({ preventScroll: true });
        return true;
      }
    }
    return false;
  }
  function skipGotIt() {
    if (tut.skip == null) return;
    tut.skipped.push(tut.skip); tut.skip = null; tut.hold = false;
    $('boardPop').hidden = true;
    render();
    if (!skipCheck()) { tutGuideRefresh(null); setRoving(); cells[focusIdx].focus({ preventScroll: true }); }
  }
  $('boardPopBtn').addEventListener('click', skipGotIt);

  function showMental() {
    setBody('<p>Solve this one.</p>');
    tut.hideFewest = true;
    tutLoad(boardFrom(MENTAL_SET_PRESSES));
    setBoardNote('Solve this one.');
  }
  function showChallenge() {
    if (!tut.ch) tut.ch = { order: shuffle(CHALLENGE_LEVELS, chRand), boards: [], results: [], t0: 0 };
    if (tut.ch.results.length >= CHALLENGE_LEVELS.length) chSummary();
    else chLoad(tut.ch.results.length);
  }
  function showWrap() {
    setBody(wrapHtml());
    setExtra('<div class="row"><button class="btn" type="button" data-act="go-practice">Go to Practice</button>' +
      '<button class="btn alt" type="button" data-act="restart-tut">Restart tutorial</button></div>');
    tutLoad(emptyBoard());
    locked = true; render();
  }

  function tutShow(id) {
    devStopAll(); tryStop(); hideMsg(); setExtra(''); setBoardNote('');
    $('tutGuide').hidden = true; $('tutNote').hidden = true; $('boardPop').hidden = true;
    tut.step = id; tut.hold = false; tut.strict = false; tut.rings = false; tut.text = false;
    tut.peek = false; tut.hideFewest = false; tut.target = null; tut.sandbox = false; tut.skip = null;
    var k = stepIndex(id), total = TUT_STEPS.length, bar = $('tutProgress');
    $('tutCount').textContent = 'Step ' + (k + 1) + ' of ' + total;
    while (bar.children.length < total) bar.appendChild(document.createElement('span'));
    Array.prototype.forEach.call(bar.children, function (seg, j) { seg.classList.toggle('done', j <= k); });
    $('tutTitle').textContent = TUT_STEPS[k].title;
    stepper = makeStepper(id === 'challenge' ? ANY_METHOD : ['shortcut']);
    TUT_STEPS[k].show();
    tutNav();
    save();
  }
  function tutNav() {
    var id = tut.step, k = stepIndex(id), summary = id === 'challenge' && tut.ch && tut.ch.results.length >= CHALLENGE_LEVELS.length;
    $('tutBack').disabled = k === 0;
    $('tutNext').hidden = id === LAST_STEP;
    $('tutNext').disabled = !(READING_STEPS.indexOf(id) >= 0 || tut.done[id]);
    $('tutNext').textContent = TUT_STEPS[k + 1] && TUT_STEPS[k + 1].id === LAST_STEP ? 'Next: wrap-up' : 'Next step';
    $('tutStats').hidden = READING_STEPS.indexOf(id) >= 0 || summary || (id === 'play' && tut.play !== 'easy');
  }
  function tutGo(id) {
    tutShow(id);
    say('Step ' + stepNum(id) + ' of ' + TUT_STEPS.length + ': ' + stepTitle(id) + '.');
    $('tutTitle').focus({ preventScroll: true });
    // Narrow screens: the panel is below the board. Show the board for steps with one to press,
    // the panel for reading steps.
    if (window.innerWidth < 1000) {
      var reading = READING_STEPS.indexOf(id) >= 0 || (id === 'challenge' && $('tutStats').hidden);
      (reading ? $('tutCount') : svg).scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }
  function reducedMotion() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function finishMsg(html) {
    showMsg(html);
    setBoardNote('Solved! Your result is in the panel below.');
    tutNav();
    var btn = $('uMsg').querySelector('[data-act]') || (!$('tutNext').disabled && !$('tutNext').hidden ? $('tutNext') : null);
    if (btn) btn.focus({ preventScroll: true });
  }

  // Practice with less help: three boards with fading support; each needs the bottom-row fix.
  // Board 1 is Try a harder one's board, so students see the algorithm crack the one they couldn't.
  function needsFix(b) { var x = b.slice(); chase(x); return !allOff(x); }
  function tutLoadLess(k) {
    var cfg = LESS_BOARDS[k], b;
    tut.less = k;
    tut.rings = cfg.help === 'rings'; tut.text = cfg.help !== 'none'; tut.strict = false;
    setBody('<p>Three boards, with less help each time.</p>' +
      '<p class="tut-sub">' + cfg.title + '</p><p>' + cfg.intro + '</p>');
    setExtra((cfg.help === 'none' ? '<div class="row"><button class="btn alt" type="button" data-act="peek">Show next step</button></div>' : '') +
      algoRefHtml());
    if (k === 0) b = boardFrom(TUT_BOARD_TRY);
    else do { b = scramble('medium'); } while (!needsFix(b));
    hideMsg();
    tutLoad(b);
    if (tut.text) tutGuideRefresh(null);
    else { $('tutGuide').hidden = true; setBoardNote(cfg.title + '. Run the algorithm on your own.'); }
  }

  // The "Heuristic or algorithm?" challenge.
  function shuffle(a, rng) {
    a = a.slice(); rng = rng || rand;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Only boards the two approaches can be told apart on: the algorithm ≥ fewest + QUALIFY_GAP in
  // every turn, since the classifier also knows it chased up, left or right. About 13 Easy or 2
  // Medium scrambles per board, a few milliseconds (Easy rarely has a long algorithm every way).
  function qualifies(b) {
    var f = fewest(b);
    return TURNS.every(function (t) { return algorithmMoves(turnBoard(b, t)) >= f + QUALIFY_GAP; });
  }
  function qualifyingBoard(level) {
    var b;
    do { b = scramble(level, chRand); } while (!qualifies(b));
    return b;
  }
  function chLoad(k) {
    var ch = tut.ch, level = ch.order[k];
    if (!ch.boards[k]) ch.boards[k] = qualifyingBoard(level);
    setBody('<p>Here are six puzzles: 3 easy and 3 medium. <strong>Solve each one however you like.</strong> Afterward, the game will figure out which approach you used.</p>' +
      '<p class="tut-sub">Puzzle ' + (k + 1) + ' of 6 · ' + LEVELS[level].label + '</p>');
    hideMsg();
    tutLoad(ch.boards[k].slice());
    ch.t0 = Date.now();
    save();
    setBoardNote('Puzzle ' + (k + 1) + ' of 6 (' + LEVELS[level].label.toLowerCase() + '). Solve it however you like.');
  }
  function chRecord(level, start, presses, seconds) {
    var f = fewest(start), c = classify(start, presses, f);
    return {
      level: level, presses: presses.slice(), moves: presses.length, fewest: f,
      algoMoves: algorithmMoves(start), seconds: seconds, label: c.label, evidence: c.evidence
    };
  }
  function chSolved() {
    var ch = tut.ch, k = ch.results.length, r = chRecord(ch.order[k], startBoard, tut.log, (Date.now() - ch.t0) / 1000);
    ch.results.push(r);
    var last = ch.results.length >= CHALLENGE_LEVELS.length;
    finishMsg('<h2>Puzzle ' + (k + 1) + ': ' + APPROACH[r.label] + '</h2><p>' + esc(r.evidence) + '</p>' +
      '<p class="compare">Moves: <strong>' + r.moves + '</strong> · Fewest possible: <strong>' + r.fewest + '</strong></p>' +
      '<div class="row"><button class="btn alt" type="button" data-act="' + (last ? 'ch-summary' : 'ch-next') + '">' +
      (last ? 'See your results' : 'Next puzzle') + '</button></div>');
    say('Puzzle ' + (k + 1) + ': ' + APPROACH[r.label] + '. ' + r.evidence);
  }
  function fmtNum(x) { return (Math.round(x * 10) / 10).toString(); }
  function avg(list, key) { return list.reduce(function (s, r) { return s + r[key]; }, 0) / list.length; }
  var APPROACH_PHRASE = { heuristic: 'heuristics', algorithm: 'the algorithm', 'switch': 'a heuristic, then the algorithm', trial: 'trial and error' };
  function takeaways(results) {
    var lines = [];
    ['easy', 'medium'].forEach(function (lv) {
      var rs = results.filter(function (r) { return r.level === lv; });
      if (!rs.length) return;
      var counts = {}, top = null;
      rs.forEach(function (r) { counts[r.label] = (counts[r.label] || 0) + 1; });
      Object.keys(counts).forEach(function (k) { if (!top || counts[k] > counts[top]) top = k; });
      var secs = Math.round(avg(rs, 'seconds'));
      var stats = ' You averaged ' + fmtNum(avg(rs, 'moves')) + ' moves in ' + plural(secs, 'second') + ', and the fewest possible averaged ' + fmtNum(avg(rs, 'fewest')) + '.';
      var head = 'On ' + lv + ' puzzles, you ';
      if (counts[top] === rs.length) lines.push(head + 'used ' + APPROACH_PHRASE[top] + ' every time.' + stats);
      else if (counts[top] > rs.length / 2) lines.push(head + 'mostly used ' + APPROACH_PHRASE[top] + ', ' + counts[top] + ' of ' + rs.length + ' times.' + stats);
      else lines.push(head + 'mixed approaches: ' + Object.keys(counts).map(function (k) { return counts[k] + ' with ' + APPROACH_PHRASE[k]; }).join(', ') + '.' + stats);
    });
    var heur = results.filter(function (r) { return r.label === 'heuristic'; });
    var alg = results.filter(function (r) { return r.label === 'algorithm' || r.label === 'switch'; });
    if (heur.length) lines.push('When a heuristic worked, it took ' + fmtNum(avg(heur, 'moves')) + ' moves on average. That\'s close to the fewest possible, which averaged ' + fmtNum(avg(heur, 'fewest')) + '.');
    if (alg.length) lines.push('When you used the algorithm, it took ' + fmtNum(avg(alg, 'moves')) + ' moves on average, while the fewest possible averaged ' + fmtNum(avg(alg, 'fewest')) + '. But it worked every time.');
    if (!alg.length) lines.push('You never used the algorithm here. Try it in Practice on a hard puzzle, with <strong>Guide me</strong>.');
    if (!heur.length) lines.push('You never solved a puzzle with a heuristic alone. On easy puzzles, look at the shapes first. Each plus sign, or part of one at an edge, takes one press.');
    return lines;
  }
  function resultsTable(results) {
    return '<div class="table-wrap"><table class="tut-table"><thead><tr><th>Puzzle</th><th>Level</th><th>Approach</th><th>Moves / Fewest</th><th>Time</th></tr></thead><tbody>' +
      results.map(function (r, k) {
        return '<tr><td>' + (k + 1) + '</td><td>' + LEVELS[r.level].label + '</td><td>' + APPROACH[r.label] + '</td><td>' +
          r.moves + ' / ' + r.fewest + '</td><td>' + Math.round(r.seconds) + ' s</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function chSummary() {
    var rs = tut.ch.results;
    tut.done.challenge = true;
    hideMsg();
    setBody('<p>Here\'s how you solved the six puzzles.</p>' + resultsTable(rs) +
      takeaways(rs).map(function (l) { return '<p>' + l + '</p>'; }).join('') +
      '<p><strong>Heuristics shine when you can see the pattern. Algorithms are worth the effort when you can\'t. Good problem solvers pick the tool that fits the problem.</strong></p>');
    tutLoad(emptyBoard());
    locked = true; render();
    setBoardNote('');
    tutNav();
    save();
  }

  // Wrap-up.
  function wrapHtml() {
    var html = '<div class="table-wrap"><table class="tut-table compare-table"><thead><tr><th></th><th>Algorithm</th><th>Heuristic</th></tr></thead><tbody>' +
      '<tr><th>Guaranteed to work?</th><td>Yes, if you follow every step</td><td>No, it can stall or fail</td></tr>' +
      '<tr><th>Effort</th><td>Many steps to follow and remember</td><td>Little, once you spot the pattern</td></tr>' +
      '<tr><th>Speed</th><td>Often slower, with more moves</td><td>Often faster, with fewer moves</td></tr>' +
      '<tr><th>Watch out for</th><td>Taking the long way when a shortcut is right there. That\'s mental set.</td><td>Dead ends when the pattern is hidden</td></tr>' +
      '</tbody></table></div><h3>Your numbers</h3>';
    var m = tut.mental, algoN = algorithmMoves(boardFrom(MENTAL_SET_PRESSES));
    html += m
      ? '<p>Mental set board: you solved it in ' + plural(m.moves, 'move') + '. The fewest possible was 3, and the algorithm takes ' + algoN + '. ' +
        (m.matched ? 'You spotted the shortcut.' : 'It\'s easy to keep using a method that worked before.') + '</p>'
      : '<p>Mental set board: you haven\'t solved it yet. It\'s step ' + stepNum('mental') + ', ' + stepTitle('mental') + '.</p>';
    var rs = tut.ch ? tut.ch.results : [];
    if (rs.length) {
      var counts = {};
      rs.forEach(function (r) { counts[r.label] = (counts[r.label] || 0) + 1; });
      var ways = Object.keys(APPROACH).filter(function (k) { return counts[k]; })
        .map(function (k) { return counts[k] + ' with ' + APPROACH_PHRASE[k]; });
      html += '<p>Challenge: of ' + rs.length + ' puzzles, you solved ' +
        (ways.length > 1 ? ways.slice(0, -1).join(', ') + ' and ' + ways[ways.length - 1] : ways[0]) + '. ';
      var heur = rs.filter(function (r) { return r.label === 'heuristic'; });
      var alg = rs.filter(function (r) { return r.label === 'algorithm' || r.label === 'switch'; });
      if (heur.length) html += 'Your heuristic puzzles averaged ' + fmtNum(avg(heur, 'moves')) + ' moves. ';
      if (alg.length) html += 'Your algorithm puzzles averaged ' + fmtNum(avg(alg, 'moves')) + ' moves.';
      html += '</p>';
    } else html += '<p>Challenge: you haven\'t finished it yet. It\'s step ' + stepNum('challenge') + ', ' + stepTitle('challenge') + '.</p>';
    html += '<p>One more algorithm: to get the <strong>Fewest possible</strong> number, the computer tries all 32 ways to press the top row, chases each one, and keeps the shortest. That\'s an algorithm in the textbook sense: it tries all possible solutions until it finds the correct one. But it\'s not one a person could run in their head.</p>';
    // The challenge to turn the algorithm (outside "Going further", so it's seen); the classifier
    // recognizes a turned run (TURNS).
    html += '<p><strong>Try it another way.</strong> The algorithm works in any direction. On a Practice board, chase the lights up, left or right instead of down, then figure out which presses fix the last line of lights.</p>';
    html += goingFurtherHtml();
    return html;
  }

  // Wrap-up extension: the bottom-row rules can be simplified.
  function goingFurtherHtml() {
    var rows = Object.keys(LOOKUP).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); })
      .map(function (k) { return '<tr><td>' + k.split(',').join(', ') + '</td><td>' + LOOKUP[k].join(', ') + '</td></tr>'; }).join('');
    return '<details class="card strategy ref"><summary>Going further: shorter versions</summary>' +
      '<p><strong>Cancel pairs.</strong> Two presses on the same cell cancel out, so you can skip a top-row cell that comes up twice. For example, with columns 1 and 3 on, the rules say to press cells 4 and 5, then 4 again. That\'s the same as just pressing 5.</p>' +
      '<p><strong>Learn the patterns.</strong> After the chase, only 7 bottom rows can ever be left. This table gives the top-row presses that finish each one in the fewest total presses. It\'s more to remember, but it\'s never longer than the rules, and sometimes it\'s shorter.</p>' +
      '<div class="table-wrap"><table class="tut-table"><thead><tr><th>Bottom-row lights on</th><th>Press in top row</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p><strong>Why can two different answers both work?</strong> Some sets of presses change nothing at all. Press cells 2, 3 and 4 in the top row of a dark board, then chase, and it ends up dark again. Cells 1, 3 and 5 do the same. Add one of those sets to any answer, and you get another answer. That\'s why every board has exactly 4 solutions.</p>' +
      '</details>';
  }

  // After a tutorial board is solved.
  function tutSolved() {
    var id = tut.step;
    if (id === 'play') {
      tut.done.play = true;
      finishMsg('<h2>Solved!</h2><p>You spotted the pattern: each shape takes one press.</p>');
    } else if (id === 'try') {
      tryStop();
      tut.hideFewest = false; render();
      finishMsg('<h2>Good job!</h2><p class="compare">You: <strong>' + moves + '</strong> · Fewest possible: <strong>' + puzzleFewest + '</strong></p>' +
        '<p>Next, let\'s look at an algorithm that solves every board.</p>');
    } else if (id === 'chase') {
      tut.done.chase = true;
      finishMsg('<h2>Solved by chasing!</h2>' + compareLine(true) +
        '<p>On this board, the chase turned every light off by itself. On most boards, it leaves some lights on in the bottom row. The next step shows how to fix that.</p>');
    } else if (id === 'bottom') {
      tut.done.bottom = true;
      var extra = moves - puzzleFewest;
      finishMsg('<h2>Solved!</h2>' + compareLine(true) +
        '<p>The algorithm was sure to solve it, but it took ' + plural(extra, 'more press') + ' than the fewest possible. That\'s the trade-off: an algorithm always works, but it isn\'t always the shortest way.</p>');
    } else if (id === 'less') {
      var last = tut.less >= LESS_BOARDS.length - 1;
      if (last) tut.done.less = true;
      finishMsg('<h2>Board ' + (tut.less + 1) + ' of 3 solved!</h2>' + compareLine(tut.off === 0) +
        (last ? '<p>That\'s the whole algorithm: chase down, fix the bottom row from the top, then chase again. Follow it exactly, and it works on every board.</p>'
          : '<div class="row"><button class="btn alt" type="button" data-act="next-board">Next board</button></div>'));
    } else if (id === 'mental') {
      tut.hideFewest = false; render();
      tut.mentalTries++;
      var matched = moves === puzzleFewest, c = classify(startBoard, tut.log, puzzleFewest);
      var algoN = algorithmMoves(startBoard);
      if (!tut.mental) tut.mental = { moves: moves, matched: matched, label: c.label };
      tut.done.mental = true;
      if (matched) {
        finishMsg('<h2>Solved in 3 moves!</h2><p class="compare">You: <strong>3</strong> · Fewest possible: <strong>3</strong></p>' +
          '<p>' + (tut.mentalTries > 1 ? 'This time you' : 'You') + ' spotted the shapes: a T and a corner along the top row, and a plus sign below. The algorithm would take ' + algoN + ' presses here.</p>' +
          '<p>Once a method has worked, people tend to keep using it, even when a simpler answer is right in front of them. That\'s called <strong>mental set</strong>. ' +
          (tut.mentalTries > 1 ? 'Looking again before you reach for the algorithm is how to break it.' : 'You avoided it.') + '</p>');
      } else {
        var usedAlgo = c.label === 'algorithm' || c.label === 'switch';
        finishMsg('<h2>Solved in ' + plural(moves, 'move') + '</h2><p class="compare">You: <strong>' + moves + '</strong> · Fewest possible: <strong>3</strong></p>' +
          '<p>' + (usedAlgo ? 'You used the algorithm, and it worked, like it always does. But this board can be solved in just 3 presses.' : 'This board can be solved in just 3 presses.') + '</p>' +
          '<p>The algorithm always works, but it isn\'t always the easiest way. Using a method just because it worked before is called <strong>mental set</strong>. Before you run an algorithm, look for a shortcut.</p>' +
          '<p class="hint">Hint: look for shapes that a single press makes.</p>' +
          '<div class="row"><button class="btn alt" type="button" data-act="retry">Try this board again</button></div>');
      }
    } else if (id === 'challenge') {
      chSolved();
    }
    save();
  }

  $('tutNext').addEventListener('click', function () { var k = stepIndex(tut.step); if (TUT_STEPS[k + 1]) tutGo(TUT_STEPS[k + 1].id); });
  $('tutBack').addEventListener('click', function () { var k = stepIndex(tut.step); if (k > 0) tutGo(TUT_STEPS[k - 1].id); });
  $('tutRestart').addEventListener('click', function () {
    askFirst({ title: 'Restart this board?', text: LOSE_MOVES, ok: 'Restart' }, tutRestart);
  });
  function tutRestart() {
    var id = tut.step;
    if (id === 'play') { playLoadEasy(); say('Board restarted.'); return; } // ↺ shows only on the easy board
    if (id === 'try') { // same board; the hidden limit keeps counting, and a shown note stays
      hideMsg(); tutLoad(boardFrom(TUT_BOARD_TRY));
      if (tut.tryNoted) { showMsg('<p>' + TRY_NOTE + '</p>'); setBoardNote(TRY_NOTE); }
      else { setBoardNote('Now try a harder one on your own. Turn every light off.'); tryStart(); }
      say('Board restarted.'); return;
    }
    hideMsg(); setExtra(''); $('tutGuide').hidden = true;
    if (id === 'less') { tutRestartBoard(); return; }
    if (id === 'challenge') { chLoad(tut.ch.results.length); tutNav(); say('Puzzle restarted.'); return; }
    tutShow(id);
    say('Board restarted.');
  }
  function tutRestartBoard() {
    // Practice with less help: same board, same help level.
    var k = tut.less, b = startBoard.slice();
    tutLoadLess(k);
    tutLoad(b);
    if (tut.text) tutGuideRefresh(null);
    say('Board restarted.');
  }
  $('panelTutorial').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'next-board') { tutLoadLess(tut.less + 1); tutNav(); say(LESS_BOARDS[tut.less].title + '.'); focusBoard(); }
    else if (act === 'peek') { if (!locked) { tut.peek = true; render(); tutGuideRefresh(null); } }
    else if (act === 'retry') { hideMsg(); tutShow('mental'); say('Try the board again.'); focusBoard(); }
    else if (act === 'ch-next') { chLoad(tut.ch.results.length); tutNav(); say('Puzzle ' + (tut.ch.results.length + 1) + ' of 6.'); focusBoard(); }
    else if (act === 'ch-summary') { chSummary(); say('Your results.'); $('tutTitle').focus({ preventScroll: true }); }
    else if (act === 'go-practice') { setMode('practice'); say('Practice mode.'); }
    else if (act === 'restart-tut') { tut = newTut(); tutGo(FIRST_STEP); }
  });
  // Keyboard users go back to the board for the next one; narrow screens scroll up to it.
  function focusBoard() {
    setRoving(); cells[focusIdx].focus({ preventScroll: true });
    if (window.innerWidth < 1000) svg.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  /* ---------- Timed ---------- */
  function timedLevel() { return solved < 3 ? 'easy' : (solved < 6 ? 'medium' : 'hard'); }
  // m:ss (the site's time format)
  function fmtTime(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function showTime() { $('tTime').textContent = fmtTime(Math.max(0, Math.ceil(msLeft / 1000))); }
  // The clock runs only while a round is on and nothing covers the page (APPSYCH_UI.pause):
  // the seconds left are kept, not an end time, so a pause loses nothing.
  function startClock() {
    stopClock();
    if (!running || (UI && UI.pause.active())) return;
    lastTick = Date.now();
    timer = setInterval(tick, 100);
  }
  function stopClock() {
    if (timer && running) tick();
    clearInterval(timer); timer = null;
  }
  function tick() {
    var now = Date.now(), dt = now - lastTick;
    lastTick = now;
    if (!running) return;
    msLeft -= dt;
    showTime();
    if (msLeft <= 0) { endRound(); return; }
    if (nextWait > 0) {
      nextWait -= dt;
      if (nextWait <= 0) { var lv = timedLevel(); hideMsg(); loadPuzzle(lv); say('New ' + LEVELS[lv].label.toLowerCase() + ' puzzle.'); }
    }
  }
  if (UI) UI.pause.onChange(function (on) { if (on) stopClock(); else if (running && !timer) startClock(); });
  $('startBtn').addEventListener('click', function () {
    solved = 0; totalMoves = 0; totalFewest = 0; running = true; nextWait = 0; hideMsg();
    msLeft = ROUND * 1000;
    $('startBtn').hidden = true;
    loadPuzzle(timedLevel()); showTime();
    startClock();
    say('Round started. 90 seconds.');
  });
  function endRound() {
    running = false; clearInterval(timer); timer = null; locked = true; nextWait = 0;
    endTone();
    var avg = solved ? (totalMoves / solved).toFixed(1) : 'none';
    render();
    msLeft = 0; showTime();
    showMsg('<h2>Time is up!</h2><p>Puzzles solved: <strong>' + solved + '</strong>. Moves on solved puzzles: <strong>' + totalMoves +
      '</strong>. Average moves per solved puzzle: <strong>' + avg + '</strong>.</p>' +
      (solved ? '<p class="compare">Your moves: <strong>' + totalMoves + '</strong> · Fewest possible for those puzzles: <strong>' + totalFewest + '</strong></p>' : '') +
      '<p>Which approach did you use under time pressure, and did it change as the clock ran down?</p>');
    $('startBtn').textContent = 'Play again';
    $('startBtn').hidden = false;
    say('Time is up. You solved ' + solved + ' puzzles.');
  }

  /* ---------- Saved progress ("lights-off.progress"; recipe Saving and Resetting) ---------- */
  // { version, level, practice: { easy|medium|hard: { start, board, moves, fewest, hinted } },
  //   tutorial: { step, done: [ids], mental, mentalTries, ch: { order, boards, results } | null } }
  // Boards are 25-character strings of 0 and 1. Not saved: the mode (the address decides), a Timed
  // round, guidance and the stuck alert, a tutorial step's own state (a restored step reopens
  // from its start, as Back does), anything under ?seed. Not per course: nothing depends on it.
  // A save that doesn't fit (another version, a bad value) is dropped without asking.
  var PROGRESS_KEY = 'lights-off.progress', PROGRESS_VERSION = 1, SAVING = !!UI && !params.has('seed');
  function enc(b) { return b.map(function (x) { return x ? '1' : '0'; }).join(''); }
  function dec(s) {
    if (typeof s !== 'string' || !/^[01]{25}$/.test(s)) throw new Error('board');
    return s.split('').map(function (c) { return c === '1'; });
  }
  function count(n, max) { if (typeof n !== 'number' || n !== Math.floor(n) || n < 0 || n > max) throw new Error('count'); return n; }
  function num(n) { if (typeof n !== 'number' || !isFinite(n) || n < 0) throw new Error('number'); return n; }
  function save() {
    if (!SAVING || !tut) return;
    if (mode === 'practice' && startBoard.length) {
      pSlots[practiceLevel] = { start: startBoard.slice(), board: board.slice(), moves: moves, fewest: puzzleFewest, hinted: hinted };
    }
    var practice = {};
    Object.keys(pSlots).forEach(function (lv) {
      var s = pSlots[lv];
      if (s) practice[lv] = { start: enc(s.start), board: enc(s.board), moves: s.moves, fewest: s.fewest, hinted: s.hinted };
    });
    var ch = tut.ch ? { order: tut.ch.order, boards: tut.ch.boards.map(enc), results: tut.ch.results } : null;
    UI.store.set(PROGRESS_KEY, {
      version: PROGRESS_VERSION, level: practiceLevel, practice: practice,
      tutorial: {
        step: tut.step, done: Object.keys(tut.done).filter(function (k) { return tut.done[k]; }),
        mental: tut.mental, mentalTries: tut.mentalTries, ch: ch
      }
    });
  }
  // Check every value before using any of it; throws on the first that doesn't fit.
  function readSave(d) {
    if (!d || d.version !== PROGRESS_VERSION || !LEVELS[d.level] || !d.practice || !d.tutorial) throw new Error('format');
    var out = { level: d.level, slots: { easy: null, medium: null, hard: null } }, t = d.tutorial;
    Object.keys(d.practice).forEach(function (lv) {
      var s = d.practice[lv];
      if (!LEVELS[lv] || !s) throw new Error('level');
      var start = dec(s.start), cur = dec(s.board);
      if (allOff(start) || !allSolutions(start).length || !allSolutions(cur).length || s.fewest !== fewest(start)) throw new Error('puzzle');
      out.slots[lv] = { start: start, board: cur, moves: count(s.moves, 100000), fewest: s.fewest, hinted: s.hinted === true };
    });
    if (stepIndex(t.step) < 0 || !Array.isArray(t.done)) throw new Error('step');
    out.step = t.step;
    out.done = {};
    t.done.forEach(function (id) { if (stepIndex(id) >= 0) out.done[id] = true; });
    out.mentalTries = count(t.mentalTries, 100000);
    out.mental = null;
    if (t.mental) {
      if (!APPROACH[t.mental.label]) throw new Error('mental');
      out.mental = { moves: count(t.mental.moves, 100000), matched: t.mental.matched === true, label: t.mental.label };
    }
    out.ch = null;
    if (t.ch) {
      var c = t.ch;
      if (!Array.isArray(c.order) || c.order.slice().sort().join() !== CHALLENGE_LEVELS.slice().sort().join() ||
          !Array.isArray(c.boards) || !Array.isArray(c.results) ||
          c.results.length > CHALLENGE_LEVELS.length || c.boards.length < c.results.length || c.boards.length > c.results.length + 1) throw new Error('challenge');
      out.ch = {
        order: c.order.slice(), t0: 0,
        boards: c.boards.map(dec),
        results: c.results.map(function (r, k) {
          if (!r || r.level !== c.order[k] || !APPROACH[r.label] || typeof r.evidence !== 'string' || !Array.isArray(r.presses)) throw new Error('result');
          return {
            level: r.level, presses: r.presses.map(function (i) { return count(i, TOTAL - 1); }), moves: count(r.moves, 100000),
            fewest: count(r.fewest, TOTAL), algoMoves: count(r.algoMoves, 100000), seconds: num(r.seconds),
            label: r.label, evidence: r.evidence.slice(0, 500)
          };
        })
      };
    }
    return out;
  }
  function restore() {
    if (!SAVING) return;
    var d = UI.store.get(PROGRESS_KEY, null), s;
    if (!d) return;
    try { s = readSave(d); } catch (e) { UI.store.remove(PROGRESS_KEY); return; }
    practiceLevel = s.level; pSlots = s.slots;
    tut.step = s.step; tut.done = s.done; tut.mental = s.mental; tut.mentalTries = s.mentalTries; tut.ch = s.ch;
  }

  /* ---------- Modes ---------- */
  // Keep ?mode= in the address in step with the mode, so a copied address opens the same mode.
  // replaceState: no reload and no Back-button entry; other options (?dev, ?seed) are kept.
  // The Tutorial is the default, so it's never written (an option is written only when it differs).
  var DEFAULT_MODE = 'tutorial';
  function writeModeParam(m) {
    try {
      var q = new URLSearchParams(location.search);
      if (m === DEFAULT_MODE) q.delete('mode'); else q.set('mode', m);
      var qs = q.toString().replace(/=(?=&|$)/g, '');
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } catch (e) { /* some browsers block this on file://; the mode still changes */ }
  }
  function setMode(m, fromStart) {
    // A Timed round ends without asking (90 seconds; never saved).
    running = false; clearInterval(timer); timer = null; nextWait = 0; devStopAll(); tryStop();
    mode = m;
    if (!fromStart) writeModeParam(m);
    hideMsg(); clearPreview(); endGuide(); hideStuck(); stuckShown = false; setBoardNote('');
    tut.hideFewest = false;
    stepper = makeStepper(['shortcut']);
    $('modeTutorial').setAttribute('aria-pressed', m === 'tutorial' ? 'true' : 'false');
    $('modePractice').setAttribute('aria-pressed', m === 'practice' ? 'true' : 'false');
    $('modeTimed').setAttribute('aria-pressed', m === 'timed' ? 'true' : 'false');
    $('panelTutorial').hidden = m !== 'tutorial';
    $('panelPractice').hidden = m !== 'practice';
    $('panelTimed').hidden = m !== 'timed';
    if (m === 'tutorial') {
      tutShow(tut.step);
    } else if (m === 'practice') {
      showPractice();
    } else {
      solved = 0; totalMoves = 0; totalFewest = 0; moves = 0;
      board = scramble('easy'); startBoard = board.slice(); locked = true; puzzleFewest = fewest(board);
      $('tLevel').textContent = LEVELS.easy.label;
      msLeft = ROUND * 1000; showTime();
      $('startBtn').textContent = 'Start timed round';
      $('startBtn').hidden = false;
      render();
      showMsg('<p>The first 3 puzzles are easy, the next 3 are medium, and the rest are hard. When you solve one, a new one appears. Press <strong>Start timed round</strong> when you\'re ready.</p>');
    }
  }
  $('modeTutorial').addEventListener('click', function () { if (mode !== 'tutorial') { setMode('tutorial'); say('Tutorial.'); } });
  $('modePractice').addEventListener('click', function () { if (mode !== 'practice') { setMode('practice'); say('Practice mode.'); } });
  $('tutLink').addEventListener('click', function () { setMode('tutorial'); say('Tutorial.'); $('tutTitle').focus({ preventScroll: true }); });
  $('modeTimed').addEventListener('click', function () { if (mode !== 'timed') { setMode('timed'); say('Timed mode.'); } });

  /* ---------- Sound (the title bar's speaker, shared/ui.js) and settings ---------- */
  // ui.js toggles the button and announces the change; play a click so the player hears it.
  if (UI) UI.sound.onChange(function (on) { if (on) clickSound(); });

  // Light color: hand-tuned presets in style.css (body.glow-<name>); yellow is the default.
  // A comfort setting, saved on the device ("lights-off.color"), never in the address.
  var COLORS = ['yellow', 'green', 'blue', 'pink', 'purple'], COLOR_KEY = 'lights-off.color';
  function setLightColor(name) {
    COLORS.forEach(function (c) { document.body.classList.toggle('glow-' + c, c === name && c !== 'yellow'); });
    swatchBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-color') === name ? 'true' : 'false'); });
    if (UI) { if (name === 'yellow') UI.store.remove(COLOR_KEY); else UI.store.set(COLOR_KEY, name); }
  }
  // The settings popover must sit directly in the title bar's .tools (ui.js finds it there); don't
  // add an aria-controls that targets a .popover elsewhere.
  var swatchBtns = Array.prototype.slice.call(document.querySelectorAll('.swatch'));
  swatchBtns.forEach(function (b) {
    b.addEventListener('click', function () { var c = b.getAttribute('data-color'); setLightColor(c); say('Light color: ' + c + '.'); });
  });

  /* ---------- Debug tools (?dev) ---------- */
  var devMarks = [], devShow = false;
  function devRender() {
    var sols = allSolutions(board), best = sols[0] || [];
    devMarks.forEach(function (m, i) { m.classList.toggle('show', devShow && best.indexOf(i) >= 0); });
    $('devInfo').textContent = allOff(board) ? 'Board is dark.' :
      'From here: fewest ' + best.length + ' · algorithm ' + algorithmMoves(board) +
      ' (simplified ' + algorithmMoves(board, 'simple') + ', lookup ' + algorithmMoves(board, 'lookup') + ')' +
      ' · all 4 solutions: ' + sols.map(function (p) { return p.length; }).join(', ') +
      '. Puzzle fewest (from the start): ' + puzzleFewest + '.' +
      (mode !== 'timed' && curStep ? ' Algorithm (' + (mode === 'tutorial' && tut.step === 'challenge' ? 'any' : 'shortcut') + ') valid set: ' + curStep.phase + ' [' +
        curStep.cells.map(function (c) { return 'r' + (Math.floor(c / N) + 1) + 'c' + (c % N + 1); }).join(' ') + '].' : '') +
      (mode === 'tutorial' && (tut.step === 'mental' || tut.step === 'challenge') && tut.log.length ? ' Presses so far (A = algorithm step, h = not): ' + devFlags() + '.' : '');
  }
  function devFlags() {
    var b = startBoard.slice(), st = makeStepper(ANY_METHOD);
    return tut.log.map(function (i) { var ok = st.note(b, i); applyPress(b, i); return ok ? 'A' : 'h'; }).join(' ');
  }
  // Auto-play the current board: 'h' = the fewest-moves solution in random order,
  // 'a' = the algorithm in random valid order, 'ha' = 3–6 random presses, then the algorithm
  // with 8% random wrong presses.
  function devAutoPlay(kind) {
    devStopAll();
    if (locked) return;
    var R = Math.random, queue = kind === 'h' ? shuffle(fewestSolution(board), R) : [];
    var lead = kind === 'ha' ? 3 + Math.floor(R() * 4) : 0;
    devAllTimer = setInterval(function () {
      if (locked || mode === 'timed' || (mode === 'tutorial' && tut.hold)) { devStopAll(); return; }
      var i;
      if (kind === 'h') { if (!queue.length) { devStopAll(); return; } i = queue.shift(); }
      else if (lead > 0) { lead--; i = Math.floor(R() * TOTAL); }
      else if (!curStep || !curStep.cells.length) { devStopAll(); return; }
      else { var pool = ringCells(curStep); i = kind === 'ha' && R() < 0.08 ? Math.floor(R() * TOTAL) : pool[Math.floor(R() * pool.length)]; }
      focusIdx = i; setRoving(); press(i);
    }, reducedMotion() ? 30 : 120);
  }
  // Challenge: simulate the remaining puzzles (easy → heuristic; medium → algorithm or
  // heuristic then algorithm, alternating) and show the results.
  function devFill() {
    if (mode !== 'tutorial' || tut.step !== 'challenge' || !tut.ch) return;
    devStopAll();
    var ch = tut.ch, R = Math.random, alt = 0;
    while (ch.results.length < CHALLENGE_LEVELS.length) {
      var k = ch.results.length, lv = ch.order[k];
      if (!ch.boards[k]) ch.boards[k] = qualifyingBoard(lv);
      var b = ch.boards[k], x = b.slice(), p = [], st = makeStepper(['shortcut']), g = 0, i;
      if (lv === 'easy') p = shuffle(fewestSolution(b), R);
      else {
        var lead = alt++ % 2 ? 3 + Math.floor(R() * 4) : 0;
        for (; lead > 0; lead--) { i = Math.floor(R() * TOTAL); p.push(i); st.note(x, i); applyPress(x, i); }
        while (!allOff(x) && g++ < 300) { var c = st.step(x).cells; i = c[Math.floor(R() * c.length)]; st.note(x, i); applyPress(x, i); p.push(i); }
      }
      ch.results.push(chRecord(lv, b, p, lv === 'easy' ? 5 + R() * 10 : 25 + R() * 35));
    }
    chSummary();
  }
  var devAllTimer = null;
  function devStopAll() { clearInterval(devAllTimer); devAllTimer = null; }
  // The next press for the dev buttons: How to play's ringed cell, else the algorithm's.
  function devNextPress() {
    if (mode === 'tutorial' && tut.target) return tut.target.length ? tut.target[0] : null;
    return curStep && curStep.cells.length ? ringCells(curStep)[0] : null;
  }
  function devOneStep() {
    var i = locked || mode === 'timed' || (mode === 'tutorial' && tut.hold) ? null : devNextPress();
    if (i == null) { devStopAll(); return; }
    focusIdx = i; setRoving(); press(i);
    if (locked) devStopAll();
  }
  function initDev() {
    $('devBar').hidden = false;
    $('devInfo').hidden = false;
    cells.forEach(function (g, i) {
      var x = (i % N) * 100, y = Math.floor(i / N) * 100;
      devMarks.push(el('circle', { cx: x + 80, cy: y + 20, r: 8, 'class': 'dev-mark' }, g));
    });
    $('devShowSol').addEventListener('click', function () {
      devShow = !devShow;
      this.setAttribute('aria-pressed', devShow ? 'true' : 'false');
      devRender();
    });
    $('devSolve').addEventListener('click', function () {
      if (locked) return;
      if (mode === 'tutorial') { // run the algorithm, so the tutorial's own checks see real presses
        var g = 0, i;
        while (!locked && !tut.hold && (i = devNextPress()) != null && g++ < 300) press(i);
        return;
      }
      board = emptyBoard(); moves++; render(); onSolved();
    });
    $('devTime').addEventListener('click', function () {
      if (running) { msLeft = 10000; showTime(); }
    });
    $('devSolve').textContent = 'Turn all off (dev)';
    $('devSteps').addEventListener('click', function () {
      devSteps = !devSteps;
      this.setAttribute('aria-pressed', devSteps ? 'true' : 'false');
      render();
    });
    $('devStep').addEventListener('click', function () { devStopAll(); devOneStep(); });
    $('devAll').addEventListener('click', function () {
      devStopAll();
      devAllTimer = setInterval(devOneStep, matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : 160);
    });
    TUT_STEPS.forEach(function (st, k) {
      var o = document.createElement('option');
      o.value = st.id; o.textContent = (k + 1) + '. ' + st.title;
      $('devJump').appendChild(o);
    });
    $('devJump').addEventListener('change', function () {
      var id = this.value, n = stepIndex(id);
      if (n < 0) return;
      for (var k = 0; k < n; k++) tut.done[TUT_STEPS[k].id] = true;
      if (mode !== 'tutorial') setMode('tutorial');
      tutGo(id);
      this.value = '';
    });
    $('devPlayH').addEventListener('click', function () { devAutoPlay('h'); });
    $('devPlayA').addEventListener('click', function () { devAutoPlay('a'); });
    $('devPlayHA').addEventListener('click', function () { devAutoPlay('ha'); });
    $('devFill').addEventListener('click', devFill);
    $('devMental').addEventListener('click', function () {
      if (mode !== 'practice') return;
      devStopAll(); stuckShown = false; hideMsg();
      var b = emptyBoard();
      MENTAL_SET_PRESSES.forEach(function (i) { applyPress(b, i); });
      loadBoard(b); save();
      say('Mental set board loaded.');
    });
  }

  /* ---------- Start ---------- */
  LOOKUP = lookupTable();
  tut = newTut();
  buildBoard();
  if (DEV) initDev();
  var startMode = params.get('mode');
  $('practiceRef').innerHTML = algoRefHtml();
  var savedColor = UI ? UI.store.get(COLOR_KEY, 'yellow') : 'yellow';
  if (savedColor !== 'yellow' && COLORS.indexOf(savedColor) >= 0) setLightColor(savedColor);
  restore();
  setMode(startMode === 'timed' || startMode === 'practice' ? startMode : DEFAULT_MODE, true);
})();
