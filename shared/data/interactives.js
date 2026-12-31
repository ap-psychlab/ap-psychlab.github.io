/* AP Psych Lab — the list of interactives: window.APPSYCH_INTERACTIVES
 *
 * One entry per interactive. The home page builds its cards from this list, and each
 * interactive's ⓘ popover (shared/ui.js, matched by
 * <header class="topbar" data-interactive="<id>">) shows its entry.
 *
 *   id           stable, lowercase-hyphenated; never change once used
 *   title        as on the page's h1
 *   description  one line: the home-page card and the ⓘ popover. Written only here.
 *   path         folder from the site root, ending in "/" (never changes once live)
 *   courses      required: the course ids it shows in, in menu order ("ap", "dc-intro", "dc-life",
 *                "reg"). Review activities list every course. An activity is in a course only if this
 *                list names it (APPSYCH_TOPICS.interactiveInCourse); its groups then choose the unit
 *                cards, and one with no group in that course's units gets no card (it still opens by link, and its ⓘ leaves
 *                out the class unit).
 *   ced          CED codes, for the ⓘ's CED topic (AP only); required on AP interactives, empty
 *                for review games; needn't agree with groups.
 *   groups       the topic groups it is in (group ids from topics.js), right after ced; [] for review
 *                games. The home page places the interactive under every class unit in the chosen
 *                course that holds one of them (APPSYCH_TOPICS.unitsOf). A "course:group" entry
 *                applies only in that course (rule: topics.js's header).
 *   review       true for games that work with any unit (shown in the Review section)
 *   template     "column" (900px), "split" (1400px, 2/3 + side panel) or "stage" (1400px, one area)
 *   type         the home-page card badge, by what the student mainly does (one per interactive):
 *                "experiment" (you're the participant), "simulation" (change inputs, watch),
 *                "game" (goal, score, win or lose), "puzzle", "lesson" (guided, video-like),
 *                "quiz", "class-game" (teacher-led, on the projector), "reference" (look things
 *                up). Labels are in shared/site.js (TYPES).
 *   status       "listed" (on the home page) or "unlisted" (reachable by link only; the home
 *                page shows it with ?dev)
 *   image, alt   card image, relative to path ("assets/card.webp", 1200×750), and its alt text;
 *                "" until made (the card shows a placeholder)
 *   howTo        2–3 short lines for the ⓘ popover
 *
 */
