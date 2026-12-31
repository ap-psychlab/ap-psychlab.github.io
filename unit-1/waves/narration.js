/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)
 * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the
 * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);
 * intros: what is spoken before a turn's prompt (<slide>-intro.mp3); dones: a turn's
 * conclusions (<slide>-done.mp3, -done-2.mp3 …); questions and feedback: [the card's text, ms]
 * for <slide>-q1.mp3 … and <slide>-fb-1.mp3 …; openers: [words, ms] for opener-right.mp3 ….
 * This file is generated: don't edit it by hand. */
window.APPSYCH_WAVES = window.APPSYCH_WAVES || {};
window.APPSYCH_WAVES.narration = {
  "lines": {
    "1-1": [2152, 2569, 3354],
    "1-2": [4041, 3212],
    "1-3": [2385, 4154],
    "1-4": [1543],
    "2-1": [2052, 2518, 3882],
    "2-2": [3299],
    "2-3": [2570, 8391],
    "2-4": [3486, 4675, 2845],
    "2-5": [1481],
    "3-1": [3151, 6340, 2436],
    "3-2": [3341, 4260, 3273],
    "3-3": [2494, 3260, 5102, 4507, 10295],
    "3-4": [1490],
    "3-5": [3326, 5050, 2775, 2948],
    "3-6": [1978],
    "4-1": [5328, 3269, 3766],
    "4-2": [2069],
    "4-3": [2202, 6884, 5584]
  },
  "turns": {
    "1-4": 3180,
    "2-2": 2148,
    "2-5": 4844,
    "3-4": 1732,
    "3-6": 3055,
    "4-3": 5244
  },
  "more": {
    "1-4": [3725],
    "2-5": [1250, 1201],
    "3-6": [2090]
  },
  "intros": {
    "4-3": 845
  },
  "dones": {
    "1-4": [7227],
    "2-2": [10741],
    "2-5": [7208],
    "3-6": [4822]
  },
  "questions": {
    "4-2": [[ "What does the bracket on this wave measure?", 2122],
      ["These are two light waves, and wave B has the shorter wavelength. How will the two lights compare?", 5780],
      ["These are two sound waves with the same wavelength. How does sound B compare with sound A?", 5182],
      ["A singer holds a note, then slides up to a higher note at the same loudness. What changed about the sound wave?", 6840],
      ["You turn down a dimmer switch. The lamp\u2019s light gets less bright, but its color stays the same. What changed about the light waves?", 7927]
    ]
  },
  "feedback": {
    "1-4": [[ "The peaks are closer together, so the wavelength is shorter. The height of the wave did not change.", 5483]
    ],
    "2-5": [[ "A long wavelength with a low amplitude makes a dim red light.", 3842],
      ["A short wavelength with a high amplitude makes a bright blue light.", 3884]
    ],
    "3-4": [[ "Compare the distance between the peaks. The wave with the higher pitch has the shorter wavelength.", 5382],
      ["Correct. Wave B has the shorter wavelength, so it has the higher pitch.", 3659]
    ],
    "3-6": [[ "A long wavelength makes the pitch low, and a high amplitude makes the sound loud.", 4672]
    ],
    "4-2": [[ "Amplitude is the height of a wave. The bracket runs from one peak to the next.", 4859],
      ["Correct. The distance from one peak to the next is the wavelength.", 3212],
      ["Pitch is how high or low a sound is. The bracket measures a distance on the wave.", 5007],
      ["Brightness is something you see. The bracket measures a distance on the wave.", 4312],
      ["Brightness depends on amplitude, and these two waves are the same height.", 3981],
      ["Correct. The wavelength of a light wave sets its color, so the two lights are different colors.", 4830],
      ["Compare the distance between the peaks. The two wavelengths are different, and wavelength sets something you see.", 6235],
      ["Pitch depends on wavelength, and these two waves have the same wavelength.", 4167],
      ["Correct. Wave B has the higher amplitude, so it is the louder sound.", 3719],
      ["Compare the heights of the two waves. A higher amplitude makes a louder sound.", 4544],
      ["Correct. A higher pitch means a shorter wavelength.", 2276],
      ["A longer wavelength makes a lower pitch.", 2337],
      ["Amplitude sets the loudness, and the loudness stayed the same.", 3394],
      ["Wavelength sets the color, and the color stayed the same.", 3132],
      ["A higher amplitude makes a brighter light.", 2330],
      ["Correct. A lower amplitude makes a dimmer light.", 2288]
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
