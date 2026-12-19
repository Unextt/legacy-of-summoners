"""Update the real launcher/game on one origin, then boot cold with the origin blocked."""
import json
import mimetypes
import os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import subprocess
from threading import Thread
from time import monotonic
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
base='7166c033a0578198cd7e71afe1cd42705cb7e17e'
legacy={p:subprocess.check_output(['git','show',base+':'+p],cwd=root)
        for p in ('index.html','summoners-v010c-demo.html','pwa.js','sw.js','i18n.js','manifest.webmanifest')}
release={'old':True,'cut':False}

class Host(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root/'dist'),**kwargs)
    def log_message(self,*args):pass
    def send_head(self):
        if release['cut']:self.send_error(503);return None
        path=unquote(urlsplit(self.path).path)
        if path=='/monitor':
            from io import BytesIO
            val=b'<!doctype html><title>uncontrolled monitor</title>'
            self.send_response(200);self.send_header('Content-type','text/html');self.send_header('Content-length',str(len(val)));self.end_headers();return BytesIO(val)
        assert path.startswith('/game/'),path
        self.path=path[len('/game'):]
        name=self.path.lstrip('/') or 'index.html'
        if release['old'] and name in legacy:
            from io import BytesIO
            val=legacy[name];self.send_response(200)
            self.send_header('Content-type',mimetypes.guess_type(name)[0] or 'application/octet-stream')
            self.send_header('Content-length',str(len(val)));self.send_header('Cache-Control','no-store');self.end_headers()
            return BytesIO(val)
        return super().send_head()

status="""async type=>await new Promise((ok,bad)=>{
 const ch=new MessageChannel(),worker=navigator.serviceWorker.controller;
 if(!worker)return bad('no controller');
 const timer=setTimeout(()=>bad('no cache status'),120000);
 ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();ok(e.data)};
 worker.postMessage({type},[ch.port2]);
})"""
def poll(page,source,arg=None,timeout=180):
    deadline=monotonic()+timeout
    while monotonic()<deadline:
        value=page.evaluate(source,arg)
        if value:return value
        page.wait_for_timeout(250)
    raise RuntimeError("Browser did not confirm transition within "+str(timeout)+" s")

on_version="""async scope=>{
  const w=scope
    ?(await navigator.serviceWorker.getRegistration(scope))?.active
    :navigator.serviceWorker.controller;
  if(!w||w.state!=='activated')return false;
  return new Promise(ok=>{
    const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();ok(false)},1500);
    ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();ok(e.data?.version==='V0.36.3')};
    w.postMessage({type:'PWA_CACHE_STATUS'},[ch.port2]);
  });
}"""
snapshot="""()=>JSON.stringify([s.name,s.lv,s.jp,s.pets,s.activePet,s.petBelt,s.echo.quality,s.items,s.owned])"""
with ThreadingHTTPServer(('127.0.0.1',0),Host) as server:
    server.handle_error=lambda *args:None
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}/'
    url=origin+'game/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':393,'height':852},is_mobile=True,has_touch=True)
        ctx.add_init_script("window.setInterval=()=>0;")
        errors=[]
        page=ctx.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_function('navigator.serviceWorker.controller!==null',timeout=180000)
        assert page.evaluate(status,'PWA_CACHE_STATUS')['version']=='V0.36.2'
        page.goto(url+'summoners-v010c-demo.html')
        page.locator('#create input[name=name]').fill('QA Pet Profile')
        page.locator('#create button.primary').click()
        page.evaluate("""()=>{
          s.lv=105;s.jp=391;s.hp=G.maxHp(s);
          const id=G.grantPet(s,'wolf');
          Object.assign(s.pets[id],{stage:3,lv:102,jp:43,over:9,plus:3,favorite:true});
          s.pets[id].training.skill=3;s.pets[id].gear.armor=2;
          G.assignPet(s,id,'active');G.Echo.changeQuality(s,id,2);
          if(!save())throw Error('initial fixture save failed');
        }""")
        before=page.evaluate(snapshot)
        release['old']=False
        page.evaluate('async()=>await (await navigator.serviceWorker.getRegistration()).update()')
        poll(page,"""async()=>!!(await navigator.serviceWorker.getRegistration()).waiting""")
        monitor=ctx.new_page();monitor.goto(origin+'monitor')
        assert monitor.evaluate('navigator.serviceWorker.controller===null')
        page.close()
        poll(monitor,on_version,url)
        monitor.close()
        page=ctx.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_function('navigator.serviceWorker.controller!==null',timeout=180000)
        poll(page,on_version)
        installed=page.evaluate(status,'PWA_CACHE_VERIFY')
        assert installed['version']=='V0.36.3' and installed['complete'] and installed['count']>=1300,installed
        page.goto(url+'summoners-v010c-demo.html')
        page.wait_for_function("s?.name==='QA Pet Profile'")
        assert page.evaluate(snapshot)==before
        assert page.evaluate("()=>typeof G.petEvolutionCanAfford==='function'")
        page.close()
        release['cut']=True
        ctx.set_offline(True)
        cold=ctx.new_page();cold.on('pageerror',lambda e: errors.append(str(e)))
        cold.goto(url+'summoners-v010c-demo.html')
        cold.wait_for_function("s?.name==='QA Pet Profile'")
        assert cold.evaluate(snapshot)==before
        assert not cold.evaluate("async()=>{try{return (await fetch('/unavailable-probe')).ok}catch{return false}}")
        assert cold.evaluate(status,'PWA_CACHE_STATUS')['version']=='V0.36.3'
        assert errors==[],errors
        print(json.dumps({'updated':'V0.36.2 → V0.36.3','cached':installed['count'],'coldOffline':True,'profileExact':True,'newEngine':True},ensure_ascii=False))
        ctx.close();browser.close()
