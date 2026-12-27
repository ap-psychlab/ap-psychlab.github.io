/* Exhibit: the painted hall (a puzzle, Find the spot; full size), in the side room of the same name off Expectations.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). One round picture is painted down the whole
   hall: on its floor, both side walls, its ceiling, its end wall and the door in it. On the way in it is only streaks;
   from one spot near the far end, looking back, it is whole. There is no ring to start with: the puzzle is solved when the
   walking camera has stayed at the spot for HOLD seconds, with the door shut and the picture there (spot, ready), and the
   Traveler then takes the last step, so that the picture closes exactly (settle).

   The spot (EYE) is where the follow camera sits (5 m back, 16° down: engine/controller.js CAM) when the Traveler stands on
   the ring facing back up the hall with the camera's default tilt and zoom. The picture's circle (RHO from its middle to its
   rim, its middle AIM from level) then lies between the top of the view and just under the top of her head, so it is seen
   whole without touching the camera. Its views are from there too, without her (away).

   The paint is worked out from the hall as built (ctx.built). Every triangle of the room's meshes that faces the spot is cut
   to a square pyramid round the picture's circle and lifted LIFT toward the spot along its own lines of sight; the hall is
   convex and nothing stands in it, so whatever is hidden from the spot is hidden by the stone in front of it. The result is
   one mesh with one lit material (the hall's light falls on it as on the stone, by day and at night): its shader sends each
   point's line from the spot to a place in the picture, and paints nothing outside the circle. Points are projected from
   where they were built (the seat attribute), so the paint on the door's leaves slides away with them.
   GAIN sets how bright the paint is: at this strength a wall's paint is about as bright as the picture itself. Each face
   has its own shade and takes TINT of the light's colour. It isn't tone mapped.

   The picture is data in a file of its own (PICTURE: painted-hall-picture.js, a square cut to the picture's circle), since a
   picture file can't be read into a 3D scene from a local folder. It's added to the page the first time the Traveler comes
   near (NEARBY), decoded and sent to the graphics card, and only then does the door open (the room's door.wait). If it can't
   be had the door opens on a bare hall, and the puzzle can't be solved. Any round picture works: only that file knows which.

   Views: See it (the spot), A step aside (1 m to the right: the picture shears where the hall's faces meet), From the door
   (the streaks, on the way in), Side by side. debug() gives what scripted checks need. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  var room = M && M.getRoom('painted-hall');
  if (!room) return;
  var ID = 'painted-hall', D2R = Math.PI / 180, H = room.painted, P = H.at, door = H.door;
  var PICTURE = 'painted-hall-picture.js';
  var CAM_BACK = 5 * Math.cos(16 * D2R), CAM_UP = 1.55 + 5 * Math.sin(16 * D2R);   // engine/controller.js CAM: dist, pitch, height
  var S = 30;                                  // the spot's distance from the end wall (m)
  var RHO = 13, AIM = -4.7;                    // degrees: the picture's radius, and its middle above level
  var WITHIN = 0.75, HOLD = 0.45;
  var LIFT = 0.004, OVER = 1e-4;               // the paint's height off the stone (m); how far a piece overlaps its neighbours (in the picture's units)
  var GAIN = { day: 2.9, night: 2.6 }, TINT = 0.35, FADE = 0.5;   // how strongly the paint takes the light, and how much of its colour; the picture's fade in (s)
  var NEARBY = { x0: 44, x1: 81, z0: -16, z1: 42 };   // Expectations and the hall, on the ground plan

  var EYE = P(S, 0, CAM_UP), RING = P(S - CAM_BACK, 0, 0);
  // the picture's axis, its right and its up, seen from the spot (looking back up the hall: your right there is the hall's left)
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mix(a, x, b, y) { return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]; }
  var AHEAD = sub(P(S - 1, 0, CAM_UP), EYE), UP = sub(P(S, 0, CAM_UP + 1), EYE), R = sub(P(S, -1, CAM_UP), EYE);
  var F = mix(AHEAD, Math.cos(AIM * D2R), UP, Math.sin(AIM * D2R)), U = mix(UP, Math.cos(AIM * D2R), AHEAD, -Math.sin(AIM * D2R));
  var LOOK = mix(EYE, 1, F, 10), T = Math.tan(RHO * D2R);
  var pic = { state: 'none', size: 0 };        // none, loading, ready or failed

  M.exhibit({
    id: ID,
    title: 'Painted hall',
    fox: 'Somebody has painted this hall from end to end. What do you think it’s a picture of?',
    room: ID,
    kind: 'full',
    puzzle: true,
    away: true,
    indoors: true,
    ring: { at: RING, facing: 0 },
    spot: { eye: EYE, look: LOOK, within: WITHIN, angle: 25, hold: HOLD, settle: true, ready: function () { return pic.state === 'ready' && door.shut(); } },
    shard: { at: P(S - CAM_BACK - 2, 1.7, 0) },
    terms: ['linear-perspective', 'top-down-processing', 'monocular-depth-cues'],
    ced: ['2.1.B.2', '2.1.A.1'],
    placard: {
      saw: 'On the way in, the hall is covered in streaks of paint that don’t look like anything. From one spot near the far end, looking back, they become a glowing fox with a fan of tails, leaping through the stars. It seems to hang in front of you as one flat, round picture, but it’s spread over the floor, both walls, the ceiling, the end wall and even the door.',
      why: 'Your eye only gets a flat picture, and a flat picture doesn’t say how far away anything is. The paint was worked out from this one spot: a straight line from your eye through each point of the fox was followed until it met stone, and that point was painted there. So paint 10 m away and paint 30 m away land in your view side by side, exactly where one flat picture would put them.\n\nUsually monocular depth cues tell you that a hall is deep. Here the hall’s own lines do draw together as they run away from you (linear perspective), but the picture is drawn without any regard for them, and your brain goes with the fox. It knows what a fox looks like, so once enough of the pieces fit, it sees a whole animal and not five painted surfaces. That is top-down processing: what you know shapes what you see.\n\nA painting made to line up from a single spot is called anamorphic. Artists have made them for about 500 years.',
      tryThis: 'Take A step aside and watch where the fox bends: at the corners, where the paint passes from one surface to another. Then walk back to the door. Now that you know what’s there, can you pick out a paw or a tail in the streaks?'
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: LOOK, fov: 34, hfov: 30 },
      { id: 'aside', label: 'A step aside', eye: P(S, -1, CAM_UP), look: mix(P(S, -1, CAM_UP), 1, F, 10), fov: 34, hfov: 30 },
      { id: 'door', label: 'From the door', eye: P(1.6, 0.4, 1.7), look: P(12, 0, 1.5), fov: 62, hfov: 50 },
      { id: 'both', label: 'Side by side', split: ['see', 'door'] }
    ],
    build: function (ctx) {
      var THREE = ctx.THREE, stone = ctx.built(ID);
      if (!stone) throw new Error('the room isn’t built');
      stone.updateMatrixWorld(true);

      /* ---- the paint: the hall's own triangles, cut to the picture ---- */
      var pos = [], nor = [], seat = [], side = [];
      var EDGE = T * 1.01, CUTS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      function pictureSpace(p) { var d = sub(p, EYE); return [dot(d, R), dot(d, U), dot(d, F)]; }
      function clip(poly, f) {   // the part of a polygon where f isn't negative
        var out = [];
        poly.forEach(function (p, i) {
          var q = poly[(i + 1) % poly.length], a = f(p), b = f(q);
          if (a >= 0) out.push(p);
          if ((a >= 0) !== (b >= 0)) { var s = a / (a - b); out.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s]); }
        });
        return out;
      }
      function paint(a, b, c, sd) {
        var e1 = sub(b, a), e2 = sub(c, a), n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], len = Math.sqrt(dot(n, n));
        if (len < 1e-10) return;
        n = [n[0] / len, n[1] / len, n[2] / len];
        var h = dot(sub(EYE, a), n);
        if (h < 0.01) return;                                   // it faces away from the spot, or is edge on to it
        var poly = clip([a, b, c].map(pictureSpace), function (p) { return p[2] - 0.5; });
        CUTS.forEach(function (q) { if (poly.length) poly = clip(poly, function (p) { return p[2] * EDGE - p[0] * q[0] - p[1] * q[1]; }); });
        if (poly.length < 3) return;
        // each corner as its place in the picture, pushed a hair outward (OVER), then back along its line of sight onto the face, lifted
        var flat = poly.map(function (p) { return [p[0] / p[2], p[1] / p[2]]; }), cx = 0, cy = 0;
        flat.forEach(function (p) { cx += p[0] / flat.length; cy += p[1] / flat.length; });
        var pts = flat.map(function (p) {
          var ox = p[0] - cx, oy = p[1] - cy, ol = Math.sqrt(ox * ox + oy * oy) || 1, x = p[0] + ox / ol * OVER, y = p[1] + oy / ol * OVER;
          var d = [F[0] + R[0] * x + U[0] * y, F[1] + R[1] * x + U[1] * y, F[2] + R[2] * x + U[2] * y], nd = dot(d, n);
          return nd < -1e-7 ? mix(EYE, 1, d, (h - LIFT) / -nd) : null;
        });
        if (pts.indexOf(null) >= 0) return;
        for (var i = 1; i + 1 < pts.length; i++) [pts[0], pts[i], pts[i + 1]].forEach(function (p) {
          pos.push(p[0], p[1], p[2]); seat.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); side.push(sd);
        });
      }
      var _v = new THREE.Vector3();
      stone.traverse(function (o) {
        if (!o.isMesh || o.userData.caster || !o.geometry.attributes.position) return;
        var p = o.geometry.attributes.position, idx = o.geometry.index, sd = o.geometry.attributes.side, n = idx ? idx.count : p.count;   // (sd: the door's leaves, still shut, as they're built)
        function at(i) { _v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld); return [_v.x, _v.y, _v.z]; }
        for (var i = 0; i + 2 < n; i += 3) paint(at(i), at(i + 1), at(i + 2), sd ? sd.getX(i) : 0);
      });
      var geo = new THREE.BufferGeometry(), attr = new THREE.BufferAttribute(new Float32Array(pos), 3);
      geo.setAttribute('position', attr);
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
      geo.setAttribute('seat', new THREE.BufferAttribute(new Float32Array(seat), 3));
      geo.computeBoundingSphere();

      /* ---- its material ---- */
      var blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
      var uni = { uPic: { value: blank }, uEye: { value: new THREE.Vector3().fromArray(EYE) }, uR: { value: new THREE.Vector3().fromArray(R) },
        uU: { value: new THREE.Vector3().fromArray(U) }, uF: { value: new THREE.Vector3().fromArray(F) }, uT: { value: T }, uShow: { value: 0 }, uGain: { value: GAIN.day }, uTint: { value: TINT } };
      var mat = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
      mat.name = 'painted-hall';
      mat.onBeforeCompile = function (sh) {
        Object.keys(uni).forEach(function (u) { sh.uniforms[u] = uni[u]; });
        sh.vertexShader = 'attribute vec3 seat; uniform vec3 uEye, uR, uU, uF; varying vec3 vPic;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 dPic = seat - uEye; vPic = vec3(dot(dPic, uR), dot(dPic, uU), dot(dPic, uF));');
        sh.fragmentShader = 'uniform sampler2D uPic; uniform float uT, uShow, uGain, uTint; varying vec3 vPic;\n' +
          sh.fragmentShader.replace('#include <map_fragment>',
            'vec2 pPic = vPic.xy / (vPic.z * uT); float rPic = length(pPic); vec4 cPic = texture2D(uPic, pPic * 0.5 + 0.5);\n' +
            ' float aPic = 1.0 - smoothstep(1.0 - min(0.02, 1.5 * fwidth(rPic)), 1.0, rPic); if (aPic <= 0.0) discard;\n' +
            ' diffuseColor = vec4(vec3(1.0), aPic * uShow);')   // (white, so that what is worked out below is the light alone)
            .replace('#include <opaque_fragment>', 'outgoingLight = cPic.rgb * uGain * mix(vec3(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722))), outgoingLight, uTint);\n#include <opaque_fragment>');
      };
      mat.customProgramCacheKey = function () { return 'painted-hall'; };
      var mesh = new THREE.Mesh(geo, mat);
      mesh.name = 'painted-hall-paint'; mesh.renderOrder = -1;   // before anything else you can see through (the fox's glow, a shard's)
      mesh.receiveShadow = true; mesh.visible = false;
      ctx.kit.object(mesh);
      door.onMove(function (d) {
        for (var i = 0; i < side.length; i++) if (side[i]) attr.array[i * 3] = seat[i * 3] + side[i] * d;
        attr.needsUpdate = true;
      });

      /* ---- the picture: fetched when it's needed ---- */
      door.wait(true);
      var shown = 0, glow = -1, dark = 0;
      function setGain() {
        uni.uGain.value = (GAIN.day + (GAIN.night - GAIN.day) * dark) * (1 + (glow >= 0 ? 0.3 * Math.sin(Math.min(1, glow) * Math.PI) : 0));
      }
      ctx.time(function (night) { dark = night; setGain(); });
      setGain();
      function failed() { pic.state = 'failed'; door.wait(false); }
      function decode() {
        var d = M.pictures[ID], img = new Image();
        if (!d) { failed(); return; }
        img.onerror = failed;
        img.onload = function () {
          (img.decode ? img.decode() : Promise.resolve()).then(function () {
            var tex = new THREE.Texture(img);
            tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
            ctx.warm(tex);
            uni.uPic.value = tex; pic.size = img.naturalWidth; pic.state = 'ready'; mesh.visible = true;
            delete M.pictures[ID];                              // (the text of it; the picture itself is on the graphics card)
            door.wait(false);
          }).catch(failed);
        };
        img.src = d.src;
      }
      function fetchPicture() {
        pic.state = 'loading';
        var s = document.createElement('script');
        s.src = PICTURE; s.onload = decode; s.onerror = failed;
        document.head.appendChild(s);
      }
      ctx.watch(function (dt, at) {
        if (pic.state === 'none' && at.x > NEARBY.x0 && at.x < NEARBY.x1 && at.z > NEARBY.z0 && at.z < NEARBY.z1) fetchPicture();
        if (pic.state === 'ready' && shown < 1) { shown = Math.min(1, shown + dt / FADE); uni.uShow.value = shown; }
        // once solved: the paint brightens and settles (not under reduced motion)
        if (glow >= 0) { glow += dt / 1.8; if (glow >= 1) glow = -1; setGain(); }
      });

      return {
        solved: function () { if (!ctx.reduced()) glow = 0; },
        debug: function () {
          return { eye: EYE, look: LOOK, ring: RING, right: R, up: U, rho: RHO, aim: AIM, within: WITHIN, hold: HOLD, triangles: pos.length / 9,
            picture: pic.state, size: pic.size, shown: shown, glow: glow, door: door.state() };
        }
      };
    }
  });
})();
