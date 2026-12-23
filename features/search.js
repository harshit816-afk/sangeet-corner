/* Search & add songs (section #srch, inserted just before #onthisday).
   Tabs: "In the shop" searches SC.ALL (title / singer / film), instant and offline.
         "YouTube" uses the YouTube Data API v3 search endpoint with the visitor's OWN key
         (pasted under Settings, kept in localStorage 'sc-ytkey', never logged), plus a
         "Paste a YouTube link" box that needs no key (title via the oEmbed endpoint when reachable).
   Results: ▶ Play (plays on the main radio), + Crate, → A / → B (only while window.SC_DJ exists).
   My crate: localStorage 'sc-crate', reorder / remove, "Play crate" = SC.setQueue(list,'My crate').
   Emits SC.emit('crate', items) whenever the crate changes.

   API: window.SC_SEARCH = {
     open(query?)  scroll to the section, focus the box, run query in the current tab
     add(item)     add to the crate (returns true if added, false if already there / invalid)
     crate()       copy of the crate items
     play(item)    play an item on the main radio (adds it to SC.ALL if new); returns the SC item
     toSC(item)    find-or-add an item in SC.ALL, returns the SC item (with .i)
     remove(n), move(n,delta), clear(), tab('shop'|'yt'), search(q) -> Promise<item[]>
     _parse(text)  YouTube link / id parser -> 11-char id or null (exposed for tests)
   }
   item = {t, singer, id, film?, y?, src:'sc'|'yt'|'link'}; items handed to SC_DJ.load / dragged also carry .i and .alt (fallback ids).
   Rows are draggable: dataTransfer 'application/x-sc-item' = JSON item, 'text/plain' = watch URL.

   MOCK MODE (tests / demo): set window.SC_SEARCH_MOCK before or after this file loads.
     true  -> YouTube searches return a few real-looking API-shaped results built from SC.ALL ids
              (titles carry HTML entities to exercise decoding), marked src:'yt'. No network.
     array -> those entries are returned as-is (either API items {id:{videoId},snippet:{...}}
              or plain items {t,singer,id}). Link titles also skip the oEmbed fetch in mock mode. */
