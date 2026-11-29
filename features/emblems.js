/* Singer emblems: flat two-colour screen-print badges that replace the dotted
   reel on every singer card (.cas) and story card (.story-card). Symbols only,
   never portraits. Dark brown #3a1608 on a coloured circle, with a slight print
   offset. The playing card wobbles gently (off under prefers-reduced-motion). */
(()=>{try{
 const SC=window.SC;if(!SC||!SC.SG||!SC.$)return;
 const B='#3a1608';
 const COLS=['#ffb627','#ff3d7f','#6fd3c4','#f7e8c6'];

 /* each symbol: (ink, paper) => SVG markup in a 40x40 box */
 const S={
  mic:(b,c)=>`<rect x="14" y="6" width="12" height="18" rx="6" fill="${b}"/><path d="M15.5 11h9M15.5 14.5h9M15.5 18h9" stroke="${c}" stroke-width="1.4"/><path d="M10.5 16a9.5 9.5 0 0 0 19 0" fill="none" stroke="${b}" stroke-width="2.2"/><path d="M20 25.5v5.5M14 32.5h12" stroke="${b}" stroke-width="2.6" stroke-linecap="round"/>`,
  hand:(b,c)=>`<path d="M21 18 L11 31" stroke="${b}" stroke-width="4.5" stroke-linecap="round"/><circle cx="25" cy="13" r="7" fill="${b}"/><path d="M20 10.5l9 5M21.5 7.8l6 8.5M19.6 14l5.6 5" stroke="${c}" stroke-width="1.2"/><path d="M29 26c2-1 3-3 3-5" fill="none" stroke="${b}" stroke-width="1.8" stroke-linecap="round"/>`,
  notes:(b,c)=>`<path d="M16 26V11.5l12-3.5v15" fill="none" stroke="${b}" stroke-width="2.4"/><path d="M16 11.5l12-3.5v3.6l-12 3.5z" fill="${b}"/><ellipse cx="13" cy="26" rx="4" ry="3" fill="${b}"/><ellipse cx="25" cy="23" rx="4" ry="3" fill="${b}"/>`,
  gramo:(b,c)=>`<rect x="8" y="26" width="20" height="7" rx="1.5" fill="${b}"/><ellipse cx="18" cy="25.5" rx="9" ry="2" fill="${b}"/><path d="M22 25V20" stroke="${b}" stroke-width="2"/><path d="M21 21 C24 18 26 14 26 8 C30 8 34 12 34 16 C29 16 25 18 22.5 22Z" fill="${b}"/><path d="M28.4 10.5C30.6 11.6 32 13.4 32.4 15" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M11 29.5h14" stroke="${c}" stroke-width="1.2"/>`,
  vinyl:(b,c)=>`<circle cx="20" cy="20" r="13" fill="${b}"/><circle cx="20" cy="20" r="10" fill="none" stroke="${c}" stroke-width=".9" opacity=".8"/><circle cx="20" cy="20" r="7.4" fill="none" stroke="${c}" stroke-width=".9" opacity=".8"/><circle cx="20" cy="20" r="4" fill="${c}"/><circle cx="20" cy="20" r="1.1" fill="${b}"/><path d="M11.5 14a10 10 0 0 1 5-4.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  cassette:(b,c)=>`<rect x="6.5" y="11" width="27" height="19" rx="2.5" fill="${b}"/><rect x="10" y="14" width="20" height="8.5" rx="1.5" fill="${c}"/><circle cx="15.5" cy="18.2" r="2.4" fill="${b}"/><circle cx="24.5" cy="18.2" r="2.4" fill="${b}"/><path d="M18 18.2h4" stroke="${b}" stroke-width="1.2"/><path d="M12 30l2-4.2h12l2 4.2" fill="${c}"/>`,
  heart:(b,c)=>`<rect x="6.5" y="11" width="27" height="19" rx="2.5" fill="${b}"/><rect x="10" y="13.5" width="20" height="9.5" rx="1.5" fill="${c}"/><path d="M20 21.6s-4.2-2.4-4.2-5.1a2.1 2.1 0 0 1 4.2-.7 2.1 2.1 0 0 1 4.2.7c0 2.7-4.2 5.1-4.2 5.1z" fill="${b}"/><circle cx="14" cy="26.5" r="1.8" fill="${c}"/><circle cx="26" cy="26.5" r="1.8" fill="${c}"/>`,
  radio:(b,c)=>`<path d="M27 13 L32 5" stroke="${b}" stroke-width="1.6" stroke-linecap="round"/><path d="M12 13 Q12 8 16 8 H22 Q26 8 26 13" fill="none" stroke="${b}" stroke-width="2"/><rect x="7" y="13" width="26" height="18" rx="3" fill="${b}"/><circle cx="15" cy="22" r="5.2" fill="${c}"/><path d="M11.5 20h7M10.6 22h8.8M11.5 24h7" stroke="${b}" stroke-width=".9"/><rect x="23" y="16.5" width="6.5" height="5" rx="1" fill="${c}"/><circle cx="26.2" cy="26.5" r="2" fill="${c}"/>`,
  harmonium:(b,c)=>`<path d="M8 15 L20 9 L32 15" fill="none" stroke="${b}" stroke-width="2" stroke-linejoin="round"/><rect x="7" y="15" width="26" height="5.5" fill="${c}" stroke="${b}" stroke-width="1.4"/><path d="M11 15v3.2M14 15v3.2M19 15v3.2M22 15v3.2M25 15v3.2M30 15v3.2" stroke="${b}" stroke-width="1.6"/><rect x="7" y="20.5" width="26" height="11" rx="1" fill="${b}"/><circle cx="13" cy="26" r="1.7" fill="${c}"/><circle cx="20" cy="26" r="1.7" fill="${c}"/><circle cx="27" cy="26" r="1.7" fill="${c}"/>`,
  tabla:(b,c)=>`<path d="M7.5 14h11l-1.8 17h-7.4z" fill="${b}"/><ellipse cx="13" cy="14" rx="5.5" ry="2" fill="${c}" stroke="${b}" stroke-width="1.4"/><path d="M9 18.5h8.2M9.4 23h7.4M9.8 27.5h6.6" stroke="${c}" stroke-width="1"/><path d="M20 20 Q20 32 27 32 Q34 32 34 20Z" fill="${b}"/><ellipse cx="27" cy="20" rx="7" ry="2.3" fill="${c}" stroke="${b}" stroke-width="1.4"/><circle cx="27" cy="20" r="1.2" fill="${b}"/>`,
  sitar:(b,c)=>`<path d="M17 23 L30.5 7.5" stroke="${b}" stroke-width="4.2" stroke-linecap="round"/><path d="M28 7l-2-2M31.6 10.6l2 2M26.4 9l-2-1.6" stroke="${b}" stroke-width="1.8" stroke-linecap="round"/><circle cx="14" cy="26" r="8" fill="${b}"/><path d="M10.5 29 L30 8" stroke="${c}" stroke-width=".8"/><path d="M12 30 L31 9.2" stroke="${c}" stroke-width=".8"/><path d="M10 27.6l3.6 3.6" stroke="${c}" stroke-width="1.6"/>`,
  dhol:(b,c)=>`<path d="M10 12 H30 V29 H10 Z" fill="${b}"/><ellipse cx="10" cy="20.5" rx="3.4" ry="8.5" fill="${c}" stroke="${b}" stroke-width="1.6"/><ellipse cx="30" cy="20.5" rx="3.4" ry="8.5" fill="${b}"/><path d="M12.5 13l3 15 3-15 3 15 3-15 3 15" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M15 8l6 3M26 6l-3 5" stroke="${b}" stroke-width="1.8" stroke-linecap="round"/>`,
  disco:(b,c)=>`<path d="M20 3.5v6" stroke="${b}" stroke-width="1.4"/><circle cx="20" cy="21" r="11.5" fill="${b}"/><path d="M8.5 21h23M10 15.5h20M10 26.5h20" stroke="${c}" stroke-width=".9"/><path d="M20 9.5v23M20 9.5c-5 3-5 20 0 23M20 9.5c5 3 5 20 0 23" fill="none" stroke="${c}" stroke-width=".9"/><rect x="13" y="13" width="4" height="4" fill="${c}"/><path d="M32 7l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="${b}"/>`,
  rose:(b,c)=>`<path d="M20 22 V35" stroke="${b}" stroke-width="2.2"/><path d="M20 29 q6-6 10-2.5 q-4 4.6-10 2.5z" fill="${b}"/><path d="M20 26 q-5-4.4-8.6-1.6 q3.6 3.8 8.6 1.6z" fill="${b}"/><path d="M12.5 13.5 C12.5 7 27.5 7 27.5 13.5 C27.5 20 24 22.5 20 22.5 C16 22.5 12.5 20 12.5 13.5Z" fill="${b}"/><path d="M20 14.5 a2.5 2.5 0 1 1 2.5-2.5 M17 12.5 a4 4 0 0 0 7 3.5 M15.2 15.5 c1.6 3.6 6.6 4.2 9.4 1" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`,
  guitar:(b,c)=>`<path d="M22.5 17.5 L31 9" stroke="${b}" stroke-width="3.2" stroke-linecap="round"/><path d="M30 6.5l4 4-2.6 2.6-4-4z" fill="${b}"/><circle cx="21" cy="19.5" r="5.4" fill="${b}"/><circle cx="15.5" cy="25.5" r="7.6" fill="${b}"/><circle cx="18.6" cy="22.4" r="2.3" fill="${c}"/><path d="M11.8 27.4l4 4" stroke="${c}" stroke-width="1.6"/><path d="M14 29.5L30.5 10" stroke="${c}" stroke-width=".7"/>`,
  feather:(b,c)=>`<path d="M20 22 C19.5 28 18 32 15.5 35.5" fill="none" stroke="${b}" stroke-width="1.8" stroke-linecap="round"/><path d="M19.6 26l-5-3M19.2 29.5l-4.6-2.4M19.8 25.4l5-3.4M19.4 29l4.8-2.8" stroke="${b}" stroke-width="1.1" stroke-linecap="round"/><path d="M20 4.5 C28 8 28 20 20 23.5 C12 20 12 8 20 4.5Z" fill="${b}"/><ellipse cx="20" cy="14.5" rx="4" ry="5.4" fill="${c}"/><ellipse cx="20" cy="15.2" rx="2.1" ry="2.8" fill="${b}"/>`,
  moon:(b,c)=>`<path d="M23 7.5 A12.5 12.5 0 1 0 31.5 27.5 A10 10 0 1 1 23 7.5Z" fill="${b}"/><path d="M28.5 9.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="${b}"/><circle cx="31.5" cy="19" r="1.1" fill="${b}"/>`
 };

 const BY={
  'Mohammed Rafi':'mic','Lata Mangeshkar':'notes','Mukesh':'gramo','Manna Dey':'sitar','Hemant Kumar':'gramo',
  'Geeta Dutt':'vinyl','Talat Mahmood':'moon','Kishore Kumar':'radio','Asha Bhosle':'feather','R. D. Burman':'disco',
  'Jagjit Singh':'harmonium','Pankaj Udhas':'harmonium','Kumar Sanu':'rose','Udit Narayan':'rose','Alka Yagnik':'rose',
  'Kavita Krishnamurthy':'sitar','Sadhana Sargam':'cassette','Abhijeet':'hand','Hariharan':'tabla','Sukhwinder Singh':'dhol',
  'Sonu Nigam':'hand','Shreya Ghoshal':'notes','Sunidhi Chauhan':'vinyl','KK':'guitar','Shaan':'guitar','Arijit Singh':'guitar'
 };
 const FALL=['mic','vinyl','notes','cassette','radio','feather'];

 function badge(kind,col){
  const f=S[kind]||S.notes;
  return `<svg viewBox="0 0 40 40" width="40" height="40" focusable="false" aria-hidden="true"><circle cx="21.2" cy="21.2" r="18" fill="${B}"/><circle cx="19.6" cy="19.6" r="18" fill="${col}"/><circle cx="19.6" cy="19.6" r="16" fill="none" stroke="${B}" stroke-width="1" opacity=".35"/><g transform="translate(1.1 1)" opacity=".5">${f('#fff','#fff')}</g><g transform="translate(-.4 -.4)">${f(B,col)}</g></svg>`}

 function forSinger(si){
  if(si<0)return badge('heart','#f7e8c6');
  const g=SC.SG.find(x=>x.si===si)||SC.SG[si];if(!g)return badge('notes',COLS[0]);
  const k=BY[g.n]||FALL[si%FALL.length];
  return badge(k,COLS[si%COLS.length])}

 const css=document.createElement('style');
 css.textContent=`
.reel.em-w{width:40px;height:40px;border:0;border-radius:50%;background:none;display:block;flex:none;line-height:0}
.reel.em-w svg{display:block;width:40px;height:40px}
.playing .cas.on .reel.em-w{animation:em-wob 1.8s ease-in-out infinite;transform-origin:50% 60%}
@keyframes em-wob{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg) scale(1.04)}}
@media(prefers-reduced-motion:reduce){.playing .cas.on .reel.em-w{animation:none!important;transform:none}}`;
 document.head.append(css);

 function put(host,html){
  const old=host.querySelector('.reel');if(!old)return;
  if(old.classList.contains('em-w'))return;
  const s=document.createElement('span');s.className='reel em-w';s.setAttribute('aria-hidden','true');
  s.innerHTML=html;old.replaceWith(s)}

 function apply(){try{
  document.querySelectorAll('.cas').forEach(c=>{const si=+c.dataset.si;if(isNaN(si))return;put(c,forSinger(si))});
  document.querySelectorAll('#storyGrid .story-card').forEach(a=>{
   const href=a.getAttribute('href')||'';let si=SC.SG.findIndex(g=>g.story&&g.story===href);
   if(si<0){const n=(a.querySelector('b')||{}).textContent||'';si=SC.SG.findIndex(g=>g.n===n.trim())}
   if(si>=0)put(a,forSinger(SC.SG[si].si))});
 }catch(e){}}

 apply();
 SC.on('wall',apply);
 window.SC_EMBLEMS={badge,symbols:Object.keys(S),map:BY};
}catch(e){}})();
