/* Test exhibits: one of each kind, registered only with ?dev (format: registry.js, EXHIBIT).
   They prove the exhibit system (step 8) and stay as fixtures for later checks; they aren't part
   of the museum, so players never see them.
   - test-cube (pedestal, Depth bay 3 east, the spare nook): a wire cube turning in its own
     space. Seen straight on through a narrow lens it can be seen turning either way (a Necker
     cube); From above (a wide lens, so perspective shows the near edges) and Walk around settle
     it. Its controls: Pause / Turn; drag or ← → turns it by hand; Space starts and stops it.
   - test-anamorph (full size, in the rotunda, south-east of the start): four beams at different
     distances that line up into a square from the ring's eye point only. */
(function () {
  'use strict';
  if (!/[?&]dev(?:[=&]|$)/.test(location.search)) return;
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  // twelve edges of a cube of side s, as thin boxes (uniform width: no thickness cue)
  function wireCube(THREE, s, w, mat) {
    var g = new THREE.Group(), h = s / 2;
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (ax) {
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (c) {
        var size = ax.map(function (a) { return a ? s + w : w; });
        var m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
        var pos = [0, 0, 0], k = 0;
        for (var i = 0; i < 3; i++) if (!ax[i]) pos[i] = c[k++] * h;
        m.position.fromArray(pos);
        g.add(m);
      });
    });
    return g;
  }

  M.exhibit({
    id: 'test-cube',
    title: 'Test: turning cube',
    room: 'depth',
    kind: 'pedestal',
    slot: { bay: 3, side: 'right' },
    terms: ['monocular-depth-cues', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.A.1'],
    placard: {
      saw: 'A wire cube turning on the spot. Straight on, it can seem to turn one way and then suddenly the other.\n\nThis is a test exhibit: it checks the jump into a pedestal’s own space, the views and this placard.',
      why: 'Through a narrow lens there is almost no perspective, and every edge is the same width and colour, so nothing shows which edges are nearer. Your brain picks one reading and can flip to the other at any moment.',
      tryThis: 'Pause it, then turn it slowly by dragging. Then look From above, where perspective makes the near edges bigger.'
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 1.9, 20], look: [0, 0, 0], fov: 12 },
      { id: 'above', label: 'From above', eye: [0, 5.5, 3.2], look: [0, 0, 0], fov: 50 },
      { id: 'around', label: 'Walk around', eye: [5, 2.5, 6], look: [0, 0, 0], fov: 40, orbit: { pitch: [5, 75] } },
      { id: 'both', label: 'Side by side', split: ['see', 'above'] }
    ],
    build: function (ctx) {
      // the small model on the pedestal: the cube on a rod, turning slowly (not under reduced motion)
      var THREE = ctx.THREE, k = ctx.kit;
      var rod = new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6); rod.translate(0, 0.1, 0);
      k.add(rod, k.mat.stoneDark, { shadow: false });
      var cube = wireCube(THREE, 0.32, 0.018, new THREE.MeshLambertMaterial({ color: ctx.pal.robeLine }));
      cube.position.y = 0.39;
      k.place(cube);
      ctx.animate(function (t) { cube.rotation.y = t * 0.5; });
    },
    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.1));
      var key = new THREE.DirectionalLight(pal.sun, 1.6); key.position.set(3, 6, 4); sc.add(key);
      var floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshLambertMaterial({ color: pal.stoneDark }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -1.8; sc.add(floor);
      var cube = wireCube(THREE, 2, 0.07, new THREE.MeshBasicMaterial({ color: pal.stone }));
      sc.add(cube);
      var turning = !sctx.reduced(), angle = 0.5, btn = null;
      function label() { if (btn) btn.textContent = turning ? 'Pause' : 'Turn'; }
      return {
        update: function (dt) { if (turning) angle += dt * 30 * D2R; cube.rotation.y = angle; },
        controls: function (el) {
          btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'btn alt';
          btn.addEventListener('click', function () { turning = !turning; label(); });
          label();
          el.appendChild(btn);
        },
        drag: function (dx) { angle += dx * 0.01; },
        key: function (code) {
          if (code === 'Space') { turning = !turning; label(); return true; }
          if (code === 'ArrowLeft') { angle -= 15 * D2R; return true; }
          if (code === 'ArrowRight') { angle += 15 * D2R; return true; }
          return false;
        },
        leave: function () { turning = !sctx.reduced(); }
      };
    }
  });

  // The anamorphic square: four beams, each at its own distance, scaled to fill the same place in
  // the view from the eye point
  var RING_AT = [5, 0, 3], FACING = 135, EYE = 1.6, D0 = 5, SIDE = 1.2;
  var f = [Math.sin(FACING * D2R), 0, -Math.cos(FACING * D2R)], r = [-f[2], 0, f[0]];
  var E = [RING_AT[0], EYE, RING_AT[2]];
  function along(p, d, k) { return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k]; }
  var C0 = along(E, f, D0), UP = [0, 1, 0];
  M.exhibit({
    id: 'test-anamorph',
    title: 'Test: broken square',
    room: 'hub',
    kind: 'full',
    ring: { at: RING_AT, facing: FACING },
    terms: ['linear-perspective', 'relative-size', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.A.1'],
    placard: {
      saw: 'From the ring, four beams make a neat square. From anywhere else they fall apart.\n\nThis is a test exhibit: it checks a full-size exhibit’s locked camera, its views and this placard.',
      why: 'Each beam is at a different distance, and the farther ones are bigger, so all four fill the same place in your view from one spot. Your brain assumes the corners touch, because a square is the simplest shape that fits.'
    },
    views: [
      { id: 'see', label: 'See it', eye: E, look: C0, fov: 50 },
      { id: 'side', label: 'From the side', eye: along(along(C0, r, 7), UP, 1), look: C0, fov: 50 },
      { id: 'around', label: 'Walk around', eye: along(along(C0, r, 7), UP, 1), look: C0, fov: 50, orbit: { pitch: [5, 70] } },
      { id: 'both', label: 'Side by side', split: ['see', 'side'] }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, C = M.collision;
      var beam = new THREE.MeshLambertMaterial({ color: ctx.pal.robe });
      var ry = Math.atan2(-r[2], r[0]);   // turns the box's x onto r
      // [edge centre at D0 (offset from C0 along r and up), vertical?, distance]
      [[[0, SIDE / 2], false, 3.5], [[SIDE / 2, 0], true, 6], [[0, -SIDE / 2], false, 4.5], [[-SIDE / 2, 0], true, 5.5]].forEach(function (e) {
        var c0 = along(along(C0, r, e[0][0]), UP, e[0][1]), s = e[2] / D0;
        var c = [E[0] + (c0[0] - E[0]) * s, E[1] + (c0[1] - E[1]) * s, E[2] + (c0[2] - E[2]) * s];
        var len = (SIDE + 0.08) * s, th = 0.08 * s;
        if (e[1]) k.box(c[0], c[1], c[2], th, len, th, beam, { ry: ry });
        else k.box(c[0], c[1], c[2], len, th, th, beam, { ry: ry });
        // a post from the floor to the beam's lower end
        var top = c[1] - (e[1] ? len / 2 : th / 2);
        var post = new THREE.CylinderGeometry(0.035, 0.05, top, 8); post.translate(c[0], top / 2, c[2]);
        k.add(post, k.mat.stoneDark);
        k.collide(new C.Cyl(c[0], c[2], 0.08, 0, top));
      });
      return {};
    }
  });
})();
