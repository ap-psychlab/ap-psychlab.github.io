/* Hall of Illusions — the elevator's cage: APPSYCH_MUSEUM.lift
 *
 * Load after registry.js. The model only: a round stone roof on four slim posts over a round floor, open on every side, with a pale
 * ring of light under the roof. One comes up out of the rotunda's floor with the moon circle on its roof, and another stands in the
 * basement under its shaft (rooms/basement.js); engine/basement.js moves both.
 *
 *   var cage = APPSYCH_MUSEUM.lift.create(THREE, pal)
 *   cage.root        a THREE.Group, its floor's middle at the origin
 *   cage.glow(on)    the ring of light under the roof
 *   APPSYCH_MUSEUM.lift.LIFT   { R, CLEAR, H, POST }: the roof's radius (the moon circle and its rim lie on it), the height under it, the
 *                    height of its top, and where the posts stand (metres from the middle, on the diagonals)
 * Two meshes: the stone, colored by vertex, and the ring, unlit. Neither casts a shadow.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var LIFT = { R: 0.92, CLEAR: 2.72, H: 3.0, POST: 0.82 };

  function create(THREE, pal) {
    var parts = [];
    function put(g, color) {
      g = g.index ? g.toNonIndexed() : g;
      g.deleteAttribute('uv');
      var n = g.attributes.position.count, c = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) color.toArray(c, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      parts.push(g);
    }
    function drum(r0, r1, y0, y1, color, x, z, n) { var g = new THREE.CylinderGeometry(r1, r0, y1 - y0, n || 48); g.translate(x || 0, (y0 + y1) / 2, z || 0); put(g, color); }
    var L = LIFT, pale = pal.column, dark = pal.stoneDark;
    drum(L.R, L.R, L.CLEAR + 0.06, L.H - 0.004, pale);
    drum(L.R - 0.07, L.R + 0.03, L.CLEAR - 0.02, L.CLEAR + 0.08, dark);
    drum(L.R - 0.02, L.R - 0.02, -0.2, 0.014, dark);
    for (var i = 0; i < 4; i++) {
      var a = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(a) * L.POST, z = Math.cos(a) * L.POST;
      drum(0.042, 0.036, 0, L.CLEAR, pale, x, z, 12);
      drum(0.075, 0.055, 0, 0.14, dark, x, z, 12);
      drum(0.045, 0.085, L.CLEAR - 0.16, L.CLEAR, dark, x, z, 12);
    }
    var stone = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ vertexColors: true }));
    stone.name = 'lift'; stone.receiveShadow = true;
    var ringGeo = new THREE.TorusGeometry(L.R - 0.26, 0.02, 8, 48); ringGeo.rotateX(Math.PI / 2); ringGeo.translate(0, L.CLEAR - 0.03, 0);
    var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: pal.moon, toneMapped: false }));
    ring.name = 'lift-ring';
    var root = new THREE.Group();
    root.name = 'lift'; root.add(stone, ring);
    return { root: root, glow: function (on) { ring.visible = !!on; } };
  }

  M.lift = { create: create, LIFT: LIFT };
})();
