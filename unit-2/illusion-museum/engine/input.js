/* Hall of Illusions — engine part "input": keys anywhere on the page (except in form fields and
   while something covers the stage), the pointer on the 3D view (drag to look; on a touch screen
   a joystick where the left thumb lands; a puzzle's piece under the pointer is dragged instead;
   the colour sampler, when an exhibit has it on, follows the pointer and the arrow keys),
   and the wheel (zoom, or an orbit view's distance). It fills the controller's keys, joy and
   looks and calls the other parts; it shares nothing.
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   The first lines take what this part uses from E (from earlier parts; a later part's, or a value
   that changes, is read as E.<name> where it's used), then share this part's functions; its other
   shared values are set on E at the end, and E.<name> = … in the code is shared state it owns.
   Where to change what: which keys reach the game, GAME_KEYS; which reach an exhibit, the
   keydown handler after typing() and onButton(); the joystick's reach, JOY_R; drag speeds, CAM.mouseTurn and touchTurn
   (engine/controller.js), and in a view the pointermove handler. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('input', function (E, M) {
  'use strict';
  var $ = E.$, CAM = E.CAM, DEV = E.DEV, act = E.act, callHook = E.callHook, cam = E.cam,
    canvas = E.canvas, closeBubble = E.closeBubble, curView = E.curView, goToStart = E.goToStart,
    joy = E.joy, keys = E.keys, leaveExhibit = E.leaveExhibit, letGo = E.letGo, looks = E.looks,
    orbit = E.orbit, pickPiece = E.pickPiece, piecesOf = E.piecesOf,
    pointerNdc = E.pointerNdc, setPieceFocus = E.setPieceFocus, tabPiece = E.tabPiece;


  /* ---------- Keys: anywhere on the page, except in form fields and while something covers the stage ---------- */
  var GAME_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
  function typing(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el.isContentEditable;
  }
  function onButton(e) { return (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && e.target.closest && e.target.closest('button, a, summary, [role="button"]'); }
  window.addEventListener('keydown', function (e) {
    if (!E.ready || E.paused() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape' && e.defaultPrevented) return;   // it has just closed a popover of the page's (ui.js, which hears it first)
    if (typing(e.target) && !(e.code === 'Escape' && e.target.type === 'range')) return;   // Esc still leaves from a slider
    if (e.code === 'Escape') {   // closes what's open in the view bar or the bubble, or leaves an exhibit
      if (M.controls.close(true)) e.preventDefault();   // the slider or the choices a button in the view bar opened
      else if (E.card.close(true)) e.preventDefault();   // an exhibit's card
      else if (E.bubbleOpen) { closeBubble(true); e.preventDefault(); }
      else if (E.mode === 'view') { leaveExhibit(); e.preventDefault(); }
      return;
    }
    if (E.mode === 'view') {   // an exhibit: Tab through its pieces, an orbit view's camera keys, else the exhibit's own keys
      if (!E.viewing || E.seq || E.card.holds()) return;
      if (e.code === 'Tab' && e.target === canvas) { if (tabPiece(e.shiftKey)) e.preventDefault(); return; }
      if (onButton(e)) return;
      var v = curView(), piece = E.pieceI >= 0 ? piecesOf(E.open)[E.pieceI] || null : null;
      if (v.orbit && !piece && e.code.indexOf('Arrow') === 0) { keys.add(e.code); e.preventDefault(); return; }
      // the colour sampler, if the exhibit has it on: the arrow keys move it (Shift: a pixel at a time)
      if (!piece && !v.split && E.samplerKey(e.code, e.shiftKey)) { e.preventDefault(); return; }
      if (callHook(E.open, 'key', e.code, v.id, piece) === true) e.preventDefault();
      return;
    }
    if (E.seq) return;
    // the buttons along the top (engine/bar.js): with the fox's bubble open too, which they close
    if (!E.free && !e.repeat) {
      if (e.code === 'KeyF') { E.talk(); e.preventDefault(); return; }
      if (e.code === 'KeyT') { E.warpKey(); e.preventDefault(); return; }
      if (e.code === 'KeyQ') { E.behind(); e.preventDefault(); return; }   // the camera behind her
      if (e.code === 'KeyN') { E.nightKey(); e.preventDefault(); return; }
    }
    if (E.bubbleOpen) return;
    if (DEV && !e.repeat) {
      if (e.code === 'KeyC') { E.showShapes(!E.shapesShown); e.preventDefault(); return; }
      if (e.code === 'KeyV') { E.setFree(!E.free); e.preventDefault(); return; }
      if (e.code === 'Home') { E.setFree(false); goToStart(); e.preventDefault(); return; }
      if (e.code === 'KeyM') { E.cycleSlow(); e.preventDefault(); return; }   // slow motion
      if (e.code === 'KeyB') { E.setTails(E.foxModel.root.userData.fox.tails === 1 ? 9 : 1); e.preventDefault(); return; }   // the fox's tails
      if (e.code === 'KeyR') { E.showReadout(!E.readoutOn); e.preventDefault(); return; }
      if (!E.free && E.tuneKey(e.code, e.shiftKey)) { e.preventDefault(); return; }   // her speed and the camera
      if (e.code === 'Minus' || e.code === 'NumpadSubtract') { E.setShards(E.shardsFound - 1); e.preventDefault(); return; }
      if (e.code === 'Equal' || e.code === 'NumpadAdd') { E.setShards(E.shardsFound + 1); e.preventDefault(); return; }
    }
    if (!E.free && !e.repeat && !onButton(e)) {
      if (e.code === 'KeyE') { if (act()) e.preventDefault(); return; }
    }
    if (GAME_KEYS.indexOf(e.code) >= 0 || (E.free && E.FLY[e.code])) {
      keys.add(e.code);
      if (e.code.indexOf('Arrow') === 0) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) { keys.delete(e.code); });
  window.addEventListener('blur', letGo);

  /* ---------- Pointer: drag to look; on a touch screen the left part is a joystick ---------- */
  var JOY_R = 50;    // px the knob travels; all the way out runs
  canvas.addEventListener('pointerdown', function (e) {
    if (!E.ready) return;
    canvas.focus({ preventScroll: true });
    if (E.card.holds()) return;
    if (E.bubbleOpen) E.nextLine(false);
    var r = canvas.getBoundingClientRect();
    if (E.mode === 'view' && !E.pieceDrag) {   // a puzzle's piece under the pointer: drag it
      var hit = pickPiece(e);
      if (hit && callHook(E.open, 'grab', hit.piece, hit.point) !== false) {
        E.pieceDrag = { id: e.pointerId, piece: hit.piece, x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('dragging');
        return;
      }
    }
    if (E.mode === 'view') E.samplerPoint(e);   // the colour sampler goes where you press
    if (e.pointerType === 'touch' && !E.free && E.mode === 'walk' && e.clientX - r.left < r.width * 0.45 && joy.id == null) {
      joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; joy.active = true;
      var jd = $('joy');
      jd.hidden = false; jd.style.left = (e.clientX - r.left) + 'px'; jd.style.top = (e.clientY - r.top) + 'px';
      $('joyKnob').style.transform = '';
    } else looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (looks.size) canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', function (e) {
    if (E.pieceDrag && e.pointerId === E.pieceDrag.id) {
      var px = e.clientX - E.pieceDrag.x, py = e.clientY - E.pieceDrag.y;
      E.pieceDrag.x = e.clientX; E.pieceDrag.y = e.clientY;
      if (E.open && E.viewing && !E.seq && !E.card.holds()) callHook(E.open, 'drag', px, py, curView().id, E.pieceDrag.piece, pointerNdc(e).clone());
      return;
    }
    if (e.pointerId === joy.id) {
      var dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, m = Math.hypot(dx, dy), k = m > JOY_R ? JOY_R / m : 1;
      joy.x = dx * k / JOY_R; joy.y = -dy * k / JOY_R;
      $('joyKnob').style.transform = 'translate(' + (dx * k) + 'px,' + (dy * k) + 'px)';
      return;
    }
    // the colour sampler follows the pointer (hovering too); only an orbit view's drag still turns the camera
    if (E.mode === 'view' && !E.card.holds() && E.samplerPoint(e) && !(E.viewing && curView().orbit)) return;
    var l = looks.get(e.pointerId);
    if (!l) return;
    var ddx = e.clientX - l.x, ddy = e.clientY - l.y;
    l.x = e.clientX; l.y = e.clientY;
    var s = e.pointerType === 'touch' ? 0.007 : 0.005;   // radians a pixel (a view, the free camera)
    if (E.free) {   // drag right to turn right, down to look down
      E.view.yaw += ddx * s; E.view.pitch = Math.max(-E.PITCH_MAX, Math.min(E.PITCH_MAX, E.view.pitch - ddy * s));
      return;
    }
    if (E.mode === 'view') {   // an orbit view turns round its point; any other passes the drag to the exhibit
      if (!E.viewing || E.seq || E.card.holds()) return;   // (a drag under way when a card comes does nothing either)
      var v = curView();
      if (v.orbit) { orbit.yaw -= ddx * s; orbit.pitch = Math.max(orbit.min, Math.min(orbit.max, orbit.pitch + ddy * s)); E.glide = null; }
      else callHook(E.open, 'drag', ddx, ddy, v.id, null, null);
      return;
    }
    if (E.mode !== 'walk') return;
    s = (e.pointerType === 'touch' ? CAM.touchTurn : CAM.mouseTurn) * E.D2R / Math.max(320, canvas.clientWidth);   // the same turn for a drag across the picture, whatever its size
    cam.yaw -= ddx * s; cam.pitch = Math.max(-0.35, Math.min(1.2, cam.pitch + ddy * s)); cam.lastManual = E.clock;
  });
  // what a mouse is over in an exhibit that asks (its hover hook); a finger is never over anything
  function hoverPoint(e) {
    if (e.pointerType === 'touch' || E.mode !== 'view' || !E.open || !E.viewing || E.seq || E.pieceDrag || looks.size || !E.hooksOf(E.open).hover) return;
    var on = e.type === 'pointerleave' ? null : pickPiece(e);
    callHook(E.open, 'hover', on ? on.piece : null, e.type === 'pointerleave' ? null : pointerNdc(e).clone());
  }
  canvas.addEventListener('pointermove', hoverPoint);
  canvas.addEventListener('pointerleave', hoverPoint);
  function endPointer(e) {
    if (E.pieceDrag && e.pointerId === E.pieceDrag.id) {
      var pd = E.pieceDrag;
      E.pieceDrag = null;
      canvas.classList.remove('dragging');
      if (E.open) callHook(E.open, 'drop', pd.piece);
      return;
    }
    if (e.pointerId === joy.id) { joy.id = null; joy.active = false; joy.x = joy.y = 0; $('joy').hidden = true; }
    var was = looks.delete(e.pointerId);
    if (!looks.size) canvas.classList.remove('dragging');
    if (was && E.mode === 'view' && E.open && E.viewing && !curView().orbit) callHook(E.open, 'released', curView().id, e.type === 'pointerup' ? pointerNdc(e).clone() : null);
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', endPointer);
  canvas.addEventListener('blur', function () { if (E.pieceI >= 0) setPieceFocus(-1); });
  canvas.addEventListener('wheel', function (e) {
    if (!E.ready) return;
    e.preventDefault();
    var f = e.deltaY > 0 ? 1.1 : 1 / 1.1;
    if (E.mode === 'view') {
      var v = E.viewing && curView();
      if (v && v.orbit) orbit.dist = Math.max(orbit.d0 * 0.5, Math.min(orbit.d0 * 1.8, orbit.dist * f));
      return;
    }
    cam.zoom = Math.max(CAM.zoomMin, Math.min(CAM.zoomMax, cam.zoom * f));
  }, { passive: false });
});
