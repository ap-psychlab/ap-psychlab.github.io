/* Hall of Illusions — the player's character, the Traveler: APPSYCH_MUSEUM.traveler
 *
 * Load after registry.js. Made in code from your reference picture (Prototype v13): a hooded
 * figure in a slim, knee-length dark green robe with gold key-pattern edging, a gold sash, three
 * front skirt panels over a back panel, slim sleeves flaring into open cuffs (no hands), a darker
 * shoulder cape with a round clasp, a back cape cut at an angle with a column of diamonds down
 * it, thin legs with rounded feet, and only shadow and two light green eyes inside the hood.
 *
 * APPSYCH_MUSEUM.traveler.create(THREE, pal) → {
 *   root     a THREE.Group, feet at its origin, facing −z; the engine places and turns it
 *   height   1.6 (m)
 *   update(dt, speed, o)   once per frame: speed in m/s; o = { walk, run, reduced } (the walking
 *            and running speeds, so the stride blends between them; reduced: no blinking)
 *   capeVerts   the back cape's vertex positions as they are now (x, y, z for each of its
 *            25 × 17 vertices), for the saved test script
 *   sleeveVerts   the same for each sleeve (her left, then her right; 19 × 17 vertices each)
 *   capeOption(which), capeOptions   step 8d, until step 8e: the cape options being compared.
 *            capeOption(id, 0 to 5, or an object of CAPE_TRY's numbers) switches and returns the
 *            id in use (capeOption() only asks); capeOptions lists them as { id, label }. Only
 *            ?dev calls it (engine/dev.js); the default, "now", is the cape as it was
 * }
 * Colours: the --art-robe-*, --art-legs, --art-hood-shade and --art-eyes group in style.css
 * (pal, camelCase without the prefix).
 *
 * APPSYCH_MUSEUM.traveler.statue(THREE, pal) → a THREE.BufferGeometry (non-indexed; position,
 *   normal and shade): the Traveler standing still, every piece merged in place (feet at the
 *   origin, facing −z), without the eyes or the cape's motif, for a statue that bakes its own
 *   shading (the Ames room's: exhibits/ames-room.js). shade is 1 outside, 0.6 on the cloth's
 *   insides (darker on the live character, but stone shows its inside less) and 0.35 in the
 *   hood's shadow: a statue's material is one-sided, so each double-sided piece is copied once
 *   more facing in. It builds a fresh copy
 *   with create(), poses it once (update() at rest) and throws it away, so the live character is
 *   never touched. About 13k triangles.
 *
 * How it's built (Why, below): every piece is rings of points
 * (row 0 is the piece's edge) on one robe shape (PROF); v is metres from each piece's edge, so
 * the gold band at the texture's top edges every piece. The skirt, sleeves and back cape move
 * each frame from stored copies of their vertices; the skirt tents out over the legs (legSpan())
 * and the back cape lies out over the sleeves (sleevePush()), so nothing comes through the cloth.
 *
 * Why (your calls and playtests): one character, no picker; no scarf (too like other games), no
 * hands (open cuffs), no face but two eyes in the hood's shadow. Made in code: asset kits were
 * tried and rejected (Quaternius's robot, Kenney's blocky character, Kenney's bodies in a robe).
 * The cloth is partly self-lit (LIFT 0.6): under real lighting the back read almost black; 0.6
 * keeps the green without washing out the front. The cloth moves out of the way of the limbs
 * rather than the limbs swinging only as far as clears it (that looked stiff); the run's swing
 * was still made smaller in step 8c (arms less at a run than at a walk).
 * The cloth around the limbs: deform() asks legSpan() for each leg's front and back at a
 * vertex's height (from this frame's hip and knee angles, so the legs are set first in update())
 * and moves every skirt vertex within 16 cm of the leg by what the robe's own surface there
 * needs, so the layered panels keep their order. The cape: each sleeve is a line of level rings
 * (sleeveLine(), after the sleeves move), and the cape near a sleeve moves straight out from the
 * body's axis into a smooth mound over it (sleevePush(), which says why it's a mound and not
 * only the vertices a sleeve would touch); the gap (CAPE_GAP) is 2 cm because the cape's
 * triangles are coarser than its vertices. The motif strip down the cape's middle moves with the
 * cape under it.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE) return;

  function create(THREE, pal) {
    var V3 = THREE.Vector3, D2R = Math.PI / 180;
    function css(c) { return '#' + c.getHexString(); }
    var COL = {
      cloth: css(pal.robe), cape: css(pal.robeCape), gold: css(pal.robeGold), key: css(pal.robeKey),
      line: css(pal.robeLine), foldDark: css(pal.robeFoldDark), foldLight: css(pal.robeFoldLight), motif: css(pal.robeMotif)
    };

    /* ---------- Textures: 256 × 1024 px = 0.3 × 1.2 m; v = 0 (the top rows) is an edge ---------- */
    var TEX = { w: 0.3, h: 1.2, band: 0.045 };
    function canvasTex(w, h, paint) {
      var c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4;
      return t;
    }
    function paintCloth(cloth) {
      return function (g, W, Hh) {
        var B = Math.round(TEX.band / TEX.h * Hh);
        g.fillStyle = cloth; g.fillRect(0, 0, W, Hh);
        g.globalAlpha = 0.05; g.fillStyle = '#000'; for (var x = 0; x < W; x += 8) g.fillRect(x, B, 3, Hh - B); g.globalAlpha = 1;   // faint weave
        g.fillStyle = COL.gold; g.fillRect(0, 0, W, B);
        // a running key (meander), 6 units across the tile so it repeats seamlessly
        var n = 6, cw = W / n, top = 7, h = B - 14;
        g.strokeStyle = COL.key; g.lineWidth = 3.5; g.lineJoin = 'miter'; g.lineCap = 'butt';
        for (var i = 0; i < n; i++) {
          var x0 = i * cw;
          var X = function (f) { return x0 + f * cw; }, Y = function (f) { return top + f * h; };
          g.beginPath();
          g.moveTo(X(0), Y(1)); g.lineTo(X(1), Y(1));
          g.moveTo(X(0.12), Y(1)); g.lineTo(X(0.12), Y(0)); g.lineTo(X(0.86), Y(0)); g.lineTo(X(0.86), Y(0.72));
          g.lineTo(X(0.38), Y(0.72)); g.lineTo(X(0.38), Y(0.34)); g.lineTo(X(0.62), Y(0.34));
          g.stroke();
        }
        g.fillStyle = COL.line; g.fillRect(0, 0, W, 2); g.fillRect(0, B, W, 3);   // dark outline either side of the gold
      };
    }
    var clothTex = canvasTex(256, 1024, paintCloth(COL.cloth));
    var capeTex = canvasTex(256, 1024, paintCloth(COL.cape));
    var sashTex = canvasTex(64, 256, function (g, W, Hh) {   // solid gold, wrapped three times: two fold lines
      g.fillStyle = COL.gold; g.fillRect(0, 0, W, Hh);
      [1 / 3, 2 / 3].forEach(function (f) {
        var y = Math.round(f * Hh);
        g.fillStyle = COL.foldDark; g.fillRect(0, y - 3, W, 5);
        g.fillStyle = COL.foldLight; g.fillRect(0, y + 2, W, 3);
      });
      g.fillStyle = COL.line; g.fillRect(0, 0, W, 4); g.fillRect(0, Hh - 4, W, 4);
    });
    // the back cape's motif: a column of light gray diamonds between two lines, on a clear background (0.11 × 0.15 m per repeat)
    var motifTex = canvasTex(64, 88, function (g, W, Hh) {
      g.clearRect(0, 0, W, Hh); g.strokeStyle = g.fillStyle = COL.motif; g.lineWidth = 5; g.lineJoin = 'miter';
      g.fillRect(2, 0, 4, Hh); g.fillRect(W - 6, 0, 4, Hh);
      g.beginPath(); g.moveTo(W / 2, 6); g.lineTo(W - 14, Hh / 2); g.lineTo(W / 2, Hh - 6); g.lineTo(14, Hh / 2); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(W / 2, Hh / 2 - 12); g.lineTo(W / 2 + 8, Hh / 2); g.lineTo(W / 2, Hh / 2 + 12); g.lineTo(W / 2 - 8, Hh / 2); g.closePath(); g.fill();
      g.fillRect(W / 2 - 2, 0, 4, 7); g.fillRect(W / 2 - 2, Hh - 7, 4, 7);
    });
    motifTex.wrapS = THREE.ClampToEdgeWrapping; motifTex.wrapT = THREE.RepeatWrapping;

    /* ---------- Materials ---------- */
    var motifMat = new THREE.MeshLambertMaterial({ map: motifTex, alphaTest: 0.5 });
    motifMat.onBeforeCompile = function (sh) {   // cut off along the cape's angled edge: vertices carry their height above that line
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float cut; varying float vCut;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCut = cut;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCut;').replace('#include <map_fragment>', 'if (vCut < 0.0) discard;\n#include <map_fragment>');
    };
    motifMat.customProgramCacheKey = function () { return 'traveler-motif'; };
    function shadedInside(mat, key) {   // the insides of the robe, sleeves, hood and capes are in shadow
      mat.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <map_fragment>', '#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb *= 0.35;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (!gl_FrontFacing) totalEmissiveRadiance *= 0.2;');
      };
      mat.customProgramCacheKey = function () { return key; };
      return mat;
    }
    // LIFT: some of the cloth's own colour added as if self-lit, so the dark green keeps its folds and pattern in the shade
    // and from behind (the back cape faces away from most light, and read almost black under the real lighting; 0.6 chosen
    // against 0, 0.2, 0.35 and 1.0 in step 7); the insides stay dark
    var LIFT = 0.6;
    function cloth(tex) { return new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(LIFT, LIFT, LIFT), side: THREE.DoubleSide }); }
    var clothMat = shadedInside(cloth(clothTex), 'traveler-cloth');
    var capeMat = shadedInside(cloth(capeTex), 'traveler-cape');
    var sashMat = new THREE.MeshLambertMaterial({ map: sashTex });
    var goldMat = new THREE.MeshLambertMaterial({ color: pal.robeGold, side: THREE.DoubleSide });

    /* Geometry from rows of points; each row runs across the piece and row 0 is its edge. u counts whole pattern tiles along
       the edge (so a round piece's pattern meets itself), v is the distance from the edge in metres. inner(p, rowIndex) gives
       a point inside the piece: triangles are wound so their front faces point away from it (the shader darkens back faces). */
    function clothGeo(rows, inner, vScale) {
      var cols = rows[0].pts.length, pos = [], uv = [], idx = [], i, j;
      var per = 0; for (i = 1; i < cols; i++) per += rows[0].pts[i].distanceTo(rows[0].pts[i - 1]);
      var tiles = Math.max(1, Math.round(per / TEX.w));
      rows.forEach(function (row) {
        row.pts.forEach(function (p, k) { pos.push(p.x, p.y, p.z); uv.push(k / (cols - 1) * tiles, (row.vs ? row.vs[k] : row.v) / (vScale || TEX.h)); });
      });
      for (j = 0; j < rows.length - 1; j++) for (i = 0; i < cols - 1; i++) { var a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      if (inner) {
        var n = g.attributes.normal, p = new V3(), q = new V3(), s = 0;
        for (var k = 0; k < n.count; k++) { p.fromBufferAttribute(g.attributes.position, k); s += q.fromBufferAttribute(n, k).dot(p.clone().sub(inner(p, Math.floor(k / cols)))); }
        if (s < 0) { for (var t = 0; t < idx.length; t += 3) { var x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; } g.setIndex(idx); g.computeVertexNormals(); }
      }
      return g;
    }
    function axisIn(p) { return new V3(0, p.y, 0); }   // inside = the body's vertical axis

    var root = new THREE.Group(), body = new THREE.Group();
    root.name = 'traveler';
    root.add(body);
    var N = 32;
    // the robe's shape: [height, half-width, half-depth, centre z]; the front is -z. Slim above the waist, flaring to the knee
    var PROF = [[0.44, 0.25, 0.22, 0.02], [0.60, 0.21, 0.185, 0.015], [0.80, 0.155, 0.135, 0.01], [0.92, 0.12, 0.098, 0.01], [0.98, 0.092, 0.075, 0.0],
      [1.06, 0.097, 0.08, -0.005], [1.16, 0.112, 0.098, -0.015], [1.26, 0.12, 0.088, -0.005], [1.32, 0.111, 0.076, 0.0], [1.38, 0.064, 0.06, 0.0], [1.41, 0.03, 0.03, 0.0]];
    function prof(y) {
      if (y <= PROF[0][0]) return PROF[0].slice(1);
      for (var k = 0; k < PROF.length - 1; k++) {
        if (y <= PROF[k + 1][0]) {
          var t = (y - PROF[k][0]) / (PROF[k + 1][0] - PROF[k][0]);
          return [1, 2, 3].map(function (q) { return PROF[k][q] + (PROF[k + 1][q] - PROF[k][q]) * t; });
        }
      }
      return PROF[PROF.length - 1].slice(1);
    }
    // a point on the robe at angle a (0 = the front, + toward the character's left) and height y, pushed out by off
    function surf(a, y, off) { var r = prof(y); return new V3(Math.sin(a) * (r[0] + off), y, r[2] - Math.cos(a) * (r[1] + off)); }
    function ringAt(y, off, n) { var pts = []; for (var i = 0; i <= n; i++) pts.push(surf(Math.PI + i / n * Math.PI * 2, y, off)); return pts; }   // the seam at the back

    // the skirt swings back and ripples with the stride (shared by the skirt panels and their edging),
    // and tents out over each leg as it swings forward or back, so the thighs never come through it
    // (step 8c). Every panel at a place moves by the same amount, so the panels keep their layering.
    var anim = { mv: 0, run: 0, phase: 0, legs: [] };
    var LEG = { hip: 0.80, thigh: 0.38, shin: 0.38, rThigh: 0.045, rShin: 0.037, gap: 0.016, near: 0.035, far: 0.16 };
    function skirtZ(bz, by) { var k = Math.pow(Math.max(0, (0.95 - by) / 0.51), 2); return bz * (1 + 0.04 * anim.run * k) + k * (0.08 * anim.mv + 0.06 * anim.run); }
    // the front- and backmost points of a leg at height y (in the body's frame), or null if it doesn't reach y
    function legSpan(L, y) {
      var th = L.th, kn = L.kn, yk = LEG.hip - LEG.thigh * Math.cos(th), zk = -LEG.thigh * Math.sin(th);
      var ya = yk - LEG.shin * Math.cos(th + kn), za = zk - LEG.shin * Math.sin(th + kn), lo = 1e9, hi = -1e9, t, z;
      if (y <= LEG.hip && y >= yk) { t = (LEG.hip - y) / (LEG.hip - yk || 1); z = t * zk; lo = Math.min(lo, z - LEG.rThigh); hi = Math.max(hi, z + LEG.rThigh); }
      if (y <= Math.max(yk, ya) && y >= Math.min(yk, ya)) { t = (yk - y) / (yk - ya || 1); z = zk + t * (za - zk); lo = Math.min(lo, z - LEG.rShin); hi = Math.max(hi, z + LEG.rShin); }
      return lo < 1e8 ? [lo, hi] : null;
    }
    function deform(bx, by, bz, out, i) {
      var k = Math.pow(Math.max(0, (0.95 - by) / 0.51), 2), ang = Math.atan2(bx, -bz);
      out[i] = bx * (1 + 0.08 * anim.run * k);
      out[i + 1] = by + k * 0.025 * anim.mv * Math.sin(ang * 2 + anim.phase * 2);
      var z = skirtZ(bz, by), r = prof(by), front = bz < r[2], push = 0;
      for (var q = 0; q < anim.legs.length; q++) {
        var L = anim.legs[q], dx = Math.abs(bx - L.x);
        if (dx >= LEG.far) continue;
        var span = legSpan(L, by);
        if (!span) continue;
        var f = Math.min(1, (LEG.far - dx) / (LEG.far - LEG.near)), w = f * f * (3 - 2 * f);
        // the robe's own surface (no panel offset) in front of or behind this leg, as the skirt has moved it
        var a = Math.asin(Math.max(-1, Math.min(1, L.x / r[0]))), surfZ = skirtZ(r[2] + (front ? -1 : 1) * Math.cos(a) * r[1], by);
        var d = front ? surfZ - (span[0] - LEG.gap) : (span[1] + LEG.gap) - surfZ;
        if (d > 0) push = Math.max(push, w * d);
      }
      out[i + 2] = z + (front ? -push : push);
    }
    var morphing = [];   // meshes whose vertices are moved each frame from a stored copy
    function addMesh(geo, mat) { var m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; body.add(m); return m; }
    function addMorph(geo, mat, fn) { var m = addMesh(geo, mat); morphing.push({ geo: geo, base: geo.attributes.position.array.slice(), fn: fn }); return m; }
    // pieces that share a material are merged into one mesh (fewer draw calls): the still cloth (bodice, wrap line, hood),
    // and the skirt (its four panels and the middle panel's edging, all moved by the same deform)
    var stillCloth = [], skirt = [];
    // a strip of edging along a path of [angle, height] on the robe: v runs from its outer edge (side +1 or -1 of the path) inward
    function edging(path, off, side) {
      var pos = [], uv = [], idx = [], w = TEX.band, s = 0;
      path.forEach(function (pt, k) {
        var a = pt[0], y = pt[1];
        var c = surf(a, y, off), n = new V3(Math.sin(a), 0, -Math.cos(a));
        var nb = path[Math.min(k + 1, path.length - 1)], pb = path[Math.max(k - 1, 0)];
        var tan = surf(nb[0], nb[1], off).sub(surf(pb[0], pb[1], off)).normalize(), sd = new V3().crossVectors(tan, n).normalize().multiplyScalar(side);
        if (k) s += c.distanceTo(surf(path[k - 1][0], path[k - 1][1], off));
        pos.push(c.x, c.y, c.z, c.x - sd.x * w, c.y - sd.y * w, c.z - sd.z * w);
        uv.push(s / TEX.w, 0, s / TEX.w, w / TEX.h);
        if (k) { var b = (k - 1) * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      var nz = g.attributes.normal, sdot = 0;
      for (var k = 0; k < nz.count; k++) sdot += nz.getX(k) * pos[k * 3] + nz.getZ(k) * pos[k * 3 + 2];
      if (sdot < 0) { for (var q = 0; q < idx.length; q += 3) { var x = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = x; } g.setIndex(idx); g.computeVertexNormals(); }   // face out
      return g;
    }

    /* ---------- Bodice, from just under the sash up to the neck ---------- */
    (function () {
      var rows = [];
      for (var y = 0.88; y < 1.405; y += 0.04) rows.push({ v: 1 + y, pts: ringAt(Math.min(y, 1.41), 0, N) });
      stillCloth.push(clothGeo(rows, axisIn));
      // the gold wrap line across the chest, from the left shoulder down to the sash
      var path = [];
      for (var s = 0; s <= 12; s++) { var t = s / 12; path.push([0.46 - 0.56 * t, 1.37 - 0.34 * t]); }
      stillCloth.push(edging(path, 0.004, 1));
    })();

    /* ---------- Skirt: a back panel and three front panels (the middle one on top and longest), each with its own hem ---------- */
    var PANELS = [[1.22, 2 * Math.PI - 1.22, 0.46, 0.0], [0.24, 1.32, 0.495, 0.004], [-1.32, -0.24, 0.495, 0.004], [-0.33, 0.33, 0.435, 0.009]];
    PANELS.forEach(function (pn) {
      var a0 = pn[0], a1 = pn[1], hem = pn[2], off = pn[3];
      var prow = [], cols = Math.max(6, Math.round((a1 - a0) / (Math.PI * 2) * N * 1.5));
      for (var y = hem; y <= 0.93; y += 0.035) {
        var pts = [];
        for (var i = 0; i <= cols; i++) pts.push(surf(a0 + (a1 - a0) * i / cols, Math.min(y, 0.93), off));
        prow.push({ v: y - hem, pts: pts });
      }
      skirt.push(clothGeo(prow, axisIn));
    });
    [-1, 1].forEach(function (sgn) {   // edging down the middle panel's two sides
      var a = sgn * 0.33, path = [];
      for (var s = 0; s <= 14; s++) path.push([a, 0.92 - (0.92 - 0.435) * s / 14]);
      skirt.push(edging(path, 0.0105, sgn));
    });
    addMorph(THREE.mergeGeometries(skirt), clothMat, deform);

    /* ---------- Sash (cummerbund): solid gold round the waist ---------- */
    (function () {
      var srows = [];
      for (var j = 0; j <= 6; j++) srows.push({ v: 0.16 * j / 6, pts: ringAt(0.905 + 0.16 * j / 6, 0.016, N) });
      addMesh(clothGeo(srows, axisIn, 0.16), sashMat);
    })();

    /* ---------- Sleeves: slim from the shoulder, flaring into open cuffs at mid-thigh (no hands).
       Each vertex keeps t (0 at the shoulder, 1 at the cuff) so the sleeve swings from the shoulder and the cuff trails ---------- */
    var sleeves = [], SLEEVE_OUT = 0.15;   // how far a sleeve turns outward for each radian it swings back
    [-1, 1].forEach(function (sd) {
      var S = new V3(sd * 0.04, 1.30, 0.0), E = new V3(sd * 0.15, 1.17, 0.0), C = new V3(sd * 0.175, 0.72, -0.03);
      function pathAt(t) { return new V3().copy(S).multiplyScalar((1 - t) * (1 - t)).addScaledVector(E, 2 * t * (1 - t)).addScaledVector(C, t * t); }
      function rad(t) { return 0.04 + 0.014 * Math.min(1, t * 2.5) + 0.052 * Math.pow(Math.max(0, (t - 0.5) / 0.5), 1.5); }
      var srows = [], ts = [], M2 = 16, NS = 18;
      for (var j = 0; j <= M2; j++) {
        var t = 1 - j / M2, c = pathAt(t), dir = new V3().subVectors(pathAt(Math.min(1, t + 0.02)), pathAt(Math.max(0, t - 0.02))).normalize();
        var ax = new V3(0, 0, 1).addScaledVector(dir, -dir.z).normalize(), ay = new V3().crossVectors(dir, ax).normalize(), r = rad(t), pts = [];
        for (var i = 0; i <= NS; i++) { var a = i / NS * Math.PI * 2; pts.push(c.clone().addScaledVector(ax, Math.cos(a) * r).addScaledVector(ay, Math.sin(a) * r * 0.9)); ts.push(t); }
        srows.push({ v: (1 - t) * 0.72, pts: pts, c: c });
      }
      var geo = clothGeo(srows, function (p, jj) { return srows[jj].c; });
      addMesh(geo, clothMat);
      sleeves.push({ sd: sd, geo: geo, base: geo.attributes.position.array.slice(), ts: ts, S: S });
    });

    /* ---------- Back cape: from under the shoulder cape round the back, cut at an angle (one side reaches the calf, the other
       the thigh), with the motif down its middle ---------- */
    var cape = (function () {
      var COLS = 24, ROWS = 16, span = 64 * D2R, yTop = 1.215, top = [0.137, 0.107, 0.0], crows = [], tAt = [];
      function yBot(c) { return 0.62 + (0.27 - 0.62) * (c + 1) / 2; }
      for (var j = 0; j <= ROWS; j++) {
        var pts = [], vs = [], f = 1 - j / ROWS;   // row 0 is the bottom edge
        for (var i = 0; i <= COLS; i++) {
          var c = -1 + 2 * i / COLS, a = c * span, yb = yBot(c), y = yTop + (yb - yTop) * f, e = Math.pow(f, 0.8);
          var rx = top[0] + 0.035 + (0.265 - top[0]) * e, rz = top[1] + 0.035 + (0.245 - top[1]) * e;
          pts.push(new V3(Math.sin(a) * rx, y, top[2] + 0.015 * e + Math.cos(a) * rz)); vs.push(y - yb); tAt.push(f);
        }
        crows.push({ v: 0, vs: vs, pts: pts });   // v: up from each column's own bottom, so the edging follows the angled cut
      }
      var geo = clothGeo(crows, axisIn);
      addMesh(geo, capeMat);
      // the motif: a strip just outside the cape, from above the edging up to the shoulder cape. Rows are level (so the
      // diamonds stay upright); each point sits on the cape at its own angle; everything below the line 6.5 cm above the
      // cape's angled bottom is cut away in the shader, so the motif ends on the same diagonal
      var mrows = [], mt = [], cuts = [], yb0 = yBot(0), da = 0.055 / 0.24;
      var yHi = yTop - 0.06 * (yTop - yb0), yLo = yBot(da / span) + 0.065;
      for (var jj = 0; jj <= 32; jj++) {
        var yy = yHi + (yLo - yHi) * jj / 32, mpts = [];
        [-da, -da / 2, 0, da / 2, da].forEach(function (aa) {
          var cc = aa / span, ybb = yBot(cc), ff = Math.min(1.05, (yTop - yy) / (yTop - ybb)), ee = Math.pow(ff, 0.8);
          var rxx = top[0] + 0.039 + (0.269 - top[0]) * ee, rzz = top[1] + 0.039 + (0.249 - top[1]) * ee;
          mpts.push(new V3(Math.sin(aa) * rxx, yy, top[2] + 0.015 * ee + Math.cos(aa) * rzz)); mt.push(ff); cuts.push(yy - (ybb + 0.065));
        });
        mrows.push({ v: yHi - yy, pts: mpts });
      }
      var mgeo = clothGeo(mrows, axisIn, 0.15);
      mgeo.setAttribute('cut', new THREE.Float32BufferAttribute(cuts, 1));
      addMesh(mgeo, motifMat).userData.noStatue = true;
      return [{ geo: geo, base: geo.attributes.position.array.slice(), tAt: tAt }, { geo: mgeo, base: mgeo.attributes.position.array.slice(), tAt: mt }];
    })();

    /* ---------- Shoulder cape under the hood, a darker green, falling to a point at the front, with a round gold clasp ---------- */
    (function () {
      var crows = [];
      for (var j = 0; j <= 8; j++) {
        var f = j / 8, pts = [], vs = [];   // f: 0 at the lower edge, 1 at the neck
        for (var i = 0; i <= N; i++) {
          var a = Math.PI + i / N * Math.PI * 2, front = Math.pow(Math.max(0, Math.cos(a)), 6);   // a = 0 is the front (-z)
          var yEdge = 1.18 - 0.07 * front + 0.012 * Math.cos(a), y = yEdge + (1.435 - yEdge) * Math.pow(f, 1.1);
          var g = Math.pow(1 - f, 0.9), fold = 1 + 0.05 * (1 - f) * Math.sin(a * 7);
          var rx = (0.05 + 0.15 * g) * fold, rz = (0.05 + 0.115 * g) * fold;
          pts.push(new V3(Math.sin(a) * rx, y, -Math.cos(a) * rz)); vs.push(0.1 + f * 0.25);
        }
        crows.push({ v: 0, vs: vs, pts: pts });
      }
      addMesh(clothGeo(crows, axisIn), capeMat);
      var clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 20), goldMat);
      // on the shoulder cape's surface at angle a (from the front), height 1.31, just proud of it
      var ca = 0.38, fr = Math.pow(Math.max(0, Math.cos(ca)), 6), yE = 1.18 - 0.07 * fr + 0.012 * Math.cos(ca);
      var ff = Math.pow((1.31 - yE) / (1.435 - yE), 1 / 1.1), gg = Math.pow(1 - ff, 0.9), fo = 1 + 0.05 * (1 - ff) * Math.sin(ca * 7);
      clasp.position.set(Math.sin(ca) * (0.05 + 0.15 * gg) * fo, 1.31, -Math.cos(ca) * ((0.05 + 0.115 * gg) * fo + 0.004));
      clasp.rotation.x = Math.PI / 2; clasp.rotation.z = -ca * 0.6;
      clasp.castShadow = true;
      body.add(clasp);
    })();

    /* ---------- Hood: a rounded head shape drooping a little at the back, wider at the bottom, with a pointed-arch opening,
       a gold rim (from the texture) and only shadow inside ---------- */
    var eyes = [];
    (function () {
      var H = new V3(0, 1.5, 0.015), HR = new V3(0.138, 0.152, 0.155);
      var fwd = new V3(0, -0.2, -1).normalize(), up0 = new V3(0, 1, 0).addScaledVector(fwd, -fwd.y).normalize(), side0 = new V3().crossVectors(up0, fwd);
      var peak = new V3(0, 0.3, 0.95).normalize(), hrows = [];
      for (var j = 0; j <= 18; j++) {
        var pts = [], vs = [];
        for (var i = 0; i <= N; i++) {
          var be = i / N * Math.PI * 2, open = (43 + 13 * Math.pow(Math.max(0, Math.cos(be)), 4)) * D2R, al = open + (Math.PI - open) * j / 18;
          var d = new V3().copy(fwd).multiplyScalar(Math.cos(al)).addScaledVector(up0, Math.sin(al) * Math.cos(be)).addScaledVector(side0, Math.sin(al) * Math.sin(be));
          var k = 1 + 0.28 * Math.pow(Math.max(0, d.dot(peak)), 3), wide = 1 + 0.18 * Math.max(0, -d.y), droop = 0.035 * Math.pow(Math.max(0, d.dot(peak)), 4);
          pts.push(new V3(H.x + d.x * HR.x * k * wide, H.y + d.y * HR.y * k - droop, H.z + d.z * HR.z * k)); vs.push((al - open) * 0.15);
        }
        hrows.push({ v: 0, vs: vs, pts: pts });
      }
      stillCloth.push(clothGeo(hrows, function () { return H; }));
      addMesh(THREE.mergeGeometries(stillCloth), clothMat);
      var shade = new THREE.Mesh(new THREE.SphereGeometry(0.117, 20, 14), new THREE.MeshBasicMaterial({ color: pal.hoodShade }));
      shade.position.set(0, 1.493, -0.005); shade.scale.set(1, 1.05, 0.95); shade.userData.statueShade = 0.35; body.add(shade);
      // two light green eyes floating in the shadow, nothing else; they blink now and then
      var eyeMat = new THREE.MeshBasicMaterial({ color: pal.eyes });
      // (one mesh for the pair: they blink together, by its height. Its width scales their spacing too, hence the division)
      var EYE_W = 1.35, pair = [-1, 1].map(function (sd) { var eg = new THREE.SphereGeometry(0.0125, 12, 8); eg.translate(sd * 0.034 / EYE_W, 0, 0); return eg; });
      var e = new THREE.Mesh(THREE.mergeGeometries(pair), eyeMat);
      e.position.set(0, 1.503, -0.108); e.scale.set(EYE_W, 0.8, 0.45); e.userData.noStatue = true; body.add(e); eyes.push(e);
    })();

    /* ---------- Legs: dark and slim below the knee-length robe, with simple rounded feet ---------- */
    var legs = [], poseLegs = null, legMeshRef = null;
    function legMeshOf() { return legMeshRef; }
    (function () {
      var legMat = new THREE.MeshLambertMaterial({ color: pal.legs });
      // Both legs are one mesh (step 12a: six meshes were six draw calls, and six more in the sun's shadow map). Each
      // piece (thigh, shin, foot) keeps a copy of its own shape and a holder that says where it is; poseLegs() writes
      // every piece into the one geometry each frame, turned by its hip and knee
      var pieces = [], geos = [];
      function piece(geo, holder) { geos.push(geo); pieces.push({ holder: holder, pos: geo.attributes.position.array.slice(), nor: geo.attributes.normal.array.slice() }); }
      [-1, 1].forEach(function (s) {
        var hip = new THREE.Group(); hip.position.set(s * 0.06, 0.80, 0);
        var th = new THREE.Object3D(); th.position.y = -0.19; hip.add(th);
        piece(new THREE.CylinderGeometry(0.043, 0.038, 0.38, 10), th);
        var knee = new THREE.Group(); knee.position.y = -0.38; hip.add(knee);
        var sh = new THREE.Object3D(); sh.position.y = -0.19; knee.add(sh);
        piece(new THREE.CylinderGeometry(0.037, 0.022, 0.38, 10), sh);
        var foot = new THREE.Object3D(); foot.scale.set(0.033, 0.024, 0.072); foot.position.set(0, -0.398, -0.032); knee.add(foot);
        piece(new THREE.SphereGeometry(1, 14, 10), foot);
        legs.push({ hip: hip, knee: knee, s: s });
      });
      var legGeo = THREE.mergeGeometries(geos), legMesh = new THREE.Mesh(legGeo, legMat), _nm = new THREE.Matrix3(), _lv = new V3();
      legMesh.castShadow = true; body.add(legMesh); legMeshRef = legMesh;
      poseLegs = function () {
        var P = legGeo.attributes.position.array, Nn = legGeo.attributes.normal.array, o = 0;
        legs.forEach(function (L) { L.hip.updateMatrixWorld(true); });   // the hips aren't in the scene: their "world" is the body
        pieces.forEach(function (pc) {
          var m = pc.holder.matrixWorld; _nm.getNormalMatrix(m);
          for (var i = 0; i < pc.pos.length; i += 3, o += 3) {
            _lv.set(pc.pos[i], pc.pos[i + 1], pc.pos[i + 2]).applyMatrix4(m); P[o] = _lv.x; P[o + 1] = _lv.y; P[o + 2] = _lv.z;
            _lv.set(pc.nor[i], pc.nor[i + 1], pc.nor[i + 2]).applyMatrix3(_nm).normalize(); Nn[o] = _lv.x; Nn[o + 1] = _lv.y; Nn[o + 2] = _lv.z;
          }
        });
        legGeo.attributes.position.needsUpdate = true; legGeo.attributes.normal.needsUpdate = true;
      };
      poseLegs();
      legGeo.computeBoundingSphere(); legGeo.boundingSphere.radius += 0.5;   // room for the stride: it's worked out once
    })();

    /* ---------- One mesh for each material (step 12a) ----------
       The cloth is built piece by piece (the skirt, each sleeve, the bodice and hood; the back cape and the shoulder
       cape), and every piece was a draw call, and another in the sun's shadow map. Pieces that share a material and sit
       at the body's origin are joined here into one geometry. The code that moves a piece each frame still holds that
       piece's own geometry: its position array becomes a window onto its stretch of the joined one, so it writes
       straight into it, and its computeVertexNormals() only marks the joined geometry, whose normals are worked out
       once at the end of update(). */
    var joined = [];
    (function () {
      var byMat = [];
      body.children.slice().forEach(function (m) {
        if (!m.isMesh || m.position.lengthSq() || m.rotation.x || m.rotation.y || m.rotation.z || m.scale.x !== 1 || m.scale.y !== 1 || m.scale.z !== 1 || m === legMeshOf()) return;
        var g = byMat.filter(function (b) { return b.mat === m.material; })[0];
        if (!g) byMat.push(g = { mat: m.material, meshes: [] });
        g.meshes.push(m);
      });
      byMat.forEach(function (g) {
        if (g.meshes.length < 2) return;
        var geos = g.meshes.map(function (m) { if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals(); return m.geometry; });
        var names = Object.keys(geos[0].attributes).sort().join();
        if (geos.some(function (ge) { return Object.keys(ge.attributes).sort().join() !== names || !ge.index; })) return;   // not alike: leave them be
        var all = THREE.mergeGeometries(geos);
        if (!all) return;
        var posAttr = all.attributes.position, off = 0;
        geos.forEach(function (ge) {
          var n = ge.attributes.position.count, view = posAttr.array.subarray(off * 3, (off + n) * 3);
          ge.attributes.position = { array: view, count: n, itemSize: 3 };
          Object.defineProperty(ge.attributes.position, 'needsUpdate', { set: function (v) { if (v) posAttr.needsUpdate = true; } });
          ge.computeVertexNormals = function () { all.userData.stale = true; };
          off += n;
        });
        var mesh = new THREE.Mesh(all, g.mat);
        mesh.castShadow = g.meshes[0].castShadow; mesh.receiveShadow = g.meshes[0].receiveShadow;
        g.meshes.forEach(function (m) { body.remove(m); });
        body.add(mesh);
        joined.push(all);
      });
    })();

    /* ---------- The cape over the sleeves ----------
       Each frame, each sleeve as a line of rings (centre and how far it reaches across, level), from
       its moved vertices; then every cape vertex near a sleeve is moved straight out from the body's
       axis by sleevePush(): far enough to clear the sleeve by CAPE_GAP where the sleeve is under
       it, and less and less round about, so the cape lies over the sleeve as a smooth mound.
       Why it's a mound (step 10d): the first version moved only the vertices a sleeve would touch
       and counted the cuff for 10 cm below its centre, all or nothing, so as the cuff rose and fell
       a row of vertices on the cape's long side jumped several centimetres from one frame to the
       next (a flash of dark green seen from behind). Now every part of it is continuous: across
       the sleeve the cape follows a parabola CAPE_WIDE times the sleeve's width (it covers the
       sleeve's round section everywhere, with no vertical sides), and below the cuff it hangs on
       for CUFF_BELOW (the cuff's ring is tilted, so it reaches below its centre) and then fades
       out over CAPE_HANG, as cloth hangs from whatever holds it out. Toward the cape's middle it
       fades too (CAPE_SIDE), so the two sleeves never meet. In time: the cape can't lag behind a
       sleeve coming at it (the sleeve would show through), and a walking arm reaches it at about
       1.5 m/s, so it starts early instead. The swing is a known function of the stride, so the
       cape also makes part of the room the sleeve will need at the phases in AHEAD (most for
       the nearest), which starts it moving gently about a sixth of a stride before the sleeve
       arrives; it settles back over CAPE_SETTLE seconds once the sleeve has gone. At rest
       nothing is pushed, so the statues (statue()) are unchanged. */
    var CAPE_GAP = 0.02, CUFF_BELOW = 0.1, CAPE_HANG = 0.24, CAPE_WIDE = 1.5, CAPE_CAP = 1.04, CAPE_SIDE = 0.05, CAPE_SETTLE = 0.12;
    var ROWS_S = 17, RING_S = 19;
    // the stride phases ahead (radians) at which the cape already makes room, and how much of that room it makes
    var AHEAD = [[0.3, 0.8], [0.6, 0.6], [0.9, 0.4], [1.2, 0.2]], aheadN = 0;
    function newLine() { return { x: new Float32Array(ROWS_S), y: new Float32Array(ROWS_S), z: new Float32Array(ROWS_S), r: new Float32Array(ROWS_S) }; }
    sleeves.forEach(function (sl) {
      sl.line = newLine();
      sl.ahead = AHEAD.map(newLine);
      // each ring at rest: its centre, how far along the sleeve it is and how far it reaches across
      sl.ring = newLine(); sl.ringT = new Float32Array(ROWS_S);
      var p = sl.base;
      for (var j = 0; j < ROWS_S; j++) {
        var cx = 0, cy = 0, cz = 0, n = RING_S - 1, q, o, r = 0;
        for (q = 0; q < n; q++) { o = (j * RING_S + q) * 3; cx += p[o]; cy += p[o + 1]; cz += p[o + 2]; }
        cx /= n; cy /= n; cz /= n;
        for (q = 0; q < n; q++) { o = (j * RING_S + q) * 3; r = Math.max(r, Math.sqrt((p[o] - cx) * (p[o] - cx) + (p[o + 2] - cz) * (p[o + 2] - cz))); }
        sl.ring.x[j] = cx; sl.ring.y[j] = cy; sl.ring.z[j] = cz; sl.ring.r[j] = r; sl.ringT[j] = sl.ts[j * RING_S];
      }
    });
    // a sleeve's swing at a stride phase: the angle at the shoulder (a0) and at the cuff (a1: the cuff lags behind the
    // shoulder, so the cloth flows), and how far it turns outward as it goes back. Step 8c: armAmp is smaller at a run
    var _swing = { a0: 0, a1: 0, out: 0 }, _pt = [0, 0, 0];
    function swingAt(sl, ph, armAmp, rest, mv, run, g) {
      var legPh = sl.sd < 0 ? 0 : Math.PI;   // opposite the leg on its side
      g.a0 = -Math.sin(ph + legPh) * armAmp + rest;
      g.a1 = -Math.sin(ph - 0.9 + legPh) * armAmp + rest - 0.15 * run - 0.05 * mv;
      if (TRY.armBack) {   // step 8d (a): the swing back eased off, and the cuff trailing less at speed
        g.a0 = backLimit(g.a0 - rest, TRY.armBack) + rest;
        g.a1 = backLimit(-Math.sin(ph - 0.9 + legPh) * armAmp - TRY.armTrail * (0.15 * run + 0.05 * mv), TRY.armBack) + rest;
      }
      g.out = 0.06 * run + 0.02 * mv + SLEEVE_OUT * Math.max(0, -g.a1);
      return g;
    }
    // a point of the sleeve (tt: 0 at the shoulder, 1 at the cuff) under a swing, written to out[i..i + 2]
    function swingPoint(sl, bx, by, bz, tt, g, out, i) {
      var S = sl.S, w = tt * tt, ang = g.a0 * (1 - w) + g.a1 * w, ro = g.out * tt * sl.sd;
      var x = bx - S.x, y = by - S.y, z = bz - S.z;
      var c = Math.cos(ang), s = Math.sin(ang), y1 = y * c - z * s, z1 = y * s + z * c, co = Math.cos(ro), so = Math.sin(ro);
      out[i] = S.x + x * co - y1 * so; out[i + 1] = S.y + x * so + y1 * co; out[i + 2] = S.z + z1;
    }
    // the sleeve's line of rings under another swing (a ring moves as one piece, so its centre is enough)
    function sleeveAhead(sl, L, g) {
      for (var j = 0; j < ROWS_S; j++) {
        swingPoint(sl, sl.ring.x[j], sl.ring.y[j], sl.ring.z[j], sl.ringT[j], g, _pt, 0);
        L.x[j] = _pt[0]; L.y[j] = _pt[1]; L.z[j] = _pt[2]; L.r[j] = sl.ring.r[j] * 1.05;   // tilted, a ring reaches a little further across
      }
    }
    function sleeveLine(sl) {
      var p = sl.geo.attributes.position.array, L = sl.line;
      for (var j = 0; j < ROWS_S; j++) {
        var cx = 0, cy = 0, cz = 0, n = RING_S - 1, q, o;
        for (q = 0; q < n; q++) { o = (j * RING_S + q) * 3; cx += p[o]; cy += p[o + 1]; cz += p[o + 2]; }
        cx /= n; cy /= n; cz /= n;
        var r = 0;
        for (q = 0; q < n; q++) { o = (j * RING_S + q) * 3; var dx = p[o] - cx, dz = p[o + 2] - cz; r = Math.max(r, Math.sqrt(dx * dx + dz * dz)); }
        L.x[j] = cx; L.y[j] = cy; L.z[j] = cz; L.r[j] = r;
      }
    }
    function smooth01(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }

    /* ---------- Step 8d: the cape over the right sleeve, options to compare (?dev only; step 8e keeps one) ----------
       What's wrong (measured over a stride; the saved test script's cape group reports it for each option): the
       cape gives way straight out from the body's axis, and at its side edge "out" is mostly sideways, so the mound
       over the right sleeve shows from behind as the cape's outline bulging 8 to 10 cm, once a stride. Mostly the
       right: the cuffs swing at thigh height, where the short side is the cape's free hem, which streams back clear
       of the left cuff at a run (at a walk the left bulges too, about half as far), and the long side is mid-cloth,
       which hardly streams, so the right cuff swings back into it at every speed.
       Also found: at a run the right cuff's rim comes through the cape for a few frames a stride (a gold fleck on
       the bulge). A sleeve is taken as level rings (sleeveLine()), but swung back the cuff's ring is tilted and
       its back edge is some 5 cm above its centre, where the cape is only held off the narrower ring above. As it
       is and (c) have it; (a), (b), (d) and the mix keep the cuff clear, so step 8e needs a fix here only if it
       keeps the cape giving way sideways.
       TRY holds the option in use; with every field 0 (the default, and always without ?dev) nothing here runs and
       the Traveler moves exactly as before. capeOption() below switches (engine/dev.js: keys 1 to 6).
         armBack   (a) the sleeves' swing back is eased off toward this angle (radians); the swing forward is kept.
                   armTrail: how much of the cuff's trailing behind at speed is kept (1: all of it)
         hang      (b) the cape's long side stands this much further off the body (metres, from above the cuff down)
         sway      (c) the whole cape swings sideways with the stride, this far at the hem (metres), to the right as
                   the right sleeve goes back; swayLead: how far ahead of the cuff (radians of the stride)
         pushBack  (d) the way the cape gives way over a sleeve: 0 straight out from the axis (as now), 1 straight
                   back (the way the sleeve is going), so from behind its outline hardly moves */
    var CAPE_TRY = [
      { id: 'now', label: 'as it is now' },
      { id: 'arms', label: '(a) arms: a shorter swing back', armBack: 0.1, armTrail: 0.3 },
      { id: 'hang', label: '(b) the long side hangs further off', hang: 0.12 },
      { id: 'sway', label: '(c) the whole cape swings with the stride', sway: 0.07, swayLead: 0.3 },
      { id: 'back', label: '(d) the cape gives way backward, not sideways', pushBack: 1 },
      { id: 'mix', label: 'mix: (d) with a little of (a)', pushBack: 1, armBack: 0.2 }
    ];
    var TRY = { id: 'now', armBack: 0, armTrail: 1, hang: 0, sway: 0, swayLead: 0, pushBack: 0 }, _dir = [0, 1];
    function capeOption(which) {
      if (which == null) return TRY.id;
      var o = typeof which === 'object' ? which : typeof which === 'number' ? CAPE_TRY[which] : CAPE_TRY.filter(function (c) { return c.id === which; })[0];
      if (!o) return TRY.id;
      TRY = { id: o.id || 'custom', armBack: o.armBack || 0, armTrail: o.armTrail == null ? 1 : o.armTrail, hang: o.hang || 0, sway: o.sway || 0, swayLead: o.swayLead || 0, pushBack: o.pushBack || 0 };
      return TRY.id;
    }
    // (a) an angle's backward part (below 0) eased off so it never passes lim; forward is untouched
    function backLimit(a, lim) { return a >= 0 ? a : -lim * Math.tanh(-a / lim); }
    // (b) how much of TRY.hang a cape vertex gets, over its distance from the axis (so it scales its base x and z):
    // nothing in the middle of the back or at the top, all of it toward the long edge from above the cuff down
    function hangAt(part, v) {
      if (!part.hangW) {
        var bb = part.base, w = part.hangW = new Float32Array(bb.length / 3);
        for (var q = 0; q < w.length; q++) {
          var x = bb[q * 3], z = bb[q * 3 + 2], c = Math.atan2(x, z) / (64 * D2R);
          w[q] = smooth01((c - 0.25) / 0.6) * smooth01(part.tAt[q] / 0.45) / Math.sqrt(x * x + z * z);
        }
      }
      return TRY.hang * part.hangW[v];
    }
    // (d) the direction the cape gives way in at a vertex whose direction from the axis is (ux, uz), into _dir
    function pushDir(ux, uz) {
      var b = TRY.pushBack, nx = ux * (1 - b), nz = uz * (1 - b) + b, n = Math.sqrt(nx * nx + nz * nz) || 1;
      _dir[0] = nx / n; _dir[1] = nz / n;
    }
    // sleevePush() along that direction: the same mound (across the sleeve, below the cuff, toward the middle, in time)
    function sleevePushBack(x, y, z, off, ux, uz) {
      pushDir(ux, uz);
      var nx = _dir[0], nz = _dir[1], pn = x * nx + z * nz - off * (ux * nx + uz * nz), push = 0;
      for (var s = 0; s < sleeves.length; s++) {
        var side = x * sleeves[s].sd;
        if (side <= 0) continue;
        var ws = smooth01(side / CAPE_SIDE);
        for (var k = -1; k < aheadN; k++) {
          var L = k < 0 ? sleeves[s].line : sleeves[s].ahead[k], wk = (k < 0 ? 1 : AHEAD[k][1]) * ws;
          for (var j = -1; j + 1 < ROWS_S; j++) {
            var a = Math.max(0, j), b = j + 1, t = 0, wy = 1;
            if (j < 0) {
              var below = L.y[0] - y;
              if (below < 0 || below > CUFF_BELOW + CAPE_HANG) continue;
              if (below > CUFF_BELOW) wy = 1 - smooth01((below - CUFF_BELOW) / CAPE_HANG);
            } else {
              var y0 = L.y[a], y1 = L.y[b];
              if ((y - y0) * (y - y1) > 0) continue;
              t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
            }
            var cx = L.x[a] + (L.x[b] - L.x[a]) * t, cz = L.z[a] + (L.z[b] - L.z[a]) * t, R = L.r[a] + (L.r[b] - L.r[a]) * t + CAPE_GAP;
            var q = ((cx - x) * nz - (cz - z) * nx) / (R * CAPE_WIDE);
            var d = (cx * nx + cz * nz + CAPE_CAP * R * (1 - q * q) - pn) * wy * wk;
            if (d > push) push = d;
          }
        }
      }
      return push;
    }
    // how far out from the body's axis the cape must move at (x, y, z) to lie over the sleeves (0: not at all).
    // off: how far this piece sits outside the cape itself (the motif strip), so it moves exactly as the cape under it
    function sleevePush(x, y, z, off) {
      var rho = Math.sqrt(x * x + z * z);
      if (rho < 1e-4) return 0;
      var ux = x / rho, uz = z / rho, push = 0;
      if (TRY.pushBack) return sleevePushBack(x, y, z, off, ux, uz);   // step 8d (d)
      rho -= off;
      for (var s = 0; s < sleeves.length; s++) {
        var side = x * sleeves[s].sd;
        if (side <= 0) continue;   // only the cape on this sleeve's side
        var ws = smooth01(side / CAPE_SIDE);
        for (var k = -1; k < aheadN; k++) {   // the sleeve now (k = -1), then where it's about to be
          var L = k < 0 ? sleeves[s].line : sleeves[s].ahead[k], wk = (k < 0 ? 1 : AHEAD[k][1]) * ws;
          // row 0 is the cuff: below it (j = -1) the cape hangs from the cuff's ring, at full strength a little way, then fading
          for (var j = -1; j + 1 < ROWS_S; j++) {
            var a = Math.max(0, j), b = j + 1, t = 0, wy = 1;
            if (j < 0) {
              var below = L.y[0] - y;
              if (below < 0 || below > CUFF_BELOW + CAPE_HANG) continue;
              if (below > CUFF_BELOW) wy = 1 - smooth01((below - CUFF_BELOW) / CAPE_HANG);
            } else {
              var y0 = L.y[a], y1 = L.y[b];
              if ((y - y0) * (y - y1) > 0) continue;
              t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
            }
            var cx = L.x[a] + (L.x[b] - L.x[a]) * t, cz = L.z[a] + (L.z[b] - L.z[a]) * t, R = L.r[a] + (L.r[b] - L.r[a]) * t + CAPE_GAP;
            var along = cx * ux + cz * uz, q = (cx * uz - cz * ux) / (R * CAPE_WIDE);
            var d = (along + CAPE_CAP * R * (1 - q * q) - rho) * wy * wk;
            if (d > push) push = d;
          }
        }
      }
      return push;
    }

    /* ---------- Each frame ---------- */
    var time = 0, nextBlink = 3, blinkT = 0;
    function update(dt, speed, o) {
      time += dt;
      var walk = o && o.walk || 1.9, runSp = o && o.run || 5.2, reduced = !!(o && o.reduced);
      var run = Math.max(0, Math.min(1, (speed - walk) / Math.max(0.1, runSp - walk)));
      var stride = 1.3 + 0.7 * run;   // m a full stride (step 8c: shorter at a run, to go with the smaller swing)
      anim.phase += speed * dt / stride * Math.PI * 2;
      // the legs' swing (step 8c: a little less at a run, which pushed the thighs through the robe)
      var mv = Math.min(1, speed / 1.2), amp = mv * (0.4 + 0.12 * run), phase = anim.phase;
      anim.mv = mv; anim.run = run;
      legs.forEach(function (L, i) {
        var ph = phase + i * Math.PI;
        L.hip.rotation.x = Math.sin(ph) * amp;
        L.knee.rotation.x = -Math.max(0, Math.cos(ph)) * amp * 1.5;
        anim.legs[i] = { x: L.s * 0.06, th: L.hip.rotation.x, kn: L.knee.rotation.x };
      });
      poseLegs();
      body.position.y = -Math.abs(Math.sin(phase)) * 0.035 * mv + (1 - mv) * Math.sin(time * 2.2) * 0.004;
      if (!reduced && time > nextBlink) { blinkT = 0.13; nextBlink = time + 2.5 + Math.random() * 4; }
      blinkT = Math.max(0, blinkT - dt);
      eyes.forEach(function (e) { e.scale.y = blinkT > 0 ? 0.08 : 0.8; });
      body.rotation.x = -0.1 * run - 0.03 * mv;
      var i, v, m, a, b;
      for (m = 0; m < morphing.length; m++) {
        var mo = morphing[m];
        a = mo.geo.attributes.position.array; b = mo.base;
        for (i = 0; i < a.length; i += 3) mo.fn(b[i], b[i + 1], b[i + 2], a, i);
        mo.geo.attributes.position.needsUpdate = true; mo.geo.computeVertexNormals();
      }
      // sleeves: swing opposite the leg on their side (swingAt(), swingPoint())
      var armAmp = mv * (0.28 - 0.1 * run);
      aheadN = armAmp > 1e-4 ? AHEAD.length : 0;   // standing still, the sleeves are going nowhere
      sleeves.forEach(function (sl) {
        var rest = (1 - mv) * Math.sin(time * 1.6 + sl.sd) * 0.02;
        var g = swingAt(sl, phase, armAmp, rest, mv, run, _swing);
        var p = sl.geo.attributes.position.array, bb = sl.base;
        for (var ii = 0, vv = 0; ii < p.length; ii += 3, vv++) swingPoint(sl, bb[ii], bb[ii + 1], bb[ii + 2], sl.ts[vv], g, p, ii);
        sl.geo.attributes.position.needsUpdate = true; sl.geo.computeVertexNormals();
        // where the sleeve is now (from its moved vertices), and where it will be a little further on in the stride
        sleeveLine(sl);
        for (var q = 0; q < aheadN; q++) sleeveAhead(sl, sl.ahead[q], swingAt(sl, phase + AHEAD[q][0], armAmp, rest, mv, run, _swing));
      });
      // back cape: streams back and lifts with speed, ripples a little; where a sleeve swings back under
      // it, the cape lies out over the sleeve (sleevePush()), so the sleeve never comes through it
      var back = 0.14 * mv + 0.22 * run, lift = 0.1 * run;
      var keep = dt > 0 ? Math.exp(-dt / CAPE_SETTLE) : 0;
      // step 8d (c): the cape swings from the shoulders like a pendulum, to the right as the right cuff goes back (the
      // cuff's swing is sin(phase - 0.9), swingAt()) and a little before it, most at the hem
      var trying = TRY.hang || TRY.sway, swayA = TRY.sway ? -TRY.sway * mv * Math.sin(phase - 0.9 + TRY.swayLead) : 0;
      cape.forEach(function (part, pi) {
        var p = part.geo.attributes.position.array, bb = part.base, out = part.out || (part.out = new Float32Array(p.length / 3));
        for (i = 0, v = 0; i < p.length; i += 3, v++) {
          var f = part.tAt[v], k = f * f, rip = Math.sin(bb[i] * 14 + time * (3 + 5 * mv)) * 0.012 * f * (0.3 + mv);
          var px = bb[i], py = bb[i + 1] + k * lift, pz = bb[i + 2] + k * back + rip;
          if (trying) {   // step 8d (b) and (c): the long side standing further off; the whole cape swinging with the stride
            if (TRY.hang) { var hw = hangAt(part, v); px += hw * bb[i]; pz += hw * bb[i + 2]; }
            px += swayA * f;
          }
          // out over the sleeves (the motif, part 1, sits 4 mm outside the cape and moves with it): at once on the way
          // out, easing on the way back
          var d = sleevePush(px, py, pz, pi ? 0.004 : 0), e = out[v];
          e = d >= e ? d : d + (e - d) * keep;
          out[v] = e;
          if (e > 0) {
            var rho = Math.sqrt(px * px + pz * pz);
            if (TRY.pushBack) { pushDir(px / rho, pz / rho); px += _dir[0] * e; pz += _dir[1] * e; }   // step 8d (d)
            else { px += px / rho * e; pz += pz / rho * e; }
          }
          p[i] = px; p[i + 1] = py; p[i + 2] = pz;
        }
        part.geo.attributes.position.needsUpdate = true; part.geo.computeVertexNormals();
      });
      // the joined cloth's normals, once for all its pieces
      for (i = 0; i < joined.length; i++) if (joined[i].userData.stale) { joined[i].userData.stale = false; joined[i].computeVertexNormals(); }
    }

    // capeVerts: the back cape's positions (x, y, z for each of its 25 × 17 vertices), for the saved test script
    return { root: root, height: 1.6, update: update, capeVerts: cape[0].geo.attributes.position.array,
      sleeveVerts: sleeves.map(function (sl) { return sl.geo.attributes.position.array; }), capeOption: capeOption, capeOptions: CAPE_TRY.map(function (c) { return { id: c.id, label: c.label }; }) };
  }

  /* A statue of the Traveler (header, statue()): a fresh copy posed at rest, merged, then disposed */
  function statue(THREE, pal) {
    var t = create(THREE, pal), INSIDE = 0.6;
    t.update(0, 0, { reduced: true });
    t.root.updateMatrixWorld(true);
    var pos = [], nor = [], shd = [], disposeList = [];
    t.root.traverse(function (o) {
      if (!o.isMesh) return;
      disposeList.push(o);
      if (o.userData.noStatue) return;
      var g = o.geometry.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      if (g.index) { var gi = g.toNonIndexed(); g.dispose(); g = gi; }
      g.applyMatrix4(o.matrixWorld);
      var P = g.attributes.position.array, Nn = g.attributes.normal.array, f = o.userData.statueShade || 1, i;
      for (i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(Nn[i]); }
      for (i = 0; i < P.length / 3; i++) shd.push(f);
      if (o.material.side === THREE.DoubleSide) {   // the inside: the same triangles wound the other way
        for (i = 0; i < P.length; i += 9) {
          [0, 6, 3].forEach(function (k) { pos.push(P[i + k], P[i + k + 1], P[i + k + 2]); nor.push(-Nn[i + k], -Nn[i + k + 1], -Nn[i + k + 2]); shd.push(INSIDE); });
        }
      }
      g.dispose();
    });
    disposeList.forEach(function (o) {
      o.geometry.dispose();
      [].concat(o.material).forEach(function (m) { ['map', 'emissiveMap'].forEach(function (k) { if (m[k]) m[k].dispose(); }); m.dispose(); });
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute('shade', new THREE.Float32BufferAttribute(shd, 1));
    return out;
  }

  M.traveler = { create: create, statue: statue };
})();
