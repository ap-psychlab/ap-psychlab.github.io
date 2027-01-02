/* Exhibit: Where is it? (the auditory room's nook at 144, a pedestal). Format: registry.js, EXHIBIT. A sound over headphones that seems to
   come from a place round your head, set by the two differences between the ears: when it arrives and how loud it is. Needs headphones.
   - The sound (sample()): each one is made for its two ears by itself, sample by sample. gaps() gives the differences for a place: the later ear's
     delay by Woodworth's formula for a head HEAD.a across its half (at most 0.66 ms), and how much quieter it is, which grows with pitch
     (shade(): under 2 dB for the low tone, 16 for the high one, straight out to the side). Both ears together are equally loud
     wherever it is. Clues: both, time only (equally loud in both ears) or loudness only (at the same moment).
     A place behind has the differences of the one it mirrors in front. Places are degrees from straight ahead, + to the right.
   - SOUNDS: a double knock (many pitches at once), a low tone and a high tone. The tones come in and go out slowly, so that nothing but the wave itself says when.
   - The first time: its card, then Play. The knock comes TIMES times from ASIDE, on the right, and it asks where that was (ASK; guide.js), with nothing in the
     picture but the head. Then, by itself and with no sound (SHOW, stepShow()), the ball is there and the beads go to both ears, slower than they
     usually do. Anyone who answered Left is told that the headphones may be on backward. Then the explanation, and its
     controls. With sound off there is nothing to ask: it goes straight to its controls, and asks on another visit.
   - Three ways: Circle (once round you every TURN seconds, clockwise from above), Stay (it stays put; drag it, or ← →) and Guess: three times from a hidden
     place in front (ORDER, the same order every visit), then you point, and Answer shows where it was. Nothing is saved.
   - Check sides plays two knocks in the left ear alone, then two in the right.
   - The picture. Hear it: the head from above, its nose to the top, so left is on the left. From the sound a bead goes
     to each ear, over the head's curve to the one it hides; each is as big as the sound is loud there. They land as
     the sound is heard, the later one late by the true gap times SLOW. Look inside: the wave at each ear, over 4.4 ms, with a line where the same part of it reaches each and the time
     between them shaded. Before an answer neither view shows anything of the place. Under reduced motion the ball steps from place to place, and the beads don't travel: the ears light up.
   - Nothing sounds until Play or Check sides. player.js keeps the time. All of it can be done by ear and keyboard: a screen reader hears each place in words.
   - The small model in the hall: a head with headphones and a ball beside it, one mesh.
   Colours: --art-ear-* (style.css): the left ear is --art-ear-step's blue everywhere, the right --art-ear-one's orange. Where to change what: the timing, GAP, TURN, REST; the first time, ASIDE, ASK and SHOW; the sounds, SOUNDS; the differences,
   HEAD and shade(); the drawing, MAP and WAVE; the words, words(), aloud() and place(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var GAP = 0.5, TURN = 12, LEAD = 0.45, REST = 0.9;      // seconds: from one sound to the next; once round; before the first after Play, and after Next one
  var TIMES = 3, STEP = 15, AWAY = 15;                    // times a hidden sound is heard; degrees an arrow key moves; how near counts as near
  var ORDER = [-60, 30, 75, -15, 45, -75, 0, 60, -30, 15, -45];   // the hidden places
  var HEAD = { a: 0.0875, c: 343, at: 4200, dB: 16, most: 20 };   // half the head's width (m), the speed of sound (m/s); how much quieter (dB) the far ear is at this pitch (Hz), straight to the side
  var SLOW = 300;                                         // how many times slower than it is the picture shows the gap
  // each sound: how loud it is, how long (s), and its tones: [Hz, how strong, and for the knock how fast it fades (s)]; hits, when each knock comes and how strong; ease, how slowly a tone comes and goes (s)
  var SOUNDS = [
    { id: 'knock', name: 'Knock', loud: 0.2, long: 0.34, tones: [[330, 1, 0.045], [620, 0.7, 0.032], [1250, 0.55, 0.022], [2400, 0.5, 0.016], [4300, 0.45, 0.011], [6400, 0.3, 0.008]], hits: [[0, 1], [0.12, 0.7]] },
    { id: 'low', name: 'Low tone', loud: 0.24, long: 0.3, tones: [[350, 1], [700, 0.2]], ease: 0.05 },
    { id: 'high', name: 'High tone', loud: 0.075, long: 0.3, tones: [[4200, 1]], ease: 0.05 }
  ];
  var CLUES = [{ id: 'both', name: 'Both' }, { id: 'time', name: 'Time only', short: 'time' }, { id: 'loud', name: 'Loudness only', short: 'loudness' }];
  var CHECK = [[0.35, -1], [0.85, -1], [1.75, 1], [2.25, 1]], CHECKED = 2.75;   // when its knocks come, and in which ear; when it's over (s)
  var MAP = { r: 2.25, head: 0.86, ball: 0.24, bead: 0.12, way: 0.32 };   // the ring's radius, the head's; the ball's and a bead's size; seconds a bead takes to the nearer ear
  var WAVE = { x: 40, w: 6, from: -0.0011, to: 0.0033, y: 1.12, tall: 0.62, n: 420, thick: 0.05 };   // where it stands; its width and the time it shows (s); each ear's line above and below the middle; the height of a wave; the points of a line
  var ASIDE = 75, SHOW = { first: 2.4, gap: 2.1, times: 3, rest: 1.6, tell: 4, slow: 3 };   // the first visit's sound, degrees to the right; seconds: before it reaches the nearer ear in the picture, from one to the next, how many times, after the last, and for the line about the headphones; how many times slower than usual the beads go
  var LOWER = { hear: 1.05, inside: 1.1 }, BACK = 1.2;    // on an upright screen: how much lower each view stands, clear of the line at the top, and how much farther off
  // what starts it, the question (guide.js), and the lines over what follows
  var FIRST = { name: 'Listen first', ask: 'Headphones on? Press Play.', button: 'Play' };
  var ASK = { name: 'Quick question', ask: 'Where was the sound?', choices: ['Left', 'In the middle', 'Right'] };
  var SOONER = 'It reaches one ear a little sooner, and it’s louder there.', BACKWARD = 'You may have your headphones on backward.', THERE = 'The sound was on your right. ';   // (THERE: to a screen reader)

  function wrap(d) { return ((d + 180) % 360 + 360) % 360 - 180; }
  function side(d) { return Math.asin(Math.sin(d * Math.PI / 180)); }   // how far to the side, in radians, + right: behind counts as its mirror in front
  function shade(f) { return Math.min(HEAD.most, HEAD.dB * Math.pow(f / HEAD.at, 0.9)); }
  // the two ears' differences for a place: { time: s the left ear is later (− the right), loud(f): dB the right ear is louder }
  function gaps(deg, clue) {
    var s = side(deg), t = clue === 'loud' ? 0 : HEAD.a / HEAD.c * (s + Math.sin(s)), k = clue === 'time' ? 0 : Math.sin(s);
    return { time: t, loud: function (f) { return k * shade(f); } };
  }
  // how strong a pitch is in each ear, [left, right]: together as strong as in the middle
  function share(dB) { var l = Math.pow(10, -dB / 40), r = 1 / l, k = Math.sqrt(2 / (l * l + r * r)); return [l * k, r * k]; }
  // the sound s at place deg on an audio context, its two channels; only: −1 or 1, in that ear alone. HALF: both ears wait this long, so that neither starts before 0
  var HALF = 0.0005;
  function sample(ac, s, deg, clue, only) {
    var rate = ac.sampleRate, b = ac.createBuffer(2, Math.ceil(s.long * rate), rate), g = gaps(deg, clue);
    [0, 1].forEach(function (ear) {
      var d = b.getChannelData(ear), late = HALF + (ear ? -1 : 1) * (only ? 0 : g.time) / 2;
      if (only && (only > 0 ? 1 : 0) !== ear) return;
      s.tones.forEach(function (q) {
        var a = s.loud * q[1] * (only ? 1 : share(g.loud(q[0]))[ear]), w = 2 * Math.PI * q[0];
        (s.hits || [[0, 1]]).forEach(function (h) {
          var t0 = h[0] + late, end = Math.min(d.length, s.hits ? Math.ceil((t0 + q[2] * 7) * rate) : d.length);
          for (var i = Math.max(0, Math.ceil(t0 * rate)); i < end; i++) {
            var u = i / rate - t0, e;
            if (s.hits) e = Math.min(1, u / 0.0006) * (Math.exp(-u / q[2]) - 0.00091);   // (0.00091: what is left at the end, so it ends at nothing)
            else { var z = s.long - 0.002 - u; e = z <= 0 ? 0 : ramp(u / s.ease) * ramp(z / s.ease); }
            d[i] += a * h[1] * e * Math.sin(w * u);
          }
        });
      });
    });
    return b;
  }
  function ramp(x) { return x >= 1 ? 1 : x <= 0 ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * x); }
  // a place in words
  function place(d) {
    d = Math.round(wrap(d)); var a = Math.abs(d), to = d < 0 ? 'left' : 'right';
    return a === 0 ? 'straight ahead' : a === 180 ? 'straight behind you' : a === 90 ? 'straight to your ' + to : a < 90 ? a + '° to your ' + to : 'behind you, to the ' + to;
  }

  M.exhibit({
    id: 'where-is-it',
    title: 'Where is it?',
    fox: 'A sound can be on your left with nothing there at all. You’ll want headphones.',
    listen: 'You need headphones. Say where a sound comes from, then move it round you.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 144 },
    terms: ['sound-localization'],
    ced: ['1.6.C.3'],
    card: {
      start: { text: 'Put on headphones. Where does the sound come from?' },
      why: 'The sound played in both ears the whole time. A sound on your right reaches your right ear a little sooner, by less than a thousandth of a second, and it’s louder there. Your brain turns those two tiny differences into a place. That’s **sound localization**.',
      more: 'The two clues suit different sounds. Low sounds bend round your head, so your brain goes mostly by time. Your head blocks high sounds, so there it goes mostly by loudness. In front of you and behind you the differences are the same, so those are easy to mix up.',
      then: { title: 'Take the clues apart', text: 'Open Clues and compare Time only with Loudness only, first for the low tone, then for the high one. Guess hides the sound so that you can point to it.' }
    },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 0.35, 26], look: [0, 0.35, 0], fov: 18.6, hfov: 19.2 },
      { id: 'inside', label: 'Look inside', later: true, eye: [WAVE.x, 0.08, 26], look: [WAVE.x, 0.08, 0], fov: 15.6, hfov: 17.4 }
    ],

    // the small model: a head with headphones on, and a ball beside it
    build: function (ctx) {
      var THREE = ctx.THREE, parts = [], head = new THREE.SphereGeometry(0.13, 28, 20), nose = new THREE.ConeGeometry(0.03, 0.06, 10), neck = new THREE.CylinderGeometry(0.05, 0.075, 0.14, 16), band = new THREE.TorusGeometry(0.158, 0.014, 8, 32, Math.PI), ball = new THREE.SphereGeometry(0.045, 20, 14);
      head.scale(0.92, 1.12, 1); head.translate(0, 0.28, 0); nose.rotateX(Math.PI / 2); nose.translate(0, 0.27, 0.15); neck.translate(0, 0.08, 0); band.translate(0, 0.29, 0); ball.translate(0.3, 0.36, 0.12);
      parts.push(head, nose, neck, band, ball);
      [-1, 1].forEach(function (s) { var cup = new THREE.CylinderGeometry(0.052, 0.052, 0.045, 20); cup.rotateZ(Math.PI / 2); cup.translate(s * 0.142, 0.28, 0); parts.push(cup); });
      var m = new THREE.Mesh(THREE.mergeGeometries(parts.map(function (g) { return g.toNonIndexed(); }), false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBar }));
      m.name = 'where-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, C = M.controls, V2 = THREE.Vector2, D2R = Math.PI / 180, o3 = new THREE.Object3D();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      function mesh(g, m, name, to) { var x = new THREE.Mesh(g, m); x.name = name; (to || sc).add(x); return x; }
      function many(g, m, n, name, to) { var x = new THREE.InstancedMesh(g, m, n); x.name = name; x.frustumCulled = false; (to || sc).add(x); return x; }
      function toward(v, to, dt, time) { return sctx.reduced() ? to : v < to ? Math.min(to, v + dt / time) : Math.max(to, v - dt / time); }   // evenly, a whole way in `time` seconds
      function soft(k) { return 1 - Math.pow(1 - k, 3); }
      function put(m, j, x, y, z, s) { o3.position.set(x, y, z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(1e-4, s)); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); }
      function at(deg, r) { var a = deg * D2R; return [r * Math.sin(a), r * Math.cos(a)]; }
      // words as a picture; say() changes them. how: −1 they start at x, 0 they're centered on it, 1 they end at it
      function print(words, size, color, x, y, how, to, wide) {
        var w = wide || 2.6, h = size * 1.5, cv = document.createElement('canvas'), g = cv.getContext('2d'), now = words; cv.width = Math.ceil(w * 160); cv.height = Math.ceil(h * 160);
        var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        function again() { g.clearRect(0, 0, cv.width, cv.height); g.font = '700 ' + size * 160 + 'px Lato, Arial, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = how < 0 ? 'left' : how > 0 ? 'right' : 'center'; g.fillText(now, how < 0 ? 0 : how > 0 ? cv.width : cv.width / 2, cv.height / 2); t.needsUpdate = true; }
        again(); if (document.fonts && document.fonts.load) document.fonts.load('700 40px Lato').then(again, function () {});
        var m = mesh(new THREE.PlaneGeometry(w, h), flat({ color: color.clone(), map: t, transparent: true, depthWrite: false }), 'where-words', to);
        m.position.set(x - (how || 0) * w / 2, y, 0.5);
        m.say = function (s) { if (s !== now) { now = s; again(); } }; m.said = function () { return now; };
        return m;
      }

      /* ---------- What is played, where it is, and the guesses ---------- */
      var how = 'circle', clue = 0, snd = 0, from0 = 0, still = 45, checking = false, begun = false;   // Circle, Stay or Guess; the choices (CLUES, SOUNDS); where a circle began; where it stays
      var g = 0, aim = 0, heard = false, told = false, tries = [], lead = LEAD, ui = {}, sent = [], checked = false, view = 'hear', last = '';   // the guess: its place in ORDER, where you point, whether it's been heard and answered; [degrees off, …]; checked: the words about Check sides stand; last: the line at the top
      var stage = '', showing = 0, left = false;   // stage: where the first time is: ready, listen, ask, show ('': over, or done before); showing: seconds since the answer; left: it was Left
      function angle(t) { return how === 'circle' ? from0 + 360 * (t - lead) / TURN : how === 'stay' ? still : ORDER[g]; }
      function hidden() { return stage ? stage !== 'show' : how === 'guess' && !told; }
      function when_(n) { return lead + n * GAP; }
      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) {
          function out(t, buf) { var s = way.ac.createBufferSource(); s.buffer = buf; s.connect(way.out); s.start(when(t)); }
          if (checking) { CHECK.forEach(function (c) { if (c[0] >= from && c[0] < to) out(c[0], sample(way.ac, SOUNDS[0], 0, 'both', c[1])); }); return; }
          for (var n = Math.max(0, Math.ceil((from - lead) / GAP - 1e-9)); when_(n) < to; n++) {
            if ((how === 'guess' || stage) && n >= TIMES) return;
            var d = angle(when_(n)); sent.push([when_(n), d]); if (sent.length > 40) sent.shift();
            out(when_(n), sample(way.ac, SOUNDS[snd], d, CLUES[clue].id));
          }
        },
        change: function () { read(); }
      });
      function go(rest) { checking = checked = false; begun = true; lead = rest || LEAD; P.start(); }
      function halt() { if (P.on && how === 'circle' && !checking) from0 = Math.round(wrap(angle(Math.max(lead, P.t))) / STEP) * STEP; P.stop(); }
      function play() { if (P.on && !checking) halt(); else { P.stop(); sctx.sound.ask(function () { go(); }); } }
      function check() { halt(); sctx.sound.ask(function () { checking = checked = begun = true; P.start(); read(); }); }
      function pick(h) {
        if (h === how) return;
        var was = P.on && !checking && h !== 'guess', d = where(); P.stop(); checking = checked = false;
        if (h === 'circle') from0 = Math.round(d / STEP) * STEP; else if (h === 'stay') still = Math.round(d / STEP) * STEP;
        if (how === 'guess' && hidden()) { from0 = h === 'circle' ? 0 : from0; still = h === 'stay' ? 45 : still; }
        how = h; if (h === 'guess') { heard = told = false; aim = 0; }
        if (was) go(); read();
      }
      function where() { return wrap(how === 'circle' && !(P.on && !checking) ? from0 : angle(P.on ? Math.max(lead, P.t) : lead)); }
      function move(d) { if (stage) return; checked = false; d = wrap(d); if (how === 'stay') still = d; else if (how === 'guess' && !told) aim = Math.max(-90, Math.min(90, d)); else return; read(); }
      function answer() {
        if (how !== 'guess') return;
        if (told) { sctx.sound.ask(function () { P.stop(); g = (g + 1) % ORDER.length; heard = told = false; aim = 0; go(REST); }); return; }
        if (!heard) return;
        halt(); told = true; tries.push(Math.abs(aim - ORDER[g])); read();
      }

      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: first },
        steps: [{ name: ASK.name, ask: ASK.ask, choices: ASK.choices, enter: function () {} }],
        done: function (answers) { stage = 'show'; showing = 0; left = answers[0] === 'Left'; sctx.rest(true); read(); },
        say: sctx.announce
      });
      function first() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          if (sctx.sound.on()) { stage = 'listen'; sctx.rest(true); go(); } else { free(true); go(); }
        });
      }
      function begin() { stage = 'ready'; how = 'stay'; still = ASIDE; snd = clue = 0; }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; how = 'circle'; still = 45; left = begun = false; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      function stepShow(dt) {
        if (stage === 'listen') {
          if (!sctx.sound.on()) { P.stop(); free(true); go(); return; }
          if (P.t >= when_(TIMES - 1) + 0.6) { stage = 'ask'; P.stop(); sctx.rest(false); guide.next(); }
        } else if (stage === 'show') {
          showing += dt;
          var end = SHOW.first + (SHOW.times - 1) * SHOW.gap + SHOW.rest;
          if (left && showing >= end) read();
          if (showing >= end + (left ? SHOW.tell : 0)) { free(false); sctx.finish(); }
        }
      }

      /* ---------- Hear it: the head from above ---------- */
      var Q = MAP, L = pal.earStep, R = pal.earOne, dim = pal.earMark;
      var ticks = []; for (var i = 0; i < 72; i++) { var tk = new THREE.PlaneGeometry(i % 3 ? 0.03 : 0.045, i % 3 ? 0.03 : 0.12), a = i * 5 * D2R; tk.translate(0, Q.r, 0); tk.rotateZ(-a); ticks.push(tk.toNonIndexed()); }
      var ring = mesh(THREE.mergeGeometries(ticks, false), flat({ color: dim.clone().lerp(pal.gallery, 0.35) }), 'where-ring');
      // for a guess: the arc in front that it can come from
      var arc = mesh(new THREE.RingGeometry(Q.r - 0.035, Q.r + 0.035, 60, 1, 0, Math.PI), flat({ color: pal.earUp, transparent: true }), 'where-arc'); arc.position.z = 0.02;
      // the head: skull and nose, and headphones: a band across the crown and a cushion over each ear
      function shape(pts) { return new THREE.ShapeGeometry(new THREE.Shape(pts)); }
      (function () {
        var skull = []; for (var k = 0; k < 72; k++) { var t = k / 72 * 2 * Math.PI; skull.push(new V2(Q.head * 0.93 * Math.sin(t), Q.head * 1.12 * Math.cos(t))); }
        mesh(THREE.mergeGeometries([shape(skull), shape([new V2(-0.17, Q.head * 1.06), new V2(0, Q.head * 1.34), new V2(0.17, Q.head * 1.06)])], false), flat({ color: pal.earSide }), 'where-head').position.z = 0.1;
        mesh(new THREE.PlaneGeometry(Q.head * 2, 0.2), flat({ color: pal.earSide.clone().lerp(pal.gallery, 0.45) }), 'where-band').position.z = 0.12;
      })();
      var cups = [-1, 1].map(function (s) {
        var r = 0.11, hw = 0.13, hh = 0.36, p = new THREE.Shape(); p.moveTo(-hw + r, -hh); p.lineTo(hw - r, -hh); p.quadraticCurveTo(hw, -hh, hw, -hh + r); p.lineTo(hw, hh - r); p.quadraticCurveTo(hw, hh, hw - r, hh); p.lineTo(-hw + r, hh); p.quadraticCurveTo(-hw, hh, -hw, hh - r); p.lineTo(-hw, -hh + r); p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        var m = mesh(new THREE.ShapeGeometry(p, 8), flat({ color: s < 0 ? L : R }), s < 0 ? 'where-left' : 'where-right'); m.position.set(s * (Q.head + 0.05), 0, 0.3); return m;
      });
      print('Left ear', 0.3, L, -Q.head, -1.38, 0); print('Right ear', 0.3, R, Q.head, -1.38, 0);
      print('In front', 0.3, dim, 0, Q.r + 0.39, 0); var back = print('Behind', 0.3, dim, 0, -Q.r - 0.39, 0);
      // the ear a sound has just reached
      var glows = [L, R].map(function (c, e) { var m = mesh(new THREE.CircleGeometry(1, 40), flat({ color: c, transparent: true, depthWrite: false }), e ? 'where-glow-right' : 'where-glow-left'); m.position.set((e ? 1 : -1) * (Q.head + 0.05), 0, 0.15); m.visible = false; return m; });
      var ball = mesh(new THREE.CircleGeometry(Q.ball, 40), flat({ color: pal.earBall }), 'where-ball');
      var aimer = mesh(shape([new V2(0, 0), new V2(0.2, -0.36), new V2(0.045, -0.36), new V2(0.045, -Q.r + 0.4), new V2(-0.045, -Q.r + 0.4), new V2(-0.045, -0.36), new V2(-0.2, -0.36)]), flat({ color: pal.earUp, side: THREE.DoubleSide }), 'where-aim');   // an arrow from the head, its tip at the origin
      var beads = many(new THREE.CircleGeometry(1, 28), flat({}), 4, 'where-beads'); [L, R, L, R].forEach(function (c, k) { beads.setColorAt(k, c); });
      // the way from the sound to an ear (−1 or 1): straight, or straight to the head and then round it. k of the way along it → [x, y]
      var HB = Q.head + 0.08;
      function along(deg, ear, k) {
        var s = at(deg, Q.r), to = ear * 90, away = wrap(to - deg), lim = Math.acos(HB / Q.r) / D2R, e = [ear * (Q.head + 0.05), 0], x = Math.abs(away) - lim;
        if (x <= 0) return [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k];
        var t = at(deg + (away < 0 ? -1 : 1) * lim, HB), l1 = Math.hypot(t[0] - s[0], t[1] - s[1]), l2 = x * D2R * HB, w = k * (l1 + l2);
        if (w <= l1) return [s[0] + (t[0] - s[0]) * w / l1, s[1] + (t[1] - s[1]) * w / l1];
        return at(deg + (away < 0 ? -1 : 1) * (lim + (w - l1) / HB / D2R), HB);
      }

      /* ---------- Look inside: the wave at each ear ---------- */
      var W = WAVE, inside = new THREE.Group(); inside.position.x = W.x; sc.add(inside);
      function tx(t) { return ((t - W.from) / (W.to - W.from) - 0.5) * W.w; }
      var lines = [L, R].map(function (c, e) {
        var geo = new THREE.BufferGeometry(), idx = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(W.n * 6), 3));
        for (var k = 0; k < W.n - 1; k++) idx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
        geo.setIndex(idx); var m = mesh(geo, flat({ color: c.clone(), side: THREE.DoubleSide }), e ? 'where-wave-right' : 'where-wave-left', inside); m.frustumCulled = false; m.position.set(0, e ? -W.y : W.y, 0.2);
        mesh(new THREE.PlaneGeometry(W.w, 0.018), flat({ color: dim.clone().lerp(pal.gallery, 0.6) }), 'where-zero', inside).position.set(0, e ? -W.y : W.y, 0);
        return m;
      });
      var marks = [L, R].map(function (c) { return mesh(new THREE.PlaneGeometry(0.035, 2 * W.y + 1.6), flat({ color: c, transparent: true, opacity: 0.9 }), 'where-mark', inside); });
      var band = mesh(new THREE.PlaneGeometry(1, 2 * W.y + 1.6), flat({ color: pal.earBall, transparent: true, opacity: 0.2, depthWrite: false }), 'where-gap', inside);
      var notes = [print('Left ear', 0.29, L, -W.w / 2, W.y + 1.0, -1, inside, 6.2), print('Right ear', 0.29, R, -W.w / 2, -W.y - 1.0, -1, inside, 6.2)];
      var shownT = 0, shownD = 0, veil = 1;   // the time gap and the lean to the side as drawn, and how far the waves are hidden
      function wave(s, t, ear, lean) {   // the sound's own shape t seconds after it reaches this ear
        var v = 0, whole = 0;
        s.tones.forEach(function (q) { whole += q[1]; v += q[1] * share(lean * shade(q[0]))[ear] * (s.hits ? (t < 0 ? 0 : Math.min(1, t / 0.0006) * Math.exp(-t / q[2])) : 1) * Math.sin(2 * Math.PI * q[0] * t); });
        return v / whole;
      }
      var PEAK = SOUNDS.map(function (s) { var m = 0; for (var k = 0; k < 900; k++) m = Math.max(m, Math.abs(wave(s, k / 900 * W.to, 0, 0))); return m; });
      function trace(s) {
        for (var e = 0; e < 2; e++) {
          var pos = lines[e].geometry.attributes.position, late = (e ? -1 : 1) * shownT / 2, px = 0, py = 0, x = tx(W.from), y = high(W.from);
          for (var k = 0; k < W.n; k++) {
            var t2 = W.from + (W.to - W.from) * (k + 1) / (W.n - 1), nx = tx(t2), ny = high(t2), dx = nx - (k ? px : x), dy = ny - (k ? py : y), l = Math.hypot(dx, dy) || 1, ox = -dy / l * W.thick / 2, oy = dx / l * W.thick / 2;
            pos.setXYZ(2 * k, x + ox, y + oy, 0); pos.setXYZ(2 * k + 1, x - ox, y - oy, 0); px = x; py = y; x = nx; y = ny;
          }
          pos.needsUpdate = true;
        }
        function high(t) { return wave(s, t - late, e, shownD) / PEAK[snd] * W.tall * (1 - veil); }
      }
      // how loud a sound is in an ear, all its tones together, as a share of the middle's
      function level(s, lean, ear) { var a = 0, b = 0; s.tones.forEach(function (q) { var x = q[1] * share(lean * shade(q[0]))[ear], h = s.hits ? q[2] : 1; a += x * x * h; b += q[1] * q[1] * h; }); return Math.sqrt(a / b); }
      function dB(s, lean) { return 20 * Math.log10(level(s, lean, 1) / level(s, lean, 0)); }

      var show = 0, seen = 1, point = 0, aimed = 0;   // the ball's place as drawn; how far it's in; how far the pointer is in, and its place
      function near(v, to, dt, k) { return sctx.reduced() ? to : v + (to - v) * (1 - Math.exp(-dt * k)); }

      function draw(dt) {
        var s = SOUNDS[snd], cl = CLUES[clue].id, own = stage === 'show', run = own || P.on && !checking, guess = how === 'guess', hide = hidden(), d = where(), k, e;
        // the ball, and in a guess the pointer
        if (run && how === 'circle') show = sctx.reduced() ? wrap(angle(when_(Math.max(0, Math.floor((P.t - lead) / GAP + 1e-6))))) : near(show, show + wrap(d - show), dt, 30);
        else if (!hide) show = seen < 0.02 ? d : near(show, show + wrap(d - show), dt, 14);
        show = wrap(show);
        seen = toward(seen, hide || checking ? 0 : 1, dt, hide ? 0.15 : 0.35);
        var b = at(show, Q.r); ball.position.set(b[0], b[1], 0.4); ball.scale.setScalar(Math.max(1e-4, soft(seen))); ball.visible = seen > 0;
        point = toward(point, guess ? 1 : 0, dt, 0.3); aimed = near(aimed, aim, dt, 18);
        b = at(aimed, Q.r - 0.32); aimer.position.set(b[0], b[1], 0.05); aimer.rotation.z = -aimed * D2R; aimer.visible = arc.visible = point > 0; aimer.scale.setScalar(Math.max(1e-4, soft(point))); arc.material.opacity = 0.55 * point;
        back.visible = ring.visible = true; back.material.opacity = 1 - 0.65 * point;
        // the beads, and the ears they reach: this sound's and the next one's
        var lit = [0, 0], loud = [1, 1], t0 = own ? SHOW.first : lead, gap = own ? SHOW.gap : GAP, time = own ? showing : P.t, slow = own ? SHOW.slow : 1, n0 = Math.floor((time - t0) / gap), most = own ? SHOW.times - 1 : guess ? TIMES - 1 : 1e9, way = Q.way * slow;
        for (k = 0; k < 2; k++) for (e = 0; e < 2; e++) {
          var n = n0 + k, size = 0, xy = [0, 0];
          if (run && !hide && n >= 0 && n <= most) {
            var a = own ? still : angle(when_(n)), q = gaps(a, cl), lean = cl === 'time' ? 0 : Math.sin(side(a)), big = level(s, lean, e), mine = (e ? -1 : 1) * q.time / 2 + Math.abs(q.time) / 2, late = mine * SLOW * slow, u = time - t0 - n * gap - late;
            if (u >= 0 && u < 0.4 * slow) { lit[e] = Math.max(lit[e], 1 - u / 0.4 / slow); loud[e] = big; }
            else if (u < 0 && u > -way - late && !sctx.reduced()) { var w = 1 + u / (way + late); xy = along(a, e ? 1 : -1, w); size = Q.bead * Math.pow(big, 0.8) * Math.min(1, w * 5); }
          }
          put(beads, k * 2 + e, xy[0], xy[1], 0.38, size);
        }
        if (P.on && checking) CHECK.forEach(function (c) { var u = P.t - c[0]; if (u >= 0 && u < 0.4) lit[c[1] > 0 ? 1 : 0] = 1 - u / 0.4; });
        beads.instanceMatrix.needsUpdate = true;
        glows.forEach(function (m, j) { m.visible = lit[j] > 0; m.scale.setScalar(0.62 * Math.pow(loud[j], 0.8) * (sctx.reduced() ? 1 : 0.75 + 0.25 * soft(1 - lit[j]))); m.material.opacity = 0.5 * lit[j]; });
        // the waves
        var want = gaps(show, cl), lean2 = cl === 'time' ? 0 : Math.sin(side(show));
        veil = toward(veil, hide || checking ? 1 : 0, dt, 0.25);
        if (!hide) { shownT = near(shownT, want.time, dt, 30); shownD = near(shownD, lean2, dt, 30); }
        trace(s);
        var x0 = tx(shownT / 2), x1 = tx(-shownT / 2), op = 1 - veil;   // the left ear's moment, and the right's
        marks[0].position.set(x0, 0, 0.1); marks[1].position.set(x1, 0, 0.11); marks.forEach(function (m) { m.material.opacity = 0.9 * op; m.visible = op > 0; });
        band.position.set((x0 + x1) / 2, 0, 0.05); band.scale.x = Math.max(1e-4, Math.abs(x0 - x1)); band.material.opacity = 0.2 * op; band.visible = op > 0;
        var deg5 = Math.round(show / 5) * 5, gq = gaps(deg5, cl), ms = Math.abs(gq.time * 1000).toFixed(2), l5 = cl === 'time' ? 0 : Math.sin(side(deg5)), db = Math.abs(dB(s, l5)).toFixed(0), farRight = side(deg5) < 0, same = ms === '0.00' && db === '0';
        notes.forEach(function (m, j) {
          var far = same ? false : farRight === !!j, tells = [];
          if (far) { if (ms !== '0.00') tells.push(ms + ' ms later'); if (db !== '0') tells.push(db + ' dB softer'); }
          m.say((j ? 'Right ear' : 'Left ear') + (hide ? ': answer first' : tells.length ? ': ' + tells.join(', ') : ''));
        });
      }

      /* ---------- The line, and the buttons ---------- */
      function words() {
        if (stage) return stage !== 'show' ? '' : left && showing >= SHOW.first + (SHOW.times - 1) * SHOW.gap + SHOW.rest ? BACKWARD : SOONER;
        if (how !== 'guess' || !told || checked) return P.silent() || (checked ? 'Two left, then two right. If they’re swapped, turn the headphones round.' : how === 'guess' ? 'Listen, then point to where it was.' : '');
        var off = tries[tries.length - 1];
        return 'It was ' + place(ORDER[g]) + (off <= 5 ? ', right where you pointed.' : ', ' + off + '° from your arrow.');
      }
      // where it is, or where you point, for those who don't see the picture
      function aloud() {
        if (stage || !begun && how === 'circle' || checking) return '';
        return how === 'circle' ? 'It circles you, to your right first.' : how === 'stay' ? 'It’s ' + place(still) + '.' : told ? '' : heard ? 'You’re pointing ' + place(aim) + '.' : '';
      }
      function read() {
        if (!ui.free) return;
        var t = words(), w = aloud();
        if (t !== last) { last = t; sctx.line(t, t === SOONER); if (t === SOONER) sctx.announce(THERE + t); }
        if (ui.say.textContent !== w) ui.say.textContent = w;
        ui.ways.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.way === how ? 'true' : 'false'); });
        ui.clues.forEach(function (b, i) { b.setAttribute('aria-pressed', i === clue ? 'true' : 'false'); });
        ui.sounds.forEach(function (b, i) { b.setAttribute('aria-pressed', i === snd ? 'true' : 'false'); });
        C.say(ui.clue, 'Clues: ' + (CLUES[clue].short || 'both')); C.say(ui.sound, 'Sound: ' + SOUNDS[snd].name.toLowerCase());
        ui.answer.textContent = told ? 'Next one' : 'Answer'; ui.answer.disabled = how !== 'guess' || !heard && !told;
      }
      function button(words_, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function row(label, list, fn) { var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); var bs = list.map(function (x, i) { var b = button(x.name, '', function () { fn(i); }); s.appendChild(b); return b; }); return { el: s, buttons: bs }; }
      // where on the ring a ray through the picture points, or null in the other view
      function aimAt(ray) {
        if (!ray || Math.abs(ray.direction.z) < 1e-6) return null;
        var t = -ray.origin.z / ray.direction.z, x = ray.origin.x + ray.direction.x * t, y = ray.origin.y + ray.direction.y * t;
        return Math.abs(x) > 12 || Math.hypot(x, y) < 0.3 ? null : Math.round(Math.atan2(x, y) / D2R / 5) * 5;
      }
      draw(0); draw(9);

      return {
        update: function (dt) {
          P.step(dt);
          if (P.on && checking && P.t >= CHECKED) { P.stop(); checking = false; read(); }
          if (stage) stepShow(dt);
          else if (P.on && how === 'guess' && !checking) {
            if (!heard && P.t >= when_(0) + 0.3) { heard = true; read(); }
            if (P.t >= when_(TIMES - 1) + 0.6) P.stop();
          }
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { if (out.aspect < 0.9) { var d = LOWER[id]; out.eye.y += d; out.look.y += d; out.eye.z *= BACK; } },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var w = row('How it moves', [{ name: 'Circle', id: 'circle' }, { name: 'Stay', id: 'stay' }, { name: 'Guess', id: 'guess' }], function (i) { pick(['circle', 'stay', 'guess'][i]); }); ui.ways = w.buttons; ui.ways.forEach(function (b, i) { b.dataset.way = ['circle', 'stay', 'guess'][i]; }); ui.free.appendChild(w.el);
          ui.free.appendChild(ui.answer = button('Answer', 'btn alt', answer));
          var c = row('Clues', CLUES, function (i) { clue = i; read(); }), s = row('Sound', SOUNDS, function (i) { snd = i; read(); }); ui.clues = c.buttons; ui.sounds = s.buttons;
          ui.free.appendChild(ui.clue = C.opens('Clues', c.el)); ui.free.appendChild(ui.sound = C.opens('Sound', s.el));
          ui.free.appendChild(button('Check sides', 'btn alt', check));
          ui.say = document.createElement('span'); ui.say.className = 'sr-only'; ui.say.setAttribute('role', 'status'); ui.free.appendChild(ui.say);
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = '';
          var fresh = !sctx.guided();
          ui.guide.hidden = !fresh; ui.free.hidden = fresh;
          if (fresh) { begin(); draw(9); sctx.guide(true); guide.start(); }
          read();
        },
        drag: function (dx, dy, view, piece, ray) { var d = aimAt(ray); if (d != null) move(d); },
        released: function (view, ray) { var d = aimAt(ray); if (d != null) move(d); },
        key: function (code) {
          if (code === 'Space') { if (stage) first(); else play(); return true; }
          if (stage) return false;
          if ((code === 'Enter' || code === 'NumpadEnter') && how === 'guess') { answer(); return true; }
          if ((code === 'ArrowLeft' || code === 'ArrowRight') && how !== 'circle') { var by = code === 'ArrowLeft' ? -STEP : STEP; move(how === 'stay' ? still + by : aim + by); return true; }
          return false;
        },
        leave: function () { P.gone(); ui = {}; stage = last = ''; view = 'hear'; showing = 0; left = checked = false; how = 'circle'; clue = snd = 0; from0 = 0; still = 45; checking = begun = heard = told = false; g = 0; aim = 0; tries = []; sent = []; lead = LEAD; show = 0; draw(9); draw(9); },
        // for scripted checks: its state, and one sound on any audio context
        sample: function (ac, s, deg, c, only) { return sample(ac, SOUNDS[s], deg, c, only); }, gaps: function (deg, c) { var q = gaps(deg, c); return { time: q.time, low: q.loud(350), high: q.loud(4200) }; }, place: place,
        debug: function () { return { on: P.on, t: P.t, how: how, clue: CLUES[clue].id, sound: SOUNDS[snd].id, where: where(), show: show, still: still, checking: checking, guess: g, aim: aim, heard: heard, told: told, tries: tries.slice(), hidden: hidden(), sent: sent.slice(), veil: veil, seen: seen, stage: stage, showing: showing, SHOW: SHOW, ASIDE: ASIDE, notes: notes.map(function (m) { return m.said(); }), ORDER: ORDER, GAP: GAP, TURN: TURN, LEAD: LEAD, REST: REST, MAP: MAP, WAVE: WAVE }; }
      };
    }
  });
})();
