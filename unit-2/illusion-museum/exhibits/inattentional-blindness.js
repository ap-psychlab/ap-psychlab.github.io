/* Exhibit: Count the doves (inattentional blindness), a pedestal exhibit in the Attention
   gallery's left (south-west) nook. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   In its own space: a stone statue of the Traveler on a stepped plinth between two pillars, in front of a plain
   wall. Once its card has been read, birds fly in for RUN seconds: white doves and dark crows land on the
   statue, stay a few seconds and fly off again, while other doves and crows only swoop past.
   The job is to count every dove landing. Meanwhile a small penguin walks straight across
   behind the statue, right to left, at a steady pace; the wall turns slowly from sand to a cool gray; and the two pillars, one short and one
   tall, slowly come to one height. Then it asks how many times a dove landed, and about each of the three, one question at a time;
   says the count; and shows what changed: the same scene again, faster, with a ring under the penguin, and then the wall and the
   pillars as they began and, quickly this time, as they ended (SHOW). Its card says why. From then on Show me what changed
   shows it again, and Try again runs it all from the start.
   How it works:
   - The count takes real attention, or everyone would see the penguin: doves must be told from
     crows, some of each never land, and every bird that lands leaves again (but the last few, which go once the questions are
     answered): the statue never shows the count, and a landing has to be caught as it happens, often while another
     bird takes off beside it.
   - The penguin does nothing to be noticed: no stop, no turn, nothing carried. It simply walks across. It's dark like the
     birds you're ignoring (what you tune out is what hides it), a little bigger than one of them, on the ground and behind the statue, where no bird lands, so
     it never blocks the count; it's in plain view on both sides of the plinth. It starts and ends beyond the edges of the widest screen
     (PENGUIN.from).
   - The wall and the pillars change at one steady rate from the run's start to its end, so slowly that no single second shows it: the wall's two
     colors are about as light as each other, and the pillars move about a pixel a second (CHANGE). The birds on a pillar go with it.
   - Nothing before the questions says that anything but the birds is to be seen.
   - Everything is the same on every visit (sctx.rng, seeded from the exhibit's id), so what is shown
     again is exactly what you saw. The script of a run is worked out once (plan()): who flies
     when, to which perch (one that's free), how long it stays, and its way out.
   Under reduced motion the whole run takes half as long again (SLOW) and wings beat more slowly; the wall and the pillars, shown again, are
   first one way and then the other, with no glide.
   States: free (nothing on; the controls, once the questions have been done) → running → ask (the questions: guide.js) → tell (the count, while the last
   birds leave) → replay → change → free; Skip ends the last three. Leaving in the middle puts it all back. debug() gives the state and the script for scripted checks. Timing is
   the exhibit's own clock (advanced in update()), so it stops behind the placard.
   Where to change what: how many birds and how long, RUN, DOVES, CROWS, PASSES, CROW_PASSES;
   how long a bird stays, STAY; the penguin's size and walk, PENGUIN (at: when it comes on; it's level
   with the statue from / speed seconds later); what the wall and the pillars do, CHANGE; what is shown afterward and how fast, SHOW; the questions, STEPS. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RUN = 28, SLOW = 1.5;                        // seconds a run lasts; how much longer under reduced motion
  var LAND = 2.4, OFF = 2.2, PASS = 3.4;           // seconds a flight in, a flight out and a swoop past take
  var STAY = [1.3, 4.6];                           // seconds a bird stays where it landed
  var DOVES = 11, CROWS = 10;                      // landings: doves (the answer) and crows
  var PASSES = 8, CROW_PASSES = 4;                 // birds that only swoop past
  var PENGUIN = { at: 6.8, speed: 1.5, from: 11.2, z: -1.45, size: 0.58, step: 14 };   // when it comes on (s), m/s, how far out it starts and ends, how far behind the statue; its scale (0.8 m tall), and how fast it waddles
  var POST = { x: 2.4, z: 0.3, h: 1.42, from: [1.06, 1.78] };   // the pillars: how far out, how near you, the height both end at, and the two they begin at (left, right; m, without their caps)
  var CHANGE = { from: 1, to: 27 };                // when the wall and the pillars begin to change and when they have changed (s)
  // afterward (s): the count stands there; the scene again, this many times as fast, and once the penguin has gone; then the wall and the pillars going back, as they were, changing again, and staying
  var SHOW = { tell: 4.2, rate: [2, 3.2], back: 1.2, was: 2, again: 3, stay: 2.6 };
  var STEPS = [{ name: 'Your count', ask: 'How many times did a dove land?', choices: ['Done'] }, { name: 'Behind the statue', ask: 'Did anything walk past behind the statue?' },
    { name: 'The wall', ask: 'Did the wall change color?' }, { name: 'The pillars', ask: 'Did the pillars change?' }];
  var EYE = [0, 2.3, 11.5], LOOK = [0, 2.05, 0];
  var S = 1.7, TOP = 0.8;                          // the statue's scale and the plinth's top
  // where a bird can land: [x, y, z], on the statue, the plinth's two steps and the two posts
  var PERCH = [[0, TOP + 1.63 * S, 0], [-0.33, TOP + 1.31 * S, 0.02], [0.33, TOP + 1.31 * S, 0.02],
    [-0.62, TOP, 0.5], [0.05, TOP, 0.64], [0.62, TOP, 0.5], [-0.66, TOP, -0.05], [0.66, TOP, -0.05],
    [-1.0, 0.35, 0.92], [-0.45, 0.35, 1.0], [0.42, 0.35, 1.0], [1.0, 0.35, 0.88], [-1.02, 0.35, 0.2], [1.02, 0.35, 0.2],
    [-POST.x, 1.5, POST.z], [POST.x, 1.5, POST.z]];   // (the last two: a pillar's, at the height it ends at)

  M.exhibit({
    id: 'inattentional-blindness',
    title: 'Count the doves',
    fox: 'Someone needs to count the doves. Could it be you?',
    room: 'attention',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['inattentional-blindness', 'selective-attention', 'change-blindness'],
    ced: ['2.1.A.5.ii'],
    card: {
      start: { text: 'Count how many times a white dove lands. Birds fly off again. Ignore the crows.' },
      why: 'Counting took all your attention, so your brain left out what it wasn’t looking for. Missing something in plain view because your attention is somewhere else is **inattentional blindness**. You don’t notice that you’ve missed it, so people are sure they’d have seen a penguin.',
      more: 'Leaving things out is useful. It’s **selective attention**, which also lets you follow one voice in a noisy room. The wall and the pillars changed so slowly that nothing caught your eye. Missing a change like that is called **change blindness**.',
      then: { title: 'Try it on someone', text: 'Show me what changed plays it again. Then ask someone else to count the doves, and find out what else they saw.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: LOOK, fov: 34, hfov: 40 }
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

      /* ---------- The place: a floor, a plain wall, the plinth, the statue and the two pillars ---------- */
      var stone = lam(pal.stone), dark = lam(pal.stoneDark);
      var floor = mesh(new THREE.CircleGeometry(16, 48), lam(pal.floorB)); floor.rotation.x = -Math.PI / 2; sc.add(floor);
      var wallMat = lam(pal.attnWall); sc.add(mesh(new THREE.BoxGeometry(26, 14, 0.5), wallMat, 0, 7, -4.6));
      sc.add(mesh(new THREE.BoxGeometry(2.3, 0.35, 2.3), dark, 0, 0.175, 0));
      sc.add(mesh(new THREE.BoxGeometry(1.55, TOP - 0.35, 1.55), stone, 0, 0.35 + (TOP - 0.35) / 2, 0));
      var statue = mesh(M.traveler.statue(THREE, pal), stone, 0, TOP, 0);
      statue.scale.setScalar(S); statue.rotation.y = Math.PI;   // facing you (+z)
      sc.add(statue);
      var posts = [-1, 1].map(function (s, i) {
        var shaft = new THREE.CylinderGeometry(0.11, 0.15, 1, 10); shaft.translate(0, 0.5, 0);
        var o = { from: POST.from[i], shaft: mesh(shaft, stone, s * POST.x, 0, POST.z), cap: mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.08, 10), dark, s * POST.x, 0, POST.z) };
        sc.add(o.shaft, o.cap);
        return o;
      });
      // the wall and the pillars, from as they begin (0) to as they end (1)
      var changed = 0;
      function setChanged(k) {
        changed = k;
        wallMat.color.copy(pal.attnWall).lerp(pal.measureRing, k);
        posts.forEach(function (o) { o.h = o.from + (POST.h - o.from) * k; o.shaft.scale.y = o.h; o.cap.position.y = o.h + 0.04; });
      }
      setChanged(0);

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
            ev.to = new V3(pt[0], pt[1] + 0.095, pt[2]); ev.y = ev.to.y; ev.post = pi - (PERCH.length - 2);   // post: which pillar it's on (0 or 1), if it is
            ev.c1 = from.clone().lerp(ev.to, 0.45).add(new V3(0, 1.2 - rng() * 2.4, 1.5 * rng()));
            ev.c2 = ev.to.clone().add(new V3(side * (1.2 + rng()), 0.9 + rng() * 0.6, 0.5 + rng() * 0.6));
            // it stays a few seconds, then flies off to either side; one that would still be leaving at the end stays put
            var up = t + LAND + STAY[0] + rng() * (STAY[1] - STAY[0]), oside = rng() < 0.5 ? -1 : 1;
            ev.out = new V3(oside * (10.5 + rng() * 2), 5 + rng() * 3.5, -1 + rng() * 4);
            ev.d1 = ev.to.clone().add(new V3(oside * (0.5 + rng() * 0.8), 1.1 + rng() * 0.7, 0.5 + rng() * 0.7));
            ev.d2 = ev.to.clone().lerp(ev.out, 0.55).add(new V3(0, 1.4 - rng() * 1.6, 1.2 * rng()));
            if (up + OFF <= RUN - 0.4) { ev.up = up; free[pi] = up + OFF * 0.5; } else { free[pi] = Infinity; ev.late = RUN + 0.3 + rng() * 1.2; }   // (late: when it goes after all, once the questions are answered)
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
        penguin.visible = false; penguin.scale.setScalar(PENGUIN.size); sc.add(penguin);
      })();
      var halo = mesh(new THREE.RingGeometry(0.36, 0.5, 40), new THREE.MeshBasicMaterial({ color: pal.ring, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      halo.rotation.x = -Math.PI / 2; halo.visible = false; sc.add(halo);

      /* ---------- A run ---------- */
      var state = 'free', t = 0, guess = 0, answers = null, showHalo = false, asked = false, ui = {}, slow = 1, lead = 0;   // asked: this is a run with its questions (not what Show me what changed shows); lead: how far the wall still has to go back before a run
      var count = { landed: 0, perched: 0, air: 0, offs: 0 };   // as last posed: dove landings so far, doves on the statue, birds flying, birds just taking off
      var _p = new V3(), _q = new V3(), _sit = new THREE.Quaternion(), _e = new THREE.Euler();
      function bez(a0, a1, a2, a3, s, out) {
        var a = 1 - s;
        return out.set(0, 0, 0).addScaledVector(a0, a * a * a).addScaledVector(a1, 3 * a * a * s).addScaledVector(a2, 3 * a * s * s).addScaledVector(a3, s * s * s);
      }
      function smooth(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }
      function pose(c) {   // the birds and the penguin as they are c of the run's own seconds into it (past its end, the last birds leave)
        count.landed = count.perched = count.air = count.offs = 0;
        events.forEach(function (e) {
          var b = e.bird, since = c - e.t, u = since / (e.land ? LAND : PASS), v = (c - (e.up == null ? e.late : e.up)) / OFF;   // (v is no number for one that only swoops past)
          if (e.land && e.kind === 'dove' && u >= 1) count.landed++;
          if (u <= 0 || (!e.land && u >= 1) || v >= 1) { b.g.visible = false; return; }
          if (e.post >= 0) e.to.y = e.y + posts[e.post].h - POST.h;   // a pillar takes its bird with it
          b.g.visible = true;
          if (e.land && u >= 1 && !(v > 0)) {   // on its perch: wings folded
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
          var step = Math.sin(pt * P.step);
          penguin.position.set(x, Math.abs(step) * 0.015, P.z);
          penguin.rotation.set(0, -Math.PI / 2, step * 0.11);
        }
        halo.visible = penguin.visible && showHalo;
        if (halo.visible) halo.position.set(penguin.position.x, 0.03, P.z);
      }
      function runTo(c) { setChanged(Math.max(0, Math.min(1, (c - CHANGE.from) / (CHANGE.to - CHANGE.from)))); pose(c); }
      function start() {   // the run, and then its questions
        slow = sctx.reduced() ? SLOW : 1; state = 'running'; asked = true; t = 0; lead = changed; showHalo = false; guess = 0; answers = null;
        ui.num.textContent = guess; sctx.guide(true); sctx.rest(true); sctx.line('Count each dove landing.');
      }
      function ask() { state = 'ask'; t = 0; sctx.rest(false); guide.next(); }
      function show(next) { state = next; t = 0; if (next === 'replay') { showHalo = true; sctx.line('Watch for the penguin, in from the right.'); } else { showHalo = false; if (next === 'change') sctx.line('The wall and the pillars changed too, very slowly.'); } }
      function showing() { sctx.rest(false); sctx.skip(finish); }   // (only Skip is there)
      function finish() {   // what is shown is over, or has been skipped
        var was = asked;
        idle(); setChanged(1); sctx.skip(null); mode(false);
        if (was) sctx.finish(); else sctx.line('');
      }
      function idle() { state = 'free'; t = 0; asked = false; showHalo = false; pose(0); }
      // the wall and the pillars as they began, then as they ended; u: seconds into it
      function changeAt(u) {
        var red = sctx.reduced(), a = SHOW.back, b = a + SHOW.was, c = b + SHOW.again, back = 1 - smooth(u / a), again = smooth((u - b) / SHOW.again);
        setChanged(red ? (u < a / 2 || u >= (b + c) / 2 ? 1 : 0) : Math.max(back, again));
        return u >= c + SHOW.stay;
      }

      /* ---------- Its questions, and its controls ---------- */
      function button(text, cls, fn, label) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; b.className = cls;
        if (label) b.setAttribute('aria-label', label);
        b.addEventListener('click', fn);
        return b;
      }
      var guide = M.guide({
        steps: STEPS.map(function (q) { return { name: q.name, ask: q.ask, choices: q.choices || ['Yes', 'No'], enter: function () {} }; }),
        done: function (a) { answers = a.slice(1); show('tell'); showing(); sctx.line('A dove landed ' + DOVES + ' times. You counted ' + guess + '.'); },
        say: sctx.announce
      });
      // the first question is answered with a number: −, it and + before its Done
      (function () {
        function step(n) { return function () { guess = Math.max(0, Math.min(40, guess + n)); ui.num.textContent = guess; }; }
        var row = guide.el.querySelector('.guide-choices'), box = document.createElement('span');
        ui.num = document.createElement('span'); ui.num.className = 'view-read attn-num'; ui.num.setAttribute('role', 'status'); ui.num.textContent = guess;
        box.className = 'attn-step';   // (they stay on one line)
        [button('−', 'btn alt', step(-1), 'One fewer'), ui.num, button('+', 'btn alt', step(1), 'One more')].forEach(function (n) { if (n !== ui.num) n.style.minWidth = '44px'; box.appendChild(n); });
        row.insertBefore(box, row.firstChild);
      })();
      function mode(asking) { guide.el.hidden = !asking; ui.free.hidden = asking; sctx.guide(asking); if (asking) guide.start(); }
      pose(0);

      return {
        update: function (dt) {
          if (state === 'free') { if (!sctx.guided()) start(); return; }   // (the card has been read)
          if (state === 'ask') return;
          t += dt;
          if (state === 'running') {
            if (lead > 0) { lead = Math.max(0, lead - dt / (sctx.reduced() ? 0.3 : SHOW.back)); setChanged(lead); t = 0; return; }   // (run again: the wall and the pillars go back first)
            runTo(Math.min(RUN, t / slow));
            if (t > 6 && t - dt <= 6) sctx.line('');
            if (t >= RUN * slow) ask();
          } else if (state === 'tell') {
            pose(RUN + t);
            if (t >= SHOW.tell) { show('replay'); pose(0); }
          } else if (state === 'replay') {
            var gone = PENGUIN.at + 2 * PENGUIN.from / PENGUIN.speed, t1 = gone / SHOW.rate[0] * slow, c = t < t1 ? t * SHOW.rate[0] / slow : gone + (t - t1) * SHOW.rate[1] / slow;
            pose(c);
            if (t >= t1 && t - dt < t1) { showHalo = false; sctx.line(''); }
            if (c >= RUN + 1.5 + OFF) show('change');   // (the last birds have left)
          } else if (changeAt(t)) finish();   // (every bird has gone)
        },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free';
          ui.free.appendChild(button('Show me what changed', 'btn alt', function () { slow = sctx.reduced() ? SLOW : 1; show('replay'); pose(0); showing(); }));
          ui.free.appendChild(button('Try again', 'btn alt', function () { mode(true); start(); }));
          el.appendChild(guide.el); el.appendChild(ui.free);
          idle(); setChanged(sctx.guided() ? 1 : 0); mode(!sctx.guided());
        },
        leave: function () { idle(); setChanged(0); guess = 0; answers = null; ui.free = null; },
        // for scripted checks: the state, the counts as last posed, and the script (times in the run's own seconds:
        // t it sets out, down it lands, up it leaves; null where it doesn't)
        debug: function () {
          return { state: state, t: +t.toFixed(2), run: RUN * slow, changed: +changed.toFixed(4), pillars: posts.map(function (o) { return +o.h.toFixed(4); }), pillarAt: posts.map(function (o) { return [o.cap.position.x, o.h + 0.08, POST.z]; }), change: CHANGE, show: SHOW, doves: DOVES, landed: count.landed, perched: count.perched, air: count.air, offs: count.offs,
            guess: guess, answers: answers, slow: slow, penguin: penguin.visible ? [+penguin.position.x.toFixed(2), 0.35, PENGUIN.z] : null, penguinTall: 1.37 * PENGUIN.size, birdLong: 0.71, penguinTurn: +penguin.rotation.y.toFixed(3),
            penguinWalk: { at: PENGUIN.at, speed: PENGUIN.speed, from: PENGUIN.from }, halo: halo.visible, plinth: 1.15,
            showing: events.filter(function (e) { return e.bird.g.visible; }).length, birds: events.length,
            script: events.map(function (e) { return { kind: e.kind, land: e.land, perch: e.land ? e.perch : null, t: +e.t.toFixed(2), down: e.land ? +(e.t + LAND).toFixed(2) : null, up: e.up == null ? null : +e.up.toFixed(2), off: OFF }; }) };
        }
      };
    }
  });
})();
