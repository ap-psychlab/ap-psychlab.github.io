/* Finished results: window.APPSYCH_RESULTS
 *
 * Keeps an activity's finished results on this device (bests, counts and past attempts) and
 * draws the "Your results" window that the title bar's results icon opens. Results are not
 * progress: progress is the work in hand (recipe Saving and Resetting); results record runs that
 * reached their end. How to add them to an activity: recipe Finished Results.
 *
 * Load after ui.js (and after theme.css):
 *   <link rel="stylesheet" href="../../shared/results.css">
 *   <script src="../../shared/results.js" defer></script>        after ui.js, before script.js
 * Title bar, first in .tools: <button class="icon-btn" type="button" data-ui="results"></button>
 *   (ui.js gives it the icon and "Your results", and hides it when storage is blocked).
 *
 * Usage:
 *   var results = APPSYCH_RESULTS.create({
 *     id: "lights-off",               optional: defaults to the page's interactives.js entry
 *     name: "Lights Off",             optional: its title (used in the Clear history dialog)
 *     settings: [                     optional: what bests and counts are split by, in row order
 *       { key: "timed.easy", label: "Timed · Easy" }, …
 *     ],
 *     best: {                         optional: one best per setting
 *       label: "Fastest solve",
 *       better: "lower",              "higher" (the default) or "lower"
 *       format: function (value, info) { return "0:42 (18 moves)"; }   optional; default String(value)
 *     },
 *     count: { label: "Solved" },     optional: a count per setting
 *     attempts: {                     optional: past runs, newest first
 *       max: 50,                      optional; 50 at most
 *       columns: [{ label: "Score", value: function (a) { return a.score + " / " + a.total; } }],
 *       review: function (attempt, box) {}   optional: a Review button per row; fill box (an
 *                                     empty <div>) with the attempt's review
 *     },
 *     empty: "Finish a puzzle to see your results here."   shown before anything is saved
 *   });
 *
 *   results.finish({                  call once when a run reaches its end (not when it's quit)
 *     setting: "timed.easy",          one of settings' keys ("" or left out without settings)
 *     value: 42,                      what the best measures (with best)
 *     info: { moves: 18 },            optional: small extras kept with a best, passed to format
 *     hints: true,                    optional: hints were used ("with hints")
 *     attempt: { score: 9, total: 10 } optional (with attempts): the activity's own fields; date
 *                                     (at, ms), course, setting and hints are added here
 *   })
 *   → { recorded, newBest, first, best: { value, info, date, hints }, count: { n, hints }, text }
 *     text is the summary's line, e.g. "Fastest solve (Timed · Easy): 0:40 · New best! ·
 *     Solved (Timed · Easy): 5", or null when nothing could be kept (storage blocked). first is
 *     true for the first best in a setting (newBest stays false then).
 *   results.open()                    opens the window (the results icon calls it)
 *   results.best(setting), results.count(setting), results.attempts()   read what's kept
 *   results.available                 false when storage is blocked
 *
 * Rules (Site plan, Design, Finished results):
 *   - Bests and counts are split by setting but not by course; attempts note the course.
 *   - A best is beaten only by a strictly better value, or an equal one without hints when the
 *     old one used hints. Hints never disqualify a best.
 *   - Nothing is recorded under ?seed= or ?dev (text says so; the window still opens).
 *   - Saved as "appsych.results.<id>" through APPSYCH_UI.store: { version, bests, counts,
 *     attempts }. Parts this file doesn't know (later kinds, e.g. accomplishments) are kept as
 *     they are. A newer version than this file knows is shown as empty and never overwritten
 *     (an old cached page beside a new one); an older one is converted (CONVERT below).
 *   - A full quota drops the oldest attempts (a quarter at a time) and tries again.
 *   - Clear history removes the activity's key after APPSYCH_UI.confirm; progress and
 *     settings are untouched.
 * The window: one shared dialog#appsych-results, built on first open and filled by whichever
 * activity opens it (opened through openModal, so it counts in APPSYCH_UI.pause).
 */
