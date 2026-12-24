/* Big Five Reunion: the game. The title, a guest's profile with its five sliders, scoring, the
 * reveal and the end of the night. (guests.js: who they are; characters.js: drawing them;
 * room.js: the room and the guest list; eggs.js: the easter eggs and every sound.)
 *
 * Test options (URL):
 *   ?dev   an answer key and "Fill correct" in the profile, "Rate everyone" (fills, checks and opens
 *          the end of the night) and "Clear ratings" under the guest list, the guest gallery, and
 *          every description with its answers and clues
 *
 * State: ratings[id] is five levels in TRAITS order (1 very low to 5 very high, null not set) and
 * checked[id] is true once that guest is scored. Everything else (points, the totals, the marks)
 * is worked out from those two and guests.js, so there's nothing to keep in step.
 *
 * Saved on the device after every change, under "big-five-reunion.ratings":
 *   { version, guests: { id: { levels, checked } }, endSeen }   guests with nothing set are left out
 * Bump SAVE_VERSION when that shape changes: a save with another version is dropped.
 */
(function () {
  'use strict';

  var UI = window.APPSYCH_UI;
  var R = window.APPSYCH_REUNION;
  var GUESTS = window.APPSYCH_REUNION_GUESTS || [];
  var DEV = new URLSearchParams(location.search).has('dev');

  var TRAITS = [
    { key: 'o', letter: 'O', name: 'Openness to Experience' },
    { key: 'c', letter: 'C', name: 'Conscientiousness' },
    { key: 'e', letter: 'E', name: 'Extraversion' },
    { key: 'a', letter: 'A', name: 'Agreeableness' },
    { key: 's', letter: 'ES', name: 'Emotional Stability' }
  ];
  // The class year in index.html's text (room.js, classYear)
  document.querySelectorAll('.class-year').forEach(function (e) { e.textContent = R.classYear; });

  var LEVELS = ['', 'Very low', 'Low', 'Medium', 'High', 'Very high'];
  var SHORT = ['', 'VL', 'L', 'M', 'H', 'VH'];
  // A trait's mark by its points (0, 1, 2): a cross, a half, a check
  function markOf(p) { return p === 1 ? '½' : UI.glyph(p ? 'check' : 'cross'); }
  // An arrow from your rating to the answer, drawn (the fonts have no such symbol)
  function arrow() { var s = make('span', 'glyph'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>'; return s; }
  var REACT_AT = 900, REACT_FOR = 3500;  // the portrait's reaction (ms): with the total, then idle again
  var SNAP_AT = 1700;                    // the photo's flash (ms after the end opens)

  function $(id) { return document.getElementById(id); }
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function focusMain() { document.querySelector('main').focus({ preventScroll: true }); }

  /* ---------- State ---------- */
  var byId = {}, ratings = {}, checked = {};
  var endSeen = false;   // the end opens by itself once a night
  GUESTS.forEach(function (gu) { byId[gu.id] = gu; });

  function clearRatings() {
    GUESTS.forEach(function (gu) { ratings[gu.id] = [null, null, null, null, null]; });
    checked = {};
    endSeen = false;
  }

  /* ---------- Saving ---------- */
  var SAVE_KEY = 'big-five-reunion.ratings', SAVE_VERSION = 1;
  function started(id) { return ratings[id].some(Boolean); }

  function save() {
    var out = {};
    GUESTS.forEach(function (gu) {
      if (started(gu.id)) out[gu.id] = { levels: ratings[gu.id], checked: !!checked[gu.id] };
    });
    UI.store.set(SAVE_KEY, { version: SAVE_VERSION, guests: out, endSeen: endSeen });
  }

  // Takes what still fits: a guest who's gone, a level that isn't 1 to 5 or a guest checked
  // without all five is left out. Returns true if any work came back.
  function load() {
    var data = UI.store.get(SAVE_KEY, null);
    clearRatings();
    if (!data || data.version !== SAVE_VERSION || !data.guests) return false;
    GUESTS.forEach(function (gu) {
      var g = data.guests[gu.id];
      if (!g || !Array.isArray(g.levels)) return;
      ratings[gu.id] = TRAITS.map(function (t, i) { return LEVELS[g.levels[i]] ? g.levels[i] : null; });
      if (g.checked === true && ratings[gu.id].every(Boolean)) checked[gu.id] = true;
    });
    endSeen = nightOver() && data.endSeen === true;
    return GUESTS.some(function (gu) { return started(gu.id); });
  }

  // Play again: the night is over, so nothing is asked
  function newNight() {
    clearRatings();
    resultLine = null;
    UI.store.remove(SAVE_KEY);
    R.eggs.reset();
    refreshPage();
  }

  /* ---------- Scoring ---------- */
  function answer(id, i) { return byId[id].answers[TRAITS[i].key]; }
  function band(level) { return level < 3 ? 0 : level === 3 ? 1 : 2; }
  function points(id, i) { return 2 - Math.abs(band(ratings[id][i]) - band(answer(id, i))); }
  function guestPoints(id) { return TRAITS.reduce(function (sum, t, i) { return sum + points(id, i); }, 0); }
  function score() {
    var ids = Object.keys(checked);
    return { met: ids.length, got: ids.reduce(function (sum, id) { return sum + guestPoints(id); }, 0), of: ids.length * 10 };
  }
  function nightOver() { return Object.keys(checked).length === GUESTS.length; }
  function ptsText(n) { return n + (n === 1 ? ' pt' : ' pts'); }
  function answerKey(gu) {
    return TRAITS.map(function (t) { return t.letter + ': ' + SHORT[gu.answers[t.key]]; }).join(', ');
  }

  function status(id) {
    return { done: !!checked[id], text: checked[id] ? 'rated, ' + guestPoints(id) + ' of 10 points' : 'not rated yet' };
  }
  function refreshPage() {
    var s = score();
    R.room.refresh();
    $('statMet').textContent = s.met + ' / ' + GUESTS.length;
    $('statScore').textContent = s.met ? s.got + ' / ' + s.of : '–';
    $('endBtn').hidden = !nightOver();
  }

  /* ---------- Finished results ---------- */
  // A run ends with the Check that rates the last guest, and only there (check()): reopening the
  // end of the night, a reload and ?dev's Rate everyone record nothing.
  var results = window.APPSYCH_RESULTS.create({
    best: { label: 'Best score', better: 'higher', format: function (v) { return v + ' / ' + GUESTS.length * 10; } },
    count: { label: 'Nights finished' },
    empty: 'Finish the night to see your best score here.'
  });
  var resultLine = null;   // the line under the score at the end of the night

  /* ---------- Sliders ---------- */
  // Five sliders built once and reused for every guest. An unset thumb sits on Medium with a "?";
  // tapping it, or the first arrow key, sets Medium.
  var sliders = TRAITS.map(function (t, i) {
    var row = make('div', 'sl-row'), head = make('div', 'sl-head'), sl = make('div', 'sl');
    row.style.setProperty('--i', i);
    var chip = make('span', 'chip', t.letter), name = make('span', '', t.name), res = make('span', 'sl-res');
    chip.setAttribute('aria-hidden', 'true');
    name.id = 'sl-' + t.key;
    res.setAttribute('aria-hidden', 'true');       // read as part of the slider's value
    head.append(chip, name, res);
    var stops = [1, 2, 3, 4, 5].map(function (v) { return sl.appendChild(make('span', 'sl-stop', LEVELS[v])); });
    var thumb = sl.appendChild(make('span', 'sl-thumb'));
    var ans = sl.appendChild(make('span', 'sl-ans', 'Answer'));
    sl.setAttribute('role', 'slider');
    sl.tabIndex = 0;
    sl.setAttribute('aria-labelledby', name.id);
    sl.setAttribute('aria-valuemin', 1);
    sl.setAttribute('aria-valuemax', 5);
    row.append(head, sl);
    $('sliders').appendChild(row);

    sl.addEventListener('keydown', function (e) {
      var v = ratings[openId][i], k = e.key, n;
      if (k === 'ArrowRight' || k === 'ArrowUp') n = v ? Math.min(5, v + 1) : 3;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') n = v ? Math.max(1, v - 1) : 3;
      else if (k === 'Home') n = 1;
      else if (k === 'End') n = 5;
      else return;
      e.preventDefault();
      setRating(i, n);
    });
    // A mouse sets the level as it goes down. A finger may be starting to scroll the dialog, so a
    // touch sets it on lifting, or once it moves sideways (a scroll sends pointercancel instead).
    var from = null, dragging = false;
    function at(e) {
      var b = sl.getBoundingClientRect();
      return Math.max(1, Math.min(5, Math.ceil((e.clientX - b.left) / b.width * 5)));
    }
    sl.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      from = e.clientX;
      dragging = e.pointerType === 'mouse';
      if (dragging) { sl.setPointerCapture(e.pointerId); setRating(i, at(e)); }
    });
    sl.addEventListener('pointermove', function (e) {
      if (from === null) return;
      if (!dragging && Math.abs(e.clientX - from) > 8) { dragging = true; sl.setPointerCapture(e.pointerId); }
      if (dragging) setRating(i, at(e));
    });
    sl.addEventListener('pointerup', function (e) {
      if (from !== null && !dragging) setRating(i, at(e));
      from = null;
    });
    sl.addEventListener('pointercancel', function () { from = null; });
    return { el: sl, stops: stops, thumb: thumb, ans: ans, res: res };
  });

  function drawSlider(i) {
    var s = sliders[i], v = ratings[openId][i], done = checked[openId], right = answer(openId, i);
    var text = v ? LEVELS[v] : 'Not set';
    s.el.classList.toggle('unset', !v);
    s.thumb.style.setProperty('--at', (v || 3) - 1);
    s.stops.forEach(function (stop, k) { stop.classList.toggle('on', k + 1 === v); });
    s.ans.hidden = !done;
    s.res.textContent = '';
    if (done) {
      var p = points(openId, i);
      s.ans.style.setProperty('--at', right - 1);
      s.res.append(markOf(p), ' ' + ptsText(p));
      text += '. Answer: ' + LEVELS[right] + '. ' + p + (p === 1 ? ' point' : ' points');
      s.el.setAttribute('aria-readonly', 'true');
    } else s.el.removeAttribute('aria-readonly');
    s.el.setAttribute('aria-valuenow', v || 3);
    s.el.setAttribute('aria-valuetext', text);
  }

  function setRating(i, v) {
    if (checked[openId] || ratings[openId][i] === v) return;
    ratings[openId][i] = v;
    save();
    drawSlider(i);
    drawFoot();
  }

  /* ---------- Profile ---------- */
  var openId = null, portrait = null, timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }

  // The Now paragraph into box; with marks, its clue sentences are highlighted and lettered
  function writeNow(box, gu, marks) {
    box.textContent = '';
    gu.now.forEach(function (s, k) {
      if (k) box.append(' ');
      if (!marks || !s.clue) { box.append(s.text); return; }
      var mark = make('mark', 'clue', s.text), names = [], chips = mark.appendChild(make('span', 'chips'));
      chips.setAttribute('aria-hidden', 'true');
      TRAITS.forEach(function (t) {
        if (s.clue.indexOf(t.key) < 0) return;
        chips.append(make('span', 'chip', t.letter));
        names.push(t.name);
      });
      mark.append(make('span', 'sr-only', ' (Clue: ' + names.join(', ') + ')'));
      box.append(mark);
    });
  }

  function drawText(gu) {
    $('pfThen').textContent = '“' + gu.then + '”';
    writeNow($('pfNow'), gu, checked[gu.id]);
    $('pfLegend').hidden = !checked[gu.id];
  }

  function drawFoot() {
    var done = !!checked[openId], set = ratings[openId].filter(Boolean).length;
    $('pfCheck').hidden = $('pfSet').hidden = done;
    $('pfCheck').disabled = set < 5;
    $('pfSet').textContent = set < 5 ? 'Set all five sliders first (' + set + ' / 5)' : '';
    $('pfRes').hidden = $('pfDone').hidden = !done;
    if (done) {
      $('pfRes').textContent = guestPoints(openId) + ' / 10 points';
      $('pfDone').textContent = nightOver() && !endSeen ? 'See the end of the night' : 'Back to the reunion';
    }
  }

  function drawProfile() {
    drawText(byId[openId]);
    TRAITS.forEach(function (t, i) { drawSlider(i); });
    drawFoot();
  }

  function openProfile(id) {
    var gu = byId[id], svg = $('pfPortrait');
    openId = id;
    $('pfName').textContent = gu.name;
    $('pfJob').textContent = gu.job.charAt(0).toUpperCase() + gu.job.slice(1);
    $('pfTag').textContent = gu.name.split(' ')[0];
    svg.textContent = '';
    R.el(svg, 'rect', { x: -140, y: -30, width: 280, height: 50, f: 'floor' });
    R.el(svg, 'rect', { x: -140, y: -34, width: 280, height: 4, f: 'wall-line' });
    portrait = svg.appendChild(R.buildGuest(gu));
    $('pfKey').textContent = 'Answers: ' + answerKey(gu);
    $('pf').classList.remove('fresh');
    drawProfile();
    R.room.pause(true);
    UI.openModal('profile', { onClose: function () {
      stopTimers();
      openId = null;
      R.room.pause(false);
      if (nightOver() && !endSeen) openEnd();
    } });
    $('profile').scrollTop = 0;
  }

  function check() {
    var p;
    checked[openId] = true;
    save();
    if (nightOver()) resultLine = results.finish({ value: score().got }).text;
    p = guestPoints(openId);
    $('pf').classList.add('fresh');
    drawProfile();
    refreshPage();
    $('pfRes').focus({ preventScroll: true });   // Check is gone; this also reads the total aloud
    later(function () { portrait.setAttribute('data-pose', p >= 9 ? 'cheer' : p >= 5 ? 'wave' : 'shrug'); }, UI.motion.reduced() ? 0 : REACT_AT);
    later(function () { portrait.setAttribute('data-pose', 'idle'); }, REACT_AT + REACT_FOR);
  }

  /* ---------- The end of the night ---------- */
  function drawPhoto() {
    var svg = $('photoSvg');
    if (svg.firstChild) return;
    R.el(svg, 'rect', { x: 0, y: 400, width: 1500, height: 70, f: 'floor' });
    R.el(svg, 'rect', { x: 0, y: 396, width: 1500, height: 4, f: 'wall-line' });
    R.bunting(svg, -10, 6, 760, 6, 60, 12);
    R.bunting(svg, 740, 6, 1510, 6, 60, 12);
    // Every other guest stands a little behind, so the row overlaps like a group photo
    [1, 0].forEach(function (back) {
      R.room.order.forEach(function (id, k) {
        if (k % 2 !== back) return;
        var g = R.el(svg, 'g', { transform: 'translate(' + (122 + k * 126) + ' ' + (back ? 422 : 446) + ') scale(.92)' });
        g.appendChild(R.buildGuest(byId[id], { pose: 'cheer' }));
      });
    });
  }

  // One row per guest: your level, the answer when it differs, and the mark for the points
  function drawSummary() {
    var table = $('sum'), head, body;
    table.textContent = '';
    head = table.createTHead().insertRow();
    head.append(make('th', '', 'Guest'));
    TRAITS.forEach(function (t) {
      var th = make('th'), chip = make('span', 'chip', t.letter);
      chip.setAttribute('aria-hidden', 'true');
      th.append(chip, make('span', 'sr-only', t.name));
      head.append(th);
    });
    head.append(make('th', '', 'Points'));
    head.querySelectorAll('th').forEach(function (th) { th.scope = 'col'; });
    body = table.createTBody();
    R.room.order.forEach(function (id) {
      var tr = body.insertRow(), names = byId[id].name.split(' '), th = make('th', '', names[0]);
      th.scope = 'row';
      th.append(make('span', 'last', ' ' + names.slice(1).join(' ')));
      tr.append(th);
      TRAITS.forEach(function (t, i) {
        var you = ratings[id][i], right = answer(id, i), p = points(id, i), td = make('td'), seen = make('span');
        seen.setAttribute('aria-hidden', 'true');
        var to = make('span', 'to'), b = make('b');
        if (you !== right) to.append(arrow(), ' ' + SHORT[right] + ' ');
        b.append(markOf(p));
        seen.append(SHORT[you] + ' ', to, b);
        td.append(seen, make('span', 'sr-only', 'You: ' + LEVELS[you] + '. Answer: ' + LEVELS[right] + '. ' + ptsText(p)));
        tr.append(td);
      });
      tr.append(make('td', '', guestPoints(id) + ' / 10'));
    });
    $('sumKey').replaceChildren('Your rating, then the answer if it was different (VL very low, L low, M medium, H high, VH very high). ',
      markOf(2), ' 2 points, ½ 1 point, ', markOf(0), ' 0 points. ' + TRAITS.map(function (t) { return t.letter + ' ' + t.name; }).join(', ') + '.');
  }

  // The first time, everyone cheers until the flash freezes them; later it's already a photo
  function openEnd() {
    var photo = $('photo'), again = false, first = !endSeen;
    endSeen = true;
    save();
    drawPhoto();
    drawSummary();
    $('endScore').textContent = score().got + ' / ' + score().of;
    $('endLine').textContent = resultLine || '';
    $('endLine').hidden = !resultLine;
    photo.classList.remove('snap');
    photo.classList.toggle('paused', !first);
    R.room.pause(true);
    $('againBtn').onclick = function () { again = true; UI.closeModal('end'); };
    UI.openModal('end', { onClose: function () {
      stopTimers();
      photo.classList.add('paused');
      R.room.pause(false);
      if (!again) return;
      newNight();
      focusMain();
      UI.announce('A new night. No guests rated yet.');
    } });
    $('end').scrollTop = 0;
    if (first) later(function () { photo.classList.add('snap', 'paused'); }, SNAP_AT);
  }

  /* ---------- Start ---------- */
  var resumed = load();
  R.room.init({ onOpen: openProfile, status: status });
  R.eggs.init({ left: function () { return GUESTS.length - score().met; }, leave: openEnd });
  refreshPage();
  $('pfCheck').addEventListener('click', check);
  $('pfDone').addEventListener('click', function () { UI.closeModal('profile'); });
  $('endBtn').addEventListener('click', openEnd);
  // The title shows on a fresh night only; with work in hand the page carries on where it was.
  // The room keeps moving behind it (Escape or a click outside starts too).
  // Nothing opened it, so focus goes to main: the next Tab is the top of the activity
  if (!resumed) UI.openModal('welcome', { onClose: focusMain });

  if (DEV) {
    $('pfDev').hidden = $('devBar').hidden = false;
    $('pfFill').addEventListener('click', function () { TRAITS.forEach(function (t, i) { setRating(i, answer(openId, i)); }); });
    $('devRateAll').addEventListener('click', function () {
      GUESTS.forEach(function (gu) {
        if (checked[gu.id]) return;
        ratings[gu.id] = TRAITS.map(function (t) { return gu.answers[t.key]; });
        checked[gu.id] = true;
      });
      refreshPage();
      openEnd();
    });
    $('devClear').addEventListener('click', newNight);
    R.initGallery(answerKey);
    // Every description on one page, with its answers and clues
    GUESTS.forEach(function (gu) {
      var box = $('devTexts').appendChild(make('div', 'card')), now = make('p');
      writeNow(now, gu, true);
      box.append(make('h3', '', gu.name), make('p', 'hint', answerKey(gu)), make('p', '', '“' + gu.then + '”'), now);
    });
  }
})();
