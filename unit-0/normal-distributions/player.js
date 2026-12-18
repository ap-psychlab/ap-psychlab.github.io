/* Lesson player — plays a list of slides like a video with Your-turn steps: window.APPSYCH_LESSON
 *
 * It knows nothing about normal distributions, so a sister lesson (Skewed Distributions) can copy
 * player.js and player.css unchanged and supply its own slides and stage.
 *
 * APPSYCH_LESSON.create({
 *   key        storage key for progress, e.g. "normal-distributions.progress" (APPSYCH_UI.store)
 *   chapters   ["The board", …]                       chapter n is chapters[n - 1]
 *   slides     [{ id, chapter, title,
 *                 lines: ["A sentence of narration.", { t: "…", ms: 4000, wait: true }, …],
 *                 note: "<b>html</b>",                 optional box under the narration
 *                 turn: { prompt, choices: [{ t, ok, fb }] }      a multiple-choice Your turn, or
 *                 turn: { prompt, custom: true, tag,               one the stage builds (tag
 *                         more: ["Now tap the median.", …] } }]      replaces the words "Your turn";
 *                                                                  more: the prompts that follow,
 *                                                                  shown with api.prompt(2), (3) …)
 *   stage      { enter(slide), cue(slide, i), tick(dt) → busy, leave(slide),
 *                turn(slide, body, api) → { auto() }, getData(), setData(d) }
 *   card, bar, start      elements: the side card, the control bar, and the start cover over the
 *                         stage: its [data-start="quiet"] button starts the lesson, and its
 *                         [data-start="sound"] button (shown only when there is audio) turns the
 *                         title bar's sound on first
 *   audio      optional narration: { base: "assets/narration/", lines: { "1-1": [4935, null, …] } }:
 *              for each slide, each line's recording length in ms (null: none). Line n of slide
 *              1-1 is <base>1-1-<n>.mp3, n from 1. turns: { "1-2": 2900 } lists the slides whose
 *              Your turn has a recording (<base>1-2-turn.mp3: the prompt), spoken as the turn
 *              appears, after its tag's recording when tags has one (tags: { "your-turn": 700 },
 *              <base>tag-your-turn.mp3; the tag is recorded alone so its pitch falls; see
 *              tools/narration/lines.js) and a LINE_GAP; nothing waits for them. more: { "3-2": [1500, 1200] } lists the
 *              recordings of turn.more's prompts (<base>3-2-turn-2.mp3, -turn-3.mp3 …), each
 *              spoken when the stage shows that prompt.
 *   dev        true adds a jump menu and "Complete this Your turn" under the card
 * })  →  { go(i), play(), pause(), setActive(bool), setPace(x), restart(), index(), count(),
 *          advance(ms), indexOf(id), wake(), state() }
 *
 * How a slide plays: enter(slide) sets the stage; each line shows for its time (worked out from
 * its length unless it gives ms) and cue(slide, i) runs as line i appears; a line with wait: true
 * also waits until the stage is idle. After the last line a slide with a turn waits for the
 * student (api.done) and then shows Continue; one without moves on by itself. Next, Back and
 * Replay always work.
 *
 * Narration audio plays only while the title bar's sound is on (APPSYCH_UI.sound, the site-wide
 * saved setting; playable() waits for the page's first click) and only for lines that have a recording. A spoken line lasts as long as its
 * recording (the audio's own "ended", then a short gap) instead of its worked-out time; the words
 * still show on the card. Pausing, a cover and leaving the mode pause the audio; the pace setting
 * is its playback speed. A recording that fails to load falls back to the worked-out time. One
 * <audio> element is reused for every line (a phone lets it play again only because the first
 * play came from a tap).
 *
 * One clock: the player's frame loop calls stage.tick(dt) and advances the lines, and stops while
 * paused, while APPSYCH_UI.pause reports a cover (a popover, a dialog, a hidden tab) and while
 * the lesson isn't the mode showing (setActive). advance(ms) steps the same clock by hand (tests).
 *
 * The api a custom turn gets: api.done(text) finishes the turn (feedback, then Continue);
 * api.say(text, tone) shows feedback without finishing ("bad" marks a wrong answer);
 * api.prompt(n) shows prompt n of a multi-part turn (2 is turn.more[0]) and speaks its recording;
 * api.prompt(text) shows any text, unspoken (the quiz's questions); api.choices(el, list, { onRight })
 * builds the same choice buttons the player uses; api.wake() resumes a paused lesson.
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
  // TURN_GAP replaces it after a slide's last line when a Your turn follows, so "Your turn" stands
  // apart from the narration (about 1.6 s).
  const VERSION = 1, END_PAUSE = 1300, LINE_GAP = 700, TURN_GAP = 1500, AUDIO_WAIT = 6000;
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14"/><path d="M16 5v14"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    wrong: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>'
  };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  function create(cfg) {
    const UI = window.APPSYCH_UI, slides = cfg.slides, stage = cfg.stage, card = cfg.card, bar = cfg.bar;
    const params = new URLSearchParams(location.search);
    let i = 0, cur = null, line = -1, tLine = 0, tEnd = 0, phase = 'lines';
    let playing = false, started = false, active = true, covered = UI.pause.active(), pace = 1, raf = 0, last = 0, turnCtl = null;
    // Narration: speaking = this line has a recording that is playing (or about to)
    const aud = cfg.audio && window.Audio ? new Audio() : null, ahead = aud ? new Audio() : null;
    let speaking = false, tAfter = 0, tWait = 0, part = 1;   // part: which prompt of a Your turn shows
    let queued = null;   // a turn's prompt recording, waiting for its tag's to finish
    const running = () => playing && active && !covered;
    const clip = (id, n) => cfg.audio.lines[id] && cfg.audio.lines[id][n] ? cfg.audio.base + id + '-' + (n + 1) + '.mp3' : null;
    function playAudio() { const p = aud.play(); if (p && p.catch) p.catch(function () { /* still loading, or refused: step() falls back after AUDIO_WAIT */ }); }
    function stopAudio() { if (aud) aud.pause(); speaking = false; queued = null; }
    // Part 1 of a Your turn is <id>-turn.mp3; part n (turn.more[n - 2]) is <id>-turn-<n>.mp3
    const turnClip = function (id, n) {
      const A = cfg.audio;
      if (!n || n === 1) return A.turns && A.turns[id] ? A.base + id + '-turn.mp3' : null;
      return A.more && A.more[id] && A.more[id][n - 2] ? A.base + id + '-turn-' + n + '.mp3' : null;
    };
    const tagSlug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const tagClip = function () {
      const s = tagSlug(cur.turn.tag || 'Your turn');
      return cfg.audio.tags && cfg.audio.tags[s] ? cfg.audio.base + 'tag-' + s + '.mp3' : null;
    };
    // Part 1 of a turn: the tag, then (after a LINE_GAP) the prompt; part n: that prompt alone
    function sayTurn(n) {
      const p = turnClip(cur.id, n), t = n === 1 && p ? tagClip() : null;
      say(t || p);
      queued = t ? p : null;   // after say(), which clears it
      fetchAhead(t ? p : turnClip(cur.id, n + 1));
    }
    function fetchAhead(src) { if (src) { ahead.preload = 'auto'; ahead.src = src; } }
    function say(src) {
      stopAudio();
      if (!src || !aud || !UI.sound.playable()) return;
      speaking = true; tAfter = 0; tWait = 0;
      aud.src = src; aud.playbackRate = pace;
      if (running()) playAudio();
    }
    function speak() {
      if (!aud) return;
      say(clip(cur.id, line));
      // Fetch what comes next now (the next line, this slide's Your turn, or the next slide's first
      // line), so it starts without a wait
      fetchAhead(line + 1 < cur.lines.length ? clip(cur.id, line + 1) : cur.turn && turnClip(cur.id) ? (tagClip() || turnClip(cur.id)) : (slides[i + 1] ? clip(slides[i + 1].id, 0) : null));
    }
    if (aud) {
      aud.preload = 'auto';
      aud.addEventListener('error', function () { speaking = false; });
      UI.sound.onChange(function (on) {
        if (!on) { if (speaking) tLine = aud.currentTime * 1000; stopAudio(); }
        else if (phase === 'lines' && line >= 0) { tLine = 0; speak(); }
        else if (phase === 'turn') sayTurn(part);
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
      play: q(bar, '.ls-play'), fill: q(bar, '.ls-progress i'), prog: q(bar, '.ls-progress'), count: q(bar, '.ls-count')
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
      line++; tLine = 0;
      if (line < cur.lines.length) { showLine(); stage.cue(cur, line); speak(); return; }
      stopAudio();
      Array.prototype.forEach.call(el.lines.children, p => p.classList.remove('now'));
      if (cur.note) el.note.hidden = false;
      if (cur.turn) { phase = 'turn'; showTurn(); }
      else if (i < slides.length - 1) { phase = 'done'; tEnd = 0; }
      else phase = 'hold';
    }

    /* ---------- Your turn ---------- */
    const api = {
      done: function (text, tone) {
        phase = 'hold';
        api.say(text, tone || 'good');
        el.cont.hidden = i === slides.length - 1;
        if (!el.cont.hidden && (!document.activeElement || document.activeElement === document.body || document.activeElement.disabled)) el.cont.focus({ preventScroll: true });
      },
      say: function (text, tone) {
        el.fb.hidden = !text; el.fb.textContent = text || '';
        el.fb.className = 'ls-fb' + (tone ? ' ' + tone : '');
      },
      prompt: function (x) {
        if (typeof x !== 'number') { el.prompt.textContent = x; return; }
        const m = (cur.turn.more || [])[x - 2] || '';
        part = x; el.prompt.textContent = typeof m === 'string' ? m : m.t;
        if (aud) sayTurn(x);
      },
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
        api.choices(el.body, t.choices);
        turnCtl = { auto: function () { const b = q(el.body, '[data-ok]'); if (b) b.click(); } };
      } else turnCtl = stage.turn(cur, el.body, api) || null;
      if (aud) sayTurn(1);
    }
    el.turn.addEventListener('click', function () { api.wake(); }, true);
    el.cont.addEventListener('click', function () { go(i + 1); });

    /* ---------- Moving and playing ---------- */
    function go(k) {
      k = Math.max(0, Math.min(slides.length - 1, k));
      if (cur) stage.leave(cur);
      stopAudio();
      i = k; cur = slides[i]; line = -1; phase = 'lines'; turnCtl = null;
      renderSlide();
      stage.enter(cur);
      nextLine();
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
      playing = true; started = true; playUI();
      // A line entered before sound could play (the page opened with sound on, before its first
      // click) starts again, spoken
      if (aud && !speaking && phase === 'lines' && line >= 0 && clip(cur.id, line) && UI.sound.playable()) { tLine = 0; speak(); }
      kick();
    }
    function pause() { playing = false; playUI(); if (aud) aud.pause(); }
    function step(dt) {
      const busy = stage.tick(dt);
      if (phase === 'lines') {
        const L = cur.lines[line];
        if (speaking) {
          // The recording sets the pace: wait for its end, then a short gap
          const gap = line === cur.lines.length - 1 && cur.turn ? TURN_GAP : LINE_GAP;
          if (aud.ended) { tAfter += dt; if (tAfter >= gap && !(L.wait && busy)) nextLine(); }
          else if (aud.currentTime === 0) { tWait += dt; if (tWait > AUDIO_WAIT) { stopAudio(); tLine = 0; } }
          return;
        }
        tLine += dt * pace;
        if (tLine >= L.ms && !(L.wait && busy)) nextLine();
      } else if (phase === 'turn' && queued) {
        // The tag has been said: a short gap, then the prompt
        if (!speaking) queued = null;
        else if (aud.ended) { tAfter += dt; if (tAfter >= LINE_GAP) { const p = queued; queued = null; say(p); } }
      } else if (phase === 'done') {
        tEnd += dt;
        if (tEnd >= END_PAUSE && !busy) go(i + 1);
      }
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
      const snd = q(cfg.start, '[data-start=sound]');
      if (snd) { snd.hidden = !aud || UI.sound.on; UI.sound.onChange(function (on) { snd.hidden = !aud || on; }); }   // sound already on: the play button is enough
      cfg.start.addEventListener('click', function (e) {
        const b = e.target.closest('[data-start]');
        if (!b) return;
        if (b.getAttribute('data-start') === 'sound') UI.sound.set(true);
        play(); el.play.focus({ preventScroll: true });
      });
    }
    // Space or K plays and pauses, the arrow keys step, unless a control has the keys
    document.addEventListener('keydown', function (e) {
      if (!active || covered || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target, tag = t && t.tagName;
      if (t && t !== document.body && (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(tag) || (t.getAttribute && (t.getAttribute('role') === 'slider' || t.isContentEditable)))) {
        if (e.key !== 'k' && e.key !== 'K') return;
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(tag)) return;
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
        audio: aud ? { src: aud.src.split('/').pop(), time: aud.currentTime, paused: aud.paused, ended: aud.ended, rate: aud.playbackRate } : null })
    };
  }
  return { create: create };
})();
