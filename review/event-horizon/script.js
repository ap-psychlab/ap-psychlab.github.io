// Event Horizon — a review game. The ship's AI, B.F. 9000, has locked the system rooms while the ship
// drifts toward a black hole. Walk the ship, earn credits at the main terminal, pay for doors and repair
// failed systems before the event horizon clock runs out.
//
// URL options:
//   ?dev     test tools: walkable-grid overlay, open all doors, jump to a room, player position, break or repair
//            systems, +50 credits, set the clocks, skip to the next failure, invincible, freeze the clocks;
//            and a performance readout with a worst-case button, the black hole on or off, and a slower computer
//            imitated (see Performance readout)
//   ?sim     simulated players: how often each kind wins, in a table under the ship (sim.js)
//   ?seed=N  repeatable failures, question order and choice order (N is any whole number)
//   ?groups=, ?ced=, ?all  the topics, written by the topic picker (shared/topic-picker.js)
//
// Files: script.js (this one) is the ship and the game: the drawing, walking, doors, clocks, failures, repairs, the HUD
// and the text on the ship. The parts below load first, each a function that adds itself to window.APPSYCH_EVENT_HORIZON
// and is called once with E, the object they share (see Parts):
//   walk.js      walking by tap or click: finding the way
//   terminal.js  the topics, the questions, the terminal's dialog, credits earned
//   story.js     who says what: the intro, the lines during play, the speech bubbles
//   ending.js    the end of a game: the scene, the summary, the questions to review
//   save.js      a game in progress, kept on the device
//   sound.js     the sound effects
(function () {
'use strict';

/* ==== SECTION: Settings ==== */
const SETTINGS = {
  SPEED: 150,            // walking speed, ship units per second (terminal to a room door is about 6 s)
  PLAYER_SCALE: 0.62,    // the astronaut's drawing, scaled to the ship
  FOOT_W: 9, FOOT_H: 5,  // half-width and half-height of the player's foot box (collisions)
  CELL: 8,               // walkable-grid cell size, ship units
  DOOR_SPEED: 3.5,       // door slide speed (share of a full slide per second)
  START: { x: 1114, y: 522, dir: 'right' },
  SHIP_SIZE: .92,        // the ship's share of the largest size that fits; the rest is sky for the black hole (see fit)
  // Clocks and failures (Normal)
  HYPERDRIVE: 600,       // hyperdrive clock at the start, s; the player wins when it reaches 0:00
  HORIZON: 180,          // event horizon clock at the start and its maximum, s; the player loses at 0:00
  DRAIN: 1,              // horizon seconds lost per second while any system is down (same for one or four), except
                         // during a repair, which holds the clock
  REPAIR_BONUS: 15,      // horizon seconds added by each repair, up to HORIZON
  REPAIR_TIME: 3,        // seconds a repair takes; the player can't move meanwhile
  REACH: 26,             // how close (ship units) the player's feet must be to a machine's footprint to repair it
  // The 8 failures: [mission time s, door cost in credits]. Each hits a random working system other than the
  // previous failure's (any working one if that's the only choice; skipped if all four are down).
  FAILURES: [[30, 5], [110, 5], [185, 10], [255, 10], [320, 10], [380, 10], [435, 15], [485, 15]],
  // Credits: at the start; for a right answer, its speed bonus (all of it for BONUS_FULL seconds, falling to 0 at
  // BONUS_END) and what a wrong one costs; LOCK: seconds before the next question after a wrong answer (terminal.js)
  CREDITS: 10, RIGHT: 10, BONUS: 10, BONUS_FULL: 20, BONUS_END: 60, WRONG: 10, LOCK: 5
};
const SHIP_W = 1536, SHIP_H = 1024;           // floor-plan coordinates
const BOX = { x: 70, y: 30, w: 1452, h: 972 }; // the part of the plan that is fit to the screen (the whole hull)

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEV = params.has('dev');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('stage'), svg = $('ship'), UI = window.APPSYCH_UI;
// The scene is four stacked SVGs sharing one viewBox, so the static ship is painted once and cached, and one canvas:
//   bg (space, static) → hole (canvas: twinkles and the black hole) → sky (engine plumes)
//   → ship (#ship: hull, walls, floors, static props) → front (machines, screens, doors, player: everything that moves)
// So anything that changes after load goes in the front (or sky) layer, and a static piece that must show on top of a
// moving one goes in the front layer too. A changing piece touches the DOM only when its value changes, and swaps
// colors and text once per state change (watch(), below). Static glows can't change: a broken room adds a hot glow of
// its own (Alarms). Every gradient and pattern is in #ship's <defs>, so hiding #ship with display: none breaks the
// other layers; use opacity: 0 to look at one layer alone.
function stackSvg(id, before) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.id = 'eh-' + id; s.setAttribute('class', 'eh-svg'); s.setAttribute('aria-hidden', 'true');
  stage.insertBefore(s, before);
  return s;
}
const SVG_BG = stackSvg('bgsvg', svg), SVG_SKY = stackSvg('skysvg', svg), SVG_FRONT = stackSvg('frontsvg', svg.nextSibling);
const ALL_SVGS = [SVG_BG, SVG_SKY, svg, SVG_FRONT];
const HOLE_CANVAS = document.createElement('canvas');
HOLE_CANVAS.id = 'eh-hole'; HOLE_CANVAS.setAttribute('aria-hidden', 'true');
stage.insertBefore(HOLE_CANVAS, SVG_SKY);
let DEFS = null;

/* ==== SECTION: Art palette (read from style.css, --eh-<name>) ==== */
const cssVars = getComputedStyle(document.documentElement);
const C = new Proxy({}, {
  get(cache, name) {
    if (!(name in cache)) {
      cache[name] = cssVars.getPropertyValue('--eh-' + String(name)).trim();
      if (!cache[name]) console.warn('Event Horizon: missing art color --eh-' + String(name));
    }
    return cache[name];
  }
});

/* ==== SECTION: Helpers ==== */
const NS = 'http://www.w3.org/2000/svg';
// A small lowered 2 inside an SVG <text> of font size fs (H2O, O2), then the rest of the text back on the line
const sub2 = (fs, rest) => `<tspan dy="${f1(fs * .22)}" font-size="${f1(fs * .68)}">2</tspan><tspan dy="${-f1(fs * .22)}">${rest}</tspan>`;
const f1 = (n) => Math.round(n * 10) / 10;
const pts = (a) => a.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ');
const ref = (id) => document.getElementById('eh-' + id);
function add(parent, html) { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; }
function layer(id, parent) { const g = document.createElementNS(NS, 'g'); g.id = 'eh-' + id; (parent || svg).appendChild(g); return g; }
function rng(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Blocker shapes: { r: [x1, y1, x2, y2] } | { c: [cx, cy, radius] } | { p: [[x, y], ...] }
function inShape(x, y, s) {
  if (s.r) return x >= s.r[0] && x <= s.r[2] && y >= s.r[1] && y <= s.r[3];
  if (s.c) return (x - s.c[0]) ** 2 + (y - s.c[1]) ** 2 <= s.c[2] ** 2;
  return inPoly(x, y, s.p);
}
const mirror = (p) => [p[0], SHIP_H - p[1]];  // the ship is symmetric about y = 512
// Distance from a point to a blocker shape's edge (0 inside); rects and circles only
function distToShape(x, y, s) {
  if (s.c) return Math.max(0, Math.hypot(x - s.c[0], y - s.c[1]) - s.c[2]);
  const dx = Math.max(s.r[0] - x, 0, x - s.r[2]), dy = Math.max(s.r[1] - y, 0, y - s.r[3]);
  return Math.hypot(dx, dy);
}
// A point on edge i of a clockwise polygon, share s along it, pushed out by d (positive = outside)
function edgePoint(poly, i, s, d) {
  const a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  return [a[0] + dx * s + dy / len * d, a[1] + dy * s - dx / len * d];
}
const mmss = (s) => { const n = Math.max(0, Math.ceil(s - 1e-6)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
// For animation callbacks: returns the system's state, and calls look(state) once whenever it changes
function watch(id, look) {
  let shown = null;
  return () => { const st = SYS[id].state; if (st !== shown) { shown = st; look(st); } return st; };
}

/* ==== SECTION: Floor plan ====
   Landscape brain seen from above: engines on the left, command center (front) on the right,
   the corridor along the fissure. Room shapes are polygons (clockwise); every upward-facing edge
   gets a wall face (3/4 view), which is not walkable. */
const W_BAND = 26;   // thickness of the cream wall tops around each floor
const FACE = 20;     // height of the north wall faces
// Per room: hud = HUD label; fixed = the line shown after a repair; hit = the machine's footprint (the player
// repairs within REACH of it); ring = repair ring [x, y, radius]; tint = machine color (art palette name);
// beacons = alarm beacons on the wall top, as [edge index, share along the edge] of poly.
const ROOMS = [
  { id: 'engine', name: 'Engine room', machine: 'Anti-gravity thruster', at: { x: 480, y: 318 },
    hud: 'Engine', fixed: 'Thruster recalibrated', tint: 'cyan',
    hit: [{ c: [480, 318, 58] }], ring: [480, 318, 68], beacons: [[8, .5], [1, .5]],
    door: { x: 485, side: 's' },
    poly: [[448, 200], [604, 200], [640, 236], [640, 386], [616, 410], [344, 410], [320, 386], [320, 292], [372, 238]] },
  { id: 'life', name: 'Life support', machine: 'Oxygen tank and scrubbers', at: { x: 800, y: 290 },
    hud: 'Life support', fixed: 'Scrubbers reset', tint: 'o2',
    hit: [{ r: [720, 228, 786, 344] }, { r: [796, 246, 888, 318] }], ring: [752, 287, 62], beacons: [[0, .5], [6, .55]],
    door: { x: 855, side: 's' },
    poly: [[700, 226], [736, 190], [784, 190], [796, 150], [884, 150], [896, 190], [930, 190], [1010, 262],
      [1010, 386], [986, 410], [724, 410], [700, 386]] },
  { id: 'reactor', name: 'Reactor', machine: 'Reactor core', at: { x: 486, y: 734 },
    hud: 'Reactor', fixed: 'Coolant vented', tint: 'rx2',
    hit: [{ c: [486, 734, 52] }], ring: [486, 734, 64], beacons: [[5, .5], [3, .5]],
    door: { x: 485, side: 'n' },
    poly: [[344, 614], [616, 614], [640, 638], [640, 780], [596, 824], [448, 824], [372, 786], [320, 732], [320, 638]] },
  { id: 'shield', name: 'Shield bay', machine: 'Shield generator', at: { x: 858, y: 742 },
    hud: 'Shields', fixed: 'Emitter realigned', tint: 'sh2',
    hit: [{ c: [858, 742, 56] }], ring: [858, 742, 72], beacons: [[5, .5], [3, .5]],
    door: { x: 855, side: 'n' },
    poly: [[724, 614], [986, 614], [1010, 638], [1010, 764], [940, 834], [764, 834], [700, 770], [700, 638]] }
];
const CORRIDOR = [[290, 462], [1080, 462], [1080, 562], [290, 562]];
// The command center sits CC_DX right of where its drawing puts it, so its wall top clears the front rooms' walls.
// drawCommand() keeps its own coordinates inside a translate(CC_DX 0) group; everything here is already shifted.
const CC_DX = 20;
const CC_POLY = [[1070, 346], [1126, 290], [1260, 290], [1360, 352], [1386, 452], [1386, 572], [1360, 672],
  [1260, 734], [1126, 734], [1070, 678]];
const TERMINAL = { r: [1134, 484, 1188, 542] };   // the main terminal's footprint; used from within REACH of it
// B.F. 9000's eyes [x, y]: one in each room and the corridor, and his mainframe in the command center. He speaks from
// the one where the player is.
const EYES = { engine: [518, 210], life: [913, 200], reactor: [414, 624], shield: [930, 624], corridor: [670, 472], cc: [1200, 650] };

// Doors: one per room, 90 wide, through the wall between the room and the corridor
const DOORS = ROOMS.map((r, i) => {
  const d = r.door, up = d.side === 's';
  Object.assign(d, { i, room: r, x1: d.x - 45, x2: d.x + 45, y1: up ? 410 : 562, y2: up ? 462 : 614,
    open: false, want: false, t: 0 });
  d.mid = (d.y1 + d.y2) / 2;
  return d;
});
const FLOORS = [
  ...ROOMS.map((r) => ({ id: r.id, poly: r.poly, tile: 'floor', gaps: r.door.side === 'n' ? [[r.door.x1, r.door.x2]] : [] })),
  { id: 'corridor', poly: CORRIDOR, tile: 'floor2', faceMaxX: 1070,
    gaps: DOORS.filter((d) => d.side === 's').map((d) => [d.x1, d.x2]) },
  { id: 'cc', poly: CC_POLY, tile: 'floor', gaps: [] }
];
const PASSAGES = DOORS.map((d) => ({ id: 'door' + d.i, poly: [[d.x1, d.y1 - 6], [d.x2, d.y1 - 6], [d.x2, d.y2 + 6], [d.x1, d.y2 + 6]] }));

// Wall-face quads for a floor: upward-facing edges, minus door gaps
function faceQuads(f) {
  const out = [], p = f.poly;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    if (-dx / len >= -0.3) continue;              // outward normal's y component
    let segs = [[a, b]];
    if (dy === 0) {
      let spans = [[a[0], Math.min(b[0], f.faceMaxX || Infinity)]];
      (f.gaps || []).forEach(([g1, g2]) => {
        spans = spans.flatMap(([s, e]) => (g2 <= s || g1 >= e) ? [[s, e]] : [[s, g1], [g2, e]].filter((q) => q[1] - q[0] > 1));
      });
      segs = spans.map(([s, e]) => [[s, a[1]], [e, a[1]]]);
    }
    segs.forEach(([u, v]) => out.push({ flat: dy === 0, q: [u, v, [v[0], v[1] + FACE], [u[0], u[1] + FACE]] }));
  }
  return out;
}

/* ==== SECTION: Drawing registries ==== */
const BLOCKERS = [];                 // shapes the player can't walk into
const block = (...s) => BLOCKERS.push(...s);
const ANIM = [];                     // per-frame idle animations: (t, dt) => void
// Systems by room id. state: 'ok' | 'broken' | 'repairing'; progress: repair progress 0–1;
// fail: which scheduled failure broke it (−1 = a dev break) and cost: that failure's door cost.
const SYS = {};
ROOMS.forEach((r) => { SYS[r.id] = { room: r, state: 'ok', progress: 0, fail: -1, cost: 0 }; });
const isDown = (id) => SYS[id].state !== 'ok';

/* ==== SECTION: Defs (patterns and gradients) ==== */
function drawDefs() {
  const glow = (id, c, a) => `<radialGradient id="eh-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/>` +
    `<stop offset=".5" stop-color="${c}" stop-opacity="${f1(a / 3 * 10) / 10}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const core = (id, a, b, c, d) => `<radialGradient id="eh-${id}"><stop offset="0" stop-color="${a}"/><stop offset=".35" stop-color="${b}"/>` +
    `<stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
  const floorTile = (id, bg, fill, lit) => `<pattern id="eh-${id}" width="28" height="28" patternUnits="userSpaceOnUse">
      <rect width="28" height="28" fill="${bg}"/><rect x="1" y="1" width="26" height="26" rx="1.5" fill="${fill}"/>
      <rect x="1" y="1" width="26" height="1.5" fill="${lit}"/>
      <g fill="${C.floorbolt}"><circle cx="4" cy="4.5" r=".8"/><circle cx="24" cy="4.5" r=".8"/><circle cx="4" cy="24" r=".8"/><circle cx="24" cy="24" r=".8"/></g>
    </pattern>`;
  DEFS = add(svg, `<defs id="eh-defs">
    ${floorTile('floor', C.floorbg, C.floor, C.floorlit)}
    ${floorTile('floor2', C.floor2bg, C.floor2, C.floor2lit)}
    <pattern id="eh-grate" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="${C.grate}"/><rect width="6" height="2.2" fill="${C.gratelit}"/>
    </pattern>
    <pattern id="eh-hazard" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="${C.hazarddark}"/><rect width="5" height="10" fill="${C.hazard}"/>
    </pattern>
    <linearGradient id="eh-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.metal1}"/><stop offset=".5" stop-color="${C.metal2}"/><stop offset="1" stop-color="${C.metal3}"/>
    </linearGradient>
    <linearGradient id="eh-metalDark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.metaldark1}"/><stop offset="1" stop-color="${C.metaldark2}"/>
    </linearGradient>
    <linearGradient id="eh-metalV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.steelhi}"/><stop offset=".3" stop-color="${C.metal1}"/><stop offset=".7" stop-color="${C.metal2}"/><stop offset="1" stop-color="${C.metal3}"/>
    </linearGradient>
    <linearGradient id="eh-o2liq" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.o2}"/><stop offset="1" stop-color="${C.o2deep}"/>
    </linearGradient>
    <linearGradient id="eh-hdEnergy" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.hd3}"/><stop offset=".5" stop-color="${C.hd2}"/><stop offset="1" stop-color="${C.hd3}"/>
    </linearGradient>
    <linearGradient id="eh-plume" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="${C.cyanpale}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.cyan}" stop-opacity=".55"/><stop offset="1" stop-color="${C.cyandeep}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="eh-visorG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.visor1}"/><stop offset=".6" stop-color="${C.visor2}"/><stop offset="1" stop-color="${C.visor3}"/>
    </linearGradient>
    <radialGradient id="eh-neb1"><stop offset="0" stop-color="${C.nebula1}" stop-opacity=".5"/><stop offset="1" stop-color="${C.nebula1}" stop-opacity="0"/></radialGradient>
    <radialGradient id="eh-neb2"><stop offset="0" stop-color="${C.nebula2}" stop-opacity=".55"/><stop offset="1" stop-color="${C.nebula2}" stop-opacity="0"/></radialGradient>
    <radialGradient id="eh-vignette" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${C.black}" stop-opacity="0"/><stop offset="1" stop-color="${C.black}" stop-opacity=".42"/></radialGradient>
    ${glow('glowBlue', C.cyan, .5)}${glow('glowTeal', C.o2, .42)}${glow('glowAmber', C.rx3, .5)}
    ${glow('glowViolet', C.sh2, .45)}${glow('glowMagenta', C.hd2, .42)}${glow('glowRed', C.red, .45)}
    ${glow('glowCyan', C.cyan, .35)}${glow('glowGrow', C.growlight, .4)}
    ${core('coreBlue', C.white, C.cyanpale, C.cyandeep, C.bluedeep)}
    ${core('coreAmber', C.rx1, C.rx2, C.rx3, C.rx4)}
    ${core('coreViolet', C.sh1, C.sh2, C.sh3, C.sh4)}
    ${core('coreMagenta', C.hd1, C.hd2, C.hd3, C.hd4)}
    ${core('eyeRed', C.eye1, C.eye2, C.eye3, C.outline)}
    ${core('coreRed', C.hot1, C.hot2, C.hot3, C.eye3)}
    <linearGradient id="eh-o2liqBad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.hot3}"/><stop offset="1" stop-color="${C.eye3}"/>
    </linearGradient>
    <radialGradient id="eh-smokeG"><stop offset="0" stop-color="${C.smoke}"/><stop offset=".55" stop-color="${C.smoke}" stop-opacity=".7"/><stop offset="1" stop-color="${C.smoke}" stop-opacity="0"/></radialGradient>
    <radialGradient id="eh-steamG"><stop offset="0" stop-color="${C.steam}"/><stop offset=".55" stop-color="${C.steam}" stop-opacity=".6"/><stop offset="1" stop-color="${C.steam}" stop-opacity="0"/></radialGradient>
    <radialGradient id="eh-beam" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="120">
      <stop offset="0" stop-color="${C.washred}" stop-opacity=".5"/><stop offset="1" stop-color="${C.washred}" stop-opacity="0"/>
    </radialGradient>
    ${glow('glowFault', C.hot3, .5)}
  </defs>`);
}

/* ==== SECTION: Space (static background) ==== */
function drawSpace(gBg) {
  const R = rng(3), tint = [C.star, C.starcool, C.starwarm];
  let a = '', b = '';
  for (let i = 0; i < 46; i++) a += `<circle cx="${f1(R() * 420)}" cy="${f1(R() * 420)}" r="${f1(.5 + R() * .8)}" fill="${tint[i % 3]}" opacity="${f1(.3 + R() * .5)}"/>`;
  for (let i = 0; i < 12; i++) b += `<circle cx="${f1(R() * 610)}" cy="${f1(R() * 610)}" r="${f1(1.1 + R() * .9)}" fill="${tint[i % 3]}" opacity="${f1(.6 + R() * .4)}"/>`;
  add(DEFS, `<pattern id="eh-starsA" width="420" height="420" patternUnits="userSpaceOnUse">${a}</pattern>
    <pattern id="eh-starsB" width="610" height="610" patternUnits="userSpaceOnUse">${b}</pattern>`);
  add(gBg, `<rect x="-4000" y="-4000" width="10000" height="9000" fill="${C.space}"/>
    <ellipse cx="1380" cy="900" rx="560" ry="380" fill="url(#eh-neb1)"/>
    <ellipse cx="560" cy="-40" rx="620" ry="300" fill="url(#eh-neb2)"/>
    <rect x="-4000" y="-4000" width="10000" height="9000" fill="url(#eh-starsA)"/>
    <rect x="-4000" y="-4000" width="10000" height="9000" fill="url(#eh-starsB)"/>`);
}

/* ==== SECTION: Black hole (canvas #eh-hole, behind the ship) ====
   A disk of glowing gas drawn as lines, with a soft haze between them. Each line is one circular orbit around the
   hole, as someone 10 degrees above the disk would see it: holeOrbit() traces light back from the viewer to find
   where each point of the orbit appears, which is what lifts the far side of the disk over the hole. So the front
   band and the arch are the same lines, and the bright streaks run along them all the way around.
   It grows from HOLE.START to HOLE.END as the event horizon clock runs down, and shrinks back after a repair.
   Depth comes from three things: near lines are heavier, the near side is spread toward the viewer, and a dark
   fill under the near side hides the ring and the shadow behind it.
   Drawn with WebGL: the lines' shapes are worked out once and stay on the graphics card, and the card moves the
   streaks and sizes the picture, so a frame costs the script a handful of calls at any size, growing or not. (Canvas strokes
   would take thousands of calls a frame, and growing would make the browser rework every shape.) Without WebGL, holeStill()
   draws it without streaks, again only as its size changes.
   Shapes are in disk units (1 = the hole's mass, so the shadow's radius is the square root of 27). */
const HOLE = {
  INC: 80, TILT: -8,       // viewing angle from the disk's axis and the disk's tilt on screen, degrees
  LINES: 24,               // more lines are drawn finer, most of all in front, where they crowd
  R0: 6.3, R1: 21, SPREAD: 1.3,   // the first and last orbit; above 1, lines open up toward the outside
  NEAR: .34,               // how far the near side is spread toward the viewer
  STREAKS: [3, 5],         // bright streaks per line
  PERIOD: 26,              // seconds for the innermost line to go around (outer lines are slower)
  HAZE: [.34, .12],        // the haze's strength at the inner and the outer edge
  // center (share of the stage's width and height) and shadow radius (share of the stage's shorter side)
  START: { x: .125, y: .2, r: .042 }, END: { x: .2, y: .43, r: .235 },
  EASE: 1.6                // how fast its size follows the clock (a repair's 15 s take about a second)
};
const HOLE_N = 360, HOLE_SHADOW = Math.sqrt(27);
const lerp = (a, b, t) => a + (b - a) * t;

// Where a ray that passes the hole at distance b crosses the disk's plane, at angle ph around the hole
function holeRay(b, ph) {
  const n = Math.ceil(ph / .04), h = ph / n, f = (x) => 3 * x * x - x;
  let u = 0, v = 1 / b;
  for (let i = 0; i < n; i++) {   // Runge-Kutta steps of u'' = 3u² − u, with u = 1 / distance
    const k1 = f(u), v2 = v + h / 2 * k1, k2 = f(u + h / 2 * v), v3 = v + h / 2 * k2, k3 = f(u + h / 2 * v2), v4 = v + h * k3;
    const du = h / 6 * (v + 2 * v2 + 2 * v3 + v4);
    v += h / 6 * (k1 + 2 * k2 + 2 * k3 + f(u + h * v3)); u += du;
    if (u > .5) return 0;         // fell in
    if (u <= 0) return Infinity;  // flew off
  }
  return 1 / u;
}
// An orbit's picture: HOLE_N evenly spaced points [x, y, nearness 0–1], from the right side over the back to the
// left, then along the front; .split is where the front starts. under: the thin second image below the hole.
function holeOrbit(r, under) {
  const TAU = Math.PI * 2, inc = HOLE.INC * Math.PI / 180, ci = Math.cos(inc), si = Math.sin(inc);
  const point = (psi) => {
    const al = Math.atan2(Math.sin(psi) * ci, Math.cos(psi));
    let ph = Math.atan2(ci, -Math.sin(al) * si);
    if (ph < 0) ph += Math.PI;
    if (under) ph += Math.PI;
    let lo = under ? HOLE_SHADOW : .02, hi = r + 6;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (holeRay(m, ph) < r) lo = m; else hi = m; }
    const near = under ? 0 : Math.max(0, -Math.sin(psi));
    const k = (lo + hi) / 2 * (under ? -1 : 1) * (1 + HOLE.NEAR * (r / HOLE.R1) * near * near);
    return [Math.cos(al) * k, -Math.sin(al) * k, near, psi];
  };
  // Only the right half is traced; the left mirrors it. Angles are spaced evenly around the orbit and also around
  // the picture, so the bent top stays smooth.
  const angles = [];
  for (let j = 0; j <= 40; j++) { const q = -Math.PI / 2 + Math.PI * j / 40; angles.push(q, Math.atan2(Math.sin(q) / ci, Math.cos(q))); }
  const right = angles.sort((a, b) => a - b).filter((q, i, l) => !i || q - l[i - 1] > 1e-6).map(point);
  const left = right.slice(1, -1).reverse().map(([x, y, near, psi]) => [-x, y, near, Math.PI - psi]);
  const up = right.filter((p) => p[3] >= 0), down = right.filter((p) => p[3] < 0).map(([x, y, near, psi]) => [x, y, near, psi + TAU]);
  const all = [...up, ...left, ...down];
  all.push([all[0][0], all[0][1], 0, TAU + all[0][3]]);
  const sum = [0];
  for (let j = 1; j < all.length; j++) sum.push(sum[j - 1] + Math.hypot(all[j][0] - all[j - 1][0], all[j][1] - all[j - 1][1]));
  const out = [];
  for (let i = 0, j = 1; i < HOLE_N; i++) {
    const d = sum[sum.length - 1] * i / HOLE_N;
    while (sum[j] < d) j++;
    const f = (d - sum[j - 1]) / (sum[j] - sum[j - 1] || 1);
    out.push(all[j - 1].map((v, q) => lerp(v, all[j][q], f)));
  }
  out.split = out.findIndex((p) => p[3] > Math.PI);
  return out;
}

const hole = { size: 0, off: false, t: 0, draw: null, dirty: true, w: 0, h: 0, d: 1 };   // size: 0 at the start, 1 when the ship crosses the event horizon
function holeFit() {
  hole.d = Math.min(2, window.devicePixelRatio || 1);
  hole.w = stage.clientWidth; hole.h = stage.clientHeight; hole.dirty = true;
  HOLE_CANVAS.width = Math.round(hole.w * hole.d); HOLE_CANVAS.height = Math.round(hole.h * hole.d);
  if (hole.draw) hole.draw(hole.t);   // resizing empties the canvas: draw at once, not a frame later
}
// Where the hole is now, in stage pixels: center, pixels per disk unit, and the line weight
function holePlace() {
  const { w, h } = hole, S = HOLE.START, E = HOLE.END, e = Math.pow(hole.size, 1.25);
  const r = S.r * Math.pow(E.r / S.r, e) * Math.min(w, h);
  return { x: lerp(S.x, E.x, e) * w, y: lerp(S.y, E.y, e) * h, u: r / HOLE_SHADOW, px: 1.15 * Math.max(1, Math.sqrt(r / 28)) };   // line weight grows more slowly than the hole
}
// The lines and their colors (0–1), shared by both ways of drawing
function holeLines() {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), R = rng(7);
  // hot on the left, where the disk turns toward us; dim and red on the right; cooler farther out
  const heat = [C.bhhot, C.bhdisk1, C.bhdisk2, C.bhdisk3, C.bhdisk4].map(rgb);
  const tint = (q) => { q = Math.max(0, Math.min(.999, q)) * 4; const i = Math.floor(q); return heat[i].map((c, k) => lerp(c, heat[i + 1][k], q - i)); };
  const hazeStops = [.12, .34, .52, .72, .95].map(tint);
  const hazeColor = (x) => { const q = Math.max(0, Math.min(.999, (x / HOLE.R1 + 1) / 2)) * 4, i = Math.floor(q); return hazeStops[i].map((c, k) => lerp(c, hazeStops[i + 1][k], q - i)); };
  const thin = 12 / HOLE.LINES;
  const lines = Array.from({ length: HOLE.LINES }, (_, i) => {
    const t = i / (HOLE.LINES - 1), r = lerp(HOLE.R0, HOLE.R1, Math.pow(t, HOLE.SPREAD)), p = holeOrbit(r);
    p.forEach((q) => {   // each point's color, opacity and weight (near lines are heavier, the nearest most)
      const x = q[0] / HOLE.R1, near = q[2];
      q.color = tint(.32 + .36 * x + .26 * t - .12 * near);
      q.alpha = (1 - .3 * x) * lerp(1, .72, t) * (1 + .4 * near);
      q.width = (.85 + near * (.1 + .6 * t)) * Math.pow(thin, .25 + .6 * near);
    });
    return { p, split: p.split, haze: lerp(HOLE.HAZE[0], HOLE.HAZE[1], t),
      // streaks: golden-ratio starts keep neighboring lines' streaks from lining up
      start: i * .618 % 1, speed: 1 / (HOLE.PERIOD * Math.pow(r / HOLE.R0, 1.1)), streaks: Math.round(lerp(HOLE.STREAKS[0], HOLE.STREAKS[1], R())), seed: i + 1 };
  });
  const under = [6.3, 9].map((r, i) => {   // the hole's second image of the disk: two thin rings under it
    const p = holeOrbit(r, true);
    p.forEach((q) => { q.color = heat[2]; q.alpha = (.6 - .25 * i) / .42; q.width = .7 / .55; });
    return { p, split: HOLE_N, start: 0, speed: 0, streaks: 0, seed: 0 };
  });
  return { lines, under, hazeColor, rgb };
}

const HOLE_GLSL = {
  head: `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
  `,
  // Disk units → the canvas. uPlace: center x, y and pixels per unit; uTurn: the tilt's cosine and sine
  place: `
    uniform vec2 uSize; uniform vec3 uPlace; uniform vec2 uTurn;
    vec2 turn(vec2 p) { return vec2(p.x * uTurn.x - p.y * uTurn.y, p.x * uTurn.y + p.y * uTurn.x); }
    vec4 clip(vec2 px) { return vec4(px.x / uSize.x * 2. - 1., 1. - px.y / uSize.y * 2., 0., 1.); }
  `,
  // Lines: ribbons a little wider than the widest streak; the fragment shader draws the faint line and its streaks
  lineV: `
    attribute vec2 aPos, aNormal; attribute vec2 aAlong;   // aAlong: how far around the line (0 to 1), which side
    attribute vec3 aColor; attribute vec2 aLook;           // aLook: opacity, weight
    attribute vec4 aFlow;                                  // start, speed, streaks, seed
    uniform float uTime, uPx;
    varying vec3 vColor; varying vec4 vLine; varying vec4 vFlow;
    void main() {
      float weight = aLook.y * uPx, reach = .72 * weight + 1.;
      gl_Position = clip(uPlace.xy + turn(aPos * uPlace.z + aNormal * aAlong.y * reach));
      vColor = aColor; vLine = vec4(aAlong.x, aAlong.y * reach, aLook.x, weight);
      vFlow = vec4(fract(aFlow.x + uTime * aFlow.y), aFlow.zw, 0.);
    }
  `,
  lineF: `
    varying vec3 vColor; varying vec4 vLine; varying vec4 vFlow;
    float rnd(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 437.585); }
    // how much of a pixel at distance d a stroke of half-width w covers
    float cover(float w, float d) { return min(clamp(w + .5 - abs(d), 0., 1.), 2. * w); }
    void main() {
      float faint = min(1., .42 * vLine.z) * cover(.275 * vLine.w, vLine.y), streak = 0., n = vFlow.y;
      if (n > .5) {
        float x = fract(vFlow.x - vLine.x) * n, k = floor(x), f = x - k;   // the streak's number, and how far behind its head
        float len = .55 + .33 * rnd(vFlow.z, k), wide = 1.15 * (.75 + .5 * rnd(vFlow.z + 40., k));
        streak = min(1., vLine.z) * min(1., f / n / .028) * clamp((len - f) / (len * .5), 0., 1.) * cover(.5 * wide * vLine.w, vLine.y);
      }
      float a = 1. - (1. - faint) * (1. - streak);
      gl_FragColor = vec4(vColor * a, a);
    }
  `,
  // Haze between the lines. uNear 1: the near side where it crosses the shadow, over its dark fill
  hazeV: `
    attribute vec2 aPos; attribute vec4 aColor;
    varying vec2 vPos; varying vec4 vColor;
    void main() { gl_Position = clip(uPlace.xy + turn(aPos * uPlace.z)); vPos = aPos; vColor = aColor; }
  `,
  hazeF: `
    uniform float uNear, uUnit, uEdge; uniform vec3 uShade1, uShade2;
    varying vec2 vPos; varying vec4 vColor;
    void main() {
      vec4 c = vec4(vColor.rgb * vColor.a, vColor.a);
      if (uNear > .5) {
        c += vec4(mix(uShade1, uShade2, clamp(vPos.x / 12. + .5, 0., 1.)), 1.) * .94 * (1. - c.a);
        c *= clamp((uEdge - length(vPos)) * uUnit + .5, 0., 1.);
      }
      gl_FragColor = c;
    }
  `,
  // Round things: the glow (uKind 0), the shadow and its bright ring (1)
  discV: `
    attribute vec2 aPos; uniform float uReach; varying vec2 vPos;
    void main() { vPos = aPos * uReach; gl_Position = clip(uPlace.xy + turn(vPos * uPlace.z)); }
  `,
  discF: `
    uniform float uKind, uUnit, uPx, uShadow; uniform vec3 uGlow1, uGlow2, uRing, uBlack; varying vec2 vPos;
    void main() {
      float r = length(vPos);
      if (uKind < .5) {
        float q = clamp((r - uShadow) / (25. - uShadow), 0., 1.);
        float a = q < .45 ? mix(.24, .08, q / .45) : .08 * (1. - (q - .45) / .55);
        gl_FragColor = vec4(mix(uGlow1, uGlow2, min(1., q / .45)) * a, a);
      } else {
        float ring = clamp(.65 * uPx + .5 - abs(r - uShadow - .12) * uUnit, 0., 1.), dark = clamp((uShadow - r) * uUnit + .5, 0., 1.);
        gl_FragColor = vec4(mix(uBlack * dark, uRing, ring), max(dark, ring));
      }
    }
  `,
  starV: `
    attribute vec4 aStar; attribute float aPhase;   // place (ship units), radius, rate
    uniform vec3 uView; uniform float uTime, uStill; varying float vAlpha, vR;
    void main() {
      gl_Position = clip((aStar.xy - uView.xy) * uView.z);
      vR = aStar.z * uView.z; gl_PointSize = 2. * vR + 2.;
      vAlpha = uStill > .5 ? .7 : .575 + .425 * sin(uTime * aStar.w + aPhase);
    }
  `,
  starF: `
    uniform vec3 uStar; varying float vAlpha, vR;
    void main() { float a = vAlpha * clamp(vR + .5 - length(gl_PointCoord - .5) * (2. * vR + 2.), 0., 1.); gl_FragColor = vec4(uStar * a, a); }
  `
};
// Builds the hole's shapes on the graphics card and returns draw(t), or null if WebGL isn't available
function holeGL() {
  const gl = HOLE_CANVAS.getContext('webgl', { antialias: false, depth: false });   // the shaders smooth their own edges
  if (!gl) return null;
  const { lines, under, hazeColor, rgb } = holeLines(), N = HOLE_N, stars = rng(11);
  const program = (v, f) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'precision highp float;' + HOLE_GLSL.place + v], [gl.FRAGMENT_SHADER, HOLE_GLSL.head + f]].forEach(([type, text]) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, text); gl.compileShader(sh); gl.attachShader(p, sh);
    });
    // attributes get slots 0, 1, 2… in the order they're written, the same in every browser (mesh() relies on it)
    let slot = 0;
    for (const m of v.matchAll(/attribute \w+ ([^;]+);/g)) m[1].split(',').forEach((name) => gl.bindAttribLocation(p, slot++, name.trim()));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Event Horizon: black hole shader', gl.getProgramInfoLog(p) || gl.getError()); return null; }
    const at = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); }
    return { p, at };
  };
  const P = { line: program(HOLE_GLSL.lineV, HOLE_GLSL.lineF), haze: program(HOLE_GLSL.hazeV, HOLE_GLSL.hazeF), disc: program(HOLE_GLSL.discV, HOLE_GLSL.discF), star: program(HOLE_GLSL.starV, HOLE_GLSL.starF) };
  if (!P.line || !P.haze || !P.disc || !P.star) return null;
  const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
  // a mesh: one buffer of floats, laid out as [attribute, floats] in order
  const mesh = (prog, layout, data, index) => {
    const size = layout.reduce((n, l) => n + l[1], 0), vb = buffer(gl.ARRAY_BUFFER, new Float32Array(data)), ib = index && buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index));
    const spots = layout.map(([name, n]) => [gl.getAttribLocation(prog.p, name), n]);
    return () => {
      gl.useProgram(prog.p); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      if (ib) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      for (let i = 0; i < 8; i++) (i < spots.length ? gl.enableVertexAttribArray : gl.disableVertexAttribArray).call(gl, i);
      let off = 0;
      spots.forEach(([a, n]) => { gl.vertexAttribPointer(a, n, gl.FLOAT, false, size * 4, off); off += n * 4; });
    };
  };
  // two triangles between points j and j + 1 of two rows of vertices that start at a and b
  const quad = (out, a, b, j, step) => out.push(a + j * step, b + j * step, a + (j + 1) * step, a + (j + 1) * step, b + j * step, b + (j + 1) * step);

  // Lines: each point twice, once for each side of its ribbon; the last point repeats the first
  const lineData = [], far = [], low = [], near = [];
  const ribbon = (l, first) => {
    for (let j = 0; j <= N; j++) {
      const q = l.p[j % N], a = l.p[(j + N - 1) % N], b = l.p[(j + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      [-1, 1].forEach((side) => lineData.push(q[0], q[1], -dy / len, dx / len, j / N, side, ...q.color, q.alpha, q.width, l.start, l.speed, l.streaks, l.seed));
    }
    return first + 2 * (N + 1);
  };
  let first = 0;
  lines.forEach((l) => { l.first = first; first = ribbon(l, first); });
  under.forEach((l) => { for (let j = 0; j < N; j++) quad(low, first, first + 1, j, 2); first = ribbon(l, first); });
  lines.slice().reverse().forEach((l) => { for (let j = 0; j < l.split; j++) quad(far, l.first, l.first + 1, j, 2); });
  lines.forEach((l) => { for (let j = l.split; j < N; j++) quad(near, l.first, l.first + 1, j, 2); });
  const useLines = mesh(P.line, [['aPos', 2], ['aNormal', 2], ['aAlong', 2], ['aColor', 3], ['aLook', 2], ['aFlow', 4]], lineData, [...far, ...low, ...near]);
  // Haze: whole rings, then the near side again (drawn only where it crosses the shadow, so no seam shows at the tips)
  const hazeData = [], rings = [], front = [], split = Math.max(...lines.map((l) => l.split));
  lines.forEach((l) => l.p.forEach((q) => hazeData.push(q[0], q[1], ...hazeColor(q[0]), l.haze)));
  for (let i = 0; i < lines.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const k = (j + 1) % N, a = i * N, b = a + N, six = [a + j, b + j, a + k, a + k, b + j, b + k];
      rings.push(...six);
      if (j >= split && k) front.push(...six);
    }
  }
  const useHaze = mesh(P.haze, [['aPos', 2], ['aColor', 4]], hazeData, [...rings, ...front]);
  const useDisc = mesh(P.disc, [['aPos', 2]], [-1, -1, 1, -1, -1, 1, 1, 1]);
  const starData = [];
  for (let i = 0; i < 18; i++) starData.push(-300 + stars() * 2150, -260 + stars() * 1560, 1.1 + stars() * .9, 3.4 / (1.8 + stars() * 2), stars() * 6.28);
  const useStars = mesh(P.star, [['aStar', 4], ['aPhase', 1]], starData);
  // colors never change
  const color = (prog, name, hex) => { gl.useProgram(prog.p); gl.uniform3fv(prog.at[name], rgb(hex)); };
  color(P.haze, 'uShade1', C.bhshade1); color(P.haze, 'uShade2', C.bhshade2);
  color(P.disc, 'uGlow1', C.bhdisk2); color(P.disc, 'uGlow2', C.bhdisk3); color(P.disc, 'uRing', C.bhring); color(P.disc, 'uBlack', C.black);
  color(P.star, 'uStar', C.star);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return (t) => {
    const o = holePlace(), d = hole.d, unit = o.u * d, px = o.px * d, tilt = HOLE.TILT * Math.PI / 180, W = HOLE_CANVAS.width, H = HOLE_CANVAS.height;
    const time = REDUCE ? 0 : t;
    const set = ({ at }) => { gl.uniform2f(at.uSize, W, H); if (at.uPlace) { gl.uniform3f(at.uPlace, o.x * d, o.y * d, unit); gl.uniform2f(at.uTurn, Math.cos(tilt), Math.sin(tilt)); } };
    const disc = (kind, reach) => {
      const { at } = P.disc; useDisc(); set(P.disc);
      gl.uniform1f(at.uKind, kind); gl.uniform1f(at.uReach, reach); gl.uniform1f(at.uUnit, unit); gl.uniform1f(at.uPx, px); gl.uniform1f(at.uShadow, HOLE_SHADOW);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const hazePart = (isNear, from, count) => {
      const { at } = P.haze; useHaze(); set(P.haze);
      gl.uniform1f(at.uNear, isNear); gl.uniform1f(at.uUnit, unit); gl.uniform1f(at.uEdge, HOLE_SHADOW + .12 + o.px / o.u);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2);
    };
    const linePart = (from, count) => {
      const { at } = P.line; useLines(); set(P.line);
      gl.uniform1f(at.uTime, time); gl.uniform1f(at.uPx, px);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2);
    };
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    useStars(); set(P.star);
    gl.uniform3f(P.star.at.uView, VIEW.x, VIEW.y, VIEW.s * d); gl.uniform1f(P.star.at.uTime, time); gl.uniform1f(P.star.at.uStill, REDUCE ? 1 : 0);
    gl.drawArrays(gl.POINTS, 0, 18);
    disc(0, 25);
    hazePart(0, 0, rings.length);
    linePart(0, far.length + low.length);            // the far side, then the rings under the hole
    disc(1, HOLE_SHADOW + .2 + 2 * o.px / o.u);
    hazePart(1, rings.length, front.length);
    linePart(far.length + low.length, near.length);  // the near side
  };
}
// Without WebGL: the same picture with even lines and no streaks, on a 2D canvas
function holeStill() {
  const g = HOLE_CANVAS.getContext('2d'), { lines, under, hazeColor } = holeLines(), N = HOLE_N;
  if (!g) return () => {};
  const css = (c, a) => `rgba(${c.map((v) => Math.round(v * 255)).join()},${a})`;
  const path = (pts, close) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (close) p.closePath(); return p; };
  const outer = lines[lines.length - 1].p, inner = lines[0].p;
  const ring = path(outer, true); ring.addPath(path(inner, true));
  const nearSide = path(inner.slice(inner.split).concat(outer.slice(outer.split).reverse()), true);
  lines.forEach((l) => { l.far = path(l.p.slice(0, l.split + 1)); l.near = path(l.p.slice(l.split).concat([l.p[0]])); });
  under.forEach((l) => { l.far = path(l.p, true); });
  const across = (at) => { const f = g.createLinearGradient(-HOLE.R1, 0, HOLE.R1, 0); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, at((i / 4 - 1) * HOLE.R1)); return f; };
  const haze = across((x) => css(hazeColor(x), .2)), ink = across((x) => css(hazeColor(x * .8), .75));
  const stroke = (p, w) => { g.lineWidth = w; g.stroke(p); };
  let drawn = '';
  return () => {
    const o = holePlace(), px = o.px / o.u, key = [hole.w, hole.h, Math.round(hole.size * 200)].join();
    if (key === drawn && !hole.dirty) return;
    drawn = key;
    g.setTransform(hole.d, 0, 0, hole.d, 0, 0); g.clearRect(0, 0, hole.w, hole.h);
    g.translate(o.x, o.y); g.rotate(HOLE.TILT * Math.PI / 180); g.scale(o.u, o.u);
    g.fillStyle = haze; g.fill(ring, 'evenodd');
    g.strokeStyle = ink; lines.concat(under).forEach((l) => stroke(l.far, px * .7));
    g.beginPath(); g.arc(0, 0, HOLE_SHADOW, 0, Math.PI * 2); g.fillStyle = C.black; g.fill();
    g.strokeStyle = C.bhring; g.lineWidth = px * 1.3; g.stroke();
    // the near side hides the ring and the shadow behind it
    g.save(); g.beginPath(); g.arc(0, 0, HOLE_SHADOW + .12 + px, 0, Math.PI * 2); g.clip(); g.fillStyle = C.bhshade1; g.fill(nearSide); g.fillStyle = haze; g.fill(nearSide); g.restore();
    g.strokeStyle = ink; lines.forEach((l) => stroke(l.near, px * .6));
  };
}
function drawBlackHole() {
  let paint = holeGL() || holeStill();
  hole.draw = (t) => { paint(t); hole.dirty = false; hole.t = t; };
  // the browser can take the graphics card away (a sleeping laptop, a driver restart) and give it back
  HOLE_CANVAS.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paint = () => {}; });
  HOLE_CANVAS.addEventListener('webglcontextrestored', () => { paint = holeGL() || paint; hole.dirty = true; });
  let pace = 1 / 30, turn = 0;   // average seconds between draws: a device that can't keep up draws the hole half as often
  ANIM.push((t, dt) => {
    pace = lerp(pace, dt, .05); turn++;
    const want = 1 - GAME.horizon / SETTINGS.HORIZON, gap = want - hole.size;
    if (Math.abs(gap) > .0005) { hole.size += REDUCE ? gap : gap * (1 - Math.exp(-HOLE.EASE * dt)); hole.dirty = true; }
    if (hole.off || (REDUCE && !hole.dirty) || (pace >= .04 && turn % 2 === 0)) return;
    const began = DEV ? performance.now() : 0;
    hole.draw(t);
    if (DEV) { PERF.hole += performance.now() - began; PERF.draws++; }
  });
}

