/* Street life around the shop · Designed by Papa Chole
   - A doodhwala cycles past behind the counter (umbrella when Rain mood is on, lamp at night)
   - Now and then an auto-rickshaw goes by instead
   - A kettle of chai steams on the counter, with two cutting-chai glasses
   - A cat sits on the shop sign and swishes its tail
   - Birds cross the sky by day, a kite bobs in the afternoon, moths circle the bulbs at night
   - A chai boy walks past with a tray of glasses; a street dog naps and wakes up when music plays
   - Rain mood: drips and splashes off the awning, a paper boat floats by, lightning bolts and
     the shop lights flicker with each thunder
   - Fireflies on summer nights (April to September); diyas on the sign around Diwali
   All drawn in the scene SVG; nothing moves under prefers-reduced-motion except the static scene.
   Preview: SC_STREET_PREVIEW(hour) or SC_STREET_PASS('cycle'|'auto'). */
(()=>{
const svg=document.getElementById('sceneSvg');if(!svg)return;
const NS='http://www.w3.org/2000/svg';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const counter=svg.querySelector('rect[x="140"][y="330"]');
const sky=svg.querySelector('rect[fill="url(#sky)"]');
const mk=(html)=>{const g=document.createElementNS(NS,'g');g.innerHTML=html;return g};

/* ---------- styles ---------- */
const css=document.createElement('style');
css.textContent=`
.sl-steam path{animation:sl-rise 3.2s ease-in infinite;opacity:0}
.sl-steam path:nth-child(2){animation-delay:1.1s}.sl-steam path:nth-child(3){animation-delay:2.2s}
@keyframes sl-rise{0%{opacity:0;transform:translateY(6px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-26px)}}
.sl-tail{transform-box:fill-box;transform-origin:0% 100%;animation:sl-swish 2.8s ease-in-out infinite}
@keyframes sl-swish{0%,100%{transform:rotate(0)}50%{transform:rotate(-22deg)}}
.sl-eye{animation:sl-blink 5s infinite}
@keyframes sl-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.sl-eye{transform-box:fill-box;transform-origin:center}
.sl-wing{transform-box:fill-box;transform-origin:center;animation:sl-flap .45s ease-in-out infinite alternate}
@keyframes sl-flap{to{transform:scaleY(-.6)}}
.sl-kite{animation:sl-bob 3.4s ease-in-out infinite alternate}
@keyframes sl-bob{to{transform:translate(14px,-10px) rotate(6deg)}}
.sl-moth{animation:sl-orbit linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes sl-orbit{from{transform:rotate(0deg) translateX(var(--r)) rotate(0deg)}to{transform:rotate(360deg) translateX(var(--r)) rotate(-360deg)}}
@media(prefers-reduced-motion:reduce){.sl-steam path,.sl-tail,.sl-eye,.sl-wing,.sl-kite,.sl-moth{animation:none}.sl-steam path{opacity:.5}}`;
document.head.append(css);

/* ---------- static props ---------- */
// birds + kite live in the sky, behind the buildings
const skyLayer=mk('');sky.after(skyLayer);
// kettle and glasses on the counter
svg.append(mk(`<g transform="translate(880 330)">
  <g class="sl-steam" fill="none" stroke="#f7e8c6" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M-4 -52c-6-8 6-12 0-22"/><path d="M6 -54c-6-8 6-12 0-22"/><path d="M-12 -50c-6-8 6-12 0-22"/></g>
  <path d="M-26 0 L-22 -34 Q0 -46 22 -34 L26 0 Z" fill="#9aa0a6"/><path d="M-22 -34 Q0 -46 22 -34" fill="none" stroke="#d7dbe0" stroke-width="3"/>
  <path d="M22 -26 Q44 -30 46 -46" fill="none" stroke="#9aa0a6" stroke-width="6" stroke-linecap="round"/>
  <path d="M-24 -28 Q-40 -22 -26 -8" fill="none" stroke="#6b7076" stroke-width="5"/>
  <rect x="-6" y="-48" width="12" height="6" rx="3" fill="#6b7076"/>
  <g transform="translate(46 0)"><path d="M0 0 L-2 -20 H14 L12 0 Z" fill="#ffffff" opacity=".35"/><path d="M0 0 L-1 -13 H13 L12 0 Z" fill="#c8742e"/></g>
  <g transform="translate(66 0)"><path d="M0 0 L-2 -20 H14 L12 0 Z" fill="#ffffff" opacity=".35"/><path d="M0 0 L-1 -11 H13 L12 0 Z" fill="#c8742e"/></g>
</g>`));
// cat on the shop sign
svg.append(mk(`<g transform="translate(905 80)" fill="#140308">
  <path class="sl-tail" d="M14 -4 C34 -2 40 -18 32 -30" fill="none" stroke="#140308" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="0" cy="-14" rx="17" ry="14"/><circle cx="-12" cy="-32" r="10"/>
  <path d="M-20 -38 L-19 -48 L-12 -41 Z M-6 -40 L-3 -49 L-1 -38 Z"/>
  <ellipse class="sl-eye" cx="-15" cy="-33" rx="1.8" ry="2.4" fill="#ffb627"/><ellipse class="sl-eye" cx="-8" cy="-33" rx="1.8" ry="2.4" fill="#ffb627"/>
</g>`));
// moths around the middle bulbs (night only)
const moths=mk([[600,205,14,5],[600,205,22,7],[430,215,16,6],[770,215,18,8]].map(([x,y,r,s],i)=>
  `<g transform="translate(${x} ${y})"><circle class="sl-moth" r="2.2" fill="#f7e8c6" style="--r:${r}px;animation-duration:${s}s;animation-delay:-${i}s"/></g>`).join(''));
svg.append(moths);

/* ---------- day / night state ---------- */
let hour=new Date().getHours(),forced=null;
function applyTime(){
  const h=forced??hour,day=h>=6&&h<18,afternoon=h>=13&&h<18,night=h>=19||h<6;
  moths.style.display=night?'':'none';
  skyLayer.innerHTML=afternoon?`<g transform="translate(-140 95)"><path d="M0 0 L300 330" stroke="#f7e8c6" stroke-width="1" opacity=".5"/>
    <g class="sl-kite"><path d="M0 -26 L18 0 L0 30 L-18 0 Z" fill="#ff3d7f"/><path d="M0 -26 V30 M-18 0 H18" stroke="#ffb627" stroke-width="2"/>
    <path d="M0 30 q-8 12 0 22 q8 10 0 22" fill="none" stroke="#ffb627" stroke-width="2"/></g></g>`:'';
  return {day,night};
}
applyTime();setInterval(()=>{hour=new Date().getHours();applyTime()},600000);

/* ---------- birds (day) ---------- */
function birds(){
  const {day}=applyTimeState();if(!day||still||document.hidden)return;
  const g=mk([0,1,2].map(i=>`<g transform="translate(${i*26} ${i%2?10:0})"><path class="sl-wing" d="M-8 0 Q-4 -5 0 0 Q4 -5 8 0" fill="none" stroke="#3a1608" stroke-width="2.2" stroke-linecap="round" style="animation-delay:${i*.12}s"/></g>`).join(''));
  skyLayer.append(g);const v=visible(),y=30+Math.random()*40,dir=Math.random()<.5?1:-1;
  run(g,dir>0?v.x0-80:v.x1+80,dir>0?v.x1+80:v.x0-80,y,90,dir,()=>g.remove(),true);
}
function applyTimeState(){const h=forced??hour;return {day:h>=6&&h<18,night:h>=19||h<6}}
setInterval(birds,21000);setTimeout(birds,4000);

/* ---------- vehicles behind the counter ---------- */
const rainOn=()=>document.getElementById('rain')?.getAttribute('aria-pressed')==='true';
function cyclist(){
  const {night}=applyTimeState(),umb=rainOn();
  return mk(`<g class="sl-bike">
    ${night?'<path d="M30 -64 L120 -50 L120 -82 Z" fill="#ffe9a8" opacity=".25"/><circle cx="30" cy="-66" r="4" fill="#ffe9a8"/>':''}
    <g fill="none" stroke="#1a060b" stroke-width="4"><circle cx="-40" cy="-26" r="24"/><circle cx="40" cy="-26" r="24"/></g>
    <g stroke="#1a060b" stroke-width="1.5"><path class="sl-spk" d="M-40 -50 V-2 M-64 -26 H-16 M-57 -43 L-23 -9 M-57 -9 L-23 -43"/><path class="sl-spk" d="M40 -50 V-2 M16 -26 H64 M23 -43 L57 -9 M23 -9 L57 -43"/></g>
    <path d="M-40 -26 L-6 -26 L16 -64 L-18 -64 Z M16 -64 L40 -26 M-18 -64 L-20 -78 M16 -64 L20 -80 L30 -80" fill="none" stroke="#2d6fb3" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="-34" y="-82" width="22" height="6" rx="3" fill="#1a060b"/>
    <g transform="translate(-62 -64)"><rect x="0" y="-30" width="20" height="30" rx="5" fill="#c9cdd2"/><rect x="2" y="-36" width="16" height="7" rx="3" fill="#9aa0a6"/>
      <rect x="22" y="-26" width="18" height="26" rx="5" fill="#b4b9bf"/><rect x="24" y="-31" width="14" height="6" rx="3" fill="#9aa0a6"/></g>
    <path class="sl-legB" d="" stroke="#5a2a12" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-20 -82 L4 -128" stroke="#f7e8c6" stroke-width="20" stroke-linecap="round"/>
    <path d="M4 -122 L24 -86 L30 -82" stroke="#8a5a3c" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="sl-legF" d="" stroke="#6b3a1f" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="10" cy="-144" r="13" fill="#8a5a3c"/><path d="M-4 -150 Q10 -166 24 -150 Z" fill="#ffffff"/>
    ${umb?'<path d="M2 -132 V-196" stroke="#1a060b" stroke-width="3"/><path d="M-48 -186 Q2 -236 52 -186 Q40 -194 27 -186 Q14 -194 2 -186 Q-10 -194 -23 -186 Q-36 -194 -48 -186 Z" fill="#ff3d7f"/>':''}
  </g>`);
}
function auto(){
  const {night}=applyTimeState();
  return mk(`<g class="sl-auto">
    ${night?'<path d="M76 -60 L190 -44 L190 -84 Z" fill="#ffe9a8" opacity=".25"/>':''}
    <path d="M-80 -40 Q-82 -118 -20 -124 L40 -124 Q76 -120 80 -60 L80 -40 Z" fill="#1a1a1a"/>
    <path d="M-80 -40 L-80 -86 L40 -86 Q76 -84 80 -60 L80 -40 Z" fill="#2f8f4e"/>
    <path d="M-80 -86 L-80 -100 Q-80 -118 -40 -120 L40 -120 Q66 -118 72 -96 L72 -86 Z" fill="#ffb627"/>
    <path d="M30 -86 L68 -86 L60 -112 L36 -112 Z" fill="#9ed2e6" opacity=".7"/>
    <circle cx="10" cy="-100" r="10" fill="#8a5a3c"/><path d="M2 -90 L20 -60" stroke="#f7e8c6" stroke-width="12" stroke-linecap="round"/>
    <rect x="-80" y="-48" width="160" height="10" fill="#1f6b39"/>
    <g fill="#1a060b"><circle cx="-54" cy="-30" r="16"/><circle cx="58" cy="-30" r="16"/></g>
    <g stroke="#9aa0a6" stroke-width="2"><path class="sl-spk" d="M-54 -42 V-18 M-66 -30 H-42"/><path class="sl-spk" d="M58 -42 V-18 M46 -30 H70"/></g>
    <circle cx="78" cy="-58" r="5" fill="${night?'#ffe9a8':'#f7e8c6'}"/>
  </g>`);
}

function boy(){
  return mk(`<g class="sl-walk">
    <path class="sl-legB" d="" stroke="#4a2410" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M0 -70 L0 -112" stroke="#ffffff" stroke-width="22" stroke-linecap="round"/>
    <rect x="-12" y="-74" width="24" height="16" rx="5" fill="#6b3a1f"/>
    <path class="sl-legF" d="" stroke="#5a2a12" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M4 -106 L24 -92 L36 -100" stroke="#8a5a3c" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="22" y="-106" width="48" height="5" rx="2" fill="#9aa0a6"/>
    ${[26,37,48,59].map(x=>`<path d="M${x} -106 l-1 -12 h9 l-1 12 z" fill="#ffffff" opacity=".4"/><path d="M${x} -106 l-.6 -8 h8.2 l-.6 8 z" fill="#c8742e"/>`).join('')}
    <circle cx="2" cy="-126" r="12" fill="#8a5a3c"/><path d="M-10 -130 Q2 -144 14 -130 Q4 -134 -10 -130 Z" fill="#1a060b"/>
  </g>`);
}
// two-bone leg: hip to foot with knee bent forward
function leg(hx,hy,fx,fy,L=34){
  const dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy),2*L-0.01),a=Math.atan2(dy,dx),b=Math.acos(d/(2*L));
  const kx=hx+L*Math.cos(a-b),ky=hy+L*Math.sin(a-b);
  return `M${hx} ${hy} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`;
}
function visible(){
  const r=svg.getBoundingClientRect(),W=r.width||1200,H=r.height||430;
  const meet=svg.getAttribute('preserveAspectRatio').includes('meet');
  const s=meet?H/430:Math.max(W/1200,H/430),vw=W/s;
  return {x0:600-vw/2,x1:600+vw/2};
}
// move a group across: dir 1 = left to right
function run(g,from,to,y,speed,dir,done,isBird,sc=1){
  const t0=performance.now(),dist=Math.abs(to-from),dur=dist/speed*1000;
  const legF=g.querySelector('.sl-legF'),legB=g.querySelector('.sl-legB'),spk=[...g.querySelectorAll('.sl-spk')];
  function f(now){
    const p=Math.min(1,(now-t0)/dur),x=from+(to-from)*p;
    g.setAttribute('transform',`translate(${x.toFixed(1)} ${y}) scale(${dir<0?-sc:sc} ${sc})`);
    const ang=(now-t0)/1000*speed/24;           // wheel turns with distance
    spk.forEach(s=>{s.style.transformBox='fill-box';s.style.transformOrigin='center';s.style.transform=`rotate(${((ang*57.3)%360).toFixed(1)}deg)`});
    if(legF&&g.querySelector('.sl-walk')){const w=Math.sin((now-t0)/1000*7);
      legF.setAttribute('d',`M0 -70 L${(w*14).toFixed(1)} -36 L${(w*20).toFixed(1)} 0`);legB.setAttribute('d',`M0 -70 L${(-w*14).toFixed(1)} -36 L${(-w*20).toFixed(1)} 0`)}
    else if(legF){const c=ang*0.9,cx=-6,cy=-26,R=13;
      legF.setAttribute('d',leg(-18,-82,cx+R*Math.cos(c),cy+R*Math.sin(c)));
      legB.setAttribute('d',leg(-18,-82,cx+R*Math.cos(c+Math.PI),cy+R*Math.sin(c+Math.PI)))}
    if(p<1&&g.isConnected)requestAnimationFrame(f);else done();
  }
  requestAnimationFrame(f);
}
let busy=false;
function pass(kind){
  if(busy||document.hidden)return;busy=true;
  const r=Math.random(),k=kind||(r<.5?'cycle':r<.75?'auto':'boy'),isAuto=k==='auto',isBoy=k==='boy',g=isAuto?auto():isBoy?boy():cyclist();
  counter.before(g);
  const v=visible(),dir=Math.random()<.5?1:-1,pad=isAuto?160:110;
  const from=dir>0?v.x0-pad:v.x1+pad,to=dir>0?v.x1+pad:v.x0-pad;
  if(still){g.setAttribute('transform',`translate(${dir>0?250:950} 324) scale(${dir<0?-.85:.85} .85)`);
    if(isBoy){g.querySelector('.sl-legF').setAttribute('d','M0 -70 L4 -36 L6 0');g.querySelector('.sl-legB').setAttribute('d','M0 -70 L-4 -36 L-6 0')}
    else if(!isAuto){const legF=g.querySelector('.sl-legF'),legB=g.querySelector('.sl-legB');legF.setAttribute('d',leg(-18,-82,7,-26));legB.setAttribute('d',leg(-18,-82,-19,-26))}
    return}
  run(g,from,to,324,isAuto?230:isBoy?55:95,dir,()=>{g.remove();busy=false;schedule()},false,.85);
}
function schedule(){setTimeout(()=>pass(),9000+Math.random()*14000)}
setTimeout(()=>pass('cycle'),2500);


