// Classroom Quiz Board — a team review activity run from one computer
// Questions and terms: ../../shared/data/ through APPSYCH_TOPICS (skips omitted); the shared topic
// picker (../../shared/topic-picker.js) keeps only the chosen course's and calls updateSetup when the
// topics or the course change. Columns follow the course's units (APPSYCH_TOPICS.unitsFor). Title bar,
// ⓘ, sound (the site-wide saved setting) and full screen (whole page, for the projector) come from
// ../../shared/ui.js. The question view is this page's own <dialog>.
// URL options: ?tiles=terms or ?tiles=questions (what's on the board; without it, both), and the topic
// picker's ?groups=research-methods,ethics (class topic groups), ?ced=2.3,2.4 (CED topics, AP only)
// and ?all (Unit Exam Terms Only unchecked). ?dev only affects the site bar's course menu.
// Test option: ?seed=<number> deals the same boards every time (never written to the address).
//
// Board rules: columns are topic groups with at least MIN_ITEMS terms or questions (up to MAX_COLS,
// chosen at random). An item in several groups is dealt to one column only. Rows are 100–500 points.
// With both kinds, two or three of a column's tiles are questions and the rest terms; a topic short
// of one kind gets more of the other. Questions go where their difficulty (1–5) fits best. A term
// shows its clue and an example at 100–300 and only its clue at 400–500; one whose example names it
// goes to the 400–500 rows, or shows only its clue. A term that answers a question on the board isn't
// dealt. Columns with fewer than five items leave blank cells.
//
// Saved on the device (APPSYCH_UI.store): "quiz-board.game", the game in progress, after every change to
// it (it reopens whatever the course and topics are now, and New setup clears it); "quiz-board.setup",
// the team names and the options that don't change what's dealt; "quiz-board.muted", the title bar's
// Settings, Muted board colors (style.css has both sets).
(function () {
  "use strict";

  const TOPICS = window.APPSYCH_TOPICS;
  const UI = window.APPSYCH_UI;
  const QUESTIONS = TOPICS ? TOPICS.questions() : [];
  const TERMS = TOPICS ? TOPICS.terms().filter((t) => t.clue) : [];
  const isQ = (x) => Array.isArray(x.choiceRefs);   // a question, not a term
  const PICKER = window.APPSYCH_TOPIC_PICKER;
  const MAX_COLS = 6, ROWS = 5, MIN_ITEMS = 3, EASY_ROWS = 3, MAX_TEAMS = 12, STEP = 100;
  const LETTERS = ["A", "B", "C", "D"];

  // ---------- Helpers ----------
  // Dealing draws from Math.random, or from a seeded stream with ?seed=
  const rnd = (function () {
    const m = /[?&]seed=(\d+)/.exec(location.search);
    if (!m) return Math.random;
    let a = Number(m[1]) >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  const $ = (id) => document.getElementById(id);
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
  const fmt = (n) => (n < 0 ? "−" : "") + Math.abs(n);   // true minus sign
  function say(msg) { if (UI) UI.announce(msg); }
  function badge(i) {
    const b = el("span", "tb" + (i >= 6 ? " sq" : ""), String(i + 1));
    b.setAttribute("aria-hidden", "true");
    return b;
  }

  if (!TOPICS || !PICKER || !QUESTIONS.length || !TERMS.length) {
    const note = $("setupNote");
    note.textContent = "The terms and questions didn't load. Check that shared/data/terms.js, questions.js and topics.js, and shared/topic-picker.js exist.";
    note.classList.add("warn");
    $("startBtn").disabled = true;
    $("topicsBtn").disabled = true;
    return;
  }

  // ---------- Sound (Web Audio; the site-wide setting; playable() waits for the first click) ----------
  let actx = null;
  const SOUNDS = {
    open: [[523, 0, .09]],
    reveal: [[392, 0, .1], [587, .1, .18]],
    right: [[523, 0, .1], [659, .1, .1], [784, .2, .22]],
    wrong: [[196, 0, .16, "sawtooth"], [147, .16, .26, "sawtooth"]],
    time: [[440, 0, .16], [440, .24, .16], [330, .48, .3]],
    end: [[392, 0, .12], [523, .12, .12], [659, .24, .12], [784, .36, .3]]
  };
  function sfx(name) {
    if (!UI || !UI.sound.playable()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === "suspended") actx.resume();
      SOUNDS[name].forEach((n) => {
        const o = actx.createOscillator(), g = actx.createGain();
        const t = actx.currentTime + n[1];
        o.type = n[3] || "triangle";
        o.frequency.value = n[0];
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(n[3] ? .08 : .16, t + .02);
        g.gain.exponentialRampToValueAtTime(.0001, t + n[2]);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + n[2] + .02);
      });
    } catch (err) { /* sound is optional */ }
  }
  if (UI) UI.sound.onChange((on) => { if (on) sfx("open"); });

  // ---------- Full screen ----------
  // Browsers leave full screen on Escape, which would drop the projector out of full screen every
  // time a question is closed with Esc. Where the browser allows it (Chrome, Edge, Chromebooks),
  // keep Escape for the page while in full screen; holding Esc, or the title-bar button, leaves.
  if (UI && navigator.keyboard && navigator.keyboard.lock) {
    UI.fullscreen.onChange((el) => {
      try {
        if (el) navigator.keyboard.lock(["Escape"]).catch(() => {});
        else navigator.keyboard.unlock();
      } catch (err) { /* not supported here */ }
    });
  }

  // ---------- Settings ----------
  // Muted board colors: the second set of column colors (style.css)
  function showMuted(on) {
    if (on) document.documentElement.setAttribute("data-board", "muted");
    else document.documentElement.removeAttribute("data-board");
  }
  $("mutedBox").checked = !!(UI && UI.store.get("quiz-board.muted", false));
  showMuted($("mutedBox").checked);
  $("mutedBox").addEventListener("change", () => {
    showMuted($("mutedBox").checked);
    if (UI) UI.store.set("quiz-board.muted", $("mutedBox").checked);
  });

  // ---------- Terms ----------
  // Does the term's example give it away: its name, an alias, or a root of a word in them?
  const SMALL = new Set("a i an the of and or in to vs for with from on by at as is it be not no non".split(" "));
  function namedInExample(t) {
    const text = (t.examples[0] || "").toLowerCase();
    return !text || [t.term].concat(t.aliases || []).some((name) =>
      name.toLowerCase().replace(/[’']s\b/g, "").split(/[^a-zà-ÿ0-9]+/).some((w) => {
        if (!w || SMALL.has(w)) return false;
        const root = w.length < 4 ? w + "\\b" : /ing$/.test(w) && w.length > 6 ? w.slice(0, -3).slice(0, 5) : w.slice(0, w.length > 6 ? 5 : 4);
        return new RegExp("(^|[^a-zà-ÿ])" + root).test(text);
      }));
  }
  function termHint(t) {
    const n = t.term.split(/\s+/).length;
    return plural(n, "word", "words") + (n > 1 ? ". The first starts with " : ", starting with ") + t.term.replace(/^[^A-Za-z0-9]+/, "")[0].toUpperCase() + ".";
  }

  // ---------- Building a board ----------
  // kinds: "both", "terms" or "questions". Returns { course, exam, cols: [{ id, name, cells: [tile|null
  // x ROWS] }], tiles, eligible, skipped }; tile = { kind: "q"|"t", item, points, col, row, cat, used,
  // winners (team indexes), btn, order (a question's choices, shuffled), example (a term's, shown with its clue) }
  function buildBoard(pool, topics, seen, kinds) {
    if (kinds !== "both") pool = pool.filter((x) => isQ(x) === (kinds === "questions"));
    // Class topics: an item counts only for its groups that are also checked. CED topics
    // (no groups to check): it counts for each of its groups in the course, but a group is a
    // column only if some chosen item is in that group alone, so a question that is also
    // tagged elsewhere (e.g. a perspective also under disorders) doesn't add that other column.
    const checked = topics && topics.view === "groups" ? new Set(topics.ids) : null;
    const ced = topics && topics.view === "ced";
    const groups = [];
    let skipped = 0;
    const course = UI ? UI.course.get() : TOPICS.defaultCourse;
    const byGroup = new Map();
    pool.forEach((x) => {
      const gs = TOPICS.groupsOf(x, course);
      gs.forEach((g) => {
        if (!byGroup.has(g)) byGroup.set(g, { items: [], alone: false });
        byGroup.get(g).items.push(x);
        if (gs.length === 1) byGroup.get(g).alone = true;
      });
    });
    const done = new Set();
    TOPICS.unitsFor(course).forEach((u) => u.groups.forEach((g) => {
      if (done.has(g.id)) return;
      done.add(g.id);
      if (checked && !checked.has(g.id)) return;
      const has = byGroup.get(g.id);
      if (!has || (ced && !has.alone)) return;
      if (has.items.length >= MIN_ITEMS) groups.push({ g: g, order: groups.length, items: has.items, qs: [], ts: [] });
      else skipped++;
    }));

    // Deal each item to one column: the eligible column that has the fewest of its kind so far
    function deal(cols) {
      cols.forEach((c) => { c.qs = []; c.ts = []; });
      const owners = new Map();
      cols.forEach((c) => c.items.forEach((x) => { if (!owners.has(x)) owners.set(x, []); owners.get(x).push(c); }));
      shuffle(Array.from(owners)).sort((a, b) => a[1].length - b[1].length).forEach((e) => {
        const own = isQ(e[0]) ? "qs" : "ts";
        let best = e[1][0];
        e[1].forEach((c) => { if (c[own].length < best[own].length) best = c; });
        best[own].push(e[0]);
      });
    }
    const size = (c) => c.qs.length + c.ts.length;
    const spare = shuffle(groups);
    const chosen = spare.splice(0, MAX_COLS);
    for (;;) {
      deal(chosen);
      const thin = chosen.filter((c) => size(c) < MIN_ITEMS).sort((a, b) => size(a) - size(b))[0];
      if (!thin) break;
      chosen.splice(chosen.indexOf(thin), 1);          // sharing left it too short; try another topic
      if (spare.length) chosen.push(spare.shift());
    }
    chosen.sort((a, b) => a.order - b.order);

    // Questions first: a different difficulty each if possible, new questions before repeats
    const fresh = (list) => shuffle(list).sort((a, b) => (seen.has(a.id) ? 1 : 0) - (seen.has(b.id) ? 1 : 0));
    function addQuestion(c) {
      const cost = (q) => (c.picked.some((p) => p.difficulty === q.difficulty) ? 2 : 0) + (seen.has(q.id) ? 1 : 0);
      let best = 0;
      c.left.forEach((q, i) => { if (cost(q) < cost(c.left[best])) best = i; });
      c.picked.push(c.left.splice(best, 1)[0]);
    }
    chosen.forEach((c) => {
      c.left = fresh(c.qs);
      c.picked = [];
      const n = kinds === "both" ? 2 + Math.floor(rnd() * 2) : ROWS;
      while (c.picked.length < n && c.left.length) addQuestion(c);
    });
    // Then terms, except the ones that answer a question on the board; a column still short of five
    // takes more questions
    const answers = new Set();
    const note = (q) => { answers.add(q.term); answers.add(TOPICS.answerTerm(q)); };
    chosen.forEach((c) => c.picked.forEach(note));
    const free = (c) => c.ts.filter((t) => !answers.has(t.id));
    for (let again = true; again;) {
      again = false;
      chosen.forEach((c) => {
        if (c.left.length && c.picked.length + free(c).length < ROWS && c.picked.length < ROWS) {
          addQuestion(c);
          note(c.picked[c.picked.length - 1]);
          again = true;
        }
      });
    }

    const tiles = [];
    const cols = chosen.map((c, ci) => {
      const cells = new Array(ROWS).fill(null);
      const put = (row, t) => {
        cells[row] = Object.assign(t, { points: (row + 1) * STEP, col: ci, row: row, cat: c.g.name, used: false, winners: [], btn: null });
      };
      // Questions, easy to hard, each as close to the row of its difficulty as the column allows
      const picked = c.picked.sort((a, b) => (a.difficulty || 3) - (b.difficulty || 3));
      let rows = [], bestCost = Infinity;
      for (let mask = 0; mask < (1 << ROWS); mask++) {
        const rs = [];
        for (let i = 0; i < ROWS; i++) if (mask & (1 << i)) rs.push(i);
        if (rs.length !== picked.length) continue;
        const cost = rs.reduce((sum, row, i) => sum + Math.abs((picked[i].difficulty || 3) - (row + 1)), 0);
        if (cost < bestCost) { bestCost = cost; rows = rs; }
      }
      picked.forEach((q, i) => put(rows[i], questionTile(q)));
      // Terms in the other rows; those whose example names them last, where only the clue shows
      const open = cells.map((x, i) => i).filter((i) => !cells[i]);
      const rest = fresh(free(c));
      const terms = rest.splice(0, open.length).map((t) => ({ t: t, named: namedInExample(t) }))
        .sort((a, b) => (a.named ? 1 : 0) - (b.named ? 1 : 0));
      terms.forEach((x, i) => {
        if (x.named && open[i] < EASY_ROWS) {
          const j = rest.findIndex((t) => !namedInExample(t) && seen.has(t.id) === seen.has(x.t.id));
          if (j >= 0) { x.t = rest[j]; x.named = false; rest.splice(j, 1); }
        }
        put(open[i], termTile(x.t, open[i]));
      });
      cells.forEach((t) => { if (t) tiles.push(t); });
      return { id: c.g.id, name: c.g.name, cells: cells };
    });
    return { course: course, exam: picker.unitExam(), cols: cols, tiles: tiles, eligible: groups.length, skipped: skipped };
  }
  function questionTile(q) {
    const order = [0, 1, 2, 3];
    return { kind: "q", item: q, order: q.shuffle === false ? order : shuffle(order) };
  }
  function termTile(t, row) {
    return { kind: "t", item: t, example: row < EASY_ROWS && !namedInExample(t) };
  }

  // ---------- Setup ----------
  const names = [];
  for (let i = 0; i < MAX_TEAMS; i++) names.push("");
  let teamCount = 4;
  let who = "one", pickRule = "last";   // who answers; who picks next: "last" (to score), "turns" or "none"
  let seconds = 0;               // the timer for each tile; 0: off
  let pending = null;            // the board Start game will use
  const seen = new Set();        // ids of questions and terms already dealt this session
  const KINDS = ["terms", "questions", "both"];
  let kinds = (function () {     // what's on the board
    const m = /[?&]tiles=([a-z]+)/.exec(location.search);
    return m && KINDS.includes(m[1]) ? m[1] : "both";
  })();
  const courseName = (id) => (TOPICS.getCourse(id) || { name: id }).name;

  const picker = PICKER.create({
    items: QUESTIONS.concat(TERMS),
    noun: ["term or question", "terms and questions"],
    openButton: $("topicsBtn"),
    intro: "Each topic with at least " + MIN_ITEMS + " terms or questions can become a column of the board.",
    onChange: updateSetup
  });
  const newBoard = () => buildBoard(picker.pool(), picker.topics(), seen, kinds);
  // "16 terms and 14 questions", leaving out a kind there is none of
  function mix(terms, questions) {
    return [terms ? plural(terms, "term", "terms") : "", questions ? plural(questions, "question", "questions") : ""].filter(Boolean).join(" and ") || "nothing";
  }

  // A .segmented strip: its buttons' data-v values; pick(v) runs on a press
  function press(id, v) { $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false")); }
  function segmented(id, pick) {
    $(id).addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) pick(b.dataset.v); });
  }
  segmented("kindSeg", (v) => {
    if (v === kinds) return;
    kinds = v;
    const params = location.search.replace(/^\?/, "").split("&").filter((p) => p && !/^tiles(=|$)/.test(p));
    if (kinds !== "both") params.push("tiles=" + kinds);
    try {
      history.replaceState(null, "", location.pathname + (params.length ? "?" + params.join("&") : "") + location.hash);
    } catch (err) { /* some browsers block this on file:// pages */ }
    updateSetup();
  });
  segmented("whoSeg", (v) => {
    if (v === who) return;
    who = v;
    if (who === "every" && pickRule === "last") pickRule = "turns";   // several teams can score, so none is the last
    renderRules();
  });
  segmented("timeSeg", (v) => { seconds = Number(v); renderRules(); });
  segmented("pickSeg", (v) => { pickRule = v; renderRules(); });
  function renderRules() {
    press("whoSeg", who);
    press("pickSeg", pickRule);
    press("timeSeg", String(seconds));
    $("pickSeg").querySelector('[data-v="last"]').disabled = who === "every";
    $("pickField").hidden = teamCount < 2;
    $("whoNote").textContent = who === "every"
      ? "All teams answer each one, on whiteboards for example. Every team that is right scores."
      : "The team that picked answers. If it misses, another team can try.";
  }
  segmented("courseSeg", (v) => { if (UI) UI.course.set(v); });   // the picker then runs updateSetup
  $("examBox").addEventListener("change", () => picker.setExam($("examBox").checked));


  function renderNames() {
    $("teamCount").textContent = plural(teamCount, "team", "teams");
    $("lessBtn").disabled = teamCount <= 1;
    $("moreBtn").disabled = teamCount >= MAX_TEAMS;
    renderRules();
    const list = $("names");
    list.innerHTML = "";
    for (let i = 0; i < teamCount; i++) {
      const li = el("li");
      li.appendChild(badge(i));
      const input = el("input");
      input.type = "text";
      input.maxLength = 20;
      input.value = names[i];
      input.placeholder = "Team " + (i + 1);
      input.setAttribute("aria-label", "Name of team " + (i + 1));
      input.addEventListener("input", () => { names[i] = input.value; });
      li.appendChild(input);
      list.appendChild(li);
    }
  }
  $("lessBtn").addEventListener("click", () => { if (teamCount > 1) { teamCount--; renderNames(); } });
  $("moreBtn").addEventListener("click", () => { if (teamCount < MAX_TEAMS) { teamCount++; renderNames(); } });

  // The parts of the setup that follow the course and the topics
  function renderChoices() {
    const id = UI ? UI.course.get() : TOPICS.defaultCourse, name = courseName(id);
    const offered = UI ? UI.course.offered() : [];
    const seg = $("courseSeg");
    seg.hidden = offered.length < 2;
    $("courseName").hidden = offered.length > 1;
    $("courseName").textContent = name;
    if (seg.children.length !== offered.length) {
      seg.innerHTML = "";
      offered.forEach((c) => { const b = el("button", null, c.name); b.type = "button"; b.dataset.v = c.id; seg.appendChild(b); });
    }
    press("courseSeg", id);
    press("kindSeg", kinds);
    $("choicesOpt").hidden = kinds === "terms";
    $("startBtn").textContent = "Start " + name + " game";

    const pool = picker.pool(), qs = pool.filter(isQ).length;
    $("topicSummary").textContent = picker.label() + " · " + mix(kinds === "questions" ? 0 : pool.length - qs, kinds === "terms" ? 0 : qs);
    const exam = picker.exam();
    $("examBox").checked = exam.on && exam.available;
    $("examBox").disabled = !exam.available;
    const why = !exam.available ? "No Unit Exam Terms are marked for " + name + " yet, so everything in the chosen topics is used."
      : exam.on && !exam.used ? "The chosen topics have no Unit Exam Terms, so everything in them is used." : "";
    $("examNote").textContent = why;
    $("examNote").hidden = !why;
  }

  function updateSetup() {
    renderChoices();
    pending = newBoard();
    const note = $("setupNote");
    const n = pending.cols.length;
    const what = kinds === "both" ? "terms or questions" : kinds;
    let text;
    if (n < 2) {
      text = "A board needs at least 2 topics with " + MIN_ITEMS + " or more " + what + " each. " +
        (pending.eligible === 1 ? "Only 1 of the chosen topics has enough" : "None of the chosen topics have enough") +
        ". Choose more topics" + (kinds === "questions" ? " or add terms" : "") + ".";
    } else {
      const qs = pending.tiles.filter((t) => t.kind === "q").length;
      text = "Board: " + n + " topics with " + mix(pending.tiles.length - qs, qs) + ".";
      if (pending.eligible > n) text += " " + n + " of " + pending.eligible + " topics were chosen at random.";
      if (pending.skipped) text += " " + plural(pending.skipped, "topic", "topics") + " with fewer than " + MIN_ITEMS + " " + what + " " + (pending.skipped === 1 ? "was" : "were") + " left out.";
    }
    note.textContent = text;
    note.classList.toggle("warn", n < 2);
    $("startBtn").disabled = n < 2;
  }

  // ---------- Game state ----------
  // G = { teams: [{ name, score }], opts, board, history, pick }
  // opts = { penalty, choices, every (every team answers), pick: "last" | "turns" | "none",
  //          timer: seconds, 0 for none }
  // history entry = { tile, deltas: [{ team, pts }], prevPick }; a ±100 correction has no tile
  let G = null;
  // The open tile: { tile, revealed, hint, choices, marks: Map (team → "right" or "wrong"), fb: Set,
  // review (opened from the standings: nothing to score) }. A mark changes the team's score at once.
  let V = null;
  let focusPos = { col: 0, row: 0 };

  function show(name) {
    ["setup", "game", "final"].forEach((id) => { $(id).hidden = id !== name; });
    $("pageHint").hidden = name !== "setup";
  }

  $("startBtn").addEventListener("click", () => {
    if (!pending || pending.cols.length < 2) return;
    const teams = [];
    for (let i = 0; i < teamCount; i++) teams.push({ name: names[i].trim() || "Team " + (i + 1), score: 0 });
    G = { teams: teams, board: null, history: [], pick: 0,
      opts: { penalty: $("optPenalty").checked, choices: $("optChoices").checked, every: who === "every", pick: teamCount > 1 ? pickRule : "none", timer: seconds } };
    dealBoard(pending);
    pending = null;
  });

  function dealBoard(board) {
    G.board = board;
    G.history = [];
    G.pick = 0;
    G.teams.forEach((t) => { t.score = 0; });
    board.tiles.forEach((t) => seen.add(t.item.id));
    drawGame();
    (G.board.tiles.find((t) => t.col === 0) || G.board.tiles[0]).btn.focus({ preventScroll: true });
    saveGame();
  }
  // Puts G on the page
  function drawGame() {
    const board = G.board;
    show("game");
    $("gameCourse").textContent = courseName(board.course);
    $("gameExam").textContent = board.exam ? " · Unit Exam Terms Only" : "";
    renderKeys();
    renderBoard();
    renderScores();
    updateTools();
    setFocusTile(board.tiles.find((t) => !t.used) || board.tiles[0], false);
  }

  // ---------- Scoreboard ----------
  function renderScores() {
    const list = $("scores");
    list.innerHTML = "";
    list.classList.toggle("no-pick", G.opts.pick === "none");
    G.teams.forEach((t, i) => {
      const hasPick = G.opts.pick !== "none" && G.pick === i;
      const li = el("li", "team" + (hasPick ? " has-pick" : ""));
      li.appendChild(badge(i));
      li.appendChild(el("span", "tname", t.name));
      const score = el("strong", null, fmt(t.score));
      score.setAttribute("aria-label", t.score + " points");
      li.appendChild(score);
      const pick = el("span", "pick", " Picks next");
      const tri = el("span", "glyph");   // a pointer, drawn (the fonts have no such symbol)
      tri.setAttribute("aria-hidden", "true");
      tri.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 4.5 19.5 12 7 19.5z"/></svg>';
      pick.prepend(tri);
      if (!hasPick) pick.setAttribute("aria-hidden", "true");
      li.appendChild(pick);
      const adj = el("div", "adj");
      [-STEP, STEP].forEach((d) => {
        const b = el("button", null, (d < 0 ? "−" : "+") + STEP);
        b.type = "button";
        b.setAttribute("aria-label", (d < 0 ? "Take " + STEP + " from " : "Give " + STEP + " to ") + t.name);
        b.addEventListener("click", () => {
          t.score += d;
          G.history.push({ tile: null, deltas: [{ team: i, pts: d }], prevPick: G.pick });
          renderScores();
          updateTools();
          saveGame();
          const again = $("scores").children[i].querySelectorAll(".adj button")[d < 0 ? 0 : 1];
          again.focus({ preventScroll: true });
          say(t.name + ": " + t.score + " points");
        });
        adj.appendChild(b);
      });
      li.appendChild(adj);
      list.appendChild(li);
    });
  }

  function renderKeys() {
    const o = G.opts;
    $("keysHint").textContent = "Arrow keys move between tiles and Enter opens one. In a tile: H shows the hint, R reveals the answer, " +
      (o.every ? "a team’s number marks it right" : "a team’s number gives it the points") +
      (o.penalty ? " (with Shift, wrong)" : "") + ", " + (o.every ? "D is done" : "N is no one") + (o.timer ? ", T starts and pauses the timer" : "") + ", and Esc closes.";
  }
  function updateTools() {
    $("reshuffleBtn").disabled = G.history.length > 0 || G.board.tiles.some((t) => t.used);
    $("undoBtn").disabled = !G.history.length;
  }

  // ---------- Board ----------
  const KIND = { t: "Term", q: "Question" };
  const KIND_ICON = {
    t: '<svg viewBox="0 0 24 24"><path d="M3.5 3.5h8l9 9-8 8-9-9z"/><path d="M8 8v.01"/></svg>',
    q: '<svg viewBox="0 0 24 24"><path d="M7.5 8.5a4.5 4.5 0 1 1 7 3.7c-1.6 1.1-2.5 1.900-2.5 3.8"/><path d="M12 20.5v.01"/></svg>'
  };
  function kindTag(t, cls) {
    const tag = el("span", cls, KIND[t.kind]), icon = el("span", "glyph");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = KIND_ICON[t.kind];
    tag.prepend(icon);
    return tag;
  }
  function tileLabel(t) {
    if (!t.used) return t.cat + ", " + t.points + " points, " + KIND[t.kind].toLowerCase();
    return t.cat + ", " + t.points + " points, used, " + (t.winners.length ? t.winners.map((i) => G.teams[i].name).join(", ") + " scored" : "no one scored");
  }
  function paintTile(t) {
    const b = t.btn;
    b.innerHTML = "";
    b.classList.toggle("used", t.used);
    if (t.used) {
      b.setAttribute("aria-disabled", "true");
      b.appendChild(el("span", "tused", "Used"));
      const n = t.winners.length;
      const by = el("span", "twho", !n ? "No one" : " " + (n === 1 ? G.teams[t.winners[0]].name : n + " teams"));
      if (n) by.prepend(UI.glyph("check"));
      b.appendChild(by);
    } else {
      b.removeAttribute("aria-disabled");
      b.appendChild(el("span", "tpts", String(t.points)));
      b.appendChild(kindTag(t, "tkind"));
    }
    b.setAttribute("aria-label", tileLabel(t));
  }
  function renderBoard() {
    const board = $("board");
    board.innerHTML = "";
    board.style.setProperty("--cols", G.board.cols.length);
    const head = el("div");
    head.setAttribute("role", "row");
    G.board.cols.forEach((c) => {
      const h = el("div", "cat", c.name);
      h.setAttribute("role", "columnheader");
      head.appendChild(h);
    });
    board.appendChild(head);
    for (let r = 0; r < ROWS; r++) {
      const row = el("div");
      row.setAttribute("role", "row");
      G.board.cols.forEach((c) => {
        const t = c.cells[r];
        const cell = el("div", "cell" + (t ? "" : " none"));
        cell.setAttribute("role", "gridcell");
        if (t) {
          const b = el("button", "tile");
          b.type = "button";
          b.tabIndex = -1;
          t.btn = b;
          paintTile(t);
          b.addEventListener("click", () => { setFocusTile(t, false); openTile(t); });
          b.addEventListener("focus", () => setFocusTile(t, false));
          cell.appendChild(b);
        }
        row.appendChild(cell);
      });
      board.appendChild(row);
    }
  }
  function setFocusTile(t, focus) {
    G.board.tiles.forEach((x) => { x.btn.tabIndex = x === t ? 0 : -1; });
    focusPos = { col: t.col, row: t.row };
    if (focus) t.btn.focus({ preventScroll: true });
  }

  // Arrow keys: next tile in that direction, skipping blank cells
  $("board").addEventListener("keydown", (e) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!move || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const cols = G.board.cols;
    let c = focusPos.col + move[0], r = focusPos.row + move[1], target = null;
    if (move[1]) {
      for (; r >= 0 && r < ROWS && !target; r += move[1]) target = cols[c].cells[r];
    } else if (c >= 0 && c < cols.length) {
      // Same row if that column has it, otherwise the nearest row
      for (let d = 0; d < ROWS && !target; d++) target = cols[c].cells[focusPos.row - d] || cols[c].cells[focusPos.row + d];
    }
    if (target) setFocusTile(target, true);
  });

  $("reshuffleBtn").addEventListener("click", () => {
    const b = newBoard();
    if (b.cols.length < 2) return;
    dealBoard(b);
    say("New board dealt.");
  });

  // ---------- Question view ----------
  // The heading and the buttons stay put; only #qBody scrolls. It takes the focus when a tile opens
  // and after the reveal, so the arrow keys scroll it and a second or held Enter presses nothing.
  const dlg = $("qDialog"), qBody = $("qBody");
  function openTile(t, revealed, review) {
    if (t.used && !review) { say("That tile has been used."); return; }
    V = { tile: t, revealed: !!revealed, review: !!review, hint: false, choices: t.kind === "q" && G.opts.choices, marks: new Map(),
      fb: new Set(revealed && t.kind === "q" ? [t.item.answer] : []) };   // fb: choices whose feedback is open
    resetTimer();
    renderQuestion();
    if (!dlg.open) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    }
    qBody.scrollTop = 0;
    qBody.focus({ preventScroll: true });
    sfx("open");
  }

  function renderQuestion() {
    const t = V.tile, isTerm = t.kind === "t";
    $("qCat").textContent = t.cat;
    $("qKind").textContent = "";
    $("qKind").appendChild(kindTag(t));
    $("qPts").textContent = t.points + " points";
    const byTeam = G.opts.pick !== "none" && !V.review;
    $("qPick").hidden = !byTeam;
    if (byTeam) {
      $("qPick").textContent = "";
      $("qPick").appendChild(badge(G.pick));
      $("qPick").appendChild(el("span", null, "Picked by " + G.teams[G.pick].name));
    }
    $("ask").hidden = !isTerm;
    if (isTerm) renderTerm(t); else renderAsked(t);

    // Before the reveal: hint, choices, reveal, and marking a miss (so another team can try).
    // After: the award buttons.
    $("hintBox").hidden = !V.hint || (isTerm && V.revealed);
    $("hintBox").textContent = "Hint: " + hintOf(t);
    $("closeBtn").hidden = V.revealed;
    $("hintBtn").hidden = V.revealed;
    $("hintBtn").disabled = V.hint;
    $("hintBtn").setAttribute("aria-expanded", V.hint ? "true" : "false");
    $("hintBtn").textContent = V.hint ? "Hint shown" : "Show hint";
    $("choicesBtn").hidden = isTerm || V.choices;
    $("revealBtn").hidden = V.revealed;
    $("askRow").hidden = V.revealed && (isTerm || V.choices);
    $("reviewRow").hidden = !V.review;
    renderTimer();
    const early = !V.revealed && G.opts.penalty && !G.opts.every, award = !V.review && (V.revealed || early);
    $("awardBox").hidden = !award;
    if (award) renderAward();
  }
  const hintOf = (t) => (t.kind === "t" ? termHint(t.item) : t.item.hint);
  const answerOf = (t) => (t.kind === "t" ? t.item.term : t.item.choices[t.item.answer]);
  const explanationOf = (t) => (t.kind === "t" ? "Definition: " + t.item.definition : "Explanation: " + t.item.explanation);

  // The chosen answer's box, with its "Correct answer" mark
  function answerMark() {
    const tag = el("span", "tag", " Correct answer");
    tag.prepend(UI.glyph("check"));
    return tag;
  }

  // A term: its clue (and example), then its name, definition and any figures or images of it
  function renderTerm(t) {
    const m = t.item, list = $("choices"), pics = $("termPics");
    $("stem").textContent = m.clue;
    const example = m.examples[0] && (t.example || V.revealed) ? m.examples[0] : "";
    $("example").hidden = !example;
    $("example").textContent = example ? "Example: " + example : "";
    list.innerHTML = "";
    list.hidden = !V.revealed;
    list.setAttribute("aria-label", "Answer");
    if (V.revealed) {
      const li = el("li"), c = el("div", "choice is-answer"), body = el("span", "cbody");
      body.appendChild(el("span", "term-name", m.term));
      if (m.aliases && m.aliases.length) body.appendChild(el("span", "also", "Also called: " + m.aliases.join(", ")));
      body.appendChild(answerMark());
      c.appendChild(body);
      li.appendChild(c);
      list.appendChild(li);
    }
    $("explain").hidden = !V.revealed;
    $("explain").textContent = V.revealed ? explanationOf(t) : "";
    if (window.APPSYCH_VISUALS) APPSYCH_VISUALS.mount($("qFigure"), null);
    if (window.APPSYCH_QUESTION_NOTICE) APPSYCH_QUESTION_NOTICE.mount($("qNotice"), null);
    if (window.APPSYCH_TERM_HELP) APPSYCH_TERM_HELP.mount($("termHelp"), null, null);
    const shown = V.revealed && window.APPSYCH_VISUALS ? TOPICS.termVisuals(m.id) : [];
    if (pics.dataset.of !== m.id || !shown.length) {
      pics.textContent = "";
      pics.dataset.of = shown.length ? m.id : "";
      shown.forEach((v) => { const box = el("div", "q-figure"); pics.appendChild(box); APPSYCH_VISUALS.mount(box, v); });
    }
    pics.hidden = !shown.length;
  }

  function renderAsked(t) {
    const q = t.item;
    $("stem").textContent = q.stem;
    $("example").hidden = true;
    $("termPics").hidden = true;
    if (window.APPSYCH_VISUALS) APPSYCH_VISUALS.mount($("qFigure"), q);
    if (window.APPSYCH_QUESTION_NOTICE) APPSYCH_QUESTION_NOTICE.mount($("qNotice"), q);

    // Choices: all four, or (open response, after the reveal) only the answer
    const list = $("choices");
    list.innerHTML = "";
    list.hidden = !V.choices && !V.revealed;
    list.setAttribute("aria-label", V.choices ? "Answer choices" : "Answer");
    t.order.forEach((orig, pos) => {
      const isAns = orig === q.answer;
      if (!V.choices && !isAns) return;
      const li = el("li");
      const c = el(V.revealed ? "button" : "div", "choice");
      if (c.tagName === "BUTTON") {
        c.type = "button";
        c.setAttribute("data-orig", orig);
        c.setAttribute("aria-expanded", V.fb.has(orig) ? "true" : "false");
        c.addEventListener("click", () => {
          if (V.fb.has(orig)) V.fb.delete(orig); else V.fb.add(orig);
          renderQuestion();
          const again = $("choices").querySelector('[data-orig="' + orig + '"]');
          if (again) again.focus({ preventScroll: true });
          if (V.fb.has(orig)) say(q.feedback[orig]);
        });
      }
      if (V.choices) {
        const letter = el("span", "letter", LETTERS[pos]);
        letter.setAttribute("aria-hidden", "true");
        c.appendChild(letter);
      }
      const body = el("span", "cbody");
      if (V.choices) body.appendChild(el("span", "sr-only", "Choice " + LETTERS[pos] + ": "));
      body.appendChild(el("span", null, q.choices[orig]));
      if (V.revealed && isAns) {
        c.classList.add("is-answer");
        body.appendChild(answerMark());
      }
      c.appendChild(body);
      li.appendChild(c);
      if (V.revealed && V.fb.has(orig)) li.appendChild(el("p", "fb" + (isAns ? " good" : ""), q.feedback[orig]));
      list.appendChild(li);
    });

    $("explain").hidden = !V.revealed;
    $("explain").textContent = V.revealed ? explanationOf(t) : "";
    // "Terms used in this question" after the reveal, for the choices on screen
    if (window.APPSYCH_TERM_HELP) {
      const shown = V.revealed ? t.order.map((orig, pos) => ({ letter: LETTERS[pos], orig: orig }))
        .filter((s) => V.choices || s.orig === q.answer) : null;
      if (shown && !V.choices) shown.forEach((s) => { s.label = "Answer"; });
      APPSYCH_TERM_HELP.mount($("termHelp"), q, shown);
    }
  }

  // ---------- Timer ----------
  // Only counts: it never reveals or scores. The teacher starts it. It stands still while something
  // covers the page (UI.pause; this dialog doesn't count) or the tab is hidden.
  const clock = { left: 0, last: 0, running: false, id: 0 };
  function stopTimer() { clearInterval(clock.id); clock.running = false; }
  function resetTimer() { stopTimer(); clock.left = G.opts.timer * 1000; }
  function tick() {
    const now = performance.now(), step = Math.min(now - clock.last, 500);   // a longer gap: the device slept
    clock.last = now;
    if (UI && UI.pause.active()) return;
    clock.left -= step;
    if (clock.left <= 0) {
      clock.left = 0;
      stopTimer();
      sfx("time");
      say("Time’s up");
    }
    renderTimer();
  }
  function toggleTimer() {
    if (!V || V.revealed || !G.opts.timer) return;
    if (clock.running) stopTimer();
    else {
      if (clock.left <= 0) resetTimer();
      clock.running = true;
      clock.last = performance.now();
      clock.id = setInterval(tick, 100);
    }
    renderTimer();
  }
  function renderTimer() {
    const all = G.opts.timer * 1000, s = Math.ceil(clock.left / 1000);
    $("timer").hidden = !all || V.revealed;
    $("timeLeft").textContent = clock.left > 0 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : "Time’s up";
    $("timerBtn").textContent = clock.running ? "Pause" : clock.left > 0 && clock.left < all ? "Resume" : "Start timer";
    $("timerReset").disabled = clock.left === all;
  }
  $("timerReset").innerHTML = UI ? UI.icons.restart : "";
  $("timerBtn").addEventListener("click", toggleTimer);
  $("timerReset").addEventListener("click", () => { resetTimer(); renderTimer(); $("timerBtn").focus({ preventScroll: true }); });

  // One team's button in the "wrong" or "right" row. A press marks the team, or takes the mark back;
  // with one team at a time, "right" also closes the tile.
  function awardButton(i, mark) {
    const team = G.teams[i], wrong = mark === "wrong", toggle = wrong || G.opts.every;
    const b = el("button", "award" + (wrong ? " miss" : ""));
    b.type = "button";
    b.appendChild(badge(i));
    b.appendChild(el("span", "tname", team.name));
    b.appendChild(el("span", "sc", fmt(team.score)));
    if (toggle) {
      const on = V.marks.get(i) === mark;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) b.appendChild(UI.glyph(wrong ? "cross" : "check"));
    }
    b.setAttribute("aria-label", team.name + (wrong ? " answered wrong, lose " : " answered correctly, add ") + V.tile.points);
    b.addEventListener("click", () => {
      if (!toggle) { finishTile(i); return; }
      toggleMark(i, mark);
      $(mark + "Row").children[i].focus({ preventScroll: true });
    });
    return b;
  }
  function renderAward() {
    const pts = V.tile.points;
    $("awardBox").classList.toggle("many", G.teams.length > 4);
    $("wrongGroup").hidden = !G.opts.penalty;
    $("rightGroup").hidden = !V.revealed;
    $("noneBtn").hidden = G.opts.every;
    $("doneBtn").hidden = !G.opts.every;
    $("wrongLabel").textContent = " Answered wrong (−" + pts + ")";
    $("wrongLabel").prepend(UI.glyph("cross"));
    $("rightLabel").textContent = " Answered correctly (+" + pts + ")";
    $("rightLabel").prepend(UI.glyph("check"));
    ["wrong", "right"].forEach((mark) => {
      const row = $(mark + "Row");
      row.innerHTML = "";
      if (mark === "right" || G.opts.penalty) G.teams.forEach((t, i) => row.appendChild(awardButton(i, mark)));
    });
  }

  function reveal() {
    if (!V || V.revealed) return;
    V.revealed = true;
    stopTimer();
    if (V.tile.kind === "q") V.fb.add(V.tile.item.answer);   // the correct answer's feedback starts open
    renderQuestion();
    sfx("reveal");
    say("Correct answer: " + answerOf(V.tile) + ". " + explanationOf(V.tile));
    qBody.focus({ preventScroll: true });
  }
  function showHint() {
    if (!V || V.revealed || V.hint) return;
    V.hint = true;
    renderQuestion();
    say("Hint: " + hintOf(V.tile));
    $("revealBtn").focus({ preventScroll: true });
  }
  function showChoices() {
    if (!V || V.choices || V.tile.kind === "t") return;
    V.choices = true;
    renderQuestion();
    ($("revealBtn").hidden ? qBody : $("revealBtn")).focus({ preventScroll: true });
  }

  const worth = (mark) => (mark === "right" ? V.tile.points : mark === "wrong" ? -V.tile.points : 0);
  // Marks a team right, wrong or neither (null), and moves its score by the difference
  function setMark(i, mark) {
    G.teams[i].score += worth(mark) - worth(V.marks.get(i));
    if (mark) V.marks.set(i, mark); else V.marks.delete(i);
  }
  function toggleMark(i, mark) {
    const on = V.marks.get(i) !== mark;
    setMark(i, on ? mark : null);
    if (on && mark === "wrong") sfx("wrong");
    renderScores();
    renderAward();
    say(G.teams[i].name + ": " + (on ? mark + ", " : "") + G.teams[i].score + " points");
  }

  function closeDialog() {
    stopTimer();
    V = null;
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    else dlg.removeAttribute("open");
  }

  // Before the reveal: back to the board with the tile still available
  function backOut() {
    const t = V.tile;
    Array.from(V.marks.keys()).forEach((i) => setMark(i, null));   // the tile is still open, so nothing counts yet
    renderScores();
    closeDialog();
    setFocusTile(t, true);
  }

  // Closes the tile with its marks. winner (one team at a time): that team's index, or null for "No one"
  function finishTile(winner) {
    const t = V.tile;
    if (winner != null) setMark(winner, "right");
    const marks = Array.from(V.marks).sort((a, b) => a[0] - b[0]);
    t.used = true;
    t.winners = marks.filter((m) => m[1] === "right").map((m) => m[0]);
    G.history.push({ tile: t, deltas: marks.map((m) => ({ team: m[0], pts: worth(m[1]) })), prevPick: G.pick });
    if (G.opts.pick === "turns") G.pick = (G.pick + 1) % G.teams.length;
    else if (t.winners.length === 1) G.pick = t.winners[0];
    paintTile(t);
    renderScores();
    updateTools();
    closeDialog();
    if (t.winners.length) {
      sfx("right");
      say(t.winners.map((i) => G.teams[i].name + " gets " + t.points + ". Score: " + G.teams[i].score + ".").join(" "));
    }
    if (G.board.tiles.every((x) => x.used)) showFinal();
    else { setFocusTile(t, true); saveGame(); }
  }

  $("undoBtn").addEventListener("click", () => {
    const h = G.history.pop();
    if (!h) return;
    h.deltas.forEach((d) => { G.teams[d.team].score -= d.pts; });
    G.pick = h.prevPick;
    if (!h.tile) {                 // a ±100 correction (or a tile no longer on the board): only taken back
      renderScores();
      updateTools();
      saveGame();
      if ($("undoBtn").disabled) setFocusTile(G.board.tiles.find((x) => !x.used) || G.board.tiles[0], true);
      say("Undone. " + h.deltas.map((d) => G.teams[d.team].name + ": " + G.teams[d.team].score + " points").join(", "));
      return;
    }
    h.tile.used = false;
    h.tile.winners = [];
    paintTile(h.tile);
    renderScores();
    updateTools();
    saveGame();
    setFocusTile(h.tile, false);
    openTile(h.tile, true);        // reopened with the answer showing, ready to award again
    say("Last score undone. " + tileLabel(h.tile) + " is open again.");
  });

  $("closeBtn").addEventListener("click", backOut);
  $("hintBtn").addEventListener("click", showHint);
  $("choicesBtn").addEventListener("click", showChoices);
  $("revealBtn").addEventListener("click", reveal);
  $("noneBtn").addEventListener("click", () => finishTile(null));
  $("doneBtn").addEventListener("click", () => finishTile(null));

  // A tile opened from the standings: back to its line in the list
  function closeReview() {
    const i = missed().indexOf(V.tile);
    closeDialog();
    const b = $("goOverList").querySelectorAll("button")[i];
    if (b) b.focus();
  }
  $("reviewClose").addEventListener("click", closeReview);
  // Esc: back out before the reveal; after it, the answer has been seen, so it counts as "No one" (or Done)
  function leave() { if (V.review) closeReview(); else if (V.revealed) finishTile(null); else backOut(); }
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    if (V) leave();
  });
  // The team a key stands for: 1–9, then the next keys along the number row (0, minus, equals) for
  // teams 10–12. By place on the keyboard first, so Shift and the number pad work too. -1: none.
  const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="];
  function teamKey(e) {
    const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code);
    const k = m ? m[1] : e.code === "Minus" ? "-" : e.code === "Equal" ? "=" : e.key;
    const i = KEYS.indexOf(k);
    return i < G.teams.length ? i : -1;
  }
  dlg.addEventListener("keydown", (e) => {
    if (!V || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.repeat && !/^(Arrow|Page|Tab| )/.test(e.key)) { e.preventDefault(); return; }   // a held key acts once
    if (e.key === "Escape" && typeof dlg.showModal !== "function") { e.preventDefault(); leave(); return; }
    if (V.review) return;
    const k = e.key.toLowerCase();
    const team = teamKey(e);
    if (k === "r") { e.preventDefault(); reveal(); }
    else if (k === "t") { e.preventDefault(); toggleTimer(); }
    else if (k === "h") { e.preventDefault(); showHint(); }
    else if (k === "c") { e.preventDefault(); showChoices(); }
    else if (k === (G.opts.every ? "d" : "n") && V.revealed) { e.preventDefault(); finishTile(null); }
    else if (team >= 0 && e.shiftKey) {
      e.preventDefault();
      if (G.opts.penalty && (V.revealed || !G.opts.every)) toggleMark(team, "wrong");
    } else if (team >= 0 && V.revealed) {
      e.preventDefault();
      if (G.opts.every) toggleMark(team, "right"); else finishTile(team);
    }
  });

  // ---------- Final standings ----------
  function showFinal(restored) {
    const ranked = G.teams.map((t, i) => ({ t: t, i: i })).sort((a, b) => b.t.score - a.t.score || a.i - b.i);
    // Tied teams share a place, and the next place skips ahead (1, 1, 3)
    ranked.forEach((r, n) => { r.place = n > 0 && ranked[n - 1].t.score === r.t.score ? ranked[n - 1].place : n + 1; });
    const tied = (r) => ranked.filter((x) => x.place === r.place).length > 1;
    const top = ranked.filter((r) => r.place === 1);
    const win = $("winner");
    if (ranked.length === 1) win.textContent = "Final score: " + fmt(top[0].t.score);
    else if (top.length === ranked.length) win.textContent = "It's a tie between every team at " + fmt(top[0].t.score) + "!";
    else if (top.length > 1) {
      const n = top.map((r) => r.t.name);
      win.textContent = "It's a tie for first: " + n.slice(0, -1).join(", ") + " and " + n[n.length - 1] + ", with " + fmt(top[0].t.score) + " each!";
    } else win.textContent = top[0].t.name + " wins with " + fmt(top[0].t.score) + "!";

    const list = $("standings");
    list.innerHTML = "";
    const ORD = ["", "1st", "2nd", "3rd"];
    ranked.forEach((r) => {
      const li = el("li", r.place === 1 ? "first" : "");
      li.appendChild(el("span", "place", (tied(r) ? "Tie " : "") + (ORD[r.place] || r.place + "th")));
      li.appendChild(badge(r.i));
      li.appendChild(el("span", "tname", r.t.name));
      const s = el("strong", null, fmt(r.t.score));
      s.setAttribute("aria-label", r.t.score + " points");
      li.appendChild(s);
      list.appendChild(li);
    });
    renderMissed();
    show("final");
    if (restored) return;
    saveGame();
    $("finalH").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    sfx("end");
    say(win.textContent);
  }
  // The used tiles no team got right, each a button that shows it with its answer
  const missed = () => G.board.tiles.filter((t) => t.used && !t.winners.length && !t.swapped);
  function renderMissed() {
    const list = $("goOverList");
    list.innerHTML = "";
    missed().forEach((t) => {
      const li = el("li"), b = el("button", "state-layer");
      b.type = "button";
      b.appendChild(kindTag(t, "go-kind"));
      b.appendChild(el("span", "go-what", t.kind === "t" ? t.item.term : t.item.stem));
      b.appendChild(el("span", "go-where", t.cat + ", " + t.points));
      b.addEventListener("click", () => openTile(t, true, true));
      li.appendChild(b);
      list.appendChild(li);
    });
    $("goOver").hidden = !list.children.length;
  }
  $("endBtn").addEventListener("click", () => showFinal());
  $("backBtn").addEventListener("click", () => {
    show("game");
    saveGame();
    const t = G.board.tiles.find((x) => !x.used) || G.board.tiles[0];
    setFocusTile(t, true);
  });
  $("againBtn").addEventListener("click", () => {
    const b = newBoard();
    if (b.cols.length < 2) return;
    dealBoard(b);
  });
  $("newBtn").addEventListener("click", () => {
    G = null;
    clearGame();
    show("setup");
    updateSetup();
    $("startBtn").focus();
  });

  // ---------- Saving ----------
  const STORE = UI ? UI.store : null, GAME = "quiz-board.game", SETUP = "quiz-board.setup", VERSION = 1;
  function saveSetup() {
    if (STORE) STORE.set(SETUP, { version: VERSION, names: names, teams: teamCount, who: who, pick: pickRule, seconds: seconds,
      penalty: $("optPenalty").checked, choices: $("optChoices").checked });
  }
  function loadSetup() {
    const d = STORE ? STORE.get(SETUP, null) : null;
    if (!d || d.version !== VERSION) return;
    (d.names || []).slice(0, MAX_TEAMS).forEach((n, i) => { names[i] = String(n).slice(0, 20); });
    if (d.teams >= 1 && d.teams <= MAX_TEAMS) teamCount = Math.floor(d.teams);
    if (["one", "every"].includes(d.who)) who = d.who;
    if (["last", "turns", "none"].includes(d.pick)) pickRule = d.pick === "last" && who === "every" ? "turns" : d.pick;
    if ([0, 30, 60].includes(d.seconds)) seconds = d.seconds;
    $("optPenalty").checked = !!d.penalty;
    $("optChoices").checked = d.choices !== false;
  }
  ["input", "change", "click"].forEach((type) => $("setup").addEventListener(type, saveSetup));

  // The game between tiles: a tile that is open is saved as still unused
  function saveGame() {
    if (!STORE || !G) return;
    STORE.set(GAME, {
      version: VERSION, course: G.board.course, exam: G.board.exam, teams: G.teams, opts: G.opts, pick: G.pick,
      final: !$("final").hidden,
      cols: G.board.cols.map((c) => ({ id: c.id, cells: c.cells.map((t) => t && {
        kind: t.kind, id: t.item.id, order: t.order, example: t.example, used: t.used, winners: t.winners }) })),
      history: G.history.map((h) => ({ at: h.tile ? [h.tile.col, h.tile.row] : null, deltas: h.deltas, prevPick: h.prevPick }))
    });
  }
  function clearGame() { if (STORE) STORE.remove(GAME); }

  // The saved game as a G, or null. A term or question no longer in the bank is replaced by another of its
  // kind from the column's topic, or its cell goes blank.
  function loadGame() {
    const d = STORE ? STORE.get(GAME, null) : null;
    if (!d) return null;
    try {
      if (d.version !== VERSION || !TOPICS.getCourse(d.course) || !d.teams.length || !d.cols.length) throw 0;
      const byId = new Map(QUESTIONS.concat(TERMS).map((x) => [x.id, x]));
      const on = new Set();
      d.cols.forEach((c) => c.cells.forEach((t) => { if (t) on.add(t.id); }));
      const tiles = [];
      const cols = d.cols.map((c, ci) => {
        const name = TOPICS.getGroup(c.id).name;
        const cells = c.cells.slice(0, ROWS).map((x, row) => {
          if (!x) return null;
          let item = byId.get(x.id), t = { kind: x.kind, item: item, order: x.order, example: x.example }, swapped = false;
          if (!item || isQ(item) !== (x.kind === "q")) {
            item = shuffle(x.kind === "q" ? QUESTIONS : TERMS).find((y) => !on.has(y.id) &&
              (isQ(y) ? TOPICS.questionInCourse(y, d.course) : TOPICS.termInCourse(y, d.course)) && TOPICS.inGroups(y, [c.id], d.course));
            if (!item) return null;
            on.add(item.id);
            t = isQ(item) ? questionTile(item) : termTile(item, row);
            swapped = true;
          }
          Object.assign(t, { points: (row + 1) * STEP, col: ci, row: row, cat: name, used: !!x.used, winners: x.winners || [], btn: null, swapped: swapped });
          tiles.push(t);
          return t;
        });
        return { id: c.id, name: name, cells: cells };
      });
      if (!tiles.length) throw 0;
      const history = d.history.map((h) => ({ tile: h.at ? cols[h.at[0]].cells[h.at[1]] : null, deltas: h.deltas, prevPick: h.prevPick }));
      return { teams: d.teams, opts: d.opts, pick: d.pick, history: history, final: d.final,
        board: { course: d.course, exam: d.exam, cols: cols, tiles: tiles } };
    } catch (err) {
      clearGame();
      return null;
    }
  }

  loadSetup();
  renderNames();
  updateSetup();
  const saved = loadGame();
  if (saved) {
    G = saved;
    G.board.tiles.forEach((t) => seen.add(t.item.id));
    drawGame();
    if (saved.final || G.board.tiles.every((t) => t.used)) showFinal(true);
  }
})();