/* ==== SECTION: Engines (left) ====
   Layered metal housings: a dark housing with its side face, blue glow bands, beveled cream caps, and nozzles
   whose plumes flicker in the sky layer. The side pods are drawn under the hull and stick out past it (gUnder); the main engine plugs into the back notch on top of it (gOver). */
function drawEngines(gUnder, gOver, gSky) {
  const side = TRACE.PODS;
  const NOZZLES = [[102, side, 46], [102, SHIP_H - side, 46], [94, 512, 70]];   // [exit x, center y, height]
  add(gSky, NOZZLES.map(([x, y, h]) => `<ellipse class="eh-plume" cx="${x - 36}" cy="${y}" rx="46" ry="${f1(h * .36)}" fill="url(#eh-plume)"/>`).join(''));
  const o = C.outline;
  // a beveled cream cap: side face, top, light rim, rivets (chamfered rectangle)
  const cap = (x1, y1, x2, y2, c) => {
    const p = (dy) => pts([[x1 + c, y1 + dy], [x2 - c, y1 + dy], [x2, y1 + c + dy], [x2, y2 - c + dy], [x2 - c, y2 + dy], [x1 + c, y2 + dy], [x1, y2 - c + dy], [x1, y1 + c + dy]]);
    return `<polygon points="${p(5)}" fill="${C.hullside}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="${p(0)}" fill="${C.hull}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${x1 + c + 1} ${y1 + 3.5} H${x2 - c - 1}" stroke="${C.hulllit}" stroke-width="2.5" stroke-linecap="round"/>
      <g fill="${C.hullrivet}"><circle cx="${x1 + 5}" cy="${y1 + c + 3}" r="1.3"/><circle cx="${x2 - 5}" cy="${y1 + c + 3}" r="1.3"/>
        <circle cx="${x1 + 5}" cy="${y2 - c - 1}" r="1.3"/><circle cx="${x2 - 5}" cy="${y2 - c - 1}" r="1.3"/></g>`;
  };
  // a blue glow band (a lit ring around a housing)
  const band = (x, y1, y2, w) => `<rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}" rx="${w / 2}" fill="${C.armordark}" stroke="${o}" stroke-width="3"/>
    <rect x="${x + 2.5}" y="${y1 + 4}" width="${w - 5}" height="${y2 - y1 - 8}" rx="${(w - 5) / 2}" fill="${C.hullblue}"/>
    <rect x="${x + w / 2 - 1}" y="${y1 + 8}" width="2" height="${y2 - y1 - 16}" rx="1" fill="${C.cyanpale}" opacity=".9"/>`;
  // a nozzle bell flaring toward the rear, with the lit exit
  const nozzle = (x, cy, h) => `<path d="M${x + 34} ${cy - h * .38} L${x + 34} ${cy + h * .38} L${x + 6} ${cy + h / 2} L${x + 6} ${cy - h / 2} Z" fill="url(#eh-metalDark)" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${x + 14} ${cy - h * .45} V${cy + h * .45} M${x + 24} ${cy - h * .42} V${cy + h * .42}" stroke="${C.metal3}" stroke-width="2"/>
    <rect x="${x - 2}" y="${cy - h / 2 - 1}" width="11" height="${h + 2}" rx="5" fill="${C.hullblue}" stroke="${o}" stroke-width="2.5"/>
    <rect x="${x + 1}" y="${cy - h / 2 + 5}" width="4" height="${h - 10}" rx="2" fill="${C.cyanpale}" opacity=".85"/>`;
  const housing = (x1, y1, x2, y2, r) => `<rect x="${x1}" y="${y1 + 6}" width="${x2 - x1}" height="${y2 - y1}" rx="${r}" fill="${C.armordark}" stroke="${o}" stroke-width="4"/>
    <rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="${r}" fill="${C.armor}" stroke="${o}" stroke-width="4"/>
    <rect x="${x1 + 5}" y="${y1 + 4}" width="${x2 - x1 - 10}" height="3" rx="1.5" fill="${C.armorlit}"/>`;
  const pod = (cy) => `${nozzle(102, cy, 46)}${housing(134, cy - 22, 238, cy + 22, 9)}
    ${band(138, cy - 28, cy + 28, 12)}${cap(158, cy - 15, 228, cy + 13, 6)}
    <path d="M193 ${cy - 13} V${cy + 11}" stroke="${C.hullline}" stroke-width="1.8"/>
    <rect x="231" y="${cy - 2}" width="5" height="4" rx="1" fill="${C.pink}"/>`;
  add(gUnder, `${pod(side)}${pod(SHIP_H - side)}`);
  add(gOver, `${nozzle(94, 512, 70)}
    ${housing(130, 474, 280, 550, 12)}
    ${band(134, 464, 560, 14)}${band(252, 470, 554, 9)}
    ${cap(156, 482, 240, 506, 6)}${cap(156, 520, 240, 544, 6)}
    <rect x="164" y="508" width="68" height="9" rx="2" fill="url(#eh-grate)" stroke="${o}" stroke-width="1.5"/>
    <rect x="238" y="508" width="9" height="8" rx="2" fill="${C.pink}" stroke="${o}" stroke-width="1.5"/>`);
  const plumes = [...gSky.querySelectorAll('.eh-plume')];
  const base = plumes.map((p) => ({ cx: +p.getAttribute('cx'), rx: +p.getAttribute('rx') }));
  ANIM.push((t) => {
    if (REDUCE) return;
    plumes.forEach((p, i) => {
      const k = .85 + .1 * Math.sin(t * 23 + i * 2) + .05 * Math.sin(t * 37 + i);
      p.setAttribute('rx', f1(base[i].rx * k)); p.setAttribute('cx', f1(base[i].cx + base[i].rx * (1 - k)));
    });
  });
}

