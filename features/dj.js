/* DJ console: two YouTube decks (official IFrame API only), an equal-power crossfader,
   tap-tempo, party mode beat clock and our own Web Audio sound pads (synthesised, no samples).
   Coexists with the main radio: when a deck starts, the radio is paused; when the radio
   starts, the decks pause. Players stay visible (>=200x200) whenever they can play.
   API: window.SC_DJ = {load(deck,item), open(scroll?), close(), get bpm, get party,
        setBpm(n), setParty(bool), tap(), pad('horn'|'scratch'|'clap'|'dhol'|'siren'|'rewind'|'drop'), xf(0..1), _state}
   Events: SC.emit('party', bool) on toggle; SC.emit('beat', {bpm, n, t}) each beat while party is on
   (n keeps counting through tempo changes; t = intended beat time on the performance.now() clock). */
(()=>{try{
 const SC=window.SC;if(!SC||window.SC_DJ)return;
 const $=id=>document.getElementById(id);
 const still=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
 const safe=fn=>function(...a){try{return fn.apply(this,a)}catch(e){try{console.warn('[dj]',e)}catch(_){}}};
 const fmt=s=>{s=Math.max(0,s||0);const m=s/60|0,r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1)};
 const el=(tag,cls,txt,attrs)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);return e};

 /* ---------- styles ---------- */
 const css=document.createElement('style');
 css.textContent=`
#dj{padding:clamp(24px,4vw,48px) max(5vw,16px);font-family:Mukta,system-ui,sans-serif;color:#ffe2b0}
#dj *{box-sizing:border-box}
.dj-head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:10px 18px;max-width:1240px;margin:0 auto 14px}
.dj-head h2{font-family:"Yatra One",serif;font-weight:400;font-size:clamp(28px,3.4vw,40px);line-height:1.05;margin:0;color:#ffb627}
.dj-head p{margin:4px 0 0;color:#d9b9a8;font-size:15px}
.dj-rig{max-width:1240px;margin:0 auto;padding:14px;border-radius:16px;background:
 repeating-linear-gradient(90deg,rgba(255,182,39,.05) 0 2px,transparent 2px 14px),linear-gradient(#2a0a14,#1b0509);
 box-shadow:inset 0 0 0 3px #ffb627,inset 0 0 0 6px #2a0a14,inset 0 0 0 8px #ff3d7f55,0 10px 26px rgba(0,0,0,.5);position:relative}
.dj-rig::before{content:"";position:absolute;left:18px;right:18px;top:6px;height:6px;border-radius:3px;
 background:repeating-linear-gradient(90deg,#ffb627 0 8px,transparent 8px 18px,#ff3d7f 18px 26px,transparent 26px 36px);opacity:.7}
.dj-rig[hidden]{display:none}
.dj-grid{display:grid;gap:14px;grid-template-columns:minmax(0,1fr) 210px minmax(0,1fr);grid-template-areas:"a m b" "p p p";margin-top:10px}
@media (max-width:1100px){.dj-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"a b" "m m" "p p"}}
@media (max-width:760px){.dj-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"a" "m" "b" "p"}}
.dj-deck{grid-area:a;background:#1b0509;border:2px solid #5a2230;border-radius:14px;padding:12px;min-width:0}
.dj-deck[data-d="B"]{grid-area:b}
.dj-deck.dj-live{border-color:#ffb627;box-shadow:0 0 0 2px #ffb62733,0 0 18px #ff3d7f33}
.dj-lab{display:flex;align-items:center;gap:10px;background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608;border-radius:10px;padding:8px 12px;min-height:58px}
.dj-letter{font-family:"Yatra One",serif;font-size:28px;line-height:1;color:#ff3d7f;flex:none}
.dj-tt{min-width:0}
.dj-t{font-weight:800;font-size:16px;line-height:1.2;margin:0;overflow-wrap:anywhere}
.dj-s{font-size:13px;margin:0;color:#5a2a12;overflow-wrap:anywhere}
.dj-av{display:flex;gap:12px;align-items:center;margin:12px 0 8px;flex-wrap:wrap}
.dj-scr{width:240px;height:200px;min-width:200px;min-height:200px;border-radius:12px;overflow:hidden;background:#0c0c0e;display:grid;place-items:center;text-align:center;color:#d9b9a8;font-size:14px;flex:none;box-shadow:inset 0 0 0 2px #3a3a40}
.dj-scr iframe{width:100%;height:100%;border:0;display:block}
.dj-scr p{margin:0;padding:14px;line-height:1.35}
.dj-scr b{color:#ffb627;display:block;margin-bottom:4px;font-size:15px}
.dj-vin{width:clamp(96px,26vw,140px);height:auto;flex:none}
.dj-vin .dj-rot{transform-origin:50% 50%;transform-box:fill-box}
.dj-spin .dj-rot{animation:dj-rot var(--dj-dur,1.8s) linear infinite}
@keyframes dj-rot{to{transform:rotate(360deg)}}
.dj-time{font:700 14px ui-monospace,Menlo,monospace;color:#ffb627;margin:0 0 6px;min-height:18px}
.dj-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.dj-row>span.dj-k{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#d9b9a8;min-width:52px}
.dj-b{min-width:44px;min-height:44px;padding:0 12px;border-radius:10px;border:2px solid #3e1d0d;background:radial-gradient(circle at 35% 30%,#fff7e2,#d9bf8c);color:#3a1608;font:800 15px Mukta,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 #3e1d0d;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.dj-b:active{transform:translateY(2px);box-shadow:0 1px 0 #3e1d0d}
.dj-b[aria-pressed="true"]{background:radial-gradient(circle at 35% 30%,#ffd36b,#ffb627);box-shadow:0 3px 0 #3e1d0d,0 0 12px #ffb62799}
.dj-b.dj-pk{background:radial-gradient(circle at 35% 30%,#ff8db2,#ff3d7f);color:#2a0a14}
.dj-b.dj-set{background:radial-gradient(circle at 35% 30%,#ff8db2,#ff3d7f);color:#1b0509}
.dj-b:focus-visible,.dj-sel:focus-visible,#dj input:focus-visible,#dj:focus-visible{outline:3px solid #ffb627;outline-offset:2px}
.dj-b[disabled]{opacity:.45;cursor:default}
.dj-big{min-width:58px;font-size:20px}
.dj-sel{min-height:44px;max-width:100%;flex:1 1 180px;border-radius:10px;border:2px solid #5a2230;background:#2a0a14;color:#ffe2b0;font:600 16px Mukta,system-ui,sans-serif;padding:0 10px}
#dj input[type=range]{accent-color:#ff3d7f;min-height:40px;flex:1 1 120px;min-width:100px}
.dj-mix{grid-area:m;background:#2a0a14;border:2px solid #5a2230;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;align-items:stretch;min-width:0}
.dj-bpm{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0c0306;border-radius:10px;padding:8px 12px;box-shadow:inset 0 0 0 2px #5a2230}
.dj-bpmv{font:700 34px ui-monospace,Menlo,monospace;color:#ff3d7f;text-shadow:0 0 10px #ff3d7f88;line-height:1}
.dj-bpml{font-size:12px;color:#d9b9a8;letter-spacing:.08em}
.dj-led{width:22px;height:22px;border-radius:50%;background:#3a0f1a;box-shadow:inset 0 0 0 2px #5a2230;flex:none;transition:background .08s}
.dj-led.dj-on{background:#ffb627;box-shadow:0 0 14px #ffb627,inset 0 0 0 2px #fff3}
.dj-led.dj-on1{background:#ff3d7f;box-shadow:0 0 16px #ff3d7f,inset 0 0 0 2px #fff3}
.dj-mrow{display:flex;gap:6px;flex-wrap:wrap}.dj-mrow .dj-b{flex:1 1 auto}
.dj-xf{display:flex;align-items:center;gap:8px}
.dj-xf b{font-family:"Yatra One",serif;color:#ffb627;font-size:20px;width:18px;text-align:center}
.dj-meters{display:flex;gap:10px;align-items:center;font-size:12px;color:#d9b9a8}
.dj-meter{flex:1;height:10px;border-radius:5px;background:#0c0306;overflow:hidden;box-shadow:inset 0 0 0 1px #5a2230}
.dj-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb627,#ff3d7f)}
.dj-pads{grid-area:p;background:#2a0a14;border:2px solid #5a2230;border-radius:14px;padding:12px}
.dj-pads h3{font-family:"Yatra One",serif;font-weight:400;color:#ffb627;margin:0 0 8px;font-size:22px}
.dj-pgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
@media (max-width:900px){.dj-pgrid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:480px){.dj-pgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dj-pad{position:relative;min-height:72px;border-radius:12px;border:2px solid #3e1d0d;cursor:pointer;font:800 15px Mukta,system-ui,sans-serif;color:#1b0509;background:linear-gradient(#ffd36b,#ffb627);box-shadow:0 4px 0 #3e1d0d;padding:8px 6px;touch-action:manipulation;user-select:none;-webkit-user-select:none;line-height:1.15}
.dj-pad:nth-child(even){background:linear-gradient(#ff8db2,#ff3d7f)}
.dj-pad:active,.dj-pad.dj-hit{transform:translateY(3px);box-shadow:0 1px 0 #3e1d0d;filter:brightness(1.15)}
.dj-pad[aria-pressed="true"]{outline:3px solid #ffe2b0;outline-offset:-6px;filter:brightness(1.1)}
.dj-pad kbd{position:absolute;top:4px;left:7px;font:700 11px ui-monospace,monospace;opacity:.7}
.dj-pad span{display:block;font-size:22px}
.dj-pad:focus-visible{outline:3px solid #ffe2b0;outline-offset:2px}
.dj-foot{margin:10px 0 0;font-size:13px;color:#d9b9a8}
.dj-msg{font-size:13px;color:#d9b9a8;min-height:18px;margin:4px 0 0}
@media (max-width:420px){#dj{padding:22px 8px}.dj-rig{padding:10px}.dj-deck{padding:10px}.dj-scr{width:200px}.dj-av{gap:8px}.dj-b{padding:0 9px}}
@media (prefers-reduced-motion:reduce){.dj-spin .dj-rot{animation:none}.dj-led{transition:none}.dj-b:active,.dj-pad:active,.dj-pad.dj-hit{transform:none}}`;
 document.head.append(css);

 /* ---------- section placement ---------- */
 const sec=el('section','',null,{id:'dj','aria-label':'DJ console',tabindex:'-1'});
 {const srch=$('srch'),otd=$('onthisday');
  if(srch&&srch.parentNode)srch.after(sec);else if(otd&&otd.parentNode)otd.before(sec);
  else{const s=$('shelfBand');if(s&&s.parentNode)s.before(sec);else document.body.append(sec)}}

 /* ---------- state ---------- */
 const S={xf:.5,bpm:100,party:false,beatN:0,padVol:.7,automix:false,open:false,hushed:0,pads:{},dhol:false,yt:'wait',
  A:null,B:null};
 const mkDeck=k=>({k,item:null,player:null,ready:false,playing:false,rate:1,rates:[.75,1,1.25],vol:80,eff:0,
  cues:[null,null,null],loop:0,loopStart:0,base:0,t0:0,err:''});
 S.A=mkDeck('A');S.B=mkDeck('B');
 const ytOK=()=>{try{return !SC.isLink()&&!!(window.YT&&window.YT.Player&&window.YT.loaded)}catch(e){return false}};
 const ytOff=()=>{try{return !!SC.isLink()}catch(e){return true}};

 /* ---------- header + rig ---------- */
 const head=el('div','dj-head');
 const ht=el('div');ht.append(el('h2','','🎛 DJ console'),el('p','','Shaadi-wala setup: two decks, a crossfader, a dhol and the air horn. Load a song on each side and mix.'));
 const tog=el('button','dj-b dj-pk','Open the DJ console',{type:'button','aria-expanded':'false','aria-controls':'dj-rig'});
 head.append(ht,tog);
 const rig=el('div','dj-rig',null,{id:'dj-rig'});rig.hidden=true;
 const grid=el('div','dj-grid');rig.append(grid);
 sec.append(head,rig);

 /* ---------- vinyl svg ---------- */
 function vinyl(k){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 120 120');s.setAttribute('class','dj-vin');s.setAttribute('aria-hidden','true');
  let g='<g class="dj-rot"><circle cx="60" cy="60" r="58" fill="#0c0c0e" stroke="#ffb627" stroke-width="2"/>';
  for(let r=52;r>24;r-=4)g+=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="#2a2a30" stroke-width="1"/>`;
  g+=`<path d="M60 4 A56 56 0 0 1 108 32" fill="none" stroke="#ffffff22" stroke-width="6"/>
  <circle cx="60" cy="60" r="22" fill="${k==='A'?'#ff3d7f':'#ffb627'}"/><circle cx="60" cy="60" r="22" fill="none" stroke="#ffe2b0" stroke-width="1.5" stroke-dasharray="3 3"/>
  <text x="60" y="58" text-anchor="middle" font-family="Yatra One,serif" font-size="16" fill="#2a0a14">${k}</text>
  <path d="M46 66 h28" stroke="#2a0a14" stroke-width="1.2" opacity=".6"/><text x="60" y="75" text-anchor="middle" font-family="Mukta,system-ui,sans-serif" font-size="6" font-weight="700" fill="#2a0a14">SC · 45</text><circle cx="60" cy="60" r="2.5" fill="#1b0509"/></g>
  <g><circle cx="108" cy="12" r="7" fill="#5a2230"/><path d="M108 12 L82 58" stroke="#d9bf8c" stroke-width="4" stroke-linecap="round"/><rect x="77" y="54" width="10" height="9" rx="2" fill="#ffe2b0" transform="rotate(30 82 58)"/></g>`;
  s.innerHTML=g;return s}

 /* ---------- decks UI ---------- */
 const U={};
 function btn(txt,label,cls){const b=el('button','dj-b'+(cls?' '+cls:''),txt,{type:'button'});if(label)b.setAttribute('aria-label',label);return b}
 function buildDeck(k){const d=S[k],u={};U[k]=u;
  const box=el('div','dj-deck',null,{'data-d':k,role:'group','aria-label':'Deck '+k});
  const lab=el('div','dj-lab');const tt=el('div','dj-tt');u.t=el('p','dj-t','Empty deck');u.s=el('p','dj-s','Load a song below, or send one from search');
  tt.append(u.t,u.s);lab.append(el('span','dj-letter',k),tt);
  const av=el('div','dj-av');u.scr=el('div','dj-scr');u.host=el('div','',null,{id:'dj-yt'+k});u.scr.append(u.host);
  u.vin=vinyl(k);av.append(u.scr,u.vin);
  u.time=el('p','dj-time','0:00.0 · x1',{'aria-live':'off'});
  /* transport */
  const r1=el('div','dj-row');u.play=btn('▶','Play deck '+k,'dj-big');u.play.setAttribute('aria-pressed','false');
  u.cue=btn('CUE','Cue deck '+k+' to the start');u.nm=btn('◂ nudge','Nudge deck '+k+' back');u.np=btn('nudge ▸','Nudge deck '+k+' ahead');
  r1.append(u.play,u.cue,u.nm,u.np);
  const r2=el('div','dj-row');r2.append(el('span','dj-k','Hot cue'));u.hc=[0,1,2].map(i=>{const b=btn(String(i+1),'Hot cue '+(i+1)+' on deck '+k+' (empty: tap to set)');b.dataset.hc=i;r2.append(b);return b});
  const r3=el('div','dj-row');r3.append(el('span','dj-k','Loop'));u.l4=btn('4 beats','Loop 4 beats on deck '+k);u.l8=btn('8 beats','Loop 8 beats on deck '+k);
  u.l4.setAttribute('aria-pressed','false');u.l8.setAttribute('aria-pressed','false');r3.append(u.l4,u.l8);
  u.tr=el('div','dj-row');
  const r5=el('div','dj-row');r5.append(el('span','dj-k','Volume'));u.vol=el('input','',null,{type:'range',min:'0',max:'100',value:String(d.vol),'aria-label':'Deck '+k+' volume'});r5.append(u.vol);
  const r6=el('div','dj-row');u.pick=el('select','dj-sel',null,{'aria-label':'Load a song on deck '+k});r6.append(u.pick);
  u.msg=el('p','dj-msg','',{'aria-live':'polite'});
  box.append(lab,av,u.time,r1,r2,r3,u.tr,r5,r6,u.msg);
  /* events */
  u.play.addEventListener('click',safe(()=>toggle(d)));
  u.cue.addEventListener('click',safe(()=>{seek(d,0);if(d.playing)pause(d)}));
  u.nm.addEventListener('click',safe(()=>seek(d,time(d)-.1)));
  u.np.addEventListener('click',safe(()=>seek(d,time(d)+.1)));
  u.l4.addEventListener('click',safe(()=>setLoop(d,4)));u.l8.addEventListener('click',safe(()=>setLoop(d,8)));
  u.vol.addEventListener('input',safe(()=>{d.vol=+u.vol.value;mixVols()}));
  u.pick.addEventListener('change',safe(()=>{const v=u.pick.value;u.pick.value='';pickLoad(k,v)}));
  u.hc.forEach((b,i)=>{let tm=0,long=false;
   b.addEventListener('pointerdown',safe(()=>{long=false;clearTimeout(tm);tm=setTimeout(()=>{long=true;clearCue(d,i)},650)}));
   const stop=()=>clearTimeout(tm);b.addEventListener('pointerup',stop);b.addEventListener('pointerleave',stop);b.addEventListener('pointercancel',stop);
   b.addEventListener('contextmenu',e=>{e.preventDefault()});
   b.addEventListener('click',safe(e=>{clearTimeout(tm);if(long){long=false;return}if(e.shiftKey){clearCue(d,i);return}hotCue(d,i)}))});
  /* drag & drop from search / crate: JSON item in application/json or text/plain */
  box.addEventListener('dragover',e=>{e.preventDefault()});
  const USABLE=['application/x-sc-item','application/json','text/plain','text/uri-list'];
  box.addEventListener('drop',safe(e=>{const dt=e.dataTransfer;if(!dt)return;const types=[...(dt.types||[])];if(!USABLE.some(t=>types.includes(t)))return;
   e.preventDefault();let s='';try{s=dt.getData('application/x-sc-item')||dt.getData('application/json')||dt.getData('text/plain')||dt.getData('text/uri-list')}catch(_){}
   s=String(s||'').slice(0,4000);let it=null;try{it=JSON.parse(s)}catch(_){}
   if(!it||typeof it!=='object'){const line=s.split(/\r?\n/).find(x=>x.trim()&&x[0]!=='#')||'';let id=null;
    try{id=window.SC_SEARCH&&typeof SC_SEARCH._parse==='function'?SC_SEARCH._parse(line):null}catch(_){}
    if(!id){const m=/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})(?![\w-])/.exec(line)||/^\s*([\w-]{11})\s*$/.exec(line);id=m&&m[1]}
    it=id?{id,t:'YouTube video',singer:'',src:'link'}:null}
   if(it)load(k,it)}));
  return box}

 /* ---------- mixer UI ---------- */
 const M={};
 function buildMixer(){const m=el('div','dj-mix',null,{role:'group','aria-label':'Mixer'});
  const bp=el('div','dj-bpm');const bv=el('div');M.bpm=el('div','dj-bpmv','100',{'aria-live':'polite'});bv.append(M.bpm,el('div','dj-bpml','BPM'));
  M.led=el('div','dj-led',null,{'aria-hidden':'true'});bp.append(bv,M.led);
  const tr=el('div','dj-mrow');M.tap=btn('TAP','Tap tempo','dj-pk');M.dn=btn('−','Slower by 1 BPM');M.up=btn('+','Faster by 1 BPM');tr.append(M.tap,M.dn,M.up);
  M.party=btn('🎉 Party mode','Party mode','dj-pk');M.party.setAttribute('aria-pressed','false');
  const xf=el('div','dj-xf');M.xf=el('input','',null,{type:'range',min:'0',max:'100',value:'50','aria-label':'Crossfader, A left, B right'});xf.append(el('b','','A'),M.xf,el('b','','B'));
  M.auto=btn('Auto-mix A→B · 8 s','Auto-mix to the other deck over 8 seconds');M.auto.setAttribute('aria-pressed','false');
  M.center=btn('Centre fader','Put the crossfader in the middle');
  const mt=el('div','dj-meters');M.mA=el('div','dj-meter');M.mA.append(el('i'));M.mB=el('div','dj-meter');M.mB.append(el('i'));mt.append('A',M.mA,M.mB,'B');
  M.note=el('p','dj-msg','',{'aria-live':'polite'});
  m.append(bp,tr,M.party,xf,mt,M.auto,M.center,M.note);
  M.tap.addEventListener('pointerdown',safe(e=>{e.preventDefault();tap()}));
  M.tap.addEventListener('keydown',safe(e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}}));
  M.dn.addEventListener('click',safe(()=>setBpm(S.bpm-1)));M.up.addEventListener('click',safe(()=>setBpm(S.bpm+1)));
  M.party.addEventListener('click',safe(()=>setParty(!S.party)));
  M.xf.addEventListener('input',safe(()=>{stopAuto();S.xf=+M.xf.value/100;mixVols()}));
  M.auto.addEventListener('click',safe(()=>S.automix?stopAuto():autoMix()));
  M.center.addEventListener('click',safe(()=>{stopAuto();S.xf=.5;M.xf.value=50;mixVols()}));
  return m}

 /* ---------- pads UI ---------- */
 const PADS=[['horn','📯','Air horn'],['scratch','💿','Scratch'],['clap','👏','Clap'],['dhol','🥁','Dhol beat'],['siren','🚨','Siren'],['rewind','⏪','Rewind'],['drop','💥','Bass drop']];
 const P={};
 function buildPads(){const p=el('div','dj-pads',null,{role:'group','aria-label':'Sound pads'});p.append(el('h3','','Sound pads'));
  const g=el('div','dj-pgrid');P.btns={};
  PADS.forEach(([k,ic,name],i)=>{const b=el('button','dj-pad',null,{type:'button','data-pad':k,'aria-label':name+' (key '+(i+1)+')'});
   const kb=el('kbd','',String(i+1));const ico=el('span','',ic,{'aria-hidden':'true'});b.append(kb,ico,document.createTextNode(name));
   if(k==='dhol')b.setAttribute('aria-pressed','false');
   b.addEventListener('click',safe(()=>pad(k)));g.append(b);P.btns[k]=b});
  const vr=el('div','dj-row');vr.append(el('span','dj-k','Pads'));P.vol=el('input','',null,{type:'range',min:'0',max:'100',value:'70','aria-label':'Sound pad volume'});vr.append(P.vol);
  P.vol.addEventListener('input',safe(()=>{S.padVol=+P.vol.value/100;if(au.bus)au.bus.gain.setTargetAtTime(S.padVol,au.ctx.currentTime,.02)}));
  p.append(g,vr,el('p','dj-foot','Keys 1–7 fire the pads while the console has focus. Pads are made live in your browser, no recordings. The dhol follows the BPM.'));
  return p}

 grid.append(buildDeck('A'),buildMixer(),buildDeck('B'),buildPads());

 /* ---------- deck screen panels ---------- */
 function screen(d){const u=U[d.k];if(!u)return;
  if(d.player)return; /* the live player owns the screen */
  u.scr.textContent='';
  const p=el('p');
  if(S.yt==='off'){p.append(el('b','','Player can\'t run here'),document.createTextNode('This page is blocking YouTube. Decks play once the site is on its web host. Pads, crossfader, tap-tempo and party mode work right now.'))}
  else if(S.yt==='wait'){p.append(el('b','','Warming up the deck…'),document.createTextNode(d.item?'Getting the player ready.':'Load a song to start.'))}
  else{p.append(el('b','',d.item?'Ready':'Deck '+d.k),document.createTextNode(d.item?'Press play.':'Load a song to start.'))}
  u.scr.append(p,u.host)}

 /* ---------- YouTube players (official IFrame API only) ---------- */
 function makePlayer(d){if(d.player||!d.item||!ytOK())return;const u=U[d.k];
  u.scr.textContent='';u.host=el('div','',null,{id:'dj-yt'+d.k});u.scr.append(u.host);
  d.pid=d.item.id;d.player=new YT.Player(u.host,{width:'100%',height:'100%',videoId:d.item.id,
   playerVars:{playsinline:1,rel:0,modestbranding:1,controls:1,disablekb:1,iv_load_policy:3},
   events:{onReady:safe(()=>{d.ready=true;try{const r=d.player.getAvailablePlaybackRates()||[];if(r.length){const pref=r.filter(x=>x===.75||x===1||x===1.25);d.rates=pref.length>=2?pref:r.slice()}}catch(e){}
     if(!d.rates.includes(d.rate))d.rate=1;drawRates(d);mixVols();
     if(d.item&&d.item.id!==d.pid){try{d.player.cueVideoById(d.item.id);d.pid=d.item.id}catch(e){}}
     const go=d.wantPlay&&canPlay();d.wantPlay=false;if(go)play(d);else paint(d)}),
    onStateChange:safe(e=>{if(e.data===1&&!canPlay()){try{d.player.pauseVideo()}catch(_){}d.playing=false;paint(d);return}
     if(e.data===1){d.playing=true;d.err='';hushRadio()}else if(e.data===2||e.data===0||e.data===5){d.playing=false}
     if(e.data===0)d.loop=0;paint(d)}),
    onError:safe(()=>{const it=d.item;d.alts=d.alts||(it&&it.alt?String(it.alt).split(',').filter(Boolean):[]);
     if(d.alts.length){try{d.player.cueVideoById(d.alts.shift());return}catch(e){}}
     d.playing=false;d.err='This upload won\'t play outside YouTube. Try another song.';paint(d)})}})}

 function resolveYT(){const was=S.yt;S.yt=ytOK()?'ok':ytOff()?'off':'wait';
  if(S.yt!==was){['A','B'].forEach(k=>{const d=S[k];if(S.yt==='ok'&&d.playing&&!d.player){d.playing=false;d.wantPlay=true}if(S.yt==='ok'&&d.item&&S.open)makePlayer(d);screen(d);drawRates(d);paint(d)})}
  return S.yt!=='wait'}
 /* the main page can switch to link mode later (player errors) */
 SC.on('blocked',safe(()=>{resolveYT();['A','B'].forEach(k=>{const d=S[k];if(d.playing&&!real(d))pause(d)})}));

 /* ---------- transport ---------- */
 const now=()=>performance.now();
 const real=d=>!!(d.player&&d.ready);
 function time(d){if(real(d)){try{return d.player.getCurrentTime()||0}catch(e){return 0}}
  return d.playing?d.base+(now()-d.t0)/1000*d.rate:d.base}
 function seek(d,s){s=Math.max(0,+s||0);if(real(d)){try{d.player.seekTo(s,true)}catch(e){}}d.base=s;d.t0=now();paint(d)}
 const canPlay=()=>S.open&&!document.hidden;
 function play(d){if(!d.item){U[d.k].msg.textContent='Load a song on deck '+d.k+' first.';return}
  if(!canPlay()){d.wantPlay=false;U[d.k].msg.textContent='Open the console to play.';return}
  hushRadio();d.err='';
  if(real(d)){try{d.player.playVideo()}catch(e){}d.playing=true}
  else if(S.yt==='ok'&&!d.player){d.wantPlay=true;makePlayer(d);d.playing=false}
  else if(S.yt==='ok'&&d.player){d.wantPlay=true}
  else{d.base=time(d);d.t0=now();d.playing=true} /* no player here: run the deck's clock so cues/loops/spin still work */
  paint(d)}
 function pause(d){if(real(d)){try{d.player.pauseVideo()}catch(e){}}if(!real(d)&&d.playing){d.base=time(d)}d.playing=false;d.wantPlay=false;paint(d)}
 function toggle(d){d.playing?pause(d):play(d)}
 function hotCue(d,i){if(!d.item){U[d.k].msg.textContent='Load a song first.';return}
  if(d.cues[i]==null){d.cues[i]=time(d);U[d.k].msg.textContent='Hot cue '+(i+1)+' set at '+fmt(d.cues[i])+'. Shift-click or long-press to clear.'}
  else{seek(d,d.cues[i]);if(!d.playing)play(d)}
  paint(d)}
 function clearCue(d,i){d.cues[i]=null;U[d.k].msg.textContent='Hot cue '+(i+1)+' cleared.';paint(d)}
 function setLoop(d,beats){if(d.loop===beats){d.loop=0}else{d.loop=beats;d.loopStart=time(d)}paint(d)}
 function setRate(d,r){if(real(d)){let ok=[];try{ok=d.player.getAvailablePlaybackRates()||[]}catch(e){}
   if(!ok.includes(r))return;try{d.player.setPlaybackRate(r)}catch(e){}}
  else{d.base=time(d);d.t0=now()}
  d.rate=r;paint(d)}
 function drawRates(d){const u=U[d.k];if(!u)return;u.tr.textContent='';u.tr.append(el('span','dj-k','Tempo'));
  d.rates.forEach(r=>{const b=btn('x'+r,'Deck '+d.k+' tempo '+r);b.setAttribute('aria-pressed',String(r===d.rate));b.dataset.rate=r;
   b.addEventListener('click',safe(()=>{setRate(d,r);drawRates(d)}));u.tr.append(b)})}

 /* loop + clock tick */
 setInterval(safe(()=>{if(!S.open)return;['A','B'].forEach(k=>{const d=S[k];
  if(d.loop&&d.playing){const len=d.loop*60/S.bpm;if(time(d)>=d.loopStart+len)seek(d,d.loopStart)}
  if(d.playing||d.loop)U[k].time.textContent=label(d)})}),40);
 function label(d){return fmt(time(d))+' · x'+d.rate+(d.loop?' · loop '+d.loop:'')}

 /* ---------- equal-power crossfader through setVolume ---------- */
 function mixVols(){const gA=Math.cos(S.xf*Math.PI/2),gB=Math.sin(S.xf*Math.PI/2);
  [['A',gA],['B',gB]].forEach(([k,g])=>{const d=S[k];d.eff=Math.round(d.vol*g);if(real(d)){try{d.player.setVolume(d.eff)}catch(e){}}
   const m=k==='A'?M.mA:M.mB;if(m)m.firstChild.style.width=d.eff+'%'})}
 let autoT=0;
 function autoMix(){stopAuto();const from=S.xf,to=from<.5?1:0,inc=S[to?'B':'A'],out=S[to?'A':'B'];
  if(!inc.item){M.note.textContent='Load a song on deck '+inc.k+' to mix into.';return}
  if(!inc.playing)play(inc);S.automix=true;M.auto.setAttribute('aria-pressed','true');M.note.textContent='Mixing into deck '+inc.k+'…';
  const t0=now(),dur=8000;
  autoT=setInterval(safe(()=>{const p=Math.min(1,(now()-t0)/dur);S.xf=from+(to-from)*p;M.xf.value=Math.round(S.xf*100);mixVols();
   if(p>=1){stopAuto();if(out.playing)pause(out);M.note.textContent='Now on deck '+inc.k+'.'}}),50)}
 function stopAuto(){if(autoT){clearInterval(autoT);if(M.note&&/Mixing/.test(M.note.textContent))M.note.textContent='Auto-mix stopped.'}autoT=0;S.automix=false;if(M.auto)M.auto.setAttribute('aria-pressed','false');
  M.auto.textContent=S.xf<.5?'Auto-mix A→B · 8 s':'Auto-mix B→A · 8 s'}

 /* ---------- coexist with the main radio ---------- */
  function hushRadio(){const st=SC.st;try{if(st&&st.ready&&!st.link&&st.yt&&st.playing&&st.yt.pauseVideo){st.yt.pauseVideo();S.hushed++}}catch(e){}}
 SC.on('state',safe(s=>{if(s===1){stopAuto();['A','B'].forEach(k=>{if(S[k].playing)pause(S[k])});if(S.pads.dhol)stopDhol()}}));
 /* no background play: pause decks when the tab is hidden */
 document.addEventListener('visibilitychange',safe(()=>{if(document.hidden){stopAuto();['A','B'].forEach(k=>{const d=S[k];d.wantPlay=false;if(d.playing&&real(d))pause(d)})}}));

 /* ---------- paint ---------- */
 function paint(d){const u=U[d.k];if(!u)return;
  u.t.textContent=d.item?d.item.t||'Untitled':'Empty deck';
  u.s.textContent=d.item?[d.item.singer,d.item.film,d.item.y].filter(Boolean).join(' · ')||'YouTube':'Load a song below, or send one from search';
  u.play.textContent=d.playing?'❚❚':'▶';u.play.setAttribute('aria-pressed',String(d.playing));u.play.setAttribute('aria-label',(d.playing?'Pause':'Play')+' deck '+d.k);
  u.vin.classList.toggle('dj-spin',d.playing&&!still());u.vin.style.setProperty('--dj-dur',(1.8/(d.rate||1)).toFixed(2)+'s');
  u.vin.closest('.dj-deck').classList.toggle('dj-live',d.playing);
  u.hc.forEach((b,i)=>{const c=d.cues[i];b.classList.toggle('dj-set',c!=null);b.textContent=c==null?String(i+1):(i+1)+' · '+fmt(c);
   b.setAttribute('aria-label','Hot cue '+(i+1)+' on deck '+d.k+(c==null?' (empty: tap to set)':' at '+fmt(c)+' (tap to jump, shift-click or long-press to clear)'))});
  u.l4.setAttribute('aria-pressed',String(d.loop===4));u.l8.setAttribute('aria-pressed',String(d.loop===8));
  u.time.textContent=label(d);
  if(d.err)u.msg.textContent=d.err}

 /* ---------- loading ---------- */
 const norm=o=>{if(!o||typeof o!=='object')return null;const id=String(o.id||'').trim();if(!/^[\w-]{11}$/.test(id))return null;
  return {t:String(o.t||o.title||'Untitled'),singer:String(o.singer||''),id,film:o.film?String(o.film):'',y:o.y||'',alt:o.alt||'',src:o.src||'sc'}};
 const fromAll=t=>norm({t:t.t,singer:t.singer,id:t.id,film:t.film,y:t.y,alt:t.alt,src:'sc'});
 function load(k,item){k=String(k||'A').toUpperCase()==='B'?'B':'A';const d=S[k],it=norm(item);
  if(!it){if(U[k])U[k].msg.textContent='That item has no video to load.';return false}
  if(!S.open)open(false);
  if(d.playing)pause(d);d.item=it;d.cues=[null,null,null];d.loop=0;d.base=0;d.t0=now();d.err='';d.alts=null;
  if(real(d)){try{d.player.cueVideoById(it.id);d.pid=it.id}catch(e){}}
  else if(S.yt==='ok')makePlayer(d);
  U[k].msg.textContent='Loaded on deck '+k+'.';screen(d);paint(d);return true}
 function crate(){try{const a=JSON.parse(localStorage.getItem('sc-crate')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
 let crateCache=crate();
 function drawPickers(){['A','B'].forEach(k=>{const s=U[k].pick;s.textContent='';
  s.append(el('option','','Load a song on deck '+k+'…',{value:''}),el('option','','📻 Now on radio',{value:'radio'}),el('option','','🎲 Random from shop',{value:'rand'}));
  const g=document.createElement('optgroup');g.label=crateCache.length?'From crate':'From crate (empty, add songs in search)';
  crateCache.forEach((it,i)=>{if(it&&it.id)g.append(el('option','',(it.t||'Untitled')+(it.singer?' · '+it.singer:''),{value:'c'+i}))});s.append(g)})}
 function pickLoad(k,v){if(!v)return;let it=null;
  if(v==='radio'){const t=SC.ALL[SC.st.idx];if(t&&t.jb){U[k].msg.textContent='The radio has a long non-stop set on; picking a single song instead.';it=rand()}else it=t?fromAll(t):null}
  else if(v==='rand')it=rand();
  else if(v[0]==='c')it=norm(crateCache[+v.slice(1)]);
  if(it)load(k,it)}
 function rand(){const pool=SC.ALL.filter(t=>!t.jb&&t.id);return pool.length?fromAll(pool[Math.random()*pool.length|0]):null}
 SC.on('crate',safe(items=>{crateCache=Array.isArray(items)?items:crate();drawPickers()}));
 addEventListener('storage',safe(e=>{if(e.key==='sc-crate'){crateCache=crate();drawPickers()}}));

 /* ---------- tempo, tap, party beat clock ---------- */
 function setBpm(v){v=Math.round(Math.max(60,Math.min(200,+v||100)));if(v===S.bpm)return;S.bpm=v;M.bpm.textContent=String(v);if(S.party)retime()}
 let taps=[];
 function tap(){const t=now();if(taps.length&&t-taps[taps.length-1]>2000)taps=[];taps.push(t);if(taps.length>8)taps.shift();
  if(taps.length>=2){const iv=(taps[taps.length-1]-taps[0])/(taps.length-1);setBpm(60000/iv)}
  flash(true)}
 let clk=0,clkStart=0;
 function restartClock(){clearTimeout(clk);clkStart=now();S.beatN=0;tick()}
 /* tempo change while running: keep counting, next beat one new period after the last one */
 let lastBeat=0;
 function retime(){if(!S.party)return;clearTimeout(clk);const per=60000/S.bpm;clkStart=lastBeat+per-S.beatN*per;
  clk=setTimeout(safe(tick),Math.max(0,clkStart+S.beatN*per-now()))}
 function tick(){if(!S.party)return;const n=S.beatN++,per=60000/S.bpm;lastBeat=clkStart+n*per;
  if(per>=334||n%4===0)flash(n%4===0); /* LED at most ~3 flashes/s */
  SC.emit('beat',{bpm:S.bpm,n,t:clkStart+n*per}); /* t = intended beat time (performance.now clock) */
  const next=clkStart+(n+1)*per; /* drift-corrected: aim at the absolute beat time */
  clk=setTimeout(safe(tick),Math.max(0,next-now()))}
 let ledT=0;function flash(down){if(!M.led||still())return;M.led.classList.add(down?'dj-on1':'dj-on');clearTimeout(ledT);ledT=setTimeout(()=>M.led.classList.remove('dj-on','dj-on1'),90)}
 function setParty(on){on=!!on;if(on===S.party)return;S.party=on;M.party.setAttribute('aria-pressed',String(on));M.party.textContent=on?'🎉 Party mode: ON':'🎉 Party mode';
  SC.emit('party',on);if(on)restartClock();else clearTimeout(clk)}

 /* ---------- Web Audio pads (our own synthesis) ---------- */
 const au={ctx:null,bus:null,noise:null};
 function ac(){if(!au.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
   au.ctx=new C();const comp=au.ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=6;comp.connect(au.ctx.destination);
   au.bus=au.ctx.createGain();au.bus.gain.value=S.padVol;au.bus.connect(comp);
   const len=au.ctx.sampleRate*2,b=au.ctx.createBuffer(1,len,au.ctx.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=Math.random()*2-1;au.noise=b}
  try{if(au.ctx.state==='suspended')au.ctx.resume()}catch(e){}return au.ctx}
 const env=(c,t,peak,a,dur,dest)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(dest||au.bus);return g};
 const osc=(c,type,f,t,dur,dest)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dest);o.start(t);o.stop(t+dur+.05);return o};
 const noise=(c,t,dur,dest)=>{const s=c.createBufferSource();s.buffer=au.noise;s.loop=true;s.connect(dest);s.start(t,Math.random());s.stop(t+dur+.05);return s};
 const filt=(c,type,f,q,dest)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;b.connect(dest);return b};
 function shaper(c,amt,dest){const w=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*amt)}w.curve=cv;w.connect(dest);return w}
 const SND={
  horn(c,t){[[0,.13],[.17,.13],[.34,.75]].forEach(([o,l])=>{const g=env(c,t+o,.32,.015,l),lp=filt(c,'lowpass',2600,1,g),sh=shaper(c,2.2,lp);
    [466,470,698,233].forEach((f,i)=>{const x=osc(c,'sawtooth',f*.96,t+o,l,sh);x.frequency.exponentialRampToValueAtTime(f,t+o+.06)})})},
  scratch(c,t){const g=c.createGain();g.connect(au.bus);const bp=filt(c,'bandpass',600,3,g);noise(c,t,.62,bp);
    const o=c.createOscillator();o.type='sawtooth';const og=c.createGain();og.gain.value=.12;o.connect(og).connect(bp);o.start(t);o.stop(t+.65);
    const pts=[[0,300],[.08,2600],[.16,500],[.24,3000],[.33,400],[.42,2200],[.6,250]];
    pts.forEach(([dt,f],i)=>{if(i===0){bp.frequency.setValueAtTime(f,t);o.frequency.setValueAtTime(f/8,t)}else{bp.frequency.linearRampToValueAtTime(f,t+dt);o.frequency.linearRampToValueAtTime(f/8,t+dt)}});
    g.gain.setValueAtTime(0,t);[[.01,.9],[.07,.2],[.09,.9],[.15,.15],[.17,1],[.23,.2],[.25,.9],[.32,.1],[.34,.9],[.41,.2],[.43,.8],[.6,0]].forEach(([dt,v])=>g.gain.linearRampToValueAtTime(v,t+dt))},
  clap(c,t){const hp=filt(c,'highpass',700,null,au.bus),bp=filt(c,'bandpass',1400,.9,hp);
    [0,.011,.023].forEach(o=>{const g=env(c,t+o,.9,.001,.03,bp);noise(c,t+o,.04,g)});
    const g=env(c,t+.03,.55,.002,.22,bp);noise(c,t+.03,.24,g)},
  siren(c,t){const g=env(c,t,.22,.05,2.4),lp=filt(c,'lowpass',2400,1,g),o=osc(c,'sawtooth',650,t,2.4,lp),o2=osc(c,'square',652,t,2.4,lp);
    for(let i=0;i<3;i++){[o,o2].forEach(x=>{x.frequency.linearRampToValueAtTime(1250,t+i*.8+.4);x.frequency.linearRampToValueAtTime(650,t+i*.8+.8)})}},
  rewind(c,t){const g=env(c,t,.5,.05,1.3),bp=filt(c,'bandpass',4000,2,g);noise(c,t,1.3,bp);bp.frequency.exponentialRampToValueAtTime(250,t+1.2);
    const g2=env(c,t,.22,.04,1.2),lp=filt(c,'lowpass',1800,2,g2),o=osc(c,'sawtooth',900,t,1.2,lp);o.frequency.exponentialRampToValueAtTime(50,t+1.15);
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=14;lg.gain.value=120;lfo.connect(lg).connect(o.frequency);lfo.start(t);lfo.stop(t+1.25)},
  drop(c,t){const g=env(c,t,.95,.01,2.2),sh=shaper(c,3,filt(c,'lowpass',900,null,g));const o=osc(c,'sine',160,t,2.2,sh);o.frequency.exponentialRampToValueAtTime(32,t+1.8);
    const o2=osc(c,'triangle',80,t,2.2,sh);o2.frequency.exponentialRampToValueAtTime(30,t+1.8);
    const ng=env(c,t,.7,.002,.35),lp=filt(c,'lowpass',300,1,ng);noise(c,t,.4,lp)}};
 /* dhol: lookahead scheduler on the audio clock, 8th-note steps, 3-3-2 bhangra feel */
 const BASS=[1,0,0,1,0,0,1,0],TREB=[0,0,1,0,1,1,0,1];
 function dagga(c,t,acc){const g=env(c,t,acc?.95:.7,.003,.4),o=osc(c,'sine',acc?120:105,t,.4,g);o.frequency.exponentialRampToValueAtTime(48,t+.28);
  const ng=env(c,t,.35,.001,.04),lp=filt(c,'lowpass',900,null,ng);noise(c,t,.05,lp)}
 function tilli(c,t){const g=env(c,t,.4,.001,.13),o=osc(c,'triangle',420,t,.14,g);o.frequency.exponentialRampToValueAtTime(300,t+.1);
  const ng=env(c,t,.35,.001,.06),bp=filt(c,'bandpass',3200,1.5,ng);noise(c,t,.07,bp)}
 let dholT=0,dholNext=0,dholStep=0;
 function startDhol(){const c=ac();if(!c)return;hushRadio();S.pads.dhol=true;S.dhol=true;dholStep=0;dholNext=c.currentTime+.05;
  const sched=()=>{try{while(dholNext<c.currentTime+.12){const s=dholStep%8;if(BASS[s])dagga(c,dholNext,s===0);if(TREB[s])tilli(c,dholNext);dholNext+=60/S.bpm/2;dholStep++}}catch(e){}};
  sched();dholT=setInterval(sched,25);P.btns.dhol.setAttribute('aria-pressed','true')}
 function stopDhol(){clearInterval(dholT);dholT=0;S.pads.dhol=false;S.dhol=false;P.btns.dhol.setAttribute('aria-pressed','false')}
 function pad(k){const b=P.btns[k];if(b){b.classList.add('dj-hit');setTimeout(()=>b.classList.remove('dj-hit'),120)}
  if(k==='dhol'){S.pads.dhol?stopDhol():startDhol();return true}
  const c=ac();if(!c||!SND[k])return false;try{SND[k](c,c.currentTime+.01)}catch(e){return false}
  S.pads[k]=(S.pads[k]||0)+1;return true}

 /* keys 1-7 while the console has focus; stop Space from toggling the radio inside the console */
 sec.addEventListener('keydown',safe(e=>{if(e.target.closest('select,textarea,input[type=search],input[type=text]'))return;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const n=+e.key;if(n>=1&&n<=7&&!rig.hidden){e.preventDefault();pad(PADS[n-1][0]);return}
  if(e.code==='Space'&&!e.target.closest('button,input'))e.stopPropagation()}));

 /* ---------- open / close ---------- */
 function open(scroll){if(!S.open){S.open=true;rig.hidden=false;tog.textContent='Close the DJ console';tog.setAttribute('aria-expanded','true');
   ['A','B'].forEach(k=>{if(S.yt==='ok'&&S[k].item)makePlayer(S[k])})}
  if(scroll!==false){try{sec.scrollIntoView({behavior:still()?'auto':'smooth',block:'start'});sec.focus({preventScroll:true})}catch(e){}}}
 function close(){stopAuto();['A','B'].forEach(k=>{const d=S[k];d.wantPlay=false;if(d.playing)pause(d)});stopDhol();setParty(false);
  S.open=false;rig.hidden=true;tog.textContent='Open the DJ console';tog.setAttribute('aria-expanded','false')}
 tog.addEventListener('click',safe(()=>S.open?close():open()));

 /* first draw */
 drawPickers();['A','B'].forEach(k=>{screen(S[k]);drawRates(S[k]);paint(S[k])});mixVols();stopAuto();
 /* watch for the YouTube API: fast for 20 s, then every 5 s, plus page load / radio ready */
 if(!resolveYT()){let n=0;const iv=setInterval(safe(()=>{if(resolveYT())clearInterval(iv);else if(++n===40){clearInterval(iv);const slow=setInterval(safe(()=>{if(resolveYT())clearInterval(slow)}),5000)}}),500)}
 addEventListener('load',safe(()=>resolveYT()));SC.on('ready',safe(()=>resolveYT()));

 window.SC_DJ={load:safe(load),open:safe(open),close:safe(close),
  get bpm(){return S.bpm},get party(){return S.party},
  setBpm:safe(setBpm),setParty:safe(setParty),tap:safe(tap),pad:safe(pad),xf:safe(v=>{stopAuto();S.xf=Math.max(0,Math.min(1,+v||0));M.xf.value=Math.round(S.xf*100);mixVols()}),
  _state:S};
}catch(e){try{console.warn('[dj] disabled',e)}catch(_){}}})();
