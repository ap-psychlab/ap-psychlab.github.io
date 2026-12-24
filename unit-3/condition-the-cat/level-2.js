/* Condition the Cat: level 2, the cat and the switch pad.
 * The cat lies on the pad, rolls over, bats at its feather toy, and claws at the pad. Taking the toy away
 * weakens scratching when it comes right after a scratch (config.LEARN.CREDIT). The toy comes back
 * by itself. At the bottom rung of scratching the level is done.
 * What if?: a spray of water after each scratch instead.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,crew=APP.crew,stage=APP.stage,tools=APP.tools,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,clamp=APP.clamp,lerp=APP.lerp,art=APP.rig.art;
/* scene units and seconds */
var N={
  LOAF:204, SCR:236, HIDE:146,     /* where the cat lies, scratches, and hides */
  TOY:[220,462,535],               /* the toy's x, where its string hangs from, and the feather's height */
  BOTTLE:[318,512],
  METER:[268,516],
  AWAY:5,                          /* how long the toy stays away */
  P:[0,.36,.62,.88],               /* the chance its next move is a scratch, by rung */
  LOAF_FOR:[1.5,2.4], LINE_WAIT:.9
};
var S={
  GOAL:'Goal: get the cat to stop scratching the switch pad.',
  START:'The cat’s job is to lie on the pad, but it keeps clawing at it. It loves its feather toy. Take the toy away right after it scratches.',
  DOWN:['The cat hardly ever scratches the pad now. It stays put.','The toy left right after a scratch again. The cat scratches less and less.','The toy went away right after the scratch, so the cat is a little less likely to scratch.'],
  OTHER:{bat:'That took the toy away while the cat was playing with it, not scratching. Wait for a scratch.',roll:'That took the toy away while the cat was rolling over, not scratching. Wait for a scratch.',loaf:'That took the toy away while the cat was lying quietly. Wait for a scratch.'},
  NONE:'That scratch cost the cat nothing, so nothing changed. Take the toy away right after a scratch.',
  WI:['This time, each scratch gets a spray of water.','The spray came right after the scratch, and the cat scratches less.','It scratches less again. But now it flinches at everything.','The scratching stopped. So did everything else: the cat is hiding, and the pad is empty.']
};
var a,ctx,st,toy,wi=null,drops=[];
function fresh(){
  st={act:'loaf',last:null,ago:9,t:0,wait:1.2,n:0,over:false,said:false};toy={on:true,up:0,to:0,back:0,swing:0,v:0};drops=[];
  learning.reset();learning.set('scratch',CFG.LEARN.TOP);
  a=stage.home('cat');a.sleep(false);a.posture='lie';stage.hold('onPad',true);
  meters.reset();meters.station('Scratching the pad',N.METER[0],N.METER[1],CFG.LEARN.TOP);
}
function loaf(){
  st.act='loaf';st.t=0;st.wait=lerp(N.LOAF_FOR[0],N.LOAF_FOR[1],rand());meters.now('station',false);
  if(Math.abs(a.P.x-N.LOAF)>2){a.posture='stand';a.walk(N.LOAF,{face:1,done:function(){a.posture='lie'}})}else a.posture='lie';
}
function bat(){
  st.act='bat';a.posture='sit';
  a.go('bat',{hit:function(){toy.v+=2.2},done:function(){st.last='bat';st.ago=0;loaf()}});
}
function roll(){
  st.act='roll';a.posture='lie';
  a.go('roll',{done:function(){st.last='roll';st.ago=0;loaf()}});
}
function scratch(then){
  st.act='walk';a.posture='stand';
  a.walk(N.SCR,{face:1,done:function(){
    st.act='scratch';meters.now('station',true);
    a.go('scratch',{done:function(){st.last='scratch';st.ago=0;meters.now('station',false);if(then)then();else{if(!st.hit&&!st.said&&!st.over){st.said=true;coach.say(S.NONE)}st.hit=false;loaf()}}});
  }});
}
function doing(){return st.act==='scratch'||st.act==='bat'||st.act==='roll'?st.act:(st.ago<CFG.LEARN.CREDIT?st.last:'loaf')}
var level={
  n:2,actor:'cat',goal:S.GOAL,tools:[{id:'toy',label:'Take toy'}],
  start:function(c){ctx=c;wi=null;fresh();coach.say(S.START)},
  stop:function(){wi=null;drops=[]},
  busy:function(){return !!st&&!st.over&&learning.rung('scratch')<CFG.LEARN.TOP},
  tick:function(dt){
    toy.v+=(-toy.swing*30-toy.v*2.4)*dt;toy.swing+=toy.v*dt;
    toy.up+=(toy.to-toy.up)*(1-Math.exp(-(toy.to?9:5)*dt));
    drops=drops.filter(function(d){d.t+=dt;return d.t<d.d});
    st.ago+=dt;
    if(wi){sprayed(dt);return}
    if(!toy.on){toy.back-=dt;if(toy.back<=0){toy.on=true;toy.to=0;tools.enable('toy',true)}}
    if(st.act!=='loaf'||a.st!=='idle')return;
    st.t+=dt;
    if(st.over){if(st.over==='wait'&&toy.on&&toy.up<.1){st.over='show';roll()}else if(st.over==='show'&&st.t>1.2){st.over=true;APP.levels.finish()}return}
    if(st.t<st.wait||!toy.on||toy.up>.1)return;
    st.n++;
    if(st.n===1)bat();else if(st.n===2||rand()<N.P[learning.rung('scratch')])scratch();else if(st.n%2)roll();else bat();
  },
  tool:function(){
    if(!toy.on||st.over)return;
    var b=doing(),r;
    toy.on=false;toy.to=1;toy.back=N.AWAY;tools.enable('toy',false);
    if(b==='scratch'){
      st.hit=true;r=learning.hit('scratch',-1);
      ctx.after(CFG.METER.WAIT,function(){meters.set('station',r.to);ctx.after(N.LINE_WAIT,function(){coach.say(S.DOWN[r.to])})});
      if(r.to===0){st.over='wait';tools.show([])}
    }else ctx.after(N.LINE_WAIT,function(){coach.say(S.OTHER[b])});
    if(st.act==='bat'){a.stop();st.last='bat';st.ago=9;loaf()}
    if(st.act==='roll'){a.stop();a.P.roll=0;st.last='roll';st.ago=9;loaf()}
  },
  draw:function(c,front){
    var x=N.TOY[0],y=N.TOY[2]-toy.up*96,sw=toy.swing,i;
    if(!front){
      if(wi||toy.gone)return;
      c.strokeStyle=art('ink');c.lineWidth=.8;c.beginPath();c.moveTo(x,N.TOY[1]-100);c.quadraticCurveTo(x+sw*3,y-30,x+sw*9,y-11);c.stroke();
      c.save();c.translate(x+sw*9,y-11);c.rotate(-sw*.6);
      c.fillStyle=art('feather');c.strokeStyle=art('ink');c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(7,4,6,15,0,21);c.bezierCurveTo(-6,15,-7,4,0,0);c.fill();c.stroke();
      c.strokeStyle=art('feather-hi');c.lineWidth=.9;c.beginPath();c.moveTo(0,2);c.lineTo(0,18);c.moveTo(0,7);c.lineTo(3,4);c.moveTo(0,11);c.lineTo(-3.4,8);c.moveTo(0,15);c.lineTo(3,12);c.stroke();
      c.restore();return;
    }
    if(!wi)return;
    x=N.BOTTLE[0];y=N.BOTTLE[1];
    c.save();c.translate(x,y);c.rotate(-.5-(wi.sq||0)*.12);c.strokeStyle=art('ink');c.lineWidth=1.2;
    c.fillStyle=art('water');c.beginPath();c.moveTo(-7,0);c.lineTo(7,0);c.lineTo(8,22);c.lineTo(-8,22);c.closePath();c.fill();c.stroke();
    c.fillStyle=art('metal-lt');c.beginPath();c.rect(-4,-6,8,6);c.fill();c.stroke();c.beginPath();c.moveTo(-13,-12);c.lineTo(5,-12);c.lineTo(5,-6);c.lineTo(-5,-6);c.lineTo(-9,-8);c.lineTo(-13,-8);c.closePath();c.fill();c.stroke();
    c.restore();
    drops.forEach(function(d){
      var q=d.t/d.d;c.globalAlpha=q>.7?(1-q)/.3:1;c.fillStyle=art('water');c.strokeStyle=art('wire2');c.lineWidth=.6;
      c.beginPath();c.arc(lerp(d.x0,d.x1,q),lerp(d.y0,d.y1,q)-Math.sin(q*Math.PI)*d.h,d.r,0,7);c.fill();c.stroke();c.globalAlpha=1;
    });
  },
  /* each scratch is sprayed; after the second the cat leaves the pad and hides */
  whatIf:function(done){
    fresh();tools.show([]);toy.on=false;toy.gone=true;
    wi={step:0,t:0,done:done,sq:0};coach.say(S.WI[0]);
  },
  cards:function(){
    return[
      {title:'The cat stopped scratching',text:[
        'The toy went away right after a scratch, so the cat scratched less. A consequence that makes a behavior happen **less** is a **punishment**.',
        'You took away something the cat liked, which makes it **negative punishment**. “Negative” doesn’t mean bad here: it means something was removed. A time-out works the same way, and so does losing your phone for the night.'],next:'Continue'},
      {title:'What if…',text:['What if you had sprayed the cat with water after each scratch instead? Make a prediction, then watch.'],
        ask:[
          {t:'The cat would scratch less, and nothing else would change.',ok:false,why:'It did scratch less, but that wasn’t the only change. It became afraid and left the pad.'},
          {t:'The cat would scratch less, but it would also become afraid.',ok:true,why:'The spray cut the scratching, and it also taught the cat to keep away.'},
          {t:'The cat would scratch more, to get your attention.',ok:false,why:'The scratching dropped. The trouble is what came with it: fear.'}
        ]},
      {title:'Two kinds of punishment',text:[
        'The spray **added** something unpleasant after the scratch, which makes it **positive punishment**. Taking the toy away **removed** something pleasant: negative punishment. Both made scratching less likely.',
        'Punishment has costs, though. It can cause fear, and it only says what not to do. The sprayed cat stopped scratching, but it stopped lying on the pad too.']}
    ];
  }
};
function spray(){
  var i,h=a.headPt||[a.P.x,a.P.y-30];wi.sq=1;
  for(i=0;i<9;i++)drops.push({x0:N.BOTTLE[0]-12,y0:N.BOTTLE[1]-4,x1:h[0]+rand()*22-6,y1:h[1]+rand()*24-8,h:6+rand()*8,r:1.2+rand()*1.3,t:-i*.025,d:.34+rand()*.1});
}
function sprayed(dt){
  var r;wi.t+=dt;wi.sq=Math.max(0,(wi.sq||0)-dt*4);
  function go(n){wi.step=n;wi.t=0}
  if(wi.step===0&&wi.t>1.2){go(1);scratch(function(){})}
  else if(wi.step===1&&a.act==='scratch'&&a.t>1){
    go(2);spray();r=learning.hit('scratch',-1);
    ctx.after(.32,function(){a.go('flinch',{done:function(){a.scared=true;wi.n=(wi.n||0)+1;go(wi.n<2?3:5)}});meters.now('station',false)});
    ctx.after(.32+CFG.METER.WAIT,function(){meters.set('station',r.to);ctx.after(N.LINE_WAIT,function(){coach.say(S.WI[wi.n||1])})});
  }
  else if(wi.step===3){go(4);a.walk(N.LOAF,{face:1,done:function(){a.posture='lie'}})}
  else if(wi.step===4&&a.st==='idle'&&wi.t>2.6){go(1);scratch(function(){})}
  else if(wi.step===5){
    go(6);stage.hold('onPad',false);a.posture='stand';
    a.walk(N.HIDE,{face:-1,speed:95,done:function(){
      a.go('cower',{dur:60});meters.follow(a);meters.side('Hiding',0);
      ctx.after(.7,function(){meters.set('side',3);meters.set('station',0);ctx.after(N.LINE_WAIT,function(){coach.say(S.WI[3])})});
    }});
  }
  else if(wi.step===6&&a.act==='cower'&&a.t>4.6){var d=wi.done;wi=null;d()}
}
APP.levels.add(level);
})();
