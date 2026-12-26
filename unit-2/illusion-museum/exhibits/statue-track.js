/* Exhibit: Line them up (the statue track; a puzzle), full size, in the deep north-east nook of Depth's dome.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   Three statues of the Traveler, 1 m, 1.5 m and 2.25 m tall, each on its own rail running away from you down
   the nook. Slide them (drag one; or Tab to one and ↑ ↓) until all three are the same height on screen from
   the ring: the small one near, the big one far. Solving it is the discovery, so the placard shows only the
   goal and a picture of it (placard.goalArt) until then.
   What makes it work:
   - See it's camera is level (its eye and the point it looks at are the same height), so a statue's height on
     screen is exactly its height over its distance along the nook, wherever its rail is: the three match when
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
   - Lit by the room's own light (the dome's lamp from the mouth and the sky light), with a pool of lamp light
     painted on the back wall: no lamp of its own. The far statue is a little dimmer, which is one more depth cue.
   - The statues are one instanced mesh (a draw call); what the pointer and Tab pick are unseen boxes round them.
   - From the side leaves the dome out (alone) and shows where you look from: a gold mark on the floor with a
     ball at the eye's height, drawn only there.
   - indoors: nothing of it shows from outside the dome. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('depth-annex')) return;
  var ROOM = M.getRoom('depth-annex'), F = M.frame(0), D2R = Math.PI / 180;
  var AT = 45, U = ROOM.round.u, R = ROOM.round.r;   // the nook: degrees clockwise from north, from the dome's middle
  var NOOK = (ROOM.round.nooks.filter(function (n) { return n.at === AT; })[0] || {}).depth || 3;
  // a point s metres from the dome's middle along the nook's line, l to the right (facing into it), y up
  function P(s, l, y) { var a = AT * D2R, p = F.at(U + s * Math.cos(a) - (l || 0) * Math.sin(a), s * Math.sin(a) + (l || 0) * Math.cos(a)); return [p[0], y || 0, p[1]]; }
  var EYE_S = 8.4, EYE_H = 1.0;                       // the ring, and See it's eye over it
  var H = [1, 1.5, 2.25], RAIL = [-1.15, 0, 1.15];   // the statues' heights (plinth and all), and each one's rail
  var NEAR = 3.0, FAR = R + NOOK - 1.0 - EYE_S;      // how near and how far a statue can stand from the eye (to 1 m from the back wall)
  var START = [7.6, 3.2, 5.2], MIXED = [6.4, 3.3, 9.0];   // where they start, and where Mix them up puts them
  var TOL = 1.05, STEP = 0.1;                         // solved within 5%; an arrow key moves a statue 10 cm
  var BED = { s0: R + 0.5, s1: R + NOOK - 0.35, w: 1.85, h: 0.05 };
  function ratios(d) { return d.map(function (x, i) { return H[i] / x; }); }
  function spread(d) { var r = ratios(d); return Math.max.apply(null, r) / Math.min.apply(null, r); }
  // the exact match nearest to where they stand: distances K times the heights
  function match(d) {
    var k = Math.exp(d.reduce(function (a, x, i) { return a + Math.log(x / H[i]); }, 0) / 3);
    k = Math.max(NEAR / H[0], Math.min(FAR / H[2], k));
    return H.map(function (h) { return h * k; });
  }

  // the goal's picture: three figures the same height, one on each rail (theme colours, so it follows light and dark)
  var ART = (function () {
    var fig = 'M0 0c-7 0-12 6-12 14 0 5 2 9 5 12l-9 60h32l-9-60c3-3 5-7 5-12 0-8-5-14-12-14z', out = [], xs = [70, 160, 250], ys = [116, 96, 84];
    out.push('<svg viewBox="0 0 320 150" width="320" height="150" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">');
    out.push('<path d="M10 140 120 62M160 140 160 62M310 140 200 62" fill="none" stroke="var(--border)" stroke-width="3" stroke-linecap="round"/>');
    xs.forEach(function (x, i) {
      var y = ys[i];
      out.push('<path transform="translate(' + x + ' ' + (y - 86) + ')" d="' + fig + '" fill="var(--btn2)" stroke="var(--heading)" stroke-width="1.5" stroke-linejoin="round"/>');
      out.push('<path d="M' + (x + 28) + ' ' + (y - 86) + 'v86M' + (x + 23) + ' ' + (y - 86) + 'h10M' + (x + 23) + ' ' + y + 'h10" fill="none" stroke="var(--heading)" stroke-width="1.5"/>');
    });
    out.push('</svg>');
    return out.join('');
  })();

  M.exhibit({
    id: 'statue-track',
    title: 'Line them up',
    fox: 'Three statues stand on rails in the alcove. Could you line them up?',
    room: 'depth-annex',
    kind: 'full',
    puzzle: true,
    indoors: true,
    ring: { at: P(EYE_S, 0), facing: AT },
    shard: { at: P(EYE_S + 0.2, 1.7), from: P(BED.s0 + 0.3, 1.2, 0.1) },   // beside the ring, out of See it's picture
    terms: ['relative-size', 'perceptual-constancy', 'linear-perspective'],
    ced: ['2.1.B.2', '2.1.B.3'],
    hint: { keys: 'Statues: ↑ slides the one you picked away from you, ↓ nearer.' },
    placard: {
      goal: 'Slide the three statues along their rails until all three look the same height from where you stand.',
      goalOnly: true,
      goalArt: { svg: ART, alt: 'Three figures standing on three rails that run away from you. In the picture all three are the same height.' },
      saw: 'Three statues that looked the same height. They aren’t: the smallest is 1 m tall, the middle one 1.5 m and the biggest 2.25 m. To make them match you had to put the small one near you and the big one far away.',
      why: 'The picture a thing makes in your eye shrinks as it moves away: twice as far, half as tall. So a statue one and a half times as tall, standing one and a half times as far away, makes exactly the same picture. That’s the depth cue called relative size: when things seem to be the same real size, the one that makes the smaller picture looks farther away.\n\nYet even with the three pictures matched, the far statue probably still looked bigger than the near one. The rails drawing together (linear perspective) and the floor told you it stood farther off, and your brain allowed for the distance. That is perceptual constancy: you see a thing as its real size, not as the size of the picture it makes. It’s also why lining them up by eye was hard.',
      tryThis: 'Look From the side to see how far apart they really stand. Then press Mix them up and match them again, as fast as you can. Do you keep leaving the far one a little too small?'
    },
    views: [
      { id: 'see', label: 'See it', eye: P(EYE_S, 0, EYE_H), look: P(EYE_S + 6, 0, EYE_H), fov: 54, hfov: 66 },
      { id: 'side', label: 'From the side', eye: P(EYE_S + 5.3, -11.5, 2.6), look: P(EYE_S + 5.6, 0, 0.95), fov: 34, hfov: 58, alone: true },
      { id: 'both', label: 'Side by side', split: ['see', 'side'] }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;
      var f = k.sub(new THREE.Matrix4().makeTranslation(0, 0, -U)).frame(AT);   // the nook's own frame: u is s, v is l
      var NO = { collide: false, shadow: false };
      var bedMat = new THREE.MeshLambertMaterial({ color: pal.lineupBed }); bedMat.name = 'lineup-bed';
      var railMat = new THREE.MeshLambertMaterial({ color: pal.lineupRail }); railMat.name = 'lineup-rail';
      var along = new V3().fromArray(P(1, 0)).sub(new V3().fromArray(P(0, 0)));   // one metre down the nook, in world terms
      var across = new V3().fromArray(P(0, 1)).sub(new V3().fromArray(P(0, 0)));  // and one metre to the right

      /* ---------- The bed and the rails: three tracks with ties, which draw together down the nook ---------- */
      f.wbox(BED.s0, BED.s1, -BED.w, BED.w, 0, BED.h, bedMat, NO);
      RAIL.forEach(function (l) {
        [-0.2, 0.2].forEach(function (o) { f.wbox(BED.s0 + 0.25, BED.s1 - 0.2, l + o - 0.025, l + o + 0.025, BED.h, BED.h + 0.03, railMat, NO); });
        for (var s = BED.s0 + 0.45; s < BED.s1 - 0.25; s += 0.5) f.wbox(s - 0.05, s + 0.05, l - 0.3, l + 0.3, BED.h, BED.h + 0.012, railMat, NO);
      });
      f.wbox(BED.s0, R + NOOK, -2, 2, 0, 4, null);   // no walking on the track: the statues move, and collision shapes can't
      // a pool of lamp light painted on the back wall (the nook has no lamp)
      var pool = new THREE.PlaneGeometry(4.6, 4.6); pool.rotateY(Math.PI); pool.translate(0, 2.1, -(R + NOOK - 0.02)); f.add(pool, k.mat.nookGlow);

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
      var stoneMat = new THREE.MeshLambertMaterial({ color: pal.lineupStatue, vertexColors: true }); stoneMat.name = 'lineup-statue';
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
        if (focused === s) ring.position.copy(s.pos).setY(BED.h + 0.045);
      }
      // which statue has the keyboard: a bright ring on the bed round its plinth
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 40), new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.visible = false; k.object(ring);
      var focused = null;
      list.forEach(place);
      ring.position.copy(list[0].pos);   // (hidden, it waits among the statues: the exhibit's box holds every piece, engine/sight.js)
      // where you look from, for the view that leaves the dome out (drawn only there: layer 1): a mark on the floor and the eye over it
      var you = new THREE.Group(), youMat = new THREE.MeshBasicMaterial({ color: pal.ring, toneMapped: false, side: THREE.DoubleSide });
      var disc = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), youMat); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, EYE_H, 8), youMat); post.position.y = EYE_H / 2;
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), youMat); eye.position.y = EYE_H;
      you.add(disc, post, eye); you.position.fromArray(P(EYE_S, 0, 0));
      you.traverse(function (o) { o.layers.set(1); });
      k.object(you);

      var ui = {}, drag = null, took = null, aligned = ctx.isSolved();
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
          ctx.solve();
        }
        aligned = now;
        sync();
      }
      function sync() {   // its controls come with solving it (nothing offers the answer before)
        if (!ui.el || !ctx.isSolved()) return;
        if (!ui.mix) {
          ui.mix = document.createElement('button'); ui.mix.type = 'button'; ui.mix.className = 'btn alt';
          ui.mix.addEventListener('click', function () {
            if (moving()) return;
            if (aligned) { aligned = false; glide(MIXED); sync(); } else glide(match(dist()));
          });
          ui.line = document.createElement('span'); ui.line.className = 'view-read'; ui.line.setAttribute('role', 'status');
          ui.el.appendChild(ui.mix); ui.el.appendChild(ui.line); ui.el.hidden = false;
        }
        ui.mix.textContent = aligned ? 'Mix them up' : 'Line them up';
        ui.line.textContent = aligned ? 'Lined up: all three are the same height on screen.' : 'Out of line.';
      }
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
            drag.g = drag.point.y < ray.origin.y - 0.3 ? [_w.dot(along), _w.dot(across), drag.point.y] : [0, 0, BED.h];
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
        controls: function (el) { ui = { el: el }; sync(); },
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
          drag = null; ui = {};
          aligned = spread(dist()) <= TOL;
        }
      };
    }
  });
})();
