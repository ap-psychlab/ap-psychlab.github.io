/* Room: Light and Color's annex (west, beyond the Light and Color wing). Registers with APPSYCH_MUSEUM
   (format: registry.js). Built with the annex kit (kit.js, THE ANNEX KIT): Light and Color's sealed
   doorway opens onto a short barrel-vaulted hall down the wing's future-hallway strip: the doorway's
   passage, one bay with a nook on each side in its middle
   (the bay starts 1 m in), an apse and a sealed doorway of its own, 44.3 m from the centre. The rest of
   the strip beyond it (to 56.5 m) stays clear. Roofed and lit by its lamps, like its parent.
   Sides as you walk in (west): your left is south. The left nook: the shadow sculpture
   (exhibits/shadow-sculpture.js); the right nook: Measure the illusion (exhibits/measure.js). Where it stands is worked out from Light and Color's own entry
   (kit.annexEntry), so it follows the wing if the wing's bays ever change. Its nooks are clear of everything: the wing's bay
   2 ends 29 m out; the Gestalt Garden's courtyard and the Attention gallery, and the strips beyond their far ends, are more
   than 10 m off to either side this far west.
   From the Gestalt Garden its roof shows over the garden's north wall, beyond the wing's own, so it is
   not in the garden's unseen list. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('light-and-color')) return;
  var F = M.frame(270), W = M.kit.WING;
  var ID = 'light-and-color-annex', PARENT = 'light-and-color';
  var IN = M.kit.annexEntry({ parent: PARENT });   // the wing's doorway: start (the outer face of its back wall), w, spring, top
  var BAYS = [{ u: IN.start + W.ENTRY + 1, left: 'nook', right: 'nook' }];
  var ENDS = M.kit.wingEnds({ bays: BAYS }, IN.start);

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(IN.start, ENDS.end + W.WALL, -W.NAVE, W.NAVE), rect(ENDS.end + W.WALL, ENDS.apseEnd, -2.5, 2.5)];
  BAYS.forEach(function (b) {
    outline.push(rect(b.u + 1, b.u + 5, -W.NAVE - W.NOOK_D, -W.NAVE), rect(b.u + 1, b.u + 5, W.NAVE, W.NAVE + W.NOOK_D));
  });
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: ID,
    name: 'Light and Color annex',
    fox: { here: 'It’s quiet in here.', to: 'in the room beyond Light and Color' },
    sub: 'beyond wing 3',
    order: 42,
    kind: 'annex',
    parent: PARENT,
    bearing: 270,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // the wing's doorway, at the outer face of its back wall
    bays: BAYS,
    outline: outline,
    // on the centre line just past the nooks' rings, so the camera behind you is in the annex too
    warps: [{ id: ID, name: 'Light and Color annex', at: at(ENDS.end - 1.4, 0), facing: 270, stone: at(ENDS.end - 0.8, -2.2) }],

    build: function (ctx) {
      ctx.kit.annex({ nave: { power: 22 } });   // (stronger than the kit gives a hall this short)
    }
  });
})();
