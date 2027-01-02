/* Hall of Illusions — rooms and exhibits: window.APPSYCH_MUSEUM
 *
 * The museum grows without rebuilding what exists: every room and every exhibit is its own
 * file that registers itself here, and the engine (script.js and its parts, engine/*.js) builds
 * whatever is registered. A new one is a new file plus one <script> line in index.html, in this
 * order:
 *   ../../shared/vendor/three.min.js, registry.js, collision.js, kit.js, paint.js, traveler.js, fox.js,
 *   moon.js, directory.js, dial.js, lift.js, paths.js, player.js, track-stone.js, rooms/<id>.js…, exhibits/<id>.js…, engine/<part>.js… (in the order of
 *   PARTS in script.js), script.js
 * (topics.js, terms.js, ui.js and term-help.js come first: the placards' term help.)
 * (Classic scripts, not ES modules, because pages must work from file://.)
 *
 * COORDINATES — metres from the rotunda's centre: x east, y up, z south (north is −z), as in
 *   Three.js.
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
 *   label     optional; a shorter name for the directory's map, where the whole one wouldn't fit ("deck")
 *   fox       what the fox says about it (engine/companion.js, says()): { here, to }: here, a short line for
 *             when she's in it ("This whole wing is upside down."), or a function that gives one; to, where it is, to follow "a puzzle you
 *             haven't solved" ("in the dome beyond Depth"; a room with exhibits needs one)
 *   air       optional, 0 to 1: how much of the outdoors is heard in it (engine/sound.js): wind, birds, crickets.
 *             0 (a closed room) if left out
 *   soft      optional, for her footsteps: true, soft ground underfoot (grass, gravel), or function (x, z) → whether it's soft
 *             at that place, for a room with both; stone if left out
 *   order     required; its place in the directory list (lower first; hub 0, then 10, 20…)
 *   kind      required: "hub", "wing", "space" (a diagonal space: garden, gallery), "annex",
 *             "upper" (the balcony), "passage" (the twisting hall, the stair: not in the
 *             directory and no warp point) or "side" (a side room, entered from its parent only: the painted
 *             hall. It has no warp point and no line of its own in the directory: its floor is drawn as part of
 *             its parent's, and its exhibits are listed there)
 *   bearing   sections: the compass bearing their u runs along; mirrored: true to swap sides
 *   inverted  optional, a number: the room is built upside down (the Expectations wing). Its
 *             build works as in any room (ctx.kit in its frame, y up from its floor), and the
 *             whole room is then rolled half a turn about its outward axis with its floor at
 *             this height (world y; 4 for Expectations). Needs mirrored: true, so that v + is
 *             still the player's right once upside down. roomFrame(id) gives its world points
 *   parent    annexes: the section whose sealed doorway (and future-hallway strip) it opens
 *             (kit.js, THE ANNEX KIT: the parent's doorway opens once the annex is registered). Side rooms: the
 *             room it is entered from
 *   bays      wings and annexes with nooks: [{ u: 17, left: "nook", right: "wall" }, …], one per
 *             6 m bay from the hub outward; each side is "nook", "wall" or "door" (a wall with
 *             openings into a side room that an exhibit builds behind it). A "door" side lists
 *             its openings in the bay's openings: { right: [{ at, w, h, y, arch }, …] }: at is the
 *             opening's centre in metres from the bay's start (along u), w its width, y its sill
 *             (default 0, a doorway; above 0, a window or a peephole) and h its top; arch: true
 *             gives it a round top (its spring is then h − w / 2). Doorways get gaps in the
 *             wall's collision; windows don't.
 *             A nook can be the way into a side room: the bay's through: { left: { to: roomId, w, h } } cuts a
 *             flat-topped doorway w wide and h high in the middle of the nook's back wall, once that room is registered
 *             Pedestal exhibits take a "nook" by { bay, side }; bays count from 1.
 *   hall      wings and annexes, optional: { length, width, height, floors }: an open hall after the last
 *             bay (the waterfall's, the impossible triangle's), length m from the last bay's end
 *             (its entry wall included), width m across and height m high (9 if left out); the apse
 *             follows it. floors: true paves its side walls and ceiling like its floor and leaves the
 *             kit's lights out (the wall-walking room: kit.js, WING KIT); with it, gap: [a, b] leaves a
 *             stretch of the hall (metres from the inside of its entry wall) for the room to build itself
 *   round     instead of bays: { u, r, rise, nooks: [{ at, depth }, …], blind: [{ at }, …], piers, lamp }: a round,
 *             domed room (kit.js, THE ROUND ROOM): its middle's distance out, its radius, how far the dome
 *             rises above the wall, and what opens off it, each at so many degrees clockwise from straight
 *             ahead as you walk in (180 is the way in, 0 its own sealed doorway). Pedestal exhibits take a
 *             nook by { nook: at }
 *   outline   required except passages (optional there: drawn on the map, under the rooms,
 *             but never listed or used for "you're in"): floor outline polygons for the directory's map,
 *             [[[x, z], [x, z], …], …]; the map draws whatever rooms are registered
 *   floor     optional, a number: the height of the room's floor (m) when it lies over another
 *             room's (the balcony, 6.4, over the rotunda): "you're in" (the directory, the rooms
 *             visited) is then the room whose floor is nearest under you
 *   top       optional, with floor: a room under the ground (the basement): the height nothing of it reaches over. A point over its outline and under
 *             that height is in it and in no other room, whatever lies above; and with the camera there only it is drawn, and never from anywhere else
 *   deep      the basement only: what engine/basement.js works: { lift: [x, y, z] (the middle of the cage's floor), facing (the bearing she faces as she arrives), turn (the cage's own, degrees), sky (how
 *             strong the light from all round is once the lamps are on, of the usual sky light), lamps (how many), lamp(i, k) (a lamp, from 0 to 1), hall ({ at, r, depth, w }: the
 *             hall off it, by bearing, metres from the middle to its mouth, and its size, for what stands in it), cage (lift.js's) and stone (its warp stone, a THREE.Object3D), both set by build() }
 *   warps     [{ id, name, at: [x, y, z], facing, stone }], facing in compass degrees; stone: where
 *             its glowing marker stands, [x, y, z] (default: 1.1 m to the left of at; false: the room builds its own). The engine
 *             builds the stones. Every room but a passage has at least one. Warp ids are unique
 *             across the museum.
 *   start     the hub only: the id of the warp point where a visit starts
 *   moon      the hub only: [x, z], where the moon circle is set in the floor (moon.js; the engine
 *             builds it and places the shards)
 *   dial      the hub only: { at: [x, y, z], facing, ring: [x, y, z], shape() }: the day and night dial
 *             (dial.js; engine/time.js builds it and its ring, and raises it once night is unlocked): its place on
 *             the floor, the compass bearing it faces, where you stand to turn it, and a function giving the
 *             collision shape that is on while it's up
 *   lit       optional: function (p, dir) for a room the sun's and the moon's light can reach (the
 *             rotunda, through the hole in its dome): whether light from dir (a unit
 *             THREE.Vector3 pointing toward the sun or the moon) reaches the world point p, as
 *             far as the room's own roof and walls go. The engine asks the room the Traveler is
 *             in, at night, for the glow of her cape's motif (engine/time.js); at High the shadow
 *             map is counted in as well, so lit() needn't know about columns and the like. A room
 *             without one is never lit (a roofed wing). Runs every frame at night: keep it cheap
 *   sunless   optional, true: the sun (the moon at night) is switched off while the Traveler is in
 *             this room. For a closed room where "up" can point at the sky (the wall-walking
 *             room's ceiling): otherwise the sun fades only as "up" tilts away from the sky
 *             (script.js, step()), which is enough for a room that is simply upside down. Only
 *             where you enter with the sun already faded, or it would go out as you step in
 *   sky       optional: how strong the sky light is while the Traveler is in this room, as a share of
 *             the usual (1): a number, or [by day, at night]. For a room with few lamps or none: the
 *             sky light reaches every room, follows "up" and never switches, where lamps share four
 *             real lights (engine/scene.js, THE SKY LIGHT IN A ROOM). It is eased as you come in, and
 *             it lights the rooms seen through a doorway too, so keep it near 1. Only the wall-walking
 *             room's annex sets it (it has no lamps in its hall)
 *   build     required: function (ctx) that adds the room to ctx.group and its collision shapes
 *             (walls, floors, columns, anything to walk on or bump into) through ctx.kit's
 *             box()/wbox() or ctx.collide (ctx: below). Colliders are made in build(), not listed
 *             in a field, so a wall's mesh and its shape come from the same numbers.
 *   portals   the opening(s) this room is entered through, so the engine can leave it undrawn
 *             while it's out of sight (engine/sight.js): [{ to: roomId, at, w, h, y, v, out }], each a
 *             rectangle across the opening in the room's own frame: at metres out along its
 *             bearing, w wide (centred on its axis, or v metres to the right of it), from y (0 if
 *             left out) up h. It must cover
 *             the whole opening (an arch: its width and the height of its top) and say which
 *             room is on the other side. out: true makes it an opening only for looking out of
 *             this room, not into it: for a wall of the other room's that faces this one (the
 *             garden's far wall is the garden's own, so from the observation deck the garden is in
 *             sight wherever that wall is, while from the garden the deck shows only through the
 *             gate and over the wall). shut: optional, a function saying whether the opening is closed
 *             just now by a door of this room's: while it is, nothing beyond it is drawn from in here (the
 *             painted hall; from the other side the room is still drawn, its door being part of it). closed: optional, the same for a
 *             door that hides each room from the other (the auditory room's): the door is then a mesh of this room's marked
 *             userData.between = the other room's id, drawn while either of the two is in sight and
 *             it's in what shows of it. A
 *             piece of a room that shows only from inside it can say so (userData.inner = true on a mesh): it
 *             isn't drawn while only the room's outside is in sight. A room names only its own way in (the hub names none:
 *             portals: []); a room on its own, reached without an opening, gives []. Left out,
 *             the room is always drawn and nothing is hidden while the camera is in it
 *   roofed, unseen   a room open to the sky (kind "space", unless roofed: true) sees other rooms'
 *             outsides over its walls, so while it's in sight every room is drawn except the
 *             ids in unseen: [roomId, …], the ones that can't be seen from anywhere in it. Two open
 *             rooms side by side (the garden and the observation deck) name each other there, and
 *             the outer one's portals cover the gate between them and the sky over the wall
 *   outside   optional: function (eye) for a roofed room that shows over other rooms from only part of an open one: whether its
 *             outside can be seen with the camera at eye (a THREE.Vector3: read it, don't keep it). While it says no, the room isn't
 *             drawn for showing over an open room's walls. Runs every frame there: keep it cheap (the auditory room)
 *   inner     optional: names of the kit's materials (kit.js, TEXTURES AND MATERIALS) whose pieces in this room show only from inside it,
 *             beside the flames and glows, so they aren't drawn while only its outside is in sight: for a room whose foot
 *             stands where no open room can see it (the Attention gallery and its annex)
 *   hidden    optional: function () returning true while the room isn't to be found from the directory:
 *             it's left off the map and the list, and its warp points don't work (the observation
 *             deck, until the garden's gate has opened). Asked each time the directory opens
 *   below     optional: [[[x, z], …], …], polygons where the room reaches below the ground
 *             (the twisting hall's corners as it rolls, the upside-down wing hanging from its
 *             floor). The hub cuts them out of the ground outside, which would otherwise show
 *             inside the room. They mustn't overlap each other
 *   skips     optional: [{ at: [x, y, z], to: [x, y, z], facing, toward, label }]: rings shown only
 *             under reduced motion, at the ends of a stretch whose motion could be uncomfortable
 *             (the twisting hall; each staircase of the wall-walking room): E fades you to `to`,
 *             facing `facing` (compass degrees) or, with toward: [x, y, z], that point (where the
 *             floor at `to` is a wall, a compass bearing can't say which way); label is the
 *             prompt ("Fade to the far end of the hall"). on: optional, a function saying whether the
 *             skip is there now (a staircase that moves: the wall-walking room's middle); its ring
 *             then shows, and E works, only while it returns true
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
 *   attention, auditory, observation-deck (through the garden's gate), basement (under the moon circle); the annexes depth-annex,
 *   expectations-annex, light-and-color-annex, motion-annex and attention-annex (an annex is <its parent's id>-annex and comes 2
 *   after its parent in the directory); passages twisting-hall and spiral-stair; the side room painted-hall.
 *   Directory order: hub 0, balcony 10, spiral-stair 15, depth 20, depth-annex 22, twisting-hall 25,
 *   expectations 30, painted-hall 31, expectations-annex 32, light-and-color 40, light-and-color-annex 42, motion 50, motion-annex 52,
 *   gestalt-garden 60, observation-deck 62, attention 70, attention-annex 72, auditory 80, basement 90 (passages and side rooms aren't listed, but their up() and carry() are
 *   asked in this order too: Expectations answers for its doorway before its annex does).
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
 *   slot      pedestals: { bay: 1, side: "left" }, a "nook" of its room's bays, or { nook: 315 }, a round
 *             room's nook by where it is (ROOM round); one exhibit each.
 *             the engine builds the pedestal, the ring at the nook's mouth and a painted pool of
 *             light on the back wall and floor (no lamp: script.js, buildPedestal())
 *             (kit.js, NOOK FRAME)
 *   ring      full size: { at: [x, y, z], facing }: where the player stands (world coordinates)
 *             and the compass bearing the character turns to; the engine draws the ring
 *   rings     full size, optional: more rings, each like ring: an exhibit that hangs in several places (the paintings). ring is its
 *             first; the one nearest the Traveler is the one that counts (hook ring). Not with on, spot or twoSided
 *   build     required: function (ctx). A pedestal adds the small model on its pedestal, built
 *             with ctx.kit in the nook frame (kit.js, NOOK FRAME: y = 0 is the pedestal's top, the
 *             model faces +z, toward the player); it may animate with ctx.animate. A full-size
 *             exhibit adds its piece of the hall (ctx.kit in the room's frame) and returns its
 *             HOOKS (below)
 *   space     pedestals, required: function (sctx) that builds the illusion at full size in its
 *             own scene (SPACE CONTEXT, below), the first time the player jumps in; returns its
 *             HOOKS. While the player is inside, only that scene is drawn
 *   drawnWith full size, optional: the id of another room its pieces stand in, when they reach out of its own (the broken bridge
 *             belongs to the balcony and hangs over the rotunda): it's drawn whenever that room is in sight (engine/sight.js)
 *   indoors   full size, optional: true if nothing of it shows from outside its room (it stands under a whole
 *             roof), so it isn't drawn when only the room's outside is in sight, as from the garden
 *   bounds    full size, optional: [x, y, z, r], a sphere (world coordinates, metres) that holds every piece of it wherever
 *             its pieces can move, or a list of such spheres that hold it between them (the star dial: its place on the
 *             deck, and its stars far off in the sky). While its room shows only through an opening (from the next room,
 *             or farther off), an exhibit is drawn only if its place is in what the opening shows (engine/sight.js).
 *             Without bounds its place is a box round everything its build made, hidden pieces too, measured when
 *             the museum is built and again whenever the exhibit closes (so a puzzle's pieces are held wherever they
 *             are left). Give bounds when that box wouldn't do: pieces that move by themselves in the hall beyond
 *             where they were built (the big Ames window's board and rod, turning), pieces placed by a shader (the
 *             star dial's stars), or pieces far apart with nothing between them. Too small a sphere and pieces vanish
 *             at the edge of an arch
 *   on        full size, optional: function () returning whether the exhibit's ring is there now (the star dial's, at
 *             night only). Its ring is then drawn, and E works in it, only while on() says so. Asked every frame: keep
 *             it cheap. The ring is one of the exhibit's own pieces, so bounds, if given, must hold it
 *   twoSided  full size, optional: [x, z], the middle of an exhibit that is the same from behind: it has a second ring, turned half
 *             round that point, and while the Traveler is on that side its views, company and shard are turned round it too (hook side)
 *   company   full size, optional: [x, y, z]: where the fox goes and sits while the exhibit is open. It is then in the
 *             picture (in any other full-size exhibit it fades out meanwhile), so it can speak there (BUILD CONTEXT, ctx.say())
 *   away      full size, optional: true if See it isn't seen from the ring but from farther off: opening and
 *             leaving are then a short fade, not a glide past the Traveler, and she isn't drawn meanwhile
 *             (she'd stand in the way)
 *   closes    full size, optional: true if its picture closes from where the follow camera is when the Traveler stands on its
 *             ring, 5 m back (engine/controller.js, SPOT_DIST): the camera eases to that distance near it
 *   glide     full size, optional: how many seconds the camera takes from the ring to See it and back (0.9 without it), for a view
 *             far from the ring
 *   without   full size, optional: ids of exhibits in the same room that aren't drawn while it's open, because they'd
 *             stand in its views' way (the Ames window, when you sway far to one side of the hollow dragon). Give it
 *             only with away, so they go and come back in the dark; their shadows, if they cast any, stay
 *   listen    exhibits you listen to, required for the listening stand to offer it (engine/listen.js): what to expect, in a sentence, never
 *             how it works; and, if it can't be followed by ear alone, a plain word that says so
 *   water     full size, optional: { at: [x, y, z], on: function () }: falling water, heard softly near at, while on() says it's falling, in the exhibit's own
 *             room (engine/sound.js). One exhibit has it
 *   views     required: [{ id, label, eye, look, fov, orbit, split }, …]. The first is See it
 *             (labelled "See it", or "Hear it" where the illusion is a sound); the others are Reveal it, as buttons in this order:
 *               id, label  unique within the exhibit; the button's words ("From above"); a label in controls.js's LABELS
 *                          shows as its icon, with the words beside it while that view is open
 *               eye, look  [x, y, z]: the camera and the point it looks at. World coordinates for
 *                          a full-size exhibit (See it's eye is the ring's spot at eye height),
 *                          the space's own for a pedestal
 *               fov        vertical field of view in degrees (default 50)
 *               hfov       optional: the least horizontal field of view in degrees; a narrow
 *                          stage (a phone held upright) widens the camera to keep it
 *               deep       optional, metres: the view is drawn through a far, narrow lens (its eye
 *                          hundreds or thousands of metres from look, its fov a fraction of a degree),
 *                          which has no perspective to speak of. The camera's near and far planes
 *                          then stay within deep of look, however far the eye is, so depth is fine
 *                          enough to sort the faces (the impossible track, from 3 km: without it
 *                          the planes are 0.05 and 600 m). Everything the view shows must lie
 *                          within deep of look
 *               orbit      optional, { pitch: [min, max] } in degrees (default [5, 80]): the player
 *                          turns the camera round look (drag, ← → ↑ ↓) and the wheel moves it in
 *                          and out; it opens at eye
 *               later      optional: true keeps its button away until the puzzle is solved, or while an exhibit with a card asks its questions (never on See it)
 *               way        optional, function (from): the camera goes to this view slowly, past the places it gives, instead of
 *                          gliding straight there (a tour, below): { stops: [a tour's stops before the view itself], secs: seconds
 *                          from the last of them to the view }, or null for the usual glide. from: the id of the view it was on
 *               half       optional, true: it's only one half of a split, with no button of its own (never on See it)
 *               split      optional, [idA, idB]: two other views (neither a split) drawn side by
 *                          side, or stacked on a tall stage, each with its own camera; no eye or look
 *               alone      full size, optional: true draws only the exhibit's own pieces (its
 *                          build's group) against the dark gallery, the rest of the museum left
 *                          out (a cutaway, such as the Ames room's Move the camera); a piece of its
 *                          group marked userData.notAlone = true stays out too (a frame on the
 *                          hall's wall)
 *               up         full size, optional, [x, y, z]: this view's own "up"; without it, as below
 *             Moving between views glides the camera (a cut under reduced motion). A full-size
 *             exhibit's camera takes "up" from the room at its eye (ROOM, up); in an inverted
 *             room it's that room's up, and orbit views turn in the room's own terms (a
 *             pedestal's views are in its own space, the right way up wherever its nook is).
 *   placard   required: { saw, why, tryThis, goal, goalOnly, goalArt }: plain text for "What you saw",
 *             "Why it happens" and "Try this" (tryThis optional); a blank line starts a new
 *             paragraph. The terms follow, each opening to its definition (term help). Puzzles:
 *             goal, "Your goal" (one or two lines on what to do and what can be moved), shown first
 *             until the puzzle is solved; goalOnly: true keeps the rest hidden until then (a puzzle
 *             whose solving is the discovery); goalArt: { svg, alt }, a picture of the goal shown
 *             under it (Line them up's): svg is the exhibit's own inline <svg> markup, written in its file
 *             (never text from outside), coloured with theme.css's tokens so it follows light and dark, with
 *             a viewBox and a width and height; alt says what it shows. why can be a function that returns it, for one that
 *             has more to say later (the impossible track's)
 *   card      optional, in place of placard: the exhibit has a card and controls that float over the picture (engine/card.js):
 *             { start: { text, keys, touch }, meant, why, more, then: { title, text }, tip }, plain text, with **a term** in bold. start: what to do, in a sentence or two, never what will be found;
 *             keys and touch (optional): how, for a keyboard and mouse, and for a touch screen; it holds the exhibit the first time, until
 *             it's read. why: what's going on, in about 40 words (a puzzle's only once it's solved); more: a little more, shown with the terms;
 *             (or a function that returns it). A puzzle solved while she walks (a spot, a reach, tokens) says why the first time it is opened after that.
 *             meant (optional; an illusion that didn't work out): what it was meant to show. why is then why it didn't work, and each stands under its own heading;
 *             then (optional): what to try next with its controls, once why has been read for the first time;
 *             tip (optional): a few words at the top of the picture once start has been read, until the exhibit takes them away (ctx.line(''))
 *   terms     term ids from terms.js (the placard's terms); ced: CED codes
 *   fox       what the fox says to point it out to someone in its room who hasn't seen it: a sentence or two that say
 *             what to look for, never what it shows or how it's solved. Without one the fox never mentions it
 *   hint      optional, { keys, touch }: plain text added to the hint under the stage while the
 *             exhibit is open, for its own controls ("Mask: drag it, or ← →, to turn it by
 *             hand."); keys for a keyboard and mouse, touch for touch screens. pieces: false leaves out
 *             the engine's own line about dragging pieces, for an exhibit whose pieces are only tapped
 *   keep      full size, optional: [[x, z, r], …]: circles on the floor (world coordinates) that
 *             its room's scenery leaves clear (the Gestalt Garden's grass and wild flowers stay
 *             off its exhibits' terraces and beds: rooms/gestalt-garden.js reads them; the rotunda's fallen stones: rooms/hub.js)
 *   keeps     optional: the exhibit has something of its own saved between visits (sctx.keep()): what Start over says will be lost ("how
 *             far you’ve got in …")
 *   puzzle, spot, reach, shard, more   puzzles only (PUZZLES, below)
 *   HOOKS     the object build (full size) or space (pedestal) returns; every field optional:
 *     update(dt, view)   each frame while the exhibit is open (view: the current view's id).
 *                        Under reduced motion nothing moves unless the player asks
 *     view(id)           the view changed (also on opening, with the first view's id)
 *     camera(id, out)    each frame, for a view that moves by itself (not an orbit view; in a split, asked for
 *                        each half): out.eye and out.look (THREE.Vector3s) hold the view's own eye and
 *                        look; change them to move its camera (the hollow dragon's See it sways from side
 *                        to side). Glides to the view follow it. out.fov is its field of view, and out.aspect how many times as wide
 *                        as it's tall the stage is and out.share how much of its height is above the view bar, for one that fits its
 *                        picture to them (the impossible track)
 *     traveler(out)      full size, each frame: the exhibit has the Traveler in its picture, somewhere else than on its ring (the
 *                        broken bridge). Set out.pos (a THREE.Vector3, her feet), out.yaw (radians, as ctl.heading: 0 faces
 *                        north), out.scale (1 is her own size) and out.speed (m/s, for her stride) and return true; false
 *                        leaves her on the ring
 *     controls(el)       on opening: add the exhibit's own controls to el (an empty row in the view bar;
 *                        theme classes, short sentence-case labels; Pause, a step by hand, Speed and
 *                        a button that opens its choices are controls.js's); el is shown if filled. A
 *                        line of words has class view-read (and steady: one that comes and goes keeps its row on a phone)
 *     drag(dx, dy, view, piece, ray)   a drag on the stage in pixels: on a piece (below; ray is
 *                        a THREE.Ray from the camera through the pointer, in the scene's
 *                        coordinates, for sliding a piece along a rail), or elsewhere in a view
 *                        that doesn't orbit (piece and ray null)
 *     released(view, ray)   the pointer lifted after a press on the stage that wasn't on a piece, in a view that doesn't
 *                        orbit (the impossible track settles on its nearest corner, or turns if it was only a click). ray:
 *                        as drag's, through where it was lifted; null if the press was cut short
 *     hover(piece, ray)  a mouse moved over the stage with no button down: the piece under it or null, and a ray as
 *                        drag's (both null as it leaves the stage). Never comes from a finger
 *     key(code, view, piece)   a key pressed in the exhibit (e.code), with the piece that has the
 *                        keyboard (or null); return true if it was used. With a piece, the arrow
 *                        keys come here even in an orbit view
 *     leave()            the player left the exhibit
 *     again()            an exhibit with a card: it's being started again, after leave(): put back anything leave() keeps (a puzzle's pieces)
 *     ring(i)            a full-size exhibit with rings: another of its rings is now the nearest to her (0 is ring, 1 the first of rings)
 *     side(back)         a full-size exhibit with twoSided: she has come round to the other side (back: the one its ring isn't on)
 *     debug()            optional: a plain object describing the exhibit's state, for scripted
 *                        checks only
 *     Puzzles also:
 *     pieces             THREE.Object3D list (or a function returning it): what the pointer can
 *                        pick (a hit on any part of one picks it) and Tab steps through, in order
 *     grab(piece, point) a pointer went down on a piece (point: the hit, a THREE.Vector3); return
 *                        false to refuse the drag
 *     drop(piece)        the drag on a piece ended (snap it into place here)
 *     focus(piece)       the keyboard moved to a piece (null: to none). Show which one has it
 *                        (a visible highlight): the engine draws nothing for it
 *     solved(goal)       the puzzle was just solved, or one of its other goals was (PUZZLES more; goal: its id) (by ctx.solve() or, for a spot or a reach, by
 *                        the engine); not called again on later visits
 *     reached(i, n)      a reach puzzle with several places: place i was just reached, the n-th of
 *                        them (the last one solves the puzzle, and solved() follows)
 *
 * PUZZLES — optional, each gives one moon shard when solved (or none: noShard). Fields, beside an exhibit's:
 *   puzzle    true
 *   spot      full size, optional (a find-the-spot puzzle): { eye: [x, y, z], look: [x, y, z],
 *             within, angle, hold, settle }. Solved by the engine when the walking camera comes within `within`
 *             metres of eye (default 0.6) with look within `angle` degrees of the middle of the
 *             view (default 25). The camera is what lines up, so eye is where the camera must be,
 *             not the character. Its ring stays hidden until it's solved. Optional: hold, how many seconds the
 *             camera must stay there (0 if left out), so running past solves nothing; settle: true, once it's solved the character takes the last step onto the ring,
 *             with the camera behind her at its usual distance and tilt, so that the camera ends exactly at eye
 *             (eye must be where that puts it; a short fade under reduced motion)
 *   reach     full size, optional (a reach-the-place puzzle): { at: [x, y, z], within }. Solved by
 *             the engine when the character, on its feet, comes within `within` metres of at
 *             (default 1.5). Or { places: [{ at, within }, …] }: several places, each reached once, in
 *             any order (the wall-walking room's three moon plates); the hook reached(i, n) says
 *             which, and reaching the last one solves it. Its ring shows from the start, and E there
 *             opens its views as any exhibit's
 *   more      optional: other goals, a list of ids: each solves the puzzle once more and gives a moon shard of its own, in the same place
 *             (a pedestal's; the later waits there until the first is taken). The exhibit says when (sctx.solve(id)). The puzzle itself counts as
 *             solved from its first goal, its own id
 *   set       optional: a name that several puzzles share: they give one moon shard together, once the last of them is solved (it
 *             rises where that one's would). Until then each says which others are left
 *   noShard   optional: true for a puzzle that gives no moon shard (one in the basement). It has no shard, set or more
 *   shard     full size: { at: [x, y, z], from: [x, y, z] }: the floor point the shard hovers
 *             over (1.25 m up, along "up" there) and where it rises from (default: at, just above
 *             the floor). A reach puzzle with several places may leave it out: the shard then rises
 *             from the place reached last. A pedestal's shard rises from its model and hovers in the
 *             nook, between the ring and the pedestal (the engine). given: true if she never walks to it: the exhibit gives it
 *             (ctx.takeShard()), in its picture, and one that was still out when the page was closed is hers on the next visit
 *   tokens    full size, optional: { id: { name, found, placed }, … }: things the puzzle needs that are found somewhere else
 *             and put in their place when she comes back (the portrait's two, in the black and white woods). name: what Start
 *             over says will be lost ("the sun you found"); found: the line over the picture when one is taken; placed: what a
 *             screen reader hears when it's put in its place. Where they are found takes them (PLACE, takeToken()); the exhibit
 *             asks for them (BUILD CONTEXT, ctx.token()) and puts them in place (ctx.placeToken()). They are saved, unlike the
 *             rest of a puzzle part way (engine/save.js)
 *   The exhibit calls ctx.solve() (sctx.solve() in a pedestal's space) when the player solves it;
 *   the shard rises (once the player is back in the hall, if it's a pedestal's or has a card; at once under reduced
 *   motion), the view bar says so, the placard shows the rest and the directory marks it with a
 *   crescent. Puzzles are mouse and touch first: pieces are picked with a ray from the pointer;
 *   the keyboard's Tab steps through them from the 3D view and the arrow keys move the one that
 *   has it (key hook), where that works.
 *
 * PLACE — APPSYCH_MUSEUM.place({ … }): a second place you walk into through an opening that stands in one of the rooms (the
 *   black and white woods, through the garden's arch: rooms/black-and-white-woods.js). It isn't a room: it isn't in the
 *   directory or on the map, and while the Traveler is in it she counts as standing in the opening's room. It shares the
 *   museum's coordinates and has its own floor, collision shapes and picture; engine/place.js moves her and the camera
 *   between the two and draws each through the other. The museum has at most one (the first registered). Fields:
 *   id        required; lowercase-hyphenated
 *   room      required; the room its opening stands in
 *   way       required: { at: [x, z], facing, w, spring, ring }: the opening's middle, the compass bearing square to it, its
 *             width, the height where its round top springs, and how wide the frame round it is. Going through it along
 *             facing leads to side 0, against facing to side 1; from either side, through either face, back to the museum
 *   fox       optional: what the fox says while she's in it
 *   entered, left   what a screen reader hears on the way in and on the way out
 *   build     required: function (pctx) → the place. pctx: THREE, pal, kit (the kit itself, not a builder), rng, reduced(),
 *             move (the walking and running speeds), time(fn) (as ctx.time), dayLight(out) (engine/scene.js), soft() (whether the player
 *             chose softer colors for black and white: engine/place.js), built(id) (as
 *             ctx.built), token(exhibitId, id) and takeToken(exhibitId, id) (PUZZLES, tokens: how far one has got, as ctx.token();
 *             and she has just found it: false if she had it already), traveler, camera, and way ({ o, n, t, hw, spring, ring }: the opening's middle, the unit
 *             vectors along facing and along the opening, half its width). It returns:
 *     scene          its own THREE.Scene; its background is what fills the picture behind everything
 *     world(k)       side k's collision: { push, inside, floorRay }, as collision.js's World
 *     enter(k, p)    she has just come in by side k, at p
 *     roll(k, p)     the move that takes her from p to the same spot of the next stretch, for a place that repeats, or null
 *     step(dt, here, view)   each frame of the game: the side she is on and the side the camera is on (null: the museum)
 *     ready(k, view, poly, her, fade)   side k is about to be drawn: view the camera, poly the part of the opening it is seen
 *                    through (world points; null when the camera is in it), her where she stands if she is in the picture,
 *                    fade how far a plain stand-in replaces the museum in the opening (0 to 1)
 *     dress(on)      the Traveler's own pieces as they look in it, and back
 *     point(k, x, z)   side k's own metres as world coordinates, [x, y, z]
 *     soft(k, p)     optional: whether the ground is soft at p on side k, for her footsteps (soft everywhere if left out)
 *     busy()         whether something in it is moving by itself; debug() its state, for scripted checks
 *
 * SPACE CONTEXT — what space(sctx) gets:
 *   sctx.THREE, sctx.pal, sctx.rng, sctx.dev   as in BUILD CONTEXT
 *   sctx.scene     the exhibit's own THREE.Scene, its background the dark gallery
 *                  (--art-gallery), no fog. None of the museum's lights are in it: add your own
 *   sctx.kit       a builder (kit.js) in the space's coordinates, for the shared textures and
 *                  materials and boxes (no collision: the player doesn't walk here)
 *   sctx.quality   "high" or "low" when built; tag pieces with userData.quality, as in rooms
 *   sctx.reduced() whether to keep still (reduced motion), asked each time
 *   sctx.solve(goal), sctx.isSolved(goal)   puzzles: as in BUILD CONTEXT; goal: one of its other goals' id (PUZZLES more)
 *   sctx.kept(), sctx.keep(value)   with keeps: what it saved on an earlier visit, or null; and save value (a plain object) in its place
 *   sctx.sampler   the colour sampler, as in BUILD CONTEXT
 *   sctx.line(text, quiet), sctx.rest(on), sctx.guide(on, again), sctx.guided(), sctx.finish(), sctx.announce(text)   as in BUILD CONTEXT
 *   sctx.sound     what an exhibit plays its own sounds with (engine/sound.js, FOR EXHIBITS); player.js does the usual things with it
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
 *               color defaults to the palette's lamp). Returns it: its power and far can be changed later. The room builds the lamp's fixture;
 *               the engine lights the four lamps nearest the Traveler with real lights, fading a
 *               light in and out when it changes lamps (engine/scene.js, LAMPS). far: how far away
 *               she can be before the lamp gives up its light (default range + 8 m; its light
 *               fades to nothing over the last metres). Few lamps to a room: from any place at most
 *               four should be in reach (state().lampsNear), or they trade lights as she walks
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
 *   ctx.watch(fn)    fn(dt, at) runs on every frame of the game, reduced motion or not (ask
 *               ctx.reduced()): for a part of the building that acts by itself when the Traveler
 *               comes near (the garden's gate). at is where the Traveler
 *               stands (a THREE.Vector3: read it, don't keep it). Keep it cheap. It is given a third argument, eye, where the
 *               camera is (a door must not shut between the two)
 *   ctx.inPicture([x, y, z], m)   whether that place is in the picture now, in the museum, and no nearer its edges than the
 *               share m of it (0 if left out). Walls aren't asked: it may be behind one
 *   ctx.say([{ text, fox, who, at }, …])   lines said one after another in a speech bubble, each until its button is pressed:
 *               fox: true for the fox's (over its head), otherwise something else's, with its middle at the place at
 *               ([x, y, z]) on a wide stage; who: the name over the line; text may have line breaks. For an exhibit that's
 *               open; leaving it, or its placard, closes the bubble
 *   ctx.token(id), ctx.placeToken(id)   puzzles with tokens: how far one has got (0 not found, 1 found, 2 in its place, as
 *               all are once it's solved); and put one that has been found in its place
 *   ctx.warm(texture)   sends a texture to the graphics card now, not when it's first drawn: for a picture
 *               that arrives after the museum is built
 *   ctx.still(scene, camera, w, h)   a picture of a scene of your own (THREE.Scene, its lights and all), drawn once, w by h
 *               pixels, as a texture (THREE.DataTexture, sRGB, with its smaller copies): for something real that is then only
 *               painted on a wall (exhibits/painted-hallway.js). Nothing of it is drawn again, so free the scene's geometry and
 *               materials afterward. It isn't tone mapped, and nothing in it may be brighter than 1: brighten it where it's
 *               shown (paint.js, gain). The camera's own projection is used as it is, so it may look through an off-centre window
 *   ctx.reduced()    whether to keep still (reduced motion), asked each time: for a full-size
 *               exhibit's own moves (a piece gliding to its place); ctx.animate already stops
 *   ctx.shards()     how many moon shards the player has found so far (carried or placed in the
 *               moon circle), asked each time: for a part of the building that asks for some
 *               (the garden's gate)
 *   ctx.lever({ at: [x, y, z], label, within, pull })   something E works where it stands, with no ring and
 *               no view (the wall-walking room's levers): at is its foot on the floor (world coordinates,
 *               whichever way "down" points there), label the prompt's words ("Pull the lever"), within
 *               how near the Traveler must be on the floor (default 1.1 m), pull() what E does. The build
 *               makes the lever itself. A pull that returns false did nothing. The prompt is a button
 *               too, so it works by mouse and touch (engine/exhibits.js, Levers)
 *   ctx.hold(seconds, tick, done)   a move of the building's that the player waits through (a lever
 *               turning part of a room): tick(k) runs each frame with k from 0 to 1, then done(). The
 *               Traveler stands still and nothing else acts meanwhile. Under reduced motion nothing is
 *               seen to move: the screen fades to dark, tick(1) and done() run, and it fades back.
 *               Returns false if something else is going on (a view, a fade, the fox's bubble)
 *   ctx.hasRoom(id)  whether a room is registered (and has no errors): the hub seals the door
 *               to a section that isn't there yet
 *   ctx.annexes the registered annexes whose parent is this room (a wing's sealed doorway opens
 *               when it has one)
 *   ctx.built(id)    a room's group (a THREE.Group, world coordinates) once it's built, or null; without an
 *               id, this build's own room. Every room is built before any exhibit, so an exhibit can
 *               work a piece out from the stone itself (rays sent at its meshes: paint.js). To read, never to
 *               change; another exhibit's pieces aren't in it
 *   ctx.aimSun(dir, target)   the hub only: the sun shines along −dir (a THREE.Vector3 pointing
 *               toward the sun) and lands on target, through the hole in the dome
 *   ctx.sampler      the colour sampler (engine/sampler.js documents it): a loupe showing the real
 *               colour of the pixel under the pointer, read from the picture on screen.
 *               .show(on, onRead), .on(), .aim([x, y, z]), .value(). Only while this exhibit is
 *               open (call it from its hooks); leaving turns it off. For the colours to mean
 *               anything, what it's pointed at must be unlit with toneMapped: false
 *               (exhibits/checker-shadow.js)
 *   ctx.solve(shown)   puzzles: the player has solved it (a second call does nothing); shown: the exhibit has shown its solution itself, and this is
 *                    what the line at the top says in place of Solved!
 *   ctx.isSolved()   puzzles: whether it's solved (for a piece of the hall that shows it)
 *   ctx.takeShard([x, y, z])   puzzles whose shard is given: she takes it now, at that place (her feet; without it, where she
 *               stands). A second call does nothing
 *   ctx.line(text, quiet)   an exhibit with a card: a line at the top of the picture, said to a screen reader too (not with quiet: seconds counting
 *               down), until line('') or its card comes
 *   ctx.tour(stops, done)   an exhibit with a card (sctx's too): the camera goes by itself, from where it is, past each stop: { eye, look, up, fov (the
 *               one it has now), secs (to get there), hold (seconds it stays; 0: it doesn't slow down), on (a function, as it arrives) }, in the
 *               same terms as a view's. Only Skip is there meanwhile. Then, or at Skip, done() and the open view again, so let the last
 *               stop be that view's own place, or have done() leave. Turning right round takes a stop that looks to the side, half way. Under reduced motion it's a
 *               short fade to each stop with a hold. false if it can't begin
 *   ctx.show(id)     while the exhibit is open: one of its views opens, as from its button (sctx's too). false if it's open already or a change is under way
 *   ctx.skip(fn)     an exhibit with a card (sctx's too): Skip in place of its controls while it shows something by itself, and what it does; null takes it away
 *   ctx.enter()      full size: opens the exhibit from wherever she stands, if she's walking (false if not); ctx.leave() (sctx's too) leaves it, as Back does
 *   ctx.rest(on)     an exhibit with a card: it shows something by itself: its controls are away and its keys and drags wait
 *   ctx.guide(on, again), ctx.guided(), ctx.finish()   an exhibit with a card that asks questions (guide.js): they have begun, or are over (again: only for this visit);
 *               whether they have been done before; and the card that says what's going on
 *   ctx.cut(fn)      while the exhibit is open: a short fade to dark, fn(), and back, for a change of view under reduced motion
 *   ctx.listen()     opens the listening stand's list of this room's sounds (engine/listen.js)
 *   ctx.sfx(name, n)   one of the museum's own sounds, if sound is on (engine/sound.js, sfx())
 *   ctx.announce(text)   says it to a screen reader
 *   ctx.note(text)   a line over the picture for a few seconds, said to a screen reader too; it goes when a view opens
 *   ctx.bump([x, y, z])   she has walked into something: she's thrown back a little that way, with a small hop, whatever is
 *               pressed (engine/controller.js, BUMP). Only while she walks; ask ctx.reduced() first
 *
 * OTHER
 *   APPSYCH_MUSEUM.rooms(), .exhibits()       registered entries, in directory order
 *   APPSYCH_MUSEUM.places()                   registered places (PLACE)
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
 *   Added by the other files: .collision (collision.js), .kit (kit.js), .paint (paint.js: pictures painted on the stone itself), .traveler (traveler.js,
 *   the character's model), .fox (fox.js, the fox's model), .moon (moon.js, the moon shards and
 *   the moon circle), .directory (directory.js, the fox's directory: map and list), .dial
 *   (dial.js, the day and night dial), .lift (lift.js, the elevator's cage) and .paths (paths.js, the forced-perspective paths); each documents itself at its top.
 *   APPSYCH_MUSEUM.pictures: pictures kept as data in files of their own, by id, each { size, src }: size its width and
 *   height in pixels, src a data: address (painted-hall-picture.js, added to the page when it's needed)
 *   APPSYCH_MUSEUM.instruments: recorded notes kept the same way (instrument-notes.js)
 *   APPSYCH_MUSEUM.engine: the engine's parts (engine/<part>.js call .part(name, fn)) and the
 *   state they share; script.js's header says which part does what.
 */
