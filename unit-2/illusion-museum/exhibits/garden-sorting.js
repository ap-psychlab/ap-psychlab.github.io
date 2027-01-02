/* Exhibits: the Gestalt Garden's three sorting puzzles, full size. Register
   with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). The two with stones give one moon shard together with the
   Kanizsa stones (set); the moonflower bed gives its own. Each is about a Gestalt grouping
   rule, and solving it is what shows the rule at work:
   - stone-circles (similarity, with proximity): fifteen stones of three sizes in three circles on
     the lawn inside the ring path. Swap two stones at a time until every circle is one size.
   - moonflower-bed (similarity, with closure): a sloping bank of 99 flowers against the entry
     wall, white ones making a crescent moon (MOON) on violet, with eight pairs planted in each
     other's places. Swap them back.
   - stepping-stones (proximity): eight identical pads on fifteen places along a pool by the
     south-east wall. Slide them (they can't pass each other) until the row reads 3, 1, 4: the
     only thing that changes is the gaps. A tablet behind the pool shows the goal as dots.
   All three stay playable once solved (the placards ask players to undo a step and look again).
   How they're played: stones and flowers swap by picking one, then another (tap or click; drag
   one onto another; Space with the keyboard on one); pads drag along the pool, or ← → with the
   keyboard on one. A tap is a press that moves less than TAP pixels.
   Drawing and picking: every set is one instanced mesh, so a puzzle costs a draw call or two; the
   pieces the pointer and Tab pick are unseen shapes over them (a material with visible: false is
   still hit by a ray): one per stone place, one per pad (it moves with its pad), and one sheet
   over the whole flower bank (99 Tab stops would be no use: there the arrow keys move a marker).
   See it for each is a raised view from just in front of the Traveler, so she's out of the
   picture; Eye level shows it from where she stands.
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
      kind: 'full',
      puzzle: true,
      set: 'garden-stones',
      ring: { at: P(RING[0], RING[1]), facing: 135 },
      shard: { at: P(MID[0], MID[1]) },
      keep: keepOf([[MID[0], MID[1], 2.65], [RING[0], RING[1], 0.95]]),
      terms: ['similarity', 'proximity', 'gestalt-psychology'],
      ced: ['2.1.A.4'],
      hint: { keys: 'Stones: click one, then another, to swap them (or Tab to one and press Space).', touch: 'Stones: tap one, then another, to swap them.' },
      placard: {
        goal: 'Swap stones between the circles until every circle is made of stones of one size. Tap one stone, then another, to swap them.',
        saw: 'Fifteen stones in three circles. Mixed up, each circle was a jumble of rocks. Sorted, each one became a single thing: the big circle, the middle one and the small one.',
        why: 'Two Gestalt grouping rules are at work here. Proximity: things that are close together look like they belong together. That’s why you saw three circles from the start, and never fifteen separate stones.\n\nSimilarity: things that look alike group together too. While the sizes were mixed, similarity pulled against the circles, and the big stones seemed to belong with each other across the gaps. Once each circle held one size, both rules agreed and the three groups snapped into place.\n\nYou didn’t decide to see groups. Your brain organizes what you see into wholes before you’ve had time to think about it.',
        tryThis: 'Swap one stone back into the wrong circle. How much does a single odd stone stand out? Then look From above.'
      },
      views: [
        { id: 'see', label: 'See it', eye: P(RING[0], RING[1] - 0.4, 4.4), look: P(RING[0], 0, 0.15), fov: 50, hfov: 64 },
        { id: 'above', label: 'From above', eye: P(RING[0], 0.45, 8.5), look: P(RING[0], 0, 0), fov: 36, hfov: 38 },
        { id: 'level', label: 'Eye level', eye: P(RING[0], RING[1], 1.55), look: P(RING[0], 0, 0.2), fov: 55, hfov: 70 }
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
        function home(slot) { var st = at[slot]; st.pos.copy(slots[slot]); st.lift = slot === picked ? 0.2 : 0; draw(st); }
        function setPicked(slot) {
          var old = picked;
          picked = slot;
          if (old >= 0) home(old);
          if (slot >= 0) { home(slot); pickRing.position.copy(slots[slot]).setY(LIFT + 0.01); }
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
          debug: function () { return { sizes: at.map(function (st) { return st.size; }), per: PER, picked: picked, sorted: sorted, moving: !!anim }; }
        };
      }
    });
  })();

  /* ================= Moonflower bed ================= */
  (function () {
    var COLS = 11, ROWS = 9, PITCH = 0.28, SLOPE = 32 * D2R;
    var V0 = 4.2, FRONT = 23.2, Y0 = 0.16;                 // the bank's middle (v); its lower edge (u) and how high that is
    var RING = [25.0, V0];
    // the crescent the white flowers make, top row first
    var MOON = ['......OOO..', '....OOOOO..', '...OOOOO...', '...OOOO....', '...OOOO....', '...OOOO....', '...OOOOO...', '....OOOOO..', '......OOO..'];
    var MISPLACED = 8, POP = 0.32;                        // pairs planted in each other's places; seconds for a swap
    var CA = Math.cos(SLOPE), SA = Math.sin(SLOPE), LEN = ROWS * PITCH, WIDTH = COLS * PITCH;
    var MIDU = FRONT - LEN / 2 * CA, MIDY = Y0 + LEN / 2 * SA;

    M.exhibit({
      id: 'moonflower-bed',
      title: 'Moonflower bed',
      fox: 'Some of the flowers on the bank are planted in the wrong spots.',
      room: ROOM,
      kind: 'full',
      puzzle: true,
      ring: { at: P(RING[0], RING[1]), facing: 45 },
      shard: { at: P(24.0, 2.1), from: P(MIDU, V0, MIDY + 0.2) },
      keep: keepOf([[22.1, V0, 2.3], [RING[0], RING[1], 0.95], [24.0, 2.1, 0.5]]),
      terms: ['similarity', 'closure', 'figure-and-ground', 'gestalt-psychology'],
      ced: ['2.1.A.4'],
      hint: {
        keys: 'Flowers: click one, then another, to swap them. Keyboard: Tab to the bed, move with the arrow keys and pick with Space.',
        touch: 'Flowers: tap one, then another, to swap them.'
      },
      placard: {
        goal: 'Some of these flowers were planted in the wrong spots. Swap them, two at a time, until the white flowers make one clean shape. Tap one flower, then another, to swap them.',
        saw: 'A bank of white and violet flowers. Even with flowers planted in the wrong spots, you could tell there was a white crescent moon in it, and you could tell at a glance which flowers didn’t belong.',
        why: 'Similarity: things that look alike seem to belong together. You didn’t check the flowers one at a time. The white ones grouped themselves into one shape (the figure), the violet ones became what’s behind it (the ground), and the strays stood out because they matched the wrong group.\n\nClosure helped too. While the moon still had violet flowers sitting in it, you filled in the gaps and saw a whole crescent anyway.',
        tryThis: 'Swap one white flower out into the violet, then go to Eye level. Can you still find it straight away? Try the same with a flower near the moon’s edge.'
      },
      views: [
        { id: 'see', label: 'See it', eye: P(RING[0] - 0.4, V0, 3.05), look: P(MIDU, V0, MIDY - 0.05), fov: 54, hfov: 66 },
        { id: 'front', label: 'Straight on', eye: P(MIDU + SA * 4.4, V0, MIDY + CA * 4.4), look: P(MIDU, V0, MIDY), fov: 42, hfov: 46 },
        { id: 'level', label: 'Eye level', eye: P(RING[0], RING[1], 1.55), look: P(MIDU, V0, MIDY), fov: 55, hfov: 66 }
      ],

      build: function (ctx) {
        var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3, rnd = ctx.rng;
        var N = COLS * ROWS;
        var leafMat = new THREE.MeshLambertMaterial({ color: pal.gardenHedge.clone().lerp(pal.gardenLawnDeep, 0.35) }); leafMat.name = 'moonflower-leaves';

        /* ---------- The bank: a wedge of leaves between stone cheeks, with a kerb along its foot ---------- */
        var run = LEN * CA, rise = LEN * SA, HW = WIDTH / 2 + 0.12;
        function wedge(v0, v1, matl, grow) {   // the bank's cross-section in (−u, y), pushed out along v
          var uw = FRONT - run, uf = FRONT + grow, top = Y0 + rise + grow;
          var sh = new THREE.Shape([[-uw, 0], [-uf, 0], [-uf, Y0 + grow * 0.4], [-uw, top]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
          var g = new THREE.ExtrudeGeometry(sh, { depth: Math.abs(v1 - v0), bevelEnabled: false });
          g.rotateY(-Math.PI / 2);   // the section's x → z (frame-local −u), its thickness → −x (v)
          g.translate(Math.max(v0, v1), 0, 0);
          k.add(g, matl, { shadow: false });
        }
        wedge(V0 - WIDTH / 2 - 0.02, V0 + WIDTH / 2 + 0.02, leafMat, 0);
        wedge(V0 - HW - 0.16, V0 - HW + 0.02, k.mat.stoneDark, 0.09);
        wedge(V0 + HW - 0.02, V0 + HW + 0.16, k.mat.stoneDark, 0.09);
        k.wbox(FRONT, FRONT + 0.14, V0 - HW - 0.16, V0 + HW + 0.16, 0, Y0 + 0.07, k.mat.stoneDark, { collide: false, shadow: false });
        k.wbox(FRONT - run, FRONT + 0.14, V0 - HW - 0.16, V0 + HW + 0.16, 0, 1.2, null);

        /* ---------- The flowers: a head and a gold middle each, lying on the slope ---------- */
        function spot(c, r, out, off) {   // world point for column c (0 on your left), row r (0 at the foot), off above the slope
          var s = (r + 0.5) * PITCH, u = FRONT - s * CA + SA * off, y = Y0 + s * SA + CA * off, v = V0 + ((COLS - 1) / 2 - c) * PITCH;
          var a = F.at(u, v);
          return out.set(a[0], y, a[1]);
        }
        var normal = new V3(DU[0] * SA, CA, DU[1] * SA), tilt = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), normal);
        var headGeo = new THREE.IcosahedronGeometry(0.108, 1); headGeo.scale(1, 0.5, 1);
        var heads = new THREE.InstancedMesh(headGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
        var mids = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.036, 0), new THREE.MeshLambertMaterial({ color: pal.gardenPetalSun }), N);
        heads.material.name = 'moonflower-heads'; mids.material.name = 'moonflower-middles';
        heads.receiveShadow = true; heads.frustumCulled = mids.frustumCulled = false;
        k.object(heads); k.object(mids);
        var target = [], white = [], scale = [], i;
        for (i = 0; i < N; i++) { target.push(MOON[ROWS - 1 - Math.floor(i / COLS)].charAt(i % COLS) === 'O' ? 1 : 0); scale.push(1); }
        white = target.slice();
        // plant MISPLACED pairs in each other's places (the same pairs every visit)
        (function () {
          var ins = [], outs = [];
          target.forEach(function (t, c) { (t ? ins : outs).push(c); });
          for (var n = 0; n < MISPLACED; n++) {
            var a = ins.splice(Math.floor(rnd() * ins.length), 1)[0], b = outs.splice(Math.floor(rnd() * outs.length), 1)[0];
            white[a] = 0; white[b] = 1;
          }
        })();
        if (ctx.isSolved()) white = target.slice();   // (solved on an earlier visit)
        var _m = new THREE.Matrix4(), _p = new V3(), _s = new V3();
        function draw(c) {
          var sc = scale[c];
          heads.setMatrixAt(c, _m.compose(spot(c % COLS, Math.floor(c / COLS), _p, 0.075 + (sc - 1) * 0.12), tilt, _s.set(sc, sc, sc)));
          mids.setMatrixAt(c, _m.compose(spot(c % COLS, Math.floor(c / COLS), _p, 0.125 + (sc - 1) * 0.16), tilt, _s.set(sc, sc, sc)));
          heads.setColorAt(c, white[c] ? pal.gardenPetalMoon : pal.gardenPetalDusk);
          heads.instanceMatrix.needsUpdate = mids.instanceMatrix.needsUpdate = true;
          heads.instanceColor.needsUpdate = true;
        }
        for (i = 0; i < N; i++) draw(i);

        // what the pointer and Tab pick: one unseen sheet over the bank
        var sheet = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, LEN), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
        // its x runs along −v (to your right), its y up the slope, its z out of the bank
        sheet.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(-DV[0], 0, -DV[1]), new V3(-DU[0] * CA, SA, -DU[1] * CA), normal));
        sheet.position.fromArray(P(MIDU + SA * 0.08, V0, MIDY + CA * 0.08));
        k.object(sheet);
        function cellAt(p) {   // the flower under a world point on the bank, or −1
          var u = uOf(p.x, p.z), v = vOf(p.x, p.z);
          var c = Math.round((COLS - 1) / 2 - (v - V0) / PITCH), r = Math.floor(((FRONT - u) * CA + (p.y - Y0) * SA) / PITCH);   // how far up the slope
          return c < 0 || c >= COLS || r < 0 || r >= ROWS ? -1 : r * COLS + c;
        }
        var plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, sheet.position), _hit = new V3();
        function marker(r0, r1, color) {
          var m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), new THREE.MeshBasicMaterial({ color: color, toneMapped: false, side: THREE.DoubleSide }));
          m.quaternion.copy(sheet.quaternion); m.position.copy(sheet.position); m.visible = false; m.renderOrder = 2; k.object(m);   // (hidden, it waits on the bed)
          return m;
        }
        var cursorRing = marker(0.125, 0.15, pal.ring), pickRing = marker(0.15, 0.185, pal.moonGlow);
        function mark(m, c) { m.visible = c >= 0; if (c >= 0) spot(c % COLS, Math.floor(c / COLS), m.position, 0.085); }

        var picked = -1, cursor = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2), keyboard = false, drag = null, pops = [], wave = -1, sorted = ctx.isSolved();
        function sortedNow() { for (var c = 0; c < N; c++) if (white[c] !== target[c]) return false; return true; }
        function check() {
          var now = sortedNow();
          if (now && !sorted) { ctx.solve(); if (!ctx.reduced()) wave = 0; }
          sorted = now;
        }
        function setPicked(c) {
          var old = picked;
          picked = c;
          if (old >= 0) { scale[old] = 1; draw(old); }
          if (c >= 0) { scale[c] = 1.3; draw(c); }
          mark(pickRing, c);
        }
        function swap(a, b) {
          if (white[a] === white[b]) return;   // two alike: nothing to change
          settle();
          if (ctx.reduced()) { var t = white[a]; white[a] = white[b]; white[b] = t; draw(a); draw(b); check(); return; }
          pops.push({ a: a, b: b, t: 0, done: false });
        }
        function tap(c) {
          if (c < 0) return;
          if (picked < 0) setPicked(c);
          else if (picked === c) setPicked(-1);
          else { var a = picked; setPicked(-1); swap(a, c); }
        }
        function settle() {   // finish every swap in progress
          pops.forEach(function (p) {
            if (!p.done) { var t = white[p.a]; white[p.a] = white[p.b]; white[p.b] = t; }
            scale[p.a] = scale[p.b] = 1; draw(p.a); draw(p.b);
          });
          if (pops.length) { pops = []; check(); }
        }

        return {
          pieces: [sheet],
          grab: function (piece, point) {
            var c = cellAt(point);
            if (c < 0) return false;
            settle();
            drag = { cell: c, moved: 0, last: c };
            return true;
          },
          drag: function (dx, dy, view, piece, ray) {
            if (!piece || !drag || !ray) return;
            drag.moved += Math.abs(dx) + Math.abs(dy);
            if (drag.moved < TAP || !ray.intersectPlane(plane, _hit)) return;
            if (picked !== drag.cell) setPicked(drag.cell);
            drag.last = cellAt(_hit);
            mark(cursorRing, drag.last >= 0 && drag.last !== drag.cell ? drag.last : -1);
          },
          drop: function () {
            var d = drag;
            drag = null;
            if (!d) return;
            if (d.moved < TAP) { tap(d.cell); return; }
            mark(cursorRing, keyboard ? cursor : -1);
            setPicked(-1);
            if (d.last >= 0 && d.last !== d.cell) swap(d.cell, d.last);
          },
          focus: function (piece) {
            keyboard = !!piece;
            mark(cursorRing, keyboard ? cursor : -1);
          },
          key: function (code, view, piece) {
            if (!piece) return false;
            var c = cursor % COLS, r = Math.floor(cursor / COLS);
            if (code === 'ArrowLeft') c = Math.max(0, c - 1);
            else if (code === 'ArrowRight') c = Math.min(COLS - 1, c + 1);
            else if (code === 'ArrowUp') r = Math.min(ROWS - 1, r + 1);
            else if (code === 'ArrowDown') r = Math.max(0, r - 1);
            else if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { tap(cursor); return true; }
            else return false;
            cursor = r * COLS + c;
            mark(cursorRing, cursor);
            return true;
          },
          update: function (dt) {
            // a swap: both flowers close, change colour, and open again
            for (var n = pops.length - 1; n >= 0; n--) {
              var p = pops[n];
              p.t += dt;
              var kk = Math.min(1, p.t / POP);
              if (kk >= 0.5 && !p.done) { p.done = true; var t = white[p.a]; white[p.a] = white[p.b]; white[p.b] = t; }
              scale[p.a] = scale[p.b] = 0.25 + 0.75 * Math.abs(1 - 2 * kk);
              draw(p.a); draw(p.b);
              if (kk >= 1) { pops.splice(n, 1); if (!pops.length) check(); }
            }
            // sorted: a ripple runs up the moon once
            if (wave >= 0) {
              wave += dt;
              for (var c = 0; c < N; c++) {
                if (!target[c] || c === picked) continue;
                var d = wave * 9 - Math.floor(c / COLS) - (c % COLS) * 0.35;
                scale[c] = 1 + (d > 0 && d < 3 ? 0.4 * Math.sin(d / 3 * Math.PI) : 0);
                draw(c);
              }
              if (wave > 2.2) wave = -1;
            }
          },
          leave: function () {
            settle();
            drag = null; keyboard = false; wave = -1;
            for (var c = 0; c < N; c++) if (scale[c] !== 1) { scale[c] = 1; draw(c); }
            setPicked(-1); mark(cursorRing, -1);
          },
          debug: function () { return { white: white.slice(), target: target.slice(), cols: COLS, rows: ROWS, pitch: PITCH, picked: picked, cursor: cursor, sorted: sorted, moving: pops.length > 0 }; }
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
      kind: 'full',
      puzzle: true,
      set: 'garden-stones',
      ring: { at: P(RING[0], RING[1]), facing: 135 },
      shard: { at: P(22.6, -3.6), from: P(MIDU, V0, WATER) },
      keep: keepOf([[MIDU - 1.8, V0, 1.5], [MIDU, V0, 1.5], [MIDU + 1.8, V0, 1.5], [RING[0], RING[1], 0.95], [22.6, -3.6, 0.5]]),
      terms: ['proximity', 'gestalt-psychology'],
      ced: ['2.1.A.4'],
      placard: {
        goal: 'Slide the stones along the pool until the row reads 3, 1, 4: a group of three, one on its own, then a group of four. Drag a stone, or Tab to one and press the left or right arrow key. The tablet behind the pool shows the goal.',
        saw: 'Eight identical stones in a row. Evenly spaced, they were just a row of eight. Slide a few together and the same eight stones turn into groups: three, one and four.',
        why: 'Proximity: things that are close together look like they belong together. The stones never changed, only the gaps between them, and the gaps alone were enough to make you see three groups and even read them as a number.\n\nYou use proximity all the time. It’s how the spaces in this sentence turn a stream of letters into words, and how the dots on a domino become a five.',
        tryThis: 'Make the row read 2, 2, 2, 2, then 4, 4. Then pull one stone slowly away from its group: how wide does the gap have to be before it stops belonging?'
      },
      views: [
        { id: 'see', label: 'See it', eye: P(MIDU, RING[1] - 0.5, 3.7), look: P(MIDU, V0, 0.4), fov: 46, hfov: 70 },
        { id: 'above', label: 'From above', eye: P(MIDU, V0 + 0.35, 7.6), look: P(MIDU, V0, 0.3), fov: 42, hfov: 46 },
        { id: 'level', label: 'Eye level', eye: P(RING[0], RING[1], 1.55), look: P(MIDU, V0, 0.4), fov: 55, hfov: 78 }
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

        var drag = null, focused = null, done = ctx.isSolved(), ui = {}, _pt = new V3();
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
        function evaluate() {
          var r = reads(), now = r.length === GOAL.length && r.every(function (n, j) { return n === GOAL[j]; });
          if (ui.reads) ui.reads.textContent = r.join(' · ');
          if (now && !done) ctx.solve();
          done = now;
        }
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
            draw(st);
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
            if (to >= lim[0] && to <= lim[1]) { st.place = st.x = to; draw(st); ringTo(st); evaluate(); }
            return true;
          },
          controls: function (el) {
            var box = document.createElement('span'), b = document.createElement('b');
            box.className = 'view-range';
            box.setAttribute('role', 'status');
            box.appendChild(document.createTextNode('Your row reads: '));
            box.appendChild(b);
            el.appendChild(box);
            ui.reads = b;
            evaluate();
          },
          leave: function () {
            if (drag) { drag.st.x = drag.st.place; draw(drag.st); drag = null; }
            focused = null; ringTo(null); ui = {};
          },
          debug: function () { return { places: stones.map(function (s) { return s.place; }), reads: reads(), goal: GOAL.slice(), solved: done }; }
        };
      }
    });
  })();
})();
