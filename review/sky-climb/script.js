// Sky Climb — a platformer quiz: climb 500 ft of floating islands and answer a question at each lantern ledge.
// Questions: ../../shared/data/questions.js (through APPSYCH_TOPICS.questions()); topic groups:
// ../../shared/data/topics.js; topic dialog: ../../shared/topic-picker.js (it keeps the chosen course's
// questions); title bar, full screen, modals and announcements: ../../shared/ui.js.
// URL options: ?groups=memory,thinking, ?ced=2.3,2.4 (AP only) and ?all (topics, written by the picker);
// platforming difficulty: ?platforming=hard (Normal is the default and isn't written);
// test options: ?dev (test tools; also lists every course in the course menu), ?seed=7 (repeat a layout).
//
// The game runs only while the scene has focus and no dialog is open, so a dialog (a question, the
// results, "Start a new climb?", the topic picker) pauses it. A course change re-deals the questions
// not answered yet, like a topic change; answered ones stay.
//
// Saving (Saved climbs, before Questions): each platforming difficulty keeps its own climb on the device, saved at every
// lantern, answer, hint and the summit, and reopened at the last lantern. Nothing is saved or restored under ?seed, so a
// seeded run repeats. Finished results (../../shared/results.js): a climb is recorded once, when the chest is reached.
//
// Question rule: the climb is split into ten 50 ft bands, each starting with a lantern ledge (5, 50, 100 … 450 ft).
// Q_AT (Setup) says how many questions (0–3) each lantern asks, plus the summit, at most Q_MAX in all. The first
// time the hero lands on a platform in a band, that lantern's questions are asked one after another in one dialog
// (once, even if the hero falls and comes back); the lantern lights when all of them are answered. A lantern with
// 0 lights at once, with no dialog. The summit's questions unlock the treasure (with 0, the chest opens on landing).
// Nothing assumes one question per band or a fixed total: everything reads the stops built from the layout.
// ?dev's layout row tries other layouts (not saved, not in the address); the default stays Q_AT. Its difficulty
// row does the same for the islands (CONFIG.LEVELS).
(function () {
"use strict";

/* ==== SECTION: Setup ==== */
const W = 512, H = 320;                 // scene size in world pixels (drawn 1:1, then scaled up)
const PPF = 16;                         // pixels per foot
const TOP_FT = 500, BAND_FT = 50, NQ = 10;  // NQ: bands, and so lantern ledges (not questions)
// Questions at each lantern ledge (5, 50, 100 … 450 ft), then the summit: 0–3 each, at most Q_MAX in all.
// ?dev's layout row tries others.
const Q_AT = [0, 0, 3, 0, 0, 3, 0, 0, 3, 0, 3], Q_MAX = 12, Q_PER_MAX = 3, SUMMIT = NQ;
const GROUND = 48, TOPY = GROUND + TOP_FT * PPF;
const EDGE = 16;                        // the hero stops this far from the left and right edges
const UP = 3;                           // rows of grass blades drawn above a platform's surface
const CAM_MAX = TOPY - Math.round(.36 * H);   // highest camera position (world y at the bottom of the screen)
const SKY_P = 1 / 3;                    // the sky scrolls at a third of the climb, so one screen spans 60 ft of sunset
const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const DEV = params.has('dev') || document.documentElement.hasAttribute('data-dev');
const UI = window.APPSYCH_UI;

/* ==== SECTION: CONFIG (physics and difficulty) ==== */
const CONFIG = {
  STEP: 1 / 120,
  RUN: 184, WALK: 84,                   // px/s
  ACC_G: 3400, FRIC_G: 4200,            // ground: full speed in ~0.05 s, stop in ~0.04 s
  ACC_A: 2800, DRAG_A: 2000, TURN: 1.6, // air: nearly as responsive, so landings can be corrected
  JUMP: 700, G_UP: 2000, G_DOWN: 2900,  // full jump is about 124 px (7.7 ft)
  APEX_V: 90, APEX_G: .55,              // lighter gravity near the top of a held jump
  CUT: .4,                              // releasing jump early keeps this much upward speed
  MAXFALL: 780,
  COYOTE: .09, BUFFER: .12,             // s: walking off an edge he keeps his height this long and can still jump; an early press waits this long
  BOXW: 4, BOXH: 34,                    // his middle can be half of BOXW past an edge: his boots are about 15 px across, so one
                                        // stays on the island. BOXH is only drawn by the ?dev hitbox view
  RISE_CAP: .87,                        // no rise is more than this share of a full jump
  // Platforming difficulty: the player's setting (UI, useLevel), Normal unless chosen. It changes only the islands,
  // never the controls or the questions. Each value runs from the first number (ground) to the second (summit).
  // Gaps are shares of the farthest jump there is (jumpProfile), under 1, so every jump can be made.
  // The path doubles back at the same low chance everywhere.
  LEVELS: {
    normal: {
      RISE: [86, 98],                   // average height between platforms, px
      GAP_MIN: [.64, .7],               // sideways gap between platforms, as a share
      GAP_MAX: [.8, .86],
      WIDTH: [68, 42],                  // platform width, px
      LEDGE: [108, 78],                 // lantern ledge width, px
      TURN: [.3, .3]                    // chance the path doubles back
    },
    hard: { RISE: [92, 102], GAP_MIN: [.74, .82], GAP_MAX: [.86, .92], WIDTH: [56, 36], LEDGE: [88, 68], TURN: [.3, .3] }
  },
  DIFF: null                            // the values in play: a level's, or ?dev's difficulty row's
};

/* ==== SECTION: Color and pixel helpers ==== */
const NAMES = ('sky0 sky1 sky2 sky3 sky4 sky5 sky6 sky7 sky8 sky9 sky10 sky11 sky12 sky13 sky14 ' +
  'suncore sunmid sunrim sunglow moonlit moonmid moonshade moonglow star starwarm starcool ' +
  'mfarlit mfar mfarshade mnearlit mnear mnearshade snow snowshade mist ' +
  'f1 f1lit f2 f2lit f3 f3lit f4 f4lit f5 f5lit f6 f6lit ' +
  'pinehi pinelit pine pinedark pinedeep trunk trunklit trunkdark dirt dirtlit dirtdark flowera flowerb ' +
  'turf0 turf1 turf2 turf3 turf4 rock0 rock1 rock2 rock3 rock4 cloud0 cloud1 cloud2 cloud3 cloudlight isle ' +
  'lampmetal lampoff lampcore lampglow wood woodlit wooddark gold goldlit golddark dust rim firefly shadow hitbox').split(' ');
const cs = getComputedStyle(document.documentElement);
const P = {}, S = {};                   // P: [r, g, b] for mixing; S: CSS strings for drawing
const css = (c) => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
NAMES.forEach((n) => {
  const h = cs.getPropertyValue('--px-' + n).trim().replace('#', '');
  P[n] = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  S[n] = css(P[n]);
});

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ramp(st) { return (a) => { if (a <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) { if (a <= st[i][0]) { const p = st[i - 1], q = st[i]; return mix(p[1], q[1], (a - p[0]) / (q[0] - p[0])); } } return st[st.length - 1][1]; }; }
// Position hash (0..1) for textures, and a 4x4 ordered-dither threshold (0..1)
function h2(x, y) { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function n1(x, seed) { const i = Math.floor(x), f = x - i, a = h2(i, seed), b = h2(i + 1, seed); return a + (b - a) * f * f * (3 - 2 * f); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;

// Pixel buffer for art built at load time (one 32-bit value per pixel; 0 = transparent)
const pk = (c) => ((255 << 24) | (clamp(Math.round(c[2]), 0, 255) << 16) | (clamp(Math.round(c[1]), 0, 255) << 8) | clamp(Math.round(c[0]), 0, 255)) >>> 0;
function Ras(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
Ras.prototype.set = function (x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = v; };
Ras.prototype.rect = function (x, y, w, h, v) {
  const x0 = Math.max(0, x), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
  for (let j = Math.max(0, y); j < y1; j++) for (let i = x0; i < x1; i++) this.d[j * this.w + i] = v;
};
Ras.prototype.canvas = function () {
  const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0);
  return c;
};

const skyAt = ramp([0, 25, 55, 90, 130, 170, 210, 250, 290, 330, 370, 410, 450, 500, 540].map((ft, i) => [ft, P['sky' + i]]));
const cloudAt = ramp([[0, P.cloud0], [150, P.cloud1], [300, P.cloud2], [450, P.cloud3]]);
const turfAt = ramp([0, 125, 250, 375, 500].map((ft, i) => [ft, P['turf' + i]]));
const rockAt = ramp([0, 125, 250, 375, 500].map((ft, i) => [ft, P['rock' + i]]));
// The light that falls on things: warm sun low down, cool moonlight high up
const lightAt = ramp([[0, P.sunmid], [250, P.cloud1], [420, P.moonmid]]);

/* ==== SECTION: Art — sky, sun, moon, stars ==== */
const SKY_H = Math.ceil((CAM_MAX + 48) * SKY_P) + H + 8;
const skyFt = (cam, y) => (cam * SKY_P + H - y) / (PPF * SKY_P);   // the sky's altitude at a screen row
// The sky is a stack of flat color bands with dithered seams: a strip 4 px wide, tiled across the screen
function buildSky() {
  const R = new Ras(4, SKY_H), BAND = 40, SEAM = 24, FT = 1 / (PPF * SKY_P);
  for (let row = 0; row < SKY_H; row++) {
    const wy = SKY_H - 1 - row, b = Math.floor(wy / BAND), f = wy - b * BAND;
    const c0 = pk(skyAt((b + .5) * BAND * FT)), c1 = pk(skyAt((b + 1.5) * BAND * FT));
    const t = f > BAND - SEAM ? (f - (BAND - SEAM)) / SEAM : 0;
    for (let x = 0; x < 4; x++) R.d[row * 4 + x] = t > bayer(x, row) ? c1 : c0;
  }
  return R.canvas();
}

// Returns [disc, glow]; the glow is drawn first and fades as the sky reddens
function buildSun() {
  const N = 168, c = N / 2, R = new Ras(N, N), G = new Ras(N, N);
  const core = pk(P.suncore), mid = pk(P.sunmid), rim = pk(P.sunrim), glow = pk(P.sunglow);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x + .5 - c, y + .5 - c), b = bayer(x, y);
    if (d < 32) R.d[y * N + x] = d < 19 ? core : d < 27 ? mid : rim;      // three clean rings
    if (d < 48 ? .78 - Math.max(0, d - 32) / 16 * .34 > b : d < 82 && .44 * Math.pow(1 - (d - 48) / 34, 1.2) > b) G.d[y * N + x] = glow;
  }
  return [R.canvas(), G.canvas()];
}

function buildMoon() {
  const N = 96, c = N / 2, R = new Ras(N, N), rad = 21;
  const tones = [pk(P.moonlit), pk(P.moonmid), pk(P.moonshade)], glow = pk(P.moonglow);
  const craters = [[-7, -6, 4], [5, 3, 5], [-3, 9, 3], [9, -9, 2.5], [-12, 4, 2]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy); let v = 0;
    if (d < rad) {
      const side = (dx * .62 + dy * .78) / rad;                // shaded toward the lower right
      let k = side > .52 ? 2 : side > .1 ? 1 : 0;
      for (const q of craters) if (Math.hypot(dx - q[0], dy - q[1]) < q[2]) k = Math.min(2, k + 1);
      v = tones[k];
    } else if (d < rad + 22) v = .42 * Math.pow(1 - (d - rad) / 22, 1.4) > bayer(x, y) ? glow : 0;
    R.d[y * N + x] = v;
  }
  return R.canvas();
}

const starRng = rng(99);
const stars = Array.from({ length: 200 }, () => ({
  x: Math.floor(starRng() * W), y: Math.floor(starRng() * (H + 8)),
  k: starRng() < .07 ? 2 : starRng() < .3 ? 1 : 0,             // 2 = large four-point star
  th: starRng() * .9, ph: starRng() * 6.28, sp: 1.2 + starRng() * 2.2,
  c: starRng() < .2 ? 'starwarm' : starRng() < .35 ? 'starcool' : 'star'
}));

/* ==== SECTION: Art — mountains and forest ==== */
// Texture without speckle: a small block in some cells of a coarse grid
function clump(x, y, seed, cw, ch, chance, bw, bh) {
  const gx = Math.floor(x / cw), gy = Math.floor(y / ch);
  if (h2(gx + seed, gy) >= chance) return false;
  const lx = x - gx * cw - Math.floor(h2(gx, gy + seed + 3) * (cw - bw + 1)), ly = y - gy * ch - Math.floor(h2(gx + 5, gy + seed) * (ch - bh + 1));
  return lx >= 0 && lx < bw && ly >= 0 && ly < bh;
}

// peaks: [x, height, left half-width, right half-width]; C: { lit, base, shade, mist }.
// Each peak is its own smooth mountain with long, slightly hollow slopes and flat sunlit and shaded faces.
// The tallest (farthest) is drawn first so lower peaks overlap the ones behind. Peaks at least snowMin tall
// get a snow cap, and the foot of the range fades into mist in four flat steps.
function mountainLayer(seed, peaks, C, snowMin, layerH) {
  const r = rng(seed), mh = Math.max.apply(null, peaks.map((q) => q[1])), R = new Ras(W, layerH);
  const order = peaks.map((q, i) => i).sort((a, b) => peaks[b][1] - peaks[a][1]);
  const FOG = 4, fogTop = mh - 72;
  const steps = (c) => { const a = []; for (let k = 0; k <= FOG; k++) a.push(pk(mix(c, C.mist, k / FOG))); return a; };
  const snowS = steps(P.snow), snowShS = steps(P.snowshade), baseS = steps(C.base), edgeS = steps(mix(C.lit, P.snow, .5));
  order.forEach((pi, rank) => {
    const q = peaks[pi], cx = q[0], h = q[1], pTop = mh - h, haze = (1 - rank / Math.max(1, order.length - 1)) * .18;
    const litS = steps(mix(C.lit, C.mist, haze)), shadeS = steps(mix(C.shade, C.mist, haze));
    const curve = 1.18 + r() * .22;                              // above 1: slopes sweep outward toward the foot
    // The ridge where the sunlit face meets the shaded face: one smooth line swinging down from the summit
    const lean = (r() - .3) * .45, amp = 5 + r() * 9, wave = 26 + r() * 22, ph = r() * 6.28, ridge = new Float32Array(layerH + 1);
    for (let d = 0; d <= layerH; d++) ridge[d] = cx + lean * d + amp * (Math.sin(d / wave + ph) - Math.sin(ph)) * Math.min(1, d / 30);
    // Gullies: long tapered streaks, shaded on the sunlit face and half-lit on the shaded face
    const streaks = [];
    for (let j = 0; j < 6; j++) {
      const sunny = j < 3, d0 = Math.round(h * (.1 + .16 * (j % 3) + r() * .07)), side = sunny ? -1 : 1;
      streaks.push({ sunny: sunny, d0: d0, len: h * (.34 + r() * .24), x0: ridge[d0] + side * (8 + r() * 16 + (j % 3) * 13),
        run: side * (.5 + r() * .5), thick: 4 + r() * 7 });
    }
    for (let x = Math.max(0, Math.ceil(cx - q[2])); x <= Math.min(W - 1, Math.floor(cx + q[3])); x++) {
      const u0 = Math.abs(x - cx) / (x < cx ? q[2] : q[3]), u = Math.sqrt(u0 * u0 + .0009) - .03;   // rounds the very tip
      const f = Math.pow(Math.max(0, 1 - u), curve);
      const roll = (n1(x / 34, seed + pi * 9) - .5) * 12 * (1 - f) * Math.min(1, f * 6);             // gentle swells, no jitter
      const top = Math.round(mh - Math.max(0, h * f + roll));
      const cap = h >= snowMin ? (h - snowMin) * .5 + 12 - Math.abs(x - cx) * .42 + Math.abs((x + pi * 3) % 10 - 5) * .9 : -1;
      const drift = Math.round(Math.sin(x / 31 + seed) * 3 + Math.sin(x / 13 + seed * 2) * 1.5);    // mist edges roll a little
      for (let y = Math.max(0, top); y < layerH; y++) {
        const d = y - pTop, sunny = x < ridge[Math.max(0, d)];
        let gully = false;
        for (const s of streaks) {
          const k = (d - s.d0) / s.len; if (k <= 0 || k >= 1 || s.sunny !== sunny) continue;
          const sx = s.x0 + s.run * (d - s.d0), th = s.thick * Math.sin(Math.PI * k);
          if (s.sunny ? x <= sx && x > sx - th : x >= sx && x < sx + th) gully = true;
        }
        let S;
        if (d < cap) S = sunny && !gully ? snowS : snowShS;
        else if (sunny) S = gully ? shadeS : y - top < 2 && d < h * .8 ? edgeS : litS;
        else S = gully ? baseS : shadeS;
        R.d[y * W + x] = S[clamp(Math.floor((y - fogTop + drift) / 18) + 1, 0, FOG)];
      }
    }
  });
  return R.canvas();
}

// Distant pine: stacked tiers in two flat tones, lit from the left
function pineSil(R, cx, by, h, w, dk, lt) {
  const n = Math.max(3, Math.round(h / 9)), top = by - h;
  for (let i = 0; i < n; i++) {
    const y0 = Math.round(top + h * i / n), y1 = Math.round(top + h * (i + 1) / n);
    const e1 = w / 2 * Math.pow((i + 1) / n, .9), e0 = i ? w / 2 * Math.pow(i / n, .9) * .55 : 0;
    for (let y = y0; y < y1; y++) {
      const hw = Math.max(1, Math.round(e0 + (e1 - e0) * (y - y0 + 1) / (y1 - y0)));
      R.rect(cx - hw, y, hw * 2, 1, dk);
      if (y - top < h * .62) R.rect(cx - hw, y, Math.max(1, Math.round(hw * .36)), 1, lt);
    }
  }
}
// One background forest: rows of treetops from the treeline to the layer's bottom, so the layers can scroll apart with only
// trees between them. Each row stands in front of the one above and is a step nearer the color of the next forest (deepC).
// Below the first row the sunlit edges are softer and the trees a little wider and farther apart.
function forestLayer(seed, layerH, hMin, hMax, gap, dark, lit, deepC) {
  const r = rng(seed), R = new Ras(W, layerH), rowH = Math.round(hMin * .8), rows = Math.ceil(layerH / rowH);
  for (let k = 0; k < rows; k++) {
    const base = hMax + 4 + k * rowH, c = mix(dark, deepC, Math.min(1, k / 4) * .8), wide = k ? 1.5 : 1;
    const dk = pk(c), lt = pk(k ? mix(c, lit, .3) : lit);
    R.rect(0, base - Math.round(hMin * .6), W, layerH, dk);
    for (let x = -16; x < W + 16; x += Math.max(3, Math.round(gap * wide * (.5 + r() * .9)))) {
      const h = Math.round(hMin + r() * (hMax - hMin));
      pineSil(R, x, base, h, Math.round(h * (.4 + r() * .16) * (k ? 1.15 : 1)), dk, lt);
    }
  }
  return R.canvas();
}

// Giant foreground pine: stacked tiers with scalloped skirts, each overlapping the one below.
// Flat shading with no dither: lit on the sunny left, dark on the right, a two-step shadow under each tier,
// and clumps of needles for texture. T = { tone: [highlight, lit, mid, dark, deep], trunk, trunklit, trunkdark } (packed pixels)
function pineBig(R, cx, by, h, w, extra, T, seed) {
  const n = Math.max(4, Math.round(h / 34)), top = by - extra - h, tw = Math.max(3, Math.round(w * .045));
  for (let y = top + Math.round(h * .35); y < by; y++) {
    const hw = tw + (y > by - 10 ? Math.round((y - (by - 10)) * .5) : 0);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const u = (x - cx + hw) / (2 * hw);
      R.set(x, y, u < .25 ? T.trunklit : u > .68 || h2(x, (y + x * 3) >> 4) < .3 ? T.trunkdark : T.trunk);
    }
  }
  const th = h * .96 / n;
  for (let i = n - 1; i >= 0; i--) {                             // lower tiers first; each tier overlaps the one below
    const y0 = Math.round(top + th * i - (i ? th * .55 : 0)), y1 = Math.round(top + th * (i + 1));
    const e1 = w / 2 * Math.pow((i + 1) / n, .8), e0 = i ? w / 2 * Math.pow(i / n, .8) * .4 : 0;
    const prevE = i ? w / 2 * Math.pow(i / n, .8) : 0, prevBot = Math.round(top + th * i);
    for (let y = y0; y <= y1 + 3; y++) {
      const f = Math.min(1, (y - y0) / (y1 - y0)), hw = Math.max(1, Math.round(e0 + (e1 - e0) * Math.pow(f, .85)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        // Scalloped skirt: boughs droop in points along the tier's bottom edge
        const droop = Math.abs(((x + i * 5) % 12 + 12) % 12 - 6) * .7 + (h2(x, seed + i) < .25 ? 1 : 0);
        if (y > y1 + 3 - droop) continue;
        const u = (x - cx) / hw, tooth = Math.abs((y + i * 3) % 6 - 3) - 1.5;   // tone edges are serrated like needles
        let k = x - cx < -.35 * hw + tooth ? 1 : x - cx < .575 * hw + tooth ? 2 : 3;
        if (i && Math.abs(x - cx) < prevE + 2) {                 // shadow cast by the tier above, echoing its skirt
          const s = y - prevBot + Math.abs(((x + i * 5 - 5) % 12 + 12) % 12 - 6) * .4;
          if (s < 7) k = 4; else if (s < 12) k = Math.max(k, 3);
        }
        if (k < 4) {                                             // needle clumps: a lighter tuft or a darker gap
          if (clump(x, y, seed, 8, 5, .4, 3, 2)) k = Math.max(k === 1 ? 0 : 1, k - 1);
          else if (k > 1 && clump(x, y, seed + 17, 8, 5, .3, 3, 2)) k++;
        }
        if (x <= cx - hw + 1 && u < -.3 && f > .15) k = 0;       // sunlit edge
        R.set(x, y, T.tone[k]);
      }
    }
  }
}

// Faceted pine: a few big, straight-edged tiers in flat planes like the mountains': one sunlit face, one shaded face, a
// crease in each and a plain shadow under the tier above. No needle texture.
// T = { rim, lit, crease, shade, deep, trunk, trunkdark } (packed pixels)
function pineFacet(R, cx, by, h, w, extra, T, seed) {
  const n = Math.max(3, Math.round(h / 72)), top = by - extra - h, th = h / n, tw = Math.max(4, Math.round(w * .042));
  for (let y = top + Math.round(h * .5); y < by; y++) {
    const hw = tw + (y > by - 12 ? Math.round((y - (by - 12)) * .4) : 0);
    for (let x = cx - hw; x <= cx + hw; x++) R.set(x, y, x < cx + 1 ? T.trunk : T.trunkdark);
  }
  const half = (i) => w / 2 * Math.pow((i + 1) / n, .85);          // a tier's half-width at its skirt
  for (let i = n - 1; i >= 0; i--) {
    const y0 = Math.round(top + th * i - (i ? th * .5 : 0)), y1 = Math.round(top + th * (i + 1)), e1 = half(i), e0 = i ? half(i - 1) * .3 : 0;
    const lean = (h2(i, seed) - .5) * .3, cut = .25 + h2(i, seed + 7) * .3;   // where the faces meet, and where the creases start
    for (let y = y0; y <= y1; y++) {
      const f = (y - y0) / (y1 - y0), hw = Math.max(1, Math.round(e0 + (e1 - e0) * f));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / e1, skirt = y1 - Math.abs(u) * e1 * .16;         // the skirt rises toward its tips
        if (y > skirt) continue;
        const fold = lean * f * e1 + e1 * .06; let c = x - cx < fold ? T.lit : T.shade;
        const run = (f - cut) / (1 - cut);
        if (run > 0) {
          const a = cx - e1 * (.1 + .5 * run), b = cx + e1 * (.22 + .5 * run), t = e1 * .13 * Math.sin(Math.PI * Math.min(1, run * .9));
          if (x > a - t && x < a) c = T.crease; else if (x > b && x < b + t) c = T.deep;
        }
        if (i) {                                                             // shadow of the tier above
          const over = y - (top + th * i - Math.abs(x - cx) * .16); if (over < 7 && Math.abs(x - cx) < half(i - 1)) c = T.deep;
        }
        if (x < cx - hw + 2) c = T.rim;
        R.set(x, y, c);
      }
    }
  }
}