/* ==== SECTION: Hull (one outline, built in layers) ====
   The rooms sit inside one outer shape, a brain seen from above. The hull is built in layers that step in toward
   the rooms, so the corners between the rooms and the outline fill with hull. Bottom up:
     armor   a dark rim past the outline (thicker below, for the 3/4 view), blue light panels, pink running lights
     outer   the layer along the outline
     middle  a layer stepped in from the outline (MID) that fills the corners, with seams, slots, lights and hatches
     inner   a raised layer that hugs the rooms (HUG past each room's floor), kept inside the middle layer
   The side engines sit between the outer and middle layers (see Engines). The outline is HULL_TRACE: its top half is listed
   and the bottom half mirrors it. The layers are the same outline moved inward, cut out with wide strokes (clips and masks),
   so they follow every bend and fold of it. BOX (Settings) is this hull's size. After changing the outline, open the page
   with ?dev and look in the console for its warnings. */
const HULL = {
  UNDER: 16,      // extra armor shown below bottom-facing edges
  DROP: 8,        // side faces shown below each layer
  MID: -26,       // middle layer's outer edge
  HUG: 54        // inner layer: reach past each room's floor (the wall tops end at 29.5)
};

// The hull's outline (the edge of the outer layer), top half, back → front, as x, y pairs; the bottom half mirrors it.
// The bump at the back center is where the main engine sits. At the front (the last three rows) a shallow bump runs in
// one smooth curve from a fold at the shoulder to the center line.
// Keep the outline 58 or more from every floor, so the middle layer clears the wall
// tops (?dev warns in the console when it doesn't); at this size the tightest spot is the planter alcove.
const HULL_TRACE = [
  158.5, 512, 159, 477.5, 160.5, 470, 163.5, 464, 166.5, 461, 172.5, 456.5, 177, 448.5, 183, 442, 194.5, 435,
  212, 427, 206.5, 420, 205, 414, 192.5, 414, 186, 412.5, 181, 410.5, 177, 406, 174, 400.5, 173, 393.5, 173.5, 378,
  174.5, 374, 177, 369, 180.5, 365.5, 191.5, 359.5, 193, 344, 194.5, 338.5, 197.5, 334, 204.5, 326.5, 223.5, 312,
  233.5, 298, 247, 281.5, 247, 279.5, 242, 270.5, 241, 266.5, 241, 234, 241.5, 228, 243, 223.5, 246, 218, 250, 213,
  286, 178, 296, 171, 304, 167.5, 339.5, 162, 345, 157, 355, 146, 360, 142.5, 368, 139, 399.5, 132, 411.5, 120.5,
  419, 114.5, 423.5, 112, 430.5, 110.5, 448, 108, 461.5, 105.5, 519, 87.5, 545.5, 80, 553.5, 79, 564.5, 78.5,
  575.5, 68, 580.5, 65, 586, 62.5, 592.5, 61, 613.5, 58, 618.5, 56, 623.5, 55, 673.5, 51.5, 709.5, 50, 748, 50.5,
  757, 51, 765, 52.5, 768.5, 54.5, 799.5, 78.5, 854, 79, 869, 87.5, 883, 80, 929, 79.5, 932, 81, 938, 86,
  950.5, 87, 960.5, 90.5, 965.5, 94, 982, 108.5, 1032, 109, 1040.5, 113, 1051, 122.5, 1053, 123.5, 1073, 123.5,
  1083.5, 117.5, 1088, 116.5, 1109, 116.5, 1128, 118.5, 1134.5, 120, 1139, 123, 1162, 145.5, 1200, 146,
  1212.5, 148.5, 1221.5, 152.5, 1229.5, 157.5, 1237, 164, 1256, 186.5, 1280.5, 196.5, 1288, 201, 1295, 207,
  1302, 217, 1305.5, 224.5, 1309.5, 237, 1313, 242, 1368.5, 258.5, 1376.5, 262, 1384.5, 269, 1390.5, 276,
  1405, 296, 1418, 300, 1429, 307.5, 1438.5, 316.5, 1446, 327, 1453, 338.5, 1458.5, 350.5, 1463.5, 363,
  1467, 375, 1470.5, 387, 1473.5, 399.5, 1476.5, 412, 1478.5, 425, 1480.5, 437.5, 1482, 451, 1483.5, 464,
  1484.5, 477.5, 1485.5, 491, 1486, 512];
const TRACE = {
  ARMOR: 9,           // armor rim past the outline (thin, so the layers fit past the planter alcove)
  FOLD: 12,           // a bend inward of this many degrees or more (over 24 along the outline) is a fold
  DIVIDE: 28,         // length of the line across the outer layer at each fold
  RIM: 5.5, SEAM: 13, // the light rim and the seam inside the outer layer's edge
  HATCH: [1106, 204], // the top hatch on the middle layer
  PODS: 387,          // the side engines sit on the outline's side-engine bumps (the top one's center line)
  BAND: { DEPTH: 52,  // details on the front bump's wide inner band, this far inside the outline:
    MARKS: [[18, 3, true], [52, 1], [86, 0], [120, 2], [154, 3], [196, 1]] },   // [back from the center line along the outline, kind (see detailSet), cyan light?]
  FRONT: [[1384, 376], [1396, 420], [1406, 512]],   // the inner layer around the command center also wraps these points (top half), so it reaches the middle layer's edge all along the front bump
};

