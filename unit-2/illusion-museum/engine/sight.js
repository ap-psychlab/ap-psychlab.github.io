/* Hall of Illusions — engine part "sight": which rooms are drawn. Each frame, before the museum
   is drawn, see(camera) works out what the camera can see and hides the groups of every other
   room and of the exhibits in them, so a room behind a wall costs nothing (step 12a: every room
   in the camera's field of view used to be drawn and then covered by the rotunda's walls).
   How it decides:
   - Rooms are joined by openings, their portals (registry.js, ROOM: a room names the opening it
     is entered through). From the room the camera is in, a neighbour is in sight only if its
     opening's rectangle is inside what the camera sees; what can be seen beyond it is narrowed to
     that opening (the view is clipped to the part of the rectangle in view, and the next
     openings are tested against that), and so on through as many openings as are in line.
   - "The room the camera is in" is every room whose floor outline holds it, and both sides of
     any opening closer than NEAR (a camera in an arch's passage is in neither outline). If that
     leaves none (a ?dev camera outside the walls), everything is drawn.
   - A room without portals is never hidden, and looking from inside it nothing is hidden: a new
     room is never missing because it forgot to say.
   - A room open to the sky (kind "space", unless roofed: true) sees other rooms' outsides over
     its walls: while it is in sight, every room is drawn except those in its unseen list. A
     room seen only from outside is drawn with its full-size exhibits (one can stand outside its
     room's walls, as the Ames room does) but without its pedestals' models, which never show,
     and (a roofed wing or gallery) without its lamps' flames and glows (INNER, at setup()).
   - The exhibit that's open, and its room, are always drawn. So is any piece a room marks
     userData.always (the ground outside, rooms/hub.js: walls meet floors with hairline gaps
     here and there, and a pixel of sky through one shows where a pixel of ground doesn't;
     the outside of the spiral stair's tower, which shows through the hole in the dome and
     through such gaps).
   Shadows don't depend on any of it: script.js draws the sun's shadow map first with every room
   showing (shadowPass() here, which says how), then hides what's out of sight for the picture. A hidden room
   that stopped casting would let the sun through its arch onto the rotunda's floor.
   Owns E.sight: { on } (?dev: __museum.sight(false) draws everything, to compare), and
   E.sightDrawn (the ids of the rooms drawn in the last frame, for the readout and the tests).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the
   state they share (APPSYCH_MUSEUM.engine). The first lines take what this part uses from E
   (from earlier parts; a later part's, or a value that changes, is read as E.<name> where it's
   used), then share this part's functions; E.<name> = … in the code is shared state it owns.
   Pitfalls: a portal's rectangle must cover its whole opening (an arch's is as wide as the arch
   and as high as its top; MARGIN is added all round), and must be a cross-section every line of
   sight through the opening crosses. The check that keeps this honest is the saved test
   script's "sight" group: from many places and directions it draws the frame with and without
   hiding and compares every pixel; run it after adding a room, a portal or anything tall enough
   to be seen over a wall. Rooms on other floors (the balcony, the basement) share the hub's
   outline, so the camera counts as in all of them until outlines have heights (step 11c).
   Where to change what: how near an opening counts as inside it, NEAR; the slack round a
   portal, MARGIN; how many openings deep it looks, DEPTH. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('sight', function (E, M) {
  'use strict';
  var THREE = E.THREE, V3 = E.V3, renderer = E.renderer, scene = E.scene, sun = E.sun;
  E.see = see; E.shadowPass = shadowPass; E.sightSetup = setup;

  var NEAR = 3;        // m: closer than this to an opening, the camera counts as on both sides of it
  var MARGIN = 0.15;   // m added round every portal's rectangle
  var DEPTH = 6;       // openings in a row it will look through
  var INNER = ['flame', 'glow'];   // the kit's materials that only ever show inside a roofed room (not its floors: a slab's edge shows at the foot of the wall outside)
  E.sight = { on: true };
  E.sightDrawn = [];

  var rooms = [], byId = {}, exhibits = [], links = [], loose = [], casters = [], ready = false;
  var _proj = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _frustum = new THREE.Frustum(), _eye = new V3();
  var _a = new V3(), _b = new V3(), _c = new V3();

  /* Once the museum is built (script.js): the rooms' groups, their exhibits' groups and the openings between them */
  function setup(roomGroups, exhibitGroups) {
    rooms = []; byId = {}; links = [];
    M.rooms().forEach(function (r) {
      if (r._bad || !roomGroups[r.id]) return;
      var n = { id: r.id, def: r, group: roomGroups[r.id], mapped: Array.isArray(r.portals), open: r.kind === 'space' && !r.roofed, unseen: r.unseen || [], links: [], state: 0 };
      rooms.push(n); byId[r.id] = n;
    });
    rooms.forEach(function (n) {
      (n.def.portals || []).forEach(function (p) {
        var to = byId[p.to];
        if (!to) return;   // check() has said so
        var f = M.frame(n.def.bearing || 0), hw = p.w / 2 + MARGIN, y0 = (p.y || 0) - MARGIN, y1 = (p.y || 0) + p.h + MARGIN;
        var l = f.at(p.at, -hw), r = f.at(p.at, hw);
        var link = { a: n, b: to, quad: [new V3(l[0], y0, l[1]), new V3(r[0], y0, r[1]), new V3(r[0], y1, r[1]), new V3(l[0], y1, l[1])] };
        link.normal = new V3().crossVectors(_a.subVectors(link.quad[1], link.quad[0]), _b.subVectors(link.quad[3], link.quad[0])).normalize();
        links.push(link); n.links.push(link); to.links.push(link);
      });
    });
    // a roofed room seen only from outside, over an open room's walls (state 1): what's inside it can't show, so its
    // lamps' flames and glows (the kit's merged meshes, by their material) are left undrawn then.
    // Not an upside-down room (its floor is its roof), a passage or the hub (built their own way)
    rooms.forEach(function (n) {
      var d = n.def;
      n.inner = n.open || typeof d.inverted === 'number' || ['wing', 'annex', 'space'].indexOf(d.kind) < 0 ? [] :
        n.group.children.filter(function (o) { return o.isMesh && !o.userData.quality && !o.userData.always && INNER.indexOf(o.material.name) >= 0; });
    });
    exhibits = exhibitGroups.map(function (x) { return { room: byId[x.room], group: x.group, show: x.show }; }).filter(function (x) { return x.room; });
    // a piece marked userData.always moves out of its room's group, so it's drawn whatever is in sight
    var always = [];
    rooms.forEach(function (n) { n.group.traverse(function (o) { if (o.userData.always) always.push(o); }); });
    always.forEach(function (o) { scene.attach(o); });
    // what's never left out for being off screen and casts no shadow (motes, dust, puzzle pieces) would be drawn by
    // shadowPass()'s camera for nothing: it's hidden for that render
    loose = [];
    scene.traverse(function (o) { if ((o.isMesh || o.isPoints || o.isLine) && o.frustumCulled === false && !o.castShadow) loose.push(o); });
    // each room's and exhibit's casting pieces as one unseen mesh a side (kit.js, CASTERS): shown only for shadowPass()
    casters = [];
    scene.traverse(function (o) { if (o.userData.caster) casters.push(o); });
    ready = true;
  }

  /* The sun's shadow map, drawn with every room showing (see the header). script.js calls it before see().
     Three.js draws shadow maps only inside render(), from whatever is showing then, so this is a render of its
     own: every room showing, through a camera that sees nothing (far above, looking at a few centimetres of
     air), into a 1-pixel target. Only the shadow map comes of it; the picture's render then leaves the map alone */
  var nowhere = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02), speck = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  nowhere.position.set(0, 1e5, 0); nowhere.lookAt(0, 2e5, 1);
  function shadowPass(camera) {
    var sm = renderer.shadowMap;
    if (!sm.enabled || !sun.castShadow) return;
    for (var i = 0; i < rooms.length; i++) rooms[i].group.visible = true;
    for (i = 0; i < exhibits.length; i++) exhibits[i].group.visible = true;
    for (i = 0; i < loose.length; i++) { loose[i].userData.shown = loose[i].visible; loose[i].visible = false; }
    for (i = 0; i < casters.length; i++) casters[i].visible = true;
    nowhere.layers.mask = camera.layers.mask;   // an exhibit's alone view casts only its own shadows, as before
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
    if (!o) return false;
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
  // look out of room n through its openings, with what's in sight narrowed to planes
  function look(n, planes, eye, near, from, depth) {
    for (var i = 0; i < n.links.length; i++) {
      var link = n.links[i];
      if (link === from) continue;
      var other = link.a === n ? link.b : link.a;
      if (other.state === 2 && other.full) continue;   // already looked out of with the whole view
      var part = clip(link.quad, planes);
      if (!part) continue;
      other.state = 2;
      if (depth < DEPTH) look(other, other.mapped ? through(eye, part, near) : planes, eye, near, link, depth + 1);
    }
  }

  /* Hide what the camera can't see. state: 0 hidden, 1 its outside only (seen over an open room's walls), 2 in sight */
  function see(camera) {
    if (!ready) return;
    var i, n;
    for (i = 0; i < rooms.length; i++) { rooms[i].state = E.sight.on ? 0 : 2; rooms[i].full = false; }
    if (E.sight.on) {
      camera.updateMatrixWorld();
      _eye.setFromMatrixPosition(camera.matrixWorld);
      _frustum.setFromProjectionMatrix(_proj.multiplyMatrices(camera.projectionMatrix, _inv.copy(camera.matrixWorld).invert()));
      var planes = _frustum.planes.map(function (p) { return { n: p.normal.clone(), d: p.constant }; });
      var near = planes[5] || null, start = [];
      for (i = 0; i < rooms.length; i++) if (holds(rooms[i], _eye)) start.push(rooms[i]);
      for (i = 0; i < links.length; i++) if (distTo(links[i], _eye) < NEAR) { start.push(links[i].a, links[i].b); }
      if (!start.length || start.some(function (s) { return !s.mapped; })) for (i = 0; i < rooms.length; i++) rooms[i].state = 2;
      else {
        for (i = 0; i < start.length; i++) { start[i].state = 2; start[i].full = true; }
        // a room that hasn't said how it's entered is always drawn, and looked out of with the whole view
        for (i = 0; i < rooms.length; i++) if (!rooms[i].mapped) { rooms[i].state = 2; rooms[i].full = true; if (start.indexOf(rooms[i]) < 0) start.push(rooms[i]); }
        for (i = 0; i < start.length; i++) look(start[i], planes, _eye, near, null, 0);
        // over an open room's walls: every room's outside but those it says can't be seen
        for (i = 0; i < rooms.length; i++) {
          n = rooms[i];
          if (n.state !== 2 || !n.open) continue;
          for (var k = 0; k < rooms.length; k++) if (rooms[k].state === 0 && n.unseen.indexOf(rooms[k].id) < 0) rooms[k].state = 1;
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
    for (i = 0; i < exhibits.length; i++) {
      var x = exhibits[i];
      x.group.visible = x.room.state === 2 || (x.room.state === 1 && x.show.kind === 'full') || (E.viewing && E.open === x.show);
    }
  }
});
