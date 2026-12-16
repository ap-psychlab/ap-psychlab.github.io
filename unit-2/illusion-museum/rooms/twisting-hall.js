/* Room: the twisting hall (a passage, east). Registers with APPSYCH_MUSEUM (format: registry.js).
   From Prototype v13: through the rotunda's east arch, a short vestibule, then a square tunnel
   4 × 4 m from 17 to 47 m out whose four faces roll slowly round its length, 6° a metre (180° in
   all), so you end up walking on what was the ceiling, straight into the upside-down Expectations
   wing (rooms/expectations.js), its floor 4 m up. "Down" follows the floor (up()), and the hall
   carries you round with its twist (carry()): without that, walking straight would drift you
   1.6 m sideways into a wall. Each face has its own tint (the art palette's --art-tube-* group)
   with a faint grid and a darker rib every 3 m, drawn in its shader, so the roll is plain to see;
   lamps on two faces every 6 m light it. Under reduced motion a ring at each end offers a fade to
   the other end (skips). The fox's warps skip it too; it has no warp point of its own.
   Details that matter: the carry turns the character's position and velocity about the axis by
   the change in twist between the old and new x, after each move and before the walls push you
   out; the frame isn't turned (the eased "up" already rolls it), and the fox isn't carried (it
   follows footsteps, which lie on the floor wherever they were made). A point placed inside the
   tube isn't on its floor (you fall to the nearest face), so scripts walk in from x 10. The skip
   rings show only under reduced motion (without it, the hall is the point): one lands you in the
   wing at (50.2, 4, 0), the other just inside the arch (14.2, 0, 0) facing west. The tube casts
   no shadow itself: a shell 0.3 m outside it (SHELL), drawn only into the shadow map, does (the
   single surface casting onto itself showed acne in waves). Its ground hole ends at 47.25 m and
   Expectations' starts at 47.35 m (holes mustn't overlap). On the directory's map it's drawn
   under the rooms. Budget at step 10: 102 draw calls / 129k triangles inside; 480 collision boxes.
   Its corners dip below the ground as it rolls, so the hub leaves a hole in the ground there
   (below). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var TWIST = { x0: 17, x1: 47, half: 2, axisY: 2, segs: 120 };   // the tube runs along +x (east), its axis 2 m up
  var SHELL = 0.3;   // the shadow shell's distance outside the faces
  function angle(x) { return Math.max(0, Math.min(1, (x - TWIST.x0) / (TWIST.x1 - TWIST.x0))) * Math.PI; }
  function inside(p) { return p.x >= TWIST.x0 && p.x <= TWIST.x1 + 0.2 && Math.abs(p.z) < 3 && p.y > -1.5 && p.y < 5.5; }
  // the floor's centre line at x, where a ring lies
  function floorAt(x) { var th = angle(x); return [x, TWIST.axisY - TWIST.half * Math.cos(th), -TWIST.half * Math.sin(th)]; }

  M.room({
    id: 'twisting-hall',
    name: 'Twisting hall',
    order: 25,
    kind: 'passage',
    bearing: 90,
    outline: [[[16.2, -2.4], [17, -2.4], [17, -2], [47, -2], [47, 2], [17, 2], [17, 2.4], [16.2, 2.4]]],   // the directory's map only (passages aren't listed)
    below: [[[17, -3], [47.25, -3], [47.25, 3], [17, 3]]],
    skips: [
      { at: [16.0, 0, 0], to: [50.2, 4, 0], facing: 90, label: 'Fade to the far end of the hall' },
      { at: floorAt(46.2), to: [14.2, 0, 0], facing: 270, label: 'Fade to the far end of the hall' }
    ],

    up: function (p, out) {
      if (!inside(p)) return false;
      var th = angle(p.x);
      out.set(0, Math.cos(th), Math.sin(th));
      return true;
    },
    // the floor rolls as you go: turn with it about the hall's axis, so walking straight keeps you
    // on the same line across the floor
    carry: function (prev, next, m) {
      if (!inside(prev) || !inside(next)) return false;
      var d = angle(next.x) - angle(prev.x);
      if (Math.abs(d) < 1e-9) return false;
      // a turn by d about the axis (x along the hall, through y = axisY, z = 0)
      var c = Math.cos(d), s = Math.sin(d), y0 = TWIST.axisY;
      m.set(1, 0, 0, 0,
            0, c, -s, y0 - c * y0,
            0, s, c, -s * y0,
            0, 0, 0, 1);
      return 'you';
    },

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, mat = k.mat, pal = ctx.pal, C = M.collision, V3 = THREE.Vector3;

      /* ---------- The vestibule behind the east arch, and the tube's square mouth ---------- */
      k.wbox(16.2, 17, -2.4, 2.4, -0.3, 0, mat.floor);
      [-1, 1].forEach(function (s) { k.wbox(16.2, 17, s * 2.4, s * 2.9, 0, 8.5, mat.wall); });
      k.wbox(16.2, 17, -2.9, 2.9, 8, 8.5, mat.stone);
      k.panel({ across: 'v', at: 16.7, depth: 0.3, outline: k.rectOutline(4.8, -0.05, 8), holes: [k.rectOutline(4, -0.02, 4)], mat: mat.wall });
      k.wbox(16.7, 17, -2.4, -2, 0, 8, null); k.wbox(16.7, 17, 2, 2.4, 0, 8, null); k.wbox(16.7, 17, -2, 2, 4, 8, null);

      /* ---------- The tube: four faces, each turned by the twist at its x ---------- */
      var N = TWIST.segs, L = TWIST.x1 - TWIST.x0, h = TWIST.half;
      var faces = [pal.tubeFloor, pal.tubeA, pal.tubeCeil, pal.tubeB];
      // face f's direction out from the axis and its direction across, in the (y, z) plane, at roll th
      function faceDirs(f, th) {
        var up = [Math.cos(th), Math.sin(th)], sd = [-Math.sin(th), Math.cos(th)];
        var n = [[-up[0], -up[1]], sd, up, [-sd[0], -sd[1]]][f];
        var a = [sd, up, [-sd[0], -sd[1]], [-up[0], -up[1]]][f];
        return [n, a];
      }
      var pos = [], nor = [], col = [], muv = [], idx = [], shell = [];
      for (var f = 0; f < 4; f++) {
        var base = pos.length / 3;
        for (var i = 0; i <= N; i++) {
          var x = TWIST.x0 + L * i / N, da = faceDirs(f, angle(x)), n = da[0], a = da[1];
          [-1, 1].forEach(function (sg) {
            pos.push(x, TWIST.axisY + h * n[0] + sg * h * a[0], h * n[1] + sg * h * a[1]);
            var H = h + SHELL;   // the shadow shell, a little outside the faces
            shell.push(x, TWIST.axisY + H * n[0] + sg * H * a[0], H * n[1] + sg * H * a[1]);
            nor.push(0, -n[0], -n[1]); col.push(faces[f].r, faces[f].g, faces[f].b); muv.push(x - TWIST.x0, (sg + 1) * h);
          });
          if (i < N) { var b = base + i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setAttribute('mUv', new THREE.Float32BufferAttribute(muv, 2));
      g.setIndex(idx);
      // a faint 1 m grid and a darker rib every 3 m, in the tube's own metres (mUv)
      var tubeMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
      tubeMat.name = 'twisting-hall';
      tubeMat.onBeforeCompile = function (sh) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mUv; varying vec2 vMUv;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n vMUv = mUv;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMUv;')
          .replace('#include <map_fragment>', '#include <map_fragment>\n' +
            ' { vec2 gg = abs(fract(vMUv - 0.5) - 0.5) / max(fwidth(vMUv), vec2(1e-4));' +
            '   float gl = 1.0 - min(min(gg.x, gg.y), 1.0);' +
            '   float rib = 1.0 - smoothstep(0.08, 0.16, abs(fract(vMUv.x / 3.0 + 0.5) - 0.5) * 3.0);' +
            '   diffuseColor.rgb *= (1.0 - 0.12 * gl) * (1.0 - 0.32 * rib); }');
      };
      tubeMat.customProgramCacheKey = function () { return 'twisting-hall-tube'; };
      var tube = new THREE.Mesh(g, tubeMat);
      tube.name = 'twisting-hall-tube';
      tube.receiveShadow = true;
      k.object(tube);
      // the sun's shadow comes from a shell just outside the faces, drawn only into the shadow
      // map: a single surface casting onto itself shows acne in waves across it
      var sg2 = new THREE.BufferGeometry();
      sg2.setAttribute('position', new THREE.Float32BufferAttribute(shell, 3));
      sg2.setIndex(idx);
      var shellMesh = new THREE.Mesh(sg2, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
      shellMesh.name = 'twisting-hall-shadow';
      shellMesh.castShadow = true;
      k.object(shellMesh);

      // collision: a thin box behind each face every 0.25 m; lamps on the two side faces every 6 m
      var seg = L / N, t = 0.4;
      for (i = 0; i < N; i++) {
        var xm = TWIST.x0 + seg * (i + 0.5), th = angle(xm);
        for (f = 0; f < 4; f++) {
          var d2 = faceDirs(f, th), nn = d2[0], aa = d2[1];
          var c = new V3(xm, TWIST.axisY + (h + t / 2) * nn[0], (h + t / 2) * nn[1]);
          k.collide(new C.Box(c, new V3(1, 0, 0), new V3(0, aa[0], aa[1]), new V3(0, nn[0], nn[1]), new V3(seg / 2 + 0.02, h + t, t / 2)));
        }
        if (i % 24 === 12) {
          [1, 3].forEach(function (ff) {
            var nf = faceDirs(ff, th)[0], af = faceDirs(ff, th)[1];
            // a slim lamp in a dark stone housing along the face, at its middle, with a glow round it
            var basis = new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, af[0], af[1]), new V3(0, -nf[0], -nf[1]));
            var hous = new THREE.BoxGeometry(0.4, 0.12, 0.06); hous.applyMatrix4(basis);
            hous.translate(xm, TWIST.axisY + (h - 0.03) * nf[0], (h - 0.03) * nf[1]);
            k.addWorld(hous, mat.stoneDark, { shadow: false });
            var lg = new THREE.BoxGeometry(0.32, 0.04, 0.04); lg.applyMatrix4(basis);
            lg.translate(xm, TWIST.axisY + (h - 0.07) * nf[0], (h - 0.07) * nf[1]);
            k.addWorld(lg, mat.flame);
            var halo = new THREE.PlaneGeometry(1.8, 1.1);
            halo.applyMatrix4(new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, af[0], af[1]), new V3(0, -nf[0], -nf[1])));
            halo.translate(xm, TWIST.axisY + (h - 0.01) * nf[0], (h - 0.01) * nf[1]);
            k.addWorld(halo, mat.glow);
          });
          ctx.lamp({ at: [xm, TWIST.axisY, 0], power: 7, range: 8 });
        }
      }
    }
  });
})();
