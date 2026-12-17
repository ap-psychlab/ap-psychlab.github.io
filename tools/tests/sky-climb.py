"""Sky Climb checks (review/sky-climb/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:  python3 tools/tests/sky-climb.py --base http://localhost:8000 --out /tmp/sc-shots
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

Covers questions per lantern (plan step 2): plain and question lanterns, a lantern's questions in a row,
Escape, the summit, the ?dev layout row and check-off boxes, the pips, the repeat note, a re-deal.
The script serves a copy of script.js with a test hook added (window.__scTest), so nothing test-only ships.
Moves are made with the hook's putHero (onto a lantern ledge or the summit) and a short hop, which lands the fox
back on the same platform and so counts as reaching it.
"""
import argparse, os, re
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/sc-shots")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
URL = args.base.rstrip("/") + "/review/sky-climb/"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = open(os.path.join(ROOT, "review/sky-climb/script.js"), encoding="utf-8").read()
HOOK = ("window.__scTest = { game, quiz, hero, putHero, dealDeck, get ledges() { return ledges; }, get summit() { return summit; },\n"
        "  get stops() { return stops; }, get total() { return total; }, get seed() { return worldSeed; } };\n")
HOOKED = SRC.replace("/* ==== SECTION: Main loop ==== */", HOOK + "/* ==== SECTION: Main loop ==== */", 1)
assert HOOKED != SRC, "test hook anchor not found"

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail else ""))

BLOCK_STORAGE = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
# Records every announcement (UI.announce is looked up on each call, so wrapping it after load catches them all)
SPY = "() => { const a = APPSYCH_UI.announce; window.__said = []; APPSYCH_UI.announce = (t) => { __said.push(t); a(t); }; }"

def new_page(ctx, errors):
    page = ctx.new_page()
    page.route("**/review/sky-climb/script.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=HOOKED))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def req(r):
        if not re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url): errors.append("request " + r.url)
    page.on("request", req)
    return page

def load(page, q="?dev&seed=7"):
    page.goto(URL + q)
    page.wait_for_function("() => window.__scTest && document.getElementById('restartBtn').disabled === false")
    page.evaluate(SPY)
    page.click("#view")

def hop(page):
    page.focus("#view")
    page.keyboard.down(" "); page.wait_for_timeout(120); page.keyboard.up(" ")
    page.wait_for_timeout(900)

def alt(page, ft):
    page.get_by_role("button", name=ft + " ft", exact=True).click(); page.wait_for_timeout(150)

def at(page, k):   # stand on lantern ledge k (0–9), or the summit (k = 10)
    page.evaluate("(k) => __scTest.putHero(k === 10 ? __scTest.summit : __scTest.ledges[k])", k); page.wait_for_timeout(150)

def st(page):
    return page.evaluate("""() => { const T = __scTest;
      return { lamps: T.game.lamps.slice(), won: T.game.won, total: T.total, seed: T.seed,
        marks: T.quiz.results.map((it) => it ? (it.pick === it.q.answer ? 'c' : 'w') : '-').join(''),
        q: document.getElementById('qDialog').open, win: document.getElementById('winDialog').open,
        title: document.getElementById('qTitle').textContent, where: document.getElementById('qWhere').textContent,
        cont: document.getElementById('contBtn').textContent, said: (window.__said || []).slice(),
        pips: [...document.querySelectorAll('#pips li')].map((l) => (l.hasAttribute('data-gap') ? '|' : '') + l.textContent).join(' '),
        note: document.getElementById('note').textContent, winText: document.getElementById('winText').textContent }; }""")

def answer(page, key="1"):
    page.wait_for_timeout(400); page.keyboard.press(key); page.wait_for_timeout(100)

