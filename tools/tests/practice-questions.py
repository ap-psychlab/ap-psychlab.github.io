"""Practice Questions checks (review/practice-questions/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/practice-questions.py --base http://localhost:8000 --out /tmp/pq-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).
--only step1,step1b,… runs some groups only. The page's state is private, so everything goes
through the page itself (buttons, keys, the address and localStorage).
Covers quitting (step 1), saved sessions (step 1b), the results buttons and m:ss times (step 1c)
and finished results (step 1d).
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
    page.route("**/favicon.ico", lambda r: r.fulfill(status=204, body=""))   # asked for by the README page (edit_save)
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
                page.close()   # a fresh page per shot (the page saves its session when it's left)
                ctx.clear_cookies(); page = new_page(ctx, errors)
                page.goto(args.base.rstrip("/") + "/README.md"); page.evaluate("localStorage.clear()")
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

    # ---------- Step 1b: saved sessions ----------
    SKEY = "appsych.practice-questions.sessions"
    def saved(page):
        raw = page.evaluate(f"localStorage.getItem('{SKEY}')")
        return json.loads(raw)["data"] if raw else None
    def stem(page): return page.text_content("#stem")
    def choices(page): return page.locator("#choices .ctext").all_text_contents()

    if want("step1b"):
        errors = []
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
        page = new_page(ctx, errors)
        page.goto(URL)
        page.wait_for_selector("#startBtn:not([disabled])")

        # Reload mid-quiz
        start(page, "quiz", 25)
        pick(page, 1); page.click("#nextBtn"); page.click("#nextBtn")
        before = (stem(page), choices(page))
        page.reload(); page.wait_for_selector("#play:not([hidden])")
        s = st(page)
        check("reload mid-quiz reopens where it was", s["qNum"] == "Question 3 of 25" and "Answered1 / 25" in s["stats"] and (stem(page), choices(page)) == before and not s["confirm"], s)
        check("reload keeps the quiz length on setup", s["pressedCount"] == "25", s["pressedCount"])
        page.click("#prevBtn"); page.click("#prevBtn")
        check("the answer and its choice order are kept", page.get_attribute("#choices li:nth-child(2) button", "aria-pressed") == "true")

        # Switch modes mid-session: no ask, each intact
        page.click("#modeEndless")
        s = st(page)
        check("switching to Endless shows its setup without asking", s["setup"] and not s["confirm"] and "mode=endless" in s["url"], s)
        start(page, "endless")
        pick(page, 0); page.click("#nextBtn"); pick(page, 2)
        e_before = (stem(page), st(page)["stats"])
        page.click("#modeQuiz")
        s = st(page)
        check("back to Quiz: same question and answers", s["play"] and s["qNum"] == "Question 1 of 25" and "Answered1 / 25" in s["stats"], s)
        page.click("#modeEndless")
        check("back to Endless: same question and answers", (stem(page), st(page)["stats"]) == e_before, st(page)["stats"])
        page.reload(); page.wait_for_selector("#play:not([hidden])")
        check("reload mid-Endless reopens it (?mode=endless)", (stem(page), st(page)["stats"]) == e_before, st(page)["stats"])

        # Review and results survive a reload
        page.click("#finishBtn"); page.wait_for_selector("#results:not([hidden])")
        page.reload(); page.wait_for_selector("#results:not([hidden])")
        check("reload at results reopens results", st(page)["results"])
        page.locator("#resList button").nth(1).click()
        page.reload(); page.wait_for_selector("#play:not([hidden])")
        s = st(page)
        check("reload in review reopens review at that question", s["qNum"].startswith("Question 2") and not s["quit"], s)

        # Change topics with the other mode's session in progress (asks) and finished (no ask)
        page.click("#modeQuiz")
        page.click("#quitBtn"); page.wait_for_timeout(100); page.click("#appsych-confirm .modal-actions .btn")
        page.click("#modeEndless"); page.click("#backBtn")   # Endless at its results
        page.click("#changeBtn"); page.wait_for_selector("dialog.tp-dialog[open]")   # Endless to setup, no session
        page.keyboard.press("Escape"); page.wait_for_timeout(200)
        page.click("#modeQuiz"); start(page, "quiz"); pick(page, 0)
        page.click("#modeEndless")                            # Quiz in progress; on Endless setup
        def change_topics(page):
            page.click("#topicsBtn")
            page.wait_for_selector("dialog.tp-dialog[open]")
            page.locator("dialog.tp-dialog[open] input[type=checkbox]:not([disabled]):not([data-act=exam]):visible").nth(1).click()
            page.click("dialog.tp-dialog[open] [data-act=done]")
            page.wait_for_timeout(300)
        label0 = page.text_content("#topicSummary")
        change_topics(page)
        s = st(page)
        check("changing topics asks when the quiz is in progress", s["confirm"] and s["confirmTitle"] == "Change topics?", s)
        ctext = page.text_content("#appsych-confirm .modal-body p") if s["confirm"] else ""
        check("the ask names the quiz", "quiz in progress" in ctext, ctext)
        page.keyboard.press("Escape"); page.wait_for_timeout(200)
        check("Keep working keeps the topics and the quiz", page.text_content("#topicSummary") == label0 and saved(page)["sessions"]["quiz"] is not None, page.text_content("#topicSummary"))
        change_topics(page)
        page.click("#appsych-confirm .modal-actions .btn"); page.wait_for_timeout(200)
        d = saved(page)
        check("Change topics clears both sessions", d["sessions"]["quiz"] is None and d["sessions"]["endless"] is None, d)
        # finished other-mode session: no ask
        start(page, "endless"); pick(page, 0); page.click("#finishBtn"); page.wait_for_selector("#results:not([hidden])")
        page.click("#modeQuiz")
        change_topics(page)
        check("a finished session clears without asking", not st(page)["confirm"] and saved(page)["sessions"]["endless"] is None)

        # A link with other ?groups= drops the session
        start(page, "quiz"); pick(page, 0)
        page.goto(URL + "?groups=perspectives"); page.wait_for_selector("#startBtn")
        check("a link with other topics drops the saved quiz", st(page)["setup"], st(page))

        # Formats that don't fit
        # (the page saves when it's left, so edit the save from another page on the same origin)
        def edit_save(page, js):
            page.goto(args.base.rstrip("/") + "/README.md")
            page.evaluate(f"""() => {{ const o = JSON.parse(localStorage.getItem('{SKEY}')); {js};
              localStorage.setItem('{SKEY}', JSON.stringify(o)); }}""")
            page.goto(URL); page.wait_for_selector("#setup, #play")
        start(page, "quiz"); pick(page, 0)
        edit_save(page, "o.data.version = 0")
        check("an old format is dropped", st(page)["setup"])
        start(page, "quiz"); pick(page, 0)
        edit_save(page, "o.data.sessions.quiz.items[3].id = 'q-gone-999'")
        check("a question gone from the bank drops the session", st(page)["setup"])

        # Clock stops behind the ⓘ and in a hidden tab
        start(page, "endless")
        page.wait_for_timeout(300)
        page.click("[aria-controls=appsych-info]"); page.wait_for_timeout(1500)
        page.keyboard.press("Escape")
        page.evaluate(HIDE, True); page.wait_for_timeout(1500); page.evaluate(HIDE, False)
        page.wait_for_timeout(200)
        pick(page, 0)
        t = secs(page.text_content("#qStatus").replace("Time: ", ""))
        check("clock stops behind the ⓘ and while hidden", t is not None and t < 1.5, page.text_content("#qStatus"))
        ctx.close()

        # ?seed= repeats the draw
        draws = []
        for seed in (5, 5, 6):
            c = browser.new_context(); pg = new_page(c, errors)
            pg.goto(URL + f"?seed={seed}"); pg.wait_for_selector("#startBtn:not([disabled])")
            start(pg, "quiz")
            draws.append((stem(pg), choices(pg)))
            c.close()
        check("?seed= repeats the draw and the choice order", draws[0] == draws[1] and draws[0] != draws[2])

        # Storage blocked
        c = browser.new_context(); pg = new_page(c, errors, block=True)
        pg.goto(URL); pg.wait_for_selector("#startBtn:not([disabled])")
        start(pg, "quiz"); pick(pg, 0); pg.click("#modeEndless"); pg.click("#modeQuiz")
        ok = st(pg)["play"] and "Answered1 / 10" in st(pg)["stats"]
        pg.reload(); pg.wait_for_selector("#startBtn:not([disabled])")
        check("storage blocked: plays and switches modes, nothing restores", ok and st(pg)["setup"])
        c.close()

        # file://
        c = browser.new_context(); pg = new_page(c, errors)
        pg.goto("file://" + os.path.join(REPO, "review/practice-questions/index.html"))
        pg.wait_for_selector("#startBtn:not([disabled])")
        start(pg, "quiz"); pick(pg, 0); pg.reload(); pg.wait_for_selector("#qNum")
        check("works from file:// (and reopens there)", st(pg)["play"], st(pg))
        c.close()
        check("step 1b: no console errors or outside requests", not errors, errors[:5])

    # ---------- Step 1c: results buttons and m:ss ----------
    def results_buttons(page):
        return page.evaluate("""() => [...document.querySelectorAll('#results > .row button')].filter(b => !b.hidden)
          .map(b => b.textContent.replace(/ \\(\\d+\\)$/, '') + '|' + b.className)""")
    if want("step1c"):
        errors = []
        for w, h in ((375, 800), (1366, 768)):
            for scheme in ("light", "dark"):
                ctx = browser.new_context(viewport={"width": w, "height": h}); page = new_page(ctx, errors)
                page.emulate_media(color_scheme=scheme)
                page.goto(URL + "?seed=3"); page.wait_for_selector("#startBtn:not([disabled])")
                # keyboard only: Start, answer with keys, submit
                page.click("#countSeg [data-count='10']")
                page.focus("#startBtn"); page.keyboard.press("Enter")
                page.wait_for_selector("#play:not([hidden])")
                for i in range(3):
                    page.keyboard.press("1"); page.wait_for_timeout(50)
                page.click("#submitBtn"); page.wait_for_selector("#submitDialog[open]")
                page.keyboard.press("Tab"); page.keyboard.press("Tab")   # Keep working → ✕? find Submit anyway
                page.focus("#submitAnywayBtn"); page.keyboard.press("Enter")
                page.wait_for_selector("#results:not([hidden])")
                btns = results_buttons(page)
                check(f"results buttons in order ({w}, {scheme})",
                      btns == ["Play again|btn", "Review answers|btn alt", "Retry missed|btn alt", "Change topics|btn ghost", "Past attempts|btn ghost"], btns)
                tiles = page.locator("#resStats .stat strong").all_text_contents()
                check(f"avg time in m:ss ({w}, {scheme})", bool(re.match(r"^\d+:\d\d$", tiles[2])), tiles)
                times = [t for t in st(page)["resTimes"] if t != "–"]
                check(f"question times in m:ss ({w}, {scheme})", all(re.match(r"^\d+:\d\d$", t) for t in times), times)
                page.screenshot(path=os.path.join(args.out, f"step1c-results-{w}-{scheme}.png"), full_page=False)
                if w == 1366 and scheme == "light":
                    # Tab order through the results buttons
                    page.focus("#againBtn")
                    order = []
                    for i in range(4):
                        order.append(page.evaluate("document.activeElement.id")); page.keyboard.press("Tab")
                    check("Tab moves through the buttons", order == ["againBtn", "reviewBtn", "retryBtn", "changeBtn"], order)
                    page.focus("#againBtn"); page.keyboard.press("Enter")
                    s = st(page)
                    check("Play again: a new 10-question quiz at once, no ask", s["play"] and s["qNum"] == "Question 1 of 10" and "Answered0 / 10" in s["stats"] and not s["confirm"], s)
                    # Endless: Play again stays in Endless
                    page.click("#modeEndless"); start(page, "endless"); pick(page, 0); page.click("#finishBtn")
                    page.wait_for_selector("#results:not([hidden])")
                    page.click("#againBtn")
                    s = st(page)
                    check("Endless Play again starts a new Endless session", s["play"] and s["mode"] == "Endless" and "Answered0" in s["stats"], s)
                    page.click("#finishBtn"); page.wait_for_timeout(100)   # nothing answered: back to setup
                    page.click("#modeQuiz"); page.click("#quitBtn")
                    start(page, "quiz", 25); page.keyboard.press("1"); page.click("#submitBtn"); page.click("#submitAnywayBtn")
                    page.wait_for_selector("#results:not([hidden])")
                    page.click("#changeBtn"); page.wait_for_timeout(300)
                    s = st(page)
                    check("Change topics: setup with the picker open", s["setup"] and page.is_visible("dialog.tp-dialog[open]"), s)
                    page.keyboard.press("Escape"); page.wait_for_timeout(200)
                    check("closing the picker leaves focus on Choose topics", page.evaluate("document.activeElement.id") == "topicsBtn")
                ctx.close()
        check("step 1c: no console errors or outside requests", not errors, errors[:5])

    # ---------- Step 1d: finished results ----------
    RKEY = "appsych.results.practice-questions"
    def right(page):
        """Click the correct choice (looked up in the bank by the stem on screen)."""
        page.evaluate("""() => { const stem = document.getElementById('stem').textContent;
          const q = APPSYCH_TOPICS.questions().find(x => x.stem === stem);
          document.querySelector('#choices button[data-orig="' + q.answer + '"]').click(); }""")
    def wrong(page):
        page.evaluate("""() => { const stem = document.getElementById('stem').textContent;
          const q = APPSYCH_TOPICS.questions().find(x => x.stem === stem);
          document.querySelector('#choices button.choice:not([data-orig="' + q.answer + '"])').click(); }""")
    def rdata(page):
        raw = page.evaluate(f"localStorage.getItem('{RKEY}')")
        return json.loads(raw)["data"] if raw else None
    def line(page): return page.text_content("#resLine") if page.is_visible("#resLine") else ""
    def submit(page):
        page.click("#submitBtn")
        if page.is_visible("#submitDialog[open]") or page.wait_for_timeout(100) or page.is_visible("#submitDialog[open]"):
            page.click("#submitAnywayBtn")
        page.wait_for_selector("#results:not([hidden])")
    def quiz_of(page, n):
        page.click("#modeQuiz"); page.fill("#countInput", str(n)); page.click("#startBtn")
        page.wait_for_selector("#play:not([hidden])")

    if want("step1d"):
        errors = []
        ctx = browser.new_context(viewport={"width": 1366, "height": 768}); page = new_page(ctx, errors)
        page.goto(URL); page.wait_for_selector("#startBtn:not([disabled])")
        check("results icon shows", page.is_visible("[data-ui=results]"))
        quiz_of(page, 2); submit(page)
        l1 = line(page)
        check("first quiz: the line, no New best!", l1 == "Best score (Quiz): 0% (0 / 2) · Finished (Quiz): 1", l1)
        check("Past attempts shows", page.is_visible("#pastBtn"))
        page.click("#againBtn"); right(page); page.click("#nextBtn"); right(page); submit(page)
        l2 = line(page)
        check("a better score says New best!", l2 == "Best score (Quiz): 100% (2 / 2) · New best! · Finished (Quiz): 2", l2)
        page.click("#againBtn"); wrong(page); page.click("#nextBtn"); right(page); submit(page)
        l3 = line(page)
        check("a worse score keeps the best", l3 == "Best score (Quiz): 100% (2 / 2) · Finished (Quiz): 3", l3)
        n3 = len(rdata(page)["attempts"])
        page.click("#retryBtn"); right(page); page.click("#submitBtn"); page.wait_for_selector("#results:not([hidden])")
        check("Retry missed doesn't record again", len(rdata(page)["attempts"]) == n3 and line(page) == l3, (len(rdata(page)["attempts"]), line(page)))
        page.reload(); page.wait_for_selector("#results:not([hidden])")
        check("a reload at results doesn't record again, line kept", len(rdata(page)["attempts"]) == n3 and line(page) == l3, line(page))
        page.click("#againBtn"); right(page); page.click("#quitBtn"); page.wait_for_timeout(100)
        qt = page.text_content("#appsych-confirm .modal-body p")
        check("quit dialog mentions results", qt == "Your answers won't be kept or added to your results.", qt)
        page.click("#appsych-confirm .modal-actions .btn"); page.wait_for_timeout(150)
        check("a quit records nothing", len(rdata(page)["attempts"]) == n3)

        # Endless, with a hint
        page.click("#modeEndless"); start(page, "endless")
        page.click("#hintBtn"); right(page); page.click("#nextBtn"); wrong(page); page.click("#finishBtn")
        page.wait_for_selector("#results:not([hidden])")
        l4 = line(page)
        check("Endless: its own line, with hints", l4 == "Best score (Endless): 50% (1 / 2) with hints · Finished (Endless): 1 (1 with hints)", l4)
        a = rdata(page)["attempts"][0]
        check("attempt fields", a["setting"] == "endless" and a["score"] == {"r": 1, "n": 2} and len(a["qs"]) == 2 and a["topics"] == "All topics"
              and a["qs"][0]["ok"] == 1 and a["qs"][1]["ok"] == 0 and isinstance(a["time"], int) and a.get("hints") is True, a)

        # The window: rows, Review, keyboard
        page.focus("[data-ui=results]"); page.keyboard.press("Enter"); page.wait_for_selector("#appsych-results[open]")
        rows = page.locator("#appsych-results table").nth(2).locator("tbody tr").count()
        heads = page.locator("#appsych-results table").nth(2).locator("th").all_text_contents()
        check("window: past attempts with Score, Time, Topics", rows == 4 and heads == ["Date", "Setting", "Score", "Time", "Topics", "Review"], (rows, heads))
        page.locator("#appsych-results .rs-open").first.click()
        nq = page.locator("#appsych-results .rv-q").count()
        txt = page.text_content("#appsych-results .rs-review")
        check("Review rebuilds each question with the pick and answer", nq == 2 and "Your answer: correct" in txt and "Your answer: incorrect" in txt and "Explanation:" in txt and "updated since" not in txt, (nq, txt[:200]))
        page.screenshot(path=os.path.join(args.out, "step1d-review-1366.png"))
        page.keyboard.press("Escape"); page.wait_for_timeout(150)
        check("Escape closes the window, focus back on the icon", not page.is_visible("#appsych-results[open]") and page.evaluate("document.activeElement.getAttribute('data-ui')") == "results")

        # A session in progress, then Clear history leaves it
        page.click("#againBtn"); right(page)
        page.click("[data-ui=results]"); page.wait_for_selector("#appsych-results[open]")
        page.click("#appsych-results .modal-actions .btn"); page.wait_for_timeout(150)
        page.click("#appsych-confirm .modal-actions .btn"); page.wait_for_timeout(200)
        check("Clear history empties results, keeps the session", rdata(page) is None and saved(page)["sessions"]["endless"] is not None, rdata(page))
        page.keyboard.press("Escape")
        ctx.close()

        # An edited question shows the note; Endless keeps its last 100
        ctx = browser.new_context(viewport={"width": 375, "height": 800}); page = new_page(ctx, errors)
        qsrc = open(os.path.join(REPO, "shared/data/questions.js"), encoding="utf-8").read()
        DOUBLE = "\n(function(){var Q=window.APPSYCH_QUESTIONS,n=Q.length;for(var i=0;i<n;i++){var c=Object.assign({},Q[i]);c.id=Q[i].id+'-x';Q.push(c);}})();\n"
        page.route("**/shared/data/questions.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=qsrc + DOUBLE))
        page.goto(URL + "?mode=endless"); page.wait_for_selector("#startBtn:not([disabled])")
        page.click("#startBtn"); page.wait_for_selector("#play:not([hidden])")
        for i in range(101):
            page.keyboard.press("1"); page.click("#nextBtn")
        page.click("#finishBtn"); page.wait_for_selector("#results:not([hidden])")
        a = rdata(page)["attempts"][0]
        check("Endless with more than 100 answers keeps 100", len(a["qs"]) == 100 and a["score"]["n"] == 101, (len(a["qs"]), a["score"]))
        edited_id = a["qs"][0]["id"]
        page.unroute("**/shared/data/questions.js")
        EDIT = "\n(function(){var Q=window.APPSYCH_QUESTIONS;for(var i=0;i<Q.length;i++) if(Q[i].id===%s){Q[i]=Object.assign({},Q[i],{stem:Q[i].stem+' (edited)'});}})();\n" % json.dumps(edited_id)
        page.route("**/shared/data/questions.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=qsrc + DOUBLE + EDIT))
        page.reload(); page.wait_for_selector("#results:not([hidden])")
        page.click("#pastBtn"); page.wait_for_selector("#appsych-results[open]")
        page.locator("#appsych-results .rs-open").first.click()
        notes = page.locator("#appsych-results .rv-note").all_text_contents()
        check("an edited question says it has been updated", notes.count("This question has been updated since your attempt.") == 1, notes[:3])
        for scheme in ("light", "dark"):
            page.emulate_media(color_scheme=scheme)
            page.click("#appsych-results .rs-back"); page.wait_for_timeout(100)
            page.screenshot(path=os.path.join(args.out, f"step1d-window-375-{scheme}.png"))
            sw = page.evaluate("document.querySelector('#appsych-results').scrollWidth <= document.querySelector('#appsych-results').clientWidth + 1")
            check(f"the window fits at 375 ({scheme})", sw)
            page.locator("#appsych-results .rs-open").first.click()
        page.keyboard.press("Escape")
        page.emulate_media(color_scheme="light")
        page.close()
        ctx.close()

        # ?seed= test run; storage blocked
        ctx = browser.new_context(viewport={"width": 1366, "height": 768}); page = new_page(ctx, errors)
        page.goto(URL + "?seed=4"); page.wait_for_selector("#startBtn:not([disabled])")
        quiz_of(page, 2); submit(page)
        check("?seed= shows the test run line, saves nothing", line(page) == "Test run: results not saved." and rdata(page) is None, line(page))
        page.screenshot(path=os.path.join(args.out, "step1d-results-1366.png"))
        ctx.close()
        ctx = browser.new_context(); page = new_page(ctx, errors, block=True)
        page.goto(URL); page.wait_for_selector("#startBtn:not([disabled])")
        quiz_of(page, 2); submit(page)
        check("storage blocked: no icon, line or Past attempts", not page.is_visible("[data-ui=results]") and not line(page) and not page.is_visible("#pastBtn"))
        ctx.close()
        check("step 1d: no console errors or outside requests", not errors, errors[:5])

    browser.close()

print(("FAILED: " + str(fails)) if fails else "ALL PASSED")
sys.exit(1 if fails else 0)
