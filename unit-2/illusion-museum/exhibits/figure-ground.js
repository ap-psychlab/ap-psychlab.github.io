/* Exhibit: Faces or vase (the figure-ground columns), full size, in the Gestalt Garden against
   the north-west wall's plain stretch. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Two dark stone piers carved as face profiles stand nose to nose on one plinth under one lintel,
   in front of a pale plastered panel, so the pale gap between them is closed on every side: a
   vase. See it looks straight at them from the ring; From the side shows two slabs a metre off
   the wall with nothing between them.
   Its own controls: Gap (the piers slide apart or together), Trace (None, Vase, Faces: bright
   lines drawn just in front of the stone; the reveal views switch Vase on until you choose) and
   Swap tones (pale piers on a dark panel).
   Unlit on purpose: the piers, plinth, lintel and panel are MeshBasicMaterial with their shading
   painted into vertex colours (shade(): fronts one tone, sides a little darker, tops lighter), so
   they look the same at High and Low and whatever the sun does. At High the dome's shadow ends
   on this wall in a slanting line (the upper right of the panel is in raking sun), and real light would make one pier's
   inner side bright and the other's dark: a depth cue that settles which is the object. The panel's tone is the plaster's in
   shade, to sit with the wall beside it; at night both tones follow the sky light (ctx.time), as the wall beside them does.
   The profile (PROF): [height, how far it stands out], bottom to top, splined. The right pier is the same outline mirrored
   point by point (scaling a mesh by −1 would turn its faces inside out). The pieces move in the room's frame (ctx.kit.place:
   x = v, z = −u). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(225);
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var U0 = 27.5, V_FRONT = 5.35, DEPTH = 0.7;      // the middle of the gap (u); the piers' front faces and thickness (v)
  var PLINTH = 0.5, FACE_H = 3, BODY = 0.55;       // plinth height; the carved part's height; a pier's width behind the profile
  var GC = 0.72;                                   // from the middle to each pier's flat line (the noses, 0.6 out, stop 0.12 short)
  var GAP = { min: -0.1, max: 0.45, start: 0 };    // how far each pier slides from there (m)
  var PROF = [[0, 0.17], [0.22, 0.11], [0.45, 0.13], [0.58, 0.3], [0.7, 0.43], [0.82, 0.46], [0.93, 0.37], [1.02, 0.42], [1.1, 0.47], [1.17, 0.4],
    [1.25, 0.47], [1.34, 0.4], [1.44, 0.37], [1.5, 0.47], [1.58, 0.6], [1.72, 0.5], [1.95, 0.36], [2.12, 0.26], [2.28, 0.35], [2.5, 0.33], [2.78, 0.25], [3, 0.12]];
  var RING = [U0, -3.1], EYE_H = 1.55;       // across the stone circles: far enough that the piers nearly lose their perspective

  M.exhibit({
    id: 'figure-ground',
    title: 'Faces or vase',
    fox: 'Look at the dark columns. What do you see first?',
    room: 'gestalt-garden',
    kind: 'full',
    ring: { at: P(RING[0], RING[1]), facing: 315 },
    keep: [P(U0, V_FRONT + 0.3), P(RING[0], RING[1])].map(function (p, i) { return [p[0], p[2], i ? 0.95 : 2.3]; }),
    terms: ['figure-and-ground', 'gestalt-psychology', 'perception'],
    ced: ['2.1.A.4', '2.1.A.1'],
    placard: {
      saw: 'Two dark stone faces, nose to nose. Or one pale vase standing between two dark shapes? You can see either one, and it can flip while you watch, but you can’t see both at the same moment.',
      why: 'Before you can recognize anything, your brain has to decide which part of a scene is the object (the figure) and which part is just what’s behind it (the ground). The edge between the dark stone and the pale wall can only belong to one of them at a time. When it belongs to the stone, you see faces and the pale part is wall. When it belongs to the pale part, you see a vase and the stone drops back.\n\nNothing in the garden changes when it flips. Gestalt psychologists used pictures like this to show that perception isn’t a copy of what reaches your eyes: you organize it into whole objects, and sometimes there’s more than one way to do it.',
      tryThis: 'Trace the vase, then the faces, and feel it flip. Slide Gap: as the faces move apart, which one is easier to see? Swap tones: is the dark shape or the pale one easier to see as the object? Then look From the side. The vase is only a gap.'
    },
    views: [
      { id: 'see', label: 'See it', eye: P(RING[0], RING[1], EYE_H), look: P(U0, V_FRONT, 2.0), fov: 42, hfov: 44 },   // a phone's tall view bar leaves half the height: the width asked for keeps the lintel in
      { id: 'side', label: 'From the side', eye: P(U0 + 4.6, 1.0, 2.3), look: P(U0 - 0.1, V_FRONT + 0.5, 1.9), fov: 50, hfov: 50 },
      { id: 'both', label: 'Side by side', split: ['see', 'side'] }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit;
      var STONE = pal.gardenBasalt.clone().multiplyScalar(0.45), PLASTER = pal.gardenPlaster.clone().multiplyScalar(0.4);   // unlit, so toned down to sit beside lit stone in shade
      var dark = new THREE.MeshBasicMaterial({ color: STONE.clone(), vertexColors: true }), pale = new THREE.MeshBasicMaterial({ color: PLASTER.clone() });
      dark.name = 'figure-ground-stone'; pale.name = 'figure-ground-panel';
      // shading painted in, by each face's normal (frame-local: x is toward the wall, z along it)
      function shade(g) {
        if (g.index) g = g.toNonIndexed();
        g.computeVertexNormals();
        var n = g.attributes.normal, c = new Float32Array(n.count * 3);
        for (var i = 0; i < n.count; i++) {
          var v = 0.8 + 0.2 * Math.abs(n.getX(i)) + 0.22 * Math.max(0, n.getY(i)) - 0.12 * Math.max(0, -n.getY(i));
          c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v;
        }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3));
        return g;
      }
      var lineMat = new THREE.MeshBasicMaterial({ color: pal.ring.clone(), side: THREE.DoubleSide, toneMapped: false });
      lineMat.name = 'figure-ground-trace';

      /* ---------- What doesn't move: the plinth, the lintel, the plastered panel ---------- */
      var HALF = GC + BODY + GAP.max + 0.18;
      function block(u0, u1, v0, v1, y0, y1) {   // a box in the room's frame (x = v, z = −u)
        return new THREE.BoxGeometry(v1 - v0, y1 - y0, u1 - u0).translate((v0 + v1) / 2, (y0 + y1) / 2, -(u0 + u1) / 2);
      }
      var frameGeo = THREE.mergeGeometries([
        block(U0 - HALF, U0 + HALF, V_FRONT - 0.16, V_FRONT + DEPTH + 0.16, 0, PLINTH),
        block(U0 - HALF, U0 + HALF, V_FRONT - 0.1, V_FRONT + DEPTH + 0.1, PLINTH + FACE_H, PLINTH + FACE_H + 0.34),
        block(U0 - HALF - 0.1, U0 + HALF + 0.1, V_FRONT - 0.18, V_FRONT + DEPTH + 0.18, PLINTH + FACE_H + 0.34, PLINTH + FACE_H + 0.46)], false);
      k.place(new THREE.Mesh(shade(frameGeo), dark));
      k.wbox(U0 - HALF, U0 + HALF, V_FRONT - 0.16, V_FRONT + DEPTH + 0.16, 0, PLINTH, null);
      k.wbox(U0 - 2.6, U0 + 2.6, 6.94, 7, 0.32, 5.12, pale, { collide: false, shadow: false });
      [-1, 1].forEach(function (s) {   // the piers' shapes (for the camera; the plinth already keeps you off)
        k.wbox(U0 + s * (GC - 0.5), U0 + s * (GC + BODY + GAP.max), V_FRONT, V_FRONT + DEPTH, PLINTH, PLINTH + FACE_H, null);
      });

      /* ---------- The two piers: one outline, mirrored ---------- */
      var curve = new THREE.SplineCurve(PROF.map(function (p) { return new THREE.Vector2(BODY + p[1], p[0]); })).getPoints(88);
      function pier(sx) {   // sx 1: the left pier (its profile faces +u); −1: the right one
        var pts = [new THREE.Vector2(0, 0)].concat(curve.map(function (p) { return new THREE.Vector2(p.x * sx, p.y); }), [new THREE.Vector2(0, FACE_H)]);
        if (sx < 0) pts.reverse();
        var g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: DEPTH, bevelEnabled: false });
        g.rotateY(Math.PI / 2);   // the outline's x → −z (along u), its thickness → +x (toward the wall)
        var m = new THREE.Mesh(shade(g), dark);
        // the profile as a bright ribbon just in front of the stone, and an eye for Trace: Faces
        var pos = [], idx = [], W = 0.03;
        curve.forEach(function (p, i) {
          var a = curve[Math.max(0, i - 1)], b = curve[Math.min(curve.length - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
          var nx = -ty / l, ny = tx / l;
          pos.push((p.x + nx * W) * sx, p.y + ny * W, -0.04, (p.x - nx * W) * sx, p.y - ny * W, -0.04);
          if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
        });
        var rg = new THREE.BufferGeometry();
        rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx);
        rg.rotateY(Math.PI / 2);
        var ribbon = new THREE.Mesh(rg, lineMat);
        var eg = new THREE.RingGeometry(0.05, 0.085, 20); eg.scale(1.5, 1, 1); eg.translate((BODY + 0.02) * sx, 2.13, -0.04); eg.rotateY(Math.PI / 2);
        var eye = new THREE.Mesh(eg, lineMat);
        ribbon.visible = eye.visible = false;
        m.add(ribbon, eye);
        m.userData = { ribbon: ribbon, eye: eye, sx: sx };
        k.place(m);
        return m;
      }
      var left = pier(1), right = pier(-1);
      // the vase's rim and foot: two bars between the profiles' ends
      var barGeo = new THREE.BoxGeometry(0.02, 0.06, 1);
      var bars = [0, FACE_H].map(function (y) { var b = new THREE.Mesh(barGeo, lineMat); b.visible = false; b.userData.y = y; k.place(b); return b; });

      var gap = GAP.start, trace = 'none', chosen = false, swapped = false, ui = {};
      function layout() {
        left.position.set(V_FRONT, PLINTH, -(U0 - GC - BODY - gap));
        right.position.set(V_FRONT, PLINTH, -(U0 + GC + BODY + gap));
        bars.forEach(function (b) {
          var end = b.userData.y ? PROF[PROF.length - 1][1] : PROF[0][1];
          b.scale.z = 2 * (GC + gap - end) + 0.06;
          b.position.set(V_FRONT - 0.04, PLINTH + b.userData.y, -U0);
        });
      }
      function setTrace(t) {
        trace = t;
        lineMat.color.copy(t === 'faces' ? pal.moonGlow : pal.ring);
        [left, right].forEach(function (m) { m.userData.ribbon.visible = t !== 'none'; m.userData.eye.visible = t === 'faces'; });
        bars.forEach(function (b) { b.visible = t === 'vase'; });
        (ui.trace || []).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-trace') === t ? 'true' : 'false'); });
      }
      var tint = new THREE.Color(1, 1, 1);   // what the night's sky light is of the day's (ctx.time): white by day
      function setTones(sw) {
        swapped = sw;
        dark.color.copy(sw ? PLASTER : STONE).multiply(tint);
        pale.color.copy(sw ? STONE : PLASTER).multiply(tint);
        if (ui.tones) ui.tones.setAttribute('aria-pressed', sw ? 'true' : 'false');
      }
      // at night the stone and the panel are toned as lit stone in shade is, or they would glow in a moonlit garden
      ctx.time(function (night, t) { tint.copy(t); setTones(swapped); });
      layout();

      function button(text, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; if (cls) b.className = cls;
        b.addEventListener('click', fn);
        return b;
      }
      return {
        view: function (id) {
          // the reveal views draw the vase's outline until the player picks a trace of their own
          if (chosen) return;
          setTrace(id === 'see' ? 'none' : 'vase');
        },
        controls: function (el) {
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Gap'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = 0; r.max = 100; r.step = 1; r.value = Math.round((gap - GAP.min) / (GAP.max - GAP.min) * 100);
          r.addEventListener('input', function () { gap = GAP.min + (GAP.max - GAP.min) * r.value / 100; layout(); });
          lab.appendChild(r);
          var tr = document.createElement('div'), name = document.createElement('span');
          tr.className = 'view-range';
          name.id = 'fgTraceLabel'; name.textContent = 'Trace';
          tr.appendChild(name);
          var seg = document.createElement('div');
          seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', 'fgTraceLabel');
          ui.trace = [['none', 'None'], ['vase', 'Vase'], ['faces', 'Faces']].map(function (t) {
            var b = button(t[1], '', function () { chosen = true; setTrace(t[0]); });
            b.setAttribute('data-trace', t[0]);
            seg.appendChild(b);
            return b;
          });
          tr.appendChild(seg);
          ui.tones = button('Swap tones', 'btn alt', function () { setTones(!swapped); });
          [lab, ui.tones, tr].forEach(function (n) { el.appendChild(n); });   // the slider and the button share a line on a phone
          setTrace(trace); setTones(swapped);
        },
        leave: function () { ui = {}; chosen = false; setTrace('none'); },
        debug: function () { return { gap: gap, trace: trace, swapped: swapped }; }
      };
    }
  });
})();
