/* Gaana of the day: one song per calendar day, the same for every visitor.
   Day = the calendar date in Europe/Paris (falls back to the visitor's local date
   if the browser cannot use that time zone). The YYYY-MM-DD string is hashed
   (FNV-1a) to an index over single songs (items without jb), including any added
   with SC.add before this file runs. If that song has the same singer as
   yesterday's base pick, the next song with a different singer is used. */
(()=>{try{
 const SC=window.SC;
 const TZ='Europe/Paris';

 /* one-line notes, own words, keyed by YouTube id */
 const NOTES={
  '9MX-QejdVaQ':'Shot on the roof of a moving train in the Nilgiris, and still the boldest song picture of the 90s.',
  'PhWhGt28wNY':'A. R. Rahman’s folk-flavoured dance number that gave Taal its swagger.',
  'FNuQaZlY7v8':'Gulzar’s cheeky words and Vishal Bhardwaj’s rustic beat make this a village-fair favourite.',
  'OQVU_cJdxxU':'The hockey anthem that still fills stadiums whenever India needs a lift.',
  'khlR5jM2ZrI':'A loving, tongue-in-cheek salute to 70s Bollywood disco.',
  'gLBoyzFnAdE':'A slow-burning love song about falling for someone little by little.',
  '2R3XstG35sE':'The song that took A. R. Rahman to the Oscars stage.',
  '50q8wD6MXgI':'A dark, theatrical performance piece at the heart of Vishal Bhardwaj’s Hamlet.',
  '9sthJUHkzgI':'The Border anthem about letters from home that still brings soldiers’ families to tears.',
  'd7MDzmchS50':'A bright, breezy Nadeem-Shravan love song from Subhash Ghai’s Pardes.',
  '_FWiJf2uuvM':'The lonely-heart song of a film that redefined friendship on screen.',
  'FkoEJ0CdjRg':'A soft, starlit duet from Karan Johar’s big family drama.',
  '1nrKhy0z6JI':'Shankar-Ehsaan-Loy’s ode to living for today, set against the New York skyline.',
  'FAPuQDOasj4':'Madan Mohan’s old melodies, revived by his son, sung with Lata Mangeshkar.',
  '8PEqEh1lnNE':'A grand, swooning romance number from Farah Khan’s tribute to old Bollywood.',
  'FFtyFrei6ts':'A quiet ache of a song, one of the gentlest moments in the Agneepath remake.',
  'kxjNgKMypR4':'The first film song Shreya Ghoshal recorded, for Sanjay Leela Bhansali’s Devdas.',
  'Lkd7kDong8U':'Two heroines dancing together in one of the most lavish song sequences in Hindi cinema.',
  'Iwa0Z9roM7g':'A sultry, smoky melody that made Jism’s soundtrack a chartbuster.',
  'rvnyVvSRAxs':'A playful, old-Calcutta flavoured duet from Pradeep Sarkar’s Parineeta.',
  '_cLr5hcMdQ0':'A soft romantic ballad that became a 2005 favourite.',
  'lVyc2564rDs':'A. R. Rahman’s rain song, all joy and monsoon colour.',
  'LpuAg2s7W-M':'A tender romantic duet from the Akshay Kumar comedy Singh Is Kinng.',
  'LB6Bn6qyxV0':'The female version of the song at the heart of Aashiqui 2.',
  'UaEW0lpkp7I':'The breakthrough hit that made a teenage Sunidhi Chauhan a household name.',
  'k1j1qr0mXPI':'A free-spirited song about a restless heart, from Chameli.',
  'PN4_aNSA1hg':'The high-speed title track that roared out of every car stereo in 2004.',
  '9BmKKLgp5vM':'A slick, high-energy dance number from the Dhoom sequel.',
  'waCexeCPGlw':'The title song of Madhuri Dixit’s comeback film, a celebration of dance.',
  'vtfS-7VJDQM':'A glittering party anthem from Dostana.',
  'AWCifvH9fXQ':'Vishal-Shekhar’s dance hit that ruled wedding sangeets for years.',
  'GPNOGZGHJKM':'A fiery dance number from the third Dhoom.'};
 const note=t=>NOTES[t.id]||(t.film?`A ${t.y} classic from ${t.film}.`:'A classic from the Sangeet Corner shelves.');

 const pad=n=>String(n).padStart(2,'0');
 function ymd(d){try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),g=k=>p.find(x=>x.type===k).value;return g('year')+'-'+g('month')+'-'+g('day')}
  catch(e){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}}
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const pool=all=>(all||(SC&&SC.ALL)||[]).filter(t=>!t.jb&&!t.anthem&&t.id);
 const base=(list,day)=>hash(day)%list.length;
 function pickDays(list,today,yest){if(!list.length)return null;
  let k=base(list,today);const ys=list[base(list,yest)].singer;
  for(let n=0;n<list.length&&list[k].singer===ys;n++)k=(k+1)%list.length;
  return list[k]}
 function pick(now){return pickDays(pool(),ymd(now),ymd(new Date(now.getTime()-864e5)))}
 /* for standalone pages (insta.html): pick('YYYY-MM-DD'[, items]) uses the calendar day before as "yesterday" */
 window.SC_SOTD={notes:NOTES,note,ymd,pool,
  pick(day,all){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day||''));if(!m)return null;
   const y=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]-1)),yd=y.getUTCFullYear()+'-'+pad(y.getUTCMonth()+1)+'-'+pad(y.getUTCDate());
   return pickDays(pool(all),m[0],yd)}};
 if(!SC||!SC.ALL||!SC.$)return;
 const box=SC.$('sotd');if(!box)return;
 const slug=t=>{const g=SC.SG&&SC.SG[t.si];return g&&g.slug?g.slug:String(t.singer||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')};
 function label(now){try{return now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',timeZone:TZ})}catch(e){return now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}}

 const css=document.createElement('style');
 css.textContent=`
.sotd-card{box-sizing:border-box;max-width:720px;margin:18px auto;padding:18px 20px 20px;border-radius:12px;background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d,0 6px 18px rgba(0,0,0,.35);color:#3a1608;font-family:Mukta,sans-serif;position:relative;overflow:hidden;overflow-wrap:anywhere}
.sotd-card::before{content:"";position:absolute;left:14px;right:14px;top:44px;border-top:2px dashed rgba(62,29,13,.35)}
.sotd-lab{margin:0 0 16px;font-size:.85rem;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#6e3a1f}
.sotd-t{margin:0;font-family:"Yatra One",serif;font-weight:400;font-size:clamp(1.6rem,6vw,2.3rem);line-height:1.15;color:#3a1608}
.sotd-m{margin:4px 0 0;font-weight:700;font-size:1rem}
.sotd-n{margin:8px 0 14px;font-size:1rem;font-style:italic;color:#5a2a12}
.sotd-b{display:flex;flex-wrap:wrap;gap:10px}
.sotd-btn{box-sizing:border-box;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 18px;border-radius:999px;font:700 1rem Mukta,sans-serif;text-decoration:none;cursor:pointer;border:2px solid #3e1d0d;background:#3a1608;color:#f7e8c6;max-width:100%}
.sotd-btn.sotd-wa{background:transparent;color:#3a1608}
.sotd-btn:hover{filter:brightness(1.12)}
.sotd-btn:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:2px}
@media (max-width:420px){.sotd-card{margin:14px 8px;padding:16px 14px 16px}.sotd-btn{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.sotd-btn{transition:none}}`;
 document.head.append(css);

 function render(){const now=new Date(),t=pick(now);box.textContent='';if(!t)return;
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const card=el('section','sotd-card');card.setAttribute('aria-label','Song of the day');
  card.append(el('p','sotd-lab','Aaj ka gaana · '+label(now)),el('h2','sotd-t',t.t),
   el('p','sotd-m',[t.singer,t.film,t.y].filter(Boolean).join(' · ')),el('p','sotd-n',note(t)));
  const b=el('div','sotd-b');
  const play=el('button','sotd-btn sotd-play','▶ Play');play.type='button';play.dataset.i=t.i;
  play.addEventListener('click',()=>SC.play(t.i));
  const link=location.origin+location.pathname+'#'+slug(t);
  const msg='Aaj ka gaana: '+t.t+' ('+[t.singer,t.y].filter(Boolean).join(', ')+') on Sangeet Corner 📻 '+link;
  const wa=el('a','sotd-btn sotd-wa','Share on WhatsApp');wa.href='https://wa.me/?text='+encodeURIComponent(msg);wa.target='_blank';wa.rel='noopener';
  b.append(play,wa);card.append(b);box.append(card);box.dataset.day=ymd(now)}
 render();
 /* refresh when the day rolls over while the page is open */
 let day=box.dataset.day;setInterval(()=>{try{const d=ymd(new Date());if(d!==day){day=d;render()}}catch(e){}},60000);
}catch(e){try{console.error('[sotd]',e)}catch(_){}}})();
