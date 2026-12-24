/* Operant Conditioning Lab: level 1, the pigeon and the wall switch.
 * The pigeon pecks the switch, spins and flaps on its own. Seed tossed into its section strengthens
 * whatever it was doing when the seed left the hand (or had just done: config.LEARN.CREDIT). At the
 * top rung of pecking the level is done.
 * What if?: a feeder drops food on a timer, whatever the pigeon does.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,$=APP.$,crew=APP.crew,stage=APP.stage,hand=APP.hand,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,clamp=APP.clamp;
/* scene units and seconds */
var N={
  SPOT:73, HOME:[64,88], Y:606,    /* where the pigeon pecks from, and does anything else */
  BEAK:29, WALK:[44,90],           /* how far in front of it it eats, and how far it goes for that */
  WALLS:[12,108], FLOOR:[608,621], G:640,
  FEED:[99,470,508], EAT:70,       /* the feeder: its x, the top of the view, its mouth; where the pigeon eats from it */
  METER:[42,528], WAIT:.95, DONE_WAIT:1.1, LINE_WAIT:.9,
  WEIGHT:[1,4,14,60]               /* how likely each behavior is to come next, by its rung */
};
var W={PERIOD:5, FIRST:4.3, FOODS:4, LEAD:.6};   /* the timed feeder: seconds between foods, the first one, how many, and how far into a spin the food lands (0 to 1) */
var TOP=CFG.LEARN.TOP,IDS=['peck','spin','flap'],
    B={peck:{n:'Pecking the switch',ing:'pecking the switch'},spin:{n:'Spinning',ing:'spinning'},flap:{n:'Flapping',ing:'flapping'}};