// Spire: a slim, dark spruce of separate drooping boughs with a ragged outline, edged with sunset light on its left.
// T = { body, bough, far, rim, trunk, trunkdark } (packed pixels)
function pineSpire(R, cx, by, h, w, extra, T, seed) {
  const top = by - extra - h, tw = Math.max(2, Math.round(w * .035)), r = rng(seed), half = (y) => w / 2 * Math.pow(clamp((y - top) / h, 0, 1), .85);
  for (let y = top + 4; y < by; y++) {
    const hw = Math.max(1, Math.round(tw * Math.min(1, (y - top) / (h * .5)))) + (y > by - 8 ? Math.round((y - (by - 8)) * .4) : 0);
    for (let x = cx - hw; x <= cx + hw; x++) R.set(x, y, x <= cx - hw + 1 ? T.trunk : T.trunkdark);
  }
  const boughs = [], end = top + h - w * .3;                      // the lowest boughs droop as far as top + h
  for (let y = top + 8; y < end; y += 7 + 7 * (y - top) / h + r() * 4) for (const d of [1, -1]) boughs.push([Math.round(y + r() * 5), d, (.68 + r() * .42) * half(y + 10) + 3]);
  for (let j = boughs.length - 1; j >= 0; j--) {                  // lower boughs first
    const b = boughs[j], L = Math.round(b[2]), slope = .62 + .2 * h2(j, seed), sunny = b[1] < 0;
    for (let i = 0; i <= L; i++) {
      const u = i / L, y = b[0] + Math.round(L * slope * (u - .4 * u * u)), x = cx + b[1] * i;
      const thick = Math.round(3 + (1 - u) * (6 + L * .22)) + ((i + j * 2) % 6 < 3 ? 3 : 0);     // needles hang in points below
      for (let k = 0; k < thick; k++) R.set(x, y + k, k < 2 && u > .22 ? (sunny ? T.rim : T.far) : k < 5 + (1 - u) * 3 ? T.bough : T.body);
    }
  }
  for (let y = top; y < top + 14; y++) { R.set(cx, y, T.rim); if (y > top + 3) R.set(cx + 1, y, T.bough); }
}

// Cloud pine: a tall, bending, russet trunk carrying separate rounded clouds of needles on bare branches, with sky between.
// T = { hi, lit, mid, dark, trunk, trunklit, trunkdark } (packed pixels)
function pineCloud(R, cx, by, h, w, extra, T, seed) {
  const r = rng(seed), top = by - extra - h, H0 = by - top, bend = (r() - .5) * w * .3, sway = 5 + r() * 6;
  const tx = (y) => { const v = (by - y) / H0; return cx + Math.round(bend * v * v + Math.sin(v * 5 + seed) * sway * v); };
  const tw = (y) => 2 + Math.round((y - top) / H0 * w * .035) + (y > by - 12 ? Math.round((y - (by - 12)) * .4) : 0);
  const pads = []; let side = r() < .5 ? -1 : 1;
  for (let y = top + 26; y < top + h - 8; y += 34 + r() * 16) {
    const v = (y - top) / h, pw = w * (.4 + .34 * Math.sin(Math.PI * Math.min(1, .2 + v * .75))) * (.8 + r() * .4);
    pads.push([y, pads.length ? side * w * (.14 + .2 * r()) : 0, Math.round(pw)]); side = -side;
  }
  for (const p of pads) {                                         // branches, from the trunk out to each cloud
    const y0 = p[0] + 24, n = Math.abs(Math.round(p[1])) + 4, x0 = tx(y0);
    for (let i = 0; i <= n; i++) R.rect(x0 + Math.sign(p[1]) * i, Math.round(y0 - i * 18 / n), 1, 3, T.trunkdark);
  }
  for (let y = top + 18; y < by; y++) {
    const c = tx(y), hw = tw(y);
    for (let x = c - hw; x <= c + hw; x++) { const u = (x - c + hw) / (2 * hw); R.set(x, y, u < .3 ? T.trunklit : u > .7 || h2(x >> 1, (y + x * 2) >> 3) < .22 ? T.trunkdark : T.trunk); }
  }
  for (let j = pads.length - 1; j >= 0; j--) {
    const p = pads[j], mx = tx(p[0]) + Math.round(p[1]), hw = p[2] >> 1, n = Math.max(3, Math.round(p[2] / 20)), base = Math.round(p[0]) + 12, puffs = [];
    for (let i = 0; i < n; i++) {                                 // a heap of round puffs, highest in the middle
      const u = (i + .5) / n * 2 - 1, a = Math.round((1 - .45 * u * u) * p[2] * .24 * (.85 + r() * .3));
      puffs.push([mx + Math.round(u * hw * .72), base - Math.round((1 - u * u) * p[2] * .14 + r() * 4), Math.max(8, a)]);
    }
    puffs.sort((a, b) => a[1] - b[1]);                            // higher puffs behind lower ones
    for (const q of puffs) for (let dy = -q[2]; dy <= q[2] * .7; dy++) for (let dx = -q[2]; dx <= q[2]; dx++) {
      const e = Math.sqrt(dx * dx + dy * dy) / q[2], x = q[0] + dx, y = q[1] + dy;
      if (e > 1 - (h2(x >> 1, y >> 1) < .25 ? .12 : 0)) continue;
      const far = Math.hypot(dx / q[2] + .38, dy / q[2] + .5); let c = far < .42 ? T.hi : far < .86 ? T.lit : far < 1.2 ? T.mid : T.dark;   // rounded light from the upper left
      if (c === T.mid && clump(x, y, seed + j, 9, 7, .35, 3, 2)) c = T.lit; else if (c === T.lit && clump(x, y, seed + j, 9, 7, .3, 3, 2)) c = T.mid;
      R.set(x, y, c);
    }
  }
}

