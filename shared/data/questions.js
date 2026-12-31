/* AP Psychology practice questions: window.APPSYCH_QUESTIONS
 * Each question is linked to a term in terms.js by `term`. Written for this site; no copied exam or textbook items.
 * difficulty: 1 (easiest) to 5 (hardest).
 * Games shuffle `choices` (keeping `answer` and `feedback` aligned) unless `shuffle` is false.
 * status: required: "draft", "active" or "omitted" (retired: kept, so its id stays reserved).
 * Games use draft and active alike and skip omitted; a draft shows a small notice
 * (shared/question-notice.js).
 * choiceRefs: the term id each choice names or illustrates (null if none), in choice order; games list
 *   these under "Terms used in this question" after the answer is shown (shared/term-help.js).
 * ced: CED codes (the CED view and ?ced= links); required on AP questions; needn't agree with groups.
 * groups: the topic groups the question is in (group ids from topics.js), right after ced; this places it
 *   (topic picker, Quiz Board's columns, Study Terms). May be fewer than its term's groups. A
 *   "course:group" entry applies only in that course; a question with none for a course follows its
 *   term's "course:group" entries there, so most questions need none (rule: topics.js's header).
 * figure (optional): data for a graph drawn by shared/figures.js; the format is described at the top of that
 *   file.
 * image (optional, never with a figure): { src, alt, caption? }, an image file in shared/images/; described at
 *   the top of shared/visuals.js, which shows either one.
 * courses (optional): the course ids ("ap", "dc-intro", "dc-life", "reg") the question is in, for exceptions only.
 *   Without it, a question is in a course when its term and its correct answer's term
 *   (choiceRefs[answer], when not null) are both in that course (APPSYCH_TOPICS.questionInCourse).
 *   It is a Study Terms question when both of those terms are Study Terms there (isUnitTestQuestion).
 * Games read questions through APPSYCH_TOPICS.questions(course).
 */
window.APPSYCH_QUESTIONS = [
  // ===== Science Practices =====
  // perspectives
  {
    id: "q-psychology-1",
    status: "active",
    term: "psychology",
    ced: ["0.1"], groups: ["perspectives"],
    difficulty: 3,
    stem: "Mateo tells his friend that psychology is just common sense, because most of its findings seem obvious once people hear them. Which of the following best explains why psychologists still test ideas that seem obvious?",
    choices: [
      "Psychology studies only observable behavior, so common sense about thoughts and feelings does not apply.",
      "Mental processes cannot be measured directly, so psychologists must rely on research about behavior instead.",
      "Ideas that seem obvious after the fact are sometimes wrong, so they must be tested systematically.",
      "Common-sense ideas come from the psychodynamic perspective, which modern psychologists no longer accept."
    ],
    answer: 2,
    choiceRefs: [null, null, "hindsight-bias", "psychodynamic-perspective"],
    hint: "Think about how an outcome feels once you already know it.",
    explanation: "Many \"obvious\" results only seem obvious after people hear them, and some common-sense beliefs turn out to be false. Psychology is a science because it tests ideas systematically rather than trusting intuition.",
    feedback: [
      "Psychology studies both behavior and mental processes, so thoughts and feelings are part of the field, not outside it.",
      "Psychologists do study mental processes scientifically, using reaction times, ratings, and brain scans; that isn't why obvious ideas need testing.",
      "Correct: findings feel obvious once known, but some common-sense beliefs turn out to be false, so psychology tests them scientifically.",
      "Common sense isn't tied to any one perspective, and some psychologists still use psychodynamic ideas. This also doesn't explain why obvious ideas need testing."
    ]
  },
  {
    id: "q-psychodynamic-perspective-1",
    status: "draft",
    term: "psychodynamic-perspective",
    ced: ["0.1", "5.3.B.3"], groups: ["perspectives", "defining-disorders"],
    difficulty: 1,
    stem: "Dr. Haddad believes that Leo's intense fear of being abandoned by his friends comes from conflicts with his parents in early childhood that Leo is not consciously aware of. Dr. Haddad's explanation best reflects which perspective?",
    choices: ["Psychodynamic", "Humanistic", "Cognitive", "Behavioral"],
    answer: 0,
    choiceRefs: ["psychodynamic-perspective", "humanistic-perspective", "cognitive-perspective", "behavioral-perspective"],
    hint: "Notice that Leo is not aware of what is driving his fear.",
    explanation: "Dr. Haddad points to unconscious conflicts rooted in early childhood, which is how the psychodynamic perspective explains behavior.",
    feedback: [
      "Correct: tracing a fear to unconscious conflicts from early childhood is the core of the psychodynamic perspective.",
      "The humanistic perspective focuses on personal growth and unmet potential, not hidden childhood conflicts.",
      "The cognitive perspective would focus on Leo's current conscious thoughts, such as how he interprets his friends' actions.",
      "The behavioral perspective would look for learned associations or consequences, not unconscious conflicts."
    ]
  },
  {
    id: "q-behavioral-perspective-1",
    status: "draft",
    term: "behavioral-perspective",
    ced: ["0.1", "3.7.A.1"], groups: ["perspectives", "classical-conditioning"],
    difficulty: 2,
    stem: "Dr. Brennan uses the behavioral perspective to study why 4-year-old Sofia throws tantrums at the grocery store. Which of the following is Dr. Brennan most likely to investigate?",
    choices: [
      "Sofia's beliefs about what is fair when she is told no",
      "Differences in Sofia's brain activity during tantrums",
      "Sofia's unconscious feelings of anger toward her parents",
      "What usually happens right after Sofia's tantrums begin"
    ],
    answer: 3,
    choiceRefs: ["cognitive-perspective", "biological-perspective", "psychodynamic-perspective", "behavioral-perspective"],
    hint: "Behaviorists focus on what can be observed in the environment.",
    explanation: "The behavioral perspective explains behavior through learning from the environment. Dr. Brennan would look at the observable consequences that follow tantrums, such as a parent giving in.",
    feedback: [
      "Beliefs about fairness are mental processes studied by the cognitive perspective; behaviorists focus on observable behavior and its consequences.",
      "Brain activity is the focus of the biological perspective, not the behavioral perspective.",
      "Unconscious feelings are the focus of the psychodynamic perspective; behaviorists avoid explanations based on unobservable inner states.",
      "Correct: behaviorists look at observable consequences, such as getting candy after a tantrum, that strengthen the behavior."
    ]
  },
  {
    id: "q-humanistic-perspective-1",
    status: "draft",
    term: "humanistic-perspective",
    ced: ["0.1", "4.4.B.1"], groups: ["perspectives", "personality-psychodynamic"],
    difficulty: 2,
    stem: "Ms. Alvarez, a school counselor, tells Kofi, who is failing two classes, that she values him no matter what grades he earns and that she believes he can grow into the person he wants to become. Ms. Alvarez's approach best reflects which perspective?",
    choices: ["Cognitive", "Humanistic", "Psychodynamic", "Sociocultural"],
    answer: 1,
    choiceRefs: ["cognitive-perspective", "humanistic-perspective", "psychodynamic-perspective", "sociocultural-perspective"],
    hint: "Focus on her acceptance of Kofi and her belief in his potential.",
    explanation: "Ms. Alvarez offers acceptance that doesn't depend on Kofi's grades and emphasizes his capacity for growth, both hallmarks of the humanistic perspective.",
    feedback: [
      "A cognitive approach would target Kofi's thinking patterns, such as challenging a belief that he is bad at school.",
      "Correct: accepting Kofi regardless of his grades and trusting his drive to grow are central to the humanistic perspective.",
      "A psychodynamic approach would explore unconscious conflicts from Kofi's childhood, which Ms. Alvarez doesn't mention.",
      "A sociocultural approach would focus on how friends, family, or culture shape Kofi's behavior."
    ]
  },
  {
    id: "q-biological-perspective-1",
    status: "draft",
    term: "biological-perspective",
    ced: ["0.1"], groups: ["perspectives"],
    difficulty: 1,
    stem: "After a car accident damaged part of his frontal lobe, Marcus began making impulsive decisions he never would have made before. His doctor explains the change as a result of the injury to his brain tissue. The doctor's explanation reflects which perspective?",
    choices: ["Cognitive", "Biological", "Evolutionary", "Psychodynamic"],
    answer: 1,
    choiceRefs: ["cognitive-perspective", "biological-perspective", "evolutionary-perspective", "psychodynamic-perspective"],
    hint: "What kind of cause does the doctor point to?",
    explanation: "The doctor attributes Marcus's impulsivity to physical damage in the brain, which is how the biological perspective explains behavior.",
    feedback: [
      "The cognitive perspective would explain the change through Marcus's thoughts or beliefs, not through damage to brain tissue.",
      "Correct: explaining a change in behavior through physical damage to the brain reflects the biological perspective.",
      "The evolutionary perspective asks how a behavior helped ancestors survive and reproduce, not how an injury changed one person.",
      "The psychodynamic perspective focuses on unconscious conflicts, not physical injuries to the brain."
    ]
  },
  {
    id: "q-cognitive-perspective-1",
    status: "draft",
    term: "cognitive-perspective",
    ced: ["0.1", "5.3.B.5"], groups: ["perspectives", "defining-disorders"],
    difficulty: 3,
    stem: "Jaylen believes that if he makes a single mistake at his piano recital, everyone in the audience will decide he is a failure. A psychologist explains that this way of interpreting situations is the main cause of Jaylen's anxiety. The psychologist's explanation best reflects which perspective?",
    choices: ["Behavioral", "Psychodynamic", "Humanistic", "Cognitive"],
    answer: 3,
    choiceRefs: ["behavioral-perspective", "psychodynamic-perspective", "humanistic-perspective", "cognitive-perspective"],
    hint: "Look at what the psychologist identifies as the cause.",
    explanation: "The psychologist says Jaylen's interpretation of situations causes his anxiety. Explaining problems through thoughts and beliefs is the cognitive perspective.",
    feedback: [
      "A behavioral explanation would focus on learned associations or consequences, such as a past recital that went badly, not on how Jaylen interprets events.",
      "A psychodynamic explanation would look for unconscious conflicts; Jaylen's belief is a conscious thought he can describe.",
      "A humanistic explanation would focus on unmet potential or conditional acceptance, not on a specific distorted belief.",
      "Correct: the psychologist traces the anxiety to Jaylen's maladaptive way of thinking, which is the cognitive perspective."
    ]
  },
  {
    id: "q-sociocultural-perspective-1",
    status: "draft",
    term: "sociocultural-perspective",
    ced: ["0.1"], groups: ["perspectives"],
    difficulty: 2,
    stem: "Which of the following explanations of teenagers' eating habits best reflects the sociocultural perspective?",
    choices: [
      "Teens eat more fast food when their friends choose it and ads target their age group.",
      "Teens crave sugary foods because sweetness signaled safe, high-energy food for early humans.",
      "Hormones that signal hunger increase during growth spurts and lead teens to eat more.",
      "Teens snack more after learning that snacking reliably relieves boredom after school."
    ],
    answer: 0,
    choiceRefs: ["sociocultural-perspective", "evolutionary-perspective", "biological-perspective", "behavioral-perspective"],
    hint: "For each explanation, ask where the cause is: inside the teen's body, in the distant past, in what the teen has learned, or around the teen.",
    explanation: "The sociocultural perspective explains behavior through other people and culture. Friends' food choices and advertising aimed at teens are both social influences.",
    feedback: [
      "Correct: friends' choices and advertising aimed at teens are social and cultural influences, the focus of the sociocultural perspective.",
      "Linking a craving to ancestors' survival reflects the evolutionary perspective, not the sociocultural perspective.",
      "Explaining eating through hunger hormones reflects the biological perspective.",
      "Learning that a behavior is followed by relief from boredom is a behavioral explanation."
    ]
  },
  {
    id: "q-evolutionary-perspective-1",
    status: "active",
    term: "evolutionary-perspective",
    ced: ["0.1", "1.1.A.2"], groups: ["perspectives", "heredity"],
    difficulty: 1,
    stem: "A psychologist using the evolutionary perspective wants to explain why fear of snakes is common around the world. Which of the following questions is the psychologist most likely to ask?",
    choices: [
      "Which brain structures become active when a person sees a snake?",
      "Did people learn to fear snakes after frightening experiences?",
      "How might fearing snakes have helped early humans survive?",
      "How do people's thoughts about snakes make their fear worse?"
    ],
    answer: 2,
    choiceRefs: ["biological-perspective", "behavioral-perspective", "evolutionary-perspective", "cognitive-perspective"],
    hint: "Think about the perspective that looks back across many generations.",
    explanation: "The evolutionary perspective explains common traits by how they helped ancestors survive and reproduce. Ancestors who avoided snakes were less likely to be bitten and more likely to pass on that tendency.",
    feedback: [
      "Asking which brain structures are involved reflects the biological perspective.",
      "Asking whether fear came from frightening experiences reflects the behavioral perspective, which focuses on learning.",
      "Correct: the evolutionary perspective asks how a trait helped ancestors survive and reproduce, so that it was passed on.",
      "Asking how thoughts increase fear reflects the cognitive perspective."
    ]
  },
  {
    id: "q-cultural-norms-1",
    status: "draft",
    term: "cultural-norm",
    ced: ["0.1", "5.3.A.1", "5.3.A.2"], groups: ["perspectives", "defining-disorders"],
    difficulty: 3,
    stem: "Before deciding whether a client's behavior is part of a psychological disorder, Dr. Mwangi asks whether the behavior is typical in the client's culture. Which of the following best explains why she does this?",
    choices: [
      "A person's culture determines which psychological disorders the person can inherit.",
      "Behaviors that are common in a culture cannot cause distress or problems in daily life.",
      "Psychologists must judge every client by the norms of the psychologist's own culture.",
      "A behavior that seems unusual in one culture may be expected and healthy in another."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "cultural-norm"],
    hint: "Deviation from social norms is one factor used to identify disorders, but whose norms?",
    explanation: "Cultural norms set expectations for behavior, so a behavior that seems strange in one culture may be normal in another. Checking the client's culture helps avoid mistaking normal behavior for a disorder.",
    feedback: [
      "Culture shapes expectations for behavior, but it doesn't determine which disorders a person can inherit.",
      "Common behaviors can still cause distress or dysfunction; Dr. Mwangi is checking for deviation from norms, not ruling out other factors.",
      "Judging clients by the psychologist's own culture could lead to misdiagnosis, which is exactly what Dr. Mwangi is trying to avoid.",
      "Correct: what counts as deviant depends on cultural norms, so behavior must be judged against the client's own culture."
    ]
  },

  // research-methods
  {
    id: "q-research-design-1",
    status: "active",
    term: "research-design",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 1,
    stem: "Dr. Mensah wants to find out whether a new reading app causes second graders to earn higher reading scores. Which research design would best allow her to reach this conclusion?",
    choices: ["Experiment", "Correlational study", "Case study", "Naturalistic observation"],
    answer: 0,
    choiceRefs: ["experiment", "correlation", "case-study", "naturalistic-observation"],
    hint: "Look closely at the word \"causes\" in her question.",
    explanation: "Dr. Mensah's question is about cause and effect. Only an experiment, which manipulates an independent variable and randomly assigns participants, can answer it.",
    feedback: [
      "Correct: only an experiment, with app use manipulated and students randomly assigned, can show cause and effect.",
      "A correlational study could show whether app use and scores are related, but it can't show that the app causes higher scores.",
      "A case study examines one child in depth and can't show what causes scores to rise for second graders in general.",
      "Watching students in class could describe reading behavior, but without manipulating app use it can't show cause and effect."
    ]
  },
  {
    id: "q-experiment-1",
    status: "draft",
    term: "experiment",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Which of the following statements best distinguishes an experiment from a correlational study?",
    choices: [
      "Only an experiment uses numbers, so its results are more precise.",
      "Only an experiment manipulates a variable, so it can test cause and effect.",
      "Only a correlational study measures two variables, so it can show which causes the other.",
      "Only a correlational study uses a sample, so its results can be generalized."
    ],
    answer: 1,
    choiceRefs: [null, "experiment", "correlation", "sample"],
    hint: "Think about what the researcher does to the variables, not just how they are measured.",
    explanation: "An experiment manipulates an independent variable and randomly assigns participants, which allows cause-and-effect conclusions. A correlational study only measures how variables relate.",
    feedback: [
      "Both methods usually collect numerical data, so using numbers isn't what separates them.",
      "Correct: manipulating an independent variable, with random assignment, is what lets an experiment test cause and effect.",
      "Correlational studies do measure two variables, but they cannot show which one causes the other.",
      "Both methods use samples drawn from a population; whether results generalize depends on how the sample was chosen."
    ]
  },
  {
    id: "q-hypothesis-1",
    status: "draft",
    term: "hypothesis",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 2,
    stem: "Dr. Brooks is planning a study on whether chewing gum during a test improves memory. Which of the following is the best hypothesis for her study?",
    choices: [
      "Chewing gum might or might not have some kind of effect on students' memory.",
      "Memory is the ability to encode, store, and retrieve information over time.",
      "Students who chew gum during a test will recall more words than those who don't.",
      "Students who regularly chew gum during tests are generally happier than students who don't."
    ],
    answer: 2,
    choiceRefs: [null, null, "hypothesis", null],
    hint: "For each statement, ask whether Dr. Brooks's study could show it to be right or wrong.",
    explanation: "A hypothesis is a testable prediction about how variables relate. This one names the variable being tested (gum chewing) and a measurable outcome (words recalled).",
    feedback: [
      "No result could contradict \"might or might not,\" so this can't be tested; a hypothesis makes a specific prediction.",
      "This is a definition of memory, not a testable prediction about how chewing gum relates to memory.",
      "Correct: it makes a specific, testable prediction about how gum chewing affects the number of words recalled.",
      "This is testable, but it predicts happiness rather than memory, so it doesn't fit Dr. Brooks's research question."
    ]
  },
  {
    id: "q-theory-1",
    status: "active",
    term: "theory",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "After reviewing dozens of experiments, Dr. Lin argues that spacing out practice helps memory because each return to the material makes the brain retrieve it again. If she is right, she says, students who take weekly quizzes will outscore students who take one review quiz on the final exam. Dr. Lin's argument about retrieval and her statement about the quizzes are best described as",
    choices: [
      "a theory and a hypothesis, respectively",
      "a hypothesis and a theory, respectively",
      "a theory and an operational definition, respectively",
      "a replication and a hypothesis, respectively"
    ],
    answer: 0,
    choiceRefs: ["theory", "hypothesis", "operational-definition", "replication"],
    hint: "Which statement is broader, and which one could be tested in a single study?",
    explanation: "A theory organizes many observations into a broad explanation and produces hypotheses. Dr. Lin's prediction about weekly quizzes is a specific, testable hypothesis drawn from her theory.",
    feedback: [
      "Correct: a broad explanation that organizes many findings is a theory, and the testable prediction drawn from it is a hypothesis.",
      "This reverses the terms: the broad explanation organizing many findings is the theory, and the specific prediction is the hypothesis.",
      "An operational definition describes exactly how a variable is measured, such as \"score on a 50-item final exam,\" not a prediction.",
      "A replication repeats an earlier study; Dr. Lin is proposing a new explanation, not repeating a study."
    ]
  },
  {
    id: "q-falsifiable-1",
    status: "draft",
    term: "falsifiable",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Students in Ms. Park's class submitted hypotheses for a research project. Which of the following hypotheses is falsifiable?",
    choices: [
      "Every person has an invisible energy that guides behavior in ways no test can detect.",
      "Some people may sometimes behave differently when they are around other people.",
      "Dreams are secret messages from a part of the mind that can never be observed.",
      "Students who sleep 8 hours will outscore students who sleep 5 hours on a math quiz."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "falsifiable"],
    hint: "Look closely at phrases such as \"no test can detect\" and \"may sometimes.\" What do they do to a claim?",
    explanation: "A falsifiable hypothesis could be shown wrong by evidence. The sleep hypothesis makes a specific prediction that quiz scores could contradict; the other statements fit any possible result.",
    feedback: [
      "Because this energy can't be detected by any test, no result could ever show the claim is wrong.",
      "\"Some people may sometimes\" fits any possible result, so no finding could contradict it.",
      "If this part of the mind can never be observed, no evidence could show the claim is false.",
      "Correct: if students who slept 5 hours scored the same or higher, the hypothesis would be shown wrong, so it is falsifiable."
    ]
  },
  {
    id: "q-operational-definitions-1",
    status: "draft",
    term: "operational-definition",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Dr. Chen is testing whether 20 minutes of exercise reduces stress in college students. Which of the following is the best operational definition of stress for her study?",
    choices: [
      "How tense, worried, or overwhelmed participants feel in their daily lives",
      "Scores on a 10-item stress questionnaire given after a timed math task",
      "The body's natural reaction to demanding or threatening events",
      "Whether participants report exercising at least three times per week"
    ],
    answer: 1,
    choiceRefs: [null, "operational-definition", null, null],
    hint: "Imagine trying to repeat the study with only that statement to go on.",
    explanation: "An operational definition states precisely how a variable is measured. A specific questionnaire score after a specific task lets other researchers replicate the study.",
    feedback: [
      "This describes stress in general terms but doesn't say how it will be measured, so another researcher couldn't replicate it exactly.",
      "Correct: it states exactly how stress will be measured, so other researchers could repeat the study.",
      "This is a general description of stress, not a statement of how the study will measure it.",
      "This describes exercise habits, which relate to the independent variable, not a measure of stress."
    ]
  },
  {
    id: "q-replication-1",
    status: "draft",
    term: "replication",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Dr. Fischer found that students who studied with background music recalled more words than students who studied in silence. Five other research teams then repeated her exact procedure with new participants, and none found a difference between the groups. Which of the following is the most appropriate conclusion?",
    choices: [
      "The original study is still the most accurate because it was published first.",
      "The later studies failed because they used different participants.",
      "The original finding is doubtful because it was not replicated.",
      "Background music improves memory only for the participants in Dr. Fischer's sample."
    ],
    answer: 2,
    choiceRefs: [null, null, "replication", "generalization"],
    hint: "Think about what it means when repeated studies don't match the original.",
    explanation: "Replication tests whether a result holds up with new participants. When five careful repetitions find no effect, the original finding is likely unreliable.",
    feedback: [
      "Being published first doesn't make a result more accurate; repeated failures to find the effect weaken confidence in it.",
      "Using new participants is the point of replication; a real effect should appear with different people.",
      "Correct: when several careful repetitions fail to find an effect, the original result may have been due to chance or a flaw.",
      "The evidence doesn't show the effect is real even for her sample, since the original result may have been due to chance."
    ]
  },
  {
    id: "q-case-study-1",
    status: "draft",
    term: "case-study",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Dr. Lindqvist wants to learn as much as possible about a 12-year-old girl with a rare condition that prevents her from feeling fear. Over two years, he interviews the girl, her family, and her teachers and gives her dozens of tests. Which of the following is the main limitation of this method?",
    choices: [
      "Findings about one person may not apply to other people.",
      "It provides too little detail about the girl's life.",
      "It requires randomly assigning the girl to a group.",
      "It can collect only numerical data, not descriptions."
    ],
    answer: 0,
    choiceRefs: ["generalization", null, "random-assignment", "quantitative-measure"],
    hint: "First identify the method, then think about how many people it studies.",
    explanation: "Studying one person in great depth is a case study. Because the girl's condition is rare, what is learned about her may not generalize to other people.",
    feedback: [
      "Correct: a case study examines one person in depth, so its findings may not generalize to others.",
      "Case studies provide a great deal of detail; that depth is their main strength, not a limitation.",
      "Random assignment is part of experiments; a case study of one person has no groups to assign.",
      "Case studies often gather rich qualitative data, such as interviews, along with test scores."
    ]
  },
  {
    id: "q-correlation-1",
    status: "draft",
    term: "correlation",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 3,
    stem: "Researchers surveyed 1,200 teens and found a strong positive correlation between hours spent on social media each day and loneliness scores. Which of the following conclusions is best supported by these results?",
    choices: [
      "Spending time on social media causes teens to feel lonely.",
      "Feeling lonely causes teens to spend more time on social media.",
      "Teens who cut back on social media will become less lonely.",
      "Teens who use more social media tend to report more loneliness."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "correlation"],
    hint: "Ask what a correlation can and cannot tell you.",
    explanation: "A positive correlation means higher social media use tends to go with higher loneliness. Because no variable was manipulated, the results can't show cause and effect in either direction.",
    feedback: [
      "A correlation can't show that social media causes loneliness; the relationship could run the other way or reflect a third variable.",
      "This might be true, but a correlation can't show causation in this direction either.",
      "This predicts the effect of changing social media use, which only an experiment could test.",
      "Correct: a positive correlation shows that the two variables tend to rise together, without showing what causes what."
    ]
  },
  {
    id: "q-naturalistic-observation-1",
    status: "draft",
    term: "naturalistic-observation",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 1,
    stem: "Dr. Abara wants to study how often preschoolers share toys during free play. Which of the following plans would be naturalistic observation?",
    choices: [
      "Asking teachers to rate each child's sharing on a 1–5 scale",
      "Teaching half the children a sharing lesson and comparing the two groups",
      "Recording sharing from behind a one-way window during normal playtime",
      "Interviewing one child in depth about why she shares her toys"
    ],
    answer: 2,
    choiceRefs: ["survey", "experiment", "naturalistic-observation", "case-study"],
    hint: "Ask what each plan would do to the children's usual playtime.",
    explanation: "Naturalistic observation records behavior in its natural setting without interfering. Watching normal playtime from behind a one-way window does exactly that.",
    feedback: [
      "Teacher ratings are a survey-style measure, not direct observation of the children in their natural setting.",
      "Giving one group a lesson manipulates a variable, which makes this an experiment.",
      "Correct: watching and recording behavior in its usual setting without interfering is naturalistic observation.",
      "Studying one child in depth is a case study."
    ]
  },
  {
    id: "q-survey-1",
    status: "draft",
    term: "survey",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 1,
    stem: "Dr. Patel wants to estimate how many hours of homework high school students across her state complete each week. Which method would let her collect this information from the largest number of students most efficiently?",
    choices: ["Case study", "Survey", "Naturalistic observation", "Experiment"],
    answer: 1,
    choiceRefs: ["case-study", "survey", "naturalistic-observation", "experiment"],
    hint: "She wants a lot of information from a lot of people, quickly.",
    explanation: "A survey collects self-reported information from many people through questionnaires, making it the most efficient way to estimate homework time across a state.",
    feedback: [
      "A case study examines one person in depth, so it can't estimate homework time across a whole state.",
      "Correct: questionnaires let researchers collect self-reported information from many people quickly.",
      "Watching students do homework at home would be slow and impractical for students across a state.",
      "An experiment manipulates a variable to test cause and effect, but Dr. Patel only wants to describe homework habits."
    ]
  },
  {
    id: "q-meta-analysis-1",
    status: "draft",
    term: "meta-analysis",
    ced: ["0.2", "5.5.A.1"], groups: ["research-methods", "therapies"],
    difficulty: 2,
    stem: "Dr. Russo wants to know how well psychotherapy reduces symptoms of depression. He recruits no participants of his own. Instead, he gathers 85 published studies and uses all of their results to calculate one overall effect size. Which method did Dr. Russo use?",
    choices: ["Meta-analysis", "Replication", "Correlational study", "Survey"],
    answer: 0,
    choiceRefs: ["meta-analysis", "replication", "correlation", "survey"],
    hint: "Think about where Dr. Russo's numbers came from.",
    explanation: "Dr. Russo combined the results of 85 existing studies to reach an overall conclusion, which is a meta-analysis.",
    feedback: [
      "Correct: statistically combining the results of many studies on the same question is a meta-analysis.",
      "Replication means repeating one study with new participants; Dr. Russo combined existing studies instead of running a new one.",
      "A correlational study measures how two variables relate in one set of participants, not across many published studies.",
      "A survey collects self-reports from participants, but Dr. Russo analyzed results from published studies."
    ]
  },
  {
    id: "q-structured-interviews-1",
    status: "draft",
    term: "structured-interview",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 4,
    stem: "Dr. Nguyen and three assistants will interview first-year teachers at ten schools about their biggest challenges. She wants rich descriptions in the teachers' own words, and she wants answers to be comparable across interviewers. Which approach best meets both goals?",
    choices: [
      "Letting each interviewer choose questions based on how the conversation goes",
      "Having each teacher rate their stress level on a scale from 1 to 7",
      "Asking every teacher the same open-ended questions in the same order",
      "Watching teachers in their classrooms without speaking to them"
    ],
    answer: 2,
    choiceRefs: [null, "quantitative-measure", "structured-interview", "naturalistic-observation"],
    hint: "One goal calls for qualitative answers; the other calls for consistency.",
    explanation: "In a structured interview, every participant gets the same questions in the same order, so answers can be compared. Open-ended questions still yield qualitative descriptions.",
    feedback: [
      "Varying the questions gives rich answers, but different interviewers would ask different things, so answers couldn't be compared.",
      "A rating scale makes answers comparable, but it yields numbers, not descriptions in the teachers' own words.",
      "Correct: a structured interview keeps questions identical across interviewers, while open-ended questions capture qualitative descriptions.",
      "Observation records behavior but doesn't capture teachers' own descriptions of their challenges."
    ]
  },
  {
    id: "q-qualitative-measures-1",
    status: "draft",
    term: "qualitative-measure",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 2,
    stem: "Dr. Ellis is studying students' experiences after they transfer to a new high school. Which of the following would give her qualitative data?",
    choices: [
      "The number of friends each student lists after one month",
      "Each student's rating of belonging on a scale from 1 to 5",
      "Attendance records for each student's first semester",
      "Students' written descriptions of their first week at school"
    ],
    answer: 3,
    choiceRefs: ["quantitative-measure", "quantitative-measure", "quantitative-measure", "qualitative-measure"],
    hint: "Picture what Dr. Ellis would have in her files after collecting each kind of data.",
    explanation: "Qualitative data are words, descriptions, or observations rather than numbers. Students' written descriptions of their first week fit; the other options are counts or ratings.",
    feedback: [
      "A count of friends is a number, which makes it quantitative data.",
      "A rating on a 1-to-5 scale produces numbers, so it is quantitative, even though it measures feelings.",
      "Attendance records are counts of days, which are quantitative data.",
      "Correct: written descriptions are words rather than numbers, which makes them qualitative data."
    ]
  },
  {
    id: "q-quantitative-measures-1",
    status: "draft",
    term: "quantitative-measure",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 2,
    stem: "Dr. Yusuf asked coaches to describe each player's leadership in their own words. A colleague suggests switching to a quantitative measure. Which change would accomplish this?",
    choices: [
      "Asking coaches to write longer and more detailed descriptions",
      "Counting how often each player directs teammates at practice",
      "Recording the coaches' spoken descriptions on video instead of paper",
      "Interviewing the players about leadership instead of the coaches"
    ],
    answer: 1,
    choiceRefs: ["qualitative-measure", "quantitative-measure", "qualitative-measure", "qualitative-measure"],
    hint: "Think about what the colleague would need in order to compare the players on a graph.",
    explanation: "Quantitative measures produce numbers. Counting how often each player directs teammates turns leadership into data that can be analyzed statistically.",
    feedback: [
      "Longer descriptions are still words, so the data would remain qualitative.",
      "Correct: counting a specific behavior produces numbers that can be analyzed statistically, which is quantitative data.",
      "Changing how descriptions are recorded doesn't change what they are; spoken descriptions on video are still qualitative.",
      "Interviewing players changes who gives the descriptions, but the data would still be words rather than numbers."
    ]
  },
  {
    id: "q-likert-scale-1",
    status: "draft",
    term: "likert-scale",
    ced: ["0.2"], groups: ["research-methods"],
    difficulty: 1,
    stem: "Ms. Torres is writing a survey about homework. Which of the following items uses a Likert scale?",
    choices: [
      "\"Homework helps me learn.\" Circle 1 (strongly disagree) to 5 (strongly agree).",
      "How many hours of homework did you complete last night?",
      "In a few sentences, describe how you feel about homework.",
      "Do you usually complete homework before or after dinner?"
    ],
    answer: 0,
    choiceRefs: ["likert-scale", "quantitative-measure", "qualitative-measure", null],
    hint: "Compare the kind of answer that each item asks for.",
    explanation: "A Likert scale asks people to rate how much they agree or disagree with a statement. Only the first item does this.",
    feedback: [
      "Correct: rating agreement with a statement on a numbered disagree-to-agree scale is a Likert scale.",
      "This asks for a count of hours, which is quantitative but isn't a rating of agreement.",
      "This open-ended item produces written, qualitative answers, not ratings on a scale.",
      "This item offers two categories to choose from, not a range of agreement with a statement."
    ]
  },

  // experimental-design
  {
    id: "q-independent-variables-1",
    status: "draft",
    term: "independent-variable",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 1,
    stem: "To test whether caffeine affects reaction time, Dr. Bell gives one group of participants a drink containing 200 mg of caffeine and another group a decaffeinated drink. She then measures how quickly each person presses a button when a light flashes. The independent variable is",
    choices: [
      "participants' reaction times",
      "the brightness of the light",
      "whether the drink had caffeine",
      "the number of participants"
    ],
    answer: 2,
    choiceRefs: ["dependent-variable", null, "independent-variable", "sample"],
    hint: "Separate what was decided before the test from what happened during it.",
    explanation: "The independent variable is what the researcher manipulates. Dr. Bell varies whether the drink contains caffeine and then measures reaction time.",
    feedback: [
      "Reaction time is what Dr. Bell measures to see whether it changes, so it is the dependent variable.",
      "The light is the same for everyone; it is part of the procedure, not the variable being manipulated.",
      "Correct: Dr. Bell manipulates whether participants get caffeine, which makes it the independent variable.",
      "The number of participants is the sample size, not a variable the researcher changes between groups."
    ]
  },
  {
    id: "q-dependent-variables-1",
    status: "draft",
    term: "dependent-variable",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 2,
    stem: "Dr. Soto randomly assigns students to study a list of vocabulary words for 30 minutes, either with flashcards or by rereading their notes. A week later, every student takes the same 20-question quiz, and she records their scores. What is the dependent variable?",
    choices: ["Study method", "Length of the study session", "Random assignment to groups", "Quiz scores"],
    answer: 3,
    choiceRefs: ["independent-variable", null, "random-assignment", "dependent-variable"],
    hint: "Ask which of these could turn out differently because of another.",
    explanation: "The dependent variable is the outcome that is measured. Dr. Soto records quiz scores to see whether they differ by study method.",
    feedback: [
      "Study method is what Dr. Soto manipulates, so it is the independent variable.",
      "The 30-minute session is the same for everyone, so it is held constant rather than measured as an outcome.",
      "Random assignment is the procedure for forming groups, not a variable that is measured.",
      "Correct: quiz scores are measured to see whether they depend on the study method."
    ]
  },
  {
    id: "q-confounding-variables-1",
    status: "draft",
    term: "confounding-variable",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 4,
    stem: "Dr. Larsen tests whether a new math curriculum raises test scores. The class using the new curriculum meets in the morning with a teacher who has 20 years of experience; the class using the old curriculum meets in the afternoon with a first-year teacher. The new-curriculum class scores higher. Which of the following is the most serious problem with concluding that the curriculum caused the difference?",
    choices: [
      "Test scores are not a valid way to measure math learning.",
      "Teacher experience and class time also differed between the classes.",
      "The old-curriculum class should have received a placebo curriculum.",
      "Neither class knew which curriculum the researchers expected to work."
    ],
    answer: 1,
    choiceRefs: [null, "confounding-variable", "placebo", "single-blind-study"],
    hint: "List everything that was different between the two classes, not just the curriculum.",
    explanation: "The classes differed in teacher experience and time of day as well as curriculum. These confounding variables make it impossible to tell which factor caused the higher scores.",
    feedback: [
      "Test scores are a common, reasonable measure of math learning; the bigger problem is what else differed between the classes.",
      "Correct: teacher experience and time of day are confounding variables, so either could explain the higher scores instead of the curriculum.",
      "A placebo controls for expectations, but it wouldn't fix the differences in teachers and class times.",
      "Keeping participants unaware of the hypothesis helps reduce bias, so it isn't a flaw in the study."
    ]
  },
  {
    id: "q-experimental-group-1",
    status: "draft",
    term: "experimental-group",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 1,
    stem: "Dr. Moreno studies whether a 10-minute daily meditation app reduces anxiety in nurses. Half of the nurses, chosen at random, use the app for a month, while the other half continue their normal routines. All the nurses then complete an anxiety survey. The nurses who used the app make up the",
    choices: ["experimental group", "control group", "placebo group", "dependent variable"],
    answer: 0,
    choiceRefs: ["experimental-group", "control-group", "placebo", "dependent-variable"],
    hint: "Work out how the two halves of the nurses were treated differently, and which half the question asks about.",
    explanation: "The experimental group receives the manipulation of the independent variable. Here, that is the nurses who used the meditation app.",
    feedback: [
      "Correct: the experimental group receives the treatment, which here is the meditation app.",
      "The control group is the nurses who continued their normal routines, providing a baseline for comparison.",
      "A placebo group would receive a fake treatment, such as an app with no meditation; no one received a fake app.",
      "The dependent variable is the anxiety score being measured, not a group of participants."
    ]
  },
  {
    id: "q-control-group-1",
    status: "draft",
    term: "control-group",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 3,
    stem: "Researchers testing whether a new after-school tutoring program raises grades include a group of students who do not receive tutoring. Which of the following best explains why this group is needed?",
    choices: [
      "It ensures that every student in the study benefits from tutoring equally.",
      "It lets researchers know which students are in which group throughout the study.",
      "It provides a baseline that shows how grades change without tutoring.",
      "It removes the need to randomly assign students to the different groups."
    ],
    answer: 2,
    choiceRefs: [null, null, "control-group", "random-assignment"],
    hint: "Grades might change over a semester for reasons that have nothing to do with tutoring.",
    explanation: "A control group provides a baseline. Comparing tutored students to untutored students shows whether the program, rather than time or other factors, raised grades.",
    feedback: [
      "The untutored group doesn't receive the program at all, so the design isn't meant to let everyone benefit equally.",
      "Researchers track group membership in any study; that is unrelated to why an untutored comparison group is needed.",
      "Correct: grades might rise anyway over a semester, so the control group shows what happens without tutoring.",
      "A control group doesn't replace random assignment, which is still needed to make the groups similar at the start."
    ]
  },
  {
    id: "q-control-group-2",
    status: "draft",
    term: "control-group",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 4,
    stem: "Dr. Mendez randomly assigned adults with anxiety to start an 8-week therapy program or to wait 8 weeks before starting it (the waitlist group). Both groups rated their anxiety every 2 weeks. Which conclusion is best supported by the graph?",
    figure: {
      type: "line",
      title: "Average anxiety rating over 8 weeks",
      alt: "Line graph from week 0 to week 8. The therapy group falls from 8.0 to 4.2. The waitlist group falls slowly from 8.1 to 6.8.",
      x: { label: "Week", min: 0, max: 8, step: 2 },
      y: { label: "Anxiety rating (1 to 10)", min: 0, max: 10, step: 2 },
      series: [
        { "name": "Therapy", "points": [[0, 8], [2, 7.1], [4, 6], [6, 5], [8, 4.2]] },
        { "name": "Waitlist", "points": [[0, 8.1], [2, 7.7], [4, 7.3], [6, 7], [8, 6.8]] }
      ]
    },
    choices: [
      "The therapy caused the entire drop in the therapy group's anxiety.",
      "Anxiety fell in both groups, but it fell much more with therapy.",
      "The therapy had no effect, because anxiety also fell without it.",
      "The waitlist group's anxiety rose while the therapy group's fell."
    ],
    answer: 1,
    choiceRefs: ["control-group", "control-group", null, null],
    hint: "Ask what the waitlist group shows about how anxiety changes without the program.",
    explanation: "The waitlist group improved a little (8.1 to 6.8) with no therapy, so some change happens anyway. The therapy group improved much more (8.0 to 4.2), so the program added a large benefit beyond that baseline.",
    feedback: [
      "The waitlist group also improved by about 1.3 points without therapy, so not all of the therapy group's drop came from the program.",
      "Correct: the waitlist group shows the baseline change, and the therapy group dropped about three times as much.",
      "Some improvement without therapy doesn't erase the effect; the therapy group improved far more than the waitlist group.",
      "Both lines go down; the waitlist group's anxiety fell slowly rather than rising."
    ]
  },
  {
    id: "q-random-assignment-1",
    status: "draft",
    term: "random-assignment",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 3,
    stem: "Dr. Iqbal wants to test whether standing desks improve students' attention in class. Which procedure for deciding which students get standing desks is best?",
    choices: [
      "Letting students who want standing desks volunteer to use them",
      "Giving standing desks to first period and regular desks to sixth period",
      "Giving standing desks to students with the lowest attention scores",
      "Drawing names from a hat to decide which students get standing desks"
    ],
    answer: 3,
    choiceRefs: [null, "confounding-variable", null, "random-assignment"],
    hint: "Which method makes the two groups most alike before the study begins?",
    explanation: "Drawing names randomly assigns students to conditions, so pre-existing differences such as motivation are spread evenly across the groups.",
    feedback: [
      "Volunteers may differ from others in motivation or energy, so differences in attention might not be due to the desks.",
      "Classes at different times of day may differ in alertness, which would create a confounding variable.",
      "Students chosen for low scores would differ from the others from the start and might improve somewhat anyway.",
      "Correct: random assignment gives every student an equal chance of each condition, so the groups start out similar."
    ]
  },
  {
    id: "q-placebo-1",
    status: "draft",
    term: "placebo",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 2,
    stem: "Dr. Reyes is testing whether a new energy drink improves exam scores. To control for participants' expectations, the control group should receive",
    choices: [
      "no drink, while the experimental group drinks the energy drink",
      "an identical-looking drink without the active ingredients",
      "twice as much of the energy drink as the experimental group",
      "a different brand of energy drink with similar ingredients"
    ],
    answer: 1,
    choiceRefs: ["control-group", "placebo", null, null],
    hint: "Both groups should believe they might be getting the real thing.",
    explanation: "A placebo is an inactive substance that looks like the real treatment. It gives both groups the same expectations, so any difference can be credited to the drink's ingredients.",
    feedback: [
      "With no drink, the control group would have no reason to expect improvement, so expectations would differ between groups.",
      "Correct: a placebo looks like the real treatment but is inactive, so both groups expect a boost.",
      "Doubling the dose would test the effect of amount, not separate the drink's effect from expectations.",
      "Another energy drink with similar ingredients is an active treatment, not a placebo."
    ]
  },
  {
    id: "q-placebo-effect-1",
    status: "draft",
    term: "placebo-effect",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 2,
    stem: "In a study on pain, participants who swallowed sugar pills that they were told were strong painkillers reported much less pain than participants who received no pills. This difference is best explained by",
    choices: ["experimenter bias", "social desirability bias", "the placebo effect", "random assignment"],
    answer: 2,
    choiceRefs: ["experimenter-bias", "social-desirability-bias", "placebo-effect", "random-assignment"],
    hint: "The pills had no active ingredient, so what else could have changed participants' pain?",
    explanation: "Because the sugar pills were inactive, the reduced pain came from participants believing they had taken a painkiller. That is the placebo effect.",
    feedback: [
      "Experimenter bias comes from the researcher's expectations; here, the change came from the participants' own beliefs about the pills.",
      "Social desirability bias involves answering to look good, and nothing suggests participants were trying to impress anyone.",
      "Correct: the sugar pills had no active ingredient, so the drop in pain came from participants' expectations.",
      "Random assignment is a way to form groups; it doesn't cause a difference in pain."
    ]
  },
  {
    id: "q-placebo-effect-2",
    status: "draft",
    term: "placebo-effect",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 4,
    stem: "Dr. Haruki randomly assigned volunteers to three groups. Two groups were told that their coffee had caffeine, but only one of them really got it; the other drank decaf. The third group drank decaf and was told so. Then everyone took a reaction-time test, where lower times are faster. Which conclusion is best supported by the graph?",
    figure: {
      type: "bar",
      title: "Average reaction time by group",
      alt: "Bar graph of average reaction time. Caffeine group 285 milliseconds, secret decaf group (told that it had caffeine) 305, known decaf group (told that it was decaf) 330.",
      x: { label: "Group" },
      y: { label: "Reaction time (ms)", min: 0, max: 350, step: 50 },
      categories: ["Caffeine", "Secret decaf", "Known decaf"],
      series: [
        { "name": "Average reaction time", "values": [285, 305, 330] }
      ],
      showValues: true
    },
    choices: [
      "Expecting caffeine sped people up, and real caffeine sped them up further.",
      "Caffeine had no real effect, because people who only thought that they had it also reacted faster.",
      "The people who were told that their decaf had caffeine reacted fastest, so expectations mattered more than caffeine.",
      "Expectations had no effect, because people reacted fastest when they really had caffeine."
    ],
    answer: 0,
    choiceRefs: ["placebo-effect", "placebo-effect", null, "placebo-effect"],
    hint: "Compare the two decaf groups with each other first, and then compare the caffeine group with them.",
    explanation: "Both decaf groups drank the same thing, but those told that it had caffeine were faster (305 ms) than those told that it was decaf (330 ms): a placebo effect. The caffeine group (285 ms) was faster still, so caffeine added an effect beyond expectations.",
    feedback: [
      "Correct: decaf worked better when people thought it had caffeine, which is a placebo effect, and real caffeine worked better still.",
      "Expecting caffeine did help, but people who really had it were faster still, so caffeine also had a real effect.",
      "Lower times are faster: the caffeine group (285 ms) was faster than the group told that their decaf had caffeine (305 ms).",
      "Real caffeine helped most, but that doesn't rule out expectations: the two decaf groups differed only in what they were told, and one was faster."
    ]
  },
  {
    id: "q-single-blind-study-1",
    status: "draft",
    term: "single-blind-study",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 4,
    stem: "In Dr. Walker's study of a new sleep aid, participants do not know whether they received the real pill or a placebo. Dr. Walker, who interviews participants and rates their sleep quality, knows which pill each person received. Which of the following best describes this study?",
    choices: [
      "Single-blind, with a risk of experimenter bias",
      "Double-blind, with a risk of experimenter bias",
      "Single-blind, with no remaining risk of bias",
      "Double-blind, with no remaining risk of bias"
    ],
    answer: 0,
    choiceRefs: ["single-blind-study", "double-blind-study", "single-blind-study", "double-blind-study"],
    hint: "Consider who knows each participant's group, and who rates the outcome.",
    explanation: "Only the participants are kept unaware of their condition, so the study is single-blind. Because Dr. Walker rates sleep quality while knowing the groups, experimenter bias could affect the results.",
    feedback: [
      "Correct: only participants are unaware of their group, and Dr. Walker's knowledge could influence how she rates sleep quality.",
      "In a double-blind study, the person rating outcomes wouldn't know the groups, but Dr. Walker does know.",
      "The study is single-blind, but Dr. Walker rates sleep while knowing who got the real pill, so her expectations could still affect the ratings.",
      "Because Dr. Walker knows who got the real pill, the study isn't double-blind, and her expectations could bias her ratings."
    ]
  },
  {
    id: "q-double-blind-study-1",
    status: "draft",
    term: "double-blind-study",
    ced: ["0.3"], groups: ["experimental-design"],
    difficulty: 4,
    stem: "Dr. Amari's antidepressant study is single-blind: participants don't know whether they got the drug or a placebo, but the assistants who rate participants' mood do know. If she changes the study so the assistants also don't know, which outcome is most likely?",
    choices: [
      "The placebo group will stop reporting any improvement in mood.",
      "Participants will be more likely to guess which pill they received.",
      "The study will no longer need a placebo for the control group.",
      "Assistants' expectations will be less likely to sway their ratings."
    ],
    answer: 3,
    choiceRefs: ["placebo-effect", null, "placebo", "experimenter-bias"],
    hint: "Think about whose expectations the change removes from the results.",
    explanation: "Making the study double-blind keeps the assistants unaware of who got the drug, which controls for experimenter bias in their mood ratings.",
    feedback: [
      "Participants already didn't know their group, so a placebo effect can still occur; blinding the assistants doesn't remove it.",
      "Blinding the assistants makes it harder, not easier, for anyone to reveal which pill a participant received.",
      "A double-blind study still uses a placebo; that is how both participants and assistants are kept unaware of the groups.",
      "Correct: when the people rating mood don't know the groups, their expectations can't push ratings in one direction."
    ]
  },
  {
    id: "q-research-confederates-1",
    status: "active",
    term: "research-confederate",
    ced: ["0.3", "0.7"], groups: ["experimental-design", "ethics"],
    difficulty: 2,
    stem: "In Dr. Silva's study of helping behavior, each participant fills out forms next to a man holding a stack of papers. After exactly two minutes, the man drops the papers, and a hidden camera records whether the participant helps pick them up. The same man does this with all 60 participants. He is best described as",
    choices: ["a member of the control group", "a research confederate", "a member of the experimental group", "a confounding variable"],
    answer: 1,
    choiceRefs: ["control-group", "research-confederate", "experimental-group", "confounding-variable"],
    hint: "Ask how he knows exactly when to drop the papers, 60 times in a row.",
    explanation: "The man drops the same papers at the same moment for every participant, so he must be following Dr. Silva's instructions. Someone who secretly works with the researcher is a research confederate.",
    feedback: [
      "A control group is made up of participants who don't get the treatment. This man isn't being studied; the people beside him are.",
      "Correct: he acts on cue for every participant, so he is secretly working with the researcher.",
      "An experimental group is made up of participants who get the treatment. This man's behavior is planned, and no one is measuring it.",
      "A confounding variable differs between groups and could affect the results. The man does the same thing with every participant."
    ]
  },

  // research-bias
  {
    id: "q-confirmation-bias-1",
    status: "draft",
    term: "confirmation-bias",
    ced: ["0.4", "4.2.B.1"], groups: ["research-bias", "attitudes", "thinking"],
    difficulty: 2,
    stem: "Coach Ramírez believes left-handed pitchers get more nervous under pressure. Over the season, he remembers every time a left-hander walked a batter in a close game but forgets the same mistakes made by right-handers. Coach Ramírez is showing",
    choices: ["confirmation bias", "hindsight bias", "overconfidence", "experimenter bias"],
    answer: 0,
    choiceRefs: ["confirmation-bias", "hindsight-bias", "overconfidence", "experimenter-bias"],
    hint: "Notice which mistakes the coach remembers and which ones he forgets.",
    explanation: "Coach Ramírez remembers mistakes that support his belief about left-handers and forgets ones that don't. Favoring evidence that fits an existing belief is confirmation bias.",
    feedback: [
      "Correct: he notices and remembers information that fits his belief and overlooks information that doesn't.",
      "Hindsight bias is believing after an outcome that you knew it all along; the coach is selectively remembering evidence.",
      "Overconfidence is being more sure than accurate about judgments; the key here is which evidence the coach remembers.",
      "Experimenter bias occurs when a researcher's expectations affect how a study is run or scored, and the coach isn't running a study."
    ]
  },
  {
    id: "q-hindsight-bias-1",
    status: "draft",
    term: "hindsight-bias",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 2,
    stem: "Which of the following best illustrates hindsight bias?",
    choices: [
      "Before the final, Dev is 95% sure his team will win, but they lose badly.",
      "Ella reads only news stories that agree with her view of a city election.",
      "After an upset, Noor insists she always knew the underdog would win.",
      "Mr. Fox grades essays higher when he expects the writers to be strong students."
    ],
    answer: 2,
    choiceRefs: ["overconfidence", "confirmation-bias", "hindsight-bias", "experimenter-bias"],
    hint: "Look for a judgment made after the outcome was already known.",
    explanation: "Hindsight bias is believing, once an outcome is known, that one would have predicted it. Noor claims she always knew, but only after the surprising result.",
    feedback: [
      "Dev's strong certainty before the game, followed by a loss, illustrates overconfidence.",
      "Seeking out only information that supports her view illustrates confirmation bias.",
      "Correct: claiming after the outcome that she knew it all along is hindsight bias.",
      "Letting his expectations influence how he scores work resembles experimenter bias, not a judgment made after an outcome."
    ]
  },
  {
    id: "q-overconfidence-1",
    status: "draft",
    term: "overconfidence",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 4,
    stem: "Dr. Kowalski had 200 students answer trivia questions and rate how sure they were of each answer before seeing the correct answers. The results:\nAnswers rated \"100% sure\": 74% correct\nAnswers rated \"80% sure\": 61% correct\nAnswers rated \"60% sure\": 52% correct\nThese results best demonstrate",
    choices: ["hindsight bias", "overconfidence", "confirmation bias", "social desirability bias"],
    answer: 1,
    choiceRefs: ["hindsight-bias", "overconfidence", "confirmation-bias", "social-desirability-bias"],
    hint: "Compare each confidence rating with the percentage actually correct.",
    explanation: "Students' confidence exceeded their accuracy at every level; for example, they were right only 74% of the time when \"100% sure.\" Being more confident than correct is overconfidence.",
    feedback: [
      "Hindsight bias happens after an outcome is known, but students rated their confidence before learning whether they were right.",
      "Correct: at every level, students' confidence was higher than their actual accuracy.",
      "Confirmation bias involves favoring evidence for an existing belief; these data compare confidence with accuracy.",
      "Social desirability bias involves answering to look good; the data show a gap between confidence and accuracy instead."
    ]
  },
  {
    id: "q-experimenter-bias-1",
    status: "draft",
    term: "experimenter-bias",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 3,
    stem: "Dr. Holt believes a new writing program improves students' essays. When scoring essays at the end of the study, she knows which students used the program, and she gives those essays slightly higher scores. Which of the following changes would best reduce this problem?",
    choices: [
      "Giving the writing program to more students",
      "Telling the students which group they are in",
      "Having students score their own essays",
      "Having scorers who don't know the groups"
    ],
    answer: 3,
    choiceRefs: [null, null, "self-report-bias", "experimenter-bias"],
    hint: "The problem comes from what the scorer knows.",
    explanation: "Dr. Holt's expectations are influencing her scores, which is experimenter bias. Using scorers who don't know which students used the program removes that influence.",
    feedback: [
      "A larger sample doesn't fix the problem, because Dr. Holt's expectations would still influence her scoring.",
      "Telling students their group would add participant expectations without removing Dr. Holt's bias.",
      "Students know whether they used the program and want good scores, so self-scoring would add a new bias.",
      "Correct: scorers who are blind to the groups can't let expectations about the program influence their scores."
    ]
  },
  {
    id: "q-social-desirability-bias-1",
    status: "draft",
    term: "social-desirability-bias",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 3,
    stem: "A school asks students the same question on two surveys: \"How often have you copied someone else's homework?\" On the version that requires names, 8% report copying; on an anonymous version given to a similar group of students, 41% do. Which of the following best explains the difference?",
    choices: [
      "Students worry less about being judged when answers are anonymous.",
      "The anonymous survey used more favorable wording about copying.",
      "Students remember their own behavior more accurately without names.",
      "The anonymous survey was given to a much larger sample of students."
    ],
    answer: 0,
    choiceRefs: ["social-desirability-bias", "wording-effect", "self-report-bias", "sample"],
    hint: "Think about what changes when students' names are attached to their answers.",
    explanation: "Requiring names makes students worry about how their answers will look, so many underreport copying. Answering to look good rather than truthfully is social desirability bias.",
    feedback: [
      "Correct: when names are attached, students tend to underreport copying to look good, which is social desirability bias.",
      "Both versions asked the identical question, so wording can't explain the difference; only the name requirement changed.",
      "Writing a name doesn't change how well students remember their behavior; it changes how much they worry about being judged.",
      "Sample size alone wouldn't shift the percentage this much; the groups were similar, and only the name requirement differed."
    ]
  },
  {
    id: "q-self-report-bias-1",
    status: "draft",
    term: "self-report-bias",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 3,
    stem: "Which of the following statements about self-report bias is most accurate?",
    choices: [
      "It occurs only when participants are trying to make themselves look good.",
      "It can be eliminated by having participants answer every item on a Likert scale.",
      "It can occur on anonymous surveys because people misjudge their own behavior.",
      "It affects naturalistic observation more than it affects surveys."
    ],
    answer: 2,
    choiceRefs: ["social-desirability-bias", "likert-scale", "self-report-bias", "naturalistic-observation"],
    hint: "Consider whether wanting to look good is the only reason self-descriptions can be wrong.",
    explanation: "Self-report bias includes any inaccuracy from people describing themselves, including faulty memory. Anonymity reduces the urge to look good, but it doesn't fix memory errors.",
    feedback: [
      "Wanting to look good is one cause, but poor memory and misunderstood questions also produce self-report bias.",
      "A Likert scale still relies on people describing themselves, so self-report bias can still occur.",
      "Correct: even with no reason to impress anyone, people may misremember or misjudge their own behavior.",
      "Naturalistic observation records behavior directly instead of relying on self-descriptions, so it avoids self-report bias."
    ]
  },
  {
    id: "q-wording-effect-1",
    status: "draft",
    term: "wording-effect",
    ced: ["0.4"], groups: ["research-bias"],
    difficulty: 2,
    stem: "A school randomly split its students into two halves for a survey. Half were asked, \"Should the school forbid phones during lunch?\" and 34% said yes. The other half were asked, \"Should the school not allow phones during lunch?\" and 57% said yes. Which of the following best explains the difference in results?",
    choices: ["Sampling bias", "Wording effect", "Confirmation bias", "Social desirability bias"],
    answer: 1,
    choiceRefs: ["sampling-bias", "wording-effect", "confirmation-bias", "social-desirability-bias"],
    hint: "The two groups were similar, so what else differed between the two versions?",
    explanation: "Both questions ask about the same policy, but \"forbid\" sounds stronger than \"not allow,\" so fewer students agreed with it. A change in answers caused by phrasing is the wording effect.",
    feedback: [
      "Sampling bias occurs when a sample doesn't represent the population; the halves were formed randomly, so they should be similar.",
      "Correct: both questions describe the same policy, but \"forbid\" sounds harsher than \"not allow,\" which changed responses.",
      "Confirmation bias is favoring evidence that supports one's beliefs; it doesn't explain why two similar groups answered differently.",
      "Social desirability bias would push both groups in the same direction; only the phrasing of the question differed."
    ]
  },
  // statistics
  {
    id: "q-central-tendency-1",
    status: "draft",
    term: "central-tendency",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "Which of the following statements about the mean, median, and mode of a data set is most accurate?",
    choices: [
      "They describe how spread out the scores are.",
      "They can be three different values for the same data.",
      "They are always equal when there are no outliers.",
      "They can be found only for normally distributed data."
    ],
    answer: 1,
    choiceRefs: ["variation", "central-tendency", null, "normal-curve"],
    hint: "Try a small set of scores, such as 2, 2, 3, 9, and find each measure.",
    explanation: "Each measure defines the center of the data in a different way, so they often disagree. For 2, 2, 3, 9, the mode is 2, the median is 2.5, and the mean is 4.",
    feedback: [
      "Spread is described by measures of variation, such as the range and standard deviation; the mean, median, and mode describe the center.",
      "Correct: each measure locates the center differently, so one data set can have a different mean, median, and mode.",
      "Even without outliers they can differ; for 1, 1, 4, 6, the mode is 1, the median is 2.5, and the mean is 3.",
      "Any set of numeric scores has a mean and a median, whatever the shape of its distribution."
    ]
  },
  {
    id: "q-mean-1",
    status: "draft",
    term: "mean",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "Dr. Osei records how many hours of sleep six students got the night before an exam:\n5, 6, 6, 7, 8, 10\nWhat is the mean number of hours?",
    choices: ["5", "6", "6.5", "7"],
    answer: 3,
    choiceRefs: ["range", "mode", "median", "mean"],
    shuffle: false,
    hint: "The mean uses every score in the set, not just the middle one or the most common one.",
    explanation: "The six scores add up to 42, and 42 divided by 6 is 7, so the mean is 7 hours.",
    feedback: [
      "5 is the range (10 - 5), which measures how spread out the scores are, not their average.",
      "6 is the mode, the score that appears most often, not the arithmetic average.",
      "6.5 is the median, the midpoint between the two middle scores, 6 and 7.",
      "Correct: the scores total 42, and 42 divided by 6 students is 7 hours."
    ]
  },
  {
    id: "q-median-1",
    status: "active",
    term: "median",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "A town of 300 households includes three households that each earn over $5 million a year. Most households earn between $45,000 and $70,000. A reporter wants one number that best represents a typical household's income. The reporter should use the",
    choices: ["median", "mean", "range", "standard deviation"],
    answer: 0,
    choiceRefs: ["median", "mean", "range", "standard-deviation"],
    hint: "Ask which measure would barely change if one of the millionaires moved away.",
    explanation: "The three very high incomes pull the mean far above what most households earn. The median is the middle income, so it stays close to what a typical household earns.",
    feedback: [
      "Correct: the median is the middle value, so a few extreme incomes don't pull it away from typical households.",
      "The mean uses every income, so three multimillion-dollar incomes pull it far above what most households earn.",
      "The range describes spread, not a typical value, and it would be huge here because of the extreme incomes.",
      "Standard deviation describes how spread out incomes are, not what a typical household earns."
    ]
  },
  {
    id: "q-mode-1",
    status: "draft",
    term: "mode",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "A cafeteria manager tallies the sandwiches students buy in one week: turkey (42), veggie (35), ham (18), and tuna (12). To decide which sandwich to stock the most of, which statistic should she use?",
    choices: ["Mean", "Median", "Mode", "Range"],
    answer: 2,
    choiceRefs: ["mean", "median", "mode", "range"],
    hint: "Sandwich types are categories, not numbers that can be added up or put in order.",
    explanation: "She needs the most frequently chosen sandwich, which is the mode (turkey). The mean and median require numerical scores, but sandwich types are categories.",
    feedback: [
      "A mean requires adding numerical scores; sandwich types are categories, so they can't be averaged.",
      "A median requires putting scores in numerical order; sandwich types have no natural order.",
      "Correct: the mode is the most frequent category, turkey, which tells her what students buy most.",
      "The range measures the spread between the highest and lowest scores and can't identify the most popular sandwich."
    ]
  },
  {
    id: "q-variation-1",
    status: "draft",
    term: "variation",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "Kenji and Darius each average 15 points per basketball game. Kenji usually scores between 13 and 17 points, while Darius scores anywhere from 2 to 30. Their coach says the two players perform the same. Which of the following best explains the flaw in the coach's reasoning?",
    choices: [
      "The coach should have compared the players' modes instead of their means.",
      "The coach ignored how much each player's scores vary from game to game.",
      "The coach cannot compute averages without a much larger number of games.",
      "Averages can be compared only when scores form a normal curve."
    ],
    answer: 1,
    choiceRefs: ["mode", "variation", null, "normal-curve"],
    hint: "Two players can share the same center but differ in something else.",
    explanation: "Equal means show the players have the same center, but Darius's scores are far more spread out. Measures of variation, such as the range or standard deviation, show that Kenji is much more consistent.",
    feedback: [
      "The mode is another measure of central tendency; like the mean, it says nothing about how consistent each player is.",
      "Correct: the averages match, but Darius's scores are much more spread out, so the players differ in consistency.",
      "The number of games isn't the issue; even with many games, equal means can hide very different spreads.",
      "Means can be compared for any distribution shape; the real problem is that the coach ignored spread."
    ]
  },
  {
    id: "q-range-1",
    status: "draft",
    term: "range",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 4,
    stem: "Dr. Russo records five participants' reaction times in milliseconds:\n210, 240, 250, 260, 650\nShe reports a range of 440 ms and concludes that reaction times varied widely across participants. Which of the following best explains the problem with her conclusion?",
    choices: [
      "The range should be found by subtracting the mean from the highest score.",
      "The range measures central tendency, so it cannot describe how scores vary.",
      "The range uses only the two extreme scores, so one outlier can inflate it.",
      "The range cannot be calculated when a data set includes an outlier."
    ],
    answer: 2,
    choiceRefs: ["mean", "central-tendency", "range", null],
    hint: "Look at how close together four of the five times are.",
    explanation: "Four of the five times fall within 50 ms of each other; only the 650 ms score is far away. Because the range uses only the highest and lowest scores, that one outlier makes the data look much more varied than they are.",
    feedback: [
      "The range is the highest score minus the lowest (650 - 210 = 440), so her math is right; the problem is what the number represents.",
      "The range is a measure of variation, not central tendency; the problem is that it relies on only two scores.",
      "Correct: four times cluster between 210 and 260 ms, and the single 650 ms score alone makes the range large.",
      "The range can always be calculated; it just becomes misleading when an outlier sets one of its endpoints."
    ]
  },
  {
    id: "q-percentile-rank-1",
    status: "draft",
    term: "percentile-rank",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "On a statewide reading test, Amara's score report says she is at the 84th percentile. Which of the following is the most accurate interpretation?",
    choices: [
      "She scored as high as or higher than about 84% of test takers.",
      "She answered about 84% of the reading test's questions correctly.",
      "About 84% of test takers scored higher than she did.",
      "She scored 84 points higher than the average test taker."
    ],
    answer: 0,
    choiceRefs: ["percentile-rank", null, null, "mean"],
    hint: "A percentile compares a score with other people's scores, not with the number of questions.",
    explanation: "Percentile rank is the percentage of scores at or below a given score. At the 84th percentile, Amara did as well as or better than about 84% of the students who took the test.",
    feedback: [
      "Correct: percentile rank gives the share of test takers who scored at or below her, here about 84%.",
      "Percent correct counts questions answered right; percentile rank compares her score with other test takers' scores.",
      "This reverses the meaning: at the 84th percentile, only about 16% of test takers scored higher than Amara.",
      "Percentile rank is a percentage of people, not a number of points above the mean."
    ]
  },
  {
    id: "q-normal-curve-1",
    status: "draft",
    term: "normal-curve",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 4,
    stem: "Scores on a memory test form a normal curve with a mean of 50 and a standard deviation of 10. Priyanka scores 60. Her percentile rank is closest to the",
    choices: ["34th", "50th", "68th", "84th"],
    answer: 3,
    choiceRefs: [null, null, null, null],
    shuffle: false,
    hint: "A score of 60 is exactly one standard deviation above the mean; think about everyone who scored below it.",
    explanation: "Half of all scores fall below the mean of 50, and about 34% fall between 50 and 60 (one standard deviation above). So about 84% of scores are at or below 60.",
    feedback: [
      "About 34% of scores fall between the mean and one standard deviation above it, but this leaves out the 50% below the mean.",
      "The 50th percentile is the mean itself, a score of 50, and Priyanka scored above the mean.",
      "About 68% of scores fall within one standard deviation on both sides of the mean, not below one standard deviation above it.",
      "Correct: 50% of scores fall below the mean and about 34% fall between 50 and 60, for about 84% in all."
    ]
  },
  {
    id: "q-positively-skewed-distribution-1",
    status: "draft",
    term: "positively-skewed-distribution",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 4,
    stem: "On Dr. Brandt's very difficult statistics exam, most students scored between 40 and 60, but a few students scored above 95. Which of the following best describes the distribution of scores?",
    choices: [
      "Negatively skewed, with a mean lower than the median",
      "Positively skewed, with a mean lower than the median",
      "Positively skewed, with a mean higher than the median",
      "Normal, with a mean about equal to the median"
    ],
    answer: 2,
    choiceRefs: ["negatively-skewed-distribution", "positively-skewed-distribution", "positively-skewed-distribution", "normal-curve"],
    hint: "Find where the few unusual scores are, then think about which measure they pull toward them.",
    explanation: "The few very high scores stretch the tail to the right, so the distribution is positively skewed. Those high scores pull the mean up, so the mean is higher than the median.",
    feedback: [
      "Negative skew comes from a few unusually low scores; here the unusual scores are high, stretching the tail to the right.",
      "The direction of skew is right, but the few high scores pull the mean up, so it is higher than the median, not lower.",
      "Correct: a few very high scores stretch the right tail and pull the mean above the median.",
      "A normal curve is symmetrical, but these scores bunch between 40 and 60 with a few far above, so the curve is lopsided."
    ]
  },
  {
    id: "q-negatively-skewed-distribution-1",
    status: "draft",
    term: "negatively-skewed-distribution",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Which of the following would most likely produce a negatively skewed distribution?",
    choices: [
      "Yearly incomes of all adults working in a large city",
      "Scores on an easy quiz that almost every student aces",
      "Heights of adult women in a large national sample",
      "Arrival times at a café that is busiest at breakfast and dinner"
    ],
    answer: 1,
    choiceRefs: ["positively-skewed-distribution", "negatively-skewed-distribution", "normal-curve", "bimodal-distribution"],
    hint: "Think about where most scores would pile up and which direction the few unusual scores would stretch.",
    explanation: "On an easy quiz, most scores pile up near the top, and the few students who struggled create a tail stretching to the left. A tail toward the low scores is a negative skew.",
    feedback: [
      "Most people earn moderate incomes and a few earn very high ones, which stretches the tail right and creates a positive skew.",
      "Correct: most scores bunch near the top, and a few low scores stretch the tail to the left.",
      "Heights of a large group of adults usually form a roughly normal, symmetrical curve.",
      "Two busy times would create two peaks, a bimodal distribution, rather than a skew."
    ]
  },
  {
    id: "q-bimodal-distribution-1",
    status: "draft",
    term: "bimodal-distribution",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 1,
    stem: "Dr. Castillo graphs the ages of everyone at a public pool on a summer afternoon. Many swimmers are around age 8, many are around age 35, and very few are between 15 and 25. Which of the following best describes the graph?",
    choices: ["Normal curve", "Positively skewed distribution", "Negatively skewed distribution", "Bimodal distribution"],
    answer: 3,
    choiceRefs: ["normal-curve", "positively-skewed-distribution", "negatively-skewed-distribution", "bimodal-distribution"],
    hint: "Count how many places the graph rises to a high point.",
    explanation: "The ages cluster in two separate places, around 8 (children) and around 35 (their parents), with few people in between. A distribution with two distinct peaks is bimodal.",
    feedback: [
      "A normal curve has one peak in the middle with fewer scores toward both ends; these ages cluster in two places.",
      "A positive skew has one peak with a long tail of high scores, not two separate clusters.",
      "A negative skew has one peak with a long tail of low scores, not two separate clusters.",
      "Correct: ages cluster around 8 and around 35 with few in between, giving two distinct peaks."
    ]
  },
  {
    id: "q-standard-deviation-1",
    status: "draft",
    term: "standard-deviation",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 5,
    stem: "Two sections took the same chemistry test.\nSection 1: mean 78, standard deviation 4\nSection 2: mean 78, standard deviation 14\nLina scored 86 in Section 1, and Noor scored 86 in Section 2. Which of the following is most accurate?",
    choices: [
      "Lina's score stands out more within her section than Noor's score does.",
      "Noor's score stands out more because Section 2 has the larger standard deviation.",
      "The two scores stand out equally because both sections have the same mean.",
      "Section 2 performed better overall because its standard deviation is larger."
    ],
    answer: 0,
    choiceRefs: ["standard-deviation", null, null, null],
    hint: "Measure each 8-point gap above the mean in units of that section's standard deviation.",
    explanation: "Both students scored 8 points above the mean. In Section 1 that is 2 standard deviations (8 divided by 4), but in Section 2 it is less than 1 (8 divided by 14), so Lina's score is far more unusual within her section.",
    feedback: [
      "Correct: 8 points is 2 standard deviations above the mean in Section 1 but less than 1 in Section 2.",
      "A larger standard deviation means scores are more spread out, so an 8-point gap is less unusual there, not more.",
      "Equal means and equal raw scores aren't enough; how unusual a score is depends on the spread of the scores around it.",
      "Standard deviation shows spread, not performance; both sections had the same mean of 78."
    ]
  },
  {
    id: "q-regression-toward-the-mean-1",
    status: "draft",
    term: "regression-toward-the-mean",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 4,
    stem: "A baseball player who usually bats .270 hits .410 during his first month of the season. After he appears on a magazine cover, he hits .285 the next month. Fans blame a \"cover curse.\" Which of the following best explains his drop?",
    choices: [
      "Being on the cover caused stress that lowered his performance.",
      "The first month had too few games to calculate a batting average.",
      "Extreme stretches are usually followed by results nearer his average.",
      "His success in the first month made him overconfident about his skills."
    ],
    answer: 2,
    choiceRefs: [null, null, "regression-toward-the-mean", "overconfidence"],
    hint: "Compare both months with what this player usually hits.",
    explanation: "A .410 month is far above his usual .270, so it likely included a lucky streak. Later results tend to fall back toward a person's typical level, which explains the drop without any curse.",
    feedback: [
      "Stress is possible, but nothing in the stem supports it, and a drop would be expected even without the magazine cover.",
      "A batting average can be calculated for any number of at-bats; the issue is that one extreme month rarely lasts.",
      "Correct: a .410 month is extreme for a .270 hitter, so his next month moving back toward .270 is expected.",
      "Nothing in the stem suggests overconfidence; extreme performances usually fall back toward average on their own."
    ]
  },
  {
    id: "q-effect-sizes-1",
    status: "draft",
    term: "effect-size",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Dr. Mensah compares three studies of exercise and mood. The effect sizes were:\nStudy X: 0.15\nStudy Y: 0.50\nStudy Z: 0.85\nWhich of the following best describes the results?",
    choices: [
      "Study X found the strongest effect, because smaller numbers mean less error.",
      "Study Z found a large effect, and Study X found a small one.",
      "All three studies found large effects, because each is above zero.",
      "Study Y found a medium effect, so its result is probably due to chance."
    ],
    answer: 1,
    choiceRefs: [null, "effect-size", null, "statistical-significance"],
    hint: "Compare each value with the usual cutoffs for small, medium, and large effects.",
    explanation: "Effect sizes of about 0.2 or below are small, 0.3 to 0.7 are medium, and 0.8 or above are large. Study Z (0.85) found a large effect, and Study X (0.15) found a small one.",
    feedback: [
      "A larger effect size means a stronger effect; 0.15 is the weakest of the three, not the strongest.",
      "Correct: 0.85 is above the 0.8 cutoff for a large effect, and 0.15 is below the 0.2 cutoff for a small one.",
      "An effect size above zero shows some effect, but only values of about 0.8 or more count as large.",
      "Effect size shows strength, not whether results are due to chance; statistical significance addresses chance."
    ]
  },
  {
    id: "q-statistical-significance-1",
    status: "draft",
    term: "statistical-significance",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 5,
    stem: "Dr. Alves finds that students who used a new flashcard app scored higher than a control group. The difference was statistically significant, and the effect size was 0.15. Which of the following conclusions is best supported?",
    choices: [
      "The app had a large effect, because the result was statistically significant.",
      "The difference is probably due to chance, because the effect size is so small.",
      "The app had no real effect, because effect sizes below 0.2 are not meaningful.",
      "The difference is probably not due to chance, but the app's effect was small."
    ],
    answer: 3,
    choiceRefs: ["effect-size", "statistical-significance", "effect-size", "statistical-significance"],
    hint: "Statistical significance and effect size answer two different questions about a result.",
    explanation: "Statistical significance means the difference is unlikely to be due to chance. The effect size of 0.15 shows the difference was small. Both can be true at once.",
    feedback: [
      "Significance shows a result is unlikely to be due to chance, not that it is large; an effect size of 0.15 is small.",
      "Statistical significance, not effect size, addresses chance, and this result was significant; a small effect can still be real.",
      "A small effect is still an effect; the significant result suggests it is real, even though it is modest.",
      "Correct: significance means the difference is unlikely to be due to chance, and 0.15 means the effect was small."
    ]
  },
  {
    id: "q-scatterplot-1",
    status: "draft",
    term: "scatterplot",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Dr. Patel makes a scatterplot of adults' daily cups of coffee (horizontal axis) and their hours of sleep (vertical axis). The points form a wide, loose cloud that slopes downward from left to right. Which of the following best describes the relationship?",
    choices: ["A strong positive correlation", "A strong negative correlation", "A moderate negative correlation", "No correlation"],
    answer: 2,
    choiceRefs: ["positive-correlation", "negative-correlation", "negative-correlation", null],
    hint: "The slope shows the direction, and how tightly the points cluster shows the strength.",
    explanation: "A downward slope means hours of sleep tend to fall as coffee drinking rises, which is a negative correlation. Because the points form a wide, loose cloud rather than a tight line, the relationship is only moderate.",
    feedback: [
      "A positive correlation slopes upward from left to right; these points slope downward.",
      "The direction is right, but in a strong correlation the points cluster tightly around a line, not in a wide, loose cloud.",
      "Correct: the downward slope shows a negative correlation, and the loose spread shows it is moderate rather than strong.",
      "With no correlation the points would show no overall slope; these points clearly trend downward."
    ]
  },
  {
    id: "q-scatterplot-2",
    status: "draft",
    term: "scatterplot",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Dr. Kaur recorded each student's weekly hours of phone use and GPA. Based on the scatterplot, which of the following best describes the relationship between the two variables?",
    figure: {
      type: "scatter",
      title: "Weekly phone use and GPA (32 students)",
      alt: "Scatterplot of 32 students. The points drift downward from upper left to lower right but are widely scattered around that trend.",
      x: { label: "Phone use (hours per week)", min: 0, max: 40, step: 10 },
      y: { label: "GPA", min: 1, max: 4, step: 0.5, decimals: 1 },
      points: [[4, 3.49], [31, 3.08], [17, 3.41], [33, 2.89], [37, 2.45], [15, 3.65], [6, 3.34], [6, 3.41], [19, 2.76], [13, 3.05], [22, 3.28], [17, 3.28], [7, 3.08], [9, 3.86], [36, 2.09], [4, 2.7], [34, 2.95], [37, 2.87], [24, 2.28], [32, 2.63], [10, 3.9], [38, 2.72], [12, 3.58], [16, 3.5], [27, 2.95], [24, 2.88], [28, 3.04], [5, 3.03], [28, 3.32], [29, 3.31], [5, 2.26], [38, 2.2]]
    },
    choices: [
      "A strong positive correlation",
      "A strong negative correlation",
      "A moderate negative correlation",
      "No correlation"
    ],
    answer: 2,
    choiceRefs: ["positive-correlation", "negative-correlation", "negative-correlation", null],
    hint: "The overall slope shows the direction, and how tightly the points cluster around a line shows the strength.",
    explanation: "GPA tends to be lower for students with more phone use, so the correlation is negative. The points are widely scattered around that trend rather than close to a line, so the relationship is moderate, not strong.",
    feedback: [
      "A positive correlation slopes upward from left to right; these points drift downward.",
      "The direction is right, but in a strong correlation the points lie close to a line; these are widely scattered.",
      "Correct: the points trend downward, and the wide scatter shows the relationship is moderate rather than strong.",
      "With no correlation the points would show no overall slope; these clearly drift downward."
    ]
  },
  {
    id: "q-correlation-coefficient-1",
    status: "draft",
    term: "correlation-coefficient",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Which of the following correlation coefficients shows the strongest relationship between two variables?",
    choices: ["-0.82", "-0.15", "+0.10", "+0.64"],
    answer: 0,
    choiceRefs: [null, null, null, null],
    shuffle: false,
    hint: "Think about what the plus or minus sign tells you, and what it doesn't.",
    explanation: "Strength is shown by how close the coefficient is to -1 or +1, whatever its sign. At -0.82, this coefficient is farther from zero than any of the others.",
    feedback: [
      "Correct: -0.82 is farthest from zero, so it shows the strongest relationship; the minus sign only shows its direction.",
      "-0.15 is close to zero, so it shows a weak relationship.",
      "+0.10 is very close to zero, so it shows almost no relationship.",
      "+0.64 is a moderate positive relationship, but it is closer to zero than -0.82."
    ]
  },
  {
    id: "q-positive-correlation-1",
    status: "draft",
    term: "positive-correlation",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Which of the following best illustrates a positive correlation?",
    choices: [
      "The more Ines practices piano, the fewer mistakes she makes at recitals.",
      "Neighborhoods with more trees tend to have cooler summer temperatures.",
      "Students' shoe sizes show no relationship to their vocabulary scores.",
      "Students who sleep less each night tend to remember less from class."
    ],
    answer: 3,
    choiceRefs: ["negative-correlation", "negative-correlation", null, "positive-correlation"],
    hint: "For each choice, work out what happens to each variable, one at a time.",
    explanation: "Less sleep goes with less memory, so the two variables move in the same direction. Variables that decrease together form a positive correlation, just as variables that increase together do.",
    feedback: [
      "More practice goes with fewer mistakes, so the variables move in opposite directions, a negative correlation.",
      "More trees go with lower temperatures, so the variables move in opposite directions, a negative correlation.",
      "No relationship between two variables means a correlation near zero, not a positive one.",
      "Correct: sleep and memory decrease together, and variables that move in the same direction form a positive correlation."
    ]
  },
  {
    id: "q-negative-correlation-1",
    status: "draft",
    term: "negative-correlation",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 1,
    stem: "Ms. Okonkwo notices that students with more absences tend to have lower final exam scores. This pattern is an example of",
    choices: ["a positive correlation", "a negative correlation", "a bimodal distribution", "regression toward the mean"],
    answer: 1,
    choiceRefs: ["positive-correlation", "negative-correlation", "bimodal-distribution", "regression-toward-the-mean"],
    hint: "Notice whether the two variables move in the same direction or in opposite directions.",
    explanation: "As absences go up, exam scores tend to go down. When one variable rises as the other falls, the correlation is negative.",
    feedback: [
      "In a positive correlation both variables rise or fall together; here absences rise as scores fall.",
      "Correct: as absences rise, scores tend to fall, so the variables move in opposite directions.",
      "A bimodal distribution describes one variable with two peaks, not a relationship between two variables.",
      "Regression toward the mean is extreme scores being followed by more typical ones, not a relationship between two variables."
    ]
  },
  {
    id: "q-correlation-does-not-equal-causation-1",
    status: "draft",
    term: "correlation-does-not-equal-causation",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "A headline reads \"Eating Breakfast Makes Kids Smarter,\" based on a survey finding that children who eat breakfast earn higher grades. Which of the following best explains the problem with the headline?",
    choices: [
      "The survey shows a relationship, but it can't show that breakfast raises grades.",
      "Grades are a poor measure of intelligence, so the survey found no real relationship.",
      "The relationship actually shows that earning higher grades causes children to eat breakfast.",
      "Surveys cannot be used to find relationships between eating habits and grades."
    ],
    answer: 0,
    choiceRefs: ["correlation-does-not-equal-causation", null, "directionality-problem", "survey"],
    hint: "Ask whether the researchers changed anything or only measured what children already did.",
    explanation: "The survey only measured two existing variables, so it shows a correlation. Without an experiment, it can't show that breakfast causes the higher grades.",
    feedback: [
      "Correct: a survey can show that breakfast and grades are related, but a correlation alone cannot show cause.",
      "Grades may be an imperfect measure, but the survey still found a relationship; the problem is claiming that one variable causes the other.",
      "This also claims cause and effect, just in the other direction; a correlation can't establish either direction of cause.",
      "Surveys can reveal relationships between variables; they just can't show which variable, if any, causes the other."
    ]
  },
  {
    id: "q-directionality-problem-1",
    status: "draft",
    term: "directionality-problem",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 3,
    stem: "Researchers find that teens who report more anxiety also spend more time on social media. Dr. Ahmed argues that social media use increases anxiety, while Dr. Brooks argues that anxious teens turn to social media to cope. Their disagreement best illustrates",
    choices: ["the third variable problem", "regression toward the mean", "the directionality problem", "sampling bias"],
    answer: 2,
    choiceRefs: ["third-variable-problem", "regression-toward-the-mean", "directionality-problem", "sampling-bias"],
    hint: "Both researchers agree the two variables are related; notice what they disagree about.",
    explanation: "Both researchers accept the correlation but disagree about which variable influences the other. Not knowing the direction of influence in a correlation is the directionality problem.",
    feedback: [
      "The third variable problem involves an outside factor causing both variables; here the debate is which of the two variables affects the other.",
      "Regression toward the mean involves extreme scores moving toward average, not a debate about cause.",
      "Correct: the researchers disagree about whether anxiety leads to social media use or social media use leads to anxiety.",
      "Sampling bias is a flaw in how participants are chosen; nothing here suggests the sample was unrepresentative."
    ]
  },
  {
    id: "q-third-variable-problem-1",
    status: "draft",
    term: "third-variable-problem",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 4,
    stem: "A study finds that students with more books at home score higher on reading tests, so a school board plans to mail free books to every family. A psychologist notes that parents who love reading tend to buy more books and also read with their children. Which of the following best identifies the psychologist's concern and what it implies?",
    choices: [
      "Directionality problem; good readers may be asking their parents for more books.",
      "Third variable problem; the study proves parents' reading habits raise scores.",
      "Sampling bias; families who own many books were overrepresented in the study.",
      "Third variable problem; mailing books alone may not raise reading scores."
    ],
    answer: 3,
    choiceRefs: ["directionality-problem", "third-variable-problem", "sampling-bias", "third-variable-problem"],
    hint: "The psychologist names a factor that could affect both book ownership and reading scores.",
    explanation: "Parents' love of reading may lead both to more books at home and to higher scores, making it a third variable. If so, mailing books won't supply what actually raised scores, so the plan may not work.",
    feedback: [
      "Reverse causation is possible, but the psychologist describes a separate factor, parents' reading habits, that could drive both variables.",
      "This names the right problem but overclaims: a correlational study can't prove that parents' habits cause higher scores either.",
      "Nothing suggests the sample was unrepresentative; the concern is an outside factor linked to both variables.",
      "Correct: parents' reading habits may drive both books and scores, so adding books alone may not raise scores."
    ]
  },
  {
    id: "q-generalization-1",
    status: "draft",
    term: "generalization",
    ced: ["0.5"], groups: ["statistics"],
    difficulty: 2,
    stem: "Dr. Nakamura tests a new study technique with 40 volunteers from one elite private university and finds that it improves their exam scores. Which of the following conclusions is most appropriate?",
    choices: [
      "The technique will improve exam scores for all high school and college students.",
      "The technique may help similar students but may not help all students.",
      "The technique does not work for students at other kinds of schools.",
      "The results are meaningless because the study used volunteers."
    ],
    answer: 1,
    choiceRefs: ["generalization", "generalization", null, "sampling-bias"],
    hint: "Consider who was in the sample and how much they resemble students everywhere.",
    explanation: "The sample came from one elite university, so it may not represent students in general. The results apply with confidence only to students like those studied until other groups are tested.",
    feedback: [
      "The sample came from one elite university, so it can't support a claim about all students everywhere.",
      "Correct: results from one elite university may apply to similar students, but generalizing further requires a broader sample.",
      "The study didn't test other schools, so it gives no evidence that the technique fails there either.",
      "Volunteer samples limit generalization, but the results still tell us something about students like these."
    ]
  },
  // sampling
  {
    id: "q-sample-1",
    status: "draft",
    term: "sample",
    ced: ["0.6"], groups: ["sampling"],
    difficulty: 1,
    stem: "Dr. Ferreira wants to learn how much homework Ohio high school students do each night. She surveys 500 students from 25 Ohio high schools. In this study, the 500 students are the",
    choices: ["sample", "population", "control group", "independent variable"],
    answer: 0,
    choiceRefs: ["sample", "population", "control-group", "independent-variable"],
    hint: "Ask whether the 500 students are everyone Dr. Ferreira wants to learn about or only the ones she studied.",
    explanation: "Dr. Ferreira wants to learn about all Ohio high school students, the population. The 500 students she actually surveys are the sample drawn from that population.",
    feedback: [
      "Correct: the 500 students actually surveyed are the sample drawn from the larger population.",
      "The population is everyone she wants to learn about, all Ohio high school students, not just the 500 she surveyed.",
      "A control group is a comparison group in an experiment; this survey doesn't compare treatments.",
      "An independent variable is a factor the researcher changes; the students are participants, not a variable."
    ]
  },
  {
    id: "q-population-1",
    status: "draft",
    term: "population",
    ced: ["0.6"], groups: ["sampling"],
    difficulty: 2,
    stem: "Dr. Owusu randomly selects 200 of the 4,000 nurses employed by a hospital system to complete a survey about burnout. Which group is the population in this study?",
    choices: [
      "The 200 nurses who completed the survey",
      "All nurses working in the country",
      "All 4,000 nurses employed by the hospital system",
      "The nurses who report high levels of burnout"
    ],
    answer: 2,
    choiceRefs: ["sample", null, "population", null],
    hint: "Ask which group the survey's results are meant to describe.",
    explanation: "Dr. Owusu drew her sample from the 4,000 nurses in the hospital system, so they are the population. Nurses outside that system had no chance of being selected.",
    feedback: [
      "The 200 surveyed nurses are the sample, the smaller group drawn from the population.",
      "Nurses outside this hospital system had no chance of being chosen, so they aren't the population the sample represents.",
      "Correct: the sample was drawn from all 4,000 nurses in the hospital system, so they form the population.",
      "Burnout is what's being measured, not how the population is defined; the population includes nurses at every burnout level."
    ]
  },
  {
    id: "q-representative-sample-1",
    status: "draft",
    term: "representative-sample",
    ced: ["0.6"], groups: ["sampling"],
    difficulty: 3,
    stem: "Dr. Lindqvist wants to study the exercise habits of adults in a city where 30% of adults are over age 60. Which of the following samples would be most representative?",
    choices: [
      "500 adults surveyed at the city's largest fitness center",
      "2,000 adults who answer an online poll on a popular fitness website",
      "500 adults over age 60 picked at random from city records",
      "500 adults picked at random from a list of all adult residents"
    ],
    answer: 3,
    choiceRefs: ["convenience-sampling", "sampling-bias", null, "representative-sample"],
    hint: "A larger sample is not automatically a better match for the population.",
    explanation: "Choosing at random from a list of all adult residents gives every adult an equal chance of selection, so the sample should resemble the city, including about 30% over age 60. The other samples overrepresent certain groups.",
    feedback: [
      "Gym members probably exercise more than most adults, so this sample would overstate the city's exercise habits.",
      "A large online poll still draws only people who visit fitness sites and choose to answer, so it is not representative.",
      "Random selection helps, but limiting the sample to adults over 60 leaves out the 70% of adults who are younger.",
      "Correct: random selection from all adult residents gives every adult an equal chance, so the sample should resemble the city."
    ]
  },
  {
    id: "q-random-sampling-1",
    status: "draft",
    term: "random-sampling",
    ced: ["0.6", "0.3"], groups: ["experimental-design", "sampling"],
    difficulty: 3,
    stem: "Which of the following best describes the difference between random sampling and random assignment?",
    choices: [
      "Random sampling reduces confounding variables, while random assignment helps results generalize.",
      "Random sampling decides who is in a study, while random assignment decides each person's group.",
      "Random sampling is used only in experiments, while random assignment is used only in surveys.",
      "Random sampling requires a large population, while random assignment requires a small one."
    ],
    answer: 1,
    choiceRefs: ["random-assignment", "random-sampling", null, null],
    hint: "Think about which procedure happens first, before a study has any participants.",
    explanation: "Random sampling chooses participants from the population, which helps results generalize. Random assignment places those participants into experimental or control groups, which helps control confounding variables.",
    feedback: [
      "This reverses the two: random sampling helps results generalize, and random assignment helps control confounding variables.",
      "Correct: random sampling selects participants from the population; random assignment divides them into experimental and control groups.",
      "Random assignment is used in experiments, while random sampling can be used in experiments, surveys, and other designs.",
      "Neither depends on population size; they differ in purpose, choosing participants versus placing them in groups."
    ]
  },
  {
    id: "q-convenience-sampling-1",
    status: "active",
    term: "convenience-sampling",
    ced: ["0.6"], groups: ["sampling"],
    difficulty: 1,
    stem: "For a class project on teen sleep habits, Mia surveys all 28 students in her own first-period class. Mia's method of choosing participants is",
    choices: ["convenience sampling", "random sampling", "random assignment", "a case study"],
    answer: 0,
    choiceRefs: ["convenience-sampling", "random-sampling", "random-assignment", "case-study"],
    hint: "Ask whether every teen had an equal chance of being picked.",
    explanation: "Mia surveyed a group she already sees every day, not one in which every teen had an equal chance. That is convenience sampling, and her class may not represent teens in general.",
    feedback: [
      "Correct: Mia chose the people who were easiest for her to reach, which is convenience sampling.",
      "Random sampling gives every member of the population an equal chance of being chosen; most teens had no chance here.",
      "Random assignment places participants into experimental groups; Mia is choosing who participates, not assigning groups.",
      "A case study examines one person or group in depth; Mia is surveying 28 students about one topic."
    ]
  },
  {
    id: "q-sampling-bias-1",
    status: "draft",
    term: "sampling-bias",
    ced: ["0.6"], groups: ["sampling"],
    difficulty: 4,
    stem: "A radio host asks listeners to call in and say whether they support a new city curfew. Of 600 callers, 82% oppose it, and the host announces that most city residents oppose the curfew. Which of the following is the most serious problem with this conclusion?",
    choices: [
      "A sample of 600 people is too small to represent a whole city.",
      "The callers were not randomly assigned to a control group.",
      "People who chose to call may differ from residents who did not.",
      "The host should have reported the median instead of a percentage."
    ],
    answer: 2,
    choiceRefs: ["sample", "random-assignment", "sampling-bias", "median"],
    hint: "Consider who decided which residents ended up in the sample.",
    explanation: "Listeners chose themselves, and people with strong feelings, or people who listen to that station, are more likely to call. The sample may not represent city residents, which is sampling bias.",
    feedback: [
      "A well-chosen sample of 600 can represent a city; the problem is how these callers were selected, not how many there were.",
      "Random assignment applies to experiments with groups; this is a poll, and its problem is how participants were selected.",
      "Correct: callers chose themselves, and people with strong opinions or who hear this show may not match residents overall.",
      "A percentage is a reasonable way to report poll results; the problem lies in who answered."
    ]
  },
  // ethics
  {
    id: "q-institutional-review-1",
    status: "active",
    term: "institutional-review",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 2,
    stem: "Dr. Abara plans a study in which participants receive mild electric shocks. Before she can recruit anyone, she sends her plan to a group at her university that includes professors, a nurse, and a lawyer. They tell her to lower the strongest shock. This step is an example of",
    choices: ["peer review", "informed consent", "confidentiality", "institutional review"],
    answer: 3,
    choiceRefs: ["peer-review", "informed-consent", "confidentiality", "institutional-review"],
    hint: "Notice who is making the decision and when it happens.",
    explanation: "A committee looks over the plan before the study begins, to protect the people who will take part. That is institutional review.",
    feedback: [
      "In peer review, experts in the field evaluate a finished study before it's published; here the study hasn't started.",
      "Informed consent comes from participants agreeing to take part; no one has been recruited yet.",
      "Confidentiality means keeping participants' information private; this group is judging the study's risks.",
      "Correct: a committee checked the plan for risks to participants before the study could begin."
    ]
  },
  {
    id: "q-informed-consent-1",
    status: "draft",
    term: "informed-consent",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 3,
    stem: "Dr. Varga recruits adult volunteers for a memory study. He tells them only that they will \"take a few memory tests,\" without mentioning that they will also drink a strong caffeinated beverage that can cause jitteriness. Which ethical requirement has Dr. Varga most clearly failed to meet?",
    choices: ["Informed consent", "Protection from harm", "Confidentiality", "Debriefing"],
    answer: 0,
    choiceRefs: ["informed-consent", "protection-from-harm", "confidentiality", "debriefing"],
    hint: "Focus on what participants knew at the moment they agreed to take part.",
    explanation: "Participants agreed without being told about the caffeinated drink or its possible side effects. Informed consent requires telling participants what a study involves, including its risks, before they agree.",
    feedback: [
      "Correct: participants agreed without knowing about the drink or its side effects, so their consent wasn't informed.",
      "Jitteriness is a mild risk; the clearer failure is that participants agreed without being told about it.",
      "Confidentiality concerns keeping participants' information private; nothing suggests their data were shared.",
      "Debriefing happens after a study; the failure here happened before participants agreed to take part."
    ]
  },
  {
    id: "q-informed-assent-1",
    status: "draft",
    term: "informed-assent",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 4,
    stem: "Dr. Lee plans a study of math anxiety with 9-year-old students and has received signed consent forms from each child's parent. Which additional step is most needed to meet ethical guidelines?",
    choices: [
      "Having each child sign a legal consent form in place of the parent's form",
      "Explaining the study simply to each child and asking whether they agree",
      "Keeping the children unaware of the study's purpose so they behave naturally",
      "Asking each child's teacher to sign a second consent form for the school"
    ],
    answer: 1,
    choiceRefs: ["informed-consent", "informed-assent", "deception", null],
    hint: "The parents have agreed, so think about whose agreement is still missing.",
    explanation: "Children can't give legal consent, so a parent consents for them. Researchers must still explain the study in terms the child understands and get the child's own agreement, which is informed assent.",
    feedback: [
      "Children can't legally give consent, so their signature can't replace the parent's; they give assent alongside it.",
      "Correct: researchers must also get the child's own agreement, in words the child understands, which is informed assent.",
      "Hiding the purpose would be deception, which isn't needed here and would itself require justification and debriefing.",
      "A school may need to approve the study, but that doesn't replace the child's own agreement to take part."
    ]
  },
  {
    id: "q-protection-from-harm-1",
    status: "draft",
    term: "protection-from-harm",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 3,
    stem: "Which of the following best illustrates a researcher's effort to protect participants from harm?",
    choices: [
      "Dr. Ruiz stores each survey in a locked file with no names attached.",
      "Dr. Bauer later tells participants that the \"other participant\" was an actor.",
      "Dr. Kaplan explains the study's risks before participants agree to join.",
      "Dr. Ito ends a stressful task early for anyone upset and offers counseling."
    ],
    answer: 3,
    choiceRefs: ["anonymity", "debriefing", "informed-consent", "protection-from-harm"],
    hint: "Name the ethical principle that each researcher's action shows.",
    explanation: "Ending a stressful task early and offering counseling directly reduce psychological risk to participants. The other choices show anonymity, debriefing, and informed consent.",
    feedback: [
      "Locking unnamed surveys protects anonymity and privacy, a different principle from limiting physical or emotional risk.",
      "Revealing that a confederate was used is debriefing, which explains deception after the study.",
      "Explaining risks before people agree is informed consent; it informs participants but doesn't itself reduce the risks.",
      "Correct: stopping a stressful task early and offering counseling directly reduces the psychological harm participants face."
    ]
  },
  {
    id: "q-confidentiality-1",
    status: "draft",
    term: "confidentiality",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 5,
    stem: "Dr. Moreau interviews 30 adults about past drug use. She writes each person's name on their interview notes so she can schedule follow-up interviews, keeps the notes in a locked cabinet, and publishes only group results. Which of the following statements about her procedures is most accurate?",
    choices: [
      "She protected anonymity, because no names appear in the published results.",
      "She violated confidentiality, because she recorded each participant's name.",
      "She protected confidentiality, but participants' responses were not anonymous.",
      "She protected anonymity and confidentiality, so consent was not required."
    ],
    answer: 2,
    choiceRefs: ["anonymity", "confidentiality", "confidentiality", "informed-consent"],
    hint: "Ask whether Dr. Moreau herself can tell which notes belong to which person.",
    explanation: "Dr. Moreau knows whose responses are whose, so the data are not anonymous. By locking the notes and publishing only group results, she keeps that information private, which is confidentiality.",
    feedback: [
      "Leaving names out of published results isn't anonymity; Dr. Moreau can still link each response to a person.",
      "Researchers may record names when they need them; confidentiality means keeping that information private, which she did.",
      "Correct: she knows who said what, so responses aren't anonymous, but she keeps that information private.",
      "The responses aren't anonymous, and no privacy safeguard removes the need for informed consent."
    ]
  },
  {
    id: "q-anonymity-1",
    status: "draft",
    term: "anonymity",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 2,
    stem: "A school counselor wants honest answers on a survey about vaping. Which procedure would best ensure that students' responses are anonymous?",
    choices: [
      "Students put unsigned surveys in a sealed box, with no names or ID numbers.",
      "Students write their names on surveys, and the counselor promises not to share them.",
      "Students sign a form agreeing to take part before they receive the survey.",
      "Students learn the survey's true purpose after they turn it in."
    ],
    answer: 0,
    choiceRefs: ["anonymity", "confidentiality", "informed-consent", "debriefing"],
    hint: "Suppose the counselor wanted to look up one student's answers. What would happen under each procedure?",
    explanation: "With no names or ID numbers collected, no one can link a survey to the student who completed it. That is anonymity, and it encourages honest answers about sensitive behavior.",
    feedback: [
      "Correct: without names or ID numbers, no one can link a response to a student, so the responses are anonymous.",
      "A promise not to share names protects confidentiality, but the counselor can still link each answer to a student.",
      "Signing an agreement to participate is informed consent; it doesn't keep answers from being linked to students.",
      "Explaining a study's purpose afterward is debriefing; it doesn't keep responses from being traced to students."
    ]
  },
  {
    id: "q-deception-1",
    status: "draft",
    term: "deception",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 3,
    stem: "Dr. Sato tells participants they are in a study of visual perception, but the study actually tests whether people conform to a group's wrong answers. Her institutional review board approves the study. Which of the following best explains why this deception can be allowed?",
    choices: [
      "Deception is allowed in any study whose adult participants have signed consent forms.",
      "Knowing the real purpose would change behavior, and participants will be debriefed.",
      "Deception is allowed as long as the study's results are kept confidential.",
      "Studies of conformity involve no risk, so ethical rules about deception don't apply."
    ],
    answer: 1,
    choiceRefs: ["informed-consent", "deception", "confidentiality", null],
    hint: "Think about what would happen to the results if participants knew the study was about conformity.",
    explanation: "If participants knew the study tested conformity, they might resist going along with the group, ruining the results. Deception is allowed when it is necessary for valid results and is followed by debriefing.",
    feedback: [
      "Consent is required, but it doesn't by itself permit deception; deception must also be necessary and followed by debriefing.",
      "Correct: knowing the real purpose would change how people act, and debriefing afterward reveals the deception.",
      "Confidentiality protects participants' information, but it doesn't justify misleading them about a study's purpose.",
      "Conformity studies can cause stress or embarrassment, and rules about deception apply to every study."
    ]
  },
  {
    id: "q-debriefing-1",
    status: "draft",
    term: "debriefing",
    ced: ["0.7"], groups: ["ethics"],
    difficulty: 1,
    stem: "At the end of a study, Dr. Ndiaye tells each participant that the \"other student\" who gave wrong answers was a member of the research team, explains the study's real goal, and answers questions. Dr. Ndiaye is",
    choices: ["obtaining informed consent", "conducting institutional review", "protecting anonymity", "debriefing participants"],
    answer: 3,
    choiceRefs: ["informed-consent", "institutional-review", "anonymity", "debriefing"],
    hint: "Notice when this conversation takes place.",
    explanation: "Explaining a study's real purpose and any deception after participation ends is debriefing.",
    feedback: [
      "Informed consent happens before a study begins, when participants learn what it involves and agree to take part.",
      "Institutional review is a committee's approval of a study before it starts, not a conversation with participants afterward.",
      "Anonymity means responses can't be linked to participants; this conversation reveals the study's purpose instead.",
      "Correct: explaining the study's real goal and the use of a confederate after the study ends is debriefing."
    ]
  },
  {
    id: "q-peer-review-1",
    status: "draft",
    term: "peer-review",
    ced: ["0.7", "0.2"], groups: ["research-methods", "ethics"],
    difficulty: 3,
    stem: "Which of the following statements about peer review is most accurate?",
    choices: [
      "It guarantees that a published finding will replicate in later studies.",
      "It is done by an institutional review board before a study begins.",
      "It helps experts catch flaws, but published findings can still be wrong.",
      "It requires researchers to repeat their own study before they can publish it."
    ],
    answer: 2,
    choiceRefs: ["replication", "institutional-review", "peer-review", "replication"],
    hint: "Consider what reviewers can and cannot check when they read a finished study.",
    explanation: "In peer review, other experts evaluate a study before it is published and can catch flaws. Reviewers can't rerun the study, though, so published findings still need replication.",
    feedback: [
      "Reviewers judge the study as written but can't rerun it; only replication shows whether a finding holds up.",
      "Institutional review approves a study's ethics before it begins; peer review evaluates the finished study before publication.",
      "Correct: other experts screen a study for flaws before publication, but replication is still needed to confirm findings.",
      "Repeating a study is replication, usually done by other researchers; peer review is experts evaluating the submitted work."
    ]
  },

  // ===== Neuroscience =====
  // heredity
  {
    id: "q-heredity-1",
    status: "active",
    term: "heredity",
    ced: ["1.1.A.1.i"], groups: ["heredity"],
    difficulty: 1,
    stem: "Which of the following observations is best explained by heredity?",
    choices: [
      "A girl who moves to Brazil soon speaks Portuguese like her classmates.",
      "Two unrelated foster brothers both learn to cook from their foster father.",
      "A boy adopted at birth is color-blind, as his biological grandfather is.",
      "Students at a school with a daily reading hour finish more books each year."
    ],
    answer: 2,
    choiceRefs: ["nurture", "nurture", "heredity", "nurture"],
    hint: "Look for a similarity that a shared home, school, or teacher can't explain.",
    explanation: "Heredity is the passing of traits through genes. The boy never lived with his biological grandfather, so living together can't explain why both are color-blind.",
    feedback: [
      "Speaking a particular language comes from hearing and using it, so this shows the environment's influence, not genes.",
      "The brothers share a home but not genes, so their cooking skill comes from what they were taught.",
      "Correct: the boy didn't grow up with his biological family, so the shared trait points to genes passed down from them.",
      "A school schedule is part of the environment; nothing here was passed from parents to children through genes."
    ]
  },
  {
    id: "q-nature-1",
    status: "active",
    term: "nature",
    ced: ["1.1.A.1.i"], groups: ["heredity"],
    difficulty: 2,
    stem: "Two psychologists disagree about why some children are shy. Dr. Okafor says shyness comes mostly from nature, while Dr. Lund says it comes mostly from nurture. Which finding would best support Dr. Okafor?",
    choices: [
      "Adopted children's shyness closely matches that of the parents who raise them.",
      "Identical twins raised in different homes have very similar levels of shyness.",
      "Children become less shy after a year in a preschool with lots of group play.",
      "Shyness is more common in countries where parents praise children for being quiet."
    ],
    answer: 1,
    choiceRefs: ["nurture", "nature", "nurture", "nurture"],
    hint: "Ask which similarity couldn't have come from how the children were raised.",
    explanation: "The nature side credits genes and inborn characteristics. Identical twins raised apart share their genes but not their homes, so strong similarity between them points to nature.",
    feedback: [
      "Adopted children don't share genes with the parents who raise them, so this match would support nurture and Dr. Lund.",
      "Correct: the twins share genes but not homes, so their similarity points to inborn influences, the nature side.",
      "A change that follows a preschool experience points to the environment, which supports Dr. Lund.",
      "What parents praise is part of culture and family life, so this supports the nurture side."
    ]
  },
  {
    id: "q-nurture-1",
    status: "active",
    term: "nurture",
    ced: ["1.1.A.1.ii"], groups: ["heredity"],
    difficulty: 2,
    stem: "Identical twins Anjali and Meera were adopted by different families as babies. Anjali's parents, both musicians, gave her daily violin lessons, and she now performs in concerts. Meera's family had no instruments, and she has never played one. The difference in the sisters' violin skill is best explained by",
    choices: ["nurture", "heredity", "natural selection", "genetic predisposition"],
    answer: 0,
    choiceRefs: ["nurture", "heredity", "natural-selection", "genetic-predisposition"],
    hint: "Ask what the twins share and what they don't.",
    explanation: "Identical twins have the same genes, so a difference between them must come from something else. Anjali's lessons and musical home are environmental influences, or nurture.",
    feedback: [
      "Correct: the sisters have the same genes but had very different homes and training, so the difference comes from their environments.",
      "Identical twins inherit the same genes, so heredity can't explain why their skills are so different.",
      "Natural selection changes how common inherited traits are over many generations; it doesn't explain a difference between two sisters.",
      "Any inherited tendency toward music would be the same in both twins, so it can't account for the difference between them."
    ]
  },
  {
    id: "q-genetic-predisposition-1",
    status: "active",
    term: "genetic-predisposition",
    ced: ["1.1.A.1.i"], groups: ["heredity"],
    difficulty: 3,
    stem: "Depression runs in Tomasz's family: his mother, a grandmother, and two uncles have all had it. After a year of severe stress, Tomasz develops depression. His sister Ola, who had a calmer year, does not. Which of the following best explains the siblings' different outcomes?",
    choices: [
      "Ola must not have inherited the risk, or she would also have developed depression.",
      "Tomasz's stress was the only cause, because genes don't affect mental disorders.",
      "Genes made depression certain for both siblings, and stress only sets the date.",
      "Inherited risk makes depression more likely, but experiences also play a part."
    ],
    answer: 3,
    choiceRefs: ["genetic-predisposition", "nurture", "heredity", "genetic-predisposition"],
    hint: "Consider whether a higher risk is the same thing as a sure outcome.",
    explanation: "Depression running in the family suggests a genetic predisposition: a greater chance of depression, not a certainty. Experiences such as severe stress help determine whether the condition develops.",
    feedback: [
      "Ola may well have inherited the same risk. A predisposition isn't a guarantee, so someone can carry the risk and never develop depression.",
      "Genes do affect the risk of many disorders, including depression; stress and inherited risk can work together.",
      "An inherited risk never makes depression certain; Ola may go her whole life without developing it.",
      "Correct: a genetic predisposition raises the chance of a condition without making it certain, and stress can affect whether it appears."
    ]
  },
  {
    id: "q-natural-selection-1",
    status: "active",
    term: "natural-selection",
    ced: ["1.1.A.2"], groups: ["heredity"],
    difficulty: 3,
    stem: "Dr. Halvorsen argues that disgust at the smell of rotting food became common in humans through natural selection. Which of the following statements best matches her argument?",
    choices: [
      "Early humans learned from illness to avoid rotting food and taught this to their children.",
      "Early humans developed disgust because they needed it, then passed on the new trait.",
      "Early humans born with stronger disgust got sick less often and left more children.",
      "Early humans decided that only people with strong disgust should have children."
    ],
    answer: 2,
    choiceRefs: ["nurture", "natural-selection", "natural-selection", "eugenics"],
    hint: "For each statement, ask how the trait would get from one generation to the next.",
    explanation: "In natural selection, people already differ in an inherited trait. Those whose version helps them survive and reproduce leave more children, so over generations the trait becomes more common.",
    feedback: [
      "Teaching passes on knowledge through the environment. Natural selection works on traits that are inherited.",
      "Needing a trait doesn't create it. Natural selection acts on inherited differences that already exist among people.",
      "Correct: an inherited difference helped some people survive and have more children, so the trait became more common over generations.",
      "Natural selection isn't a plan or a decision; controlling who may have children is the idea behind eugenics."
    ]
  },
  {
    id: "q-eugenics-1",
    status: "active",
    term: "eugenics",
    ced: ["1.1.A.2"], groups: ["heredity"],
    difficulty: 3,
    stem: "In a history class, Beatriz reads a 1920s pamphlet that supports eugenics. Which of the following best explains why psychologists today reject the pamphlet's ideas?",
    choices: [
      "They misuse ideas about heredity to justify discrimination and ignore environment.",
      "They depend on natural selection, which researchers have since shown to be false.",
      "They say genes can affect behavior, which twin studies have shown to be impossible.",
      "They give too much credit to upbringing and too little to the genes a child inherits."
    ],
    answer: 0,
    choiceRefs: ["eugenics", "natural-selection", "twin-studies", "nurture"],
    hint: "Think about what eugenics said caused people's problems, and what that left out.",
    explanation: "Eugenics claimed to improve the population by controlling who could have children. It blamed genes for problems shaped by environment and was used to discriminate against poor people, people with disabilities, and minority groups.",
    feedback: [
      "Correct: eugenics treated the effects of poverty and unequal schooling as genetic, then used that claim to take away people's rights.",
      "Natural selection is well supported; the problem is that eugenics misused such ideas to control and harm people.",
      "Twin studies suggest that genes do influence many traits; the error was treating social conditions as purely genetic.",
      "This is backward: eugenics credits genes for nearly everything and leaves out upbringing, schooling, and opportunity."
    ]
  },
  {
    id: "q-twin-studies-1",
    status: "active",
    term: "twin-studies",
    ced: ["1.1.A.3"], groups: ["heredity"],
    difficulty: 5,
    stem: "Dr. Zielinski measured two traits in pairs of twins who grew up together. On the graph, a higher number means that the twins in a pair were more alike. Which conclusion is best supported by the graph?",
    figure: {
      type: "bar",
      title: "How alike twins are on two traits",
      alt: "Bar graph of twin similarity. Sociability: identical twins 0.52, fraternal twins 0.24. Music preference: identical twins 0.46, fraternal twins 0.45.",
      x: { label: "Trait" },
      y: { label: "Similarity (correlation)", min: 0, max: 0.8, step: 0.2, decimals: 2 },
      categories: ["Sociability", "Music preference"],
      series: [
        { name: "Identical twins", values: [0.52, 0.46] },
        { name: "Fraternal twins", values: [0.24, 0.45] }
      ],
      showValues: true
    },
    choices: [
      "Genes seem to influence both traits equally, since identical twins were alike on both.",
      "Genes seem to influence sociability more than they influence music preference.",
      "Environment has no influence on sociability, since identical twins were the most alike.",
      "Music preference is mostly inherited, since both kinds of twins were about as alike."
    ],
    answer: 1,
    choiceRefs: ["twin-studies", "twin-studies", "nurture", "heredity"],
    hint: "For each trait, compare the gap between identical and fraternal twins.",
    explanation: "Identical twins share all their genes, and fraternal twins share about half. When genes matter, identical twins should be more alike. That gap is large for sociability (0.52 and 0.24) and almost zero for music preference (0.46 and 0.45).",
    feedback: [
      "Compare the two kinds of twins: fraternal twins were just as alike on music preference, so genes explain little there.",
      "Correct: identical twins were much more alike than fraternal twins only on sociability, the pattern expected when genes matter.",
      "Identical twins' similarity was only 0.52. If genes were everything, their scores would match almost perfectly.",
      "Equal similarity points away from genes: identical twins share more genes, yet were no more alike than fraternal twins."
    ]
  },
  {
    id: "q-family-studies-1",
    status: "active",
    term: "family-studies",
    ced: ["1.1.A.3"], groups: ["heredity"],
    difficulty: 4,
    stem: "Dr. Wojcik records how common a disorder is among the relatives of people who have it:\n\nBrothers and sisters: 9%\nFirst cousins: 2%\nGeneral population: 1%\n\nWhich of the following conclusions is most appropriate?",
    choices: [
      "The results show that genes cause the disorder, because siblings had the highest rate.",
      "The results rule out a genetic influence, because 91% of siblings lack the disorder.",
      "The results show that the disorder is learned, because siblings grow up together.",
      "The results fit a genetic influence, but siblings also share more of their surroundings."
    ],
    answer: 3,
    choiceRefs: ["heredity", "genetic-predisposition", "nurture", "family-studies"],
    hint: "Siblings have more than one thing in common.",
    explanation: "The rate climbs as relatives share more genes, which fits a genetic influence. But siblings usually share a home as well, and a family study can't tell the two apart. Twin and adoption studies help do that.",
    feedback: [
      "Siblings usually grow up in the same home, so their higher rate could also reflect shared experiences.",
      "A genetic influence can raise risk without making a disorder certain; 9% is far above the general rate of 1%.",
      "Growing up together is one possible reason, but siblings also share more genes than cousins do.",
      "Correct: risk rises with shared genes, but close relatives usually share homes and habits too, so family studies can't separate the two."
    ]
  },
  {
    id: "q-adoption-studies-1",
    status: "active",
    term: "adoption-studies",
    ced: ["1.1.A.3"], groups: ["heredity"],
    difficulty: 2,
    stem: "Dr. Adeyemi wants to know whether children's reading ability depends more on inherited genes or on the home they grow up in. She has reading scores for 300 children raised since birth by parents who are not related to them, and for both of each child's families. Which plan makes the best use of these scores?",
    choices: [
      "Compare how alike identical twins are in reading with how alike fraternal twins are.",
      "Compare each child's reading with that of the birth parents and the parents at home.",
      "Count how often reading problems appear in each child's siblings, cousins, and aunts.",
      "Study the strongest reader in the group closely for several years to see what helped."
    ],
    answer: 1,
    choiceRefs: ["twin-studies", "adoption-studies", "family-studies", "case-study"],
    hint: "Decide which two influences the plan has to pull apart, then see which plan can do that with these children.",
    explanation: "Children raised by unrelated parents get their genes from one couple and their home environment from another. Comparing the children with both couples, as adoption studies do, helps separate the two influences.",
    feedback: [
      "That is a twin study, which needs many pairs of both kinds of twins, not children raised by unrelated parents.",
      "Correct: these children got their genes from one set of parents and their home from another, so the comparison separates the two.",
      "That is a family study. It leaves out the parents who raised the children, so it ignores the home.",
      "That is a case study. One child's story can't show whether genes or homes matter more in general."
    ]
  },
  // neurons
  {
    id: "q-central-nervous-system-1",
    status: "active",
    term: "central-nervous-system",
    ced: ["1.2.A.1"], groups: ["neurons"],
    difficulty: 1,
    stem: "Which of the following injuries damages the central nervous system?",
    choices: [
      "A deep cut to the palm severs a nerve in the hand.",
      "A broken arm crushes a nerve near the elbow.",
      "A burn destroys touch receptors in the fingertips.",
      "A bike crash bruises a rider's spinal cord."
    ],
    answer: 3,
    choiceRefs: ["peripheral-nervous-system", "peripheral-nervous-system", "peripheral-nervous-system", "central-nervous-system"],
    hint: "Only two structures make up the central nervous system.",
    explanation: "The central nervous system is the brain and spinal cord. Nerves and receptors in the hands and arms are outside it.",
    feedback: [
      "Nerves in the hand lie outside the brain and spinal cord, so they belong to the peripheral nervous system.",
      "A nerve near the elbow is outside the brain and spinal cord, so this injury affects the peripheral nervous system.",
      "Receptors in the fingertips send messages toward the central nervous system, but they aren't part of it.",
      "Correct: the central nervous system is the brain and spinal cord, so a bruised spinal cord is damage to it."
    ]
  },
  {
    id: "q-peripheral-nervous-system-1",
    status: "active",
    term: "peripheral-nervous-system",
    ced: ["1.2.A.2"], groups: ["neurons"],
    difficulty: 2,
    stem: "After a motorcycle accident, scans show that Lamar's brain and spinal cord are unharmed. Even so, he can't feel anything in his left hand, can't move its fingers, and no longer sweats there. The damage is most likely in Lamar's",
    choices: ["peripheral nervous system", "central nervous system", "parasympathetic nervous system", "endocrine system"],
    answer: 0,
    choiceRefs: ["peripheral-nervous-system", "central-nervous-system", "parasympathetic-nervous-system", "endocrine-system"],
    hint: "Think about what connects the hand to the parts that were scanned.",
    explanation: "Messages between the hand and the spinal cord travel along peripheral nerves. Losing feeling, movement, and sweating in one hand, with the brain and spinal cord unharmed, points to those nerves.",
    feedback: [
      "Correct: nerves between the spinal cord and the hand carry feeling in and commands out, and they are peripheral.",
      "The central nervous system is the brain and spinal cord, and the scans show that both are unharmed.",
      "This division calms the body after arousal. Damage to it alone wouldn't take away feeling and finger movement.",
      "The endocrine system sends hormones through the blood; it doesn't carry touch from the hand or move the fingers."
    ]
  },
  {
    id: "q-autonomic-nervous-system-1",
    status: "active",
    term: "autonomic-nervous-system",
    ced: ["1.2.A.2.i"], groups: ["neurons"],
    difficulty: 4,
    stem: "Zainab has a rare condition. Her heart doesn't speed up when she is frightened, and it doesn't slow down when she rests. She has no trouble walking, writing, or feeling objects. Which part of the nervous system best accounts for all of her symptoms?",
    choices: [
      "The sympathetic nervous system",
      "The parasympathetic nervous system",
      "The autonomic nervous system",
      "The somatic nervous system"
    ],
    answer: 2,
    choiceRefs: ["sympathetic-nervous-system", "parasympathetic-nervous-system", "autonomic-nervous-system", "somatic-nervous-system"],
    hint: "Zainab has two different heart problems. Find the part that covers both.",
    explanation: "The sympathetic division speeds up the heart, and the parasympathetic division slows it. Zainab has trouble with both, so the best answer is the system that includes both divisions: the autonomic nervous system.",
    feedback: [
      "A sympathetic problem could explain why her heart doesn't speed up, but not why it fails to slow down at rest.",
      "A parasympathetic problem could explain why her heart doesn't slow down, but not why it fails to speed up.",
      "Correct: both speeding up and slowing down the heart are involuntary, and the autonomic nervous system handles both.",
      "The somatic nervous system runs voluntary movements such as walking and writing, which Zainab can do normally."
    ]
  },
  {
    id: "q-sympathetic-nervous-system-1",
    status: "active",
    term: "sympathetic-nervous-system",
    ced: ["1.2.A.2.i"], groups: ["neurons"],
    difficulty: 1,
    stem: "As Diego walks up to take the final penalty kick, his pupils widen, his mouth goes dry, and his heart starts to pound. Which part of the nervous system is most directly producing these changes?",
    choices: ["Parasympathetic", "Sympathetic", "Somatic", "Central"],
    answer: 1,
    choiceRefs: ["parasympathetic-nervous-system", "sympathetic-nervous-system", "somatic-nervous-system", "central-nervous-system"],
    hint: "Ask whether Diego's body is gearing up or settling down.",
    explanation: "A pounding heart, wide pupils, and a dry mouth are signs of fight or flight. The sympathetic nervous system produces them.",
    feedback: [
      "The parasympathetic division does the opposite: it slows the heart and calms the body after the stress has passed.",
      "Correct: the sympathetic division prepares the body for action under stress, with a faster heartbeat and wider pupils.",
      "The somatic nervous system will move Diego's leg for the kick, but it doesn't control his heartbeat or pupils.",
      "The brain notices the pressure, but the nerves that carry the signals out to the heart and eyes aren't in the central nervous system."
    ]
  },
  {
    id: "q-parasympathetic-nervous-system-1",
    status: "active",
    term: "parasympathetic-nervous-system",
    ced: ["1.2.A.2.i"], groups: ["neurons"],
    difficulty: 3,
    stem: "Chidi wore a heart-rate monitor before, during, and after giving a speech. Based on the graph, which part of his nervous system was most responsible for the change from minute 15 to minute 30?",
    figure: {
      type: "line",
      title: "Chidi's heart rate",
      alt: "Line graph of heart rate over 30 minutes. It stays near 72 beats per minute until minute 5, climbs to 115 by minute 15, then falls to 72 by minute 30. The speech lasts from minute 5 to minute 15.",
      x: { label: "Time (minutes)", min: 0, max: 30, step: 5 },
      y: { label: "Heart rate (beats per minute)", min: 40, max: 120, step: 20 },
      series: [
        { name: "Heart rate", points: [[0, 72], [5, 74], [10, 112], [15, 115], [20, 88], [25, 76], [30, 72]] }
      ],
      regions: [{ from: 0, to: 5, text: "Before" }, { from: 5, to: 15, text: "Speech" }, { from: 15, to: 30, text: "After" }]
    },
    choices: ["Sympathetic", "Somatic", "Parasympathetic", "Central"],
    answer: 2,
    choiceRefs: ["sympathetic-nervous-system", "somatic-nervous-system", "parasympathetic-nervous-system", "central-nervous-system"],
    hint: "Find minutes 15 to 30 and note which way the line is going.",
    explanation: "From minute 15 to minute 30, Chidi's heart rate drops back to its starting level. Returning the body to calm after stress is the work of the parasympathetic nervous system.",
    feedback: [
      "The sympathetic division explains the climb from minute 5 to minute 15; the question asks about the drop that follows.",
      "The somatic nervous system controls voluntary muscle movements, not the speed of the heart.",
      "Correct: his heart rate falls from 115 to 72 after the speech, and the parasympathetic division calms the body after stress.",
      "The central nervous system is the brain and spinal cord; slowing the heart after stress is the job of a calming peripheral division."
    ]
  },
  {
    id: "q-somatic-nervous-system-1",
    status: "active",
    term: "somatic-nervous-system",
    ced: ["1.2.A.2.ii"], groups: ["neurons"],
    difficulty: 3,
    stem: "Suppose a safe, temporary drug could block only the somatic nervous system in the right arm. While the drug is working, a volunteer would most likely be unable to",
    choices: [
      "get sweaty on the right palm when nervous",
      "get goosebumps on the right arm when cold",
      "have a faster heartbeat when startled",
      "raise the right hand when asked"
    ],
    answer: 3,
    choiceRefs: ["autonomic-nervous-system", "autonomic-nervous-system", "sympathetic-nervous-system", "somatic-nervous-system"],
    hint: "Sort the actions into ones a person chooses to do and ones that just happen.",
    explanation: "The somatic nervous system controls voluntary movements of skeletal muscles. Raising a hand is voluntary; sweating, goosebumps, and heart rate are controlled automatically by the autonomic nervous system.",
    feedback: [
      "Sweating is involuntary, so it is controlled by the autonomic nervous system, which this drug doesn't block.",
      "Goosebumps form without any decision, through the autonomic nervous system, so they would still appear.",
      "A startled heart speeds up through the sympathetic division of the autonomic nervous system, which isn't affected.",
      "Correct: raising a hand is a voluntary movement of skeletal muscles, which the somatic nervous system controls."
    ]
  },
  {
    id: "q-neuron-1",
    status: "active",
    term: "neuron",
    ced: ["1.3.A.1"], groups: ["neurons"],
    difficulty: 2,
    stem: "Under a microscope, Dr. Quintero watches two cells from a rat's brain. Cell A gives off brief electrical signals and then releases chemicals onto a third cell. Cell B is wrapped around part of Cell A and never gives off an electrical signal of its own. Which of the following correctly identifies the cells?",
    choices: [
      "Cell A is a neuron, and Cell B is a glial cell.",
      "Cell A is a glial cell, and Cell B is a neuron.",
      "Cell A is a motor neuron, and Cell B is a sensory neuron.",
      "Cell A is a sensory neuron, and Cell B is an interneuron."
    ],
    answer: 0,
    choiceRefs: ["neuron", "glial-cell", "sensory-neuron", "interneuron"],
    hint: "Decide which cell is sending messages and which one is giving support.",
    explanation: "Neurons carry information with electrical signals and pass it on with chemicals, as Cell A does. Cell B insulates Cell A without firing, which is the work of a glial cell.",
    feedback: [
      "Correct: neurons send electrical and chemical messages, while glial cells support them, for example by wrapping their axons.",
      "This reverses them: the cell that fires and passes a message on is the neuron, and the one wrapped around it gives support.",
      "A sensory neuron would fire signals of its own. Cell B never does; it only wraps around Cell A.",
      "An interneuron passes messages between neurons, so it would fire. Cell B never fires."
    ]
  },
  {
    id: "q-glial-cell-1",
    status: "active",
    term: "glial-cell",
    ced: ["1.3.A.1"], groups: ["neurons"],
    difficulty: 3,
    stem: "Dr. Eriksen is testing a chemical that damages glial cells in rats but leaves neurons unharmed at first. Which of the following changes is he most likely to see in the rats' brains?",
    choices: [
      "Signals travel faster, because nothing is wrapped around the axons.",
      "Signals travel more slowly, and waste builds up around neurons.",
      "Each neuron fires with a stronger signal than it did before.",
      "Touch messages stop, because glial cells carry them to the brain."
    ],
    answer: 1,
    choiceRefs: ["glial-cell", "glial-cell", "all-or-none-principle", "sensory-neuron"],
    hint: "List the jobs glial cells do for neurons.",
    explanation: "Glial cells give neurons structure and insulation, help them communicate, and remove waste. Without them, signals slow down and waste collects.",
    feedback: [
      "The wrapping helps: insulation from glial cells speeds signals up, so losing it slows them down.",
      "Correct: glial cells insulate axons, which speeds up signals, and they clear away waste, so losing them affects both.",
      "A neuron fires at full strength or not at all, so losing support cells wouldn't make each signal stronger.",
      "Sensory neurons carry touch messages, and they weren't the cells that were damaged."
    ]
  },
  {
    id: "q-reflex-arc-1",
    status: "active",
    term: "reflex-arc",
    ced: ["1.3.A.2"], groups: ["neurons"],
    difficulty: 4,
    stem: "A complete injury to Rosalind's upper spinal cord means that no messages can pass between her legs and her brain. She can't feel or move her legs on purpose. Yet when a doctor pricks her foot, her leg pulls away. Which of the following best explains this response?",
    choices: [
      "Her brain still receives the pain message but can't make her aware of it.",
      "Her somatic nervous system lets her choose to move when the need is great.",
      "Neurons in her lower spinal cord can trigger the movement without her brain.",
      "Her sympathetic nervous system releases hormones that move the leg."
    ],
    answer: 2,
    choiceRefs: ["central-nervous-system", "somatic-nervous-system", "reflex-arc", "sympathetic-nervous-system"],
    hint: "The message from her foot can travel only part of the usual way. Think about how far it gets.",
    explanation: "In a reflex arc, a sensory neuron signals an interneuron in the spinal cord, which signals a motor neuron. The brain isn't needed, so the reflex can still work below Rosalind's injury.",
    feedback: [
      "Her injury blocks messages between her legs and brain, so the pain message never gets there.",
      "Rosalind can't choose to move her legs at all; this movement happens automatically.",
      "Correct: a reflex arc runs through the spinal cord, and the part below her injury still works on its own.",
      "The sympathetic division prepares organs for fight or flight; it doesn't pull a leg away from a pinprick."
    ]
  },
  {
    id: "q-sensory-neuron-1",
    status: "draft",
    term: "sensory-neuron",
    ced: ["1.3.A.2"], groups: ["neurons"],
    difficulty: 1,
    stem: "An illness has damaged one type of neuron in Ingrid's right arm. She can still move her fingers normally, but with her eyes closed she can't tell whether she is touching ice or warm bread. Which cells were most likely damaged?",
    choices: ["Motor neurons", "Interneurons", "Glial cells", "Sensory neurons"],
    answer: 3,
    choiceRefs: ["motor-neuron", "interneuron", "glial-cell", "sensory-neuron"],
    hint: "Compare what Ingrid can still do with what she has lost.",
    explanation: "Ingrid can move but can't feel. Sensory neurons carry touch and temperature messages from the skin to the central nervous system, so they are the ones damaged.",
    feedback: [
      "Motor neurons carry commands to muscles. Ingrid can still move her fingers, so these are working.",
      "Interneurons are in the brain and spinal cord, not in the arm.",
      "Glial cells support neurons but aren't neurons themselves, and the illness damaged a type of neuron.",
      "Correct: sensory neurons carry messages from the skin toward the brain, and Ingrid has lost touch and temperature."
    ]
  },
  {
    id: "q-motor-neuron-1",
    status: "draft",
    term: "motor-neuron",
    ced: ["1.3.A.2"], groups: ["neurons"],
    difficulty: 3,
    stem: "After a viral infection damages one type of neuron, Hassan can still feel a pinprick on his left foot, and tests show that his brain and the pathways within his spinal cord are working normally. However, he can't move the foot on purpose, and it doesn't pull away from the pin. The infection most likely damaged his",
    choices: ["motor neurons", "sensory neurons", "interneurons", "glial cells"],
    answer: 0,
    choiceRefs: ["motor-neuron", "sensory-neuron", "interneuron", "glial-cell"],
    hint: "Trace the message from the foot in and back out, and find the step that fails.",
    explanation: "The message gets in, because Hassan feels the pin. The command doesn't get out, either on purpose or as a reflex. Motor neurons carry commands from the central nervous system to the muscles.",
    feedback: [
      "Correct: both chosen movements and reflexes depend on motor neurons to carry the command to the muscles.",
      "Hassan feels the pinprick, so sensory neurons are carrying the message from his foot.",
      "Interneurons lie within the brain and spinal cord, and tests show that those pathways are working.",
      "Glial cells support neurons but aren't neurons themselves, and the infection damaged a type of neuron."
    ]
  },
  {
    id: "q-interneuron-1",
    status: "draft",
    term: "interneuron",
    ced: ["1.3.A.2"], groups: ["neurons"],
    difficulty: 3,
    stem: "Dr. Baptiste gives rats a drug that shuts down one type of neuron. When a rat's paw touches something hot, neurons carrying the message from the paw still fire. When she stimulates the neurons that run to the paw's muscles, the muscles still contract. But the paw no longer pulls back from heat. The drug most likely shuts down",
    choices: ["sensory neurons", "interneurons", "motor neurons", "glial cells"],
    answer: 1,
    choiceRefs: ["sensory-neuron", "interneuron", "motor-neuron", "glial-cell"],
    hint: "Two of the three steps in the reflex still work.",
    explanation: "In this reflex, sensory neurons bring the message in, interneurons in the spinal cord pass it along, and motor neurons carry the command out. The first and last steps work, so the interneurons must be shut down.",
    feedback: [
      "Sensory neurons carry the message from the paw, and those neurons still fire.",
      "Correct: messages still come in and muscles still respond to commands, so the missing link is the neurons connecting the two.",
      "Motor neurons run to the paw's muscles, and the muscles still contract when those neurons are stimulated.",
      "Glial cells support neurons rather than passing along the message, and the drug shuts down a type of neuron."
    ]
  },
  {
    id: "q-neural-transmission-1",
    status: "draft",
    term: "neural-transmission",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 2,
    stem: "To model neural transmission, Mr. Keller's class lines up dominoes along a table. When the last domino falls, it knocks marbles across a gap to a second table, where they start another line of dominoes. What do the falling dominoes and the marbles represent?",
    choices: [
      "Dominoes: neurotransmitters; marbles: the electrical signal",
      "Dominoes: the electrical signal; marbles: hormones",
      "Dominoes: reuptake; marbles: neurotransmitters",
      "Dominoes: the electrical signal; marbles: neurotransmitters"
    ],
    answer: 3,
    choiceRefs: ["action-potential", "hormone", "reuptake", "neural-transmission"],
    hint: "The gap between the tables stands for the space between two neurons.",
    explanation: "Neural transmission is electrical within a neuron and chemical between neurons. The dominoes model the action potential moving down the axon, and the marbles model neurotransmitters crossing the synapse.",
    feedback: [
      "This reverses the steps: the electrical signal travels within a neuron, and neurotransmitters cross the gap between neurons.",
      "The dominoes are right, but hormones travel through the bloodstream rather than across a synapse.",
      "The marbles are right, but reuptake returns chemicals to the sending neuron; it isn't a signal moving along the axon.",
      "Correct: the electrical signal runs down the axon like falling dominoes, and then chemicals cross the gap to the next neuron."
    ]
  },
  {
    id: "q-action-potential-1",
    status: "draft",
    term: "action-potential",
    ced: ["1.3.B.1", "1.3.B.2"], groups: ["neurons", "neurotransmitters"],
    difficulty: 3,
    stem: "Before stitching a cut on Femi's hand, a doctor injects a numbing drug. The drug keeps charged particles from entering the axons of nearby sensory neurons, so the neurons can't fire and Femi feels no pain. The drug works by preventing",
    choices: ["resting potentials", "reuptake", "action potentials", "hormone release"],
    answer: 2,
    choiceRefs: ["resting-potential", "reuptake", "action-potential", "hormone"],
    hint: "Work out which step in a neuron's signaling the drug stops first.",
    explanation: "When positive particles rush into an axon, the neuron depolarizes and an action potential moves along it. With that blocked, pain messages never leave Femi's hand.",
    feedback: [
      "The neurons stay at rest while the drug is working; what they can't do is leave that state and fire.",
      "Reuptake happens at the synapse, after a neuron has fired and released neurotransmitters. These neurons never fire.",
      "Correct: a neuron's message travels down the axon as an action potential, which starts when charged particles rush in.",
      "Hormones travel in the blood. This drug acts on the axons of sensory neurons."
    ]
  },
  {
    id: "q-all-or-none-principle-1",
    status: "draft",
    term: "all-or-none-principle",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 3,
    stem: "Dr. Virtanen records one sensory neuron while pressing on a rat's paw. A light press produces no signals. A medium press produces 12 signals per second, each 100 millivolts in size. Based on the all-or-none principle, what should she expect from a much firmer press?",
    choices: [
      "More than 12 signals per second, each 100 millivolts",
      "About 12 signals per second, each over 100 millivolts",
      "More than 12 signals per second, each over 100 millivolts",
      "About 12 signals per second, each 100 millivolts"
    ],
    answer: 0,
    choiceRefs: ["all-or-none-principle", "all-or-none-principle", "all-or-none-principle", null],
    hint: "Decide which can change when a neuron fires: how often, how strongly, both, or neither.",
    explanation: "A neuron either fires at full strength or doesn't fire. A firmer press can't make each signal bigger, so the neuron shows it by firing more often.",
    feedback: [
      "Correct: a stronger stimulus makes a neuron fire more often, but every signal stays at full strength.",
      "This has it backward: a firmer press changes how often the neuron fires, not the size of each signal.",
      "The rate should rise, but the size shouldn't: a neuron fires at the same full strength every time.",
      "The size is right, but a stronger stimulus makes a neuron fire more often, so the rate should rise."
    ]
  },
  {
    id: "q-depolarization-1",
    status: "draft",
    term: "depolarization",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 3,
    stem: "Dr. Mbeki recorded the electrical charge inside one neuron as it fired. At which labeled point on the graph is the neuron depolarizing?",
    figure: {
      type: "line",
      title: "Charge inside a neuron as it fires",
      alt: "Line graph of the charge inside a neuron over 6 milliseconds. It is flat at minus 70 millivolts at point A, climbs to plus 30 through point B, drops through point C, dips to minus 80 at point D, then returns to minus 70.",
      x: { label: "Time (milliseconds)", min: 0, max: 6, step: 1 },
      y: { label: "Charge (millivolts)", min: -100, max: 40, step: 20 },
      series: [
        { name: "Charge inside the neuron", points: [[0, -70], [1, -70], [1.5, -55], [2, 30], [2.8, -60], [3.4, -80], [4.6, -70], [6, -70]] }
      ],
      smooth: true,
      dots: false,
      labels: [{ x: 0.5, y: -70, text: "A", place: "above" }, { x: 1.75, y: -13, text: "B", place: "left" }, { x: 2.4, y: -15, text: "C", place: "right" }, { x: 3.4, y: -80, text: "D", place: "below" }]
    },
    choices: ["Point A", "Point B", "Point C", "Point D"],
    answer: 1,
    choiceRefs: ["resting-potential", "depolarization", "refractory-period", "refractory-period"],
    shuffle: false,
    hint: "Describe what the charge is doing at each point before you choose.",
    explanation: "Depolarization is the shift of a neuron's inside charge from negative toward positive. On the graph, that is the steep climb through point B.",
    feedback: [
      "At A the charge holds steady near -70 millivolts. The neuron is at its resting potential.",
      "Correct: at B the charge is climbing from negative toward positive, which is depolarization.",
      "At C the charge is falling back toward negative, the reverse of depolarization. The neuron is recovering from firing.",
      "At D the charge has dipped below its resting level, and the neuron is still recovering before it settles back."
    ]
  },
  {
    id: "q-refractory-period-1",
    status: "draft",
    term: "refractory-period",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 4,
    stem: "Dr. Castellanos gives an axon two identical pulses, each strong enough to make a resting neuron fire. When the pulses are 10 milliseconds apart, the neuron fires twice. When they are half a millisecond apart, it fires only once. Which of the following best explains the difference?",
    choices: [
      "At the short gap, the second pulse was too weak to make a resting neuron fire.",
      "At the short gap, the neuron was already back at rest when the second pulse came.",
      "At the short gap, the two pulses combined into one signal of double strength.",
      "At the short gap, the neuron hadn't yet recovered from firing the first time."
    ],
    answer: 3,
    choiceRefs: ["threshold", "resting-potential", "all-or-none-principle", "refractory-period"],
    hint: "The pulses were the same each time, so think about the state of the neuron.",
    explanation: "After a neuron fires, there is a brief refractory period when it can't fire again. Half a millisecond wasn't long enough for it to recover, but 10 milliseconds was.",
    feedback: [
      "Both pulses were identical and strong enough for a resting neuron. What changed was the neuron's readiness, not the pulse.",
      "A neuron at rest would have fired to the second pulse. It didn't because it hadn't returned to rest yet.",
      "A neuron fires at full strength or not at all, so two pulses can't add up to a double-strength signal.",
      "Correct: right after firing, a neuron goes through a refractory period when it can't fire again, even to a strong pulse."
    ]
  },
  {
    id: "q-resting-potential-1",
    status: "draft",
    term: "resting-potential",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 1,
    stem: "Dr. Farouk places a tiny electrode inside a neuron that is not being stimulated. For two full minutes, the charge inside the cell holds steady at about -70 millivolts. The reading shows the neuron's",
    choices: ["resting potential", "action potential", "refractory period", "depolarization"],
    answer: 0,
    choiceRefs: ["resting-potential", "action-potential", "refractory-period", "depolarization"],
    hint: "Nothing is happening to this neuron, and its charge isn't changing.",
    explanation: "When a neuron isn't firing, its inside stays slightly negative compared with the outside. That stable charge is the resting potential.",
    feedback: [
      "Correct: a steady negative charge in a neuron that isn't firing is its resting potential.",
      "An action potential is a quick jump in charge when a neuron fires; this reading never changed.",
      "A refractory period is the brief recovery just after firing. This neuron hadn't fired, and the reading lasted two minutes.",
      "Depolarization is a shift from negative toward positive, but this charge stayed at -70 millivolts."
    ]
  },
  {
    id: "q-reuptake-1",
    status: "draft",
    term: "reuptake",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 3,
    stem: "Dr. Santoro studies mice with a gene change that makes reuptake of serotonin unusually slow. Their neurons release a normal amount of serotonin. Compared with other mice, what should she find just after serotonin is released?",
    choices: [
      "Serotonin disappears from the synapse sooner than usual.",
      "Serotonin stays in the synapse longer than usual.",
      "Serotonin moves into the bloodstream and acts as a hormone.",
      "Serotonin can no longer reach the receiving neurons."
    ],
    answer: 1,
    choiceRefs: ["reuptake", "reuptake", "hormone", "antagonist"],
    hint: "Work out what reuptake normally removes, and from where.",
    explanation: "In reuptake, the sending neuron reabsorbs leftover neurotransmitters. When this is slow, serotonin stays in the synapse longer and can keep affecting the receiving neuron.",
    feedback: [
      "That would happen if reuptake were faster than normal. Slow reuptake clears the synapse more slowly.",
      "Correct: reuptake pulls leftover serotonin back into the sending neuron, so when it is slow, more stays in the synapse.",
      "Slowing reuptake doesn't send serotonin into the blood; the leftover serotonin remains between the neurons.",
      "Reuptake doesn't block the receiving neurons. With more serotonin left over, they can keep responding longer."
    ]
  },
  {
    id: "q-threshold-1",
    status: "draft",
    term: "threshold",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 2,
    stem: "Students in Ms. Delacroix's class are inventing comparisons for how neurons work. Which comparison best represents a neuron's threshold?",
    choices: [
      "A camera flash can't go off again until it has had a moment to recharge.",
      "A light switch turns a lamp fully on or leaves it off, with nothing between.",
      "A vending machine gives a snack only after enough coins have been added.",
      "A vacuum pulls spilled beads back into the jar that they came from."
    ],
    answer: 2,
    choiceRefs: ["refractory-period", "all-or-none-principle", "threshold", "reuptake"],
    hint: "Sort the comparisons by when they would happen: before, during, or after a neuron fires.",
    explanation: "A neuron's threshold is the level of stimulation it must reach before it fires. The vending machine also needs a certain amount before anything happens.",
    feedback: [
      "Needing a moment to recover after going off is like the refractory period, not the threshold.",
      "Fully on or off, with nothing between, is like the all-or-none principle.",
      "Correct: a neuron fires only when it has received enough stimulation, just as the machine waits for enough coins.",
      "Pulling something back to where it came from is like reuptake."
    ]
  },
  {
    id: "q-multiple-sclerosis-1",
    status: "draft",
    term: "multiple-sclerosis",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 3,
    stem: "Caroline, 34, has multiple sclerosis. She has had blurry vision, numb feet, and trouble keeping her balance. Which of the following best explains her symptoms?",
    choices: [
      "Damaged insulation on her axons slows or blocks signals.",
      "Messages from motor neurons fail to reach her muscles.",
      "Too little dopamine is available in movement areas of her brain.",
      "Her neurons fire so strongly that they wear out her muscles."
    ],
    answer: 0,
    choiceRefs: ["multiple-sclerosis", "myasthenia-gravis", "dopamine", "all-or-none-principle"],
    hint: "Her symptoms involve sight, touch, and movement, so look for a problem that could affect many pathways.",
    explanation: "In multiple sclerosis, the myelin sheath that insulates axons breaks down. Signals slow down or don't arrive, which can affect vision, sensation, and movement.",
    feedback: [
      "Correct: multiple sclerosis breaks down the myelin around axons, so signals for sight, touch, and movement slow down or get lost.",
      "This describes myasthenia gravis, which weakens muscles. It wouldn't explain Caroline's numb feet.",
      "Low dopamine is linked to Parkinson's disease, which causes tremor and slow movement, not numb feet.",
      "A neuron always fires at the same strength, so firing too strongly can't be the cause."
    ]
  },
  {
    id: "q-myasthenia-gravis-1",
    status: "draft",
    term: "myasthenia-gravis",
    ced: ["1.3.B.1"], groups: ["neurons"],
    difficulty: 4,
    stem: "By the end of a meal, Goran can barely chew, and climbing one flight of stairs leaves his legs weak. After a rest, his strength returns. His sense of touch is normal, and scans show healthy myelin. His doctor diagnoses myasthenia gravis. Which kind of medicine would most likely help him?",
    choices: [
      "One that keeps acetylcholine from reaching his muscles",
      "One that leaves more acetylcholine where nerves meet muscles",
      "One that slows the breakdown of the insulation around his axons",
      "One that raises his endorphins to relieve pain in his muscles"
    ],
    answer: 1,
    choiceRefs: ["antagonist", "myasthenia-gravis", "multiple-sclerosis", "endorphins"],
    hint: "Recall which neurotransmitter tells muscles to contract, and what this disease does to its messages.",
    explanation: "Myasthenia gravis disrupts acetylcholine's messages from motor neurons to muscles, so muscles tire with use and recover with rest. Medicine that leaves more acetylcholine in place helps those messages get through.",
    feedback: [
      "Too little of acetylcholine's message is already getting through; blocking it further would make Goran weaker.",
      "Correct: in myasthenia gravis, acetylcholine's messages to muscles are disrupted, so having more available helps them get through.",
      "That would suit multiple sclerosis. Goran's scans show healthy myelin.",
      "Goran's problem is weakness, not pain, and endorphins don't carry messages from nerves to muscles."
    ]
  },
  // neurotransmitters
  {
    id: "q-neurotransmitter-1",
    status: "draft",
    term: "neurotransmitter",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 4,
    stem: "In 1921, Otto Loewi stimulated a nerve attached to a beating frog heart, and the heart slowed down. He then moved some of the fluid around that heart to a second heart, whose nerve he had not stimulated. The second heart slowed down too. What did this experiment show?",
    choices: [
      "Nerve cells affect other cells only through electrical signals.",
      "A nerve cell fires at full strength or doesn't fire at all.",
      "Nerve cells can affect other cells by releasing chemicals.",
      "Hearts slow down only when a gland releases a hormone."
    ],
    answer: 2,
    choiceRefs: ["action-potential", "all-or-none-principle", "neurotransmitter", "hormone"],
    hint: "Ask what the two hearts had in common after the fluid was moved.",
    explanation: "The second heart slowed without any nerve stimulation, so something in the fluid carried the message. That something was a chemical released by the nerve of the first heart: a neurotransmitter.",
    feedback: [
      "An electrical signal couldn't have reached the second heart. The only thing that moved between them was fluid.",
      "That is true of neurons, but Loewi didn't vary or measure how strongly the nerve fired.",
      "Correct: only fluid passed between the hearts, so a chemical released by the first nerve, a neurotransmitter, must have carried the message.",
      "No gland was involved. The effect began when Loewi stimulated a nerve."
    ]
  },
  {
    id: "q-excitatory-neurotransmitter-1",
    status: "draft",
    term: "excitatory-neurotransmitter",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 3,
    stem: "Dr. Szabo studies a chemical that some neurons release naturally. Whenever it reaches the next neuron, that neuron's charge moves from -70 toward its threshold of -55 millivolts. The chemical is best described as",
    choices: ["an excitatory neurotransmitter", "an inhibitory neurotransmitter", "an antagonist", "a hormone"],
    answer: 0,
    choiceRefs: ["excitatory-neurotransmitter", "inhibitory-neurotransmitter", "antagonist", "hormone"],
    hint: "Decide whether the next neuron has become more or less likely to fire.",
    explanation: "A neuron fires when its charge reaches threshold. A neurotransmitter that moves the charge from -70 toward -55 millivolts makes firing more likely, so it is excitatory.",
    feedback: [
      "Correct: moving a neuron closer to its threshold makes it more likely to fire, which is what excitatory neurotransmitters do.",
      "An inhibitory neurotransmitter would move the charge away from threshold, making the neuron less likely to fire.",
      "An antagonist is a drug that blocks or reduces a neurotransmitter's effect. This chemical is made by neurons and has its own effect.",
      "A hormone is made by a gland and travels in the blood. This chemical passes from one neuron to the next."
    ]
  },
  {
    id: "q-inhibitory-neurotransmitter-1",
    status: "draft",
    term: "inhibitory-neurotransmitter",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 4,
    stem: "A neuron is receiving just enough excitatory signals to reach its threshold and fire again and again. Then a neighboring neuron starts releasing an inhibitory neurotransmitter onto it, while the excitatory signals stay the same. What will the first neuron most likely do?",
    choices: [
      "Fire just as often, but with a weaker signal each time",
      "Fire more often, because it is now receiving more signals in total",
      "Fire just as often, because the excitatory signals haven't changed",
      "Fire less often or stop, because it no longer reaches threshold"
    ],
    answer: 3,
    choiceRefs: ["all-or-none-principle", "excitatory-neurotransmitter", null, "inhibitory-neurotransmitter"],
    hint: "The neuron was only just reaching threshold before the change.",
    explanation: "A neuron combines excitatory and inhibitory signals. This one was barely reaching threshold, so inhibitory signals will keep it below threshold at least some of the time.",
    feedback: [
      "A neuron fires at full strength or not at all. Inhibition changes whether it fires, not the size of the signal.",
      "The type of signal matters, not just the number. Inhibitory signals make firing less likely.",
      "A neuron responds to the combined effect of all its signals, so adding inhibition changes the result.",
      "Correct: inhibitory signals work against excitatory ones, so a neuron that was just reaching threshold will now often fall short."
    ]
  },
  {
    id: "q-dopamine-1",
    status: "draft",
    term: "dopamine",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 2,
    stem: "Walter has Parkinson's disease. His new medicine raises the level of one neurotransmitter in his brain. His movements become smoother, but he also develops a strong new urge to gamble. Which neurotransmitter does the medicine most likely increase?",
    choices: ["Acetylcholine", "Dopamine", "Serotonin", "GABA"],
    answer: 1,
    choiceRefs: ["acetylcholine", "dopamine", "serotonin", "gaba"],
    hint: "Look for one neurotransmitter that fits both the improvement and the side effect.",
    explanation: "Parkinson's disease is linked to low dopamine, so raising dopamine improves movement. Dopamine is also part of the brain's reward system, which can explain the new urge to gamble.",
    feedback: [
      "Acetylcholine triggers muscle contractions, but low dopamine is what is linked to Parkinson's disease, and dopamine is tied to reward.",
      "Correct: dopamine is involved in both movement and reward, so raising it can ease Parkinson's symptoms and also strengthen reward seeking.",
      "Serotonin affects mood, hunger, and sleep. It isn't the neurotransmitter most closely tied to Parkinson's disease.",
      "GABA calms neural activity, so raising it wouldn't be expected to create a new urge to gamble."
    ]
  },
  {
    id: "q-serotonin-1",
    status: "draft",
    term: "serotonin",
    ced: ["1.3.B.2", "0.3"], groups: ["neurotransmitters", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Petrova wants to test whether low levels of the neurotransmitter most often linked to depression can worsen mood. Her volunteers agree to take a drink that safely changes brain chemistry for a few hours. Which study would best test her idea?",
    choices: [
      "Randomly give a drink that lowers dopamine or a look-alike drink, then compare moods.",
      "Give everyone a drink that lowers serotonin, then ask them to rate their moods.",
      "Randomly give a drink that lowers serotonin or a look-alike drink, then compare moods.",
      "Let volunteers choose a drink that lowers serotonin or a look-alike, then compare moods."
    ],
    answer: 2,
    choiceRefs: ["dopamine", "control-group", "serotonin", "random-assignment"],
    hint: "Check each plan for two things: the right neurotransmitter and a fair comparison.",
    explanation: "Low serotonin is linked to depression, so serotonin is what must differ between the groups. A fair test also needs a look-alike drink for comparison and random assignment.",
    feedback: [
      "This is a fair experiment on the wrong chemical: dopamine is tied mainly to movement and reward, while serotonin is the one most often linked to depression.",
      "Without a comparison group, she couldn't tell whether serotonin, expectations, or something else changed their moods.",
      "Correct: only serotonin differs between the randomly assigned groups, so a difference in mood can be traced to it.",
      "People who choose a certain drink may already differ in mood. Random assignment is needed to make the groups similar."
    ]
  },
  {
    id: "q-norepinephrine-1",
    status: "draft",
    term: "norepinephrine",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 3,
    stem: "Late in a quiet night shift, a warning light flashes in front of Soo-jin, an air traffic controller. Neurons in her brain release a chemical into their synapses, and she becomes fully alert and focused. Which chemical was most likely released?",
    choices: ["Adrenaline", "Norepinephrine", "Endorphins", "GABA"],
    answer: 1,
    choiceRefs: ["adrenaline", "norepinephrine", "endorphins", "gaba"],
    hint: "Two of the choices fit an emergency. Check where this chemical was released.",
    explanation: "Norepinephrine is a neurotransmitter that helps control alertness. Adrenaline has related effects, but it is a hormone that travels through the bloodstream.",
    feedback: [
      "Adrenaline also prepares the body for emergencies, but it is a hormone released into the blood, not by neurons into synapses.",
      "Correct: norepinephrine is a neurotransmitter that raises alertness and arousal.",
      "Endorphins reduce pain and boost pleasure; they aren't the main chemicals for becoming alert.",
      "GABA calms neural activity, so releasing more of it would make her less alert."
    ]
  },
  {
    id: "q-glutamate-1",
    status: "draft",
    term: "glutamate",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 4,
    stem: "Dr. Hashemi randomly gives rats either a drug that blocks glutamate or salt water. She trains them to swim to a platform hidden under cloudy water, and then to one they can see. Based on what glutamate is known to do, which result is most likely?",
    choices: [
      "The drugged rats learn the hidden spot faster, because their neurons fire more easily.",
      "The drugged rats learn the hidden spot normally but swim stiffly to both platforms.",
      "The drugged rats learn normally at first but swim more weakly with each trial.",
      "The drugged rats are slow to learn the hidden spot but swim normally to the visible one."
    ],
    answer: 3,
    choiceRefs: ["gaba", "dopamine", "acetylcholine", "glutamate"],
    hint: "Glutamate is excitatory. Think about which mental process it is best known for supporting.",
    explanation: "Glutamate is the brain's main excitatory neurotransmitter and is important for learning and memory. Blocking it should make a new location harder to learn, while swimming to a platform in plain sight takes little new learning.",
    feedback: [
      "Blocking glutamate makes neurons less likely to fire. Easier firing would be expected from blocking GABA, the main inhibitory neurotransmitter.",
      "Stiff movement with normal learning would fit low dopamine, as in Parkinson's disease, not blocked glutamate.",
      "Muscles that weaken with use point to trouble with acetylcholine's messages to muscles, as in myasthenia gravis.",
      "Correct: glutamate is important for learning and memory, so blocking it should hurt learning a new location more than simply swimming to a goal."
    ]
  },
  {
    id: "q-gaba-1",
    status: "draft",
    term: "gaba",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 3,
    stem: "A dog eats a poison that works by blocking one neurotransmitter. Soon many of the dog's neurons are firing out of control, and it becomes restless and has seizures. The poison most likely blocks",
    choices: ["GABA", "glutamate", "acetylcholine", "substance P"],
    answer: 0,
    choiceRefs: ["gaba", "glutamate", "acetylcholine", "substance-p"],
    hint: "The poison takes something away, and the result is too much firing.",
    explanation: "GABA is the brain's main inhibitory neurotransmitter. Blocking it removes the brakes on neural activity, which can lead to restlessness and seizures.",
    feedback: [
      "Correct: GABA normally calms neural activity. When it is blocked, neurons can fire too much and cause seizures.",
      "Glutamate is excitatory, so blocking it would reduce firing. Too much glutamate activity, not too little, would fit these signs.",
      "Blocking acetylcholine would weaken muscle contractions, not make neurons fire out of control.",
      "Substance P helps send pain signals, so blocking it would mainly reduce pain."
    ]
  },
  {
    id: "q-endorphins-1",
    status: "draft",
    term: "endorphins",
    ced: ["1.3.B.2", "0.3"], groups: ["neurotransmitters", "experimental-design"],
    difficulty: 5,
    stem: "After dental surgery, patients in Dr. Lombardi's study took a placebo they were told was a painkiller, and most felt less pain. He then gave half of them, chosen at random, a drug that blocks endorphins. Pain returned in that group but not in the other. Which conclusion is best supported?",
    choices: [
      "Expecting relief led patients' bodies to release their own painkillers.",
      "Patients only said they felt better, because a placebo can't change the body.",
      "The placebo contained a painkiller that the second drug washed away.",
      "Endorphins cause pain, because pain changed when they were blocked."
    ],
    answer: 0,
    choiceRefs: ["endorphins", "placebo-effect", "placebo", "substance-p"],
    hint: "Work out what must have been producing the relief if blocking endorphins ended it.",
    explanation: "The placebo had no active ingredient, yet the relief ended when endorphins were blocked. This suggests that expecting relief triggered endorphins, the body's natural painkillers.",
    feedback: [
      "Correct: the relief disappeared when endorphins were blocked, so the placebo effect depended at least partly on them.",
      "If the relief were only talk, blocking endorphins wouldn't have brought the pain back in one group.",
      "A placebo has no active ingredient. The relief came from patients' expectations.",
      "Pain went up when endorphins were blocked, so endorphins must have been holding pain down."
    ]
  },
  {
    id: "q-substance-p-1",
    status: "draft",
    term: "substance-p",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 2,
    stem: "Yolanda rubs a chili-pepper cream on her sore knuckles every day for a month, and her pain fades. One effect of the cream is to use up a neurotransmitter in the nerve endings there. Which neurotransmitter does the cream most likely use up?",
    choices: ["Endorphins", "Dopamine", "Serotonin", "Substance P"],
    answer: 3,
    choiceRefs: ["endorphins", "dopamine", "serotonin", "substance-p"],
    hint: "Losing this neurotransmitter made the pain fade, so think about what it normally does.",
    explanation: "Substance P is involved in sending pain signals. When there is less of it in the nerve endings, fewer pain messages are sent, and Yolanda feels less pain.",
    feedback: [
      "Endorphins reduce pain, so using them up would be expected to make the pain worse.",
      "Dopamine is involved in movement, motivation, and reward, not mainly in sending pain signals.",
      "Serotonin is best known for affecting mood, hunger, and sleep, not for sending pain signals from the hands.",
      "Correct: substance P helps send pain signals, so with less of it, fewer pain messages get through."
    ]
  },
  {
    id: "q-acetylcholine-1",
    status: "draft",
    term: "acetylcholine",
    ced: ["1.3.B.2"], groups: ["neurotransmitters"],
    difficulty: 3,
    stem: "Mr. Bjornstad's new medicine for Alzheimer's disease raises the level of one neurotransmitter. His memory improves slightly, but he starts to have muscle cramps. Which neurotransmitter does the medicine most likely raise?",
    choices: ["Glutamate", "Dopamine", "Acetylcholine", "GABA"],
    answer: 2,
    choiceRefs: ["glutamate", "dopamine", "acetylcholine", "gaba"],
    hint: "Find the neurotransmitter that fits both the benefit and the side effect.",
    explanation: "Acetylcholine is reduced in Alzheimer's disease and is important for memory. It is also the messenger that tells muscles to contract, which explains the cramps.",
    feedback: [
      "Glutamate is important for memory, but it isn't the neurotransmitter that makes muscles contract.",
      "Dopamine helps control movement from within the brain, but low acetylcholine is what is linked to Alzheimer's disease.",
      "Correct: acetylcholine helps with memory and also triggers muscle contractions, so raising it can improve memory and cause cramps.",
      "GABA calms neural activity, so raising it wouldn't be expected to improve memory or cause cramps."
    ]
  },
  {
    id: "q-endocrine-system-1",
    status: "draft",
    term: "endocrine-system",
    ced: ["1.3.B.3"], groups: ["neurotransmitters"],
    difficulty: 2,
    stem: "Dr. Achebe is comparing two of the body's communication systems. System 1 sends messages that reach a particular muscle in a fraction of a second. System 2 sends messages that take longer to arrive, affect many organs at once, and keep working after System 1's messages have ended. System 2 is most likely the",
    choices: ["somatic nervous system", "endocrine system", "central nervous system", "reflex arc"],
    answer: 1,
    choiceRefs: ["somatic-nervous-system", "endocrine-system", "central-nervous-system", "reflex-arc"],
    hint: "Think about how a message would have to travel to reach many organs at once.",
    explanation: "The nervous system sends fast, targeted messages. The endocrine system releases hormones into the bloodstream, which is slower but reaches many organs and has longer-lasting effects.",
    feedback: [
      "The somatic nervous system sends fast messages to particular muscles, which matches System 1.",
      "Correct: hormones travel through the blood, so their effects start more slowly, spread widely, and last longer.",
      "The brain and spinal cord communicate with fast neural signals, not slow, widespread ones.",
      "A reflex arc is one of the fastest responses in the body, and it targets particular muscles."
    ]
  },
  {
    id: "q-hormone-1",
    status: "draft",
    term: "hormone",
    ced: ["1.3.B.3"], groups: ["neurotransmitters"],
    difficulty: 4,
    stem: "Dr. Ishikawa takes blood from hungry rats and puts it into rats that have just eaten. The well-fed rats soon start eating again. Other well-fed rats, given blood from rats that aren't hungry, do not. Which of the following best explains these results?",
    choices: [
      "Neurotransmitters crossed synapses from the hungry rats to the well-fed rats.",
      "Receiving blood from any other rat makes a well-fed rat start eating again.",
      "Action potentials in the hungry rats' blood set off a reflex to start eating.",
      "A hormone in the hungry rats' blood signaled hunger in the rats that received it."
    ],
    answer: 3,
    choiceRefs: ["neurotransmitter", null, "action-potential", "hormone"],
    hint: "Only blood moved from one animal to the other. Think about which messengers it can carry.",
    explanation: "Only blood from hungry rats caused eating, so that blood must have carried a hunger signal. Chemical messengers that travel in the bloodstream are hormones.",
    feedback: [
      "Neurotransmitters cross the tiny gap from one neuron to the next cell; there are no synapses between two rats.",
      "The comparison group rules this out: rats given blood from rats that weren't hungry didn't start eating.",
      "Action potentials travel along the axons of neurons, not through blood.",
      "Correct: hormones travel in the bloodstream, so a hunger signal could move from one rat to another with the blood."
    ]
  },
  {
    id: "q-adrenaline-1",
    status: "draft",
    term: "adrenaline",
    ced: ["1.3.B.3"], groups: ["neurotransmitters"],
    difficulty: 1,
    stem: "While hiking, Mikael nearly steps on a rattlesnake. A hormone pours into his bloodstream, raising his heart rate, blood pressure, and blood sugar so that he is ready to run. Which hormone is most responsible?",
    choices: ["Melatonin", "Leptin", "Adrenaline", "Oxytocin"],
    answer: 2,
    choiceRefs: ["melatonin", "leptin", "adrenaline", "oxytocin"],
    hint: "Mikael's body is preparing to fight or run.",
    explanation: "Adrenaline raises heart rate, blood pressure, and blood sugar, giving the body quick energy to face or escape a threat.",
    feedback: [
      "Melatonin is released in darkness and makes people sleepy, the opposite of what Mikael feels.",
      "Leptin tells the brain that the body has enough stored energy, which reduces hunger.",
      "Correct: adrenaline is the hormone that readies the body for fight or flight.",
      "Oxytocin is involved in bonding and trust, not in getting ready to run from danger."
    ]
  },
  {
    id: "q-leptin-1",
    status: "draft",
    term: "leptin",
    ced: ["1.3.B.3", "4.6.B.1.i"], groups: ["neurotransmitters", "motivation"],
    difficulty: 3,
    stem: "From birth, Emre's body has been unable to make a certain hormone. He was hungry all the time, even though his body had plenty of stored fat. After doctors began giving him daily shots of the hormone, his appetite dropped to normal. Which hormone was missing?",
    choices: ["Leptin", "Ghrelin", "Melatonin", "Adrenaline"],
    answer: 0,
    choiceRefs: ["leptin", "ghrelin", "melatonin", "adrenaline"],
    hint: "Getting more of the hormone lowered his hunger, so think about what message it sends.",
    explanation: "Leptin is made by fat cells and tells the brain that enough energy is stored, which reduces hunger. Without leptin, Emre's brain never got that message, no matter how much fat he had.",
    feedback: [
      "Correct: leptin tells the brain that the body has enough stored energy. Without it, Emre's brain kept signaling hunger.",
      "Ghrelin increases hunger, so being without it wouldn't make him hungry all the time, and shots of it wouldn't lower his appetite.",
      "Melatonin helps regulate sleep. Lacking it wouldn't explain constant hunger.",
      "Adrenaline prepares the body for emergencies; it isn't the signal that the body has enough stored energy."
    ]
  },
  {
    id: "q-ghrelin-1",
    status: "draft",
    term: "ghrelin",
    ced: ["1.3.B.3", "4.6.B.1.i", "0.5"], groups: ["neurotransmitters", "motivation", "statistics"],
    difficulty: 5,
    stem: "Dr. Vang measures ghrelin once in each of 80 adults just before lunch and asks how hungry they are. People with more ghrelin report more hunger. Which of the following is the most appropriate conclusion?",
    choices: [
      "The result shows that higher ghrelin levels caused these adults to feel hungrier.",
      "The result fits ghrelin's role in hunger but doesn't show that it caused the hunger.",
      "The result is surprising, because ghrelin tells the brain that the body is full.",
      "The result is meaningless, because hunger ratings can't be compared with ghrelin."
    ],
    answer: 1,
    choiceRefs: ["correlation-does-not-equal-causation", "ghrelin", "leptin", "correlation"],
    hint: "Check two things: what ghrelin normally signals, and what kind of study this is.",
    explanation: "Ghrelin signals hunger, so a positive correlation is what we would expect. But Dr. Vang only measured ghrelin and hunger. Showing cause would take an experiment that changes ghrelin levels.",
    feedback: [
      "Dr. Vang didn't change anyone's ghrelin. A correlation can't show cause, even when the idea makes sense.",
      "Correct: ghrelin does signal hunger, but this study only measured two things together, so it can't show cause by itself.",
      "Ghrelin signals hunger. Leptin is the hormone that tells the brain the body has enough energy stored.",
      "Ratings can be compared with hormone levels. The study shows a real relationship, just not its cause."
    ]
  },
  {
    id: "q-melatonin-1",
    status: "draft",
    term: "melatonin",
    ced: ["1.3.B.3"], groups: ["neurotransmitters"],
    difficulty: 3,
    stem: "Dr. Lindgren thinks that bright screens at night make it harder to fall asleep by affecting melatonin. In a dim room, she randomly assigns adults to read from a bright tablet or a printed book, then checks their melatonin every half hour until midnight. Which result would best support her idea?",
    choices: [
      "Melatonin rises earlier in the tablet group than in the book group.",
      "Melatonin rises at the same time and by the same amount in both groups.",
      "Melatonin stays high in the tablet group and doesn't rise in the book group.",
      "Melatonin rises later in the tablet group than in the book group."
    ],
    answer: 3,
    choiceRefs: ["melatonin", "melatonin", "melatonin", "melatonin"],
    hint: "Recall how melatonin makes people feel, and what usually triggers its release.",
    explanation: "Melatonin is released as it gets dark and makes people sleepy. If bright screens delay that rise, people should feel sleepy later, which would support Dr. Lindgren's idea.",
    feedback: [
      "An earlier rise would make the tablet group sleepy sooner, the opposite of what she expects.",
      "If melatonin were the same in both groups, it couldn't explain why screens make falling asleep harder.",
      "High melatonin makes people sleepy, so this would suggest that screens help people fall asleep.",
      "Correct: melatonin brings on sleepiness, so a later rise after bright light would help explain trouble falling asleep."
    ]
  },
  {
    id: "q-oxytocin-1",
    status: "draft",
    term: "oxytocin",
    ced: ["1.3.B.3"], groups: ["neurotransmitters"],
    difficulty: 2,
    stem: "Dr. Benavides plans an experiment in which adults use a nasal spray that contains either oxytocin or a placebo. Based on what is known about this hormone, which hypothesis makes the most sense for her to test?",
    choices: [
      "The oxytocin group will trust a stranger with more money.",
      "The oxytocin group will feel sleepier in a dark room.",
      "The oxytocin group will want a larger lunch than usual.",
      "The oxytocin group will have a faster heartbeat and more energy."
    ],
    answer: 0,
    choiceRefs: ["oxytocin", "melatonin", "ghrelin", "adrenaline"],
    hint: "Match the hormone to the kind of behavior it is known for.",
    explanation: "Oxytocin plays a part in bonding and trust. The other hypotheses fit melatonin, ghrelin, and adrenaline.",
    feedback: [
      "Correct: oxytocin is involved in social bonding and trust, so a trust task is a sensible place to look for its effects.",
      "Sleepiness in the dark is linked to melatonin, not oxytocin.",
      "Ghrelin is the hormone that signals hunger.",
      "A racing heart and a burst of energy are effects of adrenaline."
    ]
  },

  // drugs
  {
    id: "q-psychoactive-drug-1",
    status: "draft",
    term: "psychoactive-drug",
    ced: ["1.3.C.1"], groups: ["drugs"],
    difficulty: 2,
    stem: "Which of the following best illustrates the effect of taking a psychoactive drug?",
    choices: [
      "An antibiotic clears up Bianca's throat infection.",
      "An allergy pill leaves Arjun drowsy and slow to think.",
      "Endorphins lift Cedric's mood during a long run.",
      "Insulin brings down the sugar level in Camila's blood."
    ],
    answer: 1,
    choiceRefs: [null, "psychoactive-drug", "endorphins", null],
    hint: "For each person, work out what changed and what caused the change.",
    explanation: "The allergy pill comes from outside Arjun's body and changes his alertness and thinking. The antibiotic and insulin act on the body without a described change in the mind, and endorphins are made by the body itself.",
    feedback: [
      "The antibiotic is a drug, but it works on bacteria. Nothing here suggests a change in Bianca's mood, thinking, or behavior.",
      "Correct: the pill is a drug, and it changes Arjun's alertness and thinking, so it must be affecting communication between neurons in his brain.",
      "Endorphins do change mood, but they are neurotransmitters Cedric's own body makes, not a drug he took.",
      "The insulin changes Camila's blood sugar. A psychoactive drug would change how she feels, thinks, perceives, or acts."
    ]
  },
  {
    id: "q-agonist-1",
    status: "draft",
    term: "agonist",
    ced: ["1.3.C.1"], groups: ["drugs"],
    difficulty: 3,
    stem: "Dr. Agarwal keeps a rat's nerve from releasing any acetylcholine, and the muscle attached to it stops contracting. When she adds Drug X, the muscle contracts again, even though there is still no acetylcholine. Drug X is most likely acting as",
    choices: ["an antagonist", "a reuptake inhibitor", "an agonist", "a depressant"],
    answer: 2,
    choiceRefs: ["antagonist", "reuptake-inhibitor", "agonist", "depressant"],
    hint: "Acetylcholine is missing, so ask what must be making the muscle respond.",
    explanation: "The muscle normally contracts when acetylcholine reaches it. Drug X makes it contract with no acetylcholine there, so the drug must be standing in for the neurotransmitter.",
    feedback: [
      "An antagonist blocks a neurotransmitter's effect. It would keep the muscle still, not make it contract.",
      "A reuptake inhibitor keeps released neurotransmitter in the synapse longer. No acetylcholine was released here, so there was none to keep.",
      "Correct: with no acetylcholine present, Drug X must be producing the same effect itself, which is what an agonist can do.",
      "A depressant slows neural activity and body functions, so it wouldn't be expected to restart a muscle's contractions."
    ]
  },
  {
    id: "q-antagonist-1",
    status: "draft",
    term: "antagonist",
    ced: ["1.3.C.1"], groups: ["drugs"],
    difficulty: 2,
    stem: "After surgery, Ayumi's pain medicine, an opioid, slows her breathing too much. A nurse gives her a second drug, which attaches to the same receptors as the opioid but doesn't activate them. Her breathing soon returns to normal. The second drug is best described as",
    choices: ["an agonist", "a reuptake inhibitor", "a stimulant", "an antagonist"],
    answer: 3,
    choiceRefs: ["agonist", "reuptake-inhibitor", "stimulant", "antagonist"],
    hint: "Think about what happens to the opioid once its receptors are already taken.",
    explanation: "The second drug takes up the receptors but doesn't activate them, so the opioid can't act there. Blocking an effect in this way is how an antagonist works.",
    feedback: [
      "An agonist would activate the receptors, as the opioid does, and could slow Ayumi's breathing even more.",
      "A reuptake inhibitor keeps the sending neuron from reabsorbing a neurotransmitter. This drug works at the receptors instead.",
      "A stimulant raises neural activity. Ayumi's breathing sped up only because the opioid was kept from slowing it.",
      "Correct: the second drug fills the receptors without activating them, so the opioid can no longer have its effect there."
    ]
  },
  {
    id: "q-reuptake-inhibitor-1",
    status: "draft",
    term: "reuptake-inhibitor",
    ced: ["1.3.C.1"], groups: ["drugs", "biological-treatments"],
    difficulty: 5,
    stem: "Dr. Huang is testing two possible antidepressants in mice. After a neuron releases serotonin, she measures how much is still in the synapse. Which conclusion is best supported by the graph?",
    figure: {
      type: "line",
      title: "Serotonin in the synapse after release",
      alt: "Line graph over 40 milliseconds. With no drug, serotonin falls from 100 units to 10. With Drug A, it falls slowly from 100 to 63. With Drug B, it starts at 50 and falls to 5.",
      x: { label: "Time after release (milliseconds)", min: 0, max: 40, step: 10 },
      y: { label: "Serotonin in synapse (units)", min: 0, max: 100, step: 20 },
      series: [
        { name: "No drug", points: [[0, 100], [10, 60], [20, 35], [30, 20], [40, 10]] },
        { name: "Drug A", points: [[0, 100], [10, 90], [20, 80], [30, 71], [40, 63]] },
        { name: "Drug B", points: [[0, 50], [10, 30], [20, 17.5], [30, 10], [40, 5]] }
      ]
    },
    choices: [
      "Only Drug A acts like a reuptake inhibitor, because serotonin clears more slowly with it.",
      "Only Drug B acts like a reuptake inhibitor, because less serotonin is in the synapse with it.",
      "Both drugs act like reuptake inhibitors, because both change the amount of serotonin in the synapse.",
      "Neither drug acts like a reuptake inhibitor, because serotonin falls over time with both."
    ],
    answer: 0,
    choiceRefs: ["reuptake-inhibitor", "reuptake-inhibitor", "reuptake-inhibitor", "reuptake-inhibitor"],
    hint: "Compare how quickly each line falls, not just where it starts.",
    explanation: "A reuptake inhibitor keeps the sending neuron from taking serotonin back, so it should leave the synapse slowly. That happens only with Drug A. With Drug B, less serotonin is there from the start, and it drops by the same share as with no drug.",
    feedback: [
      "Correct: with Drug A, 63 of 100 units remain after 40 milliseconds, compared with 10 with no drug, so reuptake seems to be blocked.",
      "Drug B starts at 50 units instead of 100, so less serotonin was released. Blocking reuptake would leave more in the synapse, not less.",
      "The direction matters. Drug A keeps serotonin in the synapse, but with Drug B it starts lower and clears as fast as usual.",
      "Some serotonin can clear even when reuptake is partly blocked. What matters is that it clears much more slowly with Drug A."
    ]
  },
  {
    id: "q-stimulant-1",
    status: "draft",
    term: "stimulant",
    ced: ["1.3.C.2.i"], groups: ["drugs"],
    difficulty: 3,
    stem: "Dr. Kamau gave volunteers one of four approved medicines. Average changes an hour later:\nDrug A: heart rate down 9 beats per minute, reaction time up 60 milliseconds\nDrug B: heart rate up 11 beats per minute, reaction time up 45 milliseconds\nDrug C: heart rate up 14 beats per minute, reaction time down 25 milliseconds\nDrug D: no change in heart rate or reaction time\nWhich drug is most likely a stimulant?",
    choices: ["Drug A", "Drug B", "Drug C", "Drug D"],
    answer: 2,
    choiceRefs: ["depressant", null, "stimulant", null],
    shuffle: false,
    hint: "Decide whether a quicker response would make reaction time go up or down.",
    explanation: "Stimulants raise neural activity and speed up the body. Only Drug C made hearts beat faster and also shortened reaction time, which means quicker responses.",
    feedback: [
      "Drug A slowed the heart, and a longer reaction time means slower responses. That pattern fits a depressant.",
      "Drug B raised heart rate, but reaction time went up by 45 milliseconds, so people responded more slowly. A stimulant would speed up both.",
      "Correct: hearts beat 14 beats per minute faster, and people responded 25 milliseconds sooner, so both the body and the nervous system sped up.",
      "Drug D changed neither measure, but a stimulant should speed up the body and its responses."
    ]
  },
  {
    id: "q-caffeine-1",
    status: "draft",
    term: "caffeine",
    ced: ["1.3.C.2.i"], groups: ["drugs"],
    difficulty: 1,
    stem: "While studying one evening, Elena has three glasses of iced tea and a large piece of dark chocolate. Hours later, she is wide awake and fidgety, and her heart is beating fast. Which drug most likely explains how she feels?",
    choices: ["Caffeine", "Alcohol", "Marijuana", "Heroin"],
    answer: 0,
    choiceRefs: ["caffeine", "alcohol", "marijuana", "heroin"],
    hint: "Think about what tea and chocolate have in common.",
    explanation: "Iced tea and dark chocolate both contain caffeine. As a stimulant, it increases neural activity, which fits Elena's alertness, fidgeting, and fast heartbeat.",
    feedback: [
      "Correct: tea and dark chocolate both contain caffeine, a stimulant that raises alertness and can speed up the heart.",
      "Alcohol is a depressant, so it would slow Elena's neural activity. It also isn't found in iced tea or plain chocolate.",
      "Marijuana can distort perception and impair memory. It isn't in the foods Elena had, and she shows no change in perception.",
      "Heroin is an opioid that relieves pain and slows breathing. It wouldn't be in tea or chocolate or leave Elena wide awake."
    ]
  },
  {
    id: "q-cocaine-1",
    status: "draft",
    term: "cocaine",
    ced: ["1.3.C.2.i"], groups: ["drugs"],
    difficulty: 3,
    stem: "Caffeine and cocaine are both stimulants, but cocaine has a much stronger effect on mood, followed by a severe crash. Which of the following best explains cocaine's effect on mood and the crash?",
    choices: [
      "Cocaine takes the place of endorphins at their receptors, and mood drops once the drug lets go.",
      "Cocaine makes dopamine build up in the synapse, and mood drops once that extra dopamine is gone.",
      "Cocaine slows neural activity at first, and mood drops once that activity speeds up again.",
      "Cocaine blocks the receptors for dopamine, and mood drops once too little of it gets through."
    ],
    answer: 1,
    choiceRefs: ["opioid", "cocaine", "depressant", "antagonist"],
    hint: "Consider which neurotransmitter is tied to reward and what cocaine keeps neurons from doing with it.",
    explanation: "Cocaine blocks the reuptake of dopamine, a neurotransmitter tied to reward, so it builds up in the synapse and strongly affects mood. When the drug wears off, that extra dopamine is gone, which brings the crash.",
    feedback: [
      "Acting at endorphin receptors is how opioids such as heroin work. Cocaine mainly affects dopamine and similar neurotransmitters.",
      "Correct: cocaine blocks dopamine's reuptake, so dopamine builds up. When the drug wears off, the extra dopamine is gone and mood falls sharply.",
      "Slowing neural activity describes a depressant. The question says that cocaine is a stimulant, so it increases neural activity.",
      "Blocking receptors is what an antagonist does. Cocaine blocks reuptake instead, so at first more dopamine reaches the receptors."
    ]
  },
  {
    id: "q-depressant-1",
    status: "draft",
    term: "depressant",
    ced: ["1.3.C.2.ii"], groups: ["drugs"],
    difficulty: 2,
    stem: "Before a medical procedure, Kavya's doctor offers her a depressant. Kavya turns it down because she thinks it will make her depressed. Which of the following best corrects her misunderstanding?",
    choices: [
      "Depressants speed up neural activity, so the drug is meant to give her energy.",
      "Depressants distort perception, so the drug is meant to take her mind off things.",
      "Depressants relieve depression, so the drug is meant to lift her mood.",
      "Depressants slow neural activity, so the drug is meant to relax her."
    ],
    answer: 3,
    choiceRefs: ["stimulant", "hallucinogen", null, "depressant"],
    hint: "Ask what the drug lowers, or \"depresses,\" in the body.",
    explanation: "Kavya assumes that a depressant is named for the mood disorder. The name actually means that the drug lowers neural activity, which can calm a patient before a procedure.",
    feedback: [
      "Speeding up neural activity describes a stimulant, which could make a nervous patient feel more on edge.",
      "Distorting perception describes a hallucinogen. A depressant is given before a procedure for a different effect.",
      "Medicines that treat depression are antidepressants. The name depressant describes the drug's effect on neural activity, not a treatment for depression.",
      "Correct: the name describes slower neural activity, not a sad mood, and that slowing can help a nervous patient relax."
    ]
  },
  {
    id: "q-alcohol-1",
    status: "draft",
    term: "alcohol",
    ced: ["1.3.C.2.ii", "0.3"], groups: ["drugs", "experimental-design"],
    difficulty: 5,
    stem: "Dr. Eze randomly assigned adults to drink alcohol or a placebo that tasted the same. All were told that their drink had alcohol. They then drove in a simulator and rated their own driving from 1 to 10 (10 = excellent). Average results:\nAlcohol: 1.5 seconds to brake, self-rating 8\nPlacebo: 0.9 seconds to brake, self-rating 6\nWhich conclusion is best supported?",
    choices: [
      "Alcohol acted as a stimulant, because it raised people's confidence in their driving.",
      "Alcohol slowed people's reactions and made them worse judges of their own driving.",
      "Expecting alcohol slowed people's reactions, because both groups were told they had it.",
      "Alcohol slowed people's reactions but not their judgment, because they still rated themselves."
    ],
    answer: 1,
    choiceRefs: ["stimulant", "alcohol", "placebo-effect", null],
    hint: "Compare how each group actually drove with how well it thought it drove.",
    explanation: "Both groups expected alcohol, so the drug itself explains the differences between them. The alcohol group braked more slowly (1.5 seconds, not 0.9) but rated its driving better (8, not 6), a sign of impaired judgment.",
    feedback: [
      "Alcohol is a depressant, and the slower braking fits that. Higher confidence here reflects poorer judgment, not faster neural activity.",
      "Correct: the alcohol group took 0.6 seconds longer to brake yet rated its driving higher, so both reactions and judgment suffered.",
      "Both groups expected alcohol, so expectations can't explain why only the group that really drank it braked more slowly.",
      "Being able to give a rating doesn't make it accurate. The slower drivers gave themselves the higher rating, 8 compared with 6."
    ]
  },
  {
    id: "q-hallucinogen-1",
    status: "draft",
    term: "hallucinogen",
    ced: ["1.3.C.2.iii"], groups: ["drugs"],
    difficulty: 1,
    stem: "In a supervised medical study, Cyrus is given a drug. As he looks at a blank white wall, he sees colored patterns moving across it, and ten minutes feels to him like hours. Which type of drug was he most likely given?",
    choices: ["Hallucinogen", "Stimulant", "Depressant", "Opioid"],
    answer: 0,
    choiceRefs: ["hallucinogen", "stimulant", "depressant", "opioid"],
    hint: "Compare what is really on the wall with what Cyrus sees.",
    explanation: "Cyrus sees patterns that aren't there, and his sense of time is distorted. Changes like these in perception are typical of hallucinogens.",
    feedback: [
      "Correct: seeing patterns on a blank wall and misjudging time are changes in perception, the main effect of a hallucinogen.",
      "A stimulant mainly speeds up the body and raises alertness. Moving patterns on a blank wall point to a change in perception.",
      "A depressant mainly slows neural activity, making a person relaxed or drowsy. It wouldn't usually make someone see moving patterns.",
      "An opioid mainly relieves pain. The study describes changes in what Cyrus sees and how he senses time."
    ]
  },
  {
    id: "q-marijuana-1",
    status: "draft",
    term: "marijuana",
    ced: ["1.3.C.2.iii", "0.2"], groups: ["drugs", "research-methods"],
    difficulty: 2,
    stem: "Dr. Ibrahim plans a study in a place where marijuana is legal for adults. Adult volunteers will be randomly assigned to receive marijuana or a placebo and will then do several tasks. Based on what is known about marijuana, which hypothesis makes the most sense?",
    choices: [
      "The marijuana group will recall as many words as the placebo group.",
      "The marijuana group will react faster than the placebo group.",
      "The marijuana group will recall fewer words than the placebo group.",
      "The marijuana group will balance better than the placebo group."
    ],
    answer: 2,
    choiceRefs: [null, "stimulant", "marijuana", null],
    hint: "Recall what the drug does to thinking and coordination, not just to mood.",
    explanation: "A good hypothesis is testable and fits what is already known. Marijuana impairs memory and coordination, so Dr. Ibrahim should expect the marijuana group to remember fewer words.",
    feedback: [
      "This is testable, but it doesn't fit what is known: marijuana affects thinking and memory, not just mood.",
      "Faster reactions would fit a stimulant such as caffeine. Marijuana tends to impair coordination and slow responses.",
      "Correct: marijuana is known to impair memory, so lower recall in the marijuana group is a sensible, testable prediction.",
      "Marijuana impairs coordination, so the marijuana group would be expected to balance worse, not better."
    ]
  },
  {
    id: "q-opioid-1",
    status: "draft",
    term: "opioid",
    ced: ["1.3.C.2.iv"], groups: ["drugs"],
    difficulty: 3,
    stem: "Which of the following most accurately compares the opioids that doctors give after surgery with endorphins?",
    choices: [
      "Both reduce pain, but opioids do it by blocking the receptors that endorphins use.",
      "Both reduce pain, but only endorphins can also produce feelings of pleasure.",
      "Opioids reduce pain, while endorphins carry pain signals toward the brain.",
      "Both reduce pain at the same receptors, but only endorphins are made by the body."
    ],
    answer: 3,
    choiceRefs: ["antagonist", "endorphins", "substance-p", "opioid"],
    hint: "Think about why nerve cells would have receptors that opioids happen to fit.",
    explanation: "Opioids relieve pain because they mimic endorphins, acting at the same receptors. The difference is the source: the body makes endorphins, while the opioids are drugs.",
    feedback: [
      "A drug that blocked those receptors would be an antagonist, and it would cancel pain relief. Opioids activate the receptors.",
      "Opioids can produce strong feelings of pleasure too, which is one reason they carry a risk of addiction.",
      "Carrying pain signals describes substance P. Endorphins reduce pain, much as opioids do.",
      "Correct: opioids relieve pain by acting like endorphins at their receptors, but they come from outside the body."
    ]
  },
  {
    id: "q-heroin-1",
    status: "draft",
    term: "heroin",
    ced: ["1.3.C.2.iv", "1.3.C.3"], groups: ["drugs"],
    difficulty: 4,
    stem: "Dr. Fujita treats people recovering from heroin addiction. During their first week without the drug, many of them say that small bumps and aches hurt far more than they used to. Which of the following best explains this change?",
    choices: [
      "Heroin had been standing in for endorphins, so the body's own pain relief had weakened.",
      "Heroin had been blocking dopamine's reuptake, so pain signals had built up in the synapses.",
      "Heroin had been blocking endorphin receptors, so the body had stopped sensing pain relief.",
      "Heroin had been speeding up neural activity, so the body had become worn out and sore."
    ],
    answer: 0,
    choiceRefs: ["heroin", "cocaine", "antagonist", "stimulant"],
    hint: "Think about which natural chemicals heroin acts like and how the body might adjust to that.",
    explanation: "Heroin relieves pain by mimicking endorphins. With repeated use, the body adjusts to having the drug, so when it is gone, the body's own pain relief is too weak and small aches hurt more.",
    feedback: [
      "Correct: heroin mimics endorphins, so the body comes to rely on it. Without the drug, natural pain relief is weak for a while.",
      "Blocking dopamine's reuptake describes cocaine, and it wouldn't make pain signals build up. Heroin is an opioid that mimics endorphins.",
      "Blocking those receptors would make pain worse during use. Heroin activates them, which is why it relieves pain.",
      "Speeding up neural activity describes a stimulant. Heroin relieves pain and slows functions such as breathing."
    ]
  },
  {
    id: "q-tolerance-1",
    status: "draft",
    term: "tolerance",
    ced: ["1.3.C.3", "0.2"], groups: ["drugs", "research-methods"],
    difficulty: 4,
    stem: "Dr. Haas gives rats the same dose of a pain medicine every day for a month. She wants to know whether the rats develop tolerance, and not addiction or withdrawal. Which of the following should she compare?",
    choices: [
      "The rats' behavior on day 30 and on the day after the medicine stops",
      "The effort the rats make to get the medicine on day 1 and on day 30",
      "The pain relief the rats get from this medicine and from another on day 1",
      "The pain relief the rats get from one dose on day 1 and on day 30"
    ],
    answer: 3,
    choiceRefs: ["withdrawal", "addiction", null, "tolerance"],
    hint: "Decide which measurement she would have to repeat after weeks of use, and why.",
    explanation: "Tolerance means that a drug's effect weakens with repeated use. The dose never changes, so less pain relief on day 30 than on day 1 would show it.",
    feedback: [
      "New symptoms after the medicine stops would show withdrawal. They wouldn't show whether the dose had become less effective.",
      "Working harder and harder for the drug would point toward craving, a sign of addiction, not toward a weaker effect.",
      "This shows which medicine works better at first. Tolerance builds with repeated use, so she has to compare two points in time.",
      "Correct: if the same dose relieves less pain on day 30 than on day 1, the rats have developed tolerance."
    ]
  },
  {
    id: "q-addiction-1",
    status: "draft",
    term: "addiction",
    ced: ["1.3.C.3"], groups: ["drugs"],
    difficulty: 3,
    stem: "Which of the following best illustrates addiction, rather than tolerance or withdrawal?",
    choices: [
      "Fatima now needs two pain pills to get the same relief that one used to give her.",
      "Dmitri keeps taking pain pills he no longer needs, even after they cost him his job.",
      "Felix feels shaky and sweaty for two days after he stops taking his pain pills.",
      "Giulia takes pain pills for a week after surgery, just as her doctor told her to."
    ],
    answer: 1,
    choiceRefs: ["tolerance", "addiction", "withdrawal", null],
    hint: "Work out what each person's situation shows: a change in the dose, trouble after stopping, or something else.",
    explanation: "Dmitri doesn't need the pills and has lost his job because of them, yet he keeps taking them. Compulsive use despite harmful consequences sets addiction apart from tolerance and withdrawal.",
    feedback: [
      "Needing more of a drug for the same effect is tolerance. It can happen even when medicine is used as directed.",
      "Correct: Dmitri has no medical need for the pills and keeps using them despite serious harm, which points to addiction.",
      "Feeling sick after stopping a drug is withdrawal. Felix has stopped, and nothing suggests that he can't stay off the pills.",
      "Taking medicine as directed for a real need isn't addiction. Giulia shows no craving, loss of control, or harm."
    ]
  },
  {
    id: "q-withdrawal-1",
    status: "draft",
    term: "withdrawal",
    ced: ["1.3.C.3"], groups: ["drugs"],
    difficulty: 3,
    stem: "Dr. Kovacs had two groups of adults who smoked every day rate their irritability for two weeks. One group quit smoking after day 2, and the other kept smoking the same amount. Based on the graph, which concept best explains the difference between the groups on day 4?",
    figure: {
      type: "line",
      title: "Average irritability over two weeks",
      alt: "Line graph of irritability from day 0 to day 14. The group that kept smoking stays near 2. The group that quit after day 2 jumps from 2.0 to 6.4 on day 4, then falls slowly to 2.1 by day 14.",
      x: { label: "Day", min: 0, max: 14, step: 2 },
      y: { label: "Irritability (1 to 10)", min: 0, max: 10, step: 2 },
      series: [
        { name: "Quit after day 2", points: [[0, 2.1], [2, 2], [4, 6.4], [6, 5.9], [8, 4.6], [10, 3.3], [12, 2.5], [14, 2.1]] },
        { name: "Kept smoking", points: [[0, 2], [2, 2.2], [4, 2.1], [6, 2], [8, 2.2], [10, 2.1], [12, 2], [14, 2.1]] }
      ]
    },
    choices: ["Tolerance", "Addiction", "Withdrawal", "Placebo effect"],
    answer: 2,
    choiceRefs: ["tolerance", "addiction", "withdrawal", "placebo-effect"],
    hint: "Ask what the first group had just done when its line jumped.",
    explanation: "Both groups started near 2. Only the group that quit became much more irritable (6.4 on day 4), and the feeling faded by day 14. Unpleasant symptoms that follow stopping an addictive drug are withdrawal.",
    feedback: [
      "Tolerance means needing more of a drug for the same effect. One group quit, and the other's smoking never increased.",
      "Both groups smoked every day, so addiction alone doesn't explain why only the group that quit jumped to 6.4.",
      "Correct: irritability jumped from 2.0 to 6.4 only in the group that quit, then faded, the pattern expected after stopping an addictive drug.",
      "The placebo effect comes from expecting a fake treatment to work, and neither group was given a treatment."
    ]
  },
  // brain-structures
  {
    id: "q-brain-stem-1",
    status: "draft",
    term: "brain-stem",
    ced: ["1.4.A.1"], groups: ["brain-structures"],
    difficulty: 1,
    stem: "After a bad fall, scans show a small area of bleeding in Andre's head. It is pressing on his brain stem and on no other part of his brain. Which problem is the bleeding most likely to cause?",
    choices: ["Loss of sight", "Loss of childhood memories", "Slow, uneven breathing", "Trouble finding words"],
    answer: 2,
    choiceRefs: ["occipital-lobe", null, "brain-stem", "aphasia"],
    hint: "This is the oldest part of the brain, so think about how basic its work is.",
    explanation: "The brain stem controls basic life functions such as breathing and heart rate, so pressure on it can disrupt Andre's breathing. Sight, old memories, and language depend mainly on other parts of the brain.",
    feedback: [
      "Vision is processed mainly in the occipital lobes, at the back of the brain, not in the brain stem.",
      "Memories of the past depend mostly on areas higher in the brain. The brain stem handles basic life functions.",
      "Correct: the brain stem controls breathing and heart rate, so pressure on it can disrupt Andre's breathing.",
      "Trouble finding words is a sign of aphasia, which comes from damage to language areas in the cortex, not the brain stem."
    ]
  },
  {
    id: "q-medulla-1",
    status: "draft",
    term: "medulla",
    ced: ["1.4.A.1"], groups: ["brain-structures"],
    difficulty: 2,
    stem: "During a choir exercise, Akira holds his breath for as long as he can. After about a minute, he starts breathing again without deciding to. Which part of the brain most directly takes over his breathing at that point?",
    choices: ["Medulla", "Motor cortex", "Cerebellum", "Hippocampus"],
    answer: 0,
    choiceRefs: ["medulla", "motor-cortex", "cerebellum", "hippocampus"],
    hint: "Notice that Akira doesn't choose to start breathing again.",
    explanation: "Akira holds his breath on purpose, but the breathing that follows is automatic. The medulla, at the base of the brain stem, controls automatic breathing and heartbeat.",
    feedback: [
      "Correct: the medulla controls breathing automatically, so it takes over even while Akira is trying to hold his breath.",
      "The motor cortex helps Akira hold his breath on purpose. The breathing that starts again isn't his choice.",
      "The cerebellum coordinates movement and balance. It doesn't set the automatic rhythm of breathing.",
      "The hippocampus helps form new memories of facts and events. It doesn't control breathing."
    ]
  },
  {
    id: "q-reticular-activating-system-1",
    status: "draft",
    term: "reticular-activating-system",
    ced: ["1.4.A.2"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "After a car accident, tests show that Alejandra's heartbeat and breathing are normal and that her cerebral cortex is unharmed. Still, nothing wakes her: not loud voices, bright lights, or a pinch. Damage to which structure best explains her condition?",
    choices: ["Medulla", "Cerebellum", "Hippocampus", "Reticular activating system"],
    answer: 3,
    choiceRefs: ["medulla", "cerebellum", "hippocampus", "reticular-activating-system"],
    hint: "Separate the functions that still work from the one that has been lost.",
    explanation: "Alejandra's basic life functions and cortex are fine, but she can't be woken. Arousal and alertness depend on the reticular activating system in the brain stem.",
    feedback: [
      "The medulla controls heartbeat and breathing, and both are normal in Alejandra.",
      "Damage to the cerebellum would make Alejandra's movements clumsy and unsteady. It wouldn't usually keep her from waking.",
      "Damage to the hippocampus would make it hard to form new memories, but Alejandra could still wake up.",
      "Correct: this network keeps the brain awake and alert, so damage to it can leave a person impossible to wake."
    ]
  },
  {
    id: "q-reward-center-1",
    status: "draft",
    term: "reward-center",
    ced: ["1.4.A.2", "0.3"], groups: ["brain-structures", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Dlamini thinks that a small area of the rat brain is part of the reward center. For half of her rats, chosen at random, pressing a lever sends a mild electrical pulse to that area. For the rest, the lever does nothing. Which result would best support her idea?",
    choices: [
      "Rats with the working lever back away from it and freeze.",
      "Rats with the working lever press it again and again.",
      "Rats with the working lever stumble when they walk.",
      "Rats with the working lever press it as often as the others."
    ],
    answer: 1,
    choiceRefs: ["amygdala", "reward-center", "cerebellum", null],
    hint: "Think about how an animal acts toward something that feels good.",
    explanation: "The reward center produces pleasure and motivates animals to repeat what led to it. If the pulse reaches that system, rats whose lever works should press it far more than rats whose lever does nothing.",
    feedback: [
      "Backing away and freezing suggest fear, which is linked to the amygdala. A rewarding pulse should draw the rats back.",
      "Correct: if pulses to the area feel rewarding, rats should keep repeating the action that produces them.",
      "Stumbling would suggest that the pulse disrupts coordination, which depends on the cerebellum, not on reward.",
      "Equal pressing would suggest that the pulse makes no difference, which would count against Dr. Dlamini's idea."
    ]
  },
  {
    id: "q-cerebellum-1",
    status: "draft",
    term: "cerebellum",
    ced: ["1.4.A.3", "0.2"], groups: ["brain-structures", "research-methods"],
    difficulty: 2,
    stem: "Dr. Espinoza compares adults who have damage only to the cerebellum with healthy adults of the same age. On which of the following measures should she expect the largest difference between the groups?",
    choices: [
      "How many words they recall from a list an hour later",
      "How well they can pick out very faint sounds",
      "How steadily they walk heel to toe along a line",
      "How many objects they can name from photographs"
    ],
    answer: 2,
    choiceRefs: ["hippocampus", "temporal-lobe", "cerebellum", "cerebral-cortex"],
    hint: "Picture what the \"little brain\" helps a person do every day.",
    explanation: "The cerebellum coordinates movement and balance. A heel-to-toe walk depends on both, so it should separate the groups more than tests of memory, hearing, or naming.",
    feedback: [
      "Forming new memories of a word list depends mainly on the hippocampus, which isn't damaged in these adults.",
      "Processing sound is mainly the work of the temporal lobes, which aren't damaged in these adults.",
      "Correct: the cerebellum coordinates movement and balance, so damage to it should show most clearly in a careful walking test.",
      "Recognizing and naming objects depends mainly on the cerebral cortex, not on the cerebellum."
    ]
  },
  {
    id: "q-cerebral-cortex-1",
    status: "draft",
    term: "cerebral-cortex",
    ced: ["1.4.A.4"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "Dalia is writing a thank-you letter by hand. Which of the following most accurately compares what her cerebral cortex and her cerebellum contribute?",
    choices: [
      "The cortex chooses her words, and the cerebellum helps keep her pen strokes smooth.",
      "The cerebellum chooses her words, and the cortex helps keep her breathing steady.",
      "The cortex helps keep her balanced in her chair, and the cerebellum recalls the gift.",
      "The cerebellum makes sense of what she reads, and the cortex keeps her heart beating."
    ],
    answer: 0,
    choiceRefs: ["cerebral-cortex", "medulla", "cerebellum", "brain-stem"],
    hint: "Sort the task into the part that takes thought and the part that takes coordination.",
    explanation: "Writing a letter takes language and planning, which the cerebral cortex handles, and well-timed hand movements, which the cerebellum helps coordinate.",
    feedback: [
      "Correct: choosing words takes thinking and language, handled by the cortex, while the cerebellum coordinates the fine movements of writing.",
      "Both roles are wrong: language depends on the cortex, and steady breathing is controlled by the medulla.",
      "Balance is the cerebellum's job. Recalling the gift depends on other areas, including the cortex and hippocampus.",
      "Understanding written words depends on the cortex, and the brain stem keeps the heart beating."
    ]
  },
  {
    id: "q-limbic-system-1",
    status: "draft",
    term: "limbic-system",
    ced: ["1.4.A.4"], groups: ["brain-structures"],
    difficulty: 2,
    stem: "An illness has inflamed several connected structures deep inside Gabriela's brain. She has sudden bursts of fear, has trouble forming new memories, and feels hungry all the time. The illness has most likely affected her",
    choices: ["cerebellum", "limbic system", "corpus callosum", "medulla"],
    answer: 1,
    choiceRefs: ["cerebellum", "limbic-system", "corpus-callosum", "medulla"],
    hint: "Look for one group of structures that could account for all three symptoms.",
    explanation: "Fear is tied to the amygdala, new memories to the hippocampus, and hunger to the hypothalamus. All three structures belong to the limbic system.",
    feedback: [
      "Damage to the cerebellum would mainly cause clumsy movement and poor balance, which Gabriela doesn't have.",
      "Correct: the limbic system includes structures tied to fear, new memories, and hunger, so it covers all three symptoms.",
      "The corpus callosum carries messages between the hemispheres. Damage to it wouldn't explain fear, memory trouble, and hunger together.",
      "The medulla controls heartbeat and breathing. Damage there would threaten Gabriela's life rather than change her emotions and hunger."
    ]
  },
  {
    id: "q-thalamus-1",
    status: "draft",
    term: "thalamus",
    ced: ["1.4.A.4", "1.6.D.1"], groups: ["brain-structures", "other-senses"],
    difficulty: 3,
    stem: "Suppose an injury kept Hiro's thalamus from passing any messages on to his cortex. Which of the following would he most likely still be able to do normally?",
    choices: [
      "Hear a fire alarm in the hallway",
      "See the flashing lights of a fire truck",
      "Feel the heat of a fire on his skin",
      "Smell smoke coming from the kitchen"
    ],
    answer: 3,
    choiceRefs: [null, null, null, null],
    hint: "One sense takes a different route to the cortex than all the others.",
    explanation: "The thalamus relays messages from every sense except smell. If it stopped passing messages on, Hiro's hearing, sight, and touch would suffer, but smell could still reach the cortex.",
    feedback: [
      "Messages about sound pass through the thalamus on the way to the temporal lobes, so Hiro's hearing would be affected.",
      "Messages from the eyes pass through the thalamus on the way to the occipital lobes, so Hiro's vision would be affected.",
      "Messages about touch and temperature pass through the thalamus on the way to the parietal lobes, so this would be affected.",
      "Correct: smell is the one sense that isn't processed first in the thalamus, so Hiro could still notice the smoke."
    ]
  },
  {
    id: "q-hypothalamus-1",
    status: "draft",
    term: "hypothalamus",
    ced: ["1.4.A.4", "0.3"], groups: ["brain-structures", "motivation", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Jensen randomly assigns rats to two groups. In one group, she uses a drug to switch off a small part of the hypothalamus for a day; the other group gets an injection with no drug in it. Which dependent variable is most likely to differ between the groups?",
    choices: [
      "How much the rats eat and drink",
      "How well the rats recall a maze",
      "How well the rats cross a narrow beam",
      "How well the rats tell two tones apart"
    ],
    answer: 0,
    choiceRefs: ["hypothalamus", "hippocampus", "cerebellum", "thalamus"],
    hint: "Other brain structures have similar names, so make sure you have the right one in mind.",
    explanation: "The hypothalamus regulates hunger, thirst, and body temperature. Switching off part of it should show up in how much the rats eat and drink, more than in memory, balance, or hearing.",
    feedback: [
      "Correct: the hypothalamus regulates hunger and thirst, so switching off part of it should change eating and drinking.",
      "Remembering a maze depends mainly on the hippocampus, a different structure with a similar name.",
      "Crossing a narrow beam takes balance and coordination, which depend mainly on the cerebellum.",
      "Sound messages pass through the thalamus on the way to the cortex. The hypothalamus isn't a relay station for the senses."
    ]
  },
  {
    id: "q-pituitary-gland-1",
    status: "draft",
    term: "pituitary-gland",
    ced: ["1.4.A.4"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "Ivan, age 9, has barely grown in two years, and tests show that several of his glands are underactive. His hypothalamus is sending the right signals, and the underactive glands respond normally when doctors stimulate them directly. The problem is most likely in his",
    choices: ["hypothalamus", "thalamus", "pituitary gland", "amygdala"],
    answer: 2,
    choiceRefs: ["hypothalamus", "thalamus", "pituitary-gland", "amygdala"],
    hint: "Trace the chain of command, and find the link between the part that sends signals and the glands that respond.",
    explanation: "The hypothalamus and the other glands both work, so the problem must lie between them. The pituitary gland is directed by the hypothalamus and regulates growth and other glands.",
    feedback: [
      "The hypothalamus controls the pituitary gland, so it could cause these problems, but tests show that its signals are normal.",
      "The thalamus relays messages from the senses to the cortex. It doesn't regulate growth or other glands.",
      "Correct: the pituitary gland takes orders from the hypothalamus and regulates growth and other glands, so it is the link that is failing.",
      "The amygdala is involved in emotions such as fear. It doesn't regulate growth or direct other glands."
    ]
  },
  {
    id: "q-hippocampus-1",
    status: "draft",
    term: "hippocampus",
    ced: ["1.4.A.4"], groups: ["brain-structures"],
    difficulty: 4,
    stem: "Dr. Gallagher tested healthy adults and patients who all had damage to the same brain structure. Everyone recalled a word list right away and again an hour later, and then answered questions about their childhoods. Based on the graph, which structure was most likely damaged in the patients?",
    figure: {
      type: "bar",
      title: "Average percent correct on three memory tests",
      alt: "Bar graph of percent correct. List right away: patients 86, healthy adults 90. List an hour later: patients 11, healthy adults 72. Childhood questions: patients 83, healthy adults 85.",
      x: { label: "Memory test" },
      y: { label: "Percent correct", min: 0, max: 100, step: 20 },
      categories: ["Right away", "An hour later", "Childhood"],
      series: [
        { name: "Patients", values: [86, 11, 83] },
        { name: "Healthy adults", values: [90, 72, 85] }
      ],
      showValues: true
    },
    choices: ["Hypothalamus", "Amygdala", "Cerebellum", "Hippocampus"],
    answer: 3,
    choiceRefs: ["hypothalamus", "amygdala", "cerebellum", "hippocampus"],
    hint: "Find the one test on which the two groups differ, and ask what it requires.",
    explanation: "Patients recalled the list right away and remembered childhood, so attention and old memories were fine. They recalled only 11% an hour later, compared with 72% for healthy adults. The hippocampus helps form new memories of facts and events.",
    feedback: [
      "The hypothalamus regulates hunger, thirst, and body temperature. Damage there wouldn't explain a drop to 11% after an hour.",
      "The amygdala is mainly involved in emotion, especially fear. The graph shows a problem with keeping new facts.",
      "The cerebellum helps with learning movements. Recalling a list of words is a different kind of memory.",
      "Correct: the patients did well right away (86%) and on childhood questions (83%) but not an hour later (11%), so new memories weren't being kept."
    ]
  },
  {
    id: "q-amygdala-1",
    status: "draft",
    term: "amygdala",
    ced: ["1.4.A.4"], groups: ["brain-structures"],
    difficulty: 4,
    stem: "The monkeys in Dr. Bautista's lab won't reach past a toy snake, even for a favorite treat. After she switches off one small brain structure for an hour, they reach right past it. They still see clearly, eat their usual amount, and can learn and remember a new hiding place for treats. Which structure did she most likely switch off?",
    choices: ["Hypothalamus", "Amygdala", "Hippocampus", "Thalamus"],
    answer: 1,
    choiceRefs: ["hypothalamus", "amygdala", "hippocampus", "thalamus"],
    hint: "Use the last details about the monkeys to rule out explanations one at a time.",
    explanation: "The monkeys' vision, appetite, and memory are unchanged, so what has changed is their fear of the toy snake. Fear is closely tied to the amygdala.",
    feedback: [
      "The hypothalamus regulates hunger, so it could make treats more tempting. But the monkeys are eating their usual amount.",
      "Correct: only the monkeys' fear of the toy snake is gone, and the amygdala plays a central role in fear.",
      "Without the hippocampus, forming new memories would be hard, but the monkeys can still learn and remember a new hiding place.",
      "The thalamus relays sights to the cortex. The monkeys still see clearly, so it seems to be working."
    ]
  },
  {
    id: "q-corpus-callosum-1",
    status: "draft",
    term: "corpus-callosum",
    ced: ["1.4.A.4", "1.4.A.5"], groups: ["brain-structures", "brain-research"],
    difficulty: 4,
    stem: "When Dr. Desai taps a person's hand, the opposite side of the brain usually responds first, and the other side responds a few milliseconds later. When she taps either of Joaquin's hands, the opposite side responds normally, but the other side never does. Which structure is most likely missing or damaged in Joaquin's brain?",
    choices: ["Somatosensory cortex", "Thalamus", "Medulla", "Corpus callosum"],
    answer: 3,
    choiceRefs: ["somatosensory-cortex", "thalamus", "medulla", "corpus-callosum"],
    hint: "Trace the message from the hand, and find the step at which it stops.",
    explanation: "A tap reaches the opposite hemisphere normally with either hand, so touch itself is fine. The missing step is the message from one hemisphere to the other, which normally crosses the corpus callosum.",
    feedback: [
      "Each side of Joaquin's brain responds normally to a tap on the opposite hand, so both somatosensory areas are working.",
      "The thalamus relays touch messages up to the cortex. They arrive normally, since the opposite side always responds on time.",
      "The medulla controls heartbeat and breathing. It isn't the main link between the two hemispheres.",
      "Correct: each hemisphere gets its own message on time, but nothing passes across to the other, which is the corpus callosum's job."
    ]
  },
  {
    id: "q-occipital-lobe-1",
    status: "draft",
    term: "occipital-lobe",
    ced: ["1.4.A.4.i"], groups: ["brain-structures"],
    difficulty: 1,
    stem: "After a stroke, Isabel can't see anything to the left of where she is looking, no matter which eye she uses. Tests show that both of her eyes are perfectly healthy. Which lobe did the stroke most likely damage?",
    choices: ["Occipital", "Frontal", "Temporal", "Parietal"],
    answer: 0,
    choiceRefs: ["occipital-lobe", "frontal-lobe", "temporal-lobe", "parietal-lobe"],
    hint: "Her eyes work, so think about where the brain handles what they send.",
    explanation: "Isabel's eyes are healthy, so the problem is in how her brain processes what they send. The occipital lobes, at the back of the brain, process visual information.",
    feedback: [
      "Correct: the occipital lobes process visual information, so damage there can cause loss of sight even when the eyes are healthy.",
      "The frontal lobes are involved in planning, judgment, speaking, and voluntary movement, not in the basic processing of sight.",
      "The temporal lobes mainly process sound and help with language. Isabel's problem is with sight.",
      "The parietal lobes mainly process touch and body position. Isabel's problem is with sight."
    ]
  },
  {
    id: "q-occipital-lobe-2",
    status: "draft",
    term: "occipital-lobe",
    ced: ["1.4.A.4.i"], groups: ["brain-structures"],
    courses: ["dc-intro"],
    difficulty: 2,
    stem: "The diagram shows the left side of a brain, with each lobe lettered. Mirza lies still in a brain scanner and watches a silent video of colors swirling on a screen. In which lobe is activity most likely to rise the most?",
    image: { src: "brain-lobes-lettered.webp", alt: "The left side of a brain, front to the left, divided into four lettered lobes. W is the large lobe at the front. X is behind it, at the top and toward the back. Y is the lobe at the very back. Z is the lobe along the side, below W and X." },
    choices: ["Lobe W", "Lobe X", "Lobe Y", "Lobe Z"],
    answer: 2,
    choiceRefs: ["frontal-lobe", "parietal-lobe", "occipital-lobe", "temporal-lobe"],
    shuffle: false,
    hint: "Decide which sense the video uses, and then where in the brain that sense is processed.",
    explanation: "The video is silent, and Mirza isn't moving or making decisions, so the main task is seeing. Visual information is processed in the occipital lobe, at the back of the brain (lobe Y).",
    feedback: [
      "Lobe W is the frontal lobe, used mainly for planning, judgment, and movement. Mirza is only watching.",
      "Lobe X is the parietal lobe, which processes touch and body position. The video mainly uses vision.",
      "Correct: lobe Y is the occipital lobe, which processes visual information such as moving colors.",
      "Lobe Z is the temporal lobe, which processes sound. The video is silent."
    ]
  },
  {
    id: "q-temporal-lobe-1",
    status: "draft",
    term: "temporal-lobe",
    ced: ["1.4.A.4.ii"], groups: ["brain-structures"],
    difficulty: 1,
    stem: "Just before each of her seizures, Lucia hears a song that no one is playing. She doesn't see or feel anything unusual, and she can move normally. In which lobe do her seizures most likely begin?",
    choices: ["Occipital", "Parietal", "Temporal", "Frontal"],
    answer: 2,
    choiceRefs: ["occipital-lobe", "parietal-lobe", "temporal-lobe", "frontal-lobe"],
    hint: "Match the sense that is affected to the lobe that processes it.",
    explanation: "Lucia's only symptom is a sound that isn't there. The temporal lobes process sound, so the unusual activity most likely starts in one of them.",
    feedback: [
      "Unusual activity in the occipital lobes would more likely make Lucia see flashes or shapes, not hear a song.",
      "Unusual activity in the parietal lobes would more likely cause strange feelings on the skin, such as tingling.",
      "Correct: the temporal lobes process sound, so unusual activity there can make a person hear something that isn't playing.",
      "Unusual activity in the frontal lobes would more likely cause movements that Lucia didn't intend."
    ]
  },
  {
    id: "q-parietal-lobe-1",
    status: "draft",
    term: "parietal-lobe",
    ced: ["1.4.A.4.iii"], groups: ["brain-structures"],
    difficulty: 2,
    stem: "Since a head injury, Khalid can move his right arm easily, but he can't tell whether it is bent or straight unless he looks at it. With his eyes closed, he also can't tell a coin from a button in his right hand. Which lobe was most likely damaged?",
    choices: ["Frontal", "Parietal", "Occipital", "Temporal"],
    answer: 1,
    choiceRefs: ["frontal-lobe", "parietal-lobe", "occipital-lobe", "temporal-lobe"],
    hint: "Notice what Khalid can no longer do once his eyes are closed.",
    explanation: "Khalid has lost his sense of where his arm is and his ability to identify objects by touch. Both depend on the parietal lobes, near the top back of the brain.",
    feedback: [
      "The frontal lobes help control voluntary movement. Khalid can move his arm; he just can't sense where it is.",
      "Correct: the parietal lobes process touch and body position, the two abilities Khalid has lost in his right arm and hand.",
      "The occipital lobes process vision, and Khalid can tell where his arm is when he looks at it.",
      "The temporal lobes mainly process sound and help with language, not touch or body position."
    ]
  },
  {
    id: "q-parietal-lobe-2",
    status: "draft",
    term: "parietal-lobe",
    ced: ["1.4.A.4.iii"], groups: ["brain-structures"],
    courses: ["dc-intro"],
    difficulty: 3,
    stem: "The diagram shows the left side of a brain, with each lobe lettered. A small stroke damages lobe X in Nadia's brain. Which of the following is she most likely to notice?",
    image: { src: "brain-lobes-lettered.webp", alt: "The left side of a brain, front to the left, divided into four lettered lobes. W is the large lobe at the front. X is behind it, at the top and toward the back. Y is the lobe at the very back. Z is the lobe along the side, below W and X." },
    choices: [
      "Voices are harder for her to make out.",
      "Her right hand can't feel how hot the water is.",
      "Part of what she looks at is missing.",
      "Her plans for the day are harder to organize."
    ],
    answer: 1,
    choiceRefs: ["temporal-lobe", "parietal-lobe", "occipital-lobe", "frontal-lobe"],
    hint: "Work out which lobe is lettered X, and then recall which sense it handles.",
    explanation: "Lobe X, near the top back of the brain, is the parietal lobe. It processes touch, including temperature, and the left side of the brain handles the right side of the body.",
    feedback: [
      "Sound is processed mainly in the temporal lobes. That is lobe Z, along the side of the brain.",
      "Correct: lobe X is the parietal lobe, which processes touch, and the left one handles the right side of the body.",
      "Vision is processed in the occipital lobes, and damage to one can erase part of the view. That is lobe Y.",
      "Planning and organizing depend mainly on the frontal lobes. That is lobe W."
    ]
  },
  {
    id: "q-association-area-1",
    status: "draft",
    term: "association-area",
    ced: ["1.4.A.4.iii"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "Since a stroke, Jasmine can see a comb clearly enough to copy a drawing of it and to say that it is long and thin with many teeth. But she can't tell what it is by looking. When she runs a finger along the teeth, she knows at once. The stroke most likely damaged",
    choices: ["an association area", "the somatosensory cortex", "the motor cortex", "the thalamus"],
    answer: 0,
    choiceRefs: ["association-area", "somatosensory-cortex", "motor-cortex", "thalamus"],
    hint: "Compare taking in the details of an object with knowing what the object is.",
    explanation: "Jasmine's basic vision, touch, and movement all work. What is missing is the step that puts the visual details together and gives them meaning, which is the work of association areas.",
    feedback: [
      "Correct: Jasmine takes in every detail but can't combine them into something meaningful, and association areas do that kind of processing.",
      "The somatosensory cortex processes touch, and Jasmine recognizes the comb right away when she feels it.",
      "The motor cortex controls voluntary movement, and Jasmine can still draw and move her finger normally.",
      "The thalamus relays messages from the eyes to the cortex. Jasmine sees the comb clearly, so those messages are arriving."
    ]
  },
  {
    id: "q-somatosensory-cortex-1",
    status: "draft",
    term: "somatosensory-cortex",
    ced: ["1.4.A.4.iii"], groups: ["brain-structures"],
    difficulty: 4,
    stem: "Liam is awake during brain surgery so that he can tell the surgeon what he notices. When she lightly stimulates one spot, he feels a tingle in his right hand, though nothing has touched it and it doesn't move. Which area did she most likely stimulate?",
    choices: ["Left motor cortex", "Right motor cortex", "Left somatosensory cortex", "Right somatosensory cortex"],
    answer: 2,
    choiceRefs: ["motor-cortex", "motor-cortex", "somatosensory-cortex", "somatosensory-cortex"],
    hint: "Decide first whether Liam felt or did something, and then which side of the brain serves that hand.",
    explanation: "Liam feels something but doesn't move, which points to the somatosensory cortex rather than the motor cortex. Each side of the brain serves the opposite side of the body, so a tingle in the right hand comes from the left side.",
    feedback: [
      "The left side does serve the right hand, but stimulating the motor cortex would make the hand move, not tingle.",
      "The motor cortex would produce movement instead of a feeling, and the right side of the brain controls the left hand.",
      "Correct: a feeling without movement points to the somatosensory cortex, and the left side of the brain handles the right hand.",
      "The somatosensory cortex fits a tingle, but its right side processes feelings from the left hand."
    ]
  },
  {
    id: "q-somatosensory-cortex-2",
    status: "draft",
    term: "somatosensory-cortex",
    ced: ["1.4.A.4.iii"], groups: ["brain-structures"],
    courses: ["dc-intro"],
    difficulty: 4,
    stem: "The diagram shows the left side of a brain. During a scan, strip X in Bashir's brain becomes much more active, while strip W changes very little. What was Bashir most likely doing?",
    image: { src: "brain-strips-lettered.webp", alt: "The left side of a brain, front to the left. Two lettered strips run side by side from the top of the brain down its side, with a deep groove between them. Strip W is just in front of the groove, and strip X is just behind it." },
    choices: [
      "Tapping the fingers of his right hand",
      "Watching a soft brush move across a screen",
      "Feeling a soft brush on his right palm",
      "Feeling a soft brush on his left palm"
    ],
    answer: 2,
    choiceRefs: ["motor-cortex", "occipital-lobe", "somatosensory-cortex", "somatosensory-cortex"],
    hint: "Compare the jobs of the two strips, and then think about which side of the body this side of the brain serves.",
    explanation: "Strip X, at the front of the parietal lobe, is the somatosensory cortex, which processes touch. The left side of the brain handles the right side of the body, so it responds most to a touch on the right palm.",
    feedback: [
      "Tapping would make strip W, the motor cortex, much more active, but strip W changed very little.",
      "Watching mainly uses the occipital lobes, at the back of the brain, not strip X.",
      "Correct: strip X is the somatosensory cortex, and the left side of the brain processes touch from the right side of the body.",
      "Strip X does process touch, but a touch on the left palm mainly activates the right side of the brain."
    ]
  },
  {
    id: "q-frontal-lobe-1",
    status: "draft",
    term: "frontal-lobe",
    ced: ["1.4.A.4.iv"], groups: ["brain-structures"],
    difficulty: 2,
    stem: "A tumor is pressing on one of Laila's lobes. She can't plan her day the way she used to, makes careless choices with money, and has trouble moving her left hand. Her sight, hearing, and sense of touch are normal. Which lobe is the tumor most likely affecting?",
    choices: ["Parietal", "Temporal", "Occipital", "Frontal"],
    answer: 3,
    choiceRefs: ["parietal-lobe", "temporal-lobe", "occipital-lobe", "frontal-lobe"],
    hint: "Look for one lobe that handles both decisions and movement.",
    explanation: "Laila has trouble with planning, judgment, and voluntary movement. All three depend on the frontal lobes, just behind the forehead, while the senses handled by the other lobes are normal.",
    feedback: [
      "The parietal lobes process touch and body position. Laila's sense of touch is normal; her trouble is with moving.",
      "The temporal lobes process sound and help with language, and Laila's hearing is normal.",
      "The occipital lobes process visual information, and Laila's sight is normal.",
      "Correct: planning, judgment, and voluntary movement all depend on the frontal lobes, so one location explains all of Laila's symptoms."
    ]
  },
  {
    id: "q-linguistic-processing-1",
    status: "draft",
    term: "linguistic-processing",
    ced: ["1.4.A.4.ii", "1.4.A.4.iv", "0.3"], groups: ["brain-structures", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Lim wants to find the brain areas used in linguistic processing. She scans volunteers while they listen to a story in a language they speak. She also scans them while the same person reads the story in a language they don't know. Which of the following best explains why she adds the second recording?",
    choices: [
      "To find the areas that respond in the same way to both recordings",
      "To separate understanding language from just hearing a voice",
      "To show that the temporal lobes are active only during speech",
      "To keep the volunteers from knowing which language is being studied"
    ],
    answer: 1,
    choiceRefs: [null, "linguistic-processing", null, "single-blind-study"],
    hint: "List what the two recordings share, and then find the one thing that differs.",
    explanation: "Both recordings have the same voice and story, so both involve hearing speech. Only the first can be understood. Comparing them lets Dr. Lim pick out activity tied to language itself, not just sound.",
    feedback: [
      "Areas that respond equally to both could simply be processing sound. The areas she wants should respond more to the familiar language.",
      "Correct: both recordings are speech sounds, but only one can be understood, so extra activity during that one points to linguistic processing.",
      "The temporal lobes process many kinds of sound, and two recordings of speech couldn't show how they respond to anything else.",
      "Keeping volunteers unaware of their condition is the idea behind a single-blind study, but these volunteers can easily tell which language they know."
    ]
  },
  {
    id: "q-higher-order-thinking-1",
    status: "draft",
    term: "higher-order-thinking",
    ced: ["1.4.A.4.iv", "0.2"], groups: ["brain-structures", "research-methods"],
    difficulty: 2,
    stem: "Dr. Lopez wants to see which brain areas are most active during higher-order thinking. Which task should she give her volunteers while they are in the brain scanner?",
    choices: [
      "Watch a checkerboard pattern flash on a screen",
      "Tap one finger each time a tone plays",
      "Listen to a list of common words",
      "Decide which of two arguments is stronger"
    ],
    answer: 3,
    choiceRefs: ["occipital-lobe", "motor-cortex", "linguistic-processing", "higher-order-thinking"],
    hint: "Pick the task that a person couldn't do without weighing ideas.",
    explanation: "Dr. Lopez needs a task that brings out the process she is studying. Deciding which argument is stronger takes reasoning, while the other tasks need only basic sensing, simple movement, or listening.",
    feedback: [
      "Watching a pattern mainly involves basic visual processing in the occipital lobes, with little reasoning.",
      "Tapping to a tone takes hearing and a simple movement. It calls for little reasoning or problem solving.",
      "Listening to words involves linguistic processing, but the volunteers don't have to reason about anything.",
      "Correct: judging arguments takes reasoning and evaluation, so this task would call on higher-order thinking."
    ]
  },
  {
    id: "q-executive-functions-1",
    status: "draft",
    term: "executive-functions",
    ced: ["1.4.A.4.iv", "2.2.A.7"], groups: ["brain-structures", "thinking"],
    difficulty: 3,
    stem: "Grace writes thoughtful essays, solves hard logic puzzles, and remembers what she reads. But she starts big projects the night before they are due, skips from step to step in no clear order, and interrupts people even when she is trying not to. Grace most likely has a weakness in",
    choices: ["executive functions", "higher-order thinking", "linguistic processing", "explicit memory"],
    answer: 0,
    choiceRefs: ["executive-functions", "higher-order-thinking", "linguistic-processing", "explicit-memory"],
    hint: "Set aside what Grace does well, and ask what her three problems have in common.",
    explanation: "Grace reasons, writes, and remembers well. Her trouble is with planning ahead, organizing the steps of a project, and controlling impulses, which are all executive functions.",
    feedback: [
      "Correct: planning, organizing steps, and holding back impulses are executive functions, and these are what Grace struggles with.",
      "Higher-order thinking includes reasoning and problem solving, and Grace's logic puzzles and essays show that hers is strong.",
      "Linguistic processing is understanding and producing language, and Grace reads and writes well.",
      "Explicit memory holds facts and events. Grace remembers what she reads, so memory isn't the problem."
    ]
  },
  {
    id: "q-prefrontal-cortex-1",
    status: "draft",
    term: "prefrontal-cortex",
    ced: ["1.4.A.4.iv"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "Dr. Cho scanned people ages 5 to 30 and estimated the average age at which three brain areas looked fully mature:\nArea X: age 9\nArea Y: age 14\nArea Z: age 25\nOne of these areas is the prefrontal cortex. Based on these results, which area is it most likely to be, and what should get easier as it matures?",
    choices: [
      "Area X, and resisting a tempting but risky choice",
      "Area X, and keeping steady on a balance beam",
      "Area Z, and resisting a tempting but risky choice",
      "Area Z, and keeping steady on a balance beam"
    ],
    answer: 2,
    choiceRefs: [null, "cerebellum", "prefrontal-cortex", "cerebellum"],
    hint: "Settle two things: whether this area matures early or late, and what it helps a person do.",
    explanation: "The prefrontal cortex is among the last brain areas to mature, so it is most likely Area Z (age 25). It is central to judgment and impulse control, so resisting a risky choice should get easier as it matures.",
    feedback: [
      "The ability fits, but Area X matures at age 9, the earliest of the three. The prefrontal cortex is among the last areas to mature.",
      "Area X matures first, at age 9, while the prefrontal cortex matures late. Balance also depends mainly on the cerebellum.",
      "Correct: the prefrontal cortex matures late, which fits Area Z (age 25), and it is central to judgment and self-control.",
      "Area Z fits, since the prefrontal cortex matures late. But balance depends mainly on the cerebellum, not on the prefrontal cortex."
    ]
  },
  {
    id: "q-motor-cortex-1",
    status: "draft",
    term: "motor-cortex",
    ced: ["1.4.A.4.iv"], groups: ["brain-structures"],
    difficulty: 3,
    stem: "A spinal cord injury has left Kiran unable to move his arms, but his brain is unharmed. Engineers are building a robotic arm that will move when Kiran tries to move his own arm. Signals from which brain area would be most useful for controlling the robotic arm?",
    choices: ["Somatosensory cortex", "Motor cortex", "Cerebellum", "Hippocampus"],
    answer: 1,
    choiceRefs: ["somatosensory-cortex", "motor-cortex", "cerebellum", "hippocampus"],
    hint: "Ask where the command to move an arm on purpose would come from.",
    explanation: "The robotic arm has to follow Kiran's intended movements. The motor cortex, at the back of the frontal lobes, sends commands for voluntary movement, and it is unharmed.",
    feedback: [
      "The somatosensory cortex processes touch and body position coming in from the body. The robotic arm needs outgoing commands.",
      "Correct: the motor cortex sends the commands for voluntary movements, so it is active when Kiran tries to move his arm.",
      "The cerebellum helps make movements smooth and balanced, but the commands for a voluntary movement come mainly from another area.",
      "The hippocampus helps form new memories of facts and events. It doesn't send commands to move."
    ]
  },
  {
    id: "q-motor-cortex-2",
    status: "draft",
    term: "motor-cortex",
    ced: ["1.4.A.4.iv"], groups: ["brain-structures"],
    courses: ["dc-intro"],
    difficulty: 4,
    stem: "The diagram shows the left side of a brain. A tiny stroke damages part of strip W in Solveig's brain and nothing else. Which of the following is the most likely result?",
    image: { src: "brain-strips-lettered.webp", alt: "The left side of a brain, front to the left. Two lettered strips run side by side from the top of the brain down its side, with a deep groove between them. Strip W is just in front of the groove, and strip X is just behind it." },
    choices: ["Weakness in her right hand", "Weakness in her left hand", "Numbness in her right hand", "Numbness in her left hand"],
    answer: 0,
    choiceRefs: ["motor-cortex", "motor-cortex", "somatosensory-cortex", "somatosensory-cortex"],
    hint: "Settle two things: what the strip in front of the groove does, and which side of the body it serves.",
    explanation: "Strip W, at the back of the frontal lobe, is the motor cortex, which controls voluntary movement. Each side of the brain controls the opposite side of the body, so damage on the left can weaken the right hand.",
    feedback: [
      "Correct: strip W is the motor cortex, and the left side of the brain controls movement on the right side of the body.",
      "Strip W does control movement, but the diagram shows the left side of the brain, which controls the right hand.",
      "Numbness fits damage to the somatosensory cortex, which is strip X, just behind the groove.",
      "Numbness fits strip X, the somatosensory cortex, and the left hand is served by the right side of the brain."
    ]
  },

  // brain-research
  {
    id: "q-split-brain-research-1",
    status: "draft",
    term: "split-brain-research",
    ced: ["1.4.A.5", "1.4.A.5.ii"], groups: ["brain-research"],
    difficulty: 4,
    stem: "To treat severe epilepsy, surgeons cut Renata's corpus callosum. Later, while she stares at a dot, Dr. Vukovic briefly flashes two pictures at once: a spoon to the left of the dot and a comb to the right. He asks her to say what she saw, then to reach behind a screen with her left hand and pick out by touch what she saw. What will Renata most likely do?",
    choices: [
      "Say \"spoon\" and pick out the comb",
      "Say \"spoon\" and pick out the spoon",
      "Say \"comb\" and pick out the spoon",
      "Say \"comb\" and pick out the comb"
    ],
    answer: 2,
    choiceRefs: [null, null, "split-brain-research", null],
    hint: "Work out which side of the brain received each picture, then which side does the talking and which side guides that hand.",
    explanation: "The comb, on the right, went to Renata's left hemisphere, which usually controls speech. The spoon, on the left, went to her right hemisphere, which guides her left hand. With the corpus callosum cut, neither side could share what it saw.",
    feedback: [
      "This reverses the two sides. The speaking left hemisphere saw the comb, and the right hemisphere, which guides the left hand, saw the spoon.",
      "Her left hand would find the spoon, but the right hemisphere that saw it usually can't put it into words.",
      "Correct: her left hemisphere saw the comb and can name it, while her right hemisphere saw the spoon and guides her left hand.",
      "She would say \"comb,\" but her left hand is guided by the right hemisphere, which saw only the spoon."
    ]
  },
  {
    id: "q-hemispheric-specialization-1",
    status: "draft",
    term: "hemispheric-specialization",
    ced: ["1.4.A.5"], groups: ["brain-research"],
    difficulty: 4,
    stem: "Dr. Salazar tested people who had each had a stroke on one side of the brain.\nTrouble speaking: 36% after left-side strokes, 4% after right-side strokes\nTrouble recognizing faces: 6% after left-side strokes, 29% after right-side strokes\nWhich conclusion do these results best support?",
    choices: [
      "Each side of the brain controls the opposite side of the body.",
      "The two sides of the brain contribute differently to speech and face recognition.",
      "Only the left side of the brain plays any part in speech.",
      "After a stroke, the healthy side of the brain takes over the lost abilities."
    ],
    answer: 1,
    choiceRefs: ["contralateral-hemispheric-organization", "hemispheric-specialization", "hemispheric-specialization", "plasticity"],
    hint: "Compare the two percentages within each row, and don't go further than the numbers do.",
    explanation: "Speech problems were far more common after left-side strokes, and face problems after right-side strokes. That pattern fits hemispheric specialization: each side tends to be better at certain tasks.",
    feedback: [
      "This is true of the brain, but the study tested speech and face recognition, not movement or feeling on either side of the body.",
      "Correct: speech suffered more after left-side strokes (36% to 4%) and face recognition after right-side strokes (29% to 6%).",
      "\"Only\" goes too far: 4% of people with right-side strokes had trouble speaking too.",
      "That would be plasticity, but these numbers show which abilities were lost, not whether anyone got them back."
    ]
  },
  {
    id: "q-brocas-area-1",
    status: "draft",
    term: "brocas-area",
    ced: ["1.4.A.5.i"], groups: ["brain-research"],
    difficulty: 2,
    stem: "Since her stroke, Oksana still follows recipes read aloud and laughs at jokes on the radio. But when she asks for tea, all she can get out, slowly, is \"Want... tea... cup.\" She chews, smiles, and whistles normally. Which part of her brain was most likely damaged?",
    choices: ["Motor cortex", "Wernicke's area", "Hippocampus", "Broca's area"],
    answer: 3,
    choiceRefs: ["motor-cortex", "wernickes-area", "hippocampus", "brocas-area"],
    hint: "Sort out what she can still do with language from what she can't.",
    explanation: "Oksana understands what she hears and knows what she wants, but her speech is slow and broken. That pattern points to Broca's area, which controls speech production.",
    feedback: [
      "Damage here could weaken the mouth muscles, but Oksana chews, smiles, and whistles normally.",
      "Damage to Wernicke's area makes language hard to understand, but Oksana follows recipes and gets jokes.",
      "The hippocampus helps form new memories. Oksana's trouble is getting words out, not remembering.",
      "Correct: she understands language but struggles to produce it, which fits damage to Broca's area."
    ]
  },
  {
    id: "q-brocas-area-2",
    status: "draft",
    term: "brocas-area",
    ced: ["1.4.A.5.i"], groups: ["brain-research"],
    courses: ["dc-intro"],
    difficulty: 3,
    stem: "The diagram shows the left side of a brain. After a stroke damages area W, Leilani is asked to describe a photo of a boy throwing a ball to his dog. Which of the following is she most likely to do?",
    image: { src: "brain-areas-lettered.webp", alt: "The left side of a brain, front to the left, with four small lettered areas. W is low in the frontal lobe. X is toward the back of the upper temporal lobe. Y is near the top, at the back edge of the frontal lobe. Z is at the very back of the brain." },
    choices: [
      "Say smoothly, \"The ball is talking up the green of it.\"",
      "Speak clearly, but say that part of the photo is missing",
      "Speak clearly, but forget the photo a few minutes later",
      "Say slowly, \"Boy... ball... throw... dog.\""
    ],
    answer: 3,
    choiceRefs: ["wernickes-area", "occipital-lobe", "hippocampus", "brocas-area"],
    hint: "Work out which language area sits low in the frontal lobe, and then what a person needs it for.",
    explanation: "Area W, low in the left frontal lobe, is Broca's area, which controls speech production. Leilani would understand the photo and know what to say, but getting the words out would be slow and hard.",
    feedback: [
      "Smooth speech that makes little sense fits damage to Wernicke's area, which is area X.",
      "Losing sight of part of a photo fits damage to the occipital lobe, where area Z is. Her speech would stay clear.",
      "Forgetting new information within minutes fits damage to the hippocampus, which is deep inside the brain.",
      "Correct: area W is Broca's area, so her speech is slow and broken even though she knows what she wants to say."
    ]
  },
  {
    id: "q-wernickes-area-1",
    status: "draft",
    term: "wernickes-area",
    ced: ["1.4.A.5.i"], groups: ["brain-research"],
    difficulty: 3,
    stem: "Four patients in a hospital are recovering from strokes. Which patient's symptoms best fit damage to Wernicke's area?",
    choices: [
      "Ulises talks in long, easy sentences that make little sense, and simple requests confuse him.",
      "Rukmini does what the nurse asks but struggles to push out even two or three words.",
      "Percy talks and listens well, but he forgets each conversation within a few minutes.",
      "Sunniva chooses her words well, but weak lips and a weak tongue make her speech slurred."
    ],
    answer: 0,
    choiceRefs: ["wernickes-area", "brocas-area", "hippocampus", "motor-cortex"],
    hint: "Speaking easily and understanding language are separate abilities. Decide which one this area supports.",
    explanation: "Wernicke's area is involved in understanding language. Ulises can produce speech without effort, but his words don't make sense and he can't follow requests.",
    feedback: [
      "Correct: smooth speech that makes little sense, along with trouble understanding, fits damage to Wernicke's area.",
      "Rukmini understands but can't easily produce speech, which fits damage to Broca's area.",
      "Percy's language is fine. Trouble forming new memories points to the hippocampus.",
      "Sunniva's language is fine. Weak muscles for speaking point to areas that control movement, such as the motor cortex."
    ]
  },
  {
    id: "q-wernickes-area-2",
    status: "draft",
    term: "wernickes-area",
    ced: ["1.4.A.5.i"], groups: ["brain-research"],
    courses: ["dc-intro"],
    difficulty: 3,
    stem: "The diagram shows the left side of a brain, with four areas lettered. Since a stroke, Domingo can hear a doorbell and tell voices apart, and he talks easily. But he mixes up simple spoken requests, and his own sentences make little sense. Which area was most likely damaged?",
    image: { src: "brain-areas-lettered.webp", alt: "The left side of a brain, front to the left, with four small lettered areas. W is low in the frontal lobe. X is toward the back of the upper temporal lobe. Y is near the top, at the back edge of the frontal lobe. Z is at the very back of the brain." },
    choices: ["Area W", "Area X", "Area Y", "Area Z"],
    answer: 1,
    choiceRefs: ["brocas-area", "wernickes-area", "motor-cortex", "occipital-lobe"],
    shuffle: false,
    hint: "His hearing and his speech muscles work, so ask what is going wrong with the words themselves.",
    explanation: "Domingo can hear and speak, but he has trouble understanding language. That points to Wernicke's area, toward the back of the left temporal lobe (area X).",
    feedback: [
      "Area W is Broca's area. Damage there would make his speech slow and halting, but Domingo talks easily.",
      "Correct: area X is Wernicke's area, which is involved in understanding language.",
      "Area Y is in the motor cortex. Damage there would weaken movements, not his understanding of words.",
      "Area Z is in the occipital lobe, which processes vision. Domingo's trouble is with spoken language."
    ]
  },
  {
    id: "q-aphasia-1",
    status: "draft",
    term: "aphasia",
    ced: ["1.4.A.5.i"], groups: ["brain-research"],
    difficulty: 3,
    stem: "Quentin and Thelma each had a stroke in the left hemisphere. Quentin follows conversations but gets out only a few halting words. Thelma speaks quickly and smoothly, but her sentences make little sense, and she can't follow what others say. Which statement about them is most accurate?",
    choices: [
      "Only Quentin has aphasia, because Thelma can still speak smoothly.",
      "Only Thelma has aphasia, because Quentin still understands others.",
      "Both have aphasia, but different language areas were likely damaged.",
      "Both have aphasia, and the same language area was likely damaged."
    ],
    answer: 2,
    choiceRefs: ["aphasia", "aphasia", "aphasia", "aphasia"],
    hint: "Ask whether each person has lost some ability to use language, then whether they lost the same one.",
    explanation: "Aphasia covers trouble producing language or trouble understanding it. Quentin's halting speech suggests damage to Broca's area, and Thelma's smooth but confusing speech suggests damage to Wernicke's area.",
    feedback: [
      "Smooth speech doesn't rule out aphasia. Thelma's sentences make little sense, and she can't follow others.",
      "Understanding others doesn't rule out aphasia. Quentin has lost much of his ability to put thoughts into words.",
      "Correct: both lost language abilities to brain damage, Quentin's likely in Broca's area and Thelma's in Wernicke's area.",
      "Both do have aphasia, but their problems are nearly opposite, which points to two different areas."
    ]
  },
  {
    id: "q-contralateral-hemispheric-organization-1",
    status: "draft",
    term: "contralateral-hemispheric-organization",
    ced: ["1.4.A.5.ii"], groups: ["brain-research"],
    difficulty: 3,
    stem: "Dr. Rossi used fMRI to record activity in the motor cortex on each side of the brain. Volunteers tapped the fingers of the left hand, the right hand, both hands, or neither. Based on the graph, during which task did they most likely tap with the left hand only?",
    figure: {
      type: "bar",
      title: "Motor cortex activity during four tasks",
      alt: "Bar graph of the rise in activity in the left and right motor cortex. Task A: left 1.6, right 0.2. Task B: left 0.3, right 1.5. Task C: left 1.5, right 1.6. Task D: left 0.1, right 0.1.",
      x: { label: "Task" },
      y: { label: "Rise in activity (%)", min: 0, max: 2, step: 0.5, decimals: 1 },
      categories: ["Task A", "Task B", "Task C", "Task D"],
      series: [
        { name: "Left motor cortex", values: [1.6, 0.3, 1.5, 0.1] },
        { name: "Right motor cortex", values: [0.2, 1.5, 1.6, 0.1] }
      ],
      showValues: true
    },
    choices: ["Task A", "Task B", "Task C", "Task D"],
    answer: 1,
    choiceRefs: [null, "contralateral-hemispheric-organization", null, null],
    shuffle: false,
    hint: "First decide which side of the brain sends movement signals to the left hand.",
    explanation: "Each side of the brain controls the opposite side of the body, so moving the left hand should mainly activate the right motor cortex. In Task B the right side rose 1.5% and the left only 0.3%.",
    feedback: [
      "In Task A the left motor cortex was the busy side (1.6% to 0.2%), which fits tapping with the right hand.",
      "Correct: the right motor cortex was far more active (1.5% to 0.3%), and it controls the left side of the body.",
      "Both sides were very active in Task C (1.5% and 1.6%), which fits tapping with both hands.",
      "Neither side rose much in Task D (0.1% each), which fits not tapping at all."
    ]
  },
  {
    id: "q-plasticity-1",
    status: "draft",
    term: "plasticity",
    ced: ["1.4.A.6"], groups: ["brain-research"],
    difficulty: 3,
    stem: "When Saoirse was 5, surgeons stopped her dangerous seizures by removing the main language areas in her left hemisphere. At first she could barely talk. By age 12 she spoke well, and scans showed activity in her right hemisphere as she talked. Which of the following best explains her recovery?",
    choices: [
      "Her right hemisphere gradually took on work the left had done.",
      "New neurons grew and rebuilt the areas that had been removed.",
      "Her right hemisphere had been in charge of her speech all along.",
      "Speech relies equally on all brain areas, so losing a few hardly matters."
    ],
    answer: 0,
    choiceRefs: ["plasticity", null, "hemispheric-specialization", null],
    hint: "Compare where the scans showed activity with where the surgery took place.",
    explanation: "Saoirse lost her speech when the left-side areas were removed, then regained it as other areas became active for talking. The brain reorganized, which is plasticity.",
    feedback: [
      "Correct: her brain reorganized so that undamaged areas could handle speech, which is an example of plasticity.",
      "Removed brain areas don't grow back. The scans showed activity in the other hemisphere, not in rebuilt tissue.",
      "If the right side had always controlled her speech, removing areas on the left wouldn't have left her barely able to talk.",
      "Losing those areas mattered a great deal at first, so speech did depend on particular parts of her brain."
    ]
  },
  {
    id: "q-eeg-1",
    status: "draft",
    term: "eeg",
    ced: ["1.4.A.7"], groups: ["brain-research"],
    difficulty: 2,
    stem: "Dr. Obregon plays short melodies that sometimes contain a wrong note. She wants to know how many thousandths of a second pass before a listener's brain reacts to the mistake. She doesn't need to know exactly where in the brain the reaction happens. Which method fits her question best?",
    choices: ["fMRI", "Lesioning", "Case study", "EEG"],
    answer: 3,
    choiceRefs: ["fmri", "lesioning", "case-study", "eeg"],
    hint: "Her question is about when, not where.",
    explanation: "An EEG records the brain's electrical activity as it happens, so it can track a reaction within thousandths of a second. It is less exact about location, but Dr. Obregon doesn't need that.",
    feedback: [
      "fMRI is good at showing where activity happens, but it tracks blood flow, which changes too slowly for this question.",
      "Lesioning destroys brain tissue to see what changes. It wouldn't time a reaction, and it would harm her listeners.",
      "A case study looks at one person or a small group in depth. It doesn't time the brain's reactions by itself.",
      "Correct: an EEG picks up electrical activity from moment to moment, so it can time a very fast reaction."
    ]
  },
  {
    id: "q-fmri-1",
    status: "draft",
    term: "fmri",
    ced: ["1.4.A.7"], groups: ["brain-research"],
    difficulty: 3,
    stem: "Dr. Whitfield uses fMRI to scan volunteers while they look at photos of desserts and photos of buildings. One small brain area is more active during the dessert photos. Which conclusion do the scans best support?",
    choices: [
      "The area makes people crave desserts when they see them.",
      "The volunteers were imagining how the desserts would taste.",
      "The area received more blood during the dessert photos.",
      "The area reacted to each dessert within a few thousandths of a second."
    ],
    answer: 2,
    choiceRefs: [null, null, "fmri", "eeg"],
    hint: "Think about what this kind of scanner actually measures.",
    explanation: "fMRI tracks changes in blood flow, which rises in busy areas. The scans show that this area was more active during the dessert photos, but not that it causes cravings or what anyone was thinking.",
    feedback: [
      "The scans show that the area was active along with the photos. They can't show that it causes cravings.",
      "fMRI shows which areas are active, not what a person is thinking or imagining.",
      "Correct: fMRI measures activity through blood flow, so \"more active\" means that more blood went to that area.",
      "Blood flow changes over seconds, so fMRI can't time a reaction that precisely. An EEG would be better for that."
    ]
  },
  {
    id: "q-lesioning-1",
    status: "draft",
    term: "lesioning",
    ced: ["1.4.A.7"], groups: ["brain-research"],
    difficulty: 5,
    stem: "Earlier scans showed that a small brain area becomes active when rats smell a cat. Dr. Quispe lesions that area in half of her rats, chosen at random. The other rats go through the same surgery without the lesion. Afterward, the lesioned rats freeze much less often when they smell a cat. What does her study add to the scans?",
    choices: [
      "It shows that the area is active when rats smell a cat.",
      "It shows that the area helps produce the freezing.",
      "It shows that the area controls freezing without help from other areas.",
      "It shows that people with damage to this area would feel no fear."
    ],
    answer: 1,
    choiceRefs: ["fmri", "lesioning", "lesioning", null],
    hint: "A scan watches the brain at work. Think about what a researcher can learn by changing it.",
    explanation: "The scans showed only that the area was active along with the smell. Because destroying it reduced freezing, compared with rats that had the same surgery, the area must play some part in producing that response.",
    feedback: [
      "The scans had already shown this. The new study tells us what happens when the area is gone.",
      "Correct: the groups differed only in the lesion, so the drop in freezing shows that the area plays a part in it.",
      "This goes too far. The lesioned rats still froze sometimes, and other areas may be needed too.",
      "This goes too far. The study tested freezing in rats, not feelings of fear in people."
    ]
  },
  // sleep
  {
    id: "q-sleep-1",
    status: "draft",
    term: "sleep",
    ced: ["1.5.A.1"], groups: ["sleep"],
    difficulty: 3,
    stem: "On a long bus ride, Paloma falls asleep. She doesn't react to the passengers chatting around her, but she wakes when the driver announces her street. Her friend Theo says that sleep simply switches the mind off. Which of the following best evaluates his claim?",
    choices: [
      "He is right, because sleepers take in no sounds until they wake up.",
      "He is right about NREM sleep, because the mind is active only in REM sleep.",
      "He is wrong, because awareness is as high during sleep as when awake.",
      "He is wrong, because awareness is lower during sleep but not gone."
    ],
    answer: 3,
    choiceRefs: [null, "rem-sleep", "consciousness", "sleep"],
    hint: "Any good answer has to explain both the chatting and the announcement.",
    explanation: "Paloma didn't react to the chatting, so her awareness of her surroundings had dropped. But she woke at the name of her street and not at other talk, so she must still have been taking in some of what she heard.",
    feedback: [
      "If sleepers took in no sounds, the announcement couldn't have woken Paloma.",
      "Vivid dreams are typical of REM, but the mind doesn't switch off in NREM sleep. Sleepers can wake to meaningful sounds in either.",
      "If her awareness had been that high, Paloma would have noticed the chatting around her too.",
      "Correct: she missed the chatting but still caught her street's name, so sleep had lowered her awareness without ending it."
    ]
  },
  {
    id: "q-consciousness-1",
    status: "draft",
    term: "consciousness",
    ced: ["1.5.A.1"], groups: ["sleep"],
    difficulty: 1,
    stem: "Which of the following best illustrates a change in a person's level of consciousness?",
    choices: [
      "While washing dishes, Rohan gets so lost in thought that he stops noticing the radio.",
      "Vera's pupils widen as she walks into a dark theater, though she can't tell.",
      "A few minutes after a race, Stellan's heart slows to its usual rate.",
      "After a month of practice, Winona plays a guitar song with fewer mistakes."
    ],
    answer: 0,
    choiceRefs: ["consciousness", "autonomic-nervous-system", "parasympathetic-nervous-system", "plasticity"],
    hint: "Imagine asking each person, before and after, what was on their mind.",
    explanation: "Consciousness is awareness of yourself and your surroundings, and it has different levels. Rohan went from noticing the radio to being absorbed in his own thoughts.",
    feedback: [
      "Correct: Rohan's awareness shifted away from his surroundings and into his own thoughts, a change in level of consciousness.",
      "Pupils widen automatically through the autonomic nervous system. The change is in Vera's eyes, not in how aware she is overall.",
      "A slowing heart is the parasympathetic nervous system calming the body, not a change in awareness.",
      "Practice improved Winona's skill, which involves changes in the brain's connections, not in how aware she is."
    ]
  },
  {
    id: "q-circadian-rhythm-1",
    status: "draft",
    term: "circadian-rhythm",
    ced: ["1.5.A.2"], groups: ["sleep"],
    difficulty: 3,
    stem: "For two weeks, volunteers in Dr. Zamora's study will live in rooms with no windows, clocks, or phones, and the light will stay equally dim at all hours. They may sleep whenever they like. What will most likely happen to their sleep?",
    choices: [
      "They will get sleepy at no regular time, since nothing marks day and night.",
      "They will feel sleepy all day long, since the light never gets brighter.",
      "They will still get sleepy about once every 24 hours.",
      "They will get sleepy only after doing something tiring."
    ],
    answer: 2,
    choiceRefs: [null, null, "circadian-rhythm", "restoration-theory-of-sleep"],
    hint: "Ask whether the body needs a clock or a sunset to know when to sleep.",
    explanation: "The circadian rhythm comes from inside the body and runs on a cycle of about 24 hours. Without daylight or clocks, the volunteers' bedtimes may drift, but they should still get sleepy about once a day.",
    feedback: [
      "Light helps set the body clock, but the clock itself is inside the body and keeps running without signs of day and night.",
      "Dim light can affect sleepiness, but alertness still rises and falls each day with the body clock.",
      "Correct: the circadian rhythm keeps a cycle of about 24 hours even when nothing outside shows the time.",
      "Being active can add to the need for sleep, as the restoration theory suggests, but the body clock brings on sleepiness on quiet days too."
    ]
  },
  {
    id: "q-jet-lag-1",
    status: "draft",
    term: "jet-lag",
    ced: ["1.5.A.2"], groups: ["sleep"],
    difficulty: 2,
    stem: "Four people are traveling this week. Which of them is most likely to have trouble sleeping at night and staying alert during the day for several days after arriving?",
    choices: [
      "Pilar, who takes a 10-hour flight to a city in her own time zone",
      "Umberto, who takes a 7-hour flight to a city six time zones away",
      "Nell, who rides a train for 20 hours and crosses one time zone",
      "Tobias, who stays up late packing and then drives two hours to a nearby town"
    ],
    answer: 1,
    choiceRefs: [null, "jet-lag", null, null],
    hint: "A tiring trip and a body clock that's out of step aren't the same thing.",
    explanation: "Umberto's body clock will still be set to home, six hours off from local time. That mismatch is jet lag, and it can take several days for the circadian rhythm to adjust.",
    feedback: [
      "A long flight is tiring, but with no time change Pilar's body clock still matches the local time.",
      "Correct: his circadian rhythm will be about six hours out of step with local time, which causes jet lag.",
      "Nell's trip is the longest, but her body clock will be only an hour off, which is easy to adjust to.",
      "Tobias may be tired after one short night, but his body clock still matches the local time."
    ]
  },
  {
    id: "q-shift-work-1",
    status: "draft",
    term: "shift-work",
    ced: ["1.5.A.2"], groups: ["sleep"],
    difficulty: 3,
    stem: "Tariq's warehouse moves him to a new shift every week: days, then evenings, then overnights. He spends eight hours a day in bed in a dark, quiet room, yet he sleeps badly and feels groggy at work. Which change would most likely help him?",
    choices: [
      "Sleeping as late as he can on his days off",
      "Sleeping in a bright room after his overnight shifts",
      "Drinking coffee near the end of his overnight shifts",
      "Staying on the same shift for months at a time"
    ],
    answer: 3,
    choiceRefs: [null, "circadian-rhythm", "caffeine", "shift-work"],
    hint: "Think about what his body clock needs in order to catch up with his job.",
    explanation: "Shift work can disrupt the circadian rhythm. Tariq's hours change every week, so his body clock never has time to adjust, and a steady schedule would give it that chance.",
    feedback: [
      "Extra sleep might help for a day, but it moves his sleep hours around even more, so his body clock still can't settle.",
      "Light signals daytime to the body clock, so a bright room would make it harder to sleep after work.",
      "Coffee might perk him up for a while, but caffeine just before bedtime would make it harder to sleep.",
      "Correct: regular hours give his circadian rhythm time to adjust, which constantly changing shifts never allow."
    ]
  },
  {
    id: "q-nrem-stage-1-1",
    status: "draft",
    term: "nrem-stage-1",
    ced: ["1.5.A.3", "1.5.A.3.i"], groups: ["sleep"],
    difficulty: 2,
    stem: "Nikhil wears an EEG cap while he rests in a sleep lab. After a few minutes his eyes close and his brain waves begin to slow, but there are no sleep spindles or delta waves yet. When a researcher whispers his name, he opens his eyes and says, \"I wasn't asleep!\" Which stage of sleep was he most likely in?",
    choices: ["NREM Stage 1", "NREM Stage 2", "NREM Stage 3", "REM sleep"],
    answer: 0,
    choiceRefs: ["nrem-stage-1", "nrem-stage-2", "nrem-stage-3", "rem-sleep"],
    hint: "Consider how long he had been resting and how little it took to wake him.",
    explanation: "Nikhil had just drifted off, his brain waves were only starting to slow, and a whisper woke him. That fits NREM Stage 1, a sleep so light that people may not realize they were asleep.",
    feedback: [
      "Correct: he had just drifted off and woke so easily that he didn't think he had slept, which fits the lightest stage.",
      "Stage 2 is marked by sleep spindles, and his EEG hadn't shown any yet.",
      "Stage 3 is the deepest sleep, with delta waves. A whisper probably wouldn't wake someone from it.",
      "REM sleep usually comes much later, after the other stages, and its brain waves look nearly awake."
    ]
  },
  {
    id: "q-hypnagogic-sensations-1",
    status: "draft",
    term: "hypnagogic-sensations",
    ced: ["1.5.A.3.i"], groups: ["sleep"],
    difficulty: 1,
    stem: "Wendell has been in bed for only five minutes and is just drifting off when his mattress seems to tilt and he hears someone say his name. He sits up, but the room is empty and nothing has moved. He sleeps well the rest of the night. What did he most likely experience?",
    choices: ["REM rebound", "REM sleep behavior disorder", "Hypnagogic sensations", "Narcolepsy"],
    answer: 2,
    choiceRefs: ["rem-rebound", "rem-sleep-behavior-disorder", "hypnagogic-sensations", "narcolepsy"],
    hint: "Pay attention to when in the night this happened.",
    explanation: "Hypnagogic sensations are dreamlike experiences that can happen as a person drifts into Stage 1 sleep. Wendell felt and heard things that weren't there just as he was falling asleep.",
    feedback: [
      "REM rebound is extra REM sleep after losing some. Wendell had barely fallen asleep, and nothing suggests he had missed any.",
      "In this disorder, people act out their dreams during REM sleep, which comes well after the first five minutes.",
      "Correct: brief, dreamlike sensations while drifting off are common and don't mean that anything is wrong.",
      "Narcolepsy involves sudden attacks of sleep during the day. Wendell was falling asleep in bed at night."
    ]
  },
  {
    id: "q-nrem-stage-2-1",
    status: "draft",
    term: "nrem-stage-2",
    ced: ["1.5.A.3", "1.5.A.3.i"], groups: ["sleep"],
    difficulty: 2,
    stem: "Uma has been asleep in a sleep lab for about 15 minutes. Her EEG shows fairly slow waves, but every so often there is a quick flurry of much faster ones. Her eyes are still, and no large delta waves have appeared. Which stage of sleep is Uma most likely in?",
    choices: ["NREM Stage 1", "NREM Stage 2", "NREM Stage 3", "REM sleep"],
    answer: 1,
    choiceRefs: ["nrem-stage-1", "nrem-stage-2", "nrem-stage-3", "rem-sleep"],
    hint: "She is past the first moments of sleep, so think about what each later stage looks like on an EEG.",
    explanation: "The quick flurries of faster waves are sleep spindles, which mark NREM Stage 2. Large, slow delta waves would mean that Uma had reached Stage 3.",
    feedback: [
      "Stage 1 is the brief drift into sleep. Its brain waves slow down, but it doesn't have these flurries of fast waves.",
      "Correct: the flurries of fast waves are sleep spindles, the mark of Stage 2.",
      "Stage 3 is marked by large, slow delta waves, and none have appeared yet.",
      "In REM sleep the eyes dart around and the brain waves look nearly awake throughout, not just in short flurries."
    ]
  },
  {
    id: "q-nrem-stage-2-2",
    status: "draft",
    term: "nrem-stage-2",
    ced: ["1.5.A.3", "1.5.A.3.i"], groups: ["sleep"],
    difficulty: 3,
    stem: "The picture shows EEG recordings from four moments in Kenta's night, each in a different stage of sleep. A bracket marks a short burst in recording X. What does the burst suggest about Kenta at that moment?",
    image: { src: "sleep-eeg-lettered.svg", alt: "Four EEG recordings, each about four seconds long. W: small, fast, uneven waves. X: medium, fairly slow waves with a one-second burst of faster waves, marked by a bracket. Y: very large, slow waves, about one per second. Z: small, even waves, slower than those in W." },
    choices: [
      "He is just drifting off and would wake very easily.",
      "He is in the deepest sleep and would be hard to wake.",
      "He is having a vivid dream while his muscles are relaxed.",
      "He is in light sleep, past the first drift into it."
    ],
    answer: 3,
    choiceRefs: ["nrem-stage-1", "nrem-stage-3", "rem-sleep", "nrem-stage-2"],
    hint: "A short burst of fast waves on a slower background is the mark of one stage. Recall where that stage falls.",
    explanation: "The burst is a sleep spindle, which marks NREM Stage 2. That stage comes after the brief drift of Stage 1 and before the deep sleep of Stage 3.",
    feedback: [
      "Drifting off is NREM Stage 1, when the waves are small and fairly even, without bursts like this one, as in recording Z.",
      "The deepest sleep, NREM Stage 3, has large, slow delta waves, as in recording Y.",
      "Vivid dreams are typical of REM sleep, when small, fast waves continue throughout, as in recording W.",
      "Correct: the burst is a sleep spindle, the mark of NREM Stage 2, which falls between Stage 1 and Stage 3."
    ]
  },
  {
    id: "q-nrem-stage-3-1",
    status: "draft",
    term: "nrem-stage-3",
    ced: ["1.5.A.3", "1.5.A.3.i"], groups: ["sleep"],
    difficulty: 4,
    stem: "Researchers recorded Pavel's sleep for one night. The graph shows how long he spent in NREM Stage 3 and in REM sleep during each sleep cycle, but the two stages are labeled only X and Y. Compared with waking Pavel from Stage Y, waking him from Stage X would most likely be",
    figure: {
      type: "line",
      title: "Two stages of Pavel's sleep",
      alt: "Line graph of minutes spent in two stages over five sleep cycles. Stage X falls from 42 minutes in cycle 1 to 0 in cycle 5. Stage Y rises from 6 minutes in cycle 1 to 38 in cycle 5.",
      x: { label: "Sleep cycle (1 is first of the night)", min: 1, max: 5, step: 1 },
      y: { label: "Time in stage (minutes)", min: 0, max: 50, step: 10 },
      series: [
        { name: "Stage X", points: [[1, 42], [2, 28], [3, 12], [4, 3], [5, 0]] },
        { name: "Stage Y", points: [[1, 6], [2, 14], [3, 22], [4, 30], [5, 38]] }
      ]
    },
    choices: [
      "easier, and he would be more likely to describe a vivid dream",
      "easier, and he would be less likely to describe a vivid dream",
      "harder, and he would be more likely to describe a vivid dream",
      "harder, and he would be less likely to describe a vivid dream"
    ],
    answer: 3,
    choiceRefs: ["rem-sleep", null, null, "nrem-stage-3"],
    hint: "First use the change across the night to work out which stage is X.",
    explanation: "Stage 3 gets shorter as the night goes on and REM gets longer, so X, which falls from 42 minutes to 0, is Stage 3. It is the deepest sleep, and vivid dreams usually come in REM.",
    feedback: [
      "This describes REM sleep, but REM gets longer through the night. That is Stage Y, which rises from 6 to 38 minutes.",
      "Vivid dreams are less likely in Stage X, but X is Stage 3, the deepest sleep, so waking him would be harder.",
      "Waking him would be harder, but vivid dreams usually come in REM sleep, which is Stage Y here.",
      "Correct: X shrinks from 42 minutes to 0, so it is Stage 3, the deepest sleep, while vivid dreams are typical of REM."
    ]
  },
  {
    id: "q-rem-sleep-1",
    status: "draft",
    term: "rem-sleep",
    ced: ["1.5.A.3", "1.5.A.3.ii"], groups: ["sleep"],
    difficulty: 3,
    stem: "At 4 a.m. in a sleep lab, a volunteer's EEG shows fast brain waves much like those of someone awake. An assistant decides that the volunteer has woken up, but Dr. Yamada thinks she is in REM sleep. Which other finding would best support Dr. Yamada?",
    choices: [
      "Her muscles are limp, and her eyes dart under closed lids.",
      "Her muscles are tense, and she shifts to get comfortable.",
      "Her brain waves soon change to large, slow delta waves.",
      "Her brain waves show a few short sleep spindles."
    ],
    answer: 0,
    choiceRefs: ["rem-sleep", null, "nrem-stage-3", "nrem-stage-2"],
    hint: "In this stage, the brain and the body seem to tell two different stories.",
    explanation: "In REM sleep, the brain is nearly as active as when awake, but the muscles are relaxed. Limp muscles with darting eyes would show that she is asleep, despite her awake-like brain waves.",
    feedback: [
      "Correct: an active brain in a relaxed body, along with rapid eye movements, is the pattern of REM sleep.",
      "Tense muscles and shifting around would support the assistant's view that she had woken up.",
      "Delta waves mark NREM Stage 3, so this would show deep sleep, not that she had been in REM.",
      "Sleep spindles mark NREM Stage 2. They wouldn't show that the awake-like waves came from REM."
    ]
  },
  {
    id: "q-rem-sleep-2",
    status: "draft",
    term: "rem-sleep",
    ced: ["1.5.A.3", "1.5.A.3.ii"], groups: ["sleep"],
    difficulty: 4,
    stem: "The picture shows EEG recordings from four moments in one night, each in a different stage of sleep. (The bracket in recording X marks a short burst of fast waves.) Dr. Novak wakes the sleeper at one of these moments, and she describes a long, vivid dream. Which recording was most likely made just before she woke?",
    image: { src: "sleep-eeg-lettered.svg", alt: "Four EEG recordings, each about four seconds long. W: small, fast, uneven waves. X: medium, fairly slow waves with a one-second burst of faster waves, marked by a bracket. Y: very large, slow waves, about one per second. Z: small, even waves, slower than those in W." },
    choices: ["Recording W", "Recording X", "Recording Y", "Recording Z"],
    answer: 0,
    choiceRefs: ["rem-sleep", "nrem-stage-2", "nrem-stage-3", "nrem-stage-1"],
    shuffle: false,
    hint: "Vivid dreams usually come when the sleeping brain is nearly as active as it is when awake.",
    explanation: "Vivid dreams usually come in REM sleep, when the brain is nearly as active as when awake. Recording W has the small, fast waves that fit an active brain.",
    feedback: [
      "Correct: the small, fast waves look much like those of someone awake, which fits REM sleep, when vivid dreams usually come.",
      "The bracketed burst of fast waves is a sleep spindle, the mark of NREM Stage 2, when vivid dreams are less common.",
      "Large, slow delta waves mark NREM Stage 3, the deepest sleep, when vivid dreams are less common.",
      "Slower, even waves without spindles fit NREM Stage 1. A sleeper may have brief dreamlike sensations then, but rarely a long dream."
    ]
  },
  {
    id: "q-rem-rebound-1",
    status: "draft",
    term: "rem-rebound",
    ced: ["1.5.A.3.ii"], groups: ["sleep"],
    difficulty: 4,
    stem: "For four nights, Dr. Tanaka wakes Group 1 whenever they enter REM sleep. She wakes Group 2 just as often, but only from NREM sleep, so they still get their usual amount of REM. On the fifth night, everyone sleeps without being woken. What should she expect on the fifth night?",
    choices: [
      "Both groups will spend more time than usual in REM sleep.",
      "Neither group will spend more time than usual in REM sleep.",
      "Only Group 1 will spend more time than usual in REM sleep.",
      "Only Group 2 will spend more time than usual in REM sleep."
    ],
    answer: 2,
    choiceRefs: [null, null, "rem-rebound", null],
    hint: "Both groups had broken sleep, so look for what only one of them lost.",
    explanation: "After people are deprived of REM sleep, they tend to have more of it when they can. Group 1 lost REM sleep for four nights, but Group 2 got its usual amount.",
    feedback: [
      "Both groups had broken sleep, but Group 2 still got its usual REM, so it has no lost REM to make up.",
      "Group 1 went four nights with very little REM sleep, and the body tends to make up for that.",
      "Correct: only Group 1 was deprived of REM sleep, so only that group should show REM rebound.",
      "This is backward. Group 2 lost some NREM sleep, while Group 1 lost REM."
    ]
  },
  {
    id: "q-activation-synthesis-theory-1",
    status: "draft",
    term: "activation-synthesis-theory",
    ced: ["1.5.A.4"], groups: ["sleep"],
    difficulty: 4,
    stem: "Two researchers disagree about dreams. Dr. Nilsson favors the activation-synthesis theory, while Dr. Ortega favors the consolidation theory of dreams. Which finding would best support Dr. Nilsson's side?",
    choices: [
      "Volunteers who dream about a new maze get through it faster the next day.",
      "After volunteers sit still all day, the brain's movement areas fire in REM, and dreams of running follow.",
      "Volunteers kept from REM sleep for several nights spend more time in it afterward.",
      "Students who sleep after studying recall more, whether or not they remember a dream."
    ],
    answer: 1,
    choiceRefs: ["consolidation-theory-of-dreams", "activation-synthesis-theory", "rem-rebound", "memory-consolidation-theory-of-sleep"],
    hint: "Ask what each researcher would say a dream is made from.",
    explanation: "The activation-synthesis theory says that dreams are the brain's attempt to make sense of random neural activity. These dreams match what the movement areas were doing, not anything the volunteers did that day.",
    feedback: [
      "This supports Dr. Ortega: dreaming about the maze seems to help store what was learned.",
      "Correct: the dreams match the brain's own activity, not the day's events, as if the brain made a story to fit it.",
      "This is REM rebound. It shows that the body makes up for lost REM, not where dreams come from.",
      "This supports the memory consolidation theory of sleep. It is about why people sleep, not why they dream."
    ]
  },
  {
    id: "q-consolidation-theory-of-dreams-1",
    status: "draft",
    term: "consolidation-theory-of-dreams",
    ced: ["1.5.A.4"], groups: ["sleep"],
    difficulty: 3,
    stem: "On the night after her first day of lifeguard training, Thandiwe dreams about pulling swimmers from a pool. Which comment would a supporter of the consolidation theory of dreams most likely make?",
    choices: [
      "\"Her brain got random signals and built a story around them.\"",
      "\"The dream shows that her tired body was repairing itself.\"",
      "\"Sleep would help her remember the training just as much without the dream.\"",
      "\"Dreaming about the rescues is helping her hold on to what she practiced.\""
    ],
    answer: 3,
    choiceRefs: ["activation-synthesis-theory", "restoration-theory-of-sleep", "memory-consolidation-theory-of-sleep", "consolidation-theory-of-dreams"],
    hint: "This theory gives the dream itself a job to do.",
    explanation: "The consolidation theory of dreams says that dreaming helps process the day's experiences and store them in memory. Thandiwe's dream goes back over what she learned that day.",
    feedback: [
      "This is the activation-synthesis theory, which says dreams come from random neural activity.",
      "This is closer to the restoration theory of sleep, which is about repairing the body, not about dreams.",
      "This gives the credit to sleep and none to the dream, which fits the memory consolidation theory of sleep instead.",
      "Correct: this theory says that the dream helps process the day's training and store it in memory."
    ]
  },
  {
    id: "q-memory-consolidation-theory-of-sleep-1",
    status: "draft",
    term: "memory-consolidation-theory-of-sleep",
    ced: ["1.5.A.5"], groups: ["sleep"],
    difficulty: 5,
    stem: "At noon, volunteers in Dr. Pham's study learn 40 word pairs. Half, chosen at random, then nap for 90 minutes while the others sit quietly awake. That evening, everyone rates how rested they feel and takes memory tests. Which result would best support the memory consolidation theory of sleep over the restoration theory?",
    choices: [
      "The nap group recalls more of the pairs, but both groups feel equally rested.",
      "The nap group feels more rested, but both groups recall equally many pairs.",
      "The nap group recalls more of the pairs and also feels more rested.",
      "The nap group learns a new list faster, but both groups recall equally many of the first pairs."
    ],
    answer: 0,
    choiceRefs: ["memory-consolidation-theory-of-sleep", "restoration-theory-of-sleep", null, "restoration-theory-of-sleep"],
    hint: "Look for a result that one theory predicts and the other can't easily explain.",
    explanation: "The memory consolidation theory says that sleep strengthens memories already formed, such as the pairs learned at noon. If the nap group recalls more of them without feeling any more rested, restoration can't easily explain the difference.",
    feedback: [
      "Correct: the nap strengthened memories formed before it, and equal ratings make it unlikely that feeling rested explains the difference.",
      "This favors restoration: the nap refreshed people but did nothing for the memories formed before it.",
      "This fits both theories. Better recall might come from stronger memories or from being more rested.",
      "Learning new things faster suggests a refreshed brain, which favors restoration. The memories formed before the nap were no stronger."
    ]
  },
  {
    id: "q-restoration-theory-of-sleep-1",
    status: "draft",
    term: "restoration-theory-of-sleep",
    ced: ["1.5.A.5"], groups: ["sleep"],
    difficulty: 2,
    stem: "At a two-week swim camp, Zadie trains six hours a day using strokes she has known for years. She has always slept well at home, but at camp she starts sleeping ten hours a night instead of eight. Which of the following best explains the change?",
    choices: ["Memory consolidation theory of sleep", "REM rebound", "Restoration theory of sleep", "Activation-synthesis theory"],
    answer: 2,
    choiceRefs: ["memory-consolidation-theory-of-sleep", "rem-rebound", "restoration-theory-of-sleep", "activation-synthesis-theory"],
    hint: "Compare what is new about her days at camp with what isn't.",
    explanation: "Zadie's days are much harder on her body, but she isn't learning new strokes. The restoration theory says that sleep repairs the body and refills its resources, so harder days should bring a need for more sleep.",
    feedback: [
      "This theory says sleep strengthens new memories, but Zadie is using strokes she already knows well.",
      "REM rebound follows a loss of REM sleep. Zadie had been sleeping well, and her total sleep went up.",
      "Correct: hard training uses up more of the body's resources, so she needs more sleep to repair and refill them.",
      "This theory explains where dreams come from, not how much sleep a person needs."
    ]
  },
  {
    id: "q-insomnia-1",
    status: "draft",
    term: "insomnia",
    ced: ["1.5.A.6"], groups: ["sleep"],
    difficulty: 1,
    stem: "For eight months, Yesenia has lain awake until 2 or 3 a.m. most nights, even though she goes to bed at 10 in a dark, quiet room. She works regular daytime hours and hasn't traveled. Her husband says that she breathes normally once she is asleep. Which of the following best fits her experience?",
    choices: ["Sleep apnea", "Insomnia", "Jet lag", "Narcolepsy"],
    answer: 1,
    choiceRefs: ["sleep-apnea", "insomnia", "jet-lag", "narcolepsy"],
    hint: "Pin down which part of sleeping is hard for her, and for how long it has been a problem.",
    explanation: "Yesenia has had trouble falling asleep most nights for eight months, and travel, work hours, and breathing problems are ruled out. That pattern fits insomnia.",
    feedback: [
      "Sleep apnea means that breathing stops again and again during sleep, but Yesenia breathes normally.",
      "Correct: she has had trouble falling asleep for months, with no travel or odd work hours to explain it.",
      "Jet lag comes from crossing time zones and passes within days. Yesenia hasn't traveled.",
      "Narcolepsy brings sudden attacks of sleep. Yesenia's problem is that sleep won't come."
    ]
  },
  {
    id: "q-narcolepsy-1",
    status: "draft",
    term: "narcolepsy",
    ced: ["1.5.A.6"], groups: ["sleep"],
    difficulty: 1,
    stem: "Rafael gets a full night's sleep, and tests show that he breathes normally all night. Even so, he fell asleep twice this week without warning, once in the middle of a sentence and once while paying for groceries. Which of the following best explains these episodes?",
    choices: ["Insomnia", "Sleep apnea", "REM rebound", "Narcolepsy"],
    answer: 3,
    choiceRefs: ["insomnia", "sleep-apnea", "rem-rebound", "narcolepsy"],
    hint: "His nights are fine, so focus on how sleep comes during the day.",
    explanation: "Rafael falls asleep suddenly in the middle of everyday activities, even after a full night's sleep with normal breathing. Such attacks of sleep are the main sign of narcolepsy.",
    feedback: [
      "People with insomnia have trouble falling or staying asleep at night, but Rafael sleeps through the night.",
      "Sleep apnea can make people very sleepy by day, but tests show that Rafael's breathing doesn't stop at night.",
      "REM rebound is extra REM sleep after losing some. Rafael gets a full night's sleep, so he hasn't been deprived.",
      "Correct: sudden, uncontrollable attacks of sleep during ordinary activities point to narcolepsy."
    ]
  },
  {
    id: "q-rem-sleep-behavior-disorder-1",
    status: "draft",
    term: "rem-sleep-behavior-disorder",
    ced: ["1.5.A.6"], groups: ["sleep"],
    difficulty: 3,
    stem: "Several times this month, Suresh has kicked and swung his fists in bed at around 5 a.m. Each time his wife woke him, he knew at once where he was and described a dream that matched his movements, such as fighting off a dog. Which of the following best fits these episodes?",
    choices: ["REM sleep behavior disorder", "Somnambulism", "Hypnagogic sensations", "Narcolepsy"],
    answer: 0,
    choiceRefs: ["rem-sleep-behavior-disorder", "somnambulism", "hypnagogic-sensations", "narcolepsy"],
    hint: "Use the time of night and what he remembers to work out which stage of sleep he was in.",
    explanation: "Suresh's movements matched dreams he could describe, and they came near morning, when REM sleep is longest. In REM sleep behavior disorder, the muscles don't relax during REM, so people act out their dreams.",
    feedback: [
      "Correct: moving in ways that match a remembered dream, late in the night, means his muscles aren't relaxing during REM sleep.",
      "Sleepwalking usually happens in NREM Stage 3, early in the night, and people rarely remember a dream that goes with it.",
      "These happen while drifting off to sleep, not at 5 a.m. after a night of sleep.",
      "Narcolepsy involves sudden attacks of sleep during the day, not kicking and punching at night."
    ]
  },
  {
    id: "q-sleep-apnea-1",
    status: "draft",
    term: "sleep-apnea",
    ced: ["1.5.A.6"], groups: ["sleep"],
    difficulty: 2,
    stem: "Xiomara falls asleep within minutes, keeps the same bedtime all week, and believes she sleeps nine hours straight. Still, she is exhausted every day. Her roommate says that Xiomara snores loudly, goes silent for 15 seconds, and then gasps, over and over all night. Which of the following best explains why she is so tired?",
    choices: [
      "She enters REM sleep suddenly during the day.",
      "She lies awake for a long time at night.",
      "She wakes briefly many times without remembering it.",
      "Her body clock doesn't match her daily schedule."
    ],
    answer: 2,
    choiceRefs: ["narcolepsy", "insomnia", "sleep-apnea", "circadian-rhythm"],
    hint: "Think about what the silence and gasping would do to a night's sleep.",
    explanation: "The silences followed by gasps suggest that Xiomara's breathing keeps stopping, as in sleep apnea. Each pause wakes her for a moment, so her nine hours are broken up even though she doesn't know it.",
    feedback: [
      "That can happen in narcolepsy, but her roommate describes a breathing problem at night, not sudden sleep in the daytime.",
      "That would be insomnia, but Xiomara falls asleep within minutes.",
      "Correct: in sleep apnea, each pause in breathing causes a short awakening, so sleep is broken even if it seems solid.",
      "A mismatched body clock can cause tiredness, but her bedtime is steady, and it wouldn't explain the silences and gasps."
    ]
  },
  {
    id: "q-somnambulism-1",
    status: "draft",
    term: "somnambulism",
    ced: ["1.5.A.6"], groups: ["sleep"],
    difficulty: 4,
    stem: "Orla, 8, goes to bed at 9. At 10, still asleep, she walks downstairs, puts her shoes in the refrigerator, and goes back to bed. It is the third such night this month. In the morning she is surprised to hear about it. Her brother says that she was acting out a dream during REM sleep. Which evidence best suggests that he is wrong?",
    choices: [
      "It was the third time this month.",
      "It happened early in the night, and she recalled nothing.",
      "She stayed asleep the whole time.",
      "She went back to bed without anyone's help."
    ],
    answer: 1,
    choiceRefs: [null, "somnambulism", null, null],
    hint: "Ask which detail would be unusual for someone who had been acting out a dream.",
    explanation: "Sleepwalking usually happens in NREM Stage 3, which is longest early in the night, and people rarely remember it. REM periods are longer toward morning, and people who act out dreams can often describe them.",
    feedback: [
      "Both sleepwalking and acting out dreams can happen many times, so this doesn't separate the two explanations.",
      "Correct: an episode early in the night with no memory of it fits sleepwalking in NREM Stage 3, not a dream acted out in REM.",
      "People stay asleep in both cases, whether they are sleepwalking or acting out a dream, so this fits her brother's idea just as well.",
      "This shows that she could find her way, but it doesn't show which stage of sleep she was in."
    ]
  },

  // ===== Sensation & Perception =====
  // sensation
  {
    id: "q-sensation-1",
    status: "draft",
    term: "sensation",
    ced: ["1.6.A.1"], groups: ["sensation"],
    difficulty: 2,
    stem: "Which of the following best illustrates sensation, rather than perception?",
    choices: [
      "Bruno reads a smudged word by guessing from the rest of the sentence.",
      "Cells in Abena's ears respond to a faint hum and signal her brain.",
      "Carmen decides from a friend's tone of voice that he is joking.",
      "Declan looks up at a cloud and sees the shape of a rabbit."
    ],
    answer: 1,
    choiceRefs: ["top-down-processing", "sensation", "perception", "perception"],
    hint: "Look for a step that happens before anyone works out what something means.",
    explanation: "The cells in Abena's ears are only picking up a hum and passing it along. In the other examples, someone is already interpreting what was seen or heard.",
    feedback: [
      "Bruno uses what he knows about the sentence to work out the word. That is top-down processing, a kind of perception.",
      "Correct: receptors pick up the hum and send the information on, before any meaning is attached to it.",
      "Judging what a tone of voice means is interpretation, so this is perception. Sensation would be her ears picking up the sound.",
      "Seeing a rabbit in a cloud means organizing shapes into something familiar, which is perception."
    ]
  },
  {
    id: "q-stimulus-1",
    status: "draft",
    term: "stimulus",
    ced: ["1.6.A.1"], groups: ["sensation"],
    difficulty: 1,
    stem: "While Javier reads on the couch, a drop of cold water falls from the ceiling onto his neck. Receptors in his skin send signals to his brain, and he jumps up. What is the stimulus in this example?",
    choices: ["The receptors in his skin", "The signals sent to his brain", "The drop of cold water", "The jump off the couch"],
    answer: 2,
    choiceRefs: [null, "transduction", "stimulus", null],
    hint: "Put the events in order and ask what set off all the others.",
    explanation: "The cold drop is what Javier's skin detects, and it starts the chain of events that ends with his jump.",
    feedback: [
      "Receptors do the detecting. The stimulus is the thing they detect.",
      "The signals are the result of transduction, which happens after the skin has been touched.",
      "Correct: the drop is what his senses detect, and it triggers everything that follows.",
      "The jump is his response. The stimulus is what he is responding to."
    ]
  },
  {
    id: "q-transduction-1",
    status: "draft",
    term: "transduction",
    ced: ["1.6.A.1"], groups: ["sensation"],
    difficulty: 2,
    stem: "Dr. Dubois studies mice with a rare gene change. Light enters their eyes and is focused sharply on the retina, and the vision areas of their brains are healthy. But when the light strikes their rods and cones, no neural signals are produced. Which process is the first to fail?",
    choices: ["Transduction", "Accommodation", "Perception", "Sensory adaptation"],
    answer: 0,
    choiceRefs: ["transduction", "accommodation-vision", "perception", "sensory-adaptation"],
    hint: "The light arrives where it should. Think about what the brain needs in place of light.",
    explanation: "The brain can't use light itself. In these mice, light reaches the rods and cones but is never turned into neural signals, so transduction fails.",
    feedback: [
      "Correct: light reaches the rods and cones, but its energy is never converted into neural signals.",
      "Accommodation is the lens focusing light on the retina. The stem says that the light is focused sharply.",
      "Perception is the brain's interpretation of signals. It can't begin here, but only because an earlier step failed.",
      "Sensory adaptation is a drop in sensitivity to something that doesn't change. These cells never respond, even at first."
    ]
  },
  {
    id: "q-absolute-threshold-1",
    status: "draft",
    term: "absolute-threshold",
    ced: ["1.6.A.1"], groups: ["sensation"],
    difficulty: 4,
    stem: "Dr. Bergman played faint tones to Fatima many times at each volume, once on the day before a loud concert and again the morning after. Based on the graph, which of the following best describes the change in her hearing?",
    figure: {
      type: "line",
      title: "Fatima's hearing tests",
      alt: "Line graph of the percent of tones Fatima detected at volumes from 0 to 40 decibels. Before the concert, detection climbs from 5% at 0 decibels to 50% at 10 and 90% at 20. After the concert, it stays near 0 at first, then reaches 50% at 25 decibels and 90% at 35. Both lines reach 100% by 40.",
      x: { label: "Volume of tone (decibels)", min: 0, max: 40, step: 5 },
      y: { label: "Tones detected (%)", min: 0, max: 100, step: 10 },
      series: [
        { name: "Before concert", points: [[0, 5], [5, 20], [10, 50], [15, 75], [20, 90], [25, 100], [30, 100], [35, 100], [40, 100]] },
        { name: "After concert", points: [[0, 0], [5, 0], [10, 5], [15, 15], [20, 30], [25, 50], [30, 75], [35, 90], [40, 100]] }
      ]
    },
    choices: [
      "Her absolute threshold fell from about 25 to about 10 decibels.",
      "Her absolute threshold rose from about 20 to about 35 decibels.",
      "Her absolute threshold stayed the same, at about 40 decibels.",
      "Her absolute threshold rose from about 10 to about 25 decibels."
    ],
    answer: 3,
    choiceRefs: ["absolute-threshold", "absolute-threshold", "absolute-threshold", "absolute-threshold"],
    hint: "Decide which percent on the vertical axis matters, then read across to each line.",
    explanation: "The absolute threshold is the level detected half the time. Fatima detected 50% of the tones at 10 decibels before the concert and at 25 decibels after it.",
    feedback: [
      "These are the right two volumes in the wrong order. She detected 50% at 10 decibels before the concert and at 25 after it.",
      "At 20 and 35 decibels, she detected about 90% of the tones. The absolute threshold is read at 50%.",
      "At 40 decibels, she detected every tone on both days, but the absolute threshold is the level detected half the time.",
      "Correct: the lines cross 50% at 10 decibels before the concert and at 25 after it, so she needed louder tones."
    ]
  },
  {
    id: "q-just-noticeable-difference-1",
    status: "draft",
    term: "just-noticeable-difference",
    ced: ["1.6.A.2", "0.2"], groups: ["sensation", "research-methods"],
    difficulty: 3,
    stem: "Dr. Calderon wants to measure volunteers' just-noticeable difference for brightness. Which of the following procedures should she use?",
    choices: [
      "Show two equally bright lamps and brighten one until volunteers can tell them apart half the time.",
      "Show one lamp and dim it until volunteers can detect its light only half the time.",
      "Show one lamp for ten minutes and have volunteers rate how bright it seems every minute.",
      "Turn off the lights and time how long it takes volunteers to see a very faint lamp."
    ],
    answer: 0,
    choiceRefs: ["just-noticeable-difference", "absolute-threshold", "sensory-adaptation", "light-and-dark-adaptation"],
    hint: "Ask whether each procedure is about seeing a light at all or about comparing one light with another.",
    explanation: "A just-noticeable difference is about detecting a change. Only the procedure with two lamps finds how much brighter one must be before volunteers notice.",
    feedback: [
      "Correct: this finds how large a change in brightness has to be before volunteers notice it half the time.",
      "This finds the dimmest light that volunteers can detect at all, which is the absolute threshold.",
      "This tracks how a steady light seems over time, which would test sensory adaptation. No change in the light is being detected.",
      "This measures dark adaptation, the eyes slowly becoming more sensitive in the dark. It doesn't compare two levels of brightness."
    ]
  },
  {
    id: "q-sensory-adaptation-1",
    status: "draft",
    term: "sensory-adaptation",
    ced: ["1.6.A.2"], groups: ["sensation"],
    difficulty: 4,
    stem: "Volunteers in Dr. Anand's lab wear a special contact lens that holds a tiny picture in front of one eye. The contact moves with the eye, so the picture always lands on exactly the same spot on the retina. After several seconds, what will volunteers most likely report?",
    choices: [
      "The picture gets sharper, because the eye has had more time to focus on it.",
      "The picture switches to its opposite colors, because the eye is still looking at it.",
      "The picture fades, because the same receptors are stimulated without a break.",
      "The picture looks just as it did at first, because nothing about it has changed."
    ],
    answer: 2,
    choiceRefs: ["accommodation-vision", "afterimage", "sensory-adaptation", null],
    hint: "In normal vision, the eyes make tiny movements all the time. Consider what the eye misses when the picture moves along with it.",
    explanation: "The picture never moves on the retina, so the same receptors get constant, unchanging stimulation and respond less and less. Normally, small eye movements prevent this.",
    feedback: [
      "The lens focuses a picture within about a second. More seconds of unchanging stimulation make receptors respond less, not more.",
      "An afterimage in opposite colors shows up after a person looks away from something. This picture is still in view.",
      "Correct: receptors that get constant, unchanging stimulation respond less over time, so the picture disappears from view.",
      "An unchanging picture is the very thing that receptors stop responding to. The picture would last only if it kept moving to new receptors."
    ]
  },
  {
    id: "q-webers-law-1",
    status: "draft",
    term: "webers-law",
    ced: ["1.6.A.2"], groups: ["sensation"],
    difficulty: 5,
    stem: "Elif holds objects with her eyes closed. When she holds a 100-gram weight, the smallest added weight she can notice is 2 grams. If Weber's law holds, which of the following changes is she most likely to notice?",
    choices: [
      "3 grams added to a 250-gram book",
      "6 grams added to a 200-gram phone",
      "10 grams added to an 800-gram purse",
      "15 grams added to a 1,000-gram melon"
    ],
    answer: 1,
    choiceRefs: [null, "webers-law", null, null],
    hint: "Compare each added weight with the weight of the object, not with the other added weights.",
    explanation: "Elif needs a change of about 2% (2 grams out of 100). Adding 6 grams to 200 is 3%, while the other changes are all 1.5% or less.",
    feedback: [
      "Three grams is more than the 2 she noticed before, but a 250-gram object needs a change of about 5 grams.",
      "Correct: she needs about 2%, or 4 grams for a 200-gram object, and 6 grams is more than that.",
      "Ten grams is only 1.25% of 800. She would need a change of about 16 grams.",
      "This is the largest amount, but it is only 1.5% of 1,000. She would need a change of about 20 grams."
    ]
  },
  {
    id: "q-synesthesia-1",
    status: "draft",
    term: "synesthesia",
    ced: ["1.6.A.3"], groups: ["sensation"],
    difficulty: 3,
    stem: "Greta says that hearing certain names makes her taste foods. Dr. Jafari asks for the taste of 50 names and, without warning, repeats the test six months later. Greta gives the same answer for 47 names. Volunteers who made up tastes and tried to remember them match on only 12. Which conclusion do the results best support?",
    choices: [
      "Greta shows sensory interaction, since her taste and smell work together.",
      "Greta is a supertaster, since she notices tastes that other people miss.",
      "Greta is making up the tastes, since some of her answers changed.",
      "Greta has synesthesia, since a name keeps setting off the same taste."
    ],
    answer: 3,
    choiceRefs: ["sensory-interaction", "supertaster", null, "synesthesia"],
    hint: "Notice which sense is being stimulated and which sense the experience belongs to.",
    explanation: "A sound sets off a taste even though Greta isn't eating anything. Her 47 matches, compared with 12 for people who made tastes up, suggest that the experience is real and lasting.",
    feedback: [
      "In sensory interaction, one sense changes how something sensed by another seems. Here, Greta tastes foods with nothing in her mouth.",
      "Supertasters experience real foods more intensely because they have more taste receptors. Greta's tastes come from hearing names.",
      "Only 3 of 50 answers changed. People who really did make up tastes matched on just 12.",
      "Correct: hearing sets off an experience of taste, and 47 of 50 matches suggest that it's more than imagination or memory."
    ]
  },
  {
    id: "q-sensory-interaction-1",
    status: "draft",
    term: "sensory-interaction",
    ced: ["1.6.A.3", "0.3"], groups: ["sensation", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Kapoor gives volunteers identical potato chips to eat while wearing headphones. Each volunteer is randomly assigned to hear the sound of the crunching made either louder or softer. Those who hear louder crunching rate the chips as crisper. Which of the following correctly names the independent variable and the concept that the results show?",
    choices: [
      "Volume of the crunching; sensory interaction",
      "Volume of the crunching; synesthesia",
      "Crispness ratings; sensory interaction",
      "Crispness ratings; synesthesia"
    ],
    answer: 0,
    choiceRefs: ["sensory-interaction", "synesthesia", "sensory-interaction", "synesthesia"],
    hint: "First find what the researcher changed. Then decide whether sound altered a real feeling in the mouth or created one from nothing.",
    explanation: "Dr. Kapoor changed the volume of the crunching, so that is the independent variable. What volunteers heard changed how the chips felt to them, which is sensory interaction.",
    feedback: [
      "Correct: she controlled the volume, and what volunteers heard changed how crisp the chips seemed.",
      "The variable is right, but in synesthesia, one sense sets off a separate experience in another. These volunteers were judging real chips.",
      "The concept is right, but the ratings are what she measured, so they are the dependent variable.",
      "The ratings are the dependent variable, and synesthesia would mean that a sound alone set off a feeling, with no chips."
    ]
  },
  // vision
  {
    id: "q-retina-1",
    status: "draft",
    term: "retina",
    ced: ["1.6.B.1"], groups: ["vision"],
    difficulty: 2,
    stem: "Dr. Lozano is testing an implant for people who are blind because their rods and cones have died. A tiny chip picks up light that the eye has focused and passes electrical signals to nearby cells that connect to the brain. Which part of the eye is the chip taking over for?",
    choices: ["Lens", "Visual nerve", "Blind spot", "Retina"],
    answer: 3,
    choiceRefs: ["lens", "visual-nerve", "blind-spot", "retina"],
    hint: "Think about where the cells that have died are normally found.",
    explanation: "Rods and cones are in the retina, where focused light lands and is turned into neural signals. The chip now does that job.",
    feedback: [
      "The lens focuses light. In these patients, light is already focused when it reaches the chip.",
      "The visual nerve carries signals to the brain. The chip still depends on it to pass messages along.",
      "The blind spot has no rods or cones and doesn't respond to light, so there is no job there to take over.",
      "Correct: the lost rods and cones belong to the retina, and the chip does their work of turning light into signals."
    ]
  },
  {
    id: "q-blind-spot-1",
    status: "draft",
    term: "blind-spot",
    ced: ["1.6.B.1"], groups: ["vision"],
    difficulty: 3,
    stem: "Callum learns that each of his eyes has a blind spot. He covers one eye and stares straight ahead at a patterned wall, but he sees no hole in the pattern. Which of the following best explains why?",
    choices: [
      "His rods take over in the area where there are no cones.",
      "His brain fills in the missing area to match what is around it.",
      "His receptors in that area have adapted to the pattern.",
      "His visual cortex is healthy, so he has no blind spot."
    ],
    answer: 1,
    choiceRefs: ["rods", "blind-spot", "sensory-adaptation", "blindsight"],
    hint: "Ask which of these could be true of a spot that has no rods or cones at all.",
    explanation: "No receptors pick up the part of the wall that falls on the blind spot. Callum's brain covers the gap with the surrounding pattern, so the wall looks complete.",
    feedback: [
      "The blind spot has no rods either, because it is where the visual nerve leaves the eye.",
      "Correct: the eye sends no information from that spot, so the brain completes the pattern using the area around it.",
      "Receptors can adapt to something that doesn't change, but the blind spot has no receptors at all.",
      "Everyone has a blind spot in each eye. Damage to the visual cortex is linked to blindsight, which is something else."
    ]
  },
  {
    id: "q-blind-spot-2",
    status: "omitted",
    term: "blind-spot",
    ced: ["1.6.B.1"], groups: ["vision"],
    difficulty: 3,
    stem: "The diagram shows an eye cut in half, seen from the side. Dr. Zapata shines a tiny dot of light onto one spot at a time at the back of a volunteer's eye. The volunteer sees the dot at every spot but one. Which spot is it, and why?",
    image: { src: "eye-lettered.svg", alt: "An eye cut in half and seen from the side, front to the left, with four lettered parts. W is a clear oval behind the opening at the front. X is a small dip in the inner lining, at the center of the back wall. Y is the place a little lower where a thick cord leaves the back of the eye. Z is on the same lining, up along the top of the eye." },
    choices: [
      "Spot X, because it has no rods or cones",
      "Spot X, because its cells detect only color",
      "Spot Y, because it has no rods or cones",
      "Spot Z, because its cells can't detect color"
    ],
    answer: 2,
    choiceRefs: ["fovea", "fovea", "blind-spot", "rods"],
    hint: "Look at how the inner lining differs at the three spots.",
    explanation: "The visual nerve leaves the eye at Y, so there is no room for rods and cones there. Light that lands on that spot isn't detected.",
    feedback: [
      "Having no rods or cones would explain it, but spot X is the fovea, which is packed with cones.",
      "Spot X is the fovea, which gives the sharpest vision. Its cones detect detail as well as color, so the dot would be seen.",
      "Correct: Y is where the visual nerve leaves the eye, so no cells there can detect the light.",
      "Many cells at Z are rods, which don't detect color. They do detect light, so the dot would be seen."
    ]
  },
  {
    id: "q-visual-nerve-1",
    status: "draft",
    term: "visual-nerve",
    ced: ["1.6.B.1"], groups: ["vision"],
    difficulty: 2,
    stem: "Multiple sclerosis has damaged the myelin in one part of Asher's visual system. Tests show that light is focused clearly on his retina and that his rods and cones respond right away. But messages leaving his eye take much longer than usual to arrive at his brain. Which structure is most likely damaged?",
    choices: ["Lens", "Fovea", "Visual nerve", "Occipital lobe"],
    answer: 2,
    choiceRefs: ["lens", "fovea", "visual-nerve", "occipital-lobe"],
    hint: "Follow the path from the eye to the brain and find where the delay occurs.",
    explanation: "The eye responds on time, but its messages reach the brain late. The slowdown is in the axons that connect the two, which form the visual nerve.",
    feedback: [
      "The lens focuses light and has no axons or myelin. Asher's eye focuses light clearly.",
      "The fovea is the part of the retina with the sharpest vision. Asher's rods and cones respond right away.",
      "Correct: this bundle of axons links the eye to the brain, and axons that lose myelin carry messages more slowly.",
      "The occipital lobe processes messages after they reach the brain. Asher's messages are late before they get there."
    ]
  },
  {
    id: "q-lens-1",
    status: "draft",
    term: "lens",
    ced: ["1.6.B.2"], groups: ["vision"],
    difficulty: 1,
    stem: "One part of Esther's eye has turned cloudy. A surgeon takes it out and puts in a clear plastic one. The new part can't bend, so Esther now sees distant signs sharply but needs glasses to read. Which part of her eye was replaced?",
    choices: ["Lens", "Retina", "Fovea", "Visual nerve"],
    answer: 0,
    choiceRefs: ["lens", "retina", "fovea", "visual-nerve"],
    hint: "Compare what Esther sees well and what she sees poorly since the surgery.",
    explanation: "A natural lens changes shape to focus on near and far objects. The plastic one can't, so Esther can focus at only one distance.",
    feedback: [
      "Correct: the lens focuses light by changing shape, which the plastic replacement can't do.",
      "The retina detects light at the back of the eye. It doesn't bend to focus, and a piece of clear plastic couldn't do its job.",
      "The fovea is a small area of the retina packed with cones. It gives sharp vision but doesn't focus light.",
      "The visual nerve carries signals to the brain. It isn't clear, and it doesn't focus light."
    ]
  },
  {
    id: "q-accommodation-vision-1",
    status: "draft",
    term: "accommodation-vision",
    ced: ["1.6.B.2", "0.3"], groups: ["vision", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Garza randomly assigns adults with normal vision to get salt-water eye drops or drops that, for one hour, hold the lens in the shape it takes for looking into the distance. The drops have no other effect. Which dependent variable is most likely to differ between the groups?",
    choices: [
      "How well they can tell red socks from green socks",
      "How clearly they can read a label held close to the face",
      "How quickly they notice something moving off to one side",
      "How well they can see shapes in a dimly lit room"
    ],
    answer: 1,
    choiceRefs: ["cones", "accommodation-vision", "rods", "rods"],
    hint: "Decide which task would normally require the lens to take on a new shape.",
    explanation: "To focus on something close, the lens has to thicken. The drops hold it in its shape for far objects, so a nearby label would look blurry.",
    feedback: [
      "Telling colors apart depends on the cones, which the drops don't affect.",
      "Correct: near objects need a thicker lens, and the drops prevent that change, so close print would blur.",
      "Rods away from the center of the retina detect movement to the side. That doesn't require refocusing the lens.",
      "Seeing in dim light depends on the rods. The drops change only the lens."
    ]
  },
  {
    id: "q-accommodation-vision-2",
    status: "omitted",
    term: "accommodation-vision",
    ced: ["1.6.B.2"], groups: ["vision"],
    difficulty: 3,
    stem: "The diagram shows an eye cut in half, seen from the side. Thora looks up from a text message in her hand to a plane high overhead. Which lettered part changes shape to bring the plane into focus, and how?",
    image: { src: "eye-lettered.svg", alt: "An eye cut in half and seen from the side, front to the left, with four lettered parts. W is a clear oval behind the opening at the front. X is a small dip in the inner lining, at the center of the back wall. Y is the place a little lower where a thick cord leaves the back of the eye. Z is on the same lining, up along the top of the eye." },
    choices: [
      "Part W becomes thinner.",
      "Part W becomes thicker.",
      "Part X becomes thinner.",
      "Part X becomes thicker."
    ],
    answer: 0,
    choiceRefs: ["accommodation-vision", "accommodation-vision", "fovea", "fovea"],
    hint: "Find the part that focuses light, and then decide whether her focus is moving nearer or farther.",
    explanation: "Part W is the lens. It thickens to focus on near things, such as a phone, and flattens to focus on far things, such as a plane.",
    feedback: [
      "Correct: part W is the lens, which flattens when a person shifts focus from something near to something far.",
      "Part W is the lens, but it thickens for near objects. Thora is looking from near to far.",
      "Focusing on something far does take a thinner lens, but the lens is part W. Part X is the fovea, which doesn't change shape.",
      "Part X is the fovea, where vision is sharpest. It doesn't change shape; the lens (part W) does."
    ]
  },
  {
    id: "q-nearsightedness-1",
    status: "draft",
    term: "nearsightedness",
    ced: ["1.6.B.2"], groups: ["vision"],
    difficulty: 3,
    stem: "Kai, 12, reads text messages on his phone with no trouble but can't make out the score on the scoreboard across the gym. An eye doctor finds that his eyeballs are slightly longer than average. Which of the following best describes Kai's vision?",
    choices: [
      "He is nearsighted; distant objects are focused behind his retina.",
      "He is farsighted; distant objects are focused in front of his retina.",
      "He is farsighted; distant objects are focused behind his retina.",
      "He is nearsighted; distant objects are focused in front of his retina."
    ],
    answer: 3,
    choiceRefs: ["nearsightedness", "farsightedness", "farsightedness", "nearsightedness"],
    hint: "In a longer eyeball, the retina is farther from the lens. Picture where the light comes together.",
    explanation: "Kai sees near things well and far things poorly, so he is nearsighted. In his longer eyes, light from the scoreboard comes into focus before it reaches the retina.",
    feedback: [
      "The name is right, but a longer eye puts the retina farther back, so light comes into focus before it, not behind it.",
      "The focus point is right, but farsighted people have trouble with near objects, and Kai reads his phone easily.",
      "Farsighted people have trouble with near objects, and Kai reads his phone easily. A longer eye also moves the retina back, not forward.",
      "Correct: his near vision is clear, and in a longer eye, light from far away comes into focus before reaching the retina."
    ]
  },
  {
    id: "q-farsightedness-1",
    status: "draft",
    term: "farsightedness",
    ced: ["1.6.B.2"], groups: ["vision"],
    difficulty: 1,
    stem: "Clara, 20, can name birds on the far side of a lake without binoculars. But the photos in the bird guide in her hands look blurry unless she puts on her glasses. Colors look normal to her at any distance. Clara most likely has",
    choices: ["nearsightedness", "dichromatism", "farsightedness", "blindsight"],
    answer: 2,
    choiceRefs: ["nearsightedness", "dichromatism", "farsightedness", "blindsight"],
    hint: "Compare how well she sees the birds with how well she sees the book.",
    explanation: "Clara sees faraway birds clearly, but the book in her hands is blurry, which fits farsightedness.",
    feedback: [
      "Nearsightedness is the reverse: the book would be clear and the distant birds would be blurry.",
      "Dichromatism makes certain colors hard to tell apart. Clara sees colors normally.",
      "Correct: distant birds are clear and the nearby book is blurry.",
      "Blindsight is responding to things without consciously seeing them, after brain damage. Clara knows that she sees the birds."
    ]
  },
  {
    id: "q-photoreceptor-1",
    status: "draft",
    term: "photoreceptor",
    ced: ["1.6.B.4.i"], groups: ["vision"],
    difficulty: 3,
    stem: "Dr. Chaudhry keeps a piece of retina alive in a dish and adds a chemical that stops its cells from passing messages to one another. When she shines a light on it, one group of cells still responds, while the rest no longer do. Which cells are most likely still responding?",
    choices: ["Photoreceptors", "Ganglion cells", "Interneurons", "Glial cells"],
    answer: 0,
    choiceRefs: ["photoreceptor", "ganglion-cell", "interneuron", "glial-cell"],
    hint: "Work out which cells don't need to hear from another cell first.",
    explanation: "With messages between cells blocked, only cells that detect light themselves can respond. In the retina, almost all of those are rods and cones.",
    feedback: [
      "Correct: rods and cones respond to light directly, so they don't need a message from another cell.",
      "Ganglion cells mostly wait for messages that began in the rods and cones, and the chemical blocks those messages.",
      "Interneurons pass messages between other neurons. With those messages blocked, they have nothing to respond to.",
      "Glial cells support and protect neurons. Detecting light isn't their job."
    ]
  },
  {
    id: "q-rods-1",
    status: "draft",
    term: "rods",
    ced: ["1.6.B.3"], groups: ["vision"],
    difficulty: 4,
    stem: "On a dark night, Luz looks straight at a very faint star and can't see it. When she shifts her gaze slightly to one side, the star appears. Which of the following best explains why?",
    choices: [
      "The star's light now falls on her cones.",
      "The star's light no longer falls on her blind spot.",
      "The star's light now falls on her rods.",
      "The star's light is now focused by her lens."
    ],
    answer: 2,
    choiceRefs: ["cones", "blind-spot", "rods", "lens"],
    hint: "Think about which part of the retina is used for looking straight at something, and what that part does poorly.",
    explanation: "Looking straight at the star puts its light on the fovea, which is packed with cones that need brighter light. Looking to the side moves the light onto rods, which work well in the dark.",
    feedback: [
      "This is backward. Cones are packed in the fovea, which she uses to look straight at the star, and they work poorly in dim light.",
      "The blind spot is off to one side of the retina. Light from something she looks straight at falls on the fovea instead.",
      "Correct: rods lie outside the center of the retina and respond to light too dim for cones.",
      "Her lens focuses light whether she looks straight at the star or beside it, so that can't explain the difference."
    ]
  },
  {
    id: "q-rods-2",
    status: "omitted",
    term: "rods",
    ced: ["1.6.B.3"], groups: ["vision"],
    difficulty: 3,
    stem: "The diagram shows an eye cut in half, seen from the side. In a dark bedroom, Osvaldo is looking at the door when he notices his cat move at the edge of his view. Cells at which lettered part most likely picked up the movement?",
    image: { src: "eye-lettered.svg", alt: "An eye cut in half and seen from the side, front to the left, with four lettered parts. W is a clear oval behind the opening at the front. X is a small dip in the inner lining, at the center of the back wall. Y is the place a little lower where a thick cord leaves the back of the eye. Z is on the same lining, up along the top of the eye." },
    choices: ["Part W", "Part X", "Part Y", "Part Z"],
    answer: 3,
    choiceRefs: ["lens", "fovea", "blind-spot", "rods"],
    shuffle: false,
    hint: "Two clues matter: how much light there is, and whether he is looking straight at the cat.",
    explanation: "Rods work in dim light and detect movement, and they lie away from the center of the retina. Of the lettered parts, only Z is on the outer part of the retina.",
    feedback: [
      "Part W is the lens, which focuses light. It has no cells that detect movement.",
      "Part X is the fovea, which is packed with cones. Cones need brighter light, and the fovea handles what a person looks straight at.",
      "Part Y is the blind spot, where the visual nerve leaves the eye. It has no cells that detect light.",
      "Correct: rods lie away from the center of the retina, work in dim light, and detect movement."
    ]
  },
  {
    id: "q-light-and-dark-adaptation-1",
    status: "draft",
    term: "light-and-dark-adaptation",
    ced: ["1.6.B.3"], groups: ["vision"],
    difficulty: 4,
    stem: "One afternoon, Dmitri spent time on a sunny street and in a dark movie theater. He moved from one to the other at minute 10 and moved back at minute 50. The graph shows how sensitive his eyes were to light. Which conclusion is best supported?",
    figure: {
      type: "line",
      title: "Dmitri's sensitivity to light",
      alt: "Line graph of sensitivity to light over 70 minutes. It stays at 5% until minute 10, climbs gradually to 50% at minute 20 and 92% at minute 45, and holds until minute 50. It then drops to 12% by minute 54 and back to 5% by minute 56.",
      x: { label: "Time (minutes)", min: 0, max: 70, step: 10 },
      y: { label: "Sensitivity (% of highest)", min: 0, max: 100, step: 20 },
      smooth: true,
      dots: false,
      series: [
        { name: "Dmitri's eyes", points: [[0, 5], [10, 5], [15, 30], [20, 50], [25, 65], [30, 76], [35, 84], [40, 90], [45, 92], [50, 92], [52, 40], [54, 12], [56, 5], [70, 5]] }
      ]
    },
    choices: [
      "He entered the theater at minute 10, and his eyes adjusted to the dark more quickly than to the light.",
      "He entered the theater at minute 10, and his eyes adjusted to the dark more slowly than to the light.",
      "He left the theater at minute 10, and his eyes adjusted to the light more slowly than to the dark.",
      "He left the theater at minute 10, and his eyes adjusted to the light more quickly than to the dark."
    ],
    answer: 1,
    choiceRefs: ["light-and-dark-adaptation", "light-and-dark-adaptation", "light-and-dark-adaptation", "light-and-dark-adaptation"],
    hint: "First decide whether eyes need high or low sensitivity in a dark place.",
    explanation: "Eyes become more sensitive in the dark, so the rise that starts at minute 10 means that he entered the theater. That rise took about 35 minutes, but the drop after minute 50 took only about 6.",
    feedback: [
      "The first part is right, but sensitivity took about 35 minutes to peak in the dark and only about 6 to drop in the light.",
      "Correct: sensitivity rose for about 35 minutes after minute 10, then fell back within about 6 minutes of returning to the sun.",
      "Sensitivity rises after minute 10. Leaving a dark theater for sunlight would make it fall.",
      "Eyes do adjust to light more quickly, but sensitivity rises after minute 10, so that is when he went into the dark."
    ]
  },
  {
    id: "q-fovea-1",
    status: "draft",
    term: "fovea",
    ced: ["1.6.B.4.i"], groups: ["vision"],
    difficulty: 2,
    stem: "A disease has damaged one small area in each of Fiona's eyes. Whatever she looks straight at, such as a face or a word, is a blur, and glasses don't help. Things at the edges of her view look the same as ever, and she walks around at night easily. Which area was most likely damaged?",
    choices: ["Lens", "Blind spot", "Visual nerve", "Fovea"],
    answer: 3,
    choiceRefs: ["lens", "blind-spot", "visual-nerve", "fovea"],
    hint: "Use what she can still see, and where it is, to locate the damage.",
    explanation: "Fiona has lost sharp vision only at the center of her view. The fovea handles that part, while the rest of the retina still works.",
    feedback: [
      "The lens focuses light for the whole view, and glasses often correct focusing problems. Only the center of Fiona's view is blurry.",
      "The blind spot is off to one side and has no rods or cones, so it isn't what she uses to look straight at something.",
      "The visual nerve carries signals from the whole retina, so damage would usually affect more than the center of her view.",
      "Correct: light from whatever a person looks straight at lands on the fovea, the area with the sharpest vision."
    ]
  },
  {
    id: "q-fovea-2",
    status: "omitted",
    term: "fovea",
    ced: ["1.6.B.4.i"], groups: ["vision"],
    difficulty: 2,
    stem: "The diagram shows an eye cut in half, seen from the side. In bright light, Ngozi looks straight at the tiny hole in a needle as she threads it. On which lettered part does the light from the hole land?",
    image: { src: "eye-lettered.svg", alt: "An eye cut in half and seen from the side, front to the left, with four lettered parts. W is a clear oval behind the opening at the front. X is a small dip in the inner lining, at the center of the back wall. Y is the place a little lower where a thick cord leaves the back of the eye. Z is on the same lining, up along the top of the eye." },
    choices: ["Part W", "Part X", "Part Y", "Part Z"],
    answer: 1,
    choiceRefs: ["lens", "fovea", "blind-spot", "retina"],
    shuffle: false,
    hint: "Think about which area gives the sharpest vision, and where in the eye it sits.",
    explanation: "Light from whatever a person looks straight at lands on the fovea, the small dip at the center of the retina. It is packed with cones, which see fine detail.",
    feedback: [
      "Part W is the lens. Light passes through it on the way to the back of the eye.",
      "Correct: part X is the fovea, where vision is sharpest.",
      "Part Y is the blind spot. If light from the hole landed there, she wouldn't see the hole at all.",
      "Part Z is the outer part of the retina, which picks up what is off to the side. Vision is much less sharp there."
    ]
  },
  {
    id: "q-cones-1",
    status: "draft",
    term: "cones",
    ced: ["1.6.B.4.i", "1.6.B.3"], groups: ["vision"],
    difficulty: 4,
    stem: "Dr. Cohen counted two types of receptor cells, X and Y, in different parts of the human retina. Based on the graph, a person whose X cells stopped working would have the most trouble with which of the following tasks?",
    figure: {
      type: "line",
      title: "Receptor cells across the retina",
      alt: "Line graph of the number of cells by distance from the center of the fovea. Cell X is at 150 thousand per square millimeter at the center and falls to 10 thousand by 10 degrees. Cell Y is at 0 at the center, peaks at 155 thousand at 20 degrees, and falls to 75 thousand at 60 degrees.",
      x: { label: "Distance from center of fovea (degrees)", min: 0, max: 60, step: 10 },
      y: { label: "Cells (thousands per sq mm)", min: 0, max: 160, step: 20 },
      series: [
        { name: "Cell X", points: [[0, 150], [5, 20], [10, 10], [20, 5], [30, 5], [40, 4], [50, 4], [60, 4]] },
        { name: "Cell Y", points: [[0, 0], [5, 70], [10, 110], [20, 155], [30, 135], [40, 110], [50, 90], [60, 75]] }
      ]
    },
    choices: [
      "Matching similar shades of thread in good light",
      "Noticing a cat run across a dark yard",
      "Finding an empty seat in a dim theater",
      "Seeing the outline of a chair at night"
    ],
    answer: 0,
    choiceRefs: ["cones", "rods", "rods", "rods"],
    hint: "Use where each line peaks to work out what kind of cell it stands for.",
    explanation: "Cell X is packed into the fovea and scarce elsewhere, so it is the cones. Cones handle color and fine detail in good light, which matching thread requires.",
    feedback: [
      "Correct: Cell X peaks at the fovea (150 thousand), so it is the cones, which detect color and fine detail.",
      "Movement in the dark is detected by rods. They are Cell Y, which is missing from the fovea and peaks at 20 degrees.",
      "Seeing in a dim theater depends on rods. They are Cell Y, which would still be working.",
      "Rods detect shapes in dim light. They are Cell Y, not Cell X, because they are at 0 in the center of the fovea."
    ]
  },
  {
    id: "q-trichromatic-theory-1",
    status: "draft",
    term: "trichromatic-theory",
    ced: ["1.6.B.4", "1.6.B.4.i"], groups: ["vision"],
    difficulty: 2,
    stem: "Dr. Bhatt shines light of different wavelengths on hundreds of color-detecting cells from human retinas. The cells fall into groups: some respond best to short wavelengths, some to medium, and some to long. No cell falls between the groups. Which theory do these results best support?",
    choices: ["Opponent-process theory", "Trichromatic theory", "Place theory", "Volley theory"],
    answer: 1,
    choiceRefs: ["opponent-process-theory", "trichromatic-theory", "place-theory", "volley-theory"],
    hint: "Count the kinds of cells that she found.",
    explanation: "Dr. Bhatt found cells tuned to short, medium, and long wavelengths. Those are the blue, green, and red cones that trichromatic theory describes.",
    feedback: [
      "Opponent-process theory is about later cells that are turned on by one color and off by its opposite. These cells simply differ in their best wavelength.",
      "Correct: the three groups match the blue, green, and red cones of trichromatic theory.",
      "Place theory explains how pitch is signaled by location in the cochlea. It is about hearing, not color.",
      "Volley theory explains how groups of auditory neurons signal pitch by taking turns firing. It isn't about vision."
    ]
  },
  {
    id: "q-opponent-process-theory-1",
    status: "draft",
    term: "opponent-process-theory",
    ced: ["1.6.B.4", "1.6.B.4.ii"], groups: ["vision"],
    difficulty: 3,
    stem: "The trichromatic and opponent-process theories both help explain color vision. Which of the following observations is best explained by the opponent-process theory?",
    choices: [
      "Some cells in the retina respond best to long wavelengths of light.",
      "People can match nearly any color by mixing three colored lights.",
      "After staring at a yellow circle, people see a blue one on a white wall.",
      "People see the shapes of objects, but not their colors, by starlight."
    ],
    answer: 2,
    choiceRefs: ["cones", "trichromatic-theory", "opponent-process-theory", "rods"],
    hint: "Recall what this theory says happens to color information after the cones have responded.",
    explanation: "Blue and yellow are an opposing pair. After the yellow circle is gone, the balance swings toward blue, which the opponent-process theory explains.",
    feedback: [
      "This describes red cones. The idea of three types of cones, each with its own best wavelength, is trichromatic theory.",
      "Three lights are enough because there are three types of cones, which is trichromatic theory.",
      "Correct: yellow and blue are an opposing pair, so when yellow is taken away, blue is seen.",
      "This happens because rods work in dim light but don't detect color. Neither color theory is needed."
    ]
  },
  {
    id: "q-afterimage-1",
    status: "draft",
    term: "afterimage",
    ced: ["1.6.B.4.ii"], groups: ["vision"],
    difficulty: 3,
    stem: "Dr. Flores wants volunteers to look at a blank white screen and see an afterimage of a blue star on a red background. What should she have them stare at first?",
    choices: [
      "A blue star on a red background",
      "A green star on a yellow background",
      "A red star on a blue background",
      "A yellow star on a green background"
    ],
    answer: 3,
    choiceRefs: [null, null, null, "afterimage"],
    hint: "Work backward: find the opposing partner of each color that she wants them to see.",
    explanation: "Afterimages appear in opposing colors. Blue is paired with yellow and red with green, so staring at a yellow star on green leaves a blue star on red.",
    feedback: [
      "An afterimage usually shows opposite colors, not the same ones. This picture would leave a yellow star on green.",
      "These are the right two colors in the wrong places. This picture would leave a red star on blue.",
      "Red and blue aren't an opposing pair. This picture would leave a green star on yellow.",
      "Correct: yellow leaves blue and green leaves red, so the star and the background both come out as planned."
    ]
  },
  {
    id: "q-ganglion-cell-1",
    status: "draft",
    term: "ganglion-cell",
    ced: ["1.6.B.4.ii"], groups: ["vision"],
    difficulty: 2,
    stem: "Dr. Engel records from one cell in a monkey's retina. The cell gets messages from several cones. It fires rapidly when a blue light is on, stops when a yellow light is on, and has an axon that runs out of the eye. Which type of cell is it most likely to be?",
    choices: ["Ganglion cell", "Cone", "Rod", "Glial cell"],
    answer: 0,
    choiceRefs: ["ganglion-cell", "cones", "rods", "glial-cell"],
    hint: "Think about which cells come after the ones that detect light.",
    explanation: "The cell collects messages from cones, responds in opposite ways to blue and yellow, and sends its axon out of the eye. Together, these point to a ganglion cell.",
    feedback: [
      "Correct: some ganglion cells respond in opposing color pairs, and their axons leave the eye as the visual nerve.",
      "Cones detect light themselves. This cell gets its messages from cones, and its axon leaves the eye.",
      "Rods detect dim light and don't signal color. This cell responds in opposite ways to blue and yellow.",
      "Glial cells support neurons. They don't collect messages from cones or send an axon to the brain."
    ]
  },
  {
    id: "q-color-vision-deficiency-1",
    status: "draft",
    term: "color-vision-deficiency",
    ced: ["1.6.B.4.iii", "0.3"], groups: ["vision", "experimental-design"],
    difficulty: 3,
    stem: "To test children for color vision deficiency, Dr. Goldberg asks each child to trace a red path through green dots of equal brightness. She also asks each child to trace a black path through white dots. Which of the following best explains why she adds the second task?",
    choices: [
      "To find out which type of cone is missing in a child who fails the first task",
      "To give each child a placebo version of the first task",
      "To make sure that a child who fails the first task can see and trace a path",
      "To let each child's eyes adapt before the first task"
    ],
    answer: 2,
    choiceRefs: [null, "placebo", "color-vision-deficiency", "light-and-dark-adaptation"],
    hint: "List the different reasons that a young child might do badly on the first task.",
    explanation: "A child could fail the red and green task because of blurry vision or trouble tracing. Doing well with black and white rules those out, which leaves trouble telling the colors apart.",
    feedback: [
      "Every type of cone responds to white light, so a black and white task can't show which type is missing.",
      "A placebo is a fake treatment. Dr. Goldberg is testing the children's vision, not treating them.",
      "Correct: if a child succeeds with black on white, trouble with red on green is probably about color, not eyesight or tracing.",
      "Eyes adapt when the light around them changes. Nothing suggests that the lighting changes, or that this task comes first."
    ]
  },
  {
    id: "q-dichromatism-1",
    status: "draft",
    term: "dichromatism",
    ced: ["1.6.B.4.iii"], groups: ["vision"],
    difficulty: 3,
    stem: "Most people need to mix three colored lights to match every color they are shown. Ewan can match every color, as he sees it, by mixing only two. He sees fine detail well, even at a distance. Which of the following best explains his results?",
    choices: ["Monochromatism", "Dichromatism", "Synesthesia", "Nearsightedness"],
    answer: 1,
    choiceRefs: ["monochromatism", "dichromatism", "synesthesia", "nearsightedness"],
    hint: "Connect the number of lights that most people need to something in the retina.",
    explanation: "Most people need three lights because they have three types of working cones. Ewan needs only two, which suggests that only two of his types work.",
    feedback: [
      "A person with monochromatism sees only shades of gray, so just one light, made brighter or dimmer, could match anything.",
      "Correct: two lights are enough because only two of his three types of cones are working.",
      "In synesthesia, one sense sets off an experience in another. Ewan's results involve only vision.",
      "Nearsightedness makes distant objects blurry. It doesn't change how many lights are needed to match a color."
    ]
  },
  {
    id: "q-monochromatism-1",
    status: "draft",
    term: "monochromatism",
    ced: ["1.6.B.4.iii", "0.2"], groups: ["vision", "research-methods"],
    difficulty: 3,
    stem: "Astrid was born without any working cones. Over three years, Dr. Kruger interviews her many times, tests her vision, and talks with her family and teachers. Which of the following correctly names Dr. Kruger's method and something he is likely to find?",
    choices: [
      "Case study; Astrid mixes up only reds and greens.",
      "Naturalistic observation; Astrid sees only shades of gray.",
      "Naturalistic observation; Astrid mixes up only reds and greens.",
      "Case study; Astrid sees only shades of gray."
    ],
    answer: 3,
    choiceRefs: ["dichromatism", "monochromatism", "dichromatism", "monochromatism"],
    hint: "Consider how many people are being studied, and what remains when one kind of receptor is gone.",
    explanation: "Studying one person in depth is a case study. With no working cones, Astrid relies on her rods, which don't detect color, so she sees shades of gray.",
    feedback: [
      "The method is right, but mixing up only reds and greens fits dichromatism, in which two types of cones still work.",
      "The finding is right, but naturalistic observation means watching people without stepping in. Dr. Kruger interviews and tests Astrid.",
      "Interviews and tests aren't naturalistic observation, and mixing up only reds and greens fits dichromatism, with two types of working cones.",
      "Correct: he studies one person in depth, and without cones she can't see any color."
    ]
  },
  {
    id: "q-prosopagnosia-1",
    status: "draft",
    term: "prosopagnosia",
    ced: ["1.6.B.5"], groups: ["vision"],
    difficulty: 1,
    stem: "Since a stroke, Dara can't tell which person in her wedding photo is her husband. She can read the small print under the photo, name the flowers in it, and describe what happened that day. Dara most likely has",
    choices: ["prosopagnosia", "blindsight", "monochromatism", "nearsightedness"],
    answer: 0,
    choiceRefs: ["prosopagnosia", "blindsight", "monochromatism", "nearsightedness"],
    hint: "Decide what sets her husband apart from everything else in the photo that she can identify.",
    explanation: "Dara's eyesight, memory, and ability to name objects are fine. What she has lost is the ability to recognize a familiar face.",
    feedback: [
      "Correct: she can see, remember, and name objects, but she can't recognize a familiar face.",
      "People with blindsight say that they can't see something, yet respond to it. Dara sees the whole photo.",
      "Monochromatism is seeing no color. It wouldn't stop her from recognizing her husband.",
      "Nearsightedness makes distant objects blurry. Dara can read even the small print."
    ]
  },
  {
    id: "q-blindsight-1",
    status: "draft",
    term: "blindsight",
    ced: ["1.6.B.5"], groups: ["vision"],
    difficulty: 4,
    stem: "A stroke in the visual cortex left Gareth unable to see anything to his left. To test him for blindsight, Dr. Arslan flashes lines there 100 times and has Gareth guess whether each one is vertical or horizontal. Which result would best support blindsight?",
    choices: [
      "Gareth guesses right 50 times and says that he saw nothing.",
      "Gareth guesses right 85 times and says that he saw nothing.",
      "Gareth guesses right 85 times and says that he saw the lines.",
      "Gareth guesses right 50 times and says that he saw the lines."
    ],
    answer: 1,
    choiceRefs: [null, "blindsight", null, null],
    hint: "With two possible answers, work out how many a person would get right by pure luck.",
    explanation: "Blindsight combines accurate responses with no awareness of seeing. Getting 85 of 100 right is far better than the 50 expected from luck, even though Gareth reports seeing nothing.",
    feedback: [
      "With two choices, 50 of 100 is what luck alone would give, so his brain doesn't seem to be using the lines.",
      "Correct: 85 is far above the 50 expected by luck, yet he isn't aware of seeing anything.",
      "This suggests ordinary, conscious sight. In blindsight, a person responds accurately without being aware of seeing.",
      "This is the opposite pattern: he reports seeing the lines, but his guesses are no better than luck."
    ]
  },
  // hearing
  {
    id: "q-wavelength-1",
    status: "draft",
    term: "wavelength",
    ced: ["1.6.C.1"], groups: ["hearing"],
    difficulty: 2,
    stem: "Hugo blows a steady note on a slide whistle. As he pushes the slide in, the note rises from low to high but stays equally loud. Which statement about the sound waves is most accurate?",
    choices: [
      "Their wavelength gets longer, and their amplitude stays the same.",
      "Their amplitude gets larger, and their wavelength stays the same.",
      "Their wavelength gets shorter, and their amplitude stays the same.",
      "Their amplitude gets smaller, and their wavelength stays the same."
    ],
    answer: 2,
    choiceRefs: ["wavelength", "amplitude", "wavelength", "amplitude"],
    hint: "Match what Hugo hears changing, and what he hears staying the same, to the parts of a wave.",
    explanation: "The note gets higher, so the waves are closer together. It stays equally loud, so their height doesn't change.",
    feedback: [
      "Longer waves would make the note lower, but Hugo's note rises.",
      "A larger amplitude would make the note louder, but its loudness stays the same.",
      "Correct: a higher note comes from shorter waves, and steady loudness means steady amplitude.",
      "A smaller amplitude would make the note softer. Hugo's note gets higher and stays equally loud."
    ]
  },
  {
    id: "q-pitch-1",
    status: "draft",
    term: "pitch",
    ced: ["1.6.C.1"], groups: ["hearing"],
    difficulty: 2,
    stem: "Which of the following best illustrates a difference in pitch but not in loudness?",
    choices: [
      "One guitar string plucked gently and then plucked hard",
      "The same song played at half volume and then at full volume",
      "A parked car's horn heard up close and then from a block away",
      "A mouse's squeak and a cow's moo that seem equally strong"
    ],
    answer: 3,
    choiceRefs: ["loudness", "loudness", "loudness", "pitch"],
    hint: "For each pair, decide what about the sound changes from the first one to the second.",
    explanation: "A squeak is much higher than a moo, and the two seem equally strong. In the other pairs, the note stays the same and only its strength changes.",
    feedback: [
      "Plucking harder makes the string louder. It still plays the same note.",
      "Turning up the volume makes the song louder. Its notes stay just as high or low.",
      "The horn sounds softer from a block away, but because the car is parked, its note doesn't change.",
      "Correct: the squeak is high and the moo is low, but neither seems louder."
    ]
  },
  {
    id: "q-amplitude-1",
    status: "draft",
    term: "amplitude",
    ced: ["1.6.C.1"], groups: ["hearing"],
    difficulty: 4,
    stem: "The graph shows two sound waves that Dr. Diaz recorded. Compared with Sound X, how would Sound Y most likely seem to a listener, and why?",
    figure: {
      type: "line",
      title: "Two recorded sounds",
      alt: "Line graph of two sound waves over 80 centimeters. Sound X rises to 1 and falls to -1, and repeats every 20 centimeters. Sound Y rises to 3 and falls to -3, and repeats every 40 centimeters.",
      x: { label: "Distance (centimeters)", min: 0, max: 80, step: 10 },
      y: { label: "Change in air pressure (units)", min: -4, max: 4, step: 1 },
      smooth: true,
      dots: false,
      series: [
        { name: "Sound X", points: [[0, 0], [5, 1], [10, 0], [15, -1], [20, 0], [25, 1], [30, 0], [35, -1], [40, 0], [45, 1], [50, 0], [55, -1], [60, 0], [65, 1], [70, 0], [75, -1], [80, 0]] },
        { name: "Sound Y", points: [[0, 0], [10, 3], [20, 0], [30, -3], [40, 0], [50, 3], [60, 0], [70, -3], [80, 0]] }
      ]
    },
    choices: [
      "Louder, because it has a greater amplitude",
      "Louder, because it has a longer wavelength",
      "Higher in pitch, because it has a greater amplitude",
      "Higher in pitch, because it has a longer wavelength"
    ],
    answer: 0,
    choiceRefs: ["amplitude", "wavelength", "amplitude", "wavelength"],
    hint: "The waves differ in two ways. Decide what each difference does to the sound.",
    explanation: "Sound Y reaches 3 units and Sound X only 1, so Sound Y has a greater amplitude and seems louder. Its longer waves (40 centimeters, not 20) make it lower in pitch.",
    feedback: [
      "Correct: Sound Y's waves reach 3 units, compared with 1 for Sound X, and taller waves seem louder.",
      "Sound Y is louder, but wavelength isn't the reason. Its longer waves (40 centimeters, compared with 20) affect its pitch.",
      "Sound Y does have a greater amplitude, but amplitude mainly affects loudness, not pitch.",
      "Sound Y does have a longer wavelength, but longer waves are heard as a lower pitch, not a higher one."
    ]
  },
  {
    id: "q-loudness-1",
    status: "draft",
    term: "loudness",
    ced: ["1.6.C.1", "0.3"], groups: ["hearing", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Jung wants to know whether the loudness of background music affects how long shoppers stay in a store. She will randomly assign days to one of two conditions. On half of the days, a certain song plays as it was recorded. What should play on the other days?",
    choices: [
      "The same song, with sound waves of shorter wavelength",
      "The same song, with sound waves of greater amplitude",
      "A different song, with sound waves of greater amplitude",
      "A different song, with sound waves of shorter wavelength"
    ],
    answer: 1,
    choiceRefs: ["pitch", "loudness", "loudness", "pitch"],
    hint: "Only one thing about the music should differ between the two kinds of days.",
    explanation: "Greater amplitude makes the music louder. Keeping the song the same means that a difference in shopping time can't be due to the song itself.",
    feedback: [
      "Using the same song is right, but shorter wavelengths would raise its pitch, not its loudness.",
      "Correct: amplitude changes loudness, and keeping the same song avoids a confounding variable.",
      "Greater amplitude does make music louder, but a different song would be a confounding variable.",
      "This changes the song and its pitch, so it wouldn't show anything about loudness."
    ]
  },
  {
    id: "q-pitch-perception-1",
    status: "draft",
    term: "pitch-perception",
    ced: ["1.6.C.2", "0.3"], groups: ["hearing", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Gupta randomly assigns children to a year of violin lessons or a year of art lessons. She wants to know whether violin lessons improve pitch perception. Which dependent variable should she measure?",
    choices: [
      "How quiet a note can be before children stop hearing it",
      "How often children can point to the speaker that played a note",
      "How often children can tell which of two notes is higher",
      "How often children can tell which of two notes is louder"
    ],
    answer: 2,
    choiceRefs: ["absolute-threshold", "sound-localization", "pitch-perception", "loudness"],
    hint: "Think about what a violinist listens for to tell whether a string is in tune.",
    explanation: "Pitch perception is about how high or low a sound is, so the children should be asked to compare notes on that quality.",
    feedback: [
      "This measures the absolute threshold for sound, or how faint a note children can detect.",
      "This measures sound localization, or how well children can tell where a sound comes from.",
      "Correct: comparing how high two notes are depends directly on perceiving their pitch.",
      "This measures how well children judge loudness, which depends mainly on amplitude."
    ]
  },
  {
    id: "q-place-theory-1",
    status: "draft",
    term: "place-theory",
    ced: ["1.6.C.2"], groups: ["hearing"],
    difficulty: 2,
    stem: "An injury has destroyed the hair cells in one small section of a patient's cochlea. She can no longer hear tones near 4,000 hertz, but she hears lower and higher tones normally. Dr. Banerjee says that one theory predicts exactly this pattern. Which theory is it?",
    choices: ["Frequency theory", "Volley theory", "Opponent-process theory", "Place theory"],
    answer: 3,
    choiceRefs: ["frequency-theory", "volley-theory", "opponent-process-theory", "place-theory"],
    hint: "Relate the size of the damaged section to the range of tones that were lost.",
    explanation: "Damage in one section took away one narrow range of pitches. That fits the idea that each pitch is detected at its own spot in the cochlea.",
    feedback: [
      "Frequency theory says that pitch depends on how fast neurons fire. It doesn't predict that damage in one spot removes one range.",
      "Volley theory says that neurons take turns firing to signal pitch. It doesn't link each pitch to one section of the cochlea.",
      "Opponent-process theory explains color vision, not hearing.",
      "Correct: losing one spot in the cochlea removed one range of pitches, so pitch depends on location."
    ]
  },
  {
    id: "q-volley-theory-1",
    status: "draft",
    term: "volley-theory",
    ced: ["1.6.C.2"], groups: ["hearing"],
    difficulty: 3,
    stem: "Dr. Hayashi records from four auditory neurons while a 2,400-hertz tone plays. Each neuron fires about 600 times per second, and each one fires at a slightly different moment from the others. Which theory of pitch perception do these results best support?",
    choices: ["Volley theory", "Frequency theory", "Place theory", "Trichromatic theory"],
    answer: 0,
    choiceRefs: ["volley-theory", "frequency-theory", "place-theory", "trichromatic-theory"],
    hint: "Compare what one neuron does with what all four do together.",
    explanation: "No single neuron keeps up with the 2,400-hertz tone. But four neurons firing 600 times each, at different moments, add up to 2,400.",
    feedback: [
      "Correct: by firing at different moments, the four neurons together reach 2,400 times per second.",
      "Frequency theory would have each neuron match the tone by firing 2,400 times per second. These fire only 600 times.",
      "Place theory depends on where in the cochlea hair cells respond. These results are about the timing of neurons.",
      "Trichromatic theory explains color vision with three types of cones. It isn't about pitch."
    ]
  },
  {
    id: "q-frequency-theory-1",
    status: "draft",
    term: "frequency-theory",
    ced: ["1.6.C.2"], groups: ["hearing"],
    difficulty: 5,
    stem: "Dr. Liu records how often one auditory neuron fires during four equally loud tones:\n100-hertz tone: 100 times per second\n300-hertz tone: 300 times per second\n800-hertz tone: 800 times per second\n4,000-hertz tone: 900 times per second\nWhich conclusion is best supported?",
    choices: [
      "Frequency theory fits all four tones, since higher tones led to faster firing.",
      "Frequency theory fits the three lowest tones but not the highest one.",
      "Place theory fits all four tones, since each tone led to a different firing rate.",
      "Volley theory fits the three lowest tones, since the neuron matched each tone."
    ],
    answer: 1,
    choiceRefs: ["frequency-theory", "frequency-theory", "place-theory", "volley-theory"],
    hint: "For each tone, compare the two numbers, and recall exactly what each theory says a neuron does.",
    explanation: "Frequency theory says that neurons fire at the same rate as the sound wave. This neuron matches the tones at 100, 300, and 800 hertz but falls far short at 4,000.",
    feedback: [
      "Firing did speed up each time, but frequency theory predicts a match, and 900 is far below 4,000.",
      "Correct: the firing rate equals the tone's frequency at 100, 300, and 800 hertz, but it is only 900 at 4,000 hertz.",
      "Place theory is about which spot in the cochlea responds, not how fast a neuron fires. These data don't show location.",
      "Volley theory is about groups of neurons taking turns. Here, a single neuron matched the three lowest tones by itself."
    ]
  },
  {
    id: "q-sound-localization-1",
    status: "draft",
    term: "sound-localization",
    ced: ["1.6.C.3"], groups: ["hearing"],
    difficulty: 1,
    stem: "Which of the following best illustrates sound localization?",
    choices: [
      "Jamal notices that a cricket's chirp is higher than a frog's croak.",
      "Keisha notices that the crickets outside have grown louder.",
      "Lorenzo knows from the chirping that the insect he hears is a cricket.",
      "Imani closes her eyes and points to the corner where a cricket is chirping."
    ],
    answer: 3,
    choiceRefs: ["pitch-perception", "loudness", "top-down-processing", "sound-localization"],
    hint: "Each person learns something different from a sound. Decide what each one learns.",
    explanation: "Imani uses sound alone to work out where the cricket is. The others judge how high the sound is, how loud it is, or what is making it.",
    feedback: [
      "Jamal is judging how high each sound is, which is pitch perception.",
      "Keisha is judging loudness, not where the crickets are.",
      "Lorenzo uses what he already knows to identify the sound, not to find it.",
      "Correct: she uses only her hearing to work out where the sound is coming from."
    ]
  },
  {
    id: "q-conduction-deafness-1",
    status: "draft",
    term: "conduction-deafness",
    ced: ["1.6.C.4"], groups: ["hearing"],
    difficulty: 3,
    stem: "Amina hears sounds from headphones only faintly. But when her doctor uses a device that sends vibrations through her skull straight to her cochlea, she hears normally. Damage to which of the following would best explain her hearing loss?",
    choices: ["The hair cells in her cochlea", "Her auditory nerve", "The bones in her middle ear", "Her temporal lobes"],
    answer: 2,
    choiceRefs: ["sensorineural-deafness", "sensorineural-deafness", "conduction-deafness", "temporal-lobe"],
    hint: "Find the part of the path that headphones use but the device skips.",
    explanation: "When vibrations go straight to her cochlea, Amina hears normally, so everything from the cochlea onward works. The problem is in the parts that carry sound to it.",
    feedback: [
      "Damaged hair cells cause sensorineural deafness. Then vibrations sent to the cochlea would sound faint too.",
      "A damaged auditory nerve causes sensorineural deafness, and sounds from the device would also be faint.",
      "Correct: the device skips the middle ear and she hears normally, so the problem is in getting sound to the cochlea.",
      "The temporal lobes process sound after it leaves the ear. If they were damaged, the device wouldn't restore normal hearing."
    ]
  },
  {
    id: "q-conduction-deafness-2",
    status: "omitted",
    term: "conduction-deafness",
    ced: ["1.6.C.4"], groups: ["hearing"],
    difficulty: 3,
    stem: "The diagram shows the parts of an ear. After years of ear infections, part W in Rashid's ear is stiff and hardly moves. All the other parts are healthy. Which of the following best describes his condition?",
    image: { src: "ear-lettered.svg", alt: "The parts of an ear, from the outer ear on the left to the inner ear on the right. A tube leads inward to a thin sheet. Behind it, W is a chain of three tiny bones. X is a set of three loops at the top of the inner ear. Y is a coiled, snail-shaped part below them. Z is a bundle of fibers leading away from Y." },
    choices: [
      "Conduction deafness, because less sound reaches part Y",
      "Conduction deafness, because part Z has been damaged",
      "Sensorineural deafness, because less sound reaches part Y",
      "Sensorineural deafness, because hair cells have been lost"
    ],
    answer: 0,
    choiceRefs: ["conduction-deafness", "conduction-deafness", "sensorineural-deafness", "sensorineural-deafness"],
    hint: "Work out what part W normally does with sound, and then which type of hearing loss fits.",
    explanation: "Part W is the middle-ear bones, which pass vibrations on to the cochlea (Y). When they can't move well, less sound gets through, and that is conduction deafness.",
    feedback: [
      "Correct: part W is the middle-ear bones, which carry sound waves to the cochlea.",
      "The type is right, but part Z, the auditory nerve, is healthy. Damage there would cause sensorineural deafness.",
      "The reason is right, but the type isn't. Sensorineural deafness comes from damage to hair cells or the auditory nerve.",
      "Hair cells are in the cochlea (part Y), which is healthy. The stiff part is the middle-ear bones."
    ]
  },
  {
    id: "q-sensorineural-deafness-1",
    status: "draft",
    term: "sensorineural-deafness",
    ced: ["1.6.C.4", "0.5"], groups: ["hearing", "statistics"],
    difficulty: 4,
    stem: "Dr. Levy tests 300 factory workers once. Those who have worked around loud machines for more years tend to have more hearing loss and more damaged hair cells in the cochlea. Their eardrums and middle-ear bones are healthy. Based only on this study, which conclusion is most appropriate?",
    choices: [
      "Years near the machines are linked to sensorineural deafness, but may not be its cause.",
      "Years near the machines are the cause of the workers' sensorineural deafness.",
      "Years near the machines are linked to conduction deafness, but may not be its cause.",
      "Years near the machines are the cause of the workers' conduction deafness."
    ],
    answer: 0,
    choiceRefs: ["sensorineural-deafness", "sensorineural-deafness", "conduction-deafness", "conduction-deafness"],
    hint: "Settle two things: which part of the ear is damaged, and whether anyone was assigned to a condition.",
    explanation: "Damaged hair cells mean sensorineural deafness. Dr. Levy only measured the workers, so another variable, such as age, could explain the link.",
    feedback: [
      "Correct: hair cell damage is sensorineural, and a correlation can't rule out other causes, such as age.",
      "The type is right, but no one was assigned to work near the machines. Workers with more years there are probably also older.",
      "The caution about cause is right, but conduction deafness involves the eardrum or middle-ear bones, which are healthy here.",
      "Conduction deafness involves the eardrum or middle-ear bones, which are healthy here, and a correlation can't show cause."
    ]
  },
  {
    id: "q-sensorineural-deafness-2",
    status: "omitted",
    term: "sensorineural-deafness",
    ced: ["1.6.C.4"], groups: ["hearing"],
    difficulty: 3,
    stem: "The diagram shows the parts of an ear. Paulina has sensorineural deafness. Damage to which of the following could have caused it?",
    image: { src: "ear-lettered.svg", alt: "The parts of an ear, from the outer ear on the left to the inner ear on the right. A tube leads inward to a thin sheet. Behind it, W is a chain of three tiny bones. X is a set of three loops at the top of the inner ear. Y is a coiled, snail-shaped part below them. Z is a bundle of fibers leading away from Y." },
    choices: ["Part W or part X", "Part W or part Y", "Part X or part Z", "Part Y or part Z"],
    answer: 3,
    choiceRefs: [null, null, null, "sensorineural-deafness"],
    shuffle: false,
    hint: "Name the two places where this kind of hearing loss can begin, and then find them in the diagram.",
    explanation: "Sensorineural deafness comes from damage to the cochlea's hair cells (Y) or to the auditory nerve (Z).",
    feedback: [
      "Part W is the middle-ear bones, which are linked to conduction deafness. Part X is the semicircular canals, which help with balance.",
      "Damage to the cochlea (Y) could be the cause, but damage to the middle-ear bones (W) causes conduction deafness.",
      "Damage to the auditory nerve (Z) could be the cause, but the semicircular canals (X) help with balance, not hearing.",
      "Correct: part Y is the cochlea, which holds the hair cells, and part Z is the auditory nerve."
    ]
  },

  // other-senses
  {
    id: "q-olfactory-system-1",
    status: "draft",
    term: "olfactory-system",
    ced: ["1.6.D.1"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Which of the following statements most accurately compares smell with the other senses?",
    choices: [
      "Smell is the only sense that starts with chemicals instead of light, sound, or touch.",
      "Smell signals can reach the cortex without going through the thalamus first.",
      "Smell sends chemicals to the brain, while the other senses send neural signals.",
      "Smell stays just as strong over time, while the other senses adapt."
    ],
    answer: 1,
    choiceRefs: ["gustation", "olfactory-system", "transduction", "sensory-adaptation"],
    hint: "Think about the route that messages take once they leave the sense organs.",
    explanation: "Sight, hearing, touch, and taste signals all pass through the thalamus on the way to the cortex. Smell is the one exception.",
    feedback: [
      "Taste starts with chemicals too: it detects the ones in food and drink.",
      "Correct: the thalamus relays the other senses' signals to the cortex, but smell doesn't have to pass through it first.",
      "Receptors in the nose turn chemicals into neural signals, just as other receptors do with light or sound. That step is transduction.",
      "Smell adapts as well. People soon stop noticing the scent of their own home."
    ]
  },
  {
    id: "q-pheromone-1",
    status: "draft",
    term: "pheromone",
    ced: ["1.6.D.1"], groups: ["other-senses"],
    difficulty: 2,
    stem: "Dr. Nowak thinks that female moths of one species use a pheromone to attract males. Which of the following results would best support her idea?",
    choices: [
      "Males gather around a female in a sealed glass box, but not around an empty box.",
      "Males gather on a pad that smells of flowers, but not on a clean pad.",
      "Males gather near a recording of a female's wings, but not near a silent speaker.",
      "Males gather on a pad where a female has rested, but not on a clean pad."
    ],
    answer: 3,
    choiceRefs: [null, "olfactory-system", null, "pheromone"],
    hint: "Look for the result that leaves only one kind of signal, coming from the right source.",
    explanation: "A pheromone is a chemical that one animal releases and others of its species respond to. Males drawn to a pad that a female touched must be responding to something she left on it.",
    feedback: [
      "Sealed glass keeps any scent inside, so something other than a chemical signal must be drawing the males.",
      "This shows that the males can smell, but the scent comes from a plant, not from another moth of their species.",
      "This would show that males respond to a sound. A pheromone is a chemical signal.",
      "Correct: the female is gone, so only a chemical she left behind could be drawing the males of her species."
    ]
  },
  {
    id: "q-gustation-1",
    status: "draft",
    term: "gustation",
    ced: ["1.6.D.2"], groups: ["other-senses"],
    difficulty: 1,
    stem: "Phoebe was born without a sense of smell. With her eyes closed, she sips from two cups of water at the same temperature. One has sugar in it and the other has salt. She easily tells which is which. Which sense is she using to tell them apart?",
    choices: ["Gustation", "Olfaction", "Kinesthesis", "The vestibular sense"],
    answer: 0,
    choiceRefs: ["gustation", "olfactory-system", "kinesthesis", "vestibular-sense"],
    hint: "Rule out the senses that she can't be using here.",
    explanation: "Sugar and salt dissolved in water are detected by receptors in the mouth. Phoebe can't smell the water, and her eyes are closed.",
    feedback: [
      "Correct: sweet and salty are tastes, and Phoebe tells them apart without using smell or sight.",
      "Olfaction is the sense of smell, which Phoebe has never had.",
      "Kinesthesis tells Phoebe where her hand and the cup are, not what is in the water.",
      "The vestibular sense tracks balance and the head's movement, which have nothing to do with sugar or salt."
    ]
  },
  {
    id: "q-basic-tastes-1",
    status: "draft",
    term: "basic-tastes",
    ced: ["1.6.D.2", "1.6.D.4"], groups: ["other-senses"],
    difficulty: 3,
    stem: "With his eyes covered and his nose plugged, Ravi will try four pairs of drinks that have the same color, thickness, and temperature. Which pair will be easiest for him to tell apart?",
    choices: [
      "Grape and cherry drinks that are equally sweet",
      "Peach and mango drinks that are equally sweet",
      "Two lemon drinks, one sweet and the other sour",
      "Vanilla and almond drinks that are equally sweet"
    ],
    answer: 2,
    choiceRefs: ["olfactory-system", "olfactory-system", "basic-tastes", "olfactory-system"],
    hint: "Ask what the tongue can detect without the nose.",
    explanation: "The tongue detects only a few basic tastes, such as sweet and sour. Flavors like grape or vanilla depend on smell, so drinks that are equally sweet are hard to tell apart with a plugged nose.",
    feedback: [
      "Grape and cherry differ mainly in smell. With his nose plugged, two equally sweet drinks would seem much the same.",
      "The tongue doesn't detect \"peach\" or \"mango.\" Those flavors depend on smell, which Ravi can't use here.",
      "Correct: sweet and sour are both basic tastes, so his tongue can tell these drinks apart without any help from smell.",
      "Vanilla and almond are recognized mostly by smell. To the tongue alone, both of these drinks are simply sweet."
    ]
  },
  {
    id: "q-taste-receptor-1",
    status: "draft",
    term: "taste-receptor",
    ced: ["1.6.D.3", "0.5"], groups: ["other-senses", "statistics"],
    difficulty: 3,
    stem: "Dr. Rasmussen counted the taste receptors in a small circle on each volunteer's tongue. The volunteers then rated how bitter the same drink tasted. If she tests a nontaster in the same way, where on the graph would that person's point most likely fall?",
    figure: {
      type: "scatter",
      title: "Taste receptors and bitterness ratings (28 volunteers)",
      alt: "Scatterplot of 28 volunteers. The points rise from lower left to upper right in a fairly narrow band: ratings are about 1 to 4 near 10 receptors and about 7 to 10 near 50 receptors.",
      x: { label: "Taste receptors in the circle", min: 0, max: 60, step: 10 },
      y: { label: "Bitterness rating (0 to 10)", min: 0, max: 10, step: 2 },
      points: [[8, 1.5], [10, 3], [11, 1], [13, 2.5], [15, 4], [16, 2], [18, 3.5], [20, 5], [21, 3], [22, 4.5], [24, 6], [25, 3.5], [26, 5], [28, 4], [29, 6.5], [31, 4.5], [32, 6], [34, 7.5], [35, 5], [37, 6.5], [39, 8], [41, 6], [43, 7.5], [45, 9], [47, 7], [50, 8.5], [53, 9.5], [56, 8.5]]
    },
    choices: ["Near the upper left", "Near the lower left", "Near the upper right", "Near the lower right"],
    answer: 1,
    choiceRefs: [null, "nontaster", "supertaster", null],
    hint: "Decide two things about nontasters: how many taste receptors they have, and how strong tastes seem to them.",
    explanation: "The points rise from left to right: the more taste receptors people had, the more bitter the drink tended to seem. A nontaster has relatively few receptors and senses tastes weakly, so the point would be at the low end of both axes.",
    feedback: [
      "A point there means few taste receptors but a very bitter taste. A nontaster has few receptors, but tastes seem weaker to them, not stronger.",
      "Correct: a nontaster has relatively few taste receptors, and tastes seem weak to them, so both numbers would be low.",
      "A point there means many taste receptors and a very bitter taste. That describes a supertaster.",
      "A point there means many taste receptors but a weak taste. A nontaster has few receptors."
    ]
  },
  {
    id: "q-supertaster-1",
    status: "draft",
    term: "supertaster",
    ced: ["1.6.D.3"], groups: ["other-senses"],
    difficulty: 2,
    stem: "Which of the following people is most likely a supertaster?",
    choices: [
      "Omar, who adds extra salt and lemon because most meals seem plain to him",
      "Tevita, who can name the spices in a soup by sniffing the steam",
      "Nia, who finds grapefruit much too bitter and frosting much too sweet",
      "Rosa, who notices a taste of mint whenever she hears a piano"
    ],
    answer: 2,
    choiceRefs: ["nontaster", "olfactory-system", "supertaster", "synesthesia"],
    hint: "Compare what each person's reaction says about how strongly they experience tastes.",
    explanation: "Supertasters have many more taste receptors than most people, so ordinary bitter and sweet foods can seem far too strong, as they do to Nia.",
    feedback: [
      "Food that seems plain suggests weak taste sensations, which fits a nontaster.",
      "Tevita has a sharp sense of smell. Supertasters stand out for how strongly they experience tastes.",
      "Correct: tastes that most people enjoy are overpowering to Nia, which suggests that she has an unusually large number of taste receptors.",
      "A sound that sets off a taste is synesthesia, in which one sense triggers another."
    ]
  },
  {
    id: "q-medium-taster-1",
    status: "draft",
    term: "medium-taster",
    ced: ["1.6.D.3"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Dr. Sandoval counted the taste receptors in a small circle on people's tongues and asked how many foods on a list they disliked. The averages were 25 receptors and 8 foods. Four of the people had these results:\nPerson P: 11 receptors, 8 foods\nPerson Q: 26 receptors, 13 foods\nPerson R: 43 receptors, 8 foods\nPerson S: 52 receptors, 14 foods\nWhich person is most likely a medium taster?",
    choices: ["Person P", "Person Q", "Person R", "Person S"],
    answer: 1,
    choiceRefs: ["nontaster", "medium-taster", "supertaster", "supertaster"],
    shuffle: false,
    hint: "Decide which of the two numbers the taster groups are based on.",
    explanation: "Taster groups are based on the number of taste receptors, not on how picky someone is. Only Person Q's count is close to the average.",
    feedback: [
      "P dislikes an average number of foods but has only 11 receptors, far below the average of 25. P is more likely a nontaster.",
      "Correct: Q's 26 receptors are close to the average of 25, and the number of receptors is what sets the taster groups apart.",
      "R dislikes an average number of foods, but 43 receptors is far above the average of 25. R is more likely a supertaster.",
      "S has the most receptors of all, 52, about twice the average. That fits a supertaster."
    ]
  },
  {
    id: "q-nontaster-1",
    status: "draft",
    term: "nontaster",
    ced: ["1.6.D.3", "0.3"], groups: ["other-senses", "experimental-design"],
    difficulty: 5,
    stem: "Dr. Pappas has a morning group rate how sweet a new lemonade is and an afternoon group rate the old recipe. The new one gets lower ratings, so she concludes that it is less sweet. She then learns that most of the morning group are nontasters and most of the afternoon group are medium tasters. Which of the following best evaluates her conclusion?",
    choices: [
      "It may be wrong, because the morning group senses sweetness more strongly.",
      "It is sound, because nontasters differ from other people only with bitter foods.",
      "It is sound, because each group rated only one of the two recipes.",
      "It may be wrong, because the morning group senses sweetness less strongly."
    ],
    answer: 3,
    choiceRefs: ["supertaster", null, null, "nontaster"],
    hint: "Ask whether something besides the recipe could have lowered the morning group's ratings.",
    explanation: "The groups differed in taste sensitivity as well as in the recipe they tried, so taster type is a confounding variable. Nontasters experience tastes less intensely, which could explain the lower ratings.",
    feedback: [
      "That would describe supertasters. A group that sensed sweetness more strongly would tend to give higher ratings, not lower ones.",
      "Bitterness is often used to test for nontasters, but having fewer taste receptors makes other tastes weaker too.",
      "Using separate groups is fine only if the groups are alike. These groups differ in how strongly they taste things.",
      "Correct: nontasters have fewer taste receptors, so the new lemonade could get lower ratings even if it is just as sweet."
    ]
  },
  {
    id: "q-warm-and-cold-receptors-1",
    status: "draft",
    term: "warm-and-cold-receptors",
    ced: ["1.6.E.1"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Dr. Takahashi has a cream that shuts off the cold receptors in a patch of skin for an hour but leaves the warm receptors working. She touches a volunteer's treated patch with a plate that feels hot to normal skin. What will the volunteer most likely feel there?",
    choices: ["Warm, but not hot", "Cool, but not cold", "Even hotter than on normal skin", "Just as hot as on normal skin"],
    answer: 0,
    choiceRefs: ["warm-and-cold-receptors", null, null, null],
    hint: "Recall which receptors have to be active for something to feel hot.",
    explanation: "The feeling of \"hot\" comes from warm and cold receptors being active at the same time, so without the cold receptors only warmth is left.",
    feedback: [
      "Correct: \"hot\" takes warm and cold receptors firing together. With only the warm ones working, the plate should feel warm.",
      "The cold receptors are shut off, so they can't signal coolness. The warm receptors are the ones still working.",
      "This assumes that cold receptors hold back the feeling of heat. In fact, their activity is part of what makes something feel hot.",
      "This would be true if warm receptors alone produced the feeling of \"hot,\" but the cold receptors are needed as well."
    ]
  },
  {
    id: "q-gate-control-theory-1",
    status: "draft",
    term: "gate-control-theory",
    ced: ["1.6.F.1"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Before giving Samira a shot, a nurse holds a small buzzing pad against her arm, just above the spot. Samira says that it hurts much less than her last shot did. Which explanation of this difference fits gate control theory?",
    choices: [
      "The buzzing led her brain to release its own natural painkillers.",
      "The receptors in her skin stopped responding to the needle over time.",
      "Touch signals from the pad helped block pain signals in the spinal cord.",
      "The needle added too small a change for her to notice next to the buzzing."
    ],
    answer: 2,
    choiceRefs: ["endorphins", "sensory-adaptation", "gate-control-theory", "webers-law"],
    hint: "Think about where, on the way to the brain, this theory says pain can be stopped.",
    explanation: "Gate control theory says that the spinal cord can block pain signals or let them through. The buzzing pad sends touch signals that help close the gate.",
    feedback: [
      "Endorphins can reduce pain, but this theory is about signals being blocked in the spinal cord, not about natural painkillers.",
      "Sensory adaptation takes a stimulus that goes on without changing, and a shot is over in seconds.",
      "Correct: in this theory, other activity such as touch can close a \"gate\" in the spinal cord, so less pain reaches the brain.",
      "This is the idea behind Weber's law. Gate control theory is about pain signals being stopped on the way to the brain."
    ]
  },
  {
    id: "q-phantom-limb-1",
    status: "draft",
    term: "phantom-limb",
    ced: ["1.6.F.1"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Santiago lost his right hand in an accident. A year later, he often feels its fingers clench so tightly that they hurt. A friend says that the pain can't be real, because there is no hand to hurt. Which of the following best corrects the friend?",
    choices: [
      "The hand's skin receptors keep sending pain signals for years after the hand is gone.",
      "The brain helps create pain, so it can produce pain that is felt in a missing hand.",
      "He is recalling pain from the accident, which feels like new pain when he thinks of it.",
      "His left hand is overworked, and the brain mixes up signals from the two hands."
    ],
    answer: 1,
    choiceRefs: [null, "phantom-limb", null, null],
    hint: "Think about where in the nervous system the experience of pain takes shape.",
    explanation: "Pain doesn't happen only in the injured body part; the brain processes it too. Activity in the brain can make a missing hand feel as if it is still there and hurting.",
    feedback: [
      "Those receptors were lost along with the hand, so they can't be sending the signals.",
      "Correct: pain is processed in the brain as well as the body, so Santiago's pain is real even though the hand is gone.",
      "Santiago isn't remembering an old pain. He feels his fingers clench now, a year after the accident.",
      "Nothing suggests that his left hand hurts. Phantom sensations come from the brain's own activity for the missing limb."
    ]
  },
  {
    id: "q-vestibular-sense-1",
    status: "draft",
    term: "vestibular-sense",
    ced: ["1.6.G.1"], groups: ["other-senses"],
    difficulty: 2,
    stem: "Wei, a pilot in training, sits blindfolded in a silent, padded chair with straps that keep his whole body still. When the chair begins to turn to the left, he says so right away. Which of the following best explains how he knows?",
    choices: ["Kinesthesis", "Apparent movement", "Sound localization", "Vestibular sense"],
    answer: 3,
    choiceRefs: ["kinesthesis", "apparent-movement", "sound-localization", "vestibular-sense"],
    hint: "His arms and legs stay put. Ask what is moving, and which sense keeps track of it.",
    explanation: "The straps keep Wei's limbs from moving, but his head turns with the chair. The vestibular sense detects that movement.",
    feedback: [
      "Kinesthesis senses body parts moving in relation to each other, such as a bending arm. The straps keep Wei's body still.",
      "Apparent movement is seeing motion where there is none. Wei can't see anything, and he really is moving.",
      "Sound localization uses differences between the ears to place a sound, but this chair is silent.",
      "Correct: his head is turning along with the chair, and the vestibular sense detects the head's movement even without sight or sound."
    ]
  },
  {
    id: "q-semicircular-canals-1",
    status: "draft",
    term: "semicircular-canals",
    ced: ["1.6.G.1"], groups: ["other-senses"],
    difficulty: 3,
    stem: "Dr. Ocampo will record signals in the nerve that comes from a monkey's semicircular canals. Based on what these canals do, which hypothesis makes the most sense for her to test?",
    choices: [
      "The signals will increase most when the monkey's chair starts to spin.",
      "The signals will increase most when a loud tone plays near the monkey.",
      "The signals will increase most when the monkey lifts its arm to get a grape.",
      "The signals will increase most when the walls spin around the still monkey."
    ],
    answer: 0,
    choiceRefs: ["semicircular-canals", null, "kinesthesis", null],
    hint: "The canals are filled with fluid. Think about what would set that fluid moving.",
    explanation: "The semicircular canals detect movement of the head. Of the four situations, only a spinning chair moves the monkey's head.",
    feedback: [
      "Correct: when the chair spins, the monkey's head turns, and that makes the fluid in the canals move.",
      "The cochlea, a different part of the inner ear, responds to sound.",
      "Sensing an arm's movement is kinesthesis. The canals respond when the head moves.",
      "The monkey would see motion, but its head isn't moving, so the fluid in the canals wouldn't be set in motion."
    ]
  },
  {
    id: "q-semicircular-canals-2",
    status: "omitted",
    term: "semicircular-canals",
    ced: ["1.6.G.1"], groups: ["other-senses"],
    difficulty: 2,
    stem: "The diagram shows the parts of an ear. A tiny loose particle is floating in the fluid inside one part of Quincy's ear. He hears as well as ever, but whenever he turns his head, the room seems to spin. In which lettered part is the particle most likely floating?",
    image: { src: "ear-lettered.svg", alt: "The parts of an ear, from the outer ear on the left to the inner ear on the right. A tube leads inward to a thin sheet. Behind it, W is a chain of three tiny bones. X is a set of three loops at the top of the inner ear. Y is a coiled, snail-shaped part below them. Z is a bundle of fibers leading away from Y." },
    choices: ["Part W", "Part X", "Part Y", "Part Z"],
    answer: 1,
    choiceRefs: [null, "semicircular-canals", null, null],
    shuffle: false,
    hint: "Decide which sense is giving him trouble. It isn't hearing.",
    explanation: "The semicircular canals (X) detect movements of the head and help with balance. Trouble there can make the room seem to spin, while hearing stays normal.",
    feedback: [
      "Part W is the middle-ear bones, which pass sound along. Trouble there would make sounds fainter.",
      "Correct: part X is the semicircular canals. A loose particle disturbs their fluid, so the canals can signal movement that isn't happening.",
      "Part Y is the cochlea, where sound becomes neural signals. Trouble there would affect his hearing.",
      "Part Z is the auditory nerve, which carries sound signals to the brain. It isn't filled with fluid."
    ]
  },
  {
    id: "q-kinesthesis-1",
    status: "draft",
    term: "kinesthesis",
    ced: ["1.6.G.2"], groups: ["other-senses"],
    difficulty: 2,
    stem: "Which of the following people is relying most on kinesthesis?",
    choices: [
      "Yuki, who lies still in her bunk and feels the boat tip to one side",
      "Xavier, who watches the crowd while his feet hit every dance step",
      "Petra, who sees that a ball is close enough for her to catch",
      "Zara, who notices the tag in her shirt scratching her neck"
    ],
    answer: 1,
    choiceRefs: ["vestibular-sense", "kinesthesis", "depth-perception", null],
    hint: "For each person, name what is being sensed: something in the world, something touching the skin, or something about the body itself.",
    explanation: "Kinesthesis is the sense of where the parts of the body are and how they're moving. It lets Xavier place his feet while he looks at the crowd.",
    feedback: [
      "Yuki's own body parts aren't moving. Her vestibular sense picks up the tilt of her head as the boat tips.",
      "Correct: Xavier knows where his feet are and how they're moving without looking at them.",
      "Petra is using vision to judge how far away the ball is, which is depth perception.",
      "Zara is feeling something against her skin, which is touch."
    ]
  },
  // perception
  {
    id: "q-perception-1",
    status: "draft",
    term: "perception",
    ced: ["2.1.A.1"], groups: ["perception"],
    difficulty: 2,
    stem: "Nasir and Selma are hiking when both of them hear the same low rumble, equally loud. Nasir is sure that it's thunder, and Selma is sure that it's a truck. The two hikers differ in their",
    choices: ["perception", "sensation", "absolute threshold", "transduction"],
    answer: 0,
    choiceRefs: ["perception", "sensation", "absolute-threshold", "transduction"],
    hint: "Separate what reached their ears from what they made of it.",
    explanation: "The rumble reaches both hikers equally, so they detect the same thing. They differ in how they interpret it, which is perception.",
    feedback: [
      "Correct: they pick up the same sound but give it different meanings, and giving meaning to sensory information is perception.",
      "Sensation is detecting the sound in the first place. Both hikers hear the same rumble, equally loud.",
      "The absolute threshold is the weakest sound a person can detect. Both hikers can hear this one easily.",
      "Transduction turns sound waves into neural signals. It works the same way in both hikers' ears."
    ]
  },
  {
    id: "q-bottom-up-processing-1",
    status: "draft",
    term: "bottom-up-processing",
    ced: ["2.1.A.1"], groups: ["perception"],
    difficulty: 3,
    stem: "Dr. Valdez will show volunteers blurry photos of objects that slowly become sharp, and record when they can name each object. She wants them to rely on bottom-up processing as much as possible. What should she do?",
    choices: [
      "Show objects from a kitchen, one right after another.",
      "Tell volunteers what type of object is coming next.",
      "Show unrelated objects in a random order and give no clues.",
      "Let volunteers study sharp copies of the photos first."
    ],
    answer: 2,
    choiceRefs: ["top-down-processing", "top-down-processing", "bottom-up-processing", "top-down-processing"],
    hint: "Ask which plan gives the volunteers the least to go on besides the photos themselves.",
    explanation: "Bottom-up processing builds from incoming details and doesn't lean on expectations. Unrelated objects in a random order, with no clues, give volunteers little to expect.",
    feedback: [
      "After a few kitchen objects, volunteers would expect more of them. Expectations are part of top-down processing.",
      "Knowing the type of object sets up an expectation, so volunteers would use top-down processing.",
      "Correct: with nothing to lead them to expect a certain object, volunteers have to build each one from the details they see.",
      "Volunteers could then use their memory of the photos, and relying on past experience is top-down processing."
    ]
  },
  {
    id: "q-top-down-processing-1",
    status: "draft",
    term: "top-down-processing",
    ced: ["2.1.A.1"], groups: ["perception"],
    difficulty: 4,
    stem: "Dr. Rinaldi showed volunteers a scene and then, for a split second, a blurry object. The scene either fit the object (a kitchen, then a toaster) or didn't (a beach, then a toaster). Other volunteers saw no scene. Which conclusion best fits all the results in the graph?",
    figure: {
      type: "bar",
      title: "Objects named correctly after different scenes",
      alt: "Bar graph of the percentage of objects named correctly: 84% after a scene that fit, 62% with no scene, and 41% after a scene that didn't fit.",
      x: { label: "What volunteers saw first" },
      y: { label: "Objects named correctly (%)", min: 0, max: 100, step: 20 },
      categories: ["Scene that fit", "No scene", "Scene that didn't fit"],
      series: [
        { name: "Objects named correctly", values: [84, 62, 41] }
      ],
      showValues: true
    },
    choices: [
      "People named the objects by using only the details in each blurry picture.",
      "Looking at any scene first got people ready to name the objects correctly.",
      "The scenes worked by making the blurry objects look sharper to the eye.",
      "Expectations from the scenes changed what people saw, for better or worse."
    ],
    answer: 3,
    choiceRefs: ["bottom-up-processing", null, "sensation", "top-down-processing"],
    hint: "Compare each kind of scene with the group that saw no scene.",
    explanation: "The blurry pictures gave everyone the same kind of detail, yet scores rose or fell with the scene. The volunteers were using what they expected to see, which is top-down processing.",
    feedback: [
      "That would be bottom-up processing. If it were the whole story, the scenes wouldn't matter, but scores ran from 41% to 84%.",
      "Only a scene that fit helped. After one that didn't fit, volunteers did worse (41%) than with no scene at all (62%).",
      "The scenes came before the objects and didn't change the pictures. This also can't explain why some scenes lowered scores.",
      "Correct: compared with no scene (62%), a scene that fit helped (84%) and one that didn't fit hurt (41%)."
    ]
  },
  {
    id: "q-perceptual-set-1",
    status: "draft",
    term: "perceptual-set",
    ced: ["2.1.A.2", "0.3"], groups: ["perception", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Weiss plays a recording of plain static to volunteers. Half of them, chosen at random, are first told that a faint voice in it says, \"Bring the red boat.\" In that group, 68% report hearing the words. In the other group, no one does. Which choice names both the independent variable and the concept that the results show?",
    choices: [
      "What volunteers reported hearing; perceptual set",
      "What volunteers were told; perceptual set",
      "What volunteers were told; mental set",
      "What volunteers reported hearing; mental set"
    ],
    answer: 1,
    choiceRefs: ["perceptual-set", "perceptual-set", "mental-set", "mental-set"],
    hint: "First find what the researcher made different between the groups. Then ask whether they were solving a problem or perceiving something.",
    explanation: "Dr. Weiss controlled what each group was told, so that is the independent variable. Being told to expect a voice made people ready to hear one, which is a perceptual set.",
    feedback: [
      "The concept is right, but what volunteers reported is the outcome she measured, the dependent variable.",
      "Correct: Dr. Weiss changed what volunteers were told, and expecting a voice led many of them to hear one.",
      "The variable is right, but a mental set is sticking with an old way of solving a problem, not hearing what is expected.",
      "What they reported is the dependent variable, and a mental set is about solving problems, not about hearing."
    ]
  },
  {
    id: "q-gestalt-psychology-1",
    status: "draft",
    term: "gestalt-psychology",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 2,
    stem: "Ruth plays a song on the piano and then plays it again starting on a higher key, so that every note is different. Her listeners recognize the same tune at once. Which of the following best explains why the tune seems the same?",
    choices: ["Place theory", "Volley theory", "Weber's law", "Gestalt psychology"],
    answer: 3,
    choiceRefs: ["place-theory", "volley-theory", "webers-law", "gestalt-psychology"],
    hint: "Every part of the song changed. Think about what stayed the same.",
    explanation: "Gestalt psychologists held that people perceive organized wholes. The tune lies in how the notes fit together, so it survives when each note changes.",
    feedback: [
      "Place theory explains how the ear signals the pitch of each note. The pitches all changed, so it can't explain why the tune didn't.",
      "Volley theory explains how groups of neurons signal high pitches, not how separate notes come together as a tune.",
      "Weber's law is about how big a change must be for people to notice it, not about hearing notes as one pattern.",
      "Correct: the listeners hear the pattern as a whole, and it stays the same even though every note has changed."
    ]
  },
  {
    id: "q-closure-1",
    status: "draft",
    term: "closure",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 1,
    stem: "A bakery's logo is a line drawing of a cupcake with several pieces of its outline missing. Miriam has seen it for years and always sees a whole cupcake. She is surprised when a friend points out the missing pieces. Which Gestalt principle does this best illustrate?",
    choices: ["Proximity", "Similarity", "Closure", "Figure and ground"],
    answer: 2,
    choiceRefs: ["proximity", "similarity", "closure", "figure-and-ground"],
    hint: "Focus on what Miriam's mind does with the missing pieces.",
    explanation: "The outline has gaps, but Miriam perceives a complete cupcake. Filling in gaps to see a whole object is closure.",
    feedback: [
      "Proximity is grouping things because they are close together. Here, the point is that parts are missing.",
      "Similarity is grouping things that look alike, such as shapes of the same color. The logo is a single object.",
      "Correct: Miriam fills in the missing pieces of the outline and sees a complete cupcake.",
      "Figure and ground is telling an object from its background. It doesn't explain why the missing pieces went unnoticed."
    ]
  },
  {
    id: "q-closure-2",
    status: "draft",
    term: "closure",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 3,
    stem: "The picture shows four panels. Suppose that one person's mind never used closure. Which lettered panel would that person see most differently from everyone else?",
    image: { src: "gestalt-panels.svg", alt: "Four lettered panels. Panel W has evenly spaced dots, with rows of dark dots and rows of white dots taking turns. Panel X has evenly spaced dots that are all dark. Panel Y has dark dots in columns, with the columns set two by two and wider spaces between the pairs. Panel Z has ten strokes, with gaps between them, placed where the edges of a star would be." },
    choices: ["Panel W", "Panel X", "Panel Y", "Panel Z"],
    answer: 3,
    choiceRefs: ["similarity", null, "proximity", "closure"],
    shuffle: false,
    hint: "In each panel, name the principle that shapes what most people see.",
    explanation: "Panel Z holds only ten separate strokes. Most people see a star because closure fills in the gaps, so without closure only the strokes would be left.",
    feedback: [
      "People see rows in panel W because the dots in a row share a color. That is similarity, which this person still uses.",
      "Panel X is an even grid of matching dots. There are no gaps to fill in, so it would look the same.",
      "People see pairs of columns in panel Y because of the spacing. That is proximity, which this person still uses.",
      "Correct: most people fill in the gaps in panel Z and see a star. This person would see separate strokes."
    ]
  },
  {
    id: "q-figure-and-ground-1",
    status: "draft",
    term: "figure-and-ground",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 1,
    stem: "Pranav makes a poster with pale yellow words on a white background. From across the hall, no one can pick out the words. He changes only the background, to dark blue, and now the words seem to jump off the page. Which Gestalt principle did his change make use of?",
    choices: ["Figure and ground", "Closure", "Proximity", "Similarity"],
    answer: 0,
    choiceRefs: ["figure-and-ground", "closure", "proximity", "similarity"],
    hint: "Think about how the words relate to what is behind them.",
    explanation: "The words didn't change; the area behind them did. With more contrast, people can separate the words (the figure) from the background (the ground).",
    feedback: [
      "Correct: the dark background makes it easy to see the words as an object that stands out from what is behind them.",
      "Closure fills in the missing parts of a shape. Pranav's words were complete all along.",
      "Proximity depends on how close together things are, and he didn't change the spacing of the words.",
      "Similarity groups things that look alike. The words looked just as much like each other before the change."
    ]
  },
  {
    id: "q-proximity-1",
    status: "draft",
    term: "proximity",
    ced: ["2.1.A.4", "0.3"], groups: ["perception", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Marchetti wants to test whether proximity by itself makes people see groups. Screen A shows a row of 12 identical gray dots, evenly spaced. How should Screen B differ from Screen A?",
    choices: [
      "The dots are moved into pairs, and each pair is a different color.",
      "The dots are moved into pairs, and all of them stay gray.",
      "The dots stay evenly spaced, but the color changes after every two dots.",
      "The dots stay evenly spaced, and all of them are larger."
    ],
    answer: 1,
    choiceRefs: [null, "proximity", "similarity", null],
    hint: "A fair test changes only one thing. Decide which thing that should be.",
    explanation: "Proximity is grouping by closeness. To test it alone, the spacing must change while the dots' color, shape, and size stay the same.",
    feedback: [
      "This changes spacing and color at once. If people saw pairs, she couldn't tell which one caused it.",
      "Correct: only the spacing differs between the screens, so any groups people see on Screen B must come from closeness.",
      "This tests similarity, grouping by a shared look. The distances between the dots don't change.",
      "Larger dots that are all alike and evenly spaced give people no reason to see groups."
    ]
  },
  {
    id: "q-proximity-2",
    status: "draft",
    term: "proximity",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 2,
    stem: "The picture shows four panels. In which panel does proximity lead people to see groups?",
    image: { src: "gestalt-panels.svg", alt: "Four lettered panels. Panel W has evenly spaced dots, with rows of dark dots and rows of white dots taking turns. Panel X has evenly spaced dots that are all dark. Panel Y has dark dots in columns, with the columns set two by two and wider spaces between the pairs. Panel Z has ten strokes, with gaps between them, placed where the edges of a star would be." },
    choices: ["Panel W", "Panel X", "Panel Y", "Panel Z"],
    answer: 2,
    choiceRefs: ["similarity", null, "proximity", "closure"],
    shuffle: false,
    hint: "In each panel, ask what makes some dots or lines seem to belong together.",
    explanation: "In panel Y, every dot looks the same, but some columns are closer together than others. People see pairs of columns because of the spacing.",
    feedback: [
      "The dots in panel W are evenly spaced. People see rows because the dots in a row share a color, which is similarity.",
      "The dots in panel X are evenly spaced and all alike, so nothing sorts them into groups.",
      "Correct: the dots are all alike, so only the spacing makes people see pairs of columns.",
      "In panel Z, people fill in the gaps between lines to see a whole star. That is closure."
    ]
  },
  {
    id: "q-similarity-1",
    status: "draft",
    term: "similarity",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 2,
    stem: "Vikram is designing a screen of 12 app icons: some for games, some for school, and some for music. Which design uses similarity to show which icons belong together?",
    choices: [
      "The icons are all blue, and there are wide gaps between the types.",
      "The icons are evenly spaced, and each outline has a small gap in it.",
      "The icons are all white, and the background behind them is black.",
      "The icons are evenly spaced, and each type has its own color."
    ],
    answer: 3,
    choiceRefs: ["proximity", "closure", "figure-and-ground", "similarity"],
    hint: "In each design, ask what would make some icons seem to belong together, and whether those groups match the three types.",
    explanation: "Similarity is grouping things that look alike. When icons of one type share a color, people see them as a set even though the spacing is even.",
    feedback: [
      "The icons look alike, so the gaps create the groups. That is proximity.",
      "People would fill in the small gaps and see whole icons. That is closure, and it doesn't separate the types.",
      "The contrast makes every icon stand out from the background. That is figure and ground, and it doesn't separate the types.",
      "Correct: the spacing gives no clue, so people group the icons that share a color."
    ]
  },
  {
    id: "q-similarity-2",
    status: "draft",
    term: "similarity",
    ced: ["2.1.A.4"], groups: ["perception"],
    difficulty: 3,
    stem: "In panel W of the picture, most people see the dots as rows. Which change to panel W would most likely stop them from seeing rows?",
    image: { src: "gestalt-panels.svg", alt: "Four lettered panels. Panel W has evenly spaced dots, with rows of dark dots and rows of white dots taking turns. Panel X has evenly spaced dots that are all dark. Panel Y has dark dots in columns, with the columns set two by two and wider spaces between the pairs. Panel Z has ten strokes, with gaps between them, placed where the edges of a star would be." },
    choices: [
      "Adding two more rows in the same pattern",
      "Making the spaces between the dots equal",
      "Making all of the dots the same color",
      "Moving the rows farther apart"
    ],
    answer: 2,
    choiceRefs: [null, null, "similarity", "proximity"],
    hint: "First work out what makes the rows stand out in panel W.",
    explanation: "The dots in panel W are evenly spaced, so only color sorts them into rows. If they were all one color, the panel would look like panel X.",
    feedback: [
      "More rows in the same pattern would still take turns in color, so people would still see rows.",
      "The spaces are already equal in panel W, so nothing would change. The rows must come from something else.",
      "Correct: color is the only thing that sets the rows apart, so without it nothing groups the dots into rows.",
      "This would make the rows stand out even more, because dots in the same row would be closest together (proximity)."
    ]
  },
  {
    id: "q-selective-attention-1",
    status: "draft",
    term: "selective-attention",
    ced: ["2.1.A.5.i"], groups: ["perception"],
    difficulty: 3,
    stem: "In Dr. Okoye's study, volunteers wear headphones that play one story in the left ear and a different story in the right ear. They are asked to repeat the left story aloud as they hear it. Which result would be the best evidence of selective attention?",
    choices: [
      "They repeat the left story well and can also retell the right one.",
      "They repeat the left story well but can say little about the right one.",
      "They stop noticing how tightly the headphones press on their ears.",
      "They can tell which of the two stories is playing on which side."
    ],
    answer: 1,
    choiceRefs: [null, "selective-attention", "sensory-adaptation", "sound-localization"],
    hint: "Think about what should happen to the story they weren't asked to repeat.",
    explanation: "Attention is limited, so focusing on one message leaves little for another. Knowing the left story but almost nothing of the right one shows that the right one was tuned out.",
    feedback: [
      "This would show attention spread over both stories. Selective attention means that one is tuned out.",
      "Correct: they focus on one story and tune out the other, even though both reach their ears.",
      "Becoming less aware of steady pressure is sensory adaptation, not a choice of one story over another.",
      "Telling where a sound comes from is sound localization. It doesn't show that one story was tuned out."
    ]
  },
  {
    id: "q-cocktail-party-effect-1",
    status: "draft",
    term: "cocktail-party-effect",
    ced: ["2.1.A.5.i"], groups: ["perception"],
    difficulty: 1,
    stem: "At a loud wedding reception, Simone is deep in conversation and couldn't say what anyone else is talking about. Then someone behind her mentions the tiny village where she grew up, and she turns around at once. Which of the following best explains why she noticed?",
    choices: ["Sensory adaptation", "Change blindness", "Cocktail party effect", "Sound localization"],
    answer: 2,
    choiceRefs: ["sensory-adaptation", "change-blindness", "cocktail-party-effect", "sound-localization"],
    hint: "Think about why this name stood out from everything else being said.",
    explanation: "Simone was focused on one conversation, yet a name that matters to her caught her attention. People often notice personally meaningful words in voices they are tuning out.",
    feedback: [
      "Sensory adaptation would make her notice the steady noise less. It wouldn't make one word stand out.",
      "Change blindness is failing to notice a change in what is seen. Simone did notice something, and she heard it.",
      "Correct: Simone was tuning out the other voices, but one with special meaning to her still got through.",
      "Sound localization told her which way to turn, but not why the village's name caught her attention."
    ]
  },
  {
    id: "q-inattentional-blindness-1",
    status: "draft",
    term: "inattentional-blindness",
    ced: ["2.1.A.5.ii"], groups: ["perception"],
    difficulty: 3,
    stem: "At a street fair, Oscar searches the crowd for his daughter's red jacket. A video later shows him walking right past a juggler on stilts, who had been performing in that spot all afternoon. Oscar has no memory of a juggler. Which of the following best explains why he didn't see him?",
    choices: ["Inattentional blindness", "Change blindness", "Sensory adaptation", "Blind spot"],
    answer: 0,
    choiceRefs: ["inattentional-blindness", "change-blindness", "sensory-adaptation", "blind-spot"],
    hint: "Ask whether something in the scene became different or was there all along.",
    explanation: "The juggler was easy to see and didn't suddenly appear. Oscar missed him because his attention was on something else.",
    feedback: [
      "Correct: the juggler was in plain view the whole time, but Oscar's attention was on finding a red jacket.",
      "In change blindness, something becomes different and the change is missed. The juggler had been in the same spot all afternoon.",
      "Sensory adaptation takes time with a stimulus that doesn't change. Oscar was only walking past.",
      "The blind spot is a tiny gap in each eye's view. It couldn't hide a whole person as Oscar walked by."
    ]
  },
  {
    id: "q-change-blindness-1",
    status: "draft",
    term: "change-blindness",
    ced: ["2.1.A.5.ii", "0.2"], groups: ["perception", "research-methods"],
    difficulty: 4,
    stem: "Dr. Tupou is planning a study of change blindness and needs an operational definition. Which of the following would be the best way to measure it?",
    choices: [
      "How many people miss a clown who stands in full view while they count passes in a ball game",
      "How many minutes pass before people no longer notice the steady hum of a fan in the room",
      "How long people take to spot what differs between two photos that alternate, with a blank between them",
      "How dim a light can be before people in a dark room fail to see it half of the time"
    ],
    answer: 2,
    choiceRefs: ["inattentional-blindness", "sensory-adaptation", "change-blindness", "absolute-threshold"],
    hint: "Check each measure to see whether anything in the scene becomes different.",
    explanation: "An operational definition says exactly how a concept will be measured. A measure of change blindness needs a visible change that people may fail to notice, such as a difference between two photos that take turns on a screen.",
    feedback: [
      "This measures inattentional blindness: the clown is there the whole time, and nothing changes.",
      "This measures sensory adaptation, which happens when a stimulus stays the same.",
      "Correct: the scene keeps changing in front of them, so the time they take shows how hard the change is to notice.",
      "This measures the absolute threshold. People miss the light because it's too weak, not because they overlook a change."
    ]
  },
  {
    id: "q-schema-1",
    status: "draft",
    term: "schema",
    ced: ["3.4.A.1", "2.2.A.2", "2.1.A.2"], groups: ["perception", "thinking", "cognitive-development"],
    difficulty: 2,
    stem: "Every party that 3-year-old Zoltan has been to was a birthday party, with cake, balloons, and presents. At his aunt's wedding, he sees a cake and balloons and asks, \"Whose birthday is it?\" Zoltan's question shows that he has formed",
    choices: ["a mental set", "object permanence", "conservation", "a schema"],
    answer: 3,
    choiceRefs: ["mental-set", "object-permanence", "conservation", "schema"],
    hint: "Think about what his past parties have given him to work with.",
    explanation: "From birthday parties, Zoltan has built up an idea of what a party is. He uses that framework to interpret a new event.",
    feedback: [
      "A mental set is trying to solve a problem in a way that worked before. Zoltan is making sense of an event, not solving a problem.",
      "Object permanence is knowing that things still exist when they are out of sight. Nothing is hidden here.",
      "Conservation is knowing that an amount stays the same when its shape changes, such as water poured into a taller glass.",
      "Correct: Zoltan has a mental framework for parties, built from birthdays, and he uses it to make sense of the wedding."
    ]
  },
  // depth-perception
  {
    id: "q-binocular-depth-cues-1",
    status: "draft",
    term: "binocular-depth-cues",
    ced: ["2.1.B.1"], groups: ["depth-perception"],
    difficulty: 4,
    stem: "Dr. Sorensen asked volunteers to judge how far away a ball was, sometimes with both eyes open and sometimes with one eye covered. Which conclusion about binocular depth cues is best supported by the graph?",
    figure: {
      type: "line",
      title: "Mistakes in judging a ball's distance",
      alt: "Line graph of average error at distances from 1 to 20 meters. With one eye, error stays between 21% and 24%. With both eyes, it is 4% at 1 meter, 9% at 5, 15% at 10, 19% at 15, and 21% at 20 meters.",
      x: { label: "Distance of the ball (meters)", min: 0, max: 20, step: 5 },
      y: { label: "Average error (%)", min: 0, max: 30, step: 10 },
      series: [
        { name: "One eye", points: [[1, 22], [5, 21], [10, 22], [15, 23], [20, 24]] },
        { name: "Both eyes", points: [[1, 4], [5, 9], [10, 15], [15, 19], [20, 21]] }
      ]
    },
    choices: [
      "They helped the most when the ball was close.",
      "They helped the most when the ball was far away.",
      "They helped about equally at every distance.",
      "Without them, volunteers could not judge distance at all."
    ],
    answer: 0,
    choiceRefs: ["binocular-depth-cues", "binocular-depth-cues", "binocular-depth-cues", "monocular-depth-cues"],
    hint: "At each distance, compare the two lines. The gap between them shows what the second eye adds.",
    explanation: "Binocular cues are available only with both eyes, so the gap between the lines shows how much they help. The gap is widest at 1 meter and nearly gone at 20 meters.",
    feedback: [
      "Correct: at 1 meter, using both eyes cut the error from 22% to 4%. At 20 meters, it hardly helped (24% and 21%).",
      "At 20 meters, the two lines nearly meet (24% and 21%), so using both eyes made little difference there.",
      "Then the lines would stay the same distance apart. The gap shrinks from 18 points at 1 meter to 3 points at 20 meters.",
      "With one eye, volunteers were off by only 21% to 24%, so other cues, which need just one eye, still helped them."
    ]
  },
  {
    id: "q-retinal-disparity-1",
    status: "draft",
    term: "retinal-disparity",
    ced: ["2.1.B.1"], groups: ["depth-perception"],
    difficulty: 2,
    stem: "A 3D movie is filmed with two cameras side by side. Tamika's glasses send the left camera's picture to her left eye and the right camera's to her right eye, and a dragon seems to float in front of the screen. Then an error sends the left camera's picture to both eyes, and the dragon looks flat. Which depth cue was lost?",
    choices: ["Linear perspective", "Interposition", "Retinal disparity", "Relative size"],
    answer: 2,
    choiceRefs: ["linear-perspective", "interposition", "retinal-disparity", "relative-size"],
    hint: "Ask what two side-by-side cameras provide that one camera can't.",
    explanation: "Two cameras side by side record slightly different views, as two eyes do. The brain uses that difference to see depth, and it disappears when both eyes get the same picture.",
    feedback: [
      "Lines that seem to meet in the distance, such as the edges of a road, are still in the left camera's picture, so this cue isn't lost.",
      "If the dragon blocks part of a castle, it still does in the left camera's picture, so this cue isn't lost.",
      "Correct: with the same picture in both eyes, there is no longer a difference between the two images for her brain to compare.",
      "The sizes of things in the left camera's picture are the same as before, so this cue is still there."
    ]
  },
  {
    id: "q-convergence-1",
    status: "draft",
    term: "convergence",
    ced: ["2.1.B.1"], groups: ["depth-perception"],
    difficulty: 3,
    stem: "Dr. Zhou builds a robot with two cameras for eyes. To judge how far away a box is, the robot aims both cameras at the box and measures how sharply they had to angle toward each other. It doesn't look for differences between the two pictures. Which human depth cue is the robot's method most like?",
    choices: ["Retinal disparity", "Convergence", "Linear perspective", "Relative size"],
    answer: 1,
    choiceRefs: ["retinal-disparity", "convergence", "linear-perspective", "relative-size"],
    hint: "Think about what a person's eyes do as they aim at something very close.",
    explanation: "The robot uses the angle at which its two cameras meet at the box. People's eyes also turn toward each other to look at something close, and the brain uses this to judge distance.",
    feedback: [
      "Retinal disparity depends on differences between the two eyes' images, which this robot ignores.",
      "Correct: as with a person's two eyes, the sharper the inward angle needed to aim at the box, the closer the box is.",
      "Linear perspective uses parallel lines that seem to meet in the distance, and it works in a single picture.",
      "Relative size compares the images of two objects. The robot measures the angle of its cameras, not the size of the box."
    ]
  },
  {
    id: "q-depth-perception-1",
    status: "draft",
    term: "depth-perception",
    ced: ["3.2.B.3", "2.1.B.1"], groups: ["depth-perception", "physical-development"],
    difficulty: 5,
    stem: "Dr. Rahman lays 2-month-olds, who can't crawl yet, on a sheet of clear glass. On one side the floor is just under the glass, and on the other it is far below. On the deep side, the babies' heartbeats slow down, a sign of interest; fear would speed them up. Which conclusion about depth perception is best supported?",
    choices: [
      "They fear the deep side, but they are too young to crawl away from it.",
      "They can't see depth yet, because the deep side doesn't scare them.",
      "They learned to see depth by crawling and falling.",
      "They notice the difference in depth, but it doesn't seem to scare them."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "depth-perception"],
    hint: "Ask two questions: do the babies react to the deep side, and what kind of reaction is it?",
    explanation: "A change in heartbeat on only the deep side shows that the babies can tell the two sides apart. Because the heartbeat slows, the reaction looks like interest and not fear.",
    feedback: [
      "Fear would speed up their heartbeats, and these slowed down.",
      "Seeing depth and fearing it are separate. If they couldn't tell the sides apart, their heartbeats wouldn't change.",
      "These babies can't crawl yet, so they must have gained this ability in some other way.",
      "Correct: their hearts react differently to the deep side, so they can tell it apart, but a slower heartbeat isn't a sign of fear."
    ]
  },
  {
    id: "q-monocular-depth-cues-1",
    status: "draft",
    term: "monocular-depth-cues",
    ced: ["2.1.B.2", "2.1.B.1"], groups: ["depth-perception"],
    difficulty: 3,
    stem: "Which of the following statements most accurately compares monocular and binocular depth cues?",
    choices: [
      "Only monocular cues can make an ordinary flat photo seem to have depth.",
      "Only monocular cues stop working when a person covers one eye.",
      "Only binocular cues can show which of two objects is farther away.",
      "Only binocular cues are used when a person has both eyes open."
    ],
    answer: 0,
    choiceRefs: ["monocular-depth-cues", "binocular-depth-cues", "binocular-depth-cues", "binocular-depth-cues"],
    hint: "Test each statement by imagining a photo, or a view with one eye covered.",
    explanation: "A photo is flat, so it can't give the two eyes the different views that real depth does. Any depth seen in it comes from monocular cues, which work on flat surfaces.",
    feedback: [
      "Correct: both eyes see the same flat surface, so depth in a photo has to come from cues such as interposition and linear perspective.",
      "This is backward. Binocular cues need both eyes, while monocular cues still work with one eye covered.",
      "Both kinds can. With one eye closed, a person can still see that a tree blocking part of a house is closer.",
      "With both eyes open, people use both kinds of cues together. Monocular cues need only one eye, but they work with two."
    ]
  },
  {
    id: "q-relative-clarity-1",
    status: "draft",
    term: "relative-clarity",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 4,
    stem: "Naomi grew up on a coast where the air is always misty. On a trip to the desert, where the air is very clear, she keeps setting out for hills that look like a short walk away but turn out to be miles off. The hills are about as tall as the ones at home. Which depth cue is most likely misleading her?",
    choices: ["Texture gradient", "Relative size", "Linear perspective", "Relative clarity"],
    answer: 3,
    choiceRefs: ["texture-gradient", "relative-size", "linear-perspective", "relative-clarity"],
    hint: "Work out what is different about the desert and how that changes the look of faraway things.",
    explanation: "In misty air, faraway hills look hazy, so Naomi is used to sharp hills being close. In the desert, distant hills look sharp too, and she misjudges how far they are.",
    feedback: [
      "Texture gradient is about a surface's details getting finer with distance. What differs here is how clear the air is.",
      "Hills as tall as the ones at home would look small from miles away, which should make them seem far, not near.",
      "Linear perspective needs parallel lines, such as the edges of a road, and nothing like that is described here.",
      "Correct: sharp, clear things usually seem closer. In clear desert air, even far hills look sharp, so she thinks they are near."
    ]
  },
  {
    id: "q-relative-clarity-2",
    status: "draft",
    term: "relative-clarity",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 3,
    stem: "The artist who drew this picture wants to use relative clarity to make one lettered part look closer. For which part would this make the biggest difference?",
    image: { src: "depth-cues-lettered.svg", alt: "A drawing of a countryside scene with four lettered parts. W is a road, wide at the bottom, whose two edges meet at the horizon. X is a tree that covers part of a red barn. Y is a row of pale, faint mountains on the horizon. Z is a small hot-air balloon, drawn with the same colors and shape as a larger balloon to its left." },
    choices: ["Part W", "Part X", "Part Y", "Part Z"],
    answer: 2,
    choiceRefs: ["linear-perspective", "interposition", "relative-clarity", "relative-size"],
    shuffle: false,
    hint: "Check how each part is drawn now.",
    explanation: "Pale, hazy things seem farther away than sharp, clear ones. Only the mountains (Y) are drawn pale and faint, so they have the most to gain.",
    feedback: [
      "The road already has sharp outlines. It seems to stretch away because its edges come together, which is linear perspective.",
      "The tree already has sharp outlines and strong colors. It looks closer than the barn because it covers part of it, which is interposition.",
      "Correct: the mountains look far away because they are pale and faint. Making them sharp and clear would bring them closer.",
      "The balloon is already as sharp and as strongly colored as the other one. It looks farther away because it is smaller, which is relative size."
    ]
  },
  {
    id: "q-relative-size-1",
    status: "draft",
    term: "relative-size",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 4,
    stem: "In a completely dark room, volunteers in Dr. Stein's study look with one eye at two glowing balls, side by side and equally bright. The balls are the same distance away, but one has been blown up larger. Volunteers, who aren't told this, say that the larger one is closer. Which depth cue are they most likely using?",
    choices: ["Convergence", "Interposition", "Relative size", "Relative clarity"],
    answer: 2,
    choiceRefs: ["convergence", "interposition", "relative-size", "relative-clarity"],
    hint: "Ask what is different between the two balls, and what the volunteers probably assume about them.",
    explanation: "The only difference between the balls is the size of their images. People who assume that the balls match will take the larger image to mean a closer ball.",
    feedback: [
      "Convergence is a binocular cue, and these volunteers are using only one eye.",
      "Interposition needs one object to block part of another, but these balls are side by side.",
      "Correct: they assume that the balls are the same size, so the one with the larger image seems closer.",
      "Relative clarity would need one ball to look hazier than the other. These are equally bright, and nothing blurs either one."
    ]
  },
  {
    id: "q-relative-size-2",
    status: "draft",
    term: "relative-size",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 2,
    stem: "In the picture, balloon Z looks farther away than the other balloon. Without moving balloon Z, what could the artist do to make it look just as close as the other one?",
    image: { src: "depth-cues-lettered.svg", alt: "A drawing of a countryside scene with four lettered parts. W is a road, wide at the bottom, whose two edges meet at the horizon. X is a tree that covers part of a red barn. Y is a row of pale, faint mountains on the horizon. Z is a small hot-air balloon, drawn with the same colors and shape as a larger balloon to its left." },
    choices: [
      "Give it outlines as sharp as the other balloon's",
      "Give it colors as strong as the other balloon's",
      "Make it as large as the other balloon",
      "Draw a cloud covering part of it"
    ],
    answer: 2,
    choiceRefs: ["relative-clarity", "relative-clarity", "relative-size", "interposition"],
    hint: "Compare the two balloons and find the one way in which they differ.",
    explanation: "The balloons match in everything but size. People assume that they are really the same size, so the one with the smaller image seems farther away.",
    feedback: [
      "Sharper outlines can make things look closer (relative clarity), but the two balloons' outlines are already equally sharp.",
      "Stronger colors can make things look closer (relative clarity), but the two balloons' colors already match.",
      "Correct: size is the only way the balloons differ, so at the same size, neither would seem farther away.",
      "By interposition, a cloud covering part of the balloon would seem closer than the balloon. It wouldn't bring the balloon nearer."
    ]
  },
  {
    id: "q-texture-gradient-1",
    status: "draft",
    term: "texture-gradient",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 3,
    stem: "On a clear day, Wanda holds her camera low and photographs a wide, empty beach covered in flat gray pebbles. At the bottom of the photo, the spots and edges of each pebble show. Toward the top, the beach looks like one smooth gray sheet. Which depth cue makes the beach seem to stretch away?",
    choices: ["Relative clarity", "Texture gradient", "Linear perspective", "Interposition"],
    answer: 1,
    choiceRefs: ["relative-clarity", "texture-gradient", "linear-perspective", "interposition"],
    hint: "Follow how the look of the ground changes from the bottom of the photo to the top.",
    explanation: "A surface's details look finer and closer together with distance until they blend. The pebbles do this from the bottom of the photo to the top.",
    feedback: [
      "Relative clarity comes from haze that makes faraway things look blurry. The day is clear, and it's the surface's detail that changes.",
      "Correct: the surface goes from rough and detailed to fine and smooth, which makes the top of the photo seem farther away.",
      "Linear perspective needs parallel lines that seem to meet, and an open beach of pebbles has none.",
      "Interposition is one object blocking part of another. Here, the change in the surface from bottom to top is what shows distance."
    ]
  },
  {
    id: "q-linear-perspective-1",
    status: "draft",
    term: "linear-perspective",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 2,
    stem: "On a blank sheet of paper, Paolo draws only two straight lines. They start far apart at the bottom of the page and almost touch near the top. His classmates say that it looks like a path stretching into the distance. Which depth cue does his drawing use?",
    choices: ["Linear perspective", "Convergence", "Texture gradient", "Interposition"],
    answer: 0,
    choiceRefs: ["linear-perspective", "convergence", "texture-gradient", "interposition"],
    hint: "The drawing has nothing in it but two lines, so the cue must come from how they are placed.",
    explanation: "The edges of a real path are parallel but seem to meet far away. Two lines that nearly touch at the top of a page give the same impression of depth.",
    feedback: [
      "Correct: his classmates see the lines as the parallel edges of a path, which seem to come together with distance.",
      "The lines do come together, but convergence is about a person's two eyes, not about lines on a page.",
      "Texture gradient needs a surface whose details get finer with distance. The space between Paolo's lines is blank.",
      "Interposition needs one object to cover part of another, and nothing overlaps in this drawing."
    ]
  },
  {
    id: "q-linear-perspective-2",
    status: "draft",
    term: "linear-perspective",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 2,
    stem: "Which lettered part of the picture best shows linear perspective?",
    image: { src: "depth-cues-lettered.svg", alt: "A drawing of a countryside scene with four lettered parts. W is a road, wide at the bottom, whose two edges meet at the horizon. X is a tree that covers part of a red barn. Y is a row of pale, faint mountains on the horizon. Z is a small hot-air balloon, drawn with the same colors and shape as a larger balloon to its left." },
    choices: ["Part W", "Part X", "Part Y", "Part Z"],
    answer: 0,
    choiceRefs: ["linear-perspective", "interposition", "relative-clarity", "relative-size"],
    shuffle: false,
    hint: "Look for lines, and ask what they would do in the real world.",
    explanation: "The edges of a real road stay the same distance apart. In the picture they come together at the horizon, which makes the road seem to stretch far away.",
    feedback: [
      "Correct: the road's edges are parallel in real life but meet in the distance here.",
      "The tree covers part of the barn, so it seems closer. That is interposition.",
      "The mountains are pale and hazy, so they seem far away. That is relative clarity.",
      "The balloons match except in size, so the smaller one seems farther away. That is relative size."
    ]
  },
  {
    id: "q-interposition-1",
    status: "draft",
    term: "interposition",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 1,
    stem: "On her tablet, Odalys draws two identical sailboats side by side, and they look equally far away. Then she moves one so that its sail covers part of the other. Now the boat with the complete sail looks closer. Which depth cue did she add?",
    choices: ["Relative size", "Relative clarity", "Linear perspective", "Interposition"],
    answer: 3,
    choiceRefs: ["relative-size", "relative-clarity", "linear-perspective", "interposition"],
    hint: "Compare the two boats before and after she moved one.",
    explanation: "The boats are the same size and equally sharp. The only thing that changed is that one now blocks part of the other.",
    feedback: [
      "Relative size needs one image to be smaller than the other, but the boats are identical.",
      "Relative clarity needs one boat to look hazier than the other. She changed only where a boat is.",
      "Linear perspective needs parallel lines that seem to meet in the distance, and she didn't add any.",
      "Correct: when one object covers part of another, the one that is fully visible seems closer."
    ]
  },
  {
    id: "q-interposition-2",
    status: "draft",
    term: "interposition",
    ced: ["2.1.B.2"], groups: ["depth-perception"],
    difficulty: 2,
    stem: "The tree lettered X and the barn beside it are both shapes on a flat page, yet the tree looks closer. Which depth cue in the picture best explains why?",
    image: { src: "depth-cues-lettered.svg", alt: "A drawing of a countryside scene with four lettered parts. W is a road, wide at the bottom, whose two edges meet at the horizon. X is a tree that covers part of a red barn. Y is a row of pale, faint mountains on the horizon. Z is a small hot-air balloon, drawn with the same colors and shape as a larger balloon to its left." },
    choices: ["Relative size", "Linear perspective", "Relative clarity", "Interposition"],
    answer: 3,
    choiceRefs: ["relative-size", "linear-perspective", "relative-clarity", "interposition"],
    hint: "Look at the place where the tree and the barn meet.",
    explanation: "The tree covers part of the barn. When one object blocks part of another, the one that is whole seems closer.",
    feedback: [
      "Relative size compares things that are assumed to be the same size, such as the two balloons. A tree and a barn aren't.",
      "Linear perspective comes from parallel lines that seem to meet, like the edges of the road.",
      "Relative clarity needs one thing to look hazier than the other, like the mountains. The tree and barn are equally sharp.",
      "Correct: the tree blocks part of the barn, so it seems to be in front."
    ]
  },
  {
    id: "q-perceptual-constancy-1",
    status: "draft",
    term: "perceptual-constancy",
    ced: ["2.1.B.3"], groups: ["depth-perception"],
    difficulty: 4,
    stem: "In Dr. Menon's lab, a chair rolls from 2 meters away to 8 meters away while volunteers sit still. At each distance, they estimate how tall the chair is, and Dr. Menon calculates the size of its image on their retinas. Which result would best show perceptual constancy?",
    choices: [
      "The image shrinks, and the height estimates shrink along with it.",
      "The image shrinks, but the height estimates stay about the same.",
      "The image stays the same size, but the height estimates shrink.",
      "The image and the height estimates both stay about the same."
    ],
    answer: 1,
    choiceRefs: [null, "perceptual-constancy", null, null],
    hint: "Work out separately what should happen to the image and what should happen to the estimates.",
    explanation: "As the chair moves away, its image on the retina shrinks. With perceptual constancy, people still see it as the same size, so their estimates hardly change.",
    feedback: [
      "This would show no constancy: volunteers would be going by the image alone and seeing a shrinking chair.",
      "Correct: volunteers see a chair of the same size even though its image on their retinas gets smaller.",
      "An image gets smaller as an object moves away, and constancy would keep the estimates steady. This has both backward.",
      "The estimates fit, but the image of a chair four times as far away must be smaller. Constancy means seeing past that change."
    ]
  },
  {
    id: "q-apparent-movement-1",
    status: "draft",
    term: "apparent-movement",
    ced: ["2.1.B.4"], groups: ["depth-perception"],
    difficulty: 1,
    stem: "Trevor's shop window has a row of ten bulbs that light up one at a time, very quickly, from left to right. People passing by see one light racing across the window. When he slows the bulbs down, they see ten bulbs taking turns. The racing light was an example of",
    choices: ["perceptual constancy", "an afterimage", "apparent movement", "change blindness"],
    answer: 2,
    choiceRefs: ["perceptual-constancy", "afterimage", "apparent-movement", "change-blindness"],
    hint: "Ask whether any of the bulbs ever left its place.",
    explanation: "The bulbs stayed in place and only turned on and off. Flashing quickly one after another, they created an impression of motion.",
    feedback: [
      "Perceptual constancy keeps an object looking the same as its image changes. Here, people saw motion that wasn't there.",
      "An afterimage lingers in one's vision after looking away from something. It doesn't travel along a row of bulbs.",
      "Correct: no light ever moved. Still bulbs flashing in quick succession only looked like one moving light.",
      "Change blindness is missing a change that happened. These people saw something that didn't happen."
    ]
  },

  // ===== Cognition =====
  // thinking
  {
    id: "q-concept-1",
    status: "draft",
    term: "concept",
    ced: ["2.2.A.1"], groups: ["thinking"],
    difficulty: 2,
    stem: "Ines, 4, already knows that an apple is a good example of a fruit. Her teacher wants evidence that Ines has also formed a broader concept of fruit. Which of the following would best show this?",
    choices: [
      "She pictures a shiny red apple whenever someone says \"fruit.\"",
      "She puts a banana, a grape, and a melon in the same group.",
      "She repeats the word \"fruit\" clearly after her teacher says it.",
      "She points to a round red ball and calls it an apple."
    ],
    answer: 1,
    choiceRefs: ["prototype", "concept", null, "assimilation"],
    hint: "Look for a sign that she knows what else belongs, not just which example is typical.",
    explanation: "A concept is a category that holds many different members. Ines already has a typical example, the apple; treating a banana, a grape, and a melon as the same kind of thing shows that she has the category too.",
    feedback: [
      "This shows her prototype, the most typical example. One example doesn't show that she knows what else belongs in the category.",
      "Correct: grouping foods that look different but are all fruits shows a mental category, not just one good example.",
      "Saying a word shows that she can hear and pronounce it, not that she knows which things belong together under it.",
      "This is assimilation: she fits a new object into an idea she already has. It doesn't show that she groups different fruits together."
    ]
  },
  {
    id: "q-prototype-1",
    status: "draft",
    term: "prototype",
    ced: ["2.2.A.1"], groups: ["thinking"],
    difficulty: 3,
    stem: "Dr. Barros showed volunteers one picture at a time and timed how quickly they could say whether it was a piece of furniture. All the items are equally common in homes. Average times:\nChair: 0.5 seconds\nBookcase: 0.7 seconds\nLamp: 1.1 seconds\nWhich of the following best explains the pattern?",
    choices: [
      "The volunteers thought of a chair only as something to sit on.",
      "A chair is closest to most people's prototype of furniture.",
      "The volunteers changed their schema for furniture after each picture.",
      "A method that worked for the lamp slowed the answers to the chair."
    ],
    answer: 1,
    choiceRefs: ["functional-fixedness", "prototype", "accommodation-schema", "mental-set"],
    hint: "Ask why some members of a category are easier to recognize as members than others.",
    explanation: "People judge whether something belongs to a category by comparing it with their most typical example. The chair was placed fastest (0.5 seconds) and the lamp slowest (1.1 seconds), which suggests that a chair is far more typical of furniture.",
    feedback: [
      "Functional fixedness is seeing an object only in terms of its usual use. No one had to find a new use for anything here.",
      "Correct: the closer an item is to the typical example of a category, the faster people place it there, and the chair was fastest at 0.5 seconds.",
      "Accommodation would mean that their idea of furniture changed. Nothing here shows a change, and it wouldn't explain why chairs were fastest.",
      "A mental set is sticking with a method that worked before. The answers to the chair were also the fastest, not slowed down."
    ]
  },
  {
    id: "q-prototype-2",
    status: "draft",
    term: "prototype",
    ced: ["2.2.A.1"], groups: ["thinking"],
    difficulty: 2,
    stem: "Tessa, 3, lives in a city, where she sees small birds in the trees every day. Her father shows her the picture and asks which of the animals are birds. Given how prototypes work, which animal is she most likely to say isn't a bird?",
    image: { src: "q-prototype-2.svg", alt: "Four lettered panels, each with one animal. Panel W has a small blue bird with an orange chest, perched on a branch. Panel X has a white duck standing on webbed feet. Panel Y has a crow perched on a branch. Panel Z has a penguin standing upright, with a flipper at each side." },
    choices: ["Panel W", "Panel X", "Panel Y", "Panel Z"],
    answer: 3,
    choiceRefs: ["prototype", null, null, "prototype"],
    shuffle: false,
    hint: "Think about what comes to Tessa's mind when she hears the word \"bird.\"",
    explanation: "Tessa's most typical example of a bird is probably a small one that perches in trees. People judge new items by how well they match an example like that, and the penguin, upright and with flippers, matches it least.",
    feedback: [
      "This is close to the small birds that she sees every day, so it is the easiest one for her to call a bird.",
      "A duck isn't a perfect match, but its beak, wing, and feathered tail are much like those of the birds she knows.",
      "The crow is bigger and darker than many city birds, but it has the same shape and perches in the same way.",
      "Correct: it stands upright and has flippers, so it is the least like the small birds that probably form her prototype."
    ]
  },
  {
    id: "q-assimilation-1",
    status: "draft",
    term: "assimilation",
    ced: ["2.2.A.2", "3.4.A.1"], groups: ["thinking", "cognitive-development"],
    difficulty: 2,
    stem: "At the beach, Bianca, 3, sees a crab for the first time. She has seen spiders in her yard, and she shouts, \"Big spider!\" No one corrects her. The next day she sees another crab and calls it a spider again. Bianca's response to the crabs best illustrates",
    choices: ["assimilation", "accommodation", "functional fixedness", "convergent thinking"],
    answer: 0,
    choiceRefs: ["assimilation", "accommodation-schema", "functional-fixedness", "convergent-thinking"],
    hint: "Ask whether her idea of a spider is any different on the second day.",
    explanation: "Bianca understands something new, a crab, by using her schema for spiders. Because she calls the next crab a spider too, the schema itself hasn't changed.",
    feedback: [
      "Correct: she fits the crabs into the idea of a spider that she already has, and that idea stays the same the next day.",
      "Accommodation would mean changing her idea of spiders or forming a new one for crabs. She still calls the second crab a spider.",
      "Functional fixedness is thinking of an object only in terms of its usual use. Bianca is naming animals, not using objects.",
      "Convergent thinking narrows down several possibilities to one best answer. Bianca uses the idea she already has without weighing others."
    ]
  },
  {
    id: "q-accommodation-schema-1",
    status: "draft",
    term: "accommodation-schema",
    ced: ["2.2.A.2", "3.4.A.1"], groups: ["thinking", "cognitive-development"],
    difficulty: 3,
    stem: "Four children are learning about the world. Which of the following best illustrates accommodation of a schema?",
    choices: [
      "Enzo sees a swan for the first time and correctly calls it a bird.",
      "Hana calls the moon a ball, as she does with everything round.",
      "When someone says \"dog,\" Felix always pictures his family's beagle.",
      "After learning that whales breathe air, Idris stops calling them fish."
    ],
    answer: 3,
    choiceRefs: ["assimilation", "assimilation", "prototype", "accommodation-schema"],
    hint: "Look for a child whose way of sorting things is different afterward.",
    explanation: "In accommodation, the schema itself changes to fit new information. Idris once counted whales as fish, and now he doesn't; the other children keep the ideas they already had.",
    feedback: [
      "The swan fits the idea of a bird that Enzo already has, so nothing has to change. That is assimilation, even though he is right.",
      "Hana fits the moon into the idea of a ball that she already has. Her idea doesn't change, so this is assimilation.",
      "The beagle is Felix's prototype, his most typical example of a dog. His idea of dogs isn't changing.",
      "Correct: Idris changes his idea of what counts as a fish so that it fits what he has learned about whales."
    ]
  },
  {
    id: "q-algorithm-1",
    status: "draft",
    term: "algorithm",
    ced: ["2.2.A.3"], groups: ["thinking"],
    difficulty: 3,
    stem: "Hector and Layla are each trying to unscramble the letters N, E, P, R, and U to find a word. Hector writes out every possible order of the letters. Layla tries only orders that end in \"er,\" because many words do. Which statement about their methods is most accurate?",
    choices: [
      "Hector's heuristic may take longer, but it is sure to find the word.",
      "Layla's algorithm is likely to be faster, but it could miss the word.",
      "Hector's algorithm may take longer, but it is sure to find the word.",
      "Layla's heuristic is likely to be faster, and it is sure to find the word."
    ],
    answer: 2,
    choiceRefs: ["heuristics", "algorithm", "algorithm", "heuristics"],
    hint: "Decide which person is taking a shortcut, and then ask what a shortcut gives up.",
    explanation: "Hector checks all the possible orders step by step, which is an algorithm: slow, but certain to reach the word. Layla's rule about \"er\" is a heuristic, which is quick but can fail.",
    feedback: [
      "The description fits, but the name doesn't. A heuristic is a shortcut, and Hector takes none: he goes through every order.",
      "Her method could miss the word, but that is why it isn't an algorithm. Trying only likely orders is a heuristic.",
      "Correct: going through every order is an algorithm, so the word has to turn up, even if a shortcut might get there sooner.",
      "Her method is a heuristic, but a shortcut comes with no guarantee. These letters spell PRUNE, which she would never find."
    ]
  },
  {
    id: "q-heuristics-1",
    status: "draft",
    term: "heuristics",
    ced: ["2.2.A.4"], groups: ["thinking"],
    difficulty: 1,
    stem: "Farah needs a phone charger, and the store sells 40 kinds. Rather than compare them all, she grabs one made by a famous company, figuring that a famous company must make good chargers. Farah made her choice by using",
    choices: ["a heuristic", "an algorithm", "divergent thinking", "accommodation"],
    answer: 0,
    choiceRefs: ["heuristics", "algorithm", "divergent-thinking", "accommodation-schema"],
    hint: "Notice how much of the available information she skips.",
    explanation: "Farah uses a simple rule, that famous companies make good products, to decide quickly without checking all 40 chargers. Shortcuts like this are fast and often work, but they can lead to mistakes.",
    feedback: [
      "Correct: \"famous means good\" is a mental shortcut. It saves her from comparing 40 chargers, but it could be wrong.",
      "An algorithm would be a complete, step-by-step method, such as comparing all 40 chargers. Farah skips that work.",
      "Divergent thinking means coming up with many different ideas. Farah quickly settles on one charger.",
      "Accommodation is changing a schema to fit new information. Farah relies on an idea that she already had."
    ]
  },
  {
    id: "q-representativeness-heuristic-1",
    status: "draft",
    term: "representativeness-heuristic",
    ced: ["2.2.A.4"], groups: ["thinking"],
    difficulty: 3,
    stem: "Julio knows that business majors outnumber Latin majors 100 to 1 at his university. He then hears about a student, picked at random, who reads old poetry, writes with a fountain pen, and loves museums. He says that the student is almost certainly a Latin major. Julio's judgment best illustrates",
    choices: ["the availability heuristic", "framing", "a mental set", "the representativeness heuristic"],
    answer: 3,
    choiceRefs: ["availability-heuristic", "framing", "mental-set", "representativeness-heuristic"],
    hint: "Ask what he is comparing the student with, and which fact he leaves out.",
    explanation: "The description fits Julio's picture of a typical Latin major, so he ignores the 100-to-1 numbers. With so many more business majors, a randomly picked student with these interests could easily be one of them.",
    feedback: [
      "The availability heuristic relies on how easily examples come to mind. Julio isn't recalling Latin majors; he is matching a description to a type.",
      "Framing is how the wording of a choice affects a decision. Nothing here depends on the same facts being worded another way.",
      "A mental set is using an approach because it worked before. Nothing says that Julio has solved problems like this one in the past.",
      "Correct: he goes by how well the student matches his idea of a Latin major and ignores how rare Latin majors are."
    ]
  },
  {
    id: "q-availability-heuristic-1",
    status: "draft",
    term: "availability-heuristic",
    ced: ["2.2.A.4"], groups: ["thinking"],
    difficulty: 5,
    stem: "Dr. Fonseca randomly assigns volunteers to list either 3 or 12 times when they were careful with money. Listing 3 takes little effort, but most people struggle to reach 12. Everyone then rates how careful with money they are in general. If people rely on the availability heuristic, which result is most likely?",
    choices: [
      "The 12-example group will rate itself higher, because it came up with more evidence.",
      "The groups will rate themselves the same, because they were assigned at random.",
      "The 3-example group will rate itself higher, because its examples came to mind easily.",
      "The groups will rate themselves the same, because both will picture a typical careful person."
    ],
    answer: 2,
    choiceRefs: [null, "random-assignment", "availability-heuristic", "representativeness-heuristic"],
    hint: "This shortcut doesn't depend on how many examples a person has.",
    explanation: "With the availability heuristic, people judge by how easily examples come to mind, not by how many they have. Struggling to reach 12 can make people feel that they must not be very careful, even though they listed more examples.",
    feedback: [
      "This would make sense if people counted their examples. The availability heuristic goes by ease, and reaching 12 felt hard.",
      "Random assignment makes the groups similar at the start. It doesn't stop the listing task from changing their ratings.",
      "Correct: the availability heuristic goes by how easily examples come to mind, and that was easier for the people who needed only 3.",
      "Comparing yourself with a typical careful person is closer to the representativeness heuristic, which isn't the one being tested."
    ]
  },
  {
    id: "q-mental-set-1",
    status: "draft",
    term: "mental-set",
    ced: ["2.2.A.5"], groups: ["thinking"],
    difficulty: 2,
    stem: "Whenever Kaito's laptop has frozen, restarting it has fixed the problem. Today it freezes again, and a message says that the storage is full and some files must be deleted. Kaito reads the message, but he restarts the laptop five times anyway. Which of the following best explains his behavior?",
    choices: ["A mental set", "Functional fixedness", "A perceptual set", "The gambler's fallacy"],
    answer: 0,
    choiceRefs: ["mental-set", "functional-fixedness", "perceptual-set", "gamblers-fallacy"],
    hint: "Think about why restarting is the first thing he tries.",
    explanation: "Restarting has always fixed Kaito's laptop, so he sticks with that approach. This time the message calls for something else, deleting files, and his past success keeps him from switching.",
    feedback: [
      "Correct: restarting worked every time before, so Kaito keeps doing it, even though this problem needs a different solution.",
      "Functional fixedness is about seeing only an object's usual use. Kaito doesn't need a new use for anything; he needs a new method.",
      "A perceptual set affects what people see or hear because of what they expect. Kaito reads the message correctly.",
      "The gambler's fallacy is expecting a random event to be affected by earlier ones. A full laptop isn't a matter of chance."
    ]
  },
  {
    id: "q-priming-1",
    status: "draft",
    term: "priming",
    ced: ["2.2.A.5"], groups: ["thinking"],
    difficulty: 2,
    stem: "Adaeze spends the morning sorting photos of farm animals, while her cousin Edwin builds bookcases. At lunch, they each fill in the blanks in the same puzzle: S H E _ _. Adaeze writes SHEEP right away, and Edwin writes SHELF. Which of the following best explains their different answers?",
    choices: ["Framing", "Priming", "Convergent thinking", "Functional fixedness"],
    answer: 1,
    choiceRefs: ["framing", "priming", "convergent-thinking", "functional-fixedness"],
    hint: "The puzzle is the same for both of them, so look at what came before it.",
    explanation: "Farm photos and bookcases each brought related ideas to mind, and those ideas shaped which word the cousins saw in the same blanks. An earlier experience can affect later thoughts this way without a person noticing.",
    feedback: [
      "Framing is a difference in how a choice is worded or presented. Both cousins got exactly the same puzzle.",
      "Correct: what each cousin saw that morning activated related words, so SHEEP came first to one and SHELF to the other.",
      "Convergent thinking narrows down to a single best answer. This puzzle has several good answers, and narrowing down wouldn't explain why the cousins differ.",
      "Functional fixedness is seeing only an object's usual use. The cousins are completing a word, not finding a use for an object."
    ]
  },
  {
    id: "q-framing-1",
    status: "draft",
    term: "framing",
    ced: ["2.2.A.5", "0.3"], groups: ["thinking", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Hoang wants to test whether framing affects how many commuters choose a new bus line. She will randomly assign each commuter to see one of two ads and then ask whether they would ride the bus. Which two ads should she use?",
    choices: [
      "One says \"On time 9 days in 10,\" and the other says \"On time 6 days in 10.\"",
      "Both say \"On time 9 days in 10,\" but only one lists the stops and prices.",
      "Both say \"Late 1 day in 10,\" but one is shown after photos of traffic jams.",
      "One says \"On time 9 days in 10,\" and the other says \"Late 1 day in 10.\""
    ],
    answer: 3,
    choiceRefs: [null, null, "priming", "framing"],
    hint: "Decide what has to be the same in both ads, and what has to differ.",
    explanation: "To test framing, the facts must stay the same while the way they are presented changes. A bus that is on time 9 days in 10 is late 1 day in 10, so only the presentation differs.",
    feedback: [
      "These ads give different facts. More people should choose the bus that is on time more often, so this doesn't test framing.",
      "One ad gives extra information, so a difference could come from the stops or prices rather than from how the same fact is presented.",
      "The photos come before the choice and could bring certain ideas to mind. That tests priming; the ad itself is presented the same way.",
      "Correct: both ads give the same fact, so a clear difference in choices would point to how it is presented."
    ]
  },
  {
    id: "q-gamblers-fallacy-1",
    status: "draft",
    term: "gamblers-fallacy",
    ced: ["2.2.A.6"], groups: ["thinking"],
    difficulty: 4,
    stem: "Each morning, a computer picks one of four lunch tables at random to go first, and every table has the same chance every day. Anton's table hasn't been picked in ten days. \"We're due,\" he says, \"so tomorrow is almost sure to be our day.\" Which of the following best evaluates his reasoning?",
    choices: [
      "It shows the gambler's fallacy; his table's chance is still 1 in 4.",
      "It shows the gambler's fallacy; his table's chance is now less than 1 in 4.",
      "It shows the sunk-cost fallacy; his table's chance is still 1 in 4.",
      "It is sound; ten misses in a row raise his table's chance above 1 in 4."
    ],
    answer: 0,
    choiceRefs: ["gamblers-fallacy", "gamblers-fallacy", "sunk-cost-fallacy", null],
    hint: "Ask whether the computer's pick tomorrow depends on its earlier picks.",
    explanation: "Anton believes that past picks affect a random event, which is the gambler's fallacy. Every table has the same chance every day, so his table's chance tomorrow is 1 in 4, as it was on each of the last ten days.",
    feedback: [
      "Correct: each morning's pick is independent, so ten misses don't change tomorrow's 1 in 4 chance.",
      "The fallacy is right, but the chance isn't. Expecting the misses to continue is the same mistake in the other direction.",
      "The chance is right, but the sunk-cost fallacy is about sticking with something because of what was already spent. Anton hasn't invested anything.",
      "The computer picks at random every day and doesn't keep track of past picks, so a run of misses can't raise the chance."
    ]
  },
  {
    id: "q-sunk-cost-fallacy-1",
    status: "draft",
    term: "sunk-cost-fallacy",
    ced: ["2.2.A.6"], groups: ["thinking"],
    difficulty: 3,
    stem: "Which of the following people best illustrates the sunk-cost fallacy?",
    choices: [
      "Damian finishes a hard course that he paid for because he needs the skills for his job.",
      "Deepa buys a tenth raffle ticket because her first nine lost and she feels due for a win.",
      "Daphne turns down a cheaper, better car because of all she has spent on repairs to hers.",
      "Eduardo takes his usual route, though a new road is faster, because it has always worked."
    ],
    answer: 2,
    choiceRefs: [null, "gamblers-fallacy", "sunk-cost-fallacy", "mental-set"],
    hint: "Look for a person whose reason is about the past and not about what works best now.",
    explanation: "Daphne can't get her repair money back whichever car she drives, so it shouldn't affect her choice. Letting it outweigh a cheaper, better car is the sunk-cost fallacy.",
    feedback: [
      "Damian has a good reason to go on: the course will still help him. Sticking with something useful isn't a fallacy.",
      "Deepa thinks that past losses make a win more likely, which is the gambler's fallacy. She isn't trying to justify what she spent.",
      "Correct: the repair money is gone either way, but Daphne lets it keep her from taking the better option.",
      "Eduardo sticks with a method because it worked before, which is a mental set. Nothing he has spent is keeping him on that route."
    ]
  },
  {
    id: "q-creativity-1",
    status: "draft",
    term: "creativity",
    ced: ["2.2.A.8"], groups: ["thinking"],
    difficulty: 3,
    stem: "Dr. Idowu asked engineers to rate four students' lunch box designs from 1 to 10.\nDesign A: newness 10, usefulness 2\nDesign B: newness 7, usefulness 7\nDesign C: newness 3, usefulness 10\nDesign D: newness 4, usefulness 5\nBased on how psychologists describe creativity, which design is the most creative?",
    choices: ["Design A", "Design B", "Design C", "Design D"],
    answer: 1,
    choiceRefs: [null, "creativity", null, null],
    shuffle: false,
    hint: "One high rating isn't enough; think about what a creative idea needs.",
    explanation: "Psychologists describe creative ideas as both new and valuable. Design A is new but not useful, and Design C is useful but not new; only Design B is strong on both.",
    feedback: [
      "Design A is the newest (10), but it is barely useful (2). An unusual idea that doesn't work well isn't enough for creativity.",
      "Correct: creativity takes ideas that are both new and valuable, and Design B is the only one rated high on both (7 and 7).",
      "Design C is the most useful (10), but it isn't very new (3). A practical copy of something familiar isn't highly creative.",
      "Design D is rated lower than Design B on both newness (4) and usefulness (5)."
    ]
  },
  {
    id: "q-divergent-thinking-1",
    status: "draft",
    term: "divergent-thinking",
    ced: ["2.2.A.8"], groups: ["thinking"],
    difficulty: 2,
    stem: "Ms. Jimenez's class is designing a parade float. On Monday, students call out every idea they can think of, and none is turned down. On Wednesday, they check the 40 ideas against the budget and the rules until only the best one is left. Which type of thinking did they mainly use each day?",
    choices: [
      "Convergent on Monday, divergent on Wednesday",
      "Divergent on both days",
      "Divergent on Monday, convergent on Wednesday",
      "Convergent on both days"
    ],
    answer: 2,
    choiceRefs: ["convergent-thinking", "divergent-thinking", "divergent-thinking", "convergent-thinking"],
    hint: "Ask whether the number of ideas was growing or shrinking each day.",
    explanation: "On Monday the students came up with as many ideas as they could, which is divergent thinking. On Wednesday they used the budget and the rules to get from 40 ideas to one, which is convergent thinking.",
    feedback: [
      "This is backward. Convergent thinking narrows down to one answer, which happened on Wednesday, not Monday.",
      "This fits Monday, when the class came up with many ideas. On Wednesday they weren't adding ideas; they were ruling them out.",
      "Correct: Monday's thinking spread out to 40 ideas, and Wednesday's narrowed them down to one.",
      "This fits Wednesday, when the class settled on one idea. On Monday they weren't choosing; they were collecting as many ideas as they could."
    ]
  },
  {
    id: "q-convergent-thinking-1",
    status: "draft",
    term: "convergent-thinking",
    ced: ["2.2.A.8"], groups: ["thinking"],
    difficulty: 1,
    stem: "In a mystery game, Brigid reads each clue and crosses off the suspects who don't fit it. After the last clue, only one suspect is left, and she names that person as the thief. Brigid's approach best illustrates",
    choices: ["divergent thinking", "priming", "functional fixedness", "convergent thinking"],
    answer: 3,
    choiceRefs: ["divergent-thinking", "priming", "functional-fixedness", "convergent-thinking"],
    hint: "Watch what happens to the number of possible answers as she goes.",
    explanation: "Brigid starts with several suspects and rules them out until one is left. Narrowing down the possibilities to a single best answer is convergent thinking.",
    feedback: [
      "Divergent thinking goes the other way, from one starting point to many possible answers. Brigid's list gets shorter with each clue.",
      "Priming is when an earlier stimulus affects later thoughts, often without awareness. Brigid is reasoning on purpose from the clues.",
      "Functional fixedness is seeing an object only in terms of its usual use. Brigid isn't trying to use an object.",
      "Correct: she uses the clues to narrow down many suspects to the one right answer."
    ]
  },
  {
    id: "q-functional-fixedness-1",
    status: "draft",
    term: "functional-fixedness",
    ced: ["2.2.A.8"], groups: ["thinking"],
    difficulty: 2,
    stem: "On his first night in a new apartment, Jonah wants to prop open a heavy window, something he has never had to do before. Holding a thick dictionary, he looks around the room and says, \"There's nothing here that I could use.\" Jonah's problem best illustrates",
    choices: ["a mental set", "functional fixedness", "the representativeness heuristic", "the sunk-cost fallacy"],
    answer: 1,
    choiceRefs: ["mental-set", "functional-fixedness", "representativeness-heuristic", "sunk-cost-fallacy"],
    hint: "Think about what is in his hands and how he sees it.",
    explanation: "A thick dictionary could easily hold a window open, but Jonah sees it only as something to read. Because he can't look past its usual use, he misses the solution in his hands.",
    feedback: [
      "A mental set is sticking with a method that worked before. Jonah has never propped open a window, so he has no old method to repeat.",
      "Correct: Jonah thinks of the dictionary only as a book to read, so he doesn't see that it could hold the window open.",
      "This heuristic is judging how likely something is by how well it matches a type. Jonah isn't judging how likely anything is.",
      "The sunk-cost fallacy is staying with something because of what was already spent on it. Jonah hasn't spent anything on this problem."
    ]
  },
  {
    id: "q-functional-fixedness-2",
    status: "draft",
    term: "functional-fixedness",
    ced: ["2.2.A.8"], groups: ["thinking"],
    difficulty: 2,
    stem: "Anneke wants to draw a neat circle on a card. She looks over the four things on her desk, shown in the picture, and decides that she can't do it until she buys a compass. Because of functional fixedness, which object is she most likely overlooking?",
    image: { src: "q-functional-fixedness-2.svg", alt: "Four lettered panels, each with one object. Panel W has a closed book. Panel X has a mug of coffee with a handle. Panel Y has a pocket calculator with rows of keys. Panel Z has a pencil with an eraser." },
    choices: ["Panel W", "Panel X", "Panel Y", "Panel Z"],
    answer: 1,
    choiceRefs: [null, "functional-fixedness", null, null],
    shuffle: false,
    hint: "Look at the shape of each object, not only at what it is made for.",
    explanation: "Tracing around the mug would give Anneke a neat circle. She sees it only as something to drink from, so a use that has nothing to do with drinking doesn't occur to her.",
    feedback: [
      "A book has straight edges and square corners, so it wouldn't help her draw a circle even if she thought of a new use for it.",
      "Correct: the mug's round rim or base could be traced, but she thinks of a mug only as something to drink from.",
      "A calculator has no round edge to trace, so she isn't missing a use for it that would solve her problem.",
      "She does need the pencil, but drawing is its usual use. Functional fixedness keeps people from seeing unusual uses."
    ]
  },
  {
    id: "q-cognition-1",
    status: "draft",
    term: "cognition",
    ced: ["2.2.A"], groups: ["thinking"],
    difficulty: 1,
    stem: "Dr. Khoury randomly assigns office workers to spend an hour in either a cool room or a very hot one. Which of the following measurements would best show whether heat affects cognition?",
    choices: [
      "How many logic puzzles they solve",
      "How much they sweat in the hour",
      "How fast their hearts are beating",
      "How often they get a drink of water"
    ],
    answer: 0,
    choiceRefs: ["cognition", null, null, null],
    hint: "Pick the measurement that depends on what the mind is doing.",
    explanation: "Cognition covers mental activities such as reasoning, remembering, and deciding. Of the four measurements, only the number of puzzles solved depends mainly on how well the workers think.",
    feedback: [
      "Correct: solving puzzles takes reasoning, so a difference between the rooms would show an effect on thinking.",
      "Sweating is the body's way of cooling itself. It would show a physical effect of heat, not an effect on thinking.",
      "Heart rate is a physical response. It could change in a hot room even if the workers' thinking stayed the same.",
      "Getting a drink is a behavior driven mostly by thirst. It says little about how well the workers are thinking."
    ]
  },
  // intelligence
  {
    id: "q-intelligence-1",
    status: "draft",
    term: "intelligence",
    ced: ["2.8.A.1"], groups: ["intelligence"],
    difficulty: 3,
    stem: "In a farming town, adults describe an intelligent child as one who solves everyday problems and knows how to help the family. In a nearby city, adults describe one who answers quickly and knows many words. What do these descriptions suggest about measuring intelligence?",
    choices: [
      "Intelligence can't be studied at all, because people describe it differently.",
      "City children are more intelligent, because word knowledge is the best measure.",
      "A test that fits one community's idea of intelligence may not fit another's.",
      "One general ability must be behind everything that both communities value."
    ],
    answer: 2,
    choiceRefs: [null, null, "intelligence", "g-factor"],
    hint: "Think about who decides which abilities count.",
    explanation: "The town values practical problem solving, and the city values speed and vocabulary. Since people don't agree on what intelligence is, a test based on one community's view can be unfair to people from another.",
    feedback: [
      "Disagreement makes intelligence harder to measure, not impossible. Researchers can still study it if they are clear about what they are measuring.",
      "This treats one community's view as the correct one. Knowing words is only one of the abilities that people count as intelligence.",
      "Correct: the two communities value different abilities, so a test built around one set could miss the other.",
      "This is the idea of g. These are adults' opinions, not test scores, so they can't show whether one ability is behind everything."
    ]
  },
  {
    id: "q-g-factor-1",
    status: "draft",
    term: "g-factor",
    ced: ["2.8.A.1"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Kimura gave 900 adults a vocabulary test, a number-pattern test, and a picture-puzzle test, all on the same day. Every pair of tests had a moderate positive correlation, with r close to 0.5. These results best fit which of the following ideas?",
    choices: [
      "Each kind of task depends on its own separate intelligence.",
      "Practicing one kind of task improves performance on the others.",
      "People would get similar scores if they took the tests again.",
      "A general mental ability plays a part in all three kinds of tasks."
    ],
    answer: 3,
    choiceRefs: ["multiple-intelligences", "correlation-does-not-equal-causation", "test-retest-reliability", "g-factor"],
    hint: "Ask what it would mean if people who do well on one test tend to do well on all of them.",
    explanation: "People who scored high on one test tended to score high on the other two, even though the tasks are very different. Researchers who believe in g see this pattern as a sign of one ability that contributes to them all.",
    feedback: [
      "If the abilities were fully separate, a high score on one test would say little about the others, and the correlations would be near 0.",
      "No one practiced anything in this study, and a correlation doesn't show that one skill improves another.",
      "This is test-retest reliability. Everyone took each test once, on one day, so the results can't show it.",
      "Correct: if one general ability helps with every task, people who do well on one test should tend to do well on the others, as they did here."
    ]
  },
  {
    id: "q-multiple-intelligences-1",
    status: "draft",
    term: "multiple-intelligences",
    ced: ["2.8.A.1"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Laurent favors the idea of multiple intelligences. Dr. Gebre thinks that one general ability (g) underlies all mental tasks. Which of the following findings would best support Dr. Laurent's side?",
    choices: [
      "People who do well on a vocabulary test tend to do well on most other mental tests.",
      "After brain injuries, some people lose spatial skills but keep their musical and social skills.",
      "People who take the same intelligence test twice tend to get similar scores both times.",
      "Average scores on intelligence tests rose from one generation to the next."
    ],
    answer: 1,
    choiceRefs: ["g-factor", "multiple-intelligences", "test-retest-reliability", "flynn-effect"],
    hint: "Look for a sign that one ability can change while others stay the same.",
    explanation: "The idea of multiple intelligences says that abilities such as spatial, musical, and social skills are separate. Losing one while keeping the others is easier to explain that way than with a single ability behind them all.",
    feedback: [
      "This supports Dr. Gebre. Doing well across different tests is what one general ability would produce.",
      "Correct: if one ability can be lost while others stay strong, they seem to be separate, as Dr. Laurent believes.",
      "This shows test-retest reliability. A test could be consistent whether it measures one ability or several.",
      "This is the Flynn effect. It is about how averages change over time, not about whether one ability or several make up intelligence."
    ]
  },
  {
    id: "q-intelligence-quotient-1",
    status: "draft",
    term: "intelligence-quotient",
    ced: ["2.8.B.1"], groups: ["intelligence"],
    difficulty: 4,
    stem: "Dr. Chung gave four children an early intelligence test. Their actual ages and mental ages:\nChild A: age 5, mental age 7\nChild B: age 8, mental age 10\nChild C: age 10, mental age 13\nChild D: age 14, mental age 16\nBy the original formula, which child has the highest intelligence quotient (IQ)?",
    choices: ["Child A", "Child B", "Child C", "Child D"],
    answer: 0,
    choiceRefs: ["intelligence-quotient", null, null, "mental-age"],
    shuffle: false,
    hint: "The original formula compares the two ages by dividing one by the other.",
    explanation: "The original formula is mental age divided by actual age, times 100. That gives 140 for Child A, 125 for Child B, 130 for Child C, and about 114 for Child D.",
    feedback: [
      "Correct: 7 divided by 5, times 100, is 140, the highest of the four.",
      "Child B is also 2 years ahead, but 10 divided by 8, times 100, is 125. The same gap counts for less at an older age.",
      "Child C has the biggest gap in years (3), but the formula divides instead of subtracting: 13 divided by 10, times 100, is 130.",
      "Child D has the highest mental age, but IQ also depends on actual age: 16 divided by 14, times 100, is about 114."
    ]
  },
  {
    id: "q-mental-age-1",
    status: "draft",
    term: "mental-age",
    ced: ["2.8.B.1"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Gita, 9, takes an early intelligence test that is scored by the original formula. Her IQ is exactly 100. Which of the following does this score tell us about her performance?",
    choices: [
      "She did as well as a typical 10-year-old.",
      "She answered all of the questions correctly.",
      "She did better than any other 9-year-old.",
      "She did as well as a typical 9-year-old."
    ],
    answer: 3,
    choiceRefs: ["mental-age", null, null, "mental-age"],
    hint: "Work out which two numbers, one divided by the other, would give exactly 1.",
    explanation: "By the original formula, IQ is mental age divided by actual age, times 100. The result is 100 only when the two ages match, so Gita's mental age is 9.",
    feedback: [
      "A mental age of 10 would give her an IQ of about 111 (10 divided by 9, times 100), not 100.",
      "An IQ of 100 isn't a percentage. It compares her performance with what is typical at each age.",
      "The highest-scoring 9-year-old would have a mental age well above 9, and so an IQ well above 100.",
      "Correct: an IQ of 100 means that her mental age equals her actual age, so she performed like a typical 9-year-old."
    ]
  },
  {
    id: "q-chronological-age-1",
    status: "draft",
    term: "chronological-age",
    ced: ["2.8.B.1"], groups: ["intelligence"],
    difficulty: 2,
    stem: "The first time Henrik took an early intelligence test, he had a mental age of 10, and the original formula gave him an IQ of 125. Two years later, his mental age was still 10, but his IQ was 100. Which of the following explains the drop?",
    choices: [
      "His mental age fell.",
      "The test's reliability fell.",
      "His chronological age rose.",
      "The country's average rose."
    ],
    answer: 2,
    choiceRefs: ["mental-age", "reliability", "chronological-age", "flynn-effect"],
    hint: "The formula uses two numbers, and the question says that one of them stayed the same.",
    explanation: "The original formula divides mental age by actual age. Henrik's mental age stayed at 10 while he went from 8 to 10 years old, so his IQ went from 125 (10 divided by 8) to 100 (10 divided by 10).",
    feedback: [
      "A lower mental age would lower his IQ, but his mental age was 10 both times.",
      "Reliability is how consistent a test's scores are. The same mental age came up both times, so nothing suggests that the test changed.",
      "Correct: he went from 8 to 10 years old. Dividing the same mental age by a larger number gives a lower IQ.",
      "Average scores can rise over generations (the Flynn effect), but the original formula uses only a person's own two ages."
    ]
  },
  {
    id: "q-psychometric-principles-1",
    status: "draft",
    term: "psychometric-principles",
    ced: ["2.8.B.2"], groups: ["intelligence"],
    difficulty: 2,
    stem: "Mr. Acosta, a principal, may use an online quiz to measure students' reasoning skills. Which of the following would best show that the quiz meets psychometric principles?",
    choices: [
      "It has already been taken by more than two million people.",
      "Students say that their results sound exactly like them.",
      "Its scores are consistent and really do reflect reasoning.",
      "It was written by a team of well-known professors."
    ],
    answer: 2,
    choiceRefs: [null, null, "psychometric-principles", null],
    hint: "Look for evidence about how well the quiz works, not about who likes it or wrote it.",
    explanation: "Psychometric principles are standards for judging a test by evidence of how it works. Consistent scores that reflect reasoning meet those standards; popularity, students' opinions, and famous authors don't.",
    feedback: [
      "Popularity shows that many people like or have heard of a quiz. A quiz can be popular and still measure nothing well.",
      "People often accept results that sound true. Their opinions don't show that the scores are consistent or accurate.",
      "Correct: psychometric principles ask for evidence about the test itself, such as consistent scores that reflect what it claims to measure.",
      "Experts can write a poor test. Psychometric principles call for evidence about how the test works, not about who wrote it."
    ]
  },
  {
    id: "q-standardization-1",
    status: "draft",
    term: "standardization",
    ced: ["2.8.B.2.i"], groups: ["intelligence"],
    difficulty: 2,
    stem: "Two schools gave the same reasoning test. At one, students had 30 minutes in a quiet room. At the other, they had 45 minutes, and teachers explained the hard questions. Dr. Das wants to be able to compare the schools fairly next year. Which change would help most?",
    choices: [
      "Compare scores on the odd- and even-numbered questions.",
      "Give the same students the test again a month later.",
      "See whether the scores forecast students' later grades.",
      "Use the same directions and time limit at both schools."
    ],
    answer: 3,
    choiceRefs: ["split-half-reliability", "test-retest-reliability", "predictive-validity", "standardization"],
    hint: "Find what made this year's comparison unfair.",
    explanation: "Students at one school had 15 more minutes and help from teachers, so the scores can't be compared fairly. Standardization fixes this by giving the test in the same way everywhere.",
    feedback: [
      "This checks split-half reliability, whether the parts of a test agree. The schools would still be testing under different conditions.",
      "This checks test-retest reliability, whether scores hold steady over time. It wouldn't remove the extra time and help at one school.",
      "This checks predictive validity. It wouldn't make the conditions at the two schools any more alike.",
      "Correct: this standardizes the test. With the same conditions everywhere, a difference in scores can't come from extra time or help."
    ]
  },
  {
    id: "q-validity-1",
    status: "draft",
    term: "validity",
    ced: ["2.8.B.2.ii"], groups: ["intelligence"],
    difficulty: 2,
    stem: "Dr. Faulkner writes a quiz to measure honesty. People who take it twice, a month apart, get almost the same score both times. But people with high scores lie and cheat just as often as people with low scores. How should the quiz be described?",
    choices: ["Reliable but not valid", "Valid but not reliable", "Both reliable and valid", "Neither reliable nor valid"],
    answer: 0,
    choiceRefs: ["validity", "reliability", null, null],
    hint: "Ask two questions: are the scores consistent, and do they reflect honesty?",
    explanation: "Getting almost the same score a month later shows reliability. But a valid honesty quiz would separate people who lie and cheat often from people who don't, and this one can't.",
    feedback: [
      "Correct: the scores are steady from month to month, but they don't reflect how honest people are.",
      "This is backward. The scores are steady, so the quiz is reliable; what it doesn't do is measure honesty.",
      "The steady scores do make it reliable. To be valid, it would also have to measure honesty, and high scorers cheat as often as low scorers.",
      "It isn't valid, since the scores don't match honest behavior. But almost the same score a month later means that it is reliable."
    ]
  },
  {
    id: "q-construct-validity-1",
    status: "draft",
    term: "construct-validity",
    ced: ["2.8.B.2.ii"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Becker's tablet puzzles are meant to measure spatial ability. Scores barely change when people take the test again. But people who are skilled with maps and rarely use tablets score low, and people who play many tablet games score high, even if maps confuse them. The test's clearest weakness is its",
    choices: ["predictive validity", "construct validity", "test-retest reliability", "split-half reliability"],
    answer: 1,
    choiceRefs: ["predictive-validity", "construct-validity", "test-retest-reliability", "split-half-reliability"],
    hint: "Ask what a high score on this test really shows about a person.",
    explanation: "The puzzles should give high scores to people with strong spatial skills. Instead, they reward practice with tablets, so the test isn't measuring the ability it was designed for.",
    feedback: [
      "Predictive validity is about forecasting later performance. The test isn't being used to forecast anything here.",
      "Correct: the scores seem to reflect practice with tablets rather than spatial ability, the trait the test is meant to measure.",
      "Test-retest reliability is a strength here, because scores barely change when people take the test again.",
      "Split-half reliability compares two halves of a test. Nothing in the description says that the halves disagree."
    ]
  },
  {
    id: "q-predictive-validity-1",
    status: "draft",
    term: "predictive-validity",
    ced: ["2.8.B.2.ii", "0.5"], groups: ["intelligence", "statistics"],
    difficulty: 4,
    stem: "A delivery company gives all new drivers a test that is meant to show how well they will do the job. A year later, supervisors rate each driver's work without knowing the test scores. What does the graph show about the test?",
    figure: {
      type: "scatter",
      title: "Test scores and job ratings (24 drivers)",
      alt: "Scatterplot of 24 drivers. The points are spread over the whole graph, from low to high ratings at every level of test score, with almost no slope.",
      x: { label: "Test score when hired", min: 40, max: 100, step: 10 },
      y: { label: "Job rating a year later", min: 0, max: 10, step: 2 },
      points: [[44, 5.5], [46, 8.2], [48, 3.1], [51, 6.8], [53, 4.4], [55, 8.9], [57, 2.3], [59, 6.1], [61, 7.6], [63, 3.8], [65, 5.2], [67, 9], [69, 2.6], [71, 6.5], [73, 4.1], [75, 8.1], [78, 5.7], [80, 3], [82, 7.4], [84, 6], [87, 8.6], [90, 3.9], [93, 7], [96, 5.4]]
    },
    choices: [
      "It has strong predictive validity.",
      "It has weak predictive validity.",
      "It has weak split-half reliability.",
      "It has strong test-retest reliability."
    ],
    answer: 1,
    choiceRefs: ["predictive-validity", "predictive-validity", "split-half-reliability", "test-retest-reliability"],
    hint: "Ask whether knowing a driver's test score would help you guess that driver's rating.",
    explanation: "The test was meant to forecast job performance, so scores and later ratings should rise together. The points show almost no pattern: some low scorers were rated above 8, and some high scorers were rated below 4.",
    feedback: [
      "In that case, the points would climb from lower left to upper right. Here, drivers who scored about 90 were rated anywhere from about 4 to 9.",
      "Correct: high and low scorers got about the same mix of ratings, so the test did little to forecast how well drivers would do.",
      "Split-half reliability compares two halves of one test. The graph compares whole test scores with job ratings.",
      "Test-retest reliability needs the same people's scores from two sittings. Each driver took this test only once."
    ]
  },
  {
    id: "q-reliability-1",
    status: "draft",
    term: "reliability",
    ced: ["2.8.B.2.iii"], groups: ["intelligence"],
    difficulty: 4,
    stem: "Dr. Akintola's new reasoning test gives the same adults very different scores from one week to the next, although their reasoning ability hasn't changed. \"That's fine,\" says a colleague. \"The test can still be a valid measure of reasoning.\" Which of the following best evaluates the colleague's claim?",
    choices: [
      "It is wrong, because a test has to be valid before it can be reliable.",
      "It is right, because a test's validity has nothing to do with its reliability.",
      "It is wrong, because scores this inconsistent can't be measuring reasoning well.",
      "It is right, because changing scores show only that a test isn't standardized."
    ],
    answer: 2,
    choiceRefs: ["validity", "validity", "reliability", "standardization"],
    hint: "If the ability stays the same, think about what a good measure of it should do.",
    explanation: "The adults' reasoning didn't change, but their scores did, so the test isn't reliable. A test can be reliable without being valid, but it can't be very valid if its scores are this inconsistent.",
    feedback: [
      "The claim is wrong, but this has the rule backward. A test can be reliable without being valid.",
      "The two are different, but they are connected: a test with very inconsistent scores can't measure anything accurately.",
      "Correct: if ability stays the same while scores jump around, the scores can't be a good measure of it. A valid test has to be reasonably reliable.",
      "Standardization means giving a test the same way to everyone. Nothing says that conditions differed, and changing scores are a serious problem."
    ]
  },
  {
    id: "q-test-retest-reliability-1",
    status: "draft",
    term: "test-retest-reliability",
    ced: ["2.8.B.2.iii"], groups: ["intelligence"],
    difficulty: 5,
    stem: "Dr. Hidalgo gave four people the same intelligence test twice, four weeks apart. Nothing happened in between that would change their abilities. The average score was 100 both times. Based on the graph, which of the following should she conclude about the test?",
    figure: {
      type: "line",
      title: "Four people's scores on the same test",
      alt: "Line graph of four people's scores on a first and a second test. Person A rises from 85 to 108, and Person B from 95 to 118. Person C falls from 105 to 82, and Person D from 115 to 92.",
      x: { label: "When the test was taken", min: 0, max: 4, step: 4, names: { "0": "First test", "4": "Second test" } },
      y: { label: "Intelligence test score", min: 60, max: 140, step: 20 },
      series: [
        { name: "Person A", points: [[0, 85], [4, 108]] },
        { name: "Person B", points: [[0, 95], [4, 118]] },
        { name: "Person C", points: [[0, 105], [4, 82]] },
        { name: "Person D", points: [[0, 115], [4, 92]] }
      ]
    },
    choices: [
      "Its test-retest reliability looks weak, because each person's score changed a lot.",
      "Its test-retest reliability looks strong, because the average score stayed the same.",
      "Its split-half reliability looks weak, because the first and second scores don't match.",
      "Its split-half reliability looks strong, because the first and second averages match."
    ],
    answer: 0,
    choiceRefs: ["test-retest-reliability", "test-retest-reliability", "split-half-reliability", "split-half-reliability"],
    hint: "Follow one person's line at a time instead of thinking about the group as a whole.",
    explanation: "The same people were tested at two times, so this is a check of test-retest reliability. Person A went from 85 to 108 and Person D from 115 to 92, and changes this large mean inconsistent scores, even though the ups and downs cancel out in the average.",
    feedback: [
      "Correct: everyone's score moved by 23 points in four weeks, so the test didn't give the same people consistent results.",
      "The average hides the changes: two people rose 23 points, and two fell 23. Test-retest reliability is about each person's scores, not the average.",
      "Split-half reliability compares two halves of one sitting. These are two complete tests taken four weeks apart.",
      "Split-half reliability compares two halves of one sitting, not two sittings, and matching averages wouldn't show that people's scores agree."
    ]
  },
  {
    id: "q-split-half-reliability-1",
    status: "draft",
    term: "split-half-reliability",
    ced: ["2.8.B.2.iii"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Dominguez can give her new 60-question reasoning test to a group of volunteers only once. She won't have any other information about them, now or later. Which of the following can she check with the scores from this one session?",
    choices: ["Test-retest reliability", "Predictive validity", "Construct validity", "Split-half reliability"],
    answer: 3,
    choiceRefs: ["test-retest-reliability", "predictive-validity", "construct-validity", "split-half-reliability"],
    hint: "Ask what each kind of check needs besides one set of answers.",
    explanation: "One session gives Dr. Dominguez only the volunteers' answers to 60 questions. She can divide the questions into two sets and see whether people score about the same on both; the other checks need a second session or outside information.",
    feedback: [
      "For this, the same people would have to take the test at two different times, and she can test them only once.",
      "For this, she would have to compare the scores with how the volunteers do later, and she won't have that information.",
      "For this, she would need some other sign of the volunteers' reasoning ability to compare the scores with, and she has none.",
      "Correct: she can compare each person's score on one set of 30 questions with their score on the other 30, all from one session."
    ]
  },
  {
    id: "q-stereotype-threat-1",
    status: "draft",
    term: "stereotype-threat",
    ced: ["2.8.B.3"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Adler thinks that stereotype threat can lower older adults' memory scores. She recruits adults in their 70s who did equally well on an earlier memory test. Half, chosen at random, hear that a new word test compares older and younger people's memories. The rest hear that it is a word game. Which result would best support her idea?",
    choices: [
      "The memory-comparison group recalls fewer words than the word-game group.",
      "The memory-comparison group recalls more words than the word-game group.",
      "Both groups recall fewer words than they did on the earlier memory test.",
      "Both groups recall the same number of words, but only one feels nervous."
    ],
    answer: 0,
    choiceRefs: ["stereotype-threat", null, null, null],
    hint: "Decide which group is more likely to have a negative belief about aging on its mind.",
    explanation: "Hearing about a comparison with younger people can remind older adults of the stereotype that they have poor memories. Since the groups were equally skilled and randomly assigned, a lower score in that group would support Dr. Adler's idea.",
    feedback: [
      "Correct: the groups had equal ability, so a lower score in the group reminded of the stereotype is what stereotype threat would produce.",
      "This is the opposite of what she expects. It would suggest that hearing about the comparison helped people.",
      "A drop in both groups could mean that the new test is harder. It wouldn't show an effect of what one group was told.",
      "Nervousness may be part of stereotype threat, but her idea is that it lowers scores. Equal scores wouldn't support that."
    ]
  },
  {
    id: "q-stereotype-lift-1",
    status: "draft",
    term: "stereotype-lift",
    ced: ["2.8.B.3"], groups: ["intelligence"],
    difficulty: 4,
    stem: "Groups X and Y did equally well on earlier spatial puzzles. Before giving everyone a new set, Dr. Grant reminded half of each group, chosen at random, of a stereotype that Group X does poorly on such puzzles. Based on the graph, which concept best explains how the reminder affected Group Y?",
    figure: {
      type: "bar",
      title: "Average scores on the new puzzles",
      alt: "Bar graph of average scores. With no reminder, Group X scored 70 and Group Y scored 70. With the reminder, Group X scored 62 and Group Y scored 76.",
      x: { label: "What people heard before the puzzles" },
      y: { label: "Average score (percent)", min: 0, max: 100, step: 20 },
      categories: ["No reminder", "Reminder"],
      series: [
        { name: "Group X", values: [70, 62] },
        { name: "Group Y", values: [70, 76] }
      ],
      showValues: true
    },
    choices: ["Stereotype threat", "The Flynn effect", "A growth mindset", "Stereotype lift"],
    answer: 3,
    choiceRefs: ["stereotype-threat", "flynn-effect", "growth-mindset", "stereotype-lift"],
    hint: "Compare Group Y's two bars, and remember which group the stereotype is about.",
    explanation: "With no reminder, both groups averaged 70. The half of Group Y that heard the reminder averaged 76, a boost from knowing that a different group, Group X, is negatively stereotyped.",
    feedback: [
      "This fits Group X, the target of the stereotype: 62 with the reminder and 70 without it. Group Y did better with the reminder.",
      "The Flynn effect is a rise in average scores across generations. These scores were all collected in one study, at one time.",
      "A growth mindset is the belief that ability can be developed. The reminder was about another group, not about improving with practice.",
      "Correct: the stereotype was about Group X, and the half of Group Y that was reminded of it did better (76) than the half that wasn't (70)."
    ]
  },
  {
    id: "q-flynn-effect-1",
    status: "draft",
    term: "flynn-effect",
    ced: ["2.8.C.1"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Dr. Eklund gives 500 randomly chosen adults two intelligence tests, each set so that 100 is the average for the people it is scored against. On a test scored against adults from 1955, the group averages 115. On a test scored against adults today, it averages 100. Which of the following best explains the difference?",
    choices: ["Regression toward the mean", "The Flynn effect", "Low test-retest reliability", "Stereotype lift"],
    answer: 1,
    choiceRefs: ["regression-toward-the-mean", "flynn-effect", "test-retest-reliability", "stereotype-lift"],
    hint: "The adults are the same for both tests, so look at whom they are being compared with.",
    explanation: "The same adults look above average next to people from 1955 but average next to people today. That is the pattern to expect if average scores have risen since 1955, a change linked to better nutrition, health care, and living conditions.",
    feedback: [
      "Regression toward the mean happens when people picked for extreme scores are tested again. These adults were chosen at random.",
      "Correct: average performance rose between generations, so today's typical adults score well above average when compared with adults from 1955.",
      "Test-retest reliability compares scores from the same test given twice. These are two tests with different comparison groups.",
      "Stereotype lift is a boost from knowing that another group is negatively stereotyped. No stereotype comes up here."
    ]
  },
  {
    id: "q-achievement-test-1",
    status: "draft",
    term: "achievement-test",
    ced: ["2.8.D.1"], groups: ["intelligence"],
    difficulty: 1,
    stem: "On the last day of a first-aid course, Ebony takes a test on treating burns, wrapping sprains, and doing CPR, the three topics the class covered. Her teacher wants to see which topics she has mastered. Which type of test is Ebony taking?",
    choices: ["An achievement test", "An aptitude test", "An intelligence test", "A projective test"],
    answer: 0,
    choiceRefs: ["achievement-test", "aptitude-test", "intelligence-test", "projective-test"],
    hint: "Ask whether the teacher is looking back at the course or ahead to something new.",
    explanation: "The questions come straight from the course, and the teacher wants to know what Ebony has mastered. A test of what a person has already learned is an achievement test.",
    feedback: [
      "Correct: the test covers what the course taught, and its purpose is to show how much of it Ebony has learned.",
      "An aptitude test is meant to predict future performance. Her teacher wants to know what she has learned so far.",
      "An intelligence test measures broad abilities, such as reasoning and problem solving. This test covers three topics from one course.",
      "A projective test is a way to study personality by having people respond to unclear pictures. This one is about first aid."
    ]
  },
  {
    id: "q-aptitude-test-1",
    status: "draft",
    term: "aptitude-test",
    ced: ["2.8.D.1"], groups: ["intelligence"],
    difficulty: 4,
    stem: "Dr. Blackwood has written an aptitude test for people who want to join a coding program but have never written any code. Which of the following findings would best show that the test does the job it was designed for?",
    choices: [
      "People who finish the program score higher than they did before they joined.",
      "People who take the test twice before the program get similar scores both times.",
      "People who score high before the program learn to code faster once they join.",
      "People who score high before the program already know many coding terms."
    ],
    answer: 2,
    choiceRefs: ["achievement-test", "test-retest-reliability", "aptitude-test", "achievement-test"],
    hint: "First decide what this type of test is for; then find the evidence that matches.",
    explanation: "An aptitude test is meant to predict how well people will learn or perform later. The best evidence is that people who score high before the program really do learn faster in it.",
    feedback: [
      "This shows that the test picks up what people learned in the program, which is the job of an achievement test.",
      "This shows test-retest reliability. Consistent scores are helpful, but they don't show that the test predicts how people will do.",
      "Correct: an aptitude test is supposed to predict future learning, and these scores did.",
      "This suggests that the test measures what people already know, as an achievement test does. It says nothing about how they will do."
    ]
  },
  {
    id: "q-fixed-mindset-1",
    status: "draft",
    term: "fixed-mindset",
    ced: ["2.8.D.2"], groups: ["intelligence"],
    difficulty: 1,
    stem: "Lars does poorly on his first coding assignment and decides to drop the class. \"Some people are born with a brain for this,\" he tells a friend, \"and I'm not one of them.\" Lars's comment best reflects",
    choices: ["a growth mindset", "a fixed mindset", "stereotype threat", "the sunk-cost fallacy"],
    answer: 1,
    choiceRefs: ["growth-mindset", "fixed-mindset", "stereotype-threat", "sunk-cost-fallacy"],
    hint: "Focus on where he thinks coding ability comes from.",
    explanation: "Lars believes that people are born with or without a brain for coding, so he sees no way to improve. The belief that ability is set from birth is a fixed mindset.",
    feedback: [
      "With a growth mindset, Lars would see coding as a skill he could develop, and the low grade as a reason to try another approach.",
      "Correct: Lars sees coding ability as something people either have from birth or don't, so one low grade seems final to him.",
      "Stereotype threat is worry about confirming a negative stereotype about one's group. Lars is talking about himself, not a group.",
      "The sunk-cost fallacy would keep Lars in the class because of the time he has already spent on it. He is quitting."
    ]
  },
  {
    id: "q-growth-mindset-1",
    status: "draft",
    term: "growth-mindset",
    ced: ["2.8.D.2"], groups: ["intelligence"],
    difficulty: 3,
    stem: "Four students get low grades on the same drawing project. Which student's comment best reflects a growth mindset?",
    choices: [
      "\"I'll do better next time, because I'm usually a lucky person.\"",
      "\"I worked as hard as I could, but I wasn't born an artist.\"",
      "\"I'll draw better once I learn some other ways to practice.\"",
      "\"I've always been a natural, so the next one will be easy.\""
    ],
    answer: 2,
    choiceRefs: [null, "fixed-mindset", "growth-mindset", "fixed-mindset"],
    hint: "Hope and hard work aren't enough; look at what each student believes about ability.",
    explanation: "A growth mindset is the belief that ability can be developed. Only the student who plans to improve by learning new ways to practice says that; the others credit luck or inborn talent.",
    feedback: [
      "This student is hopeful, but the hope rests on luck. A growth mindset is a belief that ability itself can be developed.",
      "This student put in effort but still thinks that artists are born, not made. That belief is a fixed mindset.",
      "Correct: this student believes that drawing ability can be built with practice and better strategies.",
      "This student is confident but treats talent as something people simply have. That is a fixed mindset, even though it sounds positive."
    ]
  },
  {
    id: "q-intelligence-test-1",
    status: "draft",
    term: "intelligence-test",
    ced: ["2.8.B.1", "2.8.B.2"], groups: ["intelligence"],
    difficulty: 2,
    stem: "Jamal, 10, spends an hour with a psychologist solving puzzles, finding number patterns, and repeating lists backward. None of it comes from his classes. His score will show how he compares with other 10-year-olds right now. Which type of test is Jamal most likely taking?",
    choices: ["An achievement test", "An aptitude test", "A personality inventory", "An intelligence test"],
    answer: 3,
    choiceRefs: ["achievement-test", "aptitude-test", "personality-inventory", "intelligence-test"],
    hint: "Notice what kinds of abilities the tasks use and whom he is compared with.",
    explanation: "The tasks call on general mental abilities rather than schoolwork, and the score compares Jamal with other 10-year-olds. That combination points to an intelligence test.",
    feedback: [
      "An achievement test measures what a person has learned, such as the material in a class. None of these tasks comes from Jamal's classes.",
      "An aptitude test is used to predict how well someone will do in the future. This score describes how Jamal compares with others now.",
      "A personality inventory asks about a person's usual feelings and behavior. Jamal is solving problems, not describing himself.",
      "Correct: it measures broad mental abilities, such as reasoning and memory, and compares Jamal with others his age."
    ]
  },

  // memory
  {
    id: "q-encoding-1",
    status: "draft",
    term: "encoding",
    ced: ["2.4.A.1", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Medina thinks that distraction harms memory mainly by disrupting encoding. Two groups, formed at random, will hear the same 20 words, wait an hour, and then write down all the words they can. One group will also press a button whenever a light flashes. When should the light flash to test her idea?",
    choices: [
      "Only while people write down the words",
      "Only during the hour of waiting",
      "Only while the words are being read aloud",
      "During every part of the study"
    ],
    answer: 2,
    choiceRefs: ["retrieval", "storage", "encoding", "confounding-variable"],
    hint: "Match each part of the study to one of the three basic memory processes.",
    explanation: "Encoding happens as the words are first heard. If the light flashes only then, any drop in memory can be traced to that step.",
    feedback: [
      "Writing down the words means bringing them out of memory. A distraction then would test retrieval, not encoding.",
      "During the wait, the words are already in memory and are being held there. A distraction then would test storage, not encoding.",
      "Correct: words get into memory as people listen to them, so a distraction at that point would disrupt encoding and nothing else.",
      "If the light flashed the whole time, she couldn't tell whether it had harmed encoding, storage, or retrieval."
    ]
  },
  {
    id: "q-storage-1",
    status: "draft",
    term: "storage",
    ced: ["2.3.A.4", "2.5.A.1"], groups: ["memory"],
    difficulty: 1,
    stem: "At age 6, Tobias learned his grandmother's phone number. He didn't use it or think about it again until he was 30, when he wrote it down correctly on the first try. Which memory process was at work during the 24 years in between?",
    choices: ["Retrieval", "Encoding", "Automatic processing", "Storage"],
    answer: 3,
    choiceRefs: ["retrieval", "encoding", "automatic-processing", "storage"],
    hint: "Decide which process goes with age 6, which goes with age 30, and which is left.",
    explanation: "He took the number in at 6 and brought it back at 30. In between, his memory simply held it, which is storage.",
    feedback: [
      "Retrieval is bringing information back out of memory. That happened when he wrote the number down at age 30.",
      "Encoding is getting information into memory. That happened when he learned the number at age 6.",
      "Automatic processing is a way of taking in information without effort. Nothing new was being taken in during those years.",
      "Correct: the number stayed in his memory all that time, even though he wasn't learning it or using it."
    ]
  },
  {
    id: "q-retrieval-1",
    status: "draft",
    term: "retrieval",
    ced: ["2.3.A.4", "2.6.A.1"], groups: ["memory"],
    difficulty: 2,
    stem: "On a quiz show, Rosa is asked for the capital of Kenya, a fact she has known for years. Her mind goes blank, and her time runs out. On the drive home, the answer suddenly comes to her. Which memory process failed during the show?",
    choices: ["Memory consolidation", "Encoding", "Retrieval", "Storage"],
    answer: 2,
    choiceRefs: ["memory-consolidation", "encoding", "retrieval", "storage"],
    hint: "Think about what the drive home shows about where the answer was all along.",
    explanation: "The answer came back later with no help, so it had been encoded and was still stored. What failed was getting it out at the right moment.",
    feedback: [
      "Consolidation makes new memories stable. She has known this fact for years, so it was already stable.",
      "If she had never encoded the fact, it couldn't have come to her later without someone telling her.",
      "Correct: the answer was in her memory, as the drive home shows, but she couldn't bring it to mind when she needed it.",
      "If the fact had been lost from storage, it wouldn't have come back on the drive home."
    ]
  },
  {
    id: "q-explicit-memory-1",
    status: "draft",
    term: "explicit-memory",
    ced: ["2.3.A.1.i"], groups: ["memory"],
    difficulty: 2,
    stem: "Which of the following depends most on explicit memory?",
    choices: [
      "Typing a message without looking at the keys",
      "Telling a visitor how the town got its name",
      "Staying balanced on a moving surfboard",
      "Flinching at a buzzer that once came with a shock"
    ],
    answer: 1,
    choiceRefs: ["procedural-memory", "explicit-memory", "procedural-memory", "implicit-memory"],
    hint: "For each choice, ask what the person is relying on.",
    explanation: "The story of a town's name is knowledge that can be recalled on purpose and described. The others are skills or learned reactions that happen without conscious recall.",
    feedback: [
      "Typing is a practiced skill. The fingers find the keys without the person recalling where each one is.",
      "Correct: the story is a fact that a person brings to mind on purpose and can put into words.",
      "Balancing is a skill that people can do but have trouble describing, so it relies on implicit memory.",
      "A learned reaction like this happens without trying to remember anything, so it shows implicit memory."
    ]
  },
  {
    id: "q-episodic-memory-1",
    status: "draft",
    term: "episodic-memory",
    ced: ["2.3.A.1.i", "0.2"], groups: ["memory", "research-methods"],
    difficulty: 2,
    stem: "Dr. Murray is planning interviews with adults over 70. She wants to include one item that will be a good measure of episodic memory. Which of the following should she use?",
    choices: [
      "\"What is the difference between a lake and an ocean?\"",
      "\"Please remind me to call the front desk at noon.\"",
      "\"Please show me how you would tie a bow with this ribbon.\"",
      "\"What happened on your first day at your first job?\""
    ],
    answer: 3,
    choiceRefs: ["semantic-memory", "prospective-memory", "procedural-memory", "episodic-memory"],
    hint: "Decide what kind of thing each item asks people to remember, such as a fact or a skill.",
    explanation: "Episodic memory is for events that a person lived through. Only the question about the first day at a job calls for one of those.",
    feedback: [
      "This asks for general knowledge, which is semantic memory. No personal event has to be remembered.",
      "This tests whether someone remembers to do something later, which is prospective memory.",
      "Tying a bow is a skill, so this would measure procedural memory.",
      "Correct: answering means going back to one event in the person's own past, at a certain time and place."
    ]
  },
  {
    id: "q-semantic-memory-1",
    status: "draft",
    term: "semantic-memory",
    ced: ["2.3.A.1.i"], groups: ["memory"],
    difficulty: 3,
    stem: "Since a brain illness, Sadie can still describe her trip to Egypt in detail, including who went with her and the day they got lost. But she can't say what a pyramid is or which continent Egypt is on, though she once knew both. Which type of memory has been harmed the most?",
    choices: ["Procedural memory", "Episodic memory", "Prospective memory", "Semantic memory"],
    answer: 3,
    choiceRefs: ["procedural-memory", "episodic-memory", "prospective-memory", "semantic-memory"],
    hint: "Compare the kind of thing she can still describe with the kind of thing she can't.",
    explanation: "Sadie still remembers events from her trip but not general facts about the world. Facts like these belong to semantic memory.",
    feedback: [
      "Procedural memory is for skills, such as riding a bike. Nothing in the example is about a skill.",
      "Episodic memory is for events in a person's own life. She still remembers the trip, so it is working.",
      "Prospective memory is remembering to do something planned. She isn't forgetting any plans.",
      "Correct: what a pyramid is and where Egypt is are general facts, and those are what she has lost."
    ]
  },
  {
    id: "q-implicit-memory-1",
    status: "draft",
    term: "implicit-memory",
    ced: ["2.3.A.1.ii"], groups: ["memory"],
    difficulty: 2,
    stem: "Whenever a certain cheerful ringtone plays, Pedro's shoulders tighten, and he has no idea why. His sister points out that his old boss used to call him about emergencies late at night, and the calls always came with that ringtone. Pedro's reaction to the ringtone is best explained by",
    choices: ["implicit memory", "working memory", "explicit memory", "prospective memory"],
    answer: 0,
    choiceRefs: ["implicit-memory", "working-memory", "explicit-memory", "prospective-memory"],
    hint: "Notice that his body seems to remember something that he himself can't explain.",
    explanation: "The late-night calls left Pedro with a learned reaction that shows up without any conscious memory of them. That is implicit memory.",
    feedback: [
      "Correct: his body learned to react to the ringtone, and it still does, even though no memory of the calls comes to mind.",
      "Working memory holds information for a short time while a person uses it. This reaction was learned long ago.",
      "Explicit memory would mean thinking of the calls and being able to describe them. He didn't think of them until his sister did.",
      "Prospective memory is remembering to do something in the future. The ringtone isn't reminding him of a plan."
    ]
  },
  {
    id: "q-procedural-memory-1",
    status: "draft",
    term: "procedural-memory",
    ced: ["2.3.A.1.ii"], groups: ["memory"],
    difficulty: 1,
    stem: "Valeria, a barista, pours a perfect leaf design into the foam of every latte. When a trainee asks how she does it, she has to pour one slowly and watch her own hands before she can answer. Her ability to pour the design relies most on",
    choices: ["iconic memory", "semantic memory", "procedural memory", "episodic memory"],
    answer: 2,
    choiceRefs: ["iconic-memory", "semantic-memory", "procedural-memory", "episodic-memory"],
    hint: "Think about what her hands know that she can't easily explain.",
    explanation: "Pouring the design is a practiced skill that she can do more easily than she can describe. Skills like this rely on procedural memory.",
    feedback: [
      "Iconic memory holds a sight for a fraction of a second. Her ability has lasted much longer than that.",
      "Semantic memory holds facts, which are easy to put into words. She has trouble putting this into words.",
      "Correct: her hands carry out a well-practiced skill that she finds hard to describe.",
      "Episodic memory is for events, such as the first latte she ever sold. Pouring doesn't require thinking back to an event."
    ]
  },
  {
    id: "q-prospective-memory-1",
    status: "draft",
    term: "prospective-memory",
    ced: ["2.3.A.1.iii"], groups: ["memory"],
    difficulty: 2,
    stem: "Four people each had a memory problem that involved a pharmacy. Whose problem was a failure of prospective memory?",
    choices: [
      "Omar drove straight home, though he had meant to stop there.",
      "Rhea couldn't recall how to open one of its safety caps.",
      "Saeed couldn't say what he had bought there the week before.",
      "Nell couldn't think of the word for a person who works there."
    ],
    answer: 0,
    choiceRefs: ["prospective-memory", "procedural-memory", "episodic-memory", "semantic-memory"],
    hint: "Decide what kind of thing each person forgot: a skill, an event, a word, or something else.",
    explanation: "Omar's stop at the pharmacy was a plan for later that day. Remembering to carry out a plan takes prospective memory.",
    feedback: [
      "Correct: he had a plan to stop at the pharmacy, and he forgot to carry it out.",
      "Opening a safety cap is a skill, so this is a problem with procedural memory.",
      "A shopping trip last week is an event in his past, so this is a problem with episodic memory.",
      "Knowing what something is called is general knowledge, so this is a problem with semantic memory."
    ]
  },
  {
    id: "q-long-term-potentiation-1",
    status: "draft",
    term: "long-term-potentiation",
    ced: ["2.3.A.2", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Nkosi studies two matching pathways of neurons in a slice of a rat's brain. She activates Pathway 1 again and again for several hours and leaves Pathway 2 alone. Then she sends one small, equal pulse into each. Which result would show long-term potentiation?",
    choices: [
      "The receiving neurons respond more strongly in Pathway 2 than in Pathway 1.",
      "The receiving neurons in Pathway 1 respond even before the pulse arrives.",
      "The receiving neurons respond equally strongly in the two pathways.",
      "The receiving neurons respond more strongly in Pathway 1 than in Pathway 2."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "long-term-potentiation"],
    hint: "Think about what repeated use does to the connection between two neurons.",
    explanation: "With frequent activation, the connections between neurons get stronger. The same pulse should therefore have a larger effect in the pathway that was used often.",
    feedback: [
      "This would mean that repeated use had weakened Pathway 1. Long-term potentiation is the opposite change.",
      "Stronger connections change how much a neuron responds to a signal. They don't make it respond with no signal at all.",
      "This would mean that repeated use had changed nothing. Long-term potentiation is a change that comes from use.",
      "Correct: Pathway 1 was used often, so its connections became stronger, and the same small pulse now has a bigger effect there."
    ]
  },
  {
    id: "q-working-memory-model-1",
    status: "draft",
    term: "working-memory-model",
    ced: ["2.3.A.3"], groups: ["memory"],
    difficulty: 4,
    stem: "Dr. Olsen's volunteers read a short list of numbers and kept it in mind for 15 seconds. During that time, they did nothing else, said \"the\" over and over, or traced a moving shape with a finger. Which idea does the graph best support?",
    figure: {
      type: "bar",
      title: "Numbers recalled after 15 seconds",
      alt: "Bar graph of the percentage of numbers recalled: 90% with no other task, 48% while saying \"the,\" and 86% while tracing a shape.",
      x: { label: "What volunteers did while they waited" },
      y: { label: "Numbers recalled (%)", min: 0, max: 100, step: 20 },
      categories: ["Nothing else", "Said \"the\"", "Traced a shape"],
      series: [
        { name: "Numbers recalled", values: [90, 48, 86] }
      ],
      showValues: true
    },
    choices: [
      "Information passes through sensory memory before it can be stored.",
      "People remember information better when they think about its meaning.",
      "Short-term memory has separate parts for sounds and for images.",
      "Short-term memory is a single store that any second task fills up."
    ],
    answer: 2,
    choiceRefs: ["multi-store-model", "levels-of-processing-model", "working-memory-model", "short-term-memory"],
    hint: "Compare each of the two extra tasks with doing nothing else, and ask why only one made a big difference.",
    explanation: "Saying a word cut recall from 90% to 48%, but tracing a shape left it at 86%. People usually hold numbers by silently saying them, so talking gets in the way. The working memory model explains this: sounds and words are kept in one part, and images and locations in another.",
    feedback: [
      "This is part of the multi-store model. The study compares tasks done after the numbers were read, not the sensory stage.",
      "This is the main idea of the levels of processing model. No one in this study was asked to think about meaning.",
      "Correct: talking got in the way of the numbers (48%), but tracing a shape hardly did (86%), so the two tasks seem to use different parts.",
      "If this were true, both extra tasks would have hurt recall. Tracing a shape barely changed it (86%, compared with 90%)."
    ]
  },
  {
    id: "q-working-memory-1",
    status: "draft",
    term: "working-memory",
    ced: ["2.3.A.3", "2.5.A.1"], groups: ["memory"],
    difficulty: 2,
    stem: "At a family dinner, Rohan translates for his cousin. He hears a whole sentence in Hindi, moves the verb to a new place in his head, and then says the sentence in English. Rearranging the sentence in his head depends most on",
    choices: ["working memory", "echoic memory", "prospective memory", "iconic memory"],
    answer: 0,
    choiceRefs: ["working-memory", "echoic-memory", "prospective-memory", "iconic-memory"],
    hint: "Ask whether he is only holding on to the sentence or doing something with it too.",
    explanation: "Rohan isn't just holding the sentence; he is changing its order as he holds it. Using information while keeping it in mind is the job of working memory.",
    feedback: [
      "Correct: he has to keep the sentence in mind and change it at the same time.",
      "Echoic memory holds the sound of what was just heard for a few seconds. It doesn't change or rearrange the words.",
      "Prospective memory is remembering to do something planned for later. He is translating right now.",
      "Iconic memory holds a sight for a fraction of a second. Rohan is listening to the sentence."
    ]
  },
  {
    id: "q-central-executive-1",
    status: "draft",
    term: "central-executive",
    ced: ["2.3.A.3"], groups: ["memory"],
    difficulty: 3,
    stem: "Xavier, an emergency dispatcher, keeps repeating a caller's address silently while he pictures the streets around it. As the caller talks, his focus goes from the map in his mind to her words and back again. What is most responsible for these changes in focus?",
    choices: ["Iconic memory", "Phonological loop", "Visuospatial sketchpad", "Central executive"],
    answer: 3,
    choiceRefs: ["iconic-memory", "phonological-loop", "visuospatial-sketchpad", "central-executive"],
    hint: "Two parts are holding the information here. Ask what is in charge of them.",
    explanation: "One part of working memory keeps the address, and another keeps the map. The central executive coordinates the two by moving his attention between them.",
    feedback: [
      "Iconic memory holds something just seen for a fraction of a second. He is picturing the streets, not looking at them.",
      "The phonological loop is what keeps the address going in his head. It works with sounds and doesn't manage his attention.",
      "The visuospatial sketchpad is what holds his picture of the streets. It doesn't manage his attention.",
      "Correct: it decides where attention goes, so it lets him switch between the words and the picture."
    ]
  },
  {
    id: "q-phonological-loop-1",
    status: "draft",
    term: "phonological-loop",
    ced: ["2.3.A.3"], groups: ["memory"],
    difficulty: 5,
    stem: "In Dr. Pacheco's study, volunteers see six letters on a screen, keep them in mind for 15 seconds without speaking, and then write them down. These were some of their mistakes:\nWrote V in place of B: 41 times\nWrote S in place of F: 36 times\nWrote O in place of Q: 5 times\nWrote P in place of R: 4 times\nThe mistakes suggest that volunteers kept the letters in mind mainly by using",
    choices: ["iconic memory", "the visuospatial sketchpad", "echoic memory", "the phonological loop"],
    answer: 3,
    choiceRefs: ["iconic-memory", "visuospatial-sketchpad", "echoic-memory", "phonological-loop"],
    hint: "Decide what the letters in the two most common mistakes have in common.",
    explanation: "The common mistakes swapped letters that sound alike, not ones that look alike. That fits silently rehearsing the letters as sounds, which is what the phonological loop does.",
    feedback: [
      "Iconic memory does start with sights, but it lasts only a fraction of a second. The volunteers waited 15 seconds.",
      "If they had been picturing the letters, look-alikes such as O and Q should have been the common mistakes. Those were rare.",
      "Echoic memory holds sounds that have just been heard, and only for a few seconds. These letters were seen, not heard.",
      "Correct: they mixed up letters that sound alike, such as B and V, so they were probably repeating the letters silently."
    ]
  },
  {
    id: "q-visuospatial-sketchpad-1",
    status: "draft",
    term: "visuospatial-sketchpad",
    ced: ["2.3.A.3"], groups: ["memory"],
    difficulty: 3,
    stem: "Raquel stands beside her open car trunk with her eyes closed. In her mind, she turns each suitcase this way and that until she finds an arrangement that will fit. What is she mainly using to do this?",
    choices: ["Phonological loop", "Procedural memory", "Visuospatial sketchpad", "Iconic memory"],
    answer: 2,
    choiceRefs: ["phonological-loop", "procedural-memory", "visuospatial-sketchpad", "iconic-memory"],
    hint: "Notice what kind of information she is working with, and for how long.",
    explanation: "Raquel is keeping images in mind and changing their positions as she plans. That is the work of the visuospatial sketchpad.",
    feedback: [
      "The phonological loop holds words and sounds. She is working with shapes and positions.",
      "Procedural memory is for practiced skills. She is planning a new arrangement in her mind, not carrying out a skill.",
      "Correct: she is holding images of the suitcases in mind and moving them around.",
      "Iconic memory holds what was just seen, but it fades in a fraction of a second. She couldn't keep turning the suitcases with it."
    ]
  },
  {
    id: "q-multi-store-model-1",
    status: "draft",
    term: "multi-store-model",
    ced: ["2.3.A.4", "2.3.A.5"], groups: ["memory"],
    difficulty: 3,
    stem: "Which statement most accurately compares the multi-store model with the levels of processing model?",
    choices: [
      "Only the levels of processing model includes a small short-term store.",
      "Only the multi-store model says that thinking about meaning helps memory.",
      "Only the multi-store model describes memory as a series of stages.",
      "Only the levels of processing model includes a brief sensory stage."
    ],
    answer: 2,
    choiceRefs: ["short-term-memory", "levels-of-processing-model", "multi-store-model", "sensory-memory"],
    hint: "One model is about where information goes, and the other is about how it is thought about.",
    explanation: "The multi-store model follows information from one kind of memory to the next. The levels of processing model says that memory depends on how deeply something is processed.",
    feedback: [
      "This is backward. Short-term memory is the second stage of the multi-store model.",
      "This is backward. The benefit of thinking about meaning is the main idea of the levels of processing model.",
      "Correct: it says that information goes from sensory to short-term to long-term memory. The other model is about depth, not stages.",
      "This is backward. Sensory memory is the first stage of the multi-store model."
    ]
  },
  {
    id: "q-sensory-memory-1",
    status: "draft",
    term: "sensory-memory",
    ced: ["2.3.A.4", "2.5.A.1"], groups: ["memory"],
    difficulty: 3,
    stem: "Owen's train speeds past a crowded platform. For an instant, he can still picture nearly everything he saw. A few seconds later, all he can describe is a man in a red hat who had caught his eye. Which of the following best explains what happened to the other details?",
    choices: [
      "They faded from sensory memory because he didn't pay attention to them.",
      "They were stored in long-term memory, but he had no cue to find them.",
      "They stayed in short-term memory until he stopped repeating them.",
      "They were changed by information that he received after the train passed."
    ],
    answer: 0,
    choiceRefs: ["sensory-memory", "long-term-memory", "short-term-memory", "misinformation-effect"],
    hint: "Ask how far the details got, and why the hat got further.",
    explanation: "For an instant, Owen had nearly the whole scene, which is typical of sensory memory. It fades almost at once, except for what a person pays attention to.",
    feedback: [
      "Correct: sensory memory takes in nearly everything but only for a moment. Only what he attended to, the red hat, went any further.",
      "Details have to be attended to before they can be stored for long. These were gone within seconds.",
      "He never repeated the details. Short-term memory also holds only about seven items, far fewer than a whole crowded platform.",
      "This would be the misinformation effect. No one told him anything about the platform."
    ]
  },
  {
    id: "q-iconic-memory-1",
    status: "draft",
    term: "iconic-memory",
    ced: ["2.3.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "On a night hike, lightning lights up the whole valley in front of Mina and is gone. For less than half a second, she can still \"see\" every tree and rock. The scene is gone before she can even begin to study it. The lingering scene was held in",
    choices: ["episodic memory", "the visuospatial sketchpad", "echoic memory", "iconic memory"],
    answer: 3,
    choiceRefs: ["episodic-memory", "visuospatial-sketchpad", "echoic-memory", "iconic-memory"],
    hint: "Use two clues: which sense was involved, and how long the scene lasted.",
    explanation: "The scene came through her eyes, was nearly complete, and faded within a fraction of a second, before she did anything with it. That fits iconic memory.",
    feedback: [
      "Episodic memory might help her recall the hike years later. It isn't a scene that lingers for part of a second.",
      "The visuospatial sketchpad would let her keep an image in mind and work with it. This scene vanished before she could.",
      "Echoic memory is brief too, but it holds sounds, such as the thunder. It also lasts a few seconds.",
      "Correct: a complete view that lingers without effort and fades in a fraction of a second is iconic memory."
    ]
  },
  {
    id: "q-echoic-memory-1",
    status: "draft",
    term: "echoic-memory",
    ced: ["2.3.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "Umar is absorbed in a crossword puzzle at the airport and isn't listening to the loudspeaker. A second after an announcement ends, he realizes that it was for his flight. To his surprise, he can still \"hear\" its last few words, including the gate number. What made this possible?",
    choices: ["Echoic memory", "Phonological loop", "Iconic memory", "Prospective memory"],
    answer: 0,
    choiceRefs: ["echoic-memory", "phonological-loop", "iconic-memory", "prospective-memory"],
    hint: "Think about what can hold on to something for a moment without any effort.",
    explanation: "Umar made no effort to keep the words in mind, yet their sound was still there a second later. Echoic memory holds sounds for about three or four seconds.",
    feedback: [
      "Correct: the sound of the announcement lingered for a few seconds, even though he hadn't been listening.",
      "The phonological loop would let him repeat the gate number on purpose. But he wasn't listening, so he hadn't been rehearsing anything.",
      "Iconic memory holds sights, and only for a fraction of a second. He heard the announcement.",
      "Prospective memory would help him remember to go to the gate later. It doesn't explain how he can still hear the words."
    ]
  },
  {
    id: "q-short-term-memory-1",
    status: "draft",
    term: "short-term-memory",
    ced: ["2.3.A.4", "2.5.A.1"], groups: ["memory"],
    difficulty: 4,
    stem: "At a hardware store, Murat reads a seven-digit part number and says it to himself once. On the way to the counter, he runs into a friend, and they talk for two minutes. What will most likely happen when he reaches the counter?",
    choices: [
      "He won't know the number, because sights last only a fraction of a second.",
      "He won't know the number, because he didn't keep repeating it.",
      "He will know the number, because short-term memory can hold seven digits.",
      "He will know the number, because saying it once put it in long-term memory."
    ],
    answer: 1,
    choiceRefs: ["iconic-memory", "short-term-memory", "short-term-memory", "long-term-memory"],
    hint: "Think about both how much he is trying to remember and how long he has to remember it.",
    explanation: "Seven digits fit in short-term memory, but not for two minutes without rehearsal. Talking with his friend kept him from repeating the number.",
    feedback: [
      "That is true of iconic memory. But he read the number and said it to himself, so it had already moved past that stage.",
      "Correct: without rehearsal, short-term memory lasts only about 20 to 30 seconds, and he talked for two minutes.",
      "Seven digits do fit in short-term memory, but without rehearsal they last only about 20 to 30 seconds.",
      "Saying a number once is rarely enough to store it for good. That usually takes much more rehearsal."
    ]
  },
  {
    id: "q-long-term-memory-1",
    status: "draft",
    term: "long-term-memory",
    ced: ["2.3.A.4", "2.5.A.1"], groups: ["memory"],
    difficulty: 2,
    stem: "Which statement most accurately compares short-term memory and long-term memory?",
    choices: [
      "Only short-term memory can hold words and numbers.",
      "Only long-term memory can hold a nearly unlimited amount.",
      "Only short-term memory can keep skills, such as how to swim.",
      "Only long-term memory loses items within about 30 seconds."
    ],
    answer: 1,
    choiceRefs: ["short-term-memory", "long-term-memory", "procedural-memory", "short-term-memory"],
    hint: "Compare the two on how much they hold, how long they last, and what they contain.",
    explanation: "Short-term memory holds only about seven items for less than a minute. Long-term memory can keep adding new information for a lifetime.",
    feedback: [
      "Both can. A phone number may be held for a few seconds, or it may be remembered for life.",
      "Correct: long-term memory has no known limit, while short-term memory holds only about seven items.",
      "Skills are kept in long-term memory, which is why people can still swim after years away from the water.",
      "This is backward. Items that aren't rehearsed leave short-term memory in about 20 to 30 seconds."
    ]
  },
  {
    id: "q-automatic-processing-1",
    status: "draft",
    term: "automatic-processing",
    ced: ["2.3.A.4"], groups: ["memory"],
    difficulty: 2,
    stem: "Which of the following best illustrates automatic processing?",
    choices: [
      "Reading a recipe twice in order to cook without looking at it",
      "Making up a rhyme to learn the names of three new coworkers",
      "Realizing that the same bus has gone by three times that morning",
      "Saying a locker combination over and over on the way to the gym"
    ],
    answer: 2,
    choiceRefs: ["effortful-processing", "mnemonic-device", "automatic-processing", "maintenance-rehearsal"],
    hint: "Compare how much work each person is putting into remembering.",
    explanation: "How often things happen is the kind of information people take in without trying. In the other examples, someone is working to remember.",
    feedback: [
      "Reading something again in order to learn it takes attention and effort.",
      "Making up a rhyme is a memory strategy that takes thought, so this is effortful processing.",
      "Correct: people often keep track of how many times something happens without trying to.",
      "Repeating something on purpose is rehearsal, which is a kind of effortful processing."
    ]
  },
  {
    id: "q-effortful-processing-1",
    status: "draft",
    term: "effortful-processing",
    ced: ["2.3.A.4", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Qureshi showed 40 photos of strangers, one at a time, with their names. Each photo was in one of the screen's four corners. Half of the volunteers, chosen at random, were told to study the names; the rest were told only to watch. Everyone then took a test:\nNames recalled: 62% if told to study, 18% if not\nCorners recalled: 71% if told to study, 70% if not\nWhich conclusion is best supported?",
    choices: [
      "Learning the corners took effortful processing, but learning the names didn't.",
      "Learning the names took effortful processing, but learning the corners didn't.",
      "Learning the names and learning the corners both took effortful processing.",
      "Neither learning the names nor learning the corners took effortful processing."
    ],
    answer: 1,
    choiceRefs: ["automatic-processing", "effortful-processing", "effortful-processing", "automatic-processing"],
    hint: "For each kind of information, ask whether trying to learn it made a difference.",
    explanation: "Being told to study raised recall of names from 18% to 62%, so names took effort. Recall of corners was about the same either way, because people take in locations automatically.",
    feedback: [
      "This is backward. People who weren't trying did just as well on the corners, so those needed no special effort.",
      "Correct: trying to learn made a big difference for names (62% and 18%) but almost none for corners (71% and 70%).",
      "If corners took effort, people told only to watch would have done worse on them. The scores were 71% and 70%.",
      "If names took no effort, both groups would have done about equally well on them. The scores were 62% and 18%."
    ]
  },
  {
    id: "q-levels-of-processing-model-1",
    status: "draft",
    term: "levels-of-processing-model",
    ced: ["2.3.A.5", "0.2"], groups: ["memory", "research-methods"],
    difficulty: 3,
    stem: "Dr. Rao is studying how well people remember the names of 30 dishes from around the world. She wants to test the levels of processing model. Which of the following hypotheses should she test?",
    choices: [
      "People who imagine each dish's taste will recall more names than people who count the letters.",
      "People who hear the names read aloud will recall more of the first and last ones than the middle ones.",
      "People who say each name for ten seconds will recall more names than people who say it for two.",
      "People who see each name for an instant will recall only the names they pay attention to."
    ],
    answer: 0,
    choiceRefs: ["levels-of-processing-model", "serial-position-effect", "maintenance-rehearsal", "multi-store-model"],
    hint: "Look for two groups that think about the same names in different ways.",
    explanation: "The levels of processing model says that thinking about meaning leads to better memory than noticing surface features. Only one hypothesis compares those two ways of thinking.",
    feedback: [
      "Correct: imagining the taste is about what the name means, and counting letters is about how it looks. The model predicts that meaning wins.",
      "This tests the serial position effect, which is about a name's place in the list.",
      "This tests the amount of repetition. The levels of processing model is about the kind of thinking, not the time spent.",
      "This fits the multi-store model, in which attention moves information from sensory memory to short-term memory."
    ]
  },
  {
    id: "q-shallow-processing-1",
    status: "draft",
    term: "shallow-processing",
    ced: ["2.3.A.5"], groups: ["memory"],
    difficulty: 2,
    stem: "Violet checks a 40-page contract for spelling mistakes and finds every one. An hour later, her manager asks what the contract says, and she can hardly remember anything about it. Which of the following best explains why she remembers so little?",
    choices: ["Source amnesia", "Proactive interference", "Deep processing", "Shallow processing"],
    answer: 3,
    choiceRefs: ["source-amnesia", "proactive-interference", "deep-processing", "shallow-processing"],
    hint: "She was paying attention, so ask what she was paying attention to.",
    explanation: "Looking for spelling mistakes kept Violet focused on the letters, not the meaning. Processing only the surface of words leads to weak memory for what they say.",
    feedback: [
      "Source amnesia is remembering something but not where it came from. She doesn't remember the information itself.",
      "This would mean that something she learned earlier was getting in the way. Nothing in the example suggests that.",
      "Deep processing would mean thinking about what the contract says. That would have helped her remember it.",
      "Correct: she paid close attention, but to how the words were spelled and not to what they meant."
    ]
  },
  {
    id: "q-deep-processing-1",
    status: "draft",
    term: "deep-processing",
    ced: ["2.3.A.5"], groups: ["memory"],
    difficulty: 1,
    stem: "To get ready to lead museum tours, Sanjay thinks about what each painting says about the artist's life and how it is like paintings he already knows. A month later, he still remembers nearly all of them. His strong memory is best explained by",
    choices: ["iconic memory", "automatic processing", "shallow processing", "deep processing"],
    answer: 3,
    choiceRefs: ["iconic-memory", "automatic-processing", "shallow-processing", "deep-processing"],
    hint: "Ask what kind of thinking he did about each painting.",
    explanation: "Sanjay connected each painting to its artist and to works he already knew. Thinking about meaning in this way leads to strong, lasting memory.",
    feedback: [
      "Iconic memory holds a sight for only a fraction of a second. He remembers the paintings a month later.",
      "Automatic processing happens without trying. Sanjay worked at thinking about each painting.",
      "Shallow processing would be noticing only the surface, such as the colors or the frames. It leads to weaker memory.",
      "Correct: he thought about what the paintings meant and how they fit with what he knew, which makes memories last."
    ]
  },
  {
    id: "q-structural-encoding-1",
    status: "draft",
    term: "structural-encoding",
    ced: ["2.3.A.5"], groups: ["memory"],
    difficulty: 2,
    stem: "Volunteers will answer one question about the word \"candle.\" Which question would lead them to use structural encoding?",
    choices: [
      "Does it rhyme with \"handle\"?",
      "Does it help when the lights go out?",
      "Does it have two beats when spoken?",
      "Does it have more than five letters?"
    ],
    answer: 3,
    choiceRefs: ["phonemic-encoding", "semantic-encoding", "phonemic-encoding", "structural-encoding"],
    hint: "Ask which question could be answered even by someone who doesn't know the language.",
    explanation: "Structural encoding stops at a word's appearance. Only the question about the number of letters can be answered just by looking at the word.",
    feedback: [
      "Checking for a rhyme means thinking about how the word sounds, which is phonemic encoding.",
      "Answering this means thinking about what a candle is and does, which is semantic encoding.",
      "Counting beats means saying the word to oneself. That is about sound, so it is phonemic encoding.",
      "Correct: counting letters means looking at how the word is written, without thinking about its sound or meaning."
    ]
  },
  {
    id: "q-phonemic-encoding-1",
    status: "draft",
    term: "phonemic-encoding",
    ced: ["2.3.A.5"], groups: ["memory"],
    difficulty: 2,
    stem: "Zeke, a songwriter, goes through a list of 50 words, looking for ones that rhyme with \"river\" or come close. He doesn't stop to think about anything else. Later, he can name some of the words but not many. He encoded the words mainly through",
    choices: ["automatic processing", "phonemic encoding", "structural encoding", "semantic encoding"],
    answer: 1,
    choiceRefs: ["automatic-processing", "phonemic-encoding", "structural-encoding", "semantic-encoding"],
    hint: "Ask which feature of a word matters when someone is looking for a rhyme.",
    explanation: "Whether two words rhyme depends on how they sound. Encoding by sound is deeper than noticing how words look but not as deep as thinking about meaning, so he remembered only some.",
    feedback: [
      "Automatic processing takes no effort. He was checking each word on purpose.",
      "Correct: looking for rhymes means thinking about how each word sounds.",
      "Structural encoding would be noticing how the words look, such as whether they are in capital letters.",
      "Semantic encoding would be thinking about what each word means. He was looking only for rhymes."
    ]
  },
  {
    id: "q-semantic-encoding-1",
    status: "draft",
    term: "semantic-encoding",
    ced: ["2.3.A.5", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Saito shows two randomly formed groups the same 30 words. Group 1 decides whether each thing would fit in a shoebox, taking about eight seconds a word. Group 2 decides whether each word contains an \"e,\" taking about two seconds a word. Group 1 later recalls more words. What is the most serious problem with concluding that semantic encoding improved recall?",
    choices: [
      "Both groups were shown the same 30 words.",
      "Group 2 was using semantic encoding too.",
      "Group 1 wasn't using semantic encoding.",
      "Group 1 also spent more time on each word."
    ],
    answer: 3,
    choiceRefs: [null, "semantic-encoding", "structural-encoding", "confounding-variable"],
    hint: "Check whether the kind of thinking is the only thing that differed between the groups.",
    explanation: "Group 1 did use meaning, and Group 2 used letters. But Group 1 also spent four times as long on each word, so the study can't tell which of the two differences mattered.",
    feedback: [
      "This is a strength. If the words had been different, one list might simply have been easier to remember.",
      "Looking for an \"e\" is structural encoding, because it is only about how the word is written.",
      "It was. To judge whether a thing would fit in a shoebox, a person has to think about what the word means.",
      "Correct: time is a confounding variable. The extra six seconds a word could explain the difference, whatever kind of encoding was used."
    ]
  },
  {
    id: "q-mnemonic-device-1",
    status: "draft",
    term: "mnemonic-device",
    ced: ["2.4.A.2"], groups: ["memory"],
    difficulty: 1,
    stem: "Maribel, a zoo guide, used to mix up her camels. Then she noticed that a capital D on its side has one hump, like a dromedary, and a capital B on its side has two, like a Bactrian camel. Now she always gets them right. What did Maribel use?",
    choices: ["Hierarchies", "Mnemonic device", "Distributed practice", "Maintenance rehearsal"],
    answer: 1,
    choiceRefs: ["hierarchies", "mnemonic-device", "distributed-practice", "maintenance-rehearsal"],
    hint: "Think about what the shapes of the two letters do for her.",
    explanation: "Turning the letters into pictures of camels gives Maribel an easy way to remember which name is which. Tricks like this are mnemonic devices.",
    feedback: [
      "Hierarchies arrange information in levels, from broad to specific. She linked two names to two pictures.",
      "Correct: she made up a memory aid that links each camel's name to a picture that is easy to remember.",
      "Distributed practice is spreading study over several sessions. The example says nothing about when she studied.",
      "Maintenance rehearsal would be repeating the names over and over, without linking them to anything."
    ]
  },
  {
    id: "q-method-of-loci-1",
    status: "draft",
    term: "method-of-loci",
    ced: ["2.4.A.2", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Serrano taught one group the method of loci, using each person's own walk to work, to learn 20 grocery items. They recalled more than a group that got no instructions. A critic says that forming mental images of any kind would have helped just as much. Which new group would best test the critic's claim?",
    choices: [
      "One that takes the walk to work before seeing the items",
      "One that pictures each item by itself, with no location",
      "One that says each item aloud over and over",
      "One that pictures each item in a different room at home"
    ],
    answer: 1,
    choiceRefs: [null, "mnemonic-device", "maintenance-rehearsal", "method-of-loci"],
    hint: "The new group should have one part of the method but not the other.",
    explanation: "The method of loci combines mental images with familiar places. To see whether images alone are enough, she needs a group that uses images without places.",
    feedback: [
      "This group wouldn't be forming images of the items, so it couldn't show whether images alone are enough.",
      "Correct: this group also forms images, so if the first group still does better, the places along the route must matter.",
      "This is maintenance rehearsal. With no images at all, this group couldn't show whether images alone are enough.",
      "Rooms at home are familiar places too, so this is still the method of loci. It wouldn't separate images from places."
    ]
  },
  {
    id: "q-method-of-loci-2",
    status: "draft",
    term: "method-of-loci",
    ced: ["2.4.A.2"], groups: ["memory"],
    difficulty: 2,
    stem: "Dimitri never writes down his shopping list. Before he leaves for the store, he pictures his own apartment as it looks in the drawing, and he comes home with everything he needs. Which strategy is he using?",
    image: { src: "q-method-of-loci-2.svg", alt: "A floor plan of a four-room apartment, seen from above. A line with an arrow runs from the front door through all four rooms. A carton of milk is on the sofa, a slice of bread is on the stove, a carrot is in the bathtub, and three eggs are on the bed." },
    choices: ["Method of loci", "Categories", "Hierarchies", "Chunking"],
    answer: 0,
    choiceRefs: ["method-of-loci", "categories", "hierarchies", "chunking"],
    hint: "Notice where each food is, and what the line does.",
    explanation: "Each food is in a different room of a home that Dimitri knows well, and the line passes them one after another. At the store, he can take the same walk in his mind and see each food along the way.",
    feedback: [
      "Correct: he has placed each item somewhere along a familiar path, so walking it in his mind brings back the list.",
      "Categories would sort the foods by something they share. Here, each food is by itself, and nothing groups them by kind.",
      "Hierarchies go from broad topics down to details. The four rooms are all on one level.",
      "Chunking would join the items into fewer, larger units. Here, the four foods stay separate."
    ]
  },
  {
    id: "q-chunking-1",
    status: "draft",
    term: "chunking",
    ced: ["2.4.A.3"], groups: ["memory"],
    difficulty: 2,
    stem: "The code for Marisol's new alarm is 177620011969. At first, she can't keep all twelve digits in mind. Then she notices three famous years, 1776, 2001, and 1969, and has no more trouble. Which strategy made the code easier to remember?",
    choices: ["Chunking", "Categories", "Hierarchies", "Method of loci"],
    answer: 0,
    choiceRefs: ["chunking", "categories", "hierarchies", "method-of-loci"],
    hint: "Count how many things she had to remember before and after she noticed the years.",
    explanation: "Twelve single digits are more than short-term memory can easily hold. Seen as three familiar years, the same digits become only three things to remember.",
    feedback: [
      "Correct: she turned twelve separate digits into three meaningful units, which are much easier to hold in memory.",
      "Categories sort items by a feature they share. She kept the digits in order and joined them into larger units.",
      "Hierarchies have levels, from broad topics down to details. Her three years are all on one level.",
      "The method of loci links items with places along a familiar route. She didn't picture any places."
    ]
  },
  {
    id: "q-categories-1",
    status: "draft",
    term: "categories",
    ced: ["2.4.A.3"], groups: ["memory"],
    difficulty: 3,
    stem: "Four people are organizing information to make it easier to remember. Which person is using categories?",
    choices: [
      "A cook reads the digits 2-1-2-3-2 as 212 and 32.",
      "A mail carrier sorts 15 errands into calls, repairs, and shopping.",
      "A guide outlines a talk with main points, subpoints, and details.",
      "A dancer learns a long dance as five short routines."
    ],
    answer: 1,
    choiceRefs: ["chunking", "categories", "hierarchies", "chunking"],
    hint: "Two of these people join steps or digits into bigger units, so look closely at the other two.",
    explanation: "Sorting by a shared feature is what makes a set of categories. The other plans join items into bigger units or arrange them in levels.",
    feedback: [
      "This is chunking. The digits are joined into two larger units, not sorted by something they have in common.",
      "Correct: the errands in each group belong together because they are the same kind of task.",
      "This is a hierarchy, because it has levels that go from broad to specific.",
      "This is chunking. The steps are joined in order into larger units, not sorted by kind."
    ]
  },
  {
    id: "q-hierarchies-1",
    status: "draft",
    term: "hierarchies",
    ced: ["2.4.A.3"], groups: ["memory"],
    difficulty: 3,
    stem: "Salma works in a music store. To learn 30 instruments, she has sorted them into three lists: strings, brass, and percussion. Which change would turn her categories into a hierarchy?",
    choices: [
      "Putting the instruments in each list in alphabetical order",
      "Picturing each list in a different room of her apartment",
      "Dividing each list into smaller families of instruments",
      "Making a silly word from the first letters in each list"
    ],
    answer: 2,
    choiceRefs: [null, "method-of-loci", "hierarchies", "mnemonic-device"],
    hint: "Think about what an outline has that three separate lists don't.",
    explanation: "A hierarchy arranges information in levels, from broad to specific. Splitting the lists into smaller families gives her those levels.",
    feedback: [
      "This changes the order within each list but doesn't add any levels.",
      "Linking information to familiar places is the method of loci. It doesn't add any levels.",
      "Correct: this adds a level, so the information runs from broad groups to smaller families to single instruments.",
      "A word made from first letters is an acronym, which is a mnemonic device. It doesn't add any levels."
    ]
  },
  {
    id: "q-hierarchies-2",
    status: "draft",
    term: "hierarchies",
    ced: ["2.4.A.3"], groups: ["memory"],
    difficulty: 2,
    stem: "Four students studied the same four words: cat, cow, dog, and pig. The picture shows what each student wrote down. Which panel shows the work of a student who used a hierarchy?",
    image: { src: "q-hierarchies-2.svg", alt: "Four lettered panels of words. Panel W has one column: cat, cow, dog, pig. Panel X has two boxes side by side, one with cat and dog and the other with cow and pig. Panel Y has \"animals\" at the top, joined by lines to \"pets\" and \"farm\"; pets is joined to cat and dog, and farm to cow and pig. Panel Z has four rows, each reading cow, pig, cat, dog." },
    choices: ["Panel W", "Panel X", "Panel Y", "Panel Z"],
    answer: 2,
    choiceRefs: [null, "categories", "hierarchies", "maintenance-rehearsal"],
    shuffle: false,
    hint: "Compare what panels X and Y do with the same four words.",
    explanation: "Panel Y has levels: animals at the top, two kinds of animals below, and single animals at the bottom. Panel X sorts the words the same way but shows only one level of groups.",
    feedback: [
      "This is a plain list in alphabetical order. It doesn't show how the words are related.",
      "These are categories: the words are sorted into two groups, side by side. No broader group sits above them.",
      "Correct: it goes from a broad idea (animals) to narrower ones (pets and farm) and then to single animals.",
      "Writing the same words over and over is maintenance rehearsal. The words aren't organized in any way."
    ]
  },
  {
    id: "q-spacing-effect-1",
    status: "draft",
    term: "spacing-effect",
    ced: ["2.4.A.4"], groups: ["memory"],
    difficulty: 4,
    stem: "Dr. Tran assigned adults at random to one of two ways of learning 60 signs from American Sign Language. One group practiced for four hours in a single day. The other practiced for one hour a week for four weeks. Each group was tested right after its last practice and again a month later. Which conclusion does the graph best support?",
    figure: {
      type: "bar",
      title: "Signs recalled on two tests",
      alt: "Bar graph of the percentage of signs recalled. Right after the last practice: four hours in one day 86, one hour a week 83. A month later: four hours in one day 37, one hour a week 69.",
      x: { label: "When the test was given" },
      y: { label: "Signs recalled (%)", min: 0, max: 100, step: 20 },
      categories: ["Right after", "A month later"],
      series: [
        { name: "Four hours in one day", values: [86, 37] },
        { name: "One hour a week", values: [83, 69] }
      ],
      showValues: true
    },
    choices: [
      "Massed practice led to better recall a month later than distributed practice did.",
      "Massed practice and distributed practice led to about the same recall a month later.",
      "Distributed practice made little difference at first but a big one later.",
      "Distributed practice helped by about the same amount on both tests."
    ],
    answer: 2,
    choiceRefs: ["massed-practice", "massed-practice", "spacing-effect", "distributed-practice"],
    hint: "First decide which group's schedule was massed and which was distributed.",
    explanation: "Practicing for one hour a week is distributed practice, and practicing for four hours in one day is massed practice. The groups started out about even, but a month later the massed group had dropped to 37% and the distributed group was still at 69%. The benefit of spacing shows up over the long term.",
    feedback: [
      "Practicing for four hours in one day is massed practice. That group recalled more right away (86%), but only 37% a month later, compared with 69%.",
      "Recall was about the same right after practice (86% and 83%), not a month later (37% and 69%).",
      "Correct: one hour a week is distributed practice. Its group was about even at first (83% and 86%) but far ahead a month later (69% and 37%).",
      "Right after practice, distributed practice didn't help (83% and 86%). It helped only on the later test (69% and 37%)."
    ]
  },
  {
    id: "q-memory-consolidation-1",
    status: "draft",
    term: "memory-consolidation",
    ced: ["2.4.A.4", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 5,
    stem: "Dr. Suzuki has a drug that quiets much of a rat's brain for a few hours and then wears off. She trains rats to find a hidden exit. Group 1 gets the drug ten minutes after training, and Group 2 gets it two days after training. A week after training, only Group 1 has forgotten the exit. Which of the following best explains the difference?",
    choices: [
      "Group 1's rats could not retrieve the location because of the drug.",
      "Group 1's memories had more time to fade before the test was given.",
      "Group 1's memories had not yet been consolidated when the drug was given.",
      "Group 1's rats could not encode the exit's location during training."
    ],
    answer: 2,
    choiceRefs: ["retrieval", "forgetting-curve", "memory-consolidation", "encoding"],
    hint: "Ask what was going on with each group's memories at the moment the drug was given.",
    explanation: "The drug, the training, and the time of the test were the same; only the time of the drug differed. New memories take time to become stable, so a drug given minutes after training can disrupt them.",
    feedback: [
      "The drug wore off within hours, and the test came days later. It couldn't have blocked retrieval at that point.",
      "Both groups were tested a week after training, so their memories had the same amount of time to fade.",
      "Correct: ten minutes after training, the memories were still becoming stable. Two days later, Group 2's were stable enough to survive the drug.",
      "The drug came ten minutes after training, so it couldn't have affected how the rats encoded the location."
    ]
  },
  {
    id: "q-massed-practice-1",
    status: "draft",
    term: "massed-practice",
    ced: ["2.4.A.4"], groups: ["memory"],
    difficulty: 1,
    stem: "Wesley starts a job at a restaurant on Monday and has to know all 45 dishes on the menu. He puts it off until Sunday and then studies the menu for six hours straight. Wesley's approach is an example of",
    choices: ["distributed practice", "massed practice", "automatic processing", "the method of loci"],
    answer: 1,
    choiceRefs: ["distributed-practice", "massed-practice", "automatic-processing", "method-of-loci"],
    hint: "Look at how he arranged his study time.",
    explanation: "Wesley put all six hours into one session. Cramming like this can work for the next day, but it leads to weaker memory in the long run.",
    feedback: [
      "Distributed practice would mean studying for a short time on each of several days.",
      "Correct: he did all of his studying in one long session. He may do well on Monday, but he is likely to forget much of it later.",
      "Automatic processing takes no effort. Six hours of studying takes a great deal.",
      "The method of loci links each item with a place along a familiar route. Nothing suggests that he did this."
    ]
  },
  {
    id: "q-distributed-practice-1",
    status: "draft",
    term: "distributed-practice",
    ced: ["2.4.A.4"], groups: ["memory"],
    difficulty: 1,
    stem: "Petra has four weeks to learn a card trick for her son's birthday party. She works on it for ten minutes every morning while her coffee brews. Her friend says that one long afternoon would be enough, but Petra keeps to her plan. Her plan makes use of",
    choices: ["distributed practice", "maintenance rehearsal", "the method of loci", "massed practice"],
    answer: 0,
    choiceRefs: ["distributed-practice", "maintenance-rehearsal", "method-of-loci", "massed-practice"],
    hint: "Compare her schedule with the one that her friend suggests.",
    explanation: "Ten minutes a day for four weeks is practice spread over time. Her friend is suggesting the opposite, one long session.",
    feedback: [
      "Correct: she is splitting her practice into many short sessions over four weeks, which helps skills last.",
      "Maintenance rehearsal is repeating information to hold on to it, such as a phone number. Her plan is about spacing out a skill's practice.",
      "The method of loci links items to places along a familiar route. Her plan is about when she practices.",
      "Massed practice is what her friend suggests: doing it all in one long afternoon."
    ]
  },
  {
    id: "q-serial-position-effect-1",
    status: "draft",
    term: "serial-position-effect",
    ced: ["2.4.A.5"], groups: ["memory"],
    difficulty: 4,
    stem: "At a city pool, a lifeguard reads ten rules aloud to each new group of swimmers, who then list all the rules they remember. The graph shows the results. The pool can change the order of the rules but nothing else. Which change would most help the rules that swimmers forget most often?",
    figure: {
      type: "line",
      title: "Pool rules recalled by swimmers",
      alt: "Line graph of the percentage of swimmers who recalled each of ten rules, in the order they were read: 82, 70, 54, 38, 27, 25, 34, 50, 71, and 86.",
      x: { label: "Rule number, in the order read", min: 1, max: 10, step: 1 },
      y: { label: "Swimmers who recalled it (%)", min: 0, max: 100, step: 20 },
      series: [
        { name: "Swimmers", points: [[1, 82], [2, 70], [3, 54], [4, 38], [5, 27], [6, 25], [7, 34], [8, 50], [9, 71], [10, 86]] }
      ]
    },
    choices: [
      "Moving Rules 9 and 10 to the start of the list",
      "Moving Rules 5 and 6 to the start or the end of the list",
      "Moving Rules 1 and 10 toward the middle of the list",
      "Moving Rules 5 and 6 apart but keeping them near the middle"
    ],
    answer: 1,
    choiceRefs: [null, "serial-position-effect", "serial-position-effect", "serial-position-effect"],
    hint: "Find the lowest points on the graph, and then find where on the list rules are remembered best.",
    explanation: "Recall is high for the first and last rules and lowest for Rules 5 and 6. Placing those two at either end would give them the positions that people remember best.",
    feedback: [
      "Rules 9 and 10 are already recalled well (71% and 86%). Rules 5 and 6 would only move to the 7th and 8th spots, where recall is still low.",
      "Correct: Rules 5 and 6 are recalled least (27% and 25%), and items at either end of a list are recalled best.",
      "Rules 1 and 10 are already recalled best (82% and 86%). Moving them to the middle would make people forget them more.",
      "These are the right rules to help, but items anywhere near the middle are recalled poorly. Rules 4 and 7 are below 40%."
    ]
  },
  {
    id: "q-primacy-effect-1",
    status: "draft",
    term: "primacy-effect",
    ced: ["2.4.A.5"], groups: ["memory"],
    difficulty: 1,
    stem: "At an all-day conference, nine speakers each give a short talk. A week later, Sergei remembers the first two speakers well but little about any of the others, including the last one. Sergei's memory of the speakers best illustrates the",
    choices: ["spacing effect", "recency effect", "primacy effect", "testing effect"],
    answer: 2,
    choiceRefs: ["spacing-effect", "recency-effect", "primacy-effect", "testing-effect"],
    hint: "Notice which speakers he remembers and when in the day they spoke.",
    explanation: "Sergei remembers the start of the series best, not the middle or the end. Better memory for the first items is the primacy effect.",
    feedback: [
      "The spacing effect is about spreading study over time. Sergei heard each speaker only once.",
      "The recency effect would mean remembering the last few speakers best. He remembers little about the last one.",
      "Correct: the speakers who came first are the ones he remembers best.",
      "The testing effect is better memory from practicing retrieval. He hasn't been quizzing himself about the talks."
    ]
  },
  {
    id: "q-recency-effect-1",
    status: "draft",
    term: "recency-effect",
    ced: ["2.4.A.5", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Traore plays the same 12 radio ads, in the same order, for 50 people. Right afterward, they name all the ads they can, and Dr. Traore reports a strong recency effect. A colleague points out that the last three ads are also the funniest. What should Dr. Traore do next?",
    choices: [
      "Play the ads in a different random order for each person.",
      "Replace the last three ads with three even funnier ones.",
      "Wait a full day before asking people to name the ads.",
      "Play the ads in the same order for many more people."
    ],
    answer: 0,
    choiceRefs: ["recency-effect", "confounding-variable", null, null],
    hint: "Find a way to separate how funny an ad is from when it is heard.",
    explanation: "In her study, the last ads and the funniest ads were the same three. Mixing up the order lets any ad come last, so she can see whether position alone makes a difference.",
    feedback: [
      "Correct: if the last ads are still named most often, whichever they are, then their position matters and not just their humor.",
      "The last ads would still be the funniest, so humor would remain a confounding variable.",
      "Waiting would probably weaken the recency effect, but it wouldn't show whether humor explains her first result.",
      "With the same order, the funniest ads would still come last. More people wouldn't separate the two explanations."
    ]
  },
  {
    id: "q-maintenance-rehearsal-1",
    status: "draft",
    term: "maintenance-rehearsal",
    ced: ["2.5.A.2"], groups: ["memory"],
    difficulty: 2,
    stem: "Backstage at a theater, Yuki is told the new code for the costume closet. The closet is two floors up, so she mutters \"4-8-1-5\" under her breath all the way there. Ten minutes after she opens it, she has no idea what the code was. Which strategy did she use?",
    choices: ["Elaborative rehearsal", "Chunking", "Maintenance rehearsal", "Method of loci"],
    answer: 2,
    choiceRefs: ["elaborative-rehearsal", "chunking", "maintenance-rehearsal", "method-of-loci"],
    hint: "Ask whether she did anything to give the digits meaning.",
    explanation: "Yuki said the digits over and over without connecting them to anything. That kept them in mind on the way upstairs but not for long afterward.",
    feedback: [
      "Elaborative rehearsal would mean linking the code to something meaningful, such as a birthday. That would have helped it last.",
      "Chunking would mean joining the digits into larger units, such as 48 and 15. She said them one at a time.",
      "Correct: she repeated the digits just to hold on to them, so they were gone soon after she stopped.",
      "The method of loci would mean picturing each digit at a spot along a familiar route. She only repeated the digits."
    ]
  },
  {
    id: "q-elaborative-rehearsal-1",
    status: "draft",
    term: "elaborative-rehearsal",
    ced: ["2.5.A.2", "0.5"], groups: ["memory", "statistics"],
    difficulty: 4,
    stem: "Dr. Navarro surveys 300 nursing students about how they study. Those who more often connect new facts to patients they have met tend to score higher on the final exam. Which conclusion is best supported?",
    choices: [
      "Maintenance rehearsal caused these students to earn higher scores.",
      "Elaborative rehearsal caused these students to earn higher scores.",
      "Maintenance rehearsal is linked with higher scores, but it may not cause them.",
      "Elaborative rehearsal is linked with higher scores, but it may not cause them."
    ],
    answer: 3,
    choiceRefs: ["maintenance-rehearsal", "elaborative-rehearsal", "maintenance-rehearsal", "elaborative-rehearsal"],
    hint: "Decide which kind of rehearsal the students were using, and then what a survey can show.",
    explanation: "Connecting facts to patients gives them meaning, which is elaborative rehearsal. Dr. Navarro only measured what students already did, so she can't conclude that it caused their scores.",
    feedback: [
      "Connecting facts to patients isn't plain repetition, and a survey can't show what caused the scores.",
      "The strategy is named correctly, but a survey can't show cause. Students with more experience might do both things.",
      "The caution about cause is right. But maintenance rehearsal is plain repetition, not connecting facts to patients.",
      "Correct: linking facts to patients adds meaning. But this is a correlation, so something else, such as experience, could explain the scores."
    ]
  },
  {
    id: "q-memory-retention-1",
    status: "draft",
    term: "memory-retention",
    ced: ["2.5.A.2", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Ulrich randomly assigns office workers to learn first aid from either a video or a live class. She wants to know which way of teaching leads to better memory retention. What should she measure?",
    choices: [
      "How quickly each group learns to do every step correctly",
      "How many steps each group can recall three months after the training",
      "How many steps each group can recall as soon as the training ends",
      "How sure each group feels that it will remember the steps"
    ],
    answer: 1,
    choiceRefs: [null, "memory-retention", "encoding", "metacognition"],
    hint: "Think about what has to happen between the training and the test.",
    explanation: "Retention is about what is left after time has passed. Only a delayed test can show which group kept more of what it learned.",
    feedback: [
      "This measures the speed of learning. People who learn quickly may still forget quickly.",
      "Correct: retention is how much stays in memory as time passes, so she has to test the workers after a delay.",
      "This shows how much the workers took in, not how much they keep. Much of it could be gone within weeks.",
      "This measures people's judgments about their own memory, which can be wrong. It doesn't show what they remember."
    ]
  },
  {
    id: "q-autobiographical-memory-1",
    status: "draft",
    term: "autobiographical-memory",
    ced: ["2.5.A.3", "0.2"], groups: ["memory", "research-methods"],
    difficulty: 4,
    stem: "Dr. Wexler spends two years testing and interviewing one woman, Ramona. Given almost any date since she was 12, Ramona can say where she was, what she did, and who was with her. She is only average at learning word lists and history facts. Which choice correctly names Dr. Wexler's method and the kind of memory in which Ramona stands out?",
    choices: [
      "Naturalistic observation; autobiographical memory",
      "Naturalistic observation; semantic memory",
      "Case study; semantic memory",
      "Case study; autobiographical memory"
    ],
    answer: 3,
    choiceRefs: ["naturalistic-observation", "semantic-memory", "semantic-memory", "autobiographical-memory"],
    hint: "Compare what Ramona remembers unusually well with what she is only average at.",
    explanation: "Studying one person closely for two years is a case study. What sets Ramona apart is her memory of her own days, not her memory for words or facts.",
    feedback: [
      "The kind of memory is right. But naturalistic observation is watching people without stepping in, and Dr. Wexler tests and interviews Ramona.",
      "Dr. Wexler tests and interviews one person, which is a case study, and Ramona is only average at general facts.",
      "The method is right, but semantic memory is for general facts. Ramona is only average at learning those.",
      "Correct: Dr. Wexler studies one person in depth, and Ramona's gift is for remembering her own life."
    ]
  },
  {
    id: "q-retrograde-amnesia-1",
    status: "draft",
    term: "retrograde-amnesia",
    ced: ["2.5.A.4"], groups: ["memory"],
    difficulty: 2,
    stem: "On May 3, Pablo hits his head in a fall from a horse. He remembers everything since he woke up in the hospital, including the name of each visitor. But he has no memory of April, when he moved to a new city and started a new job. What is Pablo most likely experiencing?",
    choices: ["Infantile amnesia", "Source amnesia", "Retrograde amnesia", "Anterograde amnesia"],
    answer: 2,
    choiceRefs: ["infantile-amnesia", "source-amnesia", "retrograde-amnesia", "anterograde-amnesia"],
    hint: "Put the fall on a timeline, and mark which side of it the missing memories are on.",
    explanation: "April came before the May 3 fall, and that is the part Pablo has lost. His memory for everything since the fall is fine.",
    feedback: [
      "Infantile amnesia is the normal lack of memories from about the first three years of life. He lost memories from last month.",
      "Source amnesia is remembering something but not where it came from. He has lost the memories themselves.",
      "Correct: the memories he has lost were formed before the fall, and he can still form new ones.",
      "Anterograde amnesia would keep him from forming new memories. He remembers every visitor since the fall."
    ]
  },
  {
    id: "q-anterograde-amnesia-1",
    status: "draft",
    term: "anterograde-amnesia",
    ced: ["2.5.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "Last spring, an illness damaged Vera's brain, and she has had severe anterograde amnesia ever since. Which of the following would she most likely find hardest today?",
    choices: [
      "Telling a nurse what she had for lunch two hours ago",
      "Repeating a short sentence right after hearing it",
      "Playing a piano piece that she learned as a teenager",
      "Describing the house where she lived as a child"
    ],
    answer: 0,
    choiceRefs: ["anterograde-amnesia", "short-term-memory", "procedural-memory", "retrograde-amnesia"],
    hint: "Sort the tasks by when the information was learned and how long it has to be held.",
    explanation: "Anterograde amnesia keeps people from forming new lasting memories. Today's lunch is the only item that would need one.",
    feedback: [
      "Correct: lunch happened after the illness, so she would have needed to form a new lasting memory of it.",
      "This takes only short-term memory, which usually still works. The trouble is in making memories that last.",
      "This is a skill she learned long before the illness, and old skills are usually kept.",
      "She formed these memories long before the illness. Losing them would be retrograde amnesia."
    ]
  },
  {
    id: "q-alzheimers-disease-1",
    status: "draft",
    term: "alzheimers-disease",
    ced: ["2.5.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "After a concussion, Manuel lost his memory of one week, and the gap never grew. When his grandfather is diagnosed with Alzheimer's disease, Manuel expects his grandfather's memory loss to be much the same. Which of the following best explains why it won't be?",
    choices: [
      "Alzheimer's disease affects only memories from before it began.",
      "Alzheimer's disease gets worse over time and affects more than memory.",
      "Alzheimer's disease is a normal part of aging, not an illness.",
      "Alzheimer's disease blocks new memories, but it doesn't get worse."
    ],
    answer: 1,
    choiceRefs: ["retrograde-amnesia", "alzheimers-disease", null, "anterograde-amnesia"],
    hint: "Compare what happens to each person's memory as the years go by.",
    explanation: "A concussion is a single injury, and Manuel's gap stayed the same. Alzheimer's disease gradually damages the brain, so the losses grow and spread to other abilities.",
    feedback: [
      "Losing only earlier memories would be retrograde amnesia. In Alzheimer's disease, recent events are often forgotten first.",
      "Correct: Manuel's loss happened once and stopped. Alzheimer's disease is progressive, and it affects other mental abilities as well.",
      "Alzheimer's disease is a brain disease. Most older adults never develop it.",
      "Alzheimer's disease does make it hard to form new memories. But it is progressive, so it gets worse over the years."
    ]
  },
  {
    id: "q-infantile-amnesia-1",
    status: "draft",
    term: "infantile-amnesia",
    ced: ["2.5.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "Dr. Romano asks 200 healthy adults to describe their earliest memory. She checks family photos and records to see how old each person was at the time:\nBefore age 2: 2 adults\nAge 2: 13 adults\nAge 3: 72 adults\nAge 4: 68 adults\nAge 5 or older: 45 adults\nWhich conclusion do these results best support?",
    choices: [
      "Because of repression, adults rarely recall events from before age 3.",
      "Because of infantile amnesia, adults rarely recall events from before age 3.",
      "Because children under 3 can't learn, adults rarely recall events from before age 3.",
      "Because of retrograde amnesia, adults rarely recall events from before age 3."
    ],
    answer: 1,
    choiceRefs: ["repression", "infantile-amnesia", null, "retrograde-amnesia"],
    hint: "Remember that everyone in the study is healthy, and ask what is normal for adults.",
    explanation: "Only 15 of 200 healthy adults (2 + 13) reported a memory from before age 3. Having almost no memories from those years is normal and is known as infantile amnesia.",
    feedback: [
      "Repression is a proposed way of keeping upsetting memories out of awareness. This pattern covers early events in general, not only upsetting ones.",
      "Correct: only 15 of the 200 adults had a memory from before age 3, which is normal for healthy adults.",
      "Children under 3 learn a great deal, including how to walk and talk. What adults lack is memory of the events.",
      "Retrograde amnesia comes from a brain injury or illness. These adults are healthy."
    ]
  },
  {
    id: "q-recall-1",
    status: "draft",
    term: "recall",
    ced: ["2.6.A.1"], groups: ["memory"],
    difficulty: 1,
    stem: "Which of the following tasks depends on recall rather than recognition?",
    choices: [
      "Spotting an old neighbor in a photo of a large crowd",
      "Choosing the correct spelling of a word from a list of four",
      "Writing down the names of everyone who came to a party",
      "Finding a lost umbrella in a box full of umbrellas"
    ],
    answer: 2,
    choiceRefs: ["recognition", "recognition", "recall", "recognition"],
    hint: "Think about which kind of test question each task is most like.",
    explanation: "In three of the tasks, the answer is in front of the person and has to be picked out. Only the list of names has to be brought up from memory.",
    feedback: [
      "The neighbor's face is in the photo, so the person only has to know it when it appears.",
      "The answer is on the list, so the person only has to pick it out.",
      "Correct: the names have to come from memory, with nothing to choose from.",
      "The umbrella is right there to be seen, so the person only has to know it when it turns up."
    ]
  },
  {
    id: "q-recognition-1",
    status: "draft",
    term: "recognition",
    ced: ["2.6.A.1", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Vance teaches the meanings of 40 road signs to two groups, chosen at random. Group 1 uses an app and then picks each meaning from four choices. Group 2 uses a booklet and then writes each meaning on a blank line. Group 1 scores higher, so she concludes that the app teaches better. What is the main problem with her conclusion?",
    choices: [
      "Only Group 1's test relied on recognition, so the two groups' scores can't be compared fairly.",
      "Both tests relied on recall, so they can't show what people would recognize.",
      "Both tests relied on recognition, so they can't show what people could recall.",
      "Only Group 2's test relied on recognition, so the two groups' scores can't be compared fairly."
    ],
    answer: 0,
    choiceRefs: ["recognition", "recall", "recognition", "recall"],
    hint: "Compare what each group had to do on its test, not just how it studied.",
    explanation: "The two groups differed in how they learned and in how they were tested. Because picking from choices is usually easier than writing answers from memory, the tests alone could explain the scores.",
    feedback: [
      "Correct: Group 1 saw the right meaning among the choices, and those cues made its test easier. The test, not the app, could explain the higher scores.",
      "Only Group 2 had to come up with answers. Group 1 picked from choices, which is recognition.",
      "Only Group 1 had choices to pick from. Group 2 had to come up with each meaning, which is recall.",
      "This is backward. Writing an answer on a blank line is recall. Picking from choices is recognition."
    ]
  },
  {
    id: "q-retrieval-cue-1",
    status: "draft",
    term: "retrieval-cue",
    ced: ["2.6.A.1"], groups: ["memory"],
    difficulty: 1,
    stem: "Sven can't think of the name of a café he loved on a trip ten years ago. His wife says, \"It was the one with the parrot,\" and the name comes back to him at once. For Sven, the mention of the parrot served as",
    choices: ["maintenance rehearsal", "a retrieval cue", "sensory memory", "proactive interference"],
    answer: 1,
    choiceRefs: ["maintenance-rehearsal", "retrieval-cue", "sensory-memory", "proactive-interference"],
    hint: "Ask what the mention of the parrot did for a memory that he already had.",
    explanation: "The name was stored in Sven's memory, but he couldn't reach it. A detail connected with the café was enough to bring it back.",
    feedback: [
      "Maintenance rehearsal is repeating something to hold on to it. He wasn't repeating the name.",
      "Correct: the parrot was linked with the café in his memory, so hearing about it helped him reach the name.",
      "Sensory memory holds sights and sounds for a moment. The name of the café had been in his memory for ten years.",
      "Interference makes something harder to remember. The mention of the parrot made the name easier to remember."
    ]
  },
  {
    id: "q-context-dependent-memory-1",
    status: "draft",
    term: "context-dependent-memory",
    ced: ["2.6.A.2"], groups: ["memory"],
    difficulty: 4,
    stem: "In Dr. Yilmaz's study, actors learned a speech either on a stage or in a small office. An hour later, they were tested either on the stage or in the office. Both the place of learning and the place of testing were chosen at random. Which of the following best explains the pattern in the graph?",
    figure: {
      type: "bar",
      title: "Lines recalled an hour later",
      alt: "Bar graph of the percentage of lines recalled. Learned on the stage: tested on the stage 82, tested in the office 61. Learned in the office: tested on the stage 59, tested in the office 80.",
      x: { label: "Where actors learned the speech" },
      y: { label: "Lines recalled (%)", min: 0, max: 100, step: 20 },
      categories: ["Stage", "Office"],
      series: [
        { name: "Tested on the stage", values: [82, 59] },
        { name: "Tested in the office", values: [61, 80] }
      ],
      showValues: true
    },
    choices: ["State-dependent memory", "Mood-congruent memory", "Context-dependent memory", "The testing effect"],
    answer: 2,
    choiceRefs: ["state-dependent-memory", "mood-congruent-memory", "context-dependent-memory", "testing-effect"],
    hint: "Compare the two tall bars with the two short ones, and ask what each pair has in common.",
    explanation: "Neither place was better in general. Actors recalled about 80% of their lines when they were tested where they had learned them and only about 60% in the other place. Better recall in the place of learning is context-dependent memory.",
    feedback: [
      "State-dependent memory is about being in the same physical state, such as tired or well rested. Here, only the places were changed.",
      "Mood-congruent memory is recalling more easily when your mood matches the mood you were in when the memory formed. Nothing here shows that the actors' moods differed.",
      "Correct: recall was about 80% when the places matched (82% and 80%) and about 60% when they didn't (61% and 59%).",
      "The testing effect is better memory after practicing retrieval. Every actor was tested once, so it can't explain the differences between groups."
    ]
  },
  {
    id: "q-mood-congruent-memory-1",
    status: "draft",
    term: "mood-congruent-memory",
    ced: ["2.6.A.2", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Winslow randomly assigns adults to watch either a sad movie scene or a cheerful one. Then each person writes about three events from their school years. Which result would best show mood-congruent memory?",
    choices: [
      "Both groups write mostly about their last year of school.",
      "Both groups write more if they sit in one of their own old classrooms.",
      "Those who saw the sad scene write longer descriptions.",
      "Those who saw the sad scene write about sadder events."
    ],
    answer: 3,
    choiceRefs: [null, "context-dependent-memory", null, "mood-congruent-memory"],
    hint: "Think about what the movie scenes change, and what that should do to the memories that come up.",
    explanation: "The scenes differ in the mood they create. Mood-congruent memory predicts that people will more easily recall events from times when they felt the same way.",
    feedback: [
      "This would be about when the events happened, not about how the person feels now.",
      "Remembering more in the place where the memories were formed is context-dependent memory. It has to do with the setting, not mood.",
      "The length of a description doesn't show whether the memory matches the person's mood.",
      "Correct: the scene put them in a sad mood, and memories of sad times came to mind more easily."
    ]
  },
  {
    id: "q-state-dependent-memory-1",
    status: "draft",
    term: "state-dependent-memory",
    ced: ["2.6.A.2"], groups: ["memory"],
    difficulty: 3,
    stem: "Maya learns the names of 30 stars while pedaling hard on the exercise bike in her living room. That evening, she sits on the same bike in the same room. She recalls more of the names while pedaling hard than while resting. Which of the following best explains the difference?",
    choices: ["State-dependent memory", "Procedural memory", "Context-dependent memory", "Mood-congruent memory"],
    answer: 0,
    choiceRefs: ["state-dependent-memory", "procedural-memory", "context-dependent-memory", "mood-congruent-memory"],
    hint: "Find the one thing that changed between the time she recalled more and the time she recalled less.",
    explanation: "The room and the bike stayed the same, and only the condition of her body changed. Recalling more in the same physical state as during learning is state-dependent memory.",
    feedback: [
      "Correct: her body was working hard when she learned the names, and being in that condition again helped her recall them.",
      "Procedural memory is for skills, such as how to pedal. She is recalling the names of stars.",
      "Context-dependent memory is about the place. She was on the same bike in the same room both times, so the place can't explain it.",
      "Mood-congruent memory is about feelings, such as recalling sad times more easily when sad. What changed here was how hard her body was working."
    ]
  },
  {
    id: "q-testing-effect-1",
    status: "draft",
    term: "testing-effect",
    ced: ["2.6.A.3"], groups: ["memory"],
    difficulty: 2,
    stem: "Before a bird-watching trip, Nora and a friend each spend one hour learning the same 25 bird calls. Her friend plays the recordings over and over. Nora plays them once and then keeps trying to name each call before checking the answer. On the trip a week later, Nora can name many more. Which of the following best explains her advantage?",
    choices: ["Spacing effect", "Recency effect", "Automatic processing", "Testing effect"],
    answer: 3,
    choiceRefs: ["spacing-effect", "recency-effect", "automatic-processing", "testing-effect"],
    hint: "They spent the same time on the same calls, so ask what Nora did that her friend didn't.",
    explanation: "Each time Nora tried to name a call, she was practicing retrieval. Her friend only heard the recordings again.",
    feedback: [
      "The spacing effect comes from spreading study over time. Both of them studied for a single hour.",
      "The recency effect is better memory for the last items in a list. It doesn't explain why one person did better on all the calls.",
      "Automatic processing takes no effort. Nora was working hard to name each call.",
      "Correct: Nora practiced pulling the names out of memory, which helps more in the long run than listening again."
    ]
  },
  {
    id: "q-metacognition-1",
    status: "draft",
    term: "metacognition",
    ced: ["2.6.A.3", "0.5"], groups: ["memory", "statistics"],
    difficulty: 5,
    stem: "Dr. Shapiro had two groups of pilots study a new checklist, predict their own quiz scores, and then take the quiz:\nGroup 1: average score 88, correlation between predicted and actual scores +0.10\nGroup 2: average score 76, correlation between predicted and actual scores +0.80\nWhich group showed better metacognition, and why?",
    choices: [
      "Group 2, because pilots who expected higher scores tended to earn them",
      "Group 1, because its correlation is closer to zero",
      "Group 1, because its pilots remembered more of the checklist",
      "Neither, because a correlation can't show what caused the scores"
    ],
    answer: 0,
    choiceRefs: ["metacognition", "correlation-coefficient", "memory-retention", "correlation-does-not-equal-causation"],
    hint: "Decide which of the two numbers is about knowing how well one has learned something.",
    explanation: "Metacognition includes judging how well one knows something. In Group 2, predictions and scores rose together closely (+0.80), while in Group 1 they were almost unrelated (+0.10), even though its scores were higher.",
    feedback: [
      "Correct: a correlation of +0.80 is strong, so in Group 2, the pilots who knew the checklist better could usually tell that they did.",
      "A correlation near zero means that the predictions say almost nothing about the scores. It doesn't mean that there were few mistakes.",
      "Group 1 did learn more, but metacognition is about judging one's own learning. Its predictions had little to do with its scores (+0.10).",
      "It's true that a correlation can't show cause. But the question is only whether predictions and scores went together."
    ]
  },
  {
    id: "q-forgetting-curve-1",
    status: "draft",
    term: "forgetting-curve",
    ced: ["2.7.A.1"], groups: ["memory"],
    difficulty: 4,
    stem: "Dr. Zaman trained 300 new employees until each of them knew 50 product codes. She then tested a different group of them on each of the days shown on the graph. No one reviewed the codes after training. About what percentage of the codes would employees most likely recall on day 60?",
    figure: {
      type: "line",
      title: "Product codes recalled after training",
      alt: "Line graph of the percentage of codes recalled over 30 days. It drops from 100 on day 0 to 56 on day 1, 45 on day 2, and 34 on day 7. It then falls slowly to 29 on day 14 and 26 on day 30.",
      x: { label: "Days since training", min: 0, max: 30, step: 5 },
      y: { label: "Codes recalled (%)", min: 0, max: 100, step: 20 },
      series: [
        { name: "Employees", points: [[0, 100], [1, 56], [2, 45], [7, 34], [14, 29], [30, 26]] }
      ]
    },
    choices: ["About 0%", "About 10%", "About 24%", "About 45%"],
    answer: 2,
    choiceRefs: [null, null, "forgetting-curve", null],
    shuffle: false,
    hint: "Compare how fast the line falls in the first few days with how fast it falls at the end.",
    explanation: "Most of the forgetting happened in the first few days, and then the curve leveled off. From day 14 to day 30, it fell only from 29% to 26%, so little more should be lost by day 60.",
    feedback: [
      "This assumes that forgetting goes on until nothing is left. The curve has nearly leveled off, falling only 3 points from day 14 to day 30.",
      "This would be a drop of about 16 points after day 30. By then, employees were losing only a few points over two weeks.",
      "Correct: recall fell only 3 points from day 14 (29%) to day 30 (26%), so it should fall only slightly more by day 60.",
      "Recall was already down to 26% on day 30. With no review or practice, it wouldn't climb back up."
    ]
  },
  {
    id: "q-encoding-failure-1",
    status: "draft",
    term: "encoding-failure",
    ced: ["2.7.A.2"], groups: ["memory"],
    difficulty: 2,
    stem: "Every day for a year, Naveen has walked past a large mural while texting. When a friend asks what the mural shows, he can't say. She shows him photos of four murals, including that one, and none of them looks familiar. His inability to remember the mural is best explained by",
    choices: ["encoding failure", "the tip-of-the-tongue phenomenon", "source amnesia", "retroactive interference"],
    answer: 0,
    choiceRefs: ["encoding-failure", "tip-of-the-tongue-phenomenon", "source-amnesia", "retroactive-interference"],
    hint: "Think about what he was doing each time he walked by, and what the photos show.",
    explanation: "Naveen's attention was on his phone, so the mural was never encoded. If the memory were there but hard to reach, a photo of the mural should have looked familiar.",
    feedback: [
      "Correct: he never paid attention to the mural, so it never got into his long-term memory. Even seeing a photo of it doesn't help.",
      "That would mean feeling sure that he knows it but being unable to say it for the moment. Nothing about the mural feels familiar.",
      "Source amnesia is remembering something but not where it came from. He has no memory of the mural at all.",
      "This would mean that he once knew the mural and that newer learning got in the way. He never learned it in the first place."
    ]
  },
  {
    id: "q-proactive-interference-1",
    status: "draft",
    term: "proactive-interference",
    ced: ["2.7.A.2"], groups: ["memory"],
    difficulty: 3,
    stem: "For eight years, Zuri sang the same harmony part in her choir's holiday song. This fall, the director gave her a new part, and she learned it well. But at the concert, the old part keeps coming to mind, and she can't remember parts of the new one. Which of the following best explains her trouble?",
    choices: ["Retroactive interference", "Proactive interference", "Encoding failure", "State-dependent memory"],
    answer: 1,
    choiceRefs: ["retroactive-interference", "proactive-interference", "encoding-failure", "state-dependent-memory"],
    hint: "Decide which part she learned first and which one she is having trouble remembering.",
    explanation: "The old part was learned years before the new one, and the new one is what she can't recall. When earlier learning makes something learned later harder to recall, it is proactive interference.",
    feedback: [
      "This would be the reverse: learning the new part would make her forget the old one. She remembers the old one easily.",
      "Correct: what she learned first, the old part, is getting in the way of what she learned later.",
      "Encoding failure would mean that the new part never got into memory. She had learned it well.",
      "This is recalling more in the same physical state as during learning. Nothing suggests that her physical state had changed."
    ]
  },
  {
    id: "q-retroactive-interference-1",
    status: "draft",
    term: "retroactive-interference",
    ced: ["2.7.A.2", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 5,
    stem: "Dr. Ziegler is using two short dances, A and B, to study retroactive interference. Her first group learns dance A, then learns dance B, and is then tested. Which dance should be on the test, and what should a comparison group do?",
    choices: [
      "Test dance B; the comparison group learns A and then rests.",
      "Test dance B; the comparison group rests and then learns B.",
      "Test dance A; the comparison group learns A and then rests.",
      "Test dance A; the comparison group learns B and then A."
    ],
    answer: 2,
    choiceRefs: [null, "proactive-interference", "retroactive-interference", "proactive-interference"],
    hint: "First decide which dance retroactive interference would harm, and then remove only the cause of the harm.",
    explanation: "Retroactive interference means that newer learning (B) hurts memory for older learning (A). So she should test A and compare the first group with people who learned A but not B.",
    feedback: [
      "This comparison group would never have learned dance B, so testing them on it would show nothing about interference.",
      "This would test proactive interference: whether learning A first makes it harder to remember B.",
      "Correct: if the first group does worse on A, then learning B afterward must have interfered with it.",
      "Dance A is the right one to test, but learning B first could also interfere. She needs a group with no other dance."
    ]
  },
  {
    id: "q-tip-of-the-tongue-phenomenon-1",
    status: "draft",
    term: "tip-of-the-tongue-phenomenon",
    ced: ["2.7.A.2"], groups: ["memory"],
    difficulty: 1,
    stem: "At dinner, Priya tries to name the star of a movie she loves. She is sure that she knows it. She can even say that it is short and starts with K, but the name won't come. An hour later, she suddenly blurts it out. Priya's experience is best described as",
    choices: ["the recency effect", "the tip-of-the-tongue phenomenon", "source amnesia", "encoding failure"],
    answer: 1,
    choiceRefs: ["recency-effect", "tip-of-the-tongue-phenomenon", "source-amnesia", "encoding-failure"],
    hint: "Notice that she could say something about the name even before she remembered it.",
    explanation: "Priya knew the first letter, and the name came to her later, so it was in memory all along. She just couldn't retrieve it at the moment she wanted it.",
    feedback: [
      "The recency effect is better memory for the last items in a list. She wasn't trying to remember a list.",
      "Correct: she felt sure of the name and knew parts of it, but for a while she couldn't bring it to mind.",
      "Source amnesia is forgetting where something was learned. Her trouble was with the name itself.",
      "Encoding failure would mean that the name had never gotten into memory. She came up with it an hour later."
    ]
  },
  {
    id: "q-repression-1",
    status: "draft",
    term: "repression",
    ced: ["2.7.A.3", "4.4.A.2"], groups: ["memory", "personality-psychodynamic"],
    difficulty: 3,
    stem: "At age 10, Preston forgot his lines in a school play, and the audience laughed. At 25, he has no memory of being in the play, though he remembers the rest of that year well. How would a psychodynamic theorist most likely explain this?",
    choices: ["Repression", "Denial", "Retroactive interference", "Infantile amnesia"],
    answer: 0,
    choiceRefs: ["repression", "denial", "retroactive-interference", "infantile-amnesia"],
    hint: "Ask what makes this event different from the rest of the year, and how this kind of theorist would see that.",
    explanation: "The missing memory is an embarrassing one, and the rest of that year is clear. Psychodynamic theorists would say that he repressed it, although many researchers question the evidence for repression.",
    feedback: [
      "Correct: a psychodynamic theorist would say that his mind pushed the upsetting memory out of awareness to protect him from distress.",
      "Denial is refusing to accept a painful reality, such as insisting that the play went well. He doesn't remember it at all.",
      "This would mean that later learning got in the way. It isn't a psychodynamic idea, and it wouldn't explain why only this event is missing.",
      "Infantile amnesia covers events from about the first three years of life. He was 10 at the time."
    ]
  },
  {
    id: "q-misinformation-effect-1",
    status: "draft",
    term: "misinformation-effect",
    ced: ["2.7.A.4", "0.3"], groups: ["memory", "experimental-design"],
    difficulty: 3,
    stem: "Everyone in Dr. Montoya's study will watch the same video of a small kitchen fire and describe it a week later. To test the misinformation effect, what should half of the volunteers, chosen at random, also do?",
    choices: [
      "Read a report with only correct details after they watch the video",
      "Picture a fire in their own kitchen several times during the week",
      "Describe the video once right away and then again a week later",
      "Read a report with a wrong detail after they watch the video"
    ],
    answer: 3,
    choiceRefs: [null, "imagination-inflation", "testing-effect", "misinformation-effect"],
    hint: "Think about what has to happen between seeing an event and describing it.",
    explanation: "The misinformation effect happens when misleading information received after an event changes the memory of it. Only one plan gives volunteers something misleading after the video.",
    feedback: [
      "Correct details might improve memory, but they can't show the effect of misleading information.",
      "This could test imagination inflation, which is growing surer that an event happened after imagining it.",
      "This could test the testing effect, because recalling the video early is practice at retrieval.",
      "Correct: if this group later describes the wrong detail, then misleading information changed how they remember the fire."
    ]
  },
  {
    id: "q-source-amnesia-1",
    status: "draft",
    term: "source-amnesia",
    ced: ["2.7.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "Ximena always adds coffee to her chocolate cake, and she tells everyone that her grandmother taught her to do it. But years ago, she wrote \"from a TV show\" next to that step in her own recipe book. Her grandmother never baked. Which of the following best explains her mistake?",
    choices: ["Source amnesia", "Misinformation effect", "Imagination inflation", "Encoding failure"],
    answer: 0,
    choiceRefs: ["source-amnesia", "misinformation-effect", "imagination-inflation", "encoding-failure"],
    hint: "Separate what she remembers correctly from what she has wrong.",
    explanation: "The baking tip is right, but its origin is wrong: it came from a TV show, not her grandmother. Remembering information while mixing up where it came from is source amnesia.",
    feedback: [
      "Correct: she remembers the tip itself accurately, but she is wrong about where she learned it.",
      "This would mean that misleading information had changed her memory. No one told her anything false about the cake.",
      "Imagination inflation comes from picturing an event again and again. Nothing suggests that she had been picturing baking lessons.",
      "Encoding failure would mean that the information never got into memory. She remembers the tip and even wrote down its origin."
    ]
  },
  {
    id: "q-constructive-memory-1",
    status: "draft",
    term: "constructive-memory",
    ced: ["2.7.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "Pia says that her memory of her sister's wedding must be exact, because she has told the story many times and can still picture it clearly. Which response best fits the idea of constructive memory?",
    choices: [
      "A clear memory is exact unless someone has given her false information.",
      "Details can change with each telling, so even a clear memory can be wrong.",
      "Repeating a story only keeps it in short-term memory, so it soon fades.",
      "Each telling plays back the same recording, so the story should be exact."
    ],
    answer: 1,
    choiceRefs: ["misinformation-effect", "constructive-memory", "maintenance-rehearsal", null],
    hint: "Think about whether remembering is more like replaying a video or retelling a story.",
    explanation: "People rebuild a memory each time they recall it, filling gaps with what they expect. Pia's memory can feel clear and still include details that have changed.",
    feedback: [
      "Misleading information is one way a memory can change, but details can also shift without it, to fit what a person expects.",
      "Correct: each time she recalls the wedding, she rebuilds it, and gaps may be filled in with things that seem to fit.",
      "She still remembers the wedding, so it is in long-term memory. The question is whether the details are right.",
      "Memory doesn't work like a recording. People rebuild a memory when they recall it, and details can change."
    ]
  },
  {
    id: "q-imagination-inflation-1",
    status: "draft",
    term: "imagination-inflation",
    ced: ["2.7.A.4"], groups: ["memory"],
    difficulty: 3,
    stem: "For a book about his childhood, Reggie wonders whether he ever rode an elephant at the county fair. No one in his family says anything about it. Every night for a month, he pictures the ride in detail. By the end, he is certain that it happened, but the fair never had elephants. Which of the following best explains his certainty?",
    choices: ["Imagination inflation", "Mood-congruent memory", "Misinformation effect", "Repression"],
    answer: 0,
    choiceRefs: ["imagination-inflation", "mood-congruent-memory", "misinformation-effect", "repression"],
    hint: "Ask what he did for a month that could have changed how sure he felt.",
    explanation: "Reggie began unsure, no one suggested an answer, and the ride never happened. The only thing that changed was how often he had pictured it.",
    feedback: [
      "Correct: picturing the ride night after night made it feel more and more like something that had really happened.",
      "This is recalling something more easily because your mood matches the mood you were in back then. The example says nothing about how he felt.",
      "This would mean that misleading information had changed his memory of a real event. No one told him anything, and there was no ride.",
      "Repression is a proposed way of keeping upsetting memories out of awareness. He gained a memory; he didn't lose one."
    ]
  },
  {
    id: "q-memory-1",
    status: "draft",
    term: "memory",
    ced: ["2.3.A", "0.2"], groups: ["memory", "research-methods"],
    difficulty: 3,
    stem: "Dr. Norwood wants to know whether jumping spiders have memory. Which of these findings would be the best evidence that they do?",
    choices: [
      "Spiders turn toward a moving insect as soon as it comes into view.",
      "Spiders move faster in a warm room than they do in a cool one.",
      "Spiders that found food behind a blue door go to a blue door first the next day.",
      "Spiders raised alone in a lab can leap onto prey on their very first try."
    ],
    answer: 2,
    choiceRefs: ["perception", null, "memory", "nature"],
    hint: "Ask which behavior depends on something that happened to the spider earlier.",
    explanation: "Memory means taking in information, keeping it over time, and using it later. Only the spiders at the blue door are using something from the day before.",
    feedback: [
      "This shows that spiders can sense and react to what is happening now. They don't need anything from the past.",
      "This is a reaction to the temperature right now. It doesn't show that they kept any information.",
      "Correct: they took in information, kept it overnight, and used it the next day, which is what memory does.",
      "A skill that works on the first try is probably inborn. It doesn't show that anything was learned and kept."
    ]
  },
  {
    id: "q-amnesia-1",
    status: "draft",
    term: "amnesia",
    ced: ["2.5.A.4"], groups: ["memory"],
    difficulty: 2,
    stem: "Which statement most accurately compares amnesia with ordinary forgetting?",
    choices: [
      "Only amnesia can make a person forget something from years ago.",
      "Only ordinary forgetting can affect events from the past few days.",
      "Only ordinary forgetting can affect events from before an injury.",
      "Only amnesia usually results from a brain injury, an illness, or trauma."
    ],
    answer: 3,
    choiceRefs: [null, "anterograde-amnesia", "retrograde-amnesia", "amnesia"],
    hint: "Think about what usually has to happen before a doctor would say that a patient has amnesia.",
    explanation: "Everyone forgets some old and some recent events. Amnesia is a larger loss of memories, or of the ability to form them, and it usually has a cause such as a head injury.",
    feedback: [
      "Both can. Most people forget many things from years ago without having amnesia.",
      "Amnesia can affect them too. A person who can't form new memories will lose the past few days.",
      "Amnesia can affect them too. Losing memories from before an injury is retrograde amnesia.",
      "Correct: ordinary forgetting happens to everyone, for reasons such as interference or the passing of time."
    ]
  },

  // ===== Learning =====
  // classical-conditioning
  {
    id: "q-behaviorist-1",
    status: "draft",
    term: "behaviorist",
    ced: ["3.7.A.1"], groups: ["classical-conditioning"],
    difficulty: 2,
    stem: "Dr. Aguirre, a strict behaviorist, is editing a student's report. One sentence reads, \"The rats pressed the lever because they remembered the food and hoped for more.\" Which revision would she most likely prefer?",
    choices: [
      "The rats pressed the lever because they expected that food would follow.",
      "The rats pressed the lever because of urges that they weren't aware of.",
      "The rats pressed the lever more often after presses were followed by food.",
      "The rats pressed the lever after they pictured where the food was kept."
    ],
    answer: 2,
    choiceRefs: ["cognitive-perspective", "psychodynamic-perspective", "behaviorist", "cognitive-map"],
    hint: "Ask which parts of each sentence someone watching the rats could actually see.",
    explanation: "Strict behaviorists describe what can be observed and leave out mental processes. \"Remembered\" and \"hoped\" describe the rats' minds, so Dr. Aguirre would want only the lever presses and what followed them.",
    feedback: [
      "An expectation is a mental process. A psychologist with a cognitive approach might like this version, but a strict behaviorist leaves such processes out.",
      "Unconscious urges belong to the psychodynamic perspective. They can't be observed, so a strict behaviorist wouldn't use them.",
      "Correct: this version sticks to what anyone could observe, the presses and the food, and leaves out what the rats might be thinking.",
      "A mental picture can't be seen from outside. Someone who studies cognitive maps might write this, but a strict behaviorist wouldn't."
    ]
  },
  {
    id: "q-classical-conditioning-1",
    status: "draft",
    term: "classical-conditioning",
    ced: ["3.7.A.2"], groups: ["classical-conditioning"],
    difficulty: 1,
    stem: "Which of the following best illustrates classical conditioning?",
    choices: [
      "Hearing an ice cream truck's song makes a girl's mouth water.",
      "Getting laughs for a joke leads a boy to tell it more often.",
      "Getting a speeding ticket leads a driver to slow down.",
      "Watching her aunt knit leads a girl to hold the needles the same way."
    ],
    answer: 0,
    choiceRefs: ["classical-conditioning", "positive-reinforcement", "positive-punishment", "modeling"],
    hint: "For each example, ask whether the reaction is something the person chooses to do.",
    explanation: "A song has no natural power to make a mouth water. It gained that power by being paired with ice cream. The other examples depend on consequences or on copying someone.",
    feedback: [
      "Correct: the song has come before ice cream so often that it now sets off an automatic response by itself.",
      "This is operant conditioning: telling the joke became more frequent because of the laughs that followed it.",
      "This is operant conditioning: speeding became less frequent because of the ticket that followed it.",
      "This is modeling: she copies what she saw another person do. No signal has come to set off an automatic response."
    ]
  },
  {
    id: "q-association-1",
    status: "draft",
    term: "association",
    ced: ["3.7.A.2"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "In Dr. Bassett's study, a blue square on a screen is always followed by a sudden loud noise. A yellow circle never is. By the end, volunteers flinch at the blue square before the noise comes. Which added finding would best show that they learned an association between the square and the noise, rather than just becoming jumpy?",
    choices: [
      "They flinch just as much at the yellow circle.",
      "They flinch whenever they hear the loud noise.",
      "They flinch less at the noise by the end of the study.",
      "They don't flinch at the yellow circle."
    ],
    answer: 3,
    choiceRefs: [null, "unconditioned-response", "habituation", "association"],
    hint: "Think about what a person who was simply on edge would do when any shape appeared.",
    explanation: "Only the square was followed by the noise. If volunteers flinch at the square but not at the circle, their reaction must come from the link between the square and the noise, not from being jumpy in general.",
    feedback: [
      "Flinching at both shapes would suggest that they were jumpy in general, since only the square was ever linked with the noise.",
      "People flinch at a sudden loud noise without any learning, so this says nothing about a link with the square.",
      "A weaker reaction to a repeated noise is habituation. It doesn't show that the square became linked with the noise.",
      "Correct: if they were just jumpy, any shape would make them flinch. Flinching only at the square shows that they linked it with the noise."
    ]
  },
  {
    id: "q-acquisition-1",
    status: "draft",
    term: "acquisition",
    ced: ["3.7.A.2"], groups: ["classical-conditioning"],
    difficulty: 4,
    stem: "Dr. Chowdhury played a tone just before each of 60 gentle puffs of air to volunteers' eyes. The graph shows how often they blinked at the tone before the puff arrived. During which part of the study was acquisition happening fastest?",
    figure: {
      type: "line",
      title: "Blinking at the tone during the study",
      alt: "Line graph of blinking at the tone. It rises from 3% to 10% over the first 10 pairings, then to 48% at 20, 68% at 30, 77% at 40, and 80% at 50 and 60.",
      x: { label: "Pairings of tone and air so far", min: 0, max: 60, step: 10 },
      y: { label: "Blinked at the tone (%)", min: 0, max: 100, step: 20 },
      series: [
        { name: "Volunteers", points: [[0, 3], [10, 10], [20, 48], [30, 68], [40, 77], [50, 80], [60, 80]] }
      ]
    },
    choices: ["Pairings 1 to 10", "Pairings 11 to 20", "Pairings 31 to 40", "Pairings 51 to 60"],
    answer: 1,
    choiceRefs: [null, null, null, null],
    shuffle: false,
    hint: "Look for where the response is changing the most, not where it is the highest.",
    explanation: "During acquisition, the response to the tone grows stronger with each pairing. The line climbs most steeply between 10 and 20 pairings, from 10% to 48%, so that is when learning was fastest.",
    feedback: [
      "Acquisition had begun, but blinking rose only from 3% to 10%. The gain over the next ten pairings was much larger.",
      "Correct: blinking at the tone rose from 10% to 48% here, the largest gain on the graph, so the association was growing fastest.",
      "Blinking rose from 68% to 77% here, a much smaller gain than earlier in the study.",
      "Blinking was at its highest here, 80%, but it had stopped rising. A flat line means that little new learning was taking place."
    ]
  },
  {
    id: "q-associative-learning-1",
    status: "draft",
    term: "associative-learning",
    ced: ["3.7.A.2"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Tyrell's cat drools when it hears a can being opened, because that sound has always come just before its dinner. His dog rings a small bell by the door, because ringing it gets someone to let the dog out. Which type of learning have both pets shown?",
    choices: ["Associative learning", "Classical conditioning", "Operant conditioning", "Habituation"],
    answer: 0,
    choiceRefs: ["associative-learning", "classical-conditioning", "operant-conditioning", "habituation"],
    hint: "Name what each pet learned, and then ask which choice covers both.",
    explanation: "The cat learned that one stimulus (the can) signals another (dinner). The dog learned that a behavior (ringing the bell) leads to a consequence (going out). Both learned that two events go together.",
    feedback: [
      "Correct: the cat linked two stimuli, and the dog linked a behavior with its consequence. Associative learning includes both kinds of link.",
      "This fits only the cat, which drools at a sound that signals food. The dog's bell ringing is a behavior learned from its consequence.",
      "This fits only the dog, whose bell ringing pays off. The cat's drooling is an automatic response to a signal, not a behavior that earns something.",
      "Habituation is a weaker and weaker response to something repeated. Both pets learned to respond, not to stop responding."
    ]
  },
  {
    id: "q-unconditioned-stimulus-1",
    status: "draft",
    term: "unconditioned-stimulus",
    ced: ["3.7.A.2.i"], groups: ["classical-conditioning"],
    difficulty: 2,
    stem: "At the frozen food warehouse where Hamza works, a buzzer always sounds just before a rush of icy air makes him shiver. After a few weeks, he starts to shiver as soon as he hears the buzzer. What is the unconditioned stimulus?",
    choices: ["The buzzer", "Shivering in the icy air", "The icy air", "Shivering at the buzzer"],
    answer: 2,
    choiceRefs: ["conditioned-stimulus", "unconditioned-response", "unconditioned-stimulus", "conditioned-response"],
    hint: "Ask what would have made Hamza shiver on his very first day.",
    explanation: "Icy air makes anyone shiver, with no learning needed. The buzzer made Hamza shiver only after it had been paired with the air.",
    feedback: [
      "The buzzer is the conditioned stimulus. It made Hamza shiver only after it had come before the cold air many times.",
      "Shivering in the cold is the unconditioned response. It is a reaction, not the thing that causes the reaction.",
      "Correct: cold air makes people shiver without any learning.",
      "Shivering at the buzzer is the conditioned response, the reaction that Hamza learned."
    ]
  },
  {
    id: "q-unconditioned-response-1",
    status: "draft",
    term: "unconditioned-response",
    ced: ["3.7.A.2.i"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Dr. Ghosh has paired a tone with a puff of air to a volunteer's eye 50 times. On the next trial, she records these events:\n0.0 seconds: the tone plays\n0.3 seconds: the volunteer blinks\n0.5 seconds: a puff of air hits the eye\n0.6 seconds: the volunteer blinks again\nWhich event is the unconditioned response?",
    choices: ["The tone at 0.0 seconds", "The blink at 0.3 seconds", "The puff of air at 0.5 seconds", "The blink at 0.6 seconds"],
    answer: 3,
    choiceRefs: ["conditioned-stimulus", "conditioned-response", "unconditioned-stimulus", "unconditioned-response"],
    shuffle: false,
    hint: "Work out what set off each blink.",
    explanation: "The two blinks look alike, but they have different causes. The one at 0.3 seconds is a learned reaction to the tone. The one at 0.6 seconds is the natural reaction to the puff of air at 0.5 seconds.",
    feedback: [
      "The tone is the conditioned stimulus. It comes to cause a blink only because it has been paired with the air.",
      "This blink comes before the air does, so the tone set it off. That makes it the conditioned response, which had to be learned.",
      "The puff is the unconditioned stimulus. It causes a natural reaction, but it isn't the reaction.",
      "Correct: this blink comes right after the puff of air, which makes people blink without any learning."
    ]
  },
  {
    id: "q-conditioned-response-1",
    status: "draft",
    term: "conditioned-response",
    ced: ["3.7.A.2.i"], groups: ["classical-conditioning"],
    difficulty: 2,
    stem: "Pilar hums the same tune just before each time she feeds her newborn. The baby has always started to suck when the bottle touches his lips. After two weeks, he makes sucking motions as soon as Pilar hums, before the bottle comes near. The sucking motions that the humming sets off are",
    choices: ["an unconditioned response", "a conditioned response", "a conditioned stimulus", "an unconditioned stimulus"],
    answer: 1,
    choiceRefs: ["unconditioned-response", "conditioned-response", "conditioned-stimulus", "unconditioned-stimulus"],
    hint: "Ask whether a newborn would react this way to humming on his first day.",
    explanation: "Humming doesn't naturally make a baby suck. It gained that power by coming just before the bottle, so sucking at the humming is a learned reaction to a learned signal.",
    feedback: [
      "Sucking when the bottle touches his lips is unlearned. Sucking at the sound of humming happens only because of what he has learned.",
      "Correct: the baby sucks at the sound of humming only because humming has come before the bottle so many times.",
      "The humming is the conditioned stimulus. The sucking motions are the baby's reaction to it.",
      "The bottle touching his lips is the unconditioned stimulus. The sucking motions are a reaction, not a trigger."
    ]
  },
  {
    id: "q-conditioned-stimulus-1",
    status: "draft",
    term: "conditioned-stimulus",
    ced: ["3.7.A.2.i"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Lemon juice on the tongue makes people's mouths water. Dr. Ito wants to use the juice to classically condition her volunteers so that their mouths water at something new. Which of the following would work best as the conditioned stimulus?",
    choices: [
      "A drop of vinegar that makes their mouths water right away",
      "The saliva that they make when they taste the lemon juice",
      "A soft tone that has no effect on their saliva at first",
      "A small prize that they get whenever their mouths water"
    ],
    answer: 2,
    choiceRefs: ["unconditioned-stimulus", "unconditioned-response", "conditioned-stimulus", "positive-reinforcement"],
    hint: "Think about what this stimulus should do to volunteers before the training starts.",
    explanation: "A conditioned stimulus has to start out neutral and gain its power by being paired with something that already works. The tone does nothing to saliva at first, so Dr. Ito can tell whether the pairings with lemon juice changed that.",
    feedback: [
      "Vinegar causes the response without any learning, so it would be another unconditioned stimulus, like the lemon juice.",
      "Saliva made in response to lemon juice is the unconditioned response. It is what she measures, not a signal to pair with the juice.",
      "Correct: the tone starts out neutral, so if mouths water at it after it is paired with lemon juice, the pairing must be the reason.",
      "A prize that follows a response is a consequence, as in operant conditioning. A conditioned stimulus has to come before the response."
    ]
  },
  {
    id: "q-extinction-1",
    status: "draft",
    term: "extinction",
    ced: ["3.7.A.2.iii"], groups: ["classical-conditioning"],
    difficulty: 2,
    stem: "Whenever the printer near Viktor's desk beeped, its heavy drawer banged shut a second later and made him jump. Soon he was jumping at the beep. Now the drawer has been fixed and closes silently, but the printer still beeps dozens of times a day. What will most likely happen?",
    choices: [
      "He will stop jumping the first time that no bang follows.",
      "He will jump less and less at the beep until he stops.",
      "He will jump at the beep for as long as he works there.",
      "He will begin to jump at phones and other quiet sounds."
    ],
    answer: 1,
    choiceRefs: [null, "extinction", null, "stimulus-generalization"],
    hint: "Think about what the beep used to signal and whether it still does.",
    explanation: "Viktor jumps at the beep because it signaled a bang. Now the beep comes dozens of times a day with no bang, so his learned reaction should gradually weaken and disappear.",
    feedback: [
      "A learned reaction usually fades over many trials. One beep without a bang isn't likely to end it.",
      "Correct: the beep now comes again and again without the bang, so the learned reaction fades over time.",
      "A conditioned response lasts only if the pairing continues at least some of the time. The bang never follows the beep anymore.",
      "Reacting to similar sounds would be stimulus generalization. Nothing here would make his reaction spread now that the bangs have ended."
    ]
  },
  {
    id: "q-spontaneous-recovery-1",
    status: "draft",
    term: "spontaneous-recovery",
    ced: ["3.7.A.2.iii"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "In Part P of a study, Dr. Sakamoto played a tone before each puff of air to volunteers' eyes. In Parts Q and R, she played the tone with no puffs. Two weeks passed between Sessions 8 and 9. Based on the graph, which concept best explains the result in Session 9?",
    figure: {
      type: "line",
      title: "Blinking at the tone in each session",
      alt: "Line graph of blinking at the tone. In Part P it rises from 20% to 88%. In Part Q it falls from 70% to 4%. In Part R it starts at 42% in Session 9 and falls to 3% by Session 11.",
      x: { label: "Session", min: 0, max: 12, step: 1 },
      y: { label: "Blinked at the tone (%)", min: 0, max: 100, step: 20 },
      series: [
        { name: "Volunteers", points: [[1, 20], [2, 55], [3, 80], [4, 88], [5, 70], [6, 38], [7, 15], [8, 4], [9, 42], [10, 17], [11, 3]] }
      ],
      regions: [{ from: 0.5, to: 4.5, text: "Part P" }, { from: 4.5, to: 8.5, text: "Part Q" }, { from: 8.5, to: 11.5, text: "Part R" }]
    },
    choices: ["Acquisition", "Extinction", "Spontaneous recovery", "Stimulus generalization"],
    answer: 2,
    choiceRefs: ["acquisition", "extinction", "spontaneous-recovery", "stimulus-generalization"],
    hint: "Compare Session 9 with Session 8, and ask what happened in between.",
    explanation: "By Session 8, volunteers had almost stopped blinking at the tone (4%). After two weeks off, the same tone made them blink again 42% of the time, even though it had not been paired with air again.",
    feedback: [
      "Acquisition is the rise in Part P, when the tone was paired with air. No puffs came in Part R, so nothing new was being learned.",
      "Extinction is the drop from 70% to 4% in Part Q. In Session 9, blinking went up, to 42%.",
      "Correct: blinking had dropped to 4% by Session 8, but after two weeks of rest, with no new puffs, it came back to 42%.",
      "Generalization is responding to a stimulus that is similar to the original. The same tone was used in all three parts."
    ]
  },
  {
    id: "q-stimulus-discrimination-1",
    status: "draft",
    term: "stimulus-discrimination",
    ced: ["3.7.A.2.iv"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Freya's thermometer gives a high beep when she turns it on, just before she takes her cat's temperature. After many checks, the cat tenses up whenever it hears that beep. It doesn't tense up at the slightly lower beep of her microwave, which nothing unpleasant has ever followed. The cat's reactions to the two beeps best illustrate",
    choices: ["stimulus generalization", "stimulus discrimination", "reinforcement discrimination", "higher-order conditioning"],
    answer: 1,
    choiceRefs: ["stimulus-generalization", "stimulus-discrimination", "reinforcement-discrimination", "higher-order-conditioning"],
    hint: "Compare how the cat reacts to the two similar sounds.",
    explanation: "The two beeps are similar, but only the thermometer's has come with something unpleasant. The cat has learned to react to that beep and not to the microwave's.",
    feedback: [
      "Generalization would be tensing up at the microwave too, because its beep sounds similar. The cat does the opposite.",
      "Correct: the cat reacts to the beep that has signaled something unpleasant and not to a similar one that hasn't.",
      "That is learning where a behavior pays off. The cat's tension is an automatic response to a signal, not a behavior that earns something.",
      "That would take a new signal paired with the thermometer's beep. The microwave has never been paired with it."
    ]
  },
  {
    id: "q-stimulus-generalization-1",
    status: "draft",
    term: "stimulus-generalization",
    ced: ["3.7.A.2.iv"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Omar has been stung by wasps twice, and now his heart races whenever one flies near him. His heart also races near hoverflies, harmless insects with the same yellow and black stripes. It stays calm near moths and beetles. Which concept best explains his reaction to hoverflies?",
    choices: ["Stimulus discrimination", "Higher-order conditioning", "Spontaneous recovery", "Stimulus generalization"],
    answer: 3,
    choiceRefs: ["stimulus-discrimination", "higher-order-conditioning", "spontaneous-recovery", "stimulus-generalization"],
    hint: "Ask what hoverflies have in common with the insects that stung him.",
    explanation: "Hoverflies have never hurt Omar, but their stripes make them look like wasps. A learned response often spreads to things that resemble the original stimulus.",
    feedback: [
      "This fits his calm reaction to moths and beetles, which he tells apart from wasps. He isn't telling hoverflies apart from wasps.",
      "This would require hoverflies to have been paired with wasps. Omar reacts because the two look alike.",
      "This is the return of a learned response that had faded. Omar's fear has never gone away.",
      "Correct: hoverflies look like wasps, so his learned fear of wasps spreads to them."
    ]
  },
  {
    id: "q-higher-order-conditioning-1",
    status: "draft",
    term: "higher-order-conditioning",
    ced: ["3.7.A.2.v"], groups: ["classical-conditioning"],
    difficulty: 4,
    stem: "When Roman was a child, a certain jingle always played just before he got sour candy, and the jingle came to make his mouth water. Now a phone app shows him a blue star just before it plays the jingle, with no candy. Soon the star alone makes his mouth water. What role did the jingle play in his learning about the star?",
    choices: [
      "It took the place of an unconditioned stimulus.",
      "It was a neutral stimulus that had no effect yet.",
      "It reinforced him for looking at the star.",
      "It was so similar to the star that his response spread."
    ],
    answer: 0,
    choiceRefs: ["higher-order-conditioning", null, "positive-reinforcement", "stimulus-generalization"],
    hint: "Think about what the jingle could already do before the star ever appeared.",
    explanation: "This is higher-order conditioning. The jingle had become a conditioned stimulus in childhood. When the star was paired with it, the jingle did the job that the sour candy had done the first time.",
    feedback: [
      "Correct: the jingle already made his mouth water, so pairing the star with it worked much as pairing the star with candy would have.",
      "The jingle was neutral only before it was paired with candy. By the time the star appeared, it already made his mouth water.",
      "Reinforcement makes a voluntary behavior more frequent. What changed was an automatic response, his mouth watering at the star.",
      "That would be stimulus generalization, but a sound and a picture of a star aren't alike. The star was paired with the jingle."
    ]
  },
  {
    id: "q-counterconditioning-1",
    status: "draft",
    term: "counterconditioning",
    ced: ["3.7.A.3"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Milos, 3, was startled by the roar of the vacuum cleaner. Now he cries whenever he sees it, even when it is off. Which of the following plans uses counterconditioning to help him?",
    choices: [
      "Bringing it into the room, turned off, while he enjoys his favorite snack",
      "Leaving it in plain sight, turned off, day after day until he stops crying",
      "Taking away one of his toys each time he cries when he sees it",
      "Having him watch his older cousin calmly use it to clean a rug"
    ],
    answer: 0,
    choiceRefs: ["counterconditioning", "extinction", "negative-punishment", "modeling"],
    hint: "More than one plan might make him cry less. Ask what else each plan would change.",
    explanation: "Milos has learned to fear the sight of the vacuum. Pairing that sight with a snack he loves brings out a pleasant feeling that can't easily happen along with fear and can take its place.",
    feedback: [
      "Correct: the snack brings a pleasant feeling that competes with fear, so that feeling can take the fear's place when he sees the vacuum.",
      "This could weaken his fear through extinction, since he sees the vacuum without the roar. But it adds no new response to take the fear's place.",
      "This is meant as negative punishment. It might reduce his crying, but it wouldn't replace his fear with a better feeling.",
      "This uses modeling. It shows him how someone else acts, but it doesn't pair the vacuum with a pleasant feeling of his own."
    ]
  },
  {
    id: "q-taste-aversion-1",
    status: "draft",
    term: "taste-aversion",
    ced: ["3.7.A.4"], groups: ["classical-conditioning"],
    difficulty: 1,
    stem: "On a ferry, Ilse ate dried mango for the first time. Two hours later, rough waves made her throw up. She knows that the waves were to blame, but now even the smell of mango turns her stomach. Which concept best explains her reaction to mango?",
    choices: ["Sensory adaptation", "Habituation", "Vicarious conditioning", "Taste aversion"],
    answer: 3,
    choiceRefs: ["sensory-adaptation", "habituation", "vicarious-conditioning", "taste-aversion"],
    hint: "Think about what happened a few hours after she ate the mango.",
    explanation: "Ilse got sick after eating a new food, and now that food disgusts her. This kind of learning can happen even when the illness comes hours later and the person knows that the food didn't cause it.",
    feedback: [
      "Sensory adaptation would make a constant smell seem weaker. Ilse's reaction to mango has become stronger.",
      "Habituation is reacting less to something that is repeated. Ilse has begun to react strongly to mango.",
      "This is learning from what happens to someone else. Ilse got sick herself.",
      "Correct: her body linked a new food with the illness that followed, even though she knows that the waves caused it."
    ]
  },
  {
    id: "q-one-trial-conditioning-1",
    status: "draft",
    term: "one-trial-conditioning",
    ced: ["3.7.A.4"], groups: ["classical-conditioning"],
    difficulty: 4,
    stem: "Dr. Velez gave three groups of rats a sweet drink that was new to them. In two of the groups, a drug given afterward made them mildly queasy. A week later, she measured how much of the drink each rat chose to have:\nNever queasy: 20 milliliters\nQueasy after the drink once: 3 milliliters\nQueasy after the drink five times: 3 milliliters\nWhich concept do the results best support?",
    choices: ["Biological preparedness", "Stimulus generalization", "One-trial conditioning", "Higher-order conditioning"],
    answer: 2,
    choiceRefs: ["biological-preparedness", "stimulus-generalization", "one-trial-conditioning", "higher-order-conditioning"],
    hint: "Compare the last two groups, and think about what the extra four times added.",
    explanation: "Rats that got queasy once avoided the drink just as much as rats that got queasy five times (3 milliliters each). A single pairing was enough, and more pairings didn't make the learning stronger.",
    feedback: [
      "Showing this would take a comparison of different cues, such as a taste and a sound. Here only the number of pairings changed.",
      "This would be avoiding other drinks that taste similar. The rats were tested only on the original drink.",
      "Correct: one pairing cut drinking from 20 to 3 milliliters, and four more pairings added nothing.",
      "This would require pairing a new signal with the drink after the rats had learned to avoid it. No new signal was used."
    ]
  },
  {
    id: "q-biological-preparedness-1",
    status: "draft",
    term: "biological-preparedness",
    ced: ["3.7.A.4"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "Quail find food mainly by sight, and rats find it mainly by smell and taste. Dr. Oduya gave both kinds of animals water that was blue, tasted sour, and made them mildly queasy. Later, the quail avoided blue water, while the rats avoided sour water. Which concept best explains the difference?",
    choices: ["Instinctive drift", "Biological preparedness", "Stimulus generalization", "Latent learning"],
    answer: 1,
    choiceRefs: ["instinctive-drift", "biological-preparedness", "stimulus-generalization", "latent-learning"],
    hint: "Think about which cues matter most to each animal in the wild.",
    explanation: "Both species had the same experience but learned different things. Quail, which rely on sight, linked the color with feeling ill, and rats, which rely on smell and taste, linked the flavor with it.",
    feedback: [
      "This is a trained animal slipping back into natural behaviors. No one trained these animals to perform anything.",
      "Correct: each species most easily linked illness with the kind of cue that it depends on to find food.",
      "This would be avoiding other drinks that are like the first one. It doesn't explain why the two species learned about different cues.",
      "Latent learning stays hidden until there is a reason to show it. Both species showed what they had learned by avoiding the water."
    ]
  },
  {
    id: "q-habituation-1",
    status: "draft",
    term: "habituation",
    ced: ["3.7.A.5"], groups: ["classical-conditioning"],
    difficulty: 3,
    stem: "When Kwame moves in above a bowling alley, he jumps at every crash of the pins. A month later, he no longer jumps. He says that each crash sounds just as loud and clear as it did on his first night. Which concept best explains the change?",
    choices: ["Sensory adaptation", "Extinction", "Habituation", "Counterconditioning"],
    answer: 2,
    choiceRefs: ["sensory-adaptation", "extinction", "habituation", "counterconditioning"],
    hint: "Decide whether his hearing or his reaction has changed.",
    explanation: "The crashes sound the same to Kwame, so his senses haven't changed. What has faded is his reaction to a sound that he has now heard over and over.",
    feedback: [
      "With sensory adaptation, he would sense the sound less. Kwame says that it is just as loud and clear as ever.",
      "Extinction weakens a learned response. Jumping at a sudden crash is natural, not something that Kwame learned from a signal.",
      "Correct: he still hears each crash clearly, but he has stopped reacting to a sound that keeps repeating.",
      "This would replace his jump with another response, such as relaxing, by pairing the crashes with something pleasant. Nothing was paired with them."
    ]
  },
  // operant-conditioning
  {
    id: "q-operant-conditioning-1",
    status: "draft",
    term: "operant-conditioning",
    ced: ["3.8.A.1"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "Dr. Hollis is planning two studies with parrots. Both will use a bell and sunflower seeds, but one will use operant conditioning and the other will use classical conditioning. How should the two procedures differ?",
    choices: [
      "Only in the operant study should the bell ring before the seeds arrive.",
      "Only in the classical study should the parrots get seeds every time.",
      "Only in the classical study should the parrots learn to link two events.",
      "Only in the operant study should a parrot have to act to get the seeds."
    ],
    answer: 3,
    choiceRefs: ["classical-conditioning", "continuous-reinforcement", "associative-learning", "operant-conditioning"],
    hint: "Ask what makes the seeds arrive in each study.",
    explanation: "The bell and the seeds can appear in both studies. What matters is what the seeds depend on: something the parrot does (operant) or only the bell that comes before them (classical).",
    feedback: [
      "This is backward. In the classical study, the bell has to come before the seeds so that it can become a signal for them.",
      "How often seeds come doesn't separate the two. An operant study can also give seeds every time, as in continuous reinforcement.",
      "Both kinds of conditioning are associative learning. The operant study would link a behavior with a consequence.",
      "Correct: in operant conditioning, seeds are a consequence of behavior. In classical conditioning, they follow the bell no matter what the parrot does."
    ]
  },
  {
    id: "q-law-of-effect-1",
    status: "draft",
    term: "law-of-effect",
    ced: ["3.8.A.1"], groups: ["operant-conditioning"],
    difficulty: 1,
    stem: "At his first comedy shows, Desmond tries three kinds of jokes. His puns get boos, his sports jokes get silence, and his stories about his family get loud laughter. Based on the law of effect, how will his act most likely change over the next few months?",
    choices: [
      "He will tell more puns as the crowd gets used to them.",
      "He will tell more family stories and fewer puns.",
      "He will tell more sports jokes, since no one boos them.",
      "He will keep telling all three kinds equally often."
    ],
    answer: 1,
    choiceRefs: ["habituation", "law-of-effect", null, null],
    hint: "Match each kind of joke with what followed it.",
    explanation: "The law of effect says that consequences shape what we repeat. Laughter is pleasant and boos are unpleasant, so Desmond's stories should become more frequent and his puns less frequent.",
    feedback: [
      "Boos are an unpleasant consequence, so the law of effect predicts fewer puns, whatever the crowd may get used to.",
      "Correct: laughter should make the stories more likely, and boos should make the puns less likely.",
      "Silence isn't a pleasant consequence. The law of effect predicts an increase in what is followed by something pleasant, such as laughter.",
      "This would mean that the crowd's reactions had no effect. The law of effect says that consequences change how often a behavior occurs."
    ]
  },
  {
    id: "q-positive-reinforcement-1",
    status: "draft",
    term: "positive-reinforcement",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 3,
    stem: "Beau, 5, gets little attention at dinner while his parents talk about work. One night he makes a silly noise, and both parents turn and tell him to stop. They do this every time, and over the next few weeks he makes more and more silly noises. For Beau, his parents' comments are acting as",
    choices: ["positive reinforcement", "positive punishment", "negative reinforcement", "negative punishment"],
    answer: 0,
    choiceRefs: ["positive-reinforcement", "positive-punishment", "negative-reinforcement", "negative-punishment"],
    hint: "Go by what happened to the noises, not by what his parents intended.",
    explanation: "What counts is the effect on behavior. The comments gave Beau attention that he otherwise lacked, and he made more silly noises, so something added made the behavior more frequent.",
    feedback: [
      "Correct: the comments add attention, which Beau rarely gets at dinner, and his silly noises become more frequent.",
      "His parents may mean to punish him, but punishment makes a behavior less frequent. Beau's silly noises increased.",
      "Negative reinforcement also makes a behavior more frequent, but by taking away something unpleasant. Here, attention was added.",
      "Negative punishment takes away something pleasant and makes a behavior less frequent. Beau gained attention, and the noises increased."
    ]
  },
  {
    id: "q-negative-reinforcement-1",
    status: "draft",
    term: "negative-reinforcement",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "The teenager upstairs plays drums late at night. When Sunita taps on her ceiling with a broom, the drumming stops for the night. She now taps sooner and more often than she used to. Which process best explains the change in Sunita's behavior?",
    choices: ["Positive reinforcement", "Positive punishment", "Negative punishment", "Negative reinforcement"],
    answer: 3,
    choiceRefs: ["positive-reinforcement", "positive-punishment", "negative-punishment", "negative-reinforcement"],
    hint: "Ask whether Sunita taps more or less now, and what each tap adds or takes away.",
    explanation: "Each time Sunita taps, an unpleasant noise ends, and she has come to tap more often. Taking away something unpleasant has made her behavior more likely.",
    feedback: [
      "Positive reinforcement also makes a behavior more frequent, but by adding something pleasant. Tapping takes the noise away.",
      "Positive punishment would make Sunita tap less often by adding something unpleasant. Her tapping increased.",
      "Something is taken away here, but it is unpleasant, and Sunita taps more. Negative punishment takes away something pleasant and reduces a behavior.",
      "Correct: tapping takes away the unpleasant drumming, and Sunita now taps more often."
    ]
  },
  {
    id: "q-positive-punishment-1",
    status: "draft",
    term: "positive-punishment",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 5,
    stem: "Ms. Forsythe tried a different plan for lateness in each of four classes and counted weekly late arrivals:\nClass W: late students write an extra paragraph (12 before, 4 during)\nClass X: late students lose free time (11 before, 5 during)\nClass Y: late students get a private talk with her (9 before, 15 during)\nClass Z: students who are on time skip a homework problem (13 before, 6 during)\nWhich class's results show positive punishment of lateness?",
    choices: ["Class W", "Class X", "Class Y", "Class Z"],
    answer: 0,
    choiceRefs: ["positive-punishment", "negative-punishment", "positive-reinforcement", "negative-reinforcement"],
    shuffle: false,
    hint: "For each class, ask what was added or taken away after a late arrival and whether lateness went down.",
    explanation: "Positive punishment has two parts: something is added after a behavior, and the behavior becomes less frequent. In Class W, a paragraph was added and lateness dropped from 12 to 4. In Class Y, something was added but lateness rose.",
    feedback: [
      "Correct: extra writing was added after lateness, and lateness fell from 12 to 4.",
      "Lateness fell from 11 to 5, but free time was taken away. That is negative punishment.",
      "A talk was added, but lateness rose from 9 to 15, so the talks reinforced it. Punishment makes a behavior less frequent.",
      "Being on time was rewarded by taking away a homework problem, which is negative reinforcement of being on time."
    ]
  },
  {
    id: "q-negative-punishment-1",
    status: "draft",
    term: "negative-punishment",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "Dev's pet ferret nips his fingers when they play tug with a toy. Dev starts putting the toy away for a few minutes after every nip. Within two weeks, the ferret hardly ever nips. Which process best explains the change in the ferret's behavior?",
    choices: ["Positive punishment", "Negative reinforcement", "Negative punishment", "Positive reinforcement"],
    answer: 2,
    choiceRefs: ["positive-punishment", "negative-reinforcement", "negative-punishment", "positive-reinforcement"],
    hint: "Decide whether nipping went up or down, and whether Dev gave or took something.",
    explanation: "After every nip, the game of tug ended for a few minutes, and the ferret came to nip less. Taking away something pleasant made the behavior less likely.",
    feedback: [
      "Positive punishment also makes a behavior less frequent, but by adding something unpleasant. Dev took away a toy.",
      "Something was taken away, but it was pleasant, and nipping decreased. Negative reinforcement takes away something unpleasant and increases a behavior.",
      "Correct: each nip made something the ferret enjoys go away, and nipping became less frequent.",
      "Positive reinforcement adds something pleasant and makes a behavior more frequent. The ferret lost its game and nipped less."
    ]
  },
  {
    id: "q-primary-reinforcer-1",
    status: "draft",
    term: "primary-reinforcer",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 3,
    stem: "Which of the following best illustrates the use of a primary reinforcer?",
    choices: [
      "A boy does more chores because each one earns a token to trade for pizza.",
      "A puppy comes when called more often because its owner says, \"Good dog!\"",
      "A chilly lizard presses a switch more often because it turns on a heat lamp.",
      "A salesperson makes more calls because each sale brings a cash bonus."
    ],
    answer: 2,
    choiceRefs: ["secondary-reinforcer", "secondary-reinforcer", "primary-reinforcer", "secondary-reinforcer"],
    hint: "Ask which reinforcer would work even for an animal that had never come across it before.",
    explanation: "The lizard needs warmth to survive, so the heat lamp is reinforcing from the start. Tokens, praise, and money work only after someone has learned what they lead to.",
    feedback: [
      "Pizza is a primary reinforcer, but the boy is given tokens. They have value only because he has learned what they can buy.",
      "Praise is a secondary reinforcer. The words mean something to the puppy only because they have come with treats or petting.",
      "Correct: warmth meets a biological need, so it is reinforcing without any learning.",
      "Money is a secondary reinforcer. Its value comes from learning what it can be exchanged for."
    ]
  },
  {
    id: "q-secondary-reinforcer-1",
    status: "draft",
    term: "secondary-reinforcer",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 3,
    stem: "Dr. Prasad trains sea lions by giving them fish. She wants the sound of a whistle to work as a secondary reinforcer, so that she can reward a trick from far away. What should she do first?",
    choices: [
      "Blow the whistle by itself until the sea lions ignore it",
      "Blow the whistle just before giving a fish, many times",
      "Check that untrained sea lions already enjoy the whistle",
      "Stop giving fish, and blow the whistle after each trick"
    ],
    answer: 1,
    choiceRefs: ["habituation", "secondary-reinforcer", "primary-reinforcer", "extinction"],
    hint: "Think about how a sound that means nothing to an animal could come to be worth working for.",
    explanation: "At first, a whistle is just a noise. If it comes just before fish again and again, it takes on some of the value of fish and can then reward a trick by itself.",
    feedback: [
      "Getting them to ignore the sound is habituation. A whistle that means nothing to them couldn't reward a trick.",
      "Correct: the whistle gains its power to reinforce by being linked with fish, which the sea lions want without any learning.",
      "If they enjoyed it with no training, it would work more like a primary reinforcer. A secondary reinforcer gets its value from learning.",
      "A whistle that has never been linked with fish isn't a reward, so without fish the tricks would fade through extinction."
    ]
  },
  {
    id: "q-reinforcement-discrimination-1",
    status: "draft",
    term: "reinforcement-discrimination",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "Elijah has two part-time jobs, and at first he told jokes at both. His boss at the bike shop always laughs, but his boss at the library never does. Now Elijah jokes every day at the bike shop and never at the library. Which concept best explains this pattern?",
    choices: ["Reinforcement generalization", "Superstitious behavior", "Reinforcement discrimination", "Shaping"],
    answer: 2,
    choiceRefs: ["reinforcement-generalization", "superstitious-behavior", "reinforcement-discrimination", "shaping"],
    hint: "Compare what joking gets him in each place.",
    explanation: "Laughter reinforces joking at the bike shop but never at the library. Elijah has learned the difference and jokes only where it is reinforced.",
    feedback: [
      "This would be joking at the library too, because it is also a job. Elijah has learned to treat the two places differently.",
      "This is repeating something that only happened to come before a reward. Elijah's jokes really do cause his boss's laughter.",
      "Correct: Elijah has learned where joking pays off, and he does it only there.",
      "Shaping builds a new behavior by reinforcing small steps toward it. Elijah already knew how to tell jokes."
    ]
  },
  {
    id: "q-reinforcement-generalization-1",
    status: "draft",
    term: "reinforcement-generalization",
    ced: ["3.8.A.2"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "In Dr. Yoon's program, 7-year-olds earned praise for sharing crayons in art class, and they began to share them more. She now wants to find out whether the program led to reinforcement generalization. What should she measure next?",
    choices: [
      "How often they share crayons in art class once the praise stops",
      "How quickly they began to share crayons once the program started",
      "How often classmates who only watched the program share crayons",
      "How often they share balls at recess, where no one praises sharing"
    ],
    answer: 3,
    choiceRefs: ["extinction", "acquisition", "vicarious-conditioning", "reinforcement-generalization"],
    hint: "Think about where the behavior would have to show up for it to have spread.",
    explanation: "Praise made sharing crayons in art class more frequent. To see whether the behavior carries over, Dr. Yoon has to look at a similar situation where it hasn't been praised, such as sharing balls at recess.",
    feedback: [
      "This would show whether sharing goes through extinction in the same situation, not whether it has spread to a new one.",
      "This would show how fast the behavior was learned in art class. It says nothing about other situations.",
      "This would test vicarious conditioning, learning from the praise that others received, not whether the praised children share in new situations.",
      "Correct: more sharing in a similar situation, where sharing hasn't been praised, would show that the behavior spread."
    ]
  },
  {
    id: "q-shaping-1",
    status: "draft",
    term: "shaping",
    ced: ["3.8.A.3"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "Wyatt wants his cat to walk into its new carrier, which it has never done. Which of the following plans uses shaping?",
    choices: [
      "Waiting for the cat to go into the carrier by itself and then giving it a treat every time",
      "Giving a treat for looking at the carrier, then only for touching it, then only for going in",
      "Putting the cat in the carrier and letting it out as soon as it stops meowing for a while",
      "Letting the cat watch from across the room as another cat walks in and lies down"
    ],
    answer: 1,
    choiceRefs: ["continuous-reinforcement", "shaping", "negative-reinforcement", "modeling"],
    hint: "Think about how to teach something that the cat doesn't do yet, so there is nothing to reward at first.",
    explanation: "The cat never goes into the carrier, so there is no finished behavior to reward. Wyatt can reward looking, then touching, then going in, moving closer to the goal each time.",
    feedback: [
      "This is continuous reinforcement of the finished behavior. The cat may never go in by itself, and no smaller steps are rewarded.",
      "Correct: each treat rewards a step that is a little closer to the goal, and earlier steps stop earning treats.",
      "This reinforces being quiet by ending something unpleasant. It doesn't build up to walking in.",
      "This uses modeling. The cat's own behavior isn't being reinforced at all."
    ]
  },
  {
    id: "q-instinctive-drift-1",
    status: "draft",
    term: "instinctive-drift",
    ced: ["3.8.A.3"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "Dr. Egan taught an otter to drop plastic rings into a basket, giving it a fish for each one. At first it worked quickly. Now it spends more and more time rolling the rings between its paws, as wild otters do with shellfish, although this delays its fish. Which concept best explains the change?",
    choices: ["Instinctive drift", "Biological preparedness", "Superstitious behavior", "Extinction"],
    answer: 0,
    choiceRefs: ["instinctive-drift", "biological-preparedness", "superstitious-behavior", "extinction"],
    hint: "Think about where the new behavior comes from.",
    explanation: "The otter still earns fish, but it has slipped into rolling the rings the way that wild otters roll shellfish. Natural behaviors like this one limit what training can do.",
    feedback: [
      "Correct: the otter's natural way of handling food is taking over the trained behavior, even though it costs time.",
      "This is learning some associations more easily than others. The otter learned the trick, but a natural behavior is now getting in the way.",
      "This is repeating something because a reward happened to follow it. Rolling the rings delays the reward, and wild otters do it naturally.",
      "Extinction happens when reinforcement stops. The otter still gets a fish for every ring that it drops in the basket."
    ]
  },
  {
    id: "q-superstitious-behavior-1",
    status: "draft",
    term: "superstitious-behavior",
    ced: ["3.8.A.4"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "An old copier often freezes and then starts again. Once, it started right after Hana tapped its lid twice, and she has tapped the lid ever since. A coworker calls this superstitious behavior. Which finding would best support the coworker?",
    choices: [
      "Hana taps the lid more often in weeks when the copier freezes more.",
      "Others in the office tapped the lid after they saw Hana do it.",
      "The copier starts again just as quickly when no one taps the lid.",
      "Hana stops tapping the lid once the copier has been replaced."
    ],
    answer: 2,
    choiceRefs: [null, "modeling", "superstitious-behavior", "extinction"],
    hint: "Ask what has to be true about the link between the taps and the copier.",
    explanation: "A superstitious behavior is reinforced by an outcome that it didn't cause. If the copier starts just as quickly without any taps, then Hana's tapping only happened to come first.",
    feedback: [
      "She would do this whether or not tapping works, so it doesn't show whether tapping causes the copier to start.",
      "This would show modeling. People can copy a behavior that works as well as one that doesn't.",
      "Correct: if tapping makes no difference, the copier's restart followed her taps only by chance.",
      "She would stop either way, since the new copier doesn't freeze. This doesn't show whether tapping ever helped."
    ]
  },
  {
    id: "q-learned-helplessness-1",
    status: "draft",
    term: "learned-helplessness",
    ced: ["3.8.A.4", "0.3"], groups: ["operant-conditioning", "stress", "experimental-design"],
    difficulty: 5,
    stem: "Dr. Mukherjee wants to show that mild learned helplessness, and not loud noise itself, affects how people do on puzzles later. Volunteers are randomly assigned to two groups. Group 1 hears bursts of noise and can end each one by pressing a button. What should Group 2 do before the puzzles?",
    choices: [
      "Sit in a quiet room, with a button that does nothing",
      "Hear louder bursts of noise, with a button that ends each one",
      "Hear more bursts of noise, with a button that does nothing",
      "Hear the same amount of noise, with a button that does nothing"
    ],
    answer: 3,
    choiceRefs: [null, null, "confounding-variable", "learned-helplessness"],
    hint: "Think about what leads to learned helplessness, and make that the only difference between the groups.",
    explanation: "Learned helplessness develops when people learn that nothing they do can control something unpleasant. If Group 2 gets the same noise as Group 1 but can't stop it, control is the only difference. If Group 2 then gives up on the puzzles sooner, learned helplessness is the likely reason, not the noise.",
    feedback: [
      "Without noise, Group 2 has nothing unpleasant to feel helpless about. The groups would also differ in noise, the very thing she wants to rule out.",
      "Both groups would have control over the noise, so neither should learn to be helpless. This tests only whether louder noise matters.",
      "Group 2 would lack control, but it would also hear more noise. Dr. Mukherjee couldn't tell which one affected the puzzles.",
      "Correct: the noise is the same for both groups, but only Group 2 learns that nothing it does can stop it."
    ]
  },
  {
    id: "q-reinforcement-schedules-1",
    status: "draft",
    term: "reinforcement-schedules",
    ced: ["3.8.A.5", "0.3"], groups: ["operant-conditioning", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Abbasi randomly assigns puppies to earn a small treat for every sit or for about one sit in four. Once all the puppies have learned to sit on command, the treats stop. He then counts how many more times each puppy sits. Which choice correctly identifies the variables?",
    choices: [
      "Independent: sits after the treats stop; dependent: reinforcement schedule",
      "Independent: reinforcement schedule; dependent: sits after the treats stop",
      "Independent: type of reinforcer; dependent: sits after the treats stop",
      "Independent: reinforcement schedule; dependent: type of reinforcer"
    ],
    answer: 1,
    choiceRefs: [null, "reinforcement-schedules", null, null],
    hint: "Find what Dr. Abbasi makes different between the groups, and then find what he counts at the end.",
    explanation: "The groups differ in how often a sit earns a treat (every time or about one time in four), so the schedule is the independent variable. The outcome he counts is how many times each puppy sits once the treats end.",
    feedback: [
      "This switches the two. The schedule is what he controls, and the number of sits is what he measures.",
      "Correct: he sets how often sitting is reinforced and then measures how long sitting lasts without treats.",
      "Both groups get the same reinforcer, a small treat. What differs is how often they get it.",
      "The type of reinforcer is a small treat for every puppy, so it can't be what he measures."
    ]
  },
  {
    id: "q-continuous-reinforcement-1",
    status: "draft",
    term: "continuous-reinforcement",
    ced: ["3.8.A.5.i"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "For two years, the coffee machine at Vivian's office worked every time she pushed its button. Today no coffee came out, and she gave up after two tries. At home, her old radio turns on only some of the time, and she will push its button 20 times. Which of the following best explains why she gave up so quickly on the coffee machine?",
    choices: [
      "Pushing its button had always been reinforced, so the change was easy to notice.",
      "Pushing its button had been reinforced only some of the time, so the habit was weak.",
      "Pushing its button had been punished today, because no coffee came out.",
      "Pushing its button had earned her coffee, a weaker reinforcer than music."
    ],
    answer: 0,
    choiceRefs: ["continuous-reinforcement", "partial-reinforcement", "positive-punishment", null],
    hint: "Compare how often each button had worked before.",
    explanation: "The coffee machine had worked every time, so failure stood out at once, and her behavior faded fast. The radio often fails, so a few failures in a row don't tell her that it has stopped working.",
    feedback: [
      "Correct: after two years of coffee every time, two failures in a row were a clear sign that pushing no longer worked.",
      "This describes her radio, not the coffee machine. Partial reinforcement also makes a behavior last longer, which is why she keeps trying the radio.",
      "Nothing unpleasant was added, and nothing that she had was taken away. The usual reinforcer just didn't come.",
      "Nothing suggests that Vivian likes music more. The clear difference is how often each button had worked in the past."
    ]
  },
  {
    id: "q-partial-reinforcement-1",
    status: "draft",
    term: "partial-reinforcement",
    ced: ["3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "Dr. Roth trained two groups of rats to press a lever. One group earned food for every press, and the other earned food for only some presses. Then he stopped giving food to both groups. Based on the graph, which group had been on partial reinforcement, and what shows this?",
    figure: {
      type: "line",
      title: "Lever pressing after the food stopped",
      alt: "Line graph of average lever presses over six sessions without food. Both groups start at 56. Group X falls slowly to 26. Group Y falls quickly, to 14 by Session 3 and 1 by Session 6.",
      x: { label: "Session without food", min: 1, max: 6, step: 1 },
      y: { label: "Average number of presses", min: 0, max: 60, step: 10 },
      series: [
        { name: "Group X", points: [[1, 56], [2, 50], [3, 43], [4, 37], [5, 31], [6, 26]] },
        { name: "Group Y", points: [[1, 56], [2, 31], [3, 14], [4, 6], [5, 2], [6, 1]] }
      ]
    },
    choices: [
      "Group X, because it began by pressing more often than Group Y",
      "Group Y, because it stopped pressing sooner after the food stopped",
      "Group X, because it kept pressing longer after the food stopped",
      "Group Y, because it learned to wait for the food to come back"
    ],
    answer: 2,
    choiceRefs: [null, "continuous-reinforcement", "partial-reinforcement", null],
    hint: "Think about which rats would find it harder to tell that the food had stopped.",
    explanation: "Rats used to unrewarded presses take longer to stop when the food ends. Group X's pressing fell slowly, to 26 by Session 6, while Group Y's fell to 1, so Group X is the one that had earned food only some of the time.",
    feedback: [
      "The group is right, but the reason isn't. Both groups averaged 56 presses in the first session.",
      "Group Y's pressing fell to 14 by Session 3. Such fast extinction is typical after continuous reinforcement.",
      "Correct: Group X still averaged 26 presses in Session 6. Partial reinforcement makes a behavior more resistant to extinction.",
      "Group Y's pressing fell almost to zero and never came back. The graph shows extinction, not waiting."
    ]
  },
  {
    id: "q-fixed-interval-1",
    status: "draft",
    term: "fixed-interval",
    ced: ["3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "In Finn's favorite video game, a treasure chest refills exactly 30 minutes after it was last opened. Trying to open it any sooner gets him nothing. He ignores the chest at first and then tries it more and more often as the half hour runs out. On which schedule is trying the chest reinforced?",
    choices: ["Variable interval", "Fixed interval", "Fixed ratio", "Variable ratio"],
    answer: 1,
    choiceRefs: ["variable-interval", "fixed-interval", "fixed-ratio", "variable-ratio"],
    hint: "Ask what has to happen before a try will work, and whether that ever changes.",
    explanation: "The chest opens for the first try after 30 minutes. What matters is time, not the number of tries, and the time is always the same.",
    feedback: [
      "The wait would have to change in ways that Finn couldn't predict. This chest always takes exactly 30 minutes.",
      "Correct: the first try after a set time, 30 minutes, is the one that pays off.",
      "The chest would have to open after a set number of tries. Here, extra tries don't help until the time is up.",
      "The chest would have to open after a changing number of tries. Here, time decides, not the number of tries."
    ]
  },
  {
    id: "q-variable-interval-1",
    status: "draft",
    term: "variable-interval",
    ced: ["3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 5,
    stem: "Dr. Wu's parakeets get a seed after every tenth pull on a string. Which change would put their pulling on a variable-interval schedule?",
    choices: [
      "Giving a seed after a number of pulls that changes each time",
      "Giving a seed for the first pull after each 30-second wait",
      "Giving a seed at times that keep changing, pull or no pull",
      "Giving a seed for the first pull after a wait that changes each time"
    ],
    answer: 3,
    choiceRefs: ["variable-ratio", "fixed-interval", null, "variable-interval"],
    hint: "Check each plan for three things: what the seed depends on, whether that changes, and whether the bird has to do anything.",
    explanation: "Right now, seeds depend on a set number of pulls. A variable-interval schedule changes two things: seeds depend on time instead, and the amount of time keeps changing. A bird still has to pull to get the seed.",
    feedback: [
      "This is a variable-ratio schedule. It is unpredictable, but it depends on the number of pulls, not on time.",
      "This is a fixed-interval schedule. It depends on time, but the wait never changes.",
      "The times are unpredictable, but the seeds don't depend on pulling. A reinforcement schedule needs a response to reinforce.",
      "Correct: a seed would depend on a pull made after some time had passed, and that time would be unpredictable."
    ]
  },
  {
    id: "q-fixed-ratio-1",
    status: "draft",
    term: "fixed-ratio",
    ced: ["3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 2,
    stem: "Imani's math app uncovers one piece of a hidden picture after every five correct answers, no matter how long they take. When a new piece appears, she usually rests for a minute. Then she works quickly until she gets the next one. On which schedule are her correct answers reinforced?",
    choices: ["Fixed ratio", "Variable ratio", "Fixed interval", "Variable interval"],
    answer: 0,
    choiceRefs: ["fixed-ratio", "variable-ratio", "fixed-interval", "variable-interval"],
    hint: "Decide whether the app is counting answers or minutes, and whether the count ever changes.",
    explanation: "The app counts correct answers, not time, and it always takes five. A short rest after each reward, followed by quick work, is also typical of this schedule.",
    feedback: [
      "Correct: a new piece always takes the same number of correct answers, five.",
      "The number of correct answers would have to change in ways that Imani couldn't predict. It is always five.",
      "A piece would have to come for the first correct answer after a set time. Here, time doesn't matter.",
      "A piece would have to come for the first correct answer after a changing amount of time. Here, answers are counted, not minutes."
    ]
  },
  {
    id: "q-variable-ratio-1",
    status: "draft",
    term: "variable-ratio",
    ced: ["3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "Two feeders in Dr. Lindholm's yard give squirrels a nut for some of their presses on a pedal. Feeder X uses a variable-ratio schedule, and Feeder Y uses a variable-interval schedule. Which of the following best explains why squirrels will probably press faster at Feeder X?",
    choices: [
      "At Feeder X, they can tell how many presses the next nut will take, so they hurry.",
      "At Feeder X, nuts depend on how many presses they make, not on how much time passes.",
      "At Feeder X, nuts come after a set amount of time, so they press to be ready.",
      "At Feeder X, every press earns a nut, so they learn what to do more quickly."
    ],
    answer: 1,
    choiceRefs: ["fixed-ratio", "variable-ratio", "fixed-interval", "continuous-reinforcement"],
    hint: "Ask what a squirrel gains by speeding up at each feeder.",
    explanation: "Both schedules are unpredictable, but on a ratio schedule each press brings the next nut closer. On an interval schedule, pressing faster does little, because time has to pass first.",
    feedback: [
      "That would be true of a fixed-ratio schedule. On a variable-ratio schedule, the number keeps changing.",
      "Correct: more presses bring more nuts at Feeder X, so fast pressing pays off. At Feeder Y, they still have to wait.",
      "That describes a fixed-interval schedule. Time doesn't decide when a nut comes at Feeder X.",
      "That describes continuous reinforcement. On a variable-ratio schedule, only some presses earn a nut."
    ]
  },
  {
    id: "q-scalloped-graph-1",
    status: "draft",
    term: "scalloped-graph",
    ced: ["3.8.A.5", "3.8.A.5.ii"], groups: ["operant-conditioning"],
    difficulty: 4,
    stem: "Dr. Toma's rat could earn food by pressing a lever, but only some of its presses paid off. The same rule decided which ones did for the whole four minutes. Based on the pattern in the graph, which rule was most likely used?",
    figure: {
      type: "line",
      title: "One rat's lever presses over four minutes",
      alt: "Line graph of a rat's total lever presses over 4 minutes. In each minute, the line is nearly flat at first and then climbs more and more steeply. The total is 36 after 1 minute, 64 after 2, 105 after 3, and 138 after 4.",
      x: { label: "Time (minutes)", min: 0, max: 4, step: 1 },
      y: { label: "Total presses so far", min: 0, max: 140, step: 20 },
      series: [
        { name: "Rat", points: [[0, 0], [0.25, 1], [0.5, 4], [0.7, 10], [0.85, 20], [1, 36], [1.25, 37], [1.5, 39], [1.7, 44], [1.85, 52], [2, 64], [2.25, 65], [2.5, 68], [2.7, 75], [2.85, 87], [3, 105], [3.25, 106], [3.5, 108], [3.7, 114], [3.85, 123], [4, 138]] }
      ],
      dots: false
    },
    choices: [
      "The first press after a changing amount of time earned food.",
      "The last press in a set number of presses earned food.",
      "The last press in a changing number of presses earned food.",
      "The first press after a set amount of time earned food."
    ],
    answer: 3,
    choiceRefs: ["variable-interval", "fixed-ratio", "variable-ratio", "fixed-interval"],
    hint: "Notice when the rat hardly presses and when it presses the most, and ask what it seems to be waiting for.",
    explanation: "Four times, the line is almost flat and then curves upward more and more steeply. The rat slows down right after food and speeds up as the next food gets close, as animals do when food depends on a set amount of time.",
    feedback: [
      "When food could be ready at any moment, pressing stays slow and steady, so the line would climb at an even slope.",
      "This often gives a pause after food, but then fast, steady pressing. The pressing here speeds up little by little.",
      "This gives fast, steady pressing with hardly any pauses, so the line would be steep and nearly straight.",
      "Correct: when the wait is always the same, a rat presses little right after food and then faster and faster as the time runs out."
    ]
  },
  // social-cognitive-learning
  {
    id: "q-social-learning-theory-1",
    status: "draft",
    term: "social-learning-theory",
    ced: ["3.9.A.1"], groups: ["social-cognitive-learning"],
    difficulty: 2,
    stem: "Dr. Kaplan gives preschoolers a new tool for picking up blocks and records how they learn to use it. Which finding would best support social learning theory?",
    choices: [
      "After only watching another child use it, most use it correctly on their first try.",
      "After getting a sticker for each block they lift, most use it more and more often.",
      "After staring at it for a while, most suddenly see how it must work.",
      "After trying many ways to hold it, most slowly get better at using it."
    ],
    answer: 0,
    choiceRefs: ["social-learning-theory", "positive-reinforcement", "insight-learning", null],
    hint: "Ask where the children get their information in each finding.",
    explanation: "Social learning theory says that people can learn by observing others, without being rewarded themselves. Getting it right on the first try after only watching fits this idea.",
    feedback: [
      "Correct: they learned by watching someone else, before they had practiced or been rewarded.",
      "This shows operant conditioning. The stickers reinforce the children's own behavior.",
      "This shows insight learning. The answer comes to them suddenly, with no one to watch.",
      "This is learning by trial and error. The children learn from their own results, not from someone else."
    ]
  },
  {
    id: "q-vicarious-conditioning-1",
    status: "draft",
    term: "vicarious-conditioning",
    ced: ["3.9.A.1"], groups: ["social-cognitive-learning"],
    difficulty: 3,
    stem: "Bruno has never worn a helmet at the skate park. One afternoon, he sees a guard send another skater home for not wearing one. The next day, Bruno shows up in a helmet, and he wears it from then on. Which concept best explains the change in Bruno's behavior?",
    choices: ["Modeling", "Negative punishment", "Vicarious conditioning", "Latent learning"],
    answer: 2,
    choiceRefs: ["modeling", "negative-punishment", "vicarious-conditioning", "latent-learning"],
    hint: "Ask who was sent home and who changed.",
    explanation: "The other skater was sent home, but Bruno is the one who started to wear a helmet. He learned from someone else's consequence without having to experience it.",
    feedback: [
      "Modeling is copying what someone else does. Bruno did the opposite of what the other skater had done.",
      "Being sent home was a punishment for the other skater. Bruno himself never lost anything.",
      "Correct: he changed his behavior because of a consequence that happened to someone else.",
      "Latent learning stays hidden until there is a reason to show it. Bruno changed right after he saw what happened."
    ]
  },
  {
    id: "q-modeling-1",
    status: "draft",
    term: "modeling",
    ced: ["3.9.A.1"], groups: ["social-cognitive-learning"],
    difficulty: 1,
    stem: "Dr. Joshi is making a video to get 9-year-old girls to try building things out of wood. Based on research on modeling, whom should the video show building a birdhouse?",
    choices: ["A 16-year-old boy", "A famous carpenter", "A friendly grandfather", "A 9-year-old girl"],
    answer: 3,
    choiceRefs: [null, null, null, "modeling"],
    hint: "Recall what research says makes viewers more likely to copy a model.",
    explanation: "The more similar a model is to the person watching, the more likely the behavior is to be copied. A girl of the same age is the most similar to these viewers.",
    feedback: [
      "The girls might copy a teenager, but he differs from them in age and gender. A model who is more like them should work better.",
      "A famous person may get the girls' attention, but research on modeling shows that similarity to the viewer makes copying more likely.",
      "Friendliness may help, but he is much older than the viewers. A model who is more like them should work better.",
      "Correct: people are more likely to copy someone who is like them, and she is the same age and gender as the viewers."
    ]
  },
  {
    id: "q-insight-learning-1",
    status: "draft",
    term: "insight-learning",
    ced: ["3.9.B.1"], groups: ["social-cognitive-learning"],
    difficulty: 1,
    stem: "Rhys's keys slide under a heavy bookcase, out of reach. For ten minutes he sits and stares, trying nothing. All at once he jumps up, tapes a refrigerator magnet to a yardstick, and pulls the keys out on his first try. He has never done or seen anything like it. Which concept best explains how he solved the problem?",
    choices: ["Modeling", "Insight learning", "Shaping", "Latent learning"],
    answer: 1,
    choiceRefs: ["modeling", "insight-learning", "shaping", "latent-learning"],
    hint: "Notice how quickly the answer came and what he did before it.",
    explanation: "Rhys tried nothing for ten minutes and then suddenly knew what to do. He had no trial and error, no reward, and no one to copy.",
    feedback: [
      "Modeling is copying someone else. Rhys had never seen anyone do anything like this.",
      "Correct: the solution came to him all at once, without practice, a reward, or anyone to copy.",
      "Shaping reinforces small steps toward a goal. Rhys got no rewards along the way and solved the problem in one step.",
      "Latent learning is something learned earlier that shows up when it is needed. Rhys worked out something new on the spot."
    ]
  },
  {
    id: "q-latent-learning-1",
    status: "draft",
    term: "latent-learning",
    ced: ["3.9.B.2"], groups: ["social-cognitive-learning"],
    difficulty: 5,
    stem: "Volunteers in Dr. Nakagawa's study took a virtual bus tour of a made-up town, with no goal or reward. Afterward, he offered half of them, chosen at random, $20 for drawing an accurate map of the town. He simply asked the others to draw one. The paid group's maps were much better, so he concluded that only that group had learned the town's layout. Which of the following best explains what is wrong with his conclusion?",
    choices: [
      "The paid group learned it faster, because the money reinforced them on the tour.",
      "The other group learned it too, but getting no money extinguished what they knew.",
      "Both groups may have learned it, but only one had a strong reason to show it.",
      "The groups probably differed from the start, because they were chosen at random."
    ],
    answer: 2,
    choiceRefs: ["positive-reinforcement", "extinction", "latent-learning", "random-assignment"],
    hint: "Pay attention to when the money was offered, and separate what people know from what they show.",
    explanation: "Both groups took the same tour, and money was offered only after it ended. It could affect how hard people tried to show what they knew, but not what they had learned on the tour. The other group may have had latent learning that didn't show in their maps.",
    feedback: [
      "The money wasn't offered until the tour was over, so it couldn't have reinforced anything during the tour.",
      "Extinction takes place when an expected reinforcer stops coming. This group was never given one or promised one.",
      "Correct: people can learn without a reward and not show it until there is a reason to, such as $20.",
      "Random assignment does the reverse: it makes the groups likely to be similar at the start."
    ]
  },
  {
    id: "q-cognitive-map-1",
    status: "draft",
    term: "cognitive-map",
    ced: ["3.9.B.2"], groups: ["social-cognitive-learning"],
    difficulty: 3,
    stem: "Dr. Zhang wants to know whether new mail carriers have formed cognitive maps of their neighborhoods or have only memorized the turns on their routes. Which test would best tell the difference?",
    choices: [
      "Closing a street and seeing whether they find a good way around it",
      "Timing how quickly they finish their usual route on a clear day",
      "Asking them to list the turns on their route in the right order",
      "Showing them photos and asking which houses are on their route"
    ],
    answer: 0,
    choiceRefs: ["cognitive-map", null, null, "recognition"],
    hint: "Look for a task that a memorized list of directions couldn't handle.",
    explanation: "Both kinds of carriers could follow the usual route. Only someone who knows how the streets fit together could find a good new way when one is closed.",
    feedback: [
      "Correct: a memorized list of turns wouldn't help with a detour, but a mental picture of the whole neighborhood would.",
      "They could go quickly on their usual route by following memorized turns, so this wouldn't tell the difference.",
      "This tests the memorized turns themselves. A carrier with no picture of the neighborhood's layout could still do it.",
      "This tests recognition of single houses. It doesn't show whether they know how the places are laid out."
    ]
  },

  // ===== Development =====
  // development-themes
  {
    id: "q-developmental-psychology-1",
    status: "draft",
    term: "developmental-psychology",
    ced: ["3.1.A.1"], groups: ["development-themes"],
    difficulty: 1,
    stem: "Four psychologists at one university all study friendship. Which of their projects is the clearest example of developmental psychology?",
    choices: [
      "Testing whether people like classmates more after seeing them often",
      "Finding out whether therapy helps lonely adults make new friends",
      "Comparing what people want from a friend at ages 6, 16, and 60",
      "Scanning people's brains while they look at photos of close friends"
    ],
    answer: 2,
    choiceRefs: [null, null, "developmental-psychology", null],
    hint: "Work out what question each project is trying to answer about friendship.",
    explanation: "Developmental psychologists study how people change across the lifespan. Only this project follows friendship from childhood to older age.",
    feedback: [
      "This is social psychology: it asks how a situation affects liking, not how people change with age.",
      "This is clinical psychology: it tests a treatment for a problem, not how friendship changes with age.",
      "Correct: this project asks how friendship changes as people get older, which is the focus of developmental psychology.",
      "This is biological psychology: it links friendship to brain activity, but it says nothing about change over the lifespan."
    ]
  },
  {
    id: "q-chronological-development-1",
    status: "draft",
    term: "chronological-development",
    ced: ["3.1.A.1"], groups: ["development-themes"],
    difficulty: 2,
    stem: "A science museum is planning an exhibit about how people develop. The designers want to take a chronological approach rather than a thematic one. Which set of four rooms fits their plan?",
    choices: [
      "What Lasts, What Changes, Slow Growth, Sudden Leaps",
      "First Words, Starting School, The Teen Years, Growing Older",
      "Genes, Family, School, Culture",
      "The Body, Thinking, Language, Friendships"
    ],
    answer: 1,
    choiceRefs: ["stability-and-change", "chronological-development", "nature-and-nurture", null],
    hint: "Think about how events are arranged when someone tells a story in chronological order.",
    explanation: "A chronological approach follows people age by age. These rooms move from early childhood through school and the teen years to later life.",
    feedback: [
      "These rooms cover big questions, such as stability and change. That is a thematic approach.",
      "Correct: visitors would walk through the lifespan in the order that people live it.",
      "These rooms cover influences on development, which fits the theme of nature and nurture rather than an order of ages.",
      "These rooms cover areas of development. Each would jump across all ages, which is a thematic approach."
    ]
  },
  {
    id: "q-stability-and-change-1",
    status: "draft",
    term: "stability-and-change",
    ced: ["3.1.A.1", "0.5"], groups: ["development-themes", "statistics"],
    difficulty: 4,
    stem: "Dr. Herrera rated how cautious 240 children were at age 5 and rated the same people again at age 35. The correlation between the two sets of ratings was r = 0.60. Which conclusion is best supported?",
    choices: [
      "Each person was exactly as cautious at 35 as at age 5.",
      "Cautiousness comes more from nature than from nurture.",
      "Cautiousness develops continuously, through many small steps.",
      "Cautiousness was fairly stable from childhood to adulthood."
    ],
    answer: 3,
    choiceRefs: ["stability-and-change", "nature-and-nurture", "continuous-development", "stability-and-change"],
    hint: "Ask what a moderate positive correlation says about where people stood at 5 and at 35.",
    explanation: "The correlation of 0.60 shows that people who were more cautious at 5 tended to be more cautious at 35. The trait lasted to a fair degree, though not perfectly.",
    feedback: [
      "This claims perfect stability. At r = 0.60, many people's ratings shifted, even though the overall pattern lasted.",
      "Nature and nurture is about where a trait comes from. A trait could last because of genes, a steady environment, or both.",
      "Continuous development is about how change happens. Two ratings 30 years apart can't show whether change was gradual.",
      "Correct: a moderate positive correlation means that the more cautious children tended to become the more cautious adults."
    ]
  },
  {
    id: "q-nature-and-nurture-1",
    status: "draft",
    term: "nature-and-nurture",
    ced: ["3.1.A.1"], groups: ["development-themes"],
    difficulty: 4,
    stem: "Dr. Okada followed children who had one of two forms of a gene. At age 10, the average number of behavior problems was:\nForm 1, calm home: 4\nForm 1, harsh home: 5\nForm 2, calm home: 4\nForm 2, harsh home: 11\nWhich conclusion about nature and nurture do these results best support?",
    choices: [
      "Neither one mattered: children in calm homes had the same number of problems.",
      "They worked together: Form 2 was linked to many more problems only in harsh homes.",
      "Nurture was enough: harsh homes were linked to the same increase for both forms.",
      "Nature was enough: Form 2 was linked to more problems in both kinds of homes."
    ],
    answer: 1,
    choiceRefs: [null, "nature-and-nurture", "nurture", "nature"],
    hint: "For each form of the gene, find how much the average rises from a calm home to a harsh one.",
    explanation: "A harsh home went with 7 more problems for children with Form 2 but only 1 more for children with Form 1. The effect of the gene depended on the environment.",
    feedback: [
      "The calm homes were equal, but the harsh homes were not: 5 problems for Form 1 and 11 for Form 2.",
      "Correct: Form 2 went with 11 problems in harsh homes but only 4 in calm ones, so gene and home mattered in combination.",
      "The increase in harsh homes was 1 problem for Form 1 but 7 for Form 2, so the home didn't act the same way for everyone.",
      "In calm homes, children with Form 1 and Form 2 both averaged 4 problems, so the gene alone made no difference there."
    ]
  },
  {
    id: "q-continuous-development-1",
    status: "draft",
    term: "continuous-development",
    ced: ["3.1.A.1"], groups: ["development-themes"],
    difficulty: 2,
    stem: "Dr. Rivera films the same toddlers every week to see how they learn to share. A colleague asks at what age the \"sharing stage\" begins. She says that there isn't one: on each new tape, the toddlers share only slightly more than they did on the last. Her view best reflects",
    choices: ["egocentrism", "a critical period", "discontinuous development", "continuous development"],
    answer: 3,
    choiceRefs: ["egocentrism", "critical-period", "discontinuous-development", "continuous-development"],
    hint: "Picture her results as a line on a graph. Would it look like a ramp or a staircase?",
    explanation: "Dr. Rivera describes small increases that add up week after week, with no jump to a new stage.",
    feedback: [
      "Egocentrism is trouble seeing another person's point of view. It might make sharing hard, but it isn't a view of how change happens.",
      "A critical period is a window when an experience has to happen. She makes no claim about a deadline for learning to share.",
      "Discontinuous development means change in distinct stages that differ in kind. Dr. Rivera says that there is no sharing stage.",
      "Correct: she sees sharing as growing bit by bit, without separate stages."
    ]
  },
  {
    id: "q-discontinuous-development-1",
    status: "draft",
    term: "discontinuous-development",
    ced: ["3.1.A.1"], groups: ["development-themes"],
    difficulty: 3,
    stem: "Dr. Sahin gave the same children tests of two skills every year. Based on the graph, which skill's scores best fit the idea of discontinuous development, and why?",
    figure: {
      type: "line",
      title: "Average scores on two skills, ages 4 to 10",
      alt: "Line graph from age 4 to age 10. Skill X rises steadily from 10 to 70, 10 points each year. Skill Y is 12, 13, and 14 at ages 4 to 6, 45 to 47 at ages 7 to 9, and 80 at age 10.",
      x: { label: "Age (years)", min: 4, max: 10, step: 1 },
      y: { label: "Average score", min: 0, max: 100, step: 20 },
      series: [
        { name: "Skill X", points: [[4, 10], [5, 20], [6, 30], [7, 40], [8, 50], [9, 60], [10, 70]] },
        { name: "Skill Y", points: [[4, 12], [5, 13], [6, 14], [7, 45], [8, 46], [9, 47], [10, 80]] }
      ]
    },
    choices: [
      "Skill X, because scores were always changing",
      "Skill Y, because it ended with higher scores than Skill X",
      "Skill X, because scores rose by the same amount each year",
      "Skill Y, because scores stayed level and then jumped"
    ],
    answer: 3,
    choiceRefs: ["stability-and-change", "discontinuous-development", "continuous-development", "discontinuous-development"],
    hint: "Look at the shape of each line, not at how high it ends.",
    explanation: "Discontinuous development happens in distinct stages. Skill Y's scores hold level for years and then leap, while Skill X's climb steadily.",
    feedback: [
      "Both views of development expect change. What matters is the pattern, and Skill X's change is gradual.",
      "Skill Y does end higher (80 and 70), but the final score doesn't show whether change came gradually or in stages.",
      "Skill X gains 10 points every year. Steady, gradual growth like this fits continuous development.",
      "Correct: Skill Y stays near 12 to 14, jumps to 45, stays level, and jumps to 80, like steps from stage to stage."
    ]
  },
  {
    id: "q-longitudinal-design-1",
    status: "draft",
    term: "longitudinal-design",
    ced: ["3.1.B"], groups: ["development-themes"],
    difficulty: 2,
    stem: "Dr. Haugen wants to know whether the children who are the most talkative at age 3 are still the most talkative when they are 20. Which plan fits her question best?",
    choices: [
      "In one month, rate 200 people of each age: 3, 10, and 20.",
      "Ask 200 people who are 20 how talkative they were at 3.",
      "Rate one very talkative person at ages 3, 10, and 20.",
      "Rate the same 200 people at ages 3, 10, and 20."
    ],
    answer: 3,
    choiceRefs: ["cross-sectional-design", "survey", "case-study", "longitudinal-design"],
    hint: "Her question is about what becomes of particular children, so think about whom she has to rate more than once.",
    explanation: "Her question is about whether individual children keep their place over time. Only repeated ratings of the same large group can answer it.",
    feedback: [
      "This is a cross-sectional design. It compares age groups quickly, but the 20-year-olds aren't the children she rated at 3.",
      "A survey about the past relies on memory, and few people can remember accurately how they acted at age 3.",
      "This is a case study. It follows someone over time, but one person can't show whether talkative children in general stay that way.",
      "Correct: a longitudinal design follows the same people, so she can see whether each talkative child becomes a talkative adult."
    ]
  },
  {
    id: "q-cross-sectional-design-1",
    status: "draft",
    term: "cross-sectional-design",
    ced: ["3.1.B"], groups: ["development-themes"],
    difficulty: 5,
    stem: "Dr. Falk ran two studies of reasoning. Study 1 tested adults of five different ages, all in the same year. Study 2 tested one group of adults every ten years, from age 30 to age 70. Which of the following best explains why the lines on the graph differ?",
    figure: {
      type: "line",
      title: "Average reasoning scores in two studies",
      alt: "Line graph from age 30 to age 70. Study 1 falls from 60 to 32. Study 2 stays near 60 until age 50 and then falls to 51 at age 70.",
      x: { label: "Age (years)", min: 30, max: 70, step: 10 },
      y: { label: "Average reasoning score", min: 0, max: 80, step: 20 },
      series: [
        { name: "Study 1", points: [[30, 60], [40, 55], [50, 48], [60, 40], [70, 32]] },
        { name: "Study 2", points: [[30, 60], [40, 60], [50, 59], [60, 56], [70, 51]] }
      ]
    },
    choices: [
      "Reasoning drops sharply with age, and only Study 1 could detect it.",
      "The age groups in Study 2 were made up of different people.",
      "The age groups in Study 1 also differed in when they grew up.",
      "The people in Study 1 got tired of being tested so many times."
    ],
    answer: 2,
    choiceRefs: ["cross-sectional-design", "longitudinal-design", "cross-sectional-design", "longitudinal-design"],
    hint: "Work out how the 30-year-olds and the 70-year-olds in Study 1 differ, besides their ages.",
    explanation: "Study 1 was cross-sectional, so its 70-year-olds were different people, born 40 years before its 30-year-olds. Differences between generations, such as years of schooling, can make the drop look steeper than what aging does to the same people.",
    feedback: [
      "Study 2 followed actual people as they aged, and they fell only from 60 to 51, so aging alone doesn't explain Study 1's steep drop.",
      "This has the studies switched. Study 2 followed one group, while Study 1 compared different people at each age.",
      "Correct: in Study 1, the 70-year-olds grew up decades before the 30-year-olds, so schooling and health may explain part of the gap.",
      "Repeated testing is a feature of a longitudinal design, such as Study 2. Each person in Study 1 was tested only once."
    ]
  },
  // physical-development
  {
    id: "q-prenatal-development-1",
    status: "draft",
    term: "prenatal-development",
    ced: ["3.2.A.1"], groups: ["physical-development"],
    difficulty: 1,
    stem: "Four children each have some hearing loss. Whose hearing loss began during prenatal development?",
    choices: [
      "Talia's, after a serious ear infection when she was a month old",
      "Marisol's, after she took a strong medicine when she was 2",
      "Eero's, after his mother caught a virus while she was pregnant",
      "Malik's, after a year of playing loud music through headphones"
    ],
    answer: 2,
    choiceRefs: [null, null, "prenatal-development", null],
    hint: "Put each cause on a timeline that has the child's birth in the middle.",
    explanation: "Prenatal development is the time before birth. Illness during pregnancy can affect how a baby's body and senses form.",
    feedback: [
      "Talia was already born. Early infancy is a time of fast growth, but prenatal development ends at birth.",
      "Marisol's medicine affected her hearing in early childhood, not before birth.",
      "Correct: the virus affected Eero before he was born, while his hearing was still forming.",
      "Loud sound can damage hearing at any age, but this happened long after Malik was born."
    ]
  },
  {
    id: "q-teratogen-1",
    status: "draft",
    term: "teratogen",
    ced: ["3.2.A.1", "0.7"], groups: ["physical-development", "ethics"],
    difficulty: 4,
    stem: "Dr. Obi suspects that a cleaning chemical used in some factories is a teratogen. Which study could ethically test her idea?",
    choices: [
      "Compare babies of workers who did or didn't handle the chemical while pregnant",
      "Randomly assign pregnant volunteers to breathe either the chemical or clean air",
      "Compare babies who did or didn't inherit a certain gene change from their parents",
      "Compare one-year-olds whose homes are or aren't cleaned with the chemical now"
    ],
    answer: 0,
    choiceRefs: ["teratogen", "protection-from-harm", "heredity", null],
    hint: "The right study has to look at the right time in development, and it can't create the danger it is studying.",
    explanation: "A teratogen harms development before birth, so the study must look at contact during pregnancy. Comparing workers whose jobs already differed does this without exposing anyone on purpose.",
    feedback: [
      "Correct: this looks at contact before birth that has already happened, so the study itself puts no one at risk.",
      "This would test the idea well, but exposing pregnancies to a possible danger on purpose breaks the duty to protect people from harm.",
      "This could show the effect of a genetic difference. A teratogen comes from outside the developing baby.",
      "A teratogen acts before birth. This study looks at contact with the chemical a year after birth."
    ]
  },
  {
    id: "q-physical-development-1",
    status: "draft",
    term: "physical-development",
    ced: ["3.2.B.1", "3.2.D.1"], groups: ["physical-development"],
    difficulty: 2,
    stem: "A family clinic keeps notes on how its patients change from year to year. Which note describes physical development?",
    choices: [
      "Tobias, 17, has begun to question what makes a law fair.",
      "Josefina, 72, takes longer to hit the brakes than she did at 50.",
      "Linh, 2, has started to put two words together, as in \"more milk.\"",
      "Rahul, 9, now knows that a squashed ball of dough is no smaller."
    ],
    answer: 1,
    choiceRefs: ["abstract-thinking", "physical-development", "telegraphic-speech", "conservation"],
    hint: "Sort the notes by what changed: the body, thinking, or language. Age doesn't matter.",
    explanation: "Physical development covers changes in the body, brain, and movement at every age, including the slower reactions of later adulthood.",
    feedback: [
      "Tobias is thinking about an abstract idea, which is a change in cognitive development.",
      "Correct: slower reaction time is a change in the body and brain, and physical development continues through adulthood.",
      "Linh's short phrases are telegraphic speech, a step in language development.",
      "Rahul is showing conservation, a change in how he reasons. That is cognitive development."
    ]
  },
  {
    id: "q-fine-motor-coordination-1",
    status: "draft",
    term: "fine-motor-coordination",
    ced: ["3.2.B.1"], groups: ["physical-development"],
    difficulty: 1,
    stem: "Thabo, 4, runs, climbs, and jumps as well as his classmates do. But he has trouble stringing beads, peeling stickers, and turning one page at a time. Which area of development should his therapist work on?",
    choices: ["Object permanence", "Fine motor coordination", "Gross motor coordination", "Depth perception"],
    answer: 1,
    choiceRefs: ["object-permanence", "fine-motor-coordination", "gross-motor-coordination", "depth-perception"],
    hint: "Compare the parts of the body used in the things he does well and the things he finds hard.",
    explanation: "Thabo's large movements are fine. The tasks he finds hard all depend on control of his hands and fingers.",
    feedback: [
      "Object permanence is knowing that hidden things still exist. Nothing is hidden in these tasks.",
      "Correct: beads, stickers, and pages all take small, careful movements of the hands and fingers.",
      "Gross motor coordination uses large muscles, as in running, climbing, and jumping. Thabo already does these well.",
      "Depth perception is judging how far away things are. Trouble with it would probably affect his climbing and jumping too."
    ]
  },
  {
    id: "q-gross-motor-coordination-1",
    status: "draft",
    term: "gross-motor-coordination",
    ced: ["3.2.B.1", "0.3"], groups: ["physical-development", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Amadi randomly assigns 4-year-olds to a daily playground program or to extra story time. She predicts that the playground program will improve gross motor coordination. Which dependent variable should she measure?",
    choices: [
      "How many hours each child spends on the playground",
      "How often each child blinks at a puff of air",
      "How quickly each child can button a shirt",
      "How long each child can hop on one foot"
    ],
    answer: 3,
    choiceRefs: ["independent-variable", "reflex", "fine-motor-coordination", "gross-motor-coordination"],
    hint: "The measure should be a result of the program, and it should depend on the body's large muscles.",
    explanation: "The dependent variable is the outcome she expects to change. Hopping on one foot is a direct measure of large-muscle control.",
    feedback: [
      "Playground time is part of the program that Dr. Amadi controls, not the result that she expects it to change.",
      "Blinking at a puff of air is a reflex. It is automatic and wouldn't show better control of movement.",
      "Buttoning takes small finger movements, so this would measure fine motor coordination.",
      "Correct: hopping depends on control of the large muscles, which is what she expects the program to improve."
    ]
  },
  {
    id: "q-maturation-1",
    status: "draft",
    term: "maturation",
    ced: ["3.2.B.1"], groups: ["physical-development"],
    difficulty: 3,
    stem: "Dr. Bello randomly assigned babies to begin daily stair-climbing practice at either 8 months or 12 months. The early group took ten weeks to learn. The later group took two weeks, and by 15 months both groups climbed equally well. Which conclusion is best supported?",
    choices: [
      "Maturation had made the older babies ready to learn quickly.",
      "Climbing stairs is a reflex that appears at about 12 months.",
      "Early practice gave babies a lasting advantage in climbing.",
      "The early group had missed a critical period for climbing."
    ],
    answer: 0,
    choiceRefs: ["maturation", "reflex", "gross-motor-coordination", "critical-period"],
    hint: "Both groups got practice. Think about what else had happened in the bodies of the group that started later.",
    explanation: "The later group learned five times as fast with the same practice. At 12 months, their muscles and nervous systems had grown enough to be ready for the skill.",
    feedback: [
      "Correct: four more months of biological growth prepared the later group, so they needed much less practice.",
      "A reflex is automatic and unlearned. Even the later group needed two weeks of practice.",
      "The early start helped only for a while. By 15 months, both groups climbed equally well.",
      "A critical period is a window that closes. The early group started sooner, and they did learn to climb."
    ]
  },
  {
    id: "q-reflex-1",
    status: "draft",
    term: "reflex",
    ced: ["3.2.B.2"], groups: ["physical-development"],
    difficulty: 1,
    stem: "When a doctor strokes the bottom of one-day-old Amir's foot, his toes spread apart. His father wonders how he learned to do that so quickly. The movement of Amir's toes is best described as",
    choices: ["a reflex", "a mental symbol", "fine motor coordination", "imprinting"],
    answer: 0,
    choiceRefs: ["reflex", "mental-symbols", "fine-motor-coordination", "imprinting"],
    hint: "Consider whether a one-day-old has had time to practice this or could be doing it on purpose.",
    explanation: "Amir is one day old, so he hasn't learned the movement. It happens automatically when his foot is touched.",
    feedback: [
      "Correct: Amir was born with this automatic response, and seeing it in a newborn suggests that development is on track.",
      "A mental symbol is something used to stand for something else. Amir's movement doesn't stand for anything.",
      "Fine motor coordination is control over small movements and develops over months and years. A newborn's toes don't spread on purpose.",
      "Imprinting is how some young animals become attached to the first moving thing they see. Amir is responding to a touch."
    ]
  },
  {
    id: "q-rooting-reflex-1",
    status: "draft",
    term: "rooting-reflex",
    ced: ["3.2.B.2"], groups: ["physical-development"],
    difficulty: 2,
    stem: "Sabine's two-day-old son is awake and hungry, and she is holding a bottle to his right. Based on the rooting reflex, what should she do to get him to turn toward it?",
    choices: [
      "Gently brush his right cheek with her finger",
      "Hold the bottle where he can see it clearly",
      "Press her finger into the palm of his right hand",
      "Whisper his name close to his right ear"
    ],
    answer: 0,
    choiceRefs: ["rooting-reflex", null, "reflex", "sound-localization"],
    hint: "Think about which kind of stimulus sets off this reflex, and where on the body it has to be.",
    explanation: "In the rooting reflex, a newborn turns toward a touch on the cheek. Touching his right cheek should turn him toward the bottle.",
    feedback: [
      "Correct: a touch on the cheek sets off the rooting reflex, so he should turn to the right with his mouth open.",
      "The rooting reflex is set off by touch, not sight. Seeing the bottle wouldn't set it off.",
      "A touch on the palm sets off a different newborn reflex: he would grip her finger, not turn his head.",
      "He might turn toward a sound, but that is sound localization. The rooting reflex responds to touch."
    ]
  },
  {
    id: "q-visual-cliff-1",
    status: "draft",
    term: "visual-cliff",
    ced: ["3.2.B.3", "0.3"], groups: ["physical-development", "experimental-design"],
    difficulty: 4,
    stem: "Most crawling babies in Dr. Keita's study stop at the edge of the deep side of a visual cliff. She concludes that they see the drop. A colleague says that they may just dislike crawling on glass. Which finding would best answer the colleague?",
    choices: [
      "The same babies stayed off the deep side when a parent called.",
      "The same babies crawled across the glass on the shallow side.",
      "The same babies had been crawling for at least a month.",
      "The same babies stopped at the deep side again a week later."
    ],
    answer: 1,
    choiceRefs: ["visual-cliff", "visual-cliff", "gross-motor-coordination", "replication"],
    hint: "Look for a finding that would be surprising if the colleague were right.",
    explanation: "The two sides of a visual cliff have the same glass and differ only in how far down the floor appears to be. Babies who cross the shallow side don't mind the glass, so they must be reacting to depth.",
    feedback: [
      "This shows how strongly they avoided the deep side, but dislike of glass could explain it as well as seeing the drop.",
      "Correct: both sides are covered with glass, so only the apparent drop can explain why they stopped at the deep side.",
      "Crawling experience shows that they were able to cross. It doesn't show why they chose not to.",
      "Repeating the result shows that it is consistent. It doesn't show whether the glass or the drop was the reason."
    ]
  },
  {
    id: "q-critical-period-1",
    status: "draft",
    term: "critical-period",
    ced: ["3.2.B.4"], groups: ["physical-development"],
    difficulty: 3,
    stem: "Young birds of one species learn their song from adults. Dr. Vidal kept some of them from hearing any song for their first 60 days. After that, they heard adults sing every day for years, but they never learned the song. For this skill, the first 60 days are best described as",
    choices: ["a period of imprinting", "a sensitive period", "a critical period", "a growth spurt"],
    answer: 2,
    choiceRefs: ["imprinting", "sensitive-period", "critical-period", "growth-spurt"],
    hint: "Pay attention to what years of hearing the song did for these birds.",
    explanation: "The birds had plenty of chances to learn after day 60, but it was too late. The experience had to come within the first 60 days.",
    feedback: [
      "Imprinting is forming an attachment to the first moving thing seen after birth. These birds missed out on learning a skill.",
      "In a sensitive period, learning is easier but still possible later. These birds couldn't learn the song even with years of exposure.",
      "Correct: without the experience in that window, the birds could never learn the song.",
      "A growth spurt is a rapid gain in height and weight in early adolescence. The study is about learning, not body size."
    ]
  },
  {
    id: "q-sensitive-period-1",
    status: "draft",
    term: "sensitive-period",
    ced: ["3.2.B.4"], groups: ["physical-development"],
    difficulty: 4,
    stem: "Which finding would best support calling childhood a sensitive period, rather than a critical period, for learning a second language?",
    choices: [
      "People who start as adults become fluent as easily as people who start as children.",
      "People who start as children often become fluent and speak without an accent.",
      "People who start as adults cannot become fluent, no matter how long they study.",
      "People who start as adults can become fluent, but it usually takes more effort."
    ],
    answer: 3,
    choiceRefs: [null, "sensitive-period", "critical-period", "sensitive-period"],
    hint: "Both kinds of period predict that children learn well. Think about where the two predictions differ.",
    explanation: "The two ideas disagree about what happens after the window. If adults can still become fluent, though with more effort, the window makes learning easier but isn't required.",
    feedback: [
      "If age made no difference, there would be no special period of either kind.",
      "This is true, but both kinds of period predict it. It says nothing about whether learning is still possible later.",
      "This would point to a critical period, a window that closes for good.",
      "Correct: learning is easier in childhood but still possible later, which is what sets a sensitive period apart from a critical one."
    ]
  },
  {
    id: "q-imprinting-1",
    status: "draft",
    term: "imprinting",
    ced: ["3.2.B.4"], groups: ["physical-development"],
    difficulty: 2,
    stem: "At a wildlife center, workers wear crane costumes whenever they are near newly hatched cranes, which will later be released to live with a wild flock. Which of the following best explains why the workers wear the costumes?",
    choices: [
      "They want the chicks to go through maturation faster.",
      "They want the chicks to imprint on cranes and not on people.",
      "They want the chicks to have a longer sensitive period.",
      "They want the chicks to develop depth perception."
    ],
    answer: 1,
    choiceRefs: ["maturation", "imprinting", "sensitive-period", "depth-perception"],
    hint: "Think about how the chicks will behave toward the first thing they see moving around them.",
    explanation: "Young cranes form a strong attachment to the first moving thing they see. If that were a person, they might follow people instead of joining a wild flock.",
    feedback: [
      "Maturation is biological growth that unfolds on its own schedule. What the workers wear won't speed it up.",
      "Correct: the chicks will attach to and follow what they first see moving, so it should look like a crane.",
      "A sensitive period is a time when learning comes easily. A costume can't make that time longer.",
      "Depth perception is judging distance. The chicks don't need to see a crane shape to develop it."
    ]
  },
  {
    id: "q-growth-spurt-1",
    status: "draft",
    term: "growth-spurt",
    ced: ["3.2.C.1"], groups: ["physical-development"],
    difficulty: 4,
    stem: "The graph shows how much height two friends gained each year from age 8 to age 16. Which conclusion is best supported?",
    figure: {
      type: "line",
      title: "Height gained each year by two friends",
      alt: "Line graph from age 8 to age 16. Person X's yearly gain rises from 5.5 cm to a peak of 9 cm at age 11 and falls to 0.5 cm by 16. Person Y's stays near 5 cm until 11, peaks at 10 cm at age 13, and falls to 2 cm by 16.",
      x: { label: "Age (years)", min: 8, max: 16, step: 1 },
      y: { label: "Height gained (cm per year)", min: 0, max: 12, step: 2 },
      series: [
        { name: "Person X", points: [[8, 5.5], [9, 6], [10, 7.5], [11, 9], [12, 6.5], [13, 4], [14, 2], [15, 1], [16, 0.5]] },
        { name: "Person Y", points: [[8, 5.5], [9, 5], [10, 5], [11, 5.5], [12, 7], [13, 10], [14, 7.5], [15, 4.5], [16, 2]] }
      ]
    },
    choices: [
      "Person X got shorter after 11, once the growth spurt had peaked.",
      "Person X was taller than Person Y at every age up to 11.",
      "Person X's growth spurt peaked about two years before Person Y's.",
      "Person X most likely reached puberty later than Person Y."
    ],
    answer: 2,
    choiceRefs: ["growth-spurt", null, "growth-spurt", "puberty"],
    hint: "Check what the vertical axis measures before you compare the lines.",
    explanation: "The lines show growth per year, so each peak marks the fastest growth. Person X's peak comes at 11 and Person Y's at 13, a normal difference in timing.",
    feedback: [
      "A falling line here means slower growth. Person X still gained 6.5 cm at age 12.",
      "The graph shows height gained, not height. Person Y could have been taller all along while growing more slowly.",
      "Correct: Person X's yearly gain is largest at 11 (9 cm), and Person Y's is largest at 13 (10 cm).",
      "The growth spurt comes with puberty. Person X's peak came about two years earlier, so Person X most likely reached puberty first."
    ]
  },
  {
    id: "q-puberty-1",
    status: "draft",
    term: "puberty",
    ced: ["3.2.C.1", "0.2"], groups: ["physical-development", "research-methods"],
    difficulty: 3,
    stem: "Dr. Kone wants to know whether puberty tends to come at a younger age now than it did in 1900. Which information, collected for both times, would be the best measure for her study?",
    choices: [
      "The ages at which girls had their first periods",
      "The ages at which young people usually married",
      "The ages at which children could run and jump",
      "The ages at which teens could reason abstractly"
    ],
    answer: 0,
    choiceRefs: ["puberty", "social-clock", "gross-motor-coordination", "abstract-thinking"],
    hint: "Sort the choices by the kind of change: in the body, in thinking, or in customs. If more than one is about the body, think about when each happens.",
    explanation: "Puberty is a biological change that makes reproduction possible. The age at first period is a direct, countable sign of when it happens.",
    feedback: [
      "Correct: a first period is a clear sign that the body is becoming able to reproduce, so its timing tracks the timing of puberty.",
      "The usual age for marriage reflects a culture's social clock. It can shift without any change in the body.",
      "Running and jumping are gross motor skills that develop in early childhood, long before puberty.",
      "Abstract thinking often develops around the same years, but it is a cognitive change, not part of sexual maturation."
    ]
  },
  {
    id: "q-primary-sex-characteristics-1",
    status: "draft",
    term: "primary-sex-characteristics",
    ced: ["3.2.C.1"], groups: ["physical-development"],
    difficulty: 2,
    stem: "In health class, Mr. Paredes lists four changes that can happen during puberty. Which one involves a primary sex characteristic?",
    choices: [
      "The breasts begin to develop.",
      "Hair begins to grow under the arms.",
      "The voice becomes noticeably deeper.",
      "The ovaries begin to release eggs."
    ],
    answer: 3,
    choiceRefs: ["secondary-sex-characteristics", "secondary-sex-characteristics", "secondary-sex-characteristics", "primary-sex-characteristics"],
    hint: "Three of these changes are the same kind of characteristic. Think about what \"primary\" means here and which one is different.",
    explanation: "Primary sex characteristics are the structures that make reproduction possible, such as the ovaries. The other changes are signs of puberty but aren't needed to reproduce.",
    feedback: [
      "Breasts are a secondary sex characteristic. They develop at puberty but aren't needed for reproduction itself.",
      "Underarm hair appears at puberty, but it has no role in reproduction, so it isn't a primary characteristic.",
      "A deeper voice is a secondary sex characteristic. It has no role in reproduction.",
      "Correct: the ovaries are directly involved in reproduction, which makes them a primary sex characteristic."
    ]
  },
  {
    id: "q-secondary-sex-characteristics-1",
    status: "draft",
    term: "secondary-sex-characteristics",
    ced: ["3.2.C.1"], groups: ["physical-development"],
    difficulty: 3,
    stem: "Kenneth's health textbook lists a beard as a secondary sex characteristic. He thinks that it should be primary, because hormones released during puberty play a part in both beard growth and the maturing of the testes. Which of the following best supports the textbook?",
    choices: [
      "A beard has no direct role in reproduction.",
      "A beard appears after the testes have matured.",
      "A beard is thicker in some people than in others.",
      "A beard grows without any help from hormones."
    ],
    answer: 0,
    choiceRefs: ["secondary-sex-characteristics", "secondary-sex-characteristics", null, "hormone"],
    hint: "\"Primary\" and \"secondary\" aren't about timing or cause. Think about what each trait does.",
    explanation: "Kenneth is right that hormones play a part in both, but that isn't how the traits are sorted. The testes are needed for reproduction, and a beard is not.",
    feedback: [
      "Correct: a trait is secondary when it develops at puberty but isn't needed for reproduction, whatever hormones cause it.",
      "\"Secondary\" doesn't mean second in time. The two kinds of traits are sorted by their role in reproduction.",
      "This is true, but primary characteristics vary from person to person too, so it doesn't separate the two kinds.",
      "Kenneth has this part right: hormones do cause beard growth. They affect both kinds of characteristics."
    ]
  },
  {
    id: "q-menarche-1",
    status: "draft",
    term: "menarche",
    ced: ["3.2.C.1", "0.5"], groups: ["physical-development", "statistics"],
    difficulty: 3,
    stem: "Dr. Popov found that the average age at menarche in one country was 14.6 in 1900 and 12.6 in 2000. Children's diets also improved over those years. Which conclusion is best supported?",
    choices: [
      "Girls in 2000 tended to have their first periods at a younger age.",
      "Women in 2000 tended to stop having periods at a younger age.",
      "Better diets were the reason that the average age went down.",
      "By 2000, nearly every girl reached menarche before age 13."
    ],
    answer: 0,
    choiceRefs: ["menarche", "menopause", "correlation-does-not-equal-causation", "menarche"],
    hint: "Be sure which milestone was measured, and then claim only what the averages show.",
    explanation: "Menarche is the first menstrual period. The averages show that it tended to come earlier in 2000, but they don't show why or describe every girl.",
    feedback: [
      "Correct: menarche is a girl's first period, and its average age fell by two years.",
      "The end of menstruation is menopause, which usually comes around age 50, not in the early teens.",
      "Diet may play a part, but other things also changed in those 100 years. Two changes happening together don't prove a cause.",
      "An average of 12.6 means that many girls were younger and many were older. It doesn't set a limit."
    ]
  },
  {
    id: "q-spermarche-1",
    status: "draft",
    term: "spermarche",
    ced: ["3.2.C.1"], groups: ["physical-development"],
    difficulty: 3,
    stem: "Which statement most accurately compares spermarche and menarche?",
    choices: [
      "Spermarche depends on hormones, and menarche does not.",
      "Both are signs that the body is becoming able to reproduce.",
      "Both happen at the same age in nearly all healthy teens.",
      "Spermarche begins reproductive ability, and menarche ends it."
    ],
    answer: 1,
    choiceRefs: ["hormone", "spermarche", "maturation", "menopause"],
    hint: "Decide what stage of life each milestone belongs to and what it shows about the body.",
    explanation: "Spermarche is a boy's first ejaculation, and menarche is a girl's first period. Each shows that puberty is bringing about reproductive ability.",
    feedback: [
      "Hormones released during puberty lead to both milestones.",
      "Correct: a first ejaculation and a first period are both milestones of puberty, when reproductive ability develops.",
      "Milestones tend to come in a similar order, but their timing varies a good deal from one healthy person to another.",
      "Menopause is the end of menstruation and the ability to become pregnant. Menarche is the first period."
    ]
  },
  {
    id: "q-adulthood-1",
    status: "draft",
    term: "adulthood",
    ced: ["3.2.D.1"], groups: ["physical-development"],
    difficulty: 4,
    stem: "Dr. Mbatha measured how quickly people pressed a button after a light came on. The graph shows the average for each age and the averages of the fastest and slowest quarters. Which conclusion about adulthood best fits the graph?",
    figure: {
      type: "line",
      title: "Reaction time at different ages",
      alt: "Line graph from age 20 to age 80. All three lines are nearly flat until age 40 and then rise. The fastest quarter goes from 240 to 300 milliseconds, the average from 270 to 395, and the slowest quarter from 300 to 510.",
      x: { label: "Age (years)", min: 20, max: 80, step: 10 },
      y: { label: "Reaction time (milliseconds)", min: 0, max: 600, step: 100 },
      series: [
        { name: "Slowest quarter", points: [[20, 300], [30, 300], [40, 310], [50, 335], [60, 380], [70, 440], [80, 510]] },
        { name: "Average", points: [[20, 270], [30, 270], [40, 275], [50, 290], [60, 315], [70, 350], [80, 395]] },
        { name: "Fastest quarter", points: [[20, 240], [30, 240], [40, 245], [50, 255], [60, 265], [70, 280], [80, 300]] }
      ]
    },
    choices: [
      "Reaction time slows by about the same amount in everyone, starting at age 20.",
      "Reaction time holds fairly steady and then slows, more in some people than in others.",
      "Reaction time slows mainly because crystallized intelligence declines with age.",
      "Reaction time starts to slow only after age 70, and only in the slowest quarter."
    ],
    answer: 1,
    choiceRefs: ["adulthood", "adulthood", "crystallized-intelligence", "adulthood"],
    hint: "Remember that more milliseconds means a slower response. Then look at when the lines rise and how far apart they get.",
    explanation: "All three lines are nearly flat in early adulthood and rise later. They also spread apart, which shows that the decline varies from person to person.",
    feedback: [
      "The lines are nearly flat until 40, and the changes differ: by 80, the slowest quarter gains 210 milliseconds and the fastest only 60.",
      "Correct: the average barely changes from 20 to 40, then rises, and by 80 the slowest quarter (510) is far above the fastest (300).",
      "Crystallized intelligence, or stored knowledge, tends to stay stable or grow with age. The graph doesn't show what causes the slowing, either.",
      "The average has already risen from 275 at age 40 to 315 at age 60, and even the fastest quarter slows somewhat."
    ]
  },
  {
    id: "q-menopause-1",
    status: "draft",
    term: "menopause",
    ced: ["3.2.D.1"], groups: ["physical-development"],
    difficulty: 2,
    stem: "Harriet, 52, had her last period 14 months ago. Her doctor runs tests, finds no illness, and says that this is a normal change for her age. Which statement about Harriet is most accurate?",
    choices: [
      "She has reached menopause, so she can no longer become pregnant naturally.",
      "She has reached menarche, so her reproductive ability has just begun.",
      "She has reached menopause, so her memory and reasoning will soon fade.",
      "She has reached menarche, so her periods will return in a year or two."
    ],
    answer: 0,
    choiceRefs: ["menopause", "menarche", "dementia", "menarche"],
    hint: "Think about which milestone comes at the end of the reproductive years, and exactly which ability it affects.",
    explanation: "Harriet is in her early fifties, and her periods have stopped for more than a year without any illness. This is the normal end of reproductive ability.",
    feedback: [
      "Correct: when periods end for good, usually around age 50, the ability to become pregnant ends too.",
      "Menarche marks the start of menstruation in adolescence. At 52, Harriet is at the other end of her reproductive years.",
      "Menopause is a change in reproductive ability. It isn't a sign of dementia or of a sudden loss of thinking skills.",
      "Menarche is a girl's first period, usually in the early teens. Harriet's periods have ended."
    ]
  },
  // cognitive-development
  {
    id: "q-sensorimotor-stage-1",
    status: "draft",
    term: "sensorimotor-stage",
    ced: ["3.4.A.1.i"], groups: ["cognitive-development"],
    difficulty: 1,
    stem: "Jia's baby brother picks up a wooden spoon, bangs it on his tray, chews the handle, and drops it over the side again and again, watching it fall each time. He doesn't use any words yet. Which of Piaget's stages is he most likely in?",
    choices: ["Formal operational", "Preoperational", "Concrete operational", "Sensorimotor"],
    answer: 3,
    choiceRefs: ["formal-operational-stage", "preoperational-stage", "concrete-operational-stage", "sensorimotor-stage"],
    hint: "Notice what he is using to learn about the spoon.",
    explanation: "He has no words yet and is learning about the spoon entirely through his senses and movements.",
    feedback: [
      "In the formal operational stage, people think about abstract ideas and possibilities. He is exploring one real object.",
      "In the preoperational stage, a child uses words and symbols, and might pretend that the spoon is a microphone. He isn't doing that yet.",
      "In the concrete operational stage, children reason logically about real things, such as sorting spoons by size.",
      "Correct: he is finding out what a spoon does by grabbing, chewing, dropping, and watching it."
    ]
  },
  {
    id: "q-object-permanence-1",
    status: "draft",
    term: "object-permanence",
    ced: ["3.4.A.1.i"], groups: ["cognitive-development"],
    difficulty: 5,
    stem: "When Dr. Phiri covers a toy with a cloth, the 5-month-olds in her study don't try to get it. She concludes that they lack object permanence. Which finding would most weaken her conclusion?",
    choices: [
      "They pull off the cloth and grab the toy by the time they are 10 months old.",
      "They stare in surprise when the cloth is lifted and the toy is gone.",
      "They turn to other toys as soon as the cloth covers the first one.",
      "They reach out and grab the toy quickly when it isn't covered."
    ],
    answer: 1,
    choiceRefs: ["object-permanence", "object-permanence", "object-permanence", "fine-motor-coordination"],
    hint: "Look for a sign that the babies still had the hidden toy in mind.",
    explanation: "Dr. Phiri assumes that babies who don't search don't know that the toy exists. Surprise at its absence suggests that they do know, even though they didn't search for it.",
    feedback: [
      "This fits her view that object permanence develops over the first year. It doesn't show what they knew at 5 months.",
      "Correct: surprise suggests that they expected the toy to be there. They may know that it exists but be unable to remove the cloth.",
      "This supports her. It looks as if the toy is out of mind once it is out of sight.",
      "This supports her. If they can reach and they want the toy, then hiding it seems to be what stops them."
    ]
  },
  {
    id: "q-preoperational-stage-1",
    status: "draft",
    term: "preoperational-stage",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 2,
    stem: "Santino spreads his ten pennies into a long row and announces that now he has more money. Then he picks up a leaf, says that it is a ticket to the moon, and \"buys\" it from his sister with a penny. Which of Piaget's stages is he most likely in?",
    choices: ["Sensorimotor", "Concrete operational", "Preoperational", "Formal operational"],
    answer: 2,
    choiceRefs: ["sensorimotor-stage", "concrete-operational-stage", "preoperational-stage", "formal-operational-stage"],
    hint: "Consider both what he can do with the leaf and what he gets wrong about the pennies.",
    explanation: "Santino pretends and uses symbols, but he doesn't yet reason logically about number. That mix of skills and mistakes points to one stage.",
    feedback: [
      "In the sensorimotor stage, babies learn through their senses and actions. Santino already talks and uses one thing to stand for another.",
      "In the concrete operational stage, he would know that spreading the pennies out doesn't change how many there are.",
      "Correct: he can let a leaf stand for a ticket, but he is fooled by how long the row of pennies looks.",
      "In the formal operational stage, people reason about abstract ideas. Santino isn't yet logical about real pennies."
    ]
  },
  {
    id: "q-mental-symbols-1",
    status: "draft",
    term: "mental-symbols",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 2,
    stem: "Rhea, 4, taped three paper circles to the refrigerator: a red one for herself, a blue one for her brother, and a green one for the dog. When the dog goes to the vet, she moves the green circle to the door. Her use of the circles best shows that she can use",
    choices: ["mental symbols", "reversibility", "systematic thinking", "conservation"],
    answer: 0,
    choiceRefs: ["mental-symbols", "reversibility", "systematic-thinking", "conservation"],
    hint: "Think about what the green circle means to her.",
    explanation: "Rhea lets a green circle represent the dog and moves it to show where the dog has gone.",
    feedback: [
      "Correct: each circle stands for someone, even though a circle looks nothing like a dog.",
      "Reversibility is mentally undoing an action. Rhea moves a circle, but nothing shows her thinking the move through backward.",
      "Systematic thinking is testing possibilities one at a time. Rhea isn't trying to solve a problem.",
      "Conservation is knowing that an amount stays the same when its shape or arrangement changes. Rhea isn't judging amounts."
    ]
  },
  {
    id: "q-pretend-play-1",
    status: "draft",
    term: "pretend-play",
    ced: ["3.4.A.1.ii", "3.6.A.4.i"], groups: ["cognitive-development", "social-contexts"],
    difficulty: 1,
    stem: "At preschool, Zuri wraps a leaf around a doll's arm. \"The doctor says to rest,\" she tells the doll. Her friend Beckett holds a block to his ear and says that he is calling an ambulance. What are the children doing?",
    choices: ["Overgeneralization", "Parallel play", "Pretend play", "Conservation"],
    answer: 2,
    choiceRefs: ["overgeneralization-of-language-rules", "parallel-play", "pretend-play", "conservation"],
    hint: "Look at how they are using the leaf and the block.",
    explanation: "The children take on roles in an imaginary emergency, and everyday objects stand for a bandage and a phone.",
    feedback: [
      "Overgeneralization is using a grammar rule on words that don't follow it. Their sentences have no mistakes like that.",
      "In parallel play, children play side by side without playing together. Zuri and Beckett share one story.",
      "Correct: they are acting out roles, with a leaf as a bandage and a block as a phone.",
      "Conservation is knowing that an amount stays the same when its shape changes. The children aren't comparing amounts."
    ]
  },
  {
    id: "q-conservation-1",
    status: "draft",
    term: "conservation",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Esra and her brother have equal slabs of fudge. Their father cuts her brother's slab into six pieces and spreads them out until they cover his plate. \"We still have the same,\" says Esra, \"because you didn't give him any extra.\" Esra's comment best shows her understanding of",
    choices: ["reversibility", "conservation", "egocentrism", "object permanence"],
    answer: 1,
    choiceRefs: ["reversibility", "conservation", "egocentrism", "object-permanence"],
    hint: "Focus on the reason that she gives, not just on her answer.",
    explanation: "Her brother's fudge looks like more once it covers the plate. Esra isn't fooled, because she knows that nothing was added.",
    feedback: [
      "Reversibility would mean undoing the change in her mind, such as \"You could push the pieces back together.\" Her reason is that nothing was added.",
      "Correct: she knows that cutting and spreading out the fudge doesn't change how much there is.",
      "Egocentrism is trouble taking someone else's point of view. Esra is judging an amount, not a viewpoint.",
      "Object permanence is knowing that things exist when they are out of sight. All of the fudge is in plain view."
    ]
  },
  {
    id: "q-reversibility-1",
    status: "draft",
    term: "reversibility",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Enzo, 4, watches his aunt fold a sheet of paper into a boat, one step at a time. When she asks how they could get the flat sheet back, he says, \"We can't. We need new paper.\" Enzo is having trouble with",
    choices: ["reversibility", "theory of mind", "conservation", "object permanence"],
    answer: 0,
    choiceRefs: ["reversibility", "theory-of-mind", "conservation", "object-permanence"],
    hint: "Think about what he would have to imagine to answer his aunt correctly.",
    explanation: "Enzo saw every fold, but he doesn't see that the same steps could be undone to return to the start.",
    feedback: [
      "Correct: he can't run the folding backward in his mind to get back to the flat sheet.",
      "Theory of mind is understanding that others have their own beliefs. The question was about the paper, not about anyone's thoughts.",
      "Conservation is knowing that an amount stays the same when its shape changes. His aunt asked about undoing the folds, not about how much paper there is.",
      "Object permanence is knowing that things exist when they are out of sight. The boat is right in front of him."
    ]
  },
  {
    id: "q-animism-1",
    status: "draft",
    term: "animism",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 1,
    stem: "Lucas, 4, won't let his mother throw away his old rain boots. \"They'll be lonely in the trash,\" he says, close to tears. Lucas's worry best illustrates",
    choices: ["animism", "conservation", "separation anxiety", "object permanence"],
    answer: 0,
    choiceRefs: ["animism", "conservation", "separation-anxiety", "object-permanence"],
    hint: "Ask what Lucas believes about the boots.",
    explanation: "Boots can't be lonely. Lucas sincerely gives feelings to something that isn't alive, which is common in early childhood.",
    feedback: [
      "Correct: he believes that his boots, which aren't alive, can feel lonely.",
      "Conservation is knowing that an amount stays the same when its shape changes. No amount is involved here.",
      "Separation anxiety is a child's own distress at being apart from a caregiver. Lucas is worried for the boots.",
      "Object permanence is knowing that things exist when they are out of sight. His worry is about the boots' feelings."
    ]
  },
  {
    id: "q-egocentrism-1",
    status: "draft",
    term: "egocentrism",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Felix, 3, sits across the table from his grandfather and holds up a picture book with the pictures facing himself. \"What animal is this?\" he asks, and he is puzzled when his grandfather can't say. Felix's behavior best illustrates",
    choices: ["adolescent egocentrism", "egocentrism", "animism", "a lack of object permanence"],
    answer: 1,
    choiceRefs: ["adolescent-egocentrism", "egocentrism", "animism", "object-permanence"],
    hint: "Imagine the scene from the grandfather's chair.",
    explanation: "Felix can see the animal, so he expects his grandfather to see it too. He isn't yet able to consider what the book looks like from the other side.",
    feedback: [
      "Adolescent egocentrism is a teenager's heightened focus on being watched or being unique. Felix is 3 and can't yet picture another view.",
      "Correct: he assumes that his grandfather sees what he sees, though his grandfather is looking at the cover.",
      "Animism is believing that nonliving things have feelings or intentions. Felix doesn't say that about the book.",
      "Object permanence is knowing that hidden things still exist. Felix knows that the picture is there. He misjudges who can see it."
    ]
  },
  {
    id: "q-theory-of-mind-1",
    status: "draft",
    term: "theory-of-mind",
    ced: ["3.4.A.1.ii"], groups: ["cognitive-development"],
    difficulty: 2,
    stem: "Yosef, 5, hears on the radio that the library is closed today. Then he sees his sister leave with a bag of library books. \"She's going to walk all the way there,\" he tells his father. \"She thinks it's open!\" Yosef's comment best shows",
    choices: ["animism", "theory of mind", "egocentrism", "object permanence"],
    answer: 1,
    choiceRefs: ["animism", "theory-of-mind", "egocentrism", "object-permanence"],
    hint: "Compare what Yosef knows with what he says his sister thinks.",
    explanation: "Yosef knows that the library is closed, yet he can predict what his sister will do from her mistaken belief.",
    feedback: [
      "Animism is giving thoughts or feelings to things that aren't alive. Yosef is describing the thoughts of a person.",
      "Correct: he understands that his sister believes something different from what he knows to be true.",
      "Egocentrism would lead him to assume that she knows what he knows. Yosef realizes that she doesn't.",
      "Object permanence is knowing that things exist when they are out of sight. His comment is about her belief, not about whether the library exists."
    ]
  },
  {
    id: "q-concrete-operational-stage-1",
    status: "draft",
    term: "concrete-operational-stage",
    ced: ["3.4.A.1.iii"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Quinn sorts her rocks by size and then by color, and she knows that spreading them out doesn't change how many she has. Her uncle says, \"Suppose that rocks could float. How would we build things?\" Quinn frowns. \"But rocks sink,\" she says. Which of Piaget's stages is she most likely in?",
    choices: ["Concrete operational", "Preoperational", "Sensorimotor", "Formal operational"],
    answer: 0,
    choiceRefs: ["concrete-operational-stage", "preoperational-stage", "sensorimotor-stage", "formal-operational-stage"],
    hint: "Compare how she handles the real rocks with how she handles her uncle's question.",
    explanation: "Quinn sorts and conserves number, so her thinking about real things is logical. She gets stuck when she is asked to reason from something that isn't true.",
    feedback: [
      "Correct: she is logical about real rocks, but she can't yet reason about a situation that isn't real.",
      "In the preoperational stage, a child would likely think that spreading the rocks out makes more of them.",
      "In the sensorimotor stage, babies learn through their senses and actions, before they can talk about or sort things this way.",
      "In the formal operational stage, she could accept the made-up idea and reason about what would follow from it."
    ]
  },
  {
    id: "q-systematic-thinking-1",
    status: "draft",
    term: "systematic-thinking",
    ced: ["3.4.A.1.iii", "3.4.A.1.iv", "0.3"], groups: ["cognitive-development", "experimental-design"],
    difficulty: 3,
    stem: "Jairo wants to know what makes a toy car roll farther: a steeper ramp, a heavier car, or bigger wheels. Which plan best shows systematic thinking?",
    choices: [
      "Imagine how far the car would roll if it had no weight at all",
      "Pick the biggest wheels, because they worked well on another toy",
      "Change all three at once, and then see whether the car goes farther",
      "Change one of the three, keep the others the same, and repeat for each"
    ],
    answer: 3,
    choiceRefs: ["hypothetical-thinking", "heuristics", "confounding-variable", "systematic-thinking"],
    hint: "After each trial, would Jairo know exactly why the distance changed?",
    explanation: "Systematic thinking works through every possibility in an orderly way. Changing only one thing at a time shows Jairo which of the three matters.",
    feedback: [
      "This is hypothetical thinking. It explores a \"what if\" but doesn't work through the real possibilities.",
      "This is a quick shortcut based on past experience. He would never test the ramp or the weight.",
      "If all three change together, he can't tell which one made the difference. They are confounded.",
      "Correct: testing one possibility at a time lets him see what each change does."
    ]
  },
  {
    id: "q-formal-operational-stage-1",
    status: "draft",
    term: "formal-operational-stage",
    ced: ["3.4.A.1.iv"], groups: ["cognitive-development"],
    difficulty: 4,
    stem: "Marta, 45, is an expert mechanic who reasons logically about any engine in front of her. She has little interest in \"what if\" questions and finds them hard to answer. Her son says, \"By Piaget's theory, every adult is in the formal operational stage, so you are too.\" Which of the following best evaluates his claim?",
    choices: [
      "He is right, because Piaget thought that everyone reaches that stage by age 12.",
      "He is wrong, because Piaget thought that some people never reach that stage.",
      "He is right, because logical thinking about real things begins in that stage.",
      "He is wrong, because logical thinking begins only in the stage after that one."
    ],
    answer: 1,
    choiceRefs: ["formal-operational-stage", "formal-operational-stage", "concrete-operational-stage", null],
    hint: "Recall what Piaget said about how many people get to his last stage, and what new kind of thinking it brings.",
    explanation: "The son assumes that all adults reach the final stage. Piaget didn't think so, and Marta's skill with real engines shows concrete logic, not hypothetical thinking.",
    feedback: [
      "Age 12 is about when the stage can begin. Piaget didn't claim that everyone reaches it.",
      "Correct: Piaget proposed that not everyone achieves formal operational thinking, so age alone doesn't settle it.",
      "Logical thinking about real things, such as engines, begins in the concrete operational stage.",
      "There is no stage after formal operations in Piaget's theory, and logical thinking about real things begins before it."
    ]
  },
  {
    id: "q-abstract-thinking-1",
    status: "draft",
    term: "abstract-thinking",
    ced: ["3.4.A.1.iv"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Shreya and her friends spend lunch discussing what loyalty really is, how it differs from honesty, and which of the two matters more. A few years ago, they would have said only that loyalty means \"being nice to your friends.\" Their conversation best illustrates",
    choices: ["hypothetical thinking", "systematic thinking", "abstract thinking", "egocentrism"],
    answer: 2,
    choiceRefs: ["hypothetical-thinking", "systematic-thinking", "abstract-thinking", "egocentrism"],
    hint: "Think about what kind of thing loyalty and honesty are.",
    explanation: "The friends are reasoning about loyalty and honesty themselves, not about objects or an imagined situation.",
    feedback: [
      "Hypothetical thinking starts from a \"what if\" that may not be real. The friends are discussing what ideas mean.",
      "Systematic thinking is testing possibilities one at a time to solve a problem. The friends aren't running any tests.",
      "Correct: loyalty and honesty are ideas that can't be seen or touched, and the friends can compare them as ideas.",
      "Egocentrism is trouble seeing another person's point of view. Nothing here shows a friend failing to do that."
    ]
  },
  {
    id: "q-hypothetical-thinking-1",
    status: "draft",
    term: "hypothetical-thinking",
    ced: ["3.4.A.1.iv"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Dr. Leclerc is choosing one question for an interview that will measure teenagers' hypothetical thinking. Which question should she use?",
    choices: [
      "\"What is the difference between justice and revenge?\"",
      "\"Which of these three switches turns on the light?\"",
      "\"If 8 + 5 = 13, what does 13 - 5 equal?\"",
      "\"If gravity were half as strong, how would basketball change?\""
    ],
    answer: 3,
    choiceRefs: ["abstract-thinking", "systematic-thinking", "reversibility", "hypothetical-thinking"],
    hint: "The word \"if\" isn't enough. Think about what a teenager would have to do mentally to answer each question.",
    explanation: "Gravity isn't half as strong, so the question can be answered only by reasoning from an imagined possibility.",
    feedback: [
      "This would measure abstract thinking: it asks about the meaning of ideas, not about an imagined situation.",
      "This would measure systematic thinking: the way to answer is to test the switches one at a time.",
      "This has an \"if,\" but the fact is real. Undoing the addition takes reversibility, which younger children can manage.",
      "Correct: to answer, a teenager has to accept a situation that isn't real and reason about what would follow."
    ]
  },
  {
    id: "q-scaffolding-1",
    status: "draft",
    term: "scaffolding",
    ced: ["3.4.A.2"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "The first time they bake bread, Otis measures and kneads alongside his granddaughter. The next week, he only reminds her of each step. By the fourth week, he sits nearby and speaks up only when she is stuck. Otis's changing role best illustrates",
    choices: ["the zone of proximal development", "maturation", "accommodation", "scaffolding"],
    answer: 3,
    choiceRefs: ["zone-of-proximal-development", "maturation", "accommodation-schema", "scaffolding"],
    hint: "Follow what Otis does from week to week, rather than what his granddaughter can do.",
    explanation: "Otis's help shrinks as his granddaughter's skill grows: first working beside her, then reminding, and finally just standing by.",
    feedback: [
      "The zone of proximal development is the range of tasks she can do with help but not alone. The question is about Otis's help.",
      "Maturation is biological growth that unfolds largely regardless of experience. She improves here through practice with help.",
      "Accommodation is changing a schema to fit new information. That would describe a change in her thinking, not in what Otis does.",
      "Correct: he gives a lot of support at first and takes it away as she becomes able to bake on her own."
    ]
  },
  {
    id: "q-zone-of-proximal-development-1",
    status: "draft",
    term: "zone-of-proximal-development",
    ced: ["3.4.A.2"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Ms. Yeboah gave Remy ten puzzles at each of four levels to do alone, and later ten more at each level with hints. The number he solved:\nLevel 1: 10 alone, 10 with hints\nLevel 2: 9 alone, 10 with hints\nLevel 3: 2 alone, 9 with hints\nLevel 4: 0 alone, 1 with hints\nBased on Vygotsky's zone of proximal development, which level should she use to teach him?",
    choices: ["Level 1", "Level 2", "Level 3", "Level 4"],
    answer: 2,
    choiceRefs: [null, null, "zone-of-proximal-development", null],
    shuffle: false,
    hint: "Look for the level where hints change the result the most.",
    explanation: "The zone of proximal development covers what a learner can't yet do alone but can do with help. For Remy, that is Level 3: 2 solved alone and 9 with hints.",
    feedback: [
      "Remy solves all ten of these alone, so there is nothing for him to learn with help.",
      "Remy already solves nine of these alone, so this level is almost entirely within what he can do by himself.",
      "Correct: he solves only two alone but nine with hints, so this is where help makes the most difference.",
      "Even with hints, Remy solves only one of these. They are still beyond his reach."
    ]
  },
  {
    id: "q-crystallized-intelligence-1",
    status: "draft",
    term: "crystallized-intelligence",
    ced: ["3.4.A.3"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Magnus, a healthy 75-year-old, will take four tests that he also took when he was 25. Based on what is known about crystallized and fluid intelligence, on which test is he most likely to match or beat his earlier score?",
    choices: [
      "Solving new kinds of logic puzzles in a short time",
      "Pressing a button as soon as a light comes on",
      "Explaining the meanings of uncommon words",
      "Finding the rules behind unfamiliar patterns"
    ],
    answer: 2,
    choiceRefs: ["fluid-intelligence", "adulthood", "crystallized-intelligence", "fluid-intelligence"],
    hint: "Ask which test rewards what he has picked up over 50 years.",
    explanation: "Fifty more years of reading and conversation have added to his store of knowledge. The other tests depend on quick responses or on reasoning about something new.",
    feedback: [
      "New puzzles with a time limit take quick reasoning, or fluid intelligence, which tends to decline with age.",
      "This measures reaction time, which tends to slow in later adulthood.",
      "Correct: word knowledge is part of crystallized intelligence, which tends to stay stable or grow through adulthood.",
      "Finding rules in new material takes fluid intelligence, which tends to decline with age."
    ]
  },
  {
    id: "q-fluid-intelligence-1",
    status: "draft",
    term: "fluid-intelligence",
    ced: ["3.4.A.3"], groups: ["cognitive-development"],
    difficulty: 4,
    stem: "Dr. Watanabe followed a group of adults for decades, giving them two tests every ten years. Based on the graph, which test most likely measured fluid intelligence, and what might it have asked people to do?",
    figure: {
      type: "line",
      title: "Average scores on two tests, ages 30 to 80",
      alt: "Line graph from age 30 to age 80. Test X rises slowly from 50 to 60 by age 60 and stays there. Test Y falls from 60 to 35.",
      x: { label: "Age (years)", min: 30, max: 80, step: 10 },
      y: { label: "Average score", min: 0, max: 80, step: 20 },
      series: [
        { name: "Test X", points: [[30, 50], [40, 54], [50, 58], [60, 60], [70, 60], [80, 60]] },
        { name: "Test Y", points: [[30, 60], [40, 57], [50, 53], [60, 48], [70, 42], [80, 35]] }
      ]
    },
    choices: [
      "Test X, to work out the rule in a new pattern",
      "Test Y, to work out the rule in a new pattern",
      "Test Y, to explain what a list of words means",
      "Test X, to explain what a list of words means"
    ],
    answer: 1,
    choiceRefs: ["fluid-intelligence", "fluid-intelligence", "crystallized-intelligence", "crystallized-intelligence"],
    hint: "Take it in two steps: first the line that fits, and then the task that fits.",
    explanation: "Fluid intelligence tends to decline with age, as Test Y's scores do. It is used to solve unfamiliar problems, such as finding the rule in a new pattern.",
    feedback: [
      "The task fits fluid intelligence, but Test X's scores rise from 50 to 60. Fluid intelligence tends to decline.",
      "Correct: Test Y falls from 60 to 35, and reasoning about new problems is the ability that tends to decline.",
      "Test Y does show the decline expected of fluid intelligence, but explaining words draws on stored knowledge, which is crystallized.",
      "Test X's slow rise and a word task both fit crystallized intelligence, not fluid intelligence."
    ]
  },
  {
    id: "q-dementia-1",
    status: "draft",
    term: "dementia",
    ced: ["3.4.A.3"], groups: ["cognitive-development"],
    difficulty: 3,
    stem: "Over two years, Lionel, 79, has gone from forgetting a few names to losing track of conversations, paying the same bills twice, and forgetting how to use his stove. He has had no injury, and he now needs help with meals and money. Which of the following best explains these changes?",
    choices: ["Normal aging", "Encoding failure", "Retrograde amnesia", "Dementia"],
    answer: 3,
    choiceRefs: ["adulthood", "encoding-failure", "retrograde-amnesia", "dementia"],
    hint: "Consider how much the changes affect what he can do each day.",
    explanation: "Lionel's trouble goes well beyond a few lost names. It involves several thinking abilities, keeps getting worse, and interferes with everyday tasks.",
    feedback: [
      "Normal aging can bring slower reactions and a few forgotten names. It doesn't take away the ability to handle meals and money.",
      "Encoding failure means that something never got into memory in the first place. Lionel used his stove for years, so he had learned it.",
      "Retrograde amnesia is loss of memories from before an event such as an injury. Lionel had no injury, and his problems keep growing.",
      "Correct: his memory and thinking have declined so much that he can't manage daily life on his own."
    ]
  },
  // language
  {
    id: "q-language-1",
    status: "draft",
    term: "language",
    ced: ["3.5.A.1"], groups: ["language"],
    difficulty: 5,
    stem: "Dr. Ansah studies a group of meerkats that use one call to warn of hawks and another to warn of snakes. Which additional finding would be the best evidence that their calls form a language?",
    choices: [
      "They combine the calls in new ways to express new ideas.",
      "They use calls that sound nothing like hawks or snakes.",
      "They make the calls correctly without ever being taught.",
      "They all respond to each call in the same way."
    ],
    answer: 0,
    choiceRefs: ["language", null, "instinct", null],
    hint: "Several of these are true of human language. Look for what a fixed set of signals could never do.",
    explanation: "Shared, arbitrary signals are part of language, but many animals have those. What sets language apart is that its parts can be combined to express an unlimited number of ideas.",
    feedback: [
      "Correct: a language is generative. Its symbols can be combined by rules into messages that no one has produced before.",
      "The symbols in a language are arbitrary, but simple signals can be arbitrary too. A set of fixed calls still can't express new ideas.",
      "Unlearned calls would look more like an instinct. People have to learn the words and rules of their language.",
      "A language does have shared meanings, but so do simple signals. Sharing two fixed warnings isn't enough."
    ]
  },
  {
    id: "q-phoneme-1",
    status: "draft",
    term: "phoneme",
    ced: ["3.5.A.1"], groups: ["language"],
    difficulty: 4,
    stem: "Ms. Lindgren asks her first graders to clap once for each phoneme in a word that she says aloud. For which word should they clap three times?",
    choices: ["banana", "box", "ship", "unhelpful"],
    answer: 2,
    choiceRefs: [null, null, "phoneme", "morpheme"],
    hint: "Say each word slowly, and count what you hear rather than what you see.",
    explanation: "Phonemes are units of sound, not letters, syllables, or parts with meaning. \"Ship\" is spelled with four letters but has only three sounds.",
    feedback: [
      "\"Banana\" has three syllables, but each syllable has two sounds, for a total of six.",
      "\"Box\" has three letters but four sounds: \"b,\" \"o,\" \"k,\" and \"s.\" The letter \"x\" stands for two sounds.",
      "Correct: \"ship\" has three sounds: \"sh,\" \"i,\" and \"p.\" The letters \"sh\" stand for a single sound.",
      "\"Unhelpful\" has three morphemes (\"un-,\" \"help,\" and \"-ful\"), which are units of meaning. It has many more than three sounds."
    ]
  },
  {
    id: "q-morpheme-1",
    status: "draft",
    term: "morpheme",
    ced: ["3.5.A.1"], groups: ["language"],
    difficulty: 5,
    stem: "Keiko writes the word \"pen.\" First, she adds a letter to make \"pens.\" Then she goes back to \"pen\" and changes a letter to make \"ten.\" Which statement about her two changes is most accurate?",
    choices: [
      "Only the second adds a morpheme, because \"ten\" is a new word.",
      "Only the first adds a morpheme, because \"-s\" carries meaning.",
      "Both add a morpheme, because both change the word's meaning.",
      "Neither adds a morpheme, because each changes only one sound."
    ],
    answer: 1,
    choiceRefs: ["phoneme", "morpheme", "phoneme", "phoneme"],
    hint: "Count the parts of each new word that have a meaning of their own.",
    explanation: "\"Pens\" has two meaningful parts, \"pen\" and \"-s.\" Changing \"p\" to \"t\" swaps one sound for another, and the result still has one meaningful part.",
    feedback: [
      "\"Ten\" is a new word, but it is still a single unit of meaning, like \"pen.\" She swapped one phoneme for another.",
      "Correct: \"-s\" means more than one, so \"pens\" has two morphemes. \"Ten\" still has just one.",
      "Both change the meaning, but \"ten\" doesn't have an added part. Swapping a phoneme can change meaning without adding a morpheme.",
      "A morpheme can be as short as one sound. The \"-s\" in \"pens\" carries its own meaning: more than one."
    ]
  },
  {
    id: "q-semantics-1",
    status: "draft",
    term: "semantics",
    ced: ["3.5.A.1"], groups: ["language"],
    difficulty: 2,
    stem: "Sana, who is learning English, gets a text from her roommate: \"I'm going to run a bath.\" Sana recognizes every word, and she can tell that the sentence is in the right order. But she wonders why anyone would jog through a bathtub. Which part of English is giving her trouble?",
    choices: ["Phonemes", "Word endings", "Syntax", "Semantics"],
    answer: 3,
    choiceRefs: ["phoneme", "morpheme", "syntax", "semantics"],
    hint: "Figure out what she misunderstood: the sounds, the order, or the meaning.",
    explanation: "\"Run\" can mean to jog or to fill with water. Sana has the words and their order right but gets the wrong meaning in this sentence.",
    feedback: [
      "Phonemes are the sounds of a language. Sana is reading a text, and she has no trouble recognizing the words.",
      "Endings such as \"-s\" and \"-ed\" are morphemes that add meaning. The word that confuses Sana, \"run,\" has no ending here.",
      "Syntax is the rules for ordering words. Sana can tell that the words are in the right order.",
      "Correct: she has chosen the wrong meaning of \"run\" for this sentence."
    ]
  },
  {
    id: "q-grammar-1",
    status: "draft",
    term: "grammar",
    ced: ["3.5.A.1"], groups: ["language"],
    difficulty: 4,
    stem: "Valentin's talking robot knows thousands of English words, but its sentences have three kinds of mistakes: words in the wrong order (\"Ball the red\"), wrong verb endings (\"They runs\"), and meanings that don't fit (\"The soup is tall\"). Which of the following covers everything that the robot needs to learn?",
    choices: ["Grammar", "Syntax", "Phonemes", "Semantics"],
    answer: 0,
    choiceRefs: ["grammar", "syntax", "phoneme", "semantics"],
    hint: "Check each choice against all three kinds of mistakes, not just one.",
    explanation: "The robot breaks rules of order, word form, and meaning. Only one choice is broad enough to include them all.",
    feedback: [
      "Correct: grammar is the whole system of rules, including the ones for word order, word forms, and meaning.",
      "Syntax would fix \"Ball the red,\" since it covers how words are ordered. It wouldn't tell the robot that soup can't be tall.",
      "Phonemes are a language's sounds. None of the mistakes is about how the robot pronounces its words.",
      "Semantics would fix \"The soup is tall,\" since it covers meaning. It wouldn't put \"Ball the red\" in the right order."
    ]
  },
  {
    id: "q-syntax-1",
    status: "draft",
    term: "syntax",
    ced: ["3.5.A.1", "0.3"], groups: ["language", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Karimi wants to know whether 2-year-olds can use syntax to understand a sentence. Each child will hear one of two sentences and point to the picture that matches it. Which pair of sentences would best test this?",
    choices: [
      "\"The duck pushes the hen\" and \"The hen pushes the duck\"",
      "\"The duck pushes the hen\" and \"The duck pushes the pen\"",
      "\"The duck pushes the hen\" and \"The duck pushes the hens\"",
      "\"The duck pushes the hen\" and \"The duck washes the hen\""
    ],
    answer: 0,
    choiceRefs: ["syntax", "phoneme", "morpheme", "semantics"],
    hint: "In the best pair, a child who knew only the individual words would have to guess.",
    explanation: "To test syntax, the sentences should differ in word order and nothing else. The first and second sentences use the same words but swap who is pushing whom.",
    feedback: [
      "Correct: both sentences have exactly the same words, so only word order can tell a child which picture is right.",
      "These differ in one phoneme, so this would test whether a child can hear the difference between \"hen\" and \"pen.\"",
      "These differ in one morpheme, so this would test whether a child knows that \"-s\" means more than one.",
      "Here one word is replaced, so a child could choose the picture from the meaning of \"pushes\" or \"washes\" alone."
    ]
  },
  {
    id: "q-nonverbal-manual-gesture-1",
    status: "draft",
    term: "nonverbal-manual-gesture",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 1,
    stem: "Teodor, 11 months, doesn't say any words yet. When he wants his cup, he looks at his father and opens and closes his hand toward it until his father passes it to him. Teodor is using",
    choices: ["the one-word stage", "the rooting reflex", "babbling", "a nonverbal manual gesture"],
    answer: 3,
    choiceRefs: ["one-word-stage", "rooting-reflex", "babbling", "nonverbal-manual-gesture"],
    hint: "Notice which part of his body is sending the message.",
    explanation: "Teodor looks at his father and moves his hand to ask for the cup. Babies communicate this way before they can talk.",
    feedback: [
      "In the one-word stage, he would say something like \"Cup!\" Teodor doesn't have any words yet.",
      "The rooting reflex is a newborn's automatic turn toward a touch on the cheek. Teodor is asking for something on purpose.",
      "Babbling is making strings of sounds, such as \"ba-ba-ba.\" Teodor is using his hand, not his voice.",
      "Correct: he gets his message across with a hand movement, before he has any words."
    ]
  },
  {
    id: "q-cooing-1",
    status: "draft",
    term: "cooing",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 1,
    stem: "Cora, 3 months old, lies on a blanket and looks up at her father. \"Aaah,\" she says softly, and then \"ooooh.\" Her sounds have no consonants in them. Cora's sounds are an example of",
    choices: ["overgeneralization of language rules", "telegraphic speech", "cooing", "babbling"],
    answer: 2,
    choiceRefs: ["overgeneralization-of-language-rules", "telegraphic-speech", "cooing", "babbling"],
    hint: "The detail about consonants matters.",
    explanation: "Cora is making only soft vowel sounds, the earliest of the speech-like sounds that babies make.",
    feedback: [
      "Overgeneralization is using a grammar rule on an exception, as in \"foots.\" Cora isn't using words or rules yet.",
      "Telegraphic speech is short phrases such as \"want milk,\" which come at around age 2.",
      "Correct: soft, drawn-out vowel sounds are typical of the first months, before babies add consonants.",
      "Babbling joins consonants and vowels, as in \"ba-ba-ba.\" Cora is making only vowel sounds."
    ]
  },
  {
    id: "q-babbling-1",
    status: "draft",
    term: "babbling",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 3,
    stem: "Eliana, 8 months, says \"ma-ma-ma\" to her mother, to the ceiling fan, to her spoon, and to an empty room. Her mother is thrilled and tells everyone that Eliana has said her first word. Eliana's sounds are better described as",
    choices: ["cooing", "the one-word stage", "overgeneralization of language rules", "babbling"],
    answer: 3,
    choiceRefs: ["cooing", "one-word-stage", "overgeneralization-of-language-rules", "babbling"],
    hint: "Consider whether the sound means anything to Eliana.",
    explanation: "Eliana says \"ma-ma-ma\" to everything and to nothing at all. She is practicing the sounds of speech, not naming her mother.",
    feedback: [
      "Cooing is made up of soft vowel sounds, such as \"ooo.\" Eliana's sounds include the consonant \"m.\"",
      "In the one-word stage, a word has a meaning. She would say \"mama\" for her mother and not to an empty room.",
      "This is using a grammar rule on words that are exceptions, as in \"mouses.\" It isn't using one sound for many things.",
      "Correct: she repeats a consonant-vowel sound no matter what is around her, so it doesn't yet mean anything."
    ]
  },
  {
    id: "q-one-word-stage-1",
    status: "draft",
    term: "one-word-stage",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 1,
    stem: "Dr. Aydin's team wrote down what four young children said during a visit to the lab:\nChild A: \"Ga-ga-ga\" (to a blanket, a chair, and the wall)\nChild B: \"Ooooh\" and \"aaah\" (while looking at a light)\nChild C: \"Juice!\" (reaching for a cup) and \"Shoe!\" (holding up a bare foot)\nChild D: \"Doggie go out\" (watching a dog leave)\nWhich child is most likely in the one-word stage?",
    choices: ["Child A", "Child B", "Child C", "Child D"],
    answer: 2,
    choiceRefs: ["babbling", "cooing", "one-word-stage", "telegraphic-speech"],
    shuffle: false,
    hint: "Rule out the children whose sounds don't mean anything, and then compare the two who are left.",
    explanation: "Child C says one meaningful word at a time, and the situation shows that each one stands for a whole request.",
    feedback: [
      "Child A is babbling: repeating a consonant-vowel sound that doesn't stand for anything.",
      "Child B is cooing: making soft vowel sounds, the earliest of these stages.",
      "Correct: each single word does the work of a sentence, such as \"I want juice\" and \"Put on my shoe.\"",
      "Child D is using telegraphic speech: a short phrase of key words, with the small words left out."
    ]
  },
  {
    id: "q-telegraphic-speech-1",
    status: "draft",
    term: "telegraphic-speech",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 2,
    stem: "Dov, 2, has recently begun to use telegraphic speech. He wants his sister to roll a ball to him. What is he most likely to say?",
    choices: ["\"Ball!\"", "\"Sissy, can you roll the ball to me?\"", "\"Sissy roll ball.\"", "\"Ba-ba-ba.\""],
    answer: 2,
    choiceRefs: ["one-word-stage", null, "telegraphic-speech", "babbling"],
    hint: "Think of a message in which every extra word costs money.",
    explanation: "In telegraphic speech, children put together the words that matter most. \"Sissy roll ball\" gives his meaning without any of the small words.",
    feedback: [
      "A single word that stands for a whole request belongs to the one-word stage, which comes just before this one.",
      "This is a complete sentence with all of its small words, which usually comes later in childhood.",
      "Correct: he uses the key noun and verb words and leaves out small ones such as \"the,\" \"to,\" and \"me.\"",
      "This is babbling, a string of sounds without meaning, which begins in the first year."
    ]
  },
  {
    id: "q-overgeneralization-of-language-rules-1",
    status: "draft",
    term: "overgeneralization-of-language-rules",
    ced: ["3.5.B.1"], groups: ["language"],
    difficulty: 3,
    stem: "When she was 2, Nia said \"mice\" and \"broke.\" Now she is 3, and she often says \"mouses\" and \"breaked\" instead. Which of the following best explains the change?",
    choices: [
      "She has gone back to telegraphic speech and is dropping the small words.",
      "She has lost her understanding of what these two words mean.",
      "She has learned some rules and is using them on words that are exceptions.",
      "She has passed the critical period for learning the forms of these words."
    ],
    answer: 2,
    choiceRefs: ["telegraphic-speech", "semantics", "overgeneralization-of-language-rules", "critical-period"],
    hint: "Look at the endings she has added, and think about where she got them.",
    explanation: "At 2, Nia repeated words as she heard them. Now she knows the patterns for plurals and the past tense, so she adds \"-s\" and \"-ed\" even to words that don't follow them.",
    feedback: [
      "Telegraphic speech leaves out small words, as in \"mouse run.\" Nia is adding endings, not leaving out words.",
      "Her meaning is still clear: more than one mouse, and something that broke. Only the forms of the words are wrong.",
      "Correct: she has picked up that \"-s\" makes plurals and \"-ed\" makes the past tense, and she applies both too widely.",
      "Language learning continues well past age 3, and children normally go on to learn these forms."
    ]
  },

  // attachment
  {
    id: "q-parenting-styles-1",
    status: "draft",
    term: "parenting-styles",
    ced: ["3.6.A.2"], groups: ["attachment"],
    difficulty: 5,
    stem: "Dr. Abernathy studied 10-year-olds in two cultural communities. She recorded how each child was being raised and how confident the child felt. Which conclusion about parenting styles is best supported by the graph?",
    figure: {
      type: "bar",
      title: "Children's average confidence, by parenting style",
      alt: "Bar graph of children's average confidence. Community 1: authoritative 8.1, authoritarian 5.6, permissive 6.3. Community 2: authoritative 7.2, authoritarian 7.9, permissive 6.2.",
      x: { label: "Parenting style" },
      y: { label: "Average confidence (1 to 10)", min: 0, max: 10, step: 2 },
      categories: ["Authoritative", "Authoritarian", "Permissive"],
      series: [
        { name: "Community 1", values: [8.1, 5.6, 6.3] },
        { name: "Community 2", values: [7.2, 7.9, 6.2] }
      ],
      showValues: true
    },
    choices: [
      "Warmth combined with firm, explained rules goes with the highest confidence in both communities.",
      "Warmth with few rules goes with the lowest confidence in both communities.",
      "Strict rules without explanations go with the lowest confidence in one community but the highest in the other.",
      "Strict rules without explanations lower children's confidence, whatever the community."
    ],
    answer: 2,
    choiceRefs: ["authoritative-parenting", "permissive-parenting", "authoritarian-parenting", "authoritarian-parenting"],
    hint: "Match each description to a style on the graph, and then check it in both communities.",
    explanation: "Strict rules without explanations describe authoritarian parenting. It goes with the lowest confidence in Community 1 (5.6) but with the highest in Community 2 (7.9), so the pattern differs by culture.",
    feedback: [
      "This is authoritative parenting. It has the highest average in Community 1 (8.1), but in Community 2 authoritarian parenting is higher (7.9 and 7.2).",
      "This is permissive parenting. It has the lowest average in Community 2 (6.2), but in Community 1 authoritarian parenting is lower (5.6 and 6.3).",
      "Correct: this is authoritarian parenting, which goes with the lowest confidence in Community 1 (5.6) but the highest in Community 2 (7.9).",
      "This is authoritarian parenting. Its average is the highest in Community 2 (7.9), and a comparison like this one can't show that a style changes confidence."
    ]
  },
  {
    id: "q-authoritarian-parenting-1",
    status: "draft",
    term: "authoritarian-parenting",
    ced: ["3.6.A.2"], groups: ["attachment"],
    difficulty: 1,
    stem: "Bartosz asks whether he can keep his phone until 9:00 tonight to finish a group project. \"Phones go in the drawer at 8:00,\" says his mother. When he asks why, she takes the phone for the whole weekend for talking back. Her response best reflects which parenting style?",
    choices: ["Authoritarian", "Uninvolved", "Authoritative", "Permissive"],
    answer: 0,
    choiceRefs: ["authoritarian-parenting", "uninvolved-parenting", "authoritative-parenting", "permissive-parenting"],
    hint: "Notice what happens when Bartosz asks for a reason.",
    explanation: "Bartosz's mother holds him to a strict rule, gives no reason for it, and punishes him for asking about it. She is demanding but not responsive.",
    feedback: [
      "Correct: she expects him to obey, and she treats his question as something to punish rather than answer.",
      "An uninvolved parent pays little attention to what a child does. His mother is watching closely and enforcing a rule.",
      "An authoritative parent also sets firm rules, but would explain this one and listen to his reason for wanting more time.",
      "A permissive parent makes few demands and would probably let him keep the phone. His mother enforces a strict rule."
    ]
  },
  {
    id: "q-authoritative-parenting-1",
    status: "draft",
    term: "authoritative-parenting",
    ced: ["3.6.A.2"], groups: ["attachment"],
    difficulty: 2,
    stem: "Four teenagers each came home an hour after curfew. Which parent's response best illustrates authoritative parenting?",
    choices: [
      "A father hugs his son, says that he was worried, and drops the penalty because his son seems upset.",
      "A father hears about it from a neighbor days later and never brings it up with his son.",
      "A father grounds his son for a month and tells him that the reason he was late doesn't matter.",
      "A father hears his son's side, says why the curfew matters, and keeps the penalty they had agreed on."
    ],
    answer: 3,
    choiceRefs: ["permissive-parenting", "uninvolved-parenting", "authoritarian-parenting", "authoritative-parenting"],
    hint: "Look for both firmness and a real conversation.",
    explanation: "The first thing to look for is a rule that is enforced, and the second is a parent who listens and gives reasons. Only one father does both.",
    feedback: [
      "This is permissive parenting. The father is warm, but he doesn't hold his son to the rule.",
      "This is uninvolved parenting. The father neither enforces the rule nor shows much interest in what happened.",
      "This is authoritarian parenting. The father is firm, but he won't listen or discuss the rule.",
      "Correct: he is demanding, because the penalty stands, and also responsive, because he listens and explains."
    ]
  },
  {
    id: "q-permissive-parenting-1",
    status: "draft",
    term: "permissive-parenting",
    ced: ["3.6.A.2"], groups: ["attachment"],
    difficulty: 3,
    stem: "Juno, 9, eats candy for dinner, skips her chores, and picks her own bedtime, often after midnight. Her father knows all about her friends, her favorite songs, and what worried her at school today. His approach best reflects which parenting style?",
    choices: ["Uninvolved", "Permissive", "Authoritarian", "Authoritative"],
    answer: 1,
    choiceRefs: ["uninvolved-parenting", "permissive-parenting", "authoritarian-parenting", "authoritative-parenting"],
    hint: "Two styles involve few rules. Ask what the father's knowledge of Juno's life says about him.",
    explanation: "Juno's father sets almost no limits, but he is warm and closely interested in her life. That interest separates his style from an uninvolved one.",
    feedback: [
      "Uninvolved parents also set few rules, but they show little interest in the child. Juno's father knows her friends, tastes, and worries.",
      "Correct: he makes few demands on Juno, but he pays close attention to her feelings and her day.",
      "Authoritarian parents set strict rules and expect obedience. Juno makes nearly all of her own decisions.",
      "Authoritative parents are warm too, but they also set and enforce rules. Juno has no limits on food, chores, or bedtime."
    ]
  },
  {
    id: "q-uninvolved-parenting-1",
    status: "draft",
    term: "uninvolved-parenting",
    ced: ["3.6.A.2", "0.2"], groups: ["attachment", "research-methods"],
    difficulty: 3,
    stem: "Dr. Otieno will use teenagers' answers on a survey to sort their parents by parenting style. Which pair of answers should she count as a sign of uninvolved parenting?",
    choices: [
      "\"I have many rules at home.\" \"My parents rarely ask what I think.\"",
      "\"I have few rules at home.\" \"My parents rarely ask about my day.\"",
      "\"I have few rules at home.\" \"My parents ask about my day every night.\"",
      "\"I have many rules at home.\" \"My parents often ask what I think.\""
    ],
    answer: 1,
    choiceRefs: ["authoritarian-parenting", "uninvolved-parenting", "permissive-parenting", "authoritative-parenting"],
    hint: "Judge each pair twice: once for how much the parents demand and once for how much interest they show.",
    explanation: "The first answer in each pair is about demands, and the second is about responsiveness. Uninvolved parents are low on both.",
    feedback: [
      "Many rules with little interest in the teen's opinion point to authoritarian parenting.",
      "Correct: few rules show low demands, and rarely asking about the teen's day shows low responsiveness.",
      "Few rules together with a lot of interest in the teen's life point to permissive parenting.",
      "Many rules together with interest in the teen's opinion point to authoritative parenting."
    ]
  },
  {
    id: "q-attachment-styles-1",
    status: "draft",
    term: "attachment-styles",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 4,
    stem: "Dr. Carvalho sorted 1-year-olds in three countries by attachment style:\nCountry 1: 62% secure, 25% avoidant, 13% anxious\nCountry 2: 54% secure, 36% avoidant, 10% anxious\nCountry 3: 65% secure, 9% avoidant, 26% anxious\nWhich conclusion about attachment styles do these results best support?",
    choices: [
      "A child's culture decides which attachment style the child will have.",
      "Avoidant attachment is the most common insecure style in each country.",
      "Insecure attachment is most common in Country 3, where many children are anxious.",
      "Secure attachment is the most common in each country, but the mix of insecure styles varies."
    ],
    answer: 3,
    choiceRefs: [null, "avoidant-attachment", "insecure-attachment", "secure-attachment"],
    hint: "Add up the two insecure styles in each country, and then compare them with each other.",
    explanation: "More than half of the children in every country are secure. Among the rest, avoidant is more common in Countries 1 and 2, and anxious is more common in Country 3.",
    feedback: [
      "Every country has children of all three styles, so culture is related to attachment style but doesn't decide it for a child.",
      "Avoidant is more common than anxious in Countries 1 and 2, but in Country 3 it is much less common (9% and 26%).",
      "Country 3 has the most anxious children, but only 35% are insecure in all. Country 2 has the most, with 46%.",
      "Correct: secure is above 50% everywhere, while avoidant ranges from 9% to 36% and anxious from 10% to 26%."
    ]
  },
  {
    id: "q-secure-attachment-1",
    status: "draft",
    term: "secure-attachment",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 3,
    stem: "Linnea, 14 months, cries hard when her mother leaves her at day care. When her mother returns, Linnea reaches up for a hug, calms down within a minute, and goes back to her blocks. A worker says that the crying shows an insecure attachment. Which of the following best evaluates the worker's claim?",
    choices: [
      "It is probably wrong, because Linnea is easily comforted when her mother returns.",
      "It is probably wrong, because children Linnea's age haven't formed attachments yet.",
      "It is probably right, because securely attached children stay calm when a parent leaves.",
      "It is probably right, because going back to her blocks shows that Linnea is avoiding her mother."
    ],
    answer: 0,
    choiceRefs: ["secure-attachment", null, "secure-attachment", "avoidant-attachment"],
    hint: "Think about which moment tells the most about a child's trust in a parent.",
    explanation: "Many securely attached children cry when a parent leaves. Linnea goes to her mother, settles quickly, and returns to exploring, which shows that she trusts her mother for comfort.",
    feedback: [
      "Correct: seeking her mother and calming quickly point to a secure attachment, even though the separation upset her.",
      "Children normally have clear attachments to caregivers by their first birthday, and Linnea's behavior shows one.",
      "Securely attached children may well be upset when a parent leaves. What matters more is how they respond to the parent's return.",
      "A child with an avoidant attachment would ignore her mother. Linnea reaches for a hug first and plays once she feels better."
    ]
  },
  {
    id: "q-insecure-attachment-1",
    status: "draft",
    term: "insecure-attachment",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 2,
    stem: "Dr. Duarte films toddlers as their parents return from a short absence. She puts some of them in Group X: a few ignore the parent, a few cling to the parent but keep crying and pushing away, and a few walk over and then freeze. What do the toddlers in Group X most likely have in common?",
    choices: ["A highly reactive temperament", "A secure attachment", "An insecure attachment", "Separation anxiety"],
    answer: 2,
    choiceRefs: ["temperament", "secure-attachment", "insecure-attachment", "separation-anxiety"],
    hint: "Look for what is missing from all three kinds of reunion.",
    explanation: "Ignoring, resisting, and freezing look very different, but none of these toddlers uses the parent as a dependable source of comfort.",
    feedback: [
      "A highly reactive child responds strongly to many things. That doesn't fit the toddlers who simply ignore the parent.",
      "Securely attached toddlers greet a returning parent and are easily comforted. None of the toddlers in Group X does this.",
      "Correct: the three behaviors fit avoidant, anxious, and disorganized attachment, which are all insecure.",
      "Separation anxiety is distress when a caregiver is away. These toddlers are grouped by how they act once the parent is back."
    ]
  },
  {
    id: "q-avoidant-attachment-1",
    status: "draft",
    term: "avoidant-attachment",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 2,
    stem: "Idris, 15 months, barely looks up when his father leaves him with a sitter he has just met. An hour later his father walks in, calls his name, and holds out his arms. Idris glances at him, turns his back, and goes on stacking cups. His behavior best fits which type of attachment?",
    choices: ["Anxious", "Disorganized", "Secure", "Avoidant"],
    answer: 3,
    choiceRefs: ["anxious-attachment", "disorganized-attachment", "secure-attachment", "avoidant-attachment"],
    hint: "Compare how Idris acts when his father leaves with how he acts when his father returns.",
    explanation: "Idris shows little reaction when his father leaves and turns away from him when he comes back.",
    feedback: [
      "A child with an anxious attachment would be very upset by the separation and hard to soothe afterward. Idris stays calm throughout.",
      "Disorganized attachment shows up as confused, mixed behavior, such as approaching and then freezing. Idris acts the same way both times.",
      "A securely attached child may stay calm too, but would welcome the father back rather than turn away from his open arms.",
      "Correct: he shows little distress when his father leaves, and he turns away when his father returns."
    ]
  },
  {
    id: "q-anxious-attachment-1",
    status: "draft",
    term: "anxious-attachment",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 3,
    stem: "Dr. Eastman has observed Gemma, 16 months, many times and describes her attachment to her mother as anxious. Today Gemma's mother leaves the room for three minutes and then comes back. What will Gemma most likely do when her mother returns?",
    choices: [
      "Hug her mother, stop crying, and soon go back to her toys",
      "Hold on to her mother, but keep crying and push against her",
      "Start toward her mother, and then stop and stare blankly",
      "Look up for a moment, and then turn away and keep playing"
    ],
    answer: 1,
    choiceRefs: ["secure-attachment", "anxious-attachment", "disorganized-attachment", "avoidant-attachment"],
    hint: "Rule out the reactions that would show trust, a lack of interest, or confusion.",
    explanation: "Dr. Eastman's description means that a separation upsets Gemma a great deal and that her mother's return doesn't easily calm her. She is likely to seek contact and resist it at the same time.",
    feedback: [
      "Being comforted quickly and returning to play would suggest a secure attachment.",
      "Correct: a child with an anxious attachment both clings to the caregiver and resists being comforted.",
      "Approaching and then freezing would suggest a disorganized attachment, in which behavior toward the caregiver is confused.",
      "Showing little interest in the mother's return would suggest an avoidant attachment."
    ]
  },
  {
    id: "q-disorganized-attachment-1",
    status: "draft",
    term: "disorganized-attachment",
    ced: ["3.6.A.3"], groups: ["attachment"],
    difficulty: 2,
    stem: "When Ephraim's mother comes back into the room, he takes a few steps toward her, stops with a dazed look, and drops to the floor. Another day, he backs toward her with his face turned away. His behavior best fits which type of attachment?",
    choices: ["Disorganized", "Avoidant", "Anxious", "Secure"],
    answer: 0,
    choiceRefs: ["disorganized-attachment", "avoidant-attachment", "anxious-attachment", "secure-attachment"],
    hint: "Ask whether Ephraim seems to have any steady way of dealing with his mother's return.",
    explanation: "Ephraim starts toward his mother and then stops, or comes near while looking away. His actions contradict each other and change from day to day.",
    feedback: [
      "Correct: his behavior toward his mother is confused and inconsistent, as if he both wants and fears to come near.",
      "Children with an avoidant attachment steadily ignore the caregiver. Ephraim keeps starting to approach his mother.",
      "Children with an anxious attachment cling, cry, and resist comfort. Ephraim seems dazed rather than upset and hard to soothe.",
      "A securely attached child would go to his mother and be comforted. Ephraim never completes his approach."
    ]
  },
  {
    id: "q-temperament-1",
    status: "draft",
    term: "temperament",
    ced: ["3.6.A.3", "0.2"], groups: ["attachment", "research-methods"],
    difficulty: 3,
    stem: "Dr. Fofanah thinks that a baby's temperament affects how the baby later attaches to caregivers. She will visit the same families when the babies are 3 months old and again at 15 months. What should she measure at the first visit to test her idea?",
    choices: [
      "How the babies act when a parent returns after an absence",
      "How many rules the parents have set for older children",
      "How strongly the babies react to new sights and sounds",
      "How quickly the parents respond when the babies cry"
    ],
    answer: 2,
    choiceRefs: ["attachment-styles", "parenting-styles", "temperament", null],
    hint: "Look for something that belongs to the baby and shows up very early.",
    explanation: "Temperament is the child's own way of reacting emotionally, and it can be seen in the first months. Dr. Fofanah needs to measure it before she measures attachment.",
    feedback: [
      "This is a way to measure attachment, the outcome in her idea. It belongs at the second visit.",
      "This is about parenting style, which describes the caregivers rather than the baby.",
      "Correct: the strength of a baby's emotional reactions is part of temperament, and it can be observed at 3 months.",
      "This measures the parents' behavior toward the baby. It may affect attachment, but it isn't the baby's temperament."
    ]
  },
  {
    id: "q-separation-anxiety-1",
    status: "draft",
    term: "separation-anxiety",
    ced: ["3.6.A.3.i"], groups: ["attachment"],
    difficulty: 4,
    stem: "Dr. Bui visited the same 150 children seven times. Each time, a parent left the room for two minutes, and she recorded whether the child cried before the parent came back. Which conclusion is best supported by the graph?",
    figure: {
      type: "line",
      title: "Children who cried while a parent was away",
      alt: "Line graph of the percentage of children who cried while a parent was away. It rises from 12% at 6 months to 38% at 9 months and a peak of 70% at 12 months, and then falls to 62% at 15 months, 50% at 18 months, 28% at 24 months, and 12% at 30 months.",
      x: { label: "Age (months)", min: 6, max: 30, step: 6 },
      y: { label: "Children who cried (%)", min: 0, max: 100, step: 20 },
      series: [
        { name: "Children who cried", points: [[6, 12], [9, 38], [12, 70], [15, 62], [18, 50], [24, 28], [30, 12]] }
      ]
    },
    choices: [
      "Anxious attachment was most common at about 12 months and much less common by 30 months.",
      "Separation anxiety became more and more common as the children grew from 6 to 30 months.",
      "Secure attachment became less common after 12 months, as fewer children cried for their parents.",
      "Separation anxiety was most common at about 12 months and much less common by 30 months."
    ],
    answer: 3,
    choiceRefs: ["anxious-attachment", "separation-anxiety", "secure-attachment", "separation-anxiety"],
    hint: "Decide what crying during a parent's absence can tell us, and what it can't, before you look at the line's shape.",
    explanation: "Crying while a parent is away is a sign of separation anxiety. The percentage of children who cried rose to 70% at 12 months and fell to 12% by 30 months.",
    feedback: [
      "The numbers are right, but the style can't be judged from crying during the absence. Dr. Bui would have to see how children act at the reunion.",
      "It became more common only until 12 months (70%). After that, it fell at every visit.",
      "Securely attached children may or may not cry when a parent leaves, so a drop in crying doesn't mean less secure attachment.",
      "Correct: distress at being apart from a parent rose to 70% at 12 months and then fell to 12%."
    ]
  },
  {
    id: "q-harlow-study-1",
    status: "draft",
    term: "harlow-study",
    ced: ["3.6.A.3.ii", "0.3"], groups: ["attachment", "experimental-design"],
    difficulty: 5,
    stem: "In Harlow's experiments, baby monkeys lived with a soft cloth \"mother\" and a bare wire one. For some monkeys only the cloth one gave milk, and for others only the wire one did. All of the statements below are true. Which one best answers a critic who says that the monkeys clung to the cloth \"mother\" because it fed them?",
    choices: [
      "Monkeys fed only by the wire \"mother\" spent most of the day on the cloth one.",
      "Monkeys in both groups had been taken from their real mothers soon after birth.",
      "Monkeys fed only by the cloth \"mother\" spent most of the day on it.",
      "Monkeys fed only by the wire \"mother\" went to it when they were hungry."
    ],
    answer: 0,
    choiceRefs: ["harlow-study", null, "harlow-study", "harlow-study"],
    hint: "Find the group in which food and softness pull in different directions.",
    explanation: "The critic's idea predicts that monkeys will cling to whichever \"mother\" feeds them. Monkeys fed by the wire one still clung to the cloth one, so comfort, not food, explains the clinging.",
    feedback: [
      "Correct: for these monkeys the cloth \"mother\" gave no milk, so food can't be why they clung to it.",
      "This was the same for both groups, so it can't show whether food or comfort led to the clinging.",
      "This is just what the critic would expect, because the cloth \"mother\" gave both food and softness to these monkeys.",
      "This shows only that the monkeys knew where to get milk. It doesn't explain why any monkey clung to the cloth \"mother.\""
    ]
  },
  // identity
  {
    id: "q-sex-1",
    status: "draft",
    term: "sex",
    ced: ["3.3.A", "0.2"], groups: ["identity", "research-methods"],
    difficulty: 2,
    stem: "For a study of heart disease, Dr. Greenberg needs to record each participant's sex, not the person's gender or gender identity. Which of the following would give her that information?",
    choices: [
      "Answers to a question about whom each person is attracted to",
      "Medical records of each person's anatomy and chromosomes",
      "Answers to a question about whether each person feels male, female, or something else",
      "Ratings of how masculine or feminine each person's clothes look"
    ],
    answer: 1,
    choiceRefs: ["sexual-orientation", "sex", "gender-identity", "gender"],
    hint: "One of these is about the body rather than about culture or feelings.",
    explanation: "Sex is based on biological characteristics, so Dr. Greenberg needs information about participants' bodies.",
    feedback: [
      "Whom a person is attracted to is the person's sexual orientation, which doesn't tell her the person's sex.",
      "Correct: anatomy and chromosomes are biological characteristics, which is what sex is based on.",
      "A person's inner sense of being male, female, or something else is gender identity, which she isn't recording.",
      "What counts as masculine or feminine clothing is set by culture, so this is about gender."
    ]
  },
  {
    id: "q-gender-1",
    status: "draft",
    term: "gender",
    ced: ["3.3.A"], groups: ["identity"],
    difficulty: 2,
    stem: "In the valley where Annika grew up, weaving is seen as men's work, and boys learn it from their uncles. In the next valley, people see weaving as women's work, and few men would try it. What differs between the two valleys is best described as a difference in",
    choices: ["sex", "sexual orientation", "gender", "gender identity"],
    answer: 2,
    choiceRefs: ["sex", "sexual-orientation", "gender", "gender-identity"],
    hint: "Ask where the idea of who should weave comes from.",
    explanation: "The people in the two valleys have the same kinds of bodies, but their communities link weaving with different groups. Roles that a culture ties to men or women are part of gender.",
    feedback: [
      "Sex is based on biological characteristics, such as chromosomes. Those don't change from one valley to the next.",
      "Sexual orientation is a pattern of attraction to other people. The valleys differ in who is expected to do a job.",
      "Correct: each community has its own idea of which work belongs to men or women, and such roles are part of gender.",
      "Gender identity is one person's inner sense of being male, female, or something else. This is about what whole communities expect."
    ]
  },
  {
    id: "q-sexual-orientation-1",
    status: "draft",
    term: "sexual-orientation",
    ced: ["3.6.A.8", "3.3.A"], groups: ["identity"],
    difficulty: 3,
    stem: "Nolan tells his cousin that he is gay. His cousin is supportive but asks, \"So does that mean you don't think of yourself as a man?\" Which reply is the most accurate?",
    choices: [
      "\"Yes. Attraction and a person's sense of being a man or a woman always go together.\"",
      "\"No. Being gay is about the roles my culture expects of men, not about attraction.\"",
      "\"No. Being gay is about whom I'm attracted to, not about my sense of being a man.\"",
      "\"Yes. Sexual orientation and gender identity are two names for the same thing.\""
    ],
    answer: 2,
    choiceRefs: ["gender-identity", "gender", "sexual-orientation", "gender-identity"],
    hint: "Two different parts of identity are being mixed up in the cousin's question.",
    explanation: "Nolan has told his cousin about his sexual orientation. His cousin's question is about gender identity, which is a separate part of who a person is.",
    feedback: [
      "They are separate. People with the same gender identity can have different sexual orientations.",
      "Roles that a culture expects of men are part of gender. Being gay is about attraction.",
      "Correct: sexual orientation is a pattern of attraction, and it doesn't tell us a person's gender identity.",
      "Sexual orientation is about attraction to others, and gender identity is about one's own sense of self."
    ]
  },
  {
    id: "q-socialization-1",
    status: "draft",
    term: "socialization",
    ced: ["3.3.A", "0.3"], groups: ["identity", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Lazar asked 80 adults to play with the same baby, who was dressed in yellow. Half of the adults, chosen at random, were told that the baby was a girl, and the rest that it was a boy. \"Girls\" were usually handed a doll, and \"boys\" were usually handed a truck. Which conclusion is best supported?",
    choices: [
      "Adults may teach gender roles by treating babies differently.",
      "Adults may pick toys to suit a baby's temperament.",
      "Babies show their gender identity in the toys they choose.",
      "Babies are born preferring toys that match their sex."
    ],
    answer: 0,
    choiceRefs: ["socialization", "temperament", "gender-identity", null],
    hint: "Ask what was the same for everyone in the study and what was different.",
    explanation: "The baby was the same for everyone, so nothing about the baby can explain the difference. The adults acted on what they expected of girls and boys, which is one way children learn a culture's roles.",
    feedback: [
      "Correct: only the label changed, and the adults' behavior changed with it. Such treatment is part of socialization.",
      "It was the same baby each time, and the label was assigned at random, so the baby's temperament can't explain the difference.",
      "The adults picked the toys, not the baby, so their choices say nothing about the baby's sense of self.",
      "The adults picked the toys, not the baby. The study doesn't show what any baby prefers."
    ]
  },
  {
    id: "q-stage-theory-of-psychosocial-development-1",
    status: "draft",
    term: "stage-theory-of-psychosocial-development",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 3,
    stem: "Which statement most accurately compares the stage theory of psychosocial development with Piaget's theory of cognitive development?",
    choices: [
      "Only Piaget's theory describes development as a series of stages.",
      "Only the psychosocial theory describes new stages that begin after adolescence.",
      "Both theories describe how children's reasoning becomes more logical.",
      "Both theories say that a social conflict must be resolved at each stage."
    ],
    answer: 1,
    choiceRefs: ["discontinuous-development", "stage-theory-of-psychosocial-development", null, "stage-theory-of-psychosocial-development"],
    hint: "Think about where each theory's list of stages ends.",
    explanation: "The psychosocial theory has stages for young, middle, and late adulthood. Piaget's last stage begins at about age 12.",
    feedback: [
      "Both are stage theories. The psychosocial theory has eight stages, and Piaget's has four.",
      "Correct: psychosocial stages continue through late adulthood, while Piaget's last stage begins at about age 12.",
      "This is true of Piaget's theory only. The psychosocial theory is about people's relationships and sense of self.",
      "This is true of the psychosocial theory only. Piaget's stages are about how children think."
    ]
  },
  {
    id: "q-trust-and-mistrust-1",
    status: "draft",
    term: "trust-and-mistrust",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 1,
    stem: "Leandro is 6 months old. When he is hungry or cries, one of his grandparents nearly always comes quickly. Lately he stops fussing as soon as he hears their footsteps in the hall. Which psychosocial conflict is Leandro most likely facing?",
    choices: ["Industry and inferiority", "Autonomy and shame and doubt", "Initiative and guilt", "Trust and mistrust"],
    answer: 3,
    choiceRefs: ["industry-and-inferiority", "autonomy-and-shame-and-doubt", "initiative-and-guilt", "trust-and-mistrust"],
    hint: "Ask what the footsteps have come to mean to him.",
    explanation: "Leandro calms down before anyone reaches him because he has learned that help will come. Learning whether caregivers can be counted on is the conflict of infancy.",
    feedback: [
      "This conflict belongs to schoolchildren, who are finding out whether they are good at their work.",
      "This conflict belongs to toddlers, who are learning to do things for themselves. Leandro still depends on others for everything.",
      "This conflict belongs to preschoolers, who start activities and make plans.",
      "Correct: his grandparents meet his needs again and again, so he is learning to count on them."
    ]
  },
  {
    id: "q-autonomy-and-shame-and-doubt-1",
    status: "draft",
    term: "autonomy-and-shame-and-doubt",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 3,
    stem: "Every morning Esme, 2, shouts \"Me do it!\" and tries to pull on her own boots. Every morning her father sighs, tells her that she is too slow, and does it for her. According to the stage theory of psychosocial development, what is Esme most likely to develop if this goes on in much of her day?",
    choices: [
      "A sense that her schoolwork is worse than other children's",
      "A sense that no one will come when she needs help",
      "Guilt about the games and plans that she comes up with",
      "Doubt about whether she can do things for herself"
    ],
    answer: 3,
    choiceRefs: ["industry-and-inferiority", "trust-and-mistrust", "initiative-and-guilt", "autonomy-and-shame-and-doubt"],
    hint: "Decide first what Esme is trying to accomplish with the boots.",
    explanation: "Esme is working on autonomy: she wants to manage everyday tasks on her own. In this theory, toddlers who are often stopped or criticized when they try may come to feel shame and doubt.",
    feedback: [
      "Feeling less able than classmates is inferiority, which goes with the elementary school years.",
      "This would be mistrust, from infancy. Esme's father does help her, even when she doesn't want him to.",
      "Guilt goes with the next stage, when preschoolers start activities and make plans. Esme is trying to dress herself.",
      "Correct: she is trying to be independent, and being told that she is too slow may lead her to doubt her abilities."
    ]
  },
  {
    id: "q-initiative-and-guilt-1",
    status: "draft",
    term: "initiative-and-guilt",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 3,
    stem: "Gideon, 4, has dressed and fed himself for a long time. Today he announces that the living room is a zoo. He decides which animal each cousin will be, makes paper tickets, and plans a parade. Which psychosocial conflict does his behavior best reflect?",
    choices: ["Autonomy and shame and doubt", "Initiative and guilt", "Trust and mistrust", "Industry and inferiority"],
    answer: 1,
    choiceRefs: ["autonomy-and-shame-and-doubt", "initiative-and-guilt", "trust-and-mistrust", "industry-and-inferiority"],
    hint: "Compare what Gideon has done for a long time with what he is doing today.",
    explanation: "Gideon already manages everyday tasks alone. Now he is thinking up an activity, making plans, and leading others, which is the focus of the preschool years.",
    feedback: [
      "This earlier conflict is about doing things for oneself, such as dressing and eating. Gideon has already mastered those.",
      "Correct: he is starting an activity of his own and planning it, the main task of this stage.",
      "This is the conflict of infancy, about whether caregivers can be relied on. Nothing here involves that question.",
      "This later conflict is about doing well at schoolwork and other skills. Gideon is inventing a game, not trying to meet a standard."
    ]
  },
  {
    id: "q-industry-and-inferiority-1",
    status: "draft",
    term: "industry-and-inferiority",
    ced: ["3.6.A.6", "0.2"], groups: ["identity", "research-methods"],
    difficulty: 2,
    stem: "Dr. Kessler is writing a survey for 9-year-olds. Children will rate how much they agree with each statement. Which statement would best show how a child is handling the conflict of industry and inferiority?",
    choices: [
      "\"I am good at the things we do at school.\"",
      "\"Someone will take care of me if I get hurt.\"",
      "\"I know what I believe in, even if my friends don't agree.\"",
      "\"I have found a person I want to share my life with.\""
    ],
    answer: 0,
    choiceRefs: ["industry-and-inferiority", "trust-and-mistrust", "identity-and-role-confusion", "intimacy-and-isolation"],
    hint: "Think about what children this age spend much of their day trying to do.",
    explanation: "In the elementary school years, children come to feel either capable or not as good as others, mostly through their work. A rating of one's own skill at school gets at this directly.",
    feedback: [
      "Correct: this conflict is about whether children feel capable in their work.",
      "Expecting to be cared for fits trust and mistrust, the conflict of infancy.",
      "Being sure of one's own beliefs fits identity and role confusion, the conflict of adolescence.",
      "Forming a lasting partnership fits intimacy and isolation, the conflict of young adulthood."
    ]
  },
  {
    id: "q-identity-and-role-confusion-1",
    status: "draft",
    term: "identity-and-role-confusion",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 1,
    stem: "Hadiya, 16, keeps a notebook in which she writes about what she believes, which causes matter to her, and what kind of person she is. \"I want the answers to be mine,\" she says, \"not just what everyone around me thinks.\" Which psychosocial conflict is she most likely facing?",
    choices: ["Generativity and stagnation", "Intimacy and isolation", "Identity and role confusion", "Industry and inferiority"],
    answer: 2,
    choiceRefs: ["generativity-and-stagnation", "intimacy-and-isolation", "identity-and-role-confusion", "industry-and-inferiority"],
    hint: "Put all of the questions in her notebook into one short question.",
    explanation: "Hadiya is working out her own values and what kind of person she is. That is the main conflict of adolescence.",
    feedback: [
      "This conflict is about contributing to the next generation in middle adulthood. Hadiya is still working out who she is.",
      "This conflict is about forming close, committed relationships in young adulthood. Hadiya's questions are about herself.",
      "Correct: she is trying to form a clear sense of who she is and what she values.",
      "This conflict is about feeling capable at schoolwork and other skills. Hadiya is asking about her values, not her abilities."
    ]
  },
  {
    id: "q-intimacy-and-isolation-1",
    status: "draft",
    term: "intimacy-and-isolation",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 2,
    stem: "Dashiell, 28, likes his career and knows what he stands for. He goes out with friends most weekends, but he ends every romance as soon as it gets serious, and he has never told a friend anything personal. Lately he feels alone even in a crowd. Which psychosocial conflict best fits his situation?",
    choices: ["Intimacy and isolation", "Identity and role confusion", "Generativity and stagnation", "Integrity and despair"],
    answer: 0,
    choiceRefs: ["intimacy-and-isolation", "identity-and-role-confusion", "generativity-and-stagnation", "integrity-and-despair"],
    hint: "Notice what all of his relationships are missing.",
    explanation: "Dashiell knows many people but lets no one get close, and he feels alone. Forming deep, committed relationships is the main task of young adulthood.",
    feedback: [
      "Correct: he hasn't formed close, committed relationships, and he feels isolated as a result.",
      "Someone facing this conflict is unsure of who he is. Dashiell knows what he stands for and likes his career.",
      "This conflict, in middle adulthood, is about contributing to the next generation. Dashiell's problem is a lack of closeness.",
      "This conflict, in late adulthood, is about looking back on one's life. Dashiell is unhappy with his relationships now."
    ]
  },
  {
    id: "q-generativity-and-stagnation-1",
    status: "draft",
    term: "generativity-and-stagnation",
    ced: ["3.6.A.6"], groups: ["identity"],
    difficulty: 3,
    stem: "Four women, all in their fifties, describe what matters most to them this year. Which one is most clearly resolving the conflict of generativity and stagnation in a positive way?",
    choices: [
      "A clerk who is trying out new faiths to learn what she believes",
      "A nurse who feels at peace when she looks back over her whole life",
      "A driver who is learning to trust and confide in her new husband",
      "A baker who is teaching her trade to teenagers in her town"
    ],
    answer: 3,
    choiceRefs: ["identity-and-role-confusion", "integrity-and-despair", "intimacy-and-isolation", "generativity-and-stagnation"],
    hint: "Look for the person whose efforts will matter most to someone younger.",
    explanation: "Generativity means contributing to the next generation through family, work, or community. The baker is passing on her skills to young people.",
    feedback: [
      "Working out one's own beliefs fits identity and role confusion, the conflict of adolescence.",
      "Looking back on life with satisfaction fits integrity and despair, the conflict of late adulthood.",
      "Building a close, committed relationship fits intimacy and isolation, the conflict of young adulthood.",
      "Correct: by passing on her trade, she is contributing to the next generation."
    ]
  },
  {
    id: "q-integrity-and-despair-1",
    status: "draft",
    term: "integrity-and-despair",
    ced: ["3.6.A.6", "0.3"], groups: ["identity", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Maldonado randomly assigns adults in their eighties to a storytelling program or a card-playing program. She thinks that telling their life stories will help people with the conflict of integrity and despair. Which dependent variable should she measure?",
    choices: [
      "How close they feel to the others in their program",
      "How quickly they can solve puzzles that are new to them",
      "How satisfied they are with the lives they have lived",
      "How much time they spend helping younger people"
    ],
    answer: 2,
    choiceRefs: ["intimacy-and-isolation", "fluid-intelligence", "integrity-and-despair", "generativity-and-stagnation"],
    hint: "Think about which direction in time this conflict makes people look.",
    explanation: "In late adulthood, people look back and feel either satisfaction or regret. A measure of how they feel about their lives would show whether the storytelling helped with this conflict.",
    feedback: [
      "Closeness to others fits intimacy and isolation, the conflict of young adulthood.",
      "Solving new puzzles quickly shows fluid intelligence, which isn't part of this conflict.",
      "Correct: this conflict is about looking back on one's life with satisfaction or with regret.",
      "Helping younger people is a sign of generativity, the focus of middle adulthood."
    ]
  },
  {
    id: "q-identity-diffusion-1",
    status: "draft",
    term: "identity-diffusion",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 1,
    stem: "Sergio, 17, hasn't thought about what he might do after high school, and he hasn't looked into any jobs or programs. When a counselor asks what matters to him, he shrugs and says, \"I don't really think about that stuff.\" Which identity status best fits Sergio?",
    choices: ["Moratorium", "Diffusion", "Achievement", "Foreclosure"],
    answer: 1,
    choiceRefs: ["identity-moratorium", "identity-diffusion", "identity-achievement", "identity-foreclosure"],
    hint: "Ask two questions: Has he looked around? Has he decided?",
    explanation: "Sergio hasn't explored any possibilities, and he hasn't settled on any plans or values.",
    feedback: [
      "In moratorium, he would be actively exploring his options. Sergio hasn't looked into any.",
      "Correct: he has neither explored his options nor made a commitment.",
      "In achievement, he would have explored and then committed. Sergio has done neither.",
      "In foreclosure, he would have settled on a plan without exploring. Sergio has no plan."
    ]
  },
  {
    id: "q-identity-foreclosure-1",
    status: "draft",
    term: "identity-foreclosure",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 3,
    stem: "Since she was 8, Willa has told everyone that she will be a dentist, like both of her parents. At 17, she is sure of it, though she has never looked into any other job. A friend says that Willa has reached identity achievement. Which of the following best evaluates the friend's claim?",
    choices: [
      "It is wrong, because Willa has neither explored careers nor committed to one.",
      "It is wrong, because Willa committed to a career without exploring others.",
      "It is wrong, because Willa is exploring careers but hasn't committed to one.",
      "It is right, because Willa has made a firm commitment to one career."
    ],
    answer: 1,
    choiceRefs: ["identity-diffusion", "identity-foreclosure", "identity-moratorium", "identity-achievement"],
    hint: "A firm decision is only half of identity achievement. Look for the other half.",
    explanation: "Willa is firmly committed, but she took on her parents' path and never considered another. Identity achievement requires exploration before the commitment.",
    feedback: [
      "This describes diffusion. Willa hasn't explored, but she has certainly committed.",
      "Correct: a firm commitment that comes without exploration, often to parents' plans, is foreclosure.",
      "This describes moratorium. Willa made up her mind long ago and isn't looking at other jobs.",
      "Commitment alone isn't enough. In identity achievement, it comes after exploring other options."
    ]
  },
  {
    id: "q-identity-moratorium-1",
    status: "draft",
    term: "identity-moratorium",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 3,
    stem: "Dr. Nair interviewed four 17-year-olds about careers, politics, and religion. She rated how much each had looked into different options and how settled each was, from 1 (not at all) to 10 (very much):\nTeen W: looked into options 9, settled 9\nTeen X: looked into options 9, settled 2\nTeen Y: looked into options 2, settled 9\nTeen Z: looked into options 1, settled 2\nWhich teen's ratings best fit identity moratorium?",
    choices: ["Teen W", "Teen X", "Teen Y", "Teen Z"],
    answer: 1,
    choiceRefs: ["identity-achievement", "identity-moratorium", "identity-foreclosure", "identity-diffusion"],
    shuffle: false,
    hint: "Decide which of the two ratings should be high for this status and which should be low.",
    explanation: "Teen X has looked into many options (9) but isn't settled on any of them (2). Searching without having committed is identity moratorium.",
    feedback: [
      "Teen W has explored (9) and is settled (9), which fits identity achievement.",
      "Correct: a high rating for looking into options and a low one for being settled show an active search.",
      "Teen Y is settled (9) without having looked into much (2), which fits identity foreclosure.",
      "Teen Z has done little looking (1) and isn't settled (2), which fits identity diffusion."
    ]
  },
  {
    id: "q-identity-achievement-1",
    status: "draft",
    term: "identity-achievement",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 4,
    stem: "At 15, Xochitl planned to run her family's bakery and had never considered anything else. Over the next four years, she tried coding, nursing, and art classes and talked with people in each field. At 19, she chose the bakery. \"This time, it's really my choice,\" she says. How is her identity status at 15 and at 19 best described?",
    choices: [
      "Foreclosure at 15, achievement at 19",
      "Diffusion at 15, achievement at 19",
      "Foreclosure at 15, moratorium at 19",
      "Foreclosure at 15, foreclosure at 19"
    ],
    answer: 0,
    choiceRefs: ["identity-achievement", "identity-diffusion", "identity-moratorium", "identity-foreclosure"],
    hint: "Her plan is the same at both ages, so look at what came before each decision.",
    explanation: "At 15, Xochitl had committed without exploring, which is foreclosure. By 19, she had explored several fields and then committed, which is achievement, even though the plan itself didn't change.",
    feedback: [
      "Correct: the plan is the same, but at 19 it follows four years of exploring other options.",
      "The second half is right. In diffusion, though, she would have had no plan at 15, and she was set on the bakery.",
      "The first half is right. Moratorium was the time in between, when she was exploring; at 19, she has made her choice.",
      "Her plan didn't change, but how she reached it did. By 19, she had explored other fields before committing."
    ]
  },
  {
    id: "q-racial-ethnic-identity-1",
    status: "draft",
    term: "racial-ethnic-identity",
    ced: ["3.6.A.8", "0.5"], groups: ["identity", "statistics"],
    difficulty: 4,
    stem: "Dr. Rosen asked 600 teens how much they agree with statements such as \"I feel a strong bond with others of my ethnic background\" and \"I am glad to belong to this group.\" Their scores had a correlation of +0.25 with their self-esteem. Which conclusion is best supported?",
    choices: [
      "Teens with a stronger ethnic identity nearly always had higher self-esteem.",
      "Teens with a stronger familial identity tended to have slightly higher self-esteem.",
      "Strengthening a teen's ethnic identity will lead to slightly higher self-esteem.",
      "Teens with a stronger ethnic identity tended to have slightly higher self-esteem."
    ],
    answer: 3,
    choiceRefs: ["correlation-coefficient", "familial-identity", "correlation-does-not-equal-causation", "racial-ethnic-identity"],
    hint: "First decide what the statements measure, and then what a correlation of this size can show.",
    explanation: "The statements ask about belonging to an ethnic group and what it means to the teen, so they measure ethnic identity. A correlation of +0.25 is positive but weak, and it can't show cause.",
    feedback: [
      "The correlation is positive, but +0.25 is weak, so there were many exceptions.",
      "The size of the link is right, but the statements are about an ethnic group. Familial identity is about a person's role in the family.",
      "A correlation can't show cause. Higher self-esteem might strengthen ethnic identity, or something else might affect both.",
      "Correct: the statements measure ethnic identity, and +0.25 is a weak positive correlation."
    ]
  },
  {
    id: "q-gender-identity-1",
    status: "draft",
    term: "gender-identity",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 1,
    stem: "Rowan, 19, was recorded as female at birth. In an interview about growing up, he says, \"For as long as I can remember, I have known that I am a boy, and now I am a man.\" Which part of himself is Rowan describing?",
    choices: ["His sex", "His occupational identity", "His gender identity", "His sexual orientation"],
    answer: 2,
    choiceRefs: ["sex", "occupational-identity", "gender-identity", "sexual-orientation"],
    hint: "Focus on what Rowan says that he has always known.",
    explanation: "Rowan is talking about his own inner sense of being a man.",
    feedback: [
      "Sex is based on biological characteristics, such as anatomy. Rowan is describing what he knows about himself, not his body.",
      "Occupational identity is about work and career goals, which Rowan doesn't mention.",
      "Correct: he describes an inner sense of who he is, which is gender identity.",
      "Sexual orientation is about whom a person is attracted to. Rowan doesn't mention attraction."
    ]
  },
  {
    id: "q-religious-identity-1",
    status: "draft",
    term: "religious-identity",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 2,
    stem: "Imran, 17, used to fast during Ramadan because his parents told him to. This year, after months of reading and talks with his imam, he fasts because his faith is central to who he is. His friends at the mosque come from many countries and backgrounds, and he feels at home with them. Imran's story best illustrates the development of his",
    choices: ["religious identity", "racial/ethnic identity", "occupational identity", "familial identity"],
    answer: 0,
    choiceRefs: ["religious-identity", "racial-ethnic-identity", "occupational-identity", "familial-identity"],
    hint: "Ask what Imran shares with his friends at the mosque.",
    explanation: "Imran now sees his beliefs, his fasting, and his community at the mosque as a central part of himself.",
    feedback: [
      "Correct: his beliefs, his practices, and his community of faith have become part of how he sees himself.",
      "Ethnic identity is about belonging to a racial or ethnic group. Imran's friends come from many backgrounds and share a faith.",
      "Occupational identity is about work and career goals, which aren't part of the story.",
      "Familial identity is about one's role in the family. Imran has moved from following his parents to holding beliefs of his own."
    ]
  },
  {
    id: "q-occupational-identity-1",
    status: "draft",
    term: "occupational-identity",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 1,
    stem: "After two summers of helping at an animal hospital, Jada, 16, introduces herself as \"a future vet.\" She chooses her classes with that goal in mind, and she says that caring for animals is the work she was meant to do. Which part of her identity is Jada developing?",
    choices: ["Familial identity", "Religious identity", "Gender identity", "Occupational identity"],
    answer: 3,
    choiceRefs: ["familial-identity", "religious-identity", "gender-identity", "occupational-identity"],
    hint: "Notice what kind of goal is shaping how she describes herself.",
    explanation: "Jada has made a career goal, becoming a vet, part of how she sees and introduces herself.",
    feedback: [
      "Familial identity is about a person's role in the family. Jada's story is about the work she wants to do.",
      "Religious identity is about beliefs, practices, and a faith community, which Jada doesn't mention.",
      "Gender identity is an inner sense of being male, female, or something else, which isn't part of the story.",
      "Correct: she sees herself in terms of the career she plans to have."
    ]
  },
  {
    id: "q-familial-identity-1",
    status: "draft",
    term: "familial-identity",
    ced: ["3.6.A.8"], groups: ["identity"],
    difficulty: 2,
    stem: "Ms. Marchand asks her students to finish the sentence \"More than anything, I am …\" Which answer best reflects familial identity?",
    choices: [
      "\"a proud Cuban who loves being with other Cubans.\"",
      "\"the big sister who holds everyone at home together.\"",
      "\"a person who turns to prayer before big decisions.\"",
      "\"a cook who will have her own restaurant someday.\""
    ],
    answer: 1,
    choiceRefs: ["racial-ethnic-identity", "familial-identity", "religious-identity", "occupational-identity"],
    hint: "Look for a role that a person has with only a few particular people.",
    explanation: "Being the big sister who holds everyone together is a role within a family, and this student puts it at the center of who she is.",
    feedback: [
      "This reflects racial/ethnic identity, because it is about belonging to an ethnic group.",
      "Correct: she sees herself mainly through her role in her family.",
      "This reflects religious identity, because it is about faith and practice.",
      "This reflects occupational identity, because it is about work and career goals."
    ]
  },
  {
    id: "q-possible-selves-1",
    status: "draft",
    term: "possible-selves",
    ced: ["3.6.A.8", "0.3"], groups: ["identity", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Thorne thinks that picturing possible selves leads students to work harder in school. She will randomly assign eighth graders to an experimental group or a control group. Both groups will write for ten minutes every Monday. What should the experimental group write about?",
    choices: [
      "What their classmates probably notice and think about them",
      "The ages at which people are expected to finish school and marry",
      "The events that have mattered most in their lives so far",
      "The adults they hope to become and the adults they fear becoming"
    ],
    answer: 3,
    choiceRefs: ["imaginary-audience", "social-clock", "autobiographical-memory", "possible-selves"],
    hint: "\"Possible\" points to a particular time in a person's life.",
    explanation: "The experimental group needs the condition that Dr. Thorne thinks makes a difference. Possible selves are images of who a person might turn into, good or bad.",
    feedback: [
      "This topic fits the imaginary audience, the feeling that others are always watching.",
      "This topic fits the social clock, a culture's timing for life events. It isn't about who a particular student might become.",
      "This topic calls on autobiographical memory. It is about the past, not about who a student might become.",
      "Correct: possible selves include both hoped-for and feared pictures of one's future."
    ]
  },
  // social-contexts
  {
    id: "q-ecological-systems-theory-1",
    status: "draft",
    term: "ecological-systems-theory",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 2,
    stem: "Dr. Uchida wants to know why many teens in one city stop going to school. She plans to ask about their friends, how often their parents and teachers talk, their parents' work schedules, the community's beliefs about school, and recent changes in their lives. Which theory does her plan best fit?",
    choices: [
      "Piaget's theory of cognitive development",
      "Social learning theory",
      "Ecological systems theory",
      "The stage theory of psychosocial development"
    ],
    answer: 2,
    choiceRefs: [null, "social-learning-theory", "ecological-systems-theory", "stage-theory-of-psychosocial-development"],
    hint: "Look at how near to or far from the teens each of her topics is.",
    explanation: "Dr. Uchida's topics run from people close to the teens out to their parents' jobs, their culture, and changes over time. One theory treats all of these as layers of influence on development.",
    feedback: [
      "This theory would focus on how the teens think and reason, not on their surroundings.",
      "Social learning theory would focus on whom the teens watch and imitate. It wouldn't lead her to ask about parents' work schedules.",
      "Correct: her five topics match the theory's five systems, from friends in the microsystem to life changes in the chronosystem.",
      "This theory would focus on the teens' search for identity, not on layers of their surroundings."
    ]
  },
  {
    id: "q-microsystem-1",
    status: "draft",
    term: "microsystem",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 2,
    stem: "Abdul is in seventh grade. According to ecological systems theory, which of these is a change in his microsystem?",
    choices: [
      "A new coach works with Abdul after each practice.",
      "The company his father works for gets a new owner.",
      "People in his country come to value sports more than they used to.",
      "His mother and his math teacher start to email each other."
    ],
    answer: 0,
    choiceRefs: ["microsystem", "exosystem", "macrosystem", "mesosystem"],
    hint: "Ask which change Abdul takes part in himself.",
    explanation: "The coach deals with Abdul face to face, so the coach is part of his microsystem. The other changes reach him less directly.",
    feedback: [
      "Correct: the microsystem is made up of the people and groups that Abdul deals with directly.",
      "Abdul takes no part in his father's workplace, so a change there is in the exosystem.",
      "Values shared across a whole country are part of the macrosystem.",
      "His mother and teacher are each in his microsystem, but a link between them is part of the mesosystem."
    ]
  },
  {
    id: "q-mesosystem-1",
    status: "draft",
    term: "mesosystem",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 3,
    stem: "Marlon's grades fell because his big assignments were always due the day after a game. Then his coach and his teachers began to plan their calendars together. His classes, his team, and the amount of work stayed the same, but his grades went up. In ecological systems theory, the change that helped Marlon was in his",
    choices: ["microsystem", "mesosystem", "macrosystem", "exosystem"],
    answer: 1,
    choiceRefs: ["microsystem", "mesosystem", "macrosystem", "exosystem"],
    hint: "Notice what stayed the same and what was new.",
    explanation: "Marlon had the same coach, teachers, and work as before. What changed was the connection between two parts of his life, his team and his school.",
    feedback: [
      "The coach and teachers are in his microsystem, but they were there before. What helped was the new connection between them.",
      "Correct: his team and his school are both in his microsystem, and the new link between them is in the mesosystem.",
      "The macrosystem is the wider culture's values and beliefs. This change was between a few people at one school.",
      "The exosystem is made up of settings that he isn't part of, such as a parent's workplace. Marlon is part of both the team and the school."
    ]
  },
  {
    id: "q-exosystem-1",
    status: "draft",
    term: "exosystem",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 3,
    stem: "Dr. Villanueva wants to know whether something in the exosystem is related to how much sleep 8-year-olds get. Which of the following should she compare with the children's hours of sleep?",
    choices: [
      "How often their parents and teachers discuss sleep",
      "How strictly their parents enforce a bedtime",
      "How often their parents' bosses change work shifts",
      "How much their culture values going to bed early"
    ],
    answer: 2,
    choiceRefs: ["mesosystem", "microsystem", "exosystem", "macrosystem"],
    hint: "For each choice, ask whether the children themselves take part in what it describes.",
    explanation: "The children take no part in their parents' workplaces, but a boss's decisions can change when parents are home and how evenings go. That makes the workplace an exosystem setting.",
    feedback: [
      "Home and school are both parts of the children's microsystem, so a link between them is part of the mesosystem.",
      "Parents deal with their children directly, so a bedtime rule at home is part of the microsystem.",
      "Correct: the workplace can affect the children's evenings even though they aren't part of it.",
      "The values of a whole culture are part of the macrosystem."
    ]
  },
  {
    id: "q-macrosystem-1",
    status: "draft",
    term: "macrosystem",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 2,
    stem: "Nearly everyone in Signe's country believes that children should learn to get around on their own. TV shows, laws, and neighbors all reflect this view, so no one is surprised to see Signe, 7, walking to school alone. In ecological systems theory, this shared belief is part of Signe's",
    choices: ["chronosystem", "mesosystem", "exosystem", "macrosystem"],
    answer: 3,
    choiceRefs: ["chronosystem", "mesosystem", "exosystem", "macrosystem"],
    hint: "Think about how many people the belief reaches.",
    explanation: "The belief isn't held by just one family or school. It runs through the whole country, and it shapes Signe's life and the lives of everyone around her.",
    feedback: [
      "The chronosystem is about time: her stage of life and changes over the years. The story doesn't describe a change.",
      "The mesosystem is made up of links between parts of her daily life, such as home and school.",
      "The exosystem is a particular setting that affects her indirectly, such as a parent's workplace. This belief is spread across the whole culture.",
      "Correct: values and beliefs shared across a culture make up the macrosystem."
    ]
  },
  {
    id: "q-chronosystem-1",
    status: "draft",
    term: "chronosystem",
    ced: ["3.6.A.1"], groups: ["social-contexts"],
    difficulty: 5,
    stem: "Dr. Whelan studied families that moved to the same city in the same year, for the same kind of job. A year later, children who had moved at age 4 were doing as well as ever. Those who had moved at 14 still missed their old friends and felt alone. Which system best explains why the same move affected the two groups so differently?",
    choices: ["Microsystem", "Chronosystem", "Exosystem", "Macrosystem"],
    answer: 1,
    choiceRefs: ["microsystem", "chronosystem", "exosystem", "macrosystem"],
    hint: "List what the two groups shared, and then find the one thing about the children that differed from the start.",
    explanation: "The city, the year, and the reason for the move were the same for both groups. What differed was the children's stage of life: friends matter much more to a teenager than to a 4-year-old.",
    feedback: [
      "Friends are in the microsystem, but both groups left theirs behind. The children's stage of life explains why it mattered more to one group.",
      "Correct: a person's stage of life is part of the chronosystem, and it is what set the two groups apart.",
      "A parent's job is in the exosystem, and it may have led to the move. But it was the same kind of job for both groups.",
      "Both groups moved to the same city in the same year, so its culture can't explain the difference between them."
    ]
  },
  {
    id: "q-parallel-play-1",
    status: "draft",
    term: "parallel-play",
    ced: ["3.6.A.4.i"], groups: ["social-contexts"],
    difficulty: 1,
    stem: "Mei and Ruben, both 2, sit next to each other at a sand table. Each one fills a bucket, dumps it out, and starts over. Now and then they look at each other's sand, but they don't talk, trade tools, or build anything together. What does their behavior best illustrate?",
    choices: ["Parallel play", "Scaffolding", "Pretend play", "Avoidant attachment"],
    answer: 0,
    choiceRefs: ["parallel-play", "scaffolding", "pretend-play", "avoidant-attachment"],
    hint: "Notice both how near the children are and how little they do as a pair.",
    explanation: "Mei and Ruben do the same thing side by side, but each plays alone.",
    feedback: [
      "Correct: they play next to each other with similar toys, but not with each other.",
      "Scaffolding is help from a more skilled person. Neither child is helping the other.",
      "In pretend play, children act out imaginary roles, such as running a bakery. Mei and Ruben are just filling and dumping buckets.",
      "Avoidant attachment is about how a child acts toward a caregiver, not toward another child."
    ]
  },
  {
    id: "q-adolescent-egocentrism-1",
    status: "draft",
    term: "adolescent-egocentrism",
    ced: ["3.6.A.4.ii"], groups: ["social-contexts"],
    difficulty: 3,
    stem: "Which statement most accurately compares adolescent egocentrism with the egocentrism of a child in the preoperational stage?",
    choices: [
      "Both come from not understanding that other people can have a different point of view.",
      "Both usually end when a child enters the concrete operational stage and can reason logically.",
      "Teens know that others have their own thoughts but overestimate how often those thoughts are about them.",
      "Teens have trouble telling that others see things differently, while young children do this easily."
    ],
    answer: 2,
    choiceRefs: ["egocentrism", "concrete-operational-stage", "adolescent-egocentrism", "egocentrism"],
    hint: "Think about what a self-conscious 13-year-old assumes and what a 4-year-old doesn't yet understand.",
    explanation: "A young child has trouble taking another person's point of view at all. Teens can do it, but they are so focused on themselves that they assume others are focused on them too.",
    feedback: [
      "This describes egocentrism in the preoperational stage only. Teens do understand that others have their own points of view.",
      "Egocentrism in young children fades as they reach this stage, but the adolescent kind appears years later.",
      "Correct: teens can think about other minds, but their focus on themselves leads them to misjudge what is in those minds.",
      "This is backward. Seeing another person's point of view is hard for children in the preoperational stage, not for teens."
    ]
  },
  {
    id: "q-imaginary-audience-1",
    status: "draft",
    term: "imaginary-audience",
    ced: ["3.6.A.4.ii"], groups: ["social-contexts"],
    difficulty: 2,
    stem: "For Dr. Zuniga's study, 40 ninth graders each sat through a class with a smear of paint on one sleeve. Afterward, they guessed how many of their 25 classmates had noticed it. The average guess was 17. When the classmates were asked, an average of 5 had. Which concept best explains the ninth graders' guesses?",
    choices: ["The personal fable", "The imaginary audience", "Stereotype threat", "The social clock"],
    answer: 1,
    choiceRefs: ["personal-fable", "imaginary-audience", "stereotype-threat", "social-clock"],
    hint: "Compare the two averages, and ask what the ninth graders believed about the people around them.",
    explanation: "The ninth graders thought that 17 classmates had noticed the paint, but only 5 had. Teens often feel that everyone is watching them, even when few people are.",
    feedback: [
      "The personal fable is a teen's belief in being unique or safe from harm. These guesses are about being watched.",
      "Correct: they greatly overestimated how much attention others were paying to them.",
      "Stereotype threat is worry about confirming a negative belief about one's group. No group or stereotype is involved here.",
      "The social clock is a culture's timing for events such as marriage and retirement. It has nothing to do with being noticed."
    ]
  },
  {
    id: "q-personal-fable-1",
    status: "draft",
    term: "personal-fable",
    ced: ["3.6.A.4.ii"], groups: ["social-contexts"],
    difficulty: 3,
    stem: "In driver's education, Vince, 16, learns how often teen drivers crash while texting. He believes the numbers and warns his friends about them. But he keeps texting at the wheel, even when he is alone in the car. \"That happens to other people,\" he says. \"It won't happen to me.\" Which concept best explains his behavior?",
    choices: ["Identity diffusion", "The imaginary audience", "Hindsight bias", "The personal fable"],
    answer: 3,
    choiceRefs: ["identity-diffusion", "imaginary-audience", "hindsight-bias", "personal-fable"],
    hint: "Compare what Vince believes about other drivers with what he believes about himself.",
    explanation: "Vince accepts that texting is dangerous for teens in general, but he sees himself as an exception. Many teens feel that they are special in this way and can't be harmed.",
    feedback: [
      "Identity diffusion is not having explored or chosen an identity. It says nothing about feeling safe from danger.",
      "The imaginary audience is a teen's feeling of being watched and judged. Vince does this even when no one can see him.",
      "Hindsight bias is feeling that one knew an outcome all along, once it has happened. Nothing has happened to Vince yet.",
      "Correct: he feels uniquely safe from a danger that he knows is real for everyone else."
    ]
  },
  {
    id: "q-social-clock-1",
    status: "draft",
    term: "social-clock",
    ced: ["3.6.A.5.i"], groups: ["social-contexts"],
    difficulty: 4,
    stem: "Dr. Osman asked adults in two countries for the best age at which to do each of three things. The graph shows the average answers. Which conclusion is best supported?",
    figure: {
      type: "bar",
      title: "Best age for each life event, according to adults",
      alt: "Bar graph of the average age that adults in two countries call best for three life events. Finish school: Country X 21, Country Y 22. Marry: Country X 23, Country Y 30. Have a child: Country X 24, Country Y 32.",
      x: { label: "Life event" },
      y: { label: "Best age (average answer)", min: 0, max: 40, step: 10 },
      categories: ["Finish school", "Marry", "Have a child"],
      series: [
        { name: "Country X", values: [21, 23, 24] },
        { name: "Country Y", values: [22, 30, 32] }
      ],
      showValues: true
    },
    choices: [
      "The two countries have different social clocks for starting a family.",
      "Adults in Country X go through a longer period of emerging adulthood.",
      "Most adults in Country X are married by the time they are 23 years old.",
      "The two countries have the same social clock for all three life events."
    ],
    answer: 0,
    choiceRefs: ["social-clock", "emerging-adulthood", null, "social-clock"],
    hint: "Notice whether people were asked about their own lives or about what they think is right.",
    explanation: "The graph shows when people think life events should happen, which is a culture's social clock. The answers are close for finishing school (21 and 22) but far apart for marrying (23 and 30) and having a child (24 and 32).",
    feedback: [
      "Correct: the expected ages for marrying and having a child are seven and eight years apart.",
      "Emerging adulthood is a time between adolescence and settling down. Country X expects people to settle down soon after school, which suggests less of it.",
      "The graph shows the age that people call best for marrying, not the age at which they really marry.",
      "The clocks nearly match for finishing school (21 and 22), but not for marrying (23 and 30) or having a child (24 and 32)."
    ]
  },
  {
    id: "q-emerging-adulthood-1",
    status: "draft",
    term: "emerging-adulthood",
    ced: ["3.6.A.5.i"], groups: ["social-contexts"],
    difficulty: 4,
    stem: "Dr. Delgado asked 22-year-olds in two regions, \"Do you feel like an adult?\" In Region 1, where most people that age are still studying or trying out jobs, 62% said, \"In some ways yes, in some ways no.\" In Region 2, where most have been married and working for several years, 8% did. What do these results best suggest about emerging adulthood?",
    choices: [
      "It is a biological stage that begins everywhere when puberty ends.",
      "It is a stage of life that is common in some cultures but not in others.",
      "It is a stage that people in Region 2 will reach later in their lives.",
      "It is a stage that people in Region 1 finish sooner than others do."
    ],
    answer: 1,
    choiceRefs: ["puberty", "emerging-adulthood", null, null],
    hint: "The people in both regions are the same age, so look at what else differs.",
    explanation: "People of the same age felt very different depending on how their culture arranges these years. In Region 2, people move into adult roles early, so few feel in between.",
    feedback: [
      "If it were biological, 22-year-olds in both regions should answer alike. They didn't (62% and 8%).",
      "Correct: feeling in between was common only where the culture leaves time between adolescence and adult roles.",
      "Emerging adulthood comes before settling into adult roles. People in Region 2 already have those roles, so they aren't likely to go through it later.",
      "Most people in Region 1 still feel in between at 22, so they haven't finished this stage."
    ]
  },
  {
    id: "q-adverse-childhood-experiences-1",
    status: "draft",
    term: "adverse-childhood-experiences",
    ced: ["5.1.B.2", "3.6.A.7", "0.5"], groups: ["social-contexts", "stress", "statistics"],
    difficulty: 5,
    stem: "Dr. Yazzie surveyed 9,000 adults, all age 60, about adverse childhood experiences (ACEs) and their health. The percentage who had heart disease:\nNo ACEs: 7%\n1 to 3 ACEs: 10%\n4 or more ACEs: 15%\nWhich conclusion is best supported?",
    choices: [
      "Adults with more ACEs had a higher risk, but most of those with four or more didn't have heart disease.",
      "ACEs were a source of stress in childhood, but their link with health had faded by the time people were 60.",
      "Adults with four or more ACEs had about twice the risk, so ACEs caused about half of their heart disease.",
      "ACEs made little difference to health, because most adults in every group didn't have heart disease."
    ],
    answer: 0,
    choiceRefs: ["adverse-childhood-experiences", "adverse-childhood-experiences", "correlation-does-not-equal-causation", "adverse-childhood-experiences"],
    hint: "Compare the groups with one another, and then look at how large each percentage is by itself.",
    explanation: "Heart disease was about twice as common with four or more ACEs (15%) as with none (7%), so the risk was higher. Still, 85% of that group didn't have it. More ACEs went with a higher chance of heart disease, but they didn't decide anyone's future.",
    feedback: [
      "Correct: the percentage rises from 7% to 15%, yet 85% of the group with the most ACEs didn't have heart disease.",
      "ACEs are a source of stress, but the link hadn't faded. At 60, the percentage was still higher in groups with more ACEs.",
      "The risk was about double, but a survey can't show cause. Other things, such as poverty, may be linked to both ACEs and heart disease.",
      "It is true that most adults in every group were free of it, but the risk still doubled from the lowest group to the highest."
    ]
  },

  // ===== Social Psychology & Personality =====
  // attribution
  {
    id: "q-person-perception-1",
    status: "draft",
    term: "person-perception",
    ced: ["4.1.C"], groups: ["attribution"],
    difficulty: 1,
    stem: "Which of the following people is relying most on person perception?",
    choices: [
      "Camila notices that a new neighbor's coat is the same green as her own",
      "Joel guesses that a person across a field is about 50 meters away",
      "Adrian decides within a minute of meeting a new neighbor that she is kind",
      "Usha mishears a word on the phone but uses the topic to figure it out"
    ],
    answer: 2,
    choiceRefs: [null, "depth-perception", "person-perception", "top-down-processing"],
    hint: "This kind of perception goes beyond what the eyes and ears pick up.",
    explanation: "Adrian judges a neighbor's character after a very short meeting. The others are judging a color, a distance, and a sound.",
    feedback: [
      "Camila is noticing the color of an object. She isn't judging what the neighbor is like.",
      "Joel is using depth perception to judge distance. He would do the same if he were looking at a tree.",
      "Correct: Adrian has formed an impression of what the neighbor is like, which is a judgment about a person.",
      "Usha is using context to understand a sound, which is top-down processing. She isn't forming an impression of the caller."
    ]
  },
  {
    id: "q-attribution-1",
    status: "draft",
    term: "attribution",
    ced: ["4.1.A.1"], groups: ["attribution"],
    difficulty: 2,
    stem: "When Silas misses the first day of band camp, the director decides that he must not care about the band. A week later, she learns that a storm had closed the roads near his home, and she decides that the storm kept him away. Learning about the storm led the director to change her",
    choices: ["attribution", "explanatory style", "stereotype", "self-concept"],
    answer: 0,
    choiceRefs: ["attribution", "explanatory-style", "stereotype", "self-concept"],
    hint: "Ask what \"he must not care\" and \"the storm kept him away\" have in common.",
    explanation: "Both of the director's ideas answer the question of why Silas was absent. When she learned about the storm, she replaced one cause with another.",
    feedback: [
      "Correct: she first explained his absence by his attitude and later by the storm, so her explanation of his behavior changed.",
      "An explanatory style is a habit of explaining events in the same way again and again. She changed her explanation of one absence.",
      "A stereotype is a belief about a whole group. Her idea was about Silas alone.",
      "A self-concept is what people think about themselves. She changed what she thought about Silas's absence."
    ]
  },
  {
    id: "q-dispositional-attribution-1",
    status: "draft",
    term: "dispositional-attribution",
    ced: ["4.1.A.1"], groups: ["attribution"],
    difficulty: 2,
    stem: "Four diners see a waiter drop a tray of glasses. Which diner's comment makes a dispositional attribution?",
    choices: [
      "\"They gave him too many glasses to carry at once.\"",
      "\"The floor must be wet over there.\"",
      "\"I would be so embarrassed if that were me.\"",
      "\"He never pays attention to what he's doing.\""
    ],
    answer: 3,
    choiceRefs: ["situational-attribution", "situational-attribution", null, "dispositional-attribution"],
    hint: "Sort the comments by where each one places the cause of the accident.",
    explanation: "Saying that the waiter never pays attention places the cause in his character. A heavy tray or a wet floor would place it in his surroundings.",
    feedback: [
      "This blames the load that the waiter was given, which is part of his situation, not a quality of his.",
      "This is a situational attribution. A wet floor is a cause outside the waiter.",
      "This describes how the diner would feel. It doesn't explain why the waiter dropped the tray.",
      "Correct: this diner explains the accident by what the waiter is like, not by anything around him."
    ]
  },
  {
    id: "q-situational-attribution-1",
    status: "draft",
    term: "situational-attribution",
    ced: ["4.1.A.1"], groups: ["attribution"],
    difficulty: 1,
    stem: "Mabel's bus driver usually jokes with everyone, but today he doesn't say a word. Mabel figures that the icy roads must be taking all of his attention. Her explanation is an example of",
    choices: [
      "a dispositional attribution",
      "a situational attribution",
      "the fundamental attribution error",
      "the just-world phenomenon"
    ],
    answer: 1,
    choiceRefs: ["dispositional-attribution", "situational-attribution", "fundamental-attribution-error", "just-world-phenomenon"],
    hint: "Is the cause that Mabel names inside the driver or outside him?",
    explanation: "Mabel explains the driver's silence by the road conditions, which are outside him, rather than deciding that he is unfriendly.",
    feedback: [
      "This would explain his silence by his personality, such as deciding that he is a rude person.",
      "Correct: the icy roads are part of the driver's circumstances, not part of his personality.",
      "This error overlooks the situation and blames personality. Mabel did the opposite: she considered the roads.",
      "This is the belief that people get what they deserve. Mabel isn't saying that the driver deserves anything."
    ]
  },
  {
    id: "q-explanatory-style-1",
    status: "draft",
    term: "explanatory-style",
    ced: ["4.1.A.2", "0.2"], groups: ["attribution", "research-methods"],
    difficulty: 3,
    stem: "Dr. Quillen wants to measure the explanatory style of college swimmers. Which of the following should she record for each swimmer?",
    choices: [
      "The reasons the swimmer gives for many good and bad races",
      "The reason the swimmer gives for losing the biggest race of the year",
      "How sure the swimmer is of doing well in the next race",
      "How the swimmer's race times compare with a teammate's"
    ],
    answer: 0,
    choiceRefs: ["explanatory-style", "attribution", "self-efficacy", "social-comparison"],
    hint: "One answer can't show a pattern.",
    explanation: "An explanatory style is a person's usual way of explaining events. To see it, Dr. Quillen needs each swimmer's reasons for a number of races that went well or badly.",
    feedback: [
      "Correct: explanations of many events, good and bad, can show the pattern that makes up an explanatory style.",
      "This is one attribution for one event. A single answer can't show how the swimmer usually explains things.",
      "This measures self-efficacy, a belief about what the swimmer can do, not how the swimmer explains what has happened.",
      "Comparing times shows how the swimmer ranks, not how the swimmer explains events."
    ]
  },
  {
    id: "q-optimistic-explanatory-style-1",
    status: "draft",
    term: "optimistic-explanatory-style",
    ced: ["4.1.A.2"], groups: ["attribution"],
    difficulty: 2,
    stem: "Ivy has an optimistic explanatory style. A magazine has just turned down one of her poems. Which of the following is she most likely to think?",
    choices: [
      "\"I'm just not a good writer, so no one will ever print my poems.\"",
      "\"They printed one of my poems last year, but that was only luck.\"",
      "\"This editor likes another kind of poem, so I'll try a new magazine.\"",
      "\"My friend was turned down three times, so I'm doing better than he is.\""
    ],
    answer: 2,
    choiceRefs: ["pessimistic-explanatory-style", "pessimistic-explanatory-style", "optimistic-explanatory-style", "downward-social-comparison"],
    hint: "Ask how long the problem lasts, and how much of her life it affects, in each thought.",
    explanation: "Blaming one editor's taste keeps the bad news small and temporary, so Ivy can expect a better result somewhere else.",
    feedback: [
      "This treats the setback as lasting and as her own fault, which fits a pessimistic explanatory style.",
      "Calling a success luck fits a pessimistic explanatory style. An optimistic one would give her credit for it.",
      "Correct: Ivy sees the setback as limited to one editor and expects that things can go better next time.",
      "This is downward social comparison. It might cheer her up, but it doesn't explain why her poem was turned down."
    ]
  },
  {
    id: "q-pessimistic-explanatory-style-1",
    status: "draft",
    term: "pessimistic-explanatory-style",
    ced: ["4.1.A.2"], groups: ["attribution"],
    difficulty: 2,
    stem: "When Emmett failed his first driving test, he said that he messes up everything he tries. When he passed the second one, he said that the examiner must have been in a good mood. He explains most events in his life this way. His comments best reflect",
    choices: ["an optimistic explanatory style", "self-serving bias", "actor/observer bias", "a pessimistic explanatory style"],
    answer: 3,
    choiceRefs: ["optimistic-explanatory-style", "self-serving-bias", "actor-observer-bias", "pessimistic-explanatory-style"],
    hint: "Compare how he explains the failure with how he explains the success.",
    explanation: "Emmett blames himself for the failure and spreads it to \"everything,\" but he gives the examiner's mood the credit for his success. He does this again and again, so it is a style.",
    feedback: [
      "This would be the reverse: he would see the failure as a one-time problem and take credit for passing.",
      "With self-serving bias, he would credit himself for passing and blame the examiner for failing. He does the opposite.",
      "This bias is about explaining your own behavior and other people's in different ways. Emmett explains only what happens to him.",
      "Correct: he sees a failure as his own fault in everything he does and a success as someone else's good mood."
    ]
  },
  {
    id: "q-actor-observer-bias-1",
    status: "draft",
    term: "actor-observer-bias",
    ced: ["4.1.A.3"], groups: ["attribution"],
    difficulty: 3,
    stem: "Josefina and Ian both took summer jobs as lifeguards, and both say that the pool is close to home and pays well. Josefina says that she took the job for those reasons but that Ian took it because he is the kind of person who likes to be in charge. Which of the following best explains the difference between her two explanations?",
    choices: ["The fundamental attribution error", "Actor/observer bias", "Self-serving bias", "The false consensus effect"],
    answer: 1,
    choiceRefs: ["fundamental-attribution-error", "actor-observer-bias", "self-serving-bias", "false-consensus-effect"],
    hint: "Make sure that your answer covers what she says about herself as well as what she says about Ian.",
    explanation: "Josefina and Ian made the same choice for the same reasons. She points to the situation when she explains her own behavior and to personality when she explains his.",
    feedback: [
      "This could describe only what she says about Ian. It doesn't cover how she explains her own choice.",
      "Correct: she explains her own choice by the situation (pay and distance) and Ian's same choice by his personality.",
      "This bias takes credit for success and blames failure on other things. Taking a summer job is neither a success nor a failure.",
      "This would lead her to assume that Ian thinks as she does. Instead, she gives him a different reason."
    ]
  },
  {
    id: "q-fundamental-attribution-error-1",
    status: "draft",
    term: "fundamental-attribution-error",
    ced: ["4.1.A.3"], groups: ["attribution"],
    difficulty: 4,
    stem: "Dr. Choi flips a coin to decide whether each debater will argue for or against school uniforms. Listeners are told about the coin flip, and then they rate what each debater really thinks about uniforms. Which result would best show the fundamental attribution error?",
    choices: [
      "Listeners say that debaters argued a side because of the coin.",
      "Debaters come to believe in the side that they argued.",
      "Listeners agree most with the debaters they find likable.",
      "Listeners say that debaters believe in the side they argued."
    ],
    answer: 3,
    choiceRefs: ["situational-attribution", "cognitive-dissonance", "peripheral-route", "fundamental-attribution-error"],
    hint: "Find the true cause of what each debater said, and then look for people who overlook it.",
    explanation: "The coin, a part of the situation, decided what each debater said. Listeners who still see the speech as a sign of the debater's own views are giving the situation too little weight.",
    feedback: [
      "This is an accurate situational attribution. The error would be to overlook the coin.",
      "This would be a change in the debaters' own attitudes, as with cognitive dissonance. The error is in how listeners explain the debaters' behavior.",
      "Being swayed by a likable speaker is persuasion through the peripheral route, not a mistake about why someone acted.",
      "Correct: they treat the speech as a sign of the debater's own beliefs, although they know that a coin picked the side."
    ]
  },
  {
    id: "q-self-serving-bias-1",
    status: "draft",
    term: "self-serving-bias",
    ced: ["4.1.A.3"], groups: ["attribution"],
    difficulty: 5,
    stem: "Dr. Shah formed two groups at random. After a reasoning test, she told one group that they had done well and the other that they had done poorly. The graph shows how much each group said that two causes affected their results. If the ratings show self-serving bias, which group was told that it did poorly, and why?",
    figure: {
      type: "bar",
      title: "How each group explained its results",
      alt: "Bar graph of average ratings. Group P rated its own ability 8 and unfair questions 2. Group Q rated its own ability 3 and unfair questions 7.",
      x: { label: "Group" },
      y: { label: "Average rating (0 to 10)", min: 0, max: 10, step: 2 },
      categories: ["Group P", "Group Q"],
      series: [
        { name: "Own ability", values: [8, 3] },
        { name: "Unfair questions", values: [2, 7] }
      ],
      showValues: true
    },
    choices: [
      "Group Q, because it mostly blamed the questions",
      "Group Q, because it mostly blamed its own ability",
      "Group P, because it mostly blamed the questions",
      "Group P, because it mostly pointed to its own ability"
    ],
    answer: 0,
    choiceRefs: ["self-serving-bias", null, null, null],
    hint: "First work out which kind of cause this bias would lead people to choose after bad news.",
    explanation: "People showing self-serving bias take credit for success and blame failure on something else. Group Q points to unfair questions, so it is the group that heard bad news.",
    feedback: [
      "Correct: self-serving bias blames a failure on outside causes, and Group Q rated unfair questions (7) far above ability (3).",
      "This is the right group, but the graph shows the reverse: it rated ability only 3 and unfair questions 7.",
      "Group P gave unfair questions a rating of only 2. Its main explanation was its own ability (8).",
      "Group P did point to ability (8), but with self-serving bias, people do that after a success, not a failure."
    ]
  },
  {
    id: "q-internal-locus-of-control-1",
    status: "draft",
    term: "internal-locus-of-control",
    ced: ["4.1.B", "0.2"], groups: ["attribution", "stress", "research-methods"],
    difficulty: 3,
    stem: "Dr. Whitcomb is writing a survey about health and stress. People will rate how much they agree with each statement. Strong agreement with which statement would best show an internal locus of control?",
    choices: [
      "\"I'm sure that I could learn to run two miles.\"",
      "\"Getting sick is mostly a matter of bad luck.\"",
      "\"How healthy I am depends mostly on my own choices.\"",
      "\"I like who I am, even when I'm not at my best.\""
    ],
    answer: 2,
    choiceRefs: ["self-efficacy", "external-locus-of-control", "internal-locus-of-control", "self-esteem"],
    hint: "Being confident isn't the same as believing that you are in control.",
    explanation: "An internal locus of control is a belief about what decides how things turn out. This statement says that health depends on the person's own choices.",
    feedback: [
      "This shows self-efficacy, confidence about one task. It doesn't say what controls the person's health in general.",
      "This places control in luck, an outside force, so it shows an external locus of control.",
      "Correct: this places control over health inside the person, in the choices that he or she makes.",
      "This shows self-esteem, a sense of one's own worth. It says nothing about what controls events."
    ]
  },
  {
    id: "q-external-locus-of-control-1",
    status: "draft",
    term: "external-locus-of-control",
    ced: ["4.1.B"], groups: ["attribution", "stress"],
    difficulty: 1,
    stem: "Rosalie doesn't worry about job interviews. \"If I'm meant to get the job, I'll get it,\" she says, \"and nothing I do will change that.\" She feels the same way about her health and her friendships, and she finds the idea calming. Rosalie's view best reflects",
    choices: ["an internal locus of control", "an external locus of control", "low self-esteem", "the just-world phenomenon"],
    answer: 1,
    choiceRefs: ["internal-locus-of-control", "external-locus-of-control", "self-esteem", "just-world-phenomenon"],
    hint: "According to Rosalie, what decides how her life turns out?",
    explanation: "Rosalie thinks that her interviews, health, and friendships are all decided by what is \"meant\" to happen and not by anything she does.",
    feedback: [
      "This would be the belief that her own effort decides the outcome. She says that nothing she does will change it.",
      "Correct: she believes that fate, not her own actions, decides what happens to her.",
      "Low self-esteem is a poor opinion of oneself. Rosalie talks about what controls events, not about her own worth.",
      "This is the belief that people get what they deserve. Rosalie says that things are meant to be, not that they are earned."
    ]
  },
  {
    id: "q-mere-exposure-effect-1",
    status: "draft",
    term: "mere-exposure-effect",
    ced: ["4.1.C.1", "0.3"], groups: ["attribution", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Hossain wants to test the mere exposure effect with melodies that her volunteers have never heard. Which procedure should she use?",
    choices: [
      "Play some melodies twice and others 15 times, and then ask how much people like each one.",
      "Play some melodies twice and others 15 times, and then ask people to hum each one.",
      "Play every melody ten times, hand out prizes during some of them, and then ask how much people like each one.",
      "Play every melody once, say which ones are popular, and then ask how much people like each one."
    ],
    answer: 0,
    choiceRefs: ["mere-exposure-effect", "recall", "classical-conditioning", "conformity"],
    hint: "Decide what should differ from melody to melody, and then what should be measured.",
    explanation: "The mere exposure effect predicts that repeated contact alone increases liking. So the number of plays has to vary, nothing else should, and Dr. Hossain has to measure liking.",
    feedback: [
      "Correct: only the number of times each melody is heard changes, and the measure is liking.",
      "This varies exposure, but humming a melody shows how well it is remembered, not how much it is liked.",
      "Here, any difference in liking would come from being paired with prizes, since every melody is heard equally often.",
      "Here, people might like a melody because others do. Every melody is heard once, so exposure doesn't differ."
    ]
  },
  {
    id: "q-self-fulfilling-prophecy-1",
    status: "draft",
    term: "self-fulfilling-prophecy",
    ced: ["4.1.C.2"], groups: ["attribution"],
    difficulty: 3,
    stem: "Rory is told that a new coworker, Lorna, is unfriendly, so he never smiles at her and keeps his answers short. Lorna is warm with everyone else, but within a week she hardly speaks to him. Which of the following best explains why this is a self-fulfilling prophecy, and not just confirmation bias?",
    choices: [
      "Rory noticed only the times when Lorna was unfriendly.",
      "Rory blamed Lorna's personality for how she treated him.",
      "Rory kept his belief after learning that the rumor was false.",
      "Rory's own behavior led Lorna to act as he expected."
    ],
    answer: 3,
    choiceRefs: ["confirmation-bias", "dispositional-attribution", "belief-perseverance", "self-fulfilling-prophecy"],
    hint: "Ask why Lorna treats Rory differently from everyone else.",
    explanation: "Lorna is friendly with others, so the rumor wasn't true to begin with. Rory's cold behavior, which came from what he expected, brought about the unfriendliness.",
    feedback: [
      "Noticing only what fits a belief is confirmation bias. Here, Lorna's behavior toward Rory really did change.",
      "This would be a dispositional attribution. It is about explaining her behavior, not about causing it.",
      "This would be belief perseverance. Nothing in the story tells Rory that the rumor is false.",
      "Correct: his expectation made him act coldly, and his coldness made her pull away, so the expectation came true."
    ]
  },
  {
    id: "q-social-comparison-1",
    status: "draft",
    term: "social-comparison",
    ced: ["4.1.C.3"], groups: ["attribution"],
    difficulty: 1,
    stem: "Malik finishes his first 5K race in 31 minutes and has no idea whether that is good. He looks up the times of all the other runners his age, some faster and some slower, to see where he stands. Which concept does this best illustrate?",
    choices: ["Conformity", "Social facilitation", "Social comparison", "Relative deprivation"],
    answer: 2,
    choiceRefs: ["conformity", "social-facilitation", "social-comparison", "relative-deprivation"],
    hint: "What is Malik using the other runners' times for?",
    explanation: "A time of 31 minutes means little to Malik by itself. He judges it by looking at how other people did.",
    feedback: [
      "Conformity is changing to match a group. Malik isn't changing anything; he is judging his own time.",
      "Social facilitation is how being watched affects a performance. Malik is looking up times after the race is over.",
      "Correct: he uses other runners' times to judge how well he did.",
      "Relative deprivation is feeling worse off than others. Malik is only finding out how he did, and some runners were slower."
    ]
  },
  {
    id: "q-upward-social-comparison-1",
    status: "draft",
    term: "upward-social-comparison",
    ced: ["4.1.C.3", "0.3"], groups: ["attribution", "experimental-design"],
    difficulty: 2,
    stem: "Dr. Bergeron thinks that upward social comparison can inspire beginning guitar players. Before they practice, each beginner will be randomly assigned to watch one video. What should the upward comparison group see?",
    choices: [
      "A player who started last year but still plays worse than they do",
      "A player who started last year and now plays well",
      "A player who started this week and plays about as well as they do",
      "A recording of their own playing from their first lesson"
    ],
    answer: 1,
    choiceRefs: ["downward-social-comparison", "upward-social-comparison", null, null],
    hint: "Picture where the person in each video stands compared with the beginners.",
    explanation: "In an upward comparison, people compare themselves with someone who is doing better. A player who now plays well fits, and starting only a year ago makes that success seem possible.",
    feedback: [
      "Comparing themselves with someone less skilled would be downward social comparison.",
      "Correct: this player is more skilled than the beginners, so they would be comparing themselves upward.",
      "This player is at the same level as the beginners, so the comparison is neither upward nor downward.",
      "This compares the beginners with their own past, not with another person."
    ]
  },
  {
    id: "q-downward-social-comparison-1",
    status: "draft",
    term: "downward-social-comparison",
    ced: ["4.1.C.3"], groups: ["attribution"],
    difficulty: 2,
    stem: "Penny is let down because only 5 of her 12 tomato plants survived the summer. Then she visits a neighbor, who lost 11 of his 12. Penny walks home thinking that she is a pretty good gardener after all. Which concept best explains the change in how she feels?",
    choices: ["Upward social comparison", "Relative deprivation", "Self-serving bias", "Downward social comparison"],
    answer: 3,
    choiceRefs: ["upward-social-comparison", "relative-deprivation", "self-serving-bias", "downward-social-comparison"],
    hint: "Did her neighbor's garden do better or worse than hers?",
    explanation: "Penny's own results didn't change. She felt better because she measured them against those of someone who had done worse.",
    feedback: [
      "This would mean comparing herself with a more successful gardener, but her neighbor lost more plants than she did.",
      "This is feeling worse off than the people around you. After the visit, Penny feels better off.",
      "This would show in how she explains her results, such as blaming the weather. Her feelings changed because of her neighbor's results.",
      "Correct: she compared herself with someone whose garden did worse, and she felt better about her own."
    ]
  },
  {
    id: "q-relative-deprivation-1",
    status: "draft",
    term: "relative-deprivation",
    ced: ["4.1.C.3"], groups: ["attribution"],
    difficulty: 4,
    stem: "Four teams of workers rated how satisfied they were with their raises, from 1 (not at all) to 10 (completely). Each team knew what the team next door got:\nTeam W: got $1,000, next door got $1,000, satisfaction 7\nTeam X: got $1,000, next door got $400, satisfaction 8\nTeam Y: got $3,000, next door got $6,000, satisfaction 3\nTeam Z: got $0, next door got $0, satisfaction 3\nWhich team's rating is best explained by relative deprivation?",
    choices: ["Team W", "Team X", "Team Y", "Team Z"],
    answer: 2,
    choiceRefs: [null, "downward-social-comparison", "relative-deprivation", null],
    shuffle: false,
    hint: "Two teams are equally unhappy. Compare the reason each one has to be.",
    explanation: "Team Y did well in actual dollars, yet it was unhappy. The feeling makes sense only in comparison with the $6,000 that the team next door got.",
    feedback: [
      "Team W got the same raise as the team next door and was fairly satisfied (7), so it didn't seem to feel worse off.",
      "Team X got more than the team next door and was the most satisfied (8). That fits downward social comparison.",
      "Correct: Team Y got the largest of the four raises but rated its satisfaction only 3, because the team next door got twice as much.",
      "Team Z was as unhappy as Team Y (3), but it did no worse than the team next door. It simply got no raise."
    ]
  },
  // attitudes
  {
    id: "q-stereotype-1",
    status: "draft",
    term: "stereotype",
    ced: ["4.2.A.1"], groups: ["attitudes"],
    difficulty: 2,
    stem: "Curtis is about to meet the summer interns, who all go to the same art school. \"Art students are creative, but they're never on time,\" he tells a coworker. He is looking forward to working with them. Curtis's comment is best described as",
    choices: ["prejudice", "a stereotype", "discrimination", "in-group bias"],
    answer: 1,
    choiceRefs: ["prejudice", "stereotype", "discrimination", "in-group-bias"],
    hint: "Is Curtis telling us what he believes, how he feels, or how he treats people?",
    explanation: "Curtis describes what he thinks art students in general are like. He shows no dislike of the interns and hasn't treated them in any way yet.",
    feedback: [
      "Prejudice is an unjustified attitude, usually a negative one. Curtis looks forward to working with the interns; his comment is a belief.",
      "Correct: he applies a general belief about art students to people he hasn't met. A stereotype can include positive and negative parts.",
      "Discrimination is unfair treatment. Curtis hasn't done anything to the interns.",
      "This is favoring your own group. Curtis doesn't compare the interns with a group of his own."
    ]
  },
  {
    id: "q-cognitive-load-1",
    status: "draft",
    term: "cognitive-load",
    ced: ["4.2.A.1", "0.3"], groups: ["attitudes", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Tadesse thinks that people rely more on stereotypes when they are under a heavy cognitive load. All of his volunteers will read about the same stranger and then rate her. What should half of them, chosen at random, also do while they read?",
    choices: [
      "Take as much time as they would like",
      "Sit beside someone who is also reading",
      "Wear a badge with their own name on it",
      "Keep an eight-digit number in mind"
    ],
    answer: 3,
    choiceRefs: [null, "social-facilitation", null, "cognitive-load"],
    hint: "Which activity would leave the least mental effort for the reading?",
    explanation: "To give half of the volunteers a heavy cognitive load, Dr. Tadesse has to add something that takes constant mental effort. Remembering eight digits does that.",
    feedback: [
      "Extra time would make the task easier, not harder. Dr. Tadesse needs to use up more of their mental effort.",
      "Being near others can affect performance, as in social facilitation, but sitting beside someone adds little mental work.",
      "A badge might make people feel less anonymous, but wearing one takes almost no mental effort.",
      "Correct: holding a long number in mind uses up mental effort, which leaves less for judging the stranger carefully."
    ]
  },
  {
    id: "q-prejudice-1",
    status: "draft",
    term: "prejudice",
    ced: ["4.2.A.1"], groups: ["attitudes"],
    difficulty: 3,
    stem: "Two teachers are talking about Eastfield, a nearby high school. Damon says, \"Eastfield students are all into sports. Some of my favorite people went there.\" Celeste says, \"I can't tell you why, but I just can't stand anyone from Eastfield.\" Which statement is most accurate?",
    choices: [
      "Damon's comment shows a stereotype, and Celeste's shows prejudice.",
      "Damon's comment shows prejudice, and Celeste's shows a stereotype.",
      "Damon's comment shows a stereotype, and Celeste's shows discrimination.",
      "Damon's comment shows discrimination, and Celeste's shows prejudice."
    ],
    answer: 0,
    choiceRefs: ["prejudice", "stereotype", "discrimination", "discrimination"],
    hint: "Separate a belief, a feeling, and an action.",
    explanation: "Damon believes that Eastfield students are a certain way but likes them. Celeste has a negative attitude toward all of them and no reason for it.",
    feedback: [
      "Correct: Damon states a general belief about the students, and Celeste reports a dislike that she can't justify.",
      "This is backward. Damon expresses a belief with no dislike, and Celeste expresses dislike without saying what she believes.",
      "Damon's part is right, but discrimination is unfair behavior. Celeste describes a feeling, not something that she did.",
      "Celeste's part is right, but Damon describes a belief. He hasn't treated anyone unfairly."
    ]
  },
  {
    id: "q-discrimination-1",
    status: "draft",
    term: "discrimination",
    ced: ["4.2.A.1", "5.3.A.2"], groups: ["attitudes", "defining-disorders"],
    difficulty: 2,
    stem: "Arturo is the best applicant for a warehouse job. Then the manager learns that he was once treated for depression. She says that she has nothing against him, but because of his past treatment, she gives the job to someone less qualified. Her decision is best described as",
    choices: ["prejudice", "a stereotype", "discrimination", "confirmation bias"],
    answer: 2,
    choiceRefs: ["prejudice", "stereotype", "discrimination", "confirmation-bias"],
    hint: "Think about whether the question asks what she believes, how she feels, or what she did.",
    explanation: "The manager passed over the best applicant because he was once treated for a disorder. That is unfair behavior toward a member of a group.",
    feedback: [
      "Prejudice is an attitude or a feeling. She may have one, but the question is about her decision, which is an action.",
      "A stereotype is a belief about a group. One may lie behind her decision, but refusing to hire him is a behavior.",
      "Correct: she treated Arturo unfairly because of his past depression, whatever she says about her feelings.",
      "This is favoring information that supports a belief. She already saw that Arturo was the best applicant and turned him down anyway."
    ]
  },
  {
    id: "q-implicit-attitude-1",
    status: "draft",
    term: "implicit-attitude",
    ced: ["4.2.A.2", "0.2"], groups: ["attitudes", "research-methods"],
    difficulty: 3,
    stem: "Dr. Abrams wants to measure people's implicit attitudes toward older adults. Which of the following should he record?",
    choices: [
      "How strongly people agree that older adults are good workers",
      "How quickly people match older faces with good and bad words",
      "What people write about older adults in an unsigned note",
      "How warmly people say that they feel toward older adults"
    ],
    answer: 1,
    choiceRefs: [null, "implicit-attitude", "anonymity", null],
    hint: "Which measure doesn't depend on what people know, or are willing to say, about themselves?",
    explanation: "People may not know about their implicit attitudes or may not admit to them. Matching speed can show them without asking for a description.",
    feedback: [
      "Agreeing with a statement shows only an attitude that people know about and are willing to report.",
      "Correct: speed can show an attitude that people don't report because they aren't aware of it or won't admit it.",
      "Leaving off names may make people more honest, but they can still write only about attitudes that they know they have.",
      "This asks people to describe their own feelings, so it misses any attitude that they are unaware of."
    ]
  },
  {
    id: "q-just-world-phenomenon-1",
    status: "draft",
    term: "just-world-phenomenon",
    ced: ["4.2.A.2"], groups: ["attitudes"],
    difficulty: 2,
    stem: "Thieves steal a car from a man's locked garage. The police say that he did everything right, but his neighbor Faye insists that he must have done something to bring this on himself. Which of the following best explains why Faye might think this way?",
    choices: [
      "She thinks that people outside her own group are all alike.",
      "She feels that she knew all along that his car would be stolen.",
      "She is taking credit for a success and blaming others for a failure.",
      "She wants to believe that bad things don't happen to good people."
    ],
    answer: 3,
    choiceRefs: ["out-group-homogeneity-bias", "hindsight-bias", "self-serving-bias", "just-world-phenomenon"],
    hint: "What would Faye have to accept if the man had done nothing wrong?",
    explanation: "The theft of a careful man's car suggests that bad luck can strike anyone. Deciding that he brought it on himself protects the belief that people get what they deserve.",
    feedback: [
      "This is out-group homogeneity bias. Faye is judging one neighbor, not saying that a whole group is the same.",
      "This is hindsight bias, feeling that you saw an outcome coming. Faye says that he caused the theft, not that she expected it.",
      "This is self-serving bias. The theft isn't a success or a failure of Faye's.",
      "Correct: if he somehow deserved it, she can go on seeing the world as a fair place."
    ]
  },
  {
    id: "q-out-group-homogeneity-bias-1",
    status: "draft",
    term: "out-group-homogeneity-bias",
    ced: ["4.2.A.2"], groups: ["attitudes"],
    difficulty: 4,
    stem: "Dr. Kang asked students in two dorms, East Hall and West Hall, how much the residents of each dorm differ from one another, from 1 (all alike) to 10 (all very different). Which concept do the results in the graph best illustrate?",
    figure: {
      type: "bar",
      title: "How much do the residents differ from one another?",
      alt: "Bar graph of average ratings. East Hall students rated East Hall residents 8 and West Hall residents 4. West Hall students rated East Hall residents 4 and West Hall residents 8.",
      x: { label: "Who gave the ratings" },
      y: { label: "Average rating (1 to 10)", min: 0, max: 10, step: 2 },
      categories: ["East Hall students", "West Hall students"],
      series: [
        { name: "East Hall residents", values: [8, 4] },
        { name: "West Hall residents", values: [4, 8] }
      ],
      showValues: true
    },
    choices: ["Out-group homogeneity bias", "In-group bias", "The false consensus effect", "Ethnocentrism"],
    answer: 0,
    choiceRefs: ["out-group-homogeneity-bias", "in-group-bias", "false-consensus-effect", "ethnocentrism"],
    hint: "Read what the rating scale measures before you compare the bars.",
    explanation: "Students in both halls gave their own dorm an 8 and the other dorm a 4. On this scale, a low rating means that the people seem alike.",
    feedback: [
      "Correct: each dorm rated its own residents as varied (8) and the other dorm's as much more alike (4).",
      "In-group bias is favoring your own group. These ratings show how varied people seem, not how good or likable they are.",
      "This is overestimating how many people share your views. No one was asked what others believe.",
      "Ethnocentrism is judging another culture by the standards of your own. The students rated variety, not whether a way of life is right."
    ]
  },
  {
    id: "q-in-group-bias-1",
    status: "draft",
    term: "in-group-bias",
    ced: ["4.2.A.2", "0.3"], groups: ["attitudes", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Alvarado flips a coin to put each volunteer on the Blue Team or the Green Team. The volunteers are strangers, and the teams never meet or compete. Each person then splits $10 between two others, one from each team. Most give more to the person on their own team. Which conclusion is best supported?",
    choices: [
      "People may favor their own group because they know its members better.",
      "People may see the members of the other team as being all alike.",
      "People may favor their own group even when chance decides who is in it.",
      "People everywhere would do the same, because the teams were formed at random."
    ],
    answer: 2,
    choiceRefs: [null, "out-group-homogeneity-bias", "in-group-bias", "random-sampling"],
    hint: "Ask what the two teams really have in common, and what sets them apart.",
    explanation: "The teams differ only in a coin flip and a name. Since people still gave more to their own team, simply belonging to a group seems to be enough for in-group bias.",
    feedback: [
      "The volunteers are strangers and the teams never meet, so knowing one another can't explain the result.",
      "This would be out-group homogeneity bias. The study measured how people split money, not how alike the other team seemed.",
      "Correct: a coin formed the teams, and people still favored their own, so shared history or real differences weren't needed.",
      "The coin gives random assignment to teams. Applying results to people everywhere depends on how the volunteers were chosen in the first place."
    ]
  },
  {
    id: "q-ethnocentrism-1",
    status: "draft",
    term: "ethnocentrism",
    ced: ["4.2.A.2"], groups: ["attitudes"],
    difficulty: 3,
    stem: "Four friends are visiting a country where most people eat dinner at 10 p.m. Which friend's comment best illustrates ethnocentrism?",
    choices: [
      "\"They eat much later here than we do at home, so I'll need a snack.\"",
      "\"People here are all the same, so they must all love late dinners.\"",
      "\"They eat much too late here. At home, we do dinner the right way.\"",
      "\"The four of us are the most fun group of travelers in this whole hotel.\""
    ],
    answer: 2,
    choiceRefs: [null, "out-group-homogeneity-bias", "ethnocentrism", "in-group-bias"],
    hint: "Noticing a difference isn't the same as judging it.",
    explanation: "Calling dinner at home \"the right way\" measures another culture by the speaker's own and puts the speaker's own culture above it.",
    feedback: [
      "This points out a difference and plans for it. It doesn't say that either custom is better.",
      "Seeing the members of another group as all alike is out-group homogeneity bias. This comment doesn't call the custom wrong.",
      "Correct: this friend treats the customs at home as the standard and judges the other culture as wrong for being different.",
      "Favoring your own small group is in-group bias. This comment doesn't judge another culture's customs."
    ]
  },
  {
    id: "q-belief-perseverance-1",
    status: "draft",
    term: "belief-perseverance",
    ced: ["4.2.B.1"], groups: ["attitudes"],
    difficulty: 4,
    stem: "Dr. Pereira gave volunteers scores for how well they could spot fake smiles. Half, chosen at random, got high scores, and half got low ones. She then told everyone that a computer had made up the scores. Even so, the high-score group still rated themselves as better than most people at the task, and the low-score group still rated themselves as worse. Which concept best explains these ratings?",
    choices: ["Confirmation bias", "Belief perseverance", "Self-serving bias", "A self-fulfilling prophecy"],
    answer: 1,
    choiceRefs: ["confirmation-bias", "belief-perseverance", "self-serving-bias", "self-fulfilling-prophecy"],
    hint: "Focus on what everyone had learned by the time they gave the ratings, and remember to explain both groups.",
    explanation: "Once the volunteers knew that the scores were made up, they had no reason to think that they were good or bad at the task. Their beliefs lasted anyway, in both groups.",
    feedback: [
      "This would be looking for or noticing evidence that fits a belief. Here, people kept a belief after its evidence was taken away.",
      "Correct: both groups held on to what the scores had led them to believe, even after learning that the scores meant nothing.",
      "This could lead people to keep a flattering belief, but the low-score group kept an unflattering one.",
      "This would need the scores to change how well people actually spot fake smiles. The study shows only how they rated themselves."
    ]
  },
  {
    id: "q-cognitive-dissonance-1",
    status: "draft",
    term: "cognitive-dissonance",
    ced: ["4.2.B.2"], groups: ["attitudes"],
    difficulty: 4,
    stem: "Dr. Rezaei finds students who oppose a longer school day and asks each one to give a speech to parents in favor of it. They are free to say no, but all of them give the speech. A week afterward, she asks for their opinions again. Based on cognitive dissonance, which result is most likely?",
    choices: [
      "They will oppose a longer day less, because that fits better with what they said.",
      "They will oppose a longer day less, because they want the parents to like them.",
      "They will oppose a longer day more, because they regret having argued for it.",
      "They will oppose a longer day as much as ever, because beliefs outlast evidence."
    ],
    answer: 0,
    choiceRefs: ["cognitive-dissonance", "normative-social-influence", null, "belief-perseverance"],
    hint: "The speech can't be taken back, so ask what the students can still change.",
    explanation: "The students' speeches clash with what they believe. They can't undo a speech, but they can soften their attitude until the two fit together better.",
    feedback: [
      "Correct: their speech and their attitude conflict, and changing the attitude is a way to ease the discomfort.",
      "Changing to be liked is normative social influence. Cognitive dissonance comes from the clash between their own words and attitude, not from what the parents think.",
      "This would widen the gap between what they said and what they believe. Cognitive dissonance pushes people to close it.",
      "This would be belief perseverance. Cognitive dissonance predicts that acting against an attitude can push the attitude to change."
    ]
  },
  // social-influence
  {
    id: "q-social-norm-1",
    status: "draft",
    term: "social-norm",
    ced: ["4.3.A.1"], groups: ["social-influence"],
    difficulty: 1,
    stem: "The movie theater is nearly empty, but Hazel sits down right next to a stranger. No sign or posted rule says that she can't, yet the stranger stares at her and then moves three seats away. What has Hazel gone against?",
    choices: ["A social norm", "A stereotype", "An implicit attitude", "A superordinate goal"],
    answer: 0,
    choiceRefs: ["social-norm", "stereotype", "implicit-attitude", "superordinate-goals"],
    hint: "Why does the stranger seem surprised, when no posted rule was broken?",
    explanation: "No posted rule was broken, yet the stranger's reaction shows that people share an unspoken expectation about where to sit.",
    feedback: [
      "Correct: people in a nearly empty theater are expected to leave some space, although no one says so.",
      "A stereotype is a general belief about a group of people. The stranger is reacting to where Hazel sat.",
      "This is an attitude that a person may not be aware of having. It isn't an expectation about how people should act.",
      "This is a goal that groups can reach only by working together. Hazel and the stranger have no shared project."
    ]
  },
  {
    id: "q-social-influence-theory-1",
    status: "draft",
    term: "social-influence-theory",
    ced: ["4.3.A.2"], groups: ["social-influence"],
    difficulty: 2,
    stem: "In her first week at a new school, June copies how her lab partners hold the test tubes, because they seem to know what they are doing. At lunch, she laughs at jokes she doesn't find funny so that her classmates will like her. Which of the following best explains both of these behaviors?",
    choices: ["Attribution theory", "The elaboration likelihood model", "Trait theory", "Social influence theory"],
    answer: 3,
    choiceRefs: ["attribution", "elaboration-likelihood-model", "trait-theory", "social-influence-theory"],
    hint: "Look for what sets off June's behavior in both places.",
    explanation: "In the lab, June goes along because the others seem to know what is right. At lunch, she goes along to be accepted. Social influence theory covers both kinds of pressure.",
    feedback: [
      "Attribution theory is about how people explain the causes of behavior. June isn't explaining anyone's behavior; she is going along with others.",
      "This model is about how carefully people think about a persuasive message. No one is trying to persuade June of anything.",
      "Trait theory looks to lasting characteristics. June's reasons for acting this way come from the people around her.",
      "Correct: pressure from others shaped both behaviors. She copied her partners to get it right and laughed along to be liked."
    ]
  },
  {
    id: "q-normative-social-influence-1",
    status: "draft",
    term: "normative-social-influence",
    ced: ["4.3.A.2"], groups: ["social-influence"],
    difficulty: 3,
    stem: "All of Reuben's teammates rave about the new team jerseys. At home, Reuben tells his sister that the jerseys are ugly and that his teammates have no taste. But whenever the team is together, he raves about the jerseys too. Which concept best explains what he says to the team?",
    choices: ["Informational social influence", "Normative social influence", "Obedience", "Belief perseverance"],
    answer: 1,
    choiceRefs: ["informational-social-influence", "normative-social-influence", "obedience", "belief-perseverance"],
    hint: "What he tells his sister shows whether the team has changed his mind.",
    explanation: "Reuben privately dislikes the jerseys and doesn't trust his teammates' taste. That leaves wanting to be accepted as the likely reason that he goes along.",
    feedback: [
      "This would mean that he agrees because he thinks his teammates know better. He says that they have no taste.",
      "Correct: he hasn't been convinced, so he is most likely agreeing in public to fit in with the team.",
      "Obedience is following an order from someone in authority. No one told Reuben what to say.",
      "This is keeping a belief after evidence shows that it is wrong. It doesn't explain why he says something that he doesn't believe."
    ]
  },
  {
    id: "q-informational-social-influence-1",
    status: "draft",
    term: "informational-social-influence",
    ced: ["4.3.A.2"], groups: ["social-influence"],
    difficulty: 2,
    stem: "Ansel is waiting for a train in a country where he can't understand the announcements. After one of them, everyone else on the platform picks up their bags and crosses to another platform. Ansel figures that they must know something he doesn't, so he follows them. Which concept best explains why he follows?",
    choices: ["Normative social influence", "Obedience", "Informational social influence", "Social facilitation"],
    answer: 2,
    choiceRefs: ["normative-social-influence", "obedience", "informational-social-influence", "social-facilitation"],
    hint: "What does Ansel hope to get by doing what the others do?",
    explanation: "Ansel isn't sure what to do, and he believes that the others understood the announcement. He goes along because they are a source of information.",
    feedback: [
      "This is going along to be accepted. Ansel isn't worried about what the other passengers think of him.",
      "Obedience is following an order from an authority. Ansel couldn't understand the announcement, so he followed the crowd instead.",
      "Correct: he uses the other passengers' behavior as a clue about where his train will be.",
      "This is how the presence of others changes how well someone does a task. Ansel is deciding where to go."
    ]
  },
  {
    id: "q-persuasion-1",
    status: "draft",
    term: "persuasion",
    ced: ["4.3.A.3"], groups: ["social-influence"],
    difficulty: 2,
    stem: "A town wants its residents to use less water. Which of its plans relies most on persuasion?",
    choices: [
      "Sending residents a $5 gift card after each month of low use",
      "Running ads in which residents explain why they save water",
      "Having officers order residents to turn off their sprinklers",
      "Turning off the fountains in the town's parks at night"
    ],
    answer: 1,
    choiceRefs: ["positive-reinforcement", "persuasion", "obedience", null],
    hint: "Which plan tries to win people over?",
    explanation: "The ads aim to convince residents that saving water is worthwhile. The other plans depend on rewards, orders, or a change that involves no residents at all.",
    feedback: [
      "This rewards people for using less, which is reinforcement. It can change what they do without changing their minds.",
      "Correct: the ads try to change how people think and act by giving them reasons to agree.",
      "This relies on obedience to authority. Residents may stop without being convinced that saving water matters.",
      "This saves water without changing what any resident thinks or does."
    ]
  },
  {
    id: "q-elaboration-likelihood-model-1",
    status: "draft",
    term: "elaboration-likelihood-model",
    ced: ["4.3.A.3.i", "0.2"], groups: ["social-influence", "research-methods"],
    difficulty: 5,
    stem: "Dr. Thapa is testing ads for an electric bike. Some volunteers plan to buy a bike this month, and others have no interest in one. Each ad gives either strong or weak facts about the bike and shows either a famous rider or an unknown one. Which hypothesis best fits the elaboration likelihood model?",
    choices: [
      "The fame of the rider will matter more to people who plan to buy a bike.",
      "The strength of the facts will matter more to people who have no interest in a bike.",
      "The strength of the facts and the fame of the rider will matter equally to everyone.",
      "The strength of the facts will matter more to people who plan to buy a bike."
    ],
    answer: 3,
    choiceRefs: [null, null, null, "elaboration-likelihood-model"],
    hint: "Start with which people are likely to think hard about the ad.",
    explanation: "The model says that people who think carefully about a message are swayed by its evidence, while others rely on surface cues. Planning to buy gives people a reason to think carefully.",
    feedback: [
      "Fame is a surface cue. It should matter more to people who have little reason to think carefully about the ad.",
      "People with no interest have little reason to weigh the facts, so strong and weak ones should affect them about equally.",
      "The model predicts a difference: how carefully people think about a message affects what sways them.",
      "Correct: people about to buy have a reason to think carefully, so the quality of the facts should affect them most."
    ]
  },
  {
    id: "q-central-route-1",
    status: "draft",
    term: "central-route",
    ced: ["4.3.A.3.i"], groups: ["social-influence"],
    difficulty: 2,
    stem: "A famous actor speaks at a town meeting in favor of a new bridge. Nell barely notices who he is. She writes down his figures on cost and traffic, checks them against the city's report, and decides to vote for the bridge. Nell was persuaded through",
    choices: ["the central route", "the peripheral route", "the foot-in-the-door technique", "normative social influence"],
    answer: 0,
    choiceRefs: ["central-route", "peripheral-route", "foot-in-the-door-technique", "normative-social-influence"],
    hint: "What did Nell pay attention to, and what did she ignore?",
    explanation: "Although the speaker is famous, Nell bases her decision on his figures and on the city's report. She thinks carefully about the evidence.",
    feedback: [
      "Correct: she was won over by weighing the evidence, not by who gave the speech.",
      "This would fit if the actor's fame had swayed her. She barely noticed who he was and checked his figures.",
      "This technique starts with a small request and then makes a larger one. No one asked Nell for a small favor first.",
      "This is going along with others to be accepted. Nell made up her mind from the figures."
    ]
  },
  {
    id: "q-peripheral-route-1",
    status: "draft",
    term: "peripheral-route",
    ced: ["4.3.A.3.i"], groups: ["social-influence"],
    difficulty: 1,
    stem: "A TV ad for a toothpaste shows a beautiful beach while cheerful music plays. Rocco couldn't repeat one thing that the ad said about the toothpaste, but the next day he picks that brand. He was most likely persuaded through",
    choices: ["the central route", "the door-in-the-face technique", "the peripheral route", "informational social influence"],
    answer: 2,
    choiceRefs: ["central-route", "door-in-the-face-technique", "peripheral-route", "informational-social-influence"],
    hint: "Which parts of the ad could have affected him, if not what it said?",
    explanation: "Rocco took in none of the ad's claims, so its evidence can't have persuaded him. That leaves its surface features, the beach and the music.",
    feedback: [
      "This would mean that he had thought carefully about the ad's claims. He can't remember any of them.",
      "This technique begins with a large request that is likely to be refused. The ad made no such request.",
      "Correct: the scenery and music swayed him, not any facts about the toothpaste.",
      "This is following others because they seem to know what is right. Rocco wasn't following anyone's example."
    ]
  },
  {
    id: "q-halo-effect-1",
    status: "draft",
    term: "halo-effect",
    ced: ["4.3.A.3.i"], groups: ["social-influence"],
    difficulty: 2,
    stem: "The mechanic who greets Winnie is strikingly good-looking. Before he has even opened the hood of her car, she feels sure that he is honest and good at his job. When he says that she needs new brakes, she agrees right away. Which concept best explains why she trusts him so quickly?",
    choices: ["The mere exposure effect", "A self-fulfilling prophecy", "The just-world phenomenon", "The halo effect"],
    answer: 3,
    choiceRefs: ["mere-exposure-effect", "self-fulfilling-prophecy", "just-world-phenomenon", "halo-effect"],
    hint: "What is the only thing that Winnie really knows about him so far?",
    explanation: "Winnie has seen only the mechanic's looks, not his work. She lets that one trait color her judgment of his honesty and skill.",
    feedback: [
      "This is liking something more after seeing it many times. Winnie has only just met the mechanic.",
      "This would mean that her expectation changed how he acts. Nothing shows that it made him honest or skilled.",
      "This is the belief that people get what they deserve. Winnie is judging his character, not explaining his luck.",
      "Correct: one appealing trait, his looks, led her to assume that he had other good qualities."
    ]
  },
  {
    id: "q-foot-in-the-door-technique-1",
    status: "draft",
    term: "foot-in-the-door-technique",
    ced: ["4.3.A.3.ii", "0.3"], groups: ["social-influence", "experimental-design"],
    difficulty: 4,
    stem: "Dr. Olatunji asked 100 drivers to put a small \"Keep It Clean\" sticker on their cars, and nearly all agreed. A week later, 52% of them agreed to spend a Saturday picking up litter. To find out whether the foot-in-the-door technique raised this number, what should she ask a similar group of drivers to do?",
    choices: [
      "Only to put the sticker on their cars",
      "Only to spend a Saturday picking up litter",
      "To pick up litter for ten Saturdays and then, if they refuse, for one",
      "To put the sticker on their cars and then to spend a Saturday picking up litter"
    ],
    answer: 1,
    choiceRefs: [null, null, "door-in-the-face-technique", "foot-in-the-door-technique"],
    hint: "The new group should differ from the first group in just one way.",
    explanation: "The technique is to make a small request before the large one. A group that hears only the large request shows how many people would have agreed anyway.",
    feedback: [
      "This repeats the first request. It wouldn't show how many people agree to the Saturday without being asked for something small first.",
      "Correct: if fewer than 52% of this group agree, the small first request probably made the difference.",
      "This is the door-in-the-face technique. It would compare two techniques, not show what happens with no technique at all.",
      "This uses the same technique again, so there would still be nothing to compare the 52% with."
    ]
  },
  {
    id: "q-door-in-the-face-technique-1",
    status: "draft",
    term: "door-in-the-face-technique",
    ced: ["4.3.A.3.ii"], groups: ["social-influence"],
    difficulty: 3,
    stem: "Lila and Elias each want to work from home one day a week. Lila asks their boss for five days a week, is turned down, and then asks for one. Elias asks for a single afternoon at home, gets it, and a month later asks for one day a week. Which statement is most accurate?",
    choices: [
      "Lila used the door-in-the-face technique, and Elias used the foot-in-the-door technique.",
      "Lila used the foot-in-the-door technique, and Elias used the door-in-the-face technique.",
      "Lila and Elias both used the door-in-the-face technique, but they asked at different times.",
      "Lila and Elias both used the foot-in-the-door technique, but they asked at different times."
    ],
    answer: 0,
    choiceRefs: ["door-in-the-face-technique", "foot-in-the-door-technique", "door-in-the-face-technique", "foot-in-the-door-technique"],
    hint: "Compare the size of each person's first request, and what the boss said to it.",
    explanation: "After Lila's request for five days was refused, one day seemed small. Elias got a yes to something small and then asked for more.",
    feedback: [
      "Correct: Lila began with a request that was too big to accept, and Elias began with one that was easy to accept.",
      "This is backward. Foot-in-the-door starts small, as Elias did, and door-in-the-face starts with a request likely to be refused.",
      "This fits Lila, but Elias was never turned down. He started with a small request and moved up to a larger one.",
      "This fits Elias, but Lila's first request was the larger one, and it was refused."
    ]
  },
  {
    id: "q-conformity-1",
    status: "draft",
    term: "conformity",
    ced: ["4.3.A.4"], groups: ["social-influence"],
    difficulty: 4,
    stem: "On a busy sidewalk, Dr. Contreras had groups of actors stop and stare up at an ordinary window. She didn't tell anyone else to look. The graph shows what percentage of the people walking by looked up too. Which conclusion is best supported?",
    figure: {
      type: "line",
      title: "People who looked up at the window",
      alt: "Line graph. The percentage who looked up was 4 with no actors, 10 with one, 24 with two, 40 with three, 50 with four, 53 with six, 54 with eight, and 54 with ten.",
      x: { label: "Number of actors looking up", min: 0, max: 10, step: 2 },
      y: { label: "Percentage who looked up", min: 0, max: 80, step: 20 },
      series: [
        { name: "People walking by", points: [[0, 4], [1, 10], [2, 24], [3, 40], [4, 50], [6, 53], [8, 54], [10, 54]] }
      ]
    },
    choices: [
      "Conformity rose by about the same amount with each added actor.",
      "Obedience rose with the size of the group and then leveled off.",
      "Conformity rose with the size of the group and then leveled off.",
      "Obedience rose by about the same amount with each added actor."
    ],
    answer: 2,
    choiceRefs: [null, "obedience", "conformity", "obedience"],
    hint: "Decide what kind of influence this is, and then follow the line all the way to the right.",
    explanation: "People copied what a group was doing without being told to. The line climbs steeply up to four actors and is nearly flat after that.",
    feedback: [
      "The first four actors raised the rate from 4% to 50%. The next six added only 4 more points.",
      "The pattern is right, but obedience means following an authority's orders. No one told these people to look up.",
      "Correct: people followed the group's example, and the rate climbed from 4% to 50% with four actors but reached only 54% with ten.",
      "No one gave an order, so this isn't obedience. The line also flattens after four actors."
    ]
  },
  {
    id: "q-obedience-1",
    status: "draft",
    term: "obedience",
    ced: ["4.3.A.5", "0.3"], groups: ["social-influence", "experimental-design"],
    difficulty: 3,
    stem: "Dr. Cordero has an actor tell people on a sidewalk to pick up a paper cup. On some days, chosen at random, he wears a security guard's uniform, and on the others he wears jeans. More people pick up the cup when he is in uniform. Which choice correctly names the independent variable and the concept that the results show?",
    choices: [
      "The actor's clothing; conformity",
      "Picking up the cup; obedience",
      "Picking up the cup; conformity",
      "The actor's clothing; obedience"
    ],
    answer: 3,
    choiceRefs: ["conformity", null, "conformity", "obedience"],
    hint: "First find what Dr. Cordero controls, and then ask why a uniform would make a difference.",
    explanation: "Dr. Cordero sets what the actor wears and counts how many people pick up the cup. A uniform suggests authority, which made people more likely to do as they were told.",
    feedback: [
      "The variable is right, but conformity is matching a group. These people are following one person's order.",
      "The concept is right, but picking up the cup is what Dr. Cordero measures, so it is the dependent variable.",
      "Picking up the cup is the dependent variable, and there is no group whose behavior people are matching.",
      "Correct: the clothing is what Dr. Cordero changes, and people more often follow an order from someone who seems to have authority."
    ]
  }
];
