/* R10f.4: shell only; never reads or writes gameplay state. */
(() => {
  'use strict';
  const BUILD = 'V0.30 RC1';
  const status = document.getElementById('pwa-status');
  const retry = document.getElementById('pwa-retry');
  const show = (text, canRetry=false) => {if(status)status.textContent=text;if(retry)retry.hidden=!canRetry;};
  let registration = null;
  const check = (worker, repair=false) => new Promise((resolve,reject) => {
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();reject(new Error('cache check timeout'));},repair?180000:15000);
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
    worker.postMessage({type:repair?'PWA_CACHE_REPAIR':'PWA_CACHE_STATUS'},[channel.port2]);
  });
  async function inspect(reg, repair=false) {
    if(!status)return;
    if(reg.installing){show('Загружаем файлы для офлайн-режима (около 62 МБ). Не закрывайте страницу.');return;}
    if(reg.waiting){show('Обновление готово. Закройте все открытые окна игры и откройте снова.',true);return;}
    if(!reg.active){show('Офлайн-кэш пока не готов. Проверьте подключение.',true);return;}
    try{if(repair)show('Проверяем и восстанавливаем файлы…');
      const r=await check(reg.active,repair);
      if(r?.version===BUILD && r.complete)show(`Офлайн-кэш готов: ${r.count}/${r.total} файлов. Можно играть без интернета.`);
      else if(r?.version!==BUILD)show('Обновление ещё не активировано. Закройте все окна игры и откройте снова.',true);
      else show('Офлайн-кэш неполный. Откройте страницу с интернетом и повторите проверку.',true);
    }catch{show('Не удалось подтвердить офлайн-кэш. Проверьте подключение и повторите.',true);}
  }
  async function start(){
    if(!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)){
      show('Офлайн-установка недоступна: нужен HTTPS (для локального теста — localhost).');return;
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
        if(w.state==='redundant')show('Загрузка не завершена. Проверьте интернет и свободное место.',true);
        else inspect(reg);
      });};
      watch(reg.installing);reg.addEventListener('updatefound',()=>{watch(reg.installing);inspect(reg);});
      navigator.serviceWorker.addEventListener('controllerchange',()=>inspect(reg));
      await inspect(reg);
      // navigator.onLine can be true even when the origin is unreachable.
      // Only the launcher checks for updates, after an uncached HEAD probe.
      if(status&&matches&&navigator.onLine){try{const probe=await fetch(expected,{method:'HEAD',cache:'no-store',credentials:'same-origin'});if(probe.ok)await reg.update();}catch{} }
    }catch{show('Не удалось установить офлайн-кэш. Проверьте HTTPS и интернет.',true);}
  }
  if(retry)retry.addEventListener('click',async()=>{if(registration?.active&&!registration.installing&&!registration.waiting){await inspect(registration,true);}else location.reload();});
  start();
})();
