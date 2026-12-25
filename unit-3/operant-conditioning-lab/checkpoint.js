/* Operant Conditioning Lab: the cards after a level (APP.checkpoint), in the overlay panel #ovCheck.
 *   checkpoint.open(level)   shows level.cards() one by one
 * A card is { title, text: [paragraphs], q: the question, after: [paragraphs] } and one of
 *   kind: { id, add, up }     which kind of consequence was it? The choices are config.KINDS. A wrong
 *                             choice says which half is wrong (add: what was added or taken away; up:
 *                             what went up or down) and the player chooses again.
 *   ask: [{ t, why, ok }]     a "What if?": one choice, then the right one is marked and why is shown
 * after shows once the question is settled, with the button to go on. In a paragraph **words** are bold.
 * The last card ends with the next level's button.
 */
(function(){
'use strict';
var APP=window.APPSYCH_OPERANT,$=APP.$,UI=window.APPSYCH_UI,KINDS=APP.config.KINDS;
var checkpoint=(function(){
  var h=$('#cpH'),step=$('#cpStep'),body=$('#cpBody'),opts=$('#cpOpts'),fb=$('#cpFb'),more=$('#cpMore'),next=$('#cpNext'),
      cards=[],i=0,level=null,onNext=null;
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
  function rich(tag,cls,t){
    var e=el(tag,cls);
    String(t).split('**').forEach(function(s,n){if(!s)return;e.appendChild(n%2?el('strong','',s):document.createTextNode(s))});
    return e;
  }
  function verdict(ok,why){
    var v=el('p','qv');fb.textContent='';fb.hidden=false;fb.classList.toggle('bad',!ok);
    v.appendChild(UI.glyph(ok?'check':'cross'));v.appendChild(document.createTextNode(ok?' Correct':' Not quite'));
    fb.appendChild(v);if(why)fb.appendChild(rich('p','qw',why));
  }
  function off(b){b.setAttribute('aria-disabled','true')}
  function settle(c){
    [].forEach.call(opts.children,off);
    more.textContent='';more.hidden=false;c.after.forEach(function(t){more.appendChild(rich('p','',t))});
    next.parentNode.hidden=next.hidden=false;next.focus();
  }
  function choose(c,o,b){
    if(b.getAttribute('aria-disabled')==='true')return;
    if(c.kind){
      var k=c.kind,right=KINDS.filter(function(x){return x.id===k.id})[0],why=[];
      if(o.id===k.id){b.classList.add('hit');verdict(true,k.add+' '+k.up);settle(c);return}
      off(b);
      if(o.add!==right.add)why.push(k.add+' That makes it '+(right.add?'positive, not negative.':'negative, not positive.'));
      if(o.up!==right.up)why.push(k.up+' That makes it '+(right.up?'reinforcement, not punishment.':'punishment, not reinforcement.'));
      verdict(false,why.join(' ')+' Try again.');return;
    }
    if(!o.ok)b.classList.add('miss');
    c.ask.forEach(function(x,n){if(x.ok)opts.children[n].classList.add('hit')});
    verdict(o.ok,o.why);settle(c);
  }
  function show(){
    var c=cards[i],last=i===cards.length-1,nx=APP.levels.next();
    step.textContent='Level '+level.n+': '+APP.config.LEVELS[level.n-1].name;
    h.textContent=c.title;fb.hidden=more.hidden=true;fb.textContent=more.textContent='';
    body.textContent='';c.text.forEach(function(t){body.appendChild(rich('p','',t))});
    var q=el('p','cpq',c.q);q.id='cpQ';body.appendChild(q);
    opts.textContent='';opts.classList.toggle('kinds',!!c.kind);
    (c.kind?KINDS:c.ask).forEach(function(o,n){
      var b=el('button','qopt'),l=el('span','ql','ABCD'.charAt(n));b.type='button';l.setAttribute('aria-hidden','true');
      b.appendChild(l);b.appendChild(rich('span','qb',o.t||o.name));opts.appendChild(b);
      b.addEventListener('click',function(){choose(c,o,b)});
    });
    next.parentNode.hidden=next.hidden=true;
    next.textContent=last?(nx?(APP.config.LEVELS[nx-1].finale?'To the finale':'Next level'):'Play this level again'):'Continue';
    onNext=function(){
      if(!last){i++;show();return}
      var n=nx||level.n;APP.flow.close(true);APP.levels.start(n);
    };
    APP.flow.open('ovCheck');
  }
  next.addEventListener('click',function(){if(onNext)onNext()});
  return{open:function(l){level=l;cards=l.cards();i=0;show()}};
})();
APP.checkpoint=checkpoint;
})();
