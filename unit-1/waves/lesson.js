/* Waves — the lesson: every step's words (SLIDES; this file owns them) and the scenes that
 * illustrate them. APPSYCH_WAVES.createLesson(dom, opt) returns { chapters, slides, stage, hooks,
 * resize(), setLook(id), redraw() }; script.js hands the first three to the player
 * (shared/lesson-player.js, whose header says what a lesson supplies).
 *
 * Its words: pitch goes with wavelength; "frequency" is named once, in 3-3; "color" and "brightness"; molecules "bunch up"
 * and "spread out". Nothing is said about how fast light or sound travels.
 *
 * How the lesson goes:
 * - 2-2 asks for a prediction before the wavelength changes (the color, the brightness or
 *   both?). A prediction has no opener ("Good job") before its conclusion.
 * - The two properties are always changed one at a time, by the lesson and in 1-4's tasks.
 * - The matching turns (2-5, 3-6) judge the wave after it has held still for half a second, so
 *   a slider dragged through the answer doesn't count.
 * - Tones (3-4 after its answer, 3-6's Play tone) play only when the site's sound is on and
 *   never while the voice is speaking; each has a picture that says the same thing.
 *
 * A slide names a scene (SCENES). A scene has enter(carry, old) (set the stage for the slide's
 * first moment; carry: the last slide's picture is still there, and old holds its numbers),
 * cue(i) (what happens as narration line i starts), draw(c, K) (one frame, through
 * pictures.js), and where needed tick(dt) (a wave's travel, a turn's judging) and turn(body,
 * api, t) (a custom Your turn).
 *
 * Animation: v holds a scene's numbers (a wavelength, a label's fade). tw(key, to, ms) eases one,
 * after(ms, fn) runs something later, and both run on the stage clock (tick(dt), driven by the
 * player), so pausing the lesson pauses the stage. pic holds what a picture is made of besides
 * numbers (a wave's phase, which light is being matched); a scene that carries on keeps it.
 * A wave's travel is not "busy": the player's waits (a line's wait, a step's rest) look only at
 * tweens, timers and the change-over, so a running wave never holds the words back.
 *
 * Motion (as in Normal Distributions' lesson.js): nothing pops in or vanishes; every fade uses the even curve. Between
 * slides the old picture fades out (OUT_MS), the new one is set and fades in (IN_MS), and the player holds line 1 until
 * that is done. A scene that carries on the last slide's picture says so (keeps: the scenes it can follow): then only
 * what that scene lists under back is taken back, and the picture never leaves. A slide opened while the lesson is
 * paused is set at once.
 * Under reduced motion every wave stands still (and still reshapes when a slider moves), and every
 * fade and scripted sweep is set at its end (tw() jumps; a step's cues still come one at a time).
 * Key moments (the only livelier motion): the light first reaching the eye (2-1: a ring at the
 * eye), and each match in 2-5 (two rings meeting at a check that draws in) and 3-6 (a check with a ring).
 *
 * The stage keeps one height on every slide, so the controls under it don't move.
 */
