/* Composer stations: one cassette chip per music director in data/composers.js
   (window.SC_COMPOSERS). Each composer becomes a custom queue across singers.
   Songs already on the radio (same YouTube id) are reused; the rest use SC.add. */
(()=>{try{
 const SC=window.SC,C=window.SC_COMPOSERS;
 if(!SC||!SC.ALL||!SC.$||!Array.isArray(C)||!C.length)return;
 const box=SC.$('composers');if(!box)return;

 const byId=new Map();SC.ALL.forEach(t=>{if(t.id&&!byId.has(t.id))byId.set(t.id,t)});
 const comps=C.map(c=>{const list=[];(c&&c.songs||[]).forEach(s=>{if(!s||!s.id)return;
   let t=byId.get(s.id);
   if(!t){try{t=SC.add({singer:s.singer||'',t:s.t||'',film:s.film||'',y:s.y||'',w:s.w||'',id:s.id,alt:s.alt||''})}catch(e){t=null}
    if(t)byId.set(s.id,t)}
   if(t&&!list.includes(t))list.push(t)});
  return {key:String(c.key||''),name:String(c.name||''),hi:String(c.hi||''),blurb:String(c.blurb||''),list}}).filter(c=>c.list.length);
 if(!comps.length)return;

 const css=document.createElement('style');
 css.textContent=`
.comp-wrap{max-width:1100px;margin:14px auto 0;padding:0 16px;box-sizing:border-box}
.comp-h{font-family:"Yatra One",serif;font-weight:400;font-size:20px;color:var(--gold,#ffb627);margin:0 0 8px}
.comp-h small{font-family:Mukta,system-ui,sans-serif;font-size:14px;font-weight:500;color:var(--soft,#d9b9a8);margin-left:8px}
.comp-row{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.comp-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;max-width:100%;box-sizing:border-box;padding:6px 12px 6px 8px;border:0;border-radius:8px;cursor:pointer;
 background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608;font:600 14px/1.15 Mukta,system-ui,sans-serif;text-align:left;transition:transform .15s ease,background .15s ease}
.comp-chip:hover{transform:translateY(-1px)}
.comp-chip:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
.comp-reels{display:inline-flex;gap:3px;flex:none;padding:4px 5px;border-radius:4px;background:#3e1d0d}
.comp-reels i{display:block;width:9px;height:9px;border-radius:50%;background:#f7e8c6;box-shadow:inset 0 0 0 2px #6e3a1f}
.comp-txt{display:flex;flex-direction:column;min-width:0}
.comp-txt b{font-weight:700;overflow-wrap:anywhere}
.comp-txt small{font-size:12px;font-weight:500;color:#6e3a1f}
.comp-chip[aria-pressed=true]{background:linear-gradient(#ffcf5c,#ffb627);box-shadow:inset 0 0 0 3px #3e1d0d,0 0 0 2px var(--pink,#ff3d7f)}
.comp-chip[aria-pressed=true] .comp-reels i{animation:comp-spin 1.6s linear infinite;background:conic-gradient(#f7e8c6 0 70%,#6e3a1f 0)}
.comp-blurb{margin:8px 0 0;color:var(--soft,#d9b9a8);font:15px/1.4 Mukta,system-ui,sans-serif}
.comp-blurb:empty{display:none}
@keyframes comp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.comp-chip{transition:none}.comp-chip:hover{transform:none}.comp-chip[aria-pressed=true] .comp-reels i{animation:none}}
@media (max-width:480px){.comp-chip{font-size:13px;padding:6px 10px 6px 6px}}`;
 document.head.append(css);

 const wrap=document.createElement('section');wrap.className='comp-wrap';wrap.setAttribute('aria-labelledby','comp-h');
 const h=document.createElement('h2');h.className='comp-h';h.id='comp-h';h.append('Composer stations');
 const hs=document.createElement('small');hs.lang='hi';hs.textContent='संगीतकार';h.append(hs);
 const row=document.createElement('div');row.className='comp-row';row.setAttribute('role','group');row.setAttribute('aria-labelledby','comp-h');
 const blurb=document.createElement('p');blurb.className='comp-blurb';blurb.setAttribute('aria-live','polite');
 const chips=comps.map(c=>{const b=document.createElement('button');b.type='button';b.className='comp-chip';b.dataset.composer=c.key;b.setAttribute('aria-pressed','false');
  b.title=c.list.length+' songs';
  const r=document.createElement('span');r.className='comp-reels';r.setAttribute('aria-hidden','true');r.append(document.createElement('i'),document.createElement('i'));
  const tx=document.createElement('span');tx.className='comp-txt';const nb=document.createElement('b');nb.textContent=c.name;const sm=document.createElement('small');sm.textContent=c.hi;sm.lang='hi';tx.append(nb,sm);
  b.append(r,tx);row.append(b);return b});
 wrap.append(h,row,blurb);box.append(wrap);

 let active=null;
 function mark(c){active=c||null;chips.forEach((b,n)=>b.setAttribute('aria-pressed',String(comps[n]===active)));blurb.textContent=active?active.blurb:''}

 row.addEventListener('click',e=>{const b=e.target.closest('.comp-chip');if(!b)return;
  const c=comps[chips.indexOf(b)];if(!c)return;
  if(active===c){SC.setQueue(null);mark(null);return}
  SC.setQueue(c.list,c.name);mark(c);
  SC.play(c.list[0].i)});

 /* another queue (or none) took over: clear the chip */
 SC.on('queue',q=>{if(!active)return;if(q!==active.list)mark(comps.find(c=>c.list===q)||null)});
 /* the era dial drops the custom queue without a queue event */
 document.addEventListener('click',e=>{if(!active||!e.target.closest||!e.target.closest('.st'))return;
  mark(null);if(!SC.st.custom)SC.setQueue(null)});

 if(SC.st.custom){const c=comps.find(x=>x.list===SC.st.custom);if(c)mark(c)}
}catch(e){try{console.error('[composers]',e)}catch(_){}}})();