def set_layout(page, counts):
    sels = page.locator("#devLayoutSel select")
    for i, n in enumerate(counts): sels.nth(i).select_option(str(n))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    errors = []
    ctx = b.new_context(viewport={"width": 1100, "height": 1000})
    page = new_page(ctx, errors)
    load(page)
    s = st(page)
    check("starting layout: 12 questions in four groups", s["total"] == 12 and s["pips"] == "1 2 3 |4 5 6 |7 8 9 |10 11 12", s["pips"])
    check("layout line and total", page.text_content("#devLine") == "Q_AT = [0, 0, 3, 0, 0, 3, 0, 0, 3, 0, 3]" and page.text_content("#devTotal") == "Total 12 / 12")
    check("one check-off box per lantern that asks", page.locator("#devStops label").all_text_contents() == ["100 ft (3)", "250 ft (3)", "400 ft (3)", "Summit (3)"])

    # A plain lantern: lights with no dialog, and R returns to it
    at(page, 1); hop(page); s = st(page)
    check("plain lantern lights with no dialog", s["lamps"][1] and not s["q"], s["said"][-1:])
    check("plain lantern is announced", any("Lantern lit at 50 feet" in t for t in s["said"]))
    alt(page, "95"); page.focus("#view"); page.keyboard.press("r"); page.wait_for_timeout(200)
    check("R returns to the plain lantern", "Back at the lantern at 50 feet." in st(page)["said"])

    # A question lantern: its three questions in a row, then it lights
    at(page, 2); hop(page); s = st(page)
    check("question lantern opens the dialog", s["q"] and s["title"] == "Question 1 of 12" and s["where"] == "Lantern · 100 ft · 1 of 3 here", (s["title"], s["where"]))
    page.keyboard.press("Escape"); page.wait_for_timeout(150)
    check("Escape before answering keeps the question", st(page)["q"])
    answer(page); s = st(page)
    check("after the first answer: Next question", s["cont"] == "Next question" and s["marks"][0] != "-", s["cont"])
    page.keyboard.press("Escape"); page.wait_for_timeout(150)
    check("Escape with questions left keeps the dialog", st(page)["q"])
    page.click("#contBtn"); s = st(page)
    check("second question in the same dialog", s["q"] and s["title"] == "Question 2 of 12" and s["where"].endswith("2 of 3 here"), s["title"])
    answer(page, "2"); page.click("#contBtn"); answer(page, "3"); s = st(page)
    check("last question: Keep climbing", s["cont"] == "Keep climbing" and s["marks"][:3].count("-") == 0, s["cont"])
    check("lantern not lit until the dialog closes", not s["lamps"][2])
    page.screenshot(path=os.path.join(args.out, "question.png"))
    page.keyboard.press("Escape"); page.wait_for_timeout(200); s = st(page)
    check("Escape after the last answer closes and lights the lantern", not s["q"] and s["lamps"][2])
    check("pips show the three answers", s["pips"].startswith(" ".join(("✓" if m == "c" else "✗") for m in s["marks"][:3])), s["pips"])

    # A re-deal (a topic change) keeps answered questions and redeals the rest
    before = page.evaluate("() => __scTest.quiz.deck.map((it) => it.q.id)")
    page.evaluate("() => __scTest.dealDeck()")
    after = page.evaluate("() => __scTest.quiz.deck.map((it) => it.q.id)")
    check("a re-deal keeps the answered questions", before[:3] == after[:3] and len(after) == 12)

    # Check-off boxes
    box = page.locator("#devStops input").nth(1)
    box.check(); page.wait_for_timeout(150); s = st(page)
    check("checking 250 ft answers its questions correctly and lights it", s["marks"][3:6] == "ccc" and s["lamps"][5])
    box.uncheck(); page.wait_for_timeout(150); s = st(page)
    check("unchecking clears them and the lantern", s["marks"][3:6] == "---" and not s["lamps"][5])
    page.evaluate("() => { const T = __scTest; T.quiz.deck[0].pick = T.quiz.deck[0].q.answer; T.quiz.results[0] = T.quiz.deck[0]; }")
    page.wait_for_timeout(150)
    page.evaluate("() => { const T = __scTest; for (let i = 0; i < 3; i++) { const it = T.quiz.deck[i]; it.pick = it.q.answer; T.quiz.results[i] = it; } }")
    page.wait_for_timeout(200)
    check("a box shows checked when its questions are all correct, however answered", page.locator("#devStops input").nth(0).is_checked())
    box.check(); page.locator("#devStops input").nth(2).check(); page.wait_for_timeout(150)

    # The summit: its questions, then the chest
    at(page, 10); hop(page); s = st(page)
    check("summit opens its questions", s["q"] and s["title"] == "Question 10 of 12" and s["where"] == "Summit · 500 ft · 1 of 3 here", (s["title"], s["where"]))
    for k in range(3):
        a = page.evaluate("() => { const it = __scTest.quiz.deck[__scTest.quiz.cur]; return it.order.indexOf(it.q.answer) + 1; }")
        answer(page, str(a))
        if k < 2: page.click("#contBtn")
    check("summit's last button opens the chest", st(page)["cont"] == "Open the chest")
    page.click("#contBtn"); page.wait_for_timeout(3200); s = st(page)
    check("summit results after the chest opens", s["won"] and s["win"], s["winText"])
    stars = page.evaluate("() => __scTest.game.win.stars")
    check("a star for each correct answer", stars == s["marks"].count("c") == 12, (stars, s["marks"]))
    page.click("#stayBtn"); page.wait_for_timeout(200)

    # The layout row
    seed = st(page)["seed"]
    set_layout(page, [1] * 11)
    check("all eleven at 1: total 11", page.text_content("#devTotal") == "Total 11 / 12" and page.is_enabled("#devApply"))
    page.click("#devApply"); page.wait_for_timeout(300); s = st(page)
    check("Apply: same islands, 11 pips in 11 groups", s["seed"] == seed and s["total"] == 11 and s["pips"].count("|") == 10 and not s["won"], s["pips"])
    check("Apply: one box per lantern", page.locator("#devStops label").count() == 11)
    set_layout(page, [3, 3, 3, 3, 1, 0, 0, 0, 0, 0, 0])
    check("a total of 13 is refused", "too many" in page.text_content("#devTotal") and not page.is_enabled("#devApply"))
    set_layout(page, [1, 0, 2, 0, 0, 3, 0, 0, 0, 0, 0])
    page.click("#devApply"); page.wait_for_timeout(300); s = st(page)
    check("mixed layout: 6 questions", s["total"] == 6 and s["pips"] == "1 |2 3 |4 5 6", s["pips"])
    at(page, 0); hop(page); s = st(page)
    check("a lantern with one question: no 'of' count, Keep climbing", s["q"] and s["where"] == "Lantern · 5 ft" and s["title"] == "Question 1 of 6", s["where"])
    answer(page); check("…and its button says Keep climbing", st(page)["cont"] == "Keep climbing")
    page.click("#contBtn"); page.wait_for_timeout(150)
    check("…and it lights", st(page)["lamps"][0])
    at(page, 1); hop(page); s = st(page)
    check("a lantern set to 0 lights with no dialog", s["lamps"][1] and not s["q"])
    at(page, 10); hop(page); page.wait_for_timeout(200); s = st(page)
    check("summit with 0 questions: the chest opens on landing", s["won"] and not s["q"])
    page.wait_for_timeout(3000); page.click("#stayBtn"); page.wait_for_timeout(200)

    # Questions off
    page.check("#devNoQ"); set_layout(page, [0, 0, 3, 0, 0, 3, 0, 0, 3, 0, 3]); page.click("#devApply"); page.wait_for_timeout(300)
    at(page, 2); hop(page); s = st(page)
    check("Questions off: a question lantern lights with no dialog", s["lamps"][2] and not s["q"])
    page.locator("#cv").screenshot(path=os.path.join(args.out, "questions-off.png"))
    page.uncheck("#devNoQ")
    page.close()

    # Topics with fewer questions than the climb
    page = new_page(ctx, errors); load(page, "?dev&seed=7&groups=sampling")
    check("repeat note with fewer questions than the climb", "only 6 questions" in st(page)["note"], st(page)["note"])
    page.close()

    # Without ?dev: no test tools; the lanterns at 100 ft look different
    page = new_page(ctx, errors); load(page, "?seed=7")
    check("no ?dev: test tools hidden", page.locator("#dev").is_hidden() and st(page)["total"] == 12)
    page.close()

    # Phone: twelve pips and the ↺ in one row
    ph = b.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True)
    page = new_page(ph, errors); load(page, "?seed=7")
    box_p, box_r = page.locator("#pips").bounding_box(), page.locator("#restartBtn").bounding_box()
    over = page.evaluate("() => document.documentElement.scrollWidth > innerWidth")
    check("375px: pips in one row beside the ↺", box_p["height"] < 30 and abs((box_p["y"] + box_p["height"] / 2) - (box_r["y"] + box_r["height"] / 2)) < 6 and not over, (box_p, box_r))
    page.locator(".hud").screenshot(path=os.path.join(args.out, "hud-375.png"))
    page.close(); ph.close()

    # Storage blocked
    sb = b.new_context(viewport={"width": 1100, "height": 900})
    sb.add_init_script(BLOCK_STORAGE)
    page = new_page(sb, errors); load(page)
    at(page, 2); hop(page)
    check("storage blocked: the game runs and asks", st(page)["q"])
    page.close(); sb.close()

    check("no console errors or outside requests", not [e for e in errors if "accounts.google.com" not in e], errors[:5])
    b.close()
print("FAILS:", fails)
