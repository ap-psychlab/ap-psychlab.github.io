/* The Synapse — the lesson: every step's words (SLIDES; this file owns them) and the scenes that
 * illustrate them. APPSYCH_SYNAPSE.createLesson(dom, opt) returns { chapters, slides, stage, hooks,
 * resize(), setLook(id), redraw() }; script.js hands the first three to the player
 * (shared/lesson-player.js, whose header says what a lesson supplies).
 *
 * How the lesson goes:
 * - One run of the synapse (stage.js) is played a stage at a time through 1-2, 1-3 and 1-4.
 * - 2-3 asks for a prediction twice, with different mixes. A prediction has no opener ("Good job")
 *   before its conclusion.
 * - In chapter 3 each drug is the same synapse with one thing changed. The mark "No drug" on the
 *   next neuron's track shows how far the charge moved without it.
 * - An example drug is described by what it does at the receptor sites or the reuptake channels.
 *
 * A slide names a scene (SCENES). A scene has enter(carry, old) (set the stage for the slide's
 * first moment; carry: the last slide's picture is still there, and old holds its numbers),
 * cue(i) (what happens as narration line i starts), draw(c, K) (one frame, through stage.js's
 * pictures), and where needed sync(), leave() and turn(body, api, t) (a custom Your turn).
 *
 * Animation: v holds a scene's numbers (a label's progress, a run's tau). tw(key, to, ms) eases
 * one, run(key, to, ms) moves one evenly, after(ms, fn) runs something later, and all run on the
 * stage clock (tick(dt), driven by the player), so pausing the lesson pauses the stage. pic holds
 * what a picture is made of besides numbers; a scene that carries on keeps it. The stage is drawn
 * only when something has changed (dirty).
 *
 * Motion: nothing pops in or vanishes; every fade uses the even curve. Between slides the old
 * picture fades out (OUT_MS), the new one is set and fades in (IN_MS), and the player holds line 1
 * until that is done. A scene that carries on the last slide's picture says so (keeps: the scenes
 * it can follow): then only what that scene lists under back is taken back, and the picture never
 * leaves. A slide opened while the lesson is paused is set at once.
 * Under reduced motion every fade, growth and zoom is set at once, a run steps from the end of one
 * stage to the next with nothing drifting, and the hand is lifted at once. A message still travels.
 * Key moments (the only livelier motion): the first release (1-2), the answers in 2-3, the hand
 * pulling away (4-2).
 *
 * The stage keeps one height on every slide, so the controls under it don't move.
 */