// Foreground layer: ground strip plus giant pines. Tree = [x, width, height, bare trunk below the boughs, shade 0..1]
const FG_H = 1140;
const FG_TREES = [
  [300, 150, 250, 430, .5], [-6, 200, 380, 520, .42], [524, 190, 360, 300, .34], [196, 110, 170, 56, .55],
  [404, 130, 210, 54, .3], [92, 170, 290, 250, .12], [446, 200, 330, 110, .08], [22, 150, 250, 78, 0], [506, 130, 220, 84, .16]
];
// The pine styles: each has its own trees (as in FG_TREES), its drawing and its colors for a tree's shade (0..1). Players see
// FG_STYLE; ?dev's Trees menu shows the others.
const FG_STYLE = 'tiered';
const FG_STYLES = {
  tiered: { name: 'Tiered', trees: FG_TREES, draw: pineBig, tones: (q) => {
    const sh = (c) => pk(mix(c, P.pinedeep, q));
    return { tone: [sh(P.pinehi), sh(P.pinelit), sh(P.pine), sh(P.pinedark), pk(mix(P.pinedeep, P.shadow, q * .3))], trunk: sh(P.trunk), trunklit: sh(P.trunklit), trunkdark: sh(P.trunkdark) };
  } },
  faceted: { name: 'Faceted', draw: pineFacet, tones: (q) => {
    const sh = (c) => pk(mix(c, P.f6, q));
    return { rim: sh(mix(P.pinehi, P.sunrim, .45)), lit: sh(mix(P.pinelit, P.pinehi, .2)), crease: sh(P.pine), shade: sh(mix(P.pine, P.f6, .45)), deep: sh(mix(P.pinedeep, P.f6, .35)),
      trunk: sh(P.trunklit), trunkdark: sh(P.trunk) };
  }, trees: [
    [330, 210, 400, 470, .5], [70, 250, 420, 210, .22], [452, 240, 380, 120, .1], [214, 150, 230, 58, .42], [-14, 190, 300, 100, 0]
  ] },
  spires: { name: 'Spires', draw: pineSpire, tones: (q) => {
    const sh = (c) => pk(mix(c, P.f5, q)), base = mix(P.pinedeep, P.shadow, .25);
    return { body: sh(base), bough: sh(mix(P.pinedeep, P.pinedark, .3)), far: sh(mix(P.pinedark, P.f6, .4)), rim: sh(mix(P.pinelit, P.sunrim, .5)), trunk: sh(mix(P.trunk, P.shadow, .2)), trunkdark: sh(mix(P.trunkdark, P.shadow, .3)) };
  }, trees: [
    [344, 116, 420, 400, .48], [136, 104, 400, 300, .4], [404, 104, 330, 190, .34], [44, 130, 520, 250, .24], [236, 84, 220, 46, .4],
    [478, 136, 560, 210, .16], [118, 92, 250, 112, .14], [430, 96, 270, 80, .06], [-2, 120, 330, 92, 0], [510, 100, 210, 104, 0]
  ] },
  clouds: { name: 'Cloud pines', draw: pineCloud, tones: (q) => {
    const sh = (c) => pk(mix(c, P.f6, q)), rust = mix(P.trunklit, P.rock1, .5);
    return { hi: sh(mix(P.pinelit, P.sunrim, .3)), lit: sh(mix(P.f6lit, P.pinelit, .45)), mid: sh(mix(P.pinedark, P.f6lit, .3)), dark: sh(mix(P.pinedeep, P.f6, .5)),
      trunk: sh(rust), trunklit: sh(mix(rust, P.sunrim, .35)), trunkdark: sh(mix(P.trunk, P.trunkdark, .4)) };
  }, trees: [
    [316, 160, 260, 500, .42], [70, 190, 420, 380, .25], [446, 180, 400, 190, .12], [186, 124, 160, 100, .34], [502, 150, 230, 84, 0], [4, 150, 270, 130, 0]
  ] }
};
function buildForeground(style) {
  const R = new Ras(W, FG_H), gy = FG_H - GROUND, r = rng(5), S0 = FG_STYLES[style];
  S0.trees.forEach((q, i) => S0.draw(R, q[0], gy + 4, q[2], q[1], q[3], S0.tones(q[4]), 40 + i * 13));
  const hi = pk(P.pinehi), lit = pk(P.pinelit), mid = pk(P.pine), dirt = pk(P.dirt), dLit = pk(P.dirtlit), dDark = pk(P.dirtdark);
  for (let x = 0; x < W; x++) {
    const fringe = 6 + (h2(x >> 1, 3) < .4 ? 1 : 0) + ((x % 11) < 2 ? 2 : 0), deep = 30 + Math.round(Math.sin(x / 17) * 3 + Math.sin(x / 7) * 1.5);
    for (let y = gy; y < FG_H; y++) {
      const d = y - gy; let v;
      if (d < 2) v = hi; else if (d < fringe - 1) v = lit; else if (d < fringe) v = mid;
      else if (d >= deep) v = dDark;                                                       // darker soil lower down
      else v = clump(x, d, 3, 12, 7, .5, 4, 2) ? dLit : clump(x, d - 1, 3, 12, 7, .5, 4, 2) ? dDark : dirt;   // pebbles
      R.d[y * W + x] = v;
    }
    const g = h2(x, 21);                                         // blades of grass
    if (g < .3) { R.set(x, gy - 1, lit); if (g < .12) R.set(x, gy - 2, hi); if (g < .04) R.set(x, gy - 3, hi); }
  }
  for (let i = 0; i < 16; i++) {                                 // flowers
    const x = 8 + Math.floor(r() * (W - 16)), c = pk(i % 3 ? P.flowera : P.flowerb);
    R.rect(x, gy - 4, 1, 4, mid); R.rect(x - 1, gy - 6, 3, 2, c); R.set(x, gy - 7, c); R.set(x, gy - 5, pk(P.suncore));
  }
  for (let i = 0; i < 7; i++) {                                  // stones
    const x = Math.floor(r() * (W - 12)), w = 4 + Math.floor(r() * 6);
    R.rect(x, gy - 2, w, 3, dLit); R.rect(x + 1, gy - 3, w - 2, 1, dLit); R.rect(x + 1, gy, w - 1, 1, dDark); R.set(x + w - 1, gy - 1, dDark);
  }
  return R.canvas();
}

/* ==== SECTION: Art — clouds and distant islands ==== */
// Puffy cloud in three flat tones: light along the tops of the bumps, shadow along the flat base
function cloudSprite(r, w, ft) {
  const body = cloudAt(ft), hiC = pk(mix(body, P.cloudlight, .62)), bodyC = pk(body), shC = pk(mix(body, skyAt(ft + 30), .6));
  const n = 3 + Math.floor(r() * 3) + (w > 130 ? 2 : 0), maxR = clamp(Math.round(w * .2), 9, 36), bumps = [];
  for (let j = 0; j < n; j++) {
    const u = (j + .5) / n;
    bumps.push([Math.round(w * (.14 + u * .72) + (r() - .5) * 8), Math.max(4, Math.round((.55 + .45 * r()) * maxR * (1 - .45 * Math.abs(u - .5) * 2)))]);
  }
  const slab = 7, base = maxR + slab + 1, R = new Ras(w, base + 1);
  for (let x = 0; x < w; x++) {
    const end = Math.min(x, w - 1 - x), round = end < 4 ? 4 - end : 0, bot = base - (round > 1 ? round - 1 : 0);
    let top = base - slab + round;
    for (const b of bumps) { const dx = x - b[0]; if (Math.abs(dx) <= b[1]) top = Math.min(top, base - slab + 2 - Math.round(Math.sqrt(b[1] * b[1] - dx * dx))); }
    const colH = bot - top, hz = colH > 26 ? 5 : colH > 12 ? 3 : 2, shz = Math.max(2, Math.round(colH * .26));
    for (let y = top; y <= bot; y++) R.d[y * w + x] = bot - y < shz ? shC : y - top < hz ? hiC : bodyC;
  }
  return R.canvas();
}
// Small faraway floating island with a few pines, tinted by the sky around it
function isleSprite(r, w, ft, near) {
  const sky = skyAt(ft + 30), dark = mix(P.isle, P.shadow, sstep(260, 420, ft) * .7);
  const body = pk(mix(sky, dark, .45 + near * .3)), top = pk(mix(sky, lightAt(ft), .4 + near * .25)), tree = pk(mix(sky, dark, .62 + near * .3));
  const TH = 12, d = Math.round(w * .42 + r() * 6), R = new Ras(w, TH + d + 3), seed = Math.floor(r() * 999);
  for (let x = 0; x < w; x++) {
    const e = Math.abs(x - (w - 1) / 2) / (w / 2);
    const depth = Math.max(2, Math.round(d * (1 - Math.pow(e, 1.5)) * (.7 + .3 * n1(x / 6, seed)) + (h2(x >> 1, seed) - .5) * 3));
    for (let y = TH; y <= TH + depth; y++) R.d[y * w + x] = y < TH + 2 ? top : body;
  }
  for (let i = 0, n = 1 + Math.floor(w / 22 + r() * 2); i < n; i++) {
    const tx = 4 + Math.floor(r() * (w - 8)), th = 5 + Math.floor(r() * 7);
    for (let y = 0; y < th; y++) { const hw = Math.round((y + 1) * 2.6 / th * ((y % 3) / 4 + .6)); R.rect(tx - hw, TH - th + y, hw * 2 + 1, 1, tree); }
  }
  return R.canvas();
}
// Things that drift in the sky, sorted far to near. q = parallax (higher = nearer).
// Clouds thin out with altitude and stop at CLOUD_TOP, so the night sky above about 420 ft is clear.
const CLOUD_TOP = 384;
function buildSkyThings() {
  const r = rng(7), list = [];
  for (let ft = 30; ft < CLOUD_TOP; ft += 5 + 13 * sstep(110, CLOUD_TOP, ft) + r() * 5) {
    const q = lerp(.26, .4, sstep(300, CLOUD_TOP, ft)) + r() * .3, w = Math.round((46 + r() * 70) * (.55 + q));
    list.push({ ft: ft, q: q, x: r() * (W + w), c: cloudSprite(r, w, ft), s: reduce ? 0 : 3 + r() * 7 });
  }
  for (let i = 0; i < 7; i++) {                                  // a few big cloud banks, far off, through the sunset
    const ft = 70 + i * 40 + r() * 16, q = .17 + r() * .09, w = Math.round(150 + r() * 90);
    list.push({ ft: ft, q: q, x: r() * (W + w), c: cloudSprite(r, w, ft), s: reduce ? 0 : 1.5 + r() * 2 });
  }
  for (let i = 0; i < 13; i++) {
    const ft = 150 + i * 26 + r() * 14, q = .3 + r() * .22, w = Math.round((26 + r() * 40) * (.6 + q));
    list.push({ ft: ft, q: q, x: 20 + r() * (W - 40 - w), c: isleSprite(r, w, ft, (q - .3) / .22), s: 0, isle: true });
  }
  return list.sort((a, b) => a.q - b.q);
}

