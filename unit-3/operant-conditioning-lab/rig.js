/* Operant Conditioning Lab: small 3D models drawn flat on a canvas (APP.rig), so an animal can turn all
 * the way around.
 * Model units: f forward, u up, l to the model's right side; the origin is on the floor under it.
 *   rig.frame(P)   a drawing of one model. P: x, y (scene units, the origin's place), s (scale),
 *                  yaw (degrees; 0 faces right, 90 faces the viewer), roll (degrees, about the
 *                  forward axis at height rh), ink (the outline's width, scene units)
 *     pr(a)                 a model point on the scene: [x, y, depth toward the viewer]
 *     dir(a)                a model direction, the same way
 *     grp(z, soft)          a group of shapes drawn together at depth z; soft gives it its own
 *                           thin outline inside the model
 *     ell(g, c, axes, col)  an ellipsoid (three axis vectors) or a flat disc (two)
 *     ball(g, c, r, col), rod(g, a, b, width, col), poly(g, points, col, edged)
 *     box(g, c, A, B, C, cols)   a box with half-edges A, B, C; cols: its faces' colors in the
 *                           order +A, -A, +B, -B, +C, -C. Returns which of them face the viewer.
 *     draw(ctx)             the outline around the whole model, then each group back to front
 *   rig.art(name)  a color of the art palette: --a-<name> in style.css
 *   rig.v, add, mix, lerp3, norm, cross   vector helpers
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,D=Math.PI/180,PITCH=14*D,CP=Math.cos(PITCH),SP=Math.sin(PITCH),cache={},root=null;
function art(n){
  if(cache[n])return cache[n];
  root=root||getComputedStyle(document.getElementById('scene'));
  return cache[n]=root.getPropertyValue('--a-'+n).trim()||'#888';
}
function mix(a,b,t){return a+(b-a)*t}
function v(f,u,l){return[f,u,l]}
function add(a,b,k){k=k===undefined?1:k;return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]}
function lerp3(a,b,t){return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function norm(a){var n=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/n,a[1]/n,a[2]/n]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function frame(P){
  var cy=Math.cos(P.yaw*D),sy=Math.sin(P.yaw*D),ro=(P.roll||0)*D,cr=Math.cos(ro),sr=Math.sin(ro),rh=P.rh||0,s=P.s,G=[],ink=P.ink||1.2;
  function turn(a){return ro?[a[0],a[1]*cr-a[2]*sr,a[1]*sr+a[2]*cr]:a}
  function pr(a){
    if(ro)a=[a[0],rh+(a[1]-rh)*cr-a[2]*sr,(a[1]-rh)*sr+a[2]*cr];
    var x=a[0]*cy-a[2]*sy,z=a[0]*sy+a[2]*cy;return[P.x+x*s,P.y-(a[1]*CP-z*SP)*s,z*CP+a[1]*SP];
  }
  /* the model point at depth-side l that shows at the scene point X, Y (no roll) */
  function at(X,Y,l){var f=((X-P.x)/s+l*sy)/cy,z=f*sy+l*cy;return[f,((P.y-Y)/s+z*SP)/CP,l]}
  function dir(a){a=turn(a);var x=a[0]*cy-a[2]*sy,z=a[0]*sy+a[2]*cy;return[x,-(a[1]*CP-z*SP),z*CP+a[1]*SP]}
  function grp(z,soft){var g={z:z,p:[],soft:soft};G.push(g);return g}
  function ell(g,c,ax,col){
    var q=pr(c),a=0,b=0,d=0;ax.forEach(function(e){var w=dir(e);a+=w[0]*w[0];b+=w[0]*w[1];d+=w[1]*w[1]});
    var m=(a+d)/2,k=Math.sqrt((a-d)*(a-d)/4+b*b);
    g.p.push({t:0,x:q[0],y:q[1],a:Math.sqrt(m+k)*s,b:Math.sqrt(Math.max(.01,m-k))*s,r:.5*Math.atan2(2*b,a-d),c:col});
  }
  function ball(g,c,r,col){var q=pr(c);g.p.push({t:0,x:q[0],y:q[1],a:r*s,b:r*s,r:0,c:col})}
  function rod(g,a,b,w,col){var p=pr(a),q=pr(b);g.p.push({t:1,x:p[0],y:p[1],X:q[0],Y:q[1],w:w*s,c:col})}
  function poly(g,pts,col,edged){g.p.push({t:2,q:pts.map(pr),c:col,e:edged})}
  function box(g,c,A,B,C,cols){
    var ax=[A,B,C],vis=[],i,k,n,a,b,sg;
    for(i=0;i<3;i++)for(k=0;k<2;k++){
      sg=k?-1:1;n=ax[i];vis.push(dir(n)[2]*sg>.01);
      if(!vis[vis.length-1])continue;
      a=ax[(i+1)%3];b=ax[(i+2)%3];
      poly(g,[add(add(add(c,n,sg),a,1),b,1),add(add(add(c,n,sg),a,-1),b,1),add(add(add(c,n,sg),a,-1),b,-1),add(add(add(c,n,sg),a,1),b,-1)],cols[i*2+k],1);
    }
    return vis;
  }
  function path(c,p,e){
    c.beginPath();
    if(p.t===0){c.ellipse(p.x,p.y,p.a+e,p.b+e,p.r,0,7);c.fill()}
    else if(p.t===1){c.lineWidth=p.w+2*e;c.moveTo(p.x,p.y);c.lineTo(p.X+.01,p.Y);c.stroke()}
    else{p.q.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])});c.closePath();c.fill();c.lineWidth=.6*s+2*e;c.stroke()}
  }
  function draw(c){
    var INK=art('ink');
    c.lineCap='round';c.lineJoin='round';
    G.sort(function(a,b){return a.z-b.z});
    c.fillStyle=c.strokeStyle=INK;G.forEach(function(g){g.p.forEach(function(p){path(c,p,ink)})});
    G.forEach(function(g){
      if(g.soft){c.fillStyle=c.strokeStyle=INK;g.p.forEach(function(p){path(c,p,ink*.45)})}
      g.p.forEach(function(p){
        c.fillStyle=c.strokeStyle=p.c;path(c,p,0);
        if(p.e){c.strokeStyle=INK;c.lineWidth=ink*.7;c.beginPath();p.q.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])});c.closePath();c.stroke()}
      });
    });
  }
  return{pr:pr,at:at,dir:dir,grp:grp,ell:ell,ball:ball,rod:rod,poly:poly,box:box,draw:draw,cy:cy,sy:sy};
}
APP.rig={frame:frame,art:art,v:v,add:add,mix:mix,lerp3:lerp3,norm:norm,cross:cross,D:D};
})();
