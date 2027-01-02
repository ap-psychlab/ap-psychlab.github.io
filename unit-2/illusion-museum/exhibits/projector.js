/* Exhibit: Projector (a puzzle), full size, on the south wall of the Motion wing's open hall, east of the apse.
   Registers with APPSYCH_MUSEUM (format: registry.js, EXHIBIT and PUZZLES).
   A film of the spirit fox leaping a gap has been cut into six strips of three pictures, which lie out of
   order in a rack under the screen (slots 1 to 6, two across and three down, read like a page). The screen
   plays whatever the rack holds, slot by slot, over and over. Drag a strip onto another's slot and the two
   swap (by keyboard: Tab to a strip, the arrow keys move it a slot). Solved when the whole film has played
   through once in order. The film is drawn in code (paintFrame(), POSES): the fox trots to the edge of a cliff, stops,
   crouches, leaps, lands and trots off, in flat shapes. Its place across the picture runs steadily from left to right, so
   a strip's place in the film can be read from where the fox is in it, even small.
   A screen showing one still picture after another is apparent movement for real, so the film is simply played, PICS
   pictures at RATE.start a second, with no shutter and no flicker drawn. Speed runs from 1 picture a second, where it falls
   apart into stills, to RATE.max (12: at that speed no spot of the picture changes more than twice a second, jumbled or in
   order; the safe limit is three).
   How it's drawn: one canvas (the atlas) holds the six strips, each a row of three pictures between two
   bands of sprocket holes, and under them the slots' numbers and a gold patch. One unlit mesh (film) holds
   the screen, the six strips, the numbers, a gold edge round the number of the slot that's on screen and a frame round the
   strip that has the keyboard, all quads on the wall's plane taking their UVs from the atlas: a draw call.
   The screen's UVs change with each picture; a strip's corners move while it's dragged or gliding to a
   slot. What the pointer and Tab pick are unseen quads over the strips.
   How it behaves:
   - It runs in the hall by itself (ctx.animate), jumbled until it's solved, so you meet a film that jumps.
     Under reduced motion it holds one picture until you press Run, and stops again when you leave.
   - Three pictures a strip and six strips. The start (START) has no strip in its own slot.
   - Only a whole pass in order solves it, counted picture by picture (seen), and it's solved as the last one's time ends; so the film has been
     seen from start to end before the explanation (engine/card.js). A strip moved mid-pass starts the count again. If it's paused with the strips
     in order, the line at the top says to run it.
   - Until it's solved its one control is Run; Speed, its number and Next picture come after the explanation. The number keeps its width.
   - The projector itself (a stand beside the ring, aimed at the screen, and a faint beam) is furniture:
     its reels don't turn (a draw call each for a detail behind you). No view shows it.
   - Unlit and not tone mapped, like every picture that is the exhibit's point; it doesn't follow the night
     (a lit screen in a dim hall is what a projector does). indoors: nothing of it shows from outside.
   - bounds: it stands off to one side of the hall, so from most of the rotunda the arch doesn't show it, and
     it isn't drawn then (engine/sight.js). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M || !M.getRoom('motion')) return;
  var ROOM = M.getRoom('motion'), F = M.frame(180);
  function P(u, v, y) { var a = F.at(u, v); return [a[0], y || 0, a[1]]; }
  var WALL = ROOM.bays[ROOM.bays.length - 1].u + 6 + ROOM.hall.length;   // the hall's south wall (u)
  var VC = -4.25;                                    // the panel's middle (v): the wall east of the apse's arch
  var RING_U = WALL - 4.4, EYE_H = 1.55;
  var SCREEN = { w: 2.2, h: 1.2375, y: 2.0 };        // the screen: its size and its foot (no bigger: on a phone it and the rack must both fit above the view bar)
  var STRIP = { w: 1.56, h: 0.4, cols: [-0.81, 0.99], rows: [1.66, 1.2, 0.74] };   // a strip; each column's middle and each row's
  var NUM = 0.16, RACK = 1.83;                       // a slot's number, to the left of it; the rack's half-width (the whole of it fits a phone's See it)
  var PER = 3, STRIPS = 6, PICS = PER * STRIPS;
  var RATE = { min: 1, max: 12, start: 10 };         // pictures a second
  var START = [3, 5, 0, 4, 1, 2];                    // which strip lies in each slot to start with
  var OFF = { screen: 0.07, strip: 0.11, held: 0.17, mark: 0.105 };   // how far off the wall each lies
  var STAND = { u: WALL - 3.7, v: VC + 1.3, lens: 1.5 };

  /* ---------- The film: 18 pictures of the fox, x across the picture (0 to 1), elev its feet's height above the
     ground (of the picture's height), pitch (degrees, nose up), crouch (0 to 1), its four legs' angles from
     straight down (degrees, forward +: near fore, far fore, near hind, far hind), how bent they are, and how
     far its tails lift ---------- */
  var POSES = [
    [0.06, 0, 0, 0, [22, -22, -22, 22], 0.15, 0], [0.13, 0, 0, 0, [-22, 22, 22, -22], 0.15, 5], [0.20, 0, 0, 0, [22, -22, -22, 22], 0.15, 0],
    [0.25, 0, 0, 0, [-18, 18, 18, -18], 0.15, 5], [0.30, 0, 0, 0, [12, -12, -12, 12], 0.1, 0], [0.33, 0, -7, 0, [0, 3, 0, -3], 0, -5],
    [0.335, 0, -8, 0.35, [8, 10, -6, -8], 0.5, 10], [0.34, 0, -10, 0.7, [12, 14, -10, -12], 0.8, 25], [0.343, 0, -4, 1, [14, 16, -14, -16], 1, 40],
    [0.40, 0.045, 28, 0, [55, 45, -50, -40], 0.1, -20], [0.47, 0.15, 20, 0, [62, 55, -62, -55], 0, -30], [0.54, 0.21, 6, 0, [60, 52, -60, -52], 0, -30],
    [0.61, 0.20, -8, 0, [58, 50, -58, -50], 0, -25], [0.68, 0.135, -20, 0, [50, 42, -55, -48], 0, -15], [0.735, 0.05, -26, 0, [38, 30, -45, -38], 0.1, 0],
    [0.775, 0, -10, 0.8, [20, 14, 10, 4], 0.8, 30], [0.83, 0, 0, 0.3, [10, -6, -8, 10], 0.4, 15], [0.90, 0, 0, 0, [-22, 22, 22, -22], 0.15, 0]
  ];
  var PIC = { w: 256, h: 144, ground: 108, gapA: 0.385, gapB: 0.72 };   // a picture, in the atlas's pixels
  var ATLAS = { w: 800, h: 1144, row: 180, band: 18, gap: 8, tile: 64, numY: 1080 };
  function picRect(strip, j) { return [ATLAS.gap + j * (PIC.w + ATLAS.gap), strip * ATLAS.row + ATLAS.band, PIC.w, PIC.h]; }
  function stripRect(strip) { return [0, strip * ATLAS.row, ATLAS.w, ATLAS.row]; }
  function tileRect(i) { return [i * ATLAS.tile + 2, ATLAS.numY + 2, ATLAS.tile - 4, ATLAS.tile - 4]; }   // 0 to 5 the numbers, 7 the gold patch

  function paintFrame(g, x0, y0, pose, col) {
    var W = PIC.w, H = PIC.h, GY = PIC.ground, D2R = Math.PI / 180;
    g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    g.fillStyle = col.sky; g.fillRect(0, 0, W, H);
    g.fillStyle = col.moon; g.beginPath(); g.arc(W * 0.8, H * 0.24, 17, 0, 6.2832); g.fill();
    g.fillStyle = col.star; [[22, 20], [60, 44], [96, 16], [140, 36], [118, 62], [232, 70], [176, 14]].forEach(function (s) { g.fillRect(s[0], s[1], 2, 2); });
    g.fillStyle = col.gap; g.fillRect(W * PIC.gapA, GY + 10, W * (PIC.gapB - PIC.gapA), H - GY - 10);
    g.fillStyle = col.rock; g.fillRect(0, GY, W * PIC.gapA, H - GY); g.fillRect(W * PIC.gapB, GY, W * (1 - PIC.gapB), H - GY);
    g.fillStyle = col.rockTop; g.fillRect(0, GY, W * PIC.gapA, 4); g.fillRect(W * PIC.gapB, GY, W * (1 - PIC.gapB), 4);
    // the fox, facing right: its own frame has its body's middle at the origin, y down
    var LEG = 13, crouch = pose[3], up = LEG * (1 - 0.5 * crouch) + 6;
    g.translate(pose[0] * W, GY - pose[1] * H - up); g.rotate(-pose[2] * D2R);
    function leg(hx, hy, ang, far) {
      var a = ang * D2R, bend = pose[5], len = LEG * (1 - 0.5 * crouch), fx = hx + Math.sin(a) * len, fy = hy + Math.cos(a) * len;
      var kx = (hx + fx) / 2 + (hx > 0 ? -1 : 1) * bend * 5, ky = (hy + fy) / 2;
      g.strokeStyle = far ? col.foxFar : col.fox; g.lineWidth = 3.6; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    }
    leg(9, 3, pose[4][1], true); leg(-10, 3, pose[4][3], true);
    [205, 172, 140].forEach(function (deg, i) {   // three tails, fanned behind
      var a = (deg + pose[6] * (i === 0 ? 0.3 : i === 1 ? 0.7 : 1)) * D2R, L = 21 - i * 2, tx = -13 + Math.cos(a) * L, ty = -2 - Math.sin(a) * L, nx = -Math.sin(a), ny = -Math.cos(a);
      g.fillStyle = i === 1 ? col.fox : col.foxFar;
      g.beginPath(); g.moveTo(-12, -1); g.quadraticCurveTo(-13 + Math.cos(a) * L * 0.55 + nx * 6, -2 - Math.sin(a) * L * 0.55 + ny * 6, tx, ty);
      g.quadraticCurveTo(-13 + Math.cos(a) * L * 0.55 - nx * 6, -2 - Math.sin(a) * L * 0.55 - ny * 6, -12, -1); g.fill();
    });
    g.fillStyle = col.fox; g.beginPath(); g.ellipse(0, 0, 15, 7.2, 0, 0, 6.2832); g.fill();
    g.beginPath(); g.moveTo(10, -4); g.lineTo(18, -11); g.lineTo(21, -3); g.closePath(); g.fill();   // the neck
    g.beginPath(); g.arc(18, -9, 6.2, 0, 6.2832); g.fill();
    g.beginPath(); g.moveTo(21, -12); g.lineTo(29, -6.5); g.lineTo(20, -4.5); g.closePath(); g.fill();   // the snout
    g.beginPath(); g.moveTo(13, -12); g.lineTo(13.5, -21); g.lineTo(18.5, -14.5); g.closePath(); g.fill();   // the ears
    g.beginPath(); g.moveTo(17.5, -14); g.lineTo(20.5, -21.5); g.lineTo(23, -12.5); g.closePath(); g.fill();
    g.fillStyle = col.ink; g.beginPath(); g.arc(20.3, -9.6, 1.2, 0, 6.2832); g.fill(); g.beginPath(); g.arc(28.6, -6.6, 1.1, 0, 6.2832); g.fill();
    leg(9, 3, pose[4][0], false); leg(-10, 3, pose[4][2], false);
    g.restore();
  }

  M.exhibit({
    id: 'projector',
    title: 'Projector',
    fox: 'The projector’s film is all out of order. Could you fix it?',
    room: 'motion',
    kind: 'full',
    puzzle: true,
    indoors: true,
    bounds: P(WALL - 1.8, VC + 0.5, 1.9).concat([3.9]),   // the panel on the wall, the stand and the beam between them
    ring: { at: P(RING_U, VC), facing: 180 },
    shard: { at: P(RING_U - 1.3, VC - 0.5), from: P(STAND.u, STAND.v, 1.4) },
    terms: ['apparent-movement'],
    ced: ['2.1.B.4'],
    card: {
      start: { text: 'The film was cut into six strips, and they’re out of order. Put them back in the right order.',
        keys: 'Drop a strip on another one’s slot to swap them.', touch: 'Drop a strip on another one’s slot to swap them.' },
      why: 'Nothing on the screen ever moved. You saw eighteen still pictures. Shown quickly, each a little different from the last, they join up in your brain as one leap. Seeing motion when nothing is moving is **apparent movement**.',
      more: 'Every film and cartoon works this way, and so does the screen you’re looking at. It’s also why the order mattered: at each wrong cut the two pictures were too different for your brain to join, so the fox jumped.',
      then: { title: 'Slow it down', text: 'Slide Speed down to 1 or 2 pictures a second and the leap falls apart into stills. What’s the slowest speed at which the fox still moves?' }
    },
    views: [
      { id: 'see', label: 'See it', eye: P(RING_U, VC, EYE_H), look: P(WALL, VC, 1.88), fov: 50, hfov: 46 },
      { id: 'strips', label: 'The strips', eye: P(WALL - 2.35, VC, 1.25), look: P(WALL, VC, 1.19), fov: 52, hfov: 76 }
    ],

    build: function (ctx) {
      var THREE = ctx.THREE, pal = ctx.pal, k = ctx.kit, V3 = THREE.Vector3;
      var NO = { collide: false, shadow: false };
      function css(c) { return '#' + c.getHexString(); }

      /* ---------- The atlas ---------- */
      var canvas = document.createElement('canvas'); canvas.width = ATLAS.w; canvas.height = ATLAS.h;
      (function () {
        var g = canvas.getContext('2d'), i, j;
        var col = { sky: css(pal.filmSky), moon: css(pal.filmMoon), star: css(pal.filmMoon), gap: css(pal.filmGap), rock: css(pal.filmRock), rockTop: css(pal.filmRockTop),
          fox: css(pal.filmFox), foxFar: css(pal.filmFoxFar), ink: css(pal.filmInk) };
        g.fillStyle = css(pal.filmBase); g.fillRect(0, 0, ATLAS.w, ATLAS.h);
        for (i = 0; i < STRIPS; i++) {
          for (j = 0; j < PER; j++) { var r = picRect(i, j); paintFrame(g, r[0], r[1], POSES[i * PER + j], col); }
          g.fillStyle = css(pal.filmHole);   // sprocket holes along both edges
          for (var x = 10; x < ATLAS.w - 10; x += 22) { g.fillRect(x, i * ATLAS.row + 5, 10, 8); g.fillRect(x, i * ATLAS.row + ATLAS.row - 13, 10, 8); }
        }
        g.font = '700 44px Lato, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (i = 0; i < 6; i++) {
          g.fillStyle = css(pal.projectorBody); g.fillRect(i * ATLAS.tile, ATLAS.numY, ATLAS.tile, ATLAS.tile);
          g.fillStyle = css(pal.projectorTrim); g.fillText(String(i + 1), i * ATLAS.tile + ATLAS.tile / 2, ATLAS.numY + ATLAS.tile / 2 + 3);
        }
        g.fillStyle = css(pal.ring); g.fillRect(7 * ATLAS.tile, ATLAS.numY, ATLAS.tile, ATLAS.tile);
      })();
      var atlas = new THREE.CanvasTexture(canvas);
      atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8;

      /* ---------- The wall's plane: x to your right as you face it, y up, off out from the wall ---------- */
      var right = new V3().fromArray(P(0, 1)).sub(new V3().fromArray(P(0, 0))), out = new V3().fromArray(P(-1, 0)).sub(new V3().fromArray(P(0, 0)));
      var origin = new V3().fromArray(P(WALL, VC, 0));
      function at(x, y, off, v) { return (v || new V3()).copy(origin).addScaledVector(right, x).addScaledVector(out, off).setY(y); }
      function slotAt(s) { return [STRIP.cols[s % 2], STRIP.rows[Math.floor(s / 2)]]; }   // a slot's middle on the plane
      function numAt(s) { var p = slotAt(s); return [p[0] - STRIP.w / 2 - NUM / 2 - 0.04, p[1]]; }   // and its number's

      /* ---------- The one mesh: quad 0 the screen, 1–6 the strips (by strip), 7–12 the numbers, 13 the mark, 14–17 the keyboard's frame ---------- */
      var NQ = 18, pos = new Float32Array(NQ * 18), uv = new Float32Array(NQ * 12), _a = new V3();
      function quad(q, x, y, w, h, off) {
        var c = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
        for (var i = 0; i < 6; i++) { at(x + c[i][0] * w / 2, y + c[i][1] * h / 2, off, _a); _a.toArray(pos, q * 18 + i * 3); }
      }
      function quadUV(q, r) {
        var u0 = r[0] / ATLAS.w, u1 = (r[0] + r[2]) / ATLAS.w, v1 = 1 - r[1] / ATLAS.h, v0 = 1 - (r[1] + r[3]) / ATLAS.h;
        [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]].forEach(function (t, i) { uv[q * 12 + i * 2] = t[0]; uv[q * 12 + i * 2 + 1] = t[1]; });
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage));
      var film = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: atlas, toneMapped: false }));
      film.frustumCulled = false; film.name = 'projector-film';
      k.object(film);
      quad(0, 0, SCREEN.y + SCREEN.h / 2, SCREEN.w, SCREEN.h, OFF.screen);
      for (var q = 0; q < 6; q++) {
        var sl = slotAt(q);
        quadUV(1 + q, stripRect(q));
        quad(7 + q, numAt(q)[0], sl[1], NUM, NUM, OFF.mark); quadUV(7 + q, tileRect(q));
      }
      for (q = 13; q < 18; q++) quadUV(q, tileRect(7));

      /* ---------- State ---------- */
      var order = START.slice();
      if (ctx.isSolved()) order.sort();                 // order[slot] = the strip lying in it (in the film's own order if it was solved on an earlier visit)
      var strips = [];                                   // by strip: where it is on the plane, where it's going, its unseen quad
      var hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
      for (q = 0; q < STRIPS; q++) {
        var hit = new THREE.Mesh(new THREE.PlaneGeometry(STRIP.w, STRIP.rows[0] - STRIP.rows[1]), hitMat);   // as tall as a row of the rack: 40 px on a phone
        hit.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, new V3(0, 1, 0), out));
        k.object(hit);
        strips.push({ id: q, x: 0, y: 0, to: null, held: false, hit: hit });
      }
      order.forEach(function (id, s) { var p = slotAt(s); strips[id].x = p[0]; strips[id].y = p[1]; });
      function slotOf(id) { return order.indexOf(id); }
      var byHit = function (h) { return strips.filter(function (s) { return s.hit === h; })[0] || null; };
      var pic = 0, clock = 0, rate = RATE.start, running = !ctx.reduced(), seen = 0, focused = null, ui = {}, drag = null, said = '';   // said: the line at the top

      function inOrder() { return order.every(function (id, s) { return id === s; }); }
      function placeStrip(s) {
        quad(1 + s.id, s.x, s.y, STRIP.w, STRIP.h, s.held ? OFF.held : OFF.strip);
        at(s.x, s.y, (s.held ? OFF.held : OFF.strip) + 0.01, s.hit.position);
        if (focused === s) frame(s);
        geo.attributes.position.needsUpdate = true;
      }
      function frame(s) {   // the keyboard's frame: four thin bars round a strip, or nothing
        var t = 0.03, w = STRIP.w + 0.06, h = STRIP.h + 0.06, off = (s && s.held ? OFF.held : OFF.strip) + 0.004;
        if (!s) { for (var i = 14; i < 18; i++) quad(i, 0, 0, 0, 0, 0); }
        else { quad(14, s.x, s.y + h / 2, w + t, t, off); quad(15, s.x, s.y - h / 2, w + t, t, off); quad(16, s.x - w / 2, s.y, t, h, off); quad(17, s.x + w / 2, s.y, t, h, off); }
        geo.attributes.position.needsUpdate = true;
      }
      function show() {   // the picture on the screen, and the mark beside the slot it comes from
        var slot = Math.floor(pic / PER), p = numAt(slot);
        quadUV(0, picRect(order[slot], pic % PER)); geo.attributes.uv.needsUpdate = true;
        quad(13, p[0], p[1], NUM + 0.06, NUM + 0.06, OFF.mark - 0.004); geo.attributes.position.needsUpdate = true;   // a gold edge round that slot's number
      }
      function count() {   // a whole pass in order, picture by picture, solves it
        if (!inOrder()) { seen = 0; return; }
        seen = pic === 0 ? 1 : seen > 0 && seen === pic ? seen + 1 : 0;
      }
      function step(n) {   // on to the next picture; the pass is over when the last one has had its time
        for (var i = 0; i < n; i++) {
          if (seen === PICS && pic === PICS - 1) ctx.solve();
          pic = (pic + 1) % PICS; count();
        }
        show(); read();
      }
      function advance(dt) {
        if (!running) return;
        clock += dt * rate;
        var n = Math.floor(clock);
        if (n > 0) { clock -= n; step(Math.min(n, PICS)); }
      }
      function swap(a, b) {   // the strips in slots a and b change places
        if (a === b || a < 0 || b < 0 || a >= STRIPS || b >= STRIPS) return false;
        var t = order[a]; order[a] = order[b]; order[b] = t;
        seen = 0; count(); show(); read();
        return true;
      }
      function home(s) {   // a strip to its slot: a glide, or at once under reduced motion
        var p = slotAt(slotOf(s.id));
        if (ctx.reduced()) { s.x = p[0]; s.y = p[1]; s.to = null; placeStrip(s); } else s.to = p;
      }
      function read() {
        if (!ui.read) return;
        var l = !running && inOrder() && !ctx.isSolved() ? 'Press Run to watch the film.' : '';
        if (l !== said) { said = l; ctx.line(l); }
        var r = Math.round(rate), t = running ? r + (r === 1 ? ' picture a second' : ' pictures a second') : 'Picture ' + (pic + 1) + ' of ' + PICS;
        if (ui.read.textContent !== t) ui.read.textContent = t;
      }
      function sync() { if (ui.later) ui.later.forEach(function (n) { n.hidden = !ctx.isSolved(); n.style.display = n.hidden ? 'none' : ''; }); }
      function setRunning(on) { running = on; clock = 0; M.controls.playing(ui.run, on); read(); }
      strips.forEach(placeStrip); frame(null); count(); show();
      ctx.animate(function (t, dt) { advance(dt); glide(dt); });   // in the hall and while it's open; not under reduced motion (update() runs it then)
      function glide(dt) {
        strips.forEach(function (s) {
          if (!s.to || s.held) return;
          var dx = s.to[0] - s.x, dy = s.to[1] - s.y, d = Math.hypot(dx, dy), m = dt * Math.max(1.2, d * 9);
          if (d <= m) { s.x = s.to[0]; s.y = s.to[1]; s.to = null; } else { s.x += dx / d * m; s.y += dy / d * m; }
          placeStrip(s);
        });
      }

      /* ---------- The screen's frame, the rack and the projector: furniture, two materials ---------- */
      var body = new THREE.MeshLambertMaterial({ color: pal.projectorBody }); body.name = 'projector-body';
      var trim = new THREE.MeshLambertMaterial({ color: pal.projectorTrim }); trim.name = 'projector-trim';
      var sy = SCREEN.y, sw = SCREEN.w / 2, B = 0.09;
      k.wbox(WALL - 0.05, WALL, VC - sw - B, VC + sw + B, sy - B, sy + SCREEN.h + B, body, NO);                        // the screen's board
      [[sy - B, sy], [sy + SCREEN.h, sy + SCREEN.h + B]].forEach(function (y) { k.wbox(WALL - 0.1, WALL, VC - sw - B, VC + sw + B, y[0], y[1], trim, NO); });
      [-1, 1].forEach(function (s) { k.wbox(WALL - 0.1, WALL, VC + s * sw + (s < 0 ? -B : 0), VC + s * sw + (s < 0 ? 0 : B), sy, sy + SCREEN.h, trim, NO); });
      var rx = RACK, ry0 = STRIP.rows[2] - STRIP.h / 2 - 0.12, ry1 = STRIP.rows[0] + STRIP.h / 2 + 0.1;
      k.wbox(WALL - 0.07, WALL, VC - rx, VC + rx, ry0, ry1, body, NO);                                     // the rack's board
      STRIP.rows.forEach(function (y) { k.wbox(WALL - 0.16, WALL, VC - rx, VC + rx, y - STRIP.h / 2 - 0.05, y - STRIP.h / 2 - 0.02, trim, NO); });   // a ledge under each row
      // the projector on its stand, aimed at the middle of the screen
      var lens = new V3().fromArray(P(STAND.u, STAND.v, STAND.lens)), aim = at(0, SCREEN.y + SCREEN.h / 2, 0), turn = new THREE.Matrix4().lookAt(aim, lens, new V3(0, 1, 0)).setPosition(lens);
      function part(g, m) { g.applyMatrix4(turn); k.addWorld(k.metreUVs(g), m, { shadow: false }); }
      function boxAt(x, y, z, sx, syy, sz, m) { var g = new THREE.BoxGeometry(sx, syy, sz); g.translate(x, y, z); part(g, m); }
      function drum(x, y, z, r, len, m, axis) { var g = new THREE.CylinderGeometry(r, r, len, 20); if (axis === 'z') g.rotateX(Math.PI / 2); else g.rotateZ(Math.PI / 2); g.translate(x, y, z); part(g, m); }
      boxAt(0, 0, -0.1, 0.26, 0.34, 0.5, body);              // its body (local +z is toward the screen)
      drum(0, 0, 0.21, 0.075, 0.14, trim, 'z');              // the lens
      drum(0, 0.36, -0.28, 0.2, 0.05, trim, 'x'); drum(0, 0.3, 0.08, 0.2, 0.05, trim, 'x');   // two reels
      boxAt(0, 0.2, -0.1, 0.05, 0.1, 0.42, body);
      var post = new THREE.CylinderGeometry(0.04, 0.05, STAND.lens - 0.2, 10); post.translate(lens.x, (STAND.lens - 0.2) / 2, lens.z); k.addWorld(k.metreUVs(post), body, { shadow: false });
      var foot = new THREE.CylinderGeometry(0.3, 0.34, 0.06, 20); foot.translate(lens.x, 0.03, lens.z); k.addWorld(k.metreUVs(foot), body, { shadow: false });
      k.collide(new M.collision.Cyl(lens.x, lens.z, 0.36, 0, 1.9));
      // its beam: a faint wedge of light from the lens to the screen's four corners
      (function () {
        var c = [[-sw, sy], [sw, sy], [sw, sy + SCREEN.h], [-sw, sy + SCREEN.h]].map(function (p) { return at(p[0], p[1], OFF.screen + 0.01); }), v = [];
        var tip = lens.clone().addScaledVector(aim.clone().sub(lens).normalize(), 0.3);
        for (var i = 0; i < 4; i++) { var a = c[i], b = c[(i + 1) % 4]; v.push(tip.x, tip.y, tip.z, a.x, a.y, a.z, b.x, b.y, b.z); }
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        var beam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: pal.filmMoon, transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
        beam.name = 'projector-beam'; beam.renderOrder = 2; k.object(beam);
      })();

      /* ---------- Moving a strip ---------- */
      var plane = new THREE.Plane(), _p = new V3();
      function onPlane(ray, off) {   // where the pointer's ray meets the strips' plane: [x, y] on it, or null
        plane.setFromNormalAndCoplanarPoint(out, at(0, 0, off, _a));
        if (!ray.intersectPlane(plane, _p)) return null;
        _p.sub(origin); return [_p.dot(right), _p.y];
      }
      function nearestSlot(x, y) {
        var best = -1, bd = 1e9;
        for (var s = 0; s < STRIPS; s++) { var p = slotAt(s), d = Math.abs(x - p[0]) / (STRIP.w / 2 + 0.1) + Math.abs(y - p[1]) / (STRIP.h / 2 + 0.06); if (d < bd) { bd = d; best = s; } }
        return Math.abs(x - slotAt(best)[0]) <= STRIP.w / 2 + 0.1 && Math.abs(y - slotAt(best)[1]) <= STRIP.h / 2 + 0.06 ? best : -1;
      }
      function button(text, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = cls; b.addEventListener('click', fn); return b; }

      return {
        pieces: START.map(function (id) { return strips[id].hit; }),   // as they lay to start with (never in the film's own order: Tab would give it away); the keyboard stays with a strip as it moves
        grab: function (piece, point) {
          var s = byHit(piece);
          if (!s) return false;
          strips.forEach(function (x) { if (x.to) { x.x = x.to[0]; x.y = x.to[1]; x.to = null; placeStrip(x); } });
          _p.copy(point).sub(origin);
          drag = { s: s, dx: s.x - _p.dot(right), dy: s.y - _p.y };
          s.held = true; placeStrip(s);
          return true;
        },
        drag: function (dx, dy, view, piece, ray) {
          if (!piece || !drag || !ray) return;
          var p = onPlane(ray, OFF.strip);
          if (!p) return;
          var s = drag.s, lim = RACK + 0.3 - STRIP.w / 2;
          s.x = Math.max(-lim, Math.min(lim, p[0] + drag.dx)); s.y = Math.max(STRIP.rows[2] - 0.3, Math.min(SCREEN.y + SCREEN.h, p[1] + drag.dy));
          placeStrip(s);
        },
        drop: function () {
          if (!drag) return;
          var s = drag.s, from = slotOf(s.id), to = nearestSlot(s.x, s.y);
          drag = null; s.held = false;
          if (to >= 0 && to !== from) { var other = strips[order[to]]; swap(from, to); home(other); }
          home(s); placeStrip(s);
        },
        focus: function (piece) { focused = byHit(piece); frame(focused); },
        key: function (code, view, piece) {
          if (code === 'Space') { setRunning(!running); return true; }
          var s = byHit(piece), by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[code];
          if (!s || !by) return false;
          var from = slotOf(s.id), to = from + by;
          if (Math.abs(by) === 1 && Math.floor(to / 2) !== Math.floor(from / 2)) return true;   // ← → stay in their row
          if (to < 0 || to >= STRIPS) return true;
          var other = strips[order[to]];
          swap(from, to); home(other); home(s);
          return true;
        },
        // See it on a tall stage: looked at from a little higher, so that the screen is clear of the line at the top
        camera: function (id, out) { if (id === 'see' && out.aspect < 1) { out.eye.y = EYE_H + 0.25; out.look.y = 1.88 + 0.25; } },
        update: function (dt) { if (ctx.reduced()) { advance(dt); glide(dt); } },
        controls: function (el) {
          if (ctx.reduced()) setRunning(false);   // on opening: it holds a picture until asked
          ui.run = M.controls.play(running, 'Run', function () { setRunning(!running); });
          var lab = document.createElement('label'); lab.className = 'view-range'; lab.appendChild(document.createTextNode('Speed'));
          var r = document.createElement('input'); r.type = 'range'; r.min = RATE.min; r.max = RATE.max; r.step = 1; r.value = rate;
          r.addEventListener('input', function () { rate = +r.value; read(); });
          r.style.width = 'min(120px, 24vw)'; lab.appendChild(r);
          var next = M.controls.next('Next picture', function () { setRunning(false); step(1); });
          ui.read = document.createElement('span'); ui.read.className = 'view-read'; ui.read.style.minWidth = '10.5em'; ui.read.style.whiteSpace = 'nowrap';
          ui.later = [lab, next, ui.read];
          var row = document.createElement('div'); row.className = 'view-free';
          [ui.run, lab, next, ui.read].forEach(function (n) { row.appendChild(n); });
          el.appendChild(row); said = ''; sync();
          read();
        },
        solved: function () { sync(); },
        again: function () { order = START.slice(); strips.forEach(function (s) { var p = slotAt(slotOf(s.id)); s.x = p[0]; s.y = p[1]; s.to = null; placeStrip(s); }); pic = 0; clock = 0; seen = 0; count(); show(); },
        leave: function () {
          strips.forEach(function (s) { s.held = false; if (s.to) { s.x = s.to[0]; s.y = s.to[1]; s.to = null; } placeStrip(s); });
          drag = null; ui = {}; rate = RATE.start; setRunning(!ctx.reduced());
        },
        // for scripted checks: what lies where, what's on the screen, and where things are in the hall
        debug: function () {
          var slot = Math.floor(pic / PER), id = order[slot], pose = POSES[id * PER + pic % PER];
          return { order: order.slice(), start: START.slice(), pic: pic, slot: slot, strip: id, film: id * PER + pic % PER, rate: rate, running: running, seen: seen, inOrder: inOrder(),
            pics: PICS, per: PER, max: RATE.max, min: RATE.min, fox: [pose[0], (PIC.ground - pose[1] * PIC.h - 13 * (1 - 0.5 * pose[3]) - 6) / PIC.h], xs: POSES.map(function (q) { return q[0]; }),   // fox: its body's middle in the picture on screen, from the left and from the top
            moving: strips.some(function (s) { return !!s.to; }),
            slots: order.map(function (x, s) { var p = slotAt(s); return at(p[0], p[1], OFF.strip).toArray(); }),
            strips: strips.map(function (s) { return at(s.x, s.y, s.held ? OFF.held : OFF.strip).toArray(); }),
            screen: [[-sw, sy], [sw, sy], [sw, sy + SCREEN.h], [-sw, sy + SCREEN.h]].map(function (p) { return at(p[0], p[1], OFF.screen).toArray(); }),
            rack: [at(-rx, ry0, 0).toArray(), at(rx, ry1, 0).toArray()], stand: lens.toArray(),
            colours: { sky: css(pal.filmSky), fox: css(pal.filmFox) } };
        },
        set: function (o) { order = o.slice(); order.forEach(function (id, s) { var p = slotAt(s); strips[id].x = p[0]; strips[id].y = p[1]; strips[id].to = null; placeStrip(strips[id]); }); seen = 0; pic = 0; clock = 0; count(); show(); }   // for scripted checks only
      };
    }
  });
})();
