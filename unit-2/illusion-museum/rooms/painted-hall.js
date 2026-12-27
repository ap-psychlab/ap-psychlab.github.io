/* Room: the painted hall, a side room of Expectations (kind "side"; upside down like its parent). Registers with
   APPSYCH_MUSEUM (format: registry.js).
   A bare stone corridor 6 m wide, 5 m high and 32.5 m long, running south from the doorway in the back of bay 3's left nook
   (Expectations' through) to a dead end. Nothing stands in it and nothing hangs in it: no lamps, sconces, pilasters or
   mouldings, since its floor, side walls, ceiling and end wall carry one picture (exhibits/painted-hall.js, which works the
   paint out from the meshes built here). It is lit by the sky light alone, stronger while you're in it (ROOM sky).
   Places: s is metres from the inside of the end wall with the doorway, v across (+ your right as you walk in), y up from
   the floor. painted (below) gives the exhibit and scripted checks the sizes, points in the world and the door.

   The door. Two stone leaves that slide out of the end wall and meet in the middle of the doorway, just behind the wall's
   inner face (LEAF). painted.door:
     wait(on)    keeps it shut from the outside while on (the exhibit, until the picture is ready)
     shut()      whether it's fully shut: nothing beyond it is then looked for from in here (portals, shut)
     state()     { k: 0 shut to 1 open, to: where it's going, wait }
     onMove(fn)  fn(slid) runs whenever the leaves move, with how far each has slid, in metres (the paint on them moves too)
   It stands open while you're outside. It shuts once you and the camera are both well inside (FAR for you, EYE_IN for the
   camera: the door mustn't come between the two) and opens when you come back to within NEAR of it, so it never keeps
   anyone in. It slides for TIME seconds, or changes at once under reduced motion. Its collision shape is there until it is
   nearly open. With no exhibit to say otherwise it works the same and the hall is bare.

   How it's drawn: the walls and ceiling are one mesh, which is all that shows from outside; the floor and the door's leaves
   show only from inside (userData.inner). The leaves are one mesh whose vertices are moved.
   Where to change what: the hall's size, HALL; the door's, Expectations' through (w and h) and LEAF; when it moves, NEAR,
   FAR, EYE_IN and TIME; how light the hall is, sky. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  var parent = M && M.kit && M.getRoom('expectations');
  if (!parent) return;
  var W = M.kit.WING, ID = 'painted-hall', BAY = parent.bays[2], WAY = BAY.through.left, FLOOR = parent.inverted;
  var F = M.frame(180, true);                            // u is the world's z (south), v its x
  var AXIS = BAY.u + W.BAY / 2;                          // the hall's middle line: the nook's
  var U0 = W.NAVE + W.NOOK_D + W.WALL, IN = U0 + W.WALL;  // the outer face of the nook's back wall, where the hall's own end wall begins, and that wall's inner face (s = 0)
  var HALL = { half: 3, tall: 5, length: 32.5, wall: W.WALL };
  var LEAF = { back: 0.06, thick: 0.3, over: 0.02 };     // behind the end wall's inner face; its thickness; how far it reaches past the doorway's edges
  var NEAR = 6, FAR = 7.5, EYE_IN = 0.6, TIME = 1.2;
  var SLIDE = WAY.w / 2 + 0.03;

  function P(s, v, y) { var a = F.at(IN + s, AXIS + v); return [a[0], FLOOR - (y || 0), a[1]]; }
  function rect(u0, u1, v0, v1) { return [F.at(u0, AXIS + v0), F.at(u1, AXIS + v0), F.at(u1, AXIS + v1), F.at(u0, AXIS + v1)]; }
  var END = IN + HALL.length;

  var k = 0, to = 0, wait = false, movers = [], shape = null;
  var door = {
    wait: function (on) { wait = !!on; },
    shut: function () { return k <= 0; },
    state: function () { return { k: k, to: to, wait: wait }; },
    onMove: function (fn) { movers.push(fn); fn(slid()); }
  };
  function ease(x) { return x * x * (3 - 2 * x); }
  function slid() { return SLIDE * ease(k); }

  M.room({
    id: ID,
    name: 'Painted hall',
    fox: { here: 'There’s paint on every side of us in here.', to: 'in the hall off the last nook in Expectations' },
    order: 31,
    kind: 'side',
    parent: 'expectations',
    bearing: 180,
    mirrored: true,
    inverted: FLOOR,
    sky: [1.6, 1.7],
    // (the doorway, in the room's own frame before it is mirrored: its v counts the other way, and its heights are the world's)
    portals: [{ to: 'expectations', at: U0, v: -AXIS, w: WAY.w, y: FLOOR - WAY.h, h: WAY.h, shut: door.shut }],
    outline: [rect(U0 - W.WALL, IN, -WAY.w / 2, WAY.w / 2), rect(IN, END, -HALL.half, HALL.half)],
    below: [rect(U0 + 0.25, END + HALL.wall + 0.2, -HALL.half - HALL.wall - 0.1, HALL.half + HALL.wall + 0.1)],
    painted: { sizes: HALL, way: WAY, leaf: LEAF, at: P, door: door },

    up: function (p, out) {
      var s = F.x(1, 0) * p.x + F.z(1, 0) * p.z - IN, v = F.x(0, 1) * p.x + F.z(0, 1) * p.z - AXIS;
      if (s < -1 || s > HALL.length + 0.5 || Math.abs(v) > HALL.half + 0.5 || p.y > FLOOR + 1.4 || p.y < FLOOR - HALL.tall - 0.5) return false;
      out.set(0, -1, 0);
      return true;
    },

    build: function (ctx) {
      var THREE = ctx.THREE, b = ctx.kit.sub(new THREE.Matrix4().makeTranslation(AXIS, 0, 0)), mat = ctx.kit.mat;
      var h = HALL.half, t = HALL.wall, o = h + t, top = HALL.tall, dw = WAY.w / 2;
      // the side walls, the end wall with the doorway in it (flush with the nook's back wall), the dead end and the ceiling.
      // Each reaches LAP into the one it meets, so no hairline shows between them
      var LAP = 0.2, q = h + LAP;
      b.wbox(U0, END + t, -o, -h, -0.3, top + t, mat.wall); b.wbox(U0, END + t, h, o, -0.3, top + t, mat.wall);
      b.wbox(U0, IN, -q, -dw, -0.3, top + LAP, mat.wall); b.wbox(U0, IN, dw, q, -0.3, top + LAP, mat.wall);
      b.wbox(U0, IN, -dw, dw, WAY.h, top + LAP, mat.wall);
      b.wbox(END, END + t, -q, q, -0.3, top + LAP, mat.wall);
      b.wbox(U0, END + t, -q, q, top, top + t, mat.wall);
      // the floor, and under it (its roof, seen from outside) a slab of the walls' stone
      b.wbox(U0, END, -h, h, -0.3, 0, null);
      b.wbox(U0, END + t, -o, o, -0.5, -0.3, mat.wall, { collide: false });
      var fg = new THREE.PlaneGeometry(2 * q, END + LAP - U0);
      fg.rotateX(-Math.PI / 2); fg.translate(0, 0, -(U0 + END + LAP) / 2); b.metreUVs(fg); fg.applyMatrix4(new THREE.Matrix4().makeTranslation(AXIS, 0, 0).premultiply(ctx.matrix));
      var paving = new THREE.Mesh(fg, mat.nave);
      paving.name = 'painted-hall-floor'; paving.receiveShadow = true; paving.userData.inner = true;
      ctx.kit.object(paving);

      // the door's leaves, built shut: one mesh, each vertex with the way it slides
      var parts = [-1, 1].map(function (side) {
        var g = new THREE.BoxGeometry(dw + LEAF.over, WAY.h + 2 * LEAF.over, LEAF.thick).toNonIndexed();
        g.translate(side * (dw + LEAF.over) / 2, WAY.h / 2, -(IN - LEAF.back - LEAF.thick / 2));
        b.metreUVs(g);
        g.applyMatrix4(new THREE.Matrix4().makeTranslation(AXIS, 0, 0).premultiply(ctx.matrix));
        return g;
      });
      var geo = THREE.mergeGeometries(parts, false), n = geo.attributes.position.count, sides = new Float32Array(n), i;
      for (i = 0; i < n; i++) sides[i] = i < n / 2 ? -1 : 1;
      geo.setAttribute('side', new THREE.BufferAttribute(sides, 1));   // (across the hall, along v, which is the world's x)
      geo.computeBoundingSphere(); geo.boundingSphere.radius += SLIDE;
      var leaves = new THREE.Mesh(geo, mat.stoneDark);
      leaves.name = 'painted-hall-door'; leaves.receiveShadow = true; leaves.userData.inner = true;
      ctx.kit.object(leaves);
      var seat = geo.attributes.position.array.slice();
      door.onMove(function (d) {
        var p = geo.attributes.position;
        for (var j = 0; j < n; j++) p.array[j * 3] = seat[j * 3] + sides[j] * d;
        p.needsUpdate = true;
      });
      var c = b.toWorld(0, WAY.h / 2, -(IN - LEAF.back - LEAF.thick / 2)), V3 = THREE.Vector3;
      shape = ctx.collide(new M.collision.Box(c, new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1), new V3(dw, WAY.h / 2, LEAF.thick / 2)));

      ctx.watch(function (dt, at, eye) {
        var s = at.z - IN, inside = s > 0 && s < HALL.length + 1 && Math.abs(at.x - AXIS) < HALL.half + 0.5 && Math.abs(at.y - FLOOR) < 2;
        if (!inside) to = wait ? 0 : 1;
        else if (s < NEAR) to = 1;
        else if (s > FAR && eye.z - IN > EYE_IN) to = 0;
        if (k === to) return;
        k = ctx.reduced() ? to : to > k ? Math.min(to, k + dt / TIME) : Math.max(to, k - dt / TIME);
        shape.off = k > 0.7;
        movers.forEach(function (fn) { fn(slid()); });
      });
    }
  });
})();
