/* Room: the twisting hall (a passage, east). Registers with APPSYCH_MUSEUM (format: registry.js).
   Through the rotunda's east arch, a short vestibule, then a square tunnel 4 × 4 m from 17 to 47 m out whose four faces roll
   slowly round its length, 6° a metre (180° in all), so you end up walking on what was the ceiling, straight into the
   upside-down Expectations wing (rooms/expectations.js), its floor 4 m up. "Down" follows the floor (up()), and the hall
   carries you round with its twist (carry()): without that, walking straight would drift you 1.6 m sideways into a wall.
   Each face has its own tint (the art palette's --art-tube-* group) with a faint grid and a darker rib every 3 m, drawn in
   its shader, so the roll is plain to see; lamps on two faces every 6 m show along it, two of the five pairs with a real
   light. Under reduced motion a ring at each end offers a fade to the other end (skips). The fox's warps skip it too; it has
   no warp point of its own.
   Details that matter: the carry turns the character's position and velocity about the axis by
   the change in twist between the old and new x, after each move and before the walls push you
   out; the frame isn't turned (the eased "up" already rolls it), and the fox isn't carried (it
   follows footsteps, which lie on the floor wherever they were made). A point placed inside the
   tube isn't on its floor (you fall to the nearest face), so scripts walk in from x 10. The skip
   rings show only under reduced motion (without it, you walk the hall): one lands you in the wing at (50.2, 4, 0), the other
   just inside the arch (14.2, 0, 0) facing west. The tube casts no shadow itself: a shell 0.3 m outside it (SHELL), drawn
   only into the shadow map, does (the single surface casting onto itself shows acne in waves). Its ground hole ends at 47.25
   m and Expectations' starts at 47.35 m (holes mustn't overlap). On the directory's map it's drawn under the rooms. Its
   corners dip below the ground as it rolls, so the hub leaves a hole in the ground there (below).
   Its ends (buildEnds(), below): a gold sun medallion and two warm banners just outside the rotunda mouth, a pale moon and
   two blue banners just outside the far one, each hanging toward its own end's floor, so they turn slowly in view as you
   walk and are upright when you arrive. Walking close to a side wall, the follow camera pulls in as it passes a banner, as
   it does past a column.
   Its ends add 4 draw calls and 1.2k triangles; the hall has 486 collision boxes. */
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
    fox: { here: 'The hall turns, and you turn with it.' },
    order: 25,
    kind: 'passage',
    bearing: 90,
    portals: [{ to: 'hub', at: 16.2, w: 4.8, h: 8 }],   // the rotunda's east arch (the hall's own 4 m mouth is just beyond it)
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
          // two of the five lamp pairs have a real light, a third of the way in from each end (the others' flames and glows
          // are only drawn)
          if (i === 36 || i === 84) ctx.lamp({ at: [xm, TWIST.axisY, 0], power: 11, range: 11 });
        }
      }

      buildEnds(ctx);
    }
  });

  /* ---------- The ends: a sun (rotunda end) and a moon (far end), each with two banners ----------
     Each end's pieces hang just outside the tube, on the stone round its mouth (the vestibule's
     wall on the rotunda side, the Expectations entry wall's inner face at the far end), from
     brackets set into the wall just above the opening, so they're square to their own floor (in
     the tube's first and last metres they'd already be turned a little). They're built upright in
     a local frame (x along the hall, y up from that end's floor, z across it) and turned by the
     tube's roll at their x (endMatrix: none at the rotunda end, half a turn at the far end), so
     from the other end they hang the wrong way up and right themselves as you walk. ENDS: where
     they hang (sunX, moonX) and the wall faces behind them (sunWall, moonWall), and how big; the medallion is small because the tube is 4 m high and the follow camera
     rides at about 2.9 m (its sphere 0.22 m): its lower edge stays above 3.15 m. Each piece has a
     thin collision box, so the camera stops short of it instead of passing through (they're all
     above 2.4 m, out of the character's reach). The banners sway in their shader (uSway, set by
     ctx.animate, so they hang still under reduced motion); they don't cast shadows. */
  var ENDS = { sunX: 16.45, sunWall: 16.7, moonX: 48.05, moonWall: 47.8, discY: 3.57, discR: 0.38, bannerS: 1.4, bannerW: 0.6, top: 3.96, low: 2.4, notch: 0.24 };
  function endMatrix(THREE, x) {
    return new THREE.Matrix4().makeTranslation(0, TWIST.axisY, 0)
      .multiply(new THREE.Matrix4().makeRotationX(angle(x)))
      .multiply(new THREE.Matrix4().makeTranslation(0, -TWIST.axisY, 0));
  }
  function buildEnds(ctx) {
    var THREE = ctx.THREE, k = ctx.kit, pal = ctx.pal, C = M.collision, V3 = THREE.Vector3;
    var E = ENDS, css = function (c) { return '#' + c.getHexString(); };
    // a shape in the (z, y) plane facing along x, extruded depth d and centred on x0
    function relief(shapes, d, x0, y0) {
      var g = new THREE.ExtrudeGeometry(shapes, { depth: d, bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, -d / 2); g.rotateY(Math.PI / 2);   // shape x → −z, depth → x
      g.translate(x0, y0, 0);
      return g;
    }
    function circle(r, cx, cy) { var s = new THREE.Shape(); s.absarc(cx || 0, cy || 0, r, 0, Math.PI * 2, false); return s; }
    function star(cx, cy, r) {   // a four-pointed star
      var s = new THREE.Shape();
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + Math.PI / 2, rr = i % 2 ? r * 0.35 : r; if (i) s.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); else s.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
      return s;
    }
    var L = function (c, glow) { var m = new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(glow) }); return m; };
    var sunMat = L(pal.hallSun, 0.35), moonMat = L(pal.hallMoon, 0.3), nightMat = L(pal.hallBannerNight, 0.15);
    sunMat.name = 'hall-sun'; moonMat.name = 'hall-moon'; nightMat.name = 'hall-night';
    function put(g, x, mat) { g.applyMatrix4(endMatrix(THREE, x)); k.addWorld(g, mat, { shadow: false }); }
    function box(x, y, z, hx, hy, hz) {   // a collision box in the end's local frame
      var m = endMatrix(THREE, x), c = new V3(x, y, z).applyMatrix4(m);
      var ay = new V3(0, 1, 0).transformDirection(m), az = new V3(0, 0, 1).transformDirection(m);
      k.collide(new C.Box(c, new V3(1, 0, 0), ay, az, new V3(hx, hy, hz)));
    }

    // the sun: a gold disc with twelve rays, long and short
    var X = E.sunX, rays = [];
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, R = i % 2 ? 0.31 : E.discR, s = new THREE.Shape();
      var pt = function (r, w) { return [r * Math.cos(a) - w * Math.sin(a), r * Math.sin(a) + w * Math.cos(a)]; };
      var p0 = pt(0.2, -0.055), p1 = pt(R, 0), p2 = pt(0.2, 0.055);
      s.moveTo(p0[0], p0[1]); s.lineTo(p1[0], p1[1]); s.lineTo(p2[0], p2[1]); s.lineTo(p0[0], p0[1]);
      rays.push(s);
    }
    put(relief(rays, 0.07, X, E.discY), X, sunMat);
    put(relief([circle(0.21)], 0.15, X, E.discY), X, sunMat);
    put(relief([circle(0.15)], 0.19, X, E.discY), X, sunMat);   // a raised centre, so it reads as carved
    // the moon: a blue disc with a pale crescent and three stars standing out of both faces
    X = E.moonX;
    var r1 = 0.27, r2 = 0.235, cx = 0.11, cy = 0.04, d = Math.hypot(cx, cy), th = Math.atan2(cy, cx);
    var aa = (r1 * r1 - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(r1 * r1 - aa * aa), beta = Math.atan2(hh, aa), gam = Math.atan2(hh, aa - d);
    var cres = new THREE.Shape(), n = 32;
    for (i = 0; i <= n; i++) { var f = th + beta + (2 * Math.PI - 2 * beta) * i / n; if (i) cres.lineTo(r1 * Math.cos(f), r1 * Math.sin(f)); else cres.moveTo(r1 * Math.cos(f), r1 * Math.sin(f)); }
    for (i = 1; i <= n; i++) { var q = th + (2 * Math.PI - gam) - (2 * Math.PI - 2 * gam) * i / n; cres.lineTo(cx + r2 * Math.cos(q), cy + r2 * Math.sin(q)); }
    put(relief([cres, star(0.15, 0.07, 0.06), star(0.07, -0.15, 0.04), star(0.26, -0.15, 0.035)], 0.13, X, E.discY), X, moonMat);
    put(relief([circle(E.discR)], 0.07, X, E.discY), X, nightMat);
    // a stone arm from the wall face out to x, at height y and z across, just above the opening
    function arm(x, wall, y, z, w) { put(new THREE.BoxGeometry(Math.abs(wall - x) + 0.05, 0.08, w).translate((x + wall) / 2, y, z), x, k.mat.stoneDark); }
    [[E.sunX, E.sunWall], [E.moonX, E.moonWall]].forEach(function (xw) {
      var x = xw[0];
      put(new THREE.BoxGeometry(0.1, 0.16, 0.12).translate(x, 3.94, 0), x, k.mat.stoneDark);   // the hanger
      arm(x, xw[1], 4.04, 0, 0.12);
      box(x, E.discY, 0, 0.1, E.discR, E.discR);
    });

    // the banners: one mesh for all four, coloured from one canvas (day on the left, night on the right)
    var cv = document.createElement('canvas'), em = document.createElement('canvas');
    cv.width = em.width = 384; cv.height = em.height = 512;
    var g = cv.getContext('2d'), ge = em.getContext('2d');
    ge.fillStyle = '#000'; ge.fillRect(0, 0, 384, 512);
    [0, 1].forEach(function (e) {
      var x0 = e * 192, base = css(e ? pal.hallBannerNight : pal.hallBannerDay), trim = css(e ? pal.hallMoon : pal.hallSun);
      g.fillStyle = base; g.fillRect(x0, 0, 192, 512);
      [g, ge].forEach(function (c) {
        c.fillStyle = trim; c.strokeStyle = trim;
        c.fillRect(x0 + 12, 0, 6, 512); c.fillRect(x0 + 174, 0, 6, 512);   // side trims
        c.fillRect(x0 + 12, 40, 168, 6); c.fillRect(x0 + 12, 392, 168, 6);   // bands
        var mx = x0 + 96, my = 170;
        c.beginPath();
        if (!e) {   // a sun
          c.arc(mx, my, 32, 0, Math.PI * 2); c.fill();
          for (var j = 0; j < 12; j++) {
            var b = j * Math.PI / 6, rr = j % 2 ? 52 : 62;
            c.beginPath(); c.moveTo(mx + 38 * Math.cos(b - 0.17), my + 38 * Math.sin(b - 0.17));
            c.lineTo(mx + rr * Math.cos(b), my + rr * Math.sin(b)); c.lineTo(mx + 38 * Math.cos(b + 0.17), my + 38 * Math.sin(b + 0.17)); c.fill();
          }
        } else {    // a crescent and stars
          c.arc(mx, my, 54, 0, Math.PI * 2); c.fill();
          c.fillStyle = c === g ? base : '#000';
          c.beginPath(); c.arc(mx + 22, my - 8, 47, 0, Math.PI * 2); c.fill();
          c.fillStyle = trim;
          [[mx + 30, my - 12, 11], [mx + 14, my + 28, 7], [mx + 52, my + 30, 6]].forEach(function (st) {
            c.beginPath();
            for (var j = 0; j < 8; j++) { var b = j * Math.PI / 4 - Math.PI / 2, rr = j % 2 ? st[2] * 0.35 : st[2]; c.lineTo(st[0] + rr * Math.cos(b), st[1] + rr * Math.sin(b)); }
            c.fill();
          });
        }
        // three diamonds down the middle
        [270, 314, 352].forEach(function (y, j) {
          var w = 12 - j * 2; c.beginPath(); c.moveTo(mx, y - w); c.lineTo(mx + w, y); c.lineTo(mx, y + w); c.lineTo(mx - w, y); c.fill();
        });
      });
      // a slightly darker hem below the lower band
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x0, 398, 192, 114);
    });
    function tex(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
    var bannerMat = new THREE.MeshLambertMaterial({ map: tex(cv), emissive: 0xffffff, emissiveMap: tex(em), emissiveIntensity: 0.28, side: THREE.DoubleSide });
    bannerMat.name = 'hall-banners';
    var sway = { value: 0 };
    bannerMat.onBeforeCompile = function (sh) {
      sh.uniforms.uSway = sway;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; attribute float aPh; uniform float uSway;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
          ' transformed.x += aT * aT * 0.07 * sin(uSway * 0.8 + aPh) + aT * 0.012 * sin(uSway * 2.3 + aPh * 2.0 + aT * 4.0);');
    };
    bannerMat.customProgramCacheKey = function () { return 'twisting-hall-banners'; };
    var pos = [], nor = [], uv = [], at = [], ph = [], idx = [], COLS = 4, ROWS = 9;
    [[E.sunX, 0, -1, E.sunWall], [E.moonX, 1, 1, E.moonWall]].forEach(function (end) {
      var x = end[0], e = end[1], wall = end[3], m = endMatrix(THREE, x), nrm = new V3(end[2], 0, 0);
      [-1, 1].forEach(function (side) {
        var base = pos.length / 3, zc = side * E.bannerS;
        for (var r = 0; r <= ROWS; r++) {
          for (var c = 0; c <= COLS; c++) {
            var off = -E.bannerW / 2 + E.bannerW * c / COLS, bottom = E.low + E.notch * (1 - Math.abs(off) / (E.bannerW / 2));
            var y = E.top - (E.top - bottom) * r / ROWS, p = new V3(x, y, zc + off).applyMatrix4(m);
            pos.push(p.x, p.y, p.z); nor.push(nrm.x, nrm.y, nrm.z);
            uv.push(e * 0.5 + 0.5 * c / COLS, (y - E.low) / (E.top - E.low));
            at.push((E.top - y) / (E.top - E.low)); ph.push(e * 1.7 + side * 0.9);
            if (r < ROWS && c < COLS) { var b = base + r * (COLS + 1) + c; idx.push(b, b + COLS + 1, b + 1, b + 1, b + COLS + 1, b + COLS + 2); }
          }
        }
        put(new THREE.BoxGeometry(0.05, 0.05, E.bannerW + 0.12).translate(x, E.top + 0.02, zc), x, k.mat.stoneDark);   // the rod
        arm(x, wall, 4.04, zc - E.bannerW / 2 - 0.03, 0.05); arm(x, wall, 4.04, zc + E.bannerW / 2 + 0.03, 0.05);
        box(x, (E.top + E.low) / 2, zc, 0.12, (E.top - E.low) / 2, E.bannerW / 2 + 0.06);
      });
    });
    var bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    bg.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1));
    bg.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1));
    bg.setIndex(idx);
    var banners = new THREE.Mesh(bg, bannerMat);
    banners.name = 'twisting-hall-banners';
    banners.receiveShadow = true;
    bg.computeBoundingSphere(); bg.boundingSphere.radius += 0.2;   // the sway moves them a little past their bounds
    k.object(banners);
    ctx.animate(function (t) { sway.value = t; });
  }
})();
