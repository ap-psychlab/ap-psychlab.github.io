/* Exhibit: the point-light walker (Motion bay 1 west, a pedestal). Format: registry.js, EXHIBIT. Lights on a dark stage. Still,
   they're scattered dots; when thirteen of them move, someone is walking. After Gunnar Johansson (1973).
   - The lights are at the Traveler's joints (traveler.js, joints()): her head, shoulders, elbows, wrists, hips, knees and ankles, by the same
     stride that moves her own model, at a stroll and at an easy run (GO). She walks on the spot. No part of her ever hides a light.
   - See it: level with her middle, through a far lens (FAR, the view's deep: registry.js, EXHIBIT views), so a light's size
     and place say nothing of how far off it is. It opens still, at one moment of the stride (POSE), with her lights among others
     that never move (OTHERS: scattered round her, some in close pairs as hers are), so that no one is to be seen. Once she has gone for a few seconds the others go
     out, and stay out; Show her puts them out too.
   - Still, Walk and Run (Space: still, and moving again). Still stops the stride where it is.
   - Turn: a quarter turn to her left as she goes: across, toward you, back across, away. A drag or ← → turns her by hand.
   - Scramble: each light keeps its own motion exactly and is only moved to another place (SPOTS), so nothing joins up into a person. Put back undoes it.
   - Show her brings up the light on her, under the dots; Hide her takes it away. Until then she isn't drawn.
   - Look inside: her with the lights on, and the way each light goes in one stride, dotted. Side by side puts it beside See it.
     Scramble changes nothing there.
   - Under reduced motion nothing moves until Walk or Run is pressed, and turns, the light and Scramble change at once.
   - Her figure is made once and drawn twice: See it's copy shares its shapes and has materials of its own, so that its light can fade.
   - The small model in the hall: a dark board with the lights on it, scrambled, one mesh.
   Colours: --art-walk-* (style.css). Where to change what: the first moment, POSE; the scrambled places, SPOTS; a light's size, DOT; the timing,
   TIME; the views, MID, HALF and WIDE; the words, words(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.traveler) return;
  var D2R = Math.PI / 180, GO = { walk: 1.3, run: 3.4 };   // m/s: a stride a second at a walk, and one in 0.6 s at a run (slower than she crosses the hall, by the same movements)
  var POSE = 2.75;                                         // the stride's phase as it opens (radians)
  var FAR = 2000, DEEP = 6, MID = 0.79, HALF = 1.13, WIDE = 1.12;   // the lens: how far off and how much depth it keeps; the height it looks at; half of what it shows up and down, and at least across
  var DOT = 0.034;                                         // a light's radius (m)
  var TIME = { gait: 0.6, turn: 1.6, move: 1, show: 0.7 }; // seconds: from walk to run, a quarter turn, the lights to other places, the light on her
  var OTHERS = { n: 46, pairs: 7, wide: 2.35, apart: 0.105, stay: 2.6, out: 1.4 };   // the other lights: how many, how many are in pairs, how far to each side they go and how near one another (m); seconds she goes before they start to go out, and how long that takes
  var X = 40, LOOP = 40;                                   // where Look inside stands; the dots each light's way is drawn with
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
    placard: {
      saw: 'While nothing moved, the lights were just dots. Once thirteen of them moved, you probably saw someone walking, almost at once. Scrambled, the very same motions looked like nothing in particular.',
      why: 'Each light by itself only swings or bobs. But together they move the way a body does: a knee and an ankle stay the same distance apart, and the legs take turns. Your brain picks that up so fast that you see a person, not dots. When the lights stand still, there’s very little to go on.\n\nWorking from the dots themselves is bottom-up processing. What you know from a lifetime of watching people walk is top-down processing. It takes both. Scrambled, every light moves just as it did, but each one starts somewhere else. Nothing fits a body, so the person is gone.\n\nThe Swedish psychologist Gunnar Johansson showed this in 1973 with films of people in the dark, with only their joints lit. Later studies found that such lights alone can often tell you more, such as whether you know the person.',
      tryThis: 'Look for a while before you press Walk: is anyone there? The lights that never move go out after a moment. Press Still then, and see whether the person stays, now that you know. Turn her a few times. When she comes toward you or goes away, the dots look nearly the same, so it’s hard to say which. Then press Scramble, and look for a person. With a class, show it still first and ask what it is.'
    },
    hint: { keys: 'Space stops the lights and starts them again. The left and right arrow keys, or a drag, turn her.' },
    views: [
      { id: 'see', label: 'See it', eye: [0, MID, FAR], look: [0, MID, 0], fov: 2 * Math.atan(HALF / FAR) / D2R, hfov: 2 * Math.atan(WIDE / FAR) / D2R, deep: DEEP },
      { id: 'inside', label: 'Look inside', eye: [X, MID, FAR], look: [X, MID, 0], fov: 2 * Math.atan(HALF / FAR) / D2R, hfov: 2 * Math.atan(WIDE / FAR) / D2R, deep: DEEP },
      { id: 'both', label: 'Side by side', split: ['see', 'inside'] }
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

      /* ---------- Her, twice: in Look inside, and in See it with materials that can be dark ---------- */
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.25));
      var key = new THREE.DirectionalLight(pal.sun, 1.9); key.position.set(-2.5, 4, 5); sc.add(key);
      var her = M.traveler.create(THREE, pal), inside = new THREE.Group(); inside.position.x = X; inside.add(her.root); sc.add(inside);
      var copy = her.root.clone(true), pairs = [], dims = [], made = new Map();
      (function pair(a, b) {
        pairs.push([a, b]); b.castShadow = false; a.castShadow = false;
        if (a.isMesh) {
          b.geometry = a.geometry;
          if (!made.has(a.material)) {
            var m = a.material.clone(); m.onBeforeCompile = a.material.onBeforeCompile; m.customProgramCacheKey = a.material.customProgramCacheKey; made.set(a.material, m);
            dims.push({ m: m, color: m.color.clone(), glow: m.emissive ? m.emissive.clone() : null });
          }
          b.material = made.get(a.material);
        }
        a.children.forEach(function (c, i) { pair(c, b.children[i]); });
      })(her.root, copy);
      copy.visible = false; sc.add(copy);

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
      var ways = lights('walker-ways', N * LOOP, 0.026, pal.walkPath, 5), dots = lights('walker-lights', N, DOT * 4.4, pal.walkLight, 6), dotsIn = lights('walker-lights-inside', N, DOT * 4.4, pal.walkLight, 7), others = lights('walker-others', OTHERS.n, DOT * 4.4, pal.walkLight, 6);
      ways.material.opacity = 0.75;

      /* ---------- Her stride ---------- */
      var how = 'still', last = 'walk', speed = GO.walk, facing = 0, face = 0, from = 0, turned = 1, moved = 0, rest = 1, mixed = false, mix = 0, shown = false, lit = 0, ui = {}, asked = false;   // facing: how far round she has been turned (degrees; 0 to the right, then toward you); face: as drawn
      var J = null, S = new Float32Array(3 * N), mean = new Float32Array(3 * N), loops = [], loopRun = -1;
      function step(dt) { her.update(dt, speed, { walk: GO.walk, run: GO.run, reduced: true }); J = her.joints(null, J); }
      // the way of each light over a whole stride at this speed, and its middle
      function paths() {
        if (loopRun === speed) return;
        loopRun = speed; mean.fill(0);
        for (var k = 0; k < LOOP; k++) { loops[k] = her.joints(k / LOOP * 2 * Math.PI, loops[k]); for (var i = 0; i < 3 * N; i++) mean[i] += loops[k][i] / LOOP; }
      }
      // a point of hers (from an array, at i) as she's turned, x and y in the picture
      function seen(a, i, out) { var r = (-90 - face) * D2R, x = a[i], z = a[i + 2]; return out.set(x * Math.cos(r) + z * Math.sin(r), a[i + 1], 0); }
      function put(m, j, x, y, s) { o3.position.set(x, y, 0); o3.scale.setScalar(s || 1); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); }
      function draw() {
        var r = (-90 - face) * D2R, k = smooth(mix), i, j;
        her.root.rotation.y = r; her.root.updateMatrixWorld(true);
        copy.visible = lit > 0;
        if (copy.visible) {
          pairs.forEach(function (p) { p[1].position.copy(p[0].position); p[1].quaternion.copy(p[0].quaternion); p[1].scale.copy(p[0].scale); });
          dims.forEach(function (d) { d.m.color.copy(d.color).multiplyScalar(lit * lit); if (d.glow) d.m.emissive.copy(d.glow).multiplyScalar(lit * lit); });
        }
        paths();
        for (i = 0; i < N; i++) {
          seen(J, 3 * i, _p); var x = _p.x, y = _p.y;
          put(dotsIn, i, X + x, y);
          seen(mean, 3 * i, _p); put(dots, i, x + (SPOTS[i][0] - _p.x) * k, y + (SPOTS[i][1] - _p.y) * k);
          S[3 * i] = x + (SPOTS[i][0] - _p.x) * k; S[3 * i + 1] = y + (SPOTS[i][1] - _p.y) * k;
          for (j = 0; j < LOOP; j++) { seen(loops[j], 3 * i, _p); put(ways, i * LOOP + j, X + _p.x, _p.y); }
        }
        others.material.opacity = rest; others.visible = rest > 0;
        [ways, dots, dotsIn].forEach(function (m) { m.instanceMatrix.needsUpdate = true; });
      }
      function pose() {   // back to the first moment, at a walk
        var ahead = (POSE - her.stride()) % (2 * Math.PI); if (ahead < 0) ahead += 2 * Math.PI;
        speed = GO.walk; step(ahead * 1.3 / (2 * Math.PI * GO.walk));
      }

      /* ---------- What is asked for ---------- */
      function go(h) { how = h; if (h !== 'still') { last = h; asked = true; if (sctx.reduced()) speed = GO[h]; } read(); }
      function turn(to) { facing = to; from = face; turned = sctx.reduced() ? 1 : 0; if (turned) face = facing; read(); }
      function words() {
        if (mixed) return how === 'still' ? 'The same lights, moved to other places.' : 'Each light moves just as before, only from another place.';
        if (shown) return 'The Traveler, with a light at each joint.';
        if (!asked) return 'Lights in the dark. Is anyone there?';
        return how === 'still' ? 'Still again. Can you still see someone?' : how === 'walk' ? 'Do you see someone walking?' : 'Do you see someone running?';
      }
      function read() {
        if (!ui.read) return;
        var w = words(); if (ui.read.textContent !== w) ui.read.textContent = w;
        ui.how.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.how === how ? 'true' : 'false'); });
        ui.mix.textContent = mixed ? 'Put back' : 'Scramble'; ui.show.textContent = shown ? 'Hide her' : 'Show her';
      }
      function button(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = label; b.addEventListener('click', fn); return b; }
      pose(); draw();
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
          if (how !== 'still') {
            if (speed !== GO[how]) speed = toward((speed - GO.walk) / (GO.run - GO.walk), how === 'run' ? 1 : 0, dt, TIME.gait) * (GO.run - GO.walk) + GO.walk;
            step(dt); moved += dt;
          }
          rest = toward(rest, moved > OTHERS.stay || shown ? 0 : rest, dt, OTHERS.out); if (shown) moved = 99;
          if (turned < 1) { turned = toward(turned, 1, dt, TIME.turn); face = from + (facing - from) * smooth(turned); }
          mix = toward(mix, mixed ? 1 : 0, dt, TIME.move); lit = toward(lit, shown ? 1 : 0, dt, TIME.show);
          draw();
        },
        controls: function (el) {
          var seg = document.createElement('span'); seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'The lights');
          ui.how = [['still', 'Still'], ['walk', 'Walk'], ['run', 'Run']].map(function (w) { var b = button(w[1], '', function () { go(w[0]); }); b.dataset.how = w[0]; seg.appendChild(b); return b; });
          el.appendChild(seg);
          el.appendChild(button('Turn', 'btn alt', function () { turn((Math.round(facing / 90) + 1) * 90); }));
          el.appendChild(ui.mix = button('', 'btn alt', function () { mixed = !mixed; read(); }));
          el.appendChild(ui.show = button('', 'btn alt', function () { shown = !shown; read(); }));
          ui.read = document.createElement('span'); ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status'); el.appendChild(ui.read);
          read();
        },
        drag: function (dx) { facing = face = face + dx * 0.45; turned = 1; },
        key: function (code) {
          if (code === 'Space') { go(how === 'still' ? last : 'still'); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { facing = face = face + (code === 'ArrowLeft' ? -15 : 15); turned = 1; return true; }
          return false;
        },
        leave: function () { ui = {}; how = 'still'; last = 'walk'; asked = mixed = shown = false; moved = 0; rest = 1; facing = face = from = 0; turned = 1; mix = lit = 0; pose(); draw(); },
        // for scripted checks: its state, and set() to put her at a phase and a turn
        set: function (phase, deg) { facing = face = deg || 0; turned = 1; var d = (phase - her.stride()) % (2 * Math.PI); if (d < 0) d += 2 * Math.PI; step(d * (1.3 + 0.7 * (speed - GO.walk) / (GO.run - GO.walk)) / (2 * Math.PI * speed)); draw(); },
        her: her,
        debug: function () { return { how: how, speed: speed, phase: her.stride(), facing: facing, face: face, mixed: mixed, mix: mix, shown: shown, lit: lit, others: rest, figure: copy.visible, lights: Array.from(S), joints: Array.from(J), mean: Array.from(mean), names: M.traveler.JOINTS, X: X }; }
      };
    }
  });
})();
