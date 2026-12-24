/* Sangeet Corner · life in the sky above the shop (sits in the daynight sky layer, behind the sign).
   1 shooting star - evening/night/late, every 25-50 s a star streaks across; a soft chime if the
                     visitor has already interacted with the page (browsers block sound before that)
   2 kites         - afternoon and evening, three kites bob and tug on strings that run down to the rooftops
   3 plane         - every 70-140 s a plane crosses high up; red/green navigation lights and a white
                     strobe blink at night, a small silhouette by day
   4 clouds        - slow clouds drift across all day and night; the moon dims while one passes in front
   Test helpers: SC_SKY.star(), SC_SKY.plane().  Reduced motion: still kites and clouds, no star or plane. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg=document.getElementById('sceneSvg'),scene=document.getElementById('scene');if(!svg||!scene)return;
const moon=document.getElementById('dn-moon');
const NS='http://www.w3.org/2000/svg';
const mk=(h,cls)=>{const g=document.createElementNS(NS,'g');if(cls)g.setAttribute('class',cls);g.innerHTML=h;return g};
const dn=()=>scene.dataset.dn||'night',dark=()=>/evening|night|late/.test(dn());
const skyLayer=moon?moon.parentNode:svg;
const after=(ref,el)=>ref&&ref.parentNode?ref.parentNode.insertBefore(el,ref.nextSibling):skyLayer.appendChild(el);

const css=document.createElement('style');css.textContent=`
.sky-kites{opacity:0;transition:opacity 2s}
[data-dn=afternoon] .sky-kites,[data-dn=evening] .sky-kites{opacity:1}
.sky-kite{transform-box:fill-box;transform-origin:50% 100%;animation:skyBob 4.5s ease-in-out infinite alternate}
.sky-tail{animation:skyTail 1.6s ease-in-out infinite alternate}
@keyframes skyBob{0%{transform:translate(0,0) rotate(-6deg)}50%{transform:translate(6px,-5px) rotate(4deg)}100%{transform:translate(-4px,3px) rotate(-2deg)}}
@keyframes skyTail{from{transform:skewX(-12deg)}to{transform:skewX(12deg)}}
.sky-cloud{animation:skyDrift linear infinite}
@keyframes skyDrift{from{transform:translateX(-260px)}to{transform:translateX(1460px)}}
.sky-c{opacity:.5;transition:fill 2s}
[data-dn=evening] .sky-c{fill:#c98aa0}[data-dn=night] .sky-c,[data-dn=late] .sky-c{fill:#3a1a2a;opacity:.85}
[data-dn=morning] .sky-c,[data-dn=afternoon] .sky-c{fill:#fff7ee;opacity:.75}
#dn-moon{transition:filter 1.2s}
.sky-blink{animation:skyBlink 1.2s steps(1) infinite}
.sky-strobe{animation:skyStrobe 1.5s steps(1) infinite}
@keyframes skyBlink{0%{opacity:1}50%{opacity:.15}}
@keyframes skyStrobe{0%,8%{opacity:1}9%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.sky-kite,.sky-tail,.sky-cloud{animation:none}}
`;document.head.appendChild(css);

/* ---------- 4 clouds (in front of the moon) ---------- */
const cloud=(w,c)=>`<g class="sky-c" fill="${c||'#fff7ee'}"><ellipse cx="${w*.5}" cy="14" rx="${w*.5}" ry="10"/><ellipse cx="${w*.32}" cy="8" rx="${w*.22}" ry="10"/><ellipse cx="${w*.62}" cy="6" rx="${w*.26}" ry="12"/></g>`;
const CL=[[110,14,95,-10],[150,40,130,-70],[90,24,110,-40]]; // width, y, seconds, start offset (s)
const clouds=mk(CL.map(([w,y,dur,off])=>`<g transform="translate(0 ${y})"><g class="sky-cloud" style="animation-duration:${dur}s;animation-delay:${off}s">${cloud(w)}</g></g>`).join(''),'sky-clouds');
after(moon,clouds);
if(RM)clouds.querySelectorAll('.sky-cloud').forEach((c,i)=>c.style.transform=`translateX(${[200,640,980][i]}px)`);
// dim the moon while a cloud covers it (moon centre 860,42)
if(moon&&!RM)setInterval(()=>{let cover=0;const mb=moon.getBoundingClientRect();if(!mb.width)return;
 const mx=mb.left+mb.width/2,my=mb.top+mb.height/2;
 clouds.querySelectorAll('.sky-cloud').forEach(c=>{const b=c.getBoundingClientRect();
  if(mx>b.left&&mx<b.right&&my>b.top-6&&my<b.bottom+6)cover=Math.max(cover,1-Math.abs(mx-(b.left+b.right)/2)/(b.width/2))});
 moon.style.filter=cover>.02?`brightness(${(1-.55*cover).toFixed(2)})`:''},400);

