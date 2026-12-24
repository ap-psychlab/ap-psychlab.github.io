/* Skewed Distributions — the lesson: every step's words (SLIDES; this file owns them) and the
 * stage that illustrates them. APPSYCH_SKEW.createLesson(dom, opt) returns { chapters, slides,
 * stage, hooks, resize(), recolor() }; script.js hands the first three to the player
 * (shared/lesson-player.js, whose header says what a lesson supplies).
 *
 * Every data set is made up to have the right shape and says so on its axis.
 *
 * How the lesson goes:
 * - Three steps ask for a prediction before showing the result: 2-4 (which
 *   measure will move), 3-1 (where the tail will be), 4-2 (the shape of four variables).
 * - The student's own reaction time (2-1) becomes a dot marked "You" in the next two steps. It
 *   is kept in saved progress (data.rt); without it those steps simply have no "You" dot.
 * - Histograms and curves: a smooth curve is
 *   drawn over the dots when a shape is named (1-1, 2-2, 3-2, 4-2, 4-3); in 3-4 the dots fade and
 *   only the curves are left, through 4-1; 4-2 goes back to histograms; the quick check mixes the
 *   two. While a step is about the dots themselves (the three measures), the curve is taken off.
 * - Three looks, always labeled, never color alone: the mode is a white outline on the tallest
 *   bar, the median a dashed line with the count on each side, the mean a pivot under the axis.
 *
 * A slide names a scene (SCENES). A scene has enter(carry) (set the stage for the slide's first
 * moment; carry: the last slide's picture is still there), cue(i) (what happens as narration
 * line i starts) and, for a custom Your turn, turn(body, api, t). A scene draws either on the
 * one large stage (useMain: stage.js, with an overlay for its arrows and labels) or as three small
 * ones side by side (useTrio: the three shapes).
 *
 * Animation: v holds a scene's numbers (the opacity of an arrow or a label). tw(key, to, ms)
 * eases one, after(ms, fn) runs something later, and both run on the stage clock (tick(dt), driven
 * by the player), so pausing the lesson pauses the stage. Under reduced motion tw() jumps to the
 * end and dots are in place at once; the steps of a sequence still come one at a time.
 *
 * Motion (as in Normal Distributions' lesson.js): nothing pops in or vanishes; every fade uses the even curve (ease).
 * Between slides the old picture fades out (OUT_MS), the new one is set and fades in (IN_MS), and the player holds line 1
 * until that is done. A scene that carries on the last slide's picture says so (keeps: the scene's name): then only what
 * that slide drew on it is taken back (each number tweening to 0, and the scene's takeBack()), and the dots never leave. A
 * slide opened while the lesson is paused, and every change under reduced motion, is set at once.
 * Key moments (the only livelier motion): the race from the flash (2-2), the billionaire's
 * streak (2-5), dots raining in after a prediction (3-1, 4-2).
 *
 * The stage keeps one height on every slide, so the controls under it don't move.
 */
