/* Exhibit: the Shepard tone (the auditory room's nook at 288, a pedestal). Format: registry.js, EXHIBIT. A scale that seems to climb
   forever, or to sink forever, and never gets anywhere. The sound is after Roger Shepard (1964).
   - The sound (notes()): every note is nine pure tones an octave apart, their loudness set by a fixed curve over pitch (HILL), loud in
     the middle and next to nothing at the ends. A step moves them all up a twelfth of an octave under the same curve. So the
     note twelve steps on is made of exactly the same tones, as loud: notes() works from the step's place in the octave alone.
   - Smooth is the same nine tones sliding without a break, an octave in 12 * SLIDE seconds (the Shepard-Risset glissando).
     Each tone has an oscillator that runs all the while (slide()): its pitch climbs evenly in octaves, its loudness follows the
     curve, and past the top it goes back to the bottom while it's silent (EDGE). The slide is written on the audio clock AHEAD of
     time in pieces of GRAIN; Rising, Falling, Steps or One layer cuts it at the end of the piece that is sounding (cut()) and
     goes on from there. After a late frame the sound has carried on, and the picture moves up to it.
   - Where it is at any time is at(t), in steps from where it began (whole ones in Steps): the notes, the slide and the picture
     all read it. It's made of stretches, segs, each one way and one kind.
   - The first time: its card, then Play. Thirteen notes climb RUN.steps steps and stop, and it asks how much higher the last was than the
     first (ASK; guide.js). The stair says nothing about that. Then, by itself (stepShow()), the first and the last are played again, the ball hopping where it
     is for each. Then the explanation, and its controls. With sound off there is nothing to ask: it goes straight to its
     controls, and asks on another visit.
   - One layer plays a single one of the tones by itself: you hear it climb and fade away, and then the next, from below. It stays
     where small speakers can play it (ALONE), under the same curve but for a fade at either end (alone()). 12 steps
     apart plays a note, then the one twelve steps on, in either kind. Both open Look inside, which shows what they do.
   - The picture. Hear it: what it seems to do, a ball climbing a stair that never ends, or, in Smooth, rolling up a ramp
     (the stair's own steps, leaned over until they meet). Look inside: what is played, each tone
     a bar as high as its pitch and as wide as it is loud (the curve is the pale outline), with a thin line where each bar
     stood at the start: after twelve steps they're all on a line again. One layer lights up over its own bar, as wide as it's played. Both move with the notes; with sound off they move the
     same. Under reduced motion they change a step at a time, with no glide (the sound of Smooth still slides).
   - Nothing sounds until Play (Space does the same). player.js keeps the time.
   - The small model in the hall: the bars on a post, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the speed, STEP and SLIDE; how long the first climb is and when its two notes come again, RUN; the question, ASK; the sound, BASE, OCTAVES, HILL and voice(); the stair and
   the bars, STAIR and BARS; the views, below. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var STEP = 0.42, NOTE = 0.33;                          // seconds from one note to the next, and how long one sounds
  var SLIDE = 0.5;                                       // Smooth: seconds to slide as far as one step
  var GRAIN = 0.04, AHEAD = 0.8, EDGE = 0.25;            // the slide's pieces and how far ahead they're written (s); how near an end of its range a tone fades to nothing (octaves)
  var MORPH = 0.45;                                      // seconds for the stair to become the ramp
  var BASE = 27.5, OCTAVES = 9;                          // the lowest tone's lowest pitch (Hz), and how many tones there are
  var HILL = { mid: 4.3, wide: 1.25, loud: 0.13 };       // the curve: its middle and its spread, in octaves above BASE, and how loud a tone is there
  var GAP = 1.1;                                         // seconds between the two notes of 12 steps apart
  var STAIR = { w: 1, h: 0.42, deep: 1.7, side: 10 };    // a step's width, rise and depth; how many show to either side
  var BARS = { x: 40, tall: 0.62, thick: 0.2, wide: 3.6, line: 4.6 };   // where they stand in the space, metres an octave, a bar's thickness, the widest bar, a start line's length
  var ALONE = { low: 2.5, life: 48, rim: 0.5, up: 36, down: 60 };   // one layer: the lowest it goes (octaves above BASE), how many steps it lasts, how far from either end it fades (octaves), and the step it's first heard at, rising and falling

  var RUN = { steps: 12, tail: 0.3, read: 3, rest: 2.2 };   // the first climb: its steps; seconds: after its last note, the line before the two notes, and after them
  var LOWER = { hear: 0.9, inside: 1.2 }, BACK = 1.13;     // on an upright screen: how much lower each view stands, clear of the line at the top, and how much farther off the bars are
  // what starts it, the question (guide.js), and the line while the first note and the last are played again
  var FIRST = { name: 'Listen first', ask: 'Press Play to hear the climb.', button: 'Play' };
  var ASK = { name: 'Quick question', ask: 'How much higher was the last note than the first?', choices: ['A lot', 'A little', 'Not at all'] };
  var SAME = 'Here are the first note and the last. They’re the same sound.';
  // (said to a screen reader)
  var NOW = { all: 'All layers.', one: 'One layer alone. It fades away at one end and begins again at the other.', pair: 'That was the same sound, played twice.' };

  function hill(p) { var x = (p - HILL.mid) / HILL.wide; return Math.exp(-x * x / 2); }
  function place(n) { return wrap(n, 12) / 12; }   // a step's place in the octave, 0 up to 1
  function ease(k) { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }
  function wrap(x, n) { return ((x % n) + n) % n; }
  function edge(p, low, high) { return ease((p - low) / EDGE) * ease((high - p) / EDGE); }
  // how loud the one layer is at p, as a share of the curve's top
  function alone(p) { function up(k) { return Math.sin(Math.PI / 2 * Math.min(1, Math.max(0, k / ALONE.rim))); } return hill(p) * up(p - ALONE.low) * up(ALONE.low + ALONE.life / 12 - p); }
  // what step n is made of: [{ f: Hz, a: how loud, p: octaves above BASE }]
  function notes(n) { var c = place(n), out = []; for (var k = 0; k < OCTAVES; k++) out.push({ f: BASE * Math.pow(2, k + c), a: hill(k + c) * HILL.loud, p: k + c }); return out; }
  // step n on an audio context, at the time at. one: only the tone at that height (octaves above BASE), a little louder
  function voice(ac, to, at, n, one) {
    notes(n).forEach(function (s) {
      if (one != null) { if (Math.abs(s.p - one) > 0.5) return; s.a = 2 * HILL.loud * alone(s.p); }
      if (s.a < 1e-4) return;
      var o = ac.createOscillator(), g = ac.createGain(), v = s.a;
      o.frequency.value = s.f; o.connect(g); g.connect(to);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.015); g.gain.setValueAtTime(v, at + NOTE - 0.08); g.gain.linearRampToValueAtTime(0, at + NOTE);
      o.start(at); o.stop(at + NOTE + 0.02);
    });
  }

  M.exhibit({
    id: 'shepard-tone',
    title: 'Shepard tone',
    fox: 'There’s a sound in here that climbs and climbs. Tell me if you hear where it stops.',
    listen: 'A climb, in steps or in one smooth slide. Listen for how high it gets.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 288 },
    terms: ['pitch', 'pitch-perception'],
    ced: ['1.6.C.1', '1.6.C.2'],
    card: {
      start: { text: 'Listen to the notes climb.' },
      why: 'Each note is several tones at once. With every step up, the top one fades out and a new one fades in at the bottom, so after twelve steps you’re back at the same sound. Your brain judges **pitch**, how high or low a sound seems, only from one note to the next.',
      more: 'So it never adds up how far you’ve come, and the climb seems to go on forever. The psychologist Roger Shepard made this sound in 1964. A few years later the composer Jean-Claude Risset made the smooth one. The stripes on a turning barber pole do the same to your eyes.',
      then: { title: 'Take it apart', text: 'One layer plays a single tone: you can hear it climb, fade away and start again. Or choose Falling, or Smooth for a climb with no steps.' }
    },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 2.2, 26], look: [0, 0.35, 0], fov: 17, hfov: 19 },
      { id: 'inside', label: 'Look inside', later: true, eye: [BARS.x, 0.15, 26], look: [BARS.x, 0.25, 0], fov: 19, hfov: 19 }
    ],

    // the small model: the bars on a post
    build: function (ctx) {
      var THREE = ctx.THREE, parts = [], post = new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8);
      post.translate(0, 0.31, 0); parts.push(post.toNonIndexed());
      for (var i = 0; i < 7; i++) { var g = new THREE.BoxGeometry(0.06 + 0.42 * hill(1.3 + i), 0.035, 0.05); g.translate(0, 0.1 + i * 0.08, 0.012); parts.push(g.toNonIndexed()); }
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBar }));
      m.name = 'shepard-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, o3 = new THREE.Object3D(), col = new THREE.Color();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }

      /* ---------- What is played ---------- */
      // stretches of the climb, one after another: each begins at the time t0 at n0, and goes one step dir every STEP seconds, or slides
      // there smoothly. A new one begins where the notes made so far end (player.js, ahead), or where the slide is cut
      var segs = [], dir = 1, smooth = false, only = false, lift = 0, mode = 'scale', began = 0, view = 'hear', last = '', ui = {};   // last: the line at the top
      var stage = '', till = null, lead = 0;   // stage: where the first time is: ready, listen, ask, show ('': over, or done before); till: the step the first climb ends on; lead: seconds before the two notes of a pair
      function which(t) { for (var i = segs.length - 1; i > 0 && t < segs[i].t0 - 1e-6; i--); return i; }
      function on(s, t) { var gone = Math.max(0, t - s.t0); return s.n0 + s.dir * (s.smooth ? gone / SLIDE : Math.floor(gone / STEP + 1e-6)); }
      function pairAt(t) { return began + (t >= lead + GAP - 1e-6 ? 12 : 0); }
      function at(t) { var n = mode === 'pair' ? pairAt(t) : on(segs[which(t)], t); return till == null ? n : Math.min(n, till); }
      // the one layer that plays alone: how high it is at step n, always on one of the tones. Once it has faded away the next begins at
      // the other end. lift: whole octaves, for where on its way it's first heard
      function aloneAt(n) { return ALONE.low + wrap(n + lift - 12 * ALONE.low, ALONE.life) / 12; }
      function first() { return dir > 0 ? ALONE.up : ALONE.down; }

      /* the slide */
      var G = null;   // while there is one: { way, tones: [{ o, g }], skew: audio time less the player's, b: the ends of the pieces written, in audio time, done: the last of them is the end of it }
      function placeOf(k, x) { return wrap(k + x / 12, OCTAVES); }   // where tone k is, in octaves above BASE
      function loud(p, x) {
        if (!only) return HILL.loud * hill(p) * edge(p, 0, OCTAVES);
        return Math.abs(p - aloneAt(x)) < 0.5 ? 2 * HILL.loud * alone(p) : 0;
      }
      function hz(p) { return BASE * Math.pow(2, p); }
      function put(t, silent) {   // pitch and loudness set outright, where a slide begins or goes on after it stood still
        var x = at(t - G.skew);
        G.tones.forEach(function (v, k) { var p = placeOf(k, x); v.o.frequency.setValueAtTime(hz(p), t); v.g.gain.setValueAtTime(silent ? 0 : loud(p, x), t); });
        G.b.push(t);
      }
      function piece(end) {   // one more piece, up to end at most; silent once it gets there
        var a = G.b[G.b.length - 1], b = a < end - GRAIN - 1e-6 ? Math.min(a + GRAIN, end - GRAIN) : end, x0 = at(a - G.skew + 2e-6), x1 = at(b - G.skew - 2e-6);
        G.tones.forEach(function (v, k) {
          var p0 = placeOf(k, x0), to = p0 + (x1 - x0) / 12, p = placeOf(k, x1), over = Math.abs(to - p) > 1;
          v.o.frequency.exponentialRampToValueAtTime(hz(to), b);
          v.g.gain.linearRampToValueAtTime(over || b === end ? 0 : loud(p, x1), b);
          if (over) v.o.frequency.setValueAtTime(hz(p), b);
        });
        G.b.push(b); G.done = b === end;
      }
      function drop() {
        if (!G) return;
        var t = cut() + G.skew;
        G.tones.forEach(function (v) { v.g.gain.linearRampToValueAtTime(0, t + 0.02); v.o.stop(t + 0.05); });
        G = null;
      }
      // no more of it than the piece that is sounding: returns the player's time where that ends
      function cut() {
        if (!G) return P.t;
        var least = G.way.ac.currentTime + 0.02, i = 0;
        while (i < G.b.length - 1 && G.b[i] < least) i++;
        if (i < G.b.length - 1) G.done = false;
        G.b.length = i + 1;
        G.tones.forEach(function (v) { v.o.frequency.cancelScheduledValues(G.b[i] + 1e-4); v.g.gain.cancelScheduledValues(G.b[i] + 1e-4); });
        return G.b[i] - G.skew;
      }
      function slide(way, now) {
        if (G && G.done && now >= G.b[G.b.length - 1]) drop();
        var i = which(P.t), e, s, d, by, ends;
        while (i < segs.length - 1 && !segs[i].smooth) i++;
        s = segs[i];
        if (!s.smooth) return;
        for (e = i; segs[e] && segs[e].smooth; e++);
        ends = segs[e] ? segs[e].t0 : Infinity;
        if (G && !G.done) {
          d = now - P.t - G.skew;
          if (d < -2e-3) drop();   // the picture went on without it (sound was off): begin again where that is
          else {
            by = Math.max(0, now - G.b[G.b.length - 1]);   // how long it has stood still, with nothing more written
            if (d > 2e-3 || by) {
              G.skew += d;
              segs.forEach(function (q) { q.t0 += by - d; }); ends += by - d;
              if (by) put(now);
            }
          }
        }
        if (!G) {
          if (s.t0 > P.t + AHEAD || ends < P.t + 2 * GRAIN) return;
          G = { way: way, skew: now - P.t, b: [], tones: [] };
          for (var k = 0; k < OCTAVES; k++) { var o = way.ac.createOscillator(), g = way.ac.createGain(); g.gain.value = 0; o.connect(g); g.connect(way.out); G.tones.push({ o: o, g: g }); }
          put(Math.max(now, s.t0 + G.skew), true);
          G.tones.forEach(function (v) { v.o.start(G.b[0]); });
        }
        while (G.b[G.b.length - 1] < Math.min(now + AHEAD, ends + G.skew) - 1e-6 && !G.done) piece(ends + G.skew);
        while (G.b.length > 2 && G.b[1] < now) G.b.shift();
      }

      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) {
          if (mode === 'pair') { [lead, lead + GAP].forEach(function (t) { if (t >= from && t < to) voice(way.ac, way.out, when(t), pairAt(t)); }); return; }
          slide(way, when(P.t));
          var s = segs[segs.length - 1];
          function due(t) { return Math.max(0, Math.ceil((t - s.t0) / STEP - 1e-6)); }   // the first note from t on
          if (!s.smooth) for (var i = due(from); i < due(to) && (till == null || i <= till); i++) { var t = s.t0 + i * STEP, n = on(s, t); voice(way.ac, way.out, when(t), n, only ? aloneAt(n) : null); }
        },
        change: function () { drop(); read(); }
      });
      function begin(m, n) { mode = m; began = n; lift = lead = 0; till = null; shown.x = n; segs = [{ t0: 0, n0: n, dir: dir, smooth: smooth }]; marks(); }
      function play() {
        if (P.on) { P.stop(); return; }
        // Smooth goes on from where it stopped, or that many whole octaves off
        sctx.sound.ask(function () { begin('scale', (only ? first() : 0) + (smooth ? wrap(rest, 12) : 0)); P.start(); });
      }
      function pair() { sctx.show('inside'); if (only) layers(false); sctx.sound.ask(function () { P.stop(); begin('pair', 0); P.start(); }); }
      // the other way, or the other kind, from where it is
      function change(d, sm) {
        if (d === dir && sm === smooth) return;
        var end = segs[segs.length - 1], made = Math.max(P.ahead, P.t), t, n;
        dir = d; smooth = sm;
        if (P.on && mode === 'scale') {
          if (segs.length > 1 && end.t0 >= (end.smooth ? P.t + 0.05 : made) - 1e-6) { segs.pop(); end = segs[segs.length - 1]; if (G && !end.smooth) drop(); }   // one that hasn't begun
          if (end.smooth) {
            t = Math.max(end.t0, cut());
            if (!sm) { t = Math.max(t + GRAIN, made); n = on(end, t); n = end.dir > 0 ? Math.ceil(n - 1e-6) : Math.floor(n + 1e-6); t = end.t0 + (n - end.n0) * end.dir * SLIDE; }   // it slides on to the next whole step
            else n = on(end, t);
          } else {
            n = Math.max(1, Math.ceil((made - end.t0) / STEP - 1e-6)); t = end.t0 + n * STEP;
            n = end.n0 + end.dir * (n - 1) + d;
          }
          segs.push({ t0: t, n0: n, dir: d, smooth: sm });
          while (segs.length > 2 && segs[1].t0 < P.t - 1) segs.shift();
        }
        read();
      }
      function layers(one) {
        if (one === only) return;
        if (P.on && smooth) cut();
        lift = one ? wrap(first() - (P.on ? at(P.t) : rest) + 11, ALONE.life) : 0; lift -= lift % 12;
        only = one; read();
        sctx.announce(NOW[one ? 'one' : 'all']);
        if (one) sctx.show('inside');
      }

      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: go },
        steps: [{ name: ASK.name, ask: ASK.ask, choices: ASK.choices, enter: function () {} }],
        done: function () { stage = 'show'; sctx.rest(true); begin('pair', 0); lead = RUN.read; P.start(); },
        say: sctx.announce
      });
      function go() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          begin('scale', 0);
          if (sctx.sound.on()) { stage = 'listen'; till = RUN.steps; sctx.rest(true); P.start(); } else { P.start(); free(true); }
        });
      }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; till = null; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      function stepShow() {
        if (stage === 'listen') {
          if (!sctx.sound.on()) { free(true); return; }
          if (P.t >= RUN.steps * STEP + NOTE + RUN.tail) { stage = 'ask'; P.stop(); sctx.rest(false); guide.next(); }
        } else if (stage === 'show' && P.t >= lead + GAP + NOTE + RUN.rest) { P.stop(); begin('scale', 0); free(false); sctx.finish(); }
      }

      /* ---------- The stair ---------- */
      var S = STAIR, nSteps = 2 * S.side + 3, slope = Math.hypot(1, S.h / S.w), box = new THREE.BoxGeometry(S.w, 9, S.deep), tone = new Float32Array(box.attributes.position.count * 3);
      box.translate(0, -4.5, 0);
      (function () {
        var nr = box.attributes.normal, side = pal.earSide.clone(), dark = pal.earSide.clone().multiplyScalar(0.72);
        for (var i = 0; i < nr.count; i++) (nr.getY(i) > 0.5 ? pal.earStep : Math.abs(nr.getX(i)) > 0.5 ? dark : side).toArray(tone, i * 3);
      })();
      box.setAttribute('color', new THREE.BufferAttribute(tone, 3));   // (its instances' own color: every other one is darker on the ramp)
      var stair = new THREE.InstancedMesh(box, flat({ vertexColors: true }), nSteps); stair.name = 'shepard-stair'; stair.frustumCulled = false;
      // each step fades into the dark with its distance: a veil over it, the gallery's own colour
      var veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false, uniforms: { c: { value: pal.gallery } },
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec2 p; void main(){ float a = max(smoothstep(1.7, 5.2, abs(p.x)), smoothstep(-0.9, -3.4, p.y)); gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}' }));
      veil.position.z = 3; veil.renderOrder = 5; veil.name = 'shepard-veil';
      var ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 20), flat({ color: pal.earBall })); ball.name = 'shepard-ball';
      // the ball's three darker patches, which show it rolling: only on the ramp
      var patches = new THREE.Mesh(THREE.mergeGeometries([0, 1, 2].map(function (i) { var g = new THREE.SphereGeometry(0.302, 12, 20, i * Math.PI * 2 / 3, Math.PI / 3); g.rotateX(Math.PI / 2); return g.toNonIndexed(); }), false), flat({ color: pal.earBall.clone().multiplyScalar(0.62), transparent: true })); patches.name = 'shepard-patches';
      ball.add(patches);
      sc.add(stair, veil, ball);

      /* ---------- The bars ---------- */
      var B = BARS, inside = new THREE.Group(); inside.position.x = B.x; sc.add(inside);
      function high(p) { return (p - HILL.mid) * B.tall; }
      var bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, B.thick, B.thick), flat({}), OCTAVES + 1); bars.name = 'shepard-bars'; bars.frustumCulled = false;
      var lines = new THREE.InstancedMesh(new THREE.PlaneGeometry(B.line, 0.025), flat({ color: pal.earMark.clone().lerp(pal.gallery, 0.45) }), OCTAVES); lines.position.z = -0.3; lines.frustumCulled = false; lines.name = 'shepard-marks';
      inside.add(lines, bars);
      [-1, 1].forEach(function (s) {
        var pts = []; for (var i = 0; i <= 60; i++) { var p = i / 60 * OCTAVES; pts.push(new THREE.Vector3(s * (0.09 + B.wide / 2 * hill(p)), high(p), -0.2)); }
        inside.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: pal.earMark, transparent: true, opacity: 0.55, toneMapped: false, fog: false })));
      });
      function marks() { for (var i = 0; i < OCTAVES; i++) { o3.position.set(0, high(i + place(began)), 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); lines.setMatrixAt(i, o3.matrix); } lines.instanceMatrix.needsUpdate = true; }

      // where the picture is: a step, with the glide from the one before it over the last part of its time; or, in Smooth, where the sound is
      function shownAt() {
        var n = at(P.t), seg = segs[which(P.t)], gone, k;
        if (stage === 'show') { gone = P.t - lead; if (gone >= GAP) gone -= GAP; return { x: began, hop: 0, note: gone >= 0 && gone < NOTE ? Math.sin(Math.PI * gone / NOTE) : 0 }; }
        if (till != null && n >= till) return { x: till, hop: 0 };
        if (mode === 'pair') { k = ease((P.t - (GAP - 0.6)) / 0.6); if (sctx.reduced()) k = P.t >= GAP ? 1 : 0; return { x: began + 12 * k, hop: 0 }; }
        if (seg.smooth) return { x: sctx.reduced() ? Math.floor(n + 1e-6) : n, hop: 0 };
        gone = wrap(P.t - seg.t0, STEP); k = sctx.reduced() ? 0 : Math.max(0, (gone / STEP - 0.6) / 0.4);
        return { x: n + (at(P.t - gone + STEP + 1e-4) - n) * ease(k), hop: Math.sin(Math.PI * k) };
      }
      var shown = { x: 0, hop: 0 }, rest = 0, lean = 0, ramp = 0;   // lean: how far the stair has become the ramp, 0 to 1; ramp: the same, eased
      function draw(dt) {
        var was = shown.x, to = (P.on && mode === 'scale' ? segs[which(P.t)].smooth : smooth) ? 1 : 0;
        lean = sctx.reduced() || dt == null ? to : lean < to ? Math.min(to, lean + dt / MORPH) : Math.max(to, lean - dt / MORPH);
        ramp = ease(lean);
        if (P.on) { shown = shownAt(); rest = shown.x; }
        else { if (!ramp) rest = Math.round(rest); shown = { x: rest + (Math.round(rest) - rest) * (1 - ramp), hop: 0 }; }
        var x = shown.x, i, whole = Math.floor(x);
        for (i = 0; i < nSteps; i++) {
          var j = i - S.side - 1 - (x - whole);
          o3.position.set(j * S.w, j * S.h - 0.3, 0); o3.updateMatrix(); o3.matrix.elements[1] = ramp * S.h / S.w; stair.setMatrixAt(i, o3.matrix);
          stair.setColorAt(i, col.setScalar((whole + i) % 2 ? 1 - 0.16 * ramp : 1));
        }
        stair.instanceMatrix.needsUpdate = stair.instanceColor.needsUpdate = true;
        var beat = shown.note || 0; ball.scale.setScalar(sctx.reduced() && beat > 0 ? 1.25 : 1);   // (the first note and the last: a hop on the spot, or a larger ball)
        ball.position.set(0, (sctx.reduced() ? 0 : Math.max(shown.hop, beat)) * 0.42 + ramp * 0.3 * (slope - 1), 0.2);
        if (P.on) ball.rotation.z -= ramp * (x - was) * S.w * slope / 0.3;
        patches.material.opacity = ramp; patches.visible = ramp > 0;
        var c = x / 12 - Math.floor(x / 12), one = only ? aloneAt(x) : 0;
        // bar i at the height p, as wide as a is loud; faint: how much of it there is
        function bar(i, p, a, faint, color, strength) {
          var lit = i === OCTAVES;   // the one layer, in front of its own bar
          o3.position.set(0, high(p), lit ? 0.03 : 0); o3.scale.set(Math.max(1e-3, (0.12 + B.wide * a) * faint), 1, 1); o3.updateMatrix(); bars.setMatrixAt(i, o3.matrix); o3.scale.set(1, 1, 1);
          bars.setColorAt(i, col.copy(pal.gallery).lerp(color, faint * strength));
        }
        for (i = 0; i < OCTAVES; i++) bar(i, i + c, hill(i + c), 1 - ramp * (1 - edge(i + c, 0, OCTAVES)), pal.earBar, only ? 0.16 : 0.25 + 0.75 * Math.sqrt(hill(i + c)));   // sliding, a bar comes in and goes out through nothing
        var a = only ? alone(one) : 0; bar(OCTAVES, only ? one : HILL.mid, a, Math.min(1, a * 20), pal.earOne, 0.25 + 0.75 * Math.sqrt(a));
        bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true;
      }

      /* ---------- The line, and the buttons ---------- */
      function words() { return stage === 'show' ? SAME : stage ? '' : view === 'inside' ? 'Wider bar: louder. Thin lines: where the bars began.' : P.silent(); }
      function read() {
        if (!ui.free) return;
        var t = words(); if (t !== last) { last = t; sctx.line(t); }
        ui.steps.setAttribute('aria-pressed', smooth ? 'false' : 'true'); ui.smooth.setAttribute('aria-pressed', smooth ? 'true' : 'false');
        ui.up.setAttribute('aria-pressed', dir > 0 ? 'true' : 'false'); ui.down.setAttribute('aria-pressed', dir < 0 ? 'true' : 'false');
        ui.all.setAttribute('aria-pressed', only ? 'false' : 'true'); ui.one.setAttribute('aria-pressed', only ? 'true' : 'false');
      }
      function button(words_, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function pick(el, name, a, b) { var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', name); s.appendChild(a); s.appendChild(b); el.appendChild(s); }
      begin('scale', 0); draw();

      return {
        update: function (dt) {
          P.step(dt);
          if (stage) stepShow();
          else if (P.on && mode === 'pair' && P.t > GAP + NOTE + 0.35) { P.stop(); rest = began + 12; sctx.announce(NOW.pair); }
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { if (out.aspect < 0.9) { var d = LOWER[id]; out.eye.y += d; out.look.y += d; if (id === 'inside') out.eye.z *= BACK; } },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var two = document.createElement('span'); two.className = 'view-free'; ui.free.appendChild(two);   // (two choices side by side on a phone too)
          pick(two, 'How it moves', ui.steps = button('Steps', '', function () { change(dir, false); }), ui.smooth = button('Smooth', '', function () { change(dir, true); }));
          pick(two, 'Direction', ui.up = button('Rising', '', function () { change(1, smooth); }), ui.down = button('Falling', '', function () { change(-1, smooth); }));
          pick(ui.free, 'Layers', ui.all = button('All layers', '', function () { layers(false); }), ui.one = button('One layer', '', function () { layers(true); }));
          ui.free.appendChild(button('12 steps apart', 'btn alt', pair)).style.minWidth = '0';   // (on a phone it shares its row with Play and the stand's two buttons)
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = '';
          var fresh = !sctx.guided();
          ui.guide.hidden = !fresh; ui.free.hidden = fresh;
          if (fresh) { stage = 'ready'; sctx.guide(true); guide.start(); }
          read();
        },
        key: function (code) { if (code === 'Space') { if (stage) go(); else play(); return true; } return false; },
        leave: function () { P.gone(); ui = {}; last = stage = ''; only = smooth = false; dir = 1; rest = ball.rotation.z = 0; begin('scale', 0); view = 'hear'; draw(); },
        // for scripted checks: its state, what a step is made of, and a step's sound on any audio context
        notes: notes, voice: voice,
        debug: function () { return { on: P.on, t: P.t, ahead: P.ahead, mode: mode, dir: dir, smooth: smooth, only: only, step: P.on ? at(P.t) : smooth ? rest : Math.round(rest), alone: only ? aloneAt(P.on ? at(P.t) : rest) : null, share: only ? alone(aloneAt(shown.x)) : null, x: shown.x, hop: shown.hop, ramp: ramp, roll: ball.rotation.z, stage: stage, lead: lead, RUN: RUN, GAP: GAP, STEP: STEP, NOTE: NOTE, SLIDE: SLIDE, OCTAVES: OCTAVES, x0: BARS.x }; }
      };
    }
  });
})();
