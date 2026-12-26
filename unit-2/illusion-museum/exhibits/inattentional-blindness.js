/* Exhibit: Count the doves (inattentional blindness), a pedestal exhibit in the Attention
   gallery's left (south-west) nook. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   In its own space: a stone statue of the Traveler on a stepped plinth, in front of a plain
   wall. Press Start and birds fly in for RUN seconds: white doves and dark crows land on the
   statue, stay a few seconds and fly off again, while other doves and crows only swoop past.
   The job is to count every dove landing. Partway through, a penguin walks straight across
   behind the statue, right to left, at a steady pace. Then: "How many times did a dove land?"
   and "Did you see anything else walk past the statue?", and the answer to both. Show me the
   penguin (and the Watch again view) plays the same scene with a ring under the penguin.
   How it works:
   - The count takes real attention, or everyone would see the penguin: doves must be told from
     crows, some of each never land, and every bird that lands leaves again (but the last few): the
     statue never shows the count, and a landing has to be caught as it happens, often while another
     bird takes off beside it.
   - The penguin does nothing to be noticed: no stop, no turn, nothing carried. It simply walks across. It's dark like the
     birds you're ignoring (what you tune out is what hides it), on the ground and behind the statue, where no bird lands, so
     it never blocks the count; it's large, slow and in plain view. It starts and ends beyond the edges of the widest screen
     (PENGUIN.from).
   - Everything is the same on every visit (sctx.rng, seeded from the exhibit's id), so Watch
     again is exactly what you saw. The script of a run is worked out once (plan()): who flies
     when, to which perch (one that's free), how long it stays, and its way out.
   It always waits for Start, so you've read the job first. Under reduced motion the whole run
   takes half as long again (SLOW) and wings beat more slowly.
   States: ready → running → count (the stepper) → odd (Yes / No) → done; replay from See it's
   Show me the penguin button or the Watch again view. debug() gives the state and the script for scripted checks. Timing is
   the exhibit's own clock (advanced in update()), so it stops behind the placard.
   Where to change what: how many birds and how long, RUN, DOVES, CROWS, PASSES, CROW_PASSES;
   how long a bird stays, STAY; the penguin's walk, PENGUIN (at: when it comes on; it's level
   with the statue from / speed seconds later). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RUN = 28, SLOW = 1.5;                        // seconds a run lasts; how much longer under reduced motion
  var LAND = 2.4, OFF = 2.2, PASS = 3.4;           // seconds a flight in, a flight out and a swoop past take
  var STAY = [1.3, 4.6];                           // seconds a bird stays where it landed
  var DOVES = 11, CROWS = 10;                      // landings: doves (the answer) and crows
  var PASSES = 8, CROW_PASSES = 4;                 // birds that only swoop past
  var PENGUIN = { at: 6.8, speed: 1.5, from: 11.2, z: -1.45 };   // when it comes on (s), m/s, how far out it starts and ends, how far behind the statue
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
    fox: 'Someone needs to count the doves. Could it be you?',
    room: 'attention',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['inattentional-blindness', 'selective-attention'],
    ced: ['2.1.A.5.ii'],
    placard: {
      saw: 'You counted each dove that landed while crows came and went, other birds swooped past, and the birds on the statue kept flying off again. Partway through, a penguin walked straight across behind the statue, from one side to the other. Did you see it? Many people don’t, though it’s in plain view the whole way across.',
      why: 'Attention is limited. When a job takes all of it (here, telling doves from crows and catching each landing), your brain filters out most of what you aren’t looking for, even something big and strange. This is inattentional blindness: not seeing something in plain view because your attention is somewhere else.\n\nThe filtering itself is useful. It’s selective attention, the same thing that lets you follow one voice in a noisy room. The cost is that you can miss what you didn’t expect, and you don’t notice that you missed it. That’s why people are so sure they would have seen the penguin.',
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

      /* ---------- The script of a run: who flies when, from where, to which perch, how long it stays and its way
         out (the same every visit). Times are in the run's own seconds (a slowed run stretches them all) ---------- */
      var events = [];
      (function plan() {
        // each kind of flight is spread over the whole run (its nth comes somewhere in the nth share of it), so doves keep
        // landing from start to end and are never without crows and birds swooping past
        var list = [];
        function some(count, kind, land) { for (var n = 0; n < count; n++) list.push({ kind: kind, land: land, key: (n + rng()) / count }); }
        some(DOVES, 'dove', true); some(CROWS, 'crow', true); some(PASSES, 'dove', false); some(CROW_PASSES, 'crow', false);
        list.sort(function (a, b) { return a.key - b.key; });
        var span = RUN - LAND - 1.6, free = PERCH.map(function () { return 0; });   // when each perch is next free
        list.forEach(function (e, idx) {
          var t = Math.max(0.3, 0.6 + span * idx / (list.length - 1) + (rng() - 0.5) * 0.7);
          var side = rng() < 0.5 ? -1 : 1, from = new V3(side * (10.5 + rng() * 2), 4.5 + rng() * 3.5, -1.5 + rng() * 4.5);
          var ev = { t: t, kind: e.kind, land: e.land, from: from, yaw: (rng() - 0.5) * 1.6, up: null, bird: bird(e.kind) };
          if (e.land) {
            // a perch nobody is on, or heading for, when this bird sets out (there always is one: at most half are taken)
            var open = [], i;
            for (i = 0; i < PERCH.length; i++) if (free[i] <= t) open.push(i);
            var pi = open[Math.floor(rng() * open.length)], pt = PERCH[pi];
            ev.perch = pi;
            ev.to = new V3(pt[0], pt[1] + 0.095, pt[2]);
            ev.c1 = from.clone().lerp(ev.to, 0.45).add(new V3(0, 1.2 - rng() * 2.4, 1.5 * rng()));
            ev.c2 = ev.to.clone().add(new V3(side * (1.2 + rng()), 0.9 + rng() * 0.6, 0.5 + rng() * 0.6));
            // it stays a few seconds, then flies off to either side; one that would still be leaving at the end stays put
            var up = t + LAND + STAY[0] + rng() * (STAY[1] - STAY[0]), oside = rng() < 0.5 ? -1 : 1;
            ev.out = new V3(oside * (10.5 + rng() * 2), 5 + rng() * 3.5, -1 + rng() * 4);
            ev.d1 = ev.to.clone().add(new V3(oside * (0.5 + rng() * 0.8), 1.1 + rng() * 0.7, 0.5 + rng() * 0.7));
            ev.d2 = ev.to.clone().lerp(ev.out, 0.55).add(new V3(0, 1.4 - rng() * 1.6, 1.2 * rng()));
            if (up + OFF <= RUN - 0.4) { ev.up = up; free[pi] = up + OFF * 0.5; } else free[pi] = Infinity;
          } else {
            ev.to = new V3(-side * (11 + rng() * 2), 4 + rng() * 3, -1 + rng() * 4);
            ev.c1 = new V3(side * 2.5, 2.6 + rng() * 1.6, 1.2 + rng() * 1.5); ev.c2 = new V3(-side * 2.5, 2.4 + rng() * 1.8, 1.2 + rng() * 1.5);
          }
          events.push(ev);
        });
        events.sort(function (a, b) { return a.t - b.t; });
      })();

      /* ---------- The penguin (forward is +z) ---------- */
      var penguin = new THREE.Group();
      (function () {
        function ball(r, sx, sy, sz, x, y, z) { var g = new THREE.SphereGeometry(r, 16, 12); g.scale(sx, sy, sz); g.translate(x, y, z); return g.toNonIndexed(); }
        var beak = new THREE.ConeGeometry(0.06, 0.17, 8); beak.rotateX(Math.PI / 2); beak.translate(0, 1.13, 0.25);
        penguin.add(mesh(THREE.mergeGeometries([ball(0.34, 1, 1.5, 0.92, 0, 0.6, 0), ball(0.2, 1, 1, 1, 0, 1.17, 0.02), ball(0.09, 0.45, 1.9, 1, -0.36, 0.66, 0), ball(0.09, 0.45, 1.9, 1, 0.36, 0.66, 0)]), lam(pal.attnPenguin)));
        penguin.add(mesh(THREE.mergeGeometries([ball(0.27, 0.86, 1.32, 0.5, 0, 0.56, 0.2), ball(0.035, 1, 1, 0.6, -0.08, 1.21, 0.175), ball(0.035, 1, 1, 0.6, 0.08, 1.21, 0.175)]), lam(pal.attnBelly)));
        penguin.add(mesh(THREE.mergeGeometries([beak.toNonIndexed(), ball(0.1, 1, 0.35, 1.5, -0.14, 0.04, 0.1), ball(0.1, 1, 0.35, 1.5, 0.14, 0.04, 0.1)]), lam(pal.attnBeak)));
        penguin.visible = false; sc.add(penguin);
      })();
      var halo = mesh(new THREE.RingGeometry(0.62, 0.78, 40), new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      halo.rotation.x = -Math.PI / 2; halo.visible = false; sc.add(halo);

      /* ---------- A run ---------- */
      var state = 'ready', t = 0, guess = 0, saw = null, showHalo = false, ui = { el: null }, slow = 1;
      var count = { landed: 0, perched: 0, air: 0, offs: 0 };   // as last posed: dove landings so far, doves on the statue, birds flying, birds just taking off
      var _p = new V3(), _q = new V3(), _sit = new THREE.Quaternion(), _e = new THREE.Euler();
      function bez(a0, a1, a2, a3, s, out) {
        var a = 1 - s;
        return out.set(0, 0, 0).addScaledVector(a0, a * a * a).addScaledVector(a1, 3 * a * a * s).addScaledVector(a2, 3 * a * s * s).addScaledVector(a3, s * s * s);
      }
      function smooth(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }
      function pose(clock) {   // everything as it is `clock` seconds into a run
        var c = clock / slow;   // the run's own seconds
        count.landed = count.perched = count.air = count.offs = 0;
        events.forEach(function (e) {
          var b = e.bird, since = c - e.t, u = since / (e.land ? LAND : PASS), v = e.up == null ? -1 : (c - e.up) / OFF;
          if (e.land && e.kind === 'dove' && u >= 1) count.landed++;
          if (u <= 0 || (!e.land && u >= 1) || v >= 1) { b.g.visible = false; return; }
          b.g.visible = true;
          if (e.land && u >= 1 && v <= 0) {   // on its perch: wings folded
            b.g.position.copy(e.to); b.g.rotation.set(0, e.yaw, 0);
            b.wl.rotation.z = -1.25; b.wr.rotation.z = 1.25; b.wl.scale.set(0.55, 1, 1); b.wr.scale.set(-0.55, 1, 1);
            if (e.kind === 'dove') count.perched++;
            return;
          }
          count.air++;
          var flare = 0, turn = 0, s;
          if (v > 0) {   // flying off: a spring up with wings wide, gathering speed
            s = v * (0.35 + 0.65 * v);
            bez(e.to, e.d1, e.d2, e.out, s, _p); bez(e.to, e.d1, e.d2, e.out, Math.min(1, s + 0.02), _q);
            flare = Math.max(0, 1 - v / 0.16); turn = 1 - smooth(v / 0.14);
            if (v < 0.45) count.offs++;
          } else {       // flying in (a landing slows as it comes in, tips back and settles), or swooping past
            s = e.land ? u * (2 - u) : u;
            bez(e.from, e.c1, e.c2, e.to, s, _p); bez(e.from, e.c1, e.c2, e.to, Math.min(1, s + 0.02), _q);
            if (e.land) { flare = Math.max(0, (u - 0.82) / 0.18); turn = smooth((u - 0.86) / 0.14); }
          }
          b.g.position.copy(_p);
          if (_q.distanceToSquared(_p) > 1e-8) b.g.lookAt(_q);
          if (flare) b.g.rotateX(-0.6 * flare);
          if (turn) b.g.quaternion.slerp(_sit.setFromEuler(_e.set(0, e.yaw, 0)), turn);   // toward, or away from, the way it sits
          var beat = Math.sin(since * slow * (slow > 1 ? 16 : 27) + e.yaw * 9), w = 0.15 + beat * (0.85 - 0.3 * flare);
          b.wl.rotation.z = w; b.wr.rotation.z = -w; b.wl.scale.set(1, 1, 1); b.wr.scale.set(-1, 1, 1);
        });
        // the penguin: straight across behind the statue, right to left, never stopping
        var P = PENGUIN, pt = c - P.at, x = P.from - pt * P.speed;
        penguin.visible = pt >= 0 && x > -P.from;
        if (penguin.visible) {
          var step = Math.sin(pt * 8.5);
          penguin.position.set(x, Math.abs(step) * 0.03, P.z);
          penguin.rotation.set(0, -Math.PI / 2, step * 0.11);
        }
        halo.visible = penguin.visible && showHalo;
        if (halo.visible) halo.position.set(penguin.position.x, 0.03, P.z);
      }
      function begin(next, withHalo) {
        slow = sctx.reduced() ? SLOW : 1;
        state = next; t = 0; showHalo = withHalo;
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
          line.textContent = 'Count each time a white dove lands. Birds fly off again. Ignore the crows.';
          kids.push(button('Start', 'btn', function () { begin('running', false); }));
        } else if (state === 'running') {
          line.textContent = 'Count each dove landing.';
          kids.push(button('Start over', 'btn ghost', reset));
        } else if (state === 'count') {
          line.textContent = 'How many times did a dove land?';
          var num = document.createElement('span');
          num.className = 'view-read attn-num'; num.textContent = guess;
          var stepper = document.createElement('span');   // −, the number and + stay on one line (.attn-step)
          stepper.className = 'attn-step';
          [button('−', 'btn alt', function () { guess = Math.max(0, guess - 1); num.textContent = guess; }, 'One fewer'), num,
            button('+', 'btn alt', function () { guess = Math.min(40, guess + 1); num.textContent = guess; }, 'One more')].forEach(function (n) { stepper.appendChild(n); });
          kids.push(stepper, button('Done', 'btn', function () { state = 'odd'; draw(); }));
        } else if (state === 'odd') {
          line.textContent = 'Did you see anything else walk past the statue?';
          kids.push(button('Yes', 'btn alt', function () { saw = true; state = 'done'; draw(); }), button('No', 'btn alt', function () { saw = false; state = 'done'; draw(); }));
        } else if (state === 'done') {
          line.textContent = 'Doves landed ' + DOVES + ' times; you counted ' + guess + '. A penguin walked across behind the statue. ' +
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
        // for scripted checks: the state, the counts as last posed, and the script (times in the run's own seconds:
        // t it sets out, down it lands, up it leaves; null where it doesn't)
        debug: function () {
          return { state: state, t: +t.toFixed(2), run: RUN * slow, doves: DOVES, landed: count.landed, perched: count.perched, air: count.air, offs: count.offs,
            guess: guess, saw: saw, slow: slow, penguin: penguin.visible ? [+penguin.position.x.toFixed(2), 0.7, PENGUIN.z] : null, penguinTurn: +penguin.rotation.y.toFixed(3),
            penguinWalk: { at: PENGUIN.at, speed: PENGUIN.speed, from: PENGUIN.from }, halo: halo.visible, plinth: 1.15,
            showing: events.filter(function (e) { return e.bird.g.visible; }).length, birds: events.length,
            script: events.map(function (e) { return { kind: e.kind, land: e.land, perch: e.land ? e.perch : null, t: +e.t.toFixed(2), down: e.land ? +(e.t + LAND).toFixed(2) : null, up: e.up == null ? null : +e.up.toFixed(2), off: OFF }; }) };
        }
      };
    }
  });
})();
