/* English / हिंदी switch for the radio's own built-in UI.
   Translates by selector; keeps the original English of every text node or attribute it changes,
   so switching back is exact. Singer names, song titles and singer bios stay as they are. */
(()=>{try{
const SC=window.SC;if(!SC)return;
const $=id=>document.getElementById(id);
const host=$('lang');if(!host)return;

const ERA={'All eras':'सभी दौर','50s–60s':'50–60 का दशक','70s–80s':'70–80 का दशक','90s':'90 का दशक','2000s+':'2000 के बाद'};
const DICT=Object.assign({},ERA,{
 /* header */
 'Sangeet Corner · classic Hindi playback radio':'संगीत कॉर्नर · सदाबहार हिंदी फ़िल्मी गानों का रेडियो',
 'Share on WhatsApp':'WhatsApp पर भेजें',
 'Copy link':'लिंक कॉपी करें',
 'Link copied':'लिंक कॉपी हो गया',
 'Copy failed':'कॉपी नहीं हो पाया',
 '☔ Rain mood:':'☔ बारिश मूड:',
 'on':'चालू','off':'बंद',
 /* radio */
 'Previous':'पिछला','Play':'चलाएँ','Pause':'रोकें','Skip ahead 4 minutes':'4 मिनट आगे','Next':'अगला',
 'Shuffle':'शफ़ल','Save current to my mixtape':'यह गाना मेरी मिक्सटेप में सेव करें','Sleep timer':'स्लीप टाइमर',
 'Seek':'गाने में आगे-पीछे जाएँ','Volume':'आवाज़','Vol':'आवाज़','Now spinning':'अभी बज रहा है',
 'Playing official label uploads through YouTube.':'YouTube पर म्यूज़िक कंपनियों के ऑफ़िशियल गाने बज रहे हैं।',
 'This page is blocking the player. Open it from a web host to listen here.':'यह पेज प्लेयर को चलने नहीं दे रहा। यहाँ सुनने के लिए इसे किसी वेब होस्ट से खोलें।',
 /* shelf */
 'Read the story →':'पूरी कहानी पढ़ें →',
 'Save to my mixtape':'मेरी मिक्सटेप में सेव करें',
 'My mixtape':'मेरी मिक्सटेप',
 'Your saved songs':'आपके सेव किए गाने',
 'Your saved songs and sets. Stored on this device only.':'आपके सेव किए गाने और सेट। ये सिर्फ़ इसी डिवाइस पर रहते हैं।',
 'Tap the heart on any song or set to add it here.':'किसी भी गाने या सेट पर दिल दबाइए, वह यहाँ आ जाएगा।',
 /* wall */
 'Every voice on the shop wall':'दुकान की दीवार पर हर आवाज़',
 'Pick a singer to load their cassettes on the radio. The dial tunes by era, and the radio keeps going from one singer to the next.':'कोई गायक चुनिए, उनकी कैसेट रेडियो पर लग जाएँगी। डायल दौर के हिसाब से ट्यून होता है, और रेडियो एक गायक के बाद अगले गायक पर बजता रहता है।',
 'Find a singer':'गायक खोजें',
 'Rafi, Lata, Kumar Sanu…':'रफ़ी, लता, कुमार सानू…',
 'No singer by that name on the wall yet.':'इस नाम का कोई गायक अभी दीवार पर नहीं है।',
 /* stories */
 'Stories from the shop':'दुकान की कहानियाँ',
 'Liner notes for every voice on the wall: where they came from, the turning points, and ten songs to start with.':'दीवार पर हर आवाज़ की कहानी: वे कहाँ से आए, ज़िंदगी के बड़े मोड़, और शुरुआत के लिए दस गाने।',
 'Read →':'पढ़ें →',
 /* about */
 'A shop that never closes':'कभी बंद न होने वाली दुकान',
 'Built like the corner cassette shop of the 2000s: string lights, a wooden counter, and a radio that is always on.':'2000 के दशक की नुक्कड़ वाली कैसेट दुकान जैसी: झिलमिल लाइटें, लकड़ी का काउंटर, और एक रेडियो जो हमेशा बजता रहता है।',
 'Barsaat wali vibe':'बरसात वाली बात',
 'Turn on Rain mood for rain on the awning and distant thunder under the music. The sound is made in your browser.':'बारिश मूड चालू कीजिए: छज्जे पर बारिश की आवाज़ और गानों के पीछे दूर कहीं बादलों की गड़गड़ाहट। यह आवाज़ आपके ब्राउज़र में ही बनती है।',
 'No account, no ads from us':'न अकाउंट, न हमारी तरफ़ से कोई विज्ञापन',
 'Nothing to sign up for. Your last era on the dial is remembered on this device only.':'साइन अप की कोई ज़रूरत नहीं। डायल पर आपका आख़िरी दौर सिर्फ़ इसी डिवाइस पर याद रहता है।',
 /* footer */
 'Recordings belong to their labels (Saregama, Sony Music, T-Series, Tips, YRF, Universal, Zee Music, Times Music, Ishtar) and play through YouTube. This page hosts no audio.':'सभी रिकॉर्डिंग उनकी म्यूज़िक कंपनियों (Saregama, Sony Music, T-Series, Tips, YRF, Universal, Zee Music, Times Music, Ishtar) की हैं और YouTube के ज़रिए बजती हैं। इस पेज पर कोई ऑडियो नहीं रखा गया है।'
});
/* "Non-stop set · 100 songs" in shelf rows and "… · use +4m to skip ahead" on the LCD */
function lookup(s){
 if(Object.prototype.hasOwnProperty.call(DICT,s))return DICT[s];
 const m=/^Non-stop set(?: · (\d+) songs)?( · use \+4m to skip ahead)?$/.exec(s);
 if(m)return 'नॉन-स्टॉप सेट'+(m[1]?' · '+m[1]+' गाने':'')+(m[2]?' · आगे बढ़ने के लिए +4m दबाइए':'');
 return null}

const TEXT=['.brand small','#wa','#copy','#rain','#rainTxt','#mode','#nowS','.cap','.vol > span','#story','#shelfT','#shelfB','#shelf .trk small',
 '.wallhead h1','.wallhead .lede','.find > span','#wall .era','#wall > p.lede','.cas.mix b','.cas.mix small',
 '#stations .st','.dial .lab','.stories > .h2','.stories > .lede','.story-card .go','.about h3','.about p','body > footer'];
const ATTR=[['#prev,#play,#fwd,#next,#shuf,#favNow,#sleep,#seek,#vol,#shelf .fav','aria-label'],['#q','placeholder']];

/* node -> {attrKey: {en, hi}} : the English we replaced and the Hindi we wrote */
const REC=new WeakMap();
let lang='en';
const get=(n,a)=>a?(n.getAttribute(a)||''):n.nodeValue;
const set=(n,a,v)=>a?n.setAttribute(a,v):(n.nodeValue=v);
function tr(n,a){const k=a||'#text',cur=get(n,a),m=REC.get(n)||{},r=m[k];
 if(lang==='hi'){if(r&&cur===r.hi)return;const key=cur.trim();if(!key)return;const h=lookup(key);if(h==null)return;
  const i=cur.indexOf(key),hi=cur.slice(0,i)+h+cur.slice(i+key.length);m[k]={en:cur,hi};REC.set(n,m);set(n,a,hi)}
 else if(r){if(cur===r.hi)set(n,a,r.en);delete m[k]}}
function textsOf(el){el.childNodes.forEach(c=>{if(c.nodeType===3)tr(c)})}
function apply(root){
 TEXT.forEach(s=>document.querySelectorAll(s).forEach(textsOf));
 ATTR.forEach(([s,a])=>document.querySelectorAll(s).forEach(el=>{if(el.hasAttribute(a))tr(el,a)}))}

/* the radio rewrites some texts itself: follow those changes */
const mo=new MutationObserver(recs=>{if(lang!=='hi')return;recs.forEach(r=>{
 if(r.type==='attributes')tr(r.target,r.attributeName);
 else if(r.type==='characterData')tr(r.target);
 else textsOf(r.target)})});
['rainTxt','copy','mode','nowS','sleep'].forEach(id=>{const el=$(id);if(el)mo.observe(el,{childList:true,characterData:true,subtree:true})});
['play','favNow'].forEach(id=>{const el=$(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['aria-label']})});
SC.on('wall',()=>{if(lang==='hi')apply()});
SC.on('shelf',()=>{if(lang==='hi')apply()});
SC.on('track',()=>{if(lang==='hi')apply()});

/* toggle */
const css=document.createElement('style');
css.textContent=`#lang{display:flex}
.lang-grp{display:flex;align-items:center;min-height:44px;border-radius:22px;border:1px solid var(--line);background:var(--bg2);padding:0 3px}
.lang-btn{min-height:38px;min-width:44px;padding:0 12px;border:0;border-radius:19px;background:transparent;color:var(--ink);cursor:pointer;font:600 15px/1 Mukta,system-ui,sans-serif}
.lang-btn[aria-pressed=true]{background:var(--gold);color:#3a1608}
.lang-btn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.lang-sep{color:var(--soft);padding:0 1px}`;
document.head.append(css);
const grp=document.createElement('span');grp.className='lang-grp';grp.setAttribute('role','group');grp.setAttribute('aria-label','Language · भाषा');
const mk=(code,label,name)=>{const b=document.createElement('button');b.type='button';b.className='lang-btn';b.dataset.lang=code;b.lang=code;b.textContent=label;b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed','false');return b};
const sep=document.createElement('span');sep.className='lang-sep';sep.setAttribute('aria-hidden','true');sep.textContent='|';
const bEn=mk('en','EN','English'),bHi=mk('hi','हिं','हिंदी');
grp.append(bEn,sep,bHi);host.replaceChildren(grp);

function setLang(code,save){code=code==='hi'?'hi':'en';const changed=code!==lang;lang=code;
 bEn.setAttribute('aria-pressed',code==='en');bHi.setAttribute('aria-pressed',code==='hi');
 document.documentElement.lang=code;SC.lang=code;apply();
 if(save)try{localStorage.setItem('sc-lang',code)}catch(e){}
 if(changed)SC.emit('lang',code)}
grp.addEventListener('click',e=>{const b=e.target.closest('.lang-btn');if(b)setLang(b.dataset.lang,true)});

let start='';try{start=localStorage.getItem('sc-lang')||''}catch(e){}
if(start!=='hi'&&start!=='en')start=/^hi\b/i.test(navigator.language||'')?'hi':'en';
SC.lang='en';
if(start==='hi')setLang('hi',false);else{bEn.setAttribute('aria-pressed','true')}
}catch(e){try{console.error('[i18n]',e)}catch(_){}}})();
