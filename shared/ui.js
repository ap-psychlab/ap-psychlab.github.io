/* AP Psych Lab — site bar, title bar, light/dark, saved settings, sound, full screen, popovers,
 * modals, the confirm dialog, printing and the shared motion: window.APPSYCH_UI
 * (Finished results and their window are in shared/results.js.)
 *
 * <head> of an interactive page, in this order:
 *   <meta charset="utf-8">
 *   <meta name="viewport" content="width=device-width, initial-scale=1">
 *   <title>Lights Off · AP Psych Lab</title>
 *   <script src="../../shared/theme-init.js"></script>                 not deferred
 *   <link rel="icon" href="../../shared/favicon.svg" type="image/svg+xml">
 *   <link rel="apple-touch-icon" href="../../shared/apple-touch-icon.png">
 *   <link rel="stylesheet" href="../../shared/theme.css">              fonts come with it
 *   <link rel="stylesheet" href="style.css">
 *   <script src="../../shared/data/topics.js" defer></script>
 *   <script src="../../shared/data/interactives.js" defer></script>
 *   <script src="../../shared/ui.js" defer></script>
 *   <script src="script.js" defer></script>
 *
 * SITE BAR — the first thing in <body>. Write the empty placeholder; ui.js fills it.
 *   <nav class="sitebar wide" aria-label="Site"></nav>     ("wide" when <main> is wide)
 *   - Contents: a "Skip to activity" link (to <main>; shown only when focused), the home link
 *     (Ψ + site name), and on the right the course menu and the light/dark switch.
 *   - The course menu lists the courses marked offered in topics.js (every course with ?dev) and
 *     is left out while only one is offered. It needs topics.js loaded before ui.js.
 *   - The home page marks its placeholder with data-home: no home link, "Skip to activities".
 *     data-skip="…" changes the skip link's words on any other page.
 *
 * TITLE BAR — right after the site bar. Write this; ui.js fills in the rest.
 *   <header class="topbar wide" data-interactive="lights-off">   ("wide" for the Split and Stage templates)
 *     <div class="topbar-inner">
 *       <div class="brand"><h1>Lights Off</h1></div>      ui.js adds the ⓘ button and its popover
 *       <div class="modes" role="group" aria-label="Game mode">   optional, only with 2+ modes;
 *         <button class="mode" type="button" aria-pressed="true">Practice</button>   the page sets
 *         <button class="mode" type="button" aria-pressed="false">Timed</button>     aria-pressed
 *       </div>
 *       <div class="tools">                                 optional; each button only if used
 *         <button class="icon-btn" type="button" data-ui="results"></button>      activities that keep results
 *         <button class="icon-btn" type="button" data-ui="sound"></button>
 *         <button class="icon-btn" type="button" data-ui="settings" aria-controls="settings"></button>
 *         <div class="popover" id="settings" role="dialog" aria-label="Settings" hidden>…</div>
 *         <button class="icon-btn" type="button" data-ui="print"></button>        printable activities only
 *         <button class="icon-btn" type="button" data-ui="fullscreen"></button>   Stage/Column only
 *       </div>
 *     </div>
 *   </header>
 *   - The mode switch's fill slides to the pressed mode: ui.js adds <span class="mode-thumb"> to
 *     every .modes and moves it whenever a mode's aria-pressed changes (no markup needed).
 *   - data-interactive is the interactive's id in interactives.js. The ⓘ popover shows its
 *     description, howTo, its class unit(s) in the chosen course, and (in AP only) its CED
 *     topic(s). Without a matching entry there is no ⓘ button.
 *   - ui.js gives data-ui="results", "sound", "settings", "print" and "fullscreen" buttons their
 *     icon, label and title. The results icon ("Your results") is hidden when storage is blocked;
 *     shared/results.js opens its window (that file's header).
 *
 * SOUND — one setting for the whole site, saved on the device ("sound"), off until the player
 *   turns it on. So a page can open with sound on: browsers block audio until the page has had a
 *   click, tap or key press, and audio started earlier fails (an AudioContext made then stays
 *   suspended, with a console warning), so check playable(), not on, before making a sound.
 *   APPSYCH_UI.sound.on                 true or false: the setting
 *   APPSYCH_UI.sound.playable()         on, and the page has had a click, tap or key press
 *   APPSYCH_UI.sound.chosen()           true once a choice is saved (or made on this page when
 *                                       storage is blocked); an activity with narration asks
 *                                       about sound only until then
 *   APPSYCH_UI.sound.set(bool)          turn it on or off and save it (updates every speaker
 *                                       button); for the player's own choices only
 *   APPSYCH_UI.sound.onChange(fn)       fn(on) after every change (e.g. to start Web Audio)
 *   APPSYCH_UI.sound.ask(opts)          the sound dialog: an activity with narration calls it at
 *     its first play (a start button, the play button, Space) and starts in onAnswer. While no
 *     choice is saved (chosen() false) it opens dialog#appsych-sound: a speaker icon and title,
 *     a line recommending sound, "Turn sound on" (.btn, focused) and "Continue without sound"
 *     (.btn.ghost). Either button saves the choice through set(), so the dialog shows only until a
 *     choice is made. Escape closes it with no choice (there's no ✕, and a click outside does
 *     nothing), so a student who dismisses it is asked again at the next play. Activities whose
 *     sound is only effects don't ask. Returns true if the dialog opened.
 *       title     default "This activity is narrated" (a lesson: "This lesson is narrated")
 *       text      default "A voice reads each step aloud, so it works best with sound. You can
 *                 turn sound on or off at any time with the speaker button at the top of the page."
 *       onChoose  fn(on) inside the click, after set(): start (or prime) the first recording here,
 *                 since a phone plays an audio element outside a tap only once it has played
 *                 inside one
 *       onAnswer  fn(on) after it closes, with focus back on what opened it: true or false, or
 *                 null after Escape (don't start). With a choice already saved no dialog opens and
 *                 onAnswer(sound.on) runs at once (inside the caller's click). With the dialog
 *                 already open, nothing happens.
 *       always    true opens it even when a choice is saved (the style guide's example)
 *
 * LIGHT AND DARK — follows the device until the player uses the switch; the choice is then saved.
 *   Switching to the mode the device is already in removes the saved choice (follow the device).
 *   APPSYCH_UI.theme.get()              "light" or "dark" (what the page shows now)
 *   APPSYCH_UI.theme.set("dark")        what the switch does: show it, and save or clear the choice
 *   APPSYCH_UI.theme.onChange(fn)       fn(theme) after every change, including one from another
 *                                       tab, the device or printing; redraw canvases here
 *   Printing always uses light (the page switches for the print and back afterward).
 *
 * COURSE — AP ("ap"), DC Intro ("dc-intro"), DC Lifespan ("dc-life") or On-Level ("reg"), in
 *   menu order (topics.js); chosen in the site bar's menu.
 *   A ?course= link (an offered course, or any course with ?dev) wins and is saved; then the
 *   saved choice; then AP. An unknown or not-offered ?course= is ignored.
 *   APPSYCH_UI.course.get()             the course id now
 *   APPSYCH_UI.course.set("reg")        what the menu does: show it and save it (false if refused)
 *   APPSYCH_UI.course.onChange(fn)      fn(id) after every change, including one from another tab;
 *                                       re-render anything that depends on the course here
 *   APPSYCH_UI.course.offered()         the courses in the menu: [{ id, name, … }] (topics.js)
 *   APPSYCH_UI.course.focusMenu()       move focus to the site bar's menu (false if there is none)
 *   Choosing a course in the menu also updates a ?course= already in the address.
 *
 * SAVED SETTINGS — on this device only, in localStorage under "appsych.<key>", each value saved
 *   as { v: 1, data }. Every call is safe when storage is blocked (get returns the fallback).
 *   APPSYCH_UI.store.get(key, fallback), .set(key, value) (true if saved), .remove(key)
 *   APPSYCH_UI.store.available()        false when storage is blocked (set would always fail)
 *   Keys: "theme", "course", "sound", "topics" (the topic picker), "coursePrompt" (the home page's
 *   first-visit course question), "results.<interactive-id>" (shared/results.js), and an
 *   activity's own "<interactive-id>.<name>".
 *
 * FULL SCREEN — <button class="icon-btn" data-ui="fullscreen"> in the title bar's tools.
 *   Without data-target the whole page goes full screen (title bar kept, the --w-wide limit
 *   lifted). With data-target="<id>" that element does (card mode): ui.js gives it class
 *   "fs-target" and a corner "Exit full screen" button; its own :fullscreen CSS decides how it
 *   grows. Escape exits either. The button is hidden where full screen isn't possible.
 *   APPSYCH_UI.fullscreen.active()      the element that is full screen, or null
 *   APPSYCH_UI.fullscreen.onChange(fn)  fn(element or null) after entering or leaving
 *
 * POPOVERS — any button with aria-controls="<id>" where #<id> has class "popover" toggles it.
 *   Escape or a click outside closes it; Escape returns focus to its button. One open at a time.
 *   It grows out of its button as it opens (theme.css; ui.js points transform-origin at the
 *   button) and fades as it closes; hidden is set at once, so code can read it straight away.
 *   Inside a <dialog> it stays within the dialog's sides, Escape closes only the popover, and it
 *   closes with the dialog.
 *   APPSYCH_UI.openPopover(id), APPSYCH_UI.closePopovers()
 *
 * STUDY TERMS HELP — <span data-ui="exam-help"></span> right after a Study Terms checkbox's
 *   <label> (outside it, so a click never changes the box). ui.js fills it with a question mark
 *   button and a popover saying what Study Terms are. For one added later, call refresh().
 *
 * MODALS — native <dialog class="modal"> (markup in theme.css). Focus stays inside and Escape
 *   closes it (both built into <dialog>); focus returns to whatever opened it. Its motion
 *   (rising in, fading out) is all CSS (theme.css), so open and close events come as before.
 *   APPSYCH_UI.openModal(id, { backdropClose: true, onClose: fn })
 *   APPSYCH_UI.closeModal(id)
 *   A button with data-modal="<id>" opens it; a button inside with data-ui="close" closes it.
 *   Act after a modal closes in onClose (focus is back on the opener by then), not in a button's
 *   click handler: set a flag in the button and read it in onClose.
 *
 * PAUSE — whether something covers the activity, so clocks, animations and game loops can stop.
 *   APPSYCH_UI.pause.active()           true while a popover is open, a dialog opened through
 *                                       openModal or confirm (or watched, below) is open, or the
 *                                       page is hidden (another tab, a minimized window)
 *   APPSYCH_UI.pause.why()              what covers it now, e.g. ["popover:appsych-info",
 *                                       "dialog:appsych-confirm", "hidden"]: "popover:<id>",
 *                                       "dialog:<id>" (opening order) and "hidden"; [] when nothing
 *   APPSYCH_UI.pause.onChange(fn)       fn(active, why) after each change of either. One call per
 *                                       change: a popover handing over to a dialog (or one popover
 *                                       to another) is a single call, not a false-then-true pair.
 *                                       Calls come a moment later (a task; at once when the page is
 *                                       hidden); active() and why() are always up to date, so read
 *                                       them when the activity starts too.
 *   APPSYCH_UI.pause.watch(dialog)      also count a <dialog> the page opens with showModal() itself
 *                                       (the topic picker's is watched). An activity's dialog that
 *                                       is part of play (Quiz Board's question view) isn't counted
 *                                       unless it's opened through openModal or watched.
 *   Usual use:
 *     APPSYCH_UI.pause.onChange(function (on) { if (on) stopClock(); else if (playing) startClock(); });
 *   To ignore a dialog of its own that's part of play, an activity filters why():
 *     why.filter(function (w) { return w !== "dialog:terminal"; }).length > 0
 *   The pause doesn't decide anything else: a confirm still pauses first and resumes in onAnswer.
 *
 * CONFIRM — the one dialog for "this will lose progress" (built on first use; no markup needed).
 *   APPSYCH_UI.confirm({
 *     title: "Start a new puzzle?",
 *     text: "Your Easy and Hard puzzles in progress will be cleared.",   what will be lost
 *     ok: "New puzzle",                  the action (.btn); default "Continue"
 *     cancel: "Keep playing",            optional; this is the default (.btn.ghost)
 *     onAnswer: function (yes) {}        true only after the ok button
 *   })
 *   - Ask only when something would be lost; untouched or finished work resets without asking.
 *   - Focus starts on the cancel button. Escape, the ✕ and the backdrop count as cancel.
 *   - onAnswer runs after the dialog has closed and focus is back on what opened it (move focus
 *     to the play area there if the activity needs it). Pause before calling confirm and resume
 *     in onAnswer, so nothing runs behind the dialog.
 *   - Returns false (and never calls onAnswer) if a confirm is already open.
 *
 * PRINT — printable activities only: <button class="icon-btn" data-ui="print"> in the title bar's
 *   tools, after settings and before full screen. ui.js gives it the printer icon and "Print…".
 *   APPSYCH_UI.print.onRequest(fn)      the icon calls fn: open the activity's print options,
 *                                       whose Print button builds the print layout and calls
 *                                       window.print(). Without fn the icon just prints the page.
 *   APPSYCH_UI.print.onBefore(fn)       fn() just before every print (the icon's or Ctrl+P), after
 *                                       the page has switched to light: build the print layout
 *                                       here with the last-used options, so Ctrl+P prints it too
 *   The print layout is its own element, shown only by the activity's @media print rules (black
 *   on white, US Letter, 0.5in margins); the screen layout never changes for printing.
 *
 * MOTION — the speeds and curves are tokens in theme.css (--t-quick, --t-short, --t-medium,
 *   --t-long; --ease-move, --ease-arrive, --ease-leave).
 *   APPSYCH_UI.motion.reduced()         true under the device's reduced-motion setting (live)
 *   APPSYCH_UI.motion.ms("medium")      a speed token in milliseconds ("quick", "short", "medium",
 *                                       "long"), read from theme.css
 *   APPSYCH_UI.motion.through(el, change, { from })
 *                                       fade through: el's contents fade out (quick), change() runs,
 *                                       then they fade in (medium) from `from` (a transform, default
 *                                       "scale(.98)"; none under reduced motion, when both fades are
 *                                       shorter). For swapping a view's contents for unrelated ones
 *                                       (the home page's units, a mode's view). A call made before
 *                                       the last one's change() ran replaces that change, so
 *                                       change() should draw the latest state, not a step.
 *   Press feedback: a press on .btn, .icon-btn, .segmented button, .mode or .state-layer spreads a
 *   ripple (<span class="ripple"> added inside the control for 0.45 s; not under reduced motion,
 *   on a disabled control, or one whose CSS position is static). The state layers are theme.css's.
 *
 * OTHER
 *   APPSYCH_UI.interactive              this page's interactives.js entry, or null
 *   APPSYCH_UI.homeUrl                  the home page's address (works from file:// too)
 *   APPSYCH_UI.announce(text)           read text aloud to screen readers (polite)
 *   APPSYCH_UI.icons                    SVG markup: info, help, results, sound, settings, print, restart,
 *                                       close, check, cross, psi, moon, sun, fullscreen, fullscreenExit
 *   APPSYCH_UI.glyph(name)              a new <span class="glyph" aria-hidden="true"> holding that icon,
 *                                       sized to the text around it (theme.css, Icon buttons): a mark
 *                                       beside a word ("Correct"), since the fonts have no symbols.
 *                                       A mark with no word beside it needs a label of its own.
 *   APPSYCH_UI.refresh()                wire popover buttons, results/sound/settings/print icons,
 *                                       Study Terms help and mode switches added later
 *
 * SHARING A LINK — an interactive keeps its shareable choices in the address (e.g. ?mode= when a mode is chosen, ?groups=
 * when topics are chosen), so teachers copy the address bar.
 */
