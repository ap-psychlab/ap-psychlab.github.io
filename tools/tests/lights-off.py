"""Lights Off checks (unit-2/lights-off/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/lights-off.py --base http://localhost:8000 --out /tmp/lo-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Covers (from step 7e1): the default mode and ?mode in the address; How to play (strict rings, the
empty-board presses, the easy board); Try a harder one's hidden limit (30 s, not while a popover
is open or the tab is hidden; 15 presses; the solved message instead when solved first); The
bottom row's skip note and Got it (also under the board on a phone); a walkthrough of every
tutorial step with the dev buttons at 1280px and 375px, light and dark; the board's colors
against the page in both modes; no console errors or outside requests.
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
        dev_solve(page)   # runs the algorithm until the skip note holds the board
        tag = "phone" if phone else "desktop"
        check("bottom (%s): skip note for column 2" % tag, "Column 2 of the bottom row is off" in page.locator("#tutGuideText").inner_text() and visible(page, "#tutGotIt"))
        check("bottom (%s): part 2 of the reference shows" % tag, page.locator(".ref-card").count() == 1)
        check("bottom (%s): dashed ring on row 5 column 2, no pulsing rings" % tag,
              page.evaluate("() => { const r = document.querySelector('.guide-layer .guide-src'); return r && r.getAttribute('x') === '113' && r.getAttribute('y') === '413'; }")
              and page.locator(".guide-layer .guide").count() == 0)
        before = page.inner_text("#uMoves")
        cell(page, 3).click()
        check("bottom (%s): board holds" % tag, page.inner_text("#uMoves") == before)
        if phone:
            check("bottom (phone): Got it under the board", visible(page, "#boardNote button"))
            page.screenshot(path=os.path.join(args.out, "bottom-skip-phone.png"))
            page.locator("#boardNote button").tap()
        else:
            page.screenshot(path=os.path.join(args.out, "bottom-skip.png"))
            page.click("#tutGotIt")
        page.wait_for_timeout(50)
        check("bottom (%s): Got it moves on to column 3 (top-row 4)" % tag,
              "column 3 of the bottom row is on" in page.locator("#tutGuideText").inner_text()
              and page.evaluate("() => [...document.querySelectorAll('.guide-layer .guide .guide-ring')].map(r => r.getAttribute('x')).join()") == "313")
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
                        if sid == "bottom": page.click("#tutGotIt"); dev_solve(page)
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

    check("no console errors or outside requests", not errors, errors[:5])
    browser.close()

sys.exit(1 if fails else 0)
