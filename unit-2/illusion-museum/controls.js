/* Hall of Illusions — the exhibit bar's icons, and the pieces of it that exhibits share.
   Loaded after registry.js; exhibits use it as APPSYCH_MUSEUM.controls in their controls() hook, and
   engine/exhibits.js for the bar itself (its views, the placard's button, Back).

   icon(name)              the icon's markup, 24 × 24 in the text's color; sized by .vi (style.css)
   iconFor(label)          the name of the icon a view or a button has, by its label, or null: a label that isn't in
                           LABELS shows as words
   button(name, label, fn) a button that shows only the icon name, named label
   play(on, word, fn)      a button that shows Pause while on, or the icon for starting, named word ("Turn")
   playing(button, on)     changes it (the button may be missing)
   next(label, fn)         a button for one step by hand ("Next picture")
   opens(name, pop, icon)  a button that opens pop, any element, over the picture above the bar. With an icon it shows
                           only that, named name; without one it shows words, set with say(). Returns the element to
                           append; its .button is the button
   say(opener, words)      the words on a button from opens()
   speed(label)            opens() for a <label> holding a slider
   close(focus)            closes what's open (focus: and puts the keyboard back on its button); true if something was
   mark(text)              text as a fragment, with the icon beside each button's name in it, and **a term** in bold (for placards and cards)

   What opens() opens isn't one of the site's popovers: those stop the activity while they're open, and this one is
   for changing what you're watching. Escape (engine/input.js), a press anywhere else, another view and leaving the
   exhibit close it.
   Where to change what: an icon, ICONS; which labels have one, LABELS; how they look, style.css (The view bar). */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;

  var ICONS = {
    hear: '<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    prev: '<path d="M19 5v14L9 12z" fill="currentColor"/><path d="M5 5v14"/>',
    see: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>',
    camera: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M21.5 5 17.5 8l4 3z" fill="currentColor"/><path d="M6 19.5h12" stroke-width="1.75"/><path d="M1.5 19.5 7 16.25v6.5z" stroke="none" fill="currentColor"/><path d="M22.5 19.5 17 16.25v6.5z" stroke="none" fill="currentColor"/>',
    above: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7z"/><path d="M4 7l8 4.5L20 7"/><path d="M12 11.5v10"/><path d="M12 2.5 20 7l-8 4.5L4 7z" fill="currentColor"/>',
    side: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7z"/><path d="M4 7l8 4.5L20 7"/><path d="M12 11.5v10"/><path d="M20 7v10l-8 4.5v-10z" fill="currentColor"/>',
    both: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M12 4.5v15"/>',
    level: '<circle cx="5.5" cy="5.5" r="3" fill="currentColor" stroke="none"/><path d="M2.5 20.5v-5a3 3 0 0 1 6 0v5z" fill="currentColor"/><path d="M12.5 5.5h2.5"/><path d="M19.5 5.5H22"/>',
    pause: '<rect x="6" y="5" width="3.5" height="14" rx=".5" fill="currentColor"/><rect x="14.5" y="5" width="3.5" height="14" rx=".5" fill="currentColor"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
    next: '<path d="M5 5v14l10-7z" fill="currentColor"/><path d="M19 5v14"/>',
    speed: '<path d="M4.013 18.592A9.75 9.75 0 0 1 15.013 3.727" stroke-width="1.75"/><path d="M20.763 8.726A9.75 9.75 0 0 1 19.987 18.592" stroke-width="1.75"/><path d="M18.141 5.524A0.6 0.6 0 0 1 19.043 6.309L13.127 14.331A1.4 1.4 0 1 1 11.02 12.5z" fill="currentColor" stroke="none"/>',
    back: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M15 12H3.5"/><path d="m7.5 8-4 4 4 4"/>',
    why: '<path d="M9 17v-.7c0-.8-.4-1.4-1-1.9a6.5 6.5 0 1 1 8 0c-.6.5-1 1.1-1 1.9v.7z"/><path d="M10 21h4"/>',
    again: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    goal: '<path d="M5 21.5V3.5"/><path d="M5 4h14l-3.5 4.5L19 13H5"/>'
  };
  var LABELS = {
    'See it': 'see', 'Hear it': 'hear', 'Move the camera': 'camera', 'From above': 'above', 'From the side': 'side', 'Side by side': 'both', 'Eye level': 'level',
    'Pause': 'pause', 'Next picture': 'next', 'Next step': 'next', 'Next lamp': 'next', 'Back': 'back'
  };
  var MARKED = new RegExp('\\b(' + Object.keys(LABELS).join('|') + ')\\b');
  var open = null;   // the opener whose pop is showing

  function icon(name) { return ICONS[name] ? '<svg class="vi" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>' : ''; }
  function iconFor(label) { return LABELS[label] || null; }
  function face(b, name, label) { b.innerHTML = icon(name); b.setAttribute('aria-label', label); b.title = label; }
  function button(name, label, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'icon-btn';
    face(b, name, label);
    b.addEventListener('click', fn);
    return b;
  }

  function playing(b, on) { if (b) face(b, on ? 'pause' : 'play', on ? 'Pause' : b.dataset.word); }
  function play(on, word, fn) { var b = button('play', word, fn); b.dataset.word = word; playing(b, on); return b; }
  function next(label, fn) { return button('next', label, fn); }

  var count = 0;
  function opens(name, pop, ic) {
    var wrap = document.createElement('span'), b = ic ? button(ic, name, toggle) : document.createElement('button');
    wrap.className = 'view-opens';
    if (!ic) { b.type = 'button'; b.className = 'btn alt'; b.addEventListener('click', toggle); }
    pop.classList.add('view-pop'); pop.id = 'viewPop' + (++count); pop.hidden = true;
    if (pop.tagName !== 'LABEL') { pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', name); }
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', pop.id);
    wrap.button = b; wrap.pop = pop;
    wrap.appendChild(b); wrap.appendChild(pop);
    function toggle() {
      if (open === wrap) { close(false); return; }
      close(false);
      open = wrap; pop.hidden = false; b.setAttribute('aria-expanded', 'true');
      place();
    }
    return wrap;
  }
  function say(wrap, words) { wrap.button.textContent = words; }
  function speed(label) { return opens('Speed', label, 'speed'); }
  // over its button, inside the bar's sides (the bar is what it's placed against)
  function place() {
    var bar = open.closest('.view-bar');
    if (!bar) return;
    open.pop.style.left = '0';   // as wide as it wants to be, before it's measured
    var r = open.button.getBoundingClientRect(), o = bar.getBoundingClientRect(), w = open.pop.offsetWidth;
    open.pop.style.left = Math.max(8, Math.min(o.width - w - 8, r.left - o.left + (r.width - w) / 2)) + 'px';
  }
  function close(focus) {
    if (!open) return false;
    var was = open;
    open = null; was.pop.hidden = true; was.button.setAttribute('aria-expanded', 'false');
    if (focus) was.button.focus({ preventScroll: true });
    return true;
  }
  document.addEventListener('pointerdown', function (e) { if (open && !open.contains(e.target)) close(false); }, true);
  window.addEventListener('resize', function () { if (open) place(); });

  function mark(text) {
    var all = document.createDocumentFragment();
    String(text).split(/\*\*(.+?)\*\*/).forEach(function (t, i) {   // the odd parts are the terms
      if (!(i % 2)) { all.appendChild(named(t)); return; }
      var b = document.createElement('strong'); b.className = 'psych-term'; b.textContent = t; all.appendChild(b);
    });
    return all;
  }
  function named(text) {
    var out = document.createDocumentFragment();
    String(text).split(MARKED).forEach(function (t, i) {   // the odd parts are the names
      if (!(i % 2)) { out.appendChild(document.createTextNode(t)); return; }
      var s = document.createElement('span');
      s.className = 'named'; s.innerHTML = icon(LABELS[t]); s.appendChild(document.createTextNode(t));
      out.appendChild(s);
    });
    return out;
  }

  M.controls = { button: button, icon: icon, iconFor: iconFor, play: play, playing: playing, next: next, opens: opens, say: say, speed: speed, close: close, mark: mark };
})();
