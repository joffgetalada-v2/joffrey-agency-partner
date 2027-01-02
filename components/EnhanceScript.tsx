import { scriptTagNotice } from '@/content/notice';

// A few kilobytes of plain JavaScript, inlined at the end of <body>, for the
// scroll effects. No library and no scroll-jacking: the page scrolls natively
// and this only reads where it is.
//
// - Reveals: each [data-reveal] element shows once, as it comes into view
//   (IntersectionObserver). Elements that arrive together are staggered (--d),
//   and split headings get their line numbers (--l) just before they show.
// - Scroll engine: positions are measured on load, on resize and when the
//   page's size changes; on scroll each frame reads only window.scrollY and
//   writes a few attributes, classes and transforms. It drives the header
//   (night or light theme, "Send me a ticket"), the reading-progress bar where
//   CSS scroll timelines aren't supported, the globe journey's region in
//   focus, the How it works scenes (--p), the pinned Recent work gallery and,
//   on touch screens, the Services tile nearest the middle of the screen. It
//   also checks that every offer card fits a phone's screen before they stack.
// - Clicks: the Services example buttons and the FAQ's height animation.
//
// It runs before hydration and never changes text content. Every element it
// touches carries suppressHydrationWarning. With reduced motion everything
// shows at once in its final state: no pinning, no scrubbing, no tiles
// opening by themselves.

// Runs in <head>, before the first paint: marks that JavaScript is on, and from
// the day Shopify stops script tags (midnight where the visitor is) switches the
// notice under the header to its second text.
const [year, month, day] = scriptTagNotice.changesOn.split('-').map(Number);
const HEAD_SCRIPT = `(function(c){c.add('js');if(new Date()>=new Date(${year},${month - 1},${day}))c.add('script-tags-stopped')})(document.documentElement.classList)`;

