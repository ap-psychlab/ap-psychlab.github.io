/* Operant Conditioning Lab: level 1, the pigeon and the wall switch.
 * The pigeon pecks the switch, spins and flaps on its own. Seed tossed to it strengthens
 * whatever it was doing when the seed left the hand (or had just done: config.LEARN.CREDIT). At the
 * top rung of pecking the level is done.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,CFG=APP.config,$=APP.$,crew=APP.crew,stage=APP.stage,hand=APP.hand,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,clamp=APP.clamp;
/* scene units and seconds */
var N={
  SPOT:73, HOME:[64,88], Y:606,    /* where the pigeon pecks from, and does anything else */
  BEAK:29, WALK:[44,90],           /* how far in front of it it eats, and how far it goes for that */
  LAND:[20,100], FLOOR:[608,621], G:640,   /* where seed lands: along the floor, and how deep */
  METER:[42,528], WAIT:.95, DONE_WAIT:1.1, LINE_WAIT:.9,
  WEIGHT:[1,4,14,60]               /* how likely each behavior is to come next, by its rung */
};
var TOP=CFG.LEARN.TOP,IDS=['peck','spin','flap'],
    B={peck:{n:'Pecking the switch',ing:'pecking the switch'},spin:{n:'Spinning',ing:'spinning'},flap:{n:'Flapping',ing:'flapping'}};
