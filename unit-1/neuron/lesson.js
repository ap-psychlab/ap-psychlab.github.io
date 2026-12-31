/* The Neuron — the lesson: every step's words (SLIDES; this file owns them) and the scenes that
 * illustrate them. APPSYCH_NEURON.createLesson(dom, opt) returns { chapters, slides, stage, hooks,
 * resize(), setLook(id), redraw() }; script.js hands the first three to the player
 * (shared/lesson-player.js, whose header says what a lesson supplies).
 *
 * The narration says "message" for what a neuron receives and sends, and never the graph's numbers.
 *
 * How the lesson goes:
 * - Three steps ask for a prediction before showing the result: 2-4 (a stronger message: bigger,
 *   the same or smaller?), 3-3 (fire again at once) and 4-1 (which axon's message arrives first).
 *   A prediction has no opener ("Good job") before its conclusion.
 * - While the parts are named (1-3, 1-4), one part is in full and the rest stay faded back; the
 *   next part comes up as the last one goes back, and nothing else changes. Everything is in full again only for the
 *   message that runs through the whole cell (1-5).
 * - A stronger stimulus makes the same size action potential, and 2-5 also says what does change (the neuron fires more
 *   often).
 *
 * A slide names a scene (SCENES). A scene has enter(carry, old) (set the stage for the slide's
 * first moment; carry: the last slide's picture is still there, and old holds its numbers),
 * cue(i) (what happens as narration line i starts), draw(c, K) (one frame, through stage.js's
 * pictures), and where needed tick(dt) → busy (things that run by themselves: a sweep, the band,
 * the race) and turn(body, api, t) (a custom Your turn).
 *
 * Animation: v holds a scene's numbers (a label's progress, a part's fade). tw(key, to, ms) eases
 * one, after(ms, fn) runs something later, and both run on the stage clock (tick(dt), driven by the
 * player), so pausing the lesson pauses the stage. pic holds what a picture is made of besides
 * numbers (the graph's events, the band, the race's rows); a scene that carries on keeps it.
 * The stage is drawn only when something has changed (dirty).
 *
 * Motion (as in Normal Distributions' lesson.js): nothing pops in or vanishes; every fade uses the even curve. Between
 * slides the old picture fades out (OUT_MS), the new one is set and fades in (IN_MS), and the player holds line 1 until
 * that is done. A scene that carries on the last slide's picture says so (keeps: the scenes it can follow): then only
 * what that scene lists under back is taken back, and the picture never leaves. A slide opened while the lesson is
 * paused is set at once.
 * Under reduced motion every fade, growth and zoom is set at once (tw() jumps to its end; a
 * step's cues still come one at a time). What still moves is the content itself: a sweep drawing
 * on the graph, the band moving along the axon and the race, without which those steps show nothing.
 * Key moments (the only livelier motion): the first action potential (2-3), the reveal in 2-4,
 * the race's finish (4-1).
 *
 * The stage keeps one height on every slide, so the controls under it don't move.
 */
