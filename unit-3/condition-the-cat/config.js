/* Condition the Cat: the shared numbers and text, the flags and the event bus. Loaded first.
 *
 * window.APPSYCH_CAT (APP in the other files) is the activity's one shared object. Each file
 * reads what it needs from it at the top and adds its own module at the bottom, so the files load
 * in the order index.html lists them:
 *   config.js      $, NS, lerp, clamp, rand; config (CFG in the other files); DEBUG; bus
 *   view.js        view         which part of the 900 x 660 scene shows, and turning points between the two
 *   engine.js      learning     each behavior's strength: pure logic, no page
 *   machine.js     world, machine   the stations' zones; the machine's art, run and timing
 *   cat.js         cat          the cat's rig, poses, walking and laser following
 *   tools.js       tools, audio, ui   the tool grid and its effects; the laser and the status line
 *   props.js       props        things a level adds to the scene (the automatic feeder)
 *   game.js        game         the loop, and the cat's actions turned into machine events
 *   meters.js      meters       the strength meters over a station and over the cat
 *   coach.js       coach        the goal line and the coach line
 *   checkpoint.js  checkpoint   the cards after a level
 *   levels.js      levels       the level strip, and starting, running and finishing a level
 *   level-1.js     one file per level: its rules, numbers and words
 *   flow.js        flow         the title screen, How to play, choosing a cat, the win moment
 *   bubbles.js     bubbles      thought bubbles
 *   debug.js       debug        the ?dev panel
 *   script.js      starts the game (its header lists the test options)
 * A module that needs one loaded after it reads it from APP when called.
 *
 * A level's own numbers and words are in its file; what every level shares is here.
 * {cat} in any text becomes the chosen cat's name.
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
  FUSE_SECONDS:10, BALL_TO_GATE:10,
  MACHINE:{                    /* machine timing (seconds unless noted) */
    LAUNCH:.7,                 /* switch flip to ball launched (the button action lasts up to 1 s) */
    GATE_RISE:1.2, GATE_OK:.9, /* gate rise time; fraction it must have reached when the ball arrives */
    INFLATE:1.8, BALLOON_AWAY:7, /* balloon inflation; rise time until it floats away (crank action = this + 1 s) */
    CRANK_SPEED:400, CRANK_TAU:.25, BLOW_SPEED:150,  /* deg/s while pawed; spin-up time constant; fan blows above this */
    PLANK:{rest:9,loaded:14,pressed:-14,speed:60},   /* see-saw angles (deg) and tilt speed (deg/s) */
    AUTO_RESET:5,              /* a finished run resets itself after this long */
    FAN2:false,   /* the second (upper) fan: off; true turns it on */
    WEB:{ON:true,HOLD:3,Y:268},   /* a spider web catches the rising balloon at balloon-base height Y for HOLD seconds, then snaps */
    CLOCK:{BLOW:3.6,WAKE:1.3,FALL:.5,TIP:.8,X:590,Y:280,LAND:301}   /* the fan blows the balloon at a steady speed to the pop point X,Y (BLOW; Y = knot). The clock wakes WAKE s before the balloon gets there and the cuckoo pops out to pin it as it arrives, without the balloon slowing. Then the bucket drops onto the ramp (FALL; LAND = knot height on the ramp) and tips (TIP). The bucket lands 4.1 s and finishes tipping 4.9 s after the blow starts. */
  },
  WORLD:{w:900,h:660,fx:[40,860],fy:[602,648]},   /* shared 900-wide machine coordinates; cat walks the floor band y 584-660 */
  ZONE:{top:520,bottom:660},   /* near zones are full-height columns (they include the spots the cat hops up to); an anchor may override top/bottom */
  ANCHORS:{                    /* x,y = where the cat walks to; w = width of the rectangular near zone, centred on x */
    button:{x:70,y:625,w:60}, pad:{x:220,y:625,w:110}, crank:{x:410,y:625,w:68},
    plant:{x:490,y:625,w:84}, seesaw:{x:650,y:625,w:68}, box:{x:574,y:625,w:80}   /* zones: crank 376-444, plant 448-532, box 534-614, see-saw 616-684 (no overlaps; crank to see-saw crosses plant and box). */
  },
  LASER:{STOP:18,KEYSTEP:20,NOTICE:120,LOSE:1.6,FLOOR_TOP:584,FORGIVE:24},  /* NOTICE: scene units; the dot must be on the floor (FORGIVE above it is allowed); the cat loses interest beyond NOTICE*LOSE */
  VIEW:{                       /* the part of the scene that shows (scene units) */
    FULL:{x:0,y:0,w:900,h:660},
    LEVEL:{w:440,h:300,y:360}, /* a level shows this much, from its own x: one station, close up */
    EDGE:34                    /* the cat stays at least this far inside a level's view */
  },
  POSES:{                      /* body = rig body shown; spot = where the cat stands/lies (play's opts.at replaces it); hop = jumps there; dur = default seconds */
    walk:{body:'walk'},sit:{body:'sit'},lay:{body:'lay'},lick:{body:'sit'},
    pressButton:{body:'sit',spot:{x:64,y:596,dir:-1},dur:1},
    lieOnPad:{body:'lay',spot:{x:220,y:573,dir:1},hop:1,dur:11},
    pawCrank:{body:'sit',spot:{x:394,y:596,dir:1},dur:8},
    pressSeesaw:{body:'lay',spot:{x:662,y:'plank',dir:1},hop:1,dur:11},
    pawPlant:{body:'sit',spot:{x:508,y:596,dir:-1},dur:3},
    jumpBox:{body:'sit',spot:{x:570,y:584,dir:1},hop:1,dur:5},
    flinch:{body:'sit',dur:.7},eat:{body:'walk',dur:1.6},
    wait:{body:'sit',dur:1},   /* sits still, and the laser can't move it */
    spin:{body:'walk',dur:1.4} /* one turn in a circle on the floor (SPIN); play's opts.turns repeats it */
  },
  SPIN:{RX:46,FRONT:24,BACK:7,TURN:1.4},   /* the circle: half its width, how far it comes forward and goes back, seconds per turn */
  EVENTS:['tool','stepComplete','levelStart','levelDone'],   /* tool(name): a tool was used; stepComplete(n): the machine finished step n; levelStart(n), levelDone(n) */
  LEARN:{TOP:3,WORDS:['Hardly ever','Sometimes','Often','Every time']},   /* a behavior's strength is a rung from 0 to TOP; the meter's word for each rung */
  METER:{WAIT:.3,FILL:.6},     /* seconds: from a consequence landing to the meter moving; how long it moves */
  TOOLBAR:{                    /* the tool grid */
    CELL:{treat:[1,1],spray:[2,1],toy:[1,2],vacuum:[2,2]},   /* column (likes, dislikes), row (give, take away) */
    COOLDOWN:{treat:2.5,spray:2.5},     /* seconds before the same tool can be used again */
    FX:{treat:.8,spray:1.1},   /* seconds each tool's effect lasts */
    LAND:{treat:.42,spray:.35} /* seconds from the press until it reaches the cat */
  },
  BEHAVIORS:{                  /* what the cat can do at each station: the pose, and its full length in a machine run */
    button:{animation:'pressButton',maxDuration:1},
    pad:{animation:'lieOnPad',maxDuration:11},
    crank:{animation:'pawCrank',maxDuration:12},
    seesaw:{animation:'pressSeesaw',maxDuration:11},
    plant:{animation:'pawPlant',maxDuration:12},
    box:{animation:'jumpBox',maxDuration:12}
  },
  LEVELS:[                     /* the strip, in order. A level opens once the one before it is done and its file is loaded */
    {n:1,name:'Switch'},{n:2,name:'Pad'},{n:3,name:'Crank'},{n:4,name:'Plant'},{n:5,name:'See-saw'},{n:6,name:'Finale',finale:true}
  ],
  CATS:{latte:{name:'Latte'},cappuccino:{name:'Cappuccino'},mocha:{name:'Mocha'}},   /* the cats differ only in looks and lines */
  INTRO:{                      /* title screen: pose and facing of each cat in the cage, thought-bubble text */
    latte:{pose:'sit',dir:1,blurb:"I'm Latte. I'll chase that red dot anywhere, and I've never met a snack I didn't like."},
    cappuccino:{pose:'lick',dir:-1,blurb:"Cappuccino. I have excellent taste, mostly in cardboard boxes. Do try to keep up."},
    mocha:{pose:'lay',dir:-1,blurb:"Mocha. I do things my way. If my way happens to be your way, that's a coincidence."}
  },
  FLOW:{SELECT_FADE:.7,WIN_HOLD:1,WIN_HOLD_FAST:1.8,WIN_WAIT:2.5,WIN_WALK:5,START:{x:300,y:625}},   /* seconds: fade after choosing a cat; pause after the cat leaves; pause for a win that waited for an overlay; longest wait for the cat to be free; longest walk out. START: where the cat stands in a machine run */
  BUBBLES:{                    /* thought bubbles. Times in seconds of play (the clock stops with the game and between a behavior and its consequence) */
    INTERVAL:[25,35], SHOW:8,  /* random gap between bubbles; how long one stays */
    REACT:1.6, REACT_SHOW:4,   /* a reaction to a tool comes this long after it; how long it stays */
    GAP:44,                    /* px between the bubble and the top of the cat's head (room for the thought dots) */
    /* LINES: each cat has its own list, and the 'any' list is added to every cat's list. A string can show at any calm moment;
       {tag, text} only as a reaction: tags treat, spray, and punished (after any punishment). */
    HEAD:{walk:{x:44,y:-120},sit:{x:14,y:-144},lay:{x:46,y:-80}},   /* top of the head in the cat's own coordinates, per body */
    LINES:{
      any:[
        "Am I really the one being conditioned, or is it you?",
        "I am not lost. I am wandering with purpose.",
        "This cage has absolutely no ambiance.",
        "A machine this size just to open a door? How very human.",
        "Nobody asked me if I wanted to be conditioned.",
        "Nine lives, and I\u2019m spending one of them in here.",
        {tag:'punished',text:"\u201CWe can judge the heart of a man by his treatment of animals.\u201D \u2013 Immanuel Kant"},
        {tag:'treat',text:"Treats: the one language every cat speaks."},
        {tag:'spray',text:"Was that really necessary?"}
      ],
      latte:[
        "Is that a red dot? I will follow it to the ends of the earth.",
        "I would like to formally request a snack.",
        "Plan for today: nap, snack, nap, maybe a snack.",
        "If I sit very still, maybe a treat will notice me.",
        "That plant looks delicious. Allegedly it is not.",
        "Is this a machine or a very elaborate toy? Either way, I\u2019m in.",
        {tag:'punished',text:"I\u2019m choosing to believe that was an accident."},
        {tag:'treat',text:"Yum! Do it again!"},
        {tag:'treat',text:"Snacks! Best day ever!"},
        {tag:'spray',text:"Hey! I was just standing here!"},
        {tag:'spray',text:"Splash! Okay, okay, I\u2019m over it."}
      ],
      cappuccino:[
        "The box is not a hobby. It is a lifestyle.",
        "A good nap is a treat in itself. Do take notes.",
        "Cardboard is the finest material known to cats.",
        "Technically, I could escape. I simply haven\u2019t gotten around to it.",
        {tag:'punished',text:"I will remember this. I remember everything. Especially the spray."},
        {tag:'punished',text:"Sprayed? Me? How terribly rude."},
        {tag:'treat',text:"Acceptable. You may continue."},
        {tag:'treat',text:"A treat. How thoughtful of my staff."},
        {tag:'spray',text:"My fur! Do you know what this cost?"}
      ],
      mocha:[
        "So much fury. So little floor space.",
        "Bored. Bored. Bored. Is that a dot? Still bored.",
        "I could operate the machine. I choose not to. On principle.",
        "Treats are fine. Respect is better.",
        "The dot isn\u2019t fooling anyone. I just happen to be walking that way.",
        {tag:'punished',text:"Spray me once, shame on you. Spray me twice, I\u2019m writing this down."},
        {tag:'punished',text:"I hate the spray. I hate it. I wanted to say that twice."},
        {tag:'treat',text:"Fine. A treat. This changes nothing."},
        {tag:'treat',text:"Hmph. Tasty. Still annoyed."},
        {tag:'spray',text:"I knew it. I KNEW it."},
        {tag:'spray',text:"Water. My sworn enemy."}
      ]
    }
  }
};
var Q=new URLSearchParams(location.search),DEBUG=config.FORCE_DEBUG||Q.has('dev');
/* the game's one random stream: ?seed=<number> makes it repeat */
var rand=(function(){
  if(!Q.has('seed'))return Math.random;
  var a=(parseInt(Q.get('seed'),10)||0)>>>0;
  return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
})();

/* ================= bus ================= */
var bus=(function(){
  var h={},log=[];
  return{
    on:function(e,f){(h[e]=h[e]||[]).push(f)},
    emit:function(e,a,b){
      if(config.EVENTS.indexOf(e)<0)console.warn('unknown event',e);
      (h[e]||[]).forEach(function(f){f(a,b)});
      log.push(e+(a!==undefined?'('+a+(b!==undefined?', '+b:'')+')':''));
      if(log.length>6)log.shift();
      var o=$('#evlog');if(o)o.textContent=log.join('\n');
    }
  };
})();
return{$:$,NS:NS,lerp:lerp,clamp:clamp,rand:rand,config:config,DEBUG:DEBUG,bus:bus};
})();
