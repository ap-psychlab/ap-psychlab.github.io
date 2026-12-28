/* AP Psych Lab topic structure, courses and shared filtering helpers: window.APPSYCH_TOPICS
 *
 * groups         Topic groups, the building blocks: { id, name }. Group ids are stable
 *                (used in ?groups= links, saved topics and items' groups lists); never rename one
 *                once used. Defined once; AP, DC Intro and On-Level share AP's groups, and DC
 *                Lifespan has its own (ids start with "life-"; it's taught by age period).
 * units          The unit catalog: { id, name, groups: [group ids, in display order] }. A unit with
 *                the same topics has the same id and name in every course; a different set of
 *                groups is a different unit (a new id). Unit ids are stable (home-page #unit links).
 * courses        { id, name, offered, units: [unit ids, in the course's order] }, in menu order. A
 *                unit's letter (A, B, …) is its position in its course. Ids and menu names:
 *                "ap" AP, "dc-intro" DC Intro (dual credit Introduction to Psychology), "dc-life"
 *                DC Lifespan (dual credit Lifespan Development), "reg" On-Level. Menu names stay
 *                short so the site bar fits at 320px. defaultCourse is "ap".
 *                offered: true puts the course in the site bar's course menu. It's a flag here because pages that don't load
 *                the terms bank build the menu too.
 * cedUnits       The CED's units and topics. Unit 0 (Science Practices) uses our own codes
 *                0.1–0.7 because the CED has no Unit 0. Only AP uses the CED view.
 *
 * Group rule: an item (term, question, interactive) is in a group only if its groups list names it.
 *   An entry written "course:group" applies only in that course, and a course's prefixed entries
 *   replace the item's plain entries there; plain entries apply in every course that has none.
 *   A question with no prefixed entry for a course follows its term's prefixed entries there,
 *   then its own plain ones. groupsOf(item, course) gives the list; inGroups / filterByGroups
 *   filter by it; unitsOf places an item in a course's units.
 * CED rule (the CED view, ?ced= links and the ⓘ CED topic only): an item falls under a CED topic
 *   if any of its ced codes equals the topic's code or starts with it followed by "."
 *   (matchesCodes). ced is the CED reference and needn't agree with groups.
 *
 * Course rules (helpers below; every course argument falls back to AP when missing or unknown):
 *   term         in a course if its courses list has the course id.
 *   question     its own courses list if it has one; otherwise in a course if its term and its
 *                correct answer's term (choiceRefs[answer], when not null) are both in the course.
 *   interactive  its courses list (required; review activities list every course). Its groups
 *                only choose the unit cards (unitsOf): one in a course but in none of its units
 *                gets no card there.
 *   Unit Exam Terms: a term's unitTest lists "ap" (every group the term is in) or "ap:group-id"
 *   (only where it falls in that group). A question is a unit exam question if its term and its
 *   answer's term are both Unit Exam Terms for the course (for group-limited entries, the
 *   question's own groups for the course must include that group, and it must be one of the
 *   chosen topics when topics are chosen).
 * Term and question lookups go through terms() / questions() / getTerm(), which skip retired
 * items (status "omitted") and return draft and active items alike, so games never read the
 * banks directly. The term helpers read
 * window.APPSYCH_TERMS (and questions() reads window.APPSYCH_QUESTIONS) when first called,
 * so load those banks before calling them. termVisuals(termId) gives a term's figures and images
 * (window.APPSYCH_TERM_VISUALS, data/term-visuals.js): active ones only, and drafts too with ?dev.
 */
