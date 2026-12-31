/* Hall of Illusions — engine part "bar": the game's buttons along the top of the stage and the menu.
   The buttons (index.html, .stage-top): Warp (openDirectory()), Night or Day (its words and icon, and the
   lock it has until night is unlocked, are engine/time.js's), Fox (talk(): opens the fox's bubble, or closes it), Sound (the site's own setting: ui.js
   works any button marked data-ui="sound"; what is heard is engine/sound.js's), Full screen and Menu.
   stepBar() runs each frame: the ones marked data-walk show only while she walks about the museum, so in
   an exhibit only the shard counter, Sound, Full screen and Menu stay. The row is hidden until the museum is built.
   Full screen is the whole page's; style.css then hides the site bar, the title bar and the line of
   controls (:root:fullscreen), so the picture fills the screen. Where a browser can't do it there is no
   button.
   The menu (dialog#menu) pauses the game as any dialog does. It holds the graphics quality (the buttons are
   engine/scene.js's) and How to play, the same list as the title bar's ⓘ (interactives.js, howTo), which
   can't be reached in full screen, and Start over (engine/save.js, startOver()), which asks first if there's
   anything to lose.
   Keys: warp(), night() and talk() are also T, N and F (engine/input.js).
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   Focus: after a click or a tap the keyboard goes back to the 3D view, or Space and Enter would press the
   button again in place of what they do in the game; a button pressed from the keyboard keeps it.
   Where to change what: the buttons and the menu's words, index.html; which buttons stay in an exhibit,
   data-walk there; when the words show beside the icons, style.css (.bar-btn). */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('bar', function (E) {
  'use strict';
  var $ = E.$, UI = E.UI, canvas = E.canvas;
  E.stepBar = stepBar; E.warpKey = warp; E.nightKey = night; E.talk = talk; E.openMenu = openMenu;

  function toGame(e) { if (!e || e.detail > 0) canvas.focus({ preventScroll: true }); }   // (detail: 0 for a press from the keyboard)
  function free() { return E.ready && E.mode === 'walk' && !E.seq && !E.free; }

  /* ---------- What each does ---------- */
  function warp() {
    if (!free()) return false;
    E.closeBubble(false);
    return E.openDirectory();
  }
  function night() {
    if (!free()) return false;
    E.closeBubble(false);
    if (E.time === 'day' && !E.nightUnlocked()) { E.lockNote(); return false; }
    E.setTime(E.time === 'night' ? 'day' : 'night');
    return true;
  }
  function talk() {
    if (E.bubbleOpen) { E.closeBubble(true); return true; }
    return E.openBubble();
  }
  $('warpBtn').addEventListener('click', warp);
  $('timeBtn').addEventListener('click', function (e) { night(); toGame(e); });
  $('foxBtn').addEventListener('click', talk);
  $('soundBtn').addEventListener('click', toGame);

  /* ---------- Which show ---------- */
  var walkers = Array.prototype.slice.call(document.querySelectorAll('#stageTop [data-walk]')), key = '';
  function stepBar() {
    var walk = E.ready && E.mode === 'walk' && !E.free, now = E.ready + ':' + walk + ':' + E.bubbleOpen;
    if (now === key) return;
    key = now;
    $('stageTop').hidden = !E.ready;
    walkers.forEach(function (b) { b.hidden = !walk; });
    $('foxBtn').setAttribute('aria-expanded', E.bubbleOpen ? 'true' : 'false');
  }

  /* ---------- Full screen ---------- */
  var root = document.documentElement, full = $('fullBtn');
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fullLabel() {
    var on = isFull(), words = on ? 'Exit full screen' : 'Full screen';
    full.setAttribute('data-is', on ? 'in' : 'out');
    full.setAttribute('aria-label', words); full.title = words;
    $('fullWord').textContent = words;
  }
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
    full.hidden = false;
    fullLabel();
    full.addEventListener('click', function (e) {
      var go = isFull() ? document.exitFullscreen || document.webkitExitFullscreen : root.requestFullscreen || root.webkitRequestFullscreen;
      try { var p = go.call(isFull() ? document : root); if (p && p.catch) p.catch(function () { /* refused: it stays as it is */ }); } catch (err) { /* not possible now */ }
      toGame(e);
    });
    document.addEventListener('fullscreenchange', fullLabel);
    document.addEventListener('webkitfullscreenchange', fullLabel);
  }

  /* ---------- The menu ---------- */
  var how = false;
  function page(on) {   // the menu itself, or How to play
    how = on;
    $('menuMain').hidden = on; $('menuHow').hidden = !on;
    $('menuTitle').textContent = on ? 'How to play' : 'Menu';
  }
  function turn(on, focus) {
    function go() { page(on); $(focus).focus({ preventScroll: true }); }
    if (UI && UI.motion) UI.motion.through($('menu').querySelector('.modal-body'), go); else go();
  }
  (function () {
    var list = $('menuHowList'), item = UI && UI.interactive;
    ((item && item.howTo) || []).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
    $('menuHowBtn').hidden = !list.children.length;
  })();
  $('menuHowBtn').addEventListener('click', function () { turn(true, 'menuBack'); });
  $('menuBack').addEventListener('click', function () { turn(false, 'menuHowBtn'); });
  function openMenu() {
    if (!UI || !UI.openModal || !E.ready) return false;
    E.closeBubble(false);
    page(false); over = false;
    UI.openModal('menu', { onClose: function () {
      canvas.focus({ preventScroll: true });
      if (over) askOver();
    } });
    return true;
  }
  var over = false;   // Start over was pressed: it asks once the menu has closed
  $('overBtn').addEventListener('click', function () { over = true; UI.closeModal('menu'); });
  function askOver() {
    var what = E.losses();
    if (!what) { E.startOver(); return; }
    UI.confirm({
      title: 'Start over?', text: 'You’ll begin again in the rotunda, by day. This clears ' + what + '.', ok: 'Start over',
      onAnswer: function (yes) { if (yes) E.startOver(); else canvas.focus({ preventScroll: true }); }
    });
  }
  $('menuBtn').addEventListener('click', openMenu);
});
