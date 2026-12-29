/* Exhibit: the broken square (a puzzle, Find the spot), in the rotunda south-east of the start.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   Four beams on posts, each at its own distance from one spot and scaled to fill the same place
   in the view from there, so from that spot (and only there) they close into a square. There is
   no ring to start with: the player finds the spot by walking and turning the camera, and the
   puzzle is solved when the walking camera has stayed within WITHIN of it for HOLD seconds
   (engine/puzzles.js, checkSpots). The Traveler then takes the last step, so that the square closes
   exactly (settle), the beams glow, a moon shard rises under the square and the ring appears where
   she stands.

   The spot is where the follow camera sits (5 m back, 16° down: engine/controller.js CAM) when the
   character stands on RING facing FACING with the camera's default pitch and zoom, so a player
   who never touches the camera can still find it by walking. The square is seen a little above
   the middle of the view (its centre 3° below level from the camera, the camera looking 16° down
   at the head), so the character never covers it, and it frames the auditory room's shut door. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var RING = [3, 0, 3], FACING = 135;        // where the character stands when the square lines up
  var CAM_BACK = 5 * Math.cos(16 * D2R), CAM_UP = 1.55 + 5 * Math.sin(16 * D2R);   // engine/controller.js CAM: dist, pitch, height
  var D0 = 9, ELEV = -3 * D2R, HALF = 8 * D2R;   // the square: its distance, the angle down to it, its half-size (as seen)
  var BEAM_T = 0.15;                         // a beam's thickness at D0
  var WITHIN = 0.75, HOLD = 0.45;            // how near the camera must be (m), and for how long (s)
  // each edge: [along r, along u' (half-sides), vertical?, distance from the spot]
  var EDGES = [[0, 1, false, 12], [1, 0, true, 8.2], [0, -1, false, 7], [-1, 0, true, 10.4]];

  var f = [Math.sin(FACING * D2R), 0, -Math.cos(FACING * D2R)];   // facing, on the floor
  var r = [-f[2], 0, f[0]];                                       // to the right
  function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  var EYE = add(add(RING, f, -CAM_BACK), [0, 1, 0], CAM_UP);
  var dir = [f[0] * Math.cos(ELEV), Math.sin(ELEV), f[2] * Math.cos(ELEV)];     // from the spot to the square's centre
  var up2 = [-f[0] * Math.sin(ELEV), Math.cos(ELEV), -f[2] * Math.sin(ELEV)];   // the square's "up", square to dir
  var C0 = add(EYE, dir, D0), H = D0 * Math.tan(HALF);
  var UNDER = [C0[0], 0, C0[2]];             // the floor under the square's centre: the shard rises here

  M.exhibit({
    id: 'broken-square',
    title: 'Broken square',
    fox: 'Someone has hung painted beams in the air. Have you had a good look at them?',
    room: 'hub',
    kind: 'full',
    puzzle: true,
    ring: { at: RING, facing: FACING },
    spot: { eye: EYE, look: C0, within: WITHIN, angle: 25, hold: HOLD, settle: true },
    shard: { at: UNDER },
    terms: ['linear-perspective', 'relative-size', 'top-down-processing'],
    ced: ['2.1.B.2', '2.1.A.1'],
    placard: {
      saw: 'From one spot, four scattered beams close into a perfect square. Take a step and it falls apart: the beams are at different distances, they’re different sizes, and they stand on posts of different heights.',
      why: 'Your eye only gets a flat picture, and a flat picture doesn’t say how far away anything is. Each beam here is farther away than the one before it, and bigger by just as much, so from this spot all four land in your view exactly where the four sides of one square would.\n\nYour brain goes with the simplest explanation of that picture (top-down processing): four lines whose ends meet are one square, all at one distance. Relative size and linear perspective usually tell you how far away things are, but here they were set up to agree with the wrong answer.',
      tryThis: 'Look From the side to see where the beams really are, then drag the picture to turn it. From anywhere but the spot, the square stays broken.'
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: C0, fov: 55 },
      { id: 'side', label: 'From the side', eye: add(add(C0, r, -8), [0, 1, 0], 1.2), look: C0, fov: 55, orbit: { pitch: [5, 70] } },
      { id: 'both', label: 'Side by side', split: ['see', 'side'] }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, C = M.collision;
      var beam = new THREE.MeshLambertMaterial({ color: ctx.pal.beam, emissive: ctx.pal.moon.clone(), emissiveIntensity: 0 });
      beam.name = 'broken-square';
      var R = new THREE.Vector3().fromArray(r), U = new THREE.Vector3().fromArray(up2), Dv = new THREE.Vector3().fromArray(dir);
      var basis = new THREE.Matrix4().makeBasis(R, U, Dv.clone().negate());   // box x along r, y along the square's up
      EDGES.forEach(function (e) {
        var c0 = add(add(C0, r, e[0] * H), up2, e[1] * H), s = e[3] / D0;
        var c = add(EYE, [c0[0] - EYE[0], c0[1] - EYE[1], c0[2] - EYE[2]], s);
        var len = (2 * H + BEAM_T) * s, th = BEAM_T * s;
        var g = e[2] ? new THREE.BoxGeometry(th, len, th) : new THREE.BoxGeometry(len, th, th);
        g.applyMatrix4(basis); g.translate(c[0], c[1], c[2]);
        k.addWorld(g, beam);
        // the beam's shape (an upright box round it is close enough: they hardly tilt)
        var hy = e[2] ? len / 2 : th / 2, hx = e[2] ? th / 2 : len / 2;
        k.collide(new C.Box(new THREE.Vector3(c[0], c[1], c[2]), R.clone(), new THREE.Vector3(0, 1, 0), new THREE.Vector3(r[2], 0, -r[0]), new THREE.Vector3(hx, hy, th / 2)));
        // a thin dark post from the floor to the beam's lower end, on a small foot
        var top = c[1] - hy;
        var post = new THREE.CylinderGeometry(0.035, 0.05, top, 8); post.translate(c[0], top / 2, c[2]);
        k.addWorld(post, k.mat.stoneDark);
        var foot = new THREE.CylinderGeometry(0.2, 0.24, 0.08, 10); foot.translate(c[0], 0.04, c[2]);
        k.addWorld(foot, k.mat.stoneDark);
        k.collide(new C.Cyl(c[0], c[2], 0.12, 0, top));
      });
      // once solved: a glow that rises and settles to a faint moonlit sheen (at once under reduced motion)
      var glowT = -1;
      function sheen() { beam.emissiveIntensity = 0.06; }
      ctx.animate(function (t, dt) {
        if (glowT < 0) return;
        glowT += dt;
        var k1 = Math.min(1, glowT / 1.6);
        beam.emissiveIntensity = 0.06 + 0.3 * Math.sin(k1 * Math.PI);
        if (k1 >= 1) { glowT = -1; sheen(); }
      });
      if (ctx.isSolved()) sheen();
      return {
        solved: function () { sheen(); glowT = 0; }   // ctx.animate never runs under reduced motion, which keeps the sheen
      };
    }
  });
})();
