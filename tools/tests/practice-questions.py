"""Practice Questions checks (review/practice-questions/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/practice-questions.py --base http://localhost:8000 --out /tmp/pq-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).
--only step1,step1b,… runs some groups only. The page's state is private, so everything goes
through the page itself (buttons, keys, the address and localStorage).
Covers quitting (step 1).
"""
import argparse, os, re, sys, json
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/pq-shots")
ap.add_argument("--only", default="")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/review/practice-questions/"
ONLY = set(filter(None, args.only.split(",")))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

BLOCK_STORAGE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
HIDE = """(h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); }"""

def new_page(ctx, errors, block=False):
    page = ctx.new_page()
    if block: page.add_init_script(BLOCK_STORAGE)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def st(page):
    return page.evaluate("""() => {
      const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetParent !== null; };
      const c = document.getElementById('appsych-confirm');
      return {
        setup: vis('setup'), play: vis('play'), results: vis('results'),
        quit: vis('quitBtn'), qNum: document.getElementById('qNum').textContent,
        confirm: !!(c && c.open), confirmTitle: c ? (c.querySelector('h2') || {}).textContent : null,
        confirmBtns: c ? [...c.querySelectorAll('.modal-actions button')].map(b => b.textContent) : [],
        active: document.activeElement && (document.activeElement.id || document.activeElement.textContent.trim().slice(0, 40)),
        pressedCount: (document.querySelector('#countSeg [aria-pressed=true]') || {}).textContent || null,
        mode: (document.querySelector('.modes [aria-pressed=true]') || {}).textContent,
        stats: [...document.querySelectorAll('#playStats .stat')].map(s => s.textContent),
        resTimes: [...document.querySelectorAll('#resList .res-time')].map(s => s.textContent),
        url: location.search
      };
    }""")

def start(page, mode="quiz", count=None):
    if mode == "endless": page.click("#modeEndless")
    else: page.click("#modeQuiz")
    if count: page.click(f'#countSeg [data-count="{count}"]')
    page.click("#startBtn")
    page.wait_for_selector("#play:not([hidden])")

def pick(page, n=0):
    page.locator("#choices button.choice").nth(n).click()

def secs(t):
    """'0:04' or '4.2 s' → seconds"""
    if t is None or t == "–": return None
    m = re.match(r"^(\d+):(\d\d)$", t)
    if m: return int(m.group(1)) * 60 + int(m.group(2))
    m = re.match(r"^([\d.]+) s$", t)
    return float(m.group(1)) if m else None

def want(group):
    return not ONLY or group in ONLY

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")

    # ---------- Step 1: quit mid-quiz ----------
    if want("step1"):
        errors = []
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
        page = new_page(ctx, errors)
        page.goto(URL + "?seed=7")
        page.wait_for_selector("#startBtn:not([disabled])")

        start(page, "quiz", 25)
        s = st(page)
        check("quit shows while playing a quiz", s["quit"], s)
        page.click("#quitBtn")
        s = st(page)
        check("nothing answered: quits at once", s["setup"] and not s["confirm"], s)
        check("quit keeps count and mode; focus on Start", s["pressedCount"] == "25" and s["mode"] == "Quiz" and s["active"] == "startBtn", s)

        start(page, "quiz")
        pick(page, 0)
        page.click("#quitBtn")
        page.wait_for_timeout(100)
        s = st(page)
        check("answered: asks first", s["confirm"] and s["confirmTitle"] == "Quit this quiz?" and s["confirmBtns"] == ["Quit", "Keep working"], s)
        check("confirm starts on Keep working", s["active"] and "Keep working" in s["active"], s["active"])
        page.wait_for_timeout(1500)          # the clock is paused behind the confirm
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        s = st(page)
        check("Escape keeps playing", s["play"] and not s["confirm"] and s["qNum"].startswith("Question 1"), s)
        pick(page, 1)                         # answer change: time up to now
        page.click("#quitBtn")
        page.wait_for_timeout(100)
        page.click("#appsych-confirm .modal-actions .btn.ghost")
        page.wait_for_timeout(1200)           # the clock runs again after Keep working
        pick(page, 2)
        page.click("#nextBtn")                # to question 2, then submit
        page.click("#submitBtn")
        page.wait_for_selector("#submitDialog[open]")
        page.click("#submitAnywayBtn")
        page.wait_for_selector("#results:not([hidden])")
        t1 = secs(st(page)["resTimes"][0])
        check("clock paused behind the confirm, running after Keep working", t1 is not None and 1.0 <= t1 < 2.5, st(page)["resTimes"][:2])

        page.click("#reviewBtn")
        s = st(page)
        check("no quit in review", s["play"] and not s["quit"], s)

        # Endless
        page.goto(URL + "?seed=7&mode=endless")
        page.wait_for_selector("#startBtn:not([disabled])")
        start(page, "endless")
        pick(page, 0)
        page.click("#quitBtn")
        page.wait_for_timeout(100)
        s = st(page)
        check("Endless asks 'Quit this session?'", s["confirm"] and s["confirmTitle"] == "Quit this session?", s["confirmTitle"])
        page.click("#appsych-confirm .modal-actions .btn")
        page.wait_for_timeout(150)
        s = st(page)
        check("Quit goes back to Endless setup", s["setup"] and s["mode"] == "Endless", s)

        # Retry round counts as in progress
        start(page, "endless")
        pick(page, 0)
        page.click("#finishBtn")
        page.wait_for_selector("#results:not([hidden])")
        if page.is_visible("#retryBtn"):
            page.click("#retryBtn")
            page.click("#quitBtn")
            page.wait_for_timeout(100)
            check("a retry round asks first", st(page)["confirm"], st(page))
            page.keyboard.press("Escape")

        # Screenshots: play with ↺ at each width, light and dark
        for w, h in ((375, 800), (1366, 768), (1920, 1080)):
            for scheme in ("light", "dark"):
                page.set_viewport_size({"width": w, "height": h})
                page.emulate_media(color_scheme=scheme)
                page.goto(URL + "?seed=7")
                page.wait_for_selector("#startBtn:not([disabled])")
                start(page, "quiz")
                box = page.locator("#quitBtn").bounding_box()
                check(f"↺ at least 40px ({w}, {scheme})", box and box["width"] >= 40 and box["height"] >= 40, box)
                page.screenshot(path=os.path.join(args.out, f"step1-play-{w}-{scheme}.png"))
        page.emulate_media(color_scheme="light")
        check("step 1: no console errors or outside requests", not errors, errors[:5])
        ctx.close()

    browser.close()

print(("FAILED: " + str(fails)) if fails else "ALL PASSED")
sys.exit(1 if fails else 0)
