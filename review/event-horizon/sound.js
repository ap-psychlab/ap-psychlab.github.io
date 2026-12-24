/* Event Horizon — the sound effects, made with Web Audio (no files).
   script.js calls APPSYCH_EVENT_HORIZON.sound(E) once; sound.play(name) plays one of SOUNDS if the site's sound setting
   is on and the browser allows it (APPSYCH_UI.sound.playable(): the audio context is made the first time one plays, never
   before the page's first click). sound.hold(true) freezes whatever is playing while the game is stopped.
   A sound is a list of parts:
     { f, to, at, d, v, w }       a tone: frequency (sliding to `to`), start and length in seconds, volume, waveform
     { n, to, at, d, v }          noise through a band around n Hz (sliding to `to`)                                   */
(window.APPSYCH_EVENT_HORIZON = window.APPSYCH_EVENT_HORIZON || {}).sound = function (E) {
'use strict';
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const SOUNDS = {
  start: [{ f: 220, to: 440, d: .35, v: .1 }, { f: 330, to: 660, at: .1, d: .4, v: .08 }],
  // a system fails: a two-tone alarm, twice
  failure: many(4, (i) => ({ f: i % 2 ? 440 : 587, at: i * .2, d: .19, v: .09, w: 'square' })),
  open: [{ n: 700, to: 2200, d: .28, v: .16 }, { f: 130, to: 210, d: .25, v: .1 }],
  shut: [{ n: 1800, to: 500, d: .2, v: .1 }, { f: 150, to: 70, at: .12, d: .14, v: .16 }],
  denied: [{ f: 160, d: .13, v: .1, w: 'square' }, { f: 120, at: .16, d: .2, v: .1, w: 'square' }],
  paid: [{ f: 988, d: .08, v: .1 }, { f: 740, at: .08, d: .14, v: .1 }],
  right: [{ f: 660, d: .1, v: .13 }, { f: 880, at: .09, d: .1, v: .13 }, { f: 1320, at: .18, d: .24, v: .12 }],
  wrong: [{ f: 220, to: 196, d: .18, v: .08, w: 'sawtooth' }, { f: 165, to: 131, at: .18, d: .3, v: .08, w: 'sawtooth' }],
  // a repair: ratchet clicks for as long as it takes
  repair: many(12, (i) => ({ n: 2400 + (i % 3) * 500, at: i * .24, d: .04, v: .14 })),
  fixed: [{ f: 392, d: .12, v: .12 }, { f: 523, at: .11, d: .12, v: .12 }, { f: 784, at: .22, d: .34, v: .12 }],
  warn: [{ f: 880, d: .12, v: .1, w: 'square' }, { f: 880, at: .22, d: .12, v: .1, w: 'square' }],
  tick: [{ f: 1000, d: .05, v: .09, w: 'square' }],
  bf: [{ f: 190, to: 150, d: .09, v: .07, w: 'square' }, { f: 230, to: 180, at: .1, d: .1, v: .07, w: 'square' }],   // B.F. 9000 speaks
  crew: [{ f: 520, to: 600, d: .06, v: .07 }, { f: 600, to: 560, at: .07, d: .07, v: .07 }],                          // someone on the crew speaks
  won: [{ n: 300, to: 5000, d: 1.4, v: .2 }, { f: 110, to: 880, d: 1.3, v: .12 }, { f: 523, at: 1.3, d: .6, v: .1 }, { f: 784, at: 1.3, d: .7, v: .1 }],
  lost: [{ f: 220, to: 30, d: 1.8, v: .2 }, { n: 900, to: 90, d: 1.8, v: .2 }]
};
const S = E.UI.sound;
let ctx = null, out = null, hiss = null, held = false;
function play(name) {
  if (held || !S.playable()) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const b = hiss.getChannelData(0);
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    SOUNDS[name].forEach(part);
  } catch (e) { /* sound is optional */ }
}
function part(p) {
  const t = ctx.currentTime + .01 + (p.at || 0), end = t + p.d, g = ctx.createGain();
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(p.v, t + Math.min(.015, p.d / 3));
  g.gain.exponentialRampToValueAtTime(.0001, end);
  g.connect(out);
  let src, param;
  if (p.n) {
    src = ctx.createBufferSource(); src.buffer = hiss;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; param = f.frequency;
    src.connect(f); f.connect(g);
  } else { src = ctx.createOscillator(); src.type = p.w || 'triangle'; param = src.frequency; src.connect(g); }
  param.setValueAtTime(p.n || p.f, t);
  if (p.to) param.exponentialRampToValueAtTime(p.to, end);
  src.start(t); src.stop(end + .02);
}
function hold(on) {
  held = on;
  if (!ctx) return;
  if (on) ctx.suspend(); else ctx.resume();
}
S.onChange((on) => { if (on && !held) play('fixed'); });   // a sample when the player turns sound on
return { play, hold, names: Object.keys(SOUNDS) };
};
