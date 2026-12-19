/* Hall of Illusions — rooms and exhibits: window.APPSYCH_MUSEUM
 *
 * The museum grows without rebuilding what exists: every room and every exhibit is its own
 * file that registers itself here, and the engine (script.js and its parts, engine/*.js) builds
 * whatever is registered. A new one is a new file plus one <script> line in index.html, in this
 * order:
 *   ../../shared/vendor/three.min.js, registry.js, collision.js, kit.js, traveler.js, fox.js,
 *   moon.js, directory.js, dial.js, rooms/<id>.js…, exhibits/<id>.js…, engine/<part>.js… (in the order of
 *   PARTS in script.js), script.js
 * (topics.js, terms.js, ui.js and term-help.js come first: the placards' term help.)
 * (Classic scripts, not ES modules, because pages must work from file://.)
 *
 * COORDINATES — metres from the rotunda's centre: x east, y up, z south (north is −z), as in
 *   Three.js. The floor plan (Prototype v4) uses the same numbers, with its SVG y as z here.
 *   Bearings are compass degrees: 0 north, 90 east, 180 south, 270 west.
 *   A section (a wing, a diagonal space, an annex) is laid out along its bearing: u is the
 *   distance out from the centre and v is sideways, + to the right as you face outward.
 *   frame(bearing, mirrored) gives { x(u, v), z(u, v), at(u, v) → [x, z], yaw }; mirrored
 *   swaps left and right (the upside-down Expectations wing, where your left is world south).
 *
 * ROOM — APPSYCH_MUSEUM.room({ … }). Fields:
 *   id        required; lowercase-hyphenated, never changed once live (saved progress uses it)
 *   name      required; as the fox's directory shows it ("Depth")
 *   sub       optional; the directory's second line ("wing 1")
 *   order     required; its place in the directory list (lower first; hub 0, then 10, 20…)
 *   kind      required: "hub", "wing", "space" (a diagonal space: garden, gallery), "annex",
 *             "upper" (the balcony) or "passage" (the twisting hall, the stair: not in the
 *             directory and no warp point)
 *   bearing   sections: the compass bearing their u runs along; mirrored: true to swap sides
 *   inverted  optional, a number: the room is built upside down (the Expectations wing). Its
 *             build works as in any room (ctx.kit in its frame, y up from its floor), and the
 *             whole room is then rolled half a turn about its outward axis with its floor at
 *             this height (world y; 4 for Expectations). Needs mirrored: true, so that v + is
 *             still the player's right once upside down. roomFrame(id) gives its world points
 *   parent    annexes: the section whose sealed doorway (and future-hallway strip) it opens
 *             (kit.js, THE ANNEX KIT: the parent's doorway opens once the annex is registered)
 *   bays      wings and annexes with nooks: [{ u: 17, left: "nook", right: "wall" }, …], one per
 *             6 m bay from the hub outward; each side is "nook", "wall" or "door" (a wall with
 *             openings into a side room that an exhibit builds behind it). A "door" side lists
 *             its openings in the bay's openings: { right: [{ at, w, h, y, arch }, …] }: at is the
 *             opening's centre in metres from the bay's start (along u), w its width, y its sill
 *             (default 0, a doorway; above 0, a window or a peephole) and h its top; arch: true
 *             gives it a round top (its spring is then h − w / 2). Doorways get gaps in the
 *             wall's collision; windows don't.
 *             Pedestal exhibits take a "nook" by { bay, side }; bays count from 1.
 *   hall      wings, optional: { length, width }: an open hall after the last bay (the zoetrope's,
 *             the impossible triangle's), length m from the last bay's end (its entry wall
 *             included) and width m across; the apse follows it
 *   outline   required except passages (optional there: drawn on the map, under the rooms,
 *             but never listed or used for "you're in"): floor outline polygons for the directory's map,
 *             [[[x, z], [x, z], …], …]; the map draws whatever rooms are registered
 *   floor     optional, a number: the height of the room's floor (m) when it lies over another
 *             room's (the balcony, 6.4, over the rotunda): "you're in" (the directory, the rooms
 *             visited) is then the room whose floor is nearest under you
 *   warps     [{ id, name, at: [x, y, z], facing, stone }], facing in compass degrees; stone: where
 *             its glowing marker stands, [x, y, z] (default: 1.1 m to the left of at). The engine
 *             builds the stones. Every room but a passage has at least one. Warp ids are unique
 *             across the museum.
 *   start     the hub only: the id of the warp point where a visit starts
 *   moon      the hub only: [x, z], where the moon circle is set in the floor (moon.js; the engine
 *             builds it and places the shards)
 *   dial      the hub only: { at: [x, y, z], facing, ring: [x, y, z] }: the day and night dial
 *             (dial.js; engine/time.js builds it and its ring): the centre of its disc, the compass
 *             bearing it faces, and where you stand to turn it
 *   lit       optional: function (p, dir) for a room the sun's and the moon's light can reach (the
 *             rotunda, through the hole in its dome): whether light from dir (a unit
 *             THREE.Vector3 pointing toward the sun or the moon) reaches the world point p, as
 *             far as the room's own roof and walls go. The engine asks the room the Traveler is
 *             in, at night, for the glow of her cape's motif (engine/time.js); at High the shadow
 *             map is counted in as well, so lit() needn't know about columns and the like. A room
 *             without one is never lit (a roofed wing). Runs every frame at night: keep it cheap
 *   build     required: function (ctx) that adds the room to ctx.group and its collision shapes
 *             (walls, floors, columns, anything to walk on or bump into) through ctx.kit's
 *             box()/wbox() or ctx.collide (ctx: below). Colliders are made in build(), not listed
 *             in a field, so a wall's mesh and its shape come from the same numbers.
 *   portals   the opening(s) this room is entered through, so the engine can leave it undrawn
 *             while it's out of sight (engine/sight.js): [{ to: roomId, at, w, h, y }], each a
 *             rectangle across the opening in the room's own frame: at metres out along its
 *             bearing, w wide (centred on its axis), from y (0 if left out) up h. It must cover
 *             the whole opening (an arch: its width and the height of its top) and say which
 *             room is on the other side. A room names only its own way in (the hub names none:
 *             portals: []); a room on its own, reached without an opening, gives []. Left out,
 *             the room is always drawn and nothing is hidden while the camera is in it
 *   roofed, unseen   a room open to the sky (kind "space", unless roofed: true) sees other rooms'
 *             outsides over its walls, so while it's in sight every room is drawn except the
 *             ids in unseen: [roomId, …], the ones that can't be seen from anywhere in it
 *   below     optional: [[[x, z], …], …], polygons where the room reaches below the ground
 *             (the twisting hall's corners as it rolls, the upside-down wing hanging from its
 *             floor). The hub cuts them out of the ground outside, which would otherwise show
 *             inside the room. They mustn't overlap each other
 *   skips     optional: [{ at: [x, y, z], to: [x, y, z], facing, label }]: rings shown only under
 *             reduced motion, at the ends of a passage whose motion could be uncomfortable (the
 *             twisting hall): E fades you to `to`, facing `facing` (compass degrees); label is
 *             the prompt ("Fade to the far end of the hall")
 *   carry     optional: function (prev, next, m) for a passage that moves you as you walk (the
 *             twisting hall carries you round with its twist; the spiral stair's loop). prev and
 *             next are the character's position before and after a move (THREE.Vector3s). If
 *             the move is in this place and it moves you, set m (a THREE.Matrix4, rigid) and
 *             return "you" (the engine applies it to the character's position and velocity) or
 *             "all" (also the fox, its trail, the character's frame and so the camera: a jump
 *             that mustn't be seen); otherwise return false. Runs every physics step: keep it cheap
 *   up        optional: function (p, out) for a place where "down" isn't straight down (the
 *             twisting hall, the upside-down Expectations wing). p is a world point (a
 *             THREE.Vector3); if p is in this place, set out to the unit vector pointing "up"
 *             there and return true; otherwise return false and leave out alone. The engine asks
 *             each room that has one, in directory order (the first true wins); everywhere else
 *             up is straight up (+y). The character, its camera, the fox and the sky light all
 *             follow it (where "up" is straight down, placing the character rolls half a turn
 *             about its facing: engine/controller.js, placeAt()). Keep it cheap: it runs several
 *             times a frame.
 *   Room ids so far (the hub's arches and doors name them; a door stays sealed until its room is
 *   registered): hub, balcony, depth, expectations, light-and-color, motion, gestalt-garden,
 *   attention; the annex depth-annex (an annex is <its parent's id>-annex and comes 2 after its
 *   parent in the directory); passages twisting-hall and spiral-stair. Directory order: hub 0,
 *   balcony 10, spiral-stair 15, depth 20, depth-annex 22, twisting-hall 25, expectations 30, light-and-color 40, motion 50,
 *   gestalt-garden 60, attention 70 (passages aren't listed, but their up() and carry() are
 *   asked in this order too).
 *
 * EXHIBIT — APPSYCH_MUSEUM.exhibit({ … }). Every exhibit is seen the same way: step into its
 *   ring and press E; See it (the view where the illusion works), Reveal it (other views), Explain
 *   it (the placard); Back or Esc returns to the character. A puzzle is an exhibit with pieces to
 *   move (PUZZLES, below). Fields:
 *   id        required; lowercase-hyphenated, never changed once live (?exhibit= links use it)
 *   title     required; as on its placard and in the directory ("Hollow mask")
 *   room      required; a room id
 *   kind      required: "pedestal" (a small model in a nook; you jump into its own space) or
 *             "full" (built into the hall; its ring locks the camera to the eye point)
 *   slot      pedestals: { bay: 1, side: "left" }, a "nook" of its room's bays, one exhibit each.
 *             the engine builds the pedestal, the ring at the nook's mouth, a lamp over it (one of
 *             the lamps that share the four real lights) and a pool of light on the back wall
 *             (kit.js, NOOK FRAME)
 *   ring      full size: { at: [x, y, z], facing }: where the player stands (world coordinates)
 *             and the compass bearing the character turns to; the engine draws the ring
 *   build     required: function (ctx). A pedestal adds the small model on its pedestal, built
 *             with ctx.kit in the nook frame (kit.js, NOOK FRAME: y = 0 is the pedestal's top, the
 *             model faces +z, toward the player); it may animate with ctx.animate. A full-size
 *             exhibit adds its piece of the hall (ctx.kit in the room's frame) and returns its
 *             HOOKS (below)
 *   space     pedestals, required: function (sctx) that builds the illusion at full size in its
 *             own scene (SPACE CONTEXT, below), the first time the player jumps in; returns its
 *             HOOKS. While the player is inside, only that scene is drawn
 *   views     required: [{ id, label, eye, look, fov, orbit, split }, …]. The first is See it
 *             (labelled "See it"); the others are Reveal it, as buttons in this order:
 *               id, label  unique within the exhibit; the button's words ("From above")
 *               eye, look  [x, y, z]: the camera and the point it looks at. World coordinates for
 *                          a full-size exhibit (See it's eye is the ring's spot at eye height),
 *                          the space's own for a pedestal
 *               fov        vertical field of view in degrees (default 50)
 *               hfov       optional: the least horizontal field of view in degrees; a narrow
 *                          stage (a phone held upright) widens the camera to keep it
 *               orbit      optional, { pitch: [min, max] } in degrees (default [5, 80]): the player
 *                          turns the camera round look (drag, ← → ↑ ↓) and the wheel moves it in
 *                          and out; it opens at eye
 *               split      optional, [idA, idB]: two other views (neither a split) drawn side by
 *                          side, or stacked on a tall stage, each with its own camera; no eye or look
 *               alone      full size, optional: true draws only the exhibit's own pieces (its
 *                          build's group) against the dark gallery, the rest of the museum left
 *                          out (a cutaway, such as the Ames room From above); a piece of its
 *                          group marked userData.notAlone = true stays out too (a frame on the
 *                          hall's wall)
 *             Moving between views glides the camera (a cut under reduced motion). A full-size
 *             exhibit's camera takes "up" from the room at its eye (ROOM, up); in an inverted
 *             room it's that room's up, and orbit views turn in the room's own terms.
 *   placard   required: { saw, why, tryThis, goal, goalOnly }: plain text for "What you saw",
 *             "Why it happens" and "Try this" (tryThis optional); a blank line starts a new
 *             paragraph. The terms follow, each opening to its definition (term help). Puzzles:
 *             goal, "Your goal" (one or two lines on what to do and what can be moved), shown first
 *             until the puzzle is solved; goalOnly: true keeps the rest hidden until then (a puzzle
 *             whose solving is the discovery)
 *   terms     term ids from terms.js (the placard's terms); ced: CED codes
 *   hint      optional, { keys, touch }: plain text added to the hint under the stage while the
 *             exhibit is open, for its own controls ("Mask: drag it, or ← →, to turn it by
 *             hand."); keys for a keyboard and mouse, touch for touch screens
 *   keep      full size, optional: [[x, z, r], …]: circles on the floor (world coordinates) that
 *             its room's scenery leaves clear (the Gestalt Garden's grass and wild flowers stay
 *             off its exhibits' terraces and beds: rooms/gestalt-garden.js reads them)
 *   puzzle, spot, shard   puzzles only (PUZZLES, below)
 *   HOOKS     the object build (full size) or space (pedestal) returns; every field optional:
 *     update(dt, view)   each frame while the exhibit is open (view: the current view's id).
 *                        Under reduced motion nothing moves unless the player asks
 *     view(id)           the view changed (also on opening, with the first view's id)
 *     controls(el)       on opening: add the exhibit's own controls to el (an empty .row under the
 *                        views; theme classes, short sentence-case labels); el is shown if filled
 *     drag(dx, dy, view, piece, ray)   a drag on the stage in pixels: on a piece (below; ray is
 *                        a THREE.Ray from the camera through the pointer, in the scene's
 *                        coordinates, for sliding a piece along a rail), or elsewhere in a view
 *                        that doesn't orbit (piece and ray null)
 *     key(code, view, piece)   a key pressed in the exhibit (e.code), with the piece that has the
 *                        keyboard (or null); return true if it was used. With a piece, the arrow
 *                        keys come here even in an orbit view
 *     leave()            the player left the exhibit
 *     debug()            optional: a plain object describing the exhibit's state, for scripted
 *                        checks only (tools/tests/illusion-museum.py reads the garden puzzles')
 *     Puzzles also:
 *     pieces             THREE.Object3D list (or a function returning it): what the pointer can
 *                        pick (a hit on any part of one picks it) and Tab steps through, in order
 *     grab(piece, point) a pointer went down on a piece (point: the hit, a THREE.Vector3); return
 *                        false to refuse the drag
 *     drop(piece)        the drag on a piece ended (snap it into place here)
 *     focus(piece)       the keyboard moved to a piece (null: to none). Show which one has it
 *                        (a visible highlight): the engine draws nothing for it
 *     solved()           the puzzle was just solved (by ctx.solve() or, for a spot, by
 *                        the engine); not called again on later visits
 *   Test exhibits (exhibits/test.js) register only with ?dev: a pedestal exhibit and a puzzle.
 *
 * PUZZLES — optional, each gives one moon shard when solved (plan, Design, Puzzles; no hints, no
 *   "show solution"). Fields, beside an exhibit's:
 *   puzzle    true
 *   spot      full size, optional (a find-the-spot puzzle): { eye: [x, y, z], look: [x, y, z],
 *             within, angle }. Solved by the engine when the walking camera comes within `within`
 *             metres of eye (default 0.6) with look within `angle` degrees of the middle of the
 *             view (default 25). The camera is what lines up, so eye is where the camera must be,
 *             not the character. Its ring stays hidden until it's solved
 *   shard     full size: { at: [x, y, z], from: [x, y, z] }: the floor point the shard hovers
 *             over (1.25 m up, along "up" there) and where it rises from (default: at, just above
 *             the floor). A pedestal's shard rises from its model and hovers in the nook, between
 *             the ring and the pedestal (the engine)
 *   The exhibit calls ctx.solve() (sctx.solve() in a pedestal's space) when the player solves it;
 *   the shard rises (a pedestal's once the player is back in the hall; at once under reduced
 *   motion), the view bar says so, the placard shows the rest and the directory marks it with a
 *   crescent. Puzzles are mouse and touch first: pieces are picked with a ray from the pointer;
 *   the keyboard's Tab steps through them from the 3D view and the arrow keys move the one that
 *   has it (key hook), where that works (plan, Decisions).
 *
 * SPACE CONTEXT — what space(sctx) gets:
 *   sctx.THREE, sctx.pal, sctx.rng, sctx.dev   as in BUILD CONTEXT
 *   sctx.scene     the exhibit's own THREE.Scene, its background the dark gallery
 *                  (--art-gallery), no fog. None of the museum's lights are in it: add your own
 *   sctx.kit       a builder (kit.js) in the space's coordinates, for the shared textures and
 *                  materials and boxes (no collision: the player doesn't walk here)
 *   sctx.quality   "high" or "low" when built; tag pieces with userData.quality, as in rooms
 *   sctx.reduced() whether to keep still (reduced motion), asked each time
 *   sctx.solve(), sctx.isSolved()   puzzles: as in BUILD CONTEXT
 *   sctx.sampler   the colour sampler, as in BUILD CONTEXT
 *
 * BUILD CONTEXT — what build(ctx) gets:
 *   ctx.THREE   the Three.js namespace
 *   ctx.group   a THREE.Group already in the scene, named after the room or exhibit; add to it
 *   ctx.pal     the art palette as THREE.Color values (style.css's --art-* names without the
 *               prefix, in camelCase: ctx.pal.stoneDark)
 *   ctx.frame   the room's frame (COORDINATES), or frame(0) for the hub (a pedestal's build
 *               gets its room's frame too, but ctx.kit builds in the nook frame). In an inverted
 *               room ctx.kit still builds as if upright (x = v, y up from its floor, z = −u) and
 *               the roll is applied for you; world points for fields come from roomFrame(id)
 *   ctx.nook    pedestals: kit.nook()'s answer (matrix, pedestal, ring, facing, top)
 *   ctx.matrix  the frame-local to world matrix ctx.kit builds with when it isn't the frame's
 *               plain turn: a pedestal's nook frame, or anything in an inverted room (its roll)
 *   ctx.room    the room's entry (for an exhibit, the room it stands in)
 *   ctx.quality "high" or "low" when it was built. The setting can change later without a
 *               rebuild, so anything that differs by quality is tagged instead:
 *               obj.userData.quality = "high" or "low", and the engine shows it only at that
 *               quality
 *   ctx.rng     a seeded random number function (0 ≤ n < 1), the same every visit and its own
 *               to this room or exhibit (seeded from its id: seedFor())
 *   ctx.dev     true with ?dev
 *   ctx.kit     the building kit for this build (kit.js: shared textures and materials, boxes
 *               and arched walls with their collision shapes, the wing kit); the engine merges
 *               what it collected after build()
 *   ctx.collide(shape)   adds a collision shape (collision.js), in world coordinates
 *   ctx.lamp({ at: [x, y, z], color, power, range, far })   a lamp's light (world coordinates;
 *               color defaults to the palette's lamp). The room builds the lamp's fixture;
 *               the engine lights the few lamps nearest the camera with real lights. far: how
 *               far the camera can be before the lamp gives up its light (default range + 26 m;
 *               less for lamps packed close together in a small closed place, the spiral
 *               stair's, so they don't take the lights from every lamp within 30 m)
 *   ctx.animate(fn)  fn(seconds, dt) runs on each frame drawn (drifting dust); never under
 *               reduced motion, so the scene must look right without it
 *   ctx.time(fn)     fn(night, tint) runs when the museum is built and on every step of a change
 *               between day and night, with night from 0 (day) to 1 (night): for unlit pieces
 *               that should follow the light (the rotunda's shafts, dust and pools turn pale
 *               blue). tint is a THREE.Color (copy it, don't keep it): what the night's sky light
 *               is of the day's, white by day; an unlit piece's day colour times tint sits beside
 *               lit stone in shade at night as it does by day (the Faces or vase piers). Set
 *               colours and uniforms only, nothing that recompiles a shader. Lit materials need
 *               nothing: the lights themselves change (engine/scene.js, applyTime())
 *   ctx.reduced()    whether to keep still (reduced motion), asked each time: for a full-size
 *               exhibit's own moves (a piece gliding to its place); ctx.animate already stops
 *   ctx.hasRoom(id)  whether a room is registered (and has no errors): the hub seals the door
 *               to a section that isn't there yet
 *   ctx.annexes the registered annexes whose parent is this room (a wing's sealed doorway opens
 *               when it has one)
 *   ctx.aimSun(dir, target)   the hub only: the sun shines along −dir (a THREE.Vector3 pointing
 *               toward the sun) and lands on target, through the hole in the dome
 *   ctx.sampler      the colour sampler (engine/sampler.js documents it): a loupe showing the real
 *               colour of the pixel under the pointer, read from the picture on screen.
 *               .show(on, onRead), .on(), .aim([x, y, z]), .value(). Only while this exhibit is
 *               open (call it from its hooks); leaving turns it off. For the colours to mean
 *               anything, what it's pointed at must be unlit with toneMapped: false
 *               (exhibits/checker-shadow.js)
 *   ctx.solve()      puzzles: the player has solved it (a second call does nothing)
 *   ctx.isSolved()   puzzles: whether it's solved (for a piece of the hall that shows it)
 *
 * OTHER
 *   APPSYCH_MUSEUM.rooms(), .exhibits()       registered entries, in directory order
 *   APPSYCH_MUSEUM.getRoom(id), .getExhibit(id)
 *   APPSYCH_MUSEUM.frame(bearing, mirrored)   (COORDINATES)
 *   APPSYCH_MUSEUM.roomFrame(id)              a registered room's frame with .point(u, v, y) → world
 *                                               [x, y, z] (y up from its floor, allowing for an
 *                                               inverted room) and .up, its "up" ([0, ±1, 0]):
 *                                               for exhibits' rings and views in that room
 *   APPSYCH_MUSEUM.check()                    → list of problems; the engine calls it before
 *                                               building and skips any entry with an error
 *   APPSYCH_MUSEUM.rng(seed)                  a seeded random number function
 *   APPSYCH_MUSEUM.seedFor(id)                the seed of a room's or exhibit's ctx.rng: from its id,
 *                                               so a new entry never moves another's scenery
 *   Added by the other files: .collision (collision.js), .kit (kit.js), .traveler (traveler.js,
 *   the character's model), .fox (fox.js, the fox's model), .moon (moon.js, the moon shards and
 *   the moon circle), .directory (directory.js, the fox's directory: map and list) and .dial
 *   (dial.js, the day and night dial); each documents itself at its top.
 *   APPSYCH_MUSEUM.engine: the engine's parts (engine/<part>.js call .part(name, fn)) and the
 *   state they share; script.js's header says which part does what.
 */