window.APPSYCH_RESULTS = (function () {
  "use strict";

  var UI = window.APPSYCH_UI;
  var VERSION = 1;
  var MAX_ATTEMPTS = 50;
  var TEST_RUN = /[?&](seed|dev)(=|&|$)/.test(location.search);
  // CONVERT[n](data) turns a version n save into version n + 1.
  var CONVERT = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateText(ms) {
    var d = new Date(ms);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function timeText(ms) {
    var d = new Date(ms), h = d.getHours();
    return (h % 12 || 12) + ":" + pad(d.getMinutes()) + (h < 12 ? " AM" : " PM");
  }
  function plain(o) { return o && typeof o === "object" && !Array.isArray(o); }

  /* ---------- The window (one dialog for the page) ---------- */
  var box = null, boxBody = null, boxClear = null, showing = null;
  function buildBox() {
    box = el("dialog", "modal results-modal");
    box.id = "appsych-results";
    box.setAttribute("aria-labelledby", "appsych-results-title");
    var head = el("div", "modal-head");
    var h = el("h2", null, "Your results");
    h.id = "appsych-results-title";
    var x = el("button", "icon-btn");
    x.type = "button";
    x.setAttribute("data-ui", "close");
    x.setAttribute("aria-label", "Close");
    x.title = "Close";
    x.innerHTML = UI.icons.close;
    head.appendChild(h);
    head.appendChild(x);
    var body = el("div", "modal-body");
    boxBody = el("div", "rs-content");
    var note = el("p", "hint rs-device", "Saved only on this device.");
    var actions = el("div", "row modal-actions");
    boxClear = el("button", "btn ghost", "Clear history…");
    boxClear.type = "button";
    boxClear.addEventListener("click", function () { if (showing) showing.askClear(); });
    actions.appendChild(boxClear);
    body.appendChild(boxBody);
    body.appendChild(note);
    body.appendChild(actions);
    box.appendChild(head);
    box.appendChild(body);
    document.body.appendChild(box);
  }

  function create(opts) {
    opts = opts || {};
    var entry = UI.interactive || {};
    var id = opts.id || entry.id || "page";
    var name = opts.name || (opts.id && opts.id !== entry.id ? null : entry.title) || "this activity";
    var key = "results." + id;
    var settings = opts.settings || [];
    var bestOpt = opts.best || null, countOpt = opts.count || null, attOpt = opts.attempts || null;
    var maxAttempts = attOpt ? Math.min(attOpt.max || MAX_ATTEMPTS, MAX_ATTEMPTS) : 0;
    var available = UI.store.available();

    function blank() { return { version: VERSION, bests: {}, counts: {}, attempts: [] }; }
    // Read fresh each time, so another tab's results show too. null: a newer format (hands off).
    function load() {
      var d = UI.store.get(key, null);
      if (!plain(d) || typeof d.version !== "number") return blank();
      if (d.version > VERSION) return null;
      while (d.version < VERSION) {
        if (!CONVERT[d.version]) return blank();
        d = CONVERT[d.version](d);
      }
      if (!plain(d.bests)) d.bests = {};
      if (!plain(d.counts)) d.counts = {};
      if (!Array.isArray(d.attempts)) d.attempts = [];
      return d;
    }
    function save(d) {
      while (!UI.store.set(key, d)) {
        if (!d.attempts.length) return false;
        d.attempts.splice(d.attempts.length - Math.max(1, Math.ceil(d.attempts.length / 4)));
      }
      return true;
    }

    function label(k) {
      for (var i = 0; i < settings.length; i++) if (settings[i].key === k) return settings[i].label;
      return k;
    }
    function fmt(b) { return bestOpt.format ? bestOpt.format(b.value, b.info || {}) : String(b.value); }
    function beats(nw, old) {
      if (!old) return true;
      if (nw.value === old.value) return old.hints && !nw.hints;
      return bestOpt.better === "lower" ? nw.value < old.value : nw.value > old.value;
    }
    function named(base, k) { return base + (k && settings.length ? " (" + label(k) + ")" : ""); }
    function countText(c) { return c.n + (c.hints ? " (" + c.hints + " with hints)" : ""); }

    function finish(r) {
      r = r || {};
      var k = r.setting || "", hints = !!r.hints, now = Date.now();
      var out = { recorded: false, newBest: false, first: false, best: null, count: null, text: null };
      if (!available) return out;
      if (TEST_RUN) { out.text = "Test run: results not saved."; return out; }
      var d = load();
      if (!d) return out;
      var parts = [];
      if (bestOpt && typeof r.value === "number" && isFinite(r.value)) {
        var old = d.bests[k] || null;
        var nw = { value: r.value, date: dateText(now) };
        if (r.info) nw.info = r.info;
        if (hints) nw.hints = true;
        if (beats(nw, old)) {
          d.bests[k] = nw;
          out.newBest = !!old;
          out.first = !old;
        }
        out.best = d.bests[k];
        parts.push(named(bestOpt.label || "Best", k) + ": " + fmt(out.best) +
          (out.best.hints ? " with hints" : "") + (out.newBest ? " · New best!" : ""));
      }
      if (countOpt) {
        var c = d.counts[k] || { n: 0 };
        c.n += 1;
        if (hints) c.hints = (c.hints || 0) + 1;
        d.counts[k] = c;
        out.count = c;
        parts.push(named(countOpt.label || "Finished", k) + ": " + countText(c));
      }
      if (attOpt && r.attempt) {
        var a = {};
        Object.keys(r.attempt).forEach(function (f) { a[f] = r.attempt[f]; });
        a.at = now;
        a.course = UI.course.get();
        if (k) a.setting = k;
        if (hints) a.hints = true;
        d.attempts.unshift(a);
        if (d.attempts.length > maxAttempts) d.attempts.length = maxAttempts;
      }
      out.recorded = save(d);
      if (!out.recorded) return { recorded: false, newBest: false, first: false, best: null, count: null, text: null };
      out.text = parts.length ? parts.join(" · ") : null;
      return out;
    }

    /* ---------- Drawing the window ---------- */
    function orderedKeys(obj) {
      var ks = settings.map(function (s) { return s.key; }).filter(function (k) { return k in obj; });
      Object.keys(obj).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
      return ks;
    }
    var uid = 0;
    function table(title, heads) {
      var sec = el("section", "rs-section");
      var h = el("h3", null, title);
      h.id = "rs-h-" + (++uid);
      var wrap = el("div", "rs-scroll");
      var t = el("table", "rs-table");
      t.setAttribute("aria-labelledby", h.id);
      var tr = el("tr");
      heads.forEach(function (x) { var th = el("th", null, x); th.scope = "col"; tr.appendChild(th); });
      var thead = el("thead"); thead.appendChild(tr); t.appendChild(thead);
      var tbody = el("tbody"); t.appendChild(tbody);
      wrap.appendChild(t);
      sec.appendChild(h);
      sec.appendChild(wrap);
      return { sec: sec, body: tbody };
    }
    function row(tbody, cells) {
      var tr = el("tr");
      cells.forEach(function (c) {
        var td = el("td");
        if (c && c.nodeType) td.appendChild(c); else td.textContent = c == null ? "" : String(c);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
    function withHints(text, hinted) {
      var s = el("span", null, text);
      if (hinted) s.appendChild(el("span", "rs-hints", " with hints"));
      return s;
    }
    function showReview(a) {
      boxBody.textContent = "";
      var back = el("button", "btn ghost rs-back", "Back to results");
      back.type = "button";
      back.addEventListener("click", function () { render(); focusFirst(); });
      var h = el("h3", null, "Attempt from " + dateText(a.at) + ", " + timeText(a.at));
      var rv = el("div", "rs-review");
      boxBody.appendChild(back);
      boxBody.appendChild(h);
      boxBody.appendChild(rv);
      boxClear.hidden = true;
      attOpt.review(a, rv);
      back.focus();
    }
    function focusFirst() {
      var f = boxBody.querySelector("button");
      if (f) f.focus(); else box.querySelector("[data-ui=close]").focus();
    }
    function render() {
      showing = api;
      boxBody.textContent = "";
      var d = load() || blank();
      var multi = settings.length > 0;
      var any = false;
      if (bestOpt && Object.keys(d.bests).length) {
        any = true;
        var tb = table(bestOpt.label || "Best", (multi ? ["Setting"] : []).concat(["Best", "Date"]));
        orderedKeys(d.bests).forEach(function (k) {
          var b = d.bests[k];
          row(tb.body, (multi ? [label(k)] : []).concat([withHints(fmt(b), b.hints), b.date]));
        });
        boxBody.appendChild(tb.sec);
      }
      if (countOpt && Object.keys(d.counts).length) {
        any = true;
        var tc = table(countOpt.label || "Finished", multi ? ["Setting", "Count"] : ["Count"]);
        orderedKeys(d.counts).forEach(function (k) {
          var c = d.counts[k];
          row(tc.body, (multi ? [label(k)] : []).concat([countText(c)]));
        });
        boxBody.appendChild(tc.sec);
      }
      if (attOpt && d.attempts.length) {
        any = true;
        var cols = attOpt.columns || [];
        var heads = ["Date"].concat(multi ? ["Setting"] : [], cols.map(function (c) { return c.label; }));
        if (attOpt.review) heads.push("Review");
        var ta = table("Past attempts", heads);
        d.attempts.forEach(function (a) {
          var cells = [dateText(a.at) + " " + timeText(a.at)];
          if (multi) cells.push(a.setting ? label(a.setting) : "");
          cols.forEach(function (c) { cells.push(String(c.value(a))); });
          // "with hints" goes after the attempt's last field
          if (a.hints) cells[cells.length - 1] = withHints(String(cells[cells.length - 1]), true);
          if (attOpt.review) {
            var b = el("button", "btn ghost rs-open", "Review");
            b.type = "button";
            b.setAttribute("aria-label", "Review the attempt from " + dateText(a.at) + ", " + timeText(a.at));
            b.addEventListener("click", function () { showReview(a); });
            cells.push(b);
          }
          row(ta.body, cells);
        });
        boxBody.appendChild(ta.sec);
      }
      if (!any) boxBody.appendChild(el("p", "rs-empty", opts.empty || "Finish a run to see your results here."));
      boxClear.hidden = !any;
    }
    function open() {
      if (!box) buildBox();
      render();
      if (!box.open) UI.openModal("appsych-results");
    }
    function askClear() {
      UI.confirm({
        title: "Clear your history?",
        text: "This removes your best scores and past attempts for " + name + " on this device.",
        ok: "Clear history",
        cancel: "Keep history",
        onAnswer: function (yes) {
          if (!yes) return;
          UI.store.remove(key);
          if (box && box.open && showing === api) { render(); focusFirst(); }
          UI.announce("History cleared.");
        }
      });
    }

    var api = {
      id: id,
      available: available,
      finish: finish,
      open: open,
      askClear: askClear,
      best: function (k) { var d = load(); return d && d.bests[k || ""] || null; },
      count: function (k) { var d = load(); return d && d.counts[k || ""] || null; },
      attempts: function () { var d = load(); return d ? d.attempts.slice() : []; }
    };

    // The results icon: one marked data-results="<id>", or the one in this activity's title bar
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui="results"]'), function (b) {
      if (b.dataset.resultsWired) return;
      var bar = b.closest("[data-interactive]");
      var forId = b.getAttribute("data-results") || (bar && bar.getAttribute("data-interactive")) || id;
      if (forId !== id) return;
      b.dataset.resultsWired = "1";
      b.addEventListener("click", open);
    });
    return api;
  }

  return { create: create };
})();
