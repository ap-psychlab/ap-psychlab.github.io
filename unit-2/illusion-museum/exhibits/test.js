/* A test exhibit, registered only with ?dev (format: registry.js, EXHIBIT and PUZZLES).
   It's a fixture for checking the exhibit system; it isn't part of the museum, so players never see it.
   - test-dials (a pedestal puzzle, the dome's north-west nook, spare): three dials to turn until every arrow points up. It
     checks pieces picked by the pointer, Tab and the arrow keys (the focused dial gets a bright ring), the goal-only placard
     and the shard. */
(function () {
  'use strict';
  if (!/[?&]dev(?:[=&]|$)/.test(location.search)) return;
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;

  // A puzzle with pieces: three dials to turn until every arrow points up. It checks picking
  // pieces with the pointer, Tab and the arrow keys, the goal-only placard and ctx.solve().
  M.exhibit({
    id: 'test-dials',
    title: 'Test: three dials',
    room: 'depth-annex',
    kind: 'pedestal',
    slot: { nook: 315 },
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
      { id: 'around', label: 'Move the camera', eye: [3, 2, 6.5], look: [0, 0, 0], fov: 40, orbit: { pitch: [5, 60] } }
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