/* ---------- street dog: naps, wakes up and wags when music plays ---------- */
/* footpath on both sides of the shop, at the level the walkers and riders use */
counter.before(mk(`<rect x="-3000" y="324" width="3140" height="110" fill="#1f0a10"/><rect x="1060" y="324" width="3140" height="110" fill="#1f0a10"/>
  <rect x="-3000" y="324" width="3140" height="4" fill="#4a2230"/><rect x="1060" y="324" width="3140" height="4" fill="#4a2230"/>
  ${Array.from({length:40},(_,i)=>{const x=-2960+i*80;return x>130&&x<1060?'':`<rect x="${x}" y="340" width="40" height="2" fill="#3a1a24"/>`}).join('')}`));
const dog=mk(`<g transform="translate(70 324)">
  <ellipse cx="0" cy="-12" rx="30" ry="12" fill="#a0672e"/><ellipse cx="6" cy="-10" rx="14" ry="6" fill="#c98a4b"/>
  <path class="sl-dtail" d="M-28 -14 Q-44 -20 -46 -8" stroke="#a0672e" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g class="sl-dhead"><ellipse cx="32" cy="-12" rx="13" ry="10" fill="#a0672e"/><path d="M26 -20 L22 -6 L30 -10 Z" fill="#6b3a1f"/><circle cx="44" cy="-12" r="2.6" fill="#1a060b"/>
    <path class="sl-deye" d="M33 -15 q3 2 6 0" stroke="#1a060b" stroke-width="1.6" fill="none"/></g>
  <text class="sl-z" x="40" y="-30" font-size="14" fill="#f7e8c6" font-family="Mukta,sans-serif">z</text>
</g>`);
counter.before(dog);
css.textContent+=`
.sl-dhead{transition:transform .5s;transform-box:fill-box;transform-origin:0% 100%}
.sl-awake .sl-dhead{transform:translate(2px,-10px) rotate(-12deg)}
.sl-awake .sl-dtail{animation:sl-wag .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:100% 0%}
@keyframes sl-wag{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
.sl-z{animation:sl-zz 2.4s ease-in-out infinite}.sl-awake .sl-z{display:none}
@keyframes sl-zz{0%{opacity:0;transform:translate(0,0)}50%{opacity:1}100%{opacity:0;transform:translate(6px,-12px)}}
.sl-drip{animation:sl-fall 1.1s linear infinite}
@keyframes sl-fall{0%{transform:translateY(0);opacity:.9}90%{opacity:.9}100%{transform:translateY(128px);opacity:0}}
.sl-splash{transform-box:fill-box;transform-origin:center bottom;animation:sl-splat 1.1s ease-out infinite}
@keyframes sl-splat{0%{transform:scale(.2);opacity:0}20%{opacity:.9}100%{transform:scale(1.4);opacity:0}}
.sl-boat{animation:sl-rock 1.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom}
@keyframes sl-rock{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.sl-fly{animation:sl-drift ease-in-out infinite alternate}
@keyframes sl-drift{0%{transform:translate(0,0);opacity:.2}50%{opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:.3}}
.sl-flame{transform-box:fill-box;transform-origin:center bottom;animation:sl-flick .5s ease-in-out infinite alternate}
@keyframes sl-flick{from{transform:scale(.85,1)}to{transform:scale(1.05,1.15)}}
@media(prefers-reduced-motion:reduce){.sl-awake .sl-dtail,.sl-z,.sl-drip,.sl-splash,.sl-boat,.sl-fly,.sl-flame{animation:none}}`;
if(window.SC&&SC.on)SC.on('state',st=>{dog.classList.toggle('sl-awake',st===1)});