// shapes the inner layer wraps: [shape (top half), symmetric already?]; each room's convex outline, offset by HUG
const HUG_SHAPES = [
  [() => ROOMS[0].poly.concat(ROOMS[2].poly.map(mirror)), false],   // engine room and reactor
  [() => ROOMS[1].poly.concat(ROOMS[3].poly.map(mirror)), false],   // life support and shield bay
  [() => CC_POLY.concat(TRACE.FRONT, TRACE.FRONT.map(mirror)), true],
  [() => [[300, 462], [1080, 462], [1080, 562], [300, 562]], true]   // corridor
];
function convexHull(points) {        // monotone chain; clockwise on screen (y down)
  const p = points.map((q) => q.slice()).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; list.forEach((q) => { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }); return h; };
  return half(p).slice(0, -1).concat(half(p.slice().reverse()).slice(0, -1));
}
function offsetPoly(poly, dd) {      // mitered outward offset of a convex clockwise polygon
  const n = poly.length;
  const N = poly.map((a, i) => { const b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  return poly.map((v, i) => {
    const a = N[(i - 1 + n) % n], b = N[i], k = dd / (1 + a[0] * b[0] + a[1] * b[1]);
    return [v[0] + (a[0] + b[0]) * k, v[1] + (a[1] + b[1]) * k];
  });
}
// The top half of a guide line, as evenly spaced points (2 apart) with arc length and outward normal
function hullCurve(dense) {
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = cum[cum.length - 1], n = Math.round(total / 2), out = [];
  let j = 0;
  for (let k = 0; k <= n; k++) {
    const sv = total * k / n;
    while (j < cum.length - 2 && cum[j + 1] < sv) j++;
    const u = (sv - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push({ x: dense[j][0] + (dense[j + 1][0] - dense[j][0]) * u, y: dense[j][1] + (dense[j + 1][1] - dense[j][1]) * u, s: sv });
  }
  out.forEach((q, i) => {           // clockwise on screen, so the outward normal is (ty, -tx)
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    q.nx = ty / l; q.ny = -tx / l;
  });
  out[0].ny = out[out.length - 1].ny = 0;   // the notches sit on the center line
  return out;
}
// Shared drawing tools for one guide line: at(s) is the point at arc length s, off(p, d) moves it d along its normal
function hullKit(base) {
  const n = base.length - 1, total = base[n].s;
  const at = (s) => base[Math.round(Math.max(0, Math.min(total, s)) / total * n)];
  const off = (p, d) => [p.x + p.nx * d, Math.min(p.y + p.ny * d, SHIP_H / 2)];
  const flip = (a, m) => m ? a.map(mirror) : a;
  const both = (fn) => fn(false) + fn(true);
  const d = (a, z) => 'M' + a.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L') + (z === false ? '' : 'Z');
  const tilt = (s, m) => { const p = at(s), a = Math.atan2(p.nx, -p.ny) * 180 / Math.PI; return f1(m ? -a : a); };
  return { base, total, at, off, flip, both, d, tilt };
}
const nearFloor = (x, y, r) => FLOORS.some((f) => inPoly(x, y, f.poly) || f.poly.some((q, i) => {
  const b = f.poly[(i + 1) % f.poly.length], vx = b[0] - q[0], vy = b[1] - q[1];
  const u = Math.max(0, Math.min(1, ((x - q[0]) * vx + (y - q[1]) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(x - q[0] - u * vx, y - q[1] - u * vy) < r;
}));

// The room-hugging shapes of the inner layer, and their drawing: one outline around all of them (outlines first,
// then fills), with a dropped copy for the side face
function hullHugs() {
  return HUG_SHAPES.flatMap(([shape, sym]) => {
    const p = offsetPoly(convexHull(shape()), HULL.HUG);
    return sym ? [p] : [p, p.map(mirror)];
  });
}
function hugUnion(hugs) {
  const o = C.outline, P = (q) => `<polygon points="${pts(q)}"/>`;
  const union = (fill, dy) => `<g transform="translate(0 ${dy})"><g fill="${o}" stroke="${o}" stroke-width="8" stroke-linejoin="miter">${hugs.map(P).join('')}</g>` +
    `<g fill="${fill}">${hugs.map(P).join('')}</g></g>`;
  return union(C.hullside, HULL.DROP) + union(C.hull, 0);
}
// A set of hull details, gathered by kind so each kind shares one group. mark(kind, v, c, seam, cyan) adds one at
// c and at its mirror, turned to the outline at arc length v: kind 0 a seam between the two points in seam,
// 1 a slot, 2 three rivets, 3 a light (pink unless cyan). markup() continues an open <g> of line settings.
function detailSet(K) {
  const { flip, both, d, tilt } = K, o = C.outline;
  let mSeams = '', slots = '', dots = '', rivets = '';
  const mark = (kind, v, c, seam, cyan) => {
    both((m) => {
      const q = flip([c], m)[0], tr = `translate(${f1(q[0])} ${f1(q[1])}) rotate(${tilt(v, m)})`;
      if (kind === 0) mSeams += `<path d="${d(flip(seam, m), false)}"/>`;
      else if (kind === 1) slots += `<g transform="${tr}"><rect x="-11" y="-3.2" width="22" height="6.4" rx="3.2"/><rect x="-7.5" y="-1" width="15" height="2" rx="1" fill="${C.armorlit}" stroke="none"/></g>`;
      else if (kind === 2) rivets += `<g transform="${tr}"><circle cx="-7" r="1.6"/><circle r="1.6"/><circle cx="7" r="1.6"/></g>`;
      else dots += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.6" fill="${cyan ? C.cyan : C.pink}"/>`;
      return '';
    });
  };
  const markup = () => `<g stroke="${C.hullseam}" stroke-width="2.2">${mSeams}</g></g>
    <g fill="${C.armor}" stroke="${o}" stroke-width="1.4">${slots}</g>
    <g fill="${C.hullrivet}">${rivets}</g>
    <g stroke="${o}" stroke-width="1.3">${dots}</g>`;
  return { mark, markup };
}
// Details on the middle layer, every 40 along the outline where the layer is open (not under the inner layer or
// near a floor): seams, slots, rivets and lights in turn, then the two hatches. spot(v, dd) is the point dd
// inside the middle layer's edge at arc length v. The markup continues an open <g> of line settings.
function hullDetails(K, hugs, spot, total) {
  const o = C.outline, S = detailSet(K);
  const underHug = (x, y) => hugs.some((q) => inPoly(x, y, q));
  for (let v = 30, k = 0; v < total - 30; v += 40) {
    const c = spot(v, -16);
    if (!c || underHug(c[0], c[1]) || nearFloor(c[0], c[1], W_BAND + 14)) continue;
    const kind = k++ % 4;
    S.mark(kind, v, c, kind === 0 && [spot(v, -4), spot(v, -30)], k % 8 === 0);
  }
  // hull hatches in the open stretch between life support and the command center
  const [hx, hy] = TRACE.HATCH;
  const hatch = (y) => `<g transform="translate(${hx} ${y})">
      <rect x="-40" y="-14" width="80" height="28" rx="6" fill="${C.hullside}" stroke="${o}" stroke-width="2.5"/>
      <rect x="-34" y="-9" width="42" height="18" rx="3" fill="url(#eh-grate)" stroke="${o}" stroke-width="1.5"/>
      <rect x="13" y="-9" width="21" height="18" rx="3" fill="${C.armor}" stroke="${o}" stroke-width="1.5"/>
      <circle cx="19" cy="0" r="2.6" fill="${C.cyan}"/><circle cx="28" cy="0" r="2.6" fill="${C.pink}"/></g>`;
  return `${S.markup()}
    ${hatch(hy)}${hatch(SHIP_H - hy)}`;
}

function tracePoints() { return Array.from({ length: HULL_TRACE.length / 2 }, (_, i) => [HULL_TRACE[2 * i], HULL_TRACE[2 * i + 1]]); }
// Every layer is cut from the one traced outline (#eh-trace): a stroke 2w wide, clipped to the outline's inside,
// paints the band from the edge to w inside it, and a mask that fills the outline white and strokes it black
// keeps what is w or more inside. So the layers' edges run parallel to the outline, folds included.
function drawHull(gLow, gHigh) {
  const K = hullKit(hullCurve(tracePoints()));
  if (DEV && K.base.some((p) => nearFloor(p.x, p.y, W_BAND + 6 - HULL.MID))) console.warn('Event Horizon: the hull outline is too close to a floor for the middle layer');
  const { base, total, at, off, flip, both, d, tilt } = K, o = C.outline, MID = -HULL.MID, T = TRACE, A = T.ARMOR;
  const top = tracePoints(), ring = top.concat(top.slice(1, -1).reverse().map(mirror));
  const use = (attrs) => `<use href="#eh-trace" ${attrs}/>`;
  const inside = [MID - 2, MID + 2, MID + 5, MID + 8];   // the middle layer's outline, top and light rim; the inner layer's limit
  add(DEFS, `<path id="eh-trace" d="${d(ring)}"/><clipPath id="eh-traceclip">${use('')}</clipPath>` +
    inside.map((w) => `<mask id="eh-in${w}" maskUnits="userSpaceOnUse" x="0" y="-20" width="${SHIP_W + 80}" height="${SHIP_H + 40}">${use(`fill="#fff" stroke="#000" stroke-width="${2 * w}" stroke-linejoin="round"`)}</mask>`).join(''));
  const deep = (fill, w) => `<rect x="0" y="-20" width="${SHIP_W + 80}" height="${SHIP_H + 40}" fill="${fill}" mask="url(#eh-in${w})"/>`;
  // the outline's direction over a longer stretch (the folds don't turn it): [nx, ny] at arc length s
  const n = base.length - 1, idx = (s) => Math.round(Math.max(0, Math.min(total, s)) / total * n);
  const smooth = (s) => { const a = base[Math.max(0, idx(s) - 12)], b = base[Math.min(n, idx(s) + 12)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / l, -(b.x - a.x) / l]; };
  const inward = (s, dd) => { const p = at(s), q = smooth(s); return [p.x - q[0] * dd, Math.min(p.y - q[1] * dd, SHIP_H / 2)]; };
  // folds: where the outline bends inward sharply; the sharpest point of each bend
  const bend = base.map((p, i) => {
    if (i < 6 || i > n - 6) return 0;
    const a = base[i - 6], b = base[i + 6], ux = p.x - a.x, uy = p.y - a.y, vx = b.x - p.x, vy = b.y - p.y;
    return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI;   // below 0 = inward
  });
  const folds = [];
  bend.forEach((a, i) => {
    if (a > -T.FOLD || bend.slice(Math.max(0, i - 12), i + 13).some((b) => b < a)) return;
    if (!folds.length || base[i].s - folds[folds.length - 1] > 30) folds.push(base[i].s);
  });

  // 1. Armor: the outline grown by ARMOR (a wide stroke), with a dropped copy for the underside; a pink running
  //    light in each fold and blue light panels along every other stretch between folds and across the front (on the bottom half
  //    both sit DROP lower, clear of the outer layer's side face)
  const grown = (fill, dy) => `<g transform="translate(0 ${dy})" stroke-linejoin="round">${use(`fill="${o}" stroke="${o}" stroke-width="${2 * A + 9}"`)}${use(`fill="${fill}" stroke="${fill}" stroke-width="${2 * A}"`)}</g>`;
  let run = '', panels = '', lines = '';
  folds.forEach((s) => {
    run += both((m) => { const c = flip([off(at(s), A / 2 + 3)], m)[0]; return `<rect x="-4.5" y="-2" width="9" height="4" rx="2" transform="translate(${f1(c[0])} ${f1(c[1] + (m ? HULL.DROP : 0))}) rotate(${tilt(s, m)})"/>`; });
    lines += both((m) => `<path d="${d(flip([inward(s, 0), inward(s, T.DIVIDE)], m), false)}"/>`);
  });
  [0, ...folds, total].forEach((s, i, all) => {
    const e = all[i + 1];
    const front = e === total;   // the last stretch, up to the center line, is always lit: the two halves meet as one band across the front
    if (e === undefined || (i % 2 === 0 && !front) || e - s < 90) return;
    const a = [];
    for (let v = s + 26; v <= e - (front ? 6 : 26); v += 6) a.push(inward(v, -(A / 2 + .5)));
    panels += both((m) => `<path d="${d(flip(a, m), false)}"${m ? ` transform="translate(0 ${HULL.DROP})"` : ''} stroke-dasharray="${e - s > 160 ? '30 8' : '14 7'}"/>`);
  });
  // 2. Outer layer: side face, top, a seam and a light rim inside its edge, a line across it at each fold
  add(gLow, `${grown(C.armordark, HULL.UNDER)}${grown(C.armor, 0)}
    <g fill="none" stroke-linecap="round"><g stroke="${o}" stroke-width="7">${panels}</g><g stroke="${C.hullblue}" stroke-width="3.6">${panels}</g></g>
    <g fill="${C.pink}" stroke="${o}" stroke-width="1.2">${run}</g>
    <g transform="translate(0 ${HULL.DROP})">${use(`fill="${C.hullside}" stroke="${o}" stroke-width="4" stroke-linejoin="round"`)}</g>
    ${use(`fill="${C.hull}"`)}
    <g clip-path="url(#eh-traceclip)" fill="none" stroke-linejoin="round">${use(`stroke="${C.hullseam}" stroke-width="${2 * T.SEAM + 2}"`)}${use(`stroke="${C.hull}" stroke-width="${2 * T.SEAM - 2}"`)}${use(`stroke="${C.hullrim}" stroke-width="${2 * T.RIM}"`)}</g>
    <g fill="none" stroke="${o}" stroke-width="3.5" stroke-linecap="round">${lines}</g>
    ${use(`fill="none" stroke="${o}" stroke-width="4" stroke-linejoin="round"`)}`);

  // 3. Middle layer: MID inside the outline, with its side face, outline and light rim; its details
  //    are placed along the outline's longer direction and only where the layer is really that deep
  const hugs = hullHugs();
  const far = (c, r) => !ring.some((q, i) => {
    const b = ring[(i + 1) % ring.length], vx = b[0] - q[0], vy = b[1] - q[1];
    const u = Math.max(0, Math.min(1, ((c[0] - q[0]) * vx + (c[1] - q[1]) * vy) / (vx * vx + vy * vy || 1)));
    return Math.hypot(c[0] - q[0] - u * vx, c[1] - q[1] - u * vy) < r;
  });
  const spot = (v, dd) => (far(inward(v, MID + 16), MID + 12) ? inward(v, MID - dd) : null);   // null where the layer isn't that deep
  const tiltS = (s, m) => { const q = smooth(s), a = Math.atan2(q[0], -q[1]) * 180 / Math.PI; return f1(m ? -a : a); };
  add(gHigh, `<g transform="translate(0 ${HULL.DROP})">${deep(o, inside[0])}${deep(C.hullside, inside[1])}</g>
    ${deep(o, inside[0])}${deep(C.hullrim, inside[1])}${deep(C.hull, inside[2])}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${hullDetails({ ...K, tilt: tiltS }, hugs, spot, total)}`);
  // 4. Inner layer: hugs the rooms, kept inside the middle layer's edge
  add(gHigh, `<g mask="url(#eh-in${inside[3]})">${hugUnion(hugs)}</g>`);
  // 5. The front bump: there the inner layer shows as a wide band between the middle layer's edge and the command
  //    center's wall top, so it carries the same details, set out from the center line (TRACE.BAND). One that
  //    wouldn't sit on the band with room to spare is left out.
  const S = detailSet({ ...K, tilt: tiltS }), B = T.BAND, edge = inside[3] + 4;   // the inner layer's edge, from the outline
  const onBand = (c, r) => far(c, edge + r) && !nearFloor(c[0], c[1], W_BAND + 3.5 + r) && hugs.some((q) => inPoly(c[0], c[1], q));
  B.MARKS.forEach(([back, kind, cyan]) => {
    const v = total - back, c = inward(v, B.DEPTH);
    if (onBand(c, 7)) S.mark(kind, v, c, [inward(v, B.DEPTH - 11), inward(v, B.DEPTH + 11)], cyan);
    else if (DEV) console.warn('Event Horizon: a front band detail was left out (TRACE.BAND)', back);
  });
  add(gHigh, `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${S.markup()}`);
}

/* ==== SECTION: Wall tops, floors and wall faces ====
   Wall tops are thick strokes around each floor, drawn one floor at a time, so neighbors meet with a dark seam. Floor
   outlines are drawn before the fills, so joined floors show no seam. Wall faces are the edges whose outward normal
   points up, FACE tall, clipped to their floor, with the door gaps cut out; they aren't walkable. */
function drawFloors(gWalls, gFloors) {
  // Cream wall tops: one band per floor, drawn in turn so each band gets its own seam (gyri)
  FLOORS.forEach((f) => {
    const p = pts(f.poly);
    add(gWalls, `<polygon points="${p}" fill="none" stroke="${C.outline}" stroke-width="${2 * W_BAND + 7}" stroke-linejoin="round"/>
      <polygon points="${p}" fill="none" stroke="${C.wallshade}" stroke-width="${2 * W_BAND}" stroke-linejoin="round"/>
      <polygon points="${p}" fill="none" stroke="${C.wall}" stroke-width="${2 * W_BAND - 8}" stroke-linejoin="round"/>`);
  });
  // floor outlines (the inner half is covered by the fills, so joined floors show no seam)
  let o = '';
  [...PASSAGES, ...FLOORS].forEach((f) => { o += `<polygon points="${pts(f.poly)}"/>`; });
  add(gFloors, `<g fill="none" stroke="${C.outline}" stroke-width="8" stroke-linejoin="round">${o}</g>`);
  PASSAGES.forEach((f) => add(gFloors, `<polygon points="${pts(f.poly)}" fill="url(#eh-floor2)"/>`));
  FLOORS.forEach((f) => add(gFloors, `<polygon points="${pts(f.poly)}" fill="url(#eh-${f.tile})"/>`));
  FLOORS.forEach((f) => add(gFloors, `<polygon points="${pts(f.poly)}" fill="url(#eh-vignette)"/>`));
  // north wall faces, clipped to their floor
  FLOORS.forEach((f) => {
    const quads = faceQuads(f);
    if (!quads.length) return;
    add(DEFS, `<clipPath id="eh-fclip-${f.id}"><polygon points="${pts(f.poly)}"/></clipPath>`);
    let s = '';
    quads.forEach(({ flat, q: [a, b, c, d] }) => {
      s += `<polygon points="${pts([d, c, [c[0], c[1] + 7], [d[0], d[1] + 7]])}" fill="${C.black}" opacity=".2"/>`;
      s += `<polygon points="${pts([a, b, c, d])}" fill="${C.face}"/>`;
      s += `<line x1="${a[0]}" y1="${a[1] + 1}" x2="${b[0]}" y2="${b[1] + 1}" stroke="${C.facelit}" stroke-width="2"/>`;
      s += `<line x1="${d[0]}" y1="${d[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${C.outline}" stroke-width="2.5"/>`;
      if (flat) {
        for (let x = a[0] + 46; x < b[0] - 12; x += 46) s += `<line x1="${x}" y1="${a[1] + 3}" x2="${x}" y2="${a[1] + FACE - 2}" stroke="${C.faceline}" stroke-width="1.5"/>`;
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${d[0]}" y2="${d[1]}" stroke="${C.outline}" stroke-width="2"/><line x1="${b[0]}" y1="${b[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${C.outline}" stroke-width="2"/>`;
      }
    });
    add(gFloors, `<g clip-path="url(#eh-fclip-${f.id})">${s}</g>`);
  });
}

/* ==== SECTION: Shared props ==== */
const lightBar = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="${C.cyan}" opacity=".85"/>`;
const grate = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#eh-grate)" stroke="${C.outline}" stroke-width="1.5"/>`;
function screen(x, y, w, h, inner) {
  return `<g transform="translate(${x} ${y})"><rect x="-2" y="-1.5" width="${w + 4}" height="${h + 3}" rx="3" fill="${C.outline}"/>` +
    `<rect width="${w}" height="${h}" rx="2" fill="${C.screen}"/>${inner || ''}</g>`;
}
function wallEye(x, y) {   // B.F. 9000's eye, mounted on a wall face
  return `<g transform="translate(${x} ${y})"><circle r="8" fill="${C.outline}"/><circle r="6.2" fill="${C.armor}"/>` +
    `<circle class="eh-bfeye" r="3.2" fill="${C.red}"/><circle cx="-1.5" cy="-1.5" r="1" fill="${C.white}" opacity=".7"/></g>`;
}
function pipe(d, w) {
  return `<path d="${d}" fill="none" stroke="${C.outline}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${C.metal2}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${C.steelhi}" stroke-width="${f1(Math.max(1, w * .25))}" stroke-linecap="round" opacity=".55" transform="translate(0 ${f1(-w * .2)})"/>`;
}
function crate(x, y, w, h) {
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="3" fill="${C.crate}" stroke="${C.outline}" stroke-width="2"/>` +
    `<rect x="3.5" y="3.5" width="${w - 7}" height="${h - 7}" rx="2" fill="${C.cratelit}"/>` +
    `<path d="M5 5 L${w - 5} ${h - 5} M${w - 5} 5 L5 ${h - 5}" stroke="${C.cratedark}" stroke-width="3"/>` +
    `<rect x="3.5" y="3.5" width="${w - 7}" height="${h - 7}" rx="2" fill="none" stroke="${C.cratedark}" stroke-width="2"/></g>`;
}
function metalCrate(x, y, w, h) {
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="3" fill="${C.metal2}" stroke="${C.outline}" stroke-width="2"/>` +
    `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="2" fill="${C.steel}"/><rect x="3" y="${h / 2 - 3}" width="${w - 6}" height="6" fill="url(#eh-hazard)"/></g>`;
}
function warnSign(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M7 0 L14 12 L0 12 Z" fill="${C.hazard}" stroke="${C.outline}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<rect x="6.2" y="3.5" width="1.6" height="4.5" fill="${C.outline}"/><rect x="6.2" y="9" width="1.6" height="1.6" fill="${C.outline}"/></g>`;
}
function radSign(x, y, r) {   // radiation trefoil
  const rr = r * .8, pt = (deg) => f1(rr * Math.cos(deg * Math.PI / 180)) + ' ' + f1(rr * Math.sin(deg * Math.PI / 180));
  let w = '';
  for (let i = 0; i < 3; i++) w += `<path d="M0 0 L${pt(i * 120 - 30)} A${f1(rr)} ${f1(rr)} 0 0 1 ${pt(i * 120 + 30)} Z"/>`;
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${C.hazard}" stroke="${C.outline}" stroke-width="1.2"/><g fill="${C.outline}">${w}</g>` +
    `<circle r="${f1(r * .22)}" fill="${C.hazard}" stroke="${C.outline}" stroke-width="${f1(r * .12)}"/></g>`;
}
const label = (x, y, text, color) => `<g transform="translate(${x} ${y})"><rect x="-12" y="-4" width="24" height="8" rx="1.5" fill="${C.armor}" stroke="${C.outline}" stroke-width="1"/>` +
  `<text y="2" text-anchor="middle" font-size="4.8" fill="${color}">${text}</text></g>`;

/* ==== SECTION: Particles and effects ====
   In the front layer's #eh-fx group. Puffs (smoke, steam) and sparks are pooled SVG elements; when a pool is
   full, new ones are dropped. They move with the idle animations (about 30 fps). Callers skip them under
   reduced motion. Also here: the repair ring and the burst rings when a repair finishes. */
const FX = { puffs: [], sparks: [], bursts: [], ring: null, ringBack: null };
const FX_PUFFS = 48, FX_SPARKS = 64, FX_BURSTS = 3;
function fxInit(g) {
  const many = (n, s) => { let o = ''; for (let i = 0; i < n; i++) o += s; return o; };
  const gp = add(g, `<g>${many(FX_PUFFS, '<circle r="0" opacity="0"/>')}</g>`);
  const gsp = add(g, `<g stroke-linecap="round">${many(FX_SPARKS, '<line stroke-width="2" opacity="0"/>')}</g>`);
  const gb = add(g, `<g fill="none">${many(FX_BURSTS, '<circle r="0" stroke-width="5" opacity="0"/>')}</g>`);
  FX.puffs = [...gp.children].map((el) => ({ el, life: 0, max: 0 }));
  FX.sparks = [...gsp.children].map((el) => ({ el, life: 0, max: 0 }));
  FX.bursts = [...gb.children].map((el) => ({ el, life: 0, max: 0 }));
  // repair ring: a dark backing ring and a mint arc that fills clockwise from the top
  FX.ringBack = add(g, `<circle fill="none" stroke="${C.outline}" stroke-width="9" opacity="0"/>`);
  FX.ring = add(g, `<circle fill="none" stroke="${C.mint}" stroke-width="5" stroke-linecap="round" opacity="0"/>`);
  ANIM.push((t, dt) => fxTick(dt));
}
const freeSlot = (pool) => pool.find((p) => p.life >= p.max) || null;
function puff(kind, x, y, vx, vy, r0, grow, max, alpha) {
  const p = freeSlot(FX.puffs);
  if (!p) return;
  Object.assign(p, { x, y, vx, vy, r0, grow, max, alpha, life: 0 });
  p.el.setAttribute('fill', kind === 'smoke' ? 'url(#eh-smokeG)' : 'url(#eh-steamG)');
}
// n sparks from (x, y) around direction dir (radians) within spread; gravity pulls them down the screen
function sparks(x, y, n, colors, dir, spread, gravity) {
  for (let i = 0; i < n; i++) {
    const p = freeSlot(FX.sparks);
    if (!p) return;
    const a = dir + (Math.random() - .5) * spread, v = 70 + Math.random() * 140;
    Object.assign(p, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: .3 + Math.random() * .35, g: gravity == null ? 380 : gravity });
    p.el.setAttribute('stroke', colors[i % colors.length]);
  }
}
function burstRing(x, y, r, color) {
  const p = freeSlot(FX.bursts);
  if (!p) return;
  Object.assign(p, { x, y, r, life: 0, max: .8 });
  p.el.setAttribute('cx', x); p.el.setAttribute('cy', y); p.el.setAttribute('stroke', color);
}
function fxTick(dt) {
  FX.puffs.forEach((p) => {
    if (p.life >= p.max) { if (p.on) { p.on = false; p.el.setAttribute('opacity', 0); } return; }
    p.on = true; p.life = Math.min(p.max, p.life + dt);
    const k = p.life / p.max;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.el.setAttribute('cx', f1(p.x)); p.el.setAttribute('cy', f1(p.y));
    p.el.setAttribute('r', f1(p.r0 + p.grow * k));
    p.el.setAttribute('opacity', (p.alpha * Math.min(1, k * 6) * (1 - k)).toFixed(2));
  });
  FX.sparks.forEach((p) => {
    if (p.life >= p.max) { if (p.on) { p.on = false; p.el.setAttribute('opacity', 0); } return; }
    p.on = true; p.life = Math.min(p.max, p.life + dt);
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    p.el.setAttribute('x1', f1(p.x)); p.el.setAttribute('y1', f1(p.y));
    p.el.setAttribute('x2', f1(p.x - p.vx * .035)); p.el.setAttribute('y2', f1(p.y - p.vy * .035));
    p.el.setAttribute('opacity', (1 - p.life / p.max).toFixed(2));
  });
  FX.bursts.forEach((p) => {
    if (p.life >= p.max) { if (p.on) { p.on = false; p.el.setAttribute('opacity', 0); } return; }
    p.on = true; p.life = Math.min(p.max, p.life + dt);
    const k = p.life / p.max;
    p.el.setAttribute('r', f1(p.r + 70 * k));
    p.el.setAttribute('opacity', (1 - k).toFixed(2));
  });
}
function fxClear() { [...FX.puffs, ...FX.sparks, ...FX.bursts].forEach((p) => { p.life = p.max; }); }
function repairRing(r, k) {   // k = progress 0–1, or null to hide
  if (k == null) { FX.ring.setAttribute('opacity', 0); FX.ringBack.setAttribute('opacity', 0); return; }
  const [x, y, rad] = r.ring, len = 2 * Math.PI * rad;
  [FX.ringBack, FX.ring].forEach((el) => { el.setAttribute('cx', x); el.setAttribute('cy', y); el.setAttribute('r', rad); });
  FX.ring.setAttribute('transform', `rotate(-90 ${x} ${y})`);
  FX.ring.setAttribute('stroke-dasharray', `${f1(len * k)} ${f1(len + 10)}`);
  FX.ring.setAttribute('opacity', 1); FX.ringBack.setAttribute('opacity', .45);
}

/* ==== SECTION: Alarms (every broken room) ====
   Under the machines: a red wash over the floor and a hot glow around the machine. Over them: two rotating
   beacons on the wall top (beams clipped to the room). The door's lock light blinks; the HUD shows the rest. */
function drawAlarms(gUnder, gOver) {
  const wedge = 'M0 0 L112 -26 A115 115 0 0 1 112 26 Z';
  const rooms = ROOMS.map((r) => {
    add(DEFS, `<clipPath id="eh-rclip-${r.id}"><polygon points="${pts(r.poly)}"/></clipPath>`);
    const [cx, cy, rr] = r.ring;
    const under = add(gUnder, `<g id="eh-alarm-${r.id}" style="display:none">
      <polygon class="eh-wash" points="${pts(r.poly)}" fill="${C.washred}" opacity=".1"/>
      <circle class="eh-faultglow" cx="${cx}" cy="${cy}" r="${rr + 46}" fill="url(#eh-glowFault)"/>
    </g>`);
    let beams = '', lamps = '';
    r.beacons.forEach(([i, s]) => {
      const [x, y] = edgePoint(r.poly, i, s, 13).map(f1);
      beams += `<g transform="translate(${x} ${y})"><g class="eh-beam"><path d="${wedge}" fill="url(#eh-beam)"/>` +
        `<path d="${wedge}" fill="url(#eh-beam)" transform="rotate(180)"/></g></g>`;
      lamps += `<g transform="translate(${x} ${y})"><circle r="8.5" fill="${C.outline}"/><circle r="6.5" fill="${C.armor}"/>` +
        `<circle class="eh-lamp" r="4.6" fill="${C.redoff}"/><circle cx="-1.6" cy="-1.9" r="1.5" fill="${C.white}" opacity=".5"/></g>`;
    });
    const over = add(gOver, `<g><g clip-path="url(#eh-rclip-${r.id})" style="display:none">${beams}</g>${lamps}</g>`);
    return { r, under, beamsG: over.firstElementChild, beams: [...over.querySelectorAll('.eh-beam')],
      lamps: [...over.querySelectorAll('.eh-lamp')], wash: under.querySelector('.eh-wash'), glow: under.querySelector('.eh-faultglow'),
      on: false, lamp: '' };
  });
  ANIM.push((t) => {
    const pulse = REDUCE ? .5 : .5 + .5 * Math.sin(t * 5);     // about 0.8 pulses a second
    const blink = Math.sin(t * 4 * Math.PI) > 0;                // 2 blinks a second
    rooms.forEach((a) => {
      const on = isDown(a.r.id);
      if (on !== a.on) {
        a.on = on;
        a.under.style.display = on ? '' : 'none';
        a.beamsG.style.display = on && !REDUCE ? '' : 'none';  // reduced motion: no sweeping beams
      }
      const lamp = !on ? 'off' : REDUCE || blink ? 'a' : 'b';
      if (lamp !== a.lamp) {
        a.lamp = lamp;
        a.lamps.forEach((l, k) => l.setAttribute('fill', lamp === 'off' ? C.redoff : (lamp === 'a') === (k === 0) || REDUCE ? C.red : C.eye3));
      }
      if (!on) return;
      a.wash.setAttribute('opacity', (.05 + .09 * pulse).toFixed(3));
      a.glow.setAttribute('opacity', (.55 + .45 * pulse).toFixed(2));
      if (!REDUCE) a.beams.forEach((b, k) => b.setAttribute('transform', `rotate(${f1((k ? 180 - t * 150 : t * 150 + 40) % 360)})`));
    });
    // lock lights: green while open, blinking red while the room's system is down, otherwise steady red
    DOORS.forEach((d) => {
      const c = d.t > .5 ? C.green : !isDown(d.room.id) || REDUCE || blink ? C.red : C.redoff;
      if (c !== d.lockC) { d.lockC = c; d.lock.setAttribute('fill', c); }
    });
  });
}

/* ==== SECTION: Engine room (anti-gravity thruster) ====
   Each room draws into gs (static layer, painted once) and gd (front layer, for anything that moves). */
function drawEngineRoom(gs, gd) {
  const graph = screen(452, 202, 52, 16, `<polyline id="eh-eng-graph" fill="none" stroke="${C.cyan}" stroke-width="1"/>` +
    `<g fill="${C.cyan}"><rect x="42" y="10" width="2" height="4"/><rect x="45" y="7" width="2" height="7"/><rect x="48" y="4" width="2" height="10"/></g>` +
    `<text id="eh-eng-text" x="3" y="6" font-size="4" fill="${C.cyanhi}">AG-THRUST OK</text>`);
  const radar = screen(532, 202, 52, 16, `<circle cx="9" cy="8" r="6" fill="none" stroke="${C.cyan}" stroke-width=".8" opacity=".7"/>` +
    `<line id="eh-eng-radar" x1="9" y1="8" x2="15" y2="8" stroke="${C.cyanhi}" stroke-width="1"/>` +
    `<g fill="${C.cyan}"><rect x="19" y="3" width="29" height="1.6" rx=".8" opacity=".7"/><rect x="19" y="7" width="21" height="1.6" rx=".8" opacity=".5"/><rect x="19" y="11" width="25" height="1.6" rx=".8" opacity=".6"/></g>`);
  let cells = '';
  [304, 332, 360].forEach((y, i) => {
    cells += `<g transform="translate(330 ${y})"><rect width="26" height="28" rx="5" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>` +
      `<rect x="5" y="4" width="16" height="20" rx="3" fill="${C.outline}"/><rect class="eh-eng-lvl" data-i="${i}" x="7" y="6" width="12" height="16" rx="1.5" fill="${C.amber}"/></g>`;
  });
  add(gs, `${warnSign(398, 226)}
    ${pipe('M456 224 L600 224', 6)}
    <g fill="${C.armor}"><rect x="510" y="219" width="5" height="10"/><rect x="574" y="219" width="5" height="10"/></g>
    <g transform="translate(464 224)"><circle r="5" fill="none" stroke="${C.red}" stroke-width="1.8"/><path d="M-5 0 H5 M0 -5 V5" stroke="${C.red}" stroke-width="1.2"/></g>
    <rect x="324" y="298" width="38" height="94" rx="3" fill="${C.floorbg}"/>
    <circle cx="480" cy="318" r="80" fill="url(#eh-glowBlue)"/>
    ${pipe('M360 318 L430 318', 7)}${pipe('M480 228 L480 262', 6)}${pipe('M584 330 C 560 330, 548 322, 530 320', 6)}
    <g fill="${C.hazard}" stroke="${C.outline}" stroke-width="1.2"><rect x="372" y="312" width="5" height="12" rx="1"/><rect x="398" y="312" width="5" height="12" rx="1"/><rect x="474" y="240" width="12" height="5" rx="1"/></g>
    <g transform="translate(380 326)"><rect width="14" height="10" rx="2" fill="${C.metaldark2}" stroke="${C.outline}" stroke-width="1.2"/><rect x="3" y="3" width="8" height="2" fill="${C.hazard}"/></g>
    <g transform="translate(608 262)"><circle r="15" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/><circle r="10" fill="${C.water}" stroke="${C.outline}" stroke-width="1.2"/>
      <circle cx="-3" cy="-3" r="2.5" fill="${C.waterhi}" opacity=".7"/><text y="2.5" text-anchor="middle" font-size="6" fill="${C.white}">H${sub2(6, 'O')}</text></g>
    <g transform="translate(586 288)"><rect width="40" height="30" rx="4" fill="${C.metaldark2}" stroke="${C.outline}" stroke-width="2"/>
      <rect x="4" y="4" width="32" height="9" rx="1.5" fill="${C.outline}"/><rect x="6" y="6" width="8" height="5" fill="${C.pink}"/><rect x="17" y="6" width="8" height="5" fill="${C.cyan}"/>
      <rect x="5" y="17" width="28" height="3" fill="${C.metal3}"/><rect x="5" y="22" width="20" height="3" fill="${C.metal3}"/></g>
    ${crate(590, 326, 38, 34)}${metalCrate(598, 364, 28, 22)}
    ${grate(356, 392, 40, 12)}${grate(548, 392, 40, 12)}
    ${lightBar(410, 404, 22, 3)}${lightBar(536, 404, 22, 3)}`);
  add(gd, `${graph}${wallEye(...EYES.engine)}${radar}${cells}`);
  drawThruster(gd, 480, 318);
  block({ r: [320, 298, 364, 392] }, { r: [580, 244, 640, 392] }, { c: [480, 318, 58] }, { r: [448, 200, 604, 230] });

  const gr = ref('eng-graph'), radarLine = ref('eng-radar'), lv = [...gd.querySelectorAll('.eh-eng-lvl')], txt = ref('eng-text');
  const state = watch('engine', (st) => {
    const bad = st !== 'ok';
    txt.textContent = st === 'ok' ? 'AG-THRUST OK' : st === 'broken' ? 'AG-THRUST FAULT' : 'RECALIBRATING';
    txt.setAttribute('fill', st === 'broken' ? C.faulttext : C.cyanhi);
    gr.setAttribute('stroke', bad ? C.faulttext : C.cyan);
    lv.forEach((r) => r.setAttribute('fill', bad ? C.red : C.amber));
  });
  let sparkT = 1;
  ANIM.push((t, dt) => {
    const st = state(), broken = st === 'broken';
    const p = [];
    for (let x = 3; x <= 38; x += 2.5) {
      const y = broken ? 11 + (Math.random() - .5) * 8 : 11 + 2.6 * Math.sin(x * .35 + t * 4) + 1.2 * Math.sin(x * .9 + t * 7);
      p.push(f1(x) + ',' + f1(y));
    }
    gr.setAttribute('points', p.join(' '));
    radarLine.setAttribute('transform', `rotate(${f1(t * 120 % 360)} 9 8)`);
    lv.forEach((r, i) => {
      const h = 16 * (st === 'ok' ? .75 + .2 * Math.sin(t * 1.3 + i * 1.7) : .2 + .12 * Math.sin(t * 3 + i));
      r.setAttribute('y', f1(22 - h)); r.setAttribute('height', f1(h));
    });
    // the junction box by the thruster spits sparks now and then
    if (broken && !REDUCE && (sparkT -= dt) <= 0) {
      sparkT = .6 + Math.random() * 1.1;
      sparks(387, 329, 7 + (Math.random() * 6 | 0), [C.spark, C.sparkhi], -Math.PI / 2, 2.6);
    }
  });
}
function drawThruster(g, cx, cy) {
  let bolts = '', bolts8 = '', em = '', clamps = '';
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bolts += `<circle cx="${f1(36 * Math.cos(a))}" cy="${f1(36 * Math.sin(a))}" r="1.3"/>`; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bolts8 += `<circle cx="${f1(48 * Math.cos(a))}" cy="${f1(48 * Math.sin(a))}" r="1.5"/>`; }
  for (let j = 0; j < 6; j++) {
    em += `<rect x="-3" y="-31" width="6" height="6" rx="1" fill="${C.metal1}" stroke="${C.outline}" stroke-width="1" transform="rotate(${j * 60})"/>` +
      `<rect class="eh-thr-em" x="-1.25" y="-29.5" width="2.5" height="2.5" fill="${C.cyan}" transform="rotate(${j * 60})"/>`;
  }
  for (let j = 0; j < 3; j++) clamps += `<rect x="-2.5" y="-22" width="5" height="7" rx="1" transform="rotate(${j * 120})"/>`;
  add(g, `<g transform="translate(${cx} ${cy})">
    <polygon points="-56,-23 -23,-56 23,-56 56,-23 56,23 23,56 -23,56 -56,23" fill="${C.pad}" stroke="${C.outline}" stroke-width="2.5"/>
    <polygon points="-51,-21 -21,-51 21,-51 51,-21 51,21 21,51 -21,51 -51,21" fill="none" stroke="${C.padline}" stroke-width="1"/>
    <circle r="52" fill="none" stroke="url(#eh-hazard)" stroke-width="5"/>
    <g fill="${C.metaldark1}">${bolts8}</g>
    <circle r="42" fill="${C.outline}"/><circle r="40" fill="url(#eh-metal)"/>
    <circle r="40" fill="none" stroke="${C.steelhi}" stroke-width="1" opacity=".5"/>
    <g fill="${C.metaldark2}">${bolts}</g>
    <circle r="32" fill="${C.well}" stroke="${C.outline}" stroke-width="1.5"/>
    <g id="eh-thr-outer">
      <circle r="28" fill="none" stroke="${C.armor}" stroke-width="6"/>
      <circle class="eh-thr-ring" r="28" fill="none" stroke="${C.cyan}" stroke-width="2.5" stroke-dasharray="11 6.6"/>
      ${em}
    </g>
    <g id="eh-thr-inner">
      <circle r="18" fill="none" stroke="${C.metal3}" stroke-width="3"/>
      <path d="M0 -20 A20 20 0 0 1 17.3 10" fill="none" stroke="${C.metal1}" stroke-width="2" stroke-linecap="round"/>
      <g fill="${C.metal1}" stroke="${C.outline}" stroke-width="1">${clamps}</g>
    </g>
    <g id="eh-thr-core"><circle r="12" fill="url(#eh-coreBlue)"/><circle r="12" fill="none" stroke="${C.outline}" stroke-width="1.5"/>
      <circle cx="-3.5" cy="-4" r="2.5" fill="${C.white}" opacity=".55"/></g>
    ${label(0, 47, 'AG-7', C.cyanhi)}
  </g>`);
  const outer = ref('thr-outer'), inner = ref('thr-inner'), core = ref('thr-core'), coreFill = core.firstElementChild;
  const lights = [...g.querySelectorAll('.eh-thr-ring, .eh-thr-em')];
  const S = SYS.engine;
  const state = watch('engine', (st) => {
    coreFill.setAttribute('fill', st === 'ok' ? 'url(#eh-coreBlue)' : 'url(#eh-coreRed)');
    lights.forEach((l) => l.setAttribute(l.tagName === 'circle' ? 'stroke' : 'fill', st === 'ok' ? C.cyan : C.red));
  });
  let a1 = 0, a2 = 0, flick = 1, shownFlick = 1, flickT = 0, smokeT = 0;
  ANIM.push((t, dt) => {
    const st = state();
    // working: smooth spin; broken: the rings stutter (lurch, stall, slip back); repairing: spinning back up
    let v = 70;
    if (st === 'broken') v = REDUCE ? 14 : (Math.sin(t * 13) > .2 ? 30 : -6);
    else if (st === 'repairing') v = 25 + 70 * S.progress;
    a1 = (a1 + v * dt) % 360; a2 = (a2 - v * 1.6 * dt) % 360;
    outer.setAttribute('transform', `rotate(${f1(a1)})`);
    inner.setAttribute('transform', `rotate(${f1(a2)})`);
    // the broken core sputters: a short dip about once a second (well under 3 flashes per second)
    if (st === 'broken' && !REDUCE) {
      if ((flickT -= dt) <= 0) { flick = flick < 1 ? 1 : .3; flickT = flick < 1 ? .09 : .5 + Math.random() * .7; }
    } else flick = 1;
    if (flick !== shownFlick) {
      shownFlick = flick;
      core.setAttribute('opacity', flick);
      lights.forEach((l) => l.setAttribute('opacity', flick < 1 ? .3 : 1));
    }
    const pulse = st === 'broken' ? .9 + .06 * Math.sin(t * 9) : 1 + .06 * Math.sin(t * 3);
    core.setAttribute('transform', `scale(${pulse.toFixed(3)})`);
    if (st === 'broken' && !REDUCE && (smokeT -= dt) <= 0) {
      smokeT = .2;
      puff('smoke', cx + (Math.random() - .5) * 40, cy + (Math.random() - .5) * 16,
        (Math.random() - .5) * 14, -22 - Math.random() * 16, 6 + Math.random() * 5, 20, 1.8 + Math.random(), .65);
    }
  });
}

/* ==== SECTION: Life support (oxygen tank and scrubbers) ==== */
function drawLifeSupport(gs, gd) {
  let bub = '';
  for (let i = 0; i < 7; i++) bub += `<circle class="eh-bub" r="${f1(1.1 + (i % 3) * .7)}" fill="${C.o2hi}" opacity=".75"/>`;
  const plant = (x, i) => {
    let l = '';
    [-58, -28, 0, 28, 58].forEach((a, k) => {
      const len = k === 2 ? 11 : 8.5;
      l += `<ellipse cx="0" cy="${-len}" rx="3.2" ry="${len}" fill="${k % 2 ? C.leaflit : C.leaf}" stroke="${C.outline}" stroke-width="1" transform="rotate(${a})"/>`;
    });
    return `<g transform="translate(${x} 186)"><g class="eh-plant" data-i="${i}">${l}<circle r="2" fill="${C.leafdark}"/></g></g>`;
  };
  const scrubber = (x, id) => `<g transform="translate(${x} 252)">
      <rect width="38" height="46" rx="5" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <circle cx="19" cy="23" r="15" fill="${C.grate}" stroke="${C.outline}" stroke-width="1.5"/>
      <g transform="translate(19 23)"><g id="eh-${id}" fill="${C.steel}" stroke="${C.outline}" stroke-width=".8">
        <ellipse cx="0" cy="-6.5" rx="3.6" ry="7"/><ellipse cx="0" cy="-6.5" rx="3.6" ry="7" transform="rotate(120)"/><ellipse cx="0" cy="-6.5" rx="3.6" ry="7" transform="rotate(240)"/>
      </g><circle r="3.5" fill="${C.metal1}" stroke="${C.outline}" stroke-width="1"/></g>
      <rect y="46" width="38" height="16" rx="2" fill="${C.face}" stroke="${C.outline}" stroke-width="1.5"/>
      <g stroke="${C.faceline}" stroke-width="1.5"><line x1="4" y1="51" x2="26" y2="51"/><line x1="4" y1="55" x2="26" y2="55"/><line x1="4" y1="59" x2="26" y2="59"/></g>
      <circle class="eh-scr-led" cx="32" cy="54" r="2.5" fill="${C.green}" stroke="${C.outline}" stroke-width=".8"/>
    </g>`;
  let cans = '';
  [942, 962, 982].forEach((x) => {
    cans += `<g transform="translate(${x} 300)"><rect width="16" height="34" rx="7" fill="${C.steelhi}" stroke="${C.outline}" stroke-width="1.5"/>` +
      `<rect y="16" width="16" height="5" fill="${C.o2deep}"/><ellipse cx="8" cy="4" rx="6" ry="3" fill="${C.o2}" stroke="${C.outline}" stroke-width="1"/></g>`;
  });
  add(DEFS, `<clipPath id="eh-tankclip"><rect x="726" y="240" width="52" height="92" rx="12"/></clipPath>`);
  add(gs, `<ellipse cx="840" cy="164" rx="52" ry="22" fill="url(#eh-glowGrow)"/>
    <rect x="804" y="153" width="72" height="5" rx="2.5" fill="${C.growlight}" stroke="${C.outline}" stroke-width="1"/>
    <rect x="800" y="173" width="80" height="22" rx="4" fill="${C.cratedark}" stroke="${C.outline}" stroke-width="2"/>
    <rect x="804" y="177" width="72" height="10" rx="2" fill="${C.soil}"/>
    <ellipse cx="790" cy="290" rx="96" ry="70" fill="url(#eh-glowTeal)"/>
    ${pipe('M778 274 L800 274', 7)}${pipe('M838 262 L846 262', 6)}${pipe('M752 336 L752 352 L800 352 L800 316', 5)}
    <rect x="936" y="296" width="64" height="42" rx="4" fill="${C.floorbg}" stroke="${C.outline}" stroke-width="1.5"/>${cans}
    <rect x="936" y="314" width="64" height="4" fill="${C.metal3}"/>
    ${grate(930, 380, 50, 14)}${lightBar(740, 404, 22, 3)}${lightBar(946, 404, 22, 3)}`);
  add(gd, `${screen(740, 192, 40, 15, `<text id="eh-o2-text" x="3" y="6" font-size="4.2" fill="${C.cyanhi}">O${sub2(4.2, ' 21%')}</text><polyline id="eh-o2-wave" fill="none" stroke="${C.o2}" stroke-width="1"/>`)}
    ${wallEye(...EYES.life)}
    ${plant(820, 0)}${plant(840, 1)}${plant(860, 2)}
    <ellipse cx="752" cy="334" rx="31" ry="10" fill="${C.outline}"/><ellipse cx="752" cy="332" rx="29" ry="8.5" fill="${C.metal3}"/>
    <rect x="726" y="240" width="52" height="92" rx="12" fill="${C.glass}"/>
    <g clip-path="url(#eh-tankclip)">
      <rect id="eh-o2-liq" x="724" y="262" width="56" height="74" fill="url(#eh-o2liq)"/>
      <ellipse id="eh-o2-surface" cx="752" cy="262" rx="26" ry="3" fill="${C.o2hi}" opacity=".5"/>
      <g id="eh-o2-bubs">${bub}</g>
    </g>
    <rect x="733" y="248" width="6" height="76" rx="3" fill="${C.white}" opacity=".22"/>
    <rect x="726" y="240" width="52" height="92" rx="12" fill="none" stroke="${C.outline}" stroke-width="2.5"/>
    <rect x="722" y="284" width="60" height="6" rx="2" fill="${C.metal2}" stroke="${C.outline}" stroke-width="1.5"/>
    <rect x="722" y="312" width="60" height="6" rx="2" fill="${C.metal2}" stroke="${C.outline}" stroke-width="1.5"/>
    <text x="752" y="304" text-anchor="middle" font-size="9" fill="${C.o2hi}">O${sub2(9, '')}</text>
    <ellipse cx="752" cy="240" rx="27" ry="9" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/>
    <ellipse cx="752" cy="239" rx="15" ry="4.5" fill="${C.metal3}" stroke="${C.outline}" stroke-width="1"/>
    <circle cx="752" cy="238" r="3.5" fill="${C.red}" stroke="${C.outline}" stroke-width="1"/>
    ${scrubber(800, 'fan1')}${scrubber(846, 'fan2')}`);
  block({ r: [796, 150, 884, 198] }, { r: [720, 228, 786, 344] }, { r: [796, 246, 888, 318] }, { r: [932, 292, 1004, 342] });

  const fans = [ref('fan1'), ref('fan2')], bubs = [...gd.querySelectorAll('.eh-bub')], plants = [...gd.querySelectorAll('.eh-plant')];
  const wave = ref('o2-wave'), surf = ref('o2-surface'), liq = ref('o2-liq'), txt = ref('o2-text'), bubG = ref('o2-bubs');
  const leds = [...gd.querySelectorAll('.eh-scr-led')];
  const B = bubs.map((b, i) => ({ x: 736 + (i * 37 % 32), y: 330 - i * 10, v: 14 + (i % 4) * 5 }));
  const S = SYS.life;
  const state = watch('life', (st) => {
    const bad = st !== 'ok';
    liq.setAttribute('fill', bad ? 'url(#eh-o2liqBad)' : 'url(#eh-o2liq)');
    surf.setAttribute('fill', bad ? C.eye1 : C.o2hi);
    bubG.style.display = st === 'broken' ? 'none' : '';     // the bubbles stop
    txt.innerHTML = st === 'ok' ? 'O' + sub2(4.2, ' 21%') : st === 'broken' ? 'O' + sub2(4.2, ' LOW') : 'RESETTING';
    txt.setAttribute('fill', st === 'broken' ? C.faulttext : C.cyanhi);
    wave.setAttribute('stroke', bad ? C.faulttext : C.o2);
    if (!bad) leds.forEach((l) => { l.setAttribute('fill', C.green); l.setAttribute('opacity', 1); });
  });
  let fa = 0, fv = 300, hissT = 0, puffT = 0;
  ANIM.push((t, dt) => {
    const st = state(), broken = st === 'broken';
    // the fans spin down when broken and back up during a repair
    const want = st === 'ok' ? 300 : broken ? 0 : 60 + 240 * S.progress;
    fv += (want - fv) * Math.min(1, dt * 1.2);
    fa = (fa + fv * dt) % 360;
    fans[0].setAttribute('transform', `rotate(${f1(fa)})`); fans[1].setAttribute('transform', `rotate(${f1(-fa * 1.1)})`);
    if (!broken) {
      B.forEach((b, i) => {
        b.y -= b.v * dt; if (b.y < 264) { b.y = 330; b.x = 734 + Math.random() * 36; }
        bubs[i].setAttribute('cx', f1(b.x + Math.sin(t * 3 + i) * 1.5)); bubs[i].setAttribute('cy', f1(b.y));
      });
    }
    surf.setAttribute('ry', f1(2.6 + .6 * Math.sin(t * 2)));
    plants.forEach((p, i) => p.setAttribute('transform', `rotate(${f1(4 * Math.sin(t * 1.2 + i * 1.3))})`));
    const p = [];
    for (let x = 22; x <= 38; x += 1.5) p.push(f1(x) + ',' + f1(broken ? 8 + (Math.random() - .5) * 2 : 8 + 3 * Math.sin(x * .6 - t * 3)));
    wave.setAttribute('points', p.join(' '));
    if (broken) {
      const on = Math.sin(t * 4 * Math.PI) > 0;   // the scrubbers' status lights blink red (2 per second)
      leds.forEach((l, i) => { l.setAttribute('fill', C.red); l.setAttribute('opacity', REDUCE || (i % 2 ? !on : on) ? 1 : .25); });
      // the vents hiss: bursts of steam out of the scrubbers' front grilles (1.6 s on, 1 s off)
      hissT = (hissT + dt) % 2.6;
      if (!REDUCE && hissT < 1.6 && (puffT -= dt) <= 0) {
        puffT = .09;
        const x = (Math.random() < .5 ? 815 : 861) + (Math.random() - .5) * 18;
        puff('steam', x, 312, (Math.random() - .5) * 18, 34 + Math.random() * 20, 3 + Math.random() * 2, 12, .8 + Math.random() * .4, .6);
      }
    }
  });
}

/* ==== SECTION: Reactor (reactor core) ==== */
function drawReactor(gs, gd) {
  let seg = '', barrels = '';
  for (let i = 0; i < 8; i++) {
    seg += `<g transform="rotate(${i * 45 + 22.5})"><rect x="-7" y="-46" width="14" height="15" rx="3" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="1.5"/>` +
      `<rect class="eh-rx-light" x="-2.5" y="-42" width="5" height="4" rx="1" fill="${C.rx2}"/></g>`;
  }
  [[340, 668], [368, 670], [342, 698], [370, 700]].forEach(([x, y]) => {
    barrels += `<g transform="translate(${x} ${y})"><circle r="13" fill="${C.hazard}" stroke="${C.outline}" stroke-width="2"/>` +
      `<circle r="9" fill="none" stroke="${C.hazarddark}" stroke-width="1.2" opacity=".6"/>${radSign(0, 0, 5)}</g>`;
  });
  add(gs, `${radSign(374, 624, 7)}
    <circle cx="486" cy="734" r="100" fill="url(#eh-glowAmber)"/>
    <rect x="430" y="682" width="112" height="104" rx="10" fill="${C.pad}" stroke="${C.outline}" stroke-width="2"/>
    <rect x="435" y="687" width="102" height="94" rx="7" fill="none" stroke="url(#eh-hazard)" stroke-width="4"/>
    ${pipe('M486 734 L446 694 M486 734 L526 694 M486 734 L446 774 M486 734 L526 774', 8)}
    ${pipe('M384 684 C 410 684, 420 700, 440 712', 6)}${pipe('M600 700 C 580 700, 560 712, 536 718', 6)}
    ${label(486, 793, 'RX-2', C.rx2)}
    <rect x="324" y="652" width="62" height="64" rx="4" fill="${C.floorbg}" opacity=".7"/>${barrels}
    ${grate(548, 786, 36, 14)}${lightBar(458, 818, 22, 3)}${lightBar(532, 818, 22, 3)}`);
  add(gd, `${screen(544, 616, 58, 15, `<text id="eh-rx-text" x="3" y="6" font-size="4" fill="${C.rx2}">RX-2 TEMP</text>` +
      `<g transform="translate(44 8)"><circle r="5.5" fill="none" stroke="${C.rx2}" stroke-width=".8"/><line id="eh-rx-needle" x2="0" y2="-4.5" stroke="${C.rx1}" stroke-width="1"/></g>` +
      `<g fill="${C.rx2}"><rect x="3" y="9" width="18" height="1.6" rx=".8"/><rect x="3" y="12" width="12" height="1.6" rx=".8" opacity=".6"/></g>`)}
    ${wallEye(...EYES.reactor)}
    <g transform="translate(486 734)">
      <circle r="48" fill="${C.outline}"/><circle r="46" fill="url(#eh-metal)"/>
      ${seg}
      <circle r="29" fill="${C.well}" stroke="${C.outline}" stroke-width="1.5"/>
      <g id="eh-rx-ring"><circle r="23" fill="none" stroke="${C.rx3}" stroke-width="3" stroke-dasharray="6 5" opacity=".9"/></g>
      <g id="eh-rx-core"><circle r="16" fill="url(#eh-coreAmber)"/><circle r="16" fill="none" stroke="${C.outline}" stroke-width="1.5"/>
        <circle cx="-4.5" cy="-5" r="3" fill="${C.white}" opacity=".55"/></g>
    </g>
    <g transform="translate(598 664)"><rect width="38" height="70" rx="5" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <rect x="5" y="5" width="12" height="60" rx="2" fill="${C.screen}" stroke="${C.outline}" stroke-width="1"/>
      <g fill="${C.rx2}"><rect x="7" y="10" width="8" height="2" rx="1"/><rect x="7" y="16" width="6" height="2" rx="1" opacity=".7"/><rect x="7" y="22" width="8" height="2" rx="1" opacity=".5"/></g>
      <rect id="eh-rx-bar" x="7" y="30" width="8" height="30" rx="1" fill="${C.rx3}"/>
      <g fill="${C.metal3}"><rect x="21" y="8" width="12" height="4" rx="1"/><rect x="21" y="16" width="12" height="4" rx="1"/><rect x="21" y="24" width="12" height="4" rx="1"/></g>
      <circle cx="27" cy="44" r="4" fill="${C.red}" stroke="${C.outline}" stroke-width="1"/><circle cx="27" cy="56" r="4" fill="${C.green}" stroke="${C.outline}" stroke-width="1"/></g>`);
  block({ c: [486, 734, 52] }, { r: [322, 650, 388, 718] }, { r: [594, 660, 640, 738] });

  const ring = ref('rx-ring'), core = ref('rx-core'), needle = ref('rx-needle'), bar = ref('rx-bar'), txt = ref('rx-text');
  const lights = [...gd.querySelectorAll('.eh-rx-light')];
  const state = watch('reactor', (st) => {
    const bad = st !== 'ok';
    core.firstElementChild.setAttribute('fill', bad ? 'url(#eh-coreRed)' : 'url(#eh-coreAmber)');
    ring.firstElementChild.setAttribute('stroke', bad ? C.red : C.rx3);
    bar.setAttribute('fill', bad ? C.red : C.rx3);
    lights.forEach((l) => l.setAttribute('fill', bad ? C.red : C.rx2));
    txt.textContent = st === 'ok' ? 'RX-2 TEMP' : st === 'broken' ? 'RX-2 OVERHEAT' : 'VENTING';
    txt.setAttribute('fill', st === 'broken' ? C.faulttext : C.rx2);
  });
  // steam escapes where the four coolant pipes meet the pad
  const VENTS = [[446, 694], [526, 694], [446, 774], [526, 774]];
  let a = 0, steamT = 0;
  ANIM.push((t, dt) => {
    const st = state(), broken = st === 'broken';
    a = (a + (broken ? 95 : 30) * dt) % 360;
    ring.setAttribute('transform', `rotate(${f1(a)})`);
    // broken: the core throbs (bigger, faster pulse; a smooth swell, not a flash)
    const s = broken && !REDUCE ? 1 + .14 * Math.sin(t * 10) : 1 + .07 * Math.sin(t * 2.2);
    core.setAttribute('transform', `scale(${s.toFixed(3)})`);
    needle.setAttribute('transform', `rotate(${f1(broken ? 68 + (REDUCE ? 0 : 6 * Math.sin(t * 23)) : 20 + 10 * Math.sin(t * .9))})`);
    const h = 30 * (broken ? .96 : .6 + .1 * Math.sin(t * 1.7)); bar.setAttribute('y', f1(60 - h)); bar.setAttribute('height', f1(h));
    lights.forEach((l, i) => l.setAttribute('opacity', broken
      ? (REDUCE ? 1 : f1(.25 + .75 * Math.max(0, Math.sin(t * 7 - i * .785))))     // a warning chase around the ring
      : f1(.65 + .35 * Math.sin(t * 2.2 + i * .8))));
    if (broken && !REDUCE && (steamT -= dt) <= 0) {
      steamT = .16;
      const [x, y] = VENTS[Math.random() * 4 | 0];
      puff('steam', x + (Math.random() - .5) * 8, y, (Math.random() - .5) * 16, -24 - Math.random() * 18, 4 + Math.random() * 3, 16, 1.2 + Math.random() * .5, .55);
    }
  });
}

/* ==== SECTION: Shield bay (shield generator) ==== */
function drawShieldBay(gs, gd) {
  const hex = (r, rot) => { const p = []; for (let i = 0; i < 6; i++) { const a = (i * 60 + (rot || 0)) * Math.PI / 180; p.push([r * Math.cos(a), r * Math.sin(a)]); } return pts(p); };
  let nodes = '', caps = '';
  for (let i = 0; i < 6; i++) {
    const a = i * 60 * Math.PI / 180, x = f1(38 * Math.cos(a)), y = f1(38 * Math.sin(a));
    nodes += `<g transform="translate(${x} ${y})"><polygon points="${hex(6.5, 30)}" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="1.2"/><circle class="eh-sh-node" r="2.6" fill="${C.sh2}"/></g>`;
  }
  [670, 702, 734].forEach((y) => {
    caps += `<g transform="translate(728 ${y})"><circle r="13" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/>` +
      `<circle r="8.5" fill="${C.sh4}" stroke="${C.outline}" stroke-width="1"/><circle class="eh-cap" r="5" fill="none" stroke="${C.sh2}" stroke-width="2"/></g>`;
  });
  add(gs, `<g transform="translate(952 618)"><rect width="26" height="11" rx="2" fill="${C.outline}"/><g fill="${C.sh2}"><circle cx="5" cy="5.5" r="2"/><circle cx="13" cy="5.5" r="2" opacity=".6"/><circle cx="21" cy="5.5" r="2" opacity=".3"/></g></g>
    <circle cx="858" cy="742" r="104" fill="url(#eh-glowViolet)"/>
    ${pipe('M750 702 C 780 702, 790 724, 806 728', 6)}
    <rect x="710" y="652" width="36" height="98" rx="6" fill="${C.floorbg}" stroke="${C.outline}" stroke-width="1.5"/>
    <g transform="translate(858 742)">
      <polygon points="${hex(54, 30)}" fill="${C.pad}" stroke="${C.outline}" stroke-width="2.5"/>
      <polygon points="${hex(48, 30)}" fill="none" stroke="${C.sh3}" stroke-width="1.5" opacity=".6"/>
      <circle r="38" fill="none" stroke="${C.sh3}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".8"/>
      <circle r="22" fill="${C.outline}"/><circle r="20" fill="url(#eh-metal)"/>
      <circle r="14" fill="${C.well}" stroke="${C.outline}" stroke-width="1.2"/>
    </g>
    ${label(858, 806, 'SG-4', C.sh1)}
    ${grate(900, 812, 36, 12)}${lightBar(800, 828, 22, 3)}${lightBar(900, 828, 22, 3)}`);
  add(gd, `${screen(736, 616, 60, 15, `<text id="eh-sh-text" x="3" y="6" font-size="4" fill="${C.sh1}">SHIELD 100%</text><polyline id="eh-sh-wave" fill="none" stroke="${C.sh2}" stroke-width="1"/>`)}
    ${wallEye(...EYES.shield)}${caps}
    <g transform="translate(858 742)">
      <g id="eh-sh-ring">${nodes}</g>
      <g id="eh-sh-orb"><circle r="8" fill="url(#eh-coreViolet)"/><circle cx="-2.5" cy="-2.5" r="2" fill="${C.white}" opacity=".6"/></g>
      <polygon id="eh-sh-field" points="${hex(64)}" fill="${C.sh2}" fill-opacity=".06" stroke="${C.sh2}" stroke-width="2" stroke-dasharray="14 6"/>
    </g>
    <g transform="translate(948 668)"><rect width="50" height="54" rx="6" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <rect x="5" y="5" width="40" height="44" rx="4" fill="${C.screen}" stroke="${C.outline}" stroke-width="1"/>
      <ellipse cx="25" cy="27" rx="13" ry="9" fill="none" stroke="${C.cyan}" stroke-width="1.2"/><line x1="12" y1="27" x2="38" y2="27" stroke="${C.cyan}" stroke-width=".8"/>
      <circle id="eh-sh-holo" cx="25" cy="27" r="17" fill="${C.sh2}" fill-opacity=".12" stroke="${C.sh2}" stroke-width="1.2"/></g>`);
  block({ c: [858, 742, 56] }, { r: [706, 648, 750, 754] }, { r: [944, 664, 1002, 726] });

  const ring = ref('sh-ring'), field = ref('sh-field'), orb = ref('sh-orb'), holo = ref('sh-holo'), wave = ref('sh-wave');
  const capL = [...gd.querySelectorAll('.eh-cap')], nodeL = [...gd.querySelectorAll('.eh-sh-node')], txt = ref('sh-text');
  const S = SYS.shield;
  const state = watch('shield', (st) => {
    const bad = st !== 'ok';
    nodeL.forEach((n) => n.setAttribute('fill', bad ? C.red : C.sh2));
    holo.setAttribute('fill', bad ? C.red : C.sh2); holo.setAttribute('stroke', bad ? C.red : C.sh2);
    wave.setAttribute('stroke', bad ? C.faulttext : C.sh2);
    txt.textContent = st === 'ok' ? 'SHIELD 100%' : st === 'broken' ? 'SHIELD 0%' : 'REALIGNING';
    txt.setAttribute('fill', st === 'broken' ? C.faulttext : C.sh1);
  });
  let a = 0, b = 0, flashT = 0, flashOn = 0, sparkT = .4;
  ANIM.push((t, dt) => {
    const st = state(), broken = st === 'broken';
    a = (a + (broken ? 6 : 24) * dt) % 360; b = (b - 9 * dt) % 360;
    ring.setAttribute('transform', `rotate(${f1(a)})`);
    field.setAttribute('transform', `rotate(${f1(b)})`);
    // broken: the field is off except for brief flickers (at most 2 a second); repairing: it fades back in
    let fo = .6 + .4 * Math.sin(t * 1.8);
    if (broken) {
      if (!REDUCE && (flashT -= dt) <= 0) { flashOn = flashOn ? 0 : 1; flashT = flashOn ? .07 : .5 + Math.random() * .9; }
      fo = flashOn && !REDUCE ? .45 : 0;
    } else if (st === 'repairing') fo = .15 + .6 * S.progress;
    field.setAttribute('opacity', f1(fo));
    orb.setAttribute('opacity', broken ? (flashOn && !REDUCE ? .8 : .35) : 1);
    orb.setAttribute('transform', `scale(${(broken ? .8 : 1 + .1 * Math.sin(t * 3)).toFixed(3)})`);
    holo.setAttribute('r', f1(16 + 1.5 * Math.sin(t * 1.8)));
    capL.forEach((c, i) => c.setAttribute('opacity', broken ? .1 : f1(.35 + .65 * Math.max(0, Math.sin(t * 3 - i * 1.1)))));
    const p = [];
    for (let x = 34; x <= 57; x += 1.5) p.push(f1(x) + ',' + f1(broken ? 8 + (Math.random() - .5) * 5 : 8 + 2.5 * Math.sin(x * .9 + t * 4)));
    wave.setAttribute('points', p.join(' '));
    // the emitter sparks: bursts from one of the six nodes as the ring grinds round
    if (broken && !REDUCE && (sparkT -= dt) <= 0) {
      sparkT = .45 + Math.random() * .9;
      const k = Math.random() * 6 | 0, ang = (k * 60 + a) * Math.PI / 180;
      sparks(858 + 38 * Math.cos(ang), 742 + 38 * Math.sin(ang), 7 + (Math.random() * 5 | 0), [C.sh1, C.sparkhi], ang, 2.2);
    }
  });
}

/* ==== SECTION: Command center (hyperdrive, main terminal, crew stations, B.F. 9000) ====
   Drawn in its own coordinates inside groups shifted right by CC_DX (add CC_DX to any x here to get the
   floor-plan x). Blockers are listed in the same coordinates and shifted when registered. */
function drawCommand(gs0, gd0) {
  const shift = `transform="translate(${CC_DX} 0)"`;
  const gs = add(gs0, `<g id="eh-cc-static" ${shift}></g>`), gd = add(gd0, `<g id="eh-cc-front" ${shift}></g>`);
  let clamps = '';
  [1137, 1158, 1179, 1200, 1221].forEach((x) => {
    clamps += `<rect x="${x - 4}" y="330" width="8" height="64" rx="3" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="1.5"/>` +
      `<circle class="eh-hd-light" cx="${x}" cy="337" r="2" fill="${C.hd2}"/><circle cx="${x}" cy="387" r="1.5" fill="${C.cyan}"/>`;
  });
  // crew stations on the three right-hand walls (the crew: next section)
  const station = (x, y, rot, i) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})">
      <rect x="-11" y="-31" width="22" height="62" rx="4" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <rect x="2" y="-27" width="7" height="25" rx="1.5" fill="${C.screen}" stroke="${C.outline}" stroke-width="1"/>
      <rect x="2" y="2" width="7" height="25" rx="1.5" fill="${C.screen}" stroke="${C.outline}" stroke-width="1"/>
      <g class="eh-crew-scr" data-i="${i}" fill="${C.cyan}"><rect x="4" y="-23" width="3" height="10" rx="1"/><rect x="4" y="-10" width="3" height="5" rx="1" opacity=".6"/>
        <rect x="4" y="6" width="3" height="7" rx="1" opacity=".7"/><rect x="4" y="16" width="3" height="8" rx="1"/></g>
      <rect x="-9" y="-17" width="7" height="34" rx="2" fill="${C.metal3}"/>
      <g fill="${C.metal1}"><rect x="-8" y="-14" width="5" height="2"/><rect x="-8" y="-9" width="5" height="2"/><rect x="-8" y="-4" width="5" height="2"/><rect x="-8" y="1" width="5" height="2"/><rect x="-8" y="6" width="5" height="2"/><rect x="-8" y="11" width="5" height="2"/></g>
      <g transform="translate(-27 0)"><circle r="9" fill="${C.armorlit}" stroke="${C.outline}" stroke-width="2"/><circle r="5" fill="${C.armor}"/>
        <path d="M-6 -9 Q-12 0 -6 9" fill="none" stroke="${C.outline}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M-6 -9 Q-12 0 -6 9" fill="none" stroke="${C.armorlit}" stroke-width="2.5" stroke-linecap="round"/></g>
    </g>`;
  const rack = (x) => `<rect x="${x}" y="636" width="40" height="42" rx="4" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <g stroke="${C.metal3}" stroke-width="2"><line x1="${x + 6}" y1="646" x2="${x + 34}" y2="646"/><line x1="${x + 6}" y1="654" x2="${x + 34}" y2="654"/><line x1="${x + 6}" y1="662" x2="${x + 34}" y2="662"/></g>
      <rect x="${x}" y="676" width="40" height="12" rx="2" fill="${C.face}" stroke="${C.outline}" stroke-width="1.5"/>`;
  const leds = (x) => { let s = ''; for (let i = 0; i < 6; i++) s += `<rect class="eh-led" x="${x + 4 + i * 6}" y="680" width="3.5" height="3" rx="1" fill="${i % 3 ? C.cyan : C.red}"/>`; return s; };
  add(gs, `<g transform="translate(1264 300) rotate(31.8)"><rect width="34" height="10" rx="2" fill="${C.outline}"/><g fill="${C.cyan}"><rect x="4" y="3.5" width="6" height="3" rx="1"/><rect x="14" y="3.5" width="6" height="3" rx="1" opacity=".6"/><rect x="24" y="3.5" width="6" height="3" rx="1" opacity=".3"/></g></g>
    <circle cx="1258" cy="512" r="40" fill="none" stroke="${C.cyan}" stroke-width="2" opacity=".18"/>
    <circle cx="1258" cy="512" r="30" fill="none" stroke="${C.cyan}" stroke-width="1" opacity=".14" stroke-dasharray="4 5"/>
    <path d="M1258 492 C1236 490 1232 512 1240 520 C1236 534 1252 538 1258 530 C1264 538 1280 534 1276 520 C1284 512 1280 490 1258 492 Z M1258 494 L1258 530" fill="none" stroke="${C.cyan}" stroke-width="1.8" opacity=".22"/>
    ${lightBar(1130, 728, 22, 3)}${lightBar(1214, 728, 22, 3)}
    <ellipse cx="1179" cy="362" rx="110" ry="58" fill="url(#eh-glowMagenta)"/>
    <rect x="1102" y="388" width="16" height="12" rx="2" fill="${C.armor}" stroke="${C.outline}" stroke-width="1.5"/>
    <rect x="1240" y="388" width="16" height="12" rx="2" fill="${C.armor}" stroke="${C.outline}" stroke-width="1.5"/>
    <rect x="1095" y="332" width="168" height="60" rx="30" fill="url(#eh-metalV)" stroke="${C.outline}" stroke-width="2.5"/>
    <rect x="1117" y="350" width="124" height="24" rx="12" fill="${C.hd4}" stroke="${C.outline}" stroke-width="1.5"/>
    <rect x="1120" y="353" width="118" height="18" rx="9" fill="url(#eh-hdEnergy)"/>
    <rect x="1129" y="399" width="100" height="8" rx="3" fill="${C.well}" stroke="${C.outline}" stroke-width="1.5"/>
    <text x="1179" y="418" text-anchor="middle" font-size="6.5" fill="${C.hd2}" opacity=".55" letter-spacing="1.5">HYPERDRIVE</text>
    <ellipse cx="1144" cy="470" rx="30" ry="26" fill="url(#eh-glowCyan)"/>
    <path d="M1136 488 L1128 470 L1160 470 L1152 488 Z" fill="${C.cyan}" opacity=".12"/>
    <ellipse cx="1144" cy="540" rx="26" ry="5" fill="${C.black}" opacity=".3"/>
    <rect x="1118" y="496" width="10" height="34" rx="3" fill="${C.metal2}" stroke="${C.outline}" stroke-width="1.5"/>
    <g fill="${C.metal1}"><rect x="1120" y="500" width="6" height="2"/><rect x="1120" y="505" width="6" height="2"/><rect x="1120" y="510" width="6" height="2"/><rect x="1120" y="515" width="6" height="2"/><rect x="1120" y="520" width="6" height="2"/></g>
    <rect x="1126" y="488" width="38" height="50" rx="6" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
    <rect x="1130" y="492" width="24" height="42" rx="3" fill="${C.screen}" stroke="${C.outline}" stroke-width="1"/>
    <g fill="${C.cyan}"><rect x="1133" y="497" width="16" height="2" rx="1"/><rect x="1133" y="502" width="11" height="2" rx="1" opacity=".7"/><rect x="1133" y="507" width="14" height="2" rx="1" opacity=".7"/>
      <rect x="1133" y="514" width="8" height="8" rx="1" opacity=".35"/><rect x="1143" y="514" width="8" height="8" rx="1" opacity=".35"/></g>
    <circle cx="1159" cy="494" r="2" fill="${C.green}"/>
    <ellipse cx="1180" cy="668" rx="80" ry="60" fill="url(#eh-glowRed)"/>
    ${pipe('M1152 668 L1150 668 M1208 668 L1212 668', 6)}
    ${rack(1112)}${rack(1208)}
    <g transform="translate(1180 666)"><circle r="30" fill="${C.outline}"/><circle r="28" fill="url(#eh-metal)"/><circle r="21" fill="${C.well}" stroke="${C.outline}" stroke-width="1.5"/></g>
    <g transform="translate(1180 704)"><rect x="-22" y="-5" width="44" height="10" rx="2" fill="${C.well}" stroke="${C.outline}" stroke-width="1"/>
      <text y="2.6" text-anchor="middle" font-size="6" fill="${C.red}">B.F. 9000</text></g>`);
  add(gd, `${screen(1118, 292, 110, 16, `<circle cx="9" cy="8" r="4" fill="${C.black}" stroke="${C.bhdisk2}" stroke-width="1.2"/>` +
      `<ellipse cx="9" cy="8" rx="8" ry="2" fill="none" stroke="${C.bhdisk3}" stroke-width=".8"/>` +
      `<text x="22" y="7" font-size="4.4" fill="${C.cyanhi}">EVENT HORIZON</text><rect x="22" y="10" width="60" height="2" rx="1" fill="${C.cyan}" opacity=".4"/>` +
      `<circle id="eh-cc-blink" cx="102" cy="8" r="2" fill="${C.red}"/>`)}
    <line id="eh-hd-flow" x1="1124" y1="362" x2="1234" y2="362" stroke="${C.hd1}" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 14"/>
    ${clamps}
    <g transform="translate(1112 362)"><circle r="19" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/><circle class="eh-hd-cap" r="10" fill="url(#eh-coreMagenta)" stroke="${C.outline}" stroke-width="1.2"/></g>
    <g transform="translate(1246 362)"><circle r="19" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/><circle class="eh-hd-cap" r="10" fill="url(#eh-coreMagenta)" stroke="${C.outline}" stroke-width="1.2"/></g>
    <rect id="eh-hd-charge" x="1131" y="401" width="10" height="4" rx="2" fill="${C.hd2}"/>
    ${station(1339.4, 405.5, -14.6, 0)}${station(1352, 512, 0, 1)}${station(1339.4, 618.5, 14.6, 2)}
    <g id="eh-holo" opacity=".85"><path d="M1144 456 C1131 455 1128 467 1133 472 C1131 480 1140 482 1144 478 C1148 482 1157 480 1155 472 C1160 467 1157 455 1144 456 Z M1144 457 L1144 478 M1136 465 Q1140 467 1138 471 M1152 465 Q1148 467 1150 471" fill="none" stroke="${C.cyanhi}" stroke-width="1.6" stroke-linecap="round"/></g>
    <rect id="eh-term-cursor" x="1133" y="526" width="5" height="2.5" fill="${C.cyanhi}"/>
    ${leds(1112)}${leds(1208)}
    <g transform="translate(1180 666)">
      <circle id="eh-bf-eye" r="15" fill="url(#eh-eyeRed)"/>
      <circle r="15" fill="none" stroke="${C.eye3}" stroke-width="1.5"/>
      <circle id="eh-bf-pupil" r="5" fill="${C.eye1}" opacity=".85"/>
      <circle cx="-5" cy="-6" r="3" fill="${C.white}" opacity=".7"/>
    </g>`);
  [[1090, 324, 1268, 410], [1114, 484, 1168, 542], [1106, 630, 1254, 712],
    [1306, 368, 1366, 444], [1314, 476, 1366, 548], [1306, 580, 1366, 656]]
    .forEach(([x1, y1, x2, y2]) => block({ r: [x1 + CC_DX, y1, x2 + CC_DX, y2] }));

  const flow = ref('hd-flow'), charge = ref('hd-charge'), holo = ref('holo'), cursor = ref('term-cursor'), blink = ref('cc-blink');
  const eye = ref('bf-eye'), pupil = ref('bf-pupil');
  const hdl = [...gd.querySelectorAll('.eh-hd-light')], caps = [...gd.querySelectorAll('.eh-hd-cap')], ledEls = [...gd.querySelectorAll('.eh-led')];
  const crew = [...gd.querySelectorAll('.eh-crew-scr')];
  let ledT = 0;
  ANIM.push((t, dt) => {
    flow.setAttribute('stroke-dashoffset', f1(-t * 40 % 22));
    hdl.forEach((l, i) => l.setAttribute('opacity', f1(.3 + .7 * Math.max(0, Math.sin(t * 4 - i * .9)))));
    caps.forEach((c) => c.setAttribute('transform', `scale(${(1 + .08 * Math.sin(t * 3)).toFixed(3)})`));
    charge.setAttribute('width', f1(10 + 3 * Math.sin(t * 1.5)));
    holo.setAttribute('transform', `translate(0 ${f1(Math.sin(t * 2) * 2)})`);
    holo.setAttribute('opacity', f1(.7 + .2 * Math.sin(t * 5)));
    cursor.setAttribute('opacity', Math.sin(t * 6) > 0 ? 1 : 0);
    blink.setAttribute('opacity', Math.sin(t * 4) > 0 ? 1 : .25);
    const says = story.speaker === 'bf' && !REDUCE;   // the eye flickers wider while he speaks
    eye.setAttribute('r', f1(says ? 16.5 + 1.5 * Math.sin(t * 13) : 14.5 + .8 * Math.sin(t * 1.4)));
    pupil.setAttribute('r', f1(says ? 6.5 + 1.5 * Math.sin(t * 13) : 4.5 + 1.2 * Math.sin(t * 1.4)));
    crew.forEach((c, i) => c.setAttribute('opacity', f1(.75 + .25 * Math.sin(t * 2.5 + i * 2))));
    ledT += dt;
    if (ledT > .25) { ledT = 0; ledEls.forEach((l) => { if (Math.random() < .3) l.setAttribute('opacity', Math.random() < .5 ? 1 : .3); }); }
  });
}

/* ==== SECTION: Crew (seated at the command center's stations) ====
   Three chibi astronauts like the player, facing their screens in profile: each has its own accent color on the
   helmet band, chest and antenna. They type in bursts, look around now and then, and turn to face the front while they
   speak (story.js). head: where their speech bubble points, floor-plan units. */
const CREW = {
  captain: { x: 1333, y: 415, tint: 'amber' }, navigator: { x: 1345, y: 515, tint: 'pink' }, engineer: { x: 1333, y: 614, tint: 'o2' }
};
Object.values(CREW).forEach((c) => { c.head = [c.x, c.y - 40]; });
function drawCrew(g) {
  const o = C.outline, line = `stroke="${o}" stroke-width="2.2"`;
  const list = Object.keys(CREW).map((id, i) => {
    const c = CREW[id], a = C[c.tint];
    const el = add(g, `<g transform="translate(${c.x} ${c.y}) scale(${SETTINGS.PLAYER_SCALE})">
      <rect x="-14" y="-9" width="27" height="9" rx="4" fill="${C.armorlit}" ${line}/>
      <rect x="0" y="-14" width="17" height="8" rx="4" fill="${C.suitleg}" ${line}/>
      <g class="eh-c-far"><rect x="-1" y="-24" width="7" height="13" rx="3.5" fill="${C.suitshade}" ${line}/></g>
      <rect x="-11" y="-28" width="21" height="21" rx="9" fill="${C.suit}" stroke="${o}" stroke-width="2.4"/>
      <rect x="-9.8" y="-15" width="18.6" height="3.4" fill="${a}"/>
      <g class="eh-c-near"><rect x="-3.5" y="-24" width="7" height="13" rx="3.5" fill="${C.suitarm}" ${line}/></g>
      <rect x="-18" y="-31" width="7.5" height="28" rx="3.5" fill="${C.armorlit}" ${line}/>
      <g class="eh-c-head">
        <line x1="-7" y1="-61" x2="-10.5" y2="-68" stroke="${o}" stroke-width="2.4" stroke-linecap="round"/><circle cx="-11" cy="-69" r="2.9" fill="${a}" stroke="${o}" stroke-width="1.5"/>
        <circle cy="-45" r="19" fill="${C.helmet}" stroke="${o}" stroke-width="2.5"/>
        <path d="M-5 -62.6 A18 18 0 0 1 5 -62.6 L4 -55 A11 11 0 0 0 -4 -55 Z" fill="${a}"/>
        <g class="eh-c-side"><path d="M-1 -49 Q-1 -53 4 -53 L12 -53 Q18.5 -53 18.5 -45 Q18.5 -37 12 -37 L4 -37 Q-1 -37 -1 -41 Z" fill="url(#eh-visorG)" stroke="${o}" stroke-width="2"/>
          <path d="M3 -45.5 Q3.5 -49.5 7.5 -50" fill="none" stroke="${C.visorhi}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/></g>
        <g class="eh-c-front" style="display:none"><rect x="-14" y="-53" width="28" height="17" rx="8.5" fill="url(#eh-visorG)" stroke="${o}" stroke-width="2"/>
          <path d="M-9.5 -46 Q-9 -49.5 -4.5 -50" fill="none" stroke="${C.visorhi}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/></g>
      </g></g>`);
    const q = (k) => el.querySelector('.eh-c-' + k);
    return { id, i, near: q('near'), far: q('far'), head: q('head'), side: q('side'), front: q('front'), faced: false };
  });
  const arms = (c, w) => { c.near.setAttribute('transform', `rotate(${f1(-66 + w * 8)} 0 -21)`); c.far.setAttribute('transform', `rotate(${f1(-58 - w * 8)} 2.5 -21)`); };
  list.forEach((c) => arms(c, 0));
  ANIM.push((t) => list.forEach((c) => {
    const says = story.speaker === c.id, faced = says || (!REDUCE && (t + c.i * 5.3) % 16 < 1.7);
    if (faced !== c.faced) { c.faced = faced; c.side.style.display = faced ? 'none' : ''; c.front.style.display = faced ? '' : 'none'; }
    if (REDUCE) return;
    arms(c, !faced && Math.sin(t * .8 + c.i * 2.1) > -.35 ? Math.sin(t * 15 + c.i) : 0);
    c.head.setAttribute('transform', `translate(0 ${f1(says ? Math.sin(t * 9) * 1.6 : Math.sin(t * 1.8 + c.i) * .5)})`);
  }));
}

/* ==== SECTION: Corridor details ==== */
function drawCorridor(gs, gd) {
  let lights = '', chev = '';
  [322, 388, 580, 640, 700, 760, 940, 1000].forEach((x) => { lights += lightBar(x, 554, 22, 3); });
  [998, 1022, 1046].forEach((x) => { chev += `<path class="eh-chev" d="M${x} 500 L${x + 10} 512 L${x} 524" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/>`; });
  add(gs, `${pipe('M296 471 L436 471', 5)}${pipe('M534 471 L806 471', 5)}${pipe('M904 471 L1066 471', 5)}
    <g fill="${C.armor}"><rect x="340" y="467" width="4" height="9"/><rect x="600" y="467" width="4" height="9"/><rect x="700" y="467" width="4" height="9"/><rect x="960" y="467" width="4" height="9"/></g>
    ${grate(330, 500, 64, 24)}${grate(620, 500, 120, 24)}${lights}
    <g transform="translate(270 476)"><rect width="18" height="72" rx="3" fill="url(#eh-metalDark)" stroke="${C.outline}" stroke-width="2"/>
      <rect x="4" y="5" width="10" height="62" rx="2" fill="url(#eh-hazard)"/><circle cx="9" cy="36" r="3" fill="${C.redoff}" stroke="${C.outline}" stroke-width="1"/></g>
    <rect x="${1042 + CC_DX}" y="440" width="14" height="30" rx="3" fill="${C.wall}" stroke="${C.outline}" stroke-width="2"/>
    <rect x="${1042 + CC_DX}" y="554" width="14" height="30" rx="3" fill="${C.wall}" stroke="${C.outline}" stroke-width="2"/>`);
  add(gd, chev + wallEye(...EYES.corridor));
  const ch = [...gd.querySelectorAll('.eh-chev')];
  ANIM.push((t) => ch.forEach((c, i) => c.setAttribute('opacity', f1(.15 + .35 * Math.max(0, Math.sin(t * 3 - i * .9))))));
}

/* ==== SECTION: Doors ==== */
function drawDoors(g) {
  DOORS.forEach((d) => {
    const w = d.x2 - d.x1, h2 = w / 2, my = d.mid;
    add(DEFS, `<clipPath id="eh-dclip${d.i}"><rect x="${d.x1}" y="${d.y1}" width="${w}" height="${d.y2 - d.y1}"/></clipPath>`);
    const panel = (x, flip) => `<rect x="${x}" y="${my - 7}" width="${h2 + 1}" height="14" fill="url(#eh-metal)" stroke="${C.outline}" stroke-width="2"/>` +
      `<rect x="${x + 4}" y="${my - 4}" width="${h2 - 8}" height="2.5" fill="${C.metal3}"/>` +
      `<rect x="${x + 4}" y="${my + 1}" width="${h2 - 8}" height="3" fill="url(#eh-hazard)"/>` +
      `<rect x="${flip ? x + 1 : x + h2 - 3}" y="${my - 6}" width="3" height="12" fill="${C.armor}"/>`;
    const lx = d.x2 + 8, ly = d.side === 's' ? 464 : 571;
    add(g, `<g id="eh-door${d.i}">
      <rect x="${d.x1}" y="${my - 5}" width="${w}" height="10" fill="${C.grate}"/>
      <g clip-path="url(#eh-dclip${d.i})"><g id="eh-door${d.i}L">${panel(d.x1, false)}</g><g id="eh-door${d.i}R">${panel(d.x - 1, true)}</g></g>
      <rect x="${d.x1 - 7}" y="${my - 17}" width="10" height="34" rx="3" fill="${C.wall}" stroke="${C.outline}" stroke-width="2"/>
      <rect x="${d.x2 - 3}" y="${my - 17}" width="10" height="34" rx="3" fill="${C.wall}" stroke="${C.outline}" stroke-width="2"/>
      <g transform="translate(${lx} ${ly})">
        <rect width="26" height="16" rx="3" fill="${C.armor}" stroke="${C.outline}" stroke-width="1.5"/>
        <circle id="eh-lock${d.i}" cx="6" cy="8" r="2.6" fill="${C.red}"/>
        <path d="M15.5 7.5 v-1.6 a2.5 2.5 0 0 1 5 0 v1.6" fill="none" stroke="${C.wall}" stroke-width="1.2"/>
        <rect x="14.5" y="7.5" width="7" height="5" rx="1" fill="${C.wall}"/>
      </g>
    </g>`);
    d.elL = ref('door' + d.i + 'L'); d.elR = ref('door' + d.i + 'R'); d.lock = ref('lock' + d.i);
  });
}

// Where a tap's route ends: a small ring on the floor, until the player gets there
function drawGoal(g) { add(g, `<ellipse rx="11" ry="8" fill="none" stroke="${C.outline}" stroke-width="6"/><ellipse rx="11" ry="8" fill="none" stroke="${C.mint}" stroke-width="3"/>`); g.style.display = 'none'; }
function markGoal(p) {
  const g = ref('goal');
  if (p) g.setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1])})`);
  if ((g.style.display === 'none') === !!p) g.style.display = p ? '' : 'none';
}

/* ==== SECTION: Player (the Cadet: a chibi astronaut) ====
   Drawn facing right for the side views; facing left is the same figure mirrored. The origin is between the
   feet, so the foot box and collisions don't depend on the art. Parts shown per view:
     down (front): visor, chest panel, both arms     up (back): backpack, helmet vent, both arms
     left/right (profile): side visor, backpack in profile, the near arm over the torso, the far arm behind it */
function drawPlayer(g) {
  const o = C.outline;
  const limb = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}" stroke="${o}" stroke-width="2.2"/>`;
  add(g, `<g id="eh-player"><g transform="scale(${SETTINGS.PLAYER_SCALE})">
    <ellipse cx="0" cy="1.5" rx="14" ry="4.5" fill="${C.black}" opacity=".35"/>
    <g id="eh-fig">
      <g id="eh-legB">${limb(-4, -10, 8, 11, C.suitleg)}</g>
      <g id="eh-legF">${limb(-4, -10, 8, 11, C.suitleg)}</g>
      <g id="eh-torso">
        <g id="eh-armFar">${limb(-1, -23, 7, 12, C.suitshade)}</g>
        <g id="eh-packSide"><rect x="-18" y="-27" width="11" height="17" rx="3.5" fill="${C.pack}" stroke="${o}" stroke-width="2.2"/>
          <circle cx="-13.5" cy="-15" r="1.6" fill="${C.cyan}"/></g>
        <g id="eh-armL">${limb(-16, -24, 7, 11, C.suitarm)}</g>
        <g id="eh-armR">${limb(9, -24, 7, 11, C.suitarm)}</g>
        <rect x="-11" y="-27" width="22" height="20" rx="9" fill="${C.suit}" stroke="${o}" stroke-width="2.4"/>
        <g id="eh-chest"><rect x="-10.4" y="-14" width="20.8" height="3" fill="${C.amber}"/>
          <rect x="-5" y="-23" width="10" height="6.5" rx="1.6" fill="${C.cyan}" stroke="${o}" stroke-width="1.3"/>
          <rect x="-3" y="-21.5" width="4" height="1.4" rx=".7" fill="${C.cyanpale}"/></g>
        <g id="eh-pack"><rect x="-9.5" y="-27" width="19" height="17" rx="5" fill="${C.pack}" stroke="${o}" stroke-width="2.2"/>
          <rect x="-5.5" y="-23.5" width="11" height="3" rx="1" fill="${C.amber}"/><circle cx="0" cy="-15" r="2" fill="${C.cyan}"/></g>
        <g id="eh-armNear">${limb(-3.5, -23, 7, 12, C.suitarm)}</g>
        <g id="eh-head">
          <g id="eh-antenna"><line x1="7" y1="-60" x2="10.5" y2="-67.5" stroke="${o}" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="11" cy="-68.5" r="2.9" fill="${C.pink}" stroke="${o}" stroke-width="1.5"/></g>
          <circle cy="-44" r="19" fill="${C.helmet}" stroke="${o}" stroke-width="2.5"/>
          <path d="M-14.5 -50 A16 16 0 0 1 -6 -59" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
          <g id="eh-visorF"><rect x="-14" y="-52" width="28" height="17" rx="8.5" fill="url(#eh-visorG)" stroke="${o}" stroke-width="2"/>
            <path d="M-9.5 -45 Q-9 -48.5 -4.5 -49" fill="none" stroke="${C.visorhi}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
            <circle cx="6.5" cy="-47.5" r="1.3" fill="${C.visorhi}" opacity=".75"/></g>
          <g id="eh-visorS"><path d="M-1 -48 Q-1 -52 4 -52 L12 -52 Q18.5 -52 18.5 -44 Q18.5 -36 12 -36 L4 -36 Q-1 -36 -1 -40 Z" fill="url(#eh-visorG)" stroke="${o}" stroke-width="2"/>
            <path d="M3 -44.5 Q3.5 -48.5 7.5 -49" fill="none" stroke="${C.visorhi}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
            <circle cx="14" cy="-48" r="1.2" fill="${C.visorhi}" opacity=".75"/></g>
          <g id="eh-helmBack"><rect x="-7" y="-36" width="14" height="5" rx="2.5" fill="${C.hullline}" stroke="${o}" stroke-width="1.4"/>
            <rect x="-4" y="-34.2" width="8" height="1.4" rx=".7" fill="${C.outline}" opacity=".5"/></g>
        </g>
      </g>
    </g>
  </g></g>`);
}
const PL = { x: SETTINGS.START.x, y: SETTINGS.START.y, dir: SETTINGS.START.dir, walk: 0, moving: false, working: false };
let PR = null;   // player element refs
const PLAYER_PARTS = {   // which parts each view shows
  chest: ['down'], pack: ['up'], helmBack: ['up'], visorF: ['down'], visorS: ['left', 'right'],
  packSide: ['left', 'right'], armNear: ['left', 'right'], armFar: ['left', 'right'], armL: ['up', 'down'], armR: ['up', 'down']
};
function posePlayer(t) {
  if (!PR) {
    PR = { g: ref('player'), fig: ref('fig'), torso: ref('torso'), legB: ref('legB'), legF: ref('legF'), armL: ref('armL'), armR: ref('armR'),
      armNear: ref('armNear'), armFar: ref('armFar'), antenna: ref('antenna'), dir: '' };
    PR.parts = Object.keys(PLAYER_PARTS).map((k) => [ref(k), PLAYER_PARTS[k]]);
    PR.legFill = [PR.legB.firstElementChild, PR.legF.firstElementChild];
  }
  const dir = PL.dir, side = dir === 'left' || dir === 'right';
  if (dir !== PR.dir) {               // swap the parts only when the facing changes
    PR.dir = dir;
    PR.parts.forEach(([el, views]) => { el.style.display = views.includes(dir) ? '' : 'none'; });
    PR.antenna.setAttribute('transform', dir === 'down' ? '' : 'scale(-1 1)');   // it sits on the right as seen from the front
    PR.legFill[0].setAttribute('fill', side ? C.suitshade : C.suitleg);          // the far leg is shaded in profile
  }
  // a short, bouncy walk: the body hops on every step and squashes a little as each foot lands
  const sw = PL.moving ? Math.sin(PL.walk) : 0, hop = PL.moving ? Math.abs(sw) : 0;
  const bob = PL.moving ? -hop * 3.4 : Math.sin(t * 2) * .6, sq = PL.moving ? (1 - hop) * .05 : 0;
  PR.g.setAttribute('transform', `translate(${f1(PL.x)} ${f1(PL.y)})`);
  PR.fig.setAttribute('transform', side ? `scale(${dir === 'left' ? -1 : 1} 1)${PL.moving ? ' rotate(4)' : ''}` : '');
  PR.torso.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) scale(${(1 + sq).toFixed(3)} ${(1 - sq).toFixed(3)})`);
  if (side) {
    PR.legB.setAttribute('transform', `translate(${f1(-1.5 - sw * 4.5)} 0)`);
    PR.legF.setAttribute('transform', `translate(${f1(1.5 + sw * 4.5)} 0)`);
    PR.armNear.setAttribute('transform', `rotate(${f1(sw * 32)} 0 -21)`);      // swings opposite the near leg
    PR.armFar.setAttribute('transform', `rotate(${f1(-sw * 32)} 2.5 -21)`);
  } else {
    PR.legB.setAttribute('transform', `translate(-5 ${f1(-Math.max(0, sw) * 2.6)})`);
    PR.legF.setAttribute('transform', `translate(5 ${f1(-Math.max(0, -sw) * 2.6)})`);
    PR.armL.setAttribute('transform', `translate(0 ${f1(sw * 2)})`);
    PR.armR.setAttribute('transform', `translate(0 ${f1(-sw * 2)})`);
  }
  if (PL.working) {   // repairing: arms reach forward and work quickly
    const w = REDUCE ? 0 : Math.sin(t * 18);
    if (side) {
      PR.armNear.setAttribute('transform', `rotate(${f1(-62 + w * 16)} 0 -21)`);
      PR.armFar.setAttribute('transform', `rotate(${f1(-50 - w * 16)} 2.5 -21)`);
    } else {
      PR.armL.setAttribute('transform', `translate(0 ${f1(-2 + w * 1.8)})`);
      PR.armR.setAttribute('transform', `translate(0 ${f1(-2 - w * 1.8)})`);
    }
  }
}

/* ==== SECTION: Walkable grid ====
   Cells are walkable when their center is on a floor, not on a wall face and not inside a prop. The player's foot
   box (FOOT_W, FOOT_H) must sit only on walkable cells. Door cells count only while that door is open past t > .7.
   Blockers cover each prop's full drawn area, because the player is drawn over every prop. The same grid finds the way for a
   tap (walk.js). */
const CELL = SETTINGS.CELL, GW = SHIP_W / CELL, GH = SHIP_H / CELL;
const grid = new Uint8Array(GW * GH);
const doorOf = new Int8Array(GW * GH).fill(-1);
function buildGrid() {
  const faces = FLOORS.flatMap((f) => faceQuads(f).map((q) => q.q));
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      const x = gx * CELL + CELL / 2, y = gy * CELL + CELL / 2, i = gy * GW + gx;
      const d = DOORS.find((q) => x > q.x1 && x < q.x2 && y > q.y1 && y < q.y2);
      if (d) { doorOf[i] = d.i; continue; }
      let ok = FLOORS.some((f) => inPoly(x, y, f.poly));
      if (ok && faces.some((q) => inPoly(x, y, q))) ok = false;
      if (ok && BLOCKERS.some((s) => inShape(x, y, s))) ok = false;
      grid[i] = ok ? 1 : 0;
    }
  }
}
function walkable(gx, gy, doors) {   // doors: count closed doors as open
  if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return false;
  const i = gy * GW + gx;
  if (grid[i]) return true;
  const d = doorOf[i];
  return d >= 0 && (doors || DOORS[d].t > .7);
}
function free(x, y, doors) {
  const fw = SETTINGS.FOOT_W, fh = SETTINGS.FOOT_H;
  const x1 = Math.floor((x - fw) / CELL), x2 = Math.floor((x + fw - .01) / CELL);
  const y1 = Math.floor((y - fh) / CELL), y2 = Math.floor((y + fh - .01) / CELL);
  for (let gy = y1; gy <= y2; gy++) for (let gx = x1; gx <= x2; gx++) if (!walkable(gx, gy, doors)) return false;
  return true;
}
function playerInDoor(d) {
  const fw = SETTINGS.FOOT_W, fh = SETTINGS.FOOT_H;
  return PL.x + fw > d.x1 && PL.x - fw < d.x2 && PL.y + fh > d.y1 && PL.y - fh < d.y2;
}
// Which room (or corridor / command center) a point is in
function areaAt(x, y) {
  const r = ROOMS.find((q) => inPoly(x, y, q.poly));
  if (r) return r.id;
  if (inPoly(x, y, CC_POLY)) return 'cc';
  if (inPoly(x, y, CORRIDOR)) return 'corridor';
  const d = DOORS.find((q) => x > q.x1 && x < q.x2 && y > q.y1 && y < q.y2);
  return d ? 'door-' + d.room.id : '';
}

/* ==== SECTION: Input and movement ==== */
const keys = {};
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function gameHasFocus() { const a = document.activeElement; return !a || a === stage || a === document.body; }
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || !gameHasFocus()) return;
  const k = KEYMAP[e.code];
  if (k) { keys[k] = true; walk.cancel(); e.preventDefault(); }
  else if (e.key === 'Escape') { if (GAME.state === 'intro') story.skip(); else if (ending.playing) ending.skip(); else pause(true); }
  else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) interact(); }   // never scroll the page
});
window.addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
const releaseKeys = () => { for (const k in keys) keys[k] = false; walk.cancel(); };
window.addEventListener('blur', releaseKeys);
stage.addEventListener('blur', releaseKeys);
const toShip = () => stage.focus({ preventScroll: true });
// A tap or click on the ship: walk there and use what's there. The words in the prompt follow the last thing used.
let touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
stage.addEventListener('pointerdown', (e) => {
  toShip();
  if (e.button) return;
  touch = e.pointerType === 'touch';
  if (GAME.state === 'intro') return story.advance();
  if (ending.playing) return ending.skip();
  if (GAME.state !== 'play' || GAME.repair) return;
  if (e.target.closest('.eh-prompt')) return interact();
  const b = stage.getBoundingClientRect();   // the border is 1px wide
  walk.to(VIEW.x + (e.clientX - b.left - 1) / VIEW.s, VIEW.y + (e.clientY - b.top - 1) / VIEW.s, (touch ? 20 : 8) / VIEW.s);
});
window.addEventListener('keydown', () => { touch = false; }, true);
// The site bar's skip link focuses <main>: hand the keyboard on to the ship. A mouse click on the title bar's sound
// or full-screen button gives it back too (a key press there stays put, so Tab goes on from it).
document.querySelector('main').addEventListener('focus', toShip);
document.querySelectorAll('.topbar [data-ui="sound"], .topbar [data-ui="fullscreen"]').forEach((b) => b.addEventListener('click', (e) => { if (e.detail) toShip(); }));
// In full screen, Escape would leave it; where the browser allows, keep Escape for the game (it closes the terminal and
// pauses). Holding Escape, or the title-bar button, leaves.
UI.fullscreen.onChange((el) => {
  if (!navigator.keyboard || !navigator.keyboard.lock) return;
  try { if (el) navigator.keyboard.lock(['Escape']).catch(() => {}); else navigator.keyboard.unlock(); } catch (e) { /* not supported here */ }
});

function movePlayer(dt) {
  let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  PL.moving = false;
  if (GAME.state !== 'play' || GAME.repair) return;   // no walking during a repair or after the game ends
  const way = vx || vy ? null : walk.heading();   // no keys held: a tap's route
  if (way) { vx = way.x; vy = way.y; }
  if (!vx && !vy) return;
  if (Math.abs(vy) > .2 || (vy && !way)) bumpDoor(vy, way && walk.doors);
  const len = Math.hypot(vx, vy); vx /= len; vy /= len;
  const dist = way ? Math.min(way.dist, SETTINGS.SPEED * dt) : SETTINGS.SPEED * dt, n = Math.ceil(dist / 2), sx = vx * dist / n, sy = vy * dist / n;
  const x0 = PL.x, y0 = PL.y;
  for (let k = 0; k < n; k++) {
    if (sx) { if (free(PL.x + sx, PL.y)) PL.x += sx; else if (!sy) nudge('y', sx); }
    if (sy) { if (free(PL.x, PL.y + sy)) PL.y += sy; else if (!sx) nudge('x', sy); }
  }
  PL.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
  PL.moving = PL.x !== x0 || PL.y !== y0;
  if (PL.moving) PL.walk += dt * 13;   // step rate (short, quick steps)
  if (way) walk.moved(PL.moving, dt);
}
// Blocked head-on: if an opening is within 14 units to one side (a doorway), drift toward it.
function nudge(axis, d) {
  const m = Math.abs(d);
  for (let s = 2; s <= 14; s += 2) {
    for (const sg of [1, -1]) {
      const o = s * sg;
      const ok = axis === 'y' ? free(PL.x + d, PL.y + o) && free(PL.x, PL.y + sg * m)
        : free(PL.x + o, PL.y + d) && free(PL.x + sg * m, PL.y);
      if (ok) { if (axis === 'y') PL.y += sg * m; else PL.x += sg * m; return; }
    }
  }
}

/* ==== SECTION: Doors (state) ====
   Walking into a closed door (bumpDoor): from inside the room it always opens, free. From the corridor it opens
   only while the room's system is down, for that failure's cost, if the player has the credits; otherwise
   B.F. 9000 says why not, once until the player backs off (d.told). An opened door relocks once the player has been
   in the room and left it (or walked away without going in), and going back in while it's still broken costs the
   same again. d.dev marks doors held open by the test tools. */
function setDoor(d, open) { if (d.want !== open) sound.play(open ? 'open' : 'shut'); d.want = open; }
function bumpDoor(vy, only) {   // only: a tap's route pays only for the doors it goes through. Every frame a vertical key is held: looks 4 past the foot box, with the player 4 or more inside the door's edges
  const y = PL.y + Math.sign(vy) * (SETTINGS.FOOT_H + 4);
  const d = DOORS.find((q) => !q.want && PL.x > q.x1 + 4 && PL.x < q.x2 - 4 && y >= q.y1 - 2 && y <= q.y2 + 2);
  if (!d || (only && !only.has(d.room.id))) return;
  const inside = areaAt(PL.x, PL.y) === d.room.id;
  if (inside) { setDoor(d, true); d.visited = true; return; }
  const spot = { at: [d.x, d.mid + (d.side === 'n' ? 18 : -18)], below: d.side === 'n', now: true }, told = d.told > 0;
  d.told = 1.5;
  const S = SYS[d.room.id];
  if (isDown(d.room.id) && GAME.credits >= S.cost) {
    addCredits(-S.cost); sound.play('paid');
    setDoor(d, true); d.visited = false; d.told = 0;
    const speaks = ++GAME.doorsPaid % 2 === 1;   // he comments on every other payment, in the place of the amount (the HUD has it too)
    if (speaks) story.on('paid', { at: spot.at, below: spot.below });
    else toast(`${signed(-S.cost)} credits`, d.x, d.side === 's' ? d.y2 + 20 : d.y1 - 4, 'is-cost');
    announce(`Paid ${S.cost} credits. The ${d.room.name.toLowerCase()} door is open. ${GAME.credits} credits left.`);
    save.now();
  } else if (!told) {
    sound.play('denied');
    story.say('bf', isDown(d.room.id) ? story.line('poor', { cost: S.cost, have: String(GAME.credits).replace('-', '−') }) : story.line('working'), spot);
  }
}
function drawDoor(d) {
  const e = d.t * d.t * (3 - 2 * d.t), off = f1(e * 44);
  d.elL.setAttribute('transform', `translate(${-off} 0)`);
  d.elR.setAttribute('transform', `translate(${off} 0)`);
}
function updateDoors(dt) {
  const here = areaAt(PL.x, PL.y);
  DOORS.forEach((d) => {
    if (d.told > 0) d.told -= dt;
    if (d.want && !d.dev) {
      if (here === d.room.id) d.visited = true;
      else if (!playerInDoor(d) && (d.visited || Math.hypot(PL.x - d.x, PL.y - d.mid) > 90)) { setDoor(d, false); d.visited = false; }
    }
    if (!d.want && d.t > 0 && playerInDoor(d)) return;   // never close on the player
    d.open = d.want;
    const t0 = d.t;
    d.t = Math.max(0, Math.min(1, d.t + (d.open ? 1 : -1) * dt * SETTINGS.DOOR_SPEED));
    if (d.t !== t0) drawDoor(d);
  });
}

/* ==== SECTION: Game: clocks, failures and repairs ==== */
const SEED = params.has('seed') ? (parseInt(params.get('seed'), 10) || 0) : null;
// state: 'start' (the start screen) | 'intro' | 'play' | 'won' | 'lost'. paused: the pause card is up (see Pausing).
const GAME = { state: 'start', paused: false, t: 0, horizon: SETTINGS.HORIZON, next: 0, last: null, repair: null,
  credits: 0, answered: 0, right: 0, earned: 0, paid: 0, paidT: 0, repairs: 0, failures: 0, rand: Math.random, invincible: false, frozen: false, bonus: 0, bonusT: 0, warned: 999 };
const hyperLeft = () => Math.max(0, SETTINGS.HYPERDRIVE - GAME.t);
const anyDown = () => ROOMS.some((r) => isDown(r.id));
const announce = (msg) => (terminal.isOpen ? terminal : UI).announce(msg);
// A random stream: Math.random, or with ?seed one that repeats (n: a separate stream for each use)
function seeded(n) {
  if (SEED === null) return Math.random;
  const r = rng((((SEED + n * 7919) % 2147483646) + 2147483646) % 2147483646 + 1);
  if (n) for (let i = 0; i < 5; i++) r();   // the first numbers of neighboring seeds are close together
  return r;
}

function resetGame() {
  Object.assign(GAME, { state: 'play', paused: false, doorsPaid: 0, ticked: 99, t: 0, horizon: SETTINGS.HORIZON, next: 0, last: null, repair: null,
    credits: SETTINGS.CREDITS, answered: 0, right: 0, earned: 0, paid: 0, paidT: 0, repairs: 0, failures: 0, bonus: 0, bonusT: 0, warned: 999,
    rand: seeded(0) });
  ROOMS.forEach((r) => Object.assign(SYS[r.id], { state: 'ok', progress: 0, fail: -1, cost: 0 }));
  DOORS.forEach((d) => { Object.assign(d, { want: false, open: false, t: 0, visited: false, dev: false, told: 0 }); drawDoor(d); });
  Object.assign(PL, { x: SETTINGS.START.x, y: SETTINGS.START.y, dir: SETTINGS.START.dir, walk: 0, moving: false, working: false });
  repairRing(null); fxClear(); clearToasts(); story.clear(); ending.clear();
  if (terminal.isOpen) terminal.close();
  terminal.newGame(); save.begin();
  cover(null); setHalted();
  if (DEV) devReset();
}
// The screens over the ship: 'start', 'pause' or null for none. The ship behind one can't be reached or focused.
function cover(id) {
  ['start', 'pause'].forEach((k) => { $(k).hidden = k !== id; });
  stage.inert = !!id;
  document.querySelector('main').dataset.cover = id || '';
  chip();
  const live = GAME.state === 'play' || GAME.state === 'intro';
  $('introBar').hidden = GAME.state !== 'intro' || !!id;
  $('pauseBtn').hidden = !live;
  const label = GAME.paused ? 'Resume' : 'Pause';
  $('pauseBtn').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${GAME.paused ? '<path d="M7 4.5v15l12-7.5z"/>' : '<path d="M8 5v14M16 5v14"/>'}</svg>`;
  $('pauseBtn').setAttribute('aria-label', label); $('pauseBtn').title = label;
}
// The "Click the ship" reminder stays away while a screen, the intro's controls or the terminal is up
function chip() { stage.classList.toggle('no-chip', stage.inert || GAME.state === 'intro' || terminal.isOpen); }
function beginGame() { resetGame(); save.now(); toShip(); }   // straight into play
// The start screen's buttons: the intro plays first on this device's first game, or when asked for
const introSeen = () => UI.store.get('event-horizon.introSeen', false) || seenHere;
let seenHere = false;
function startGame(withIntro) {
  resetGame(); sound.play('start');
  if (withIntro || !introSeen()) { seenHere = true; UI.store.set('event-horizon.introSeen', true); GAME.state = 'intro'; cover(null); story.intro(() => { GAME.state = 'play'; cover(GAME.paused ? 'pause' : null); if (!GAME.paused) toShip(); }); }
  toShip();
}
function toStart(focus) {
  save.drop(); resetGame(); GAME.state = 'start'; cover('start');
  $('introBtn').hidden = !introSeen();
  if (focus) $('startH').focus({ preventScroll: true });
}
// During the intro every door stands open until B.F. 9000 shuts them
function introDoors(open) { DOORS.forEach((d) => { if (open) { d.t = 1; drawDoor(d); d.want = true; } else setDoor(d, false); d.dev = open; d.visited = false; }); }

/* ==== SECTION: Pausing ====
   The whole loop (clocks, walking, animations, sounds) stops while the game is halted:
     - paused: the title bar's button, Escape on the ship, or the tab hidden. A card covers the ship, and an open
       terminal closes until the player goes on, so pausing isn't a way to read a question for free.
     - something opens over the page (the ⓘ, a dialog): no card, and the game goes on by itself afterward.
   The terminal is part of play, so it doesn't count (APPSYCH_UI.pause.why()). */
let halted = false, reopen = false;
function setHalted() {
  const why = UI.pause.why().filter((w) => w !== 'dialog:terminal');
  if (why.includes('hidden')) pause(true);
  const was = halted;
  halted = GAME.paused || why.length > 0;
  if (halted === was) return;
  document.querySelector('main').classList.toggle('is-halted', halted);
  releaseKeys(); sound.hold(halted); ending.hold(halted);
  if (!halted && (GAME.state === 'play' || GAME.state === 'intro') && !terminal.isOpen) toShip();   // after the ⓘ closes, the keyboard goes back to the ship
}
function pause(on) {
  if (on === GAME.paused || (GAME.state !== 'play' && GAME.state !== 'intro')) return;
  if (on) save.now();
  GAME.paused = on;
  if (on) { reopen = terminal.isOpen; if (reopen) terminal.close(); }
  cover(on ? 'pause' : null);
  setHalted();
  if (on) { $('resume').focus({ preventScroll: true }); announce('Paused.'); }
  else { toShip(); if (reopen) { reopen = false; useTerminal(); } }
}

// Credits earned (n above 0) or spent and lost (below 0; the balance can go negative). The HUD shows the change briefly.
// earned: every credit gained, for the end screen.
const signed = (n) => (n < 0 ? '−' : '+') + Math.abs(n);
function addCredits(n) { GAME.credits += n; if (n > 0) GAME.earned += n; GAME.paid = n; GAME.paidT = 2.5; }
// Failure number n (index into SETTINGS.FAILURES) breaks a random working system other than the last one
function scheduledFailure() {
  const n = GAME.next++, working = ROOMS.filter((r) => !isDown(r.id));
  if (!working.length) return;                              // all four are down: this failure is skipped
  const fresh = working.filter((r) => r.id !== GAME.last), pool = fresh.length ? fresh : working;
  failSystem(pool[Math.floor(GAME.rand() * pool.length)].id, n, SETTINGS.FAILURES[n][1]);
}
function failSystem(id, n, cost) {
  const S = SYS[id];
  if (GAME.repair && GAME.repair.r.id === id) { GAME.repair = null; PL.working = false; repairRing(null); }
  Object.assign(S, { state: 'broken', progress: 0, fail: n, cost });
  GAME.last = id; GAME.failures++;
  announce(`Alert: ${S.room.name} failure. The event horizon clock is draining.`);
  sound.play('failure');
  save.now();
  story.on('failure', { room: S.room.name, cost, first: GAME.failures === 1 });
}
// The room whose machine the player is standing next to (feet to the machine's hit shapes, inside that room only), or null.
// Every machine can be reached from all four sides.
function machineNear() {
  const r = ROOMS.find((q) => q.id === areaAt(PL.x, PL.y));
  return r && Math.min(...r.hit.map((s) => distToShape(PL.x, PL.y, s))) <= SETTINGS.REACH ? r : null;
}
const terminalNear = () => areaAt(PL.x, PL.y) === 'cc' && distToShape(PL.x, PL.y, TERMINAL) <= SETTINGS.REACH;
function useTerminal() {
  releaseKeys();
  Object.assign(PL, { moving: false, working: true, dir: PL.x < TERMINAL.r[0] ? 'right' : PL.x > TERMINAL.r[2] ? 'left' : PL.y < TERMINAL.r[1] ? 'down' : 'up' });
  terminal.open(); chip();
}
function terminalClosed() {   // focus is back on the ship
  if (!GAME.repair) PL.working = false;
  chip();
  if (GAME.paused) $('resume').focus({ preventScroll: true });
}
function interact() {   // Space or Enter
  if (GAME.state === 'intro') return story.advance();
  if (ending.playing) return ending.skip();
  if (GAME.state !== 'play' || GAME.repair) return;
  if (terminalNear()) return useTerminal();
  const r = machineNear();
  if (r && SYS[r.id].state === 'broken') startRepair(r);
}
function startRepair(r) {
  GAME.repair = { r, t: 0, sparkT: 0 };
  Object.assign(SYS[r.id], { state: 'repairing', progress: 0 });
  PL.working = true; PL.moving = false;
  const dx = r.ring[0] - PL.x, dy = r.ring[1] - PL.y;   // turn to face the machine
  PL.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  announce(`Repairing the ${r.machine.toLowerCase()}.`);
  sound.play('repair');
}
function tickRepair(dt) {
  const R = GAME.repair, r = R.r, S = SYS[r.id];
  R.t += dt; S.progress = Math.min(1, R.t / SETTINGS.REPAIR_TIME);
  repairRing(r, S.progress);
  // sparks fly from the machine's edge toward the player's tools
  if (!REDUCE && (R.sparkT -= dt) <= 0) {
    R.sparkT = .08;
    const a = Math.atan2(PL.y - 20 - r.ring[1], PL.x - r.ring[0]);
    sparks(r.ring[0] + Math.cos(a) * (r.ring[2] - 6), r.ring[1] + Math.sin(a) * (r.ring[2] - 6), 3, [C.cyanpale, C.cyan], a, 2.2, 200);
  }
  if (S.progress >= 1) finishRepair();
}
function finishRepair() {
  const r = GAME.repair.r, S = SYS[r.id], [x, y, rad] = r.ring, tint = C[r.tint];
  Object.assign(S, { state: 'ok', progress: 0, fail: -1, cost: 0 });
  GAME.repair = null; PL.working = false; repairRing(null);
  const before = GAME.horizon;
  GAME.horizon = Math.min(SETTINGS.HORIZON, GAME.horizon + SETTINGS.REPAIR_BONUS);
  GAME.repairs++;
  GAME.bonus = Math.round(GAME.horizon - before); GAME.bonusT = 2.5;
  GAME.warned = GAME.horizon > 60 ? 999 : GAME.horizon > 30 ? 60 : GAME.warned;   // re-arm the spoken warnings
  if (!REDUCE) {
    burstRing(x, y, rad, tint);
    for (let i = 0; i < 4; i++) sparks(x, y, 5, [tint, C.white], i * Math.PI / 2, 1.6, 40);
  }
  toast([UI.glyph('check'), ' ' + r.fixed], x, y - rad - 10);
  sound.play('fixed');
  save.now();
  story.on('repaired', { count: GAME.repairs });
  announce(`${r.fixed}. ${r.name} is back online.` + (GAME.bonus ? ` Event horizon plus ${GAME.bonus} seconds.` : ''));
}
function tickGame(dt) {
  if (GAME.state !== 'play') return;
  if (!GAME.frozen) {
    GAME.t += dt;
    const F = SETTINGS.FAILURES;
    while (GAME.next < F.length && GAME.t >= F[GAME.next][0]) scheduledFailure();
    // A repair holds the horizon clock, even with other systems down, so a repair started in time always counts.
    // Mission time runs on: the hyperdrive keeps charging and failures keep coming.
    if (anyDown() && !GAME.repair && !GAME.invincible) GAME.horizon = Math.max(0, GAME.horizon - SETTINGS.DRAIN * dt);
  }
  if (GAME.repair) tickRepair(dt);
  if (GAME.bonusT > 0) GAME.bonusT -= dt;
  if (GAME.paidT > 0) GAME.paidT -= dt;
  terminal.tick(dt); save.tick(dt);
  // the crew call out the horizon clock at 1:00 and 0:30; its last ten seconds tick
  [60, 30].forEach((sec) => { if (GAME.horizon <= sec && GAME.warned > sec) { GAME.warned = sec; sound.play('warn'); story.on(sec === 60 ? 'minute' : 'low'); } });
  const s10 = Math.ceil(GAME.horizon);
  if (s10 <= 10 && s10 > 0 && s10 !== GAME.ticked && anyDown() && !GAME.repair) sound.play('tick');
  GAME.ticked = s10;
  if (hyperLeft() <= 0) endGame('won');
  else if (GAME.horizon <= 0) endGame('lost');
}
// Win or lose: freeze the clocks, cancel a repair in progress and hand over to the ending (ending.js)
function endGame(result) {
  if (GAME.state !== 'play') return;
  GAME.state = result; save.drop();
  if (GAME.repair) { Object.assign(SYS[GAME.repair.r.id], { state: 'broken', progress: 0 }); GAME.repair = null; PL.working = false; repairRing(null); }
  releaseKeys(); story.clear(); sound.play(result);
  cover(null);
  if (terminal.isOpen) terminal.close();
  announce(result === 'won' ? 'Hyperdrive engaged. The ship escaped.' : 'The ship crossed the event horizon.');
  ending.play(result);
}

/* ==== SECTION: Fit the ship to the stage ==== */
const VIEW = { x: 0, y: 0, s: 1 };   // ship units → stage pixels, for the HTML overlay
function fit() {
  const w = stage.clientWidth, h = stage.clientHeight;   // the viewBox gets exactly this shape, so nothing is letterboxed
  if (!w || !h) return;
  // the ship is a little smaller than the stage and sits right of center, which leaves sky for the black hole;
  // on a small screen it keeps its full size
  const small = w <= 600 || h <= 400, s = Math.min(w / BOX.w, h / BOX.h) * (small ? 1 : SETTINGS.SHIP_SIZE), vw = w / s, vh = h / s;
  const vb = [BOX.x - (vw - BOX.w) * (small ? .5 : .7), BOX.y + BOX.h / 2 - vh / 2, vw, vh].map(f1);
  ALL_SVGS.forEach((el) => el.setAttribute('viewBox', vb.join(' ')));
  Object.assign(VIEW, { x: vb[0], y: vb[1], s: w / vb[2] });
  holeFit();
  placeToasts(); placePrices(); story.place();
}
const toStage = (x, y) => [(x - VIEW.x) * VIEW.s, (y - VIEW.y) * VIEW.s];

/* ==== SECTION: HUD and on-screen text ====
   The HUD (#hud) is HTML above the stage. Text that sits on the ship (the "Space Repair" prompt, the price on a
   broken room's door, the "✓ Thruster recalibrated" toasts, the speech bubbles of story.js) is HTML too, in the #ui overlay, so it stays readable at any size;
   it's placed with toStage() and uses the site tokens. The overlay is hidden from screen readers (aria-hidden):
   what it says goes through announce() too. */
const ICONS = {
  engine: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2.4"/><path d="M8 0.8V3M8 13V15.2M0.8 8H3M13 8H15.2"/>',
  life: '<path d="M2.5 13.5C2.5 6.5 6.5 2.5 13.5 2.5C13.5 9.5 9.5 13.5 2.5 13.5Z"/><path d="M2.5 13.5L9 7"/>',
  reactor: '<ellipse cx="8" cy="8" rx="6.8" ry="2.6"/><ellipse cx="8" cy="8" rx="6.8" ry="2.6" transform="rotate(60 8 8)"/>' +
    '<ellipse cx="8" cy="8" rx="6.8" ry="2.6" transform="rotate(-60 8 8)"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/>',
  shield: '<path d="M8 1.5L14 3.8V8C14 11.4 11.4 13.7 8 14.6C4.6 13.7 2 11.4 2 8V3.8Z"/>',
  credit: '<circle cx="8" cy="8" r="6.4"/><path d="M10.6 5.8A3.4 3.4 0 1 0 10.6 10.2"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.4"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0V7"/>',
  ok: '<path d="M3 8.5L6.5 12L13 4.5"/>',
  broken: '<path d="M8 1.8L15 14.2H1Z"/><path d="M8 6.2V9.8"/><circle cx="8" cy="12" r=".5"/>',
  repairing: '<path d="M10.6 1.8a3.6 3.6 0 0 0-3.4 4.8L1.9 11.9a1.4 1.4 0 0 0 2 2L9.2 8.6a3.6 3.6 0 0 0 4.8-3.4L12 7.2L9 4.2Z"/>'
};
const icon = (name, cls) => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
const STATE_WORD = { ok: 'OK', broken: 'Failure', repairing: 'Repairing' };
const HUD = { shown: {} };
function hudInit() {
  $('hudSys').innerHTML = ROOMS.map((r) => `<li class="eh-sys" data-state="ok" id="hud-${r.id}">${icon(r.id, 'eh-ico')}` +
    `<span class="eh-sys-txt"><span class="eh-sys-name">${r.hud}</span><strong class="eh-sys-st"></strong></span></li>`).join('');
  HUD.hyper = $('hudHyperT'); HUD.bar = $('hudHyperBar'); HUD.horizon = $('hudHorizon');
  HUD.credits = $('hudCredits'); HUD.creditsT = $('hudCreditsT'); HUD.creditsS = $('hudCreditsS');
  HUD.horizonT = $('hudHorizonT'); HUD.horizonS = $('hudHorizonS');
  HUD.sys = ROOMS.map((r) => { const li = $('hud-' + r.id); return { id: r.id, li, st: li.querySelector('.eh-sys-st') }; });
}
function hudSet(key, el, value, how) {   // touch the DOM only when a value changes
  if (HUD.shown[key] === value) return;
  HUD.shown[key] = value; how(el, value);
}
function hudTick() {
  const text = (el, v) => { el.textContent = v; };
  hudSet('hyper', HUD.hyper, mmss(hyperLeft()), text);
  hudSet('bar', HUD.bar, f1(100 * GAME.t / SETTINGS.HYPERDRIVE), (el, v) => { el.style.width = Math.min(100, v) + '%'; });
  hudSet('horizonT', HUD.horizonT, mmss(GAME.horizon), text);
  hudSet('credits', HUD.creditsT, String(GAME.credits).replace('-', '−'), text);
  const change = GAME.paidT > 0 && GAME.paid ? GAME.paid : 0;
  hudSet('creditsS', HUD.creditsS, change ? signed(change) : '', text);
  hudSet('creditsM', HUD.credits, change > 0 ? 'up' : change < 0 ? 'down' : '', (el, v) => { el.dataset.mode = v; });
  const drain = GAME.state === 'play' && anyDown() && !GAME.invincible && !GAME.frozen;
  const mode = GAME.state === 'lost' ? 'crossed' : drain && GAME.repair ? 'held' : GAME.bonusT > 0 && GAME.bonus ? 'bonus' : drain ? 'drain' : 'stable';
  hudSet('horizonM', HUD.horizon, mode + (GAME.horizon <= 30 ? ' low' : ''), (el, v) => {
    el.dataset.mode = v.split(' ')[0]; el.classList.toggle('is-low', v.endsWith('low'));
  });
  const word = { bonus: `+${GAME.bonus} s`, drain: 'Draining', held: 'On hold', crossed: 'Crossed', stable: GAME.state === 'won' ? 'Escaped' : 'Stable' };
  hudSet('horizonS', HUD.horizonS, word[mode], text);
  HUD.sys.forEach((h) => hudSet('sys-' + h.id, h, SYS[h.id].state, (o, st) => {
    o.li.dataset.state = st;
    o.st.innerHTML = icon(st, 'eh-ico-s') + STATE_WORD[st];
  }));
  if (terminal.isOpen) terminal.status({ hyper: mmss(hyperLeft()), horizon: mmss(GAME.horizon), mode, low: GAME.horizon <= 30, word: word[mode], credits: HUD.shown.credits,
    change: HUD.shown.creditsS, changeMode: HUD.shown.creditsM, down: ROOMS.filter((r) => isDown(r.id)).map((r) => ({ name: r.name, cost: SYS[r.id].cost })) });
}

// The prompt above the player when Space would do something: "Space Repair" by a broken machine, "Space Use terminal"
const ui = $('ui'), promptEl = $('prompt');
let promptAt = '', promptFor = null;
// The price on each broken room's closed door; filled in when the player can pay it
const prices = DOORS.map((d) => { const el = add(ui, '<div class="eh-price" hidden></div>'); return { d, el, shown: '' }; });
function placePrices() {
  prices.forEach((p) => { const [x, y] = toStage(p.d.x, p.d.mid); p.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; });
}
function priceTick() {
  prices.forEach((p) => {
    const S = SYS[p.d.room.id], can = GAME.credits >= S.cost, v = GAME.state !== 'play' || S.state !== 'broken' || p.d.want ? '' : S.cost + (can ? ' ok' : ' no');
    if (v === p.shown) return;
    p.shown = v; p.el.hidden = !v;
    if (v) { p.el.dataset.can = can; p.el.innerHTML = icon(can ? 'credit' : 'lock', 'eh-ico-s') + S.cost; }
  });
}
function uiTick() {
  priceTick();
  const on = GAME.state === 'play' && !GAME.repair && !terminal.isOpen, m = on ? machineNear() : null;
  const use = on && terminalNear() ? TERMINAL : m && SYS[m.id].state === 'broken' ? m : null, show = !!use;
  if (show !== !promptEl.hidden) promptEl.hidden = !show;
  if (use && promptFor !== use) {
    const term = use === TERMINAL;
    $('promptDo').textContent = term ? 'Use terminal' : 'Repair'; $('promptKey').textContent = touch ? 'Tap' : 'Space';
    if (!(GAME.t - use.said < 8)) announce(term ? 'Press Space to use the main terminal.' : `Press Space to repair the ${use.machine.toLowerCase()}.`);
    use.said = GAME.t;
  }
  promptFor = use;
  if (!show) return;
  const [x, y] = toStage(PL.x, PL.y - 50), at = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  if (at !== promptAt) { promptAt = at; promptEl.style.transform = at; }
}
// Toasts: a short line that rises and fades over a spot on the ship (3 s)
const toasts = [];
function toast(text, x, y, look) {
  const el = document.createElement('div');
  el.className = 'eh-toast' + (look ? ' ' + look : '');
  el.innerHTML = '<span></span>';
  el.firstChild.append(...[].concat(text));   // text, or a list of text and elements
  ui.appendChild(el);
  const t = { el, x, y };
  toasts.push(t); placeToasts();
  el.firstChild.addEventListener('animationend', () => { el.remove(); toasts.splice(toasts.indexOf(t), 1); });
}
function placeToasts() {
  toasts.forEach((t) => { const [x, y] = toStage(t.x, t.y); t.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; });
}
function clearToasts() { toasts.splice(0).forEach((t) => t.el.remove()); }

/* ==== SECTION: Parts ====
   What the other files share (the header lists them). Values that change are read through GAME, SYS and PL. */
const E = { UI, SETTINGS, GAME, SYS, ROOMS, PL, REDUCE, DEV, SEED, $, rng, stage, ui, toStage, announce, icon, signed, addCredits, seeded, terminalClosed, resetGame, DOORS, TERMINAL, CELL, GW, GH, areaAt, distToShape, canStand: (x, y) => free(x, y, true), markGoal, interact, drawDoor, free, hole, saveNow: () => save.now(), mmss, hyperLeft, holePlace, beginGame, toStart,
  shipCenter: () => toStage(BOX.x + BOX.w / 2, BOX.y + BOX.h / 2),
  introDoors, sound: (name) => sound.play(name),
  speakerAt: (who) => {
    if (CREW[who]) return CREW[who].head;
    const a = areaAt(PL.x, PL.y).replace('door-', ''); return EYES[a] || EYES.corridor;
  } };
const walk = E.walk = window.APPSYCH_EVENT_HORIZON.walk(E);
const sound = window.APPSYCH_EVENT_HORIZON.sound(E);
const story = E.story = window.APPSYCH_EVENT_HORIZON.story(E);
const terminal = E.terminal = window.APPSYCH_EVENT_HORIZON.terminal(E);
const ending = window.APPSYCH_EVENT_HORIZON.ending(E);
const save = window.APPSYCH_EVENT_HORIZON.save(E);

/* ==== SECTION: Test tools (?dev) ==== */
let devGridOn = false;
function devGrid() {
  const g = ref('devgrid');
  g.textContent = '';
  if (!devGridOn) return;
  let a = '', b = '';
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      const i = gy * GW + gx, x = gx * CELL + .6, y = gy * CELL + .6, c = `M${x} ${y}h${CELL - 1.2}v${CELL - 1.2}h${-(CELL - 1.2)}z`;
      if (grid[i]) a += c; else if (doorOf[i] >= 0) b += c;
    }
  }
  add(g, `<path d="${a}" fill="${C.devfloor}" opacity=".3"/><path id="eh-dev-doors" d="${b}" fill="${C.devdoor}" opacity=".35"/>
    <rect id="eh-dev-foot" width="${SETTINGS.FOOT_W * 2}" height="${SETTINGS.FOOT_H * 2}" fill="none" stroke="${C.devdoor}" stroke-width="1.5"/>`);
}
function devInit() {
  $('dev').hidden = false;
  const go = $('devGo');
  const spots = [['', 'Choose a spot…'], ['start', 'Start (command center)'], ...ROOMS.map((r) => [r.id, r.name]), ['corridor', 'Corridor (rear)']];
  go.innerHTML = spots.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  const SPOT_XY = { start: [SETTINGS.START.x, SETTINGS.START.y], engine: [485, 396], life: [855, 380], reactor: [485, 650], shield: [855, 650], corridor: [320, 530] };
  go.addEventListener('change', () => {
    const p = SPOT_XY[go.value];
    if (p) { PL.x = p[0]; PL.y = p[1]; }
    go.value = ''; stage.focus({ preventScroll: true });
  });
  $('devGrid').addEventListener('change', (e) => { devGridOn = e.target.checked; devGrid(); });
  $('devDoors').addEventListener('click', (e) => {
    const open = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', open);
    e.currentTarget.textContent = open ? 'Close all doors' : 'Open all doors';
    DOORS.forEach((d) => { setDoor(d, open); d.dev = open; d.visited = false; });
  });
  // Failures and clocks
  const brk = $('devBreak');
  brk.innerHTML = '<option value="">Choose a system…</option>' + ROOMS.map((r) => `<option value="${r.id}">${r.hud}</option>`).join('');
  brk.addEventListener('change', () => {
    if (brk.value && GAME.state === 'play' && SYS[brk.value].state !== 'broken') failSystem(brk.value, -1, 5);
    brk.value = ''; stage.focus({ preventScroll: true });
  });
  $('devRepair').addEventListener('click', () => {
    if (GAME.repair) { GAME.repair = null; PL.working = false; repairRing(null); }
    ROOMS.forEach((r) => Object.assign(SYS[r.id], { state: 'ok', progress: 0, fail: -1, cost: 0 }));
  });
  $('devNext').addEventListener('click', () => {
    const f = SETTINGS.FAILURES[GAME.next];
    if (f && GAME.state === 'play') GAME.t = Math.max(GAME.t, f[0]);
  });
  $('devCredits').addEventListener('click', () => addCredits(50));
  $('devHyper').addEventListener('change', (e) => devSetHyper(+e.target.value));
  $('devHorizon').addEventListener('change', (e) => { GAME.horizon = Math.max(0, Math.min(SETTINGS.HORIZON, +e.target.value || 0)); });
  $('devInvincible').addEventListener('change', (e) => { GAME.invincible = e.target.checked; });
  $('devFreeze').addEventListener('change', (e) => { GAME.frozen = e.target.checked; });
  devPerfInit();
}
// Set the hyperdrive clock (s left). Failures scheduled before the new mission time are skipped, later ones still come.
function devSetHyper(left) {
  GAME.t = Math.max(0, Math.min(SETTINGS.HYPERDRIVE, SETTINGS.HYPERDRIVE - (left || 0)));
  GAME.next = SETTINGS.FAILURES.findIndex((f) => f[0] > GAME.t);
  if (GAME.next < 0) GAME.next = SETTINGS.FAILURES.length;
}
function devReset() {   // after Play again: the test tools' toggles start over too (except invincible and freeze)
  const b = $('devDoors');
  b.setAttribute('aria-pressed', 'false'); b.textContent = 'Open all doors';
  PERF.worst = null; $('devWorst').setAttribute('aria-pressed', 'false');
  GAME.invincible = $('devInvincible').checked; GAME.frozen = $('devFreeze').checked;
}
let devLast = '', devLastG = '';
function devTick() {
  const s = `x ${Math.round(PL.x)}, y ${Math.round(PL.y)} · ${areaAt(PL.x, PL.y) || '—'}`;
  if (s !== devLast) { $('devPos').textContent = s; devLast = s; }
  const f = SETTINGS.FAILURES[GAME.next];
  const g = `mission ${mmss(GAME.t)} · next failure ${f ? `#${GAME.next + 1} at ${mmss(f[0])}` : 'none'} · ` +
    `failures ${GAME.failures} · repairs ${GAME.repairs} · ${GAME.state}`;
  if (g !== devLastG) { $('devGame').textContent = g; devLastG = g; }
  const foot = ref('dev-foot');
  if (foot) { foot.setAttribute('x', f1(PL.x - SETTINGS.FOOT_W)); foot.setAttribute('y', f1(PL.y - SETTINGS.FOOT_H)); }
}

