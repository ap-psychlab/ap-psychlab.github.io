/* Big Five Reunion: the easter eggs, and the activity's only sounds. Clicking parts of the scenery
 * (room.js marks them class "egg", data-egg="name") does something small:
 *   balloon   pops, back on Play again       disco     spins fast, with sparkles and brighter spots
 *   speaker   plays a tune, Benny nods along moon      a shooting star crosses the window
 *   pennant   flutters                       tags      the name tag of a psychologist who didn't come
 *   exit      how many guests are left, or, with everyone rated, the end of the night
 * Typing OCEAN or CANOE anywhere on the page makes every guest cheer.
 *
 * They never get in the way: guests are drawn and clicked over them, they aren't in the tab order,
 * nothing depends on them, and they hold still behind a dialog like the rest of the room (their
 * motion is CSS, in eggs.css). Under reduced motion only the end result shows, or nothing. What the
 * notes say is also read aloud.
 *
 * Adds to window.APPSYCH_REUNION:
 *   eggs.init({ left, leave })   left(): guests still to rate; leave(): open the end of the night
 *   eggs.reset()                 a new night: the balloons come back
 */
(function () {
  'use strict';

  var UI = window.APPSYCH_UI;
  var R = window.APPSYCH_REUNION;
  var opts, svg, note, noteTimer;

  // The no-shows, in turn: a name and a one-line fact
  var NO_SHOWS = [
    ['Gordon Allport', 'He and a colleague combed a dictionary for words that describe people and found almost 18,000.'],
    ['Raymond Cattell', 'He used factor analysis to boil personality down to 16 traits.'],
    ['Hans Eysenck', 'He described personality with just a few broad traits, starting with extraversion and neuroticism.'],
    ['Paul Costa', 'He and Robert McCrae built a well-known inventory of the Big Five. And yes, that\'s his name on the school.'],
    ['Robert McCrae', 'He helped test the Big Five in 50 cultures. He\'s the other half of the school\'s name.'],
    ['Lewis Goldberg', 'He gave the Big Five its name.']
  ];
  var nextNoShow = 0;

  /* ---------- Sounds (Web Audio) ---------- */
  var ctx = null;
  function audio() {
    if (!UI.sound.playable()) return null;   // off, or the browser wouldn't allow it yet
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC) ctx = new AC();
    return ctx;
  }
  function envelope(at, dur, vol) {
    var g = ctx.createGain(), t = ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(ctx.destination);
    return g;
  }
  // A note: at and dur in seconds; slide is the pitch it glides to
  function tone(freq, at, dur, vol, type, slide) {
    if (!audio()) return;
    var o = ctx.createOscillator(), t = ctx.currentTime + at;
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    o.connect(envelope(at, dur, vol));
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  // A burst of filtered noise: a pop, a rustle, a crowd
  function noise(freq, at, dur, vol) {
    if (!audio()) return;
    var n = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = buf;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.connect(envelope(at, dur, vol));
    s.connect(f);
    s.start(ctx.currentTime + at);
  }
  var C = 261.6, D = 293.7, E = 329.6, G = 392, A = 440, C5 = 523.3, D5 = 587.3, E5 = 659.3, G5 = 784;
  var SOUNDS = {
    hello: function () { [C5, E5, G5].forEach(function (f, i) { tone(f, i * 0.09, 0.25, 0.12); }); },
    pop: function () { noise(1400, 0, 0.09, 0.5); tone(320, 0, 0.09, 0.2, 'sine', 90); },
    tune: function () {
      [C5, 0, A, C5, D5, 0, C5, A, G].forEach(function (f, i) { if (f) tone(f, i * 0.17, 0.2, 0.12, 'square'); });
      [C / 2, C / 2, D / 2, D / 2, G / 2].forEach(function (f, i) { tone(f, i * 0.34, 0.3, 0.22); });
    },
    sparkle: function () { [E5, G5, E5 * 2, D5 * 2, G5 * 2].forEach(function (f, i) { tone(f, i * 0.07, 0.3, 0.06, 'sine'); }); },
    star: function () { tone(1500, 0, 0.8, 0.07, 'sine', 420); },
    rustle: function () { [0, 0.16, 0.32, 0.5].forEach(function (t) { noise(700, t, 0.14, 0.16); }); },
    paper: function () { noise(3000, 0, 0.07, 0.25); },
    knock: function () { tone(150, 0, 0.12, 0.35, 'sine', 80); tone(150, 0.17, 0.12, 0.35, 'sine', 80); },
    cheer: function () {
      noise(1100, 0, 1.3, 0.22);
      [C, E, G, C5, E5].forEach(function (f, i) { tone(f, i * 0.07, 0.8, 0.09); });
    }
  };

  /* ---------- Helpers ---------- */
  // Runs a CSS animation once: the class goes on, and off again after ms. Not under reduced motion.
  function play(n, cls, ms) {
    if (UI.motion.reduced()) return;
    clearTimeout(n['t_' + cls]);
    n.classList.remove(cls);
    n.getBoundingClientRect();   // restart it if it was running
    n.classList.add(cls);
    n['t_' + cls] = setTimeout(function () { n.classList.remove(cls); }, ms);
  }
  function brief(n, ms) { setTimeout(function () { n.remove(); }, ms); }

  // A note over the top corner of the room. It lets clicks through and leaves by itself.
  function showNote(parts, spoken, ms) {
    clearTimeout(noteTimer);
    note.classList.remove('on');
    note.replaceChildren.apply(note, parts);
    note.getBoundingClientRect();
    note.classList.add('on');
    noteTimer = setTimeout(function () { note.classList.remove('on'); }, ms);
    UI.announce(spoken);
  }
  function part(tag, text, cls) {
    var n = document.createElement(tag);
    n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  /* ---------- The eggs ---------- */
  // How long each one takes no more clicks (ms), so a second click can't restart it halfway or
  // play its sound over itself. The others are fine to click again at once.
  var REST = { moon: 3000, pennant: 3000, speaker: 1800, disco: 2300 };
  var resting = {};
  function clickEgg(n) {
    var name = n.getAttribute('data-egg');
    if (resting[name]) return;
    if (REST[name]) {
      resting[name] = true;
      setTimeout(function () { resting[name] = false; }, REST[name]);
    }
    EGGS[name](n);
  }
  var EGGS = {
    balloon: function (n) {
      if (n.classList.contains('popped')) return;
      n.classList.remove('back');
      n.classList.add('popped');
      SOUNDS.pop();
      if (UI.motion.reduced()) return;
      var at = n.getAttribute('data-at'), color = n.getAttribute('data-color');
      var b = R.el(R.el(n, 'g', { transform: 'translate(' + at + ')' }), 'g', { cls: 'burst' }), i, a;
      for (i = 0; i < 9; i++) {
        a = i / 9 * Math.PI * 2;
        R.seg(b, 13 * Math.cos(a), 15 * Math.sin(a), 25 * Math.cos(a), 29 * Math.sin(a), i % 3 ? color : 'ink', 4);
      }
      brief(b.parentNode, 400);
    },
    speaker: function () {
      SOUNDS.tune();
      svg.querySelectorAll('[data-egg="speaker"]').forEach(function (s) { play(s, 'thump', 1700); });
      play(svg.querySelector('.guest[data-act="dj"]'), 'hype', 1700);
    },
    disco: function (n) {
      SOUNDS.sparkle();
      play(n, 'fast', 2200);
      play(svg, 'bright', 2200);
      if (UI.motion.reduced()) return;
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * Math.PI * 2, far = 46 + (i % 3) * 16;
        var s = R.el(n, 'g', { cls: 'sparkle-at', transform: 'translate(' + R.pt(700 + far * Math.cos(a), 186 + far * Math.sin(a)) + ')' });
        R.el(s, 'path', { cls: 'sparkle', d: 'M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z', f: i % 2 ? 'light-1' : 'white', s: 'gold', sw: 1, st: 'animation-delay:' + (i * 0.09).toFixed(2) + 's;' });
        brief(s, 1800);
      }
    },
    moon: function (n) { SOUNDS.star(); play(n.querySelector('.shoot'), 'go', 950); },
    pennant: function (n) { SOUNDS.rustle(); play(n.querySelector('.flag'), 'wave', 1450); },
    tags: function () {
      var who = NO_SHOWS[nextNoShow++ % NO_SHOWS.length], tag = part('div', '', 'tag');
      SOUNDS.paper();
      tag.append(part('b', 'HELLO'), part('small', 'my name is'), part('span', who[0]));
      showNote([tag, part('p', 'Didn\'t make it tonight. ' + who[1])], 'Name tag: ' + who[0] + '. Didn\'t make it tonight. ' + who[1], 9000);
    },
    exit: function () {
      var n = opts.left(), text = n ? 'Not yet! You still have ' + n + (n === 1 ? ' guest' : ' guests') + ' to meet.' : 'Goodnight! Get home safe.';
      SOUNDS.knock();
      showNote([part('p', text)], text, n ? 4000 : 1100);
      if (!n) setTimeout(function () { if (!document.querySelector('dialog[open]')) opts.leave(); }, 1100);
    }
  };

  // OCEAN or CANOE: everyone drops what they're doing for one big cheer
  var typed = '', cheering = false;
  function onKey(e) {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, select, textarea') || document.querySelector('dialog[open]')) return;
    typed = (typed + e.key.toUpperCase()).slice(-5);
    if (typed === 'OCEAN' || typed === 'CANOE') { typed = ''; cheer(); }
  }
  function cheer() {
    if (cheering) return;
    cheering = true;
    SOUNDS.cheer();
    UI.announce('Everyone cheers!');
    var all = Array.prototype.map.call(svg.querySelectorAll('.gst .guest'), function (g) {
      var was = { g: g, act: g.getAttribute('data-act'), pose: g.getAttribute('data-pose') };
      g.removeAttribute('data-act');
      g.setAttribute('data-pose', 'cheer');
      return was;
    });
    setTimeout(function () {
      all.forEach(function (w) { w.g.setAttribute('data-act', w.act); w.g.setAttribute('data-pose', w.pose); });
      cheering = false;
    }, 3000);
  }

  R.eggs = {
    init: function (o) {
      opts = o;
      svg = document.getElementById('room');
      note = document.getElementById('note');
      svg.addEventListener('click', function (e) {
        var n = e.target.closest('.egg');
        if (n) clickEgg(n);
      });
      document.addEventListener('keydown', onKey);
      UI.sound.onChange(function (on) { if (on) SOUNDS.hello(); });
    },
    reset: function () {
      svg.querySelectorAll('.balloon.popped').forEach(function (b) { b.classList.remove('popped'); b.classList.add('back'); });
    }
  };
})();