const ENHANCE_SCRIPT = `(function(){
var d=document,w=window,root=d.documentElement;
function mq(q){return !!(w.matchMedia&&w.matchMedia(q).matches);}
var reduce=mq('(prefers-reduced-motion: reduce)');
var touch=mq('(hover: none) and (pointer: coarse)');
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function top(el){var t=0;while(el){t+=el.offsetTop;el=el.offsetParent;}return t;}
function all(s,r){return [].slice.call((r||d).querySelectorAll(s));}

/* ---- Reveals ---- */
function lines(h){var ws=h.querySelectorAll('.w'),last=null,l=-1;for(var i=0;i<ws.length;i++){var t=ws[i].offsetTop;if(last===null||t>last+4){l++;last=t;}ws[i].style.setProperty('--l',l);}}
function show(el,k){all('[data-split]',el).forEach(lines);if(k)el.style.setProperty('--d',k);el.classList.add('is-in');}
var reveals=all('[data-reveal]'),io=null;
if(reduce||!('IntersectionObserver' in w)){reveals.forEach(function(el){el.classList.add('is-in');});}
else{io=new IntersectionObserver(function(es){var batch=[];es.forEach(function(e){var above=e.boundingClientRect.bottom<0;if(e.isIntersecting||above){io.unobserve(e.target);batch.push({el:e.target,r:e.boundingClientRect,now:e.isIntersecting&&!above});}});
batch.sort(function(a,b){return (a.r.top-b.r.top)||(a.r.left-b.r.left);});var k=0;batch.forEach(function(b){show(b.el,b.now?Math.min(k++,6):0);});},{rootMargin:'0px 0px -8% 0px'});
reveals.forEach(function(el){io.observe(el);});}
/* At the very bottom nothing more can scroll in: show whatever is left. */
function revealRest(){var k=0;reveals.forEach(function(el){if(!el.classList.contains('is-in'))show(el,Math.min(k++,6));});io.disconnect();io=null;}

/* ---- Elements ---- */
var header=d.querySelector('.site-header');
var bar=d.querySelector('.progress-bar');
var cssProgress=!!(w.CSS&&CSS.supports&&CSS.supports('animation-timeline: scroll()'));
var nights=all('[data-hero], .cta.night, .site-footer');
var heroActions=d.querySelector('.hero-actions');
var journey=d.querySelector('[data-journey]');
var jSticky=journey&&journey.querySelector('.journey-sticky');
var panels=journey?all('[data-region-panel]',journey):[];
var story=d.querySelector('[data-story]');
var stage=story&&story.querySelector('.story-stage');
var steps=story?all('[data-story-step]',story):[];
var scenes=stage?all('.scene',stage):[];
var gal=d.querySelector('[data-gallery]');
var gSticky=gal&&gal.querySelector('.gallery-sticky');
var track=gal&&gal.querySelector('.gallery-track');
var tiles=all('.tile');
var offers=d.querySelector('.offers');
var cards=offers?all('.offer',offers):[];

var M={vh:0,hh:64,max:1,nights:[],ctaAt:0};
var J={on:false,at:[],region:null};
var S={on:false,start:0,len:1,step:-1,ps:[],P:''};
var G={on:false,start:0,scroll:1,travel:0,x:null};
var T={on:false,c:[],open:null,user:false};
var RATIO=2;

function setRegion(r){J.region=r;if(r)journey.setAttribute('data-region',r);else journey.removeAttribute('data-region');try{d.dispatchEvent(new CustomEvent('journey:region'));}catch(e){}}
function setTile(t,open){t.setAttribute('data-open',open?'true':'false');var b=t.querySelector('.tile-toggle');if(b)b.setAttribute('aria-expanded',open?'true':'false');}

function measureGallery(){
if(!gal||!track)return;
var want=!reduce&&mq('(min-width: 1024px) and (min-height: 700px)');
if(want)gal.setAttribute('data-pinned','');else gal.removeAttribute('data-pinned');
gal.style.height='';track.style.transform='';G.x=null;G.on=false;
if(!want)return;
var st=parseFloat(w.getComputedStyle(gSticky).top)||0;
var travel=Math.max(0,track.scrollWidth-gSticky.clientWidth);
if(gSticky.offsetHeight+st>M.vh||travel<40){gal.removeAttribute('data-pinned');return;}
G.on=true;G.travel=travel;G.scroll=Math.round(travel/RATIO);
gal.style.height=(gSticky.offsetHeight+G.scroll)+'px';
G.start=top(gal)-st;
}

function measure(){
M.vh=w.innerHeight;M.hh=header?header.offsetHeight:64;
measureGallery();
M.nights=nights.map(function(n){var t=top(n);return [t,t+n.offsetHeight];});
M.ctaAt=heroActions?top(heroActions)+heroActions.offsetHeight-M.hh:0;
M.max=Math.max(1,root.scrollHeight-M.vh);
/* Journey: a panel takes focus once its top is 16rem above the bottom of the
   screen (about one panel's height, so it is nearly all in view); if the last
   one would only get there after the globe lets go, the points are squeezed
   so every region gets its turn while the globe is pinned. */
J.on=!!jSticky&&!reduce&&w.getComputedStyle(jSticky).position==='sticky';
if(J.on&&panels.length){var rem=parseFloat(w.getComputedStyle(root).fontSize)||16;var L=Math.max(M.vh*0.5,M.vh-16*rem);var at=panels.map(function(p){return top(p)-L;});
var release=top(jSticky.parentNode)+jSticky.parentNode.offsetHeight-M.vh-40;var a0=at[0],an=at[at.length-1];
if(an>release&&release>a0+90){at=at.map(function(a){return a0+(a-a0)*(release-a0)/(an-a0);});}J.at=at;}
else if(journey&&J.region!==null)setRegion(null);
/* How it works: the story's progress P runs over the scroll range in which
   the stage is pinned; each step gets an equal share. */
S.on=!!stage&&w.getComputedStyle(stage).position==='sticky';
if(S.on){var gTop=top(stage.parentNode);var stTop=parseFloat(w.getComputedStyle(stage).top)||0;S.start=gTop-stTop;S.len=Math.max(1,stage.parentNode.offsetHeight-stage.offsetHeight);}
else if(stage){stage.style.removeProperty('--P');scenes.forEach(function(sc,j){sc.style.removeProperty('--p');S.ps[j]=null;});S.P='';}
/* Services on touch screens: the tile nearest the middle of the screen shows its example. */
T.on=touch&&!reduce&&!T.user&&tiles.length>0;
if(T.on)T.c=tiles.map(function(t){return top(t)+t.offsetHeight/2;});
/* Phones: the offer cards stack. If one is taller than the screen, the next would
   cover its button before it was ever seen, so they make a plain list instead. */
if(offers)offers.classList.toggle('is-list',cards.some(function(c){return c.offsetHeight+(parseFloat(w.getComputedStyle(c).top)||0)>M.vh;}));
update(true);
}

var lastY=-1;
function update(force){
var y=w.scrollY||w.pageYOffset||0;if(!force&&y===lastY)return;lastY=y;
if(io&&y>=M.max-2&&y>0)revealRest();
if(header){var mid=y+M.hh/2,night=false;for(var i=0;i<M.nights.length;i++){if(M.nights[i][0]<=mid&&M.nights[i][1]>=mid){night=true;break;}}
var th=night?'night':'light';if(header.getAttribute('data-theme')!==th)header.setAttribute('data-theme',th);
var cta=y>M.ctaAt?'on':'off';if(header.getAttribute('data-cta')!==cta&&!header.contains(d.activeElement))header.setAttribute('data-cta',cta);}
if(bar&&!cssProgress&&!reduce)bar.style.transform='scaleX('+clamp(y/M.max,0,1).toFixed(4)+')';
if(J.on){var r=null;for(var j=0;j<J.at.length;j++){if(y>=J.at[j])r=panels[j].getAttribute('data-region-panel');}if(r!==J.region)setRegion(r);}
if(S.on){var n=steps.length,P=clamp((y-S.start)/S.len,0,1),a=Math.min(n-1,Math.floor(P*n));
if(a!==S.step){S.step=a;story.setAttribute('data-step',String(a));steps.forEach(function(s,k){s.classList.toggle('is-active',k===a);});}
var Ps=P.toFixed(3);if(Ps!==S.P){S.P=Ps;stage.style.setProperty('--P',Ps);}
/* The first scene starts acting while the stage scrolls in, so it is never seen empty. */
scenes.forEach(function(sc,k){var p=k<a?1:k>a?0:k===0?clamp((y-S.start+M.vh*0.5)/(M.vh*0.5+0.85*S.len/n),0,1):clamp((P*n-a)/0.85,0,1);var v=p.toFixed(3);if(S.ps[k]!==v){S.ps[k]=v;sc.style.setProperty('--p',v);}});}
if(G.on){var x=-Math.round(clamp((y-G.start)/G.scroll,0,1)*G.travel);if(x!==G.x){G.x=x;track.style.transform='translate3d('+x+'px,0,0)';}}
if(T.on){var c=y+M.vh/2,best=null,bd=M.vh*0.22;for(var t=0;t<T.c.length;t++){var dd=Math.abs(T.c[t]-c);if(dd<bd){bd=dd;best=tiles[t];}}
if(best!==T.open){if(T.open)setTile(T.open,false);if(best)setTile(best,true);T.open=best;}}
}

var queued=false;
function onScroll(){if(queued)return;queued=true;w.requestAnimationFrame(function(){queued=false;update(false);});}
var mt=0;function remeasure(){w.clearTimeout(mt);mt=w.setTimeout(measure,120);}
measure();
w.addEventListener('scroll',onScroll,{passive:true});
w.addEventListener('resize',remeasure,{passive:true});
w.addEventListener('load',remeasure);
if('ResizeObserver' in w){new ResizeObserver(remeasure).observe(d.body);}
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(remeasure);

/* Keyboard in the pinned gallery: bring a focused card that is off to the side into view. */
if(gal)gal.addEventListener('focusin',function(e){if(!G.on||!e.target.closest)return;var card=e.target.closest('.work-card');if(!card)return;
var cr=card.getBoundingClientRect();if(cr.left>=0&&cr.right<=w.innerWidth)return;
var want=clamp(card.offsetLeft-(gSticky.clientWidth-card.offsetWidth)/2,0,G.travel);w.scrollTo({top:Math.round(G.start+want/G.travel*G.scroll),behavior:'instant'});});

/* Clicks: Services examples and the FAQ. */
d.addEventListener('click',function(e){if(!e.target.closest)return;
var b=e.target.closest('.tile-toggle');
if(b){var t=b.closest('.tile');if(!t)return;var open=t.getAttribute('data-open')!=='true';if(T.on||T.open){T.on=false;T.user=true;if(T.open&&T.open!==t)setTile(T.open,false);T.open=null;}setTile(t,open);return;}
var s=e.target.closest('.faq-item > summary');if(!s||reduce)return;var det=s.parentNode,body=det.querySelector('.faq-body');if(!body||!body.animate)return;
/* A second click while it moves turns it round from where it is. */
e.preventDefault();var opening=det._dir?det._dir==='close':!det.open;
var from=det.open?body.offsetHeight:0,fromPad=det.open?w.getComputedStyle(body).paddingBottom:'0px';
if(det._a){det._a.onfinish=null;det._a.cancel();}
det.open=true;var full=body.offsetHeight,pad=w.getComputedStyle(body).paddingBottom;det._dir=opening?'open':'close';det.classList.add('is-animating');
/* The bottom padding moves with the height, so nothing is left to jump at either end. */
var an=body.animate([{height:from+'px',paddingBottom:fromPad,opacity:opening?0:1},{height:(opening?full:0)+'px',paddingBottom:opening?pad:'0px',opacity:opening?1:0}],{duration:opening?320:260,easing:opening?'cubic-bezier(.2,0,0,1)':'cubic-bezier(.4,0,.2,1)'});
det._a=an;an.onfinish=function(){det._a=null;det._dir=null;det.classList.remove('is-animating');if(!opening)det.open=false;};
});
})();`;

export function HeadScript() {
  return <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />;
}

export function EnhanceScript() {
  return <script dangerouslySetInnerHTML={{ __html: ENHANCE_SCRIPT }} />;
}
