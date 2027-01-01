/* Exhibit: the missing fundamental (the auditory room's nook at 252, a pedestal). Format: registry.js, EXHIBIT. A short tune whose notes
   lose their lowest tone, the one that matches the pitch you hear, and the tune stays exactly where it was.
   - The sound (mixer() and sound()): every note is seven pure tones, the fundamental and those two to seven times as fast (LOUD). The
     fundamental and the other six go out by two gains of their own, so All tones, Lowest removed and Lowest alone only move those two,
     at any moment, and nothing else in the sound changes. Lowest alone is played louder (ALONE). The fundamentals lie from 196 to
     392 Hz, which a laptop's speaker can play.
   - Where each tone is in its swing as a note begins (TURN) decides what a small speaker's own distortion adds: with these, what the
     six tones make at the fundamental's pitch cancels out, both from pairs of them and from threes. With other LOUD the numbers
     change too.
   - The first time: its card, then Play. The tune goes round RUN.all times as it is and RUN.without times without its lowest tone, and stops. Then it asks
     whether the tune got higher or lower (STEP; guide.js). Until that's answered every note lies at one height (rise), since
     their heights would answer it. Then, by itself (stepShow()), the notes go to their heights, and the tune goes round once with the lowest tone and once without. Then the
     explanation, and its controls. With sound off there is nothing to ask: it goes straight to its controls, and asks on another visit.
   - Controls: Play and Pause, which tones (All tones, Lowest removed, Lowest alone), and the two views.
   - The picture. Hear it: what it seems to do, a ball bouncing along the notes of the tune, each as high as it sounds, and slimmer
     while the lowest tone is out. Look inside: what is played, each tone a bar as high as it is fast and as wide as it is
     loud, an empty outline while it's silent, with the ball at the height of the pitch you hear; beside them the wave they make together,
     with a mark at every repeat. Both follow the notes; with sound off they move the same. Under reduced motion they change a
     note at a time, with no glide.
   - Nothing sounds until Play (Space does the same). player.js keeps the time. Pause keeps the place in the tune.
   - The small model in the hall: the bars, the lowest an outline, on a post, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the tune, TUNE and BEAT; the sound, LOUD, TURN and ALL; the notes in Hear it, ROLL; the
   bars and the wave, BARS and WAVE; how often it's heard before the question, RUN; the question, STEP; the views and the words, below. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var LOW = 220, BEAT = 0.42;                                     // A3 (Hz), which the notes are counted from, and seconds in a beat
  var TUNE = [[0, 1], [5, 1], [3, 1], [7, 1], [10, 1.5], [7, 0.5], [5, 2],   // the notes, semitones above LOW and beats: A3 D4 C4 E4 G4 E4 D4,
    [0, 1], [5, 1], [3, 1], [-2, 1], [0, 4]];                       // then A3 D4 C4 G3 A3
  var LOUD = [1.2, 0.8, 1, 0.9, 0.7, 0.5, 0.35], TURN = [0.873, 0, 0.049, 0.518, 0.306, 0.541, 0.221];   // each tone's loudness, and its place in its swing (turns), the fundamental first
  var ALL = 0.09, ALONE = 2;                                      // how loud it all is, and how much louder the lowest tone is by itself
  var UP = 0.02, DOWN = 0.07, REST = 0.03, TURNOVER = 0.03;       // seconds: a note's start, its end, the silence after it, and how fast a tone is taken out or put back
  var HOP = 0.17;                                                 // seconds the picture takes from one note to the next
  var ROLL = { beat: 1.5, semi: 0.33, tall: 0.56, slim: 0.18, deep: 1.1, gap: 0.2, x: -0.35, low: -1.6, side: 6 };   // a beat's length, a semitone's height, a note's thickness with the lowest tone and without, its depth, the space after it, where it stands as it begins, the lowest note's top, how many beats show to either side
  var BARS = { x: 40, at: -3.1, top: 5.1, foot: -2.55, thick: 0.2, wide: 2.3, line: 0.035 };   // where the view is; the bars' middle; how high the highest tone of the highest note stands; where 0 is; a bar's thickness, the widest, an outline's
  var LOWER = { hear: 0.8, inside: 1.5 };                         // how much lower each view stands on an upright screen, clear of the line at the top
  var WAVE = { x: -0.75, w: 5.6, y: 0.35, high: 0.55, secs: 0.0137, thick: 0.028, n: 480, mark: 3.7 };   // its left end, its length, its middle, how high it swings, how much time it shows, half its line, its points, how tall the marks are
  var RUN = { all: 1, without: 1, said: 1.8, early: 0.08, rise: 1.1 };   // how many times the tune goes round with its lowest tone before the question, and without; seconds: how long the answer stands, how long before a round its tones change or it stops, the notes going to their heights
  // what starts it, the question (guide.js), and what it's answered with at the top of the picture
  var FIRST = { name: 'Listen first', ask: 'Press Play to hear a short tune.', button: 'Play' };
  var STEP = { name: 'Quick question', ask: 'Did the tune get higher or lower?', choices: ['Higher', 'Lower', 'Neither'] };
  var SAID = { 'Higher': 'You said it got higher.', 'Lower': 'You said it got lower.', 'Neither': 'You said it did neither.' };
  var NOW = { all: 'All seven tones.', without: 'The lowest tone is gone.', alone: 'Only the lowest tone.' };   // (said to a screen reader)

  var LEN = 0, STARTS = TUNE.map(function (n) { var s = LEN; LEN += n[1]; return s; }), N = LOUD.length;
  function hz(semi) { return LOW * Math.pow(2, semi / 12); }
  // the n-th note, as the tune goes round and round: { n, i: its place in TUNE, start, beats, semi, f }
  function noteN(n) { var i = ((n % TUNE.length) + TUNE.length) % TUNE.length; return { n: n, i: i, start: (n - i) / TUNE.length * LEN + STARTS[i], beats: TUNE[i][1], semi: TUNE[i][0], f: hz(TUNE[i][0]) }; }
  function noteAt(b) { var k = Math.floor(b / LEN + 1e-6), i = TUNE.length - 1; while (i > 0 && STARTS[i] > b - k * LEN + 1e-6) i--; return noteN(k * TUNE.length + i); }
  // how loud the lowest tone and the other six are played
  function levels(which) { return which === 'alone' ? [ALONE, 0] : which === 'without' ? [0, 1] : [1, 1]; }

  // the two gains on an audio context, and set(which, at) to move them
  function mixer(ac, to, which) {
    var v = levels(which), out = v.map(function (x) { var g = ac.createGain(); g.gain.value = x; g.connect(to); return g; });
    var waves = [[0], [1, 2, 3, 4, 5, 6]].map(function (ks) {
      var re = new Float32Array(N + 1), im = new Float32Array(N + 1);
      ks.forEach(function (k) { var a = LOUD[k] * ALL, q = 2 * Math.PI * TURN[k]; re[k + 1] = a * Math.cos(q); im[k + 1] = -a * Math.sin(q); });
      return ac.createPeriodicWave(re, im, { disableNormalization: true });
    });
    return { ac: ac, out: out, waves: waves, set: function (w, at) { levels(w).forEach(function (x, i) { out[i].gain.setTargetAtTime(x, at, TURNOVER); }); } };
  }
  // the note f (Hz), beats long, through a mixer at the time at
  function sound(mix, at, f, beats) {
    var end = at + beats * BEAT - REST;
    mix.waves.forEach(function (w, i) {
      var o = mix.ac.createOscillator(), g = mix.ac.createGain();
      o.setPeriodicWave(w); o.frequency.value = f; o.connect(g); g.connect(mix.out[i]);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + UP); g.gain.linearRampToValueAtTime(0.75, end - DOWN); g.gain.linearRampToValueAtTime(0, end);
      o.start(at); o.stop(end + 0.02);
    });
  }

  M.exhibit({
    id: 'missing-fundamental',
    title: 'Missing fundamental',
    fox: 'Someone took a piece out of this tune. Hum along, and tell me if you can find the hole.',
    listen: 'A short tune. Listen for what changes when part of every note is taken away, and for what doesn’t.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 252 },
    terms: ['pitch-perception', 'frequency-theory', 'place-theory'],
    ced: ['1.6.C.1', '1.6.C.2'],
    card: {
      start: { text: 'Listen to a short tune, then answer a quick question.' },
      why: 'A note is several tones at once. With the lowest one gone, the others still repeat together just as often, so your brain hears the same pitch. That fits **frequency theory**: you hear a pitch by how often your neurons fire, in step with the sound wave.',
      more: 'The lowest tone is called the fundamental. The others vibrate exactly two, three, four times as fast, and so on.\n\n**Place theory**, which says that each pitch has its own spot on the basilar membrane in your inner ear, has trouble with this: nothing is playing for that spot. That doesn’t settle it. Your brain may also recognize the pattern of spots that the other tones make, and researchers still study how much each one matters.\n\nAugust Seebeck noticed this with a siren in the 1840s, and J. F. Schouten studied it closely around 1940. You’ve probably heard it yourself: a phone’s small speaker can hardly play low notes, but you still hear the bass line.',
      then: { title: 'Now you try', text: 'Hum along while you take the lowest tone out and put it back. Then look inside the sound.' }
    },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 2.6, 26], look: [0, 0.1, 0], fov: 16, hfov: 19 },
      { id: 'inside', label: 'Look inside', later: true, eye: [BARS.x, 0.2, 26], look: [BARS.x, 0.05, 0], fov: 15.5, hfov: 23.5 }
    ],

    // the small model: the bars on a post, the lowest an outline
    build: function (ctx) {
      var THREE = ctx.THREE, parts = [], post = new THREE.CylinderGeometry(0.012, 0.012, 0.68, 8);
      function bar(w, h, x, y) { var g = new THREE.BoxGeometry(w, h, 0.05); g.translate(x, y, 0.012); parts.push(g.toNonIndexed()); }
      post.translate(0, 0.34, 0); parts.push(post.toNonIndexed());
      for (var i = 1; i < N; i++) bar(0.05 + 0.32 * LOUD[i], 0.04, 0, 0.12 + i * 0.09);
      [-1, 1].forEach(function (s) { bar(0.44, 0.012, 0, 0.12 + s * 0.026); bar(0.012, 0.064, s * 0.214, 0.12); });
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBar }));
      m.name = 'missing-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, o3 = new THREE.Object3D(), col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      function lots(g, mat, n, name, to) { var m = new THREE.InstancedMesh(g, mat, n); m.name = 'missing-' + name; m.frustumCulled = false; to.add(m); return m; }
      function put(m, i, x, y, z, w, h, d) { o3.position.set(x, y, z); o3.scale.set(w, h, d); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.instanceMatrix.needsUpdate = true; }

      /* ---------- What is played ---------- */
      var which = 'all', from = 0, view = 'hear', last = '', ui = {}, mix = null, mixOf = null;   // last: the line at the top
      var stage = '', held = 0, rise = 1, round = LEN * BEAT;   // stage: where the first time is: ready, listen, ask, said, with, without ('': over, or done before); held: seconds since the answer; rise: how far the notes are to their heights
      function beat(t) { return from + t / BEAT; }
      var P = M.player(sctx.sound, {
        play: function (way, t0, t1, when) {
          if (mixOf !== way) { mix = mixer(way.ac, way.out, which); mixOf = way; }
          for (var n = noteAt(beat(t0)).n - 1, s, t; ; n++) { s = noteN(n); t = (s.start - from) * BEAT; if (t >= t1) break; if (t >= t0) sound(mix, when(t), s.f, s.beats); }
        },
        change: function () { read(); }
      });
      function play() {
        if (P.on) { var s = noteAt(beat(P.t)); from = s.start % LEN; at -= s.start - from; P.stop(); return; }
        sctx.sound.ask(function () { P.start(); });
      }
      function pick(w) {
        if (w === which) return;
        which = w;
        if (mix && P.on) mix.set(w, mix.ac.currentTime);
        read();
      }

      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: go },
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function (answers) { stage = 'said'; held = 0; sctx.rest(true); say(SAID[answers[0]]); },
        say: sctx.announce
      });
      function go() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          P.start();
          if (sctx.sound.on()) { stage = 'listen'; sctx.rest(true); read(); } else free(true);
        });
      }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      // the tune has come to its end: it stops, just before its first note comes round again
      function home() { P.stop(); from = 0; at -= Math.round(at / LEN) * LEN; }
      function ask() {
        stage = 'ask'; home(); read(); sctx.rest(false); guide.next();
      }
      function stepShow(dt) {
        if (stage === 'listen') {
          if (!sctx.sound.on()) { free(true); return; }
          if (P.t >= RUN.all * round - RUN.early) pick('without');
          if (P.t >= (RUN.all + RUN.without) * round - RUN.early) ask();
        } else if (stage === 'said') { if ((held += dt) >= RUN.said) { stage = 'with'; pick('all'); P.start(); read(); } }
        else if (stage === 'with' && P.t >= round - RUN.early) { stage = 'without'; pick('without'); read(); }
        else if (stage === 'without' && P.t >= 2 * round - RUN.early) { home(); pick('all'); free(false); sctx.finish(); }
      }

      /* ---------- The notes of the tune ---------- */
      var R = ROLL, SHOWN = 2 * R.side + 4, box = new THREE.BoxGeometry(1, 1, 1), tone = new Float32Array(box.attributes.position.count * 3), hears = new THREE.Group(); sc.add(hears);
      box.translate(0.5, -0.5, 0);
      (function () { var nr = box.attributes.normal; for (var i = 0; i < nr.count; i++) (nr.getY(i) > 0.5 ? pal.earStep : pal.earSide).toArray(tone, i * 3); })();
      box.setAttribute('color', new THREE.BufferAttribute(tone, 3));
      var blocks = lots(box, flat({ vertexColors: true }), SHOWN, 'notes', hears);
      var semis = TUNE.map(function (n) { return n[0]; }).filter(function (s, i, a) { return a.indexOf(s) === i; }), plain = new THREE.PlaneGeometry(1, 1);
      var lines = lots(plain, flat({ color: pal.earMark.clone().lerp(pal.gallery, 0.72) }), semis.length, 'lines', hears);
      var MID = 5;   // the note whose height they all have until the question is answered
      function top(semi) { var k = rise * rise * (3 - 2 * rise); return R.low + (MID + (semi - MID) * k) * R.semi; }
      // the tune fades into the dark to either side: a veil over it, the gallery's own colour
      var veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false, uniforms: { c: { value: pal.gallery } },
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec2 p; void main(){ gl_FragColor = vec4(c, smoothstep(2.4, 6.4, abs(p.x)));\n#include <colorspace_fragment>\n}' }));
      veil.position.z = 3; veil.renderOrder = 5; veil.name = 'missing-veil';
      var ballOf = new THREE.SphereGeometry(0.3, 32, 20), ball = new THREE.Mesh(ballOf, flat({ color: pal.earBall })); ball.name = 'missing-ball';
      hears.add(veil, ball);

      /* ---------- The bars, and the wave ---------- */
      var B = BARS, V = WAVE, inside = new THREE.Group(); inside.position.x = B.x; sc.add(inside);
      var unit = new THREE.BoxGeometry(1, 1, 1), fills = lots(unit, flat({}), N, 'bars', inside), frames = lots(unit, flat({}), 4 * N, 'outlines', inside);
      function wide(k) { return 0.12 + (B.wide - 0.12) * LOUD[k] / LOUD[0]; }
      function high(f) { return B.foot + B.top * f / (N * hz(10)); }
      for (var k = 0; k < N; k++) for (var e = 0; e < 4; e++) frames.setColorAt(4 * k + e, k ? pal.earStep : pal.earOne);
      var foot = new THREE.Mesh(plain, flat({ color: pal.earMark.clone().lerp(pal.gallery, 0.6) })); foot.scale.set(B.wide + 0.9, 0.025, 1); foot.position.set(B.at - 0.33, B.foot, 0); foot.name = 'missing-foot';
      var mark = new THREE.Mesh(ballOf, flat({ color: pal.earBall })); mark.scale.setScalar(0.6); mark.name = 'missing-mark';
      var strip = new THREE.BufferGeometry(), pts = new Float32Array(V.n * 6), idx = [];
      for (var q = 0; q < V.n - 1; q++) idx.push(2 * q, 2 * q + 1, 2 * q + 2, 2 * q + 2, 2 * q + 1, 2 * q + 3);
      strip.setAttribute('position', new THREE.BufferAttribute(pts, 3)); strip.setIndex(idx);
      var wave = new THREE.Mesh(strip, flat({ color: pal.earStep, side: THREE.DoubleSide })); wave.frustumCulled = false; wave.name = 'missing-wave';
      var ticks = lots(plain, flat({ color: pal.earBall.clone().lerp(pal.gallery, 0.45) }), 9, 'repeats', inside);
      inside.add(foot, mark, wave);
      function waveAt(f, t, lo, hi) { var y = 0; for (var i = 0; i < N; i++) y += (i ? hi : lo) * LOUD[i] * Math.cos(2 * Math.PI * ((i + 1) * f * t + TURN[i])); return y; }
      function drawWave(f, lo, hi) {
        var dx = V.w / (V.n - 1), dt = V.secs / (V.n - 1), a = waveAt(f, -dt, lo, hi) * V.high, b = waveAt(f, 0, lo, hi) * V.high, c, i;
        for (i = 0; i < V.n; i++) {
          c = waveAt(f, (i + 1) * dt, lo, hi) * V.high;
          var s = (c - a) / (2 * dx), l = V.thick / Math.sqrt(1 + s * s), x = V.x + i * dx, y = V.y + b;
          pts[6 * i] = x - s * l; pts[6 * i + 1] = y + l; pts[6 * i + 3] = x + s * l; pts[6 * i + 4] = y - l;
          a = b; b = c;
        }
        strip.attributes.position.needsUpdate = true;
        for (i = 0; i < 9; i++) { x = i / f / V.secs * V.w; put(ticks, i, V.x + x, V.y, -0.2, x <= V.w + 0.001 ? 0.03 : 0, V.mark, 1); }
      }

      /* ---------- Drawing them ---------- */
      var at = 0, lo = 1, hi = 1, shown = { y: 0, f: LOW, hop: 0 };   // the beat that's drawn, how much of the lowest tone and of the others shows
      function draw(dt) {
        var still = sctx.reduced(), v = levels(which), ease = still ? 1 : 1 - Math.exp(-dt / 0.09), s, next, k, i, n;
        semis.forEach(function (q, j) { put(lines, j, 0, top(q), -R.deep, 30, 0.025, 1); });
        lo += (Math.min(1, v[0]) - lo) * ease; hi += (v[1] - hi) * ease;
        if (P.on) { at = beat(P.t); if (still) at = noteAt(at).start; } else at += (from - at) * (still ? 1 : 1 - Math.exp(-dt / 0.07));
        s = noteAt(at + (P.on ? 0 : 1e-3)); next = noteN(s.n + 1);
        k = P.on && !still ? Math.max(0, 1 - (s.start + s.beats - at) * BEAT / HOP) : 0;
        var up = Math.sin(Math.PI * k); k = k * k * (3 - 2 * k);
        shown = { y: top(s.semi + (next.semi - s.semi) * k), f: s.f * Math.pow(next.f / s.f, k), hop: up };
        var first = noteAt(at - R.side).n, tall = R.slim + (R.tall - R.slim) * (hi < lo ? hi : lo);
        for (i = 0; i < SHOWN; i++) {
          n = noteN(first + i);
          put(blocks, i, R.x + (n.start - at) * R.beat, top(n.semi), -R.deep / 2, n.beats * R.beat - R.gap, tall, R.deep);
          blocks.setColorAt(i, col.copy(white).multiplyScalar(0.62 + 0.38 * (n.n === s.n ? 1 - k : n.n === next.n ? k : 0)));
        }
        blocks.instanceColor.needsUpdate = true;
        ball.position.set(0, shown.y + 0.3 + shown.hop * 0.4, -R.deep / 2);
        for (i = 0; i < N; i++) {
          var y = high((i + 1) * shown.f), w = wide(i), g = i ? hi : lo;
          put(fills, i, B.at, y, 0, w, B.thick, B.thick);
          fills.setColorAt(i, col.copy(pal.gallery).lerp(i ? pal.earStep : pal.earOne, g));
          put(frames, 4 * i, B.at, y + B.thick / 2, 0.12, w + B.line, B.line, 0.01); put(frames, 4 * i + 1, B.at, y - B.thick / 2, 0.12, w + B.line, B.line, 0.01);
          put(frames, 4 * i + 2, B.at - w / 2, y, 0.12, B.line, B.thick, 0.01); put(frames, 4 * i + 3, B.at + w / 2, y, 0.12, B.line, B.thick, 0.01);
        }
        fills.instanceColor.needsUpdate = true;
        mark.position.set(B.at - B.wide / 2 - 0.42, high(shown.f), 0);
        drawWave(shown.f, lo, hi);
      }

      /* ---------- The line, and the buttons ---------- */
      function words() {
        if (stage === 'listen') return which === 'all' ? 'Listen to the tune.' : 'Now every note is missing its lowest tone.';
        if (stage === 'with') return 'Here it is with the lowest tone.';
        if (stage === 'without') return 'And without it. Most hear the same notes.';
        if (stage) return '';
        return view === 'inside' ? 'Bars: the tones that play. Ball: the pitch you hear.' : P.silent();
      }
      function say(t) { if (t !== last) { last = t; sctx.line(t); } }
      function read() {
        if (!ui.free) return;
        if (stage !== 'said') say(words());
        ui.pick.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.which === which ? 'true' : 'false'); });
      }
      draw(1);

      return {
        update: function (dt) {
          P.step(dt);
          if (stage) stepShow(dt);
          var to = stage && stage !== 'said' && stage !== 'with' && stage !== 'without' ? 0 : 1;
          if (rise !== to) rise = sctx.reduced() ? to : rise < to ? Math.min(1, rise + dt / RUN.rise) : to;
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { if (out.aspect < 0.9) { var d = LOWER[id]; out.eye.y += d; out.look.y += d; } },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Tones');
          ui.pick = [['all', 'All tones'], ['without', 'Lowest removed'], ['alone', 'Lowest alone']].map(function (o) {
            var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.dataset.which = o[0]; b.addEventListener('click', function () { if (which !== o[0]) { pick(o[0]); sctx.announce(NOW[o[0]]); } }); s.appendChild(b); return b;
          });
          ui.free.appendChild(s);
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = '';
          var first = !sctx.guided();
          ui.guide.hidden = !first; ui.free.hidden = first;
          if (first) { stage = 'ready'; rise = 0; draw(1); sctx.guide(true); guide.start(); }
          read();
        },
        key: function (code) { if (code === 'Space') { if (stage) go(); else play(); return true; } return false; },
        leave: function () { P.gone(); ui = {}; mix = mixOf = null; which = 'all'; from = at = 0; view = 'hear'; last = stage = ''; held = 0; lo = hi = rise = 1; draw(1); },
        // for scripted checks: its state, and the sound itself on any audio context
        mixer: mixer, sound: sound,
        debug: function () { return { on: P.on, t: P.t, ahead: P.ahead, which: which, beat: at, note: noteAt(at + 1e-3).i, f: shown.f, y: shown.y, hop: shown.hop, lo: lo, hi: hi, stage: stage, rise: rise, RUN: RUN, notes: TUNE.map(function (n, i) { return { f: hz(n[0]), start: STARTS[i], beats: n[1] }; }), LOUD: LOUD, BEAT: BEAT, LEN: LEN, x0: BARS.x, mark: mark.position.toArray(), bar: high(shown.f) }; }
      };
    }
  });
})();