window.APPSYCH_INTERACTIVES = [
  {
    id: "normal-distributions",
    title: "Normal Distributions",
    description: "Watch falling beads build a normal curve, then learn to describe it with the mean, median, mode and standard deviation.",
    path: "unit-0/normal-distributions/",
    courses: ["ap", "dc-intro"],
    ced: ["0.5"], groups: ["statistics"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the board or graph) to go on. The arrows step back or ahead.",
      "Sandbox: drop 1 to 1,000 beads, change the rows of pegs, and choose what to show.",
      "Your place in the lesson is saved on this device. The settings gear changes the path colors and the lesson's pace."
    ]
  },
  {
    id: "skewed-distributions",
    title: "Skewed Distributions",
    description: "See how a long tail pulls the mean away from the median and mode, then predict the shape of real distributions.",
    path: "unit-0/skewed-distributions/",
    courses: ["ap", "dc-intro"],
    ced: ["0.5"], groups: ["statistics"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the graph) to go on. The arrows step back or ahead.",
      "Explore: drag the dots to build a distribution, and watch the mean, median and mode.",
      "Your place in the lesson is saved on this device. The settings gear changes the colors and the lesson's pace."
    ]
  },
  {
    id: "correlation",
    title: "Correlation",
    description: "Watch students turn into a scatterplot, learn to read the direction and strength of a correlation, and see why it can’t show cause.",
    path: "unit-0/correlation/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: ["0.5", "0.2"], groups: ["statistics", "research-methods", "dc-life:life-research-methods"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the picture) to go on. The arrows step back or ahead.",
      "Explore: set the correlation with the slider, or drag the dots and watch it change.",
      "Your place in the lesson is saved on this device. The settings gear changes the look and the lesson's pace."
    ]
  },
  {
    id: "neuron",
    title: "The Neuron",
    description: "Meet the parts of a neuron, then watch it fire: the threshold, the all-or-none action potential, the refractory period and what myelin does.",
    path: "unit-1/neuron/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["1.3.A.1", "1.3.B.1"], groups: ["neurons"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the picture) to go on. The arrows step back or ahead.",
      "Explore: set the stimulation and select Stimulate. Switch between the whole neuron and the inside of its axon, or damage the myelin sheath.",
      "Your place in the lesson is saved on this device. The settings gear changes the look and the lesson's pace."
    ]
  },
  {
    id: "synapse",
    title: "The Synapse",
    description: "Follow a message across the gap between two neurons, see how drugs change it, and watch three neurons pull a hand away from a flame.",
    path: "unit-1/synapse/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["1.3.B.1", "1.3.B.2", "1.3.C.1", "1.3.A.2"], groups: ["neurotransmitters", "neurons", "drugs"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the picture) to go on. The arrows step back or ahead.",
      "Explore: choose an excitatory or inhibitory neurotransmitter, add a drug, and select Fire.",
      "Your place in the lesson is saved on this device. The settings gear changes the look and the lesson's pace."
    ]
  },
  {
    id: "waves",
    title: "Waves",
    description: "See how a wave's wavelength and amplitude become the color and brightness of light and the pitch and loudness of sound.",
    path: "unit-1/waves/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["1.6.C.1", "1.6.B.4.i"], groups: ["vision", "hearing"],
    review: false,
    template: "split",
    type: "lesson",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lesson: press play. It stops at the end of each step; select Next (or click the picture) to go on. The arrows step back or ahead.",
      "Explore: choose a light wave or a sound wave and drag the sliders. Pause the sound wave to measure it, or turn sound on and play its tone.",
      "Your place in the lesson is saved on this device. The settings gear changes the look and the lesson's pace."
    ]
  },
  {
    id: "memory-span",
    title: "Memory Span Test",
    description: "Repeat a growing sequence of colors and tones to find the limit of your short-term memory.",
    path: "unit-2/memory-span/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["2.5.A.1", "2.3.A.3"], groups: ["memory"],
    review: false,
    template: "split",
    type: "experiment",
    status: "listed",
    image: "assets/card.webp", alt: "A round board of four colored pads with the yellow triangle pad glowing, and a row of five glowing shapes above it.",
    howTo: [
      "Watch the colors flash, then repeat them in the same order: click the pads or press R, G, Y, B (or 1–4).",
      "Each round adds one more color. The game ends at your first mistake.",
      "Your score is the longest sequence you repeated correctly. Turn on sound to hear a tone with each color."
    ]
  },
  {
    id: "outguess-the-robot",
    title: "Outguess the Robot",
    description: "Guess which color a robot will pick when it favors red 70% of the time, and see how the gambler's fallacy sneaks into your strategy.",
    path: "unit-2/gamblers-fallacy/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["2.2.A.6"], groups: ["thinking"],
    review: false,
    template: "split",
    type: "experiment",
    status: "listed",
    image: "assets/card.webp", alt: "A small robot holds a glowing red disc and a blue block, looking unsure, with a trail of mostly red discs behind it.",
    howTo: [
      "Each round, guess whether Chip the robot will pick red or blue: click a button, or press R / B (or the left and right arrow keys).",
      "Chip picks red 70% of the time, and every pick is independent of the last.",
      "After 40 rounds, compare your score with simply guessing red every time."
    ]
  },
  {
    id: "lights-off",
    title: "Lights Off",
    description: "Turn every light off, first with hunches, then with an algorithm that always works, and see when each approach is the better tool.",
    path: "unit-2/lights-off/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["2.2.A.3", "2.2.A.4", "2.2.A.5"], groups: ["thinking"],
    review: false,
    template: "split",
    type: "puzzle",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Pressing a light flips it and its up, down, left and right neighbors. Turn every light off.",
      "Start with the Tutorial: learn the game, then an algorithm that always works.",
      "Practice on your own, or solve as many puzzles as you can in 90 seconds in Timed."
    ]
  },
  {
    id: "illusion-museum",
    title: "Hall of Illusions",
    description: "Explore a sunlit, half-ruined temple of visual illusions: see each one from the spot where it works, then find out what's really going on.",
    path: "unit-2/illusion-museum/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: ["2.1.A.1", "2.1.A.2", "2.1.A.3", "2.1.A.4", "2.1.A.5.ii", "2.1.B.1", "2.1.B.2", "2.1.B.3", "2.1.B.4", "1.6.A.2", "1.6.A.3", "1.6.B.1", "1.6.B.4.ii", "1.6.C.1", "1.6.C.2", "1.6.C.3"], groups: ["perception", "depth-perception", "vision", "hearing", "dc-intro:thinking", "dc-life:life-infancy-physical"],
    review: false,
    template: "stage",
    type: "experiment",
    status: "unlisted",
    image: "assets/card.webp", alt: "A hooded traveler in a green cloak and a glowing white fox face a ruined stone dome, with day on the left and night on the right.",
    howTo: [
      "Walk with W A S D or the arrow keys (on a touch screen, drag on the left half). Drag to turn the camera.",
      "Step into a glowing ring and press E (or tap the prompt) to see an illusion from the spot where it works, then Reveal it to see what's really going on.",
      "Use the buttons along the top: Warp (T) takes you to any room, Night (N) turns day to night and back once you've unlocked it, and the fox (F) points out something you haven't seen yet. The menu has the graphics quality, these notes and Start over.",
      "Some spots hide puzzles. Solve one to earn a moon shard, then place your shards in the moon circle in the middle of the rotunda. Three of them unlock night.",
      "One room is for your ears. Warp to the auditory room and press E at the listening stand to open its sounds from a list.",
      "Your place, your puzzles and your moon shards are saved on this device. To share one exhibit, open it and copy the address.",
      "Credit: the fox's body is adapted from a 3D model made with Meshy AI (meshy.ai), used under CC BY 4.0."
    ]
  },
  {
    id: "operant-conditioning-lab",
    title: "Operant Conditioning Lab",
    description: "Train a pigeon, a dog, a cat and a robot to run a machine and open their cage, and see reinforcement, punishment and shaping at work.",
    path: "unit-3/operant-conditioning-lab/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["3.8.A.1", "3.8.A.2", "3.8.A.3"], groups: ["operant-conditioning"],
    review: false,
    template: "column",
    type: "game",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "You can't move an animal yourself. Watch what it does on its own.",
      "Pick something up with your hand and use it right after the behavior you want to change. It changes whatever the animal just did.",
      "Get the meters where the goal says to finish the level."
    ]
  },
  {
    id: "big-five-reunion",
    title: "Big Five Reunion",
    description: "Meet the guests at a 20-year class reunion and rate each one's Big Five personality traits from what you learn about them.",
    path: "unit-4/big-five-reunion/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["4.5.B.1", "4.5.B.2"], groups: ["personality-trait"],
    review: false,
    template: "stage",
    type: "game",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Click or tap a guest to read their profile.",
      "Rate their Openness, Conscientiousness, Extraversion, Agreeableness and Emotional Stability.",
      "Check your ratings against the answers, and rate all 11 guests to end the night."
    ]
  },
  {
    id: "term-browser",
    title: "Term Browser",
    description: "Browse every course term by unit and topic, with definitions.",
    path: "review/term-browser/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "stage",
    type: "reference",
    status: "listed",
    image: "assets/card.webp", alt: "An open wooden card-catalog drawer full of index cards, with one glowing card raised that says Memory.",
    howTo: [
      "Pick a unit, then a topic, to list its terms.",
      "Or search: the search covers the chosen topic, else the chosen unit, else every term.",
      "Turn on Units to see which unit each term is in.",
      "In AP, you can also browse by the CED's units."
    ]
  },
  {
    id: "word-search",
    title: "Word Search",
    description: "Find hidden course terms using only short clues to their meaning, from the topics you choose.",
    path: "review/word-search/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "split",
    type: "puzzle",
    status: "listed",
    image: "assets/card.webp", alt: "Rows of letter tiles with NEURON glowing inside a rounded outline, and a magnifying glass beside it.",
    howTo: [
      "Read each clue and find its term in the grid: drag across it, or tap its first and last letter. On a keyboard, use the arrow keys and press Enter at each end (Esc cancels). Each term you find shows on its clue, in the same color as its spot in the grid. Stuck? A clue's hint button shows the term or the area it's in.",
      "New puzzle\u2026 sets the difficulty (Easy: across and down; Medium adds diagonals; Hard adds every direction, even backward), the size, the number of terms and the topics. With Match the clue on (it starts on), you also pick the clue each word answers, from up to four choices. To change the board's size on screen, drag its bottom-right corner.",
      "To share a puzzle, copy the address: everyone who opens it gets the same board. Site updates can change a shared board."
    ]
  },
  {
    id: "practice-questions",
    title: "Practice Questions",
    description: "Multiple-choice practice from the topics you choose, as a quiz scored at the end or an endless set with instant feedback.",
    path: "review/practice-questions/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "column",
    type: "quiz",
    status: "listed",
    image: "assets/card.webp", alt: "A stack of question cards, the top one with answers A to D and a pencil that has just checked B in green.",
    howTo: [
      "Choose Quiz (scored when you submit) or Endless (feedback after each question) at the top, then your topics, and press Start.",
      "Pick an answer with a click or tap, or press 1–4 (or A–D). Once answers show, open each choice's feedback and the terms used in the question.",
      "Retry missed replays only the questions you got wrong; your first score stays.",
      "Each mode's session is saved on this device, so you can switch modes or come back later and carry on. The restart button quits and starts over."
    ]
  },
  {
    id: "sky-climb",
    title: "Sky Climb",
    description: "Climb floating islands to a treasure at 500 ft, answering practice questions at lanterns on the way up.",
    path: "review/sky-climb/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "column",
    type: "game",
    status: "listed",
    image: "assets/card.webp", alt: "A boy in a teal cape leaps between grassy floating islands at sunset, holding a glowing lantern.",
    howTo: [
      "Choose your topics, then click the scene and climb: the left and right arrow keys or A / D to run, Space, W or the up arrow to jump (hold to jump higher), Shift to walk. On a phone, use the buttons below the scene.",
      "Lanterns with a ? sign ask one or more questions (click, tap, or press 1–4). Every lantern you light is your checkpoint: press R or Back to last lantern to return to it. Your climb is saved on this device and reopens at your last lantern.",
      "Platforming difficulty (Normal or Hard) changes only the jumps, never the questions: Hard has wider gaps and smaller islands. Each keeps its own climb.",
      "The treasure at 500 ft holds a star for each correct answer. Full screen (top right) makes the scene bigger."
    ]
  },
  {
    id: "quiz-board",
    title: "Classroom Quiz Board",
    description: "A projector-friendly team game: pick a topic and a point value, answer a question or name a term, and keep score for up to 12 teams.",
    path: "review/quiz-board/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "stage",
    type: "class-game",
    status: "listed",
    image: "assets/card.webp", alt: "A quiz board with six colored columns of point tiles from 100 to 500, one orange 300 tile lifting out in a golden glow.",
    howTo: [
      "Choose the topics, and whether the board has terms, questions or both. Teams pick a topic and a point value. A term shows its clue, plus an example at 100 to 300 points; harder questions are worth more.",
      "One team can answer at a time, or every team at once. With wrong answers losing points, mark a team wrong before you reveal the answer so another team can try.",
      "On the board, arrow keys move between tiles and Enter opens one. In a tile: H hint, R reveal, the number keys give a team the points (for teams 10 to 12, the next three keys along; with Shift, wrong), N no one. When every team answers, D is done. T starts and pauses the timer, if you set one.",
      "Full screen (top right) fills the projector, and Settings has a softer set of board colors. The game is saved on this device, so a refresh brings it back; End game, then New setup, starts another."
    ]
  },
  {
    id: "event-horizon",
    title: "Event Horizon",
    description: "Answer psychology questions to earn credits from a rogue AI, then repair the ship before it falls into a black hole.",
    path: "review/event-horizon/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "stage",
    type: "game",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Walk the ship with the arrow keys or WASD, and press Space to use the main terminal or repair a failed system. Or tap or click where to go: a spot, a door, the terminal or a machine.",
      "Answer questions at the terminal to earn credits. Fast answers earn more; a wrong one costs 10. Walk into a failed system’s door to pay and get in.",
      "Each repair adds time to the event horizon clock. Hold out for 10 minutes, until the hyperdrive is ready."
    ]
  }
];
