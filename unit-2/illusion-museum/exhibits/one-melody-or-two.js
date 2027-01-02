/* Exhibit: one melody or two (the auditory room's nook at 72, a pedestal). Format: registry.js, EXHIBIT. A low note and a high note take
   turns, low, high, low and a rest, over and over: a gallop. Slow, or near in pitch, it's heard as one tune; fast, or far apart in
   pitch, or on two instruments, it falls apart into two beats, a high one and a low one. After Leon van Noorden (1975).
   - The first time: its card, then Play, which waits for the recorded notes. It plays Slow and Near for about RUN.near seconds and goes straight on Fast and Far,
     with no gallop in between, and RUN.ask seconds later asks what the player hears (ASK; guide.js) while it goes on. At the answer it stops, and the picture
     with it, and lines are drawn through the notes, from left to right, the way the player answered (stepShow(); It changes: one way, then the other).
     Then the explanation, and its controls, still on Fast and Far. With sound off there is nothing to ask: it goes straight to its controls, and asks on another visit.
   - The notes (fill()): one gallop after another, each evenly spaced. The low note never changes. Slow or Fast sets the time from one
     note to the next, Near or Far how far above the low note the high one is, Same instrument or Two instruments what plays the high
     one; nothing else differs. Pressed while it plays, the speed and the distance move there over a few gallops (RAMP).
   - The sound (voice()): recorded notes (NOTES: instrument-notes.js, added to the page when this first opens), each played at the
     speed that gives it its pitch, and set so that its attack is heard on the beat. Until they're there, or without them, plain tones
     made in code. What a run begins with it keeps.
   - The picture runs from left to right, a note's height its pitch, the newest at the line on the right. Hear it: a dot for each note
     (a diamond for the second instrument), joined by lines the way the player says it's heard, never by the settings: One or Two, from the gallop they said it
     in; no line until they say. Look inside: each note as long as it sounds, a line for every semitone, a mark for every tenth of a
     second, and a bracket under every gallop. With sound off both move the same. Under reduced motion the picture stands still
     and the notes are written into it from left to right, page by page.
   - Nothing sounds until Play (Space does the same). player.js keeps the time.
   - The small model in the hall: two gallops as balls on pins, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the speeds and the distances, SLOT and UP; the first time, RUN; the question, ASK; the low note, LOW; how the plain
   tones sound, TONES; the picture's size and scale, BOX; the views, below. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var NOTES = 'instrument-notes.js';
  var LOW = 392, UP = { near: 2, far: 14 };              // the low note (Hz), and how many semitones above it the high one is
  var SLOT = { slow: 0.24, fast: 0.1 };                  // seconds from one note to the next; the rest is as long
  var RAMP = { slot: 10, up: 6 };                        // how many gallops a change of speed takes, and a change of distance
  var LEN = 0.16, OUT = 0.06, ON = 0.01;                 // seconds a note sounds, its fade at the end, and from its time to its attack
  var LOUD = 0.4;                                        // how loud the recorded notes are
  var TONES = { struck: 0.283, blown: 0.246, up: 0.008 };   // the plain tones: how loud each is, and the seconds they take to begin
  var BUZZ = [0, 0.35, 0.8, 1, 0.8, 0.5, 0.3, 0.2, 0.1];     // the blown one's overtones
  var BOX = { x: 40, wide: 10, secs: 3.1, low: -1.35, semi: 0.22, most: 40 };   // where Look inside stands (m); the picture's width and the seconds in it; the low note's height, a semitone's; how many notes it holds
  var RUN = { near: 5.6, ask: 5, wait: 0.5, draw: 2.4, rest: 3.2, slow: 0.8 };   // seconds: slow and near (it changes with the next gallop), then to the question; after the answer, before the lines, while they're drawn and after them; how long the notes may take to come before the line says so
  var LOWER = { hear: 0.9, inside: 1.4 };                // how much lower each view stands on an upright screen, clear of the line at the top
  // what starts it, the question (guide.js) with how each answer is drawn, and the line over the lines
  var FIRST = { name: 'Listen first', ask: 'Press Play to hear the tune.', button: 'Play' };
  var ASK = { name: 'Quick question', ask: 'What do you hear now?', choices: ['One galloping tune', 'Two separate beats', 'It changes'] }, WAYS = { 'One galloping tune': 'one', 'Two separate beats': 'two', 'It changes': 'both' };
  var TURNS = 'The notes still take turns: low, high, low.', COMING = 'Getting the notes ready.';
  var NOW = { fast: ['Slowing down.', 'Speeding up.'], far: ['Moving closer.', 'Moving apart.'], two: ['The same instrument.', 'Two instruments.'] };   // (said to a screen reader)

  function hz(up) { return LOW * Math.pow(2, up / 12); }
  // a recorded instrument's note for a pitch: the highest that isn't above it
  function nearest(list, f) { var out = list[0]; list.forEach(function (n) { if (n.hz <= f * 1.02) out = n; }); return out; }
  // one note, on an audio context, its attack heard ON after the time at. blown: the second instrument. rec: the recorded notes, or null
  function voice(ac, to, at, f, blown, rec) {
    var g = ac.createGain(), end = at + ON + LEN, s, v;
    g.connect(to);
    if (rec) {
      var n = nearest(blown ? rec.oboe : rec.marimba, f), r = f / n.hz;
      v = LOUD * n.vol; at += ON - n.on / r;
      s = ac.createBufferSource(); s.buffer = n.buffer; s.playbackRate.value = r;
      g.gain.setValueAtTime(v, at);
    } else {
      s = ac.createOscillator(); s.frequency.value = f; at += ON - TONES.up / 2;
      v = blown ? TONES.blown : TONES.struck;
      if (blown) s.setPeriodicWave(ac.createPeriodicWave(new Float32Array(BUZZ.length), new Float32Array(BUZZ)));
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + TONES.up);
      if (!blown) g.gain.exponentialRampToValueAtTime(v *= 0.35, end - OUT);
    }
    g.gain.setValueAtTime(v, end - OUT); g.gain.linearRampToValueAtTime(0, end);
    s.connect(g); s.start(at); s.stop(end + 0.01);
  }
  // the recorded notes, ready to play: fn(them), or no() if they can't be had
  function decode(data, fn, no) {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, out = {}, left = 0, bad = false;
    if (!data || !OAC) { no(); return; }
    var ac = new OAC(1, 1, 48000);
    Object.keys(data).forEach(function (k) {
      out[k] = data[k].map(function (d) {
        var n = { hz: d.hz, on: d.on, vol: d.vol, buffer: null }, text = atob(d.wav), raw = new Uint8Array(text.length);
        for (var i = 0; i < raw.length; i++) raw[i] = text.charCodeAt(i);
        left++;
        ac.decodeAudioData(raw.buffer, function (b) { n.buffer = b; if (!--left && !bad) fn(out); }, function () { if (!bad) no(); bad = true; });
        return n;
      });
    });
  }

  M.exhibit({
    id: 'one-melody-or-two',
    title: 'One melody or two',
    fox: 'Two notes take turns in here. Or is it two tunes? Listen while it speeds up.',
    listen: 'A low note and a high note take turns. Listen for whether they make one tune or two.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 72 },
    terms: ['gestalt-psychology', 'proximity', 'similarity'],
    ced: ['2.1.A.4'],
    card: {
      start: { text: 'Listen to the tune, and notice when it changes.' },
      why: 'The notes came in the same order the whole time. Your brain sorts sounds into sources, and notes that are close in pitch go together. Played fast and far apart, the low notes joined up with one another, and so did the high ones. That’s **proximity**.',
      more: 'Notes with the same kind of sound group too (**similarity**): a marimba and an oboe tend to split even when their pitches are close. These are **Gestalt** principles, the same ones that group what you see. Some settings can be heard either way, and the person beside you may disagree. Leon van Noorden studied this gallop in 1975.',
      then: { title: 'Split it another way', text: 'Press Near to bring the notes back together, then Two instruments. Only the kind of sound changes.' }
    },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 0, 26], look: [0, 0, 0], fov: 17, hfov: 24 },
      { id: 'inside', label: 'Look inside', later: true, eye: [BOX.x, 0, 26], look: [BOX.x, 0, 0], fov: 17, hfov: 24 }
    ],

    // the small model: low, high, low, twice, as balls on pins
    build: function (ctx) {
      var THREE = ctx.THREE, base = new THREE.BoxGeometry(0.62, 0.04, 0.12), parts = [];
      base.translate(0, 0.02, 0); parts.push(base.toNonIndexed());
      [-3, -2, -1, 1, 2, 3].forEach(function (i, k) {
        var h = k % 3 === 1 ? 0.46 : 0.2, pin = new THREE.CylinderGeometry(0.007, 0.007, h, 6), ball = new THREE.SphereGeometry(0.04, 16, 12);
        pin.translate(i * 0.085, h / 2 + 0.04, 0); ball.translate(i * 0.085, h + 0.06, 0); parts.push(pin.toNonIndexed(), ball.toNonIndexed());
      });
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBar }));
      m.name = 'melody-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, o3 = new THREE.Object3D(), col = new THREE.Color();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }

      /* ---------- The recorded notes ---------- */
      var bank = null, rec = null, loading = 'loading';   // the notes once they're ready; the ones this run plays with
      function none() { loading = 'none'; }
      function load() { decode(M.instruments, function (b) { bank = b; loading = 'ready'; read(); }, none); }
      if (M.instruments) load();
      else { var s = document.createElement('script'); s.src = NOTES; s.onload = load; s.onerror = none; document.head.appendChild(s); }

      /* ---------- What is played ---------- */
      // notes: { t: when, high, up: semitones above the low note, two: on the second instrument, first and last: when the gallop's first and last begin,
      // heard: how the player says it's heard; and how it's drawn: was, pre, show, k, tone }, oldest first. Times are the picture's own, which carries on where it stopped
      var set = { fast: false, far: false, two: false }, now = { slot: SLOT.slow, up: UP.near }, notes = [], due = 0, T = 0, base = 0, page = -BOX.secs;
      var answer = null, played = false, view = 'hear', last = '', ui = {}, eased = 1, heard = sctx.sound.on();   // last: the line at the top; heard: whether the site's sound is on
      var stage = '', since = 0, turned = null, way = '';   // stage: where the first time is: ready, load, listen, ask, show ('': over, or done before); since: seconds it has waited, or since the answer; turned: when the first fast gallop begins; way: how the answer is drawn
      function goal() { return { slot: set.fast ? SLOT.fast : SLOT.slow, up: set.far ? UP.far : UP.near }; }
      function toward(a, b, step) { return a < b ? Math.min(b, a + step) : Math.max(b, a - step); }
      function gallop(t, slot, up, pre) {
        [0, 1, 2].forEach(function (i) { notes.push({ t: t + i * slot, i: i, high: i === 1, up: i === 1 ? up : 0, two: i === 1 && set.two, first: t, last: t + 2 * slot, heard: undefined, was: null, pre: pre, show: null, k: 0, tone: pre ? 0.5 : 1 }); });
      }
      // the gallops that begin before the time to
      function fill(to) {
        while (due < to) {
          var g = goal();
          if (stage) { now = g; if (set.fast && turned == null) turned = due; }   // (at once, the first time)
          // (the speed changes by the same share each time, the distance by the same number of semitones)
          now.slot = Math.exp(toward(Math.log(now.slot), Math.log(g.slot), Math.log(SLOT.slow / SLOT.fast) / RAMP.slot)); if (Math.abs(now.slot - g.slot) < 1e-6) now.slot = g.slot;
          now.up = toward(now.up, g.up, (UP.far - UP.near) / RAMP.up);
          gallop(due, now.slot, now.up, false); due += 4 * now.slot;
        }
      }
      // the picture before anything has been played: the pattern as it's set, up to now
      function lay() {
        var g = goal(), old = notes.slice(), i, a, b;
        notes = []; now = g; played = false;
        for (i = Math.ceil(BOX.secs / (4 * g.slot)); i > 0; i--) gallop(T - i * 4 * g.slot, g.slot, g.up, true);
        for (i = 1; i <= notes.length && i <= old.length; i++) { a = notes[notes.length - i]; b = old[old.length - i]; if (a.i !== b.i) break; a.was = { t: b.t, up: b.up }; a.tone = b.tone; }
        eased = sctx.reduced() ? 1 : 0;
      }
      function make(way, from, to, when) {
        fill(base + to);
        notes.forEach(function (n) { if (!n.pre && n.t >= base + from && n.t < base + to) voice(way.ac, way.out, when(n.t - base), hz(n.up), n.two, rec); });
      }
      var P = M.player(sctx.sound, { play: make, change: function () { if (!P.on) { notes = notes.filter(function (n) { return n.t <= T; }); } read(); } });
      function begin() { rec = bank; base = due = T; now = goal(); answer = null; played = true; }
      function play() { if (P.on) { P.stop(); return; } sctx.sound.ask(function () { begin(); P.start(); }); }
      function choose(what, on) {
        if (set[what] === on) return;
        set[what] = on; answer = null;
        if (P.on) sctx.announce(NOW[what][on ? 1 : 0]); else lay();
        read();
      }
      function say(a) {
        answer = a;
        var last = notes.filter(function (n) { return n.t <= T; }).pop();
        notes.forEach(function (n) { if (n.t <= T && (!P.on || n.first === last.first)) n.heard = a; });
        read();
      }

      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: go },
        steps: [{ name: ASK.name, ask: ASK.ask, choices: ASK.choices, enter: function () {} }],
        done: function (answers) { way = WAYS[answers[0]]; stage = 'show'; since = 0; sctx.rest(true); P.stop(); if (sctx.reduced()) page = T - BOX.secs; read(); },
        say: sctx.announce
      });
      function go() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          if (sctx.sound.on()) { stage = 'load'; since = 0; sctx.rest(true); stepShow(0); } else { begin(); P.start(); free(true); }
        });
      }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; turned = null; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      function stepShow(dt) {
        since += dt;
        if (stage !== 'ready' && stage !== 'show' && !sctx.sound.on()) { if (!P.on) { begin(); P.start(); } free(true); return; }
        if (stage === 'load') { if (loading === 'loading') read(); else { begin(); P.start(); stage = 'listen'; read(); } }
        else if (stage === 'listen') {
          if (!set.fast && P.t >= RUN.near) set.fast = set.far = true;
          if (turned != null && T >= turned + RUN.ask) { stage = 'ask'; sctx.rest(false); guide.next(); }
        } else if (stage === 'show') {
          var x = sctx.reduced() && since >= RUN.wait ? B.wide : B.wide * (since - RUN.wait) / RUN.draw;   // (how far across the lines have got)
          notes.forEach(function (n) { if (n.x + L <= x && n.t >= turned) n.heard = way === 'both' ? (n.first < T - B.secs / 2 ? 'one' : 'two') : way; });
          if (since >= RUN.wait + RUN.draw + RUN.rest) { free(false); sctx.finish(); }
        }
      }

      /* ---------- The picture ---------- */
      var B = BOX, V = B.wide / B.secs, L = B.wide / 2, high = function (up) { return B.low + up * B.semi; };
      var dim = pal.earMark.clone().lerp(pal.gallery, 0.62), faint = pal.earMark.clone().lerp(pal.gallery, 0.84);
      var inside = new THREE.Group(); inside.position.x = B.x; sc.add(inside);
      function many(geo, name, to, z) { var m = new THREE.InstancedMesh(geo, flat({}), B.most); m.name = name; m.frustumCulled = false; m.position.z = z; m.setColorAt(0, col); to.add(m); return m; }
      var unit = new THREE.PlaneGeometry(1, 1), right = new THREE.PlaneGeometry(1, 1); right.translate(-0.5, 0, 0);   // (right: its right end where it's put)
      // what a note looks like as long as it sounds: struck, it dies away; blown, it holds
      var wedge = new THREE.BufferGeometry(); wedge.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 1, -0.12, 0, 1, 0.12, 0, 0, -0.5, 0, 1, 0.12, 0, 0, 0.5, 0], 3));
      var block = new THREE.PlaneGeometry(1, 0.8); block.translate(0.5, 0, 0);
      var links = many(unit, 'melody-links', sc, -0.01), dots = many(new THREE.CircleGeometry(0.17, 32), 'melody-dots', sc, 0), gems = many(new THREE.CircleGeometry(0.24, 4), 'melody-gems', sc, 0);
      var struck = many(wedge, 'melody-struck', inside, 0), blown = many(block, 'melody-blown', inside, 0), under = many(right, 'melody-gallops', inside, 0), marks = many(unit, 'melody-marks', inside, 0);
      function still(to, w, h, x, y, c) { var m = new THREE.Mesh(unit, flat({ color: c })); m.scale.set(w, h, 1); m.position.set(x, y, -0.02); to.add(m); return m; }
      for (var i = 0; i <= UP.far; i++) still(inside, B.wide, i ? 0.012 : 0.02, 0, high(i), faint);
      var FOOT = B.low - 0.85, heads = [still(sc, 0.03, 4, L, 0, dim), still(inside, 0.03, 4.2, L, -0.1, dim)];

      function put(m, i, x, y, w, h, turn, c, k) {
        o3.position.set(x, y, 0); o3.rotation.set(0, 0, turn); o3.scale.set(w, h, 1); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
        m.setColorAt(i, col.copy(pal.gallery).lerp(c, k));
      }
      function done(m, n) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
      function draw(dt) {
        var still_ = sctx.reduced(), head = T, c = [0, 0, 0, 0, 0, 0, 0], last = {}, span = null, e;
        eased = Math.min(1, eased + dt / 0.45); e = 1 - Math.pow(1 - eased, 3);
        if (!still_) page = T - B.secs;
        else if (T > page + B.secs + 1e-6) { page = T; notes.forEach(function (n) { if (n.t <= T) page = n.first; }); }
        notes = notes.filter(function (n) { return n.t > T - B.secs - 1; });
        if (still_) { head = Math.min(T, page + B.secs); if (P.on) notes.forEach(function (n) { if (n.t <= T) head = n.t; }); }
        heads[0].position.x = -L + (head - page) * V; heads[1].position.x = heads[0].position.x + (still_ && P.on ? LEN * V : 0);
        notes.forEach(function (n, j) {
          if (n.t > T) return;
          if (n.heard === undefined) n.heard = n.pre ? null : answer;
          if (n.show !== n.heard) { n.k = still_ ? 0 : n.k - dt / 0.15; if (n.k <= 0) { n.k = still_ ? 1 : 0; n.show = n.heard; } } else n.k = Math.min(1, n.k + dt / 0.3);
          var age = still_ ? LEN : T - n.t, t = n.was ? n.was.t + (n.t - n.was.t) * e : n.t, up = n.was ? n.was.up + (n.up - n.was.up) * e : n.up, x = -L + (t - page) * V, y = high(up);
          var fade = still_ ? (n.t < page - 1e-6 ? 0 : 1) : Math.max(0, Math.min(1, (x + L) / 1.2)), lit = n.tone * fade, hue = n.two ? pal.earOne : pal.earBar;
          n.x = x; n.y = y;
          if (fade > 0) {
            // the dot: it grows as its note begins, a little larger while the note sounds
            var size = still_ || n.pre ? 1 : Math.min(1, age / 0.05) * (1 + 0.3 * Math.max(0, 1 - age / 0.22));
            put(n.two ? gems : dots, n.two ? c[1]++ : c[0]++, x, y, size, size, 0, hue, lit);
            // the line to it, from the note before it: any (one tune), or its own kind's (two)
            var from = n.show === 'one' ? notes[j - 1] : n.show === 'two' ? last[n.high] : null;
            if (from && n.k > 0 && from.t >= page - 1e-6) { var dx = x - from.x, dy = y - from.y; put(links, c[2]++, (x + from.x) / 2, (y + from.y) / 2, Math.hypot(dx, dy), 0.06, Math.atan2(dy, dx), pal.earMark, n.k * lit); }
            // as long as it sounds
            put(n.two ? blown : struck, n.two ? c[4]++ : c[3]++, x, y, Math.max(1e-3, (n.pre ? LEN : Math.min(LEN, age)) * V), 0.24, 0, hue, lit);
          }
          // the gallop's bracket, drawn as far as it has got
          if (!n.i) span = { x: x, lit: lit, at: lit > 0 ? c[5]++ : -1 };
          if (span && span.at >= 0) { var to = x + (n.pre ? LEN : Math.min(age, n.i < 2 && !still_ ? (n.last - n.first) / 2 : LEN)) * V; put(under, span.at, to, B.low - 0.45, Math.max(1e-3, to - span.x), 0.05, 0, pal.earStep, 0.8 * span.lit); }
          last[n.high] = n;
        });
        for (var q = Math.ceil(page * 10 - 1e-6); q / 10 <= page + B.secs + 1e-6 && c[6] < B.most; q++) { var x = -L + (q / 10 - page) * V, tall = q % 5 ? 0.12 : 0.26; put(marks, c[6]++, x, FOOT - tall / 2, 0.025, tall, 0, pal.earMark, 0.6 * (still_ ? 1 : Math.max(0, Math.min(1, (x + L) / 1.2)))); }
        [dots, gems, links, struck, blown, under, marks].forEach(function (m, k) { done(m, c[k]); });
      }

      /* ---------- The line, and the buttons ---------- */
      function words() {
        var rich = P.on ? rec : bank;
        if (stage) return stage === 'show' ? TURNS : stage === 'load' && since > RUN.slow ? COMING : '';
        if (view === 'inside') return set.two ? (rich ? 'Tapering: struck, on a marimba. Even: blown, on an oboe.' : 'Tapering: a soft tone. Even: a buzzing one.') : 'Each bracket is one gallop. Small marks: tenths of a second.';
        return P.silent() || (set.two ? (rich ? 'Dots: a marimba. Diamonds: an oboe.' : 'Dots: a soft tone. Diamonds: a buzzing one.') : '');
      }
      function press(b, on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      function read() {
        if (!ui.free) return;
        var t = words(); if (t !== last) { last = t; sctx.line(t); }
        press(ui.slow, !set.fast); press(ui.fast, set.fast); press(ui.near, !set.far); press(ui.far, set.far); press(ui.same, !set.two); press(ui.two, set.two);
        press(ui.hear1, answer === 'one'); press(ui.hear2, answer === 'two');
        ui.hear1.disabled = ui.hear2.disabled = view === 'inside' || !played || !heard;
      }
      function button(words_, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function pick(el, name, a, b) { var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', name); s.appendChild(a); s.appendChild(b); el.appendChild(s); }
      lay(); eased = 1; draw(0);

      return {
        update: function (dt) {
          P.step(dt);
          if (heard !== sctx.sound.on()) { heard = !heard; read(); }
          if (P.on) {
            T = base + P.t; fill(T + 1e-6);
          }
          if (stage) stepShow(dt);
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { if (out.aspect < 0.9) { var d = LOWER[id]; out.eye.y += d; out.look.y += d; } },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var two = document.createElement('span'); two.className = 'view-free'; ui.free.appendChild(two);   // (two choices side by side on a phone too)
          pick(two, 'Speed', ui.slow = button('Slow', function () { choose('fast', false); }), ui.fast = button('Fast', function () { choose('fast', true); }));
          pick(two, 'Distance in pitch', ui.near = button('Near', function () { choose('far', false); }), ui.far = button('Far', function () { choose('far', true); }));
          pick(ui.free, 'Instruments', ui.same = button('Same instrument', function () { choose('two', false); }), ui.two = button('Two instruments', function () { choose('two', true); }));
          pick(ui.free, 'What you hear', ui.hear1 = button('One', function () { say('one'); }), ui.hear2 = button('Two', function () { say('two'); }));
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = ''; heard = sctx.sound.on();
          var first = !sctx.guided();
          ui.guide.hidden = !first; ui.free.hidden = first;
          if (first) { stage = 'ready'; sctx.guide(true); guide.start(); }
          read();
        },
        key: function (code) { if (code === 'Space') { if (stage) go(); else play(); return true; } return false; },
        leave: function () { P.gone(); ui = {}; stage = last = way = ''; since = 0; turned = null; set = { fast: false, far: false, two: false }; answer = null; notes = []; T = 0; page = -B.secs; view = 'hear'; lay(); eased = 1; draw(0); },
        // for scripted checks: its state; one note, and a stretch of what's playing, on any audio context
        voice: voice, make: make, bank: function () { return bank; },
        debug: function () {
          return { on: P.on, t: P.t, T: T, page: page, notes: notes.map(function (n) { return { t: n.t - base, i: n.i, up: n.up, two: n.two, heard: n.heard || null, show: n.show, k: n.k, x: n.x, y: n.y, pre: n.pre }; }), slot: now.slot, up: now.up, set: { fast: set.fast, far: set.far, two: set.two }, answer: answer, stage: stage, turned: turned == null ? null : turned - base, RUN: RUN,
            sounds: loading, recorded: !!rec, head: heads[0].position.x, links: links.count, gems: gems.count, dots: dots.count, SLOT: SLOT, UP: UP, LEN: LEN, ON: ON, LOW: LOW, wide: B.wide, secs: B.secs, x0: B.x };
        }
      };
    }
  });
})();
