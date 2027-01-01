/* Exhibit: the shadow sculpture (Light and Color's annex, the left nook; a pedestal puzzle). Format:
   registry.js, EXHIBIT and PUZZLES.
   A tangle of rounded pieces on thin rods stands between a fixed lamp and a screen. Its shadow is a scatter
   of blobs and sticks until the sculpture is turned just the right way; then they close up into the shadow of
   an owl on a branch. Turning it is the puzzle (one moon shard); its card keeps the explanation until then.
   - See it: straight at the screen from far off (a narrow lens, so the screen is seen flat): the lamp at
     the left, the sculpture in front of the screen's left edge, its shadow in the middle of the screen.
     From the lamp: the camera where the lamp's light comes from, where the sculpture covers its own
     shadow exactly (a shadow is what the lamp can't see). Move the camera opens from the side, where there
     is no owl anywhere in the sculpture.
   - Turning: a drag anywhere (0.45° a pixel) or the arrow keys (to the next 5° that way): left and right turn it
     about its upright axis (all the way round), up and down tip it toward you or away (to ±TILT). Left still
     for REST within TOL of the one pose that works it settles into it (a short ease: its key moment; at once
     under reduced motion) and is solved; turning past the pose does nothing. It starts 140° round and tipped 30°, both multiples of the keys' 5°,
     so the keys can reach the pose exactly. Leaving keeps it where you left it.
   - Until it's solved there is only See it, and a line that says to drag until it's first turned; then the other views come.
   - Once solved (and on later visits), a button mixes it up and lines it up again, and a line says
     which (nothing offers the answer before). It can still be turned by hand, and settles again
     when it comes to the pose from outside TOL (armed: inside TOL it stays where it's put, or a
     slow drag could never leave the pose).
   - How it works: a shadow keeps a point's direction from the lamp and loses its distance. Seen from the lamp's point the
     pieces fit together into the owl, each at its own distance (0.82 to 1.18 of the way to the pivot), so from anywhere
     else they come apart. A piece (PIECES) is two balls and everything between them; its shadow is two discs and what lies
     between those, so a pebble, a tapered feather and a twig are all the same kind of piece. The rods (RODS) hold every
     piece to another and the first to the pivot, and lie inside the owl's shadow at the pose that works. The pivot's own
     shadow is in the owl's body; the post under it leaves by the owl's tail, like a shadow puppet's stick.
     PIECES and RODS fit this lamp only: with LAMP changed they no longer close up. At every pose the whole shadow
     stays on the screen.
   - The shadow is drawn, not shadow-mapped: the sculpture's own triangles once more, flattened onto the screen from the
     lamp's point by a projection matrix (shadowMatrix()) in one flat colour, the screen's colour under the room's dim light
     alone (what the lamp doesn't reach). So it is sharp, the same at High and Low (Low has no shadow maps), costs one draw
     call, and from the lamp's point it is exactly behind the sculpture. Its material is a small shader: the flattened
     points keep their fourth coordinate, so the place on the screen is worked out per pixel (vOn.xy / vOn.z; dividing per
     vertex would bend it across a triangle), and pixels beyond the screen's edge are dropped (the post's shadow runs off
     the bottom; the plinth's falls below it).
   - The lamp's light has no fall-off with distance (decay 0): the sculpture is 2.4 times nearer the
     lamp than the screen and would otherwise be nearly six times as bright.
   - The lamp's shade sits wholly behind the point its light comes from, so the camera can stand at
     that point (From the lamp) without anything to hide.
   - The hall's small model is one mesh (design()'s pieces and rods at a lower detail, coloured by
     vertex) turning slowly on a post that is part of the pedestal's dark stone; no lamp or shadow.
   Colours: --art-sculpt-* (style.css); the rods, post, stands and the gallery's dim light are the
   hollow mask's. debug() gives scripted checks the state. */
