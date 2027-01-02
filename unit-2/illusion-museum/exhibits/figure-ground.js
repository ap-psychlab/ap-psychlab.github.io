/* Exhibit: Faces or vase (the figure-ground columns), full size, in the Gestalt Garden against
   the north-west wall's plain stretch. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Two dark stone piers carved as face profiles stand nose to nose on one plinth under one lintel,
   in front of a pale plastered panel, so the pale gap between them is closed on every side: a
   vase. See it, its only view, looks straight at them from the ring.
   It asks what the player sees, then traces it, and after that the other one, each with its line (SAID, SHOW): the same two
   profiles are the edge of both, with an eye each for the faces and a rim and a foot for the vase. Then its card says why, and its controls
   come: Gap (the piers slide apart or together), Swap tones (pale piers on a dark panel) and Trace (None, Vase, Faces: bright
   lines drawn just in front of the stone).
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
  var ASK = { ask: 'What do you see?', choices: ['Two faces', 'A vase', 'Both, in turns'] };   // the question, and what is said as each is traced: first, then second
  var SAID = { faces: ['Here are the faces.', 'And here are the faces.'], vase: ['Here’s the vase.', 'And here’s the vase.'] };
  var SHOW = { fade: 2, stay: 3.5, away: 0.8, rest: 0.5, cut: 0.3 };   // seconds: a trace coming up, standing there, going; then before the card. cut: both fades under reduced motion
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
    card: {
      start: { text: 'Look at the stones against the wall.' },
      why: 'Both are there. The edge between the dark stone and the pale wall can belong to only one of them at a time. Your brain decides which part is the object (the **figure**) and which part is behind it (the **ground**), so you never see both at once.',
      more: 'Nothing in the garden changes when it flips. **Gestalt** psychologists used pictures like this to show that **perception** isn’t a copy of what reaches your eyes. You organize it into whole objects, and sometimes there’s more than one way to do it.',
      then: { title: 'Make it flip', text: 'Slide Gap to move the faces apart, or press Swap tones. Which one is easier to see now?' }
    },
    views: [
      { id: 'see', label: 'See it', eye: P(RING[0], RING[1], EYE_H), look: P(U0, V_FRONT, 2.0), fov: 42, hfov: 44 }   // a phone's tall view bar leaves half the height: the width asked for keeps the lintel in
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
      var lineMat = new THREE.MeshBasicMaterial({ color: pal.ring.clone(), side: THREE.DoubleSide, toneMapped: false, transparent: true });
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

      var gap = GAP.start, trace = 'none', swapped = false, ui = {}, show = null;   // show: { order, t }, seconds into what it traces by itself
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
        lineMat.opacity = 1;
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

      // what the question comes to: one is traced, then the other
      function stepShow(dt) {
        var red = ctx.reduced(), up = red ? SHOW.cut : SHOW.fade, away = red ? SHOW.cut : SHOW.away, one = up + SHOW.stay + away, was = show.t;
        show.t += dt;
        show.order.forEach(function (w, i) {
          var t = show.t - i * one;
          if (t < 0 || t >= one + dt) return;
          if (was <= i * one) { setTrace(w); ctx.line(SAID[w][i]); }
          if (t >= one) { setTrace('none'); ctx.line(''); } else { var k = Math.max(0, Math.min(1, t / up, (one - t) / away)); lineMat.opacity = k * k * (3 - 2 * k); }
        });
        if (show.t >= 2 * one + SHOW.rest) { show = null; setTrace('none'); mode(false); ctx.finish(); }
      }
      var guide = M.guide({
        steps: [{ name: 'Quick question', ask: ASK.ask, choices: ASK.choices, enter: function () {} }],
        done: function (answers) { ctx.rest(true); show = { order: answers[0] === ASK.choices[1] ? ['vase', 'faces'] : ['faces', 'vase'], t: 0 }; },
        say: ctx.announce
      });
      function mode(asking) { ui.guide.hidden = !asking; ui.free.hidden = asking; ctx.guide(asking); if (asking) guide.start(); }

      function button(text, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; if (cls) b.className = cls;
        b.addEventListener('click', fn);
        return b;
      }
      return {
        update: function (dt) { if (show) stepShow(dt); },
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
            var b = button(t[1], '', function () { setTrace(t[0]); });
            b.setAttribute('data-trace', t[0]);
            seg.appendChild(b);
            return b;
          });
          tr.appendChild(seg);
          ui.tones = button('Swap tones', 'btn alt', function () { setTones(!swapped); });
          ui.free = document.createElement('div'); ui.free.className = 'view-free few'; ui.guide = guide.el;
          [lab, ui.tones, tr].forEach(function (n) { ui.free.appendChild(n); });   // the slider and the button share a line on a phone
          el.appendChild(ui.guide); el.appendChild(ui.free);
          setTrace(trace); setTones(swapped); mode(!ctx.guided());
        },
        leave: function () { ui = {}; show = null; setTrace('none'); },
        again: function () { gap = GAP.start; layout(); setTones(false); },
        debug: function () { return { gap: gap, trace: trace, line: +lineMat.opacity.toFixed(3), swapped: swapped, showing: show ? +show.t.toFixed(3) : null }; }
      };
    }
  });
})();
