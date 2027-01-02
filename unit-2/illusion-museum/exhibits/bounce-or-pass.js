/* Exhibit: bounce or pass (the auditory room's nook at 108, a pedestal). Format: registry.js, EXHIBIT. Two balls slide toward each
   other, meet and move apart. With a click as they meet they often seem to bounce; without it, mostly to pass through each other.
   After Sekuler, Sekuler and Lau (1997).
   - The balls (where()): two flat discs exactly alike, at one steady speed, one always the mirror image of the other, so the picture
     is the same whether they pass or bounce. One pass follows another, each from where the last one ended, until Pause.
   - The click (click()): two short, fast-fading tones, once a pass at most: No click, On time (as they meet), Early or Late (OFF seconds
     away). A choice counts from the next pass; the one under way keeps its own (LOCK). player.js keeps the time. Where the device says how long its sound takes
     to come out (lag()), the click is sent out that much sooner.
   - The first time: its card, then Play. One pass with no click, and it asks what they did; one with the click as they meet, and it asks
     again (ASKS; guide.js). Then, by itself (stepShow()), both passes one above the other, twice and with no sound: a second pair of balls, moved by the same
     where() at the same moment, and a line in its middle for the click, which swells when it would sound. Then the explanation, and its
     controls. With sound off there is nothing to ask: it goes straight to its controls, and asks on another visit.
   - Until both questions are answered, and after that with its controls, See it never draws the click: anything that appears where the balls meet could make them seem to bounce by itself.
     Look inside does: the balls' places drawn against time, top to bottom, twice, as the two stories the same
     picture fits, and the click as a line across both at its moment.
   - Bounced and Passed (the up and down arrow keys too) say what you saw in the last pass, and can be changed until the next time
     they meet. Each answer is a dot under the balls, above or below the line of the choice it was seen with. No answer is
     right or wrong, and nothing is saved.
   - Nothing moves until Play. Under reduced motion the balls still move after it (their motion is the exhibit), and all else changes at once.
   - The small model in the hall: two balls on a rail, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the timing, PASS, WAIT, OFF, LEAD; the balls, BALL; the click, TONES;
   the answers' dots, DOTS; the drawing in Look inside, MAP; the questions, ASKS; the two passes one above the other, PAIR and SHOW; the words, words() and seen(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var PASS = 2.2, WAIT = 1.5, LEAD = 0.6;                 // seconds: from one side to the other, the rest at the end, and before the first pass
  var OFF = 0.5;                                         // seconds Early and Late are from the meeting
  var LOCK = 0.1, ASK = 0.35;                            // seconds into a pass when its click is settled; seconds after they meet when the last answer's button lets go
  var CLICKS = [{ id: 'none', name: 'No click' }, { id: 'on', name: 'On time', at: 0 }, { id: 'early', name: 'Early', at: -OFF }, { id: 'late', name: 'Late', at: OFF }];
  var BALL = { r: 0.42, x: 2.9, y: 1.05 };               // its radius; how far from the middle it starts and ends, and its height
  var TONES = [[1650, 0.4, 0.012], [3300, 0.24, 0.006]];   // the click: each tone's pitch (Hz), how loud it starts, and how fast it fades (s, to about a third)
  var DOTS = { x: [-1.1, 0.15, 1.4, 2.65], y: -1.45, step: 0.21, tall: 0.88, r: 0.078 };   // the four choices' places, the line's height, from one dot to the next, the most a pile takes, a dot's radius
  var MAP = { x: 40, mid: 1.95, w: 1.3, h: 3.5, top: 1.55, n: 44 };   // where it stands in the space; each drawing's middle and half its width; how tall, its top; the pieces a line is made of

  var PAIR = { down: 2.25, name: 0.78, word: 0.27, tall: 1.16 };   // the two passes together: how far under the first the second is, how high over each its name stands, the size of the words, and the height of the click's line
  var SHOW = { read: 2.4, wait: 1, rest: 1.2, times: 2, grow: 0.6 };   // seconds: the line and the second pair before they move, between the two times, after the last; how many times; the second pair coming in
  var LOWER = { see: 1, inside: 0.75 }, LIFT = 0.85;     // how much lower each view stands on an upright screen, clear of the line at the top; and how much lower See it is the first time, with no dots under the balls yet
  // what starts it, the questions (guide.js), and the line over the two passes together
  var FIRST = { name: 'Watch first', ask: 'Press Play to send them off.', button: 'Play' };
  var ASKS = [{ name: 'First time', ask: 'What did they do?' }, { name: 'Second time', ask: 'And this time?' }], WAYS = ['Bounced', 'Passed'];
  var SAME = 'The balls moved the same way both times. Only the click was new.';
  // (said to a screen reader)
  var THERE = 'Two balls just alike slide toward each other, meet in the middle and move apart.', SAID = 'The two times together, one above the other. ';

  function start(k) { return LEAD + k * (PASS + WAIT); }
  // the balls' distance from the middle, u seconds into a pass: one is there, the other as far to the other side
  function where(u) { return Math.abs(1 - 2 * Math.max(0, Math.min(1, u / PASS))); }
  // the click on an audio context, at the time at
  function click(ac, to, at) {
    TONES.forEach(function (t) {
      var o = ac.createOscillator(), g = ac.createGain(), long = t[2] * 7;
      o.frequency.value = t[0]; o.connect(g); g.connect(to);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(t[1], at + 0.0005); g.gain.exponentialRampToValueAtTime(t[1] * 0.001, at + long); g.gain.linearRampToValueAtTime(0, at + long + 0.002);
      o.start(at); o.stop(at + long + 0.01);
    });
  }
  // how long the device's sound takes to come out, beyond the frame the picture takes (s)
  function lag(ac) { var l = ac.outputLatency; return typeof l === 'number' && isFinite(l) ? Math.max(0, Math.min(0.3, l - 0.016)) : 0; }

  M.exhibit({
    id: 'bounce-or-pass',
    title: 'Bounce or pass',
    fox: 'Two balls meet in the middle. My eyes and my ears tell it differently.',
    listen: 'Two balls meet, with a click or without. What changes is what you see, so it can’t be followed by ear alone, but it says what people see.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 108 },
    terms: ['sensory-interaction', 'top-down-processing'],
    ced: ['1.6.A.3', '2.1.A.1'],
    card: {
      start: { text: 'Watch what the two balls do when they meet.' },
      why: 'Passing and bouncing look exactly alike here, so your brain has to choose. A click just as the balls meet is a clue that they hit each other, so more people see a bounce. One sense changing what you get from another is **sensory interaction**.',
      more: 'You know that things that hit each other make a noise, and your brain uses that (**top-down processing**). A click too early or too late is a poor clue, so the bounce usually fades. Not everyone sees it. Robert Sekuler, Allison Sekuler and Renee Lau described the effect in 1997.',
      then: { title: 'Move the click', text: 'Early and Late are half a second off. If On time sounds late to you, it may be a wireless speaker.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, -0.5, 26], look: [0, -0.5, 0], fov: 13.4, hfov: 15.6 },
      { id: 'inside', label: 'Look inside', later: true, eye: [MAP.x, 0.14, 26], look: [MAP.x, 0.14, 0], fov: 15.3, hfov: 16.4 }
    ],

    // the small model: two balls on a rail, about to meet
    build: function (ctx) {
      var THREE = ctx.THREE, parts = [], rail = new THREE.CylinderGeometry(0.012, 0.012, 0.52, 8);
      rail.rotateZ(Math.PI / 2); rail.translate(0, 0.26, 0); parts.push(rail.toNonIndexed());
      [-1, 1].forEach(function (s) {
        var leg = new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), ball = new THREE.SphereGeometry(0.075, 24, 16);
        leg.translate(s * 0.25, 0.13, 0); ball.translate(s * 0.105, 0.345, 0); parts.push(leg.toNonIndexed(), ball.toNonIndexed());
      });
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBall }));
      m.name = 'bounce-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, o3 = new THREE.Object3D(), col = new THREE.Color();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      function mesh(g, m, name, to) { var x = new THREE.Mesh(g, m); x.name = name; (to || sc).add(x); return x; }
      function many(g, m, n, name, to) { var x = new THREE.InstancedMesh(g, m, n); x.name = name; x.frustumCulled = false; (to || sc).add(x); return x; }
      function toward(v, to, dt, time) { return sctx.reduced() ? to : v < to ? Math.min(to, v + dt / time) : Math.max(to, v - dt / time); }   // evenly, a whole way in `time` seconds
      function soft(k) { return 1 - Math.pow(1 - k, 3); }
      function put(m, j, x, y, z, sx, sy, a) { o3.position.set(x, y, z); o3.rotation.set(0, 0, a || 0); o3.scale.set(Math.max(1e-4, sx), Math.max(1e-4, sy == null ? sx : sy), 1); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); }
      // words as a picture, w by h metres, 100 dots a metre, drawn again once the font is there
      function print(words, size, color, x, y, side, to, z) {
        var w = 2.4, h = size * 1.5, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w * 160; cv.height = Math.ceil(h * 160);
        var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        function again() { g.clearRect(0, 0, cv.width, cv.height); g.font = '700 ' + size * 160 + 'px Lato, Arial, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = side < 0 ? 'left' : side > 0 ? 'right' : 'center'; g.fillText(words, side < 0 ? 0 : side > 0 ? cv.width : cv.width / 2, cv.height / 2); t.needsUpdate = true; }
        again(); if (document.fonts && document.fonts.load) document.fonts.load('700 40px Lato').then(again, function () {});
        var m = mesh(new THREE.PlaneGeometry(w, h), flat({ color: color.clone(), map: t, transparent: true, depthWrite: false }), 'bounce-words', to);
        m.position.set(x - (side || 0) * w / 2, y, z || 0); return m;
      }

      /* ---------- What is played, and what was answered ---------- */
      var kind = 0, pass = -1, mine = 0, held = 0, met = -1, ans = [], ui = {}, sent = [], view = 'see';   // the choice (CLICKS); the pass settled last, and its choice; seconds stopped at; the last pass they met in; [{ pass, kind, way: 1 bounced, -1 passed }]
      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) {
          var c = CLICKS[mine]; if (c.at == null || pass < 0) return;
          var at = start(pass) + PASS / 2 + c.at, early = at - lag(way.ac);
          if (early >= from && early < to) { sent.push({ pass: pass, at: when(early), lag: at - early, off: c.at }); click(way.ac, way.out, when(early)); }
        },
        change: function () { read(); }
      });
      var stage = '', showing = -1, last = '', both = 0, lift = 0, say = '';   // stage: where the first time is: ready, one, ask, two, ask again, show ('': over, or done before); showing: seconds since the last answer (-1: not yet); last: the line at the top; both: how far in the second pair is; lift: how far See it is lowered (LIFT); say: what a question says, kept for when it's asked
      function now() { return Math.max(0, Math.floor((P.t - LEAD) / (PASS + WAIT))); }   // the pass under way, or just over
      function into() { return P.t - start(now()); }
      function play() { if (P.on) P.stop(); else sctx.sound.ask(function () { fresh(); P.start(); }); }
      function fresh() { sent.length = 0; pass = -1; met = -1; turned += 1; left = where(held); if (ui.b) press(0); }   // (each start is a run of its own)
      var turned = 0, left = 1;   // which run; where the balls stood when it began: they slide out to the ends before the first pass
      function answered() { return ans.filter(function (a) { return a.turn === turned && a.pass === met; })[0] || null; }
      function answer(way) {
        if (met < 0) return;
        var a = answered();
        if (a) a.way = way; else ans.push({ turn: turned, pass: met, kind: metKind, way: way, size: 0 });
        read();
      }
      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: go },
        steps: ASKS.map(function (q, i) { return { name: q.name, ask: q.ask, choices: WAYS, enter: function () { if (i) run('two', 1); } }; }),
        done: function () { stage = 'show'; showing = 0; kind = mine = 0; sctx.rest(true); read(); },
        say: function (text) { say = text; if (stage === 'ask') sctx.announce(text); }   // (the second is said once its pass is over)
      });
      function go() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          if (sctx.sound.on()) { sctx.announce(THERE); run('one', 0); } else { fresh(); P.start(); free(true); }
        });
      }
      function run(name, k) { stage = name; kind = k; sctx.rest(true); fresh(); P.start(); }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; showing = met = -1; kind = mine = 0; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      function stepShow(dt) {
        if (stage === 'one' || stage === 'two') {
          if (!sctx.sound.on()) { free(true); return; }
          if (P.t < LEAD + PASS + 0.3) return;
          var second = stage === 'two', a = document.activeElement;
          P.stop(); held = 0; stage = 'ask'; sctx.rest(false);
          if (!second) { guide.next(); return; }
          sctx.announce(say);
          if (!a || a === document.body || guide.el.contains(a)) guide.el.querySelector('.guide-pane.on button').focus({ preventScroll: true });
        } else if (stage === 'show' && (showing += dt) >= SHOW.read + SHOW.times * PASS + (SHOW.times - 1) * SHOW.wait + SHOW.rest) { free(false); sctx.finish(); }
      }
      // where the two passes together are: seconds into one
      function shownAt() { var t = showing - SHOW.read, k = Math.max(0, Math.min(SHOW.times - 1, Math.floor(t / (PASS + SHOW.wait)))); return t - k * (PASS + SHOW.wait); }

      var metKind = 0;   // the choice the last pass they met in had
      function choose(i) { kind = i; read(); }
      function count(k, way) { return ans.filter(function (a) { return a.kind === k && (!way || a.way === way); }).length; }

      /* ---------- See it: the two balls, and the dots under them ---------- */
      var balls = many(new THREE.CircleGeometry(BALL.r, 64), flat({ color: pal.earBall }), 2, 'bounce-balls');
      var board = new THREE.Group(), D = DOTS, up = pal.earUp, down = pal.earDown, faint = pal.earMark; sc.add(board); board.visible = false;
      var base = many(new THREE.PlaneGeometry(1, 0.02), flat({ color: faint, transparent: true }), 4, 'bounce-line', board); CLICKS.forEach(function (c, i) { put(base, i, D.x[i], D.y, 0, 0.9, 1); });
      var signs = [print('Bounced', 0.27, up, -3.1, D.y + 0.3, -1, board), print('Passed', 0.27, down, -3.1, D.y - 0.3, -1, board)];
      var names = CLICKS.map(function (c, i) { return print(c.name, 0.27, faint, D.x[i], D.y - D.tall - 0.34, 0, board); });
      var MOST = 160, dots = many(new THREE.CircleGeometry(D.r, 24), flat({}), MOST, 'bounce-dots', board); dots.count = 0;
      var shown = 0, lit = [1, 0, 0, 0];

      // the two passes together: the second pair, the names, and the click's line
      var W = PAIR, low = BALL.y - W.down, pair = new THREE.Group(); sc.add(pair); pair.visible = false;
      var twins = many(new THREE.CircleGeometry(BALL.r, 64), flat({ color: pal.earBall }), 2, 'bounce-twins', pair);
      var tags = [print('First time', W.word, faint, -BALL.x - BALL.r, BALL.y + W.name, -1, pair), print('Second time', W.word, faint, -BALL.x - BALL.r, low + W.name, -1, pair), print('Click', W.word, pal.earNoteLit, 0, low + W.name, 0, pair)];
      var beat = mesh(new THREE.PlaneGeometry(1, 1), flat({ color: pal.earNoteLit, transparent: true, depthWrite: false }), 'bounce-moment', pair);
      function drawPair(dt) {
        both = toward(both, stage === 'show' ? 1 : 0, dt, both < 1 && stage === 'show' ? SHOW.grow : 0.3);
        if (!(pair.visible = both > 0)) return;
        var u = showing < 0 ? 0 : shownAt(), x = where(u) * BALL.x, since = showing < 0 ? -1 : u - PASS / 2, swell = since >= 0 && since < 0.6 ? 1 - since / 0.6 : 0;
        put(twins, 0, -x, low, 0, soft(both)); put(twins, 1, x, low, 0, soft(both)); twins.instanceMatrix.needsUpdate = true;
        tags.forEach(function (t) { t.material.opacity = both; });
        beat.position.set(0, low, -0.02); beat.scale.set(0.035 + (sctx.reduced() ? 0 : 0.07 * swell * swell), W.tall, 1); beat.material.opacity = both * (0.6 + 0.4 * swell);
      }

      /* ---------- Look inside: place against time, twice ---------- */
      var C = MAP, inside = new THREE.Group(); inside.position.x = C.x; sc.add(inside);
      function deep(u) { return C.top - C.h * u / PASS; }   // how high the moment u seconds into a pass is drawn
      var STORY = [-1, 1];   // passed, to the left; bounced, to the right
      print('They passed', 0.3, down, -C.mid, C.top + 0.62, 0, inside); print('They bounced', 0.3, up, C.mid, C.top + 0.62, 0, inside);
      print('Time', 0.24, faint, -C.mid - C.w - 0.06, C.top - C.h - 0.38, 0, inside);
      var axis = new THREE.BufferGeometry(), ax = -C.mid - C.w - 0.06, foot = C.top - C.h;
      axis.setAttribute('position', new THREE.BufferAttribute(new Float32Array([ax - 0.012, C.top, 0, ax - 0.012, foot, 0, ax + 0.012, foot, 0, ax - 0.012, C.top, 0, ax + 0.012, foot, 0, ax + 0.012, C.top, 0, ax - 0.07, foot + 0.02, 0, ax, foot - 0.14, 0, ax + 0.07, foot + 0.02, 0]), 3));
      mesh(axis, flat({ color: faint, side: THREE.DoubleSide }), 'bounce-time', inside);
      // each ball's path, in short pieces: 0 the ball that starts on the left, 1 the other
      var paths = many(new THREE.PlaneGeometry(1, 1), flat({}), 4 * C.n, 'bounce-paths', inside), hues = [pal.earOne, pal.earStep];
      function across(story, ball, k) { var s = 1 - 2 * k; return story < 0 ? (ball ? s : -s) : (ball ? 1 : -1) * Math.abs(s); }   // −1 the left to 1, k of the way through
      (function () {
        var len = Math.hypot(2 * C.w / C.n, C.h / C.n) * 1.06;
        STORY.forEach(function (s, a) { for (var b = 0; b < 2; b++) for (var j = 0; j < C.n; j++) {
          var x0 = across(s, b, j / C.n) * C.w, x1 = across(s, b, (j + 1) / C.n) * C.w;
          put(paths, (a * 2 + b) * C.n + j, s * C.mid + (x0 + x1) / 2, deep((j + 0.5) / C.n * PASS), 0.02 * b, len, 0.085, Math.atan2(-C.h / C.n, x1 - x0));
        } });
      })();
      var spots = many(new THREE.CircleGeometry(0.19, 40), flat({ color: pal.earBall }), 4, 'bounce-spots', inside);
      var bar = mesh(new THREE.PlaneGeometry(1, 1), flat({ color: pal.earNoteLit, transparent: true, depthWrite: false }), 'bounce-click', inside);
      var tag = print('Click', 0.24, pal.earNoteLit, 0, 0, 0, inside, 0.3);
      var clickAt = 0, clickOn = 0, ring = 0, spot = 0, trail = 0;   // where the click's line is (seconds from the meeting); how far it's in; how brightly it rings; how far the discs are in; how bright the way covered is

      function draw(dt) {
        var u = stage === 'show' ? shownAt() : P.on ? into() : held, j, k, x = where(u) * BALL.x;
        drawPair(dt);
        if (P.on && P.t < LEAD) x = (left + (1 - left) * soft(P.t / LEAD)) * BALL.x;
        // the balls: exact mirror images, at one depth
        put(balls, 0, -x, BALL.y, 0, 1); put(balls, 1, x, BALL.y, 0, 1); balls.instanceMatrix.needsUpdate = true;
        // the dots: one for each answer, piled up from the line
        if (board.visible = shown > 0 || ans.length > 0) {
          shown = toward(shown, ans.length ? 1 : 0, dt, 0.35); base.material.opacity = 0.7 * shown; signs.forEach(function (s) { s.material.opacity = shown; });
          names.forEach(function (n, i) { lit[i] = toward(lit[i], i === kind ? 1 : 0, dt, 0.3); n.material.opacity = shown * (0.8 + 0.2 * lit[i]); });
          var piles = {}, drawn = ans.slice(-MOST); drawn.forEach(function (a) { var p = a.kind + '|' + a.way; piles[p] = (piles[p] || 0) + 1; });
          var at = {};
          drawn.forEach(function (a, i) {
            var p = a.kind + '|' + a.way, n = at[p] = (at[p] || 0) + 1, gap = Math.min(D.step, D.tall / piles[p]), y = a.way * (0.14 + (n - 1) * gap);
            a.size = toward(a.size, 1, dt, 0.25); a.y = a.y == null || sctx.reduced() ? y : a.y + (y - a.y) * (1 - Math.exp(-dt * 12));
            put(dots, i, D.x[a.kind], D.y + a.y, 0.01 + i * 1e-4, soft(a.size)); dots.setColorAt(i, a.way > 0 ? up : down);
          });
          dots.count = drawn.length; dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
        }
        // the drawing: the moment in both stories, the way covered brighter
        var on = P.on && u >= 0 && u <= PASS + 0.35 || !P.on && held > 0 && held <= PASS + 0.35, f = Math.max(0, Math.min(1, u / PASS));
        spot = toward(spot, on ? 1 : 0, dt, 0.2); trail = toward(trail, on ? 1 : 0, dt, 0.3);
        STORY.forEach(function (s, a) { for (var b = 0; b < 2; b++) {
          put(spots, a * 2 + b, s * C.mid + across(s, b, f) * C.w, deep(f * PASS), 0.2 + 0.01 * b, soft(spot));
          for (j = 0; j < C.n; j++) { k = 0.5 + 0.5 * trail * ((j + 0.5) / C.n < f ? 1 : 0); paths.setColorAt((a * 2 + b) * C.n + j, col.copy(pal.gallery).lerp(hues[b], k)); }
        } });
        spots.instanceMatrix.needsUpdate = true; paths.instanceColor.needsUpdate = true;
        // the click: a line across both at its moment, which swells as it sounds
        var c = CLICKS[P.on && pass === now() ? mine : kind];
        if (c.at == null) clickOn = toward(clickOn, 0, dt, 0.2);
        else { if (clickOn === 0) clickAt = c.at; clickOn = toward(clickOn, 1, dt, 0.3); clickAt = sctx.reduced() ? c.at : clickAt + (c.at - clickAt) * (1 - Math.exp(-dt * 7)); }
        var since = P.on && c.at != null ? u - PASS / 2 - c.at : -1; ring = since >= 0 && since < 0.6 ? 1 - since / 0.6 : 0;
        bar.visible = tag.visible = clickOn > 0;
        bar.position.set(0, deep(PASS / 2 + clickAt), 0.1); bar.scale.set(2 * (C.mid + C.w) * soft(clickOn) * 0.98, 0.03 + (sctx.reduced() ? 0 : 0.07 * ring * ring), 1); bar.material.opacity = clickOn * (0.6 + 0.4 * ring);
        tag.position.set(0, deep(PASS / 2 + clickAt) + 0.23, 0.3); tag.material.opacity = clickOn;
      }

      /* ---------- The line, and the buttons ---------- */
      function words() { return stage === 'show' ? SAME : stage || view === 'inside' ? '' : P.silent(); }
      // how the answers stand, for those who don't see the dots
      function tally() {
        var some = CLICKS.map(function (c, i) { return { c: c, all: count(i), up: count(i, 1) }; }).filter(function (s) { return s.all; });
        return some.length ? 'Bounced: ' + some.map(function (s) { return s.c.name.toLowerCase() + ' ' + s.up + ' of ' + s.all; }).join(', ') + '.' : '';
      }
      // for those who don't see the balls: what there is to see, and what people make of it
      function seen() {
        return 'Two balls just alike slide toward each other, meet in the middle and move apart, over and over. ' + { none: 'With no click, most people see them pass through each other.', on: 'With a click just as they meet, many people see them bounce off each other.',
          early: 'The click comes half a second before they meet, and most people see them pass through each other.', late: 'The click comes half a second after they meet, and most people see them pass through each other.' }[CLICKS[kind].id];
      }
      function press(way) { ui.b.setAttribute('aria-pressed', way > 0 ? 'true' : 'false'); ui.p.setAttribute('aria-pressed', way < 0 ? 'true' : 'false'); }
      function read() {
        if (!ui.free) return;
        var t = words(), w = tally(), d = !stage && (P.on || met >= 0) ? seen() : '', a = answered();
        if (t !== last) { last = t; sctx.line(t, t === SAME); if (t === SAME) sctx.announce(SAID + t); }
        if (ui.say.textContent !== w) ui.say.textContent = w;
        if (ui.seen.textContent !== d) ui.seen.textContent = d;
        ui.b.disabled = ui.p.disabled = met < 0; press(a ? a.way : 0);
        ui.kinds.forEach(function (b, i) { b.setAttribute('aria-pressed', i === kind ? 'true' : 'false'); });
      }
      function button(words_, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function group(label, to) { var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); to.appendChild(s); return s; }
      function status(cls, to) { var s = document.createElement('span'); s.className = cls; s.setAttribute('role', 'status'); to.appendChild(s); return s; }
      draw(0);

      return {
        update: function (dt) {
          if (P.on && now() !== pass && into() + dt >= LOCK - 0.02) { pass = now(); mine = kind; }
          P.step(dt);
          if (stage) stepShow(dt); else if (lift) lift = toward(lift, 0, dt, 0.8);
          if (P.on) {
            held = Math.max(0, Math.min(PASS + WAIT, into()));
            if (met < now() && into() >= PASS / 2 + ASK) { met = now(); metKind = mine; read(); }
          }
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { var d = (out.aspect < 0.9 ? LOWER[id] : 0) + (id === 'see' ? LIFT * lift * lift * (3 - 2 * lift) : 0); out.eye.y += d; out.look.y += d; },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var k = group('The click', ui.free); ui.kinds = CLICKS.map(function (c, i) { var b = button(c.name, function () { choose(i); }); k.appendChild(b); return b; });
          var w = group('What you saw', ui.free); w.appendChild(ui.b = button('Bounced', function () { answer(1); })); w.appendChild(ui.p = button('Passed', function () { answer(-1); }));
          ui.say = status('sr-only', ui.free); ui.seen = status('sr-only', ui.free);
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = '';
          var first = !sctx.guided();
          ui.guide.hidden = !first; ui.free.hidden = first;
          if (first) { stage = 'ready'; lift = 1; sctx.guide(true); guide.start(); }
          read();
        },
        key: function (code) {
          if (code === 'Space') { if (stage) go(); else play(); return true; }
          if (code === 'ArrowUp' || code === 'ArrowDown') { if (!stage) answer(code === 'ArrowUp' ? 1 : -1); return true; }
          return false;
        },
        leave: function () { P.gone(); ui = {}; stage = last = say = ''; view = 'see'; showing = -1; both = lift = 0; kind = mine = metKind = 0; pass = met = -1; held = 0; ans = []; sent.length = 0; shown = 0; clickOn = spot = trail = 0; dots.count = 0; draw(9); },
        // for scripted checks: its state, and the click itself on any audio context
        click: click, sent: sent, where: where,
        debug: function () { return { on: P.on, t: P.t, kind: CLICKS[kind].id, mine: CLICKS[mine].id, pass: pass, met: met, into: P.on ? into() : held, sent: sent.slice(), answers: ans.map(function (a) { return [CLICKS[a.kind].id, a.way]; }), stage: stage, showing: showing, both: both, into2: showing < 0 ? null : shownAt(), SHOW: SHOW, PAIR: PAIR, PASS: PASS, WAIT: WAIT, LEAD: LEAD, OFF: OFF, BALL: BALL, MAP: MAP, DOTS: DOTS }; }
      };
    }
  });
})();
