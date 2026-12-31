/* Hall of Illusions — paint on the building's own stone: APPSYCH_MUSEUM.paint
 *
 * Load after registry.js. Two pieces for an exhibit whose picture is painted on a wall or in a niche: a mesh cut from the
 * stone as built, and a material that puts a picture on it in the light the stone stands in. Any number of paintings that
 * share one picture (or one sheet of pictures) can be one mesh, so one draw call.
 *
 * PICTURE COORDINATES. Each corner of a paint mesh has a place in the picture, its pic attribute: three numbers (a, b, w),
 *   with the picture read at (a / w, b / w), from (0, 0), its bottom left, to (1, 1). On a flat painting facing you w is 1
 *   and a, b are plain texture coordinates. In a picture painted to be seen from one spot (cut(), below) w is how far away
 *   the corner is, so the picture is laid out along the lines of sight and not along the stone.
 *
 * paint.cut(o)   the paint of a picture seen from one spot: every triangle of the meshes that faces the spot, cut to the
 *   picture's edges and lifted LIFT toward the spot along its lines of sight. Returns plain arrays { position, normal, pic }
 *   (world coordinates; append the arrays of several calls to paint them as one mesh). o has:
 *     meshes     the stone's (THREE.Mesh; ctx.built(id) holds a room's)
 *     eye, ahead, right, up   the spot [x, y, z] and unit vectors: the way it looks and the picture's right and up
 *     area       [left, right, bottom, top]: the picture's edges as slopes from the spot (sideways or up, over ahead)
 *     planes     optional [[n, d], …]: only stone with p · n ≥ d is painted (world coordinates); or a function (corners) →
 *                such a list for one triangle, or null to leave it bare
 *     normal     optional: one normal for all the paint, for even light over every face of it (without it, each face's own)
 *   It doesn't ask what is hidden from the spot: that is painted too, out of sight behind the stone in front.
 * paint.geometry(THREE, parts)   those arrays as a THREE.BufferGeometry
 * paint.material(THREE, texture, o)   lit like stone, so it follows the lamps, day and night, High and Low: the picture times
 *   the light that falls on it. o.gain: how bright (1: as white plaster holding the picture's colours); o.tint: how much of
 *   the light's colour it takes (0 to 1). material.userData.gain and .tint are its uniforms ({ value }).
 *   .even is another, a THREE.Vector4: x, y, z an even light of its own and w how much of it (0 to 1) takes the place of the
 *   light that falls there, so that pictures in different places can be seen in the same light (exhibits/paintings.js).
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var LIFT = 0.004, NEAR = 0.5, OVER = 2e-5;   // the paint's height off the stone (m), the nearest stone it's put on (m), and how far a piece overlaps its neighbours (a slope)

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function clip(poly, f) {   // the part of a polygon where f isn't negative
    var out = [];
    poly.forEach(function (p, i) {
      var q = poly[(i + 1) % poly.length], a = f(p), b = f(q);
      if (a >= 0) out.push(p);
      if ((a >= 0) !== (b >= 0)) { var s = a / (a - b); out.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s]); }
    });
    return out;
  }

  function cut(o) {
    var out = { position: [], normal: [], pic: [] }, E = o.eye, F = o.ahead, R = o.right, U = o.up, A = o.area;
    function one(tri) {
      var e1 = sub(tri[1], tri[0]), e2 = sub(tri[2], tri[0]);
      var n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], len = Math.sqrt(dot(n, n));
      if (len < 1e-10) return;
      n = [n[0] / len, n[1] / len, n[2] / len];
      var h = dot(sub(E, tri[0]), n);
      if (h < 0.01) return;                                     // it faces away from the spot, or is edge on to it
      var planes = typeof o.planes === 'function' ? o.planes(tri) : o.planes || [];
      if (!planes) return;
      var poly = tri;
      planes.forEach(function (c) { if (poly.length) poly = clip(poly, function (p) { return dot(p, c[0]) - c[1]; }); });
      // from here on in the spot's own terms: sideways, up, ahead
      poly = poly.map(function (p) { var d = sub(p, E); return [dot(d, R), dot(d, U), dot(d, F)]; });
      [function (p) { return p[2] - NEAR; }, function (p) { return p[0] - A[0] * p[2]; }, function (p) { return A[1] * p[2] - p[0]; },
        function (p) { return p[1] - A[2] * p[2]; }, function (p) { return A[3] * p[2] - p[1]; }].forEach(function (f) { if (poly.length) poly = clip(poly, f); });
      if (poly.length < 3) return;
      // each corner a hair outward from the piece's middle, then back along its line of sight onto the face, lifted
      var flat = poly.map(function (p) { return [p[0] / p[2], p[1] / p[2]]; }), cx = 0, cy = 0;
      flat.forEach(function (p) { cx += p[0] / flat.length; cy += p[1] / flat.length; });
      var pts = [];
      for (var i = 0; i < flat.length; i++) {
        var ox = flat[i][0] - cx, oy = flat[i][1] - cy, ol = Math.sqrt(ox * ox + oy * oy) || 1, x = flat[i][0] + ox / ol * OVER, y = flat[i][1] + oy / ol * OVER;
        var d = [F[0] + R[0] * x + U[0] * y, F[1] + R[1] * x + U[1] * y, F[2] + R[2] * x + U[2] * y], nd = dot(d, n);
        if (nd > -1e-7) return;
        var w = (h - LIFT) / -nd;
        pts.push({ at: [E[0] + d[0] * w, E[1] + d[1] * w, E[2] + d[2] * w], pic: [(x - A[0]) / (A[1] - A[0]) * w, (y - A[2]) / (A[3] - A[2]) * w, w] });
      }
      for (i = 1; i + 1 < pts.length; i++) [pts[0], pts[i], pts[i + 1]].forEach(function (p) {
        Array.prototype.push.apply(out.position, p.at); Array.prototype.push.apply(out.normal, o.normal || n); Array.prototype.push.apply(out.pic, p.pic);
      });
    }
    o.meshes.forEach(function (m) {
      var p = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : p.count, v = m.position.clone();
      function at(i) { v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m.matrixWorld); return [v.x, v.y, v.z]; }
      for (var i = 0; i + 2 < n; i += 3) one([at(i), at(i + 1), at(i + 2)]);
    });
    return out;
  }

  function geometry(THREE, parts) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(parts.position, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(parts.normal, 3));
    g.setAttribute('pic', new THREE.Float32BufferAttribute(parts.pic, 3));
    return g;
  }

  function material(THREE, texture, o) {
    var uni = { uPic: { value: texture }, uGain: { value: o && o.gain != null ? o.gain : 1 }, uTint: { value: o && o.tint != null ? o.tint : 1 }, uEven: { value: new THREE.Vector4(1, 1, 1, 0) } };
    var mat = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
    mat.name = 'paint';
    mat.userData.gain = uni.uGain; mat.userData.tint = uni.uTint; mat.userData.even = uni.uEven;
    mat.onBeforeCompile = function (sh) {
      Object.keys(uni).forEach(function (u) { sh.uniforms[u] = uni[u]; });
      sh.vertexShader = 'attribute vec3 pic; varying vec3 vPic;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPic = pic;');
      // the material is white, so what the shader works out is the light alone; the picture goes on at the end
      sh.fragmentShader = 'uniform sampler2D uPic; uniform float uGain, uTint; uniform vec4 uEven; varying vec3 vPic;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight = texture2D(uPic, vPic.xy / vPic.z).rgb * uGain * mix(mix(vec3(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722))), outgoingLight, uTint), uEven.xyz, uEven.w);\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = function () { return 'paint'; };
    return mat;
  }

  M.paint = { cut: cut, geometry: geometry, material: material, LIFT: LIFT };
})();
