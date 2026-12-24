/* Condition the Cat: level 4, the robot and the see-saw.
 * The robot's alarm is going. It dances, spins its head, waves and pulls the see-saw down on its
 * own. Switching the alarm off strengthens whatever it was doing when the alarm stopped (or had
 * just done: config.LEARN.CREDIT). The alarm comes back by itself. At the top rung of pressing the
 * level is done.
 * What if?: the alarm starts off, and comes on after each press.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,crew=APP.crew,stage=APP.stage,tools=APP.tools,meters=APP.meters,learning=APP.learning,coach=APP.coach,rand=APP.rand,lerp=APP.lerp,machine=APP.machine,art=APP.rig.art;
/* scene units and seconds */
var N={
  SPOT:[643,616], HOME:[668,716], Y:626,   /* where the robot stands to press; where it does anything else */
  METER:[620,514],
  QUIET:5.5,                       /* how long the alarm stays off */
  WAIT:.9, DONE_WAIT:1.2, LINE_WAIT:.9,
  WEIGHT:[1,4,14,60]               /* how likely each behavior is to come next, by its rung */
};
var TOP=CFG.LEARN.TOP,IDS=['press','dance','headspin','wave'],
    B={press:{n:'Pressing the see-saw',ing:'pressing the see-saw'},dance:{n:'Dancing',ing:'dancing'},headspin:{n:'Head spinning',ing:'spinning its head'},wave:{n:'Waving',ing:'waving'}};
