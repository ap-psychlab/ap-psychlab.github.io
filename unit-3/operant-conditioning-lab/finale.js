/* Operant Conditioning Lab: the finale. The player sorts what they did into the four kinds of
 * consequence (the panel #ovSort), picks the right thing for one more slip by the cat, and then the
 * machine runs from the switch to the lock, each animal doing its part when its turn comes.
 * Once the finale has been finished it goes straight to the run.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,CFG=APP.config,crew=APP.crew,stage=APP.stage,hand=APP.hand,coach=APP.coach,machine=APP.machine,levels=APP.levels,bus=APP.bus,UI=window.APPSYCH_UI;
var CELLS=[   /* row: added or taken away; column: the behavior went up or down */
  {id:'pr',add:true,up:true,name:'Positive reinforcement'},{id:'pp',add:true,up:false,name:'Positive punishment'},
  {id:'nr',add:false,up:true,name:'Negative reinforcement'},{id:'np',add:false,up:false,name:'Negative punishment'}
];
var ITEMS=[
  {id:'pr',tag:'Pigeon: seed',text:'You tossed the pigeon some seed right after it pecked the switch. It pecked more.',add:'Seed was added.',up:'Pecking went up.'},
  {id:'np',tag:'Dog: ball taken',text:'You took the dog’s ball away right after it chewed the wire. It chewed less.',add:'The ball was taken away.',up:'Chewing went down.'},
  {id:'pp',tag:'Cat: water spray',text:'You sprayed the cat right after it bit the plant. It bit the plant less.',add:'Water was added.',up:'Biting went down.'},
  {id:'nr',tag:'Robot: alarm off',text:'You stopped the robot’s alarm right after each step with the block. It did each step more.',add:'The alarm was taken away.',up:'Each step went up.'},
  {id:'pr',tag:'Cat: treats',text:'You gave the cat a treat right after it pawed the crank. It pawed the crank more.',add:'A treat was added.',up:'Pawing went up.'}
];
var S={
  GOAL:'Finale: sort what you did, then run the machine.',
  READY:'Goal: run the machine and open the door.',
  SLIP:'Finale: deal with one last slip.',
  HINT:'Click or tap a thing to pick it up, then click or tap to use it. With a keyboard, press 1, 2 or 3, and the same key again to use it.',
  START:'All four know their part.',
  FAIL:'The machine stopped short. Start it again.'
};
var ctx,st,cells={},n=0,running=false,slipping=false;
/* the run is shown close up when an animal does its part, and whole in between */
function cam(n){APP.view.glide(n,.8)}
function part(n){return levels.part(n)}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
/* ---- the sorting ---- */
function build(){
  var g=$('#soGrid');g.textContent='';cells={};
  g.appendChild(el('span','sh',''));g.appendChild(el('span','sh','The behavior went up'));g.appendChild(el('span','sh','The behavior went down'));
  CELLS.forEach(function(c,i){
    if(i%2===0)g.appendChild(el('span','sh rowh',c.add?'You added something':'You took something away'));
    var b=el('button','socell state-layer');b.type='button';b.appendChild(el('span','',c.name));g.appendChild(b);cells[c.id]={b:b,c:c};
    b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')!=='true')answer(c)});
  });
}
function show(){
  var it=ITEMS[n],k;
  $('#soStep').textContent='Finale · '+(n+1)+' of '+ITEMS.length;$('#soItem').textContent=it.text;
  $('#soFb').hidden=true;$('#soNext').hidden=true;
  for(k in cells){cells[k].b.setAttribute('aria-disabled','false');cells[k].b.classList.remove('hit')}
}
function answer(c){
  var it=ITEMS[n],right=CELLS.filter(function(x){return x.id===it.id})[0],fb=$('#soFb'),v=el('p','qv'),ok=c.id===it.id,k;
  fb.textContent='';fb.hidden=false;fb.classList.toggle('bad',!ok);
  v.appendChild(UI.glyph(ok?'check':'cross'));v.appendChild(document.createTextNode(ok?' '+right.name:' Not quite'));fb.appendChild(v);
  if(ok){
    fb.appendChild(el('p','qw',it.add+' '+it.up));
    for(k in cells)cells[k].b.setAttribute('aria-disabled','true');
    cells[c.id].b.classList.add('hit');cells[c.id].b.appendChild(el('span','got',it.tag));
    $('#soNext').textContent=n===ITEMS.length-1?'Continue':'Next';$('#soNext').hidden=false;$('#soNext').focus();
  }else{
    fb.appendChild(el('p','qw',(c.add!==right.add?it.add+' ':'')+(c.up!==right.up?it.up+' ':'')+'Try another box.'));
    cells[c.id].b.setAttribute('aria-disabled','true');
  }
}
$('#soNext').addEventListener('click',function(){
  if(n<ITEMS.length-1){n++;show();return}
  APP.flow.close(true);slip();
});
/* ---- one more slip ---- */
function slip(){
  slipping=true;cam(3);coach.goal(S.SLIP);$('#howLine').textContent=S.HINT;
  hand.items(part(3).slip(ctx,ready));APP.flow.refresh();
}
/* ---- the run ---- */
function ready(){
  running=slipping=false;hand.items([]);APP.meters.reset();coach.goal(S.READY);coach.say(S.START);$('#howLine').textContent='';
  APP.view.glide(0,.9,function(){if(levels.current()===5&&!running)$('#runBtn').hidden=false});
  machine.live(true);stage.release();machine.reset();
  stage.homeAll({pigeon:1,cat:1,dog:1,robot:1});[2,3,4].forEach(function(k){part(k).rest(ctx)});
}
function celebrate(){
  var MOVES={pigeon:'flap',cat:'roll',dog:'wag',robot:'dance'};
  crew.each(function(a){a.stop();a.alarm=false;a.mood='happy';if(a.id==='cat')a.posture='lie';
    (function again(k){a.go(MOVES[a.id],{done:function(){if(k<2&&levels.current()===5)ctx.after(.3,function(){again(k+1)})}})})(0)});
}
machine.onPhase(function(p){
  if(!running)return;
  if(p==='launch'){ctx.after(.5,function(){cam(2);part(2).resist()});ctx.after(5.2,function(){cam(0)})}
  else if(p==='bucket'){cam(3);part(3).turn(function(){return st.fan});ctx.after(3.8,function(){cam(0)})}
  else if(p==='pop')st.fan=false;
  else if(p==='land')part(4).fetch();
  else if(p==='funnel')ctx.after(1.6,function(){if(running)cam(4)});
});
machine.onRunEnd(function(r){
  if(!running)return;
  running=false;st.fan=false;stage.hold('buttonPressed',false);
  if(r.outcome==='success'){levels.finish();ctx.after(1.7,function(){cam(0);celebrate()});ctx.after(2.3,APP.flow.win)}
  else ctx.after(1.5,function(){crew.each(function(a){a.stop()});ready();coach.say(S.FAIL)});
});
$('#runBtn').addEventListener('click',function(){
  if(running||levels.current()!==5||APP.flow.locked())return;
  running=true;st.fan=true;this.hidden=true;coach.say('');cam(1);
  var p=crew.get('pigeon');
  p.walk(73,{face:-1,done:function(){p.go('peck',{hit:function(i){if(i===0){stage.hold('buttonPressed',true);stage.click(true)}},done:function(){stage.hold('buttonPressed',false);stage.click(false)}})}});
});
function each(name,x,y){[2,3,4].forEach(function(k){part(k)[name](x,y)})}
var level={
  n:5,finale:true,goal:S.GOAL,
  start:function(c){
    ctx=c;st={fan:false};running=slipping=false;each('rest',c);
    if(levels.isDone(5)){ready();return}
    n=0;build();show();ctx.after(1.3,function(){APP.flow.open('ovSort')});
  },
  stop:function(){running=slipping=false;each('stop');machine.live(false)},
  busy:function(){return running||slipping},
  tick:function(dt){each('tick',dt)},
  draw:function(c,front){each('draw',c,front)},
  use:function(id,o){return slipping?part(3).use(id,o):false},
  target:function(){return slipping?part(3).target():null}
};
APP.levels.add(level);
})();
