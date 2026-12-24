/* Condition the Cat: the shared numbers and text, the flags and the event bus. Loaded first.
 *
 * window.APPSYCH_CAT (APP in the other files) is the activity's one shared object. Each file
 * reads what it needs from it at the top and adds its own module at the bottom, so the files load
 * in the order index.html lists them:
 *   config.js      $, NS, lerp, clamp, rand, RM; config (CFG in the other files); DEBUG; bus
 *   rig.js         rig          small 3D models drawn flat on a canvas
 *   crew.js        crew         the four animals: their poses, moves and walking
 *   pigeon.js, quad.js, robot.js   models   the pigeon; the cat and the dog; the robot
 *   view.js        view         which part of the 900 x 660 scene shows, and turning points between the two
 *   engine.js      learning     each behavior's strength: pure logic, no page
 *   machine.js     machine      the machine's art, run and timing
 *   stage.js       stage        the canvas over the scene, the animals' places, what holds a station down
 *   tools.js       tools        the level's button in the scene's corner
 *   game.js        game         the loop
 *   meters.js      meters       the strength meters over a station and over an animal
 *   coach.js       coach        the goal line and the coach line
 *   checkpoint.js  checkpoint   the cards after a level
 *   levels.js      levels       the level strip, and starting, running and finishing a level
 *   level-1.js ... level-4.js, finale.js   one file per level: its rules, numbers and words
 *   flow.js        flow         the opening panel, How to play, the end card, starting over
 *   debug.js       debug        the ?dev panel
 *   script.js      starts the game (its header lists the test options)
 * A module that needs one loaded after it reads it from APP when called.
 *
 * A level's own numbers and words are in its file; what every level shares is here.
 *
 * bus.on(event, fn), bus.emit(event, a, b): the events are config.EVENTS.
 */
window.APPSYCH_CAT=(function(){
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
    CRANK_SPEED:400, CRANK_TAU:.25, BLOW_SPEED:150,  /* deg/s while turned; spin-up time constant; fan blows above this */
    PLANK:{rest:9,loaded:14,pressed:-14,speed:60},   /* see-saw angles (deg) and tilt speed (deg/s) */
    AUTO_RESET:600,            /* a finished run resets itself after this long */
    FAN2:false,   /* the second (upper) fan: off; true turns it on */
    WEB:{ON:true,HOLD:3,Y:268},   /* a spider web catches the rising balloon at balloon-base height Y for HOLD seconds, then snaps */
    CLOCK:{BLOW:3.6,WAKE:1.3,FALL:.5,TIP:.8,X:590,Y:280,LAND:301}   /* the fan blows the balloon at a steady speed to the pop point X,Y (BLOW; Y = knot). The clock wakes WAKE s before the balloon gets there and the cuckoo pops out to pin it as it arrives. Then the bucket drops onto the ramp (FALL; LAND = knot height on the ramp) and tips (TIP). */
  },
  WORLD:{w:900,h:660},         /* the scene, in its own units; the floor is the band y 584-660 */
  VIEW:{                       /* the part of the scene that shows (scene units): the whole of it, and each level's close-up of one section */
    FULL:{x:0,y:0,w:900,h:660},
    LEVEL:{1:{x:0,y:480,w:264,h:180},2:{x:104,y:462,w:290,h:198},3:{x:330,y:446,w:314,h:214},4:{x:580,y:442,w:320,h:218}}
  },
  CREW:{                       /* each animal's own section of the floor: where it rests, its size, which way it faces */
    pigeon:{x:84,y:604,s:.5,face:-1,ink:.9},
    cat:{x:204,y:570,s:.66,face:1,ink:1,posture:'lie'},
    dog:{x:512,y:618,s:.74,face:-1,ink:1.05,posture:'sit'},
    robot:{x:682,y:626,s:.76,face:-1,ink:1.05}
  },
  EVENTS:['tool','stepComplete','levelStart','levelDone','actionEnd'],   /* tool(id): the level's button was pressed; stepComplete(n): the machine finished step n; levelStart(n), levelDone(n); actionEnd(name): the machine is done with a station */
  LEARN:{TOP:3,WORDS:['Hardly ever','Sometimes','Often','Almost always'],CREDIT:.9},   /* a behavior's strength is a rung from 0 to TOP; the meter's word for each rung; a consequence still counts for a behavior this many seconds after it ends */
  METER:{WAIT:.3,FILL:.6},     /* seconds: from a consequence landing to the meter moving; how long it moves */
  LEVELS:[                     /* the strip, in order. A level opens once the one before it is done */
    {n:1,name:'Pigeon'},{n:2,name:'Cat'},{n:3,name:'Dog'},{n:4,name:'Robot'},{n:5,name:'Finale',finale:true}
  ],
  SAVE:'cat.levels'            /* the saved list of finished levels */
};

/* ================= flags, random numbers, the bus ================= */
var Q=new URLSearchParams(location.search),DEBUG=config.FORCE_DEBUG||Q.has('dev'),
    seed=+(Q.get('seed')||0),SEEDED=Q.has('seed');
if(!seed)seed=Math.floor(Math.random()*1e9)+1;
function rand(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
var bus=(function(){var H={};return{on:function(e,f){(H[e]=H[e]||[]).push(f)},emit:function(e,a,b){(H[e]||[]).forEach(function(f){f(a,b)})}}})();
return{$:$,NS:NS,lerp:lerp,clamp:clamp,rand:rand,config:config,DEBUG:DEBUG,SEEDED:SEEDED,bus:bus,
  RM:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),models:{},held:{}};
})();
