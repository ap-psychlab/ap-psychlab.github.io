/* Room: Depth's annex (north, beyond the Depth wing). Registers with APPSYCH_MUSEUM (format: registry.js).
   The first annex, built with the annex kit (kit.js, THE ANNEX KIT): Depth's sealed doorway opens
   (the wing kit leaves its slab out once an annex names the wing as its parent) onto a short
   barrel-vaulted hall down Depth's future-hallway strip: the doorway's passage, one bay with a
   nook on each side in its middle (the bay starts 1 m in, so plain wall stands either side of the
   nooks, as in the Attention gallery), an apse and a sealed doorway of its own, 50.3 m from the
   centre. The rest of the strip beyond it (to 62 m) stays clear. Roofed and lit by its lamps.
   Sides as you walk in (north): your left is west. The left nook: the Ames window
   (exhibits/ames-window.js); the right nook is spare.
   Where it stands is worked out from Depth's own entry (kit.annexEntry), so it follows the wing
   if the wing's bays ever change. Its nooks are clear of everything: Depth's own nooks end 34.5 m
   out and its deep nook (the statue track, later) reaches no farther; the Attention gallery's and
   the spiral stair's strips are more than 30 m off to either side this far north.
   From the Gestalt Garden it can't be seen (its unseen list), like Depth in front of it. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('depth')) return;
  var F = M.frame(0), W = M.kit.WING;
  var ID = 'depth-annex', PARENT = 'depth';
  var IN = M.kit.annexEntry({ parent: PARENT });   // Depth's doorway: start (the outer face of its back wall), w, spring, top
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
    name: 'Depth annex',
    sub: 'beyond wing 1',
    order: 22,
    kind: 'annex',
    parent: PARENT,
    bearing: 0,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // Depth's doorway, at the outer face of its back wall
    bays: BAYS,
    outline: outline,
    // on the centre line just past the nooks' rings, not just inside as in the wings: the camera, 5 m behind you,
    // is then inside the annex too (just inside, it sat in Depth's apse with that apse's hanging lamp in its face)
    warps: [{ id: ID, name: 'Depth annex', at: at(ENDS.end - 1.4, 0), facing: 0, stone: at(ENDS.end - 0.8, -2.2) }],

    build: function (ctx) {
      ctx.kit.annex();
    }
  });
})();
