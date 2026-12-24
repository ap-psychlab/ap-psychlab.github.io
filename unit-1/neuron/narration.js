/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)
 * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the
 * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);
 * intros: what is spoken before a turn's prompt (<slide>-intro.mp3); dones: a turn's
 * conclusions (<slide>-done.mp3, -done-2.mp3 …); questions and feedback: [the card's text, ms]
 * for <slide>-q1.mp3 … and <slide>-fb-1.mp3 …; openers: [words, ms] for opener-right.mp3 ….
 * This file is generated: don't edit it by hand. */
window.APPSYCH_NEURON = window.APPSYCH_NEURON || {};
window.APPSYCH_NEURON.narration = {
  "lines": {
    "1-1": [1941, 3861, 5108],
    "1-2": [4854, 4636, 3678],
    "1-3": [3750, 2631, 5334],
    "1-4": [5822, 7382, 4885],
    "1-5": [3414, 6630],
    "1-6": [1597],
    "2-1": [4967, 4860, 2378],
    "2-2": [5654, 3644, 6111],
    "2-3": [2451, 3053, 5113],
    "2-4": [2440],
    "2-5": [6044, 4509, 4075],
    "2-6": [3357],
    "3-1": [2724, 7113, 3907],
    "3-2": [3887, 5545],
    "3-3": [4486, 5673],
    "3-4": [6532, 4832],
    "4-1": [4115],
    "4-2": [3929, 5314, 4780],
    "5-1": [5803, 3422, 4863, 6328, 4887],
    "5-2": [2044],
    "5-3": [5361, 6082, 4752, 4413]
  },
  "turns": {
    "2-4": 2507,
    "2-6": 5922,
    "3-3": 3041,
    "4-1": 5457,
    "5-3": 4099
  },
  "more": {},
  "intros": {
    "1-6": 1805,
    "3-3": 705,
    "5-3": 845
  },
  "dones": {
    "2-4": [7544],
    "2-6": [8970],
    "3-3": [8707],
    "4-1": [7769]
  },
  "questions": {
    "1-6": [[ "Which part receives messages from other neurons?", 2533],
      ["Which part carries the neuron\u2019s message away from the cell body?", 3351],
      ["Which part insulates the axon and speeds the message along?", 3720]
    ],
    "5-2": [[ "Which part of a neuron receives messages from other neurons?", 3294],
      ["This graph shows a neuron\u2019s charge after a message arrived. What happened?", 4291],
      ["The second action potential on this graph came from a much stronger message. How do the two compare?", 5766],
      ["What is a neuron\u2019s resting potential?", 1932],
      ["Right after a neuron fires, it can\u2019t fire again for a moment. What is this called?", 4909],
      ["In multiple sclerosis, the myelin sheath is damaged. What happens to the messages that neurons send?", 6432]
    ]
  },
  "feedback": {
    "1-6": [[ "Correct. Part A is the dendrites, the branches that receive messages.", 3830],
      ["Look for the branches that reach out toward other neurons.", 3033],
      ["Look for the long fiber that leaves the cell body.", 2794],
      ["Correct. Part C is the axon. It carries the message away from the cell body.", 4413],
      ["Look for the layer that is wrapped around the axon.", 2657],
      ["Correct. Part D is the myelin sheath. It insulates the axon and speeds the message along.", 5498]
    ],
    "5-2": [[ "Correct. The dendrites are the branches that receive messages from other neurons.", 4108],
      ["The axon carries the neuron\u2019s own message away from the cell body.", 4115],
      ["The myelin sheath insulates the axon. It does not receive messages.", 4360],
      ["The axon terminals pass the message on to the next cell.", 3394],
      ["There are no small action potentials. A neuron fires completely or not at all.", 4688],
      ["Correct. The charge stayed below the threshold, so the neuron did not fire.", 3822],
      ["Look at the dashed line. The charge has to reach the threshold before the neuron fires.", 5183],
      ["Compare the heights of the two peaks on the graph.", 2319],
      ["Correct. Every action potential is the same size. This is the all-or-none principle.", 5047],
      ["Both crossed the dashed line, so both reached the threshold.", 3403],
      ["Correct. At rest, the inside of a neuron holds a small negative charge.", 3672],
      ["That level is the threshold.", 1622],
      ["That signal is the action potential.", 2209],
      ["That wait is the refractory period.", 2203],
      ["Depolarization is the inside of the neuron becoming positive as it fires.", 4974],
      ["Correct. During the refractory period, the neuron resets and can\u2019t fire again.", 4167],
      ["The threshold is the level the charge must reach before the neuron fires.", 4400],
      ["The resting potential is the charge of a neuron that is not firing.", 4107],
      ["Myelin is what speeds a message along. With less of it, the message can\u2019t go faster.", 5482],
      ["Correct. Without healthy myelin, messages slow down, and some never arrive.", 4031],
      ["An action potential is always the same size. Damage to the myelin changes its speed.", 5682],
      ["A message still moves in one direction. Damage to the myelin changes its speed.", 5110]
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
