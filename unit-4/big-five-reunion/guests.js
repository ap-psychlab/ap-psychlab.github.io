/* Big Five Reunion: guest data. window.APPSYCH_REUNION_GUESTS
 *
 * answers: 1 = very low, 2 = low, 3 = medium, 4 = high, 5 = very high.
 *   Trait keys: o = Openness to Experience, c = Conscientiousness, e = Extraversion,
 *   a = Agreeableness, s = Emotional Stability.
 * then / now: the yearbook superlative and the "Now" paragraph, as sentences:
 *   { clue: [trait keys] or null, text }. The clue sentences light up after Check. ?dev lists every description on the page
 *   with its clues.
 * spot / activity: where the guest is in the room and what they're doing.
 * look: drawn by the character builder in characters.js. Color names refer to
 *   the art palette in characters.css (--a-<name>). "skin" uses the guest's skin color.
 *   build: h scales leg length, w scales body width.
 *   top.style: vest, hawaiian, scrubs, overalls, sweatervest, track, workshirt,
 *     blazer, coat, leather, buttonshirt, qzip (quarter-zip sweater over a shirt
 *     and tie; under = shirt color, tie = tie color).
 *   face.glasses: true (thin) or "thick"; face.beard: stubble, trim, full or circle
 *     (a trimmed beard joined to the mustache); face.mustache: true adds a mustache.
 *   face.blush: false leaves off the rosy cheeks.
 *   top.sleeve: upper-arm color; top.fore: forearm color (skin = short or rolled
 *     sleeves, which also adds a cuff); top.stripe: a stripe down the sleeves.
 *   hold: a prop in the guest's left (L) or right (R) hand, as the viewer sees them.
 */
