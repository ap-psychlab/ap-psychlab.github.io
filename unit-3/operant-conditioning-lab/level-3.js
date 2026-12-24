/* Operant Conditioning Lab: level 3, the cat, the plant and the crank.
 * The cat bites the plant, paws the crank, rolls over and grooms on its own. The spray weakens
 * whatever it was doing, and a treat strengthens it (or what it had just done: config.LEARN.CREDIT).
 * The level is done when it hardly ever bites the plant and almost always paws the crank.
 * What if?: only the spray.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,CFG=APP.config,$=APP.$,crew=APP.crew,stage=APP.stage,meters=APP.meters,learning=APP.learning,coach=APP.coach,hand=APP.hand,rand=APP.rand,clamp=APP.clamp,lerp=APP.lerp,art=APP.rig.art,TOP=CFG.LEARN.TOP;
/* scene units and seconds */
var N={
  CRANK:[412,552,17], AT_CRANK:[459,597], TURN:200, STROKE:1,   /* the wheel's middle and where the paws meet it; where the cat stands; degrees a second; seconds for one paw's stroke */
  PLANT:[566,552], AT_PLANT:[511,599], RIMS:[[544,560],[551,553]],
  MID:[468,506], Y:611, WAIT:.75, REACH:98,                      /* REACH: how far the spray carries */
  FLOOR:[606,634], LAND:[404,576], G:640,                    /* where a treat lands: how deep, and along the floor */
  WB:[0,4,9,16], WC:[2,5,14,60], WO:2.2                          /* how likely each behavior is to come next, by its rung: biting, pawing, anything else */
};
var B={bite:{n:'Biting the plant',ing:'biting the plant'},crank:{n:'Pawing the crank',ing:'pawing the crank'},roll:{n:'Rolling over',ing:'rolling over'},groom:{n:'Grooming',ing:'grooming'}};
var S={
  HINT:'Click or tap a thing to pick it up, then click or tap to use it. You can also drag a treat and throw it. With a keyboard, press 1 for the spray or 2 for a treat, and the same key again to use it.',
  GOAL:'Goal: get the cat to leave the plant alone and paw the crank.',
  START:'The cat’s job is to turn the crank, but it likes the plant better. Pick up the spray bottle or a treat from the bench.',
  TOOK:{spray:'Hold the bottle near the cat, and press to spray. It weakens whatever the cat just did.',treat:'Press to toss the treat to the cat. It strengthens whatever the cat just did.'},
  BITE:['The cat leaves the plant alone now.','Another spray right after a bite. The cat bites the plant less and less.','The spray came right after a bite, so the cat bites the plant a little less.'],
  CRANK:['','The treat came right after the cat pawed the crank, so it will paw the crank more.','Another treat for the crank. The cat paws it often now.','The cat paws the crank almost every time.'],
  NEXT:{crank:' But a spray only says what not to do. How will it learn to paw the crank?',bite:' Now for that plant.'},
  WRONG:{bite:'That treat came right after a bite, so it rewarded biting the plant.',crank:'That spray came right after the crank, so it punished the very thing you want.'},
  OTHER:{treat:'That treat rewarded {ing}, so the cat does that more now.',spray:'The cat was only {ing}. That spray taught it nothing about the plant.'},
  NONE:{treat:'The cat wasn’t doing anything just then, so that treat strengthened nothing.',spray:'The cat wasn’t doing anything wrong just then. That spray only startled it.'},
  MISS:'The spray missed. Hold the bottle closer to the cat.',
  SLIP:{START:'Wait: the cat is back at the plant! Which of these makes a behavior happen less?',spray:'Right: adding something unpleasant after a bite makes biting less likely.',treat:'That rewarded the bite, so the cat bites more. Which one makes a behavior happen less?',seed:'Birdseed means nothing to a cat, so nothing changed. Which one makes a behavior happen less?'},
  WI:['This time you have only the spray.','A spray for each bite, and the cat bites the plant less.','The plant is safe now. But the cat keeps away from you, and nobody has shown it what to do instead.','The crank hasn’t turned once.']
};
var a,ctx,st,drops=[],bits=[],treat=null,leaves=$('#leaves'),shake=0,told={},wi=null,slip=null;
function after(s,f){ctx.after(s,f)}
function paw(t,near){   /* where a paw is on the wheel: down its right side, then back up in front of it */
  var u=((t/N.STROKE+(near?0:.5))%1+1)%1,on=u<.56,q=on?u/.56:1-(u-.56)/.44,an=lerp(-44,64,q)*Math.PI/180,r=N.CRANK[2]+(on?0:Math.sin((u-.56)/.44*Math.PI)*8);
  return[N.CRANK[0]+r*Math.cos(an),N.CRANK[1]+r*Math.sin(an)];
}
function fresh(){
  a=stage.home('cat');a.sleep(false);a.posture='sit';stage.hold('crankTurn',false);drops=[];bits=[];treat=null;told={};
  st={act:null,last:null,ago:9,idle:0,wait:1.4,n:0,sinceB:0,sinceC:0,busy:false,over:false,side:null};
  learning.reset();learning.set('bite',TOP);
  meters.reset();meters.follow(a);meters.station(B.crank.n,404,520,0);meters.second(B.bite.n,572,508,TOP);
}
function pick(){
  var b=learning.rung('bite'),k=learning.rung('crank');
  st.n++;
  if(st.over)return'crank';
  if(st.n===1)return'bite';
  if(st.n===2||(k<2&&st.sinceC>=2))return'crank';
  if(b&&st.sinceB>=2)return'bite';
  return learning.pick(['bite','crank','roll','groom'],function(i){return i==='bite'?N.WB[b]:i==='crank'?N.WC[k]:(i===st.last?.6:N.WO)+learning.rung(i)*4});
}
function begin(b){st.act=b;st.idle=0;meters.now('second',b==='bite');meters.now('station',b==='crank')}
function ended(){var b=st.act;stage.hold('crankTurn',false);st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT+rand()*.5;meters.now('second',false);meters.now('station',false)}
function next(b){
  b=b||pick();st.sinceB=b==='bite'?0:st.sinceB+1;st.sinceC=b==='crank'?0:st.sinceC+1;st.busy=true;
  function done(){ended();st.busy=false;if(st.over){st.over=true;after(1,APP.levels.finish)}}
  a.posture='stand';
  if(b==='crank')a.walk(N.AT_CRANK[0],{y:N.AT_CRANK[1],face:-1,done:function(){begin('crank');a.go('crank',{dur:st.over?4.2:3.2,paw:paw,done:done})}});
  else if(b==='bite')a.walk(N.AT_PLANT[0],{y:N.AT_PLANT[1],face:1,done:function(){begin('bite');a.go('bite',{rim:N.RIMS,hit:munch,done:done})}});
  else a.walk(lerp(N.MID[0],N.MID[1],rand()),{y:N.Y,done:function(){a.posture=b==='roll'?'stand':'sit';begin(b);a.go(b,{done:function(){a.posture='sit';done()}})}});
}
function munch(){
  shake=1;var i;for(i=0;i<3;i++)bits.push({x:556+rand()*10,y:530+rand()*12,vx:-30+rand()*50,vy:-40-rand()*30,r:rand()*6,t:0});
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
function interrupt(){a.stop();a.shut=false;stage.hold('crankTurn',false);a.P.roll=0;st.act=null;st.last=null;st.ago=9;st.busy=true;meters.now('second',false);meters.now('station',false)}
/* moves the meter a consequence landed on, then says what it did */
function learn(b,dir,line){
  var r=learning.hit(b,dir);
  after(CFG.METER.WAIT,function(){
    if(b==='bite')meters.set('second',r.to);else if(b==='crank')meters.set('station',r.to);
    else{if(st.side!==b){meters.side(B[b].n,r.from);st.side=b}meters.set('side',r.to)}
    if(b==='crank'&&r.to===TOP)meters.full();if(b==='bite'&&!r.to)meters.full('second');
    after(.8,function(){coach.say(line(r))});
  });
  if(!learning.rung('bite')&&learning.rung('crank')===TOP&&!wi){st.over='show';hand.on(false)}
  return r;
}
function say(s){after(.8,function(){coach.say(s)})}
function head(){return a.headPt||[a.P.x,a.P.y-40]}
function use(id,o){
  if(st.over)return false;
  var b=doing(),i;
  if(id==='seed'){
    for(i=0;i<9;i++)bits.push({x:o.x+rand()*6-3,y:o.y,vx:o.vx*.4+(rand()-.5)*40,vy:o.vy*.4-rand()*30,r:0,t:0,seed:true});
    say(S.SLIP.seed);return;
  }
  if(id==='treat'){
    var to=hand.toss(o,N.LAND[0],N.LAND[1],620);
    treat={x:o.x-2,y:o.y,vx:to.vx,vy:to.vy,to:clamp(o.y+8,N.FLOOR[0]+rand()*8,N.FLOOR[1]),r:0,t:0,rest:0,b:b,eaten:false};
    if(b==='crank')learn('crank',1,function(r){return S.CRANK[r.to]+(r.to===TOP&&learning.rung('bite')?S.NEXT.bite:'')});
    else if(b==='bite')learn('bite',1,function(){return slip?S.SLIP.treat:S.WRONG.bite});
    else if(b)learn(b,1,function(){return S.OTHER.treat.replace('{ing}',B[b].ing)});
    else say(S.NONE.treat);
    interrupt();return;
  }
  /* the spray */
  var h=head(),q=-hand.aim(o,{x:h[0],y:h[1]},o.dir),d=(h[0]-o.x)*o.dir,hit=d>-10&&d<N.REACH&&Math.abs(h[1]-o.y)<62,len=hit?Math.max(14,d):N.REACH*.8;
  for(i=0;i<16;i++){var v=q+(rand()-.5)*.34;drops.push({x0:o.x,y0:o.y,x1:o.x+o.dir*len*(.85+rand()*.35),y1:o.y+Math.tan(v)*len+rand()*4,t:-rand()*.12,d:.16+len/420,r:1.1+rand()*1.5})}
  if(!hit){say(S.MISS);return}
  if(st.wet>0)return;st.wet=1.2;
  if(b==='bite'&&slip){learn('bite',-1,function(r){if(!r.to)after(3,slip.done);return S.SLIP.spray});if(!learning.rung('bite')){slip.over=true;hand.on(false)}}
  else if(b==='bite')learn('bite',-1,function(r){return wi?S.WI[r.to?1:2]:S.BITE[r.to]+(!r.to&&learning.rung('crank')<TOP?S.NEXT.crank:'')});
  else if(b==='crank'){if(learning.rung('crank'))learn('crank',-1,function(){return S.WRONG.crank});else say(S.WRONG.crank)}
  else if(b){if(learning.rung(b))learn(b,-1,function(){return S.OTHER.spray.replace('{ing}',B[b].ing)});else say(S.OTHER.spray.replace('{ing}',B[b].ing))}
  else say(S.NONE.spray);
  after(.14,function(){
    interrupt();a.posture='stand';a.go('flinch',{dur:.55,done:function(){
      a.walk(a.P.x>490?462:512,{y:N.Y,speed:118,done:function(){a.go('shake',{done:function(){a.posture='sit';st.busy=false;st.idle=0;st.wait=.8}})}});
    }});
  });
}
function tick(dt){
  shake=Math.max(0,shake-dt*2.6);
  leaves.setAttribute('transform','rotate('+(APP.RM?0:Math.sin(a?a.ph*26:0)*shake*7).toFixed(2)+' 494 551)');
  drops=drops.filter(function(d){d.t+=dt;return d.t<d.d+.16});
  bits=bits.filter(function(q){q.t+=dt;q.x+=q.vx*dt;q.vy+=260*dt;q.y=Math.min(596,q.y+q.vy*dt);if(q.y>=596)q.vx=0;q.r+=q.vx*dt*.1;return q.t<2.4});
  st.ago+=dt;st.wet=Math.max(0,(st.wet||0)-dt);
  if(treat&&!treat.eaten){
    treat.t+=dt;
    if(!treat.rest){treat.vy+=N.G*dt;treat.x+=treat.vx*dt;treat.y+=treat.vy*dt;treat.r+=treat.vx*dt*.06+dt*4;
      if(treat.y>treat.to&&treat.vy>0){treat.y=treat.to;treat.vy*=-.38;treat.vx*=treat.x<N.LAND[0]+10||treat.x>N.LAND[1]-10?.12:.45;if(Math.abs(treat.vy)<50){treat.rest=1;treat.vy=0}}}
    if(treat.rest&&!treat.go){
      treat.go=true;var side=treat.x>a.P.x?1:-1,to=treat.x-side*39;if(to<440){side=-1;to=treat.x+39}if(to>548){side=1;to=treat.x-39}
      a.posture='stand';a.walk(to,{y:clamp(treat.y+1,600,634),face:side,speed:104,done:function(){
        a.go('eat',{dur:1.35,bite:function(k){if(k===2&&treat)treat.eaten=true},done:function(){treat=null;a.posture='sit';st.busy=false;st.idle=0;st.wait=.5}});
      }});
    }
  }
  if(st.act==='crank')stage.hold('crankTurn',a.act==='crank'&&a.t>.3&&a.t<a.dur-.35);
  a.look=null;
  if(wi){only(dt);return}
  if(slip){if(a.st==='idle'&&!st.busy&&!slip.over){st.idle+=dt;if(st.idle>.7)next('bite')}return}
  if(st.over===true)return;
  /* sitting about, it watches the hand */
  if(a.st==='idle'&&!st.busy){var h=head(),p=hand.pos(),dx=(p.x-h[0]),dy=h[1]-p.y;if(hand.held())a.look=[clamp(90-Math.abs(dx)*.9,10,62)*a.face*(dx*a.face>0?1:-.4),clamp(dy*.5,-24,30),0];st.idle+=dt;if(st.idle>st.wait)next()}
}
function draw(c,front){
  if(!front){
    if(treat&&!treat.eaten&&treat.y<a.P.y)hand.fish(c,treat.x,treat.y-2,treat.r,.95);
    return;
  }
  bits.forEach(function(q){c.save();c.globalAlpha=clamp((2.4-q.t)*2,0,1);c.translate(q.x,q.y);c.rotate(q.r);c.fillStyle=art(q.seed?'grain':'leaf');c.strokeStyle=art('ink');c.lineWidth=.7;c.beginPath();c.ellipse(0,0,q.seed?1.7:3,1.5,0,0,7);c.fill();c.stroke();c.restore()});
  if(treat&&!treat.eaten&&treat.y>=a.P.y)hand.fish(c,treat.x,treat.y-2,treat.r,.95);
  drops.forEach(function(d){
    if(d.t<0)return;var q=Math.min(1,d.t/d.d);c.globalAlpha=d.t>d.d?1-(d.t-d.d)/.16:.95;c.fillStyle=art('water');c.strokeStyle=art('wire2');c.lineWidth=.6;
    c.beginPath();c.arc(lerp(d.x0,d.x1,q),lerp(d.y0,d.y1,q)+(d.t>d.d?(d.t-d.d)*30:0),d.r*(d.t>d.d?1.5:1),0,7);c.fill();c.stroke();c.globalAlpha=1;
  });
}
/* the hand sprays each bite; then the cat keeps to the middle and grooms */
function only(dt){
  wi.t+=dt;function go(n){wi.step=n;wi.t=0}
  if(wi.step===0&&wi.t>1){go(1);next('bite')}
  else if(wi.step===1&&st.act==='bite'&&a.t>.8){
    go(2);wi.n++;var h=head(),n=wi.n;
    if(hand.held()!=='spray')hand.script([{x:462,y:650,sec:.45,take:'spray'},{x:h[0]-50,y:h[1]-8,sec:.45,use:true}],{x:440,y:600});
    else hand.script([{x:h[0]-50,y:h[1]-8,sec:.3,use:true}]);
  }
  else if(wi.step===2&&!st.busy&&wi.t>1)go(wi.n<3?0:3);
  else if(wi.step===3){go(4);a.scared=true;a.posture='stand';st.busy=true;a.walk(505,{y:N.Y,face:-1,done:function(){after(1.2,function(){a.go('groom',{done:function(){go(5)}})})}})}
  else if(wi.step===5&&wi.t>2){go(6);coach.say(S.WI[3])}
  else if(wi.step===6&&wi.t>3.4){var d=wi.done;wi=null;a.scared=false;d()}
}
var level={
  n:3,actor:'cat',goal:S.GOAL,hint:S.HINT,
  items:function(){var v=CFG.VIEW.LEVEL[3],y=v.y+v.h-20;return[{id:'spray',kind:'tool',label:'Spray',x:462,y:y,w:28,h:40},{id:'treat',kind:'dose',label:'Treats',x:520,y:y,w:32,h:34}]},
  target:function(){var h=head();return{x:h[0],y:h[1]}},
  start:function(c){ctx=c;wi=slip=null;fresh();coach.say(S.START)},
  stop:function(){wi=slip=null;treat=null;drops=[];bits=[]},
  busy:function(){return !!st&&!st.over&&(learning.rung('bite')<TOP||learning.rung('crank')>0)},
  took:function(id){if(!told[id]&&!wi&&!slip){told[id]=1;coach.say(S.TOOK[id])}},
  use:use,tick:tick,draw:draw,
  /* its part in the machine's run: it cranks while until() is true */
  rest:function(c){ctx=c;wi=slip=null;treat=null;drops=[];bits=[];a=APP.crew.get('cat');st={over:true,ago:9}},
  turn:function(until){
    a.posture='stand';a.walk(N.AT_CRANK[0],{y:N.AT_CRANK[1],face:-1,done:function(){
      a.go('crank',{dur:999,paw:function(t,near){if(a.t<900){if(!until()){a.t=998.6;stage.hold('crankTurn',false)}else if(t>.3&&!APP.held.crankTurn)stage.hold('crankTurn',true)}return paw(t,near)},done:function(){stage.hold('crankTurn',false);a.posture='sit'}});
    }});
  },
  /* the finale's slip: the cat is biting the plant again, until a spray answers it */
  slip:function(c,done){
    ctx=c;wi=null;fresh();learning.set('bite',1);meters.hide('station');meters.second(B.bite.n,572,508,1);slip={done:done};coach.say(S.SLIP.START);
    var v=CFG.VIEW.LEVEL[3],y=v.y+v.h-20;
    return[{id:'treat',kind:'dose',label:'Treats',x:430,y:y,w:32,h:34},{id:'spray',kind:'tool',label:'Spray',x:490,y:y,w:28,h:40},{id:'seed',kind:'dose',label:'Seed',x:550,y:y,w:32,h:24}];
  },
  whatIf:function(done){fresh();wi={step:0,t:0,n:0,done:done};coach.say(S.WI[0])},
  cards:function(){
    return[
      {title:'The cat turns the crank',text:[
        'The spray came right after a bite, and the cat bit the plant **less**. Adding something unpleasant to reduce a behavior is **positive punishment**.',
        'The treat came right after the crank, and the cat pawed it **more**. Adding something pleasant to increase a behavior is **positive reinforcement**, as with the pigeon.',
        'Both are “positive” because you **added** something. It doesn’t mean good.'],next:'Continue'},
      {title:'What if…',text:['What if you’d had only the spray bottle, and no treats? Make a prediction, then watch.'],
        ask:[
          {t:'The cat would leave the plant alone and turn the crank instead.',ok:false,why:'It did leave the plant alone. But nothing ever made pawing the crank worth its while.'},
          {t:'The cat would leave the plant alone, but it wouldn’t learn the crank.',ok:true,why:'The spray cut the biting. It couldn’t tell the cat what to do instead.'},
          {t:'The cat would bite the plant even more, out of spite.',ok:false,why:'The biting dropped. The trouble is what the spray couldn’t do: teach the crank.'}
        ]},
      {title:'Punishment only says what not to do',text:[
        'The spray made biting less likely, but it taught nothing new. It also made the cat wary of you. Fear is a common side effect of punishment.',
        'That’s why trainers, teachers and parents get further by reinforcing the behavior they want.']}
    ];
  }
};
APP.levels.add(level);
})();
