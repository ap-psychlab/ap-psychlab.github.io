"""Memory Span Test checks (unit-2/memory-span/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/memory-span.py --base http://localhost:8000 --out /tmp/ms-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

The game's state is private, so the script reads each round's sequence from the pads' "lit" class
with a MutationObserver added before the page loads (only flashes shown while the status says
"Watch…" count), and plays the rounds back through the R / G / Y / B keys.
Covers the restart question and pausing (step 1), ?seed= and finished results (step 2).
"""
import argparse, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/ms-shots")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/unit-2/memory-span/"
KEYS = "rgyb"
RKEY = "appsych.results.memory-span"

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

WATCH = """
window.__seq = []; window.__plays = 0;
document.addEventListener('DOMContentLoaded', () => {
  const status = document.getElementById('status');
  new MutationObserver(() => { if (/^Watch/.test(status.textContent)) { window.__seq = []; window.__plays++; } })
    .observe(status, { childList: true, characterData: true, subtree: true });
  document.querySelectorAll('.pad').forEach(p => new MutationObserver(() => {
    if (p.classList.contains('lit') && /^Watch/.test(status.textContent)) window.__seq.push(+p.dataset.c);
  }).observe(p, { attributes: true, attributeFilter: ['class'] }));
});
"""
BLOCK_STORAGE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
HIDE = """(h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); }"""

def new_page(ctx, errors, block=False):
    page = ctx.new_page()
    page.add_init_script(WATCH)
    if block: page.add_init_script(BLOCK_STORAGE)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def st(page):
    return page.evaluate("""() => ({
      status: document.getElementById('status').textContent,
      round: +document.getElementById('roundV').textContent, score: +document.getElementById('scoreV').textContent,
      best: document.getElementById('bestV').textContent, bestLabel: document.querySelector('#bestV').previousElementSibling.textContent,
      restartOff: document.getElementById('restartBtn').disabled, over: !document.getElementById('over').hidden,
      line: (document.getElementById('resultLine') || {}).textContent || '', lineHidden: !!(document.getElementById('resultLine') || {}).hidden,
      confirm: !!(document.getElementById('appsych-confirm') || {}).open, active: document.activeElement && (document.activeElement.id || document.activeElement.textContent.trim()),
      seq: window.__seq.slice(), plays: window.__plays,
      icon: (() => { const b = document.querySelector('[data-ui=results]'); return b ? !b.hidden && getComputedStyle(b).display !== 'none' : null; })()
    })""")

def wait_turn(page, timeout=20000):
    page.wait_for_function("/^Your turn/.test(document.getElementById('status').textContent)", timeout=timeout)

def play_round(page, mistake_at=None, stop_after=None):
    """Repeat the sequence just shown; a wrong key at index mistake_at; stop after stop_after keys."""
    wait_turn(page)
    seq = page.evaluate("window.__seq.slice()")
    for k, c in enumerate(seq):
        if stop_after is not None and k >= stop_after: return seq
        key = KEYS[(c + 1) % 4] if k == mistake_at else KEYS[c]
        page.keyboard.press(key)
        page.wait_for_timeout(60)
        if k == mistake_at: return seq
    return seq

def play_to(page, rounds):
    """From a fresh start, repeat `rounds` rounds correctly; returns at the start of the next round's watch."""
    for _ in range(rounds): play_round(page)
    page.wait_for_function("/^Watch/.test(document.getElementById('status').textContent)", timeout=5000)

