/* Exhibit: the hollow mask (Depth bay 1 west, a pedestal). Format: registry.js, EXHIBIT.
   A plain plaster mask turns on a rod in its own dark gallery; as it turns away, its hollow back
   seems to bulge out as a second face turning the wrong way.
   - See it: straight on through a narrow lens (fov 8 from 33 units away), so there's almost no
     perspective: a hollow face turning one way then makes nearly the same picture as a solid face
     turning the other. Side by side adds the view from above, which shows what's really there.
   - The first time (run()), the mask turns once all the way round from face on and then it asks what they saw (STEP; guide.js). Then it shows Side by side for
     a turn more; then the explanation, and its controls. Under reduced motion both turns go by in
     still pictures, STILL degrees apart, in the same time.
   - Controls: Pause / Turn, Speed, and Light: Above / Below
     (lights fixed in the gallery, not on the turntable). Drag turns it by hand; ← → turn it 15°;
     Space starts and stops it. Under reduced motion it turns only when asked.
   - The model: MASK below (a height field; eye holes cut in the shader). Units: one is about
     9 cm; the space is in those units, the small model on the pedestal is scaled to 0.16 m a unit.
   How it works:
   - The narrow lens: without perspective a hollow face turning one way looks like a solid face turning the other; at 26° the
     rim's near side grows and gives the hollow away, and much narrower the face flattens.
   - Eye holes cut in the shader (maskEye(), alpha from a signed distance in face units, smoothed
     by alphaToCoverage): a smooth outline at any size where a cut along the grid is jagged; dark
     holes read as eyes from both sides. Past the almond's ends the distance must stay negative
     (the min with the ends), or a dashed line runs across the face. inEye() is its CPU twin (the
     occlusion bake skips the holes).
   - Occlusion baked separately for each side and lighter than real (the back's especially), and no cast shadows on it:
     full-strength occlusion darkens the hollow nose's pit (it reads as a dark nose), and a cast shadow draws a band that
     reads as hair.
   - The key light low and in front (about 25° above the line of sight): the closer the light is
     to the viewer, the more alike a hollow face and a solid one are shaded. The light is fixed, which shades the hollow side
     as a solid face lit from the mirrored side. Light starts Above; Below is stronger on the hollow side.
   - Light strengths (LIGHT) are for the museum's ACES tone mapping (exposure 1.15).
   - The nose: a profile rising from a slight dip at the root to a rounded tip on a cross-section widening toward the base,
     nostril wings merged in, small dents for nostrils; the lips fade smoothly to the corners (a kink draws bright lines).
     The grid is mapped square to disk to egg outline, 200 × 200 in its space (160k triangles) for the thin features, 64 × 64
     for the small model.
   - Speed 15°/s by default; the small model is nearly twice life size. Leaving keeps its angle, light and speed (but for a first time
     that isn't over, which starts again); it turns again next time. Start again puts all three back.
   Where to change what: the question, STEP; what is said after it, ABOVE; how long each stands, SHOW.
   Colours: --art-plaster, --art-mask-stand and the gallery's lights --art-mask-key, --art-mask-fill,
   --art-mask-ground (style.css). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;

  /* ---------- The hollow mask's model ----------
     A height field z = h(x, y) on an egg-shaped outline, one unit about 9 cm: the face is 1.6
     wide and 2.24 tall and the nose tip stands about 0.85 out from the rim. Every feature is a
     smooth bump or dent, so the surface has no seams. The front and back are the same surface
     THICK apart, joined by a rim; the eyes are holes cut in the shader (a smooth outline at any
     size, and nothing for the grid to make jagged). */
  var MASK = (function () {
    function g(x, y, cx, cy, sx, sy) { var a = (x - cx) / sx, b = (y - cy) / sy; return Math.exp(-0.5 * (a * a + b * b)); }
    function smooth(e0, e1, v) { var t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
    var HW = 0.80, HH = 1.12, YC = 0.04;          // half width, half height, centre of the outline
    var DOME = 0.5;                               // how far the head's curve stands out from the rim
    var THICK = 0.02;
    // the eye holes: almonds round (±EYE.x, EYE.y); the upper lid's curve is higher than the lower's
    var EYE = { x: 0.3, y: 0.158, half: 0.15, up: 0.054, down: 0.038, tilt: 0.012 };
    function taper(v) { var s = Math.max(0, -v); return 1 - 0.22 * s * s; }   // narrower towards the chin
    function diskToFace(u, v) { return [HW * u * taper(v), YC + HH * v]; }
    function faceToDisk(x, y) { var v = (y - YC) / HH; return [x / (HW * taper(v)), v]; }

    function nose(x, y) {
      // a profile that rises from the root between the eyes to a rounded tip, on a cross-section
      // that widens toward the base, then curls back under the tip to the upper lip
      var t = smooth(0.3, -0.255, y);
      var p = 0.015 + 0.2 * Math.pow(t, 1.2);
      if (y < -0.255) p *= Math.exp(-0.5 * Math.pow((y + 0.255) / 0.075, 2));
      p *= smooth(0.42, 0.26, y);
      var w = 0.07 + 0.03 * t + 0.02 * t * t;
      var h = p * Math.exp(-0.5 * (x / w) * (x / w));
      h += 0.035 * g(x, y, 0, -0.255, 0.058, 0.06);            // the tip's rounded end
      h += 0.045 * g(Math.abs(x), y, 0.095, -0.31, 0.05, 0.05); // nostril wings, merging into the base
      h -= 0.008 * g(Math.abs(x), y, 0.055, -0.355, 0.02, 0.01); // nostrils, under the tip
      h -= 0.02 * g(x, y, 0, 0.31, 0.06, 0.04);                 // the dip at the root
      return h;
    }
    function features(x, y) {
      var ax = Math.abs(x), h = 0;
      h += 0.05 * g(x, y, 0, 0.7, 0.45, 0.28);                // forehead
      h += 0.06 * g(ax, y, 0.28, 0.375, 0.2, 0.065);          // brow ridges
      h += 0.035 * g(x, y, 0, 0.36, 0.09, 0.07);              // between the brows
      h -= 0.13 * g(ax, y, 0.3, 0.18, 0.16, 0.11);            // eye sockets
      h += 0.085 * g(ax, y, EYE.x, EYE.y, 0.1, 0.07);         // the eyeballs the lids lie on
      h += 0.012 * g(ax, y, EYE.x, EYE.y + 0.058, 0.11, 0.016); // upper lids' edge
      h -= 0.012 * g(ax, y, EYE.x, EYE.y + 0.095, 0.1, 0.014); // lid creases
      h += 0.008 * g(ax, y, EYE.x, EYE.y - 0.05, 0.09, 0.015); // lower lids
      h += nose(x, y);
      h += 0.06 * g(ax, y, 0.45, -0.06, 0.15, 0.14);          // cheekbones
      h += 0.04 * g(ax, y, 0.36, -0.33, 0.14, 0.14);          // cheeks
      h -= 0.035 * g(ax, y, 0.62, 0.33, 0.1, 0.16);           // temples
      h -= 0.022 * g(ax, y, 0.19, -0.42, 0.035, 0.06);        // smile lines, top
      h -= 0.02 * g(ax, y, 0.235, -0.55, 0.035, 0.07);        // smile lines, bottom
      h += 0.1 * g(x, y, 0, -0.58, 0.26, 0.19);               // muzzle
      h -= 0.016 * g(x, y, 0, -0.45, 0.022, 0.04);            // philtrum
      var lipW = smooth(0.19, 0.04, ax);                       // lips narrow smoothly to the corners
      h += 0.045 * lipW * g(x, y, 0, -0.575, 1, 0.03);        // upper lip
      h += 0.012 * g(ax, y, 0.045, -0.548, 0.03, 0.015);      // Cupid's bow
      h -= 0.04 * g(x, y, 0, -0.612, 0.12, 0.012);            // mouth line
      h += 0.055 * lipW * g(x, y, 0, -0.662, 1, 0.04);        // lower lip
      h -= 0.022 * g(ax, y, 0.165, -0.618, 0.022, 0.026);     // mouth corners
      h -= 0.04 * g(x, y, 0, -0.765, 0.13, 0.035);            // under the lip
      h += 0.08 * g(x, y, 0, -0.88, 0.15, 0.085);             // chin
      return h;
    }
    // the head's rounded curve plus the features, both fading at the rim
    function height(x, y) {
      var d = faceToDisk(x, y), u = d[0], v = d[1], r2 = u * u + v * v;
      if (r2 >= 1) return 0;
      var span = Math.sqrt(Math.max(1e-6, 1 - v * v)), uu = Math.min(1, Math.abs(u) / span);
      var dome = DOME * Math.sqrt(Math.max(0, 1 - uu * uu)) * Math.pow(Math.max(0, 1 - v * v), 0.32);
      return dome + features(x, y) * smooth(0, 0.22, 1 - Math.sqrt(r2));
    }

    // GLSL: > 0 inside an eye hole, in face units (the same almonds as EYE)
    var HOLE_GLSL = [
      'float maskEye(vec2 f) {',
      '  float ex = (abs(f.x) - ' + EYE.x.toFixed(4) + ') / ' + EYE.half.toFixed(4) + ';',
      '  float s = max(0.0, 1.0 - ex * ex);',
      '  float dy = f.y - ' + EYE.y.toFixed(4) + ' - ' + EYE.tilt.toFixed(4) + ' * ex;',
      '  float top = ' + EYE.up.toFixed(4) + ' * pow(s, 0.8) * (1.0 - 0.18 * ex);',
      '  float bot = -' + EYE.down.toFixed(4) + ' * pow(s, 0.9);',
      '  return min(min(top - dy, dy - bot), 0.5 * ' + EYE.half.toFixed(4) + ' * (1.0 - abs(ex)));',
      '}'].join('\n');
    // cut the eye holes in a material (Lambert or Standard); smooth edges with alphaToCoverage
    function cutEyes(mat) {
      mat.alphaToCoverage = true;
      mat.onBeforeCompile = function (sh) {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec2 vMaskFace;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMaskFace = position.xy;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec2 vMaskFace;\n' + HOLE_GLSL)
          .replace('#include <alphatest_fragment>',
            '#include <alphatest_fragment>\n{ float e = maskEye(vMaskFace); float a = clamp(0.5 - e / max(fwidth(e), 1e-5), 0.0, 1.0);\n' +
            '  if (a <= 0.01) discard; diffuseColor.a *= a; }');
      };
      mat.customProgramCacheKey = function () { return 'hollow-mask-eyes'; };
      return mat;
    }
    function inEye(x, y) {   // the same test on the CPU (for the occlusion bake)
      var ex = (Math.abs(x) - EYE.x) / EYE.half, s = Math.max(0, 1 - ex * ex);
      var dy = y - EYE.y - EYE.tilt * ex;
      return Math.min(EYE.up * Math.pow(s, 0.8) * (1 - 0.18 * ex) - dy, dy + EYE.down * Math.pow(s, 0.9), 0.5 * EYE.half * (1 - Math.abs(ex))) > 0;
    }

    /* build(THREE, o) → THREE.Group holding the front, back and rim, its origin on the turning
       axis (o.pivot behind the rim's plane). o: n (grid size, default 200), color, kind
       ("standard" or "lambert"), roughness. group.userData.tris counts its triangles. */
    function build(THREE, o) {
      var N = o.n || 200, count = (N + 1) * (N + 1);
      var pos = new Float32Array(count * 3), posB = new Float32Array(count * 3);
      var colF = new Float32Array(count * 3), colB = new Float32Array(count * 3);
      var ring = [], k = 0, i, j;
      [0.06, 0.13].forEach(function (r) { for (var a = 0; a < 8; a++) ring.push([r * Math.cos(a * Math.PI / 4), r * Math.sin(a * Math.PI / 4)]); });
      for (j = 0; j <= N; j++) {
        for (i = 0; i <= N; i++) {
          var s = i / N * 2 - 1, t = j / N * 2 - 1;
          var u = s * Math.sqrt(1 - t * t / 2), v = t * Math.sqrt(1 - s * s / 2);   // square → disk
          var p = diskToFace(u, v), x = p[0], y = p[1], z = height(x, y);
          pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
          posB[k * 3] = x; posB[k * 3 + 1] = y; posB[k * 3 + 2] = z - THICK;
          // ambient occlusion for each side separately (how far the neighbourhood rises above a
          // point); the eye holes let light in, so nothing round them counts as a dip
          var sum = 0;
          for (var q = 0; q < ring.length; q++) sum += height(x + ring[q][0], y + ring[q][1]);
          var diff = sum / ring.length - z, open = inEye(x, y) ? 0.4 : 1;
          var aoF = 1 - Math.min(0.3, Math.max(0, diff) * 2.4 * open);
          var aoB = 1 - Math.min(0.2, Math.max(0, -diff) * 1.6 * open);
          colF[k * 3] = colF[k * 3 + 1] = colF[k * 3 + 2] = aoF;
          colB[k * 3] = colB[k * 3 + 1] = colB[k * 3 + 2] = aoB;
          k++;
        }
      }
      var idx = [], idxB = [];
      for (j = 0; j < N; j++) {
        for (i = 0; i < N; i++) {
          var a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
          idx.push(a, b, d, a, d, c);
          idxB.push(a, d, b, a, c, d);   // reversed: the back faces away from the front
        }
      }
      function geo(pp, col, ix) {
        var gm = new THREE.BufferGeometry();
        gm.setAttribute('position', new THREE.BufferAttribute(pp, 3));
        gm.setAttribute('color', new THREE.BufferAttribute(col, 3));
        gm.setIndex(ix);
        gm.computeVertexNormals();
        return gm;
      }
      // the rim joins the front's and back's edges
      var edge = [];
      for (i = 0; i < N; i++) edge.push(i);
      for (j = 0; j < N; j++) edge.push(j * (N + 1) + N);
      for (i = N; i > 0; i--) edge.push(N * (N + 1) + i);
      for (j = N; j > 0; j--) edge.push(j * (N + 1));
      var rp = new Float32Array(edge.length * 6), rc = new Float32Array(edge.length * 6).fill(0.92), ri = [];
      edge.forEach(function (vi, n) {
        for (var q = 0; q < 3; q++) { rp[n * 6 + q] = pos[vi * 3 + q]; rp[n * 6 + 3 + q] = posB[vi * 3 + q]; }
        var m = (n + 1) % edge.length;
        ri.push(n * 2, m * 2, n * 2 + 1, m * 2, m * 2 + 1, n * 2 + 1);
      });
      function mat(extra) {
        var base = { color: o.color, vertexColors: true };
        for (var key in extra) base[key] = extra[key];
        return o.kind === 'lambert' ? new THREE.MeshLambertMaterial(base) : new THREE.MeshStandardMaterial(Object.assign(base, { roughness: o.roughness == null ? 0.88 : o.roughness, metalness: 0 }));
      }
      var faceMat = cutEyes(mat({}));
      var grp = new THREE.Group(), pivot = o.pivot == null ? 0.25 : o.pivot;
      [geo(pos, colF, idx), geo(posB, colB, idxB)].forEach(function (gm) {
        var m = new THREE.Mesh(gm, faceMat); m.position.z = -pivot; grp.add(m);
      });
      var rim = new THREE.Mesh(geo(rp, rc, ri), mat({ side: THREE.DoubleSide }));
      rim.position.z = -pivot; grp.add(rim);
      grp.userData.tris = (idx.length + idxB.length + ri.length) / 3;
      return grp;
    }
    return { build: build, height: height, inEye: inEye, HW: HW, HH: HH, YC: YC };
  })();

  var SPEED = { min: 6, max: 60, start: 15 };   // degrees a second
  var LIGHT = { above: [0.7, 1.6, 3.2], fill: [-3, 0.3, 2], key: 1.7, fillPower: 0.3, sky: 0.45 };   // the key light (y flips for Below), the fill and their strengths
  var EYE_Y = 0.14;                              // the height See it looks at, level: over the middle of the face (at −0.12), so that the line at the top is clear of it
  // on a stage taller than it's wide (a phone): See it's height and field of view, and each half's in Side by side, where the line covers the top of the upper one
  var TALL = { y: 0.36, fov: 9.8, half: { see: { y: 0.93, fov: 7.7 }, above: { fov: 20 } } };

  // the question (guide.js); then the line at the top of the picture over Side by side
  var STEP = { name: 'Quick question', ask: 'When the mask faced away from you, what did you see?', choices: ['A face', 'A hollow', 'I’m not sure'] };
  var ABOVE = 'The back of the mask is hollow, like a bowl.';
  var SHOW = { wait: 0.8, turn: 360, rest: 1 };   // seconds from the answer to Side by side; degrees turned before the question, and again in Side by side; seconds in See it before the explanation
  var STILL = 45;                               // under reduced motion, degrees from one still picture of the first time's turns to the next

  function stand(THREE, matl) {
    var g = new THREE.Group();
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 24), matl);
    rod.position.y = -1.6;
    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 1.6, 64), matl);
    plinth.position.y = -2.95;
    g.add(rod, plinth);
    return g;
  }

  M.exhibit({
    id: 'hollow-mask',
    title: 'Hollow mask',
    fox: 'Have you met the mask yet? Look it in the eye.',
    room: 'depth',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['top-down-processing', 'bottom-up-processing', 'binocular-depth-cues', 'retinal-disparity', 'monocular-depth-cues'],
    ced: ['2.1.A.1', '2.1.B.1', '2.1.B.2'],
    card: {
      start: { text: 'Watch the mask turn all the way round.' },
      why: 'Every face you’ve ever seen bulges outward. Your brain trusts that more than what’s in front of you, so it turns the hollow back into a normal face, which then seems to turn the wrong way. Using what you know to make sense of what you see is **top-down processing**.',
      more: 'The shading and movement that reach your eyes are **bottom-up processing**, and here they lose. A real mask is harder to be fooled by up close, because your two eyes see it from slightly different places (**retinal disparity**, a **binocular depth cue**). A screen shows both eyes the same picture, so only **monocular depth cues** such as shading are left.',
      then: { title: 'Light it from below', text: 'A hollow face lit from below is shaded like a normal face lit from above. Pause it with its back to you and switch the light: it looks even more solid.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, EYE_Y, 33], look: [0, EYE_Y, 0], fov: 8 },
      { id: 'above', label: 'From above', eye: [0, 7.9, 2.6], look: [0, -0.12, 0], fov: 26, half: true },
      { id: 'both', label: 'Side by side', split: ['see', 'above'], later: true }
    ],

    // the small model: the mask about 36 cm tall (nearly twice life size, so it reads from the nave) on a rod, turning slowly
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.16;
      var g = new THREE.Group();
      var mask = MASK.build(THREE, { n: 64, color: ctx.pal.plaster, kind: 'lambert' });
      var st = stand(THREE, new THREE.MeshLambertMaterial({ color: ctx.pal.maskStand }));
      st.children[1].visible = false;   // the pedestal is the plinth here
      g.add(mask, st);
      g.scale.setScalar(S);
      g.position.y = 2.15 * S;          // the rod's foot on the pedestal's top
      ctx.kit.place(g);
      ctx.animate(function (t) { mask.rotation.y = -t * 0.35; });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      var mask = MASK.build(THREE, { n: 200, color: pal.plaster, kind: 'standard' });
      sc.add(mask);
      sc.add(stand(THREE, new THREE.MeshStandardMaterial({ color: pal.maskStand, roughness: 0.7 })));
      var hemi = new THREE.HemisphereLight(pal.maskKey, pal.maskGround, LIGHT.sky);
      var key = new THREE.DirectionalLight(pal.maskKey, LIGHT.key);
      var fill = new THREE.DirectionalLight(pal.maskFill, LIGHT.fillPower);
      fill.position.fromArray(LIGHT.fill);
      sc.add(hemi, key, fill);

      var angle = 0, speed = SPEED.start, turning = !sctx.reduced(), light = 'above';
      var stage = null, turned = 0, since = 0, viewId = 'see', ui = {};   // stage: where the first time has got to (run()): new, turn, ask, wait, both or rest; null when it's over; turned: degrees since it began; since: seconds
      function setLight(which) {
        light = which;
        var p = LIGHT.above;
        key.position.set(p[0], which === 'above' ? p[1] : -p[1], p[2]);
        hemi.position.set(0, which === 'above' ? 1 : -1, 0);   // the brighter "sky" follows the key
        if (ui.light) ui.light.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-light') === which ? 'true' : 'false'); });
      }
      function setTurning(on) {
        turning = on;
        M.controls.playing(ui.turn, on);
      }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { stage = 'wait'; since = 0; sctx.rest(true); },
        say: sctx.announce
      });
      function mode(asking) { stage = asking ? 'new' : null; ui.guide.hidden = !asking; ui.free.hidden = asking; sctx.guide(asking); if (asking) guide.start(); }
      function fresh() { angle = turned = since = 0; speed = SPEED.start; setLight('above'); }
      // the first time, by itself: a turn, the question, a turn in Side by side, and See it again
      function run(dt) {
        if (stage === 'new') { fresh(); setTurning(true); sctx.rest(true); stage = 'turn'; }
        since += dt;
        if (stage === 'turn' || stage === 'both') turned += speed * dt;
        if (stage === 'turn' && turned >= SHOW.turn) { stage = 'ask'; if (sctx.reduced()) setTurning(false); sctx.rest(false); guide.next(); }
        else if (stage === 'wait' && since >= SHOW.wait) { stage = 'both'; turned = 0; setTurning(true); sctx.show('both'); sctx.line(ABOVE); }
        else if (stage === 'both' && turned >= SHOW.turn) { stage = 'rest'; since = 0; sctx.show('see'); sctx.line(''); }
        else if (stage === 'rest' && since >= SHOW.rest) { mode(false); setTurning(!sctx.reduced()); sctx.finish(); }
      }
      function button(label, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.textContent = label;
        b.addEventListener('click', fn);
        return b;
      }
      setLight('above');

      return {
        update: function (dt) {
          if (stage) run(dt);
          if (turning) angle -= speed * dt;   // counter-clockwise seen from above
          mask.rotation.y = (stage && sctx.reduced() ? Math.ceil(angle / STILL - 1e-6) * STILL : angle) * D2R;
        },
        view: function (id) { viewId = id; },
        camera: function (id, out) {
          if (out.aspect >= 1) return;
          var q = viewId === 'both' ? TALL.half[id] : TALL;
          if (id === 'see') out.eye.y = out.look.y = q.y;
          out.fov = q.fov;
        },
        controls: function (el) {
          ui.turn = M.controls.play(turning, 'Turn', function () { setTurning(!turning); });
          var lab = document.createElement('label');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input');
          r.type = 'range'; r.min = SPEED.min; r.max = SPEED.max; r.step = 1; r.value = speed;
          r.addEventListener('input', function () { speed = +r.value; });
          lab.appendChild(r);
          var lit = document.createElement('div'), litName = document.createElement('span');
          lit.className = 'view-range';
          litName.id = 'maskLightLabel'; litName.textContent = 'Light';
          lit.appendChild(litName);
          var seg = document.createElement('div');
          seg.className = 'segmented'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-labelledby', 'maskLightLabel');
          ui.light = [['above', 'Above'], ['below', 'Below']].map(function (l) {
            var b = button(l[1], '', function () { setLight(l[0]); });
            b.setAttribute('data-light', l[0]);
            seg.appendChild(b);
            return b;
          });
          lit.appendChild(seg);
          setLight(light);
          ui.free = document.createElement('div'); ui.free.className = 'view-free few';
          [ui.turn, M.controls.speed(lab), lit].forEach(function (n) { ui.free.appendChild(n); });
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          mode(!sctx.guided());
        },
        drag: function (dx) { if (stage) return; setTurning(false); angle += dx * 0.45; },
        key: function (code) {
          if (stage) return false;
          if (code === 'Space') { setTurning(!turning); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { setTurning(false); angle += code === 'ArrowLeft' ? -15 : 15; return true; }
          return false;
        },
        leave: function () { ui = {}; if (stage) { stage = null; fresh(); } setTurning(!sctx.reduced()); },
        again: fresh,
        // for scripted checks
        debug: function () { return { angle: angle, drawn: mask.rotation.y / D2R, turning: turning, speed: speed, light: light, stage: stage, turned: turned, SHOW: SHOW, STEP: STEP, ABOVE: ABOVE }; }
      };
    }
  });
})();