(()=>{try{
 const SC=window.SC;if(!SC||!Array.isArray(SC.ALL))return;
 const KEY='sc-ytkey',CK='sc-crate',TK='sc-srch-tab',MAXC=200;
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const TA=document.createElement('textarea');/* RCDATA: entities decode, tags stay literal text, nothing runs */
 const decode=s=>{s=String(s==null?'':s);if(!/&[#a-z0-9]+;/i.test(s))return s;try{TA.innerHTML=s;return TA.value}catch(e){return s}};
 const ID=/^[A-Za-z0-9_-]{11}$/;
 const ERA={g:['#ff3d7f','50s'],r:['#ffb627','70s'],n:['#e8742c','90s'],m:['#8d4a2a','00s']};

 /* ---------- link parser ---------- */
 function parse(text){
  let s=String(text==null?'':text).trim();if(!s)return null;
  if(ID.test(s))return s;
  if(!/^[a-z]+:\/\//i.test(s))s='https://'+s.replace(/^\/+/,'');
  let u;try{u=new URL(s)}catch(e){return null}
  const h=u.hostname.toLowerCase().replace(/^(www|m|music)\./,'');
  const seg=u.pathname.split('/').filter(Boolean);
  let id=null;
  if(h==='youtu.be')id=seg[0];
  else if(h==='youtube.com'||h==='youtube-nocookie.com'){
   id=u.searchParams.get('v');
   if(!id&&/^(shorts|embed|live|v|e)$/.test(seg[0]||''))id=seg[1];
   if(!id&&seg[0]==='attribution_link'){try{return parse('https://youtube.com'+(u.searchParams.get('u')||''))}catch(e){}}
  }
  id=String(id||'');
  return ID.test(id)?id:null}

 /* ---------- item helpers ---------- */
 const norm=o=>{if(!o||!ID.test(String(o.id||'')))return null;
  const it={t:String(o.t||'YouTube song'),singer:String(o.singer||''),id:String(o.id),src:o.src==='sc'||o.src==='link'?o.src:o.src==='yt'?'yt':'sc'};
  if(o.film)it.film=String(o.film);if(o.y)it.y=o.y;if(typeof o.i==='number')it.i=o.i;if(o.jb)it.jb=1;return it};
 const fromSC=t=>norm({t:t.t,singer:t.singer,id:t.id,film:t.film||'',y:t.y||'',src:'sc',i:t.i,jb:t.jb});
 const byId=id=>SC.ALL.find(t=>t.id===id);
 function toSC(it){it=norm(it);if(!it)return null;
  const f=byId(it.id);if(f)return f;
  /* the radio builds some HTML from SC.ALL without escaping: keep markup characters out of added text,
     and si:-3 keeps YouTube adds off every singer shelf (SC.add only joins a shelf when si is -2) */
  const safeTx=v=>String(v==null?'':v).replace(/</g,'‹').replace(/>/g,'›').replace(/&/g,'＆').replace(/"/g,'”').replace(/'/g,'’').replace(/[\u0000-\u001f]/g,' ').trim();
  try{return SC.add({si:-3,e:'',singer:safeTx(it.singer),t:safeTx(it.t)||'YouTube song',film:safeTx(it.film)||'YouTube',y:safeTx(it.y)||'YouTube',w:'',id:it.id,alt:'',src:it.src})}catch(e){return null}}
 const clean=it=>{const c=Object.assign({},it);delete c.i;return c};

 /* ---------- crate ---------- */
 let crate=[];try{crate=(JSON.parse(ls.get(CK)||'[]')||[]).map(norm).filter(Boolean).map(clean)}catch(e){crate=[]}
 function saveCrate(){ls.set(CK,JSON.stringify(crate));drawCrate();try{SC.emit('crate',crate.slice())}catch(e){}}
 function addCrate(it){it=norm(it);if(!it)return false;if(crate.some(c=>c.id===it.id)){say('Already in your crate: '+it.t);return false}
  if(crate.length>=MAXC){say('Your crate is full ('+MAXC+' songs).');return false}
  crate.push(clean(it));saveCrate();say('Added to your crate: '+it.t);return true}

 /* ---------- UI ---------- */
 const css=document.createElement('style');
 css.textContent=`
.srch-card{box-sizing:border-box;max-width:720px;margin:18px auto;padding:18px 20px 20px;border-radius:12px;background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d,0 6px 18px rgba(0,0,0,.35);color:#3a1608;font-family:Mukta,system-ui,sans-serif;position:relative;overflow:hidden;overflow-wrap:anywhere}
.srch-lab{margin:0;font-size:.85rem;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#6e3a1f}
.srch-h{margin:2px 0 12px;font-family:"Yatra One",serif;font-weight:400;font-size:clamp(1.45rem,5vw,1.9rem);line-height:1.15;color:#3a1608}
.srch-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.srch-tab,.srch-b{box-sizing:border-box;min-height:44px;min-width:44px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:4px;border-radius:22px;border:2px solid #3e1d0d;background:transparent;color:#3a1608;font:700 .92rem Mukta,system-ui,sans-serif;cursor:pointer;text-decoration:none;white-space:nowrap}
.srch-tab[aria-selected=true],.srch-b.srch-pri{background:#3a1608;color:#ffb627}
.srch-b:hover:not(:disabled),.srch-tab:hover{background:#6e3a1f;color:#fbeedd}
.srch-b:disabled{opacity:.45;cursor:default}
.srch-card :focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
.srch-row{display:flex;gap:8px;align-items:center}
.srch-in{flex:1 1 auto;min-width:0;min-height:48px;padding:0 14px;border-radius:12px;border:2px solid #3e1d0d;background:#fff8e8;color:#3a1608;font:16px Mukta,system-ui,sans-serif}
.srch-in::placeholder{color:#8a6450}
.srch-link{margin-top:8px}
.srch-link label,.srch-set label{display:block;font-weight:700;font-size:.9rem;margin:0 0 4px}
.srch-msg{margin:8px 0 0;min-height:1.4em;font-size:.95rem;color:#6e3a1f}
.srch-msg.srch-err{color:#a3122f;font-weight:700}
.srch-list{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
.srch-it{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px;border-radius:10px;background:#fbeedd;box-shadow:inset 0 0 0 2px rgba(62,29,13,.25)}
.srch-th{width:96px;height:54px;border-radius:6px;object-fit:cover;background:#3e1d0d;display:block}
.srch-cas{width:96px;height:54px;border-radius:6px;background:var(--c,#ffb627);box-shadow:inset 0 0 0 3px #3e1d0d;position:relative;display:grid;place-items:end center;font:800 .72rem Mukta,system-ui,sans-serif;color:#3a1608;padding-bottom:3px}
.srch-cas::before,.srch-cas::after{content:"";position:absolute;top:12px;width:18px;height:18px;border-radius:50%;background:#3e1d0d;box-shadow:inset 0 0 0 4px #f7e8c6}
.srch-cas::before{left:22px}.srch-cas::after{right:22px}
.srch-tx b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-clamp:3;overflow:hidden;font-size:1rem;line-height:1.25}
.srch-tx small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;color:#6e3a1f;font-size:.88rem;line-height:1.3}
.srch-bs{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.srch-bs .srch-b{padding:0 10px}
.srch-crate{margin-top:18px;padding-top:14px;border-top:2px dashed rgba(62,29,13,.35)}
.srch-ch{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.srch-ch h3{margin:0;font-family:"Yatra One",serif;font-weight:400;font-size:1.3rem}
.srch-crate .srch-it{grid-template-columns:32px minmax(0,1fr) auto}
.srch-n{font:800 1rem Mukta,system-ui,sans-serif;text-align:center;color:#6e3a1f}
.srch-empty{margin:8px 0 0;color:#6e3a1f;font-size:.95rem}
.srch-set{margin-top:16px;border-top:2px dashed rgba(62,29,13,.35);padding-top:8px}
.srch-set summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}
.srch-set p{margin:6px 0;font-size:.9rem;line-height:1.4}
.srch-set a{color:#3a1608}
.srch-note{margin:8px 0 0;padding:10px 12px;border-radius:10px;background:#3a1608;color:#f7e8c6;font-size:.93rem;line-height:1.4}
.srch-note b{color:#ffb627}
.srch-flash{animation:srch-f .6s ease-out}
@keyframes srch-f{from{background:#ffd36b}to{background:#fbeedd}}
@media (max-width:560px){.srch-card{margin:14px 8px;padding:16px 12px}
 .srch-it{grid-template-columns:72px minmax(0,1fr)}.srch-th,.srch-cas{width:72px;height:40px}.srch-cas::before,.srch-cas::after{top:7px;width:14px;height:14px}.srch-cas::before{left:14px}.srch-cas::after{right:14px}
 .srch-bs{grid-column:1/-1;justify-content:flex-start}.srch-crate .srch-it{grid-template-columns:28px minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.srch-card *{transition:none!important;animation:none!important}}`;
 document.head.append(css);

 let sec=document.getElementById('srch');
 if(!sec){sec=document.createElement('section');sec.id='srch';
  const ref=document.getElementById('onthisday');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(sec,ref);
  else{const deckNote=document.getElementById('mode');(deckNote&&deckNote.parentNode)?deckNote.after(sec):document.body.append(sec)}}
 sec.setAttribute('aria-labelledby','srch-h');
 sec.innerHTML=`<div class="srch-card">
 <p class="srch-lab">Any song, any language</p>
 <h2 class="srch-h" id="srch-h">🔎 Search &amp; add songs</h2>
 <div class="srch-tabs" role="tablist" aria-label="Where to search">
  <button class="srch-tab" role="tab" id="srch-t-shop" data-tab="shop" aria-controls="srch-res">In the shop</button>
  <button class="srch-tab" role="tab" id="srch-t-yt" data-tab="yt" aria-controls="srch-res">YouTube</button>
 </div>
 <form class="srch-row" id="srch-f" role="search"><input class="srch-in" id="srch-q" type="search" autocomplete="off" enterkeyhint="search" aria-label="Search songs"><button class="srch-b srch-pri" type="submit">Search</button></form>
 <form class="srch-link" id="srch-lf"><label for="srch-url">Paste a YouTube link</label><div class="srch-row"><input class="srch-in" id="srch-url" type="text" inputmode="url" autocomplete="off" placeholder="youtu.be/… or youtube.com/watch?v=…"><button class="srch-b srch-pri" type="submit">Add</button></div></form>
 <p class="srch-msg" id="srch-msg" role="status" aria-live="polite"></p>
 <div id="srch-res" role="tabpanel"><ul class="srch-list" id="srch-list"></ul></div>
 <div class="srch-crate">
  <div class="srch-ch"><h3 id="srch-ct">My crate</h3><span class="srch-bs"><button class="srch-b srch-pri" id="srch-pc" type="button">▶ Play crate</button><button class="srch-b" id="srch-cc" type="button">Empty</button></span></div>
  <ol class="srch-list" id="srch-crate" aria-labelledby="srch-ct"></ol>
 </div>
 <details class="srch-set" id="srch-set"><summary>⚙ Settings · YouTube search key</summary>
  <p>YouTube search needs your own free key: Google Cloud console › enable <b>YouTube Data API v3</b> › Credentials › Create API key, then restrict it to your site's address. Each search uses 100 of the 10,000 free daily units.</p>
  <label for="srch-key">API key (stays on this device)</label>
  <div class="srch-row"><input class="srch-in" id="srch-key" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…"><button class="srch-b srch-pri" id="srch-ks" type="button">Save</button><button class="srch-b" id="srch-kr" type="button">Remove</button></div>
  <p id="srch-ki"></p>
 </details>
</div>`;
 const $=id=>document.getElementById(id);
 const q=$('srch-q'),list=$('srch-list'),msg=$('srch-msg'),clist=$('srch-crate');
 let tab=ls.get(TK)==='yt'?'yt':'shop',results=[],timer=0,seq=0,ctl=null;
 const cache=new Map();
 const hasDJ=()=>!!(window.SC_DJ&&typeof window.SC_DJ.load==='function');
 function say(t,err){t=String(t||'');if(t.length>160)t=t.slice(0,157)+'…';msg.textContent=t;msg.classList.toggle('srch-err',!!err)}
 const key=()=>(ls.get(KEY)||'').trim();
 const mock=()=>window.SC_SEARCH_MOCK;

 function keyInfo(){const k=key();$('srch-ki').textContent=k?'A key is saved on this device (…'+k.slice(-4)+').':'No key saved yet.';$('srch-key').value=''}
 function setTab(t){tab=t==='yt'?'yt':'shop';ls.set(TK,tab);
  sec.querySelectorAll('.srch-tab').forEach(b=>{const on=b.dataset.tab===tab;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $('srch-res').setAttribute('aria-labelledby','srch-t-'+tab);
  $('srch-lf').hidden=tab!=='yt';
  q.placeholder=tab==='yt'?'Any song on YouTube: English, Hindi, anything…':'Title, singer or film';
  run(true)}

 /* ---------- rendering ---------- */
 const thumb=it=>{
  if(it.src!=='sc'&&!(SC.isLink&&SC.isLink())){return `<img class="srch-th" src="https://i.ytimg.com/vi/${esc(it.id)}/mqdefault.jpg" alt="" loading="lazy" width="96" height="54">`}
  if(it.src!=='sc')return '<span class="srch-cas" style="--c:#ff3d7f" aria-hidden="true">YT</span>';
  const t=typeof it.i==='number'?SC.ALL[it.i]:byId(it.id),e=ERA[(t&&t.e)||'']||['#ffb627','♪'];
  const yr=+((t&&t.y)||it.y),lab=it.jb?'∞':yr>1900?String(yr).slice(2,3)+'0s':e[1];
  return `<span class="srch-cas" style="--c:${e[0]}" aria-hidden="true">${esc(lab)}</span>`};
 const meta=it=>it.jb?(it.singer+' · non-stop set'):[it.singer,it.film&&it.film!=='YouTube'?it.film:'',it.y&&it.y!=='YouTube'?it.y:''].filter(Boolean).join(' · ')||(it.src==='sc'?'':'YouTube');
 function btns(n,where){const ab=hasDJ()?`<button class="srch-b" type="button" data-a="A" data-n="${n}" aria-label="Load on deck A">→ A</button><button class="srch-b" type="button" data-a="B" data-n="${n}" aria-label="Load on deck B">→ B</button>`:'';
  if(where==='res')return `<button class="srch-b srch-pri" type="button" data-a="play" data-n="${n}">▶ Play</button><button class="srch-b" type="button" data-a="crate" data-n="${n}">+ Crate</button>${ab}`;
  const L=crate.length;
  return `<button class="srch-b srch-pri" type="button" data-a="cplay" data-n="${n}" aria-label="Play">▶</button><button class="srch-b" type="button" data-a="up" data-n="${n}" aria-label="Move up"${n===0?' disabled':''}>↑</button><button class="srch-b" type="button" data-a="down" data-n="${n}" aria-label="Move down"${n===L-1?' disabled':''}>↓</button>${ab}<button class="srch-b" type="button" data-a="rm" data-n="${n}" aria-label="Remove from crate">✕</button>`}
 function drawRes(){
  list.innerHTML=results.map((it,n)=>`<li class="srch-it" draggable="true" data-w="res" data-n="${n}">${thumb(it)}<span class="srch-tx"><b>${esc(it.t)}</b><small>${esc(meta(it))}</small></span><span class="srch-bs">${btns(n,'res')}</span></li>`).join('')}
 function drawCrate(flash){
  $('srch-ct').textContent='My crate'+(crate.length?' ('+crate.length+')':'');
  $('srch-pc').disabled=!crate.length;$('srch-cc').disabled=!crate.length;
  clist.innerHTML=crate.length?crate.map((it,n)=>`<li class="srch-it${flash===n&&!RM?' srch-flash':''}" draggable="true" data-w="crate" data-n="${n}"><span class="srch-n">${n+1}</span><span class="srch-tx"><b>${esc(it.t)}</b><small>${esc(meta(it))}</small></span><span class="srch-bs">${btns(n,'crate')}</span></li>`).join(''):'';
  if(!crate.length)clist.innerHTML='<li class="srch-empty">Empty for now. Tap + Crate on any result to line songs up here.</li>'}
 const redraw=()=>{drawRes();drawCrate()};

 /* ---------- shop search ---------- */
 const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0900-\u097f ]+/g,' ');
 function shop(s){const toks=fold(s).split(/\s+/).filter(Boolean);if(!toks.length)return [];
  const seen=new Set(),out=[];
  for(const t of SC.ALL){if(!t||!t.id||seen.has(t.id))continue;
   const g=SC.SG&&SC.SG[t.si],hay=fold([t.t,t.singer,t.film,g&&g.hi].join(' '));
   if(toks.every(k=>hay.includes(k))){seen.add(t.id);
    const st=fold(t.t),sc=(st.startsWith(toks[0])?0:2)+(fold(t.singer).includes(toks[0])?0:1)+(t.jb?1:0);out.push([sc,t.i,t])}}
  out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  return out.map(x=>fromSC(x[2]))}

 /* ---------- YouTube search ---------- */
 function fromApi(r){if(!r)return null;
  if(r.snippet){const id=r.id&&(r.id.videoId||r.id);const s=r.snippet;
   return norm({t:decode(s.title),singer:decode(s.channelTitle||''),id,y:s.publishedAt?String(s.publishedAt).slice(0,4):'',src:'yt'})}
  return norm(Object.assign({},r,{t:decode(r.t),singer:decode(r.singer||''),src:r.src||'yt'}))}
 function mockItems(s){const m=mock();if(Array.isArray(m))return m;
  const pool=shop(s).filter(x=>!x.jb),fill=SC.ALL.filter(t=>!t.jb&&t.id);
  const pick=pool.slice(0,5);for(let k=0;pick.length<6&&k<fill.length;k+=7){const t=fill[k];if(!pick.some(p=>p.id===t.id))pick.push(fromSC(t))}
  const ch=['Saregama Music','T-Series','Sony Music India','Zee Music Company','Tips Official','Shemaroo'];
  return pick.map((p,n)=>({id:{kind:'youtube#video',videoId:p.id},snippet:{title:esc(p.t+(p.film?' - '+p.film:'')+' | '+p.singer+(n===0?" | Full Video 'Hit' Song":n===1?' & Friends | Lyrical':' | Official Audio')),channelTitle:esc(ch[n%ch.length]),publishedAt:(2010+n)+'-05-0'+(n%9+1)+'T10:00:00Z'}}))}
 function apiErr(status,j){const e=(j&&j.error)||{},r=((e.errors&&e.errors[0]&&e.errors[0].reason)||(e.details&&e.details[0]&&e.details[0].reason)||e.status||'')+'',m=String(e.message||'');
  if(/quota|rateLimit/i.test(r+m))return 'YouTube says today’s search quota is used up. It resets at midnight Pacific time; pasting a link still works.';
  if(/keyInvalid|API_KEY_INVALID/i.test(r)||/API key not valid/i.test(m))return 'That API key was not accepted. Check it under Settings below.';
  if(/accessNotConfigured|SERVICE_DISABLED/i.test(r+m))return 'YouTube Data API v3 is not enabled for this key yet. Enable it in the Google Cloud console.';
  if(/Referer|REFERRER|ipRefererBlocked|forbidden/i.test(r+m)||status===403)return 'This key is not allowed on this page address. Add this site to the key’s website restrictions.';
  if(m)return 'YouTube search failed: '+m.replace(/<[^>]*>/g,'').slice(0,200);
  return 'YouTube search failed ('+(status||'network')+'). Try again in a moment.'}
 async function yt(s){
  const m=mock();
  if(m){await new Promise(r=>setTimeout(r,40));return mockItems(s).map(fromApi).filter(Boolean)}
  const k=key();if(!k){const e=new Error('nokey');e.nokey=1;throw e}
  const ck=s.toLowerCase();if(cache.has(ck))return cache.get(ck);
  if(ctl)try{ctl.abort()}catch(e){}
  ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const u='https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&safeSearch=none&q='+encodeURIComponent(s)+'&key='+encodeURIComponent(k);
  let res,j=null;
  try{res=await fetch(u,{signal:ctl&&ctl.signal,referrerPolicy:'strict-origin-when-cross-origin'})}catch(e){if(e&&e.name==='AbortError')throw e;throw new Error('Could not reach YouTube. You may be offline, or YouTube is blocked here. “In the shop” still works.')}
  try{j=await res.json()}catch(e){}
  if(!res.ok)throw new Error(apiErr(res.status,j));
  const out=((j&&j.items)||[]).map(fromApi).filter(Boolean);cache.set(ck,out);return out}

 /* ---------- run ---------- */
 const noKeyNote='<div class="srch-note"><b>YouTube search needs a key.</b> Open ⚙ Settings below to paste your own free YouTube Data API key, or paste a song link above. “In the shop” works without one.</div>';
 async function run(now){clearTimeout(timer);const s=q.value.trim(),my=++seq;
  if(tab==='shop'){results=s?shop(s):[];drawRes();
   say(s?(results.length?results.length+' in the shop'+(results.length>40?' (showing 40)':''):'Nothing in the shop for “'+s+'”. Try the YouTube tab.'):'');
   if(results.length>40){results=results.slice(0,40);drawRes()}return results}
  if(!mock()&&!key()){results=[];list.innerHTML='<li>'+noKeyNote+'</li>';say('');return results}
  if(s.length<2){results=[];drawRes();say(s?'Type a little more…':'');return results}
  const go=async()=>{if(my!==seq)return;say('Searching YouTube…');
   try{const r=await yt(s);if(my!==seq)return r;results=r;drawRes();say(r.length?r.length+' on YouTube':'No playable YouTube results for “'+s+'”.');return r}
   catch(e){if(my!==seq||(e&&e.name==='AbortError'))return [];results=[];drawRes();if(e&&e.nokey){list.innerHTML='<li>'+noKeyNote+'</li>';say('')}else say(String(e&&e.message||'YouTube search failed.'),1);return []}};
  if(now===true)return go();
  return new Promise(r=>{timer=setTimeout(()=>r(go()),400)})}

 /* ---------- paste a link ---------- */
 async function oembed(id){
  if(mock()||(SC.isLink&&SC.isLink()))return null;
  const ctrl=typeof AbortController!=='undefined'?new AbortController():null,tt=setTimeout(()=>ctrl&&ctrl.abort(),5000);
  try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{signal:ctrl&&ctrl.signal});
   if(!r.ok)return null;const j=await r.json();return j&&j.title?{t:decode(j.title),singer:decode(j.author_name||'')}:null}
  catch(e){return null}finally{clearTimeout(tt)}}
 async function addLink(text){const id=parse(text);
  if(!id){say('That doesn’t look like a YouTube link. Try youtu.be/…, youtube.com/watch?v=…, /shorts/… or an 11-character id.',1);return null}
  const f=byId(id);let it;
  if(f)it=fromSC(f);
  else{say('Looking up the song…');const o=await oembed(id);it=norm({t:(o&&o.t)||'YouTube song',singer:(o&&o.singer)||'',id,src:'link'})}
  results=[it].concat(results.filter(r=>r.id!==id));drawRes();addCrate(it);$('srch-url').value='';return it}

 /* ---------- actions ---------- */
 function play(it){const t=toSC(it);if(!t){say('Could not play that song.',1);return null}
  try{SC.play(t.i)}catch(e){}
  if(SC.isLink&&SC.isLink())say('This page can’t run the player, so the song is lined up on the radio but won’t sound here.');
  else say('Now playing: '+t.t);return t}
 function toDJ(deck,it){if(!hasDJ()){say('The DJ decks aren’t on this page.');redraw();return}
  const t=toSC(it),x=norm(Object.assign({},it,{i:t?t.i:undefined}));if(t&&t.alt)x.alt=t.alt;try{window.SC_DJ.load(deck,x);say('Loaded on deck '+deck+': '+x.t)}catch(e){say('The DJ deck could not load that song.',1)}}
 function move(n,d){const m=n+d;if(n<0||m<0||n>=crate.length||m>=crate.length)return;const [x]=crate.splice(n,1);crate.splice(m,0,x);saveCrate();drawCrate(m);
  const b=clist.querySelector(`[data-a="${d<0?'up':'down'}"][data-n="${m}"]`)||clist.querySelector(`[data-n="${m}"] .srch-b`);if(b)b.focus()}
 function remove(n){if(n<0||n>=crate.length)return;const [x]=crate.splice(n,1);saveCrate();say('Removed from crate: '+x.t)}
 function playCrate(){const L=crate.map(toSC).filter(Boolean);if(!L.length)return;try{SC.setQueue(L,'My crate');SC.play(L[0].i)}catch(e){}
  say(SC.isLink&&SC.isLink()?'Crate lined up on the radio. The player can’t run on this page.':'Playing your crate: '+L.length+' song'+(L.length>1?'s':''))}

 sec.addEventListener('click',e=>{const tb=e.target.closest('.srch-tab');if(tb){setTab(tb.dataset.tab);q.focus();return}
  const b=e.target.closest('.srch-b[data-a]');if(b){const a=b.dataset.a,n=+b.dataset.n,inC=!!b.closest('#srch-crate'),it=inC?crate[n]:results[n];if(!it)return;
   if(a==='play'||a==='cplay')play(it);else if(a==='crate')addCrate(it);else if(a==='A'||a==='B')toDJ(a,it);
   else if(a==='up')move(n,-1);else if(a==='down')move(n,1);else if(a==='rm')remove(n);return}
  if(e.target.closest('#srch-pc'))playCrate();
  if(e.target.closest('#srch-cc')&&crate.length&&confirm('Empty your crate?')){crate=[];saveCrate();say('Crate emptied.')}
  if(e.target.closest('#srch-ks')){const v=$('srch-key').value.trim();if(!v){say('Paste a key first.',1);return}ls.set(KEY,v);cache.clear();keyInfo();say('Key saved on this device.');if(tab==='yt')run(true)}
  if(e.target.closest('#srch-kr')){ls.set(KEY,null);cache.clear();keyInfo();say('Key removed.');if(tab==='yt')run(true)}});
 sec.addEventListener('keydown',e=>{const tb=e.target.closest('.srch-tab');if(tb&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();setTab(tab==='yt'?'shop':'yt');$('srch-t-'+tab).focus()}});
 /* broken thumbnails (YouTube images blocked): swap in a cassette chip */
 sec.addEventListener('error',e=>{const im=e.target;if(im&&im.classList&&im.classList.contains('srch-th')){const c=document.createElement('span');c.className='srch-cas';c.style.setProperty('--c','#ff3d7f');c.setAttribute('aria-hidden','true');c.textContent='YT';im.replaceWith(c)}},true);
 sec.addEventListener('dragstart',e=>{const li=e.target.closest&&e.target.closest('.srch-it[data-w]');if(!li||!e.dataTransfer)return;const it=(li.dataset.w==='crate'?crate:results)[+li.dataset.n];if(!it)return;
  try{const t=byId(it.id),x=norm(Object.assign({},it,{i:t?t.i:undefined}));if(t&&t.alt)x.alt=t.alt;e.dataTransfer.setData('application/x-sc-item',JSON.stringify(x));e.dataTransfer.setData('text/plain','https://www.youtube.com/watch?v='+it.id);e.dataTransfer.effectAllowed='copy'}catch(er){}});
 q.addEventListener('input',()=>run());
 $('srch-f').addEventListener('submit',e=>{e.preventDefault();run(true)});
 $('srch-lf').addEventListener('submit',e=>{e.preventDefault();addLink($('srch-url').value)});
 $('srch-key').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('srch-ks').click()}});

 /* SC_DJ may load after this file: redraw buttons when it can have appeared */
 const later=()=>{try{redraw()}catch(e){}};
 SC.on('ready',later);SC.on('party',later);window.addEventListener('load',later);setTimeout(later,0);
 if(SC.isLink&&SC.isLink())say('');

 window.SC_SEARCH={
  open(s){try{sec.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}catch(e){}if(s!=null){q.value=String(s)}q.focus({preventScroll:true});return run(true)},
  add:addCrate,crate:()=>crate.map(c=>Object.assign({},c)),play,toSC,remove,move,
  clear(){crate=[];saveCrate()},tab(t){setTab(t)},search(s){if(s!=null)q.value=String(s);return run(true)},
  addLink,_parse:parse};
 keyInfo();setTab(tab);drawCrate();
}catch(e){try{console.warn('[search] disabled:',e&&e.message)}catch(_){}}})();
