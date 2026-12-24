/* Operant Conditioning Lab: the player's hand (APP.hand): a lab glove that follows the pointer over the
 * scene, and the things it can pick up.
 *   hand.items(list)   what the level offers. Each: { id, label, kind, x, y, w, h, at, bare }
 *     kind   'tool'    stays in the hand; each click uses it (a spray bottle)
 *            'dose'    one use, then the hand is empty (a treat, a pinch of seed)
 *            'grab'    lies in the scene, at at(); it is carried off and let go (a ball)
 *            'cord'    hangs in the scene, at at(); a pull uses it
 *            'spot'    can't be picked up (a basket)
 *     bare   its button shows no words
 *     x, y   the middle of its foot on the bench; w, h its size; at() gives a free one's middle
 *   hand.on(on)        whether the player can use it
 *   hand.held()        the id of the thing in the hand, or null
 *   hand.drop()        puts it back
 *   hand.pos()         { x, y } in scene units
 *   hand.key(n)        the keyboard: picks up the nth thing, or uses it if it is in the hand
 *   hand.script(steps) the hand moves by itself. Each step: { x, y (or at()), sec, take, use, wait }
 *   hand.pull()        how far the cord is pulled down now
 *   hand.toss(o, lo, hi, floor)   { vx, vy } for a thing let go at o, bent only as much as it takes to
 *                      land between lo and hi (gravity 640 units a second squared)
 *   hand.draw(ctx), hand.bench(ctx), hand.update(dt), hand.fish(ctx, x, y, turn, scale), hand.ball(ctx, x, y, turn, scale)
 * The level running gets, if it has them:
 *   took(id)           the thing was picked up
 *   use(id, o)         it was used. o: { x, y, vx, vy, dir }: where, how fast the hand was moving
 *                      (units a second), and which way it faces. Returning false keeps it in the hand.
 *   target()           { x, y } of what a tool faces
 * With a mouse: click a thing to pick it up, click to use it, click its place on the bench to put it
 * back; or drag it out and let go. With a finger it is the same, and the hand sits above the finger.
 * The things are also buttons, for the keyboard.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,view=APP.view,clamp=APP.clamp,lerp=APP.lerp,art=APP.rig.art;
var scene=$('#scene'),list=[],on=false,held=null,inside=false,touch=false,auto=false,
    p={x:0,y:0},raw={x:0,y:0},trail=[],tilt=0,grip=0,press=0,face=-1,drag=null,over=null,fade=0,plan=null,cordY=0,rise=0;
var LIFT=24, PULL=11, REACH=46;   /* scene units: how far the hand sits above a finger; how far a cord goes to count; how far beside its target a tool is held by the keyboard */
function L(){return APP.levels&&APP.levels.level()}
function get(id){return list.filter(function(i){return i.id===id})[0]}
function mid(i){var q=i.at?i.at():{x:i.x,y:i.y-i.h/2};return q}
function hit(q){
  var pad=touch?9:4,r=null;
  list.forEach(function(i){
    if(i.kind==='spot')return;var m=mid(i);if(!m)return;
    if(Math.abs(q.x-m.x)<i.w/2+pad&&q.y>m.y-i.h/2-pad&&q.y<m.y+i.h/2+(i.at?pad:14))r=i;
  });
  return r;
}
function speed(){
  var n=performance.now(),a=trail.filter(function(q){return n-q.t<110}),f,l;
  if(a.length<2)return[0,0];f=a[0];l=a[a.length-1];if(l.t-f.t<8)return[0,0];
  return[clamp((l.x-f.x)/(l.t-f.t)*1000,-330,330),clamp((l.y-f.y)/(l.t-f.t)*1000,-330,330)];
}
function move(e){
  if(plan||!e)return;
  raw=view.at(e);touch=e.pointerType!=='mouse';auto=false;
  p={x:raw.x,y:raw.y-(touch&&held&&held!=='cord'?LIFT:0)};
  trail.push({x:p.x,y:p.y,t:performance.now()});if(trail.length>12)trail.shift();
  over=hit(raw);
  if(drag&&drag.cord)tug(raw.y-drag.y);
}
function paint(){list.forEach(function(i){if(i.b&&i.kind!=='spot')i.b.setAttribute('aria-pressed',held===i.id?'true':'false')})}
function use(vx,vy){
  var i=get(held),l=L();if(!i||!l||!l.use)return;
  press=1;
  var r=l.use(i.id,{x:p.x,y:p.y,vx:vx||0,vy:vy||0,dir:face});
  if(r!==false&&i.kind!=='tool'&&i.kind!=='cord')held=null;
  paint();
}
function toss(o,lo,hi,floor){
  var G=640,h=Math.max(2,floor-o.y),vy=o.vy,t=(-vy+Math.sqrt(vy*vy+2*G*h))/G,d=clamp(o.x+o.vx*t,lo,hi)-o.x;
  if(Math.abs(d)>300*t){t=Math.abs(d)/300;vy=(h-G*t*t/2)/t}
  return{vx:d/t,vy:vy};
}
function take(i){held=i.id;press=.6;var l=L();if(l&&l.took)l.took(i.id);paint()}
function tug(d){
  cordY=clamp(d,0,PULL+7);
  if(d>=PULL&&drag&&!drag.done){drag.done=true;use()}
}
scene.addEventListener('pointerenter',function(e){inside=true;move(e)});
scene.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){inside=false;over=null}});
scene.addEventListener('pointermove',move);
scene.addEventListener('pointerdown',function(e){
  if(!on||plan||e.button>0||(e.target.closest&&e.target.closest('button')))return;
  e.preventDefault();inside=true;trail=[];move(e);
  try{scene.setPointerCapture(e.pointerId)}catch(x){}
  var i=hit(raw),v;
  if(i&&!(held&&get(held)&&get(held).kind==='grab')){
    if(held===i.id){held=null;press=.6;paint();return}
    if(i.kind==='cord'){held='cord';drag={cord:true,id:i.id,x:raw.x,y:raw.y};paint();return}
    take(i);if(held)drag={id:i.id,x:raw.x,y:raw.y};move(e);return;
  }
  if(!held){press=1;return}
  if(touch&&get(held).kind!=='tool'){drag={id:held,x:-999,y:0};return}   /* a finger lets go when it lifts */
  v=touch?[0,0]:speed();use(v[0],v[1]);
});
function up(e){
  if(!drag)return;var d=drag,v;move(e);drag=null;
  if(d.cord){if(!d.done)tugged();else held=null;paint();return}
  if(held!==d.id||Math.hypot(raw.x-d.x,raw.y-d.y)<20)return;
  if(d.x>-900&&hit(raw)&&hit(raw).id===d.id){held=null;paint();return}
  if(get(held).kind!=='tool'||touch){v=speed();use(v[0],v[1])}
}
scene.addEventListener('pointerup',up);
scene.addEventListener('pointercancel',function(){if(drag&&drag.cord)held=null;drag=null;paint()});
/* a click on the cord, or the keyboard, pulls it all the way by itself */
var self=0;
function tugged(){self=.32;held='cord'}
function items(a){
  list=(a||[]).slice();held=null;drag=null;self=0;cordY=0;auto=false;
  document.querySelectorAll('#scene .thing').forEach(function(b){b.remove()});
  list.forEach(function(i){
    var b;
    if(i.kind==='spot'){b=document.createElement('span');b.className='thing';b.textContent=i.label;scene.appendChild(b);i.b=b;return}
    b=document.createElement('button');b.type='button';b.className='thing'+(i.at?' free':'');b.setAttribute('aria-pressed','false');
    if(i.bare)b.setAttribute('aria-label',i.label);else b.textContent=i.label;
    b.addEventListener('click',function(){if(on&&!plan)work(i)});
    scene.appendChild(b);i.b=b;
  });
  rise=0;place();
}
function work(i){
  auto=true;
  if(i.kind==='cord'){var m=mid(i);if(!m||self>0)return;p={x:m.x,y:m.y};tugged();return}
  if(i.kind==='grab'){if(held===i.id||plan)return;var l=L();if(l.carry)l.carry();return}
  if(held!==i.id){take(i);return}
  use(0,0);
}
function place(){
  var k=view.k();
  list.forEach(function(i){
    if(!i.b)return;var m=mid(i),w=Math.max(44,i.w*k+12),h=Math.max(44,i.at?i.h*k+(i.bare?0:20):(i.h+20)*k),q;
    i.b.hidden=!m;if(!m)return;
    q=i.at?view.px(m.x,m.y-i.h/2):view.px(i.x,i.y-i.h-4);
    i.b.style.width=w.toFixed(1)+'px';i.b.style.height=h.toFixed(1)+'px';
    i.b.style.transform='translate('+(q.x-w/2).toFixed(1)+'px,'+(q.y-(i.at&&i.bare?(h-i.h*k)/2:0)).toFixed(1)+'px)';
  });
}
function follow(dt){   /* the steps of a script */
  var s=plan[0],f,q;
  if(!s){plan=null;return}
  if(!s.t){s.t=0;s.x0=p.x;s.y0=p.y}
  s.t+=dt;q=s.at?s.at():(s.x===undefined?null:s);f=s.sec?clamp(s.t/s.sec,0,1):1;f=f*f*(3-2*f);
  if(q){p={x:lerp(s.x0,q.x,f),y:lerp(s.y0,q.y,f)}}
  if(s.t>=(s.sec||0)+(s.wait||0)){
    plan.shift();
    if(s.take)take(get(s.take));
    if(s.use)use(0,0);
    if(!plan.length)plan=null;
    if(s.done)s.done();
  }
}
function update(dt){
  var l=L(),tg=l&&l.target&&l.target(),b=view.box(),v,i=get(held),q;
  if(plan)follow(dt);
  else if(auto&&i&&i.kind!=='cord'&&tg){
    face=tg.x>b.x+b.w/2?1:-1;q={x:tg.x-face*(i.kind==='tool'?REACH:30),y:tg.y-12};
    p.x+=(q.x-p.x)*Math.min(1,dt*14);p.y+=(q.y-p.y)*Math.min(1,dt*14);
  }
  if(i&&i.kind==='tool'&&tg){if(p.x<tg.x-14)face=1;else if(p.x>tg.x+14)face=-1}
  if(self>0){self-=dt;cordY=(PULL+3)*clamp((.32-self)/.14,0,1);if(self<=0){use();held=null;paint()}}
  else if(!(drag&&drag.cord))cordY+=(0-cordY)*Math.min(1,dt*9);
  v=plan?[0,0]:speed();tilt+=(clamp(v[0]*.0011,-.3,.3)-tilt)*Math.min(1,dt*12);
  press=Math.max(0,press-dt*4.5);
  grip+=((held?1:over||press>.3?.55:0)-grip)*Math.min(1,dt*18);
  fade+=(((on&&(inside||held||auto))||plan?1:0)-fade)*Math.min(1,dt*12);
  rise+=((list.length?1:0)-rise)*Math.min(1,dt*7);
  scene.classList.toggle('hand',on||!!plan);
  if(list.length)place();
}

