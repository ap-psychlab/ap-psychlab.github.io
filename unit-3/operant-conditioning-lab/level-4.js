/* Operant Conditioning Lab: level 4, the robot, its alarm and the see-saw.
 * The alarm is going. Pulling the cord stops it for a while, and that strengthens the step the robot
 * was taking when it stopped (or had just taken: config.LEARN.CREDIT). The steps build on each
 * other: near the block, picking it up, carrying it to the see-saw, putting it on. Once a step has
 * been answered often enough (N.NEED) the robot takes it as a matter of course and starts to try the
 * next. Stopping the alarm for a step it already has, or for anything else, changes nothing.
 * What if?: the alarm goes on until the block is on the see-saw.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,CFG=APP.config,crew=APP.crew,stage=APP.stage,meters=APP.meters,learning=APP.learning,coach=APP.coach,hand=APP.hand,rand=APP.rand,lerp=APP.lerp,machine=APP.machine,art=APP.rig.art,R=APP.models.robot;
/* scene units and seconds */
var N={
  BLOCK:[790,622], SEAT:652,       /* where the block starts; where on the see-saw it goes */
  ARM:24.3,                        /* how far in front of the robot the block is */
  SEESAW:617, HOME:[676,722], Y:624,   /* the floor beside the see-saw; where it does anything else */
  CORD:[618,498],                  /* the cord's handle */
  METER:[684,502],
  NEED:[2,1,1,1], TRY:.62,         /* how many times each step is answered before the next is tried; the chance of trying it */
  QUIET:3.6, WAIT:.6, LINE_WAIT:.9
};
var STEPS=['near','lift','carry','place'],WORDS=['Not yet','Goes near it','Picks it up','Carries it over','Puts it on'],
    OFF=['dance','headspin','wave'],ING={dance:'dancing',headspin:'spinning its head',wave:'waving'},
    WANT=['goes near the block','picks up the block','carries the block to the see-saw','puts the block on the see-saw'];
