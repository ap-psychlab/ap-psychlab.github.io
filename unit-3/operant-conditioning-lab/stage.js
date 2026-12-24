/* Operant Conditioning Lab: the canvas over the scene (APP.stage): the four animals, and whatever a level
 * draws with them.
 *   stage.draw()               one frame: the level's things behind the animals, the animals, the
 *                              level's things in front (a level's draw(ctx, front))
 *                              (level.draw(ctx, front)), then the bench and the hand on a canvas of
 *                              their own, over the meters
 *   stage.hold(name, on)       an animal holds a station down, or lets go. name: buttonPressed,
 *                              wirePower, crankTurn or seesawPressed
 *   stage.release()            every station let go, and the wire has power
 *   stage.home(id)             the animal back in its place, at rest
 *   stage.homeAll(awake)       all four; awake: { id: true } for the ones that are up
 *   stage.click(on)            the switch's "Click!"
 *   stage.grain(c, x, y)       a grain of seed
 * The canvas is drawn in scene units: it follows the view.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,CFG=APP.config,crew=APP.crew,view=APP.view,machine=APP.machine,art=APP.rig.art;
var cv=$('#cv'),c=cv.getContext('2d'),cv2=$('#cv2'),c2=cv2.getContext('2d'),id;
for(id in CFG.CREW)crew.add(id,APP.models[id],CFG.CREW[id]);
function home(id){var a=crew.get(id),o=CFG.CREW[id];a.put(o.x,o.y,o.face);a.posture=o.posture;a.alarm=false;a.mood='calm';a.scared=false;a.look=null;a.shut=false;a.box=null;a.reach=null;a.floor=undefined;a.P.roll=0;return a}
function draw(){
  var d=Math.min(3,window.devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d),b=view.box(),l=APP.levels&&APP.levels.level();
  if(!w||!h)return;
  [[cv,c],[cv2,c2]].forEach(function(q){
    if(q[0].width!==w||q[0].height!==h){q[0].width=w;q[0].height=h}
    q[1].setTransform(w/b.w,0,0,w/b.w,-b.x*w/b.w,-b.y*w/b.w);q[1].clearRect(b.x-9,b.y-9,b.w+18,b.h+18);
  });
  if(l&&l.draw)l.draw(c,false);
  crew.draw(c);
  if(l&&l.draw)l.draw(c,true);
  if(l){APP.hand.bench(c2);APP.hand.draw(c2)}
}
APP.stage={
  draw:draw,home:home,
  homeAll:function(awake){crew.each(function(a){home(a.id).sleep(!(awake&&awake[a.id]))})},
  hold:function(name,on){APP.held[name]=!!on;machine.catEvent(name,!!on)},
  release:function(){['buttonPressed','crankTurn','seesawPressed'].forEach(function(n){if(APP.held[n]){APP.held[n]=false;machine.catEvent(n,false)}});APP.held.wirePower=true;machine.catEvent('wirePower',true)},
  click:function(on){$('#clickTxt').classList.toggle('on',!!on)},
  grain:function(c,x,y){c.fillStyle=art('grain');c.strokeStyle=art('grain-dk');c.lineWidth=.5;c.beginPath();c.arc(x,y,1.7,0,7);c.fill();c.stroke()}
};
})();
