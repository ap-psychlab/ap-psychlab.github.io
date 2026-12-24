/* Condition the Cat: the cat (APP.cat): its rig, poses, walking, the laser and what it's near.
 *   update(dt), play(action, opts), extend(seconds), end(reason, name), release(), onAction(fn)
 *   reset(), restart(x, y), walkOut(), out(), walkTo(x, y), wander(), setPose(pose, seconds), auto
 *   setVariant(id) (the look), bounds(x0, x1) (how far it may walk), habit(pose) (what it does
 *   most when idle, or null), laser(on, x, y)
 *   near(), nearTime(id), onNear(fn), state()
 *   play's opts: dur (seconds), at ({ x, y, dir }: do it there), turns and turn (the spin: how many,
 *   and seconds each), done(name, reason)
 * Poses are config.POSES; the laser is config.LASER; the spin's circle is config.SPIN.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,lerp=APP.lerp,clamp=APP.clamp,CFG=APP.config,world=APP.world,machine=APP.machine;
/* ================= cat (rig + animation) ================= */
var cat=(function(){
  var SP=CFG.SPIN,arrow=$('#spinArrow'),RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
      el=$('#cat'),pos=$('#catPos'),legs=el.querySelectorAll('.leg'),pupils=el.querySelectorAll('.pupil'),boxFront=$('#boxFront'),
      W=CFG.WORLD,P=CFG.POSES,A=CFG.ANCHORS,LC=CFG.LASER;
  var S={x:300,y:625,dir:1,pose:'sit',body:'sit',tx:300,ty:625,t:3,auto:true,phase:0,idle:0,lock:false,eng:false,act:null,move:null,
    fx:W.fx,habit:null,face:1,L:{on:false,x:450,y:625},lx:450,ly:625,rot:0,pp:'',nearT:{},near:[]};
  var nearCbs=[],actCbs=[],rnd=function(a,b){return lerp(a,b,APP.rand())};
  function fireAct(n,stage,why){actCbs.forEach(function(f){f(n,stage,why)})}
  function sc(y){return lerp(.5,.74,clamp((y-W.fy[0])/(W.fy[1]-W.fy[0]),0,1))}
  function setPose(p,d){var q=P[p]||{body:p};S.pose=p;S.body=q.body;S.t=d===undefined?Infinity:d;S.idle=0;
    el.dataset.pose=p;el.dataset.body=q.body;el.dataset.sleepy='';boxFront.style.display=p==='jumpBox'?'':'none'}
  function resetLegs(){legs.forEach(function(l){l.style.transform=''})}
  function walkTo(x,y,raw){S.tx=raw?x:clamp(x,S.fx[0],S.fx[1]);S.ty=raw?y:clamp(y,W.fy[0],W.fy[1]);S.dir=S.tx>=S.x?1:-1;setPose('walk')}
  /* idle wandering stays local and never ends (or crosses) inside a station radius the cat is not already in */
  function wander(){
    var cn=world.near(S.x,S.y),i,j,x,y,ok;
    for(i=0;i<8;i++){
      x=clamp(S.x+rnd(-90,90),S.fx[0],S.fx[1]);y=clamp(S.y+rnd(-24,24),W.fy[0],W.fy[1]);ok=true;
      for(j=1;j<=5;j++)if(!world.near(lerp(S.x,x,j/5),lerp(S.y,y,j/5)).every(function(k){return cn.indexOf(k)>=0}))ok=false;
      if(ok){walkTo(x,y);return}
    }
    setPose('sit',rnd(2,4));
  }
  function pickNext(){
    var r=APP.rand(),h=S.habit;
    if(h&&h!==S.pose&&!S.wandered){S.wandered=h==='walk';if(h==='walk')wander();else setPose(h,rnd(4,6));return}
    S.wandered=false;
    if(S.pose==='sit'){if(r<.3)setPose('lick',rnd(4,6));else if(r<.5)setPose('lay',rnd(8,12));else wander()}
    else if(S.pose==='lick'){if(r<.5)setPose('sit',rnd(2,4));else wander()}
    else setPose('sit',rnd(2,4));
  }
  function auto(v){S.auto=v;if(S.pose!=='walk'&&!S.lock)S.t=v?1:Infinity}
  function hop(x,y,dur,h,cb){if(Math.abs(x-S.x)>3)S.dir=x>S.x?1:-1;S.move={x0:S.x,y0:S.y,x1:x,y1:y,t:0,dur:dur,h:h,cb:cb};resetLegs();setPose('walk')}
  /* committed actions: play(name,{dur,done}) walks/hops to the spot, holds the pose, then returns to idle. end() finishes early. */
  function play(name,o){
    var d=P[name];o=o||{};if(!d||(!d.dur&&!o.dur)||S.lock)return false;
    var sp=o.at||d.spot;
    S.lock=true;S.act={name:name,stage:'go',dur:o.dur===undefined?(o.turns||1)*(o.turn||d.dur):o.dur,turn:o.turn||d.dur,sp:sp,done:o.done};
    if(!sp){begin();return true}
    var ty=sp.y==='plank'?machine.plankY(sp.x):sp.y;
    if(d.hop)hop(sp.x,ty,.35+Math.hypot(sp.x-S.x,ty-S.y)/500,40,begin);else walkTo(sp.x,ty,true);
    return true;
  }
  function begin(){
    var a=S.act;if(!a)return;var sp=a.sp;a.stage='on';
    if(sp){if(sp.dir)S.dir=sp.dir;S.x=sp.x;S.y=sp.y==='plank'?machine.plankY(sp.x):sp.y}
    resetLegs();setPose(a.name,a.dur);
    if(a.name==='spin'){a.x=S.x;a.y=S.y;a.t=0;S.face=S.dir;arrow.setAttribute('transform','translate('+S.x.toFixed(1)+' '+S.y.toFixed(1)+')');arrow.classList.add('on')}
    fireAct(a.name,'start');
  }
  function finish(reason){
    var a=S.act;if(!a)return;var wasOn=a.stage==='on';S.act=null;S.move=null;stopSpin(a);
    if(wasOn)fireAct(a.name,'end',reason);
    var after=function(){S.lock=false;setPose('sit',S.eng?Infinity:rnd(1.5,3));if(a.done)a.done(a.name,reason)};
    if(P[a.name].hop&&S.y<W.fy[0]-10)hop(S.x,W.fy[0]+4,.4,30,after);else after();
  }
  function stopSpin(a){if(a&&a.name==='spin'&&a.stage==='on'){arrow.classList.remove('on');resetLegs();S.dir=1}}
  /* one frame of the spin: around an ellipse on the floor, front half going right, back half going left */
  function spinStep(a,dt){
    a.t+=dt;var ph=a.t/a.turn*Math.PI*2,sn=Math.sin(ph),to=sn>=0?1:-1,w;
    if(RM)return;
    S.x=a.x+SP.RX*(1-Math.cos(ph));S.y=a.y+(sn>=0?SP.FRONT:SP.BACK)*sn;
    S.dir=to;S.face+=clamp(to-S.face,-dt*2/(.16*a.turn),dt*2/(.16*a.turn));
    S.phase+=dt*16;w=Math.sin(S.phase)*30;
    legs[0].style.transform=legs[3].style.transform='rotate('+w+'deg)';legs[1].style.transform=legs[2].style.transform='rotate('+(-w)+'deg)';
  }
  function reset(){var a=S.act;stopSpin(a);S.move=null;S.act=null;S.lock=false;if(S.y<W.fy[0]-10)S.y=W.fy[0]+4;S.rot=0;setPose('sit',S.auto?2:Infinity);
    if(a){if(a.stage==='on')fireAct(a.name,'end','reset');if(a.done)a.done(a.name,'reset')}}
  function setLaser(on,x,y){
    if(on&&!S.L.on){S.lx=S.x;S.ly=S.y}
    if(!on&&S.eng){S.eng=false;if(!S.lock&&S.pose!=='walk')S.t=rnd(1,2)}
    S.L.on=on;if(x!==undefined){S.L.x=x;S.L.y=y}
  }
  function updNear(dt){
    var cur=world.near(S.x,S.y),k,was,is;
    for(k in A){was=S.nearT[k]>0;is=cur.indexOf(k)>=0;S.nearT[k]=is?(S.nearT[k]||0)+dt:0;
      if(is!==was)nearCbs.forEach(function(f){f(k,is)})}
    S.near=cur;
  }
  function follow(){   /* laser: the cat chases the dot's floor projection */
    var rg=LC.NOTICE,onFloor=S.L.y>=LC.FLOOR_TOP-LC.FORGIVE,
        dd=onFloor?Math.hypot(S.L.x-S.x,clamp(S.L.y,W.fy[0],W.fy[1])-S.y):1e9;
    if(!S.eng&&onFloor&&dd<=rg){S.eng=true;S.lx=S.x;S.ly=S.y}
    else if(S.eng&&(!onFloor||dd>rg*LC.LOSE)){S.eng=false;if(!S.lock&&S.pose!=='walk')S.t=rnd(1,2)}
    if(!S.eng)return;
    S.lx=S.L.x;S.ly=S.L.y;
    if(S.lock)return;
    var tx=clamp(S.lx,S.fx[0],S.fx[1]),ty=clamp(S.ly,W.fy[0],W.fy[1]),dz=LC.STOP;
    if(S.pose==='walk'){S.tx=tx;S.ty=ty}
    else if(Math.hypot(tx-S.x,ty-S.y)>dz)walkTo(tx,ty);
    else if(S.pose==='lay'||S.pose==='lick'||S.t!==Infinity)setPose('sit');
  }
  function update(dt){
    var bob=0,arc=0,m,p,e,a;
    if(S.L.on)follow();
    if(S.move){
      m=S.move;m.t+=dt;p=Math.min(1,m.t/m.dur);e=p<.5?2*p*p:1-2*(1-p)*(1-p);
      S.x=lerp(m.x0,m.x1,e);S.y=lerp(m.y0,m.y1,e);arc=4*m.h*p*(1-p);a=Math.sin(p*Math.PI)*35;
      legs[0].style.transform=legs[3].style.transform='rotate('+a+'deg)';legs[1].style.transform=legs[2].style.transform='rotate('+(-a)+'deg)';
      if(p>=1){S.move=null;resetLegs();arc=0;if(m.cb)m.cb()}
    }else if(S.pose==='walk'){
      var dx=S.tx-S.x,dy=S.ty-S.y,d=Math.sqrt(dx*dx+dy*dy),
          step=230*sc(S.y)*dt;
      if(Math.abs(dx)>3)S.dir=dx>0?1:-1;
      if(d<=step+1){S.x=S.tx;S.y=S.ty;resetLegs();
        if(S.act&&S.act.stage==='go')begin();else setPose('sit',S.eng&&!S.lock?Infinity:(S.auto?rnd(2,4):Infinity))}
      else{
        S.x+=dx/d*step;S.y+=dy/d*step;S.phase+=dt*10;
        a=Math.sin(S.phase)*26;
        legs[0].style.transform=legs[3].style.transform='rotate('+a+'deg)';
        legs[1].style.transform=legs[2].style.transform='rotate('+(-a)+'deg)';
        bob=Math.abs(Math.sin(S.phase))*2.5;
      }
    }else{
      if(S.pose==='spin'&&S.act&&S.act.stage==='on')spinStep(S.act,dt);
      if(S.pose==='lay'){S.idle+=dt;if(S.idle>3)el.dataset.sleepy='1'}
      if(S.t!==Infinity){S.t-=dt;if(S.t<=0){
        if(S.act&&S.act.stage==='on'){if(S.pose==='spin'){S.x=S.act.x;S.y=S.act.y}finish('done')}else if(!S.lock&&S.auto&&!S.eng)pickNext()}}
    }
    var onPlank=S.pose==='pressSeesaw'&&S.act&&S.act.stage==='on';
    if(onPlank)S.y=machine.plankY(S.x);
    S.rot+=((onPlank?machine.plankAngle():0)-S.rot)*Math.min(1,dt*10);
    var s=sc(S.y);
    pos.setAttribute('transform','translate('+S.x.toFixed(1)+' '+(S.y-bob*s-arc).toFixed(1)+') rotate('+S.rot.toFixed(2)+') scale('+((S.pose==='spin'&&!RM?(Math.abs(S.face)<.3?.3*S.dir:S.face):S.dir)*s).toFixed(3)+' '+s.toFixed(3)+')');
    var pp='';   /* pupils track the laser */
    if(S.eng&&!S.lock){var vx=(S.L.x-S.x)*S.dir,vy=S.L.y-(S.y-50*s),n=Math.hypot(vx,vy)||1;pp='translate('+(vx/n*2.4).toFixed(1)+'px,'+(vy/n*2.2).toFixed(1)+'px)'}
    if(pp!==S.pp){S.pp=pp;pupils.forEach(function(q){q.style.transform=pp})}
    updNear(dt);
  }
  function setVariant(id){el.dataset.variant=id}
  /* fresh start: free the cat, forget stations, stand it at (x,y) */
  function restart(x,y){stopSpin(S.act);S.habit=null;S.move=null;S.act=null;S.lock=false;S.eng=false;S.nearT={};S.near=[];S.x=x;S.y=y;S.tx=x;S.ty=y;S.rot=0;S.dir=1;S.idle=0;resetLegs();setPose('sit',S.auto?2:Infinity)}
  /* win moment: walk out through the open door (raw target, off the right edge) and stay there until restart() */
  function walkOut(){S.lock=true;S.act=null;S.move=null;S.eng=false;resetLegs();S.dir=1;S.tx=W.w+100;S.ty=clamp(S.y,W.fy[0],W.fy[1]);setPose('walk')}
  (function blink(){el.classList.add('blink');setTimeout(function(){el.classList.remove('blink')},140);setTimeout(blink,rnd(2200,5200))})();
  setTimeout(function blep(){el.classList.add('blep');setTimeout(function(){el.classList.remove('blep')},1100);setTimeout(blep,rnd(5000,11000))},4000);
  setPose('sit',3);
  /* a run started mid-action: lengthen the running action to d s, counted from when it started */
  function extend(d){var a=S.act;if(!a||a.dur>=d)return;if(a.stage==='on'&&S.t!==Infinity)S.t+=d-a.dur;a.dur=d}
  return{update:update,play:play,extend:extend,end:function(r,name){if(S.act&&S.act.stage==='on'&&(!name||S.act.name===name))finish(r||'early')},onAction:function(f){actCbs.push(f)},release:function(){finish('released');if(!S.act&&S.lock&&!S.move)S.lock=false},
    reset:reset,restart:restart,walkOut:walkOut,out:function(){return S.x>W.w+40},setVariant:setVariant,walkTo:function(x,y){if(!S.lock)walkTo(x,y)},wander:function(){if(!S.lock)wander()},
    setPose:function(p,d){reset();setPose(p,d)},auto:auto,laser:setLaser,bounds:function(a,b){S.fx=[a,b]},habit:function(h){S.habit=h||null},
    near:function(){return S.near.slice()},nearTime:function(id){return S.nearT[id]||0},
    onNear:function(f){nearCbs.push(f)},state:function(){return S}};
})();
APP.cat=cat;
})();
