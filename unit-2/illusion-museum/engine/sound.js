/* Hall of Illusions — engine part "sound": everything you hear, made in code with Web Audio (no files).
   It plays only while the site's sound setting is on (APPSYCH_UI.sound; the Sound button along the top) and the page
   has had a click, tap or key press; the audio is made the first time it may play. It stops, faded, when
   sound is turned off, while anything covers the page (APPSYCH_UI.pause) and in a hidden tab.
   Always there, each as loud as the place asks (MIX): the hush of a big stone room; wind; crickets at night. How much of the outdoors
   is heard in a room is its air (registry.js, ROOM air: 1 in the open garden, some in the rotunda under the hole in its
   dome, none in a wing). In the second place there is only a little wind.
   Now and then: a bird by day, an owl at night, as often as the place has air (NOW_AND_THEN: seconds between them).
   The crickets (CRICKETS) are a handful, each with its own pitch, side and distance. Each sings for a while and then rests, for
   as long as chance says, and every chirp is made when its time comes, a little ahead of being heard (sing()), so
   nothing in it loops; now and then all of them rest at once.
   As things happen: her footsteps, on the frames her feet come down (traveler.js, stride()), on stone or on soft
   ground (ROOM soft, and the second place's soft()); the dial's stone turning, while day and night change and she is near it; and sfx(name),
   which other parts and exhibits (ctx.sfx) call: "fox" (it starts to speak), "ring" (a bell struck twice, off to one side; n, from −1, the left, to 1: the
   shell game), "shard" (one is taken, or a puzzle's token is found), "notch" (one lands in the
   moon circle, or a token is put in its place; n, how many are in), "beacon", "clunk" and "lamp" (the basement's sound in the dark, its lever, a lamp coming on: engine/basement.js), "bump" (she walks into something solid that didn't look it).
   FOR EXHIBITS (sctx.sound, E.ear): an exhibit's own sounds go straight out, past the museum's echo and its limiter, so what is
   heard is what the exhibit made. They fade and stop with everything else. While an exhibit you listen to is open (EXHIBIT
   listen) the hall is silent.
     .on()        the site's setting          .live()     whether anything can be heard just now
     .open()      a new way out, { ac, out } (its audio context, and a gain to connect to), or null while not live
     .close(way)  fades it out and lets it go
     .ask(fn)     fn() once the player has had the chance to turn sound on: at once if sound is on or they've chosen before
     .turnOn()    turns the site's sound on    .onChange(fn)   fn(on) when it's turned on or off
   Footsteps, birds and bells also go through an echo (a long one indoors, hardly any outside).
   Day to night, the mix follows E.night, so the birds give way to the crickets as the light goes.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   Falling water (EXHIBIT water; FALL): heard only in its exhibit's room, louder as she comes near it.
   Pitfalls: a context made before the page's first click stays suspended and logs a warning, so nothing is made until
   playable(); a gain is moved with setTargetAtTime, never set, or it clicks.
   Where to change what: how loud each is, MIX (and ALL for everything); what each sounds like, its own function; what
   is heard where, the rooms' air and soft. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('sound', function (E, M) {
  'use strict';
  var UI = E.UI, ctl = E.ctl, S = UI && UI.sound;
  E.stepSound = stepSound; E.sfx = sfx;

  var ALL = 1.9;
  var MIX = { hush: 0.06, wind: 0.085, crickets: 0.015, bird: 0.055, owl: 0.04, stone: 0.067, soft: 0.045, grind: 0.16, bell: 0.065, beacon: 0.17, clunk: 0.2, lamp: 0.16 };
  var NIGHT_WIND = 0.37;                                     // the wind at night, as a share of the day's
  var NOW_AND_THEN = { bird: [2.5, 8], owl: [14, 34] };      // seconds from one to the next
  // each cricket: its pitch (Hz), its side (−1, the left, to 1), how loud it is for how far off it is, the highest pitch the distance
  // lets through, the seconds from one chirp to the next, and the pulses in a chirp
  var CRICKETS = [
    { f: 4310, side: -0.55, v: 0.7, dull: 9000, gap: 0.68, pulses: [2, 4] },
    { f: 4720, side: 0.7, v: 0.52, dull: 7000, gap: 0.86, pulses: [3, 4] },
    { f: 4030, side: 0.25, v: 0.32, dull: 5200, gap: 0.59, pulses: [2, 3] },
    { f: 4950, side: -0.85, v: 0.22, dull: 4800, gap: 1.04, pulses: [3, 5] },
    { f: 4490, side: 0.95, v: 0.15, dull: 4400, gap: 0.77, pulses: [2, 4] }
  ];
  var SPELL = { sing: [3, 12], rest: [8, 30] };              // seconds a cricket sings, and rests
  var AHEAD = 0.6;                                           // seconds of chirps made before they are heard
  var DIAL = { near: 3, far: 16 };                           // m from the dial: its stone is at its loudest, and not heard at all
  var FALL = { v: 0.075, near: 3, far: 15, inside: 0.5 };   // falling water: how loud it is, m from it where it's loudest and where it's gone, and its share while an exhibit is open
  var KNOCK = 0.17;                                         // how loud a bump is
  var TAU = Math.PI * 2;

  /* ---------- The sounds, on any audio context (scripted checks render them on an offline one) ---------- */
  function kit(ac) {
    var K = { ac: ac }, rate = ac.sampleRate, rnd = M.rng(41);
    K.out = ac.createGain(); K.out.gain.value = ALL;
    var limit = ac.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 6;
    K.out.connect(limit); limit.connect(ac.destination);
    K.clean = ac.createGain(); K.clean.gain.value = 1; K.clean.connect(ac.destination);   // the exhibits' own (FOR EXHIBITS)
    function buffer(secs, ch, fill) { var b = ac.createBuffer(ch, Math.round(secs * rate), rate); for (var c = 0; c < ch; c++) fill(b.getChannelData(c), c); return b; }
    // noise that falls off toward the high notes, its end eased into its start so that it loops without a seam
    var noise = buffer(6, 1, function (d) {
      var a = 0, b = 0, c = 0, n = d.length, i, f = Math.round(rate * 0.5);
      for (i = 0; i < n; i++) { var w = rnd() * 2 - 1; a = 0.997 * a + 0.03 * w; b = 0.96 * b + 0.08 * w; c = 0.7 * c + 0.12 * w; d[i] = (a + b + c) * 0.9; }
      for (i = 0; i < f; i++) { var k = i / f; d[i] = d[i] * Math.sqrt(k) + d[n - f + i] * Math.sqrt(1 - k); }
      K.loopEnd = (n - f) / rate;
    });
    function gain(v, to) { var g = ac.createGain(); g.gain.value = v; g.connect(to); return g; }
    function filter(type, f, q, to) { var x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; }
    function pan(p, to) { if (!ac.createStereoPanner) return to; var x = ac.createStereoPanner(); x.pan.value = p; x.connect(to); return x; }
    function loop(buf, to, end) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; if (end) s.loopEnd = end; s.connect(to); s.start(); return s; }
    // the echo: a second and a half of fading noise
    var room = ac.createConvolver();
    room.buffer = buffer(1.5, 2, function (d) { var y = 0; for (var i = 0; i < d.length; i++) { y += 0.35 * ((rnd() * 2 - 1) - y); d[i] = y * Math.pow(1 - i / d.length, 3.2); } });
    K.echo = gain(0, K.out); room.connect(K.echo);
    K.dry = gain(1, K.out); K.dry.connect(room);

    /* the ones that are always there: silent until level() */
    K.hush = gain(0, K.out); loop(noise, filter('lowpass', 230, 0.4, K.hush), K.loopEnd);
    K.wind = gain(0, K.out);
    (function () {   // two slow swells, never in step, move how strong it is and how high
      var swell = gain(0.6, K.wind), band = filter('bandpass', 420, 0.7, swell);
      loop(noise, band, K.loopEnd);
      [[0.067, 0.28, 90], [0.113, 0.16, 60]].forEach(function (o) {
        var osc = ac.createOscillator(); osc.frequency.value = o[0];
        osc.connect(gain(o[1], swell.gain)); osc.connect(gain(o[2], band.frequency)); osc.start();
      });
    })();
    K.crickets = gain(0, K.out);
    var chorus = CRICKETS.map(function (c) {
      return { c: c, to: filter('lowpass', c.dull, 0.5, pan(c.side, K.crickets)), next: null, until: 0, gap: c.gap };
    });
    var hump = (function () { var a = new Float32Array(17); for (var i = 0; i < 17; i++) a[i] = Math.sin(Math.PI * i / 16); return a; })();
    function chirp(t, one) {   // a few pulses, each a little louder than the last, its note sinking slightly
      var c = one.c, n = c.pulses[0] + Math.floor(Math.random() * (c.pulses[1] - c.pulses[0] + 1)), f = c.f * (0.992 + 0.016 * Math.random()), v = c.v * (0.75 + 0.25 * Math.random());
      var g = gain(0, one.to), o = ac.createOscillator(), x = t;
      o.frequency.setValueAtTime(f * 1.01, t);
      for (var i = 0; i < n; i++) {
        var long = 0.024 + 0.008 * Math.random(), top = v * (n < 2 ? 1 : 0.6 + 0.4 * i / (n - 1));
        g.gain.setValueCurveAtTime(hump.map(function (h) { return h * top; }), x, long);
        x += long + 0.011 + 0.007 * Math.random();
      }
      o.frequency.linearRampToValueAtTime(f * 0.985, x);
      o.connect(g); o.start(t); o.stop(x + 0.02); o.onended = function () { g.disconnect(); };
      K.chirps++;
    }
    K.chirps = 0;
    // every chirp from now to `to` (the audio's own time) that hasn't been made yet
    K.sing = function (to) {
      var now = ac.currentTime;
      chorus.forEach(function (one) {
        if (one.next == null || one.next < now - 1) {   // the first time, or nobody has listened for a while: somewhere in a spell or a rest
          var sings = Math.random() < SPELL.sing[1] / (SPELL.sing[1] + SPELL.rest[1]);
          one.next = now + (sings ? Math.random() * one.c.gap : between(SPELL.rest) * Math.random());
          one.until = one.next + between(SPELL.sing) * (sings ? Math.random() : 1);
        }
        while (one.next < to) {
          if (one.next >= now) chirp(one.next, one);
          one.next += one.gap * (0.82 + 0.36 * Math.random()) + (Math.random() < 0.09 ? one.gap * (0.5 + Math.random()) : 0);   // never evenly, and now and then it misses one
          if (one.next > one.until) { one.next += between(SPELL.rest); one.until = one.next + between(SPELL.sing); one.gap = one.c.gap * (0.9 + 0.25 * Math.random()); }
        }
      });
    };
    K.grind = gain(0, K.dry);
    (function () {   // stone on stone: low noise that catches and slips
      var rough = buffer(3, 1, function (d) {
        var g = 0.5, to = 0.5, y = 0;
        for (var i = 0; i < d.length; i++) { if (i % 700 === 0) to = 0.25 + 0.75 * rnd(); g += (to - g) * 0.004; y += 0.09 * ((rnd() * 2 - 1) - y); d[i] = y * g * 2.4; }
        for (i = 0; i < 2000; i++) d[i] *= i / 2000, d[d.length - 1 - i] *= i / 2000;
      });
      loop(rough, filter('lowpass', 520, 0.5, K.grind));
    })();
    K.fall = gain(0, K.dry);
    loop(noise, filter('bandpass', 950, 0.35, K.fall), K.loopEnd); loop(noise, filter('highpass', 2600, 0.4, gain(0.5, K.fall)), K.loopEnd * 0.83);   // falling water: a rush, and a hiss over it
    K.level = function (name, v, secs) { K[name].gain.setTargetAtTime(v, ac.currentTime, secs || 0.5); };

    /* the ones that come and go; t: when */
    function shape(t, up, hold, down, v, to) {
      var g = ac.createGain(); g.connect(to);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setValueAtTime(v, t + up + hold); g.gain.exponentialRampToValueAtTime(v * 0.001, t + up + hold + down); g.gain.linearRampToValueAtTime(0, t + up + hold + down + 0.01);
      return g;
    }
    function tone(t, f, secs, to, type) { var o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + secs + 0.05); return o; }
    function puff(t, secs, to, at) { var s = ac.createBufferSource(); s.buffer = noise; s.connect(to); s.start(t, at == null ? Math.random() * 4 : at, secs + 0.05); }
    K.step = function (t, soft, k) {   // k: 0 at a walk to 1 at a run
      var v = (soft ? MIX.soft : MIX.stone) * (0.65 + 0.35 * k) * (0.85 + 0.3 * Math.random()), up = 0.9 + 0.2 * Math.random();
      if (soft) { puff(t, 0.13, filter('bandpass', 1900 * up, 0.5, shape(t, 0.02, 0.01, 0.1, v * 3, K.dry))); puff(t, 0.08, filter('lowpass', 260 * up, 0.6, shape(t, 0.008, 0, 0.07, v * 0.9, K.dry))); return; }
      puff(t, 0.05, filter('bandpass', 1500 * up, 0.8, shape(t, 0.002, 0, 0.045, v * 2.2, K.dry)));      // the sole
      puff(t, 0.1, filter('lowpass', 210 * up, 0.9, shape(t, 0.003, 0.006, 0.09, v * 1.3, K.dry)));       // the weight
    };
    K.bell = function (t, f, secs, v, side) {   // a small bell: its note and two fainter, shorter ones over it
      var to = pan(side || 0, K.dry);
      [[1, 1, 1], [2.76, 0.28, 0.45], [5.4, 0.1, 0.2]].forEach(function (p) { if (f * p[0] < 12000) tone(t, f * p[0], secs * p[2], shape(t, 0.004, 0, secs * p[2], MIX.bell * v * p[1], to)); });
    };
    K.bird = function (t, v) {   // two to five quick sliding notes, from somewhere off to one side
      var to = pan(Math.random() * 1.6 - 0.8, K.dry), n = 2 + Math.floor(Math.random() * 4), f = 2500 + Math.random() * 1500, bend = Math.random() < 0.5 ? 1.35 : 0.76, x = t;
      for (var i = 0; i < n; i++) {
        var d = 0.06 + Math.random() * 0.07, f0 = f * (0.92 + Math.random() * 0.16);
        tone(x, f0, d, shape(x, d * 0.25, 0, d * 0.75, MIX.bird * v, to)).frequency.exponentialRampToValueAtTime(f0 * bend, x + d);
        x += d + 0.03 + Math.random() * 0.07;
      }
    };
    K.owl = function (t, v) {   // hoo, hoo-hoo, hooo
      var to = filter('lowpass', 900, 0.5, pan(Math.random() * 1.4 - 0.7, K.dry)), f = 345 + Math.random() * 40;
      [[0, 0.2, 1], [0.62, 0.1, 0.8], [0.84, 0.12, 0.85], [1.3, 0.34, 1]].forEach(function (h) {
        var g = shape(t + h[0], 0.05, h[1], 0.16, MIX.owl * v * h[2], to), o = tone(t + h[0], f * 0.96, h[1] + 0.25, g, 'triangle');
        o.frequency.linearRampToValueAtTime(f, t + h[0] + 0.07); o.frequency.linearRampToValueAtTime(f * 0.93, t + h[0] + h[1] + 0.2);
      });
    };
    K.play = {
      fox: function (t) { K.bell(t, 1174.7, 0.7, 0.7, -0.1); K.bell(t + 0.11, 1760, 0.9, 0.6, 0.1); },
      shard: function (t) { [659.3, 987.8, 1318.5, 1661.2, 1975.5].forEach(function (f, i) { K.bell(t + i * 0.085, f, 1.1 + i * 0.12, 1 - i * 0.1, (i - 2) * 0.2); }); },
      ring: function (t, side) { [0, 0.42].forEach(function (s) { K.bell(t + s, 880, 0.8, 1, side); K.bell(t + s, 1108.7, 0.6, 0.5, side); }); },
      notch: function (t, n) { K.bell(t, 523.3 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.max(0, Math.min(8, (n || 1) - 1))] / 12), 0.9, 0.8); },
      beacon: function (t, o) {   // a low double note with a breath of air in it; o: { v, side, front }: how loud, where from (−1, the left, to 1), and how far in front (1) or behind (−1)
        var to = filter('lowpass', o.front < 0 ? 330 + 2070 * (1 + o.front) : 2400, 0.5, pan(o.side, K.dry)), v = MIX.beacon * o.v * (o.front < 0 ? 1 + 0.4 * o.front : 1);   // from behind: duller and a little quieter, as two speakers can't place it there
        [[0, 220, 1], [0.34, 293.7, 0.85]].forEach(function (n) {
          [[1, 1], [2, 0.42], [3.01, 0.24], [4.02, 0.1]].forEach(function (p) { tone(t + n[0], n[1] * p[0], 1.3, shape(t + n[0], 0.05, 0.08, 1.05 / Math.sqrt(p[0]), v * n[2] * p[1], to)); });
        });
        puff(t, 0.5, filter('bandpass', 880, 2, shape(t, 0.08, 0.05, 0.35, v * 0.5, to)));
      },
      clunk: function (t) {   // the lever: iron on stone
        puff(t, 0.05, filter('bandpass', 1150, 1.2, shape(t, 0.002, 0, 0.05, MIX.clunk * 1.6, K.dry))); tone(t, 150, 0.2, shape(t, 0.003, 0.01, 0.17, MIX.clunk, K.dry)).frequency.exponentialRampToValueAtTime(70, t + 0.15);
        puff(t + 0.36, 0.08, filter('lowpass', 420, 0.8, shape(t + 0.36, 0.003, 0.01, 0.11, MIX.clunk * 1.8, K.dry)));
      },
      lamp: function (t, i) {   // a flame catching: a soft rush, and a low note that climbs from lamp to lamp
        puff(t, 0.5, filter('bandpass', 520, 0.6, shape(t, 0.07, 0.04, 0.38, MIX.lamp, K.dry)));
        K.bell(t + 0.05, 261.6 * Math.pow(2, [0, 4, 7, 12][(i || 0) % 4] / 12), 1.1, 0.7);
      },
      bump: function (t) {   // a soft, hollow knock: a low note that drops, and a padded thump under it
        var g = shape(t, 0.004, 0.01, 0.2, KNOCK, K.dry);
        tone(t, 210, 0.22, g).frequency.exponentialRampToValueAtTime(105, t + 0.12);
        puff(t, 0.09, filter('lowpass', 320, 0.7, shape(t, 0.003, 0.004, 0.08, KNOCK * 0.9, K.dry)));
      }
    };
    return K;
  }
  E.soundKit = kit; E.soundMix = MIX;

  /* ---------- Playing them ---------- */
  var K = null, live = false, sleep = 0, clock = 0, next = { bird: 2, owl: 6 }, foot = null, told = '';
  function may() { return !!S && S.playable() && !E.paused(); }
  function wake() {
    try {
      if (!K) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; K = kit(new AC()); }
      clearTimeout(sleep);
      if (K.ac.state !== 'running') K.ac.resume();
      K.level('out', ALL, 0.08); K.level('clean', 1, 0.03);
      live = true; told = '';
      return true;
    } catch (err) { S = null; return false; }   // no sound on this device
  }
  function rest() {   // fade, then stop the clock of the audio itself
    if (!live) return;
    live = false; foot = null;
    K.level('out', 0, 0.04); K.level('clean', 0, 0.04);
    sleep = setTimeout(function () { if (!live) K.ac.suspend(); }, 260);
  }
  if (S) S.onChange(function (on) { if (on && E.ready && may()) wake(); else if (!on) rest(); });
  if (UI && UI.pause) UI.pause.onChange(function (on) { if (on) rest(); });

  /* ---------- An exhibit's own sounds (FOR EXHIBITS, above) ---------- */
  var ways = [];
  E.ear = {
    on: function () { return !!S && S.on; },
    live: function () { return live; },
    open: function () {
      if (!live) return null;
      var g = K.ac.createGain(), way = { ac: K.ac, out: g };
      g.connect(K.clean); ways.push(way);
      return way;
    },
    close: function (way) {
      var i = ways.indexOf(way);
      if (i < 0) return;
      ways.splice(i, 1);
      way.out.gain.setTargetAtTime(0, way.ac.currentTime, 0.02);
      setTimeout(function () { way.out.disconnect(); }, 300);
    },
    ask: function (fn) {
      if (!S || !S.ask || S.on) { fn(); return; }
      S.ask({ title: 'This one is for your ears', text: 'It works best with sound. You can turn sound on or off at any time with the Sound button at the top of the picture.', onAnswer: function (on) { if (on !== null) fn(); } });
    },
    turnOn: function () { if (S) S.set(true); },
    onChange: function (fn) { if (S) S.onChange(fn); }
  };
  E.earsOff = function () { ways.slice().forEach(E.ear.close); };

  function sfx(name, n) { if (live) K.play[name](K.ac.currentTime + 0.01, n); }

  // what is heard where she is: air (0 to 1), whether the ground is soft, and whether anything lives there
  function place() {
    if (E.place.here != null) return { air: 0.5, soft: E.place.soft(), wild: 0 };
    var r = E.roomAt(ctl.pos, true) || {}, air = typeof r.air === 'number' ? r.air : 0;
    return { air: air, soft: typeof r.soft === 'function' ? !!r.soft(ctl.pos.x, ctl.pos.z) : !!r.soft, wild: air };
  }
  function near() {   // the dial, by how far off it is
    if (!E.dial || E.place.here != null) return 0;
    var k = 1 - Math.max(0, Math.min(1, (E.dial.at.distanceTo(ctl.pos) - DIAL.near) / (DIAL.far - DIAL.near)));
    return k * k;
  }
  function stepSound(dt) {
    if (!may()) { rest(); return; }
    if (!live && !wake()) return;
    var ears = E.mode === 'view' && !!E.open && !!E.open.def.listen;
    var t = K.ac.currentTime, p = place(), night = E.night, apart = E.inside || ears ? 0 : E.mode === 'view' ? 0.6 : 1;
    // the ones always there, told only when something has changed
    var lv = {
      hush: MIX.hush * (1 - p.air) * (ears ? 0 : E.inside ? 0.6 : 1), wind: MIX.wind * p.air * (1 - (1 - NIGHT_WIND) * night) * apart,
      crickets: MIX.crickets * p.wild * night * apart, grind: E.liftMoving ? MIX.grind * 0.8 : (E.timeMoving || E.dialMoving) && !E.reducedMotion() ? MIX.grind * near() : 0, echo: 0.5 - 0.42 * p.air
    };
    var key = Object.keys(lv).map(function (n) { return lv[n].toFixed(3); }).join();
    if (key !== told) { told = key; K.level('grind', lv.grind, 0.12); ['hush', 'wind', 'crickets', 'echo'].forEach(function (n) { K.level(n, lv[n], 0.6); }); }
    if (lv.crickets > 0) K.sing(t + AHEAD);
    // now and then
    clock += dt;
    if (clock >= next.bird) { next.bird = clock + between(NOW_AND_THEN.bird); if (night < 0.4 && p.wild * apart > 0.05) K.bird(t + 0.02, p.wild * apart * (0.35 + 0.65 * Math.random())); }
    if (clock >= next.owl) { next.owl = clock + between(NOW_AND_THEN.owl); if (night > 0.6 && p.wild * apart > 0.05) K.owl(t + 0.02, p.wild * apart * (0.5 + 0.5 * Math.random())); }
    // her feet
    var f = Math.floor(E.traveler.stride() / Math.PI - 0.5);
    if (foot != null && f !== foot && ctl.grounded && ctl.speed > 0.5 && E.mode === 'walk') K.step(t, p.soft, Math.max(0, Math.min(1, (ctl.speed - E.MOVE.walk) / (E.MOVE.run - E.MOVE.walk))));
    foot = f;
    splash(ears);
  }
  var fall = null, poured = -1;
  function splash(ears) {
    if (fall === null) fall = M.exhibits().filter(function (e) { return e.water && !e._bad; })[0] || false;
    if (!fall) return;
    var v = 0, r = E.place.here == null && !E.inside && !ears && fall.water.on() && E.roomAt(ctl.pos, true);
    if (r && r.id === fall.room) { var a = fall.water.at, k = 1 - Math.max(0, Math.min(1, (Math.hypot(ctl.pos.x - a[0], ctl.pos.z - a[2]) - FALL.near) / (FALL.far - FALL.near))); v = FALL.v * k * k * (E.mode === 'view' ? FALL.inside : 1); }
    if (Math.abs(v - poured) > 0.0005 || (v === 0 && poured !== 0)) { poured = v; K.level('fall', v, 0.5); }
  }
  function between(a) { return a[0] + (a[1] - a[0]) * Math.random(); }

  E.soundLive = function () { return K; };   // (for scripted checks, as soundKit and soundState are)
  E.soundState = function () { return { live: live, made: !!K, state: K ? K.ac.state : null, levels: told, fall: Math.max(0, poured) }; };
});
