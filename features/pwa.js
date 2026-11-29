/* pwa: registers the service worker and offers an "Install app" button when the browser allows it. */
(()=>{
  try{
    if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
      addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
    }
  }catch(e){}
  let deferred=null,btn=null;
  const host=()=>{const l=document.getElementById('lang');return l&&l.parentElement};
  function hide(){if(btn){btn.remove();btn=null}}
  try{
    addEventListener('beforeinstallprompt',e=>{
      try{
        e.preventDefault();deferred=e;
        const h=host();if(!h||btn)return;
        btn=document.createElement('button');
        btn.type='button';btn.className='rainbtn pwa-install';btn.textContent='Install app';
        btn.addEventListener('click',async()=>{
          const d=deferred;if(!d)return;deferred=null;
          try{await d.prompt();await d.userChoice}catch(err){}
          hide();
        });
        const lang=document.getElementById('lang');
        lang.after(btn);
      }catch(err){}
    });
    addEventListener('appinstalled',()=>{deferred=null;hide()});
  }catch(e){}
})();
