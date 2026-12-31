/* Shared "Choose terms" dialog: window.APPSYCH_TERM_PICKER
 *
 * Lets a teacher pick a list of terms by hand. On the left, a units sidebar: the course's class
 * units (and, in AP only, a switch to the CED's units), each a collapsible row with a checkbox and
 * its topics beneath, with how many listed terms each holds. On the right, the terms in the checked
 * topics as two columns of checkboxes, with a search box (term names and aliases), a Shown /
 * Chosen switch, "Select shown" and "Clear shown". The head shows the course and a "Show Study
 * Terms only" checkbox. The activity decides which terms are listed (usually every usable
 * term in the course, plus any already chosen) and what the list does; the picker only returns
 * the chosen ids.
 *
 * Load after shared/data/topics.js, shared/ui.js, shared/term-search.js and topic-picker.css (it
 * reuses that dialog's frame and rows: .tp-dialog, .tp-head, .tp-foot, .tp-check, .tp-label,
 * .tp-num, .tp-count):
 *   <link rel="stylesheet" href="../../shared/topic-picker.css">
 *   <link rel="stylesheet" href="../../shared/term-picker.css">
 *   <script src="../../shared/term-search.js" defer></script>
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
 *     items: [{ id, term, aliases }],      // the terms to list (any order; shown by name); ids are
 *                                          // terms.js ids, whose groups and ced place them. With a
 *                                          // definition too, its words aren't taken for misspellings
 *                                          // and with searchNames (terms.js), those find it too
 *     chosen: ["id", …],                   // checked when it opens (ids not in items are ignored)
 *     start: { view: "groups", ids: [group ids] },  // optional: the topics to check at first
 *                                          // ({ view: "ced", ids: [CED codes] } in AP); with none,
 *                                          // the groups of the chosen terms; with no chosen terms,
 *                                          // nothing (the list says to pick a unit)
 *     intro: "Pick the terms for this puzzle…",
 *     onDone: function (ids) {}            // Done only: the chosen ids, sorted
 *   });
 *   termPicker.isOpen()
 *
 * The sidebar only controls what's shown, never what's chosen: unchecking a topic hides its terms
 * and keeps them chosen, and the Chosen view always lists the whole list (search still narrows it).
 * Course: APPSYCH_UI.course (AP on pages without ui.js), shown in the head but not changeable here.
 * Placement: a class-unit topic holds the listed terms in the course whose groups for the course
 *   name it (APPSYCH_TOPICS.groupsOf); a CED topic, those whose ced codes fall under it
 *   (matchesCodes). A listed term that isn't in the course (from a link) is in no topic: it shows
 *   only in Chosen and in search. A term in two checked topics shows once.
 * Study Terms: the checkbox, with ui.js's question mark beside it (what they are), is always
 *   offered, even before any term has unitTest (then it empties the list, which says why). A term passes if it's a Study Term in a checked group
 *   it's in (a "course:group" entry makes it one in that group only); in the CED view, and in a
 *   search of every term, in any of its groups. It narrows the sidebar's counts and the Shown view,
 *   not Chosen.
 * Search: every listed term, whatever the sidebar says; "Search shown only" (off) limits it to the
 *   checked topics. Each view (class or CED units) keeps its own checks while the dialog is open.
 *   When no listed term matches, it shows the closest spellings and says so (term-search.js).
 * Narrow screens (below 700px): the sidebar folds into a "Units" button above the search box,
 *   open at first when nothing is checked.
 * Done closes the dialog and then calls onDone, once focus is back on what opened it, so an
 * activity can ask first (APPSYCH_UI.confirm) and focus returns there. Cancel, Escape, the ✕ and
 * the dimmed area close it without calling onDone. Done with an unchanged list still calls onDone.
 * Saving: none. Address: none (the activity writes the list where it wants it).
 * Pause (pages with ui.js): the open dialog counts in APPSYCH_UI.pause.
 * Checking or unchecking a term doesn't redraw the list, so a term unchecked in the Chosen view
 * stays there until the view, the search, the topics or the list changes. Checking a topic
 * redraws it at once (a direct answer to a tap).
 * Without APPSYCH_TOPICS there is no sidebar: Shown lists every listed term.
 */