/* ==== SECTION: Performance readout (?dev) ====
   Numbers over the last PERF.SPAN seconds, refreshed twice a second:
     frames     frames a second, beside the screen's own rate (worked out from the shortest frames seen)
     slowest    the longest frame: a single stutter shows here when the average hides it
     late       frames that took over 1.5 times the screen's own, so the screen showed the same picture twice
     work       the script's time per frame, average and worst; a 60 Hz screen allows 16.7 ms for everything.
                The browser's own painting isn't included (a page can't measure it); it shows only as late frames.
     black hole its share of that work, and how often it's drawn
   "Slower computer" makes the script take 4 or 6 times as long, by waiting. It doesn't slow the graphics card. */
const PERF = { SPAN: 5, frames: [], shortest: Infinity, hole: 0, draws: 0, slow: 1, shown: 0, from: 0, worst: null };
function devPerfInit() {
  const worst = $('devWorst');
  worst.addEventListener('click', () => {   // everything broken, the clock draining, the black hole growing and shrinking near full size
    const on = !PERF.worst;
    if (GAME.state !== 'play') beginGame();
    worst.setAttribute('aria-pressed', on);
    PERF.worst = on ? { t: GAME.t } : null;   // held where it is, so the game doesn't end (see devPerf)
    GAME.horizon = on ? 30 : SETTINGS.HORIZON;
    if (on) ROOMS.forEach((r) => { if (SYS[r.id].state === 'ok') failSystem(r.id, -1, 5); });
    else $('devRepair').click();
    devPerfClear(); stage.focus({ preventScroll: true });
  });
  $('devHole').addEventListener('change', (e) => { hole.off = !e.target.checked; HOLE_CANVAS.style.display = hole.off ? 'none' : ''; devPerfClear(); });
  $('devSlow').addEventListener('change', (e) => { PERF.slow = +e.target.value; devPerfClear(); stage.focus({ preventScroll: true }); });
}
function devPerfClear() { Object.assign(PERF, { frames: [], hole: 0, draws: 0, from: performance.now(), shown: performance.now() }); }
// Called at the end of each frame: now and ms are the frame's time and length, began is when its script started
function devPerf(now, ms, began) {
  let work = performance.now() - began;
  if (PERF.slow > 1) { const until = began + work * PERF.slow; while (performance.now() < until); work = performance.now() - began; }
  if (PERF.worst) { GAME.t = PERF.worst.t; GAME.horizon = 16 + 14 * Math.cos(now / 3000); }
  if (ms > 1000) return devPerfClear();   // the tab was hidden
  const F = PERF.frames;
  F.push({ now, ms, work });
  while (F.length && now - F[0].now > PERF.SPAN * 1000) F.shift();
  if (now - PERF.shown < 500 || F.length < 20) return;
  PERF.shown = now;
  const times = F.map((f) => f.ms).sort((a, b) => a - b), sum = (k) => F.reduce((n, f) => n + f[k], 0);
  PERF.shortest = Math.min(PERF.shortest, times[Math.floor(times.length * .2)]);
  const rate = [60, 75, 90, 100, 120, 144, 165, 240].reduce((a, b) => (Math.abs(b - 1000 / PERF.shortest) < Math.abs(a - 1000 / PERF.shortest) ? b : a));
  const late = F.filter((f) => f.ms > 1500 / rate).length, secs = (now - PERF.from) / 1000;
  const set = (id, text) => { $(id).textContent = text; };
  set('perfFps', `${Math.round(F.length * 1000 / sum('ms'))} of ${rate}`);
  set('perfSlow', `${Math.round(times[times.length - 1])} ms`);
  set('perfLate', `${late} of ${F.length}`);
  set('perfWork', `${(sum('work') / F.length).toFixed(1)} ms, worst ${Math.max(...F.map((f) => f.work)).toFixed(1)}`);
  set('perfHole', hole.off ? 'off' : PERF.draws ? `${(PERF.hole / PERF.draws).toFixed(1)} ms, ${Math.round(PERF.draws / secs)} a second` : 'still');
  if (secs > PERF.SPAN) Object.assign(PERF, { hole: 0, draws: 0, from: now });
}

