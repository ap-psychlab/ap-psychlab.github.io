/* Condition the Cat: the cat and the dog (APP.models.cat, APP.models.dog): one four-legged model
 * with two shapes (SPEC).
 * Its pose: yaw, roll (about its length, lying down), lift, sit, lie, crouch (each 0 to 1), hy, hp,
 * hr (the head's turn, nod and tilt), hx, hu (the head pushed forward, raised), pl, pr (how far
 * each front paw is off the floor, 0 to 1) and pf, pu (where a raised paw goes, from its
 * shoulder), tail (to one side), tup (raised), ear (laid back), mouth (open), kick (legs in the
 * air), walk and ph (the step), lid.
 * a.posture is how it rests: 'stand', 'sit' or 'lie'.
 * Moves: scratch, bat (o.hit()), roll, flinch, cower, sniff, wag, look, eat (o.bite(n)), boop (its
 * nose goes out to o.at(), twice; o.hit()), push (its nose stays on o.at(t), which moves).
 * o.at gives a place as [forward, up] from where its head rests, model units.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,rig=APP.rig,D=rig.D,mix=rig.mix,v=rig.v,add=rig.add,lerp3=rig.lerp3,norm=rig.norm,cross=rig.cross,clamp=APP.clamp,art=rig.art;
var SPEC={
  cat:{L:33,H:26,rC:14.5,rH:16,wid:8.5,widH:9.5,hR:16.5,mL:5.5,mH:6,mW:9,legW:8,eye:4.6,ea:34,ears:'point',
    tail:{n:10,seg:6.2,r0:4.3,r1:3.2,a0:35,a1:110},speed:60,pre:'ct-'},
  dog:{L:44,H:35,rC:17.5,rH:15.5,wid:10,widH:9.5,hR:15.5,mL:12.5,mH:7.2,mW:8.2,legW:9,eye:3.4,ea:30,ears:'flop',
    tail:{n:5,seg:6.5,r0:4.6,r1:2.6,a0:55,a1:80},speed:74,pre:'dg-',collar:1}
};
function rest(){return{x:0,y:0,s:1,ink:1,yaw:20,roll:0,lift:0,sit:0,lie:0,crouch:0,hy:0,hp:0,hr:0,hx:0,hu:0,pl:0,pr:0,pf:20,pu:0,tail:0,tup:0,ear:0,mouth:0,kick:0,walk:0,ph:0,lid:0}}
function make(S){
  function col(n){return art(S.pre+n)}
  function geo(P){   /* the body's two ends */
    var st=[v(-S.L/2,S.H,0),v(S.L/2,S.H,0)],si=[v(-S.L*.36,S.rH*.92,0),v(S.L*.2,S.H*1.2+S.rC*.3,0)],li=[v(-S.L*.42,S.rH*.84,0),v(S.L*.36,S.rC*.9,0)],
        hip=lerp3(lerp3(st[0],si[0],P.sit),li[0],P.lie),sho=lerp3(lerp3(st[1],si[1],P.sit),li[1],P.lie),dn=P.crouch*S.H*.32*(1-P.lie);
    hip[1]+=P.lift-dn*.7;sho[1]+=P.lift-dn;return{hip:hip,sho:sho};
  }
  function draw(c,P,a){
    var G=geo(P),hip=G.hip,sho=G.sho;P.rh=mix(S.rH,S.rC,.5)*.86;
    var R=rig.frame(P),cy=R.cy,pr=R.pr,dir=R.dir,g,i,k,
        d=norm(add(sho,hip,-1)),n=v(-d[1],d[0],0),len=Math.hypot(sho[0]-hip[0],sho[1]-hip[1]),mid=lerp3(hip,sho,.5),
        BODY=col('body'),PALE=col('pale'),DARK=col('dark'),WHITE=art('white'),INK=art('ink');
    function sc(a,k){return[a[0]*k,a[1]*k,a[2]*k]}
    var bz=pr(mid)[2],lieOrSit=Math.max(P.lie,P.sit);

    /* body */
    g=R.grp(bz);
    R.ell(g,add(hip,d,S.rH*.2),[sc(d,S.rH*1.12),sc(n,S.rH),v(0,0,S.rH*.95)],BODY);
    R.ell(g,mid,[sc(d,len/2+5),sc(n,(S.rH+S.rC)*.46),v(0,0,(S.rH+S.rC)*.44)],BODY);
    R.ell(g,add(sho,d,-S.rC*.15),[sc(d,S.rC*1.08),sc(n,S.rC),v(0,0,S.rC*.92)],BODY);
    R.ell(g,add(add(sho,d,S.rC*.32),n,-S.rC*.34),[sc(d,S.rC*.66),sc(n,S.rC*.7),v(0,0,S.rC*.7)],PALE);

    /* legs */
    [-1,1].forEach(function(k){
      var off=k>0?0:Math.PI,sw=Math.sin(P.ph+off)*S.H*.42*P.walk,up=Math.max(0,Math.cos(P.ph+off))*5*P.walk,
          sh=add(sho,v(-2,-S.rC*.3,k*S.wid),1),w=k>0?P.pr:P.pl,
          gr=lerp3(lerp3(v(S.L/2+1+sw,up,k*S.wid),v(sho[0]+3,0,k*S.wid),P.sit),v(sho[0]+S.rC+7,2.6,k*S.wid*.95),P.lie),
          ft=lerp3(gr,add(sh,v(P.pf,P.pu,0),1),w),kk=P.kick;
      if(kk){ft[1]-=kk*S.H*.5;ft[0]-=kk*5-Math.sin(a.ph*7+k)*3*kk}
      g=R.grp(bz+k*cy*13+pr(sh)[2]*.02+(w>.2?14:1.5));
      R.rod(g,sh,ft,S.legW,BODY);R.ell(g,add(ft,v(1.5,0,0),1),[v(S.legW*.72,0,0),v(0,S.legW*.56,0),v(0,0,S.legW*.6)],PALE);
      /* hind */
      sw=Math.sin(P.ph+off+Math.PI)*S.H*.42*P.walk;up=Math.max(0,Math.cos(P.ph+off+Math.PI))*5*P.walk;
      var hj=add(hip,v(0,-S.rH*.3,k*S.widH),1),
          hf=lerp3(lerp3(v(-S.L/2-2+sw,up,k*S.widH),v(hip[0]+S.rH*1.15,2.6,k*(S.widH+3.5)),P.sit),v(hip[0]+S.rH*.75,2.6,k*(S.widH+4.5)),P.lie);
      if(kk){hf[1]-=kk*S.H*.42;hf[0]+=kk*3+Math.sin(a.ph*7+k+2)*3*kk}
      g=R.grp(bz+k*cy*13+pr(hj)[2]*.02+1);
      if(lieOrSit>.3)R.ell(g,add(hip,v(S.rH*.3,-S.rH*.12,k*S.widH*.8),1),[v(S.rH*.82,0,0),v(0,S.rH*.78,0),v(0,0,S.rH*.6)],BODY);
      R.rod(g,hj,hf,S.legW,BODY);R.ell(g,add(hf,v(1.5,0,0),1),[v(S.legW*.74,0,0),v(0,S.legW*.56,0),v(0,0,S.legW*.6)],PALE);
    });

    /* tail: a chain from the rump, rising and curling; lying down it curls round to one side */
    var T=S.tail,tp=add(add(hip,d,-S.rH*.95),n,S.rH*.25),ang,bt,pts=[tp],q,side=cy>=0?1:-1;
    for(i=1;i<=T.n;i++){
      q=i/T.n;ang=(mix(T.a0,T.a1,q)*(.45+.55*clamp(.6+P.tup,0,1.3))+P.tup*10)*D*(1-P.lie);
      bt=(P.lie*q*170*side+P.tail*(12+q*30))*D;
      tp=add(tp,v(-Math.cos(ang)*Math.cos(bt)*T.seg,Math.sin(ang)*T.seg-P.lie*Math.max(0,tp[1]-T.r1)*.5,Math.sin(bt)*Math.cos(ang)*T.seg),1);pts.push(tp);
    }
    g=R.grp(pr(pts[Math.floor(T.n*.6)])[2]+P.lie*side*cy*12);
    for(i=0;i<T.n;i++)R.rod(g,pts[i],pts[i+1],mix(T.r0,T.r1,i/T.n)*2,i>=T.n-2?col('tip'):BODY);

    /* neck and head */
    var hb=lerp3(lerp3(v(S.rC*.72+S.hR*.3,S.rC*.5+S.hR*.55,0),v(S.rC*.3+S.hR*.2,S.rC*.75+S.hR*.6,0),P.sit),v(S.rC*.62+S.hR*.25,S.hR*.86,0),P.lie),
        hc=add(sho,v(hb[0]+P.hx,hb[1]+P.hu,0),1),nb=add(sho,d,S.rC*.1),
        hy=P.hy*D,hp=P.hp*D,hr=P.hr*D,
        F=v(Math.cos(hp)*Math.cos(hy),Math.sin(hp),Math.cos(hp)*Math.sin(hy)),
        U0=v(-Math.sin(hp)*Math.cos(hy),Math.cos(hp),-Math.sin(hp)*Math.sin(hy)),R0=v(-Math.sin(hy),0,Math.cos(hy)),
        U=add(sc(U0,Math.cos(hr)),R0,Math.sin(hr)),Rt=add(sc(R0,Math.cos(hr)),U0,-Math.sin(hr)),fw=dir(F)[2],hR=S.hR;
    function at(f,u,l){return add(add(add(hc,F,f),U,u),Rt,l)}
    g=R.grp((pr(hc)[2]+pr(nb)[2])/2-1);
    for(i=0;i<=3;i++)R.ball(g,lerp3(nb,hc,i/4),mix(S.rC*.82,hR*.8,i/3),BODY);
    if(S.collar){var nd=norm(add(hc,nb,-1)),cn=lerp3(nb,hc,.5),p1=norm(cross(nd,v(0,0,1))),rr=mix(S.rC*.82,hR*.8,.6)+.8;R.ell(g,cn,[sc(nd,2.6),sc(p1,rr),v(0,0,rr)],col('collar'));
      R.ball(g,add(add(cn,p1,(p1[1]<0?1:-1)*rr),nd,-1),2.6,col('tag'))}
    g=R.grp(pr(hc)[2]+(fw>0?3:0),1);
    function ears(front){
      [-1,1].forEach(function(k){
        var e=P.ear;
        if(S.ears==='point'){
          var b1=at(-hR*.05,hR*.72,k*hR*.2),b2=at(-hR*.05,hR*.38,k*hR*.92),tip=at(-hR*.1-e*hR*.55,hR*1.5-e*hR*.5,k*(hR*.78+e*hR*.3));
          R.poly(g,[b1,b2,tip],BODY);
          if(front)R.poly(g,[lerp3(b1,tip,.22),lerp3(b2,tip,.22),lerp3(lerp3(b1,b2,.5),tip,.78)],col('ear'));
        }else{
          var c0=at(-hR*.12-e*hR*.2,hR*.32-e*hR*.1,k*(hR*.98+e*2)),o=norm(add(sc(U,-1),Rt,k*(.22+e*.5)));
          R.ell(g,add(c0,o,hR*.42),[sc(o,hR*.66),sc(F,hR*.36),sc(cross(o,F),hR*.16)],DARK);
        }
      });
    }
    function face(){
      var mz=at(hR*.72,-hR*.28,0);
      if(P.mouth>.05){R.ell(g,at(hR*.62+S.mL*.3,-hR*.3-S.mH*(.5+P.mouth*.5),0),[sc(F,S.mL*.75),sc(U,S.mH*.5),sc(Rt,S.mW*.6)],INK);
        if(S.ears==='flop')R.ell(g,at(hR*.72+S.mL*.55,-hR*.3-S.mH*(.75+P.mouth*.7),0),[sc(F,S.mL*.5),sc(U,S.mH*.34),sc(Rt,S.mW*.4)],col('tongue'))}
      R.ell(g,mz,[sc(F,S.mL),sc(U,S.mH),sc(Rt,S.mW)],PALE);
      R.ell(g,at(hR*.72+S.mL*.9,-hR*.28+S.mH*.38,0),[sc(F,2.2),sc(U,2),sc(Rt,3)],col('nose'));
      if(S.ears==='point')[-1,1].forEach(function(k){[-1,1].forEach(function(j){R.rod(g,at(hR*.78,-hR*.3+j,k*S.mW*.7),at(hR*.62,-hR*.3+j*4,k*(S.mW+hR*.72)),.7,WHITE)})});
      [-1,1].forEach(function(k){
        var an=S.ea*D,nn=add(add([0,0,0],F,Math.cos(an)),Rt,k*Math.sin(an)),sd=norm(cross(U,nn)),z=dir(nn)[2];
        if(z<.1)return;
        var up=cross(nn,sd),o=add(add(hc,nn,hR*.97),U,hR*.2);
        function disc(r,cl,du,ds,ry){ry=ry||1;R.ell(g,add(add(o,up,du||0),sd,ds||0),[sc(sd,r),sc(up,r*ry)],cl)}
        if(P.lid>.5){disc(S.eye*1.05,INK,-.6,0,.16);return}
        if(S.ears==='point'){disc(S.eye*1.12,INK);disc(S.eye,col('eye'));disc(S.eye*.42+P.ear*1.2,art('pupil'),0,0,1.6-P.ear*.6);disc(1.1,WHITE,1.6,1.2)}
        else{disc(S.eye*1.1,art('pupil'));disc(1.2,WHITE,1.3,1)}
      });
    }
    if(fw<-.15){face();ears(false);R.ball(g,hc,hR,BODY);ears(false)}
    else{ears(true);R.ball(g,hc,hR,BODY);if(S.ears==='flop')ears(true);face()}
    a.topPt=[pr(hc)[0],pr(hc)[1]-hR*(S.ears==='point'?1.55:1.15)*P.s];a.headPt=pr(hc);
    R.draw(c);
  }
  function pose(a,dt){
    var P=a.P,T=a.T,t=a.t,RM=APP.RM,q,k,pos=a.posture||'stand';
    function Y(y){return a.face>0?y:180-y}
    T.yaw=Y(22);
    if(pos==='sit')T.sit=1;else if(pos==='lie')T.lie=1;
    if(a.asleep){T.sit=0;T.lie=1;T.hu=-S.hR*.62;T.hx=3;T.hp=-8;T.tail=0;T.ear=.15;T.lift=RM?0:Math.sin(a.ph*1.6)*.5;a.rate=5;return}
    T.tail=Math.sin(a.ph*(S.collar?7:1.7))*(S.collar?.75:.5);T.tup=S.collar?.3:.1;
    if(a.st==='idle'){
      k=Math.floor(a.ph/1.1)%6;T.hy=[0,24,24,-20,0,10][k]*a.face;T.hp=[0,0,6,0,-6,0][k];
      if(S.collar){T.mouth=.6;T.hr=[0,0,10,0,-8,0][k]}
      if(a.look){T.hy=a.look[0]*a.face;T.hp=a.look[1]}
      if(a.scared){T.ear=1;T.crouch=1;T.hp=-14;T.hy=0;T.tup=-.6;T.tail=0;T.mouth=0}
    }else if(a.st==='walk'){
      T.yaw=Y(10);T.sit=0;T.lie=0;T.walk=1;P.ph+=a.moved/P.s*.115;a.rate=18;T.lift=RM?0:Math.abs(Math.sin(P.ph))*1.2;T.tup=.5;if(S.collar)T.mouth=.5;
    }else if(a.act==='scratch'){   /* both front paws, in turn, clawing at something low in front */
      T.yaw=Y(8);T.sit=0;T.lie=0;T.crouch=.55;T.hp=-22;T.hx=3;T.ear=.2;T.tup=.9;a.rate=20;
      q=RM?0:Math.sin(t*15);T.pl=clamp(q*1.4+.3,0,1);T.pr=clamp(-q*1.4+.3,0,1);T.pf=S.H*.95+q*2;T.pu=-S.H*.34+Math.abs(q)*6;
      k=Math.floor(t*15/Math.PI);if(k>a.n){a.n=k;if(a.o.hit)a.o.hit(k)}
    }else if(a.act==='bat'){       /* sitting up, one paw swats at something overhead */
      T.sit=1;T.lie=0;T.yaw=Y(16);T.hp=26;T.hu=2;T.ear=0;a.rate=22;T.tup=.6;
      q=RM?.6:clamp(Math.sin(t*8.5)*1.5,0,1);T.pr=t<a.dur-.25?.35+.65*q:0;T.pf=S.H*.62;T.pu=S.H*.5+q*S.H*.42;
      k=Math.floor(t*8.5/(2*Math.PI));if(k>=a.n&&q>.9){a.n=k+1;if(a.o.hit)a.o.hit(k)}
    }else if(a.act==='roll'){      /* flop down, over onto its back, paws in the air, and back */
      q=t/a.dur;T.sit=0;T.lie=1;T.yaw=Y(30);a.rate=10;
      k=q<.2?0:q<.42?ease((q-.2)/.22):q<.74?1:1-ease((q-.74)/.2);k=clamp(k,0,1);
      P.roll=(RM?(k>.5?170:0):k*170)*a.face;a.raw.roll=1;T.kick=k;T.hp=k*14;T.hy=k*26*a.face;T.tail=.6;T.mouth=0;
      if(q>.94){T.lie=pos==='lie'?1:0;T.sit=pos==='sit'?1:0}
    }else if(a.act==='flinch'){    /* a start, then it shrinks away */
      T.crouch=1;T.ear=1;T.hp=-10;T.tup=-.5;a.rate=26;a.shut=t<.5;T.lift=t<.22&&!RM?9:0;T.hy=-30*a.face;T.sit=0;T.lie=0;
      if(t+dt>=a.dur)a.shut=false;
    }else if(a.act==='cower'){
      T.lie=.75;T.sit=0;T.ear=1;T.hp=-16;T.hu=-3;T.tup=-.6;T.tail=0;T.hy=0;a.rate=8;
    }else if(a.act==='sniff'){     /* nose to the floor */
      T.sit=0;T.lie=0;T.hp=-52;T.hu=-S.H*.72;T.hx=S.hR*.45+(RM?0:Math.sin(t*9)*1.6);T.tup=.2;T.mouth=0;T.crouch=.25;a.rate=9;
    }else if(a.act==='wag'){       /* a happy wiggle on the spot */
      T.sit=0;T.lie=0;T.mouth=.9;T.tup=.8;T.tail=RM?.6:Math.sin(t*16);T.hr=RM?8:Math.sin(t*5)*12;T.lift=RM?0:Math.abs(Math.sin(t*7))*3.5;a.rate=22;T.yaw=Y(34);
    }else if(a.act==='look'){      /* stops and looks at something ahead, head to one side */
      T.sit=pos==='sit'?1:0;T.lie=0;T.hr=16;T.hp=-6;T.hx=3;T.mouth=0;T.ear=0;T.yaw=Y(8);
    }else if(a.act==='boop'){      /* its nose goes out to something ahead, twice */
      T.sit=0;T.lie=0;T.yaw=Y(6);T.mouth=0;T.tup=.6;a.rate=20;k=a.o.at();
      q=RM?1:clamp(Math.sin(t*7-.4)*1.6,0,1);if(t>a.dur-.25)q=0;T.hx=k[0]-9*(1-q);T.hu=k[1];T.hp=-4;
      k=Math.floor((t*7-.4)/(2*Math.PI));if(k>=a.n&&q>.95){a.n=k+1;if(a.o.hit)a.o.hit(k)}
    }else if(a.act==='push'){      /* its nose stays on a handle ahead and goes round with it */
      T.sit=0;T.lie=0;T.yaw=Y(6);T.mouth=0;T.tup=.8;T.tail=RM?.5:Math.sin(t*15)*.8;T.hp=-4;a.rate=24;
      if(t<a.dur-.25){k=a.o.at(t);T.hx=k[0];T.hu=k[1];if(t>.3){P.hx=k[0];P.hu=k[1];a.raw.hx=a.raw.hu=1}}
    }else if(a.act==='eat'){       /* head down to the floor, a few bites */
      T.sit=0;T.lie=0;T.hp=-58;T.hu=-S.H*.86;T.hx=S.hR*.25;a.rate=16;T.tup=.7;
      k=Math.floor(t/.28);T.mouth=RM?.3:(t/.28)%1<.5?.9:0;if(k>=a.n){a.n=k+1;if(a.o.bite)a.o.bite(k)}
      if(t>a.dur-.3){T.hp=0;T.hu=0;T.hx=0;T.mouth=.4}
    }
  }
  function ease(p){p=clamp(p,0,1);return p*p*p*(p*(p*6-15)+10)}
  return{rest:rest,draw:draw,pose:pose,speed:S.speed,rates:{yaw:8,walk:12,lie:6,sit:7,roll:9,kick:9},
    dur:{scratch:1.9,bat:1.7,roll:3,flinch:.9,cower:4,sniff:2.2,wag:1.6,look:1.6,boop:1.9,push:3,eat:1.5},
    top:function(P,a){return a.topPt||[P.x,P.y-80*P.s]},
    shadow:function(P){return[S.L*.5+S.rC+P.lie*6,S.rC*.5+P.lie*2,1-clamp(P.lift,0,20)/30]},
    S:S};
}
APP.models=APP.models||{};
APP.models.cat=make(SPEC.cat);APP.models.dog=make(SPEC.dog);
})();