(function () {
  'use strict';
  const W = window.APPSYCH_WAVES = window.APPSYCH_WAVES || {};

  const CHAPTERS = ['A wave', 'Light', 'Sound', 'Together'];

  /* ---------- Questions and targets (they live only here, not in questions.js) ---------- */
  // 4-2: the quick check (CED skill 1.A). Questions 2 and 3 are read from a picture of two waves.
  const SAME_HEIGHT = 'Brightness depends on amplitude, and these two waves are the same height.';
  const SAME_LENGTH = 'Pitch depends on wavelength, and these two waves have the same wavelength.';
  const SAME_LOUD = 'Amplitude sets the loudness, and the loudness stayed the same.';
  const SAME_COLOR = 'Wavelength sets the color, and the color stayed the same.';
  const QUIZ = [
    { q: 'What does the bracket on this wave measure?', pic: 'ask', review: '1-2', choices: [
      { t: 'The wave’s amplitude', fb: 'Amplitude is the height of a wave. The bracket runs from one peak to the next.' },
      { t: 'The wave’s wavelength', ok: true, fb: 'Correct. The distance from one peak to the next is the wavelength.' },
      { t: 'The wave’s pitch', fb: 'Pitch is how high or low a sound is. The bracket measures a distance on the wave.' },
      { t: 'The wave’s brightness', fb: 'Brightness is something you see. The bracket measures a distance on the wave.' }] },
    { q: 'These are two light waves, and wave B has the shorter wavelength. How will the two lights compare?', pic: 'lights', review: '2-2', choices: [
      { t: 'Light B will be brighter', fb: SAME_HEIGHT },
      { t: 'Light B will be dimmer', fb: SAME_HEIGHT },
      { t: 'They will be different colors', ok: true, fb: 'Correct. The wavelength of a light wave sets its color, so the two lights are different colors.' },
      { t: 'They will look the same', fb: 'Compare the distance between the peaks. The two wavelengths are different, and wavelength sets something you see.' }] },
    { q: 'These are two sound waves with the same wavelength. How does sound B compare with sound A?', pic: 'sounds', review: '3-5', choices: [
      { t: 'Sound B is higher in pitch', fb: SAME_LENGTH },
      { t: 'Sound B is lower in pitch', fb: SAME_LENGTH },
      { t: 'Sound B is louder', ok: true, fb: 'Correct. Wave B has the higher amplitude, so it is the louder sound.' },
      { t: 'Sound B is softer', fb: 'Compare the heights of the two waves. A higher amplitude makes a louder sound.' }] },
    { q: 'A singer holds a note, then slides up to a higher note at the same loudness. What changed about the sound wave?', pic: 'sound', review: '3-3', choices: [
      { t: 'Its wavelength got shorter', ok: true, fb: 'Correct. A higher pitch means a shorter wavelength.' },
      { t: 'Its wavelength got longer', fb: 'A longer wavelength makes a lower pitch.' },
      { t: 'Its amplitude got higher', fb: SAME_LOUD },
      { t: 'Its amplitude got lower', fb: SAME_LOUD }] },
    { q: 'You turn down a dimmer switch. The lamp’s light gets less bright, but its color stays the same. What changed about the light waves?', pic: 'light', review: '2-4', choices: [
      { t: 'Their wavelength got longer', fb: SAME_COLOR },
      { t: 'Their wavelength got shorter', fb: SAME_COLOR },
      { t: 'Their amplitude got higher', fb: 'A higher amplitude makes a brighter light.' },
      { t: 'Their amplitude got lower', ok: true, fb: 'Correct. A lower amplitude makes a dimmer light.' }] }
  ];
  // 2-5: the three lights to match (within NM_TOL nanometers and AMP_TOL of the amplitude)
  const LIGHTS = [{ nm: 655, amp: .3 }, { nm: 470, amp: .96 }, { nm: 535, amp: .6 }], NM_TOL = 16, AMP_TOL = .1;
  // 3-6: the two sounds to make, by the words on the stage's readouts
  const SOUNDS = [{ pitch: 'low', loud: 'loud' }, { pitch: 'high', loud: 'soft' }];
  // 3-4: the two waves (wl: 0 short to 1 long)
  const PAIR = [{ wl: .8, amp: .7 }, { wl: .22, amp: .7 }];

  /* ---------- The slides ---------- */
  // How a slide is written (lead, pause, wait, a turn's intro, done, fb, options, questions):
  // lesson-player.js's header. Every text the voice reads is here. Text built from the
  // student's own settings ("Your light:
  // dim red", "You predicted …", the score) stays in the scene, unspoken.
  // Pauses: a line's pause gives what its cue put on the stage a moment alone before the next line.
  const SLIDES = [
    { id: '1-1', chapter: 1, title: 'Light and sound are waves', scene: 'intro', lead: 600, lines: [
      { t: 'Light travels to your eyes as a wave.', wait: true, pause: 300 },          // the light wave slides out to the eye
      { t: 'Sound also travels to your ears as a wave.', wait: true, pause: 300 },     // the sound spreads to the ear
      'Every wave has two properties that shape what you see and hear.'] },
    { id: '1-2', chapter: 1, title: 'Wavelength', scene: 'peaks', lines: [
      { t: 'Here is one wave, standing still. Its highest points are called peaks.', pause: 300 },
      { t: 'The distance from one peak to the next is the wavelength.', pause: 400 }],
      note: '<b>Wavelength:</b> the distance from one peak of a wave to the next' },
    { id: '1-3', chapter: 1, title: 'Amplitude', scene: 'height', lines: [
      { t: 'The height of a wave is called its amplitude.', pause: 400 },
      'It is measured from the middle of the wave, the dashed line, up to a peak.'],
      note: '<b>Amplitude:</b> the height of a wave' },
    { id: '1-4', chapter: 1, title: 'Change the wave', scene: 'shape', lines: [
      'Now change the wave yourself.'],
      turn: { prompt: 'Drag the Wavelength slider to make the wavelength shorter.', more: ['Now drag the Amplitude slider to make the amplitude higher.'], custom: true,
        fb: { wl: 'The peaks are closer together, so the wavelength is shorter. The height of the wave did not change.' },
        done: 'The wave is taller, so its amplitude is higher. Wavelength and amplitude are two separate properties of a wave.' } },

    { id: '2-1', chapter: 2, title: 'Light reaches the eye', scene: 'arrive', lines: [
      { t: 'Watch this light wave travel to an eye.', wait: true, pause: 500 },          // it slides out; the iris lights
      'When the wave arrives, the eye sees the light.',
      'What the eye sees depends on the wave’s wavelength and its amplitude.'] },
    { id: '2-2', chapter: 2, title: 'What does wavelength change?', scene: 'color', lines: [
      'The wavelength of this light wave is about to get shorter.'],
      turn: { prompt: 'What will change about the light the eye sees?', custom: true,
        done: 'The color changed, and the brightness stayed the same. The wavelength of a light wave sets its color. Long wavelengths look red, and short wavelengths look blue or violet.' } },
    { id: '2-3', chapter: 2, title: 'Three kinds of cones', scene: 'cones', lines: [
      { t: 'Your eye detects color with cells called cones.', pause: 400 },
      { t: 'There are three kinds of cones. One kind responds best to short wavelengths, one to medium wavelengths, and one to long wavelengths.', wait: true }],
      note: '<b>Cones:</b> cells in the eye that detect color. The three kinds respond best to short, medium or long wavelengths.' },
    { id: '2-4', chapter: 2, title: 'Amplitude sets the brightness', scene: 'bright', lines: [
      { t: 'Now watch the eye as the amplitude of the wave gets lower.', wait: true, pause: 400 },
      { t: 'The light looks dimmer. As the amplitude gets higher again, the light looks brighter.', wait: true, pause: 300 },
      'The amplitude of a light wave sets its brightness.'],
      note: '<b>Light:</b> wavelength sets the color, and amplitude sets the brightness.' },
    { id: '2-5', chapter: 2, title: 'Match the light', scene: 'match', lines: [
      'Now make some light of your own.'],
      turn: { prompt: 'Change the wavelength and the amplitude until your light matches the light on the left.', more: ['Now match this light.', 'Match one more light.'], custom: true,
        fb: { a: 'A long wavelength with a low amplitude makes a dim red light.', b: 'A short wavelength with a high amplitude makes a bright blue light.' },
        done: 'A medium wavelength with a medium amplitude makes a green light of medium brightness. You matched all three lights.' } },

    { id: '3-1', chapter: 3, title: 'Sound is moving air', scene: 'air', lines: [
      { t: 'Sound is a wave too, but it is a wave of moving air.', wait: true, pause: 400 },   // the first sound spreads to the ear
      'A speaker pushes on the air around it. The air molecules bunch up, then spread out, again and again.',
      'The bunches travel through the air to your ear.'] },
    { id: '3-2', chapter: 3, title: 'The same wave shape', scene: 'graph', lines: [
      { t: 'This graph shows how tightly the molecules are bunched at each point.', wait: true, pause: 400 },
      'The graph rises where the molecules bunch up, and it falls where they spread out.',
      'It has the same shape as the wave you measured earlier.'] },
    { id: '3-3', chapter: 3, title: 'Wavelength sets the pitch', scene: 'pitch', lines: [
      { t: 'The wave is stopped here, so it can be measured.', wait: true, pause: 300 },
      { t: 'Its wavelength is the distance from one peak to the next.', pause: 400 },
      'The wavelength of a sound wave sets its pitch, which is how high or low the sound is.',
      { t: 'A short wavelength makes a high pitch. A long wavelength makes a low pitch.', wait: true, pause: 300 },
      'When the wavelength is shorter, the bunches also reach your ear more often. How often they arrive is called the wave’s frequency, so a high pitch has a high frequency.'],
      note: '<b>Pitch:</b> how high or low a sound is. A short wavelength (a high frequency) makes a high pitch, and a long wavelength (a low frequency) makes a low pitch.' },
    { id: '3-4', chapter: 3, title: 'Which has the higher pitch?', scene: 'pair', lines: [
      'Here are two sound waves.'],
      turn: { prompt: 'Which wave has the higher pitch?', custom: true, options: [
        { t: 'Wave A', fb: 'Compare the distance between the peaks. The wave with the higher pitch has the shorter wavelength.' },
        { t: 'Wave B', ok: true, fb: 'Correct. Wave B has the shorter wavelength, so it has the higher pitch.' }] } },
    { id: '3-5', chapter: 3, title: 'Amplitude sets the loudness', scene: 'loud', lines: [
      { t: 'The height of the graph is the amplitude of the sound wave.', wait: true, pause: 400 },
      { t: 'When the amplitude is higher, the molecules bunch more tightly, and the sound is louder.', wait: true, pause: 300 },
      { t: 'When the amplitude is lower, the sound is softer.', wait: true, pause: 300 },
      'The amplitude of a sound wave sets its loudness.'],
      note: '<b>Loudness:</b> how loud or soft a sound is. A higher amplitude makes a louder sound.' },
    { id: '3-6', chapter: 3, title: 'Make the sound', scene: 'make', lines: [
      'This time, you control the sound.'],
      turn: { prompt: 'Change the wave to make a loud sound with a low pitch.', more: ['Now make a soft sound with a high pitch.'], custom: true,
        fb: { a: 'A long wavelength makes the pitch low, and a high amplitude makes the sound loud.' },
        done: 'A short wavelength makes the pitch high, and a low amplitude makes the sound soft.' } },

    { id: '4-1', chapter: 4, title: 'Two properties, two senses', scene: 'table', lines: [
      'Light and sound are different kinds of waves, but the same two properties matter for both.',
      { t: 'Wavelength sets the color of light and the pitch of sound.', wait: true, pause: 400 },
      { t: 'Amplitude sets the brightness of light and the loudness of sound.', wait: true, pause: 400 }] },
    { id: '4-2', chapter: 4, title: 'Quick check', scene: 'quiz', lines: [
      'Check what you’ve learned with five questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '4-3', chapter: 4, title: 'Wrap-up', scene: 'wrap', lines: [
      'Light and sound both reach you as waves.',
      'A wave’s wavelength is the distance from one peak to the next. It sets the color of light and the pitch of sound.',
      'A wave’s amplitude is its height. It sets the brightness of light and the loudness of sound.'],
      turn: { intro: 'What next.', prompt: 'Change a light wave and a sound wave yourself in Explore, or go through the lesson again.', tag: 'What next?', custom: true } }
  ];
  // The slides, with the words to speak
  W.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), taking turns: the same ones as Normal Distributions
  W.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };

  W.createLesson = function (dom, opt) {
    const UI = window.APPSYCH_UI, clamp = W.clamp, ease = W.ease;
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const instant = () => reduced.matches;
    const lag = ms => instant() ? 0 : ms;       // a wait for a move that, under reduced motion, has already happened
    const S = W.createStage({ canvas: dom.canvas, wrap: dom.wrap, layouts: W.LAYOUTS, narrowBelow: 560, maxHeight: opt.maxHeight });
    let v = {}, tweens = {}, timers = [], time = 0, scene = null, slide = null, sceneName = '', swapped = false, dirty = true;
    let pic = {};
    const hooks = { go: null, explore: null, restart: null, wake: null, speaking: null };
    const speaking = () => !!(hooks.speaking && hooks.speaking());

    /* ---------- Stage helpers ---------- */
    const OUT_MS = 300, IN_MS = 350;
    const KICK = u => u * Math.pow(1 - u, 6);
    const CARRY = (function () { let m = Infinity; for (let u = 0.01; u < 0.99; u += 0.01) m = Math.min(m, (1 - ease(u)) / KICK(u)); return m; })();
    let X = null, gone = 0, come = 1;
    function touch() { dirty = true; }
    // lin: the number is a clock (how far a wave has got), so it moves evenly, not eased
    function tw(key, to, ms, lin) {
      if (instant() || !ms) { v[key] = to; delete tweens[key]; }
      else {
        const old = tweens[key], from = v[key] || 0, d = to - from, t = { from: from, to: to, t: 0, ms: ms, kick: 0, lin: !!lin };
        t.lo = Math.min(from, to); t.hi = Math.max(from, to);
        if (old && d && !lin) {
          const u = old.t / old.ms, push = (tweenAt(old, u) - tweenAt(old, u - 0.02)) / (0.02 * old.ms) * ms;
          t.kick = push * d > 0 ? Math.sign(d) * Math.min(Math.abs(push), CARRY * Math.abs(d)) : push;
          if (push * d < 0) { t.lo = Math.min(t.lo, old.to); t.hi = Math.max(t.hi, old.to); }
        }
        tweens[key] = t;
      }
      touch();
    }
    function tweenAt(t, u) { u = clamp(u, 0, 1); return u >= 1 ? t.to : t.lin ? t.from + (t.to - t.from) * u : clamp(t.from + (t.to - t.from) * ease(u) + t.kick * KICK(u), t.lo, t.hi); }
    function after(ms, fn) { timers.push({ at: time + ms, fn: fn }); }
    function veil(a) { dom.view.style.opacity = a >= 1 ? '' : String(Math.round(a * 100) / 100); }
    // Take the picture off the stage, then run next() to set the new one (o.still sets it at once;
    // o.soft: the next scene keeps this picture, so only what this scene lists under back is taken
    // back). True while the stage is changing over, so the player holds the first line.
    function change(next, o) {
      o = o || {};
      if (instant() || o.still) { X = null; gone = 0; come = 1; veil(1); next(false); return false; }
      const mid = !!X;
      if (X && X.phase === 'in') { gone = 1 - come; come = 1; X = null; }
      if (X) { X.next = next; if (X.soft) { X.soft = false; X.t = 0; } return true; }
      if (o.soft && !mid) {
        const back = scene.back || {};
        let any = false;
        Object.keys(back).forEach(function (k) { if (typeof v[k] === 'number' && Math.abs(v[k] - back[k]) > 0.001) { tw(k, back[k], OUT_MS); any = true; } });
        if (!any) { next(true); return false; }
        X = { phase: 'out', soft: true, t: 0, next: next };
        return true;
      }
      X = { phase: 'out', t: 0, g0: gone, next: next };
      return true;
    }
    function stepX(dt) {
      X.t += dt;
      if (X.phase === 'out') {
        const g0 = X.g0 || 0, u = clamp(X.t / (OUT_MS * (1 - g0 * 0.7)), 0, 1);
        if (!X.soft) { gone = g0 + (1 - g0) * ease(u); veil(1 - gone); }
        if (u < 1) return;
        const x = X;
        gone = 0; x.next(!!x.soft);
        if (x.soft) { X = null; veil(1); } else { X = { phase: 'in', t: 0 }; come = 0; veil(0); }
      } else {
        const u = clamp(X.t / IN_MS, 0, 1);
        come = ease(u); veil(come);
        if (u >= 1) { X = null; come = 1; veil(1); }
      }
    }
    // A cue or a turn that arrives mid-change (it shouldn't: the player waits) finishes it at once
    function settle() {
      if (!X) return;
      const x = X;
      X = null; gone = 0; come = 1; veil(1);
      if (x.phase === 'out') x.next(!!x.soft);
    }
    function legend(keys) { Array.prototype.forEach.call(dom.legend.children, el => { el.hidden = keys.indexOf(el.getAttribute('data-lg')) < 0; }); }
    function button(body, text, cls) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls || 'btn'; b.textContent = text;
      body.appendChild(b);
      return b;
    }
    function row(body) { const r = document.createElement('div'); r.className = 'ls-actions'; body.appendChild(r); return r; }
    function para(body, cls) { const p = document.createElement('p'); p.className = cls; body.appendChild(p); return p; }
    // A slider in a Your turn. o: min, max, step, value. Moving it wakes a paused lesson.
    function slider(body, name, lo, hi, o, on) {
      const lab = document.createElement('label');
      lab.className = 'wv-range';
      lab.innerHTML = '<span class="wv-range-name"></span><span class="wv-range-row"><i></i><input type="range"><i></i></span>';
      lab.firstChild.textContent = name;
      const is = lab.querySelectorAll('i'), inp = lab.querySelector('input');
      is[0].textContent = lo; is[1].textContent = hi;
      inp.min = o.min; inp.max = o.max; inp.step = o.step || 1; inp.value = o.value;
      inp.addEventListener('input', function () { on(+inp.value); touch(); hooks.wake(); });
      body.appendChild(lab);
      return inp;
    }

    // A step of questions, one at a time (4-2). o: count (the word before "1 of 5"), set(Q) (put
    // its picture on the stage), right(Q, then) (what the stage does after the right answer), total
    // (the score's words), review (buttons to the steps that teach what was missed).
    function questions(body, api, list, o) {
      const missed = [];
      let qi = 0, first = 0, tries = 0, box = null;
      const head = para(body, 'ls-qn'), next = button(body, o.next || 'Next question');
      next.hidden = true;
      api.nudge(next);
      const ask = function () {
        const Q = list[qi];
        tries = 0; next.hidden = true; if (box) box.remove();
        head.textContent = o.count + ' ' + (qi + 1) + ' of ' + list.length;
        api.prompt(Q.q); api.say('');
        const set = function () { v = {}; tweens = {}; timers = []; pic = {}; o.set(Q); touch(); };
        if (qi === 0) set(); else { swapped = true; change(set); }
        box = api.choices(body, Q.choices, {
          onWrong: function () { tries++; },
          onRight: function (c) {
            if (!tries) first++; else missed.push(Q);
            const fin = function () {
              if (qi < list.length - 1) { api.say(c.fb, 'good'); next.hidden = false; next.focus({ preventScroll: true }); }
              else finish(c.fb);
            };
            settle();
            if (o.right) o.right(Q, fin); else fin();
          }
        });
        body.insertBefore(box, next);
      };
      const finish = function (fb) {
        api.done(fb + ' ' + o.total(first, list.length));
        if (!o.review || !missed.length) return;
        para(body, 'ls-review').textContent = 'Review what you missed:';
        const seen = {};
        missed.forEach(function (Q) {
          if (seen[Q.review]) return; seen[Q.review] = 1;
          const s = SLIDES.filter(x => x.id === Q.review)[0];
          button(body, s.title, 'btn ghost ls-review-btn').addEventListener('click', () => hooks.go(Q.review));
        });
      };
      next.addEventListener('click', function () { qi++; ask(); });
      ask();
      return { auto: function () { const b = box.querySelector('[data-ok]'); if (b.getAttribute('aria-disabled') !== 'true') b.click(); else if (!next.hidden) next.click(); } };
    }
    // A prediction: its buttons, the chosen one stays filled; then(text) runs once
    function predict(body, options, then) {
      const r = row(body), note = para(body, 'wv-said');
      note.hidden = true;
      const bs = options.map(function (t) {
        const b = button(r, t, 'btn alt');
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          if (r.dataset.done) return;
          r.dataset.done = '1';
          bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); if (x !== b) x.disabled = true; });
          note.hidden = false; note.textContent = 'You predicted: ' + t.charAt(0).toLowerCase() + t.slice(1) + '.';
          then(t);
        });
        return b;
      });
      return bs;
    }

    /* ---------- The pictures' states ---------- */
    // A wave travels on the stage clock; under reduced motion it stands still. Light and sound
    // cross the stage at a similar speed (pictures.js): cycles a second = speed / wavelength.
    const lightRate = nm => 180 / W.lerp(70, 215, (nm - 400) / 300), soundRate = wl => 170 / W.lerp(90, 260, wl);
    function travel(key, rate, dt) { if (instant() || !rate) return; pic[key] = (pic[key] || 0) + dt / 1000 * rate; touch(); }
    const flowLight = function (dt) { travel('ph', lightRate(v.nm), dt); return false; };
    const flowSound = function (dt) {
      if (pic.n != null && pic.wl !== v.wl) pic.ph = W.holdBunch(pic.ph || 0, pic.n, pic.wl, v.wl);      // the marked bunch stays put
      pic.wl = v.wl;
      travel('ph', soundRate(v.wl) * (v.flow == null ? 1 : v.flow), dt);
      return false;
    };

    const partsBase = o => Object.assign({ wl: .48, amp: .65 }, o || {});
    const lightBase = o => Object.assign({ nm: 640, amp: .85, front: 1, lit: 1, read: 1, spec: 0, cones: 0, flash: 0 }, o || {});
    const soundBase = o => Object.assign({ wl: .5, amp: .75, reach: 1, graph: 1, flow: 1, guides: 1 }, o || {});
    const introBase = o => Object.assign({ nm: 600, lamp: .8, lf: 1, lit: 1, wl: .5, samp: .75, reach: 1 }, o || {});
    const drawParts = (c, K) => W.drawParts(c, K, { wl: v.wl, amp: v.amp, dots: v.dots || 0, brk: v.brk || 0, lWl: v.lWl || 0, arr: v.arr || 0, lAmp: v.lAmp || 0, ask: !!pic.ask });
    const drawLight = (c, K) => W.drawLight(c, K, { nm: v.nm, amp: v.amp, ph: pic.ph || 0, front: v.front, lit: v.lit, read: v.read, spec: v.spec || 0, cones: v.cones || 0, flash: v.flash || 0 });
    const drawSound = (c, K) => W.drawSound(c, K, { wl: v.wl, amp: v.amp, ph: pic.ph || 0, n: pic.n, reach: v.reach, graph: v.graph || 0, meas: v.meas || 0, guides: v.guides, brk: v.brk || 0, lWl: v.lWl || 0,
      arr: v.arr || 0, lAmp: v.lAmp || 0, readP: v.readP || 0, readL: v.readL || 0, m: v.m || 0 });
    const drawIntro = (c, K) => W.drawIntro(c, K, { nm: v.nm, lamp: v.lamp, lph: pic.lph || 0, lf: v.lf, lit: v.lit, wl: v.wl, samp: v.samp, sph: pic.sph || 0, reach: v.reach });
    const flowIntro = function (dt) { travel('lph', v.lf > 0 ? lightRate(v.nm) : 0, dt); travel('sph', v.reach > 0 ? soundRate(v.wl) : 0, dt); return false; };
    // A carried picture that hadn't finished (the student went on early) comes the rest of the
    // way instead of jumping: each number named starts where the last step left it
    function carryIn(carry, old, keys, ms) {
      if (!carry) return;
      keys.forEach(function (k) { const o = typeof old[k] === 'number' ? old[k] : 0, to = v[k]; if (Math.abs(o - to) > .001) { v[k] = o; tw(k, to, ms || 500); } });
    }
    // A turn's sliders can't be used while its feedback is said and the next target comes in
    const lock = (list, on) => list.forEach(function (el) { el.disabled = on; });

    const SCENES = {
      // 1-1: a light wave slides out of a light to an eye; then a sound spreads from a speaker to an ear
      intro: {
        legend: ['air'], draw: drawIntro, tick: flowIntro,
        enter: function () { Object.assign(v, introBase({ lf: 0, lit: 0, reach: 0 })); },
        cue: function (i) {
          if (i === 0 && v.lf < 1) { tw('lf', 1, 3500, true); after(lag(3500), function () { tw('lit', 1, 500); }); }
          if (i === 1 && v.reach < 1) tw('reach', 1, 4900, true);
        }
      },
      // 1-2: one still wave; its peaks are marked, then the bracket between them is drawn and named
      peaks: {
        legend: ['wl', 'mid'], draw: drawParts,
        enter: function () { Object.assign(v, partsBase()); },
        cue: function (i) {
          if (i === 0) after(lag(2300), function () { tw('dots', 1, 400); });        // as the voice says "peaks"
          if (i === 1) { tw('dots', 1, 300); tw('brk', 1, 800); after(lag(800), function () { tw('lWl', 1, 400); }); }
        }
      },
      // 1-3: the arrow from the midline to a peak
      height: {
        keeps: ['peaks'], legend: ['wl', 'amp', 'mid'], draw: drawParts,
        enter: function (carry, old) { Object.assign(v, partsBase({ dots: 1, brk: 1, lWl: 1 })); carryIn(carry, old, ['dots', 'brk', 'lWl']); },
        cue: function (i) { if (i === 0) { tw('arr', 1, 700); after(lag(700), function () { tw('lAmp', 1, 400); }); } }
      },
      // 1-4: the student makes the wavelength shorter, then the amplitude higher; the marks follow
      shape: {
        keeps: ['height'], legend: ['wl', 'amp', 'mid'], draw: drawParts,
        enter: function (carry, old) { Object.assign(v, partsBase({ dots: 1, brk: 1, lWl: 1, arr: 1, lAmp: 1 })); carryIn(carry, old, ['dots', 'brk', 'lWl', 'arr', 'lAmp']); },
        cue: function () {},
        turn: function (body, api, t) {
          let part = 1, hold = 0;
          const sW = slider(body, 'Wavelength', 'Short', 'Long', { min: 0, max: 100, value: 48 }, function (x) { v.wl = x / 100; });
          const sA = slider(body, 'Amplitude', 'Low', 'High', { min: 0, max: 100, value: 65 }, function (x) { v.amp = x / 100; });
          sA.disabled = true;
          const second = function () { part = 2; hold = 0; sA.disabled = false; };
          this.judge = function (dt) {
            const ok = part === 1 ? v.wl <= .3 : part === 2 ? v.amp >= .85 : false;
            hold = ok ? hold + dt : 0;
            if (hold < 500) return;
            hold = 0;
            if (part === 1) { part = 0; api.say(t.fb.wl, 'good'); api.prompt(2, { shown: second }); }
            else { part = 3; lock([sW, sA], true); api.done(1); }
          };
          return { auto: function () { if (part === 3) return; part = 3; v.wl = .2; v.amp = .95; lock([sW, sA], true); touch(); api.done(1); } };
        },
        tick: function (dt) { if (this.judge) this.judge(dt); return false; },
        leave: function () { this.judge = null; }
      },

      // 2-1: the wave slides out of the light; the iris lights when it arrives (a key moment)
      arrive: {
        legend: [], draw: drawLight, tick: flowLight,
        enter: function () { Object.assign(v, lightBase({ front: 0, lit: 0, read: 0 })); },
        cue: function (i) {
          if (i !== 0 || v.front >= 1) return;
          tw('front', 1, 3500, true);
          after(lag(3500), function () { tw('lit', 1, 500); v.flash = 0; tw('flash', 1, 900, true); });
          after(lag(4100), function () { tw('read', 1, 500); });
        }
      },
      // 2-2: a prediction, then the wavelength sweeps from long to short along the spectrum
      color: {
        keeps: ['arrive'], legend: [], draw: drawLight, tick: flowLight,
        enter: function (carry, old) { Object.assign(v, lightBase()); carryIn(carry, old, ['front', 'lit', 'read']); },
        cue: function () {},
        turn: function (body, api) {
          let started = false, fin = false;
          const end = function () { if (!fin) { fin = true; api.done(1, { opener: false }); } };
          predict(body, ['The color', 'The brightness', 'Both'], function () {
            started = true; hooks.wake();
            tw('spec', 1, 600);
            after(lag(900), function () { tw('nm', 445, 4000); });
            after(lag(900) + lag(4000) + 400, end);
          });
          return { auto: function () { if (!started) body.querySelector('.ls-actions .btn').click(); timers = []; delete tweens.nm; delete tweens.spec; v.nm = 445; v.spec = 1; touch(); end(); } };
        }
      },
      // 2-3: the three kinds of cones under the spectrum; each lights as the wavelength reaches it
      cones: {
        keeps: ['color'], legend: [], draw: drawLight, tick: flowLight, back: { cones: 0 },
        enter: function (carry, old) { Object.assign(v, lightBase({ nm: 445, spec: 1 })); carryIn(carry, old, ['nm', 'spec'], 900); },
        cue: function (i) {
          if (i === 0) tw('cones', 1, 600);
          if (i === 1) { after(lag(4900), function () { tw('nm', 535, 1100); }); after(lag(7000), function () { tw('nm', 640, 1100); }); }      // as each kind is named
        }
      },
      // 2-4: the amplitude falls and rises; the iris dims and brightens
      bright: {
        keeps: ['cones'], legend: [], draw: drawLight, tick: flowLight,
        enter: function (carry, old) { Object.assign(v, lightBase({ nm: carry ? old.nm : 640, spec: 1 })); },
        cue: function (i) {
          if (i === 0) tw('amp', .3, 2200);
          if (i === 1) after(lag(1900), function () { tw('amp', .95, 2200); });
        }
      },
      // 2-5: three lights to match (each match is a key moment)
      match: {
        legend: [], draw: function (c, K) { W.drawMatch(c, K, { goal: LIGHTS[pic.goal || 0], nm: v.nm, amp: v.amp, ph: pic.ph || 0, m: v.m || 0 }); },
        enter: function () { Object.assign(v, { nm: 580, amp: .9, m: 0 }); pic.goal = 0; },
        cue: function () {},
        turn: function (body, api, t) {
          let on = true, hold = 0;
          const sW = slider(body, 'Wavelength', 'Short', 'Long', { min: 400, max: 700, step: 5, value: 580 }, function (x) { v.nm = x; tell(); });
          const sA = slider(body, 'Amplitude', 'Low', 'High', { min: 12, max: 100, step: 2, value: 90 }, function (x) { v.amp = x / 100; tell(); });
          const status = para(body, 'wv-status');
          status.setAttribute('role', 'status');
          const tell = function () { const g = LIGHTS[pic.goal]; status.textContent = 'Your light: ' + W.lightName(v.nm, v.amp) + '. Light to match: ' + W.lightName(g.nm, g.amp) + '.'; };
          tell();
          this.judge = function (dt) {
            if (v.m > 0) { v.m += dt / 1000; if (v.m < 1.2) touch(); }       // the key moment's clock
            if (!on) return;
            const g = LIGHTS[pic.goal];
            hold = Math.abs(v.nm - g.nm) <= NM_TOL && Math.abs(v.amp - g.amp) <= AMP_TOL ? hold + dt : 0;
            if (hold < 500) return;
            on = false; hold = 0; lock([sW, sA], true);
            if (!instant()) v.m = .001;
            touch();
            if (pic.goal === LIGHTS.length - 1) { api.done(1); return; }
            api.say(pic.goal === 0 ? t.fb.a : t.fb.b, 'good');
            // The next light replaces this one: the picture fades through
            api.prompt(pic.goal + 2, { shown: function () { swapped = true; change(function () { pic.goal++; v.m = 0; on = true; lock([sW, sA], false); tell(); touch(); }); } });
          };
          return { auto: function () { if (!on && pic.goal === LIGHTS.length - 1) return; settle(); const g = LIGHTS[LIGHTS.length - 1]; pic.goal = LIGHTS.length - 1; on = false; v.nm = g.nm; v.amp = g.amp; v.m = 2; lock([sW, sA], true); tell(); touch(); api.done(1); } };
        },
        tick: function (dt) { travel('ph', lightRate(v.nm), dt); if (this.judge) this.judge(dt); return false; },
        leave: function () { this.judge = null; }
      },

      // 3-1: the speaker starts, and the first sound spreads through the air to the ear
      air: {
        legend: ['air'], draw: drawSound, tick: flowSound,
        enter: function () { Object.assign(v, soundBase({ reach: 0, graph: 0 })); },
        cue: function (i) { if (i === 0 && v.reach < 1) tw('reach', 1, 4900, true); }
      },
      // 3-2: the graph of how tightly the molecules are bunched draws under them
      graph: {
        keeps: ['air'], legend: ['air', 'mid'], draw: drawSound, tick: flowSound,
        enter: function (carry, old) { Object.assign(v, soundBase({ graph: 0 })); carryIn(carry, old, ['reach'], 900); },
        cue: function (i) { if (i === 0) tw('graph', 1, 1800); }
      },
      // 3-3: the wave stops; guide lines from two bunches to the graph's peaks, and a bracket from peak to peak; then the
      // wavelength gets shorter and longer; then the marks go and a short wave runs
      pitch: {
        keeps: ['graph'], legend: ['wl', 'air', 'mid'], draw: drawSound, tick: flowSound,
        enter: function (carry, old) { Object.assign(v, soundBase()); carryIn(carry, old, ['reach', 'graph'], 900); },
        cue: function (i) {
          if (i === 0) { pic.n = W.pickBunch(v.wl, pic.ph || 0, lag(300) / 1000 * soundRate(v.wl)); tw('flow', 0, 600); tw('meas', 1, 700); }      // it covers 0.3 s of its way as it slows
          if (i === 1) { tw('brk', 1, 800); after(lag(800), function () { tw('lWl', 1, 400); }); }
          if (i === 2) tw('readP', 1, 500);
          if (i === 3) { tw('readP', 1, 300); tw('wl', .12, 1300); after(lag(2500), function () { tw('wl', .92, 1500); }); }      // short as the voice says it, then long
          if (i === 4) { tw('meas', 0, 400); tw('flow', 1, 700); tw('wl', .12, 1300); legend(['air', 'mid']); }
        }
      },
      // 3-4: two waves; which has the higher pitch? After the answer each plays as a tone
      pair: {
        legend: ['air', 'mid'],
        draw: function (c, K) { W.drawPair(c, K, { waves: [Object.assign({ ph: pic.pa || 0 }, PAIR[0]), Object.assign({ ph: pic.pb || 0 }, PAIR[1])], tags: ['Lower pitch', 'Higher pitch'], tagA: v.tagA || 0, on: [v.onA || 0, v.onB || 0] }); },
        enter: function () { Object.assign(v, { tagA: 0, onA: 0, onB: 0 }); },
        cue: function () {},
        turn: function (body, api, t) {
          let fin = false, played = false, quiet = 0;
          const box = api.choices(body, t.options, { onRight: function (c) { fin = true; tw('tagA', 1, 500); api.done(c.fb); } });
          const again = button(body, 'Play the two sounds again', 'btn alt');
          again.hidden = true;
          const both = function () {
            if (speaking() || !W.tone.beep(W.tone.freq(PAIR[0].wl), W.tone.vol(PAIR[0].amp), 1100)) return false;
            tw('onA', 1, 200); after(1100, function () { tw('onA', 0, 300); });
            after(1500, function () { if (speaking() || !W.tone.beep(W.tone.freq(PAIR[1].wl), W.tone.vol(PAIR[1].amp), 1100)) return; tw('onB', 1, 200); after(1100, function () { tw('onB', 0, 300); }); });
            return true;
          };
          again.addEventListener('click', function () { if (!tweens.onA && !tweens.onB && !v.onA && !v.onB) { hooks.wake(); both(); } });
          // Once the voice has finished with the answer (and a moment more), the two tones play
          this.wait = function (dt) {
            if (!fin) return;
            quiet = speaking() ? 0 : quiet + dt;
            if (!played && quiet > 700 && UI.sound.playable()) played = both();
            again.hidden = !(played && UI.sound.on);
          };
          return { auto: function () { if (!fin) box.querySelector('[data-ok]').click(); } };
        },
        tick: function (dt) { travel('pa', soundRate(PAIR[0].wl), dt); travel('pb', soundRate(PAIR[1].wl), dt); if (this.wait) this.wait(dt); return false; },
        leave: function () { this.wait = null; W.tone.stop(); }
      },
      // 3-5: the arrow on the stopped graph; the amplitude rises, falls and comes back to the middle
      loud: {
        legend: ['amp', 'air', 'mid'], draw: drawSound, tick: flowSound, back: { meas: 0 },
        enter: function () { Object.assign(v, soundBase({ amp: .6, flow: 0, meas: 1, guides: 0, readP: 1 })); },
        cue: function (i) {
          if (i === 0) { tw('arr', 1, 700); after(lag(700), function () { tw('lAmp', 1, 400); }); }
          if (i === 1) { tw('readL', 1, 400); tw('amp', 1, 1500); }
          if (i === 2) tw('amp', .4, 1700);
          if (i === 3) tw('amp', .6, 900);
        }
      },
      // 3-6: the wave runs again; two sounds to make, by their description (each match is a key moment)
      make: {
        keeps: ['loud'], legend: ['air', 'mid'], draw: drawSound,
        enter: function (carry, old) {
          Object.assign(v, soundBase({ wl: .5, amp: .6, readP: 1, readL: 1, m: 0 }));
          carryIn(carry, old, ['flow', 'amp', 'readL'], 600);
        },
        cue: function () {},
        turn: function (body, api, t) {
          let on = true, hold = 0, goal = 0;
          const sW = slider(body, 'Wavelength', 'Short', 'Long', { min: 0, max: 100, value: 50 }, function (x) { v.wl = x / 100; delete tweens.wl; tone(); });
          const sA = slider(body, 'Amplitude', 'Low', 'High', { min: 15, max: 100, value: 60 }, function (x) { v.amp = x / 100; delete tweens.amp; tone(); });
          const play = button(row(body), 'Play tone', 'btn alt');
          const tone = function () { if (W.tone.on()) W.tone.set(W.tone.freq(v.wl), W.tone.vol(v.amp)); };
          play.addEventListener('click', function () { hooks.wake(); if (!speaking()) W.tone.beep(W.tone.freq(v.wl), W.tone.vol(v.amp), 1500); });
          this.judge = function (dt) {
            play.hidden = !UI.sound.on; play.disabled = speaking();
            if (v.m > 0) { v.m += dt / 1000; if (v.m < 1.2) touch(); }
            if (!on) return;
            const g = SOUNDS[goal];
            hold = W.pitch(v.wl) === g.pitch && W.loud(v.amp) === g.loud ? hold + dt : 0;
            if (hold < 500) return;
            on = false; hold = 0; lock([sW, sA], true); W.tone.stop();
            if (!instant()) v.m = .001;
            touch();
            if (goal === SOUNDS.length - 1) { api.done(1); return; }
            api.say(t.fb.a, 'good');
            api.prompt(2, { shown: function () { goal++; v.m = 0; on = true; lock([sW, sA], false); touch(); } });
          };
          return { auto: function () { if (!on && goal === SOUNDS.length - 1) return; goal = SOUNDS.length - 1; on = false; v.wl = .15; v.amp = .3; v.m = 2; lock([sW, sA], true); W.tone.stop(); touch(); api.done(1); } };
        },
        tick: function (dt) { flowSound(dt); if (this.judge) this.judge(dt); return false; },
        leave: function () { this.judge = null; W.tone.stop(); }
      },

      // 4-1: two properties by two senses; each cell lights as it is named
      table: {
        legend: [], draw: function (c, K) { W.drawTable(c, K, { frame: 1, cells: [v.c0 || 0, v.c1 || 0, v.c2 || 0, v.c3 || 0] }); },
        enter: function () { Object.assign(v, { c0: 0, c1: 0, c2: 0, c3: 0 }); },
        cue: function (i) {
          if (i === 1) { after(lag(400), function () { tw('c0', 1, 500); }); after(lag(2000), function () { tw('c2', 1, 500); }); }
          if (i === 2) { after(lag(500), function () { tw('c1', 1, 500); }); after(lag(2400), function () { tw('c3', 1, 500); }); }
        }
      },
      // 4-2: the quick check; each question has its own picture
      quiz: {
        legend: [],
        enter: function () { this.set(QUIZ[0]); },
        set: function (Q) {
          this.kind = Q.pic;
          if (Q.pic === 'ask') { Object.assign(v, partsBase({ wl: .56, amp: .6, dots: 1, brk: 1, lWl: 1 })); pic.ask = true; }
          if (Q.pic === 'lights') pic.rows = [{ wl: .82, amp: .7 }, { wl: .28, amp: .7 }];
          if (Q.pic === 'sounds') pic.rows = [{ wl: .5, amp: .4 }, { wl: .5, amp: .95 }];
          if (Q.pic === 'sound') Object.assign(v, soundBase());
          if (Q.pic === 'light') Object.assign(v, lightBase({ spec: 0 }));
          legend({ ask: ['mid'], lights: ['mid'], sounds: ['mid'], sound: ['air', 'mid'], light: [] }[Q.pic]);
        },
        draw: function (c, K) {
          const k = this.kind;
          if (k === 'ask') drawParts(c, K); else if (k === 'sound') drawSound(c, K); else if (k === 'light') drawLight(c, K);
          else W.drawRows(c, K, { rows: pic.rows || [] });
        },
        cue: function () {},
        tick: function (dt) { if (this.kind === 'sound') flowSound(dt); if (this.kind === 'light') flowLight(dt); return false; },
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Question', set: Q => me.set(Q), review: true,
            // After the right answer the picture shows it: the note slides up, the light dims
            right: function (Q, then) { if (Q.pic === 'sound') tw('wl', .14, 1300); if (Q.pic === 'light') tw('amp', .3, 1300); then(); },
            total: (n, of) => 'You answered ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },
      // 4-3: light on its way to an eye and sound on its way to an ear, as the lesson began
      wrap: {
        legend: ['air'], draw: drawIntro, tick: flowIntro,
        enter: function () { Object.assign(v, introBase()); },
        cue: function () {},
        turn: function (body) {
          const r = row(body);
          button(r, 'Open Explore').addEventListener('click', () => hooks.explore());
          button(r, 'Start over', 'btn ghost').addEventListener('click', () => hooks.restart());
          return null;
        }
      }
    };

    /* ---------- What the player calls ---------- */
    function paint() { if (scene) S.draw(function (c, K) { scene.draw(c, K); }); dirty = false; }
    const stage = {
      enter: function (s, moving) {
        const sc = SCENES[s.scene];
        const set = function (carry) {
          if (scene && scene.leave) scene.leave();
          // A carried picture keeps its numbers; one still on its way gets there first
          if (carry) Object.keys(tweens).forEach(function (k) { v[k] = tweens[k].to; });
          const old = carry ? v : {};
          slide = s; scene = sc; sceneName = s.scene; swapped = false;
          v = {}; tweens = {}; timers = [];
          if (!carry) pic = {};
          legend(sc.legend || []);
          sc.enter(!!carry, old);
          dom.canvas.setAttribute('aria-label', 'Illustration: ' + s.title);
          touch();
        };
        return change(set, { still: !moving || !scene, soft: !!sc.keeps && sc.keeps.indexOf(sceneName) >= 0 && !swapped });
      },
      cue: function (s, i) { settle(); scene.cue(i); touch(); },
      leave: function () { timers = []; },
      turn: function (s, body, api) { settle(); return scene.turn ? scene.turn(body, api, s.turn) : null; },
      tick: function (dt) {
        time += dt;
        let moving = false;
        if (X) { stepX(dt); moving = true; }
        if (timers.length) {
          const due = timers.filter(t => t.at <= time);
          timers = timers.filter(t => t.at > time);
          due.forEach(t => t.fn());
          moving = true;
        }
        for (const k in tweens) {
          const t = tweens[k];
          t.t += dt;
          const u = clamp(t.t / t.ms, 0, 1);
          v[k] = tweenAt(t, u);
          if (u >= 1) delete tweens[k];
          moving = true; dirty = true;
        }
        if (scene && scene.tick && dt > 0) scene.tick(dt);
        if (dirty) paint();
        return moving || timers.length > 0 || !!X;
      },
      getData: () => null,
      setData: function () {}
    };

    S.setLook(opt.look || 'ink');
    return {
      chapters: CHAPTERS, slides: SLIDES, stage: stage, hooks: hooks, canvasStage: S,
      number: k => v[k], picture: () => pic, sceneName: () => sceneName,   // for scripted checks
      resize: function () { S.fit(); paint(); },
      redraw: paint,
      setLook: function (id) { S.setLook(id); paint(); }
    };
  };
})();
