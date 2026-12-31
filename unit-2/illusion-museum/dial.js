/* Hall of Illusions — the day and night dial: APPSYCH_MUSEUM.dial
 *
 * Load after registry.js. The model only: a round stone stand whose top slants toward whoever comes to it, and on
 * it a disc about 1.4 m across (the hub names the place on the rotunda's floor: registry.js, ROOM dial), half day (a
 * gold sun on pale blue) and half night (a pale crescent and stars on deep blue). Whichever half is at the top,
 * under the gold marker, is the time it is; engine/time.js builds it, raises it out of the floor, turns the disc half a
 * turn as day changes to night, and owns the switch.
 *
 *   var dial = APPSYCH_MUSEUM.dial.create(THREE, pal)
 *   dial.root     a THREE.Group on the floor in the middle of the stand, facing +z (toward whoever looks at it); the
 *                 engine places and turns it
 *   dial.set(k)   k from 0 (day at the top) to 1 (night at the top): the disc turns k half turns
 *   dial.angle()  the angle the disc stands at (radians), for scripted checks
 *   APPSYCH_MUSEUM.dial.DIAL   { R, T, BASE, MID, TILT }: the disc's radius and thickness, the stand's radius and how high
 *                 its top is in the middle (m), and the top's slant (radians)
 * Colours: --art-dial-day and --art-dial-night (the two fields), and the twisting hall's sun and
 * moon (--art-hall-sun, --art-hall-moon), so the museum has one sun and one moon.
 * Two meshes, the disc and the stand, and one texture: the face is the whole canvas; the rim, the raised band
 * and the boss at the centre take their colour from the canvas's corners, which the round face
 * never reaches (STONE and GOLD, below). The night half is drawn upside down, so it's upright once
 * it has turned to the top. Lit like any stone (Lambert), so it's bluer at night like the stone
 * round it.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var DIAL = { R: 0.7, T: 0.1, BASE: 0.84, MID: 0.86, TILT: 0.56 };
  var STONE = [0.02, 0.02], GOLD = [0.98, 0.02];   // where the canvas keeps the plain colours (UV; v up)

  function create(THREE, pal) {
    function css(c) { return '#' + c.getHexString(); }
    var S = 512, c = document.createElement('canvas');
    c.width = c.height = S;
    var g = c.getContext('2d'), H = S / 2;
    // the corners: plain stone on the left, gold on the right (the face is a circle, so it never shows them)
    g.fillStyle = css(pal.stoneDark); g.fillRect(0, 0, S, S);
    g.fillStyle = css(pal.hallSun); g.fillRect(S - 48, S - 48, 48, 48);
    // the face: day above the middle line, night below it
    g.save();
    g.beginPath(); g.arc(H, H, H, 0, Math.PI * 2); g.clip();
    g.fillStyle = css(pal.dialDay); g.fillRect(0, 0, S, H);
    g.fillStyle = css(pal.dialNight); g.fillRect(0, H, S, H);
    // the sun: a gold disc with twelve rays, long and short (the twisting hall's medallion)
    var sx = H, sy = H * 0.52, sr = 52;
    g.fillStyle = css(pal.hallSun);
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2, len = i % 2 ? 26 : 44, w = 0.13;
      g.beginPath();
      g.moveTo(sx + Math.cos(a - w) * (sr + 8), sy + Math.sin(a - w) * (sr + 8));
      g.lineTo(sx + Math.cos(a) * (sr + 8 + len), sy + Math.sin(a) * (sr + 8 + len));
      g.lineTo(sx + Math.cos(a + w) * (sr + 8), sy + Math.sin(a + w) * (sr + 8));
      g.closePath(); g.fill();
    }
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    // the moon, upside down (it turns to the top): a pale crescent and a few stars
    g.translate(H, H); g.rotate(Math.PI); g.translate(-H, -H);
    g.fillStyle = css(pal.hallMoon);
    g.beginPath(); g.arc(sx - 6, sy, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = css(pal.dialNight);
    g.beginPath(); g.arc(sx + 26, sy - 12, 52, 0, Math.PI * 2); g.fill();
    g.fillStyle = css(pal.hallMoon);
    [[-118, 30, 7], [96, -34, 6], [124, 44, 8], [-84, -40, 5], [150, -6, 5], [-150, -8, 6]].forEach(function (st) {
      g.save(); g.translate(sx + st[0], sy + st[1]); g.rotate(Math.PI / 4); g.fillRect(-st[2], -st[2], st[2] * 2, st[2] * 2); g.restore();
    });
    g.restore();
    // the line between them and the band round the edge (under the raised band)
    g.fillStyle = css(pal.hallSun); g.fillRect(0, H - 5, S, 10);
    g.strokeStyle = css(pal.hallSun); g.lineWidth = 30;
    g.beginPath(); g.arc(H, H, H - 12, 0, Math.PI * 2); g.stroke();
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;

    function plain(geo, uv) {   // a piece in one of the canvas's plain colours
      geo = geo.index ? geo.toNonIndexed() : geo;
      var a = geo.attributes.uv;
      for (var j = 0; j < a.count; j++) a.setXY(j, uv[0], uv[1]);
      return geo;
    }
    // the disc, its axis along z: the front cap shows the face, the rim and the back are plain stone
    var disc = new THREE.CylinderGeometry(DIAL.R, DIAL.R, DIAL.T, 56).toNonIndexed();
    disc.rotateX(Math.PI / 2);   // its top cap now faces +z
    var pos = disc.attributes.position, nor = disc.attributes.normal, uv = disc.attributes.uv;
    for (var q = 0; q < pos.count; q++) {
      if (nor.getZ(q) > 0.5) uv.setXY(q, 0.5 + pos.getX(q) / (2 * DIAL.R), 0.5 + pos.getY(q) / (2 * DIAL.R));
      else uv.setXY(q, STONE[0], STONE[1]);
    }
    var band = new THREE.TorusGeometry(DIAL.R - 0.02, 0.035, 8, 56); band.translate(0, 0, DIAL.T / 2);
    var boss = new THREE.SphereGeometry(0.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); boss.rotateX(Math.PI / 2); boss.translate(0, 0, DIAL.T / 2);
    var mesh = new THREE.Mesh(THREE.mergeGeometries([disc, plain(band, GOLD), plain(boss, GOLD)], false), new THREE.MeshLambertMaterial({ map: tex }));
    mesh.name = 'dial-disc';
    mesh.receiveShadow = true;
    // the stand: a drum with a plinth, its top cut on the slant, and at the top's upper edge a gold marker pointing down at the disc
    var B = DIAL.BASE, rise = Math.tan(DIAL.TILT), stand = new THREE.CylinderGeometry(B - 0.08, B - 0.08, 1, 48, 1).toNonIndexed(), sp = stand.attributes.position;
    for (q = 0; q < sp.count; q++) sp.setY(q, sp.getY(q) > 0 ? DIAL.MID - sp.getZ(q) * rise : 0);
    var side = stand.attributes.normal.clone();
    stand.computeVertexNormals();
    for (q = 0; q < sp.count; q++) if (Math.abs(side.getY(q)) < 0.5) stand.attributes.normal.setXYZ(q, side.getX(q), side.getY(q), side.getZ(q));   // (its side stays smooth)
    var foot = new THREE.CylinderGeometry(B, B, 0.16, 48); foot.translate(0, 0.08, 0);
    var tip = new THREE.ConeGeometry(0.075, 0.17, 4); tip.scale(1, 1, 0.5); tip.rotateX(Math.PI); tip.translate(0, DIAL.R + 0.1, 0.05);
    var slope = new THREE.Matrix4().makeRotationX(-(Math.PI / 2 - DIAL.TILT)).setPosition(0, DIAL.MID, 0); tip.applyMatrix4(slope);
    var base = new THREE.Mesh(THREE.mergeGeometries([plain(stand, STONE), plain(foot, STONE), plain(tip, GOLD)], false), mesh.material);
    base.name = 'dial-stand'; base.receiveShadow = true;
    var face = new THREE.Group(), root = new THREE.Group();   // face: the slant, its middle the disc's
    face.matrixAutoUpdate = false; face.matrix.copy(slope).multiply(new THREE.Matrix4().makeTranslation(0, 0, DIAL.T / 2 - 0.02)); face.add(mesh);
    root.name = 'dial';
    root.add(face, base);
    return {
      root: root,
      set: function (k) { mesh.rotation.z = Math.PI * k; },
      angle: function () { return mesh.rotation.z; }
    };
  }

  M.dial = { create: create, DIAL: DIAL };
})();
