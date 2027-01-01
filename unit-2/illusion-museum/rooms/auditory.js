/* Room: the auditory room (south-east, behind the rotunda's south-east door). Registers with APPSYCH_MUSEUM (format:
   registry.js). A round, domed room 18 m across for the illusions you hear, built by the kit (kit.js, THE ROUND ROOM), at the end of
   a short straight passage with a door. Places in the room are the kit's: degrees clockwise from straight ahead as you walk in,
   metres from its middle, which is 31 m from the rotunda's:
   - 180 the way in, 0 its own sealed doorway (the 24 m beyond it are kept clear);
   - eight nooks, 36° apart. Clockwise from the way in: on your left 216 (tritone-paradox.js in exhibits/), 252
     (missing-fundamental.js) and 288 (shepard-tone.js); 324 and 36 either side of the sealed doorway; on your right 72
     (one-melody-or-two.js), 108 (bounce-or-pass.js) and 144 (where-is-it.js). The others are empty.
   In the floor round the middle, twelve inlaid notes. Beside the warp point, the listening stand (STAND): E there opens the list of
   the room's sounds (engine/listen.js).
   It stands clear of Motion (2.7 m), the rotunda's niches (3.3 m) and the twisting hall (6.2 m), walls included.

   The door (DOOR): two stone leaves in the rotunda's opening, within the drum's own thickness, that slide into the wall. On each
   face stands a pair of gold eighth notes joined by a beam (NOTES), one note on each leaf and the beam cut where the leaves meet, the
   same way round from either side; a band of light runs across them from left to right (PULSE: slow, and steady under reduced motion). It opens when she comes within NEAR of it, from either side, and shuts once she's past
   FAR and the camera is on her side of it, well clear; it changes at once under reduced motion. While it's shut each side is hidden
   from the other (portals, closed). The leaves and the lining of the
   opening behind them are one mesh, slid and lit in its shader.

   Its outside shows from the garden only past the south end of Motion and its annex, or from high up over the annex's roof (outside()): its dome
   is too low to show over Motion's.
   Where to change what: its size and distance, R and U; the dome's height, RISE; the door, DOOR, NOTES and PULSE; the stand, STAND. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit) return;
  var ID = 'auditory', BEARING = 135, F = M.frame(BEARING), D2R = Math.PI / 180;
  var W = M.kit.WING, RK = M.kit.ROUND;
  var R = 9, U = 31, RISE = 3, IN = U - R - RK.LINK;      // its radius, its middle's distance, how far the dome rises, where the room's own doorway begins
  var WAY = { w: 3, spring: 2.5, h: 4, wall: 0.8 };       // the passage: as wide and high as the rotunda's door
  var NOOKS = [36, 72, 108, 144, 216, 252, 288, 324];
  var DOOR = { u: 15.6, thick: 0.25, near: 6, far: 7.5, time: 1, eye: 0.8 };   // its middle; how near she opens it; how far she must be, and the camera, before it shuts; seconds
  /* The notes on the door, in metres as you face it (0 across: where the leaves meet): stems, the right edge of each note's stem; foot, the heads' middles'
     height; top, the beam's upper edge at the first stem, and how much it rises for each metre across; beam, its thickness; stem, a stem's width; head,
     half a head's length and height, and its tilt; out, how far they stand out from the stone */
  var NOTES = { stems: [-0.37, 0.87], foot: 1.24, top: 2.92, rise: 0.14, beam: 0.3, stem: 0.125, head: [0.345, 0.235, 0.42], out: 0.07 };
  // the light that runs across them: seconds from one to the next, how long one takes, how wide its band is and how far it leans (m); how
  // strong it is, and the steady light between two and under reduced motion
  var PULSE = { every: 3.2, time: 1.7, wide: 0.42, lean: 0.35, most: 0.7, rest: 0.2, still: 0.42 };
  var ARRIVE = U - 4.6, STAND = { u: ARRIVE + 0.6, v: 1.05, reach: 1.6 };

  function from(at, r, s) { var a = at * D2R; return F.at(U + r * Math.cos(a) - (s || 0) * Math.sin(a), r * Math.sin(a) + (s || 0) * Math.cos(a)); }
  function strip(at, r0, r1, hw) { return [from(at, r0, -hw), from(at, r1, -hw), from(at, r1, hw), from(at, r0, hw)]; }
  function at(u, v, y) { var p = F.at(u, v); return [p[0], y || 0, p[1]]; }
  var circle = [];
  for (var i = 0; i < 48; i++) circle.push(from(i * 7.5, R, 0));
  var outline = [circle, strip(180, R - 0.3, U - W.START, WAY.w / 2)];
  NOOKS.forEach(function (n) { outline.push(strip(n, R - 0.3, R + W.NOOK_D, W.NOOK_W / 2)); });

  // The south end of Motion's hall, of its apse and of its annex, walls included ([half its width, how far south, and from how high up the
  // room shows over it]), and the room's outer corners: from the garden the room is in sight only if a line to one of them passes south of
  // all three, or over the annex
  var NEXT = M.getRoom('motion-annex'), ENDS = [[6.5, 36, 9], [3, 39, 9]], corners = [];
  if (NEXT) ENDS.push([W.NAVE + W.WALL, M.kit.wingEnds(NEXT, M.kit.annexEntry(NEXT).start).door, 8]);
  NOOKS.concat([0]).forEach(function (n) { corners.push(from(n, R + W.NOOK_D + W.WALL, -W.NOOK_W / 2 - W.WALL), from(n, R + W.NOOK_D + W.WALL, W.NOOK_W / 2 + W.WALL)); });
  function outside(eye) {
    if (eye.x > -ENDS[0][0] || eye.y > 9) return true;
    return corners.some(function (p) {
      var slope = (p[1] - eye.z) / (p[0] - eye.x);
      return ENDS.every(function (e) { return eye.y > e[2] || eye.z + slope * (-e[0] - eye.x) > e[1] && eye.z + slope * (e[0] - eye.x) > e[1]; });
    });
  }

  var k = 0, to = 0, light = null;   // the door: 0 shut to 1 open, and where it's going; the light on its notes (uBand, below)
  var door = { closed: function () { return k <= 0; }, state: function () { return { k: k, to: to, light: light ? light.toArray() : null }; }, at: at(DOOR.u, 0) };

  M.room({
    id: ID,
    name: 'Auditory room',
    label: 'Auditory',
    fox: { here: 'Close your eyes if you like. Everything in here is for your ears.', to: 'in the auditory room' },
    sub: 'through the south-east door',
    order: 80,
    kind: 'space',
    roofed: true,
    bearing: BEARING,
    portals: [{ to: 'hub', at: W.START, w: WAY.w, h: WAY.h, closed: door.closed }],   // where the drum meets the passage
    inner: ['nave', 'floor'],
    outside: outside,
    round: { u: U, r: R, rise: RISE, nooks: NOOKS.map(function (n) { return { at: n }; }), piers: [18, 54, 90, 126, 162, 198, 234, 270, 306, 342], lamp: { range: 17.5, far: 24 } },   // (the lamp's light stops short of the rotunda's floor)
    outline: outline,
    door: door,
    // well inside, so that the camera behind you is in the passage, past the door
    warps: [{ id: ID, name: 'Auditory room', at: at(ARRIVE, 0), facing: BEARING, stone: at(ARRIVE + 0.4, -1.4) }],

    build: function (ctx) {
      var THREE = ctx.THREE, kit = ctx.kit, mat = kit.mat, V3 = THREE.Vector3, NO = { shadow: false }, C = M.collision;
      kit.round();

      /* ---------- The passage ---------- */
      var hw = WAY.w / 2, out = hw + WAY.wall, top = WAY.h + 0.7;
      kit.panel({ across: 'v', at: W.START, depth: IN - W.START, outline: kit.rectOutline(2 * out, -0.05, top), holes: [kit.archOutline(WAY.w, WAY.spring)] });
      kit.wbox(W.START, IN, -hw, hw, -0.3, 0, mat.nave, NO);
      [-1, 1].forEach(function (s) { kit.wbox(W.START, IN, s * hw, s * out, 0, top, null); });
      kit.wbox(W.START, IN, -hw, hw, WAY.h, top, null);

      /* ---------- Twelve notes in the floor ---------- */
      var d = kit.sub(new THREE.Matrix4().makeTranslation(0, 0, -U));
      for (var n = 0; n < 12; n++) (function (f) {   // upright as seen from the middle: the head nearest it, the stem away from it, the flag at its end
        function flat(g) { g.rotateX(-Math.PI / 2); g.translate(0, 0.012, -4.4); f.add(g, mat.stoneDark, NO); }
        var head = new THREE.CircleGeometry(0.2, 24); head.scale(1.2, 0.82, 1); head.rotateZ(0.4); flat(head);
        var stem = new THREE.PlaneGeometry(0.06, 0.98); stem.translate(0.2, 0.53, 0); flat(stem);
        var s = new THREE.Shape(); s.moveTo(0.23, 1.02); s.quadraticCurveTo(0.27, 0.8, 0.46, 0.66); s.quadraticCurveTo(0.56, 0.56, 0.46, 0.36); s.quadraticCurveTo(0.48, 0.56, 0.36, 0.62); s.quadraticCurveTo(0.27, 0.67, 0.23, 0.72); s.closePath();
        flat(new THREE.ShapeGeometry(s, 8));
      })(d.frame(n * 30 + 15));

      /* ---------- The listening stand: a short column with a horn that opens toward you ---------- */
      (function () {
        var x = STAND.v, z = -STAND.u;
        var foot = new THREE.CylinderGeometry(0.3, 0.34, 0.12, 24); foot.translate(x, 0.06, z); kit.add(foot, mat.stoneDark, NO);
        var post = new THREE.CylinderGeometry(0.19, 0.23, 0.8, 24); post.translate(x, 0.52, z); kit.add(post, mat.stone, NO);
        var cap = new THREE.CylinderGeometry(0.27, 0.21, 0.1, 24); cap.translate(x, 0.97, z); kit.add(cap, mat.stoneDark, NO);
        // the horn's outline: a narrow neck that flares; its bend is the neck standing in the cap
        var pts = [[0.03, 0], [0.035, 0.12], [0.05, 0.24], [0.085, 0.34], [0.14, 0.42], [0.225, 0.47]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
        var horn = new THREE.LatheGeometry(pts, 28);
        var h = new THREE.Mesh(horn, new THREE.MeshLambertMaterial({ color: ctx.pal.earHorn, side: THREE.DoubleSide }));
        h.name = 'listening-horn'; h.userData.inner = true; h.receiveShadow = true;
        var p = at(STAND.u, STAND.v, 1.0), a = at(ARRIVE, 0, 1.45);
        h.position.fromArray(p);
        h.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(a[0] - p[0], 0.75, a[2] - p[2]).normalize());
        kit.object(h);
        ctx.collide(new C.Cyl(p[0], p[2], 0.34, 0, 1.4));
        ctx.lever({ at: at(STAND.u, STAND.v), within: STAND.reach, label: 'Choose a sound', pull: function () { return ctx.listen(); } });
      })();

      /* ---------- The door ---------- */
      // each vertex has the way its leaf slides (aSide), and whether it's part of the notes and how far along the light's way it is (aNote: x 1 or 0,
      // y metres, from left to right as you face it)
      var parts = [];
      function part(g, side, face) {   // face: 1 or -1 for a piece of the notes, on the side toward the rotunda or toward the passage; 0 for plain stone
        g = g.index ? g.toNonIndexed() : g;
        g.deleteAttribute('uv');
        var p = g.attributes.position, n = g.attributes.normal, c = p.count, on = new Float32Array(c * 2);
        for (var j = 0; j < c; j++) {
          if (face) { var nn = new V3(n.getX(j), n.getY(j) + 0.7, n.getZ(j)).normalize(); n.setXYZ(j, nn.x, nn.y, nn.z); }   // (turned up a little, toward the light, which comes from above here: a lighter gold)
          on[j * 2] = face ? 1 : 0; on[j * 2 + 1] = face * p.getX(j) + PULSE.lean * (p.getY(j) - 2);
        }
        g.setAttribute('aSide', new THREE.Float32BufferAttribute(new Float32Array(c).fill(side), 1));
        g.setAttribute('aNote', new THREE.Float32BufferAttribute(on, 2));
        parts.push(g);
      }
      // a bar with bevelled long edges: its section ([across, out]) carried from a to b along `along` (x or y), leaning by rise
      function bar(w, a, b, along, at) {
        var o = NOTES.out, e = 0.035, s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, o - e); s.lineTo(-w / 2 + e, o); s.lineTo(w / 2 - e, o); s.lineTo(w / 2, o - e); s.lineTo(w / 2, 0); s.closePath();
        var g = new THREE.ExtrudeGeometry(s, { depth: b - a, bevelEnabled: false }), p = g.attributes.position;
        for (var j = 0; j < p.count; j++) {
          var q = p.getX(j), z = p.getY(j), l = a + p.getZ(j);
          if (along === 'x') p.setXYZ(j, l, at(l) + q, z); else p.setXYZ(j, at - q, l, z);
        }
        g.computeVertexNormals();
        return g;
      }
      [-1, 1].forEach(function (s) {
        var leaf = new THREE.BoxGeometry(hw + 0.05, WAY.h + 0.12, DOOR.thick); leaf.translate(s * (hw + 0.05) / 2, WAY.h / 2, 0); part(leaf, s, 0);
      });
      [-1, 1].forEach(function (face) {
        var N = NOTES, mid = function (x) { return N.top - N.beam / 2 + (x - N.stems[0]) * N.rise; };
        function put(g, side) { if (face < 0) g.rotateY(Math.PI); g.translate(0, 0, face * DOOR.thick / 2); part(g, face * side, face); }   // drawn as you face it, then turned round for the passage's side
        N.stems.forEach(function (x, i) {
          var side = i ? 1 : -1, end = i ? x : N.stems[0] - N.stem;
          put(bar(N.beam, Math.min(0, end), Math.max(0, end), 'x', mid), side);
          put(bar(N.stem, N.foot + 0.05, mid(x - N.stem / 2), 'y', x - N.stem / 2), side);
          var o = new THREE.Shape(); o.absellipse(0, 0, N.head[0] - 0.05, N.head[1] - 0.05, 0, Math.PI * 2, false, N.head[2]);
          var head = new THREE.ExtrudeGeometry(o, { depth: N.out - 0.05, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 28 });
          var reach = Math.sqrt(Math.pow(N.head[0] * Math.cos(N.head[2]), 2) + Math.pow(N.head[1] * Math.sin(N.head[2]), 2));   // half its width as it's tilted
          head.translate(x - reach, N.foot, 0); put(head, side);
        });
      });
      // the lining of the opening behind the leaves, which stays put: from the passage the rotunda's own stone isn't there to see
      // while the door is shut. A hair inside the rotunda's opening, and its threshold a hair over the rotunda's floor
      var zb = -DOOR.thick / 2 - 0.003, deep = W.START - DOOR.u + zb;
      var frame = new THREE.Shape(), hole = new THREE.Path();
      kit.rectOutline(2 * (hw + 0.35), -0.05, WAY.h + 0.35).forEach(function (q, j) { if (j) frame.lineTo(q[0], q[1]); else frame.moveTo(q[0], q[1]); });
      kit.archOutline(WAY.w - 0.03, WAY.spring).forEach(function (q, j) { if (j) hole.lineTo(q[0], q[1]); else hole.moveTo(q[0], q[1]); });
      frame.holes.push(hole);
      var lining = new THREE.ExtrudeGeometry(frame, { depth: deep, bevelEnabled: false, curveSegments: 16 }); lining.translate(0, 0, zb - deep); part(lining, 0, 0);
      var sill = new THREE.BoxGeometry(WAY.w, 0.2, deep + DOOR.thick); sill.translate(0, -0.094, zb - deep + (deep + DOOR.thick) / 2); part(sill, 0, 0);
      var geo = THREE.mergeGeometries(parts, false), slide = hw + 0.04;
      geo.rotateY(-BEARING * D2R); geo.translate(door.at[0], 0, door.at[2]);
      geo.computeBoundingSphere(); geo.boundingSphere.radius += slide;
      var right = F.at(0, 1);
      var uni = { uWay: { value: new V3(right[0] * slide, 0, right[1] * slide) }, uOpen: { value: 0 }, uNote: { value: ctx.pal.earNote }, uLit: { value: ctx.pal.earNoteLit }, uBand: { value: new THREE.Vector3(-9, 0, 0) } };   // uBand: the light's middle, its strength, and the steady light
      light = uni.uBand.value;
      var stone = new THREE.MeshLambertMaterial({ color: ctx.pal.stoneDark });
      stone.name = 'auditory-door';
      stone.customProgramCacheKey = function () { return 'auditory-door'; };
      stone.onBeforeCompile = function (sh) {
        Object.assign(sh.uniforms, uni);
        sh.vertexShader = 'attribute float aSide; attribute vec2 aNote; uniform vec3 uWay; uniform float uOpen; varying vec2 vNote;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += uWay * aSide * uOpen; vNote = aNote;');
        sh.fragmentShader = 'uniform vec3 uNote; uniform vec3 uLit; uniform vec3 uBand; varying vec2 vNote;\n' +
          sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, uNote, vNote.x);').replace('#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n float band = (vNote.y - uBand.x) / ' + PULSE.wide.toFixed(3) + ';\n totalEmissiveRadiance += uLit * vNote.x * (uBand.z + uBand.y * exp(-band * band));');
      };
      var leaves = new THREE.Mesh(geo, stone);
      leaves.name = 'auditory-door'; leaves.receiveShadow = true; leaves.userData.between = 'hub';
      kit.object(leaves);
      var dw = new V3(F.at(0, 1)[0], 0, F.at(0, 1)[1]), du = new V3(F.at(1, 0)[0], 0, F.at(1, 0)[1]);
      var shape = ctx.collide(new C.Box(new V3(door.at[0], WAY.h / 2, door.at[2]), dw, new V3(0, 1, 0), du, new V3(hw, WAY.h / 2, DOOR.thick / 2)));

      var clock = 0;
      ctx.watch(function (dt, her, eye) {
        var hu = F.x(1, 0) * her.x + F.z(1, 0) * her.z - DOOR.u, hv = F.x(0, 1) * her.x + F.z(0, 1) * her.z, eu = F.x(1, 0) * eye.x + F.z(1, 0) * eye.z - DOOR.u;
        var far = Math.abs(her.y) > 3 ? 99 : Math.hypot(hu, hv);
        if (far < DOOR.near) to = 1;
        else if (far > DOOR.far && (hu > 0 ? eu > DOOR.eye : eu < -DOOR.eye)) to = 0;
        var still = ctx.reduced();
        if (k !== to) {
          k = still ? to : to > k ? Math.min(to, k + dt / DOOR.time) : Math.max(to, k - dt / DOOR.time);
          uni.uOpen.value = k * k * (3 - 2 * k);
          shape.off = k > 0.65;
        }
        clock = (clock + dt) % PULSE.every;
        var t = clock / PULSE.time, end = NOTES.stems[1] + 2.4 * PULSE.wide + PULSE.lean;   // (from past one end of the notes to past the other)
        uni.uBand.value.set(still || t >= 1 ? -9 : -end + 2 * end * t, still || t >= 1 ? 0 : PULSE.most, still ? PULSE.still : PULSE.rest);
      });
    }
  });
})();