(function () {
  'use strict';
  var M = window.APPSYCH_MUSEUM;
  if (!M) return;
  var D2R = Math.PI / 180, ID = 'shadow-sculpture';

  /* ---------- The sculpture: an owl on a branch, as seen from the lamp's point (PLACE) and nowhere else ----------
     In tenths of a millimetre from the pivot (x right, y up, z out of the screen), at the pose that works.
     PIECES: each two balls and everything between them, [x, y, z, radius, x, y, z, radius]. RODS: the two ends. */
  var PIECES = [
    [-3796,-642,4688,731,-4498,849,3874,1286], [2116,2104,-5594,969,1236,3640,-6555,648], [2306,5800,-4003,923,961,5818,-5056,762], [-2052,3358,2679,761,-1508,2342,3286,645],
    [-1461,-3087,2866,801,-1444,-1987,2683,804], [4373,285,-3509,938,4527,-1657,-3042,372], [-5771,2281,3643,546,-6129,1351,3530,216], [-1356,-3299,-529,462,-898,-3530,-129,231],
    [1640,4163,-758,457,1483,5091,-427,210], [-5106,4890,2806,347,-3016,4182,-1148,47], [542,-4966,-6644,463,1610,-5133,-6477,300], [4078,6252,-4010,491,2431,5217,-2459,193],
    [2593,-3723,-5882,470,1907,-2671,-6684,294], [-166,1762,-543,658,132,804,-139,90], [-530,4673,-787,467,-313,4113,-518,93], [-764,4644,-1954,317,-790,4519,-1952,277],
    [-2587,-1749,6240,316,-3210,-1670,6440,296], [-64,4661,-4,291,-73,4557,8,257], [4343,-2267,-2663,420,2461,-2694,-359,98], [-2396,-4838,-4603,299,-135,-5316,-6784,282],
    [228,3717,-2721,334,478,4028,-2743,222], [566,6601,-5647,379,-639,7270,-4480,122], [-1613,6537,3439,185,-2864,6870,5187,52], [-4057,2804,974,254,-4476,2347,813,27],
    [1063,-838,-7502,230,1261,-1879,-7330,122], [3946,3396,-3233,239,1992,3074,-717,45], [-2161,-3027,-557,197,-999,-2783,-1081,71], [-2876,-560,4919,155,-549,-122,1291,19],
    [-4408,-1714,4844,157,-4469,-1269,5267,53], [-298,-4236,-6310,203,-180,-4357,-6196,215], [1267,-5022,-4934,158,2127,-5696,-5973,93], [-3115,-2619,3499,120,-2418,-2205,2619,34],
    [-3877,-1514,3913,188,-4961,-1236,4994,74], [-4359,5931,1403,119,-5545,6301,2771,72], [-3590,5330,351,133,-5713,5145,3269,39], [-2022,4055,1901,227,-2436,4264,2259,195],
    [-2302,2215,5273,119,264,2591,2064,29], [36,-1815,-4380,161,1523,-1733,-7151,47], [2450,5421,-1668,134,420,4986,-741,17], [1949,3224,-4598,133,1733,2923,-3940,30],
    [-3480,3139,-36,118,-4891,3786,1743,39], [-2272,-3603,4122,127,-3708,-2759,6245,24], [-1200,-4308,-2279,115,-1140,-4456,-2205,66], [4575,4930,-4882,135,1862,4643,-1564,36],
    [2425,-903,-1696,126,3556,-177,-3825,35], [2460,-1104,-1555,111,2503,-1409,-1184,68], [3381,-5458,-4874,133,3367,-5625,-4856,75], [2949,-3168,516,121,2869,-3242,466,176],
    [-839,7552,-4307,58,-2831,7136,-1181,116], [4221,6912,-4094,43,3399,6421,-4091,31], [2502,6777,-5566,61,3105,6800,-5191,37], [1920,6727,-4968,60,1881,6667,-5703,37],
    [-5131,2202,3879,312,-5132,2259,4238,196], [-1109,6291,3154,58,-1181,6180,3118,102], [986,6701,-5459,49,1102,6604,-5351,45], [3852,6567,-4898,60,1259,6575,-2033,32],
    [-148,6409,1818,43,-101,6491,1840,24], [179,6778,-6092,52,191,6740,-6076,64], [1240,5600,-6927,64,2271,4926,-7322,79], [-744,4982,981,51,-2888,4900,3945,27],
    [-1067,4814,816,53,-2100,4185,1156,38], [-1312,4786,-637,41,-1262,4734,-589,58], [1514,4329,-6337,53,1514,4511,-6370,69], [212,4315,-2534,49,163,4260,-2562,27],
    [1508,4209,-6257,61,1450,4289,-6317,98], [2430,4073,-2548,46,2049,3931,-2437,34], [-1819,4120,2063,35,-3728,4217,4986,20], [1012,3817,-4642,46,1119,3798,-4555,73],
    [4834,3675,-3958,65,2862,4709,-1658,38], [-3816,3954,3982,35,-4454,3419,4560,22], [1454,3441,-3854,58,1481,3402,-3826,34], [5079,2728,-4342,65,5798,2003,-4477,41],
    [-2089,2028,5189,42,-2806,1940,6112,23], [-3869,1467,5119,32,-3098,630,4388,27], [-123,-179,-5133,60,-48,-430,-5180,44], [-811,-189,-5011,61,-1255,886,-4473,36],
    [-1038,90,1848,44,-1030,23,1866,55], [4507,-1418,-2305,64,5756,-2317,-3740,84], [1169,-2023,-7043,110,1389,-2317,-7152,47], [2654,-1593,-1425,50,5076,-2504,-4238,28],
    [-138,-1979,-4265,61,-516,-2533,-3011,37], [4587,-3093,-3293,62,5411,-3819,-3742,134], [-3029,-570,5365,34,-2390,-1073,4888,27], [1474,-3777,-5035,52,1850,-5050,-6304,49],
    [-1162,5854,-3348,56,-1738,6271,-3026,33], [-6328,-1550,3061,39,-6728,-1580,3444,47], [617,-4263,-5053,48,-261,-4081,-4503,63], [-3596,-2232,3820,49,-4899,-2251,5224,60],
    [-615,-2596,4444,50,-724,-2676,4373,38], [622,-4440,-4223,60,802,-4843,-4587,36], [-1881,-4092,-3793,50,-1099,-4668,-5583,29], [-2927,-3958,-1656,49,-1972,-4589,-3523,29],
    [2729,-5481,-4845,92,2757,-5522,-4815,74], [-6524,-2799,1726,34,-7417,-2685,3334,51], [4719,-5690,-3268,61,2426,-5100,-769,68], [2558,-5481,-3405,64,3782,-6323,-4567,96],
    [-2684,-3076,5157,48,-2635,-3076,5195,44], [2124,-5531,-2018,60,2012,-5570,-2098,96], [3314,-6023,-3213,52,1377,-5300,-510,45], [-2021,6021,4180,38,-2053,5930,4171,23],
    [-140,5568,1523,50,645,4821,1007,30], [-1602,5042,-1560,41,-1669,4902,-1587,21], [1325,4962,-4969,49,1178,4883,-5069,26], [-1480,4909,-403,161,-1573,4926,-480,87],
    [1640,3780,-127,45,1621,3709,-130,64], [-4603,-1530,4256,33,-4587,-1605,4282,21], [-4182,3082,936,48,-3554,2460,1032,73], [-3227,2139,4547,44,-3846,1781,5328,28],
    [-1833,2066,4891,41,-1861,2005,4880,64], [1150,551,-1261,51,1165,717,-1279,32], [5904,-341,-3836,63,5920,-814,-3880,42], [-645,-93,-4520,54,-663,-304,-4497,58],
    [350,-558,-6818,57,-1740,-820,-3175,33], [3635,-855,-1333,54,3315,-1054,-961,73], [-2286,-248,4123,39,-2348,-446,4371,24], [-1505,-1374,4475,48,-1209,-1814,4012,39],
    [-3265,6176,4323,39,-3205,6190,4368,21], [-284,-3310,-1195,50,-187,-3365,-1109,78], [5065,-5069,-3551,50,5164,-5069,-3474,29], [-2579,-1687,5378,38,-2542,-1672,5405,23],
    [1993,-4509,-24,47,2019,-4379,-27,28], [-5387,-3702,116,41,-5322,-3702,167,25], [-4727,2266,4454,227,-5042,2230,4313,139], [779,4005,-472,144,809,4183,-481,36],
    [2518,-5227,-4804,54,2498,-5268,-4812,30], [-2848,-1791,2967,144,-3201,-1900,3195,32], [284,5131,623,144,869,5021,-471,57], [-232,4887,-216,132,-321,5183,634,41],
    [3548,2032,-5729,292,3583,2053,-5705,236], [4275,-2000,-3184,164,4153,-1920,-3293,42], [-2816,-1668,2335,232,-2778,-1668,2365,184], [-50,6439,1961,32,-66,6407,1954,42],
    [-1993,6267,4025,46,-1479,6493,2926,70], [495,5667,-5770,39,-695,5047,-4441,30], [316,4385,-2676,44,1667,3486,-4111,38], [45,4233,-4060,46,870,4447,-7054,41],
    [-5358,1123,2760,42,-5315,1077,2802,74], [-1986,33,3680,33,-1734,573,2931,27], [1278,-2354,-6428,50,2019,-3486,-6451,67], [-2965,-939,5595,45,-3592,-482,5930,75],
    [-2068,-2118,-525,42,-1113,-2922,-374,36], [-944,-3728,-5323,29,-1457,-3677,-3740,39], [3073,1005,-3191,147,2471,1299,-2688,20], [-1892,-3683,-4224,38,-1963,-3626,-4290,31],
    [5735,-4756,-2610,45,2985,-3055,530,23], [198,-4186,-3618,46,515,-5034,-3600,78], [-1472,-3900,-1557,42,-1570,-4027,-1611,34], [-264,-4289,-2435,50,-221,-4308,-2399,27],
    [-1788,-4442,-3319,53,-1714,-4442,-3261,31], [-4646,-3623,-1304,31,-4690,-3657,-1332,42], [-3812,-2721,4706,21,-2961,-2912,3531,34], [-3663,-2809,4540,37,-4258,-2790,5449,21],
    [2256,3628,-1600,141,3507,4546,-3648,40], [1704,2448,-7608,145,419,2450,-6151,28], [-2915,6071,3977,105,-3625,6203,4712,27], [-2338,3979,2393,274,-2346,4027,2378,255],
    [-5497,-1849,4090,177,-5856,-1975,4427,231], [-5268,6783,2575,138,-5251,6724,2600,161], [-4819,6402,2887,32,-4496,6269,2600,63], [4767,-1896,-2787,141,5844,-1107,-3887,37],
    [-2848,-2478,2886,22,-4818,-1503,4244,38], [-5403,1208,2964,96,-5985,939,3807,17], [-6583,-2131,3830,244,-6583,-2131,3830,244], [-2145,6989,4322,30,247,6874,1524,30],
    [-3662,7049,-126,19,-4620,6571,1444,15], [-3733,-2764,5835,286,-3726,-2823,5851,262], [-2983,1254,3918,96,-2971,1116,3952,84], [4028,5237,-4822,203,4028,5237,-4822,203],
    [-1460,5010,-907,121,-1460,5010,-907,121], [3143,3708,-2019,115,2896,3701,-2480,328], [968,3333,-3486,263,968,3333,-3486,263], [1919,1774,-7451,462,1919,1774,-7451,462],
    [1903,4374,-7088,144,1581,5338,-6745,273], [2101,2762,-4170,105,2122,2644,-4133,220], [-3922,-1937,4150,161,-4343,-1577,4979,146]
  ];
  var RODS = [
    [0,0,0,132,804,-139], [0,0,0,-549,-122,1291], [-2108,-415,3721,-2286,-248,4123], [-2876,-560,4919,-3029,-570,5365], [-3029,-570,5365,-3172,-788,5705], [-549,-122,1291,-1038,90,1848],
    [-2876,-560,4919,-3796,-642,4688], [-3796,-642,4688,-4235,-1422,4270], [-4603,-1328,4637,-4449,-1416,5128], [-4428,-1567,4984,-4343,-1577,4979], [-3922,-1937,4150,-4026,-2238,4283],
    [-3596,-2232,3820,-3498,-2156,3334], [-4818,-1503,4244,-4603,-1530,4256], [-2848,-2478,2886,-2418,-2205,2619], [-3115,-2619,3499,-2961,-2912,3531], [-2648,-2342,2909,-2848,-1791,2967],
    [-2848,-1791,2967,-2816,-1668,2335], [-4818,-1503,4244,-5497,-1849,4090], [-5856,-1975,4427,-6583,-2131,3830], [-2418,-2205,2619,-1450,-2350,2744], [-6583,-2131,3830,-7417,-2685,3334],
    [-2961,-2912,3531,-2272,-3603,4122], [-3708,-2759,6245,-3733,-2764,5835], [-3733,-2764,5835,-4258,-2790,5449], [-4266,357,4142,-3353,907,4630], [-3098,630,4388,-2983,1254,3918],
    [-3663,-2809,4540,-2684,-3076,5157], [-4498,849,3874,-5595,1119,3242], [-5403,1208,2964,-5358,1123,2760], [-5793,1028,3529,-6011,1658,3567], [-5771,2281,3643,-5131,2202,3879],
    [-5132,2259,4238,-5042,2230,4313], [-4727,2266,4454,-4454,3419,4560], [-4454,3419,4560,-3728,4217,4986], [-1819,4120,2063,-2022,4055,1901], [-2436,4264,2259,-2338,3979,2393],
    [-2338,3979,2393,-2052,3358,2679], [-1508,2342,3286,-1455,2339,4214], [-2302,2215,5273,-2089,2028,5189], [-2089,2028,5189,-1833,2066,4891], [-2022,4055,1901,-1759,4393,1044],
    [-1067,4814,816,-744,4982,981], [-1067,4814,816,-321,5183,634], [-232,4887,-216,-64,4661,-4], [-321,5183,634,284,5131,623], [284,5131,623,386,5068,1177], [869,5021,-471,1483,5091,-427],
    [-232,4887,-216,-458,4489,-698], [1483,5091,-427,1090,5130,-1047], [1640,4163,-758,1640,3780,-127], [-530,4673,-787,-1312,4786,-637], [-1312,4786,-637,-1480,4909,-403],
    [-1312,4786,-637,-1460,5010,-907], [2450,5421,-1668,2431,5217,-2459], [2431,5217,-2459,2757,4738,-2659], [4575,4930,-4882,4028,5237,-4822], [2757,4738,-2659,3094,4243,-2972],
    [2669,3931,-2276,2896,3701,-2480], [2977,3703,-2328,3301,3290,-2403], [2669,3931,-2276,2430,4073,-2548], [3946,3396,-3233,4183,4016,-3199], [4078,6252,-4010,3399,6421,-4091],
    [3399,6421,-4091,2997,6569,-3952], [1640,4163,-758,779,4005,-472], [3852,6567,-4898,2906,6792,-5315], [2701,6785,-5442,1907,6708,-5210], [1907,6708,-5210,1405,5812,-4709],
    [1405,5812,-4709,1325,4962,-4969], [961,5818,-5056,566,6601,-5647], [-639,7270,-4480,-839,7552,-4307], [566,6601,-5647,986,6701,-5459], [-2302,2215,5273,-3227,2139,4547],
    [961,5818,-5056,495,5667,-5770], [-1460,5010,-907,-764,4644,-1954], [-3733,-2764,5835,-3210,-1670,6440], [-2587,-1749,6240,-2579,-1687,5378], [-5738,-1933,4316,-6596,-1570,3318],
    [-1496,7415,-3275,-1352,5991,-3241], [-302,5252,-4880,317,4303,-5048], [597,4376,-6066,1508,4209,-6257], [1508,4209,-6257,1514,4329,-6337], [1508,4209,-6257,1236,3640,-6555],
    [1514,4329,-6337,1797,4692,-6975], [1581,5338,-6745,1580,5378,-7058], [1526,3133,-6238,843,2449,-6632], [1704,2448,-7608,1919,1774,-7451], [2116,2104,-5594,3548,2032,-5729],
    [1826,2611,-5911,1949,3224,-4598], [1804,3022,-4157,1454,3441,-3854], [1454,3441,-3854,1221,3783,-3638], [762,4088,-3150,478,4028,-2743], [478,4028,-2743,212,4315,-2534],
    [1221,3783,-3638,968,3333,-3486], [1454,3441,-3854,1012,3817,-4642], [132,804,-139,1150,551,-1261], [2116,2104,-5594,2101,2762,-4170], [-321,5183,634,-148,6409,1818],
    [-148,6409,1818,-543,6912,2447], [-1356,6951,3399,-1613,6537,3439], [-1613,6537,3439,-1649,6418,3289], [-1993,6267,4025,-2021,6021,4180], [-2021,6021,4180,-2915,6071,3977],
    [-3149,6115,4220,-3265,6176,4323], [-2021,6021,4180,-1109,6291,3154], [-1455,-2724,2806,-615,-2596,4444], [-1548,6133,-3132,-1602,5042,-1560], [-1602,5042,-1560,-3016,4182,-1148],
    [-5106,4890,2806,-5012,5206,2306], [-4417,4656,1501,-4891,3786,1743], [-3946,3353,551,-3975,2876,968], [-3975,2876,968,-4057,2804,974], [-5012,5206,2306,-4496,6269,2600],
    [-4712,6358,2792,-5154,6179,2319], [-4712,6358,2792,-5268,6783,2575], [-4496,6269,2600,-4304,6729,926], [-6524,-2799,1726,-5387,-3702,116], [-5387,-3702,116,-4646,-3623,-1304],
    [-1508,2342,3286,-1903,211,3432], [3548,2032,-5729,5079,2728,-4342], [3301,3290,-2403,2670,1202,-2854], [3073,1005,-3191,3183,-417,-3122], [2425,-903,-1696,2460,-1104,-1555],
    [2503,-1409,-1184,2654,-1593,-1425], [4277,-2204,-3309,4275,-2000,-3184], [4275,-2000,-3184,4527,-1657,-3042], [4527,-1657,-3042,4767,-1896,-2787], [4767,-1896,-2787,4919,-1714,-2778],
    [4767,-1896,-2787,4343,-2267,-2663], [2503,-1409,-1184,3315,-1054,-961], [5756,-2317,-3740,4859,-3333,-3441], [4424,-356,-3355,5904,-341,-3836], [1581,5338,-6745,179,6778,-6092],
    [-321,5183,634,-50,6439,1961], [-4646,-3623,-1304,-2927,-3958,-1656], [-1972,-4589,-3523,-1881,-4092,-3793], [-1881,-4092,-3793,-1788,-4442,-3319],
    [-1788,-4442,-3319,-1457,-3677,-3740], [-1288,-3694,-4263,-1892,-3683,-4224], [-1972,-4589,-3523,-2396,-4838,-4603], [-135,-5316,-6784,542,-4966,-6644],
    [1610,-5133,-6477,1850,-5050,-6304], [1598,-4197,-5454,1267,-5022,-4934], [1267,-5022,-4934,682,-4573,-4343], [682,-4573,-4343,411,-4754,-3606], [542,-4966,-6644,-298,-4236,-6310],
    [1598,-4197,-5454,2593,-3723,-5882], [2133,-3018,-6419,1774,-3112,-6444], [1523,-2728,-6436,1032,-1760,-6237], [36,-1815,-4380,-138,-1979,-4265], [303,-4466,-3612,-264,-4289,-2435],
    [1598,-4197,-5454,617,-4263,-5053], [-2927,-3958,-1656,-2161,-3027,-557], [-1382,-2864,-908,-1428,-2656,-424], [-1382,-2864,-908,-1356,-3299,-529], [-2161,-3027,-557,-1472,-3900,-1557],
    [-1049,-3454,-261,-284,-3310,-1195], [527,-1788,-5294,-123,-179,-5133], [-1457,-3677,-3740,-1200,-4308,-2279], [2593,-3723,-5882,2518,-5227,-4804], [2518,-5227,-4804,2729,-5481,-4845],
    [1919,1774,-7451,1063,-838,-7502], [1261,-1879,-7330,1169,-2023,-7043], [1063,-838,-7502,350,-558,-6818], [-1051,-734,-4377,-645,-93,-4520], [-645,-93,-4520,-957,166,-4834],
    [-3796,-642,4688,-1505,-1374,4475], [4587,-3093,-3293,2558,-5481,-3405], [2558,-5481,-3405,2124,-5531,-2018], [3378,-6045,-4184,4719,-5690,-3268], [3183,-5295,-1594,2675,-5785,-2321],
    [2426,-5100,-769,1993,-4509,-24], [3378,-6045,-4184,5065,-5069,-3551], [5065,-5069,-3551,5735,-4756,-2610], [3893,-3616,-506,2949,-3168,516], [4719,-5690,-3268,3381,-5458,-4874]
  ];

  /* ---------- The space: the screen is the plane z = 0 facing +z, the pivot's shadow at the origin ---------- */
  var LAMP = { az: 38, el: 8, far: 9, mag: 2.4 };       // the lamp: this far round to the left of the screen's normal and above it (degrees), this far from the pivot's shadow; the screen is mag times as far from it as the sculpture's pivot
  var ROD = 0.006, JOINT = 0.035;                       // the rods' radius and the pivot's ball
  var SCREEN = { x: 0.55, y: -0.13, hw: 3.2, hh: 2.55, frame: 0.16, depth: 0.12 };   // its middle, half its width and height (the shadow's whole reach at any pose, which the slanting light stretches to the right, and a margin)
  var START = { yaw: 140, pitch: -30 }, TILT = 60, TOL = 3, STEP = 5;   // degrees
  var REST = 0.4;                                       // seconds it must be left still within TOL before it settles
  var TURN = 0.45;                                      // degrees a pixel of drag
  var SETTLE = 0.45, MIX = 0.7;                         // seconds: settling into the pose, and the button's moves
  var LIGHT = { sky: 0.55, lamp: 2.6, angle: 34, soft: 0.3 };
  var POST = { to: -1.55, r: 0.025 };                   // the post under the pivot, down to the plinth's top (from the pivot)
  var EPS = 0.006;                                      // the shadow is drawn this far in front of the screen

  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function len(a) { return Math.sqrt(dot(a, a)); }

  // where things stand: the lamp's point (lamp), its aim (aim, a unit vector toward the pivot's shadow) and the
  // sculpture's pivot
  var PLACE = (function () {
    var az = LAMP.az * D2R, el = LAMP.el * D2R, to = [-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    var lamp = mul(to, LAMP.far), aim = mul(to, -1);
    return { lamp: lamp, aim: aim, pivot: add(lamp, mul(aim, LAMP.far / LAMP.mag)) };
  })();

  /* The sculpture in metres. → { pieces: [{ a, ra, b, rb, tone: 0 to 1 }] (its two ends from the pivot and their radii),
     rods: [[a, b], …], reach: the farthest any part of it gets from the pivot } */
  var made = null;
  function design() {
    if (made) return made;
    var rnd = M.rng(M.seedFor(ID)), reach = 0, k = 1e-4;
    var pieces = PIECES.map(function (n) {
      var q = { a: [n[0] * k, n[1] * k, n[2] * k], ra: n[3] * k, b: [n[4] * k, n[5] * k, n[6] * k], rb: n[7] * k, tone: rnd() };
      reach = Math.max(reach, len(q.a) + q.ra, len(q.b) + q.rb);
      return q;
    });
    made = { pieces: pieces, rods: RODS.map(function (n) { return [[n[0] * k, n[1] * k, n[2] * k], [n[3] * k, n[4] * k, n[5] * k]]; }), reach: reach };
    return made;
  }

  /* The sculpture as one BufferGeometry (position, normal, color; not indexed), about its pivot: the pieces (seg: how
     many segments round the thickest; thin ones get fewer), the rods and the pivot's ball. tones: { a, b, rod } as THREE.Color (a piece is somewhere from a to b). */
  function geometry(THREE, seg, tones) {
    var d = design(), pos = [], nor = [], col = [], c = new THREE.Color(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    function take(g, colour) {
      var gp = g.attributes.position.array, gn = g.attributes.normal.array;
      for (var i = 0; i < gp.length; i += 3) { pos.push(gp[i], gp[i + 1], gp[i + 2]); nor.push(gn[i], gn[i + 1], gn[i + 2]); col.push(colour.r, colour.g, colour.b); }
      g.dispose();
    }
    // two balls and what lies between them, turned on a lathe: an arc round the first ball, a straight side where both are touched, an arc round the second
    function piece(a, ra, b, rb, colour) {
      v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      var l = v.length(), n = Math.max(Math.min(seg, 10), Math.round(seg * Math.min(1, 0.35 + Math.max(ra, rb) / 0.06))), arc = Math.max(2, Math.round(n / 4)), pts = [], i, t;
      if (l <= Math.abs(ra - rb) + 1e-5) { if (rb > ra) { a = b; ra = rb; } rb = ra; l = 0; }   // one ball holds the other
      var side = l ? Math.acos(Math.max(-1, Math.min(1, (ra - rb) / l))) : Math.PI / 2;         // where the side leaves the balls, from the far pole
      for (i = 0; i <= arc; i++) { t = Math.PI - (Math.PI - side) * i / arc; pts.push(new THREE.Vector2(Math.max(0, ra * Math.sin(t)), ra * Math.cos(t))); }
      for (i = l ? 0 : 1; i <= arc; i++) { t = side * (1 - i / arc); pts.push(new THREE.Vector2(Math.max(0, rb * Math.sin(t)), l + rb * Math.cos(t))); }
      var g = new THREE.LatheGeometry(pts, n).toNonIndexed();
      if (l) g.applyQuaternion(q.setFromUnitVectors(up, v.multiplyScalar(1 / l)));
      g.translate(a[0], a[1], a[2]);
      take(g, colour);
    }
    d.pieces.forEach(function (p) { piece(p.a, p.ra, p.b, p.rb, c.copy(tones.a).lerp(tones.b, p.tone)); });
    d.rods.forEach(function (r) {
      v.set(r[1][0] - r[0][0], r[1][1] - r[0][1], r[1][2] - r[0][2]);
      var l = v.length(), g = new THREE.CylinderGeometry(ROD, ROD, l, 6, 1, true).toNonIndexed();
      g.applyQuaternion(q.setFromUnitVectors(up, v.multiplyScalar(1 / l)));
      g.translate((r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2, (r[0][2] + r[1][2]) / 2);
      take(g, tones.rod);
    });
    piece([0, 0, 0], JOINT, [0, 0, 0], JOINT, tones.rod);
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return out;
  }
  function tonesOf(pal) { return { a: pal.sculptLump, b: pal.sculptLumpDeep, rod: pal.maskStand }; }
  // the pose: turned yaw about its upright axis, then tipped pitch about the axis across the screen (degrees)
  function pose(THREE, q, yaw, pitch) { return q.setFromEuler(new THREE.Euler(pitch * D2R, yaw * D2R, 0, 'XYZ')); }

  var SEE_X = -1.0;   // See it's camera stands this far left of the pivot's shadow: the lamp, the sculpture and the screen all in a wide picture, the sculpture and the screen in a narrow one
  M.exhibit({
    id: ID,
    title: 'Shadow sculpture',
    fox: 'That tangle on the pedestal casts a shadow. Have you tried turning it?',
    room: 'light-and-color-annex',
    kind: 'pedestal',
    slot: { bay: 1, side: 'left' },
    puzzle: true,
    terms: ['top-down-processing', 'closure', 'figure-and-ground'],
    ced: ['2.1.A.1', '2.1.A.4'],
    hint: {
      keys: 'Sculpture: drag it, or use the arrow keys, to turn it.',
      touch: 'Sculpture: drag to turn it.'
    },
    card: {
      start: { text: 'Turn the sculpture until its shadow becomes something you recognize.', keys: 'Drag it, or use the arrow keys.', touch: 'Drag to turn it.' },
      why: 'A shadow is flat: it loses how far away each piece is. Only as the lamp sees them do the pieces line up into an owl. Maybe you saw it early, with gaps still in it. Your brain fills gaps to see one whole shape, which is called **closure**.',
      more: 'Your brain also picks out a dark **figure** from the light **ground** behind it. And because you know what an owl looks like, a few scattered pieces are enough, which is **top-down processing**.',
      then: { title: 'See how it works', text: 'Look From the lamp: the sculpture exactly covers its own shadow. Then Move the camera: there’s no owl anywhere in it.' }
    },
    views: [
      { id: 'see', label: 'See it', eye: [SEE_X, SCREEN.y, 24], look: [SEE_X, SCREEN.y, 0], fov: 18.5, hfov: 24.5 },   // fov: the whole screen above the view bar when the bar is three rows high
      { id: 'lamp', label: 'From the lamp', later: true, eye: PLACE.lamp, look: [0, 0, 0], fov: 54, hfov: 38 },
      { id: 'around', label: 'Move the camera', later: true, eye: [PLACE.pivot[0] + 10.5, PLACE.pivot[1] + 2.2, PLACE.pivot[2] + 1.5], look: [PLACE.pivot[0] + 0.6, PLACE.pivot[1] - 0.3, PLACE.pivot[2] - 1.2], fov: 36, orbit: { pitch: [5, 70] } }
    ],

    // the small model: the sculpture about 50 cm across on its post, mixed up and turning slowly; one mesh
    build: function (ctx) {
      var THREE = ctx.THREE, k = ctx.kit, S = 0.27, H = 0.5;
      var mesh = new THREE.Mesh(geometry(THREE, 8, tonesOf(ctx.pal)), new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.name = 'shadow-sculpture-model';
      mesh.scale.setScalar(S); mesh.position.y = H;
      pose(THREE, mesh.quaternion, START.yaw, START.pitch);
      k.place(mesh);
      var post = new THREE.CylinderGeometry(0.011, 0.011, H, 6); post.translate(0, H / 2, 0);
      k.add(post, k.mat.stoneDark, { shadow: false });
      ctx.animate(function (t) { pose(THREE, mesh.quaternion, START.yaw + t * 14, START.pitch); });
    },

    space: function (sctx) {
      var THREE = sctx.THREE, sc = sctx.scene, pal = sctx.pal, P = PLACE, d = design();
      var V = function (a) { return new THREE.Vector3(a[0], a[1], a[2]); };
      var dark = new THREE.MeshStandardMaterial({ color: pal.maskStand, roughness: 0.7 });

      // the room's dim light and the lamp's (no fall-off: the header says why)
      var hemi = new THREE.HemisphereLight(pal.maskKey, pal.maskGround, LIGHT.sky);
      var spot = new THREE.SpotLight(pal.sculptLight, LIGHT.lamp, 0, LIGHT.angle * D2R, LIGHT.soft, 0);
      spot.position.copy(V(P.lamp)); spot.target.position.set(SCREEN.x, SCREEN.y, 0);
      sc.add(hemi, spot, spot.target);

      // the screen (its face is the plane z = 0), its frame and its two legs
      var screen = new THREE.Mesh(new THREE.BoxGeometry(2 * SCREEN.hw, 2 * SCREEN.hh, SCREEN.depth), new THREE.MeshLambertMaterial({ color: pal.sculptScreen }));
      screen.position.set(SCREEN.x, SCREEN.y, -SCREEN.depth / 2);
      var frameMat = new THREE.MeshLambertMaterial({ color: pal.sculptFrame }), f = SCREEN.frame, bars = [];
      [[0, SCREEN.hh + f / 2, 2 * SCREEN.hw + 2 * f, f], [0, -SCREEN.hh - f / 2, 2 * SCREEN.hw + 2 * f, f], [-SCREEN.hw - f / 2, 0, f, 2 * SCREEN.hh], [SCREEN.hw + f / 2, 0, f, 2 * SCREEN.hh],
        [-SCREEN.hw * 0.72, -SCREEN.hh - f - 1.6, f, 3.2], [SCREEN.hw * 0.72, -SCREEN.hh - f - 1.6, f, 3.2]].forEach(function (b) {
        var g = new THREE.BoxGeometry(b[2], b[3], SCREEN.depth + 0.1); g.translate(SCREEN.x + b[0], SCREEN.y + b[1], -SCREEN.depth / 2);
        bars.push(g);
      });
      var frame = new THREE.Mesh(THREE.mergeGeometries(bars, false), frameMat);
      sc.add(screen, frame);

      // the sculpture on its post and plinth
      var turner = new THREE.Group();
      turner.position.copy(V(P.pivot));
      var geo = geometry(THREE, 24, tonesOf(pal));
      var body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
      turner.add(body);
      var postGeo = new THREE.CylinderGeometry(POST.r, POST.r, -POST.to - JOINT * 0.5, 12); postGeo.translate(0, (POST.to - JOINT * 0.5) / 2, 0);
      var post = new THREE.Mesh(postGeo, dark);
      post.position.copy(turner.position);
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 3.6, 48), dark);
      plinth.position.set(P.pivot[0], P.pivot[1] + POST.to - 1.8, P.pivot[2]);
      sc.add(turner, post, plinth);

      // the lamp: a shade wholly behind the point its light comes from, its bulb, an arm and a stand
      var lampHead = new THREE.Group();
      lampHead.position.copy(V(P.lamp)); lampHead.lookAt(0, 0, 0);   // its +z toward the pivot's shadow, so −z is behind the light
      var brass = new THREE.MeshStandardMaterial({ color: pal.sculptFrame, emissive: pal.sculptFrame, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide });   // it glows a little, or the lamp is a black shape against the dark gallery
      var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 0.42, 28, 1, true), brass);
      shade.rotation.x = -Math.PI / 2; shade.position.z = -0.24;          // its wide mouth toward the screen, 3 cm behind the light's point
      var cap = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), shade.material); cap.position.z = -0.45;
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: pal.sculptLight, toneMapped: false })); bulb.position.z = -0.16;
      lampHead.add(shade, cap, bulb);
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6, 10), brass);
      stand.position.set(P.lamp[0] - P.aim[0] * 0.5, P.lamp[1] - 3.2, P.lamp[2] - P.aim[2] * 0.5);
      sc.add(lampHead, stand);

      /* the shadow: the sculpture's and the post's triangles flattened onto the screen from the lamp's point (header) */
      var shade0 = pal.sculptScreen.clone().multiply(pal.maskKey.clone().add(pal.maskGround).multiplyScalar(0.5 * LIGHT.sky / Math.PI));   // the screen under the dim light alone (a wall's share of a hemisphere light, Lambert)
      var shadowMat = new THREE.ShaderMaterial({
        uniforms: { col: { value: shade0 }, box: { value: new THREE.Vector4(SCREEN.x - SCREEN.hw, SCREEN.y - SCREEN.hh, SCREEN.x + SCREEN.hw, SCREEN.y + SCREEN.hh) } },
        vertexShader: 'varying vec3 vOn; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vOn = w.xyw; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform vec3 col; uniform vec4 box; varying vec3 vOn;\nvoid main(){ vec2 p = vOn.xy / vOn.z; if (p.x < box.x || p.y < box.y || p.x > box.z || p.y > box.w) discard; gl_FragColor = vec4(col, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
        side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2
      });
      var flat = shadowMatrix(THREE, P.lamp);
      function flattened(g) {
        var m = new THREE.Mesh(g, shadowMat);
        m.matrixAutoUpdate = false; m.frustumCulled = false;
        sc.add(m);
        return m;
      }
      var bodyShadow = flattened(geo), postShadow = flattened(postGeo);
      post.updateMatrixWorld(true);
      postShadow.matrix.multiplyMatrices(flat, post.matrixWorld); postShadow.matrixWorldNeedsUpdate = true;

      /* state: where it's turned, the move it's making by itself (settling into the pose, or the button's), the controls */
      var solvedHere = sctx.isSolved();
      var yaw = solvedHere ? 0 : START.yaw, pitch = solvedHere ? 0 : START.pitch, move = null, ui = {};
      var still = 0;             // seconds since it was last turned
      var armed = !solvedHere;   // it settles into the pose only on coming to it from outside TOL, or a drag could never leave it
      var qNow = new THREE.Quaternion(), qA = new THREE.Quaternion();
      function off() { return 2 * Math.acos(Math.min(1, Math.abs(pose(THREE, qA, yaw, pitch).w))) / D2R; }   // degrees from the pose that works
      function place() {
        if (move) qNow.slerpQuaternions(move.from, move.to, move.k * move.k * (3 - 2 * move.k));
        else pose(THREE, qNow, yaw, pitch);
        turner.quaternion.copy(qNow);
        turner.updateMatrixWorld(true);
        bodyShadow.matrix.multiplyMatrices(flat, body.matrixWorld); bodyShadow.matrixWorldNeedsUpdate = true;
      }
      function wrap(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
      // glide to a pose (at once under reduced motion); then: what to do on arriving
      function glideTo(y, p, secs, then) {
        var from = qNow.clone(), to = pose(THREE, new THREE.Quaternion(), y, p);
        yaw = y; pitch = p;
        if (sctx.reduced()) { move = null; place(); if (then) then(); }
        else move = { from: from, to: to, k: 0, secs: secs, then: then };
        refresh();
      }
      function lined() { return !move && off() < 0.01; }
      function check() {
        if (off() >= TOL) armed = true;
        if (move || !armed || off() >= TOL || still < REST) return;
        armed = false;
        glideTo(0, 0, SETTLE, function () { if (!sctx.isSolved()) { sctx.solve(); showControls(); } refresh(); });
      }
      function turn(dy, dp) {
        if (move) return;
        yaw = wrap(yaw + dy); pitch = Math.max(-TILT, Math.min(TILT, pitch + dp));
        still = 0; place(); refresh(); check();
        if (ui.tip) { ui.tip.remove(); ui.tip = null; ui.el.hidden = !ui.el.children.length; }
      }
      // from v to the next multiple of STEP that way, so that the keys can reach the pose after a drag too
      function grid(v, d) { return !d ? 0 : (d > 0 ? Math.floor(v / STEP + 1e-6) + 1 : Math.ceil(v / STEP - 1e-6) - 1) * STEP - v; }
      function refresh() {
        if (!ui.btn) return;
        var on = lined() || (move && yaw === 0 && pitch === 0);
        ui.btn.textContent = on ? 'Mix it up' : 'Line it up';
        var text = lined() ? 'Lined up: the shadow is an owl.' : 'Mixed up.';
        if (ui.read.textContent !== text) ui.read.textContent = text;
      }
      // the button and its line, only once it's solved (no "show the answer" before)
      function showControls() {
        if (!ui.el || ui.btn || !sctx.isSolved()) return;
        ui.btn = document.createElement('button');
        ui.btn.type = 'button'; ui.btn.className = 'btn alt';
        ui.btn.addEventListener('click', function () {
          if (move) return;
          if (lined()) glideTo(START.yaw, START.pitch, MIX, function () { armed = true; }); else { armed = false; glideTo(0, 0, MIX); }
        });
        ui.read = document.createElement('span');
        ui.read.className = 'view-read'; ui.read.setAttribute('role', 'status');
        ui.el.appendChild(ui.btn); ui.el.appendChild(ui.read);
        ui.el.hidden = false;
        refresh();
      }
      place();

      return {
        update: function (dt) {
          still += dt; check();
          if (!move) return;
          move.k = Math.min(1, move.k + dt / move.secs);
          var done = move.k >= 1, then = move.then;
          place();
          if (done) { move = null; place(); if (then) then(); refresh(); }
        },
        controls: function (el) {
          ui = { el: el }; showControls();
          if (!ui.btn) { ui.tip = document.createElement('span'); ui.tip.className = 'view-read'; ui.tip.textContent = 'Drag to turn the sculpture'; el.appendChild(ui.tip); }   // until it's first turned
        },
        drag: function (dx, dy) { turn(dx * TURN, dy * TURN); },
        key: function (code) {
          var k = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[code];
          if (!k) return false;
          turn(grid(yaw, k[0]), grid(pitch, k[1]));
          return true;
        },
        leave: function () { if (move) { var then = move.then; move = null; place(); if (then) then(); } ui = {}; },
        // for scripted checks: the pose, how far it is from the one that works, and where everything is in the space
        debug: function () {
          turner.updateMatrixWorld(true);
          var v = new THREE.Vector3();
          return { yaw: yaw, pitch: pitch, off: +off().toFixed(3), moving: !!move, lined: lined(), solved: sctx.isSolved(), tol: TOL, step: STEP, tilt: TILT, start: START,
            lamp: P.lamp, pivot: P.pivot, reach: d.reach, screen: SCREEN, eps: EPS, shade: '#' + shade0.getHexString(),
            pieces: d.pieces.map(function (p) { return [p.a, p.b].map(function (e, i) { v.set(e[0], e[1], e[2]).applyMatrix4(turner.matrixWorld); return [v.x, v.y, v.z, i ? p.rb : p.ra]; }); }), rods: d.rods.length };
        }
      };
    }
  });

  /* The matrix that flattens a point onto the plane z = EPS along the line from the lamp's point through it (a point's
     fourth coordinate comes out as its distance in front of the lamp along z, so everything between lamp and screen is kept) */
  function shadowMatrix(THREE, lamp) {
    var k = lamp[2] - EPS;
    return new THREE.Matrix4().set(
      k, 0, -lamp[0], lamp[0] * EPS,
      0, k, -lamp[1], lamp[1] * EPS,
      0, 0, -EPS, lamp[2] * EPS,
      0, 0, -1, lamp[2]);
  }
})();
