/* Sangeet Corner · extra motion around the shop (ideas adapted from React Bits, plain JS).
   1 opening     - first visit: the shutter is down, "संगीत कॉर्नर" lights up like neon, then the shutter rolls up
   2 cassette    - on a song change a cassette flies out of the radio and a new one spins in with the singer's name
   3 fan         - a ceiling fan with a ribbon spins faster while music plays; two posters sway
   4 petals      - saving a song to My mixtape showers marigold petals and pops the heart
   5 slips       - a clothesline of paper slips drifts across the sky: today's birthdays, song of the day
   6 puddles     - in Rain mood, puddles reflect the shop lights and ripple
   7 festivals   - Diwali (rangoli, lanterns, fireworks), Holi (colour puffs), Eid (crescent, lanterns), by date
   8 jukebox     - after midnight a jukebox glows by the shelves; tap it for a random late-night song
   Reduced motion: still pictures, no flying or bursting. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SC=window.SC||{};const on=(n,f)=>SC.on&&SC.on(n,f);
const svg=document.getElementById('sceneSvg'),scene=document.getElementById('scene');if(!svg||!scene)return;
const NS='http://www.w3.org/2000/svg';
const mk=(h,cls)=>{const g=document.createElementNS(NS,'g');if(cls)g.setAttribute('class',cls);g.innerHTML=h;return g};
const counter=svg.querySelector('rect[fill="url(#wood)"]');
const before=el=>counter?counter.before(el):svg.appendChild(el);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const css=document.createElement('style');css.textContent=`
/* 1 opening */
#scOpen{position:absolute;inset:0;z-index:3;pointer-events:none;display:grid;place-items:center;
 background:linear-gradient(90deg,#0007,transparent 8%,transparent 92%,#0007),repeating-linear-gradient(180deg,#8d8f96 0 3px,#c9ccd2 3px 9px,#9a9ca3 9px 13px,#5d5f66 13px 16px)}
#scOpen.lift{animation:scOpenUp 1s cubic-bezier(.6,-.25,.3,1) forwards}
@keyframes scOpenUp{0%{transform:translateY(0)}15%{transform:translateY(3%)}100%{transform:translateY(-106%)}}
#scOpen .neon{font:400 clamp(34px,8vw,96px)/1 'Yatra One',serif;color:#3a2a2e;padding:.15em .5em;border-radius:12px;background:#14040acc;box-shadow:inset 0 0 0 3px #2a0a14}
#scOpen .neon span{display:inline-block;transition:color .1s,text-shadow .1s}
#scOpen .neon span.lit{color:#ffd6ea;text-shadow:0 0 4px #fff,0 0 12px #ff3d7f,0 0 28px #ff3d7f,0 0 48px #ff3d7f}
#scOpen small{display:block;text-align:center;font:700 clamp(10px,1.4vw,15px) system-ui;letter-spacing:.3em;color:#ffb627;opacity:0;transition:opacity .6s;margin-top:.5em}
#scOpen.ready small{opacity:1}
/* 2 cassette */
.scCas{position:absolute;z-index:5;width:120px;height:76px;pointer-events:none;border-radius:8px;background:linear-gradient(#2b2b31,#16161a);box-shadow:0 8px 18px #0009,inset 0 0 0 2px #444}
.scCas .lb{position:absolute;left:8px;right:8px;top:7px;height:30px;border-radius:4px;background:linear-gradient(#ffe2b0,#f5c97a);font:600 11px/1.15 system-ui;color:#3a1608;text-align:center;padding:3px 4px;overflow:hidden}
.scCas .lb b{display:block;font:400 13px 'Yatra One',serif;color:#c2185b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scCas .w{position:absolute;left:24px;right:24px;bottom:9px;height:24px;border-radius:12px;background:#0c0c0e;display:flex;justify-content:space-between;align-items:center;padding:0 6px}
.scCas .w i{width:14px;height:14px;border-radius:50%;border:3px dotted #e9e9e9;animation:scReel .8s linear infinite}
@keyframes scReel{to{transform:rotate(360deg)}}
.scCas.out{animation:scOut .7s cubic-bezier(.5,-.3,.8,.4) forwards}
.scCas.in{animation:scIn .9s cubic-bezier(.2,1.3,.4,1) forwards}
@keyframes scOut{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(260px,-200px) rotate(70deg) scale(.6);opacity:0}}
@keyframes scIn{0%{transform:translate(-280px,-160px) rotate(-260deg) scale(.5);opacity:0}60%{opacity:1}85%{transform:translate(0,0) rotate(8deg) scale(1.05)}100%{transform:none;opacity:1}}
.scCas.fade{transition:opacity .5s;opacity:0}
/* 3 fan + posters */
.scFanB{transform-box:fill-box;transform-origin:center;animation:scSpin 2.4s linear infinite}
.scFast .scFanB{animation-duration:.35s}
@keyframes scSpin{to{transform:rotate(360deg)}}
.scRib{transform-box:fill-box;transform-origin:0 0;animation:scFlut 1.2s ease-in-out infinite alternate}
.scFast .scRib{animation-duration:.18s}
@keyframes scFlut{from{transform:rotate(-10deg) skewY(-6deg)}to{transform:rotate(14deg) skewY(8deg)}}
.scPost{transform-box:fill-box;transform-origin:50% 0;transition:transform .6s}
.scFast .scPost{animation:scSway 1.6s ease-in-out infinite alternate}
@keyframes scSway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
/* 4 heart */
#favNow.scPop svg{animation:scPop .5s cubic-bezier(.2,1.8,.4,1)}
@keyframes scPop{0%{transform:scale(1)}40%{transform:scale(1.6)}100%{transform:scale(1)}}
#scPetals{position:fixed;inset:0;z-index:6;pointer-events:none}
/* 6 puddles */
.scPud{opacity:0;transition:opacity 1.5s}
.scRain .scPud{opacity:1}
.scRip{transform-box:fill-box;transform-origin:center;animation:scRip 2.2s ease-out infinite}
@keyframes scRip{0%{transform:scale(.1);opacity:.9}100%{transform:scale(1.6);opacity:0}}
.scShim{animation:scShim 3s ease-in-out infinite alternate}
@keyframes scShim{from{opacity:.45;transform:translateX(-3px)}to{opacity:.85;transform:translateX(3px)}}
/* 7 festivals */
.scPuff{transform-box:fill-box;transform-origin:center;animation:scPuff 2.6s ease-out infinite}
@keyframes scPuff{0%{transform:scale(.1);opacity:0}15%{opacity:.85}100%{transform:scale(1.8);opacity:0}}
.scFw{transform-box:fill-box;transform-origin:center;animation:scFw 2.8s ease-out infinite}
@keyframes scFw{0%{transform:scale(.05);opacity:0}10%{opacity:1}70%{opacity:.9}100%{transform:scale(1);opacity:0}}
.scLant{transform-box:fill-box;transform-origin:50% 0;animation:scSway 2.2s ease-in-out infinite alternate}
/* 8 jukebox */
.scJuke{cursor:pointer;opacity:0;pointer-events:none;transition:opacity 1.2s}
.scLate .scJuke{opacity:1;pointer-events:auto}
.scJArc{animation:scHue 3s linear infinite}
@keyframes scHue{to{filter:hue-rotate(360deg)}}
.scCoin{transform-box:fill-box;animation:scCoin .7s ease-in forwards}
@keyframes scCoin{0%{transform:translateY(-40px);opacity:1}80%{transform:translateY(0);opacity:1}100%{transform:translateY(4px);opacity:0}}
@media(prefers-reduced-motion:reduce){.scFanB,.scRib,.scPost,.scRip,.scShim,.scPuff,.scFw,.scLant,.scJArc,.scCas .w i{animation:none!important}}
`;document.head.appendChild(css);

/* ================= 1 opening shutter ================= */
(function(){
 let seen=false;try{seen=sessionStorage.getItem('sc-open')==='1'}catch(e){}
 function play(){const old=document.getElementById('scOpen');if(old)old.remove();
  const seg=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):[...s];
  const o=document.createElement('div');o.id='scOpen';o.setAttribute('aria-hidden','true');
  o.innerHTML=`<div><div class="neon">${seg('संगीत कॉर्नर').map(c=>c===' '?' ':`<span>${c}</span>`).join('')}</div><small>NOW OPEN</small></div>`;
  scene.appendChild(o);const L=[...o.querySelectorAll('.neon span')];
  if(RM){L.forEach(s=>s.classList.add('lit'));setTimeout(()=>o.remove(),900);return}
  L.forEach((s,i)=>{const t=250+i*160;setTimeout(()=>s.classList.add('lit'),t);
   if(i%3===1){setTimeout(()=>s.classList.remove('lit'),t+90);setTimeout(()=>s.classList.add('lit'),t+170)}});
  const end=250+L.length*160+300;
  setTimeout(()=>o.classList.add('ready'),end);
  setTimeout(()=>{o.classList.add('lift');if(window.SC_MOTION_FLICK)setTimeout(()=>SC_MOTION_FLICK(true),500)},end+700);
  setTimeout(()=>o.remove(),end+1800);
  try{sessionStorage.setItem('sc-open','1')}catch(e){}}
 if(!seen)play();
 window.SC_X_OPEN=play;
})();

/* ================= 2 cassette swap ================= */
(function(){
 const radio=document.querySelector('.radio'),lcd=document.querySelector('.lcd');if(!radio||!lcd)return;
 let cur=null,first=true;
 function card(t){const c=document.createElement('div');c.className='scCas';c.setAttribute('aria-hidden','true');
  c.innerHTML=`<div class="lb"><b>${esc(t.anthem?t.t:t.singer)}</b>${esc(t.jb?'Non-stop set':t.t)}</div><div class="w"><i></i><i></i></div>`;return c}
 function swap(t){if(!t)return;if(first){first=false;return}
  if(RM)return;
  const r=radio.getBoundingClientRect(),l=lcd.getBoundingClientRect();
  const x=l.right-r.left-140,y=l.top-r.top-60;
  if(cur){const o=cur;o.classList.remove('in');o.classList.add('out');setTimeout(()=>o.remove(),750)}
  const n=card(t);n.style.left=Math.max(8,x)+'px';n.style.top=Math.max(-40,y)+'px';radio.appendChild(n);
  requestAnimationFrame(()=>n.classList.add('in'));cur=n;
  setTimeout(()=>{if(cur===n){n.classList.remove('in');n.classList.add('fade');setTimeout(()=>{n.remove();if(cur===n)cur=null},550)}},2600)}
 on('track',swap);
 window.SC_X_SWAP=t=>{first=false;swap(t)};
})();

/* ================= 3 fan, ribbon, posters ================= */
(function(){
 const g=mk(`
  <g transform="translate(600 196)">
   <rect x="-2" y="0" width="4" height="22" fill="#2a0a14"/>
   <g transform="translate(0 24) scale(1 .28)"><g class="scFanB">
    <ellipse cx="0" cy="-34" rx="9" ry="32" fill="#5b2a17"/><ellipse cx="29" cy="17" rx="9" ry="32" fill="#5b2a17" transform="rotate(120 29 17)"/>
    <ellipse cx="-29" cy="17" rx="9" ry="32" fill="#5b2a17" transform="rotate(240 -29 17)"/><circle r="9" fill="#2a0a14"/></g></g>
   <circle cy="24" r="6" fill="#3a1608"/>
   <path class="scRib" d="M3 26 q8 4 6 14 q-2 8 4 14" stroke="#ff3d7f" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(186 214)"><g class="scPost"><circle cx="20" cy="0" r="2.5" fill="#ffb627"/>
   <rect x="2" y="2" width="36" height="52" rx="2" fill="#ffe2b0"/><rect x="6" y="6" width="28" height="30" fill="#c2185b"/>
   <circle cx="20" cy="21" r="8" fill="#ffb627"/><rect x="6" y="40" width="28" height="4" fill="#3a1608"/><rect x="10" y="47" width="20" height="3" fill="#3a1608" opacity=".6"/></g></g>
  <g transform="translate(978 214)"><g class="scPost"><circle cx="20" cy="0" r="2.5" fill="#ffb627"/>
   <rect x="2" y="2" width="36" height="52" rx="2" fill="#ffe2b0"/><rect x="6" y="6" width="28" height="30" fill="#1f6f78"/>
   <path d="M10 34 L20 12 L30 34 Z" fill="#ffb627"/><rect x="6" y="40" width="28" height="4" fill="#3a1608"/><rect x="10" y="47" width="20" height="3" fill="#3a1608" opacity=".6"/></g></g>`,'scFan');
 before(g);
 on('state',s=>g.classList.toggle('scFast',s===1));
 window.SC_X_FAN=p=>g.classList.toggle('scFast',!!p);
})();

/* ================= 4 petal shower on heart ================= */
(function(){
 const btn=document.getElementById('favNow'),radio=document.querySelector('.radio');if(!btn||!radio)return;
 const cv=document.createElement('canvas');cv.id='scPetals';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
 function shower(){if(RM)return;const dpr=Math.min(2,devicePixelRatio||1),r=radio.getBoundingClientRect();
  cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const cols=['#ffb627','#ff8c1a','#ffd25e','#ff3d7f'];
  const P=Array.from({length:70},(_,i)=>({x:r.left+Math.random()*r.width,y:r.top-20-Math.random()*160,vy:1.2+Math.random()*2.2,sw:Math.random()*6,
   a:Math.random()*6,va:(Math.random()-.5)*.12,s:4+Math.random()*5,col:cols[i%4]}));
  let t0=0;(function fr(t){if(!t0)t0=t;const el=(t-t0)/1000;c.clearRect(0,0,innerWidth,innerHeight);
   P.forEach(p=>{p.y+=p.vy;p.a+=p.va;const x=p.x+Math.sin(el*2+p.sw)*14;c.save();c.globalAlpha=Math.max(0,1-el/3);
    c.translate(x,p.y);c.rotate(p.a);c.fillStyle=p.col;c.beginPath();c.ellipse(0,0,p.s,p.s*.5,0,0,Math.PI*2);c.fill();
    c.fillStyle='#fff3';c.beginPath();c.ellipse(-p.s*.3,0,p.s*.35,p.s*.15,0,0,Math.PI*2);c.fill();c.restore()});
   if(el<3)requestAnimationFrame(fr);else c.clearRect(0,0,innerWidth,innerHeight)})(performance.now())}
 new MutationObserver(()=>{if(btn.getAttribute('aria-pressed')==='true'){btn.classList.remove('scPop');void btn.offsetWidth;btn.classList.add('scPop');shower()}})
  .observe(btn,{attributes:true,attributeFilter:['aria-pressed']});
 window.SC_X_PETALS=shower;
})();

/* ================= 5 clothesline of paper slips ================= */
(function(){
 const pad=n=>String(n).padStart(2,'0'),d=new Date(),md=pad(d.getMonth()+1)+'-'+pad(d.getDate());
 let row=null,span=1,off=0,last=0,extra=[];
 function build(){
 const S=[...extra];
 (window.SC_ONTHISDAY||[]).filter(e=>e.md===md).slice(0,3).forEach(e=>{
  const nm=e.singer?e.singer.split(' ')[0]:'';S.push(e.kind==='born'&&nm?`🎂 ${nm} ka janamdin`:e.kind==='died'&&nm?`🕯 ${nm} ko yaad karte hain`:`📅 Aaj ke din · ${e.year}`)});
 try{const p=window.SC_SOTD&&SC_SOTD.pick(SC_SOTD.ymd(d));if(p)S.push(`★ Aaj ka gaana: ${p.t}`)}catch(e){}
 S.push('☔ Raat ko Rain mood try karo','📻 Farmaish? Tap a singer','☕ Designed by Papa Chole','♥ Save gaane to My mixtape');
 const cut=s=>s.length>26?s.slice(0,25)+'…':s;
 let x=0;const cols=['#fff6d8','#ffe2b0','#ffd6ea','#e2f5d0'];
 const items=S.map((s,i)=>{s=cut(s);const w=Math.max(90,s.length*6.4+18),rot=(i%2?3:-3),fest=i<extra.length;
  const out=`<g transform="translate(${x} 0) rotate(${rot} ${w/2} 0)"><rect x="0" y="2" width="${w}" height="24" rx="2" fill="${fest?'#ffb627':cols[i%4]}" stroke="#3a1608" stroke-opacity=".25"/>
   <rect x="${w/2-4}" y="-3" width="8" height="10" rx="1.5" fill="#c9a227"/><text x="${w/2}" y="18" text-anchor="middle" font-size="11.5" font-family="system-ui,sans-serif" font-weight="700" fill="#3a1608">${esc(s)}</text></g>`;
  x+=w+38;return out}).join('');
 span=x;
 g.innerHTML=`<path d="M-3000 34 H4200" stroke="#ffe2b0" stroke-opacity=".35" stroke-width="1.2"/>
  <g transform="translate(0 30)"><g id="scSlips">${items}<g transform="translate(${span} 0)">${items}</g><g transform="translate(${span*2} 0)">${items}</g></g></g>`;
 row=g.querySelector('#scSlips');if(RM)row.setAttribute('transform','translate(120 0)')}
 const g=mk('','scLine');svg.querySelector('rect[fill="url(#sky)"]').after(g);build();
 window.SC_X_SLIPS=e=>{extra=e||[];build()};
 if(RM)return;
 (function step(t){if(!last)last=t;off-=(Math.min(64,t-last))*.025;last=t;if(off<-span)off+=span;
  row.setAttribute('transform',`translate(${(off-200).toFixed(1)} 0)`);requestAnimationFrame(step)})(0);
})();

/* ================= 6 rain puddles ================= */
(function(){
 function pud(x,y,w){return `<g transform="translate(${x} ${y})"><ellipse rx="${w}" ry="${w*.16}" fill="#1a0a14" opacity=".85"/>
  <g class="scShim"><ellipse cx="${-w*.35}" rx="${w*.16}" ry="${w*.05}" fill="#ffb627" opacity=".7"/><ellipse cx="${w*.05}" rx="${w*.12}" ry="${w*.04}" fill="#ff3d7f" opacity=".7"/>
  <ellipse cx="${w*.4}" rx="${w*.1}" ry="${w*.035}" fill="#ffe2b0" opacity=".6"/></g>
  <ellipse class="scRip" rx="${w*.3}" ry="${w*.06}" fill="none" stroke="#ffe2b0" stroke-width="1"/>
  <ellipse class="scRip" cx="${w*.3}" rx="${w*.2}" ry="${w*.04}" fill="none" stroke="#ffe2b0" stroke-width="1" style="animation-delay:-1.1s"/></g>`}
 const g=mk(`<g class="scPud">${pud(60,424,46)}${pud(1140,424,52)}${pud(-160,424,60)}${pud(1330,424,50)}${pud(30,334,30)}${pud(1170,334,34)}</g>`,'scPuds');
 svg.appendChild(g);
 const btn=document.getElementById('rain');
 const set=()=>g.classList.toggle('scRain',!!btn&&btn.getAttribute('aria-pressed')==='true');
 if(btn)new MutationObserver(set).observe(btn,{attributes:true,attributeFilter:['aria-pressed']});set();
 window.SC_X_RAIN=p=>g.classList.toggle('scRain',!!p);
})();

/* ================= 7 festival mode ================= */
(function(){
 // Dates checked Dec 2026 (Drik Panchang / central-govt holiday lists). Eid moves ±1 day with moon sighting.
 const FEST={
  diwali:['2026-11-08','2027-10-29','2028-10-17','2029-11-05','2030-10-26'],
  holi:['2027-03-22','2028-03-11'],
  eid:['2027-03-10','2027-05-17','2028-02-27']};
 const g=mk('','scFest');svg.appendChild(g);const gb=mk('','scFestSky');svg.querySelector('rect[fill="url(#sky)"]').after(gb);
 const sky=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const DRAW={
  diwali:()=>{
   const rang=`<g transform="translate(1135 410) scale(1 .35)">${sky(12,i=>`<ellipse cx="0" cy="-22" rx="7" ry="18" fill="${['#ff3d7f','#ffb627','#7a1fa2','#18a058'][i%4]}" transform="rotate(${i*30})"/>`)}
     ${sky(8,i=>`<circle cx="0" cy="-40" r="5" fill="#fff6d8" transform="rotate(${i*45+22})"/>`)}<circle r="10" fill="#ffe2b0"/><circle r="5" fill="#ff3d7f"/></g>`;
   const lant=[300,600,900].map((x,i)=>`<g transform="translate(${x} 142)"><g class="scLant" style="animation-delay:${-i*.7}s"><path d="M0 0 V12" stroke="#ffb627"/>
     <path d="M0 12 L-14 26 L0 46 L14 26 Z" fill="#ff3d7f" stroke="#ffb627"/><path d="M-14 26 H14" stroke="#ffb627"/><circle cy="28" r="5" fill="#ffe27a" opacity=".9"/>
     <path d="M-6 46 V58 M0 46 V60 M6 46 V58" stroke="#ffb627"/></g></g>`).join('');
   const fw=RM?'':sky(4,i=>{const x=[230,520,820,1110][i],y=[40,26,48,30][i],c=['#ffd25e','#ff3d7f','#9be7ff','#b6f27a'][i];
     return `<g transform="translate(${x} ${y})"><g class="scFw" style="animation-delay:${-i*.7}s">${sky(12,k=>`<path d="M0 0 L0 -26" stroke="${c}" stroke-width="2" stroke-linecap="round" transform="rotate(${k*30})"/>`)}</g></g>`});
   return [fw,lant+rang]},
  holi:()=>['',sky(9,i=>{const x=[90,260,420,610,780,950,1120,40,1180][i],y=[300,250,280,240,270,250,300,200,210][i],c=['#ff3d7f','#18a058','#ffd25e','#7a1fa2','#1e88e5','#ff8c1a'][i%6];
     return `<circle class="scPuff" cx="${x}" cy="${y}" r="38" fill="${c}" opacity=".7" style="animation-delay:${-(i*.45).toFixed(2)}s;filter:blur(6px)"/>`})],
  eid:()=>[`<g transform="translate(300 58)"><circle r="28" fill="#fff3c4"/><circle cx="11" cy="-6" r="25" fill="#2a0c18"/></g>`
   +sky(10,i=>`<path d="M0 -5 L1.5 -1.5 5 0 1.5 1.5 0 5 -1.5 1.5 -5 0 -1.5 -1.5Z" transform="translate(${80+i*112} ${30+(i*37)%50})" fill="#fff6d8" opacity=".9"/>`),
   [330,600,870].map((x,i)=>`<g transform="translate(${x} 142)"><g class="scLant" style="animation-delay:${-i*.6}s"><path d="M0 0 V10" stroke="#ffd25e"/>
     <path d="M-8 10 H8 L12 18 V40 L8 48 H-8 L-12 40 V18 Z" fill="#1f6f78" stroke="#ffd25e"/><rect x="-6" y="18" width="12" height="22" fill="#ffe27a" opacity=".85"/>
     <path d="M0 48 L0 56" stroke="#ffd25e"/><circle cy="58" r="2.5" fill="#ffd25e"/></g></g>`).join('')]};
 let forced=null;
 function today(){if(forced!==null)return forced;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());
  for(const k in FEST)if(FEST[k].some(d=>Math.abs(Date.parse(d)-t)<=(k==='holi'?1:2)*864e5))return k;return ''}
 const HELLO={diwali:['🪔 शुभ दीपावली · Happy Diwali'],holi:['🎨 होली है! · Happy Holi'],eid:['🌙 ईद मुबारक · Eid Mubarak']};
 function apply(){const k=today(),dr=k?DRAW[k]():['',''];gb.innerHTML=dr[0];g.innerHTML=dr[1];if(window.SC_X_SLIPS)SC_X_SLIPS(k?HELLO[k]:[]);if(window.SC_STREET_SEASON)SC_STREET_SEASON(k==='diwali'?'diwali':undefined);return k}
 apply();setInterval(apply,3600000);
 window.SC_X_FEST=k=>{forced=k||'';return apply()};
})();

/* ================= 8 midnight jukebox ================= */
(function(){
 const g=mk(`<g class="scJuke" transform="translate(700 236)" role="button" aria-label="Midnight jukebox: play a random song" tabindex="-1">
  <path d="M0 92 V30 A34 30 0 0 1 68 30 V92 Z" fill="#5b2a17" stroke="#ffb627" stroke-width="2"/>
  <path class="scJArc" d="M8 88 V32 A26 24 0 0 1 60 32 V88" fill="none" stroke="#ff3d7f" stroke-width="5" style="filter:drop-shadow(0 0 6px #ff3d7f)"/>
  <rect x="16" y="36" width="36" height="20" rx="3" fill="#1b0509" stroke="#ffe2b0" stroke-width="1"/>
  <text x="34" y="50" text-anchor="middle" font-size="9" font-family="system-ui" font-weight="700" fill="#b6f27a">JUKE</text>
  <rect x="16" y="62" width="36" height="22" rx="2" fill="#2a0a14"/>${Array.from({length:4},(_,i)=>`<rect x="${19+i*8}" y="66" width="5" height="14" fill="#ffb627" opacity=".7"/>`).join('')}
  <rect x="30" y="22" width="8" height="2" fill="#ffe2b0"/><text x="34" y="-6" text-anchor="middle" font-size="10" font-family="system-ui" font-weight="700" fill="#ffe2b0">tap me</text>
  <g id="scCoinG"></g></g>`,'');
 before(g);const box=g.firstElementChild;
 let forced=null;
 function late(){const h=forced??new Date().getHours();return h>=0&&h<5}
 function apply(){g.classList.toggle('scLate',late())}
 apply();setInterval(apply,60000);
 box.addEventListener('click',()=>{
  const coin=g.querySelector('#scCoinG');coin.innerHTML=RM?'':'<circle class="scCoin" cx="34" cy="20" r="5" fill="#ffd25e" stroke="#a77a12"/>';
  const pool=(SC.ALL||[]).filter(t=>!t.jb&&t.id&&!t.anthem);if(!pool.length||!SC.play)return;
  const t=pool[Math.random()*pool.length|0];setTimeout(()=>SC.play(t.i!=null?t.i:SC.ALL.indexOf(t)),RM?0:650)});
 window.SC_X_LATE=h=>{forced=h;apply()};
})();
})();