/* ==== SECTION: Build and run ==== */
function build() {
  drawDefs();
  drawSpace(layer('space', SVG_BG));
  drawBlackHole();
  layer('sky', SVG_SKY);   // the engine plumes
  // the hull's outer layers, then the side engines, then the hull's inner layers, then the main engine
  const gHullLow = layer('hull'), gUnder = layer('engines-under'), gHullHigh = layer('hull-inner');
  drawHull(gHullLow, gHullHigh);
  drawEngines(gUnder, layer('engines'), SVG_SKY.firstChild);
  drawFloors(layer('walls'), layer('floors'));
  const gs = layer('props'), gAlarmUnder = layer('alarm-under', SVG_FRONT), gd = layer('machines', SVG_FRONT);
  drawCorridor(gs, gd);
  drawEngineRoom(gs, gd); drawLifeSupport(gs, gd); drawReactor(gs, gd); drawShieldBay(gs, gd); drawCommand(gs, gd); drawCrew(gd);
  drawDoors(layer('doors', SVG_FRONT));
  drawAlarms(gAlarmUnder, layer('alarm-over', SVG_FRONT));
  layer('devgrid', SVG_FRONT);
  drawGoal(layer('goal', SVG_FRONT));
  drawPlayer(layer('actors', SVG_FRONT));
  fxInit(layer('fx', SVG_FRONT));
  const eyes = [...SVG_FRONT.querySelectorAll('.eh-bfeye')];
  ANIM.push((t) => eyes.forEach((e, i) => e.setAttribute('r', f1(story.speaker === 'bf' && !REDUCE ? 4.4 + .8 * Math.sin(t * 13) : 3 + .6 * Math.sin(t * 2 + i)))));
  buildGrid();
  hudInit();
}