(function () {
  'use strict';
  const SK = window.APPSYCH_SKEW = window.APPSYCH_SKEW || {};

  const CHAPTERS = ['Beyond the normal curve', 'Positive skew', 'Negative skew', 'Predicting the shape', 'Check and wrap-up'];

  /* ---------- Questions (they live only here, not in questions.js) ---------- */
  // 2-6: which measure fits. Each wrong choice says what it misses.
  const FITS = [
    { q: 'In one city, a few mansions cost far more than the other homes. Which measure best describes a typical home price?', pic: 'homes', choices: [
      { t: 'Mean', fb: 'The few mansions pull the mean up, above what a typical home costs.' },
      { t: 'Median', ok: true, fb: 'Correct. The median is the middle price, so a few very high prices don’t pull it up.' },
      { t: 'Mode', fb: 'The mode is the most common price, which may not be near the middle. Look for the measure that splits the homes in half.' }] },
    { q: 'Scores on a test form a normal curve. Which measure is the usual choice?', pic: 'plain', choices: [
      { t: 'Mean', ok: true, fb: 'Correct. In a symmetric distribution all three are about the same, and the mean uses every score.' },
      { t: 'Median', fb: 'The median would work here, because all three are about the same. But one measure uses the value of every score, so it is the usual choice.' },
      { t: 'Mode', fb: 'The mode would be close here, but it only shows the most common score. Another measure uses the value of every score.' }] },
    { q: 'Students name their favorite type of music. Which measure can describe the results?', pic: 'music', choices: [
      { t: 'Mean', fb: 'Music types are not numbers, so they can’t be added up and divided.' },
      { t: 'Median', fb: 'Music types have no order, so there is no middle one.' },
      { t: 'Mode', ok: true, fb: 'Correct. Music types are categories, not numbers, so you can only find the most common one.' }] }
  ];
  // 4-2: predict the shape. A wrong answer gets a hint about the limit, then another try; the
  // data rains in only after the right answer.
  const SHAPES = ['Normal', 'Positive skew', 'Negative skew'];
  const shapeChoices = (ok, hint, why) => SHAPES.map((t, k) => k === ok ? { t: t, ok: true, fb: why } : { t: t, fb: hint });
  const PREDICT = [
    { q: 'Hours of video games that high school students played last week. What shape do you expect?', pic: 'games',
      choices: shapeChoices(1, 'Look for a limit. No one can play less than 0 hours. Where do most students fall?',
        'Correct. No one can play less than 0 hours. Most students play a few hours, and a few play many more, so the tail is on the right.') },
    { q: 'IQ scores of 200 adults. What shape do you expect?', pic: 'iq',
      choices: shapeChoices(0, 'Most IQ scores are far from any limit, and the test is designed to give one shape.',
        'Correct. IQ tests are designed so that scores form a normal curve, and most scores are far from any limit.') },
    { q: 'Star ratings, from 1 to 5, for a very popular movie. What shape do you expect?', pic: 'stars',
      choices: shapeChoices(2, 'Most people love this movie. Which limit are most ratings near?',
        'Correct. Most people give 4 or 5 stars, and no one can give more than 5. A few low ratings form the tail on the left.') },
    { q: 'Scores on a very hard test, where most students get only a few questions right. What shape do you expect?', pic: 'hard',
      choices: shapeChoices(1, 'Most scores are low. Which limit are they near, and which way can the tail stretch?',
        'Correct. Most scores are near the lower limit of 0, and a few high scores form the tail on the right.') }
  ];
  // 5-1: the quick check
  const QUIZ = [
    { q: 'What kind of distribution is this?', pic: 'neg', review: '3-2', choices: [
      { t: 'Normal', fb: 'A normal distribution is symmetric. This one has a long tail on one side.' },
      { t: 'Positively skewed', fb: 'The tail shows the direction of the skew. Which side is the long tail on?' },
      { t: 'Negatively skewed', ok: true, fb: 'Correct. The long tail is on the left, toward the lower numbers.' },
      { t: 'Bimodal', fb: 'A bimodal distribution has two peaks. This one has one peak and a long tail.' }] },
    { q: 'In a positively skewed distribution, how do the mean and the median compare?', pic: 'pos', review: '2-3', choices: [
      { t: 'The mean is greater than the median', ok: true, fb: 'Correct. The few very high scores pull the mean up, toward the tail.' },
      { t: 'The mean is less than the median', fb: 'That is true of negative skew. In positive skew the tail is on the right, and it pulls the mean the same way.' },
      { t: 'The mean and the median are equal', fb: 'They are about equal in a symmetric distribution. A long tail pulls the mean away from the median.' },
      { t: 'They can’t be compared', fb: 'They can. Both are on the same scale as the scores.' }] },
    { q: 'A city has a few mansions that cost far more than its other homes. Which measure best describes a typical home price?', pic: 'homes', review: '2-5', choices: [
      { t: 'Mean', fb: 'The few mansions pull the mean up, above what a typical home costs.' },
      { t: 'Median', ok: true, fb: 'Correct. The median isn’t pulled up by a few very high prices.' },
      { t: 'Mode', fb: 'The mode is the most common price, which may not be near the middle.' },
      { t: 'Range', fb: 'The range measures how spread out the prices are, not their center.' }] },
    { q: 'Which variable is most likely to be positively skewed?', pic: 'trio', review: '4-1', choices: [
      { t: 'IQ scores', fb: 'IQ tests are designed so that scores form a normal curve.' },
      { t: 'Scores on an easy test', fb: 'On an easy test, scores bunch up near the top, so the tail is on the left.' },
      { t: 'Reaction times', ok: true, fb: 'Correct. The times bunch up near a lower limit, and a few slow times form a tail on the right.' },
      { t: 'Star ratings for a very popular movie', fb: 'Most ratings would be 4 or 5 stars, so the tail is on the left.' }] },
    { q: 'This distribution is positively skewed. Which line is the mean?', pic: 'lines', review: '2-3', choices: [
      { t: 'Line A', fb: 'Line A is at the peak, so it is the mode.' },
      { t: 'Line B', fb: 'Line B is between the other two, so it is the median.' },
      { t: 'Line C', ok: true, fb: 'Correct. The mean is the line closest to the tail.' }] },
    { q: 'What is a distribution with two peaks called?', pic: 'lunch', review: '4-3', choices: [
      { t: 'Bimodal', ok: true, fb: 'Correct. A bimodal distribution has two peaks, which often means two groups are mixed together.' },
      { t: 'Positively skewed', fb: 'A skewed distribution has one peak and a long tail. This one has two peaks.' },
      { t: 'Negatively skewed', fb: 'A skewed distribution has one peak and a long tail. This one has two peaks.' },
      { t: 'Normal', fb: 'A normal distribution has one peak, in the middle.' }] }
  ];

  /* ---------- The slides ---------- */
  // How a slide is written (lead, pause, wait, a turn's intro, done, fb, options, questions):
  // lesson-player.js's header and the comment above SLIDES in Normal Distributions' lesson.js. Every text the voice reads is
  // here. A conclusion built from the student's own results stays in the scene, unspoken
  // (2-1's time, 4-2's and 5-1's scores).
  const MOVED = 'The mean moved the most, because it uses the value of every score. The median stayed the same: there are still 4 times on each side of it. The mode didn’t change either.';
  const SLIDES = [
    { id: '1-1', chapter: 1, title: 'A symmetric start', scene: 'normal', lines: [
      { t: 'Each dot in this histogram is one student’s score on a test.', wait: true },   // the dots rain in
      'Most scores are near the middle, and the left side mirrors the right side.',
      { t: 'This symmetric shape is a normal distribution, drawn here as a smooth curve over the bars.', pause: 600 },   // the curve draws in
      'But many real distributions are not symmetric. In this lesson, you’ll learn to recognize them, and see what they do to the mean, median and mode.'] },
    { id: '1-2', chapter: 1, title: 'Mode, median and mean', scene: 'measures', lines: [
      'Three numbers describe the center of a distribution.',
      { t: 'The mode is the most common score. A white outline marks the tallest bar.', pause: 400 },
      { t: 'The median is the middle score. Half of the dots are on each side of the dashed line.', pause: 400 },
      { t: 'The mean is the average. It is also the balance point: the histogram would balance there, like a seesaw.', pause: 400 },
      'In a normal distribution, all three are at the center.'] },

    { id: '2-1', chapter: 2, title: 'A reaction-time test', scene: 'rtTest', lines: [
      'Here is a simple test. A light turns on, and you tap it as fast as you can.'],
      turn: { intro: 'Try it yourself.', prompt: 'Select Start and watch the light. When it turns on, tap it (or press the space bar) as fast as you can.',
        say: 'Select Start and watch the light. When it turns on, tap it, or press the space bar, as fast as you can.', custom: true } },
    { id: '2-2', chapter: 2, title: 'Reaction times', scene: 'reaction', lines: [
      { t: 'Now 200 people take the same test. Each dot stops at one person’s time.', wait: true },   // the race from the flash
      { t: 'Almost no one can respond faster than about 200 milliseconds, so the times bunch up near that lower limit.', pause: 400 },
      { t: 'A few people respond much more slowly. Their times form a long tail on the right.', pause: 600 },   // the tail, before it's named
      'A distribution with a long tail on the right is positively skewed.',
      'The tail shows the direction of the skew. A tail toward the higher numbers means positive skew.'],
      note: '<b>Positive skew:</b> a long tail on the right, toward the higher numbers' },
    { id: '2-3', chapter: 2, title: 'The mean is pulled toward the tail', scene: 'separate', lines: [
      { t: 'The mode is at the peak, where the most times are.', pause: 400 },
      { t: 'The median is the middle time. It is a little to the right of the peak.', pause: 400 },
      { t: 'The mean is the farthest to the right, toward the tail.', pause: 800 },   // the mean sliding out from the median
      'The mean uses the value of every score, so a few very slow times pull it up.',
      'In a positively skewed distribution, the mean is greater than the median.'],
      note: '<b>Positive skew:</b> the mean is greater than the median' },
    { id: '2-4', chapter: 2, title: 'Move an extreme score', scene: 'drag9', lines: [
      'Here are nine reaction times, with the same three measures.'],
      turn: { intro: 'Make a prediction first.', prompt: 'Suppose the slowest person had been even slower. Which measure would change the most?',
        more: ['Now test your prediction. Drag the slowest time, the dot on the far right, farther to the right.'], custom: true,
        done: ['Your prediction was right. ' + MOVED, MOVED] } },
    { id: '2-5', chapter: 2, title: 'One billionaire', scene: 'town', lines: [
      { t: 'Here is an example from everyday life. Each dot is one person in a small town, placed by how much money they have.', wait: true },
      { t: 'The median and the mean are close together.', pause: 600 }],
      turn: { prompt: 'A billionaire moves to town. Add her, and watch the mean.', custom: true,
        done: 'No one else in town got richer, but the mean is now over 20 million dollars. The median barely moved, so it still describes a typical person in town. This is why incomes and home prices are usually reported with the median.' } },
    { id: '2-6', chapter: 2, title: 'Which measure fits best?', scene: 'fits', lines: [
      'The best measure of the center depends on the data. Try three examples.'],
      turn: { prompt: '', custom: true, questions: FITS } },

    { id: '3-1', chapter: 3, title: 'An easy quiz', scene: 'easy', lines: [
      'Now picture an easy quiz worth 20 points. Most students score near the top.'],
      turn: { intro: 'Make a prediction.', prompt: 'Where will the long tail be?', custom: true,
        options: [
          { t: 'On the left, toward the low scores', ok: true },
          { t: 'On the right, toward the high scores', fb: 'No one can score higher than 20, so the scores can’t stretch out to the right.' },
          { t: 'There will be no tail', fb: 'A few students still score low, and no one can score above 20. So one side stretches out farther than the other.' }],
        done: 'No one can score higher than 20, so the scores bunch up near that upper limit. A few low scores form a long tail on the left.' } },
    { id: '3-2', chapter: 3, title: 'Negative skew', scene: 'negative', lines: [
      'A distribution with a long tail on the left is negatively skewed.',
      { t: 'The tail points toward the lower numbers, so the skew is negative.', pause: 600 },
      { t: 'This time the few extreme scores are low, so they pull the mean down.', ms: 5200, pause: 800 },   // the three measures, one after another
      'In a negatively skewed distribution, the mean is less than the median.'],
      note: '<b>Negative skew:</b> a long tail on the left, and the mean is less than the median' },
    { id: '3-3', chapter: 3, title: 'Label the lines', scene: 'label', lines: [
      'Here is another negatively skewed distribution. Three lines mark its mean, median and mode, but they aren’t labeled.'],
      turn: { intro: 'Look at where each line falls.', prompt: 'Which line is the mode?', more: ['Which line is the mean?'], custom: true,
        fb: { mode: 'The mode is at the peak, where the bars are tallest.', modeWrong: 'The mode is the most common score. Look for the line at the tallest bar.',
          meanWrong: 'The mean is pulled toward the tail. Which line is closest to the tail?' },
        done: 'The mean is the line closest to the tail, because the low scores pull it down. That leaves line B, the median, between the other two.' } },
    { id: '3-4', chapter: 3, title: 'Three shapes', scene: 'three', lines: [
      { t: 'A distribution’s shape is often drawn as a smooth curve instead of a histogram.', wait: true, pause: 600 },   // curves draw over the three histograms, then the dots fade
      'A normal distribution is symmetric. Its mean, median and mode are about equal.',
      'A positively skewed distribution has its tail on the right, and its mean is greater than its median.',
      { t: 'A negatively skewed distribution has its tail on the left, and its mean is less than its median.', pause: 600 },
      'In both skewed shapes, the mean is pulled toward the tail.'],
      note: '<table class="sum"><thead><tr><th>Shape</th><th>Tail</th><th>Mean and median</th></tr></thead><tbody>' +
        '<tr><td>Normal</td><td>None</td><td>About equal</td></tr><tr><td>Positive skew</td><td>Right</td><td>Mean is greater</td></tr>' +
        '<tr><td>Negative skew</td><td>Left</td><td>Mean is less</td></tr></tbody></table>' },

    { id: '4-1', chapter: 4, title: 'Limits and tails', scene: 'limits', lines: [
      'You can often predict a distribution’s shape before you see any data.',
      { t: 'Look for a limit that scores can’t pass. Then ask where most scores fall.', pause: 400 },
      { t: 'When most scores are near a lower limit, the tail can only stretch to the right. That is positive skew.', pause: 400 },
      { t: 'When most scores are near an upper limit, the tail can only stretch to the left. That is negative skew.', pause: 400 },
      'When most scores are far from any limit, expect a shape close to normal.'] },
    { id: '4-2', chapter: 4, title: 'Predict the shape', scene: 'predict', lines: [
      'Now predict the shape of four variables before you see their data. Think about limits and tails.'],
      turn: { prompt: '', custom: true, questions: PREDICT } },
    { id: '4-3', chapter: 4, title: 'Two peaks', scene: 'bimodal', lines: [
      'Some distributions don’t fit any of these three shapes.',
      { t: 'This histogram shows when students arrive at a cafeteria that serves two lunch periods.', wait: true, pause: 400 },
      'It has two peaks, one for each lunch period.',
      'A distribution with two peaks is called bimodal. It often means that two different groups are mixed together.'],
      note: '<b>Bimodal:</b> a distribution with two peaks' },
    { id: '4-4', chapter: 4, title: 'Build a distribution', scene: 'build', lines: [
      'Now build some distributions yourself. Each dot is one score, and you can drag it anywhere along the line.'],
      turn: { prompt: 'Drag the dots to make the distribution positively skewed.',
        more: ['Now make the mean at least 10 points lower than the median.', 'Finally, bring the mean, median and mode within 3 points of each other.'], custom: true,
        fb: { one: 'A few high scores pulled the mean above the median.', two: 'Low scores pull the mean down. The median only moves when scores cross the middle.' },
        done: 'When the scores are balanced around the middle, the mean, median and mode are close together.' } },

    { id: '5-1', chapter: 5, title: 'Quick check', scene: 'quiz', lines: [
      'Check what you’ve learned with six questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '5-2', chapter: 5, title: 'Wrap-up', scene: 'wrap', lines: [
      'A skewed distribution has a longer tail on one side.',
      'A tail on the right means positive skew. A tail on the left means negative skew.',
      'The mean is pulled toward the tail, while the median stays near the middle.',
      'That is why the median is often the better choice for skewed data, like income.'],
      turn: { intro: 'What next.', prompt: 'Build your own distributions in Explore, or go back to normal distributions.', tag: 'What next?', custom: true } }
  ];
  // The slides, with the words to speak
  SK.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), taking turns: the same ones as Normal Distributions
  SK.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };

  /* ---------- Made-up data (the same every time unless ?seed is given) ---------- */
  const num1 = v => Number.isInteger(v) ? String(v) : (Math.round(v * 10) / 10).toFixed(1);
  // Scores from 0 to 100 show whole numbers
  const whole = v => String(Math.round(v));
  const ms = v => Math.round(v).toLocaleString('en-US') + ' ms';
  const clock = m => { const t = 11 * 60 + Math.round(m); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  const rep = o => Object.keys(o).reduce((a, k) => a.concat(new Array(o[k]).fill(+k)), []).sort((a, b) => a - b);
  SK.lessonData = function (seed) {
    const gauss = SK.gauss, S = (gen, n, k) => SK.sample(gen, n, seed * 7919 + k).sort((a, b) => a - b);
    const within = (lo, hi, f) => g => { for (;;) { const x = f(g); if (x >= lo && x <= hi) return Math.round(x); } };
    // A peak with a long tail on one side: a normal (the peak, at mu, spread sd) plus an
    // exponential (the tail, of mean length tail; negative: a tail to the left). The usual
    // shape of reaction times, and mirrored, of scores on an easy test.
    const skewed = (mu, sd, tail) => g => mu + sd * gauss(g) - tail * Math.log(1 - g());
    const scores = { lo: 0, hi: 100, b0: -2.5, bw: 5, fmt: whole, count: 'scores', measures: ['mode', 'median', 'mean'] };
    const D = {
      normal: Object.assign({}, scores, { title: 'Test scores', room: 0.8, build: 'rain', rainMs: 3600, axis: 'Test score (made-up data)',
        values: S(within(3, 97, g => 50 + 12 * gauss(g)), 200, 1) }),
      reaction: { title: 'Reaction times', count: 'people', lo: 0, hi: 1000, b0: 0, bw: 50, room: 0.6, build: 'race', raceMs: 3400, flash: true, fmt: ms,
        measures: ['mode', 'median', 'mean'], axis: 'Reaction time in milliseconds (made-up data)',
        values: S(within(170, 940, skewed(225, 30, 140)), 200, 2) },
      drag9: { title: 'Nine reaction times', count: 'times', lo: 0, hi: 1000, b0: 0, bw: 50, room: 0.5, pMax: 26, build: 'place', fmt: ms, snap: 10, dragOnly: 8, dragMin: 600,
        measures: ['mode', 'median', 'mean'], axis: 'Reaction time in milliseconds (made-up data)', values: [240, 260, 270, 280, 300, 320, 350, 420, 600] },
      town: { title: 'Wealth in a small town', count: 'people', lo: 0, hi: 500, pixelBins: true, room: 0.78, build: 'rain', rainMs: 1300, fmt: SK.money, tick: SK.money,
        measures: ['median', 'mean'], axis: 'Wealth (made-up data)', values: S(within(25, 480, g => Math.exp(Math.log(125) + 0.6 * gauss(g))), 49, 3) },
      homes: { title: 'Home prices', count: 'homes', lo: 0, hi: 2000, b0: 0, bw: 100, room: 0.7, build: 'place', fmt: SK.money, tick: SK.money,
        measures: ['mode', 'median', 'mean'], axis: 'Home price (made-up data)', values: S(within(110, 1950, g => 170 + 130 * Math.exp(0.85 * gauss(g))), 120, 4) },
      music: { title: 'Favorite type of music', count: 'students', lo: -0.5, hi: 4.5, b0: -0.5, bw: 1, gap: 0.62, room: 0.7, pMax: 14, build: 'place', cats: ['Pop', 'Hip-hop', 'Rock', 'Country', 'Other'],
        fmt: k => ['Pop', 'Hip-hop', 'Rock', 'Country', 'Other'][k] || '', measures: ['mode'], axis: 'Favorite type of music (made-up data)', values: rep({ 0: 14, 1: 19, 2: 9, 3: 7, 4: 6 }) },
      easy: { title: 'Scores on an easy quiz', count: 'scores', lo: -0.5, hi: 20.5, b0: -0.5, bw: 1, room: 0.72, build: 'rain', rainMs: 2400, fmt: num1, ticks: [0, 5, 10, 15, 20],
        measures: ['mode', 'median', 'mean'], axis: 'Quiz score out of 20 (made-up data)', values: S(within(4, 20, skewed(19, 1, -2.8)), 120, 5) },
      label: Object.assign({}, scores, { title: 'A negatively skewed distribution', room: 0.66, build: 'place', axis: 'Score (made-up data)', short: true,
        values: S(within(8, 99, skewed(87, 4.5, -20)), 150, 6) }),
      games: { title: 'Hours of video games', count: 'students', lo: 0, hi: 40, b0: 0, bw: 2, room: 0.72, build: 'rain', rainMs: 2200, fmt: num1,
        measures: [], axis: 'Hours of video games last week (made-up data)', values: S(within(0, 39, g => Math.exp(Math.log(5) + 0.8 * gauss(g)) - 0.5), 160, 7) },
      iq: { title: 'IQ scores', count: 'adults', lo: 55, hi: 145, b0: 55, bw: 5, room: 0.72, build: 'rain', rainMs: 2200, fmt: num1, ticks: [55, 70, 85, 100, 115, 130, 145],
        measures: [], axis: 'IQ score (made-up data)', values: S(within(57, 143, g => 100 + 15 * gauss(g)), 200, 8) },
      stars: { title: 'Star ratings', count: 'ratings', lo: 0.5, hi: 5.5, b0: 0.5, bw: 1, gap: 0.6, room: 0.72, pMax: 12, build: 'rain', rainMs: 2200, fmt: num1, ticks: [1, 2, 3, 4, 5],
        measures: [], axis: 'Stars given, 1 to 5 (made-up data)', values: rep({ 1: 6, 2: 8, 3: 17, 4: 45, 5: 74 }) },
      hard: { title: 'Scores on a very hard test', count: 'scores', lo: -0.5, hi: 20.5, b0: -0.5, bw: 1, room: 0.72, build: 'rain', rainMs: 2200, fmt: num1, ticks: [0, 5, 10, 15, 20],
        measures: [], axis: 'Test score out of 20 (made-up data)', values: S(within(0, 16, skewed(1.3, 1, 2.7)), 120, 9) },
      lunch: { title: 'Arrival times at a cafeteria', count: 'students', lo: 0, hi: 100, b0: 0, bw: 5, room: 0.66, build: 'rain', rainMs: 2600, fmt: clock, tick: clock, ticks: [0, 20, 40, 60, 80, 100],
        measures: [], axis: 'Time of arrival (made-up data)', values: S(within(2, 98, g => (g() < 0.5 ? 24 : 74) + 6.5 * gauss(g)), 160, 10) },
      build: Object.assign({}, scores, { title: 'Twelve scores', room: 0.5, pMax: 26, build: 'place', axis: 'Score', draggable: true, snap: 5,   // a dragged score lands on its bar's value, so the picture is the data
        values: [30, 40, 45, 45, 50, 50, 50, 55, 55, 60, 65, 70] })
    };
    // The three small pictures: wider bins and fewer dots, so they read at a small size
    const mini = { mini: true, lo: 0, hi: 100, b0: -5, bw: 10, room: 0.86, pMax: 12, build: 'place', fmt: whole, ticks: [], measures: ['mode', 'median', 'mean'], count: 'scores' };
    const pos = S(within(2, 96, skewed(14, 5, 16)), 70, 11);
    D.trio = [
      Object.assign({}, mini, { title: 'Normal', values: S(within(6, 94, g => 50 + 15 * gauss(g)), 70, 12) }),
      Object.assign({}, mini, { title: 'Positive skew', values: pos }),
      Object.assign({}, mini, { title: 'Negative skew', values: pos.map(x => 100 - x).sort((a, b) => a - b) })
    ];
    return D;
  };

  SK.createLesson = function (dom, opt) {
    const UI = window.APPSYCH_UI, clamp = SK.clamp;
    const seed = opt.seed == null ? 3 : opt.seed, rand = SK.mulberry32(seed * 31 + 5);
    const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const instant = () => reduced.matches;
    const D = SK.lessonData(seed);
    let v = {}, F = {}, tweens = {}, timers = [], time = 0, mode = 'main', scene = null, slide = null, sceneName = '', swapped = false;
    let data = null, keyFn = null;
    const hooks = { go: null, explore: null, restart: null, save: null, wake: null };
    const main = SK.createStage({ wrap: dom.view, canvas: dom.canvas, rand: rand, announce: t => UI.announce(t),
      onGrab: function () { if (hooks.wake) hooks.wake(); }, onKey: function (e) { return keyFn ? keyFn(e) : false; } });
    // The three small stages (3-4, 4-1, the quick check, the wrap-up)
    const narrow = () => (dom.wrap.clientWidth || 600) < 560;
    const miniH = W => narrow() ? 176 : clamp(Math.round(W * 1.15), 220, main.geom().H - 40);
    dom.trio.innerHTML = D.trio.map(c => '<figure class="mini"><figcaption>' + c.title + '</figcaption><div class="mini-wrap"><canvas role="img"></canvas></div></figure>').join('');
    const minis = Array.prototype.map.call(dom.trio.children, function (fig) {
      const w = fig.querySelector('.mini-wrap');
      return { el: fig, stage: SK.createStage({ wrap: w, canvas: w.querySelector('canvas'), rand: rand, height: miniH }) };
    });

    /* ---------- Stage helpers (Normal Distributions' lesson.js, without its board) ---------- */
    const OUT_MS = 300, IN_MS = 350, ease = u => u * u * (3 - 2 * u);
    const KICK = u => u * Math.pow(1 - u, 6);
    const CARRY = (function () { let m = Infinity; for (let u = 0.01; u < 0.99; u += 0.01) m = Math.min(m, (1 - ease(u)) / KICK(u)); return m; })();
    let X = null, gone = 0, come = 1;
    function touch() { if (mode === 'main') main.touch(); else minis.forEach(m => m.stage.touch()); }
    function tw(key, to, ms) {
      if (instant() || !ms) { v[key] = to; delete tweens[key]; }
      else {
        const old = tweens[key], from = v[key] || 0, d = to - from, t = { from: from, to: to, t: 0, ms: ms, kick: 0 };
        t.lo = Math.min(from, to); t.hi = Math.max(from, to);
        if (old && d) {
          const u = old.t / old.ms, push = (tweenAt(old, u) - tweenAt(old, u - 0.02)) / (0.02 * old.ms) * ms;
          t.kick = push * d > 0 ? Math.sign(d) * Math.min(Math.abs(push), CARRY * Math.abs(d)) : push;
          if (push * d < 0) { t.lo = Math.min(t.lo, old.to); t.hi = Math.max(t.hi, old.to); }
        }
        tweens[key] = t;
      }
      touch();
    }
    function tweenAt(t, u) { u = clamp(u, 0, 1); return u >= 1 ? t.to : clamp(t.from + (t.to - t.from) * ease(u) + t.kick * KICK(u), t.lo, t.hi); }
    function after(ms, fn) { timers.push({ at: time + ms, fn: fn }); }
    function veil(a) { const o = a >= 1 ? '' : String(Math.round(a * 100) / 100); dom.view.style.opacity = o; dom.trio.style.opacity = o; }
    // Take the picture off the stage, then run next() to set the new one (Normal Distributions'
    // change(): o.still sets it at once; o.soft: the next scene keeps this picture). True while
    // the stage is changing over, so the player holds the first line.
    function change(next, o) {
      o = o || {};
      if (instant() || o.still) { X = null; gone = 0; come = 1; veil(1); next(false); return false; }
      const mid = !!X;
      if (X && X.phase === 'in') { gone = 1 - come; come = 1; X = null; }
      if (X) { X.next = next; if (X.soft) { X.soft = false; X.t = 0; } return true; }
      if (o.soft && !mid) {
        const rest = scene.rest || {};
        let any = !!(scene.takeBack && scene.takeBack());
        Object.keys(v).forEach(function (k) {
          const to = rest[k] || 0;
          if (rest[k] !== null && typeof v[k] === 'number' && Math.abs(v[k] - to) > 0.001) { tw(k, to, OUT_MS); any = true; }
        });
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
    function show(el, on) { el.toggleAttribute('hidden', !on); }
    function sizeWrap() { dom.wrap.style.minHeight = main.geom().H + 'px'; dom.trio.classList.toggle('narrow', narrow()); }
    // The one large stage. draw(ctx, kit) is the scene's overlay (arrows, labels), read from v each frame.
    function useMain(cfg, o, draw) {
      const was = mode;
      mode = 'main'; show(dom.trio, false); show(dom.view, true);
      if (was !== 'main') main.resize();
      dom.canvas.removeAttribute('tabindex'); dom.canvas.removeAttribute('aria-roledescription'); dom.canvas.removeAttribute('aria-describedby');
      keyFn = null; main.onRelease = null; main.onSettle = null; main.onPhase = null; main.onChange = null;
      main.set(cfg, o);
      main.overlay = draw || null;
      if (cfg.draggable) grab(true);
    }
    // The stage takes the keys and the pointer (a draggable picture, the reaction test), so a click
    // on it doesn't go to the next slide (lesson-player.js: the panel's click skips anything with a tabindex)
    function grab(drag) {
      dom.canvas.tabIndex = 0;
      if (drag) { dom.canvas.setAttribute('aria-roledescription', 'draggable dot plot'); dom.canvas.setAttribute('aria-describedby', 'lDragHint'); }
    }
    function all3(m, on, now) { ['mode', 'median', 'mean'].forEach(k => m.reveal(k, on, now)); }
    // The three small pictures. measures: with their three measures showing. curves: 'over' (a
    // curve over each histogram) or 'only' (the dots gone, just the curves).
    function useTrio(measures, draw, curves) {
      mode = 'trio'; show(dom.view, false); show(dom.trio, true); sizeWrap(); keyFn = null;
      minis.forEach(function (m, k) {
        m.stage.set(D.trio[k], { instant: true }); m.stage.resize();
        all3(m.stage, !!measures, true);
        if (curves) m.stage.curve(true, true);
        if (curves === 'only') m.stage.dots(false, true);
        m.stage.overlay = draw ? (ctx, kit) => draw(ctx, kit, k) : null;
        m.el.style.opacity = '';
      });
    }
    // Which small pictures are lit (the rest dim): each one's light is a number in v
    function lit(list) { minis.forEach((m, k) => tw('m' + k, list.indexOf(k) < 0 ? 0.3 : 1, 400)); }
    function syncTrio() { minis.forEach((m, k) => { const a = v['m' + k]; m.el.style.opacity = a == null || a >= 1 ? '' : a.toFixed(2); }); }
    function legend(keys, who) {
      Array.prototype.forEach.call(dom.legend.children, el => { el.hidden = keys.indexOf(el.getAttribute('data-lg')) < 0; });
      const w = dom.legend.querySelector('[data-who]'); if (w) w.textContent = who || 'score';
    }
    function button(body, text, cls) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls || 'btn'; b.textContent = text;
      body.appendChild(b);
      return b;
    }
    function row(body) { const r = document.createElement('div'); r.className = 'ls-actions'; body.appendChild(r); return r; }
    function para(body, cls) { const p = document.createElement('p'); p.className = cls; body.appendChild(p); return p; }
    // Run fn once the dots have landed (at once when they are placed without falling)
    function whenSettled(fn) { if (main.settled()) fn(); else main.onSettle = function () { main.onSettle = null; fn(); }; }

    /* ---------- Overlay pieces (each draws with an opacity from v) ---------- */
    // An arrow along a tail with a label over it; dir 1 points right
    function tailArrow(ctx, kit, a, from, to, text, name, an) {
      if (a <= 0 && an <= 0) return;
      const G = kit.G, x0 = kit.xOf(from), x1 = kit.xOf(to), y = G.axisY - G.plotH * 0.26, d = Math.sign(x1 - x0);
      ctx.globalAlpha = a; ctx.strokeStyle = kit.colors.text; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1 - 8 * d, y - 6); ctx.moveTo(x1, y); ctx.lineTo(x1 - 8 * d, y + 6); ctx.stroke();
      ctx.globalAlpha = 1;
      kit.pill(text, (x0 + x1) / 2, y - 20, 'center', a);
      if (name) kit.pill(name, (x0 + x1) / 2, y - 52, 'center', an || 0, kit.colors.mark);
    }
    // A limit scores can't pass: a dashed wall with its label
    function wall(ctx, kit, a, at, text, side) {
      if (a <= 0) return;
      const G = kit.G, x = kit.xOf(at), top = G.top + G.plotH * (G.mini ? 0.3 : 0.16);
      ctx.globalAlpha = a; ctx.strokeStyle = kit.colors.mark; ctx.lineWidth = 2.5; ctx.setLineDash([3, 5]); ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, G.axisY); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      kit.pill(text, x + (side || 0) * 8, top - 14, side > 0 ? 'left' : side < 0 ? 'right' : 'center', a, kit.colors.mark);
    }
    // Three unlabeled lines (3-3, the quick check): told apart only by where each one falls. names[k]: what a letter has
    // been found to be.
    function letterLines(ctx, kit, a, vals, names) {
      if (a <= 0) return;
      const G = kit.G, order = vals.map((x, k) => k).sort((p, q) => vals[p] - vals[q]);
      order.forEach(function (k, n) {
        const x = kit.xOf(vals[k]), L = 'ABC'[n], y = 18 + n * (G.fs + 13);   // a row each: the lines can be close together
        ctx.globalAlpha = a; ctx.strokeStyle = kit.colors.mark; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 12 + (G.axisY - y - 12) * a); ctx.stroke(); ctx.globalAlpha = 1;
        kit.pill(names && names[L] ? L + ': ' + names[L] : 'Line ' + L, x, y, 'center', a, kit.colors.mark);
      });
    }
    const reactionDraw = function (ctx, kit) {
      wall(ctx, kit, v.wall || 0, 200, 'Lower limit: about 200 ms', 1);
      tailArrow(ctx, kit, v.tail || 0, 540, 940, 'Long tail on the right', 'Positive skew', v.name || 0);
      const G = kit.G;
      kit.pill('Mean is greater than median', kit.xOf(720), G.top + G.plotH * 0.42, 'center', v.gt || 0, kit.colors.mark);
    };
    const easyDraw = function (ctx, kit) {
      wall(ctx, kit, v.wall || 0, 20.5, 'Upper limit: 20', -1);
      tailArrow(ctx, kit, v.tail || 0, 12, 3.5, 'Long tail on the left', 'Negative skew', v.name || 0);
      const G = kit.G;
      kit.pill('Mean is less than median', kit.xOf(6), G.top + G.plotH * 0.42, 'center', v.lt || 0, kit.colors.mark);
    };
    // The student's own time takes the place of the nearest of the 200, so there are still 200 people
    function withYou(cfg) {
      if (!data || !data.rt) return Object.assign({}, cfg, { you: null });
      const you = clamp(data.rt, 110, 940), vals = cfg.values.slice();
      let k = 0; vals.forEach((x, i) => { if (Math.abs(x - you) < Math.abs(vals[k] - you)) k = i; });
      vals.splice(k, 1);
      return Object.assign({}, cfg, { you: you, values: vals });
    }
    function stats(cfg) { return SK.stats(cfg.values, cfg.b0, cfg.bw, Math.floor((cfg.hi - cfg.b0) / cfg.bw - 1e-9) + 1); }
    const modeOf = cfg => { const s = stats(cfg); return cfg.b0 + (s.modes[0] + 0.5) * cfg.bw; };

    // A step of questions, one at a time, each with its own picture (2-6, 4-2, 5-1). o: count
    // (the words before "1 of 3"), next (the Next button's words), set(Q) (put its picture on the
    // stage), right(Q, then) (what the stage does after the right answer; then() when it's done),
    // total (a score at the end), review (buttons to the steps that teach what was missed).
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
        const set = function () { v = {}; tweens = {}; o.set(Q); };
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
      return { auto: function () { const b = box.querySelector('[data-ok]'); if (b.getAttribute('aria-disabled') !== 'true') b.click(); else if (!next.hidden) next.click(); else main.skip(); } };
    }

    /* ---------- Scenes ---------- */
    const ALL = ['dot', 'mode', 'median', 'mean', 'ramp'];
    const SCENES = {
      // 1-1: the dots rain in as the voice says what they are; then a center line for "mirrors"
      normal: {
        legend: ['dot', 'curve', 'ramp'], who: 'score',
        takeBack: function () { main.curve(false); return true; },   // 1-2 is about the dots
        enter: function () {
          useMain(D.normal, { hold: true }, function (ctx, kit) {
            const a = v.sym || 0, G = kit.G;
            if (a <= 0) return;
            const x = kit.xOf(50);
            ctx.globalAlpha = a * 0.8; ctx.strokeStyle = kit.colors.mark; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, G.axisY); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
            kit.pill('The left side mirrors the right side', x, 22, 'center', a);
          });
        },
        cue: function (i) { if (i === 0) main.go(); if (i === 1) tw('sym', 1, 500); if (i === 2) { tw('sym', 0, 300); after(300, () => main.curve(true)); } }
      },
      // 1-2: the same dots carry on; each measure's look arrives as it is named
      measures: {
        legend: ALL, who: 'score', keeps: 'normal',
        enter: function (carry) { if (!carry || !main.settled()) useMain(D.normal, { instant: true }); },
        cue: function (i) { if (i >= 1 && i <= 3) main.reveal(['mode', 'median', 'mean'][i - 1], true); }
      },

      // 2-1: the student's own reaction time. The light is drawn by the overlay; a tap on the
      // stage (or Space or Enter, with the stage focused) answers it. The time runs from the frame
      // that draws the light on to the tap's own timestamp.
      rtTest: {
        legend: ['you'], who: 'person',
        enter: function () {
          const me = this;
          F.rt = 'idle'; F.run = 0; F.onAt = null;
          useMain(Object.assign({}, D.reaction, { values: [], you: null, build: 'place', flash: false, measures: [] }), {}, (ctx, kit) => me.draw(ctx, kit));
        },
        draw: function (ctx, kit) {
          const G = kit.G, x = G.W / 2, y = G.top + G.plotH * 0.4, r = clamp(G.plotH * 0.2, 34, 64), on = F.rt === 'on';
          if (F.rt === 'done') { kit.pill('Your time: ' + ms(F.time), x, y, 'center', v.res == null ? 1 : v.res, kit.colors.mark); return; }
          if (on) {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
            g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, SK.ramp(0.6, 0.55)); g.addColorStop(1, SK.ramp(0.6, 0));
            ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = kit.colors.mark; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
            if (F.onAt === null) F.onAt = performance.now();
          } else {
            ctx.strokeStyle = kit.colors.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.stroke();
          }
          kit.pill(on ? 'Tap!' : F.rt === 'wait' ? 'Wait for the light…' : 'The light is off', x, y + r + 26, 'center', 1);
        },
        cue: function () {},
        turn: function (body, api) {
          const btn = button(body, 'Start');
          api.nudge(btn);
          const idle = function (label) { F.rt = 'idle'; F.run++; btn.disabled = false; btn.textContent = label; main.touch(); };
          const start = function () {
            if (F.rt === 'wait' || F.rt === 'on') return;
            const run = ++F.run;
            F.rt = 'wait'; F.onAt = null; btn.disabled = true; btn.textContent = 'Wait for the light…';
            api.say('');
            if (F.shown) { useMainTest(); }
            grab(false); dom.canvas.focus({ preventScroll: true });
            after(1400 + rand() * 2200, function () { if (F.run === run && F.rt === 'wait') { F.rt = 'on'; F.onAt = null; main.touch(); } });
            main.touch();
          };
          // A new try clears the last result's dot
          const me = this;
          const useMainTest = function () { F.shown = false; main.set(Object.assign({}, D.reaction, { values: [], you: null, build: 'place', flash: false, measures: [] }), {}); main.overlay = (ctx, kit) => me.draw(ctx, kit); };
          const answer = function (at) {
            if (F.rt === 'wait' || (F.rt === 'on' && F.onAt === null)) {
              idle('Start again');
              api.say('Too soon. Wait until the light turns on, then tap it.');
              btn.focus({ preventScroll: true });
              return true;
            }
            if (F.rt !== 'on') return false;
            const t = Math.max(1, Math.round(at - F.onAt));
            F.time = t; F.rt = 'done'; F.run++; F.shown = true;
            data = { rt: t }; if (hooks.save) hooks.save();
            main.set(Object.assign({}, D.reaction, { values: [], you: clamp(t, 110, 940), build: 'place', flash: false, measures: [] }), {});
            main.overlay = (ctx, kit) => me.draw(ctx, kit); main.reveal('you', true);
            v.res = 0; tw('res', 1, 400);
            btn.disabled = false; btn.textContent = 'Try again'; btn.className = 'btn alt';
            api.done('Your time was ' + ms(t).replace(' ms', ' milliseconds') + ', about ' + (t / 1000).toFixed(2) + ' seconds. ' +
              (t < 150 ? 'That is faster than almost anyone can respond, so you may have guessed when the light would turn on.' : t <= 500 ? 'Most people take between 200 and 500 milliseconds.' : 'Most people take between 200 and 500 milliseconds, so try again if something slowed you down.') +
              ' Your time is the dot marked “You”.', { opener: false });
            return true;
          };
          btn.addEventListener('click', start);
          F.down = function (e) { if (answer(e.timeStamp)) e.preventDefault(); };
          dom.canvas.addEventListener('pointerdown', F.down);
          keyFn = function (e) { return (e.key === ' ' || e.key === 'Enter') && (F.rt === 'wait' || F.rt === 'on') ? answer(e.timeStamp) : false; };
          return { auto: function () { if (F.rt === 'idle' || F.rt === 'done') start(); F.rt = 'on'; F.onAt = performance.now() - (opt.testRt || 287); answer(performance.now()); } };
        },
        leave: function () { if (F.down) dom.canvas.removeEventListener('pointerdown', F.down); }
      },

      // 2-2: the race. Then the lower limit, the tail, and its name.
      reaction: {
        legend: ['dot', 'you', 'curve', 'ramp'], who: 'person',
        takeBack: function () { main.curve(false); return true; },
        enter: function () { useMain(withYou(D.reaction), { hold: true }, reactionDraw); if (!data || !data.rt) legend(['dot', 'curve', 'ramp'], 'person'); },
        cue: function (i) {
          if (i === 0) { main.go(); whenSettled(() => main.reveal('you', true)); }
          if (i === 1) tw('wall', 1, 500);
          if (i === 2) { tw('wall', 0, 300); after(300, () => tw('tail', 1, 600)); }
          if (i === 3) { tw('name', 1, 400); main.curve(true); }   // the shape, as it is named
        }
      },
      // 2-3: the same people; the three measures arrive one at a time, the mean sliding out from the median
      separate: {
        legend: ['dot', 'you', 'mode', 'median', 'mean', 'ramp'], who: 'person', keeps: 'reaction',
        enter: function (carry) {
          if (!carry || !main.settled()) { useMain(withYou(D.reaction), { instant: true }, reactionDraw); main.reveal('you', true, true); }
          if (!data || !data.rt) legend(['dot', 'mode', 'median', 'mean', 'ramp'], 'person');
        },
        cue: function (i) {
          if (i <= 2) main.reveal(['mode', 'median', 'mean'][i], true);
          if (i === 4) tw('gt', 1, 400);
        }
      },
      // 2-4: predict, then drag the slowest time (the only dot that moves, and only to the right,
      // so the conclusion's words hold whatever the student does)
      drag9: {
        legend: ['dot', 'mode', 'median', 'mean'], who: 'person',
        enter: function () {
          F.cfg = Object.assign({}, D.drag9, { draggable: false });
          useMain(F.cfg, {}, function (ctx, kit) {
            const a = v.hint || 0;
            if (a <= 0) return;
            const G = kit.G, x = kit.xOf(main.values()[8]), y = G.axisY - 46;
            ctx.globalAlpha = a; ctx.strokeStyle = kit.colors.mark; ctx.lineWidth = 2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x + 18, y + 30); ctx.lineTo(x + 58, y + 30); ctx.lineTo(x + 50, y + 24); ctx.moveTo(x + 58, y + 30); ctx.lineTo(x + 50, y + 36); ctx.stroke(); ctx.globalAlpha = 1;
            kit.pill('Drag this dot', x, y, 'center', a, kit.colors.mark);
          });
          all3(main, true, true);
        },
        cue: function () {},
        turn: function (body, api) {
          const r = row(body), names = ['Mean', 'Median', 'Mode'];
          r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Your prediction');
          let pred = null, done = false;
          const finish = function () {
            if (done) return;
            done = true; tw('hint', 0, 300);
            api.done(pred === 'Mean' ? 1 : 2, { opener: pred === 'Mean' });
          };
          const test = function () {
            F.cfg.draggable = true; grab(true); dom.canvas.classList.add('drag'); main.select(8);
            tw('hint', 1, 400);
            main.onChange = function () { if ((v.hint || 0) > 0 && main.values()[8] > 620 && !tweens.hint) tw('hint', 0, 300); };
            main.onRelease = function () { if (main.values()[8] >= 800) finish(); };
          };
          const bs = names.map(function (n) {
            const b = button(r, n, 'btn alt');
            b.setAttribute('aria-pressed', 'false');
            b.addEventListener('click', function () {
              if (pred) return;
              pred = n; b.setAttribute('aria-pressed', 'true');
              bs.forEach(x => { if (x !== b) x.disabled = true; });
              api.say('You predicted the ' + n.toLowerCase() + '.');
              api.prompt(2); test();
            });
            return b;
          });
          return { auto: function () { if (!pred) bs[0].click(); else { main.setValue(8, 900); main.onRelease(); } } };
        }
      },
      // 2-5: the town, then the billionaire's streak (stage.js); the turn ends when the view has slid back
      town: {
        legend: ['dot', 'median', 'mean'], who: 'person',
        enter: function () { useMain(D.town, { hold: true }); },
        cue: function (i) {
          if (i === 0) main.go();
          if (i === 1) { main.reveal('median', true); after(900, () => main.reveal('mean', true)); }
        },
        turn: function (body, api) {
          const btn = button(body, 'Add the billionaire');
          api.nudge(btn);
          const run = function () {
            if (btn.disabled) return;
            if (!main.settled()) main.skip();
            main.reveal('median', true); main.reveal('mean', true);
            btn.disabled = true;
            main.onPhase = function (p) { if (p === 'done') { api.done(1); UI.announce('The mean is now ' + SK.money(main.measures().mean) + '. The median is ' + SK.money(main.measures().med) + '.'); } };
            if (!main.addHer()) btn.disabled = false;
          };
          btn.addEventListener('click', run);
          return { auto: run };
        }
      },
      // 2-6: three examples. After the right answer the picture shows why.
      fits: {
        legend: ['dot'], who: 'score',
        pics: { homes: D.homes, plain: Object.assign({}, D.normal, { build: 'place' }), music: D.music },
        enter: function () { useMain(this.pics.homes, {}); },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Example', next: 'Next example',
            set: function (Q) { useMain(me.pics[Q.pic], {}); legend(Q.pic === 'music' ? ['dot', 'mode'] : ALL, Q.pic === 'homes' ? 'home' : Q.pic === 'music' ? 'student' : 'score'); },
            right: function (Q, then) { all3(main, true); then(); },
            total: (n, of) => 'You chose ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },

      // 3-1: the prediction; the quiz scores rain in after the right answer
      easy: {
        legend: ['dot', 'ramp'], who: 'score',
        enter: function () { useMain(D.easy, { hold: true }, easyDraw); },
        cue: function () {},
        turn: function (body, api, t) {
          const box = api.choices(body, t.options, { onRight: function () {
            main.go();
            whenSettled(function () { tw('wall', 1, 500); api.done(1); });
          } });
          return { auto: function () { const b = box.querySelector('[data-ok]'); if (b.getAttribute('aria-disabled') !== 'true') b.click(); else main.skip(); } };
        }
      },
      // 3-2: the same scores; the tail is named, then the three measures
      negative: {
        legend: ['dot', 'curve', 'mode', 'median', 'mean', 'ramp'], who: 'score', keeps: 'easy',
        enter: function (carry) { if (!carry || !main.settled()) useMain(D.easy, { instant: true }, easyDraw); },
        cue: function (i) {
          if (i === 0) { tw('tail', 1, 600); after(900, () => { tw('name', 1, 400); main.curve(true); }); }
          if (i === 2) { tw('tail', 0, 300); tw('name', 0, 300); main.curve(false); main.reveal('mode', true); after(1300, () => main.reveal('median', true)); after(2600, () => main.reveal('mean', true)); }
          if (i === 3) tw('lt', 1, 400);
        }
      },
      // 3-3: three lines alike, lettered A to C from the left. The mode first (the peak), then the
      // mean (closest to the tail); the median is what is left.
      label: {
        legend: ['dot', 'ramp'], who: 'score',
        enter: function () {
          const s = stats(D.label);
          F.vals = [s.mean, s.med, modeOf(D.label)]; F.names = {};
          useMain(D.label, {}, (ctx, kit) => letterLines(ctx, kit, v.ln || 0, F.vals, F.names));
          tw('ln', 1, 700);
        },
        cue: function () {},
        turn: function (body, api, t) {
          let box = api.choices(body, [{ t: 'Line A', fb: t.fb.modeWrong }, { t: 'Line B', fb: t.fb.modeWrong }, { t: 'Line C', ok: true }], { onRight: function () {
            F.names.C = 'Mode'; main.touch();
            api.say(t.fb.mode, 'good');
            api.prompt(2, { shown: function () { box.remove(); box = null; }, asked: function () {
              box = api.choices(body, [{ t: 'Line A', ok: true }, { t: 'Line B', fb: t.fb.meanWrong }], { onRight: function () {
                F.names.A = 'Mean'; F.names.B = 'Median'; main.touch();
                api.done(1);
              } });
            } });
          } });
          return { auto: function () { const b = box && box.querySelector('[data-ok]'); if (b && b.getAttribute('aria-disabled') !== 'true') b.click(); } };
        }
      },
      // 3-4: the three shapes side by side. First a curve draws over each histogram and the dots
      // fade, leaving the curves; then each is lit as it is named.
      three: {
        legend: ['dot', 'curve', 'mode', 'median', 'mean'], who: 'score',
        draw: function (ctx, kit, k) {
          const G = kit.G, y = G.top + G.plotH * 0.3;
          if (k === 1) { kit.pill('Mean > median', G.W * 0.68, y, 'center', v.c1 || 0, kit.colors.mark); wall(ctx, kit, v.w1 || 0, 0, 'Lower limit', 1); }
          if (k === 2) { kit.pill('Mean < median', G.W * 0.32, y, 'center', v.c2 || 0, kit.colors.mark); wall(ctx, kit, v.w2 || 0, 100, 'Upper limit', -1); }
          // "Pulled toward the tail": an arrow from the median toward the tail
          const a = v.pull || 0, m = minis[k].stage.measures();
          if (a > 0 && k > 0 && m) {
            const d = k === 1 ? 1 : -1, x0 = kit.xOf(m.med) + 6 * d, x1 = x0 + 44 * d * a, yy = G.axisY - G.plotH * 0.5;
            ctx.globalAlpha = a; ctx.strokeStyle = kit.colors.mark; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.lineTo(x1 - 8 * d, yy - 6); ctx.moveTo(x1, yy); ctx.lineTo(x1 - 8 * d, yy + 6); ctx.stroke(); ctx.globalAlpha = 1;
          }
        },
        enter: function () { useTrio(true, this.draw); },
        sync: syncTrio,
        rest: { m0: 1, m1: 1, m2: 1 },
        cue: function (i) {
          if (i === 0) {
            minis.forEach((m, k) => after(k * 450, () => m.stage.curve(true)));
            after(3200, function () { minis.forEach(m => m.stage.dots(false)); legend(['curve', 'mode', 'median', 'mean'], 'score'); });
          }
          if (i >= 1 && i <= 3) lit([i - 1]);
          if (i === 2) tw('c1', 1, 400);
          if (i === 3) tw('c2', 1, 400);
          if (i === 4) { lit([1, 2]); tw('pull', 1, 700); }
        }
      },

      // 4-1: the three curves carry on, without their measures; a wall marks each limit
      limits: {
        legend: ['curve', 'limit'], who: 'score', keeps: 'three',
        enter: function (carry) {
          if (!carry) useTrio(false, SCENES.three.draw, 'only');
          else minis.forEach(m => { all3(m.stage, false); m.stage.curve(true, true); m.stage.dots(false); });
        },
        sync: syncTrio,
        cue: function (i) {
          if (i === 2) { lit([1]); tw('w1', 1, 500); }
          if (i === 3) { lit([2]); tw('w2', 1, 500); }
          if (i === 4) lit([0]);
        }
      },
      // 4-2: four variables. An empty axis until the right shape is chosen; then the dots rain in.
      predict: {
        legend: ['dot', 'curve', 'ramp'], who: 'person',
        enter: function () { useMain(D.games, { hold: true }); },
        cue: function () {},
        turn: function (body, api, t) {
          return questions(body, api, t.questions, { count: 'Variable', next: 'Next variable',
            set: function (Q) { useMain(D[Q.pic], { hold: true }); legend(Q.pic === 'stars' ? ['dot', 'ramp'] : ['dot', 'curve', 'ramp'], { games: 'student', iq: 'adult', stars: 'rating', hard: 'score' }[Q.pic]); },
            // Back to histograms: the dots rain in, then the curve draws over them (not over the
            // star ratings: five separate values have no smooth shape)
            right: function (Q, then) { main.go(); whenSettled(function () { if (Q.pic !== 'stars') main.curve(true); then(); }); },
            total: (n, of) => 'You predicted ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },
      // 4-3: two peaks
      bimodal: {
        legend: ['dot', 'curve', 'ramp'], who: 'student',
        enter: function () {
          useMain(D.lunch, { hold: true }, function (ctx, kit) {
            const G = kit.G, y = G.top + G.plotH * 0.12;
            kit.pill('First lunch', kit.xOf(24), y, 'center', v.pk || 0, kit.colors.mark);
            kit.pill('Second lunch', kit.xOf(74), y, 'center', v.pk || 0, kit.colors.mark);
            kit.pill('Bimodal: two peaks', kit.xOf(49), 22, 'center', v.bi || 0);
          });
        },
        cue: function (i) { if (i === 1) main.go(); if (i === 2) { tw('pk', 1, 500); main.curve(true); } if (i === 3) tw('bi', 1, 400); }
      },
      // 4-4: three challenges. Each is checked when a dot is let go (or moved with a key), never in the middle of a drag.
      build: {
        legend: ['dot', 'mode', 'median', 'mean'], who: 'score',
        enter: function () { useMain(D.build, {}); all3(main, true, true); },
        cue: function () {},
        // The tests use the mean and median as the labels show them (whole numbers), so the
        // readout, the labels and a pass always agree
        tests: [
          m => m.skew >= 0.5 && Math.round(m.mean) - Math.round(m.med) >= 3,
          m => Math.round(m.med) - Math.round(m.mean) >= 10,
          function (m) {
            if (!m.modes.length || m.modes.length > 2) return false;
            const mean = Math.round(m.mean), med = Math.round(m.med);
            return m.modes.some(function (k) { const c = D.build.b0 + (k + 0.5) * D.build.bw; return Math.max(mean, med, c) - Math.min(mean, med, c) <= 3; });
          }],
        turn: function (body, api, t) {
          const me = this, head = para(body, 'ls-qn'), live = para(body, 'build-live');
          let at = 0, open = true;
          const say = function () {
            const m = main.measures(); if (!m) return;
            const d = Math.round(m.mean) - Math.round(m.med), n = Math.abs(d);
            live.textContent = !d ? 'The mean and the median are equal.' : 'The mean is ' + n + (n === 1 ? ' point ' : ' points ') + (d > 0 ? 'higher' : 'lower') + ' than the median.';
          };
          const heading = () => { head.textContent = 'Challenge ' + (at + 1) + ' of 3'; };
          const check = function () {
            say();
            const m = main.measures();
            if (!open || !m || !me.tests[at](m)) return;
            if (at === 2) { open = false; api.done(1); return; }
            open = false;
            api.say(at === 0 ? t.fb.one : t.fb.two, 'good');
            at++;
            api.prompt(at + 1, { shown: heading, asked: function () { open = true; } });
          };
          heading(); say();
          main.onChange = say; main.onRelease = check;
          const sets = [[30, 30, 35, 35, 35, 40, 40, 40, 45, 60, 80, 95], [5, 20, 40, 70, 70, 75, 75, 75, 80, 80, 80, 85], [30, 40, 45, 45, 50, 50, 50, 55, 55, 60, 65, 70]];
          return { auto: function () { if (!open) return; sets[at].forEach((x, k) => main.setValue(k, x)); check(); } };
        }
      },

      // 5-1: six questions, each with its picture
      quiz: {
        legend: ['dot'], who: 'score',
        enter: function () { F.pos = withYou(D.reaction); F.pos.you = null; this.set(QUIZ[0]); },
        set: function (Q) {
          const plain = c => Object.assign({}, c, { build: 'place', measures: [] });
          // How each question's shape is drawn: histograms (neg, homes), a histogram with its curve
          // (pos), and curves alone (trio, lines, lunch)
          const look = { neg: 'dots', homes: 'dots', pos: 'both', lines: 'curve', lunch: 'curve' }[Q.pic];
          if (Q.pic === 'trio') { useTrio(false, null, 'only'); legend(['curve'], 'score'); return; }
          if (Q.pic === 'lines') {
            // The mode's line is at the curve's peak (the tallest bar's value can sit a little to one side of it)
            const c = plain(D.reaction), s = stats(c);
            useMain(c, {}, (ctx, kit) => letterLines(ctx, kit, 1, [main.peak() == null ? modeOf(c) : main.peak(), s.med, s.mean], null));
          } else useMain(plain({ neg: D.label, pos: D.reaction, homes: D.homes, lunch: D.lunch }[Q.pic]), {});
          if (look !== 'dots') main.curve(true, true);
          if (look === 'curve') main.dots(false, true);
          legend(look === 'dots' ? ['dot', 'ramp'] : look === 'both' ? ['dot', 'curve', 'ramp'] : ['curve'], { homes: 'home', lunch: 'student', pos: 'person', lines: 'person' }[Q.pic] || 'score');
        },
        cue: function () {},
        turn: function (body, api, t) {
          const me = this;
          return questions(body, api, t.questions, { count: 'Question', set: Q => me.set(Q), review: true,
            total: (n, of) => 'You answered ' + n + ' of ' + of + ' correctly on the first try.' });
        }
      },
      // 5-2: the three shapes once more
      wrap: {
        legend: ['dot', 'curve', 'mode', 'median', 'mean'], who: 'score',
        enter: function () { useTrio(true, SCENES.three.draw, 'over'); },
        sync: syncTrio,
        cue: function (i) { if (i === 1) lit([1, 2]); if (i === 2) tw('pull', 1, 700); if (i === 3) lit([0, 1, 2]); },
        turn: function (body) {
          const r = row(body);
          button(r, 'Open Explore').addEventListener('click', () => hooks.explore());
          const a = document.createElement('a');
          a.className = 'btn alt'; a.href = '../normal-distributions/'; a.textContent = 'Back to Normal Distributions';
          r.appendChild(a);
          button(r, 'Start over', 'btn ghost').addEventListener('click', () => hooks.restart());
          return null;
        }
      }
    };

    /* ---------- What the player calls ---------- */
    const stage = {
      enter: function (s, moving) {
        const sc = SCENES[s.scene];
        const set = function (carry) {
          if (scene && scene.leave) scene.leave();
          slide = s; scene = sc; sceneName = s.scene; swapped = false;
          v = {}; F = {}; tweens = {}; timers = [];
          legend(sc.legend || [], sc.who);
          sc.enter(!!carry);
          const label = 'Illustration: ' + s.title;
          dom.trio.setAttribute('aria-label', label);
          touch();
        };
        return change(set, { still: !moving || !scene, soft: !!sc.keeps && sc.keeps === sceneName && !swapped });
      },
      cue: function (s, i) { settle(); scene.cue(i); },
      leave: function () { timers = []; tweens = {}; if (scene && scene.leave) scene.leave(); main.onRelease = null; main.onSettle = null; main.onPhase = null; main.onChange = null; keyFn = null; },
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
        let any = false;
        for (const k in tweens) {
          const t = tweens[k];
          t.t += dt;
          const u = clamp(t.t / t.ms, 0, 1);
          v[k] = tweenAt(t, u);
          if (u >= 1) delete tweens[k];
          any = true;
        }
        if (any) { moving = true; touch(); }
        if (scene && scene.sync) scene.sync();
        if (mode === 'main') { if (main.tick(dt)) moving = true; }
        else minis.forEach(m => { if (m.stage.tick(dt)) moving = true; });
        return moving || timers.length > 0 || !!X;
      },
      getData: () => data,
      setData: function (d) { data = d && typeof d.rt === 'number' && d.rt > 0 ? { rt: d.rt } : null; }
    };

    sizeWrap();
    return {
      chapters: CHAPTERS, slides: SLIDES, stage: stage, hooks: hooks, main: main, minis: minis,
      number: k => v[k], flag: k => F[k],   // for scripted checks
      resize: function () { if (mode === 'main') main.resize(); sizeWrap(); if (mode === 'trio') minis.forEach(m => m.stage.resize()); },
      recolor: function () { main.recolor(); minis.forEach(m => m.stage.recolor()); }
    };
  };
})();