/* ==== SECTION: Art — platforms, lantern glow, treasure light ==== */
function platSprite(p, seed) {
  const w = p.w, ft = (p.y - GROUND) / PPF, th = p.kind === 'summit' ? 36 : clamp(Math.round(8 + w * .14), 12, 22);
  const R = new Ras(w, UP + th + 13), light = lightAt(ft), tf = turfAt(ft), rk = rockAt(ft);
  const TL = pk(mix(tf, light, .5)), TB = pk(tf), TD = pk(mix(tf, P.shadow, .34));
  // Rock in four flat tones: sunlit shoulder, body, shaded side and belly, dark underside
  const rock = [pk(mix(rk, light, .32)), pk(rk), pk(mix(rk, P.shadow, .36)), pk(mix(rk, P.shadow, .62))];
  const bottoms = [];
  for (let x = 0; x < w; x++) {
    const e = Math.abs(x - (w - 1) / 2) / (w / 2), u = x / (w - 1);
    const depth = Math.max(3, Math.round(th * (1 - Math.pow(e, 2.4)) * (.7 + .3 * n1(x / 9, seed)) + (h2(x >> 1, seed) - .5) * 2));
    const yTop = UP + (x === 0 || x === w - 1 ? 1 : 0), yBot = UP + 4 + depth;
    bottoms.push(yBot);
    for (let y = UP + 3; y <= yBot; y++) {
      const v = (y - UP) / (th + 4);
      let k = u < .3 - v * .22 ? 0 : u > .82 - v * .3 || v > .72 ? 2 : 1;
      if (clump(x, y, seed, 8, 5, .4, 3, 2)) k++;                // stones set into the rock
      if (y >= yBot - (depth > 5 ? 1 : 0)) k = 3;
      R.d[y * w + x] = rock[Math.min(3, k)];
    }
    // Turf cap, with a fringe that drips over the rock
    const drip = UP + 5 + (h2(x >> 1, seed + 3) < .4 ? 1 : 0) + ((x + seed) % 9 < 2 ? 2 : 0);
    for (let y = yTop; y <= Math.min(drip, yBot); y++) R.d[y * w + x] = y < UP + 2 ? TL : y >= drip ? TD : TB;
    const g = h2(x, seed + 11);                                  // blades of grass
    if (g < .2 && x > 0 && x < w - 1) { R.d[(UP - 1) * w + x] = TL; if (g < .07) R.d[(UP - 2) * w + x] = TL; }
  }
  for (let i = 0, n = w > 70 ? 3 : w > 44 ? 2 : 1; i < n; i++) { // hanging roots
    const x = Math.round(w * (.25 + .5 * h2(i, seed + 17))), len = 3 + Math.floor(h2(i, seed + 19) * 6);
    for (let k = 0; k < len; k++) R.set(x + (k > 2 && h2(k, seed) < .3 ? 1 : 0), bottoms[x] + 1 + k, TD);
  }
  return R.canvas();
}
function glowSprite(rad, color, strength) {
  const N = rad * 2 + 2, R = new Ras(N, N), c = pk(color);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x + .5 - N / 2, y + .5 - N / 2);
    if (d < rad && strength * Math.pow(1 - d / rad, 1.3) > bayer(x, y)) R.d[y * N + x] = c;
  }
  return R.canvas();
}
// Light rising from the open chest: a dithered beam that widens and thins toward the top
function beamSprite(shift) {
  const w = 56, h = 84, R = new Ras(w, h), c = pk(P.goldlit);
  for (let y = 0; y < h; y++) {
    const up = h - 1 - y, hw = 9 + up * .2;
    for (let x = 0; x < w; x++) {
      const dx = Math.abs(x + .5 - w / 2);
      if (dx < hw && .62 * (1 - up / h) * (1 - dx / hw * .6) > bayer(x + shift, y + shift * 2)) R.d[y * w + x] = c;
    }
  }
  return R.canvas();
}
// The chest's stars, drawn at three sizes (never scaled, so every pixel stays whole): 9 px and a tone darker for
// the back of the ring, 11 px for its sides, 13 px for the front.
const STAR_ART = [
  { tone: { l: 'gold', m: 'golddark', d: 'wood' }, rows: [
    '....l....', '....m....', '...lmm...', 'lllmmmmmd', '.lmmmmmd.', '..mmmmd..', '..mmmmd..', '.mmd.mmd.', '.d.....d.'] },
  { tone: { l: 'goldlit', m: 'gold', d: 'golddark' }, rows: [
    '.....l.....', '.....l.....', '....lmm....', '....lmm....', 'llllmmmmmmd', '.lmmmmmmmd.', '..lmmmmmd..', '..mmmmmmd..',
    '.lmmm.mmmd.', '.mmd...mmd.', '.d.......d.'] },
  { tone: { l: 'goldlit', m: 'gold', d: 'golddark' }, rows: [
    '......l......', '......l......', '.....llm.....', '.....llm.....', '....lllmm....', 'llllllmmmmmmd', '.llllmmmmmmd.',
    '..llmmmmmmd..', '...lmmmmmd...', '..lmmmmmmmd..', '..lmmm.mmmd..', '.lmmd...dmmd.', '.d.........d.'] }
];
function starSprite(a) {
  const n = a.rows.length, R = new Ras(n, n), c = { l: pk(P[a.tone.l]), m: pk(P[a.tone.m]), d: pk(P[a.tone.d]) };
  a.rows.forEach((row, y) => { for (let x = 0; x < n; x++) if (c[row[x]]) R.set(x, y, c[row[x]]); });
  return R.canvas();
}

/* ==== SECTION: Art — assembled background ==== */
const art = {};
const FOREST_DEFS = [   // palette name, seed, layer height, tree heights, spacing, treeline y at ground level, parallax
  ['f1', 11, 250, 26, 44, 9, 150, .12], ['f2', 21, 250, 30, 52, 10, 166, .16], ['f3', 31, 240, 36, 62, 12, 180, .22],
  ['f4', 47, 230, 44, 76, 14, 190, .3], ['f5', 63, 220, 56, 92, 17, 196, .42], ['f6', 71, 210, 70, 112, 21, 198, .58]
];
function buildArt() {
  art.sky = g.createPattern(buildSky(), 'repeat');
  art.sun = buildSun();
  art.moon = buildMoon();
  art.mfar = mountainLayer(3, [[-46, 150, 220, 240], [72, 172, 230, 240], [262, 220, 300, 300], [404, 152, 200, 210], [530, 198, 280, 260]],
    { lit: P.mfarlit, base: P.mfar, shade: P.mfarshade, mist: P.mist }, 165, 300);
  art.mnear = mountainLayer(8, [[-60, 118, 200, 220], [150, 92, 170, 180], [330, 140, 230, 240], [466, 100, 170, 180], [566, 128, 220, 200]],
    { lit: P.mnearlit, base: P.mnear, shade: P.mnearshade, mist: mix(P.mist, P.mnear, .35) }, 999, 220);
  art.forest = FOREST_DEFS.map((d, i) => {
    const c = P[d[0]], next = FOREST_DEFS[i + 1];
    return { c: forestLayer(d[1], d[2], d[3], d[4], d[5], c, P[d[0] + 'lit'], next ? P[next[0]] : mix(c, P.shadow, .4)), y: d[6], p: d[7] };
  });
  art.fg = buildForeground(FG_STYLE);
  art.things = buildSkyThings();
  art.lamp = [glowSprite(15, P.lampglow, .6), glowSprite(17, P.lampglow, .5)];
  art.lampQ = [glowSprite(20, P.lampglow, .6), glowSprite(22, P.lampglow, .5)];
  art.beam = [beamSprite(0), beamSprite(1)];
  art.stars = STAR_ART.map(starSprite);
}

/* ==== SECTION: World (platform layout) ==== */
// Measures a full, held jump with the live physics: its height (apex), and the widest edge-to-edge gap the hero can
// clear to land dy higher (farthest): a jump at full speed, with his middle as far as it goes (half of BOXW) past
// both edges.
function jumpProfile() {
  const h = { vx: CONFIG.RUN, vy: CONFIG.JUMP, onGround: false }, dt = CONFIG.STEP, pts = []; let x = 0, y = 0, apex = 0;
  for (let i = 0; i < 600 && y > -400; i++) {
    runX(h, 1, CONFIG.RUN, dt); fallY(h, true, dt); x += h.vx * dt; y += h.vy * dt;
    apex = Math.max(apex, y); pts.push([x, y, h.vy]);
  }
  return { apex: apex, farthest: (dy) => (pts.find((q) => q[2] < 0 && q[1] <= dy) || pts[pts.length - 1])[0] + CONFIG.BOXW };
}

let plats = [], ledges = [], summit = null, groundPlat = null, worldSeed = 0;
// Lantern ledge k (0–9) sits at the bottom of band k; the first is just above the forest floor
const ledgeY = (k) => (k === 0 ? GROUND + 72 : GROUND + k * BAND_FT * PPF);
const ledgeFt = (k) => Math.round((ledgeY(k) - GROUND) / PPF);
function buildWorld(seed) {
  const r = rng(seed), J = jumpProfile(), D = CONFIG.DIFF, list = [];
  const diff = (y) => clamp((y - GROUND) / (TOPY - GROUND), 0, 1);
  const even = (v) => Math.round(v / 2) * 2;
  groundPlat = { x: W / 2, y: GROUND, w: W, kind: 'ground', band: 0 };
  let prev = groundPlat, dir = r() < .5 ? -1 : 1;

  function place(y, w, kind) {
    const t = diff(y), minX = EDGE - 4 + w / 2, maxX = W - EDGE + 4 - w / 2; let x;
    if (prev === groundPlat) x = W / 2 + dir * (70 + r() * 50);   // the ground reaches everywhere, so any spot works
    else {
      // Edge-to-edge gap, as a share of the farthest jump to this height
      const share = lerp(D.GAP_MIN[0], D.GAP_MIN[1], t) + r() * (lerp(D.GAP_MAX[0], D.GAP_MAX[1], t) - lerp(D.GAP_MIN[0], D.GAP_MIN[1], t));
      const gap = share * J.farthest(y - prev.y);
      const at = () => prev.x + dir * (prev.w / 2 + gap + w / 2);
      if (r() < lerp(D.TURN[0], D.TURN[1], t)) dir = -dir;
      x = at();
      if (x < minX || x > maxX) { dir = -dir; x = at(); }
      if (x < minX || x > maxX) { dir = prev.x < W / 2 ? 1 : -1; x = clamp(at(), minX, maxX); }   // no room: shorten the gap
    }
    const p = { x: Math.round(x), y: y, w: w, kind: kind, band: Math.min(NQ - 1, Math.floor((y - GROUND) / PPF / BAND_FT)) };
    list.push(p); prev = p; return p;
  }

  ledges = [];
  const cap = J.apex * CONFIG.RISE_CAP, endMin = Math.ceil(J.apex * .56);  // two "end" rises together are more than one jump
  for (let k = 0; k < NQ; k++) {
    const y0 = ledgeY(k), y1 = k === NQ - 1 ? TOPY : ledgeY(k + 1), total = y1 - y0;
    ledges.push(place(y0, even(lerp(D.LEDGE[0], D.LEDGE[1], diff(y0))), 'ledge'));
    // (never so few platforms that the average rise passes the cap, whatever ?dev's difficulty row asks for)
    const n = Math.max(2, Math.ceil(total / cap), Math.round(total / lerp(D.RISE[0], D.RISE[1], diff((y0 + y1) / 2))));
    // Start with equal rises, then trade height between random pairs so the band's total stays exact.
    // The first and last rise stay tall enough that a lantern ledge can't be jumped past.
    const rise = new Array(n).fill(total / n), min = (i) => (i === 0 || i === n - 1 ? endMin : 52);
    for (let i = 0; i < n * 4; i++) {
      const a = Math.floor(r() * n), b = Math.floor(r() * n), d = r() * .2 * total / n;
      if (a !== b && rise[a] + d <= cap && rise[b] - d >= min(b)) { rise[a] += d; rise[b] -= d; }
    }
    let y = y0;
    for (let i = 0; i < n - 1; i++) {
      y += rise[i];
      const t = diff(y);
      place(Math.round(y), Math.max(36, even(lerp(D.WIDTH[0], D.WIDTH[1], t) + (r() - .5) * 14)), 'step');
    }
  }
  summit = place(TOPY, 176, 'summit');
  list.forEach((p, i) => { p.spr = platSprite(p, seed % 1000 + i * 7); });
  plats = list; worldSeed = seed;
}

/* ==== SECTION: Input ==== */
const Input = {
  state: { left: 0, right: 0, jumpHeld: 0, jumpPressed: 0, walk: 0 }, keys: {}, touch: {},
  clear() { this.keys = {}; this.touch = {}; const s = this.state; s.left = s.right = s.jumpHeld = s.jumpPressed = s.walk = 0; }
};
const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'jump', ArrowUp: 'jump', w: 'jump', W: 'jump', Shift: 'walk' };
function sync() {
  const k = Input.keys, t = Input.touch, s = Input.state;
  s.left = k.left || t.left ? 1 : 0; s.right = k.right || t.right ? 1 : 0;
  const j = k.jump || t.jump ? 1 : 0; if (j && !s.jumpHeld) s.jumpPressed = 1; s.jumpHeld = j; s.walk = k.walk ? 1 : 0;
}

/* ==== SECTION: Physics ==== */
const hero = { x: W / 2, y: GROUND, vx: 0, vy: 0, onGround: true, plat: null, face: 1, coyote: 0, buffer: 0, cut: false,
  lock: 0, landT: 0, lightT: 0, animT: 0, anim: 'idle', takeoff: GROUND, peak: GROUND, measured: 0 };

function runX(h, dir, cap, dt) {
  const C = CONFIG;
  if (dir) {
    let a = h.onGround ? C.ACC_G : C.ACC_A; if (dir * h.vx < 0) a *= C.TURN;
    const v0 = Math.abs(h.vx); h.vx += dir * a * dt;
    // Over the cap (switching from run to walk): ease down instead of snapping
    const lim = v0 > cap ? Math.max(cap, v0 - (h.onGround ? C.FRIC_G : C.DRAG_A) * dt) : cap;
    h.vx = clamp(h.vx, -lim, lim);
  } else {
    const d = (h.onGround ? C.FRIC_G : C.DRAG_A) * dt;
    h.vx = Math.abs(h.vx) <= d ? 0 : h.vx - Math.sign(h.vx) * d;
  }
}
function fallY(h, held, dt) {
  const C = CONFIG; let a = h.vy > 0 ? C.G_UP : C.G_DOWN;
  if (held && Math.abs(h.vy) < C.APEX_V) a *= C.APEX_G;
  h.vy = Math.max(-C.MAXFALL, h.vy - a * dt);
}
const overlaps = (p, x) => Math.abs(x - p.x) < p.w / 2 + CONFIG.BOXW / 2;

function step(dt) {
  const C = CONFIG, s = Input.state, h = hero;
  let dir = s.right - s.left, held = s.jumpHeld;
  if (h.lock > 0) { h.lock -= dt; dir = 0; held = 0; s.jumpPressed = 0; }
  if (dir) h.face = dir;
  runX(h, dir, s.walk ? C.WALK : C.RUN, dt);
  if (s.jumpPressed) { h.buffer = C.BUFFER; s.jumpPressed = 0; } else h.buffer = Math.max(0, h.buffer - dt);
  h.coyote = h.onGround ? C.COYOTE : Math.max(0, h.coyote - dt);
  if (h.buffer > 0 && h.coyote > 0) {
    h.vy = C.JUMP; h.buffer = h.coyote = 0; h.onGround = false; h.cut = false; h.takeoff = h.peak = h.y;
    puff(h.x, h.y, 3, 'dust', 60, 30);
  }
  if (!held && h.vy > 0 && !h.cut) { h.vy *= C.CUT; h.cut = true; }
  // Just walked off an edge (coyote time; a jump ends it): he doesn't drop yet, so a late jump is a full one
  const hang = !h.onGround && h.coyote > 0;
  if (!hang) fallY(h, held, dt);
  // The left and right edges are walls
  const nx = h.x + h.vx * dt; h.x = clamp(nx, EDGE, W - EDGE); if (h.x !== nx) h.vx = 0;
  const prevY = h.y; h.y += h.vy * dt; if (h.y > h.peak) h.peak = h.y;
  const was = h.onGround; h.onGround = false;
  if (h.vy <= 0) {
    let on = null;
    if (h.y <= GROUND) { h.y = GROUND; on = groundPlat; }
    else for (const p of plats) { if (prevY >= p.y && h.y <= p.y && overlaps(p, h.x)) { h.y = p.y; on = p; break; } }
    if (!on && was) { h.y = prevY; h.vy = 0; }                   // the edge was crossed in this step: coyote time starts level
    if (on) {
      h.onGround = true; h.plat = on;
      if (!was) {
        const impact = -h.vy; h.measured = h.peak - h.takeoff;
        if (impact > 420) { h.landT = .15; puff(h.x, h.y, 5, 'dust', 110, 40); }
        landed(on);
      }
      h.vy = 0;
    }
  }
}