var S={
  GOAL:'Goal: train the robot to press down the see-saw.',
  START:'The robot can’t stand its own alarm. It dances, waves, spins its head and presses the see-saw. Switch the alarm off right after it presses the see-saw.',
  UP:['','The alarm stopped right after the press, so the robot is a little more likely to press the see-saw.','Quiet again, right after a press. The robot presses the see-saw often now.','The robot presses the see-saw almost every time. Peace at last.'],
  OTHER:'The alarm stopped right after {ing}, so the robot does that more now. Wait for a press.',
  NONE:'The alarm stopped while the robot was {o}, so nothing got stronger. Switch it off right after a press.',
  WI:['This time the alarm starts off, and comes on each time the robot presses the see-saw.','The alarm came on right after the press. The robot presses less.','Another press, another alarm. It presses even less.','The robot has stopped pressing the see-saw. Same alarm, opposite result.']
};
var a,ctx,st,wi=null;
function fresh(){
  st={act:null,last:null,ago:9,idle:0,wait:1.4,quiet:0,order:[],over:false};
  learning.reset();a=stage.home('robot');a.sleep(false);a.alarm=true;a.mood='upset';stage.hold('seesawPressed',false);
  meters.reset();meters.station(B.press.n,N.METER[0],N.METER[1],0);
}
function pick(){
  var top=0;IDS.forEach(function(b){top=Math.max(top,learning.rung(b))});
  if(top)return learning.pick(IDS,function(b){return N.WEIGHT[learning.rung(b)]});
  if(!st.order.length){st.order=IDS.slice().sort(function(){return rand()-.5});if(st.order[0]===st.last)st.order.push(st.order.shift())}
  return st.order.shift();
}
/* how far above the robot's shoulders the see-saw's end is, in its own units */
function reach(){var P=a.P;return((P.y-44*P.s*.97)-machine.plankY(N.SPOT[0])+2)/(P.s*.97)}
function ended(b,then){
  st.act=null;st.last=b;st.ago=0;st.idle=0;st.wait=N.WAIT;meters.now('station',false);stage.hold('seesawPressed',false);
  if(then)then();else if(st.over==='show')ctx.after(N.DONE_WAIT,APP.levels.finish);
}
function perform(b,then,hold){
  st.idle=0;
  function go(){st.act=b;meters.now('station',b==='press');
    a.go(b,{reach:reach,until:hold,down:function(on){stage.hold('seesawPressed',on)},done:function(){ended(b,then)}})}
  if(b==='press')a.walk(N.SPOT[0],{y:N.SPOT[1],face:-1,done:go});
  else a.walk(lerp(N.HOME[0],N.HOME[1],rand()),{y:N.Y,face:-1,done:go});
}
function doing(){return st.act||(st.ago<CFG.LEARN.CREDIT?st.last:null)}
function alarm(on){a.alarm=on;a.mood=on?'upset':'happy'}
var level={
  n:4,actor:'robot',goal:S.GOAL,tools:[{id:'alarm',label:'Alarm off'}],
  start:function(c){ctx=c;wi=null;fresh();coach.say(S.START)},
  stop:function(){wi=null},
  rest:function(){wi=null;st={act:null,last:null,ago:9,idle:0,wait:1,quiet:0,order:[],over:true};a=crew.get('robot')},
  press:function(then,hold){perform('press',then||function(){},hold)},
  tick:function(dt){
    st.ago+=dt;
    if(wi){punished(dt);return}
    if(st.quiet>0){st.quiet-=dt;if(st.quiet<N.QUIET-2.2&&!a.alarm)a.mood='calm';if(st.quiet<=0&&!st.over){alarm(true);tools.enable('alarm',true)}}
    if(a.st==='idle'&&!st.act&&st.over!==true){
      st.idle+=dt;
      if(st.over==='show'){if(st.idle>.6&&!st.shown){st.shown=true;perform('press')}}
      else if(st.idle>st.wait)perform(pick());
    }
  },
  tool:function(){
    if(!a.alarm||st.over)return;
    var b=doing(),o=a.st==='walk'?'walking':'standing still',r;
    alarm(false);st.quiet=N.QUIET;tools.enable('alarm',false);
    if(!b){ctx.after(N.LINE_WAIT,function(){coach.say(S.NONE.replace('{o}',o))});return}
    r=learning.hit(b,1);
    if(b==='press'&&r.to===TOP){st.over='show';tools.show([])}
    ctx.after(CFG.METER.WAIT,function(){
      if(b==='press'){meters.set('station',r.to);if(r.to===TOP)meters.full()}
      else{meters.side(B[b].n,r.from);meters.set('side',r.to)}
      ctx.after(N.LINE_WAIT,function(){coach.say(b==='press'?S.UP[r.to]:S.OTHER.replace('{ing}',B[b].ing))});
    });
  },
  draw:function(c,front){
    var p=a&&a.bulb,i,q;
    if(!front||!a||!a.alarm||!p)return;
    c.strokeStyle=art('rb-bulb-on');c.lineCap='round';
    for(i=0;i<3;i++){
      q=APP.RM?(i+1)/3:((a.ph*1.3+i/3)%1);c.globalAlpha=(1-q)*.9;c.lineWidth=1.3;
      [-1,1].forEach(function(k){c.beginPath();c.arc(p[0],p[1],5+q*13,k>0?-.7:Math.PI-.7,k>0?.7:Math.PI+.7);c.stroke()});
    }
    c.globalAlpha=1;
  },
  /* the alarm starts off; each press turns it on for a while, and pressing fades */
  whatIf:function(done){
    fresh();tools.show([]);alarm(false);a.mood='calm';learning.set('press',TOP);meters.station(B.press.n,N.METER[0],N.METER[1],TOP);
    wi={q:['press','press','press','wave','dance'],done:done,ring:0,n:0};coach.say(S.WI[0]);
  },
  cards:function(){
    return[
      {title:'The robot learned to press the see-saw',text:[
        'Each press made the alarm stop, so the robot pressed more. The behavior got stronger, so this is reinforcement, even though nothing pleasant was handed over.',
        'Taking away something unpleasant after a behavior, so that the behavior happens more, is **negative reinforcement**. Buckling a seat belt to stop the car’s beeping works the same way.'],next:'Continue'},
      {title:'What if…',text:['What if the alarm had come **on** each time the robot pressed the see-saw, instead of going off? Make a prediction, then watch.'],
        ask:[
          {t:'The robot would press more. The alarm is what got it pressing before.',ok:false,why:'The same alarm did the opposite this time, because it was added after the press instead of taken away.'},
          {t:'The robot would press less, until it stopped pressing.',ok:true,why:'Something unpleasant added right after a behavior makes the behavior less likely.'},
          {t:'Nothing would change. The robot already knows its job.',ok:false,why:'Learning isn’t locked in. The new consequence changed the behavior again.'}
        ]},
      {title:'Same alarm, opposite effects',text:[
        'When pressing made the alarm **stop**, the robot pressed more: negative reinforcement. When pressing made the alarm **start**, the robot pressed less: positive punishment.',
        'Two questions sort any consequence. Was something added or taken away? That’s positive or negative. Did the behavior go up or down? That’s reinforcement or punishment.']}
    ];
  }
};
function punished(dt){
  var r;
  if(wi.ring>0){wi.ring-=dt;if(wi.ring<=0){alarm(false);a.mood='calm'}}
  if(a.st!=='idle'||st.act)return;
  st.idle+=dt;if(st.idle<.7||wi.ring>0)return;
  if(!wi.q.length){if(st.idle>1.6){var d=wi.done;wi=null;d()}return}
  var b=wi.q.shift();
  perform(b,b==='press'?function(){
    alarm(true);wi.ring=2.6;wi.n++;r=learning.hit('press',-1);
    ctx.after(CFG.METER.WAIT,function(){meters.set('station',r.to);ctx.after(N.LINE_WAIT,function(){coach.say(S.WI[wi?wi.n:3])})});
  }:function(){});
}
APP.levels.add(level);
})();
