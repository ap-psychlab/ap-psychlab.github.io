/* Exhibit: the point-light walker (Motion bay 1 west, a pedestal). Format: registry.js, EXHIBIT. Lights on a dark stage. Still,
   they're scattered dots; when thirteen of them move, someone is walking. After Gunnar Johansson (1973).
   - The lights are at the Traveler's joints (traveler.js, joints()): her head, shoulders, elbows, wrists, hips, knees and ankles, by the same
     stride that moves her own model, at a stroll (GO). She walks on the spot. No part of her ever hides a light.
   - One view, See it: level with her middle, through a far lens (FAR, the view's deep: registry.js, EXHIBIT views), so a light's size
     and place say nothing of how far off it is. It opens still, at one moment of the stride (POSE), with her lights among others
     that never move (OTHERS: scattered round her, some in close pairs as hers are), so that no one is to be seen. Once she has gone for a few seconds the others go
     out, and stay out; Show her puts them out too.
   - The first time (run()): once its card is read, it asks what the lights look like while nothing moves, and again once she has walked STRIDES strides
     (ASK; guide.js: a guide for each, as she walks in between). Then the others go out, the light comes up on her and the line says what she is (SHOW); then
     the explanation, and its controls.
   - Still and Walk (Space: still, and moving again). Still stops the stride where it is. A drag or ← → turns her.
   - Scramble: each light keeps its own motion exactly and is only moved to another place (SPOTS), so nothing joins up into a person; the light on her goes out, so that
     there's a person to look for. Put back undoes it.
   - Show her brings up the light on her, under the dots; Hide her takes it away. Until then she isn't drawn.
   - Under reduced motion the light and Scramble change at once. Her lights move only once the first question is answered or Walk is pressed.
   - The small model in the hall: a dark board with the lights on it, scrambled, one mesh.
   Colours: --art-walk-* (style.css). Where to change what: the first moment, POSE; the scrambled places, SPOTS; a light's size, DOT; the timing,
   TIME and SHOW; the questions, ASK; the view, MID, HALF, WIDE and UP. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.traveler) return;
  var D2R = Math.PI / 180, GO = 1.3;   // m/s: a stride a second (slower than she crosses the hall, by the same movements)
  var POSE = 2.75;                                         // the stride's phase as it opens (radians)
  var FAR = 2000, DEEP = 6, MID = 0.79, HALF = 1.13, WIDE = 1.12, UP = [0.2, 0.33];   // the lens: how far off and how much depth it keeps; the height it looks at; half of what it shows up and down, and at least across; how much higher it looks, so that she's clear of the line at the top, and on a tall stage
  var DOT = 0.034;                                         // a light's radius (m)
  var TIME = { move: 1, show: 0.7 };                       // seconds: the lights to other places, the light on her
  var STANDS = 5, STRIDES = 1.5, SHOW = { out: 2, her: 2.6, lit: 2, line: 3.4, end: 8 };   // the first time: seconds before the first question; strides before the second; then, in seconds from its answer: the others' fade, when the light on her begins, how long it takes, when the line comes, and when the explanation does
  var LOOKS = ['Just dots', 'A pattern', 'A person'];
  var ASK = [{ name: '1 / 2 · First look', ask: 'What do these lights look like?', choices: LOOKS }, { name: '2 / 2 · Another look', ask: 'And now?', choices: LOOKS }];
  var OTHERS = { n: 46, pairs: 7, wide: 2.35, apart: 0.105, stay: 2.6, out: 1.4 };   // the other lights: how many, how many are in pairs, how far to each side they go and how near one another (m); seconds she goes before they start to go out, and how long that takes
  var LOOP = 40;                                           // the moments of a stride that a light's middle is worked out from
  // where the lights stand when scrambled, in the order of M.traveler.JOINTS: across and up (m)
  var SPOTS = [[0.42, 0.36], [-0.5, 0.62], [0.12, 1.36], [-0.18, 0.2], [0.55, 1.02], [-0.42, 1.42], [0.2, 0.74], [-0.12, 1.08], [0.5, 1.42], [-0.52, 1.02], [0.16, 0.1], [-0.2, 0.62], [-0.56, 0.24]];

  M.exhibit({
    id: 'point-light-walker',
    title: 'Lights in the dark',
    fox: 'Little lights in the dark. They don’t look like much, until they move.',
    room: 'motion',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    terms: ['top-down-processing', 'bottom-up-processing'],
    ced: ['2.1.A.1', '2.1.B.4'],
    card: {
      start: { text: 'Look at the lights.' },
      why: 'Standing still, the lights were only dots. Moving, they kept the distances and the rhythm of a body, and you’ve watched people walk all your life. Using what you know to make sense of what you see is **top-down processing**.',
      more: 'Working from the dots themselves is **bottom-up processing**. It takes both. Scrambled, every light moves just as it did but starts somewhere else. Nothing fits a body, so the person is gone. The Swedish psychologist Gunnar Johansson showed this in 1973 with films of people in the dark, with only their joints lit.',
      then: { title: 'Scramble her', text: 'Press Scramble and look for the person. Then drag to turn her: walking toward you and away from you look nearly the same.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, MID, FAR], look: [0, MID, 0], fov: 2 * Math.atan(HALF / FAR) / D2R, hfov: 2 * Math.atan(WIDE / FAR) / D2R, deep: DEEP }
    ],

    // the small model: the lights on a dark board
    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, parts = [];
      function tint(g, c) { g = g.index ? g.toNonIndexed() : g; var n = g.attributes.position.count, a = new Float32Array(n * 3); for (var i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g); }
      tint(new THREE.BoxGeometry(0.46, 0.56, 0.03).translate(0, 0.3, 0), pal.walkStage.clone().lerp(pal.gallery, 0.4));
      tint(new THREE.BoxGeometry(0.3, 0.03, 0.12).translate(0, 0.015, 0), pal.walkStage.clone().lerp(pal.gallery, 0.8));
      SPOTS.forEach(function (p) { [-1, 1].forEach(function (s) { tint(new THREE.SphereGeometry(0.012, 10, 8).translate(p[0] * 0.33, 0.06 + p[1] * 0.32, s * 0.016), pal.walkLight); }); });
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshBasicMaterial({ vertexColors: true }));
      m.name = 'walker-model';
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, V3 = THREE.Vector3, N = SPOTS.length, o3 = new THREE.Object3D(), _p = new V3();
      sc.background = pal.walkStage.clone();
      function toward(v, to, dt, time) { return sctx.reduced() ? to : v < to ? Math.min(to, v + dt / time) : Math.max(to, v - dt / time); }   // evenly, a whole way in `time` seconds
      function smooth(k) { return k * k * (3 - 2 * k); }

      /* ---------- Her, and her colors as they are in the light ---------- */
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.25));
      var key = new THREE.DirectionalLight(pal.sun, 1.9); key.position.set(-2.5, 4, 5); sc.add(key);
      var her = M.traveler.create(THREE, pal), dims = [];
      her.root.traverse(function (o) {
        o.castShadow = false; if (!o.isMesh || dims.some(function (d) { return d.m === o.material; })) return;
        dims.push({ m: o.material, color: o.material.color.clone(), glow: o.material.emissive ? o.material.emissive.clone() : null });
      });
      her.root.visible = false; sc.add(her.root);

      /* ---------- The lights ---------- */
      // a soft-edged disc, always facing the camera, drawn over everything
      var tex = (function () {
        var c = document.createElement('canvas'), g = c.getContext('2d'), r; c.width = c.height = 128; r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.42, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
        var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      function lights(name, n, size, color, order) {
        var m = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: color, map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }), n);
        m.name = name; m.frustumCulled = false; m.renderOrder = order; sc.add(m); return m;
      }
      var dots = lights('walker-lights', N, DOT * 4.4, pal.walkLight, 6), others = lights('walker-others', OTHERS.n, DOT * 4.4, pal.walkLight, 6);

      /* ---------- Her stride ---------- */
      var how = 'still', face = 0, moved = 0, rest = 1, mixed = false, mix = 0, shown = false, lit = 0, ui = {};   // face: how far round she is turned (degrees; 0 to the right, then toward you); moved: seconds she has gone; rest: how much of the others' light is left
      var asking = false, begun = false, part = 0, t = 0;   // asking: the first time; begun: its card has been read; part: 0 standing, 1 the first question, 2 walking, 3 the second, 4 what is shown then; t: seconds into it
      var J = null, S = new Float32Array(3 * N), mean = new Float32Array(3 * N);
      function step(dt) { her.update(dt, GO, { walk: GO, run: 3 * GO, reduced: true }); J = her.joints(null, J); }
      // the middle of each light's way over a whole stride
      function middles() { var at = null; for (var k = 0; k < LOOP; k++) { at = her.joints(k / LOOP * 2 * Math.PI, at); for (var i = 0; i < 3 * N; i++) mean[i] += at[i] / LOOP; } }
      // a point of hers (from an array, at i) as she's turned, x and y in the picture
      function seen(a, i, out) { var r = (-90 - face) * D2R, x = a[i], z = a[i + 2]; return out.set(x * Math.cos(r) + z * Math.sin(r), a[i + 1], 0); }
      function put(m, j, x, y, s) { o3.position.set(x, y, 0); o3.scale.setScalar(s || 1); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); }
      function draw() {
        var k = smooth(mix), i;
        her.root.rotation.y = (-90 - face) * D2R; her.root.visible = lit > 0;
        if (lit > 0) dims.forEach(function (d) { d.m.color.copy(d.color).multiplyScalar(lit * lit); if (d.glow) d.m.emissive.copy(d.glow).multiplyScalar(lit * lit); });
        for (i = 0; i < N; i++) {
          seen(J, 3 * i, _p); var x = _p.x, y = _p.y;
          seen(mean, 3 * i, _p); S[3 * i] = x + (SPOTS[i][0] - _p.x) * k; S[3 * i + 1] = y + (SPOTS[i][1] - _p.y) * k; put(dots, i, S[3 * i], S[3 * i + 1]);
        }
        others.material.opacity = rest; others.visible = rest > 0;
        dots.instanceMatrix.needsUpdate = true;
      }
      function pose() {   // back to the first moment
        var ahead = (POSE - her.stride()) % (2 * Math.PI); if (ahead < 0) ahead += 2 * Math.PI;
        step(ahead * 1.3 / (2 * Math.PI * GO));
      }

      /* ---------- What is asked for ---------- */
      function go(h) { how = h; read(); }
      function tell() { sctx.announce(mixed ? 'Each light moves just as before, only from another place.' : shown ? 'The Traveler, with a light at each joint.' : 'The lights alone.'); }
      var guides = ASK.map(function (q, i) {
        return M.guide({ steps: [{ name: q.name, ask: q.ask, choices: q.choices, enter: function () {} }], say: sctx.announce,
          done: function () { sctx.rest(true); part = i ? 4 : 2; t = 0; if (!i) { go('walk'); ui.ask.replaceChild(guides[1].el, guides[0].el); guides[1].start(); } } });
      });
      function mode(on) { asking = on; ui.ask.hidden = !on; guides.forEach(function (g) { g.el.hidden = !on; }); ui.free.hidden = on; sctx.guide(on); }
      function run(dt) {
        if (!begun) { begun = true; sctx.rest(true); }
        var was = t; t += dt;
        if (part === 0 && t >= STANDS) { part = 1; sctx.rest(false); guides[0].next(); }
        else if (part === 2 && t >= STRIDES * 1.3 / GO) { part = 3; sctx.rest(false); guides[1].next(); }
        else if (part === 4) {
          rest = sctx.reduced() ? 0 : Math.max(0, 1 - t / SHOW.out);
          if (t >= SHOW.her) { shown = true; lit = sctx.reduced() ? 1 : Math.min(1, (t - SHOW.her) / SHOW.lit); }
          if (was < SHOW.line && t >= SHOW.line) sctx.line('Thirteen lights, on the joints of someone walking.');
          if (t >= SHOW.end) { mode(false); moved = 99; read(); sctx.finish(); }
        }
      }
      function read() {
        if (!ui.how) return;
        ui.how.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.how === how ? 'true' : 'false'); });
        ui.mix.textContent = mixed ? 'Put back' : 'Scramble'; ui.show.textContent = shown ? 'Hide her' : 'Show her';
      }
      function button(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = label; b.addEventListener('click', fn); return b; }
      middles(); pose(); draw();
      // the other lights, round hers as they stand at the start: more of them near the middle, none on another
      (function () {
        var all = [], rnd = sctx.rng, k = 0, x, y;
        for (var i = 0; i < N; i++) all.push([S[3 * i], S[3 * i + 1]]);
        function free(x, y, d) { return all.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > d; }); }
        for (var tries = 0; k < OTHERS.n && tries < 20000; tries++) {
          x = rnd() < 0.55 ? (rnd() + rnd() + rnd() - 1.5) * 1.1 : (rnd() * 2 - 1) * OTHERS.wide; y = -0.03 + rnd() * 1.66;
          if (!free(x, y, OTHERS.apart)) continue;
          put(others, k++, x, y); all.push([x, y]);
          if (k < 2 * OTHERS.pairs) { var a = (rnd() - 0.5) * 0.9, d = 0.045 + 0.03 * rnd(); put(others, k++, x + d * Math.cos(a), y + d * Math.sin(a)); all.push([x + d * Math.cos(a), y + d * Math.sin(a)]); }
        }
        others.instanceMatrix.needsUpdate = true;
      })();

      return {
        update: function (dt) {
          if (how !== 'still') { step(dt); moved += dt; }
          if (asking) run(dt);
          else {
            rest = toward(rest, moved > OTHERS.stay || shown ? 0 : rest, dt, OTHERS.out); if (shown) moved = 99;
            mix = toward(mix, mixed ? 1 : 0, dt, TIME.move); lit = toward(lit, shown ? 1 : 0, dt, TIME.show);
          }
          draw();
        },
        camera: function (id, out) { out.eye.y = out.look.y = MID + UP[out.aspect < 1 ? 1 : 0]; },
        controls: function (el) {
          var seg = document.createElement('span'); seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'The lights');
          ui.how = [['still', 'Still'], ['walk', 'Walk']].map(function (w) { var b = button(w[1], '', function () { go(w[0]); }); b.dataset.how = w[0]; seg.appendChild(b); return b; });
          ui.mix = button('', 'btn alt', function () { mixed = !mixed; if (mixed) shown = false; read(); tell(); });
          ui.show = button('', 'btn alt', function () { shown = !shown; read(); tell(); });
          ui.mix.style.minWidth = ui.show.style.minWidth = '8em';
          ui.free = document.createElement('div'); ui.free.className = 'view-free';
          [seg, ui.mix, ui.show].forEach(function (n) { ui.free.appendChild(n); });
          ui.ask = document.createElement('div'); ui.ask.appendChild(guides[0].el); guides[0].start();
          el.appendChild(ui.ask); el.appendChild(ui.free);
          begun = false; part = 0; t = 0;
          mode(!sctx.guided());
          read();
        },
        drag: function (dx) { if (!asking) face += dx * 0.45; },
        key: function (code) {
          if (asking) return false;
          if (code === 'Space') { go(how === 'still' ? 'walk' : 'still'); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { face += code === 'ArrowLeft' ? -15 : 15; return true; }
          return false;
        },
        leave: function () { ui = {}; how = 'still'; asking = begun = mixed = shown = false; part = t = 0; moved = 0; rest = 1; face = mix = lit = 0; pose(); draw(); },
        // for scripted checks: its state, and set() to put her at a phase and a turn
        set: function (phase, deg) { face = deg || 0; var d = (phase - her.stride()) % (2 * Math.PI); if (d < 0) d += 2 * Math.PI; step(d * 1.3 / (2 * Math.PI * GO)); draw(); },
        her: her,
        debug: function () { return { how: how, speed: GO, phase: her.stride(), face: face, mixed: mixed, mix: mix, shown: shown, lit: lit, others: rest, figure: her.root.visible, asking: asking, part: part, t: t, lights: Array.from(S), joints: Array.from(J), mean: Array.from(mean), names: M.traveler.JOINTS }; }
      };
    }
  });
})();
