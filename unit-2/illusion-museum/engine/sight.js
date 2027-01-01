/* Hall of Illusions — engine part "sight": which rooms are drawn. Each frame, before the museum
   is drawn, see(camera) works out what the camera can see and hides the groups of every other
   room and of the exhibits in them, so a room behind a wall costs nothing.
   How it decides:
   - Rooms are joined by openings, their portals (registry.js, ROOM: a room names the opening it
     is entered through). From the room the camera is in, a neighbour is in sight only if its
     opening's rectangle is inside what the camera sees; what can be seen beyond it is narrowed to
     that opening (the view is clipped to the part of the rectangle in view, and the next
     openings are tested against that), and so on through as many openings as are in line.
   - "The room the camera is in" is every room whose floor outline holds it, and both sides of
     any opening closer than NEAR (a camera in an arch's passage is in neither outline). If that
     leaves none, the camera that follows the Traveler has swung out past the edge of the floor
     she stands on (the observation deck's parapets are low, and the camera goes out over them):
     the rooms she is in are used instead, with the camera's own eye and view, and with any
     open room next door that is in the picture (out there the camera sees its walls from
     outside, not only through the openings between the two). For any other camera outside
     every floor (a view's, ?dev's free camera) everything is drawn.
   - A room without portals is never hidden, and looking from inside it nothing is hidden: a new
     room is never missing because it forgot to say.
   - A room open to the sky (kind "space", unless roofed: true) sees other rooms' outsides over
     its walls: while it is in sight, every room is drawn except those in its unseen list (the
     first such room a line of sight crosses: the camera's own, or the first one seen through an
     opening; what shows beyond a second open room shows from a point in the first). While the
     open room itself shows only through openings (the garden through its door, from the
     rotunda), whatever shows over its walls shows through one of them too: a room is then drawn
     only if a box round it and its exhibits (reach, at setup()) is in what one of those openings
     shows. A room seen only from outside is drawn with its full-size exhibits (one can stand
     outside its room's walls, as the Ames room does), each tested the same way, but without its
     pedestals' models, which never show, and (a roofed wing or gallery) without its lamps'
     flames and glows (INNER, at setup()). A room whose outside shows from only part of the open rooms says from
     where (ROOM outside).
   - Every exhibit has a place: a box round everything its build made, worked out at setup() with PAD to spare, or what
     it says itself (EXHIBIT bounds: a sphere round all of it, or a few spheres; an exhibit whose pieces travel beyond
     where they were built gives one). While its room shows only through openings, the exhibit is drawn only if its
     place is in what one of them shows (placeSeen()): the projector, on the wall beside Motion's apse, shows through
     the wing's arch from the middle of the rotunda but not from the balcony, and a pedestal's nook to one side of a
     wing doesn't show from across the rotunda.
     An exhibit whose pieces reach out of its own room into the next says so (EXHIBIT drawnWith) and goes by that room.
   - An open room beside another open room (the observation deck, beyond the garden's far wall) is seen through its gate
     and over that wall. Its portals say both: the gate's rectangle, and rectangles standing on the wall's top (a
     portal's v puts one off the room's axis), so that every line of sight from one room to the other crosses one of
     them. Each then goes in the other's unseen list, and what shows is worked out as through any opening. The wall
     between them is the inner room's, so from the outer room the inner one must be in sight wherever that wall's
     outer face is: one more rectangle across the whole of that face, looked through from the outer room only (a
     portal's out).
   - Seen from the second place (engine/place.js), the museum shows only through the opening between the two: see() is
     then told the opening's room and the part of the opening in the picture, and works as if looking into that room
     through a portal there. sightShows() says whether a box in a room is in what the last see() found (the
     opening itself, from the museum's side: beyond a wall, nothing is drawn through it).
   - An opening can be shut by a door of the room that names it (a portal's shut): nothing is looked for through it from
     inside that room meanwhile. From the other side it still counts, since the door is that room's.
   - Or by a door that stands between the two (a portal's closed): then neither room looks for the other through it. The
     door itself is a mesh marked userData.between, drawn while either room is in sight and the door is in what the
     openings show of it.
   - A room under the ground (ROOM top) shows from nowhere else and nothing shows from it: with the camera in it, it alone is
     drawn, without the pieces marked always and without the sun's shadow map.
   - The exhibit that's open, and its room, are always drawn. So is any piece a room marks
     userData.always (the ground outside, rooms/hub.js: walls meet floors with hairline gaps
     here and there, and a pixel of sky through one shows where a pixel of ground doesn't;
     the outside of the spiral stair's tower, which shows through the hole in the dome and
     through such gaps).
   Shadows don't depend on any of it: script.js draws the sun's shadow map first with every room
   showing (shadowPass() here, which says how), then hides what's out of sight for the picture. A hidden room
   that stopped casting would let the sun through its arch onto the rotunda's floor. Since every
   room casts in every frame, the rooms' caster meshes (kit.js, CASTERS) are joined into one a side
   for the whole museum (joinCasters()): a new room adds no draw calls to the shadow map.
   Owns E.sight: { on, places() } (?dev: __museum.sight(false) draws everything, to compare; places() lists every
   exhibit's place beside the box round its pieces as they are now, for scripted checks), and
   E.sightDrawn (the ids of the rooms drawn in the last frame, for the readout and scripted checks).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the
   state they share (APPSYCH_MUSEUM.engine). The first lines take what this part uses from E
   (from earlier parts; a later part's, or a value that changes, is read as E.<name> where it's
   used), then share this part's functions; E.<name> = … in the code is shared state it owns.
   Pitfalls: a portal's rectangle must cover its whole opening (an arch's is as wide as the arch
   and as high as its top; MARGIN is added all round), and must be a cross-section every line of
   sight through the opening crosses, and nothing of the room may be built on the near side of it. A ring that is
   there only some of the time (EXHIBIT on) is in its exhibit's group, so the exhibit's bounds must hold it. An
   exhibit's box is worked out when the museum is built and again each time the exhibit closes (it only grows): a
   piece that moves by itself in the hall, by its matrix, its instances or its vertices, must stay inside it (PAD
   covers a sway of a few centimetres), or the exhibit gives bounds. Hidden pieces are measured too, so one kept
   far from its exhibit until it's shown makes a box that is rarely out of sight: keep it at the exhibit. To check a new room, portal or anything tall enough to be seen over a wall, draw frames
   with and without hiding and compare them (__museum.sightDiff()). A room on another floor (the balcony) shares the hub's
   outline, so the camera counts as in both.
   Where to change what: how near an opening counts as inside it, NEAR; the slack round a
   portal, MARGIN; how many openings deep it looks, DEPTH; the slack round an exhibit's and a room's box, PAD. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('sight', function (E, M) {
  'use strict';
  var THREE = E.THREE, V3 = E.V3, renderer = E.renderer, scene = E.scene, sun = E.sun;
  E.see = see; E.shadowPass = shadowPass; E.sightSetup = setup; E.sightShows = shows;

  var NEAR = 3;        // m: closer than this to an opening, the camera counts as on both sides of it
  var MARGIN = 0.15;   // m added round every portal's rectangle
  var DEPTH = 6;       // openings in a row it will look through
  var PAD = 0.3;       // m added all round the box round an exhibit's pieces, and round a room's
  var INNER = ['flame', 'glow'];   // the kit's materials that only ever show inside a roofed room (not its floors: a slab's edge shows at the foot of the wall outside)
  E.sight = { on: true, places: places };
  E.sightDrawn = [];

  var rooms = [], byId = {}, exhibits = [], links = [], between = [], loose = [], casters = [], above = [], ready = false;
  var _proj = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _frustum = new THREE.Frustum(), _eye = new V3();
  var _a = new V3(), _b = new V3(), _c = new V3(), _at = new V3(), _box = new THREE.Box3();
  var overAll = false, overViews = [];   // this frame: what shows over the walls of the open rooms in sight (see())
  var wasOpen = null;                    // the exhibit that was open at the last frame

  /* Once the museum is built (script.js): the rooms' groups, their exhibits' groups and the openings between them */
  function setup(roomGroups, exhibitGroups) {
    rooms = []; byId = {}; links = [];
    M.rooms().forEach(function (r) {
      if (r._bad || !roomGroups[r.id]) return;
      var n = { id: r.id, def: r, group: roomGroups[r.id], mapped: Array.isArray(r.portals), open: r.kind === 'space' && !r.roofed, unseen: r.unseen || [], links: [], state: 0, views: [] };
      rooms.push(n); byId[r.id] = n;
    });
    rooms.forEach(function (n) {
      (n.def.portals || []).forEach(function (p) {
        var to = byId[p.to];
        if (!to) return;   // check() has said so
        var f = M.frame(n.def.bearing || 0), hw = p.w / 2 + MARGIN, y0 = (p.y || 0) - MARGIN, y1 = (p.y || 0) + p.h + MARGIN;
        var l = f.at(p.at, (p.v || 0) - hw), r = f.at(p.at, (p.v || 0) + hw);
        var link = { a: n, b: to, out: p.out === true, shut: p.shut || null, closed: p.closed || null, quad: [new V3(l[0], y0, l[1]), new V3(r[0], y0, r[1]), new V3(r[0], y1, r[1]), new V3(l[0], y1, l[1])] };
        link.normal = new V3().crossVectors(_a.subVectors(link.quad[1], link.quad[0]), _b.subVectors(link.quad[3], link.quad[0])).normalize();
        links.push(link); n.links.push(link); if (!link.out) to.links.push(link);   // (out: looked through from the room that names it only)
      });
    });
    // a roofed room seen only from outside, over an open room's walls (state 1): what's inside it can't show, so its
    // lamps' flames and glows (the kit's merged meshes, by their material) are left undrawn then.
    // Not an upside-down room (its floor is its roof), a passage or the hub (built their own way)
    rooms.forEach(function (n) {
      var d = n.def;
      var kits = !(n.open || typeof d.inverted === 'number' || ['wing', 'annex', 'space'].indexOf(d.kind) < 0);
      // (and in any room, a mesh that says it shows only from inside: userData.inner)
      n.inner = n.group.children.filter(function (o) { return o.isMesh && !o.userData.quality && !o.userData.always && (o.userData.inner || (kits && INNER.concat(n.def.inner || []).indexOf(o.material.name) >= 0)); });
    });
    // a piece marked userData.always moves out of its room's group, so it's drawn whatever is in sight
    var always = [];
    rooms.forEach(function (n) { n.group.traverse(function (o) { if (o.userData.always) always.push(o); }); });
    always.forEach(function (o) { scene.attach(o); });
    above = always;
    // and one marked userData.between (a door): it's drawn while its own room or the one its opening leads to is in sight
    between = [];
    rooms.forEach(function (n) { n.group.traverse(function (o) { if (o.userData.between && byId[o.userData.between]) between.push({ mesh: o, a: n, b: byId[o.userData.between] }); }); });
    between.forEach(function (x) {   // (its box from the sphere the mesh gives, which holds it however it moves)
      scene.attach(x.mesh); x.mesh.updateMatrixWorld(true);
      if (!x.mesh.geometry.boundingSphere) x.mesh.geometry.computeBoundingSphere();
      x.box = x.mesh.geometry.boundingSphere.clone().applyMatrix4(x.mesh.matrixWorld).getBoundingBox(new THREE.Box3());
    });
    // where each exhibit is: the spheres it gives, or a box round all it built. Where each room reaches: a box round
    // what's left in its group and round its exhibits (one can stand outside its room's walls)
    rooms.forEach(function (n) { n.reach = boxOf(n.group); });
    exhibits = exhibitGroups.map(function (x) {
      var b = x.show.def.bounds, e = { room: byId[x.show.def.drawnWith || x.room], group: x.group, show: x.show, spheres: b ? (typeof b[0] === 'number' ? [b] : b) : null, box: null };
      if (!e.room) return e;
      if (e.spheres) e.spheres.forEach(function (c) { if (e.room.reach) e.room.reach.expandByPoint(_a.set(c[0] - c[3], c[1] - c[3], c[2] - c[3])).expandByPoint(_a.set(c[0] + c[3], c[1] + c[3], c[2] + c[3])); });
      else { e.box = boxOf(x.group); if (e.box && e.room.reach) e.room.reach.union(e.box); else e.room.reach = null; }
      return e;
    }).filter(function (x) { return x.room; });
    // what's never left out for being off screen and casts no shadow (motes, dust, puzzle pieces) would be drawn by
    // shadowPass()'s camera for nothing: it's hidden for that render
    loose = [];
    scene.traverse(function (o) { if ((o.isMesh || o.isPoints || o.isLine) && o.frustumCulled === false && !o.castShadow) loose.push(o); });
    // each room's and exhibit's casting pieces as one unseen mesh a side (kit.js, CASTERS): shown only for shadowPass()
    casters = [];
    scene.traverse(function (o) { if (o.userData.caster) casters.push(o); });
    casters = joinCasters(casters, roomGroups);
    ready = true;
  }

  // the box round everything in a group that the museum's camera can draw (layer 0; a piece on layer 1 alone shows only
  // in its exhibit's alone views), hidden or shown, with PAD to spare: every vertex where it is now, and each instance.
  // null if it holds nothing that can be measured: such a group is never left out for where it is
  function boxOf(group) {
    var box = new THREE.Box3();
    group.updateWorldMatrix(true, true);
    group.traverse(function (o) {
      if (!o.geometry || !(o.layers.mask & 1)) return;
      if (o.isInstancedMesh) { o.computeBoundingBox(); box.union(_box.copy(o.boundingBox).applyMatrix4(o.matrixWorld)); return; }
      var p = o.geometry.attributes.position;
      for (var i = 0; p && i < p.count; i++) box.expandByPoint(_a.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
    });
    if (box.isEmpty() || !isFinite(box.min.x + box.min.y + box.min.z + box.max.x + box.max.y + box.max.z)) return null;
    return box.expandByScalar(PAD);
  }
  // an exhibit's box, and its room's reach, grow to hold its pieces where they are now (a puzzle's, wherever the
  // player left them)
  function grow(x) {
    var now = x.box && boxOf(x.group);
    if (!now) return;
    x.box.union(now);
    if (x.room.reach) x.room.reach.union(now);
  }
  // scripted checks: every exhibit's place ({ id, room, spheres } or { id, room, box: [min, max] }) with now, the box
  // round its pieces as they are at this moment (PAD and all)
  function places() {
    return exhibits.map(function (x) {
      var now = boxOf(x.group);
      return { id: x.show.def.id, room: x.room.id, spheres: x.spheres, box: x.box && [x.box.min.toArray(), x.box.max.toArray()], now: now && [now.min.toArray(), now.max.toArray()] };
    });
  }

  /* The rooms' caster meshes as one mesh a side for the whole museum. Every room's are shown together whenever
     the shadow map is drawn, whatever is in sight, and all are plain positions in world coordinates, so joined
     they draw the same triangles from the same sides (the same shadows to the pixel) in 3 draw calls instead of
     2 for every room: a new room adds nothing to them. An exhibit's stay its own: an alone view puts its
     exhibit's group on its own layer, and only that group's casters may shadow it (shadowPass(), below). */
  function joinCasters(list, roomGroups) {
    var mine = {}, bySide = {}, out = [];
    Object.keys(roomGroups).forEach(function (id) { mine[roomGroups[id].uuid] = true; });
    list.forEach(function (c) {
      if (!c.parent || !mine[c.parent.uuid]) { out.push(c); return; }
      var side = c.material.shadowSide, e = bySide[side] || (bySide[side] = { mat: c.material, parts: [], n: 0 });
      c.updateWorldMatrix(true, false);
      e.parts.push(c); e.n += c.geometry.attributes.position.array.length;
    });
    Object.keys(bySide).forEach(function (side) {
      var e = bySide[side], arr = new Float32Array(e.n), o = 0;
      e.parts.forEach(function (c) {
        var a = c.geometry.attributes.position.array, from = o;
        arr.set(a, o); o += a.length;
        if (!c.matrixWorld.equals(_proj.identity())) for (var i = from; i < o; i += 3) { _a.fromArray(arr, i).applyMatrix4(c.matrixWorld); _a.toArray(arr, i); }
        c.parent.remove(c);   // never drawn (its positions may be a drawn mesh's own), so nothing to free
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      var m = new THREE.Mesh(g, e.mat);
      m.name = 'caster'; m.castShadow = true; m.visible = false; m.userData.caster = true;
      scene.add(m); out.push(m);
    });
    return out;
  }

  /* The sun's shadow map, drawn with every room showing (see the header). script.js calls it before see().
     Three.js draws shadow maps only inside render(), from whatever is showing then, so this is a render of its
     own: every room showing, through a camera that sees nothing (far above, looking at a few centimetres of
     air), into a 1-pixel target. Only the shadow map comes of it; the picture's render then leaves the map alone */
  var nowhere = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02), speck = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  nowhere.position.set(0, 1e5, 0); nowhere.lookAt(0, 2e5, 1);
  function shadowPass(camera) {
    var sm = renderer.shadowMap;
    if (!sm.enabled || !sun.castShadow || (sun.shadow.map && E.underAt(camera.position))) return;   // (under the ground there is no sun, and nothing of what casts shows)
    for (var i = 0; i < rooms.length; i++) rooms[i].group.visible = true;
    for (i = 0; i < exhibits.length; i++) exhibits[i].group.visible = true;
    for (i = 0; i < loose.length; i++) { loose[i].userData.shown = loose[i].visible; loose[i].visible = false; }
    for (i = 0; i < casters.length; i++) casters[i].visible = true;
    nowhere.layers.mask = camera.layers.mask;   // an exhibit's alone view casts only its own shadows
    sm.autoUpdate = true;
    renderer.setRenderTarget(speck);
    renderer.render(scene, nowhere);
    renderer.setRenderTarget(null);
    sm.autoUpdate = false;
    for (i = 0; i < loose.length; i++) loose[i].visible = loose[i].userData.shown;
    for (i = 0; i < casters.length; i++) casters[i].visible = false;
  }

  // how far p is from a portal's rectangle
  function distTo(link, p) {
    var q = link.quad, u = _a.subVectors(q[1], q[0]), v = _b.subVectors(q[3], q[0]), d = _c.subVectors(p, q[0]);
    var ul = u.length(), vl = v.length(), s = Math.max(0, Math.min(ul, d.dot(u) / ul)), t = Math.max(0, Math.min(vl, d.dot(v) / vl));
    var n = d.dot(link.normal), du = d.dot(u) / ul - s, dv = d.dot(v) / vl - t;
    return Math.sqrt(n * n + du * du + dv * dv);
  }
  function inPoly(x, z, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  function holds(n, p) {
    var o = n.def.outline;
    if (!o || n.def.top != null) return false;   // (a room under the ground: see())
    for (var k = 0; k < o.length; k++) if (inPoly(p.x, p.z, o[k])) return true;
    return false;
  }
  // the part of a polygon (a list of V3) on the inner side of each plane ({ n, d }: n·p + d ≥ 0 is inside)
  function clip(poly, planes) {
    for (var i = 0; i < planes.length && poly.length >= 3; i++) {
      var pl = planes[i], out = [];
      for (var k = 0; k < poly.length; k++) {
        var p = poly[k], q = poly[(k + 1) % poly.length], dp = pl.n.dot(p) + pl.d, dq = pl.n.dot(q) + pl.d;
        if (dp >= 0) out.push(p);
        if ((dp >= 0) !== (dq >= 0)) out.push(new V3().lerpVectors(p, q, dp / (dp - dq)));
      }
      poly = out;
    }
    return poly.length >= 3 ? poly : null;
  }
  // the planes through the eye and each edge of a polygon, facing in
  function through(eye, poly, near) {
    var planes = near ? [near] : [], centre = new V3();
    poly.forEach(function (p) { centre.add(p); });
    centre.multiplyScalar(1 / poly.length);
    for (var k = 0; k < poly.length; k++) {
      var n = new V3().crossVectors(_a.subVectors(poly[k], eye), _b.subVectors(poly[(k + 1) % poly.length], eye));
      if (n.lengthSq() < 1e-12) continue;   // an edge in line with the eye narrows nothing
      n.normalize();
      var d = -n.dot(eye);
      if (n.dot(centre) + d < 0) { n.negate(); d = -d; }
      planes.push({ n: n, d: d });
    }
    return planes;
  }
  // look out of room n through its openings, with what's in sight narrowed to planes. sky: the line of sight has
  // already crossed a room open to the sky (the camera's own, or one on the way here)
  function look(n, planes, eye, near, from, depth, sky) {
    for (var i = 0; i < n.links.length; i++) {
      var link = n.links[i];
      if (link === from || (link.shut && link.a === n && link.shut()) || (link.closed && link.closed())) continue;
      var other = link.a === n ? link.b : link.a;
      if (other.state === 2 && other.full) continue;   // already looked out of with the whole view
      var part = clip(link.quad, planes);
      if (!part) continue;
      other.state = 2;
      if (other.open && !sky) other.over = true;       // the first open room on the way: other rooms show over its walls
      var narrowed = other.mapped ? through(eye, part, near) : planes;
      if (other.mapped) other.views.push(narrowed); else other.full = true;   // (what of the room each opening shows: placeSeen())
      if (depth < DEPTH) look(other, narrowed, eye, near, link, depth + 1, sky || other.open);
    }
  }

  // whether a box, or any of a list of spheres ([x, y, z, r]), reaches into what any of the views shows (a view: the
  // planes through the eye and the edges of an opening, look())
  function inViews(box, spheres, views) {
    for (var v = 0; v < views.length; v++) {
      var planes = views[v], k, inside;
      if (box) {
        for (k = 0, inside = true; k < planes.length && inside; k++) {
          var n = planes[k].n;   // the box's corner farthest along the plane's normal
          if (n.x * (n.x > 0 ? box.max.x : box.min.x) + n.y * (n.y > 0 ? box.max.y : box.min.y) + n.z * (n.z > 0 ? box.max.z : box.min.z) + planes[k].d < 0) inside = false;
        }
        if (inside) return true;
      }
      else for (var s = 0; s < spheres.length; s++) {
        var c = spheres[s];
        for (k = 0, inside = true; k < planes.length && inside; k++) if (planes[k].n.x * c[0] + planes[k].n.y * c[1] + planes[k].n.z * c[2] + planes[k].d < -c[3]) inside = false;
        if (inside) return true;
      }
    }
    return false;
  }
  function betweenSeen(n, box) { return n.state === 2 && (n.full || !n.views.length || inViews(box, null, n.views)); }
  // an exhibit in a room that shows only through openings: whether its place (its bounds, or the box round it) is in
  // what any of them shows. In a room the camera is in, or one that shows some other way, it's drawn
  function placeSeen(x) {
    var n = x.room;
    if (n.full || !n.views.length || !(x.box || x.spheres)) return true;
    return inViews(x.box, x.spheres, n.views);
  }
  // an exhibit in a room seen only from outside, over an open room's walls: whether its place is in what shows there
  function overSeen(x) {
    return overAll || !(x.box || x.spheres) || inViews(x.box, x.spheres, overViews);
  }

  // whether a box in a room is in what the last see() found
  function shows(id, box) {
    var n = byId[id];
    if (!ready || !n || !E.sight.on) return true;
    return n.state === 2 ? n.full || !n.views.length || inViews(box, null, n.views) : n.state === 1 && (overAll || inViews(box, null, overViews));
  }

  /* Hide what the camera can't see. state: 0 hidden, 1 its outside only (seen over an open room's walls), 2 in sight.
     via: { room, poly }, when the camera is in the second place: it looks into that room through that opening */
  function see(camera, via) {
    if (!ready) return;
    var i, n;
    for (i = 0; i < rooms.length; i++) { rooms[i].state = E.sight.on ? 0 : 2; rooms[i].full = false; rooms[i].over = false; rooms[i].views.length = 0; }
    overAll = !E.sight.on; overViews.length = 0;
    if (E.sight.on) {
      camera.updateMatrixWorld();
      _eye.setFromMatrixPosition(camera.matrixWorld);
      _frustum.setFromProjectionMatrix(_proj.multiplyMatrices(camera.projectionMatrix, _inv.copy(camera.matrixWorld).invert()));
      var planes = _frustum.planes.map(function (p) { return { n: p.normal.clone(), d: p.constant }; });
      var near = planes[5] || null, start = [], sky = false, at = _eye;
      // (outside every floor and away from every opening, the camera that follows the Traveler takes the rooms she is in)
      var under = E.underAt(_eye);
      if (under) start.push(byId[under.id]);   // (nothing else shows from down there)
      for (i = 0; i < above.length; i++) above[i].visible = !under;
      if (via) {
        n = byId[via.room]; planes = through(_eye, via.poly, near);
        n.views.push(planes); n.over = n.open; sky = n.open;
        start.push(n);
      }
      for (var pass = 0; pass < 2 && !start.length; pass++) {
        if (pass) { if (E.free || E.mode !== 'walk' || !E.ctl) break; at = _at.copy(E.place.at()).addScaledVector(E.ctl.upS, 1); }
        for (i = 0; i < rooms.length; i++) if (holds(rooms[i], at)) { start.push(rooms[i]); if (rooms[i].open) { rooms[i].over = true; sky = true; } }
        // (beside an opening, the room on its other side counts too. If that one is open to the sky and the camera's own
        // isn't, other rooms show over its walls; if the camera's own is, its list already says what shows)
        for (i = 0; i < links.length; i++) if (!links[i].out && !(links[i].closed && links[i].closed()) && !(links[i].shut && links[i].shut() && holds(links[i].a, at)) && distTo(links[i], at) < NEAR) { start.push(links[i].a, links[i].b); }
        // (out past the edge of an open room's floor, an open room next door shows wherever it is in the picture, not
        // only through the openings between the two: the garden's far wall from beside the observation deck)
        if (pass) for (i = start.length - 1; i >= 0; i--) if (start[i].open) for (var j = 0; j < start[i].links.length; j++) {
          var next = start[i].links[j].a === start[i] ? start[i].links[j].b : start[i].links[j].a;
          if (next.open && start.indexOf(next) < 0 && (!next.reach || inViews(next.reach, null, [planes]))) start.push(next);
        }
      }
      if (!sky) for (i = 0; i < start.length; i++) if (start[i].open) start[i].over = true;
      if (!start.length || start.some(function (s) { return !s.mapped; })) for (i = 0; i < rooms.length; i++) rooms[i].state = 2;
      else {
        for (i = 0; i < start.length; i++) { start[i].state = 2; start[i].full = !via; }
        // a room that hasn't said how it's entered is always drawn, and looked out of with the whole view
        for (i = 0; i < rooms.length; i++) if (!rooms[i].mapped) { rooms[i].state = 2; rooms[i].full = true; rooms[i].over = rooms[i].open; if (start.indexOf(rooms[i]) < 0) start.push(rooms[i]); }
        for (i = 0; i < start.length; i++) look(start[i], planes, _eye, near, null, 0, sky || start[i].open);
        // over an open room's walls: every room's outside but those it says can't be seen. Only the first open room a line
        // of sight crosses (over): what shows beyond a second one shows from a point in the first, which its list covers.
        // An open room that shows only through openings shows no more over its walls than those openings hold
        for (i = 0; i < rooms.length; i++) {
          n = rooms[i];
          if (n.state !== 2 || !n.over) continue;
          var whole = n.full || !n.views.length;
          if (whole) overAll = true; else for (var w = 0; w < n.views.length; w++) overViews.push(n.views[w]);
          for (var k = 0; k < rooms.length; k++) if (rooms[k].state === 0 && rooms[k].def.top == null && n.unseen.indexOf(rooms[k].id) < 0 && (!rooms[k].def.outside || rooms[k].def.outside(_eye)) && (whole || !rooms[k].reach || inViews(rooms[k].reach, null, n.views))) rooms[k].state = 1;
        }
      }
      if (E.open && E.viewing && byId[E.open.def.room]) byId[E.open.def.room].state = 2;
    }
    E.sightDrawn.length = 0;
    for (i = 0; i < rooms.length; i++) {
      n = rooms[i];
      n.group.visible = n.state > 0; if (n.state > 0) E.sightDrawn.push(n.id);
      for (var q = 0; q < n.inner.length; q++) n.inner[q].visible = n.state !== 1;
    }
    for (i = 0; i < between.length; i++) between[i].mesh.visible = betweenSeen(between[i].a, between[i].box) || betweenSeen(between[i].b, between[i].box);
    // (the exhibit that has just closed may have left its pieces somewhere new)
    if (wasOpen && wasOpen !== E.open) for (i = 0; i < exhibits.length; i++) if (exhibits[i].show === wasOpen) grow(exhibits[i]);
    wasOpen = E.open;
    // an alone view (script.js, alone()) draws the open exhibit only: other exhibits keep pieces on its layer too
    var alone = !(camera.layers.mask & 1);
    // (an open exhibit can name others that would stand in its views' way: registry.js, EXHIBIT without)
    var without = E.viewing && E.open && E.open.kind === 'full' && E.open.def.without || [];
    for (i = 0; i < exhibits.length; i++) {
      var x = exhibits[i];
      x.group.visible = !(alone && E.open !== x.show) && without.indexOf(x.show.def.id) < 0 && ((x.room.state === 2 && (!E.sight.on || placeSeen(x))) || (x.room.state === 1 && x.show.kind === 'full' && !x.show.def.indoors && overSeen(x)) || (E.viewing && E.open === x.show));
    }
  }
});
