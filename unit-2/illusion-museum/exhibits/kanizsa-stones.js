/* Exhibit: the Kanizsa stones (a puzzle), full size, in the Gestalt Garden's south corner.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   Three dark stone discs lie on a pale round terrace, each with a 60° wedge cut out. A stone
   turns a sixth of a turn at a time (tap or click it; drag it round; ← → with the keyboard on
   it). With all three notches pointing at the middle, the notches' edges line up as the corners
   of a triangle and a bright triangle that isn't there appears on the paving (an illusory contour: Kanizsa's triangle).
   Solving it is the discovery: its card says what's going on only then. It gives one moon shard with the garden's two sorting
   puzzles of stones (set: 'garden-stones').
   How it behaves:
   - Nothing is ever drawn where the triangle is, but for the line that Trace the triangle shows on request, once it's solved.
   - The stones can still be turned once it's solved, to watch the triangle fall apart and come back.
   - The terrace is one even colour with no joints, and the stones are thin and cast no shadow:
     a shadow inside a notch, or a paving joint crossing the triangle, weakens the illusion.
   - The shard rises in the middle of the triangle.
   Drawn as one instanced mesh; the pieces the pointer and Tab pick are unseen discs over the
   stones (a material with visible: false is still hit by a ray). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(225), D2R = Math.PI / 180;
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var C = [32.6, -4.5], RING = [30.3, -2.7];          // the triangle's middle and the ring, (u, v)
  var SIDE_R = 1.4, STONE_R = 0.52, TH = 0.07;       // stones this far from the middle; a stone's radius and thickness
  var STEPS = 6, START = [2, 4, 3];                  // sixths of a turn away from pointing in
  var TERRACE = 2.3, LIFT = 0.014;
  var dl = Math.hypot(C[0] - RING[0], C[1] - RING[1]), DIR = [(C[0] - RING[0]) / dl, (C[1] - RING[1]) / dl];
  function turn(d, deg) { var c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; }
  var SPOTS = [0, 120, -120].map(function (a) { var d = turn(DIR, a); return [C[0] + d[0] * SIDE_R, C[1] + d[1] * SIDE_R]; });   // far, then the near pair

  M.exhibit({
    id: 'kanizsa-stones',
    title: 'Kanizsa stones',
    fox: 'There are three round stones with a piece missing. Have you tried turning them?',
    room: 'gestalt-garden',
    kind: 'full',
    puzzle: true,
    ring: { at: P(RING[0], RING[1]), facing: (225 + Math.atan2(DIR[1], DIR[0]) / D2R + 360) % 360 },
    shard: { at: P(C[0], C[1]) },
    keep: [[C, TERRACE + 0.15], [RING, 0.95]].map(function (c) { var p = F.at(c[0][0], c[0][1]); return [p[0], p[1], c[1]]; }),
    terms: ['closure', 'gestalt-psychology', 'figure-and-ground'],
    ced: ['2.1.A.4'],
    card: {
      start: { text: 'Turn the stones until a shape appears between them.', keys: 'Click a stone to turn it, or drag it round. With the keyboard, Tab picks a stone and the left and right arrow keys turn it.', touch: 'Tap a stone to turn it.' },
      why: 'There’s no triangle. Nothing is drawn between the stones, and the ground is one even color. Your brain would rather see one whole triangle than three stones that happen to line up, so it fills in the missing edges. That’s **closure**.',
      more: 'Closure is one of the **Gestalt** principles: you see organized wholes, not separate parts. Your brain also decides what lies in front. The triangle becomes the **figure**, and the stones and the ground go behind it, so it can even look a little brighter than the ground around it.',
      tip: 'Turn the stones until a shape appears',
      then: { title: 'Look at the edges', text: 'Trace the triangle shows where you’ve been filling it in. Turn one stone away and the triangle is gone.' }
    },
    set: 'garden-stones',
    views: [
      { id: 'see', label: 'See it', eye: P(C[0] - DIR[0] * 2.6, C[1] - DIR[1] * 2.6, 6.4), look: P(C[0], C[1], 0), fov: 42, hfov: 46 }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;
      var centre = new V3().fromArray(P(C[0], C[1], 0));
      var stoneMat = new THREE.MeshLambertMaterial({ color: pal.gardenBasalt }); stoneMat.name = 'kanizsa-stone';
      var paveMat = new THREE.MeshLambertMaterial({ color: pal.gardenPlaster, vertexColors: true }); paveMat.name = 'kanizsa-terrace';

      /* ---------- The terrace: one even colour, with a darker kerb ---------- */
      // (one mesh: the kerb is the same material, darkened through vertex colours)
      var disc = new THREE.CircleGeometry(TERRACE, 72).toNonIndexed(), kerb = new THREE.RingGeometry(TERRACE, TERRACE + 0.12, 72).toNonIndexed();
      function tone(g, c) { var n = g.attributes.position.count, a = new Float32Array(n * 3); for (var i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
      var terrace = THREE.mergeGeometries([tone(disc, new THREE.Color(1, 1, 1)), tone(kerb, pal.stoneDark.clone().multiplyScalar(0.92))], false);
      terrace.rotateX(-Math.PI / 2); terrace.translate(C[1], LIFT, -C[0]);
      var terraceMesh = new THREE.Mesh(terrace, paveMat);
      terraceMesh.receiveShadow = true;
      k.place(terraceMesh);

      /* ---------- The stones: discs with a wedge cut out, the wedge's middle along +x before turning ---------- */
      var shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(STONE_R * Math.cos(30 * D2R), STONE_R * Math.sin(30 * D2R));   // (an arc alone would start the outline over, without the middle)
      shape.absarc(0, 0, STONE_R, 30 * D2R, 330 * D2R, false);
      shape.closePath();
      var geo = new THREE.ExtrudeGeometry(shape, { depth: TH, bevelEnabled: false, curveSegments: 40 });
      geo.rotateX(-Math.PI / 2);   // flat on the ground: the outline's y → −z, its thickness → +y
      var stones = new THREE.InstancedMesh(geo, stoneMat, 3);
      stones.receiveShadow = true;   // no castShadow: a shadow in a notch would darken the triangle's corner
      stones.frustumCulled = false;
      k.object(stones);
      var hitMat = new THREE.MeshBasicMaterial({ visible: false });
      var start = ctx.isSolved() ? [0, 0, 0] : START;   // (solved on an earlier visit: as it was solved)
      var list = SPOTS.map(function (sp, i) {
        var pos = new V3().fromArray(P(sp[0], sp[1], LIFT));
        var home = Math.atan2(-(centre.z - pos.z), centre.x - pos.x);   // the turn about y that points the wedge at the middle
        var hit = new THREE.Mesh(new THREE.CylinderGeometry(STONE_R, STONE_R, TH + 0.1, 20), hitMat);
        hit.position.copy(pos).setY(TH / 2 + LIFT);
        k.object(hit);
        k.collide(new M.collision.Cyl(pos.x, pos.z, STONE_R, 0, TH));
        return { i: i, pos: pos, home: home, k: start[i], a: start[i] * Math.PI * 2 / STEPS, to: null, hit: hit };
      });
      var byHit = function (h) { return list.filter(function (s) { return s.hit === h; })[0] || null; };
      var _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _one = new V3(1, 1, 1), UP = new V3(0, 1, 0);
      function place(s) {
        stones.setMatrixAt(s.i, _m.compose(s.pos, _q.setFromAxisAngle(UP, s.home + s.a), _one));
        stones.instanceMatrix.needsUpdate = true;
      }
      list.forEach(place);

      // which stone has the keyboard: a bright ring round it
      var focusRing = new THREE.Mesh(new THREE.RingGeometry(STONE_R + 0.06, STONE_R + 0.13, 40), new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide }));
      focusRing.rotation.x = -Math.PI / 2; focusRing.visible = false; focusRing.position.copy(list[0].pos);   // (hidden, it waits on the terrace: the exhibit's box holds every piece, engine/sight.js)
      k.object(focusRing);

      /* ---------- The triangle's outline: three thin strips between the stones, shown only on request ---------- */
      var lineMat = new THREE.MeshBasicMaterial({ color: pal.moonGlow, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
      var strips = [];
      list.forEach(function (s, i) {
        var t = list[(i + 1) % 3], d = new V3().subVectors(t.pos, s.pos), len = d.length() - 2 * STONE_R;
        var g = new THREE.PlaneGeometry(len, 0.05); g.rotateX(-Math.PI / 2);
        g.rotateY(Math.atan2(-d.z, d.x));
        g.translate((s.pos.x + t.pos.x) / 2, LIFT + 0.01, (s.pos.z + t.pos.z) / 2);
        strips.push(g);
      });
      var outline = new THREE.Mesh(THREE.mergeGeometries(strips, false), lineMat);
      outline.visible = false; outline.renderOrder = 2;
      k.object(outline);

      var traced = false, ui = {}, drag = null, aligned = ctx.isSolved();
      function pointing() { return list.every(function (s) { return s.to == null && ((s.k % STEPS) + STEPS) % STEPS === 0; }); }
      function showOutline() {
        lineMat.opacity = traced ? 0.9 : 0; outline.visible = traced;
      }
      function setTraced(on) {
        traced = on;
        if (ui.trace) ui.trace.setAttribute('aria-pressed', on ? 'true' : 'false');
        showOutline();
      }
      function settle(s) {   // a stone has stopped on a notch
        s.to = null; s.a = s.k * Math.PI * 2 / STEPS; place(s);
        var now = pointing();
        if (now && !aligned) ctx.solve();
        aligned = now;
      }
      function step(s, n) {
        s.k += n; turned();
        if (ctx.reduced()) settle(s); else s.to = s.k * Math.PI * 2 / STEPS;
      }
      function turned() { if (!ctx.isSolved()) ctx.line(''); }   // (the line that says how has done its work)
      function sync() { if (ui.trace) ui.trace.hidden = !ctx.isSolved(); }

      return {
        pieces: list.map(function (s) { return s.hit; }),
        grab: function (piece, point) {
          var s = byHit(piece);
          if (!s) return false;
          if (s.to != null) { s.a = s.to; s.to = null; place(s); }
          drag = { s: s, moved: 0, last: Math.atan2(-(point.z - s.pos.z), point.x - s.pos.x) };
          return true;
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !drag || !ray) return;
          drag.moved += Math.abs(dx) + Math.abs(dy);
          if (drag.moved < 8) return;   // a tap wobbles a little
          var t = (LIFT + TH - ray.origin.y) / ray.direction.y;
          if (!(t > 0)) return;
          var x = ray.origin.x + ray.direction.x * t, z = ray.origin.z + ray.direction.z * t, s = drag.s;
          if (Math.hypot(x - s.pos.x, z - s.pos.z) < 0.12) return;   // too near the middle to say which way
          var a = Math.atan2(-(z - s.pos.z), x - s.pos.x), d = a - drag.last;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          drag.last = a; s.a += d; place(s); turned();
        },
        drop: function (piece) {
          var s = byHit(piece), d = drag;
          drag = null;
          if (!s || !d) return;
          if (d.moved < 8) { step(s, 1); return; }                       // a tap: one notch on
          s.k = Math.round(s.a / (Math.PI * 2 / STEPS));                 // a drag: the nearest notch
          if (ctx.reduced()) settle(s); else s.to = s.k * Math.PI * 2 / STEPS;
        },
        focus: function (piece) {
          var s = byHit(piece);
          focusRing.visible = !!s;
          if (s) focusRing.position.copy(s.pos).setY(LIFT + 0.012);
        },
        key: function (code, view, piece) {
          var s = byHit(piece);
          if (!s) return false;
          if (code === 'ArrowRight' || code === 'ArrowDown' || code === 'Space' || code === 'Enter') { step(s, 1); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowUp') { step(s, -1); return true; }
          return false;
        },
        update: function (dt) {
          list.forEach(function (s) {
            if (s.to == null) return;
            var d = s.to - s.a, m = dt * 5.5;
            if (Math.abs(d) <= m) settle(s); else { s.a += Math.sign(d) * m; place(s); }
          });
        },
        controls: function (el) {
          ui.trace = document.createElement('button');
          ui.trace.type = 'button'; ui.trace.className = 'btn alt'; ui.trace.textContent = 'Trace the triangle';
          ui.trace.addEventListener('click', function () { setTraced(!traced); });
          el.appendChild(ui.trace);
          setTraced(traced); sync();
        },
        solved: function () { sync(); },
        debug: function () { return { turns: list.map(function (s) { return ((s.k % STEPS) + STEPS) % STEPS; }), steps: STEPS, aligned: aligned, traced: traced, outline: outline.visible }; },
        leave: function () {
          list.forEach(function (s) { if (s.to != null) { s.to = null; s.a = s.k * Math.PI * 2 / STEPS; place(s); } });
          drag = null; ui = {}; setTraced(false);
          aligned = pointing();
          if (aligned) ctx.solve();
        },
        again: function () { list.forEach(function (s, i) { s.k = START[i]; s.a = s.k * Math.PI * 2 / STEPS; place(s); }); aligned = false; }
      };
    }
  });
})();
