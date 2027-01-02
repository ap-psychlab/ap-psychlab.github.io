/* Exhibit: Chasing lights (apparent movement), full size, in the rotunda: a row of lamps over the
   hall side of the Motion arch. Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT).
   N glass lamps are set in the wall along an arc over the arch. One after another, each
   brightens and dims; from the ring, 7 m in front of the arch, you see one light running over
   the arch, left to right, again and again. Nothing travels: the lamps never move, and each
   only brightens and dims in its turn (Wertheimer's phi, with eleven lamps for his two). Pause and Next
   lamp step it by hand; Speed sets how many lamps light in a second, and the number stands beside it.
   Slowed right down, the movement falls apart into lamps taking turns.
   The first time (run()): it stands still behind its card; once that's read it runs, and after LOOK seconds it asks what
   the player saw (STEP; guide.js). Then it slows down by itself to one lamp a second, over SLOW.secs, so that it gets there at lamp
   SLOW.lamp with the rest of the arch still ahead; a line says what is there, for SLOW.say seconds of the slowing and SLOW.hold more. Then the explanation,
   behind which it gathers speed again, and its controls.
   It runs in the hall too (ctx.animate), so you meet it working; under reduced motion it stands
   still, one lamp lit, until you press Got it on the card or Chase, and stops again when you leave.

   HOW IT'S DRAWN (as the eye sums it, never as flashes).
   - Slow and soft: a lamp's light is a smooth pulse (pulse(): a raised cosine WIDTH lamps to
     either side of its turn), so a lamp fades up as the one before fades down and nothing
     switches. A lamp lights once a sweep, and a sweep is N + REST turns long, so at the fastest
     speed (RATE.max) a lamp brightens under one and a half times a second: nothing flashes more than three times a second.
   - Each frame shows a lamp's light averaged over the time since the frame before (lit(): the
     pulse's integral over that stretch), not sampled at one instant: at 30 frames a second
     (the idle rate) or on a slow device a sampled chase skips lamps and stutters, where the
     average is what the eye would have summed anyway. Paused, it's the pulse itself.
   - Two meshes, both unlit, for the whole row (the rotunda's views are the museum's heaviest): the lamps (holders and glass,
     coloured by vertex; the glass goes from dark to bright) and their glows on the wall (additive, the kit's soft glow, each
     quad's brightness set by vertex colour). No real light: a lamp's own glow is all it needs, and the four real lights are
     the wings'.
   - The holders and the dark glass follow the night (ctx.time's tint); a lit lamp doesn't.
   The arc: lamps from ARC.from degrees above the arch's left springing over its crown to the
   same on the right, ARC.r from its centre. Nearer the springing, the rotunda's columns stand
   between a lamp and the ring.
   Colours: --art-chase-* (style.css). Where to change what: how many lamps and where, N and
   ARC; how soft, WIDTH; how fast, RATE; the dark stretch between sweeps, REST; the first time's question and times, STEP, LOOK and SLOW. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  // the Motion arch on the rotunda's wall (rooms/hub.js: R, ARCH_W, ARCH_SPRING): the wall's inner face, the arch's half
  // width and where it springs
  var WALL = 15, HALF = 2.4, SPRING = 5.6;
  var N = 11, ARC = { r: HALF + 0.42, from: 36 };   // lamps; their arc's radius, and its ends (degrees above the springing)
  var GLASS = 0.13, OUT = 0.1, HOLDER = 0.2;         // a lamp's glass (radius), how far its middle stands out from the wall, its holder
  var GLOW = 1.7;                                    // a glow's width on the wall
  var WIDTH = 0.9, REST = 2;                         // a pulse's half-width, and the dark stretch between sweeps (both in lamps)
  var RATE = { min: 1, max: 16, start: 7 };          // lamps a second
  var LOOK = 6, SLOW = { secs: 2.5, lamp: 2, say: 1, hold: 6.5, back: 2.5 };   // seconds: looking, before the question; then slowing down (reaching RATE.min at that lamp), the last part of it with the line, the line alone, and gathering speed again
  var STEP = { name: 'Quick question', ask: 'What did you see?', choices: ['One light moving along', 'Lamps taking turns', 'Both'] };   // (guide.js)
  var SAY = 'There are eleven lamps, and none of them moves.';
  var RING = [0, 0, WALL - 7], EYE_H = 1.6;

  // lamp i: across the arch (+ is west, the right as you face it from the hall), up, and its bearing round the arc
  function lampAt(i) {
    var a = (ARC.from + (180 - 2 * ARC.from) * i / (N - 1)) * D2R;
    return { v: -ARC.r * Math.cos(a), y: SPRING + ARC.r * Math.sin(a) };
  }
  function world(v, y, out) { return [-v, y, WALL - (out || 0)]; }   // the arch faces north: west is −x
  var LAMPS = [];
  for (var i = 0; i < N; i++) { var q = lampAt(i); LAMPS.push(world(q.v, q.y, OUT)); }

  // a lamp's light x lamps from its turn, and that light summed from −WIDTH up to x
  function pulse(x) { return Math.abs(x) >= WIDTH ? 0 : 0.5 * (1 + Math.cos(Math.PI * x / WIDTH)); }
  function summed(x) { return x <= -WIDTH ? 0 : x >= WIDTH ? WIDTH : 0.5 * (x + WIDTH + WIDTH / Math.PI * Math.sin(Math.PI * x / WIDTH)); }
  // lamp i's light with the sweep at p, averaged over the last `over` lamps of it (0: at that instant). A sweep is
  // PERIOD long, so the one before and the one after count too
  var PERIOD = N + REST;
  function lit(i, p, over) {
    var b = 0;
    for (var k = -1; k <= 1; k++) {
      var x = p - i + k * PERIOD;
      b += over > 1e-6 ? (summed(x) - summed(x - over)) / over : pulse(x);
    }
    return Math.min(1, b);
  }

  M.exhibit({
    id: 'chasing-lights',
    title: 'Chasing lights',
    fox: 'Have you seen the arch with the lights over it?',
    room: 'hub',
    kind: 'full',
    indoors: true,
    ring: { at: RING, facing: 180 },
    lamps: LAMPS,   // (its own field: where the lamps are, for scripted checks)
    terms: ['apparent-movement'],
    ced: ['2.1.B.4'],
    card: {
      start: { text: 'Watch the lights over the arch.' },
      why: 'Nothing travels along the arch. Eleven lamps brighten and dim in turn. When one dims just as the next brightens, your brain sees one light going from here to there. Seeing motion when nothing is moving is **apparent movement**.',
      more: 'The timing has to be right: too slow, and you see lamps taking turns. Max Wertheimer studied this in 1912 with just two lights, and that study began Gestalt psychology. Films and screens work the same way.',
      then: { title: 'Slow it down', text: 'Slide Speed down. Where does the moving light break up? Then Pause it and press Next lamp.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [RING[0], EYE_H, RING[2]], look: world(0, SPRING + 1.75), fov: 26, hfov: 38 }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit;

      /* ---------- The lamps: one mesh, coloured by vertex (holders, then each lamp's glass) ---------- */
      var parts = [], tones = [];   // tones: for each vertex, its lamp (−1: a holder) and how light its own shading makes it
      function add(g, lamp, shade) {
        g = g.index ? g.toNonIndexed() : g;
        var n = g.getAttribute('position').count, nor = g.getAttribute('normal');
        for (var j = 0; j < n; j++) tones.push([lamp, shade ? 0.72 + 0.28 * Math.max(0, nor.getY(j) * 0.8 - nor.getZ(j) * 0.6) : 0.85]);
        g.deleteAttribute('uv'); parts.push(g);
      }
      LAMPS.forEach(function (p) {
        var h = new THREE.CylinderGeometry(HOLDER, HOLDER + 0.03, OUT * 0.8, 14); h.rotateX(Math.PI / 2); h.translate(p[0], p[1], WALL - OUT * 0.4);
        add(h, -1, true);
      });
      LAMPS.forEach(function (p, li) {
        var g = new THREE.SphereGeometry(GLASS, 14, 10); g.translate(p[0], p[1], p[2]);
        add(g, li, true);
      });
      var geo = THREE.mergeGeometries(parts, false), count = geo.getAttribute('position').count;
      var colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
      colors.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('color', colors);
      var lamps = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
      lamps.name = 'chasing-lamps';
      // their glows: a quad on the wall behind each, its four corners' colour the lamp's light
      var gp = [], guv = [], gi = [];
      LAMPS.forEach(function (p, li) {
        var s = GLOW / 2, z = WALL - 0.03, b = li * 4;
        gp.push(p[0] + s, p[1] - s, z, p[0] - s, p[1] - s, z, p[0] - s, p[1] + s, z, p[0] + s, p[1] + s, z);   // (seen from the hall, looking south)
        guv.push(0, 0, 1, 0, 1, 1, 0, 1); gi.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      var ggeo = new THREE.BufferGeometry();
      ggeo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); ggeo.setAttribute('uv', new THREE.Float32BufferAttribute(guv, 2)); ggeo.setIndex(gi);
      var gcol = new THREE.BufferAttribute(new Float32Array(N * 4 * 3), 3);
      gcol.setUsage(THREE.DynamicDrawUsage); ggeo.setAttribute('color', gcol);
      var glows = new THREE.Mesh(ggeo, new THREE.MeshBasicMaterial({ map: k.tex.glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
      glows.name = 'chasing-glows'; glows.renderOrder = 2;
      k.object(lamps); k.object(glows);

      /* ---------- The sweep ---------- */
      var p = Math.floor(N / 2), rate = RATE.start, running = !ctx.reduced(), goal = null, over = 0, ui = {}, open = false;
      var asking = false, begun = false, asked = false, seen = 0, slow = null, back = null;   // asking: the first time; begun: its card has been read; seen: seconds looked; slow: { left: lamps still to go before it slows down, t: seconds since then }; back: seconds of gathering speed again
      var tint = new THREE.Color(1, 1, 1), now = [], _c = new THREE.Color(), _off = new THREE.Color(), _hold = new THREE.Color();
      function paint() {
        _off.copy(pal.chaseGlass).multiply(tint); _hold.copy(pal.chaseHolder).multiply(tint);
        for (var li = 0; li < N; li++) now[li] = lit(li, p, over);
        for (var j = 0; j < count; j++) {
          var t = tones[j];
          if (t[0] < 0) _c.copy(_hold).multiplyScalar(t[1]);
          else { var b = now[t[0]]; _c.copy(_off).multiplyScalar(t[1]).lerp(pal.chaseLit, b * (0.8 + 0.2 * t[1])); }
          colors.setXYZ(j, _c.r, _c.g, _c.b);
        }
        colors.needsUpdate = true;
        for (li = 0; li < N; li++) {
          _c.copy(pal.chaseGlow).multiplyScalar(now[li] * 0.9);
          for (var q = 0; q < 4; q++) gcol.setXYZ(li * 4 + q, _c.r, _c.g, _c.b);
        }
        gcol.needsUpdate = true;
      }
      // the lamp whose turn it is (the dark stretch between sweeps is the last lamp's, then the first's)
      function turn() { var x = ((p % PERIOD) + PERIOD) % PERIOD; return x > N - 1 + (REST + 1) / 2 ? 0 : Math.min(N - 1, Math.round(x)); }
      function spin(dt) {
        var was = p;
        if (running) { p += rate * dt; if (p >= PERIOD) p -= PERIOD; over = Math.min(rate * dt, PERIOD - 1); }
        else if (goal != null) {   // paused: it glides the last of the way onto a lamp, and stays (goal can be a sweep on or back)
          var step = Math.max(rate, 5) * dt;
          if (Math.abs(goal - p) <= step || ctx.reduced()) { p = ((goal % PERIOD) + PERIOD) % PERIOD; goal = null; } else p += Math.sign(goal - p) * step;
          over = 0;
        } else over = 0;
        if (p !== was || running) paint();
      }
      function read() {
        if (!ui.read) return;
        var r = Math.round(rate), t = r + (r === 1 ? ' lamp a second' : ' lamps a second');
        if (ui.read.textContent !== t) { ui.read.textContent = t; ui.range.setAttribute('aria-valuetext', t); }
      }
      function setRate(r) { rate = r; if (ui.range) ui.range.value = r; read(); }
      function setRunning(on) {
        running = on;
        if (on) { goal = null; p = ((p % PERIOD) + PERIOD) % PERIOD; }
        else { goal = turn(); if (goal === 0 && p > N - 1) goal = PERIOD; if (ctx.reduced()) { p = goal % PERIOD; goal = null; } over = 0; paint(); }
        M.controls.playing(ui.go, on);
      }
      function byHand(by) {   // on to the next lamp (or back), from whichever is lit
        if (running) setRunning(false);
        var from = goal != null ? ((goal % PERIOD) + PERIOD) % PERIOD : turn();
        p = ((p % PERIOD) + PERIOD) % PERIOD;
        goal = from + by;
        // round the end it goes on through the dark stretch to the other end, as the sweep does, not back across the arch
        if (goal > N - 1) goal = PERIOD; else if (goal < 0) { goal = N - 1 - PERIOD; }
        if (goal === PERIOD && p < 1) { p = 0; goal = null; } else if (goal < 0 && p > N - 1.5) { goal = N - 1; }
        if (ctx.reduced() && goal != null) { p = ((goal % PERIOD) + PERIOD) % PERIOD; goal = null; }
        over = 0; paint();
      }

      /* ---------- The first time: the question, and then it slows down ---------- */
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        // it's to be down to RATE.min at SLOW.lamp, so it starts as many lamps before that as it covers meanwhile
        done: function () { var q = SLOW.lamp - (RATE.start + RATE.min) / 2 * SLOW.secs - p; slow = { left: ((q % PERIOD) + PERIOD) % PERIOD, t: 0 }; ctx.rest(true); },
        say: ctx.announce
      });
      function mode(on) { asking = on; ui.guide.hidden = !on; ui.free.hidden = on; ctx.guide(on); if (on) guide.start(); }
      function run(dt) {
        if (!begun) { begun = true; setRunning(true); ctx.rest(true); }
        if (!slow) { seen += dt; if (!asked && seen >= LOOK) { asked = true; ctx.rest(false); guide.next(); } return; }
        if (slow.left > 0) { slow.left -= rate * dt; return; }
        var was = slow.t; slow.t += dt;
        function at(s) { return was < s && slow.t >= s; }
        setRate(RATE.start + (RATE.min - RATE.start) * Math.min(1, slow.t / SLOW.secs));
        if (at(SLOW.secs - SLOW.say)) ctx.line(SAY);
        if (at(SLOW.secs + SLOW.hold)) { slow = null; back = 0; mode(false); ctx.finish(); }
      }
      ctx.time(function (night, t) { tint.copy(t); paint(); });
      paint();
      ctx.animate(function (t, dt) { if (!open) spin(dt); });   // in the hall, and not under reduced motion; while it's open, update()

      function button(text, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = text; b.className = cls;
        b.addEventListener('click', fn);
        return b;
      }
      return {
        update: function (dt) {
          if (asking) run(dt);
          else if (back != null) { back += dt; setRate(RATE.min + (RATE.start - RATE.min) * Math.min(1, back / SLOW.back)); if (back >= SLOW.back) back = null; }
          spin(dt);
        },
        controls: function (el) {
          open = true;
          if (ctx.reduced() && running) setRunning(false);   // on opening: it stands still until asked
          ui.go = M.controls.play(running, 'Chase', function () { setRunning(!running); });
          var lab = document.createElement('label'), r = ui.range = document.createElement('input');
          lab.className = 'view-range';
          lab.appendChild(document.createTextNode('Speed'));
          r.type = 'range'; r.min = RATE.min; r.max = RATE.max; r.step = 1; r.value = rate; r.style.width = '104px';   // (with the number beside it, clear of the button at the end on a phone)
          r.addEventListener('input', function () { back = null; rate = +r.value; read(); });
          lab.appendChild(r);
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.style.minWidth = '8.5em'; lab.appendChild(ui.read);
          ui.free = document.createElement('div'); ui.free.className = 'view-free'; ui.guide = guide.el;
          [ui.go, M.controls.next('Next lamp', function () { byHand(1); }), lab].forEach(function (n) { ui.free.appendChild(n); });
          el.appendChild(ui.guide); el.appendChild(ui.free);
          begun = asked = false; slow = back = null; seen = 0;
          mode(!ctx.guided());
          read();
        },
        key: function (code) {
          if (asking) return false;
          if (code === 'Space') { setRunning(!running); return true; }
          if (code === 'ArrowLeft' || code === 'ArrowRight') { byHand(code === 'ArrowRight' ? 1 : -1); return true; }
          return false;
        },
        leave: function () { ui = {}; open = asking = begun = asked = false; slow = back = null; seen = 0; rate = RATE.start; setRunning(!ctx.reduced()); },
        // for scripted checks: its state and each lamp's light as last drawn; set(p) puts the sweep at a lamp (paused);
        // sample(p, over) is the light each lamp would show with the sweep at p, averaged over the last `over` lamps
        set: function (x) { setRunning(false); goal = null; p = x; over = 0; paint(); },
        sample: function (a) { var out = []; for (var li = 0; li < N; li++) out.push(lit(li, a[0], a[1])); return out; },
        debug: function () {
          return { running: running, rate: rate, p: +p.toFixed(4), turn: turn(), lit: now.map(function (b) { return +b.toFixed(4); }), n: N, period: PERIOD, width: WIDTH,
            max: RATE.max, start: RATE.start, lamps: LAMPS, glass: GLASS,
            asking: asking, asked: asked, slowing: slow && slow.t, LOOK: LOOK, SLOW: SLOW,
            colors: { lit: '#' + pal.chaseLit.getHexString(), glass: '#' + pal.chaseGlass.getHexString() } };
        }
      };
    }
  });
})();
