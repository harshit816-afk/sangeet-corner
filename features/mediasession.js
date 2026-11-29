/* mediasession: lock-screen / notification metadata and controls through the Media Session API.
   Best effort: the sound comes from the embedded YouTube iframe, so some browsers (notably on
   Android and iOS) hand the lock-screen controls to the YouTube player instead of this page,
   and then the metadata and handlers below are ignored. */
(()=>{
  try{
    const SC=window.SC;
    if(!SC||!('mediaSession' in navigator))return;
    const ms=navigator.mediaSession;
    const base=new URL('icons/',location.href).href;
    const art=[
      {src:base+'icon-192.png',sizes:'192x192',type:'image/png'},
      {src:base+'icon-512.png',sizes:'512x512',type:'image/png'}
    ];
    function meta(t){
      if(!t||typeof MediaMetadata==='undefined')return;
      try{ms.metadata=new MediaMetadata({title:String(t.t||'Sangeet Corner'),artist:String(t.singer||''),album:'Sangeet Corner',artwork:art})}catch(e){}
    }
    function setState(n){
      try{if(n===1)ms.playbackState='playing';else if(n===2||n===0)ms.playbackState='paused'}catch(e){}
    }
    function act(name,fn){try{ms.setActionHandler(name,fn)}catch(e){}}
    const playBtn=()=>SC.$&&SC.$('play');
    act('play',()=>{try{if(!SC.st.playing){const b=playBtn();if(b)b.click()}}catch(e){}});
    act('pause',()=>{try{if(SC.st.playing){const b=playBtn();if(b)b.click()}}catch(e){}});
    act('nexttrack',()=>{try{SC.step(1)}catch(e){}});
    act('previoustrack',()=>{try{SC.step(-1)}catch(e){}});
    act('seekforward',d=>{try{SC.seek(SC.time()+((d&&d.seekOffset)||10))}catch(e){}});
    act('seekbackward',d=>{try{SC.seek(Math.max(0,SC.time()-((d&&d.seekOffset)||10)))}catch(e){}});
    try{meta(SC.ALL[SC.st.idx])}catch(e){}
    SC.on('track',t=>{try{meta(t)}catch(e){}});
    SC.on('state',n=>{try{setState(n)}catch(e){}});
  }catch(e){}
})();
