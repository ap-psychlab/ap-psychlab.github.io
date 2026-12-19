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
 *                cards, and one with no group in that course's units gets no card (it still opens
 *                by link, and its ⓘ leaves out the class unit). A new course never adds activities
 *                by itself: add its id here.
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
 *                up). Labels are in shared/site.js (TYPES); tools/check-data.js lists the ids.
 *   status       "listed" (on the home page) or "unlisted" (reachable by link only; the home
 *                page shows it with ?dev). Set "listed" only after I confirm it is finished.
 *   image, alt   card image, relative to path ("assets/card.webp", 1200×750), and its alt text;
 *                "" until made (the card shows a placeholder)
 *   howTo        2–3 short lines for the ⓘ popover
 *
 * howTo is checked against each interactive when it moves to the shared title bar.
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
    image: "", alt: "",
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
    image: "", alt: "",
    howTo: [
      "Each round, guess whether Chip the robot will pick red or blue: click a button, or press R / B (or the ← / → arrow keys).",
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
    ced: ["2.1.A.1", "2.1.A.2", "2.1.A.3", "2.1.A.4", "2.1.A.5.ii", "2.1.B.1", "2.1.B.2", "2.1.B.3", "2.1.B.4", "1.6.B.1", "1.6.B.4.ii"], groups: ["perception", "depth-perception", "vision", "dc-intro:thinking", "dc-life:life-infancy-physical"],
    review: false,
    template: "stage",
    type: "experiment",
    status: "unlisted",
    image: "assets/card.webp", alt: "A hooded traveler in a green cloak and a glowing white fox stand in a sunlit sandstone hall, facing a long arched corridor.",
    howTo: [
      "Walk with W A S D or the arrow keys (on a touch screen, drag on the left half). Drag to turn the camera.",
      "Step into a glowing ring and press E (or tap the prompt) to see an illusion from the spot where it works, then Reveal it to see what's really going on.",
      "Talk to the fox (F) to warp to any room or to change day to night.",
      "Some spots hide puzzles. Solve one to earn a moon shard, then place your shards in the moon circle in the middle of the rotunda."
    ]
  },
  {
    id: "condition-the-cat",
    title: "Condition the Cat",
    description: "Train a cat to run a machine using only rewards and punishments, and see operant conditioning and shaping at work.",
    path: "unit-3/condition-the-cat/",
    courses: ["ap", "dc-intro", "reg"],
    ced: ["3.8.A.1", "3.8.A.2", "3.8.A.3"], groups: ["operant-conditioning"],
    review: false,
    template: "stage",
    type: "game",
    status: "unlisted",
    image: "", alt: "",
    howTo: [
      "Lead the cat with the laser pointer. You can't move it directly.",
      "Reward (Treat, Pet) or punish (Spray, Buzzer) what the cat just did.",
      "Win by getting the cat through the whole machine in one run."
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
    description: "Browse every course term by unit and topic, with definitions and CED codes.",
    path: "review/term-browser/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "stage",
    type: "reference",
    status: "listed",
    image: "", alt: "",
    howTo: [
      "Pick a unit, then a topic, to list its terms.",
      "Or search: the search covers the chosen topic, else the chosen unit, else every term.",
      "In AP, you can also browse by the CED's units and show each term's CED codes."
    ]
  },
  {
    id: "word-search",
    title: "Psych Vocab Word Search",
    description: "Find hidden course terms using only their definitions, from the topics you choose.",
    path: "review/word-search/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "split",
    type: "puzzle",
    status: "listed",
    image: "", alt: "",
    howTo: [
      "Read each definition and find its term in the grid: drag across it, or tap its first and last letter (arrow keys and Enter on a keyboard). Stuck? A definition's hint button shows the term or the area it's in.",
      "New puzzle\u2026 sets the difficulty (Easy: across and down; Medium adds diagonals; Hard adds every direction, even backward), the size, the number of terms and the topics.",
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
    image: "", alt: "",
    howTo: [
      "Choose Quiz (scored when you submit) or Endless (feedback after each question) at the top, then your topics, and press Start.",
      "Pick an answer with a click or tap, or press 1–4 (or A–D). Once answers show, open each choice's feedback and the terms used in the question.",
      "Retry missed replays only the questions you got wrong; your first score stays.",
      "Each mode's session is saved on this device, so you can switch modes or come back later and carry on. ↺ quits and starts over."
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
    image: "", alt: "",
    howTo: [
      "Choose your topics, then click the scene and climb: ← → or A / D to run, Space, W or ↑ to jump (hold to jump higher), Shift to walk. On a phone, use the buttons below the scene.",
      "Lanterns with a ? sign ask one or more questions (click, tap, or press 1–4). Every lantern you light is your checkpoint: press R or Back to last lantern to return to it.",
      "The treasure at 500 ft holds a star for each correct answer. Full screen (top right) makes the scene bigger."
    ]
  },
  {
    id: "quiz-board",
    title: "Classroom Quiz Board",
    description: "A projector-friendly team game: pick a topic and a point value, answer the question, and keep score for up to 12 teams.",
    path: "review/quiz-board/",
    courses: ["ap", "dc-intro", "dc-life", "reg"],
    ced: [], groups: [],
    review: true,
    template: "stage",
    type: "class-game",
    status: "listed",
    image: "", alt: "",
    howTo: [
      "Choose topics and teams, then teams take turns picking a topic and a point value. Harder questions are worth more.",
      "On the board, arrow keys move between tiles and Enter opens one. In a question: H hint, R reveal, 1–9 award a team, N no one.",
      "Full screen (top right) fills the projector; keep score for up to 12 teams."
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
      "Walk the ship with the arrow keys or WASD. Press Space to repair a failed system.",
      "Earn credits at the main terminal by answering questions, and pay B.F. 9000 to open doors.",
      "Keep the ship out of the event horizon until the hyperdrive is ready."
    ]
  }
];
