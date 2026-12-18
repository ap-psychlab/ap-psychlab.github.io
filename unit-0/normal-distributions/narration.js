/* Narration audio for this lesson: which lines have a recording (assets/narration/<slide>-<line>.mp3)
 * and how long each is, in ms (null: no recording; the line is shown as text only); turns: the
 * Your-turn prompts (<slide>-turn.mp3); more: a turn's later prompts (<slide>-turn-2.mp3 …);
 * intros: what is spoken before a turn's prompt (<slide>-intro.mp3); dones: a turn's
 * conclusions (<slide>-done.mp3, -done-2.mp3 …).
 * Written by tools/narration/render.py; don't edit by hand. */
window.APPSYCH_ND = window.APPSYCH_ND || {};
window.APPSYCH_ND.narration = {
  "voice": "af_heart",
  "speed": 0.9,
  "lines": {
    "1-1": [5479, 1588, 3027, 8141],
    "1-2": [3371, 3353],
    "1-3": [4170, 1156, 1184, 1131, 1095],
    "1-4": [2313, 3188, 8695, 3863, 3543],
    "1-5": [3275],
    "2-1": [1916, 3582, 5155, 3128, 3636],
    "2-2": [3163, 3707, 1593, 3760, 2798],
    "3-1": [5941, 1795, 1813, 2959, 3269, 3999, 3632, 4550, 1809, 4873, 4157],
    "3-2": [1872],
    "3-3": [2078, 4575, 5133],
    "3-4": [6630, 2311, 5394, 5412],
    "3-5": [7580, 4713, 3794, 4698],
    "3-6": [2894, 9730, 5887, 10591],
    "3-7": [4526, 5738, 12021, 7539],
    "4-1": [5031],
    "4-2": [10703, 7123, 6805, 5380],
    "4-3": [2569, 6444, 6678],
    "5-2": [3636, 5442, 4007, 10994, 7422]
  },
  "turns": {
    "1-2": 2360,
    "1-3": 2482,
    "1-5": 6479,
    "3-2": 938,
    "3-4": 5531,
    "3-5": 7934,
    "3-6": 9973,
    "3-7": 6444,
    "4-1": 2724,
    "4-3": 3252,
    "5-2": 3669
  },
  "more": {
    "3-2": [1233, 1045],
    "4-1": [2932, 1705]
  },
  "intros": {
    "1-2": 1267,
    "1-3": 1546,
    "3-4": 1308,
    "3-6": 1076,
    "3-7": 1685,
    "5-2": 845
  },
  "dones": {
    "1-3": [9638],
    "1-5": [6392, 7027],
    "3-2": [5619],
    "3-4": [8138],
    "3-6": [7316],
    "3-7": [13373],
    "4-3": [12441]
  }
};
