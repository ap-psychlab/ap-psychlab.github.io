/* Exhibit: the endless staircase (Expectations, bay 1's left nook, across from the impossible track; a pedestal). Format:
   registry.js, EXHIBIT.
   A stone staircase in a square, four flights and four landings, that climbs all the way round and
   arrives where it began: a ball hops up it for ever. The idea is the Penroses' impossible staircase.
   - What it really is: a spiral. Each flight really does climb, the four of them RISES steps in all,
     and the top flight stops in mid-air high above the first landing, with nothing under it.
   - See it is drawn from 12 km away through a lens a few hundredths of a degree wide (FAR; the view's
     deep: registry.js, EXHIBIT views), looking down SEE = (1, M, 1). From there a point looks the same
     wherever it is along that line, so anything at height y over (x, z) is drawn exactly where the
     same thing on the floor at (x − y / M, z − y / M) would be. The flights' lengths (FLIGHTS) differ
     by Q steps each way, so the top of the spiral is Q treads nearer the camera each way than the
     first landing, and the riser's height (H) is chosen so that all RISES of them are M × Q treads
     up: the top step is then drawn exactly one riser below the first landing and beside it, as if
     it led onto it. A nearer lens can't do it (the impossible track's header has the numbers);
     even from 3 km, the track's distance, the top flight is drawn half a pixel off at the join.
   - Why the join is seamless: sliding a thing along the line of sight changes nothing in that
     picture, so the top flight where it is and the same flight pushed back until it really touches
     the first landing make the same picture, as long as what covers what stays the same. It does:
     the top flight is nearer than everything it overlaps either way. There is no fifth landing (it would cover the first
     one, and the first step with it). The attach() hook pushes the flight back, to compare the two pictures.
   - Steps are slabs two risers thick (THICK), each landing a square the stairs' width; unlit, in flat
     tones, one for the tops and one for each way a side faces, with no shadows: a shadow or a
     shaded gradient would say how far away a step is. Where the stairs come toward you (the first
     two flights) the risers face away: the stairs' open sides show the climb, and a darker strip
     along each tread's edge (NOSE) parts it from the next.
   - The first time, once its card is read, the ball goes round twice from the first landing and stands there while a line says so; then
     Side by side, with its own line, while it goes round once more (SHOW, run()); then the explanation, and the controls and the other views.
   - The ball hops a step at a time (HOP), by itself until you press Pause; Next step takes one hop.
     From the top step it hops to where a fifth landing would be, in the air, and is put on the first
     landing as it lands: nothing to see in See it, a leap down the whole height in every other view.
     The line counts its steps and its times round. Only the ball is lit.
   - Views: Move the camera (an ordinary lens you can turn: with perspective back, the top step is
     plainly nearer and bigger than the landing); Side by side (See it, and the same far lens low and from one side, which has no
     button of its own: the spiral, the gap under the top flight).
   - Reduced motion: a step is a move, not a hop, and but for the first time the ball waits for you.
   - The hall's small model is the same staircase as one lit mesh, a corner toward the ring and
     tipped up on a prop, so the ring sees it much as See it does.
   The views' fields of view are worked out from the staircase's own corners (viewFrom()), so a change
   to FLIGHTS still fits. Colours: --art-stairs-* (style.css).
   Where to change what: the flights, FLIGHTS (they must differ by the same number each way: Q);
   the lens, M, FAR and DEEP; sizes, W, THICK, BALL; the ball's pace, HOP and REST;
   what is shown the first time, SHOW. */