window.APPSYCH_TERM_PICKER = (function () {
  "use strict";

  var uid = 0;
  var CHEVRON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
    '<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
    var TOPICS = window.APPSYCH_TOPICS || null;
    var SEARCH = window.APPSYCH_TERM_SEARCH;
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
        '<div class="tk-head-row">' +
          '<p class="tk-course">Course: <strong class="tk-course-name"></strong></p>' +
          '<div class="tk-exam"><label class="tp-check"><input type="checkbox" data-act="exam">' +
            '<span class="tp-label">Show Study Terms only</span></label><span data-ui="exam-help"></span></div>' +
        '</div>' +
      '</div>' +
      '<div class="tk-body">' +
        '<button class="btn ghost tk-side-toggle" type="button" aria-expanded="false" aria-controls="tk-side-' + n + '">' +
          '<span class="tk-side-chev">' + CHEVRON + '</span><span class="tk-side-sum"></span></button>' +
        '<div class="tk-side" id="tk-side-' + n + '">' +
          '<div class="segmented tk-modes" role="group" aria-label="Units">' +
            '<button type="button" data-mode="mine" aria-pressed="true">Class units</button>' +
            '<button type="button" data-mode="ced" aria-pressed="false">CED units</button>' +
          '</div>' +
          '<div class="tk-tree"></div>' +
        '</div>' +
        '<div class="tk-main">' +
          '<label class="sr-only" for="tk-search-' + n + '">Search terms</label>' +
          '<input class="tk-search" id="tk-search-' + n + '" type="search" placeholder="Search terms" autocomplete="off">' +
          '<label class="tp-check tk-scope"><input type="checkbox" data-act="scope">' +
            '<span class="tp-label">Search shown only</span></label>' +
          '<div class="row tk-tools">' +
            '<div class="segmented" role="group" aria-label="Show">' +
              '<button type="button" data-show="shown" aria-pressed="true">Shown</button>' +
              '<button type="button" data-show="chosen" aria-pressed="false">Chosen</button>' +
            '</div>' +
            '<button class="btn ghost" type="button" data-act="shown">Select shown</button>' +
            '<button class="btn ghost" type="button" data-act="clear">Clear shown</button>' +
          '</div>' +
          '<p class="hint tk-summary" aria-live="polite"></p>' +
          '<ul class="tk-list"></ul><p class="tk-empty" hidden></p>' +
        '</div>' +
      '</div>' +
      '<div class="tp-foot">' +
        '<p class="tp-count" aria-live="polite"></p>' +
        '<div class="row">' +
          '<button class="btn ghost" type="button" data-act="cancel">Cancel</button>' +
          '<button class="btn" type="button" data-act="done">Done</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);
    if (UI && UI.refresh) UI.refresh();   // fills the question mark
    var $ = function (sel) { return dialog.querySelector(sel); };
    var closeBtn = $(".tk-title-row .icon-btn");
    closeBtn.innerHTML = UI && UI.icons ? UI.icons.close : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>';
    var search = $(".tk-search");
    var scopeBox = $('[data-act="scope"]');
    var examBox = $('[data-act="exam"]');
    var tree = $(".tk-tree");
    var side = $(".tk-side");
    var sideToggle = $(".tk-side-toggle");
    var listEl = $(".tk-list");
    var emptyEl = $(".tk-empty");
    var summaryEl = $(".tk-summary");
    var countEl = $(".tp-count");
    var chosenBtn = $('[data-show="chosen"]');
    var doneBtn = $('[data-act="done"]');
    var body = $(".tk-body");
    if (!TOPICS) {
      dialog.classList.add("tk-no-side");
      $(".tk-head-row").hidden = true;
    }

    // While open: { items, byId, chosen: Set, show, mode, checks: { mine: Set, ced: Set },
    //   expanded: { mine: Set, ced: Set } (unit indexes), course, units: { mine, ced }, onDone, done }
    var state = null;

    /* ---------- Placement ---------- */
    // The units of one view, with the listed terms each topic holds:
    // [{ title, name, topics: [{ id, title, ids: [term ids] }] }]
    function buildUnits(mode, items, course) {
      if (!TOPICS || (mode === "ced" && course !== "ap")) return [];
      var placed = items.filter(function (t) {
        var src = TOPICS.getTerm(t.id) || t;
        return !src.courses || TOPICS.termInCourse(src, course);
      });
      var src = mode === "ced"
        ? TOPICS.cedUnits.map(function (u) {
            return { title: "Unit " + u.number, name: u.name,
              topics: u.topics.map(function (c) { return { id: c.code, title: c.code + " " + c.name }; }) };
          })
        : TOPICS.unitsFor(course).map(function (u) {
            return { title: "Unit " + u.letter, name: u.name,
              topics: u.groups.map(function (g) { return { id: g.id, title: g.name }; }) };
          });
      src.forEach(function (u) {
        u.topics.forEach(function (tp) {
          tp.ids = placed.filter(function (t) {
            var s = TOPICS.getTerm(t.id) || t;
            return mode === "ced" ? TOPICS.matchesCodes(s, [tp.id]) : TOPICS.inGroups(s, [tp.id], course);
          }).map(function (t) { return t.id; });
        });
      });
      return src;
    }
    function units() { return state.units[state.mode]; }
    function checked() { return state.checks[state.mode]; }
    // Study Terms: groupIds are the checked groups the term is shown under (null: any group)
    function examOk(id, groupIds) {
      if (!state.exam) return true;
      var t = TOPICS && TOPICS.getTerm(id);
      return !!t && TOPICS.isUnitTestTerm(t, state.course, groupIds);
    }
    function topicCount(tp) {
      if (!state.exam) return tp.ids.length;
      var g = state.mode === "mine" ? [tp.id] : null;
      return tp.ids.filter(function (id) { return examOk(id, g); }).length;
    }
    function unitCount(u) {
      var seen = {};
      u.topics.forEach(function (tp) {
        var g = state.mode === "mine" ? [tp.id] : null;
        tp.ids.forEach(function (id) { if (!state.exam || examOk(id, g)) seen[id] = true; });
      });
      return Object.keys(seen).length;
    }
    // Term id -> the checked topics (group ids or CED codes) it's in
    function inChecked() {
      var out = {}, ch = checked();
      units().forEach(function (u) {
        u.topics.forEach(function (tp) {
          if (!ch.has(tp.id)) return;
          tp.ids.forEach(function (id) { (out[id] = out[id] || []).push(tp.id); });
        });
      });
      return out;
    }

    /* ---------- The list ---------- */
    // What the list shows: { items, why, close } (why: the empty message when items is empty;
    // close: items are close spellings of the search, which matches no listed term)
    function view() {
      var q = SEARCH.query(search.value);
      var near = q && !state.items.some(function (t) { return SEARCH.inName(t, q); }) ? SEARCH.close(state.items, search.value) : null;
      var isClose = !!near && !near.spelled;
      var matches = function (t) { return !q || (near ? t.id in near.hits : SEARCH.inName(t, q)); };
      if (state.show === "chosen") {
        var ch = state.items.filter(function (t) { return state.chosen.has(t.id); });
        var hit = ch.filter(matches);
        return { items: hit, close: isClose, why: ch.length ? "No chosen terms match." : "No terms chosen yet." };
      }
      if (!TOPICS) {
        return { items: state.items.filter(matches), close: isClose, why: "No terms match." };
      }
      var everywhere = !!q && !scopeBox.checked;
      var where = inChecked();
      var base = everywhere ? state.items : state.items.filter(function (t) { return where[t.id]; });
      if (!everywhere && !base.length) return { items: [], why: "Pick a unit or topic to list its terms." };
      var hits = base.filter(matches);
      if (!hits.length) return { items: [], why: "No terms match." };
      var groups = function (id) { return everywhere || state.mode === "ced" ? null : where[id]; };
      var out = hits.filter(function (t) { return examOk(t.id, groups(t.id)); });
      if (!out.length) return { items: [], why: "None of these terms are marked as Study Terms yet." };
      return { items: out, close: isClose, why: "" };
    }
    var lastShown = [];
    function renderCount() {
      var k = state.chosen.size;
      var extra = k >= min && opts.note ? opts.note(k) : "";
      countEl.textContent = plural(k, "term", "terms") + " chosen" +
        (k < min ? ". Choose at least " + min + "." : extra ? ". " + extra : "");
      chosenBtn.textContent = "Chosen (" + k + ")";
      doneBtn.disabled = k < min;
    }
    function renderList() {
      listEl.innerHTML = "";
      var v = view();
      lastShown = v.items;
      var frag = document.createDocumentFragment();
      v.items.forEach(function (t) {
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
      emptyEl.textContent = v.why;
      emptyEl.hidden = v.items.length > 0;
      summaryEl.textContent = !v.items.length ? "" : v.close
        ? "No exact matches. " + plural(v.items.length, "close spelling", "close spellings") + " shown"
        : plural(v.items.length, "term", "terms") + " shown";
      dialog.querySelectorAll("[data-show]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-show") === state.show));
      });
      renderCount();
    }

    /* ---------- The sidebar ---------- */
    function sideSummary() {
      var ids = [];
      units().forEach(function (u) { u.topics.forEach(function (tp) { if (checked().has(tp.id)) ids.push(tp); }); });
      var what = !ids.length ? "none checked" : ids.length <= 2
        ? ids.map(function (tp) { return tp.title; }).join(", ") : plural(ids.length, "topic", "topics");
      $(".tk-side-sum").textContent = (state.mode === "ced" ? "CED units: " : "Units: ") + what;
    }
    function checkRow(title, count, cls) {
      var lab = el("label", "tp-check" + (cls ? " " + cls : ""));
      var input = el("input");
      input.type = "checkbox";
      var c = el("span", "tp-num", String(count));
      c.setAttribute("aria-label", plural(count, "term", "terms"));
      lab.append(input, el("span", "tp-label", title), c);
      return { label: lab, input: input };
    }
    function renderTree(focusKey) {
      tree.innerHTML = "";
      dialog.querySelectorAll("[data-mode]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === state.mode));
      });
      var ch = checked(), open = state.expanded[state.mode];
      units().forEach(function (u, ui) {
        var box = el("div", "tk-unit");
        var head = el("div", "tk-unit-head");
        var usable = u.topics.filter(function (tp) { return tp.ids.length > 0; });
        var exp = el("button", "state-layer tk-expand");
        exp.type = "button";
        exp.innerHTML = CHEVRON;
        exp.setAttribute("aria-expanded", String(open.has(ui)));
        exp.setAttribute("aria-label", "Topics in " + u.title + ": " + u.name);
        exp.setAttribute("data-key", "exp-" + ui);
        var row = checkRow(u.title + ": " + u.name, unitCount(u), "tp-unit-check");
        var k = usable.filter(function (tp) { return ch.has(tp.id); }).length;
        row.input.checked = usable.length > 0 && k === usable.length;
        row.input.indeterminate = k > 0 && k < usable.length;
        row.input.disabled = !usable.length;
        if (!usable.length) row.label.classList.add("tp-empty");
        row.input.setAttribute("aria-label", "All topics in " + u.title + ": " + u.name);
        row.input.setAttribute("data-key", "unit-" + ui);
        row.input.addEventListener("change", function () {
          usable.forEach(function (tp) { if (row.input.checked) ch.add(tp.id); else ch.delete(tp.id); });
          if (row.input.checked) open.add(ui);
          update("unit-" + ui);
        });
        exp.addEventListener("click", function () {
          if (open.has(ui)) open.delete(ui); else open.add(ui);
          var on = open.has(ui);
          exp.setAttribute("aria-expanded", String(on));
          wrap.classList.toggle("tk-open", on);
          wrap.inert = !on;
        });
        head.append(exp, row.label);
        box.appendChild(head);
        var wrap = el("div", "tk-topics-wrap" + (open.has(ui) ? " tk-open" : ""));
        wrap.inert = !open.has(ui);
        var ul = el("ul", "tp-topics tk-topics");
        u.topics.forEach(function (tp) {
          var r = checkRow(tp.title, topicCount(tp));
          r.input.checked = ch.has(tp.id);
          r.input.disabled = !tp.ids.length;
          if (!tp.ids.length) r.label.classList.add("tp-empty");
          r.input.setAttribute("data-key", "tp-" + tp.id);
          r.input.addEventListener("change", function () {
            if (r.input.checked) ch.add(tp.id); else ch.delete(tp.id);
            update("tp-" + tp.id);
          });
          var li = el("li");
          li.appendChild(r.label);
          ul.appendChild(li);
        });
        wrap.appendChild(ul);
        box.appendChild(wrap);
        tree.appendChild(box);
      });
      sideSummary();
      if (focusKey) {
        var again = tree.querySelector('[data-key="' + focusKey + '"]');
        if (again) again.focus({ preventScroll: true });
      }
    }
    function update(focusKey) { renderTree(focusKey); renderList(); }
    function setSideOpen(on) {
      sideToggle.setAttribute("aria-expanded", String(on));
      dialog.classList.toggle("tk-side-open", on);
    }

    /* ---------- Opening and closing ---------- */
    function open(o) {
      o = o || {};
      var byId = {};
      var items = (o.items || []).filter(function (t) {
        if (!t || byId[t.id]) return false;
        byId[t.id] = t;
        return true;
      }).sort(function (a, b) { return a.term.localeCompare(b.term); });
      var course = UI && UI.course ? UI.course.get() : (TOPICS ? TOPICS.defaultCourse : "ap");
      state = {
        items: items, byId: byId, show: "shown", mode: "mine", course: course, exam: false,
        onDone: o.onDone, done: false,
        chosen: new Set((o.chosen || []).filter(function (id) { return byId[id]; })),
        checks: { mine: new Set(), ced: new Set() },
        expanded: { mine: new Set(), ced: new Set() },
        units: { mine: buildUnits("mine", items, course), ced: buildUnits("ced", items, course) }
      };
      if (TOPICS) {
        var st = o.start;
        if (st && st.view === "ced" && course === "ap") {
          state.mode = "ced";
          (st.ids || []).forEach(function (id) { state.checks.ced.add(id); });
        } else if (st && st.ids && st.ids.length) {
          st.ids.forEach(function (id) { state.checks.mine.add(id); });
        } else {
          state.chosen.forEach(function (id) {
            var t = TOPICS.getTerm(id);
            if (t && TOPICS.termInCourse(t, course)) {
              TOPICS.groupsOf(t, course).forEach(function (g) { state.checks.mine.add(g); });
            }
          });
        }
        // Keep only topics this course's view has, and open the units that hold a checked one
        ["mine", "ced"].forEach(function (m) {
          var known = {};
          state.units[m].forEach(function (u, ui) {
            u.topics.forEach(function (tp) {
              known[tp.id] = true;
              if (state.checks[m].has(tp.id)) state.expanded[m].add(ui);
            });
          });
          state.checks[m].forEach(function (id) { if (!known[id]) state.checks[m].delete(id); });
        });
        var c = TOPICS.getCourse(course);
        $(".tk-course-name").textContent = c ? c.name : course;
        $(".tk-modes").hidden = course !== "ap";
      }
      examBox.checked = false;
      scopeBox.checked = false;
      dialog.querySelector(".tk-intro").textContent = o.intro || "";
      search.value = "";
      setSideOpen(!checked().size);
      if (TOPICS) renderTree();
      renderList();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      body.scrollTop = 0;
      listEl.scrollTop = 0;
      tree.scrollTop = 0;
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
    scopeBox.addEventListener("change", renderList);
    examBox.addEventListener("change", function () { state.exam = examBox.checked; update(); });
    sideToggle.addEventListener("click", function () {
      setSideOpen(sideToggle.getAttribute("aria-expanded") !== "true");
    });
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
      var show = b.getAttribute("data-show"), act = b.getAttribute("data-act"), mode = b.getAttribute("data-mode");
      if (show) { state.show = show; renderList(); }
      else if (mode) { if (mode !== state.mode) { state.mode = mode; update(); } }
      else if (act === "shown") { lastShown.forEach(function (t) { state.chosen.add(t.id); }); renderList(); }
      else if (act === "clear") { lastShown.forEach(function (t) { state.chosen.delete(t.id); }); renderList(); }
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
