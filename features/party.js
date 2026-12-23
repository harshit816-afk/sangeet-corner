/* Party mode for the night shop scene · Designed by Papa Chole
   Listens to SC 'party' (true|false) and SC 'beat' ({bpm,n}) from the DJ deck and decorates #sceneSvg:
   1 a mirror ball drops out of the awning on a chain, spins and throws light specks over shop and street
   2 two coloured spotlights sweep up from the street corners and cross on the beat
   3 the string-light bulbs chase in colours on every beat; the sign flashes on the bar's first beat
   4 a small dancing crowd (turban, kid, ...) in front of the shop and on the footpath bounces, arms up every 8 beats
   5 an LED strip along the counter front and the awning edge cycles with the beats
   6 every 16 beats a marigold + confetti burst (canvas, capped) and the street dog wakes up and wags
   7 a "पार्टी मोड · Party Mode 🎉" banner slides in once when it turns on
   Without beats for 2 s it keeps its own 100 bpm pulse. Beat visuals never change more than 3 times a second.
   Reduced motion: static coloured lights, no spinning, no sweeping, no flashing, no confetti.
   Everything it adds is removed (and every style it touched restored) on off().
   Test/demo: SC_PARTY.on(), SC_PARTY.off(), SC_PARTY.beat(), SC_PARTY.stats(). */
