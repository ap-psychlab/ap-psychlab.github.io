/* Shared "Choose terms" dialog: window.APPSYCH_TERM_PICKER
 *
 * Lets a teacher pick a list of terms by hand: a search box (term names and aliases), an
 * All / Chosen switch, "Select shown" and "Clear all", and two columns of checkboxes. The
 * activity decides which terms are listed (usually the terms in the chosen topics, plus any
 * already chosen) and what the list does; the picker only returns the chosen ids.
 *
 * Load after shared/ui.js and after topic-picker.css (it reuses that dialog's frame: .tp-dialog,
 * .tp-head, .tp-foot, .tp-check, .tp-label, .tp-count):
 *   <link rel="stylesheet" href="../../shared/topic-picker.css">
 *   <link rel="stylesheet" href="../../shared/term-picker.css">
 *   <script src="../../shared/term-picker.js" defer></script>
 *
 * Usage:
 *   var termPicker = APPSYCH_TERM_PICKER.create({
 *     min: 3,                              // optional: Done is disabled below this many (default 1)
 *     note: function (n) { return ""; },   // optional: a sentence added to the count, e.g. past a limit
 *     tag: function (item) {               // optional: a small tag after each name
 *       return { text: "7", label: "7 letters" };   // label is what screen readers hear
 *     }
 *   });
 *   termPicker.open({
 *     items: [{ id, term, aliases }],      // the terms to list (any order; shown by name)
 *     chosen: ["id", …],                   // checked when it opens (ids not in items are ignored)
 *     intro: "Pick the terms for this puzzle…",
 *     onDone: function (ids) {}            // Done only: the chosen ids, sorted
 *   });
 *   termPicker.isOpen()
 *
 * Done closes the dialog and then calls onDone, once focus is back on what opened it, so an
 * activity can ask first (APPSYCH_UI.confirm) and focus returns there. Cancel, Escape, the ✕ and
 * the dimmed area close it without calling onDone. Done with an unchanged list still calls onDone.
 * Saving: none. Address: none (the activity writes the list where it wants it).
 * Pause (pages with ui.js): the open dialog counts in APPSYCH_UI.pause.
 * Checking or unchecking a box doesn't redraw the list, so a term unchecked in the Chosen view
 * stays there until the view, the search or the list changes.
 */