(function () {
  'use strict';
  var M_ = window.APPSYCH_MUSEUM;
  if (!M_) return;
  var D2R = Math.PI / 180;

  /* ---------- The staircase: numbers, then its steps as boxes ---------- */
  var FLIGHTS = [6, 5, 3, 2];              // steps in each flight, going +x, +z, −x, −z; a landing after each of the first three
  var W = 1.5;                             // the stairs' width, and a landing's side (a tread is 1 deep)
  var M = 2;                               // See it looks down (1, M, 1): about 55° above level
  var Q = FLIGHTS[0] - FLIGHTS[2];         // how much longer the first two flights are than the last two (the same both ways)
  var RISES = FLIGHTS[0] + FLIGHTS[1] + FLIGHTS[2] + FLIGHTS[3] + 4;   // every step and landing, and the step onto the first landing again
  var H = M * Q / RISES;                   // a riser's height: what makes the top step meet the first landing in See it
  var THICK = 2 * H, BALL = 0.3, NOSE = 0.09;   // a slab's thickness, the ball's radius, the width of the strip along a tread's edge
  var HOP = 0.42, REST = 0.16;             // seconds: a hop, and the pause on each step
  // the first time: how many times round, and seconds the ball stands on the first landing with the first line; then once round beside the view from the side, and there
  var SHOW = { rounds: 2, stand: 4.6, after: 1.4, round: 'Every hop goes up, and it’s back where it started.', side: 'From the side, the stairs are a spiral.' };
  var FAR = 12000, DEEP = 40;
  if (FLIGHTS[1] - FLIGHTS[3] !== Q) return;   // (the flights must differ by the same number each way)

  // every step and landing in order: { x0, x1, z0, z1 (its top's edges), y (its top), c: [x, z] its middle, from: the way
  // the stairs were going as they reached it, top: in the top flight }
  var STEPS = (function () {
    var out = [], n = 0, px = 0, pz = 0, dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function add(cx, cz, sx, sz, from, top) { out.push({ x0: cx - sx / 2, x1: cx + sx / 2, z0: cz - sz / 2, z1: cz + sz / 2, y: n * H, c: [cx, cz], from: from, top: !!top }); n++; }
    add(0, 0, W, W, dirs[3]);   // the first landing: the top flight seems to arrive at it
    for (var f = 0; f < 4; f++) {
      var d = dirs[f];
      for (var k = 1; k <= FLIGHTS[f]; k++) add(px + d[0] * (W / 2 + k - 0.5), pz + d[1] * (W / 2 + k - 0.5), d[0] ? 1 : W, d[1] ? 1 : W, d, f === 3);
      px += d[0] * (W + FLIGHTS[f]); pz += d[1] * (W + FLIGHTS[f]);
      if (f < 3) add(px, pz, W, W, d);
    }
    return out;
  })();
  var LIFT = [Q, RISES * H, Q];            // from the first landing to where a fifth would be: straight along the line of sight
  function unit(v) { var n = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }
  function dirOf(az, el) { return [Math.cos(el * D2R) * Math.sin(az * D2R), Math.sin(el * D2R), Math.cos(el * D2R) * Math.cos(az * D2R)]; }   // az from +z toward +x
  var SEE = unit([1, M, 1]), SIDE = dirOf(118, 7);
  // the middle of it all, which the views look at
  var MID = (function () {
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    STEPS.forEach(function (s) { [[s.x0, s.y - THICK, s.z0], [s.x1, s.y + 2 * BALL, s.z1]].forEach(function (p) { for (var i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }); });
    return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  })();
  function corners() {
    var pts = [];
    STEPS.forEach(function (s) { [s.x0, s.x1].forEach(function (x) { [s.z0, s.z1].forEach(function (z) { pts.push([x, s.y - THICK, z], [x, s.y + 2 * BALL + 0.45, z]); }); }); });
    return pts;
  }
  /* A view from dir through the far lens: the whole staircase in the part of the stage above the view bar. BAR: the
     least share of the stage's height left there on a wide screen; on a narrow one the hfov sets the size, and what's
     left above the bar can be as tall as it is wide and no taller (NARROW), so a taller picture asks for more width
     (the impossible track's viewFrom()) */
  var BAR = 0.74, NARROW = 1.05;
  // the staircase's picture from dir: its middle (a point the camera can look at to centre it), half its width and
  // height, and how far its farthest corner is from MID
  function sizeFrom(d) {
    var r = unit([d[2], 0, -d[0]]), u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    var lo = [1e9, 1e9], hi = [-1e9, -1e9], far = 0;
    corners().forEach(function (p) {
      var q = [p[0] - MID[0], p[1] - MID[1], p[2] - MID[2]], a = q[0] * r[0] + q[1] * r[1] + q[2] * r[2], b = q[0] * u[0] + q[1] * u[1] + q[2] * u[2];
      lo[0] = Math.min(lo[0], a); hi[0] = Math.max(hi[0], a); lo[1] = Math.min(lo[1], b); hi[1] = Math.max(hi[1], b);
      far = Math.max(far, Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]));
    });
    var ca = (lo[0] + hi[0]) / 2, cb = (lo[1] + hi[1]) / 2;
    return { w: (hi[0] - lo[0]) / 2, h: (hi[1] - lo[1]) / 2, far: far, mid: [MID[0] + r[0] * ca + u[0] * cb, MID[1] + r[1] * ca + u[1] * cb, MID[2] + r[2] * ca + u[2] * cb] };
  }
  function viewFrom(id, label, dir) {
    var s = sizeFrom(dir), c = s.mid;
    return { id: id, label: label, eye: [c[0] + dir[0] * FAR, c[1] + dir[1] * FAR, c[2] + dir[2] * FAR], look: c, deep: DEEP,
      fov: 2 * Math.atan(s.h * 1.04 / BAR / FAR) / D2R, hfov: 2 * Math.atan(Math.max(s.w, s.h * NARROW) * 1.04 / FAR) / D2R };
  }
  // on a narrow stage the line at the top takes two rows: See it is drawn this much lower there (a share of the picture's height), and its half of
  // Side by side, above the other, lower and smaller
  var LOWER = { see: [0.075, 1], both: [0.13, 1.22] }, SEE_UP = unit([-M, 2, -M]);
  var REACH = sizeFrom(SEE).far, AROUND = dirOf(20, 30);

  /* ---------- Drawing: flat-toned boxes gathered into one geometry ---------- */
  function tonesOf(pal) {
    var c = function (k, f) { return pal[k].clone().multiplyScalar(f == null ? 1 : f); };
    return { top: c('stairsTop'), nose: c('stairsSide', 1.08), px: c('stairsSide'), pz: c('stairsShade'), nx: c('stairsShade', 0.82), nz: c('stairsSide', 0.78), under: c('stairsShade', 0.6) };
  }
  function boxes(THREE, list, tones) {
    var p = [], col = [];
    function quad(a, b, c, d, t) { [a, b, c, a, c, d].forEach(function (v) { p.push(v[0], v[1], v[2]); col.push(t.r, t.g, t.b); }); }
    list.forEach(function (s) {
      var x0 = s.x0, x1 = s.x1, z0 = s.z0, z1 = s.z1, y1 = s.y, y0 = s.y - THICK;
      // the top, with a darker strip (NOSE) along the edge the stairs came up over: where the risers face away, it is
      // all that parts one tread from the next
      var d = s.from, a0 = x0, a1 = x1, c0 = z0, c1 = z1, e0 = x0, e1 = x1, f0 = z0, f1 = z1;
      if (d[0] > 0) { a0 = e1 = x0 + NOSE; } else if (d[0] < 0) { a1 = e0 = x1 - NOSE; } else if (d[1] > 0) { c0 = f1 = z0 + NOSE; } else { c1 = f0 = z1 - NOSE; }
      quad([a0, y1, c1], [a1, y1, c1], [a1, y1, c0], [a0, y1, c0], tones.top);
      quad([e0, y1, f1], [e1, y1, f1], [e1, y1, f0], [e0, y1, f0], tones.nose);
      quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], tones.under);
      quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], tones.px);
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], tones.nx);
      quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], tones.pz);
      quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], tones.nz);
    });
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }
  // where the ball rests on step i (i = STEPS.length: the fifth landing that isn't there, in the air over the first)
  function restAt(i, out) {
    var s = STEPS[i % STEPS.length], up = i >= STEPS.length ? 1 : 0;
    out[0] = s.c[0] + up * LIFT[0]; out[1] = s.y + BALL + up * LIFT[1]; out[2] = s.c[1] + up * LIFT[2];
    return out;
  }

  M_.exhibit({
    id: 'endless-staircase',
    title: 'Endless staircase',
    fox: 'There’s a little staircase in one of these alcoves. Can you find the top?',
    room: 'expectations',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    terms: ['top-down-processing', 'linear-perspective'],
    ced: ['2.1.A.1', '2.1.B.2'],
    stairs: { steps: STEPS, lift: LIFT, rises: RISES, h: H, see: SEE, ball: BALL },   // for scripted checks
    card: {
      start: { text: 'Follow the ball up the stairs, all the way round.' },
      why: 'It’s a spiral. The top step hangs high above the first landing, but from this one direction the two line up. Steps that meet in a picture nearly always meet in the world, so your brain joins them into a staircase that can’t exist. That’s **top-down processing**.',
      more: 'Normally **linear perspective** would give it away, since steps farther off would look smaller. This picture is drawn with none of that. Every step is the same size however far away it is, and nothing covers or shades anything to say which is nearer.',
      then: { title: 'Look round it', text: 'Move the camera: the top step is far above the landing it seemed to reach. Next step moves the ball one step at a time.' }
    },
    views: [
      viewFrom('see', 'See it', SEE),
      Object.assign(viewFrom('side', 'From the side', SIDE), { half: true }),
      { id: 'around', label: 'Move the camera', eye: [MID[0] + AROUND[0] * REACH * 2.7, MID[1] + AROUND[1] * REACH * 2.7, MID[2] + AROUND[2] * REACH * 2.7], look: MID, fov: 36, hfov: 34, orbit: { pitch: [4, 84] }, later: true },
      { id: 'both', label: 'Side by side', split: ['see', 'side'], later: true }
    ],

    // the small model: the whole staircase as one lit mesh, a corner toward the ring and tipped up on a prop
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, S = 0.085, TIP = 34 * D2R;
      var g = boxes(THREE, STEPS, tonesOf(ctx.pal));
      g.translate(-MID[0], -MID[1], -MID[2]);
      var mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'endless-staircase-model';
      mesh.scale.setScalar(S); mesh.rotation.set(TIP, -Math.PI / 4, 0);
      var lift = REACH * S * 0.74;
      mesh.position.set(0, lift, 0.02);
      k.place(mesh);
      k.box(0, lift / 2, -0.06, 0.1, lift, 0.1, k.mat.stoneDark, { collide: false, shadow: false });   // the prop it stands on
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, tones = tonesOf(pal);
      var flat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
      var lower = new THREE.Mesh(boxes(THREE, STEPS.filter(function (s) { return !s.top; }), tones), flat);
      var upper = new THREE.Mesh(boxes(THREE, STEPS.filter(function (s) { return s.top; }), tones), flat);   // the top flight, its own mesh for attach()
      lower.name = 'endless-staircase-lower'; upper.name = 'endless-staircase-upper';
      // only the ball is lit
      var key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-0.2, 1, 0.45);
      var ball = new THREE.Mesh(new THREE.SphereGeometry(BALL, 28, 18), new THREE.MeshLambertMaterial({ color: pal.stairsBall }));
      ball.name = 'endless-staircase-ball';
      sc.add(lower, upper, ball, new THREE.HemisphereLight(0xffffff, pal.gallery, 1.5), key);

      var n = STEPS.length;
      var at = 0, t = 0, hopping = false, climbing = !sctx.reduced(), steps = 0, ui = {};
      var split = false, _up = new THREE.Vector3();
      var run = null;   // the first time: { part: 'round', 'stand', 'side' or 'after', t: seconds into it }
      var a = [0, 0, 0], b = [0, 0, 0];
      function place() {
        restAt(at, a);
        if (hopping) {
          restAt(at + 1, b);   // from the top step: toward the landing that isn't there
          var k = Math.min(1, t / HOP), e = k * k * (3 - 2 * k), arc = Math.sin(Math.PI * k) * 0.42;
          ball.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + arc, a[2] + (b[2] - a[2]) * e);
        } else ball.position.set(a[0], a[1], a[2]);
      }
      function land() { hopping = false; t = 0; at = (at + 1) % n; steps++; read(); }   // at the top it lands on the first landing: the same place in See it
      function hop() {
        if (hopping) return;
        if (sctx.reduced()) { land(); place(); return; }
        hopping = true; t = 0;
      }
      function read() {
        if (!ui.read) return;
        var laps = Math.floor(steps / n), txt = 'Steps up: ' + steps + '. Times round: ' + laps + '.';
        if (txt !== ui.said) { ui.said = txt; ui.read.textContent = txt; }
      }
      function setClimbing(on) { climbing = on; M_.controls.playing(ui.go, on); }
      function button(label, cls, fn) {
        var el = document.createElement('button');
        el.type = 'button'; el.className = cls; el.textContent = label;
        el.addEventListener('click', fn);
        return el;
      }
      function first() { at = steps = 0; t = 0; hopping = false; read(); }   // to the first landing, the count at nothing
      function stepRun(dt) {
        run.t += dt;
        function on(part, climb) { run.part = part; run.t = 0; climbing = climb; }
        if (run.part === 'round' && steps >= SHOW.rounds * n) { on('stand', false); sctx.line(SHOW.round); }
        else if (run.part === 'stand' && run.t >= SHOW.stand) { on('side', true); t = 0; sctx.show('both'); sctx.line(SHOW.side); }
        else if (run.part === 'side' && steps >= (SHOW.rounds + 1) * n) on('after', false);
        else if (run.part === 'after' && run.t >= SHOW.after) { run = null; setClimbing(!sctx.reduced()); sctx.guide(false); sctx.finish(); }
      }
      place();

      return {
        update: function (dt) {
          if (ui.ask) { ui.ask = false; first(); climbing = true; run = { part: 'round', t: 0 }; sctx.rest(true); }   // (once the card has been read)
          if (run) stepRun(dt);
          t += dt;
          if (hopping) { if (t >= HOP) land(); }
          else if (climbing && t >= (sctx.reduced() ? 0.7 : REST)) hop();
          place();
        },
        view: function (id) { split = id === 'both'; },
        camera: function (id, out) {
          var c = document.getElementById('view');
          if (id !== 'see' || c.clientWidth >= c.clientHeight) return;
          var o = LOWER[split ? 'both' : 'see'], up = o[0] * 2 * FAR * Math.tan(out.fov * D2R / 2);
          out.fov *= o[1]; _up.fromArray(SEE_UP).multiplyScalar(up); out.eye.add(_up); out.look.add(_up);
        },
        controls: function (el) {
          if (sctx.reduced()) setClimbing(false);
          ui.go = M_.controls.play(climbing, 'Climb', function () { setClimbing(!climbing); });
          ui.next = M_.controls.next('Next step', function () { setClimbing(false); hop(); });
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
          ui.said = null;
          ui.read.style.minWidth = '14.5em';   // (so the bar keeps its size as the numbers grow)
          [ui.go, ui.next, ui.read].forEach(function (x) { el.appendChild(x); });
          ui.ask = !sctx.guided(); if (ui.ask) sctx.guide(true);
          read();
        },
        key: function (code) {
          if (code === 'Space') { setClimbing(!climbing); return true; }
          if (code === 'ArrowRight') { setClimbing(false); hop(); return true; }
          return false;
        },
        leave: function () { ui = {}; run = null; hopping = false; t = 0; at = 0; steps = 0; setClimbing(!sctx.reduced()); place(); },
        // for scripted checks: attach(true) pushes the top flight back along the line of sight until it really meets the
        // first landing (the same picture from See it, or the join isn't seamless); put(i) stands the ball on step i
        attach: function (on) { upper.position.set(on ? -LIFT[0] : 0, on ? -LIFT[1] : 0, on ? -LIFT[2] : 0); },
        put: function (i) { hopping = false; t = 0; at = i % n; place(); },
        debug: function () { return { run: run && run.part, at: at, hopping: hopping, climbing: climbing, steps: steps, laps: Math.floor(steps / n), ball: ball.position.toArray(), n: n }; }
      };
    }
  });
})();
