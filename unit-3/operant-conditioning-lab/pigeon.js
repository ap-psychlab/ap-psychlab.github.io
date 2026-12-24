/* Operant Conditioning Lab: the pigeon (APP.models.pigeon): round body parts, feathers and legs.
 * Its pose: yaw, pitch (the body tips forward), lift (off the floor), hf, hu (the head's place),
 * hyaw, hp (where the head looks), open and phi (the wings), tail (fanned), puff, walk and ph (the
 * step), lid, beak.
 * Moves: peck (o.hit(n) at each strike), spin (o.turns), flap, eat (o.bite(n) at each peck).
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,rig=APP.rig,D=rig.D,mix=rig.mix,v=rig.v,add=rig.add,lerp3=rig.lerp3,norm=rig.norm,cross=rig.cross,clamp=APP.clamp,art=rig.art;
var TURN=1.25,RADIUS=22;
function rest(){return{x:0,y:0,s:1,ink:1,yaw:20,pitch:0,lift:0,hf:29,hu:90,hyaw:0,hp:0,open:0,phi:0,tail:0,puff:0,walk:0,ph:0,lid:0,beak:0}}
function draw(c,P){
  var R=rig.frame(P),cy=R.cy,sy=R.sy,pt=P.pitch*D,cp=Math.cos(pt),sp=Math.sin(pt),pr=R.pr,dir=R.dir,
      L={body:art('pg-body'),belly:art('pg-belly'),head:art('pg-head'),n1:art('pg-n1'),n2:art('pg-n2'),wing:art('pg-wing'),wing2:art('pg-wing2'),bar:art('pg-bar'),tail:art('pg-tail')},
      LEG=art('pg-leg'),WHITE=art('white'),i,s,g,pf=1+P.puff*.12;
  function tilt(a){var f=a[0]+4,u=a[1]-34;return[f*cp-u*sp-4,f*sp+u*cp+34+P.lift,a[2]]}
  function tdir(a){return[a[0]*cp-a[1]*sp,a[0]*sp+a[1]*cp,a[2]]}

  /* body and breast */
  var bc=tilt(v(-3,46,0)),a0=15*D,bz=pr(bc)[2];
  g=R.grp(bz);
  R.ell(g,bc,[tdir(v(35*Math.cos(a0),35*Math.sin(a0),0)),tdir(v(-24*pf*Math.sin(a0),24*pf*Math.cos(a0),0)),v(0,0,24*pf)],L.body);
  R.ell(g,tilt(v(14,52,0)),[tdir(v(21*pf,0,0)),tdir(v(0,23*pf,0)),v(0,0,21*pf)],L.body);
  R.ell(g,tilt(v(10,38,0)),[tdir(v(20,0,0)),tdir(v(0,14*pf,0)),v(0,0,19)],L.belly);

  /* legs: hips under the body, feet on the floor */
  [-1,1].forEach(function(k){
    var ph=P.ph+(k>0?Math.PI:0),st=Math.sin(ph)*15*P.walk,up=Math.max(0,Math.cos(ph))*9*P.walk,air=P.lift>2?(P.lift-2):0,
        hip=tilt(v(0,28,9*k)),ft=[4+st-air*.35,up+air*1.12,9*k];
    g=R.grp(bz-5+k*cy);
    R.rod(g,hip,ft,5,LEG);
    [[13,0],[11,7],[11,-7],[-8,0]].forEach(function(t){R.rod(g,ft,[ft[0]+t[0],Math.max(0,ft[1]-(air>0?6:0)),ft[2]+t[1]],3.6,LEG)});
    R.ell(g,tilt(v(1,29,9*k)),[v(9,0,0),v(0,9,0),v(0,0,8)],L.belly);
  });

  /* tail */
  var rump=tilt(v(-30,37,0));
  g=R.grp(pr(tilt(v(-48,36,0)))[2],1);
  for(i=-2;i<=2;i++){
    var td=tdir(norm(v(-1,-.12-Math.abs(i)*.02+P.tail*.18,i*(.07+P.tail*.24)))),e=add(rump,td,35-Math.abs(i)*2);
    R.rod(g,add(rump,v(0,0,i*2.5),1),e,11,L.tail);R.rod(g,add(rump,td,29),e,11,L.bar);
  }

  /* neck and head: the head's place is given, the neck reaches to it */
  var hc=v(P.hf,P.hu+P.lift,0),nb=tilt(v(16,56,0)),mid=add(lerp3(nb,hc,.5),v(-3,2,0),1);
  g=R.grp((pr(hc)[2]+pr(nb)[2])/2+(P.hf>20?2:0));
  for(i=0;i<=9;i++){s=i/9;R.ball(g,lerp3(lerp3(nb,mid,s),lerp3(mid,hc,s),s),mix(20*pf,15.5,s),s<.2?L.body:s<.45?L.n1:s<.72?L.n2:L.head)}
  var hy=P.hyaw*D,hp=P.hp*D,F=v(Math.cos(hp)*Math.cos(hy),Math.sin(hp),Math.cos(hp)*Math.sin(hy)),
      U=v(-Math.sin(hp)*Math.cos(hy),Math.cos(hp),-Math.sin(hp)*Math.sin(hy)),Rt=v(-Math.sin(hy),0,Math.cos(hy)),fw=dir(F)[2];
  function at(f,u,l){return add(add(add(hc,F,f),U,u),Rt,l)}
  function beak(){
    var o=P.beak*3;
    R.poly(g,[at(12,3,4.5),at(15,5,0),at(12,3,-4.5),at(29,-4-o*.2,0)],art('pg-beak'));
    R.poly(g,[at(12,-3,4),at(12,-5-o*.6,0),at(12,-3,-4),at(26,-5.5-o,0)],art('pg-beak2'));
    R.ell(g,at(17,3.5,0),[add([0,0,0],F,5),add([0,0,0],U,3.4),add([0,0,0],Rt,4.6)],WHITE);
  }
  if(fw<-.15)beak();
  R.ball(g,hc,17,L.head);
  if(fw>=-.15)beak();
  [-1,1].forEach(function(k){   /* the eyes: discs on the sides of the head */
    var an=62*D,n=add(add([0,0,0],F,Math.cos(an)),Rt,k*Math.sin(an)),sd=norm(v(-n[2],0,n[0])),z=dir(n)[2];
    if(z<.12)return;
    var up=cross(n,sd);if(up[1]<0)up=[-up[0],-up[1],-up[2]];
    var o=add(add(hc,n,16.4),U,2.5);
    function disc(r,col,du,ds,ry){ry=ry||1;R.ell(g,add(add(o,up,du||0),sd,ds||0),[[sd[0]*r,sd[1]*r,sd[2]*r],[up[0]*r*ry,up[1]*r*ry,up[2]*r*ry]],col)}
    if(P.lid>.5){disc(7.4,L.belly);disc(7,art('ink'),-1,0,.14);return}
    disc(8,WHITE);disc(6.9,art('pg-eye'));disc(4.1,art('pupil'));disc(1.6,WHITE,2,dir(sd)[0]>0?1.6:-1.6);
  });

  /* wings: feathers that lie along the body, and swing out to an open fan. A wing seen edge-on is thin. */
  [-1,1].forEach(function(k){
    var o=P.open,ph=P.phi*D,back=tdir(v(-1,0,0)),upv=tdir(v(0,1,0)),out=v(0,0,k),A=add(add([0,0,0],out,Math.cos(ph)),upv,Math.sin(ph)),
        sh=tilt(v(10,55,k*mix(20*pf,15,o))),fe=[],n=9,j,h,ro,rf,dO,dF,dd,rt,len,w,
        nr=norm(lerp3(out,cross(A,back),o)),thin=.34+.66*Math.min(1,Math.abs(dir(nr)[2])*1.15);
    for(j=0;j<n;j++){
      h=j/(n-1);
      ro=add(add(sh,A,27*(1-h)),back,-2);
      rf=add(add(sh,back,h*5),upv,-1-h*16);
      dO=add(add([0,0,0],A,Math.cos((2+h*84)*D)),back,Math.sin((2+h*84)*D));
      dF=norm(add(add(add([0,0,0],back,1),upv,mix(-.24,.02,h)),out,.03));
      dd=norm(lerp3(dF,dO,o));rt=lerp3(rf,ro,o);len=mix(mix(51,30,h),mix(66,42,h),o);w=mix(13,15.5,o)*mix(thin,1,o*.5);
      fe.push({r:rt,d:dd,n:len,w:w,h:h});
    }
    g=R.grp(bz+30*k*cy-sy*14*(1-Math.abs(cy))*(1+o),1);
    fe.forEach(function(q){R.rod(g,q.r,add(q.r,q.d,q.n),q.w,L.wing2)});
    fe.forEach(function(q){if(q.h<.75)R.rod(g,add(q.r,q.d,q.n*.94),add(q.r,q.d,q.n),q.w-1.5,L.bar)});
    fe.slice().reverse().forEach(function(q){
      R.rod(g,q.r,add(q.r,q.d,q.n*.72),q.w,L.wing);
      if(q.h>.2)R.rod(g,add(q.r,q.d,q.n*.66),add(q.r,q.d,q.n*.72),Math.max(1,q.w-1),L.bar);
    });
    fe.slice().reverse().forEach(function(q){R.rod(g,q.r,add(q.r,q.d,q.n*.42),q.w+1.5*thin,L.wing)});
    fe.forEach(function(q){if(q.h>.35)R.rod(g,add(q.r,q.d,q.n*.36),add(q.r,q.d,q.n*.41),Math.max(1,q.w-2),L.bar)});
    fe.slice().reverse().forEach(function(q){R.rod(g,q.r,add(q.r,q.d,q.n*.18),q.w+2*thin,L.wing)});
    R.ball(g,lerp3(sh,add(sh,A,8),o),mix(9,8,o)*mix(thin,1,.5),L.wing);
  });
  R.draw(c);
}
function pose(a,dt){
  var P=a.P,T=a.T,t=a.t,RM=APP.RM,k,q,i;
  function Y(y){return a.face>0?y:180-y}
  T.yaw=Y(20);
  if(a.asleep){T.puff=1;T.hu=82;T.hf=22;T.hp=-6;a.rate=5;return}
  if(a.st==='idle'){
    k=Math.floor(a.ph/.75)%6;T.hyaw=[0,30,30,-24,0,12][k]*a.face;T.hp=[0,0,8,0,-10,0][k];T.hu=90+Math.sin(a.ph*2.6)*.8;T.puff=Math.max(0,Math.sin(a.ph*.9))*.25;
    if(a.look){T.hyaw=a.look[0]*a.face;T.hp=a.look[1]}
  }else if(a.st==='walk'){
    T.yaw=Y(8);P.ph+=a.moved/P.s*.0986;T.walk=1;
    q=(P.ph/Math.PI)%1;T.hf=29+(q<.3?mix(-7,8,q/.3):mix(8,-7,(q-.3)/.7));a.rate=26;P.lift=Math.abs(Math.sin(P.ph))*1.5;a.raw.lift=1;
  }else if(a.act==='peck'){   /* lean back, then three quick strikes */
    T.yaw=Y(2);a.rate=18;T.hf=25;T.hu=88;T.pitch=5;
    for(i=0;i<3;i++){
      q=.42+i*.38;
      if(t>q-.12&&t<q+.09){T.hf=46;T.hu=83;T.pitch=-9;T.hp=2;T.beak=.3;a.rate=RM?18:42}
      else if(t>q-.3&&t<q-.12){T.hf=17;T.hu=92;T.pitch=9;T.hp=8;a.rate=20}
      if(t>q-.03&&a.n===i){a.n++;if(a.o.hit)a.o.hit(i)}
    }
  }else if(a.act==='spin'){   /* counterclockwise seen from above, around a small circle */
    var n=a.o.turns||1,u=clamp(t/(a.dur-.15),0,1),e=RM?Math.floor(u*4*n)/(4*n):u<.1?u*u*5:u>.9?1-(1-u)*(1-u)*5:.05+(u-.1)/.8*.9,
        ya=a.yaw0*D-e*Math.PI*2*n,r=RADIUS*P.s*Math.min(1,u*6,(1-u)*6);
    P.yaw=ya/D;T.yaw=P.yaw;a.raw.yaw=1;
    if(!RM){P.x=a.x0+r*(-Math.sin(ya)+Math.sin(a.yaw0*D));P.y=a.y0+r*.42*(Math.cos(ya)-Math.cos(a.yaw0*D));P.ph+=dt*13;T.walk=.75;T.hyaw=-14;T.open=.12;T.phi=-20;T.tail=.35;T.hu=89;T.hf=31}
    if(t+dt>=a.dur){P.yaw=Y(20);P.x=a.x0;P.y=a.y0}
  }else if(a.act==='flap'){   /* turn toward the viewer, crouch, five beats off the floor, fold */
    T.tail=.2;if(t<1.68)T.yaw=Y(52);
    if(t<.28){T.lift=-7;T.pitch=-6;T.hu=80;T.open=.35;T.phi=-10}
    else if(t<1.62){
      q=(t-.28)/1.34;k=q*5*Math.PI*2;T.open=1;T.tail=1;T.pitch=14;T.hu=95;T.hf=25;T.hp=6;T.beak=.5;a.rate=22;
      if(RM)T.phi=35;else{P.phi=T.phi=20+Math.cos(k)*52;a.raw.phi=1;T.lift=22*Math.sin(Math.min(1,q*1.05)*Math.PI)+5+Math.sin(k)*4}
    }else{T.phi=-20}
  }else if(a.act==='eat'){   /* quick pecks at the grain */
    T.yaw=Y(4);a.rate=24;T.pitch=-27;T.tail=.1;
    k=Math.floor(t/.3);q=(t/.3)%1;T.hf=52;T.hp=-74;T.hu=RM||q<.5?37:50;T.beak=q<.5?0:.8;
    if(t>a.dur-.3){T.pitch=0;T.hf=29;T.hu=92;T.hp=6;T.beak=0;a.rate=10}
    if(k>=a.n){a.n=k+1;if(a.o.bite)a.o.bite(k)}
  }
}
APP.models=APP.models||{};
APP.models.pigeon={
  rest:rest,draw:draw,pose:pose,speed:52,rates:{yaw:9,open:15,walk:16},
  dur:{peck:1.75,flap:2,eat:2.1,spin:TURN+.15},TURN:TURN,
  spinDur:function(n){return n*TURN+.15},
  top:function(P){return[P.x+P.hf*Math.cos(P.yaw*D)*P.s*.6,P.y-(P.hu+P.lift+20)*P.s]},
  shadow:function(P){var l=Math.max(0,P.lift);return[(34+12*Math.abs(Math.cos(P.yaw*D)))*(1-l/70),9,1-l/60,-1]},
  REACH:75   /* how far ahead of its feet a peck lands, model units */
};
})();