window.APPSYCH_REUNION_GUESTS = [
  {
    id: "marcus", name: "Marcus B.", job: "startup founder",
    answers: { o: 4, c: 4, e: 5, a: 2, s: 4 },
    then: "Most Likely to Sell You Your Own Shoes",
    now: [
      { clue: ["e"], text: "Marcus has been talking by the snack table for 40 minutes, and six people who came over for punch are still standing there." },
      { clue: ["e"], text: "He introduced himself to every table before the food came out, then started over with everyone's dates." },
      { clue: ["o"], text: "His new company makes smart shoes, after drones and meal kits, because he likes jumping into fields he knows nothing about." },
      { clue: ["c"], text: "He's at his desk by six every weekday and hasn't missed a deadline in ten years." },
      { clue: ["a"], text: "When an old friend says the shoes sound expensive, he tells her she isn't thinking big enough and turns to someone else." },
      { clue: ["a"], text: "He also takes full credit for a class project that two other people here remember building." },
      { clue: ["s"], text: "Last month his biggest investor backed out, and he shrugged, finished his sandwich and called the next name on his list." }
    ],
    spot: "snacks", activity: "pitch",
    look: {
      build: { h: 1.08, w: 0.9 },
      skin: "skin-5",
      hair: { style: "fade", color: "hair-black" },
      face: { brows: "cocky", mouth: "smirk" },
      top: { style: "vest", main: "navy", sleeve: "sky" },
      bottom: { pants: "khaki", shoe: "sneaker", shoeColor: "white", sole: "silver" },
      extras: ["earbud"],
      hold: { R: "phone" }
    }
  },
  {
    id: "benny", name: "Benny D.", job: "wedding DJ",
    answers: { o: 3, c: 2, e: 5, a: 4, s: 2 },
    then: "Most Likely to Turn a Fire Drill into a Dance Party",
    now: [
      { clue: ["a"], text: "Benny is DJing tonight for free, because he couldn't stand the thought of his old friends dancing to somebody's phone." },
      { clue: ["e"], text: "He shouts hello from the stage to everyone who walks by, and he says a quiet weekend alone wears him out." },
      { clue: ["c"], text: "He showed up an hour late with the wrong cables, and his van is full of lost chargers and unopened mail." },
      { clue: ["o"], text: "He'll try a song he's never heard if someone asks for it, but his own set list hasn't changed much in 15 years." },
      { clue: ["a"], text: "When he spotted a classmate standing by herself, he dedicated the next song to her." },
      { clue: ["s"], text: "When the dance floor emptied for two minutes, he was sure everyone hated him, and one good song later he was on top of the world again." }
    ],
    spot: "dj", activity: "dj",
    look: {
      build: { h: 0.95, w: 0.98 },
      skin: "skin-1",
      hair: { style: "tall", color: "hair-auburn" },
      face: { brows: "soft", mouth: "grin" },
      top: { style: "hawaiian", main: "url(#rb-floral)", sleeve: "url(#rb-floral)", fore: "skin" },
      bottom: { pants: "charcoal", shoe: "sneaker", shoeColor: "red", sole: "white" },
      extras: ["headphones"]
    }
  },
  {
    id: "hannah", name: "Hannah K.", job: "ER nurse",
    answers: { o: 3, c: 5, e: 2, a: 3, s: 5 },
    then: "Most Likely to Survive a Zombie Attack",
    now: [
      { clue: null, text: "Hannah came straight from a 12-hour shift in the emergency room, and now she's sipping coffee at the round table." },
      { clue: ["s"], text: "Three ambulances pulled up at once this afternoon, and she describes it the way most people describe a trip to the store." },
      { clue: ["s"], text: "When a balloon popped behind her, two people dropped their forks, and she took another sip." },
      { clue: ["c"], text: "Every pen and key on her has its own pocket, and she has never gone home with a chart unfinished." },
      { clue: ["e"], text: "She has let other people do most of the talking tonight, and she plans to slip out by nine." },
      { clue: ["a"], text: "She'll cover a coworker's shift without being asked, but she'll also tell you flat out that your idea is a bad one." },
      { clue: ["o"], text: "She likes trying a new recipe now and then, but every vacation is the same cabin on the same lake." }
    ],
    spot: "table", activity: "sip",
    look: {
      build: { h: 1, w: 0.8 },
      skin: "skin-2",
      hair: { style: "messybun", color: "hair-lightbrown" },
      face: { brows: "soft", mouth: "small" },
      top: { style: "scrubs", main: "scrub", sleeve: "scrub", fore: "skin" },
      bottom: { pants: "scrub", shoe: "clog", shoeColor: "plum" },
      extras: ["lanyard"],
      hold: { R: "cup" }
    }
  },
  {
    id: "june", name: "June C.", job: "muralist",
    answers: { o: 5, c: 1, e: 3, a: 4, s: 3 },
    then: "Most Likely to Paint the Principal's Car",
    now: [
      { clue: null, text: "June is swaying on the dance floor with her arms in the air and fresh paint on her overalls." },
      { clue: ["o"], text: "Last year she tried to paint the smell of rain down the side of a whole building, and next she wants to make a mural for bats." },
      { clue: ["o"], text: "She'll read about anything she trips over: mushrooms, shipwrecks, the history of the color blue." },
      { clue: ["c"], text: "She lost her ticket to the reunion, borrowed a friend's, and lost that one too." },
      { clue: ["c"], text: "Three clients are still waiting for walls she promised to finish last spring." },
      { clue: ["e"], text: "She can chat with strangers for an hour, but then she needs to wander off by herself for just as long." },
      { clue: ["a"], text: "She gave her jacket to someone who looked cold and hasn't asked for it back." },
      { clue: ["s"], text: "A rude comment can sting for an afternoon, but by dinner she has usually let it go." }
    ],
    spot: "dance", activity: "free-dance",
    look: {
      build: { h: 0.97, w: 0.86 },
      skin: "skin-3",
      hair: { style: "bunpencil", color: "hair-dkbrown" },
      face: { brows: "soft", mouth: "smile" },
      top: { style: "overalls", main: "url(#rb-stripes)", sleeve: "mustard", fore: "skin" },
      bottom: { pants: "denim", shoe: "sneaker", shoeColor: "teal", sole: "white" },
      extras: ["hoops"]
    }
  },
  {
    id: "theo", name: "Theo L.", job: "accountant",
    answers: { o: 2, c: 4, e: 2, a: 4, s: 1 },
    then: "Most Likely to Remember Your Birthday",
    now: [
      { clue: ["c", "s"], text: "Theo arrived 40 minutes early “in case of traffic” and has double-checked the spelling on his name tag twice." },
      { clue: ["o", "c"], text: "He runs a small accounting firm and still uses the same brand of planner he used in high school." },
      { clue: ["e", "a"], text: "He spent the first hour helping the caterers set up instead of mingling, and he's been quietly asking old friends about their kids." },
      { clue: ["o"], text: "He orders from the same three restaurants, and he'd rather not hear about a fourth." },
      { clue: ["s"], text: "Right now he's at the round table, checking his watch; he has mentioned three times that he's worried the babysitter can't handle bedtime." },
      { clue: ["e"], text: "When someone suggests karaoke, he says he'll “definitely watch.”" }
    ],
    spot: "table", activity: "watch",
    look: {
      build: { h: 1.02, w: 0.76 },
      skin: "skin-1",
      hair: { style: "sidepart", color: "hair-blond" },
      face: { brows: "worried", mouth: "small" },
      top: { style: "sweatervest", main: "url(#rb-argyle)", sleeve: "white" },
      bottom: { pants: "gray", shoe: "loafer", shoeColor: "brown" },
      extras: ["watch"]
    }
  },
  {
    id: "teacher", name: "Alex P.", job: "psychology teacher",
    answers: { o: 5, c: 4, e: 1, a: 4, s: 2 },
    then: "Most Likely to Ask ‘But Why?’",
    now: [
      { clue: null, text: "Alex is at the round table, watching the party more than joining it." },
      { clue: ["e"], text: "He hasn't started a conversation all night, and his idea of a great weekend is staying home with a good book or his guitar." },
      { clue: ["o"], text: "He goes down rabbit holes on new topics, especially in philosophy, and every answer he finds leaves him with three more questions." },
      { clue: ["c"], text: "He works from a to-do list, and his files are sorted into neatly labeled folders." },
      { clue: ["a"], text: "When a student needs more time, he moves the due date, and he often stays after school to help someone catch up." },
      { clue: ["s"], text: "On Sunday nights he lies awake going over everything that could go wrong on Monday." }
    ],
    spot: "table", activity: "people-watch",
    look: {
      build: { h: 1.03, w: 0.74 },
      skin: "skin-2b",
      hair: { style: "curly", color: "hair-espresso" },
      face: { brows: "soft", mouth: "small", glasses: "thick", beard: "circle", blush: false },
      top: { style: "qzip", main: "cobalt", sleeve: "cobalt", under: "oxford", tie: "mustard" },
      bottom: { pants: "charcoal", shoe: "loafer", shoeColor: "brown" }
    }
  },
  {
    id: "gil", name: "Gil M.", job: "mechanic",
    answers: { o: 1, c: 3, e: 1, a: 1, s: 3 },
    then: "Most Likely to Say No",
    now: [
      { clue: ["e"], text: "Gil is leaning against the bleachers with his arms crossed, about as far from the dance floor as the gym allows." },
      { clue: ["e"], text: "He only came because his sister bought the ticket, and he has said 11 words so far." },
      { clue: ["o"], text: "He has packed the same sandwich for lunch since high school, and he drives 20 minutes out of his way to avoid a street they redesigned." },
      { clue: ["a"], text: "He told Benny the speakers were junk and Kim the name tags were pointless." },
      { clue: ["a"], text: "Then he charged an old friend full price for a two-minute repair in the parking lot." },
      { clue: ["c"], text: "His work under the hood is always done right, but his billing is a shoebox of receipts he'll get to someday." },
      { clue: ["s"], text: "Some days one stuck bolt has him slamming drawers, but most days he just gets on with it." }
    ],
    spot: "wall", activity: "lean-cross",
    look: {
      build: { h: 1, w: 1.0 },
      skin: "skin-2",
      hair: { style: "cap", color: "hair-gray", hat: "forest" },
      face: { brows: "grumpy", mouth: "flat", beard: "stubble", mustache: true },
      top: { style: "workshirt", main: "steel", sleeve: "steel", patch: "GIL" },
      bottom: { pants: "jeans", shoe: "boot", shoeColor: "brown" }
    }
  },
  {
    id: "kim", name: "Kim T.", job: "reunion organizer",
    answers: { o: 3, c: 5, e: 5, a: 5, s: 4 },
    then: "Most Likely to Run the Reunion",
    now: [
      { clue: ["e"], text: "Kim has been at the check-in table since four o'clock, waving at people before they're even through the door." },
      { clue: ["e"], text: "She has talked to every person in the gym, and she'd do this every weekend if anyone let her." },
      { clue: ["c"], text: "The guest list on her clipboard has three colors of ink, a backup copy and a plan for rain, even though the party is indoors." },
      { clue: ["a"], text: "Two classmates couldn't afford tickets, so she paid for both and told them they'd won a raffle." },
      { clue: ["s"], text: "When the caterer canceled this morning, she took one deep breath and had a new one by lunch." },
      { clue: ["o"], text: "She'll try a new idea for the decorations, but the schedule and the raffle prizes are the same as at the last reunion." }
    ],
    spot: "checkin", activity: "greet",
    look: {
      build: { h: 0.9, w: 0.8 },
      skin: "skin-2",
      hair: { style: "bob", color: "hair-black" },
      face: { brows: "soft", mouth: "grin", ears: false },
      top: { style: "blazer", main: "coral", sleeve: "coral" },
      bottom: { pants: "charcoal", shoe: "loafer", shoeColor: "black" },
      extras: ["nametag"],
      hold: { L: "clipboard" }
    }
  },
  {
    id: "amara", name: "Amara O.", job: "astrophysicist",
    answers: { o: 5, c: 4, e: 1, a: 3, s: 4 },
    then: "Most Likely to Leave the Planet",
    now: [
      { clue: null, text: "Amara found the window ten minutes after she got here and hasn't left it." },
      { clue: ["e"], text: "She's looking at the moon, and she's glad nobody has come over to ask her about it." },
      { clue: ["o"], text: "She studies how galaxies crash into each other, but lately she's also learning Icelandic and turning the flicker of dying stars into music." },
      { clue: ["c"], text: "Her telescope time is booked a year ahead, and her notes from college are still labeled and in order." },
      { clue: ["s"], text: "Last spring a rocket carrying four years of her work blew up on the launch pad; she was sad for an evening and slept fine." },
      { clue: ["a"], text: "She'll spend an hour helping a student who asks good questions, but she won't soften the news when someone's theory is wrong." }
    ],
    spot: "window", activity: "stargaze",
    look: {
      build: { h: 1.08, w: 0.82 },
      skin: "skin-6",
      hair: { style: "locbun", color: "hair-black" },
      face: { brows: "soft", mouth: "small", glasses: true },
      top: { style: "coat", main: "plum", sleeve: "plum" },
      bottom: { pants: "charcoal", shoe: "boot", shoeColor: "black" },
      extras: ["scarf"]
    }
  },
  {
    id: "jax", name: "Jax H.", job: "stunt performer",
    answers: { o: 4, c: 1, e: 4, a: 2, s: 2 },
    then: "Most Likely to Be on the Evening News",
    now: [
      { clue: ["e"], text: "Jax is dancing with one arm in a sling and pointing the other at anyone who'll look." },
      { clue: ["e"], text: "He has told the story of the broken arm five times tonight, and the crowd gets bigger each time." },
      { clue: ["c"], text: "He broke it because he skipped the safety checklist, and he skipped the checklist because he'd lost it." },
      { clue: ["c"], text: "He has missed two flights this month and still owes the library a book from tenth grade." },
      { clue: ["o"], text: "He'll try any food, any country and any stunt once, and he's teaching himself sword fighting from a book in Italian." },
      { clue: ["a"], text: "When a friend beat him at arm wrestling, he told everyone the guy had cheated." },
      { clue: ["s"], text: "One bad review of his last movie had him yelling at his phone, and he still checks for new ones at 3 a.m." }
    ],
    spot: "dance", activity: "dance-wild",
    look: {
      build: { h: 1.04, w: 0.92 },
      skin: "skin-2",
      hair: { style: "spiky", color: "hair-blond" },
      face: { brows: "cocky", mouth: "smirk" },
      top: { style: "leather", main: "leather", sleeve: "leather" },
      bottom: { pants: "jeans-lt", shoe: "boot", shoeColor: "brown" },
      extras: ["sling", "bandage"]
    }
  },
  {
    id: "sam", name: "Sam A.", job: "beekeeper",
    answers: { o: 2, c: 3, e: 2, a: 5, s: 5 },
    then: "Most Likely to Befriend a Bear",
    now: [
      { clue: ["a"], text: "Sam is at the round table, nodding along while Theo talks about the babysitter, and he hasn't looked away once." },
      { clue: ["a"], text: "He brought a jar of honey for everyone at the table and one for the custodian." },
      { clue: ["s"], text: "He has been stung more than 300 times, and he still hums while he works." },
      { clue: ["s"], text: "When a storm knocked over half his hives, he made some tea, drank it, and went out to stand them back up." },
      { clue: ["e"], text: "He's happy to talk if someone sits down, but he won't go looking for company, and he can't wait for the quiet drive home." },
      { clue: ["o"], text: "He keeps bees exactly the way his grandfather did, and he doesn't see a reason to change it." },
      { clue: ["c"], text: "He checks the hives every single week, but the sticker on his truck expired in March." }
    ],
    spot: "table", activity: "nod",
    look: {
      build: { h: 1.05, w: 0.98 },
      skin: "skin-5",
      hair: { style: "straw", color: "hair-black", hat: "straw" },
      face: { brows: "soft", mouth: "smile", beard: "full" },
      top: { style: "buttonshirt", main: "olive", sleeve: "olive", fore: "skin" },
      bottom: { pants: "khaki-dk", shoe: "boot", shoeColor: "brown" },
      hold: { L: "honey" }
    }
  }
];
