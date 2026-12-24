/* Operant Conditioning Lab: level 2, the dog and the blue wire.
 * The wire powers the gate, and the gate drops while the dog chews it. The dog also plays with its
 * tennis ball, sniffs about and rolls over. Carrying the ball off to the basket weakens chewing when
 * the ball was picked up during a chew or right after one (config.LEARN.CREDIT). A ball let go
 * anywhere else is the dog's again, and nothing is learned. The ball comes back from the basket by
 * itself. At the bottom rung of chewing the level is done.
 * What if?: the ball is taken long after the chew.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,CFG=APP.config,stage=APP.stage,hand=APP.hand,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,clamp=APP.clamp,lerp=APP.lerp,art=APP.rig.art,TOP=CFG.LEARN.TOP;
/* scene units and seconds */
var N={
  CHEW:[206,598], WIRE:577,        /* where the dog stands to chew; the wire's height along the floor */
  Y:612, ROAM:[222,286], NOSE:38,  /* where it does anything else; how far its nose is in front of it */
  BALL:[186,322], R:5, G:640, HOME:[282,616],
  BASKET:[300,21],                 /* the basket's middle and half its opening */
  METER:[214,506], AWAY:4,         /* how long the ball stays in the basket */
  P:[0,4,8,15], WAIT:.75, LINE_WAIT:.9
};
var B={chew:'chewing the wire',play:'playing with it',sniff:'sniffing the floor',roll:'rolling over',lie:'lying quietly'};
var S={
  GOAL:'Goal: get the dog to stop chewing the blue wire.',
  HINT:'Click or tap the ball to pick it up, then click or tap the basket to drop it in. You can also drag it. With a keyboard, press 1 to put the ball in the basket.',
  START:'The blue wire holds the gate up, and the dog keeps chewing it. It loves its tennis ball. Take the ball away right after it chews, and drop it in the basket.',
  DOWN:['The dog leaves the wire alone now, and the gate stays up.','The ball left right after a chew again. The dog chews less and less.','The ball went away right after the chew, so the dog is a little less likely to chew the wire.'],
  OTHER:'You took the ball while the dog was {ing}. That teaches it nothing about the wire. Wait until it chews.',
  NONE:'You took the ball while the dog was only standing there. That teaches it nothing about the wire. Wait until it chews.',
  BACK:'The dog got its ball right back, so it lost nothing. Drop the ball in the basket.',
  FREE:'That chew cost the dog nothing, so nothing changed. Take the ball away right after a chew.',
  WI:['This time, the dog chews the wire and nothing happens.','Much later, while the dog is lying quietly, the ball goes away.','Lying quietly just got weaker. The chewing didn’t change at all.','It goes straight back to the wire.']
};
var a,ctx,st,ball,wi=null,took=null,sparks=[],PATHS=[].slice.call(document.querySelectorAll('#w2 path'));
/* the wire along the floor, lifted a little where the dog has hold of it */
function wire(x,up){
  var d='M318 554 V571 Q318 '+N.WIRE+' 312 '+N.WIRE;
  if(up>.3)d+=' H'+(x+16).toFixed(1)+' Q'+x.toFixed(1)+' '+(N.WIRE-up*2).toFixed(1)+' '+(x-16).toFixed(1)+' '+N.WIRE;
  d+=' H128 Q122 '+N.WIRE+' 122 571 V506 Q122 500 116 500 H77 Q71 500 71 494 V486';
  PATHS.forEach(function(p){p.setAttribute('d',d)});
}
function newBall(){ball={x:N.HOME[0],y:N.HOME[1],vx:0,vy:0,r:0,on:'floor',t:0};}
function fresh(){
  st={act:null,last:null,ago:9,idle:0,wait:1.2,busy:false,over:false,n:0,sinceC:0,up:0,hit:false,told:false};took=null;sparks=[];
  learning.reset();learning.set('chew',TOP);a=stage.home('dog');a.sleep(false);a.posture='stand';power(true);newBall();
  meters.reset();meters.station('Chewing the wire',N.METER[0],N.METER[1],TOP);
}
function power(on){if(!!APP.held.wirePower!==on)stage.hold('wirePower',on)}
function begin(b){st.act=b;st.idle=0;meters.now('station',b==='chew')}
function ended(){
  var b=st.act;st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT+rand()*.5;st.busy=false;meters.now('station',false);power(true);
  if(b==='chew'&&!wi)ctx.after(CFG.LEARN.CREDIT+.4,function(){if(!st.hit&&!st.told&&ball.on==='floor'){st.told=true;coach.say(S.FREE)}st.hit=false});
}
function chew(then){
  st.busy=true;a.posture='stand';
  a.walk(N.CHEW[0],{y:N.CHEW[1],face:-1,done:function(){begin('chew');a.go('gnaw',{done:function(){ended();if(then)then()}})}});
}
function play(){
  var f=ball.x>a.P.x?1:-1,x=ball.x-f*N.NOSE;
  if(x<190){f=-1;x=ball.x+N.NOSE}if(x>300){f=1;x=ball.x-N.NOSE}
  st.busy=true;a.posture='stand';
  a.walk(x,{y:N.Y,face:f,done:function(){begin('play');a.go('play',{hit:function(){ball.vx=(ball.x>296?-1:ball.x<212?1:f)*(26+rand()*22);ball.vy=-50-rand()*40},done:ended})}});
}
function other(b){
  st.busy=true;a.posture='stand';
  a.walk(lerp(N.ROAM[0],N.ROAM[1],rand()),{y:N.Y,done:function(){begin(b);a.go(b,{done:ended})}});
}
function next(){
  var k=learning.rung('chew'),b;st.n++;
  if(st.n===1)b='play';
  else if(st.n===2||(k&&st.sinceC>=2))b='chew';
  else b=learning.pick(['chew','play','sniff','roll'],function(i){return i==='chew'?N.P[k]:i===st.last?.5:i==='play'?3:1.4});
  st.sinceC=b==='chew'?0:st.sinceC+1;
  if(b==='chew')chew();else if(b==='play')play();else other(b);
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
/* it stops and watches its ball go */
function stare(){a.stop();a.P.roll=0;st.act=null;st.last=null;st.ago=9;st.busy=true;meters.now('station',false);power(true);a.posture='sit'}
function inBasket(x,y,pad){return Math.abs(x-N.BASKET[0])<N.BASKET[1]+pad&&y>basketTop()-10-pad}
function basketTop(){var v=CFG.VIEW.LEVEL[2];return v.y+v.h-42}
function lost(){   /* the ball is in the basket: the consequence lands on what the dog was doing when it was taken */
  var b=took,r;ball.on='basket';ball.t=N.AWAY;took=null;
  if(b==='chew'){
    st.hit=true;r=learning.hit('chew',-1);if(!r.to){st.over='wait';hand.on(false)}
    ctx.after(CFG.METER.WAIT,function(){meters.set('station',r.to);if(!r.to)meters.full();ctx.after(N.LINE_WAIT,function(){coach.say(S.DOWN[r.to])})});
  }else ctx.after(N.LINE_WAIT,function(){coach.say(b?S.OTHER.replace('{ing}',B[b]):S.NONE)});
}
function roll(dt){
  var fl=616;
  if(ball.on==='hand'){var q=hand.pos();ball.x=q.x;ball.y=q.y;return}
  if(ball.on==='basket'){
    ball.t-=dt;if(ball.t>0||wi||st.over===true)return;
    ball.on='floor';ball.x=N.BASKET[0];ball.y=basketTop()-4;ball.vx=-70;ball.vy=-215;ball.out=.5;st.home=true;return;
  }
  ball.vy+=N.G*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.r+=ball.vx*dt/6;ball.out=Math.max(0,(ball.out||0)-dt);
  if(ball.drop&&ball.vy>0&&inBasket(ball.x,ball.y,-3)){ball.drop=false;lost();return}
  if(ball.x<N.BALL[0]&&ball.vx<0&&!ball.vy||ball.x>N.BALL[1]&&ball.vx>0&&!ball.vy)ball.vx*=1-Math.min(1,dt*12);
  if(ball.y>=fl&&!ball.out){
    ball.y=fl;ball.vy=Math.abs(ball.vy)>60?-Math.abs(ball.vy)*.5:0;ball.vx*=1-Math.min(1,dt*2.2);
    if(ball.drop&&!ball.vy){   /* let go over the floor: the dog has it again */
      ball.drop=false;took=null;coach.say(S.BACK);st.home=true;
    }
  }
  if(st.home&&!ball.vy){st.home=false;st.idle=0;if(st.over==='wait')st.over='show';play()}
}
var level={
  n:2,actor:'dog',goal:S.GOAL,hint:S.HINT,
  items:function(){
    var v=CFG.VIEW.LEVEL[2];
    return[{id:'ball',kind:'grab',label:'Tennis ball',bare:true,w:15,h:15,at:function(){return ball.on==='floor'?{x:ball.x,y:ball.y-N.R}:null}},{id:'basket',kind:'spot',label:'Basket',x:N.BASKET[0],y:v.y+v.h-20,w:42,h:22}];
  },
  start:function(c){ctx=c;wi=null;fresh();coach.say(S.START)},
  stop:function(){wi=null;sparks=[];ball=null;wire(0,0)},
  busy:function(){return !!st&&!st.over&&learning.rung('chew')<TOP},
  took:function(){if(wi){ball.on='hand';return}took=doing();ball.on='hand';ball.drop=false;stare()},
  use:function(id,o){
    ball.x=o.x;ball.y=o.y;if(wi){ball.on='basket';ball.t=99;return}
    if(inBasket(o.x,o.y,14)){lost();return}
    var to=hand.toss({x:o.x,y:o.y,vx:o.vx*.8,vy:o.vy*.8},N.BALL[0]+12,N.BALL[1]-12,616);
    ball.on='floor';ball.vx=to.vx;ball.vy=to.vy;ball.drop=true;
  },
  /* the keyboard carries the ball to the basket in one go */
  carry:function(){hand.script([{at:function(){return{x:ball.x,y:ball.y-N.R}},sec:.3,take:'ball'},{x:N.BASKET[0],y:basketTop()-14,sec:.5,use:true}])},
  tick:function(dt){
    if(!ball)return;
    var g=a.act==='gnaw'&&a.t>.45&&a.t<a.dur-.35,h=a.headPt||[a.P.x,a.P.y];
    roll(dt);st.ago+=dt;
    st.up+=((g?5+(APP.RM?0:Math.sin(a.t*17)*2.2):0)-st.up)*Math.min(1,dt*16);wire(h[0]-12,st.up);
    if(g){power(false);if(!APP.RM&&rand()<dt*9)sparks.push({x:h[0]-14+rand()*8,y:N.WIRE-6,a:rand()*6.3,t:0})}else if(a.act==='gnaw')power(true);
    sparks=sparks.filter(function(s){s.t+=dt;return s.t<.28});
    a.look=null;
    if(ball.on!=='floor'&&a.st==='idle'){var q=ball.on==='hand'?hand.pos():{x:N.BASKET[0],y:640};a.face=q.x>a.P.x?1:-1;a.look=[a.face*(ball.on==='hand'?34:44),clamp((h[1]-q.y)*.4,-26,30),ball.on==='hand'?10:0]}
    if(wi){late(dt);return}
    if(st.busy||a.st!=='idle'||ball.on!=='floor')return;
    st.idle+=dt;
    if(st.over){if(st.over==='show'&&st.idle>1){st.over=true;APP.levels.finish()}return}
    if(st.idle>st.wait)next();
  },
  draw:function(c,front){
    if(!ball)return;
    if(ball.on==='floor'&&front===(ball.y>=a.P.y||!!ball.out)){
      c.fillStyle=art('ink');c.globalAlpha=.16;c.beginPath();c.ellipse(ball.x,617,6,2,0,0,7);c.fill();c.globalAlpha=1;
      hand.ball(c,ball.x,ball.y-N.R,ball.r,.86);
    }
    if(!front)return;
    c.lineCap='round';c.lineJoin='round';
    sparks.forEach(function(s){
      var k=6+s.t*30,x=s.x+Math.cos(s.a)*k,y=s.y+Math.sin(s.a)*k*.8;c.globalAlpha=1-s.t/.28;
      [[3.2,'ink'],[1.5,'spark']].forEach(function(z){c.lineWidth=z[0];c.strokeStyle=art(z[1]);c.beginPath();c.moveTo(x-3,y-2);c.lineTo(x,y+1.5);c.lineTo(x+.5,y-1.5);c.lineTo(x+3.5,y+2);c.stroke()});c.globalAlpha=1;
    });
  },
  /* its part in the machine's run: it looks the wire over, then goes back to its ball */
  rest:function(c){ctx=c;wi=null;took=null;sparks=[];a=APP.crew.get('dog');a.posture='sit';newBall();st={act:null,last:null,ago:9,idle:0,busy:true,over:true,up:0}},
  resist:function(){
    a.posture='stand';a.walk(N.CHEW[0]+8,{y:N.CHEW[1]+3,face:-1,done:function(){a.go('look',{dur:1.3,done:play})}});
  },
  /* the chew goes unanswered; the ball leaves while the dog lies quietly */
  whatIf:function(done){fresh();wi={step:0,t:0,done:done};learning.set('lie',2);coach.say(S.WI[0])},
  cards:function(){
    return[
      {title:'The dog leaves the wire alone',text:[
        'Its ball went away right after a chew, so the dog chewed less. A consequence that makes a behavior happen **less** is a **punishment**.',
        'You took away something the dog liked, which makes it **negative punishment**. “Negative” doesn’t mean bad here: it means something was removed. A time-out works the same way, and so does losing your phone for the night.'],next:'Continue'},
      {title:'What if…',text:['What if you had taken the ball long after the chew, while the dog was lying quietly? Make a prediction, then watch.'],
        ask:[
          {t:'The dog would still chew less. It would know what it did wrong.',ok:false,why:'It chewed just as much. By then the chew was long over, and the dog had no way to connect the two.'},
          {t:'The dog would chew just as much, and lie quietly less.',ok:true,why:'The ball left while the dog was lying quietly, so that’s what got weaker.'},
          {t:'The dog would stop caring about the ball.',ok:false,why:'It still cared. But losing the ball got linked to lying quietly, not to chewing.'}
        ]},
      {title:'Timing decides what is learned',text:[
        'A consequence changes whatever came right before it, not what you had in mind. Taken too late, the ball punished good behavior.',
        'That’s why a dog scolded at five o’clock for a shoe it chewed at noon learns nothing about shoes.']}
    ];
  }
};
function late(dt){
  wi.t+=dt;function go(n){wi.step=n;wi.t=0}
  if(wi.step===0&&wi.t>1){go(1);chew(function(){go(2)})}
  else if(wi.step===2&&wi.t>1){go(3);a.posture='stand';a.walk(236,{y:N.Y,face:1,done:function(){a.posture='lie';go(4)}})}
  else if(wi.step===4&&wi.t>2.4){
    go(5);coach.say(S.WI[1]);meters.side('Lying quietly',2);
    hand.script([{at:function(){return{x:ball.x,y:ball.y-N.R}},sec:1.1,take:'ball'},{x:N.BASKET[0],y:basketTop()-14,sec:.8,use:true,done:function(){
      learning.set('lie',1);
      ctx.after(CFG.METER.WAIT,function(){meters.set('side',1);a.posture='sit';ctx.after(N.LINE_WAIT,function(){coach.say(S.WI[2])})});
      go(6);
    }}],{x:330,y:470});
  }
  else if(wi.step===6&&wi.t>5.2){go(7);coach.say(S.WI[3]);chew(function(){go(8)})}
  else if(wi.step===8&&wi.t>1.2){var d=wi.done;wi=null;d()}
}
wire(0,0);
APP.levels.add(level);
})();
