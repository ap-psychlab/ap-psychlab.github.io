/* Operant Conditioning Lab: the shared numbers and text, the flags and the event bus. Loaded first.
 *
 * window.APPSYCH_OPERANT (APP in the other files) is the activity's one shared object. Each file
 * reads what it needs from it at the top and adds its own module at the bottom, so the files load
 * in the order index.html lists them:
 *   config.js      $, NS, lerp, clamp, rand, RM; clock (seconds of play); config (CFG in the other files); DEBUG; bus
 *   rig.js         rig          small 3D models drawn flat on a canvas
 *   crew.js        crew         the four animals: their poses, moves and walking
 *   pigeon.js, quad.js, robot.js   models   the pigeon; the cat and the dog; the robot
 *   view.js        view         which part of the 900 x 660 scene shows, and turning points between the two
 *   engine.js      learning     each behavior's strength: pure logic, no page
 *   machine.js     machine      the machine's art, run and timing
 *   stage.js       stage        the canvas over the scene, the animals' places, what holds a station down
 *   game.js        game         the loop
 *   roam.js        roam         the animals moving about during the introduction and before the finale's run
 *   meters.js      meters       the strength meters over a station and over an animal
 *   hand.js        hand         the player's hand, and the things it can pick up
 *   coach.js       coach        the goal line and the coach line
 *   checkpoint.js  checkpoint   the cards after a level
 *   levels.js      levels       the level strip, and starting, running and finishing a level
 *   level-1.js ... level-4.js, finale.js   one file per level: its rules, numbers and words
 *   flow.js        flow         the introduction, How to play, the end card, starting over
 *   debug.js       debug        the ?dev panel
 *   script.js      starts the game (its header lists the test options)
 * A module that needs one loaded after it reads it from APP when called.
 *
 * A level's own numbers and words are in its file; what every level shares is here.
 *
 * bus.on(event, fn), bus.emit(event, a, b): the events are config.EVENTS.
 */
window.APPSYCH_OPERANT=(function(){
'use strict';
var $=function(s){return document.querySelector(s)},NS='http://www.w3.org/2000/svg';
var lerp=function(a,b,t){return a+(b-a)*t},clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

/* ================= config ================= */
var config={
  FORCE_DEBUG:false,           /* true shows the debug tools without ?dev (local testing only) */
  FUSE_SECONDS:7, BALL_TO_GATE:7,
  MACHINE:{                    /* machine timing (seconds unless noted) */
    LAUNCH:.7,                 /* switch flip to ball launched */
    GATE_RISE:1.2, GATE_OK:.9, /* gate rise time; fraction it must have reached when the ball arrives */
    INFLATE:1.8, BALLOON_AWAY:7, /* balloon inflation; rise time until it floats away */
    CRANK_SPEED:200, CRANK_TAU:.25, BLOW_SPEED:150,  /* deg/s while turned; spin-up time constant; fan blows above this */
    PLANK:{rest:9,loaded:14,pressed:-14,speed:60},   /* see-saw angles (deg) and tilt speed (deg/s) */
    AUTO_RESET:600,            /* a finished run resets itself after this long */
    FAN2:false,   /* the second (upper) fan: off; true turns it on */
    WEB:{ON:true,HOLD:3,Y:268},   /* a spider web catches the rising balloon at balloon-base height Y for HOLD seconds, then snaps */
    CLOCK:{BLOW:3.6,WAKE:1.3,FALL:.5,TIP:.8,X:590,Y:280,LAND:301}   /* the fan blows the balloon at a steady speed to the pop point X,Y (BLOW; Y = knot). The clock wakes WAKE s before the balloon gets there and the cuckoo pops out to pin it as it arrives. Then the bucket drops onto the ramp (FALL; LAND = knot height on the ramp) and tips (TIP). */
  },
  WORLD:{w:900,h:660},         /* the scene, in its own units; the floor is the band y 584-660 */
  VIEW:{                       /* the part of the scene that shows (scene units): the whole of it, and each level's close-up of one animal's part */
    FULL:{x:0,y:0,w:900,h:660},
    LEVEL:{1:{x:0,y:474,w:270,h:198},2:{x:36,y:452,w:320,h:234.67},3:{x:331,y:456,w:320,h:234.67},4:{x:590,y:438,w:310,h:227.33}}
  },
  CREW:{                       /* each animal's own part of the floor: where it rests, its size, which way it faces */
    pigeon:{x:80,y:606,s:.54,face:-1,ink:.95},
    cat:{x:492,y:610,s:.78,face:-1,ink:1.05,posture:'sit'},
    dog:{x:262,y:612,s:.8,face:-1,ink:1.05,posture:'sit'},
    robot:{x:682,y:626,s:.76,face:-1,ink:1.05}
  },
  ZONE:{pigeon:[56,92],dog:[228,284],cat:[464,512],robot:[666,712]},   /* how far each may wander along the floor */
  EVENTS:['stepComplete','levelStart','levelDone','actionEnd'],   /* stepComplete(n): the machine finished step n; levelStart(n), levelDone(n); actionEnd(name): the machine is done with a station */
  LEARN:{TOP:3,WORDS:['Hardly ever','Sometimes','Often','Almost always'],CREDIT:1.2},   /* a behavior's strength is a rung from 0 to TOP; the meter's word for each rung; a consequence still counts for a behavior this many seconds after it ends */
  KINDS:[                      /* the four kinds of consequence. add: something was added, not taken away; up: the behavior went up, not down */
    {id:'pr',add:true,up:true,name:'Positive reinforcement'},{id:'pp',add:true,up:false,name:'Positive punishment'},
    {id:'nr',add:false,up:true,name:'Negative reinforcement'},{id:'np',add:false,up:false,name:'Negative punishment'}
  ],
  METER:{WAIT:.3,FILL:.6},     /* seconds: from a consequence landing to the meter moving; how long it moves */
  LEVELS:[                     /* the strip, in order. A level opens once the one before it is done */
    {n:1,name:'Pigeon'},{n:2,name:'Dog'},{n:3,name:'Cat'},{n:4,name:'Robot'},{n:5,name:'Finale',finale:true}
  ],
  SAVE:'conditioning.levels'            /* the saved list of finished levels */
};

/* ================= flags, random numbers, the bus ================= */
var Q=new URLSearchParams(location.search),DEBUG=config.FORCE_DEBUG||Q.has('dev'),
    seed=+(Q.get('seed')||0),SEEDED=Q.has('seed');
if(!seed)seed=Math.floor(Math.random()*1e9)+1;
function rand(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
var bus=(function(){var H={};return{on:function(e,f){(H[e]=H[e]||[]).push(f)},emit:function(e,a,b){(H[e]||[]).forEach(function(f){f(a,b)})}}})();
return{clock:{t:0},$:$,NS:NS,lerp:lerp,clamp:clamp,rand:rand,config:config,DEBUG:DEBUG,SEEDED:SEEDED,bus:bus,
  RM:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),models:{},held:{wirePower:true}};
})();