/* ==== SECTION: Hero sprite and animation (the lantern keeper) ==== */
// assets/keeper-sheet.png: 6 columns x 5 rows of 98x114 cells, each with an empty 2 px border (the drawing is smoothed, so
// without it a neighbor's edge would show). Feet stand on one line and the head keeps one place across, so frames swap
// without jitter. Rows: idle (cell 3 blinks), run, walk, jump (crouch, rise, peak, fall, land), lighting a lantern; rows
// of 5 leave their last cell empty. The near leg is bright and the far leg dark, so the legs read as alternating. The
// hair moves between four drawn heads: hanging when he stands or rises, lifted as he runs or falls; the face never moves.
// The art has over twice the scene's detail, so render() draws it on the visible canvas, over the scene, rather than shrunk
// to the scene's own pixels. HERO_D sets his size (a bigger number is a smaller keeper; 2 is the art's own size). Only the
// feet count for landing (CONFIG.BOXW), so the hair and cape change nothing in the climb.
const CW = 98, CH = 114, COLS = 6, AX = 52, AY = 112, HERO_D = 2.25;   // cell size and anchor (middle of the boots, bottom of feet), in art pixels; art pixels to a scene pixel
const ANIM = { idle: { f: [0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 3, 0, 4, 4], fps: 5 }, walk: { f: [12, 13, 14, 15, 16, 17], fps: 9 },
  run: { f: [6, 7, 8, 9, 10, 11], fps: 14 }, jump: { f: [19] }, peak: { f: [20] },
  fall: { f: [21] }, land: { f: [18, 22], fps: 14, once: true }, light: { f: [24, 25, 26, 27, 27, 27, 27, 25, 28], fps: 10, once: true } };
const LIGHT_LEN = ANIM.light.f.length / ANIM.light.fps, LIGHT_WAIT = .6;   // s: how long lighting takes; how soon the keeper must stand still for it to play
// The flame in each cell, for its glow: art pixels in front of the anchor and above the feet
const LAMP_AT = [
  [28, 18], [28, 18], [28, 18], [28, 18], [28, 18], 0,
  [22, 32], [20, 28], [20, 32], [22, 32], [20, 30], [20, 32],
  [28, 28], [28, 28], [28, 28], [28, 28], [28, 28], [28, 28],
  [30, 20], [32, 38], [32, 32], [32, 28], [30, 16], 0,
  [28, 18], [34, 34], [34, 34], [36, 36], [32, 20], 0];
const img = new Image();
let rimSheet = null;
function animate(dt) {
  const h = hero; let a;
  if (!h.onGround && !(h.coyote > 0)) a = h.vy > 140 ? 'jump' : h.vy > -140 ? 'peak' : 'fall';
  else if (h.landT > 0 && Math.abs(h.vx) < 120) { h.landT -= dt; a = 'land'; }
  else if (Math.abs(h.vx) > 5) { h.landT = 0; a = Math.abs(h.vx) > CONFIG.WALK + 10 ? 'run' : 'walk'; }
  else {
    h.landT = 0; a = 'idle';
    // Lighting plays only while standing still, and any move cuts it short, so it never holds up the controls
    if (h.lightT > 0) { a = 'light'; h.lightT = 0; const d = h.plat && h.plat.kind === 'ledge' ? lampX(h.plat) - h.x : 0; if (Math.abs(d) > 8) h.face = Math.sign(d); }
    else if (h.anim === 'light' && h.animT < LIGHT_LEN) a = 'light';
  }
  if (h.lightT > 0) h.lightT -= dt;
  if (a !== h.anim) { h.anim = a; h.animT = 0; }
  h.animT += dt * (a === 'run' ? Math.max(.5, Math.abs(h.vx) / CONFIG.RUN) : 1);   // run cadence follows speed
}
function frameOf(name, t) {
  const A = ANIM[name]; if (A.f.length === 1) return A.f[0];
  const i = Math.floor(t * A.fps); return A.once ? A.f[Math.min(i, A.f.length - 1)] : A.f[i % A.f.length];
}
// Draws a cell on the visible canvas with its feet at scene point (x, y), smoothed unless an art pixel is a whole
// number of canvas pixels.
function drawSprite(f, x, y, face, src) {
  const k = cv.width / W, d = k / HERO_D;
  out.save(); out.translate(x * k, y * k); out.scale(face * d, d);
  if (d % 1) { out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'high'; }
  out.drawImage(src || img, (f % COLS) * CW, Math.floor(f / COLS) * CH, CW, CH, -AX, -AY, CW, CH); out.restore();
}
// Moonlit rim: a light-tinted copy of the sheet, drawn 1 art pixel out in four directions behind the hero at night
function buildRim() {
  rimSheet = document.createElement('canvas'); rimSheet.width = img.width; rimSheet.height = img.height;
  const x = rimSheet.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in';
  x.fillStyle = S.rim; x.fillRect(0, 0, img.width, img.height);
}

/* ==== SECTION: Effects ==== */
const fx = [];
function puff(x, y, n, col, spread, up) {
  if (reduce) return;
  for (let i = 0; i < n; i++) fx.push({ x: x, y: y, vx: (Math.random() - .5) * spread, vy: up * (.4 + Math.random() * .8),
    life: .25 + Math.random() * .35, grav: col === 'dust' ? 260 : 120, c: col, s: Math.random() < .4 ? 2 : 1 });
}
function tickFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i]; p.life -= dt; if (p.life <= 0) { fx.splice(i, 1); continue; }
    p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
}
const flyRng = rng(41);
const fireflies = Array.from({ length: 18 }, () => ({ x: flyRng() * W, y: GROUND + 14 + flyRng() * 560, ph: flyRng() * 6.28, sp: .4 + flyRng() * .6 }));

/* ==== SECTION: Camera ==== */
// The camera holds still while the hero's feet stay inside a band of the screen: it rises when they pass
// CAM_HIGH (standing or mid-jump) and moves down only to keep them out of the CAM_LOW buffer zone.
const CAM_LOW = 64;                                               // buffer zone: the view moves down only to keep the feet this far above the bottom edge
const CAM_HIGH = Math.round(.36 * H) + 14;                        // the view rises until the feet are no more than this far above the bottom edge
let camY = 0;                                                     // world y at the bottom of the screen
function updateCam(dt, snap) {
  if (snap) camY = clamp(hero.y - .36 * H, 0, CAM_MAX);
  else {
    const up = Math.min(hero.y - CAM_HIGH, CAM_MAX - 14);        // (the cap keeps the summit framed the same during a jump there)
    if (up > camY) camY += (up - camY) * Math.min(1, 7 * dt);
  }
  camY = clamp(Math.max(Math.min(camY, hero.y - CAM_LOW), hero.y - H + 64), 0, CAM_MAX + 40);   // keep the feet out of the buffer zone and the head on screen
}

/* ==== SECTION: Game state ==== */
// lamps[b]: lantern lit on band b's ledge (the hero's checkpoints). lamps[9] is the last camp at 450 ft.
const game = { lamps: new Array(NQ).fill(false), pending: null, time: 0, won: false, win: null };
function checkpoint() { for (let b = NQ - 1; b >= 0; b--) if (game.lamps[b]) return ledges[b]; return null; }
function putHero(p) {
  hero.x = p ? p.x : W / 2; hero.y = p ? p.y : GROUND; hero.vx = hero.vy = 0; hero.onGround = true; hero.plat = p || groundPlat;
  hero.lock = 0; hero.lightT = 0; hero.buffer = 0; hero.peak = hero.takeoff = hero.y; game.pending = null; updateCam(0, true);
}
function warp() {
  if (anyDialogOpen() || game.pending) return;
  const p = checkpoint();
  puff(hero.x, hero.y + 16, 8, 'lampcore', 90, 60);
  putHero(p); puff(hero.x, hero.y + 16, 10, 'lampcore', 120, 80);
  say(p ? 'Back at the lantern at ' + ftOf(p) + ' feet.' : 'Back on the forest floor.');
}
function lightLamp(b, quiet) {
  if (game.lamps[b]) return;
  game.lamps[b] = true; saveClimb();
  if (!reduce && !quiet) hero.lightT = LIGHT_WAIT;
  const p = ledges[b]; puff(lampX(p), p.y + 18, 12, 'lampglow', 110, 70);
  if (!quiet) say('Lantern lit at ' + ftOf(p) + ' feet. It is your new checkpoint.');
}
const ftOf = (p) => Math.round((p.y - GROUND) / PPF);
const lampX = (p) => Math.round(p.x - p.w / 2 + 10);

// Question stops, built from the layout (Q_AT, or ?dev's layout row): one per lantern that asks, in climbing
// order, each { at: ledge index or SUMMIT, first: index of its first question in quiz.deck, n: how many }.
// total is the climb's number of questions; quiz.deck, quiz.results and the pips all have that length.
let layout = [], stops = [], total = 0;
function setLayout(counts) {
  layout = counts.slice(); stops = []; total = 0;
  layout.forEach((n, at) => { if (n > 0) { stops.push({ at: at, first: total, n: n }); total += n; } });
}
setLayout(Q_AT);
const stopAt = (at) => stops.find((s) => s.at === at) || null;
const stopOf = (i) => stops.find((s) => i >= s.first && i < s.first + s.n);
// The stop's first question not answered yet, or -1 when all are answered
function nextIn(s) { for (let i = s.first; i < s.first + s.n; i++) if (!quiz.results[i]) return i; return -1; }

// Called once when the hero touches down on a platform. Any platform in a band counts as reaching its lantern
// (the ledge is the lowest platform in the band, and the rises around it are too tall to jump past it).
function landed(p) {
  if (p === groundPlat) return;
  const at = p === summit ? SUMMIT : p.band, s = quizOn() ? stopAt(at) : null;
  if (s && nextIn(s) >= 0) { askSoon(s, p); return; }
  if (p === summit) { if (!game.won) startVictory(); } else lightLamp(at);
}
function askSoon(s, p) { game.pending = { s: s, p: p, t: .3 }; hero.lock = 1; }
function startVictory() {
  game.won = true;
  const done = quiz.results.filter(Boolean), stars = done.filter(isRight).length;
  game.win = { t: 0, open: false, shown: false, stars: stars, line: null };
  // The one place a climb is recorded: a climb reopened at the summit doesn't pass through here
  if (results && done.length) game.win.line = results.finish({ setting: level, value: stars, info: { total: total }, hints: done.some((it) => it.hintUsed) }).text;
  $('resultsBtn').hidden = false; saveClimb();
}
function tickGame(dt) {
  game.time += dt;
  const q = game.pending;
  if (q) {
    q.t -= dt;
    if (q.t <= 0) { game.pending = null; if (hero.onGround && hero.plat === q.p) openStop(q.s); else hero.lock = 0; }
  }
}
// The chest's stars (one per correct answer) rise out in turn, STAR_GAP apart, and join a ring turning above it.
// The results wait until the last star has joined and the whole ring has turned for a moment.
const STAR_AT = .8, STAR_GAP = .09, STAR_RISE = .7, RING_REST = 1.5;
const resultsAt = (n) => (n && !reduce ? STAR_AT + (n - 1) * STAR_GAP + STAR_RISE + RING_REST : 2.6);
function tickWin(dt) {
  const w = game.win; if (!w) return;
  w.t += dt;
  if (!w.open && w.t > .7) { w.open = true; puff(summit.x, summit.y + 14, 26, 'goldlit', 190, 150); say('The chest opens.'); }
  if (w.open && !reduce && Math.random() < dt * 9) puff(summit.x + (Math.random() - .5) * 26, summit.y + 12, 1, 'goldlit', 20, 70);
  if (!w.shown && w.t > resultsAt(w.stars) && !anyDialogOpen()) { w.shown = true; showWin(); }
}
// A new climb: new islands, unless a seed is given (?dev's layout row keeps the islands and changes the questions)
function newClimb(seed) {
  if (seed == null) { const s = Number(params.get('seed')); seed = params.has('seed') && Number.isFinite(s) ? s : Math.floor(Math.random() * 1e6); }
  clearClimb(seed); dealDeck(); buildPips();
}
function clearClimb(seed) {
  buildWorld(seed);
  game.lamps.fill(false); game.pending = null; game.time = 0; game.won = false; game.win = null;
  quiz.results = new Array(total).fill(null); quiz.deck = new Array(total).fill(null);
  fx.length = 0; putHero(null); hero.face = 1; $('resultsBtn').hidden = true;
}

/* ==== SECTION: Saved climbs ==== */
// "sky-climb.climb": { version, slots: { normal, hard } }, each slot { seed, layout, topics, lamps, time, won, deck }; deck
// holds [question id, choice order, pick or null, hint used] for each question. Where the hero stands isn't saved: he
// reopens at his last lantern, so the time since that lantern isn't either. The islands are rebuilt from the seed, and
// lantern ledges keep their heights if a level is retuned, so an old save still fits.
// The slots are also kept in memory, so switching levels loses nothing when storage is blocked or under ?seed.
const SAVE_KEY = 'sky-climb.climb', SAVE_VERSION = 1, SEEDED = params.has('seed'), slotMem = {};
function savedSlots() {
  const d = !SEEDED && UI && UI.store ? UI.store.get(SAVE_KEY, null) : null;
  return d && d.version === SAVE_VERSION && d.slots && typeof d.slots === 'object' ? d.slots : {};
}
function putSlot(slot) {                                          // null drops the level's save
  // A climb with ?dev's own islands or question layout isn't kept
  if (CONFIG.DIFF !== CONFIG.LEVELS[level] || layout.join() !== Q_AT.join()) return;
  slotMem[level] = slot;
  if (SEEDED || !UI || !UI.store) return;
  const slots = savedSlots(); if (slot) slots[level] = slot; else delete slots[level];
  UI.store.set(SAVE_KEY, { version: SAVE_VERSION, slots: slots });
}
// The course and topics the unanswered questions were dealt from
function topicsSig() {
  if (!picker) return '';
  const t = picker.topics(); return [UI.course.get(), t.view, t.ids.slice().sort().join(), picker.unitExam()].join('|');
}
function saveClimb() {
  putSlot({ seed: worldSeed, layout: layout.join(), topics: topicsSig(), lamps: game.lamps.slice(), time: Math.round(game.time), won: game.won,
    deck: quiz.deck.map((it) => it && [it.q.id, it.order, it.pick, it.hintUsed]) });
}
// Reopens a level's saved climb; false when there is none that fits. An answered question no longer in the bank comes
// back as a new, unanswered one. Unanswered questions stay the same unless the course or topics changed since.
function reopenClimb(id) {
  const s = savedSlots()[id] || slotMem[id];
  if (!s || !Number.isFinite(s.seed) || s.layout !== layout.join() || !Array.isArray(s.lamps) || s.lamps.length !== NQ || !Array.isArray(s.deck) || s.deck.length !== total) return false;
  clearClimb(s.seed);
  s.lamps.forEach((on, b) => { game.lamps[b] = !!on; });
  const same = s.topics === topicsSig(), pool = new Set((picker ? picker.pool() : BANK).map((q) => q.id));
  s.deck.forEach((d, i) => {
    if (!Array.isArray(d)) return;
    const q = BANK.find((x) => x.id === d[0]), answered = [0, 1, 2, 3].includes(d[2]);
    if (!q || !Array.isArray(d[1]) || d[1].slice().sort().join() !== '0,1,2,3' || (!answered && !(same && pool.has(q.id)))) return;
    const it = { q: q, order: d[1].slice(), pick: answered ? d[2] : null, hintUsed: !!d[3], seen: new Set(answered ? [d[2], q.answer] : []) };
    quiz.deck[i] = it; if (answered) quiz.results[i] = it;
  });
  dealDeck(true); game.time = Number(s.time) || 0;
  if (s.won) {
    // Already finished: the chest is open, the whole ring is out, and the results wait for their button
    const stars = quiz.results.filter((it) => it && isRight(it)).length;
    game.won = true; game.win = { t: resultsAt(stars), open: true, shown: true, stars: stars, line: null }; $('resultsBtn').hidden = false;
  }
  putHero(s.won ? summit : checkpoint()); buildPips();
  return true;
}
// ↺, Play again and new topics at the summit: a fresh climb in place of this one
function startOver() { putSlot(null); newClimb(); say('New climb started.'); }