/* ---------- 2 kites ---------- */
const kite=(x,y,c1,c2,sx,sy,d)=>`<path d="M${x} ${y+16} Q ${(x+sx)/2+30} ${(y+sy)/2+30} ${sx} ${sy}" stroke="#f7e8c6" stroke-opacity=".45" stroke-width=".8" fill="none"/>
 <g transform="translate(${x} ${y})"><g class="sky-kite" style="animation-delay:${d}s">
  <path d="M0 -14 L11 0 L0 16 L-11 0 Z" fill="${c1}"/><path d="M0 -14 L11 0 L0 0 Z" fill="${c2}"/><path d="M0 -14 V16 M-11 0 H11" stroke="#3a1608" stroke-width=".7"/>
  <g class="sky-tail" style="transform-origin:0 16px"><path d="M0 16 q4 6 0 12 q-4 6 0 12" stroke="${c2}" stroke-width="1.4" fill="none"/>
  <path d="M-3 24 l3 -2 l3 2 l-3 2z M-3 36 l3 -2 l3 2 l-3 2z" fill="${c1}"/></g></g></g>`;
skyLayer.appendChild(mk(kite(360,34,'#ff3d7f','#ffb627',150,150,0)+kite(560,20,'#18a058','#ffe2b0',300,170,-1.4)+kite(1010,40,'#ffb627','#c2185b',1160,160,-2.6),'sky-kites'));

/* ---------- 1 shooting star ---------- */
let actx=null,touched=false;
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,()=>{touched=true},{once:true,passive:true}));
function chime(){if(!touched||document.hidden)return;try{
 actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;
 [1568,2093].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.035,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+1.4);
  o.connect(g).connect(actx.destination);o.start(t+i*.09);o.stop(t+i*.09+1.5)})}catch(e){}}
function star(){if(RM)return;const x0=300+Math.random()*520,y0=6+Math.random()*16,len=90+Math.random()*60,dx=len*.92,dy=len*.38;
 const g=mk(`<defs><linearGradient id="skyStarG" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <line x1="${x0}" y1="${y0}" x2="${x0-40}" y2="${y0-16}" stroke="url(#skyStarG)" stroke-width="1.8" stroke-linecap="round"/><circle cx="${x0}" cy="${y0}" r="1.8" fill="#fff"/>`,'sky-star');
 after(moon,g);
 g.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:900,easing:'ease-in'}).onfinish=()=>g.remove();
 chime()}
(function loop(){setTimeout(()=>{if(dark()&&!document.hidden)star();loop()},25000+Math.random()*25000)})();

/* ---------- 3 plane ---------- */
let flying=false;
function plane(){if(RM||flying)return;flying=true;const night=dark(),y=10+Math.random()*14,ltr=Math.random()<.5,dur=16000+Math.random()*6000;
 const body=`<path d="M-14 0 L12 0 Q16 0 16 1.6 Q16 3 12 3 L-12 3 Z" fill="${night?'#2a0b16':'#5a4a58'}"/>
  <path d="M-2 1 L-9 -6 L-5 -6 L4 1 Z M-2 2.5 L-7 7 L-4 7 L3 2.5 Z" fill="${night?'#2a0b16':'#5a4a58'}"/><path d="M-14 0 L-17 -5 L-13 -5 L-10 0 Z" fill="${night?'#2a0b16':'#5a4a58'}"/>
  <circle class="sky-blink" cx="-7" cy="-6" r="1.3" fill="#ff3b3b"/><circle class="sky-blink" cx="-6" cy="7" r="1.3" fill="#3bff7a" style="animation-delay:-.6s"/>
  <circle class="sky-strobe" cx="-16" cy="-5" r="1.6" fill="#fff"/>${night?'<circle cx="16" cy="1.5" r="5" fill="#fff6d8" opacity=".12"/>':''}`;
 const g=mk(`<g transform="${ltr?'':'scale(-1 1)'}">${body}</g>`,'sky-plane');after(clouds,g);
 const [a,b]=ltr?[-150,1350]:[1350,-150];
 g.animate([{transform:`translate(${a}px,${y}px)`},{transform:`translate(${b}px,${y-6}px)`}],{duration:dur,easing:'linear'}).onfinish=()=>{g.remove();flying=false}}
(function loop(){setTimeout(()=>{if(!document.hidden)plane();loop()},70000+Math.random()*70000)})();
setTimeout(()=>{if(!document.hidden)plane()},12000);

window.SC_SKY={star,plane};
})();