(()=>{
try{
const svg=document.getElementById('sceneSvg'),scene=document.getElementById('scene');if(!svg||!scene)return;
const NS='http://www.w3.org/2000/svg';
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk=(h,cls)=>{const g=document.createElementNS(NS,'g');if(cls)g.setAttribute('class',cls);g.innerHTML=h;return g};
const counter=()=>svg.querySelector('rect[fill="url(#wood)"]');
const COLS=['#ff3d7f','#ffb627','#3de0d0','#ffe2b0','#b46bff'];
const MIN_GAP=334;               // ms between beat visuals: never more than 3 changes per second
const BALL={x:520,y:238,r:20};   // between the window sign and the ceiling fan, inside the phone view

const css=document.createElement('style');
css.textContent=`
#pty-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#pty-banner{position:absolute;left:50%;top:44%;z-index:2;pointer-events:none;transform:translate(-50%,-50%);
 font:400 clamp(18px,3.4vw,34px)/1.1 'Yatra One',serif;color:#2a0a14;white-space:nowrap;
 background:linear-gradient(90deg,#ffb627,#ff3d7f);padding:.35em .9em .4em;border-radius:999px;
 box-shadow:0 0 0 3px #2a0a14,0 0 0 5px #ffe2b0,0 10px 30px #0009;opacity:0}
#pty-banner.pty-in{animation:pty-slide 3.6s cubic-bezier(.2,.9,.3,1.2) forwards}
@keyframes pty-slide{0%{opacity:0;transform:translate(-160%,-50%) rotate(-6deg)}14%{opacity:1;transform:translate(-50%,-50%) rotate(2deg)}
 20%{transform:translate(-50%,-50%) rotate(-1deg)}80%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(60%,-50%) rotate(4deg)}}
.pty-awake .sl-dhead{transform:translate(2px,-10px) rotate(-12deg)}
.pty-awake .sl-dtail{animation:sl-wag .3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:100% 0%}
.pty-awake .sl-z{display:none}
@media(prefers-reduced-motion:reduce){#pty-banner.pty-in{animation:pty-fade 3.6s linear forwards}.pty-awake .sl-dtail{animation:none}}
@keyframes pty-fade{0%,100%{opacity:0}8%,85%{opacity:1}}`;
document.head.append(css);

/* ---------- geometry: what part of the 1200x430 viewBox is on screen, and how to map it to pixels ---------- */
function view(){
  const r=scene.getBoundingClientRect(),W=r.width||1200,H=r.height||430;
  const meet=(svg.getAttribute('preserveAspectRatio')||'').includes('meet');
  const s=meet?Math.min(W/1200,H/430):Math.max(W/1200,H/430);
  const ox=(W-1200*s)/2,oy=H-430*s;
  return {W,H,s,ox,oy,x0:-ox/s,x1:(W-ox)/s};
}

/* ---------- dancers (drawn on the canvas: moving SVG would repaint the whole scene every frame) ---------- */
// local coords: feet at y=0, facing front, adult ~100 units tall; arms hang from shoulders at (±11,-74)
const P=d=>new Path2D(d);
const LEGS=P('M-6 -44 L-10 0 M6 -44 L10 0'),ARM=P('M0 0 Q4 15 0 30');
const TORSO={plain:P('M-13 -76 Q0 -81 13 -76 L10 -42 L-10 -42 Z'),saree:P('M-12 -76 Q0 -80 12 -76 L19 -28 L-19 -28 Z')};
const HEAD=P('M9 -88 A9 9 0 1 1 -9 -88 A9 9 0 1 1 9 -88 Z');
const circ=(x,y,r)=>`M${x+r} ${y} A${r} ${r} 0 1 1 ${x-r} ${y} A${r} ${r} 0 1 1 ${x+r} ${y} Z`;
const HAT={turban:P('M-11 -88 Q-12 -103 0 -104 Q12 -103 11 -88 Q0 -93 -11 -88 Z '+circ(0,-104,3)),saree:P(circ(7,-95,5)),
  cap:P('M-9 -93 Q0 -101 9 -93 Z M-1 -95 H14 V-92 H-1 Z'),curly:P(circ(-6,-95,5)+circ(1,-98,5)+circ(7,-94,5))};
const CROWD=[['turban',1.0,0],['saree',.92,1],['kid',.6,2],['cap',1.04,4],['curly',.95,1],['plain',.98,0]];
function crowdSlots(v){
  // wide: two in front of the window (left), a kid by the kettle, three on the right footpath; narrow: near both screen edges, clear of the kettle
  if(v.x1>=1160&&v.x0<=40)return [[1095,324],[275,330],[990,330],[1172,324],[325,330],[1134,324]];
  const L=Math.max(v.x0+34,170),R=Math.min(v.x1-34,840);
  return [[L,330],[L+44,330],[L+84,330],[R-42,330],[L+128,330],[R,330]];
}
function drawDancer(d,lift){
  const s=v.s*d.s,D='#1a0610';
  cx.setTransform(dpr*s,0,0,dpr*s,dpr*(v.ox+d.x*v.s),dpr*(v.oy+(d.y-lift)*v.s));
  const torso=TORSO[d.kind==='saree'?'saree':'plain'],hat=HAT[d.kind];
  for(const pass of [0,1]){const c=pass?D:d.rim,w=pass?0:3;
    cx.strokeStyle=c;cx.fillStyle=c;cx.lineCap='round';cx.lineJoin='round';
    cx.lineWidth=8+w;cx.stroke(LEGS);
    cx.lineWidth=w||.01;cx.fill(torso);cx.fill(HEAD);if(hat)cx.fill(hat);if(w){cx.stroke(torso);cx.stroke(HEAD);if(hat)cx.stroke(hat)}
    cx.lineWidth=6+w;
    for(const sd of [-1,1]){cx.save();cx.translate(11*sd,-74);cx.rotate(-sd*d.a*Math.PI/180);cx.stroke(ARM);cx.restore()}}
}
function drawBall(yb,t,glow){
  const s=v.s,bx=v.ox+BALL.x*s,by=v.oy+yb*s,r=BALL.r*s,top=v.oy+197*s;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.save();cx.beginPath();cx.rect(0,top,v.W,v.H);cx.clip();
  cx.strokeStyle='#c7cfdb';cx.lineWidth=Math.max(1,2*s);cx.setLineDash([3*s,2*s]);cx.beginPath();cx.moveTo(bx,top-2);cx.lineTo(bx,by-r);cx.stroke();cx.setLineDash([]);
  cx.beginPath();cx.arc(bx,by,r,0,Math.PI*2);cx.save();cx.clip();
  const off=((t*18)%32)*s,tile=facets;cx.drawImage(tile,bx-r-off,by-r,tile.width*s/2,tile.height*s/2);
  cx.fillStyle=shade(bx,by,r);cx.fillRect(bx-r,by-r,2*r,2*r);cx.restore();
  if(glow>0){const g=(.5+.7*glow)*7*s;cx.fillStyle='#fff';cx.beginPath();const gx=bx-8*s,gy=by-9*s;
    cx.moveTo(gx,gy-g);cx.lineTo(gx+g*.2,gy-g*.2);cx.lineTo(gx+g,gy);cx.lineTo(gx+g*.2,gy+g*.2);cx.lineTo(gx,gy+g);cx.lineTo(gx-g*.2,gy+g*.2);cx.lineTo(gx-g,gy);cx.lineTo(gx-g*.2,gy-g*.2);cx.fill()}
  cx.restore();
}
function shade(x,y,r){const g=cx.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r*1.05);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,4,10,.75)');return g}
function makeFacets(){
  // 2x scale texture: 4 rows x 12 columns of mirror tiles, wider than the ball so it can scroll
  const c=document.createElement('canvas');c.width=192;c.height=80;const g=c.getContext('2d');
  const G=['#e9eef5','#9aa4b4','#ffffff','#6c7486','#c7cfdb','#ffd9e6','#fff1c9','#848da0'];
  for(let r=0;r<5;r++)for(let k=0;k<12;k++){g.fillStyle=G[(r*3+k*5)%8];g.fillRect(k*16,r*16,16,16);g.strokeStyle='#3b4150';g.lineWidth=1.6;g.strokeRect(k*16+.8,r*16+.8,14.4,14.4)}
  return c;
}

/* ---------- state ---------- */
let on=false,raf=0,ro=null,banner=null,cv=null,cx=null,dpr=1,facets=null,
    dancers=[],leds=[],ledG=null,v=null,sprite=null,parts=[],specks=[],saved=null,timers=[],
    lastBeat=0,lastExt=0,interval=600,beatN=0,armsUp=false,t0=0,dropT=0,frames=0,busy=0;

function makeSprite(){
  const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,245,225,.8)');gr.addColorStop(1,'rgba(255,240,220,0)');
  g.fillStyle=gr;g.fillRect(0,0,32,32);return c;
}
function size(){
  v=view();if(!cv)return;
  dpr=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(v.W*dpr);cv.height=Math.round(v.H*dpr);
  const slots=crowdSlots(v);dancers.forEach((d,i)=>{d.x=slots[i][0];d.y=slots[i][1]});
  if(RM())drawStatic();
}

function build(){
  const c=counter();
  dancers=CROWD.map(([kind,s,ci],i)=>({kind,s,rim:COLS[(ci+i)%COLS.length],x:0,y:330,ph:i%3===1?.5:0,amp:kind==='kid'?9:6+i%3*1.5,a:14}));
  /* LED strip on the counter front (after the counter's lip so it sits on top) and along the awning edge */
  let l='<defs><linearGradient id="pty-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff3d7f" stop-opacity=".45"/><stop offset="1" stop-color="#ff3d7f" stop-opacity="0"/></linearGradient></defs>';
  for(let x=146;x<1056;x+=23)l+=`<rect class="pty-led" x="${x}" y="340" width="19" height="7" rx="3.5"/>`;
  l+=`<rect x="140" y="347" width="920" height="22" fill="url(#pty-pool)" opacity=".5"/>`;
  for(let x=124;x<1076;x+=24)l+=`<rect class="pty-led" x="${x}" y="194" width="20" height="4" rx="2"/>`;
  ledG=mk(l,'pty-leds');
  const lip=svg.querySelector('rect[x="140"][y="330"][height="8"]')||c;if(lip)lip.after(ledG);else svg.append(ledG);
  leds=[...ledG.querySelectorAll('.pty-led')];
  /* one canvas for ball, crowd, spotlights, specks and confetti: inside #scene, so it never covers the radio or the player */
  cv=document.createElement('canvas');cv.id='pty-fx';cv.setAttribute('aria-hidden','true');scene.append(cv);cx=cv.getContext('2d');
  sprite=sprite||makeSprite();facets=facets||makeFacets();
  specks=Array.from({length:40},(_,i)=>({a:Math.random()*Math.PI*2,r:50+Math.pow(Math.random(),.8)*620,z:1.5+Math.random()*3,
    c:i%5===0?'255,61,127':i%7===0?'255,182,39':i%9===0?'61,224,208':'255,246,230',tw:Math.random()*6}));
  parts=[];
}

/* ---------- the sign, bulbs and dog: remember inline styles so off() restores them exactly ---------- */
const sign=()=>[...svg.querySelectorAll('text')].find(t=>/Cassette/.test(t.textContent));
const bulbs=()=>[...svg.querySelectorAll('#lights .bulb')];
const dog=()=>{const h=svg.querySelector('.sl-dhead');return h&&h.parentNode};
function save(){
  const s=sign();saved={sign:s,signStyle:s&&s.getAttribute('style'),signFill:s?s.style.fill:'',signFilter:s?s.style.filter:'',
    bulbs:bulbs().map(b=>({b,style:b.getAttribute('style'),fill:b.style.fill}))};
  const d=dog();saved.dog=d;saved.dogClass=d&&d.getAttribute('class');
}
const probe=document.createElement('i');
function restoreProp(el,attr,prop,val){
  if(!el)return;el.style[prop]=val||'';
  if(attr===null){if(!el.getAttribute('style'))el.removeAttribute('style');return}
  // nothing else changed it meanwhile: put back the original text exactly (the browser re-serialises style on write)
  probe.setAttribute('style',attr);if(probe.style.cssText===el.style.cssText)el.setAttribute('style',attr);
}
function restore(){
  if(!saved)return;
  saved.bulbs.forEach(o=>restoreProp(o.b,o.style,'fill',o.fill));
  const d=saved.dog;if(d){d.classList.remove('pty-awake');if(saved.dogClass===null&&!d.getAttribute('class'))d.removeAttribute('class')}
  if(saved.sign){restoreProp(saved.sign,saved.signStyle,'fill',saved.signFill);restoreProp(saved.sign,saved.signStyle,'filter',saved.signFilter)}
  saved=null;
}

/* ---------- beats ---------- */
function paintBeat(n){
  bulbs().forEach((b,i)=>{b.style.fill=COLS[(i+n)%COLS.length]});
  leds.forEach((e,i)=>{const k=(i+n)%4;e.setAttribute('fill',COLS[(Math.floor(i/3)+n)%COLS.length]);e.setAttribute('opacity',k===0?'1':k===2?'.75':'.45')});
}
function beat(o){
  if(!on)return;
  const now=performance.now(),bpm=Math.min(220,Math.max(40,+(o&&o.bpm)||100)),n=Number.isFinite(+(o&&o.n))?+o.n:beatN;
  beatN=n+1;interval=60000/bpm;
  if(o&&!o._self)lastExt=now;
  if(RM())return;                                  // static lights only
  if(now-lastBeat<MIN_GAP)return;                  // accessibility: cap visual changes at < 3 per second
  lastBeat=now;
  paintBeat(n);
  armsUp=n%8===0;
  const s=sign();
  if(s&&n%4===0){s.style.fill='#fff3d6';s.style.filter='drop-shadow(0 0 6px #ff3d7f) drop-shadow(0 0 14px #ffb627)';
    timers.push(setTimeout(()=>{if(on&&saved&&s===saved.sign){s.style.fill=saved.signFill||'';s.style.filter=saved.signFilter||''}},Math.min(260,interval*.45)))}
  if(n%16===0){burst();const d=dog();if(d)d.classList.add('pty-awake')}
}
function burst(){
  if(!v)return;const cap=150-specks.length;let room=cap-parts.length;if(room<=0)return;
  const bx=v.ox+BALL.x*v.s,by=v.oy+BALL.y*v.s,k=v.s,count=Math.min(room,70);
  const M=['#ff8c1a','#ffb000','#ffc93c','#ff6a00'],C=['#ff3d7f','#ffe2b0','#3de0d0','#b46bff','#ffb627'];
  for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,sp=(120+Math.random()*320)*k,mari=i%2===0;
    parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-180*k,rot:Math.random()*6,vr:(Math.random()-.5)*10,
      w:(mari?7:6)*k,h:(mari?5:3)*k,c:(mari?M:C)[i%4],m:mari,life:0,max:2.2+Math.random()*1.2})}
}

