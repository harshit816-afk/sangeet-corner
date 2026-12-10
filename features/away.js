/* Sangeet Corner · "Chai break" — what happens when the visitor steps away.
   Motion ideas adapted from React Bits (reactbits.dev, MIT + Commons Clause), rebuilt in plain JS:
   SplitText (letters drop in), ShinyText (shine sweep), BlurText, CurvedLoop (names on a wave),
   ClickSpark-style burst. The shop scene underneath is not changed.

   Away  (no mouse/touch/key/scroll for SC_AWAY_IDLE ms, default 60 s, or the cursor leaves the window):
   - a metal shop shutter rolls down over the street with a bounce, a padlock swings
   - a painted "चाय ब्रेक" board swings on the shutter
   - "आप कहाँ चले गए?" drops in letter by letter with a gold shine
   - singer names glide along a wave across the shutter
   - the rest of the page dims; the radio and the YouTube player stay lit and uncovered
   - the browser tab reads "♪ Waiting for you…"
   Back:
   - the shutter springs up, marigold petals and sparks burst out of the shop
   - "स्वागत है! Welcome back" pops in, the bulbs come on one by one, the sign flickers on
   Reduced motion: plain fades, no bursts. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SC=window.SC||{};
const IDLE=+(window.SC_AWAY_IDLE||60000);
const LEAVE=2500;
const scene=document.getElementById('scene'),svg=document.getElementById('sceneSvg'),deck=document.querySelector('.deck');
if(!scene||!svg||!deck)return;

const css=document.createElement('style');css.textContent=`
.deck{z-index:4}
#scVeil{position:fixed;pointer-events:none;z-index:3;border-radius:22px;opacity:0;
 box-shadow:0 0 0 200vmax rgba(8,1,4,.62),0 0 60px 30px rgba(8,1,4,.4);transition:opacity 1.4s ease}
body.sc-away #scVeil{opacity:1}

#scShut{position:absolute;inset:0;z-index:3;pointer-events:none;transform:translateY(-104%);visibility:hidden;
 background:
  linear-gradient(90deg,#0006,transparent 6%,transparent 94%,#0006),
  repeating-linear-gradient(180deg,#8d8f96 0 3px,#c9ccd2 3px 9px,#9a9ca3 9px 13px,#5d5f66 13px 16px);
 box-shadow:0 8px 24px #000c;overflow:hidden}
#scShut::after{content:"";position:absolute;left:0;right:0;bottom:0;height:16px;background:linear-gradient(#6b6e75,#3b3d42);border-top:2px solid #d7d9de}
#scShut.down{visibility:visible;animation:scDrop 1.1s cubic-bezier(.5,0,.75,0) forwards}
#scShut.up{visibility:visible;animation:scLift .85s cubic-bezier(.2,.9,.3,1.15) forwards}
@keyframes scDrop{0%{transform:translateY(-104%)}62%{transform:translateY(0)}74%{transform:translateY(-6%)}86%{transform:translateY(0)}93%{transform:translateY(-1.6%)}100%{transform:translateY(0)}}
@keyframes scLift{0%{transform:translateY(0)}12%{transform:translateY(2%)}100%{transform:translateY(-106%)}}

.scLock{position:absolute;left:50%;bottom:2px;width:26px;height:30px;margin-left:-13px;transform-origin:50% 0;animation:scSwing 2.4s ease-in-out infinite}
.scLock i{position:absolute;left:5px;top:0;width:16px;height:14px;border:4px solid #c9a227;border-bottom:0;border-radius:10px 10px 0 0}
.scLock b{position:absolute;left:0;top:11px;width:26px;height:19px;border-radius:4px;background:linear-gradient(#f2c84b,#a77a12);box-shadow:inset 0 0 0 1px #6b4c08}

.scBoard{position:absolute;right:4%;top:6%;z-index:1;transform-origin:50% -24px;animation:scSwing 3.2s ease-in-out infinite;
 font:400 clamp(14px,2.4vw,28px)/1.1 'Yatra One',serif;color:#2a0a14;background:linear-gradient(#ffd25e,#ffb627);
 padding:.45em .8em .55em;border-radius:6px;box-shadow:0 6px 0 #a1561a,0 10px 18px #0008;text-align:center}
.scBoard small{display:block;font:600 clamp(9px,1.1vw,13px) system-ui,sans-serif;color:#5a1a0c;margin-top:.2em}
.scBoard::before,.scBoard::after{content:"";position:absolute;top:-24px;width:2px;height:24px;background:#3a3a3a}
.scBoard::before{left:22%}.scBoard::after{right:22%}
@keyframes scSwing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}

.scHead{position:absolute;left:0;right:0;top:11%;text-align:center;padding:0 4%}
.scH1{font:400 clamp(24px,5.6vw,70px)/1.05 'Yatra One',serif;letter-spacing:.01em}
.scH1 span{display:inline-block;opacity:0;transform:translateY(-70px) rotate(-14deg) scale(1.3);color:#ffc93c;
 text-shadow:0 3px 0 #2a0a14,0 -1px 0 #2a0a14,2px 0 0 #2a0a14,-2px 0 0 #2a0a14,0 0 22px #ff3d7f}
#scShut.down .scH1 span{animation:scLetter .7s cubic-bezier(.2,1.4,.4,1) forwards,scGlint 2.8s ease-in-out infinite;animation-delay:calc(1s + var(--i)*70ms),calc(2.4s + var(--i)*90ms)}
@keyframes scGlint{0%,70%,100%{filter:none}80%{filter:brightness(1.7) drop-shadow(0 0 8px #fff6d8)}}
@keyframes scLetter{to{opacity:1;transform:none}}
.scH2{margin-top:.5em;font:600 clamp(12px,1.7vw,20px) system-ui,sans-serif;color:#1d0710;opacity:0;filter:blur(10px);
 background:#ffe2b0d9;display:inline-block;padding:.3em .9em;border-radius:999px}
#scShut.down .scH2{animation:scBlur .9s ease 2s forwards}
@keyframes scBlur{to{opacity:1;filter:blur(0)}}

.scWave{position:absolute;left:0;top:clamp(120px,27vw,330px);width:100%;height:auto;aspect-ratio:1440/120;overflow:visible}
.scWave text{font:400 34px 'Yatra One',serif;fill:#2a0a14;text-transform:uppercase;letter-spacing:2px}
.scWave .gl{fill:#ff3d7f}

#scHello{position:fixed;left:50%;top:clamp(110px,22vw,260px);z-index:6;pointer-events:none;transform:translate(-50%,-50%) scale(.3);opacity:0;
 font:400 clamp(30px,6vw,70px)/1 'Yatra One',serif;color:#ffb627;text-shadow:0 4px 0 #2a0a14,0 0 24px #ff3d7f;white-space:nowrap}
#scHello small{display:block;text-align:center;font:700 .32em system-ui,sans-serif;color:#ffe2b0;letter-spacing:.2em;text-transform:uppercase;margin-top:.3em}
#scHello.go{animation:scHi 1.9s cubic-bezier(.2,1.5,.4,1) forwards}
@keyframes scHi{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}25%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-62%) scale(.95)}}
#scBurst{position:fixed;inset:0;z-index:5;pointer-events:none}
@media(max-width:640px){.scBoard{display:none}.scHead{top:7%}.scH2{font-size:11px}.scWave{width:240%;left:-70%;top:clamp(96px,30vw,200px)}}

@media(prefers-reduced-motion:reduce){
 #scShut.down,#scShut.up{animation:none}#scShut.down{transform:none}#scShut.up{visibility:hidden}
 .scLock,.scBoard,.scH1{animation:none}.scH1 span{opacity:1;transform:none;animation:none!important}.scH2{opacity:1;filter:none;animation:none!important}
 #scHello.go{animation:none}}
`;document.head.appendChild(css);

/* ---------- build ---------- */
const veil=document.createElement('div');veil.id='scVeil';veil.setAttribute('aria-hidden','true');document.body.appendChild(veil);

