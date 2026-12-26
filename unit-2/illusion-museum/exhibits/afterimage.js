/* Exhibit: the afterimage (Light and Color bay 1 north, a pedestal). Format: registry.js, EXHIBIT. A
   flag in odd colours hangs on a plain gray wall. Keep your eyes on the dot in its middle for half a
   minute; the flag fades away, and on the bare wall the same flag appears in other colours.
   It isn't on the screen: it's an afterimage, in the player's own eyes, so it works on any screen: the wall itself stays one
   flat gray.
   - The flag: a red field, a blue stripe at the hoist with a white crescent, a gold sun (FLAG.real). What hangs on the wall
     is its opposite, every colour 255 minus the real one (odd()): a blue-green field, a gold stripe with a black crescent, a
     deep blue sun. Those are the three pairs opponent-process theory names (red and green, blue and yellow, black and
     white), so the afterimage is close to the real flag.
   - Everything is unlit and not tone mapped, so the colours on screen are the ones written here, and the wall is neutral
     gray, not the museum's warm stone, so it doesn't tint what you see.
   - It always waits for Start. Then STARE seconds count down in the line (words changing in
     place); Show the wall now ends the wait early. The flag goes out in one short fade (FADE; a
     cut under reduced motion) and never comes back by itself: nothing flashes. The dot stays, so
     your eyes have somewhere to rest. Again puts the flag back.
   - Views: See it; Both flags (the camera steps back: the real flag hangs to the right, drawn in
     that view only, since a wide screen would show it beside the wall). Changing view puts the
     flag back and stops the count.
   - The small model in the hall is the odd flag as a card standing on the pedestal, one mesh.
   Colours: FLAG below (they are the exhibit, not the palette), and --art-after-wall, --art-after-dot
   (style.css). Where to change what: the flag's colours and shapes, FLAG and paint(); how long,
   STARE; sizes and the views, SIZE and VIEW. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180;
  var STARE = 30, FADE = 0.4;                       // seconds: how long to look, and the flag's fade out
  var SIZE = { w: 3, h: 2, gap: 1.1 };              // the flag (the space's units), and the space between the two flags
  var FLAG = { real: { field: [208, 52, 44], stripe: [36, 84, 184], moon: [255, 255, 255], sun: [244, 196, 48] } };
  function odd(c) { return [255 - c[0], 255 - c[1], 255 - c[2]]; }
  FLAG.odd = { field: odd(FLAG.real.field), stripe: odd(FLAG.real.stripe), moon: odd(FLAG.real.moon), sun: odd(FLAG.real.sun) };
  var REAL_X = SIZE.w + SIZE.gap;                   // where the real flag hangs
  // See it: the flag about half the height of what shows above the view bar, with bare wall all round it; a narrow
  // stage keeps the flag's width and a margin (hfov). Both flags: from farther back, between the two
  var VIEW = { z: 9, fov: 28, hfov: 23, bothZ: 12, bothFov: 26, bothHfov: 40 };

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
    placard: {
      saw: 'A flag in odd colors: a blue-green field, a gold stripe with a black crescent, and a deep blue sun. After you stared at it and it faded, the same flag seemed to hang on the bare wall in other colors: a red field, a blue stripe with a white crescent, a gold sun. Nothing was there. The wall is plain gray from edge to edge.',
      why: 'What you saw is an afterimage. Staring at one color for a while tires the cells in your eye that respond to it. When the color goes away, those cells answer weakly for a few seconds and their partners win.\n\nThe partners come in pairs, which is what opponent-process theory describes: red against green, blue against yellow, black against white. A cell in one of these pairs signals one color by firing more and the other by firing less, so it can never signal both at once. Tire the green side and plain gray looks reddish. Tire the yellow side and it looks blue. Tire black and it looks white. That is why every part of the flag turned into its opposite.\n\nThe afterimage moves when your eyes move, because it is in your eyes, not on the wall.',
      tryThis: 'Press Again and stare for the full 30 seconds without letting your eyes wander: the longer and steadier you look, the stronger the afterimage. When the wall is bare, blink a few times to bring the flag back. Then open Both flags to see the flag in its real colors beside the one you stared at.'
    },
    views: [
      { id: 'see', label: 'See it', eye: [0, 0, VIEW.z], look: [0, 0, 0], fov: VIEW.fov, hfov: VIEW.hfov },
      { id: 'both', label: 'Both flags', eye: [REAL_X / 2, 0, VIEW.bothZ], look: [REAL_X / 2, 0, 0], fov: VIEW.bothFov, hfov: VIEW.bothHfov }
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
      var flagMat = flat({ map: texture(THREE, paint(FLAG.odd)), transparent: true });
      var flag = new THREE.Mesh(new THREE.PlaneGeometry(SIZE.w, SIZE.h), flagMat);
      flag.position.z = 0.01; flag.name = 'afterimage-flag';
      var real = new THREE.Mesh(new THREE.PlaneGeometry(SIZE.w, SIZE.h), flat({ map: texture(THREE, paint(FLAG.real)) }));
      real.position.set(REAL_X, 0, 0.01); real.name = 'afterimage-real'; real.visible = false;
      // the dot to look at: dark with a pale rim, so it shows on the flag and on the wall
      var rim = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), flat({ color: pal.afterWall }));
      var dot = new THREE.Mesh(new THREE.CircleGeometry(0.03, 32), flat({ color: pal.afterDot }));
      rim.position.z = 0.02; dot.position.z = 0.03; dot.name = 'afterimage-dot';
      sc.add(wall, flag, real, rim, dot);

      var phase = 'ready', left = STARE, shown = 1, view = 'see', ui = {};
      function set(p) {
        phase = p;
        if (p === 'ready') { left = STARE; shown = 1; }
        if (p === 'wall' && sctx.reduced()) shown = 0;
        draw(); read();
      }
      function draw() { flagMat.opacity = shown; flag.visible = shown > 0; real.visible = view === 'both'; }
      function read() {
        if (!ui.read) return;
        var both = view === 'both';
        var t = both ? 'Left: the flag you stare at. Right: the same flag in its real colors.'
          : phase === 'ready' ? 'Press Start, then keep your eyes on the dot for ' + STARE + ' seconds.'
          : phase === 'stare' ? 'Keep your eyes on the dot: ' + Math.ceil(left - 1e-6)
          : 'Keep looking at the dot. The flag you see now isn’t on the screen.';
        var b = phase === 'ready' ? 'Start' : phase === 'stare' ? 'Show the wall now' : 'Again';
        if (t !== ui.said) { ui.said = t; ui.read.textContent = t; }
        if (ui.go.textContent !== b) ui.go.textContent = b;
        ui.go.hidden = both;
      }
      function press() { set(phase === 'ready' ? 'stare' : phase === 'stare' ? 'wall' : 'ready'); }
      draw();

      return {
        update: function (dt) {
          if (phase === 'stare') { left -= dt; if (left <= 0) { left = 0; set('wall'); } else read(); }
          else if (phase === 'wall' && shown > 0) { shown = Math.max(0, shown - dt / FADE); draw(); }
        },
        view: function (id) { view = id; set('ready'); },
        controls: function (el) {
          ui.go = document.createElement('button');
          ui.go.type = 'button'; ui.go.className = 'btn';
          ui.go.addEventListener('click', press);
          ui.read = document.createElement('span');
          ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
          ui.said = null;
          el.appendChild(ui.go); el.appendChild(ui.read);
          read();
        },
        key: function (code) { if (code === 'Space' && view === 'see') { press(); return true; } return false; },
        leave: function () { ui = {}; view = 'see'; set('ready'); },
        // for scripted checks: its state and its colours; wait(s) sets how many seconds are left
        wait: function (s) { if (phase === 'stare') { left = s; read(); } },
        debug: function () { return { phase: phase, left: left, shown: shown, view: view, real: real.visible, stare: STARE, flag: FLAG, wall: '#' + pal.afterWall.getHexString(), size: [SIZE.w, SIZE.h], realX: REAL_X }; }
      };
    }
  });
})();