/* ---------- animation loop (only while on) ---------- */
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function spot(ox,oy,ang,rgb,len,w){
  const g=cx.createLinearGradient(ox,oy,ox+Math.cos(ang)*len,oy+Math.sin(ang)*len);
  g.addColorStop(0,`rgba(${rgb},.55)`);g.addColorStop(.6,`rgba(${rgb},.18)`);g.addColorStop(1,`rgba(${rgb},0)`);
  const sp=w;cx.fillStyle=g;cx.beginPath();cx.moveTo(ox,oy);
  cx.lineTo(ox+Math.cos(ang-sp)*len,oy+Math.sin(ang-sp)*len);cx.lineTo(ox+Math.cos(ang+sp)*len,oy+Math.sin(ang+sp)*len);cx.closePath();cx.fill();
}
function drawLights(p,t,still){
  const W=v.W,H=v.H,s=v.s;
  cx.globalCompositeOperation='screen';
  // spotlights: lean in (cross over the shop) on even beats, open up on odd beats
  const e=still?.5:ease(p%1),k=Math.floor(p)%2?1-e:e,len=Math.hypot(W,H)*1.1;
  const aL=-0.42-k*0.62,aR=-Math.PI-aL;
  const yb=Math.min(H,v.oy+425*s);
  const lx=Math.max(0,v.ox+v.x0*s)+10,rx=Math.min(W,v.ox+v.x1*s)-10;
  cx.globalAlpha=.35;spot(lx,yb,aL,'255,61,127',len,.13);spot(rx,yb,aR,'61,224,208',len,.13);   // soft halo
  cx.globalAlpha=.8;spot(lx,yb,aL,'255,61,127',len,.05);spot(rx,yb,aR,'61,224,208',len,.05);   // core
  // mirror ball specks, turning with the ball
  const bx=v.ox+BALL.x*s,by=v.oy+BALL.y*s,rot=t*.35,boost=still?.6:.55+.35*Math.max(0,1-(performance.now()-lastBeat)/400);
  for(const q of specks){const a=q.a+rot,x=bx+Math.cos(a)*q.r*s,y=by+Math.sin(a)*q.r*.5*s;
    if(x<-8||x>W+8||y<-8||y>H+8)continue;
    const al=Math.min(1,still?.8:(.55+.35*Math.sin(t*2+q.tw))*boost*1.7),z=q.z*s*4.4;
    cx.globalAlpha=al;cx.drawImage(sprite,x-z/2,y-z/2,z,z);
    if(q.c!=='255,246,230'){cx.fillStyle=`rgba(${q.c},${al})`;cx.fillRect(x-1,y-1,2,2)}}
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}
function drawCrowd(f,t,still){
  const cut=v.oy+331*v.s;
  for(const d of dancers){
    let lift=0;
    if(!still){const ff=(f+d.ph)%1;lift=Math.max(0,d.amp*Math.sin(Math.PI*Math.min(1,ff*1.25)));
      const target=armsUp?(d.kind==='kid'?150:158)+8*Math.sin(t*9+d.ph*3):22+26*Math.max(0,Math.sin(Math.PI*ff));d.a+=(target-d.a)*.25}
    const behind=d.y>=330;           // standing behind the counter: hide anything below its top edge
    if(behind){cx.save();cx.setTransform(dpr,0,0,dpr,0,0);cx.beginPath();cx.rect(0,0,v.W,cut);cx.clip()}
    drawDancer(d,lift);
    if(behind)cx.restore();
  }
  cx.setTransform(dpr,0,0,dpr,0,0);
}
function frame(now){
  if(!on)return;raf=requestAnimationFrame(frame);
  const st=performance.now();frames++;
  if(!v)size();
  const t=(now-t0)/1000;
  // own 100 bpm pulse when the DJ sends nothing for 2 s
  if(now-Math.max(lastExt,t0)>2000&&now-lastBeat>=600)beat({bpm:100,n:beatN,_self:1});
  const f=Math.min(1,(now-lastBeat)/interval);
  if(window.SC_AWAY&&SC_AWAY.away){busy+=performance.now()-st;return}   // chai-break shutter is down: nothing to see, skip drawing
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,v.W,v.H);
  // ball drop: it comes out of the awning on its chain with a little bounce
  const dp=Math.min(1,(now-dropT)/1100),bounce=dp<1?1-Math.cos(dp*Math.PI*3.2)*Math.pow(1-dp,2)*.6:1;
  const yb=160+(BALL.y-160)*Math.min(1.15,dp<.35?dp/.35:bounce);
  drawCrowd(f,t,false);
  drawBall(yb,t,Math.max(0,1-f*2));
  const p=lastBeat?(beatN-1)+f:t*1.6;
  drawLights(p,t,false);
  const dt=1/60;
  if(parts.length){const g=600*v.s;
    for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life+=dt;if(q.life>q.max||q.y>v.H+20){parts.splice(i,1);continue}
      q.vy+=g*dt;q.vx*=.985;q.vy*=.985;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;
      cx.save();cx.globalAlpha=Math.min(1,(q.max-q.life)*2);cx.translate(q.x,q.y);cx.rotate(q.rot);cx.fillStyle=q.c;
      if(q.m){cx.beginPath();cx.ellipse(0,0,q.w/2,q.h/2,0,0,Math.PI*2);cx.fill()}else cx.fillRect(-q.w/2,-q.h/2,q.w,q.h);cx.restore()}}
  busy+=performance.now()-st;
}
function drawStatic(){
  if(!cv||!v)return;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,v.W,v.H);
  dancers.forEach((d,i)=>{d.a=i%2?150:30});drawCrowd(0,0,true);
  drawBall(BALL.y,0,0);drawLights(0,0,true);
}

