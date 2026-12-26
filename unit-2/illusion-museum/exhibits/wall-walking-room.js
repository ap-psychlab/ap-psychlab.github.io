/* Exhibit: the wall-walking room (a puzzle: reach three places), in Expectations' annex. Registers
   with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   The room itself is rooms/expectations-annex.js: a hall whose four long faces are all floors, three
   sections long, joined by staircases on which "down" turns a quarter turn, with a middle section
   that a lever turns (its header says how; the layout, its solver and the levers are there too).
   This file is what makes it a puzzle and an exhibit: the ring just inside the hall, the views, the
   placard, and the goal: three moon plates, on the near right wall, the far ceiling and the far left
   wall (none on a floor, so all three show from the way in). Nothing is dragged: a plate lights when
   you step on it (PUZZLES, reach with several places) and stays lit; with all three lit the puzzle is
   solved and the moon shard rises from the last one. A crescent for each plate is set in the floor by
   the way in and lights with it, so you can see how many are left: the right wall's on the right, the
   ceiling's in the middle, the left wall's on the left.
   The placard explains from the start (the room gives nothing away that walking in doesn't).
   Views: See it looks into the hall from the vestibule, through its mouth, with the Traveler on the
   ring at the threshold and the whole length of the hall beyond her. The Reveals stand on each of
   the other three faces at the end of the near section, and look back at the way in with that
   face's "up" (EXHIBIT views, up): the same room, the right way up each time, and the Traveler
   standing on what is now a wall or the ceiling. The numbers come from the room's `faces`.
   The plates' and the tally's crescents are one unlit mesh (one draw call): a canvas texture on six
   quads, additive, each quad's brightness in its vertex colours, so they need no light and don't
   change at night (the hall is roofed). A plate not yet lit shows a faint crescent, so it can be
   found; lit, it is bright with a pool of light round it. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var ROOM = 'expectations-annex', room = M.getRoom(ROOM);
  if (!room || !room.faces) return;
  var FA = room.faces, PLATES = FA.plates, FLOOR = 0;
  var EYE = 1.6, RING_S = 0.6, BACK_S = FA.section - 1.2;
  // See it: from the vestibule, through the hall's mouth, with the Traveler on the ring at the threshold
  var SEE = { id: 'see', label: 'See it', eye: FA.at(FLOOR, 0, EYE, -3.3), look: FA.at(FLOOR, 0, 2.7, 9), fov: 68, hfov: 80 };
  // a Reveal: on face f at the end of the near section, X across it, looking back at the way in with that face's
  // "up" (at a point `high` above the face, over the ring); the Traveler on the ring is then seen standing on a wall,
  // or on the ceiling
  function back(id, label, f, X, high) { return { id: id, label: label, eye: FA.at(f, X, EYE, BACK_S), look: FA.at(f, 0, high, RING_S), up: FA.up(f), fov: 70, hfov: 86 }; }
  var RING = FA.at(FLOOR, 0, 0, RING_S);
  var DIM = 0.3, LIT = 1, TALLY_DIM = 0.16;   // a crescent's brightness: a plate not yet lit, anything lit, a tally stone not yet lit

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
    placard: {
      goal: 'Light the three moon plates by stepping on them: one on the right wall, one on the far ceiling and one on the far left wall. Every face of this room is a floor: climb a staircase and “down” turns with you. A lever turns the middle of the hall a quarter turn.',
      saw: 'You climbed a staircase and the wall became the floor. From there the room looked ordinary again: a floor under you, a lever standing on it, a doorway in the wall ahead. Turn the middle of the hall, climb again, and you were standing on the ceiling, looking up at the floor you came in on.',
      why: 'You know how rooms are built: the floor is under you, things stand upright on it, and stairs lead up from it. That knowledge is a schema, and your brain uses it to make sense of what your eyes take in (top-down processing). Here every face is paved like a floor and has its own levers and doorways standing on it, so whichever face you stand on fits the schema, and your brain takes it for the floor.\n\nIn a real building your sense of balance would tell you that you were standing on a wall. On a screen there is nothing to feel, so what you see decides which way is up.',
      tryThis: 'Look from each wall and from the ceiling: it’s the same room each time, and each time the face you’re standing on looks like the floor. Then pull a lever and watch the middle of the hall turn: its ceiling becomes a wall, and once you stand on it, a floor.'
    },
    views: [SEE, back('right', 'From the right wall', 1, 2.2, 3.4), back('ceiling', 'From the ceiling', 2, 0, 6.4), back('left', 'From the left wall', 3, -2.2, 3.4)],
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

      /* The quads, each lying on its face a little above the stone: for each plate a pool (dark until lit) and a
         crescent, then for each plate its tally crescent by the way in. A quad's corners are a centre and two half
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
        return { pool: quad(p.at, p.up, p.r * 1.9, 0, 0), moon: quad(p.at, p.up, p.r * 0.86, 0.5, DIM), tally: quad(p.tally, FA.up(FLOOR), p.tallyR * 0.92, 0.5, TALLY_DIM) };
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
      // a plate lights over about half a second (at once under reduced motion: ctx.animate doesn't run)
      var lit = PLATES.map(function () { return false; }), level = PLATES.map(function () { return 0; });
      function show() {
        parts.forEach(function (pt, i) {
          var x = level[i];
          quads[pt.pool] = 0.9 * x; quads[pt.moon] = DIM + (LIT - DIM) * x; quads[pt.tally] = TALLY_DIM + (LIT - TALLY_DIM) * x;
        });
        paint();
      }
      function light(i, now) { lit[i] = true; if (now || ctx.reduced()) { level[i] = 1; show(); } }
      if (ctx.isSolved()) PLATES.forEach(function (p, i) { light(i, true); });
      ctx.animate(function (t, dt) {
        var changed = false;
        for (var i = 0; i < lit.length; i++) if (lit[i] && level[i] < 1) { level[i] = Math.min(1, level[i] + dt / 0.5); changed = true; }
        if (changed) show();
      });
      return {
        reached: function (i) { light(i, false); },
        solved: function () { PLATES.forEach(function (p, i) { if (!lit[i]) light(i, false); }); },   // (solved another way: ?dev's solve())
        debug: function () { return { lit: lit.slice(), level: level.map(function (x) { return +x.toFixed(2); }), turn: FA.middle.turn(), moving: FA.middle.moving() }; }
      };
    }
  });
})();
