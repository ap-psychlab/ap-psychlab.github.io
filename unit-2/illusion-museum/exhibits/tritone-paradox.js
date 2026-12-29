/* Exhibit: the tritone paradox (the auditory room's nook at 216, a pedestal). Format: registry.js, EXHIBIT. Two notes, one after the
   other: some people hear them go up, others hear the very same two go down. After Diana Deutsch (1986).
   - The sound (notes(), pair()): a note is six pure tones an octave apart, their loudness set by a fixed curve over pitch (curve():
     a raised cosine six octaves wide, nothing at its ends). The second note is the first moved half an octave (six steps, a
     tritone) under the same curve, so each of its tones is as far from the first note's tone above it as from the one below.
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
   Colours: --art-ear-* (style.css). Where to change what: the timing, NOTE, FADE, LEAD, REST; the sound, LOW, OCTAVES, LOUD and curve(); the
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
    placard: {
      saw: 'You heard two notes go up, or go down, and it may have seemed obvious. Someone next to you may have heard the very same notes go the other way. And after a few pairs you may have found that some went up for you and others went down.',
      why: 'Each note is really several tones played at once, an octave apart (an octave is the distance from one C to the next), with the middle ones loudest. So you can tell which note it is, a C or an F sharp, but not how high it is. It’s a C from no octave in particular.\n\nPitch is how high or low a sound seems, and your brain judges it by comparing. It takes the shortest way from one note to the next. But these two are exactly half an octave apart, which musicians call a tritone. It’s like going from 12 to 6 on a clock: just as far either way. There’s no right answer, so your brain has to settle it some other way.\n\nThe psychologist Diana Deutsch described this in 1986. She found that a person tends to hear the notes from one half of the circle as higher and those from the other half as lower, but it isn’t the same half for everyone. In one of her studies, people from California and people from the south of England tended to give opposite answers. The answers seem to be linked to the pitch of the speech you grew up hearing, though not every study has found that.',
      tryThis: 'With a class, press Play, then ask for a show of hands: who heard it go up, and who heard it go down? By yourself, answer Up or Down, press Next pair, and go on through all twelve. Then look at the circle: many people find their ups together on one side and their downs on the other. In Look inside you can see that both ways are equally far. Your answers are forgotten when you leave.'
    },
    hint: { keys: 'Space plays the pair. The up and down arrow keys answer.' },
    views: [
      { id: 'hear', label: 'Hear it', eye: [0, 0.2, 26], look: [0, 0.2, 0], fov: 15, hfov: 16 },
      { id: 'inside', label: 'Look inside', eye: [BARS.x, -0.05, 26], look: [BARS.x, -0.05, 0], fov: 16.2, hfov: 15.5 },
      { id: 'both', label: 'Side by side', split: ['hear', 'inside'] }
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
      var i = 0, lead = LEAD, heard = false, ans = {}, ui = {};   // the pair's place in ORDER; seconds before its first note; whether it has been heard; the answers: { note it begins on: 1 up, -1 down }
      function first() { return ORDER[i]; }
      var P = M.player(sctx.sound, {
        play: function (way, from, to, when) { if (lead >= from && lead < to) pair(way.ac, way.out, when(lead), first()); },
        change: function () { read(); }
      });
      function play() { if (P.on) P.stop(); else sctx.sound.ask(function () { lead = LEAD; P.start(); }); }
      function next() { sctx.sound.ask(function () { P.stop(); i = (i + 1) % 12; heard = false; lead = REST; P.start(); }); }
      function answer(way) { if (!heard) return; ans[first()] = way; read(); }
      function count(way) { return ORDER.filter(function (n) { return ans[n] === way; }).length; }
      function sounding() { var t = P.on ? P.t - lead : -1; return t >= 0 && t < NOTE ? 1 : t >= NOTE && t < 2 * NOTE ? 2 : 0; }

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
        for (j = 0; j < 12; j++) { lit[j] = toward(lit[j], ans[j] ? 1 : 0, dt, 0.6); col.copy(pal.gallery).lerp(pal.earMark, 0.62 + 0.38 * lit[j]); for (k = 0; k < 6; k++) tint.setXYZ(j * 6 + k, col.r, col.g, col.b); }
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
      // what the line says, and what follows it for those who hear it and don't see the circle
      function words() {
        var a = heard && ans[first()], u = count(1), d = count(-1), way = a > 0 ? 'up' : 'down';
        if (P.on && !(a && P.t > lead + NOTE)) return ['Pair ' + (i + 1) + ' of 12. Listen.'];
        if (!heard) return ['Press Play. Do the two notes go up or down?'];
        if (!a) return ['Did it go up or down?'];
        if (u + d === 12) return ['All 12 pairs: ' + u + ' up, ' + d + ' down. Are the ups together on the circle?', ' It went up from: ' + list(1) + '. It went down from: ' + list(-1) + '.'];
        return ['You heard it go ' + way + '. Really it’s neither: up and down are equally far. So far: ' + u + ' up, ' + d + ' down.', ' This pair began on ' + said(first()) + '.'];
      }
      function read() {
        if (!ui.read) return;
        var w = words(), a = ans[first()] || 0;
        if (ui.say.textContent !== w[0]) ui.say.textContent = w[0];
        if (ui.more.textContent !== (w[1] || '')) ui.more.textContent = w[1] || '';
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
          draw(dt);
        },
        controls: function (el) {
          P.controls(el, play);
          var pick = span('segmented', el); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'What you heard');
          pick.appendChild(ui.up = button('Up', '', function () { answer(1); })); pick.appendChild(ui.down = button('Down', '', function () { answer(-1); }));
          el.appendChild(button('Next pair', 'btn alt', next));
          ui.read = span('view-read', el); ui.read.setAttribute('role', 'status'); ui.say = span('', ui.read); ui.more = span('sr-only', ui.read);
          P.offLine(el);
          read();
        },
        key: function (code) {
          if (code === 'Space') { play(); return true; }
          if (code === 'ArrowUp' || code === 'ArrowDown') { answer(code === 'ArrowUp' ? 1 : -1); return true; }
          return false;
        },
        leave: function () { P.gone(); ui = {}; i = 0; heard = false; ans = {}; lead = LEAD; now = from = first(); slid = 1; tagged = -1; draw(9); },
        // for scripted checks: its state, what a note is made of, and the sound itself on any audio context
        notes: notes, voice: voice, pair: pair,
        debug: function () { return { on: P.on, t: P.t, lead: lead, pair: i, first: first(), heard: heard, answers: ORDER.map(function (n) { return ans[n] || 0; }), sounding: sounding(), swell: ball.scale.x, bars: now, ORDER: ORDER, NOTE: NOTE, REST: REST, LEAD: LEAD, TAIL: TAIL, RING: RING, BARS: BARS }; }
      };
    }
  });
})();
