/* Lesson player — plays a list of slides one at a time, narrated, with Your-turn steps:
 * window.APPSYCH_LESSON
 *
 * It knows nothing about normal distributions, so a sister lesson (Skewed Distributions) can copy
 * player.js and player.css unchanged and supply its own slides and stage.
 *
 * APPSYCH_LESSON.create({
 *   key        storage key for progress, e.g. "normal-distributions.progress" (APPSYCH_UI.store)
 *   chapters   ["The board", …]                       chapter n is chapters[n - 1]
 *   slides     [{ id, chapter, title,
 *                 lead: 3000,                          optional lead-in, ms: the stage is set, then
 *                                                      rests this long before the first line
 *                 lines: ["A sentence of narration.", { t: "…", ms: 4000, wait: true, pause: 800 }, …],
 *                 note: "<b>html</b>",                 optional box under the narration
 *                 turn: { prompt, choices: [{ t, ok, fb }] }      a multiple-choice Your turn, or
 *                 turn: { prompt, custom: true, tag,               one the stage builds (tag
 *                         more: ["Now tap the median.", …],          replaces the words "Your turn";
 *                         intro: "Look at the two charts.",          more: the prompts that follow,
 *                         done: "…" or ["…", "…"] } }]               shown with api.prompt(2), (3) …)
 *              intro: what the voice says before the prompt, in the tag's place (never shown; a
 *              turn without one goes straight to its prompt). done: the turn's conclusions in
 *              fixed words, shown and spoken by api.done(n) (1 is done or done[0]); a choices
 *              turn's conclusion is its right choice's fb (the voice says its fbSay if it has one).
 *   stage      { enter(slide, moving) → changing, cue(slide, i), tick(dt) → busy, leave(slide),
 *                turn(slide, body, api) → { auto() }, getData(), setData(d) }
 *              enter's `moving` is true while the lesson's clock is running; a stage that takes
 *              time to change from the last slide's picture (and only then) returns true
 *   card, bar, start      elements: the side card, the control bar, and the start cover over the
 *                         stage: its [data-start] button starts the lesson. When there is audio
 *                         the player adds a note under the button that the lesson is narrated.
 *   panel      optional element (the stage's panel): a click on it goes to the next slide while
 *              the lesson is waiting at a slide's end
 *   audio      optional narration: { base: "assets/narration/", lines: { "1-1": [4935, null, …] } }:
 *              for each slide, each line's recording length in ms (null: none). Line n of slide
 *              1-1 is <base>1-1-<n>.mp3, n from 1. turns: { "1-2": 2900 } lists the slides whose
 *              Your turn has a recording (<base>1-2-turn.mp3: the prompt), spoken as the turn
 *              appears, after its intro's recording when intros has one (intros: { "1-2": 1500 },
 *              <base>1-2-intro.mp3; recorded alone so its pitch falls, see tools/narration/lines.js)
 *              and a LINE_GAP; nothing waits for them. more: { "3-2": [1500, 1200] } lists the
 *              recordings of turn.more's prompts (<base>3-2-turn-2.mp3, -turn-3.mp3 …), each
 *              spoken when the stage shows that prompt. dones: { "1-5": [6000, 6500] } lists the
 *              recordings of the conclusions (<base>1-5-done.mp3, -done-2.mp3), spoken by
 *              api.done(n). questions: { "5-1": [["Which …?", 3000], …] } and feedback: { "3-4":
 *              [["Class A's scores …", 5000], …] } list recordings by the text the card shows
 *              (<base>5-1-q1.mp3 …, <base>3-4-fb-1.mp3 …): a question is spoken when api.prompt
 *              shows its text, feedback when api.say or api.done shows its text, or a text that
 *              starts with it (the quick check's last feedback adds the score, which stays text).
 *              openers: { right: [["Good job.", 900], …], wrong: […] } (<base>opener-right.mp3,
 *              opener-right-2.mp3 …): one is said before recorded feedback, then a LINE_GAP. See
 *              "Spoken feedback" below.
 *   dev        true adds a jump menu and "Complete this Your turn" under the card
 * })  →  { go(i), play(), pause(), setActive(bool), setPace(x), restart(), index(), count(),
 *          advance(ms), indexOf(id), wake(), state() }
 *
 * How a slide plays: enter(slide) sets the stage; a slide with a lead-in, or one whose stage is
 * still changing over (enter returned true), then waits until the stage is idle and for its lead
 * (new information gets time alone before the voice starts, and the words never start over a
 * picture that is still changing). Each
 * line shows for its time (worked out from its length unless it gives ms) and cue(slide, i) runs
 * as line i appears; a line with wait: true also waits until the stage is idle, and a line's
 * pause is added to the gap after it (after its recording, or after its worked-out time; counted
 * once the stage is idle when the line has wait). After the last line a slide with a turn waits
 * for the student (api.done). Then the lesson stops: nothing moves on by itself (phase "end").
 * Next takes the play button's look, and Next, Continue (after a turn), the right arrow or a
 * click on the panel goes on. Next, Back and Replay always work.
 *
 * The sound dialog: the first play (the start cover, the play button or Space) when there is
 * audio goes through APPSYCH_UI.sound.ask ("This lesson is narrated"; ui.js header, SOUND): while
 * no choice is saved it asks first, and Escape there doesn't start the lesson.
 *
 * The idle nudge: the one control that moves things forward pulses gently (.ls-nudge; a steady
 * ring under reduced motion) after NUDGE ms without a click, tap or key press: at a slide's end,
 * Next (or Continue when a turn has just finished); in a turn, the control the stage names with
 * api.nudge(el) (its Drop or Count button), or api.nudge(el, { question: true }) for NUDGE_Q ms
 * when the student has something to think about first. The wait starts once the turn's recording
 * has finished (and a spoken conclusion's, at a slide's end) and the stage is idle, restarts on any
 * input, and is longer by the reading time of feedback or of a prompt that isn't spoken. A hidden or disabled control doesn't pulse. Answer
 * choices are never nudged.
 *
 * Narration audio plays only while the title bar's sound is on (APPSYCH_UI.sound, the site-wide
 * saved setting; playable() waits for the page's first click) and only for lines that have a recording. A spoken line lasts as long as its
 * recording (the audio's own "ended", then a short gap) instead of its worked-out time; the words
 * still show on the card. Pausing, a cover and leaving the mode pause the audio; the pace setting
 * is its playback speed. A recording that fails to load falls back to the worked-out time. One
 * <audio> element is reused for every line (a phone lets it play again only because the first
 * play came from a tap; when a tap leads into a lead-in, prime() plays the coming line muted for
 * a moment inside the tap, since the line itself starts later, outside it).
 *
 * One clock: the player's frame loop calls stage.tick(dt) and advances the lines, and stops while
 * paused, while APPSYCH_UI.pause reports a cover (a popover, a dialog, a hidden tab) and while
 * the lesson isn't the mode showing (setActive). advance(ms) steps the same clock by hand (tests).
 * The lead-in, the pauses and the nudge's wait run on it too, in real ms (the pace setting changes
 * only a line's own time).
 *
 * Spoken feedback: feedback with a recording is spoken after one opener: a right one for
 * api.say(text, 'good') and for a conclusion (api.done; { opener: false } leaves it out where the
 * turn had no right answer, as after a prediction), a wrong one for api.say(text, 'bad'). The
 * openers of a kind take turns, so answers in a row start differently; one whose last words start
 * the feedback is passed over for that answer ("Not quite. Look again." before "Look again: …"). A new
 * answer (api.say with a tone, api.done) cuts off whatever is being said; api.prompt(n) while
 * feedback is being said waits until it ends, so a message and the next prompt come in order.
 * Feedback without a recording (built from the student's own results) is shown, not spoken, and
 * gets no opener.
 *
 * The api a custom turn gets: api.done(n, o) finishes the turn with conclusion n (turn.done) and
 * speaks its recording; api.done(text, o) finishes it with any text (spoken if it has a
 * recording); either way feedback, then Continue. o is a tone ('good') or { tone, opener };
 * api.say(text, tone) shows feedback without finishing ("bad" marks a wrong answer);
 * api.prompt(n) shows prompt n of a multi-part turn (2 is turn.more[0]) and speaks its recording;
 * api.prompt(text) shows any text (spoken if it is a recorded question); api.choices(el, list, { onRight, onWrong })
 * builds the same choice buttons the player uses; api.nudge(el, { question }) names the turn's
 * forward control for the idle nudge (above); api.wake() resumes a paused lesson.
 *
 * Keys: Space or K plays and pauses; the arrow keys step. A focused control keeps the keys for
 * itself (K still works, except in a field or menu), but the bar's own buttons let the arrows
 * through too: after the start cover or a click on Next, focus is there.
 *
 * Saved progress: { version, slide, data }, where data is whatever stage.getData() returns
 * (results later slides reuse). Reopening carries on at the saved slide, paused, without asking;
 * a save from another version or with an unknown slide is dropped. ?chapter=N (a teacher's link)
 * wins once and is then taken out of the address, so a reload carries on from the saved slide.
 */
