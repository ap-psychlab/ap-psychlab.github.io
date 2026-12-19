"""Hall of Illusions checks (unit-2/illusion-museum/), Python Playwright with /usr/bin/google-chrome.

Run against a served repo root:
    python3 tools/tests/illusion-museum.py --base http://localhost:8000 --out /tmp/museum-shots
    (--only engine,cape,garden,light,blind,motion,attention,annex,stair,night,sight,phone,reduced,low,blocked,file runs some groups; --deep makes the
    sight group's sweep four times as dense, for after a new room; --file <repo root> adds the
    file:// check. To compare with a worktree of the last commit, run it against both servers with
    their own --out and diff the screenshots; shadows' edges move by a texel when a room is added.)
Prints one PASS / FAIL line per check and saves screenshots to --out (outside the repo).

The page opens with ?dev&still (no draw loop: the script steps the game with __museum.tick() and
draws with .render(); script.js's header lists the hooks) under software WebGL, with Math.random
seeded so screenshots repeat. Pointer checks use real mouse and touch events at points projected
through the game's camera; a puzzle's state is read from its debug() hook (registry.js, HOOKS).
Frame rates measured this way mean nothing.

Groups:
  engine   what every step relies on: the registry, rings as a player meets them (the camera ends
           up behind the character, upside-down rooms too), the twisting hall (carried round into
           Expectations and back; the camera never inside a shape along the centre line or either
           wall), the reduced-motion skip, find-the-spot (on the ring, 0.5 m off, the free camera),
           shards (rise, hover, taken by walking, placed in the moon circle), pieces by keyboard
           (the ?dev dials), walking into the Ames room, the cape over the sleeves (no vertex
           jumps from one frame to the next, at a walk or a run).
  cape     steps 8d and 8e: the cape over the sleeves, over one stride at a walk and at a run.
           Seen from behind, the cape's outline doesn't move sideways (within 5 mm, either
           side: it bulged 8 to 10 cm on the long side while the cape gave way out from the
           body), and the sleeves' surfaces never cross the cape's (a cuff's rim showed
           through at a run). A film strip from behind at the camera's defaults, eight
           frames a stride, a row walking and a row running: cape-strip.png (needs Pillow).
  garden   step 10f: walking in through the south-west door, the walls, every exhibit's views and
           placard, the faces' controls, each puzzle by mouse and by keyboard, the shards, the
           directory, draw calls.
  light    step 10d: walking in through the west arch, the wing's walls, the checker shadow's
           views and placard, and its proof: squares A and B and the bars are one colour in the
           pixels on screen (the colour sampler's reading), from both views; the sampler by
           mouse and arrow keys; the 3D view stays whole under the loupe (engine/sampler.js,
           pitfalls: needs Pillow, skipped without it); Back puts everything away.
  blind    step 10ag: the blind spot in Light and Color's bay 2 south nook, as a player meets it
           (its ring and prompt, E), its small model in the hall (one mesh; its draw calls), its
           views and placard (both terms), and what makes it work: See it's card spans the stage's
           width and stays in the picture across the dot's range; the dot starts about 600 px from
           the + (on 1366 x 768, the spot's middle in the model: 15.5° out, 1.5° down) and its path
           drops about 1.5° for every 15.5° out; it can go 85% of the stage's width from the +; the
           card round the dot is one flat colour in the pixels on screen; the dot's light lands in
           the drawn blind spot exactly when the status line says so (41 places along the range);
           the controls that show in each view (no line: the dot is the only target); the part
           buttons (a ring grows round the part, one at a time, a second press takes it away); the
           whole model in Inside the eye and From above, the rays as thick in one as the other;
           the rays fade out in See it; ← →, a drag and Spread; Other eye mirrors the card and the
           eye with no view changed; Back keeps the eye and the dot.
  motion   step 10e: walking in through the south arch, the wing's walls, the drum and the table
           stop you, the zoetrope's views and placard, its controls by mouse and keyboard
           (Pause winds it down to a solid drum; Next picture and the arrow keys step it; the
           slider and its line; a drag turns it by hand), and what it's for: through the slits
           a picture's place holds still between one slit and the next while From above shows
           the strip sliding; at every speed nothing flashes more than three times a second
           over more than a quarter of any 10 degree field (the WCAG limit: the picture's
           brightness is read back frame by frame for a second at each speed). The ?dev
           turning cube stands in this wing's west nook.
  attention  step 10g: walking in through the north-west door, the gallery's walls, Count the
           doves from Start to its answer (nine doves land, the penguin crosses from one side
           to the other while birds are still flying, the stepper, Yes / No, the line that
           tells you), the replay with the ring under the penguin, by button and by view;
           it waits for Start; leaving resets it.
  annex    step 10i: Depth's annex and the Ames window. The annex kit's numbers (it starts at
           the outer face of Depth's back wall, through Depth's doorway); walking in from
           Depth's nave over the doorway's threshold, the annex's walls and its own sealed
           doorway, back out again; a wing with no annex keeps its doorway sealed; the warp
           point (the camera inside the annex too) and the directory. The Ames window as a
           player meets it (its ring and prompt, E), its small model in the hall (one mesh),
           and what makes it work: on screen the tall side is the taller at every angle (15°
           steps all the way round), while the board really goes all the way round (its tall
           side behind the axis for half of it) and always the same way; the line that counts
           full turns; Pause / Turn, Speed, Space, ← →, a drag; the rod slides in through the
           pane with an end on either side of the board; See it and From above keep the whole
           board and rod in the picture all the way round; the placard and its three terms;
           leaving takes the rod out and starts the count again.
  stair    step 10h: the spiral stair and the balcony. Walking in through the north-east door,
           climbing with W and the right arrow (the camera never in a shape, the Traveler in
           view), out of the upper door onto the balcony (its rail, its ends, the columns
           through it, its warp point, "you're in"), and the loop: you never get more than a step past
           12.8 m however long you climb, the fox and its footsteps come down with you, and
           the stair one turn down is the same picture: with the loop switched off, the
           Traveler and the camera are put at each end of the jump in turn, from 48 camera
           angles at each of nine spots, and the two pictures compared pixel by pixel (they
           differ only by rounding along edges; with Prototype v13's loop, 8.0 to 11.2 m, the
           balcony door's edge showed, which the last check keeps proving). The frame the
           jump happens in changes no more than the frames either side of it. Coming back
           down there is no jump and the door is where it was. Nothing in view is hidden on
           the climb, from the balcony or through the hole in the dome.
  night    step 11b: day and night. Day is the start; the dial's ring, its prompt and E (the
           change takes about 3 s, the disc turns half a turn with it, a second press turns it
           back from where it is, and what was chosen is saved and comes back on a reload);
           the fox's bubble offers the same; night is the day's lights recoloured (the same
           lights, no shader compiled, the moon where the sun was) and the rotunda is 70 to
           90% as bright on screen as by day (needs Pillow); the cape's motif glows in the
           moonlit patch and in the open garden, never by day, in a wing or on the balcony,
           and the shadow map puts it out at High (its points moved into a roofed wing) but
           not at Low; under reduced motion the change is a half-second fade and the disc is
           the other way up at once; on a phone the prompt and the bubble's buttons are 40 px
           and a tap turns the dial; hiding rooms out of sight still changes no pixel at
           night. By eye: night-*.png (every room at night, High and Low).
  sight    step 12a: only the rooms in sight are drawn (engine/sight.js), and that changes nothing
           you can see: from places and directions all through every room, along a walk in and
           out of each wing with the camera that follows you, and from every full-size
           exhibit's views, the frame drawn with and without hiding is the same in every pixel
           (shadows too); the heaviest views stay within the draw-call budget; the Traveler is
           eight meshes; the page draws about 30 frames a second while nothing happens.
  phone    375 x 740 with touch: no page scroll, See it of each garden exhibit, the checker
           shadow, the zoetrope, the Ames window (the board and its rod in the picture all
           the way round, from See it and From above; a touch drag turns it) and the blind spot (its card spans the stage and stays in the
           picture, its dot reaches 85% of the width, the models fit, a touch drag moves its dot), a tap and a touch drag on pieces, a touch on the sampler, touch targets in
           the view bar; the balcony and the stair (the camera on the narrow screen).
  reduced  reduced motion: turns, swaps and shards are instant; the view bar still works; the
           checker shadow's bars appear at once; the zoetrope stands still until you press Turn; the
           blind spot's rays and part rings appear at once; the Ames window stands still until
           you press Turn and its rod is there at once;
           the stair still loops.
  low      Low quality: the garden draws, no errors; the checker shadow's squares still match; the
           blind spot's card is still one flat colour round the dot;
           the Motion wing and the zoetrope draw; the annex and the Ames window draw; the balcony and
           the stair draw, and the stair's loop still can't be seen.
  blocked  storage blocked: the museum still builds.
  file     from file:// (needs --file).
By eye (screenshots in --out): the Ames room's See it at 375 px and 1920 x 1080 (both statues
whole), each garden view, the garden at Low, the Light and Color wing (light-*: no sunlight
inside it), the checker shadow's views, the blind spot's views (blind-*: the card from See it,
the cut-away eye, from above; the line; the other eye) and its model in the hall (blind-hall),
the annex (annex-*: from Depth's nave, inside, looking back, the nook with the small model, the
directory) and the Ames window (window-*: See it every 45°, the rod, From above, Side by side).
"""
import argparse, json, math, os, re, sys, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", default="http://localhost:8000")
ap.add_argument("--out", default="/tmp/museum-shots")
ap.add_argument("--only", default="")
ap.add_argument("--file", default="")
ap.add_argument("--deep", action="store_true")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
PATH = "/unit-2/illusion-museum/"
ONLY = [s for s in args.only.split(",") if s]
GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
try: from PIL import Image
except Exception: Image = None
GARDEN = ["figure-ground", "kanizsa-stones", "stone-circles", "moonflower-bed", "stepping-stones"]
PUZZLES = GARDEN[1:]

SEED = """(() => { let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();"""
BLOCK = "Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });"
# a world point as page pixels, through the game's camera as last drawn
PROJ = """(p) => { const E = APPSYCH_MUSEUM.engine, c = E.camera; __museum.render();
  const f0 = c.fov; if (E.mode === 'view' && E.fovDrawn) { c.fov = E.fovDrawn; c.updateProjectionMatrix(); }   // as drawn (an hfov view is wider on a narrow stage)
  const v = new E.THREE.Vector3(p[0], p[1], p[2]).project(c); c.fov = f0; c.updateProjectionMatrix();
  const r = E.canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }"""
PIECES = """() => { const E = APPSYCH_MUSEUM.engine; return E.piecesOf(E.open).map(o => { o.updateWorldMatrix(true, false);
  const v = new E.THREE.Vector3().setFromMatrixPosition(o.matrixWorld); return [v.x, v.y, v.z]; }); }"""
DEBUG = "(id) => { const E = APPSYCH_MUSEUM.engine; return E.hooksOf(E.byId(id)).debug(); }"
# a flower's place on the bank (column c from your left, row r from the foot), from the unseen sheet over it
CELL = """(cr) => { const E = APPSYCH_MUSEUM.engine, sheet = E.piecesOf(E.open)[0], d = E.hooksOf(E.open).debug(); sheet.updateWorldMatrix(true, false);
  const v = new E.THREE.Vector3((cr[0] - (d.cols - 1) / 2) * d.pitch, (cr[1] - (d.rows - 1) / 2) * d.pitch, 0).applyMatrix4(sheet.matrixWorld); return [v.x, v.y, v.z]; }"""

fails = 0
def check(name, ok, detail=""):
    global fails
    if not ok: fails += 1
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(detail) if detail != "" else ""), flush=True)

class Museum:
    def __init__(self, pw, base, w=1366, h=768, touch=False, reduced=False, block=False, extra="", still=True, scale=1):
        self.browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=GL)
        kw = dict(viewport={"width": w, "height": h}, device_scale_factor=scale)
        if touch: kw.update(has_touch=True, is_mobile=True)
        if reduced: kw.update(reduced_motion="reduce")
        self.ctx = self.browser.new_context(**kw)
        self.page = p = self.ctx.new_page()
        p.add_init_script(SEED)
        if block: p.add_init_script(BLOCK)
        self.errors = []
        p.on("console", lambda m: self.errors.append(m.text) if m.type == "error" else None)
        p.on("pageerror", lambda e: self.errors.append(str(e)))
        p.on("request", lambda r: None if re.match(r"^(http://(localhost|127\.0\.0\.1)|file:|data:|blob:)", r.url) else self.errors.append("request " + r.url))
        url = base if base.startswith("file:") else base.rstrip("/") + PATH
        p.goto(url + "?dev" + ("&still" if still else "") + extra)
        p.wait_for_function("window.__museum && window.__museum.state().ready", timeout=240000)
        p.add_style_tag(content="#readout{display:none!important}")
        self.cdp = self.ctx.new_cdp_session(p) if touch else None
    def js(self, code, arg=None): return self.page.evaluate(code, arg) if arg is not None else self.page.evaluate(code)
    def m(self, call): return self.page.evaluate("__museum." + call)
    def state(self): return self.m("state()")
    def tick(self, s, keys=None): self.page.evaluate("([s, k]) => __museum.tick(s, k)", [s, keys or []])
    def shot(self, name):
        self.m("render()"); self.page.screenshot(path=os.path.join(args.out, name + ".png"))
    def enter(self, ex, settle=1.7):
        ok = self.m("enter('%s')" % ex); self.tick(settle); return ok
    def leave(self, settle=1.7):
        ok = self.m("leave()"); self.tick(settle); return ok
    def show(self, view): self.m("show('%s')" % view); self.tick(1.2)
    def proj(self, p): return self.js(PROJ, p)
    def pieces(self): return self.js(PIECES)
    def debug(self, ex): return self.js(DEBUG, ex)
    def click(self, p):
        x, y = self.proj(p); self.page.mouse.click(x, y)
    def drag(self, a, b, steps=8):
        ax, ay = self.proj(a); bx, by = self.proj(b)
        self.page.mouse.move(ax, ay); self.page.mouse.down(); self.page.mouse.move(bx, by, steps=steps); self.page.mouse.up()
    def touch(self, pts):   # a finger along page points
        def ev(kind, p): self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": p[0], "y": p[1], "id": 1}]})
        ev("touchStart", pts[0])
        for p in pts[1:]: ev("touchMove", p)
        ev("touchEnd", pts[-1])
    def press(self, name): self.page.get_by_role("button", name=name, exact=True).click()
    def sample(self):   # the colour sampler's reading after a fresh frame
        self.m("render()"); return self.state()["sampler"]
    def sky(self, name):
        """How many points of the 3D view (above the view bar) show the stage's sky-blue background
        instead of the picture: 0 unless part of the canvas wasn't drawn. None without Pillow."""
        if not Image: return None
        path = os.path.join(args.out, name + ".png"); self.page.screenshot(path=path)
        im = Image.open(path).convert("RGB")
        r = self.js("() => { const r = APPSYCH_MUSEUM.engine.canvas.getBoundingClientRect(), b = document.getElementById('viewBar'); return [r.left, r.top, r.width, r.height - (b.hidden ? 0 : b.offsetHeight)]; }")
        n = 0
        for x in range(int(r[0]) + 4, int(r[0] + r[2]) - 4, 9):
            for y in range(int(r[1]) + 14, int(r[1] + r[3]) - 4, 9):
                p = im.getpixel((x, y))
                if p[2] > 170 and p[2] > p[0] + 60: n += 1
        return n
    def close(self): self.browser.close()

def dist(a, b): return math.sqrt(sum((a[i] - b[i]) ** 2 for i in range(len(a))))
def quiet(mu, name):
    check(name + ": no console errors or outside requests", not mu.errors, mu.errors[:3])
    mu.errors.clear()

