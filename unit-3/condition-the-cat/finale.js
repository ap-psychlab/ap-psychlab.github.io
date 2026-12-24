/* Condition the Cat: the finale. First the player sorts what they did into the four kinds of
 * consequence (the panel #ovSort); then the machine runs from the switch to the lock, each animal
 * doing its part when its turn comes.
 * The sorting is skipped once the finale has been finished.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,CFG=APP.config,crew=APP.crew,stage=APP.stage,tools=APP.tools,coach=APP.coach,machine=APP.machine,levels=APP.levels,bus=APP.bus,UI=window.APPSYCH_UI;
var CELLS=[   /* row: added or taken away; column: the behavior went up or down */
  {id:'pr',add:true,up:true,name:'Positive reinforcement'},{id:'pp',add:true,up:false,name:'Positive punishment'},
  {id:'nr',add:false,up:true,name:'Negative reinforcement'},{id:'np',add:false,up:false,name:'Negative punishment'}
];
var ITEMS=[
  {id:'pr',tag:'Pigeon: food',text:'You gave the pigeon food right after it pecked the switch. It pecked more.',add:'Food was added.',up:'Pecking went up.'},
  {id:'np',tag:'Cat: toy taken',text:'You took the cat’s toy away right after it scratched the pad. It scratched less.',add:'The toy was taken away.',up:'Scratching went down.'},
  {id:'nr',tag:'Robot: alarm off',text:'You switched off the robot’s alarm right after it pressed the see-saw. It pressed more.',add:'The alarm was taken away.',up:'Pressing went up.'},
  {id:'pp',tag:'Cat: water spray',text:'In the cat’s “What if?”, water was sprayed right after each scratch. The cat scratched less.',add:'Water was added.',up:'Scratching went down.'},
  {id:'pr',tag:'Dog: treats',text:'You gave the dog a treat for each step closer to turning the crank. It did each step more.',add:'A treat was added.',up:'Each step went up.'}
];
var S={
  GOAL:'Finale: sort what you did, then run the machine.',
  READY:'Goal: run the machine and open the door.',
  START:'All four know their part. Press Start.',
  FAIL:'The machine stopped short. Press Start to run it again.'
};
var ctx,st,cells={},n=0,running=false;
/* the run is shown close up when an animal does its part (a level's view), and whole in between */
function cam(n){
  var sc=$('#scene');if(n)APP.view.level(n);else APP.view.full();
  if(!APP.RM&&sc.animate)sc.animate([{opacity:.3},{opacity:1}],{duration:260,easing:'ease-out'});
}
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
    $('#soNext').textContent=n===ITEMS.length-1?'Run the machine':'Next';$('#soNext').hidden=false;$('#soNext').focus();
  }else{
    fb.appendChild(el('p','qw',(c.add!==right.add?it.add+' ':'')+(c.up!==right.up?it.up+' ':'')+'Try another box.'));
    cells[c.id].b.setAttribute('aria-disabled','true');
  }
}
$('#soNext').addEventListener('click',function(){
  if(n<ITEMS.length-1){n++;show();return}
  APP.flow.close(true);ready();
});
/* ---- the run ---- */
function ready(){
  running=false;coach.goal(S.READY);coach.say(S.START);tools.show([{id:'run',label:'Start'}]);APP.flow.refresh();
  machine.live(true);machine.reset();stage.release();
  var c=crew.get('cat');c.posture='sit';
}
function celebrate(){
  var MOVES={pigeon:'flap',cat:'roll',dog:'wag',robot:'dance'};
  crew.each(function(a){a.alarm=false;a.mood='happy';if(a.id==='cat')a.posture='lie';
    (function again(k){a.go(MOVES[a.id],{done:function(){if(k<2&&levels.current()===5)ctx.after(.3,function(){again(k+1)})}})})(0)});
}
machine.onPhase(function(p){
  if(!running)return;
  var cat=crew.get('cat'),dog=crew.get('dog'),L3=levels.part(3),L4=levels.part(4);
  if(p==='launch'){ctx.after(.5,function(){cam(2);cat.posture='lie'});ctx.after(1.3,function(){stage.hold('onPad',true)});ctx.after(2.9,function(){cam(0)})}
  else if(p==='bucket'){cam(3);L3.turn(function(){return st.fan});ctx.after(3.4,function(){cam(0)})}
  else if(p==='pop'){st.fan=false}
  else if(p==='funnel'){L4.press(null,function(){return st.fuse});ctx.after(CFG.FUSE_SECONDS-2.8,function(){if(running)cam(4)})}
});
bus.on('actionEnd',function(name){if(running&&name==='pressSeesaw')st.fuse=false});
machine.onRunEnd(function(r){
  if(!running)return;
  running=false;st.fan=st.fuse=false;stage.hold('buttonPressed',false);
  if(r.outcome==='success'){levels.finish();ctx.after(1.7,function(){cam(0);celebrate()});ctx.after(2.3,APP.flow.win)}
  else ctx.after(1.5,function(){cam(0);crew.each(function(a){a.stop()});coach.say(S.FAIL);ready()});
});
var level={
  n:5,finale:true,goal:S.GOAL,tools:[],
  start:function(c){
    ctx=c;st={fan:false,fuse:false};running=false;
    levels.part(3).rest();levels.part(4).rest();
    if(levels.isDone(5)){ready();return}
    n=0;build();show();ctx.after(.9,function(){APP.flow.open('ovSort')});
  },
  stop:function(){running=false;machine.live(false);APP.view.full()},
  busy:function(){return running},
  tool:function(){
    if(running)return;
    running=true;st.fan=true;st.fuse=true;tools.show([]);coach.say('');cam(1);
    var p=crew.get('pigeon');
    p.walk(70,{face:-1,done:function(){p.go('peck',{hit:function(i){if(i===0){stage.hold('buttonPressed',true);stage.click(true)}},done:function(){stage.hold('buttonPressed',false);stage.click(false)}})}});
  }
};
APP.levels.add(level);
})();
