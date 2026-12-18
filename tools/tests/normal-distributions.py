"""Normal Distributions checks (unit-0/normal-distributions/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:
  python3 tools/tests/normal-distributions.py --base http://localhost:8000 --out /tmp/nd-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Covers: the default mode and the address (?mode, ?rows, ?chapter taken out after use); the start
cover and the sound dialog (asked at the first play until a choice is saved; Escape; both answers),
real-time play, pausing under a popover, Space and the arrow keys; stopping at each slide's end
(Next highlighted, a click on the stage goes on), the idle nudge (Next, a turn's action button,
never answer choices, the longer wait on the prediction, the steady ring under reduced motion), a
slide's lead-in and a line's pause; each kind of Your turn
with real clicks (Drop 20, the path buttons, the prediction sketch by mouse, keyboard and touch,
the number tiles, a choice question, the quiz and its review buttons); saved progress across a reload and
Start over; the Chapters list; a walk through every slide with the dev tools at 1366 and 375 in
light and dark (screenshots); the Sandbox; narration audio (sound off at first, Turn sound on in the dialog, pausing, the next line, a lead-in slide,
sound off and on, pace, the spoken Your turn (its intro, then its prompt; one without an intro goes straight to its prompt), a later prompt in it and a spoken conclusion (the nudge waits for it; leaving the slide cuts it off); spoken feedback (every question and feedback text has a recording; an answer speaks its opener, then its feedback; a new answer cuts it off; a prompt waits for feedback; the quick check's questions, and its last feedback before the score)); the 1,000 beads
being a typical batch; storage blocked; reduced motion; file://; sideways
overflow from 320 to 1000; touch targets; no console errors or outside requests.
The stage's motion: the old picture goes out before the new one is set (bars shrink, a board's
rows change only once they're gone, a chart fades and the next one's bars grow), the first line
waits for it, a slide opened while paused or under reduced motion is set at once, a slide that
keeps the last picture (2-2 after 2-1) leaves its bars alone; 2-1's boxes and its Common and Rare
areas; 3-1's number tiles (sliding in, lit, crossed off, ringed, the results and the arithmetic); in the walks, stage labels of at least 13px on a laptop (11px on a phone), none overlapping
and none outside the stage.
The lesson's clock is stepped by hand with __nd.player.advance(ms) (?dev), so the walk is fast.
"""
import argparse, json, os, re, subprocess, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/nd-shots")
ap.add_argument("--quick", action="store_true", help="skip the screenshot walks")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/unit-0/normal-distributions/"
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

# Known and fine: the sketch's columns (one drag surface; each bin is a slider for the keyboard).
# (At 375px slide 3-2's seven score tiles are 42px wide; only at 320px are they narrower, about
# 34px by 48px, to stay in one row. The walks below don't go that narrow.)
KNOWN_SMALL = re.compile(r"^(sk-col \d+ \d+)$")
fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail != "" else ""))

def new_page(ctx, errors):
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def state(page): return page.evaluate("__nd.player.state()")
def adv(page, ms): page.evaluate(f"__nd.player.advance({ms})")
def is_op(src, kind): return re.match(r"^opener-%s(-\d+)?\.mp3$" % kind, src or "") is not None
def wait_op(page, kind, ms=2000): page.wait_for_function("/^opener-%s(-\\d+)?\\.mp3$/.test(__nd.player.state().audio.src)" % kind, timeout=ms); page.wait_for_timeout(100); return state(page)["audio"]["src"]
def wait_src(page, src, ms=8000): page.wait_for_function("__nd.player.state().audio.src === '%s'" % src, timeout=ms); page.wait_for_timeout(150)
def goto(page, sid): page.evaluate(f"__nd.player.go(__nd.player.indexOf('{sid}'))")
def start(page, sound=False, tap=False):
    """Press the start cover's play button and answer the sound dialog if it asks."""
    press = page.tap if tap else page.click
    press("#lStart [data-start]"); page.wait_for_timeout(150)
    if page.locator("#appsych-sound").is_visible():
        press("#appsych-sound [data-sound=%s]" % ("on" if sound else "off")); page.wait_for_timeout(150)
def to_turn(page, sid):
    """Open a slide and step its lead-in and narration to the Your turn (or the slide's end)."""
    goto(page, sid)
    for _ in range(160):
        if state(page)["phase"] not in ("lead", "lines"): break
        adv(page, 500)
def live_go(page, sid):
    """Go to a slide the way a playing lesson does (the stage changes over), then hold the clock so
    only adv() moves it."""
    page.evaluate(f"__nd.player.play(); __nd.player.go(__nd.player.indexOf('{sid}')); __nd.player.pause()")
def bars(page, svg="#lHist"):
    """The height of each bar drawn in a histogram (the lesson's under the board, or #lChart)."""
    return page.evaluate("s => [...document.querySelectorAll(s + ' g[filter] > path[fill^=rgba]')].map(p => Math.round(p.getBBox().height))", svg)