var S={
  HINT:'Click or tap the cord to pull it, or drag it down. With a keyboard, press 1.',
  GOAL:['Goal: get the robot to put the block on the see-saw. Start small: stop the alarm when it goes near the block.','Goal: get the robot to put the block on the see-saw. Now wait until it picks the block up.','Goal: get the robot to put the block on the see-saw. Now wait until it carries the block over.','Goal: get the robot to put the block on the see-saw. Now wait until it puts the block on.','Goal: get the robot to put the block on the see-saw.'],
  START:'The robot can’t stand its own alarm. It has never moved the block, so there’s no use waiting for the whole job. Pull the cord to stop the alarm right after a small step.',
  UP:'The alarm stopped right after the robot went near the block, so it hangs around the block more.',
  STEP:['','Going near the block is a habit now. Ask for a little more: wait until it picks the block up.','The alarm stopped right after it picked up the block. Now wait until it carries the block over.','Now it carries the block to the see-saw. One more step: wait until it puts the block on.','The block is on, and the see-saw tips. You built the whole job out of four small steps.'],
  HOLD:['The robot already goes near the block. Wait until it picks the block up.','The robot already picks up the block. Wait until it carries the block over.','The robot already carries the block over. Wait until it puts the block on.'],
  OTHER:'The alarm stopped while the robot was {ing}, which doesn’t lead to the see-saw. Wait until it {want}.',
  NONE:'The alarm stopped while the robot was only on its way. Wait until it {want}.',
  WI:['This time the alarm goes on until the block is on the see-saw.','It dances. It spins its head. Nothing it does stops the noise.','It never got near the whole job, so the alarm never stopped, and nothing was learned.']
};
var a,ctx,st,wi=null,block,running=false;
function fresh(){
  st={stage:0,k:0,act:null,last:null,ago:9,idle:0,wait:1.2,busy:false,quiet:0,over:false,n:0,off:0,miss:0,id:0};
  learning.reset();a=stage.home('robot');a.sleep(false);a.box=null;alarm(true);stage.hold('seesawPressed',false);
  block={x:N.BLOCK[0],y:N.BLOCK[1],on:'floor'};
  meters.reset();meters.station('Placing the block',N.METER[0],N.METER[1],0,WORDS);
}
function alarm(on){a.alarm=on;a.mood=on?'upset':'happy'}
function begin(b){st.act=b;st.idle=0;meters.now('station',b===STEPS[Math.min(3,st.stage)])}
function ended(b){st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT;meters.now('station',false)}
/* what a move does next; dropped if the alarm stopped in the meantime */
function then(f){var s=st,n=st.id;return function(){if(s===st&&n===s.id)f()}}
function near(f,short){
  st.busy=true;a.walk(block.x-N.ARM*1.25,{y:N.Y,face:1,done:then(function(){begin('near');a.go('peer',{dur:short?.55:1.7,done:then(function(){ended('near');f()})})})});
}
function lift(f){
  a.walk(block.x-N.ARM,{y:N.Y,face:1,done:then(function(){begin('lift');a.go('lift',{let:function(){block.on='robot'},done:then(function(){
    st.last='lift';if(f){ended('lift');f()}else ctx.after(1,then(function(){ended('lift');lower()}))
  })})})});
}
function lower(f){a.go('lower',{let:function(){block.on='floor';block.x=a.P.x+a.face*N.ARM;block.y=N.BLOCK[1]},done:then(f||function(){st.busy=false;st.idle=0})})}
function carry(f,speed){
  begin('carry');a.walk(N.SEAT+N.ARM,{y:N.SEESAW,speed:speed,done:then(function(){
    if(f){ended('carry');f()}else ctx.after(1.1,then(function(){ended('carry');back()}))
  })});
}
function back(){a.walk(N.BLOCK[0]-N.ARM,{y:N.Y,face:1,speed:80,done:then(function(){lower()})})}
function high(){return(a.P.y-machine.plankY(N.SEAT))/(a.P.s*.97)}
function place(f){
  begin('place');a.go('place',{high:high,let:function(){block.on='seat';stage.hold('seesawPressed',true)},done:then(function(){
    if(f){ended('place');f()}else ctx.after(1.3,then(function(){ended('place');a.go('unplace',{high:high,let:function(){block.on='robot';stage.hold('seesawPressed',false)},done:then(back)})}))
  })});
}
function off(b){st.busy=true;a.walk(lerp(N.HOME[0],N.HOME[1],rand()),{y:N.Y,face:-1,done:then(function(){begin(b);a.go(b,{done:then(function(){ended(b);st.busy=false})})})})}
function next(){
  var s=st.stage,tries=rand()<N.TRY||st.miss>=1;st.n++;
  if(st.n===1){off('dance');return}
  if(s===0){
    if(tries||st.n===2){st.miss=0;near(function(){st.busy=false})}else{st.miss++;off(OFF[1+st.off++%2])}
    return;
  }
  st.miss=tries?0:st.miss+1;
  if(s===1)near(function(){if(tries)lift();else off(OFF[st.off++%3])},true);
  else if(s===2)near(function(){lift(tries?function(){carry()}:null)},true);
  else near(function(){lift(function(){carry(tries?function(){place()}:null)})},true);
}
/* the alarm stops: it breaks off, enjoys the quiet, and tidies the block away */
function relief(){
  var b=a.act;st.id++;
  if((b==='lift'||b==='lower'||b==='place'||b==='unplace')){   /* let the block get where it is going */
    a.done=settle;st.act=null;st.last=null;return;
  }
  settle();
}
function settle(){
  a.stop();st.act=null;st.last=null;st.ago=9;st.busy=true;meters.now('station',false);
  if(st.over){
    var end=then(function(){a.go('dance',{done:then(APP.levels.finish)})});
    if(block.on==='seat')end();else a.go('place',{high:high,let:function(){block.on='seat';stage.hold('seesawPressed',true)},done:end});
    return;
  }
  if(block.on==='robot'){
    if(Math.abs(a.P.x+N.ARM-N.BLOCK[0])<6)ctx.after(1.1,then(function(){lower()}));else ctx.after(1,then(back));
  }else if(block.on==='seat')ctx.after(1,then(function(){a.go('unplace',{high:high,let:function(){block.on='robot';stage.hold('seesawPressed',false)},done:then(back)})}));
  else ctx.after(1.2,then(function(){st.busy=false;st.idle=0}));
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
var level={
  n:4,actor:'robot',goal:S.GOAL[0],hint:S.HINT,
  items:function(){return[{id:'cord',kind:'cord',label:'Alarm off',w:20,h:20,at:function(){return{x:N.CORD[0],y:N.CORD[1]}}}]},
  start:function(c){ctx=c;wi=null;running=false;fresh();coach.goal(S.GOAL[0]);coach.say(S.START)},
  stop:function(){wi=null;running=false;block=null;if(a)a.box=null;st=null},
  busy:function(){return !!st&&!st.over&&(st.stage>0||st.k>0)},
  tick:function(dt){
    st.ago+=dt;
    if(wi){waiting(dt);return}
    if(st.quiet>0){st.quiet-=dt;if(st.quiet<N.QUIET-2&&!a.alarm)a.mood='calm';if(st.quiet<=0&&!st.over)alarm(true)}
    if(a.st==='idle'&&!st.busy&&!st.over&&a.alarm){st.idle+=dt;if(st.idle>st.wait)next()}
  },
  use:function(){
    if(!a.alarm||st.over)return;
    var b=doing(),i=STEPS.indexOf(b),line;
    alarm(false);st.quiet=N.QUIET;
    if(i===st.stage){
      st.k++;
      if(st.k>=N.NEED[i]){
        st.stage++;st.k=0;st.miss=1;line=S.STEP[st.stage];if(st.stage===4){st.over=true;hand.on(false)}
        ctx.after(CFG.METER.WAIT,function(){meters.set('station',st.stage);if(st.stage===4)meters.full();coach.goal(S.GOAL[st.stage])});
      }else line=S.UP;
    }else if(i>=0&&i<st.stage)line=S.HOLD[st.stage-1];
    else line=(ING[b]?S.OTHER.replace('{ing}',ING[b]):S.NONE).replace('{want}',WANT[st.stage]);
    ctx.after(N.LINE_WAIT,function(){coach.say(line)});
    relief();
  },
  draw:function(c,front){
    var p=a&&a.bulb,i,q;
    if(!front){
      if(block&&block.on==='floor'){c.fillStyle=art('ink');c.globalAlpha=.16;c.beginPath();c.ellipse(block.x,block.y+1,14,4,0,0,7);c.fill();c.globalAlpha=1;R.block(c,block.x,block.y,a.P.s,0,a.P.ink)}
      if(block&&block.on==='seat')R.block(c,N.SEAT,machine.plankY(N.SEAT)-3,a.P.s,machine.plankAngle()*Math.PI/180,a.P.ink);
      return;
    }
    if(!running&&CFG){   /* the cord */
      var y=N.CORD[1]+hand.pull(),v=CFG.VIEW.LEVEL[4];
      c.lineCap='round';[[3.4,'ink'],[1.8,'sail']].forEach(function(z){c.strokeStyle=art(z[1]);c.lineWidth=z[0];c.beginPath();c.moveTo(N.CORD[0],v.y-60);c.lineTo(N.CORD[0],y-8);c.stroke()});
      c.fillStyle=art('red');c.strokeStyle=art('ink');c.lineWidth=1.4;c.beginPath();c.moveTo(N.CORD[0]-3,y-9);c.lineTo(N.CORD[0]+3,y-9);c.lineTo(N.CORD[0]+6.5,y+5);c.arc(N.CORD[0],y+5,6.5,0,Math.PI);c.closePath();c.fill();c.stroke();
    }
    if(!a||!a.alarm||!p)return;
    c.strokeStyle=art('rb-bulb-on');c.lineCap='round';
    for(i=0;i<3;i++){
      q=APP.RM?(i+1)/3:((a.ph*1.3+i/3)%1);c.globalAlpha=(1-q)*.9;c.lineWidth=1.3;
      [-1,1].forEach(function(k){c.beginPath();c.arc(p[0],p[1],5+q*13,k>0?-.7:Math.PI-.7,k>0?.7:Math.PI+.7);c.stroke()});
    }
    c.globalAlpha=1;
  },
  /* its part in the machine's run: fetches the block and puts it on */
  rest:function(c){ctx=c;wi=null;running=true;a=crew.get('robot');a.box=null;block={x:N.BLOCK[0],y:N.BLOCK[1],on:'floor'};st={stage:4,over:true,ago:9,k:0,id:0}},
  fetch:function(){near(function(){lift(function(){carry(function(){place(function(){})},92)})},true)},
  whatIf:function(done){fresh();wi={q:['dance','headspin','near','wave','dance'],done:done,n:0};coach.goal('What if: the alarm goes on until the block is on the see-saw.');coach.say(S.WI[0])},
  cards:function(){
    return[
      {title:'The robot learned a job it had never done',text:[
        'Each time the alarm stopped, the robot did more of what it had just done. Taking away something unpleasant, so that a behavior happens more, is **negative reinforcement**. Buckling a seat belt to stop the car’s beeping works the same way.',
        'You didn’t wait for the whole job. You answered a small step, then asked for a little more each time. That’s **shaping**. It works with any reinforcer: treats or praise would have done it too.'],next:'Continue'},
      {title:'What if…',text:['What if you’d let the alarm ring until the block was on the see-saw? Make a prediction, then watch.'],
        ask:[
          {t:'The robot would learn anyway. It would just take longer.',ok:false,why:'It never learned, because it never did the whole job even once.'},
          {t:'The robot would never do the whole job, so the alarm would never stop.',ok:true,why:'Reinforcement can only strengthen a behavior that happens. This one never did.'},
          {t:'The robot would learn faster, to get some peace.',ok:false,why:'Wanting the noise to stop wasn’t enough. It had no way to know which move would stop it.'}
        ]},
      {title:'Why shaping works',text:[
        'Reinforcement strengthens what already happens, and an untrained robot doesn’t put blocks on see-saws. Shaping gets around that by reinforcing closer and closer steps.',
        'You’ve now used all four kinds of consequence. Two questions sort any of them. Was something added or taken away? That’s positive or negative. Did the behavior go up or down? That’s reinforcement or punishment.']}
    ];
  }
};
function waiting(dt){
  if(a.st!=='idle'||st.busy)return;
  st.idle+=dt;if(st.idle<.5)return;
  if(wi.q.length){var b=wi.q.shift();wi.n++;if(b==='near')near(function(){st.busy=false});else off(b);if(wi.n===3)coach.say(S.WI[1]);return}
  if(!wi.end){wi.end=true;st.busy=true;coach.say(S.WI[2]);a.go('slump',{done:function(){var d=wi&&wi.done;wi=null;if(d)d()}})}
}
APP.levels.add(level);
})();
