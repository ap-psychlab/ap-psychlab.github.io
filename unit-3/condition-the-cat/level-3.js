/* Condition the Cat: level 3, the dog and the crank.
 * The dog has never turned a crank. A treat strengthens the step it rewards, and the steps build
 * on each other: going near the crank, touching it, turning it. Each step takes two treats
 * (N.NEED); then the dog does it as a matter of course and starts to try the next one. A treat for
 * a step it already has, or for anything else, changes nothing.
 * What if?: no treat until a full turn.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,crew=APP.crew,stage=APP.stage,tools=APP.tools,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,lerp=APP.lerp,machine=APP.machine;
/* scene units and seconds */
var N={
  CRANK:[412,552,11],              /* the crank's middle and how far out its handle is */
  NEAR:[461,589], ROAM:[492,560], Y:618,   /* where its nose rests on the crank; where it wanders */
  METER:[412,518], NEED:2,
  TRY:[.42,.7],                    /* the chance the dog tries the next step, before and after its first treat for it */
  WAIT:.7, DONE_WAIT:1.2, LINE_WAIT:.9
};
var STEPS=['near','touch','turn'],WORDS=['Not yet','Goes near it','Touches it','Turns it'],
    ING={sniff:'sniffing the floor',wag:'wagging its tail',sit:'sitting down',none:'standing around'},WANT=['goes near the crank','touches the crank','turns the crank'];
var S={
  GOAL:['Goal: teach the dog to turn the crank. Start small: give a treat when it goes near the crank.','Goal: teach the dog to turn the crank. Now save the treat for a touch.','Goal: teach the dog to turn the crank. Now save the treat for a turn.','Goal: teach the dog to turn the crank.'],
  START:'The dog has never turned a crank, so there’s no use waiting for it to happen. Reward a small step first.',
  UP:{near:'A treat for going near the crank. The dog hangs around it more.',touch:'A treat for touching the crank. The dog noses at it more.',turn:'A treat for turning the crank. One more should do it.'},
  STEP:['','Going near the crank is a habit now. Ask for a little more: wait for a touch.','Touching the crank is a habit now. Ask for more again: wait for a turn.','The dog turns the crank on its own. You built that out of three small steps.'],
  HOLD:{near:'The dog already goes near the crank. Save the treat for a touch.',touch:'The dog already touches the crank. Save the treat for a turn.'},
  OTHER:'That treat came for {ing}, which doesn’t lead to the crank. Wait until the dog {want}.',
  WI:['This time, no treat until the dog turns the crank all the way.','It sniffs. It wags. It never comes close to turning a crank.','There’s nothing to reward, so nothing to build on. The dog gives up and takes a nap.']
};
var a,ctx,st,treats=[],wi=null;
function fresh(){
  st={stage:0,k:0,act:null,last:null,ago:9,idle:0,wait:1,eating:false,over:false,n:0,off:0};treats=[];
  learning.reset();a=stage.home('dog');a.sleep(false);a.posture='sit';stage.hold('crankTurn',false);
  meters.reset();meters.station('Turning the crank',N.METER[0],N.METER[1],0,WORDS);coach.goal(S.GOAL[0]);
}
/* where the dog's nose must go to be on the crank's handle: forward and up from where its head
   rests, model units. The dog stands where its nose rests on the crank's middle. */
