/* Test exhibits, registered only with ?dev (format: registry.js, EXHIBIT and PUZZLES).
   They prove the exhibit system (step 8) and stay as fixtures for later checks; they aren't part
   of the museum, so players never see them.
   - test-cube (pedestal, Motion bay 1 west, a spare nook; in Depth bay 3 east until step 10e): a wire cube turning in its own
     space. Seen straight on through a narrow lens it can be seen turning either way (a Necker
     cube); From above (a wide lens, so perspective shows the near edges) and Walk around settle
     it. Its controls: Pause / Turn; drag or ← → turns it by hand; Space starts and stops it.
   - test-dials (a pedestal puzzle, Depth bay 2 west, until the spinning silhouette needs it):
     three dials to turn until every arrow points up. It checks pieces picked by the pointer, Tab
     and the arrow keys (the focused dial gets a bright ring), the goal-only placard and the shard.
   The broken square, the step 8 test of a full-size exhibit, is now a real puzzle
   (exhibits/broken-square.js). */
(function () {
  'use strict';
  if (!/[?&]dev(?:[=&]|$)/.test(location.search)) return;
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  // twelve edges of a cube of side s, as thin boxes (uniform width: no thickness cue), merged into one mesh (as twelve
  // they were 11 draw calls more wherever the nook was in sight, which no player's museum has)
  function wireCube(THREE, s, w, mat) {
    var g = new THREE.Group(), h = s / 2, edges = [];
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (ax) {
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (c) {
        var size = ax.map(function (a) { return a ? s + w : w; });
        var e = new THREE.BoxGeometry(size[0], size[1], size[2]);
        var pos = [0, 0, 0], k = 0;
        for (var i = 0; i < 3; i++) if (!ax[i]) pos[i] = c[k++] * h;
        e.translate(pos[0], pos[1], pos[2]);
        edges.push(e);
      });
    });
    g.add(new THREE.Mesh(THREE.mergeGeometries(edges, false), mat));
    return g;
  }

  M.exhibit({
    id: 'test-cube',
    title: 'Test: turning cube',
    room: 'motion',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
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

  // A puzzle with pieces: three dials to turn until every arrow points up. It checks picking
  // pieces with the pointer, Tab and the arrow keys, the goal-only placard and ctx.solve().
  M.exhibit({
    id: 'test-dials',
    title: 'Test: three dials',
    room: 'depth',
    kind: 'pedestal',
    slot: { bay: 2, side: 'left' },
    puzzle: true,
    terms: ['top-down-processing'],
    ced: ['2.1.A.1'],
    placard: {
      goal: 'Turn all three arrows so they point straight up.',
      goalOnly: true,
      saw: 'Three dials, each with an arrow, now all pointing up.\n\nThis is a test puzzle: it checks picking pieces by mouse, touch and keyboard, this placard and the moon shard.',
      why: 'Nothing to explain: it’s a test.'
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 0.4, 7.5], look: [0, 0, 0], fov: 40 },
      { id: 'around', label: 'Walk around', eye: [3, 2, 6.5], look: [0, 0, 0], fov: 40, orbit: { pitch: [5, 60] } }
    ],
    build: function (ctx) {
      // the small model: three discs on a slab
      var THREE = ctx.THREE, k = ctx.kit;
      k.box(0, 0.16, -0.05, 0.62, 0.3, 0.05, k.mat.stoneDark, { collide: false });
      [-0.2, 0, 0.2].forEach(function (x) {
        var d = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16); d.rotateX(Math.PI / 2); d.translate(x, 0.16, -0.01);
        k.add(d, k.mat.stone);
      });
    },
    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      sc.add(new THREE.HemisphereLight(pal.skyLight, pal.bounce, 1.2));
      var key = new THREE.DirectionalLight(pal.sun, 1.4); key.position.set(2, 4, 6); sc.add(key);
      var board = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2, 0.2), new THREE.MeshLambertMaterial({ color: pal.stoneDark }));
      board.position.z = -0.25; sc.add(board);
      var START = [2, 5, 3], dials = [], turns = START.slice();   // in eighths of a turn
      var arrowShape = new THREE.Shape([[-0.08, -0.5], [0.08, -0.5], [0.08, 0.15], [0.22, 0.15], [0, 0.48], [-0.22, 0.15], [-0.08, 0.15]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
      [-1.6, 0, 1.6].forEach(function (x, i) {
        var g = new THREE.Group();
        g.position.set(x, 0, 0);
        var mat = new THREE.MeshLambertMaterial({ color: pal.stone, emissive: pal.ring.clone(), emissiveIntensity: 0 });
        var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 40), mat);
        disc.rotation.x = Math.PI / 2;
        var arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape), new THREE.MeshLambertMaterial({ color: pal.robe }));
        arrow.position.z = 0.1;
        var ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 40), new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false }));
        ring.position.z = 0.02; ring.visible = false;
        g.add(disc, arrow, ring);
        g.userData = { mat: mat, ring: ring, i: i };
        g.rotation.z = -turns[i] * Math.PI / 4;
        sc.add(g); dials.push(g);
      });
      function done() { return turns.every(function (t) { return ((t % 8) + 8) % 8 === 0; }); }
      function snap(g) {
        var i = g.userData.i;
        turns[i] = Math.round(-g.rotation.z / (Math.PI / 4));
        g.rotation.z = -turns[i] * Math.PI / 4;
        if (done()) { sctx.solve(); dials.forEach(function (d) { d.userData.mat.emissiveIntensity = 0.25; }); }
      }
      return {
        pieces: dials,
        grab: function () { return !sctx.isSolved(); },
        drag: function (dx, dy, view, piece) { if (piece) piece.rotation.z -= dx * 0.012; },
        drop: function (piece) { snap(piece); },
        focus: function (piece) { dials.forEach(function (d) { d.userData.ring.visible = d === piece; }); },
        key: function (code, view, piece) {
          if (!piece || sctx.isSolved()) return false;
          if (code === 'ArrowRight' || code === 'ArrowUp') { piece.rotation.z -= Math.PI / 4; snap(piece); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowDown') { piece.rotation.z += Math.PI / 4; snap(piece); return true; }
          return false;
        }
      };
    }
  });
})();
