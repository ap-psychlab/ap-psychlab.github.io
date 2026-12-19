"""Finished results checks (shared/results.js), run on the style guide's results example.

Python Playwright with /usr/bin/google-chrome. Run against a served repo root:
  python3 tools/tests/results.py --base http://localhost:8000 --out /tmp/results-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Scores are sent from the test through a second APPSYCH_RESULTS.create() with the example's id
and options (window.__r), so values are fixed; the example's own button is clicked once.
"""
import argparse, json, os, re
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/results-shots")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/style-guide/"
KEY = "appsych.results.sg-results"

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

BLOCK_STORAGE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
# A small quota for the example's key only, so trimming can be seen
SMALL_QUOTA = """
(() => { const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (k === '%s' && String(v).length > 4000) throw new DOMException('full', 'QuotaExceededError');
    return set.call(this, k, v); }; })();
""" % KEY
MAKE = """() => { window.__r = APPSYCH_RESULTS.create({
  id: 'sg-results', name: 'the results example',
  settings: [{ key: 'easy', label: 'Easy' }, { key: 'hard', label: 'Hard' }],
  best: { label: 'Best score', format: function (v) { return v + ' / 10'; } },
  count: { label: 'Quizzes finished' },
  attempts: { columns: [{ label: 'Score', value: function (a) { return a.score + ' / 10'; } }] },
  empty: 'Finish a quiz to see your results here.' }); return true; }"""

def new_page(ctx, errors, init=None, query=""):
    page = ctx.new_page()
    if init: page.add_init_script(init)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    page.goto(URL + query)
    page.wait_for_selector('[data-interactive="sg-results"] [data-ui="results"][data-results-wired]', state="attached")
    page.wait_for_timeout(100)
    page.evaluate(MAKE)
    return page

def fin(page, setting, value, hints=False, extra=None):
    a = {"score": value}
    if extra: a["pad"] = extra
    return page.evaluate("(o) => __r.finish(o)", {"setting": setting, "value": value, "hints": hints, "attempt": a})

def saved(page):
    v = page.evaluate("(k) => JSON.parse(localStorage.getItem(k) || 'null')", KEY)
    return v and v["data"]

def window_state(page):
    return page.evaluate("""() => {
      const d = document.getElementById('appsych-results');
      const t = s => [...d.querySelectorAll('.rs-section')].find(x => x.querySelector('h3').textContent === s);
      const rows = s => { const x = t(s); return x ? [...x.querySelectorAll('tbody tr')].map(r => [...r.cells].map(c => c.textContent)) : null; };
      return { open: d.open, empty: (d.querySelector('.rs-empty') || {}).textContent || null,
        clearHidden: d.querySelector('.modal-actions .btn').hidden,
        note: d.querySelector('.rs-device').textContent,
        best: rows('Best score'), count: rows('Quizzes finished'), attempts: rows('Past attempts'),
        why: APPSYCH_UI.pause.why(), focus: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent) };
    }""")