window.APPSYCH_MUSEUM = (function () {
  'use strict';
  var rooms = [], exhibits = [], places = [], problems = [];
  var ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  var ROOM_KINDS = ['hub', 'wing', 'space', 'annex', 'upper', 'passage', 'side'];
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
     room or an exhibit never changes another's scenery. The ids listed here have fixed seeds; every
     other id gets a number from its name. */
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
  function place(def) { places.push(def); }

  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }
  function getRoom(id) { return rooms.filter(function (r) { return r.id === id; })[0] || null; }
  function getExhibit(id) { return exhibits.filter(function (e) { return e.id === id; })[0] || null; }
  function isPoint(p, n) { return Array.isArray(p) && p.length === n && p.every(function (v) { return typeof v === 'number' && isFinite(v); }); }
  function isSphere(b) { return isPoint(b, 4) && b[3] > 0; }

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
      if (r.label != null && (typeof r.label !== 'string' || !r.label)) p('warn', w, 'label must be text (the name is used)');
      if (typeof r.order !== 'number') p('warn', w, 'missing order (placed first)');
      if (ROOM_KINDS.indexOf(r.kind) < 0) p('error', w, 'kind must be one of ' + ROOM_KINDS.join(', '), r);
      if (typeof r.build !== 'function') p('error', w, 'missing build()', r);
      if (r.up != null && typeof r.up !== 'function') p('error', w, 'up must be a function (p, out)', r);
      if (r.carry != null && typeof r.carry !== 'function') p('error', w, 'carry must be a function (prev, next, m)', r);
      if (r.outside != null && typeof r.outside !== 'function') p('error', w, 'outside must be a function (eye)', r);
      if (r.soft != null && typeof r.soft !== 'boolean' && typeof r.soft !== 'function') p('error', w, 'soft must be true or a function (x, z)', r);
      if (r.lit != null && typeof r.lit !== 'function') p('error', w, 'lit must be a function (p, dir)', r);
      if (r.hidden != null && typeof r.hidden !== 'function') p('error', w, 'hidden must be a function', r);
      if (r.dial != null && (r.kind !== 'hub' || !isPoint(r.dial.at, 3) || !isPoint(r.dial.ring, 3) || typeof r.dial.facing !== 'number')) p('warn', w, 'dial should be { at: [x, y, z], facing, ring: [x, y, z] }, on the hub (the day and night dial)');
      if (r.inverted != null && (typeof r.inverted !== 'number' || !r.mirrored)) p('error', w, 'inverted must be the floor\'s height, with mirrored: true', r);
      if (r.floor != null && typeof r.floor !== 'number') p('error', w, 'floor must be a height in metres', r);
      if (r.top != null && !(typeof r.top === 'number' && r.floor < r.top && r.top < 0)) p('error', w, 'top must be a height under the ground, over its floor', r);
      if (r.deep != null && (r.top == null || !isPoint(r.deep.lift, 3) || typeof r.deep.lamp !== 'function')) p('error', w, 'deep needs top, lift and lamp()', r);
      if (r.sunless != null && r.sunless !== true) p('warn', w, 'sunless must be true or left out');
      if (r.sky != null && !(r.sky > 0 && r.sky <= 3) && !(Array.isArray(r.sky) && r.sky.length === 2 && r.sky.every(function (v) { return v > 0 && v <= 3; }))) p('error', w, 'sky must be a number, or [by day, at night], each over 0 and at most 3', r);
      if (r.hall != null && !(r.hall && r.hall.length > 0 && r.hall.width > 0 && (r.hall.height == null || r.hall.height > 0) && (r.hall.gap == null || (r.hall.floors && isPoint(r.hall.gap, 2) && r.hall.gap[0] >= 0 && r.hall.gap[1] > r.hall.gap[0])))) p('error', w, 'hall must be { length, width } in metres (height, floors: true and, with floors, gap: [a, b] optional)', r);
      if (r.round != null) {
        var rd = r.round, ats = [0, 180].concat((rd.nooks || []).concat(rd.blind || []).map(function (n) { return n && n.at; }));
        if (!(rd.u > 0 && rd.r > 0 && rd.rise > 0)) p('error', w, 'round must be { u, r, rise } in metres (nooks and blind optional)', r);
        else if (!ats.every(function (a, ai) { return a >= 0 && a < 360 && ats.every(function (b, bj) { return ai === bj || Math.abs(((a - b) % 360 + 540) % 360 - 180) >= 25; }); }))
          p('error', w, 'round nooks and blind doorways need at (degrees, 0 to 360), 25 or more from each other, from 0 and from 180', r);
      }
      if (r.below != null && !(Array.isArray(r.below) && r.below.every(function (poly) { return Array.isArray(poly) && poly.length >= 3 && poly.every(function (q) { return isPoint(q, 2); }); })))
        p('error', w, 'below must be a list of polygons of [x, z] points', r);
      (r.skips || []).forEach(function (sk, si) {
        if (!sk || !isPoint(sk.at, 3) || !isPoint(sk.to, 3) || typeof sk.label !== 'string') p('error', w + ', skip ' + (si + 1), 'a skip needs at and to [x, y, z] and a label', r);
        else if (sk.toward != null && !isPoint(sk.toward, 3)) p('error', w + ', skip ' + (si + 1), 'toward must be [x, y, z]', r);
        else if (sk.on != null && typeof sk.on !== 'function') p('error', w + ', skip ' + (si + 1), 'on must be a function', r);
      });
      if (r.portals != null) {
        if (!Array.isArray(r.portals)) p('error', w, 'portals must be a list', r);
        else r.portals.forEach(function (po, pi) {
          var pw = w + ', portal ' + (pi + 1);
          if (!po || !(po.w > 0) || !(po.h > 0) || typeof po.at !== 'number' || (po.y != null && typeof po.y !== 'number') || (po.v != null && typeof po.v !== 'number') || (po.out != null && typeof po.out !== 'boolean') || ['shut', 'closed'].some(function (k) { return po[k] != null && typeof po[k] !== 'function'; })) p('error', pw, 'a portal needs to, at, w and h (metres; y and v optional; out true or false; shut and closed functions)', r);
          else if (!po.to || !getRoom(po.to) || po.to === r.id) p('error', pw, 'to must name another registered room', r);
        });
      } else if (r.id) p('warn', w, 'no portals: it is always drawn, and nothing is hidden while the camera is in it (engine/sight.js)');
      if (r.unseen != null && !(Array.isArray(r.unseen) && r.unseen.every(function (id) { return typeof id === 'string'; }))) p('error', w, 'unseen must be a list of room ids', r);
      if (r.inner != null && !(Array.isArray(r.inner) && r.inner.every(function (n) { return typeof n === 'string'; }))) p('error', w, 'inner must be a list of material names', r);
      if (r.kind === 'hub') hubs++;
      if (['wing', 'space', 'annex'].indexOf(r.kind) >= 0 && typeof r.bearing !== 'number') p('error', w, 'sections need a bearing', r);
      if (r.kind === 'annex' && !r.parent) p('error', w, 'an annex needs a parent section', r);
      if (r.kind === 'side' && !(r.parent && getRoom(r.parent) && r.parent !== r.id)) p('error', w, 'a side room needs a parent, the room it is entered from', r);
      if (r.kind !== 'passage') {
        if (!Array.isArray(r.outline) || !r.outline.length || !r.outline.every(function (poly) { return Array.isArray(poly) && poly.length >= 3 && poly.every(function (q) { return isPoint(q, 2); }); }))
          p('warn', w, 'outline should be a list of polygons of [x, z] points (the directory map)');
        if (r.kind !== 'side' && (!Array.isArray(r.warps) || !r.warps.length)) p('warn', w, 'no warp point (every room but a passage and a side room has one)');
      }
      (r.warps || []).forEach(function (wp) {
        var ww = w + ', warp ' + (wp.id || '?');
        if (!wp.id || !ID.test(wp.id)) p('error', ww, 'warp id must be lowercase-hyphenated', r);
        else if (seenWarp[wp.id]) p('error', ww, 'duplicate warp id', r);
        seenWarp[wp.id] = true;
        if (!isPoint(wp.at, 3)) p('error', ww, 'at must be [x, y, z]', r);
        if (typeof wp.facing !== 'number') p('warn', ww, 'missing facing (compass degrees)');
        if (wp.stone != null && wp.stone !== false && !isPoint(wp.stone, 3)) p('warn', ww, 'stone must be [x, y, z] (default used)');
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
          var th = (b.through || {})[side];
          if (th != null && !(b[side] === 'nook' && typeof th.to === 'string' && th.w > 0 && th.w < 4 && th.h > 0 && th.h < 4.5))
            p('error', w + ', bay ' + (bi + 1), side + ' through must be { to, w, h }, a doorway inside a nook\'s back wall', r);
        });
      });
    });
    if (hubs !== 1) problems.push({ level: 'error', where: 'rooms', text: 'there must be exactly one hub (found ' + hubs + ')' });
    rooms.forEach(function (r) {
      if (r.kind === 'annex' && r.parent && !getRoom(r.parent)) p('error', 'room ' + r.id, 'parent ' + r.parent + ' is not a room', r);
    });

    var T = window.APPSYCH_TOPICS && window.APPSYCH_TERMS ? window.APPSYCH_TOPICS : null;   // term help needs terms.js
    function checkViews(e, w, vs) {
      if (!Array.isArray(vs) || !vs.length) { p('error', w, 'views must list at least See it', e); return; }
      var ids = {};
      vs.forEach(function (v, i) {
        var vw = w + ', view ' + (v && v.id || '#' + (i + 1));
        if (!v || !v.id || ids[v.id]) { p('error', vw, 'every view needs a unique id', e); return; }
        ids[v.id] = v;
        if (!v.label) p('warn', vw, 'missing label');
        if (v.way != null && typeof v.way !== 'function') p('error', vw, 'way must be a function', e);
        if (v.split) return;
        if (!isPoint(v.eye, 3) || !isPoint(v.look, 3)) p('error', vw, 'eye and look must be [x, y, z]', e);
        if (v.up != null && !(isPoint(v.up, 3) && (v.up[0] || v.up[1] || v.up[2]))) p('error', vw, 'up must be [x, y, z], not all zero', e);
      });
      if (vs[0] && (vs[0].split || vs[0].half)) p('error', w, 'the first view (See it) can\'t be a split, or half of one alone', e);
      vs.forEach(function (v) { if (v && v.half && !vs.some(function (o) { return o && o.split && o.split.indexOf(v.id) >= 0; })) p('error', w + ', view ' + v.id, 'half, but no split names it', e); });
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
        if (r.round) {
          var rk = r.id + ':' + s.nook;
          if (!(r.round.nooks || []).some(function (n) { return n.at === s.nook; })) p('error', w, 'slot must be { nook: at }, one of ' + r.id + "'s round nooks", e);
          else if (taken[rk]) p('error', w, 'nook already taken by ' + taken[rk], e);
          taken[rk] = e.id;
        } else if (!bay || (s.side !== 'left' && s.side !== 'right')) p('error', w, 'slot must be { bay, side } within ' + r.id + "'s bays", e);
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
        if (e.rings != null && (!Array.isArray(e.rings) || e.on || e.spot || e.twoSided || !e.rings.every(function (r) { return r && isPoint(r.at, 3) && typeof r.facing === 'number'; }))) p('error', w, 'rings must be a list of { at: [x, y, z], facing }, without on, spot or twoSided', e);
      }
      checkViews(e, w, e.views);
      if (e.without != null && !(Array.isArray(e.without) && e.away && e.kind === 'full' && e.without.every(function (id) { return id !== e.id && getExhibit(id); })))
        p('warn', w, 'without must list other exhibits\' ids, on a full-size exhibit with away');
      var pl = e.placard || {};
      var cd = e.card;
      if (cd != null) { if (!cd.start || [cd.start.text, cd.why, typeof cd.more === 'function' ? 'x' : cd.more].some(function (t) { return typeof t !== 'string' || !t; })) p('error', w, 'card must be { start: { text }, why, more } (text; more may be a function that returns it)', e);
        else if (cd.meant != null && (typeof cd.meant !== 'string' || !cd.meant || typeof cd.more === 'function')) p('error', w, 'card.meant must be text, with more as text', e); }
      else if (typeof pl.saw !== 'string' || (typeof pl.why !== 'string' && typeof pl.why !== 'function')) p('warn', w, 'placard needs saw and why (text)');
      if (!Array.isArray(e.terms)) p('warn', w, 'missing terms');
      else if (T) e.terms.forEach(function (t) { if (!T.getTerm(t)) p('warn', w, 'unknown term ' + t); });
      if (!Array.isArray(e.ced) || !e.ced.length) p('warn', w, 'missing ced codes');
      if (e.hint != null && (typeof e.hint !== 'object' || ['keys', 'touch'].some(function (k) { return e.hint[k] != null && typeof e.hint[k] !== 'string'; })))
        p('warn', w, 'hint must be { keys, touch } (plain text; ignored)');
      if (e.water != null && !(e.kind === 'full' && isPoint(e.water.at, 3) && typeof e.water.on === 'function')) p('error', w, 'water must be { at: [x, y, z], on: function } on a full-size exhibit', e);
      if (e.listen != null && (typeof e.listen !== 'string' || !e.listen)) p('warn', w, 'listen must be text');
      if (e.keep != null && !(Array.isArray(e.keep) && e.keep.every(function (c) { return isPoint(c, 3); }))) p('warn', w, 'keep must be a list of [x, z, r] circles');
      if (e.bounds != null && !(e.kind === 'full' && (isSphere(e.bounds) || (Array.isArray(e.bounds) && e.bounds.length > 0 && e.bounds.every(isSphere))))) p('error', w, 'bounds must be [x, y, z, r], or a list of them (a full-size exhibit\'s)', e);
      if (e.drawnWith != null && !(e.kind === 'full' && getRoom(e.drawnWith))) p('error', w, 'drawnWith must name a registered room (a full-size exhibit\'s)', e);
      if (e.twoSided != null && !(e.kind === 'full' && isPoint(e.twoSided, 2) && !e.spot && !e.on)) p('error', w, 'twoSided must be [x, z] (a full-size exhibit\'s, with a ring that is always there)', e);
      if (e.company != null && !(e.kind === 'full' && isPoint(e.company, 3))) p('error', w, 'company must be [x, y, z] (a full-size exhibit\'s)', e);
      if (e.on != null && !(e.kind === 'full' && typeof e.on === 'function')) p('error', w, 'on must be a function (a full-size exhibit\'s)', e);
      if (e.puzzle != null && e.puzzle !== true) p('error', w, 'puzzle must be true or left out', e);
      if (e.keeps != null && (typeof e.keeps !== 'string' || !e.keeps || e.kind !== 'pedestal')) p('error', w, 'keeps must be text (a pedestal\'s)', e);
      if (e.set != null && !(e.puzzle && ID.test(e.set) && !e.more && !(e.shard && e.shard.given))) p('error', w, 'set must be an id, on a puzzle with one goal and a shard that isn\'t given', e);
      if (e.more != null && !(e.puzzle && e.kind === 'pedestal' && Array.isArray(e.more) && e.more.every(function (g) { return ID.test(g) && !getExhibit(g); }))) p('error', w, 'more must list ids of its own, no exhibit\'s (a pedestal puzzle\'s)', e);
      if (e.puzzle) {
        if (!cd && (typeof pl.goal !== 'string' || !pl.goal)) {
          if (pl.goalOnly) p('error', w, 'goalOnly needs placard.goal', e);
          else if (!e.spot) p('warn', w, 'a puzzle\'s placard should have a goal');
        }
        if (pl.goalArt != null && !(pl.goalArt && typeof pl.goalArt.svg === 'string' && /^<svg[\s>]/.test(pl.goalArt.svg) && typeof pl.goalArt.alt === 'string' && pl.goalArt.alt))
          p('error', w, 'placard.goalArt must be { svg: "<svg …>", alt: text }', e);
        var places = e.reach && Array.isArray(e.reach.places) ? e.reach.places : null;
        if (e.kind === 'full') {
          if (e.noShard != null) { if (e.noShard !== true || e.shard || e.set || e.more) p('error', w, 'noShard must be true, with no shard, set or more', e); }
          else if (places && e.shard == null) { /* the shard rises from the place reached last */ }
          else if (!e.shard || !isPoint(e.shard.at, 3)) p('error', w, 'a full-size puzzle needs shard.at [x, y, z] (only a reach with several places may leave it out)', e);
          else if (e.shard.from != null && !isPoint(e.shard.from, 3)) p('error', w, 'shard.from must be [x, y, z]', e);
          if (e.shard && e.shard.given && (e.spot || e.reach)) p('warn', w, 'a given shard is for a puzzle solved in its views, not a spot or a reach');
        }
        if (e.tokens != null && !(e.kind === 'full' && typeof e.tokens === 'object' && Object.keys(e.tokens).every(function (t) { return ID.test(t) && ['name', 'found', 'placed'].every(function (k) { return e.tokens[t] && typeof e.tokens[t][k] === 'string'; }); })))
          p('error', w, 'tokens must be { id: { name, found, placed } } (text), on a full-size puzzle', e);
        if (e.spot != null) {
          if (e.kind !== 'full') p('error', w, 'only a full-size puzzle can have a spot', e);
          else if (!isPoint(e.spot.eye, 3) || !isPoint(e.spot.look, 3)) p('error', w, 'spot needs eye and look [x, y, z]', e);
          else if (e.spot.hold != null && !(e.spot.hold >= 0)) p('error', w, 'spot: hold must be seconds', e);
        }
        if (e.reach != null) {
          if (e.kind !== 'full') p('error', w, 'only a full-size puzzle can have a reach', e);
          else if (places ? !(places.length > 0 && places.every(function (pl) { return pl && isPoint(pl.at, 3) && (pl.within == null || pl.within > 0); })) : (!isPoint(e.reach.at, 3) || (e.reach.within != null && !(e.reach.within > 0))))
            p('error', w, 'reach needs at [x, y, z] (within: metres, optional), or places: a list of them', e);
        }
      } else if (e.spot != null || e.reach != null || e.shard != null || e.tokens != null || pl.goalOnly || pl.goalArt != null) p('warn', w, 'spot, reach, shard, tokens, goalOnly and goalArt need puzzle: true (ignored)');
    });
    places.forEach(function (d, i) {
      var w = 'place ' + (d.id || '#' + (i + 1)), y = d.way || {};
      d._bad = false;
      if (!d.id || !ID.test(d.id)) p('error', w, 'id must be lowercase-hyphenated', d);
      if (i) p('error', w, 'the museum has room for one place', d);
      if (!getRoom(d.room)) p('error', w, 'room ' + d.room + ' is not registered', d);
      if (!isPoint(y.at, 2) || typeof y.facing !== 'number' || !(y.w > 0) || !(y.spring > 0) || !(y.ring > 0)) p('error', w, 'way must be { at: [x, z], facing, w, spring, ring }', d);
      if (typeof d.build !== 'function') p('error', w, 'missing build()', d);
    });
    return problems.slice();
  }

  // the engine's parts (engine/*.js) and the state they share (script.js runs them)
  var engine = { parts: {}, part: function (name, fn) { engine.parts[name] = fn; } };

  return {
    engine: engine,
    pictures: {},
    room: room,
    exhibit: exhibit,
    place: place,
    places: function () { return places.slice(); },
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
