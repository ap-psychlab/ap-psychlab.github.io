/* Room: the rotunda (the hub). Registers with APPSYCH_MUSEUM (format: registry.js).
   Step 5 stand-in: the floor, the drum's wall panels with the four arches on the compass axes,
   and the 16 columns, at the plan's sizes. Step 6 replaces build() with the real rotunda
   (dome, ruins, light shafts, niches and doors), built from the style test's code. */
(function () {
  'use strict';
  var R = 15;            // rotunda inner radius (m)
  var DRUM_H = 13;       // drum wall height
  var ARCH_W = 4.8, ARCH_H = 8;
  var COL_R = 13.7;      // columns stand this far from the centre
  var BROKEN = [213.75, 236.25, 258.75];   // columns broken off (bearings)

  function circle(r, n) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2;
      pts.push([+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2)]);
    }
    return pts;
  }

  APPSYCH_MUSEUM.room({
    id: 'hub',
    name: 'Rotunda',
    sub: 'start',
    order: 0,
    kind: 'hub',
    outline: [circle(R, 48)],
    warps: [{ id: 'rotunda', name: 'Rotunda', at: [1.2, 0, 0], facing: 0 }],
    start: 'rotunda',

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, g = ctx.group;
      var stone = new THREE.MeshLambertMaterial({ color: pal.stone });
      var stoneDark = new THREE.MeshLambertMaterial({ color: pal.stoneDark });

      // Ground outside the drum, fading into the haze
      var ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshLambertMaterial({ color: pal.grassDeep.clone().lerp(pal.haze, 0.35) }));
      ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02;
      g.add(ground);

      // Floor: a disc of slabs in two tones, with a ring of darker stone at the wall
      var floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 96), new THREE.MeshLambertMaterial({ color: pal.floorA }));
      floor.rotation.x = -Math.PI / 2;
      g.add(floor);
      var inner = new THREE.Mesh(new THREE.RingGeometry(4.5, 5.1, 96), new THREE.MeshLambertMaterial({ color: pal.floorB }));
      inner.rotation.x = -Math.PI / 2; inner.position.y = 0.005;
      g.add(inner);

      // Drum: 16 panels around the wall; the four on the compass axes are arches
      var seg = 2 * (R + 0.6) * Math.tan(Math.PI / 16) + 0.05;   // panel width at the wall's middle
      for (var k = 0; k < 16; k++) {
        var f = APPSYCH_MUSEUM.frame(k * 22.5);
        var mid = f.at(R + 0.6, 0);
        var arch = k % 4 === 0;
        var pieces = arch
          ? [[(seg - ARCH_W) / 2, DRUM_H, -(seg + ARCH_W) / 4], [(seg - ARCH_W) / 2, DRUM_H, (seg + ARCH_W) / 4], [ARCH_W, DRUM_H - ARCH_H, 0, ARCH_H]]
          : [[seg, DRUM_H, 0]];
        pieces.forEach(function (pc) {
          var m = new THREE.Mesh(new THREE.BoxGeometry(pc[0], pc[1], 1.2), stone);
          var y0 = pc[3] || 0;
          m.position.set(mid[0] + f.x(0, pc[2]), y0 + pc[1] / 2, mid[1] + f.z(0, pc[2]));
          m.rotation.y = f.yaw;
          g.add(m);
        });
      }
      // A cornice ring along the top of the drum
      var cornice = new THREE.Mesh(new THREE.TorusGeometry(R + 0.1, 0.35, 8, 96), stoneDark);
      cornice.rotation.x = Math.PI / 2; cornice.position.y = DRUM_H;
      g.add(cornice);

      // Columns (three broken off)
      var shaft = new THREE.CylinderGeometry(0.5, 0.58, 1, 20);
      var base = new THREE.BoxGeometry(1.3, 0.5, 1.3);
      for (var c = 0; c < 16; c++) {
        var b = 11.25 + c * 22.5, p = APPSYCH_MUSEUM.frame(b).at(COL_R, 0);
        var h = BROKEN.indexOf(b) >= 0 ? 2 + ctx.rng() * 3 : DRUM_H - 0.5;
        var col = new THREE.Mesh(shaft, stone);
        col.scale.y = h; col.position.set(p[0], h / 2, p[1]);
        var bs = new THREE.Mesh(base, stoneDark);
        bs.position.set(p[0], 0.25, p[1]);
        g.add(col, bs);
      }
    }
  });
})();
