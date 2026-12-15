const diagnostics=(()=>{
  if(location.hash!=='#dev-v025-telemetry')return null;
  const panel=document.createElement('pre'),errors=[];
  Object.assign(panel.style,{position:'fixed',bottom:'64px',left:'3px',background:'#111e',color:'#fff',
    fontSize:'10px',zIndex:99999,pointerEvents:'none',maxWidth:'96vw',whiteSpace:'pre-wrap'});
  document.body.append(panel);
  const error=e=>{errors.push(String(e?.message||e).slice(0,100));if(errors.length>3)errors.shift()};
  window.addEventListener('error',e=>error(e.message));
  window.addEventListener('unhandledrejection',e=>error(e.reason));
  let stamp=performance.now(),last=stamp,paints=0,slow=0,worst=0,frames=0,sw='…',events=0;
  async function inspect(){
    try{
      const worker=(await navigator.serviceWorker.ready).active;
      const port=new MessageChannel();
      port.port1.onmessage=e=>{const r=e.data;sw=r.version+' '+r.count+'/'+r.total+' '+(r.bytes||'?')+' B '+(r.complete?'готов':'неполный');port.port1.close()};
      worker.postMessage({type:'PWA_CACHE_STATUS'},[port.port2]);
    }catch(e){error(e)}
  }
  inspect();
  function sample(t){
    const gap=t-last;last=t;frames++;
    if(gap>25)slow++;
    worst=Math.max(worst,gap);
    if(t-stamp>=1000){
      const dt=(t-stamp)/frames,fx=window.WorldFX?.inspect?.();
      panel.textContent=[document.title,sw,
        'rAF '+(1000/dt).toFixed(1)+' Hz · '+dt.toFixed(1)+' ms',
        'max '+worst.toFixed(1)+' ms · >25 ms '+slow+' · render '+paints,
        'FX '+document.querySelectorAll('.elemental-aura, .pulse-float').length+' · heap '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB':'—'),
        (fx?.renderer||'DOM')+' · '+(fx?.objects||0)+' сцен · '+events+' событий',
        'DOM '+document.getElementsByTagName('*').length+' · тик 250 мс',
        'Запись '+storeOk+' · копия '+journal.backupOk,...errors].join('\n');
      frames=paints=slow=worst=0;stamp=t;
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
  document.addEventListener('visibilitychange',()=>{last=stamp=performance.now();frames=paints=slow=worst=0});
  return {error,paint:()=>paints++,count:()=>events++};
})();
const runtime=createRuntime(Game,{onError:e=>diagnostics?.error(e)});
if(diagnostics)runtime.subscribe(diagnostics.count);
