/* On this day (Aaj ke din): a slim cream ticket above the Gaana of the day card.
   Uses the visitor's local date. Shows today's events from window.SC_ONTHISDAY,
   or the next upcoming one. "×" hides it until tomorrow (localStorage). */
(()=>{try{
 const SC=window.SC,DATA=window.SC_ONTHISDAY;
 if(!SC||!Array.isArray(DATA)||!DATA.length)return;
 const box=document.getElementById('onthisday');if(!box)return;
 const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const pad=n=>String(n).padStart(2,'0');
 const KEY='sc-otd-hide';

 const css=document.createElement('style');
 css.textContent=`
.otd-strip{box-sizing:border-box;max-width:720px;margin:14px auto 0;padding:10px 44px 10px 12px;display:flex;gap:12px;align-items:flex-start;border-radius:10px;background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d,0 4px 12px rgba(0,0,0,.3);color:#3a1608;font-family:Mukta,sans-serif;position:relative;overflow-wrap:anywhere;min-width:0}
.otd-strip::after{content:"";position:absolute;top:8px;bottom:8px;left:70px;border-left:2px dashed rgba(62,29,13,.35)}
.otd-cal{flex:0 0 46px;width:46px;border-radius:6px;overflow:hidden;text-align:center;background:#fbeedd;box-shadow:inset 0 0 0 2px #3e1d0d;line-height:1}
.otd-cal b{display:block;background:#6e3a1f;color:#ffb627;font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;padding:4px 0 3px}
.otd-cal span{display:block;font-family:"Yatra One",serif;font-size:1.35rem;padding:4px 0 5px;color:#3a1608}
.otd-body{flex:1 1 auto;min-width:0;padding-left:14px}
.otd-h{margin:0;font-family:"Yatra One",serif;font-weight:400;font-size:1.15rem;line-height:1.2;color:#3a1608}
.otd-ev{margin:6px 0 0}
.otd-ev p{margin:0;font-size:.98rem;line-height:1.35}
.otd-ev small{color:#6e3a1f;font-weight:600}
.otd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.otd-b{box-sizing:border-box;min-height:44px;min-width:44px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border-radius:22px;border:2px solid #3e1d0d;background:#3a1608;color:#ffb627;font:700 .92rem Mukta,sans-serif;text-decoration:none;cursor:pointer}
.otd-b.otd-alt{background:transparent;color:#3a1608}
.otd-b:hover{background:#6e3a1f;color:#fbeedd}
.otd-b:focus-visible,.otd-x:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
.otd-x{position:absolute;top:0;right:0;width:44px;height:44px;border:0;background:none;color:#3a1608;font-size:1.5rem;line-height:1;cursor:pointer;border-radius:10px}
@media (max-width:420px){.otd-strip{gap:8px;padding-left:8px}.otd-strip::after{left:62px}.otd-body{padding-left:12px}.otd-b{padding:0 12px}}
@media (prefers-reduced-motion:reduce){.otd-strip *{transition:none!important;animation:none!important}}`;
 document.head.append(css);

 const now=new Date();
 const y=now.getFullYear(),m=now.getMonth(),d=now.getDate();
 const todayKey=`${y}-${pad(m+1)}-${pad(d)}`;
 const md=`${pad(m+1)}-${pad(d)}`;
 try{if(localStorage.getItem(KEY)===todayKey)return}catch(e){}

 const findSi=n=>n?SC.SG.findIndex(g=>g&&g.n===n):-1;
 const nice=k=>{const [mm,dd]=k.split('-').map(Number);return `${dd} ${MON[mm-1]}`};
 const ago=yr=>{const n=y-yr;return n>0?`${n} year${n===1?'':'s'} ago`:''};

 /* next upcoming event (from tomorrow, wrapping into next year) */
 function upcoming(){
  const start=new Date(y,m,d);let best=null;
  DATA.forEach(ev=>{
   const [mm,dd]=ev.md.split('-').map(Number);
   let t=new Date(y,mm-1,dd);
   if(t.getMonth()!==mm-1)return;            /* e.g. 29 Feb in a normal year */
   if(t<=start)t=new Date(y+1,mm-1,dd);
   const days=Math.round((t-start)/864e5);
   if(!best||days<best.days)best={ev,days};
  });
  return best;
 }

 function buttons(ev){
  const si=findSi(ev.singer);if(si<0)return null;
  const g=SC.SG[si];const row=document.createElement('div');row.className='otd-btns';
  const p=document.createElement('button');p.type='button';p.className='otd-b';
  p.textContent=`▶ Play ${g.n}`;
  p.addEventListener('click',()=>{try{SC.shelf(si);const it=(SC.items(si)||[])[0];if(it)SC.play(it.i)}catch(e){}});
  row.append(p);
  if(g.story){const a=document.createElement('a');a.className='otd-b otd-alt';a.href=g.story;a.textContent='Read the story';row.append(a)}
  return row;
 }

 function line(ev){
  const w=document.createElement('div');w.className='otd-ev';
  const p=document.createElement('p');
  p.textContent=(ev.kind==='died'?`Remembering · ${ev.year}: ${ev.text}`:`${ev.year}: ${ev.text}`)+' ';
  const a=ago(ev.year);if(a){const s=document.createElement('small');s.textContent=`(${a})`;p.append(s)}
  w.append(p);const b=buttons(ev);if(b)w.append(b);return w;
 }

 function draw(){
  box.textContent='';
  const todays=DATA.filter(ev=>ev.md===md).sort((a,b)=>a.year-b.year);
  let calM=m,calD=d,head,evs=[];
  if(todays.length){head=`Aaj ke din · ${d} ${MON[m]}`;evs=todays.map(line)}
  else{
   const u=upcoming();if(!u)return;
   const ev=u.ev,when=u.days===1?'tomorrow':`in ${u.days} days`;
   const [mm,dd]=ev.md.split('-').map(Number);calM=mm-1;calD=dd;
   const si=findSi(ev.singer),name=si>=0?SC.SG[si].n:'';
   head='Coming up';
   const w=document.createElement('div');w.className='otd-ev';const p=document.createElement('p');
   if(ev.kind==='born'&&name)p.textContent=`Coming up: ${name}’s birthday ${when} (${nice(ev.md)})`;
   else if(ev.kind==='died'&&name)p.textContent=`Coming up: remembering ${name} ${when} (${nice(ev.md)})`;
   else p.textContent=`Coming up ${when} (${nice(ev.md)}): ${ev.text}`;
   const s=document.createElement('small');
   s.textContent=ev.kind==='born'?` (born ${ev.year})`:` (${ev.year})`;p.append(s);
   w.append(p);const b=buttons(ev);if(b)w.append(b);evs=[w];
  }
  const strip=document.createElement('section');strip.className='otd-strip';strip.setAttribute('aria-label','On this day');
  const cal=document.createElement('div');cal.className='otd-cal';cal.setAttribute('aria-hidden','true');
  const cb=document.createElement('b');cb.textContent=MS[calM];const cs=document.createElement('span');cs.textContent=calD;cal.append(cb,cs);
  const body=document.createElement('div');body.className='otd-body';
  if(todays.length){const h=document.createElement('h2');h.className='otd-h';h.textContent=head;body.append(h)}
  else{const h=document.createElement('h2');h.className='otd-h';h.textContent='Aaj ke din';body.append(h)}
  evs.forEach(e=>body.append(e));
  const x=document.createElement('button');x.type='button';x.className='otd-x';x.textContent='×';x.setAttribute('aria-label','Hide until tomorrow');
  x.addEventListener('click',()=>{try{localStorage.setItem(KEY,todayKey)}catch(e){}box.textContent=''});
  strip.append(cal,body,x);box.append(strip);
 }
 draw();
}catch(e){}})();