const seg=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):[...s];
const letters=seg('आप कहाँ चले गए?').map((c,i)=>c===' '?' ':`<span style="--i:${i}">${c}</span>`).join('');

const names=(SC.SG||[]).map(g=>g.n.split(' ')[0]).filter((v,i,a)=>a.indexOf(v)===i);
const loop=(names.length?names:['Lata','Kishore','Rafi','Asha','Mukesh','Shreya','Sonu','Sunidhi','Arijit']).join('  ✦  ')+'  ✦  ';
const W=1440,amp=18,base=60,k=Math.PI*2/960;let d=`M-200,${(base+amp*Math.cos(k*(-200-W/2))).toFixed(1)}`;
for(let x=-180;x<=W+200;x+=20)d+=` L${x},${(base+amp*Math.cos(k*(x-W/2))).toFixed(1)}`;

const shut=document.createElement('div');shut.id='scShut';shut.setAttribute('aria-hidden','true');
shut.innerHTML=`
 <div class="scBoard">चाय ब्रेक ☕<small>Gone for chai · move to open</small></div>
 <div class="scHead"><div class="scH1">${letters}</div><div class="scH2">The songs are waiting for you · move, tap or press any key</div></div>
 <svg class="scWave" viewBox="0 0 ${W} 120" preserveAspectRatio="xMidYMid meet"><defs><path id="scWaveP" d="${d}"/></defs>
  <text><textPath id="scWaveT" href="#scWaveP">${(loop+loop+loop).replace(/✦/g,'<tspan class="gl">✦</tspan>')}</textPath></text></svg>
 <div class="scLock"><i></i><b></b></div>`;
scene.appendChild(shut);

const hello=document.createElement('div');hello.id='scHello';hello.setAttribute('aria-hidden','true');
hello.innerHTML='स्वागत है!<small>Welcome back</small>';document.body.appendChild(hello);
const cv=document.createElement('canvas');cv.id='scBurst';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);

