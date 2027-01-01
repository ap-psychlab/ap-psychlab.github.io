/* Hall of Illusions — engine part "listen": the listening stand, one spot from which every sound of a room can be opened without
   walking to it (the auditory room's stands where you arrive by warp, in reach of E).
   openStand(roomId) opens its list (index.html, dialog#listen): the room's exhibits you listen to (registry.js, EXHIBIT listen), each
   with its line and a button. Opening one fades straight into it (openFrom(), engine/exhibits.js) while the Traveler stays at the
   stand. From there the view bar has Previous sound and Next sound as well (standBar()), once there are two or more, and the
   keyboard starts on the exhibit's own first button, Play (standFocus()). Back returns to the stand, and says so (standLeft()).
   A room's build makes the stand and gives it to E with ctx.lever and ctx.listen().
   Part of the engine: script.js runs each engine/<part>.js once, in PARTS order, with E, the state
   they share (APPSYCH_MUSEUM.engine).
   Where to change what: the list, openStand(); the buttons, standBar(); the words above the list, index.html. */
window.APPSYCH_MUSEUM && window.APPSYCH_MUSEUM.engine.part('listen', function (E, M) {
  'use strict';
  var $ = E.$, UI = E.UI, canvas = E.canvas;
  E.openStand = openStand; E.standBar = standBar; E.standFocus = standFocus; E.standLeft = standLeft;
  var from = false;   // the open exhibit was opened from the stand

  function sounds(room) { return E.shows.filter(function (s) { return s.def.room === room && s.def.listen && s.kind === 'pedestal'; }); }
  function go(s) { from = true; if (E.openFrom(s)) return true; from = E.mode === 'view' && from; return false; }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function openStand(room) {
    var list = sounds(room), ul = $('listenList'), pick = null;
    if (!list.length || !UI || !UI.openModal) return false;
    ul.textContent = '';
    list.forEach(function (s, i) {
      var li = el('li', 'dir-room'), row = el('div', 'dir-row'), name = el('div', 'dir-name'), says = el('div', 'dir-sub', s.def.listen), b = el('button', 'btn alt', 'Open');
      name.appendChild(el('strong', null, s.def.title));
      if (E.seen.has(s.def.id)) name.appendChild(M.directory.check('heard'));
      name.appendChild(says);
      says.id = 'listenSays' + i;
      b.type = 'button'; b.setAttribute('aria-label', 'Open ' + s.def.title); b.setAttribute('aria-describedby', says.id);
      b.addEventListener('click', function () { pick = s; UI.closeModal('listen'); });
      row.appendChild(name); row.appendChild(b); li.appendChild(row); ul.appendChild(li);
    });
    UI.openModal('listen', { onClose: function () {
      if (pick) go(pick); else canvas.focus({ preventScroll: true });
    } });
    var first = ul.querySelector('button');
    if (first) first.focus();
    return true;
  }

  function standBar(s) {
    var box = $('viewStand'), list = from ? sounds(s.def.room) : [], i = list.indexOf(s);
    box.textContent = '';
    box.hidden = list.length < 2 || i < 0;
    if (box.hidden) return;
    [['prev', 'Previous sound', -1], ['next', 'Next sound', 1]].forEach(function (d) {
      box.appendChild(M.controls.button(d[0], d[1], function () { go(list[(i + d[2] + list.length) % list.length]); }));
    });
  }
  function standFocus() {
    if (!from) return;
    var b = Array.prototype.filter.call($('viewControls').querySelectorAll('button'), function (x) { return x.offsetParent && getComputedStyle(x).visibility !== 'hidden'; })[0];
    if (b) b.focus({ preventScroll: true });
  }
  function standLeft() { if (from) E.tell = 'Back at the listening stand.'; from = false; }
});