function nose(){
  var P=a.P,th=machine.crankA()*Math.PI/180;
  return[-N.CRANK[2]*Math.cos(th)/P.s+2,-N.CRANK[2]*Math.sin(th)/(P.s*.97)];
}
function begin(b){st.act=b;st.idle=0;meters.now('station',b===STEPS[Math.min(2,st.stage)])}
function ended(b){st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT;meters.now('station',false);stage.hold('crankTurn',false)}
function near(then){
  a.posture='stand';
  a.walk(N.NEAR[0]+10,{y:N.NEAR[1],face:-1,done:function(){begin('near');a.go('look',{dur:then?.9:1.7,done:function(){ended('near');if(then)then()}})}});
}
function touch(){
  begin('touch');
  a.walk(N.NEAR[0],{y:N.NEAR[1],face:-1,done:function(){
    a.go('boop',{at:nose,hit:function(){stage.hold('crankTurn',true);ctx.after(.1,function(){if(st.act==='touch')stage.hold('crankTurn',false)})},done:function(){ended('touch')}});
  }});
}
function turn(then,hold){
  begin('turn');
  a.walk(N.NEAR[0],{y:N.NEAR[1],face:-1,done:function(){
    a.go('push',{dur:2.8,at:function(t){
        if(hold&&hold()&&t>1.4)a.t=1.4;
        if(t>.4&&t<2.4&&!APP.held.crankTurn)stage.hold('crankTurn',true);if(t>=2.4&&APP.held.crankTurn)stage.hold('crankTurn',false);return nose()},
      done:function(){ended('turn');if(then)then()}});
  }});
}
function off(b){
  a.posture='stand';
  if(b==='sit'){begin('sit');a.posture='sit';a.go('look',{dur:1.7,done:function(){ended('sit')}});return}
  a.walk(lerp(N.ROAM[0],N.ROAM[1],rand()),{y:N.Y,done:function(){begin(b);a.go(b,{done:function(){ended(b)}})}});
}
function next(){
  var s=st.stage,tries=rand()<N.TRY[Math.min(1,st.k)],OFF=['sniff','wag','sit'];
  st.n++;
  if(st.n===1){off('sniff');return}
  if(s===0){if(st.n===2||tries)near();else off(OFF[st.off++%3])}
  else if(s===1)near(function(){if(st.act||st.eating)return;if(tries)touch();else off(OFF[st.off++%3])});
  else if(s===2)near(function(){if(st.act||st.eating)return;touch();a.done=function(){ended('touch');if(st.eating)return;if(tries)turn();else off(OFF[st.off++%3])}});
  else near(function(){if(!st.eating)turn(st.over==='showing'?function(){ctx.after(N.DONE_WAIT,APP.levels.finish)}:null)});
}
function feed(then){
  var x=a.P.x+a.face*30,y=a.P.y-1;st.eating=true;st.act=null;st.last=null;st.ago=9;meters.now('station',false);
  a.stop();stage.hold('crankTurn',false);treats=[{x0:x-a.face*20,y0:CFG.VIEW.LEVEL[3].y-6,x:x,y:y,t:0,gone:false}];
  ctx.after(.42,function(){a.go('eat',{bite:function(k){if(k>=1)treats=[]},done:function(){treats=[];st.eating=false;st.idle=0;st.wait=.5;if(then)then()}})});
}
var level={
  n:3,actor:'dog',goal:S.GOAL[0],tools:[{id:'treat',label:'Treat'}],
  start:function(c){ctx=c;wi=null;fresh();coach.say(S.START)},
  stop:function(){wi=null;treats=[]},
  rest:function(){wi=null;treats=[];st={stage:3,k:0,act:null,last:null,ago:9,idle:0,wait:1,eating:false,over:true,n:0,off:0};a=crew.get('dog');a.posture='sit'},
  turn:function(hold){a.posture='stand';turn(null,hold)},
  busy:function(){return !!st&&!st.over&&(st.stage>0||st.k>0)},
  tick:function(dt){
    treats.forEach(function(t){t.t=Math.min(1,t.t+dt/.4)});
    st.ago+=dt;
    if(wi){waiting(dt);return}
    if(a.st==='idle'&&!st.eating&&st.over!==true){st.idle+=dt;if(st.idle>st.wait){if(st.over==='show')st.over='showing';else if(st.over)return;next()}}
  },
  tool:function(){
    if(st.eating||st.over)return;
    var b=st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null),want=STEPS[st.stage],i=STEPS.indexOf(b),line;
    tools.enable('treat',false);
    feed(function(){tools.enable('treat',true)});
    if(b===want){
      st.k++;
      if(st.k>=N.NEED){
        st.stage++;st.k=0;line=S.STEP[st.stage];if(st.stage===3){st.over='show';tools.show([])}
        ctx.after(CFG.METER.WAIT,function(){meters.set('station',st.stage);if(st.stage===3)meters.full();coach.goal(S.GOAL[st.stage])});
      }else line=S.UP[b];
    }else if(i>=0&&i<st.stage)line=S.HOLD[b];
    else line=S.OTHER.replace('{ing}',ING[b]||ING.none).replace('{want}',WANT[st.stage]);
    ctx.after(N.LINE_WAIT,function(){coach.say(line)});
  },
  draw:function(c,front){
    if(!front)return;
    treats.forEach(function(t){var q=t.t;stage.treat(c,lerp(t.x0,t.x,q),lerp(t.y0,t.y,q*q),q<1?q*9:.3)});
  },
  /* nothing is rewarded: the dog potters about, then lies down */
  whatIf:function(done){
    fresh();tools.show([]);coach.goal('What if: no treat until a full turn of the crank.');
    wi={step:0,t:0,done:done};coach.say(S.WI[0]);
  },
  cards:function(){
    return[
      {title:'The dog learned a trick it had never done',text:[
        'You didn’t wait for a full turn of the crank. You rewarded a small step toward it, then asked for a little more each time: going near the crank, touching it, turning it.',
        'Building a new behavior out of closer and closer steps is called **shaping**. Each step is reinforced until the animal does it reliably. Then the reward is saved for the next step.'],next:'Continue'},
      {title:'What if…',text:['What if you had held back every treat until the dog turned the crank all the way by itself? Make a prediction, then watch.'],
        ask:[
          {t:'The dog would learn anyway. It would just take longer.',ok:false,why:'It never learned, because it never turned the crank even once.'},
          {t:'The dog would never turn the crank, so it would never get a treat.',ok:true,why:'A treat can only strengthen a behavior that happens. This one never did.'},
          {t:'The dog would learn faster, with no treats wasted on small steps.',ok:false,why:'There was nothing to speed up. The dog never turned the crank even once.'}
        ]},
      {title:'Why shaping works',text:[
        'Reinforcement strengthens what an animal already does. An untrained dog doesn’t turn cranks, so there was never a turn to reinforce.',
        'Shaping gets around that. It’s how animals learn tricks that would never happen by chance: B. F. Skinner used it to teach pigeons to play a kind of table tennis.']}
    ];
  }
};
function waiting(dt){
  var SEQ=['sniff','wag','sit','sniff'];
  wi.t+=dt;
  if(a.st!=='idle'||st.act)return;
  st.idle+=dt;if(st.idle<.6)return;
  if(wi.step<SEQ.length){off(SEQ[wi.step]);wi.step++;if(wi.step===3)coach.say(S.WI[1])}
  else if(wi.step===SEQ.length){wi.step++;wi.t=0;a.walk(N.ROAM[1]-20,{y:N.Y,done:function(){a.sleep(true);coach.say(S.WI[2])}})}
  else if(a.asleep&&wi.t>4.4){var d=wi.done;wi=null;d()}
}
APP.levels.add(level);
})();