var S={
  GOAL:'Goal: train the pigeon to peck the switch.',
  HINT:'Click or tap the seed to take a pinch, then click or tap to toss it. You can also drag it and throw. With a keyboard, press 1 to take seed, and 1 again to toss it.',
  START:'The pigeon pecks, spins and flaps on its own. Take a pinch of seed, and toss it to the pigeon right after it pecks the switch.',
  UP:['','The seed came right after the peck, so the pigeon is a little more likely to peck the switch.','More seed for pecking. The pigeon pecks the switch often now.','The pigeon pecks the switch almost every time.'],
  OTHER:'That seed came right after {ing}, so the pigeon does that more now. Wait for a peck at the switch.',
  NONE:'That seed came while the pigeon was {o}, so nothing got stronger. Toss it right after a peck.',
  WI:['A feeder drops food every few seconds, whatever the pigeon is doing.','The pigeon happened to be spinning when the food came.','It spins more now, so the next food lands on a spin too.','The spin never brought the food. The timer did.']
};
var a,ctx,st,grains=[],wi=null;
var feeder={
  show:function(){$('#fdAt').setAttribute('transform','translate('+N.FEED[0]+' '+(N.FEED[1]+10)+') scale(.44)');feeder.time(0);$('#feeder').classList.add('on')},
  hide:function(){$('#feeder').classList.remove('on','drop')},
  time:function(p){var C=2*Math.PI*13;$('#fdRing').setAttribute('stroke-dasharray',(C*p).toFixed(2)+' '+C.toFixed(2))},
  open:function(){var e=$('#feeder');e.classList.add('drop');setTimeout(function(){e.classList.remove('drop')},350)}
};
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
    if(g.x<N.WALLS[0]||g.x>N.WALLS[1]){g.vx*=-.4;g.x=clamp(g.x,N.WALLS[0],N.WALLS[1])}
    if(g.y>=g.to&&g.vy>0){g.y=g.to;if(g.vy<90)g.rest=true;g.vy*=-.25;g.vx*=.35}
  });
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
var level={
  n:1,actor:'pigeon',goal:S.GOAL,hint:S.HINT,
  items:function(){var v=CFG.VIEW.LEVEL[1];return[{id:'seed',kind:'dose',label:'Seed',x:158,y:v.y+v.h-20,w:32,h:24}]},
  target:function(){return{x:a.P.x,y:a.P.y-46}},
  start:function(c){ctx=c;wi=null;feeder.hide();fresh();coach.say(S.START)},
  stop:function(){feeder.hide();wi=null;grains=[]},
  tick:function(dt){
    fall(dt);st.ago+=dt;
    if(wi){timed(dt);return}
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
    var b=doing(),was=a.st==='walk'?'walking':'standing still',r,i,x=clamp(o.x,N.WALLS[0]+6,N.WALLS[1]-6),vx=o.x>N.WALLS[1]?Math.min(o.vx,-60):o.vx;
    drop();st.eating='wait';
    for(i=0;i<8;i++)grain(clamp(o.x,N.WALLS[0],N.WALLS[1])-3+rand()*6,Math.min(o.y,600)-rand()*5,vx*(.85+rand()*.3)+(rand()-.5)*36,o.vy*(.85+rand()*.3)-rand()*30,N.FLOOR[0]+rand()*(N.FLOOR[1]-N.FLOOR[0]));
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
  /* the timed feeder. The pigeon's turns are timed so each food lands part-way through a spin. */
  whatIf:function(done){
    fresh();meters.hide('station');
    wi={t:0,next:W.FIRST,n:0,done:done,pecked:false,last:false};feeder.show();coach.say(S.WI[0]);
  },
  cards:function(){
    return[
      {title:'The pigeon learned to peck the switch',text:[
        'Seed came right after a peck, so the pigeon pecked more. A behavior followed by something good gets repeated. That’s the **law of effect**.',
        'Giving something pleasant after a behavior, so that the behavior happens more, is **positive reinforcement**. The timing matters: the seed strengthens whatever the pigeon just did.'],next:'Continue'},
      {title:'What if…',text:['What if a feeder dropped food every few seconds, no matter what the pigeon was doing? Make a prediction, then watch.'],
        ask:[
          {t:'The pigeon would stop doing much of anything. Free food takes no work.',ok:false,why:'It didn’t slow down. It picked up a habit: spinning.'},
          {t:'Whatever it happened to be doing when the food came would get stronger.',ok:true,why:'The food landed on a spin, so the pigeon spun more, so more food landed on spins.'},
          {t:'It would peck the switch more, since pecking is what earns food.',ok:false,why:'No peck was needed, and pecking didn’t get stronger. Spinning did.'}
        ]},
      {title:'Why did the pigeon keep spinning?',text:[
        'The spin never brought the food. The timer did. But food came right after a spin, and that was enough to strengthen it.',
        'This is **superstitious behavior**. B. F. Skinner saw it in 1948: he fed pigeons on a timer, and most of them picked up odd habits of their own, such as turning in circles.']}
    ];
  }
};
function timed(dt){
  var r=learning.rung('spin'),turns=r?2:1,dur=a.model.spinDur(turns),at;
  wi.t+=dt;feeder.time(wi.n<W.FOODS?clamp(1-(wi.next-wi.t)/W.PERIOD,0,1):0);
  if(wi.n<W.FOODS&&wi.t>=wi.next){
    wi.n++;wi.next+=W.PERIOD;feeder.open();
    var b=doing(),h;
    drop();for(var i=0;i<7;i++)grain(N.FEED[0]-3+rand()*6,N.FEED[2]-i*3,(rand()-.5)*24,60,613+rand()*7);
    eat(N.EAT,1);
    if(b){h=learning.hit(b,1);ctx.after(CFG.METER.WAIT,function(){meters.side(B[b].n,h.from);meters.set('side',h.to);ctx.after(N.LINE_WAIT,function(){coach.say(S.WI[h.to])})})}
    return;
  }
  if(a.st!=='idle'||st.eating)return;
  if(wi.n>=W.FOODS){
    if(!wi.last){wi.last=true;perform('spin',2)}
    else if(st.ago>1.2){var d=wi.done;wi=null;feeder.hide();d()}
    return;
  }
  at=wi.next-W.LEAD*dur;
  if(wi.t>=at)perform('spin',turns);
  else if(!wi.pecked&&at-wi.t>2.6){wi.pecked=true;next('peck')}
}
APP.levels.add(level);
})();
