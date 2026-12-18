"""Site-wide sound checks (shared/ui.js, APPSYCH_UI.sound), run on every activity that makes sound.

Python Playwright with /usr/bin/google-chrome, launched with the autoplay policy real browsers use
(audio only after a click, tap or key press). Run against a served repo root:
  python3 tools/tests/sound.py --base http://localhost:8000
Prints one PASS / FAIL line per check.

Covers: the setting is saved and carries to another page; off when nothing is saved; storage
blocked (off on each load, no errors); a page that opens with sound on makes no AudioContext and
plays no audio before the first click, and logs no autoplay warning; after a click its sound plays
(the AudioContext is running). Every AudioContext and media play() is logged by an init script.

Pitfall: Playwright's page.evaluate runs as a user gesture, so it activates the page; anything
about the state before the first click is recorded by the page itself (window.__probe, from a
timer) and read afterwards. Headless Chrome otherwise follows the autoplay flag, so a context made
before activation would be suspended.
"""
import argparse, re
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
args = ap.parse_args()
B = args.base.rstrip("/")
# Every page with sound, and a click on it that makes one (None: the speaker, off then on)
PAGES = {
    "lights-off": "/unit-2/lights-off/",
    "memory-span": "/unit-2/memory-span/",
    "gamblers-fallacy": "/unit-2/gamblers-fallacy/",
    "quiz-board": "/review/quiz-board/",
    "normal-distributions": "/unit-0/normal-distributions/",
    "style-guide": "/style-guide/",
}
SAVE_ON = "localStorage.setItem('appsych.sound', JSON.stringify({ v: 1, data: true }));"
BLOCK_STORAGE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
SPY = """
window.__audio = [];
(() => {
  const AC = window.AudioContext;
  if (AC) window.AudioContext = class extends AC {
    constructor(...a) { super(...a); window.__audio.push({ kind: 'context', t: performance.now(), active: !!(navigator.userActivation && navigator.userActivation.hasBeenActive) }); window.__lastCtx = this; }
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__audio.push({ kind: 'play', t: performance.now() }); return play.call(this); };
  // The state before any click, recorded by the page (not through evaluate, which activates it)
  setTimeout(() => { window.__probe = { ua: !!(navigator.userActivation && navigator.userActivation.hasBeenActive),
    on: !!(window.APPSYCH_UI && APPSYCH_UI.sound.on), playable: !!(window.APPSYCH_UI && APPSYCH_UI.sound.playable()), audio: window.__audio.slice() }; }, 1200);
})();
"""

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

def new_page(ctx, logs, init=()):
    page = ctx.new_page()
    for s in init: page.add_init_script(s)
    page.on("console", lambda m: logs.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append("pageerror: " + str(e)))
    return page

def speaker(page): return page.locator("[data-ui=sound]").first.get_attribute("aria-pressed")
def sound(page): return page.evaluate("({ on: APPSYCH_UI.sound.on, chosen: APPSYCH_UI.sound.chosen(), playable: APPSYCH_UI.sound.playable() })")
# Chrome's own noise, not the page's
def ours(logs): return [l for l in logs if "accounts.google" not in l and "ERR_TUNNEL" not in l]

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=user-gesture-required"])

    # Saved and carried to another page
    ctx = br.new_context(); logs = []
    page = new_page(ctx, logs, [SPY]); page.goto(B + PAGES["lights-off"]); page.wait_for_timeout(300)
    s = sound(page)
    check("nothing saved: sound off and not chosen", s["on"] is False and s["chosen"] is False and speaker(page) == "false", s)
    page.click("[data-ui=sound]"); page.wait_for_timeout(200)
    check("the speaker turns it on and saves it", page.evaluate("localStorage.getItem('appsych.sound')") == '{"v":1,"data":true}')
    page.reload(); page.wait_for_timeout(300)
    s = sound(page)
    check("still on after a reload, and chosen", s["on"] is True and s["chosen"] is True and speaker(page) == "true", s)
    page.goto(B + PAGES["memory-span"]); page.wait_for_timeout(300)
    check("carried to another activity", sound(page)["on"] is True and speaker(page) == "true")
    page.click("[data-ui=sound]"); page.reload(); page.wait_for_timeout(300)
    s = sound(page)
    check("turned off: still off after a reload, and still chosen", s["on"] is False and s["chosen"] is True and speaker(page) == "false", s)
    check("no console errors", not ours(logs), ours(logs))
    ctx.close()

    # Storage blocked
    ctx = br.new_context(); logs = []
    page = new_page(ctx, logs, [BLOCK_STORAGE]); page.goto(B + PAGES["lights-off"]); page.wait_for_timeout(300)
    check("storage blocked: off", sound(page)["on"] is False)
    page.click("[data-ui=sound]"); page.wait_for_timeout(200)
    s = sound(page)
    check("storage blocked: the speaker still works, and counts as chosen on this page", s["on"] is True and s["chosen"] is True, s)
    page.reload(); page.wait_for_timeout(300)
    check("storage blocked: off again after a reload", sound(page)["on"] is False and sound(page)["chosen"] is False)
    check("storage blocked: no errors", not [l for l in ours(logs) if "error" in l], ours(logs))
    ctx.close()

    # Each page opened with sound on: nothing before the first click, sound after it
    for name, path in PAGES.items():
        ctx = br.new_context(); logs = []
        page = new_page(ctx, logs, [SAVE_ON, SPY]); page.goto(B + path); page.wait_for_timeout(1500)
        pr = page.evaluate("window.__probe")
        check(name + ": opens with sound on, not yet playable, no audio made", pr["on"] and not pr["ua"] and not pr["playable"] and not pr["audio"] and speaker(page) == "true", pr)
        page.mouse.click(5, 300); page.wait_for_timeout(200)   # an empty spot: activation only
        check(name + ": playable after the first click", sound(page)["playable"] is True)
        page.click("[data-ui=sound]"); page.click("[data-ui=sound]"); page.wait_for_timeout(400)
        made = page.evaluate("window.__audio")
        state = page.evaluate("window.__lastCtx ? window.__lastCtx.state : null")
        if name in ("normal-distributions", "style-guide"):
            check(name + ": no audio made by turning sound off and on (nothing to say yet)", not [a for a in made if a["kind"] == "context"], made)
        else:
            check(name + ": a sound plays after the click (its AudioContext is running)", state == "running" and all(a["active"] for a in made if a["kind"] == "context"), (state, made))
        warn = [l for l in ours(logs) if re.search(r"AudioContext|autoplay|play\(\)", l)]
        check(name + ": no autoplay warning", not warn, warn)
        ctx.close()

    # Normal Distributions: with sound saved on, the first play doesn't ask about sound (its dialog
    # shows only until a choice is saved), and the play button narrates
    ctx = br.new_context(); logs = []
    page = new_page(ctx, logs, [SAVE_ON, SPY]); page.goto(B + PAGES["normal-distributions"]); page.wait_for_timeout(500)
    page.click("[data-start]"); page.wait_for_timeout(5000)
    check("normal-distributions: sound saved on, so the first play doesn't ask", page.locator("#appsych-sound").count() == 0 or not page.locator("#appsych-sound").is_visible())
    check("normal-distributions: the play button narrates", any(a["kind"] == "play" for a in page.evaluate("window.__audio")))
    ctx.close()
    br.close()

print("\n%d failed" % fails)