/* ---------- rain: drips and splashes off the awning, a paper boat ---------- */
const wet=mk('');wet.style.display='none';svg.append(wet);
{let h='';for(let i=0;i<14;i++){const x=150+i*66+(i%3)*9,d=(i*0.37)%1.1;
  h+=`<line class="sl-drip" x1="${x}" y1="198" x2="${x}" y2="206" stroke="#bcd7ff" stroke-width="2" stroke-linecap="round" style="animation-delay:-${d.toFixed(2)}s"/>`;
  h+=`<path class="sl-splash" d="M${x-8} 330 q4 -8 8 0 q4 -8 8 0" fill="none" stroke="#bcd7ff" stroke-width="1.6" style="animation-delay:-${d.toFixed(2)}s"/>`}
 for(let i=0;i<10;i++){const x=175+i*92;h+=`<path class="sl-splash" d="M${x-6} 80 q3 -6 6 0 q3 -6 6 0" fill="none" stroke="#bcd7ff" stroke-width="1.4" style="animation-delay:-${(i*.29).toFixed(2)}s"/>`}
 wet.innerHTML=h}
let boatT=0;
function boatPass(){
  if(!rainOn()||still||document.hidden)return;
  const g=mk(`<g class="sl-boat"><path d="M-18 0 L18 0 L12 8 L-12 8 Z" fill="#f7e8c6"/><path d="M-10 0 L0 -16 L10 0 Z" fill="#ffffff"/><path d="M-26 9 H26" stroke="#bcd7ff" stroke-width="2" opacity=".7"/></g>`);
  counter.before(g);const v=visible();run(g,v.x0-40,v.x1+40,322,40,1,()=>g.remove());
}
function rainSync(){const on=rainOn();wet.style.display=on?'':'none';clearInterval(boatT);if(on){boatPass();boatT=setInterval(boatPass,24000)}}
{const rb=document.getElementById('rain');if(rb)new MutationObserver(rainSync).observe(rb,{attributes:true,attributeFilter:['aria-pressed']})}

