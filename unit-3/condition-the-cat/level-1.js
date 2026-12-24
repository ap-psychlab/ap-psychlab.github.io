/* Condition the Cat: level 1, the wall switch.
 * A led cat flips the switch, waits a moment, then turns in a circle. A treat strengthens whatever
 * the cat was doing when it was given: the flip (and the moment after it), the spin, or anything else.
 *   the flip   each rung sends the cat to the switch from farther away (N.REACH), and from rung
 *              N.ALONE without the laser. At the top rung the level is done.
 *   the spin   the cat also spins before each flip, one turn per rung, until the level ends
 * What if?: an automatic feeder drops treats on a timer, whatever the cat does.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,CFG=APP.config,cat=APP.cat,tools=APP.tools,meters=APP.meters,learning=APP.learning,coach=APP.coach,machine=APP.machine,props=APP.props,$=APP.$;
/* scene units and seconds */
var N={
  STATION:70, SPOT:{x:66,y:604,dir:1},   /* the switch; where the cat spins before a flip */
  START:{x:235,y:626},
  REACH:[100,150,300], ALONE:2, ALONE_WAIT:1.4,
  AFTER_FLIP:1.9,          /* from the flip to the spin: a treat in this time still counts for the flip */
  AWAY:[195,250],          /* where the cat strolls to after each try */
  DONE_WAIT:2.4,           /* the full meter's moment before the cards */
  LINE_WAIT:1.1            /* from the meter moving to the coach line about it */
};
var F={AT:215,Y:624,MOUTH:59,GAP:3.4,LEAD:1,NOZZLE:421};   /* the feeder: the cat's place, how far in front of it a treat lands, seconds between treats, seconds before the ring starts, the height treats fall from */
var DOING={walk:['Walking','walking'],sit:['Sitting','sitting'],lick:['Licking','licking a paw'],lay:['Lying down','lying down'],spin:['Spinning','spinning']};
var S={
  START:'Hold on the floor near {cat} and drag the laser to the switch. When {cat} flips it, give a treat right away.',
  GOOD:['','The treat came right after the flip, so {cat} is more likely to flip the switch again.','{cat} goes to the switch without the laser now. One more treat should do it.','{cat} flips the switch every time now.'],
  SPIN:['','That treat came late and landed on the spin. Now {cat} spins more.','Another treat landed on the spin, so {cat} spins even more.','The treats keep landing on the spin. {cat} spins every time now.'],
  PRE:'{cat} spins before flipping now, as if the spin earns the treat.',
  OTHER:'That treat landed on {doing}, not on the flip. Wait for the flip, then treat right away.',
  NONE:'No treat came, so nothing changed. Try a treat right after the flip.'
};
var ctx,st,seq,armed,away,idle,caused,preSaid,clock,ring,feeding,stepNo,onDone;

function go(s){st=s}
/* a chain of the cat's actions; anything that interrupts it makes its later steps do nothing */
function chain(){var id=++seq;return function(f){return function(){if(id===seq)f()}}}
function click(on){$('#clickTxt').classList.toggle('on',on)}

function attempt(){
  var ok=chain(),r=learning.rung('spin');
  armed=false;APP.bubbles.hush();
  if(!r){flip(ok);return}
  go('spin');meters.cat(DOING.spin[0],r);
  cat.play('spin',{at:N.SPOT,turns:r,turn:r>1?1.1:undefined,done:ok(function(){
    if(!preSaid){preSaid=true;coach.say(S.PRE)}
    flip(ok);
  })});
}
function flip(ok){
  go('flip');
  cat.play('pressButton',{done:ok(function(){
    go('after');
    cat.play('wait',{dur:N.AFTER_FLIP,done:ok(function(){
      go('spin');if(learning.rung('spin'))meters.cat(DOING.spin[0],learning.rung('spin'));
      cat.play('spin',{at:N.SPOT,done:ok(function(){coach.say(S.NONE);stroll()})});
    })});
  })});
}
function stroll(){go('roam');away=true;idle=0;cat.walkTo(APP.lerp(N.AWAY[0],N.AWAY[1],APP.rand()),626)}

/* what the cat is doing right now, as the behavior a consequence lands on */
function doing(){
  var s=cat.state(),a=s.act;
  if(a&&a.stage==='go')return 'walk';
  if(st==='flip'||st==='after')return 'flip';
  if(st==='spin')return 'spin';
  return DOING[s.pose]?s.pose:'sit';
}
function treat(){
  if(st==='eat')return;
  var on=doing(),ok=chain();
  go('eat');click(false);APP.bubbles.hush();
  cat.reset();
  cat.play('wait',{dur:CFG.TOOLBAR.LAND.treat,done:ok(function(){
    cat.play('eat',{done:ok(function(){if(learning.rung('flip')<CFG.LEARN.TOP)stroll();else cat.auto(false)})});
    ctx.after(CFG.METER.WAIT,function(){land(on)});
  })});
}
function land(on){
  var h;
  if(on==='flip'){
    h=learning.hit('flip',1);meters.set('station',h.to);
    ctx.after(N.LINE_WAIT,function(){coach.say(S.GOOD[h.to])});
    if(h.to===CFG.LEARN.TOP){
      ctx.after(CFG.METER.FILL,meters.full);
      ctx.after(CFG.METER.FILL+N.DONE_WAIT,APP.levels.finish);
    }else if(!meters.shown('cat'))APP.bubbles.react('treat');
    return;
  }
  if(on==='spin')caused=true;
  strengthen(on);
  h=learning.rung(on);
  ctx.after(N.LINE_WAIT,function(){coach.say(on==='spin'?S.SPIN[h]:S.OTHER.replace('{doing}',DOING[on][1]))});
  if(on!=='spin')cat.habit(on);
}
/* a consequence on anything but the level's behavior: its meter opens over the cat where it stood, then moves */
function strengthen(id){
  var h=learning.hit(id,1);
  if(!meters.shown('cat')||meters.label('cat')!==DOING[id][0])meters.cat(DOING[id][0],h.from);
  ctx.after(.35,function(){meters.set('cat',h.to)});
}

