/* Normal Distributions — the lesson: every slide's words (SLIDES; this file owns them) and the
 * stage that illustrates them. APPSYCH_ND.createLesson(dom, opt) returns { chapters, slides,
 * stage, resize(), recolor() }; script.js hands the first three to the player
 * (shared/lesson-player.js).
 *
 * Data that isn't from the board is made up to have the right shape and labeled "made-up data" on screen.
 *
 * A slide names a scene (SCENES below). A scene has enter() (set the stage for the slide's first
 * moment), cue(i) (what happens as narration line i starts) and, for a custom Your turn, turn(body,
 * api). A turn with one button that moves it forward (Drop, Count, Next question) names it with
 * api.nudge(btn) so the player can pulse it when the student waits; answer choices are never named.
 * Pacing: a slide's lead and a line's pause (lesson-player.js) give new information on the stage time
 * alone before the next words. Scenes draw either on the board (useBoard: board.js, with its histogram underneath), as
 * a chart (useChart: a function that returns charts.js markup from the scene's numbers) or as
 * number tiles (useTiles: HTML in the extras strip; see TILES below).
 *
 * Animation: v holds a scene's numbers (opacities, progress). tw(key, to, ms) eases one, after(ms,
 * fn) runs something later, and both run on the stage clock (tick(dt), driven by the player), so
 * pausing the lesson pauses the stage. Under reduced motion tw() jumps to the end and beads land
 * at once; the steps of a sequence still come one at a time.
 *
 * Motion: nothing on the stage pops in or vanishes. Within a slide a scene tweens numbers (bars
 * grow, a curve or a box draws in, a label fades, a marker slides to its new score). Every
 * move and fade speeds up gently, is fastest in the middle and slows to its end (ease; the CSS
 * moves use the same curve, lesson-player.css's --ls-ease). A value never overshoots. A move given a new target midway
 * carries its speed on, never past it. A histogram's bars under falling beads follow their counts instead (board.js,
 * Pitfalls: the bars flow).
 * Between slides the stage changes over (change(), below): the old picture goes out in OUT_MS
 * (bars shrink to zero, the beads' paths and a chart fade), the new one is set, and a chart comes
 * in over IN_MS (its bars grow). One change-over is a move instead: from 1-5 to 2-1 the board
 * fades while the student's own bars grow into the large histogram (handOver, below). The player holds line 1 until that is done, so the words never start
 * over a picture that is still changing. Two boards in a row keep their pegs: only what the beads
 * left goes, and when the number of rows differs the layout changes once the bars are gone. A
 * scene that carries on the last slide's picture says so (keeps: the scene's name): then only
 * what that slide drew on it is taken back, each number tweening to 0 (or to the old scene's
 * `rest` value; null leaves a number where it is), and the picture itself never leaves. Number
 * tiles carry on the same way: the old scene's takeBack() clears its marks, and the new scene's
 * enter(true) keeps the tiles that are there (3-1 to 3-1b). A slide opened while the lesson is paused,
 * and every change under reduced motion, is set at once.
 * A scene's sync(view) copies its tweened numbers onto the board's view each frame (the board
 * draws from its view, not from v).
 *
 * "Your 1,000 beads": the result of slide 1-5 (data.big, a board snapshot) is reused by the
 * histogram slides and kept in saved progress. Opening a later slide without it (a chapter link,
 * the step menu) makes one, and the first slide that needs it (beads: true in SLIDES) says so in a
 * note on its card (stage.notice; data.madeFor remembers which slide, so the note is still there
 * after a reload or on coming back). They are a random batch chosen to look typical (typicalBatch).
 *
 * The stage keeps one height (a 10-row board plus its histogram) so the controls under it don't
 * move between slides; smaller boards sit at the bottom of that space, charts in the middle.
 */
