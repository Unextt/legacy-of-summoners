/* R10f.4: shell only; never reads or writes gameplay state. */
(() => {
  'use strict';
  const BUILD = 'V0.36 RC2';
  const status = document.getElementById('pwa-status');
  const retry = document.getElementById('pwa-retry');
  let lastStatus=['pwa.checking',false,{}];
  const paint=()=>{const [key,canRetry,values]=lastStatus;if(status)status.textContent=LosI18n.t(key,values);if(retry)retry.hidden=!canRetry;};
  const show=(key,canRetry=false,values={})=>{lastStatus=[key,canRetry,values];paint();};
  LosI18n.subscribe(paint);paint();
  let registration = null;
  const check = (worker, repair=false) => new Promise((resolve,reject) => {
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();reject(new Error('cache check timeout'));},repair?180000:15000);
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
    worker.postMessage({type:repair?'PWA_CACHE_REPAIR':'PWA_CACHE_STATUS'},[channel.port2]);
  });
  async function inspect(reg, repair=false) {
    if(!status)return;
    if(reg.installing){show('pwa.installing');return;}
    if(reg.waiting){show('pwa.waiting',true);return;}
    if(!reg.active){show('pwa.notReady',true);return;}
    try{if(repair)show('pwa.repair');
      const r=await check(reg.active,repair);
      if(r?.version===BUILD && r.complete)show('pwa.ready',false,{count:r.count,total:r.total});
      else if(r?.version!==BUILD)show('pwa.old',true);
      else show('pwa.incomplete',true);
    }catch{show('pwa.checkFail',true);}
  }
  async function start(){
    if(!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)){
      show('pwa.https');return;
    }
    try {
      const scope=new URL('./',location.href).href, expected=new URL('./sw.js',location.href).href;
      const existing=await navigator.serviceWorker.getRegistration(scope);
      const matches=existing?.scope===scope&&[existing.active,existing.installing,existing.waiting].some(w=>w?.scriptURL===expected);
      // On an offline launch use an already installed worker; do not require a network update.
      const reg=matches?existing:await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      registration=reg;
      if(!status&&document.querySelector('#app')?.childElementCount&&navigator.serviceWorker.controller){
        navigator.serviceWorker.controller.postMessage({type:'PWA_GAME_READY',version:BUILD});
      }
      const watch = w=>{if(w)w.addEventListener('statechange',()=>{
        if(w.state==='redundant')show('pwa.redundant',true);
        else inspect(reg);
      });};
      watch(reg.installing);reg.addEventListener('updatefound',()=>{watch(reg.installing);inspect(reg);});
      navigator.serviceWorker.addEventListener('controllerchange',()=>inspect(reg));
      await inspect(reg);
      // navigator.onLine can be true even when the origin is unreachable.
      // Only the launcher checks for updates, after an uncached HEAD probe.
      if(status&&matches&&navigator.onLine){try{const probe=await fetch(expected,{method:'HEAD',cache:'no-store',credentials:'same-origin'});if(probe.ok)await reg.update();}catch{} }
    }catch{show('pwa.installFail',true);}
  }
  if(retry)retry.addEventListener('click',async()=>{if(registration?.active&&!registration.installing&&!registration.waiting){await inspect(registration,true);}else location.reload();});
  start();
})();
