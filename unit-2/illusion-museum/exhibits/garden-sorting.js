/* Exhibits: the Gestalt Garden's two sorting puzzles, full size. Register
   with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). They give one moon shard together with the
   Kanizsa stones (set). Each is about a Gestalt grouping
   rule, and solving it is what shows the rule at work:
   - stone-circles (similarity, with proximity): fifteen stones of three sizes in three circles on
     the lawn inside the ring path. Swap two stones at a time until every circle is one size.
   - stepping-stones (proximity): eight identical pads on fifteen places along a pool by the
     south-east wall. Slide them (they can't pass each other) until the row reads 3, 1, 4: the
     only thing that changes is the gaps. A tablet behind the pool shows the goal as dots.
   Both have a card (registry.js, EXHIBIT card) and one view, and stay
   playable once solved (each asks players to undo a step and look again).
   How they're played: stones swap by picking one, then another (tap or click; drag
   one onto another; Space with the keyboard on one); pads drag along the pool, or ← → with the
   keyboard on one. A tap is a press that moves less than TAP pixels.
   Drawing and picking: every set is one instanced mesh, so a puzzle costs a draw call or two; the
   pieces the pointer and Tab pick are unseen shapes over them (a material with visible: false is
   still hit by a ray): one per stone place, one per pad (it moves with its pad).
   See it for each is a raised view from just in front of the Traveler, so she's out of the
   picture.
   Pitfalls: an instanced mesh keeps the bounding sphere it had when first drawn or picked, so the
   ones whose instances move have frustumCulled off; world points become (u, v) through DU and DV
   (the frame's unit vectors), not by undoing the frame by hand. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'gestalt-garden', F = M.frame(225), D2R = Math.PI / 180;
  var DU = F.at(1, 0), DV = F.at(0, 1);   // unit vectors along u and v, as [x, z]
  var TAP = 8, LIFT = 0.014;
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  function uOf(x, z) { return x * DU[0] + z * DU[1]; }
  function vOf(x, z) { return x * DV[0] + z * DV[1]; }
  function keepOf(list) { return list.map(function (c) { var p = F.at(c[0], c[1]); return [p[0], p[1], c[2]]; }); }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  // where a ray from the pointer meets a level plane
  function onLevel(ray, y, out) {
    var t = (y - ray.origin.y) / ray.direction.y;
    if (!(t > 0)) return null;
    return out.set(ray.origin.x + ray.direction.x * t, y, ray.origin.z + ray.direction.z * t);
  }

  /* ================= Stone circles ================= */
  (function () {
    var MID = [27.3, 0], RING = [27.6, 3.15];             // the middle of the three circles; the ring (u, v)
    var CIRCLES = [0, 120, 240].map(function (a) { return [MID[0] + 1.6 * Math.cos(a * D2R), MID[1] + 1.6 * Math.sin(a * D2R)]; });
    var CR = 0.62, PER = 5, SIZES = [0.13, 0.22, 0.33];    // a circle's radius, stones in it, a stone's radius by size (small, medium, large)
    var START = [[2, 0, 1, 0, 2], [1, 2, 0, 1, 0], [0, 1, 2, 2, 1]];   // each circle's sizes to begin with
    var HOP = 0.45;                                       // seconds for a swap

    M.exhibit({
      id: 'stone-circles',
      title: 'Stone circles',
      fox: 'The stones in the circles are all mixed up. Could you sort them?',
      room: ROOM,
      kind: 'full', away: true,
      puzzle: true,
      set: 'garden-stones',
      ring: { at: P(RING[0], RING[1]), facing: 135 },
      shard: { at: P(MID[0], MID[1]) },
      keep: keepOf([[MID[0], MID[1], 2.65], [RING[0], RING[1], 0.95]]),
      terms: ['similarity', 'proximity', 'gestalt-psychology'],
      ced: ['2.1.A.4'],
      card: {
        start: { text: 'Swap the stones until each circle has stones of only one size.', keys: 'Click one stone, then another. With the keyboard, Tab to one and press Space.', touch: 'Tap one stone, then another.' },
        why: 'Things that look alike seem to belong together. That’s **similarity**. While the sizes were mixed, the big stones seemed to go with one another across the circles. Once each circle held one size, three groups snapped into place.',
        more: 'You saw three circles from the start, never fifteen separate stones, because things that are close together group too (**proximity**). Now both rules agree. They’re two of the **Gestalt** principles: your brain organizes what you see into wholes before you’ve had time to think about it.',
        tip: 'Give each circle stones of one size',
        then: { title: 'Put one back', text: 'Swap one stone into the wrong circle. How much does a single odd one stand out?' }
      },
      views: [
        { id: 'see', label: 'See it', eye: P(RING[0], RING[1] - 0.4, 4.4), look: P(RING[0], 0, 0.15), fov: 53, hfov: 64 }
      ],

      build: function (ctx) {
        var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3, rnd = ctx.rng;
        var N = CIRCLES.length * PER, slots = [], stones = [], at = [];
        CIRCLES.forEach(function (c, ci) {
          for (var j = 0; j < PER; j++) {
            var a = (90 + ci * 24 + j * 360 / PER) * D2R;
            slots.push(new V3().fromArray(P(c[0] + CR * Math.cos(a), c[1] + CR * Math.sin(a), LIFT)));
          }
        });
        var geo = new THREE.DodecahedronGeometry(1, 0); geo.scale(1, 0.72, 1);
        var mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
        mesh.material.name = 'stone-circles';
        mesh.receiveShadow = true; mesh.frustumCulled = false;   // no castShadow: the circles stand in the dome's shade, where it wouldn't show
        var tint = new THREE.Color();
        slots.forEach(function (p, i) {   // (solved on an earlier visit: sorted)
          var c = Math.floor(i / PER), st = { i: i, size: ctx.isSolved() ? c : START[c][i % PER], pos: p.clone(), rot: rnd() * 6.28, lift: 0 };
          stones.push(st); at.push(st);
          mesh.setColorAt(i, tint.copy(pal.gardenPebble).offsetHSL(0, 0, (rnd() - 0.5) * 0.05));
          k.collide(new M.collision.Cyl(p.x, p.z, 0.26, 0, 0.3));   // low enough to step over (you can cross the circles)
        });
        k.object(mesh);
        var _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), _p = new V3(), UP = new V3(0, 1, 0);
        function draw(st) {
          var r = SIZES[st.size];
          _p.copy(st.pos); _p.y += r * 0.6 + st.lift;
          mesh.setMatrixAt(st.i, _m.compose(_p, _q.setFromAxisAngle(UP, st.rot), _s.set(r, r, r)));
          mesh.instanceMatrix.needsUpdate = true;
        }
        stones.forEach(draw);

        // what the pointer and Tab pick: an unseen ball over each place
        var hitMat = new THREE.MeshBasicMaterial({ visible: false }), hitGeo = new THREE.SphereGeometry(0.37, 10, 8);
        var hits = slots.map(function (p) { var h = new THREE.Mesh(hitGeo, hitMat); h.position.copy(p).setY(0.26); k.object(h); return h; });
        function ringMesh(r0, r1, color) {
          var g = new THREE.RingGeometry(r0, r1, 36); g.rotateX(-Math.PI / 2);
          var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: color, toneMapped: false, side: THREE.DoubleSide }));
          m.visible = false; m.renderOrder = 2; m.position.copy(slots[0]); k.object(m);   // (hidden, it waits at a place of its own exhibit: the exhibit's box holds every piece, engine/sight.js)
          return m;
        }
        var focusRing = ringMesh(0.44, 0.5, pal.ring), pickRing = ringMesh(0.36, 0.44, pal.moonGlow);
        // sorted: a soft band of light under each circle
        var bands = CIRCLES.map(function (c) {
          var g = new THREE.RingGeometry(CR - 0.42, CR + 0.42, 48); g.rotateX(-Math.PI / 2);
          var w = P(c[0], c[1], LIFT + 0.004); g.translate(w[0], w[1], w[2]);
          return g;
        });
        var glow = new THREE.Mesh(THREE.mergeGeometries(bands, false), new THREE.MeshBasicMaterial({ color: pal.moonGlow, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
        glow.visible = false; glow.renderOrder = 1;
        k.object(glow);

        var picked = -1, anim = null, drag = null, sorted = false, _pt = new V3();
        function sortedNow() {
          for (var c = 0; c < CIRCLES.length; c++) for (var j = 1; j < PER; j++) if (at[c * PER + j].size !== at[c * PER].size) return false;
          return true;
        }
        function check() {
          var now = sortedNow();
          glow.visible = now;
          if (now && !sorted) ctx.solve();
          sorted = now;
        }
        sorted = glow.visible = ctx.isSolved();
        function touched() { if (!ctx.isSolved()) ctx.line(''); }   // (the line that says what to do has done its work)
        function home(slot) { var st = at[slot]; st.pos.copy(slots[slot]); st.lift = slot === picked ? 0.2 : 0; draw(st); }
        function setPicked(slot) {
          var old = picked;
          picked = slot;
          if (old >= 0) home(old);
          if (slot >= 0) { touched(); home(slot); pickRing.position.copy(slots[slot]).setY(LIFT + 0.01); }
          pickRing.visible = slot >= 0;
        }
        function finish() {
          if (!anim) return;
          var a = anim; anim = null;
          home(a.sa); home(a.sb);
          check();
        }
        function swap(sa, sb) {
          finish();
          var A = at[sa], B = at[sb];
          at[sa] = B; at[sb] = A;
          A.lift = B.lift = 0;
          if (ctx.reduced()) { home(sa); home(sb); check(); return; }
          anim = { sa: sa, sb: sb, t: 0, fromA: B.pos.clone(), fromB: A.pos.clone() };   // B now belongs at sa, A at sb
        }
        function tap(slot) {
          if (picked < 0) setPicked(slot);
          else if (picked === slot) setPicked(-1);
          else { var a = picked; setPicked(-1); swap(a, slot); }
        }
        function nearest(p, not) {
          var best = -1, bd = 0.6;
          slots.forEach(function (s, i) { var d = Math.hypot(s.x - p.x, s.z - p.z); if (i !== not && d < bd) { bd = d; best = i; } });
          return best;
        }

        return {
          pieces: hits,
          grab: function (piece) {
            finish();
            drag = { slot: hits.indexOf(piece), moved: 0, pt: null };
            return drag.slot >= 0;
          },
          drag: function (dx, dy, view, piece, ray) {
            if (!piece || !drag || !ray) return;
            drag.moved += Math.abs(dx) + Math.abs(dy);
            if (drag.moved < TAP || !onLevel(ray, 0.3, _pt)) return;
            if (picked >= 0 && picked !== drag.slot) setPicked(-1);
            touched();
            var st = at[drag.slot];
            st.pos.set(_pt.x, LIFT, _pt.z); st.lift = 0.22; draw(st);
            drag.pt = _pt.clone();
          },
          drop: function () {
            var d = drag;
            drag = null;
            if (!d) return;
            if (d.moved < TAP || !d.pt) { tap(d.slot); return; }
            var to = nearest(d.pt, d.slot);
            if (picked === d.slot) picked = -1, pickRing.visible = false;
            if (to >= 0) swap(d.slot, to); else home(d.slot);
          },
          focus: function (piece) {
            var i = hits.indexOf(piece);
            focusRing.visible = i >= 0;
            if (i >= 0) focusRing.position.copy(slots[i]).setY(LIFT + 0.008);
          },
          key: function (code, view, piece) {
            var i = hits.indexOf(piece);
            if (i < 0 || (code !== 'Space' && code !== 'Enter' && code !== 'NumpadEnter')) return false;
            tap(i);
            return true;
          },
          update: function (dt) {
            if (!anim) return;
            anim.t += dt;
            var kk = Math.min(1, anim.t / HOP), e = ease(kk), B = at[anim.sa], A = at[anim.sb];
            B.pos.lerpVectors(anim.fromA, slots[anim.sa], e); B.lift = Math.sin(kk * Math.PI) * 0.5; draw(B);
            A.pos.lerpVectors(anim.fromB, slots[anim.sb], e); A.lift = Math.sin(kk * Math.PI) * 0.28; draw(A);
            if (kk >= 1) finish();
          },
          leave: function () {
            finish();
            if (drag) { var s = drag.slot; drag = null; home(s); }
            setPicked(-1);
          },
          again: function () {
            slots.forEach(function (p, i) { var st = stones[i]; st.size = START[Math.floor(i / PER)][i % PER]; st.pos.copy(p); st.lift = 0; at[i] = st; draw(st); });
            sorted = glow.visible = false;
          },
          debug: function () { return { sizes: at.map(function (st) { return st.size; }), per: PER, picked: picked, sorted: sorted, moving: !!anim }; }
        };
      }
    });
  })();

  /* ================= Stepping stones ================= */
  (function () {
    var MIDU = 24.2, V0 = -5.8, RING = [24.2, -2.5];       // the pool's middle (u, v); the ring
    var HALF = [2.7, 0.8], RIM = 0.2, RIM_H = 0.5, WATER = 0.34;
    var PLACES = 15, PITCH = 0.34, PAD_R = 0.145, PAD_Y = 0.44;   // places along the pool; the pads' radius and the height of their tops
    var START = [0, 2, 4, 6, 8, 10, 12, 14], GOAL = [3, 1, 4], DONE = [1, 2, 3, 6, 9, 10, 11, 12];   // where the stones lie to begin with, the goal, and where they lie if it was solved on an earlier visit
    var U_FIRST = MIDU - (PLACES - 1) / 2 * PITCH;

    M.exhibit({
      id: 'stepping-stones',
      title: 'Stepping stones',
      fox: 'The stones in the pool can slide. The tablet behind them shows how they should go.',
      room: ROOM,
      kind: 'full', away: true,
      puzzle: true,
      set: 'garden-stones',
      ring: { at: P(RING[0], RING[1]), facing: 135 },
      shard: { at: P(22.6, -3.6), from: P(MIDU, V0, WATER) },
      keep: keepOf([[MIDU - 1.8, V0, 1.5], [MIDU, V0, 1.5], [MIDU + 1.8, V0, 1.5], [RING[0], RING[1], 0.95], [22.6, -3.6, 0.5]]),
      terms: ['proximity', 'gestalt-psychology'],
      ced: ['2.1.A.4'],
      card: {
        start: { text: 'Slide the stones until they match the groups of dots on the tablet behind the pool.', keys: 'Drag a stone. With the keyboard, Tab to one and press the left or right arrow key.', touch: 'Drag a stone.' },
        why: 'Things that are close together look like they belong together. That’s **proximity**. The eight stones never changed, only the gaps between them, and that was enough for you to see three groups: three, one and four.',
        more: 'Proximity is one of the **Gestalt** principles, and you use it all the time. The spaces in this sentence turn a stream of letters into words.',
        tip: 'Match the dots on the tablet',
        then: { title: 'How wide a gap?', text: 'Pull one stone slowly away from its group. When does it stop belonging?' }
      },
      views: [
        { id: 'see', label: 'See it', eye: P(MIDU, RING[1] - 0.5, 3.7), look: P(MIDU, V0, 0.4), fov: 46, hfov: 70 }
      ],

      build: function (ctx) {
        var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;

        /* ---------- The pool: a stone rim, dark water, and the tablet with the goal ---------- */
        var u0 = MIDU - HALF[0], u1 = MIDU + HALF[0], v0 = V0 - HALF[1], v1 = V0 + HALF[1], o = { collide: false, shadow: false };
        k.wbox(u0 - RIM, u1 + RIM, v0 - RIM, v0, 0, RIM_H, k.mat.stoneDark, o); k.wbox(u0 - RIM, u1 + RIM, v1, v1 + RIM, 0, RIM_H, k.mat.stoneDark, o);
        k.wbox(u0 - RIM, u0, v0, v1, 0, RIM_H, k.mat.stoneDark, o); k.wbox(u1, u1 + RIM, v0, v1, 0, RIM_H, k.mat.stoneDark, o);
        k.wbox(u0 - RIM, u1 + RIM, v0 - RIM, v1 + RIM, 0, RIM_H, null);   // too high to step onto: you can't wade in
        var waterMat = new THREE.MeshLambertMaterial({ color: pal.gardenWaterDeep.clone().lerp(pal.gardenWater, 0.35), transparent: true, opacity: 0.8, depthWrite: false }); waterMat.name = 'pool-water';
        function level(y, matl) {
          var g = new THREE.PlaneGeometry(v1 - v0, u1 - u0); g.rotateX(-Math.PI / 2); g.translate(V0, y, -MIDU);
          k.add(g, matl, { shadow: false });
        }
        level(0.1, k.mat.stoneDark); level(WATER, waterMat);   // the bed shares the rim's material: one mesh
        (function () {
          var c = document.createElement('canvas'); c.width = 512; c.height = 144;
          var g = c.getContext('2d');
          g.fillStyle = '#' + pal.stone.getHexString(); g.fillRect(0, 0, 512, 144);
          g.strokeStyle = '#' + pal.stoneDark.getHexString(); g.lineWidth = 8; g.strokeRect(8, 8, 496, 128);
          g.fillStyle = '#' + pal.gardenBasalt.getHexString();
          var x = 74, step = 36;   // 3, 1, 4 as dots: close together inside a group, wide apart between groups
          GOAL.forEach(function (n) { for (var j = 0; j < n; j++) { g.beginPath(); g.arc(x, 72, 13, 0, Math.PI * 2); g.fill(); x += step; } x += 58; });
          var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
          var geo = new THREE.PlaneGeometry(1.9, 0.534);
          geo.rotateY(Math.PI / 2);     // faces +v (toward you), its width along +u
          geo.rotateZ(26 * D2R);        // leaning back against the wall
          geo.translate(v0 - RIM - 0.06, 0.82, -MIDU);
          var matl = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); matl.name = 'pool-tablet';
          k.add(geo, matl, { shadow: false });
        })();

        /* ---------- The pads: one instanced mesh, an unseen handle over each ---------- */
        var padGeo = THREE.mergeGeometries([
          new THREE.CylinderGeometry(PAD_R, PAD_R * 0.86, 0.1, 20).translate(0, -0.05, 0),
          new THREE.CylinderGeometry(0.035, 0.05, PAD_Y - 0.2, 6).translate(0, -(PAD_Y - 0.2) / 2 - 0.1, 0)], false);
        var pads = new THREE.InstancedMesh(padGeo, new THREE.MeshLambertMaterial({ color: pal.stone }), START.length);
        pads.material.name = 'pool-pads'; pads.receiveShadow = true; pads.frustumCulled = false;
        k.object(pads);
        // a handle is the pad's whole lane across the pool, so a finger doesn't have to land on a pad 15 px wide
        var hitMat = new THREE.MeshBasicMaterial({ visible: false }), hitGeo = new THREE.BoxGeometry(2 * HALF[1], 0.3, PITCH - 0.02);
        var stones = (ctx.isSolved() ? DONE : START).map(function (s, i) {
          var h = new THREE.Mesh(hitGeo, hitMat);
          h.rotation.y = -225 * D2R;   // the room's turn: the box's x across the pool (v), its z along it (u)
          k.object(h);
          return { i: i, place: s, x: s, hit: h };
        });
        var _m = new THREE.Matrix4(), _p = new V3();
        function draw(st) {
          _p.fromArray(P(U_FIRST + st.x * PITCH, V0, PAD_Y));
          pads.setMatrixAt(st.i, _m.makeTranslation(_p.x, _p.y, _p.z));
          pads.instanceMatrix.needsUpdate = true;
          st.hit.position.copy(_p).setY(PAD_Y - 0.1);
        }
        stones.forEach(draw);
        var focusRing = new THREE.Mesh(new THREE.RingGeometry(PAD_R + 0.03, PAD_R + 0.075, 32), new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide }));
        focusRing.rotation.x = -Math.PI / 2; focusRing.visible = false; focusRing.renderOrder = 2; focusRing.position.fromArray(P(U_FIRST, V0, PAD_Y));   // (hidden, it waits at the first stone's row)
        k.object(focusRing);

        var drag = null, focused = null, done = ctx.isSolved(), _pt = new V3();
        function byHit(h) { return stones.filter(function (s) { return s.hit === h; })[0] || null; }
        function reads() {   // the row as groups of touching pads, left to right
          var out = [], prev = -9;
          stones.forEach(function (s) { if (s.place === prev + 1) out[out.length - 1]++; else out.push(1); prev = s.place; });
          return out;
        }
        function range(st) {   // the places a pad can reach without passing its neighbours
          var a = stones[st.i - 1], b = stones[st.i + 1];
          return [a ? a.place + 1 : 0, b ? b.place - 1 : PLACES - 1];
        }
        function evaluate() {   // a stone has been let go: solved? (a screen reader hears the groups)
          var r = reads(), now = r.length === GOAL.length && r.every(function (n, j) { return n === GOAL[j]; });
          if (!(now && !done)) ctx.announce('The row reads ' + r.join(', ') + '.');
          if (now && !done) ctx.solve();
          done = now;
        }
        function touched() { if (!ctx.isSolved()) ctx.line(''); }   // (the line that says what to do has done its work)
        function ringTo(st) { focusRing.visible = !!st; if (st) focusRing.position.fromArray(P(U_FIRST + st.x * PITCH, V0, PAD_Y + 0.006)); }

        return {
          pieces: stones.map(function (s) { return s.hit; }),
          grab: function (piece, point) {
            var st = byHit(piece);
            if (!st) return false;
            drag = { st: st, off: (uOf(point.x, point.z) - U_FIRST) / PITCH - st.place, lim: range(st) };
            return true;
          },
          drag: function (dx, dy, view, piece, ray) {
            if (!piece || !drag || !ray || !onLevel(ray, PAD_Y, _pt)) return;
            var st = drag.st, x = (uOf(_pt.x, _pt.z) - U_FIRST) / PITCH - drag.off;
            st.x = Math.max(drag.lim[0], Math.min(drag.lim[1], x));
            draw(st); touched();
            if (focused === st) ringTo(st);
          },
          drop: function () {
            var d = drag;
            drag = null;
            if (!d) return;
            d.st.place = d.st.x = Math.round(d.st.x);
            draw(d.st);
            if (focused === d.st) ringTo(d.st);
            evaluate();
          },
          focus: function (piece) { focused = byHit(piece); ringTo(focused); },
          key: function (code, view, piece) {
            var st = byHit(piece), step = code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0;
            if (!st || !step) return false;
            var lim = range(st), to = st.place + step;
            if (to >= lim[0] && to <= lim[1]) { st.place = st.x = to; draw(st); touched(); ringTo(st); evaluate(); }
            return true;
          },
          leave: function () {
            if (drag) { drag.st.x = drag.st.place; draw(drag.st); drag = null; }
            focused = null; ringTo(null);
          },
          again: function () { stones.forEach(function (s, i) { s.place = s.x = START[i]; draw(s); }); done = false; },
          debug: function () { return { places: stones.map(function (s) { return s.place; }), reads: reads(), goal: GOAL.slice(), solved: done }; }
        };
      }
    });
  })();
})();
