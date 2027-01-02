/* Exhibit: the tritone paradox (the auditory room's nook at 216, a pedestal). Format: registry.js, EXHIBIT. Two notes, one after the
   other: some people hear them go up, others hear the very same two go down. After Diana Deutsch (1986).
   - The sound (notes(), pair()): a note is six pure tones an octave apart, their loudness set by a fixed curve over pitch (curve():
     a raised cosine six octaves wide, nothing at its ends). The second note is the first moved half an octave (six steps, a
     tritone) under the same curve, so each of its tones is as far from the first note's tone above it as from the one below.
   - The first time: its card, then Play. Four of the pairs (the ones from FROM on), each played once, after which it asks which way it went (ASK; guide.js); an answer goes on
     to the next pair, which waits REST seconds. Then, by itself (stepShow(), SHOW), the two ways round the circle from the last pair's first note to its
     second, drawn at one speed: six steps up and six steps down. That pair goes from the top of the circle to the foot. None of these answers goes on the
     circle. Then the explanation, and its controls. With sound off there is nothing to ask: it goes straight to its controls,
     and asks on another visit.
   - There are twelve pairs, one for each note to begin on, in a fixed order (ORDER) in which no pair begins next to, or
     straight across from, the one before it. Play plays the pair again as often as you like; Next pair rests a moment, then plays the next.
   - Up and Down (the up and down arrow keys too) answer once the pair has been heard, and change the answer after that. No answer is right or
     wrong. The answers are kept only while the exhibit is open: nothing is saved.
   - The picture. Hear it: a ball that swells in place, the same for both notes, and round it the circle of the twelve notes. An
     answer flies out to the note its pair began on: a triangle pointing up outside the circle, or one pointing down inside it.
     Until then nothing shows which note that is. Look inside: the tones of both notes, the first to the left and the second to the
     right, each a bar at the height of its pitch and as long as it is loud, with the curve as a pale outline; a line from each
     bar to its two neighbors across the gap, one up and one down, equally long; once you've answered, the lines that go the way you heard are thick.
     With sound off both move the same. Under reduced motion they change at once, with no glide.
   - Nothing sounds until Play or Next pair. player.js keeps the time.
   - The small model in the hall: the circle and its triangles on a post, one mesh.
   Colours: --art-ear-* (style.css). Where to change what: the timing, NOTE, FADE, LEAD, REST; the first time, FROM, TIMES, ASK, WAY and SHOW; the sound, LOW, OCTAVES, LOUD and curve(); the
   circle and the bars, RING and BARS; the words, words(). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.player) return;
  var NOTE = 0.5, FADE = 0.02;                           // seconds: how long a note sounds, and how long it takes to come in and to go out
  var LEAD = 0.5, REST = 1.5, TAIL = 0.4;                // seconds before the first note after Play, and after Next pair; and after the second, before the question
  var LOW = 523.2511 / 8, OCTAVES = 6, LOUD = 0.13;      // the curve's foot (Hz; its middle is three octaves up), how wide it is, and how loud a tone is at its middle
  var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var ORDER = [2, 5, 10, 6, 3, 7, 0, 8, 11, 4, 1, 9];    // the note each pair begins on, in steps above C
  var RING = { r: 2, up: 2.62, down: 1.36, size: 0.2 };   // the circle of names; where an up and a down stand; half a triangle's width
  var BARS = { x: 40, tall: 0.8, thick: 0.17, long: 1.75, gap: 0.62 };   // where they stand in the space, metres an octave, a bar's thickness, the longest bar, half the gap between the two notes
  var FROM = 3, TIMES = 4, UP = 'Up', DOWN = 'Down', ASK = { name: 'What you heard', ask: 'Up or down?', choices: [UP, DOWN] };   // where in ORDER the first visit's pairs begin, and how many there are; the question after each (guide.js)
  var WAY = { r: 2.5, thick: 0.07, gap: 7, head: 0.17, n: 120, word: 0.3, at: 0.98 };   // the two ways round: their radius and width; degrees left free at either end; an arrowhead's size; the pieces of each; the size of the words, and how far from the middle they stand
  var SHOW = { wait: 0.8, draw: 3, rest: 2.4 };          // seconds: before the two ways are drawn, while they are, and after
  var LOWER = { hear: 0.7, inside: 0.9 }, BACK = 1.12;   // on an upright screen: how much lower each view stands, clear of the line at the top, and how much farther off the circle is
  // what starts it, and the line over the two ways
  var FIRST = { name: 'Listen first', ask: 'Press Play to hear the first pair.', button: 'Play' };
  var EVEN = 'Both ways are equally far.';

  function curve(p) { return p <= 0 || p >= OCTAVES ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * p / OCTAVES); }
  function turn(x) { return x - Math.floor(x); }
  // what the note n steps above C is made of: [{ f: Hz, a: how loud, p: octaves above LOW }]
  function notes(n) { var c = turn(n / 12), out = []; for (var k = 0; k < OCTAVES; k++) out.push({ f: LOW * Math.pow(2, k + c), a: curve(k + c) * LOUD, p: k + c }); return out; }
  // one note on an audio context, at the time at
  function voice(ac, to, at, n) {
    notes(n).forEach(function (s) {
      if (s.a < 1e-5) return;
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = s.f; o.connect(g); g.connect(to);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(s.a, at + FADE); g.gain.setValueAtTime(s.a, at + NOTE - FADE); g.gain.linearRampToValueAtTime(0, at + NOTE);
      o.start(at); o.stop(at + NOTE + 0.02);
    });
  }
  // the pair that begins on n: the second note follows with no gap
  function pair(ac, to, at, n) { voice(ac, to, at, n); voice(ac, to, at + NOTE, n + 6); }
  function said(n) { return NAMES[n].replace('#', ' sharp'); }

  M.exhibit({
    id: 'tritone-paradox',
    title: 'Tritone paradox',
    fox: 'Two notes, one after the other. I know which way they go. Ask a friend, though.',
    listen: 'Two notes, one after the other. Decide whether they go up or down.',
    room: 'auditory',
    kind: 'pedestal',
    slot: { nook: 216 },
    terms: ['pitch', 'pitch-perception'],
    ced: ['1.6.C.1', '1.6.C.2'],
    card: {
      start: { text: 'You’ll hear two notes. Do they go up or down?' },
      why: 'There’s no right answer. The two notes are exactly half an octave apart, like going from 12 to 6 on a clock: just as far either way. Each is several tones at once, so nothing says which is higher. Your brain settles the **pitch** its own way.',
      more: 'Someone beside you may hear the same pair go the other way. The psychologist Diana Deutsch described this in 1986. In one of her studies, people from California and people from the south of England tended to give opposite answers. It may be linked to the pitch of the speech you grew up hearing, though not every study has found that.',
      then: { title: 'Go round the circle', text: 'Answer for all twelve pairs, then look at the circle. With a class, ask for a show of hands.' }
    },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 0.4, 26], look: [0, 0.4, 0], fov: 16.8, hfov: 16 },
      { id: 'inside', label: 'Look inside', later: true, eye: [BARS.x, 0.1, 26], look: [BARS.x, 0.1, 0], fov: 16.8, hfov: 15.5 }
    ],

    // the small model: the circle on a post, ups round one half of it and downs round the other
    build: function (ctx) {
      var THREE = ctx.THREE, parts = [], post = new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), ring = new THREE.TorusGeometry(0.17, 0.012, 8, 40);
      post.translate(0, 0.1, 0); ring.translate(0, 0.38, 0); parts.push(post.toNonIndexed(), ring.toNonIndexed());
      for (var i = 0; i < 12; i++) {
        var a = (i + 0.5) / 12 * Math.PI * 2, up = i < 3 || i > 8, r = up ? 0.235 : 0.115, g = new THREE.CylinderGeometry(up ? 0 : 0.026, up ? 0.026 : 0, 0.045, 10);
        g.translate(r * Math.sin(a), 0.38 + r * Math.cos(a), 0); parts.push(g.toNonIndexed());
      }
      var m = new THREE.Mesh(THREE.mergeGeometries(parts, false), new THREE.MeshLambertMaterial({ color: ctx.pal.earBar }));
      m.name = 'tritone-model'; m.receiveShadow = true;
      ctx.kit.place(m);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, o3 = new THREE.Object3D(), col = new THREE.Color();
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      function mesh(g, m, name, to) { var x = new THREE.Mesh(g, m); x.name = name; (to || sc).add(x); return x; }
      function many(g, m, n, name, to) { var x = new THREE.InstancedMesh(g, m, n); x.name = name; x.frustumCulled = false; (to || sc).add(x); return x; }
      function toward(v, to, dt, time) { return sctx.reduced() ? to : v < to ? Math.min(to, v + dt / time) : Math.max(to, v - dt / time); }   // evenly, a whole way in `time` seconds
      function soft(k) { return 1 - Math.pow(1 - k, 3); }

      /* ---------- What is played, and what was answered ---------- */
      var i = 0, lead = LEAD, heard = false, ans = {}, ui = {}, view = 'hear', last = '';   // the pair's place in ORDER; seconds before its first note; whether it has been heard; the answers: { note it begins on: 1 up, -1 down }; last: the line at the top
      var stage = '', showing = 0, gone = 0, ways = 0, say = '';   // stage: where the first time is: ready, play, ask, show ('': over, or done before); showing: seconds since the last answer; gone: how far round the two ways are drawn; ways: how far in they are; say: what a question says, kept for when it's asked
      function first() { return ORDER[i]; }
      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) { if (lead >= from && lead < to) pair(way.ac, way.out, when(lead), first()); },
        change: function () { read(); }
      });
      function play() { if (P.on) P.stop(); else sctx.sound.ask(function () { lead = LEAD; P.start(); }); }
      function next() { sctx.sound.ask(function () { P.stop(); i = (i + 1) % 12; heard = false; lead = REST; P.start(); }); }
      function answer(way) { if (!heard || stage) return; ans[first()] = way; read(); }
      function count(way) { return ORDER.filter(function (n) { return ans[n] === way; }).length; }
      function sounding() { var t = P.on ? P.t - lead : -1; return t >= 0 && t < NOTE ? 1 : t >= NOTE && t < 2 * NOTE ? 2 : 0; }

      /* ---------- The first time ---------- */
      var guide = M.guide({
        first: { name: FIRST.name, ask: FIRST.ask, button: FIRST.button, go: go },
        steps: ORDER.slice(0, TIMES).map(function (n, k) { return { name: ASK.name, ask: ASK.ask, choices: ASK.choices, enter: function () { if (k) run(k, REST); } }; }),
        done: function () { stage = 'show'; showing = gone = 0; sctx.rest(true); read(); },
        say: function (text) { say = text; if (stage === 'ask') sctx.announce(text); }   // (after the first, each is said once its pair is over)
      });
      function go() {
        if (stage !== 'ready') return;
        sctx.sound.ask(function () {
          if (stage !== 'ready') return;
          if (sctx.sound.on()) run(0, LEAD); else { lead = LEAD; free(true); P.start(); }
        });
      }
      function run(k, rest) { stage = 'play'; i = FROM + k; lead = rest; heard = false; sctx.rest(true); P.start(); }
      // on to its controls; again: nothing was asked, so it asks on the next visit
      function free(again) { stage = ''; i = 0; heard = false; ui.guide.hidden = true; ui.free.hidden = false; sctx.rest(false); sctx.guide(false, again); read(); }
      function stepShow(dt) {
        if (stage === 'play') {
          if (!sctx.sound.on()) { P.stop(); free(true); lead = LEAD; P.start(); return; }
          if (P.on) return;
          var a = document.activeElement; stage = 'ask'; sctx.rest(false);
          if (i === FROM) { guide.next(); return; }
          sctx.announce(say);
          if (!a || a === document.body || guide.el.contains(a)) guide.el.querySelector('.guide-pane.on button').focus({ preventScroll: true });
        } else if (stage === 'show') {
          showing += dt; gone = Math.max(0, Math.min(1, (showing - SHOW.wait) / SHOW.draw)); if (sctx.reduced() && gone) gone = 1;
          if (showing >= SHOW.wait + SHOW.draw + SHOW.rest) { free(false); sctx.finish(); }
        }
      }

      /* ---------- Hear it: the ball, and the circle of answers ---------- */
      function at(n, r) { var a = n / 12 * Math.PI * 2; return [r * Math.sin(a), r * Math.cos(a)]; }
      var ball = mesh(new THREE.SphereGeometry(0.34, 40, 24), flat({ color: pal.earBall }), 'tritone-ball');
      var wave = mesh(new THREE.RingGeometry(0.96, 1, 64), flat({ color: pal.earMark, transparent: true, depthWrite: false }), 'tritone-wave');
      wave.position.z = -0.4; wave.visible = false;
      var arcs = []; for (var n = 0; n < 12; n++) arcs.push(new THREE.RingGeometry(RING.r - 0.012, RING.r + 0.012, 12, 1, (n + 0.28) / 12 * Math.PI * 2, 0.44 / 12 * Math.PI * 2).toNonIndexed());
      mesh(THREE.mergeGeometries(arcs, false), flat({ color: pal.earMark.clone().lerp(pal.gallery, 0.55) }), 'tritone-circle');
      // the names, in one picture of twelve tiles; a name brightens once a pair that begins on it has been answered
      function print(w, h, draw) {
        var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
        var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        function again() { g.clearRect(0, 0, w, h); draw(g); t.needsUpdate = true; }
        again(); if (document.fonts && document.fonts.load) document.fonts.load('700 40px Lato').then(again, function () {});
        return { map: t, again: again };
      }
      var atlas = print(1024, 768, function (g) { g.font = '700 128px Lato, Arial, sans-serif'; NAMES.forEach(function (s, n) { g.fillText(s, n % 4 * 256 + 128, Math.floor(n / 4) * 256 + 134); }); });
      var tiles = NAMES.map(function (s, n) {
        var g = new THREE.PlaneGeometry(0.72, 0.72), uv = g.attributes.uv, q = at(n, RING.r);
        for (var j = 0; j < uv.count; j++) uv.setXY(j, (n % 4 + uv.getX(j)) / 4, 1 - (Math.floor(n / 4) + 1 - uv.getY(j)) / 3);
        g.translate(q[0], q[1], 0.05); return g.toNonIndexed();
      });
      var names = mesh(THREE.mergeGeometries(tiles, false), flat({ map: atlas.map, vertexColors: true, transparent: true, depthWrite: false }), 'tritone-names');
      names.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12 * 6 * 3), 3));
      function wedge(way) { var s = new THREE.Shape(), w = RING.size, h = w * 0.9 * way; s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(0, h); s.closePath(); return new THREE.ShapeGeometry(s); }
      var marks = [1, -1].map(function (way) {
        return { way: way, r: way > 0 ? RING.up : RING.down, go: new Float32Array(12), size: new Float32Array(12), mesh: many(wedge(way), flat({ color: way > 0 ? pal.earUp : pal.earDown, side: THREE.DoubleSide }), 12, way > 0 ? 'tritone-ups' : 'tritone-downs') };
      });
      var lit = new Float32Array(12);
      // the two ways round, from the last of the first visit's pairs: up clockwise, down the other way; an arrowhead at the end of each, and what it is in words
      var LAST = ORDER[FROM + TIMES - 1], round = new THREE.Group(); round.visible = false; sc.add(round);
      var routes = [1, -1].map(function (way) {
        var a0 = Math.PI / 2 - LAST * Math.PI / 6 - way * WAY.gap * Math.PI / 180, long = -way * (180 - 2 * WAY.gap) * Math.PI / 180, color = way > 0 ? pal.earUp : pal.earDown, s = new THREE.Shape(), h = WAY.head;
        s.moveTo(-h, -h); s.lineTo(h, -h); s.lineTo(0, h); s.closePath();
        var o = { way: way, arc: mesh(new THREE.RingGeometry(WAY.r - WAY.thick / 2, WAY.r + WAY.thick / 2, WAY.n, 1, a0, long), flat({ color: color, side: THREE.DoubleSide, transparent: true }), 'tritone-way', round), head: mesh(new THREE.ShapeGeometry(s), flat({ color: color, transparent: true }), 'tritone-head', round) };
        o.at = function (k) { var a = a0 + long * k; o.arc.geometry.setDrawRange(0, 6 * Math.round(WAY.n * k)); o.head.visible = o.arc.visible = k > 0; o.head.position.set(WAY.r * Math.cos(a), WAY.r * Math.sin(a), 0.1); o.head.rotation.z = a + (way > 0 ? Math.PI : 0); };
        var t = print(512, 320, function (g) { g.font = '700 ' + WAY.word * 400 + 'px Lato, Arial, sans-serif'; g.fillText('6 steps', 256, 96); g.fillText(way > 0 ? 'up' : 'down', 256, 226); });
        o.word = mesh(new THREE.PlaneGeometry(1.28, 0.8), flat({ color: color, map: t.map, transparent: true, depthWrite: false }), 'tritone-steps', round);
        var b = a0 + long / 2; o.word.position.set(WAY.at * Math.cos(b), WAY.at * Math.sin(b), 0.05);
        return o;
      });

      /* ---------- Look inside: the tones of both notes ---------- */
      var B = BARS, inside = new THREE.Group(); inside.position.x = B.x; sc.add(inside);
      function high(p) { return (p - OCTAVES / 2) * B.tall; }
      function long(p) { var a = curve(p); return B.long * a + 0.05 * Math.min(1, a * 12); }   // (nothing at the curve's ends)
      var bars = many(new THREE.BoxGeometry(1, B.thick, 0.1), flat({}), 2 * OCTAVES, 'tritone-bars', inside);
      var lines = many(new THREE.PlaneGeometry(1, 1), flat({}), 2 * OCTAVES, 'tritone-lines', inside);
      [-1, 1].forEach(function (s) {
        var pts = []; for (var j = 0; j <= 72; j++) { var p = j / 72 * OCTAVES; pts.push(new THREE.Vector3(s * (B.gap + 0.09 + B.long * curve(p)), high(p), -0.2)); }
        inside.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: pal.earMark, transparent: true, opacity: 0.55, toneMapped: false, fog: false })));
      });
      var tags = [0, 1].map(function (j) {
        var t = print(512, 128, function (g) { g.font = '700 64px Lato, Arial, sans-serif'; g.fillText((j ? 'Second: ' : 'First: ') + NAMES[(first() + 6 * j) % 12], 256, 66); });
        mesh(new THREE.PlaneGeometry(1.8, 0.45), flat({ color: pal.earMark, map: t.map, transparent: true, depthWrite: false }), 'tritone-tag', inside).position.set((j ? 1 : -1) * (B.gap + 0.8), high(0) - 0.32, 0);
        return t;
      });
      var tagged = -1, now = first(), from = now, slid = 1, glow = [0.7, 0.7], thick = 0;   // the pair the words are for; where the bars are, in steps, and their way to a new pair; how bright each note's bars are; how thick the lines that go your way are

      function draw(dt) {
        var t = P.on ? P.t - lead : -1, still = sctx.reduced(), s = sounding(), u = s ? t - (s - 1) * NOTE : 0, mine = heard && ans[first()] || 0, j, k;
        // the ball and its wave: the same for either note
        var swell = !s ? 0 : still ? (u < NOTE - 0.08 ? 1 : 0) : Math.min(1, soft(Math.min(1, u / 0.12)), soft(Math.min(1, (NOTE - u) / 0.16)));
        ball.scale.setScalar(1 + 0.25 * swell);
        wave.visible = swell > 0; k = still ? 0.6 : u / NOTE; wave.scale.setScalar(0.42 + 0.5 * soft(k)); wave.material.opacity = still ? 0.5 : 0.8 * (1 - k) * swell;
        // the two ways round
        ways = toward(ways, stage === 'show' ? 1 : 0, dt, 0.4); round.visible = ways > 0;
        if (ways) routes.forEach(function (o) { o.at(gone); [o.arc, o.head].forEach(function (m) { m.material.opacity = ways; }); o.word.material.opacity = ways * Math.max(0, Math.min(1, gone * 3 - 2)); });
        // the answers, from the ball out to their places
        marks.forEach(function (m) {
          for (j = 0; j < 12; j++) {
            var on = ans[j] === m.way, q = at(j, m.r), e;
            m.size[j] = toward(m.size[j], on ? 1 : 0, dt, on ? 0.25 : 0.18);
            m.go[j] = on ? toward(m.go[j], 1, dt, 0.8) : m.size[j] ? m.go[j] : 0;
            e = soft(m.go[j]); o3.position.set(q[0] * e, q[1] * e, 0.6); o3.rotation.set(0, 0, 0); o3.scale.setScalar(Math.max(1e-4, m.size[j])); o3.updateMatrix(); m.mesh.setMatrixAt(j, o3.matrix);
          }
          m.mesh.instanceMatrix.needsUpdate = true;
        });
        var tint = names.geometry.attributes.color;
        for (j = 0; j < 12; j++) { k = (j - LAST + 12) % 12; lit[j] = toward(lit[j], ans[j] || stage === 'show' && Math.min(k, 12 - k) <= 6 * gone + 1e-6 ? 1 : 0, dt, stage ? 0.2 : 0.6); col.copy(pal.gallery).lerp(pal.earMark, 0.62 + 0.38 * lit[j]); for (k = 0; k < 6; k++) tint.setXYZ(j * 6 + k, col.r, col.g, col.b); }
        tint.needsUpdate = true;
        // the bars: where this pair's tones are
        if (tagged !== first()) { if (tagged >= 0) { from = now; slid = 0; } tagged = first(); tags.forEach(function (x) { x.again(); }); }
        slid = toward(slid, 1, dt, 0.8); now = from + (first() - from) * soft(slid);
        glow = glow.map(function (g, v) { return toward(g, !P.on || !s ? 0.7 : s === v + 1 ? 1 : 0.4, dt, 0.35); });
        thick = toward(thick, mine ? 1 : 0, dt, 0.4);
        for (var v = 0; v < 2; v++) for (j = 0; j < OCTAVES; j++) {
          var p = j + turn(now / 12 + v / 2), w = long(p);
          o3.position.set((v ? 1 : -1) * (B.gap + w / 2), high(p), 0); o3.rotation.set(0, 0, 0); o3.scale.set(Math.max(1e-4, w), w > 0.004 ? 1 : 1e-4, 1); o3.updateMatrix(); bars.setMatrixAt(v * OCTAVES + j, o3.matrix);
          bars.setColorAt(v * OCTAVES + j, col.copy(pal.gallery).lerp(pal.earBar, glow[v] * (0.3 + 0.7 * Math.sqrt(curve(p)))));
        }
        bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true;
        // the lines: from each of the first note's tones half an octave up, and half an octave down
        var tall = B.tall / 2, wide = 2 * B.gap - 0.12, len = Math.hypot(tall, wide), lean = Math.atan2(tall, wide), c = turn(now / 12);
        for (j = 0; j < OCTAVES; j++) [1, -1].forEach(function (way) {
          var a = j + c, b = a + way / 2, x = j * 2 + (way > 0 ? 0 : 1), both = Math.sqrt(curve(a) * curve(b)), my = way === mine ? thick : 0;
          o3.position.set(0, high(a) + way * tall / 2, -0.1 + 0.05 * my); o3.rotation.set(0, 0, way * lean); o3.scale.set(both ? len : 1e-4, 0.022 + 0.05 * my, 1); o3.updateMatrix(); lines.setMatrixAt(x, o3.matrix);
          lines.setColorAt(x, col.copy(pal.earMark).lerp(way > 0 ? pal.earUp : pal.earDown, my).lerp(pal.gallery, 1 - (0.6 + 0.4 * my) * Math.sqrt(both)));
        });
        lines.instanceMatrix.needsUpdate = true; lines.instanceColor.needsUpdate = true;
      }

      /* ---------- The line, and the buttons ---------- */
      function list(way) { return Object.keys(ans).filter(function (n) { return ans[n] === way; }).map(function (n) { return said(+n); }).join(', ') || 'none'; }
      function words() { return stage === 'show' ? EVEN : stage ? '' : view === 'inside' ? 'Bars: the tones of each note. Lines: just as far up as down.' : P.silent(); }
      // what has been answered, for those who hear it and don't see the circle
      function told() {
        var a = heard && ans[first()], u = count(1), d = count(-1);
        if (stage || !a || P.on && P.t <= lead + NOTE) return '';
        if (u + d === 12) return 'All 12 pairs: ' + u + ' up, ' + d + ' down. It went up from: ' + list(1) + '. It went down from: ' + list(-1) + '.';
        return 'Pair ' + (i + 1) + ' of 12. You heard it go ' + (a > 0 ? 'up' : 'down') + '. So far: ' + u + ' up, ' + d + ' down. This pair began on ' + said(first()) + '.';
      }
      function read() {
        if (!ui.free) return;
        var t = words(), w = told(), a = ans[first()] || 0;
        if (t !== last) { last = t; sctx.line(t); }
        if (ui.told.textContent !== w) ui.told.textContent = w;
        ui.up.disabled = ui.down.disabled = !heard;
        ui.up.setAttribute('aria-pressed', a > 0 ? 'true' : 'false'); ui.down.setAttribute('aria-pressed', a < 0 ? 'true' : 'false');
      }
      function button(words_, cls, fn) { var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = words_; b.addEventListener('click', fn); return b; }
      function span(cls, to) { var s = document.createElement('span'); if (cls) s.className = cls; to.appendChild(s); return s; }
      draw(0);

      return {
        update: function (dt) {
          P.step(dt);
          if (P.on && !heard && P.t >= lead + NOTE + 0.1) { heard = true; read(); }
          if (P.on && P.t >= lead + 2 * NOTE + TAIL) P.stop();
          if (stage) stepShow(dt);
          draw(dt);
        },
        view: function (id) { view = id; read(); },
        camera: function (id, out) { if (out.aspect < 0.9) { var d = LOWER[id]; out.eye.y += d; out.look.y += d; if (id === 'hear') out.eye.z *= BACK; } },
        controls: function (el) {
          ui.free = document.createElement('div'); ui.free.className = 'view-free heard'; ui.guide = guide.el;
          P.controls(ui.free, play);
          var pick = span('segmented', ui.free); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'What you heard');
          pick.appendChild(ui.up = button(UP, '', function () { answer(1); })); pick.appendChild(ui.down = button(DOWN, '', function () { answer(-1); }));
          ui.free.appendChild(button('Next pair', 'btn alt', next)).style.minWidth = '0';   // (on a phone it shares its row with Play and the stand's two buttons)
          ui.told = span('sr-only', ui.free); ui.told.setAttribute('role', 'status');
          el.appendChild(ui.guide); el.appendChild(ui.free);
          last = '';
          var fresh = !sctx.guided();
          ui.guide.hidden = !fresh; ui.free.hidden = fresh;
          if (fresh) { stage = 'ready'; sctx.guide(true); guide.start(); }
          read();
        },
        key: function (code) {
          if (code === 'Space') { if (stage) go(); else play(); return true; }
          if (code === 'ArrowUp' || code === 'ArrowDown') { answer(code === 'ArrowUp' ? 1 : -1); return true; }
          return false;
        },
        leave: function () { P.gone(); ui = {}; stage = last = say = ''; view = 'hear'; showing = gone = ways = 0; i = 0; heard = false; ans = {}; lead = LEAD; now = from = first(); slid = 1; tagged = -1; draw(9); },
        // for scripted checks: its state, what a note is made of, and the sound itself on any audio context
        notes: notes, voice: voice, pair: pair,
        debug: function () { return { on: P.on, t: P.t, lead: lead, pair: i, first: first(), heard: heard, answers: ORDER.map(function (n) { return ans[n] || 0; }), sounding: sounding(), swell: ball.scale.x, bars: now, stage: stage, gone: gone, FROM: FROM, SHOW: SHOW, WAY: WAY, ORDER: ORDER, NOTE: NOTE, REST: REST, LEAD: LEAD, TAIL: TAIL, RING: RING, BARS: BARS }; }
      };
    }
  });
})();
