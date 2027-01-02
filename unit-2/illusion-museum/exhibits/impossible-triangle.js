/* Exhibit: the impossible triangle (full size, in the Expectations wing's open hall, so upside down like its wing).
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   Three square beams stand in the hall, each on its own stones and none touching another: the nearest about 2 m long
   and 4 m from the ring, the farthest about 5 m long and up to 11 m away. From the ring they close into one solid
   triangle that can't exist, each beam passing in front of the next, all the way round.
   - Views: See it, from the ring; Move the camera, which turns freely round the beams from there, with the hall left out (alone) and a piece of its
     floor kept. And you can walk among the beams.
   - The first time, once its card is read, it asks whether you could build it (STEP; guide.js). Then the camera goes slowly to one side
     (ASIDE), where the three beams stand apart, stays while a line says so, and comes back to the spot, where they close (show()). Then the
     explanation, and Move the camera. Nothing can be dragged in See it.
   How it works:
   - The picture comes first: PIC, three beams in a space with no perspective, seen down the diagonal of a cube, in the picture's own
     units (1 = as wide as it's far). The first beam runs along that space's x, the second on from its end along y, the third
     on along z. All three go away from the eye, so the third ends far behind where the first began, and in the picture exactly on it.
   - place() then sends each point of that space along its own line of sight from the ring's eye to a real place in the hall. It turns planes
     into planes (as the Ames room's map does), so a beam stays a beam with flat faces, only thicker toward its far end, and every
     point keeps its place in the picture. Each beam has its own distance (AWAY), which pulls them apart from one another: along a line
     of sight a thing can be any distance off, and the picture doesn't change.
   - So at two of the corners the nearer beam simply runs on in front of the next. At the third, the near beam would hide the far one,
     and the picture needs the opposite: carve() cuts away the part of the near beam that stands in front of the
     far one (as seen from the spot), leaving a notch you find when you walk up to it. Its cut faces are pale (--art-tri-cut), like sawn wood.
   - Three flat tones, one for each way a face can point, unlit: with real light on them, two beams at different
     distances from the lamps would never match, and every join would show. The night's sky light tones them down with the stone round them (ctx.time).
   - The stones under the second and third beams' feet can't be seen from the spot: the first beam and its own two stones hide them.
   - The spot is 3.6 m out of the hall's near left-hand corner, not in it: the camera follows 5 m behind you, and with the
     walls any closer it looks down on you from overhead, with the beams out of the picture, as you stand on the ring.
   - The bottom of the picture is only a little below eye level (PIC.foot): a point below eye level sinks as it's sent
     farther off, and the far beam's foot must stay above the floor.
   Where to change what: the question, STEP; where the camera goes after it and for how long, ASIDE and SHOW; the picture's size and height, PIC; how far the beams are, AWAY; how deep each is for its width, DEEP (more is flatter);
   where it stands, SPOT.
   Colours: --art-tri-* (style.css). Coordinates here are the wing's frame before its roll (kit.js, FRAME-LOCAL: x = v, y up from the
   floor, z = −u); ctx.kit and roomFrame() roll them. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var RF = M.roomFrame('expectations');
  if (!RF) return;
  var D2R = Math.PI / 180;
  var SPOT = { u: 68, v: -3.1, y: 1.6, aim: 54 };     // the eye, over the ring, and which way it looks (degrees from straight down the wing, to your right)
  // after the question: where the camera goes, along the hall's left wall, and looks (frame-local: v, y, −u), the only side from which there's air between
  // every two beams; its field of view (degrees), and half the width the beams take up there, 1 m ahead, which a narrow stage needs too
  var ASIDE = { eye: [-4.2, 4, -75], look: [1.9, 2.75, -72.2], fov: 46, half: 0.66 };
  var SHOW = { go: 7, stay: 4, back: 6, rest: 1.2 };    // seconds: to there; there; back to the spot; and there, before the explanation
  // the question (guide.js), and what the picture then shows
  var STEP = { name: 'Quick question', ask: 'Could you build this triangle?', choices: ['Yes', 'No', 'I’m not sure'] }, TOLD = 'It’s three separate beams.';

  /* ---------- The picture: three beams seen down a cube's diagonal ---------- */
  var PIC = (function () {
    var WIDE = 0.5, LONG = 4.4, FOOT = -0.11, S = Math.sqrt(2 / 3);   // its width, a beam's length for its thickness, its lowest point (0 is eye level), and how long the cube's edge looks
    var w = WIDE / S / (LONG + 2), L = LONG * w;
    var AX = [0, 120, 240].map(function (a) { return [S * Math.cos(a * D2R), S * Math.sin(a * D2R)]; });   // where each axis points in the picture
    var a0 = -S * L / 2, b0 = FOOT + w * S * Math.sin(120 * D2R);
    return { w: w, L: L, foot: FOOT, mid: b0 + S * Math.sin(120 * D2R) * L / 2,
      // a point's place in the picture, and how far behind the picture's plane it is
      at: function (p) { return [a0 + p[0] * AX[0][0] + p[1] * AX[1][0] + p[2] * AX[2][0], b0 + p[0] * AX[0][1] + p[1] * AX[1][1] + p[2] * AX[2][1], (p[0] + p[1] + p[2]) / Math.sqrt(3)]; },
      // the beams, corner cubes and all: [low corner, high corner]
      beams: [[[0, 0, 0], [L + w, w, w]], [[L, 0, 0], [L + w, L + w, w]], [[L, L, 0], [L + w, L + w, L + w]]],
      // the far beam without its last cube: what the near beam's end mustn't hide
      show: [[L, L, 0], [L + w, L + w, L]] };
  })();
  var AWAY = [5.1, 6.05, 7.15], DEEP = 1.25, HERE = 0.45;   // each beam's distance (m, where the picture's depth is HERE), and the map's flattening

  // the directions of See it in the wing's frame: ahead (level), and to the right
  var AHEAD = [Math.sin(SPOT.aim * D2R), 0, -Math.cos(SPOT.aim * D2R)], RIGHT = [Math.cos(SPOT.aim * D2R), 0, Math.sin(SPOT.aim * D2R)];
  function along(a, b, z) { return [SPOT.v + z * (AHEAD[0] + a * RIGHT[0]), SPOT.y + z * b, -SPOT.u + z * (AHEAD[2] + a * RIGHT[2])]; }   // the point z ahead of the eye at (a, b) in the picture
  function place(i, p) { var q = PIC.at(p); return along(q[0], q[1], AWAY[i] / (1 - (q[2] - HERE) / DEEP)); }
  function world(p) { return RF.point(-p[2], p[0], p[1]); }

  /* ---------- Solids: a list of flat faces { pts, tone }, in the picture's space ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mid(pts) { var m = [0, 0, 0]; pts.forEach(function (p) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(function (x) { return x / pts.length; }); }
  function box(b) {   // tone: the axis its face points along
    var lo = b[0], hi = b[1], out = [];
    [0, 1, 2].forEach(function (ax) {
      var u = (ax + 1) % 3, v = (ax + 2) % 3;
      [lo, hi].forEach(function (end) {
        out.push({ tone: ax, pts: [[lo[u], lo[v]], [hi[u], lo[v]], [hi[u], hi[v]], [lo[u], hi[v]]].map(function (c) { var p = [0, 0, 0]; p[ax] = end[ax]; p[u] = c[0]; p[v] = c[1]; return p; }) });
      });
    });
    return out;
  }
  // the part of a solid where n·p ≤ c, closed with a cut face
  function cut(solid, n, c) {
    var out = [], rim = [];
    solid.forEach(function (f) {
      var pts = [];
      f.pts.forEach(function (p, i) {
        var q = f.pts[(i + 1) % f.pts.length], sp = dot(n, p) - c, sq = dot(n, q) - c;
        if (sp <= 1e-9) pts.push(p);
        if ((sp < -1e-9 && sq > 1e-9) || (sp > 1e-9 && sq < -1e-9)) { var t = sp / (sp - sq), m = [0, 1, 2].map(function (k) { return p[k] + (q[k] - p[k]) * t; }); pts.push(m); rim.push(m); }
        else if (Math.abs(sp) <= 1e-9) rim.push(p);
      });
      if (pts.length >= 3) out.push({ tone: f.tone, pts: pts });
    });
    if (!out.length) return [];
    var m = mid(rim), ax = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0])), ay = cross(n, ax);
    rim = rim.filter(function (p, i) { return rim.every(function (q, j) { return j >= i || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-7; }); })
      .map(function (p) { var d = sub(p, m); return { p: p, a: Math.atan2(dot(d, ay), dot(d, ax)) }; }).sort(function (x, y) { return x.a - y.a; });
    if (rim.length >= 3 && out.some(function (f) { return f.pts.some(function (p) { return dot(n, p) < c - 1e-6; }); })) out.push({ tone: 3, pts: rim.map(function (r) { return r.p; }) });
    return out;
  }
  /* carve(solid, b): the solid without what stands in front of the box b as seen from the spot, as a few solids side by side. The
     box's outline in the picture is a hexagon; each of its sides, seen along the line of sight, is a plane to cut by. HAIR: how far
     from that outline the cuts are. Along the far beam's length they're just inside it, so that the two beams overlap by less than a pixel
     instead of leaving a gap of one; across its end just outside, where the far beam runs on behind in the same tones (inside, a hair of
     the near beam's top face would show as a line) */
  var HAIR = 0.0008;
  function carve(solid, b) {
    var pts = [], hull = [], SIGHT = [1, 1, 1];
    box(b).forEach(function (f) { f.pts.forEach(function (p) { pts.push(p); }); });
    var c = mid(pts), pc = PIC.at(c);
    pts.forEach(function (p, i) {   // the outline: the pairs of corners with every other corner on one side
      pts.forEach(function (q, j) {
        if (j <= i) return;
        var a = PIC.at(p), e = PIC.at(q), dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy);
        if (l < 1e-6) return;
        function side(r) { return (dx * (r[1] - a[1]) - dy * (r[0] - a[0])) / l; }
        var s = side(pc) > 0 ? 1 : -1;
        if (!pts.every(function (r) { return side(PIC.at(r)) * s > -1e-7; })) return;
        var n = unit(cross(sub(q, p), SIGHT)); if (dot(n, sub(c, p)) > 0) n = n.map(function (x) { return -x; });   // outward
        if (!hull.some(function (h) { return dot(h.n, n) > 1 - 1e-6; })) hull.push({ n: n, c: dot(n, p) + (Math.abs(q[2] - p[2]) > 1e-6 ? -HAIR : HAIR / 2) });
      });
    });
    var rest = solid, kept = [];
    hull.forEach(function (h) {
      if (!rest.length) return;
      var out = cut(rest, h.n.map(function (x) { return -x; }), -h.c);
      if (out.length > 3) kept.push(out);
      rest = cut(rest, h.n, h.c);
    });
    return kept;
  }

  var EYE = world([SPOT.v, SPOT.y, -SPOT.u]), LOOK = world(along(0, PIC.mid, 7));
  var SIDE = world(ASIDE.eye), THERE = world(ASIDE.look);
  var LOW = -Math.atan(PIC.mid) / D2R - 0.5;            // degrees: how far down Move the camera turns, to the spot's own height

  M.exhibit({
    id: 'impossible-triangle',
    title: 'Impossible triangle',
    fox: 'Have you seen the three big beams at the end of the wing?',
    room: 'expectations',
    kind: 'full',
    ring: { at: RF.point(SPOT.u, SPOT.v, 0), facing: 90 - SPOT.aim },   // (your right is world north in this wing)
    indoors: true,
    terms: ['top-down-processing', 'interposition', 'closure'],
    ced: ['2.1.A.1', '2.1.A.4', '2.1.B.2'],
    card: {
      start: { text: 'Follow the triangle’s edges all the way round.' },
      why: 'There’s no triangle, only three beams at different distances. From this one spot their ends line up exactly. Edges that meet in a picture nearly always meet in the world, so your brain joins them into one closed shape. That’s **closure**.',
      more: 'The nearest beam is about 4 m from you. The end of the farthest is about 11 m away and much thicker. What covers something else looks nearer (**interposition**), and here the farthest beam seems to cover the nearest. That’s because a notch is cut in the near one, and you see the far one through it. You expect one solid frame, so you see one (**top-down processing**).',
      then: { title: 'Find the notch', text: 'Move the camera and watch which corner opens first. Then go Back, walk among the beams and find the notch.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: EYE, look: LOOK, fov: 42, hfov: 40 },
      { id: 'around', label: 'Move the camera', eye: EYE, look: LOOK, fov: 42, hfov: 44, orbit: { pitch: [LOW, 80] }, alone: true, later: true }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, pal = ctx.pal, V3 = THREE.Vector3, C = M.collision;
      var solids = PIC.beams.map(function (b, i) { return i ? [box(b)] : carve(box(b), PIC.show); });
      var tones = [pal.triA, pal.triB, pal.triC, pal.triCut], pos = [], col = [];
      solids.forEach(function (parts, i) {
        parts.forEach(function (faces) {
          var c = mid([].concat.apply([], faces.map(function (f) { return f.pts.map(function (p) { return place(i, p); }); })));
          faces.forEach(function (f) {
            var P = f.pts.map(function (p) { return place(i, p); }), t = tones[f.tone];
            for (var q = 1; q < P.length - 1; q++) {
              var tri = [P[0], P[q], P[q + 1]], n = cross(sub(tri[1], tri[0]), sub(tri[2], tri[0]));
              if (dot(n, sub(tri[0], c)) < 0) tri = [tri[0], tri[2], tri[1]];   // facing out of the beam
              tri.forEach(function (p) { pos.push(p[0], p[1], p[2]); col.push(t.r, t.g, t.b); });
            }
          });
        });
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var paint = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
      ctx.time(function (night, tint) { paint.color.setRGB(1, 1, 1).multiply(tint); });
      var beams = new THREE.Mesh(geo, paint); beams.name = 'impossible-beams';
      k.place(beams);

      // a box round part of a beam (in its own direction), for you and the camera to stop at
      var F = k.F, turn = new THREE.Matrix4().extractRotation(F);
      PIC.beams.forEach(function (b, i) {
        var N = 4;
        for (var s = 0; s < N; s++) {
          var lo = b[0].slice(), hi = b[1].slice(), len = hi[i] - lo[i];
          hi[i] = lo[i] + len * (s + 1) / N; lo[i] += len * s / N;
          var pts = [];
          box([lo, hi]).forEach(function (f) { f.pts.forEach(function (p) { pts.push(place(i, p)); }); });
          var one = lo.slice(), two = hi.slice(); two[(i + 1) % 3] = one[(i + 1) % 3]; two[(i + 2) % 3] = one[(i + 2) % 3];
          var side = one.slice(); side[(i + 1) % 3] = hi[(i + 1) % 3];
          var ax = unit(sub(place(i, two), place(i, one))), e = sub(place(i, side), place(i, one)), ay = unit(sub(e, ax.map(function (x) { return x * dot(ax, e); }))), az = cross(ax, ay);
          var ext = [ax, ay, az].map(function (a) { var d = pts.map(function (p) { return dot(a, p); }); return [Math.min.apply(null, d), Math.max.apply(null, d)]; });
          var c = [0, 1, 2].map(function (q) { return ax[q] * (ext[0][0] + ext[0][1]) / 2 + ay[q] * (ext[1][0] + ext[1][1]) / 2 + az[q] * (ext[2][0] + ext[2][1]) / 2; });
          var v = function (a) { return new V3().fromArray(a).applyMatrix4(turn); };
          k.collide(new C.Box(new V3().fromArray(c).applyMatrix4(F), v(ax), v(ay), v(az), new V3((ext[0][1] - ext[0][0]) / 2, (ext[1][1] - ext[1][0]) / 2, (ext[2][1] - ext[2][0]) / 2)));
        }
      });

      /* The stones: two under the near beam, whose lowest edge rests in their tops, and one round the foot of each of the others */
      var w = PIC.w, L = PIC.L, heading = -(SPOT.aim) * D2R, stones = [];
      function stone(c, size, top) {
        stones.push({ at: c, size: size, top: top });
        k.box(c[0], top / 2 - 0.05, c[2], size, top + 0.1, size, k.mat.stoneDark, { ry: heading, shadow: false });
        k.box(c[0], 0.09, c[2], size + 0.2, 0.18, size + 0.2, k.mat.stoneDark, { ry: heading, shadow: false });
      }
      [0.45 * w, L + 0.35 * w].forEach(function (x) {
        var p = place(0, [x, 0, w]);
        stone([p[0] + 0.05 * AHEAD[0], 0, p[2] + 0.05 * AHEAD[2]], 0.62, Math.min(place(0, [x - 0.65 * w, 0, w])[1], place(0, [x + 0.65 * w, 0, w])[1]));
      });
      [[1, [L + 0.4 * w, 0.3 * w, 0.7 * w], 0.5], [2, [L + 0.5 * w, L + 0.3 * w, L + 0.7 * w], 0.74]].forEach(function (f) {
        var p = place(f[0], f[1]), z = (p[0] - SPOT.v) * AHEAD[0] + (p[2] + SPOT.u) * AHEAD[2] - f[2] / 2;   // its near face's distance
        stone([p[0], 0, p[2]], f[2], SPOT.y + z * (PIC.foot + 0.3 * w));   // its top is behind the near beam, seen from the spot
      });

      // Move the camera: a piece of the hall's floor under the beams, dark
      var ground = new THREE.CircleGeometry(9, 72).rotateX(-Math.PI / 2); ground.translate(SPOT.v + 6.6 * AHEAD[0], -0.003, -SPOT.u + 6.6 * AHEAD[2]);
      var floor = new THREE.Mesh(k.metreUVs(ground), new THREE.MeshBasicMaterial({ map: k.mat.floor.map, color: pal.dragonTable.clone().multiplyScalar(0.8), fog: false }));
      k.place(floor); floor.layers.set(1);

      // the question, and what it's answered with: to one side, where the beams stand apart, and back
      var ui = {}, guide = M.guide({ steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }], done: show, say: ctx.announce });
      function asking(on) { if (on) ui.host.appendChild(guide.el); else guide.el.remove(); ui.host.hidden = !on; ctx.guide(on); if (on) guide.start(); }
      function show() {
        var view = document.getElementById('view');
        ctx.tour([
          { eye: SIDE, look: THERE, fov: Math.max(ASIDE.fov, 2 * Math.atan(ASIDE.half * view.clientHeight / Math.max(1, view.clientWidth)) / D2R), secs: SHOW.go, hold: SHOW.stay, on: function () { ctx.line(TOLD); } },
          { eye: EYE, look: LOOK, fov: 42, secs: SHOW.back, hold: SHOW.rest }
        ], function () { asking(false); ctx.finish(); });
      }

      return {
        controls: function (host) { ui.host = host; asking(!ctx.guided()); },
        leave: function () { ui = {}; },
        /* for scripted checks: the eye; the picture as flat pieces, near to far, each with its corners in the world and its tone (a later one is
           hidden by an earlier one); every beam's corners in the wing's frame; the stones */
        debug: function () {
          var seen = [];
          // what the picture should show: for each beam, its three near faces; the first beam's end without what carve() took
          PIC.beams.forEach(function (b, i) { box(b).forEach(function (f, j) { if (j % 2 === 0) seen.push({ beam: i, tone: f.tone, pts: f.pts.map(function (p) { return world(place(i, p)); }) }); }); });
          return { eye: EYE.slice(), side: SIDE.slice(), seen: seen, show: box(PIC.show).filter(function (f, j) { return j % 2 === 0; }).map(function (f) { return f.pts.map(function (p) { return world(place(2, p)); }); }),
            tones: tones.map(function (t) { return t.getHexString(); }), parts: solids.map(function (s) { return s.length; }),
            corners: PIC.beams.map(function (b, i) { var c = []; box(b).forEach(function (f) { f.pts.forEach(function (p) { c.push(place(i, p)); }); }); return c; }), stones: stones };
        }
      };
    }
  });
})();
