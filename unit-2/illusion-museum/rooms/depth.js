/* Room: Wing 1, Depth (north). Registers with APPSYCH_MUSEUM (format: registry.js).
   Built with the wing kit (kit.js): the entry arch, two bays with a nook on each side, the
   barrel-vaulted nave whose floor joints run its length, the
   apse and its doorway, 32.5 m from the centre: sealed until an annex names this wing as its
   parent (rooms/depth-annex.js, the dome, does).
   Exhibits register their own nooks: bay 1 west the hollow mask, bay 1 east the spinning silhouette
   (exhibits/spinning-silhouette.js), bay 2 east the depth cues (exhibits/depth-cues.js), bay 2 west the Ponzo painting, on its back wall
   (exhibits/ponzo-corridor.js). */
(function () {
  'use strict';
  var M = APPSYCH_MUSEUM, F = M.frame(0);
  var NAVE = 3, NOOK_D = 3;
  var BAYS = [17, 23];

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(16.2, 32.5, -NAVE, NAVE)];
  BAYS.forEach(function (u) { outline.push(rect(u + 1, u + 5, -NAVE - NOOK_D, -NAVE), rect(u + 1, u + 5, NAVE, NAVE + NOOK_D)); });

  M.room({
    id: 'depth',
    name: 'Depth',
    fox: { here: 'Depth is about how your eyes tell near from far.', to: 'in Depth' },
    sub: 'wing 1',
    order: 20,
    kind: 'wing',
    bearing: 0,
    portals: [{ to: 'hub', at: 16.2, w: 4.8, h: 8 }],   // its arch, where the drum meets the wing
    bays: BAYS.map(function (u) { return { u: u, left: 'nook', right: 'nook' }; }),
    outline: outline,
    // just inside the wing, to one side of the way down the nave
    warps: [{ id: 'depth', name: 'Depth', at: [-1.6, 0, -18.8], facing: 0, stone: [-2.5, 0, -17.7] }],

    build: function (ctx) {
      ctx.kit.wing(ctx);
    }
  });
})();