/* ---------- curved loop: names glide along the wave ---------- */
const tp=shut.querySelector('#scWaveT');let off=0,raf=0,lastT=0,loopLen=0;
function glide(t){if(!lastT)lastT=t;const dt=Math.min(64,t-lastT);lastT=t;
 if(!loopLen){try{loopLen=tp.getComputedTextLength()/3}catch(e){loopLen=1200}}
 off-=dt*.06;if(loopLen&&off<-loopLen)off+=loopLen;tp.setAttribute('startOffset',off.toFixed(1));
 raf=requestAnimationFrame(glide)}

/* ---------- veil: keep the radio + player lit ---------- */
function place(){const kids=[...deck.children].filter(k=>k.offsetWidth>0);let L=1e9,T=1e9,R=-1e9,B=-1e9;
 kids.forEach(k=>{const b=k.getBoundingClientRect();L=Math.min(L,b.left);T=Math.min(T,b.top);R=Math.max(R,b.right);B=Math.max(B,b.bottom)});
 const p=10;Object.assign(veil.style,{left:(L-p)+'px',top:(T-p)+'px',width:(R-L+p*2)+'px',height:(B-T+p*2)+'px'})}

/* ---------- burst: marigold petals + sparks (ClickSpark idea) ---------- */
function burst(){if(RM)return;const r=scene.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 const ox=r.left+r.width/2,oy=Math.max(40,r.top+r.height*.45),P=[];const cols=['#ffb627','#ff8c1a','#ff3d7f','#ffe2b0','#ffd25e'];
 for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,s=3+Math.random()*9;
  P.push({x:ox+(Math.random()-.5)*r.width*.5,y:oy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6,r:3+Math.random()*5,rot:Math.random()*6,vr:(Math.random()-.5)*.4,col:cols[i%5],petal:i%3!==0,life:1})}
 let start=0;(function fr(t){if(!start)start=t;const el=(t-start)/1000;c.clearRect(0,0,innerWidth,innerHeight);
  P.forEach(p=>{p.vy+=.28;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life=Math.max(0,1-el/1.8);
   c.save();c.globalAlpha=p.life;c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=p.col;
   if(p.petal){c.beginPath();c.ellipse(0,0,p.r,p.r*.55,0,0,Math.PI*2);c.fill()}else{c.fillRect(-1,-p.r,2,p.r*2)}c.restore()});
  if(el<1.9)requestAnimationFrame(fr);else c.clearRect(0,0,innerWidth,innerHeight)})(performance.now())}

/* ---------- state ---------- */
const sign=[...svg.querySelectorAll('text')].find(t=>/Cassette/.test(t.textContent));
const dogHead=svg.querySelector('.sl-dhead'),dog=dogHead&&dogHead.closest('g[transform]');
let away=false,t=null,title=document.title,grace=0;

function sleep(hold){if(away)return;away=true;grace=Date.now()+(hold||900);place();
 document.body.classList.add('sc-away');shut.classList.remove('up');void shut.offsetWidth;shut.classList.add('down');
 if(dog)dog.classList.remove('sl-awake');
 off=0;lastT=0;if(!RM){cancelAnimationFrame(raf);raf=requestAnimationFrame(glide)}
 if(SC.emit)SC.emit('away',true)}

function wake(){if(!away)return;away=false;
 document.body.classList.remove('sc-away');shut.classList.remove('down');void shut.offsetWidth;shut.classList.add('up');
 setTimeout(()=>{if(!away){shut.classList.remove('up');cancelAnimationFrame(raf)}},900);
 if(!RM){setTimeout(burst,220);hello.classList.remove('go');void hello.offsetWidth;hello.classList.add('go')}
 const bulbs=[...document.querySelectorAll('#lights .bulb')];
 if(!RM){bulbs.forEach(b=>b.style.filter='brightness(.25) saturate(.5)');bulbs.forEach((b,i)=>setTimeout(()=>b.style.filter='',350+i*45))}
 if(sign&&window.SC_MOTION_FLICK&&!RM)setTimeout(()=>window.SC_MOTION_FLICK(true),300);
 if(dog&&SC.st&&SC.st.playing)dog.classList.add('sl-awake');
 if(SC.emit)SC.emit('away',false)}

function poke(){if(away&&Date.now()<grace)return;wake();clearTimeout(t);t=setTimeout(sleep,IDLE)}
['pointermove','pointerdown','keydown','wheel','touchstart','scroll'].forEach(e=>addEventListener(e,poke,{passive:true}));
document.documentElement.addEventListener('mouseleave',()=>{clearTimeout(t);t=setTimeout(sleep,LEAVE)});
addEventListener('resize',()=>away&&place());addEventListener('scroll',()=>away&&place(),{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){title=document.title;document.title='♪ Waiting for you… · Sangeet Corner'}
 else{document.title=title;poke()}});

poke();
window.SC_AWAY={sleep,wake,get away(){return away}};
})();
