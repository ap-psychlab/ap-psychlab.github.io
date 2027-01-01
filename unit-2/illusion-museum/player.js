/* Hall of Illusions — what an exhibit you listen to plays its sound with: APPSYCH_MUSEUM.player(sound, o)
 *
 * Load after registry.js. An exhibit's space() makes one with sctx.sound (engine/sound.js, FOR EXHIBITS). It keeps the time,
 * has the notes made a moment before they're due, and has the Play button and the line that says sound is off. Nothing
 * plays until Play is pressed, and the first press asks about sound if the player hasn't chosen (the site's own dialog). With
 * sound off it still runs, so that the picture of the sound moves as it would.
 *   o.play(way, from, to, when)   make the sounds that begin from `from` up to `to` (seconds of the player's own time); when(t) is
 *                                 the audio context's time for t; way: { ac, out }. Called a little ahead of time, never twice
 *                                 for the same moment
 *   o.change()                    it has started or stopped, or sound was turned on or off
 * What it returns:
 *   .on, .t          whether it's playing, and its time (seconds since start())
 *   .ahead           how far its sounds have been made: a change to what's played begins there
 *   .step(dt)        each frame, from the exhibit's update hook
 *   .start()         from the beginning, whatever was playing; .stop(); .press() one or the other
 *   .controls(el, press)   adds the Play button to the exhibit's controls (press: what it does, if not .press()); .offLine(el) the line and its button, shown while sound is off
 *   .silent()        for an exhibit with a card: the words for the line at the top, once it has been started with sound off; '' otherwise
 *   .gone()          for the exhibit's leave hook: stops it and lets the buttons go
 * While sound can be heard, time follows the audio context's own clock, so the picture stays with the notes.
 * Where to change what: how long before it's due a note is made, LEAD. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var OFF = 'Sound is off. Turn it on at the top right.';
  var LEAD = 0.15, LATE = 0.1;   // seconds: how far ahead notes are made; how late one may still be made

  M.player = function (sound, o) {
    var way = null, last = null, ui = {}, tried = false, was = null;
    var P = { on: false, t: 0, ahead: 0, step: step, start: start, stop: stop, press: press, controls: controls, offLine: offLine, silent: silent, gone: gone };

    function step(dt) {
      show();
      if (was !== sound.on()) { var first = was == null; was = sound.on(); if (!first && o.change) o.change(); }
      if (!P.on) return;
      var live = sound.live(), d = dt;
      if (live && !way) { way = sound.open(); last = null; }
      if (live && way) {
        var now = way.ac.currentTime;
        if (last != null && now - last >= 0 && now - last < 0.3) d = now - last;
        last = now;
      } else last = null;
      P.t += d;
      if (P.ahead < P.t - LATE) P.ahead = P.t;
      if (!live || !way) return;
      var from = P.ahead, to = P.t + LEAD, t0 = P.t;
      if (to <= from) return;
      P.ahead = to;
      o.play(way, from, to, function (t) { return Math.max(now, now + t - t0); });
    }
    function letGo() { if (way) sound.close(way); way = null; last = null; }
    function start() {
      letGo();
      P.on = tried = true; P.t = 0; P.ahead = 0;
      changed();
    }
    function stop() {
      if (!P.on) return;
      P.on = false; letGo();
      changed();
    }
    function press() { if (P.on) stop(); else sound.ask(start); }
    function changed() { M.controls.playing(ui.play, P.on); if (o.change) o.change(); show(); }

    function controls(el, fn) { ui.play = M.controls.play(P.on, 'Play', fn || press); el.appendChild(ui.play); }
    function offLine(el) {
      ui.off = document.createElement('span'); ui.off.className = 'view-off';
      var w = document.createElement('span'), b = document.createElement('button');
      w.className = 'view-read'; w.textContent = 'Sound is off.';
      b.type = 'button'; b.className = 'btn alt'; b.textContent = 'Turn sound on';
      b.addEventListener('click', function () { sound.turnOn(); show(); if (ui.play) ui.play.focus({ preventScroll: true }); });
      ui.off.appendChild(w); ui.off.appendChild(b);
      ui.off.hidden = sound.on();
      el.appendChild(ui.off);
    }
    function show() { if (ui.off && ui.off.hidden !== sound.on()) ui.off.hidden = sound.on(); }
    function silent() { return tried && !sound.on() ? OFF : ''; }
    function gone() { stop(); ui = {}; tried = false; was = null; }
    return P;
  };
})();
