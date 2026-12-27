/* Room: Wing 2, Expectations (east, upside down). Registers with APPSYCH_MUSEUM (format: registry.js).
   Its only way in on foot is the twisting hall (rooms/twisting-hall.js), which ends 47 m out
   having rolled half a turn, so the whole wing is built upside down: an ordinary wing in its own
   frame (the wing kit, kit.js), rolled 180° about the east axis with its floor 4 m up, the
   hall's ceiling line (ROOM inverted). Once you're in, "down" points up the world (up()) and
   the camera has rolled with you, so it looks like any other wing. mirrored: your left is world
   south.
   Sides as you walk in: bay 1, the endless staircase (left nook: exhibits/endless-staircase.js) and the impossible
   track (right nook: exhibits/impossible-track.js); bay 2 left, a plain wall; bay 3 left, a nook with the doorway to the painted
   hall in its back wall (through: rooms/painted-hall.js). Bays 2 and 3 right:
   the Ames room (exhibits/ames-room.js), behind a wall that runs the length of both, with its peephole and a low door in bay
   3 (its openings). Then an open hall 12 × 12 m (the impossible triangle, exhibits/impossible-triangle.js: its ring in the
   near left-hand corner, its beams from there to the far right, with a clear way past on the left), the apse and the sealed
   doorway, 80.5 m out. The painted rings (exhibits/anamorphic-painting.js) are painted on the nave itself, from the end of
   bay 1's floor to bay 3's vault, worked out from this room's built meshes: after a change to the nave, look at them again
   from their ring, just inside the wing.
   The wing hangs below its floor, so most of it is under the ground: the hub leaves a hole
   there (below). The Ames room's outline here (AMES) must match its numbers in ames-room.js
   (EYE, HW, D, A: the front wall runs from EYE.u − 1.5·HW to EYE.u + 0.75·HW, its back wall
   from 1.5·D deep at the first to 0.75·D at the second). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(90, true), FLOOR = 4;
  var BAYS = [47, 53, 59];
  // the Ames room's floor behind bays 2 and 3's right wall (exhibits/ames-room.js builds it; this is its outline on the map)
  var AMES = [[53.3, 3.5], [64.55, 3.5], [64.55, 8.6], [53.3, 13.7]];

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(47, 65, -3, 3), rect(48, 52, -6, -3), rect(48, 52, 3, 6), rect(60, 64, -6, -3), rect(65, 77.5, -6, 6), rect(77.5, 80.5, -2.5, 2.5),
    AMES.map(function (q) { return F.at(q[0], q[1]); })];
  // everything below the ground (the nave, nooks, hall, apse and the Ames room), with room for the walls
  var below = [[[47.35, -6.7], [81.2, -6.7], [81.2, 6.7], [65.1, 6.7], [65.1, 9.3], [53, 14.7], [53, 6.7], [47.35, 6.7]].map(function (q) { return F.at(q[0], q[1]); })];

  M.room({
    id: 'expectations',
    name: 'Expectations',
    fox: { here: 'This whole wing is upside down, and so are we.', to: 'in Expectations' },
    sub: 'wing 2',
    order: 30,
    kind: 'wing',
    bearing: 90,
    mirrored: true,
    inverted: FLOOR,
    portals: [{ to: 'twisting-hall', at: 47, w: 4, h: 4 }],   // the twisting hall's far end
    bays: [
      { u: BAYS[0], left: 'nook', right: 'nook' },
      { u: BAYS[1], left: 'wall', right: 'wall' },
      // the Ames room's peephole (at eye height) and its low door near the bay's far end
      { u: BAYS[2], left: 'nook', through: { left: { to: 'painted-hall', w: 1.8, h: 3 } }, right: 'door', openings: { right: [{ at: 1.8, w: 0.24, y: 1.48, h: 1.72 }, { at: 4.9, w: 0.9, h: 2.3 }] } }
    ],
    hall: { length: 12, width: 12 },
    outline: outline,
    below: below,
    // a few metres in and within half a metre of the centre line, so the camera 5 m behind you is out through the
    // twisting hall's mouth (a metre off the line, its side would be behind you); the stone to your left (south)
    warps: [{ id: 'expectations', name: 'Expectations', at: [50.6, FLOOR, 0.5], facing: 90, stone: [50.6, FLOOR, 2.2] }],

    up: function (p, out) {
      if (p.x <= 47.2 || p.x > 82 || p.z < -15.2 || p.z > 7.5 || p.y < -5.6 || p.y > 5.4) return false;
      out.set(0, -1, 0);
      return true;
    },

    build: function (ctx) {
      ctx.kit.wing({ start: 47, entryW: 4, entryH: 4, nave: { lamp: 'bare', far: 20 } });   // (bare: a lamp in the middle of the nave would hang in the painted rings; far: let go inside the wing's own hall)
    }
  });
})();
