/* Condition the Cat: the cards after a level (APP.checkpoint), in the overlay panel #ovCheck.
 *   checkpoint.open(level, ctx)   shows level.cards(ctx) one by one
 * A card is { title, text: [paragraphs], next: the button's words }. In a paragraph **words** are
 * bold and {cat} is the cat's name.
 *   With ask: [{ t, why, ok }] it's a prediction: choosing an answer closes the card, plays the
 *   level's whatIf in the scene, and opens the next card, which starts with the verdict on the
 *   choice (its why) and can play the scene again.
 * The last card ends with the next level's button.
 */
(function(){
'use strict';
var APP=window.APPSYCH_CAT,$=APP.$,UI=window.APPSYCH_UI;
var checkpoint=(function(){
  var h=$('#cpH'),step=$('#cpStep'),body=$('#cpBody'),opts=$('#cpOpts'),fb=$('#cpFb'),next=$('#cpNext'),again=$('#cpAgain'),
      cards=[],i=0,level=null,pick=null,onNext=null,onAgain=null;
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
  function rich(tag,cls,t){
    var e=el(tag,cls);
    APP.coach.fill(t).split('**').forEach(function(s,n){if(!s)return;e.appendChild(n%2?el('strong','',s):document.createTextNode(s))});
    return e;
  }
  function verdict(p){
    fb.textContent='';fb.hidden=!p;if(!p)return;
    fb.classList.toggle('bad',!p.ok);
    var v=el('p','qv');v.appendChild(UI.glyph(p.ok?'check':'cross'));v.appendChild(document.createTextNode(p.ok?' Correct':' Not quite'));
    fb.appendChild(v);fb.appendChild(rich('p','qy','You said: '+p.t));fb.appendChild(rich('p','qw',p.why));
  }
  function ask(c){
    opts.textContent='';opts.hidden=!c.ask;
    (c.ask||[]).forEach(function(o,n){
      var b=el('button','qopt'),l=el('span','ql','ABC'.charAt(n));b.type='button';l.setAttribute('aria-hidden','true');
      b.appendChild(l);b.appendChild(rich('span','qb',o.t));opts.appendChild(b);
      b.addEventListener('click',function(){pick=o;play()});
    });
  }
  /* the card makes way for the scene, then the next card comes in */
  function play(){
    APP.flow.close(true);
    APP.levels.act(function(){i=Math.min(i+1,cards.length-1);show()});
  }
  function show(){
    var c=cards[i],last=i===cards.length-1,nx=APP.levels.next();
    step.textContent='Level '+level.n;
    h.textContent=APP.coach.fill(c.title);
    verdict(last?pick:null);
    body.textContent='';c.text.forEach(function(t){body.appendChild(rich('p','',t))});
    if(last&&!nx)body.appendChild(el('p','hint','That’s the only level so far. More are on the way.'));
    ask(c);
    next.parentNode.hidden=next.hidden=!!c.ask;again.hidden=!(last&&pick);
    next.textContent=last?(nx?'Next level':'Play this level again'):(c.next||'Continue');
    onNext=function(){
      if(!last){i++;show();return}
      var n=nx||level.n;APP.flow.close(true);APP.levels.start(n);
    };
    onAgain=function(){i--;play()};
    APP.flow.open('ovCheck');
  }
  next.addEventListener('click',function(){if(onNext)onNext()});
  again.addEventListener('click',function(){if(onAgain)onAgain()});
  return{open:function(l,ctx){level=l;cards=l.cards(ctx);i=0;pick=null;show()}};
})();
APP.checkpoint=checkpoint;
})();
