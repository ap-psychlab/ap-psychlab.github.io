/* Room: the Attention gallery (north-west). Registers with APPSYCH_MUSEUM (format: registry.js).
   A small, quiet gallery through the rotunda's north-west door, built with the wing kit
   (kit.js): a 3 m doorway, a short barrel-vaulted nave with one nook each side in its middle
   (the bay starts 1 m in, so plain wall stands either side of the nooks), the apse and its
   sealed doorway, 27.5 m from the centre. A diagonal space (kind "space"), but roofed and lit
   by its lamps like a wing.
   Sides as you walk in (north-west): your left is south-west. The left nook: Count the doves
   (inattentional blindness, exhibits/inattentional-blindness.js); the right nook: Spot the
   change (change blindness, exhibits/change-blindness.js). Its far doorway opens into its annex
   (rooms/attention-annex.js: the shell game). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(315);
  var NAVE = 3, NOOK_D = 3, DOOR = { w: 3, spring: 2.5 };   // the door matches the hub's (rooms/hub.js, OPENINGS)
  var BAYS = [{ u: 18, left: 'nook', right: 'nook' }];

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(16.2, 24.5, -NAVE, NAVE), rect(24.5, 27.5, -2.5, 2.5), rect(19, 23, -NAVE - NOOK_D, -NAVE), rect(19, 23, NAVE, NAVE + NOOK_D)];
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: 'attention',
    name: 'Attention',
    fox: { here: 'This little gallery is for people who watch closely.', to: 'in the Attention gallery' },
    sub: 'gallery',
    order: 70,
    kind: 'space',
    roofed: true,
    bearing: 315,
    portals: [{ to: 'hub', at: 16.2, w: DOOR.w, h: DOOR.spring + DOOR.w / 2 }],   // its door, where the drum meets the gallery
    inner: ['nave', 'floor'],   // behind Light and Color its foot never shows from outside
    bays: BAYS,
    outline: outline,
    // between the nooks, on the centre line: the camera 5 m behind you is then just inside the door, with the whole
    // gallery and both nooks' rings in view. (Just inside the door instead, the camera would be out in the rotunda looking
    // in through the doorway, or, to one side of the door's line, squeezed against the wall behind you.) The stone is to
    // your right, short of the right nook's ring
    warps: [{ id: 'attention', name: 'Attention gallery', at: at(21.8, 0), facing: 315, stone: at(21.3, 1.3) }],

    build: function (ctx) {
      ctx.kit.wing({ entryW: DOOR.w, entrySpring: DOOR.spring });
    }
  });
})();