window.APPSYCH_TERM_PICKER = (function () {
  "use strict";

  var uid = 0;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  function create(opts) {
    opts = opts || {};
    var UI = window.APPSYCH_UI;
    var n = ++uid;
    var min = opts.min || 1;

    var dialog = el("dialog", "tp-dialog tk-dialog");
    dialog.id = "tk-dialog-" + n;
    dialog.setAttribute("aria-labelledby", "tk-title-" + n);
    dialog.innerHTML =
      '<div class="tp-head">' +
        '<div class="tk-title-row"><h2 id="tk-title-' + n + '">Choose terms</h2>' +
          '<button class="icon-btn" type="button" data-act="cancel" aria-label="Close" title="Close"></button></div>' +
        '<p class="hint tk-intro"></p>' +
        '<label class="sr-only" for="tk-search-' + n + '">Search terms</label>' +
        '<input class="tk-search" id="tk-search-' + n + '" type="search" placeholder="Search terms" autocomplete="off">' +
        '<div class="row tk-tools">' +
          '<div class="segmented" role="group" aria-label="Show">' +
            '<button type="button" data-show="all" aria-pressed="true">All</button>' +
            '<button type="button" data-show="chosen" aria-pressed="false">Chosen</button>' +
          '</div>' +
          '<button class="btn ghost" type="button" data-act="shown">Select shown</button>' +
          '<button class="btn ghost" type="button" data-act="clear">Clear all</button>' +
        '</div>' +
      '</div>' +
      '<div class="tk-body"><ul class="tk-list"></ul><p class="tk-empty" hidden>No terms match.</p></div>' +
      '<div class="tp-foot">' +
        '<p class="tp-count" aria-live="polite"></p>' +
        '<div class="row">' +
          '<button class="btn ghost" type="button" data-act="cancel">Cancel</button>' +
          '<button class="btn" type="button" data-act="done">Done</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);
    var closeBtn = dialog.querySelector(".tk-title-row .icon-btn");
    if (UI && UI.icons) closeBtn.innerHTML = UI.icons.close;
    else closeBtn.textContent = "✕";
    var search = dialog.querySelector(".tk-search");
    var listEl = dialog.querySelector(".tk-list");
    var emptyEl = dialog.querySelector(".tk-empty");
    var countEl = dialog.querySelector(".tp-count");
    var doneBtn = dialog.querySelector('[data-act="done"]');
    var body = dialog.querySelector(".tk-body");

    var state = null;   // { items, byId, chosen: Set, show, onDone, done }

    function matches(t, q) {
      if (!q) return true;
      if (t.term.toLowerCase().indexOf(q) >= 0) return true;
      return (t.aliases || []).some(function (a) { return a.toLowerCase().indexOf(q) >= 0; });
    }
    function shown() {
      var q = search.value.trim().toLowerCase();
      return state.items.filter(function (t) {
        return (state.show === "all" || state.chosen.has(t.id)) && matches(t, q);
      });
    }
    function renderCount() {
      var k = state.chosen.size;
      var extra = k >= min && opts.note ? opts.note(k) : "";
      countEl.textContent = plural(k, "term", "terms") + " chosen" +
        (k < min ? ". Choose at least " + min + "." : extra ? ". " + extra : "");
      doneBtn.disabled = k < min;
    }
    function renderList() {
      listEl.innerHTML = "";
      var items = shown();
      var frag = document.createDocumentFragment();
      items.forEach(function (t) {
        var li = el("li");
        var lab = el("label", "tp-check");
        var box = el("input");
        box.type = "checkbox";
        box.checked = state.chosen.has(t.id);
        box.setAttribute("data-id", t.id);
        lab.append(box, el("span", "tp-label", t.term));
        var tag = opts.tag ? opts.tag(t) : null;
        if (tag) {
          var s = el("span", "tk-tag", tag.text);
          if (tag.label) { s.setAttribute("aria-hidden", "true"); lab.appendChild(el("span", "sr-only", ", " + tag.label)); }
          lab.appendChild(s);
        }
        li.appendChild(lab);
        frag.appendChild(li);
      });
      listEl.appendChild(frag);
      emptyEl.hidden = items.length > 0;
      dialog.querySelectorAll("[data-show]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-show") === state.show));
      });
      renderCount();
    }

    function open(o) {
      o = o || {};
      var byId = {};
      var items = (o.items || []).filter(function (t) {
        if (!t || byId[t.id]) return false;
        byId[t.id] = t;
        return true;
      }).sort(function (a, b) { return a.term.localeCompare(b.term); });
      state = {
        items: items, byId: byId, show: "all", onDone: o.onDone, done: false,
        chosen: new Set((o.chosen || []).filter(function (id) { return byId[id]; }))
      };
      dialog.querySelector(".tk-intro").textContent = o.intro || "";
      search.value = "";
      renderList();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      body.scrollTop = 0;
      search.focus();
    }
    function close() {
      if (typeof dialog.close === "function") dialog.close();
      else { dialog.removeAttribute("open"); afterClose(); }
    }
    function afterClose() {
      if (!state || !state.done) return;
      var ids = Array.from(state.chosen).sort();
      var cb = state.onDone;
      state.done = false;
      if (cb) cb(ids);
    }

    dialog.addEventListener("close", afterClose);
    if (UI && UI.pause) UI.pause.watch(dialog);
    search.addEventListener("input", renderList);
    listEl.addEventListener("change", function (e) {
      var box = e.target.closest("input[data-id]");
      if (!box) return;
      if (box.checked) state.chosen.add(box.getAttribute("data-id"));
      else state.chosen.delete(box.getAttribute("data-id"));
      renderCount();
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) { close(); return; }   // the dimmed area cancels
      var b = e.target.closest("button");
      if (!b) return;
      var show = b.getAttribute("data-show"), act = b.getAttribute("data-act");
      if (show) { state.show = show; renderList(); }
      else if (act === "shown") { shown().forEach(function (t) { state.chosen.add(t.id); }); renderList(); }
      else if (act === "clear") { state.chosen.clear(); renderList(); }
      else if (act === "cancel") close();
      else if (act === "done" && state.chosen.size >= min) { state.done = true; close(); }
    });

    return {
      open: open,
      isOpen: function () { return !!dialog.open; }
    };
  }

  return { create: create };
})();
