/* Room: the Attention gallery's annex (north-west, beyond the gallery). Registers with APPSYCH_MUSEUM
   (format: registry.js). Built with the annex kit (kit.js, THE ANNEX KIT): the gallery's sealed doorway opens onto a short
   barrel-vaulted hall down the gallery's future-hallway strip: the doorway's passage, one bay with a nook on its left
   (the bay starts 1 m in) and a plain wall opposite, an apse and a sealed doorway of its own. The rest of the strip beyond
   it stays clear. Roofed and lit by its one lamp, like the gallery.
   Sides as you walk in (north-west): your left is south-west. The nook: the shell game (exhibits/shell-game.js).
   Where it stands is worked out from the gallery's own entry (kit.annexEntry), so it follows the gallery. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('attention')) return;
  var F = M.frame(315), W = M.kit.WING;
  var ID = 'attention-annex', PARENT = 'attention';
  var IN = M.kit.annexEntry({ parent: PARENT });   // the gallery's doorway: start (the outer face of its back wall), w, spring, top
  var BAYS = [{ u: IN.start + W.ENTRY + 1, left: 'nook', right: 'wall' }];
  var ENDS = M.kit.wingEnds({ bays: BAYS }, IN.start);

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(IN.start, ENDS.end + W.WALL, -W.NAVE, W.NAVE), rect(ENDS.end + W.WALL, ENDS.apseEnd, -2.5, 2.5),
    rect(BAYS[0].u + 1, BAYS[0].u + 5, -W.NAVE - W.NOOK_D, -W.NAVE)];
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: ID,
    name: 'Attention annex',
    fox: { here: 'Nothing up my sleeves. I don’t have any.', to: 'in the room beyond the Attention gallery' },
    sub: 'beyond the gallery',
    order: 72,
    kind: 'annex',
    parent: PARENT,
    bearing: 315,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // the gallery's doorway, at the outer face of its back wall
    inner: ['nave', 'floor'],   // over Light and Color's roof its foot never shows from outside
    bays: BAYS,
    outline: outline,
    // on the centre line just past the nook, so the camera behind you is in the annex too
    warps: [{ id: ID, name: 'Attention annex', at: at(ENDS.end - 1.4, 0), facing: 315, stone: at(ENDS.end - 0.8, 2.2) }],

    build: function (ctx) {
      ctx.kit.annex({ nave: { power: 22, far: 16 } });   // (stronger than the kit gives a hall this short; far: out of reach from the rotunda)
    }
  });
})();
