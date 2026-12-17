"""Lights Off checks (unit-2/lights-off/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/lights-off.py --base http://localhost:8000 --out /tmp/lo-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Covers (from step 7e1): the default mode and ?mode in the address; How to play (strict rings, the
empty-board presses, the easy board); Try a harder one's hidden limit (30 s, not while a popover
is open or the tab is hidden; 15 presses; the solved message instead when solved first); The
bottom row's arrows (bottom-row light to its top-row presses) and its skip note over the board
with Got it (desktop and phone); a walkthrough of every
tutorial step with the dev buttons at 1280px and 375px, light and dark; the board's colors
against the page in both modes; no console errors or outside requests.
From step 7f: Practice's puzzle per difficulty across reloads, difficulty and mode switches and a
course change; a solved puzzle restored solved; New puzzle and ↺ (Practice and tutorial) asking
only with moves (focus, Escape, Keep playing); reload on every tutorial step (reopens at its
start, Next kept, the challenge's boards and results and the wrap-up's numbers kept); ?seed
repeating without touching the real save; a save that doesn't fit dropped; the Timed clock in
m:ss, the Level tile, the clock and the next-puzzle wait stopping under the ⓘ, settings and a
hidden tab, a mode switch ending a round; the light color kept; storage blocked.
From step 7g: a Practice solve per difficulty counts (one guided: with hints), a reload on a
solved puzzle keeps the count; Timed solves (time on the pausable clock, New best!, a slower
one keeps it), a round running out and the tutorial record nothing; the results window; ?seed's
Test run line; storage blocked (no icon, no line). Solves here use solve(), not ?dev.
From step 7h: the challenge played with the algorithm chased up, right and down (algorithm())
reads as Algorithm each time, naming a turned direction; the wrap-up's turn-it challenge.
"""
import argparse, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/lo-shots")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/unit-2/lights-off/"
STEPS = ["play", "try", "ways", "chase", "bottom", "less", "mental", "challenge", "wrap"]

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

def new_page(ctx, errors):
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def cell(page, i): return page.locator("#board g.cell").nth(i)
def lit(page): return page.evaluate("() => [...document.querySelectorAll('#board g.cell')].map(g => g.classList.contains('on') ? 1 : 0)")
def text(page, sel): return page.locator(sel).inner_text() if page.locator(sel).is_visible() else ""
def visible(page, sel): return page.locator(sel).is_visible()
def jump(page, sid):
    page.select_option("#devJump", sid)
    page.wait_for_timeout(50)
def dev_solve(page):
    page.click("#devSolve")
    page.wait_for_timeout(50)