# Stage labels: the smallest size, pairs that overlap, and any outside the stage
LABELS = """() => {
  const els = [...document.querySelectorAll('#lChart text, #lHist text')].filter(t => { if (!t.textContent.trim()) return false; let a = 1; for (let e = t; e && e.tagName !== 'svg'; e = e.parentNode) a *= +(e.getAttribute('opacity') ?? 1); const s = t.closest('svg'); return a > 0.05 && !s.hasAttribute('hidden') && s.getBoundingClientRect().width > 0; });
  const b = els.map(t => { const r = t.getBoundingClientRect(); return { s: t.textContent, x0: r.left, x1: r.right, y0: r.top + 2, y1: r.bottom - 2, fs: +t.getAttribute('font-size') }; });
  const hits = [], W = document.querySelector('.wrap.stage').getBoundingClientRect();
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) if (b[i].x0 < b[j].x1 - 1 && b[j].x0 < b[i].x1 - 1 && b[i].y0 < b[j].y1 && b[j].y0 < b[i].y1) hits.push(b[i].s + ' | ' + b[j].s);
  return { min: b.length ? Math.min(...b.map(x => x.fs)) : 99, hits, out: b.filter(x => x.x0 < W.left - 1 || x.x1 > W.right + 1).map(x => x.s) };
}"""
def nudged(page): return page.evaluate("[...document.querySelectorAll('.ls-nudge')].map(e => e.textContent.trim() || e.getAttribute('aria-label'))")
def fb(page): return page.inner_text(".ls-fb") if page.locator(".ls-fb").is_visible() else ""
def total(page): return page.evaluate("__nd.lesson.board.state().total")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    errors = []

    # ---------- Start, play, pause, keys ----------
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)
    page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
    check("opens in the Lesson with no ?mode", "mode=" not in page.url and page.locator("#lessonView").is_visible() and not page.locator("#sandboxView").is_visible())
    check("start button shows, lesson not playing", page.locator("#lStart").is_visible() and not state(page)["playing"], page.inner_text(".ls-start-text"))
    check("the start cover has one button and a note that the lesson is narrated", page.locator("#lStart button").count() == 1 and page.inner_text(".ls-start-note") == "This lesson is narrated.")
    box = page.locator("#lPanel").bounding_box()
    check("the stage panel fits a 768px-tall window", box["y"] + box["height"] <= 768, round(box["y"] + box["height"]))
    page.click("#lStart [data-start]"); page.wait_for_timeout(300)
    check("the first play asks about sound: a dialog, focus on Turn sound on, lesson not started", page.locator("#appsych-sound").is_visible() and page.evaluate("document.activeElement.textContent") == "Turn sound on" and not state(page)["started"] and state(page)["covered"])
    page.screenshot(path=os.path.join(args.out, "sound-dialog.png"))
    page.keyboard.press("Escape"); page.wait_for_timeout(300)
    check("Escape closes it with no choice: not started, nothing saved, focus back on the play button", not page.locator("#appsych-sound").is_visible() and page.locator("#lStart").is_visible() and not state(page)["started"]
          and page.evaluate("APPSYCH_UI.sound.chosen()") is False and page.evaluate("document.activeElement.hasAttribute('data-start')"))
    page.click("#lStart [data-start]"); page.wait_for_timeout(300); page.click("#appsych-sound [data-sound=off]"); page.wait_for_timeout(300)
    check("Continue without sound: saved as off, the lesson plays, focus on the bar's play button", page.evaluate("JSON.parse(localStorage.getItem('appsych.sound')).data") is False and page.get_attribute("[data-ui=sound]", "aria-pressed") == "false"
          and state(page)["playing"] and page.evaluate("document.activeElement.classList.contains('ls-play')"))
    page.keyboard.press("ArrowRight"); page.wait_for_timeout(100)
    check("the right arrow works with focus on the play button", state(page)["slide"] == "1-2")
    page.keyboard.press("ArrowLeft"); page.wait_for_timeout(4800)   # the change-over, 1-1's lead (1.5 s), then the first beads' fall
    check("the opening drop never shows the latest bead's path", page.evaluate("__nd.lesson.board.view.latest") is False)
    check("plays in real time after Start (beads fall)", state(page)["playing"] and total(page) > 0 and not page.locator("#lStart").is_visible(), total(page))
    page.click("[data-ui=settings]"); page.wait_for_timeout(300)
    t0 = total(page); page.wait_for_timeout(900)
    check("a popover pauses the clock", state(page)["covered"] and total(page) == t0, t0)
    page.keyboard.press("Escape"); page.wait_for_timeout(600)
    check("closing it resumes", not state(page)["covered"] and total(page) > t0)
    page.locator("main").click(position={"x": 5, "y": 5}); page.evaluate("document.activeElement.blur()")
    page.keyboard.press("Space"); page.wait_for_timeout(100)
    check("Space pauses", not state(page)["playing"])
    page.keyboard.press("ArrowRight"); page.wait_for_timeout(100)
    check("the right arrow goes to the next step", state(page)["slide"] == "1-2")
    page.keyboard.press("ArrowLeft"); page.wait_for_timeout(100)
    check("the left arrow goes back", state(page)["slide"] == "1-1")

    # ---------- Your turns with real clicks ----------
    to_turn(page, "1-2")
    page.click(".ls-body .btn"); page.wait_for_timeout(200)
    check("a Your-turn click resumes a paused lesson", state(page)["playing"])
    page.wait_for_timeout(5500)
    check("Drop 20: feedback uses the counts", total(page) == 20 and re.search(r"You got \d+ on the left and \d+ on the right", fb(page)) is not None, fb(page)[:60])
    check("Continue shows after a turn", page.locator(".ls-continue").is_visible())
    page.evaluate("__nd.player.pause()")

    to_turn(page, "1-3")
    chips = page.locator(".path-chips .ls-choice")
    chips.nth(0).click(); adv(page, 1200)
    check("path buttons: an outside path is marked wrong", "outside bin" in fb(page) and "wrong" in chips.nth(0).get_attribute("class"))
    chips.nth(1).click(); adv(page, 1200); chips.nth(2).click(); adv(page, 2500)
    check("path buttons: both middle paths finish the turn", state(page)["phase"] == "end" and "Two paths lead to the middle bin" in fb(page))
    check("then the bins show 1, 2, 1 paths", page.evaluate("__nd.lesson.board.state().bins.join()") == "1,2,1")

    to_turn(page, "1-5"); adv(page, 10000)   # the prompt's reading time
    sk = page.locator("#lSketch").bounding_box()
    check("sketch area sits over the histogram's plot", sk is not None and sk["width"] > 200 and sk["height"] >= 100, sk)
    check("Drop 1,000 waits for a sketch", page.locator(".ls-actions .btn").first.is_disabled())
    page.mouse.move(sk["x"] + 5, sk["y"] + sk["height"] - 8); page.mouse.down()
    for k in range(11):
        f = [0.05, 0.1, 0.25, 0.5, 0.8, 1, 0.8, 0.5, 0.25, 0.1, 0.05][k]
        page.mouse.move(sk["x"] + (k + 0.5) * sk["width"] / 11, sk["y"] + sk["height"] * (1 - f) + 2, steps=3)
    page.mouse.up()
    n_set = page.evaluate("[...document.querySelectorAll('#lSketch .sk-col')].filter(c => +c.getAttribute('aria-valuenow') > 0).length")
    check("dragging across the bins sets every bar", n_set == 11 and not page.locator(".ls-actions .btn").first.is_disabled(), n_set)
    page.evaluate("__nd.player.pause()"); adv(page, 13000); early = nudged(page); adv(page, 2600)
    check("the prediction's Drop button waits 15 s before it pulses", early == [] and nudged(page) == ["Drop 1,000"], (early, nudged(page)))
    page.locator("#lSketch .sk-col").nth(5).focus(); page.keyboard.press("Home"); page.keyboard.press("ArrowUp")
    check("a bar can be set from the keyboard", page.locator("#lSketch .sk-col").nth(5).get_attribute("aria-valuenow") == "13", page.locator("#lSketch .sk-col").nth(5).get_attribute("aria-valuenow"))
    page.keyboard.press("End")
    page.screenshot(path=os.path.join(args.out, "sketch.png"))
    page.click(".ls-actions .btn >> nth=0"); adv(page, 16000)
    check("Drop 1,000: prediction feedback", total(page) == 1000 and "Your prediction matches" in fb(page), fb(page)[:50])
    b = page.evaluate("__nd.lesson.board.state().bins")
    check("the 1,000 beads are a typical batch (peak in bin 5, even sides)", b.index(max(b)) == 5 and abs(b[4] - b[6]) <= 15 and abs(b[3] - b[7]) <= 12, b)
    saved = page.evaluate("JSON.parse(localStorage.getItem('appsych.normal-distributions.progress')).data")
    check("progress saved with the 1,000 beads", saved["data"]["big"]["total"] == 1000 and saved["slide"] == "1-5", saved["slide"])
    page.reload(); page.wait_for_timeout(400)
    check("reload carries on at the saved slide, paused, no ask", state(page)["slide"] == "1-5" and not state(page)["playing"] and page.inner_text(".ls-start-text") == "Continue the lesson")
    page.click("#lStart [data-start]"); page.wait_for_timeout(200)
    check("a saved sound choice isn't asked again", not page.locator("#appsych-sound").is_visible() and state(page)["playing"])
    page.evaluate("__nd.player.pause()")
    goto(page, "2-1")
    check("a slide with a lead-in shows the stage first: no line yet", state(page)["phase"] == "lead" and page.locator(".ls-line").count() == 0 and page.locator("#lChart path, #lChart rect").count() > 5)
    adv(page, 2250); still = state(page)["phase"]; adv(page, 200)
    check("the first line comes after the lead (2.35 s when the slide is opened paused)", still == "lead" and state(page)["phase"] == "lines" and state(page)["line"] == 0)
    check("later slides reuse the saved beads", page.evaluate("__nd.lesson.stage.getData().big.bins.join()") == ",".join(str(x) for x in saved["data"]["big"]["bins"]))

    # ---------- Stopping at a slide's end, the idle nudge, a line's pause ----------
    to_turn(page, "2-2")
    check("a slide stops at its end: Next takes the play button's look", state(page)["phase"] == "end" and "ls-end" in page.get_attribute("#lBar", "class") and "ls-go" in page.get_attribute("#lPanel", "class"))
    adv(page, 4500); early = nudged(page); adv(page, 30000); page.wait_for_timeout(350)
    w = page.evaluate("[document.querySelector('#lBar .ls-play').offsetWidth, document.querySelector('#lBar [data-act=next]').offsetWidth]")
    check("nothing moves on by itself (30 s later, same slide); Next is the wide button", state(page)["slide"] == "2-2" and w == [40, 56], w)
    check("Next pulses after 5 s without input, not before", early == [] and nudged(page) == ["Next step"], (early, nudged(page)))
    page.screenshot(path=os.path.join(args.out, "slide-end.png"))
    page.keyboard.press("Shift"); off = nudged(page); adv(page, 5200)
    check("a key press stops the pulse and restarts the wait", off == [] and nudged(page) == ["Next step"])
    box = page.locator("#lPanel").bounding_box()
    page.mouse.click(box["x"] + 30, box["y"] + 30); page.wait_for_timeout(100)
    check("a click on the stage goes on from a slide's end", state(page)["slide"] == "3-1" and "ls-end" not in page.get_attribute("#lBar", "class"))
    page.mouse.click(box["x"] + 30, box["y"] + 30); page.wait_for_timeout(100)
    check("but does nothing in the middle of a slide", state(page)["slide"] == "3-1")
    to_turn(page, "1-2"); adv(page, 7500); early = nudged(page); adv(page, 1200)
    check("a turn's action button pulses after its prompt's reading time and 5 s", early == [] and nudged(page) == ["Drop 20"], (early, nudged(page)))
    to_turn(page, "4-3"); adv(page, 60000)
    check("answer choices never pulse", state(page)["phase"] == "turn" and nudged(page) == [])
    page.evaluate("__nd.player.auto()"); adv(page, 100); early = nudged(page); adv(page, 40000)
    check("after a turn, Continue pulses once its feedback has had its reading time", early == [] and nudged(page) == ["Continue"] and state(page)["phase"] == "end", nudged(page))
    ms = page.evaluate("(s => { s.lines[0].pause = 2000; return s.lines[0].ms; })(__nd.lesson.slides[__nd.player.indexOf('3-3')])")
    page.evaluate("__nd.player.pause()")   # paused: the slide is set at once, so the line starts now
    goto(page, "3-3"); adv(page, ms + 1900); still = state(page)["line"]; adv(page, 200)
    check("a line's pause is added after its time", still == 0 and state(page)["line"] == 1, ms)
    page.evaluate("delete __nd.lesson.slides[__nd.player.indexOf('3-3')].lines[0].pause")
    slides = page.evaluate("__nd.lesson.slides.map(s => [s.id, s.lead || 0, s.lines.map(l => l.pause || 0)])")
    got = {s[0]: [s[1]] + s[2] for s in slides if s[1] or any(s[2])}
    want = {"1-1": [1500, 0, 0, 1200, 0], "1-2": [1000, 0, 0], "1-3": [800, 0, 0, 0, 0, 0], "1-4": [0, 800, 0, 0, 0, 0], "2-1": [2350, 0, 0, 0, 0, 0], "2-2": [0, 800, 0, 0, 800, 0],
            "3-1": [0, 0, 800, 0, 800, 0, 0, 800, 0, 0, 800, 0], "3-3": [0, 0, 1000, 0], "3-4": [0, 0, 0, 1200, 0], "3-5": [800, 0, 600, 600, 0], "3-6": [0, 0, 1200, 0, 0], "3-7": [0, 0, 800, 800, 0], "4-1": [800, 0], "4-2": [0, 0, 1000, 0, 0], "4-3": [1200, 0, 800, 1000]}
    check("the leads and pauses are set", got == want, {k: v for k, v in got.items() if want.get(k) != v})

    # ---------- The stage's motion between slides ----------
    page.evaluate("__nd.player.pause()")
    goto(page, "1-1"); adv(page, 14000)
    h0 = bars(page)
    live_go(page, "5-2")
    st0 = state(page); adv(page, 150); h1 = bars(page); rows1 = page.evaluate("__nd.lesson.board.state().n")
    check("leaving a slide, the old bars shrink first and the first line waits", st0["phase"] == "lead" and page.locator(".ls-line").count() == 0 and len(h1) == len(h0) and 0 < max(h1) < max(h0) * 0.8, (max(h0), max(h1)))
    adv(page, 200)
    check("then they are gone, before a new bead lands (5-2 drops at once)", bars(page) == [] and total(page) == 0, bars(page))
    adv(page, 100)
    check("and the first line starts (5-2 has no lead)", state(page)["phase"] == "lines" and state(page)["line"] == 0)
    goto(page, "1-1"); adv(page, 14000)
    live_go(page, "1-2"); adv(page, 150); mid = page.evaluate("__nd.lesson.board.state().n"); adv(page, 200)
    check("the rows change only once the bars are gone (1-1 to 1-2)", mid == 10 and page.evaluate("__nd.lesson.board.state().n") == 1 and bars(page) == [], mid)
    goto(page, "1-1"); adv(page, 14000)
    goto(page, "1-2")
    check("a slide opened while the lesson is paused is set at once", page.evaluate("__nd.lesson.board.state().n") == 1 and bars(page) == [])
    live_go(page, "3-4"); adv(page, 150); op1 = page.evaluate("+getComputedStyle(document.querySelector('#lBoard')).opacity"); adv(page, 200)
    op2 = page.evaluate("+getComputedStyle(document.querySelector('#lChart')).opacity"); adv(page, 400)
    check("a board fades out and the chart fades in; then the first line (3-4 has no lead)", 0 < op1 < 1 and op2 < 0.5 and page.evaluate("getComputedStyle(document.querySelector('#lChart')).opacity") == "1" and state(page)["phase"] == "lines", (op1, op2))
    goto(page, "1-5"); live_go(page, "2-1"); adv(page, 450); g1 = bars(page, "#lChart"); adv(page, 400); g2 = bars(page, "#lChart")
    check("a histogram's bars grow as it comes in", len(g1) >= 9 and max(g1) < max(g2) * 0.7, (max(g1) if g1 else 0, max(g2)))
    adv(page, 2000); still = state(page)["phase"]; adv(page, 300)   # 0.65 s to change over, then the 2.35 s lead
    check("the lead counts from when the stage is idle (2-1: the first line about 3 s after Next)", still == "lead" and state(page)["phase"] == "lines")
    def boxes(): return page.locator("#lChart path[pathLength]").count()
    def zone_words(): return page.evaluate("[...document.querySelectorAll('#lChart text')].filter(t => /^(Common|Rare)$/.test(t.textContent)).map(t => t.textContent).sort().join()")
    while state(page)["line"] < 2: adv(page, 250)
    adv(page, 800); b_axis = boxes(); lit = page.evaluate("[...document.querySelectorAll('#lChart text')].filter(t => t.textContent === 'Bin number')[0].getAttribute('font-weight')")
    while state(page)["line"] < 3: adv(page, 250)
    adv(page, 800); b_bar = boxes(); label = page.evaluate("[...document.querySelectorAll('#lChart text')].filter(t => /^[\\d,]+ beads$/.test(t.textContent)).map(t => t.textContent).join()")
    check("2-1: a box draws around the bottom axis, then around one bar with its count", b_axis == 1 and lit == "700" and b_bar == 1 and label == page.evaluate("__nd.lesson.stage.getData().big.bins[4].toLocaleString('en-US')") + " beads", (b_axis, lit, b_bar, label))
    while state(page)["line"] < 4: adv(page, 250)
    adv(page, 1500); z0 = zone_words(); adv(page, 900); z1 = zone_words(); adv(page, 1200); z2 = zone_words()
    check("2-1: the areas light up as they're named: Common, then Rare on both sides", (z0, z1, z2) == ("", "Common", "Common,Rare,Rare") and boxes() == 0, (z0, z1, z2))
    adv(page, 6000); k0 = bars(page, "#lChart")
    live_go(page, "2-2"); adv(page, 150); k1 = bars(page, "#lChart"); adv(page, 200)
    check("a slide that keeps the last picture leaves its bars alone (2-2 after 2-1) and takes back the highlights", k1 == k0 and bars(page, "#lChart") == k0 and zone_words() == "" and state(page)["phase"] == "lines", (max(k0), max(k1) if k1 else 0))
    to_turn(page, "3-7")
    over = page.evaluate("""() => { const t = [...document.querySelectorAll('#lChart text')].filter(x => x.textContent === '84% of scores')[0], c = document.querySelector('#lChart path[stroke^="url"]'); return !!t && !!(c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING); }""")
    check("3-7: the shaded area's label is drawn over the curve, not under it", over)

    # 3-1: the number tiles. The marks are CSS classes (their transitions run in real time).
    TILES = "() => ({ t: [...document.querySelectorAll('#lExtra .tile')].map(e => e.textContent + (['wait', 'hot', 'off', 'mid'].filter(c => e.classList.contains(c))[0] || '')).join(' '), r: [...document.querySelectorAll('#lExtra .res')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '')).join(' '), eq: [...document.querySelectorAll('#lExtra .eq')].map(e => e.textContent.trim()).join(' | '), chart: document.querySelector('#lChart').hasAttribute('hidden') })"
    def line(n):
        for _ in range(400):
            if state(page)["line"] >= n or state(page)["phase"] != "lines": break
            adv(page, 100)
    page.evaluate("__nd.player.pause()"); goto(page, "3-1"); t0 = page.evaluate(TILES)
    check("3-1 opens with the tiles out of sight, three empty results and no chart", t0["t"] == "1wait 1wait 2wait 4wait 7wait" and t0["r"] == "Mode? Median? Mean?" and t0["chart"], t0)
    line(1); adv(page, 300); part = page.evaluate(TILES)["t"]; adv(page, 600); t1 = page.evaluate(TILES)
    check("3-1: the tiles slide in one after another", part.count("wait") in (2, 3, 4) and "wait" not in t1["t"], part)
    line(3); adv(page, 100); t3 = page.evaluate(TILES); adv(page, 2000); t3b = page.evaluate(TILES)
    check("3-1: the two 1s light, then Mode fills in", t3["t"] == "1hot 1hot 2 4 7" and t3["r"] == "Mode?* Median? Mean?" and t3b["r"] == "Mode1* Median? Mean?", (t3, t3b["r"]))
    line(5); adv(page, 1000); t5 = page.evaluate(TILES)["t"]; adv(page, 1300); t5b = page.evaluate(TILES)["t"]
    check("3-1: one pair is crossed off, then the next", t5 == "1off 1 2 4 7off" and t5b == "1off 1off 2 4off 7off", (t5, t5b))
    line(6); adv(page, 100); t6 = page.evaluate(TILES)["t"]; adv(page, 2500); t6b = page.evaluate(TILES)["r"]
    check("3-1: the score left is ringed, then Median fills in", t6 == "1off 1off 2mid 4off 7off" and t6b == "Mode1 Median2* Mean?", (t6, t6b))
    line(8); adv(page, 100); t8 = page.evaluate(TILES); line(9); adv(page, 1300); t9 = page.evaluate(TILES)["eq"]
    check("3-1: the tiles rest and the sum is written, then the division", t8["t"] == "1 1 2 4 7" and t8["eq"].strip() == "1 + 1 + 2 + 4 + 7 = 15 |" and t9 == "1 + 1 + 2 + 4 + 7 = 15 | 15 ÷ 5 = 3", (t8, t9))
    line(10); adv(page, 100)
    check("3-1 ends with all three results lit", page.evaluate(TILES)["r"] == "Mode1* Median2* Mean3*", page.evaluate(TILES)["r"])
    page.wait_for_timeout(500); page.screenshot(path=os.path.join(args.out, "tiles-3-1.png"))

    to_turn(page, "3-2")
    tiles = page.locator("#lExtra button.tile")
    check("3-2: seven tiles, Mode is the lit result", tiles.count() == 7 and page.evaluate(TILES)["r"] == "Mode?* Median? Mean?", page.evaluate(TILES)["r"])
    tiles.nth(0).click()
    check("tiles: a wrong mode tap gives a hint", "most often" in fb(page))
    tiles.nth(2).click(); t = page.evaluate(TILES)
    check("tiles: the right mode tap lights both 2s and fills in Mode", t["t"] == "1 2hot 2hot 3 4 6 10" and t["r"] == "Mode2 Median?* Mean?" and page.inner_text(".ls-prompt") == "Now tap the median.", t)
    tiles.nth(5).click()
    check("tiles: a wrong median tap gives a hint, and the tiles rest", "Cross off one score from each end" in fb(page) and page.evaluate(TILES)["t"] == "1 2 2 3 4 6 10")
    tiles.nth(3).focus(); page.keyboard.press("Enter"); t = page.evaluate(TILES); early = page.locator(".ls-choice").count()
    check("tiles: the right median tap rings the 3 and keeps focus there; the mean isn't asked yet", t["t"] == "1 2 2 3mid 4 6 10" and t["r"] == "Mode2 Median3* Mean?" and early == 0 and page.evaluate("document.activeElement.textContent") == "3", (t, early))
    page.evaluate("__nd.player.pause()"); adv(page, 1300); adv(page, 1100); t = page.evaluate(TILES)
    check("then the mean is asked: the tiles rest and the sum is written", page.inner_text(".ls-prompt") == "Which is the mean?" and t["t"] == "1 2 2 3 4 6 10" and t["eq"] == "1 + 2 + 2 + 3 + 4 + 6 + 10 = 28 | There are 7 scores" and t["r"] == "Mode2 Median3 Mean?*", t)
    page.click(".ls-choice >> text='4.5'")
    check("mean: a wrong choice is crossed out with a hint", "Divide the total" in fb(page) and page.locator(".ls-choice.wrong").count() == 1)
    page.click(".ls-choice[data-ok]"); adv(page, 800); t = page.evaluate(TILES)
    check("mean: the right choice finishes the turn", state(page)["phase"] == "end" and "don’t have to match" in fb(page) and t["r"] == "Mode2* Median3* Mean4*" and t["eq"].endswith("28 ÷ 7 = 4"), t)
    page.wait_for_timeout(500); page.screenshot(path=os.path.join(args.out, "tiles-3-2.png"))

    to_turn(page, "5-1"); page.evaluate("__nd.player.play()")
    for _ in range(2): page.click(".ls-choice[data-ok]"); page.click(".ls-body > .btn"); page.wait_for_timeout(900)
    t = page.evaluate(TILES)
    check("the quick check's median question shows five tiles, not a chart", t["t"] == "2 4 5 7 9" and t["chart"] and t["r"] == "", t)
    page.click(".ls-choice[data-ok]"); page.click(".ls-body > .btn"); page.wait_for_timeout(900)
    check("and the next question's chart comes back", not page.evaluate(TILES)["chart"] and page.locator("#lExtra .tile").count() == 0)

    to_turn(page, "5-1")
    page.click(".ls-choice >> nth=1"); page.click(".ls-choice[data-ok]"); page.click(".ls-body > .btn")
    for _ in range(6):
        page.click(".ls-choice[data-ok]")
        if page.locator(".ls-body > .btn").first.is_visible() and state(page)["phase"] == "turn": page.click(".ls-body > .btn >> nth=0")
    check("quiz: score counts first tries", "6 of 7 correctly on the first try" in fb(page), fb(page)[-60:])
    check("quiz: a missed question gets a review button", page.locator(".ls-review-btn").count() == 1, page.locator(".ls-review-btn").first.inner_text() if page.locator(".ls-review-btn").count() else "")
    page.click(".ls-review-btn")
    check("the review button opens its slide", state(page)["slide"] == "2-2")

    # ---------- Chapters, Start over ----------
    page.click("[data-act=menu]"); page.wait_for_timeout(300)
    check("Chapters opens a dialog and pauses", page.locator("#lsMenu").is_visible() and state(page)["covered"] and page.locator("#lsMenu [aria-current]").inner_text() == "The normal curve")
    page.click("#lsMenu [data-go='10']"); page.wait_for_timeout(300)
    check("choosing a step goes there", state(page)["slide"] == "3-4" and not page.locator("#lsMenu").is_visible())
    page.click("[data-act=menu]"); page.wait_for_timeout(200); page.click("#lsMenu [data-restart]"); page.wait_for_timeout(300)
    check("Start over asks first, focus on Keep going", page.locator("#appsych-confirm").is_visible() and page.evaluate("document.activeElement.textContent") == "Keep going")
    page.keyboard.press("Escape"); page.wait_for_timeout(200)
    check("Escape keeps the place", state(page)["slide"] == "3-4")
    page.click("[data-act=menu]"); page.wait_for_timeout(200); page.click("#lsMenu [data-restart]"); page.wait_for_timeout(300)
    page.click("#appsych-confirm .btn:not(.ghost)"); page.wait_for_timeout(300)
    check("Start over clears the place and the beads", state(page)["slide"] == "1-1" and page.evaluate("__nd.lesson.stage.getData()") is None and page.locator("#lStart").is_visible())

    # ---------- ?chapter, ?mode, ?rows ----------
    page.goto(URL + "?dev&chapter=3"); page.wait_for_timeout(400)
    check("?chapter=3 starts chapter 3 and leaves the address", state(page)["slide"] == "3-1" and "chapter" not in page.url, page.url.split("/")[-1])
    page.click("#modeSandbox"); page.wait_for_timeout(200)
    check("Sandbox writes ?mode=sandbox", "mode=sandbox" in page.url and page.locator("#sandboxView").is_visible())
    page.fill("#rows", "6"); page.wait_for_timeout(200)
    check("rows writes ?rows=6", "rows=6" in page.url and page.evaluate("__nd.sandbox.state().n") == 6)
    page.click("[data-drop='100']"); page.wait_for_timeout(9000)
    check("Sandbox drops 100 and shows statistics", page.inner_text("#nBeads") == "100" and page.inner_text("#sMean") != "–", page.inner_text("#sMean"))
    page.hover("#sHist .hit >> nth=3"); page.wait_for_timeout(100)
    check("a bin's tip shows its count", page.locator("#tip").is_visible() and "Bin 3" in page.inner_text("#tip"), page.inner_text("#tip"))
    page.click("#modeLesson"); page.wait_for_timeout(200)
    check("back to the Lesson takes ?mode out", "mode=" not in page.url and page.locator("#lessonView").is_visible())
    page.click("[data-ui=settings]"); page.click("[data-pal=citrus]"); page.wait_for_timeout(100)
    check("a palette is saved, not written to the address", page.evaluate("JSON.parse(localStorage.getItem('appsych.normal-distributions.palette')).data") == "citrus" and "citrus" not in page.url)
    page.keyboard.press("Escape")
    ctx.close()

    # ---------- Touch: sketch by finger ----------
    ctx = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True)
    page = new_page(ctx, errors)
    page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
    start(page, tap=True); page.evaluate("__nd.player.pause()")
    to_turn(page, "1-5")
    page.locator("#lSketch").scroll_into_view_if_needed()
    sk = page.locator("#lSketch").bounding_box()
    cdp = ctx.new_cdp_session(page)
    pts = [(sk["x"] + (k + 0.5) * sk["width"] / 11, sk["y"] + sk["height"] * (1 - f)) for k, f in enumerate([0.1, 0.1, 0.3, 0.5, 0.8, 0.9, 0.8, 0.5, 0.3, 0.1, 0.1])]
    y0 = page.evaluate("scrollY")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": pts[0][0], "y": pts[0][1], "id": 1}]})
    for x, y in pts[1:]: cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y, "id": 1}]})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_timeout(500)
    n_set = page.evaluate("[...document.querySelectorAll('#lSketch .sk-col')].filter(c => +c.getAttribute('aria-valuenow') > 0).length")
    check("phone: a finger drag draws the sketch without scrolling the page", n_set >= 10 and page.evaluate("scrollY") == y0, n_set)
    ctx.close()

    # ---------- Walk every slide (screenshots) ----------
    def walk(w, h, scheme, tag):
        ctx = browser.new_context(viewport={"width": w, "height": h}, color_scheme=scheme, has_touch=w < 500, is_mobile=w < 500)
        page = new_page(ctx, errors)
        page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
        start(page); page.evaluate("__nd.player.pause()")
        over, stuck, small, tiny, hits, outside = [], [], set(), 99, set(), set()
        def labels(sid):
            nonlocal tiny
            r = page.evaluate(LABELS); tiny = min(tiny, r["min"])
            hits.update(sid + ": " + x for x in r["hits"]); outside.update(sid + ": " + x for x in r["out"])
        for i in range(page.evaluate("__nd.player.count()")):
            page.evaluate(f"__nd.player.go({i})"); sid = state(page)["slide"]
            for _ in range(200):
                if state(page)["phase"] not in ("lead", "lines"): break
                adv(page, 500); labels(sid)
            adv(page, 3000); labels(sid)   # what a line's later cues add (2-1's areas)
            page.wait_for_timeout(40)
            page.screenshot(path=os.path.join(args.out, f"{tag}-{sid}-a.png"), full_page=w < 500)
            if state(page)["phase"] == "turn":
                small.update([x for x in page.evaluate("""() => [...document.querySelectorAll('#lessonView button, #lessonView [role=slider], #lessonView select')].filter(e => e.offsetParent && !e.closest('.ls-dev')).map(e => [e.className || e.tagName, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 40 || x[2] < 40).map(x => x.join(' '))""") if not KNOWN_SMALL.match(x)])
                for _ in range(40):
                    page.evaluate("__nd.player.auto()"); adv(page, 2000); labels(sid); adv(page, 2000); labels(sid)
                    if state(page)["phase"] != "turn": break
                adv(page, 3000); labels(sid); page.wait_for_timeout(40)
                if state(page)["phase"] == "turn" and sid != "5-2": stuck.append(sid)
                page.screenshot(path=os.path.join(args.out, f"{tag}-{sid}-b.png"), full_page=w < 500)
            if page.evaluate("document.documentElement.scrollWidth - innerWidth") > 0: over.append(sid)
        check(f"walk {tag}: every Your turn completes", not stuck, stuck)
        check(f"walk {tag}: nothing overflows sideways", not over, over)
        check(f"walk {tag}: lesson controls are at least 40px", not small, sorted(small))
        check(f"walk {tag}: stage labels are at least {13 if w > 500 else 11}px", tiny >= (13 if w > 500 else 11), tiny)
        check(f"walk {tag}: no stage labels overlap or leave the stage", not hits and not outside, sorted(hits | outside)[:6])
        ctx.close()
    if not args.quick:
        walk(1366, 768, "light", "w1366"); walk(1366, 768, "dark", "d1366"); walk(375, 800, "light", "w375"); walk(375, 800, "dark", "d375")

    # ---------- Narration audio (the lines that have a recording) ----------
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)
    failed = []
    page.on("requestfailed", lambda r: failed.append(r.url))
    page.on("response", lambda r: failed.append(r.url) if r.status >= 400 else None)
    page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
    check("sound is off when the page opens", page.get_attribute("[data-ui=sound]", "aria-pressed") == "false" and page.evaluate("APPSYCH_UI.sound.chosen()") is False)
    page.click("#lStart [data-start]"); page.wait_for_timeout(300); page.click("#appsych-sound [data-sound=on]"); page.wait_for_timeout(3300)   # 1-1's lead (1.5 s) comes first
    st = state(page)
    check("Turn sound on (the dialog) saves it, turns sound on and plays line 1's recording", page.get_attribute("[data-ui=sound]", "aria-pressed") == "true" and st["speaking"] and st["audio"]["src"] == "1-1-1.mp3" and st["audio"]["time"] > 0.8 and not st["audio"]["paused"], st["audio"])
    page.click("[data-ui=settings]"); page.wait_for_timeout(300)
    t0 = state(page)["audio"]["time"]; page.wait_for_timeout(600)
    check("a popover pauses the recording", state(page)["audio"]["paused"] and state(page)["audio"]["time"] == t0)
    page.keyboard.press("Escape"); page.wait_for_timeout(600)
    check("and closing it resumes", not state(page)["audio"]["paused"] and state(page)["audio"]["time"] > t0)
    dur = json.loads(re.search(r"narration = (\{.*\});", open(os.path.join(REPO, "unit-0/normal-distributions/narration.js")).read(), re.S).group(1))["lines"]["1-1"][0] / 1000
    page.wait_for_function("__nd.player.state().audio.time > %f" % (dur - 0.9), timeout=15000)
    check("the line waits for its recording, not the worked-out time", state(page)["line"] == 0, state(page)["audio"])
    page.wait_for_function("__nd.player.state().line === 1", timeout=8000); page.wait_for_timeout(300)
    st = state(page)
    check("then the next line's recording follows", st["line"] == 1 and st["audio"]["src"] == "1-1-2.mp3", st["audio"])
    page.click("[data-ui=sound]"); page.wait_for_timeout(200)
    st = state(page)
    check("turning sound off stops the voice and the lesson carries on as text", not st["speaking"] and st["audio"]["paused"] and st["playing"])
    page.click("[data-ui=sound]"); page.wait_for_timeout(500)
    check("turning it on again speaks the current line from its start", state(page)["speaking"] and not state(page)["audio"]["paused"])
    goto(page, "2-1"); page.wait_for_timeout(1500)
    st = state(page)
    check("a lead-in slide says nothing during its lead", st["phase"] == "lead" and not st["speaking"], st["audio"])
    page.wait_for_function("(s => s.phase === 'lines' && s.audio.src === '2-1-1.mp3' && s.audio.time > 0.3)(__nd.player.state())", timeout=6000)
    check("then its first line is spoken", not state(page)["audio"]["paused"])
    nar = json.loads(re.search(r"narration = (\{.*\});", open(os.path.join(REPO, "unit-0/normal-distributions/narration.js")).read(), re.S).group(1))
    # Every recording lesson.js asks for (through the renderer's own reader) is in narration.js
    want = json.loads(subprocess.check_output(["node", os.path.join(REPO, "tools/narration/lines.js"), os.path.join(REPO, "unit-0/normal-distributions")]))
    def rec(l):
        n = str(l["n"])
        if n == "turn": return nar["turns"].get(l["id"])
        if n == "intro": return nar.get("intros", {}).get(l["id"])
        if n.startswith("done"): return (nar.get("dones", {}).get(l["id"]) or [None] * 9)[int(n[5:] or 1) - 1]
        if n.startswith("turn-"): return (nar.get("more", {}).get(l["id"]) or [None] * 9)[int(n[5:]) - 2]
        if l["id"] == "opener":
            row = nar.get("openers", {}).get(re.sub(r"-\d+$", "", n)) or []
            k = int((re.findall(r"-(\d+)$", n) or [1])[0]) - 1
            return row[k][1] if k < len(row) and row[k] and row[k][0] == l["text"] else None
        if n[0] in "qf":
            row = nar.get("questions" if n[0] == "q" else "feedback", {}).get(l["id"]) or []
            k = int(re.findall(r"(\d+)$", n)[0]) - 1
            return row[k][1] if k < len(row) and row[k] and row[k][0] == l["card"] else None   # keyed by the card's text
        return (nar["lines"].get(l["id"]) or [None] * 9)[int(n) - 1]
    missing = [l["id"] + "-" + str(l["n"]) for l in want if not rec(l)]
    check("every line, Your turn, intro, later prompt, conclusion, question, feedback text and opener has a recording", not missing and len([l for l in want if str(l["n"]).startswith("fb")]) == 45, missing)   # 45 feedback texts (step 7g)
    left = sorted(f for f in os.listdir(os.path.join(REPO, "unit-0/normal-distributions/assets/narration")) if f.startswith("tag-"))
    check("no shared tag recordings are left", not left and "tags" not in nar, left)
    check("and every recording is in assets/narration/", all(os.path.exists(os.path.join(REPO, "unit-0/normal-distributions/assets/narration", l["id"] + "-" + str(l["n"]) + ".mp3")) for l in want))
    page.click("[data-ui=settings]"); page.click("[data-pace='1.35']"); page.keyboard.press("Escape")
    page.evaluate("__nd.player.go(1)"); page.wait_for_timeout(500)
    check("the pace setting is the recording's speed", state(page)["audio"]["rate"] == 1.35)
    page.wait_for_function("(s => s.audio.src === '1-2-2.mp3' && s.audio.ended)(__nd.player.state())", timeout=20000); page.wait_for_timeout(1000)
    check("a longer gap before Your turn (still waiting 1 s after the last line)", state(page)["phase"] == "lines", state(page)["phase"])
    page.wait_for_function("__nd.player.state().phase === 'turn'", timeout=20000); page.wait_for_timeout(250)
    st = state(page)
    check("a Your turn starts with its own intro's recording (1-2: Now see for yourself)", st["audio"]["src"] == "1-2-intro.mp3" and not st["audio"]["paused"], st["audio"])
    page.wait_for_function("__nd.player.state().audio.src === '1-2-turn.mp3'", timeout=8000); page.wait_for_timeout(300)
    check("then, after a short gap, the prompt is spoken", not state(page)["audio"]["paused"], state(page)["audio"])
    page.wait_for_function("__nd.player.state().speaking === false", timeout=8000); early = nudged(page)
    page.wait_for_selector(".ls-body .btn.ls-nudge", timeout=7000)
    check("with sound, the action button pulses 5 s after the prompt has been said", early == [] and nudged(page) == ["Drop 20"])
    goto(page, "3-5"); page.wait_for_function("__nd.player.state().phase === 'turn'", timeout=40000); page.wait_for_timeout(250)
    check("a turn without an intro goes straight to its prompt (3-5)", state(page)["audio"]["src"] == "3-5-turn.mp3" and not state(page)["audio"]["paused"], state(page)["audio"])
    goto(page, "3-4"); page.wait_for_function("__nd.player.state().phase === 'turn'", timeout=40000); page.wait_for_timeout(250)
    page.get_by_role("button", name="Class A").click(); page.wait_for_timeout(300)
    st = state(page)
    first_op = st["audio"]["src"]
    check("a wrong answer cuts off the prompt and says a wrong opener (3-4)", is_op(first_op, "wrong") and not st["audio"]["paused"] and st["phase"] == "turn", st["audio"])
    wait_src(page, "3-4-fb-1.mp3")
    check("then, after a short gap, that answer's feedback", not state(page)["audio"]["paused"] and page.inner_text(".ls-fb").startswith("Class A’s scores"), state(page)["audio"])
    page.get_by_role("button", name="They are the same").click(); page.wait_for_timeout(300)
    check("a new answer cuts it off and starts again with the next opener (they take turns)", is_op(state(page)["audio"]["src"], "wrong") and state(page)["audio"]["src"] != first_op, (first_op, state(page)["audio"]["src"]))
    wait_src(page, "3-4-fb-2.mp3")
    page.get_by_role("button", name="Class B").click(); page.wait_for_timeout(300)
    check("the right answer says a right opener", is_op(state(page)["audio"]["src"], "right") and state(page)["phase"] == "end", state(page)["audio"])
    wait_src(page, "3-4-done.mp3")
    st = state(page)
    check("then its conclusion in fixed words, as the card shows it (3-4)", not st["audio"]["paused"] and page.inner_text(".ls-fb").startswith("Class B’s scores"), st["audio"])
    adv(page, 6000); page.wait_for_timeout(200)
    check("the nudge waits for a spoken conclusion to finish", nudged(page) == [] and state(page)["speaking"], nudged(page))
    page.wait_for_function("__nd.player.state().speaking === false", timeout=12000)
    page.wait_for_selector(".ls-nudge", timeout=7000)
    check("then Continue pulses 5 s after it", nudged(page) == ["Continue"], nudged(page))
    goto(page, "3-2"); page.wait_for_function("__nd.player.state().phase === 'turn'", timeout=20000); page.wait_for_timeout(300)
    page.locator("#lExtra button.tile").nth(1).click(); page.wait_for_timeout(300)
    check("a right tap says a right opener, then its message (3-2: the mode)", is_op(state(page)["audio"]["src"], "right") and page.inner_text(".ls-prompt") == "Now tap the median.", state(page)["audio"])
    wait_src(page, "3-2-fb-1.mp3")
    wait_src(page, "3-2-turn-2.mp3", 12000)
    check("the later prompt waits for the message, then is spoken (3-2: Now tap the median)", not state(page)["audio"]["paused"], state(page)["audio"])
    page.locator("#lExtra button.tile").nth(3).click()
    wait_src(page, "3-2-fb-3.mp3")
    wait_src(page, "3-2-turn-3.mp3", 12000)   # the mean is asked 1.2 s after the median is found, and spoken after the message
    check("and the next one (Which is the mean?)", state(page)["audio"]["src"] == "3-2-turn-3.mp3" and page.inner_text(".ls-prompt") == "Which is the mean?", state(page)["audio"])
    # The quick check: its line, each question as it appears, then feedback by the card's text
    goto(page, "5-1"); wait_src(page, "5-1-1.mp3", 4000)
    check("the quick check's opening line is spoken", not state(page)["audio"]["paused"], state(page)["audio"])
    wait_src(page, "5-1-q1.mp3", 15000)
    check("then its first question, as it appears", page.inner_text(".ls-prompt").startswith("Which description"), state(page)["audio"])
    # "Not quite. Look again." is passed over before "Look again: …", whichever opener is next
    nw = len(nar["openers"]["wrong"])
    for other in ["Every score is equally common", "It has two separate peaks"]:   # until "Look again" is next
        if state(page)["openers"].get("wrong", 0) % nw == 1: break
        page.get_by_role("button", name=other).click(); wait_op(page, "wrong")
    check("(the test reached the turn of \"Not quite. Look again.\")", state(page)["openers"].get("wrong", 0) % nw == 1, state(page)["openers"])
    page.get_by_role("button", name="Most scores are at one end").click(); op = wait_op(page, "wrong"); wait_src(page, "5-1-fb-2.mp3")
    check("a wrong choice: a wrong opener, then its hint, never \"Look again\" twice", page.inner_text(".ls-fb").startswith("Look again") and op != "opener-wrong-2.mp3", op)
    page.locator(".ls-choice[data-ok]").click(); wait_op(page, "right"); wait_src(page, "5-1-fb-1.mp3")
    check("the right choice: a right opener, then its explanation (the card keeps \"Correct.\")", page.inner_text(".ls-fb").startswith("Correct. The bars"), state(page)["audio"])
    for k in range(2, 8):
        page.get_by_role("button", name="Next question").click(); wait_src(page, "5-1-q%d.mp3" % k, 4000)
        page.locator(".ls-choice[data-ok]").click(); page.wait_for_timeout(200)
    wait_src(page, "5-1-fb-27.mp3")
    check("the last question's explanation is spoken, and the score after it stays text", "correctly on the first try" in page.inner_text(".ls-fb") and state(page)["phase"] == "end", page.inner_text(".ls-fb"))
    goto(page, "1-5"); page.wait_for_function("__nd.player.state().phase === 'turn'", timeout=20000)
    page.click(".ls-dev .ls-auto"); page.wait_for_function("__nd.player.state().phase === 'end'", timeout=30000); page.wait_for_timeout(300)
    check("a conclusion with no right answer gets no opener (1-5)", state(page)["audio"]["src"].startswith("1-5-done"), state(page)["audio"])
    # Several openings without the saved beads: each makes a typical batch
    odd = []
    for sd in range(1, 9):
        page.goto(URL + "?dev&chapter=2&seed=%d" % sd); page.wait_for_timeout(250)
        b = page.evaluate("__nd.lesson.stage.getData().big.bins")
        if b.index(max(b)) != 5 or abs(b[4] - b[6]) > 15 or sum(b) != 1000: odd.append((sd, b))
    check("a chapter link's made-up beads are typical too (8 seeds)", not odd, odd)
    check("no recording failed to load", not failed, failed)
    ctx.close()

    # ---------- Storage blocked, reduced motion, file:// ----------
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
    page = new_page(ctx, errors)
    page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
    start(page); page.evaluate("__nd.player.pause()"); to_turn(page, "1-2"); page.click(".ls-body .btn"); adv(page, 6000)
    check("storage blocked: the lesson still runs, and the sound answer counts for this page", total(page) == 20 and page.inner_text(".ls-start-text") == "Start the lesson" and page.evaluate("APPSYCH_UI.sound.chosen()") is True)
    ctx.close()

    ctx = browser.new_context(viewport={"width": 1366, "height": 768}, reduced_motion="reduce")
    page = new_page(ctx, errors)
    page.goto(URL + "?dev&seed=3"); page.wait_for_timeout(400)
    start(page); page.evaluate("__nd.player.pause()"); adv(page, 1700)
    check("reduced motion: beads land at once", total(page) == 300, total(page))
    live_go(page, "1-2")
    check("reduced motion: a new slide's stage is set at once, old bars gone", page.evaluate("__nd.lesson.board.state().n") == 1 and bars(page) == [] and page.evaluate("getComputedStyle(document.querySelector('#lBoard')).opacity") == "1")
    to_turn(page, "2-2"); adv(page, 6000)
    ring = page.evaluate("(c => [c.animationName, c.opacity])(getComputedStyle(document.querySelector('.ls-nudge'), '::after'))")
    check("reduced motion: the nudge is a steady ring", ring == ["none", "1"], ring)
    goto(page, "1-1"); adv(page, 100)
    goto(page, "2-2"); adv(page, 100)
    check("reduced motion: the curve is drawn whole", page.locator("#lChart clipPath").count() == 0)
    page.click("#modeSandbox"); check("reduced motion: Animate beads starts off", not page.is_checked("#optAnim"))
    ctx.close()

    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)
    page.goto("file://" + os.path.join(REPO, "unit-0/normal-distributions/index.html") + "?dev&seed=3"); page.wait_for_timeout(500)
    start(page); page.wait_for_timeout(5000)
    check("file://: loads and plays", total(page) > 0 and page.locator(".icon-btn.info").count() == 1, total(page))
    page.click(".icon-btn.info"); page.wait_for_timeout(200)
    check("the ⓘ shows the description", "falling beads" in page.inner_text(".topbar .popover"))
    ctx.close()

    # ---------- Overflow 320–1000, both modes of the page ----------
    ctx = browser.new_context(viewport={"width": 320, "height": 700})
    page = new_page(ctx, errors)
    bad = []
    for q in ["?dev", "?dev&mode=sandbox"]:
        page.goto(URL + q); page.wait_for_timeout(300)
        for w in [320, 360, 375, 480, 600, 760, 999, 1000]:
            page.set_viewport_size({"width": w, "height": 700}); page.wait_for_timeout(120)
            if page.evaluate("document.documentElement.scrollWidth - innerWidth") > 0: bad.append((q, w))
    check("no sideways overflow from 320 to 1000", not bad, bad)
    ctx.close()

    check("no console errors or outside requests", not errors, errors[:5])
    browser.close()
print("\n%d failed" % fails)
sys.exit(1 if fails else 0)