# ---------------------------------------------------------------- engine
def engine(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("registry: no problems", not probs, probs[:3])
    st = mu.state()
    check("starts in the rotunda", st["room"] == "hub" and st["mode"] == "walk", st["room"])

    # rings as a player meets them: arrive facing another way; after Back the camera is behind the character
    exs = mu.js("APPSYCH_MUSEUM.exhibits().filter(e => !e._bad && e.kind === 'full' && !e.spot).map(e => ({ id: e.id, at: e.ring.at, facing: e.ring.facing, look: e.views[0].look, eye: e.views[0].eye }))")
    for e in exs:
        mu.js("(e) => __museum.place(e.at[0], e.at[1], e.at[2], e.facing + 140)", e)
        ok = mu.m("act()"); mu.tick(1.6)
        opened = mu.state()["exhibit"] == e["id"]
        mu.leave()
        s = mu.state()
        to_cam = [s["camPos"][i] - s["pos"][i] for i in (0, 2)]
        b = math.radians(e["facing"]); f = [math.sin(b), -math.cos(b)]
        behind = to_cam[0] * f[0] + to_cam[1] * f[1]
        check("ring as met: " + e["id"], bool(ok) and opened and s["mode"] == "walk" and behind < -1.5 and s["characterShown"], "camera %.2f m along its facing, %s m back" % (behind, s["camDist"]))

    # the twisting hall: carried round into Expectations, and back; the camera never inside a shape
    INSIDE = "() => { const s = __museum.state(); return __museum.probe(s.camPos[0], s.camPos[1], s.camPos[2]).inside; }"
    for z, label in ((0, "centre line"), (1.55, "south wall"), (-1.55, "north wall")):
        mu.m("place(10, 0, %s, 90)" % z); inside = 0
        for i in range(16):
            mu.tick(0.5, ["KeyW"]); inside += 1 if mu.js(INSIDE) else 0
        s = mu.state()
        check("twisting hall, " + label + ": into Expectations", s["room"] == "expectations" and abs(s["pos"][1] - 4) < 0.2 and inside == 0, "%s at y %.2f, camera inside a shape %d times" % (s["room"], s["pos"][1], inside))
    mu.m("cam(270, 16, 1)"); inside = 0
    for i in range(18):
        mu.tick(0.5, ["KeyW"]); inside += 1 if mu.js(INSIDE) else 0
    s = mu.state()
    check("twisting hall: and back to the rotunda", s["room"] == "hub" and abs(s["pos"][1]) < 0.2 and inside == 0, "%s at y %.2f" % (s["room"], s["pos"][1]))

    # the reduced-motion skip
    mu.m("motion(true)"); mu.m("place(15.4, 0, 0, 90)"); ok = mu.m("act()"); mu.tick(1.5)
    s = mu.state()
    check("skip: fades to the far end", bool(ok) and dist(s["pos"], [50.2, 4, 0]) < 0.3, s["pos"])
    mu.m("motion(null)")

    # find the spot: the broken square
    sq = mu.js("(() => { const e = APPSYCH_MUSEUM.getExhibit('broken-square'); return { at: e.ring.at, facing: e.ring.facing, eye: e.spot.eye }; })()")
    b = math.radians(sq["facing"] + 90)
    mu.js("(a) => __museum.place(a[0], a[1], a[2], a[3])", [sq["at"][0] + math.sin(b) * 0.5, 0, sq["at"][2] - math.cos(b) * 0.5, sq["facing"]]); mu.m("cam(%s, 16, 1)" % sq["facing"]); mu.tick(0.3)
    off = "broken-square" in mu.state()["puzzles"]["solved"]
    mu.js("(e) => __museum.view(e.eye[0], e.eye[1], e.eye[2], e.facing, -3)", {"eye": sq["eye"], "facing": sq["facing"]}); mu.tick(0.3)
    free = "broken-square" in mu.state()["puzzles"]["solved"]
    mu.js("(a) => __museum.place(a[0], a[1], a[2], a[3])", sq["at"] + [sq["facing"]]); mu.m("cam(%s, 16, 1)" % sq["facing"]); mu.tick(0.3)
    on = "broken-square" in mu.state()["puzzles"]["solved"]
    check("find the spot: on the ring only", on and not off and not free, "on %s, 0.5 m off %s, free camera %s" % (on, off, free))

    # its shard: rises, hovers, is taken by walking into it, and goes into the moon circle
    mu.tick(3)
    out = mu.state()["shards"]["out"]
    hover = bool(out) and out[0]["state"] == "hover"
    if out:
        mu.js("(p) => __museum.place(p[0], 0, p[2] + 1.2, 0)", out[0]["pos"]); mu.tick(1.0, ["KeyW"])
    s = mu.state()["shards"]
    check("shard: rises, hovers, taken by walking", hover and s["found"] == 1 and s["carried"] == 1, s)
    mu.m("place(0, 0, 0.5, 0)"); placed = mu.m("act()"); mu.tick(1.0)
    s = mu.state()
    check("moon circle: shard placed", bool(placed) and s["shards"]["placed"] == 1 and s["shards"]["carried"] == 0 and s["counter"] == "1 / 9", s["counter"])

    # pieces by keyboard: the ?dev dials
    mu.enter("test-dials"); mu.page.locator("#view").focus()
    mu.page.keyboard.press("Tab")
    first = mu.state()["puzzles"]["piece"]
    for i, n in enumerate([2, 5, 3]):
        mu.m("piece(%d)" % i)
        for k in range((8 - n) % 8): mu.page.keyboard.press("ArrowRight")
    s = mu.state()
    check("pieces by keyboard: Tab reaches the first dial, arrows solve it", first == 0 and "test-dials" in s["puzzles"]["solved"], s["puzzles"])
    mu.leave()

    # the Ames room: See it at two sizes (by eye), and walking in through its low door
    mu.enter("ames-room"); mu.shot("ames-see-1366"); mu.leave()
    mu.m("place(63.9, 4, 1.5, 0)"); p0 = mu.state()["pos"]; mu.tick(2.5, ["KeyW"]); p1 = mu.state()["pos"]
    check("Ames room: you can walk in", dist(p0, p1) > 2.5 and mu.state()["room"] == "expectations", "moved %.1f m to %s" % (dist(p0, p1), p1))
    # the cape over the sleeves (step 10d): the cloth follows the arm smoothly. Before, vertices on its long
    # side jumped up to 74 mm in a frame at a walk; a walking arm now moves it about 13 mm a frame, a running one 22
    CAPE = """(keys) => { const E = APPSYCH_MUSEUM.engine, cape = E.traveler.capeVerts;
      if (!cape || cape.length !== 425 * 3) return -1;
      __museum.place(0, 0, 13, 0); __museum.tick(1.5, keys); let prev = null, worst = 0;
      for (let f = 0; f < 90; f++) { __museum.tick(1 / 60, keys); const p = Array.from(cape);
        if (prev) for (let i = 0; i < p.length; i += 3) worst = Math.max(worst, Math.hypot(p[i] - prev[i], p[i + 1] - prev[i + 1], p[i + 2] - prev[i + 2]));
        prev = p; }
      return Math.round(worst * 1000); }"""
    w = mu.js(CAPE, ["KeyW", "ShiftLeft"]); r = mu.js(CAPE, ["KeyW"])
    check("cape: no vertex jumps at a walk or a run", 0 <= w <= 20 and 0 <= r <= 30, "%d mm a frame walking, %d running" % (w, r))
    mu.m("place(0, 0, 6, 0)"); mu.tick(1.2, ["KeyW", "ShiftLeft"]); mu.m("cam(0, 14, 0.6)"); mu.shot("cape-walking")
    quiet(mu, "engine")
    mu.close()
    for w, h in ((375, 740), (1920, 1080)):
        mu = Museum(pw, args.base, w=w, h=h)
        mu.enter("ames-room"); mu.shot("ames-see-%d" % w); mu.close()

# ---------------------------------------------------------------- garden
# steps 8d and 8e: the cape and the sleeves over one stride. The cape's and the sleeves' vertices are in the Traveler's own frame (x is her
# left and right), so "sideways" is as seen from behind whichever way she walks. Each is a grid of points (the cape 25
# across by 17 down, a sleeve 19 round by 17 along), so their triangles are known without the page's geometry
CAPE_STRIDE = """(keys) => { const E = APPSYCH_MUSEUM.engine, T = E.traveler, cape = T.capeVerts, SL = T.sleeveVerts;
  const grid = (cols, rows, c0, c1) => { const t = []; for (let j = 0; j < rows - 1; j++) for (let i = c0; i < c1; i++) { const a = j * cols + i; t.push([a, a + cols, a + 1], [a + 1, a + cols, a + cols + 1]); } return t; };
  const edges = (tris) => { const s = new Set(), o = []; for (const t of tris) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], key = a < b ? a * 4096 + b : b * 4096 + a; if (!s.has(key)) { s.add(key); o.push([a, b]); } } return o; };
  const hit = (P, p, q, B, a, b, c) => {   // the edge p-q of P through the triangle a b c of B
    const px = P[p * 3], py = P[p * 3 + 1], pz = P[p * 3 + 2], dx = P[q * 3] - px, dy = P[q * 3 + 1] - py, dz = P[q * 3 + 2] - pz;
    const ax = B[a * 3], ay = B[a * 3 + 1], az = B[a * 3 + 2], ux = B[b * 3] - ax, uy = B[b * 3 + 1] - ay, uz = B[b * 3 + 2] - az, vx = B[c * 3] - ax, vy = B[c * 3 + 1] - ay, vz = B[c * 3 + 2] - az;
    const hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, det = ux * hx + uy * hy + uz * hz;
    if (Math.abs(det) < 1e-12) return false;
    const f = 1 / det, sx = px - ax, sy = py - ay, sz = pz - az, u = f * (sx * hx + sy * hy + sz * hz);
    if (u < 0 || u > 1) return false;
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (dx * qx + dy * qy + dz * qz);
    if (v < 0 || u + v > 1) return false;
    const t = f * (vx * qx + vy * qy + vz * qz); return t > 0 && t < 1; };
  const crossings = (A, eA, B, tB) => { let n = 0;
    const box = tB.map(t => { const b = [9, 9, 9, -9, -9, -9]; for (const v of t) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], B[v * 3 + k]); b[k + 3] = Math.max(b[k + 3], B[v * 3 + k]); } return b; });
    for (const [p, q] of eA) for (let i = 0; i < tB.length; i++) { const b = box[i]; let out = false;
      for (let k = 0; k < 3 && !out; k++) out = Math.max(A[p * 3 + k], A[q * 3 + k]) < b[k] || Math.min(A[p * 3 + k], A[q * 3 + k]) > b[k + 3];
      if (!out && hit(A, p, q, B, tB[i][0], tB[i][1], tB[i][2])) n++; }
    return n; };
  if (!cape || cape.length !== 425 * 3 || !SL || SL.length !== 2 || SL[0].length !== 323 * 3) return null;
  __museum.place(0, 0, 13, 0); __museum.tick(1.5, keys);
  const sp = E.ctl.speed, run = Math.max(0, Math.min(1, (sp - E.MOVE.walk) / (E.MOVE.run - E.MOVE.walk))), n = Math.round((1.3 + 0.7 * run) / sp * 60);
  const lo = new Float32Array(425).fill(9), hi = new Float32Array(425).fill(-9), half = [grid(25, 17, 0, 12), grid(25, 17, 12, 24)], halfE = half.map(edges), sT = grid(19, 17, 0, 18), sE = edges(sT);
  let cross = 0;
  for (let f = 0; f < n; f++) { __museum.tick(1 / 60, keys);
    for (let v = 0; v < 425; v++) { lo[v] = Math.min(lo[v], cape[v * 3]); hi[v] = Math.max(hi[v], cape[v * 3]); }
    SL.forEach((S, k) => { cross += crossings(S, sE, cape, half[k]) + crossings(cape, halfE[k], S, sT); }); }   // sleeves: her left, then her right
  let R = 0, L = 0;
  for (let v = 0; v < 425; v++) { const c = v % 25; if (c >= 22) R = Math.max(R, hi[v] - lo[v]); if (c <= 2) L = Math.max(L, hi[v] - lo[v]); }
  return { speed: +sp.toFixed(2), cross, long: Math.round(R * 1000), short: Math.round(L * 1000) }; }"""
def cape(pw):
    mu = Museum(pw, args.base, w=1600, h=900, scale=2)
    GAITS = (("walk", "walking", ["KeyW", "ShiftLeft"], 1.3 / 1.9 / 8), ("run", "running", ["KeyW"], 2.0 / 5.2 / 8))
    for gait, name, keys, per in GAITS:
        r = mu.js(CAPE_STRIDE, keys)
        check("cape: its outline keeps still sideways, %s" % name, r is not None and r["long"] <= 5 and r["short"] <= 5, r and "long side %d mm, short side %d mm over a stride at %.1f m/s" % (r["long"], r["short"], r["speed"]))
        check("cape: no sleeve comes through it, %s" % name, r is not None and r["cross"] == 0, r and "%d crossings" % r["cross"])
    # a film strip from behind at the camera's defaults (5 m back, 16 degrees down): eight frames a stride, a row a gait
    if Image:
        import io
        CW, CH, NF, LAB = 230, 330, 8, 52
        sheet = Image.new("RGB", (CW * 2 * NF, (CH * 2 + LAB) * len(GAITS)), (24, 24, 24))
        try:
            from PIL import ImageDraw, ImageFont
            draw = ImageDraw.Draw(sheet); font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)
        except Exception: draw = None
        for row, (gait, name, keys, per) in enumerate(GAITS):
            mu.m("place(0, 0, -22, 0)"); mu.m("cam(0, 16, 1)"); mu.tick(1.6, keys)
            y = row * (CH * 2 + LAB)
            if draw: draw.text((16, y + 6), name.capitalize() + (" (Shift held)" if gait == "walk" else ""), fill=(255, 255, 255), font=font)
            for f in range(NF):
                n = max(2, round(per * 60)); mu.js("([s, k, d]) => __museum.tick(s, k, d)", [per, keys, per / n])
                t = mu.js("() => APPSYCH_MUSEUM.engine.traveler.root.position.toArray()")
                x, yy = mu.proj([t[0], t[1] + 0.82, t[2]])
                png = mu.page.screenshot(clip={"x": x - CW / 2, "y": yy - CH / 2, "width": CW, "height": CH})
                sheet.paste(Image.open(io.BytesIO(png)).convert("RGB"), (f * CW * 2, y + LAB))
        sheet.save(os.path.join(args.out, "cape-strip.png"))
    quiet(mu, "cape")
    mu.close()

