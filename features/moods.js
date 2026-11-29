/* Mood stations: one cassette chip per mood in data/moods.js (window.SC_MOODS).
   Each mood becomes a custom queue that mixes singers and eras. Songs already
   on the radio (same YouTube id) are reused; the rest are added with SC.add. */
(()=>{try{
 const SC=window.SC,M=window.SC_MOODS;
 if(!SC||!SC.ALL||!SC.$||!Array.isArray(M)||!M.length)return;
 const box=SC.$('moods');if(!box)return;

 /* build one list of playable items per mood */
 const byId=new Map();SC.ALL.forEach(t=>{if(t.id&&!byId.has(t.id))byId.set(t.id,t)});
 const moods=M.map(m=>{const list=[];(m.songs||[]).forEach(s=>{if(!s||!s.id)return;
   let t=byId.get(s.id);
   if(!t){try{t=SC.add({singer:s.singer||'',t:s.t||'',film:s.film||'',y:s.y||'',w:s.w||'',id:s.id,alt:s.alt||''})}catch(e){t=null}
    if(t)byId.set(s.id,t)}
   if(t&&!list.includes(t))list.push(t)});
  return {key:String(m.key||''),name:String(m.name||''),hi:String(m.hi||''),blurb:String(m.blurb||''),list}}).filter(m=>m.list.length);
 if(!moods.length)return;

 const css=document.createElement('style');
 css.textContent=`
.mood-wrap{max-width:1100px;margin:14px auto 0;padding:0 16px;box-sizing:border-box}
.mood-h{font-family:"Yatra One",serif;font-weight:400;font-size:20px;color:var(--gold,#ffb627);margin:0 0 8px}
.mood-row{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.mood-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;max-width:100%;box-sizing:border-box;padding:6px 12px 6px 8px;border:0;border-radius:8px;cursor:pointer;
 background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608;font:600 14px/1.15 Mukta,system-ui,sans-serif;text-align:left;transition:transform .15s ease,background .15s ease}
.mood-chip:hover{transform:translateY(-1px)}
.mood-chip:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
.mood-reels{display:inline-flex;gap:3px;flex:none;padding:4px 5px;border-radius:4px;background:#3e1d0d}
.mood-reels i{display:block;width:9px;height:9px;border-radius:50%;background:#f7e8c6;box-shadow:inset 0 0 0 2px #6e3a1f}
.mood-txt{display:flex;flex-direction:column;min-width:0}
.mood-txt b{font-weight:700;overflow-wrap:anywhere}
.mood-txt small{font-size:12px;font-weight:500;color:#6e3a1f}
.mood-chip[aria-pressed=true]{background:linear-gradient(#ffcf5c,#ffb627);box-shadow:inset 0 0 0 3px #3e1d0d,0 0 0 2px var(--pink,#ff3d7f)}
.mood-chip[aria-pressed=true] .mood-reels i{animation:mood-spin 1.6s linear infinite;background:conic-gradient(#f7e8c6 0 70%,#6e3a1f 0)}
.mood-blurb{margin:8px 0 0;color:var(--soft,#d9b9a8);font:15px/1.4 Mukta,system-ui,sans-serif;min-height:0}
.mood-blurb:empty{display:none}
@keyframes mood-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.mood-chip{transition:none}.mood-chip:hover{transform:none}.mood-chip[aria-pressed=true] .mood-reels i{animation:none}}
@media (max-width:480px){.mood-chip{font-size:13px;padding:6px 10px 6px 6px}}`;
 document.head.append(css);

 const wrap=document.createElement('section');wrap.className='mood-wrap';wrap.setAttribute('aria-labelledby','mood-h');
 const h=document.createElement('h2');h.className='mood-h';h.id='mood-h';h.textContent='Mood stations';
 const row=document.createElement('div');row.className='mood-row';row.setAttribute('role','group');row.setAttribute('aria-labelledby','mood-h');
 const blurb=document.createElement('p');blurb.className='mood-blurb';blurb.setAttribute('aria-live','polite');
 const chips=moods.map(m=>{const b=document.createElement('button');b.type='button';b.className='mood-chip';b.dataset.mood=m.key;b.setAttribute('aria-pressed','false');
  b.title=m.list.length+' songs';
  const r=document.createElement('span');r.className='mood-reels';r.setAttribute('aria-hidden','true');r.append(document.createElement('i'),document.createElement('i'));
  const tx=document.createElement('span');tx.className='mood-txt';const nb=document.createElement('b');nb.textContent=m.name;const hs=document.createElement('small');hs.textContent=m.hi;hs.lang='hi';tx.append(nb,hs);
  b.append(r,tx);row.append(b);return b});
 wrap.append(h,row,blurb);box.append(wrap);

 let active=null;
 function mark(m){active=m||null;chips.forEach((b,n)=>b.setAttribute('aria-pressed',String(moods[n]===active)));blurb.textContent=active?active.blurb:''}

 row.addEventListener('click',e=>{const b=e.target.closest('.mood-chip');if(!b)return;
  const m=moods[chips.indexOf(b)];if(!m)return;
  if(active===m){SC.setQueue(null);mark(null);return}
  SC.setQueue(m.list,m.name);mark(m);
  SC.play(m.list[0].i)});

 /* another queue (or none) took over: clear the chip */
 SC.on('queue',q=>{if(!active)return;if(q!==active.list)mark(moods.find(m=>m.list===q)||null)});
 /* the era dial drops the custom queue without a queue event */
 document.addEventListener('click',e=>{if(!active||!e.target.closest||!e.target.closest('.st'))return;
  mark(null);if(!SC.st.custom)SC.setQueue(null)});

 /* reflect a mood queue that is already running */
 if(SC.st.custom){const m=moods.find(x=>x.list===SC.st.custom);if(m)mark(m)}
}catch(e){try{console.error('[moods]',e)}catch(_){}}})();
