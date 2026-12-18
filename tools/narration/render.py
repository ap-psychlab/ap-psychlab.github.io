"""Render a lesson's narration with Kokoro: one small MP3 per narration line, plus narration.js.

  python tools/narration/render.py unit-0/normal-distributions --slides 1-1,1-2 \
      --model ~/kokoro/model/kokoro-v1.0.onnx --voices ~/kokoro/model/voices-v1.0.bin

Writes <activity>/assets/narration/<slide>-<line>.mp3 (48 kbps mono, 24 kHz), plus, for a
slide's Your turn, <slide>-intro.mp3 (its spoken intro, recorded alone so it ends on a falling
pitch; see lines.js), <slide>-turn.mp3 (the prompt), <slide>-turn-2.mp3, -turn-3.mp3 … (the later
prompts in its turn.more), <slide>-done.mp3, -done-2.mp3 … (its conclusions), <slide>-q1.mp3 …
(the quick check's questions) and <slide>-fb-1.mp3 … (its feedback texts), plus opener-right.mp3,
opener-wrong.mp3 (then opener-right-2.mp3 … when openers take turns), and rewrites
<activity>/narration.js (APPSYCH_ND.narration: the voice and each recording's length in ms; for
questions and feedback also the card's text, which the player looks them up by), keeping the
lines rendered before. What each kind is: lines.js's header. --slides limits it to some slides (after a wording change, re-render
only that slide); without it every slide is rendered. A slide rendered whole (by --slides or with
no option) gets a new row in narration.js and loses any recording it no longer has a line for, so
a slide that lost any recording (or whose feedback changed, which renumbers its fb files) leaves
nothing behind; --lines replaces single recordings and never deletes. --skip leaves slides out.
--lines renders single
recordings by file name without .mp3 (--lines 1-3-2,1-2-turn,opener-right; "turn", "intro",
"done", "q", "fb" or "opener" alone means every recording of that kind), after a change to one
line. --voice (default af_heart) and
--speed (default 1.0) are recorded in narration.js. --dry prints the words and their phonemes.
Normal Distributions and Skewed Distributions use --speed 0.9.

The words come from the activity's lesson.js through tools/narration/lines.js (node). A line's
`say` field replaces its text for the voice only (to spell out a number or fix a pronunciation).
phonemes() below already reads – as "to", − as "minus" and ÷ as "divided by"; misaki reads
"1,000" and "99.7" correctly; check anything else with --dry. Nothing in the workspace can
listen, so a new `say` is judged by ear on the site.

Setup (redo in each new workspace, about two minutes; Python 3.12, because misaki[en] needs
spaCy, which has no 3.13 wheel; everything comes from PyPI and GitHub, which the workspace can
reach, never Hugging Face, which it can't). Keep it outside the repo:
  pip install --break-system-packages uv
  mkdir -p ~/kokoro/model && cd ~/kokoro
  uv venv --python 3.12 v312 && . v312/bin/activate
  uv pip install kokoro-onnx soundfile "misaki[en]"
  uv pip uninstall spacy-curated-transformers   (misaki pulls it in; it crashes on import with
    torch 2.16, "torch.jit has no attribute script", and isn't used: misaki runs with trf=False)
  cd model && curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
  (about 350 MB; ~/kokoro/model is where --model and --voices look by default)
  ffmpeg with libmp3lame and node on the path (both already in the workspace).
Rendering a whole lesson takes a few minutes on the workspace's two cores.
Kokoro-82M: Apache 2.0. Pronunciation is misaki (Kokoro's own), with espeak for words it lacks.
"""
import argparse, json, os, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("activity")
ap.add_argument("--slides", default="")
ap.add_argument("--skip", default="")
ap.add_argument("--lines", default="")
ap.add_argument("--voice", default="af_heart")
ap.add_argument("--speed", type=float, default=1.0)
ap.add_argument("--model", default=os.path.expanduser("~/kokoro/model/kokoro-v1.0.onnx"))
ap.add_argument("--voices", default=os.path.expanduser("~/kokoro/model/voices-v1.0.bin"))
ap.add_argument("--dry", action="store_true")
args = ap.parse_args()

here = os.path.dirname(os.path.abspath(__file__))
act = os.path.abspath(args.activity)
lines = json.loads(subprocess.check_output(["node", os.path.join(here, "lines.js"), act]))
want = set(x for x in args.slides.split(",") if x)
skip = set(x for x in args.skip.split(",") if x)
if want: lines = [l for l in lines if l["id"] in want]
lines = [l for l in lines if l["id"] not in skip]
only = set(x for x in args.lines.split(",") if x)
def kind(l):   # "turn-2" → "turn", "fb-3" → "fb", "q4" → "q"; an opener's id is its kind
    if l["id"] == "opener": return "opener"
    n = str(l["n"])
    return "line" if n.isdigit() else re.sub(r"-?\d+$", "", n)
if only: lines = [l for l in lines if "%s-%s" % (l["id"], l["n"]) in only or kind(l) in only]
if not lines: sys.exit("No lines to render (check --slides).")

from misaki import en, espeak
g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
def phonemes(text):
    text = text.replace("’", "'").replace("–", " to ").replace("−", "minus ").replace("÷", " divided by ")
    return g2p(text)[0]

if args.dry:
    for l in lines: print(l["id"], l["n"], l["text"], "\n   ", phonemes(l["text"]))
    sys.exit(0)

