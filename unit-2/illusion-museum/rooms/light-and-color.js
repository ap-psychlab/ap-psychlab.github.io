/* Room: Wing 3, Light and Color (west). Registers with APPSYCH_MUSEUM (format: registry.js).
   Built with the wing kit (kit.js): the entry arch, two bays, the barrel-vaulted nave, the apse
   and its sealed doorway, 32.5 m from the centre. Like every wing it's roofed and lit by its
   lamps, which is what its exhibits need (constancy and context). Sides as you walk in (west): your left is south. Bay 1:
   the checker shadow (left nook, exhibits/checker-shadow.js) and the afterimage (right nook, exhibits/afterimage.js). Bay 2:
   the blind spot (left nook, exhibits/blind-spot.js); its right side has a wide doorway into a side room, the colored-light room, which the exhibit builds
   (exhibits/colored-light.js; ROOM here is its floor, for the map and for what keeps the sun out). The wing's far doorway opens into its annex
   (rooms/light-and-color-annex.js: the shadow sculpture). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(270);
  var NAVE = 3, NOOK_D = 3;
  var BAYS = [
    { u: 17, left: 'nook', right: 'nook' },
    { u: 23, left: 'nook', right: 'door', openings: { right: [{ at: 3, w: 3, h: 3.2 }] } }
  ];

  var ROOM = [23.3, 28.7, NAVE, 7];   // the colored-light room: u from, to, v from, to
  var ROOM_H = 3.7;                      // and its height

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(16.2, 29.5, -NAVE, NAVE), rect(29.5, 32.5, -2.5, 2.5)];
  BAYS.forEach(function (b) {
    if (b.left === 'nook') outline.push(rect(b.u + 1, b.u + 5, -NAVE - NOOK_D, -NAVE));
    if (b.right === 'nook') outline.push(rect(b.u + 1, b.u + 5, NAVE, NAVE + NOOK_D));
  });
  outline.push(rect(ROOM[0], ROOM[1], ROOM[2], ROOM[3]));
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: 'light-and-color',
    name: 'Light and Color',
    fox: { here: 'Don’t trust every color you see in here.', to: 'in Light and Color' },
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
      // the colored-light room's roof and walls, to the sun only: what's seen of it is unlit and casts nothing
      function shade(u0, u1, v0, v1, y0, y1) { var g = new ctx.THREE.BoxGeometry(v1 - v0, y1 - y0, u1 - u0); g.translate((v0 + v1) / 2, (y0 + y1) / 2, -(u0 + u1) / 2); ctx.kit.shade(g); }
      var a = ROOM[0] - 0.4, b = ROOM[1] + 0.4, v0 = NAVE + 0.2, v1 = ROOM[3] + 0.4, top = ROOM_H + 0.4;
      shade(a, b, v0, v1, ROOM_H + 0.05, top); shade(a, ROOM[0] - 0.05, v0, v1, 0, top); shade(ROOM[1] + 0.05, b, v0, v1, 0, top); shade(a, b, ROOM[3] + 0.05, v1, 0, top);
    }
  });
})();
