"""Word Search checks (review/word-search/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/word-search.py --base http://localhost:8000 --out /tmp/ws-shots
Course checks need terms in a second course: serve the course test copy (node tools/make-test-copy.js
<folder>) and pass it with --copy http://localhost:8001; without --copy they're skipped.
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Covers saving and the reset prompts (step 6); the finished panel's buttons, the empty card and
board sizes (step 7). Some checks need functions the page doesn't expose (the topic picker and
changeTerms): the script serves a copy of script.js with a test hook added (window.__wsTest), so
nothing test-only ships. --skip-sizes leaves out the size table (35 page loads).
"""
import argparse, json, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/ws-shots")
ap.add_argument("--copy", default=None, help="served course test copy, for the course checks")
ap.add_argument("--skip-sizes", action="store_true", help="leave out the size table")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/review/word-search/"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = open(os.path.join(ROOT, "review/word-search/script.js"), encoding="utf-8").read()
HOOKED = SRC.replace("  // ---------- Start ----------",
                     "  window.__wsTest = { picker, changeTerms };\n  // ---------- Start ----------", 1)
assert HOOKED != SRC, "test hook anchor not found"

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

BLOCK_STORAGE = """
Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
"""

def new_page(ctx, errors):
    page = ctx.new_page()
    page.route("**/review/word-search/script.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=HOOKED))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def state(page):
    return page.evaluate("""() => {
      const q = new URLSearchParams(location.search);
      const conf = document.getElementById('appsych-confirm');
      return {
        code: q.get('board'), course: q.get('course'), groups: q.get('groups'), terms: q.get('terms'),
        found: document.getElementById('foundV').textContent, hints: document.getElementById('hintsV').textContent,
        foundClues: document.querySelectorAll('.clue.found').length, hinted: document.querySelectorAll('.clue.hinted').length,
        revealed: document.querySelectorAll('.clue.revealed').length, boxes: document.querySelectorAll('#overlay rect.box').length,
        answers: document.querySelectorAll('#overlay rect.answer').length,
        done: !document.getElementById('done').hidden, doneHead: document.getElementById('doneHead').textContent,
        doneText: document.getElementById('doneText').textContent, giveUpOff: document.getElementById('giveUpBtn').disabled,
        letters: [...document.querySelectorAll('#grid .cell')].map(c => c.textContent).join(''),
        size: q.get('size'), level: q.get('level'), count: q.get('count'),
        empty: !document.getElementById('empty').hidden, splitHidden: document.getElementById('split').hidden,
        emptyText: document.getElementById('emptyText').textContent, emptyBtn: document.getElementById('emptyBtn').textContent,
        changeBtn: document.getElementById('changeBtn').textContent,
        confirm: !!(conf && conf.open), confirmText: conf && conf.open ? document.getElementById('appsych-confirm-text').textContent : '',
        focus: document.activeElement ? (document.activeElement.dataset.confirm || document.activeElement.id || document.activeElement.className) : ''
      };
    }""")

def go(page, url):
    page.goto(url)
    page.wait_for_selector("#grid .cell")
    page.wait_for_timeout(150)

def hint(page, which, nth=0):
    btns = page.locator(".clue:not(.found) .hint-btn:not([disabled])")
    btns.nth(nth).click()
    page.click("#hmTerm" if which == "term" else "#hmBox")
    page.wait_for_timeout(50)

def start_puzzle(page):
    page.click("#newBtn"); page.wait_for_selector("#setup[open]")
    page.click("#startBtn"); page.wait_for_timeout(200)

def answer(page, ok):
    page.click('#appsych-confirm [data-confirm="ok"]' if ok else '#appsych-confirm [data-confirm="cancel"]')
    page.wait_for_timeout(200)

def saved(page):
    v = page.evaluate("() => JSON.parse(localStorage.getItem('appsych.word-search.boards') || 'null')")
    return v and v["data"]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")

    # ---- Reload mid-board: found words, hints and boxes come back, without asking ----
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)
    go(page, URL + "?dev&seed=7")
    s0 = state(page)
    page.click("#findOne"); hint(page, "term", 0); hint(page, "box", 1)
    s1 = state(page)
    page.reload(); page.wait_for_selector("#grid .cell"); page.wait_for_timeout(150)
    s2 = state(page)
    check("reload keeps the board", s2["code"] == s0["code"] and s2["letters"] == s0["letters"], s2["code"])
    check("reload keeps found, hints and the hint box",
          (s2["found"], s2["hints"], s2["foundClues"], s2["hinted"], s2["boxes"]) == (s1["found"], "2", 1, 1, 1),
          (s2["found"], s2["hints"], s2["foundClues"], s2["hinted"], s2["boxes"]))
    check("reload doesn't ask", not s2["confirm"])
    page.screenshot(path=os.path.join(args.out, "restored-mid.png"))
    # The bare address (no options) takes the saved setup and topics: the same board
    go(page, URL + "?dev")
    s3 = state(page)
    check("bare address restores the board", s3["code"] == s0["code"] and s3["found"] == s1["found"], s3["code"])

    # ---- Start puzzle and topic changes ask only with progress; Keep playing changes nothing ----
    start_puzzle(page)
    s = state(page)
    check("Start puzzle with progress asks", s["confirm"] and "1 / " in s["confirmText"] and "2 hints used" in s["confirmText"], s["confirmText"])
    check("focus starts on Keep playing", s["focus"] == "cancel", s["focus"])
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    s = state(page)
    check("Escape keeps the puzzle", (s["code"], s["found"], s["hints"]) == (s0["code"], s1["found"], "2") and not s["confirm"])
    page.evaluate("() => __wsTest.picker.open()")
    page.wait_for_selector("dialog.tp-dialog[open]")
    page.locator("dialog.tp-dialog[open] [data-act=none]").click()
    page.locator("dialog.tp-dialog[open] input[data-key]:not([disabled])").nth(3).check()
    page.locator("dialog.tp-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
    s = state(page)
    check("topic change with progress asks", s["confirm"] and "will be cleared" in s["confirmText"], s["confirmText"])
    answer(page, False)
    s = state(page)
    check("Keep playing keeps the topics and board", s["code"] == s0["code"] and s["groups"] is None and s["found"] == s1["found"], (s["code"], s["groups"]))
    page.evaluate("() => __wsTest.picker.open()")
    page.wait_for_selector("dialog.tp-dialog[open]")
    page.locator("dialog.tp-dialog[open] [data-act=none]").click()
    page.locator("dialog.tp-dialog[open] input[data-key]:not([disabled])").nth(3).check()
    page.locator("dialog.tp-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
    answer(page, True)
    s = state(page)
    check("Change topics deals a new board", s["code"] != s0["code"] and s["groups"] and s["found"].startswith("0 /"), (s["code"], s["groups"]))
    topic_code = s["code"]
    # Hints only count as progress
    hint(page, "term", 0)
    start_puzzle(page)
    s = state(page)
    check("hints only: Start puzzle asks", s["confirm"] and "0 / " in s["confirmText"], s["confirmText"])
    answer(page, True)
    s = state(page)
    check("New puzzle deals a fresh board", s["code"] != topic_code and s["hints"] == "0")
    start_puzzle(page)
    check("no progress: Start puzzle doesn't ask", not state(page)["confirm"])

    # ---- Give up, then reload ----
    page.click("#findOne"); page.click("#giveUpBtn"); answer(page, True)
    g1 = state(page)
    page.reload(); page.wait_for_selector("#grid .cell"); page.wait_for_timeout(150)
    g2 = state(page)
    n = int(g2["found"].split("/")[1])
    check("reload after giving up keeps it ended",
          g2["done"] and g2["doneHead"] == "Answers shown" and g2["revealed"] == n - 1 and g2["answers"] == n - 1 and g2["giveUpOff"]
          and g2["code"] == g1["code"], (g2["doneHead"], g2["revealed"], g2["answers"]))
    page.screenshot(path=os.path.join(args.out, "restored-gaveup.png"))
    start_puzzle(page)
    check("finished board: Start puzzle doesn't ask", not state(page)["confirm"])

    # ---- Links: another setup or another ?board= deals fresh ----
    here = state(page)
    page.click("#findOne")
    go(page, URL + "?dev&level=hard&course=ap")
    s = state(page)
    check("a link with another setup deals fresh", s["found"].startswith("0 /") and s["code"] != here["code"], s["code"])
    go(page, URL + "?dev&board=123456&course=ap")
    s = state(page)
    check("a link with another ?board= deals that board", s["code"] == "123456" and s["found"].startswith("0 /"))
    page.click("#findOne")
    go(page, URL + "?dev&board=123456&course=ap")
    check("the same ?board= link carries on", state(page)["found"].startswith("1 /"))

    # ---- Finish, then reload ----
    go(page, URL + "?dev&course=ap")
    page.click("#findAllButOne"); page.click("#findOne")
    page.reload(); page.wait_for_selector("#grid .cell"); page.wait_for_timeout(150)
    s = state(page)
    check("reload after finishing keeps it finished", s["done"] and s["doneHead"] == "Puzzle complete!" and s["giveUpOff"], s["doneText"])

    # ---- A save that no longer fits is dropped without asking (no ?board=, so a fresh code) ----
    EASY = URL + "?dev&level=easy"
    def tampered(js):
        go(page, EASY)
        if state(page)["done"]: page.click("#againBtn"); page.wait_for_timeout(100)
        page.click("#findOne")
        before = state(page)
        page.evaluate("() => { const k = 'appsych.word-search.boards', v = JSON.parse(localStorage.getItem(k)); (" + js + ")(v.data); localStorage.setItem(k, JSON.stringify(v)); }")
        go(page, EASY)
        after = state(page)
        return before, after
    b, a = tampered("d => { d.slots.ap.words[0].id = 'no-such-term'; }")
    check("unknown term id: fresh board, no ask", a["found"].startswith("0 /") and a["code"] != b["code"] and not a["confirm"], a["code"])
    b, a = tampered("""d => { const x = d.slots.ap, w = x.words[0], row = x.letters[w.r];
      x.letters[w.r] = row.slice(0, w.c) + (row[w.c] === 'Q' ? 'X' : 'Q') + row.slice(w.c + 1); }""")
    check("respelled term: fresh board, no ask", a["found"].startswith("0 /") and a["code"] != b["code"] and not a["confirm"], a["code"])
    b, a = tampered("d => { d.version = 0; }")
    check("older format: fresh board", a["found"].startswith("0 /") and a["code"] != b["code"])
    b, a = tampered("d => {}")
    check("untouched save: restored", a["found"] == b["found"] and a["code"] == b["code"])

    check("no console errors or outside requests", not errors, errors[:5])
    ctx.close()

    # ---- Course change (course test copy) ----
    if args.copy:
        CURL = args.copy.rstrip("/") + "/review/word-search/"
        errors = []
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
        page = new_page(ctx, errors)
        # ---- Course change: each course keeps its own board ----
        go(page, CURL + "?dev&board=123456&course=ap"); page.click("#findOne")
        ap_s = state(page)
        page.evaluate("() => APPSYCH_UI.course.set('reg')"); page.wait_for_timeout(200)
        r1 = state(page)
        check("course change deals that course's board", r1["code"] != ap_s["code"] and r1["found"].startswith("0 /") and not r1["confirm"], r1["code"])
        page.click("#findOne"); page.click("#findOne")
        page.evaluate("() => APPSYCH_UI.course.set('ap')"); page.wait_for_timeout(200)
        s = state(page)
        check("back to AP: its board and progress", s["code"] == ap_s["code"] and s["found"] == ap_s["found"], (s["code"], s["found"]))
        page.evaluate("() => APPSYCH_UI.course.set('reg')"); page.wait_for_timeout(200)
        s = state(page)
        check("back to On-Level: its board and progress", s["code"] == r1["code"] and s["found"].startswith("2 /"), (s["code"], s["found"]))
        page.evaluate("() => APPSYCH_UI.course.set('ap')"); page.wait_for_timeout(200)

        # ---- Term lists: their own slot; a course change keeps the board ----
        ids = page.evaluate("() => APPSYCH_TOPICS.terms().slice(0, 40).filter(t => /^[A-Za-z ]{4,12}$/.test(t.term)).slice(0, 6).map(t => t.id)")
        go(page, CURL + "?dev&course=ap&terms=" + ",".join(ids))
        l1 = state(page)
        page.click("#findOne")
        page.evaluate("() => APPSYCH_UI.course.set('reg')"); page.wait_for_timeout(200)
        s = state(page)
        check("list board kept on a course change", s["code"] == l1["code"] and s["found"].startswith("1 /"))
        sv = saved(page)
        check("list board saved in its own slot, course boards untouched",
              sv and sv["slots"].get("list", {}).get("code") == int(l1["code"]) and str(sv["slots"]["ap"]["code"]) == ap_s["code"]
              and str(sv["slots"]["reg"]["code"]) == r1["code"], sorted(sv["slots"].keys()) if sv else None)
        page.evaluate("() => APPSYCH_UI.course.set('ap')"); page.wait_for_timeout(200)
        # Change terms (outside the setup dialog) asks with progress
        page.evaluate("() => __wsTest.changeTerms()")
        page.wait_for_selector("dialog.tk-dialog[open]")
        page.locator("dialog.tk-dialog[open] input[type=checkbox]:checked").first.uncheck()
        page.locator("dialog.tk-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
        s = state(page)
        check("Change terms with progress asks", s["confirm"] and "Change terms" in page.text_content("#appsych-confirm-title"), s["confirmText"])
        answer(page, False)
        check("Keep playing keeps the list", state(page)["terms"] == ",".join(sorted(ids)))
        page.evaluate("() => __wsTest.changeTerms()")
        page.wait_for_selector("dialog.tk-dialog[open]")
        page.locator("dialog.tk-dialog[open] input[type=checkbox]:checked").first.uncheck()
        page.locator("dialog.tk-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
        answer(page, True)
        s = state(page)
        check("Change terms deals from the new list", s["terms"] and len(s["terms"].split(",")) == 5 and s["code"] != l1["code"], s["terms"])

        check("course checks: no console errors", not errors, errors[:5])
        ctx.close()
    else:
        print("SKIP course checks (no --copy)")

    # ---- Finished panel: Play again, Change topics, Change terms ----
    def go_any(page, url):
        page.goto(url)
        page.wait_for_selector("#grid .cell, #empty:not([hidden])")
        page.wait_for_timeout(150)
    def solve(page):
        page.click("#findAllButOne"); page.click("#findOne"); page.wait_for_timeout(100)
    def fit_count(page):
        m = re.search(r"empty: (\d+)|\((\d+) fit\)", page.text_content("#dealOut") or "")
        return int(m.group(1) or m.group(2)) if m else None

    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)
    go(page, URL + "?dev&seed=21&level=hard&size=21x21&count=12&course=ap")
    solve(page)
    s0 = state(page)
    check("finished: Play again and Change topics shown", s0["done"] and s0["changeBtn"] == "Change topics"
          and page.is_visible("#againBtn") and "btn" == page.get_attribute("#againBtn", "class"), s0["changeBtn"])
    page.click("#againBtn"); page.wait_for_timeout(200)
    s = state(page)
    check("Play again: same setup, new code, no prompt",
          not s["confirm"] and s["code"] != s0["code"] and (s["level"], s["size"], s["count"]) == ("hard", "21x21", "12")
          and s["found"] == "0 / 12" and not s["done"], (s["code"], s["level"], s["size"], s["count"], s["found"]))
    check("Play again: focus on the grid", s["focus"] == "grid", s["focus"])
    # Give up, then Play again
    page.click("#giveUpBtn"); answer(page, True)
    g = state(page)
    page.click("#againBtn"); page.wait_for_timeout(200)
    s = state(page)
    check("Play again after giving up", not s["confirm"] and s["code"] != g["code"] and s["found"].startswith("0 /") and s["answers"] == 0)
    # Change topics: the picker opens, Done deals from the new topics without asking
    solve(page)
    before = state(page)
    page.click("#changeBtn"); page.wait_for_selector("dialog.tp-dialog[open]")
    check("Change topics opens the topic picker", page.is_visible("dialog.tp-dialog[open]"))
    page.locator("dialog.tp-dialog[open] [data-act=none]").click()
    page.locator("dialog.tp-dialog[open] input[data-key]:not([disabled])").nth(5).check()
    page.locator("dialog.tp-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
    s = state(page)
    check("Change topics: new board, no prompt", not s["confirm"] and s["groups"] and s["code"] != before["code"]
          and not s["done"] and s["size"] == "21x21", (s["groups"], s["code"]))
    check("Change topics: focus on the grid", s["focus"] == "grid", s["focus"])
    # Cancel leaves the finished board
    solve(page)
    fin = state(page)
    page.click("#changeBtn"); page.wait_for_selector("dialog.tp-dialog[open]")
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    s = state(page)
    check("Change topics, cancelled: board stays finished, focus back on the button",
          s["done"] and s["code"] == fin["code"] and s["focus"] == "changeBtn", (s["done"], s["focus"]))
    page.screenshot(path=os.path.join(args.out, "finished-1366.png"))

    # Change terms on a list's finished board
    ids = page.evaluate("""() => APPSYCH_TOPICS.terms().filter(t => /^[A-Za-z ]{4,12}$/.test(t.term)).slice(0, 8).map(t => t.id)""")
    go(page, URL + "?dev&seed=5&course=ap&terms=" + ",".join(ids))
    solve(page)
    l0 = state(page)
    check("list board finished: Change terms", l0["changeBtn"] == "Change terms", l0["changeBtn"])
    page.click("#changeBtn"); page.wait_for_selector("dialog.tk-dialog[open]")
    page.locator("dialog.tk-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
    s = state(page)
    check("Change terms, unchanged list: board stays", s["code"] == l0["code"] and s["done"])
    page.click("#changeBtn"); page.wait_for_selector("dialog.tk-dialog[open]")
    page.locator("dialog.tk-dialog[open] input[type=checkbox]:checked").first.uncheck()
    page.locator("dialog.tk-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
    s = state(page)
    check("Change terms: new list, new board, no prompt", not s["confirm"] and len(s["terms"].split(",")) == 7
          and s["code"] != l0["code"] and s["focus"] == "grid", (s["terms"], s["focus"]))

    # ---- Empty card: a list whose terms don't fit ----
    terms = page.evaluate("""() => {
      const c = t => t.term.toUpperCase().replace(/[^A-Z]/g, '');
      const T = APPSYCH_TOPICS.terms().filter(t => !/[0-9]/.test(t.term)).sort((a, b) => a.id < b.id ? -1 : 1);
      return { long: T.filter(t => c(t).length === 21).slice(0, 2).map(t => t.id),
               short: T.filter(t => c(t).length >= 5 && c(t).length <= 8).slice(0, 2).map(t => t.id) };
    }""")
    list_before = json.dumps(saved(page)["slots"].get("list"))
    go_any(page, URL + "?dev&course=ap&size=14x14&terms=" + ",".join(terms["long"]))
    s = state(page)
    check("list, two 21-letter terms on 14x14: empty card", s["empty"] and s["splitHidden"]
          and s["emptyText"].endswith("Your chosen terms have 0.") and s["emptyBtn"] == "Change terms", s["emptyText"])
    check("empty: Give up off, no board in the address, nothing saved",
          s["giveUpOff"] and s["code"] is None and json.dumps(saved(page)["slots"].get("list")) == list_before)
    go_any(page, URL + "?dev&course=ap&size=14x14&terms=" + ",".join(terms["long"] + terms["short"]))
    s = state(page)
    check("list, 2 of 4 terms fit: empty card says 2", s["empty"] and s["emptyText"].endswith("have 2."), s["emptyText"])
    page.screenshot(path=os.path.join(args.out, "empty-list-1366.png"))
    page.click("#emptyBtn"); page.wait_for_selector("dialog.tk-dialog[open]")
    page.locator("dialog.tk-dialog[open] [data-act=done]").click(); page.wait_for_timeout(400)
    s = state(page)
    check("empty card, Change terms with the same list: the board grows to fit and deals",
          not s["empty"] and s["size"] == "21x21" and s["found"] == "0 / 4" and s["focus"] == "grid", (s["size"], s["found"], s["focus"]))

    # ---- Empty card: topics with few playable terms (10x10; counts depend on the bank) ----
    for g in ["research-bias", "perspectives", "sampling", "sensation", "research-methods"]:
        go_any(page, URL + "?dev&seed=9&course=ap&size=10x10&count=3&groups=" + g)
        s = state(page); n = fit_count(page)
        if n is not None and n < 3:
            ok = s["empty"] and s["splitHidden"] and s["emptyText"].endswith("These topics have " + str(n) + ".") and s["emptyBtn"] == "Choose topics"
        else:
            ok = n is not None and not s["empty"] and not s["splitHidden"] and int(s["found"].split("/")[1]) == 3
        check("topics with %s fitting term(s) (%s)" % (n, g), ok, s["emptyText"] or s["found"])
    # From the empty card, Choose topics opens the picker; more topics deal a board
    go_any(page, URL + "?dev&seed=9&course=ap&size=10x10&count=3&groups=research-bias")
    if state(page)["empty"]:
        page.click("#emptyBtn"); page.wait_for_selector("dialog.tp-dialog[open]")
        page.locator("dialog.tp-dialog[open] [data-act=all]").click()
        page.locator("dialog.tp-dialog[open] [data-act=done]").click(); page.wait_for_timeout(300)
        s = state(page)
        check("empty card, Choose topics: All topics deals a board, focus on the grid",
              not s["empty"] and s["found"] == "0 / 3" and s["focus"] == "grid", (s["found"], s["focus"]))
    check("finished and empty checks: no console errors", not errors, errors[:5])
    ctx.close()

    # The card in both modes at 375 and 1366
    for w, h in [(375, 800), (1366, 768)]:
        for scheme in ["light", "dark"]:
            errors = []
            ctx = browser.new_context(viewport={"width": w, "height": h}, color_scheme=scheme,
                                      has_touch=w < 600, is_mobile=w < 600)
            page = new_page(ctx, errors)
            go_any(page, URL + "?dev&course=ap&size=10x10&groups=perspectives")
            box = page.locator("#emptyBtn").bounding_box()
            sw = page.evaluate("() => document.documentElement.scrollWidth")
            check("empty card %dx%d %s: shown, button 40px+, no sideways scroll" % (w, h, scheme),
                  state(page)["empty"] and box and box["height"] >= 40 and sw <= w, (box and box["height"], sw))
            page.screenshot(path=os.path.join(args.out, "empty-%d-%s.png" % (w, scheme)))
            if scheme == "dark":
                go(page, URL + "?dev&seed=4&size=14x14&count=5&course=ap"); solve(page)
                page.screenshot(path=os.path.join(args.out, "finished-%d-dark.png" % w), full_page=w < 600)
            check("  no errors", not errors, errors[:5])
            ctx.close()

    # ---- Size table: square / letter px, "below" = definitions under the board, "scrolls" = page
    # taller than the window. Measured 2026-12-15 (step 6) in headless Chrome. ----
    SIZES = {  # board: {viewport: (square, letters, flags)}
        "14x14": {"1920x1080": (56, 31, ""), "1366x768": (44, 31, ""), "1366x650": (35, 26, ""), "1100x800": (46, 31, ""), "375x800": (20, 15, "")},
        "17x17": {"1920x1080": (49, 31, ""), "1366x768": (36, 27, ""), "1366x650": (29, 21, ""), "1100x800": (37, 27, ""), "375x800": (16, 12, "")},
        "21x21": {"1920x1080": (39, 29, ""), "1366x768": (28, 21, ""), "1366x650": (23, 17, ""), "1100x800": (30, 22, ""), "375x800": (12, 10, "")},
        "26x18": {"1920x1080": (31, 23, ""), "1366x768": (30, 22, ""), "1366x650": (27, 20, ""), "1100x800": (23, 17, ""), "375x800": (9, 8, "")},
        "33x22": {"1920x1080": (24, 18, ""), "1366x768": (23, 17, ""), "1366x650": (22, 16, ""), "1100x800": (28, 21, "below"), "375x800": (7, 6, "")},
        "45x30": {"1920x1080": (27, 20, "below"), "1366x768": (19, 14, "below"), "1366x650": (19, 14, "below scrolls"), "1100x800": (20, 15, "below"), "375x800": (4, 3, "")},
        "10x10": {"1920x1080": (56, 31, ""), "1366x768": (56, 31, ""), "1366x650": (50, 31, ""), "1100x800": (56, 31, ""), "375x800": (29, 21, "")},
    }
    if args.skip_sizes:
        print("SKIP size table (--skip-sizes)")
    else:
        errors = []
        for vp in ["1920x1080", "1366x768", "1366x650", "1100x800", "375x800"]:
            w, h = map(int, vp.split("x"))
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = new_page(ctx, errors)
            bad = []
            for size, row in SIZES.items():
                go(page, URL + "?dev&seed=2&size=" + size)
                m = page.evaluate("""() => {
                  const fit = document.getElementById('boardFit'), grid = document.getElementById('grid'), stats = document.getElementById('stats');
                  const g = grid.getBoundingClientRect(), st = stats.getBoundingClientRect();
                  return { cell: parseInt(fit.style.getPropertyValue('--cell')), font: parseInt(grid.style.fontSize),
                           below: document.getElementById('split').classList.contains('below'),
                           scrolls: document.documentElement.scrollHeight > innerHeight + 1 && g.bottom > innerHeight,
                           edges: Math.abs(g.left - st.left) < 1 && Math.abs(g.right - st.right) < 1,
                           sideways: document.documentElement.scrollWidth > innerWidth };
                }""")
                sq, ft, flags = row[vp]
                want_below, want_scroll = "below" in flags, "scrolls" in flags
                got = (m["cell"], m["font"], m["below"], m["scrolls"] if want_scroll else False)
                if got != (sq, ft, want_below, want_scroll) or not m["edges"] or m["sideways"]:
                    bad.append("%s: %s / %s%s%s%s%s" % (size, m["cell"], m["font"], " below" if m["below"] else "",
                               " scrolls" if m["scrolls"] else "", "" if m["edges"] else " edges off", " sideways" if m["sideways"] else ""))
            check("size table at " + vp, not bad, "; ".join(bad))
            ctx.close()
        check("size table: no errors", not errors, errors[:5])

    # ---- Storage blocked ----
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    ctx.add_init_script(BLOCK_STORAGE)
    page = new_page(ctx, errors)
    go(page, URL + "?dev&seed=3")
    page.click("#findOne"); hint(page, "term", 0)
    s1 = state(page)
    go(page, URL + "?dev&seed=3&level=hard")
    page.go_back(); page.wait_for_selector("#grid .cell"); page.wait_for_timeout(150)
    go(page, URL + "?dev")
    s2 = state(page)
    check("storage blocked: plays, nothing restores", s1["found"].startswith("1 /") and s2["found"].startswith("0 /") and s2["hints"] == "0")
    check("storage blocked: no errors", not errors, errors[:5])
    ctx.close()

    # ---- Phone width, dark mode: a restored board with hints ----
    errors = []
    ctx = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True, color_scheme="dark")
    page = new_page(ctx, errors)
    go(page, URL + "?dev&seed=11&size=14x14&count=7")
    page.click("#findOne"); hint(page, "box", 0); hint(page, "term", 1)
    page.reload(); page.wait_for_selector("#grid .cell"); page.wait_for_timeout(300)
    s = state(page)
    check("phone, dark: restored", s["found"].startswith("1 /") and s["boxes"] == 1 and s["hinted"] == 1)
    page.screenshot(path=os.path.join(args.out, "restored-phone-dark.png"), full_page=True)
    check("phone: no errors", not errors, errors[:5])
    ctx.close()
    browser.close()

print("\n" + ("All checks passed." if not fails else str(fails) + " check(s) failed."))
sys.exit(1 if fails else 0)