(function () {
  'use strict';
  const SY = window.APPSYCH_SYNAPSE = window.APPSYCH_SYNAPSE || {};

  const CHAPTERS = ['Across the gap', 'Excite or inhibit', 'Changing the synapse', 'Neurons working together', 'Review'];

  /* ---------- Questions (they live only here, not in questions.js) ---------- */
  // 1-5: the four events, in order. hint: what a wrong pick gets while this event is the next one.
  const EVENTS = [
    { id: 'arrive', t: 'The action potential arrives', to: 1.2 },
    { id: 'release', t: 'Neurotransmitters are released', to: 2.4 },
    { id: 'bind', t: 'Neurotransmitters bind to receptor sites', to: 3.8 },
    { id: 'reuptake', t: 'Reuptake', to: 8.4 }
  ];
  const SHOWN = [2, 0, 3, 1];       // the order the buttons are in
  // 3-4: which drug is it? Each question's picture is its drug at work.
  const DRUGS = [
    { q: 'What is the most specific name for the drug in this synapse?', add: 'antagonist', choices: [
      { t: 'An agonist', fb: 'An agonist would act like the neurotransmitter. Here, the charge moves only a little.' },
      { t: 'An antagonist', ok: true, fb: 'Correct. The drug blocks most of the receptor sites, so the message has little effect.' },
      { t: 'A reuptake inhibitor', fb: 'Look at where the drug sits. The channels for reuptake are open.' }] },
    { q: 'What about this one?', add: 'inhibitor', choices: [
      { t: 'An agonist', fb: 'This drug does make the neurotransmitter’s effect stronger, but a more specific name says how. Look at where the drug sits.' },
      { t: 'An antagonist', fb: 'An antagonist blocks receptor sites. Here, they are all open.' },
      { t: 'A reuptake inhibitor', ok: true, fb: 'Correct. The drug blocks most of the channels, so more neurotransmitters stay in the synapse.' }] },
    { q: 'And this last one?', add: 'agonist', choices: [
      { t: 'An agonist', ok: true, fb: 'Correct. The drug acts like the neurotransmitter at the receptor sites.' },
      { t: 'An antagonist', fb: 'An antagonist would stop the message. Here, the charge reaches the threshold.' },
      { t: 'A reuptake inhibitor', fb: 'The channels for reuptake are open. Look at the receptor sites.' }] }
  ];
  // 4-3: name the neurons. A wrong letter gets the question's hint, then another try.
  const LETTERS = ['A', 'B', 'C'];
  const letterChoices = (ok, hint, why, say) => LETTERS.map((t, k) => k === ok ? { t: t, ok: true, fb: why, fbSay: say } : { t: t, fb: hint });
  const NAME = [
    { q: 'Which one is the interneuron?', say: 'Which one is the [interneuron](/ˌɪntəɹnˈʊɹˌɑn/)?', part: 'inter', choices: letterChoices(1, 'Look for the neuron that is entirely inside the spinal cord.', 'Correct. Neuron B is the interneuron. It connects the other two inside the spinal cord.', 'Neuron B is the [interneuron](/ˌɪntəɹnˈʊɹˌɑn/). It connects the other two inside the spinal cord.') },
    { q: 'Which one is the sensory neuron?', part: 'sens', choices: letterChoices(0, 'Look for the neuron that starts in the skin.', 'Correct. Neuron A is the sensory neuron. It carries the message from the skin to the spinal cord.') },
    { q: 'Which one is the motor neuron?', part: 'motor', choices: letterChoices(2, 'Look for the neuron that ends at the muscle.', 'Correct. Neuron C is the motor neuron. It carries the message out to the muscle.') }
  ];
  // 5-1: the quick check
  const QUIZ = [
    { q: 'How does a message get from one neuron to the next?', pic: 'gap', review: '1-2', choices: [
      { t: 'The electrical signal jumps across the synapse', fb: 'The electrical signal stops at the end of the axon. Something else crosses the synapse.' },
      { t: 'Neurotransmitters cross the synapse', ok: true, fb: 'Correct. The sending neuron releases neurotransmitters, and they cross the synapse.' },
      { t: 'The two neurons touch for a moment', fb: 'Neurons don’t touch. There is always a gap between them.' },
      { t: 'The vesicles travel to the next neuron', fb: 'Vesicles stay in the sending neuron. They only release what is inside them.' }] },
    { q: 'Look at the next neuron’s charge. What kind of neurotransmitter was released?', pic: 'inh', review: '2-2', choices: [
      { t: 'Excitatory', fb: 'An excitatory neurotransmitter moves the charge toward the threshold.' },
      { t: 'Inhibitory', ok: true, fb: 'Correct. The charge moved away from the threshold, so the neuron is less likely to fire.' }] },
    { q: 'After a message, the sending neuron takes its leftover neurotransmitters back in. What is this called?', pic: 'reup', review: '1-4', choices: [
      { t: 'Reuptake', ok: true, fb: 'Correct. Reuptake clears the synapse for the next message.' },
      { t: 'Release', fb: 'Release is when the neurotransmitters leave the vesicles.' },
      { t: 'A reflex arc', fb: 'A reflex arc is a path through three neurons.' },
      { t: 'Binding', fb: 'Binding is when neurotransmitters attach to the receptor sites.' }] },
    { q: 'Ana takes a medicine for depression. It keeps her neurons from taking back most of their serotonin. What is the most specific name for this kind of drug?', pic: 'rei', review: '3-3', choices: [
      { t: 'An agonist', fb: 'It does increase serotonin’s effect, but a more specific name says how. This medicine affects reuptake.' },
      { t: 'An antagonist', fb: 'An antagonist blocks the receptor sites. This medicine affects reuptake.' },
      { t: 'A reuptake inhibitor', ok: true, fb: 'Correct. It blocks reuptake, so more serotonin stays in the synapse.' }] },
    { q: 'A drug attaches to most of the receptor sites, so an excitatory neurotransmitter can’t bind there. What is the result?', pic: 'ant', review: '3-2', choices: [
      { t: 'The next neuron is more likely to fire', fb: 'With most of the sites blocked, little of the message gets through.' },
      { t: 'The message has little or no effect', ok: true, fb: 'Correct. The drug is an antagonist. It blocks the message.' },
      { t: 'Reuptake stops', fb: 'Reuptake happens at the sending neuron. This drug is at the receptor sites.' }] },
    { q: 'Marcus steps on a sharp shell, and his foot jerks up before he feels any pain. Why does he move first?', pic: 'arc', review: '4-2', choices: [
      { t: 'His brain decided to move his foot', fb: 'His foot moved before the message had reached his brain.' },
      { t: 'The message turned around in his spinal cord', ok: true, fb: 'Correct. In a reflex arc, the spinal cord answers before the message has reached the brain.' },
      { t: 'His motor neurons felt the shell', fb: 'Motor neurons carry messages out to the muscles. Sensory neurons carry messages in.' }] }
  ];

  /* ---------- The slides ---------- */
  // How a slide is written (lead, pause, wait, a turn's intro, done, fb, questions):
  // lesson-player.js's header; a say or fbSay changes only what the voice reads, and a word there
  // followed by (/…/) is spelled out in sounds. Every text the voice reads is here. Feedback built from the
  // student's own tries ("You predicted …", the scores) stays in the scene, unspoken.
  const SLIDES = [
    { id: '1-1', chapter: 1, title: 'Where the message stops', scene: 'pair', lines: [
      { t: 'A message travels down a neuron until it reaches the axon terminals, at the end of the axon.', wait: true, pause: 300 },
      { t: 'Look closely at the place where two neurons meet. They don’t touch.', wait: true, pause: 300 },
      'The tiny gap between them is called a synapse.'],
      note: '<b>Synapse:</b> the tiny gap between the end of one neuron and the next cell' },
    { id: '1-2', chapter: 1, title: 'Release', scene: 'release', lines: [
      { t: 'The electrical signal can’t cross the gap. To send the message on, the neuron uses chemicals called neurotransmitters.', pause: 300 },
      { t: 'The neurotransmitters wait in small sacs called vesicles.', pause: 300 },
      { t: 'When the action potential arrives, the vesicles release their neurotransmitters into the synapse.', wait: true }],
      note: '<b>Neurotransmitter:</b> a chemical messenger that crosses the synapse to the next cell' },
    { id: '1-3', chapter: 1, title: 'Receptor sites', scene: 'bind', lines: [
      { t: 'The neurotransmitters cross the synapse to the next neuron.', wait: true, pause: 300 },
      { t: 'There, some of them bind to receptor sites. A neurotransmitter fits its receptor site the way a key fits a lock.', pause: 300 },
      'Now the message has reached the next neuron.'],
      note: '<b>Receptor site:</b> a place on the next neuron where a neurotransmitter can bind' },
    { id: '1-4', chapter: 1, title: 'Reuptake', scene: 'reuptake', lines: [
      { t: 'The neurotransmitters soon let go and drift back into the synapse.', wait: true, pause: 300 },
      { t: 'Then the sending neuron takes the leftover neurotransmitters back in. This is called reuptake.', wait: true, pause: 300 },
      'Reuptake clears the synapse, so it is ready for the next message.'],
      note: '<b>Reuptake:</b> the sending neuron taking leftover neurotransmitters back in' },
    { id: '1-5', chapter: 1, title: 'Put it in order', scene: 'order', lines: [
      'Now send a message across the synapse yourself.'],
      turn: { intro: 'Put the four events in order.', prompt: 'What happens first?', custom: true,
        more: ['What happens next?', 'And after that?', 'What happens last?'],
        fb: { arrive: 'Nothing happens at the synapse until a signal comes down the axon.', release: 'The neurotransmitters are still inside the vesicles.', bind: 'The neurotransmitters are in the synapse now. Think about where they are going.' },
        done: 'The message is electrical inside a neuron and chemical between neurons. The whole process is called neural transmission.' } },

    { id: '2-1', chapter: 2, title: 'Excitatory', scene: 'excite', lines: [
      { t: 'This marker shows the charge of the next neuron. The neuron fires only if its charge reaches the threshold.', pause: 400 },
      { t: 'Some neurotransmitters are excitatory. They move the charge toward the threshold.', wait: true, pause: 300 },
      'The next neuron is now more likely to fire.'],
      note: '<b>Excitatory neurotransmitter:</b> makes the next neuron more likely to fire' },
    { id: '2-2', chapter: 2, title: 'Inhibitory', scene: 'inhibit', lines: [
      { t: 'Other neurotransmitters are inhibitory. These are drawn as squares.', pause: 300 },
      { t: 'They move the charge away from the threshold.', wait: true, pause: 300 },
      'The next neuron is now less likely to fire.'],
      note: '<b>Inhibitory neurotransmitter:</b> makes the next neuron less likely to fire' },
    { id: '2-3', chapter: 2, title: 'Adding up', scene: 'sum', lines: [
      { t: 'A neuron receives messages at many synapses, and it adds them all up.', pause: 300 },
      'Here, each excitatory message moves the charge one step toward the threshold. Each inhibitory message moves it one step away.'],
      turn: { prompt: 'Four messages are excitatory, and one is inhibitory. Will the neuron fire?', custom: true,
        more: ['The neuron fired. Now three messages are excitatory, and two are inhibitory. Will it fire this time?'],
        done: 'The neuron did not fire. The inhibitory messages canceled out two of the excitatory ones, so the charge stayed below the threshold.' } },

    { id: '3-1', chapter: 3, title: 'Agonists', scene: 'agonist', lines: [
      { t: 'Many drugs work at the synapse. First, watch a message with no drug.', wait: true, pause: 400 },
      { t: 'Now a drug is added. It fits the receptor sites, and it acts like the neurotransmitter.', wait: true, pause: 300 },
      { t: 'With the drug, the same message moves the charge all the way to the threshold.', wait: true, pause: 300 },
      'A drug like this is called an agonist. Agonists encourage neural firing.',
      'Morphine, an opioid, is an agonist. It acts like endorphins, the body’s own painkillers, at their receptor sites.'],
      note: '<b>Agonist:</b> a drug that acts like a neurotransmitter or increases its effect' },
    { id: '3-2', chapter: 3, title: 'Antagonists', scene: 'antagonist', lines: [
      { t: 'This drug fits the receptor sites too, but it does not act like the neurotransmitter. It only blocks the way.', wait: true, pause: 300 },
      { t: 'Most of the neurotransmitters can’t bind, so the charge moves only a little. It stays far below the threshold.', wait: true, pause: 300 },
      'A drug like this is called an antagonist. Antagonists discourage neural firing.',
      'Naloxone, also called Narcan, is an antagonist. It blocks the receptor sites that opioids act on, so it can reverse an opioid overdose.'],
      note: '<b>Antagonist:</b> a drug that blocks a neurotransmitter or reduces its effect' },
    { id: '3-3', chapter: 3, title: 'Reuptake inhibitors', scene: 'inhibitor', lines: [
      { t: 'This drug leaves the receptor sites alone. It blocks most of the channels that the sending neuron uses for reuptake.', wait: true, pause: 300 },
      { t: 'Most of the neurotransmitters stay in the synapse, and they keep acting on the next neuron.', wait: true, pause: 300 },
      'A drug like this is called a reuptake inhibitor.',
      'Cocaine blocks the reuptake of dopamine. Some antidepressants block the reuptake of serotonin.'],
      note: '<b>Reuptake inhibitor:</b> a drug that blocks reuptake, leaving more neurotransmitter in the synapse' },
    { id: '3-4', chapter: 3, title: 'Which drug is it?', scene: 'which', lines: [
      'You will see three synapses, one at a time. Each has a different kind of drug.'],
      turn: { intro: 'Look at where the drug sits, and at what the charge does.', prompt: '', custom: true, questions: DRUGS } },
    { id: '3-5', chapter: 3, title: 'Myasthenia gravis', scene: 'mg', lines: [
      { t: 'Neurons send messages to muscles too. The neurotransmitter acetylcholine crosses the synapse, and the muscle contracts.', say: 'Neurons send messages to muscles too. The neurotransmitter [acetylcholine](/ˌæsəTᵊlkˈOlˌin/) crosses the synapse, and the muscle [contracts](/kəntɹˈækts/).', wait: true, pause: 300 },
      { t: 'In a disease called myasthenia gravis, many of the muscle’s receptor sites are blocked or destroyed.', pause: 500 },
      { t: 'The same message now has only a weak effect.', wait: true, pause: 300 },
      'The muscles become weak, and they get weaker the more they are used.'],
      note: '<b>Myasthenia gravis:</b> a disease that disrupts acetylcholine’s messages to the muscles, causing weakness' },

    { id: '4-1', chapter: 4, title: 'A reflex', scene: 'touch', lines: [
      { t: 'Neurons work together in chains. Here, a finger touches a flame.', pause: 300 },
      { t: 'A sensory neuron carries the message from the skin to the spinal cord.', wait: true }],
      note: '<b>Sensory neuron:</b> carries messages from the body to the spinal cord and brain' },
    { id: '4-2', chapter: 4, title: 'The reflex arc', scene: 'reflex', lines: [
      { t: 'Inside the spinal cord, an interneuron passes the message on.', say: 'Inside the spinal cord, an [interneuron](/ˌɪntəɹnˈʊɹˌɑn/) passes the message on.', wait: true, pause: 300 },
      { t: 'A motor neuron carries it out to a muscle, and the hand pulls away.', wait: true, pause: 400 },
      { t: 'The message reaches the brain a moment later. That is why you move before you feel the pain.', wait: true, pause: 300 },
      'This path through the spinal cord is called a reflex arc.'],
      note: '<b>Interneuron:</b> passes messages between neurons inside the spinal cord and brain<br><b>Motor neuron:</b> carries messages out to the muscles<br><b>Reflex arc:</b> a fast path through the spinal cord that doesn’t wait for the brain' },
    { id: '4-3', chapter: 4, title: 'Name the neurons', scene: 'name', lines: [
      'Now name the three neurons yourself.'],
      turn: { intro: 'Each neuron is marked with a letter.', prompt: '', custom: true, questions: NAME } },

    { id: '5-1', chapter: 5, title: 'Quick check', scene: 'quiz', lines: [
      'Check what you’ve learned with six questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '5-2', chapter: 5, title: 'Wrap-up', scene: 'wrap', lines: [
      { t: 'Neurotransmitters carry a message across the synapse, bind to receptor sites, and return by reuptake.', wait: true },
      'Excitatory neurotransmitters make the next neuron more likely to fire, and inhibitory ones make it less likely.',
      'Agonists act like a neurotransmitter, antagonists block it, and reuptake inhibitors keep it in the synapse.',
      { t: 'In a reflex arc, a sensory neuron, an interneuron and a motor neuron answer before the brain does.', say: 'In a reflex arc, a sensory neuron, an [interneuron](/ˌɪntəɹnˈʊɹˌɑn/) and a motor neuron answer before the brain does.' }],
      turn: { intro: 'What next.', prompt: 'Fire a synapse yourself in Explore, or go through the lesson again.', tag: 'What next?', custom: true } }
  ];
  // The slides, with the words to speak
  SY.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), taking turns: the same ones as The Neuron
  SY.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };

  SY.createLesson = function (dom, opt) {
    const UI = window.APPSYCH_UI, N = window.APPSYCH_NEURO, clamp = N.clamp, ease = N.ease;
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const instant = () => reduced.matches;
    const S = N.createStage({ canvas: dom.canvas, wrap: dom.wrap, layouts: SY.LAYOUTS, narrowBelow: 560, maxHeight: opt.maxHeight });
    let v = {}, tweens = {}, timers = [], time = 0, scene = null, slide = null, sceneName = '', swapped = false, dirty = true;
    let pic = {};
    const hooks = { go: null, explore: null, restart: null, wake: null };

    /* ---------- Stage helpers ---------- */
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

    // A step of questions, one at a time (3-4, 4-3, 5-1). o: count (the word before "1 of 3"), set(Q)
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
      const r = row(body), note = para(body, 'sy-said');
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

    /* ---------- 1. The synapse, close up (chapters 1 to 3, the wrap-up, five quiz questions) ---------- */
    // What pic holds here: type, add and site (stage.js, drawSyn), and drugName. v.tau is the run.
    const HOLD = { '': 4.4, agonist: 5, antagonist: 4.4, inhibitor: 7.9 };      // where a run rests with its effect showing
    const setup = () => ({ add: pic.add || '', site: pic.site || 'neuron' });
    function drawClose(c, K) {
      if (v.pairA > 0) SY.drawPair(c, K, { a: v.pairA, msg: v.msg == null ? -1 : v.msg, box: v.box || 0, z: v.z || 0, names: v.names || 0 });
      const still = instant(), tau = v.tau || 0;
      SY.drawSyn(c, K, { a: v.synA == null ? 1 : v.synA, type: pic.type, add: pic.add, site: pic.site, tau: still ? SY.stepped(tau, setup()) : tau, still: still,
        drug: v.drug, track: v.track || 0, cap: v.cap == null ? 1 : v.cap, look: v.look || 0, peak: { lv: .6, a: v.peak || 0 }, broken: v.broken || 0, drugName: pic.drugName,
        lab: { syn: v.lSyn || 0, ves: v.lVes || 0, nt: v.lNt || 0, rec: v.lRec || 0, re: v.lRe || 0, drug: v.lDrug || 0, off: v.lOff || 0 } });
    }
    // The run goes on from where it is to tau = to, at speed (1: a second of the run each second)
    function play(to, speed) { run('tau', to, Math.max(1, (to - (v.tau || 0)) * 1000 / (speed || 1))); }
    const name = k => tw(k, 1, 1300, true);
    // A drug comes down the gap to its place, and gets its label
    function addDrug(kind) { pic.add = kind; pic.drugName = 'Drug'; v.tau = 0; v.drug = 0; tw('drug', 1, 2400); after(1900, function () { name('lDrug'); }); }
    const LG = { plain: ['msg', 'any', 'rec', 'chan'], charge: ['msg', 'nt', 'rec', 'thr'], inh: ['msg', 'nt2', 'rec', 'thr'] };
    const drugLG = (kind, thr) => ['any', 'rec', 'chan', 'drug-' + kind].concat(thr === false ? [] : 'thr');     // the drug's swatch has the shape on the picture

    /* ---------- 2. Adding up ---------- */
    const MIXES = [[1, 1, -1, 1, 1], [1, -1, 1, -1, 1]];
    function drawAdding(c, K) { SY.drawSum(c, K, { mix: pic.mix || MIXES[0], t: v.t == null ? -1 : v.t, track: v.track == null ? 1 : v.track, show: v.show == null ? 1 : v.show }); }

    /* ---------- 3. The reflex arc ---------- */
    const IDS = ['sens', 'inter', 'motor'];
    const pick = pre => { const o = {}; IDS.forEach(function (id) { o[id] = v[pre + id] || 0; }); return o; };
    function drawReflex(c, K) {
      SY.drawArc(c, K, { mS: v.mS || 0, mI: v.mI || 0, mM: v.mM || 0, lift: v.lift || 0, flex: v.flex || 0, upLine: v.upLine || 0, up: v.up || 0, upName: v.upName || 0,
        lab: pick('lab_'), letters: pick('let_'), named: pick('nam_') });
    }

    /* ---------- Scenes ---------- */
    // keeps lists only the scenes a scene follows going forward: any other way in (Back, the step
    // menu) is an ordinary change-over, so no scene has to undo a later one's picture
    const SCENES = {
      // 1-1: a message runs through the first of two neurons; then into the gap where they meet
      pair: {
        legend: ['msg'], draw: drawClose,
        enter: function () { Object.assign(v, { pairA: 1, synA: 0, names: 1 }); pic.type = 'exc'; },
        cue: function (i) {
          if (i === 0) { v.msg = 0; run('msg', 3.2, 5200); }
          if (i === 1) {
            tw('box', 1, 600);
            after(1500, function () { tw('z', 1, 1500); tw('box', 0, 500); });
            after(2500, function () { tw('pairA', 0, 700); tw('synA', 1, 800); });
          }
          if (i === 2) name('lSyn');
        }
      },
      // 1-2: neurotransmitters and vesicles named, then released (a key moment)
      release: {
        keeps: ['pair'], legend: LG.plain, draw: drawClose,
        enter: function () { pic.type = 'exc'; v.lSyn = 1; },
        cue: function (i) { if (i === 0) after(3200, function () { name('lNt'); }); if (i === 1) name('lVes'); if (i === 2) play(2.4, .6); }
      },
      // 1-3: across the gap, and bound
      bind: {
        keeps: ['release'], back: { lSyn: 0, lNt: 0, lVes: 0 }, legend: LG.plain, draw: drawClose,
        enter: function () { pic.type = 'exc'; v.tau = 2.4; },
        cue: function (i) { if (i === 0) play(3.8, .6); if (i === 1) name('lRec'); }
      },
      // 1-4: let go, then taken back in
      reuptake: {
        keeps: ['bind'], back: { lRec: 0 }, legend: LG.plain, draw: drawClose,
        enter: function () { pic.type = 'exc'; v.tau = 3.8; },
        cue: function (i) { if (i === 0) play(5.7, .8); if (i === 1) { name('lRe'); play(8.4, .5); } }
      },
      // 1-5: the student picks the four events in order; each one plays as it is picked
      order: {
        keeps: ['reuptake'], back: { lRe: 0 }, legend: LG.plain, draw: drawClose,
        enter: function () { pic.type = 'exc'; v.tau = 0; },
        cue: function () {},
        turn: function (body, api, t) {
          let at = 0;
          const box = document.createElement('div'), bs = {};
          box.className = 'ls-choices sy-order'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'The four events');
          body.appendChild(box);
          const mark = function (k) {
            const b = bs[EVENTS[k].id];
            b.classList.add('right'); b.setAttribute('aria-disabled', 'true'); b.firstChild.textContent = String(k + 1);
            b.setAttribute('aria-label', EVENTS[k].t + ' (event ' + (k + 1) + ' of 4)');
          };
          SHOWN.forEach(function (n) {
            const e = EVENTS[n], b = document.createElement('button');
            b.type = 'button'; b.className = 'ls-choice'; b.innerHTML = '<span class="ls-mark" aria-hidden="true"></span><span></span>'; b.lastChild.textContent = e.t;
            b.addEventListener('click', function () {
              if (b.getAttribute('aria-disabled') === 'true') return;
              if (EVENTS[at].id !== e.id) { api.say(t.fb[EVENTS[at].id], 'bad'); return; }
              mark(at); at++; play(e.to, .8); hooks.wake();
              if (at === EVENTS.length) api.done(1); else { api.say(''); api.prompt(at + 1); }
            });
            bs[e.id] = b; box.appendChild(b);
          });
          return { auto: function () { while (at < EVENTS.length) mark(at++); delete tweens.tau; v.tau = 8.4; touch(); api.done(1); } };
        }
      },

      // 2-1: the next neuron's charge on its track; a message moves it toward the threshold
      excite: {
        keeps: ['order'], legend: LG.charge, draw: drawClose,
        enter: function () { pic.type = 'exc'; v.tau = 0; },
        cue: function (i) { if (i === 0) tw('track', 1, 600); if (i === 1) after(900, function () { play(HOLD[''], .8); }); }
      },
      // 2-2: square neurotransmitters move it away
      inhibit: {
        legend: LG.inh, draw: drawClose,
        enter: function () { pic.type = 'inh'; v.track = 1; v.tau = 0; },
        cue: function (i) { if (i === 1) play(HOLD[''], .9); }
      },
      // 2-3: five synapses on one neuron; predict, twice, then the charge adds up (key moments)
      sum: {
        legend: ['msg', 'plus', 'minus', 'thr'], draw: drawAdding,
        enter: function () { pic.mix = MIXES[0]; v.t = -1; v.show = instant() ? 1 : 0; v.track = instant() ? 1 : 0; },
        cue: function (i) { if (i === 0) tw('show', 1, 700); if (i === 1) tw('track', 1, 600); },
        turn: function (body, api) {
          const me = this, END = SY.sumEnd(MIXES[0]) + 1.4;
          let round = 1, going = false, fin = false;
          v.show = v.track = 1;
          const ask = function () {
            body.innerHTML = '';
            predict(body, api, ['Yes, it will fire', 'No, it won\u2019t fire'], function () { v.t = 0; going = true; run('t', END, END * 1000); hooks.wake(); });
          };
          const second = function () { round = 2; going = false; ask(); swapped = true; change(function () { tweens = {}; pic.mix = MIXES[1]; v.t = -1; touch(); }); };
          ask();
          this.sync = function () {
            if (!going || fin || tweens.t) return;
            going = false;
            if (round === 1) api.prompt(2, { shown: second }); else { fin = true; api.done(1, { opener: false }); }
          };
          return { auto: function () {
            if (fin) return;
            fin = true; going = false; me.sync = null; settle(); round = 2; pic.mix = MIXES[1]; delete tweens.t; v.t = END; touch(); api.done(1, { opener: false });
          } };
        },
        leave: function () { this.sync = null; }
      },

      // 3-1: a message with no drug, its mark left on the track; then the same message with one
      agonist: {
        legend: drugLG('agonist'), draw: drawClose,
        enter: function () { pic.type = 'exc'; v.track = 1; v.tau = 0; },
        cue: function (i) {
          if (i === 0) { play(8.4, 1.1); after(3700, function () { tw('peak', 1, 400); }); }
          if (i === 1) { v.peak = 1; addDrug('agonist'); }
          if (i === 2) play(HOLD.agonist, .9);
          if (i === 3) { pic.drugName = 'Agonist'; touch(); }
        }
      },
      // 3-2: a drug that only blocks
      antagonist: {
        legend: drugLG('antagonist'), draw: drawClose,
        enter: function () { pic.type = 'exc'; pic.add = ''; Object.assign(v, { track: 1, peak: 1, tau: 0 }); },
        cue: function (i) { if (i === 0) addDrug('antagonist'); if (i === 1) play(HOLD.antagonist, .8); if (i === 2) { pic.drugName = 'Antagonist'; touch(); } }
      },
      // 3-3: a drug in the reuptake channels
      inhibitor: {
        legend: drugLG('inhibitor'), draw: drawClose,
        enter: function () { pic.type = 'exc'; pic.add = ''; Object.assign(v, { track: 1, peak: 1, tau: 0 }); },
        cue: function (i) { if (i === 0) addDrug('inhibitor'); if (i === 1) play(HOLD.inhibitor, 1); if (i === 2) { pic.drugName = 'Reuptake inhibitor'; touch(); } }
      },
      // 3-4: three synapses, each with a drug at work
      which: {
        draw: drawClose,
        enter: function () { this.set(DRUGS[0]); },
        set: function (Q) { legend(drugLG(Q.add)); pic.type = 'exc'; pic.add = Q.add; Object.assign(v, { track: 1, peak: 1, drug: 1, tau: 0 }); },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Synapse', next: 'Next synapse', set: function (Q) { me.set(Q); play(HOLD[Q.add], .9); },
            total: (n, of) => 'You named ' + n + ' of ' + of + ' on the first try.' });
        }
      },
      // 3-5: a muscle in the next neuron's place; then most of its receptor sites go out of use
      mg: {
        legend: ['msg', 'any', 'rec'], draw: drawClose,
        enter: function () { pic.type = 'exc'; pic.site = 'muscle'; v.tau = 0; },
        cue: function (i) {
          if (i === 0) after(1600, function () { play(8.4, 1.1); });
          if (i === 1) { pic.site = 'mg'; v.tau = 0; v.broken = 0; tw('broken', 1, 1000); after(900, function () { name('lOff'); }); }
          if (i === 2) play(4.6, .8);
        }
      },

      // 4-1: a finger at a flame; the sensory neuron
      touch: {
        legend: ['msg'], draw: drawReflex,
        enter: function () {},
        cue: function (i) { if (i === 1) { name('lab_sens'); after(500, function () { run('mS', 1.3, 3000); }); } }
      },
      // 4-2: the interneuron, the motor neuron, the hand pulls away (a key moment); then the brain
      reflex: {
        keeps: ['touch'], legend: ['msg'], draw: drawReflex,
        enter: function () { v.lab_sens = 1; },
        cue: function (i) {
          if (i === 0) { name('lab_inter'); after(900, function () { run('mI', 1.3, 900); }); }
          if (i === 1) { name('lab_motor'); after(700, function () { run('mM', 1.3, 1700); }); after(2000, function () { tw('flex', 1, 350); tw('lift', 1, 450); }); }
          if (i === 2) { tw('upLine', 1, 600); after(400, function () { tw('upName', 1, 400); run('up', 1, 1500); }); }
        }
      },
      // 4-3: lettered neurons; the right answer's letter gets its name
      name: {
        keeps: ['reflex'], back: { lab_sens: 0, lab_inter: 0, lab_motor: 0, upLine: 0, upName: 0, lift: 0, flex: 0 }, legend: [], draw: drawReflex,
        enter: function () {},
        cue: function (i) { if (i === 0) IDS.forEach(function (p, k) { after(k * 140, function () { tw('let_' + p, 1, 400); }); }); },
        turn: function (body, api, t) {
          IDS.forEach(function (p) { if (!v['let_' + p]) tw('let_' + p, 1, 400); });
          return questions(body, api, t.questions, { count: 'Neuron', keep: true, cls: 'sy-letters', next: 'Next neuron', set: function () {},
            right: function (Q, fin) { tw('nam_' + Q.part, 1, 400); fin(); },
            total: (n, of) => 'You named ' + n + ' of ' + of + ' on the first try.' });
        }
      },

      // 5-1: the quick check; each question has its own picture
      quiz: {
        legend: LG.plain,
        enter: function () { this.set(QUIZ[0]); },
        set: function (Q) {
          const me = this;
          this.kind = Q.pic; pic.type = Q.pic === 'inh' ? 'inh' : 'exc';
          if (Q.pic === 'inh') { Object.assign(v, { track: 1, tau: HOLD[''], cap: 0 }); after(500, function () { if (me.kind === 'inh') tw('look', 1, 800); }); }     // a box draws around the charge the question is about
          if (Q.pic === 'reup') v.tau = 7.2;
          if (Q.pic === 'rei') { pic.add = 'inhibitor'; Object.assign(v, { drug: 1, tau: HOLD.inhibitor }); }
          if (Q.pic === 'ant') { pic.add = 'antagonist'; Object.assign(v, { drug: 1, tau: 3.6 }); }
          if (Q.pic === 'arc') Object.assign(v, { lift: 1, flex: 1 });
          // Where the legend would name the answer, it doesn't: the squares are just neurotransmitters, and the channels just channels
          legend({ gap: LG.plain, inh: ['msg', 'any2', 'rec', 'thr'], reup: ['msg', 'any', 'rec', 'chan2'], rei: ['any', 'rec', 'chan2', 'drug-inhibitor'], ant: drugLG('antagonist', false), arc: [] }[Q.pic]);
        },
        draw: function (c, K) { (this.kind === 'arc' ? drawReflex : drawClose)(c, K); },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Question', set: Q => me.set(Q), review: true,
            total: (n, of) => 'You answered ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },
      // 5-2: one last run
      wrap: {
        legend: LG.plain, draw: drawClose,
        enter: function () { pic.type = 'exc'; Object.assign(v, { tau: 0, lSyn: 1 }); },
        cue: function (i) { if (i === 0) play(8.4, 1.1); },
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
