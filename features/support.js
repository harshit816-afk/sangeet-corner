/* Sangeet Corner: support block (chai tips + "Bring the shop home" picks).
   Works on the radio page (#support div) and on story pages (#support section).
   Does not need window.SC. Edit CONFIG below; leave a value '' to turn it off. */
(()=>{
const CONFIG = {
  tipUrl: '',               // Ko-fi / Buy Me a Coffee link, e.g. 'https://ko-fi.com/yourname'
  upiId: 'your-upi-id@example', // SAMPLE: replace with your real UPI id, e.g. 'yourname@okhdfcbank'.
                            // '@example' is not a real UPI bank handle, so no payment can go to a stranger.
  upiName: 'Sangeet Corner',// name shown in the UPI app
  amazonTag: ''             // Amazon Associates India tag, e.g. 'sangeetcorner-21'
};
try{
  const box = document.getElementById('support');
  if(!box || box.dataset.supDone) return;
  box.dataset.supDone = '1';
  const C = window.SC_SUPPORT_CONFIG ? Object.assign({}, CONFIG, window.SC_SUPPORT_CONFIG) : CONFIG;
  const s = v => String(v == null ? '' : v).trim();
  const tipUrl = s(C.tipUrl), upiId = s(C.upiId), upiName = s(C.upiName) || 'Sangeet Corner', tag = s(C.amazonTag);

  const css = document.createElement('style');
  css.textContent = `
.sup-wrap{max-width:960px;margin:28px auto;padding:0 14px;box-sizing:border-box;color:var(--ink,#fbeedd);font-family:Mukta,system-ui,sans-serif}
.sup-wrap *{box-sizing:border-box}
.sup-h{font-family:"Yatra One",Mukta,serif;color:var(--gold,#ffb627);font-size:1.45rem;line-height:1.2;margin:0 0 6px;font-weight:400}
.sup-p{color:var(--soft,#d9b9a8);margin:0 0 12px;font-size:1rem;line-height:1.5}
.sup-chai,.sup-picks{background:var(--bg2,#33101a);border:1px solid var(--line,#5a2230);border-radius:16px;padding:16px;margin:0 0 18px}
.sup-btns{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.sup-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border-radius:999px;background:var(--gold,#ffb627);color:#3a1608;font-weight:700;text-decoration:none;font-size:1rem;max-width:100%;text-align:center}
.sup-btn.alt{background:var(--pink,#ff3d7f);color:#fff}
.sup-btn:hover{filter:brightness(1.08)}
.sup-btn:focus-visible,.sup-card:focus-visible{outline:3px solid var(--gold,#ffb627);outline-offset:3px}
.sup-upi{margin:10px 0 0;font-size:.95rem;color:var(--soft,#d9b9a8);overflow-wrap:anywhere}
.sup-upi code{color:var(--ink,#fbeedd);background:rgba(0,0,0,.25);padding:2px 6px;border-radius:6px;font-size:1rem;user-select:all}
.sup-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:12px}
.sup-card{display:flex;flex-direction:column;gap:6px;min-height:44px;padding:14px 16px;border-radius:12px;background:linear-gradient(#f7e8c6,#e9d3a2);box-shadow:inset 0 0 0 3px #3e1d0d;color:#3a1608;text-decoration:none;transition:transform .15s}
.sup-card:hover{transform:translateY(-2px)}
.sup-card b{font-size:1.05rem;line-height:1.25}
.sup-card span{font-size:.92rem;line-height:1.4}
.sup-card em{font-style:normal;font-weight:700;font-size:.9rem;color:#6e3a1f;margin-top:auto}
.sup-note{font-size:.85rem;color:var(--soft,#d9b9a8);margin:12px 0 0}
@media (prefers-reduced-motion:reduce){.sup-card{transition:none}.sup-card:hover{transform:none}}`;
  document.head.append(css);

  const el = (t, cls, txt) => { const e = document.createElement(t); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; };
  const wrap = el('div', 'sup-wrap');

  // Chai block
  const safeTip = /^https:\/\//i.test(tipUrl) ? tipUrl : '';
  if(upiId || safeTip){
    const chai = el('div', 'sup-chai');
    chai.append(el('h2', 'sup-h', 'Buy the shopkeeper a chai ☕'),
      el('p', 'sup-p', 'Sangeet Corner is free and has no ads on the radio. If it brightened your day, a small tip keeps the shop open.'));
    const btns = el('div', 'sup-btns');
    if(upiId){
      const a = el('a', 'sup-btn', 'Pay by UPI');
      a.href = 'upi://pay?pa=' + encodeURIComponent(upiId).replace(/%40/g, '@') + '&pn=' + encodeURIComponent(upiName) + '&cu=INR';
      btns.append(a);
    }
    if(safeTip){
      const a = el('a', 'sup-btn alt', 'Tip online');
      a.href = safeTip; a.target = '_blank'; a.rel = 'noopener';
      btns.append(a);
    }
    chai.append(btns);
    if(upiId){
      const p = el('p', 'sup-upi', 'On a computer? Open any UPI app and pay to ');
      p.append(el('code', '', upiId));
      chai.append(p);
      if(/@example$/i.test(upiId)) chai.append(el('p', 'sup-upi', 'Sample UPI id for now: payments will not go through until the real one is added.'));
    }
    wrap.append(chai);
  }

  // Picks
  const PICKS = [
    ['Saregama Carvaan', 'A retro-style music player that comes preloaded with thousands of classic Hindi songs. No phone needed.', 'Saregama Carvaan'],
    ['Hindi film classics on vinyl', 'LP records of golden-era soundtracks, for the warm crackle of the original shop.', 'bollywood hindi film songs vinyl record'],
    ['Retro bluetooth radio speaker', 'A vintage-look speaker to play this radio from your phone, like an old transistor.', 'retro vintage bluetooth radio speaker'],
    ['Good wired earphones', 'Simple, clear wired earphones for late-night listening, no charging or pairing.', 'wired earphones with mic']
  ];
  const picks = el('div', 'sup-picks');
  picks.append(el('h2', 'sup-h', 'Bring the shop home'),
    el('p', 'sup-p', 'A few things that suit these old songs. Links open an Amazon.in search.'));
  const grid = el('div', 'sup-grid');
  PICKS.forEach(([name, desc, q]) => {
    const a = el('a', 'sup-card');
    a.href = 'https://www.amazon.in/s?k=' + encodeURIComponent(q) + (tag ? '&tag=' + encodeURIComponent(tag) : '');
    a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
    a.append(el('b', '', name), el('span', '', desc), el('em', '', 'See on Amazon.in →'));
    grid.append(a);
  });
  picks.append(grid);
  if(tag) picks.append(el('p', 'sup-note', 'If you buy through these links, the shop may earn a small commission at no extra cost to you.'));
  wrap.append(picks);

  box.append(wrap);
}catch(e){}
})();