(function () {
  'use strict';
  const ND = window.APPSYCH_ND, CH = ND.charts, clamp = ND.clamp;
  const fmt = v => v.toLocaleString('en-US');
  const MINUS = '−', DIV = '÷';

  const CHAPTERS = ['The board', 'The normal curve', 'Center and spread', 'Regression toward the mean', 'Check and wrap-up'];

  /* ---------- Made-up data sets ---------- */
  const rep = o => Object.keys(o).reduce((a, k) => a.concat(new Array(o[k]).fill(+k)), []).sort((a, b) => a - b);
  // Slides 3-1 to 3-1d and 3-2: plain scores on tiles, not a chart. In each set the mode, median and mean
  // are three different numbers (1, 2, 3 and 2, 3, 4). Each set has an odd number of scores (one middle score).
  // EVEN4 is for the median of an even set: its middle two, 3 and 5, average to 4, which isn't a score.
  const CENTER5 = [1, 1, 2, 4, 7], EVEN4 = [2, 3, 5, 8], CENTER7 = [1, 2, 2, 3, 4, 6, 10];
  // Two classes with the same mean (75): standard deviations of exactly 4 and 8, ranges 16 and 32
  const CLASS_A = rep({ 67: 1, 69: 2, 71: 3, 73: 4, 75: 5, 77: 4, 79: 3, 81: 2, 83: 1 });
  const CLASS_B = rep({ 59: 1, 63: 2, 67: 3, 71: 4, 75: 5, 79: 4, 83: 3, 87: 2, 91: 1 });
  const SCORES = [80, 78, 83, 81, 97, 82, 79, 84];            // one student's tests; the others average 81
  // 100 anxiety scores (mean about 20), the 20 highest, and those students a week later: each one
  // keeps about half of its distance from the mean, plus a little chance
  const ANX = (function () {
    const r = ND.mulberry32(11), all = [];
    for (let i = 0; i < 100; i++) all.push(clamp(Math.round(20 + 5 * Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * Math.cos(6.2832 * r())), 6, 34));
    all.sort((a, b) => a - b);
    const top = all.slice(80), cut = top[0];
    return { all: all, cut: cut, next: top.map(s => Math.round(20 + 0.45 * (s - 20) + (r() * 5 - 2.5))).sort((a, b) => a - b) };
  })();
  const PATHS2 = [[0, 0], [0, 1], [1, 0], [1, 1]], PATH_NAMES = ['Left, left', 'Left, right', 'Right, left', 'Right, right'];
  const IQ_TICKS = [55, 70, 85, 100, 115, 130, 145].map((v, i) => ({ v: v, label: String(v), sub: i === 3 ? 'Mean' : (i < 3 ? MINUS : '+') + Math.abs(i - 3) + ' SD' }));
  const SD_TICKS = [-3, -2, -1, 0, 1, 2, 3].map(k => ({ v: k, label: k === 0 ? 'Mean' : (k < 0 ? MINUS : '+') + Math.abs(k) + ' SD' }));

  /* ---------- The quick check (slide 5-1). The questions live only here, not in questions.js. ---------- */
  const QUIZ = [
    { q: 'Which description best fits this distribution?', pic: 'hist', review: '2-2', choices: [
      { t: 'Symmetric: the left side mirrors the right side', ok: true, fb: 'Correct. The bars rise to one peak in the middle and fall the same way on both sides.' },
      { t: 'Most scores are at one end', fb: 'Look again: the tallest bars are in the middle, not at one end.' },
      { t: 'Every score is equally common', fb: 'If every score were equally common, the bars would all be about the same height.' },
      { t: 'It has two separate peaks', fb: 'Count the peaks. There is one, in the middle.' }] },
    { q: 'In a normal distribution, how do the mean, median and mode compare?', pic: 'curve', review: '3-3', choices: [
      { t: 'The mean is the highest of the three', fb: 'That can happen in other shapes. A normal distribution is symmetric, so nothing pulls the mean to one side.' },
      { t: 'They are all about the same', ok: true, fb: 'Correct. In a normal distribution, all three are at the center.' },
      { t: 'The mode is the lowest of the three', fb: 'The mode is at the peak, and in a normal distribution the peak is in the center.' },
      { t: 'They can’t be compared', fb: 'They can. All three describe the center, on the same scale as the scores.' }] },
    { q: 'Find the median of these scores: 2, 4, 5, 7, 9.', pic: 'five', review: '3-1b', choices: [
      { t: '4', fb: 'Count in from both ends until you reach the middle score.' },
      { t: '5', ok: true, fb: 'Correct. With five scores in order, the third one is in the middle.' },
      { t: '5.4', fb: '5.4 is the mean (27 ' + DIV + ' 5). The median is the middle score.' },
      { t: '7', fb: 'Count in from both ends until you reach the middle score.' }] },
    { q: 'Find the range of these scores: 62, 70, 75, 81, 94.', pic: 'range', review: '3-4', choices: [
      { t: '19', fb: 'The range uses only the highest and lowest scores.' },
      { t: '32', ok: true, fb: 'Correct. The highest score minus the lowest score: 94 ' + MINUS + ' 62 = 32.' },
      { t: '75', fb: '75 is the median. The range is the highest score minus the lowest score.' },
      { t: '76.4', fb: '76.4 is the mean. The range is the highest score minus the lowest score.' }] },
    { q: 'In a normal distribution, about what percent of scores are within 1 standard deviation of the mean?', pic: 'one', review: '3-5', choices: [
      { t: '34%', fb: '34 percent is the share on one side of the mean. Count both sides.' },
      { t: '50%', fb: '50 percent is the share below the mean.' },
      { t: '68%', ok: true, fb: 'Correct. About 68 percent are within 1 standard deviation, 95 percent within 2, and 99.7 percent within 3.' },
      { t: '95%', fb: '95 percent is the share within 2 standard deviations.' }] },
    { q: 'Scores on a test form a normal curve with a mean of 500 and a standard deviation of 100. About what percent of scores are between 300 and 700?', pic: 'test', review: '3-6', choices: [
      { t: '50%', fb: '300 and 700 are each 2 standard deviations from the mean. Use the 68–95–99.7 rule.',
        fbSay: '300 and 700 are each 2 standard deviations from the mean. Use the 68, 95, 99.7 rule.' },   // the voice reads "–" as "to"
      { t: '68%', fb: '68 percent is within 1 standard deviation: 400 to 600.' },
      { t: '95%', ok: true, fb: 'Correct. 300 and 700 are 2 standard deviations below and above the mean.' },
      { t: '99.7%', fb: '99.7 percent is within 3 standard deviations: 200 to 800.' }] },
    { q: 'A basketball player has the best game of her career. In her next game, she scores about her usual number of points. Which concept best explains this?', pic: 'game', review: '4-2', choices: [
      { t: 'Standard deviation', fb: 'Standard deviation measures how spread out scores are. It doesn’t explain why an extreme score is followed by a typical one.' },
      { t: 'The mode', fb: 'The mode is the most common score. Look for the concept about extreme results.' },
      { t: 'Percentile rank', fb: 'A percentile rank compares one score with all the others. Look for the concept about extreme results.' },
      { t: 'Regression toward the mean', ok: true, fb: 'Correct. An extreme result is usually followed by one closer to the average.' }] }
  ];

  /* ---------- The slides ---------- */
  const MEAN_HINT = 'Divide the total, 28, by the number of scores, 7.';   // 3-2: every wrong mean
  const SLIDES = [
    // A Your turn's intro is spoken in its tag's place (the card still shows "Your turn"); a turn without one goes straight
    // to its prompt. Its done: the conclusion(s) in fixed words, shown and spoken when the turn ends (the scene calls
    // api.done(n)); a conclusion built from the student's own results stays in the scene, unspoken (1-2, 3-5, 4-1). Every
    // other text the voice reads is here too: fb (a scene's messages, by name), options
    // (answer choices a scene builds itself), questions (the quick check: QUIZ). A choice's fbSay, like a line's say,
    // changes only what's heard. lesson-player.js's header.
    // Pacing (lesson-player.js: lead, pause): what is new on the stage gets time alone. A lead is the rest after the stage
    // is set and idle, before line 1: every slide has the player's own (LEAD, 1.5 s), and a slide gives one only to change
    // it. A pause is added to the usual gap after its line.
    { id: '1-1', chapter: 1, title: 'Random paths, one shape', scene: 'intro', lines: [
      'This is a Galton board. Beads fall through rows of pegs and land in bins at the bottom.',
      'Each bead’s path is random.',
      { t: 'But when many beads fall, they form a predictable shape.', pause: 1200 },   // the finished shape, before it's named
      'That shape is called a distribution. In this lesson, you’ll learn how to read a distribution and how to describe it with a few numbers.'] },
    { id: '1-2', chapter: 1, title: 'One peg', scene: 'peg', lines: [
      'Each time a bead hits a peg, it bounces left or right.',
      'Both directions are equally likely, like flipping a coin.'],
      turn: { intro: 'Now see for yourself.', prompt: 'Drop 20 beads and see how they split.', custom: true } },
    { id: '1-3', chapter: 1, title: 'Two rows, four paths', scene: 'two', lines: [
      'Now add a second row. There are three bins, but four possible paths:',
      // One line per path, so each name is spoken (with the usual gap) as its path is drawn. The voice says "Right, then
      // right.": it runs the hyphenated form into one word.
      { t: 'Left-left.', say: 'Left, then left.', ms: 1500 }, { t: 'Left-right.', say: 'Left, then right.', ms: 1500 },
      { t: 'Right-left.', say: 'Right, then left.', ms: 1500 }, { t: 'Right-right.', say: 'Right, then right.', ms: 1900 }],
      turn: { intro: 'Look at the four paths again.', prompt: 'Choose every path that ends in the middle bin.', custom: true,
        fb: { right: { t: 'Yes. One more path ends in the middle bin.', say: 'One more path ends in the middle bin.' },   // the opener says "yes"
          wrong: 'That path ends in an outside bin.' },
        done: 'Two paths lead to the middle bin. Only one path leads to each outside bin. So the middle bin should get about twice as many beads as each outside bin.' } },
    { id: '1-4', chapter: 1, title: 'Counting paths', scene: 'pascal', lines: [
      { t: 'Each new row doubles the number of paths.', ms: 6200, wait: true, pause: 800 },   // all ten rows in place
      'With 10 rows, there are 1,024 paths.',
      'Only one path reaches the far-left bin: left, ten times in a row. There is less than a 0.1 percent chance of that happening.',
      'In contrast, 252 paths lead to the middle bin.',
      'The middle bin isn’t special. More paths simply lead there.'] },
    { id: '1-5', chapter: 1, title: 'Predict, then drop', scene: 'predict', lines: [
      'Before dropping 1,000 beads, predict the result.'],
      turn: { prompt: 'Drag across the empty bins under the board to draw how full you think each one will be. Then drop the beads.', custom: true,
        done: ['Your prediction matches the result: the middle bins are tallest, and the outside bins are nearly empty.',   // the sketch decides which
          'In the result, the middle bins are tallest and the outside bins are nearly empty, because more paths lead to the middle.'] } },

    // lead: the voice starts about 3 s after Next: the change-over from the board takes 0.65 s
    // (OUT_MS + IN_MS), and a lead counts from when the stage is idle, so 2.35 s. When the bars
    // move here from 1-5 instead (1.3 s), the extra time comes out of the lead (handOver).
    { id: '2-1', chapter: 2, title: 'Reading a histogram', scene: 'histo', beads: true, lead: 2350, lines: [
      'This graph is called a histogram.',
      'It shows a distribution: how often each result happened.',
      'The bottom of the histogram shows each possible result. Here, that’s the bin number.',
      'The height of each bar shows how many beads landed there.',
      'A distribution shows which results are common and which are rare.'],
      note: 'A histogram’s bars touch because the numbers along the bottom are in order. A bar graph, which has gaps between its bars, is used for categories, like favorite music.' },
    { id: '2-2', chapter: 2, title: 'The normal curve', scene: 'curve', beads: true, lines: [
      { t: 'With enough beads, the bars follow a smooth bell shape.', pause: 800 },   // the finished curve, before it's named
      'This shape is called a normal distribution, or normal curve.',
      'It has one peak in the middle.',
      { t: 'It is symmetric, which means the left side mirrors the right side.', ms: 5600, pause: 800 },   // the fold
      'Scores far from the middle are rare on both sides.'] },

    // 3-1, 3-1b, 3-1d: one measure each on the same five tiles, so each stops on its own idea, and
    // 3-1c, the median of four scores, where two are averaged. One line per thing the tiles show, so each is
    // spoken as they show it. Pauses: the tiles before the first term; a result once it is found.
    { id: '3-1', chapter: 3, title: 'The mode', scene: 'mode', lines: [
      'Three numbers describe the center of a distribution. They are called measures of central tendency.',
      { t: 'Here are five scores, in order.', pause: 800 },
      'The mode is the most common score.',
      'Here, the score 1 appears twice, so the mode is 1.'],
      note: '<b>Mode:</b> the most common score' },
    { id: '3-1b', chapter: 3, title: 'The median', scene: 'median', lines: [
      'The median is the middle score when the scores are in order.',
      { t: 'To find it, cross off one score from each end until one is left.', ms: 4600, wait: true },   // two pairs, one after the other
      'The score that is left is the median. Here, the median is 2.'],
      note: '<b>Median:</b> the middle score, in order' },
    { id: '3-1c', chapter: 3, title: 'The median of an even set', scene: 'even', lines: [
      'With an even number of scores, no single score is in the middle.',
      { t: 'Cross off one score from each end until two are left.', ms: 4600, wait: true },
      'The median is halfway between them. Add the two scores, then divide by 2.',
      '3 plus 5 is 8, and 8 divided by 2 is 4. So the median is 4.'],
      note: '<b>Even number of scores:</b> the median is halfway between the two middle scores' },
    { id: '3-1d', chapter: 3, title: 'The mean', scene: 'mean', lines: [
      'The mean is the average. Add the scores, then divide by how many there are.',
      { t: 'These scores add up to 15.', ms: 3000 },
      { t: 'There are 5 scores, and 15 divided by 5 is 3. So the mean is 3.', ms: 6400, pause: 800 },
      'For these scores, the mode, median and mean are three different numbers.'],
      note: '<b>Mean:</b> add the scores, then divide' },
    { id: '3-2', chapter: 3, title: 'Find the center', scene: 'center7', lines: [
      'Here are seven scores, in order.'],
      turn: { prompt: 'Tap the mode.', more: ['Now tap the median.', 'Which is the mean?'], custom: true,
        fb: { mode: 'The mode is 2 because it appears more often than any other score.', modeWrong: 'Look for the score that appears most often.',
          median: 'The median is 3 because it’s the middle score. Three scores are below it and three are above it.', medianWrong: 'Cross off one score from each end until one is left.' },
        options: [{ t: '3', fb: MEAN_HINT }, { t: '3.5', fb: MEAN_HINT }, { t: '4', ok: true }, { t: '4.5', fb: MEAN_HINT }],   // the mean
        done: 'The mode is 2, the median is 3 and the mean is 4. The three measures don’t have to match.' } },
    { id: '3-3', chapter: 3, title: 'In a normal curve, all three match', scene: 'match', beads: true, lines: [
      'Here are your 1,000 beads again.',
      { t: 'In a normal distribution, the mean, median and mode are all at the center.', ms: 6000, pause: 1000 },   // three lines landing in one place
      'In other shapes, the three can separate. A few extreme scores pull the mean toward them.'] },
    { id: '3-4', chapter: 3, title: 'How spread out are the scores?', scene: 'spread', lead: 1000, lines: [   // after the two classes have faded in
      { t: 'The center is only part of the picture. Two sets of scores can have the same mean and still look very different.', ms: 7200 },
      'Variation is how spread out the scores are.',
      { t: 'The range is the simplest measure of variation: the highest score minus the lowest score.', pause: 1200 },   // the two brackets and their arithmetic
      'Standard deviation is another. It measures how far the scores typically are from the mean.'],
      turn: { intro: 'Look at the two charts.', prompt: 'Both classes have a mean of 75. Which class has the larger standard deviation?', custom: true,
        options: [
          { t: 'Class A', fb: 'Class A’s scores are bunched close to the mean, so its standard deviation is smaller.' },
          { t: 'Class B', ok: true },
          { t: 'They are the same', fb: 'The means are the same, but the spread is not. Compare how far the scores reach from 75.' }],
        done: 'Class B’s scores are farther from the mean, so its standard deviation is larger: 8 points, compared with 4 points for Class A.' } },
    { id: '3-5', chapter: 3, title: 'The 68–95–99.7 rule', scene: 'rule', beads: true, lead: 1000, lines: [   // after the opening (the scene): the curve alone, on its new axis
      'In a normal distribution, the standard deviation works like a ruler. It marks off equal steps on each side of the mean.',
      { t: 'About 68 percent of scores are within 1 standard deviation of the mean.', ms: 5600, pause: 600 },   // each band and its percent
      { t: 'About 95 percent are within 2 standard deviations.', ms: 5000, pause: 600 },
      { t: 'And about 99.7 percent, nearly all of them, are within 3.', ms: 5000 }],
      turn: { prompt: 'Check the rule against your own 1,000 beads. Tap Count to see what percent landed within 1 standard deviation of the mean.', custom: true } },
    { id: '3-6', chapter: 3, title: 'Normal curves in psychology', scene: 'iq', lead: 1000, lines: [   // after the curve has drawn
      'Many measurements in psychology are close to normal.',
      { t: 'Intelligence tests, or IQ tests, are designed so that scores form a normal curve with a mean of 100 and a standard deviation of 15.', pause: 1200 },   // the axis: seven scores with their SD labels
      'Scores on long, well-designed tests and personality trait scores are also close to normal.',
      { t: 'These measurements are affected by many small factors, such as many genes and many experiences. That is similar to a bead’s path, which is affected by many pegs.', ms: 9000 }],
      turn: { intro: 'Now use the rule.', prompt: 'IQ scores have a mean of 100 and a standard deviation of 15. About what percent of people score between 85 and 115?', custom: true,
        options: [
          { t: '50%', fb: 'Half of all scores are below the mean and half are above it. 85 to 115 covers more than half.' },
          { t: '68%', ok: true },
          { t: '95%', fb: '95 percent is the share within 2 standard deviations: 70 to 130.' },
          { t: '99.7%', fb: '99.7 percent is the share within 3 standard deviations: 55 to 145.' }],
        done: '85 to 115 is 1 standard deviation below and above the mean, so about 68 percent.' } },
    { id: '3-7', chapter: 3, title: 'Percentile rank', scene: 'pct', lines: [
      'A percentile rank is the percent of scores at or below a given score.',
      { t: 'The mean of a normal curve is at the 50th percentile. Half of the scores are at or below it.', pause: 800 },   // the shaded half
      { t: 'An IQ of 115 is 1 standard deviation above the mean. The part of the curve from 100 to 115 holds another 34 percent of the scores.', ms: 8200, pause: 800 },   // the shading reaching 115
      '50 plus 34 is 84. So an IQ of 115 is at about the 84th percentile.'],
      turn: { intro: 'Now try a score below the mean.', prompt: 'An IQ of 85 is 1 standard deviation below the mean. About what is its percentile rank?', custom: true,
        options: [
          { t: '16th percentile', ok: true },
          { t: '34th percentile', fb: '34 percent is the share between 85 and 100, not the share at or below 85.' },
          { t: '50th percentile', fb: 'The 50th percentile is the mean, 100. A score of 85 is below the mean.' },
          { t: '68th percentile', fb: '68 percent is the share within 1 standard deviation of the mean, from 85 to 115.' }],
        done: 'Half of the scores are below the mean. Take away the 34 percent between 85 and 100: 50 minus 34 is 16. An IQ of 85 is at about the 16th percentile.' } },

    { id: '4-1', chapter: 4, title: 'More beads, steadier results', scene: 'sample', lines: [
      'How does the number of beads change the shape? The dashed line shows the shape we expect.'],
      turn: { prompt: 'Start with a small sample. Drop 10 beads.', more: ['Now collect more data. Add 90 more beads.', 'Add 900 more beads.'], custom: true } },
    { id: '4-2', chapter: 4, title: 'Regression toward the mean', scene: 'scores', lines: [
      { t: 'Test scores work in a similar way. A score depends on skill. It also depends on chance factors, such as which questions were asked or how well the student slept.', ms: 9600 },
      { t: 'If a student scores much higher than usual on one test, their next score will probably be closer to their usual score.', ms: 7600, pause: 1000 },   // the spike and the return, before the term
      'This is called regression toward the mean. Extreme results tend to be followed by results closer to the average.',
      'It shows up as more data are collected: one unusual score matters less and less.'] },
    { id: '4-3', chapter: 4, title: 'Regression in a study', scene: 'study', lead: 2000, lines: [   // 100 dots at once
      'Regression toward the mean can fool researchers.',
      { t: 'A researcher gives 100 students an anxiety questionnaire and chooses the 20 with the highest scores.', pause: 800 },   // which 20 were chosen
      { t: 'Those 20 students use a calming app for a week. Then they take the questionnaire again, and their scores are lower.', pause: 1000 }],   // the second row to compare
      turn: { prompt: 'Why should the researcher be careful about saying the app worked?', choices: [
        { t: 'The app must have worked, because the scores dropped.', fb: 'The scores might have dropped even without the app. Students chosen for extreme scores usually score closer to average the next time.' },
        { t: 'Their scores might have dropped anyway, because extreme scores tend to move toward the mean.', ok: true, fb: 'Correct. Students chosen because of extreme scores usually score closer to average the next time. To test the app, the researcher needs a control group of students with similar scores who don’t use the app.' },
        { t: 'Anxiety can’t be measured.', fb: 'Anxiety can be measured, for example with a questionnaire. The problem is how the students were chosen.' },
        { t: '20 students is too many.', fb: 'A group of 20 isn’t too many. The problem is how the students were chosen.' }] } },

    { id: '5-1', chapter: 5, title: 'Quick check', scene: 'quiz', beads: true, lines: [
      'Check what you’ve learned with seven questions.'],
      turn: { prompt: '', custom: true, questions: QUIZ } },
    { id: '5-2', chapter: 5, title: 'Wrap-up', scene: 'wrap', lines: [
      'A distribution shows which results are common and which are rare.',
      'When many small, random factors add up, the result is often a normal distribution.',
      'It is symmetric, and its mean, median and mode are at the center.',
      'Its standard deviation tells you how spread out the scores are: about 68 percent are within 1 standard deviation of the mean, and about 95 percent are within 2.',
      'Small samples often differ from the expected shape, and extreme results tend to be followed by results closer to the mean.'],
      turn: { intro: 'What next.', prompt: 'Try the board yourself, with as many rows and beads as you like.', tag: 'What next?', custom: true } }
  ];

  // The words to speak (a line's `say` replaces its `t`
  // for the voice only, e.g. to spell out a number)
  ND.SLIDES = SLIDES;
  // Spoken before a recorded feedback text (lesson-player.js), one per answer, taking turns through the
  // list so answers in a row start differently. An opener whose last words start the feedback is skipped for that one ("Not
  // quite. Look again." before "Look again: the tallest bars…").
  ND.OPENERS = { right: ['Good job.', "That's right.", 'Nice work.', 'You got it.'],
    wrong: ['Not quite.', 'Not quite. Look again.', 'Not quite. Try again.'] };

  ND.createLesson = function (dom, opt) {
    const rand = opt.rand, reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let v = {}, F = {}, tweens = {}, timers = [], clock = 0, mode = 'board', render = null, dirty = true, scene = null, slide = null;
    let data = null, idleFn = null, changeFn = null, placeFn = null, stageH = 0, hooks = { go: null, sandbox: null, restart: null, save: null };
    const board = ND.createBoard({
      canvas: dom.canvas, hist: dom.hist, wrap: dom.wrap, rand: rand, rows: 10, view: { refRows: 10 },
      onChange: function () { if (changeFn) changeFn(); },
      onIdle: function () { const fn = idleFn; idleFn = null; if (fn) fn(); }
    });
    const BASE_VIEW = { paths: true, latest: false, curve: false, center: false, counts: true, percent: false, binNames: null, title: 'Bin', sketch: null, tags: null, band: null, hideHist: false, refRows: 10, maxBinW: 0, overlay: null,
      grow: 1, growFrom: null, ink: 1, curveP: 1, centerA: 1, latestP: 1 };
    const instant = () => reduced.matches;
    // The change-over between two pictures: X = { phase: 'out' | 'in', t, next (sets the new
    // picture), fade (the whole picture goes, not only what's on a board), soft (the picture
    // stays; only what was drawn on it is taken back) }; gone and come are how far the old
    // picture has left and the new one has arrived (0–1). phase 'hand' is the move from 1-5 to 2-1.
    const OUT_MS = 300, IN_MS = 350, HAND_MS = 1300, ease = u => u * u * (3 - 2 * u);
    // Speed carried into a new move: an extra push, KICK(u), that starts at that speed and dies
    // out; CARRY is the largest push (as a share of the new distance) that can't pass the target
    const KICK = u => u * Math.pow(1 - u, 6);
    const CARRY = (function () { let m = Infinity; for (let u = 0.01; u < 0.99; u += 0.01) m = Math.min(m, (1 - ease(u)) / KICK(u)); return m; })();
    let X = null, gone = 0, come = 1, boardA = 1, sceneName = '', swapped = false;

    /* ---------- Stage helpers ---------- */
    function tw(key, to, ms) {
      if (instant() || !ms) { v[key] = to; delete tweens[key]; }
      else {
        const old = tweens[key], from = v[key] || 0, D = to - from, t = { from: from, to: to, t: 0, ms: ms, kick: 0 };
        t.lo = Math.min(from, to); t.hi = Math.max(from, to);
        if (old && D) {
          const u = old.t / old.ms, push = (tweenAt(old, u) - tweenAt(old, u - 0.02)) / (0.02 * old.ms) * ms;
          t.kick = push * D > 0 ? Math.sign(D) * Math.min(Math.abs(push), CARRY * Math.abs(D)) : push;
          // Turning back, it may run on a little, never past where it was going
          if (push * D < 0) { t.lo = Math.min(t.lo, old.to); t.hi = Math.max(t.hi, old.to); }
        }
        tweens[key] = t;
      }
      dirty = true;
    }
    function tweenAt(t, u) { u = clamp(u, 0, 1); return u >= 1 ? t.to : clamp(t.from + (t.to - t.from) * ease(u) + t.kick * KICK(u), t.lo, t.hi); }
    function after(ms, fn) { timers.push({ at: clock + ms, fn: fn }); }
    function veil(a) {
      const o = a >= 1 ? '' : String(Math.round(a * 100) / 100);
      [dom.canvas, dom.hist, dom.chart, dom.extra].forEach(function (el) { el.style.opacity = o; });
      if (boardA < 1) dom.canvas.style.opacity = String(a * boardA);   // the board already part-way out (handOver)
    }
    // Take the picture off the stage, then run next() to set the new one. o.still: set it at
    // once; o.board: the next picture is a board too; o.soft: the next scene keeps this picture
    // (next(true); next(false) sets a picture of its own).
    // Returns true while the stage is changing over (the player then holds the first line).
    function change(next, o) {
      o = o || {};
      if (instant() || o.still) { X = null; gone = 0; come = 1; veil(1); next(false); return false; }
      const mid = !!X;
      if (X && X.phase === 'hand') X = null;                                // caught moving to 2-1: it goes out as it is
      if (X && X.phase === 'in') { gone = 1 - come; come = 1; X = null; }   // caught coming in: it goes out from where it is
      if (X) {                                                              // caught going out: the same exit, a new picture after it
        X.next = next; X.fade = X.fade || X.soft || !(mode === 'board' && o.board);
        if (X.soft) { X.soft = false; X.t = 0; }
        return true;
      }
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
      if (mode === 'board') board.halt();
      X = { phase: 'out', t: 0, g0: gone, next: next, fade: !(mode === 'board' && o.board) };
      return true;
    }
    function stepX(dt) {
      X.t += dt; dirty = true;
      if (X.phase === 'hand') {
        boardA = 1 - ease(clamp(X.t / 600, 0, 1)); veil(1);
        v.mo = ease(clamp(X.t / HAND_MS, 0, 1));
        if (X.t >= HAND_MS) { X = null; endHand(); }
      } else if (X.phase === 'out') {
        const g0 = X.g0 || 0, u = clamp(X.t / (OUT_MS * (1 - g0 * 0.7)), 0, 1);   // caught part-way out or in, it has less to do
        if (!X.soft) { gone = g0 + (1 - g0) * ease(u); if (X.fade) veil(1 - gone); }
        if (u < 1) return;
        const x = X;
        gone = 0; x.next(!!x.soft);
        if (x.soft || !x.fade) { X = null; veil(1); } else { X = { phase: 'in', t: 0 }; come = 0; veil(0); }
      } else {
        const u = clamp(X.t / IN_MS, 0, 1);
        come = ease(u); veil(come);
        if (u >= 1) { X = null; come = 1; }
      }
    }
    // A cue or a turn that arrives mid-change (it shouldn't: the player waits) finishes it at once
    function settle() {
      if (!X) return;
      const x = X;
      if (x.phase === 'hand') endHand();
      X = null; gone = 0; come = 1; veil(1); dirty = true;
      if (x.phase === 'out') x.next(!!x.soft);
    }
    // From 1-5 to 2-1 (while the lesson plays): the student's own bars, with their prediction, move
    // from under the board into the large histogram, and the board fades above them. The chart is
    // drawn from the board histogram's measurements (F.from) to its own as v.mo goes to 1
    // (bigHist); the canvas is lifted out of the layout so the chart can take its final place.
    const topOf = el => el.getBoundingClientRect().top - dom.wrap.getBoundingClientRect().top;
    function handFrom() {
      const st = board.state();
      if (instant() || X || mode !== 'board' || sceneName !== 'predict' || st.busy || !data || !data.big || st.bins.join() !== data.big.bins.join()) return null;
      board.settle();
      const g = board.geom();
      return { x0: g.G.x0, binW: g.G.binW, top: g.hist.top, plotH: g.hist.plotH, yMax: g.hist.yMax, y: topOf(dom.hist), board: topOf(dom.canvas), sketch: F.sketch };
    }
    function handOver(from, set) {
      set(false);
      drawChart();   // in its own place first, to measure where that is
      Object.assign(dom.canvas.style, { position: 'absolute', left: 0, top: from.board + 'px', opacity: 1 });
      dom.chart.style.position = 'relative';   // over the board, not under it
      show(dom.canvas, true);
      from.dy = from.y - topOf(dom.chart);
      F.from = from; v.mo = 0; X = { phase: 'hand', t: 0 }; dirty = true;
      return HAND_MS - OUT_MS - IN_MS;   // how much longer than a plain change-over: it comes out of the lead
    }
    function endHand() {
      boardA = 1;
      Object.assign(dom.canvas.style, { position: '', left: '', top: '', opacity: '' });
      dom.chart.style.position = '';
      if (mode === 'chart') show(dom.canvas, false);
      delete F.from; delete v.mo; dirty = true;
    }
    // Each frame something moves: the change-over and the scene's own numbers, onto the board's view
    function dress() {
      const g = X && X.phase === 'out' && !X.soft ? gone : (v.wipe || 0);
      board.view.grow = (1 - g) * (v.gw == null ? 1 : v.gw);
      board.view.ink = (1 - g) * (v.ik == null ? 1 : v.ik);
      if (scene && scene.sync) scene.sync(board.view);
    }
    // Within a board scene: the bars shrink to zero and the paths fade, then fn (which clears)
    function wipe(fn) {
      if (instant() || !board.state().dropCount) { fn(); return; }
      board.halt(); v.wipe = 0; tw('wipe', 1, OUT_MS);
      after(OUT_MS, function () { delete tweens.wipe; v.wipe = 0; fn(); dress(); board.touch(); });
    }
    // An <svg> has no .hidden property, so set the attribute
    function show(el, on) { el.toggleAttribute('hidden', !on); }
    function width() { return dom.wrap.clientWidth || 600; }
    function measure() {
      const W = width();
      stageH = board.geom().G.H + Math.round(clamp(W * 0.24, 110, 190)) + CH.histFoot(W / 11, 3);
      dom.wrap.style.minHeight = stageH + 'px';
    }
    function useBoard(rows, patch) {
      mode = 'board'; render = null;
      show(dom.canvas, true); show(dom.hist, true); show(dom.chart, false); dom.extra.innerHTML = ''; dom.extra.hidden = true;
      Object.assign(board.view, BASE_VIEW, { anim: !instant() }, patch);
      board.setRows(rows);
    }
    function useChart(fn, extraHtml) {
      mode = 'chart'; render = fn;
      show(dom.canvas, false); show(dom.hist, false); show(dom.chart, true);
      dom.extra.innerHTML = extraHtml || ''; dom.extra.hidden = !extraHtml;
      dirty = true;
    }
    // A picture made of HTML in the extras strip, with no chart above it (the number tiles)
    function useTiles(html) {
      mode = 'chart'; render = null;
      show(dom.canvas, false); show(dom.hist, false); show(dom.chart, false);
      dom.chart.innerHTML = ''; dom.extra.innerHTML = html; dom.extra.hidden = false;
    }
    function drawChart() {
      dirty = false;
      if (mode !== 'chart' || !render) return;
      const W = width(), out = render(W, Math.max(200, stageH - (dom.extra.hidden ? 0 : dom.extra.offsetHeight + 8)));
      dom.chart.setAttribute('viewBox', '0 0 ' + W + ' ' + out.H);
      dom.chart.style.height = out.H + 'px';
      dom.chart.innerHTML = out.html;
    }
    function legend(keys) { Array.prototype.forEach.call(dom.legend.children, el => { el.hidden = keys.indexOf(el.getAttribute('data-lg')) < 0; }); }
    // The 1,000 beads of slides 1-5 and 5-2: a real random batch (every bounce a coin flip), but one
    // chosen to look like the curve the next slides teach from it. About 1 batch in 20 has its
    // tallest bar in bin 4 or 6 and many more lean visibly to one side, which wouldn't fit the slides' words ("the mean,
    // median and mode are all at the center"). So batches are drawn until one has its peak in bin 5, falls away on both
    // sides, and has matching bins within about one standard deviation of their difference (4 and 6, 3 and 7, 2 and 8) and a
    // mean within 0.03 of 5. About 1 batch in 7 passes; after 400 the most even so far is used.
    function typicalBatch() {
      let best = null, bestScore = Infinity;
      for (let t = 0; t < 400; t++) {
        const paths = [], b = new Array(11).fill(0);
        for (let i = 0; i < 1000; i++) { const d = []; let pos = 0; for (let r = 0; r < 10; r++) { const x = rand() < 0.5 ? 1 : 0; d.push(x); pos += x; } paths.push(d); b[pos]++; }
        let mean = 0; b.forEach((c, k) => { mean += c * k; }); mean /= 1000;
        const shape = b[5] > b[4] && b[5] > b[6] && [0, 1, 2, 3].every(k => b[k] <= b[k + 1] && b[10 - k] <= b[9 - k]);
        const off = [Math.abs(b[4] - b[6]) / 15, Math.abs(b[3] - b[7]) / 12, Math.abs(b[2] - b[8]) / 8, Math.abs(mean - 5) / 0.03];
        if (shape && off.every(x => x <= 1)) return paths;
        const score = off.reduce((a, x) => a + x, 0) + (shape ? 0 : 100);
        if (score < bestScore) { best = paths; bestScore = score; }
      }
      return best;
    }
    function dropTypical() { const paths = typicalBatch(); board.drop(1000, null, i => board.path(paths[i])); }
    function simulate() {
      const n = 10, bins = new Array(n + 1).fill(0), seg = [], paths = typicalBatch();
      for (let r = 0; r < n; r++) seg.push(Array.from({ length: r + 1 }, () => [0, 0]));
      paths.forEach(function (d) { let pos = 0; d.forEach(function (x, r) { seg[r][pos][x]++; pos += x; }); bins[pos]++; });
      return { n: n, bins: bins, seg: seg, dropCount: paths.length, total: paths.length };
    }
    function big() { if (!data || !data.big) data = { big: simulate() }; return data.big; }
    function binStats(bins) {
      const total = bins.reduce((a, b) => a + b, 0);
      let sum = 0, m2 = 0, cum = 0, med = 0;
      bins.forEach((c, k) => { sum += c * k; });
      const mean = sum / total;
      bins.forEach((c, k) => { m2 += c * (k - mean) * (k - mean); });
      for (let k = 0; k < bins.length; k++) { cum += bins[k]; if (cum >= total / 2) { med = k; break; } }
      return { total: total, mean: mean, sd: Math.sqrt(m2 / total), med: med, mode: bins.indexOf(Math.max.apply(null, bins)) };
    }
    // The 1,000-bead histogram on its own, with a y-axis. Its bars shrink as it leaves the stage
    // and grow as it comes in.
    function bigHist(W, H, o) {
      const x0 = 52, b = big(), binW = (W - x0 - 8) / 11;
      const opt = Object.assign({ id: 'lh', W: W, x0: x0, binW: binW, bins: b.bins, total: b.total, colorMax: b.total, top: 28,
        plotH: Math.round(clamp(H - 58 - CH.histFoot(binW, 3, o && o.counts), 120, W * 0.95)), title: 'Bin number', yAxis: { title: 'Number of beads' },
        yMax: b.total * CH.pdf(5, 5, Math.sqrt(2.5)),   // room for the normal curve on every slide, so the bars don't shift when it's drawn
        grow: (1 - gone) * come }, o);
      if (!F.from) return CH.hist(opt);
      // On its way from under the board (handOver). The side axis fades in only as the bars arrive:
      // until then there is no room for its numbers beside its title.
      const f = F.from, m = v.mo || 0, mix = (a, b) => a + (b - a) * m, end = CH.hist(opt);
      const now = CH.hist(Object.assign({}, opt, { x0: mix(f.x0, x0), binW: mix(f.binW, binW), top: mix(f.top, opt.top), plotH: mix(f.plotH, opt.plotH), yMax: mix(f.yMax, end.yMax),
        yAxis: Object.assign({ alpha: clamp((m - 0.94) / 0.06, 0, 1) }, opt.yAxis), sketch: f.sketch, sketchA: clamp(1 - m * 1.6, 0, 1) }));
      return { html: '<g transform="translate(0 ' + (f.dy * (1 - m)).toFixed(1) + ')">' + now.html + '</g>', H: end.H };
    }
    // The areas of the 1,000-bead histogram that slides 2-1 and 2-2 name
    const zones = (common, rare) => [{ lo: 4, hi: 6, t: 1, text: 'Common', alpha: common }, { lo: 0, hi: 2, t: 0.12, text: 'Rare', alpha: rare }, { lo: 8, hi: 10, t: 0.12, text: 'Rare', alpha: rare }];
    // Number tiles (slides 3-1 to 3-1d and 3-2, the quick check's median question): the scores in a row;
    // with o.results, two lines of arithmetic for the mean and a results row (Mode, Median, Mean)
    // that fills in as each is found. HTML, not a chart, because on 3-2 the tiles are buttons
    // (o.buttons). The motion is CSS (style.css: a tile slides in, lights, is crossed off or
    // ringed; a line of arithmetic writes itself); the stage's clock only says when, so pausing
    // holds the next step but not a transition under way. o.wait: the tiles start out of sight.
    // o.found: results already filled in, { mode: '1' }. o.results may be a list of the ones wanted.
    function tilesHtml(values, o) {
      o = o || {};
      const cell = (s, k) => o.buttons
        ? '<button class="tile" type="button" aria-label="Score ' + s + ', number ' + (k + 1) + ' in order">' + s + '</button>'
        : '<span class="tile' + (o.wait ? ' wait' : '') + '">' + s + '</span>';
      return '<div class="tiles"><div class="tile-row" role="group" aria-label="The scores in order">' + values.map(cell).join('') + '</div>' +
        (o.results ? '<p class="eq" data-eq="0">&nbsp;</p><p class="eq" data-eq="1">&nbsp;</p><div class="results">' +
          (Array.isArray(o.results) ? o.results : ['Mode', 'Median', 'Mean']).map(function (n) {
            const r = n.toLowerCase(), f = o.found && o.found[r];
            return '<div class="res' + (f ? ' set' : '') + '" data-r="' + r + '"><span class="res-k">' + n + '</span><span class="res-v">' + (f || '?') + '</span></div>';
          }).join('') + '</div>' : '') + '</div>';
    }
    const TILES = {
      all: () => Array.prototype.slice.call(dom.extra.querySelectorAll('.tile')),
      // Marks: hot (lit), off (crossed off), mid (ringed); wait is a tile not yet slid in
      add: function (cls, list) { const t = this.all(); list.forEach(k => { if (t[k]) t[k].classList.add(cls); }); },
      show: function (k) { const t = this.all()[k]; if (t) t.classList.remove('wait'); },
      rest: function () { this.all().forEach(t => t.classList.remove('hot', 'off', 'mid')); },
      // Line n (0 or 1) of the arithmetic writes itself
      eq: function (n, s) {
        const e = dom.extra.querySelector('[data-eq="' + n + '"]');
        if (!e) return;
        e.classList.remove('write'); e.textContent = s || '\u00a0';
        if (s) { void e.offsetWidth; e.classList.add('write'); }
      },
      // A result: lit while it is the one being found; val fills it in
      res: function (name, on, val) {
        const e = dom.extra.querySelector('[data-r="' + name + '"]');
        if (!e) return;
        e.classList.toggle('on', !!on);
        if (val != null) { e.querySelector('.res-v').textContent = val; e.classList.add('set'); }
      },
      // Take back the last slide's marks and lit result; true if there were any
      calm: function () {
        const any = !!dom.extra.querySelector('.tile.hot, .tile.off, .tile.mid, .res.on');
        this.rest(); ['mode', 'median', 'mean'].forEach(r => this.res(r, false));
        return any;
      },
      // A slide's tiles with the results found so far: the last slide's tiles as they are (whatever
      // it hadn't reached yet is filled in), or new ones
      carry: function (on, found) {
        if (!on) { useTiles(tilesHtml(CENTER5, { results: true, found: found })); return; }
        this.all().forEach(t => t.classList.remove('wait'));
        Object.keys(found).forEach(r => this.res(r, false, found[r]));
      }
    };
    function button(body, label, cls) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls || 'btn'; b.textContent = label;
      body.appendChild(b);
      return b;
    }
    const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

    /* ---------- Scenes ---------- */
    const SCENES = {
      intro: {
        legend: ['paths', 'bars'], board: true,
        enter: function () { useBoard(10, {}); },
        cue: function (i) { if (i === 0) board.drop(300, { d: 150, gap: 26 }); }
      },

      peg: {
        legend: ['bars'], board: true,
        enter: function () { useBoard(1, { maxBinW: Math.min(150, width() / 3), binNames: ['Left', 'Right'], title: '' }); },
        sync: function (vw) { if (vw.tags) vw.tags.forEach(t => { t.alpha = v.tg || 0; }); },
        cue: function (i) {
          if (i === 0) board.drop(2, { d: 300, gap: 1100 }, k => board.path([k]));
          if (i === 1) { board.view.tags = [{ k: 0, text: '50%', alpha: 0 }, { k: 1, text: '50%', alpha: 0 }]; tw('tg', 1, 400); dress(); board.touch(); }
        },
        turn: function (body, api) {
          const btn = button(body, 'Drop 20');
          api.nudge(btn);
          const run = function () {
            btn.disabled = true;
            wipe(drop);
          };
          const drop = function () {
            board.view.tags = null; board.clear();
            idleFn = function () {
              const L = board.state().bins[0], R = 20 - L, off = Math.abs(L - 10);
              api.done('You got ' + L + ' on the left and ' + R + ' on the right. ' +
                (off === 0 ? 'Exactly half and half. That happens, but results are often a little off. Drop 20 again to see.'
                  : (off <= 3 ? 'That’s close to half and half, but not exact.' : 'That’s not very close to half and half.') + ' With a small number of beads, the results often differ from what we expect.'));
              btn.disabled = false; btn.textContent = 'Drop 20 again'; btn.className = 'btn alt';
            };
            board.drop(20, { d: 240, gap: 150 });
          };
          btn.addEventListener('click', run);
          return { auto: run };
        }
      },

      two: {
        legend: ['paths'], board: true,
        enter: function () {
          F.hot = -1; F.sel = [];
          useBoard(2, { maxBinW: Math.min(140, width() / 4), binNames: ['Left', 'Middle', 'Right'], title: '', counts: false, overlay: function (ctx, G, b) {
            PATHS2.forEach(function (p, j) { if (F.sel.indexOf(j) < 0 && j !== F.hot) b.trace(p, 1, ND.cssVar('--art-faint'), 1.5); });
            F.sel.forEach(function (j) { b.trace(PATHS2[j], 1, ND.ramp(1), 3); });
            if (F.hot >= 0) {
              const tip = b.trace(PATHS2[F.hot], v.tr || 0, null, 3);
              ctx.fillStyle = ND.cssVar('--bead'); ctx.beginPath(); ctx.arc(tip[0], tip[1], G.beadR + 1, 0, 6.2832); ctx.fill();
              ctx.font = '700 18px Lato, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = ND.cssVar('--art-text');
              ctx.fillText(PATH_NAMES[F.hot], G.W / 2, G.funnelY - 18);
            }
          } });
        },
        show: function (j) { F.hot = j; v.tr = 0; tw('tr', 1, 900); board.touch(); },
        cue: function (i) {
          const me = this;
          if (i >= 1) me.show(i - 1);
          if (i === 4) after(1500, function () { F.hot = -1; board.touch(); });
        },
        turn: function (body, api, t) {
          const me = this, box = document.createElement('div');
          box.className = 'path-chips'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'The four paths');
          PATHS2.forEach(function (p, j) {
            const b = document.createElement('button'), x = [14, 14 + (p[0] ? 7 : -7), 14 + (p[0] ? 7 : -7) + (p[1] ? 7 : -7)];
            b.type = 'button'; b.className = 'ls-choice';
            b.innerHTML = '<span class="ls-mark" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M' + x[0] + ' 4L' + x[1] + ' 14L' + x[2] + ' 24"/></svg></span><span>' + PATH_NAMES[j] + '</span>';
            b.addEventListener('click', function () {
              if (b.getAttribute('aria-disabled') === 'true') return;
              b.setAttribute('aria-disabled', 'true');
              me.show(j);
              if (p[0] + p[1] === 1) {
                b.classList.add('right'); b.setAttribute('aria-label', PATH_NAMES[j] + ' (ends in the middle bin)'); F.sel.push(j);
                if (F.sel.length === 2) {
                  Array.prototype.forEach.call(box.children, x2 => x2.setAttribute('aria-disabled', 'true'));
                  after(1000, function () {
                    F.hot = -1; F.sel = [];
                    board.view.counts = true; board.view.title = 'Paths to each bin'; board.fillAllPaths();
                    v.gw = 0; v.ik = 0; tw('gw', 1, 400); tw('ik', 1, 400); dress(); board.redraw();
                  });
                  api.done(1);
                } else api.say(t.fb.right.t, 'good');
              } else { b.classList.add('wrong'); b.setAttribute('aria-label', PATH_NAMES[j] + ' (ends in an outside bin)'); api.say(t.fb.wrong, 'bad'); }
            });
            box.appendChild(b);
          });
          body.appendChild(box);
          return { auto: function () { [1, 2].forEach(j => box.children[j].click()); } };
        }
      },

      pascal: {
        legend: ['paths', 'bars'], board: true,
        // A new row: the bars move from the old shape to the new one (each new bar starts at the height the old histogram
        // had at its place)
        rows: function (n) {
          const old = board.state(), nb = old.bins.length, top = Math.max.apply(null, old.bins);
          const from = old.total ? Array.from({ length: n + 1 }, (_, k) => old.bins[Math.min(nb - 1, Math.floor((k + 0.5) / (n + 1) * nb))] / top) : null;
          board.setRows(n); board.fillAllPaths();
          board.view.growFrom = from; v.gw = 0; tw('gw', 1, 350);
          board.view.title = 'Paths to each bin · ' + fmt(Math.pow(2, n)) + ' paths in all';
          dress(); board.touch();
        },
        enter: function () {
          useBoard(2, { maxBinW: width() / 7, title: '', tags: [{ k: 0, text: '1 path', alpha: 0 }, { k: 5, text: '252 paths', alpha: 0 }], band: { lo: 5, hi: 5, alpha: 0 } });
          this.rows(2);
        },
        sync: function (vw) {
          vw.latestP = v.lp == null ? 1 : v.lp;
          vw.tags.forEach(t => { t.alpha = v['t' + t.k] || 0; });
          vw.band.alpha = v.bd || 0;
        },
        cue: function (i) {
          const me = this, vw = board.view;
          if (i === 0) for (let n = 3; n <= 10; n++) after((n - 2) * 650, () => me.rows(n));
          if (i === 2) { board.setLatest([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); vw.latest = true; v.lp = 0; tw('lp', 1, 900); tw('t0', 1, 400); }
          if (i === 3) { tw('lp', 0, 300); tw('t0', 0, 300); tw('t5', 1, 400); tw('bd', 1, 400); }
          if (i === 4) tw('t0', 1, 400);
          dress(); board.touch();
        }
      },

      predict: {
        legend: ['paths', 'bars', 'sketch'], board: true,
        enter: function () { F.sketch = new Array(11).fill(null); useBoard(10, { sketch: F.sketch }); },
        cue: function () {},
        turn: function (body, api) {
          const row = document.createElement('div'); row.className = 'ls-actions'; body.appendChild(row);
          const go = button(row, 'Drop 1,000'), reset = button(row, 'Reset', 'btn ghost'), sk = dom.sketch;
          api.nudge(go, { question: true });   // disabled until three bins are drawn; then time to finish the sketch
          const sync = function () {
            go.disabled = F.locked || F.sketch.filter(s => s != null).length < 3;
            sk.toggleAttribute('data-empty', !F.sketch.some(s => s != null));
            Array.prototype.forEach.call(sk.children, function (c, k) { const p = Math.round((F.sketch[k] || 0) * 100); c.setAttribute('aria-valuenow', p); c.setAttribute('aria-valuetext', p + '% full'); });
            board.touch(); board.tick(0);
          };
          const setAt = function (e) {
            const r = sk.getBoundingClientRect(), k = clamp(Math.floor((e.clientX - r.left) / r.width * 11), 0, 10);
            F.sketch[k] = clamp(1 - (e.clientY - r.top) / r.height, 0.03, 1); sync();
          };
          sk.setAttribute('data-empty', '');
          sk.innerHTML = F.sketch.map((s, k) => '<div class="sk-col" role="slider" tabindex="0" aria-label="Bin ' + k + ' prediction" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>').join('');
          sk.onpointerdown = function (e) { if (F.locked) return; api.wake(); sk.setPointerCapture(e.pointerId); F.drag = true; setAt(e); };
          sk.onpointermove = function (e) { if (F.drag && !F.locked) setAt(e); };
          sk.onpointerup = sk.onpointercancel = function () { F.drag = false; };
          sk.onkeydown = function (e) {
            const k = Array.prototype.indexOf.call(sk.children, e.target), d = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 }[e.key];
            if (k < 0 || F.locked || (d == null && e.key !== 'Home' && e.key !== 'End')) return;
            e.preventDefault();
            F.sketch[k] = e.key === 'Home' ? 0.03 : e.key === 'End' ? 1 : clamp((F.sketch[k] || 0) + d, 0.03, 1); sync();
          };
          placeFn = function () {
            const g = board.geom();
            if (!g.hist) return;
            sk.style.left = g.G.x0 + 'px'; sk.style.width = g.G.binW * 11 + 'px';
            sk.style.top = (dom.canvas.offsetHeight + g.hist.top) + 'px'; sk.style.height = g.hist.plotH + 'px';
          };
          sk.hidden = false; board.tick(0); placeFn(); sync();
          reset.addEventListener('click', function () { F.sketch.fill(null); sync(); });
          const run = function () {
            F.locked = true; sk.hidden = true; reset.hidden = true; sync();
            idleFn = function () {
              data = { big: board.snapshot() };
              if (hooks.save) hooks.save();
              const s = F.sketch.map(x => x || 0), mx = Math.max.apply(null, s), peak = s.indexOf(mx), edge = (s[0] + s[1] + s[9] + s[10]) / 4;
              api.done(mx > 0 && peak >= 4 && peak <= 6 && edge < mx * 0.35 ? 1 : 2, { opener: false });   // matches, or not; not an answer, so no opener
            };
            dropTypical();
          };
          go.addEventListener('click', run);
          return { auto: function () { if (!F.locked) { [0.05, 0.1, 0.25, 0.5, 0.8, 1, 0.8, 0.5, 0.25, 0.1, 0.05].forEach((s, k) => { F.sketch[k] = s; }); run(); } } };
        }
      },

      // Reading the histogram: a box draws around what each line names (the bottom axis, then one
      // bar: bin 4, tall but not the peak, with its count and a guide across to the y-axis). On
      // the last line the areas light up as their words are spoken: "common" about 1.9 s into
      // the recording and "rare" about 3.0 s, the middle easing back as the edges light, then returning so the
      // slide rests on all three.
      histo: {
        legend: ['bars'],
        enter: function () {
          const n = big().bins[4];
          useChart((W, H) => bigHist(W, H, { boxX: v.bx || 0, boxBar: { k: 4, p: v.bb || 0, text: fmt(n) + ' beads' }, zones: zones(v.z0 || 0, v.z1 || 0) }));
        },
        cue: function (i) {
          if (i === 2) tw('bx', 1, 700);
          if (i === 3) { tw('bx', 0, 300); tw('bb', 1, 700); }
          if (i === 4) { tw('bb', 0, 300); after(1900, () => tw('z0', 1, 400)); after(3000, function () { tw('z0', 0.5, 400); tw('z1', 1, 400); }); after(4600, () => tw('z0', 1, 500)); }
        }
      },

      // The same histogram carries on from 2-1 (keeps): its bars stay, and only 2-1's highlights
      // are taken back before the curve draws in
      curve: {
        legend: ['bars', 'curveSolid'], keeps: 'histo',
        enter: function () { useChart((W, H) => bigHist(W, H, { curve: { mu: 5, sd: Math.sqrt(2.5), p: v.cp || 0 }, dim: 1 - 0.55 * (v.dm || 0), fold: v.fold || 0, foldA: v.fa == null ? 1 : v.fa,
          tags: [{ k: 5, text: 'One peak', alpha: v.pk || 0 }], zones: zones(0, v.z1 || 0) })); },
        cue: function (i) {
          if (i === 0) tw('cp', 1, 2400);
          if (i === 2) tw('pk', 1, 400);
          if (i === 3) { tw('pk', 0, 300); tw('dm', 1, 500); v.fa = 1; after(500, () => tw('fold', 1, 3000)); }
          if (i === 4) { tw('fa', 0, 300); tw('dm', 0, 400); after(300, () => tw('z1', 1, 500)); }
        }
      },

      // 3-1, 3-1b, 3-1d: the tiles slide in, then one measure per slide: its result lights, the
      // tiles show how it is found, and the result fills in as the voice reaches it. The tiles and the
      // results found so far carry on from 3-1 to 3-1b (keeps); 3-1b opened on its own, and 3-1d
      // (after 3-1c's own four scores), show the earlier ones filled in.
      mode: {
        legend: [],
        enter: function () { useTiles(tilesHtml(CENTER5, { wait: true, results: true })); },
        takeBack: () => TILES.calm(),
        cue: function (i) {
          const T = TILES;
          if (i === 1) CENTER5.forEach((s, k) => after(k * 160, () => T.show(k)));
          if (i === 2) T.res('mode', true);
          if (i === 3) { T.add('hot', [0, 1]); after(1900, () => T.res('mode', true, '1')); }
        }
      },
      median: {
        legend: [], keeps: 'mode',
        enter: function (carry) { TILES.carry(carry, { mode: '1' }); },
        cue: function (i) {
          const T = TILES, n = CENTER5.length;
          if (i === 0) T.res('median', true);
          if (i === 1) { after(900, () => T.add('off', [0, n - 1])); after(2200, () => T.add('off', [1, n - 2])); }
          if (i === 2) { T.add('mid', [2]); after(2400, () => T.res('median', true, '2')); }
        }
      },
      even: {
        legend: [],
        enter: function () { useTiles(tilesHtml(EVEN4, { results: ['Median'] })); },
        cue: function (i) {
          const T = TILES;
          if (i === 0) T.res('median', true);
          if (i === 1) after(900, () => T.add('off', [0, 3]));
          if (i === 2) T.add('hot', [1, 2]);   // lit, not ringed: neither is the median
          if (i === 3) { T.eq(0, '3 + 5 = 8'); after(1900, () => T.eq(1, '8 ' + DIV + ' 2 = 4')); after(4000, () => T.res('median', true, '4')); }
        }
      },
      mean: {
        legend: [],
        enter: function () { TILES.carry(false, { mode: '1', median: '2' }); },
        cue: function (i) {
          const T = TILES;
          if (i === 0) T.res('mean', true);
          if (i === 1) T.eq(0, CENTER5.join(' + ') + ' = 15');
          if (i === 2) { after(1200, () => T.eq(1, '15 ' + DIV + ' 5 = 3')); after(3800, () => T.res('mean', true, '3')); }
          if (i === 3) { T.res('mode', true); T.res('median', true); }
        }
      },

      // 3-2: the same tiles as buttons. A lit result is the one being asked for. Each question
      // waits for the last one's message, and the tiles (or the choices) for the question: they
      // open once it has been asked (api.asked, api.prompt), so a student can't tap ahead of it.
      center7: {
        legend: [], values: CENTER7,
        enter: function () { useTiles(tilesHtml(this.values, { buttons: true, results: true })); },
        cue: function () {},
        turn: function (body, api, t) {
          const T = TILES, vals = this.values, tiles = T.all(), mid = (vals.length - 1) / 2;
          let step = 0;
          // Not disabled: focus stays on the tile the student tapped
          let open = false;
          const wait = () => { open = false; tiles.forEach(b => b.setAttribute('aria-disabled', 'true')); };
          const ready = () => { open = true; tiles.forEach(b => b.removeAttribute('aria-disabled')); };
          const mean = function () {
            step = 3; T.rest(); T.res('median', false); T.res('mean', true);
            T.eq(0, vals.join(' + ') + ' = 28');
            after(1000, () => { if (step === 3) T.eq(1, 'There are 7 scores'); });
          };
          const choices = function () {
            F.box = api.choices(body, t.options,
              { onRight: function () {
                step = 4; T.eq(1, '28 ' + DIV + ' 7 = 4'); T.res('mean', true, '4'); T.res('mode', true); T.res('median', true);
                api.done(1);
              } });
          };
          const tap = function (k) {
            if (!open) return;
            api.wake();
            if (step === 0) {
              if (vals[k] !== 2) { api.say(t.fb.modeWrong, 'bad'); return; }
              step = 1; wait(); T.add('hot', [1, 2]); T.res('mode', true, '2');
              api.say(t.fb.mode, 'good');
              api.prompt(2, { shown: () => { T.res('mode', false); T.res('median', true); }, asked: ready });
            } else if (step === 1) {
              T.rest();
              if (k !== mid) { api.say(t.fb.medianWrong, 'bad'); return; }
              step = 2; wait(); T.add('mid', [mid]); T.res('median', true, '3');
              api.say(t.fb.median, 'good');
              api.prompt(3, { shown: mean, asked: choices });
            }
          };
          wait(); api.asked(ready);
          T.res('mode', true);
          tiles.forEach((b, k) => b.addEventListener('click', () => tap(k)));
          return { auto: function () { if (step === 0) tap(1); else if (step === 1) tap(mid); else if (step === 3 && F.box) F.box.querySelector('[data-ok]').click(); } };
        }
      },

      spread: {
        legend: ['dots', 'sd'],
        enter: function () {
          useChart(function (W, H) {
            const row = (label, vals, a, lo, hi, sd) => ({ label: label, values: vals, alpha: a, line: { v: 75, alpha: v.ml || 0, text: 'Mean 75' },
              bracket: { a: lo, b: hi, alpha: v.br || 0, text: 'Range: ' + hi + ' ' + MINUS + ' ' + lo + ' = ' + (hi - lo) },
              whisker: { mu: 75, sd: sd, alpha: v.wh || 0, text: 'SD = ' + (F.sd ? sd : '?') } });
            return CH.dots({ id: 'ls', W: W, H: Math.min(H, W * 1.05 + 90), min: 55, max: 95, step: 2, ticks: [55, 65, 75, 85, 95], xTitle: 'Quiz score (made-up data)', r: 9,
              rows: [row('Class A', CLASS_A, v.ra || 0, 67, 83, 4), row('Class B', CLASS_B, v.rb || 0, 59, 91, 8)] });
          });
          tw('ra', 1, 500); after(500, () => tw('rb', 1, 500));   // before the voice, so there is a picture to take in
        },
        cue: function (i) {
          if (i === 0) after(1900, () => tw('ml', 1, 500));
          if (i === 2) tw('br', 1, 500);
          if (i === 3) tw('wh', 1, 500);
        },
        turn: function (body, api, t) {
          const box = api.choices(body, t.options, { onRight: function () { F.sd = true; dirty = true; api.done(1); } });
          return { auto: () => box.querySelector('[data-ok]').click() };
        }
      },

      match: {
        legend: ['bars', 'curveSolid', 'center'],
        enter: function () {
          const s = binStats(big().bins);
          useChart((W, H) => bigHist(W, H, { curve: { mu: 5, sd: Math.sqrt(2.5), alpha: 0.7 }, dim: 0.75,
            lines: [{ name: 'Mean', v: s.mean, alpha: v.l0 || 0 }, { name: 'Median', v: s.med, dash: '6 4', alpha: v.l1 || 0 }, { name: 'Mode', v: s.mode, dash: '1.5 4', alpha: v.l2 || 0 }] }));
        },
        cue: function (i) { if (i === 1) { tw('l0', 1, 400); after(1100, () => tw('l1', 1, 400)); after(2200, () => tw('l2', 1, 400)); } }
      },

      // The opening: the student's beads with their curve (3-3's picture) rest a moment, then the
      // bars and the bin numbers fade and the curve, the same one, settles onto an axis of standard
      // deviations (v.bf: the beads' picture; v.gx: from its place to the curve's own). Both are
      // drawn in one <svg>, each where it would be alone, so nothing jumps when the beads go.
      rule: {
        legend: ['bars', 'curveSolid'],
        chart: function (W, H) {
          const nH = Math.min(H, W * 0.8 + 150), sd = Math.sqrt(2.5), x0 = 52, binW = (W - x0 - 8) / 11;
          const beads = bigHist(W, H, { dim: 0.75 }), all = Math.max(nH, beads.H), hy = (all - beads.H) / 2, ny = (all - nH) / 2;
          const peak = big().total * CH.pdf(5, 5, sd) / beads.yMax * beads.usable, bf = v.bf == null ? 1 : v.bf, gx = v.gx || 0;
          const n = this.normal(W, nH, gx < 1 ? { t: gx, xa: x0 + (5.5 - 3.6 * sd) * binW, xb: x0 + (5.5 + 3.6 * sd) * binW, base: beads.base + hy - ny, peak: peak * (1 - gone) * come } : null);
          return { H: all, html: (bf > 0 ? '<g transform="translate(0 ' + hy + ')" opacity="' + bf.toFixed(2) + '">' + beads.html + '</g>' : '') + '<g transform="translate(0 ' + ny + ')">' + n.html + '</g>' };
        },
        normal: function (W, H, geo) {
          return CH.normal({ id: 'lr', W: W, H: H, mu: 0, sd: 1, geo: geo, plain: 1 - (v.gx || 0), xAlpha: v.tk || 0, ticks: SD_TICKS.map(t => Object.assign({ alpha: v.tk || 0 }, t)),
            bands: [v.b1 || 0, v.b2 || 0, v.b3 || 0], parts: [v.p1 || 0, v.p2 || 0, v.p3 || 0], brackets: [v.b1 || 0, v.b2 || 0, v.b3 || 0],
            xTitle: 'Standard deviations (SD) from the mean' });
        },
        enter: function () {
          // The legend changes part-way: hold the taller one's room, so nothing under it shifts (a phone)
          legend(['bands']); const room = dom.legend.offsetHeight; legend(this.legend);
          dom.legend.style.minHeight = room + 'px';
          v.bf = 1; useChart((W, H) => this.chart(W, H));
          after(IN_MS + 1100, function () { tw('bf', 0, 500); legend(['bands']); });
          after(IN_MS + 1600, function () { tw('gx', 1, 1000); after(300, () => tw('tk', 1, 500)); });
        },
        cue: function (i) {
          if (i >= 1) { tw('b' + i, 1, 600); after(1000, () => tw('p' + i, 1, 500)); }
        },
        turn: function (body, api) {
          const btn = button(body, 'Count'), s = binStats(big().bins);
          api.nudge(btn);
          let lo = 10, hi = 0, inside = 0;
          big().bins.forEach(function (c, k) { if (Math.abs(k - s.mean) <= s.sd) { lo = Math.min(lo, k); hi = Math.max(hi, k); inside += c; } });
          const pct = Math.round(inside / s.total * 100);
          const run = function () {
            btn.disabled = true;
            legend(['bars']);
            // The curve goes out and the student's histogram comes in, then the band and its count
            swapped = true;
            change(function () {
              v = {}; tweens = {};
              useChart((W, H) => bigHist(W, H, { band: { lo: lo, hi: hi, alpha: v.ba || 0, text: Math.round(v.pc || 0) + '%' },
                title: W < 380 ? 'Bin number · mean ' + s.mean.toFixed(2) + ', SD ' + s.sd.toFixed(2) : 'Bin number · mean ' + s.mean.toFixed(2) + ', standard deviation ' + s.sd.toFixed(2) }));
              after(IN_MS + 200, function () { tw('ba', 1, 400); tw('pc', pct, 1500); });
              after(IN_MS + 1900, () => api.done(pct + ' percent of your beads landed within 1 standard deviation of the mean (bins ' + lo + ' to ' + hi + '). ' +
                (pct >= 60 && pct <= 80 ? 'That’s close to 68 percent.' : 'That’s some way from 68 percent.') + ' The board has only 11 bins, so the count is rough.'));
            });
          };
          btn.addEventListener('click', run);
          return { auto: run };
        }
      },

      // rest: what the curve keeps when 3-7 carries it on (the curve and its axis stay drawn; the
      // grains fade where they lie, v.ga, instead of flying back up)
      iq: {
        legend: ['bands'], rest: { cp: 1, tk: 1, gr: null },
        chart: function (W, H) {
          return CH.normal({ id: 'li', W: W, H: Math.min(H, W * 0.85 + 110), mu: 100, sd: 15, top: 58, brRows: 1, p: v.cp == null ? 1 : v.cp, fill: 0.1, xTitle: 'IQ score',
            ticks: IQ_TICKS.map(t => Object.assign({ alpha: v.tk == null ? 1 : v.tk }, t)),
            chips: ['IQ scores', 'Long tests', 'Personality traits'].map((t, k) => ({ text: t, alpha: v['c' + k] || 0 })),
            bands: [v.b1 || 0, v.b2 || 0, v.b3 || 0], parts: [v.p1 || 0, 0, 0], brackets: [v.b1 || 0, v.b2 || 0, v.b3 || 0],
            grains: { n: 240, p: v.gr || 0, alpha: v.ga == null ? 1 : v.ga },
            marks: [{ v: 100, label: 'Mean 100', alpha: v.m0 || 0, dash: '6 4' }, { v: v.mv || 100, label: F.mark || '', alpha: v.mk || 0 }],
            shade: { from: 40, to: v.to || 100, alpha: v.sa || 0, text: F.shade || '' } });
        },
        enter: function () { v.cp = 0; v.tk = 0; useChart(this.chart); tw('cp', 1, 1600); },
        cue: function (i) {
          if (i === 0) tw('c0', 1, 500);
          if (i === 1) { tw('tk', 1, 500); tw('m0', 1, 500); }
          if (i === 2) { tw('c1', 1, 500); after(1500, () => tw('c2', 1, 500)); }
          if (i === 3) { tw('m0', 0, 300); v.ga = 1; tw('gr', 1, 4200); }
        },
        turn: function (body, api, t) {
          const box = api.choices(body, t.options, { onRight: function () { tw('b1', 1, 500); tw('p1', 1, 500); api.done(1); } });
          return { auto: () => box.querySelector('[data-ok]').click() };
        }
      },

      // The IQ curve carries on from 3-6 (keeps). One mark slides from score to score with the
      // shading (v.mv, v.to); its label is F.mark.
      pct: {
        legend: ['shade'], keeps: 'iq',
        enter: function () { F.shade = ''; F.mark = ''; v.to = 100; v.mv = 100; useChart(SCENES.iq.chart); },
        cue: function (i) {
          if (i === 1) { F.shade = '50% of scores'; F.mark = 'IQ 100: 50th percentile'; tw('sa', 1, 500); tw('mk', 1, 500); }
          if (i === 2) { F.shade = '50% + 34%'; F.mark = 'IQ 115'; tw('to', 115, 1100); tw('mv', 115, 1100); tw('p1', 1, 500); }
          if (i === 3) { F.shade = '84% of scores'; F.mark = 'IQ 115: 84th percentile'; dirty = true; }
        },
        turn: function (body, api, t) {
          const box = api.choices(body, t.options, { onRight: function () {
            F.shade = '16% of scores'; F.mark = 'IQ 85: 16th percentile'; tw('sa', 1, 300); tw('mk', 1, 300); tw('to', 85, 1100); tw('mv', 85, 1100);
            api.done(1);
          } });
          return { auto: () => box.querySelector('[data-ok]').click() };
        }
      },

      sample: {
        legend: ['paths', 'bars', 'curve'], board: true,
        enter: function () {
          useBoard(10, { percent: true, curve: true, title: 'No beads yet · expected mean 5' });
          changeFn = function () { const s = board.stats(); if (s) board.view.title = fmt(board.state().total) + ' beads · mean ' + s.mean.toFixed(2) + ' (expected 5)'; };
        },
        cue: function () {},
        turn: function (body, api) {
          const btn = button(body, 'Drop 10'), steps = [[10, 10], [90, 100], [900, 1000]];
          api.nudge(btn);
          let at = 0;
          const run = function () {
            btn.disabled = true;
            idleFn = function () {
              const st = board.state(), m = board.stats().mean.toFixed(2);
              if (at === 0) {
                let bk = 5, bd = -1;
                st.bins.forEach(function (c, k) { const d = c - 10 * CH.pdf(k, 5, Math.sqrt(2.5)); if (c && d > bd) { bd = d; bk = k; } });
                api.say('With 10 beads, the bars don’t match the curve well. For example, bin ' + bk + ' has ' + plural(st.bins[bk], 'bead') + ', more than the curve predicts. The mean so far is ' + m + '.', 'good');
                api.prompt(2); btn.textContent = 'Add 90 more';
              } else if (at === 1) {
                api.say('With 100 beads, the bars are closer to the curve, but still uneven. The mean is now ' + m + '.', 'good');
                api.prompt(3); btn.textContent = 'Add 900 more';
              } else {
                btn.hidden = true;
                api.done('With 1,000 beads, the bars closely match the curve, and the mean is ' + m + ', very close to the expected mean of 5. The unusual results from the first few beads are balanced out by many typical results.');
                return;
              }
              at++; btn.disabled = false;
            };
            board.drop(steps[at][0], ND.SPEEDS[steps[at][1]]);
          };
          btn.addEventListener('click', run);
          return { auto: function () { if (!btn.disabled) run(); } };
        }
      },

      scores: {
        legend: [],
        enter: function () {
          useChart((W, H) => CH.line({ id: 'lt', W: W, H: Math.min(H, W * 0.7 + 40), pts: SCORES, yMin: 60, yMax: 100, p: v.p || 0, peak: 4, back: v.bk || 0,
            usual: { v: 81, alpha: v.us || 0, text: 'Usual score: about 81' }, xTitle: 'Test', yTitle: 'Score (made-up data)' }));
        },
        cue: function (i) {
          if (i === 0) { tw('p', 4, 3200); after(3400, () => tw('us', 1, 500)); }
          if (i === 1) { tw('p', 5, 900); after(2600, () => tw('p', 6, 900)); after(3600, () => tw('bk', 1, 500)); }
          if (i === 2) tw('p', 8, 1600);
        }
      },

      study: {
        legend: ['dots'],
        enter: function () {
          useChart(function (W, H) {
            return CH.dots({ id: 'la', W: W, H: Math.min(H, W * 0.95 + 40), min: 4, max: 36, step: 1, ticks: [5, 10, 15, 20, 25, 30, 35], xTitle: 'Anxiety score (made-up data)', r: 7,
              rows: [
                { label: 'This week: all 100 students', values: ANX.all, alpha: v.r1 == null ? 1 : v.r1, lit: (s, k) => k >= 80 ? 1 : 1 - 0.72 * (v.ch || 0), fill: (s, k) => k >= 80 && v.ch > 0.5 ? ND.ramp(1) : ND.ramp(0.35),
                  line: { v: 20, alpha: 1, text: 'Class mean' } },
                { label: 'Next week: the 20 chosen students', values: ANX.next, alpha: v.r2 || 0, fill: () => ND.ramp(1), line: { v: 20, alpha: 1, text: '' } }] });
          });
        },
        cue: function (i) { if (i === 1) tw('ch', 1, 600); if (i === 2) tw('r2', 1, 700); }
      },

      quiz: {
        legend: [],
        pics: {
          hist: (W, H) => bigHist(W, H, { counts: false }),
          curve: (W, H) => CH.normal({ id: 'q2', W: W, H: Math.min(H, W * 0.6 + 60), mu: 0, sd: 1 }),
          five: { tiles: [2, 4, 5, 7, 9] },   // number tiles, as on 3-1, where the median is taught
          range: (W, H) => CH.dots({ id: 'q4', W: W, H: Math.min(H, W * 0.4 + 60), min: 55, max: 100, step: 1, ticks: [60, 70, 80, 90, 100], xTitle: 'Score', r: 10, rows: [{ values: [62, 70, 75, 81, 94], fill: () => ND.ramp(0.6) }] }),
          one: (W, H) => CH.normal({ id: 'q5', W: W, H: Math.min(H, W * 0.6 + 60), mu: 0, sd: 1, bands: [1, 0, 0], ticks: SD_TICKS.filter(t => Math.abs(t.v) <= 1) }),
          test: (W, H) => CH.normal({ id: 'q6', W: W, H: Math.min(H, W * 0.6 + 80), mu: 500, sd: 100, xTitle: 'Test score', bands: [1, 1, 0], ticks: [200, 300, 400, 500, 600, 700, 800].map(x => ({ v: x, label: String(x) })) }),
          game: (W, H) => CH.line({ id: 'q7', W: W, H: Math.min(H, W * 0.7 + 40), pts: [14, 17, 12, 16, 38, 15], yMin: 0, yMax: 40, p: 6, peak: 4, xTitle: 'Game', yTitle: 'Points scored (made-up data)' })
        },
        enter: function () { big(); useChart(this.pics.hist); },
        cue: function () {},
        turn: function (body, api) {
          const me = this, missed = [];
          let qi = 0, first = 0, tries = 0, box = null;
          const head = document.createElement('p'); head.className = 'ls-qn'; body.appendChild(head);
          const next = button(body, 'Next question'); next.hidden = true;
          api.nudge(next);   // hidden until a question is answered
          const ask = function () {
            const Q = QUIZ[qi];
            tries = 0; next.hidden = true; if (box) box.remove();
            head.textContent = 'Question ' + (qi + 1) + ' of ' + QUIZ.length;
            api.prompt(Q.q); api.say('');
            // The first question's graph is already up; later ones change over
            const set = function () { const pic = me.pics[Q.pic]; v = {}; tweens = {}; if (pic.tiles) useTiles(tilesHtml(pic.tiles)); else useChart(pic); };
            if (qi === 0) set(); else { swapped = true; change(set); }
            box = api.choices(body, Q.choices, {
              onWrong: function () { tries++; },
              onRight: function (c) {
                if (!tries) first++; else missed.push(Q);
                if (qi < QUIZ.length - 1) { api.say(c.fb, 'good'); next.hidden = false; next.focus({ preventScroll: true }); }
                else finish(c.fb);
              }
            });
            body.insertBefore(box, next);
          };
          const finish = function (fb) {
            api.done(fb + ' You answered ' + first + ' of ' + QUIZ.length + ' correctly on the first try.');
            if (!missed.length) return;
            const p = document.createElement('p'); p.className = 'ls-review'; p.textContent = 'Review what you missed:'; body.appendChild(p);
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
      },

      wrap: {
        legend: ['paths', 'bars', 'curve', 'center'], board: true,
        enter: function () { useBoard(10, {}); },
        sync: function (vw) { vw.curveP = v.cv == null ? 1 : v.cv; vw.centerA = v.ce == null ? 1 : v.ce; },
        cue: function (i) {
          if (i === 0) dropTypical();
          if (i === 1) { board.view.curve = true; v.cv = 0; tw('cv', 1, 1200); }
          if (i === 2) { board.view.center = true; v.ce = 0; tw('ce', 1, 600); }
          dress(); board.touch();
        },
        turn: function (body, api) {
          const row = document.createElement('div'); row.className = 'ls-actions'; body.appendChild(row);
          button(row, 'Open the Sandbox').addEventListener('click', () => hooks.sandbox());
          // The sister lesson, which follows this one
          const next = document.createElement('a');
          next.className = 'btn alt'; next.href = '../skewed-distributions/'; next.textContent = 'Continue to Skewed Distributions';
          row.appendChild(next);
          button(row, 'Start over', 'btn ghost').addEventListener('click', () => hooks.restart());
          return null;
        }
      }
    };
    /* ---------- What the player calls ---------- */
    const stage = {
      // moving: the lesson's clock is running, so the old picture can go out before this one
      // is set (change). Returns true while that is happening, or for the move from 1-5 to 2-1
      // the ms of the lead it uses up.
      enter: function (s, moving) {
        const sc = SCENES[s.scene];
        const from = moving && s.scene === 'histo' && scene ? handFrom() : null;
        const set = function (carry) {
          endHand();
          slide = s; scene = sc; sceneName = s.scene; swapped = false;
          v = {}; F = {}; tweens = {}; timers = []; idleFn = null; changeFn = null; placeFn = null;
          dom.sketch.hidden = true; dom.sketch.innerHTML = ''; dom.legend.style.minHeight = '';
          legend(sc.legend || []);
          sc.enter(!!carry);
          dom.chart.setAttribute('aria-label', 'Illustration: ' + s.title);
        };
        if (from) return handOver(from, set);
        return change(set, { still: !moving || !scene, board: !!sc.board, soft: !!sc.keeps && sc.keeps === sceneName && !swapped && mode === 'chart' });
      },
      cue: function (s, i) { settle(); scene.cue(i); },
      leave: function () { timers = []; tweens = {}; idleFn = null; changeFn = null; placeFn = null; dom.sketch.hidden = true; },
      turn: function (s, body, api) { settle(); return scene.turn ? scene.turn(body, api, s.turn) : null; },
      tick: function (dt) {
        clock += dt;
        let moving = false;
        if (X) { stepX(dt); moving = true; }
        if (timers.length) {
          const due = timers.filter(t => t.at <= clock);
          timers = timers.filter(t => t.at > clock);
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
        if (mode === 'board') {
          if (moving) { dress(); board.touch(); }
          if (board.tick(dt)) moving = true;
          if (placeFn) placeFn();
        } else if (dirty) drawChart();
        return moving || timers.length > 0 || !!X;
      },
      getData: () => data,
      // A note for a slide's card (lesson-player.js): this slide needs the 1,000 beads of 1-5, which
      // haven't been dropped, so they are made here. It names the step to go back to for them.
      notice: function (s, stepOf) {
        if (!s.beads) return '';
        if (!data || !data.big) { big(); data.madeFor = s.id; }
        if (data.madeFor !== s.id) return '';
        const from = SLIDES.filter(x => x.id === '1-5')[0];
        return 'You haven’t dropped your 1,000 beads yet (that’s step ' + stepOf(from.id) + ', “' + from.title + '”), so the lesson dropped a set for you.';
      },
      // Saved beads are kept only if they fit: 10 rows, and the peak in bin 5 (otherwise the lesson makes a new set)
      setData: function (d) {
        const b = d && d.big && d.big.n === 10 && d.big.bins && d.big.bins.length === 11 ? d.big.bins : null;
        data = b && b[5] > b[4] && b[5] > b[6] ? d : null;
      }
    };

    measure();
    return {
      chapters: CHAPTERS, slides: SLIDES, stage: stage, hooks: hooks, board: board,
      number: k => v[k], move: tw,   // for scripted checks: a scene's number, and sending one to a new value
      resize: function () { if (X && X.phase === 'hand') { X = null; endHand(); } board.relayout(); measure(); dirty = true; if (mode === 'chart') drawChart(); if (placeFn) placeFn(); },
      recolor: function () { board.recolor(); board.tick(0); dirty = true; drawChart(); }
    };
  };
})();