/* ---- What if? ---- */
/* each part fills the time between two treats exactly: [action, seconds, turns] */
var PARTS=[
  [['sit',.7],['lick',1.3],['spin',1.4,1]],
  [['eat',1],['sit',1],['spin',1.4,1]],
  [['eat',.6],['spin',2.8,2]],
  [['eat',.6],['spin',2.8,3]],
  [['eat',.6],['spin',2.8,3]]
];
var LINES={0:'The feeder drops a treat every few seconds, no matter what {cat} does.',1:'{cat} happened to be spinning when the treat landed.',3:'Spinning doesn’t bring the treats. The timer does. But {cat} spins more and more.'};
function part(){
  var p=PARTS[stepNo],i=0,ok=chain();
  cat.restart(F.AT,F.Y);
  (function run(){
    var a=p[i++];if(!a)return;
    cat.play(a[0],{dur:a[1],turns:a[2],turn:a[2]?a[1]/a[2]:undefined,done:ok(run)});
  })();
}
function whatIf(done){
  onDone=done;seq++;click(false);
  meters.reset();learning.reset();
  cat.auto(false);cat.reset();cat.restart(F.AT,F.Y);cat.auto(false);
  coach.goal('What if treats came no matter what {cat} did?');coach.say(LINES[0]);
  props.feeder.show(F.AT+F.MOUTH);
  st='what';clock=-F.LEAD;ring=0;stepNo=0;feeding=true;
}
function whatIfTick(dt){
  var t0=clock,k,p;
  clock+=dt;
  if(t0<0&&clock>=0)part();
  if(clock<0)return;
  k=Math.floor(clock/F.GAP);p=clock/F.GAP-k;
  props.feeder.time(p);
  if(p>=1-CFG.TOOLBAR.LAND.treat/F.GAP&&ring===k&&k<PARTS.length-1){ring=k+1;props.feeder.open();tools.dropTreat(F.AT+F.MOUTH,F.NOZZLE,F.Y-6)}
  if(k>stepNo){
    stepNo=k;
    if(k>=PARTS.length){end();return}
    part();
    ctx.after(CFG.METER.WAIT,function(){strengthen('spin')});
    if(LINES[k])ctx.after(CFG.METER.WAIT+N.LINE_WAIT,function(){coach.say(LINES[k])});
  }
}
function end(){
  feeding=false;props.feeder.hide();cat.reset();
  var f=onDone;onDone=null;f();
}

APP.levels.add({
  n:1,x:0,tools:['treat'],
  goal:'Goal: train {cat} to flip the wall switch.',
  start:function(c){
    ctx=c;st='roam';seq=0;armed=true;away=false;idle=0;caused=false;preSaid=false;feeding=false;
    cat.restart(N.START.x,N.START.y);
    meters.station('Flipping',N.STATION,0);coach.say(S.START);
  },
  stop:function(){seq++;feeding=false;click(false);props.feeder.hide();cat.habit(null)},
  tick:function(dt){
    var s=cat.state(),r=learning.rung('flip');
    if(feeding){whatIfTick(dt);return}
    if(st!=='roam'||r>=CFG.LEARN.TOP)return;
    if(away){if(s.pose!=='walk'||s.eng||s.x>=N.AWAY[0]-5){away=false;armed=true}else return}
    if(s.x>N.STATION+75)armed=true;
    if(!armed||s.lock)return;
    if(s.eng&&s.x<=N.REACH[r]){attempt();return}
    if(r>=N.ALONE&&!s.eng){idle+=dt;if(idle>=N.ALONE_WAIT)attempt()}
  },
  tool:function(name){if(name==='treat')treat()},
  calm:function(){return st==='roam'&&!meters.shown('cat')},
  whatIf:whatIf,
  cards:function(){return[
    {title:'{cat} learned to flip the switch',text:[
      'You gave a treat right after each flip, so {cat} flips the switch more often now.',
      'That’s **positive reinforcement**: adding something pleasant after a behavior, which makes the behavior more likely. Positive means something was added.',
      'Thorndike’s **law of effect** is the bigger idea: behaviors followed by pleasant consequences become more likely.']},
    {title:'What if…',text:['What if a feeder dropped a treat every few seconds, no matter what {cat} did? Make a prediction, then watch.'],
     ask:[
      {t:'{cat} wouldn’t learn anything, because no treat was earned.',why:'That’s a fair guess, since nothing was earned. But a treat strengthens whatever came just before it, even by chance.'},
      {t:'{cat} would repeat whatever came just before a treat.',ok:true,why:'A treat strengthens whatever came just before it, even by chance.'},
      {t:'{cat} would flip the switch more, because there are more treats.',why:'More treats sounds like more training. But these treats didn’t follow a flip. They followed a spin, so the spin got stronger.'}]},
    {title:'Why did {cat} keep spinning?',text:[
      '{cat} was spinning when the first treat landed, so the spinning grew. The next treats landed on even more spinning.',
      'That’s **superstitious behavior**: repeating something because reinforcement happened to follow it, even though it didn’t cause the reinforcement.'
      ].concat(caused?['You’ve seen it before. In this level, a late treat landed on the spin, and {cat} started spinning before every flip.']:[])}
  ]}
});
cat.onAction(function(name,stage){if(name==='pressButton')click(stage==='start'&&(st==='flip'))});
})();
