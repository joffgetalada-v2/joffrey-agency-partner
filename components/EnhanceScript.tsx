// A few kilobytes of plain JavaScript, inlined at the end of <body>, for
// effects that don't need React: reveal-on-scroll, the header switching
// between the night and light themes, and the active step of the scroll
// story. It runs before hydration and never changes text content. Every
// element it touches (data-reveal, the story, the header) carries
// suppressHydrationWarning, because the classes and data attributes it sets
// can differ from the server HTML by the time React hydrates.

const HEAD_SCRIPT = `document.documentElement.classList.add('js')`;

const ENHANCE_SCRIPT = `(function(){
var d=document,w=window;
var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
var reveals=[].slice.call(d.querySelectorAll('[data-reveal]'));
if(reduce||!('IntersectionObserver' in w)){reveals.forEach(function(el){el.classList.add('is-in')});}
else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
reveals.forEach(function(el){io.observe(el)});}
var header=d.querySelector('.site-header');
var nights=[].slice.call(d.querySelectorAll('[data-hero], .cta.night, .site-footer'));
var story=d.querySelector('[data-story]');
var steps=story?[].slice.call(story.querySelectorAll('[data-story-step]')):[];
var stage=story?story.querySelector('.story-stage'):null;
var pinned=false;
function measure(){pinned=!!stage&&w.getComputedStyle(stage).display!=='none';}
function update(){
if(header){var mid=(header.offsetHeight||64)/2;var on=nights.some(function(n){var r=n.getBoundingClientRect();return r.top<=mid&&r.bottom>=mid;});var t=on?'night':'light';if(header.getAttribute('data-theme')!==t)header.setAttribute('data-theme',t);}
if(story&&steps.length&&pinned){var vh=w.innerHeight;var line=vh*0.5;
if(w.innerWidth<900){var sr=stage.getBoundingClientRect();line=sr.bottom+(vh-sr.bottom)*0.42;}
var active=0;for(var i=0;i<steps.length;i++){if(steps[i].getBoundingClientRect().top<line)active=i;}
var a=String(active);if(story.getAttribute('data-step')!==a){story.setAttribute('data-step',a);steps.forEach(function(s,j){s.classList.toggle('is-active',j===active)});}}
}
var queued=false;
function onScroll(){if(queued)return;queued=true;w.requestAnimationFrame(function(){queued=false;update();});}
measure();update();
w.addEventListener('scroll',onScroll,{passive:true});
w.addEventListener('resize',function(){measure();onScroll();},{passive:true});
})();`;

export function HeadScript() {
  return <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />;
}

export function EnhanceScript() {
  return <script dangerouslySetInnerHTML={{ __html: ENHANCE_SCRIPT }} />;
}