/* ================= drawing =================
 * A set of rounded strokes, ellipses and polygons gets one ink outline, then its colors. A soft one
 * has a thin outline of its own inside the set; join: [x, y] opens that outline at its foot, so it
 * runs into the shape behind it. */
function shape(c,S,ink){
  var INK=art('ink');c.lineCap='round';c.lineJoin='round';
  function one(s,e,col){
    c.beginPath();
    if(s[0]==='e'){c.ellipse(s[1],s[2],s[3]+e,s[4]+e,s[5]||0,0,7);c.fillStyle=col;c.fill()}
    else if(s[0]==='l'){c.lineWidth=s[1]+e*2;c.strokeStyle=col;s[2].forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])});c.stroke()}
    else{s[2].forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])});c.closePath();c.fillStyle=col;c.fill();c.lineWidth=(s[1]||.6)+e*2;c.strokeStyle=col;c.stroke()}
  }
  S.forEach(function(s){one(s,ink,INK)});
  S.forEach(function(s){
    if(s.soft)one(s,ink*.5,INK);
    one(s,0,s.col);
    if(s.join){c.beginPath();c.lineWidth=s[1];c.strokeStyle=s.col;c.moveTo(s[2][0][0],s[2][0][1]);c.lineTo(s.join[0],s.join[1]);c.stroke()}
  });
}
function part(kind,args,col,soft,join){var s=[kind].concat(args);s.col=col;s.soft=soft;s.join=join;return s}
function mixP(a,b,g){return a.map(function(q,i){return[lerp(q[0],b[i][0],g),lerp(q[1],b[i][1],g)]})}
function glove(c,g){   /* the hand from the front, fingers up; g: 0 open, 1 a pinch at 0, 0 */
  var G=art('glove'),D=art('glove-dk'),C=art('white');
  shape(c,[
    part('l',[15,[[9,31],[13,45]]],C),part('l',[14,[[8,29],[8.6,31]]],D),
    part('e',[6,23,10,10.5,0],G),
    part('l',[5.8,mixP([[14,21],[17,14],[20,8]],[[14,21],[16,15],[12,18]],g)],G,1,[9,27]),
    part('l',[6.4,mixP([[10,17],[12,9],[13.5,1]],[[10,17],[13,9],[8,14]],g)],G,1,[8,25]),
    part('l',[6.6,mixP([[4,16],[4.5,6],[5,-3]],[[4,16],[7,6],[3.5,11]],g)],G,1,[5,25]),
    part('l',[6.4,mixP([[-1,18],[-2.5,9],[-3.5,0]],[[-1,18],[0,9],[-1.5,2.5]],g)],G,1,[2,25]),
    part('l',[6.6,mixP([[0,27],[-8,22],[-13,14]],[[1,27],[-8,18],[-4.5,6]],g)],G,1,[6,27])
  ],1.3);
}
function bottleArt(c,sq){   /* its nozzle at 0, 0, facing left */
  var R=art('red'),W=art('white'),K=art('water');
  shape(c,[
    part('p',[1,[[5,18],[27,18],[29,44],[3,44]]],W),
    part('p',[.4,[[4.7,27],[27.7,27],[28.6,43.6],[3.4,43.6]]],K),
    part('p',[1,[[11,7],[21,7],[23,18],[9,18]]],W,1),
    part('l',[2.6,[[8+sq*2.5,6],[7.5+sq*4,10],[5.5+sq*4,14]]],R,1),
    part('p',[1.2,[[0,-1.5],[5,-4.5],[22,-5.5],[26,1],[22,6.5],[8,6.5],[5,1.5],[0,1.5]]],R,1)
  ],1.3);
  c.strokeStyle=W;c.lineWidth=1.4;c.globalAlpha*=.8;c.beginPath();c.moveTo(7.5,30);c.lineTo(6.6,40);c.stroke();c.globalAlpha/=.8;
}
function bottleHand(c,sq){
  var G=art('glove'),D=art('glove-dk'),C=art('white');
  shape(c,[part('l',[15,[[36,25],[46,37]]],C),part('l',[14,[[33,21.5],[34,23]]],D),part('l',[6.4,[[28,10],[25,1],[17,-3.5]]],G),part('e',[27,15,8,9.5,-.5],G)],1.3);
  bottleArt(c,sq);
  shape(c,[
    part('e',[28.5,16,5.5,8.5,-.3],G),
    part('l',[5.8,[[27,22],[19,23],[12,22.5]]],G,1,[30,19]),part('l',[6,[[28,17],[20,18],[11.5,17]]],G,1,[31,17]),
    part('l',[6,[[28,11.5],[18+sq*2,11.5],[8.5+sq*4,11]]],G,1,[30,14])
  ],1.2);
}
function fish(c,x,y,rot,s){   /* a fish-shaped treat */
  c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s||1,s||1);
  shape(c,[part('p',[1,[[3.5,0],[8,-3.6],[8,3.6]]],art('treat')),part('e',[0,0,5.6,3.5],art('treat'))],1.1);
  c.fillStyle=art('ink');c.beginPath();c.arc(-3,-.7,.75,0,7);c.fill();c.restore();
}
function ball(c,x,y,rot,s){
  c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s||1,s||1);
  shape(c,[part('e',[0,0,6.6,6.6],art('ball'))],1.1);
  c.strokeStyle=art('white');c.lineWidth=1.3;c.beginPath();c.arc(-7.4,0,6,-.95,.95);c.stroke();c.beginPath();c.arc(7.4,0,6,Math.PI-.95,Math.PI+.95);c.stroke();c.restore();
}
function seeds(c,n){var G=art('grain'),i;for(i=0;i<n;i++)shape(c,[part('e',[((i*37)%13-6)*.62,-((i*23)%7)*.6-1,1.5,1.2,i],G)],.5)}
var BENCH={   /* on the bench, the middle of the foot at 0, 0 */
  spray:function(c){c.scale(.86,.86);c.translate(-16,-44);bottleArt(c,0)},
  treat:function(c){
    shape(c,[part('p',[1,[[-15,-30],[15,-30],[15,0],[-15,0]]],art('jar'))],1.3);
    [[-8,-5,.3],[1,-4,-.5],[9,-6,.9],[-4,-11,-.8],[6,-13,.2],[-9,-15,1.2],[1,-18,-.2],[9,-20,-1]].forEach(function(q){fish(c,q[0],q[1],q[2],.82)});
    c.fillStyle=art('jar');c.globalAlpha*=.35;c.fillRect(-15,-30,30,30);c.globalAlpha/=.35;
    c.strokeStyle=art('white');c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-11,-25);c.lineTo(-11,-8);c.stroke();
    shape(c,[part('l',[4.5,[[-15,-31],[15,-31]]],art('jar-rim'))],1.2);
  },
  seed:function(c){   /* a bowl of seed */
    var i,q;shape(c,[part('e',[0,-17,14.5,6.5],art('grain'))],1.2);
    for(i=0;i<15;i++){q=(i*53)%27-13;shape(c,[part('e',[q,-17-((i*31)%6)*(1-Math.abs(q)/15),1.7,1.4,i],art('grain'))],.5)}
    shape(c,[part('p',[1.5,[[-17,-16],[17,-16],[11,0],[-11,0]]],art('bowl'))],1.3);
    c.strokeStyle=art('white');c.globalAlpha*=.6;c.lineWidth=1.8;c.beginPath();c.moveTo(-11,-12);c.lineTo(-8,-4);c.stroke();c.globalAlpha/=.6;
  },
  basket:function(c){
    var i;shape(c,[part('p',[1.5,[[-21,-22],[21,-22],[16,0],[-16,0]]],art('basket'))],1.3);
    c.strokeStyle=art('basket-dk');c.lineWidth=1.3;c.beginPath();for(i=-2;i<3;i++){c.moveTo(i*8,-20);c.lineTo(i*6.2,-1)}c.moveTo(-19,-14);c.lineTo(19,-14);c.moveTo(-17.5,-7);c.lineTo(17.5,-7);c.stroke();
    shape(c,[part('l',[4,[[-21,-22],[21,-22]]],art('basket'))],1.2);
  }
};
function bench(c){
  if(!list.some(function(i){return !i.at}))return;
  var b=view.box(),y=b.y+b.h-24;
  c.save();c.translate(0,(1-rise)*70);
  c.fillStyle=art('bench-top');c.strokeStyle=art('ink');c.lineWidth=1.4;c.fillRect(b.x-2,y,b.w+4,9);c.strokeRect(b.x-2,y,b.w+4,9);
  c.fillStyle=art('bench');c.fillRect(b.x-2,y+9,b.w+4,90);c.beginPath();c.moveTo(b.x-2,y+9);c.lineTo(b.x+b.w+2,y+9);c.stroke();
  list.forEach(function(q){
    if(q.at||!BENCH[q.id])return;
    var hot=on&&(over===q&&held!==q.id||q.kind==='spot'&&held&&get(held).kind==='grab');
    c.fillStyle=art('ink');c.globalAlpha=.16;c.beginPath();c.ellipse(q.x,q.y+1,q.w*.55,3,0,0,7);c.fill();c.globalAlpha=1;
    if(held===q.id&&q.kind==='tool')return;
    c.save();c.translate(q.x,q.y-(hot?2.5:0));BENCH[q.id](c);c.restore();
  });
  c.restore();
}
function draw(c){
  if(fade<.02)return;
  c.save();c.globalAlpha=fade;c.translate(p.x,p.y);c.rotate(tilt);
  var s=.76*(1-press*.05),l=L(),q;c.scale(s,s);
  if(held==='spray'){
    c.scale(face>0?-1:1,1);
    q=l&&l.target&&l.target();if(q)c.rotate(APP.hand.aim(p,q,face));
    bottleHand(c,press);
  }else{
    if(held==='ball'){glove(c,1);ball(c,-1,-1,.4,1/.76)}
    else{
      if(held==='treat')fish(c,-4,-3,-.5,1.25);
      if(held==='cord')c.translate(2,-4);
      glove(c,held?1:grip);
      if(held==='seed'){c.save();c.translate(-2,3);seeds(c,8);c.restore()}
    }
  }
  c.restore();
}
APP.hand={toss:toss,items:items,on:function(v){on=!!v;if(!v&&!plan){held=null;over=null;drag=null;auto=false;self=0;paint()}list.forEach(function(i){if(i.b)i.b.disabled=!v})},
  held:function(){return held},drop:function(){held=null;paint()},pos:function(){return p},
  key:function(n){var a=list.filter(function(i){return i.kind!=='spot'});if(on&&!plan&&a[n-1]&&mid(a[n-1]))work(a[n-1])},
  script:function(s,from){if(from)p={x:from.x,y:from.y};plan=s;auto=false},busy:function(){return !!plan},
  /* the angle a tool held at p, facing dir, tips to point at q */
  aim:function(p,q,dir){return clamp(-Math.atan2(q.y-p.y,Math.max(20,(q.x-p.x)*dir)),-.55,.55)},
  pull:function(){return cordY},draw:draw,bench:bench,update:update,fish:fish,ball:ball};
})();