(function () {
  'use strict';
  const NR = window.APPSYCH_NEURON = window.APPSYCH_NEURON || {};

  const CHAPTERS = ['The neuron', 'Firing', 'Inside the axon', 'Myelin', 'Review'];

  /* ---------- Questions (they live only here, not in questions.js) ---------- */
  // 1-6: name the parts. Every wrong letter gets the question's hint, then another try.
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const letterChoices = (ok, hint, why) => LETTERS.map((t, k) => k === ok ? { t: t, ok: true, fb: why } : { t: t, fb: hint });
  const NAME = [
    { q: 'Which part receives messages from other neurons?', part: 'dend',
      choices: letterChoices(0, 'Look for the branches that reach out toward other neurons.', 'Correct. Part A is the dendrites, the branches that receive messages.') },
    { q: 'Which part carries the neuron’s message away from the cell body?', part: 'axon',
      choices: letterChoices(2, 'Look for the long fiber that leaves the cell body.', 'Correct. Part C is the axon. It carries the message away from the cell body.') },
    { q: 'Which part insulates the axon and speeds the message along?', part: 'my',
      choices: letterChoices(3, 'Look for the layer that is wrapped around the axon.', 'Correct. Part D is the myelin sheath. It insulates the axon and speeds the message along.') }
  ];
  // 5-2: the quick check. Questions 2 and 3 are read from the graph.
  const QUIZ = [
    { q: 'Which part of a neuron receives messages from other neurons?', pic: 'cell', review: '1-3', choices: [
      { t: 'The dendrites', ok: true, fb: 'Correct. The dendrites are the branches that receive messages from other neurons.' },
      { t: 'The axon', fb: 'The axon carries the neuron’s own message away from the cell body.' },
      { t: 'The myelin sheath', fb: 'The myelin sheath insulates the axon. It does not receive messages.' },
      { t: 'The axon terminals', fb: 'The axon terminals pass the message on to the next cell.' }] },
    { q: 'This graph shows a neuron’s charge after a message arrived. What happened?', pic: 'sub', review: '2-2', choices: [
      { t: 'The neuron fired a small action potential', fb: 'There are no small action potentials. A neuron fires completely or not at all.' },
      { t: 'The neuron did not fire', ok: true, fb: 'Correct. The charge stayed below the threshold, so the neuron did not fire.' },
      { t: 'The neuron fired twice', fb: 'Look at the dashed line. The charge has to reach the threshold before the neuron fires.' },
      { t: 'The neuron fired a full action potential', fb: 'Look at the dashed line. The charge has to reach the threshold before the neuron fires.' }] },
    { q: 'The second action potential on this graph came from a much stronger message. How do the two compare?', pic: 'two', review: '2-5', choices: [
      { t: 'The second one is bigger', fb: 'Compare the heights of the two peaks on the graph.' },
      { t: 'The second one is smaller', fb: 'Compare the heights of the two peaks on the graph.' },
      { t: 'They are the same size', ok: true, fb: 'Correct. Every action potential is the same size. This is the all-or-none principle.',
        fbSay: 'Correct. Every action potential is the same size. This is the all or none principle.' },   // hyphenated, the voice runs the words together
      { t: 'Only the second one reached the threshold', fb: 'Both crossed the dashed line, so both reached the threshold.' }] },
    { q: 'What is a neuron’s resting potential?', pic: 'tube', review: '2-1', choices: [
      { t: 'The small negative charge inside a neuron that is not firing', ok: true, fb: 'Correct. At rest, the inside of a neuron holds a small negative charge.' },
      { t: 'The level the charge must reach before the neuron fires', fb: 'That level is the threshold.' },
      { t: 'The brief signal that travels down the axon', fb: 'That signal is the action potential.' },
      { t: 'The short wait before a neuron can fire again', fb: 'That wait is the refractory period.' }] },
    { q: 'Right after a neuron fires, it can’t fire again for a moment. What is this called?', pic: 'band', review: '3-3', choices: [
      { t: 'Depolarization', fb: 'Depolarization is the inside of the neuron becoming positive as it fires.' },
      { t: 'The refractory period', ok: true, fb: 'Correct. During the refractory period, the neuron resets and can’t fire again.' },
      { t: 'The threshold', fb: 'The threshold is the level the charge must reach before the neuron fires.' },
      { t: 'The resting potential', fb: 'The resting potential is the charge of a neuron that is not firing.' }] },
    { q: 'In multiple sclerosis, the myelin sheath is damaged. What happens to the messages that neurons send?', pic: 'ms', review: '4-2', choices: [
      { t: 'They travel faster', fb: 'Myelin is what speeds a message along. With less of it, the message can’t go faster.' },
      { t: 'They slow down, and some never arrive', ok: true, fb: 'Correct. Without healthy myelin, messages slow down, and some never arrive.' },
      { t: 'They become stronger', fb: 'An action potential is always the same size. Damage to the myelin changes its speed.' },
      { t: 'They travel backward', fb: 'A message still moves in one direction. Damage to the myelin changes its speed.' }] }
  ];

  /* ---------- The slides ---------- */
  // How a slide is written (lead, pause, wait, a turn's intro, done, fb, questions):
  // lesson-player.js's header. Every text the voice reads is here. Feedback built from
  // the student's own tries (2-6's levels, "You predicted …", the scores) stays in the scene, unspoken.
  // Pauses: a line's pause gives what its cue put on the stage a moment alone before the next line.
  const SLIDES = [
    { id: '1-1', chapter: 1, title: 'A neuron', scene: 'grow', lead: 600, lines: [
      { t: 'This is a neuron, a nerve cell.', wait: true, pause: 300 },   // the cell grows in
      'Neurons are the cells that carry messages through your nervous system.',
      'Everything you think, feel and do begins with neurons sending messages to each other.'] },
    { id: '1-2', chapter: 1, title: 'Glial cells', scene: 'glia', lines: [
      { t: 'Neurons are not alone. The smaller cells around this one are glial cells.', pause: 300 },
      'Glial cells support neurons. They hold neurons in place and insulate them.',
      'They also help neurons communicate, and they carry away waste.'],
      note: '<b>Glial cells:</b> cells that give neurons structure and insulation, help them communicate, and carry away waste' },
    { id: '1-3', chapter: 1, title: 'Where messages come in', scene: 'partsIn', lines: [
      'A neuron has several parts. The branches are called dendrites.',
      { t: 'Dendrites receive messages from other neurons.', pause: 400 },
      'The messages travel to the cell body, which holds the nucleus and keeps the neuron alive.'] },
    { id: '1-4', chapter: 1, title: 'Where the message goes out', scene: 'partsOut', lines: [
      { t: 'The axon is the long fiber that carries the neuron’s own message away from the cell body.', pause: 400 },
      { t: 'Many axons are wrapped in a myelin sheath. This fatty layer insulates the axon and speeds the message along.', pause: 400 },
      'The axon ends in axon terminals, which pass the message on to the next cell.'] },
    { id: '1-5', chapter: 1, title: 'One direction', scene: 'direction', lines: [
      'A message always moves through a neuron in the same direction.',
      { t: 'It comes in at the dendrites, passes through the cell body, and travels down the axon to the axon terminals.', wait: true }] },
    { id: '1-6', chapter: 1, title: 'Name the parts', scene: 'name', lines: [
      'Now name the parts yourself.'],
      turn: { intro: 'Each part is marked with a letter.', prompt: '', custom: true, questions: NAME } },

    { id: '2-1', chapter: 2, title: 'The resting potential', scene: 'rest', lines: [
      { t: 'A neuron’s message is electrical. This graph shows the charge inside the neuron.', pause: 300 },
      'When the neuron is not sending a message, the inside holds a small negative charge.',
      'This charge is called the resting potential.'],
      note: '<b>Resting potential:</b> the small negative charge inside a neuron that is not firing' },
    { id: '2-2', chapter: 2, title: 'A weak message', scene: 'weak', lines: [
      { t: 'The dashed line marks the threshold. The charge must rise this far before the neuron fires.', pause: 400 },
      { t: 'Watch the charge as a weak message arrives from other neurons.', wait: true, pause: 300 },
      'The charge rose a little, but it did not reach the threshold. It fell back, and the neuron did not fire.'],
      note: '<b>Threshold:</b> the level of stimulation a neuron must reach before it fires' },
    { id: '2-3', chapter: 2, title: 'Reaching the threshold', scene: 'fire', lines: [
      { t: 'This time, a stronger message arrives.', wait: true, pause: 500 },
      'The charge reached the threshold, and the neuron fired.',
      'The brief electrical signal that travels down the axon is called an action potential.'],
      note: '<b>Action potential:</b> the brief electrical signal that travels down a neuron’s axon when it fires' },
    { id: '2-4', chapter: 2, title: 'A stronger message', scene: 'predict', lines: [
      'An even stronger message is on its way.'],
      turn: { prompt: 'What will the action potential look like this time?', custom: true,
        done: 'The action potential is the same size as the last one. A stronger message does not make a bigger action potential.' } },
    { id: '2-5', chapter: 2, title: 'All or none', scene: 'allOrNone', lines: [
      { t: 'A neuron either fires completely or does not fire at all. This is the all-or-none principle.', say: 'A neuron either fires completely or does not fire at all. This is the all or none principle.' },
      { t: 'So how does a neuron show that a message is stronger? It fires more often.', wait: true, pause: 300 },
      'A stronger message makes more action potentials, not bigger ones.'],
      note: '<b>All-or-none principle:</b> a neuron fires at full strength or not at all' },
    { id: '2-6', chapter: 2, title: 'Find the threshold', scene: 'find', lines: [
      'Now stimulate the neuron yourself, and find its threshold.'],
      turn: { prompt: 'Set the stimulation, then select Stimulate. Find the weakest setting that makes the neuron fire.', custom: true,
        done: 'You found the threshold. Below it, the neuron does not fire at all. At the threshold and above it, every action potential is the same size.' } },

    { id: '3-1', chapter: 3, title: 'Zoom in', scene: 'zoom', lines: [
      { t: 'Now look inside one short stretch of the axon.', wait: true, pause: 300 },   // the zoom
      { t: 'The minus signs show that the inside of the axon is negative. The plus signs show that the outside is positive.', pause: 300 },
      'This is the resting potential again, seen from inside the axon.'] },
    { id: '3-2', chapter: 3, title: 'Depolarization', scene: 'depol', lines: [
      { t: 'When the neuron fires, positive charge rushes into the axon.', wait: true, pause: 400 },   // the band comes in and stops
      'For a moment, the inside of this stretch is positive. This change is called depolarization.'],
      note: '<b>Depolarization:</b> the inside of a neuron changing from negative toward positive as it fires' },
    { id: '3-3', chapter: 3, title: 'The refractory period', scene: 'refr', lines: [
      { t: 'Behind the action potential, the axon resets to its resting potential.', pause: 300 },
      'While a stretch resets, it can’t fire again. This short wait is called the refractory period.'],
      note: '<b>Refractory period:</b> the short time after a neuron fires when it can’t fire again',
      turn: { intro: 'Try it.', prompt: 'Select Fire. Then select Fire again right away.', custom: true,
        done: 'The neuron can’t fire yet, because this stretch of the axon is still resetting. Once the refractory period is over, it can fire again.' } },
    { id: '3-4', chapter: 3, title: 'Like a wave', scene: 'wave', lines: [
      { t: 'The action potential moves down the axon like a wave. Each stretch that fires sets off the next one.', wait: true, pause: 300 },
      { t: 'It can’t turn back, because the stretch behind it is still in its refractory period.', wait: true }] },

    { id: '4-1', chapter: 4, title: 'Faster with myelin', scene: 'race', lines: [
      'Here are two axons. One is bare, and the other has a myelin sheath.'],
      turn: { prompt: 'The same message starts down both axons at the same moment. Which one will arrive first?', custom: true,
        done: 'The message on the axon with myelin arrived first. Myelin insulates the axon, so the message travels much faster.' } },
    { id: '4-2', chapter: 4, title: 'Multiple sclerosis', scene: 'ms', lines: [
      { t: 'In multiple sclerosis, the myelin sheath breaks down in places.', pause: 400 },
      { t: 'Where the myelin is damaged, the message slows down. Sometimes it does not arrive at all.', wait: true, pause: 300 },
      'This can cause muscle weakness, numbness, and problems with vision and movement.'],
      note: '<b>Multiple sclerosis:</b> a disease in which the myelin sheath breaks down, slowing the messages neurons send' },

    { id: '5-1', chapter: 5, title: 'One action potential, start to finish', scene: 'whole', lines: [
      'Here is one action potential from start to finish. The neuron begins at its resting potential.',
      { t: 'A message arrives, and the charge rises to the threshold.', wait: true, pause: 300 },
      { t: 'The neuron fires. Positive charge rushes in, which is depolarization.', wait: true, pause: 300 },
      { t: 'Then the charge falls, and for a moment the neuron can’t fire again. This is the refractory period.', wait: true, pause: 300 },
      { t: 'Finally, the neuron is back at its resting potential, ready for the next message.', wait: true }] },
    { id: '5-2', chapter: 5, title: 'Quick check', scene: 'quiz', lines: [
      'Check what you’ve learned with six questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '5-3', chapter: 5, title: 'Wrap-up', scene: 'wrap', lines: [
      { t: 'A neuron receives messages at its dendrites and sends its own message down its axon.', wait: true },
      'It fires only when its charge reaches the threshold, and every action potential is the same size.',
      'After it fires, it needs a short refractory period before it can fire again.',
      'Myelin speeds the message along, and damage to the myelin slows it down.'],
      turn: { intro: 'What next.', prompt: 'Go on to The Synapse, stimulate a neuron yourself in Explore, or go through this lesson again.', tag: 'What next?', custom: true } }
  ];
  // The slides, with the words to speak
  NR.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), taking turns: the same ones as Normal Distributions
  NR.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };
  // The folder of a lesson that follows this one ("../name/"): when set, the wrap-up links to it
  const NEXT_LESSON = '../synapse/';

  NR.createLesson = function (dom, opt) {
    const UI = window.APPSYCH_UI, N = window.APPSYCH_NEURO, C = N.cell, clamp = N.clamp, lerp = N.lerp, ease = N.ease;
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const instant = () => reduced.matches;
    const S = N.createStage({ canvas: dom.canvas, wrap: dom.wrap, layouts: NR.LAYOUTS, narrowBelow: 560, maxHeight: opt.maxHeight });
    let v = {}, tweens = {}, timers = [], time = 0, scene = null, slide = null, sceneName = '', swapped = false, dirty = true;
    let pic = {};
    const hooks = { go: null, explore: null, restart: null, wake: null };

    /* ---------- Stage helpers (Skewed Distributions' lesson.js) ---------- */
    const OUT_MS = 300, IN_MS = 350;
    const KICK = u => u * Math.pow(1 - u, 6);
    const CARRY = (function () { let m = Infinity; for (let u = 0.01; u < 0.99; u += 0.01) m = Math.min(m, (1 - ease(u)) / KICK(u)); return m; })();
    let X = null, gone = 0, come = 1;
    function touch() { dirty = true; }
    // lin: the number is a clock (how far a run has got), so it moves evenly, not eased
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
    // A run that is the content itself (a sweep, a message's trip): it plays under reduced motion too
    function run(key, to, ms) {
      const from = v[key] || 0;
      tweens[key] = { from: from, to: to, t: 0, ms: ms, kick: 0, lin: true, lo: Math.min(from, to), hi: Math.max(from, to) };
      touch();
    }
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

    // A step of questions, one at a time (1-6, 5-2). o: count (the word before "1 of 3"), set(Q)
    // (put its picture on the stage), keep (the picture carries on, so set(Q) runs with no
    // change-over), right(Q, then) (what the stage does after the right answer), total (the score's
    // words), review (buttons to the steps that teach what was missed), cls (a class for the
    // choices' box).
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
        const set = function () { if (!o.keep) { v = {}; tweens = {}; pic = {}; } o.set(Q); touch(); };
        if (qi === 0 || o.keep) set(); else { swapped = true; change(set); }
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
        if (o.cls) box.classList.add(o.cls);
        body.insertBefore(box, next);
      };
      const finish = function (fb) {
        api.done(fb + ' ' + o.total(first, list.length));
        if (o.end) o.end();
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
    // A prediction: three buttons, the chosen one stays filled; then(text) runs once
    function predict(body, api, options, then) {
      const r = row(body), note = para(body, 'nr-said');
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

    /* ---------- 1. The whole neuron (chapter 1, and the wrap-up) ---------- */
    const IDS = ['dend', 'soma', 'axon', 'my', 'term'], GT = 5.8;
    // The cell grows in over GT seconds: body, dendrites, axon, myelin, terminals
    function growth(t) {
      const g = (t0, d) => ease((t - t0) / d);
      return { soma: g(.3, .7), dend: 300 * g(.9, 1.9), axon: g(2.6, 1.4), my: C.MY.map((_, k) => g(3.8 + k * .17, .45)), term: 140 * g(4.8, 1) };
    }
    const pick = pre => { const o = {}; IDS.forEach(function (id) { o[id] = v[pre + id] || 0; }); return o; };
    function drawNeuron(c, K) {
      NR.drawCell(c, K, { g: (v.gt == null ? GT : v.gt) >= GT ? null : growth(v.gt || 0), dim: pick('dim_'), labels: pick('lab_'), labelA: v.labA == null ? 1 : v.labA,
        letters: pick('let_'), named: pick('nam_'), glia: v.glia || 0, gliaLab: v.gliaLab || 0, gliaA: v.gliaA == null ? 1 : v.gliaA,
        msg: v.msg == null ? -1 : v.msg, arrow: v.arrow || 0, arrowText: v.arrowT || 0 });
    }
    // One part in full, the rest faded back
    function focus(id) { IDS.forEach(function (p) { tw('dim_' + p, p === id ? 0 : .72, 500); }); }
    const label = id => tw('lab_' + id, 1, 1300, true);
    // What the picture holds at the end of each step, for a step opened on its own
    function partsDone(ids, lit) {
      const o = { gt: GT, labA: 1 };
      ids.forEach(function (id) { o['lab_' + id] = 1; });
      if (lit) IDS.forEach(function (p) { o['dim_' + p] = p === lit ? 0 : .72; });
      return o;
    }
    // Slowed so the message is in each part about when the voice names it (1-5's second line)
    function message() { v.msg = 0; run('msg', 3.2, 6000); }

    /* ---------- 2. The graph (chapter 2, 5-1 and two quiz questions) ---------- */
    const RATE = .8;        // the graph's clock against the lesson's: a sweep takes about 4 s
    function drawGraph(c, K) {
      NR.drawFire(c, K, { a0: 1, peak: v.peak || 0, thr: v.thr || 0, rest: v.restLine == null ? 1 : v.restLine, evs: pic.evs || [], evA: v.evA == null ? 1 : v.evA,
        lab: { rest: v.lRest || 0, thr: v.lThr || 0, ap: v.lAp == null ? 1 : v.lAp, dep: v.lDep || 0, refr: v.lRefr || 0 } });
    }
    function stim(k, extra) {
      const ev = Object.assign({ k: k, fire: NR.fires(k), tau: 0, live: true }, extra || {});
      pic.evs = (pic.evs || []).concat([ev]);
      if (pic.evs.length > 3) pic.evs.shift();
      touch();
      return ev;
    }
    const doneEv = (k, extra) => Object.assign({ k: k, fire: NR.fires(k), tau: 99 }, extra || {});
    // The newest event runs on the stage clock until its sweep and its trip down the axon are over
    function tickEvs(dt) {
      const e = (pic.evs || [])[pic.evs ? pic.evs.length - 1 : 0];
      if (!e || !e.live) return false;
      e.tau += dt / 1000 * RATE; touch();
      const busy = e.tau < NR.busyFor(e);
      if (e.tau > Math.max(NR.SWEEP, NR.busyFor(e)) + .05) { e.live = false; e.tau = 99; }
      return busy;
    }
    const graphBase = o => Object.assign({ restLine: 1, lRest: 1, evA: 1 }, o || {});

    /* ---------- 3. Inside the axon (chapter 3 and two quiz questions) ---------- */
    const newest = () => { const b = pic.bands || []; return b[b.length - 1] || null; };
    function drawAxon(c, K) {
      const b = newest();
      NR.drawTube(c, K, { z: v.z == null ? 1 : v.z, box: v.box || 0, cellA: v.cellA || 0, a: v.a == null ? 1 : v.a, ga: v.ga == null ? 1 : v.ga,
        bands: pic.bands || [], bandA: v.bandA == null ? 1 : v.bandA, names: { rest: v.nRest || 0, dep: v.nDep || 0, refr: v.nRefr || 0 }, namesA: v.namesA == null ? 1 : v.namesA,
        arrow: (v.arrow || 0) * (b ? clamp(b.flow * 1.4) : 0), back: v.back || 0, inset: v.inset == null ? 1 : v.inset });
    }
    const tubeBase = o => Object.assign({ z: 1, cellA: 0, a: 1, ga: 1, inset: 1, namesA: 1, bandA: 1 }, o || {});
    const holdAt = () => NR.TUBE.hold(S.geom());
    const parked = () => ({ x: holdAt() + 4, flow: 0, hold: true });
    function launch(hold) { pic.bands = (pic.bands || []).concat([{ x: -30, flow: 1, hold: !!hold }]); touch(); }
    // Each band moves at one speed; one that is to stop (hold) eases to a halt at the layout's
    // hold point. A band is gone once its refractory stretch has left the stage.
    function tickBand(dt) {
      const T = NR.TUBE, W = S.geom().W;
      let busy = false;
      (pic.bands || []).forEach(function (b) {
        const stop = b.hold && b.x >= holdAt();
        b.flow += ((stop ? 0 : 1) - b.flow) * Math.min(1, dt / 1000 * 5);
        if (stop && b.flow < .02) { b.flow = 0; return; }
        b.x += dt / 1000 * T.SPEED * b.flow; touch();
        if (b.hold || b.x < W + 20) busy = true;      // busy until it stops, or until its front has left
      });
      if (pic.bands) pic.bands = pic.bands.filter(b => b.x - T.BAND - T.REFR <= W + 40);
      return busy;
    }
    // The start of this stretch is still resetting
    const resetting = () => (pic.bands || []).some(b => b.x - NR.TUBE.BAND - NR.TUBE.REFR < 0);

    /* ---------- 4. The race (chapter 4 and a quiz question) ---------- */
    function drawRows(c, K) {
      const rows = (pic.rows || []).map(function (r, i) { return Object.assign({}, r, { lit: v['lit' + i] || 0, tagA: v['tag' + i] || 0, msgA: r.msgA }); });
      NR.drawRace(c, K, { a: 1, rows: rows, start: v.start || 0 });
    }
    // Each message moves at its row's speed for where it is; done(i) once as each arrives or dies
    function tickRace(dt) {
      let busy = false;
      (pic.rows || []).forEach(function (r, i) {
        if (!(r.s >= 0) || r.over) return;
        r.s += dt / 1000 * NR.raceSpeed(r, r.s); busy = true; touch();
        if (r.failAt) { r.msgA = 1 - ease((r.s - r.failAt) / .1); if (r.msgA <= 0) { r.over = true; r.s = -1; if (pic.onEnd) pic.onEnd(i, false); } }
        else if (r.s >= 1) { r.over = true; r.s = -1; if (pic.onEnd) pic.onEnd(i, true); }
      });
      return busy;
    }
    // A terminal's flash as a message arrives (bigger at the race's finish, a key moment)
    function flash(i) { if (instant()) return; tw('lit' + i, 1, 220); after(240, function () { tw('lit' + i, 0, 700); }); }
    const DAMAGE = [0, .85, 0, .85, .45];

    /* ---------- Scenes ---------- */
    // keeps lists only the scenes a scene follows going forward: any other way in (Back, the step
    // menu) is an ordinary change-over, so no scene has to undo a later one's picture
    // The cell, grown: one that was still growing when the student went on finishes quickly
    function grown(carry, old) { v.gt = GT; if (carry && old.gt < GT) { v.gt = old.gt; tw('gt', GT, 500, true); } }
    const have = ids => ids.forEach(function (id) { if ((v['lab_' + id] || 0) < 1) tw('lab_' + id, 1, 500, true); });
    const SCENES = {
      // 1-1: the cell grows in as the voice names it
      grow: {
        legend: [], draw: drawNeuron,
        enter: function () { v.gt = instant() ? GT : 0; },
        cue: function (i) { if (i === 0 && v.gt < GT) tw('gt', GT, GT * 1000, true); }
      },
      // 1-2: glial cells appear in the gaps around it, then their name
      glia: {
        keeps: ['grow'], legend: [], draw: drawNeuron, back: { gliaA: 0, glia: 0 },
        enter: function (carry, old) { grown(carry, old); v.gliaA = 1; },
        cue: function (i) { if (i === 0) { tw('glia', 1, 1500); after(1100, function () { tw('gliaLab', 1, 1300, true); }); } }
      },
      // 1-3: the dendrites, then the cell body, each in full while the rest stays faded back
      partsIn: {
        keeps: ['grow', 'glia'], legend: [], draw: drawNeuron,
        enter: function (carry, old) { grown(carry, old); v.labA = 1; },
        cue: function (i) { if (i === 0) { focus('dend'); label('dend'); } if (i === 2) { focus('soma'); label('soma'); } }
      },
      // 1-4: the axon, the myelin sheath, the axon terminals, the same way. Nothing is taken back
      // from 1-3: the cell body simply goes back as the axon comes up.
      partsOut: {
        keeps: ['partsIn'], legend: [], draw: drawNeuron,
        enter: function (carry, old) { Object.assign(v, carry ? old : partsDone(['dend', 'soma'], 'soma')); have(['dend', 'soma']); },
        cue: function (i) { const id = ['axon', 'my', 'term'][i]; focus(id); label(id); }
      },
      // 1-5: everything in full; one message runs in at a dendrite and out at the terminals
      direction: {
        keeps: ['partsOut'], legend: ['msg'], draw: drawNeuron, back: { labA: 0, arrow: 0, arrowT: 0 },
        enter: function (carry, old) { Object.assign(v, carry ? old : partsDone(IDS, 'term')); have(IDS); },
        cue: function (i) {
          if (i === 0) IDS.forEach(function (p) { tw('dim_' + p, 0, 500); });
          if (i === 1) { message(); after(5000, function () { tw('arrow', 1, 800); after(600, function () { tw('arrowT', 1, 400); }); }); }
        },
        tick: () => v.msg != null && v.msg > 0 && v.msg < 3.2
      },
      // 1-6: lettered parts; the right answer's letter gets its name
      name: {
        keeps: ['direction'], legend: [], draw: drawNeuron,
        enter: function () { v.gt = GT; },
        cue: function (i) { if (i === 0) IDS.forEach(function (p, k) { after(k * 140, function () { tw('let_' + p, 1, 400); }); }); },
        turn: function (body, api, t) {
          IDS.forEach(function (p) { if (!v['let_' + p]) tw('let_' + p, 1, 400); });
          return questions(body, api, t.questions, { count: 'Part', keep: true, cls: 'nr-letters', next: 'Next part', set: function () {},
            right: function (Q, fin) { tw('nam_' + Q.part, 1, 400); fin(); },
            end: function () { IDS.forEach(function (p) { if (!v['nam_' + p]) tw('nam_' + p, 1, 400); }); },
            total: (n, of) => 'You named ' + n + ' of ' + of + ' on the first try.' });
        }
      },

      // 2-1: the neuron above a graph of its charge; the line draws across at rest, then its name
      rest: {
        legend: ['thr'], draw: drawGraph,
        enter: function () { pic.evs = []; v.restLine = instant() ? 1 : 0; },
        cue: function (i) { if (i === 0) tw('restLine', 1, 1400); if (i === 2) tw('lRest', 1, 400); }
      },
      // 2-2: the threshold line draws in, then a weak message: the charge rises and falls back
      weak: {
        keeps: ['rest'], legend: ['msg', 'thr'], draw: drawGraph, tick: tickEvs,
        enter: function (carry) { Object.assign(v, graphBase()); if (!carry) pic.evs = []; },
        cue: function (i) { if (i === 0) { tw('thr', 1, 900); after(700, function () { tw('lThr', 1, 400); }); } if (i === 1) after(900, function () { stim(.34); }); }
      },
      // 2-3: a stronger message reaches the threshold, and the neuron fires (a key moment: the
      // spike, and the action potential running down the axon)
      fire: {
        keeps: ['weak'], legend: ['msg', 'thr', 'refr'], draw: drawGraph, tick: tickEvs,
        enter: function (carry) { Object.assign(v, graphBase({ thr: 1, lThr: 1 })); if (!carry) pic.evs = [doneEv(.34)]; },
        cue: function (i) { if (i === 0) stim(.7); }
      },
      // 2-4: predict, then an even stronger message; the last sweep is ghosted behind the new one
      predict: {
        keeps: ['fire'], legend: ['msg', 'thr', 'refr'], draw: drawGraph, tick: tickEvs, back: { peak: 0 },
        enter: function (carry) { Object.assign(v, graphBase({ thr: 1, lThr: 1 })); if (!carry) pic.evs = [doneEv(.34), doneEv(.7)]; },
        cue: function () {},
        turn: function (body, api) {
          let ev = null, fin = false;
          const go = function () { ev = stim(1); hooks.wake(); };
          tw('peak', 1, 700);      // the last one's height, marked, so the new one can be compared with it
          predict(body, api, ['Bigger', 'The same size', 'Smaller'], go);
          this.sync = function () { if (ev && !ev.live && !fin) { fin = true; api.done(1, { opener: false }); } };
          return { auto: function () { const b = body.querySelector('.ls-actions .btn'); if (!ev) b.click(); if (ev) { ev.live = false; ev.tau = 99; touch(); } } };
        },
        leave: function () { this.sync = null; }
      },
      // 2-5: the principle named; then three action potentials in a row, all the same size
      allOrNone: {
        keeps: ['predict'], legend: ['msg', 'thr', 'refr'], draw: drawGraph, tick: tickEvs, back: { evA: 0 },
        enter: function (carry) { Object.assign(v, graphBase({ thr: 1, lThr: 1 })); if (!carry) pic.evs = [doneEv(.7), doneEv(1)]; },
        cue: function (i) { if (i === 1) after(2200, function () { stim(1, { train: 3, gap: 1 }); }); }   // as the voice answers its own question
      },
      // 2-6: the student sets the stimulation and finds the weakest level that fires the neuron
      find: {
        keeps: ['allOrNone'], legend: ['msg', 'thr', 'refr'], draw: drawGraph, tick: tickEvs,
        enter: function () { Object.assign(v, graphBase({ thr: 1, lThr: 1 })); pic.evs = []; },
        cue: function () {},
        turn: function (body, api) {
          const TOP = Math.round(NR.TH * 10);      // the weakest level that fires
          let lowFire = 99, highMiss = 0, fin = false, ev = null;
          const lab = document.createElement('label');
          lab.className = 'nr-range';
          lab.innerHTML = '<span class="nr-range-name">Stimulation: level <output>3</output></span><span class="nr-range-row"><i>Weak</i><input type="range" min="1" max="10" step="1" value="3"><i>Strong</i></span>';
          body.appendChild(lab);
          const inp = lab.querySelector('input'), out = lab.querySelector('output'), r = row(body), go = button(r, 'Stimulate'), msg = para(body, 'nr-status');
          msg.setAttribute('role', 'status');
          inp.addEventListener('input', function () { out.textContent = inp.value; });
          api.nudge(go);
          const judge = function () {
            if (fin || lowFire !== TOP || highMiss !== TOP - 1) return;
            fin = true; go.disabled = true; inp.disabled = true; msg.hidden = true;
            api.done(1);
          };
          go.addEventListener('click', function () {
            if (ev && ev.live && ev.tau < NR.busyFor(ev)) return;
            const n = +inp.value;
            ev = stim(n / 10); go.disabled = true; hooks.wake();
          });
          this.sync = function () {
            if (!ev || fin || !go.disabled || (ev.live && ev.tau < NR.busyFor(ev))) return;
            const n = Math.round(ev.k * 10);
            go.disabled = false;
            if (ev.fire) lowFire = Math.min(lowFire, n); else highMiss = Math.max(highMiss, n);
            msg.textContent = ev.fire
              ? 'Level ' + n + ': the neuron fired.' + (lowFire === TOP && highMiss !== TOP - 1 ? ' Check that the level just below it doesn’t.' : lowFire > TOP ? ' Is there a weaker level that still works?' : '')
              : 'Level ' + n + ': below the threshold. The neuron did not fire.' + (lowFire === TOP && highMiss !== TOP - 1 ? ' Try the level just below ' + TOP + '.' : ' Try a stronger level.');
            judge();
          };
          return { auto: function () { lowFire = TOP; highMiss = TOP - 1; if (ev) { ev.live = false; ev.tau = 99; } pic.evs = [doneEv((TOP - 1) / 10), doneEv(TOP / 10)]; touch(); judge(); } };
        },
        leave: function () { this.sync = null; }
      },

      // 3-1: from the whole neuron into a bare stretch of axon; then the signs, then the name
      zoom: {
        legend: ['pos', 'neg'], draw: drawAxon, back: { nRest: 0 },
        enter: function () { Object.assign(v, instant() ? tubeBase({ ga: 0 }) : { z: 0, cellA: 1, a: 0, ga: 0, inset: 0, namesA: 1, bandA: 1 }); pic.bands = []; },
        cue: function (i) {
          if (i === 0 && v.z < 1) {
            tw('box', 1, 600);
            after(900, function () { tw('z', 1, 1400); tw('box', 0, 500); });
            after(1400, function () { tw('cellA', 0, 800); tw('a', 1, 900); });
            after(2500, function () { tw('inset', 1, 600); });
          }
          if (i === 1) tw('ga', 1, 700);
          if (i === 2) tw('nRest', 1, 1200, true);
        }
      },
      // 3-2: the band of positive charge comes in and stops to be named
      depol: {
        keeps: ['zoom'], legend: ['pos', 'neg', 'refr'], draw: drawAxon, tick: tickBand,
        enter: function () { Object.assign(v, tubeBase()); pic.bands = []; },
        cue: function (i) { if (i === 0) launch(true); if (i === 1) tw('nDep', 1, 1200, true); }
      },
      // 3-3: the stretch behind the band is named; then the student fires twice in a row
      refr: {
        keeps: ['depol'], legend: ['pos', 'neg', 'refr'], draw: drawAxon, tick: tickBand, back: { namesA: 0, bandA: 0 },
        enter: function (carry) { Object.assign(v, tubeBase({ nDep: 1 })); if (!carry || !newest()) pic.bands = [parked()]; },
        cue: function (i) { if (i === 1) tw('nRefr', 1, 1200, true); },
        turn: function (body, api) {
          let fin = false, shots = 0;
          tw('namesA', 0, 400);
          (pic.bands || []).forEach(function (b) { b.hold = false; });      // the stopped band moves on
          const r = row(body), go = button(r, 'Fire'), msg = para(body, 'nr-status');
          msg.setAttribute('role', 'status');
          api.nudge(go);
          go.addEventListener('click', function () {
            hooks.wake();
            if (resetting()) {
              if (!fin) { fin = true; msg.hidden = true; api.done(1, { opener: false }); }
              else msg.textContent = 'Not yet: this stretch is still resetting.';
              return;
            }
            launch(false); shots++;
            if (fin) { msg.hidden = false; msg.textContent = 'It fired: the refractory period was over.'; }
            else if (shots > 1) msg.textContent = 'It fired, because the last one had finished resetting. Select Fire twice in a row, without waiting.';
          });
          return { auto: function () { if (!fin) { launch(false); go.click(); } } };
        }
      },
      // 3-4: the band runs the length of the axon; then one stops, with the way back crossed out
      wave: {
        keeps: ['refr'], legend: ['pos', 'neg', 'refr'], draw: drawAxon, tick: tickBand,
        enter: function () { Object.assign(v, tubeBase()); pic.bands = []; },
        cue: function (i) {
          if (i === 0) { launch(false); tw('arrow', 1, 500); }
          if (i === 1) { launch(true); tw('arrow', 1, 500); this.sync = function () { const b = newest(); if (b && b.hold && b.flow === 0 && !v.back) { tw('back', 1, 500); tw('nRefr', 1, 1200, true); } }; }
        },
        leave: function () { this.sync = null; }
      },

      // 4-1: two axons, one bare and one with myelin; predict, then the race (its finish is a key moment)
      race: {
        legend: ['msg', 'my'], draw: drawRows, tick: tickRace,
        enter: function () { pic.rows = [{ label: 'Bare axon', my: null, s: -1 }, { label: 'Axon with a myelin sheath', my: [0, 0, 0, 0, 0], s: -1 }]; v.start = instant() ? 1 : 0; },
        cue: function (i) { if (i === 0) tw('start', 1, 700); },
        turn: function (body, api) {
          let left = 2, fin = false;
          if (!v.start) tw('start', 1, 700);
          const finish = function () { if (!fin) { fin = true; api.done(1, { opener: false }); } };
          pic.onEnd = function (i) {
            flash(i);
            if (left === 2) { pic.rows[i].tag = 'Arrived first'; tw('tag' + i, 1, 400); }
            if (--left === 0) after(500, finish);
          };
          const go = function () { pic.rows.forEach(function (r) { r.s = 0; r.over = false; }); touch(); hooks.wake(); };
          predict(body, api, ['The bare axon', 'The axon with myelin', 'They will tie'], go);
          return { auto: function () {
            if (fin) return;
            const b = body.querySelector('.ls-actions .btn'); if (!b.disabled && !b.parentNode.dataset.done) b.click();
            pic.rows.forEach(function (r) { r.s = -1; r.over = true; }); pic.rows[1].tag = 'Arrived first'; v.tag1 = 1; left = 0; touch(); finish();
          } };
        },
        leave: function () { pic.onEnd = null; }
      },
      // 4-2: the sheath breaks up in places; the same message slows there and dies out
      ms: {
        legend: ['msg', 'my'], draw: drawRows, tick: tickRace,
        enter: function () {
          pic.rows = [{ label: 'Healthy myelin', my: [0, 0, 0, 0, 0], s: -1 }, { label: 'Damaged myelin', my: [0, 0, 0, 0, 0], s: -1 }];
          v.start = 1; v.dmg = 0;
        },
        sync: function () { const d = v.dmg || 0; if (pic.rows && pic.rows[1]) pic.rows[1].my = DAMAGE.map(x => x * d); },
        cue: function (i) {
          if (i === 0) tw('dmg', 1, 1400);
          if (i === 1) {
            if (!v.dmg) v.dmg = 1;
            pic.rows.forEach(function (r) { r.s = 0; r.over = false; r.msgA = 1; }); pic.rows[1].failAt = .66;
            pic.onEnd = function (k, ok) { const r = pic.rows[k]; if (ok) flash(k); r.tag = ok ? 'Arrived' : 'Did not arrive'; tw('tag' + k, 1, 400); };
            touch();
          }
        },
        leave: function () { pic.onEnd = null; }
      },

      // 5-1: one action potential, a line at a time; each term lights as the sweep reaches it
      whole: {
        legend: ['msg', 'thr', 'refr'], draw: drawGraph,
        enter: function () { Object.assign(v, graphBase({ thr: 1, lThr: .35, lRest: .35, lAp: 0, tau: 0 })); pic.evs = []; },
        sync: function () { const e = pic.evs && pic.evs[0]; if (e) e.tau = v.tau || 0; },
        cue: function (i) {
          if (i === 0) tw('lRest', 1, 400);
          if (i === 1) { pic.evs = [{ k: .7, fire: true, tau: 0 }]; run('tau', .5, 1500); tw('lRest', .35, 400); tw('lThr', 1, 400); }
          if (i === 2) { run('tau', .64, 700); tw('lThr', .35, 400); tw('lDep', 1, 400); }
          if (i === 3) { run('tau', 1.75, 2600); after(500, function () { tw('lRefr', 1, 400); }); }
          if (i === 4) { run('tau', NR.SWEEP, 1700); tw('lRest', 1, 400); }
        },
        tick: () => !!tweens.tau
      },
      // 5-2: the quick check; each question has its own picture
      quiz: {
        legend: ['msg', 'thr'],
        enter: function () { this.set(QUIZ[0]); },
        set: function (Q) {
          this.kind = Q.pic;
          if (Q.pic === 'cell') Object.assign(v, { gt: GT });
          if (Q.pic === 'sub') { Object.assign(v, graphBase({ thr: 1, lThr: 1 })); pic.evs = [doneEv(.4)]; }
          if (Q.pic === 'two') { Object.assign(v, graphBase({ thr: 1, lThr: 1, lAp: 0, lRest: 0 })); pic.evs = [doneEv(1, { train: 2, gap: 1.5 })]; }
          if (Q.pic === 'tube') { Object.assign(v, tubeBase({ inset: 0 })); pic.bands = []; }
          if (Q.pic === 'band') { Object.assign(v, tubeBase({ inset: 0 })); pic.bands = [parked()]; }
          if (Q.pic === 'ms') { pic.rows = [{ label: 'Healthy myelin', my: [0, 0, 0, 0, 0], s: -1 }, { label: 'Damaged myelin', my: DAMAGE, s: -1 }]; v.start = 0; }
          legend({ cell: [], sub: ['thr'], two: ['thr'], tube: ['pos', 'neg'], band: ['pos', 'neg', 'refr'], ms: ['my'] }[Q.pic]);
        },
        draw: function (c, K) { const k = this.kind; (k === 'cell' ? drawNeuron : k === 'sub' || k === 'two' ? drawGraph : k === 'ms' ? drawRows : drawAxon)(c, K); },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Question', set: Q => me.set(Q), review: true,
            total: (n, of) => 'You answered ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },
      // 5-3: the whole neuron with its parts named; one last message runs through it
      wrap: {
        legend: ['msg'], draw: drawNeuron,
        enter: function () { Object.assign(v, partsDone(IDS)); },
        cue: function (i) { if (i === 0) message(); },
        tick: () => v.msg != null && v.msg > 0 && v.msg < 3.2,
        turn: function (body) {
          const r = row(body);
          button(r, 'Open Explore').addEventListener('click', () => hooks.explore());
          if (NEXT_LESSON) { const a = document.createElement('a'); a.className = 'btn alt'; a.href = NEXT_LESSON; a.textContent = 'Continue to The Synapse'; r.appendChild(a); }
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
          if (carry) Object.keys(tweens).forEach(function (k) { if (k !== 'gt') v[k] = tweens[k].to; });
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
        if (scene && scene.tick && dt > 0 && scene.tick(dt)) moving = true;
        if (scene && scene.sync) scene.sync();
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
