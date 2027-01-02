/* Exhibit: the wall-walking room (a puzzle: reach three places), in Expectations' annex. Registers
   with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   The room itself is rooms/expectations-annex.js: a hall whose four long faces are all floors, three
   sections long, joined by staircases on which "down" turns a quarter turn, with a middle section
   that a lever turns (its header says how; the layout, its solver and the levers are there too).
   This file is what makes it a puzzle and an exhibit: the ring just inside the hall, its card, its view, the camera's round of the hall
   and the goal: three moon plates, on the near right wall, the far ceiling and the far left
   wall (none on a floor, so all three show from the way in). Nothing is dragged: a plate glows, its light rising and sinking slowly (PULSE), until you step
   on it (PUZZLES, reach with several places), and then goes out; with all three reached the puzzle is
   solved and the moon shard rises from the last one. A crescent for each plate is set in the floor by
   the way in, dark at first; it lights as its plate is reached, so you can see how many are left: the right wall's on the right, the
   ceiling's in the middle, the left wall's on the left.
   - The first time she walks into the hall (WALKED_IN), the exhibit opens by itself with its card. Once that's read, the camera goes round the hall
     (ROUND, go()): it stays at each plate while a line says where it is, and comes back behind her, and she can walk. Skip ends it. It keeps the floor's "up"
     all the way, and the middle of the hall, clear of the staircases and the cross walls however the middle section stands. Under reduced motion it's a short fade from plate to plate.
   - From then on the ring opens its one view, with Show the crescents, which sends the camera round again. The plates glow on the way even if they've been reached.
   - It's solved on foot, so its explanation comes the next time the ring is used (engine/card.js).
   See it looks into the hall from the vestibule, through its mouth, with the Traveler by the
   ring at the threshold and the whole length of the hall beyond her. The numbers come from the room's `faces`.
   The plates' and the tally's crescents and the light round them are one unlit mesh (one draw call): a canvas texture on twelve
   quads, additive, each quad's brightness in its vertex colours, so they need no light and don't
   change at night (the hall is roofed). Under reduced motion their light is steady.
   Where to change what: the camera's round and its lines, ROUND; how the plates glow, PULSE and GLOW. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'expectations-annex', room = M.getRoom(ROOM);
  if (!room || !room.faces) return;
  var FA = room.faces, PLATES = FA.plates, FLOOR = 0;
  var EYE = 1.6, RING_S = 0.6, WALKED_IN = 1.5;   // her eyes' height; the ring's distance into the hall, and how far in she is when it opens by itself (m)
  // See it: from the vestibule, through the hall's mouth, with the Traveler by the ring at the threshold
  var SEE = { id: 'see', label: 'See it', eye: FA.at(FLOOR, 0, EYE, -3.3), look: FA.at(FLOOR, 0, 2.7, 9), fov: 68, hfov: 60 };
  /* The camera's round, as a tour (registry.js, BUILD CONTEXT, tour). Each: its eye (across the hall, up from the floor, along it), what it looks at (a plate's number, or a
     place given the same way), secs to get there, hold (the seconds it stays), say (the line then; '' takes the last one away) */
  var ROUND = [
    { eye: [-1.7, 3.3, 0.9], plate: 0, secs: 3.8, hold: 3.2, say: 'One on the right wall.' },
    { eye: [-0.6, 5.2, 6.5], look: [0, 6.5, 20], secs: 3.2, say: '' },
    { eye: [0, 5.6, 15], look: [0, 8, 29], secs: 2.4 },
    { eye: [0, 4.8, 22], plate: 1, secs: 2.6, hold: 3.8, say: 'One on the ceiling, at the far end.' },
    { eye: [1.6, 5, 23], plate: 2, secs: 3, hold: 3.8, say: 'One on the left wall, at the far end.' },
    { eye: [0, 5.4, 15.5], look: [0, 5.2, 32], secs: 3.4, say: '' },
    { eye: [0, 5, 6.5], look: [0, 4.2, 22], secs: 2.6 }
  ], HOME = 3.6, FOV = 62;   // seconds from the last of them to See it; the field of view on the way (degrees)
  var RING = FA.at(FLOOR, 0, 0, RING_S);
  var PULSE = { secs: 3.2, by: 0.22 };            // the plates' light: seconds from bright to bright, and how much it sinks (of 1)
  var GLOW = { pool: 0.95, tally: 0.8 };          // how bright the light round a plate is, and round a tally crescent

  M.exhibit({
    id: 'wall-walking-room',
    title: 'Wall-walking room',
    fox: 'Three moon plates are waiting for someone to step on them.',
    room: ROOM,
    kind: 'full',
    puzzle: true,
    indoors: true,   // the hall is closed all round: nothing of it shows from outside
    ring: { at: RING, facing: room.bearing },
    reach: { places: PLATES.map(function (p) { return { at: p.at, within: 0.9 }; }) },   // (no shard of its own: it rises from the plate lit last)
    terms: ['top-down-processing', 'schema'],
    ced: ['2.1.A.1', '2.1.A.2'],
    card: {
      start: { text: 'Step on all three glowing crescents. Every wall is a floor: climb a staircase, and “down” turns with you.', keys: 'Press E at a lever to turn the middle of the hall.', touch: 'Tap E at a lever to turn the middle of the hall.' },
      why: 'You know how rooms are built: the floor is under you, and stairs go up from it. Here every wall is paved like a floor, so whichever one you stand on becomes the floor. What you know about rooms is a **schema**.',
      more: 'Using a schema to make sense of what you see is **top-down processing**. In a real building your sense of balance would tell you that you were standing on a wall. On a screen there’s nothing to feel, so what you see decides which way is up.'
    },
    views: [SEE],
    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, V3 = THREE.Vector3;
      // the texture: a soft pool of moonlight (left half) and a crescent (right half), drawn once
      var cv = document.createElement('canvas'), S = 256, g = cv.getContext('2d');
      cv.width = 2 * S; cv.height = S;
      var gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(0.5, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      // the crescent: a disc with a bite out of it, drawn on its own and laid beside the pool
      var c2 = document.createElement('canvas'), g2 = c2.getContext('2d');
      c2.width = c2.height = S;
      g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(S / 2, S / 2, S * 0.4, 0, Math.PI * 2); g2.fill();
      g2.globalCompositeOperation = 'destination-out';
      g2.beginPath(); g2.arc(S / 2 + S * 0.17, S / 2 - S * 0.055, S * 0.335, 0, Math.PI * 2); g2.fill();
      g.drawImage(c2, S, 0);
      var tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      var glow = new THREE.MeshBasicMaterial({ map: tex, color: pal.moonGlow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      glow.name = 'wall-walking-plates';

      /* The quads, each lying on its face a little above the stone: for each plate a pool of light and a
         crescent, then for each plate the same for its tally crescent by the way in. A quad's corners are a centre and two half
         edges; the crescent's top is toward the far end of the hall on every face, so all read the same way up. */
      var pos = [], uv = [], col = [], quads = [];
      function quad(centre, up, half, u0, bright) {
        var c = new V3().fromArray(centre), n = new V3().fromArray(up), far = new V3().fromArray(FA.at(0, 0, 0, 1)).sub(new V3().fromArray(FA.at(0, 0, 0, 0)));
        var side = new V3().crossVectors(far, n).normalize();   // to the right of the far end, seen from above that face
        c.addScaledVector(n, 0.045);
        [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (k) {
          var p = c.clone().addScaledVector(side, k[0] * half).addScaledVector(far, k[1] * half);
          pos.push(p.x, p.y, p.z); uv.push(u0 + (k[0] + 1) / 4, (k[1] + 1) / 2); col.push(bright, bright, bright);
        });
        quads.push(bright);
        return quads.length - 1;
      }
      var parts = PLATES.map(function (p) {
        return { pool: quad(p.at, p.up, p.r * 1.9, 0, 0), moon: quad(p.at, p.up, p.r * 0.86, 0.5, 0), ring: quad(p.tally, FA.up(FLOOR), p.tallyR * 1.9, 0, 0), tally: quad(p.tally, FA.up(FLOOR), p.tallyR * 0.92, 0.5, 0) };
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var mesh = new THREE.Mesh(geo, glow);
      mesh.name = 'wall-walking-plates'; mesh.renderOrder = 2;
      ctx.kit.object(mesh);
      function paint() {
        var a = geo.attributes.color;
        quads.forEach(function (b, q) { for (var j = 0; j < 6; j++) a.setXYZ(q * 6 + j, b, b, b); });
        a.needsUpdate = true;
      }
      // lit: reached. level: how far a plate has gone out and its tally crescent come up, over about half a second (at once under reduced motion: ctx.animate doesn't run)
      var lit = PLATES.map(function () { return false; }), level = PLATES.map(function () { return 0; }), clock = 0, near = false, round = false;   // round: the camera is on its way round
      function show() {
        var b = 1 - (ctx.reduced() ? 0 : PULSE.by * (0.5 - 0.5 * Math.cos(clock * 2 * Math.PI / PULSE.secs)));
        parts.forEach(function (pt, i) {
          var x = level[i], on = (round ? 1 : 1 - x) * b;
          quads[pt.pool] = GLOW.pool * on; quads[pt.moon] = on; quads[pt.tally] = x; quads[pt.ring] = GLOW.tally * x;
        });
        paint();
      }
      function light(i, now) { lit[i] = true; if (now || ctx.reduced()) level[i] = 1; show(); }
      if (ctx.isSolved()) PLATES.forEach(function (p, i) { light(i, true); });
      show();
      ctx.animate(function (t, dt) {
        if (!near && !round) return;
        clock += dt;
        for (var i = 0; i < lit.length; i++) if (lit[i] && level[i] < 1) level[i] = Math.min(1, level[i] + dt / 0.5);
        show();
      });

      /* ---------- The first time she walks in, and the camera's round ---------- */
      var from = new V3().fromArray(FA.at(FLOOR, 0, 0, 0)), along = new V3().fromArray(FA.at(FLOOR, 0, 0, 1)).sub(from), _d = new V3(), within = null, first = false;
      ctx.watch(function (dt, at) {
        var s = _d.subVectors(at, from).dot(along), off = _d.addScaledVector(along, -s).length(), now = s > WALKED_IN && s < FA.length && off < 2 * FA.section;
        near = s > -12 && s < FA.length + 12 && off < 2 * FA.section;
        if (within === false && now && !ctx.guided() && !ctx.isSolved()) { if (!ctx.enter()) return; }   // (not just now: the next frame asks again)
        within = now;
      });
      function place(q) { return FA.at(FLOOR, q[0], q[1], q[2]); }
      function go() {
        var up = FA.up(FLOOR);
        var stops = ROUND.map(function (q) { return { eye: place(q.eye), look: q.plate != null ? PLATES[q.plate].at : place(q.look), up: up, fov: FOV, secs: q.secs, hold: q.hold || 0, on: q.say == null ? null : function () { ctx.line(q.say); } }; });
        stops.push({ eye: SEE.eye, look: SEE.look, up: up, fov: SEE.fov, secs: HOME });
        if (!ctx.tour(stops, function () { ctx.line(''); ctx.leave(); })) return false;
        round = true; show();
        return true;
      }
      return {
        controls: function (el) {
          first = !ctx.guided() && !ctx.isSolved();
          var b = document.createElement('button'), box = document.createElement('div');
          b.type = 'button'; b.className = 'btn alt'; b.textContent = 'Show the crescents'; b.addEventListener('click', go);
          box.className = 'view-free'; box.appendChild(b); el.appendChild(box);
        },
        update: function () { if (first && go()) { first = false; ctx.guide(false); } },   // (once the card has been read)
        reached: function (i) { light(i, false); },
        solved: function () { PLATES.forEach(function (p, i) { if (!lit[i]) light(i, false); }); },   // (solved another way: ?dev's solve())
        leave: function () { first = false; round = false; show(); },
        again: function () { PLATES.forEach(function (p, i) { lit[i] = false; level[i] = 0; }); show(); },
        debug: function () { return { lit: lit.slice(), level: level.map(function (x) { return +x.toFixed(2); }), glow: parts.map(function (pt) { return +quads[pt.moon].toFixed(3); }), tally: parts.map(function (pt) { return +quads[pt.tally].toFixed(3); }), round: round, turn: FA.middle.turn(), moving: FA.middle.moving() }; }
      };
    }
  });
})();