def game(page, score):
    """A whole game from Start / Play again with the given score (then a mistake)."""
    page.click("#startBtn")
    for _ in range(score): play_round(page)
    play_round(page, mistake_at=0)
    page.wait_for_function("!document.getElementById('over').hidden")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    errors = []
    ctx = b.new_context(viewport={"width": 1366, "height": 768})
    page = new_page(ctx, errors)

    # ---------- Step 1: restart question ----------
    page.goto(URL); page.wait_for_load_state("load")
    check("↺ disabled before the first run", st(page)["restartOff"])
    page.click("#startBtn"); page.wait_for_timeout(200)
    page.click("#restartBtn"); page.wait_for_timeout(200)
    s = st(page)
    check("↺ in round 1 restarts without asking", not s["confirm"] and s["round"] == 1, s)

    play_to(page, 2)
    page.wait_for_timeout(900)  # mid-sequence of round 3
    page.click("#restartBtn"); page.wait_for_timeout(300)
    s = st(page)
    check("↺ with progress asks", s["confirm"], s)
    check("confirm wording", page.evaluate("""() => [document.getElementById('appsych-confirm-title').textContent,
      document.getElementById('appsych-confirm-text').textContent,
      document.querySelector('#appsych-confirm [data-confirm=ok]').textContent,
      document.querySelector('#appsych-confirm [data-confirm=cancel]').textContent].join(' | ')""")
      == "Restart the game? | Your current run will end. | Restart | Keep playing")
    check("focus starts on Keep playing", s["active"] == "Keep playing", s["active"])
    check("run paused behind the question", s["status"] == "Paused." and page.evaluate("document.querySelectorAll('.pad.lit').length") == 0, s["status"])
    page.screenshot(path=os.path.join(args.out, "confirm.png"))
    plays = s["plays"]
    page.keyboard.press("Escape"); page.wait_for_timeout(300)
    s = st(page)
    check("Escape = Keep playing; focus back on ↺", not s["confirm"] and s["active"] == "restartBtn", s["active"])
    wait_turn(page); s = st(page)
    check("sequence replays from the start", s["plays"] == plays + 1 and len(s["seq"]) == 3 and s["round"] == 3, s)

    for how in ("close", "backdrop"):
        page.click("#restartBtn"); page.wait_for_timeout(300)
        if how == "close": page.click("#appsych-confirm [data-ui=close][aria-label=Close]")
        else: page.mouse.click(5, 760)
        page.wait_for_timeout(300); s = st(page)
        check(how + " = Keep playing (turn continues)", not s["confirm"] and s["status"].startswith("Your turn") and s["round"] == 3, s["status"])

    # half-entered answer continues
    play_round(page, stop_after=1)
    page.click("#restartBtn"); page.wait_for_timeout(300)
    page.click("#appsych-confirm [data-confirm=cancel]"); page.wait_for_timeout(300)
    s = st(page)
    check("half-entered answer continues", "keep going from color 2 of 3" in s["status"], s["status"])
    seq = s["seq"]
    for c in seq[1:]: page.keyboard.press(KEYS[c]); page.wait_for_timeout(60)
    page.wait_for_timeout(200); s = st(page)
    check("…and finishes the round", s["score"] == 3, s)

    # pending next round (wait) → Keep playing starts it
    page.wait_for_timeout(1200)
    play_round(page); page.wait_for_timeout(200)
    page.click("#restartBtn"); page.wait_for_timeout(1300)
    s = st(page)
    check("pending round waits behind the question", s["status"] == "Paused." and s["round"] == 4, s)
    page.keyboard.press("Escape"); page.wait_for_timeout(300)
    s = st(page)
    check("Keep playing starts the pending round", s["round"] == 5 and s["status"].startswith("Watch"), s)

    # Restart
    wait_turn(page)
    page.click("#restartBtn"); page.wait_for_timeout(300)
    page.click("#appsych-confirm [data-confirm=ok]"); page.wait_for_timeout(300)
    s = st(page)
    check("Restart starts a new run", s["round"] == 1 and s["score"] == 0 and not s["confirm"], s)

    # ---------- Step 1: pausing ----------
    play_to(page, 2); page.wait_for_timeout(900)
    plays = st(page)["plays"]
    page.click(".brand .icon-btn.info"); page.wait_for_timeout(400)
    s = st(page)
    check("ⓘ mid-sequence pauses", s["status"] == "Paused.", s["status"])
    page.wait_for_timeout(2500)
    check("…and stays paused", st(page)["status"] == "Paused.")
    page.keyboard.press("Escape"); page.wait_for_timeout(300)
    wait_turn(page); s = st(page)
    check("closing the ⓘ replays the sequence", s["plays"] == plays + 1 and len(s["seq"]) == 3, s)
    play_round(page)
    page.wait_for_function("/^Watch/.test(document.getElementById('status').textContent)", timeout=5000)
    page.wait_for_timeout(1200)
    plays = st(page)["plays"]
    page.evaluate(HIDE, True); page.wait_for_timeout(300)
    s = st(page)
    check("hidden tab mid-sequence pauses", s["status"] == "Paused.", s["status"])
    page.evaluate(HIDE, False); page.wait_for_timeout(300)
    wait_turn(page); s = st(page)
    check("visible again replays the sequence", s["plays"] == plays + 1 and len(s["seq"]) == 4, s)
    page.evaluate(HIDE, True); page.wait_for_timeout(300)
    check("hidden during the player's turn doesn't pause", st(page)["status"].startswith("Your turn"))
    page.evaluate(HIDE, False)

    # ---------- Step 1: ?seed ----------
    def seeded(seed, rounds=3):
        pg = new_page(ctx, errors); pg.goto(URL + "?seed=" + str(seed)); pg.wait_for_load_state("load")
        pg.click("#startBtn")
        for _ in range(rounds - 1): play_round(pg)
        wait_turn(pg); out = pg.evaluate("window.__seq.slice()")
        play_round(pg, mistake_at=0); pg.wait_for_timeout(200)
        pg.click("#startBtn"); wait_turn(pg); out2 = pg.evaluate("window.__seq.slice()")
        pg.close(); return out, out2
    a, b2 = seeded(7), seeded(7)
    c = seeded(8)
    check("?seed= repeats a run (and the next game)", a == b2, (a, b2))
    check("another seed differs", a != c, (a, c))

    # ---------- Step 2: finished results ----------
    page.close()
    page = new_page(ctx, errors); page.goto(URL); page.wait_for_load_state("load")
    page.evaluate(f"localStorage.removeItem('{RKEY}')"); page.reload(); page.wait_for_load_state("load")
    s = st(page)
    check("Best tile label and empty value", s["bestLabel"] == "Best" and s["best"] == "0", s)
    check("results icon shown", s["icon"] is True)
    game(page, 2); s = st(page)
    check("first game: line, no New best!", s["line"] == "Best span: 2", s["line"])
    check("Best tile after first game", s["best"] == "2", s["best"])
    game(page, 3); s = st(page)
    check("better game: New best!", s["line"] == "Best span: 3 · New best!", s["line"])
    page.screenshot(path=os.path.join(args.out, "game-over-new-best.png"))
    game(page, 1); s = st(page)
    check("worse game: no change", s["line"] == "Best span: 3" and s["best"] == "3", s)
    check("nothing written to the address", page.evaluate("location.search") == "")
    page.click("#startBtn"); play_round(page); page.wait_for_timeout(1200); play_round(page); page.wait_for_timeout(1200)
    play_round(page); page.wait_for_timeout(1200); play_round(page); page.wait_for_timeout(200)
    page.click("#restartBtn"); page.wait_for_timeout(300); page.click("#appsych-confirm [data-confirm=ok]"); page.wait_for_timeout(300)
    check("↺ mid-run records nothing", st(page)["best"] == "3")
    page.reload(); page.wait_for_load_state("load")
    check("Best tile after a reload", st(page)["best"] == "3")
    page.click("[data-ui=results]"); page.wait_for_timeout(400)
    win = page.evaluate("document.getElementById('appsych-results') && document.getElementById('appsych-results').innerText")
    check("results window shows Best span", win and "Best span" in win and "3" in win, win)
    page.screenshot(path=os.path.join(args.out, "results-window.png"))
    page.keyboard.press("Escape"); page.wait_for_timeout(300)
    check("focus back on the results icon", page.evaluate("document.activeElement.dataset.ui") == "results")
    page.evaluate(f"localStorage.removeItem('{RKEY}')"); page.reload(); page.wait_for_load_state("load")
    page.click("[data-ui=results]"); page.wait_for_timeout(400)
    win = page.evaluate("document.getElementById('appsych-results').innerText")
    check("empty note", "Finish a game to see your best span here." in win, win)
    page.keyboard.press("Escape")
    page.close()

    pg = new_page(ctx, errors); pg.goto(URL + "?seed=3"); pg.wait_for_load_state("load")
    game(pg, 1); s = st(pg)
    check("?seed= shows the Test run line", s["line"].startswith("Test run"), s["line"])
    check("?seed= saves nothing", pg.evaluate(f"localStorage.getItem('{RKEY}')") is None)
    pg.close()

    pg = new_page(ctx, errors, block=True); pg.goto(URL); pg.wait_for_load_state("load")
    s = st(pg)
    check("storage blocked: no icon", s["icon"] is False, s["icon"])
    game(pg, 2); s = st(pg)
    check("storage blocked: no line", s["lineHidden"] or s["line"] == "", s["line"])
    check("storage blocked: tile shows this visit's best", s["best"] == "2", s["best"])
    game(pg, 1); s = st(pg)
    check("storage blocked: tile keeps the visit's best", s["best"] == "2", s["best"])
    pg.close()

    # ---------- Screens ----------
    for w, h, scheme in ((375, 800, "light"), (375, 800, "dark"), (1366, 768, "dark")):
        c2 = b.new_context(viewport={"width": w, "height": h}, color_scheme=scheme)
        pg = new_page(c2, errors); pg.goto(URL); pg.wait_for_load_state("load")
        game(pg, 2)
        over = pg.evaluate("document.documentElement.scrollWidth > innerWidth")
        check(f"no sideways scroll {w} {scheme}", not over)
        pg.screenshot(path=os.path.join(args.out, f"over-{w}-{scheme}.png"), full_page=True)
        c2.close()

    check("no console errors or outside requests", not errors, errors[:5])
    b.close()
print("FAILURES:", fails)
sys.exit(1 if fails else 0)