/* ---------- lightning: a bolt in the sky and the shop lights flicker ---------- */
const glow=svg.querySelector('rect[fill="url(#glow)"]'),bulbs=document.getElementById('lights');
function bolt(near){
  if(still)return;const v=visible(),x=v.x0+80+Math.random()*(v.x1-v.x0-160);let d=`M${x.toFixed(0)} 0`,cx=x,cy=0;
  while(cy<(near?150:100)){cx+=Math.random()*36-18;cy+=14+Math.random()*16;d+=` L${cx.toFixed(0)} ${cy.toFixed(0)}`}
  const g=mk(`<path d="${d}" stroke="#ffffff" stroke-width="${near?5:3}" fill="none" stroke-linejoin="round" opacity=".95"/><path d="${d}" stroke="#bcd7ff" stroke-width="${near?14:8}" fill="none" opacity=".35"/>`);
  skyLayer.append(g);setTimeout(()=>g.remove(),near?260:180);
  const fl=[[0,.35],[90,1],[160,.25],[260,1]];fl.forEach(([t,o])=>setTimeout(()=>{if(glow)glow.style.opacity=o;if(bulbs)bulbs.style.opacity=o},t));
}
if(window.SC&&SC.on)SC.on('thunder',e=>bolt(e&&e.near));

