/* Hall of Illusions — moon shards and the moon circle: APPSYCH_MUSEUM.moon
 *
 * Load after registry.js. The models only; script.js decides when a shard rises, is taken or
 * placed (plan, Design, Moon shards and the basement). Colours: --art-moon (the shard and the
 * lit notches) and --art-moon-glow (their halo), from style.css.
 *
 *   var moon = APPSYCH_MUSEUM.moon.create(THREE, pal, glowTex)
 *   moon.shard()        → { root, update(dt, camera, reduced), alpha(a) }: a small glowing crescent
 *                         about 0.34 m across with a soft halo that always faces the camera; root
 *                         is its centre and goes straight in the scene, unturned (the halo copies
 *                         the camera's turn). update spins the crescent slowly (not under reduced
 *                         motion).
 *   moon.circle(x, z)   → { root, fill(n) }: the stone disc set in the floor (MOON.R across its
 *                         radius), carved with a crescent and NOTCHES crescent notches round its
 *                         rim; fill(n) lights the first n notches (in the order of the bearings in
 *                         MOON.BEARINGS, clockwise from north).
 *   APPSYCH_MUSEUM.moon.MOON   { R, NOTCHES, NOTCH_R, BEARINGS }
 * Pitfalls: a shard's halo copies the camera's turn, so the shard's root goes straight into the
 * scene, unturned (the crescent spins as a child). The circle sits 4 mm above the floor with a
 * polygon offset, its lit notches and halos more so; its face texture is drawn top-down with
 * north up (canvas y is world +z), so the carved notches line up with the instanced lit ones.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var NOTCHES = 9;
  var MOON = { R: 0.85, NOTCHES: NOTCHES, NOTCH_R: 0.66, BEARINGS: [] };
  for (var i = 0; i < NOTCHES; i++) MOON.BEARINGS.push(i * 360 / NOTCHES);
  var D2R = Math.PI / 180;

  /* A crescent: the outer unit circle minus a circle of radius 0.82 centred 0.42 to the right,
     so it opens toward +x; the two meet at (0.6, ±0.8). Points run counter-clockwise. */
  function crescentPts(n) {
    var pts = [], a0 = Math.atan2(0.8, 0.6), k, a;
    for (k = 0; k <= n; k++) { a = a0 + (2 * Math.PI - 2 * a0) * k / n; pts.push([Math.cos(a), Math.sin(a)]); }
    var b0 = Math.atan2(-0.8, 0.6 - 0.42), b1 = Math.atan2(0.8, 0.6 - 0.42);   // the inner arc back, through its left side
    for (k = 1; k < n; k++) { a = b0 - (2 * Math.PI - (b1 - b0)) * k / n; pts.push([0.42 + Math.cos(a) * 0.82, Math.sin(a) * 0.82]); }
    return pts;
  }

  function create(THREE, pal, glowTex) {
    var CRES = crescentPts(24);
    function shape(scale) {
      var s = new THREE.Shape();
      CRES.forEach(function (p, i) { if (i) s.lineTo(p[0] * scale, p[1] * scale); else s.moveTo(p[0] * scale, p[1] * scale); });
      s.closePath();
      return s;
    }
    var shardGeo = new THREE.ExtrudeGeometry(shape(0.17), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 4 });
    shardGeo.translate(0, 0, -0.0175);
    shardGeo.rotateZ(Math.PI / 2 - 0.35);   // horns up and a little to one side, like a new moon
    var haloGeo = new THREE.PlaneGeometry(1, 1);

    function shard() {
      var root = new THREE.Group();
      root.name = 'moon-shard';
      var body = new THREE.MeshBasicMaterial({ color: pal.moon, transparent: true, toneMapped: false });
      var halo = new THREE.MeshBasicMaterial({ map: glowTex, color: pal.moonGlow, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      var crescent = new THREE.Mesh(shardGeo, body);
      var glow = new THREE.Mesh(haloGeo, halo);
      glow.scale.setScalar(0.95);
      glow.renderOrder = 4;
      root.add(crescent, glow);
      var a = 1;
      return {
        root: root,
        update: function (dt, camera, reduced) {
          if (!reduced) crescent.rotation.y += dt * 0.9;
          glow.quaternion.copy(camera.quaternion);   // root sits in the scene, unturned
        },
        alpha: function (v) { a = v; body.opacity = v; halo.opacity = 0.85 * v; root.visible = v > 0.01; return a; }
      };
    }

    /* The moon circle's face: a canvas drawn top-down, north up (canvas y is world +z) */
    function faceTexture() {
      var S = 512, c = document.createElement('canvas');
      c.width = c.height = S;
      var g = c.getContext('2d'), R = MOON.R;
      function css(col) { return '#' + col.getHexString(); }
      function px(x) { return S / 2 + x / (2 * R) * S; }
      var base = pal.column.clone(), dark = pal.stoneDark.clone().lerp(pal.grout, 0.45), lite = pal.stone.clone().lerp(new THREE.Color(1, 1, 1), 0.3);
      g.fillStyle = css(base); g.fillRect(0, 0, S, S);
      // a band round the rim, and a fine line inside it
      g.strokeStyle = css(dark); g.lineWidth = S * 0.035;
      g.beginPath(); g.arc(S / 2, S / 2, S / 2 - S * 0.02, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2;
      g.beginPath(); g.arc(S / 2, S / 2, S * 0.31, 0, Math.PI * 2); g.stroke();
      // a carved crescent: a darker hollow with a light edge on its sunward side
      function carve(cx, cz, scale, rot, depth) {
        g.save();
        g.translate(px(cx), px(cz)); g.rotate(rot);
        g.beginPath();
        CRES.forEach(function (p, i) { var x = p[0] * scale / (2 * R) * S, y = p[1] * scale / (2 * R) * S; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.closePath();
        g.fillStyle = css(dark); g.fill();
        g.lineWidth = depth; g.strokeStyle = css(lite); g.stroke();
        g.restore();
      }
      carve(0, 0, 0.36, -Math.PI / 2 + 0.35, 3);   // the big crescent in the middle, horns north-ish
      MOON.BEARINGS.forEach(function (b) {
        var x = Math.sin(b * D2R) * MOON.NOTCH_R, z = -Math.cos(b * D2R) * MOON.NOTCH_R;
        carve(x, z, 0.085, Math.atan2(z, x), 2);   // each opens outward
      });
      // speckle, as the other stone
      var r = M.rng(19);
      for (var k = 0; k < 2500; k++) {
        g.fillStyle = 'rgba(' + (r() < 0.5 ? '255,250,240' : '120,100,80') + ',.1)';
        g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
      }
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }

    function circle(x, z) {
      var root = new THREE.Group();
      root.name = 'moon-circle';
      root.position.set(x, 0, z);
      var disc = new THREE.Mesh(new THREE.CircleGeometry(MOON.R, 64), new THREE.MeshLambertMaterial({ map: faceTexture(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.004; disc.receiveShadow = true;
      var rim = new THREE.Mesh(new THREE.TorusGeometry(MOON.R + 0.02, 0.03, 6, 64), new THREE.MeshLambertMaterial({ color: pal.stoneDark }));
      rim.rotation.x = -Math.PI / 2; rim.position.y = 0; rim.receiveShadow = true;
      // the lit notches: one instanced crescent and one instanced halo; count = notches filled
      var notchGeo = new THREE.ShapeGeometry(shape(0.085), 4); notchGeo.rotateX(-Math.PI / 2);
      var lit = new THREE.InstancedMesh(notchGeo, new THREE.MeshBasicMaterial({ color: pal.moon, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), NOTCHES);
      var haloGeo2 = new THREE.PlaneGeometry(0.5, 0.5); haloGeo2.rotateX(-Math.PI / 2);
      var halos = new THREE.InstancedMesh(haloGeo2, new THREE.MeshBasicMaterial({ map: glowTex, color: pal.moonGlow, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), NOTCHES);
      var o = new THREE.Object3D();
      MOON.BEARINGS.forEach(function (b, n) {
        var nx = Math.sin(b * D2R) * MOON.NOTCH_R, nz = -Math.cos(b * D2R) * MOON.NOTCH_R;
        o.position.set(nx, 0.008, nz); o.rotation.set(0, -Math.atan2(nz, nx), 0); o.updateMatrix();
        lit.setMatrixAt(n, o.matrix);
        o.position.y = 0.012; o.updateMatrix();
        halos.setMatrixAt(n, o.matrix);
      });
      lit.renderOrder = 1; halos.renderOrder = 2;
      lit.count = halos.count = 0;
      root.add(disc, rim, lit, halos);
      return {
        root: root,
        fill: function (n) { n = Math.max(0, Math.min(NOTCHES, n | 0)); lit.count = halos.count = n; lit.visible = halos.visible = n > 0; }
      };
    }

    return { shard: shard, circle: circle };
  }

  M.moon = { create: create, MOON: MOON };
})();
