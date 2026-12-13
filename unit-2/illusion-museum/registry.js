/* Digital Hall of Illusions — rooms and exhibits: window.APPSYCH_MUSEUM
 *
 * The museum grows without rebuilding what exists: every room and every exhibit is its own
 * file that registers itself here, and script.js builds whatever is registered. A new one is a
 * new file plus one <script> line in index.html, in this order:
 *   ../../shared/vendor/three.min.js, registry.js, collision.js, kit.js, traveler.js, fox.js,
 *   rooms/<id>.js…, exhibits/<id>.js…, script.js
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
 *   parent    annexes: the section whose sealed doorway (and future-hallway strip) it opens
 *   bays      wings and annexes with nooks: [{ u: 17, left: "nook", right: "wall" }, …], one per
 *             6 m bay from the hub outward; each side is "nook", "wall" or "door" (a side room).
 *             Pedestal exhibits take a "nook" by { bay, side }; bays count from 1.
 *   outline   required except passages: floor outline polygons for the directory's map,
 *             [[[x, z], [x, z], …], …]; the map draws whatever rooms are registered
 *   warps     [{ id, name, at: [x, y, z], facing, stone }], facing in compass degrees; stone: where
 *             its glowing marker stands, [x, y, z] (default: 1.1 m to the left of at). script.js
 *             builds the stones. Every room but a passage has at least one. Warp ids are unique
 *             across the museum.
 *   start     the hub only: the id of the warp point where a visit starts
 *   build     required: function (ctx) that adds the room to ctx.group and its collision shapes
 *             (walls, floors, columns, anything to walk on or bump into) through ctx.kit's
 *             box()/wbox() or ctx.collide (ctx: below). Colliders are made in build(), not listed
 *             in a field, so a wall's mesh and its shape come from the same numbers.
 *   up        optional: function (p, out) for a place where "down" isn't straight down (the
 *             twisting hall, the upside-down Expectations wing). p is a world point (a
 *             THREE.Vector3); if p is in this place, set out to the unit vector pointing "up"
 *             there and return true; otherwise return false and leave out alone. script.js asks
 *             each room that has one, in directory order (the first true wins); everywhere else
 *             up is straight up (+y). The character, its camera, the fox and the sky light all
 *             follow it (plan, Implementation notes, Changeable "down"). Keep it cheap: it runs
 *             several times a frame.
 *   Room ids so far (the hub's arches and doors name them; a door stays sealed until its room is
 *   registered): hub, balcony, depth, expectations, light-and-color, motion, gestalt-garden,
 *   attention; passages twisting-hall and spiral-stair. Directory order: hub 0, balcony 10,
 *   depth 20, expectations 30, light-and-color 40, motion 50, gestalt-garden 60, attention 70.
 *
 * EXHIBIT — APPSYCH_MUSEUM.exhibit({ … }). Fields:
 *   id        required; lowercase-hyphenated, never changed once live (?exhibit= links use it)
 *   title     required; as on its placard and in the directory ("Hollow mask")
 *   room      required; a room id
 *   kind      required: "pedestal" (a small model in a nook; you jump into its own space) or
 *             "full" (built into the hall; its ring locks the camera to the eye point)
 *   slot      pedestals: { bay: 1, side: "left" }, a "nook" of its room's bays, one exhibit each
 *   ring      full size: { at: [x, y, z], facing } where the player stands and looks
 *   terms     term ids from terms.js (term help on the placard); ced: CED codes
 *   build     required: function (ctx) that adds its model (pedestal) or its piece of the hall
 *             (full) to ctx.group
 *   The view (See it, Reveal it), the cameras and the placard text are settled in step 8,
 *   with the first test exhibits; this file then documents them here.
 *
 * BUILD CONTEXT — what build(ctx) gets:
 *   ctx.THREE   the Three.js namespace
 *   ctx.group   a THREE.Group already in the scene, named after the room or exhibit; add to it
 *   ctx.pal     the art palette as THREE.Color values (style.css's --art-* names without the
 *               prefix, in camelCase: ctx.pal.stoneDark)
 *   ctx.frame   the room's frame (COORDINATES), or frame(0) for the hub; step 8 adds a nook's
 *               frame for pedestals
 *   ctx.room    the room's entry (for an exhibit, the room it stands in)
 *   ctx.quality "high" or "low" when it was built. The setting can change later without a
 *               rebuild, so anything that differs by quality is tagged instead:
 *               obj.userData.quality = "high" or "low", and script.js shows it only at that quality
 *   ctx.rng     a seeded random number function (0 ≤ n < 1), the same every visit
 *   ctx.dev     true with ?dev
 *   ctx.kit     the building kit for this build (kit.js: shared textures and materials, boxes
 *               and arched walls with their collision shapes, the wing kit); script.js merges
 *               what it collected after build()
 *   ctx.collide(shape)   adds a collision shape (collision.js), in world coordinates
 *   ctx.lamp({ at: [x, y, z], color, power, range })   a lamp's light (world coordinates;
 *               color defaults to the palette's lamp). The room builds the lamp's fixture;
 *               script.js lights the few lamps nearest the camera with real lights
 *   ctx.animate(fn)  fn(seconds, dt) runs on each frame drawn (drifting dust); never under
 *               reduced motion, so the scene must look right without it
 *   ctx.hasRoom(id)  whether a room is registered (and has no errors): the hub seals the door
 *               to a section that isn't there yet
 *   ctx.annexes the registered annexes whose parent is this room (a wing's sealed doorway opens
 *               when it has one)
 *   ctx.aimSun(dir, target)   the hub only: the sun shines along −dir (a THREE.Vector3 pointing
 *               toward the sun) and lands on target, through the hole in the dome
 *
 * OTHER
 *   APPSYCH_MUSEUM.rooms(), .exhibits()       registered entries, in directory order
 *   APPSYCH_MUSEUM.getRoom(id), .getExhibit(id)
 *   APPSYCH_MUSEUM.frame(bearing, mirrored)   (COORDINATES)
 *   APPSYCH_MUSEUM.check()                    → list of problems; script.js calls it before
 *                                               building and skips any entry with an error
 *   APPSYCH_MUSEUM.rng(seed)                  a seeded random number function
 *   Added by the other files: .collision (collision.js), .kit (kit.js), .traveler (traveler.js,
 *   the character's model) and .fox (fox.js, the fox's model); each documents itself at its top.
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
      (r.bays || []).forEach(function (b, bi) {
        ['left', 'right'].forEach(function (side) {
          if (SLOTS.indexOf(b[side]) < 0) p('error', w + ', bay ' + (bi + 1), side + ' must be one of ' + SLOTS.join(', '), r);
        });
      });
    });
    if (hubs !== 1) problems.push({ level: 'error', where: 'rooms', text: 'there must be exactly one hub (found ' + hubs + ')' });
    rooms.forEach(function (r) {
      if (r.kind === 'annex' && r.parent && !getRoom(r.parent)) p('error', 'room ' + r.id, 'parent ' + r.parent + ' is not a room', r);
    });

    var T = window.APPSYCH_TOPICS && window.APPSYCH_TERMS ? window.APPSYCH_TOPICS : null;   // term help needs terms.js (step 8)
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
      } else if (e.kind === 'full') {
        if (!e.ring || !isPoint(e.ring.at, 3)) p('error', w, 'ring.at must be [x, y, z]', e);
      }
      if (!Array.isArray(e.terms)) p('warn', w, 'missing terms');
      else if (T) e.terms.forEach(function (t) { if (!T.getTerm(t)) p('warn', w, 'unknown term ' + t); });
      if (!Array.isArray(e.ced) || !e.ced.length) p('warn', w, 'missing ced codes');
    });
    return problems.slice();
  }

  return {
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
    rng: rng,
    check: check
  };
})();