/* ---------- fireflies (summer nights) and diyas (around Diwali) ---------- */
const flies=mk('');svg.append(flies);
const diyas=mk('');svg.append(diyas);
const DIWALI=['2026-11-08','2027-10-29','2028-10-17','2029-11-05','2030-10-26'];   // Lakshmi Puja, Drik Panchang
function seasonal(force){
  const now=new Date(),h=forced??now.getHours(),m=now.getMonth(),night=h>=19||h<6;
  const summer=force==='summer'||(m>=3&&m<=8);
  flies.innerHTML=(night&&summer)?Array.from({length:12},(_,i)=>{const x=(i*97)%1180+10,y=60+(i*53)%240,dx=(i%2?1:-1)*(18+i*3),dy=(i%3-1)*16;
    return `<circle class="sl-fly" cx="${x}" cy="${y}" r="2.6" fill="#e9ff8a" style="--dx:${dx}px;--dy:${dy}px;animation-duration:${3+i%4}s;filter:drop-shadow(0 0 4px #e9ff8a)"/>`}).join(''):'';
  const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  const diwali=force==='diwali'||DIWALI.some(d=>{const t=Date.parse(d);return Math.abs(today-t)<=2*864e5});
  diyas.innerHTML=diwali?Array.from({length:15},(_,i)=>{const x=190+i*58;
    return `<g transform="translate(${x} 80)"><path d="M-10 0 Q0 9 10 0 Z" fill="#b5562b"/><path d="M-10 0 H10" stroke="#ffb627" stroke-width="2"/>
      <path class="sl-flame" d="M0 -1 Q-4 -7 0 -14 Q4 -7 0 -1 Z" fill="#ffcf3a" style="animation-delay:-${(i*.13).toFixed(2)}s;filter:drop-shadow(0 0 4px #ffb627)"/></g>`}).join(''):'';
}
seasonal();setInterval(seasonal,600000);
window.SC_STREET_SEASON=k=>seasonal(k);

window.SC_STREET_PREVIEW=h=>{forced=h;applyTime();seasonal()};
window.SC_STREET_PASS=k=>{busy=false;pass(k)};
})();
