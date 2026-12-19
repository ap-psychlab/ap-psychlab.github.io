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
 * WING KIT — ctx.kit.wing(o) builds a wing or an annex from its room entry's bays, along its
 *   frame from o.start (default 16.2, the drum's outer face) and returns where it begins and ends:
 *   { start, inner, end, hallEnd, apseEnd, door } (door: the outer face of its back wall). The same
 *   numbers come from kit.wingEnds(room, start) before anything is built, for a room's own file.
 *   The entry is an arch (o.entryW, o.entrySpring; 4.8 m and 5.6 m) or, with o.entryH, a
 *   flat-topped opening o.entryW wide (the twisting hall's 4 × 4 m mouth).
 *   The first bay may start beyond the entry wall (plain wall fills the gap: the Attention gallery).
 *   Bays: "nook" (an arched recess 4 × 3 m, 4.5 m high, for a pedestal), "wall" (plain), "door"
 *   (the wall with the bay's openings: doorways, windows, a peephole; registry.js, ROOM bays);
 *   the side room behind a door is its exhibit's to build. room.hall adds an open hall after
 *   the bays: walls 9 m high, a flat coffered ceiling under a roof slab, a sconce pair a third and two thirds along
 *   and a hanging lamp; its entry wall is cut to the nave's cross-section. Deep nooks come with
 *   the first exhibit that needs one.
 *   The apse ends in a sealed doorway, closed by a slab unless an annex names this room as its
 *   parent. Wall sconces stand on the piers between bays, and their light is registered with
 *   ctx.lamp (the engine lights the nearest few: engine/scene.js, updateLamps()).
 *
 * THE ANNEX KIT — ctx.kit.annex(o) builds an annex: a short wing that begins where its parent
 *   (ROOM parent; a section built with the wing kit) ends, down the parent's future-hallway
 *   strip. It is wing(o) with its start and entry taken from the parent: the entry wall begins
 *   at the outer face of the parent's back wall and its arch is the parent's doorway (3 m wide,
 *   springing at 2.5 m), so the passage between the two rooms is 1.3 m deep, and the annex lays
 *   the doorway's threshold (the parent's floor stops at its back wall). The parent's own kit
 *   leaves its slab and rubble out once the annex is registered (ctx.annexes): nothing in the
 *   parent's file changes. o: as for wing(), plus parentStart if the parent's build gives wing()
 *   a start of its own (Expectations: 47).
 *   Everything after the entry is the wing kit's (bays, nooks, door sides, an open hall, the apse
 *   and a sealed doorway of its own, so an annex can have an annex). Its nave is the hallway down
 *   the strip: start the first bay beyond the entry wall (plain wall fills the gap) for as long
 *   as a nook, which reaches 3.5 m out from the nave's wall on either side, wouldn't be clear of
 *   the parent's own nooks and side rooms and of the neighbouring sections' strips (the plan,
 *   Layout); nothing of it may stand in another section's strip.
 *   For the room's own file (its bays, outline, portal and warp point), before anything is built:
 *   kit.annexEntry(room, parentStart) → { start, w, spring, top }, the parent's doorway, and
 *   kit.wingEnds(room, start). rooms/depth-annex.js is the example.
 *   A parent not built with the wing kit (the garden's gate, the stair's far door) has no doorway
 *   to work out: its annex calls wing({ start, entryW, entrySpring, threshold }) itself.
 *
 * TEXTURES AND MATERIALS (kit.tex, kit.mat) — all drawn on canvases at load; Lambert only.
 *   wall (ashlar courses, 1 m), stone, stoneDark, column (columns and their fallen drums), floor (slabs, 2.25 m), nave (slabs in long
 *   strips 1.2 m wide, so the joints run the length of a nave), coffer (one coffer per UV unit),
 *   grass (instanced, colour per blade), vine, flame (unlit lamp glass), glow (additive soft
 *   glow; kit.tex.glow is its texture), warp and warpGlow (the warp stones), ring (the exhibits'
 *   floor rings; script.js pulses its opacity), pool (an additive pool of lamp light, the
 *   pedestals' faked spotlight).
 *
 * PITFALLS (from building the rooms so far)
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
 *   Walls and stone cast from both sides (shadowSide: DoubleSide; the sun leaked round
 *   thin pieces) and niche backs are 0.6 m thick; the dome and vaults cast from their front faces
 *   only, or they shadow themselves.
 *   Materials patched with onBeforeCompile that write a value per material need their own
 *   customProgramCacheKey (the mask's eye cut and the tube's grid have one). Flames and glows use
 *   toneMapped: false to keep their palette colour. A quality change recompiles materials (a
 *   short hitch).
 *   Annexes: a warp point just inside, as in the wings, puts the camera (5 m behind you) in the
 *   parent's apse with that apse's hanging lamp in its face: stand it at least 5 m in. An annex is
 *   seen from the rotunda through its parent's doorway, so it adds to the start's draw calls, and
 *   its two caster meshes (CASTERS) are drawn in every view at High like any room's.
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
  var WING = { NAVE: 3, BAY: 6, NOOK_D: 3, NOOK_W: 4, NOOK_H: 4.5, START: 16.2, ENTRY: 0.8, WALL: 0.5, APSE: 3, DOOR_W: 3, DOOR_SPRING: 2.5 };
  var PEDESTAL = { top: 1.05, back: 0.95, ring: 0.35 };   // top height; centre this far from the nook's back wall; ring this far inside the mouth

  /* A pedestal's place in a nook (NOOK FRAME, header). In an inverted room, frame is the room's
     frame before the roll (not mirrored) and roll is rollOf(room): the nook is worked out as in
     any wing and then rolled with the room. */
  function nook(frame, bay, side, roll) {
    var s = side === 'left' ? -1 : 1, uc = bay.u + WING.BAY / 2;
    var p = frame.at(uc, s * (WING.NAVE + WING.NOOK_D - PEDESTAL.back)), r = frame.at(uc, s * (WING.NAVE + PEDESTAL.ring));
    var t = frame.at(0, -s);   // out of the nook, toward the viewer (unit, on the floor)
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
    } else {                   // a segmental top would go here; not needed yet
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
      pool: new THREE.MeshBasicMaterial({ map: tex.glow, color: pal.lamp, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    Object.keys(mat).forEach(function (k) { mat[k].name = k; });
    var UNLIT = [mat.flame, mat.glow, mat.warpGlow, mat.ring, mat.pool];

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
         shadows are the same to the pixel; a wing costs 2 calls there instead of 4. And since those meshes don't
         cast, a material's casting and non-casting pieces are one mesh, not two (ownShadow(), above). */
      var _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), casterMat = {};
      function make(F) {
        var b = {
          tex: tex, mat: mat, F: F,
          metreUVs: metreUVs, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline,
          wing: function (o) { return wing(ctx, o); },
          annex: function (o) { return annex(ctx, o); },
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

    return { tex: tex, mat: mat, builder: builder, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline, metreUVs: metreUVs, wing: wing, annex: annex, nook: nook, rollOf: rollOf, roomMatrix: roomMatrix };

    /* ---------- The annex kit: a short wing beyond its parent's doorway (THE ANNEX KIT, header) ---------- */
    function annex(ctx, o) {
      o = o || {};
      var e = annexEntry(ctx.room, o.parentStart), w = { start: e.start, entryW: e.w, entrySpring: e.spring, threshold: WING.WALL };
      Object.keys(o).forEach(function (key) { if (key !== 'parentStart') w[key] = o[key]; });
      return wing(ctx, w);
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
      var hall = room.hall || null, HALL_HW = hall ? hall.width / 2 : 0, HALL_H = 9;
      var hallEnd = ends.hallEnd;
      var apseEnd = ends.apseEnd;
      var outer = naveOutline(NAVE + T, WALL_H, VAULT_R + T), TOP = WALL_H + VAULT_R + T;

      // Floors: the nave (long joints), nooks and apse (and the hall's slabs). An upright room's floors don't cast: nothing
      // is under them, and each is a draw call in the sun's shadow map on every frame (an inverted room's floor is its roof)
      var FLOOR = typeof room.inverted === 'number' ? undefined : { shadow: false };
      if (!hall) k.wbox(start, apseEnd, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
      else {
        k.wbox(start, end, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
        k.wbox(end, hallEnd, -HALL_HW, HALL_HW, -0.3, 0, mat.floor, FLOOR);
        k.wbox(hallEnd, apseEnd, -NAVE, NAVE, -0.3, 0, mat.nave, FLOOR);
      }
      // an annex's threshold (o.threshold m deep): the floor of its parent's doorway, which the parent's own floor stops short of
      if (o.threshold) k.wbox(start - o.threshold, start, -ENTRY_W / 2, ENTRY_W / 2, -0.3, 0, mat.nave, FLOOR);
      // Entry wall: the arch into the nave (its passage runs from the drum's outer face, or an annex's from its parent's back wall)
      k.panel({ across: 'v', at: start, depth: inner - start, outline: outer, holes: [o.entryH ? rectOutline(ENTRY_W, -0.02, ENTRY_TOP) : archOutline(ENTRY_W, ENTRY_SPRING)] });
      k.wbox(start, inner, -NAVE - T, -ENTRY_W / 2, 0, TOP, null);
      k.wbox(start, inner, ENTRY_W / 2, NAVE + T, 0, TOP, null);
      k.wbox(start, inner, -ENTRY_W / 2, ENTRY_W / 2, ENTRY_TOP, TOP, null);

      // Bays
      var lampsAt = [];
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
            var vb = s * (NAVE + NOOK_D);
            k.wbox(u0 + 1, u0 + 5, vi, vb, -0.3, 0, mat.floor, FLOOR);                              // nook floor
            k.wbox(u0 + 1, u0 + 5, vb, vb + s * T, 0, WALL_H, mat.wall);                             // back wall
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
      var opened = (ctx.annexes || []).length > 0;
      if (!opened) sealed(apseEnd, DOOR_W, DOOR_SPRING);
      // The apse's hanging lamp: the warm light at the far end that beckons from the hub
      hangingLamp((hallEnd + T + apseEnd) / 2, APSE_H + APSE_HW - 0.1, 2.6);

      return ends;

      /* the open hall: an entry wall round the nave's cross-section, side walls, a flat coffered
         ceiling, sconces on its side walls and a hanging lamp in the middle */
      function openHall() {
        var h0 = end + T, h1 = hallEnd, hw = HALL_HW, top = HALL_H + T;
        var naveHole = naveOutline(NAVE, WALL_H, VAULT_R);
        naveHole[0][1] = naveHole[1][1] = -0.02;
        k.panel({ across: 'v', at: end, depth: T, outline: rectOutline(2 * (hw + T), -0.05, top), holes: [naveHole] });
        k.wbox(end, h0, -hw - T, -NAVE, 0, top, null);
        k.wbox(end, h0, NAVE, hw + T, 0, top, null);
        k.wbox(end, h0, -NAVE, NAVE, WALL_H + VAULT_R - 0.15, top, null);
        [-1, 1].forEach(function (s) {
          k.wbox(end, h0, s * (NAVE - 0.6), s * NAVE, WALL_H, top, null);
          k.wbox(h0, h1, s * hw, s * (hw + T), 0, HALL_H, mat.wall);                                              // side wall
          k.wbox(h0, h1, s * (hw - 0.14), s * hw, HALL_H - 0.5, HALL_H - 0.26, mat.stoneDark, { collide: false });   // cornice
          k.wbox(h0, h1, s * (hw - 0.08), s * hw, 0, 0.3, mat.stoneDark, { collide: false });                       // plinth course
        });
        // the ceiling: coffers 2 m across, facing down into the hall
        var c = new THREE.PlaneGeometry(2 * hw, h1 - h0), uv = c.attributes.uv;
        for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * hw, uv.getY(i) * (h1 - h0) / 2);
        c.rotateX(Math.PI / 2); c.translate(0, HALL_H, -(h0 + h1) / 2);
        k.add(c, mat.coffer);
        // the roof over it: a real slab, not only a shape for the camera. The ceiling faces down and casts from its front
        // only (PITFALLS, Shadows), so without the slab the sun shines straight into an upright hall (the Motion wing's)
        k.wbox(h0, h1, -hw - T, hw + T, HALL_H, top, mat.wall);
        // light: a sconce pair a third and two thirds along, and a lamp hanging in the middle
        [h0 + (h1 - h0) / 3, h0 + 2 * (h1 - h0) / 3].forEach(function (u) { sconcePair(u, hw); });
        hangingLamp((h0 + h1) / 2, HALL_H, 5.2);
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
      function sconcePair(u, wallV) {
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
        ctx.lamp({ at: k.toWorld(0, 3.6, -u).toArray(), power: 9, range: 9 });
      }
      function hangingLamp(u, top, y) {
        var chain = new THREE.CylinderGeometry(0.015, 0.015, top - y, 4); chain.translate(0, (top + y) / 2, -u);
        k.add(chain, mat.stoneDark, { shadow: false });
        var cage = new THREE.CylinderGeometry(0.2, 0.14, 0.4, 8, 1, true); cage.translate(0, y - 0.15, -u);
        k.add(cage, mat.stoneDark, { shadow: false });
        var f = new THREE.SphereGeometry(0.13, 12, 8); f.translate(0, y - 0.18, -u);
        k.add(f, mat.flame);
        var halo = new THREE.PlaneGeometry(1.6, 1.6); halo.translate(0, y - 0.18, -u + 0.35);
        k.add(halo, mat.glow);
        ctx.lamp({ at: k.toWorld(0, y - 0.3, -u).toArray(), power: 14, range: 12 });
      }
    }
  }

  M.kit = { create: create, archOutline: archOutline, rectOutline: rectOutline, naveOutline: naveOutline, nook: nook, rollOf: rollOf, roomMatrix: roomMatrix, wingEnds: wingEnds, annexEntry: annexEntry, WING: WING, PEDESTAL: PEDESTAL };
})();
