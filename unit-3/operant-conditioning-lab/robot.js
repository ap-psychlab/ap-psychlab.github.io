/* Operant Conditioning Lab: the robot (APP.models.robot): boxes for its body, head and boots, a screen
 * for a face, and an alarm bulb on its antenna.
 * Its pose: yaw, lift, lean (the body tips forward), hy, hp (the head), al, ar (each arm's swing,
 * degrees: 0 down, 90 forward, 180 up), ext (how far its arms are let out: 1 is their rest length),
 * squash, ant (the antenna's bend), walk and ph, lid.
 * a.alarm: its alarm is going. a.mood: 'calm', 'happy' or 'upset' (its face); asleep, the screen is dark.
 * a.box: { u, f } while it holds the block: how high and how far forward the block's middle is, model units.
 * Moves: dance, headspin, wave, peer (it leans in to look at something on the floor ahead),
 *   lift, lower   the block comes up from the floor ahead, or goes down to it (o.done at the end)
 *   place, unplace   the block goes up and onto something ahead, o.high() model units above the
 *                  floor, or comes back down from it. o.let(): it lets go, or takes hold
 * models.robot.block(ctx, x, y, scale, turn, ink): the block standing by itself.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,rig=APP.rig,D=rig.D,mix=rig.mix,v=rig.v,add=rig.add,clamp=APP.clamp,art=rig.art;
function rest(){return{x:0,y:0,s:1,ink:1,yaw:58,lift:0,lean:0,hy:0,hp:0,al:8,ar:8,ext:1,squash:0,hold:0,ant:0,walk:0,ph:0,lid:0}}
function crate(R,g,m){R.box(g,m,v(11,0,0),v(0,11,0),v(0,0,12),[art('block'),art('block-dk'),art('block-lt'),art('block-dk'),art('block'),art('block')])}
function block(c,x,y,s,turn,ink){
  c.save();c.translate(x,y);c.rotate(turn||0);var R=rig.frame({x:0,y:0,s:s,yaw:158,ink:ink||1});crate(R,R.grp(0),v(0,11,0));R.draw(c);c.restore();
}
function draw(c,P,a){
  var R=rig.frame(P),pr=R.pr,dir=R.dir,g,ln=P.lean*D,cl=Math.cos(ln),sl=Math.sin(ln),sq=1-P.squash*.16,
      BODY=art('rb-body'),SIDE=art('rb-side'),TOP=art('rb-top'),DARK=art('rb-dark'),HAND=art('rb-hand'),BOOT=art('rb-boot'),
      lit=a.alarm&&(APP.RM||Math.sin(a.ph*11)>-.2),mood=a.asleep?'off':a.mood||'calm';
  function sc(q,k){return[q[0]*k,q[1]*k,q[2]*k]}
  function tl(q){var u=(q[1]-20)*sq;return[q[0]*cl+u*sl,20+P.lift-q[0]*sl+u*cl,q[2]]}   /* the body leans from the hips */
  function td(q){return[q[0]*cl+q[1]*sl,-q[0]*sl+q[1]*cl,q[2]]}
  /* boots and legs */
  [-1,1].forEach(function(k){
    var up=Math.max(0,Math.sin(P.ph+(k>0?0:Math.PI)))*5*P.walk+Math.max(0,P.lift),fx=Math.cos(P.ph+(k>0?0:Math.PI))*5*P.walk,b=v(3+fx,5+up,k*11);
    g=R.grp(pr(b)[2]-4);
    R.rod(g,tl(v(0,21,k*9)),v(fx,9+up,k*11),6.5,DARK);
    R.box(g,b,v(11,0,0),v(0,5,0),v(0,0,7.5),[BOOT,BOOT,art('rb-boot-top'),BOOT,BOOT,BOOT]);
  });
  /* body */
  var bc=tl(v(0,35,0)),A=td(v(15,0,0)),B=td(v(0,15*sq,0)),C=v(0,0,20),vis;
  g=R.grp(pr(bc)[2]);
  vis=R.box(g,bc,A,B,C,[BODY,SIDE,TOP,SIDE,SIDE,SIDE]);
  if(vis[0]){
    var fc=add(bc,A,1.02);
    R.ell(g,add(add(fc,B,.25),C,-.38),[sc(C,.36),sc(B,.36)],DARK);R.ell(g,add(add(fc,B,.25),C,-.38),[sc(C,.27),sc(B,.27)],art('rb-dial'));
    R.rod(g,add(add(fc,B,.25),C,-.38),add(add(fc,B,.25+.2*Math.cos(a.ph*.7)),C,-.38+.2*Math.sin(a.ph*.7)),1.6,DARK);
    [.5,.2,-.1].forEach(function(u){R.rod(g,add(add(fc,B,u),C,.2),add(add(fc,B,u),C,.68),2,DARK)});
    R.ell(g,add(add(fc,B,-.55),C,0),[sc(C,.6),sc(B,.16)],DARK);
  }
  /* arms */
  [-1,1].forEach(function(k){
    var an=(k>0?P.ar:P.al)*D,sh=tl(v(0,44,k*23)),dv=td(v(Math.sin(an),-Math.cos(an),0)),LEN=22*P.ext,hd=add(sh,dv,LEN);if(P.hold)hd[2]=mix(hd[2],k*14.5,P.hold);var zz=pr(sh)[2]+k*R.cy*6+(Math.sin(an)>.3?dir(dv)[2]*14:0);
    g=R.grp(zz);
    R.ball(g,sh,5.2,DARK);if(P.ext>1.25){R.rod(g,sh,hd,3.6,art('rb-boot-top'));R.rod(g,sh,add(sh,dv,16),6,DARK)}else R.rod(g,sh,hd,6,DARK);
    R.rod(g,hd,add(add(hd,dv,7),td(v(Math.cos(an),Math.sin(an),0)),4),3.4,HAND);R.rod(g,hd,add(add(hd,dv,7),td(v(Math.cos(an),Math.sin(an),0)),-4),3.4,HAND);R.ball(g,hd,5,HAND);
    if(k>0)a.hand=pr(add(hd,dv,6));
  });
  if(a.box){g=R.grp(pr(tl(v(a.box.f,a.box.u,0)))[2]+(a.box.u>60?-6:1));crate(R,g,v(a.box.f,a.box.u+P.lift,0))}
  /* neck, head, antenna */
  var hy=P.hy*D,hp=P.hp*D,hc=tl(v(1,69,0)),HA=td(v(16*Math.cos(hy)*Math.cos(hp),16*Math.sin(hp),16*Math.sin(hy))),HB=td(v(-13.5*Math.sin(hp)*Math.cos(hy),13.5*Math.cos(hp),-13.5*Math.sin(hp)*Math.sin(hy))),HC=v(-20*Math.sin(hy),0,20*Math.cos(hy));
  g=R.grp(pr(tl(v(0,53,0)))[2]-1);R.rod(g,tl(v(0,50,0)),tl(v(0,57,0)),10,DARK);
  g=R.grp(pr(hc)[2]+2);
  [-1,1].forEach(function(k){R.rod(g,add(hc,HC,k),add(hc,HC,k*1.2),7,DARK)});
  var top=add(hc,HB,1),tip=add(add(top,HB,.95),HA,P.ant*.5);
  R.rod(g,top,tip,2.4,DARK);
  vis=R.box(g,hc,HA,HB,HC,[BODY,SIDE,TOP,SIDE,SIDE,SIDE]);
  if(lit)R.ball(g,tip,9,art('rb-glow'));
  R.ball(g,tip,4.6,lit?art('rb-bulb-on'):art('rb-bulb'));
  if(vis[0]){
    var f0=add(hc,HA,1.03),EYE=mood==='upset'?art('rb-warn'):art('rb-eye');
    R.poly(g,[add(add(f0,HB,.66),HC,.78),add(add(f0,HB,.66),HC,-.78),add(add(f0,HB,-.66),HC,-.78),add(add(f0,HB,-.66),HC,.78)],art('rb-screen'));
    var pt=function(l,u){return add(add(f0,HB,u/13.5),HC,l/20)},ln2=function(p,w){for(var i=0;i<p.length-1;i++)R.rod(g,pt(p[i][0],p[i][1]),pt(p[i+1][0],p[i+1][1]),w||2.2,EYE)};
    [-1,1].forEach(function(k){
      var x=k*7.5;
      if(mood==='off')ln2([[x-3,1],[x+3,1]],1.6);
      else if(P.lid>.5)ln2([[x-3,2],[x+3,2]]);
      else if(mood==='happy')ln2([[x-3.4,.5],[x,4.2],[x+3.4,.5]]);
      else if(mood==='upset')ln2([[x-k*3.4,5.4],[x+k*2.6,2.2],[x-k*3.4,-1]]);
      else R.ell(g,pt(x,2),[sc(HC,3.8/20),sc(HB,4.4/13.5)],EYE);
    });
    if(mood==='happy')ln2([[-3,-4],[0,-5.6],[3,-4]],1.8);
    else if(mood==='upset')ln2([[-5,-5],[-2.5,-3.6],[0,-5],[2.5,-3.6],[5,-5]],1.8);
    else if(mood==='calm')ln2([[-2.4,-4.4],[2.4,-4.4]],1.8);
  }
  a.topPt=[pr(tip)[0],pr(tip)[1]-9*P.s];a.headPt=pr(hc);a.bulb=pr(tip);
  R.draw(c);
}
function pose(a,dt){
  var P=a.P,T=a.T,t=a.t,RM=APP.RM,q,k;
  function Y(y){return a.face>0?y:180-y}
  T.yaw=Y(58);
  if(a.asleep){T.lean=10;T.hp=-18;T.al=T.ar=2;a.rate=5;return}
  if(a.alarm&&!RM){T.ant=Math.sin(a.ph*30)*5;T.lean=Math.sin(a.ph*23)*1.6}
  if(a.st==='idle'){
    k=Math.floor(a.ph/1.3)%5;T.hy=[0,22,0,-18,0][k]*a.face;T.ant=T.ant||Math.sin(a.ph*2)*3;
    if(a.alarm&&!a.box){T.al=T.ar=150;T.hp=6;T.hy=RM?0:Math.sin(a.ph*9)*10}   /* claws over its ears */
  }else if(a.st==='walk'){
    T.yaw=Y(12);T.walk=1;P.ph+=a.moved/P.s*.2;a.rate=18;T.lift=RM?0:Math.abs(Math.sin(P.ph))*1.4;T.al=8+Math.sin(P.ph)*26;T.ar=8-Math.sin(P.ph)*26;
  }else if(a.act==='dance'){     /* a side-to-side shuffle, arms pumping */
    q=RM?0:Math.sin(t*6.5);T.yaw=Y(62)+q*24;T.al=70+q*60;T.ar=70-q*60;T.lift=RM?0:Math.abs(Math.sin(t*6.5))*4;T.hy=q*-16;a.rate=16;
  }else if(a.act==='headspin'){  /* its head goes all the way round, twice */
    q=clamp(t/(a.dur-.2),0,1);q=q*q*(3-2*q);P.hy=RM?0:q*720*a.face;a.raw.hy=1;T.al=T.ar=24;T.ant=RM?0:6;T.yaw=Y(62);
    if(t+dt>=a.dur)P.hy=0;
  }else if(a.act==='wave'){      /* one arm up, waving */
    T.yaw=Y(66);T.ar=168+(RM?0:Math.sin(t*10)*20);T.hy=12*a.face;T.lean=-3;a.rate=18;
  }else if(a.act==='peer'){      /* leans in and looks down at what is in front of it, head going side to side */
    T.yaw=Y(20);T.lean=11;T.hp=-20;T.hy=RM?0:Math.sin(t*4)*13;T.al=T.ar=22;T.squash=.4;a.rate=10;
  }else if(a.act==='lift'||a.act==='lower'){
    q=a.act==='lift'?t/a.dur:1-t/a.dur;T.yaw=Y(14);a.rate=16;T.hold=1;
    k=ease((q-.36)/.44);T.squash=q<.8?1-k*.8:0;T.lean=q<.8?20*(1-k):0;T.al=T.ar=mix(58,82,k);T.ext=mix(1.35,1.12,k);T.hp=-16*(1-k);
    if(q>.32)a.box={u:mix(11,CARRY.u,k),f:mix(CARRY.f+3,CARRY.f,k)};
    if(a.act==='lift'){if(!a.n&&q>.32){a.n=1;if(a.o.let)a.o.let()}}
    else if(q<=.32&&!a.n){a.n=1;a.box=null;if(a.o.let)a.o.let()}
  }else if(a.act==='place'||a.act==='unplace'){
    var H=(a.o.high?a.o.high():100)+11,up;
    q=a.act==='place'?t/a.dur:1-t/a.dur;T.yaw=Y(14);a.rate=18;
    up=ease(q/.5);k=ease((q-.5)/.2);T.hp=16*up;T.hold=q<.78?1:0;
    if(q<.78){a.box={u:mix(CARRY.u,H+6*(1-k),up),f:mix(CARRY.f,CARRY.f-4+k*4,up)};
      var du=a.box.u-44,df=a.box.f;T.al=T.ar=Math.atan2(df,-du)/D;T.ext=Math.hypot(du,df)/22;P.al=P.ar=T.al;P.ext=T.ext;a.raw.al=a.raw.ar=a.raw.ext=1}
    else{T.al=T.ar=30;T.hp=6}
    if(a.act==='place'){if(q>=.78&&!a.n){a.n=1;a.box=null;if(a.o.let)a.o.let()}}
    else if(q<.78&&!a.n){a.n=1;if(a.o.let)a.o.let()}
    if(a.act==='unplace'&&q>=.78)a.box=null;
  }else if(a.act==='slump'){     /* gives up: folds forward, claws over its ears */
    T.yaw=Y(50);T.lean=16;T.squash=1;T.hp=-18;T.al=T.ar=148;a.rate=6;
  }
  if(a.box&&a.st!=='act'){T.al=T.ar=82;T.ext=1.12;T.hold=1;T.hy=0}
}
function ease(p){p=clamp(p,0,1);return p*p*(3-2*p)}
var CARRY={u:42,f:32};
APP.models=APP.models||{};
APP.models.robot={
  rest:rest,draw:draw,pose:pose,speed:54,rates:{yaw:8,walk:12,squash:26,ext:14},
  dur:{dance:2.1,headspin:2,wave:1.9,peer:1.7,lift:1.3,lower:1.2,place:1.9,unplace:1.8,slump:5},
  block:block,CARRY:CARRY,
  end:function(a){a.P.hy=a.P.hy%360},
  top:function(P,a){return a.topPt||[P.x,P.y-104*P.s]},
  shadow:function(P){return[26,7,1-clamp(P.lift,0,40)/50]}
};
})();