window.APPSYCH_LESSON = (function () {
  'use strict';
  // LINE_GAP: the wait after a line's recording ends. With the 0.05 s of quiet left at each end of
  // a recording, lines are about 0.8 s apart, enough to take a sentence in before the next.
  // TURN_GAP replaces it after a slide's last line when a Your turn follows, so the turn's intro
  // (or its prompt) stands apart from the narration (about 1.6 s).
  // NUDGE, NUDGE_Q: how long the forward control waits without input before it pulses (the
  // longer one when the student has something to think about first).
  const VERSION = 1, LINE_GAP = 700, TURN_GAP = 1500, AUDIO_WAIT = 6000, NUDGE = 5000, NUDGE_Q = 15000;
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14"/><path d="M16 5v14"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    wrong: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
  };
  // How long a text that isn't spoken takes to read (the same rule as a line's worked-out time)
  const readMs = t => t ? Math.max(1800, String(t).split(/\s+/).length * 340 + 600) : 0;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  function create(cfg) {
    const UI = window.APPSYCH_UI, slides = cfg.slides, stage = cfg.stage, card = cfg.card, bar = cfg.bar;
    const params = new URLSearchParams(location.search);
    // phase: 'lead' (a slide's lead-in), 'lines', 'turn', 'end' (waiting at the slide's end)
    let i = 0, cur = null, line = -1, tLine = 0, tLead = 0, phase = 'lines';
    let playing = false, started = false, active = true, covered = UI.pause.active(), pace = 1, raf = 0, last = 0, turnCtl = null;
    // Narration: speaking = this line has a recording that is playing (or about to)
    const aud = cfg.audio && window.Audio ? new Audio() : null, ahead = aud ? new Audio() : null;
    let speaking = false, tAfter = 0, tWait = 0, part = 1;   // part: which prompt of a Your turn shows
    let chain = [];      // recordings still to say, a LINE_GAP apart (an intro's prompt; feedback after its opener)
    let fbOn = false;    // feedback is being said: a new prompt waits for it
    const turnOf = {};   // which opener is next, by kind (they take turns)
    let blessed = false, priming = false;   // blessed: the audio element has played once (prime(), below)
    let nudge = null;    // the idle nudge: { el, wait, t, on }
    const running = () => playing && active && !covered;
    const clip = (id, n) => cfg.audio.lines[id] && cfg.audio.lines[id][n] ? cfg.audio.base + id + '-' + (n + 1) + '.mp3' : null;
    function playAudio() { const p = aud.play(); if (p && p.catch) p.catch(function () { /* still loading, or refused: step() falls back after AUDIO_WAIT */ }); }
    function stopAudio() { if (aud) aud.pause(); speaking = false; chain = []; fbOn = false; }
    // A phone lets an audio element play outside a tap only once it has played inside one. A tap
    // that leads into a lead-in plays nothing itself (the first line comes later, from the frame
    // loop), so play that line muted for a moment now.
    function prime() {
      if (!aud || blessed || speaking || !UI.sound.playable()) return;
      const src = clip(cur.id, 0);
      if (!src) return;
      priming = true; aud.muted = true; aud.src = src;
      const done = function () { if (priming) { priming = false; aud.pause(); aud.muted = false; } };
      const p = aud.play();
      if (p && p.then) p.then(done, done); else done();
    }
    // Part 1 of a Your turn is <id>-turn.mp3; part n (turn.more[n - 2]) is <id>-turn-<n>.mp3
    const turnClip = function (id, n) {
      const A = cfg.audio;
      if (!n || n === 1) return A.turns && A.turns[id] ? A.base + id + '-turn.mp3' : null;
      return A.more && A.more[id] && A.more[id][n - 2] ? A.base + id + '-turn-' + n + '.mp3' : null;
    };
    const introClip = function () { const A = cfg.audio; return A.intros && A.intros[cur.id] ? A.base + cur.id + '-intro.mp3' : null; };
    // Conclusion k (from 0) is <id>-done.mp3, then <id>-done-2.mp3 …
    const doneClip = function (k) {
      const A = cfg.audio, r = A.dones && A.dones[cur.id];
      return r && r[k] ? A.base + cur.id + '-done' + (k ? '-' + (k + 1) : '') + '.mp3' : null;
    };
    // Questions and feedback are found by the text the card shows; feedback also by a text that
    // starts with a recorded one
    const byText = function (kind, text, prefix) {
      const A = cfg.audio, row = (A[kind] && A[kind][cur.id]) || [];
      let best = -1;
      row.forEach(function (e, k) {
        if (e && e[1] && (e[0] === text || (prefix && String(text).indexOf(e[0] + ' ') === 0)) && (best < 0 || e[0].length > row[best][0].length)) best = k;
      });
      return best < 0 ? null : A.base + cur.id + (kind === 'questions' ? '-q' + (best + 1) : '-fb-' + (best + 1)) + '.mp3';
    };
    const opener = function (kind, text) {
      const r = (cfg.audio.openers && cfg.audio.openers[kind]) || [];
      const fb = String(text || '').toLowerCase();
      for (let n = 0; n < r.length; n++) {
        const k = ((turnOf[kind] || 0) + n) % r.length, e = r[k];
        if (!e || !e[1]) continue;
        const last = e[0].replace(/[.!?]+$/, '').split(/[.!?]\s+/).pop().toLowerCase();   // "look again"
        if (e[0].indexOf('.') < e[0].length - 1 && fb.indexOf(last) === 0) continue;   // would say it twice
        turnOf[kind] = k + 1;
        return cfg.audio.base + 'opener-' + kind + (k ? '-' + (k + 1) : '') + '.mp3';
      }
      return null;
    };
    // Say several recordings in order, a LINE_GAP apart. Nothing to say leaves the audio alone.
    function sayChain(list, fb) {
      list = list.filter(Boolean);
      if (!list.length) return;
      say(list[0]); chain = list.slice(1); fbOn = !!fb && speaking;
      fetchAhead(chain[0]);
    }
    // Part 1 of a turn: the intro, then (after a LINE_GAP) the prompt; part n: that prompt alone
    function sayTurn(n) {
      const p = turnClip(cur.id, n);
      if (!p) return;
      sayChain([n === 1 ? introClip() : null, p]);
      if (!chain.length) fetchAhead(turnClip(cur.id, n + 1) || doneClip(0));
    }
    // Feedback: its opener, then its recording; a new answer cuts off what is being said
    function sayFb(src, kind, text) {
      if (!aud) return;
      stopAudio();
      if (src) sayChain([kind ? opener(kind, text) : null, src], true);
    }
    // A turn's conclusions in fixed words: turn.done, or a choices turn's right answer
    function dones(t) {
      const ok = t.choices && t.choices.filter(c => c.ok)[0];
      return t.done != null ? [].concat(t.done) : ok ? [ok.fb] : [];
    }
    function fetchAhead(src) { if (src) { ahead.preload = 'auto'; ahead.src = src; } }
    function say(src) {
      stopAudio();
      if (!src || !aud || !UI.sound.playable()) return;
      speaking = true; tAfter = 0; tWait = 0;
      priming = false; aud.muted = false;
      aud.src = src; aud.playbackRate = pace;
      if (running()) playAudio();
    }
    function speak() {
      if (!aud) return;
      say(clip(cur.id, line));
      // Fetch what comes next now (the next line, this slide's Your turn, or the next slide's first
      // line), so it starts without a wait
      fetchAhead(line + 1 < cur.lines.length ? clip(cur.id, line + 1) : cur.turn && turnClip(cur.id) ? (introClip() || turnClip(cur.id)) : (slides[i + 1] ? clip(slides[i + 1].id, 0) : null));
    }
    if (aud) {
      aud.preload = 'auto';
      aud.addEventListener('error', function () { speaking = false; });
      aud.addEventListener('playing', function () { blessed = true; });
      UI.sound.onChange(function (on) {
        if (!on) { if (speaking) tLine = aud.currentTime * 1000; stopAudio(); }
        else if (phase === 'lines' && line >= 0) { tLine = 0; speak(); }
        else if (phase === 'turn') sayTurn(part);
        else if (phase === 'lead') prime();
      });
    }


    slides.forEach(function (s) {
      s.lines = (s.lines || []).map(function (l) {
        l = typeof l === 'string' ? { t: l } : l;
        if (l.ms == null) l.ms = Math.max(1800, l.t.split(/\s+/).length * 340 + 600);
        return l;
      });
    });
    const firstOf = n => slides.findIndex(s => s.chapter === n);
    const indexOf = id => slides.findIndex(s => s.id === id);

    /* ---------- Markup ---------- */
    card.innerHTML =
      '<p class="ls-kicker"></p><h2 class="ls-title"></h2>' +
      '<div class="ls-lines" aria-live="polite"></div><div class="ls-note" hidden></div>' +
      '<section class="ls-turn" aria-label="Your turn" hidden><p class="ls-tag">Your turn</p><p class="ls-prompt"></p>' +
      '<div class="ls-body"></div><p class="ls-fb" role="status" hidden></p><button class="btn ls-continue" type="button" hidden>Continue</button></section>' +
      (cfg.dev ? '<div class="ls-dev"><label>Jump to (dev) <select class="ls-jump"></select></label><button class="btn ghost ls-auto" type="button">Complete this Your turn (dev)</button></div>' : '');
    bar.innerHTML =
      '<button class="icon-btn" type="button" data-act="back" aria-label="Previous step" title="Previous step">' + ICON.back + '</button>' +
      '<button class="icon-btn ls-play" type="button" data-act="play"></button>' +
      '<button class="icon-btn" type="button" data-act="next" aria-label="Next step" title="Next step">' + ICON.next + '</button>' +
      '<button class="icon-btn" type="button" data-act="replay" aria-label="Replay this step" title="Replay this step">' + UI.icons.restart + '</button>' +
      '<div class="ls-progress" role="progressbar" aria-label="Lesson progress" aria-valuemin="1" aria-valuemax="' + slides.length + '"><i></i>' +
      cfg.chapters.map((c, n) => n ? '<b style="left:' + (firstOf(n + 1) / slides.length * 100).toFixed(2) + '%"></b>' : '').join('') + '</div>' +
      '<span class="ls-count"></span><button class="btn ghost ls-menu" type="button" data-act="menu">Chapters</button>';
    const q = (root, sel) => root.querySelector(sel);
    const el = {
      kicker: q(card, '.ls-kicker'), title: q(card, '.ls-title'), lines: q(card, '.ls-lines'), note: q(card, '.ls-note'),
      turn: q(card, '.ls-turn'), prompt: q(card, '.ls-prompt'), body: q(card, '.ls-body'), fb: q(card, '.ls-fb'), cont: q(card, '.ls-continue'),
      play: q(bar, '.ls-play'), next: q(bar, '[data-act=next]'), fill: q(bar, '.ls-progress i'), prog: q(bar, '.ls-progress'), count: q(bar, '.ls-count')
    };
    // The chapter list: a modal, so it pauses the lesson and can't open off the bottom of the page
    const menu = document.createElement('dialog');
    menu.className = 'modal'; menu.id = 'lsMenu'; menu.setAttribute('aria-labelledby', 'lsMenuTitle');
    menu.innerHTML = '<div class="modal-head"><h2 id="lsMenuTitle">Chapters</h2><button class="icon-btn" type="button" data-ui="close" aria-label="Close">' + UI.icons.close + '</button></div>' +
      '<div class="modal-body">' + cfg.chapters.map(function (c, n) {
        return '<h3 class="ls-ch">' + (n + 1) + '. ' + esc(c) + '</h3><div class="ls-steps">' + slides.map((s, k) => s.chapter === n + 1 ? '<button class="ls-step" type="button" data-go="' + k + '">' + esc(s.title) + '</button>' : '').join('') + '</div>';
      }).join('') + '<div class="row modal-actions ls-menu-end"><button class="btn ghost" type="button" data-restart>Start over</button></div></div>';
    document.body.appendChild(menu);
    let menuGo = null;
    menu.addEventListener('click', function (e) {
      const b = e.target.closest('[data-go],[data-restart]');
      if (!b) return;
      menuGo = b.hasAttribute('data-restart') ? 'restart' : +b.getAttribute('data-go');
      UI.closeModal('lsMenu');
    });

    /* ---------- Showing a slide ---------- */
    function renderSlide() {
      el.kicker.textContent = 'Chapter ' + cur.chapter + ' of ' + cfg.chapters.length + ' · ' + cfg.chapters[cur.chapter - 1];
      el.title.textContent = cur.title;
      el.lines.innerHTML = '';
      el.note.hidden = true; el.note.innerHTML = cur.note || '';
      el.turn.hidden = true; el.body.innerHTML = ''; el.fb.hidden = true; el.fb.textContent = ''; el.fb.className = 'ls-fb'; el.cont.hidden = true;
      el.fill.style.width = ((i + 1) / slides.length * 100).toFixed(2) + '%';
      el.prog.setAttribute('aria-valuenow', i + 1);
      el.prog.setAttribute('aria-valuetext', 'Step ' + (i + 1) + ' of ' + slides.length + ': ' + cur.title);
      el.count.textContent = (i + 1) + ' / ' + slides.length;
      q(bar, '[data-act=back]').disabled = i === 0;
      q(bar, '[data-act=next]').disabled = i === slides.length - 1;
      if (cfg.dev) q(card, '.ls-jump').value = String(i);
    }
    function showLine() {
      Array.prototype.forEach.call(el.lines.children, p => p.classList.remove('now'));
      const p = document.createElement('p');
      p.className = 'ls-line now'; p.textContent = cur.lines[line].t;
      el.lines.appendChild(p);
    }
    function nextLine() {
      phase = 'lines'; line++; tLine = 0; tAfter = 0;
      if (line < cur.lines.length) { showLine(); stage.cue(cur, line); speak(); return; }
      stopAudio();
      Array.prototype.forEach.call(el.lines.children, p => p.classList.remove('now'));
      if (cur.note) el.note.hidden = false;
      if (cur.turn) { phase = 'turn'; showTurn(); }
      else { atEnd(); if (i < slides.length - 1) UI.announce('End of this step. Select Next to go on.'); }
    }
    // The slide's end: the lesson waits here. Next takes the play button's look, the panel goes
    // on when clicked, and the forward control (Continue after a turn, else Next) is nudged.
    function atEnd() {
      phase = 'end';
      const more = i < slides.length - 1;
      endUI(more);
      if (more) setNudge(el.cont.hidden ? el.next : el.cont, NUDGE); else setNudge(null);
    }
    function endUI(on) {
      bar.classList.toggle('ls-end', on);
      if (cfg.panel) cfg.panel.classList.toggle('ls-go', on);
    }

    /* ---------- The idle nudge ---------- */
    function showNudge(on) { if (nudge && nudge.on !== on) { nudge.on = on; nudge.el.classList.toggle('ls-nudge', on); } }
    function setNudge(elm, wait) { showNudge(false); nudge = elm ? { el: elm, wait: wait, t: 0, on: false } : null; }
    // Something new to read (feedback, an unspoken prompt): the wait starts after its reading time
    function quiet(ms) { if (nudge) { nudge.t = Math.min(nudge.t, -ms); showNudge(false); } }
    function tickNudge(dt, busy) {
      if (!nudge) return;
      const e = nudge.el;
      if (speaking || chain.length || busy) return;
      // Not ready (a Drop button while its beads fall): reading time still runs out, the wait doesn't start
      if (e.disabled || e.hidden || !e.isConnected) { nudge.t = Math.min(nudge.t + dt, 0); showNudge(false); return; }
      nudge.t += dt;
      showNudge(nudge.t >= nudge.wait);
    }
    ['pointerdown', 'keydown'].forEach(function (t) {
      document.addEventListener(t, function () { if (nudge) { nudge.t = Math.min(nudge.t, 0); showNudge(false); } }, true);
    });

    /* ---------- Your turn ---------- */
    // The feedback line under a turn; the nudge waits its reading time (spoken feedback resets that)
    function show(text, tone) {
      el.fb.hidden = !text; el.fb.textContent = text || '';
      el.fb.className = 'ls-fb' + (tone ? ' ' + tone : '');
      quiet(readMs(text));
    }
    const api = {
      done: function (x, o) {
        o = typeof o === 'string' ? { tone: o } : (o || {});
        const k = typeof x === 'number' ? x - 1 : -1, text = k < 0 ? x : dones(cur.turn)[k];
        el.cont.hidden = i === slides.length - 1;
        atEnd();
        show(text, o.tone || 'good');
        sayFb(k < 0 ? byText('feedback', text, true) : doneClip(k), o.opener === false ? null : 'right', text);
        // A spoken conclusion: the nudge waits for its end instead of its reading time
        if (speaking && nudge) nudge.t = 0;
        if (!el.cont.hidden && (!document.activeElement || document.activeElement === document.body || document.activeElement.disabled)) el.cont.focus({ preventScroll: true });
      },
      // A tone marks an answer: its feedback is spoken (after its opener) when it has a recording
      say: function (text, tone) {
        show(text, tone);
        if (tone === 'good' || tone === 'bad') {
          sayFb(text ? byText('feedback', text, true) : null, tone === 'good' ? 'right' : 'wrong', text);
          if (speaking && nudge) nudge.t = 0;
        }
      },
      prompt: function (x) {
        if (typeof x !== 'number') {
          el.prompt.textContent = x;
          const q = aud && x ? byText('questions', x) : null;
          if (q) { stopAudio(); say(q); }
          return;
        }
        const m = (cur.turn.more || [])[x - 2] || '';
        part = x; el.prompt.textContent = typeof m === 'string' ? m : m.t;
        if (aud) {
          // After feedback that is still being said (3-2: "Mode: 2 appears twice…", then the next prompt)
          if (fbOn && speaking) { const p = turnClip(cur.id, x); if (p) chain.push(p); }
          else sayTurn(x);
        }
        if (!speaking) quiet(readMs(el.prompt.textContent));
      },
      nudge: function (elm, o) { if (phase === 'turn') setNudge(elm, o && o.question ? NUDGE_Q : NUDGE); },
      wake: function () { if (!playing) play(); },
      // Choice buttons: a wrong one is crossed out with its feedback and the student tries again;
      // the right one is ticked and the rest are locked. Marks are icons plus words, not color alone.
      choices: function (root, list, o) {
        const box = document.createElement('div');
        box.className = 'ls-choices'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Answer choices');
        list.forEach(function (c) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'ls-choice';
          b.innerHTML = '<span class="ls-mark" aria-hidden="true"></span><span>' + esc(c.t) + '</span>';
          b.addEventListener('click', function () {
            if (b.getAttribute('aria-disabled') === 'true') return;
            b.setAttribute('aria-disabled', 'true');
            if (c.ok) {
              b.classList.add('right'); q(b, '.ls-mark').innerHTML = ICON.right;
              b.setAttribute('aria-label', c.t + ' (correct)');
              Array.prototype.forEach.call(box.children, x => x.setAttribute('aria-disabled', 'true'));
              if (o && o.onRight) o.onRight(c); else api.done(c.fb);
            } else {
              b.classList.add('wrong'); q(b, '.ls-mark').innerHTML = ICON.wrong;
              b.setAttribute('aria-label', c.t + ' (not correct)');
              if (o && o.onWrong) o.onWrong(c);
              api.say(c.fb || 'Not quite. Try again.', 'bad');
            }
          });
          if (c.ok) b.setAttribute('data-ok', '');
          box.appendChild(b);
        });
        root.appendChild(box);
        return box;
      }
    };
    function showTurn() {
      const t = cur.turn;
      el.turn.hidden = false; el.prompt.textContent = t.prompt || ''; part = 1;
      q(card, '.ls-tag').textContent = t.tag || 'Your turn';
      turnCtl = null;
      if (t.choices) {
        api.choices(el.body, t.choices, { onRight: function () { api.done(1); } });
        turnCtl = { auto: function () { const b = q(el.body, '[data-ok]'); if (b) b.click(); } };
      } else turnCtl = stage.turn(cur, el.body, api) || null;
      if (aud) sayTurn(1);
      if (!speaking) quiet(readMs(t.prompt));
    }
    el.turn.addEventListener('click', function () { api.wake(); }, true);
    el.cont.addEventListener('click', function () { go(i + 1); });

    /* ---------- Moving and playing ---------- */
    function go(k) {
      k = Math.max(0, Math.min(slides.length - 1, k));
      if (cur) stage.leave(cur);
      stopAudio();
      i = k; cur = slides[i]; line = -1; phase = 'lines'; turnCtl = null;
      setNudge(null); endUI(false);
      renderSlide();
      const changing = stage.enter(cur, running());
      if (cur.lead || changing) { phase = 'lead'; tLead = 0; prime(); } else nextLine();
      stage.tick(0);
      save();
      UI.announce(cur.title);
      kick();
    }
    function playUI() {
      el.play.innerHTML = playing ? ICON.pause : ICON.play;
      el.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      el.play.title = playing ? 'Pause' : 'Play';
      el.play.classList.toggle('paused', !playing);
      if (cfg.start) cfg.start.hidden = started;
    }
    function play() {
      if (!started && aud) {
        UI.sound.ask({
          title: 'This lesson is narrated',
          // Inside the tap (see prime): the first line's recording starts here, or is primed
          onChoose: function (on) { if (on) { if (speaking) playAudio(); else prime(); } },
          onAnswer: function (on) { if (on !== null) begin(); }
        });
        return;
      }
      begin();
    }
    function begin() {
      const a = document.activeElement, first = !started && (!a || a === document.body || (cfg.start && cfg.start.contains(a)));
      playing = true; started = true; playUI();
      if (first) el.play.focus({ preventScroll: true });   // the start cover has gone
      // A line entered before sound could play (the page opened with sound on, before its first
      // click) starts again, spoken
      if (aud && !speaking && phase === 'lines' && line >= 0 && clip(cur.id, line) && UI.sound.playable()) { tLine = 0; speak(); }
      if (phase === 'lead') prime();
      kick();
    }
    function pause() { playing = false; playUI(); if (aud) aud.pause(); }
    function step(dt) {
      const busy = stage.tick(dt);
      if (phase === 'lead') {
        // The stage has been set: once it's idle, it rests for the slide's lead before line 1
        if (!busy) { tLead += dt; if (tLead >= (cur.lead || 0)) nextLine(); }
      } else if (phase === 'lines') {
        const L = cur.lines[line], held = L.wait && busy;
        if (speaking) {
          // The recording sets the pace: wait for its end, then a short gap (plus the line's pause)
          const gap = (line === cur.lines.length - 1 && cur.turn ? TURN_GAP : LINE_GAP) + (L.pause || 0);
          if (aud.ended) { if (!held) { tAfter += dt; if (tAfter >= gap) nextLine(); } }
          else if (aud.currentTime === 0) { tWait += dt; if (tWait > AUDIO_WAIT) { stopAudio(); tLine = 0; } }
        } else {
          tLine += dt * pace;
          if (tLine >= L.ms && !held) { tAfter += dt; if (tAfter >= (L.pause || 0)) nextLine(); }
        }
      } else if (!speaking) { chain = []; fbOn = false; }
      else if (aud.ended) {
        // A recording in a chain has ended: a short gap, then the next. After the last, quiet.
        if (!chain.length) { speaking = false; fbOn = false; }
        else { tAfter += dt; if (tAfter >= LINE_GAP) { const rest = chain.slice(1), f = fbOn; say(chain[0]); chain = rest; fbOn = f && speaking; fetchAhead(rest[0]); } }
      } else if (aud.currentTime === 0) { tWait += dt; if (tWait > AUDIO_WAIT) stopAudio(); }
      tickNudge(dt, busy);
    }
    function frame(now) {
      raf = 0;
      const dt = Math.min(64, now - last); last = now;
      if (!playing || !active || covered) return;
      step(dt);
      raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (!running()) return;
      if (speaking && aud.paused && !aud.ended) playAudio();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    UI.pause.onChange(function (on) { covered = on; if (on && aud) aud.pause(); kick(); });

    function restart() {
      const fresh = function () { stage.setData(null); started = false; pause(); go(0); };
      if (i === 0 && !stage.getData()) { fresh(); return; }
      UI.confirm({
        title: 'Start the lesson over?', text: 'Your place in the lesson and your results so far will be cleared.',
        ok: 'Start over', cancel: 'Keep going', onAnswer: function (yes) { if (yes) fresh(); }
      });
    }
    bar.addEventListener('click', function (e) {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      const a = b.getAttribute('data-act');
      if (a === 'play') { if (playing) pause(); else play(); }
      else if (a === 'back') go(i - 1);
      else if (a === 'next') go(i + 1);
      else if (a === 'replay') go(i);
      else if (a === 'menu') {
        Array.prototype.forEach.call(menu.querySelectorAll('[data-go]'), x => { if (+x.getAttribute('data-go') === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
        menuGo = null;
        UI.openModal('lsMenu', { backdropClose: true, onClose: function () { if (menuGo === 'restart') restart(); else if (menuGo != null) go(menuGo); } });
      }
    });
    if (cfg.start) {
      if (aud) {
        const n = document.createElement('p');
        n.className = 'ls-start-note'; n.innerHTML = ICON.sound + '<span>This lesson is narrated.</span>';
        cfg.start.appendChild(n);
      }
      cfg.start.addEventListener('click', function (e) { if (e.target.closest('[data-start]')) play(); });
    }
    // A click on the stage's panel goes on, only while the lesson waits at a slide's end (several
    // Your turns use the stage) and never from one of its controls
    if (cfg.panel) cfg.panel.addEventListener('click', function (e) {
      if (phase !== 'end' || !started || i >= slides.length - 1) return;
      const c = e.target.closest('button, a, input, select, [role=slider], [tabindex]');
      if (c && cfg.panel.contains(c)) return;   // (the page's <main> has a tabindex too)
      go(i + 1);
    });
    // Space or K plays and pauses, the arrow keys step, unless a control has the keys
    document.addEventListener('keydown', function (e) {
      if (!active || covered || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target, tag = t && t.tagName;
      if (t && t !== document.body && (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(tag) || (t.getAttribute && (t.getAttribute('role') === 'slider' || t.isContentEditable)))) {
        // A field or menu keeps every key; any other control keeps all but K, except that the
        // bar's own buttons (where focus sits after starting) also let the arrows through
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(tag)) return;
        if (e.key !== 'k' && e.key !== 'K' && !((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && bar.contains(t))) return;
      }
      if (e.key === ' ' || e.key === 'k' || e.key === 'K') { e.preventDefault(); if (playing) pause(); else play(); }
      else if (e.key === 'ArrowRight' && i < slides.length - 1) go(i + 1);
      else if (e.key === 'ArrowLeft' && i > 0) go(i - 1);
    });

    /* ---------- Saved progress ---------- */
    function save() { UI.store.set(cfg.key, { version: VERSION, slide: cur.id, data: stage.getData() }); }
    function load() {
      const s = UI.store.get(cfg.key, null);
      if (!s || s.version !== VERSION || indexOf(s.slide) < 0) { if (s) UI.store.remove(cfg.key); return 0; }
      stage.setData(s.data || null);
      return indexOf(s.slide);
    }

    if (cfg.dev) {
      const sel = q(card, '.ls-jump');
      sel.innerHTML = slides.map((s, k) => '<option value="' + k + '">' + esc(s.id + ' ' + s.title) + '</option>').join('');
      sel.addEventListener('change', function () { go(+sel.value); });
      q(card, '.ls-auto').addEventListener('click', function () { if (phase === 'turn' && turnCtl && turnCtl.auto) turnCtl.auto(); });
    }

    let startAt = load();
    const ch = parseInt(params.get('chapter'), 10);
    if (ch >= 1 && ch <= cfg.chapters.length) {
      startAt = firstOf(ch);
      try { const u = new URL(location.href); u.searchParams.delete('chapter'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* file:// may refuse */ }
    }
    if (cfg.start) q(cfg.start, '.ls-start-text').textContent = startAt > 0 ? 'Continue the lesson' : 'Start the lesson';
    playUI();
    go(startAt);

    return {
      go: go, play: play, pause: pause, restart: restart, indexOf: indexOf, wake: api.wake, save: save,
      index: () => i, count: () => slides.length,
      setPace: function (x) { pace = x; if (aud) aud.playbackRate = x; },
      setActive: function (on) { active = on; if (on) { stage.tick(0); kick(); } else if (aud) aud.pause(); },
      advance: function (ms) { for (let t = 0; t < ms; t += 50) step(Math.min(50, ms - t)); },
      auto: function () { if (phase === 'turn' && turnCtl && turnCtl.auto) turnCtl.auto(); },
      state: () => ({ slide: cur.id, line: line, phase: phase, playing: playing, started: started, covered: covered, speaking: speaking,
        openers: Object.assign({}, turnOf),   // which opener of each kind is next (tests)
        nudge: nudge ? { on: nudge.on, t: Math.round(nudge.t), wait: nudge.wait, el: nudge.el.className } : null,
        audio: aud ? { src: aud.src.split('/').pop(), time: aud.currentTime, paused: aud.paused, ended: aud.ended, rate: aud.playbackRate } : null })
    };
  }
  return { create: create };
})();