/* ==== SECTION: Questions ==== */
const TOPICS = window.APPSYCH_TOPICS, PICKER = window.APPSYCH_TOPIC_PICKER;
// Every active question; the picker keeps the chosen course's (so a course change needs no reload)
const BANK = TOPICS ? TOPICS.questions() : [];
const courseBank = () => { const c = UI && UI.course ? TOPICS.questions(UI.course.get()) : BANK; return c.length ? c : BANK; };
const LETTERS = ['A', 'B', 'C', 'D'];
const quiz = { deck: [], results: [], cur: -1, openedAt: 0 };   // cur: index of the question on screen (newClimb sizes the arrays)
let picker = null;
const quizOn = () => BANK.length > 0 && !(DEV && $('devNoQ').checked);
const isRight = (it) => it.pick === it.q.answer;
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// item = { q, order, pick, hintUsed, seen }
//   order: original choice indexes in display order; pick: original index of the answer
//   seen: choices whose feedback is open (after answering)
function makeItem(q) {
  const order = [0, 1, 2, 3];
  return { q: q, order: q.shuffle === false ? order : shuffle(order), pick: null, hintUsed: false, seen: new Set() };
}
// Deals a question to every place in the climb (quiz.deck) not answered yet, from the chosen topics.
// Questions repeat only when the topics have fewer questions than the climb needs.
// fill: only places with no question yet (a reopened climb).
function dealDeck(fill) {
  if (!BANK.length) return;
  const kept = fill === true ? quiz.deck : quiz.results, ids = kept.filter(Boolean).map((it) => it.q.id);
  const pool = picker ? picker.pool() : BANK, used = new Set(ids);
  let fresh = shuffle(pool.filter((q) => !used.has(q.id))), repeats = fill === true && used.size < ids.length && pool.length < total;
  for (let b = 0; b < total; b++) {
    if (kept[b]) continue;
    if (!fresh.length) { fresh = shuffle(pool.length ? pool : courseBank()); repeats = true; }
    quiz.deck[b] = makeItem(fresh.pop());
  }
  setNote(repeats ? 'These topics have only ' + pool.length + (pool.length === 1 ? ' question' : ' questions') + ', so some will repeat on the climb.' : '');
}
function setNote(text, warn) {
  const n = $('note'), changed = n.textContent !== text;
  n.textContent = text; n.classList.toggle('warn', !!warn);
  if (text && changed) say(text);
}

const qDialog = $('qDialog'), winDialog = $('winDialog');
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function say(msg) { if (UI) UI.announce(msg); }
// Dialogs open through the shared helper (focus returns to the opener, then onClose puts it on the scene)
const backToScene = () => view.focus({ preventScroll: true });
const anyDialogOpen = () => !!document.querySelector('dialog[open]');

// A stop's questions come one after another in the same dialog, starting with the first not answered yet
// (so a stop left partway asks only the rest). The dialog closes only once all of them are answered.
function openStop(s) { Input.clear(); showQuestion(nextIn(s), true); }
function showQuestion(i, open) {
  quiz.cur = i; quiz.openedAt = performance.now(); renderQuestion();
  if (open) UI.openModal('qDialog', { backdropClose: false, onClose: backToScene });
  qDialog.querySelector('.sc-dlg-body').scrollTop = 0;
  $('qTitle').focus({ preventScroll: true });
}
function renderQuestion() {
  const it = quiz.deck[quiz.cur], q = it.q, answered = it.pick != null, s = stopOf(quiz.cur), last = s.at === SUMMIT;
  const more = answered && nextIn(s) >= 0;                      // answered, with more of this stop's questions to come
  $('qTitle').textContent = 'Question ' + (quiz.cur + 1) + ' of ' + total;
  $('qWhere').textContent = (last ? 'Summit · ' + TOP_FT : 'Lantern · ' + ftOf(ledges[s.at])) + ' ft' +
    (s.n > 1 ? ' · ' + (quiz.cur - s.first + 1) + ' of ' + s.n + ' here' : '');
  $('stem').textContent = q.stem;
  if (window.APPSYCH_FIGURES) APPSYCH_FIGURES.mount($('qFigure'), q.figure);
  if (window.APPSYCH_QUESTION_NOTICE) APPSYCH_QUESTION_NOTICE.mount($('qNotice'), q);
  const list = $('choices'); list.innerHTML = '';
  it.order.forEach((orig, pos) => {
    const li = el('li'), c = el('button', 'choice'), isAns = orig === q.answer, isPick = orig === it.pick;
    c.type = 'button'; c.setAttribute('data-orig', orig);
    const letter = el('span', 'letter', LETTERS[pos]); letter.setAttribute('aria-hidden', 'true'); c.appendChild(letter);
    const body = el('span', 'cbody');
    body.appendChild(el('span', 'sr-only', 'Choice ' + LETTERS[pos] + ': '));
    body.appendChild(el('span', 'ctext', q.choices[orig]));
    if (answered && (isAns || isPick)) {
      const tag = el('span', 'tag'), icon = UI.glyph(isAns ? 'check' : 'cross');
      icon.classList.add('icon'); tag.appendChild(icon);
      tag.appendChild(document.createTextNode(isAns ? (isPick ? 'Your answer: correct' : 'Correct answer') : 'Your answer: incorrect'));
      body.appendChild(tag); c.classList.add(isAns ? 'is-answer' : 'is-wrong');
    }
    c.appendChild(body); li.appendChild(c);
    const open = answered && it.seen.has(orig);
    if (answered) c.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { const fb = el('p', 'fb ' + (isAns ? 'good' : 'bad'), q.feedback[orig]); fb.id = 'fb-' + pos; c.setAttribute('aria-controls', fb.id); li.appendChild(fb); }
    list.appendChild(li);
  });
  const hintBox = $('hintBox'); hintBox.hidden = !(it.hintUsed && !answered); hintBox.textContent = 'Hint: ' + q.hint;
  const ex = $('explain'); ex.hidden = !answered; ex.innerHTML = '';
  if (answered) { const p = el('p'); p.appendChild(el('strong', null, 'Explanation: ')); p.appendChild(document.createTextNode(q.explanation)); ex.appendChild(p); }
  // "Terms used in this question", only once the answer is shown
  if (window.APPSYCH_TERM_HELP) APPSYCH_TERM_HELP.mount($('termHelp'), q, answered ? it.order.map((orig, pos) => ({ letter: LETTERS[pos], orig: orig })) : null);
  const hint = $('hintBtn'); hint.hidden = answered; hint.disabled = it.hintUsed;
  hint.setAttribute('aria-expanded', it.hintUsed ? 'true' : 'false'); hint.textContent = it.hintUsed ? 'Hint shown' : 'Show hint';
  const cont = $('contBtn'); cont.disabled = !answered; cont.textContent = more ? 'Next question' : last ? 'Open the chest' : 'Keep climbing';
  $('qTip').textContent = answered ? 'Select a choice to show or hide its feedback.' : 'Pick an answer with a click or tap, or press 1–4.';
}
function choose(orig) {
  const it = quiz.deck[quiz.cur];
  if (it.pick == null) {                                         // the first pick is final
    it.pick = orig; it.seen.add(orig); it.seen.add(it.q.answer); quiz.results[quiz.cur] = it; saveClimb();
    renderQuestion(); shownHud = '';
    say(isRight(it) ? 'Correct. ' + it.q.feedback[orig]
      : 'Incorrect. The correct answer is ' + LETTERS[it.order.indexOf(it.q.answer)] + '. ' + it.q.feedback[orig]);
    $('contBtn').focus({ preventScroll: true });
  } else {                                                       // afterwards, choices open and close their feedback
    if (it.seen.has(orig)) it.seen.delete(orig); else it.seen.add(orig);
    renderQuestion();
    if (it.seen.has(orig)) say(it.q.feedback[orig]);
    const again = $('choices').querySelector('[data-orig="' + orig + '"]'); if (again) again.focus({ preventScroll: true });
  }
}
$('choices').addEventListener('click', (e) => { const b = e.target.closest('button.choice'); if (b) choose(Number(b.getAttribute('data-orig'))); });
$('hintBtn').addEventListener('click', () => {
  const it = quiz.deck[quiz.cur]; it.hintUsed = true; saveClimb(); renderQuestion(); say('Hint: ' + it.q.hint);
  const first = $('choices').querySelector('button.choice'); if (first) first.focus({ preventScroll: true });
});
$('contBtn').addEventListener('click', () => {
  const next = quiz.cur < 0 ? -1 : nextIn(stopOf(quiz.cur));
  if (next >= 0) showQuestion(next); else UI.closeModal('qDialog');
});
// Esc can't skip a question; once the stop's last one is answered, Esc works like "Keep climbing"
qDialog.addEventListener('cancel', (e) => { if (quiz.cur < 0 || nextIn(stopOf(quiz.cur)) >= 0) e.preventDefault(); });
qDialog.addEventListener('close', () => {
  const s = quiz.cur < 0 ? null : stopOf(quiz.cur); quiz.cur = -1; hero.lock = 0; Input.clear();
  if (s && nextIn(s) < 0) { if (s.at === SUMMIT) { if (!game.won) startVictory(); } else lightLamp(s.at); }
});
// Number keys answer. Letters don't: A and D also steer the hero.
document.addEventListener('keydown', (e) => {
  if (!qDialog.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  const pos = '1234'.indexOf(e.key);
  if (pos < 0 || performance.now() - quiz.openedAt < 350) return;
  const b = $('choices').querySelectorAll('button.choice')[pos];
  if (b) { e.preventDefault(); b.click(); }
});

/* ==== SECTION: Summit results ==== */
// Finished results: the most correct answers for each platforming difficulty (setting keys are saved: never change them)
const LEVEL_NAMES = { normal: 'Normal', hard: 'Hard' };
const bestText = (value, info) => value + '\u00a0/\u00a0' + (info.total || Q_MAX);   // never broken across lines
const results = window.APPSYCH_RESULTS && UI ? APPSYCH_RESULTS.create({
  id: 'sky-climb', name: 'Sky Climb',
  settings: Object.keys(LEVEL_NAMES).map((k) => ({ key: k, label: LEVEL_NAMES[k] + ' platforming' })),
  best: { label: 'Most correct answers', format: bestText },
  empty: 'Reach the summit to see your best climb here.'
}) : null;
// Under the summit results: the line from the moment the climb was recorded, or (a reopened climb) the best as it stands
function bestLine() {
  if (game.win.line || !results) return game.win.line || '';
  const b = SEEDED || DEV ? null : results.best(level);
  return b ? 'Most correct answers (' + LEVEL_NAMES[level] + ' platforming): ' + bestText(b.value, b.info || {}) + (b.hints ? ' with hints' : '') : '';
}
function fmtTime(s) { const r = Math.round(s); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); }
let pickAfter = false;                                            // Change topics: the picker opens once this window has closed
function showWin() {
  const items = quiz.results.filter(Boolean), right = items.filter(isRight).length, hints = items.filter((it) => it.hintUsed).length;
  $('winText').textContent = !items.length ? 'You climbed all ' + TOP_FT + ' feet and opened the chest.'
    : right === items.length ? 'A perfect climb: the chest held a star for every question.'
    : 'The chest held ' + right + (right === 1 ? ' star' : ' stars') + ', one for each question you answered correctly.';
  const stats = $('winStats'); stats.innerHTML = '';
  [['Correct', right + ' / ' + items.length], ['Climb time', fmtTime(game.time)], ['Hints used', String(hints)], ['Platforming', LEVEL_NAMES[level]]].forEach((t) => {
    const d = el('div', 'stat'); d.appendChild(el('span', null, t[0])); d.appendChild(el('strong', null, t[1])); stats.appendChild(d);
  });
  $('winBest').textContent = bestLine(); $('winBest').hidden = !$('winBest').textContent;
  const list = $('winList'); list.innerHTML = '';
  quiz.results.forEach((it, i) => {
    if (!it) return;
    const li = el('li'), d = el('details'), s = el('summary'), ok = isRight(it);
    s.appendChild(el('span', 'res-n', String(i + 1)));
    s.appendChild(el('span', 'res-stem', it.q.stem));
    const badge = el('span', 'badge ' + (ok ? 'correct' : 'wrong')), icon = UI.glyph(ok ? 'check' : 'cross');
    badge.appendChild(icon); badge.appendChild(document.createTextNode(ok ? 'Correct' : 'Incorrect'));
    s.appendChild(badge); d.appendChild(s);
    const more = el('div', 'res-more');
    const line = (label, text) => { const p = el('p'); p.appendChild(el('strong', null, label)); p.appendChild(document.createTextNode(text)); more.appendChild(p); };
    if (!ok) line('Your answer: ', it.q.choices[it.pick]);
    line('Correct answer: ', it.q.choices[it.q.answer]);
    line('Explanation: ', it.q.explanation);
    d.appendChild(more); li.appendChild(d); list.appendChild(li);
  });
  Input.clear(); pickAfter = false; UI.openModal('winDialog', { onClose: () => { if (pickAfter) picker.open(); else backToScene(); } });
  winDialog.querySelector('.sc-dlg-body').scrollTop = 0;
  $('winH').focus({ preventScroll: true });
  say('You reached the summit. ' + right + ' of ' + items.length + ' correct.');
}
$('stayBtn').addEventListener('click', () => UI.closeModal('winDialog'));
$('againBtn').addEventListener('click', () => { UI.closeModal('winDialog'); startOver(); });
$('winTopicsBtn').addEventListener('click', () => { pickAfter = true; UI.closeModal('winDialog'); });
winDialog.addEventListener('close', () => Input.clear());
$('resultsBtn').addEventListener('click', () => { if (game.won && !anyDialogOpen()) showWin(); });

