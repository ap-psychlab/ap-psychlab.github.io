/* Event Horizon — walking by tap or click: finding the way to a spot, a door, the terminal or a machine.
   script.js calls APPSYCH_EVENT_HORIZON.walk(E) once, with the game's shared object E (its header lists it).
     walk.to(x, y, slack)   a tap at ship units x, y (slack: how near counts as on something, so a finger needn't be
                            exact): sets the route and marks its end. On the terminal or a machine the player walks up
                            to it and uses it; on a door, through it; anywhere else, to the nearest spot to stand on
     walk.heading(dt)       this frame's direction, { x, y, dist }, or null with no route; movePlayer() (script.js)
                            does the walking, with the same collisions and doors as the keys
     walk.moved(ok, dt)     after it: a route that's stuck (a door stayed shut) is given up
     walk.doors             the doors the route goes through: only these are paid for on the way
     walk.cancel()          any key, a pause, a new game
     walk.distance(a, b)    walking distance between two spots, for sim.js
   The way is the shortest over the walkable grid's cells the foot box fits on (closed doors count as open: the player
   pays or is turned away on arriving), then straightened wherever a straight line is clear. */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).walk = function (E) {
'use strict';
const { ROOMS, DOORS, PL, TERMINAL, CELL, GW, GH, areaAt, distToShape, canStand } = E, REACH = E.SETTINGS.REACH - 6;
const at = (i) => [(i % GW) * CELL + CELL / 2, Math.floor(i / GW) * CELL + CELL / 2];
let cells = null, route = [], use = false, stuck = 0;
const api = { doors: new Set() };

function fits() {   // the cells a player can stand on, worked out once
  if (cells) return cells;
  cells = new Uint8Array(GW * GH);
  for (let i = 0; i < cells.length; i++) { const [x, y] = at(i); cells[i] = canStand(x, y) ? 1 : 0; }
  return cells;
}
// Distances from a spot to every cell (5 a step, 7 a diagonal), with the way back
function flood(x0, y0) {
  const ok = fits(), far = new Int32Array(ok.length).fill(-1), back = new Int32Array(ok.length).fill(-1), rows = [[]];
  const gx = Math.floor(x0 / CELL), gy = Math.floor(y0 / CELL);
  let s = -1, best = Infinity;
  for (let y = gy - 2; y <= gy + 2; y++) for (let x = gx - 2; x <= gx + 2; x++) {   // the nearest cell that fits
    const i = y * GW + x, p = at(i), d = Math.hypot(p[0] - x0, p[1] - y0);
    if (ok[i] && d < best) { best = d; s = i; }
  }
  if (s < 0) return null;
  far[s] = 0; rows[0].push(s);
  for (let d = 0; d < rows.length; d++) for (const i of rows[d] || []) {
    if (far[i] !== d) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = i + dy * GW + dx;
      if (!ok[j] || (dx && dy && (!ok[i + dx] || !ok[i + dy * GW]))) continue;
      const t = d + (dx && dy ? 7 : 5);
      if (far[j] < 0 || t < far[j]) { far[j] = t; back[j] = i; (rows[t] = rows[t] || []).push(j); }
    }
  }
  return { far, back };
}
function clear(a, b) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
  for (let k = 1; k < n; k++) if (!canStand(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false;
  return true;
}
// The reachable cell that scores lowest (score(x, y): null = not allowed)
function goal(F, score) {
  let g = -1, best = Infinity;
  for (let i = 0; i < F.far.length; i++) {
    if (F.far[i] < 0) continue;
    const p = at(i), v = score(p[0], p[1], F.far[i]);
    if (v !== null && v < best) { best = v; g = i; }
  }
  return g;
}
function to(x, y, slack) {
  cancel();
  const F = flood(PL.x, PL.y);
  if (!F) return false;
  const here = areaAt(PL.x, PL.y), on = (shapes, s) => Math.min(...shapes.map((q) => distToShape(x, y, q))) <= Math.min(slack, s);
  // next to something: the nearest place to stand within reach of it
  const beside = (area, shapes) => goal(F, (px, py, far) => (areaAt(px, py) === area && Math.min(...shapes.map((q) => distToShape(px, py, q))) <= REACH ? far : null));
  const toward = (tx, ty, area) => goal(F, (px, py) => (area && areaAt(px, py) !== area ? null : Math.hypot(px - tx, py - ty)));
  let g;
  const room = ROOMS.find((r) => on(r.hit, 14)), door = DOORS.find((d) => on([{ r: [d.x1, d.y1, d.x2, d.y2] }], 16));
  if (on([TERMINAL], 30)) { g = beside('cc', [TERMINAL]); use = true; }
  else if (room) { g = beside(room.id, room.hit); use = true; }
  else if (door) g = here === door.room.id ? toward(door.x, 512, 'corridor') : toward(door.x, door.side === 's' ? door.y1 : door.y2, door.room.id);
  else {
    const area = areaAt(x, y).replace('door-', '');
    g = toward(x, y, area || null);
    if (g >= 0 && !area) { const p = at(g); if (Math.hypot(p[0] - x, p[1] - y) > 60) g = -1; }   // out in space
  }
  if (g < 0) { use = false; return false; }
  const path = [];
  for (let i = g; i >= 0; i = F.back[i]) path.unshift(at(i));
  path.forEach(([px, py]) => { const a = areaAt(px, py); if (a.startsWith('door-')) api.doors.add(a.slice(5)); });
  // keep only the corners
  let p = [PL.x, PL.y], k = 0;
  while (k < path.length) {
    let n = path.length - 1;
    while (n > k && !clear(p, path[n])) n--;
    route.push(path[n]); p = path[n]; k = n + 1;
  }
  E.markGoal(path[path.length - 1]);
  return true;
}
function heading() {
  while (route.length && Math.hypot(route[0][0] - PL.x, route[0][1] - PL.y) < 1) route.shift();
  if (!route.length) {
    if (use || api.doors.size || stuck) { const u = use; cancel(); if (u) E.interact(); } else E.markGoal(null);
    return null;
  }
  const dx = route[0][0] - PL.x, dy = route[0][1] - PL.y, d = Math.hypot(dx, dy);
  return { x: dx / d, y: dy / d, dist: d };
}
function moved(ok, dt) {
  if (ok) { stuck = 0; return; }
  if (DOORS.some((d) => api.doors.has(d.room.id) && d.want && d.t < 1)) return;   // it's sliding open
  if ((stuck += dt) > .3) cancel();
}
function cancel() { route = []; use = false; stuck = 0; api.doors.clear(); E.markGoal(null); }
function distance(a, b) { const F = flood(a[0], a[1]); return goalDistance(F, b); }
function goalDistance(F, b) { const g = goal(F, (px, py) => Math.hypot(px - b[0], py - b[1])); return F.far[g] / 5 * CELL; }
return Object.assign(api, { to, heading, moved, cancel, distance, get active() { return route.length > 0; } });
};
