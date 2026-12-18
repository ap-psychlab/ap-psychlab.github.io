/* Room: Wing 3, Light and Color (west). Registers with APPSYCH_MUSEUM (format: registry.js).
   Built with the wing kit (kit.js): the entry arch, two bays, the barrel-vaulted nave, the apse
   and its sealed doorway, 32.5 m from the centre. Like every wing it's roofed and lit by its
   lamps, which is what its exhibits need (constancy and context: plan, Design).
   Sides as you walk in (west): your left is south. Bay 1: the checker shadow (left nook,
   exhibits/checker-shadow.js) and the afterimage (right nook, later). Bay 2: the blind spot
   (left nook, exhibits/blind-spot.js); its right side is a plain wall until the colored-light room is built
   behind it (step 10v: it becomes a "door" side with a wide doorway, and this room's outline
   gains the room). The annex beyond the sealed doorway: the shadow sculpture and Measure the
   illusion. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(270);
  var NAVE = 3, NOOK_D = 3;
  var BAYS = [
    { u: 17, left: 'nook', right: 'nook' },
    { u: 23, left: 'nook', right: 'wall' }
  ];

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(16.2, 29.5, -NAVE, NAVE), rect(29.5, 32.5, -2.5, 2.5)];
  BAYS.forEach(function (b) {
    if (b.left === 'nook') outline.push(rect(b.u + 1, b.u + 5, -NAVE - NOOK_D, -NAVE));
    if (b.right === 'nook') outline.push(rect(b.u + 1, b.u + 5, NAVE, NAVE + NOOK_D));
  });
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: 'light-and-color',
    name: 'Light and Color',
    sub: 'wing 3',
    order: 40,
    kind: 'wing',
    bearing: 270,
    portals: [{ to: 'hub', at: 16.2, w: 4.8, h: 8 }],   // its arch, where the drum meets the wing
    bays: BAYS,
    outline: outline,
    // just inside the wing, on your left, as in Depth: clear of the centre line and of the first nook's ring
    warps: [{ id: 'light-and-color', name: 'Light and Color', at: at(18.8, -1.6), facing: 270, stone: at(17.7, -2.5) }],

    build: function (ctx) {
      ctx.kit.wing(ctx);
    }
  });
})();