/* ---------- on / off ---------- */
function start(){
  if(on)return;on=true;
  save();build();
  t0=dropT=performance.now();lastBeat=0;lastExt=0;beatN=0;armsUp=false;frames=0;busy=0;
  size();
  // static coloured lights to begin with (and for reduced motion they stay like this)
  paintBeat(0);
  const d=dog();if(d)d.classList.add('pty-awake');
  banner=document.createElement('div');banner.id='pty-banner';banner.setAttribute('aria-hidden','true');banner.textContent='पार्टी मोड · Party Mode 🎉';
  scene.append(banner);requestAnimationFrame(()=>banner&&banner.classList.add('pty-in'));
  timers.push(setTimeout(()=>{if(banner){banner.remove();banner=null}},3800));
  if(window.ResizeObserver){ro=new ResizeObserver(()=>{if(on)size()});ro.observe(scene)}
  if(RM())drawStatic();else raf=requestAnimationFrame(frame);
}
function stop(){
  if(!on)return;on=false;
  cancelAnimationFrame(raf);raf=0;timers.forEach(clearTimeout);timers=[];
  if(ro){ro.disconnect();ro=null}
  [ledG,cv,banner].forEach(e=>e&&e.remove());
  svg.querySelectorAll('.pty-leds').forEach(e=>e.remove());
  restore();
  ledG=cv=cx=banner=null;dancers=[];leds=[];parts=[];specks=[];v=null;
}

window.SC_PARTY={
  on:start,off:stop,
  beat(bpm){beat({bpm:bpm||(60000/interval),n:beatN})},
  get active(){return on},
  stats(){return {on,frames,avgMs:frames?+(busy/frames).toFixed(3):0,particles:parts.length+specks.length,dancers:dancers.length,reduced:RM()}}
};
if(window.SC&&SC.on){
  SC.on('party',x=>{try{x?start():stop()}catch(e){}});
  SC.on('beat',o=>{try{beat(o||{})}catch(e){}});
}
}catch(e){}
})();