build();
fit();
new ResizeObserver(fit).observe(stage);
if (DEV) devInit();
// A saved game comes back behind the pause card; otherwise the start screen. Also on a course change: the old course's
// game is kept, and the new course's own comes back.
function open() {
  if (!save.load()) return toStart();
  pause(true);
}
open();
let course = UI.course.get();
UI.course.onChange((id) => {
  save.now(course); course = id;
  if (terminal.isOpen) terminal.close();
  GAME.state = 'start'; GAME.paused = false;   // so the old game isn't saved over the new course's
  open();
});
window.addEventListener('pagehide', () => save.now());
if (params.has('sim')) {   // loaded only when asked for
  const f = document.createElement('script');
  f.src = 'sim.js'; f.onload = () => window.APPSYCH_EVENT_HORIZON.sim(E);
  document.head.append(f);
}
$('startBtn').addEventListener('click', () => startGame());
$('introBtn').addEventListener('click', () => startGame(true));
$('skipIntro').addEventListener('click', () => story.skip());
$('pauseBtn').addEventListener('click', () => pause(!GAME.paused));
$('resume').addEventListener('click', () => pause(false));
$('pause').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pause(false); } });   // stopped here, or the ship's own Escape would pause again
$('startOver').addEventListener('click', () => UI.confirm({ title: 'Start over?', text: 'This game’s credits, repairs and answers will be lost.', ok: 'Start over', onAnswer: (yes) => { if (yes) toStart(true); } }));
UI.pause.onChange(setHalted);

