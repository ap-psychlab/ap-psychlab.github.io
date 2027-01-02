/* Exhibit: the afterimage (Light and Color bay 1 north, a pedestal). Format: registry.js, EXHIBIT. A
   flag in odd colours hangs on a plain gray wall. Keep your eyes on the dot in its middle for half a
   minute; the flag disappears, and on the bare wall the same flag appears in other colours.
   It isn't on the screen: it's an afterimage, in the player's own eyes, so it works on any screen: the wall itself stays one
   flat gray.
   - The flag: a red field, a blue stripe at the hoist with a white crescent, a gold sun (FLAG.real). What hangs on the wall
     is its opposite, every colour 255 minus the real one (odd()): a blue-green field, a gold stripe with a black crescent, a
     deep blue sun. Those are the three pairs opponent-process theory names (red and green, blue and yellow, black and
     white), so the afterimage is close to the real flag.
   - Everything is unlit and not tone mapped, so the colours on screen are the ones written here, and the wall is neutral
     gray, not the museum's warm stone, so it doesn't tint what you see.
   - The first time (run()): once its card is read, STARE seconds are counted down in the line at the top. The flag then goes at once and never
     comes back by itself: nothing flashes. The dot stays, so your eyes have somewhere to rest. LOOKING seconds later it asks what was
     on the wall (STEP; guide.js), and says that it's plain gray (TOLD). Its controls are away until the question, and the picture is never moved for
     them (engine/card.js). Then the explanation, its controls and Both flags.
   - After that it waits for Start. Show the wall ends the wait early, and Again puts the flag back.
   - Views: See it; Both flags (the camera steps back: the real flag hangs to the right, drawn in
     that view only, since a wide screen would show it beside the wall). Changing view puts the
     flag back and stops the count; the button is off in Both flags.
   - The small model in the hall is the odd flag as a card standing on the pedestal, one mesh.
   Colours: FLAG below (they are the exhibit, not the palette), and --art-after-wall, --art-after-dot
   (style.css). Where to change what: the flag's colours and shapes, FLAG and paint(); the times,
   STARE, LOOKING and TOLD; the question, STEP; the line at the top, words(); sizes and the views, SIZE and VIEW. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var STARE = 30, LOOKING = 6, TOLD = 2;            // seconds: how long to look at the flag; then at the bare wall, before the question (or before the line at the top goes); and how long the line after the answer stands
  var STEP = { name: 'Quick question', ask: 'What did you see on the wall?', choices: ['The flag in new colors', 'The same flag', 'Nothing'] };   // (guide.js)
  var SIZE = { w: 3, h: 2, gap: 1.1 };              // the flag (the space's units), and the space between the two flags
  var FLAG = { real: { field: [208, 52, 44], stripe: [36, 84, 184], moon: [255, 255, 255], sun: [244, 196, 48] } };
  function odd(c) { return [255 - c[0], 255 - c[1], 255 - c[2]]; }
  FLAG.odd = { field: odd(FLAG.real.field), stripe: odd(FLAG.real.stripe), moon: odd(FLAG.real.moon), sun: odd(FLAG.real.sun) };
  var REAL_X = SIZE.w + SIZE.gap;                   // where the real flag hangs
  // See it: the flag about half the height of what shows above the controls, with bare wall all round it, and a little below the middle (up), clear of
  // the line at the top; a narrow stage keeps the flag's width and a margin (hfov). Both flags: from farther back, between the two
  var VIEW = { up: 0.25, z: 9, fov: 28, hfov: 23, bothZ: 12, bothFov: 26, bothHfov: 40 };

  function css(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  // the flag on a canvas, in the colours given (flag units: 3 wide, 2 tall, its middle at 0, 0, y up)
  function paint(c) {
    var cv = document.createElement('canvas'), S = 300;
    cv.width = SIZE.w * S; cv.height = SIZE.h * S;
    var g = cv.getContext('2d');
    g.setTransform(S, 0, 0, -S, cv.width / 2, cv.height / 2);
    g.fillStyle = css(c.field); g.fillRect(-1.5, -1, 3, 2);
    g.fillStyle = css(c.stripe); g.fillRect(-1.5, -1, 0.8, 2);
    // the crescent: a disc with a second disc of the stripe's colour over its right side
    g.fillStyle = css(c.moon); g.beginPath(); g.arc(-1.1, 0, 0.27, 0, 2 * Math.PI); g.fill();
    g.fillStyle = css(c.stripe); g.beginPath(); g.arc(-0.98, 0.05, 0.23, 0, 2 * Math.PI); g.fill();
    // the sun: a disc and twelve rays
    g.fillStyle = css(c.sun);
    g.beginPath(); g.arc(0.72, 0, 0.3, 0, 2 * Math.PI); g.fill();
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * 2 * Math.PI, w = 0.075;
      g.beginPath();
      g.moveTo(0.72 + Math.cos(a - w / 0.36) * 0.36, Math.sin(a - w / 0.36) * 0.36);
      g.lineTo(0.72 + Math.cos(a) * 0.52, Math.sin(a) * 0.52);
      g.lineTo(0.72 + Math.cos(a + w / 0.36) * 0.36, Math.sin(a + w / 0.36) * 0.36);
      g.closePath(); g.fill();
    }
    return cv;
  }
  function texture(THREE, cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

  M.exhibit({
    id: 'afterimage',
    title: 'Afterimage',
    fox: 'There’s a strange flag with a dot in the middle. Try staring at it.',
    room: 'light-and-color',
    kind: 'pedestal',
    slot: { bay: 1, side: 'right' },
    terms: ['afterimage', 'opponent-process-theory'],
    ced: ['1.6.B.4.ii'],
    card: {
      start: { text: 'Keep your eyes on the dot in the middle of the flag for 30 seconds.' },
      why: 'You saw an **afterimage**. Staring at a color tires the cells in your eyes that respond to it. When it’s gone, their partners win for a few seconds. The partners are opposites: red and green, blue and yellow, black and white. So the whole flag turned into its opposite colors.',
      more: '**Opponent-process theory** says that we see color in these three pairs. A cell signals one color of its pair by firing more and the other by firing less, so it can’t signal both at once. The afterimage moves when your eyes do, because it’s in your eyes and not on the wall.',
      then: { title: 'See it again', text: 'Both flags puts the one you stared at beside its real colors. Again starts over. The steadier you look, the stronger it gets.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, VIEW.up, VIEW.z], look: [0, VIEW.up, 0], fov: VIEW.fov, hfov: VIEW.hfov },
      { id: 'both', label: 'Both flags', eye: [REAL_X / 2, VIEW.up, VIEW.bothZ], look: [REAL_X / 2, VIEW.up, 0], fov: VIEW.bothFov, hfov: VIEW.bothHfov, later: true }
    ],

    // the small model: the odd flag as a card standing on the pedestal (one mesh, lit by the hall)
    build: function (ctx) {
      var THREE = ctx.THREE, S = 0.3;
      var g = new THREE.PlaneGeometry(SIZE.w * S, SIZE.h * S);
      g.translate(0, SIZE.h * S / 2, 0);
      var card = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: texture(THREE, paint(FLAG.odd)), side: THREE.DoubleSide }));
      card.name = 'afterimage-model';
      card.rotation.x = -0.12;   // leaning back a little, as a card on a stand does
      ctx.kit.place(card);
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal;
      function flat(o) { o.fog = false; o.toneMapped = false; return new THREE.MeshBasicMaterial(o); }
      var wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), flat({ color: pal.afterWall }));
      var flag = new THREE.Mesh(new THREE.PlaneGeometry(SIZE.w, SIZE.h), flat({ map: texture(THREE, paint(FLAG.odd)) }));
      flag.position.z = 0.01; flag.name = 'afterimage-flag';
      var real = new THREE.Mesh(new THREE.PlaneGeometry(SIZE.w, SIZE.h), flat({ map: texture(THREE, paint(FLAG.real)) }));
      real.position.set(REAL_X, 0, 0.01); real.name = 'afterimage-real'; real.visible = false;
      // the dot to look at: dark with a pale rim, so it shows on the flag and on the wall
      var rim = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), flat({ color: pal.afterWall }));
      var dot = new THREE.Mesh(new THREE.CircleGeometry(0.03, 32), flat({ color: pal.afterDot }));
      rim.position.z = 0.02; dot.position.z = 0.03; dot.name = 'afterimage-dot';
      sc.add(wall, flag, real, rim, dot);

      var phase = 'ready', left = STARE, since = 0, view = 'see', ui = {};   // phase: ready, stare or wall; since: seconds at the bare wall
      var asking = false, begun = false, asked = false, told = null, last = '';   // asking: the first time's run is on; begun: its card has been read; told: seconds since the answer; last: the line at the top
      function set(p) {
        phase = p; since = 0;
        if (p !== 'wall') left = STARE;
        draw(); read();
      }
      function draw() { flag.visible = phase !== 'wall'; real.visible = view === 'both'; }
      function words() {
        if (view === 'both') return '';
        if (phase === 'ready') return 'Press Start, then keep your eyes on the dot.';
        if (phase === 'stare') return 'Keep your eyes on the dot: ' + Math.ceil(left - 1e-6);
        return since < LOOKING ? 'Keep looking at the dot.' : '';
      }
      // the line at the top: the seconds aren't said to a screen reader one by one
      function say(t, quiet) { if (t !== last) { last = t; sctx.line(t, quiet); } }
      function read() {
        if (!ui.go) return;
        if (told == null && (!asking || begun)) say(words(), phase === 'stare' && left < STARE);
        var b = phase === 'ready' ? 'Start' : phase === 'stare' ? 'Show the wall' : 'Again';
        if (ui.go.textContent !== b) ui.go.textContent = b;
        ui.go.disabled = view === 'both';
      }
      function press() { set(phase === 'ready' ? 'stare' : phase === 'stare' ? 'wall' : 'ready'); }
      var guide = M.guide({
        steps: [{ name: STEP.name, ask: STEP.ask, choices: STEP.choices, enter: function () {} }],
        done: function () { told = 0; sctx.rest(true); say('The wall is plain gray.'); },
        say: sctx.announce
      });
      function mode(on) { asking = on; ui.guide.hidden = !on; ui.free.hidden = on; sctx.guide(on); if (on) guide.start(); }
      function run(dt) {
        if (!begun) { begun = true; sctx.rest(true); read(); }
        if (phase === 'wall' && !asked && since >= LOOKING) { asked = true; sctx.rest(false); guide.next(); }
        if (told == null) return;
        told += dt;
        if (told >= TOLD) { told = null; last = ''; mode(false); read(); sctx.finish(); }
      }
      draw();

      return {
        update: function (dt) {
          if (asking) run(dt);
          if (phase === 'stare') { left -= dt; if (left <= 0) { left = 0; set('wall'); } else read(); }
          else if (phase === 'wall') { var was = since; since += dt; if (was < LOOKING && since >= LOOKING) read(); }
        },
        view: function (id) { view = id; set(asking ? 'stare' : 'ready'); },
        controls: function (el) {
          ui.go = document.createElement('button');
          ui.go.type = 'button'; ui.go.className = 'btn';
          ui.go.addEventListener('click', press);
          ui.free = document.createElement('div'); ui.free.className = 'view-free few'; ui.free.appendChild(ui.go);
          ui.guide = guide.el;
          el.appendChild(ui.guide); el.appendChild(ui.free);
          begun = asked = false; told = null; last = '';
          mode(!sctx.guided()); set(asking ? 'stare' : 'ready');
        },
        key: function (code) { if (code === 'Space' && view === 'see' && !asking) { press(); return true; } return false; },
        leave: function () { ui = {}; view = 'see'; asking = begun = asked = false; told = null; last = ''; set('ready'); },
        // for scripted checks: its state and its colours; wait(s) sets how many seconds are left
        wait: function (s) { if (phase === 'stare') { left = s; read(); } },
        debug: function () { return { phase: phase, left: left, since: since, asking: asking, asked: asked, told: told, shown: flag.visible ? 1 : 0, view: view, real: real.visible, stare: STARE, LOOKING: LOOKING, TOLD: TOLD, flag: FLAG, wall: '#' + pal.afterWall.getHexString(), size: [SIZE.w, SIZE.h], realX: REAL_X }; }
      };
    }
  });
})();
