/* Sangeet Corner · motion touches inside the existing shop scene.
   Ideas adapted from React Bits (reactbits.dev, MIT + Commons Clause),
   rebuilt in plain JS because the site has no React:
   1 LightRays  - warm rays from the awning bulbs with drifting dust (evening/night)
   2 notes      - small musical notes float up from the radio while a song plays
   3 sign       - the shop sign flickers like an old tube light, and on thunder
   4 RotatingText - an A-frame board by the shop cycles its lines
   Everything is skipped or softened with prefers-reduced-motion. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SC=window.SC||{};const on=(n,f)=>SC.on&&SC.on(n,f);
const svg=document.getElementById('sceneSvg'),scene=document.getElementById('scene');
if(!svg)return;
const NS='http://www.w3.org/2000/svg';
const mk=h=>{const g=document.createElementNS(NS,'g');g.innerHTML=h;return g};

/* ---------- shared styles ---------- */
const css=document.createElement('style');css.textContent=`
.mo-rays{mix-blend-mode:screen;pointer-events:none;opacity:0;transition:opacity 2s}
[data-dn=evening] .mo-rays,[data-dn=night] .mo-rays{opacity:1}
.mo-ray{animation:moRay 7s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
@keyframes moRay{0%,100%{opacity:.55;transform:skewX(-2deg)}50%{opacity:1;transform:skewX(2deg)}}
.mo-dust{animation:moDust linear infinite}
@keyframes moDust{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}85%{opacity:.7}100%{transform:translate(var(--dx),110px);opacity:0}}
.radio{position:relative}
.mo-note{position:absolute;pointer-events:none;color:#fff4d6;font-size:24px;font-weight:700;text-shadow:0 0 3px #3a1608,0 0 10px #ff3d7f;animation:moNote 3.2s ease-out forwards;z-index:3}
@keyframes moNote{0%{transform:translate(0,0) rotate(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),-120px) rotate(var(--r)) scale(1.1);opacity:0}}
.mo-board text{font-family:'Yatra One',serif}
.mo-ln{transition:transform .5s cubic-bezier(.3,1.3,.5,1),opacity .4s}
@media(prefers-reduced-motion:reduce){.mo-ray,.mo-dust,.mo-note{animation:none!important}}
`;document.head.appendChild(css);

const counter=svg.querySelector('rect[fill="url(#wood)"]');

/* ---------- 1 light rays + dust ---------- */
(function(){
 const xs=[300,480,720,900];
 let h=`<defs><linearGradient id="moRayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb627" stop-opacity="0"/></linearGradient></defs><g class="mo-rays">`;
 xs.forEach((x,i)=>{h+=`<path class="mo-ray" style="animation-delay:${-i*1.7}s" d="M${x-6} 205 L${x+6} 205 L${x+70} 330 L${x-70} 330 Z" fill="url(#moRayG)"/>`;
  for(let k=0;k<5;k++){const dx=(Math.random()*30-15).toFixed(0),dur=(6+Math.random()*6).toFixed(1),del=(-Math.random()*10).toFixed(1);
   h+=`<circle class="mo-dust" style="--dx:${dx}px;animation-duration:${dur}s;animation-delay:${del}s" cx="${x+Math.random()*60-30}" cy="215" r="${(Math.random()*1.2+.6).toFixed(1)}" fill="#ffe7b0"/>`}});
 h+='</g>';
 const g=mk(h);if(counter)counter.before(g);else svg.appendChild(g);
})();

/* ---------- 2 musical notes from the radio ---------- */
(function(){
 window.SC_MOTION_NOTES=()=>{};
 const radio=document.querySelector('.radio');if(!radio||RM)return;
 const glyph=['♪','♫','♩','♬'];let timer=null;
 function puff(){const s=document.createElement('span');s.className='mo-note';s.textContent=glyph[Math.random()*4|0];
  s.style.left=(20+Math.random()*60)+'%';s.style.top='0';s.style.setProperty('--dx',(Math.random()*60-30)+'px');s.style.setProperty('--r',(Math.random()*40-20)+'deg');
  radio.appendChild(s);setTimeout(()=>s.remove(),3300)}
 function set(p){if(p&&!timer){puff();timer=setInterval(puff,900)}if(!p&&timer){clearInterval(timer);timer=null}}
 on('state',s=>set(s===1));
 window.SC_MOTION_NOTES=set;
})();

/* ---------- 3 sign flicker ---------- */
(function(){
 const sign=[...svg.querySelectorAll('text')].find(t=>/Cassette/.test(t.textContent));if(!sign)return;
 function flick(strong){const seq=strong?[[0,.15],[70,1],[140,.3],[200,.9],[300,.2],[380,1]]:[[0,.4],[80,1],[150,.55],[230,1]];
  seq.forEach(([t,o])=>setTimeout(()=>sign.style.opacity=o,t))}
 if(!RM){(function loop(){setTimeout(()=>{flick(false);loop()},9000+Math.random()*14000)})()}
 on('thunder',()=>setTimeout(()=>flick(true),120));
 window.SC_MOTION_FLICK=flick;
})();

/* ---------- 4 rotating A-frame board ---------- */
(function(){
 const g=mk(`<g class="mo-board" transform="translate(1072 330)">
  <path d="M6 0 L-14 92 M64 0 L84 92" stroke="#5a2a12" stroke-width="5"/>
  <rect x="-4" y="0" width="78" height="62" rx="4" fill="#1e2b22" stroke="#7a4222" stroke-width="4"/>
  <text x="35" y="16" text-anchor="middle" font-size="9" fill="#ffb627" opacity=".85">आज का गाना</text>
  <clipPath id="moClip"><rect x="0" y="20" width="70" height="38"/></clipPath>
  <g clip-path="url(#moClip)"><text class="mo-ln" id="moLnA" x="35" y="44" text-anchor="middle" font-size="12" fill="#f7e8c6"></text><text class="mo-ln" id="moLnB" x="35" y="44" text-anchor="middle" font-size="12" fill="#f7e8c6" opacity="0"></text></g>
 </g>`);
 const fp=svg.querySelector('rect[y="420"]');(fp||counter).before(g);
 const A=g.querySelector('#moLnA'),B=g.querySelector('#moLnB');
 const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
 function lines(){const L=['Song of the day'];
  try{const p=window.SC_SOTD&&SC_SOTD.pick(SC_SOTD.ymd(new Date()));if(p){L.push(cut(p.t,12));L.push(cut(p.singer,12))}}catch(e){}
  const t=SC.ALL&&SC.st&&SC.ALL[SC.st.idx];if(t)L.push('▶ '+cut(t.anthem?t.t:t.singer,11));
  L.push('Chai · Gaane');return L}
 let i=0,cur=A,nxt=B;A.textContent='Song of the day';
 function turn(){const L=lines();i=(i+1)%L.length;nxt.textContent=L[i];
  if(RM){cur.textContent=L[i];return}
  nxt.style.transition='none';nxt.style.transform='translateY(26px)';nxt.style.opacity=0;nxt.getBoundingClientRect();nxt.style.transition='';
  nxt.style.transform='translateY(0)';nxt.style.opacity=1;cur.style.transform='translateY(-26px)';cur.style.opacity=0;[cur,nxt]=[nxt,cur]}
 setInterval(turn,3200);
})();

})();