/* ==== SECTION: Render ==== */
const cv = $('cv'), out = cv.getContext('2d'), view = $('view');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
const g = buf.getContext('2d'); g.imageSmoothingEnabled = false;
// The scene is drawn at 512x320, then copied to the visible canvas at a whole-number scale so every
// world pixel is the same size on screen. The browser smooths the small remaining resize.
function fit() {
  const k = 2 * clamp(Math.ceil(view.clientWidth * (window.devicePixelRatio || 1) / W / 2), 1, 3);   // even, for the hero's finer pixels
  if (cv.width !== W * k) { cv.width = W * k; cv.height = H * k; }
  out.imageSmoothingEnabled = false;
}
window.addEventListener('resize', fit);
const px = (c, x, y, w, h) => { g.fillStyle = S[c]; g.fillRect(x, y, w, h); };

function drawStars(cam, t) {
  const off = Math.floor(cam * .04);
  for (const s of stars) {
    const y = (s.y + off) % (H + 8) - 4;
    if (sstep(270, 470, skyFt(cam, y)) <= s.th) continue;  // stars come out one by one with altitude
    const tw = reduce ? 0 : Math.sin(t * s.sp + s.ph);
    if (s.k === 0) { if (tw > -.82) px(s.c, s.x, y, 1, 1); }
    else if (s.k === 1) { px(s.c, s.x, y, 2, 2); if (tw > .55) { px(s.c, s.x - 1, y, 4, 1); px(s.c, s.x, y - 1, 1, 4); } }
    else { const a = tw > .3 ? 3 : 2; px(s.c, s.x - a, y, a * 2 + 1, 1); px(s.c, s.x, y - a, 1, a * 2 + 1); px('suncore', s.x - 1, y - 1, 3, 3); }
  }
}
function layer(c, y0, p, cam) { const y = Math.round(y0 + cam * p); if (y < H) g.drawImage(c, 0, y); }

// A lantern that asks questions is larger, with a roof and a "?" sign on its post, so it reads by shape, not color
function drawLantern(x, wy, lit, t, asks) {
  const y = H - (wy - Math.round(camY));
  if (asks) { drawQLantern(x, y, lit, t); return; }
  if (lit) { const gl = art.lamp[reduce ? 0 : Math.floor(t * 5) % 2]; g.drawImage(gl, x + 1 - gl.width / 2, y - 17 - gl.height / 2); }
  px('lampmetal', x, y - 12, 2, 12); px('lampmetal', x - 1, y - 1, 4, 1);
  px('lampmetal', x - 2, y - 21, 6, 9); px('lampmetal', x - 1, y - 23, 4, 2); px('lampmetal', x, y - 24, 2, 1);
  px(lit ? 'lampglow' : 'lampoff', x - 1, y - 20, 4, 7);
  if (lit) px('lampcore', x, y - 19, 2, 5); else px('lampmetal', x, y - 17, 2, 1);
}
function drawQLantern(x, y, lit, t) {
  if (lit) { const gl = art.lampQ[reduce ? 0 : Math.floor(t * 5) % 2]; g.drawImage(gl, x + 1 - gl.width / 2, y - 22 - gl.height / 2); }
  px('lampmetal', x, y - 16, 2, 16); px('lampmetal', x - 2, y - 1, 6, 1); px('lampmetal', x - 1, y - 2, 4, 1);   // post and foot
  px('lampmetal', x - 3, y - 28, 8, 12);                                                                       // body
  px('lampmetal', x - 4, y - 29, 10, 1); px('lampmetal', x - 2, y - 30, 6, 1); px('lampmetal', x, y - 32, 2, 2);  // roof and hook
  px(lit ? 'lampglow' : 'lampoff', x - 2, y - 27, 6, 10);
  if (lit) px('lampcore', x - 1, y - 25, 4, 6); else px('lampmetal', x - 2, y - 22, 6, 1);
  // The sign: a dark plank hanging from the post, with a gold "?"
  px('lampmetal', x + 2, y - 15, 2, 1); px('lampmetal', x + 3, y - 14, 8, 10);
  px('gold', x + 6, y - 12, 2, 1); px('gold', x + 5, y - 11, 1, 1); px('gold', x + 8, y - 11, 1, 2);
  px('gold', x + 7, y - 9, 1, 1); px('gold', x + 7, y - 7, 1, 1);
}
// The ring of stars: a circle seen from a little above, so an ellipse. Each star has a fixed, evenly spaced place on
// it; depth (1 at the front, -1 at the back) picks its size and layer. It turns on game.win's clock, so it stops
// with the game. Under reduced motion the stars are simply there, and still.
const RING = { rx: 64, ry: 16, up: 63, turn: 7.5, from: 20 };       // px, px, center above the summit's surface, s per turn, where stars start
function ringStars(w) {
  const list = [];
  for (let j = 0; j < w.stars; j++) {
    const u = reduce ? 1 : clamp((w.t - STAR_AT - j * STAR_GAP) / STAR_RISE, 0, 1), e = 1 - Math.pow(1 - u, 3);
    if (u <= 0) continue;
    const a = Math.PI * (.5 + 2 * j / w.stars) - (reduce ? 0 : (w.t - STAR_AT) * 2 * Math.PI / RING.turn) + .35, depth = Math.sin(a);
    list.push({ dx: Math.cos(a) * RING.rx * e, up: lerp(RING.from, RING.up - depth * RING.ry, e), depth: depth,
      size: Math.min(depth > .4 ? 2 : depth > -.4 ? 1 : 0, Math.floor(e * 4)),   // leaves the chest small
      front: depth >= 0 || e < .7 });                                            // and in front of the lid
  }
  return list.sort((p, q) => p.depth - q.depth);
}
function drawRing(list, front, x, y) {
  for (const s of list) if (s.front === front) {
    const c = art.stars[s.size], h = (c.width - 1) / 2; g.drawImage(c, Math.round(x + s.dx) - h, Math.round(y - s.up) - h);
  }
}
function drawChest(p, t) {
  const x = p.x, y = H - (p.y - Math.round(camY)), w = game.win, open = w && w.open, ring = open ? ringStars(w) : [];
  const shake = w && !w.open && !reduce ? Math.round(Math.sin(w.t * 60) * Math.min(1.5, w.t * 3)) : 0, cx = x + shake;
  drawRing(ring, false, x, y);                                    // the back of the ring, behind the beam
  if (open) { const b = art.beam[reduce ? 0 : Math.floor(t * 6) % 2]; g.drawImage(b, x - b.width / 2, y - 14 - b.height); }
  px('wooddark', cx - 14, y - 11, 28, 11);                        // body
  px('wood', cx - 13, y - 10, 26, 9); px('woodlit', cx - 13, y - 10, 26, 1); px('wooddark', cx - 13, y - 2, 26, 1);
  px('gold', cx - 10, y - 10, 3, 9); px('gold', cx + 7, y - 10, 3, 9); px('goldlit', cx - 10, y - 10, 1, 9); px('goldlit', cx + 7, y - 10, 1, 9);
  if (open) {
    px('wooddark', cx - 14, y - 26, 28, 9); px('wood', cx - 13, y - 25, 26, 7);            // lid thrown back
    px('golddark', cx - 10, y - 25, 3, 7); px('golddark', cx + 7, y - 25, 3, 7); px('gold', cx - 14, y - 26, 28, 1);
    px('golddark', cx - 12, y - 16, 24, 6); px('gold', cx - 11, y - 17, 22, 4); px('gold', cx - 8, y - 19, 15, 2);   // treasure
    px('goldlit', cx - 9, y - 17, 3, 1); px('goldlit', cx - 2, y - 19, 4, 1); px('goldlit', cx + 5, y - 16, 3, 1); px('suncore', cx, y - 18, 1, 1);
    drawRing(ring, true, x, y);                                   // the front, over the chest
  } else {
    px('wooddark', cx - 14, y - 18, 28, 8); px('wood', cx - 13, y - 17, 26, 6); px('woodlit', cx - 13, y - 17, 26, 1);   // lid
    px('gold', cx - 10, y - 17, 3, 6); px('gold', cx + 7, y - 17, 3, 6); px('goldlit', cx - 10, y - 17, 1, 6); px('goldlit', cx + 7, y - 17, 1, 6);
    px('golddark', cx - 3, y - 13, 6, 6); px('gold', cx - 2, y - 13, 4, 5); px('wooddark', cx - 1, y - 11, 2, 2);         // lock
  }
}

function render(t) {
  const cam = Math.round(camY), camFt = cam / PPF;
  const oy = Math.round(cam * SKY_P) + H - SKY_H; g.save(); g.translate(0, oy); g.fillStyle = art.sky; g.fillRect(0, -oy, W, H); g.restore();
  drawStars(cam, t);
  const moonY = Math.round(34 - (CAM_MAX - cam) * .035); if (moonY > -96) g.drawImage(art.moon, 372, moonY);
  const sunY = Math.round(34 + cam * .07);
  if (sunY < H) {
    g.globalAlpha = .75 - .45 * sstep(60, 190, camFt); g.drawImage(art.sun[1], 42, sunY); g.globalAlpha = 1;
    g.drawImage(art.sun[0], 42, sunY);
  }
  layer(art.mfar, 64, .05, cam); layer(art.mnear, 142, .08, cam);
  for (const o of art.things) {
    const y = Math.round(H * .5 + (camFt - o.ft) * PPF * o.q - o.c.height / 2);
    if (y > H || y < -o.c.height) continue;
    g.drawImage(o.c, Math.round(o.isle ? o.x : (o.x + t * o.s) % (W + o.c.width) - o.c.width), y);
  }
  for (const L of art.forest) layer(L.c, L.y, L.p, cam);
  layer(art.fg, H - FG_H, 1, cam);
  if (cam < 640) for (const f of fireflies) {                     // fireflies among the pines
    const fy = H - (f.y - cam) + Math.round(Math.sin(t * f.sp + f.ph) * 6), fxx = Math.round(f.x + Math.sin(t * f.sp * .7 + f.ph * 2) * 14);
    if (fy < 0 || fy > H || (!reduce && Math.sin(t * 1.7 + f.ph) < -.2)) continue;
    px('firefly', fxx, fy, 1, 1); if (Math.sin(t * 3 + f.ph) > .4) px('firefly', fxx - 1, fy, 3, 1);
  }
  for (const p of plats) {
    const y = H - (p.y - cam); if (y - UP + p.spr.height <= 0 || y > H + 44) continue;   // skip only when wholly off screen (the rock hangs below the surface)
    g.drawImage(p.spr, Math.round(p.x - p.w / 2), y - UP);
    if (p.kind === 'ledge') drawLantern(lampX(p), p.y, game.lamps[p.band], t, quizOn() && layout[p.band] > 0);
    else if (p === summit) { drawLantern(p.x - 44, p.y, true, t); drawLantern(p.x + 42, p.y, true, t + .1); drawChest(p, t); }
  }
  const hx = Math.round(hero.x), hy = H - (Math.round(hero.y) - cam), f = frameOf(hero.anim, hero.animT);
  const rim = DEV && !$('devRim').checked ? 0 : sstep(230, 330, (hero.y - GROUND) / PPF) * .6;
  const flame = LAMP_AT[f];
  if (flame) { const gl = art.lamp[reduce ? 0 : Math.floor(t * 5) % 2]; g.globalAlpha = .75; g.drawImage(gl, hx + Math.round(hero.face * flame[0] / HERO_D) - gl.width / 2, hy - Math.round(flame[1] / HERO_D) - gl.height / 2); g.globalAlpha = 1; }
  for (const p of fx) px(p.c, Math.round(p.x), H - (Math.round(p.y) - cam), p.s, p.s);
  const e = 1 / HERO_D;
  out.drawImage(buf, 0, 0, cv.width, cv.height);
  // The hero goes on top at his own finer detail (drawSprite)
  if (rim > 0) { out.globalAlpha = rim; for (const d of [[-e, 0], [e, 0], [0, -e], [0, e]]) drawSprite(f, hx + d[0], hy + d[1], hero.face, rimSheet); out.globalAlpha = 1; }
  drawSprite(f, hx, hy, hero.face);
  if (DEV && $('devBox').checked) {
    const k = cv.width / W; out.strokeStyle = S.hitbox; out.lineWidth = k;
    out.strokeRect((hx - CONFIG.BOXW / 2 + .5) * k, (hy - CONFIG.BOXH + .5) * k, (CONFIG.BOXW - 1) * k, (CONFIG.BOXH - 1) * k);
  }
}

/* ==== SECTION: UI ==== */
const gate = $('gate'), gateText = $('gateText'), altEl = $('alt'), zoneEl = $('zone'), pips = $('pips');
const ZONES = [[0, 'Forest floor'], [35, 'Golden hour'], [110, 'Sunset'], [210, 'Dusk'], [310, 'Twilight'], [410, 'Starry night']];
let shownHud = '', ready = false;
// One pip per question, grouped by stop (data-gap starts each group after the first); rebuilt with each new climb
function buildPips() {
  pips.innerHTML = '';
  stops.forEach((s, k) => {
    for (let j = 0; j < s.n; j++) { const li = el('li', null, String(s.first + j + 1)); if (k && !j) li.dataset.gap = ''; pips.appendChild(li); }
  });
  shownHud = '';
  if (DEV) buildDevStops();
}
function hud() {
  const ft = clamp(Math.round((hero.y - GROUND) / PPF), 0, TOP_FT); let z = ZONES[0][1]; for (const q of ZONES) if (ft >= q[0]) z = q[1];
  const marks = quiz.results.map((it) => (it ? (isRight(it) ? 'c' : 'w') : '-')).join('');
  const s = ft + '|' + z + '|' + marks;
  if (s !== shownHud) {
    shownHud = s; altEl.textContent = ft + ' ft'; zoneEl.textContent = z;
    let done = 0, right = 0;
    quiz.results.forEach((it, i) => {
      const li = pips.children[i]; if (it) { done++; if (isRight(it)) right++; }
      li.className = it ? (isRight(it) ? 'correct' : 'wrong') : ''; li.replaceChildren(it ? UI.glyph(isRight(it) ? 'check' : 'cross') : String(i + 1));
    });
    pips.setAttribute('aria-label', !total ? 'No questions on this climb'
      : 'Questions: ' + (done ? done + ' of ' + total + ' answered, ' + right + ' correct' : 'none answered yet, ' + total + ' in all'));
    if (DEV) devStopBoxes.forEach((b) => { b.box.checked = quiz.results.slice(b.s.first, b.s.first + b.s.n).every((it) => it && isRight(it)); });
  }
  if (DEV) {
    $('devOut').textContent = $('devBox').checked ? 'vx ' + hero.vx.toFixed(0) + '  vy ' + hero.vy.toFixed(0) + '  ground ' + (hero.onGround ? 'yes' : 'no') +
      '  last jump ' + hero.measured.toFixed(0) + ' px  seed ' + worldSeed : 'seed ' + worldSeed;
  }
}