from kokoro_onnx import Kokoro
kokoro = Kokoro(args.model, args.voices)
out_dir = os.path.join(act, "assets", "narration")
os.makedirs(out_dir, exist_ok=True)

# Keep what was rendered before
manifest_path = os.path.join(act, "narration.js")
done, turns, more, intros, dones, questions, feedback, openers = {}, {}, {}, {}, {}, {}, {}, {}
if os.path.exists(manifest_path):
    m = re.search(r"narration = (\{.*\});", open(manifest_path).read(), re.S)
    if m:
        old = json.loads(m.group(1))
        if old.get("voice") == args.voice and old.get("speed") == args.speed:
            done, turns, more, intros, dones = old.get("lines", {}), old.get("turns", {}), old.get("more", {}), old.get("intros", {}), old.get("dones", {})
            questions, feedback, openers = old.get("questions", {}), old.get("feedback", {}), old.get("openers", {})
        else: print("Voice or speed changed: lines rendered before are dropped from narration.js; render every slide again.")

# A slide rendered whole starts from an empty row, so nothing is left of a longer earlier version
whole = set() if only else set(l["id"] for l in lines if l["id"] != "opener")
for sid in whole:
    for d in (done, turns, more, intros, dones, questions, feedback): d.pop(sid, None)
def put(row, k, val):
    while len(row) <= k: row.append(None)
    row[k] = val

def trim(x, sr, pad=0.05, floor=0.004):
    """Cut the silence at both ends, leaving a short pad, so lines follow each other evenly."""
    loud = np.where(np.abs(x) > floor)[0]
    if not len(loud): return x
    a, b = max(0, loud[0] - int(pad * sr)), min(len(x), loud[-1] + int(pad * sr))
    return x[a:b]

for l in lines:
    samples, sr = kokoro.create(phonemes(l["text"]), voice=args.voice, speed=args.speed, is_phonemes=True)
    samples = trim(np.asarray(samples, dtype=np.float32), sr)
    name = "%s-%s.mp3" % (l["id"], l["n"])
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: wav = f.name
    sf.write(wav, samples, sr)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(out_dir, name)])
    os.unlink(wav)
    ms = int(round(len(samples) / sr * 1000))
    n, K = str(l["n"]), kind(l)
    num = lambda: int(re.search(r"(\d+)$", n).group(1)) if re.search(r"\d$", n) else 1   # "done" is 1
    if K == "opener": put(openers.setdefault(re.sub(r"-\d+$", "", n), []), num() - 1, [l["text"], ms])
    elif K == "turn" and n == "turn": turns[l["id"]] = ms
    elif K == "turn": put(more.setdefault(l["id"], []), num() - 2, ms)   # turn-2 is row[0]
    elif K == "intro": intros[l["id"]] = ms
    elif K == "done": put(dones.setdefault(l["id"], []), num() - 1, ms)
    elif K in ("q", "fb"): put((questions if K == "q" else feedback).setdefault(l["id"], []), num() - 1, [l["card"], ms])
    else:
        row = done.setdefault(l["id"], [])
        while len(row) < l["n"]: row.append(None)
        row[l["n"] - 1] = ms
    print("%-12s %5d ms  %s" % (name, ms, l["text"][:70]))

# ... and loses the recordings it no longer has a line for
keep = set("%s-%s.mp3" % (l["id"], l["n"]) for l in lines)
for f in sorted(os.listdir(out_dir)):
    m = re.match(r"(\d+-\d+)-(\d+|turn(-\d+)?|intro|done(-\d+)?|q\d+|fb-\d+)\.mp3$", f)
    if m and m.group(1) in whole and f not in keep:
        os.unlink(os.path.join(out_dir, f)); print("Deleted", f, "(no line for it now)")

key = lambda k: [int(p) for p in k.split("-")]
body = json.dumps({"voice": args.voice, "speed": args.speed, "lines": {k: done[k] for k in sorted(done, key=key)}, "turns": {k: turns[k] for k in sorted(turns, key=key)}, "more": {k: more[k] for k in sorted(more, key=key)}, "intros": {k: intros[k] for k in sorted(intros, key=key)}, "dones": {k: dones[k] for k in sorted(dones, key=key)},
                   "questions": {k: questions[k] for k in sorted(questions, key=key)}, "feedback": {k: feedback[k] for k in sorted(feedback, key=key)}, "openers": openers}, indent=2)
body = re.sub(r"\[\s+([^\]]+?)\s+\]", lambda m: "[" + re.sub(r"\s+", " ", m.group(1)) + "]", body)
with open(manifest_path, "w") as f:
    f.write("/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)\n"
            " * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the\n"
            " * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);\n"
            " * intros: what is spoken before a turn's prompt (<slide>-intro.mp3); dones: a turn's\n"
            " * conclusions (<slide>-done.mp3, -done-2.mp3 …); questions and feedback: [the card's text, ms]\n"
            " * for <slide>-q1.mp3 … and <slide>-fb-1.mp3 …; openers: [words, ms] for opener-right.mp3 ….\n"
            " * Written by tools/narration/render.py; don't edit by hand. */\n"
            "window.APPSYCH_ND = window.APPSYCH_ND || {};\n"
            "window.APPSYCH_ND.narration = " + body + ";\n")
print("Wrote", os.path.relpath(manifest_path))
