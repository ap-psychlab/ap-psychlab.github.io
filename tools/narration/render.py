"""Render a lesson's narration with Kokoro: one small MP3 per narration line, plus narration.js.

  python tools/narration/render.py unit-0/normal-distributions --slides 1-1,1-2 \
      --model ~/kokoro/model/kokoro-v1.0.onnx --voices ~/kokoro/model/voices-v1.0.bin

Writes <activity>/assets/narration/<slide>-<line>.mp3 (48 kbps mono, 24 kHz), plus
<slide>-turn.mp3 for a slide's Your-turn prompt, <slide>-turn-2.mp3, -turn-3.mp3 … for the
later prompts in its turn.more and tag-<tag>.mp3 for each tag ("Your turn.", "What next."; recorded
alone so it ends on a falling pitch; see lines.js), and rewrites <activity>/narration.js (APPSYCH_ND.narration: the
voice, each rendered line's length in ms, and the turns' and later prompts' lengths), keeping
the lines rendered before. --slides limits it to some slides (after a wording change, re-render
only that slide); without it every slide is rendered. --skip leaves slides out (Normal
Distributions: --skip 5-1, the quick check, which isn't narrated). --lines renders single
recordings by file name without .mp3 (--lines 1-3-2,1-2-turn; "turn" alone means every slide's
Your-turn prompt; "tag" every tag), after a change to one line or to how turns are spoken. --voice (default af_heart) and
--speed (default 1.0) are recorded in narration.js. --dry prints the words and their phonemes.
Normal Distributions and Skewed Distributions use --speed 0.9.

The words come from the activity's lesson.js through tools/narration/lines.js (node). A line's
`say` field replaces its text for the voice only (to spell out a number or fix a pronunciation).
phonemes() below already reads – as "to", − as "minus" and ÷ as "divided by"; misaki reads
"1,000" and "99.7" correctly; check anything else with --dry. Nothing in the workspace can
listen, so a new `say` is judged by ear on the site.
A `say` may also be a list of pieces, each recorded alone and joined with JOIN_GAP of quiet
(plus the pieces' own 0.05 s pads), for words said one by one: Normal Distributions' "Left-right."
is say: ["Left.", "Right."], since said as one word the voice drew out the first ("rrright-right").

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
if only: lines = [l for l in lines if "%s-%s" % (l["id"], l["n"]) in only or ("turn" in only and l["n"] == "turn") or ("tag" in only and l["id"] == "tag")]
if not lines: sys.exit("No lines to render (check --slides).")

from misaki import en, espeak
g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
JOIN_GAP = 0.1   # seconds of quiet between the pieces of a list `say`
def phonemes(text):
    if isinstance(text, list): return " | ".join(phonemes(t) for t in text)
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
done, turns, more, tags = {}, {}, {}, {}
if os.path.exists(manifest_path):
    m = re.search(r"narration = (\{.*\});", open(manifest_path).read(), re.S)
    if m:
        old = json.loads(m.group(1))
        if old.get("voice") == args.voice and old.get("speed") == args.speed: done, turns, more, tags = old.get("lines", {}), old.get("turns", {}), old.get("more", {}), old.get("tags", {})
        else: print("Voice or speed changed: lines rendered before are dropped from narration.js; render every slide again.")

def trim(x, sr, pad=0.05, floor=0.004):
    """Cut the silence at both ends, leaving a short pad, so lines follow each other evenly."""
    loud = np.where(np.abs(x) > floor)[0]
    if not len(loud): return x
    a, b = max(0, loud[0] - int(pad * sr)), min(len(x), loud[-1] + int(pad * sr))
    return x[a:b]

pieces = {}
def piece(text):
    """One recording of text, trimmed (kept, since a list `say` repeats its pieces)."""
    if text not in pieces:
        x, sr = kokoro.create(phonemes(text), voice=args.voice, speed=args.speed, is_phonemes=True)
        pieces[text] = (trim(np.asarray(x, dtype=np.float32), sr), sr)
    return pieces[text]

for l in lines:
    parts = [piece(t) for t in (l["text"] if isinstance(l["text"], list) else [l["text"]])]
    sr = parts[0][1]
    gap = np.zeros(int(JOIN_GAP * sr), dtype=np.float32)
    samples = np.concatenate([x for k, (p, _) in enumerate(parts) for x in ([gap, p] if k else [p])])
    name = "%s-%s.mp3" % (l["id"], l["n"])
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: wav = f.name
    sf.write(wav, samples, sr)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(out_dir, name)])
    os.unlink(wav)
    ms = int(round(len(samples) / sr * 1000))
    if l["id"] == "tag": tags[l["n"]] = ms
    elif l["n"] == "turn": turns[l["id"]] = ms
    elif str(l["n"]).startswith("turn-"):
        row, k = more.setdefault(l["id"], []), int(l["n"][5:]) - 2
        while len(row) <= k: row.append(None)
        row[k] = ms
    else:
        row = done.setdefault(l["id"], [])
        while len(row) < l["n"]: row.append(None)
        row[l["n"] - 1] = ms
    print("%-12s %5d ms  %s" % (name, ms, str(l["text"])[:70]))

key = lambda k: [int(p) for p in k.split("-")]
body = json.dumps({"voice": args.voice, "speed": args.speed, "lines": {k: done[k] for k in sorted(done, key=key)}, "turns": {k: turns[k] for k in sorted(turns, key=key)}, "more": {k: more[k] for k in sorted(more, key=key)}, "tags": tags}, indent=2)
body = re.sub(r"\[\s+([^\]]+?)\s+\]", lambda m: "[" + re.sub(r"\s+", " ", m.group(1)) + "]", body)
with open(manifest_path, "w") as f:
    f.write("/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)\n"
            " * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the\n"
            " * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);\n"
            " * tags: the tags spoken before a turn's prompt (tag-your-turn.mp3).\n"
            " * Written by tools/narration/render.py; don't edit by hand. */\n"
            "window.APPSYCH_ND = window.APPSYCH_ND || {};\n"
            "window.APPSYCH_ND.narration = " + body + ";\n")
print("Wrote", os.path.relpath(manifest_path))
