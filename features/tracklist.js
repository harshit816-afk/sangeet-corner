/* Song-by-song chapters for long non-stop sets.
   Data: window.SC_TRACKS = {VIDEOID:[[seconds,"Song title"],...]} from data/tracklists-a.js and -b.js.
   Fills #chapters for the set now loaded when it belongs to the open shelf, highlights the song
   playing, turns +4m into "next song" and shows "Now: <song>" in the radio subtitle. */
(()=>{
 const SC=window.SC;if(!SC||!SC.st||!SC.ALL)return;
 const st=SC.st,$=SC.$,box=$('chapters');if(!box)return;
 const TR=()=>window.SC_TRACKS||{};
 const fmt=s=>{s=Math.max(0,s|0);const h=s/3600|0,m=(s%3600)/60|0,x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
 const SHOW=12;

 const css=document.createElement('style');
 css.textContent=`
#chapters:empty{display:none}
.tl-wrap{max-width:1240px;margin:0 0 18px;padding:14px;border-radius:14px;background:#ffffff08;box-shadow:inset 0 0 0 1px var(--line)}
.tl-h{font-family:"Yatra One",serif;font-weight:400;font-size:20px;color:var(--gold);margin:0 0 4px}
.tl-sub{margin:0 0 10px;color:var(--soft);font-size:14px}
.tl-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:6px}
.tl-b{width:100%;min-height:44px;display:flex;align-items:center;gap:10px;padding:6px 10px;border:0;border-radius:10px;background:#ffffff0d;color:var(--ink);font:inherit;font-size:15px;text-align:left;cursor:pointer;overflow-wrap:anywhere}
.tl-b:hover{background:#ffffff1a}
.tl-b:focus-visible,.tl-more:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.tl-t{font-variant-numeric:tabular-nums;color:var(--soft);font-size:13px;min-width:4.2em;flex:none}
.tl-b.tl-on{background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608}
.tl-b.tl-on .tl-t{color:#6e3a1f}
.tl-more{margin-top:10px;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--gold);background:none;color:var(--gold);font:inherit;font-size:15px;cursor:pointer}
@media (prefers-reduced-motion:reduce){.tl-b{transition:none}}`;
 document.head.append(css);

 let cur=null,list=null,vid='',open=false,on=-1,pend=0,ruler=0;

 /* the video actually in the player: the main id or one of its fallbacks */
 function activeVid(t){
  if(st.ready&&!st.link&&st.idx===t.i&&st.yt&&st.yt.getVideoData){
   try{const v=(st.yt.getVideoData()||{}).video_id;if(v&&(v===t.id||t.alts.includes(v)))return v}catch(e){}}
  return t.id}
 function lookup(t){if(!t||!t.jb)return null;const v=activeVid(t),l=TR()[v];return Array.isArray(l)&&l.length?{v,l}:null}

 function draw(){
  const t=SC.ALL[st.idx],f=t&&t.si===st.sel?lookup(t):null;
  if(!f){if(cur||box.firstChild)box.replaceChildren();cur=null;list=null;vid='';on=-1;return}
  if(cur===t&&vid===f.v&&box.firstChild){mark();return}
  if(cur!==t)open=false;
  cur=t;list=f.l;vid=f.v;on=-1;
  const w=document.createElement('div');w.className='tl-wrap';
  const h=document.createElement('h3');h.className='tl-h';h.textContent='Songs in this set';
  const p=document.createElement('p');p.className='tl-sub';p.textContent=t.t+' · '+list.length+' songs · tap one to jump to it';
  const ol=document.createElement('ol');ol.className='tl-list';
  list.forEach((c,k)=>{const li=document.createElement('li');if(!open&&k>=SHOW)li.hidden=true;
   const b=document.createElement('button');b.type='button';b.className='tl-b';b.dataset.k=k;
   const s=document.createElement('span');s.className='tl-t';s.textContent=fmt(c[0]);
   const n=document.createElement('span');n.textContent=c[1];
   b.append(s,n);b.setAttribute('aria-label',c[1]+', at '+fmt(c[0]));li.append(b);ol.append(li)});
  w.append(h,p,ol);
  if(list.length>SHOW){const m=document.createElement('button');m.type='button';m.className='tl-more';
   const lab=()=>{m.textContent=open?'Show fewer':'Show all '+list.length+' songs';m.setAttribute('aria-expanded',open)};lab();
   m.addEventListener('click',()=>{open=!open;ol.querySelectorAll('li').forEach((li,k)=>{li.hidden=!open&&k>=SHOW&&k!==on});lab()});w.append(m)}
  box.replaceChildren(w);mark()}

 /* chapter index for a time in seconds */
 const at=s=>{if(!list)return -1;let k=-1;for(let j=0;j<list.length;j++){if(list[j][0]<=s+.5)k=j;else break}return k};

 function mark(){
  if(!cur||!list)return;
  const live=st.ready&&!st.link&&st.idx===cur.i,k=live?at(SC.time()):-1;
  if(k!==on){on=k;box.querySelectorAll('.tl-b').forEach(b=>{const x=+b.dataset.k===k;b.classList.toggle('tl-on',x);x?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
   if(x&&b.parentNode.hidden)b.parentNode.hidden=false})}
  if(live&&k>=0){const s=$('nowS'),txt='Now: '+list[k][1];if(s&&s.textContent!==txt)s.textContent=txt}}

 /* polling while playing */
 function tick(){clearInterval(ruler);ruler=0;if(st.playing&&cur)ruler=setInterval(()=>{if(!st.playing||!cur){clearInterval(ruler);ruler=0;return}mark()},1000)}

 function seekTo(t,sec,title){
  clearInterval(pend);
  if(st.link){SC.play(t.i);return}
  const go=()=>{const f=lookup(t);let s=sec;
   if(f&&f.v!==vid){const c=f.l.find(x=>x[1]===title);if(!c)return;s=c[0]}
   SC.seek(s);if(!st.playing&&st.yt&&st.yt.playVideo)try{st.yt.playVideo()}catch(e){}
   setTimeout(mark,300)};
  if(st.idx===t.i&&st.ready&&st.yt&&st.yt.getDuration&&(st.yt.getDuration()||0)>0){go();return}
  if(st.idx!==t.i||!st.playing)SC.play(t.i);
  if(st.link)return;
  const t0=Date.now();
  pend=setInterval(()=>{
   if(st.idx!==t.i||Date.now()-t0>5000){clearInterval(pend);return}
   if(st.ready&&st.playing&&st.yt&&(st.yt.getDuration&&st.yt.getDuration()||0)>0){clearInterval(pend);go()}},250)}

 box.addEventListener('click',e=>{const b=e.target.closest('.tl-b');if(!b||!cur||!list)return;
  const c=list[+b.dataset.k];if(c)seekTo(cur,c[0],c[1])});

 /* +4m becomes "next song" when the set has chapters */
 addEventListener('click',e=>{
  if(!e.target||!e.target.closest||!e.target.closest('#fwd'))return;
  const t=SC.ALL[st.idx];if(!st.ready||st.link||!t)return;
  const f=lookup(t);if(!f)return;
  const now=SC.time(),n=f.l.find(c=>c[0]>now+1);if(!n)return;
  e.stopPropagation();e.preventDefault();SC.seek(n[0]);setTimeout(()=>{if(cur)mark()},300)},true);

 function fwdLabel(){const b=$('fwd');if(!b)return;const t=SC.ALL[st.idx],f=t&&lookup(t);
  if(f){if(!b.dataset.tlTitle)b.dataset.tlTitle=b.getAttribute('title')||'';b.title='Next song in this set'}
  else if(b.dataset.tlTitle!==undefined){b.title=b.dataset.tlTitle;delete b.dataset.tlTitle}}

 const sync=()=>{try{draw();fwdLabel();tick()}catch(e){console.error('[tracklist]',e)}};
 SC.on('shelf',sync);SC.on('track',sync);
 SC.on('state',()=>setTimeout(sync,0));
 SC.on('ready',sync);
 sync();
})();