var S={
  GOAL:'Goal: train the pigeon to peck the switch.',
  HINT:'Click or tap the seed to take a pinch, then click or tap to toss it. You can also drag it and throw. With a keyboard, press 1 to take seed, and 1 again to toss it.',
  START:'The pigeon pecks, spins and flaps on its own. Take a pinch of seed, and toss it to the pigeon right after it pecks the switch.',
  UP:['','The seed came right after the peck, so the pigeon is a little more likely to peck the switch.','More seed for pecking. The pigeon pecks the switch often now.','The pigeon pecks the switch almost every time.'],
  OTHER:'That seed came right after {ing}, so the pigeon does that more now. Wait for a peck at the switch.',
  NONE:'That seed came while the pigeon was {o}, so nothing got stronger. Toss it right after a peck.'
};
var a,ctx,st,grains=[];
function fresh(){
  st={act:null,last:null,ago:9,idle:0,wait:1.1,eating:false,order:[],over:false};grains=[];
  learning.reset();a=stage.home('pigeon');a.sleep(false);stage.hold('buttonPressed',false);stage.click(false);
  meters.reset();meters.station(B.peck.n,N.METER[0],N.METER[1],0);
}
function pick(){
  var top=Math.max(learning.rung('peck'),learning.rung('spin'),learning.rung('flap'));
  if(top)return learning.pick(IDS,function(b){return N.WEIGHT[learning.rung(b)]});
  if(!st.order.length){st.order=IDS.slice().sort(function(){return rand()-.5});if(st.order[0]===st.last)st.order.push(st.order.shift())}
  return st.order.shift();
}
function perform(b,turns){
  st.act=b;st.idle=0;meters.now('station',b==='peck');
  a.go(b,{turns:turns,dur:b==='spin'?a.model.spinDur(turns||1):0,
    hit:function(i){if(i===0){stage.hold('buttonPressed',true);stage.click(true)}},
    done:function(){ended(b)}});
}
function ended(b){
  st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT;meters.now('station',false);stage.hold('buttonPressed',false);stage.click(false);
  if(st.over==='show')ctx.after(N.DONE_WAIT,APP.levels.finish);
}
function next(b){
  b=b||pick();st.idle=0;
  if(b==='peck')a.walk(N.SPOT,{face:-1,y:N.Y,done:function(){perform('peck')}});
  else a.walk(APP.lerp(N.HOME[0],N.HOME[1],rand()),{face:-1,y:N.Y,done:function(){perform(b,b==='spin'&&learning.rung('spin')>1?2:1)}});
}
/* it drops what it was doing and goes to eat at x */
function eat(x,face){
  a.walk(x,{face:face,y:N.Y,speed:84,done:function(){
    a.go('eat',{bite:function(k){grains.forEach(function(g,i){if(i<=k*1.4)g.gone=true})},done:function(){grains=[];st.eating=false;st.idle=0;st.wait=.5}});
  }});
}
function drop(){
  st.eating=true;st.act=null;st.last=null;st.ago=9;meters.now('station',false);
  a.stop();stage.hold('buttonPressed',false);stage.click(false);a.P.roll=0;
}
function grain(x,y,vx,vy,to){grains.push({x:x,y:y,vx:vx,vy:vy,to:to,rest:false,gone:false})}
function fall(dt){
  grains.forEach(function(g){
    if(g.rest)return;
    g.vy+=N.G*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
    if(g.y>=g.to&&g.vy>0){g.y=g.to;if(g.vy<90)g.rest=true;g.vy*=-.25;g.vx*=.35}
  });
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
var level={
  n:1,actor:'pigeon',goal:S.GOAL,hint:S.HINT,
  items:function(){var v=CFG.VIEW.LEVEL[1];return[{id:'seed',kind:'dose',label:'Seed',x:158,y:v.y+v.h-20,w:32,h:24}]},
  target:function(){return{x:a.P.x,y:a.P.y-46}},
  start:function(c){ctx=c;fresh();coach.say(S.START)},
  stop:function(){grains=[]},
  tick:function(dt){
    fall(dt);st.ago+=dt;
    if(st.eating==='wait'&&grains.every(function(g){return g.rest})){
      var x=grains.reduce(function(s,g){return s+g.x},0)/grains.length,f=x-N.BEAK>=N.WALK[0]?1:-1;st.eating=true;
      eat(clamp(x-f*N.BEAK,N.WALK[0],N.WALK[1]),f);
    }
    if(a.st==='idle'&&!st.eating&&st.over!==true){
      st.idle+=dt;
      if(st.over==='show'){if(st.idle>.5&&!st.shown){st.shown=true;next('peck')}}
      else if(st.idle>st.wait)next();
    }
  },
  use:function(id,o){
    if(st.eating||st.over)return false;
    var b=doing(),was=a.st==='walk'?'walking':'standing still',r,i,to=hand.toss(o,N.LAND[0],N.LAND[1],614);
    drop();st.eating='wait';
    for(i=0;i<8;i++)grain(o.x-3+rand()*6,Math.min(o.y,600)-rand()*5,to.vx*(.95+rand()*.1)+(rand()-.5)*22,to.vy-rand()*24,N.FLOOR[0]+rand()*(N.FLOOR[1]-N.FLOOR[0]));
    if(!b){ctx.after(N.LINE_WAIT,function(){coach.say(S.NONE.replace('{o}',was))});return}
    r=learning.hit(b,1);
    if(b==='peck'&&r.to===TOP){st.over='show';hand.on(false)}
    ctx.after(CFG.METER.WAIT,function(){
      if(b==='peck'){meters.set('station',r.to);if(r.to===TOP)meters.full()}
      else{meters.side(B[b].n,r.from);meters.set('side',r.to)}
      ctx.after(N.LINE_WAIT,function(){coach.say(b==='peck'?S.UP[r.to]:S.OTHER.replace('{ing}',B[b].ing))});
    });
  },
  draw:function(c,front){if(front)grains.forEach(function(g){if(!g.gone)stage.grain(c,g.x,g.y)})},
  cards:function(){
    return[
      {title:'The pigeon learned to peck the switch',text:['You tossed seed right after a peck, and the pigeon pecked the switch more.'],
        q:'Which kind of operant conditioning did you use?',kind:{id:'pr',add:'You added seed.',up:'Pecking went up.'},after:[
        'Giving something pleasant after a behavior, so that the behavior happens more, is **positive reinforcement**.',
        'A behavior followed by something good gets repeated. That’s the **law of effect**. The timing matters: the seed strengthens whatever the pigeon just did.']},
      {title:'What if…',text:['What if a feeder dropped food every few seconds, no matter what the pigeon was doing?'],q:'What would most likely happen?',
        ask:[
          {t:'The pigeon would stop doing much of anything. Free food takes no work.',ok:false,why:'It would stay busy. Food would still land right after something it did, and strengthen that.'},
          {t:'Whatever it happened to be doing when the food came would get stronger.',ok:true,why:'Say it was spinning when the food came. It would spin more, so the next food would likely land on a spin too.'},
          {t:'It would peck the switch more, since pecking is what earns food.',ok:false,why:'Pecking wouldn’t earn anything here. The food would strengthen whatever it happened to follow.'}
        ],after:[
        'The timer brings the food, not anything the pigeon does. But the pigeon would act as if its habit worked.',
        'This is **superstitious behavior**. B. F. Skinner saw it in 1948: he fed pigeons on a timer, and most of them picked up odd habits of their own, such as turning in circles.']}
    ];
  }
};
APP.levels.add(level);
})();
