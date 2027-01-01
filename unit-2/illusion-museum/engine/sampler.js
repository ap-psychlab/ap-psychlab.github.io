/* Hall of Illusions — engine part "sampler": the colour sampler, a loupe an exhibit can turn on
   to show the real colour of the pixel under the pointer (the checker shadow's proof that two squares are the same grey). It
   reads the picture itself: straight after a frame is drawn, the block of canvas pixels round the sample point
   (gl.readPixels), so what it shows is what's on the screen, whatever drew it.
   Owns E.sampler, the exhibits' handle (BUILD and SPACE CONTEXT give it as ctx.sampler):
     .show(on, onRead)   turn the loupe on or off for the open exhibit; onRead(rgb, where) is
                         called each time it reads ([r, g, b], 0 to 255; where: the point it
                         follows, [x, y, z], or null). Leaving an exhibit turns it off
                         In an exhibit with a card (engine/card.js) what it shows is said to a screen reader once it has held for HELD
     .on()               whether it's showing
     .aim([x, y, z])     put it on a point of the scene (the exhibit's own space, or the museum);
                         it follows that point through camera moves until the player moves it
     .value()            the last reading: { x, y, rgb } (stage pixels), or null
   and for the other parts: sampleFrame() (script.js, after each frame), samplerPoint() and
   samplerKey() (engine/input.js: the pointer and the arrow keys).
   The pointer moves it (hovering, or a finger on the picture); in a view that doesn't orbit the
   arrow keys move it too (Shift: one pixel at a time). An exhibit with a card aims it at what matters as it comes on; any other
   should also give buttons that aim it, for the keyboard and for touch. A split view hides it.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share
   (APPSYCH_MUSEUM.engine). The first lines take what this part uses from E (from earlier parts;
   a later part's, or a value that changes, is read as E.<name> where it's used), then share this
   part's functions; E.<name> = … in the code is shared state it owns.
   Pitfalls: for the colours to be the real ones, an exhibit's materials must be unlit with
   toneMapped: false (the museum's ACES tone mapping changes every lit colour). Reading happens
   in the same task as the draw, so it works without preserveDrawingBuffer; it reads when the
   point moves, and otherwise about eight times a second (each read makes the graphics card
   catch up). Rows come back bottom first. The loupe and its dot are HTML over the canvas, so
   they're never in the pixels read. They must stay the last elements in the stage (index.html):
   placed before the view bar, they split the overlays into two layers, and Chrome without a graphics card then leaves the
   top of the 3D view undrawn, a band as high as the view bar. The buttons along the top have a layer of their own
   (style.css, .stage-top, will-change) for the same reason.
   Where to change what: the loupe's size, N (pixels across) and style.css's .loupe; how often
   it reads, EVERY; the arrow keys' step, STEP. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('sampler', function (E, M) {
  'use strict';
  var $ = E.$, V3 = E.V3, renderer = E.renderer, stage = E.stage;
  E.sampleFrame = sampleFrame; E.samplerKey = samplerKey; E.samplerPoint = samplerPoint;

  var N = 9;            // the loupe shows N × N screen pixels (odd: the middle one is the reading)
  var EVERY = 120;      // ms between reads while nothing moves
  var STEP = 6;         // px an arrow key moves it (1 with Shift)
  var HELD = 0.7;       // seconds a reading holds before it's said
  var box = $('loupe'), dot = $('loupeDot'), pic = $('loupePixels'), swatch = $('loupeSwatch'), text = $('loupeText');
  var g2 = pic ? pic.getContext('2d') : null;
  if (pic) { pic.width = N; pic.height = N; }
  var buf = new Uint8Array(N * N * 4), img = g2 ? g2.createImageData(N, N) : null;
  var S = { on: false, x: 0, y: 0, follow: null, placed: false, rgb: null, dirty: true, readAt: 0, onRead: null, shown: false, since: null };   // since: when the reading changed, until it has been said
  var _p = new V3();

  function show(on, onRead) {
    on = !!on && E.mode === 'view' && !!box;
    S.on = on; S.onRead = on ? (onRead || null) : null;
    S.dirty = true; S.rgb = null; S.since = null;
    if (!on) { S.follow = null; S.placed = false; hide(); }
  }
  function hide() {
    if (!S.shown) return;
    S.shown = false;
    box.hidden = true; dot.hidden = true;
  }
  function aim(p) {
    if (!S.on || !p) return;
    S.follow = new V3().fromArray(p); S.dirty = true;
  }
  // the pointer is at this place on the stage (engine/input.js)
  function samplerPoint(e) {
    if (!S.on) return false;
    var r = E.canvas.getBoundingClientRect();
    S.x = e.clientX - r.left; S.y = e.clientY - r.top;
    S.follow = null; S.placed = true; S.dirty = true;
    return true;
  }
  // an arrow key in a view that doesn't orbit
  function samplerKey(code, fine) {
    if (!S.on || !S.placed && !S.follow) return false;
    var d = fine ? 1 : STEP;
    if (code === 'ArrowLeft') S.x -= d; else if (code === 'ArrowRight') S.x += d;
    else if (code === 'ArrowUp') S.y -= d; else if (code === 'ArrowDown') S.y += d;
    else return false;
    S.follow = null; S.placed = true; S.dirty = true;
    return true;
  }

  /* After a frame: put the loupe where it belongs and read the pixels under it. cam is the camera
     the picture was drawn with (null in a split view), w × h the stage, barH the view bar's height */
  function sampleFrame(cam, w, h, barH) {
    if (!S.on) return;
    if (!cam || !E.viewing || E.seq || E.card.kind()) { hide(); return; }   // (nor under an exhibit's card)
    if (S.follow) {
      _p.copy(S.follow).project(cam);
      S.x = (_p.x + 1) / 2 * w; S.y = (1 - _p.y) / 2 * h; S.placed = true;
    }
    if (!S.placed) { S.x = w / 2; S.y = (h - barH) / 2; S.placed = true; }
    var bottom = Math.max(1, h - barH - 1);
    S.x = Math.max(0, Math.min(w - 1, S.x)); S.y = Math.max(0, Math.min(bottom, S.y));
    var now = performance.now();
    if (S.dirty || E.STILL || now - S.readAt > EVERY) {
      S.dirty = false; S.readAt = now;
      read(w, h);
    }
    if (S.since != null && E.clock - S.since >= HELD) { S.since = null; if (E.card.has(E.open) && E.UI && E.UI.announce) E.UI.announce('Red ' + S.rgb[0] + ', green ' + S.rgb[1] + ', blue ' + S.rgb[2]); }
    place(w, h, barH);
  }
  function read(w, h) {
    var gl = renderer.getContext(), bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight, half = (N - 1) / 2;
    var px = Math.min(bw - 1, Math.floor(S.x * bw / w)), py = Math.min(bh - 1, Math.floor(S.y * bh / h));
    buf.fill(0);
    gl.readPixels(px - half, bh - 1 - py - half, N, N, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    // rows come back bottom first
    for (var r = 0; r < N; r++) img.data.set(buf.subarray((N - 1 - r) * N * 4, (N - r) * N * 4), r * N * 4);
    for (var a = 3; a < img.data.length; a += 4) img.data[a] = 255;
    g2.putImageData(img, 0, 0);
    var c = (half * N + half) * 4, rgb = [img.data[c], img.data[c + 1], img.data[c + 2]];
    var changed = !S.rgb || rgb[0] !== S.rgb[0] || rgb[1] !== S.rgb[1] || rgb[2] !== S.rgb[2];
    S.rgb = rgb;
    if (changed) {
      S.since = E.clock;
      swatch.style.background = 'rgb(' + rgb.join(',') + ')';
      text.textContent = 'R ' + rgb[0] + '  G ' + rgb[1] + '  B ' + rgb[2];
    }
    if (S.onRead) {
      try { S.onRead(rgb.slice(), S.follow ? S.follow.toArray() : null); }
      catch (err) { console.error('[museum] sampler: onRead() failed', err); }
    }
  }
  // the loupe sits above and to the right of the point (clear of a finger), and flips at the stage's edges
  function place(w, h, barH) {
    if (!S.shown) { S.shown = true; box.hidden = false; dot.hidden = false; }
    var bw = box.offsetWidth, bh = box.offsetHeight, gap = 22;
    var left = S.x + gap, top = S.y - gap - bh;
    if (left + bw > w - 4) left = S.x - gap - bw;
    if (top < 4) top = Math.min(S.y + gap, h - barH - bh - 4);
    box.style.transform = 'translate(' + Math.round(Math.max(4, left)) + 'px,' + Math.round(Math.max(4, top)) + 'px)';
    dot.style.transform = 'translate(' + Math.round(S.x) + 'px,' + Math.round(S.y) + 'px)';
  }

  E.sampler = {
    show: show, aim: aim,
    on: function () { return S.on; },
    value: function () { return S.on && S.rgb ? { x: Math.round(S.x), y: Math.round(S.y), rgb: S.rgb.slice() } : null; }
  };
});
