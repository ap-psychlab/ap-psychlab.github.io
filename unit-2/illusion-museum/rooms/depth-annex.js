/* Room: Depth's annex, the dome (north, beyond the Depth wing). Registers with APPSYCH_MUSEUM (format:
   registry.js). Through Depth's far doorway: a round, domed room 20 m across and 12.5 m high, lit by its one hanging lamp,
   built by the kit (kit.js, THE ROUND ROOM). In it stand the hollow dragon (exhibits/hollow-dragon.js) and the Ames window
   (exhibits/ames-window.js). Places are degrees clockwise from north, metres from its middle:
   - 180 the way in, 0 its own sealed doorway, 55 m from the rotunda's centre (the strip beyond it is kept
     clear to 67 m);
   - the nooks, on the diagonals: 45 (north-east) the statue track (Line them up: exhibits/statue-track.js), which is 10 m
     deep so its rails can run away from you (DEEP), 225 (south-west) the Shepard tables (exhibits/shepard-tables.js), the others spare;
   - 90 a blind doorway;
   - 270 plain wall, behind the window, which is watched from across the dome. The dragon stands on the centre line toward the back,
     facing the way in, its ring across the dome from it.
   Its middle is worked out from Depth's own entry (kit.annexEntry), so it follows the wing if the wing's
   bays ever change. It's clear of Depth's nooks, the stair's tower and every strip. From the Gestalt Garden its dome shows
   over the wall when the camera is high, so it isn't in the garden's unseen list. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.kit || !M.getRoom('depth')) return;
  var F = M.frame(0), RK = M.kit.ROUND, W = M.kit.WING, D2R = Math.PI / 180;
  var ID = 'depth-annex', PARENT = 'depth';
  var IN = M.kit.annexEntry({ parent: PARENT });   // Depth's doorway: start (the outer face of its back wall), w, spring, top
  var R = 10, U = IN.start + RK.LINK + R;            // its middle, 44 m out
  var DEEP = 10;   // the north-east nook's depth (the others are the kit's 3 m)
  var round = { u: U, r: R, rise: 6, nooks: [{ at: 45, depth: DEEP }, { at: 135 }, { at: 225 }, { at: 315 }], blind: [{ at: 90 }] };

  // a point from its middle: at degrees clockwise from north, r out, s to the right facing out
  function from(at, r, s) { var a = at * D2R; return F.at(U + r * Math.cos(a) - (s || 0) * Math.sin(a), r * Math.sin(a) + (s || 0) * Math.cos(a)); }
  function strip(at, r0, r1, hw) { return [from(at, r0, -hw), from(at, r1, -hw), from(at, r1, hw), from(at, r0, hw)]; }
  var circle = [];
  for (var i = 0; i < 48; i++) circle.push(from(i * 7.5, R, 0));
  var outline = [circle, strip(180, R - 0.3, R + RK.LINK, IN.w / 2)];
  round.nooks.forEach(function (n) { outline.push(strip(n.at, R - 0.3, R + (n.depth || W.NOOK_D), W.NOOK_W / 2)); });

  M.room({
    id: ID,
    name: 'Depth annex',
    fox: { here: 'Take a walk around in here. It’s not the same from everywhere.', to: 'in the dome beyond Depth' },
    sub: 'the dome beyond wing 1',
    order: 22,
    kind: 'annex',
    parent: PARENT,
    bearing: 0,
    portals: [{ to: PARENT, at: IN.start, w: IN.w, h: IN.top }],   // Depth's doorway, at the outer face of its back wall
    round: round,
    outline: outline,
    // a little to the right of the way in, clear of the dragon's ring and far enough in for the camera, 5 m behind you
    warps: [{ id: ID, name: 'Depth annex', at: [2.2, 0, -(U - 4.2)], facing: 0, stone: [3.4, 0, -(U - 3.6)] }],

    build: function (ctx) {
      ctx.kit.round();
    }
  });
})();