view.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const k = KEYS[e.key];
  if (k) { Input.keys[k] = 1; e.preventDefault(); }
  else if ((e.key === 'r' || e.key === 'R') && !e.repeat) warp();
  else if (e.key === 'Escape') view.blur();
});
view.addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k) { Input.keys[k] = 0; e.preventDefault(); } });
view.addEventListener('pointerdown', () => view.focus({ preventScroll: true }));
view.addEventListener('blur', () => Input.clear());
window.addEventListener('blur', () => Input.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) Input.clear(); });
function touchBtn(id, k) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); view.focus({ preventScroll: true });       // the scene keeps focus, so the game keeps running
    Input.touch[k] = 1; b.classList.add('on');
    try { b.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => { Input.touch[k] = 0; b.classList.remove('on'); }));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
touchBtn('tl', 'left'); touchBtn('tr', 'right'); touchBtn('tj', 'jump');

$('warpBtn').addEventListener('click', () => { if (ready) warp(); view.focus({ preventScroll: true }); });
// ↺ starts a new climb. With progress to lose it asks first (a finished climb has none; the game is paused while it asks)
const restartBtn = $('restartBtn');
const hasProgress = () => !game.won && (game.lamps.some(Boolean) || quiz.results.some(Boolean) || hero.y > GROUND + PPF);
restartBtn.addEventListener('click', () => {
  if (!ready || anyDialogOpen()) return;
  if (!hasProgress()) { startOver(); backToScene(); return; }
  Input.clear();
  UI.confirm({
    title: 'Start a new climb?',
    text: "You'll start again on the forest floor with new islands. Your lanterns and answers on this climb won't be kept.",
    ok: 'Start over', cancel: 'Keep climbing', onAnswer: (yes) => { if (yes) startOver(); backToScene(); }
  });
});

// Platforming difficulty (CONFIG.LEVELS). A link's choice wins over the one saved on the device; the address carries it only
// when it isn't Normal. Each level keeps its own climb (Saved climbs), so a change opens the other one and never asks.
let level = 'normal', devLevel = null;   // devLevel: ?dev's difficulty row follows the setting
const levelBtns = Array.from(document.querySelectorAll('#levelSeg button'));
function useLevel(id) {
  level = id; CONFIG.DIFF = CONFIG.LEVELS[id];
  levelBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === id)));
  const q = location.search.replace(/^\?/, '').split('&').filter((x) => x && !/^platforming(=|$)/.test(x));
  if (id !== 'normal') q.push('platforming=' + id);
  try { history.replaceState(history.state, '', location.pathname + (q.length ? '?' + q.join('&') : '') + location.hash); } catch (e) { /* some browsers block this on file:// */ }
  if (devLevel) devLevel();
}
const knownLevel = (id) => (Object.prototype.hasOwnProperty.call(CONFIG.LEVELS, id) ? id : null);
useLevel(knownLevel(params.get('platforming')) || knownLevel(UI && UI.store ? UI.store.get('sky-climb.platforming', '') : '') || 'normal');
levelBtns.forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.level;
  if (!ready || anyDialogOpen() || (id === level && CONFIG.DIFF === CONFIG.LEVELS[id])) return;
  useLevel(id); UI.store.set('sky-climb.platforming', id);
  if (reopenClimb(id)) say('Back on your climb with ' + LEVEL_NAMES[id] + ' platforming.');
  else { newClimb(); say('New climb with ' + LEVEL_NAMES[id] + ' platforming.'); }
}));

// Full screen (the game card): the canvas follows the new size, and the scene takes focus so play goes on
if (UI && UI.fullscreen) UI.fullscreen.onChange((elm) => { requestAnimationFrame(fit); if (elm && ready) backToScene(); });

if (BANK.length && TOPICS && PICKER) {
  picker = PICKER.create({
    items: BANK, noun: ['question', 'questions'], openButton: $('topicsBtn'), summary: $('topicSummary'),
    intro: 'Questions on the climb are drawn from the topics you check. Questions you have already answered stay as they are.',
    // New topics on a finished climb start the next one; on a climb under way only the unanswered questions change
    confirmChange: (proceed) => { const fresh = game.won; proceed(); if (fresh) { startOver(); backToScene(); } },
    onChange: () => { dealDeck(); if (ready && hasProgress()) saveClimb(); }
  });
} else {
  $('winTopicsBtn').hidden = true;
  $('topicsBtn').disabled = true; $('topicSummary').textContent = BANK.length ? 'All topics' : 'No questions';
  if (!BANK.length) setNote("The question bank didn't load, so this climb has no questions. Check that shared/data/questions.js exists.", true);
}

if (DEV) {
  $('dev').hidden = false;
  [0, 45, 95, 145, 195, 245, 295, 345, 395, 445, 495].forEach((ft) => {
    const b = el('button', 'btn ghost', ft + ' ft'); b.type = 'button';
    b.addEventListener('click', () => { putHero(ft ? plats.find((q) => q.y >= GROUND + ft * PPF) || summit : null); view.focus({ preventScroll: true }); });
    $('devJumps').appendChild(b);
  });
  Object.keys(FG_STYLES).forEach((k) => { const o = el('option', null, FG_STYLES[k].name); o.value = k; $('devTrees').appendChild(o); });
  $('devTrees').value = FG_STYLE;
  $('devTrees').addEventListener('change', () => { art.fg = buildForeground($('devTrees').value); view.focus({ preventScroll: true }); });
  buildDevLayout();
}

// ?dev: the question layout row. One 0–3 menu per lantern and the summit, filled from the layout in use;
// "New climb with this layout" deals the same islands again with it. Not saved and not in the address, so
// every load starts from Q_AT; the line under the row is the layout, written as Q_AT is.
function buildDevLayout() {
  const wrap = $('devLayoutSel'), sels = [];
  for (let at = 0; at <= SUMMIT; at++) {
    const lab = el('label'), sel = el('select');
    lab.appendChild(document.createTextNode(at === SUMMIT ? 'Summit' : ledgeFt(at) + ' ft'));
    for (let n = 0; n <= Q_PER_MAX; n++) { const o = el('option', null, String(n)); o.value = String(n); sel.appendChild(o); }
    sel.value = String(layout[at] || 0); sel.addEventListener('change', show);
    lab.appendChild(sel); wrap.appendChild(lab); sels.push(sel);
  }
  const counts = () => sels.map((x) => Number(x.value));
  function show() {
    const c = counts(), sum = c.reduce((a, b) => a + b, 0), over = sum > Q_MAX;
    $('devTotal').textContent = 'Total ' + sum + ' / ' + Q_MAX + (over ? ': too many' : '');
    $('devTotal').classList.toggle('warn', over);
    $('devApply').disabled = over;
    $('devLine').textContent = 'Q_AT = [' + c.join(', ') + ']';
  }
  $('devApply').addEventListener('click', () => {
    if (anyDialogOpen()) return;
    setLayout(counts()); newClimb(worldSeed); say('New climb with ' + total + ' questions.'); view.focus({ preventScroll: true });
  });
  show();
}
// ?dev: the difficulty row, for trying other islands. A preset (the player's two levels) fills one number field per
// setting, and Rebuild deals the same islands' seed again with those values. Not saved and not in the address; choosing a
// platforming difficulty puts that level back. The line under the row lists the values. The controls aren't here
// (CONFIG.LEVELS), nor are jump height and run speed: the islands are placed from the measured jump, so changing those
// only rescales the climb.
// Each setting: [name, label, lowest, highest, field step], with a value at the ground and one at the summit.
const DIFF_FIELDS = [
  ['RISE', 'Height between islands (px)', 60, 104, 1], ['GAP_MIN', 'Smallest gap (share of the farthest jump)', 0, .98, .01],
  ['GAP_MAX', 'Largest gap (share of the farthest jump)', 0, .98, .01], ['WIDTH', 'Island width (px)', 36, 160, 2],
  ['LEDGE', 'Lantern ledge width (px)', 60, 200, 2], ['TURN', 'Chance the path doubles back', 0, 1, .05]
];
const copyDiff = (d) => Object.fromEntries(DIFF_FIELDS.map((f) => [f[0], d[f[0]].slice()]));
const DIFF_PRESETS = { Normal: copyDiff(CONFIG.LEVELS.normal), Hard: copyDiff(CONFIG.LEVELS.hard) };
function buildDevDiff() {
  const sel = $('devPreset'), table = $('devDiffRows'), inputs = [];
  const field = (f, i, name) => {
    const n = el('input'); n.type = 'number'; n.min = f[2]; n.max = f[3]; n.step = f[4]; n.setAttribute('aria-label', name);
    // A value outside the limits (or none) goes to the nearest one, so every climb can still be finished
    n.addEventListener('change', () => { n.value = String(clamp(n.value === '' ? f[2] : Number(n.value), f[2], f[3])); show(); });
    inputs.push({ n: n, name: f[0], i: i }); return n;
  };
  DIFF_FIELDS.forEach((f) => {
    const tr = el('tr'), th = el('th', null, f[1]); th.scope = 'row'; tr.appendChild(th);
    ['ground', 'summit'].forEach((at, i) => { const td = el('td'); td.appendChild(field(f, i, f[1] + ', ' + at)); tr.appendChild(td); });
    table.appendChild(tr);
  });
  const fill = (v) => inputs.forEach((f) => { f.n.value = String(v[f.name][f.i]); });
  const read = () => { const v = {}; inputs.forEach((f) => { (v[f.name] = v[f.name] || [])[f.i] = Number(f.n.value); }); return v; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const nameOf = (v) => Object.keys(DIFF_PRESETS).find((k) => same(DIFF_PRESETS[k], v)) || 'Custom';
  const line = (v) => nameOf(v) + ': ' + Object.keys(v).map((k) => k + ' [' + v[k].join(', ') + ']').join(', ');
  function show() {
    const v = read(), playing = copyDiff(CONFIG.DIFF), J = jumpProfile(), spare = (i) => Math.round((1 - Math.max(v.GAP_MIN[i], v.GAP_MAX[i])) * J.farthest(v.RISE[i]));
    sel.value = nameOf(v); $('devDiffLine').textContent = line(v);
    $('devSpare').textContent = 'Room to spare on the largest gaps: ' + spare(0) + ' px at the ground, ' + spare(1) + ' px at the summit.';
    $('devPlaying').textContent = 'Playing: ' + nameOf(playing) + (same(v, playing) ? '' : '. Press Rebuild to play these values');
  }
  Object.keys(DIFF_PRESETS).concat('Custom').forEach((k) => { const o = el('option', null, k); o.value = k; o.disabled = o.hidden = k === 'Custom'; sel.appendChild(o); });
  sel.addEventListener('change', () => { fill(DIFF_PRESETS[sel.value]); show(); });
  $('devRebuild').addEventListener('click', () => {
    if (anyDialogOpen()) return;
    CONFIG.DIFF = read();
    newClimb(worldSeed); show(); say('New climb: ' + nameOf(read()) + ' platforming.'); view.focus({ preventScroll: true });
  });
  devLevel = () => { fill(copyDiff(CONFIG.DIFF)); show(); }; devLevel();
}
if (DEV) buildDevDiff();
// ?dev: one box per lantern that asks. Checking it answers that lantern's questions correctly and lights it
// (the summit's box doesn't open the chest: land there); unchecking clears them. hud() keeps each box showing
// whether all of its questions are correct, however they were answered.
let devStopBoxes = [];
function buildDevStops() {
  const wrap = $('devStops'); wrap.innerHTML = ''; devStopBoxes = [];
  wrap.hidden = !BANK.length || !stops.length;
  wrap.appendChild(el('span', null, 'Answer correctly:'));
  stops.forEach((s) => {
    const lab = el('label'), box = el('input'); box.type = 'checkbox';
    box.addEventListener('change', () => { devAnswer(s, box.checked); view.focus({ preventScroll: true }); });
    lab.appendChild(box); lab.appendChild(document.createTextNode((s.at === SUMMIT ? 'Summit' : ledgeFt(s.at) + ' ft') + ' (' + s.n + ')'));
    wrap.appendChild(lab); devStopBoxes.push({ s: s, box: box });
  });
}
function devAnswer(s, on) {
  for (let i = s.first; i < s.first + s.n; i++) {
    const it = quiz.deck[i]; if (!it) continue;
    if (on) { it.pick = it.q.answer; it.seen = new Set([it.q.answer]); quiz.results[i] = it; }
    else { it.pick = null; it.seen = new Set(); it.hintUsed = false; quiz.results[i] = null; }
  }
  if (s.at !== SUMMIT) { if (on) lightLamp(s.at, true); else game.lamps[s.at] = false; }
  saveClimb();
  shownHud = '';
}

/* ==== SECTION: Main loop ==== */
let last = 0, acc = 0;
function frame(now) {
  const t = now / 1000, dt = Math.min(.1, (now - last) / 1000); last = now;
  const busy = anyDialogOpen(), live = !busy && document.activeElement === view;   // the game waits unless the scene has focus
  gate.hidden = live || busy;
  if (live) {
    gateText.textContent = 'Click to keep climbing';
    sync(); acc += dt; let n = 0;
    while (acc >= CONFIG.STEP && n < 14) { step(CONFIG.STEP); acc -= CONFIG.STEP; n++; }
    if (n === 14) acc = 0;
    tickGame(dt); animate(dt); tickWin(dt);
  } else Input.state.jumpPressed = 0;
  updateCam(dt); tickFx(dt); render(t); hud();
  requestAnimationFrame(frame);
}
function start() {
  buildArt(); buildRim();
  const back = reopenClimb(level); if (!back) newClimb();
  fit(); ready = true; restartBtn.disabled = false;
  gateText.textContent = back ? 'Click to keep climbing' : 'Click to play';
  last = performance.now(); requestAnimationFrame(frame);
}
img.onload = () => requestAnimationFrame(() => setTimeout(start, 0));
img.onerror = () => { gateText.textContent = 'Could not load assets/keeper-sheet.png'; };
img.src = 'assets/keeper-sheet.png';
})();
