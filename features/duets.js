/* Duet stations: one cassette chip per singing pair in data/duets.js (window.SC_DUETS).
   Each pair becomes a custom queue. Songs already on the radio (same YouTube id) are
   reused; the rest are added with SC.add. */
(()=>{try{
 const SC=window.SC,D=window.SC_DUETS;
 if(!SC||!SC.ALL||!SC.$||!Array.isArray(D)||!D.length)return;
 const box=SC.$('duets');if(!box)return;

 /* build one list of playable items per pair */
 const byId=new Map();SC.ALL.forEach(t=>{if(t.id&&!byId.has(t.id))byId.set(t.id,t)});
 const pairs=D.map(d=>{const list=[];(d&&d.songs||[]).forEach(s=>{if(!s||!s.id)return;
   let t=byId.get(s.id);
   if(!t){try{t=SC.add({singer:s.singer||'',t:s.t||'',film:s.film||'',y:s.y||'',w:s.w||'',id:s.id,alt:s.alt||''})}catch(e){t=null}
    if(t)byId.set(s.id,t)}
   if(t&&!list.includes(t))list.push(t)});
  return {key:String(d&&d.key||''),name:String(d&&d.name||''),hi:String(d&&d.hi||''),blurb:String(d&&d.blurb||''),list}}).filter(d=>d.list.length);
 if(!pairs.length)return;

 const css=document.createElement('style');
 css.textContent=`
.duet-wrap{max-width:1100px;margin:14px auto 0;padding:0 16px;box-sizing:border-box}
.duet-h{font-family:"Yatra One",serif;font-weight:400;font-size:20px;color:var(--gold,#ffb627);margin:0 0 8px}
.duet-h small{font-family:Mukta,system-ui,sans-serif;font-size:14px;font-weight:500;color:var(--soft,#d9b9a8);margin-left:8px}
.duet-row{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.duet-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;max-width:100%;box-sizing:border-box;padding:6px 12px 6px 8px;border:0;border-radius:8px;cursor:pointer;
 background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608;font:600 14px/1.15 Mukta,system-ui,sans-serif;text-align:left;transition:transform .15s ease,background .15s ease}
.duet-chip:hover{transform:translateY(-1px)}
.duet-chip:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
.duet-reels{display:inline-flex;gap:3px;flex:none;padding:4px 5px;border-radius:4px;background:#3e1d0d}
.duet-reels i{display:block;width:9px;height:9px;border-radius:50%;background:#f7e8c6;box-shadow:inset 0 0 0 2px #6e3a1f}
.duet-txt{display:flex;flex-direction:column;min-width:0}
.duet-txt b{font-weight:700;overflow-wrap:anywhere}
.duet-txt small{font-size:12px;font-weight:500;color:#6e3a1f}
.duet-chip[aria-pressed=true]{background:linear-gradient(#ffcf5c,#ffb627);box-shadow:inset 0 0 0 3px #3e1d0d,0 0 0 2px var(--pink,#ff3d7f)}
.duet-chip[aria-pressed=true] .duet-reels i{animation:duet-spin 1.6s linear infinite;background:conic-gradient(#f7e8c6 0 70%,#6e3a1f 0)}
.duet-blurb{margin:8px 0 0;color:var(--soft,#d9b9a8);font:15px/1.4 Mukta,system-ui,sans-serif}
.duet-blurb:empty{display:none}
@keyframes duet-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.duet-chip{transition:none}.duet-chip:hover{transform:none}.duet-chip[aria-pressed=true] .duet-reels i{animation:none}}
@media (max-width:480px){.duet-chip{font-size:13px;padding:6px 10px 6px 6px}}`;
 document.head.append(css);

 const wrap=document.createElement('section');wrap.className='duet-wrap';wrap.setAttribute('aria-labelledby','duet-h');
 const h=document.createElement('h2');h.className='duet-h';h.id='duet-h';h.append('Duet stations');
 const hs=document.createElement('small');hs.lang='hi';hs.textContent='जोड़ी के गाने';h.append(hs);
 const row=document.createElement('div');row.className='duet-row';row.setAttribute('role','group');row.setAttribute('aria-labelledby','duet-h');
 const blurb=document.createElement('p');blurb.className='duet-blurb';blurb.setAttribute('aria-live','polite');
 const chips=pairs.map(d=>{const b=document.createElement('button');b.type='button';b.className='duet-chip';b.dataset.duet=d.key;b.setAttribute('aria-pressed','false');
  b.title=d.list.length+' songs';
  const r=document.createElement('span');r.className='duet-reels';r.setAttribute('aria-hidden','true');r.append(document.createElement('i'),document.createElement('i'));
  const tx=document.createElement('span');tx.className='duet-txt';const nb=document.createElement('b');nb.textContent=d.name;const sm=document.createElement('small');sm.textContent=d.hi;sm.lang='hi';tx.append(nb,sm);
  b.append(r,tx);row.append(b);return b});
 wrap.append(h,row,blurb);box.append(wrap);

 let active=null;
 function mark(d){active=d||null;chips.forEach((b,n)=>b.setAttribute('aria-pressed',String(pairs[n]===active)));blurb.textContent=active?active.blurb:''}

 row.addEventListener('click',e=>{const b=e.target.closest('.duet-chip');if(!b)return;
  const d=pairs[chips.indexOf(b)];if(!d)return;
  if(active===d){SC.setQueue(null);mark(null);return}
  SC.setQueue(d.list,d.name);mark(d);
  SC.play(d.list[0].i)});

 /* another queue (or none) took over: clear the chip */
 SC.on('queue',q=>{if(!active)return;if(q!==active.list)mark(pairs.find(d=>d.list===q)||null)});
 /* the era dial drops the custom queue without a queue event */
 document.addEventListener('click',e=>{if(!active||!e.target.closest||!e.target.closest('.st'))return;
  mark(null);if(!SC.st.custom)SC.setQueue(null)});

 /* reflect a duet queue that is already running */
 if(SC.st.custom){const d=pairs.find(x=>x.list===SC.st.custom);if(d)mark(d)}
}catch(e){try{console.error('[duets]',e)}catch(_){}}})();