ICON = '[data-interactive="sg-results"] [data-ui="results"]'

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    errors = []
    page = new_page(ctx, errors)
    page.evaluate("(k) => localStorage.removeItem(k)", KEY)

    icon = page.evaluate("""(s) => { const b = document.querySelector(s);
      return { label: b.getAttribute('aria-label'), first: b.parentNode.firstElementChild === b, hidden: b.hidden, svg: !!b.querySelector('svg') }; }""", ICON)
    check("icon: labeled, first in tools, shown", icon == {"label": "Your results", "first": True, "hidden": False, "svg": True}, icon)

    page.click(ICON); page.wait_for_timeout(150)
    w = window_state(page)
    check("empty window: note, no Clear history, counts as a pause", w["empty"] == "Finish a quiz to see your results here." and w["clearHidden"] and "dialog:appsych-results" in w["why"], w)
    page.screenshot(path=os.path.join(args.out, "empty.png"))
    page.keyboard.press("Escape"); page.wait_for_timeout(150)
    check("Escape closes; focus back on the icon", not window_state(page)["open"] and window_state(page)["focus"] == "Your results")

    r1 = fin(page, "easy", 6)
    check("first finish: first best, not 'New best!'", r1["recorded"] and r1["first"] and not r1["newBest"] and r1["text"] == "Best score (Easy): 6 / 10 · Quizzes finished (Easy): 1", r1["text"])
    r2 = fin(page, "easy", 8)
    check("higher score: New best!", r2["newBest"] and "Best score (Easy): 8 / 10 · New best!" in r2["text"], r2["text"])
    r3 = fin(page, "easy", 8)
    check("equal score: not new", not r3["newBest"] and r3["best"]["value"] == 8, r3["text"])
    r4 = fin(page, "easy", 5)
    check("lower score keeps the best; count adds up", r4["best"]["value"] == 8 and r4["count"]["n"] == 4, r4["text"])
    r5 = fin(page, "hard", 7, hints=True)
    check("hints: best and count say with hints", r5["text"] == "Best score (Hard): 7 / 10 with hints · Quizzes finished (Hard): 1 (1 with hints)", r5["text"])
    r6 = fin(page, "hard", 7)
    check("equal without hints replaces a hinted best", r6["newBest"] and not r6["best"].get("hints"), r6["text"])

    d = saved(page)
    check("saved format", d["version"] == 1 and set(d) >= {"bests", "counts", "attempts"} and d["attempts"][0]["setting"] == "hard"
          and d["attempts"][0]["course"] == "ap" and isinstance(d["attempts"][0]["at"], int) and d["attempts"][1].get("hints") is True, d["attempts"][:2])

    page.click("#sgResultsFinish"); page.wait_for_timeout(50)
    line = page.text_content("#sgResultsLine")
    check("example button shows finish()'s line", "Quizzes finished (Easy): 5" in line, line)

    page.click(ICON); page.wait_for_timeout(150)
    w = window_state(page)
    check("window: bests by setting", w["best"] and [r[0] for r in w["best"]] == ["Easy", "Hard"] and w["best"][0][1] == "8 / 10", w["best"])
    check("window: counts", w["count"] == [["Easy", "5"], ["Hard", "2 (1 with hints)"]], w["count"])
    check("window: attempts newest first, with hints marked", w["attempts"] and len(w["attempts"]) == 7 and w["attempts"][2][2].endswith("with hints") and w["attempts"][0][1] == "Easy", w["attempts"][:3])
    check("window: note and Clear history", w["note"] == "Saved only on this device." and not w["clearHidden"])
    page.screenshot(path=os.path.join(args.out, "window-light.png"))
    page.emulate_media(color_scheme="dark"); page.wait_for_timeout(1200)
    page.screenshot(path=os.path.join(args.out, "window-dark.png"))
    page.emulate_media(color_scheme="light"); page.wait_for_timeout(1200)

    # Clear history: Keep history, then Clear history
    page.click("#appsych-results .modal-actions .btn"); page.wait_for_timeout(150)
    ct = page.evaluate("() => [document.getElementById('appsych-confirm-title').textContent, document.getElementById('appsych-confirm-text').textContent, document.activeElement.textContent]")
    check("clear asks first, focus on Keep history", ct == ["Clear your history?", "This removes your best scores and past attempts for the results example on this device.", "Keep history"], ct)
    page.click('#appsych-confirm [data-confirm="cancel"]'); page.wait_for_timeout(150)
    check("Keep history keeps everything; window still open", saved(page) is not None and window_state(page)["open"])
    page.click("#appsych-results .modal-actions .btn"); page.wait_for_timeout(150)
    page.click('#appsych-confirm [data-confirm="ok"]'); page.wait_for_timeout(200)
    w = window_state(page)
    check("Clear history removes the key and shows the empty note", saved(page) is None and w["open"] and w["empty"] and w["clearHidden"], w)
    page.keyboard.press("Escape"); page.wait_for_timeout(100)

    # Attempts capped at 50
    for i in range(55): fin(page, "easy", i % 10)
    d = saved(page)
    check("attempts: at most 50", len(d["attempts"]) == 50 and d["counts"]["easy"]["n"] == 55, len(d["attempts"]))

    # Unknown parts are kept; a newer version is left alone
    page.evaluate("(k) => { const o = JSON.parse(localStorage.getItem(k)); o.data.accomplishments = { x: '2026-12-16' }; localStorage.setItem(k, JSON.stringify(o)); }", KEY)
    fin(page, "easy", 1)
    check("unknown parts kept", saved(page).get("accomplishments") == {"x": "2026-12-16"})
    page.evaluate("(k) => localStorage.setItem(k, JSON.stringify({ v: 1, data: { version: 99, keep: true } }))", KEY)
    r = fin(page, "easy", 9)
    check("newer version: not recorded, not overwritten", not r["recorded"] and saved(page) == {"version": 99, "keep": True}, r)
    page.evaluate("(k) => localStorage.removeItem(k)", KEY)
    check("no console errors (main page)", not errors, errors[:3])
    page.close()

    # ?dev and ?seed: nothing recorded
    for q in ("?dev", "?seed=3"):
        e2 = []
        pg = new_page(ctx, e2, query=q)
        r = fin(pg, "easy", 9)
        check("test run %s: nothing saved" % q, not r["recorded"] and r["text"] == "Test run: results not saved." and saved(pg) is None, r)
        pg.close()

    # Small quota: oldest attempts dropped, the run still recorded
    e3 = []
    pg = new_page(ctx, e3, init=SMALL_QUOTA)
    for i in range(20): r = fin(pg, "easy", 5, extra="x" * 300)
    d = saved(pg)
    check("full quota drops oldest attempts", r["recorded"] and 0 < len(d["attempts"]) < 20 and d["counts"]["easy"]["n"] == 20, len(d["attempts"]))
    pg.evaluate("(k) => localStorage.removeItem(k)", KEY)
    pg.close()

    # Storage blocked
    e4 = []
    pg = new_page(ctx, e4, init=BLOCK_STORAGE)
    hidden = pg.evaluate("(s) => document.querySelector(s).hidden", ICON)
    r = fin(pg, "easy", 9)
    pg.click("#sgResultsFinish"); pg.wait_for_timeout(50)
    check("storage blocked: icon hidden, nothing kept, no errors", hidden and not r["recorded"] and r["text"] is None and not e4, [hidden, r, e4[:2]])
    pg.close()

    # Phone width
    m = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True)
    e5 = []
    pg = new_page(m, e5)
    for s, v, h in (("easy", 6, False), ("hard", 9, True), ("easy", 10, False)): fin(pg, s, v, h)
    pg.click(ICON); pg.wait_for_timeout(400)  # the dialog rises in (0.25 s) before it's measured
    over = pg.evaluate("() => { const d = document.getElementById('appsych-results'); return d.scrollWidth - d.clientWidth; }")
    small = pg.evaluate("""() => [...document.querySelectorAll('#appsych-results button')].filter(b => b.offsetParent)
      .map(b => b.getBoundingClientRect()).filter(r => r.width < 40 || r.height < 40).length""")
    check("375px: window fits, buttons 40px", over <= 0 and small == 0, [over, small])
    pg.screenshot(path=os.path.join(args.out, "window-375.png"))
    pg.evaluate("(k) => localStorage.removeItem(k)", KEY)
    browser.close()

print("%d failed" % fails if fails else "all passed")