window.APPSYCH_MUSEUM = (function () {
  'use strict';
  var rooms = [], exhibits = [], problems = [];
  var ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  var ROOM_KINDS = ['hub', 'wing', 'space', 'annex', 'upper', 'passage'];
  var EX_KINDS = ['pedestal', 'full'];
  var SLOTS = ['nook', 'wall', 'door'];

  function frame(bearing, mirrored) {
    var b = (bearing || 0) * Math.PI / 180;
    var dx = Math.sin(b), dz = -Math.cos(b);       // outward (u)
    var px = -dz, pz = dx;                          // right as you face outward (v)
    if (mirrored) { px = -px; pz = -pz; }
    return {
      bearing: bearing || 0,
      mirrored: !!mirrored,
      yaw: -b,                                      // a rotation about y that turns −z (north) to face outward
      x: function (u, v) { return dx * u + px * (v || 0); },
      z: function (u, v) { return dz * u + pz * (v || 0); },
      at: function (u, v) { return [dx * u + px * (v || 0), dz * u + pz * (v || 0)]; }
    };
  }

  // mulberry32: small, fast and the same everywhere
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* The seed for a room's or an exhibit's own random numbers (ctx.rng), from its id, so that adding a
     room or an exhibit never changes another's scenery. Until step 10d the seed was the entry's place
     in the build order, and the first new room moved the Gestalt Garden's planting and its puzzles'
     starting places (and ?dev's test exhibits had always moved the puzzles'). The entries that
     existed then keep the seeds they had (without ?dev); every later id gets a number from its name. */
  var SEEDS = { 'hub': 0, 'depth': 1, 'twisting-hall': 2, 'expectations': 3, 'gestalt-garden': 4, 'broken-square': 5, 'hollow-mask': 6,
    'ames-room': 7, 'figure-ground': 8, 'kanizsa-stones': 9, 'stone-circles': 10, 'moonflower-bed': 11, 'stepping-stones': 12 };
  function seedFor(id) {
    if (Object.prototype.hasOwnProperty.call(SEEDS, id)) return SEEDS[id];
    var h = 2166136261;   // FNV-1a
    for (var i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
    return 100 + (h >>> 0) % 1000000;
  }

  // a room's frame with its world points (an inverted room's y counts down from its floor)
  function roomFrame(id) {
    var r = getRoom(id);
    if (!r) return null;
    var f = frame(r.bearing || 0, r.mirrored), inv = typeof r.inverted === 'number';
    f.point = function (u, v, y) { var a = f.at(u, v); return [a[0], inv ? r.inverted - (y || 0) : (y || 0), a[1]]; };
    f.up = [0, inv ? -1 : 1, 0];
    f.inverted = inv ? r.inverted : null;
    return f;
  }

  function room(def) { rooms.push(def); }
  function exhibit(def) { exhibits.push(def); }

  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }
  function getRoom(id) { return rooms.filter(function (r) { return r.id === id; })[0] || null; }
  function getExhibit(id) { return exhibits.filter(function (e) { return e.id === id; })[0] || null; }
  function isPoint(p, n) { return Array.isArray(p) && p.length === n && p.every(function (v) { return typeof v === 'number' && isFinite(v); }); }

  /* Each problem: { level: "error" | "warn", where: "room depth", text }. An entry with an error
     is marked bad (def._bad) and left out of the build. */
  function check() {
    problems = [];
    function p(level, where, text, def) { problems.push({ level: level, where: where, text: text }); if (level === 'error' && def) def._bad = true; }
    var seenRoom = {}, seenWarp = {}, seenEx = {}, taken = {};
    var hubs = 0;

    rooms.forEach(function (r, i) {
      var w = 'room ' + (r.id || '#' + (i + 1));
      r._bad = false;
      if (!r.id || !ID.test(r.id)) p('error', w, 'id must be lowercase-hyphenated', r);
      else if (seenRoom[r.id]) p('error', w, 'duplicate room id', r);
      seenRoom[r.id] = true;
      if (!r.name) p('error', w, 'missing name', r);
      if (typeof r.order !== 'number') p('warn', w, 'missing order (placed first)');
      if (ROOM_KINDS.indexOf(r.kind) < 0) p('error', w, 'kind must be one of ' + ROOM_KINDS.join(', '), r);
      if (typeof r.build !== 'function') p('error', w, 'missing build()', r);
      if (r.up != null && typeof r.up !== 'function') p('error', w, 'up must be a function (p, out)', r);
      if (r.carry != null && typeof r.carry !== 'function') p('error', w, 'carry must be a function (prev, next, m)', r);
      if (r.lit != null && typeof r.lit !== 'function') p('error', w, 'lit must be a function (p, dir)', r);
      if (r.dial != null && (r.kind !== 'hub' || !isPoint(r.dial.at, 3) || !isPoint(r.dial.ring, 3) || typeof r.dial.facing !== 'number')) p('warn', w, 'dial should be { at: [x, y, z], facing, ring: [x, y, z] }, on the hub (the day and night dial)');
      if (r.inverted != null && (typeof r.inverted !== 'number' || !r.mirrored)) p('error', w, 'inverted must be the floor\'s height, with mirrored: true', r);
      if (r.floor != null && typeof r.floor !== 'number') p('error', w, 'floor must be a height in metres', r);
      if (r.hall != null && !(r.hall && r.hall.length > 0 && r.hall.width > 0)) p('error', w, 'hall must be { length, width } in metres', r);
      if (r.below != null && !(Array.isArray(r.below) && r.below.every(function (poly) { return Array.isArray(poly) && poly.length >= 3 && poly.every(function (q) { return isPoint(q, 2); }); })))
        p('error', w, 'below must be a list of polygons of [x, z] points', r);
      (r.skips || []).forEach(function (sk, si) {
        if (!sk || !isPoint(sk.at, 3) || !isPoint(sk.to, 3) || typeof sk.label !== 'string') p('error', w + ', skip ' + (si + 1), 'a skip needs at and to [x, y, z] and a label', r);
      });
      if (r.portals != null) {
        if (!Array.isArray(r.portals)) p('error', w, 'portals must be a list', r);
        else r.portals.forEach(function (po, pi) {
          var pw = w + ', portal ' + (pi + 1);
          if (!po || !(po.w > 0) || !(po.h > 0) || typeof po.at !== 'number' || (po.y != null && typeof po.y !== 'number')) p('error', pw, 'a portal needs to, at, w and h (metres; y optional)', r);
          else if (!po.to || !getRoom(po.to) || po.to === r.id) p('error', pw, 'to must name another registered room', r);
        });
      } else if (r.id) p('warn', w, 'no portals: it is always drawn, and nothing is hidden while the camera is in it (engine/sight.js)');
      if (r.unseen != null && !(Array.isArray(r.unseen) && r.unseen.every(function (id) { return typeof id === 'string'; }))) p('error', w, 'unseen must be a list of room ids', r);
      if (r.kind === 'hub') hubs++;
      if (['wing', 'space', 'annex'].indexOf(r.kind) >= 0 && typeof r.bearing !== 'number') p('error', w, 'sections need a bearing', r);
      if (r.kind === 'annex' && !r.parent) p('error', w, 'an annex needs a parent section', r);
      if (r.kind !== 'passage') {
        if (!Array.isArray(r.outline) || !r.outline.length || !r.outline.every(function (poly) { return Array.isArray(poly) && poly.length >= 3 && poly.every(function (q) { return isPoint(q, 2); }); }))
          p('warn', w, 'outline should be a list of polygons of [x, z] points (the directory map)');
        if (!Array.isArray(r.warps) || !r.warps.length) p('warn', w, 'no warp point (every room but a passage has one)');
      }
      (r.warps || []).forEach(function (wp) {
        var ww = w + ', warp ' + (wp.id || '?');
        if (!wp.id || !ID.test(wp.id)) p('error', ww, 'warp id must be lowercase-hyphenated', r);
        else if (seenWarp[wp.id]) p('error', ww, 'duplicate warp id', r);
        seenWarp[wp.id] = true;
        if (!isPoint(wp.at, 3)) p('error', ww, 'at must be [x, y, z]', r);
        if (typeof wp.facing !== 'number') p('warn', ww, 'missing facing (compass degrees)');
        if (wp.stone != null && !isPoint(wp.stone, 3)) p('warn', ww, 'stone must be [x, y, z] (default used)');
      });
      if (r.kind === 'hub' && !(r.warps || []).some(function (wp) { return wp.id === r.start; })) p('error', w, 'start must name one of its warp points', r);
      if (r.kind === 'hub' && !isPoint(r.moon, 2)) p('warn', w, 'moon should be [x, z] (the moon circle; none built)');
      (r.bays || []).forEach(function (b, bi) {
        ['left', 'right'].forEach(function (side) {
          if (SLOTS.indexOf(b[side]) < 0) p('error', w + ', bay ' + (bi + 1), side + ' must be one of ' + SLOTS.join(', '), r);
          var ops = (b.openings || {})[side];
          if (ops != null && b[side] !== 'door') p('warn', w + ', bay ' + (bi + 1), side + ' has openings but isn\'t a door (ignored)');
          if (ops != null && !(Array.isArray(ops) && ops.every(function (o) { return o && o.at > 0 && o.at < 6 && o.w > 0 && o.h > (o.y || 0); })))
            p('error', w + ', bay ' + (bi + 1), side + ' openings must be [{ at, w, h, y }] within the bay', r);
        });
      });
    });
    if (hubs !== 1) problems.push({ level: 'error', where: 'rooms', text: 'there must be exactly one hub (found ' + hubs + ')' });
    rooms.forEach(function (r) {
      if (r.kind === 'annex' && r.parent && !getRoom(r.parent)) p('error', 'room ' + r.id, 'parent ' + r.parent + ' is not a room', r);
    });

    var T = window.APPSYCH_TOPICS && window.APPSYCH_TERMS ? window.APPSYCH_TOPICS : null;   // term help needs terms.js
    function checkViews(e, w) {
      var vs = e.views;
      if (!Array.isArray(vs) || !vs.length) { p('error', w, 'views must list at least See it', e); return; }
      var ids = {};
      vs.forEach(function (v, i) {
        var vw = w + ', view ' + (v && v.id || '#' + (i + 1));
        if (!v || !v.id || ids[v.id]) { p('error', vw, 'every view needs a unique id', e); return; }
        ids[v.id] = v;
        if (!v.label) p('warn', vw, 'missing label');
        if (v.split) return;
        if (!isPoint(v.eye, 3) || !isPoint(v.look, 3)) p('error', vw, 'eye and look must be [x, y, z]', e);
      });
      if (vs[0] && vs[0].split) p('error', w, 'the first view (See it) can\'t be a split', e);
      vs.forEach(function (v) {
        if (!v || !v.split) return;
        if (!Array.isArray(v.split) || v.split.length !== 2 || !v.split.every(function (id) { return ids[id] && !ids[id].split; }))
          p('error', w + ', view ' + v.id, 'split must name two other views that aren\'t splits', e);
      });
    }
    exhibits.forEach(function (e, i) {
      var w = 'exhibit ' + (e.id || '#' + (i + 1));
      e._bad = false;
      if (!e.id || !ID.test(e.id)) p('error', w, 'id must be lowercase-hyphenated', e);
      else if (seenEx[e.id]) p('error', w, 'duplicate exhibit id', e);
      seenEx[e.id] = true;
      if (!e.title) p('error', w, 'missing title', e);
      if (EX_KINDS.indexOf(e.kind) < 0) p('error', w, 'kind must be one of ' + EX_KINDS.join(', '), e);
      if (typeof e.build !== 'function') p('error', w, 'missing build()', e);
      var r = getRoom(e.room);
      if (!r) { p('error', w, 'room ' + e.room + ' is not registered', e); return; }
      if (r._bad) p('error', w, 'its room ' + r.id + ' has an error', e);
      if (e.kind === 'pedestal') {
        var s = e.slot || {}, bay = (r.bays || [])[s.bay - 1];
        if (!bay || (s.side !== 'left' && s.side !== 'right')) p('error', w, 'slot must be { bay, side } within ' + r.id + "'s bays", e);
        else if (bay[s.side] !== 'nook') p('error', w, 'bay ' + s.bay + ' ' + s.side + ' is a ' + bay[s.side] + ', not a nook', e);
        else {
          var key = r.id + ':' + s.bay + ':' + s.side;
          if (taken[key]) p('error', w, 'nook already taken by ' + taken[key], e);
          taken[key] = e.id;
        }
        if (typeof e.space !== 'function') p('error', w, 'a pedestal needs space(sctx)', e);
      } else if (e.kind === 'full') {
        if (!e.ring || !isPoint(e.ring.at, 3)) p('error', w, 'ring.at must be [x, y, z]', e);
        else if (typeof e.ring.facing !== 'number') p('warn', w, 'ring.facing missing (compass degrees)');
      }
      checkViews(e, w);
      var pl = e.placard || {};
      if (typeof pl.saw !== 'string' || typeof pl.why !== 'string') p('warn', w, 'placard needs saw and why (text)');
      if (!Array.isArray(e.terms)) p('warn', w, 'missing terms');
      else if (T) e.terms.forEach(function (t) { if (!T.getTerm(t)) p('warn', w, 'unknown term ' + t); });
      if (!Array.isArray(e.ced) || !e.ced.length) p('warn', w, 'missing ced codes');
      if (e.hint != null && (typeof e.hint !== 'object' || ['keys', 'touch'].some(function (k) { return e.hint[k] != null && typeof e.hint[k] !== 'string'; })))
        p('warn', w, 'hint must be { keys, touch } (plain text; ignored)');
      if (e.keep != null && !(Array.isArray(e.keep) && e.keep.every(function (c) { return isPoint(c, 3); }))) p('warn', w, 'keep must be a list of [x, z, r] circles');
      if (e.puzzle != null && e.puzzle !== true) p('error', w, 'puzzle must be true or left out', e);
      if (e.puzzle) {
        if (typeof pl.goal !== 'string' || !pl.goal) {
          if (pl.goalOnly) p('error', w, 'goalOnly needs placard.goal', e);
          else if (!e.spot) p('warn', w, 'a puzzle\'s placard should have a goal');
        }
        if (e.kind === 'full') {
          if (!e.shard || !isPoint(e.shard.at, 3)) p('error', w, 'a full-size puzzle needs shard.at [x, y, z]', e);
          else if (e.shard.from != null && !isPoint(e.shard.from, 3)) p('error', w, 'shard.from must be [x, y, z]', e);
        }
        if (e.spot != null) {
          if (e.kind !== 'full') p('error', w, 'only a full-size puzzle can have a spot', e);
          else if (!isPoint(e.spot.eye, 3) || !isPoint(e.spot.look, 3)) p('error', w, 'spot needs eye and look [x, y, z]', e);
        }
      } else if (e.spot != null || e.shard != null || pl.goalOnly) p('warn', w, 'spot, shard and goalOnly need puzzle: true (ignored)');
    });
    return problems.slice();
  }

  // the engine's parts (engine/*.js) and the state they share (script.js runs them)
  var engine = { parts: {}, part: function (name, fn) { engine.parts[name] = fn; } };

  return {
    engine: engine,
    room: room,
    exhibit: exhibit,
    rooms: function () { return rooms.slice().sort(byOrder); },
    exhibits: function () {
      var order = {};
      rooms.slice().sort(byOrder).forEach(function (r, i) { order[r.id] = i; });
      return exhibits.slice().sort(function (a, b) { return (order[a.room] || 0) - (order[b.room] || 0); });
    },
    getRoom: getRoom,
    getExhibit: getExhibit,
    frame: frame,
    roomFrame: roomFrame,
    rng: rng, seedFor: seedFor,
    check: check
  };
})();
