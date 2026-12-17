/* Exhibit: Count the doves (inattentional blindness), a pedestal exhibit in the Attention
   gallery's left (south-west) nook. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Its title gives nothing away on purpose (the prompt and the directory show it).
   In its own space: a stone statue of the Traveler on a stepped plinth, in front of a plain
   wall. Press Start and birds fly in for about 23 seconds: white doves and dark crows land on
   the statue, and a few doves only swoop past. The job is to count the doves that land. Partway
   through, a penguin with an umbrella waddles in from the right behind the statue, stops
   beside it, turns to you and twirls its umbrella, then walks on and out (on screen for about
   12 seconds). Then: "How many doves landed?" and "Did you see anything else walk past?", and
   the answer to both. Show me the penguin (and the Watch again view) plays the same scene with a ring under the penguin.
   Why these choices: the count has to take real attention, or everyone sees the penguin, so the
   doves must be told from crows, some doves don't land, and landings overlap; the penguin is
   dark like the birds you're ignoring, umbrella and all (what you tune out is what hides it; a red umbrella was tried
   and stood out too much), on the ground and
   behind the statue, where no dove lands, so it never blocks the count; it's large, slow and in
   plain view, so missing it can't be blamed on the picture. Everything is the same on every
   visit (sctx.rng, seeded from the exhibit's id), so Watch again is exactly what you saw.
   It always waits for Start, so you've read the job first. Under reduced motion every flight
   and the penguin's walk take half as long again (SLOW) and wings beat more slowly.
   States: ready → running → count (the stepper) → odd (Yes / No) → done; replay from See it's
   Show me the penguin button or the Watch again view. debug() gives the state for the test script.
   Timing is the exhibit's own clock (advanced in update()), so it stops behind the placard. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RUN = 23, SLOW = 1.5;                        // seconds a run lasts; how much longer under reduced motion
  var LAND = 2.6, PASS = 3.4;                      // seconds a landing flight and a swoop past take
  var DOVES = 9, CROWS = 7, PASSES = 5;            // doves that land (the answer), crows that land, doves that only pass
  var PENGUIN = { at: 6.6, speed: 1.3, from: 7.2, stop: 1.55, wait: 2.0, z: -1.45 };   // when it comes on (s), m/s, its path
  var EYE = [0, 2.3, 11.5], LOOK = [0, 2.05, 0];
  var S = 1.7, TOP = 0.8;                          // the statue's scale and the plinth's top
  // where a bird can land: [x, y, z], on the statue, the plinth's two steps and the two posts
  var PERCH = [[0, TOP + 1.63 * S, 0], [-0.33, TOP + 1.31 * S, 0.02], [0.33, TOP + 1.31 * S, 0.02],
    [-0.62, TOP, 0.5], [0.05, TOP, 0.64], [0.62, TOP, 0.5], [-0.66, TOP, -0.05], [0.66, TOP, -0.05],
    [-1.0, 0.35, 0.92], [-0.45, 0.35, 1.0], [0.42, 0.35, 1.0], [1.0, 0.35, 0.88], [-1.02, 0.35, 0.2], [1.02, 0.35, 0.2],
    [-2.4, 1.5, 0.3], [2.4, 1.5, 0.3]];

  M.exhibit({
    id: 'inattentional-blindness',
    title: 'Count the doves',
    room: 'attention',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['inattentional-blindness', 'selective-attention'],
    ced: ['2.1.A.5.ii'],
    placard: {
      saw: 'You counted the doves landing on the statue while crows came and went. Partway through, a penguin with an umbrella waddled in behind the statue, stopped, turned to you, twirled its umbrella and walked on. Did you see it? Many people don’t, though it’s in plain view for about twelve seconds.',
      why: 'Attention is limited. When a job takes all of it (here, telling doves from crows and keeping count), your brain filters out most of what you aren’t looking for, even something big and strange. This is inattentional blindness: not seeing something in plain view because your attention is somewhere else.\n\nThe filtering itself is useful. It’s selective attention, the same thing that lets you follow one voice in a noisy room. The cost is that you can miss what you didn’t expect, and you don’t notice that you missed it. That’s why people are so sure they would have seen the penguin.',
      tryThis: 'Press Watch again and just watch: now the penguin is impossible to miss. Then try it on someone who hasn’t seen it. Tell them only to count the doves, and afterward ask what else they noticed.'
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: LOOK, fov: 34, hfov: 40 },
      { id: 'replay', label: 'Watch again', eye: [0, 2.6, 12.5], look: LOOK, fov: 36, hfov: 44 }
    ],

    build: function (ctx) {
      // the small model on the pedestal: a hooded stone figure on a block, with three birds on it
      var THREE = ctx.THREE, k = ctx.kit, pal = ctx.pal;
      function part(g, x, y, z) { g.translate(x, y, z); return g; }
      k.add(part(new THREE.BoxGeometry(0.3, 0.1, 0.3), 0, 0.05, 0), k.mat.stoneDark, { shadow: false });
      k.add(part(new THREE.CylinderGeometry(0.035, 0.085, 0.34, 12), 0, 0.27, 0), k.mat.stone, { shadow: false });
      k.add(part(new THREE.SphereGeometry(0.055, 12, 10), 0, 0.46, 0), k.mat.stone, { shadow: false });
      var dove = new THREE.MeshLambertMaterial({ color: pal.attnDove }), crow = new THREE.MeshLambertMaterial({ color: pal.attnCrow });
      [[0, 0.535, 0, dove], [-0.12, 0.125, 0.1, crow], [0.11, 0.125, 0.11, dove]].forEach(function (b) {
        var g = new THREE.SphereGeometry(0.03, 8, 6); g.scale(1, 0.85, 1.7); g.rotateY(b[0] * 6 + 0.5); g.translate(b[0], b[1], b[2]);
        k.add(g, b[3], { shadow: false });
      });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, rng = sctx.rng, V3 = THREE.Vector3;
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.15));
      var key = new THREE.DirectionalLight(pal.sun, 1.5); key.position.set(3, 7, 6); sc.add(key);
      function lam(c, o) { return new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})); }
      function mesh(g, m, x, y, z) { var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o; }

      /* ---------- The place: a floor, a plain wall, the plinth, the statue and two posts ---------- */
      var stone = lam(pal.stone), dark = lam(pal.stoneDark);
      var floor = mesh(new THREE.CircleGeometry(16, 48), lam(pal.floorB)); floor.rotation.x = -Math.PI / 2; sc.add(floor);
      sc.add(mesh(new THREE.BoxGeometry(26, 9, 0.5), lam(pal.attnWall), 0, 4.5, -4.6));
      sc.add(mesh(new THREE.BoxGeometry(2.3, 0.35, 2.3), dark, 0, 0.175, 0));
      sc.add(mesh(new THREE.BoxGeometry(1.55, TOP - 0.35, 1.55), stone, 0, 0.35 + (TOP - 0.35) / 2, 0));
      var statue = mesh(M.traveler.statue(THREE, pal), stone, 0, TOP, 0);
      statue.scale.setScalar(S); statue.rotation.y = Math.PI;   // facing you (+z)
      sc.add(statue);
      [-2.4, 2.4].forEach(function (x) {
        sc.add(mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.42, 10), stone, x, 0.71, 0.3));
        sc.add(mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.08, 10), dark, x, 1.46, 0.3));
      });

      /* ---------- Birds: one body and two wings each; forward is +z ---------- */
      var bodyGeo = (function () {
        var b = new THREE.SphereGeometry(0.11, 10, 8); b.scale(1, 0.85, 1.9);
        var h = new THREE.SphereGeometry(0.07, 8, 6); h.translate(0, 0.075, 0.2);
        var beak = new THREE.ConeGeometry(0.025, 0.08, 6); beak.rotateX(Math.PI / 2); beak.translate(0, 0.07, 0.3);
        var tail = new THREE.BoxGeometry(0.13, 0.02, 0.2); tail.translate(0, 0.01, -0.27);
        return THREE.mergeGeometries([b, h, beak, tail].map(function (g) { return g.toNonIndexed(); }));
      })();
      var wingGeo = new THREE.BufferGeometry();   // a wing reaching out along +x from its hinge
      wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.14, 0.44, 0, 0.02, 0.36, 0, -0.14, 0, 0, 0.14, 0.36, 0, -0.14, 0, 0, -0.13], 3));
      wingGeo.computeVertexNormals();
      var mats = { dove: [lam(pal.attnDove, { emissive: pal.attnDove.clone().multiplyScalar(0.18) }), lam(pal.attnDove, { side: THREE.DoubleSide, emissive: pal.attnDove.clone().multiplyScalar(0.18) })],
        crow: [lam(pal.attnCrow), lam(pal.attnCrow, { side: THREE.DoubleSide })] };
      function bird(kind) {
        var g = new THREE.Group(), wl = mesh(wingGeo, mats[kind][1], 0.05, 0.03, 0), wr = mesh(wingGeo, mats[kind][1], -0.05, 0.03, 0);
        wr.scale.x = -1;
        g.add(mesh(bodyGeo, mats[kind][0]), wl, wr);
        g.visible = false; sc.add(g);
        return { g: g, wl: wl, wr: wr, kind: kind };
      }

      /* ---------- The script of a run: who flies when, from where, to which perch (the same every visit) ---------- */
      var events = [], perches = PERCH.map(function (p, i) { return i; });
      for (var i = perches.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), sw = perches[i]; perches[i] = perches[j]; perches[j] = sw; }
      (function () {
        var list = [], n, t;
        for (n = 0; n < DOVES; n++) list.push({ kind: 'dove', land: true });
        for (n = 0; n < CROWS; n++) list.push({ kind: 'crow', land: true });
        for (n = 0; n < PASSES; n++) list.push({ kind: 'dove', land: false });
        for (n = list.length - 1; n > 0; n--) { var q = Math.floor(rng() * (n + 1)), x = list[n]; list[n] = list[q]; list[q] = x; }
        var span = RUN - LAND - 1.4, p = 0;
        list.forEach(function (e, idx) {
          t = 0.6 + span * idx / (list.length - 1) + (rng() - 0.5) * 0.5;
          var side = rng() < 0.5 ? -1 : 1, from = new V3(side * (9.5 + rng() * 2), 4.5 + rng() * 3.5, -1.5 + rng() * 4.5), to, c1, c2;
          if (e.land) {
            var pt = PERCH[perches[p++]];
            to = new V3(pt[0], pt[1] + 0.095, pt[2]);
            c1 = from.clone().lerp(to, 0.45).add(new V3(0, 1.2 - rng() * 2.4, 1.5 * rng()));
            c2 = to.clone().add(new V3(side * (1.2 + rng()), 0.9 + rng() * 0.6, 0.5 + rng() * 0.6));
          } else {
            to = new V3(-side * (10 + rng() * 2), 4 + rng() * 3, -1 + rng() * 4);
            c1 = new V3(side * 2.5, 2.6 + rng() * 1.6, 1.2 + rng() * 1.5); c2 = new V3(-side * 2.5, 2.4 + rng() * 1.8, 1.2 + rng() * 1.5);
          }
          events.push({ t: Math.max(0.3, t), kind: e.kind, land: e.land, from: from, c1: c1, c2: c2, to: to, yaw: (rng() - 0.5) * 1.6, bird: bird(e.kind) });
        });
        events.sort(function (a, b) { return a.t - b.t; });
      })();

      /* ---------- The penguin with its umbrella (forward is +z) ---------- */
      var penguin = new THREE.Group(), brolly = new THREE.Group();
      (function () {
        function ball(r, sx, sy, sz, x, y, z) { var g = new THREE.SphereGeometry(r, 16, 12); g.scale(sx, sy, sz); g.translate(x, y, z); return g.toNonIndexed(); }
        var beak = new THREE.ConeGeometry(0.06, 0.17, 8); beak.rotateX(Math.PI / 2); beak.translate(0, 1.13, 0.25);
        penguin.add(mesh(THREE.mergeGeometries([ball(0.34, 1, 1.5, 0.92, 0, 0.6, 0), ball(0.2, 1, 1, 1, 0, 1.17, 0.02), ball(0.09, 0.45, 1.9, 1, -0.36, 0.66, 0), ball(0.09, 0.45, 1.9, 1, 0.36, 0.72, 0.03)]), lam(pal.attnPenguin)));
        penguin.add(mesh(THREE.mergeGeometries([ball(0.27, 0.86, 1.32, 0.5, 0, 0.56, 0.2), ball(0.035, 1, 1, 0.6, -0.08, 1.21, 0.175), ball(0.035, 1, 1, 0.6, 0.08, 1.21, 0.175)]), lam(pal.attnBelly)));
        penguin.add(mesh(THREE.mergeGeometries([beak.toNonIndexed(), ball(0.1, 1, 0.35, 1.5, -0.14, 0.04, 0.1), ball(0.1, 1, 0.35, 1.5, 0.14, 0.04, 0.1)]), lam(pal.attnBeak)));
        var stick = new THREE.CylinderGeometry(0.014, 0.014, 1.05, 6); stick.translate(0, 0.52, 0);
        var canopy = new THREE.ConeGeometry(0.62, 0.28, 10, 1, true); canopy.translate(0, 1.12, 0);
        brolly.add(mesh(stick, lam(pal.stoneDark)), mesh(canopy, lam(pal.attnUmbrella, { side: THREE.DoubleSide, flatShading: true })));
        brolly.position.set(0.37, 0.86, 0.06);
        penguin.add(brolly);
        penguin.visible = false; sc.add(penguin);
      })();
      var halo = mesh(new THREE.RingGeometry(0.62, 0.78, 40), new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      halo.rotation.x = -Math.PI / 2; halo.visible = false; sc.add(halo);

      /* ---------- A run ---------- */
      var state = 'ready', t = 0, guess = 0, saw = null, showHalo = false, landed = 0, seenX = [9, -9], ui = { el: null }, slow = 1;
      var _p = new V3(), _q = new V3();
      function bez(e, s, out) {
        var a = 1 - s;
        return out.set(0, 0, 0).addScaledVector(e.from, a * a * a).addScaledVector(e.c1, 3 * a * a * s).addScaledVector(e.c2, 3 * a * s * s).addScaledVector(e.to, s * s * s);
      }
      function pose(clock) {   // everything as it is `clock` seconds into a run
        landed = 0;
        events.forEach(function (e) {
          var b = e.bird, dur = (e.land ? LAND : PASS) * slow, u = (clock - e.t * slow) / dur;
          if (u <= 0 || (!e.land && u >= 1)) { b.g.visible = false; return; }
          b.g.visible = true;
          if (u >= 1) {   // perched: wings folded, a slow breath
            b.g.position.copy(e.to); b.g.rotation.set(0, e.yaw, 0);
            b.wl.rotation.z = -1.25; b.wr.rotation.z = 1.25; b.wl.scale.set(0.55, 1, 1); b.wr.scale.set(-0.55, 1, 1);
            if (e.kind === 'dove') landed++;
            return;
          }
          var s = e.land ? u * (2 - u) : u;   // a landing slows as it comes in
          bez(e, s, _p); bez(e, Math.min(1, s + 0.02), _q);
          b.g.position.copy(_p);
          if (_q.distanceToSquared(_p) > 1e-8) b.g.lookAt(_q);
          var flare = e.land ? Math.max(0, (u - 0.82) / 0.18) : 0, beat = Math.sin((clock - e.t * slow) * (slow > 1 ? 16 : 27) + e.yaw * 9);
          if (flare) b.g.rotateX(-0.6 * flare);   // tipped back, wings wide, as it settles
          var w = 0.15 + beat * (0.85 - 0.3 * flare);
          b.wl.rotation.z = w; b.wr.rotation.z = -w; b.wl.scale.set(1, 1, 1); b.wr.scale.set(-1, 1, 1);
        });
        // the penguin: in from the right, a stop beside the statue to turn and twirl, then on and out
        var P = PENGUIN, pt = clock / slow - P.at, walk1 = (P.from - P.stop) / P.speed, x, turn = 0, twirl = 0;
        if (pt < 0) x = null;
        else if (pt < walk1) x = P.from - pt * P.speed;
        else if (pt < walk1 + P.wait) { x = P.stop; var h = (pt - walk1) / P.wait; turn = Math.min(1, h / 0.22, (1 - h) / 0.22); twirl = Math.max(0, Math.min(1, (h - 0.2) / 0.6)); }
        else x = P.stop - (pt - walk1 - P.wait) * P.speed;
        penguin.visible = x != null && x > -P.from;
        if (penguin.visible) {
          var step = turn ? 0 : Math.sin(pt * 7.5);
          penguin.position.set(x, Math.abs(step) * 0.03, P.z);
          penguin.rotation.set(0, -Math.PI / 2 * (1 - turn * turn * (3 - 2 * turn)), step * 0.11);
          brolly.rotation.set(0, twirl * Math.PI * 4, -0.12 - 0.35 * Math.sin(Math.PI * twirl));
          seenX[0] = Math.min(seenX[0], x); seenX[1] = Math.max(seenX[1], x);
        }
        halo.visible = penguin.visible && showHalo;
        if (halo.visible) halo.position.set(penguin.position.x, 0.03, P.z);
      }
      function begin(next, withHalo) {
        slow = sctx.reduced() ? SLOW : 1;
        state = next; t = 0; showHalo = withHalo; seenX = [9, -9];
        pose(0); draw();
      }
      function reset() { state = 'ready'; t = 0; guess = 0; saw = null; showHalo = false; slow = 1; pose(0); draw(); }

      /* ---------- Its controls: a line of words and the buttons for the state it's in ---------- */
      function button(text, cls, fn, label) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; b.className = cls;
        if (label) b.setAttribute('aria-label', label);
        b.addEventListener('click', fn);
        return b;
      }
      function draw() {
        var el = ui.el;
        if (!el) return;
        el.textContent = '';
        var line = document.createElement('span'), kids = [line];
        line.className = 'view-read'; line.setAttribute('role', 'status');
        if (state === 'ready') {
          line.textContent = 'Count the white doves that land on the statue. Ignore the crows.';
          kids.push(button('Start', 'btn', function () { begin('running', false); }));
        } else if (state === 'running') {
          line.textContent = 'Count the doves that land.';
          kids.push(button('Start over', 'btn ghost', reset));
        } else if (state === 'count') {
          line.textContent = 'How many doves landed?';
          var num = document.createElement('span');
          num.className = 'view-read attn-num'; num.textContent = guess;
          kids.push(button('−', 'btn alt', function () { guess = Math.max(0, guess - 1); num.textContent = guess; }, 'One fewer'), num,
            button('+', 'btn alt', function () { guess = Math.min(30, guess + 1); num.textContent = guess; }, 'One more'),
            button('Done', 'btn', function () { state = 'odd'; draw(); }));
        } else if (state === 'odd') {
          line.textContent = 'Did you see anything else walk past the statue?';
          kids.push(button('Yes', 'btn alt', function () { saw = true; state = 'done'; draw(); }), button('No', 'btn alt', function () { saw = false; state = 'done'; draw(); }));
        } else if (state === 'done') {
          line.textContent = DOVES + ' doves landed; you counted ' + guess + '. A penguin with an umbrella walked past behind the statue. ' +
            (saw ? 'You saw it: many people don’t.' : 'You missed it, as many people do.');
          kids.push(button('Show me the penguin', 'btn', function () { begin('replay', true); }), button('Try again', 'btn ghost', reset));
        } else {
          line.textContent = 'Watch for the penguin, in from the right.';
          kids.push(button('Start over', 'btn ghost', reset));
        }
        kids.forEach(function (n) { el.appendChild(n); });
      }
      pose(0);

      return {
        update: function (dt) {
          if (state !== 'running' && state !== 'replay') return;
          t += dt;
          pose(t);
          if (t >= RUN * slow) {
            if (state === 'running') { state = 'count'; guess = 0; } else state = saw == null ? 'ready' : 'done';
            draw();
          }
        },
        view: function (id) {
          if (id === 'replay') begin('replay', true);
          else if (state === 'replay') { state = saw == null ? 'ready' : 'done'; t = 0; showHalo = false; pose(0); draw(); }
        },
        controls: function (el) { ui.el = el; draw(); },
        key: function (code) {
          if (code === 'Space' && state === 'ready') { begin('running', false); return true; }
          return false;
        },
        leave: function () { ui.el = null; reset(); },
        debug: function () {
          return { state: state, t: +t.toFixed(2), run: RUN * slow, doves: DOVES, landed: landed, guess: guess, saw: saw, slow: slow,
            penguin: penguin.visible ? +penguin.position.x.toFixed(2) : null, penguinFrom: seenX[1] < seenX[0] ? null : [+seenX[1].toFixed(2), +seenX[0].toFixed(2)], halo: halo.visible,
            flying: events.filter(function (e) { return e.bird.g.visible; }).length, birds: events.length };
        }
      };
    }
  });
})();
