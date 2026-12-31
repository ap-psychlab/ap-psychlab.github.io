/* Room: Motion's annex (south, beyond the Motion wing). Registers with APPSYCH_MUSEUM
   (format: registry.js). Built with the annex kit (kit.js, THE ANNEX KIT): Motion's sealed doorway
   opens onto a short barrel-vaulted hall down the wing's future-hallway strip: the doorway's passage, one
   bay with a nook on its left (the bay starts 1 m in) and a plain wall opposite, an apse and a sealed doorway of
   its own, 50.8 m from the centre. The rest of the strip beyond it (to 63 m) stays clear. Roofed and lit by
   its one lamp.
   Sides as you walk in (south): your left is east. The nook: the train ride (exhibits/train-ride.js).
   Where it stands is worked out from Motion's own entry (kit.annexEntry), so it follows the wing. The plain
   side faces the Gestalt Garden's long wall, and the nook the open ground south of the auditory room.
   From the Gestalt Garden and the observation deck its roof shows over the garden's walls. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('motion')) return;
  var F = M.frame(180), W = M.kit.WING;
  var ID = 'motion-annex', PARENT = 'motion';
  var IN = M.kit.annexEntry({ parent: PARENT });   // the wing's doorway: start (the outer face of its back wall), w, spring, top
  var BAYS = [{ u: IN.start + W.ENTRY + 1, left: 'nook', right: 'wall' }];
  var ENDS = M.kit.wingEnds({ bays: BAYS }, IN.start);

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(IN.start, ENDS.end + W.WALL, -W.NAVE, W.NAVE), rect(ENDS.end + W.WALL, ENDS.apseEnd, -2.5, 2.5),
    rect(BAYS[0].u + 1, BAYS[0].u + 5, -W.NAVE - W.NOOK_D, -W.NAVE)];
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: ID,
    name: 'Motion annex',
    fox: { here: 'I like trains. You sit still, and everything else runs.', to: 'in the room beyond Motion' },
    sub: 'beyond wing 4',
    order: 52,
    kind: 'annex',
    parent: PARENT,
    bearing: 180,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // the wing's doorway, at the outer face of its back wall
    inner: ['stone'],   // from the garden and the deck only its walls, its roof and the edge of its floor show
    bays: BAYS,
    outline: outline,
    // on the centre line just past the nook, so the camera behind you is in the annex too
    warps: [{ id: ID, name: 'Motion annex', at: at(ENDS.end - 1.4, 0), facing: 180, stone: at(ENDS.end - 0.8, 2.2) }],

    build: function (ctx) {
      ctx.kit.annex({ nave: { power: 22, far: 16 } });   // (stronger than the kit gives a hall this short; far: out of reach from the rotunda)
    }
  });
})();
