/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)
 * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the
 * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);
 * intros: what is spoken before a turn's prompt (<slide>-intro.mp3); dones: a turn's
 * conclusions (<slide>-done.mp3, -done-2.mp3 …); questions and feedback: [the card's text, ms]
 * for <slide>-q1.mp3 … and <slide>-fb-1.mp3 …; openers: [words, ms] for opener-right.mp3 ….
 * This file is generated: don't edit it by hand. */
window.APPSYCH_SKEW = window.APPSYCH_SKEW || {};
window.APPSYCH_SKEW.narration = {
  "lines": {
    "1-1": [3589, 4007, 5777, 9060],
    "1-2": [3237, 4373, 4875, 6011, 3185],
    "2-1": [4779],
    "2-2": [5027, 7156, 5008, 3744, 5625],
    "2-3": [2648, 3906, 2753, 4784, 4299],
    "2-4": [3280],
    "2-5": [7429, 2262],
    "2-6": [4522],
    "3-1": [4769],
    "3-2": [3892, 3603, 3884, 4164],
    "3-3": [7691],
    "3-4": [4866, 5302, 5883, 5861, 3107],
    "4-1": [3994, 4252, 6126, 6185, 4138],
    "4-2": [5707],
    "4-3": [3152, 5375, 2751, 6370],
    "4-4": [6639],
    "5-1": [2044],
    "5-2": [3468, 4944, 3839, 4560]
  },
  "turns": {
    "2-1": 6431,
    "2-4": 4878,
    "2-5": 3358,
    "3-1": 1547,
    "3-3": 1335,
    "4-4": 3218,
    "5-2": 4795
  },
  "more": {
    "2-4": [5848],
    "3-3": [1330],
    "4-4": [2980, 4356]
  },
  "intros": {
    "2-1": 1058,
    "2-4": 1454,
    "3-1": 1110,
    "3-3": 1636,
    "5-2": 845
  },
  "dones": {
    "2-4": [12280, 10544],
    "2-5": [15363],
    "3-1": [8358],
    "3-3": [8345],
    "4-4": [4928]
  },
  "questions": {
    "2-6": [[ "In one city, a few mansions cost far more than the other homes. Which measure best describes a typical home price?", 7237],
      ["Scores on a test form a normal curve. Which measure is the usual choice?", 4637],
      ["Students name their favorite type of music. Which measure can describe the results?", 4723]
    ],
    "4-2": [[ "Hours of video games that high school students played last week. What shape do you expect?", 5298],
      ["IQ scores of 200 adults. What shape do you expect?", 3630],
      ["Star ratings, from 1 to 5, for a very popular movie. What shape do you expect?", 5287],
      ["Scores on a very hard test, where most students get only a few questions right. What shape do you expect?", 6412]
    ],
    "5-1": [[ "What kind of distribution is this?", 1877],
      ["In a positively skewed distribution, how do the mean and the median compare?", 4610],
      ["A city has a few mansions that cost far more than its other homes. Which measure best describes a typical home price?", 7425],
      ["Which variable is most likely to be positively skewed?", 3119],
      ["This distribution is positively skewed. Which line is the mean?", 3932],
      ["What is a distribution with two peaks called?", 2257]
    ]
  },
  "feedback": {
    "2-6": [[ "The few mansions pull the mean up, above what a typical home costs.", 3989],
      ["Correct. The median is the middle price, so a few very high prices don\u2019t pull it up.", 4263],
      ["The mode is the most common price, which may not be near the middle. Look for the measure that splits the homes in half.", 6807],
      ["Correct. In a symmetric distribution all three are about the same, and the mean uses every score.", 5329],
      ["The median would work here, because all three are about the same. But one measure uses the value of every score, so it is the usual choice.", 8869],
      ["The mode would be close here, but it only shows the most common score. Another measure uses the value of every score.", 7182],
      ["Music types are not numbers, so they can\u2019t be added up and divided.", 3857],
      ["Music types have no order, so there is no middle one.", 3057],
      ["Correct. Music types are categories, not numbers, so you can only find the most common one.", 4891]
    ],
    "3-1": [[ "No one can score higher than 20, so the scores can\u2019t stretch out to the right.", 4569],
      ["A few students still score low, and no one can score above 20. So one side stretches out farther than the other.", 6944]
    ],
    "3-3": [[ "The mode is at the peak, where the bars are tallest.", 2798],
      ["The mode is the most common score. Look for the line at the tallest bar.", 4132],
      ["The mean is pulled toward the tail. Which line is closest to the tail?", 3891]
    ],
    "4-2": [[ "Look for a limit. No one can play less than 0 hours. Where do most students fall?", 4903],
      ["Correct. No one can play less than 0 hours. Most students play a few hours, and a few play many more, so the tail is on the right.", 7898],
      ["Correct. IQ tests are designed so that scores form a normal curve, and most scores are far from any limit.", 6171],
      ["Most IQ scores are far from any limit, and the test is designed to give one shape.", 5269],
      ["Most people love this movie. Which limit are most ratings near?", 3750],
      ["Correct. Most people give 4 or 5 stars, and no one can give more than 5. A few low ratings form the tail on the left.", 7434],
      ["Most scores are low. Which limit are they near, and which way can the tail stretch?", 4744],
      ["Correct. Most scores are near the lower limit of 0, and a few high scores form the tail on the right.", 5473]
    ],
    "4-4": [[ "A few high scores pulled the mean above the median.", 2679],
      ["Low scores pull the mean down. The median only moves when scores cross the middle.", 4749]
    ],
    "5-1": [[ "A normal distribution is symmetric. This one has a long tail on one side.", 4997],
      ["The tail shows the direction of the skew. Which side is the long tail on?", 4295],
      ["Correct. The long tail is on the left, toward the lower numbers.", 3019],
      ["A bimodal distribution has two peaks. This one has one peak and a long tail.", 5195],
      ["Correct. The few very high scores pull the mean up, toward the tail.", 3190],
      ["That is true of negative skew. In positive skew the tail is on the right, and it pulls the mean the same way.", 6727],
      ["They are about equal in a symmetric distribution. A long tail pulls the mean away from the median.", 5963],
      ["They can. Both are on the same scale as the scores.", 2933],
      ["The few mansions pull the mean up, above what a typical home costs.", 3989],
      ["Correct. The median isn\u2019t pulled up by a few very high prices.", 2932],
      ["The mode is the most common price, which may not be near the middle.", 3632],
      ["The range measures how spread out the prices are, not their center.", 3694],
      ["IQ tests are designed so that scores form a normal curve.", 3686],
      ["On an easy test, scores bunch up near the top, so the tail is on the left.", 4632],
      ["Correct. The times bunch up near a lower limit, and a few slow times form a tail on the right.", 5244],
      ["Most ratings would be 4 or 5 stars, so the tail is on the left.", 4181],
      ["Line A is at the peak, so it is the mode.", 2588],
      ["Line B is between the other two, so it is the median.", 3285],
      ["Correct. The mean is the line closest to the tail.", 2275],
      ["Correct. A bimodal distribution has two peaks, which often means two groups are mixed together.", 5136],
      ["A skewed distribution has one peak and a long tail. This one has two peaks.", 4758],
      ["A normal distribution has one peak, in the middle.", 2927]
    ]
  },
  "openers": {
    "right": [[ "Good job.", 855],
      ["That's right.", 888],
      ["Nice work.", 878],
      ["You got it.", 855]
    ],
    "wrong": [[ "Not quite.", 891],
      ["Not quite. Look again.", 1460],
      ["Not quite. Try again.", 1561]
    ]
  }
};
