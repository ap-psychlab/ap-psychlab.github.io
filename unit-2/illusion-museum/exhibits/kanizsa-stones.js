/* Exhibit: the Kanizsa stones (a puzzle), full size, in the Gestalt Garden's south corner.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   Three dark stone discs lie on a pale round terrace, each with a 60° wedge cut out. A stone
   turns a sixth of a turn at a time (tap or click it; drag it round; ← → with the keyboard on
   it). With all three notches pointing at the middle, the notches' edges line up as the corners
   of a triangle and a bright triangle that isn't there appears on the paving (an illusory contour: Kanizsa's triangle).
   Solving it is the discovery, so the placard shows only the goal until then.
   How it behaves:
   - Nothing is ever drawn where the triangle is. When it's solved, a faint line runs round the
     three sides once and fades (not under reduced motion), and Trace the triangle shows it on request.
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
    hint: { keys: 'Stones: click one to turn it a notch, or drag it round.', touch: 'Stones: tap one to turn it a notch.' },
    placard: {
      goal: 'Turn the three stones: tap one to turn it a notch, or drag it round. Something is hiding between them.',
      goalOnly: true,
      saw: 'Three dark stones, each with a wedge cut out. When all three notches point inward, a pale triangle appears, lying on top of the stones. It has sharp edges, and it can even look a little brighter than the paving around it.',
      why: 'There is no triangle. The paving is one even color all the way across, and nothing is drawn between the stones. (Trace the triangle shows where you’ve been filling it in.)\n\nYour brain prefers the simple story, one pale triangle lying on top of three whole discs, to the odd one, three notched stones that just happen to line up. So it fills in the missing edges. That’s closure: completing a whole figure from pieces. Gestalt psychologists used pictures like this to show that you perceive organized wholes, not separate parts.',
      tryThis: 'Turn one stone a notch away and watch the triangle fall apart, then bring it back. Look From above, where it’s strongest, and try covering one stone with your thumb.'
    },
    views: (function () {
      var e = [RING[0] + DIR[0] * 0.9, RING[1] + DIR[1] * 0.9];
      return [
        { id: 'see', label: 'See it', eye: P(e[0], e[1], 5), look: P(C[0], C[1], 0.1), fov: 50, hfov: 56 },
        { id: 'above', label: 'From above', eye: P(C[0] - DIR[0] * 0.4, C[1] - DIR[1] * 0.4, 8), look: P(C[0], C[1], 0), fov: 40, hfov: 40 },
        { id: 'level', label: 'Eye level', eye: P(RING[0], RING[1], 1.55), look: P(C[0], C[1], 0.1), fov: 55, hfov: 60 }
      ];
    })(),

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

      var traced = false, pulse = -1, ui = {}, drag = null, aligned = ctx.isSolved();
      function pointing() { return list.every(function (s) { return s.to == null && ((s.k % STEPS) + STEPS) % STEPS === 0; }); }
      function showOutline() {
        var a = traced ? 0.9 : pulse >= 0 ? 0.9 * Math.sin(Math.min(1, pulse / 2.6) * Math.PI) : 0;
        lineMat.opacity = a; outline.visible = a > 0.01;
      }
      function setTraced(on) {
        traced = on;
        if (ui.trace) ui.trace.setAttribute('aria-pressed', on ? 'true' : 'false');
        showOutline();
      }
      function settle(s) {   // a stone has stopped on a notch
        s.to = null; s.a = s.k * Math.PI * 2 / STEPS; place(s);
        var now = pointing();
        if (now && !aligned) {   // the triangle has just appeared: the line runs round it once
          ctx.solve();
          if (!ctx.reduced() && !traced) { pulse = 0; showOutline(); }
        }
        aligned = now;
      }
      function step(s, n) {
        s.k += n;
        if (ctx.reduced()) settle(s); else s.to = s.k * Math.PI * 2 / STEPS;
      }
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
          drag.last = a; s.a += d; place(s);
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
          if (pulse >= 0) { pulse += dt; if (pulse > 2.6) pulse = -1; showOutline(); }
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
          drag = null; pulse = -1; ui = {}; setTraced(false);
          aligned = pointing();
          if (aligned) ctx.solve();
        }
      };
    }
  });
})();
