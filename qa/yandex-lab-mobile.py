"""Smoke test a local ZIP through its public index.html with an SDK contract stub.
It never requests Yandex APIs or reads real profiles. First-load totals count local
uncompressed response-body bytes through the entry form, not cellular timings.
"""
import os,json,sys,zipfile,functools,threading,mimetypes
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
z=zipfile.ZipFile(sys.argv[1]);names=set(z.namelist()); assert 'sdk.js' not in names and 'pwa.js' not in names and 'sw.js' not in names
stub=b"""window.yaLabTrace=[];
const mockReady=()=>yaLabTrace.push(document.querySelector('#app button:not([disabled]),#app input:not([disabled])')?'ready_after_ui':'ready_before_ui');
window.YaGames={init:async()=>{yaLabTrace.push('init');return {features:{LoadingAPI:{ready:mockReady}}};}};
"""
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  name=unquote(urlparse(self.path).path.lstrip('/')) or 'index.html'
  if name=='sdk.js': data=stub
  elif name in names: data=z.read(name)
  else: self.send_error(404);return
  self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(name)[0] or 'application/octet-stream');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(srv.server_address[1])+'/'
try:
 with sync_playwright() as pw:
  for engine in os.getenv('ENGINES','chromium,webkit').split(','):
   ep=os.getenv('CHROME') if engine=='chromium' else os.getenv('WEBKIT')
   with getattr(pw,engine).launch(**({'executable_path':ep} if ep else {})) as br:
    with br.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':393,'height':852},'locale':'ru-RU'}) as ctx:
     p=ctx.new_page();reqs=[];external=[];errors=[]
     def route(r):
      if r.request.url.startswith(url): reqs.append(unquote(urlparse(r.request.url).path[1:]) or 'index.html');r.continue_()
      else: external.append(r.request.url);r.abort()
     ctx.route('**/*',route);p.on('pageerror',lambda err:errors.append(str(err)))
     p.goto(url);inp=p.locator('#create input[name=name]');inp.wait_for()
     p.wait_for_function("window.yaLabTrace?.includes('ready_after_ui')")
     assert p.evaluate("window.yaLabTrace.join('|')")== 'init|ready_after_ui'
     def measure(paths): return sum(z.getinfo(path).file_size for path in set(paths) if path in names)
     entryBytes=measure(reqs);entryRequests=len(set(reqs))
     inp.fill('Проверка платформы');inp.press('Enter')
     p.locator('[data-act="fight:rat"]').first.tap()
     p.locator('.echo-combat').wait_for()
     assert p.evaluate('s.fight.id==="rat" && s.name==="Проверка платформы"')
     assert p.evaluate("window.yaLabTrace.length===2")
     assert len(external)==0 and not errors,(external,errors)
     assert not any(n in reqs for n in ('sw.js','pwa.js','manifest.webmanifest'))
     assert p.evaluate("navigator.serviceWorker.getRegistrations().then(rs=>rs.length)") == 0
     print(json.dumps({'engine':engine,'entryUncompressedUniqueBytes':entryBytes,'entryUniqueRequestsInclSdk':entryRequests,'firstFightUncompressedUniqueBytes':measure(reqs),'readyAfterInteractiveForm':True,'realFight':True,'remoteRequests':len(external),'registeredWorkers':0,'limit':'SDK stub/local/emulated mobile; not real network speed or console verification'}),flush=True)
finally:srv.shutdown();z.close()
