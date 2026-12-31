/* Room: Wing 4, Motion (south). Registers with APPSYCH_MUSEUM (format: registry.js).
   Built with the wing kit (kit.js): the entry arch, one bay with a nook on each side, an open
   hall 12 × 12 m (walls 9 m high, a flat coffered ceiling, sconces and a hanging lamp over its
   middle), the apse and its far doorway, 38.5 m from the centre, open to the annex (rooms/motion-annex.js: the train ride). Roofed and lit by its lamps.
   Sides as you walk in (south): your left is east. Bay 1: drifting shapes (left nook, exhibits/drifting-shapes.js) and
   lights in the dark (right nook, exhibits/point-light-walker.js). The open hall: the
   zoetrope in its middle, under the lamp, with the table of its twelve pictures by the west
   wall (exhibits/zoetrope.js); the projector's screen and rack on the south wall, east of the
   apse, its stand and ring before them (exhibits/projector.js). The waterfall and its rocks against the
   east wall, north of the projector (exhibits/waterfall.js). The chasing lights hang over the hub
   side of the arch (exhibits/chasing-lights.js). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var F = M.frame(180);
  var NAVE = 3, NOOK_D = 3, HALL = { length: 12, width: 12 };
  var BAYS = [{ u: 17, left: 'nook', right: 'nook' }];
  var END = BAYS[BAYS.length - 1].u + 6;   // where the bays end and the hall begins (23)

  function rect(u0, u1, v0, v1) { return [F.at(u0, v0), F.at(u1, v0), F.at(u1, v1), F.at(u0, v1)]; }
  var outline = [rect(16.2, END, -NAVE, NAVE), rect(END, END + HALL.length + 0.5, -HALL.width / 2, HALL.width / 2),
    rect(END + HALL.length + 0.5, END + HALL.length + 3.5, -2.5, 2.5)];
  BAYS.forEach(function (b) {
    if (b.left === 'nook') outline.push(rect(b.u + 1, b.u + 5, -NAVE - NOOK_D, -NAVE));
    if (b.right === 'nook') outline.push(rect(b.u + 1, b.u + 5, NAVE, NAVE + NOOK_D));
  });
  function at(u, v) { var p = F.at(u, v); return [p[0], 0, p[1]]; }

  M.room({
    id: 'motion',
    name: 'Motion',
    fox: { here: 'Not everything that seems to move in here is moving.', to: 'in Motion' },
    sub: 'wing 4',
    order: 50,
    kind: 'wing',
    bearing: 180,
    portals: [{ to: 'hub', at: 16.2, w: 4.8, h: 8 }],   // its arch, where the drum meets the wing
    bays: BAYS,
    hall: HALL,
    outline: outline,
    // just inside the wing, on your left, as in the other wings: clear of the centre line and of the nooks' rings
    warps: [{ id: 'motion', name: 'Motion', at: at(18.8, -1.6), facing: 180, stone: at(17.7, -2.5) }],

    build: function (ctx) {
      ctx.kit.wing({ nave: { power: 6 } });   // (a short nave: a weaker lamp than the kit would give it)
    }
  });
})();