def solve_circles(mu, tap):
    """Swap stones until every circle is one size; tap(slot) picks a stone."""
    d = mu.debug("stone-circles"); per = d["per"]; sizes = d["sizes"]; n = len(sizes) // per
    import itertools
    best = min(itertools.permutations(range(n)), key=lambda t: sum(1 for i, s in enumerate(sizes) if s != t[i // per]))
    swaps = 0
    while True:
        sizes = mu.debug("stone-circles")["sizes"]
        wrong = [i for i, s in enumerate(sizes) if s != best[i // per]]
        if not wrong: return swaps
        i = wrong[0]
        j = next((j for j in wrong if sizes[j] == best[i // per] and sizes[i] == best[j // per]), None)
        if j is None: j = next(j for j in wrong if sizes[j] == best[i // per])
        tap(i); mu.tick(0.1); tap(j); mu.tick(0.7); swaps += 1
        if swaps > 20: return -1

def garden(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("garden: registry has no problems", not probs, probs[:3])
    ids = mu.js("APPSYCH_MUSEUM.exhibits().filter(e => e.room === 'gestalt-garden').map(e => e.id)")
    check("garden: its five exhibits are registered", sorted(ids) == sorted(GARDEN), ids)

    # on foot through the south-west door
    mu.m("place(-9.2, 0, 9.2, 225)"); inside = 0
    for i in range(6):
        mu.tick(0.5, ["KeyW"])
        s = mu.state(); inside += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] else 0
    s = mu.state()
    check("garden: you can walk in from the rotunda", s["room"] == "gestalt-garden" and inside == 0, "%s at %s" % (s["room"], s["pos"]))
    mu.shot("garden-walked-in")
    # the walls stop you (run at each for 3 s from the middle of the lawn); the sealed gate too
    for facing, label in ((315, "north-west"), (135, "south-east"), (225, "the gate")):
        mu.m("place(-21.2, 0, 21.2, %d)" % facing) if facing == 225 else mu.m("place(-23.3, 0, 23.3, %d)" % facing)
        mu.tick(3, ["KeyW"]); s = mu.state()
        check("garden: stopped at the wall, " + label, s["room"] == "gestalt-garden", s["pos"])
    ok = mu.m("warp('gestalt-garden')"); mu.tick(0.6); s = mu.state()
    check("garden: warp point", bool(ok) and s["room"] == "gestalt-garden" and not mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"], s["pos"])
    mu.shot("garden-warp")
    for name, v in (("garden-in", (-15.5, 2.2, 15.5, 225, -8)), ("garden-back", (-24.2, 2.4, 24.2, 45, 2)), ("garden-top", (-20.5, 38, 22.5, 225, -89))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")

    # every exhibit: its views draw, the placard opens (a goal-only puzzle hides the rest), Back returns
    for ex in GARDEN:
        ok = mu.enter(ex)
        views = mu.js("APPSYCH_MUSEUM.getExhibit('%s').views.map(v => v.id)" % ex)
        for v in views:
            mu.show(v); mu.shot("%s-%s" % (ex, v))
        mu.show(views[0])
        mu.m("placard()")
        pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent,
          goal: !document.getElementById('placardGoalWrap').hidden, main: !document.getElementById('placardMain').hidden,
          terms: document.querySelectorAll('#placardTerms details, #placardTerms .th-term, #placardTerms li').length, termsHidden: document.getElementById('placardTerms').hidden })""")
        mu.page.keyboard.press("Escape")
        puzzle = ex in PUZZLES; locked = ex == "kanizsa-stones"
        check("%s: views and placard" % ex, bool(ok) and pl["open"] and pl["goal"] == puzzle and pl["main"] == (not locked) and pl["termsHidden"] == locked, pl)
        mu.leave()
        check("%s: Back returns to walking" % ex, mu.state()["mode"] == "walk")

    # Faces or vase: its controls
    mu.enter("figure-ground")
    rng = mu.page.locator("#viewControls input[type=range]")
    rng.focus(); [mu.page.keyboard.press("ArrowRight") for _ in range(30)]
    g1 = mu.debug("figure-ground")["gap"]
    mu.page.get_by_role("button", name="Faces", exact=True).click(); t1 = mu.debug("figure-ground")["trace"]; mu.shot("figure-ground-trace-faces")
    mu.page.get_by_role("button", name="Vase", exact=True).click(); mu.shot("figure-ground-trace-vase")
    mu.page.get_by_role("button", name="Swap tones").click(); d = mu.debug("figure-ground"); mu.shot("figure-ground-swapped")
    check("faces: Gap, Trace and Swap tones", g1 > 0.1 and t1 == "faces" and d["trace"] == "vase" and d["swapped"], d)
    mu.page.get_by_role("button", name="Swap tones").click(); mu.page.get_by_role("button", name="None", exact=True).click()
    mu.show("side"); auto = mu.debug("figure-ground")["trace"]
    check("faces: a trace you chose stays in the reveal views", auto == "none", auto)
    mu.leave()
    mu.enter("figure-ground"); mu.show("side"); auto = mu.debug("figure-ground")["trace"]; mu.show("see"); back = mu.debug("figure-ground")["trace"]
    check("faces: From the side draws the vase until you choose", auto == "vase" and back == "none", [auto, back])
    mu.leave()

    # Kanizsa stones by mouse: click each stone round to its notch; a drag turns one away again
    mu.enter("kanizsa-stones")
    label0 = mu.js("document.getElementById('explainBtn').textContent")
    pcs = mu.pieces(); d = mu.debug("kanizsa-stones")
    for i, pc in enumerate(pcs):
        for n in range((d["steps"] - d["turns"][i]) % d["steps"]):
            mu.click(pc); mu.tick(0.5)
    d = mu.debug("kanizsa-stones"); s = mu.state()
    note = mu.js("document.getElementById('viewNote').hidden ? '' : document.getElementById('viewNote').textContent")
    check("Kanizsa: solved by clicking the stones round", d["aligned"] and "kanizsa-stones" in s["puzzles"]["solved"] and label0 == "What’s the goal?" and note.startswith("Solved"), d)
    mu.tick(1.0); mu.shot("kanizsa-outline-running"); mu.tick(3); gone = not mu.debug("kanizsa-stones")["outline"]
    mu.show("above"); mu.shot("kanizsa-solved-above")
    mu.page.get_by_role("button", name="Trace the triangle").click(); on = mu.debug("kanizsa-stones")["outline"]; mu.shot("kanizsa-traced")
    mu.page.get_by_role("button", name="Trace the triangle").click()
    check("Kanizsa: the outline runs once and fades; Trace shows it", gone and on)
    pcs = mu.pieces(); x, y = mu.proj(pcs[1])
    mu.page.mouse.move(x + 22, y); mu.page.mouse.down()
    for dx, dy in ((16, 16), (0, 22), (-16, 16)): mu.page.mouse.move(x + dx, y + dy, steps=4)
    mu.page.mouse.up(); mu.tick(0.6)
    d = mu.debug("kanizsa-stones")
    check("Kanizsa: dragging a stone turns it (the triangle goes)", not d["aligned"] and d["turns"][1] != 0, d)
    mu.page.locator("#view").focus(); mu.page.keyboard.press("Tab"); mu.page.keyboard.press("Tab")
    for n in range((d["steps"] - d["turns"][1]) % d["steps"]): mu.page.keyboard.press("ArrowRight"); mu.tick(0.5)
    check("Kanizsa: and the keyboard turns it back", mu.debug("kanizsa-stones")["aligned"], mu.debug("kanizsa-stones"))
    mu.leave()

    # Stone circles: a pick and a swap by mouse, a drag onto another stone, then the rest by keyboard
    mu.enter("stone-circles")
    pcs = mu.pieces(); d0 = mu.debug("stone-circles")["sizes"]
    a = 0; b = next(i for i, s in enumerate(d0) if s != d0[0] and i >= d0.__len__() // 3)
    mu.click(pcs[a]); mu.tick(0.1); picked = mu.debug("stone-circles")["picked"]; mu.shot("stone-circles-picked")
    mu.click(pcs[b]); mu.tick(0.2); mu.shot("stone-circles-swapping"); mu.tick(0.6)
    d1 = mu.debug("stone-circles")["sizes"]
    check("stone circles: click one, then another, to swap", picked == a and d1[a] == d0[b] and d1[b] == d0[a], [a, b])
    c = next(i for i, s in enumerate(d1) if s != d1[1] and i > 1)
    mu.drag(pcs[1], pcs[c]); mu.tick(0.7)
    d2 = mu.debug("stone-circles")["sizes"]
    check("stone circles: drag one onto another to swap", d2[1] == d1[c] and d2[c] == d1[1], [1, c])
    mu.page.locator("#view").focus()
    def key_tap(i): mu.m("piece(%d)" % i); mu.page.keyboard.press("Space")
    n = solve_circles(mu, key_tap)
    s = mu.state(); d = mu.debug("stone-circles")
    check("stone circles: sorted by keyboard (Space picks)", n >= 0 and d["sorted"] and "stone-circles" in s["puzzles"]["solved"], "%d swaps" % n)
    mu.show("above"); mu.shot("stone-circles-sorted-above"); mu.show("see"); mu.shot("stone-circles-sorted")
    mu.leave()

    # Moonflower bed: one swap by mouse, the rest by keyboard (arrow keys move the marker, Space picks)
    mu.enter("moonflower-bed")
    d = mu.debug("moonflower-bed"); cols = d["cols"]
    def pairs(d):
        outs = [i for i in range(len(d["white"])) if d["white"][i] and not d["target"][i]]
        ins = [i for i in range(len(d["white"])) if not d["white"][i] and d["target"][i]]
        return list(zip(outs, ins))
    todo = pairs(d)
    a, b = todo[0]
    mu.click(mu.js(CELL, [a % cols, a // cols])); mu.tick(0.1); picked = mu.debug("moonflower-bed")["picked"]; mu.shot("moonflower-picked")
    mu.click(mu.js(CELL, [b % cols, b // cols])); mu.tick(0.16); mu.shot("moonflower-swapping"); mu.tick(0.4)
    d = mu.debug("moonflower-bed")
    check("moonflowers: click one, then another, to swap", picked == a and d["white"][b] == 1 and d["white"][a] == 0 and len(pairs(d)) == len(todo) - 1, len(pairs(d)))
    mu.page.locator("#view").focus(); mu.page.keyboard.press("Tab")
    check("moonflowers: Tab reaches the bed", mu.state()["puzzles"]["piece"] == 0)
    def go(cell):
        cur = mu.debug("moonflower-bed")["cursor"]
        dc = cell % cols - cur % cols; dr = cell // cols - cur // cols
        for _ in range(abs(dc)): mu.page.keyboard.press("ArrowRight" if dc > 0 else "ArrowLeft")
        for _ in range(abs(dr)): mu.page.keyboard.press("ArrowUp" if dr > 0 else "ArrowDown")
    first = True
    for a, b in pairs(d):
        go(a); mu.page.keyboard.press("Space"); go(b)
        if first: mu.shot("moonflower-keyboard"); first = False
        mu.page.keyboard.press("Space"); mu.tick(0.5)
    d = mu.debug("moonflower-bed"); s = mu.state()
    check("moonflowers: sorted by keyboard", d["sorted"] and "moonflower-bed" in s["puzzles"]["solved"], len(pairs(d)))
    mu.tick(0.6); mu.shot("moonflower-ripple"); mu.tick(3); mu.shot("moonflower-sorted")
    mu.leave()

    # Stepping stones: a drag by mouse (it can't pass its neighbour), then the keyboard to 3, 1, 4
    mu.enter("stepping-stones")
    pcs = mu.pieces(); d = mu.debug("stepping-stones"); pl = d["places"]
    step = [(pcs[1][i] - pcs[0][i]) / (pl[1] - pl[0]) for i in range(3)]
    def at(place): return [pcs[0][i] + step[i] * (place - pl[0]) for i in range(3)]
    mu.drag(pcs[7], at(1), steps=12); mu.tick(0.1)
    d = mu.debug("stepping-stones")
    check("stepping stones: a dragged stone stops at its neighbour", d["places"][7] == d["places"][6] + 1, d["places"])
    reads = mu.js("document.querySelector('#viewControls [role=status] b').textContent")
    check("stepping stones: the row's reading is shown", reads == " · ".join(str(n) for n in d["reads"]), reads)
    mu.shot("stepping-stones-dragged")
    mu.page.locator("#view").focus(); mu.page.keyboard.press("Tab")
    want = [0, 1, 2, 4, 6, 7, 8, 9]
    for i in list(range(8)):
        mu.m("piece(%d)" % i)
        cur = mu.debug("stepping-stones")["places"][i]
        for _ in range(abs(cur - want[i])): mu.page.keyboard.press("ArrowLeft" if want[i] < cur else "ArrowRight")
    d = mu.debug("stepping-stones"); s = mu.state()
    check("stepping stones: 3, 1, 4 by keyboard", d["reads"] == d["goal"] and d["solved"] and "stepping-stones" in s["puzzles"]["solved"], d["reads"])
    mu.shot("stepping-stones-solved"); mu.show("level"); mu.shot("stepping-stones-solved-level")
    mu.leave()

    # the four shards: each hovers where a player can reach it, and is taken by E
    mu.tick(4)
    out = mu.state()["shards"]["out"]
    check("garden: four shards hover", sorted(o["id"] for o in out if o["state"] == "hover") == sorted(PUZZLES), [(o["id"], o["state"]) for o in out])
    mu.shot("garden-shards")
    found0 = mu.state()["shards"]["found"]
    for o in out:
        mu.js("(p) => __museum.place(p[0] + 0.9, 0, p[2] + 0.9, 315)", o["pos"]); mu.m("act()"); mu.tick(0.8)
    s = mu.state()
    check("garden: shards taken with E", s["shards"]["found"] == found0 + 4 and not s["shards"]["out"], s["shards"])

    # the directory lists the garden, its exhibits, and marks the solved puzzles
    mu.m("directory()"); mu.page.wait_for_timeout(200)
    txt = mu.js("document.getElementById('dirList').innerText")
    check("directory: the garden and its exhibits", all(t in txt for t in ("Gestalt Garden", "Faces or vase", "Kanizsa stones", "Stone circles", "Moonflower bed", "Stepping stones")), "")
    mu.page.screenshot(path=os.path.join(args.out, "garden-directory.png"))
    mu.page.keyboard.press("Escape")
    quiet(mu, "garden")
    mu.close()

# ---------------------------------------------------------------- light and color
SAME = "the same color"
def light(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("light: registry has no problems", not probs, probs[:3])
    # on foot through the west arch
    mu.m("place(-12, 0, 0, 270)"); inside = 0
    for i in range(6):
        mu.tick(0.5, ["KeyW"])
        s = mu.state(); inside += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] else 0
    s = mu.state()
    check("light: you can walk in from the rotunda", s["room"] == "light-and-color" and inside == 0, "%s at %s" % (s["room"], s["pos"]))
    mu.shot("light-walked-in")
    # the walls stop you (run at each for 3 s from the nave): the sealed doorway, bay 2's plain wall, a nook's back wall
    for place, label, ok in (("place(-25, 0, 0, 270)", "the sealed doorway", lambda p: p[0] > -32.6),
                             ("place(-26, 0, 0, 0)", "bay 2's north wall", lambda p: p[2] > -3.0),
                             ("place(-26, 0, 0, 180)", "a nook's back wall", lambda p: p[2] < 6.0)):
        mu.m(place); mu.tick(3, ["KeyW"]); s = mu.state()
        check("light: stopped at " + label, s["room"] == "light-and-color" and ok(s["pos"]), s["pos"])
    ok = mu.m("warp('light-and-color')"); mu.tick(0.6); s = mu.state()
    check("light: warp point", bool(ok) and s["room"] == "light-and-color" and not mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"], s["pos"])
    mu.shot("light-warp")
    for name, v in (("light-in", (-17.4, 2.6, 0, 270, -4)), ("light-back", (-28.6, 2.2, 1.3, 88, -2)), ("light-nook", (-20, 1.7, -1.6, 180, -6))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")

    # the checker shadow, as a player meets it: step into its ring facing another way and press E
    ring = [e for e in mu.state()["exhibits"] if e["id"] == "checker-shadow"]
    check("checker: registered, with its ring in bay 1's south nook", bool(ring) and abs(ring[0]["ring"][0] + 20) < 0.01 and abs(ring[0]["ring"][2] - 3.35) < 0.01, ring)
    mu.m("place(%s, 0, %s, 20)" % (ring[0]["ring"][0], ring[0]["ring"][2])); mu.tick(0.1)
    check("checker: the prompt offers it", mu.state()["prompt"] == "Jump in: Checker shadow", mu.state()["prompt"])
    mu.m("act()"); mu.tick(1.7); s = mu.state()
    check("checker: E jumps into its own space", s["exhibit"] == "checker-shadow" and s["inside"] and s["exhibitView"] == "see", [s["exhibit"], s["inside"]])
    d = mu.debug("checker-shadow"); same = d["same"]
    for v in ("see", "around"):
        mu.show(v); mu.shot("checker-" + v)
    mu.show("see")
    mu.m("placard()")
    pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent, main: !document.getElementById('placardMain').hidden,
      terms: document.querySelectorAll('#placardTerms details, #placardTerms .th-term, #placardTerms li').length })""")
    check("checker: the placard explains it, with its terms", pl["open"] and pl["title"] == "Checker shadow" and pl["main"] and pl["terms"] >= 2, pl)
    mu.page.screenshot(path=os.path.join(args.out, "checker-placard.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)

    # the proof: the pixels of A and B are one colour
    mu.press("Sample colors")
    mu.press("Square A"); a = mu.sample(); mu.shot("checker-sample-a")
    mu.press("Square B"); b = mu.sample(); mu.shot("checker-sample-b")
    check("checker: squares A and B are the same colour on screen", a and b and a["rgb"] == same and b["rgb"] == same, [a, b, same])
    txt = mu.page.locator(".view-read").inner_text()
    check("checker: the readout keeps both readings and says so", "Square A: R %d, G %d, B %d" % tuple(same) in txt and "Square B" in txt and SAME in txt, txt)
    # ...while the squares round them aren't: a light square in the light, a dark square in the shadow
    x, y = mu.proj([-3, 0.002, -1.2]); mu.page.mouse.move(x, y); lit = mu.sample()
    x, y = mu.proj([1.2, 0.002, 0.3]); mu.page.mouse.move(x, y); dark = mu.sample()
    check("checker: the mouse moves the loupe; A's neighbour is lighter, B's darker", lit and dark and lit["rgb"][0] > same[0] + 40 and dark["rgb"][0] < same[0] - 30, [lit, dark])
    x0 = dark["x"]; mu.page.keyboard.press("ArrowRight"); k1 = mu.sample()["x"]; mu.page.keyboard.press("Shift+ArrowLeft"); k2 = mu.sample()["x"]
    check("checker: the arrow keys move the loupe (Shift: one pixel)", k1 == x0 + 6 and k2 == x0 + 5, [x0, k1, k2])
    n = mu.sky("checker-loupe")
    if n is not None: check("checker: the 3D view is whole under the loupe", n == 0, "%d sky-blue points" % n)
    # the bars are that colour too (sampled between the squares, on a bar)
    mu.press("Join the squares"); mu.tick(0.2); half = mu.debug("checker-shadow")["bars"]; mu.tick(1.0); d = mu.debug("checker-shadow")
    x, y = mu.proj([-1.143, 0.008, -0.214]); mu.page.mouse.move(x, y); bar = mu.sample(); mu.shot("checker-bars")
    check("checker: the bars fade in and are the same colour", 0 < half < 1 and d["bars"] == 1 and bar["rgb"] == same, [half, d["bars"], bar])
    mu.press("Remove bars"); mu.tick(1.0); off = mu.sample()
    check("checker: without the bars that spot is a square's own colour again", mu.debug("checker-shadow")["bars"] == 0 and off["rgb"] != same, off)
    # from any side
    mu.show("around"); mu.press("Square A"); a = mu.sample(); mu.press("Square B"); b = mu.sample(); mu.shot("checker-around-b")
    check("checker: still the same from Walk around", a["rgb"] == same and b["rgb"] == same, [a, b])
    n = mu.sky("checker-loupe-around")
    if n is not None: check("checker: the 3D view is whole in Walk around too", n == 0, "%d sky-blue points" % n)
    # Back puts it all away
    mu.press("Join the squares"); mu.tick(1.0); mu.leave(); s = mu.state()
    hidden = mu.js("[document.getElementById('loupe').hidden, document.getElementById('loupeDot').hidden]")
    check("checker: Back puts the sampler away", s["mode"] == "walk" and s["sampler"] is None and hidden == [True, True], [s["sampler"], hidden])
    mu.enter("checker-shadow"); d = mu.debug("checker-shadow")
    check("checker: and the next visit starts with the illusion", not d["joined"] and d["bars"] == 0 and not d["sampling"], d)
    mu.leave()
    mu.m("directory()"); mu.page.wait_for_timeout(200)
    txt = mu.js("document.getElementById('dirList').innerText")
    check("directory: Light and Color and its exhibit", "Light and Color" in txt and "Checker shadow" in txt, "")
    mu.page.screenshot(path=os.path.join(args.out, "light-directory.png"))
    mu.page.keyboard.press("Escape")
    quiet(mu, "light")
    mu.close()

# ---------------------------------------------------------------- the blind spot (step 10ag)
# pixels of the 3D view as drawn (page points), read back from the canvas after a fresh frame
PIX = """(pts) => { const E = APPSYCH_MUSEUM.engine, gl = E.renderer.getContext(); __museum.render();
  const r = E.canvas.getBoundingClientRect(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(4);
  return pts.map(p => { const x = Math.floor((p[0] - r.left) * w / r.width), y = Math.floor(h - (p[1] - r.top) * h / r.height);
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0], b[1], b[2]]; }); }"""
# the part of the stage above the view bar, in page pixels: [left, top, right, bottom]
ABOVE_BAR = "(() => { const s = document.getElementById('stage').getBoundingClientRect(), b = document.getElementById('viewBar').getBoundingClientRect(); return [s.left, s.top, s.right, b.top]; })()"
SPREAD = "(v) => { const r = document.querySelector('#viewControls input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }"
# the exhibit's controls that show in the open view
SHOWN = "() => [...document.querySelectorAll('#viewControls button, #viewControls input, #viewControls .view-key')].filter(e => e.offsetParent && e.getBoundingClientRect().width > 0).map(e => e.type === 'range' ? 'Spread' : e.classList.contains('view-key') ? 'legend' : e.textContent)"
PRESSED = "[...document.querySelectorAll('#viewControls [data-part]')].map(e => e.getAttribute('aria-pressed'))"
def hexrgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def css_colours(mu):
    return mu.js("(() => { const c = getComputedStyle(document.documentElement); return ['paper', 'ink', 'dot'].map(n => c.getPropertyValue('--art-blind-' + n).trim()); })()")
def in_box(pts, box, pad=0):
    return all(box[0] - pad <= p[0] <= box[2] + pad and box[1] - pad <= p[1] <= box[3] + pad for p in pts)
def card_check(mu, d):
    """The card's board corners, the + and the dot in the picture above the view bar, the board spanning the stage's width."""
    box = mu.js(ABOVE_BAR); w, h = d["card"][0] / 2 + d["card"][2], d["card"][1] / 2 + d["card"][2]
    corners = [mu.proj([x, y, 0]) for x in (-w, w) for y in (-h, h)]
    marks = [mu.proj(d["plus"]), mu.proj(d["dot"])]
    width = box[2] - box[0]
    spans = abs(corners[0][0] - box[0]) < 0.03 * width and abs(corners[2][0] - box[2]) < 0.03 * width
    return in_box(corners + marks, box, 1) and spans, [[round(v) for v in p] for p in corners], [round(v) for v in box]
def model_points(d, above):
    """Points that bound the model eye (its centre, front, back and sides, the nerve's tip), and the card's corners From above."""
    c, r, f, R = d["centre"], d["right"], d["forward"], d["eyeR"]
    pts = [c] + [[c[i] + k * v[i] * R * 1.2 for i in range(3)] for v in (r, f) for k in (-1, 1)] + [d["nerveTip"]]
    if above: pts += [[x, y, 0] for x in (-5.15, 5.15) for y in (-1.8, 1.8)]
    return pts
def round_dot(mu, d, radii=(0.32, 0.6, 0.9, 1.2), n=16):
    """The colours on the card in rings round the dot (card units), as page points read back (only those on the paper)."""
    pts = [[d["dot"][0] + r * math.cos(2 * math.pi * k / n), d["dot"][1] + r * math.sin(2 * math.pi * k / n), 0] for r in radii for k in range(n)]
    pts = [p for p in pts if abs(p[0]) < 4.95 and abs(p[1]) < 1.6]
    return mu.js(PIX, [mu.proj(p) for p in pts])
def read_line(mu): return mu.page.locator("#viewControls .view-read").inner_text()
PART_TEXT = {"Fovea": "Fovea: the middle of the retina", "Blind spot": "Blind spot: where the visual nerve leaves the eye", "Visual nerve": "Visual nerve: it carries the retina"}
def across(d, p):   # how far right of the model eye's middle, in its own frame
    return sum((p[i] - d["centre"][i]) * d["right"][i] for i in range(3))

def blind(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("blind: registry has no problems", not probs, probs[:3])
    ring = [e for e in mu.state()["exhibits"] if e["id"] == "blind-spot"]
    check("blind: registered, with its ring in bay 2's south nook", bool(ring) and abs(ring[0]["ring"][0] + 26) < 0.01 and abs(ring[0]["ring"][2] - 3.35) < 0.01, ring)
    # the small model in the hall, and the wing's draw calls with it
    mu.m("view(-26, 1.55, 2.45, 180, -14)"); mu.shot("blind-hall"); s = mu.state()
    print("     blind-hall: %d draw calls, %d triangles" % (s["calls"], s["triangles"]))
    model = mu.js("(() => { let n = 0; APPSYCH_MUSEUM.engine.scene.traverse(o => { if (o.isMesh && o.name === 'blind-spot-model') n++; }); return n; })()")
    check("blind: its small model in the hall is one mesh", model == 1, model)
    for name, v in (("light-back", (-28.6, 2.2, 1.3, 88, -2)), ("light-in", (-17.4, 2.6, 0, 270, -4))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.m("render()"); s = mu.state()
        print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")
    # as a player meets it: step into its ring facing another way and press E
    mu.m("place(%s, 0, %s, 20)" % (ring[0]["ring"][0], ring[0]["ring"][2])); mu.tick(0.1)
    check("blind: the prompt offers it", mu.state()["prompt"] == "Jump in: Blind spot", mu.state()["prompt"])
    mu.m("act()"); mu.tick(1.7); s = mu.state()
    check("blind: E jumps into its own space", s["exhibit"] == "blind-spot" and s["inside"] and s["exhibitView"] == "see", [s["exhibit"], s["inside"]])
    mu.m("render()"); s = mu.state(); print("     blind-see (its own space): %d draw calls, %d triangles" % (s["calls"], s["triangles"]))
    paper, ink, red = [hexrgb(c) for c in css_colours(mu)]
    d = mu.debug("blind-spot"); box = mu.js(ABOVE_BAR); width = box[2] - box[0]
    ok, pts, bx = card_check(mu, d)
    check("blind: See it's card spans the stage's width, all of it in the picture", ok, [pts, bx])
    mu.shot("blind-see")
    gap = math.dist(mu.proj(d["plus"]), mu.proj(d["dot"]))
    check("blind: the dot starts about 600 px from the + (on this %d px stage)" % round(width), abs(gap - 600) < 3 and not d["moved"], round(gap, 1))
    check("blind: ...which in the model is the blind spot's middle, 15.5° out and 1.5° down", abs(d["field"][0] - 15.5) < 0.05 and abs(d["field"][1] + 1.5) < 0.05 and d["onSpot"], d["field"])
    # the dot's path drops about 1.5° for every 15.5° out, all along its range, and the card stays in the picture
    bad = []
    for k in range(9):
        v = d["range"][0] + (d["range"][1] - d["range"][0]) * k / 8; mu.js(SPREAD, v); e = mu.debug("blind-spot")
        if abs(e["field"][1] + e["field"][0] * 1.5 / 15.5) > 0.35: bad.append([round(v, 2), [round(a, 2) for a in e["field"]]])
        if k in (0, 8):
            ok2, p2, _ = card_check(mu, e)
            if not ok2: bad.append(["off the picture", round(v, 2), p2])
    check("blind: the dot drops about 1.5° for every 15.5° out, and stays in the picture across the range", not bad, bad[:3])
    mu.js(SPREAD, d["range"][1]); e = mu.debug("blind-spot")
    reach = abs(mu.proj(e["dot"])[0] - mu.proj(e["plus"])[0]) / width
    check("blind: the dot can go %d%% of the stage's width from the +" % round(reach * 100), reach >= 0.85, round(reach, 3))
    mu.js(SPREAD, d["s"])
    # the pixels: the dot is its red, the + its ink, and the card round the dot is one flat colour as far as the blind spot reaches
    d = mu.debug("blind-spot")
    cols = mu.js(PIX, [mu.proj(d["dot"]), mu.proj(d["plus"])])
    off = [c for c in round_dot(mu, d) if c != paper]
    check("blind: on screen the dot is its red and the + its ink", cols[0] == red and cols[1] == ink, [cols, red, ink])
    check("blind: the card round the dot is one flat colour out past the blind spot's edge", not off, "%d points off %s: %s" % (len(off), paper, off[:4]))
    check("blind: no rays in See it", d["rays"] == 0, d["rays"])
    t = read_line(mu)
    check("blind: the status line says what to do", "Close your left eye" in t and "right" in t and "dot" in t, t)
    shown = mu.js(SHOWN)
    check("blind: See it shows Spread and Other eye, not the parts (no line: the dot is the only target)", shown == ["Spread", "Other eye"] and mu.page.get_by_role("button", name="Show the line").count() == 0, shown)
    mu.m("placard()")
    pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent, main: !document.getElementById('placardMain').hidden,
      terms: document.getElementById('placardTerms').innerText })""")
    check("blind: the placard explains it, with both terms", pl["open"] and pl["title"] == "Blind spot" and pl["main"] and "Blind Spot" in pl["terms"] and "Visual Nerve" in pl["terms"], [pl["title"], pl["terms"][:80]])
    mu.page.screenshot(path=os.path.join(args.out, "blind-placard.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)
    # Reveal it: Inside the eye, with its rays, legend, part buttons and the whole model in the picture
    mu.show("inside"); mu.tick(0.5); d = mu.debug("blind-spot"); box = mu.js(ABOVE_BAR)
    t = read_line(mu); shown = mu.js(SHOWN)
    check("blind: Inside the eye shows the rays and where the dot's light lands in the model", d["rays"] == 1 and t.startswith("In this model the dot is 15.5° from the +.") and "lands on the blind spot" in t, [d["rays"], t])
    check("blind: ...with Spread, the part buttons and the legend, not Other eye", shown == ["Spread", "Fovea", "Blind spot", "Visual nerve", "legend"], shown)
    w_inside = d["rayW"]
    pts = [mu.proj(p) for p in model_points(d, False)]
    check("blind: ...and the whole model eye, nerve and all", in_box(pts, box), [[round(v) for v in p] for p in pts])
    mu.shot("blind-inside")
    check("blind: the +'s light lands at the back of the eye, in its middle", abs(across(d, d["fovea"])) < 1e-6, d["fovea"])
    check("blind: the blind spot is on the nose side of the right eye", across(d, d["spotEdges"][0]) < 0 and across(d, d["spotEdges"][1]) < 0, [across(d, p) for p in d["spotEdges"]])
    # the status line and the drawing agree: the dot's light lands between the spot's edges exactly when it says so
    bad = []
    lo, hi = d["range"]
    for q in range(41):
        v = lo + (hi - lo) * q / 40; mu.js(SPREAD, v); e = mu.debug("blind-spot")
        a0, a1 = sorted(across(e, p) for p in e["spotEdges"]); x = across(e, e["lands"])
        between = a0 - 1e-9 <= x <= a1 + 1e-9
        if between != e["onSpot"] or ("lands on the blind spot" in read_line(mu)) != e["onSpot"]: bad.append(round(v, 2))
    check("blind: the ray lands in the drawn spot exactly when the status line says so (41 places)", not bad, bad[:5])
    mu.js(SPREAD, lo); e = mu.debug("blind-spot"); t = read_line(mu); mu.shot("blind-inside-near")
    check("blind: near the + the dot's light lands on rods and cones", not e["onSpot"] and "rods and cones" in t and "blind spot" not in t, t)
    mu.js(SPREAD, d["s"])
    # the part buttons: a ring grows round the part, the line names it, one at a time, and a second press takes it away
    mu.press("Fovea"); mu.tick(0.1); a = mu.debug("blind-spot"); mu.tick(0.3); b = mu.debug("blind-spot"); pressed = mu.js(PRESSED)
    check("blind: Fovea: a ring grows round the fovea in a quarter of a second, and the line names it", a["part"] == "fovea" and 0 < a["ring"] < 1 and b["ring"] == 1
          and math.dist([b["ringAt"][0], b["ringAt"][2]], [b["fovea"][0], b["fovea"][2]]) < 0.01 and read_line(mu).startswith(PART_TEXT["Fovea"]) and pressed == ["true", "false", "false"], [a["ring"], b["ring"], pressed])
    mu.shot("blind-part-fovea")
    mu.press("Blind spot"); mu.tick(0.4); b = mu.debug("blind-spot"); pressed = mu.js(PRESSED)
    l0, l1 = b["spotEdges"]; mid = [(l0[0] + l1[0]) / 2, (l0[2] + l1[2]) / 2]
    check("blind: Blind spot moves the ring to the spot (one at a time)", b["part"] == "spot" and math.dist([b["ringAt"][0], b["ringAt"][2]], mid) < 0.05 and read_line(mu).startswith(PART_TEXT["Blind spot"]) and pressed == ["false", "true", "false"], [b["ringAt"], mid, pressed])
    mu.shot("blind-part-spot")
    mu.press("Visual nerve"); mu.tick(0.4); b = mu.debug("blind-spot"); mu.shot("blind-part-nerve")
    check("blind: Visual nerve rings the nerve", b["part"] == "nerve" and b["ring"] == 1 and read_line(mu).startswith(PART_TEXT["Visual nerve"]), b["part"])
    mu.press("Visual nerve"); b = mu.debug("blind-spot")
    check("blind: pressing it again takes the ring away and brings back the usual line", b["part"] is None and b["ring"] == 0 and read_line(mu).startswith("In this model"), [b["part"], read_line(mu)])
    # From above: the whole model, and the keys move the dot
    mu.press("Fovea"); mu.show("above"); d = mu.debug("blind-spot"); box = mu.js(ABOVE_BAR); shown = mu.js(SHOWN)
    pts = [mu.proj(p) for p in model_points(d, True)]; mu.shot("blind-above")
    check("blind: From above shows the whole model, card to nerve, with Spread and the legend only (the ring goes)", in_box(pts, box) and shown == ["Spread", "legend"] and d["part"] is None, [shown, d["part"]])
    check("blind: the rays are as thick From above as Inside the eye", d["rayW"] == w_inside, [w_inside, d["rayW"]])
    s0 = d["s"]; mu.page.keyboard.press("ArrowRight"); d2 = mu.debug("blind-spot")
    check("blind: From above, → moves the dot out too", d2["s"] > s0 and d2["rays"] == 1, [s0, d2["s"]])
    mu.show("see"); mu.tick(0.6)
    check("blind: the rays fade out again in See it", mu.debug("blind-spot")["rays"] == 0, mu.debug("blind-spot")["rays"])
    # the controls in See it: the keys, a drag under the pointer
    mu.js(SPREAD, 4.7); d = mu.debug("blind-spot"); p0 = mu.proj(d["dot"]); mu.page.keyboard.press("ArrowRight"); p1 = mu.proj(mu.debug("blind-spot")["dot"])
    mu.page.keyboard.press("ArrowLeft"); p2 = mu.proj(mu.debug("blind-spot")["dot"])
    check("blind: → and ← move the dot 12 px along its path", abs(math.dist(p0, p1) - 12) < 0.6 and p1[0] > p0[0] and abs(p2[0] - p0[0]) < 0.6, [round(math.dist(p0, p1), 2), round(p2[0] - p0[0], 2)])
    p0 = mu.proj(d["dot"]); mu.page.mouse.move(p0[0], p0[1]); mu.page.mouse.down(); mu.page.mouse.move(p0[0] + 120, p0[1] + 3, steps=30); mu.page.mouse.up()
    d = mu.debug("blind-spot"); p1 = mu.proj(d["dot"])
    check("blind: a drag in See it moves the dot under the pointer", abs(p1[0] - (p0[0] + 120)) < 2 and d["moved"], [round(p0[0]), round(p1[0])])
    v = mu.js("document.querySelector('#viewControls input[type=range]').value")
    check("blind: the slider follows", abs(float(v) - d["s"]) <= 0.01, [v, d["s"]])
    # Other eye: the +, the path and the eye are mirrored round a nodal point that stays in front of the card's middle; no view changes
    d = mu.debug("blind-spot"); views0 = d["views"]; f0 = d["field"]
    mu.press("Other eye"); d = mu.debug("blind-spot"); t = read_line(mu)
    ok, pts, bx = card_check(mu, d); mu.shot("blind-left-eye")
    check("blind: Other eye puts the + on the right and the dot to its left", d["eye"] == "left" and d["plus"][0] > 0 and d["dot"][0] < d["plus"][0] and ok and "Close your right eye" in t, [d["plus"], d["dot"], t])
    check("blind: ...the same place in the field, the eye still in front of the middle, and no view changed", d["views"] == views0 and abs(d["nodal"][0]) < 1e-9 and all(abs(f0[i] - d["field"][i]) < 1e-6 for i in range(2)), [d["nodal"], d["field"], f0])
    check("blind: ...the card round the dot is still one flat colour", not [c for c in round_dot(mu, d) if c != paper], "")
    mu.show("inside"); mu.tick(0.5); d = mu.debug("blind-spot"); box = mu.js(ABOVE_BAR)
    pts = [mu.proj(p) for p in model_points(d, False)]; mu.shot("blind-inside-left")
    check("blind: ...and Inside the eye shows the left eye whole, its spot on the nose side (its right)", in_box(pts, box) and across(d, d["spotEdges"][0]) > 0 and across(d, d["spotEdges"][1]) > 0, [across(d, p) for p in d["spotEdges"]])
    # Back, and the next visit: the eye and the dot as you left them, no ring
    mu.press("Blind spot"); mu.show("see"); s1 = d["s"]; mu.leave()
    mu.enter("blind-spot"); d = mu.debug("blind-spot")
    check("blind: the next visit keeps the eye and the dot's place, with no ring", d["eye"] == "left" and abs(d["s"] - s1) < 1e-9 and d["moved"] and d["part"] is None and d["rays"] == 0, [d["eye"], d["s"], s1, d["part"]])
    mu.press("Other eye"); mu.leave()
    mu.m("directory()"); mu.page.wait_for_timeout(200)
    txt = mu.js("document.getElementById('dirList').innerText")
    check("directory: the blind spot is listed under Light and Color", "Blind spot" in txt, "")
    mu.page.keyboard.press("Escape")
    quiet(mu, "blind")
    mu.close()

# ---------------------------------------------------------------- sight (what's drawn)
# every room, from a grid of places in its outline (skipping any inside a wall), turning on the spot
SWEEP = """([id, step, ys, yaws, pitches]) => { const M = APPSYCH_MUSEUM, r = M.getRoom(id), out = { n: 0, bad: [], max: 0, sum: 0, all: 0 };
  const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, k = 0; r.outline.forEach(p => p.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }));
  for (let x = x0 + step * 0.37; x < x1; x += step) for (let z = z0 + step * 0.41; z < z1; z += step) {
    if (!r.outline.some(p => inPoly(x, z, p))) continue;
    const y = ys[k % ys.length], pitch = pitches[k++ % pitches.length];
    if (__museum.probe(x, y, z).inside) continue;
    for (const yaw of yaws) { __museum.view(x, y, z, yaw, pitch); const d = __museum.sightDiff(); out.n++; out.max = Math.max(out.max, d.calls[0]); out.sum += d.calls[0]; out.all += d.calls[1];
      if (d.pixels) out.bad.push([+x.toFixed(1), y, +z.toFixed(1), yaw, pitch, d.pixels, d.drawn.join()]); } }
  return out; }"""
# ---------------------------------------------------------------- the Motion wing and the zoetrope (step 10e)
# the picture's brightness (relative luminance, 0 to 1) in a grid of cells, after a fresh frame
GRID = """const grid = (cols, rows) => { const E = APPSYCH_MUSEUM.engine, gl = E.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  if (!window.__lut) { window.__lut = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; window.__lut[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); } }
  __museum.render(); const b = new Uint8Array(w * h * 4), L = window.__lut; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
  const out = new Float32Array(cols * rows), n = new Float32Array(cols * rows);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = (y * w + x) * 4, c = Math.min(cols - 1, Math.floor(x / w * cols)) + cols * Math.min(rows - 1, Math.floor((h - 1 - y) / h * rows));
    out[c] += 0.2126 * L[b[i]] + 0.7152 * L[b[i + 1]] + 0.0722 * L[b[i + 2]]; n[c]++; }
  for (let c = 0; c < out.length; c++) out[c] /= n[c] || 1;
  return out; };"""
# flashes a second in each cell over some seconds of the game at 60 frames a second: a flash is a pair of opposite
# changes in brightness of at least 0.1 where the darker side is below 0.8 (WCAG 2.3.1's general flash)
FLASH = "([seconds, cols, rows, keys]) => { " + GRID + """
  const frames = Math.round(seconds * 60), first = grid(cols, rows), ext = Array.from(first), dir = new Int8Array(cols * rows), changes = new Int16Array(cols * rows);
  for (let f = 0; f < frames; f++) { __museum.tick(1 / 60, keys || []); const g = grid(cols, rows);
    for (let c = 0; c < g.length; c++) { const v = g[c], e = ext[c];
      if (dir[c] >= 0 && v > e && dir[c] > 0) ext[c] = v;
      else if (dir[c] <= 0 && v < e && dir[c] < 0) ext[c] = v;
      else if (Math.abs(v - e) >= 0.1 && Math.min(v, e) < 0.8 && (dir[c] === 0 || Math.sign(v - e) !== dir[c])) { dir[c] = Math.sign(v - e); changes[c]++; ext[c] = v; } } }
  return Array.from(changes).map(n => Math.floor(n / 2) / seconds); }"""
# the middle of the picture as a list of brightnesses (a crop cols x rows cells wide round the centre), for "did it change?"
CROP = "([cols, rows]) => { " + GRID + " const g = grid(cols, rows), out = []; for (let r = Math.floor(rows * 0.3); r < rows * 0.6; r++) for (let c = Math.floor(cols * 0.3); c < cols * 0.7; c++) out.push(+g[c + cols * r].toFixed(3)); return out; }"
def worst_field(counts, cols, rows, cell):
    """The largest share of any 10 degree field (341 x 256 px, WCAG's) whose cells flash more than three times a second."""
    fw, fh = max(1, round(341 / cell)), max(1, round(256 / cell)); worst = 0.0
    hot = [[1 if counts[c + cols * r] > 3 else 0 for c in range(cols)] for r in range(rows)]
    for r0 in range(0, max(1, rows - fh + 1)):
        for c0 in range(0, max(1, cols - fw + 1)):
            n = sum(sum(row[c0:c0 + fw]) for row in hot[r0:r0 + fh]); worst = max(worst, n / float(fw * fh))
    return worst

def motion(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("motion: registry has no problems", not probs, probs[:3])
    # on foot through the south arch
    mu.m("place(0, 0, 12, 180)"); inside = 0
    for i in range(6):
        mu.tick(0.5, ["KeyW"])
        s = mu.state(); inside += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] else 0
    s = mu.state()
    check("motion: you can walk in from the rotunda", s["room"] == "motion" and inside == 0, "%s at %s" % (s["room"], s["pos"]))
    mu.shot("motion-walked-in")
    # what stops you (run at each for 3 s): the drum, the table of pictures, the hall's east wall, the sealed doorway, a nook's back wall
    for place, label, ok in (("place(0, 0, 24.5, 180)", "the zoetrope's plinth", lambda p: p[2] < 27.0),
                             ("place(-2.6, 0, 29.25, 270)", "the table of pictures", lambda p: p[0] > -3.75),
                             ("place(3, 0, 31.5, 90)", "the hall's east wall", lambda p: p[0] < 6.0),
                             ("place(0, 0, 33, 180)", "the sealed doorway", lambda p: p[2] < 38.6),
                             ("place(0, 0, 20, 90)", "a nook's back wall", lambda p: p[0] < 6.0)):
        mu.m(place); mu.tick(3, ["KeyW"]); s = mu.state()
        check("motion: stopped at " + label, s["room"] == "motion" and ok(s["pos"]), s["pos"])
    ok = mu.m("warp('motion')"); mu.tick(0.6); s = mu.state()
    check("motion: warp point", bool(ok) and s["room"] == "motion" and not mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"], s["pos"])
    mu.shot("motion-warp")
    for name, v in (("motion-in", (0, 2.6, 17.4, 180, -4)), ("motion-back", (1.3, 2.2, 37.2, 358, -2)), ("motion-hall", (4.6, 3.2, 24.6, 222, -14)), ("motion-outside", (-30, 16, 44, 62, -22))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")

    # the zoetrope, as a player meets it: it's turning in the hall; step into its ring and press E
    ring = [e for e in mu.state()["exhibits"] if e["id"] == "zoetrope"]
    check("zoetrope: registered, with its ring north of the drum", bool(ring) and abs(ring[0]["ring"][0]) < 0.01 and abs(ring[0]["ring"][2] - 26.2) < 0.01, ring)
    d0 = mu.debug("zoetrope"); mu.tick(0.5); d1 = mu.debug("zoetrope")
    check("zoetrope: it turns in the hall, 12 pictures a second", d1["turning"] and abs((d1["theta"] - d0["theta"]) - 12 * math.pi / 6 * 0.5) < 0.02 and d1["blend"] == 1, [d0["theta"], d1["theta"]])
    mu.m("place(%s, 0, %s, 20)" % (ring[0]["ring"][0], ring[0]["ring"][2])); mu.tick(0.1)
    check("zoetrope: the prompt offers it", "Zoetrope" in (mu.state()["prompt"] or ""), mu.state()["prompt"])
    mu.m("act()"); mu.tick(1.9); s = mu.state()
    check("zoetrope: E takes you to See it", s["exhibit"] == "zoetrope" and not s["inside"] and s["exhibitView"] == "see", [s["exhibit"], s["inside"], s["exhibitView"]])
    for v in ("see", "above", "strip", "both"):
        mu.show(v); mu.shot("zoetrope-" + v)
    mu.show("see")
    mu.m("placard()")
    pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent, main: !document.getElementById('placardMain').hidden,
      terms: document.querySelectorAll('#placardTerms details, #placardTerms .th-term, #placardTerms li').length })""")
    check("zoetrope: the placard explains it, with its term", pl["open"] and pl["title"] == "Zoetrope" and pl["main"] and pl["terms"] >= 1, pl)
    mu.page.screenshot(path=os.path.join(args.out, "zoetrope-placard.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)
    read = lambda: mu.page.locator(".view-read").inner_text()
    check("zoetrope: the line says how fast", read() == "12 pictures a second", read())

    # what it's for. Through the slits, a picture's place holds still from one slit to the next, then shows the next picture;
    # over the rim the strip just slides
    def until_next():   # step to the frame on which the next slit lines up
        p = mu.debug("zoetrope")["picture"]
        for i in range(12):
            mu.tick(1 / 60)
            if mu.debug("zoetrope")["picture"] != p: return True
        return False
    until_next(); a = mu.js(CROP, [48, 36]); mu.tick(2 / 60); b = mu.js(CROP, [48, 36]); until_next(); c = mu.js(CROP, [48, 36])
    held = max(abs(x - y) for x, y in zip(a, b)); stepped = max(abs(x - y) for x, y in zip(a, c))
    check("zoetrope: through the slits a picture holds still until the next slit, then changes", held < 0.004 and stepped > 0.03, "changed by %.3f between slits, %.3f at the next" % (held, stepped))
    mu.show("above"); until_next(); a = mu.js(CROP, [48, 36]); mu.tick(2 / 60); b = mu.js(CROP, [48, 36])
    slid = max(abs(x - y) for x, y in zip(a, b))
    check("zoetrope: from above the strip slides all the time", slid > 0.1, "changed by %.3f between slits" % slid)
    mu.show("see")

    # its controls
    mu.press("Pause"); mu.tick(3.0); d = mu.debug("zoetrope")
    check("zoetrope: Pause winds it down to a standstill and a solid drum", not d["turning"] and d["now"] == 0 and d["band"] == 1 and d["veil"] == 0 and read() == "Paused"
          and mu.page.get_by_role("button", name="Turn", exact=True).count() == 1, d)
    mu.shot("zoetrope-paused")
    t0 = mu.debug("zoetrope"); mu.tick(0.5); t1 = mu.debug("zoetrope")
    check("zoetrope: paused, it stays put", t0["theta"] == t1["theta"], [t0["theta"], t1["theta"]])
    mu.press("Next picture"); n1 = mu.debug("zoetrope")["picture"]; mu.page.locator("#view").focus(); mu.page.keyboard.press("ArrowRight"); n2 = mu.debug("zoetrope")["picture"]
    mu.page.keyboard.press("ArrowLeft"); mu.page.keyboard.press("ArrowLeft"); n3 = mu.debug("zoetrope")["picture"]
    check("zoetrope: Next picture and the arrow keys step it one picture at a time", n1 == (t1["picture"] + 1) % 12 and n2 == (n1 + 1) % 12 and n3 == t1["picture"], [t1["picture"], n1, n2, n3])
    th = mu.debug("zoetrope")["theta"]; mu.drag([-0.5, 1.5, 27.5], [0.5, 1.5, 27.5]); th2 = mu.debug("zoetrope")["theta"]
    check("zoetrope: a drag turns it by hand", abs(th2 - th) > 0.2 and not mu.debug("zoetrope")["turning"], [th, th2])
    mu.page.locator("#view").focus(); mu.page.keyboard.press("Space"); mu.tick(3.5); d = mu.debug("zoetrope")
    check("zoetrope: Space starts it again, up to speed", d["turning"] and d["now"] == 12 and d["blend"] == 1 and d["band"] == 0, d)
    def speed(v): mu.js("(v) => { const r = document.querySelector('#viewControls input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }", v)
    speed(5); mu.tick(2.5); d5 = mu.debug("zoetrope"); r5 = read(); speed(1); r1 = read(); mu.tick(2.5); d1 = mu.debug("zoetrope"); mu.shot("zoetrope-slow"); speed(0); r0 = read()
    check("zoetrope: the slider sets the speed, and the line follows", d5["rate"] == 5 and d5["now"] == 5 and r5 == "5 pictures a second" and r1 == "1 picture a second" and d1["band"] == 1 and r0 == "Still", [d5, r5, r1, d1, r0])
    speed(12); mu.tick(2.0)
    mu.leave(); mu.tick(1.5); d = mu.debug("zoetrope")
    check("zoetrope: leaving leaves it turning at its usual speed", d["turning"] and d["rate"] == 12 and d["now"] == 12, d)
    quiet(mu, "motion")
    mu.close()

    # nothing flashes: a second at each speed in See it, and from the hall, on a small picture (every frame is read back).
    # A spot on the strip changes with the stride, once or twice a second, not with every picture, so it's the slits that could flash
    mu = Museum(pw, args.base, w=760, h=560)
    cols, rows, cell = 152, 92, 5
    mu.enter("zoetrope"); mu.tick(0.5); worst = []
    def speed2(v): mu.js("(v) => { const r = document.querySelector('#viewControls input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }", v)
    for v in (1, 2, 3, 4, 6, 9, 12, 16, 20):
        speed2(v); mu.tick(2.0)
        f = worst_field(mu.js(FLASH, [1, cols, rows, []]), cols, rows, cell); worst.append((v, round(f, 3)))
    speed2(12); mu.press("Pause"); f = worst_field(mu.js(FLASH, [2.5, cols, rows, []]), cols, rows, cell); worst.append(("winding down", round(f, 3)))
    mu.press("Turn"); f = worst_field(mu.js(FLASH, [2.5, cols, rows, []]), cols, rows, cell); worst.append(("starting up", round(f, 3)))
    mu.leave(); mu.tick(1.5)
    # in the hall, standing still (walking makes any textured wall flicker from cell to cell, which says nothing about the drum)
    mu.m("place(0, 0, 24.5, 180)"); mu.tick(1.0); f = worst_field(mu.js(FLASH, [1.5, cols, rows, []]), cols, rows, cell); worst.append(("from the hall", round(f, 3)))
    check("zoetrope: nothing flashes more than three times a second over a quarter of any 10 degree field", max(w[1] for w in worst) <= 0.25, "largest share of a field, by pictures a second: %s" % worst)
    quiet(mu, "motion flashes")
    mu.close()

# ---------------------------------------------------------------- the Attention gallery and Count the doves (step 10g)
def attention(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("attention: registry has no problems", not probs, probs[:3])
    # on foot through the north-west door
    mu.m("place(-8, 0, -8, 315)"); inside = 0
    for i in range(6):
        mu.tick(0.5, ["KeyW"])
        s = mu.state(); inside += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] else 0
    s = mu.state()
    check("attention: you can walk in from the rotunda", s["room"] == "attention" and inside == 0, "%s at %s" % (s["room"], s["pos"]))
    mu.shot("attention-walked-in")
    out = lambda p: (-p[0] - p[2]) / math.sqrt(2)      # metres out along the gallery
    side = lambda p: (p[0] - p[2]) / math.sqrt(2)      # metres to the right of its centre line
    for place, label, ok in (("place(-15, 0, -15, 315)", "the sealed doorway", lambda p: out(p) < 27.6),
                             ("place(-12.6, 0, -12.6, 45)", "the plain wall beside the door", lambda p: side(p) < 3.0),
                             ("place(-14.85, 0, -14.85, 45)", "a nook's back wall", lambda p: side(p) < 6.0)):
        mu.m(place); mu.tick(3, ["KeyW"]); s = mu.state()
        check("attention: stopped at " + label, s["room"] == "attention" and ok(s["pos"]), s["pos"])
    ok = mu.m("warp('attention')"); mu.tick(0.6); s = mu.state()
    check("attention: warp point", bool(ok) and s["room"] == "attention" and not mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"], s["pos"])
    mu.shot("attention-warp")
    for name, v in (("attention-in", (-11.6, 2.4, -11.6, 315, -4)), ("attention-back", (-18.3, 2.0, -17.6, 150, -3)), ("attention-outside", (-34, 16, -30, 128, -24))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")

    # Count the doves, as a player meets it
    ID = "inattentional-blindness"
    ring = [e for e in mu.state()["exhibits"] if e["id"] == ID]
    check("doves: registered in the gallery's left nook", bool(ring) and ring[0]["kind"] == "pedestal", ring)
    mu.m("place(%s, 0, %s, 100)" % (ring[0]["ring"][0], ring[0]["ring"][2])); mu.tick(0.1)
    check("doves: the prompt offers it, and gives nothing away", mu.state()["prompt"] == "Jump in: Count the doves", mu.state()["prompt"])
    mu.m("act()"); mu.tick(1.9); s = mu.state()
    check("doves: E jumps into its own space", s["exhibit"] == ID and s["inside"] and s["exhibitView"] == "see", [s["exhibit"], s["inside"]])
    read = lambda: mu.page.locator("#viewControls .view-read").first.inner_text()
    d = mu.debug(ID); mu.tick(2.0); d2 = mu.debug(ID)
    check("doves: it waits for Start", d["state"] == "ready" and d2["t"] == 0 and d2["flying"] == 0 and "Count the white doves" in read(), [d2, read()])
    mu.shot("doves-ready")
    mu.press("Start"); seen = []; flying_with = 0
    for i in range(46):
        mu.tick(0.5); d = mu.debug(ID)
        if d["penguin"] is not None:
            seen.append(d["penguin"])
            if d["flying"] > d["landed"]: flying_with += 1
        if abs(d["t"] - 12.0) < 0.01: mu.shot("doves-penguin")
        if abs(d["t"] - 5.0) < 0.01: mu.shot("doves-running")
    mu.tick(0.2); d = mu.debug(ID)
    check("doves: nine doves land in a run, among %d birds" % d["birds"], d["state"] == "count" and d["landed"] == 9 and d["doves"] == 9 and d["birds"] == 21, d)
    check("doves: the penguin crosses from one side to the other while birds are coming in", len(seen) >= 20 and d["penguinFrom"][0] > 6 and d["penguinFrom"][1] < -6 and flying_with >= 15,
          "in view for %.1f s, from x %s to %s" % (len(seen) * 0.5, d["penguinFrom"][0], d["penguinFrom"][1]))
    check("doves: then it asks how many", read() == "How many doves landed?", read())
    for i in range(8): mu.page.get_by_role("button", name="One more", exact=True).click()
    mu.page.get_by_role("button", name="One fewer", exact=True).click(); mu.shot("doves-count")
    mu.press("Done")
    check("doves: then whether you saw anything else", read() == "Did you see anything else walk past the statue?", read())
    mu.press("No"); txt = read(); mu.shot("doves-done")
    check("doves: the line tells you both answers", "9 doves landed; you counted 7." in txt and "penguin with an umbrella" in txt and "You missed it" in txt, txt)
    mu.press("Show me the penguin"); mu.tick(10.0); d = mu.debug(ID); mu.shot("doves-replay")
    check("doves: Show me the penguin plays it with a ring under the penguin", d["state"] == "replay" and d["halo"] and d["penguin"] is not None, d)
    mu.tick(14.0); d = mu.debug(ID)
    check("doves: after the replay the answer is back", d["state"] == "done" and "9 doves landed" in read(), [d["state"], read()])
    mu.show("replay"); mu.tick(8.5); d = mu.debug(ID)
    check("doves: the Watch again view replays it too", d["state"] == "replay" and d["halo"], d)
    mu.show("see"); d = mu.debug(ID)
    check("doves: See it goes back to the answer", d["state"] == "done" and d["t"] == 0, d)
    mu.m("placard()")
    pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent, main: !document.getElementById('placardMain').hidden,
      terms: document.querySelectorAll('#placardTerms details, #placardTerms .th-term, #placardTerms li').length })""")
    check("doves: the placard explains it, with its terms", pl["open"] and pl["title"] == "Count the doves" and pl["main"] and pl["terms"] >= 2, pl)
    mu.page.screenshot(path=os.path.join(args.out, "doves-placard.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)
    mu.leave(); mu.tick(0.5); d = mu.debug(ID)
    check("doves: leaving resets it", d["state"] == "ready" and d["saw"] is None and d["guess"] == 0, d)
    quiet(mu, "attention")
    mu.close()

# ---------------------------------------------------------------- Depth's annex and the Ames window (step 10i)
AMES = "ames-window"
HOOK_KEY = "(code) => { const E = APPSYCH_MUSEUM.engine; return E.hooksOf(E.open).key(code); }"   # the exhibit's key hook, without the keyboard
def window_points(d): return [d["tall"], d["tallFoot"], d["short"], d["shortFoot"]] + (d["rodEnds"] if d["rodIn"] else [])
def window_round(mu, shots=None):
    """Turn the paused window all the way round by hand, 15° at a time. Returns the angles at which part of the board
    (or its rod) is outside the picture, and at each step the two sides' heights on screen and how far the tall side
    is in front of the axis."""
    box = mu.js(ABOVE_BAR); out, sides, front = [], [], []
    for i in range(24):
        d = mu.debug(AMES); pts = [mu.proj(p) for p in window_points(d)]
        if not in_box(pts, box): out.append(i * 15)
        sides.append((math.dist(pts[0], pts[1]), math.dist(pts[2], pts[3]))); front.append(d["tall"][2])
        if shots and i % 3 == 0: mu.shot("%s-%03d" % (shots, i * 15))
        mu.js(HOOK_KEY, "ArrowRight")
    return out, sides, front
def annex(pw):
    mu = Museum(pw, args.base)
    probs = mu.m("problems()")
    check("annex: registry has no problems", not probs, probs[:3])
    k = mu.js("""() => { const M = APPSYCH_MUSEUM, r = M.getRoom('depth-annex'), a = M.kit.annexEntry(r), e = M.kit.wingEnds(r, a.start);
      return { door: M.kit.wingEnds(M.getRoom('depth')).door, start: a.start, w: a.w, top: a.top, bay: r.bays[0].u, apse: e.apseEnd, portal: r.portals[0], parent: r.parent }; }""")
    check("annex: it starts at the outer face of Depth's back wall (39 m out), through Depth's doorway", k["parent"] == "depth" and k["door"] == 39 and k["start"] == 39 and k["w"] == 3 and k["top"] == 4
          and k["portal"] == {"to": "depth", "at": 39, "w": 3, "h": 4} and abs(k["bay"] - 40.8) < 1e-9 and abs(k["apse"] - 50.3) < 1e-9, k)
    # on foot from Depth's nave, through its far doorway (no longer sealed) and over the threshold
    mu.m("place(0, 0, -30, 0)"); inside, off, rooms = 0, 0, []
    for i in range(8):
        mu.tick(0.5, ["KeyW"]); s = mu.state(); rooms.append(s["room"])
        inside += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] else 0
        off += 1 if abs(s["pos"][1]) > 0.02 else 0
    check("annex: you can walk in from Depth, over the doorway's threshold", s["room"] == "depth-annex" and "depth" in rooms and inside == 0 and off == 0, "%s at %s" % (rooms, s["pos"]))
    check("annex: stopped at its own sealed doorway", 49.5 < -s["pos"][2] < 50.1, s["pos"])
    mu.shot("annex-walked-in")
    for place, label, ok in (("place(1, 0, -43.8, 90)", "the spare nook's back wall", lambda p: 5 < p[0] < 6.0),
                             ("place(-1, 0, -43.8, 270)", "the Ames window's pedestal", lambda p: -4.7 < p[0] < -3.5),
                             ("place(1.5, 0, -40.4, 90)", "the plain wall beside the doorway", lambda p: p[0] < 3.0)):
        mu.m(place); mu.tick(3, ["KeyW"]); s = mu.state()
        check("annex: stopped at " + label, s["room"] == "depth-annex" and ok(s["pos"]), s["pos"])
    mu.m("place(0, 0, -44, 180)"); mu.tick(2.5, ["KeyW"]); s = mu.state()
    check("annex: and you can walk back out into Depth", s["room"] == "depth" and s["pos"][2] > -36, s["pos"])
    mu.m("place(-28, 0, 0, 270)"); mu.tick(3, ["KeyW"]); s = mu.state()
    check("annex: a wing with no annex keeps its doorway sealed", s["room"] == "light-and-color" and -s["pos"][0] < 32.6, s["pos"])
    ok = mu.m("warp('depth-annex')"); mu.tick(0.6); s = mu.state()
    check("annex: warp point, with the camera inside the annex too", bool(ok) and s["room"] == "depth-annex" and -s["camPos"][2] > 39.8 and not mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"], [s["pos"], s["camPos"]])
    mu.shot("annex-warp")
    mu.m("directory()"); mu.page.wait_for_timeout(500)
    rows = mu.js("() => [...document.querySelectorAll('#dirList .dir-room')].map(li => [li.querySelector('.dir-name strong').textContent, !!li.querySelector('.dir-here'), [...li.querySelectorAll('.dir-exhibits li')].map(x => x.firstChild.textContent)])")
    names = [r[0] for r in rows]; here = [r for r in rows if r[1]]
    check("annex: the directory lists it after Depth, with the Ames window, and says you're here", "Depth annex" in names and names.index("Depth annex") == names.index("Depth") + 1
          and bool(here) and here[0][0] == "Depth annex" and here[0][2] == ["Ames window"], rows[:4])
    mu.page.screenshot(path=os.path.join(args.out, "annex-directory.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(300)
    for name, v in (("annex-from-depth", (0, 2.2, -30, 0, -2)), ("annex-in", (0, 2.2, -40.2, 0, -2)), ("annex-back", (0, 2.0, -46.4, 180, -2)), ("annex-hall", (0.6, 1.8, -42.6, 284, -5))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    model = mu.js("(() => { let n = 0; APPSYCH_MUSEUM.engine.scene.traverse(o => { if (o.isMesh && o.name === 'ames-window-model') n++; }); return n; })()")
    check("window: its small model in the hall is one mesh", model == 1, model)
    mu.m("follow()")

    # the Ames window, as a player meets it
    ring = [e for e in mu.state()["exhibits"] if e["id"] == AMES]
    check("window: registered in the annex's left nook", bool(ring) and ring[0]["kind"] == "pedestal" and abs(ring[0]["ring"][0] + 3.35) < 0.01 and abs(ring[0]["ring"][2] + 43.8) < 0.01, ring)
    mu.m("place(%s, 0, %s, 20)" % (ring[0]["ring"][0], ring[0]["ring"][2])); mu.tick(0.1)
    check("window: the prompt offers it", mu.state()["prompt"] == "Jump in: Ames window", mu.state()["prompt"])
    mu.m("act()"); mu.tick(1.9); s = mu.state()
    check("window: E jumps into its own space", s["exhibit"] == AMES and s["inside"] and s["exhibitView"] == "see", [s["exhibit"], s["inside"]])
    mu.m("render()"); s = mu.state(); print("     window-see (its own space): %d draw calls, %d triangles" % (s["calls"], s["triangles"]))
    read = lambda: mu.page.locator("#viewControls .view-read").inner_text()
    d0 = mu.debug(AMES); mu.tick(2.0); d1 = mu.debug(AMES)
    check("window: it turns by itself, 30° a second", d0["turning"] and abs((d0["angle"] - d1["angle"]) - 60) < 0.01 and read() == "Full turns: 0", [d0["angle"], d1["angle"], read()])
    # what makes it work: paused and turned by hand all the way round, the tall side is the taller on screen at every
    # angle (so it always looks like the near one), though it spends half the turn behind the axis
    mu.press("Pause"); a0 = mu.debug(AMES)["angle"]
    out, sides, front = window_round(mu, shots="window-see"); d = mu.debug(AMES)
    ratios = [t / max(1e-6, sh) for t, sh in sides]
    check("window: See it keeps the whole board in the picture all the way round", not out and abs(d["angle"] - a0 - 360) < 1e-6, out)
    check("window: on screen the tall side is the taller at every angle (painted %.2f times the short one; %.2f to %.2f on screen)" % (d["ratio"], min(ratios), max(ratios)),
          1.7 < d["ratio"] < 1.8 and min(ratios) > 1.5 and min(ratios) > d["ratio"] / 1.13 and max(ratios) < d["ratio"] * 1.13, [round(r, 2) for r in ratios])
    check("window: yet the tall side really goes all the way round, behind the axis for half the turn", sum(1 for z in front if z < -0.3) >= 10 and sum(1 for z in front if z > 0.3) >= 10, [round(z, 1) for z in front])
    mu.press("Turn"); angles = []
    for i in range(25):
        mu.tick(0.5); angles.append(mu.debug(AMES)["angle"])
    d = mu.debug(AMES)
    check("window: it never turns back, and after 12.5 s more the line counts one full turn", all(b < a for a, b in zip(angles, angles[1:])) and d["turns"] == 1 and read() == "Full turns: 1", [d["turns"], read()])
    mu.js(SPREAD, 90); a = mu.debug(AMES)["angle"]; mu.tick(1.0); b = mu.debug(AMES)["angle"]; mu.js(SPREAD, 30)
    check("window: Speed sets how fast it turns", abs((a - b) - 90) < 0.01, a - b)
    mu.page.locator("#view").focus(); mu.page.keyboard.press("Space"); d = mu.debug(AMES); a = d["angle"]
    mu.page.keyboard.press("ArrowLeft"); b = mu.debug(AMES)["angle"]; mu.page.keyboard.press("ArrowRight"); mu.page.keyboard.press("ArrowRight"); c = mu.debug(AMES)["angle"]
    check("window: Space stops it, and the arrow keys turn it 15° by hand", not d["turning"] and abs((a - b) - 15) < 1e-6 and abs((c - b) - 30) < 1e-6 and mu.page.get_by_role("button", name="Turn", exact=True).count() == 1, [a, b, c])
    mu.page.keyboard.press("Space"); on = mu.debug(AMES)["turning"]
    mu.drag([-0.6, 0, 0], [0.6, 0, 0]); d = mu.debug(AMES)
    check("window: Space starts it again; a drag turns it by hand and stops it", on and not d["turning"] and abs(d["angle"] - c) > 5, [c, d["angle"]])
    # the rod: pushed in through the upper middle pane, an end on either side of the board
    mu.press("Add the rod"); mu.tick(0.35); mid = mu.debug(AMES); mu.tick(0.5); d = mu.debug(AMES)
    check("window: Add the rod slides it in through the pane", mid["rod"] and 0 < mid["rodIn"] < 1 and d["rodIn"] == 1 and mu.page.get_by_role("button", name="Remove the rod", exact=True).count() == 1, [mid["rodIn"], d["rodIn"]])
    a = math.radians(d["angle"]); n = (math.sin(a), 0, math.cos(a)); side = [sum(e[i] * n[i] for i in range(3)) for e in d["rodEnds"]]
    check("window: ...with an end on either side of the board", side[0] < -1 and side[1] > 1, [round(x, 2) for x in side])
    out, _, _ = window_round(mu, shots="window-rod")
    check("window: See it keeps the rod in the picture all the way round too", not out, out)
    mu.show("above"); out, _, _ = window_round(mu, shots="window-above")
    check("window: From above keeps the whole board and rod in the picture all the way round", not out, out)
    mu.show("both"); mu.shot("window-both")
    check("window: Side by side shows both", mu.state()["exhibitView"] == "both", mu.state()["exhibitView"])
    mu.show("see"); mu.press("Remove the rod"); mu.tick(0.35); mid = mu.debug(AMES); mu.tick(0.5); d = mu.debug(AMES)
    check("window: Remove the rod slides it out again", not d["rod"] and 0 < mid["rodIn"] < 1 and d["rodIn"] == 0 and mu.page.get_by_role("button", name="Add the rod", exact=True).count() == 1, [mid["rodIn"], d["rodIn"]])
    mu.m("placard()")
    pl = mu.js("""() => ({ open: document.getElementById('placard').open, title: document.getElementById('placardTitle').textContent, main: !document.getElementById('placardMain').hidden,
      terms: document.querySelectorAll('#placardTerms details, #placardTerms .th-term, #placardTerms li').length })""")
    check("window: the placard explains it, with its three terms", pl["open"] and pl["title"] == "Ames window" and pl["main"] and pl["terms"] >= 3, pl)
    mu.page.screenshot(path=os.path.join(args.out, "window-placard.png")); mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)
    mu.press("Add the rod"); mu.press("Turn"); mu.tick(13.0); before = mu.debug(AMES)
    mu.leave(); d = mu.debug(AMES); mu.tick(1.0); d2 = mu.debug(AMES)
    check("window: leaving takes the rod out and starts the count again; its angle stays", before["turns"] >= 1 and not d["rod"] and d["rodIn"] == 0 and d["turns"] == 0 and d["angle"] == d2["angle"] and d["speed"] == 30, [before["turns"], d])
    quiet(mu, "annex")
    mu.close()

# ---------------------------------------------------------------- night (step 11b)
DIAL_RING = [-12.103, 0, -5.013]   # rooms/hub.js, DIAL: 13.1 m out on bearing 292.5
LIGHTS = """() => { const E = APPSYCH_MUSEUM.engine, hex = c => c.getHexString(); let n = 0; E.scene.traverse(o => { if (o.isLight) n++; });
  return { lights: n, programs: E.renderer.info.programs.length, sun: hex(E.sun.color), sunPower: +E.sunPower.toFixed(3), hemi: hex(E.hemi.color), fog: hex(E.scene.fog.color),
    pal: { sun: hex(E.pal.sun), moon: hex(E.pal.nightMoon), haze: hex(E.pal.haze), nightHaze: hex(E.pal.nightHaze) }, disc: +E.dial.model.root.children[0].rotation.z.toFixed(3) }; }"""
# the brightest pixels of the cape's motif on screen (the camera close behind her), as [r, g, b]
MOTIF_AT = """() => { const E = APPSYCH_MUSEUM.engine, c = E.camera, r = E.canvas.getBoundingClientRect();
  const v = new E.THREE.Vector3().copy(E.ctl.vis).addScaledVector(E.ctl.upS, 0.95).project(c); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }"""
def motif(mu, name):
    mu.shot(name); x, y = mu.js(MOTIF_AT)
    im = Image.open(os.path.join(args.out, name + ".png")).convert("RGB").crop((int(x - 22), int(y - 70), int(x + 22), int(y + 40)))
    px = sorted(im.getdata(), key=lambda q: -sum(q))[:40]
    return [sum(q[i] for q in px) // len(px) for i in range(3)]
def luma(name):   # the stage's mean brightness on screen, 0 to 1
    im = Image.open(os.path.join(args.out, name + ".png")).convert("RGB").crop((20, 117, 1346, 714)).resize((166, 75), Image.BOX)
    px = list(im.getdata())
    return sum(0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b in px) / len(px) / 255
NIGHT_VIEWS = [("start", "warp('rotunda')"), ("patch", "place(-4.5, 0, 3.5, 225)"), ("west", "view(0, 1.7, 0, 270, 0)"), ("east", "view(0, 1.7, 0, 90, 0)"),
    ("hole", "view(-6.5, 1.5, 5.5, 52, 50)"), ("dial", "view(-6, 1.7, -2.5, 292.5, 5)"), ("balcony", "warp('balcony')"), ("garden", "warp('gestalt-garden')"),
    ("garden-above", "view(-25.5, 9, 25.5, 45, -25)"), ("depth", "warp('depth')"), ("light", "warp('light-and-color')"), ("motion", "warp('motion')"),
    ("expectations", "warp('expectations')"), ("attention", "warp('attention')"), ("annex", "warp('depth-annex')")]
def night_views(mu, prefix, names=None):
    for name, call in NIGHT_VIEWS:
        if names and name not in names: continue
        if call.startswith("view"): mu.m(call)
        else: mu.m("follow()"); mu.m(call); mu.tick(0.6)
        mu.shot(prefix + name)
    mu.m("follow()")
def night(pw):
    mu = Museum(pw, args.base)
    s = mu.state(); l0 = mu.js(LIGHTS)
    check("night: the museum starts by day, with nothing saved", s["time"] == "day" and s["night"] == 0 and l0["sun"] == l0["pal"]["sun"] and l0["disc"] == 0 and not mu.m("problems()"), [s["time"], s["night"], l0])
    if Image: night_views(mu, "day-", ["start", "patch", "west", "east"])
    # the motif never glows by day
    mu.m("place(-4.5, 0, 3.5, 225)"); mu.tick(0.6)
    check("night: by day the cape's motif doesn't glow, even in the sunlit patch", mu.state()["moonlight"] == {"glow": 0, "ray": False}, mu.state()["moonlight"])
    # the dial: its ring, the prompt, E
    mu.m("place(%s, 0, %s, 292.5)" % (DIAL_RING[0], DIAL_RING[2])); mu.tick(0.3)
    check("night: in the dial's ring the prompt offers night", mu.state()["prompt"] == "Turn the dial to night", mu.state()["prompt"])
    mu.m("render()"); mu.page.keyboard.press("e"); mu.tick(1.5)
    s = mu.state(); l = mu.js(LIGHTS)
    check("night: E starts the change, and half way the hall and the disc are half way", s["time"] == "night" and s["timeMoving"] and abs(s["night"] - 0.5) < 0.02 and abs(l["disc"] - math.pi / 2) < 0.05 and s["prompt"] == "Turn the dial to day", [s["night"], l["disc"], s["prompt"]])
    mu.shot("night-changing")
    mu.tick(1.6); s = mu.state(); l1 = mu.js(LIGHTS); mu.shot("night-dial-ring")
    saved = mu.js("() => APPSYCH_UI.store.get('illusion-museum.time', null)")
    check("night: after 3 s it's night, the disc has turned half a turn, and the choice is saved", s["night"] == 1 and not s["timeMoving"] and abs(l1["disc"] - math.pi) < 0.001 and saved == "night", [s["night"], l1["disc"], saved])
    check("night: the same lights recoloured (the moon where the sun was, the fog dark), and no shader compiled", l1["lights"] == l0["lights"] and l1["programs"] == l0["programs"] and l1["sun"] == l1["pal"]["moon"] and l1["fog"] == l1["pal"]["nightHaze"] and l1["sunPower"] < l0["sunPower"], [l0, l1])
    # a second press while it changes turns it back from where it is
    mu.page.keyboard.press("e"); mu.tick(1.0); a = mu.state()["night"]; mu.page.keyboard.press("e"); mu.tick(0.5); b = mu.state()
    check("night: a second press turns it back from where it was", 0.4 < a < 0.95 and b["night"] > a and b["time"] == "night", [a, b["night"], b["time"]])
    mu.tick(1.0)
    # the fox's bubble
    mu.m("fox()"); mu.tick(0.4)
    words = mu.js("() => [document.getElementById('bubbleText').textContent, document.getElementById('timeBtn').textContent, document.activeElement.id]")
    check("night: the fox's bubble offers day", words[1] == "Make it day" and "night to day" in words[0] and words[2] == "warpBtn", words)
    mu.shot("night-bubble")
    mu.press("Make it day"); s = mu.state(); foc = mu.js("() => document.activeElement.id")
    check("night: its button closes the bubble and starts the change", s["time"] == "day" and s["timeMoving"] and not s["bubble"] and foc == "view", [s["time"], s["bubble"], foc])
    mu.tick(3.1); s = mu.state()
    check("night: and it's day again", s["night"] == 0 and mu.js(LIGHTS)["sun"] == l0["pal"]["sun"] and mu.js("() => document.getElementById('timeBtn').textContent") == "Make it night", s["night"])
    # every room at night, and how bright the rotunda is beside day
    mu.m("time('night', true)")
    night_views(mu, "night-")
    mu.m("place(%s, %s, %s, 290)" % on_stair(2.4, 200, 9.2)); mu.tick(0.4); mu.shot("night-stair")
    if Image:
        ratios = dict((v, round(luma("night-" + v) / luma("day-" + v), 2)) for v in ["start", "patch", "west", "east"])
        check("night: the rotunda is 70 to 90% as bright on screen as by day", all(0.7 <= r <= 0.9 for r in ratios.values()), ratios)
    else: print("SKIP night: brightness and the motif's pixels (no Pillow)")
    for view in ["view(-23.3, 2.2, 23.3, 45, -2)", "view(4, 2, -4, 200, -5)", "view(-6, 1.7, -2.5, 292.5, 5)"]:
        mu.m(view); d = mu.m("sightDiff()")
        check("night: hiding rooms out of sight changes no pixel (%s)" % view, d["pixels"] == 0 and d["calls"][0] <= 150, [d["pixels"], d["calls"]])
    mu.m("follow()")
    # the cape's motif: in the moonlit patch, in the open garden; not in a wing, on the balcony or in the twisting hall
    def glow_at(call, settle=0.8):
        mu.m(call); mu.tick(settle); return mu.state()["moonlight"]
    g = glow_at("place(-4.5, 0, 3.5, 225)")
    check("night: the motif glows in the moonlit patch", g == {"glow": 1, "ray": True}, g)
    for name, call in [("under the dome away from the hole", "place(8, 0, -6, 0)"), ("on the balcony", "warp('balcony')"), ("in Depth", "warp('depth')"), ("in the twisting hall", "place(20, 0, 0, 90)")]:
        g = glow_at(call)
        check("night: the motif doesn't glow " + name, g == {"glow": 0, "ray": False}, g)
    g = glow_at("place(%s, 0, %s, 225)" % (-33.0 * math.sin(math.radians(45)), 33.0 * math.cos(math.radians(45))))
    check("night: the garden is open to the moon", g["ray"] and g["glow"] == 1, g)
    # it fades over about 0.4 s, not at once
    mu.m("place(-4.5, 0, 3.5, 225)"); mu.tick(0.8); mu.m("place(8, 0, -6, 0)"); mu.tick(0.2); g = mu.state()["moonlight"]
    check("night: the glow fades over about 0.4 s", 0.3 < g["glow"] < 0.7 and not g["ray"], g)
    if Image:
        # its pixels: bright in the patch; put out by the shadow map when its points are moved into a roofed wing (High only)
        FORCE = "() => { const E = APPSYCH_MUSEUM.engine, V = E.THREE.Vector3; E.moonlight = function () {}; E.traveler.moonlight(1, [0, 1, 2, 3, 4].map(i => new V(0.2 * i, 1.6, -25))); }"
        mu.m("place(-5, 0, 3, 45)"); mu.m("cam(45, 12, 0.45)"); mu.tick(1.0)   # facing the moon: her back is in her own shadow, and it still glows
        lit = motif(mu, "night-motif-lit")
        mu.js("() => { window.__ml = APPSYCH_MUSEUM.engine.moonlight; }"); mu.js(FORCE); shaded = motif(mu, "night-motif-shaded")
        mu.m("quality('low')"); low = motif(mu, "night-motif-low"); mu.m("quality('high')")
        mu.js("() => { APPSYCH_MUSEUM.engine.moonlight = window.__ml; }")
        check("night: the motif's pixels are bright in moonlight; the shadow map puts them out at High, not at Low", min(lit) > 215 and max(shaded) < min(lit) - 20 and min(low) > 215, [lit, shaded, low])
    # saved: a reload opens at night
    mu.page.reload(); mu.page.wait_for_function("window.__museum && window.__museum.state().ready", timeout=240000)
    s = mu.state(); l = mu.js(LIGHTS)
    check("night: a reload opens at night, the disc already turned", s["time"] == "night" and s["night"] == 1 and abs(l["disc"] - math.pi) < 0.001 and l["sun"] == l["pal"]["moon"], [s["time"], s["night"], l["disc"]])
    mu.m("time('day', true)")
    quiet(mu, "night")
    mu.close()
    # Low at night
    mu = Museum(pw, args.base)
    mu.m("quality('low')"); mu.m("time('night', true)")
    night_views(mu, "night-low-", ["start", "patch", "garden", "depth"])
    mu.m("place(-4.5, 0, 3.5, 225)"); mu.tick(0.8)
    check("night: Low draws at night, and the motif glows by the ray alone", mu.state()["moonlight"] == {"glow": 1, "ray": True}, mu.state()["moonlight"])
    mu.m("time('day', true)"); mu.m("quality('high')")
    quiet(mu, "night at Low")
    mu.close()
    # reduced motion: a half-second fade, the disc the other way up at once
    mu = Museum(pw, args.base, reduced=True)
    mu.m("place(%s, 0, %s, 292.5)" % (DIAL_RING[0], DIAL_RING[2])); mu.tick(0.3)
    mu.m("render()"); mu.page.keyboard.press("e"); mu.tick(0.1); a = mu.state(); l = mu.js(LIGHTS)
    mu.tick(0.45); b = mu.state()
    check("night, reduced motion: a half-second fade, and the disc is the other way up from the start", 0 < a["night"] < 0.3 and abs(l["disc"] - math.pi) < 0.001 and b["night"] == 1 and not b["timeMoving"], [a["night"], l["disc"], b["night"]])
    mu.m("time('day', true)")
    quiet(mu, "night under reduced motion")
    mu.close()
    # a phone: the prompt and the bubble's buttons
    mu = Museum(pw, args.base, w=375, h=740, touch=True)
    mu.m("place(%s, 0, %s, 292.5)" % (DIAL_RING[0], DIAL_RING[2])); mu.tick(0.5); mu.shot("night-phone-dial")
    box = mu.page.locator("#prompt").bounding_box()
    mu.page.locator("#prompt").tap(); s = mu.state()
    check("night, phone: the prompt is 40 px and a tap turns the dial", box["height"] >= 40 and s["time"] == "night", [box, s["time"]])
    mu.tick(3.1); mu.page.locator("#foxBtn").tap(); mu.tick(0.5); mu.shot("night-phone-bubble")
    small = mu.js("() => [...document.querySelectorAll('#bubble button')].map(e => [e.textContent, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(r => r[1] < 40 || r[2] < 40)")
    scroll = mu.js("[document.documentElement.scrollHeight, window.innerHeight, document.documentElement.scrollWidth, window.innerWidth]")
    check("night, phone: the bubble's three buttons are at least 40 px and nothing scrolls", not small and scroll[0] <= scroll[1] + 1 and scroll[2] <= scroll[3], [small, scroll])
    mu.page.locator("#timeBtn").tap(); s = mu.state()
    check("night, phone: a tap on the bubble's button changes it back", s["time"] == "day" and not s["bubble"], [s["time"], s["bubble"]])
    quiet(mu, "night on a phone")
    mu.close()

def sight(pw):
    mu = Museum(pw, args.base, w=760, h=560)   # a small picture: every pixel of two frames is compared at each stop
    unmapped = [p for p in mu.m("problems()") if "no portals" in p["text"]]
    check("sight: every room names the opening it's entered through", not unmapped, [p["where"] for p in unmapped])
    rooms = mu.js("() => APPSYCH_MUSEUM.rooms().filter(r => !r._bad && r.outline).map(r => [r.id, typeof r.inverted === 'number', r.kind === 'space' && r.roofed ? 'wing' : r.kind])")   # a roofed space is swept as a wing: under its roof
    deep = args.deep
    for rid, inverted, kind in rooms:
        # camera heights: the follow camera is 2 to 3 m up (to 9.5 m zoomed out and looking down, which matters where there's no roof)
        # (the stair's tower at four heights; the balcony from the deck and from under it)
        ys = [1.7, 4.6, 8.1, 11.4] if rid == "spiral-stair" else [8.1, 9.2, 1.8] if kind == "upper" else [2.3, 1.2] if inverted else [2.0, 1.2, 2.9] if kind == "passage" else [3.0, 9.5, 6.0] if kind == "space" else [1.7, 3.4]
        step = 1.6 if rid == "spiral-stair" else 2.5 if kind in ("passage", "upper") else (3 if deep else 5)
        r = mu.js(SWEEP, [rid, step, ys, [0, 45, 90, 135, 180, 225, 270, 315] if deep else [20, 110, 200, 290], [-12, 14, -35] if kind == "space" else [-12, 14]])
        check("sight: nothing in view is hidden from %s" % rid, r["n"] > 0 and not r["bad"], "%d views, %d differ%s; %d draw calls on average (%d with every room drawn), %d at most"
              % (r["n"], len(r["bad"]), " " + str(r["bad"][:3]) if r["bad"] else "", r["sum"] / max(1, r["n"]), r["all"] / max(1, r["n"]), r["max"]))
    # on foot, with the camera that follows you: out of the rotunda to the end of each wing and back
    bad, stops = [], 0
    # (north goes on through Depth into its annex)
    for start, keys_s in (("place(0, 0, 9, 0)", 12), ("place(9, 0, 0, 270)", 7), ("place(6, 0, -6, 225)", 8), ("place(-9, 0, 0, 90)", 14), ("place(0, 0, -9, 180)", 8), ("place(6, 0, 6, 315)", 7)):
        mu.m(start); mu.tick(0.3)
        for turn in (0, 1):
            for i in range(int(keys_s / 0.5)):
                mu.tick(0.5, ["KeyW"]); d = mu.m("sightDiff()"); stops += 1
                if d["pixels"]: bad.append([mu.state()["pos"], d["pixels"], d["drawn"]])
            s = mu.state(); mu.m("place(%s, %s, %s, %s)" % (s["pos"][0], s["pos"][1], s["pos"][2], (s["facing"] + 180) % 360)); mu.tick(0.3)   # and back again
    check("sight: nothing appears or vanishes on a walk into each wing and back", stops > 100 and not bad, "%d stops, %d differ %s" % (stops, len(bad), bad[:3]))
    # every full-size exhibit's views (the camera is the view's own)
    bad, n = [], 0
    for ex in [e for e in mu.state()["exhibits"] if e["kind"] == "full"]:
        if not mu.enter(ex["id"], settle=1.2): continue
        for v in mu.js("APPSYCH_MUSEUM.engine.open.def.views.map(v => v.id)"):
            mu.show(v); d = mu.m("sightDiff()"); n += 1
            if d["pixels"]: bad.append([ex["id"], v, d["pixels"], d["drawn"]])
        mu.leave(settle=1.0)
    check("sight: nothing in an exhibit's views is hidden", n > 10 and not bad, "%d views, %d differ %s" % (n, len(bad), bad[:3]))
    # what it's for: the heaviest views (with the ?dev test exhibits, about 23 calls that players don't have)
    for name, v in (("the garden's far end, looking back", (-24.2, 2.4, 24.2, 45, 2)), ("Light and Color's apse, looking back", (-28.6, 2.2, 1.3, 88, -2)), ("Depth's apse, looking back", (0, 2.2, -34, 180, -2)), ("Depth's annex, looking back", (0, 2.0, -46.4, 180, -2)), ("Motion's apse, looking back", (1.3, 2.2, 37.2, 358, -2)), ("the Attention gallery's apse, looking back", (-18.3, 2.0, -17.6, 150, -3)),
                    ("the balcony, looking across the rotunda", (9.0, 8.2, -9.0, 225, -8)), ("the stair's loop, looking down it", (14.31, 13.4, -12.87, 110, -20))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); d = mu.m("sightDiff()")
        check("sight: draw calls from " + name, d["calls"][0] <= 150 and d["pixels"] == 0, "%d (%d with every room drawn); drawn: %s" % (d["calls"][0], d["calls"][1], ", ".join(d["drawn"])))
    mu.m("follow()"); mu.m("warp('rotunda')"); mu.tick(0.5); mu.m("render()"); s = mu.state()
    check("sight: draw calls at the start", s["calls"] <= 150, "%d; drawn: %s" % (s["calls"], ", ".join(s["drawn"])))
    n = mu.js("(() => { let n = 0; APPSYCH_MUSEUM.engine.traveler.root.traverse(o => { if (o.isMesh) n++; }); return n; })()")
    check("the Traveler is eight meshes (18 before step 12a)", n == 8, n)
    quiet(mu, "sight")
    mu.close()
    # the real draw loop: about 30 frames a second while nothing happens, the full rate as soon as something does
    mu = Museum(pw, args.base, w=760, h=560, still=False)
    try: mu.page.wait_for_function("window.__museum.state().idle", timeout=9000); idle = True   # the fox takes a couple of seconds to settle first
    except Exception: idle = False
    mu.page.keyboard.down("KeyW"); mu.page.wait_for_timeout(600); moving = mu.state()["idle"]; mu.page.keyboard.up("KeyW")
    check("idle: the frame rate drops after 1.5 s with nothing happening, and comes back with a key", idle is True and moving is False, [idle, moving])
    quiet(mu, "idle")
    mu.close()

# ---------------------------------------------------------------- the spiral stair and the balcony (step 10h)
TOWER = (21.4 * math.sqrt(0.5), -21.4 * math.sqrt(0.5))
def on_stair(r, a, y): return (TOWER[0] + r * math.sin(math.radians(a)), y, TOWER[1] - r * math.cos(math.radians(a)))
def round_tower(pos): return (math.hypot(pos[0] - TOWER[0], pos[2] - TOWER[1]), math.degrees(math.atan2(pos[0] - TOWER[0], -(pos[2] - TOWER[1]))) % 360)
# the same pose at both ends of the loop's jump (the loop switched off, the fox on the steps behind), from each camera
# angle: how many pixels are off by more than 8 levels, and the largest difference
ENDS = """([poses, cams, turn]) => {
  const M = __museum, E = APPSYCH_MUSEUM.engine, gl = E.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const TC = [21.4 * Math.SQRT1_2, -21.4 * Math.SQRT1_2], D = Math.PI / 180, on = (r, a, y) => [TC[0] + r * Math.sin(a * D), y, TC[1] - r * Math.cos(a * D)];
  const carry = E.carryRooms; E.carryRooms = [];
  function grab(a, r, y, c) {
    const p = on(r, a, y), f = on(r, a - 30, y);
    M.place(p[0], p[1], p[2], a + 90); E.fox.pos.set(f[0], f[1], f[2]); M.cam(c[0], c[1], c[2]); M.render();
    const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b;
  }
  const out = [];
  for (const q of poses) for (const c of cams) {
    const A = grab(q[0], q[1], q[2], c), B = grab(q[0], q[1], q[2] - turn, c); let n = 0, mx = 0;
    for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 8) n++; if (d > mx) mx = d; }
    out.push([n / (w * h), mx, q, c]);
  }
  E.carryRooms = carry;
  return out;
}"""
# how much of the picture changes from one frame to the next (the mean difference, in levels), over n frames with keys held
FILM = """([n, keys]) => { const M = __museum, E = APPSYCH_MUSEUM.engine, gl = E.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  let prev = null; const out = [];
  for (let f = 0; f < n; f++) { M.tick(1 / 60, keys); M.render(); const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    let d = 0; if (prev) { for (let i = 0; i < b.length; i += 16) d += Math.abs(b[i] - prev[i]) + Math.abs(b[i + 1] - prev[i + 1]) + Math.abs(b[i + 2] - prev[i + 2]); }
    out.push([E.ctl.pos.y, d / (b.length / 16) / 3]); prev = b; }
  return out; }"""
TRAIL = "() => { const E = APPSYCH_MUSEUM.engine, y = E.ctl.pos.y, t = E.trail; return [t.length, Math.max.apply(null, t.map(p => p.y - y)), Math.max.apply(null, t.slice(-8).map(p => Math.abs(p.y - y)))]; }"
def stair(pw):
    mu = Museum(pw, args.base, w=760, h=560)
    probs = mu.m("problems()")
    check("stair: registry has no problems", not probs, probs[:3])
    inside = lambda: mu.m("probe(%s, %s, %s)" % tuple(mu.state()["camPos"]))["inside"]
    # on foot through the rotunda's north-east door
    mu.m("place(8.5, 0, -8.5, 45)"); cam_in = 0
    for i in range(4):
        mu.tick(0.4, ["KeyW"]); cam_in += 1 if inside() else 0
    s = mu.state(); r, a = round_tower(s["pos"])
    check("stair: you can walk in from the rotunda", r < 3.6 and s["pos"][1] == 0 and cam_in == 0 and "spiral-stair" in s["drawn"], "%.1f m from the tower's axis; drawn %s" % (r, s["drawn"]))
    mu.shot("stair-walked-in")
    # the climb: W with the right arrow, from the first step
    mu.m("place(%s, %s, %s, 348)" % on_stair(2.5, 258, 0.2)); mu.tick(0.2)
    ys, cam_in, hidden, far, bad, jumps = [], 0, 0, 0, [], []
    for i in range(96):
        mu.tick(0.25, ["KeyW", "ArrowRight"]); s = mu.state(); y = s["pos"][1]
        if ys and y < ys[-1] - 1: jumps.append((ys[-1], y, s["foxDist"], s["foxBlink"]))
        ys.append(y); cam_in += 1 if inside() else 0; hidden += 0 if s["characterShown"] else 1; far += 1 if s["foxDist"] > 5 or s["foxBlink"] else 0
        if i % 3 == 0:
            d = mu.m("sightDiff()")
            if d["pixels"]: bad.append([s["pos"], d["pixels"], d["drawn"]])
        if i in (6, 21, 40): mu.shot("stair-climb-%d" % i)
    door = next((i for i, y in enumerate(ys) if y >= 6.4), None)
    check("stair: W and the right arrow climb it (two turns to the balcony door in about 6 s)", door is not None and door < 30 and all(b >= a or b < a - 2.5 for a, b in zip(ys, ys[1:])), "6.4 m after %s s" % (None if door is None else (door + 1) * 0.25))
    check("stair: the camera is never in a shape and the Traveler stays in view", cam_in == 0 and hidden == 0, "%d in a shape, %d hidden of %d" % (cam_in, hidden, len(ys)))
    check("stair: nothing appears or vanishes on the climb", not bad, "%d of 32 stops differ %s" % (len(bad), bad[:2]))
    check("loop: you never get past the step after 12.8 m (24 s of climbing: %d jumps down a turn)" % len(jumps), len(jumps) >= 3 and max(ys) <= 13.01 and all(abs(a - b - 3.0) < 0.45 for a, b, _, _ in jumps), "highest %.2f; jumps %s" % (max(ys), [(round(a, 1), round(b, 1)) for a, b, _, _ in jumps]))
    check("loop: the fox comes down with you (never left behind, never blinking to catch up)", far == 0, "%d of %d" % (far, len(ys)))
    n, above, off = mu.js(TRAIL)
    check("loop: its footsteps come down too", n > 100 and above < 0.25 and off < 0.8, "of %d footsteps none is above you (the highest %.2f m), the last eight within %.2f m" % (n, above, off))
    # the frame the jump happens in is like the frames round it
    film = mu.js(FILM, [200, ["KeyW", "ArrowRight"]]); at = [i for i in range(1, len(film)) if film[i][0] < film[i - 1][0] - 1]
    if at and 6 <= at[0] < len(film) - 6:
        j = at[0]; near = [film[i][1] for i in range(j - 6, j + 7) if i != j]
        check("loop: the jump's frame changes no more than the frames either side of it", film[j][1] <= max(near) * 1.25, "%.2f levels a pixel at the jump; %.2f to %.2f in the six frames before and after" % (film[j][1], min(near), max(near)))
    else: check("loop: a jump was filmed", False, at)
    # the stair is the same picture one turn down, from every angle (the loop switched off for it)
    mu.m("motion(true)")
    cams = [(yaw, pitch, zoom) for zoom in (0.45, 1.7) for pitch in (-20, 16, 50) for yaw in range(0, 360, 45)]
    res = mu.js(ENDS, [[(a, r, y) for (a, y) in ((232, 12.8), (246, 12.8), (262, 13.0)) for r in (1.5, 2.4, 3.2)], cams, 3.2])
    worst = max(res)
    check("loop: both ends of the jump are the same picture (9 spots, 48 camera angles each)", len(res) == 432 and worst[0] < 0.002,
          "at most %.3f%% of pixels off by more than 8 levels (at %s, camera %s); the largest difference anywhere %d levels" % (worst[0] * 100, worst[2], worst[3], max(x[1] for x in res)))
    res = mu.js(ENDS, [[(52, 1.5, 11.2), (66, 1.5, 11.2)], cams, 3.2])
    seen = [x for x in res if x[0] > 0.01]
    check("loop: the comparison can tell (Prototype v13's loop, 8.0 to 11.2 m, shows the balcony door from some angles)", len(seen) > 0, "%d of %d angles differ over more than 1%% of the picture" % (len(seen), len(res)))
    mu.m("motion(null)")
    # back down: no jump, and the balcony's door is where it was
    mu.m("place(%s, %s, %s, 150)" % on_stair(2.4, 240, 12.8)); mu.tick(0.2); ys = [12.8]
    for i in range(40):
        mu.tick(0.25, ["KeyW", "ArrowLeft"]); ys.append(mu.state()["pos"][1])
        if ys[-1] <= 6.4: break
    check("stair: turning round, the balcony door is two turns down, with no jump on the way", ys[-1] <= 6.4 and all(b <= a + 0.01 and a - b < 1 for a, b in zip(ys, ys[1:])), "%.1f m after %.1f s" % (ys[-1], (len(ys) - 1) * 0.25))
    # out of the upper door onto the balcony
    out = lambda p: (p[0] - p[2]) / math.sqrt(2)       # metres out along bearing 45
    mu.m("place(%s, %s, %s, 225)" % on_stair(2.6, 232, 6.4)); mu.tick(0.2); cam_in = 0
    for i in range(3):
        mu.tick(0.4, ["KeyW"]); cam_in += 1 if inside() else 0
    s = mu.state()
    check("balcony: you can walk out of the stair's upper door onto it", s["room"] == "balcony" and abs(s["pos"][1] - 6.4) < 0.01 and cam_in == 0, "%s at %s" % (s["room"], s["pos"]))
    mu.tick(2, ["KeyW"]); s = mu.state()
    check("balcony: the rail stops you", s["room"] == "balcony" and 11.6 < math.hypot(s["pos"][0], s["pos"][2]) < 12.2 and abs(s["pos"][1] - 6.4) < 0.01, s["pos"])
    mu.shot("balcony-at-rail")
    bearing = lambda p: math.degrees(math.atan2(p[0], -p[2])) % 360
    for face, label, ok in ((315, "its north end", lambda p: 14 < bearing(p) < 20), (135, "its east end", lambda p: 70 < bearing(p) < 76)):
        mu.m("place(%s, 6.4, %s, %s)" % (12.3 * math.sin(math.radians(45)), -12.3 * math.cos(math.radians(45)), face))
        mu.tick(5, ["KeyW"]); s = mu.state()   # along the deck: the wall turns you along it
        check("balcony: stopped at " + label, ok(s["pos"]) and abs(s["pos"][1] - 6.4) < 0.01, "bearing %.1f, %s" % (bearing(s["pos"]), s["pos"]))
    col = (13.7 * math.sin(math.radians(33.75)), -13.7 * math.cos(math.radians(33.75)))
    mu.m("place(%s, 6.4, %s, 33.75)" % (11.9 * math.sin(math.radians(33.75)), -11.9 * math.cos(math.radians(33.75)))); mu.tick(2, ["KeyW"]); s = mu.state()
    check("balcony: a column through the deck stops you", math.hypot(s["pos"][0] - col[0], s["pos"][2] - col[1]) > 0.95 and abs(s["pos"][1] - 6.4) < 0.01, s["pos"])
    ok = mu.m("warp('balcony')"); mu.tick(0.6); s = mu.state()
    check("balcony: warp point", bool(ok) and s["room"] == "balcony" and not inside() and s["camDist"] > 2, "%s, camera %.1f m back" % (s["pos"], s["camDist"]))
    mu.shot("balcony-warp")
    bad = []
    for yaw in range(0, 360, 30):
        mu.m("cam(%d, 12, 1)" % yaw); d = mu.m("sightDiff()")
        if d["pixels"]: bad.append([yaw, d["pixels"], d["drawn"]])
    check("balcony: nothing in view is hidden, looking every way from it", not bad, bad[:3])
    mu.m("place(9.3, 0, -9.3, 45)"); mu.tick(0.3); s = mu.state()
    check("balcony: under it you're in the rotunda", s["room"] == "hub", s["room"])
    mu.m("directory()"); mu.page.wait_for_timeout(200)
    listed = mu.js("() => Array.from(document.querySelectorAll('#dirList button, #dirList a, #dirList li')).map(e => e.textContent).join(' | ')")
    check("balcony: in the fox's directory", "Balcony" in listed and "Spiral stair" not in listed, listed[:120])
    mu.page.keyboard.press("Escape"); mu.page.wait_for_timeout(200)
    # the tower's top through the hole in the dome, and the two doors from the rotunda
    bad = []
    for v in ((0, 1.8, 0, 45, 65), (-8, 1.8, 8, 45, 50), (5, 1.8, 5, 65, 65), (-13.5, 1.8, 0.5, 25, 50), (-2, 1.8, 9, 65, 50), (4, 1.8, -4, 45, 5), (2, 8.5, -2, 45, 0), (9.5, 8.0, -9.5, 45, 0), (9.5, 1.7, -9.5, 45, 0)):
        mu.m("view(%s, %s, %s, %s, %s)" % v); d = mu.m("sightDiff()")
        if d["pixels"]: bad.append([v, d["pixels"], d["drawn"]])
    check("stair: the tower through the dome's hole and both doors from the rotunda", not bad, bad[:3])
    for name, v in (("stair-tower-through-hole", (0, 1.8, 0, 45, 65)), ("balcony-from-the-floor", (-7, 2.2, 7, 45, 14)), ("balcony-under", (7.5, 2, -4.5, 40, 25)), ("stair-outside", (40, 14, -40, 225, -8))):
        mu.m("view(%s, %s, %s, %s, %s)" % v); mu.shot(name)
        s = mu.state(); print("     %s: %d draw calls, %d triangles (with the ?dev test exhibits)" % (name, s["calls"], s["triangles"]))
    mu.m("follow()")
    quiet(mu, "stair")
    mu.close()

# ---------------------------------------------------------------- phone
def phone(pw):
    mu = Museum(pw, args.base, w=375, h=740, touch=True)
    scroll = mu.js("[document.documentElement.scrollHeight, window.innerHeight, document.documentElement.scrollWidth, window.innerWidth]")
    check("phone: no page scroll", scroll[0] <= scroll[1] + 1 and scroll[2] <= scroll[3], scroll)
    mu.m("warp('gestalt-garden')"); mu.tick(0.6); mu.shot("phone-garden")
    small = []
    for ex in GARDEN + ["checker-shadow", "zoetrope", "inattentional-blindness", "blind-spot", AMES]:
        mu.enter(ex); mu.shot("phone-" + ex)
        small += mu.js("""() => [...document.querySelectorAll('#viewBar button, #viewBar input')].filter(e => e.offsetParent).map(e => [e.textContent || e.type, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(r => r[1] < 40 || r[2] < 40)""")
        sc = mu.js("[document.documentElement.scrollHeight, window.innerHeight]")
        if sc[0] > sc[1] + 1: small.append(["page scrolls in " + ex] + sc)
        mu.leave()
    check("phone: view bar controls are at least 40 px and nothing scrolls", not small, small[:4])
    # a tap turns a Kanizsa stone; a touch drag slides a stepping stone
    mu.enter("kanizsa-stones"); t0 = mu.debug("kanizsa-stones")["turns"]
    x, y = mu.proj(mu.pieces()[0]); mu.touch([[x, y]]); mu.tick(0.6)
    t1 = mu.debug("kanizsa-stones")["turns"]
    check("phone: a tap turns a stone one notch", t1[0] == (t0[0] + 1) % 6, [t0, t1])
    mu.leave(); mu.page.wait_for_timeout(500)
    mu.enter("stepping-stones")
    pcs = mu.pieces(); a = mu.proj(pcs[0]); b = mu.proj(pcs[1])
    mu.touch([b] + [[b[0] + (a[0] - b[0]) * k / 6, b[1] + (a[1] - b[1]) * k / 6] for k in range(1, 7)]); mu.tick(0.2)
    d = mu.debug("stepping-stones")
    check("phone: a touch drag slides a stepping stone", d["places"][1] == 1, d["places"])
    mu.leave(); mu.page.wait_for_timeout(500)
    # the colour sampler follows a finger, and every button it adds is big enough
    mu.enter("checker-shadow"); d = mu.debug("checker-shadow")
    mu.page.get_by_role("button", name="Join the squares", exact=True).tap(); mu.page.get_by_role("button", name="Sample colors", exact=True).tap(); mu.tick(1.0)
    x, y = mu.proj(d["b"]); mu.page.wait_for_timeout(500); mu.touch([[x, y], [x + 1, y]]); b = mu.sample(); mu.shot("phone-checker-sampling")
    check("phone: a touch puts the sampler on square B", b and b["rgb"] == d["same"], b)
    small = mu.js("""() => [...document.querySelectorAll('#viewBar button')].filter(e => e.offsetParent).map(e => [e.textContent, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(r => r[1] < 40 || r[2] < 40)""")
    sc = mu.js("[document.documentElement.scrollHeight, window.innerHeight]")
    box = mu.js("(() => { const l = document.getElementById('loupe').getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(), b = document.getElementById('viewBar').getBoundingClientRect(); return l.left >= s.left && l.right <= s.right && l.top >= s.top && l.bottom <= b.top; })()")
    check("phone: sampling, its buttons are at least 40 px, the loupe stays in the picture and nothing scrolls", not small and sc[0] <= sc[1] + 1 and box, [small, sc, box])
    mu.leave()
    # the blind spot: the card spans the stage, the dot reaches 85% of it, the models fit, and a finger drags the dot
    mu.enter("blind-spot"); d = mu.debug("blind-spot"); ok, pts, box = card_check(mu, d); width = box[2] - box[0]
    reach = abs(mu.proj(d["dot"])[0] - mu.proj(d["plus"])[0]) / width
    check("phone: the blind spot's card spans the stage, and the dot starts at its farthest, %d%% of the width from the +" % round(reach * 100), ok and abs(d["s"] - d["range"][1]) < 1e-9 and reach >= 0.85, [pts, box, round(reach, 3)])
    mu.js(SPREAD, d["range"][0]); ok2, pts2, _ = card_check(mu, mu.debug("blind-spot")); mu.js(SPREAD, d["range"][1])
    check("phone: ...and the card, + and dot stay in the picture at the other end of the range", ok2, pts2)
    p0 = mu.proj(d["dot"]); mu.page.wait_for_timeout(500)
    mu.touch([p0] + [[p0[0] - 6 * k, p0[1]] for k in range(1, 9)]); mu.tick(0.2); d2 = mu.debug("blind-spot"); p1 = mu.proj(d2["dot"])
    check("phone: a touch drag moves the blind spot's dot under the finger", d2["s"] < d["s"] and abs(p1[0] - (p0[0] - 48)) < 2, [round(p0[0]), round(p1[0])])
    fits, small = [], []
    for v in ("inside", "above"):
        mu.show(v); d = mu.debug("blind-spot"); box = mu.js(ABOVE_BAR); mu.shot("phone-blind-" + v)
        fits.append(in_box([mu.proj(p) for p in model_points(d, v == "above")], box))
        small += mu.js("""() => [...document.querySelectorAll('#viewBar button, #viewBar input')].filter(e => e.offsetParent).map(e => [e.textContent || e.type, Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(r => r[1] < 40 || r[2] < 40)""")
    sc = mu.js("[document.documentElement.scrollHeight, window.innerHeight]")
    check("phone: Inside the eye and From above show the whole model; their controls are 40 px and nothing scrolls", fits == [True, True] and not small and sc[0] <= sc[1] + 1, [fits, small, sc])
    mu.leave()
    # the Ames window: the board and its rod in the picture all the way round, and a finger turns it
    mu.enter(AMES); mu.page.get_by_role("button", name="Pause", exact=True).tap(); mu.page.get_by_role("button", name="Add the rod", exact=True).tap(); mu.tick(1.0)
    out, _, _ = window_round(mu); a = mu.debug(AMES)["angle"]
    p0 = mu.proj([0, 0, 0]); mu.page.wait_for_timeout(500)
    mu.touch([p0] + [[p0[0] + 8 * k, p0[1]] for k in range(1, 9)]); mu.tick(0.2); b = mu.debug(AMES)["angle"]; mu.shot("phone-window-rod")
    mu.show("above"); out2, _, _ = window_round(mu); mu.shot("phone-window-above")
    sc = mu.js("[document.documentElement.scrollHeight, window.innerHeight]")
    check("phone: the Ames window and its rod stay in the picture all the way round, from See it and From above; a touch drag turns it", not out and not out2 and abs(b - a) > 10 and sc[0] <= sc[1] + 1, [out, out2, round(b - a, 1), sc])
    mu.leave()
    mu.m("warp('balcony')"); mu.tick(0.6); mu.shot("phone-balcony")
    mu.m("place(%s, %s, %s, 290)" % on_stair(2.4, 200, 9.2)); cam_in = 0
    for i in range(12):
        mu.tick(0.25, ["KeyW", "ArrowRight"]); s = mu.state(); cam_in += 1 if mu.m("probe(%s, %s, %s)" % tuple(s["camPos"]))["inside"] or not s["characterShown"] else 0
    mu.shot("phone-stair")
    check("phone: on the stair the camera stays out of the walls and the Traveler in view", cam_in == 0, cam_in)
    quiet(mu, "phone")
    mu.close()

# ---------------------------------------------------------------- reduced motion
def reduced(pw):
    mu = Museum(pw, args.base, reduced=True)
    check("reduced: the device's setting is read", mu.state()["reduced"] is True)
    mu.enter("kanizsa-stones", settle=0.6)
    pcs = mu.pieces(); d = mu.debug("kanizsa-stones")
    mu.click(pcs[0]); t = mu.debug("kanizsa-stones")["turns"][0]
    check("reduced: a stone turns at once", t == (d["turns"][0] + 1) % 6, t)
    for i, pc in enumerate(pcs):
        for n in range((6 - mu.debug("kanizsa-stones")["turns"][i]) % 6): mu.click(pc)
    d = mu.debug("kanizsa-stones")
    check("reduced: solved, and no line runs round the triangle", d["aligned"] and not d["outline"], d)
    mu.leave(settle=0.6)
    out = mu.state()["shards"]["out"]
    check("reduced: the shard is simply there", bool(out) and out[0]["state"] == "hover", out)
    mu.enter("stone-circles", settle=0.6)
    pcs = mu.pieces(); s0 = mu.debug("stone-circles")["sizes"]
    b = next(i for i, s in enumerate(s0) if s != s0[0] and i >= 5)
    mu.click(pcs[0]); mu.click(pcs[b]); d = mu.debug("stone-circles")
    check("reduced: stones swap at once", d["sizes"][0] == s0[b] and not d["moving"], d["sizes"])
    mu.leave(settle=0.6)
    mu.enter("moonflower-bed", settle=0.6)
    d = mu.debug("moonflower-bed"); cols = d["cols"]
    a = next(i for i in range(len(d["white"])) if d["white"][i] and not d["target"][i]); b = next(i for i in range(len(d["white"])) if not d["white"][i] and d["target"][i])
    mu.click(mu.js(CELL, [a % cols, a // cols])); mu.click(mu.js(CELL, [b % cols, b // cols])); d = mu.debug("moonflower-bed")
    check("reduced: flowers swap at once", d["white"][b] == 1 and not d["moving"])
    mu.leave(settle=0.6)
    mu.enter("checker-shadow", settle=0.6); mu.press("Join the squares"); mu.tick(1 / 60)
    check("reduced: the checker shadow's bars appear at once", mu.debug("checker-shadow")["bars"] == 1, mu.debug("checker-shadow")["bars"])
    mu.leave(settle=0.6)
    mu.enter("blind-spot", settle=0.6); mu.m("show('inside')"); mu.tick(1 / 60); a = mu.debug("blind-spot")["rays"]
    mu.press("Fovea"); mu.tick(1 / 60); g = mu.debug("blind-spot")["ring"]
    mu.m("show('see')"); mu.tick(1 / 60); b = mu.debug("blind-spot")["rays"]
    check("reduced: the blind spot's rays appear and go at once, and a part's ring is there at once", a == 1 and b == 0 and g == 1, [a, b, g])
    mu.leave(settle=0.6)
    # the Ames window stands still until asked; its rod is simply there
    mu.enter(AMES, settle=0.6); d0 = mu.debug(AMES); mu.tick(1.0); d1 = mu.debug(AMES)
    mu.press("Add the rod"); mu.tick(1 / 60); d2 = mu.debug(AMES)
    mu.press("Turn"); mu.tick(1.0); d3 = mu.debug(AMES)
    check("reduced: the Ames window stands still until you press Turn, and its rod is there at once", not d0["turning"] and d0["angle"] == d1["angle"] and d2["rodIn"] == 1
          and d3["turning"] and abs((d1["angle"] - d3["angle"]) - 30) < 0.01, [d0["angle"], d1["angle"], d2["rodIn"], d3["angle"]])
    mu.leave(settle=0.6); d4 = mu.debug(AMES)
    check("reduced: ...and it's still again after you leave", not d4["turning"], d4["turning"])
    # the zoetrope stands still in the hall and when you open it, turns when asked, and stops when you leave
    d0 = mu.debug("zoetrope"); mu.tick(1.0); d1 = mu.debug("zoetrope")
    mu.enter("zoetrope", settle=0.6); mu.tick(1.0); d2 = mu.debug("zoetrope")
    check("reduced: the zoetrope stands still until asked", d0["theta"] == d1["theta"] == d2["theta"] and not d2["turning"] and d2["band"] == 1
          and mu.page.get_by_role("button", name="Turn", exact=True).count() == 1, [d0["theta"], d1["theta"], d2])
    mu.shot("reduced-zoetrope")
    mu.press("Turn"); mu.tick(3.0); d3 = mu.debug("zoetrope")
    mu.leave(settle=0.6); d4 = mu.debug("zoetrope"); mu.tick(1.0); d5 = mu.debug("zoetrope")
    check("reduced: Turn turns it, and leaving stops it", d3["turning"] and d3["theta"] > d2["theta"] + 10 and d3["blend"] == 1 and not d4["turning"] and d4["theta"] == d5["theta"] and d5["now"] == 0, [d3, d5])
    # Count the doves: every flight and the penguin's walk take half as long again
    mu.enter("inattentional-blindness", settle=0.6); mu.press("Start"); mu.tick(24.0); d = mu.debug("inattentional-blindness")
    check("reduced: the doves' flights are slower, so a run is longer", d["state"] == "running" and d["slow"] == 1.5 and d["run"] == 34.5, d)
    mu.tick(11.0); d = mu.debug("inattentional-blindness")
    check("reduced: the run still ends with all nine landed", d["state"] == "count" and d["landed"] == 9, d)
    mu.leave(settle=0.6)
    mu.m("warp('gestalt-garden')"); mu.tick(0.5); mu.shot("reduced-garden")
    # the spiral stair's loop is a move you can't see, so it's the same under reduced motion
    mu.m("place(%s, %s, %s, 290)" % on_stair(2.4, 200, 9.2)); mu.tick(0.2); ys = []
    for i in range(40):
        mu.tick(0.25, ["KeyW", "ArrowRight"]); ys.append(mu.state()["pos"][1])
    check("reduced: the stair still loops", max(ys) <= 13.01 and sum(1 for a, b in zip(ys, ys[1:]) if b < a - 2.5) >= 2, "highest %.1f" % max(ys))
    mu.shot("reduced-stair")
    quiet(mu, "reduced")
    mu.close()

# ---------------------------------------------------------------- Low, storage blocked, file://
def low(pw):
    mu = Museum(pw, args.base)
    mu.m("quality('low')")
    mu.m("warp('gestalt-garden')"); mu.tick(0.6); mu.shot("low-garden")
    for ex in GARDEN:
        mu.enter(ex); mu.shot("low-" + ex); mu.leave()
    check("Low: the garden and its exhibits draw", mu.state()["quality"] == "low")
    mu.m("view(-25.5, 2.2, 25.5, 45, -2)"); d1 = mu.m("sightDiff()"); mu.m("view(4, 2, -4, 200, -5)"); d2 = mu.m("sightDiff()"); mu.m("follow()")
    check("Low: hiding rooms out of sight changes no pixel", d1["pixels"] == 0 and d2["pixels"] == 0, [d1["pixels"], d1["calls"], d2["pixels"], d2["calls"]])
    mu.m("warp('light-and-color')"); mu.tick(0.6); mu.shot("low-light")
    mu.enter("checker-shadow"); d = mu.debug("checker-shadow"); mu.press("Sample colors")
    mu.press("Square A"); a = mu.sample(); mu.press("Square B"); b = mu.sample(); mu.shot("low-checker-shadow")
    check("Low: the checker shadow's squares still match", a["rgb"] == d["same"] and b["rgb"] == d["same"], [a, b])
    mu.leave()
    mu.enter("blind-spot"); d = mu.debug("blind-spot"); paper = hexrgb(css_colours(mu)[0]); mu.shot("low-blind-spot")
    check("Low: the blind spot's card is still one flat colour round the dot", not [c for c in round_dot(mu, d) if c != paper])
    mu.leave()
    mu.m("warp('motion')"); mu.tick(0.6); mu.shot("low-motion")
    mu.enter("zoetrope"); mu.shot("low-zoetrope"); d = mu.debug("zoetrope"); mu.leave()
    check("Low: the Motion wing and the zoetrope draw", d["turning"] and d["veil"] > 0, d)
    mu.m("warp('depth-annex')"); mu.tick(0.6); mu.shot("low-annex"); room = mu.state()["room"]
    mu.enter(AMES); mu.shot("low-ames-window"); d = mu.debug(AMES); mu.leave()
    check("Low: the annex and the Ames window draw", room == "depth-annex" and d["turning"], [room, d["turning"]])
    mu.m("warp('balcony')"); mu.tick(0.6); mu.shot("low-balcony")
    mu.m("place(%s, %s, %s, 290)" % on_stair(2.4, 200, 9.2)); mu.tick(0.4); mu.shot("low-stair")
    mu.m("motion(true)"); res = mu.js(ENDS, [[(246, 2.4, 12.8)], [(yaw, 16, 1) for yaw in range(0, 360, 45)], 3.2]); mu.m("motion(null)")
    check("Low: both ends of the stair's loop are the same picture", len(res) == 8 and max(res)[0] < 0.002, "at most %.3f%% of pixels off by more than 8 levels" % (max(res)[0] * 100))
    mu.m("quality('high')")
    quiet(mu, "low")
    mu.close()

def blocked(pw):
    mu = Museum(pw, args.base, block=True)
    ok = mu.m("warp('gestalt-garden')"); mu.tick(0.5)
    check("storage blocked: the museum builds and the garden is there", bool(ok) and mu.state()["room"] == "gestalt-garden")
    quiet(mu, "storage blocked")
    mu.close()

def from_file(pw):
    mu = Museum(pw, "file://" + os.path.abspath(args.file).rstrip("/") + PATH + "index.html")
    ok = mu.m("warp('gestalt-garden')"); mu.tick(0.5)
    probs = mu.m("problems()")
    check("file://: the museum builds and the garden is there", bool(ok) and mu.state()["room"] == "gestalt-garden" and not probs, probs[:2])
    quiet(mu, "file://")
    mu.close()

GROUPS = [("engine", engine), ("cape", cape), ("garden", garden), ("light", light), ("blind", blind), ("motion", motion), ("attention", attention), ("annex", annex), ("stair", stair), ("night", night), ("sight", sight), ("phone", phone), ("reduced", reduced), ("low", low), ("blocked", blocked)]
with sync_playwright() as pw:
    for name, fn in GROUPS:
        if ONLY and name not in ONLY: continue
        t = time.time(); print("== " + name, flush=True)
        try: fn(pw)
        except Exception as e:
            check(name + ": ran to the end", False, repr(e)[:300])
        print("   (%.0f s)" % (time.time() - t), flush=True)
    if args.file and (not ONLY or "file" in ONLY):
        print("== file", flush=True); from_file(pw)
print("\n%d failed" % fails)
sys.exit(1 if fails else 0)
