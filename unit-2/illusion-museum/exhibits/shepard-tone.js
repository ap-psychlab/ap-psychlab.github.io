/* Exhibit: the Shepard tone (the auditory room's nook at 288, a pedestal). Format: registry.js, EXHIBIT. A scale that seems to climb
   forever, or to sink forever, and never gets anywhere. The sound is after Roger Shepard (1964).
   - The sound (notes()): every note is nine pure tones an octave apart, their loudness set by a fixed curve over pitch (HILL), loud in
     the middle and next to nothing at the ends. A step moves them all up a twelfth of an octave under the same curve. So the
     note twelve steps on is made of exactly the same tones, as loud: notes() works from the step's place in the octave alone.
   - One layer plays a single one of the tones by itself: you hear it climb and fade away, and then the next, from below. 12 steps
     apart plays a note, then the one twelve steps on.
   - The picture. Hear it: what it seems to do, a ball climbing a stair that never ends. Look inside: what is played, each tone
     a bar as high as its pitch and as wide as it is loud (the curve is the pale outline), with a thin line where each bar
     stood at the start: after twelve steps they're all on a line again. Both move with the notes; with sound off they move the
     same. Under reduced motion they change a step at a time, with no glide.
   - Nothing sounds until Play (Space does the same). player.js keeps the time.
   - The small model in the hall: the bars on a post, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the speed, STEP; the sound, BASE, OCTAVES, HILL and voice(); the stair and
   the bars, STAIR and BARS; the views, below. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var STEP = 0.42, NOTE = 0.33;                          // seconds from one note to the next, and how long one sounds
  var BASE = 27.5, OCTAVES = 9;                          // the lowest tone's lowest pitch (Hz), and how many tones there are
  var HILL = { mid: 4.3, wide: 1.25, loud: 0.13 };       // the curve: its middle and its spread, in octaves above BASE, and how loud a tone is there
  var GAP = 1.1;                                         // seconds between the two notes of 12 steps apart
  var STAIR = { w: 1, h: 0.42, deep: 1.7, side: 10 };    // a step's width, rise and depth; how many show to either side
  var BARS = { x: 40, tall: 0.62, thick: 0.2, wide: 3.6, line: 4.6 };   // where they stand in the space, metres an octave, a bar's thickness, the widest bar, a start line's length
  var ALONE = { low: 1, life: 84, up: 24, down: 60 };    // one layer: the lowest place in the list it takes, how many steps it lasts, and the step it's first heard at, rising and falling

  function hill(p) { var x = (p - HILL.mid) / HILL.wide; return Math.exp(-x * x / 2); }
  function place(n) { return ((n % 12) + 12) % 12 / 12; }   // a step's place in the octave, 0 up to 1
  // what step n is made of: [{ f: Hz, a: how loud, p: octaves above BASE }]
  function notes(n) { var c = place(n), out = []; for (var k = 0; k < OCTAVES; k++) out.push({ f: BASE * Math.pow(2, k + c), a: hill(k + c) * HILL.loud, p: k + c }); return out; }
  // step n on an audio context, at the time at. only: one tone alone (its place in the list), a little louder
  function voice(ac, to, at, n, only) {
    notes(n).forEach(function (s, k) {
      if (only != null && k !== only) return;
      if (s.a < 1e-4) return;
      var o = ac.createOscillator(), g = ac.createGain(), v = s.a * (only != null ? 2 : 1);
      o.frequency.value = s.f; o.connect(g); g.connect(to);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.015); g.gain.setValueAtTime(v, at + NOTE - 0.08); g.gain.linearRampToValueAtTime(0, at + NOTE);
      o.start(at); o.stop(at + NOTE + 0.02);
    });
  }

  M.exhibit({
    id: 'shepard-tone',
    title: 'Shepard tone',
    fox: 'There’s a sound in here that climbs and climbs. Tell me if you hear where it stops.',
    listen: 'A scale of notes. Listen for how high it gets.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 288 },
    terms: ['pitch', 'pitch-perception'],
    ced: ['1.6.C.1', '1.6.C.2'],
    placard: {
      saw: 'Every note sounded one step higher than the note before it, and the climb never ended. But it never got anywhere. After twelve steps you were hearing exactly the same sound as at the start.',
      why: 'Each note is really several tones played at once, an octave apart (an octave is the distance from one C to the next). The ones in the middle are loud. The highest and the lowest are so soft that you can hardly hear them. With each step all of them move up a little: the top one fades away while a new one fades in at the bottom. You never notice either.\n\nPitch is how high or low a sound seems, and your brain judges it by comparing. It takes the shortest way from each note to the next, which is always one small step up. It never adds up how far you’ve come, so the climb seems to go on forever.\n\nThe psychologist Roger Shepard made this sound in 1964. The stripes on a turning barber pole do the same to your eyes: they always seem to move up, and never leave the pole.',
      tryThis: 'Open Look inside and press 12 steps apart. The two notes should be a whole octave apart, but they’re the same sound played twice. Then choose One layer and press Play: with a single tone by itself, you can hear it climb, fade away and start again from below. In Hear it, choose Falling and the scale sinks forever instead.'
    },
    hint: { keys: 'Space plays and pauses.' },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 2.2, 26], look: [0, 0.35, 0], fov: 17, hfov: 19 },
      { id: 'inside', label: 'Look inside', eye: [BARS.x, 0, 26], look: [BARS.x, 0.1, 0], fov: 19, hfov: 19 },
      { id: 'both', label: 'Side by side', split: ['hear', 'inside'] }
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
      // a stretch of the scale: from the time t0 step n0, then one step dir every STEP seconds. A change of direction begins a
      // new stretch where the notes made so far end (player.js, ahead)
      var seg = { t0: 0, n0: 0, dir: 1, before: null }, dir = 1, only = false, mode = 'scale', count = 0, done = '', began = 0, view = 'hear', ui = {};
      function stepAt(t) { return t < seg.t0 - 1e-6 && seg.before ? seg.before(t) : seg.n0 + seg.dir * Math.max(0, Math.floor((t - seg.t0) / STEP + 1e-6)); }
      function pairAt(t) { return began + (t >= GAP - 1e-6 ? 12 : 0); }
      function at(t) { return mode === 'pair' ? pairAt(t) : stepAt(t); }
      // the one layer that plays alone: which tone of the list it is at step n. It moves up the list by one with every octave, and once
      // it has faded away the next begins at the other end
      function aloneAt(n) { return ALONE.low + Math.floor((((n % ALONE.life) + ALONE.life) % ALONE.life) / 12); }
      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) {
          if (mode === 'pair') { [0, GAP].forEach(function (t) { if (t >= from && t < to) voice(way.ac, way.out, when(t), pairAt(t)); }); return; }
          for (var i = Math.ceil((from - seg.t0) / STEP - 1e-6); seg.t0 + i * STEP < to; i++) if (i >= 0) { var t = seg.t0 + i * STEP, n = stepAt(t); voice(way.ac, way.out, when(t), n, only ? aloneAt(n) : null); }
        },
        change: function () { read(); }
      });
      function begin(m, n) { mode = m; began = n; count = 0; done = ''; seg = { t0: 0, n0: n, dir: dir, before: null }; marks(); }
      function play() {
        if (P.on) {
          if (mode === 'scale' && view === 'hear' && count >= 12) done = 'That was ' + count + (dir > 0 ? ' steps up. Did it get any higher?' : ' steps down. Did it get any lower?');
          P.stop();
          return;
        }
        sctx.sound.ask(function () { begin('scale', only ? (dir > 0 ? ALONE.up : ALONE.down) : 0); P.start(); });
      }
      function pair() { sctx.sound.ask(function () { P.stop(); begin('pair', 0); P.start(); }); }
      function turn(d) {
        if (d === dir) return;
        dir = d;
        if (P.on && mode === 'scale') {
          var old = seg, was = old.before, i = Math.max(1, Math.ceil((P.ahead - old.t0) / STEP - 1e-6)), t = old.t0 + i * STEP, last = old.n0 + old.dir * (i - 1);
          seg = { t0: t, n0: last + d, dir: d, before: function (x) { return x < old.t0 - 1e-6 && was ? was(x) : old.n0 + old.dir * Math.max(0, Math.floor((x - old.t0) / STEP + 1e-6)); } };
          if (was) old.before = null;
        }
        done = ''; read();
      }

      /* ---------- The stair ---------- */
      var S = STAIR, nSteps = 2 * S.side + 3, box = new THREE.BoxGeometry(S.w, 9, S.deep), tone = new Float32Array(box.attributes.position.count * 3);
      box.translate(0, -4.5, 0);
      (function () {
        var nr = box.attributes.normal, side = pal.earSide.clone(), dark = pal.earSide.clone().multiplyScalar(0.72);
        for (var i = 0; i < nr.count; i++) (nr.getY(i) > 0.5 ? pal.earStep : Math.abs(nr.getX(i)) > 0.5 ? dark : side).toArray(tone, i * 3);
      })();
      box.setAttribute('color', new THREE.BufferAttribute(tone, 3));
      var stair = new THREE.InstancedMesh(box, flat({ vertexColors: true }), nSteps); stair.name = 'shepard-stair'; stair.frustumCulled = false;
      // each step fades into the dark with its distance: a veil over it, the gallery's own colour
      var veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false, uniforms: { c: { value: pal.gallery } },
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec2 p; void main(){ float a = max(smoothstep(1.7, 5.2, abs(p.x)), smoothstep(-0.9, -3.4, p.y)); gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}' }));
      veil.position.z = 3; veil.renderOrder = 5; veil.name = 'shepard-veil';
      var ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 20), flat({ color: pal.earBall })); ball.name = 'shepard-ball';
      sc.add(stair, veil, ball);

      /* ---------- The bars ---------- */
      var B = BARS, inside = new THREE.Group(); inside.position.x = B.x; sc.add(inside);
      function high(p) { return (p - HILL.mid) * B.tall; }
      var bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, B.thick, B.thick), flat({}), OCTAVES); bars.name = 'shepard-bars'; bars.frustumCulled = false;
      var lines = new THREE.InstancedMesh(new THREE.PlaneGeometry(B.line, 0.025), flat({ color: pal.earMark.clone().lerp(pal.gallery, 0.45) }), OCTAVES); lines.position.z = -0.3; lines.frustumCulled = false; lines.name = 'shepard-marks';
      inside.add(lines, bars);
      [-1, 1].forEach(function (s) {
        var pts = []; for (var i = 0; i <= 60; i++) { var p = i / 60 * OCTAVES; pts.push(new THREE.Vector3(s * (0.09 + B.wide / 2 * hill(p)), high(p), -0.2)); }
        inside.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: pal.earMark, transparent: true, opacity: 0.55, toneMapped: false, fog: false })));
      });
      function marks() { for (var i = 0; i < OCTAVES; i++) { o3.position.set(0, high(i + place(began)), 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); lines.setMatrixAt(i, o3.matrix); } lines.instanceMatrix.needsUpdate = true; }

      // where the picture is: a step, with the glide from the one before it over the last part of its time
      function shownAt() {
        var n = at(P.t), last = mode === 'pair' ? GAP : STEP, gone, k;
        if (!P.on) return { x: n, hop: 0 };
        if (mode === 'pair') { k = Math.min(1, Math.max(0, (P.t - (GAP - 0.6)) / 0.6)); if (sctx.reduced()) k = P.t >= GAP ? 1 : 0; return { x: began + 12 * k * k * (3 - 2 * k), hop: 0 }; }
        gone = ((P.t - seg.t0) % last + last) % last; k = sctx.reduced() ? 0 : Math.max(0, (gone / last - 0.6) / 0.4);
        return { x: n + (at(P.t - gone + last + 1e-4) - n) * k * k * (3 - 2 * k), hop: Math.sin(Math.PI * k) };
      }
      var shown = { x: 0, hop: 0 }, rest = 0;
      function draw() {
        if (P.on) { shown = shownAt(); rest = shown.x; } else shown = { x: rest = Math.round(rest), hop: 0 };
        var x = shown.x, i;
        for (i = 0; i < nSteps; i++) {
          var j = i - S.side - 1 - (x - Math.floor(x));
          o3.position.set(j * S.w, j * S.h - 0.3, 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); stair.setMatrixAt(i, o3.matrix);
        }
        stair.instanceMatrix.needsUpdate = true;
        ball.position.set(0, shown.hop * 0.42, 0.2);
        var c = x / 12 - Math.floor(x / 12), solo = only ? aloneAt(Math.round(x)) : null;
        for (i = 0; i < OCTAVES; i++) {
          var a = hill(i + c), lit = solo == null || i === solo;
          o3.position.set(0, high(i + c), 0); o3.scale.set(0.12 + B.wide * a, 1, 1); o3.updateMatrix(); bars.setMatrixAt(i, o3.matrix);
          bars.setColorAt(i, col.copy(pal.gallery).lerp(solo != null && lit ? pal.earOne : pal.earBar, lit ? 0.25 + 0.75 * Math.sqrt(a) : 0.16));
        }
        bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true;
      }

      /* ---------- The line, and the buttons ---------- */
      function words() {
        if (P.on) return mode === 'pair' ? 'A note, then the note 12 steps up.' : only ? 'One layer alone: it ' + (dir > 0 ? 'climbs' : 'sinks') + ', fades away, and the next begins.' : dir > 0 ? 'Every note is a step higher than the last.' : 'Every note is a step lower than the last.';
        return done || (view === 'hear' ? 'Press Play and listen for how high it gets.' : 'Wider bar: louder. Thin lines: where the bars began.');
      }
      function read() {
        if (!ui.read) return;
        var t = words();
        if (ui.read.textContent !== t) ui.read.textContent = t;
        ui.dirs.hidden = view !== 'hear'; ui.layers.hidden = ui.pair.hidden = view === 'hear';
        ui.up.setAttribute('aria-pressed', dir > 0 ? 'true' : 'false'); ui.down.setAttribute('aria-pressed', dir < 0 ? 'true' : 'false');
        ui.all.setAttribute('aria-pressed', only ? 'false' : 'true'); ui.one.setAttribute('aria-pressed', only ? 'true' : 'false');
      }
      function button(words_, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function pick(name, a, b) { var s = document.createElement('span'); s.className = 'segmented'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', name); s.appendChild(a); s.appendChild(b); return s; }
      function layers(one) { only = one; done = ''; read(); }
      marks(); draw();

      return {
        update: function (dt) {
          P.step(dt);
          if (P.on && mode === 'scale') count = Math.max(count, Math.floor(P.t / STEP + 1e-6) + 1);
          if (P.on && mode === 'pair' && P.t > GAP + NOTE + 0.35) { P.stop(); done = 'Not higher at all. That was the same sound, played twice.'; rest = began + 12; read(); }
          draw();
        },
        view: function (id) { if (id !== view) done = ''; view = id; read(); },
        controls: function (el) {
          P.controls(el, play);
          ui.dirs = pick('Direction', ui.up = button('Rising', '', function () { turn(1); }), ui.down = button('Falling', '', function () { turn(-1); }));
          ui.layers = pick('Layers', ui.all = button('All layers', '', function () { layers(false); }), ui.one = button('One layer', '', function () { layers(true); }));
          el.appendChild(ui.dirs); el.appendChild(ui.layers);
          ui.pair = button('12 steps apart', 'btn alt', pair); el.appendChild(ui.pair);
          ui.read = document.createElement('span'); ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status'); el.appendChild(ui.read);
          P.offLine(el);
          read();
        },
        key: function (code) { if (code === 'Space') { play(); return true; } return false; },
        leave: function () { P.gone(); ui = {}; only = false; dir = 1; rest = 0; begin('scale', 0); view = 'hear'; draw(); },
        // for scripted checks: its state, what a step is made of, and the sound itself on any audio context
        notes: notes, voice: voice,
        debug: function () { return { on: P.on, t: P.t, ahead: P.ahead, mode: mode, dir: dir, only: only, step: P.on ? at(P.t) : Math.round(rest), alone: only ? aloneAt(P.on ? at(P.t) : Math.round(rest)) : null, x: shown.x, hop: shown.hop, count: count, done: done, STEP: STEP, NOTE: NOTE, OCTAVES: OCTAVES, x0: BARS.x }; }
      };
    }
  });
})();
