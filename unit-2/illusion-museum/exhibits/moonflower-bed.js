/* Exhibit: Moonflower bed (a puzzle that didn't work out), full size, against the basement's north-west wall. Registers with
   APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES). Similarity, with closure: a sloping bank of 99 flowers, white ones making a
   crescent moon (MOON) on violet, with eight pairs planted in each other's places (the same every visit). Swap them back two at a time. It gives
   no moon shard (noShard), and its card says what it was meant to show and why it didn't work (card.meant).
   Show the solution rings every flower that is in the wrong spot, then plants them back pair by pair (SHOW); all at once under reduced motion.
   How it's played: pick one flower, then another (tap or click; drag one onto another; Space with the keyboard). A tap is a press that moves
   less than TAP pixels. It stays playable once solved.
   Drawing and picking: the heads and the middles are an instanced mesh each, and so are the solution's rings. What the pointer and Tab pick is one
   unseen sheet over the whole bank (a material with visible: false is still hit by a ray; 99 Tab stops would be no use: the arrow keys move a marker).
   Places are in the frame of AT's opposite bearing: u grows toward the middle of the room, so the bank rises away from the player, toward the wall;
   v is to the player's left. Heights are over the room's floor (P() and spot() add it).
   Pitfalls: an instanced mesh keeps the bounding sphere it had when first drawn or picked, so those whose instances change have frustumCulled
   off; world points become (u, v) through DU and DV (the frame's unit vectors), not by undoing the frame by hand. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM, ROOM = M && M.getRoom('basement');
  if (!ROOM) return;
  var AT = 315, F = M.frame(AT - 180), FLOOR = ROOM.floor, D2R = Math.PI / 180;
  var DU = F.at(1, 0), DV = F.at(0, 1);   // unit vectors along u and v, as [x, z]
  var TAP = 8, SHOW = { marks: 1.8, each: 0.28 };   // px; seconds the wrong ones are ringed, and from one pair to the next
  function P(u, v, y) { var a = F.at(u, v); return [a[0], FLOOR + (y || 0), a[1]]; }
  function uOf(x, z) { return x * DU[0] + z * DU[1]; }
  function vOf(x, z) { return x * DV[0] + z * DV[1]; }

  var COLS = 11, ROWS = 9, PITCH = 0.28, SLOPE = 32 * D2R;
  var V0 = 0, FRONT = -13.2, Y0 = 0.16;                  // the bank's middle (v); its lower edge (u) and how high that is
  var RING = [FRONT + 1.8, V0];
  // the crescent the white flowers make, top row first
  var MOON = ['......OOO..', '....OOOOO..', '...OOOOO...', '...OOOO....', '...OOOO....', '...OOOO....', '...OOOOO...', '....OOOOO..', '......OOO..'];
  var MISPLACED = 8, POP = 0.32;                        // pairs planted in each other's places; seconds for a swap
  var CA = Math.cos(SLOPE), SA = Math.sin(SLOPE), LEN = ROWS * PITCH, WIDTH = COLS * PITCH;
  var MIDU = FRONT - LEN / 2 * CA, MIDY = Y0 + LEN / 2 * SA;

  M.exhibit({
    id: 'moonflower-bed',
    title: 'Moonflower bed',
    fox: 'Some of the flowers on the bank are planted in the wrong spots.',
    room: 'basement',
    kind: 'full',
    puzzle: true, noShard: true,
    indoors: true,
    on: function () { return !!(M.engine.basement && M.engine.basement.lit); },   // (nothing to see in the dark)
    ring: { at: P(RING[0], RING[1]), facing: AT },
    terms: ['similarity', 'closure', 'figure-and-ground', 'gestalt-psychology'],
    ced: ['2.1.A.4'],
    card: {
      start: { text: 'Some of these flowers are planted in the wrong spots. Swap them until the white flowers make one clean shape.',
        keys: 'Click one flower, then another. With the keyboard, Tab to the bed, move with the arrow keys and press Space.', touch: 'Tap one flower, then another.' },
      meant: 'Things that look alike seem to belong together. That’s **similarity**. The white flowers were meant to group into one moon, so that any flower in the wrong spot would stand out at a glance.',
      why: 'It was solved only when every flower matched one exact moon, and you never got to see that moon. A stray flower out in the open is easy to spot. One that touches the moon just looks like part of its edge.',
      more: 'You see the moon at once because your brain fills in its gaps (**closure**). The same habit hides a wrong flower along its outline: you see a moon (the **figure**) on a violet background (the **ground**), not exactly where one stops and the other starts. Rules like these are called **Gestalt** principles. A fairer puzzle would put the strays only in open ground, or show you the moon to match.',
      then: { title: 'Hide one yourself', text: 'Swap a flower at the moon’s edge, then one out in the open. From Eye level, which is easier to spot?' }
    },
    views: [
      { id: 'see', label: 'See it', eye: P(RING[0] - 0.4, V0, 3.05), look: P(MIDU, V0, MIDY - 0.05), fov: 54, hfov: 66 },
      { id: 'front', label: 'Straight on', eye: P(MIDU + SA * 4.4, V0, MIDY + CA * 4.4), look: P(MIDU, V0, MIDY), fov: 42, hfov: 46, later: true },
      { id: 'level', label: 'Eye level', eye: P(RING[0], RING[1], 1.55), look: P(MIDU, V0, MIDY), fov: 55, hfov: 66, later: true }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, V3 = THREE.Vector3, rnd = ctx.rng, k = ctx.kit.sub(new THREE.Matrix4().makeTranslation(0, FLOOR, 0)).frame(AT - 180);
      var N = COLS * ROWS;
      var leafMat = new THREE.MeshLambertMaterial({ color: pal.gardenHedge.clone().lerp(pal.gardenLawnDeep, 0.35) }); leafMat.name = 'moonflower-leaves';

      /* ---------- The bank: a wedge of leaves between stone cheeks, with a kerb along its foot ---------- */
      var run = LEN * CA, rise = LEN * SA, HW = WIDTH / 2 + 0.12;
      function wedge(v0, v1, matl, grow) {   // the bank's cross-section in (−u, y), pushed out along v
        var uw = FRONT - run, uf = FRONT + grow, top = Y0 + rise + grow;
        var sh = new THREE.Shape([[-uw, 0], [-uf, 0], [-uf, Y0 + grow * 0.4], [-uw, top]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
        var g = new THREE.ExtrudeGeometry(sh, { depth: Math.abs(v1 - v0), bevelEnabled: false });
        g.rotateY(-Math.PI / 2);   // the section's x → z (frame-local −u), its thickness → −x (v)
        g.translate(Math.max(v0, v1), 0, 0);
        k.add(g, matl, { shadow: false });
      }
      wedge(V0 - WIDTH / 2 - 0.02, V0 + WIDTH / 2 + 0.02, leafMat, 0);
      wedge(V0 - HW - 0.16, V0 - HW + 0.02, k.mat.stoneDark, 0.09);
      wedge(V0 + HW - 0.02, V0 + HW + 0.16, k.mat.stoneDark, 0.09);
      k.wbox(FRONT, FRONT + 0.14, V0 - HW - 0.16, V0 + HW + 0.16, 0, Y0 + 0.07, k.mat.stoneDark, { collide: false, shadow: false });
      k.wbox(FRONT - run, FRONT + 0.14, V0 - HW - 0.16, V0 + HW + 0.16, 0, 1.2, null);

      /* ---------- The flowers: a head and a gold middle each, lying on the slope ---------- */
      function spot(c, r, out, off) {   // world point for column c (0 on your left), row r (0 at the foot), off above the slope
        var s = (r + 0.5) * PITCH, u = FRONT - s * CA + SA * off, y = Y0 + s * SA + CA * off, v = V0 + ((COLS - 1) / 2 - c) * PITCH;
        var a = F.at(u, v);
        return out.set(a[0], FLOOR + y, a[1]);
      }
      var normal = new V3(DU[0] * SA, CA, DU[1] * SA), tilt = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), normal);
      var headGeo = new THREE.IcosahedronGeometry(0.108, 1); headGeo.scale(1, 0.5, 1);
      var heads = new THREE.InstancedMesh(headGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
      var mids = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.036, 0), new THREE.MeshLambertMaterial({ color: pal.gardenPetalSun }), N);
      heads.material.name = 'moonflower-heads'; mids.material.name = 'moonflower-middles';
      heads.receiveShadow = true; heads.frustumCulled = mids.frustumCulled = false;
      k.object(heads); k.object(mids);
      var target = [], white = [], scale = [], i;
      for (i = 0; i < N; i++) { target.push(MOON[ROWS - 1 - Math.floor(i / COLS)].charAt(i % COLS) === 'O' ? 1 : 0); scale.push(1); }
      white = target.slice();
      // plant MISPLACED pairs in each other's places (the same pairs every visit)
      (function () {
        var ins = [], outs = [];
        target.forEach(function (t, c) { (t ? ins : outs).push(c); });
        for (var n = 0; n < MISPLACED; n++) {
          var a = ins.splice(Math.floor(rnd() * ins.length), 1)[0], b = outs.splice(Math.floor(rnd() * outs.length), 1)[0];
          white[a] = 0; white[b] = 1;
        }
      })();
      var planted = white.slice();
      if (ctx.isSolved()) white = target.slice();   // (solved on an earlier visit)
      var _m = new THREE.Matrix4(), _p = new V3(), _s = new V3();
      function draw(c) {
        var sc = scale[c];
        heads.setMatrixAt(c, _m.compose(spot(c % COLS, Math.floor(c / COLS), _p, 0.075 + (sc - 1) * 0.12), tilt, _s.set(sc, sc, sc)));
        mids.setMatrixAt(c, _m.compose(spot(c % COLS, Math.floor(c / COLS), _p, 0.125 + (sc - 1) * 0.16), tilt, _s.set(sc, sc, sc)));
        heads.setColorAt(c, white[c] ? pal.gardenPetalMoon : pal.gardenPetalDusk);
        heads.instanceMatrix.needsUpdate = mids.instanceMatrix.needsUpdate = true;
        heads.instanceColor.needsUpdate = true;
      }
      for (i = 0; i < N; i++) draw(i);

      // what the pointer and Tab pick: one unseen sheet over the bank
      var sheet = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, LEN), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
      // its x runs along −v (to your right), its y up the slope, its z out of the bank
      sheet.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(-DV[0], 0, -DV[1]), new V3(-DU[0] * CA, SA, -DU[1] * CA), normal));
      sheet.position.fromArray(P(MIDU + SA * 0.08, V0, MIDY + CA * 0.08));
      k.object(sheet);
      function cellAt(p) {   // the flower under a world point on the bank, or −1
        var u = uOf(p.x, p.z), v = vOf(p.x, p.z);
        var c = Math.round((COLS - 1) / 2 - (v - V0) / PITCH), r = Math.floor(((FRONT - u) * CA + (p.y - FLOOR - Y0) * SA) / PITCH);   // how far up the slope
        return c < 0 || c >= COLS || r < 0 || r >= ROWS ? -1 : r * COLS + c;
      }
      var plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, sheet.position), _hit = new V3();
      function marker(r0, r1, color) {
        var m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), new THREE.MeshBasicMaterial({ color: color, toneMapped: false, side: THREE.DoubleSide }));
        m.quaternion.copy(sheet.quaternion); m.position.copy(sheet.position); m.visible = false; m.renderOrder = 2; k.object(m);   // (hidden, it waits on the bed)
        return m;
      }
      var cursorRing = marker(0.125, 0.15, pal.ring), pickRing = marker(0.15, 0.185, pal.moonGlow);
      function mark(m, c) { m.visible = c >= 0; if (c >= 0) spot(c % COLS, Math.floor(c / COLS), m.position, 0.085); }

      var picked = -1, cursor = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2), keyboard = false, drag = null, pops = [], wave = -1, sorted = ctx.isSolved(), ui = {};
      var rings = new THREE.InstancedMesh(new THREE.RingGeometry(0.13, 0.17, 24), cursorRing.material, N), run = null;   // run: the solution being shown: { t, pairs }
      rings.frustumCulled = false; rings.visible = false; rings.count = 0; rings.renderOrder = 2; k.object(rings);
      function sortedNow() { for (var c = 0; c < N; c++) if (white[c] !== target[c]) return false; return true; }
      function check() {
        var now = sortedNow();
        if (now && !sorted) { ctx.solve(run ? 'Now they match.' : ''); if (!ctx.reduced()) wave = 0; }
        sorted = now; sync();
      }
      function sync() { if (ui.show) ui.show.disabled = sorted; }
      // ring what is in the wrong spot, then plant each back with one of the other color
      function solution() {
        if (run || sorted) return;
        settle(); setPicked(-1); mark(cursorRing, -1);
        var ins = [], outs = [], one = new V3(1, 1, 1);
        for (var c = 0; c < N; c++) if (white[c] !== target[c]) (target[c] ? ins : outs).push(c);
        ins.concat(outs).forEach(function (c, i) { rings.setMatrixAt(i, _m.compose(spot(c % COLS, Math.floor(c / COLS), _p, 0.14), sheet.quaternion, one)); });
        rings.count = ins.length + outs.length; rings.instanceMatrix.needsUpdate = true; rings.visible = true;
        run = { t: 0, pairs: ins.map(function (c, i) { return [c, outs[i]]; }), was: ctx.isSolved() };
        ctx.rest(true); ctx.line('These are in the wrong spots.');
      }
      function stepRun(dt) {
        run.t += dt;
        if (run.pairs.length && run.t >= SHOW.marks) {
          rings.visible = false;
          if (ctx.reduced()) { run.pairs.forEach(function (p) { var t = white[p[0]]; white[p[0]] = white[p[1]]; white[p[1]] = t; draw(p[0]); draw(p[1]); }); run.pairs = []; check(); }
          else { var p = run.pairs.shift(); pops.push({ a: p[0], b: p[1], t: 0, done: false }); run.t -= SHOW.each; }
        }
        if (!run.pairs.length && !pops.length) { var was = run.was; run = null; if (was) { ctx.line(''); ctx.rest(false); } }   // (solved before: nothing else to say)
      }
      function setPicked(c) {
        var old = picked;
        picked = c;
        if (old >= 0) { scale[old] = 1; draw(old); }
        if (c >= 0) { scale[c] = 1.3; draw(c); }
        mark(pickRing, c);
      }
      function swap(a, b) {
        if (white[a] === white[b]) return;   // two alike: nothing to change
        settle();
        if (ctx.reduced()) { var t = white[a]; white[a] = white[b]; white[b] = t; draw(a); draw(b); check(); return; }
        pops.push({ a: a, b: b, t: 0, done: false });
      }
      function tap(c) {
        if (c < 0) return;
        if (picked < 0) setPicked(c);
        else if (picked === c) setPicked(-1);
        else { var a = picked; setPicked(-1); swap(a, c); }
      }
      function settle() {   // finish every swap in progress
        pops.forEach(function (p) {
          if (!p.done) { var t = white[p.a]; white[p.a] = white[p.b]; white[p.b] = t; }
          scale[p.a] = scale[p.b] = 1; draw(p.a); draw(p.b);
        });
        if (pops.length) { pops = []; check(); }
      }

      return {
        pieces: [sheet],
        grab: function (piece, point) {
          var c = cellAt(point);
          if (c < 0) return false;
          settle();
          drag = { cell: c, moved: 0, last: c };
          return true;
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !drag || !ray) return;
          drag.moved += Math.abs(dx) + Math.abs(dy);
          if (drag.moved < TAP || !ray.intersectPlane(plane, _hit)) return;
          if (picked !== drag.cell) setPicked(drag.cell);
          drag.last = cellAt(_hit);
          mark(cursorRing, drag.last >= 0 && drag.last !== drag.cell ? drag.last : -1);
        },
        drop: function () {
          var d = drag;
          drag = null;
          if (!d) return;
          if (d.moved < TAP) { tap(d.cell); return; }
          mark(cursorRing, keyboard ? cursor : -1);
          setPicked(-1);
          if (d.last >= 0 && d.last !== d.cell) swap(d.cell, d.last);
        },
        focus: function (piece) {
          keyboard = !!piece;
          mark(cursorRing, keyboard ? cursor : -1);
        },
        key: function (code, view, piece) {
          if (!piece) return false;
          var c = cursor % COLS, r = Math.floor(cursor / COLS);
          if (code === 'ArrowLeft') c = Math.max(0, c - 1);
          else if (code === 'ArrowRight') c = Math.min(COLS - 1, c + 1);
          else if (code === 'ArrowUp') r = Math.min(ROWS - 1, r + 1);
          else if (code === 'ArrowDown') r = Math.max(0, r - 1);
          else if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { tap(cursor); return true; }
          else return false;
          cursor = r * COLS + c;
          mark(cursorRing, cursor);
          return true;
        },
        update: function (dt) {
          if (run) stepRun(dt);
          // a swap: both flowers close, change colour, and open again
          for (var n = pops.length - 1; n >= 0; n--) {
            var p = pops[n];
            p.t += dt;
            var kk = Math.min(1, p.t / POP);
            if (kk >= 0.5 && !p.done) { p.done = true; var t = white[p.a]; white[p.a] = white[p.b]; white[p.b] = t; }
            scale[p.a] = scale[p.b] = 0.25 + 0.75 * Math.abs(1 - 2 * kk);
            draw(p.a); draw(p.b);
            if (kk >= 1) { pops.splice(n, 1); if (!pops.length && !(run && run.pairs.length)) check(); }
          }
          // sorted: a ripple runs up the moon once
          if (wave >= 0) {
            wave += dt;
            for (var c = 0; c < N; c++) {
              if (!target[c] || c === picked) continue;
              var d = wave * 9 - Math.floor(c / COLS) - (c % COLS) * 0.35;
              scale[c] = 1 + (d > 0 && d < 3 ? 0.4 * Math.sin(d / 3 * Math.PI) : 0);
              draw(c);
            }
            if (wave > 2.2) wave = -1;
          }
        },
        controls: function (el) {
          ui.show = document.createElement('button'); ui.show.type = 'button'; ui.show.className = 'btn alt'; ui.show.textContent = 'Show the solution';
          ui.show.addEventListener('click', solution);
          el.appendChild(ui.show); sync();
        },
        again: function () { white = planted.slice(); sorted = false; for (var c = 0; c < N; c++) draw(c); },
        leave: function () {
          run = null; rings.visible = false; ui = {};
          settle();
          drag = null; keyboard = false; wave = -1;
          for (var c = 0; c < N; c++) if (scale[c] !== 1) { scale[c] = 1; draw(c); }
          setPicked(-1); mark(cursorRing, -1);
        },
        debug: function () { return { white: white.slice(), target: target.slice(), cols: COLS, rows: ROWS, pitch: PITCH, picked: picked, cursor: cursor, sorted: sorted, moving: pops.length > 0, showing: !!run, rings: rings.visible ? rings.count : 0 }; }
      };
    }
  });
})();
