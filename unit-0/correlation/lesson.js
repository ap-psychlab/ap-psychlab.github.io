/* Correlation — the lesson: every step's words (SLIDES; this file owns them) and the scenes that
 * illustrate them. APPSYCH_CORR.createLesson(dom, opt) returns { chapters, slides, stage, hooks,
 * resize(), setLook(id), redraw() }; script.js hands the first three to the player
 * (shared/lesson-player.js, whose header says what a lesson supplies).
 *
 * How the lesson goes:
 * - It opens on a gym floor, seen from above: students walk to a place that shows their height, then their height and
 *   shoe size, then two other measures. The students turn into dots in the same places, and the gym fades into the look.
 * - The same 24 dots travel from graph to graph for most of the lesson.
 * - A line of best fit and r are worked out from the dots as they travel (stage.js, base()), so they always agree with the picture.
 * - Strength is shown with clear values (0.2, 0.5, 0.9); no step gives a cutoff.
 * - Before an answer the dots wait, hollow, in a row along the bottom (2-3, 2-5, and 5-1's last question).
 *
 * A slide names a scene (SCENES). A scene has enter(carry, old) (set the stage for the slide's
 * first moment; carry: the last slide's picture is still there, and old holds its numbers),
 * cue(i) (what happens as narration line i starts), draw(c, K) (one frame; a scatterplot where a scene gives none),
 * and where needed tick(dt) and turn(body, api, t) (a custom Your turn).
 *
 * Animation: v holds a scene's numbers (a label's fade, how much of a line is drawn). tw(key, to, ms) eases one,
 * after(ms, fn) runs something later, and both run on the stage clock (tick(dt), driven by the
 * player), so pausing the lesson pauses the stage. sw holds the dots (stage.js, swarm); go(points) sends them somewhere.
 * pic holds what a picture is made of besides numbers (what its axes measure, which dot is being read); a scene that carries on keeps it.
 *
 * Motion: nothing pops in or vanishes; every fade uses the even curve. Between
 * slides the old picture fades out (OUT_MS), the new one is set and fades in (IN_MS), and the player holds line 1 until
 * that is done. A scene that carries on the last slide's picture says so (keeps: the scenes it can follow): then only
 * what that scene lists under back is taken back, and the picture never leaves. A slide opened while the lesson is
 * paused is set at once. The dots are the one thing that runs a little past its place and wobbles as it lands; the line, r and
 * its marker never do.
 * Under reduced motion students and dots fade out of one place and into the next, and every
 * fade and scripted sweep is set at its end (tw() jumps; a step's cues still come one at a time).
 * Key moments (the only livelier motion): the students becoming dots (1-4) and the dots flying to their places after an answer (2-3, 2-5).
 *
 * The stage keeps one height on every slide, so the controls under it don't move.
 */
