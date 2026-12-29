/* Hall of Illusions — the building kit: APPSYCH_MUSEUM.kit
 *
 * Load after registry.js and collision.js. Shared textures and materials (made once, so every
 * room looks alike and the scene keeps few shader programs), helpers that build in a room's
 * frame and add each wall's collision shape with its mesh, and the wing kit (nave, bays, nooks,
 * apse, sealed doorway, lamps) that every wing and annex is built from.
 *
 * script.js calls kit.create(THREE, pal) once, then gives each build ctx.kit = kit.builder(ctx)
 * and calls ctx.kit.flush() after build(), which merges the build's static pieces into one mesh
 * per material (draw calls stay low however many boxes a room uses).
 *
 * FRAME-LOCAL COORDINATES — the builder works in the room's frame (registry.js, COORDINATES):
 *   x is v (sideways, + to the right facing outward), y is up, z is −u (u = distance out).
 *   The hub's frame is bearing 0, so there x, y, z are world coordinates.
 *
 * BUILDER (ctx.kit) — in the room's frame, or (a pedestal exhibit's build) the nook frame
 *   .tex, .mat                 the shared textures and materials (below)
 *   .frame(bearing)            a builder for a sub-frame turned to a compass bearing (the hub's
 *                              drum panels); .sub(matrix4) for any other sub-frame
 *   .box(x, y, z, sx, sy, sz, mat, opts)   a box centred at (x, y, z), frame-local; UVs in metres,
 *                              so textures line up across boxes. opts: collide (default true),
 *                              shadow (casts; default true), ry (turn about y, radians)
 *   .wbox(u0, u1, v0, v1, y0, y1, mat, opts)   the same box given by its u, v and y extents
 *   .panel(o)                  a wall with arched openings (ExtrudeGeometry), no collision (add
 *                              boxes): o.across ("v": the wall spans v, as an end wall; "u": it
 *                              spans u, as a side wall), o.at (its first face: u for "v" walls,
 *                              v for "u" walls), o.depth, o.outline (archOutline), o.holes, o.mat
 *   .add(geo, mat, opts)       frame-local geometry to merge (opts.shadow: casts, default true)
 *   .addWorld(geo, mat, opts)  the same for geometry already in world coordinates
 *   .object(obj)               a separate object (instanced meshes, lights) for the room's group,
 *                              as it is (world coordinates)
 *   .place(obj)                the same, but obj is moved into the builder's frame first (a model
 *                              that moves, on a pedestal: obj's own position and turn are then
 *                              in the nook frame's terms)
 *   .shade(geo)                frame-local geometry that only casts the sun's shadow and is never drawn (the
 *                              block that keeps the sun out of the spiral stair's two doors); it joins the
 *                              build's casters (PITFALLS, Shadows)
 *   .collide(shape)            a collision shape (collision.js), world coordinates
 *   .toWorld(x, y, z)          a frame-local point as a THREE.Vector3 in world coordinates
 *   .flush()                   merge and add everything (script.js calls it after build)
 *   .wing(o)                   the wing kit (below)
 *   .annex(o)                  the annex kit (below)
 *   .round()                   the round room (below)
 *   .pedestal()                a pedestal exhibit's stone pedestal with its collision shape, in
 *                              the nook frame (the exhibit's own builder: script.js calls it)
 *   .metreUVs(geo)             UVs in metres from a geometry's positions, by each face's main axis
 *   .rectOutline(w, y0, y1, x0?)   a flat-topped opening w wide centred on x0, from y0 to y1
 *   .archOutline(w, spring, r?, x0?, base?)   an opening w wide centred on x0, straight up from
 *                              base (default 2 cm below the floor) to spring, then a round top
 *                              of radius r (default w / 2): [shape points] for .panel()
 *   .naveOutline(halfW, wallH, vaultR)   a nave's cross-section: walls, then a barrel vault
 *
 * ROLLED ROOMS — kit.rollOf(room): an inverted room's roll (a THREE.Matrix4: half a turn about its
 *   outward axis, its floor raised to room.inverted; null for other rooms); kit.roomMatrix(room):
 *   the room's whole frame-local to world matrix (script.js gives it to the room's and its
 *   exhibits' builds as ctx.matrix, so ctx.kit builds as in any room and everything comes out
 *   upside down, collision shapes and lamps included).
 *
 * NOOK FRAME — kit.nook(frame, bay, side, roll) (no builder needed): where a pedestal exhibit stands in
 *   a wing's nook. frame is the room's registry frame, bay its room entry's bay ({ u }), side
 *   "left" or "right". Returns { matrix, pedestal, ring, facing, top }: matrix (a THREE.Matrix4)
 *   turns nook-frame points into world points; pedestal and ring are world [x, y, z] on the
 *   floor (the pedestal near the back of the nook, the ring just inside its mouth); facing is
 *   the compass bearing from the ring to the pedestal; top is the pedestal's height (m). In an
 *   inverted room, frame is its frame before the roll (not mirrored) and roll is rollOf(room).
 *   Nook frame: the origin is the centre of the pedestal's top, y up, +z out of the nook toward
 *   the viewer (so a model facing +z faces the player in the ring), +x to the viewer's right.
 *
 *   kit.nookOf(room, slot) gives the same for any room's slot, a bay's side or a round room's nook ({ nook: at }):
 *   what script.js calls.
 *
 * WING KIT — ctx.kit.wing(o) builds a wing or an annex from its room entry's bays, along its
 *   frame from o.start (default 16.2, the drum's outer face) and returns where it begins and ends:
 *   { start, inner, end, hallEnd, apseEnd, door } (door: the outer face of its back wall). The same
 *   numbers come from kit.wingEnds(room, start) before anything is built, for a room's own file.
 *   The entry is an arch (o.entryW, o.entrySpring; 4.8 m and 5.6 m) or, with o.entryH, a
 *   flat-topped opening o.entryW wide (the twisting hall's 4 × 4 m mouth).
 *   The first bay may start beyond the entry wall (plain wall fills the gap: the Attention gallery).
 *   Bays: "nook" (an arched recess 4 × 3 m, 4.5 m high, for a pedestal), "wall" (plain), "door"
 *   (the wall with the bay's openings: doorways, windows, a peephole; registry.js, ROOM bays);
 *   the side room behind a door is its exhibit's to build. A nook with a way through (registry.js, ROOM bays) has a doorway
 *   in its back wall and its floor runs on through it; the room beyond begins at that wall's outer face. room.hall adds an open hall after
 *   the bays: walls 9 m high (hall.height for another height), a flat coffered ceiling under a roof slab, a sconce
 *   pair a third and two thirds along and a hanging lamp; its entry wall is cut to the nave's cross-section. hall.floors: true paves
 *   its side walls and ceiling like its floor and leaves the kit's lights, cornice and plinth
 *   course out (a hall whose every face is a floor: rooms/expectations-annex.js, which lights it
 *   itself; with hall.gap: [a, b], metres from the inside of its entry wall, the kit leaves that stretch without
 *   floor, side walls or ceiling, for the room to build: the same room's middle, which turns in a round housing).
 *   The apse ends in a sealed doorway, closed by a slab unless an annex names this room as its
 *   parent. LIGHTS (ctx.lamp; engine/scene.js, LAMPS): a wing has one real light, a lamp hanging high in the
 *   middle of its nave, and another over the middle of its open hall if it has one. The wall sconces
 *   on the piers between bays and along the hall are flames and glows only, and nothing hangs in the
 *   apse. A lamp goes in the middle of the space it lights and above the view down the hall, never in
 *   front of a doorway, and few enough that at most four are ever in reach. wing()'s
 *   options change them: nave: { lamp: "bare" or "none", power, range, far }, hallLamp: { power }.
 *
 * THE ANNEX KIT — ctx.kit.annex(o) builds an annex: a short wing that begins where its parent
 *   (ROOM parent; a section built with the wing kit) ends, down the parent's future-hallway
 *   strip. It is wing(o) with its start and entry taken from the parent: the entry wall begins
 *   at the outer face of the parent's back wall and its arch is the parent's doorway (3 m wide,
 *   springing at 2.5 m), so the passage between the two rooms is 1.3 m deep. The parent's own kit
 *   leaves its slab and rubble out once the annex is registered (ctx.annexes) and lays the
 *   doorway's threshold instead (its floor otherwise stops at its back wall): nothing in the
 *   parent's file changes, and everything of the annex's lies beyond its portal, the wall's outer
 *   face. o: as for wing(), plus parentStart if the parent's build gives wing() a start of its
 *   own (Expectations: 47).
 *   Everything after the entry is the wing kit's (bays, nooks, door sides, an open hall, the apse
 *   and a sealed doorway of its own, so an annex can have an annex). Its nave is the hallway down
 *   the strip: start the first bay beyond the entry wall (plain wall fills the gap) for as long
 *   as a nook, which reaches 3.5 m out from the nave's wall on either side, wouldn't be clear of
 *   the parent's own nooks and side rooms and of the neighbouring sections' strips; nothing of it may stand in another
 *   section's strip.
 *   For the room's own file (its bays, outline, portal and warp point), before anything is built:
 *   kit.annexEntry(room, parentStart) → { start, w, spring, top }, the parent's doorway, and
 *   kit.wingEnds(room, start). rooms/light-and-color-annex.js is the example.
 *   A parent not built with the wing kit (the garden's gate, the stair's far door) has no doorway
 *   to work out: its annex calls wing({ start, entryW, entrySpring, threshold }) itself
 *   (threshold: how deep a threshold to lay before its entry wall, as such a parent lays none;
 *   its portal then belongs at the threshold's near edge).
 *
 * THE ROUND ROOM — ctx.kit.round() builds a round, domed, lamp-lit room (Depth's annex, the auditory room) from its entry's
 *   round (registry.js, ROOM): a drum with round-topped openings cut in it, a slabbed floor, eight pilasters
 *   with sconces, a whole coffered dome with a rib from each pilaster, and a hanging ring of flames.
 *   Its openings, clockwise from straight ahead (0) as you walk in:
 *     180    always the way in: a doorway through a block that starts at round.start, the outer face of the
 *            parent's back wall (3 m wide, 4 m high, as every annex's). The parent lays its own threshold
 *     0      always its own sealed doorway, through a block that ends flat at wingEnds(room).door, so an annex
 *            can open it like a wing's (then no slab and no rubble)
 *     round.nooks    [{ at, depth }]: a nook 4 m wide and 4.5 m high like a wing's, depth m deep (default 3,
 *            from the wall's face); kit.nookOf() places a pedestal in one of the usual depth
 *     round.blind    [{ at }]: a doorway closed by a slab, nothing behind it
 *   round.piers: where the pilasters stand, in the same degrees (default: eight, halfway between the eighths);
 *   round.lamp: { power, range, far }, the hanging lamp's light where the usual one doesn't suit.
 *   Everything that continues an opening starts at the opening's own flat outer face (out, from the middle).
 *   Sizes: ROUND. Lights: one real lamp, the hanging ring's; the sconces' flames are only drawn, and the room's
 *   sky light (ROOM sky) does the rest: four lights is all the engine has.
 *   Collision: one Ring for the wall (its openings' half-widths as at the wall's face), boxes along each
 *   opening's sides, and rings closing in for the dome.
 *
 * TEXTURES AND MATERIALS (kit.tex, kit.mat) — all drawn on canvases at load; Lambert only.
 *   wall (ashlar courses, 1 m), stone, stoneDark, column (columns and their fallen drums), floor (slabs, 2.25 m), nave (slabs in long
 *   strips 1.2 m wide, so the joints run the length of a nave), coffer (one coffer per UV unit),
 *   grass (instanced, colour per blade), vine, flame (unlit lamp glass), glow (additive soft
 *   glow; kit.tex.glow is its texture), warp and warpGlow (the warp stones), ring (the exhibits'
 *   floor rings; script.js pulses its opacity), nookGlow (an additive glow of lamp light painted in a
 *   pedestal's nook, which has no lamp; script.js, buildPedestal()).
 *
 * PITFALLS
 *   Merging: mergeGeometries needs identical attributes, so the builder makes every geometry
 *   non-indexed with exactly position, normal and uv first; anything with vertex colours (the
 *   twisting hall's tube, the Ames room) is its own mesh (k.object() or k.place()).
 *   Arched walls: a hole touching the outline breaks the triangulation, so outlines start 5 cm
 *   below the floor and floor-level openings 2 cm below (the open hall's entry wall cuts the
 *   nave's cross-section with its foot at −2 cm for the same reason).
 *   Shadows: every casting mesh is a draw call in the sun's shadow map on every frame, wherever you are (engine/sight.js),
 *   so a build's casting pieces are gathered into one unseen mesh for each side shadows are drawn from (CASTERS, at
 *   casts()), and what can't shadow anything doesn't cast: an upright wing's floors (wing(), FLOOR), a pedestal
 *   exhibit's pieces (script.js, build()), and anything a build passes { shadow: false }. A flat ceiling needs a roof slab over it (the
 *   open hall's): it faces down and casts from its front only.
 *   Walls and stone cast from both sides (shadowSide: DoubleSide; the sun leaks round thin pieces) and niche backs are 0.6 m
 *   thick; the dome and vaults cast from their front faces
 *   only, or they shadow themselves.
 *   Materials patched with onBeforeCompile that write a value per material need their own
 *   customProgramCacheKey (the mask's eye cut and the tube's grid have one). Flames and glows use
 *   toneMapped: false to keep their palette colour. A quality change recompiles materials (a
 *   short hitch).
 *   Annexes: a warp point just inside, as in the wings, puts the camera (5 m behind you) in the
 *   parent's apse with that apse's hanging lamp in its face: stand it at least 5 m in. An annex is
 *   seen from the rotunda through its parent's doorway, so it adds to the start's draw calls (its
 *   shadow casters add none: every room's are one mesh a side, engine/sight.js, joinCasters()).
 *   Inverted rooms: roomMatrix() is applied before anything is built, so ctx.kit, collision and
 *   lamps come out rolled; a nook is worked out before the roll (its frame not mirrored) and then
 *   rolled (nook(…, rollOf(room))), and the lean into it takes its "up" from the nook's matrix, or
 *   the camera flips half way.
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE || !M.collision) return;
  var C = M.collision;
  // the wing kit's sizes (m), shared with kit.nook
  var WING = { NAVE: 3, BAY: 6, NOOK_D: 3, NOOK_W: 4, NOOK_H: 4.5, START: 16.2, ENTRY: 0.8, WALL: 0.5, APSE: 3, DOOR_W: 3, DOOR_SPRING: 2.5, HALL_H: 9 };
  var PEDESTAL = { top: 1.05, back: 0.95, ring: 0.35 };   // top height; centre this far from the nook's back wall; ring this far inside the mouth

  // the round room's sizes (m): the wall's thickness and height, how far out its doorways' blocks reach from the wall's face,
  // a nook's walls, and the hanging lamp's height and power
  var ROUND = { T: 0.8, WALL_H: 6.5, LINK: 1, NOOK_WALL_H: 5, LAMP_Y: 7.6, LAMP: 34 };

  /* A pedestal's place in a nook (NOOK FRAME, header). In an inverted room, frame is the room's
     frame before the roll (not mirrored) and roll is rollOf(room): the nook is worked out as in
     any wing and then rolled with the room. */
  function nook(frame, bay, side, roll) {
    var s = side === 'left' ? -1 : 1, uc = bay.u + WING.BAY / 2;
    return stand(frame.at(uc, s * (WING.NAVE + WING.NOOK_D - PEDESTAL.back)), frame.at(uc, s * (WING.NAVE + PEDESTAL.ring)), frame.at(0, -s), roll);
  }
  // the same in a round room's nook (THE ROUND ROOM, header), at degrees clockwise from straight ahead
  function roundNook(frame, round, at, roll) {
    var a = at * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), n = (round.nooks || []).filter(function (x) { return x.at === at; })[0] || {};
    function out(r) { return frame.at(round.u + r * c, r * s); }
    return stand(out(round.r + (n.depth || WING.NOOK_D) - PEDESTAL.back), out(round.r + PEDESTAL.ring), frame.at(-c, -s), roll);
  }
  // where a room's slot is (registry.js, EXHIBIT slot). An inverted room's is worked out before the roll (its frame not
  // mirrored), then rolled with it
  function nookOf(room, slot) {
    var frame = M.frame(room.bearing || 0, typeof room.inverted === 'number' ? false : room.mirrored), roll = rollOf(room);
    return slot.nook != null ? roundNook(frame, room.round, slot.nook, roll) : nook(frame, room.bays[slot.bay - 1], slot.side, roll);
  }
  // p: the pedestal's place, r: the ring's, t: the way out of the nook, toward the viewer (unit, on the floor), all [x, z]
  function stand(p, r, t, roll) {
    var T = window.THREE, m = new T.Matrix4().makeBasis(new T.Vector3(t[1], 0, -t[0]), new T.Vector3(0, 1, 0), new T.Vector3(t[0], 0, t[1]));
    m.setPosition(p[0], PEDESTAL.top, p[1]);
    var ped = new T.Vector3(p[0], 0, p[1]), ring = new T.Vector3(r[0], 0, r[1]);
    if (roll) { m.premultiply(roll); ped.applyMatrix4(roll); ring.applyMatrix4(roll); }
    var f = Math.atan2(ped.x - ring.x, -(ped.z - ring.z)) * 180 / Math.PI;
    return { matrix: m, pedestal: ped.toArray(), ring: ring.toArray(), facing: (f + 360) % 360, top: PEDESTAL.top };
  }
  /* Where a section built with the wing kit begins and ends along its bearing (WING KIT, header), from its room
     entry alone, so a room's file can work out its outline and an annex its parent's doorway before anything is
     built. start: where its entry wall begins (default 16.2, the drum's outer face; whatever its build gives wing()). */
  function wingEnds(room, start) {
    if (room.round) {   // a round room: through its middle from its doorway's block to the one opposite
      var o = room.round, far = o.u + o.r;
      return { start: o.u - o.r - ROUND.LINK, inner: o.u - o.r, end: far, hallEnd: far, apseEnd: far, door: far + ROUND.LINK };
    }
    start = start == null ? WING.START : start;
    var bays = room.bays || [], inner = start + WING.ENTRY;
    var end = bays.length ? bays[bays.length - 1].u + WING.BAY : inner;
    var hallEnd = room.hall ? end + room.hall.length : end, apseEnd = hallEnd + WING.WALL + WING.APSE;
    return { start: start, inner: inner, end: end, hallEnd: hallEnd, apseEnd: apseEnd, door: apseEnd + WING.WALL };
  }
  /* An annex's way in (THE ANNEX KIT, header): its parent's sealed doorway. start is the outer face of the parent's
     back wall, where the annex's own entry wall begins; w, spring and top are the doorway's (an arch). parentStart:
     the parent's own start, if its build gives wing() one (Expectations: 47). */
  function annexEntry(room, parentStart) {
    var parent = M.getRoom(room.parent);
    return { start: wingEnds(parent || {}, parentStart).door, w: WING.DOOR_W, spring: WING.DOOR_SPRING, top: WING.DOOR_SPRING + WING.DOOR_W / 2 };
  }
  /* A round room's openings in order round it (THE ROUND ROOM, header): kind, at, w, spring, depth (a nook's), and out: how far
     from the middle its flat outer face is. opened: an annex goes through its far doorway */
  function roundOpenings(room, opened) {
    var o = room.round, Ro = o.r + ROUND.T, list = [{ kind: opened ? 'door' : 'sealed', at: 0 }, { kind: 'door', at: 180 }];
    (o.nooks || []).forEach(function (n) { list.push({ kind: 'nook', at: n.at, depth: n.depth || WING.NOOK_D }); });
    (o.blind || []).forEach(function (n) { list.push({ kind: 'blind', at: n.at }); });
    list.forEach(function (op) {
      op.w = op.kind === 'nook' ? WING.NOOK_W : WING.DOOR_W; op.spring = 2.5;
      op.out = Math.sqrt(Ro * Ro - op.w * op.w / 4);
    });
    return list.sort(function (a, b) { return a.at - b.at; });
  }
  /* An inverted room's roll (registry.js, ROOM inverted): half a turn about its outward axis,
     its floor raised to the room's inverted height; null for any other room. roomMatrix(room) is
     the whole frame-local to world matrix a build's ctx.kit uses (the roll times the frame's turn). */
  function rollOf(room) {
    if (!room || typeof room.inverted !== 'number') return null;
    var T = window.THREE, b = (room.bearing || 0) * Math.PI / 180;
    return new T.Matrix4().makeTranslation(0, room.inverted, 0).multiply(new T.Matrix4().makeRotationAxis(new T.Vector3(Math.sin(b), 0, -Math.cos(b)), Math.PI));
  }
  function roomMatrix(room) {
    var T = window.THREE, m = new T.Matrix4().makeRotationY(-(room.bearing || 0) * Math.PI / 180), r = rollOf(room);
    return r ? m.premultiply(r) : m;
  }

  /* ---------- Shapes for openings ---------- */
  // base defaults to 2 cm below the floor, so an opening at floor level never touches the wall's
  // own outline (which starts 5 cm below: naveOutline); the sliver between is under the floor
  function archOutline(w, spring, r, x0, base) {
    r = r == null ? w / 2 : r; x0 = x0 || 0; base = base == null ? -0.02 : base;
    var pts = [[x0 - w / 2, base], [x0 + w / 2, base], [x0 + w / 2, spring]];
    var n = 16, k;
    if (r >= w / 2 - 1e-6) {   // semicircle
      for (k = 1; k < n; k++) { var a = k / n * Math.PI; pts.push([x0 + Math.cos(a) * w / 2, spring + Math.sin(a) * w / 2]); }
    } else {                   // no segmental top
      pts.push([x0 + w / 2, spring + r]);
    }
    pts.push([x0 - w / 2, spring]);
    return pts;
  }
  // a flat-topped opening (a doorway, a window, a peephole) w wide centred on x0, from y0 to y1
  function rectOutline(w, y0, y1, x0) {
    x0 = x0 || 0;
    return [[x0 - w / 2, y0], [x0 + w / 2, y0], [x0 + w / 2, y1], [x0 - w / 2, y1]];
  }
  function naveOutline(halfW, wallH, vaultR) {
    var pts = [[-halfW, -0.05], [halfW, -0.05], [halfW, wallH]], n = 24;
    for (var k = 1; k < n; k++) { var a = k / n * Math.PI; pts.push([Math.cos(a) * vaultR, wallH + Math.sin(a) * vaultR]); }
    pts.push([-halfW, wallH]);
    return pts;
  }

  function create(THREE, pal) {
    var rnd = M.rng(3);
    function rr(a, b) { return a + (b - a) * rnd(); }
    function css(c) { return '#' + c.getHexString(); }

    function canvasTex(size, draw, opts) {
      var c = document.createElement('canvas');
      c.width = c.height = size;
      draw(c.getContext('2d'), size);
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      if (opts && opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
      if (opts && opts.offset) t.offset.set(opts.offset[0], opts.offset[1]);
      return t;
    }
    function speckle(g, s, n, alpha) {
      for (var i = 0; i < n; i++) {
        g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,250,240' : '120,100,80') + ',' + alpha + ')';
        g.fillRect(rnd() * s, rnd() * s, rr(1, 3), rr(1, 3));
      }
    }
    function cracks(g, s, n) {
      g.strokeStyle = 'rgba(110,90,70,.35)'; g.lineWidth = 1.5;
      for (var k = 0; k < n; k++) {
        var px = rnd() * s, py = rnd() * s;
        g.beginPath(); g.moveTo(px, py);
        for (var m = 0; m < 6; m++) { px += rr(-40, 40); py += rr(10, 50); g.lineTo(px, py); }
        g.stroke();
      }
    }
    function slab(g, x, y, w, h, base) {
      var c = base.clone().offsetHSL(0, 0, rr(-0.03, 0.03));
      g.fillStyle = css(c); g.fillRect(x + 3, y + 3, w - 6, h - 6);
    }

    var tex = {};
    // Floor: big slabs, each a slightly different tone, with a few cracks (a 9 m tile of 4 × 4)
    tex.floor = canvasTex(1024, function (g, s) {
      g.fillStyle = css(pal.grout); g.fillRect(0, 0, s, s);
      var n = 4, w = s / n;
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) slab(g, x * w, y * w, w, w, rnd() < 0.5 ? pal.floorA : pal.floorB);
      speckle(g, s, 9000, 0.12); cracks(g, s, 5);
    }, { repeat: [1 / 9, 1 / 9] });
    // Nave floor: five strips 1.2 m wide across a 6 m tile, each cut into slabs of random length,
    // so the long joints run straight down the nave (they converge with distance: Ponzo)
    tex.nave = canvasTex(1024, function (g, s) {
      g.fillStyle = css(pal.grout); g.fillRect(0, 0, s, s);
      var strips = 5, w = s / strips;
      for (var i = 0; i < strips; i++) {
        var y = -rr(0, s * 0.3);
        while (y < s) {
          var h = rr(0.23, 0.43) * s;   // 1.4 to 2.6 m
          slab(g, i * w, y, w, h, rnd() < 0.5 ? pal.floorA : pal.floorB);
          if (y < 0) slab(g, i * w, y + s, w, h, rnd() < 0.5 ? pal.floorA : pal.floorB);
          y += h;
        }
      }
      speckle(g, s, 9000, 0.12); cracks(g, s, 3);
    }, { repeat: [1 / 6, 1 / 6], offset: [0.5, 0] });
    // Walls: courses of ashlar blocks (1 m courses, 2 m blocks; a 4 m tile)
    tex.wall = canvasTex(512, function (g, s) {
      g.fillStyle = css(pal.stone); g.fillRect(0, 0, s, s);
      var rows = 4, h = s / rows;
      g.strokeStyle = 'rgba(150,125,95,.45)'; g.lineWidth = 2;
      for (var r = 0; r < rows; r++) {
        g.beginPath(); g.moveTo(0, r * h); g.lineTo(s, r * h); g.stroke();
        var off = r % 2 ? s / 4 : 0;
        for (var x = off; x < s + 1; x += s / 2) { g.beginPath(); g.moveTo(x % s, r * h); g.lineTo(x % s, r * h + h); g.stroke(); }
      }
      speckle(g, s, 5000, 0.1);
    }, { repeat: [1 / 4, 1 / 4] });
    // Coffers: one sunken square panel per tile
    tex.coffer = canvasTex(256, function (g, s) {
      g.fillStyle = css(pal.stone); g.fillRect(0, 0, s, s);
      var b = s * 0.14, b2 = s * 0.24;
      g.fillStyle = css(pal.stone.clone().lerp(pal.stoneDark, 0.55)); g.fillRect(b, b, s - 2 * b, s - 2 * b);
      g.fillStyle = css(pal.stoneDark.clone().lerp(pal.grout, 0.35)); g.fillRect(b2, b2, s - 2 * b2, s - 2 * b2);
      g.fillStyle = 'rgba(255,248,235,.35)'; g.fillRect(b, b, s - 2 * b, 6); g.fillRect(b, b, 6, s - 2 * b);
      speckle(g, s, 1500, 0.1);
    });
    // Soft round glow (light pools, lamp halos, dust)
    tex.glow = canvasTex(128, function (g, s) {
      var gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
    });
    tex.glow.wrapS = tex.glow.wrapT = THREE.ClampToEdgeWrapping;
    // The exhibits' floor ring: a soft bright band with a fainter fill inside
    tex.ring = canvasTex(256, function (g, s) {
      var gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.62, 'rgba(255,255,255,.16)');
      gr.addColorStop(0.76, 'rgba(255,255,255,1)'); gr.addColorStop(0.86, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
    });
    tex.ring.wrapS = tex.ring.wrapT = THREE.ClampToEdgeWrapping;

    var L = function (o) { return new THREE.MeshLambertMaterial(o); };
    var mat = {
      // walls cast shadows from both faces: thin pieces (niche backs, slabs) and the corners where
      // they meet leak sunlight when only back faces are drawn into the shadow map (the default)
      wall: L({ color: 0xffffff, map: tex.wall, shadowSide: THREE.DoubleSide }),
      stone: L({ color: pal.stone, shadowSide: THREE.DoubleSide }),
      stoneDark: L({ color: pal.stoneDark, shadowSide: THREE.DoubleSide }),
      column: L({ color: pal.column, shadowSide: THREE.DoubleSide }),   // columns, a little darker than the walls
      floor: L({ map: tex.floor }),
      nave: L({ map: tex.nave }),
      // the dome and vaults are single surfaces with their normals outward: casting from front
      // faces only means a sunlit inside face never shadows itself (no acne), while the sunny
      // outside still shades the inside
      coffer: L({ map: tex.coffer, side: THREE.DoubleSide, shadowSide: THREE.FrontSide }),
      grass: L({ color: 0xffffff, side: THREE.DoubleSide }),
      vine: L({ color: pal.moss }),
      flame: new THREE.MeshBasicMaterial({ color: pal.lamp, toneMapped: false }),   // shown as its palette colour
      glow: new THREE.MeshBasicMaterial({ map: tex.glow, color: pal.glow, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
      warp: L({ color: pal.warp, emissive: pal.warp.clone().multiplyScalar(0.2) }),
      warpGlow: new THREE.MeshBasicMaterial({ map: tex.glow, color: pal.warp, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
      ring: new THREE.MeshBasicMaterial({ map: tex.ring, color: pal.ring, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
      nookGlow: new THREE.MeshBasicMaterial({ map: tex.glow, color: pal.lamp, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    Object.keys(mat).forEach(function (k) { mat[k].name = k; });
    var UNLIT = [mat.flame, mat.glow, mat.warpGlow, mat.ring, mat.nookGlow];

    /* ---------- Geometry helpers ---------- */
    // UVs in metres from frame-local positions, by each face's main axis
    function metreUVs(geo) {
      var p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
      for (var i = 0; i < p.count; i++) {
        var ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i));
        else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i));
        else uv.setXY(i, p.getX(i), p.getY(i));
      }
      uv.needsUpdate = true;
      return geo;
    }
    function clean(geo) {
      if (geo.index) geo = geo.toNonIndexed();
      Object.keys(geo.attributes).forEach(function (k) { if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k); });
      if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      if (!geo.attributes.normal) geo.computeVertexNormals();
      geo.clearGroups();
      return geo;
    }
    function shapeOf(pts) {
      var s = new THREE.Shape();
      pts.forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); });
      s.closePath();
      return s;
    }
    function pathOf(pts) {
      var h = new THREE.Path();
      pts.forEach(function (p, i) { if (i) h.lineTo(p[0], p[1]); else h.moveTo(p[0], p[1]); });
      h.closePath();
      return h;
    }

    function builder(ctx) {
      var lists = new Map();   // key → { mat, own, geos, casts }
      var objects = [], shades = [];
      // a material whose mesh casts its own shadow: every one outside a room's or exhibit's build (CASTERS, below), and a cut-out
      // anywhere (its shadow has its shape). Those keep casting and non-casting pieces in separate meshes; the rest are one
      // mesh a material, since their shadows come from the unseen caster mesh, not from them
      function ownShadow(matl) { return !ctx.casters || matl.alphaTest > 0 || matl.transparent || !!matl.alphaMap; }
      function push(geo, matl, shadow) {
        var own = ownShadow(matl), key = matl.uuid + (own ? (shadow ? ':s' : ':n') : ''), e = lists.get(key);
        if (!e) { e = { mat: matl, own: own, geos: [], casts: [] }; lists.set(key, e); }
        e.geos.push(clean(geo)); e.casts.push(shadow);
      }
      function casts(matl, opts) { return !(opts && opts.shadow === false) && UNLIT.indexOf(matl) < 0; }
      /* CASTERS: every mesh that casts is a draw call in the sun's shadow map on every frame, from every room
         (engine/sight.js), so a room's or exhibit's merged meshes don't cast themselves (ctx.casters, set by
         script.js's build(); a pedestal's own space keeps Three.js's way). Instead flush() adds one unseen mesh for
         each side a shadow is drawn from (the materials' shadowSide: both for walls and stone, the front for vaults,
         the back for the rest), holding those pieces' positions only: named "caster", userData.caster, shown only
         while the shadow map is drawn (sight.js, shadowPass()). The same triangles from the same sides, so the
         shadows are the same to the pixel; a wing costs no calls of its own there: once everything is built, the rooms'
         caster meshes are joined into one a side for the whole museum (engine/sight.js, joinCasters(); an exhibit's stay its
         own). And since those meshes don't cast, a material's casting and non-casting pieces are one mesh, not two
         (ownShadow(), above). */
      var _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), casterMat = {};
      function make(F) {
        var b = {
          tex: tex, mat: mat, F: F,
          metreUVs: metreUVs, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline,
          wing: function (o) { return wing(ctx, o); },
          annex: function (o) { return annex(ctx, o); },
          round: function () { return round(ctx); },
          pedestal: function () {
            // plinth, shaft and cap, the cap's top at y = 0 (the nook frame's origin)
            var t = PEDESTAL.top;
            b.box(0, -t + 0.08, 0, 0.84, 0.16, 0.84, mat.stoneDark, { collide: false });
            b.box(0, -t + 0.16 + (t - 0.28) / 2, 0, 0.6, t - 0.28, 0.6, mat.stone, { collide: false });
            b.box(0, -0.06, 0, 0.78, 0.12, 0.78, mat.stoneDark, { collide: false });
            b.box(0, -t / 2, 0, 0.84, t, 0.84, null);
          },
          sub: function (m) { return make(F.clone().multiply(m)); },
          frame: function (bearing) { return make(F.clone().multiply(new THREE.Matrix4().makeRotationY(-bearing * Math.PI / 180))); },
          toWorld: function (x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(F); },
          add: function (geo, matl, opts) { geo.applyMatrix4(F); push(geo, matl, casts(matl, opts)); },
          addWorld: function (geo, matl, opts) { push(geo, matl, casts(matl, opts)); },
          shade: function (geo) { geo.applyMatrix4(F); shades.push(clean(geo).attributes.position); },
          object: function (o) { objects.push(o); return o; },
          place: function (o) {
            var wrap = new THREE.Group();
            wrap.matrixAutoUpdate = false; wrap.matrix.copy(F);
            wrap.add(o); objects.push(wrap); return o;
          },
          collide: function (sh) { return ctx.collide(sh); },
          box: function (x, y, z, sx, sy, sz, matl, opts) {
            opts = opts || {};
            _m.makeTranslation(x, y, z);
            if (opts.ry) _m.multiply(_r.makeRotationY(opts.ry));
            if (matl) {
              var g = new THREE.BoxGeometry(sx, sy, sz);
              g.applyMatrix4(_m); metreUVs(g);
              b.add(g, matl, opts);
            }
            if (opts.collide !== false) {
              var W = new THREE.Matrix4().multiplyMatrices(F, _m), e = W.elements;
              ctx.collide(new C.Box(new THREE.Vector3(e[12], e[13], e[14]),
                new THREE.Vector3(e[0], e[1], e[2]).normalize(), new THREE.Vector3(e[4], e[5], e[6]).normalize(), new THREE.Vector3(e[8], e[9], e[10]).normalize(),
                new THREE.Vector3(sx / 2, sy / 2, sz / 2)));
            }
          },
          wbox: function (u0, u1, v0, v1, y0, y1, matl, opts) {
            b.box((v0 + v1) / 2, (y0 + y1) / 2, -(u0 + u1) / 2, Math.abs(v1 - v0), Math.abs(y1 - y0), Math.abs(u1 - u0), matl, opts);
          },
          panel: function (o) {
            var sh = shapeOf(o.outline);
            (o.holes || []).forEach(function (h) { sh.holes.push(pathOf(h)); });
            var g = new THREE.ExtrudeGeometry(sh, { depth: o.depth, bevelEnabled: false, curveSegments: 4 });
            if (o.across === 'u') {   // shape x is u; the wall's thickness runs along v from o.at
              g.rotateY(Math.PI / 2);   // shape x → −z (u outward), thickness → +x
              g.translate(o.at, 0, 0);
            } else {                  // shape x is v; the thickness runs outward from u = o.at
              g.translate(0, 0, -(o.at + o.depth));
            }
            b.add(g, o.mat || mat.wall, o);
            return g;
          }
        };
        return b;
      }
      var root = make(ctx.matrix ? ctx.matrix.clone() : new THREE.Matrix4().makeRotationY(ctx.frame.yaw || 0));
      root.flush = function () {
        var cast = {};   // ctx.casters: the casting pieces' positions, by the side their shadow is drawn from (CASTERS, below)
        lists.forEach(function (e) {
          var g = e.geos.length === 1 ? e.geos[0] : THREE.mergeGeometries(e.geos, false);
          var mesh = new THREE.Mesh(g, e.mat);
          mesh.name = e.mat.name || '';
          mesh.castShadow = e.own && e.casts[0];
          if (!e.own && e.casts.indexOf(true) >= 0) {
            var side = e.mat.shadowSide != null ? e.mat.shadowSide : e.mat.side === THREE.FrontSide ? THREE.BackSide : e.mat.side === THREE.BackSide ? THREE.FrontSide : THREE.DoubleSide;
            var into = cast[side] || (cast[side] = []);
            if (e.casts.indexOf(false) < 0) into.push(g.attributes.position);
            else e.geos.forEach(function (piece, i) { if (e.casts[i]) into.push(piece.attributes.position); });   // only the pieces that cast
          }
          mesh.receiveShadow = UNLIT.indexOf(e.mat) < 0;
          if (e.mat.blending === THREE.AdditiveBlending) mesh.renderOrder = 2;
          ctx.group.add(mesh);
        });
        if (ctx.casters && shades.length) cast[THREE.DoubleSide] = (cast[THREE.DoubleSide] || []).concat(shades);   // pieces that only cast (shade())
        Object.keys(cast).forEach(function (side) {
          var list = cast[side], attr = list[0];
          if (list.length > 1) {
            var n = 0, o = 0;
            list.forEach(function (a) { n += a.array.length; });
            var arr = new Float32Array(n);
            list.forEach(function (a) { arr.set(a.array, o); o += a.array.length; });
            attr = new THREE.BufferAttribute(arr, 3);
          }
          var cg = new THREE.BufferGeometry();
          cg.setAttribute('position', attr);
          var cm = new THREE.Mesh(cg, casterMat[side] || (casterMat[side] = new THREE.MeshBasicMaterial({ shadowSide: +side })));
          cm.name = 'caster'; cm.castShadow = true; cm.visible = false; cm.userData.caster = true;
          ctx.group.add(cm);
        });
        objects.forEach(function (o) { ctx.group.add(o); });
        lists.clear(); objects = []; shades = [];
      };
      return root;
    }

    return { tex: tex, mat: mat, builder: builder, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline, metreUVs: metreUVs, wing: wing, annex: annex, round: round, nook: nook, nookOf: nookOf, rollOf: rollOf, roomMatrix: roomMatrix };

    /* ---------- The annex kit: a short wing beyond its parent's doorway (THE ANNEX KIT, header) ---------- */
    function annex(ctx, o) {
      o = o || {};
      var e = annexEntry(ctx.room, o.parentStart), w = { start: e.start, entryW: e.w, entrySpring: e.spring };
      Object.keys(o).forEach(function (key) { if (key !== 'parentStart') w[key] = o[key]; });
      return wing(ctx, w);
    }

    /* ---------- The round room (THE ROUND ROOM, header) ---------- */
    function round(ctx) {
      var k = ctx.kit, o = ctx.room.round, R = o.r, Ro = R + ROUND.T, H = ROUND.WALL_H, D2R = Math.PI / 180, TAU = Math.PI * 2;
      var d = k.sub(new THREE.Matrix4().makeTranslation(0, 0, -o.u));   // the room's own frame: its middle, the same way round
      var NO = { shadow: false }, UPRIGHT = typeof ctx.room.inverted === 'number' ? undefined : NO;   // as the wing kit's FLOOR
      var ops = roundOpenings(ctx.room, (ctx.annexes || []).length > 0);
      function on(a, r, y) { return [Math.sin(a) * r, y, -Math.cos(a) * r]; }   // a: radians clockwise from straight ahead

      /* The drum: one mesh. Each opening is cut with straight sides and a flat outer face (op.out from the middle), so
         what continues it (a nook, a doorway's block) meets it squarely; between openings the wall is round on both faces */
      var pos = [], nor = [], uv = [], URND = Math.round(TAU * R / 4) * 4 / TAU;   // the stone's blocks go a whole number of times round
      function quad(p, n, t) {   // p: four corners in order round the quad, n: a normal each, t: UVs each; wound to face the normals
        var ux = p[1][0] - p[0][0], uy = p[1][1] - p[0][1], uz = p[1][2] - p[0][2], vx = p[2][0] - p[0][0], vy = p[2][1] - p[0][1], vz = p[2][2] - p[0][2];
        var face = (uy * vz - uz * vy) * n[0][0] + (uz * vx - ux * vz) * n[0][1] + (ux * vy - uy * vx) * n[0][2];
        (face >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach(function (i) { pos.push(p[i][0], p[i][1], p[i][2]); nor.push(n[i][0], n[i][1], n[i][2]); uv.push(t[i][0], t[i][1]); });
      }
      function curved(a0, a1, r, y0, y1, top, sign) {   // a strip of a round face from angle a0 to a1; y0, y1: its foot at each; sign: 1 faces out
        var n0 = [Math.sin(a0) * sign, 0, -Math.cos(a0) * sign], n1 = [Math.sin(a1) * sign, 0, -Math.cos(a1) * sign];
        quad([on(a0, r, y0), on(a1, r, y1), on(a1, r, top), on(a0, r, top)], [n0, n1, n1, n0], [[a0 * URND, y0], [a1 * URND, y1], [a1 * URND, top], [a0 * URND, top]]);
      }
      ops.forEach(function (op, i) {
        var next = ops[(i + 1) % ops.length], b = op.at * D2R, hw = op.w / 2, c = Math.cos(b), s = Math.sin(b);
        // the plain wall from this opening to the next, clockwise
        var inA = b + Math.asin(hw / R), outA = b + Math.atan2(hw, op.out), nb = next.at * D2R + (i === ops.length - 1 ? TAU : 0);
        var inB = nb - Math.asin(next.w / 2 / R), outB = nb - Math.atan2(next.w / 2, next.out), n = Math.max(1, Math.ceil((inB - inA) / (3.75 * D2R)));
        for (var q = 0; q < n; q++) {
          // split where the arches spring, so its corners are the openings' own (one long edge beside two short ones lets a pixel of outside through)
          var a0 = inA + (inB - inA) * q / n, a1 = q === n - 1 ? inB : inA + (inB - inA) * (q + 1) / n;
          curved(a0, a1, R, -0.05, -0.05, op.spring, -1); curved(a0, a1, R, op.spring, op.spring, H, -1);
          curved(outA + (outB - outA) * q / n, outA + (outB - outA) * (q + 1) / n, Ro, -0.05, -0.05, H + 0.3, 1);
        }
        // the opening: the wall over its arch on both faces, the arch's underside and its two sides
        function P(x, y, u) { return [x * c + u * s, y, x * s - u * c]; }   // x across the opening, u out from the middle
        function N(x, y, u) { return P(x, y, u); }
        var xs = [];
        for (q = 0; q <= 16; q++) { var a = Math.PI - q / 16 * Math.PI; xs.push([q === 0 ? -hw : q === 16 ? hw : Math.cos(a) * hw, op.spring + Math.sin(a) * hw]); }
        for (q = 0; q < 16; q++) {
          var x0 = xs[q][0], y0 = xs[q][1], x1 = xs[q + 1][0], y1 = xs[q + 1][1], u0 = Math.sqrt(R * R - x0 * x0), u1 = Math.sqrt(R * R - x1 * x1);
          curved(b + Math.asin(x0 / R), b + Math.asin(x1 / R), R, y0, y1, H, -1);
          quad([P(x0, y0, op.out), P(x1, y1, op.out), P(x1, H + 0.3, op.out), P(x0, H + 0.3, op.out)], [N(0, 0, 1), N(0, 0, 1), N(0, 0, 1), N(0, 0, 1)], [[x0, y0], [x1, y1], [x1, H], [x0, H]]);
          var am = Math.PI - (q + 0.5) / 16 * Math.PI, nd = N(-Math.cos(am), -Math.sin(am), 0), w0 = q / 16 * Math.PI * hw, w1 = (q + 1) / 16 * Math.PI * hw;
          quad([P(x0, y0, u0), P(x1, y1, u1), P(x1, y1, op.out), P(x0, y0, op.out)], [nd, nd, nd, nd], [[w0, u0], [w1, u1], [w1, op.out], [w0, op.out]]);
        }
        [-1, 1].forEach(function (sd) {
          var ui = Math.sqrt(R * R - hw * hw), ns = N(-sd, 0, 0);
          quad([P(sd * hw, -0.05, ui), P(sd * hw, -0.05, op.out), P(sd * hw, op.spring, op.out), P(sd * hw, op.spring, ui)], [ns, ns, ns, ns], [[-ui, 0], [-op.out, 0], [-op.out, op.spring], [-ui, op.spring]]);
        });
        opening(d.frame(op.at), op, hw);
      });
      var wall = new THREE.BufferGeometry();
      wall.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wall.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); wall.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      d.add(wall, mat.wall);

      /* What stands in and behind each opening */
      function opening(f, op, hw) {
        var top = op.spring + hw, back = op.kind === 'nook' ? R + op.depth : op.kind === 'blind' ? op.out : R + ROUND.LINK;
        // its floor, 4 mm under the room's own where they meet (the room's reaches 2 cm in)
        var sh = new THREE.Shape(), q;
        for (q = 0; q <= 8; q++) { var x = -hw + q / 8 * 2 * hw, u = Math.sqrt(R * R - x * x) - 0.01; if (q) sh.lineTo(x, u); else sh.moveTo(x, u); }
        sh.lineTo(hw, back + 0.02); sh.lineTo(-hw, back + 0.02); sh.closePath();
        var g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, -0.004, 0); k.metreUVs(g);
        f.add(g, mat.floor, UPRIGHT);
        f.wbox(R - 1, back, -hw, hw, -0.3, 0, null);
        // collision: the opening's two sides and the wall over it (the round wall's own shape is one Ring, below)
        var ui = Math.sqrt(R * R - hw * hw) + 0.02;
        [-1, 1].forEach(function (s) { f.wbox(ui, back, s * hw, s * (hw + 0.6), 0, Math.max(top, ROUND.NOOK_WALL_H), null); });
        f.wbox(R - 0.05, back, -hw, hw, top, H, null);
        // the sun's shade: beside the opening the round wall curves in from what continues the opening, and where the two meet the
        // stone is thinner along the sun's way than the shadow map can tell from no stone, so an unseen block fills the corner
        [-1, 1].forEach(function (s) {
          var tall = (op.kind === 'nook' ? ROUND.NOOK_WALL_H : H - 0.4) + 0.05, block = new THREE.BoxGeometry(WING.WALL - 0.02, tall, 0.7);
          block.translate(s * (hw + 0.01 + WING.WALL / 2), tall / 2 - 0.05, -(op.out - 0.2)); f.shade(block);
        });
        if (op.kind === 'nook') {
          var T = WING.WALL, W = ROUND.NOOK_WALL_H;
          f.wbox(back, back + T, -hw - T, hw + T, -0.05, W, mat.wall);                                                    // back wall, its foot below the floor's 4 mm
          [-1, 1].forEach(function (s) { f.wbox(op.out, back, s * hw, s * (hw + T), -0.05, W, mat.wall, { collide: false }); });    // side walls
          f.wbox(op.out, back, -hw, hw, top, W, mat.stone, { collide: false });                                            // ceiling
          return;
        }
        // a doorway: a block with a flat face, so what's beyond (the parent's back wall, an annex) meets it squarely
        if (op.kind !== 'blind') f.panel({ across: 'v', at: op.out, depth: back - op.out, outline: rectOutline(2 * hw + 2.6, -0.05, H - 0.4), holes: [archOutline(op.w, op.spring)] });
        if (op.kind === 'sealed' || op.kind === 'blind') {
          f.panel({ across: 'v', at: R + 0.3, depth: 0.3, outline: archOutline(op.w + 0.02, op.spring), mat: mat.stoneDark });
          f.wbox(R + 0.2, back, -hw, hw, 0, top, null);
        }
        if (op.kind === 'sealed') {   // a little fallen rubble at its foot, as at a wing's
          var r = M.rng(91 + (ctx.room.order || 0));
          for (q = 0; q < 5; q++) { var sz = 0.25 + r() * 0.4; f.box(-hw + 0.3 + r() * (2 * hw - 0.6), sz * 0.3, -(R - 0.05 - r() * 0.6), sz, sz * 0.6, sz * (0.7 + r() * 0.5), mat.stoneDark, { ry: r() * 3 }); }
        }
      }

      // Floor: big slabs
      var fg = new THREE.CircleGeometry(R + 0.02, 96); fg.rotateX(-Math.PI / 2); d.add(k.metreUVs(fg), mat.floor, UPRIGHT);
      d.box(0, -0.15, 0, 2 * R, 0.3, 2 * R, null);

      // Pilasters between the openings (piers), a sconce on each, a cornice where the dome springs
      var piers = o.piers || [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
      piers.forEach(function (at) {
        var f = d.frame(at), y = 3.4;
        f.wbox(R - 0.18, R + 0.1, -0.45, 0.45, 0, H, mat.stone, { collide: false });
        f.wbox(R - 0.26, R + 0.1, -0.55, 0.55, 0, 0.4, mat.stoneDark, { collide: false });
        f.wbox(R - 0.26, R + 0.1, -0.55, 0.55, H - 0.75, H - 0.35, mat.stoneDark, { collide: false });
        f.wbox(R - 0.5, R - 0.18, -0.05, 0.05, y - 0.32, y - 0.24, mat.stoneDark, { collide: false });
        f.wbox(R - 0.22, R - 0.18, -0.05, 0.05, y - 0.5, y - 0.24, mat.stoneDark, { collide: false });
        var bowl = new THREE.CylinderGeometry(0.17, 0.08, 0.11, 10); bowl.translate(0, y - 0.19, -(R - 0.48)); f.add(bowl, mat.stoneDark, NO);
        var fl = new THREE.SphereGeometry(0.06, 8, 6); fl.scale(1, 1.9, 1); fl.translate(0, y - 0.05, -(R - 0.48)); f.add(fl, mat.flame);
        var halo = new THREE.PlaneGeometry(1.7, 1.7); halo.translate(0, y + 0.05, -(R - 0.2)); f.add(halo, mat.glow);
      });
      [[H - 0.12, 0.26], [H - 0.42, 0.1]].forEach(function (b) {
        var g = new THREE.TorusGeometry(R + 0.02, b[1], 8, 96); g.rotateX(Math.PI / 2); g.translate(0, b[0], 0); d.add(g, mat.stoneDark, NO);
      });

      // The dome: half an ellipsoid standing in the wall's thickness, coffered, whole, closed by a flat boss
      var DR = R + 0.3, Y0 = H - 0.1, RISE = o.rise, EL = 74 * D2R, NA = 96, NE = 14, p = [], t = [], ix = [], e, a;
      function dome(az, el, r) { return [Math.sin(az) * Math.cos(el) * (DR + r), Y0 + Math.sin(el) * (RISE + r), -Math.cos(az) * Math.cos(el) * (DR + r)]; }
      for (e = 0; e <= NE; e++) for (a = 0; a <= NA; a++) { var v = dome(a / NA * TAU, e / NE * EL, 0); p.push(v[0], v[1], v[2]); t.push(a / NA * 32, e / NE * 7); }
      for (e = 0; e < NE; e++) for (a = 0; a < NA; a++) { var i0 = e * (NA + 1) + a, i1 = i0 + NA + 1; ix.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1); }
      var dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2));
      dg.setIndex(ix); dg.computeVertexNormals();
      d.add(dg, mat.coffer);
      // the sun's shade: the dome is one thin skin, which the sun grazes through just over the cornice, so an unseen shell over
      // it does the casting, from the wall's outer face up (it closes the gap between the two as well)
      function shellAt(r, el) { return [r * Math.cos(el), Y0 + 0.2 + Math.sin(el) * (RISE + 0.6)]; }
      var sp = [new THREE.Vector2(R - 0.02, H - 0.05), new THREE.Vector2(Ro - 0.02, H - 0.05)];
      for (e = 0; e <= 10; e++) { var sv = shellAt(Ro - 0.02, e / 10 * Math.PI / 2); sp.push(new THREE.Vector2(Math.max(0, sv[0]), sv[1])); }
      d.shade(new THREE.LatheGeometry(sp, 48));
      piers.forEach(function (at) {   // a rib up from each pilaster
        var pts = [];
        for (var n = 0; n <= 14; n++) { var w = dome(at * D2R, n / 14 * EL, -0.03); pts.push(new THREE.Vector3(w[0], w[1], w[2])); }
        d.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.17, 6), mat.stoneDark, NO);
      });
      var bossR = Math.cos(EL) * DR, bossY = Y0 + Math.sin(EL) * RISE;
      var boss = new THREE.CylinderGeometry(bossR + 0.1, bossR + 0.1, 0.3, 48); boss.translate(0, bossY + 0.15, 0); d.add(boss, mat.stone);
      var rim = new THREE.TorusGeometry(bossR, 0.22, 8, 48); rim.rotateX(Math.PI / 2); rim.translate(0, bossY, 0); d.add(rim, mat.stoneDark, NO);

      // Collision: the round wall, then the dome as rings that close in (rough: they keep the camera inside)
      var mid = d.toWorld(0, 0, 0);
      k.collide(new C.Ring(mid.x, mid.z, R, ROUND.T, mid.y - 0.05, mid.y + H, ops.map(function (op) {
        return { b: (ctx.room.bearing || 0) + op.at, half: Math.asin(op.w / 2 / R) / D2R, y0: mid.y - 0.3, y1: mid.y + op.spring + op.w / 2 };
      })));
      for (e = 0; e < 5; e++) {
        var e0 = e / 5 * EL, e1 = (e + 1) / 5 * EL;
        k.collide(new C.Ring(mid.x, mid.z, Math.cos(e1) * DR - 0.15, 4, mid.y + Y0 + Math.sin(e0) * RISE, mid.y + Y0 + Math.sin(e1) * RISE, []));
      }
      d.box(0, bossY + 0.4, 0, 2 * bossR + 1, 1, 2 * bossR + 1, null);

      // The hanging lamp: a ring of flames on a chain from the boss, the room's one real light (the header says why)
      var LY = ROUND.LAMP_Y, LR = 1.1;
      var chain = new THREE.CylinderGeometry(0.03, 0.03, bossY - LY - 0.9, 6); chain.translate(0, (bossY + LY + 0.9) / 2, 0); d.add(chain, mat.stoneDark, NO);
      var hoop = new THREE.TorusGeometry(LR, 0.06, 6, 32); hoop.rotateX(Math.PI / 2); hoop.translate(0, LY, 0); d.add(hoop, mat.stoneDark, NO);
      for (a = 0; a < 8; a++) {
        var q3 = on(a / 8 * TAU, LR, LY);
        if (a % 2 === 0) { var from = new THREE.Vector3(q3[0], q3[1], q3[2]), to = new THREE.Vector3(0, LY + 0.95, 0), len = from.distanceTo(to), arm = new THREE.CylinderGeometry(0.02, 0.02, len, 4); arm.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())); arm.translate(from.x / 2, (from.y + to.y) / 2, from.z / 2); d.add(arm, mat.stoneDark, NO); }
        var cup = new THREE.CylinderGeometry(0.12, 0.06, 0.1, 8); cup.translate(q3[0], LY + 0.1, q3[2]); d.add(cup, mat.stoneDark, NO);
        var fl2 = new THREE.SphereGeometry(0.07, 8, 6); fl2.scale(1, 1.9, 1); fl2.translate(q3[0], LY + 0.24, q3[2]); d.add(fl2, mat.flame);
      }
      var lamp = o.lamp || {};
      ctx.lamp({ at: d.toWorld(0, LY, 0).toArray(), power: lamp.power || ROUND.LAMP, range: lamp.range || 2.4 * R, far: lamp.far || 2.8 * R });
      return wingEnds(ctx.room);
    }

    /* ---------- The wing kit ---------- */
    function wing(ctx, o) {
      o = o || {};
      var k = ctx.kit, room = ctx.room;
      var NAVE = WING.NAVE, BAY = WING.BAY, NOOK_D = WING.NOOK_D, NOOK_H = WING.NOOK_H, NOOK_SPRING = 2.5, WALL_H = 5, VAULT_R = 3, T = WING.WALL;
      var APSE_HW = 2.5, APSE_H = 4, DOOR_W = WING.DOOR_W, DOOR_SPRING = WING.DOOR_SPRING;
      var ENTRY_W = o.entryW || 4.8, ENTRY_SPRING = o.entrySpring || 5.6;
      // o.entryH: a flat-topped entry ENTRY_W wide and entryH high (the twisting hall's square mouth) instead of the arch
      var ENTRY_TOP = o.entryH ? o.entryH : ENTRY_SPRING + ENTRY_W / 2;
      var ends = wingEnds(room, o.start), start = ends.start, inner = ends.inner;
      var bays = room.bays || [];
      var end = ends.end;
      // an open hall after the bays (room.hall): its entry wall at end, its far wall at hallEnd
      var hall = room.hall || null, HALL_HW = hall ? hall.width / 2 : 0, HALL_H = (hall && hall.height) || WING.HALL_H;   // (hall.height: a hall of another height, the wall-walking room's square one)
      var hallEnd = ends.hallEnd;
      var apseEnd = ends.apseEnd;
      var outer = naveOutline(NAVE + T, WALL_H, VAULT_R + T), TOP = WALL_H + VAULT_R + T;

      // Floors: the nave (long joints), nooks and apse (and the hall's slabs). An upright room's floors don't cast: nothing
      // is under them, and each is a draw call in the sun's shadow map on every frame (an inverted room's floor is its roof)
      var FLOOR = typeof room.inverted === 'number' ? undefined : { shadow: false };
      if (!hall) k.wbox(start, apseEnd, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
      else {
        k.wbox(start, end, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
        hallSpans(end, hallEnd).forEach(function (sp) { k.wbox(sp[0], sp[1], -HALL_HW, HALL_HW, -0.3, 0, mat.floor, FLOOR); });
        k.wbox(hallEnd, apseEnd, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
      }
      // o.threshold (m deep): the floor of the doorway this section is entered through, for an annex whose parent wasn't built
      // with this kit and so doesn't lay it itself (below, at "opened")
      if (o.threshold) k.wbox(start - o.threshold, start, -ENTRY_W / 2, ENTRY_W / 2, -0.3, 0, mat.nave, FLOOR);
      // Entry wall: the arch into the nave (its passage runs from the drum's outer face, or an annex's from its parent's back wall)
      k.panel({ across: 'v', at: start, depth: inner - start, outline: outer, holes: [o.entryH ? rectOutline(ENTRY_W, -0.02, ENTRY_TOP) : archOutline(ENTRY_W, ENTRY_SPRING)] });
      k.wbox(start, inner, -NAVE - T, -ENTRY_W / 2, 0, TOP, null);
      k.wbox(start, inner, ENTRY_W / 2, NAVE + T, 0, TOP, null);
      k.wbox(start, inner, -ENTRY_W / 2, ENTRY_W / 2, ENTRY_TOP, TOP, null);

      // Bays
      var lampsAt = [];
      // The nave's one real light (LIGHTS, in the header): a lamp hanging under the vault's crown in the middle of the nave,
      // stronger and reaching farther the longer the nave is (Depth's 12 m: 22). o.nave changes it: { lamp: "bare" (the
      // light without the lamp) or "none", power, range, far }
      var NV = o.nave || {}, naveLen = end - inner;
      var NAVE_LAMP = { y: 6.3, power: NV.power || 10 + naveLen, range: NV.range || 9 + naveLen / 2, far: NV.far, size: 1.5, bare: NV.lamp === 'bare' };
      // the open hall's: the lamp over its middle, alone. Its reach is short, so that it's let go
      // before the next room's lamps count
      var HALL_LAMP = { power: (o.hallLamp || {}).power || 30, range: 14, far: 17, size: 1.3 };
      bays.forEach(function (bay, bi) {
        var u0 = bay.u;
        [['left', -1], ['right', 1]].forEach(function (sd) {
          var side = bay[sd[0]], s = sd[1], vi = s * NAVE, vo = s * (NAVE + T);
          var holes = [], ops = side === 'door' ? ((bay.openings || {})[sd[0]] || []) : [];
          if (side === 'nook') holes.push(archOutline(4, NOOK_SPRING, 2, u0 + 3));
          ops.forEach(function (op) {
            var y0 = op.y ? op.y : -0.02;
            holes.push(op.arch ? archOutline(op.w, op.h - op.w / 2, op.w / 2, u0 + op.at, y0) : rectOutline(op.w, y0, op.h, u0 + op.at));
          });
          k.panel({ across: 'u', at: Math.min(vi, vo), depth: T, outline: [[u0, -0.05], [u0 + BAY, -0.05], [u0 + BAY, WALL_H], [u0, WALL_H]], holes: holes });
          // collision: the piers and the wall over the nook (or the whole wall)
          if (side === 'nook') {
            k.wbox(u0, u0 + 1, vi, vo, 0, WALL_H, null); k.wbox(u0 + 5, u0 + BAY, vi, vo, 0, WALL_H, null);
            k.wbox(u0 + 1, u0 + 5, vi, vo, NOOK_H, WALL_H, null);
            var vb = s * (NAVE + NOOK_D), way = (bay.through || {})[sd[0]];
            if (way && !ctx.hasRoom(way.to)) way = null;
            k.wbox(u0 + 1, u0 + 5, vi, vb, -0.3, 0, mat.floor, FLOOR);                              // nook floor
            if (!way) k.wbox(u0 + 1, u0 + 5, vb, vb + s * T, 0, WALL_H, mat.wall);                   // back wall
            else {                                                                                   // … with the way through to a side room in it
              var w0 = u0 + 3 - way.w / 2, w1 = u0 + 3 + way.w / 2;
              k.wbox(u0 + 1, w0, vb, vb + s * T, 0, WALL_H, mat.wall); k.wbox(w1, u0 + 5, vb, vb + s * T, 0, WALL_H, mat.wall);
              k.wbox(w0, w1, vb, vb + s * T, way.h, WALL_H, mat.wall);
              k.wbox(w0, w1, vb, vb + s * T, -0.3, 0, mat.floor, FLOOR);
            }
            k.wbox(u0 + 1 - T, u0 + 1, vo, vb + s * T, 0, WALL_H, mat.wall);                         // side walls
            k.wbox(u0 + 5, u0 + 5 + T, vo, vb + s * T, 0, WALL_H, mat.wall);
            k.wbox(u0 + 1, u0 + 5, vo, vb, NOOK_H, WALL_H, mat.stone);                               // ceiling
          } else {
            // a door side: solid except its doorways (windows and peepholes are too small to matter)
            var gaps = ops.filter(function (op) { return !op.y; }).map(function (op) { return [u0 + op.at - op.w / 2, u0 + op.at + op.w / 2, op.h]; }).sort(function (x, y) { return x[0] - y[0]; });
            var from = u0;
            gaps.forEach(function (g) {
              if (g[0] > from) k.wbox(from, g[0], vi, vo, 0, WALL_H, null);
              k.wbox(g[0], g[1], vi, vo, g[2], WALL_H, null);
              from = g[1];
            });
            if (from < u0 + BAY) k.wbox(from, u0 + BAY, vi, vo, 0, WALL_H, null);
          }
        });
        // a pilaster pair and a sconce on each pier between bays (and at the first bay's start)
        lampsAt.push(u0);
      });
      lampsAt.push(end);
      // a first bay that starts beyond the entry wall (the Attention gallery's nooks sit in the middle of its short
      // nave): plain wall in between
      if (bays.length && bays[0].u > inner + 0.01) [-1, 1].forEach(function (s) { k.wbox(inner, bays[0].u, s * NAVE, s * (NAVE + T), 0, WALL_H, mat.wall); });
      lampsAt.forEach(function (u, i) {
        [-1, 1].forEach(function (s) {
          var v = s * (NAVE - 0.06);
          k.wbox(u - 0.4, u + 0.4, v - 0.06, v + 0.06, 0, WALL_H, mat.stone, { collide: false });   // pilaster
          k.wbox(u - 0.5, u + 0.5, s * (NAVE - 0.16), s * (NAVE - 0.06) + s * 0.02, WALL_H - 0.35, WALL_H, mat.stoneDark, { collide: false });   // capital
        });
        if (i > 0 && i < lampsAt.length - 1) sconcePair(u);
      });
      // a string course along both walls where the vault springs
      [-1, 1].forEach(function (s) { k.wbox(inner, end, s * (NAVE - 0.14), s * NAVE, WALL_H - 0.12, WALL_H + 0.12, mat.stoneDark, { collide: false }); });

      // Barrel vault with transverse ribs on the piers (collision: rough boxes keep the camera inside)
      vault(inner, end, VAULT_R, WALL_H, 6);
      lampsAt.forEach(function (u) { rib(u, VAULT_R, WALL_H); });
      k.wbox(inner, end, NAVE - 0.6, NAVE + T, WALL_H, TOP, null);
      k.wbox(inner, end, -NAVE - T, -NAVE + 0.6, WALL_H, TOP, null);
      k.wbox(inner, end, -NAVE - T, NAVE + T, WALL_H + VAULT_R - 0.6, TOP, null);

      if (hall) openHall();
      // End wall with the apse opening (the nave's, or the hall's far wall)
      var endOuter = hall ? rectOutline(2 * (HALL_HW + T), -0.05, HALL_H + T) : outer, endHW = hall ? HALL_HW + T : NAVE + T, endTop = hall ? HALL_H + T : TOP;
      k.panel({ across: 'v', at: hallEnd, depth: T, outline: endOuter, holes: [archOutline(APSE_HW * 2, APSE_H)] });
      k.wbox(hallEnd, hallEnd + T, -endHW, -APSE_HW, 0, endTop, null);
      k.wbox(hallEnd, hallEnd + T, APSE_HW, endHW, 0, endTop, null);
      k.wbox(hallEnd, hallEnd + T, -APSE_HW, APSE_HW, APSE_H + APSE_HW, endTop, null);
      // Apse: side walls, a small vault, the back wall with the doorway
      [-1, 1].forEach(function (s) { k.wbox(hallEnd + T, apseEnd, s * APSE_HW, s * (APSE_HW + T), 0, APSE_H, mat.wall); });
      vault(hallEnd + T, apseEnd, APSE_HW, APSE_H, 3);
      k.wbox(hallEnd + T, apseEnd, -APSE_HW - T, APSE_HW + T, APSE_H + APSE_HW - 0.4, APSE_H + APSE_HW + T, null);
      var backOuter = naveOutline(APSE_HW + T, APSE_H, APSE_HW + T);
      k.panel({ across: 'v', at: apseEnd, depth: T, outline: backOuter, holes: [archOutline(DOOR_W, DOOR_SPRING)] });
      k.wbox(apseEnd, apseEnd + T, -APSE_HW - T, -DOOR_W / 2, 0, APSE_H + APSE_HW + T, null);
      k.wbox(apseEnd, apseEnd + T, DOOR_W / 2, APSE_HW + T, 0, APSE_H + APSE_HW + T, null);
      k.wbox(apseEnd, apseEnd + T, -DOOR_W / 2, DOOR_W / 2, DOOR_SPRING + DOOR_W / 2, APSE_H + APSE_HW + T, null);
      // opened by an annex: no slab, and the doorway's threshold (the floor stops at the back wall's inner face). The
      // threshold is this room's, not the annex's: it lies on this side of the annex's portal (the wall's outer face), so
      // it's drawn whenever the doorway's floor is in view from here, even if the portal isn't quite
      var opened = (ctx.annexes || []).length > 0;
      if (!opened) sealed(apseEnd, DOOR_W, DOOR_SPRING);
      else k.wbox(apseEnd, apseEnd + T, -DOOR_W / 2, DOOR_W / 2, -0.3, 0, mat.nave, FLOOR);
      // The nave's lamp: high in the middle, where it lights the whole nave and is out of the view down it and through the
      // far doorway.
      if (NV.lamp !== 'none') hangingLamp((inner + end) / 2, WALL_H + VAULT_R - 0.14, NAVE_LAMP.y, NAVE_LAMP);

      return ends;

      // hall.gap (a hall with floors: true): [a, b], a stretch of the hall, in metres from the inside of its entry wall, that the
      // kit leaves without floor, side walls or ceiling, for the room to build itself (the wall-walking hall's middle,
      // which turns in a round housing): a stretch of the hall's length as the pieces either side of the gap
      function hallSpans(u0, u1) {
        var g = hall && hall.floors && hall.gap, a = end + T;
        return g ? [[u0, a + g[0]], [a + g[1], u1]] : [[u0, u1]];
      }
      /* the open hall: an entry wall round the nave's cross-section, side walls, a flat coffered
         ceiling, sconces on its side walls and a hanging lamp in the middle. With hall.floors (the
         wall-walking room, where every face is a floor): the side walls and the ceiling are lined
         with the floor's slabs instead, with no cornice, plinth course or lights of the kit's */
      function openHall() {
        var h0 = end + T, h1 = hallEnd, hw = HALL_HW, top = HALL_H + T, PAVED = !!hall.floors, LINING = 0.12;
        var naveHole = naveOutline(NAVE, WALL_H, VAULT_R);
        naveHole[0][1] = naveHole[1][1] = -0.02;
        k.panel({ across: 'v', at: end, depth: T, outline: rectOutline(2 * (hw + T), -0.05, top), holes: [naveHole] });
        k.wbox(end, h0, -hw - T, -NAVE, 0, top, null);
        k.wbox(end, h0, NAVE, hw + T, 0, top, null);
        k.wbox(end, h0, -NAVE, NAVE, WALL_H + VAULT_R - 0.15, top, null);
        [-1, 1].forEach(function (s) {
          k.wbox(end, h0, s * (NAVE - 0.6), s * NAVE, WALL_H, top, null);
          if (PAVED) {   // the side wall lined with the floor's slabs (LINING thick, in front of the wall's own stone)
            hallSpans(h0, h1).forEach(function (sp) {
              k.wbox(sp[0], sp[1], s * hw, s * (hw + T), 0, HALL_H, null);
              k.wbox(sp[0], sp[1], s * hw, s * (hw + LINING), 0, HALL_H, mat.floor, { collide: false, shadow: false });
              k.wbox(sp[0], sp[1], s * (hw + LINING), s * (hw + T), 0, HALL_H, mat.wall, { collide: false });
            });
            return;
          }
          k.wbox(h0, h1, s * hw, s * (hw + T), 0, HALL_H, mat.wall);                                              // side wall
          k.wbox(h0, h1, s * (hw - 0.14), s * hw, HALL_H - 0.5, HALL_H - 0.26, mat.stoneDark, { collide: false });   // cornice
          k.wbox(h0, h1, s * (hw - 0.08), s * hw, 0, 0.3, mat.stoneDark, { collide: false });                       // plinth course
        });
        if (PAVED) {
          // the ceiling is a floor too: the same slabs under the roof slab, and no lights (the room's file adds its own)
          hallSpans(h0, h1).forEach(function (sp) {
            k.wbox(sp[0], sp[1], -hw, hw, HALL_H, HALL_H + LINING, mat.floor, { collide: false, shadow: false });
            k.wbox(sp[0], sp[1], -hw - T, hw + T, HALL_H, top, null);
            k.wbox(sp[0], sp[1], -hw - T, hw + T, HALL_H + LINING, top, mat.wall, { collide: false });
          });
          return;
        }
        // the ceiling: coffers 2 m across, facing down into the hall
        var c = new THREE.PlaneGeometry(2 * hw, h1 - h0), uv = c.attributes.uv;
        for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * hw, uv.getY(i) * (h1 - h0) / 2);
        // (3 cm under the roof slab's own underside: in the same plane the two would flicker through each other)
        c.rotateX(Math.PI / 2); c.translate(0, HALL_H - 0.03, -(h0 + h1) / 2);
        k.add(c, mat.coffer);
        // the roof over it: a real slab, not only a shape for the camera. The ceiling faces down and casts from its front
        // only (PITFALLS, Shadows), so without the slab the sun shines straight into an upright hall (the Motion wing's)
        k.wbox(h0, h1, -hw - T, hw + T, HALL_H, top, mat.wall);
        // light: a lamp hanging in the middle; the sconce pairs a third and two thirds along are flames and glows only
        [h0 + (h1 - h0) / 3, h0 + 2 * (h1 - h0) / 3].forEach(function (u) { sconcePair(u, hw); });
        hangingLamp((h0 + h1) / 2, HALL_H, 5.2, HALL_LAMP);
      }

      /* pieces */
      function vault(u0, u1, r, y, coffersAcross) {
        var len = u1 - u0, g = new THREE.CylinderGeometry(r, r, len, 24, 1, true, Math.PI / 2, Math.PI);
        var uv = g.attributes.uv, along = Math.max(1, Math.round(len / (Math.PI * r / coffersAcross)));
        for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * coffersAcross, uv.getY(i) * along);
        g.rotateX(Math.PI / 2); g.translate(0, y, -(u0 + u1) / 2);
        k.add(g, mat.coffer);
      }
      function rib(u, r, y) {
        var g = new THREE.TorusGeometry(r - 0.02, 0.16, 6, 24, Math.PI);
        g.translate(0, y, -u);
        k.add(g, mat.stoneDark, { shadow: false });
      }
      function sealed(u, w, spring) {
        // a slab set into the doorway, and a little fallen rubble at its foot
        k.panel({ across: 'v', at: u + 0.12, depth: 0.26, outline: archOutline(w + 0.02, spring), mat: mat.stoneDark });
        k.wbox(u, u + T, -w / 2, w / 2, 0, spring + w / 2, null);
        var r = M.rng(91 + (room.order || 0));
        for (var i = 0; i < 5; i++) {
          var sz = 0.25 + r() * 0.4;
          k.box(-w / 2 + 0.3 + r() * (w - 0.6), sz * 0.3, -(u - 0.25 - r() * 0.6), sz, sz * 0.6, sz * (0.7 + r() * 0.5), mat.stoneDark, { ry: r() * 3 });
        }
      }
      function sconcePair(u, wallV) {   // its brackets, flames and glows: no real light of its own (LIGHTS, in the header)
        var W = wallV || NAVE, P = wallV ? 0 : 0.12;   // the wall's face (the nave's, or the open hall's) and the pilaster's depth on it
        [-1, 1].forEach(function (s) {
          var y = 3.1, vb = s * (W - 0.3);
          // a bracket out from the pilaster, a shallow bowl on it and the flame
          k.wbox(u - 0.05, u + 0.05, s * (W - P), s * (W - 0.32), y - 0.32, y - 0.24, mat.stoneDark, { collide: false });
          k.wbox(u - 0.05, u + 0.05, s * (W - P), s * (W - P - 0.04), y - 0.5, y - 0.24, mat.stoneDark, { collide: false });
          var bowl = new THREE.CylinderGeometry(0.15, 0.07, 0.1, 10); bowl.translate(vb, y - 0.19, -u);
          k.add(bowl, mat.stoneDark, { shadow: false });
          var f = new THREE.SphereGeometry(0.05, 8, 6); f.scale(1, 1.9, 1); f.translate(vb, y - 0.06, -u);
          k.add(f, mat.flame);
          var halo = new THREE.PlaneGeometry(1.5, 1.5); halo.rotateY(-s * Math.PI / 2); halo.translate(s * (W - (wallV ? 0.02 : 0.135)), y + 0.05, -u);
          k.add(halo, mat.glow);
        });
      }
      // light: { power, range, far, size, bare }: its real light (ctx.lamp), how big the lamp is, and bare: true for the
      // light alone, with no lamp to see (Expectations' nave, where a lamp would hang in the painted rings)
      function hangingLamp(u, top, y, light) {
        var z = light.size || 1;
        ctx.lamp({ at: k.toWorld(0, y - 0.3 * z, -u).toArray(), power: light.power, range: light.range, far: light.far });
        if (light.bare) return;
        var chain = new THREE.CylinderGeometry(0.015 * z, 0.015 * z, top - y, 4); chain.translate(0, (top + y) / 2, -u);
        k.add(chain, mat.stoneDark, { shadow: false });
        var cage = new THREE.CylinderGeometry(0.2 * z, 0.14 * z, 0.4 * z, 8, 1, true); cage.translate(0, y - 0.15 * z, -u);
        k.add(cage, mat.stoneDark, { shadow: false });
        var f = new THREE.SphereGeometry(0.13 * z, 12, 8); f.translate(0, y - 0.18 * z, -u);
        k.add(f, mat.flame);
        [1, -1].forEach(function (sd) {   // a glow facing each way along the hall
          var halo = new THREE.PlaneGeometry(1.6 * z, 1.6 * z); if (sd < 0) halo.rotateY(Math.PI); halo.translate(0, y - 0.18 * z, -u + sd * 0.35 * z);
          k.add(halo, mat.glow);
        });
      }
    }
  }

  M.kit = { create: create, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline, nook: nook, nookOf: nookOf, rollOf: rollOf, roomMatrix: roomMatrix, wingEnds: wingEnds, annexEntry: annexEntry, roundOpenings: roundOpenings, WING: WING, PEDESTAL: PEDESTAL, ROUND: ROUND };
})();