window.APPSYCH_TOPICS = (function () {
  var groups = [
    // Perspectives & Research Methods
    { id: "perspectives", name: "Perspectives in Psychology" },
    { id: "research-methods", name: "Research Methods" },
    { id: "experimental-design", name: "Experimental Design" },
    { id: "research-bias", name: "Biases in Research" },
    { id: "statistics", name: "Statistics" },
    { id: "sampling", name: "Sampling Methods" },
    { id: "ethics", name: "Research Ethics" },
    // Neuroscience
    { id: "heredity", name: "Heredity & Environment" },
    { id: "neurons", name: "Nervous System & Neurons" },
    { id: "neurotransmitters", name: "Neurotransmitters & Hormones" },
    { id: "drugs", name: "Psychoactive Drugs" },
    { id: "brain-structures", name: "Brain Structures" },
    { id: "brain-research", name: "Hemispheres & Brain Research" },
    { id: "sleep", name: "Sleep & Dreams" },
    // Sensation & Perception
    { id: "sensation", name: "Sensation Basics" },
    { id: "vision", name: "Vision" },
    { id: "hearing", name: "Hearing" },
    { id: "other-senses", name: "Skin, Chemical & Body Senses" },
    { id: "perception", name: "Perception & Attention" },
    { id: "depth-perception", name: "Depth Perception & Constancy" },
    // Cognition
    { id: "thinking", name: "Thinking & Problem Solving" },
    { id: "memory", name: "Memory" },
    { id: "intelligence", name: "Intelligence & Testing" },
    // Learning
    { id: "classical-conditioning", name: "Classical Conditioning" },
    { id: "operant-conditioning", name: "Operant Conditioning" },
    { id: "social-cognitive-learning", name: "Observational & Cognitive Learning" },
    // Development
    { id: "development-themes", name: "Themes of Development" },
    { id: "physical-development", name: "Physical Development" },
    { id: "cognitive-development", name: "Cognitive Development" },
    { id: "language", name: "Language Development" },
    { id: "attachment", name: "Attachment & Parenting" },
    { id: "identity", name: "Psychosocial Stages & Identity" },
    { id: "social-contexts", name: "Social Contexts of Development" },
    // Social Psychology
    { id: "attribution", name: "Attribution & Person Perception" },
    { id: "attitudes", name: "Attitudes & Prejudice" },
    { id: "social-influence", name: "Conformity, Obedience & Persuasion" },
    { id: "groups", name: "Group Behavior & Helping" },
    // Personality
    { id: "personality-psychodynamic", name: "Psychodynamic & Humanistic Personality" },
    { id: "personality-trait", name: "Trait & Social-Cognitive Personality" },
    // Positive Psychology (MES)
    { id: "motivation", name: "Motivation" },
    { id: "emotion", name: "Emotion" },
    { id: "stress", name: "Stress & Coping" },
    { id: "positive-psychology", name: "Positive Psychology" },
    // Clinical Psychology
    { id: "defining-disorders", name: "Explaining & Classifying Disorders" },
    { id: "schizophrenia", name: "Schizophrenia & Neurodevelopmental" },
    { id: "mood-disorders", name: "Depressive & Bipolar Disorders" },
    { id: "anxiety", name: "Anxiety & OCD" },
    { id: "dissociative-trauma-eating", name: "Dissociative, Trauma & Eating Disorders" },
    { id: "personality-disorders", name: "Personality Disorders" },
    { id: "therapies", name: "Psychotherapies" },
    { id: "biological-treatments", name: "Biomedical Therapies" },

    // DC Lifespan only
    // Unit A: Foundations & Prenatal
    { id: "life-perspective", name: "Lifespan Perspective" },
    { id: "life-research-methods", name: "Research Methods" },
    { id: "life-heredity", name: "Heredity" },
    { id: "life-prenatal", name: "Prenatal Development" },
    { id: "life-birth", name: "Birth" },
    // Unit B: Infancy & Toddlerhood
    { id: "life-stage-theories", name: "Stage Theories of Development" },
    { id: "life-infancy-physical", name: "Infancy & Toddlerhood: Physical" },
    { id: "life-infancy-cognitive", name: "Infancy & Toddlerhood: Cognitive" },
    { id: "life-infancy-psychosocial", name: "Infancy & Toddlerhood: Psychosocial" },
    // Unit C: Childhood
    { id: "life-early-childhood-cognitive", name: "Early Childhood: Cognitive" },
    { id: "life-early-childhood-psychosocial", name: "Early Childhood: Psychosocial" },
    { id: "life-middle-childhood-cognitive", name: "Middle & Late Childhood: Cognitive" },
    { id: "life-middle-childhood-psychosocial", name: "Middle & Late Childhood: Psychosocial" },
    // Unit D: Adolescence & Emerging Adulthood
    { id: "life-adolescence-physical", name: "Adolescence: Physical" },
    { id: "life-adolescence-cognitive", name: "Adolescence: Cognitive" },
    { id: "life-adolescence-psychosocial", name: "Adolescence: Psychosocial" },
    { id: "life-emerging-adulthood-overview-cognitive", name: "Emerging & Established Adulthood: Overview & Cognitive" },
    { id: "life-emerging-adulthood-physical", name: "Emerging & Established Adulthood: Physical" },
    { id: "life-emerging-adulthood-psychosocial", name: "Emerging & Established Adulthood: Psychosocial" },
    // Unit E: Adulthood, Aging & Death
    { id: "life-middle-adulthood-physical", name: "Middle Adulthood: Physical" },
    { id: "life-middle-adulthood-cognitive", name: "Middle Adulthood: Cognitive" },
    { id: "life-middle-adulthood-psychosocial", name: "Middle Adulthood: Psychosocial" },
    { id: "life-late-adulthood-demographics", name: "Late Adulthood: Demographics" },
    { id: "life-late-adulthood-physical", name: "Late Adulthood: Physical" },
    { id: "life-late-adulthood-cognitive", name: "Late Adulthood: Cognitive" },
    { id: "life-late-adulthood-psychosocial", name: "Late Adulthood: Psychosocial" },
    { id: "life-death-dying", name: "Death & Dying" }
  ];

  var DEV = ["development-themes", "physical-development", "cognitive-development", "language", "attachment", "identity", "social-contexts"];
  var SOCIAL = ["attribution", "attitudes", "social-influence", "groups"];
  var PERSONALITY = ["personality-psychodynamic", "personality-trait"];
  var LEARNING = ["classical-conditioning", "operant-conditioning", "social-cognitive-learning"];
  var CLINICAL = ["defining-disorders", "schizophrenia", "mood-disorders", "anxiety", "dissociative-trauma-eating",
                  "personality-disorders", "therapies", "biological-treatments"];

  var units = [
    { id: "perspectives-methods", name: "Perspectives & Research Methods",
      groups: ["perspectives", "research-methods", "experimental-design", "research-bias", "statistics", "sampling", "ethics"] },
    { id: "neuroscience", name: "Neuroscience",
      groups: ["heredity", "neurons", "neurotransmitters", "drugs", "brain-structures", "brain-research", "sleep"] },
    { id: "sensation-perception", name: "Sensation & Perception",
      groups: ["sensation", "vision", "hearing", "other-senses", "perception", "depth-perception"] },
    { id: "cognition", name: "Cognition", groups: ["thinking", "memory", "intelligence"] },
    { id: "learning-cognition", name: "Learning & Cognition", groups: LEARNING.concat(["thinking", "memory"]) },
    { id: "learning", name: "Learning", groups: LEARNING },
    { id: "development", name: "Development", groups: DEV },
    { id: "intelligence-development", name: "Intelligence & Development", groups: ["intelligence"].concat(DEV) },
    // DC Intro: no Social Contexts of Development, and language comes right after intelligence
    { id: "intelligence-development-identity", name: "Intelligence & Development",
      groups: ["intelligence", "language", "development-themes", "physical-development", "cognitive-development", "attachment", "identity"] },
    { id: "social-personality", name: "Social Psychology & Personality", groups: SOCIAL.concat(PERSONALITY) },
    { id: "personality-social", name: "Personality & Social Psychology", groups: PERSONALITY.concat(SOCIAL) },
    { id: "personality", name: "Personality", groups: PERSONALITY },
    // Neuroscience without heredity
    { id: "neuroscience-brain", name: "Neuroscience",
      groups: ["neurons", "neurotransmitters", "drugs", "brain-structures", "brain-research", "sleep"] },
    // DC Intro: heredity is in its Unit E, and there is no Psychoactive Drugs, Biases in Research or Sampling Methods
    { id: "neuroscience-brain-sleep", name: "Neuroscience",
      groups: ["neurons", "neurotransmitters", "brain-structures", "brain-research", "sleep"] },
    { id: "perspectives-methods-ethics", name: "Perspectives & Research Methods",
      groups: ["perspectives", "research-methods", "experimental-design", "statistics", "ethics"] },
    // DC Intro: personality (with heredity), social and clinical psychology in one unit
    { id: "personality-social-clinical", name: "Personality, Social & Clinical Psychology",
      groups: ["personality-trait", "heredity", "personality-psychodynamic"].concat(SOCIAL, CLINICAL) },
    { id: "social", name: "Social Psychology", groups: SOCIAL },
    { id: "mes", name: "Positive Psychology (MES)", groups: ["motivation", "emotion", "stress", "positive-psychology"] },
    { id: "clinical", name: "Clinical Psychology", groups: CLINICAL },
    // DC Lifespan
    { id: "life-foundations", name: "Foundations & Prenatal",
      groups: ["life-perspective", "life-research-methods", "life-heredity", "life-prenatal", "life-birth"] },
    { id: "life-infancy", name: "Infancy & Toddlerhood",
      groups: ["life-stage-theories", "life-infancy-physical", "life-infancy-cognitive", "life-infancy-psychosocial"] },
    { id: "life-early-middle-childhood", name: "Childhood",
      groups: ["life-early-childhood-cognitive", "life-early-childhood-psychosocial",
               "life-middle-childhood-cognitive", "life-middle-childhood-psychosocial"] },
    { id: "life-adolescence-emerging", name: "Adolescence & Emerging Adulthood",
      groups: ["life-adolescence-physical", "life-adolescence-cognitive", "life-adolescence-psychosocial",
               "life-emerging-adulthood-overview-cognitive", "life-emerging-adulthood-physical",
               "life-emerging-adulthood-psychosocial"] },
    { id: "life-adulthood-aging", name: "Adulthood, Aging & Death",
      groups: ["life-middle-adulthood-physical", "life-middle-adulthood-cognitive", "life-middle-adulthood-psychosocial",
               "life-late-adulthood-demographics", "life-late-adulthood-physical", "life-late-adulthood-cognitive",
               "life-late-adulthood-psychosocial", "life-death-dying"] }
  ];

  var courses = [
    { id: "ap", name: "AP", offered: true, units: ["perspectives-methods", "neuroscience", "sensation-perception", "cognition",
      "learning", "development", "social-personality", "mes", "clinical"] },
    { id: "dc-intro", name: "DC Intro", offered: false, units: ["perspectives-methods-ethics", "neuroscience-brain-sleep", "learning-cognition",
      "intelligence-development-identity", "personality-social-clinical"] },
    { id: "dc-life", name: "DC Lifespan", offered: false, units: ["life-foundations", "life-infancy",
      "life-early-middle-childhood", "life-adolescence-emerging", "life-adulthood-aging"] },
    { id: "reg", name: "On-Level", offered: false, units: ["personality", "perspectives-methods", "development", "neuroscience",
      "sensation-perception", "cognition", "learning", "social", "clinical", "mes"] }
  ];
  var defaultCourse = "ap";

  var cedUnits = [
    { number: 0, name: "Science Practices", topics: [
      { code: "0.1", name: "Perspectives in Psychology" },
      { code: "0.2", name: "Research Methods" },
      { code: "0.3", name: "Experimental Design" },
      { code: "0.4", name: "Biases in Research" },
      { code: "0.5", name: "Data Analysis & Statistics" },
      { code: "0.6", name: "Sampling Methods" },
      { code: "0.7", name: "Ethical Considerations" }
    ] },
    { number: 1, name: "Biological Bases of Behavior", topics: [
      { code: "1.1", name: "Interaction of Heredity and Environment" },
      { code: "1.2", name: "Overview of the Nervous System" },
      { code: "1.3", name: "The Neuron and Neural Firing" },
      { code: "1.4", name: "The Brain" },
      { code: "1.5", name: "Sleep" },
      { code: "1.6", name: "Sensation" }
    ] },
    { number: 2, name: "Cognition", topics: [
      { code: "2.1", name: "Perception" },
      { code: "2.2", name: "Thinking, Problem-Solving, Judgments, and Decision-Making" },
      { code: "2.3", name: "Introduction to Memory" },
      { code: "2.4", name: "Encoding Memories" },
      { code: "2.5", name: "Storing Memories" },
      { code: "2.6", name: "Retrieving Memories" },
      { code: "2.7", name: "Forgetting and Other Memory Challenges" },
      { code: "2.8", name: "Intelligence and Achievement" }
    ] },
    { number: 3, name: "Development and Learning", topics: [
      { code: "3.1", name: "Themes and Methods in Developmental Psychology" },
      { code: "3.2", name: "Physical Development Across the Lifespan" },
      { code: "3.3", name: "Gender and Sexual Orientation" },
      { code: "3.4", name: "Cognitive Development Across the Lifespan" },
      { code: "3.5", name: "Communication and Language Development" },
      { code: "3.6", name: "Social-Emotional Development Across the Lifespan" },
      { code: "3.7", name: "Classical Conditioning" },
      { code: "3.8", name: "Operant Conditioning" },
      { code: "3.9", name: "Social, Cognitive, and Neurological Factors in Learning" }
    ] },
    { number: 4, name: "Social Psychology and Personality", topics: [
      { code: "4.1", name: "Attribution Theory and Person Perception" },
      { code: "4.2", name: "Attitude Formation and Attitude Change" },
      { code: "4.3", name: "Psychology of Social Situations" },
      { code: "4.4", name: "Psychodynamic and Humanistic Theories of Personality" },
      { code: "4.5", name: "Social-Cognitive and Trait Theories of Personality" },
      { code: "4.6", name: "Motivation" },
      { code: "4.7", name: "Emotion" }
    ] },
    { number: 5, name: "Mental and Physical Health", topics: [
      { code: "5.1", name: "Introduction to Health Psychology" },
      { code: "5.2", name: "Positive Psychology" },
      { code: "5.3", name: "Explaining and Classifying Psychological Disorders" },
      { code: "5.4", name: "Selection of Categories of Psychological Disorders" },
      { code: "5.5", name: "Treatment of Psychological Disorders" }
    ] }
  ];

  /* ---------- Lookups ---------- */
  function index(list) {
    var out = {};
    list.forEach(function (x) { out[x.id] = x; });
    return out;
  }
  var groupById = index(groups), unitById = index(units), courseById = index(courses);

  function getGroup(id) { return groupById[id] || null; }
  function getUnit(id) { return unitById[id] || null; }
  function getCourse(id) { return courseById[id] || null; }
  // The course object for an id, or AP when the id is missing or unknown.
  function course(id) { return courseById[id] || courseById[defaultCourse]; }
  function allGroups() { return groups.slice(); }
  // The courses in the course menu (offered: true), in menu order; with all, every course.
  function offeredCourses(all) {
    return courses.filter(function (c) { return all || c.offered; });
  }

  function letter(i) { return String.fromCharCode(65 + i); }

  // A course's units in order: [{ id, letter, name, groups: [{ id, name }] }]
  function unitsFor(courseId) {
    return course(courseId).units.map(function (uid, i) {
      var u = unitById[uid];
      return { id: u.id, letter: letter(i), name: u.name, groups: u.groups.map(getGroup) };
    });
  }
  // One unit of a course (with its letter), or null if the course doesn't have it.
  function unitIn(courseId, unitId) {
    var list = unitsFor(courseId);
    for (var i = 0; i < list.length; i++) if (list[i].id === unitId) return list[i];
    return null;
  }
  // Ids of every group in the course's units (no repeats).
  function groupIdsFor(courseId) {
    var seen = {}, out = [];
    course(courseId).units.forEach(function (uid) {
      unitById[uid].groups.forEach(function (g) { if (!seen[g]) { seen[g] = true; out.push(g); } });
    });
    return out;
  }
  function courseHasGroup(courseId, groupId) { return groupIdsFor(courseId).indexOf(groupId) >= 0; }

  /* ---------- Groups ---------- */
  // The term a question is about (any status), or null.
  function termOfQuestion(item) {
    return Array.isArray(item.choiceRefs) && item.term ? termMap()[item.term] || null : null;
  }
  // An item's groups list split for one course: { own: [prefixed entries' groups], plain: [...] }
  function split(item, c) {
    var own = [], plain = [];
    (item.groups || []).forEach(function (e) {
      var parts = String(e).split(":");
      if (parts.length === 1) plain.push(parts[0]);
      else if (parts[0] === c) own.push(parts[1]);
    });
    return { own: own, plain: plain };
  }
  // Ids of the groups an item (term, question, interactive) is in for a course, in list order:
  // its "course:group" entries if it has any for the course; for a question with none, its
  // term's entries for the course; else its plain entries (Group rule, above).
  function groupsOf(item, courseId) {
    var c = course(courseId).id, mine = split(item, c), out = mine.plain;
    if (mine.own.length) out = mine.own;
    else {
      var t = termOfQuestion(item), theirs = t ? split(t, c) : null;
      if (theirs && theirs.own.length) out = theirs.own;
    }
    return out.filter(function (g, i) { return out.indexOf(g) === i; });
  }
  // True if the item is in at least one of the given groups in the course.
  function inGroups(item, groupIds, courseId) {
    return groupsOf(item, courseId).some(function (g) { return groupIds.indexOf(g) >= 0; });
  }
  // Items in at least one of the given group ids in the course (unknown ids are ignored).
  function filterByGroups(items, groupIds, courseId) {
    return items.filter(function (item) { return inGroups(item, groupIds, courseId); });
  }

  // The course's units an item is in (same shape as unitsFor).
  function unitsOf(item, courseId) {
    var mine = groupsOf(item, courseId);
    return unitsFor(courseId).filter(function (u) {
      return u.groups.some(function (g) { return mine.indexOf(g.id) >= 0; });
    });
  }

  /* ---------- CED topics ---------- */
  function codeMatches(code, target) {
    return code === target || code.indexOf(target + ".") === 0;
  }

  // True if any of the item's ced codes falls under any of the given CED codes (CED view only).
  function matchesCodes(item, codes) {
    var ced = item.ced || [];
    for (var i = 0; i < ced.length; i++) {
      for (var j = 0; j < codes.length; j++) {
        if (codeMatches(ced[i], codes[j])) return true;
      }
    }
    return false;
  }

  // Group ids from the page URL, e.g. ?groups=memory,thinking -> ["memory", "thinking"].
  function groupsFromUrl() {
    var m = /[?&]groups=([^&#]*)/.exec(window.location.search);
    if (!m) return [];
    return decodeURIComponent(m[1]).split(",").map(function (s) { return s.trim(); })
      .filter(function (id) { return getGroup(id); });
  }

  /* ---------- Terms and questions ---------- */
  // In use: status "draft" or "active" (both are shown); only "omitted" (retired) is skipped.
  function inUse(x) { return x.status !== "omitted"; }

  var termIndex = null, confusedIndex = null;
  function termMap() {
    if (!termIndex) termIndex = index(window.APPSYCH_TERMS || []);
    return termIndex;
  }
  function getTerm(id) {
    var t = termMap()[id];
    return t && inUse(t) ? t : null;
  }
  function termInCourse(term, courseId) {
    return !!term && inUse(term) && (term.courses || []).indexOf(course(courseId).id) >= 0;
  }
  // Terms in use (draft and active), in bank order; with a course id, only that course's terms.
  function terms(courseId) {
    return (window.APPSYCH_TERMS || []).filter(function (t) {
      return courseId ? termInCourse(t, courseId) : inUse(t);
    });
  }
  function courseHasTerms(courseId) {
    return (window.APPSYCH_TERMS || []).some(function (t) { return termInCourse(t, courseId); });
  }

  // The term id of the question's correct answer (choiceRefs[answer]), or null.
  function answerTerm(q) {
    var r = q.choiceRefs && q.choiceRefs[q.answer];
    return r || null;
  }
  function questionInCourse(q, courseId) {
    if (!inUse(q)) return false;
    var c = course(courseId).id;
    if (q.courses) return q.courses.indexOf(c) >= 0;
    var a = answerTerm(q);
    return termInCourse(termMap()[q.term], c) && (!a || termInCourse(termMap()[a], c));
  }
  // Questions in use (draft and active, not "omitted"); with a course id, only that course's.
  function questions(courseId) {
    return (window.APPSYCH_QUESTIONS || []).filter(function (q) {
      return courseId ? questionInCourse(q, courseId) : inUse(q);
    });
  }

  // Where a term is a Unit Exam Term in a course: null (not one), "all" (every group it is in),
  // or a list of group ids (from "course:group" entries).
  function unitTestGroups(term, courseId) {
    if (!termInCourse(term, courseId)) return null;
    var c = course(courseId).id, all = false, limited = [];
    (term.unitTest || []).forEach(function (e) {
      var parts = String(e).split(":");
      if (parts[0] !== c) return;
      if (parts.length === 1) all = true;
      else limited.push(parts[1]);
    });
    if (all) return "all";
    return limited.length ? limited : null;
  }
  // With groupIds (the chosen topics), a group-limited entry counts only if its group is chosen.
  function isUnitTestTerm(term, courseId, groupIds) {
    var g = unitTestGroups(term, courseId);
    if (!g) return false;
    if (g === "all" || !groupIds) return true;
    return g.some(function (id) { return groupIds.indexOf(id) >= 0; });
  }
  // With groupIds (the chosen topics), a group-limited entry counts only through a chosen group.
  function isUnitTestQuestion(q, courseId, groupIds) {
    if (!questionInCourse(q, courseId)) return false;
    var ids = [q.term], a = answerTerm(q), mine = groupsOf(q, courseId);
    if (a && a !== q.term) ids.push(a);
    return ids.every(function (id) {
      var g = unitTestGroups(termMap()[id], courseId);
      if (!g) return false;
      if (g === "all") return true;
      return g.some(function (gid) {
        return mine.indexOf(gid) >= 0 && (!groupIds || groupIds.indexOf(gid) >= 0);
      });
    });
  }

  // Term ids students mix up with this one. Two-way: a pair is listed on one term only.
  function confusedWith(termId) {
    if (!confusedIndex) {
      confusedIndex = {};
      var link = function (a, b) {
        (confusedIndex[a] = confusedIndex[a] || []);
        if (confusedIndex[a].indexOf(b) < 0) confusedIndex[a].push(b);
      };
      (window.APPSYCH_TERMS || []).forEach(function (t) {
        (t.confusedWith || []).forEach(function (o) { link(t.id, o); link(o, t.id); });
      });
    }
    return (confusedIndex[termId] || []).filter(function (id) { return getTerm(id); });
  }

  // A term's visuals (figures and images), in bank order: active ones, and drafts too with ?dev.
  // Empty on a page that doesn't load term-visuals.js.
  var DEV = /[?&]dev(=|&|$)/.test(window.location.search);
  function termVisuals(termId) {
    return (window.APPSYCH_TERM_VISUALS || []).filter(function (v) {
      return (v.status === "active" || (DEV && v.status === "draft")) && v.terms.indexOf(termId) >= 0;
    });
  }

  /* ---------- Interactives ---------- */
  // Its courses list only (required); groups choose the unit cards (unitsOf).
  function interactiveInCourse(item, courseId) {
    return (item.courses || []).indexOf(course(courseId).id) >= 0;
  }

  return {
    groups: groups,
    units: units,
    courses: courses,
    defaultCourse: defaultCourse,
    cedUnits: cedUnits,
    // groups, units and courses
    getGroup: getGroup,
    getUnit: getUnit,
    getCourse: getCourse,
    course: course,
    allGroups: allGroups,
    offeredCourses: offeredCourses,
    unitsFor: unitsFor,
    unitIn: unitIn,
    groupIdsFor: groupIdsFor,
    courseHasGroup: courseHasGroup,
    // groups (placement)
    groupsOf: groupsOf,
    inGroups: inGroups,
    filterByGroups: filterByGroups,
    unitsOf: unitsOf,
    // CED topics
    matchesCodes: matchesCodes,
    groupsFromUrl: groupsFromUrl,
    // terms and questions
    getTerm: getTerm,
    terms: terms,
    termInCourse: termInCourse,
    courseHasTerms: courseHasTerms,
    answerTerm: answerTerm,
    questions: questions,
    questionInCourse: questionInCourse,
    unitTestGroups: unitTestGroups,
    isUnitTestTerm: isUnitTestTerm,
    isUnitTestQuestion: isUnitTestQuestion,
    confusedWith: confusedWith,
    termVisuals: termVisuals,
    // interactives
    interactiveInCourse: interactiveInCourse
  };
})();