(function () {
  'use strict';
  const W = window.APPSYCH_CORR = window.APPSYCH_CORR || {};

  const CHAPTERS = ['From people to dots', 'Direction', 'The correlation coefficient', 'Correlation and causation', 'Check and wrap-up'];

  /* ---------- Questions (they live only here, not in questions.js) ---------- */
  // 2-5: which way will the dots go? x, y: what the axes measure; to: where the dots go after the right answer
  const WHICH = [
    { q: 'Which correlation would you expect between hours of practice and free throws made?', x: 'practice', y: 'throws', to: 'practice', choices: [
      { t: 'Positive correlation', ok: true, fb: 'Correct. Players who practice more tend to make more free throws, so the dots go up from left to right.' },
      { t: 'Negative correlation', fb: 'That would mean players who practice more tend to make fewer free throws.' },
      { t: 'No correlation', fb: 'Practice usually helps. As hours of practice go up, what would you expect to happen to free throws made?' }] },
    { q: 'Which correlation would you expect between days absent and class grades?', x: 'absent', y: 'grades', to: 'absent', choices: [
      { t: 'Positive correlation', fb: 'That would mean students who miss more days tend to have higher grades.' },
      { t: 'Negative correlation', ok: true, fb: 'Correct. Students who miss more days tend to have lower grades, so the dots go down from left to right.' },
      { t: 'No correlation', fb: 'Missing class usually matters. As days absent go up, what would you expect to happen to grades?' }] },
    { q: 'Which correlation would you expect between shoe size and number of pets?', x: 'shoe', y: 'pets', to: 'pets', choices: [
      { t: 'Positive correlation', fb: 'That would mean people with bigger feet tend to have more pets.' },
      { t: 'Negative correlation', fb: 'That would mean people with bigger feet tend to have fewer pets.' },
      { t: 'No correlation', ok: true, fb: 'Correct. Shoe size has nothing to do with how many pets someone has, so the dots show no clear direction.' }] }
  ];
  // 3-3: which graph shows the stronger correlation? num: whether r shows before the answer
  const STRONGER = [
    { q: 'Which graph shows the stronger correlation?', pair: ['pA', 'pB'], num: 1, choices: [
      { t: 'Graph A', ok: true, fb: 'Correct. −0.80 is farther from 0 than +0.50 is, so graph A shows the stronger correlation. The negative sign only tells you the direction.',
        fbSay: 'Negative 0.8 is farther from zero than positive 0.5 is, so the first graph shows the stronger correlation. The negative sign only tells you the direction.' },
      { t: 'Graph B', fb: 'Compare how far each number is from 0. The sign only tells you the direction.' }] },
    { q: 'Now the numbers are hidden. Which graph shows the stronger correlation?', pair: ['steep', 'flat'], num: 0, choices: [
      { t: 'Graph A', fb: 'That line is steeper, but steepness is not strength. Look at how close the dots are to each line.' },
      { t: 'Graph B', ok: true, fb: 'Correct. These dots stay closer to their line, so the correlation is stronger, even though the line is not as steep.' }] }
  ];
  // 5-1: the quick check (CED skills 2.C and 3.C). pic: the picture beside a question
  const SIGN = 'Leave out the sign for a moment. Which number is farthest from 0?', NEAR0 = 'Notice how close −0.02 is to 0, whatever its sign.', NEAR0_SAY = 'Notice how close negative 0.02 is to zero, whatever its sign.';
  const QUIZ = [
    { q: 'What does this scatterplot show?', pic: 'games', x: 'games', y: 'homework', review: '2-2', choices: [
      { t: 'Students who play more video games tend to finish more homework', fb: 'Follow the dots from left to right. As hours of video games go up, the dots go down.' },
      { t: 'Students who play more video games tend to finish less homework', ok: true, fb: 'Correct. The dots go down from left to right, so this is a negative correlation.' },
      { t: 'Playing video games causes students to finish less homework', fb: 'The dots do go down, but a correlation alone can’t show that one variable causes the other.' },
      { t: 'Video games and homework are not related', fb: 'The dots have a clear direction. They go down from left to right.' }] },
    { q: 'Which correlation coefficient shows the strongest correlation?', pic: 'scale', review: '3-2', choices: [
      { t: '+0.15', fb: SIGN }, { t: '+0.60', fb: SIGN },
      { t: '−0.85', ok: true, fb: 'Correct. −0.85 is the farthest from 0. The negative sign only tells you the direction.', fbSay: 'Negative 0.85 is the farthest from zero. The negative sign only tells you the direction.' },
      { t: '−0.30', fb: SIGN }] },
    { q: 'Which correlation coefficient best fits this scatterplot?', pic: 'fits', x: 'v1', y: 'v2', review: '3-4', choices: [
      { t: '−0.90', fb: 'The dots do stay close to a line, but check the direction. They go up from left to right.' },
      { t: '−0.20', fb: 'Check the direction first. The dots go up from left to right.' },
      { t: '+0.20', fb: 'The dots do go up, but with a weak correlation they would be much more spread out.' },
      { t: '+0.90', ok: true, fb: 'Correct. The dots go up from left to right, and they stay close to a line.' }] },
    { q: 'The more firefighters a city sends to a fire, the more damage the fire tends to do. What is the best explanation?', pic: 'fire', x: 'crew', y: 'damage', review: '4-2', choices: [
      { t: 'Firefighters cause most of the damage', fb: 'A correlation alone can’t show cause. Think about how small fires differ from large ones.' },
      { t: 'The size of the fire affects both', ok: true, fb: 'Correct. A larger fire brings more firefighters, and it also does more damage. The size of the fire is a third variable.' },
      { t: 'The correlation is only a coincidence', fb: 'There is a reason that the two go together. Think about how small fires differ from large ones.' }] },
    { q: 'Students who spend more time on social media tend to feel more lonely. A researcher concludes that social media causes loneliness. What is the main problem with this conclusion?', pic: 'social', x: 'social', y: 'lonely', review: '4-3', choices: [
      { t: 'The correlation is not strong enough', fb: 'Even a very strong correlation can’t show cause by itself.' },
      { t: 'The researcher did not study enough students', fb: 'Studying more students would not fix this. However many there are, a correlation can’t show cause by itself.' },
      { t: 'Feeling lonely might lead students to use social media more', ok: true, fb: 'Correct. The effect could go the other way. The correlation can’t show which variable affects the other, which is the directionality problem.' }] },
    { q: 'The correlation between shoe size and hours of sleep is −0.02. How would the dots look on a scatterplot?', say: 'The correlation between shoe size and hours of sleep is negative 0.02. How would the dots look on a scatterplot?', pic: 'zero', x: 'shoe', y: 'asleep', review: '3-4', choices: [
      { t: 'They would go down, close to a line', fb: NEAR0, fbSay: NEAR0_SAY },
      { t: 'They would go up, close to a line', fb: NEAR0, fbSay: NEAR0_SAY },
      { t: 'They would show no clear direction', ok: true, fb: 'Correct. −0.02 is almost 0, so there is almost no correlation.', fbSay: 'Negative 0.02 is almost zero, so there is almost no correlation.' }] }
  ];
  // 3-5: the graphs to estimate, and how close is close enough
  const GUESS = ['est1', 'est2'], CLOSE = .2;
  // 3-6: the correlation to make
  const GOAL = -.8;

  /* ---------- The slides ---------- */
  // How a slide is written (lead, pause, wait, a turn's intro, done, fb, options, questions):
  // lesson-player.js's header. Every text the voice reads is here; say is what it reads where that differs. Text built from the
  // student's own answers ("Your estimate: +0.50", the score) stays in the scene, unspoken.
  // Pauses: a line's pause gives what its cue put on the stage a moment alone before the next line.
  const SLIDES = [
    { id: '1-1', chapter: 1, title: 'Line up by height', scene: 'lineup', lines: [
      'Here are 24 students in a gym, seen from above.',
      { t: 'They line up by height, from the shortest to the tallest.', wait: true, pause: 400 },
      'Each student’s place along the floor now shows one thing about them, their height.'] },
    { id: '1-2', chapter: 1, title: 'Add shoe size', scene: 'forward', lines: [
      { t: 'Next, each student walks forward. The bigger their shoes, the farther they go.', wait: true, pause: 500 },
      'Now each place on the floor shows two things about a student, their height and their shoe size.',
      'Look at the shape of the group. The taller students tend to be farther forward.'] },
    { id: '1-3', chapter: 1, title: 'Measure something else', scene: 'phones', lines: [
      { t: 'The same students can be arranged by other measures. First, they move left or right to show how long they used a phone last night.', wait: true, pause: 300 },
      { t: 'Then they move forward or back to show how long they slept.', wait: true, pause: 500 },
      'The group has a new shape. Students who used a phone longer tended to sleep less.'] },
    { id: '1-4', chapter: 1, title: 'A scatterplot', scene: 'todots', lines: [
      { t: 'Replace each student with a dot, and you have a graph called a scatterplot.', wait: true, pause: 500 },
      'A scatterplot shows two variables. A variable is anything that can differ from one person or one day to the next, like hours of sleep.',
      { t: 'Each dot is one student. This student used a phone for 2 hours and slept for 9 hours.', wait: true, pause: 300 }],
      note: '<b>Scatterplot:</b> a graph in which each dot shows one person’s scores on two variables' },
    { id: '1-5', chapter: 1, title: 'Read a dot', scene: 'read', lines: [
      'Now a different student’s dot is marked with a ring.'],
      turn: { prompt: 'How long did this student sleep?', custom: true, options: [
        { t: '5 hours', fb: 'The student used a phone for 5 hours. To find hours of sleep, go straight across from the dot to the scale on the left.' },
        { t: '6 hours', ok: true, fb: 'Correct. This student used a phone for 5 hours and slept for 6 hours.' },
        { t: '8 hours', fb: 'Go straight across from the dot to the scale on the left.' }] } },

    { id: '2-1', chapter: 2, title: 'Positive correlation', scene: 'positive', lines: [
      { t: 'Here are the students’ heights and shoe sizes again, this time as dots.', wait: true, pause: 400 },
      'Taller students tend to wear bigger shoes. When two variables are related like this, we say they are correlated.',
      'This is a positive correlation. The two variables tend to rise and fall together, so the dots go up from left to right.'],
      note: '<b>Positive correlation:</b> two variables tend to rise and fall together' },
    { id: '2-2', chapter: 2, title: 'Negative correlation', scene: 'negative', lines: [
      { t: 'Now look at phone use and sleep again.', wait: true, pause: 400 },
      'This is a negative correlation. As one variable goes up, the other tends to go down, so the dots go down from left to right.',
      'Negative doesn’t mean bad. It means that the variables move in opposite directions.'],
      note: '<b>Negative correlation:</b> one variable tends to go down as the other goes up' },
    { id: '2-3', chapter: 2, title: 'What will the dots show?', scene: 'none', lines: [
      { t: 'This time, we compare the last digit of each student’s phone number with how long they slept.', wait: true }],
      turn: { prompt: 'What do you think the dots will do?', custom: true,
        done: 'The dots show no clear direction. The last digit of a phone number has nothing to do with sleep, so the two variables are not correlated.' } },
    { id: '2-4', chapter: 2, title: 'The line of best fit', scene: 'bestfit', lines: [
      { t: 'Many scatterplots have a line of best fit, which passes as close as it can to all of the dots.', wait: true, pause: 500 },
      'The line makes the direction easier to see. This line goes up, so the correlation is positive.',
      { t: 'This line goes down, so the correlation is negative.', wait: true, pause: 300 },
      'You may also see it called a regression line.'] },
    { id: '2-5', chapter: 2, title: 'Positive, negative or none?', scene: 'which', lines: [
      { t: 'Decide how the variables in each pair are most likely related.', wait: true }],
      turn: { prompt: '', custom: true, questions: WHICH } },

    { id: '3-1', chapter: 3, title: 'One number for a correlation', scene: 'number', lines: [
      { t: 'One number can describe a correlation. It is called the correlation coefficient, or r for short.', wait: true, pause: 500 },
      { t: 'It is always between −1 and +1.', say: 'It is always between negative one and positive one.', wait: true, pause: 400 },
      { t: 'Its sign shows the direction. A positive number means the dots go up, and a negative number means they go down.', wait: true, pause: 400 }],
      note: '<b>Correlation coefficient (r):</b> a number from −1 to +1. Its sign shows the direction of a correlation' },
    { id: '3-2', chapter: 3, title: 'Strength', scene: 'strength', lines: [
      { t: 'The number also shows strength, which is how closely the dots follow the line.', wait: true, pause: 400 },
      { t: 'Here, r is 0.2. The dots are spread far from the line, so this is a weak correlation.', pause: 300 },
      { t: 'At 0.5, the dots are closer to the line. This is a moderate correlation.', wait: true, pause: 300 },
      { t: 'At 0.9, the dots stay close to the line. This is a strong correlation.', wait: true, pause: 300 },
      { t: 'The farther r is from 0, in either direction, the stronger the correlation.', say: 'The farther r is from zero, in either direction, the stronger the correlation.' }],
      note: '<b>Correlation coefficient (r):</b> a number from −1 to +1 that shows the direction and strength of a correlation' },
    { id: '3-3', chapter: 3, title: 'Which is stronger?', scene: 'pairs', lines: [
      'Compare each pair of graphs.'],
      turn: { prompt: '', custom: true, questions: STRONGER } },
    { id: '3-4', chapter: 3, title: 'From −1 to +1', scene: 'range', lines: [
      'Here is the full range of the correlation coefficient.',
      { t: 'At −1 and +1, every dot is exactly on a line. Real data almost never look this neat.', say: 'At negative one and positive one, every dot is exactly on a line. Real data almost never look this neat.', wait: true, pause: 400 },
      { t: 'At 0, the dots go neither up nor down.', say: 'At zero, the dots go neither up nor down.', wait: true, pause: 400 },
      { t: 'Most correlations in psychology fall somewhere in between.', wait: true, pause: 300 }] },
    { id: '3-5', chapter: 3, title: 'Estimate r', scene: 'estimate', lines: [
      'See how well you can estimate a correlation from its graph.'],
      turn: { prompt: 'Drag the slider to your estimate of r, then select Check.', more: ['Now estimate r for this graph.'], custom: true,
        fb: { sign: 'Check the direction first. Do the dots go up or down from left to right?',
          strong: 'These dots are more spread out than that. Move closer to 0.',
          weak: 'These dots follow a line more closely than that. Move farther from 0.',
          a: 'Your estimate is close. The dots go up, and they stay close to a line.' },
        done: 'Your estimate is close. The dots go down, but they are spread out around the line.' } },
    { id: '3-6', chapter: 3, title: 'Make a correlation', scene: 'make', lines: [
      'This time, you move the dots.'],
      turn: { prompt: 'Drag the dots to make a strong negative correlation, with r between −0.80 and −1.', say: 'Drag the dots to make a strong negative correlation, with r between negative 0.8 and negative one.', custom: true,
        done: 'The dots go down from left to right and stay close to a line, so this is a strong negative correlation.' } },

    { id: '4-1', chapter: 4, title: 'Ice cream and rescues', scene: 'beach', lines: [
      'In this graph, each dot is one day at a beach.',
      'On days when more ice cream was sold, lifeguards also made more rescues. The two variables are positively correlated.'],
      turn: { prompt: 'What best explains why ice cream sales and rescues rise together?', custom: true, options: [
        { t: 'Eating ice cream makes people need rescuing', fb: 'A correlation alone can’t show that. Think about what kind of day has high ice cream sales.' },
        { t: 'Seeing rescues makes people buy ice cream', fb: 'A correlation alone can’t show that. Think about what else changes from one beach day to another.' },
        { t: 'Something else affects both', ok: true, fb: 'Correct. Something else about those days could raise both ice cream sales and rescues.' }] } },
    { id: '4-2', chapter: 4, title: 'The third variable problem', scene: 'third', lines: [
      { t: 'Color each day by its temperature, and an explanation appears.', wait: true, pause: 500 },
      'On hot days, more people buy ice cream. More people also go swimming, so more of them need to be rescued.',
      { t: 'Temperature is a third variable. It affects both of the others, so they rise together even if neither one affects the other.', wait: true, pause: 300 },
      'This possibility is called the third variable problem.'],
      note: '<b>Third variable problem:</b> a third variable may be causing both of the others to change' },
    { id: '4-3', chapter: 4, title: 'The directionality problem', scene: 'direction', lines: [
      { t: 'Here, each dot is a student again. Students who slept longer tended to rate their moods higher.', wait: true, pause: 400 },
      { t: 'Sleeping longer might improve a person’s mood.', wait: true, pause: 300 },
      { t: 'But being in a good mood might help a person sleep.', wait: true, pause: 300 },
      'The correlation can’t show which variable affects the other. This is called the directionality problem.'],
      note: '<b>Directionality problem:</b> a correlation doesn’t show which variable affects the other' },
    { id: '4-4', chapter: 4, title: 'Correlation does not equal causation', scene: 'cards', lines: [
      { t: 'So one correlation can have several explanations. Sleep might affect mood.', wait: true, pause: 300 },
      { t: 'Mood might affect sleep.', wait: true, pause: 300 },
      { t: 'Or a third variable, such as stress, might affect both.', wait: true, pause: 400 },
      { t: 'The graph looks the same every time. That is why correlation does not equal causation.', wait: true }],
      note: '<b>Correlation does not equal causation:</b> a relationship between two variables doesn’t show that one causes the other' },
    { id: '4-5', chapter: 4, title: 'How to show cause', scene: 'experiment', lines: [
      'In a correlational study, researchers measure variables without changing them.',
      { t: 'To show cause, they need an experiment. They change one variable, and they use random assignment, so chance decides who goes in each group.', wait: true, pause: 300 },
      { t: 'Then they compare the groups.', wait: true, pause: 400 },
      { t: 'Correlations are still useful. They show which variables go together, and they can help us make predictions.', wait: true }] },

    { id: '5-1', chapter: 5, title: 'Quick check', scene: 'quiz', lines: [
      'Check what you’ve learned with six questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '5-2', chapter: 5, title: 'Wrap-up', scene: 'wrap', lines: [
      'A scatterplot shows how two variables are related.',
      'The correlation coefficient gives the direction and the strength of that relationship.',
      'But a correlation alone can’t show that one variable causes the other.'],
      turn: { intro: 'What next.', prompt: 'Make any correlation you like in Explore, or go through the lesson again.', tag: 'What next?', custom: true } }
  ];
  // The slides, with the words to speak
  W.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), taking turns: the same ones as Normal Distributions
  W.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };

  W.createLesson = function (dom, opt) {
    const UI = window.APPSYCH_UI, D = W.DATA, clamp = W.clamp, ease = W.ease;
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const instant = () => reduced.matches;
    const lag = ms => instant() ? 0 : ms;       // a wait for a move that, under reduced motion, has already happened
    const S = W.createStage({ canvas: dom.canvas, wrap: dom.wrap, layouts: W.LAYOUTS, court: W.court, narrowBelow: 560, maxHeight: opt.maxHeight });
    let v = {}, tweens = {}, timers = [], time = 0, scene = null, slide = null, sceneName = '', swapped = false, dirty = true;
    let pic = {}, sw = W.swarm(24);
    const hooks = { go: null, explore: null, restart: null, wake: null };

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
      lab.className = 'co-range';
      lab.innerHTML = '<span class="co-range-name"></span><span class="co-range-row"><i></i><input type="range"><i></i></span>';
      lab.firstChild.textContent = name;
      const is = lab.querySelectorAll('i'), inp = lab.querySelector('input');
      is[0].textContent = lo; is[1].textContent = hi;
      inp.min = o.min; inp.max = o.max; inp.step = o.step || 1; inp.value = o.value;
      inp.addEventListener('input', function () { on(+inp.value); touch(); hooks.wake(); });
      body.appendChild(lab);
      return inp;
    }

    // A step of questions, one at a time. o: count (the word before "1 of 5"), set(Q) (put its picture on the stage),
    // live (the picture carries on from question to question instead of fading), right(Q, c) (what the stage does after the
    // right answer), total (the score's words), review (buttons to the steps that teach what was missed).
    function questions(body, api, list, o) {
      const missed = [];
      let qi = 0, first = 0, tries = 0, box = null;
      const head = para(body, 'ls-qn'), next = button(body, 'Next question');
      next.hidden = true;
      api.nudge(next);
      const ask = function () {
        const Q = list[qi];
        tries = 0; next.hidden = true; if (box) box.remove();
        head.textContent = o.count + ' ' + (qi + 1) + ' of ' + list.length;
        api.prompt(Q.q); api.say('');
        const set = function () { if (!o.live) { v = {}; tweens = {}; timers = []; pic = {}; } o.set(Q, qi); touch(); };
        if (qi === 0 || o.live) set(); else { swapped = true; change(set); }
        box = api.choices(body, Q.choices, {
          onWrong: function () { tries++; },
          onRight: function (c) {
            if (!tries) first++; else missed.push(Q);
            settle();
            if (o.right) o.right(Q);
            if (qi < list.length - 1) { api.say(c.fb, 'good'); next.hidden = false; next.focus({ preventScroll: true }); }
            else finish(c.fb);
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
    const score = (n, of) => 'You answered ' + n + ' of ' + of + ' correctly on the first try.';
    // A prediction: its buttons, the chosen one stays filled; then(text) runs once
    function predict(body, options, then) {
      const r = row(body), note = para(body, 'co-said');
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

    /* ---------- The scatterplot ---------- */
    const BASE = { side: 0, xL: 1, yL: 1, xA: 1, yA: 1, hi: 0, guide: 0, fit: 0, band: 0, tint: 0, rd: 0, rule: 0, mark: 0, guess: 0, third: 0, two: 0, ab: 0, ba: 0, pens: 0, ask: 0, hold: 0, gym: 0, folk: 1 };
    const size = function () { const b = W.plotBox(S.geom(), v.side || 0); return [b.x1 - b.x0, b.y1 - b.y0]; };
    // Sends the dots (or the students) to their places; under reduced motion they fade in there
    function go(pts, o) { if (sw.at(pts)) return; if (instant()) { sw.put(pts); sw.fadeIn(); } else sw.to(pts, o); touch(); }
    const walk = (pts, spread) => go(pts, { walk: true, spread: spread == null ? 700 : spread });
    // What an axis measures (k: x or y): the old words fade out, then the new ones in
    function axis(k, id) {
      const a = k + 'A';
      if (pic[k] === id) { if (v[a] < 1) tw(a, 1, 350); return; }
      if (!(v[a] > .02)) { pic[k] = id; tw(a, 1, 400); return; }
      tw(a, 0, 200); after(lag(210), function () { pic[k] = id; tw(a, 1, 400); });
    }
    const axes = (x, y) => { axis('x', x); axis('y', y); };
    // Sets a scatterplot for a slide's first moment. o: v (numbers that differ from BASE), x, y (the axes), at (the dots' places), one.
    // A carried picture comes from wherever it is: numbers ease, words change over, dots travel
    function plot(carry, old, o) {
      Object.assign(v, BASE, o.v || {});
      if (!carry) { pic.x = o.x; pic.y = o.y; if (sw.list.length !== o.at.length) sw = W.swarm(o.at.length); sw.put(o.at); }
      else {
        const goal = Object.assign({}, v);
        Object.keys(BASE).forEach(function (k) { if (typeof old[k] === 'number' && Math.abs(old[k] - goal[k]) > .001) { v[k] = old[k]; tw(k, goal[k], k === 'side' ? 900 : 500); } });
        [['x', o.x], ['y', o.y]].forEach(function (p) { if (pic[p[0]] !== p[1]) { delete tweens[p[0] + 'A']; v[p[0] + 'A'] = old[p[0] + 'A'] || 0; if (goal[p[0] + 'A']) axis(p[0], p[1]); else pic[p[0]] = p[1]; } });
        if (v.gym >= 1 && o.v && o.v.gym) walk(o.at); else go(o.at);
      }
      pic.one = o.one == null ? -1 : o.one; pic.pick = -1;
    }
    const drawPlot = function (c, K) { W.drawPlot(c, K, Object.assign({}, v, { x: pic.x, y: pic.y, one: pic.one, pick: pic.pick, g: pic.g || 0 }), sw); };
    const drawGym = function (c, K, Y) { W.drawGym(c, K, Y, { x: pic.x, y: pic.y, xA: v.xA, yA: v.yA, folk: v.folk }, sw); };
    const inGym = { gym: 1, folk: 1 }, withR = { side: 1, rd: 1, rule: 1, mark: 1 };
    const LINE = D.height.map(p => [p[0], .055]);
    // A turn's controls can't be used while its feedback is said and the next graph comes in
    const lock = (list, on) => list.forEach(function (el) { el.disabled = on; });
    // One question about the picture, with its choices (turn.options); right() is what the stage does then
    function one(body, api, t, right) {
      let fin = false;
      const box = api.choices(body, t.options, { onRight: function (c) { fin = true; if (right) right(); api.done(c.fb); } });
      return { auto: function () { if (!fin) box.querySelector('[data-ok]').click(); } };
    }

    const SCENES = {
      // 1-1: a loose crowd walks into a line, shortest to tallest
      lineup: {
        legend: [],
        enter: function (carry, old) { plot(carry, old, { v: Object.assign({ xA: 0, yA: 0 }, inGym), x: 'height', y: 'shoe', at: D.crowd }); },
        cue: function (i) { if (i === 1) { walk(LINE); after(lag(1500), function () { axis('x', 'height'); }); } }
      },
      // 1-2: each walks forward by shoe size
      forward: {
        keeps: ['lineup'], legend: [],
        enter: function (carry, old) { plot(carry, old, { v: Object.assign({ yA: 0 }, inGym), x: 'height', y: 'shoe', at: LINE }); },
        cue: function (i) { if (i === 0) { axis('y', 'shoe'); after(lag(1700), function () { walk(D.height); }); } }
      },
      // 1-3: the same students, by hours on a phone, then by hours of sleep
      phones: {
        keeps: ['forward'], legend: [],
        enter: function (carry, old) { plot(carry, old, { v: inGym, x: 'height', y: 'shoe', at: D.height }); },
        cue: function (i) {
          if (i === 0) { after(lag(3000), function () { axis('x', 'phone'); }); after(lag(4000), function () { walk(D.phone.map((p, k) => [p[0], D.height[k][1]])); }); }
          if (i === 1) { axis('y', 'sleep'); after(lag(1200), function () { walk(D.phone); }); }
        }
      },
      // 1-4: the students become dots, then the gym fades into the look (a key moment); one dot is read
      todots: {
        keeps: ['phones'], legend: ['dot'], back: { hi: 0, guide: 0 },
        enter: function (carry, old) { plot(carry, old, { v: inGym, x: 'phone', y: 'sleep', at: D.phone, one: W.READ.a }); },
        cue: function (i) {
          if (i === 0) { after(lag(700), function () { tw('folk', 0, 900); }); after(lag(1900), function () { tw('gym', 0, 1300); }); }
          if (i > 0 && v.gym > 0) { tw('folk', 0, 300); tw('gym', 0, 600); }
          if (i === 2) { legend(['dot', 'hi']); after(lag(1900), function () { tw('hi', 1, 400); }); after(lag(3100), function () { tw('guide', 1, 1100); }); }
        }
      },
      // 1-5: another dot to read; its lines to the axes come after the answer
      read: {
        keeps: ['todots'], legend: ['dot', 'hi'], back: { hi: 0, guide: 0 },
        enter: function (carry, old) { plot(carry, old, { v: { hi: carry ? 0 : 1 }, x: 'phone', y: 'sleep', at: D.phone, one: W.READ.b }); if (carry) { v.hi = 0; delete tweens.hi; tw('hi', 1, 500); } },
        cue: function () {},
        turn: function (body, api, t) { return one(body, api, t, function () { tw('guide', 1, 1000); }); }
      },

      // 2-1: the dots go back to height and shoe size
      positive: {
        keeps: ['read'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { x: 'phone', y: 'sleep', at: D.phone }); },
        cue: function (i) { if (i === 0) { axes('height', 'shoe'); after(lag(700), function () { go(D.height); }); } }
      },
      // 2-2: and to phone use and sleep
      negative: {
        keeps: ['positive'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { x: 'height', y: 'shoe', at: D.height }); },
        cue: function (i) { if (i === 0) { axes('phone', 'sleep'); after(lag(700), function () { go(D.phone); }); } }
      },
      // 2-3: the dots wait in a row; after a prediction they go to their places (a key moment)
      none: {
        keeps: ['negative'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { x: 'phone', y: 'sleep', at: D.phone }); },
        cue: function (i) { if (i === 0) { axis('x', 'digit'); tw('hold', 1, 500); go(W.row(D.digit)); legend(['hold']); } },
        turn: function (body, api) {
          let started = false, fin = false;
          const end = function () { if (!fin) { fin = true; api.done(1, { opener: false }); } };
          predict(body, ['Go up from left to right', 'Go down from left to right', 'Show no clear direction'], function () {
            started = true; hooks.wake(); tw('hold', 0, 500); legend(['dot']); go(D.digit, { spread: 500 }); after(lag(2300) + 300, end);
          });
          return { auto: function () { if (!started) body.querySelector('.ls-actions .btn').click(); timers = []; delete tweens.hold; v.hold = 0; sw.put(D.digit); touch(); end(); } };
        }
      },
      // 2-4: the line draws across rising dots, then follows them as they fall
      bestfit: {
        keeps: ['none'], legend: ['dot', 'fit'],
        enter: function (carry, old) { plot(carry, old, { x: 'digit', y: 'sleep', at: D.digit }); },
        cue: function (i) {
          if (i === 0) { axes('height', 'shoe'); go(D.height); after(lag(2200), function () { tw('fit', 1, 1500); }); }
          if (i === 2) { axes('phone', 'sleep'); go(D.phone); }
        }
      },
      // 2-5: three pairs of variables; the dots wait in a row until the right answer
      which: {
        keeps: ['bestfit'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { x: 'phone', y: 'sleep', at: D.phone }); },
        cue: function () { axes(WHICH[0].x, WHICH[0].y); tw('hold', 1, 500); go(W.row(D.practice)); legend(['hold']); },
        turn: function (body, api, t) {
          return questions(body, api, t.questions, { count: 'Pair', live: true, total: score,
            set: function (Q) { axes(Q.x, Q.y); tw('hold', 1, 500); go(W.row(D[Q.to])); legend(['hold']); }, right: function (Q) { tw('hold', 0, 500); legend(['dot']); go(D[Q.to], { spread: 500 }); } });
        }
      },

      // 3-1: r beside the plot; its number line; then the dots turn over and r follows them
      number: {
        keeps: ['which'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { v: { side: 1 }, x: 'height', y: 'shoe', at: D.height }); },
        cue: function (i) {
          if (i === 0) tw('rd', 1, 600);
          if (i === 1) { tw('rule', 1, 600); after(lag(900), function () { tw('mark', 1, 400); }); }
          if (i === 2) after(lag(4400), function () { axes('phone', 'sleep'); go(D.phone); });
        }
      },
      // 3-2: the same dots drawing closer to their line; the shape around them shows how tightly they cluster
      strength: {
        keeps: ['number'], legend: ['dot', 'fit', 'band'], back: { fit: 0 },
        enter: function (carry, old) { plot(carry, old, { v: withR, x: 'v1', y: 'v2', at: W.family(.2) }); legend(['dot', 'fit']); },
        cue: function (i) {
          if (i === 0) { go(W.family(.2)); after(lag(1200), function () { tw('fit', 1, 1300); }); }
          if (i === 1) { legend(['dot', 'fit', 'band']); tw('band', 1, 600); }
          if (i === 2) go(W.family(.5));
          if (i === 3) go(W.family(.9));
          if (i === 4) { tw('band', 0, 500); legend(['dot', 'fit']); }
        }
      },
      // 3-3: two pairs of graphs; the second hides its numbers until the answer
      pairs: {
        legend: ['dot', 'fit'],
        enter: function () { this.set(STRONGER[0]); },
        set: function (Q) { pic.pair = Q.pair; v.num = Q.num; },
        draw: function (c, K) { const p = pic.pair.map(k => ({ pts: D[k], r: W.stats(D[k]).r })); W.drawPair(c, K, { a: p[0], b: p[1], num: v.num }); },
        cue: function () {},
        turn: function (body, api, t) { const me = this; return questions(body, api, t.questions, { count: 'Pair', set: Q => me.set(Q), right: function () { tw('num', 1, 500); }, total: score }); }
      },
      // 3-4: seven small graphs along the number line
      range: {
        legend: [],
        enter: function () { for (let i = 0; i < 7; i++) v['m' + i] = 0; v.ends = 0; },
        draw: function (c, K) { W.drawRange(c, K, { m: [0, 1, 2, 3, 4, 5, 6].map(i => v['m' + i] || 0), ends: v.ends || 0 }); },
        cue: function (i) {
          if (i === 1) { tw('m0', 1, 500); after(lag(500), function () { tw('m6', 1, 500); }); }
          if (i === 2) tw('m3', 1, 500);
          if (i === 3) { [2, 4, 1, 5].forEach(function (k, n) { after(lag(300 * n), function () { tw('m' + k, 1, 500); }); }); after(lag(1500), function () { tw('ends', 1, 500); }); }
        }
      },
      // 3-5: two graphs to estimate; the line, r and its marker come after a close estimate
      estimate: {
        legend: ['dot', 'guess'], back: { fit: 0, rd: 0, mark: 0, guess: 0 },
        enter: function (carry, old) { plot(carry, old, { v: { side: 1, rule: 1 }, x: 'v1', y: 'v2', at: D[GUESS[0]] }); },
        cue: function () {},
        turn: function (body, api, t) {
          let part = 0, on = true;
          pic.g = 0; tw('guess', 1, 400);
          const sl = slider(body, 'Your estimate of r', '−1', '+1', { min: -100, max: 100, step: 5, value: 0 }, function (x) { pic.g = x / 100; tell(); });
          const said = para(body, 'co-status'); said.setAttribute('role', 'status');
          const tell = function () { const s = W.signed(pic.g); said.textContent = 'Your estimate: ' + s; sl.setAttribute('aria-valuetext', s.replace('−', 'negative ').replace('+', 'positive ')); };
          tell();
          const btn = button(body, 'Check');
          api.nudge(btn, { question: true });
          const show = function () { lock([sl, btn], true); tw('fit', 1, 1000); tw('rd', 1, 500); tw('mark', 1, 500); legend(['dot', 'fit', 'guess']); };
          const right = function () {
            on = false; show();
            if (part === GUESS.length - 1) { api.done(1); return; }
            api.say(t.fb.a, 'good');
            api.prompt(2, { shown: function () {
              api.say('');
              part++; ['fit', 'rd', 'mark'].forEach(k => tw(k, 0, 250)); after(lag(300), function () { go(D[GUESS[part]]); });
              pic.g = 0; sl.value = 0; tell(); legend(['dot', 'guess']); on = true; lock([sl, btn], false); touch();
            } });
          };
          btn.addEventListener('click', function () {
            if (!on) return;
            const r = W.stats(D[GUESS[part]]).r, g = pic.g;
            if (Math.abs(g - r) <= CLOSE + .001) right();
            else api.say(g * r <= 0 ? t.fb.sign : Math.abs(g) > Math.abs(r) ? t.fb.strong : t.fb.weak, 'bad');
          });
          return { auto: function () { if (!on && part === GUESS.length - 1) return; settle(); timers = []; part = GUESS.length - 1; sw.put(D[GUESS[part]]); pic.g = -.4; sl.value = -40; tell(); right(); } };
        }
      },
      // 3-6: ten loose dots to drag into a strong negative correlation
      make: {
        legend: ['dot', 'fit'],
        enter: function (carry, old) { plot(carry, old, { v: Object.assign({ fit: 1 }, withR), x: 'v1', y: 'v2', at: D.make }); },
        cue: function () {},
        turn: function (body, api) {
          let hold = 0, fin = false;
          const r = () => W.stats(sw.base()).r;
          const hint = para(body, 'co-status'), said = para(body, 'sr-only');
          hint.id = 'lDragHint'; said.setAttribute('role', 'status');
          hint.textContent = 'With the keyboard, select the picture, press Enter to go from dot to dot, and use the arrow keys to move one.';
          const drag = this.drag = W.dragger(dom.canvas, { stage: S, swarm: () => sw, side: () => v.side, grab: () => hooks.wake(),
            change: function (done) { pic.pick = drag.pick(); if (done) said.textContent = 'r is now ' + W.signed(r()).replace('−', 'negative ').replace('+', 'positive ') + '.'; touch(); } });
          drag.on(true); dom.canvas.setAttribute('aria-describedby', 'lDragHint');
          const end = function () { fin = true; drag.on(false); pic.pick = -1; touch(); api.done(1); };
          this.judge = function (dt) { if (fin) return; hold = !drag.held() && r() <= GOAL ? hold + dt : 0; if (hold >= 500) end(); };
          return { auto: function () { if (fin) return; sw.put(D.make.map((p, i) => [p[0], clamp(1 - p[0] + (i % 2 ? .05 : -.05), .05, .95)])); end(); } };
        },
        tick: function (dt) { if (this.judge) this.judge(dt); },
        leave: function () { this.judge = null; if (this.drag) { this.drag.on(false); this.drag = null; } }
      },

      // 4-1: days at a beach
      beach: {
        legend: ['day'],
        enter: function (carry, old) { plot(carry, old, { x: 'ice', y: 'rescue', at: D.beach }); },
        cue: function () {},
        turn: function (body, api, t) { return one(body, api, t); }
      },
      // 4-2: the same days in their temperature's color; temperature behind both variables
      third: {
        keeps: ['beach'], legend: ['t0', 't1', 't2'], back: { third: 0 },
        enter: function (carry, old) { plot(carry, old, { x: 'ice', y: 'rescue', at: D.beach }); legend(['day']); },
        cue: function (i) {
          if (i === 0) { legend(['t0', 't1', 't2']); tw('tint', 1, 1200); }
          if (i === 2) { tw('side', 1, 900); after(lag(700), function () { tw('third', 1, 900); }); }
        }
      },
      // 4-3: sleep and mood; an arrow each way
      direction: {
        keeps: ['third'], legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { v: { side: 1 }, x: 'asleep', y: 'mood', at: D.mood }); },
        cue: function (i) {
          if (i === 1) { tw('two', 1, 500); after(lag(600), function () { tw('ab', 1, 900); }); }
          if (i === 2) { after(lag(300), function () { tw('ba', 1, 900); }); }
        }
      },
      // 4-4: three explanations, one graph
      cards: {
        legend: [],
        enter: function () { Object.assign(v, { k0: 0, k1: 0, k2: 0, same: 0 }); },
        draw: function (c, K) { W.drawCards(c, K, { k: [v.k0, v.k1, v.k2], same: v.same, pts: D.mood }); },
        cue: function (i) {
          if (i === 0) after(lag(2700), function () { tw('k0', 1, 600); });
          if (i === 1) tw('k1', 1, 600);
          if (i === 2) tw('k2', 1, 600);
          if (i === 3) tw('same', 1, 700);
        }
      },
      // 4-5: the graph gives way to two groups made by chance, then comes back with its line
      experiment: {
        legend: ['dot'],
        enter: function (carry, old) { plot(carry, old, { x: 'asleep', y: 'mood', at: D.mood }); },
        cue: function (i) {
          const words = to => ['xL', 'yL', 'xA', 'yA'].forEach(k => tw(k, to, 500));
          if (i === 1) {
            after(lag(1200), function () { words(0); }); after(lag(1700), function () { go(W.row(D.mood).map(p => [p[0], Math.round((p[0] - .04) * 25) % 2 ? .085 : .02])); });
            after(lag(3300), function () { tw('pens', 1, 600); }); after(lag(5400), function () { go(D.groups, { spread: 900 }); });
          }
          if (i === 2) tw('ask', 1, 500);
          if (i === 3) { tw('pens', 0, 400); tw('ask', 0, 300); after(lag(500), function () { words(1); go(D.mood); }); after(lag(2700), function () { legend(['dot', 'fit']); tw('fit', 1, 1200); }); }
        }
      },

      // 5-1: the quick check; each question has its own picture
      quiz: {
        legend: [],
        enter: function () { this.set(QUIZ[0]); },
        set: function (Q) {
          pic.kind = Q.pic; legend([]);
          if (Q.pic === 'scale') { v.at = 0; return; }
          if (Q.pic === 'zero') { plot(false, {}, { v: { side: 1, hold: 1 }, x: Q.x, y: Q.y, at: W.row(D.zero) }); }
          else plot(false, {}, { x: Q.x, y: Q.y, at: D[Q.pic] });
          legend(Q.pic === 'fire' ? ['blaze'] : Q.pic === 'zero' ? ['hold'] : ['dot']);
        },
        draw: function (c, K) { if (pic.kind === 'scale') W.drawScale(c, K, { at: [[-.85, v.at || 0]] }); else drawPlot(c, K); },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Question', set: Q => me.set(Q), review: true, total: score,
            right: function (Q) { if (Q.pic === 'scale') tw('at', 1, 500); else if (Q.pic === 'zero') { tw('hold', 0, 500); legend(['dot']); go(D.zero, { spread: 500 }); after(lag(1500), function () { tw('rd', 1, 500); tw('rule', 1, 500); tw('mark', 1, 500); }); } else { tw('fit', 1, 1000); legend([Q.pic === 'fire' ? 'blaze' : 'dot', 'fit']); } } });
        }
      },
      // 5-2: a scatterplot with its line and r
      wrap: {
        legend: ['dot', 'fit'],
        enter: function (carry, old) { plot(carry, old, { v: { side: 1 }, x: 'height', y: 'shoe', at: D.height }); legend(['dot']); },
        cue: function (i) { if (i === 1) { legend(['dot', 'fit']); tw('fit', 1, 1200); tw('rd', 1, 500); tw('rule', 1, 500); after(lag(600), function () { tw('mark', 1, 400); }); } },
        turn: function (body) {
          const r = row(body);
          button(r, 'Open Explore').addEventListener('click', () => hooks.explore());
          button(r, 'Start over', 'btn ghost').addEventListener('click', () => hooks.restart());
          return null;
        }
      }
    };

    /* ---------- What the player calls ---------- */
    function paint() { if (scene) { if (scene.draw) S.draw(function (c, K) { scene.draw(c, K); }, 0); else S.draw(drawPlot, v.gym || 0, drawGym); } dirty = false; }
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
        if (dt > 0 && sw.moving()) { const z = size(); if (sw.tick(dt, z[0], z[1])) moving = true; dirty = true; }
        if (scene && scene.tick && dt > 0) scene.tick(dt);
        if (dirty) paint();
        return moving || timers.length > 0 || !!X;
      },
      getData: () => null,
      setData: function () {}
    };

    S.setLook(opt.look || 'clean');
    return {
      chapters: CHAPTERS, slides: SLIDES, stage: stage, hooks: hooks, canvasStage: S,
      number: k => v[k], picture: () => pic, dots: () => sw, sceneName: () => sceneName,   // for scripted checks
      resize: function () { S.fit(); paint(); },
      redraw: paint,
      setLook: function (id) { S.setLook(id); paint(); }
    };
  };
})();
