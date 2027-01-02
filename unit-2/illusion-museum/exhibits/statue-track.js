/* Exhibit: Line them up (the statue track; a puzzle that didn't work out), full size, in the hall off the basement (rooms/basement.js, HALL).
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   Three statues of the Traveler, 1 m, 1.5 m and 2.25 m tall, each on its own rail running away from you down
   the hall. Slide them (drag one; or Tab to one and ↑ ↓) until all three are the same height on screen from
   the ring: the small one near, the big one far. It gives no moon shard (noShard), and its card says what it was meant to show and
   why it didn't work (card.meant). Line them up, there from the start, shows the solution.
   What makes it work:
   - See it's camera is level (its eye and the point it looks at are the same height), so a statue's height on
     screen is exactly its height over its distance along the hall, wherever its rail is: the three match when
     their distances are as 1 : 1.5 : 2.25. That's a whole family of places, not one (K: from the nearest the
     rails allow to the farthest).
   - The eye is 1 m up, lower than the Traveler's: from her own eye height the feet of a statue at the near end of its rail
     are below the picture. The rails all start NEAR (3 m) from the eye, where the big statue's head is still in the picture;
     at the ends of their rails, near or far, the three are out of line.
   - The three are one model at three sizes, plinth and all, so lined up they are the same picture, and nothing
     but the rails, the floor and where their feet stand says which is the big one.
   - Solved when the tallest on screen is within TOL (5%) of the shortest, on letting go; then they glide the
     last few centimetres to an exact match (at once under reduced motion). They glide only on coming into
     line: nudged while in line they stay where you put them (gliding back each time, an arrow key's 10 cm
     could never take one out of line). They can still be moved afterwards, and Mix them up / Line them up
     puts them out of line and back.
   Dragging: through See it's camera the point a statue was taken by stays under the pointer, up and down the
   picture (slide(): the place along its rail where that point is as far below the camera's level as the pointer's
   ray); taken near the camera's height or above it, where that can't say how far, its feet follow the pointer's
   moves instead. From the side it follows the pointer along its rail. Side by side has both, each half with its
   own camera.
   How it behaves:
   - You can't walk in among the statues: an unseen wall stands at the foot of the track's raised bed. The
     statues move, and collision shapes can't (collision.js).
   - Lit by the room's own light (the lamp before the hall's mouth and the sky light), with a pool of lamp light
     painted on the back wall: no lamp of its own. The far statue is a little dimmer, which is one more depth cue.
   - The statues are one instanced mesh (a draw call); what the pointer and Tab pick are unseen boxes round them.
   - From the side leaves the building out (alone) and shows where you look from: a gold mark on the floor with a
     ball at the eye's height, drawn only there.
   Places are metres from the basement's middle along the hall's line (s), to the right of it (l) and over its floor (y). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM, ROOM = M && M.getRoom('basement');
  if (!ROOM || !ROOM.deep.hall) return;
  var HALL = ROOM.deep.hall, AT = HALL.at, R = HALL.r, DEPTH = HALL.depth, FLOOR = ROOM.floor, F = M.frame(AT), D2R = Math.PI / 180;   // the hall: its bearing, its mouth and its depth
  // a point s metres from the room's middle along the hall's line, l to the right (facing into it), y up
  function P(s, l, y) { var p = F.at(s, l || 0); return [p[0], FLOOR + (y || 0), p[1]]; }
  var EYE_S = R - 1.6, EYE_H = 1.0;                       // the ring, and See it's eye over it
  var H = [1, 1.5, 2.25], RAIL = [-1.15, 0, 1.15];   // the statues' heights (plinth and all), and each one's rail
  var NEAR = 3.0, FAR = R + DEPTH - 1.0 - EYE_S;      // how near and how far a statue can stand from the eye (to 1 m from the back wall)
  var START = [7.6, 3.2, 5.2], MIXED = [6.4, 3.3, 9.0];   // where they start, and where Mix them up puts them
  var TOL = 1.05, STEP = 0.1;                         // solved within 5%; an arrow key moves a statue 10 cm
  var BED = { s0: R + 0.5, s1: R + DEPTH - 0.35, w: 1.85, h: 0.05 };
  function ratios(d) { return d.map(function (x, i) { return H[i] / x; }); }
  function spread(d) { var r = ratios(d); return Math.max.apply(null, r) / Math.min.apply(null, r); }
  // the exact match nearest to where they stand: distances K times the heights
  function match(d) {
    var k = Math.exp(d.reduce(function (a, x, i) { return a + Math.log(x / H[i]); }, 0) / 3);
    k = Math.max(NEAR / H[0], Math.min(FAR / H[2], k));
    return H.map(function (h) { return h * k; });
  }

  M.exhibit({
    id: 'statue-track',
    title: 'Line them up',
    fox: 'Three statues stand on rails in the hall down here. Could you line them up?',
    room: 'basement',
    kind: 'full',
    puzzle: true, noShard: true,
    indoors: true,
    on: function () { return !!(M.engine.basement && M.engine.basement.lit); },   // (nothing to see in the dark)
    ring: { at: P(EYE_S, 0), facing: AT },
    terms: ['relative-size', 'perceptual-constancy', 'linear-perspective'],
    ced: ['2.1.B.2', '2.1.B.3'],
    card: {
      start: { text: 'Slide the three statues along their rails until they all look the same height from here.',
        keys: 'Drag a statue. With the keyboard, Tab picks one and the up and down arrow keys slide it.', touch: 'Drag a statue.' },
      meant: 'A small statue nearby and a big one far away can make the same picture in your eye. That’s the depth cue called **relative size**. These three are 1, 1.5 and 2.25 meters tall, and from here they can all match.',
      why: 'Your eyes can’t tell you when they match. Your brain allows for distance, so the far statue still looks bigger than it measures. That’s **perceptual constancy**. If you go by what you see, you leave the far one too small.',
      more: 'This is usually a help: it’s why people don’t seem to shrink as they walk away from you. Here the rails drawing together (**linear perspective**) tell your brain how far off each statue is, and it makes up for that before you can stop it. So the puzzle asked you to ignore the very thing it was about. The Ponzo painting in Depth and the Ames room in Expectations show the same idea better.',
      then: { title: 'Look from the side', text: 'From the side shows how far apart they really stand. Then press Mix them up and try again. Do you leave the far one too small?' }
    },
    views: [
      { id: 'see', label: 'See it', eye: P(EYE_S, 0, EYE_H), look: P(EYE_S + 6, 0, EYE_H), fov: 54, hfov: 66 },
      { id: 'side', label: 'From the side', eye: P(EYE_S + 5.3, -11.5, 2.6), look: P(EYE_S + 5.6, 0, 0.95), fov: 34, hfov: 58, alone: true, later: true },
      { id: 'both', label: 'Side by side', split: ['see', 'side'], later: true }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;
      var f = k.sub(new THREE.Matrix4().makeTranslation(0, FLOOR, 0)).frame(AT);   // the hall's own frame: u is s, v is l
      var NO = { collide: false, shadow: false };
      var bedMat = new THREE.MeshLambertMaterial({ color: pal.lineupBed }); bedMat.name = 'lineup-bed';
      var railMat = new THREE.MeshLambertMaterial({ color: pal.lineupRail }); railMat.name = 'lineup-rail';
      var along = new V3().fromArray(P(1, 0)).sub(new V3().fromArray(P(0, 0)));   // one metre down the hall, in world terms
      var across = new V3().fromArray(P(0, 1)).sub(new V3().fromArray(P(0, 0)));  // and one metre to the right

      /* ---------- The bed and the rails: three tracks with ties, which draw together down the hall ---------- */
      f.wbox(BED.s0, BED.s1, -BED.w, BED.w, 0, BED.h, bedMat, NO);
      RAIL.forEach(function (l) {
        [-0.2, 0.2].forEach(function (o) { f.wbox(BED.s0 + 0.25, BED.s1 - 0.2, l + o - 0.025, l + o + 0.025, BED.h, BED.h + 0.03, railMat, NO); });
        for (var s = BED.s0 + 0.45; s < BED.s1 - 0.25; s += 0.5) f.wbox(s - 0.05, s + 0.05, l - 0.3, l + 0.3, BED.h, BED.h + 0.012, railMat, NO);
      });
      f.wbox(BED.s0, R + DEPTH, -2, 2, 0, 4, null);   // no walking on the track: the statues move, and collision shapes can't
      // a pool of lamp light painted on the back wall (the hall has no lamp)
      var pool = new THREE.PlaneGeometry(4.6, 4.6); pool.rotateY(Math.PI); pool.translate(0, 2.1, -(R + DEPTH - 0.02)); f.add(pool, k.mat.nookGlow);

      /* ---------- The statues: one model (the Traveler in stone on a low wheeled plinth) at three sizes ---------- */
      var model = (function () {
        var fig = M.traveler.statue(THREE, pal); fig.computeBoundingBox();
        var top = fig.boundingBox.max.y, PL = 0.09, parts = [];
        fig.translate(0, PL, 0);
        function block(g, shade) {
          g = g.toNonIndexed(); g.deleteAttribute('uv');
          g.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(shade), 1));
          parts.push(g);
        }
        var slab = new THREE.BoxGeometry(0.74, PL - 0.03, 0.62); slab.translate(0, 0.03 + (PL - 0.03) / 2, 0); block(slab, 0.8);
        [-0.2, 0.2].forEach(function (x) { [-0.2, 0.2].forEach(function (z) {
          var w = new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10); w.rotateZ(Math.PI / 2); w.translate(x, 0.05, z); block(w, 0.5);
        }); });
        parts.push(fig);
        var g = THREE.mergeGeometries(parts, false), sh = g.attributes.shade, col = new Float32Array(sh.count * 3);
        for (var i = 0; i < sh.count; i++) { var s = sh.getX(i); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = s; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('shade');
        parts.forEach(function (p) { p.dispose(); });
        g.userData.height = top + PL;
        return g;
      })();
      var H0 = model.userData.height;
      var stoneMat = new THREE.MeshLambertMaterial({ color: pal.lineupStatue, emissive: pal.lineupStatue.clone().multiplyScalar(0.12), vertexColors: true }); stoneMat.name = 'lineup-statue';
      var statues = new THREE.InstancedMesh(model, stoneMat, 3);
      statues.frustumCulled = false; statues.castShadow = false; statues.receiveShadow = true;   // (in the roof's shadow: without it the sun lights them through the stone)
      k.object(statues);
      var hitMat = new THREE.MeshBasicMaterial({ visible: false });
      var turn = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), -(AT + 180) * D2R);   // facing back toward the ring
      var from = ctx.isSolved() ? match(START) : START;   // (solved on an earlier visit: lined up)
      var list = H.map(function (h, i) {
        var sc = h / H0, hit = new THREE.Mesh(new THREE.BoxGeometry(0.8 * sc, h, 0.7 * sc), hitMat);
        hit.quaternion.copy(turn); k.object(hit);
        return { i: i, h: h, l: RAIL[i], sc: sc, d: from[i], to: null, hit: hit, pos: new V3() };
      });
      var byHit = function (hh) { return list.filter(function (s) { return s.hit === hh; })[0] || null; };
      var _m = new THREE.Matrix4(), _s = new V3();
      function place(s) {
        s.pos.fromArray(P(EYE_S + s.d, s.l, BED.h + 0.03));
        statues.setMatrixAt(s.i, _m.compose(s.pos, turn, _s.set(s.sc, s.sc, s.sc)));
        statues.instanceMatrix.needsUpdate = true;
        s.hit.position.copy(s.pos).setY(s.pos.y + s.h / 2);
        if (focused === s) ring.position.copy(s.pos).setY(FLOOR + BED.h + 0.045);
      }
      // which statue has the keyboard: a bright ring on the bed round its plinth
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 40), new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.visible = false; k.object(ring);
      var focused = null;
      list.forEach(place);
      ring.position.copy(list[0].pos);   // (hidden, it waits among the statues: the exhibit's box holds every piece, engine/sight.js)
      // where you look from, for the view that leaves the building out (drawn only there: layer 1): a mark on the floor and the eye over it
      var you = new THREE.Group(), youMat = new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide });
      var disc = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), youMat); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, EYE_H, 8), youMat); post.position.y = EYE_H / 2;
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), youMat); eye.position.y = EYE_H;
      you.add(disc, post, eye); you.position.fromArray(P(EYE_S, 0, 0));
      you.traverse(function (o) { o.layers.set(1); });
      k.object(you);

      var ui = {}, drag = null, took = null, aligned = ctx.isSolved(), showing = false;   // showing: Line them up was pressed
      function dist() { return list.map(function (s) { return s.d; }); }
      function clamp(d) { return Math.max(NEAR, Math.min(FAR, d)); }
      function moving() { return list.some(function (s) { return s.to != null; }); }
      function glide(to) {   // each statue to its place: at once under reduced motion
        list.forEach(function (s, i) { if (ctx.reduced()) { s.d = to[i]; s.to = null; place(s); } else s.to = to[i]; });
        if (ctx.reduced()) rest();
      }
      function rest() {   // everything has stopped: is it lined up?
        var now = spread(dist()) <= TOL;
        if (now && !aligned) {
          var m = match(dist());
          if (list.some(function (s, i) { return Math.abs(s.d - m[i]) > 0.002; })) { aligned = true; glide(m); }   // the last few centimetres
          ctx.solve(showing ? 'Here they match.' : '');
        }
        aligned = now; showing = false;
        sync();
      }
      function sync() { if (ui.mix) ui.mix.textContent = aligned ? 'Mix them up' : 'Line them up'; }
      // where a statue's rail says it is, from the pointer's ray
      var _w = new V3(), _g = new V3();
      function pitch(ray) { return Math.atan2(ray.direction.y, Math.hypot(ray.direction.x, ray.direction.z)); }
      // how far above or below the camera's level a point of a statue's own upright line would be, y up, if it stood d away
      function pitchAt(s, d, g, ray) { _g.fromArray(P(EYE_S + d + g[0], s.l + g[1], g[2])); return Math.atan2(_g.y - ray.origin.y, Math.hypot(_g.x - ray.origin.x, _g.z - ray.origin.z)); }
      function slide(s, ray, view) {
        if (_w.fromArray(P(EYE_S, 0, EYE_H)).distanceTo(ray.origin) < 0.5) {   // See it's camera (in Side by side too)
          // the point it was taken by stays under the pointer, up and down the picture. A point near the camera's own height
          // hardly moves on screen however far the statue slides, so there (and above) its feet follow the pointer instead
          if (drag.off == null) {
            // the point it was taken by, in the statue's own terms: [along the rail, across it, up]
            _w.subVectors(drag.point, s.pos);
            drag.g = drag.point.y < ray.origin.y - 0.3 ? [_w.dot(along), _w.dot(across), drag.point.y - FLOOR] : [0, 0, BED.h];
            _w.subVectors(drag.point, ray.origin);   // (the pointer's ray when it was taken: this call comes after its first move)
            drag.off = Math.atan2(_w.y, Math.hypot(_w.x, _w.z)) - pitchAt(s, s.d, drag.g, ray);
          }
          var want = Math.min(-0.02, pitch(ray) - drag.off), lo = NEAR, hi = FAR;
          for (var q = 0; q < 24; q++) { var mid = (lo + hi) / 2; if (pitchAt(s, mid, drag.g, ray) < want) lo = mid; else hi = mid; }   // farther is higher in the picture
          return (lo + hi) / 2;
        }
        // elsewhere: the point of its rail nearest the pointer's ray, keeping the place it was taken by
        _g.copy(drag.point); _w.subVectors(_g, ray.origin);
        var b = along.dot(ray.direction), den = 1 - b * b;
        if (den < 1e-4) return s.d;
        return clamp(drag.d0 + (b * _w.dot(ray.direction) - _w.dot(along)) / den);
      }

      return {
        pieces: list.map(function (s) { return s.hit; }),
        grab: function (piece, point) {
          var s = byHit(piece);
          if (!s) return false;
          list.forEach(function (x) { if (x.to != null) { x.d = x.to; x.to = null; place(x); } });
          drag = { s: s, point: point.clone(), d0: s.d, off: null };
          took = { s: s, at: point.clone().sub(s.pos) };
          return true;
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !drag || !ray) return;
          drag.s.d = clamp(slide(drag.s, ray, view)); place(drag.s);
          if (aligned && spread(dist()) > TOL) { aligned = false; sync(); }
        },
        drop: function () { drag = null; rest(); },
        focus: function (piece) {
          focused = byHit(piece); ring.visible = !!focused;
          if (focused) { ring.scale.setScalar(focused.sc); place(focused); }
        },
        key: function (code, view, piece) {
          var s = byHit(piece);
          if (!s || (code !== 'ArrowUp' && code !== 'ArrowDown')) return false;
          if (s.to != null) { s.d = s.to; s.to = null; }
          s.d = clamp(s.d + (code === 'ArrowUp' ? STEP : -STEP)); place(s);
          if (!moving()) rest();
          return true;
        },
        update: function (dt) {
          if (!moving()) return;
          list.forEach(function (s) {
            if (s.to == null) return;
            var d = s.to - s.d, m = dt * Math.max(0.6, Math.abs(d) * 4);
            if (Math.abs(d) <= m) { s.d = s.to; s.to = null; } else s.d += Math.sign(d) * m;
            place(s);
          });
          if (!moving()) rest();
        },
        controls: function (el) {
          ui.mix = document.createElement('button'); ui.mix.type = 'button'; ui.mix.className = 'btn alt'; ui.mix.style.minWidth = '9em';   // (so the bar keeps its size as the words change)
          ui.mix.addEventListener('click', function () {
            if (moving()) return;
            if (aligned) { aligned = false; glide(MIXED); sync(); } else { showing = true; glide(match(dist())); }
          });
          el.appendChild(ui.mix); sync();
        },
        again: function () { list.forEach(function (s, i) { s.d = START[i]; s.to = null; place(s); }); aligned = false; },
        solved: function () { sync(); },
        set: function (i, d) { var s = list[i]; s.to = null; s.d = clamp(d); place(s); aligned = spread(dist()) <= TOL; },   // for scripted checks only: stand a statue somewhere
        debug: function () {
          return { d: dist(), h: H.slice(), rail: RAIL.slice(), near: NEAR, far: FAR, tol: TOL, spread: spread(dist()), aligned: aligned, moving: moving(),
            eye: P(EYE_S, 0, EYE_H), modelHeight: H0,
            grab: took ? took.s.pos.clone().add(took.at).toArray() : null,   // where the point the last drag took a statue by is now
            feet: list.map(function (s) { return P(EYE_S + s.d, s.l, BED.h + 0.03); }), tops: list.map(function (s) { return P(EYE_S + s.d, s.l, BED.h + 0.03 + s.h); }) };
        },
        leave: function () {
          list.forEach(function (s) { if (s.to != null) { s.d = s.to; s.to = null; place(s); } });
          drag = null; ui = {}; showing = false;
          aligned = spread(dist()) <= TOL;
        }
      };
    }
  });
})();