// Main loop: the player moves every frame; idle machine animations run at about 30 fps to save painting.
// Walking uses a step capped at 50 ms; the clocks use real time capped at 250 ms (a hidden tab pauses the game).
let last = performance.now(), T = 0, animDt = 0, frameNo = 0;
function step(dt, clock) {
  movePlayer(dt);
  posePlayer(T);
  updateDoors(dt);
  tickGame(clock); ending.tick(clock);
  if (GAME.state === 'play' || GAME.state === 'intro') story.tick(clock);
  hudTick();
  uiTick();
}
function frame(now) {
  const began = DEV ? performance.now() : 0;
  const raw = (now - last) / 1000, dt = Math.min(.05, raw);
  last = now;
  if (halted) return void requestAnimationFrame(frame);
  T += dt; animDt += dt;
  step(dt, Math.min(.25, raw));
  if (++frameNo % 2 === 0 || animDt > .05) {
    for (let i = 0; i < ANIM.length; i++) ANIM[i](T, animDt);
    animDt = 0;
  }
  if (DEV) { devTick(); devPerf(now, raw * 1000, began); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks for automated checks, only with ?dev
if (DEV) {
  window.__eh = { PL, DOORS, keys, setDoor, free, areaAt, posePlayer, SETTINGS, ANIM,
    GAME, SYS, ROOMS, FX, failSystem, startRepair, interact, machineNear, resetGame, endGame, devSetHyper, toStage, hole, PERF, addCredits, story, terminal, ending, save, walk, sound, beginGame, startGame, toStart, pause, step: (dt) => step(dt, dt), get halted() { return halted; } };
}
})();
