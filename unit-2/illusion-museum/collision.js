/* Hall of Illusions — collision shapes and the collision world: APPSYCH_MUSEUM.collision
 *
 * Load after registry.js. Rooms add shapes while they build (ctx.collide, or ctx.kit's box()
 * and wbox(), which make a wall's mesh and its shape together; registry.js, BUILD CONTEXT).
 * script.js gathers every room's shapes into one World; the character controller (engine/controller.js) pushes against them,
 * and ?dev shows them (press C).
 *
 * SHAPES — four kinds. Each can push a sphere out (push), say whether a point is inside it (inside: the camera and the fox)
 * and, for floors, be hit by a ray (ray/floorRay).
 *   new Box(centre, axisX, axisY, axisZ, halfSize)   an oriented box: walls, floors, rubble.
 *        centre and halfSize are THREE.Vector3; the axes are unit THREE.Vector3s.
 *   new Cyl(x, z, radius, y0, y1)                    a solid upright cylinder: columns, statues
 *   new Ring(cx, cz, R, T, y0, y1, openings)         the inside face of a round wall R from its
 *        centre and T thick, with openings [{ b: bearing°, half: half-width°, y0, y1 }]: towers
 *   new Stair({ cx, cz, r0, r1, b0, sweep, turnRise, turns, thick, open })   a spiral stair worked
 *        out from angles (boxes for wedge-shaped steps leave lips near the column). It rises
 *        clockwise from bearing b0, a step every `sweep` degrees. The first turn is solid down
 *        to the ground except over the doorway: its last `open` sectors (default 1).
 *
 * WORLD — new World(): .add(shape), .build() (after the last add: a 4 m grid over the ground
 *   plan, so each test only looks at the shapes nearby), .push(sphere, r, out) (adds to out the
 *   move that takes a sphere out of everything; true if it touched), .inside(p, margin),
 *   .floorRay(origin, dir, maxT) (distance down to the nearest floor, or null), .shapes.
 *   A shape with off = true is left out of all three until it's set back (it stays in the grid): for
 *   pieces of the building that move between a few fixed places, each place's shapes made once and
 *   only the current place's left on (the wall-walking room's middle: rooms/expectations-annex.js).
 */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !window.THREE) return;
  var V3 = THREE.Vector3;
  var D2R = Math.PI / 180;
  var _l = new V3(), _q = new V3(), _d = new V3();

  function Box(c, ax, ay, az, h) { this.c = c; this.a = [ax, ay, az]; this.h = h; this.br = h.length(); }
  Box.prototype.kind = 'box';
  Box.prototype.local = function (p, out) { _d.subVectors(p, this.c); return out.set(_d.dot(this.a[0]), _d.dot(this.a[1]), _d.dot(this.a[2])); };
  Box.prototype.push = function (s, r, out) {
    var l = this.local(s, _l), h = this.h;
    _q.set(Math.max(-h.x, Math.min(h.x, l.x)), Math.max(-h.y, Math.min(h.y, l.y)), Math.max(-h.z, Math.min(h.z, l.z)));
    var dx = l.x - _q.x, dy = l.y - _q.y, dz = l.z - _q.z, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= r * r) return false;
    if (d2 > 1e-10) {
      var d = Math.sqrt(d2), k = (r - d) / d;
      out.addScaledVector(this.a[0], dx * k).addScaledVector(this.a[1], dy * k).addScaledVector(this.a[2], dz * k);
    } else {   // centre inside the box: leave by the nearest face
      var px = h.x - Math.abs(l.x), py = h.y - Math.abs(l.y), pz = h.z - Math.abs(l.z);
      if (px <= py && px <= pz) out.addScaledVector(this.a[0], Math.sign(l.x || 1) * (px + r));
      else if (py <= pz) out.addScaledVector(this.a[1], Math.sign(l.y || 1) * (py + r));
      else out.addScaledVector(this.a[2], Math.sign(l.z || 1) * (pz + r));
    }
    return true;
  };
  Box.prototype.inside = function (p, m) { var l = this.local(p, _l); return Math.abs(l.x) <= this.h.x + m && Math.abs(l.y) <= this.h.y + m && Math.abs(l.z) <= this.h.z + m; };
  Box.prototype.ray = function (o, dir, maxT) {
    var lo = this.local(o, _l), a = this.a;
    var ld = [dir.dot(a[0]), dir.dot(a[1]), dir.dot(a[2])], lp = [lo.x, lo.y, lo.z], hh = [this.h.x, this.h.y, this.h.z];
    var t0 = -Infinity, t1 = Infinity;
    for (var i = 0; i < 3; i++) {
      if (Math.abs(ld[i]) < 1e-9) { if (Math.abs(lp[i]) > hh[i]) return null; continue; }
      var ta = (-hh[i] - lp[i]) / ld[i], tb = (hh[i] - lp[i]) / ld[i];
      if (ta > tb) { var s = ta; ta = tb; tb = s; }
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
      if (t0 > t1) return null;
    }
    return (t0 >= 0 && t0 <= maxT) ? t0 : null;
  };

  function Cyl(x, z, R, y0, y1) { this.x = x; this.z = z; this.R = R; this.y0 = y0; this.y1 = y1; this.c = new V3(x, (y0 + y1) / 2, z); this.br = Math.hypot(R, (y1 - y0) / 2); }
  Cyl.prototype.kind = 'cyl';
  Cyl.prototype.push = function (s, r, out) {
    if (s.y + r < this.y0 || s.y - r > this.y1) return false;
    var dx = s.x - this.x, dz = s.z - this.z, d = Math.hypot(dx, dz), need = r + this.R;
    if (d >= need) return false;
    var k = d > 1e-6 ? (need - d) / d : 0;
    out.x += dx * k; out.z += dz * k;
    if (d <= 1e-6) out.x += need;
    return true;
  };
  Cyl.prototype.inside = function (p, m) { return p.y >= this.y0 - m && p.y <= this.y1 + m && Math.hypot(p.x - this.x, p.z - this.z) <= this.R + m; };
  Cyl.prototype.ray = function (o, dir, maxT) {   // straight down onto its top (a step onto a low drum)
    if (dir.y > -0.999 || Math.hypot(o.x - this.x, o.z - this.z) > this.R) return null;
    var t = o.y - this.y1;
    return (t >= 0 && t <= maxT) ? t : null;
  };

  // compass bearing (degrees, 0 = north = -z, 90 = east = +x) of a point around a centre
  function bearingOf(x, z, cx, cz) { var b = Math.atan2(x - cx, -(z - cz)) / D2R; return b < 0 ? b + 360 : b; }
  function angDiff(a, b) { return ((a - b) % 360 + 540) % 360 - 180; }

  function Ring(cx, cz, R, T, y0, y1, openings) {
    this.cx = cx; this.cz = cz; this.R = R; this.T = T; this.y0 = y0; this.y1 = y1; this.open = openings || [];
    this.c = new V3(cx, (y0 + y1) / 2, cz); this.br = Math.hypot(R + T, (y1 - y0) / 2);
  }
  Ring.prototype.kind = 'ring';
  Ring.prototype.inOpening = function (p, r, d) {
    var b = bearingOf(p.x, p.z, this.cx, this.cz), ext = Math.asin(Math.min(1, r / Math.max(d, r))) / D2R;
    for (var i = 0; i < this.open.length; i++) {
      var o = this.open[i];
      if (Math.abs(angDiff(b, o.b)) + ext <= o.half && p.y - r >= o.y0 - 0.05 && p.y + r <= o.y1) return true;
    }
    return false;
  };
  Ring.prototype.push = function (s, r, out) {
    if (s.y + r < this.y0 || s.y - r > this.y1) return false;
    var dx = s.x - this.cx, dz = s.z - this.cz, d = Math.hypot(dx, dz);
    if (d + r <= this.R || d > this.R + this.T + r) return false;
    if (this.inOpening(s, r, d)) return false;
    var k = -(d + r - this.R) / d;
    out.x += dx * k; out.z += dz * k;
    return true;
  };
  Ring.prototype.inside = function (p, m) {
    if (p.y < this.y0 - m || p.y > this.y1 + m) return false;
    var d = Math.hypot(p.x - this.cx, p.z - this.cz);
    return d >= this.R - m && d <= this.R + this.T + m && !this.inOpening(p, m, d);
  };

  function Stair(o) {
    for (var k in o) this[k] = o[k];
    this.c = new V3(o.cx, o.turns * o.turnRise / 2, o.cz); this.br = Math.hypot(o.r1, o.turns * o.turnRise / 2);
    this.n = Math.round(360 / o.sweep); this.rise = o.turnRise / this.n;
    this.open = o.open || 1;
  }
  Stair.prototype.kind = 'stair';
  Stair.prototype.sectorOf = function (b) { return Math.floor((((b - this.b0) % 360) + 360) % 360 / this.sweep); };
  Stair.prototype.span = function (s, k) {   // step k (absolute index) in sector s: [bottom, top]
    var top = this.rise * (k + 1);
    var solid = k < this.n && s < this.n - this.open;
    return [solid ? 0 : top - this.thick, top];
  };
  Stair.prototype.floorRay = function (o, dir, maxT) {
    if (dir.y > -0.999) return null;
    var d = Math.hypot(o.x - this.cx, o.z - this.cz);
    if (d < this.r0 || d > this.r1) return null;
    var s = this.sectorOf(bearingOf(o.x, o.z, this.cx, this.cz));
    var n = Math.floor((o.y - this.rise * (s + 1)) / this.turnRise + 1e-6);
    if (n < 0) return null;
    if (n > this.turns - 1) n = this.turns - 1;
    var t = o.y - this.rise * (s + 1 + this.n * n);
    return (t >= 0 && t <= maxT) ? t : null;
  };
  Stair.prototype.forSectorsNear = function (p, r, d, fn) {
    var b = bearingOf(p.x, p.z, this.cx, this.cz), ext = Math.asin(Math.min(1, r / Math.max(d, r))) / D2R;
    var s = this.sectorOf(b);
    for (var ds = -1; ds <= 1; ds++) {
      var ss = (s + ds + this.n) % this.n;
      var a0 = this.b0 + ss * this.sweep, a1 = a0 + this.sweep;
      var lo = angDiff(b, a0), hi = angDiff(a1, b);   // how far inside the sector's two edges (negative = outside)
      if (lo + ext <= 0 || hi + ext <= 0) continue;
      if (fn(ss, lo, hi, ext, b)) return;
    }
  };
  Stair.prototype.push = function (sph, r, out) {
    var self = this, d = Math.hypot(sph.x - this.cx, sph.z - this.cz);
    if (d < this.r0 - r || d > this.r1 + r) return false;
    var hit = false;
    this.forSectorsNear(sph, r, d, function (ss, lo, hi, ext, b) {
      for (var n = 0; n < self.turns; n++) {
        var sp = self.span(ss, ss + self.n * n);
        if (sp[1] <= sph.y - r + 0.01 || sp[0] >= sph.y + r - 0.01) continue;
        // leave through the nearer edge of the sector, sideways along the stair
        var back = lo + ext, fwd = hi + ext, ang = (back < fwd ? -back : fwd) * D2R, br = b * D2R;
        out.x += Math.cos(br) * ang * d; out.z += Math.sin(br) * ang * d;
        hit = true;
        return true;
      }
      return false;
    });
    return hit;
  };
  Stair.prototype.inside = function (p, m) {
    var self = this, d = Math.hypot(p.x - this.cx, p.z - this.cz);
    if (d < this.r0 - m || d > this.r1 + m) return false;
    var ins = false;
    this.forSectorsNear(p, m, d, function (ss) {
      var n0 = Math.floor((p.y - self.rise * (ss + 1)) / self.turnRise);
      for (var n = Math.max(0, n0); n <= Math.min(self.turns - 1, n0 + 1); n++) {
        var sp = self.span(ss, ss + self.n * n);
        if (p.y >= sp[0] - m && p.y <= sp[1] + m) { ins = true; return true; }
      }
      return false;
    });
    return ins;
  };

  function near(col, p, extra) { return col.c.distanceToSquared(p) < (col.br + extra) * (col.br + extra); }
  var CELL = 4, NONE = [];

  function World() { this.shapes = []; this.grid = new Map(); }
  World.prototype.add = function (s) { this.shapes.push(s); return s; };
  World.prototype.build = function () {
    var grid = this.grid;
    grid.clear();
    this.shapes.forEach(function (c) {
      var r = c.br + 1.5, x0 = Math.floor((c.c.x - r) / CELL), x1 = Math.floor((c.c.x + r) / CELL), z0 = Math.floor((c.c.z - r) / CELL), z1 = Math.floor((c.c.z + r) / CELL);
      for (var i = x0; i <= x1; i++) for (var j = z0; j <= z1; j++) {
        var k = i + ',' + j;
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(c);
      }
    });
  };
  World.prototype.nearby = function (p) { return this.grid.get(Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL)) || NONE; };
  World.prototype.push = function (s, r, out) {
    var any = false, list = this.nearby(s);
    for (var i = 0; i < list.length; i++) if (!list[i].off && near(list[i], s, r) && list[i].push(s, r, out)) any = true;
    return any;
  };
  World.prototype.inside = function (p, m) {
    var list = this.nearby(p);
    for (var i = 0; i < list.length; i++) if (!list[i].off && near(list[i], p, m) && list[i].inside(p, m)) return true;
    return false;
  };
  World.prototype.floorRay = function (o, dir, maxT) {
    var best = null, list = this.nearby(o);
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.off || (!c.ray && !c.floorRay)) continue;
      if (!near(c, o, maxT + 0.5)) continue;
      var t = c.floorRay ? c.floorRay(o, dir, maxT) : c.ray(o, dir, maxT);
      if (t != null && (best == null || t < best)) best = t;
    }
    return best;
  };

  M.collision = { Box: Box, Cyl: Cyl, Ring: Ring, Stair: Stair, World: World, bearingOf: bearingOf, angDiff: angDiff };
})();