def solution(b):
    """Presses that turn every light off (a top-row choice, then the chase), or None."""
    def flip(bd, i):
        r, c = divmod(i, 5)
        for rr, cc in ((r, c), (r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= rr < 5 and 0 <= cc < 5: bd[rr * 5 + cc] ^= 1
    for top in range(32):
        bd, presses = list(b), [c for c in range(5) if top >> c & 1]
        for i in presses: flip(bd, i)
        for i in range(5, 25):
            if bd[i - 5]: flip(bd, i); presses.append(i)
        if not any(bd): return presses
    return None
def solve(page):
    for i in solution(lit(page)): cell(page, i).click()
def algorithm(b, turn=None):
    """The taught algorithm's presses: chase down, the bottom-row rules, chase again. turn ("up" or
    "right") runs it chased that way: on the board turned so it chases down, then turned back."""
    T = {None: lambda i: i, "up": lambda i: (4 - i // 5) * 5 + i % 5, "right": lambda i: (i % 5) * 5 + i // 5}[turn]
    bd = [0] * 25
    for i in range(25): bd[T(i)] = b[i]
    def flip(i):
        r, c = divmod(i, 5)
        for rr, cc in ((r, c), (r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= rr < 5 and 0 <= cc < 5: bd[rr * 5 + cc] ^= 1
    def chase(out):
        for i in range(5, 25):
            if bd[i - 5]: flip(i); out.append(i)
    out = []
    chase(out)
    tops = [t for c, ts in ((0, (3, 4)), (1, (1, 4)), (2, (3,))) if bd[20 + c] for t in ts]
    for t in tops: flip(t); out.append(t)
    chase(out)
    assert not any(bd)
    return [T(i) for i in out]   # each turn here is its own inverse
def lum(hexc):
    c = [int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    errors = []

    # ---- Default mode and the address ----
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL)
    check("no ?mode opens the Tutorial", page.get_attribute("#modeTutorial", "aria-pressed") == "true" and visible(page, "#panelTutorial"))
    check("first step is How to play, 9 steps", text(page, "#tutCount") == "Step 1 of 9" and text(page, "#tutTitle") == "How to play", text(page, "#tutCount"))
    check("progress bar has 9 segments", page.locator("#tutProgress span").count() == 9)
    page.click("#modePractice")
    check("Practice writes ?mode=practice", "mode=practice" in page.url, page.url)
    check("Practice note", "teaches the game and an algorithm that always works" in text(page, ".tut-prompt"))
    check("Practice shows the Algorithm reference", page.locator("#practiceRef summary").inner_text() == "Algorithm reference")
    page.click("#modeTutorial")
    check("Tutorial removes ?mode", "mode=" not in page.url, page.url)
    page.goto(URL + "?mode=practice")
    check("?mode=practice opens Practice", page.get_attribute("#modePractice", "aria-pressed") == "true")

    # ---- How to play ----
    page.goto(URL)
    check("play: center ringed", page.locator(".guide-layer .guide").count() == 1 and "center" in text(page, "#tutGuideText"))
    check("play: stats hidden on the empty board", not visible(page, "#tutStats"))
    cell(page, 0).click()
    check("play: strict (a corner press is ignored)", sum(lit(page)) == 0 and visible(page, "#tutNote"))
    cell(page, 12).click()
    check("play: a plus lights up", sum(lit(page)) == 5 and "plus" in text(page, "#tutGuideText"))
    cell(page, 12).click()
    check("play: pressing again undoes it (not a solve)", sum(lit(page)) == 0 and not visible(page, "#uMsg") and "corner" in text(page, "#tutGuideText"))
    cell(page, 0).click()
    check("play: a corner flips three", sum(lit(page)) == 3)
    cell(page, 0).click()
    check("play: easy board, three ringed centers", sum(lit(page)) == 12 and page.locator(".guide-layer .guide").count() == 3 and visible(page, "#tutStats"))
    check("play: Next locked until solved", page.locator("#tutNext").is_disabled())
    check("play: no Algorithm step legend", not page.evaluate("document.getElementById('legendGuide').classList.contains('show')"))
    for i in (0, 8, 22): cell(page, i).click()
    check("play: solved message", "each shape is one press" in text(page, "#uMsg") and not page.locator("#tutNext").is_disabled())
    page.screenshot(path=os.path.join(args.out, "play-solved.png"))
    ctx.close()

    # ---- Try a harder one: the hidden limit ----
    def try_page(extra=""):
        c = browser.new_context(viewport={"width": 1280, "height": 900})
        pg = new_page(c, errors)
        pg.clock.install()
        pg.goto(URL + "?dev" + extra)
        jump(pg, "try")
        return c, pg
    ctx, page = try_page()
    check("try: Next enabled from the start", not page.locator("#tutNext").is_disabled())
    check("try: fewest hidden", page.inner_text("#uFewest") == "?")
    check("try: no rings", page.locator(".guide-layer .guide").count() == 0)
    page.clock.run_for(29000)
    check("try: no note at 29 s", not visible(page, "#uMsg"))
    page.clock.run_for(2000)
    check("try: note at 30 s", "No worries" in text(page, "#uMsg"), text(page, "#uMsg")[:40])
    cell(page, 12).click()
    check("try: play goes on after the note", page.inner_text("#uMoves") == "1")
    page.screenshot(path=os.path.join(args.out, "try-note.png"))
    ctx.close()

    ctx, page = try_page()
    page.click("[data-ui=settings]")
    page.clock.run_for(40000)
    check("try: no note while the settings popover is open", not visible(page, "#uMsg"))
    page.keyboard.press("Escape"); page.click("#tutTitle")
    page.evaluate("""() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
                       document.dispatchEvent(new Event('visibilitychange')); }""")
    page.clock.run_for(40000)
    check("try: no note while the tab is hidden", not visible(page, "#uMsg"))
    page.evaluate("""() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
                       document.dispatchEvent(new Event('visibilitychange')); }""")
    page.clock.run_for(31000)
    check("try: note once visible again", "No worries" in text(page, "#uMsg"))
    ctx.close()

    ctx, page = try_page()
    for k in range(14): cell(page, 0).click()
    check("try: no note at 14 presses", not visible(page, "#uMsg"))
    cell(page, 0).click()
    check("try: note at 15 presses", "No worries" in text(page, "#uMsg"))
    ctx.close()

    ctx, page = try_page()
    for i in page.evaluate("() => [3, 4, 9, 11, 12, 15, 17]"): cell(page, i).click()
    page.clock.run_for(60000)
    check("try: solved first gives the solved message, no note", "Good job" in text(page, "#uMsg") and "No worries" not in text(page, "#uMsg") and page.inner_text("#uFewest") == "7")
    ctx.close()

    # ---- The bottom row: the skip note ----
    for phone in (False, True):
        opts = {"viewport": {"width": 375, "height": 800}, "has_touch": True, "is_mobile": True} if phone else {"viewport": {"width": 1280, "height": 900}}
        ctx = browser.new_context(**opts)
        page = new_page(ctx, errors)
        page.goto(URL + "?dev")
        jump(page, "bottom")
        tag = "phone" if phone else "desktop"
        if not phone:
            # Step to column 1 of the bottom-row phase: arrows from row 5 column 1 up to top-row 4 and 5.
            for k in range(30):
                if "of the bottom row is on" in page.locator("#tutGuideText").inner_text(): break
                page.click("#devStep"); page.wait_for_timeout(30)
            arrows = page.evaluate("() => [...document.querySelectorAll('.guide-layer .guide line.guide-arrow')].map(l => [l.getAttribute('x1'), l.getAttribute('y1'), Math.round(l.getAttribute('x2'))])")
            check("bottom: two arrows from row 5 column 1 toward top-row 4 and 5", sorted(a[2] for a in arrows) == [345, 444] and all(a[:2] == ["50", "420"] for a in arrows), arrows)
            page.screenshot(path=os.path.join(args.out, "bottom-arrows.png"))
        dev_solve(page)   # runs the algorithm until the skip note holds the board
        check("bottom (%s): skip note over the board for column 2" % tag, "Column 2 of the bottom row is off" in text(page, "#boardPop") and visible(page, "#boardPopBtn")
              and not visible(page, "#tutGuide") and not visible(page, "#boardNote"))
        check("bottom (%s): Got it focused" % tag, page.evaluate("document.activeElement.id") == "boardPopBtn")
        pop, brd = page.locator("#boardPop").bounding_box(), page.locator("#board").bounding_box()
        check("bottom (%s): note over rows 1 to 3, inside the board" % tag, pop["x"] >= brd["x"] and pop["x"] + pop["width"] <= brd["x"] + brd["width"]
              and pop["y"] >= brd["y"] and pop["y"] + pop["height"] <= brd["y"] + brd["height"] * 0.8, (pop, brd))
        check("bottom (%s): part 2 of the reference shows" % tag, page.locator(".ref-card").count() == 1)
        check("bottom (%s): dashed ring on row 5 column 2, no pulsing rings" % tag,
              page.evaluate("() => { const r = document.querySelector('.guide-layer .guide-src'); return r && r.getAttribute('x') === '113' && r.getAttribute('y') === '413'; }")
              and page.locator(".guide-layer .guide").count() == 0)
        before = page.inner_text("#uMoves")
        cell(page, 20).click()   # row 5, out from under the note
        check("bottom (%s): board holds" % tag, page.inner_text("#uMoves") == before)
        if phone:
            page.screenshot(path=os.path.join(args.out, "bottom-skip-phone.png"))
            page.locator("#boardPopBtn").tap()
        else:
            page.screenshot(path=os.path.join(args.out, "bottom-skip.png"))
            page.click("#boardPopBtn")
        page.wait_for_timeout(50)
        check("bottom (%s): Got it moves on to column 3 (top-row 4, arrow from row 5 column 3)" % tag,
              "column 3 of the bottom row is on" in page.locator("#tutGuideText").inner_text() and not visible(page, "#boardPop")
              and page.evaluate("() => [...document.querySelectorAll('.guide-layer .guide .guide-ring')].map(r => r.getAttribute('x')).join()") == "313"
              and page.evaluate("() => [...document.querySelectorAll('.guide-layer .guide line.guide-arrow')].map(l => l.getAttribute('x1') + ',' + l.getAttribute('y1')).join()") == "250,420")
        if not phone: page.screenshot(path=os.path.join(args.out, "bottom-col3.png"))
        dev_solve(page)
        check("bottom (%s): solved" % tag, "Solved!" in text(page, "#uMsg"))
        ctx.close()

    # ---- Walkthrough of every step, both widths and modes ----
    for w, h in ((1280, 900), (375, 800)):
        for scheme in ("light", "dark"):
            ctx = browser.new_context(viewport={"width": w, "height": h}, color_scheme=scheme)
            page = new_page(ctx, errors)
            page.goto(URL + "?dev&seed=5")
            ok = True
            for sid in STEPS:
                jump(page, sid)
                if sid == "challenge": page.click("#devFill")
                elif sid not in ("ways", "wrap"):
                    if sid == "less":
                        for b in range(3):
                            dev_solve(page)
                            if b < 2: page.click("[data-act=next-board]")
                    else:
                        dev_solve(page)
                        if sid == "bottom": page.click("#boardPopBtn"); dev_solve(page)
                    if sid != "try" and not visible(page, "#uMsg"): ok = False; print("  not solved:", sid, w, scheme)
                over = page.evaluate("document.documentElement.scrollWidth > innerWidth")
                if over: ok = False; print("  overflow:", sid, w, scheme)
                page.screenshot(path=os.path.join(args.out, "walk-%s-%d-%s.png" % (sid, w, scheme)), full_page=(w < 1000))
            check("walkthrough %dpx %s" % (w, scheme), ok)
            ctx.close()

    # ---- Board colors ----
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL)
    for scheme in ("light", "dark"):
        page.emulate_media(color_scheme=scheme); page.wait_for_timeout(1100)
        v = page.evaluate("""() => { const s = getComputedStyle(document.body);
            const g = n => s.getPropertyValue(n).trim();
            return { bg: g('--bg'), board: g('--board-bg'), frame: g('--board-frame'), tile: g('--tile-art') }; }""")
        r = ratio(v["board"], v["bg"]) if v["bg"].startswith("#") else 0
        check("board stands out from the page (%s): %.2f:1" % (scheme, r), r >= 1.1 or ratio(v["frame"], v["bg"]) >= 1.3, v)
        for col in ("yellow", "green", "blue", "pink", "purple"):
            t = page.evaluate("c => getComputedStyle(document.body).getPropertyValue('--preset-' + c + '-tile').trim()", col)
            check("lit %s tile vs unlit tile: %.2f:1" % (col, ratio(t, v["tile"])), ratio(t, v["tile"]) >= 1.3)
    ctx.close()

    # ---- Saving, resetting and pausing (step 7f) ----
    KEY = "appsych.lights-off.progress"
    def moves(pg): return pg.inner_text("#pMoves")
    def confirm_open(pg): return pg.evaluate("() => { const d = document.getElementById('appsych-confirm'); return d && d.open ? document.getElementById('appsych-confirm-title').textContent : ''; }")
    def confirm(pg, yes):
        pg.click("#appsych-confirm [data-confirm=%s]" % ("ok" if yes else "cancel")); pg.wait_for_timeout(100)
    def saved(pg): return pg.evaluate("k => { const v = localStorage.getItem(k); return v && JSON.parse(v).data; }", KEY)
    def hide(pg, on):
        pg.evaluate("""on => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => on });
                       document.dispatchEvent(new Event('visibilitychange')); }""", on)
        pg.wait_for_timeout(150)

    # Practice: progress per difficulty, reload, asking before a reset
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice")
    cell(page, 0).click(); cell(page, 6).click()
    easy = lit(page)
    page.reload()
    check("practice: reload restores the puzzle and moves, no ask", lit(page) == easy and moves(page) == "2" and not confirm_open(page))
    page.click("#diffSeg [data-level=medium]")
    medium = lit(page)
    cell(page, 12).click()
    page.click("#diffSeg [data-level=easy]")
    check("practice: back to Easy keeps its puzzle, no ask", lit(page) == easy and moves(page) == "2" and not confirm_open(page))
    page.click("#diffSeg [data-level=medium]")
    check("practice: Medium kept too", moves(page) == "1" and lit(page) != medium)
    page.reload()
    check("practice: reload opens the last difficulty", page.get_attribute("#diffSeg [data-level=medium]", "aria-pressed") == "true" and moves(page) == "1")
    page.click("#newBtn")
    check("practice: New puzzle with moves asks", confirm_open(page) == "Start a new puzzle?", confirm_open(page))
    check("practice: focus starts on Keep playing", page.evaluate("document.activeElement.dataset.confirm") == "cancel")
    page.keyboard.press("Escape"); page.wait_for_timeout(100)
    check("practice: Escape keeps playing", moves(page) == "1" and page.evaluate("document.activeElement.id") == "newBtn")
    page.click("#newBtn"); confirm(page, True)
    check("practice: New puzzle deals a fresh board", moves(page) == "0")
    page.click("#newBtn"); page.wait_for_timeout(100)
    check("practice: New puzzle with no moves doesn't ask", not confirm_open(page))
    start = lit(page)
    cell(page, 3).click(); page.click("#restartBtn")
    check("practice: ↺ asks", confirm_open(page) == "Restart this puzzle?")
    confirm(page, True)
    check("practice: ↺ goes back to the start", lit(page) == start and moves(page) == "0")
    page.click("#modeTutorial"); page.click("#modePractice")
    check("practice: a mode switch keeps the puzzle", lit(page) == start)
    ctx.close()

    # Practice: a solved puzzle is restored solved; a New puzzle there doesn't ask
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice&dev")
    cell(page, 0).click(); dev_solve(page)
    page.reload()
    check("practice: a solved puzzle comes back solved", "Solved in" in text(page, "#pMsg") and page.evaluate("document.getElementById('board').classList.contains('locked')"))
    page.click("#newBtn"); page.wait_for_timeout(100)
    check("practice: New puzzle on a solved board doesn't ask", not confirm_open(page) and moves(page) == "0")
    # Course change keeps everything
    cell(page, 1).click(); before = lit(page)
    page.evaluate("APPSYCH_UI.course.set('reg')"); page.wait_for_timeout(200)
    check("course change keeps the puzzle", lit(page) == before and moves(page) == "1")
    page.reload()
    check("course change: still restored after reload", lit(page) == before and moves(page) == "1")
    page.evaluate("APPSYCH_UI.course.set('ap')")
    ctx.close()

    # ?seed repeats and doesn't touch the real save
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice")
    cell(page, 4).click(); real = lit(page)
    page.goto(URL + "?mode=practice&seed=7"); seeded = lit(page)
    cell(page, 0).click()
    page.reload()
    check("?seed repeats (nothing restored)", lit(page) == seeded and moves(page) == "0")
    page.goto(URL + "?mode=practice")
    check("?seed leaves the real save alone", lit(page) == real and moves(page) == "1")
    # A save that doesn't fit is dropped without asking
    page.evaluate("k => localStorage.setItem(k, JSON.stringify({ v: 1, data: { version: 99 } }))", KEY)
    page.reload()
    check("a save from another version is dropped, fresh start", moves(page) == "0" and saved(page)["version"] == 1 and not confirm_open(page))
    page.evaluate("k => { const d = JSON.parse(localStorage.getItem(k)); d.data.practice.easy.board = 'xyz'; localStorage.setItem(k, JSON.stringify(d)); }", KEY)
    page.reload()
    check("a bad value drops the save", moves(page) == "0" and not visible(page, "#pMsg"))
    ctx.close()

    # Tutorial: reload on each step reopens it at its start; done steps keep Next
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?dev")
    ok = True
    titles = {}
    for sid in STEPS:
        page.select_option("#devJump", sid); page.wait_for_timeout(50)
        title = page.inner_text("#tutTitle")
        if sid == "challenge":
            dev_solve(page)
            page.click("[data-act=ch-next]"); page.wait_for_timeout(50)
            ch2 = lit(page)
            page.reload()
            if "Puzzle 2 of 6" not in page.inner_text("#tutBody") or lit(page) != ch2: ok = False; print("  challenge board not kept")
            page.click("#devFill"); page.wait_for_timeout(50)
            table = page.inner_text("#tutBody table")
        elif sid not in ("ways", "wrap"):
            if sid == "less":
                for b in range(3):
                    dev_solve(page)
                    if b < 2: page.click("[data-act=next-board]")
            else:
                dev_solve(page)
                if sid == "bottom": page.click("#boardPopBtn"); dev_solve(page)
        if sid == "wrap": wrap = page.inner_text("#tutBody")
        page.reload()
        if page.inner_text("#tutTitle") != title: ok = False; print("  reload left", sid, "for", page.inner_text("#tutTitle"))
        if sid not in ("ways", "wrap", "challenge") and (page.inner_text("#uMoves") != "0" or visible(page, "#uMsg")): ok = False; print("  not at its start:", sid)
        if sid != "wrap" and page.locator("#tutNext").is_disabled(): ok = False; print("  Next locked after reload:", sid)
        if sid == "challenge" and page.inner_text("#tutBody table") != table: ok = False; print("  challenge results changed")
        if sid == "wrap" and page.inner_text("#tutBody") != wrap: ok = False; print("  wrap-up numbers changed")
    check("tutorial: reload on each step reopens it at its start, done steps unlocked", ok)
    check("tutorial: wrap-up shows the saved numbers", "you solved it in" in wrap and "Challenge:" in wrap and "not finished" not in wrap)
    page.select_option("#devJump", "chase"); page.wait_for_timeout(50)
    page.click("#devStep")
    page.click("#tutRestart")
    check("tutorial: ↺ with moves asks", confirm_open(page) == "Restart this board?")
    confirm(page, False)
    check("tutorial: Keep playing keeps the moves", page.inner_text("#uMoves") == "1")
    page.click("#tutRestart"); confirm(page, True)
    check("tutorial: Restart goes back to the start", page.inner_text("#uMoves") == "0")
    page.click("#tutRestart"); page.wait_for_timeout(100)
    check("tutorial: ↺ without moves doesn't ask", not confirm_open(page))
    ctx.close()

    # Timed: m:ss, Level, the clock stops under popovers, dialogs and a hidden tab
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.clock.install()
    page.goto(URL + "?mode=timed&dev")
    check("timed: 1:30 before the round, Level tile", page.inner_text("#tTime") == "1:30" and page.locator("#panelTimed .stat span").nth(1).inner_text() == "Level")
    page.click("#startBtn")
    page.clock.run_for(10000)
    check("timed: m:ss while running", page.inner_text("#tTime") == "1:20", page.inner_text("#tTime"))
    for name, sel in (("ⓘ", ".brand .icon-btn.info"), ("settings", "[data-ui=settings]")):
        page.click(sel); page.clock.run_for(20000)
        t = page.inner_text("#tTime")
        page.keyboard.press("Escape"); page.wait_for_timeout(150)
        check("timed: clock stops while the %s popover is open" % name, t == "1:20", t)
    hide(page, True); page.clock.run_for(20000); t = page.inner_text("#tTime"); hide(page, False)
    check("timed: clock stops while the tab is hidden", t == "1:20", t)
    page.clock.run_for(5000)
    check("timed: clock carries on afterward", page.inner_text("#tTime") == "1:15", page.inner_text("#tTime"))
    dev_solve(page)
    page.click("[data-ui=settings]"); page.clock.run_for(3000)
    waiting = "Next puzzle loading" in text(page, "#tMsg")
    page.keyboard.press("Escape"); page.wait_for_timeout(150); page.clock.run_for(1100)
    check("timed: the wait before the next puzzle pauses too", waiting and not visible(page, "#tMsg") and page.inner_text("#tSolved") == "1")
    page.click("#modePractice"); page.click("#modeTimed")
    check("timed: a mode switch ends the round without asking", visible(page, "#startBtn") and page.inner_text("#tTime") == "1:30" and not confirm_open(page))
    page.click("#startBtn"); page.click("#devTime"); page.clock.run_for(11000)
    check("timed: the round ends at 0:00", page.inner_text("#tTime") == "0:00" and "Time is up" in text(page, "#tMsg"))
    ctx.close()

    # Light color is kept between visits
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL)
    page.click("[data-ui=settings]"); page.click(".swatch[data-color=blue]"); page.keyboard.press("Escape")
    page.goto(URL + "?mode=practice&seed=3")
    check("light color restored (also under ?seed)", page.evaluate("document.body.classList.contains('glow-blue')") and page.get_attribute(".swatch[data-color=blue]", "aria-pressed") == "true")
    page.click("[data-ui=settings]"); page.click(".swatch[data-color=yellow]")
    check("yellow (the default) clears the saved color", page.evaluate("localStorage.getItem('appsych.lights-off.color')") is None)
    ctx.close()

    # Storage blocked: plays as usual, nothing restores
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice")
    cell(page, 0).click(); page.reload()
    check("storage blocked: plays, nothing restores", moves(page) == "0")
    page.goto(URL)
    check("storage blocked: tutorial opens at step 1", page.inner_text("#tutCount") == "Step 1 of 9")
    ctx.close()

    # ---- Finished results (step 7g) ----
    RKEY = "appsych.results.lights-off"
    def rdata(pg): return pg.evaluate("k => { const v = localStorage.getItem(k); return v && JSON.parse(v).data; }", RKEY)
    def counts(pg): return (rdata(pg) or {}).get("counts", {})
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice")
    for lv in ("easy", "medium", "hard"):
        page.click("#diffSeg [data-level=%s]" % lv); solve(page)
        label = {"easy": "Easy", "medium": "Medium", "hard": "Hard"}[lv]
        line = text(page, "#pMsg .result-line")
        check("practice %s: a solve counts, with the line" % lv, line == "Puzzles solved (Practice · %s): 1" % label and counts(page).get("practice." + lv) == {"n": 1}, line)
    page.click("#diffSeg [data-level=easy]"); page.click("#newBtn")
    page.click("#guideBtn"); solve(page)
    line = text(page, "#pMsg .result-line")
    check("practice: a guided solve counts with hints", line == "Puzzles solved (Practice · Easy): 2 (1 with hints)", line)
    page.reload()
    line = text(page, "#pMsg .result-line")
    check("practice: reload on a solved puzzle shows the line, count unchanged", line == "Puzzles solved (Practice · Easy): 2 (1 with hints)" and counts(page)["practice.easy"]["n"] == 2, line)
    check("practice: no best for Practice solves", not (rdata(page).get("bests") or {}))
    # Timed: seconds from the deal on the pausable clock; a faster solve is a new best
    page.clock.install()
    page.goto(URL + "?mode=timed")
    page.clock.pause_at(page.evaluate("Date.now()") / 1000 + 1)   # seconds; only run_for moves the clock now
    page.click("#startBtn")
    page.clock.run_for(5000); mv = len(solution(lit(page))); solve(page)
    first = text(page, "#tMsg .result-line")
    check("timed: first solve's line (no New best!)", first == "Fastest Timed solve (Timed · Easy): 0:05 (%d moves) · Puzzles solved (Timed · Easy): 1" % mv, first)
    page.clock.run_for(1000)
    page.click("[data-ui=settings]"); page.clock.run_for(30000); page.keyboard.press("Escape"); page.wait_for_timeout(150)
    page.clock.run_for(3000); mv = len(solution(lit(page))); solve(page)
    second = text(page, "#tMsg .result-line")
    check("timed: a faster solve says New best! (paused time not counted)", second.startswith("Fastest Timed solve (Timed · Easy): 0:03 (%d moves) · New best!" % mv), second)
    page.clock.run_for(1000); page.clock.run_for(9000); solve(page)
    third = text(page, "#tMsg .result-line")
    check("timed: a slower solve keeps the best", "0:03" in third and "New best!" not in third and third.endswith("Puzzles solved (Timed · Easy): 3"), third)
    before = counts(page)
    page.clock.run_for(1000); cell(page, 0).click(); page.clock.run_for(91000)
    check("timed: a round running out records nothing", "Time is up" in text(page, "#tMsg") and counts(page) == before)
    page.click("[data-ui=results]"); page.wait_for_timeout(200)
    win = page.inner_text("#appsych-results")
    check("results window lists the settings", page.evaluate("document.getElementById('appsych-results').open") and "Timed · Easy" in win and "Practice · Hard" in win and "with hints" in win, win[:120])
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("results window: Escape returns focus to the icon", page.evaluate("document.activeElement.dataset.ui") == "results")
    # The tutorial records nothing (a free-play step reached through a saved step)
    page.evaluate("""k => localStorage.setItem(k, JSON.stringify({ v: 1, data: { version: 1, level: 'easy', practice: {},
        tutorial: { step: 'try', done: [], mental: null, mentalTries: 0, ch: null } } }))""", KEY)
    page.goto(URL)
    before = counts(page); solve(page)
    check("tutorial: a solve records nothing", page.inner_text("#tutTitle") != "" and counts(page) == before and not page.locator("#uMsg .result-line").count())
    ctx.close()
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice&seed=5"); solve(page)
    check("?seed: the Test run line, nothing saved", text(page, "#pMsg .result-line") == "Test run: results not saved." and rdata(page) is None)
    ctx.close()
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
    page = new_page(ctx, errors)
    page.goto(URL + "?mode=practice"); solve(page)
    check("storage blocked: no results icon, no line", not visible(page, "[data-ui=results]") and "Solved in" in text(page, "#pMsg") and not page.locator("#pMsg .result-line").count())
    ctx.close()

    # ---- The algorithm in any direction (step 7h) ----
    # The challenge's six puzzles played with the algorithm chased up, right, then down: each one
    # reads as Algorithm, and the evidence names the turned direction.
    ctx = browser.new_context(viewport={"width": 1280, "height": 900})
    page = new_page(ctx, errors)
    page.goto(URL + "?dev&seed=11"); jump(page, "challenge")
    got = []
    for k, turn in enumerate(["up", "right", None, "up", "right", None]):
        for i in algorithm(lit(page), turn): cell(page, i).click()
        page.wait_for_timeout(50)
        msg = text(page, "#uMsg")
        got.append((turn, msg.split("\n")[0], re.findall(r"\(chasing (up|right|down|left)\)", msg)))
        page.click("[data-act=ch-next]" if k < 5 else "[data-act=ch-summary]"); page.wait_for_timeout(50)
    check("turned: every puzzle reads as Algorithm", all(g[1].endswith(": Algorithm") for g in got), got)
    check("turned: the evidence names the direction (none for down)", all(g[2] == ([g[0]] if g[0] else []) for g in got), got)
    page.select_option("#devJump", "wrap"); page.wait_for_timeout(50)
    check("wrap-up: the turn-it challenge", "Try it another way." in page.inner_text("#tutBody") and
          "Try it another way." not in page.locator("#tutBody details").inner_text())
    ctx.close()

    check("no console errors or outside requests", not errors, errors[:5])
    browser.close()

sys.exit(1 if fails else 0)