window.APPSYCH_UI = (function () {
  var ICONS = {
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><path d="M12 7.5v.01"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.5-2.8 4"/><path d="M12 17.3v.01"/></svg>',
    // A clock with a back arrow (history): restart's arc with clock hands
    results: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7.5V12l3 2"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>' +
      '<path class="snd-on" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="snd-on" d="M18.5 5.5a9 9 0 0 1 0 13"/>' +
      '<path class="snd-off" d="m16 9 6 6"/><path class="snd-off" d="m22 9-6 6"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>',
    restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>',
    // Right and wrong marks, for APPSYCH_UI.glyph
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5 10 18 19.5 6.5"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>',
    // Ψ: Google's fonts have no Greek letters, so it's drawn. Color it with CSS color (--psi).
    // Keep the three <path>s separate: merged into one, the mirrored arm winds the other way and
    // the fill drops out where it overlaps the stem.
    psi: '<svg viewBox="0 0 100 120" aria-hidden="true" fill="currentColor"><path d="M2 10C13 11 25 17 25 32V46C25 65 36 77 50 77V84C27 84 13 68 13 46V32C13 21 9 14 2 10Z"/><path d="M98 10C87 11 75 17 75 32V46C75 65 64 77 50 77V84C73 84 87 68 87 46V32C87 21 91 14 98 10Z"/><path d="M43.5 12L56.5 3V104C56.5 110.5 61 113 68 113V116H32V113C39 113 43.5 110.5 43.5 104Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    fullscreen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></svg>',
    fullscreenExit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/></svg>'
  };

  // The home page: one folder above shared/, where this script lives. On the web, the folder
  // address (…/); from a local folder (file://), its index.html.
  var me = document.currentScript || document.querySelector('script[src$="shared/ui.js"]');
  var homeUrl = me ? new URL(location.protocol === 'file:' ? '../index.html' : '../', me.src).href : '/';

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function glyph(name) { return el('span', { 'class': 'glyph', 'aria-hidden': 'true' }, ICONS[name] || ''); }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------- Screen reader announcements ---------- */
  var live = null;
  function announce(text) {
    if (!live) { live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' }); document.body.appendChild(live); }
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 30);
  }

  /* ---------- Saved settings (this device only) ---------- */
  var PREFIX = 'appsych.';
  function fullKey(k) { k = String(k); return k.indexOf(PREFIX) === 0 ? k : PREFIX + k; }
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(fullKey(key));
        if (raw == null) return fallback;
        var o = JSON.parse(raw);
        return o && o.v === 1 && 'data' in o ? o.data : fallback;  // other versions: ignored
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(fullKey(key), JSON.stringify({ v: 1, data: value })); return true; }
      catch (e) { return false; }
    },
    remove: function (key) {
      try { localStorage.removeItem(fullKey(key)); } catch (e) { /* blocked: nothing saved anyway */ }
    },
    // A test write; a full quota still counts as available when something is already saved.
    available: function () {
      try {
        var ls = window.localStorage;
        try { ls.setItem(PREFIX + 'probe', '1'); ls.removeItem(PREFIX + 'probe'); return true; }
        catch (e) { return ls.length > 0; }
      } catch (e) { return false; }
    }
  };

  /* ---------- Light and dark ---------- */
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themeFns = [], themeBtns = [], printing = false;
  function deviceTheme() { return mq && mq.matches ? 'dark' : 'light'; }
  function savedTheme() { var t = store.get('theme', null); return t === 'light' || t === 'dark' ? t : null; }
  function preferredTheme() { return savedTheme() || deviceTheme(); }
  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function applyTheme(t) { if (root.getAttribute('data-theme') !== t) root.setAttribute('data-theme', t); }
  var theme = {
    get: currentTheme,
    set: function (t) {
      t = t === 'dark' ? 'dark' : 'light';
      // Choosing what the device already shows means "follow the device" again.
      if (t === deviceTheme()) store.remove('theme'); else store.set('theme', t);
      applyTheme(t);
    },
    onChange: function (fn) { themeFns.push(fn); }
  };
  // The phone browser's bar matches the site bar (read from the CSS, so no colors live here).
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function themeChanged() {
    var t = currentTheme();
    themeBtns.forEach(function (b) {
      var label = t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      b.innerHTML = t === 'dark' ? ICONS.sun : ICONS.moon;
      b.setAttribute('aria-label', label);
      b.title = label;
    });
    if (!themeMeta) { themeMeta = el('meta', { name: 'theme-color' }); document.head.appendChild(themeMeta); }
    var c = getComputedStyle(root).getPropertyValue('--sitebar').trim();
    if (c) themeMeta.setAttribute('content', c);
    themeFns.forEach(function (fn) { fn(t); });
  }
  // Every change goes through the data-theme attribute, whoever makes it.
  if (window.MutationObserver) {
    new MutationObserver(themeChanged).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (!root.hasAttribute('data-theme')) applyTheme(preferredTheme());  // theme-init.js missing
  function followDevice() { if (!printing && !savedTheme()) applyTheme(deviceTheme()); }
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', followDevice); else if (mq.addListener) mq.addListener(followDevice); }
  // The switch in another tab of this site
  window.addEventListener('storage', function (e) {
    if (!printing && (e.key === null || e.key === PREFIX + 'theme')) applyTheme(preferredTheme());
  });
  // Paper is white: print in light colors, then put the mode back. The activity's print layout
  // is built after the switch (see Print below).
  var printBeforeFns = [];
  window.addEventListener('beforeprint', function () {
    printing = true;
    applyTheme('light');
    printBeforeFns.forEach(function (fn) { fn(); });
  });
  window.addEventListener('afterprint', function () { printing = false; applyTheme(preferredTheme()); });

  /* ---------- Course ---------- */
  var T = window.APPSYCH_TOPICS || null;  // loaded before ui.js; without it the page acts as AP
  var DEV = /[?&]dev(=|&|$)/.test(location.search);
  var courseFns = [], courseMenus = [];
  function offeredCourses() { return T ? T.offeredCourses(DEV) : []; }
  function courseAllowed(id) {
    return offeredCourses().some(function (c) { return c.id === id; });
  }
  function urlCourse() {
    var m = /[?&]course=([^&#]*)/.exec(location.search);
    return m ? decodeURIComponent(m[1]).trim() : null;
  }
  function savedCourse() { var c = store.get('course', null); return courseAllowed(c) ? c : null; }
  var defaultCourse = T ? T.defaultCourse : 'ap';
  var currentCourse = (function () {
    var u = urlCourse();
    if (u && courseAllowed(u)) { store.set('course', u); return u; }  // a link's course is saved
    return savedCourse() || defaultCourse;
  })();
  function courseName(id) { var c = T && T.getCourse(id); return c ? c.name : id; }
  function courseChanged() {
    courseMenus.forEach(function (sel) { sel.value = currentCourse; });
    renderInfos();
    courseFns.forEach(function (fn) { fn(currentCourse); });
  }
  function showCourse(id) {
    if (id === currentCourse) return;
    currentCourse = id;
    courseChanged();
  }
  var course = {
    get: function () { return currentCourse; },
    set: function (id) {
      if (!courseAllowed(id)) return false;
      store.set('course', id);
      // A ?course= in the address would bring the old course back on a reload.
      if (urlCourse() !== null) {
        try {
          history.replaceState(null, '', location.pathname +
            location.search.replace(/([?&]course=)[^&#]*/, '$1' + encodeURIComponent(id)) + location.hash);
        } catch (e) { /* some browsers block this on file:// pages */ }
      }
      showCourse(id);
      return true;
    },
    onChange: function (fn) { courseFns.push(fn); },
    offered: offeredCourses,
    focusMenu: function () {
      var sel = courseMenus.filter(function (m) { return m.offsetParent !== null; })[0];
      if (!sel) return false;
      sel.focus();
      return true;
    }
  };
  // The menu in another tab of this site (a ?course= link keeps this page's course)
  window.addEventListener('storage', function (e) {
    if (e.key !== null && e.key !== PREFIX + 'course') return;
    var u = urlCourse();
    if (u && courseAllowed(u)) return;
    showCourse(savedCourse() || defaultCourse);
  });
  function buildCourseMenu() {
    var list = offeredCourses();
    if (list.length < 2) return null;  // nothing to choose yet
    var label = el('label', { 'class': 'sb-course' }, '<span class="sb-course-label">Course</span>');
    var sel = el('select', { 'class': 'sb-select' });
    list.forEach(function (c) {
      var o = el('option', { value: c.id });
      o.textContent = c.name;
      sel.appendChild(o);
    });
    sel.value = currentCourse;
    sel.addEventListener('change', function () {
      if (course.set(sel.value)) announce('Course: ' + courseName(sel.value) + '.');
      else sel.value = currentCourse;
    });
    courseMenus.push(sel);
    label.appendChild(sel);
    return label;
  }

  /* ---------- Site bar ---------- */
  function buildSitebar(nav) {
    if (nav.dataset.uiBuilt) return;
    nav.dataset.uiBuilt = '1';
    var isHome = nav.hasAttribute('data-home');
    var main = document.querySelector('main');
    var inner = el('div', { 'class': 'sitebar-inner' });
    if (main) {
      if (!main.id) main.id = 'main';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      var skip = el('a', { 'class': 'sb-skip', href: '#' + main.id });
      skip.textContent = nav.getAttribute('data-skip') || (isHome ? 'Skip to activities' : 'Skip to activity');
      skip.addEventListener('click', function (e) { e.preventDefault(); main.focus(); main.scrollIntoView(); });
      inner.appendChild(skip);
    }
    if (!isHome) {
      inner.appendChild(el('a', { 'class': 'sb-home', href: homeUrl },
        ICONS.psi.replace('<svg ', '<svg class="sb-psi" ') + '<span class="sb-name">AP Psych Lab</span>'));
    }
    var tools = el('div', { 'class': 'sb-tools' });
    var menu = buildCourseMenu();
    if (menu) tools.appendChild(menu);
    var btn = el('button', { 'class': 'icon-btn sb-theme', type: 'button' });
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      theme.set(next);
      announce(next === 'dark' ? 'Dark mode.' : 'Light mode.');
    });
    themeBtns.push(btn);
    tools.appendChild(btn);
    inner.appendChild(tools);
    nav.appendChild(inner);
  }

  /* ---------- Full screen ---------- */
  var fsFns = [], fsBtns = [];
  function fsCan() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
  function fsActive() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsTarget(b) {
    var id = b.getAttribute('data-target');
    return id ? document.getElementById(id) : root;
  }
  function fsEnter(target) {
    try {
      var p = target.requestFullscreen ? target.requestFullscreen() : target.webkitRequestFullscreen && target.webkitRequestFullscreen();
      if (p && p.catch) p.catch(function () { /* refused (e.g. not from a click): stay as is */ });
    } catch (e) { /* not possible here */ }
  }
  function fsExit() {
    try {
      var p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { /* already out */ }
  }
  var fsExitBtn = null, fsCard = null;
  function fsLabel(b, on) {
    var label = on ? 'Exit full screen' : 'Full screen';
    b.innerHTML = on ? ICONS.fullscreenExit : ICONS.fullscreen;
    b.setAttribute('aria-label', label);
    b.title = label;
  }
  function fsChanged() {
    var active = fsActive();
    fsBtns.forEach(function (b) { fsLabel(b, active && active === fsTarget(b)); });
    // Card mode: the title bar is out of view, so the card gets its own exit button.
    if (fsCard && fsCard !== active) {
      fsCard.classList.remove('fs-target');
      if (fsExitBtn && fsExitBtn.parentNode) fsExitBtn.parentNode.removeChild(fsExitBtn);
      fsCard = null;
    }
    if (active && active !== root && fsBtns.some(function (b) { return fsTarget(b) === active; })) {
      fsCard = active;
      active.classList.add('fs-target');
      if (!fsExitBtn) {
        fsExitBtn = el('button', { 'class': 'icon-btn fs-exit', type: 'button' });
        fsLabel(fsExitBtn, true);
        fsExitBtn.addEventListener('click', fsExit);
      }
      active.appendChild(fsExitBtn);
    }
    if (active) closePopovers();
    fsFns.forEach(function (fn) { fn(active); });
  }
  document.addEventListener('fullscreenchange', fsChanged);
  document.addEventListener('webkitfullscreenchange', fsChanged);
  function initFullscreen(b) {
    if (!fsCan() || !fsTarget(b)) { b.hidden = true; return; }  // e.g. iPhone Safari
    fsBtns.push(b);
    fsLabel(b, fsActive() === fsTarget(b));
    b.addEventListener('click', function () {
      if (fsActive()) fsExit(); else fsEnter(fsTarget(b));
    });
  }
  var fullscreen = {
    active: fsActive,
    onChange: function (fn) { fsFns.push(fn); }
  };

  /* ---------- Sound (saved site-wide; off by default) ---------- */
  var soundFns = [], soundBtns = [], soundSaved = store.get('sound', null), soundSet = false, touched = false;
  // navigator.userActivation is the browser's own answer; the listeners stand in where it's missing
  ['pointerdown', 'keydown', 'touchend'].forEach(function (t) {
    window.addEventListener(t, function () { touched = true; }, { capture: true, passive: true });
  });
  var sound = {
    on: soundSaved === true,
    playable: function () {
      var ua = navigator.userActivation;
      return sound.on && (ua ? ua.hasBeenActive : touched);
    },
    chosen: function () { return typeof soundSaved === 'boolean' || soundSet; },
    set: function (v) {
      sound.on = !!v; soundSet = true;
      if (store.set('sound', sound.on)) soundSaved = sound.on;
      soundBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', sound.on ? 'true' : 'false');
        b.title = sound.on ? 'Sound on' : 'Sound off';
      });
      soundFns.forEach(function (fn) { fn(sound.on); });
    },
    onChange: function (fn) { soundFns.push(fn); },
    ask: askSound
  };
  // The sound dialog (header, SOUND): built on first use, like the confirm
  var askBox = null, askAns = null, askChoose = null;
  function askSound(o) {
    o = o || {};
    var answer = typeof o.onAnswer === 'function' ? o.onAnswer : function () {};
    if (sound.chosen() && !o.always) { answer(sound.on); return false; }
    if (askBox && askBox.open) return false;
    if (!askBox) {
      askBox = el('dialog', {
        'class': 'modal confirm sound-ask', id: 'appsych-sound',
        'aria-labelledby': 'appsych-sound-title', 'aria-describedby': 'appsych-sound-text'
      },
        '<div class="modal-head"><h2><span class="sound-ask-icon" aria-hidden="true">' + ICONS.sound + '</span>' +
        '<span id="appsych-sound-title"></span></h2></div>' +
        '<div class="modal-body"><p id="appsych-sound-text"></p>' +
        '<div class="row modal-actions"><button class="btn" type="button" data-sound="on">Turn sound on</button>' +
        '<button class="btn ghost" type="button" data-sound="off">Continue without sound</button></div></div>');
      askBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-sound]');
        if (!b) return;
        askAns = b.getAttribute('data-sound') === 'on';
        sound.set(askAns);
        if (askChoose) askChoose(askAns);  // inside the tap
        askBox.close();
      });
      document.body.appendChild(askBox);
    }
    if (typeof askBox.showModal !== 'function') {  // very old browsers: no dialog, no choice saved
      answer(sound.on);
      return false;
    }
    askBox.querySelector('#appsych-sound-title').textContent = o.title || 'This activity is narrated';
    askBox.querySelector('#appsych-sound-text').textContent = o.text ||
      'A voice reads each step aloud, so it works best with sound. You can turn sound on or off at any time with the speaker button at the top of the page.';
    askAns = null;
    askChoose = typeof o.onChoose === 'function' ? o.onChoose : null;
    openModal('appsych-sound', {
      backdropClose: false,
      onClose: function () { var a = askAns; askAns = null; askChoose = null; answer(a); }
    });
    askBox.querySelector('[data-sound="on"]').focus();
    return true;
  }
  function initSound(b) {
    soundBtns.push(b);
    if (!b.innerHTML.trim()) b.innerHTML = ICONS.sound;
    b.setAttribute('aria-label', 'Sound');
    b.setAttribute('aria-pressed', sound.on ? 'true' : 'false');
    b.title = sound.on ? 'Sound on' : 'Sound off';
    b.addEventListener('click', function () {
      sound.set(!sound.on);
      announce(sound.on ? 'Sound on.' : 'Sound off.');
    });
  }

  /* ---------- Motion ---------- */
  var rmq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(rmq && rmq.matches); }
  function speed(name) {
    var v = getComputedStyle(root).getPropertyValue('--t-' + String(name).replace(/^--t-/, '')).trim();
    var n = parseFloat(v);
    if (isNaN(n)) return 0;
    return /ms$/.test(v) ? n : n * 1000;
  }
  function curve(name) { return getComputedStyle(root).getPropertyValue('--ease-' + name).trim() || 'ease'; }
  function through(elm, change, o) {
    o = o || {};
    if (!elm || typeof elm.animate !== 'function' || !elm.isConnected || !elm.getClientRects().length) { change(); return; }
    var st = elm._appsychThrough || (elm._appsychThrough = { n: 0, anims: [], pending: null });
    var my = ++st.n, rm = reduced();
    var outMs = rm ? 60 : speed('quick'), inMs = rm ? 100 : speed('medium');
    if (st.pending) { st.pending = change; return; }  // still going out: the newer change wins
    var from = getComputedStyle(elm).opacity;
    st.anims.forEach(function (a) { a.cancel(); });
    st.pending = change;
    var out = elm.animate([{ opacity: from }, { opacity: 0 }], { duration: outMs, easing: curve('leave'), fill: 'forwards' });
    st.anims = [out];
    out.finished.then(function () {
      if (st.n < my && !st.pending) return;
      var fn = st.pending; st.pending = null;
      fn();
      var t = rm ? 'none' : (o.from || 'scale(.98)');
      var inn = elm.animate([{ opacity: 0, transform: t }, { opacity: 1, transform: 'none' }], { duration: inMs, easing: curve('arrive') });
      out.cancel();
      st.anims = [inn];
    }, function () { /* cancelled by a newer call */ });
  }
  var motion = {
    reduced: reduced,
    ms: speed,
    through: through
  };
  // Press feedback: a ripple from the pointer (theme.css, Control states)
  var RIPPLE = '.btn, .icon-btn, .segmented button, .mode, .state-layer';
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || reduced() || !e.target.closest) return;
    var b = e.target.closest(RIPPLE);
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    if (getComputedStyle(b).position === 'static') return;
    var r = b.getBoundingClientRect(), w = b.clientWidth, h = b.clientHeight;
    var x = e.clientX - r.left - b.clientLeft, y = e.clientY - r.top - b.clientTop;
    var rad = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    var box = el('span', { 'class': 'ripple', 'aria-hidden': 'true' }), dot = document.createElement('i');
    dot.style.cssText = 'width:' + 2 * rad + 'px;height:' + 2 * rad + 'px;left:' + (x - rad) + 'px;top:' + (y - rad) + 'px';
    box.appendChild(dot);
    b.appendChild(box);
    function gone() { if (box.parentNode) box.parentNode.removeChild(box); }
    if (typeof dot.animate !== 'function') { gone(); return; }
    dot.animate([{ transform: 'scale(0)', opacity: 0.24 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 450, easing: curve('arrive') }).finished.then(gone, gone);
  }, { passive: true });
  // The mode switch's sliding fill (header, TITLE BAR)
  function initModes(g) {
    if (g.dataset.uiModes || !g.querySelector('.mode')) return;
    g.dataset.uiModes = '1';
    var thumb = el('span', { 'class': 'mode-thumb still', 'aria-hidden': 'true' });
    g.insertBefore(thumb, g.firstChild);
    g.classList.add('thumbed');
    var shown = false;
    function place(still) {
      var b = g.querySelector('.mode[aria-pressed="true"]');
      if (!b || !b.offsetWidth) { thumb.style.visibility = 'hidden'; shown = false; return; }
      var jump = still || !shown || reduced();
      if (jump) thumb.classList.add('still');
      thumb.style.visibility = '';
      thumb.style.width = b.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + b.offsetLeft + 'px)';
      if (jump) { void thumb.offsetWidth; thumb.classList.remove('still'); }
      shown = true;
    }
    place(true);
    if (window.MutationObserver) {
      new MutationObserver(function () { place(false); })
        .observe(g, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    }
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { place(true); });
      ro.observe(g);
      Array.prototype.forEach.call(g.querySelectorAll('.mode'), function (b) { ro.observe(b); });
    }
  }

  /* ---------- Popovers ---------- */
  var openPop = null;  // { pop, btn }
  function popButton(pop) { return document.querySelector('[aria-controls="' + pop.id + '"]'); }
  function openPopover(id) {
    var pop = document.getElementById(id);
    if (!pop) return;
    closePopovers();
    var btn = popButton(pop);
    pop.hidden = false;
    // Keep it on screen: shift sideways if it would cross either edge of the window. Measured
    // from layout, since it is still growing in (scaled) at this point.
    pop.style.transform = '';
    var op = pop.offsetParent, base = op ? op.getBoundingClientRect().left + op.clientLeft : 0;
    var left = base + pop.offsetLeft, right = left + pop.offsetWidth;
    // Inside a dialog, its sides are the edges (a dialog clips what sticks out)
    var min = 8, max = document.documentElement.clientWidth - 8, dx = 0;
    var dlg = pop.closest('dialog');
    if (dlg) {
      var dr = dlg.getBoundingClientRect();
      min = Math.max(min, dr.left + 8);
      max = Math.min(max, dr.right - 8);
      dlg.addEventListener('close', function () { if (openPop && openPop.pop === pop) closePopovers(); }, { once: true });
    }
    if (right > max) dx = max - right;
    if (left + dx < min) dx = min - left;
    dx = Math.round(dx);
    if (dx) pop.style.transform = 'translateX(' + dx + 'px)';
    // Grow out of the button: the origin is its middle, just above the panel
    if (btn) {
      var br = btn.getBoundingClientRect();
      var ox = Math.max(0, Math.min(pop.offsetWidth, br.left + br.width / 2 - (left + dx)));
      pop.style.transformOrigin = Math.round(ox) + 'px -8px';
    }
    if (btn) btn.setAttribute('aria-expanded', 'true');
    openPop = { pop: pop, btn: btn };
    pauseSoon();
    var first = pop.querySelector('[aria-pressed="true"], button, a[href], input, select, [tabindex]');
    if (first) first.focus(); else { pop.setAttribute('tabindex', '-1'); pop.focus(); }
  }
  function closePopovers(returnFocus) {
    if (!openPop) return;
    openPop.pop.hidden = true;
    if (openPop.btn) {
      openPop.btn.setAttribute('aria-expanded', 'false');
      if (returnFocus) openPop.btn.focus();
    }
    openPop = null;
    pauseSoon();
  }
  function wirePopoverButton(btn) {
    var pop = document.getElementById(btn.getAttribute('aria-controls'));
    if (!pop || !pop.classList.contains('popover') || btn.dataset.uiWired) return;
    btn.dataset.uiWired = '1';
    btn.setAttribute('aria-expanded', 'false');
    pop.hidden = true;
    btn.addEventListener('click', function () {
      if (openPop && openPop.pop === pop) closePopovers(); else openPopover(pop.id);
    });
  }
  document.addEventListener('click', function (e) {
    if (!openPop) return;
    if (openPop.pop.contains(e.target) || (openPop.btn && openPop.btn.contains(e.target))) return;
    closePopovers();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openPop) { e.preventDefault(); closePopovers(true); }
  });

  /* ---------- Modals (<dialog>) ---------- */
  function openModal(id, opts) {
    var d = document.getElementById(id);
    if (!d || typeof d.showModal !== 'function') return;
    opts = opts || {};
    closePopovers();
    var opener = document.activeElement;
    if (d.open) return;
    d.showModal();
    pauseAdd(d, false);
    function onClose() {
      d.removeEventListener('close', onClose);
      d.removeEventListener('click', onBackdrop);
      pauseRemove(d);
      if (opener && opener.focus && document.contains(opener)) opener.focus();
      pauseSoon();
      if (opts.onClose) opts.onClose();  // may open the next dialog: still one pause call
    }
    // A click on the dialog element itself (not its contents) is a click on the backdrop.
    function onBackdrop(e) { if (opts.backdropClose !== false && e.target === d) d.close(); }
    d.addEventListener('close', onClose);
    d.addEventListener('click', onBackdrop);
  }
  function closeModal(id) {
    var d = document.getElementById(id);
    if (d && d.open) d.close();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-modal], dialog [data-ui="close"]') : null;
    if (!t) return;
    if (t.hasAttribute('data-modal')) openModal(t.getAttribute('data-modal'));
    else { var d = t.closest('dialog'); if (d) d.close(); }
  });

  /* ---------- Pause (something covers the activity) ---------- */
  // Worked out live from openPop, the counted dialogs and document.hidden. Listeners hear about
  // it a task later (setTimeout 0), so changes made together come out as one call: openModal's
  // closePopovers then showModal, a click outside a popover that also opens a modal (two
  // separate click listeners), a modal's onClose opening the confirm. Becoming hidden is told
  // at once (a microtask), since timers in a hidden tab are slowed.
  var pauseFns = [], pauseDialogs = [], pauseLast = null, pauseQueued = false;
  function pauseWhy() {
    var w = [];
    if (openPop) w.push('popover:' + openPop.pop.id);
    pauseDialogs.forEach(function (p) { if (p.d.open) w.push('dialog:' + (p.d.id || '')); });
    if (document.hidden) w.push('hidden');
    return w;
  }
  function pauseCheck() {
    pauseQueued = false;
    var w = pauseWhy(), key = w.join(' ');
    if (pauseLast === null) pauseLast = '';
    if (key === pauseLast) return;
    pauseLast = key;
    pauseFns.forEach(function (fn) { fn(w.length > 0, w.slice()); });
  }
  var microtask = window.queueMicrotask || function (f) { Promise.resolve().then(f); };
  function pauseSoon() {
    if (pauseQueued) return;
    pauseQueued = true;
    setTimeout(pauseCheck, 0);
  }
  function pauseFind(d) {
    for (var i = 0; i < pauseDialogs.length; i++) if (pauseDialogs[i].d === d) return i;
    return -1;
  }
  function pauseAdd(d, watched) {
    var i = pauseFind(d), was = i >= 0 && pauseDialogs[i].watched;
    if (i >= 0) pauseDialogs.splice(i, 1);  // now last, so why() lists dialogs in opening order
    pauseDialogs.push({ d: d, watched: watched || was });
    pauseSoon();
  }
  function pauseRemove(d) {
    var i = pauseFind(d);
    if (i >= 0 && !pauseDialogs[i].watched) pauseDialogs.splice(i, 1);
  }
  function pauseWatch(d) {
    if (!d || d.dataset.uiPause) return;
    d.dataset.uiPause = '1';
    pauseDialogs.push({ d: d, watched: true });
    // Opening: seen through the open attribute (dialogs have no open event in every browser).
    // Closing: told from the close event, after which the page's own close listeners may open
    // the confirm (the picker's Done) in the same task, so the handover is one call. The
    // attribute only backs it up (a dialog closed without a close event).
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (d.open) pauseAdd(d, true); else setTimeout(pauseCheck, 50);
      }).observe(d, { attributes: true, attributeFilter: ['open'] });
    }
    d.addEventListener('close', pauseSoon);
    if (d.open) pauseSoon();
  }
  document.addEventListener('visibilitychange', function () { microtask(pauseCheck); });
  var pause = {
    active: function () { return pauseWhy().length > 0; },
    why: pauseWhy,
    onChange: function (fn) { pauseFns.push(fn); },
    watch: pauseWatch
  };

  /* ---------- Confirm (before losing progress) ---------- */
  var confirmBox = null, confirmOk = false;
  function buildConfirm() {
    confirmBox = el('dialog', {
      'class': 'modal confirm', id: 'appsych-confirm', role: 'alertdialog',
      'aria-labelledby': 'appsych-confirm-title', 'aria-describedby': 'appsych-confirm-text'
    },
      '<div class="modal-head"><h2 id="appsych-confirm-title"></h2>' +
      '<button class="icon-btn" type="button" data-ui="close" aria-label="Close" title="Close">' + ICONS.close + '</button></div>' +
      '<div class="modal-body"><p id="appsych-confirm-text"></p>' +
      '<div class="row modal-actions">' +
      '<button class="btn" type="button" data-confirm="ok"></button>' +
      '<button class="btn ghost" type="button" data-ui="close" data-confirm="cancel" autofocus></button>' +
      '</div></div>');
    confirmBox.querySelector('[data-confirm="ok"]').addEventListener('click', function () {
      confirmOk = true;
      confirmBox.close();
    });
    document.body.appendChild(confirmBox);
  }
  function confirmDialog(o) {
    o = o || {};
    var answer = typeof o.onAnswer === 'function' ? o.onAnswer : function () {};
    if (!confirmBox) buildConfirm();
    if (confirmBox.open) return false;
    if (typeof confirmBox.showModal !== 'function') {  // very old browsers
      answer(window.confirm((o.title || '') + (o.text ? '\n\n' + o.text : '')));
      return true;
    }
    confirmBox.querySelector('h2').textContent = o.title || 'Are you sure?';
    var p = confirmBox.querySelector('#appsych-confirm-text');
    p.textContent = o.text || '';
    p.hidden = !o.text;
    confirmBox.querySelector('[data-confirm="ok"]').textContent = o.ok || 'Continue';
    var cancelBtn = confirmBox.querySelector('[data-confirm="cancel"]');
    cancelBtn.textContent = o.cancel || 'Keep playing';
    confirmOk = false;
    openModal('appsych-confirm', {
      onClose: function () { var yes = confirmOk; confirmOk = false; answer(yes); }
    });
    cancelBtn.focus();
    return true;
  }

  /* ---------- Print ---------- */
  var printRequestFns = [];
  var print = {
    onRequest: function (fn) { printRequestFns.push(fn); },
    onBefore: function (fn) { printBeforeFns.push(fn); }
  };
  function initPrint(b) {
    if (!b.innerHTML.trim()) b.innerHTML = ICONS.print;
    b.setAttribute('aria-label', 'Print…');
    b.title = 'Print…';
    b.addEventListener('click', function () {
      if (printRequestFns.length) printRequestFns.forEach(function (fn) { fn(); });
      else window.print();
    });
  }

  /* ---------- The ⓘ popover ---------- */
  // Class unit(s) in the chosen course (none when no group of the item is in its units);
  // CED topic(s) in AP only.
  function topicLines(item) {
    var lines = [];
    if (item.review) return ['Review activity: works with any unit. Choose topics in the activity.'];
    if (!T) return lines;
    var units = T.unitsOf(item, currentCourse).map(function (u) { return 'Unit ' + u.letter + ': ' + u.name; });
    if (units.length) lines.push('Class ' + (units.length > 1 ? 'units: ' : 'unit: ') + units.join('; '));
    if (currentCourse !== 'ap' || !item.ced || !item.ced.length) return lines;  // the CED belongs to AP
    var topics = [];
    T.cedUnits.forEach(function (u) {
      u.topics.forEach(function (t) {
        if (T.matchesCodes(item, [t.code])) topics.push(t.code + ' ' + t.name);
      });
    });
    if (topics.length) lines.push('CED ' + (topics.length > 1 ? 'topics: ' : 'topic: ') + topics.join('; '));
    return lines;
  }
  var infos = [];  // [{ pop, item }], re-rendered when the course changes
  function infoHtml(item) {
    var html = '<p>' + esc(item.description) + '</p>';
    if (item.howTo && item.howTo.length) {
      html += '<h3>Instructions</h3><ul>' + item.howTo.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    }
    return html + topicLines(item).map(function (l) { return '<p class="info-topic">' + esc(l) + '</p>'; }).join('');
  }
  function renderInfos() { infos.forEach(function (i) { i.pop.innerHTML = infoHtml(i.item); }); }
  function buildInfo(bar, item, n) {
    var brand = bar.querySelector('.brand');
    if (!brand) return;
    var id = 'appsych-info' + (n ? '-' + n : '');
    var btn = el('button', {
      'class': 'icon-btn info', type: 'button', 'aria-controls': id,
      'aria-label': 'About ' + item.title, title: 'About this activity'
    }, ICONS.info);
    var pop = el('div', { 'class': 'popover info-pop', id: id, role: 'dialog', 'aria-label': 'About ' + item.title, hidden: '' }, infoHtml(item));
    infos.push({ pop: pop, item: item });
    brand.appendChild(btn);
    brand.appendChild(pop);
    wirePopoverButton(btn);
  }

  /* ---------- Study Terms help ---------- */
  var examHelps = 0;
  function buildExamHelp(span) {
    var id = 'appsych-exam-help-' + (++examHelps);
    span.classList.add('help');
    span.appendChild(el('button', {
      'class': 'icon-btn', type: 'button', 'aria-controls': id,
      'aria-label': 'What are Study Terms?', title: 'What are Study Terms?'
    }, ICONS.help));
    span.appendChild(el('div', { 'class': 'popover', id: id, role: 'dialog', 'aria-label': 'Study Terms', hidden: '' },
      '<p><strong>Study Terms</strong> are the key terms to know for the unit exam. Any of them could be on it, but not all of them will be. Research methods are fair game on any unit exam, so keep reviewing them too.</p>'));
  }

  function wireAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="exam-help"]'), function (s) {
      if (!s.dataset.uiHelp) { s.dataset.uiHelp = '1'; buildExamHelp(s); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="results"]'), function (b) {
      if (b.dataset.uiResults) return;
      b.dataset.uiResults = '1';
      if (!b.innerHTML.trim()) b.innerHTML = ICONS.results;
      b.setAttribute('aria-label', 'Your results');
      b.title = 'Your results';
      if (!store.available()) b.hidden = true;  // nothing can be kept
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="sound"]'), function (b) {
      if (!b.dataset.uiSound) { b.dataset.uiSound = '1'; initSound(b); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="settings"]'), function (b) {
      if (!b.innerHTML.trim()) b.innerHTML = ICONS.settings;
      b.setAttribute('aria-label', 'Settings');
      b.title = 'Settings';
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="print"]'), function (b) {
      if (!b.dataset.uiPrint) { b.dataset.uiPrint = '1'; initPrint(b); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="fullscreen"]'), function (b) {
      if (!b.dataset.uiFs) { b.dataset.uiFs = '1'; initFullscreen(b); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[aria-controls]'), wirePopoverButton);
    Array.prototype.forEach.call(document.querySelectorAll('.modes'), initModes);
  }

  /* ---------- Start ---------- */
  var api = {
    sound: sound,
    openPopover: openPopover,
    closePopovers: function () { closePopovers(); },
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmDialog,
    print: print,
    pause: pause,
    announce: announce,
    icons: ICONS,
    glyph: glyph,
    homeUrl: homeUrl,
    refresh: wireAll,
    store: store,
    theme: theme,
    fullscreen: fullscreen,
    course: course,
    motion: motion,
    interactive: null
  };
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('nav.sitebar'), buildSitebar);
    // Normally one title bar per page (the style guide shows several examples).
    var entries = window.APPSYCH_INTERACTIVES || [];
    Array.prototype.forEach.call(document.querySelectorAll('header.topbar[data-interactive]'), function (bar, n) {
      var id = bar.getAttribute('data-interactive');
      var item = entries.filter(function (d) { return d.id === id; })[0] || null;
      if (n === 0) api.interactive = item;
      if (item) buildInfo(bar, item, n);
    });
    wireAll();
    themeChanged();  // switch icon and label, the browser bar color, and any onChange listeners
    if (pauseLast === null) pauseLast = pauseWhy().join(' ');  // listeners hear only changes
  }
  // Deferred scripts run after parsing, so the page is ready; this also covers a plain <script>.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  return api;
})();
