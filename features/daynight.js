/* Day and night: the shop scene follows the visitor's local clock.
   Morning 6-11 dawn sky, lights off · Afternoon 11-17 daylight and sun ·
   Evening 17-20 sunset, lights on · Night 20-24 deep night, moon and stars ·
   Late night 0-6 night plus a half-down rolling shutter with a small sign.
   Edits the scene SVG in place; extra groups use ids prefixed dn-.
   Rechecks every 10 minutes. window.SC_DAYNIGHT_PREVIEW(hour) forces an hour
   for testing; SC_DAYNIGHT_PREVIEW() returns to the real clock. */
(()=>{try{
 const SC=window.SC;if(!SC||!SC.$)return;
 const scene=SC.$('scene');const svg=scene&&scene.querySelector('svg');if(!svg)return;
 const NS='http://www.w3.org/2000/svg';
 const skyStops=svg.querySelectorAll('#sky stop'),glowStops=svg.querySelectorAll('#glow stop');
 const lights=SC.$('lights');
 const skyRect=svg.querySelector('rect[fill="url(#sky)"]');
 const glowRect=svg.querySelector('rect[fill="url(#glow)"]');
 const blds=svg.querySelector('g[fill="#2a0a14"]');
 const wins=svg.querySelector('g[fill="#ffb627"]');
 const shelves=SC.$('shelves');
 if(skyStops.length<2)return;

 const css=document.createElement('style');
 css.textContent=`
#scene #sky stop,#scene #glow stop{transition:stop-color 2.5s ease}
#scene .dn-t{transition:opacity 2.5s ease,fill 2.5s ease}
#scene .dn-hide{opacity:0}
@keyframes dn-tw{50%{opacity:.25}}
@media(prefers-reduced-motion:no-preference){#scene .dn-star{animation:dn-tw 4s ease-in-out infinite}}
@media(prefers-reduced-motion:reduce){#scene #sky stop,#scene #glow stop,#scene .dn-t{transition:none}#scene .dn-star{animation:none!important}}`;
 document.head.append(css);

 const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.append(e);return e};

 /* sun, moon and stars sit just above the sky; kept between x 290-910 so a phone still sees them */
 const sky=el('g',{id:'dn-sky'});
 const sun=el('g',{id:'dn-sun',class:'dn-t dn-hide'},sky);
 el('circle',{cx:330,cy:46,r:40,fill:'#fff6cf',opacity:.35},sun);
 el('circle',{cx:330,cy:46,r:26,fill:'#fff1b0'},sun);
 const moon=el('g',{id:'dn-moon',class:'dn-t dn-hide'},sky);
 el('circle',{cx:860,cy:42,r:34,fill:'#f7e8c6',opacity:.12},moon);
 el('circle',{cx:860,cy:42,r:20,fill:'#f7e8c6'},moon);
 el('circle',{cx:869,cy:36,r:18,fill:'#2a0b16',class:'dn-bite'},moon);
 const stars=el('g',{id:'dn-stars',class:'dn-t dn-hide',fill:'#fbeedd'},sky);
 [[310,20,1.6],[388,58,1.2],[452,24,1.8],[520,64,1.1],[575,16,1.4],[640,50,1.2],[702,22,1.7],[760,62,1.1],[805,14,1.3],[905,66,1.2],[250,52,1.3],[960,24,1.5],[1000,58,1.1],[200,20,1.2]]
  .forEach(([x,y,r],i)=>el('circle',{cx:x,cy:y,r,class:'dn-star',style:`animation-delay:${(i%5)*.8}s`},stars));
 if(skyRect)skyRect.after(sky);else svg.prepend(sky);

 /* rolling shutter half down over the shop window, under the awning; sign sits left of centre, clear of the bulbs and the radio */
 const sh=el('g',{id:'dn-shutter',class:'dn-t dn-hide'});
 el('rect',{x:230,y:146,width:740,height:134,fill:'#8d8478'},sh);
 for(let y=152;y<278;y+=7)el('path',{d:`M230 ${y}H970`,stroke:'#5f574d','stroke-width':2},sh);
 for(let y=155;y<278;y+=7)el('path',{d:`M230 ${y}H970`,stroke:'#b3aa9b','stroke-width':1,opacity:.7},sh);
 el('rect',{x:226,y:274,width:748,height:10,rx:3,fill:'#4b433a'},sh);
 el('rect',{x:585,y:278,width:30,height:6,rx:3,fill:'#2b241e'},sh);
 const sign=el('g',{transform:'rotate(-3 400 236)'},sh);
 el('path',{d:'M352 220 L400 208 L448 220',fill:'none',stroke:'#3a1608','stroke-width':1.5},sign);
 el('circle',{cx:400,cy:207,r:3,fill:'#3a1608'},sign);
 el('rect',{x:308,y:218,width:184,height:34,rx:4,fill:'#f7e8c6',stroke:'#3a1608','stroke-width':2},sign);
 const tx=el('text',{x:400,y:240,'text-anchor':'middle','font-size':16,fill:'#3a1608','font-family':'"Segoe Print","Bradley Hand","Comic Sans MS",cursive',textLength:166,lengthAdjust:'spacingAndGlyphs'},sign);
 tx.textContent='Khula hai… dheere se';
 const after=shelves||glowRect;if(after)after.after(sh);else svg.append(sh);

 [lights,glowRect,blds,wins].forEach(e=>e&&e.classList.add('dn-t'));

 const NIGHT={sky:['#14040a','#4a1424'],glow:['#ffcf6a','#e2762a'],glowOp:1,bld:'#2a0a14',win:.5,lights:1,sun:0,moon:1,stars:1,shutter:0,bite:'#1c0610'};
 const LOOKS={
  morning:{sky:['#b9d3ea','#ffcfa8'],glow:['#ffe6b8','#eba965'],glowOp:.85,bld:'#6d4b5a',win:.12,lights:.28,sun:0,moon:0,stars:0,shutter:0},
  afternoon:{sky:['#6fb3e6','#fbe3b4'],glow:['#ffe9b0','#f0a24c'],glowOp:.9,bld:'#7a5662',win:.08,lights:.28,sun:1,moon:0,stars:0,shutter:0},
  evening:{sky:['#7a2e6e','#ff8a4c'],glow:['#ffcf6a','#e2762a'],glowOp:1,bld:'#3a1222',win:.45,lights:1,sun:0,moon:0,stars:0,shutter:0},
  night:NIGHT,
  late:Object.assign({},NIGHT,{glow:['#f2b85c','#c9622a'],glowOp:.9,win:.3,shutter:1})
 };
 const phase=h=>h<6?'late':h<11?'morning':h<17?'afternoon':h<20?'evening':'night';
 const show=(g,on)=>g.classList.toggle('dn-hide',!on);

 function apply(h){
  const k=phase(((Math.floor(+h)%24)+24)%24),L=LOOKS[k];
  skyStops[0].style.stopColor=L.sky[0];skyStops[1].style.stopColor=L.sky[1];
  if(glowStops.length>1){glowStops[0].style.stopColor=L.glow[0];glowStops[1].style.stopColor=L.glow[1]}
  if(glowRect)glowRect.style.opacity=L.glowOp;
  if(blds)blds.style.fill=L.bld;
  if(wins)wins.style.opacity=L.win;
  if(lights)lights.style.opacity=L.lights;
  moon.querySelector('.dn-bite').setAttribute('fill',L.bite||'#1c0610');
  show(sun,L.sun);show(moon,L.moon);show(stars,L.stars);show(sh,L.shutter);
  scene.dataset.dn=k;
  return k}

 let forced=null;
 const tick=()=>{if(forced===null)apply(new Date().getHours())};
 tick();setInterval(tick,600000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 window.SC_DAYNIGHT_PREVIEW=h=>{if(h===undefined||h===null||isNaN(+h)){forced=null;tick();return scene.dataset.dn}forced=+h;return apply(forced)};
}catch(e){}})();
