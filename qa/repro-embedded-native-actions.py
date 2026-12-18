"""Baseline repro only: blocked native prompts in the installed game vs a normal tab. No player data or external origins.
GAME_ROOT=. CHROME=/path/to/chromium PLAYWRIGHT_BROWSERS_PATH=... python qa/repro-embedded-native-actions.py
"""
import os,threading,functools,re
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
 def do_GET(self):
  if self.path!='/embed': return super().do_GET()
  html=b'<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{margin:0}iframe{width:100vw;height:100dvh;border:0}</style><iframe sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>'
  self.send_response(200);self.send_header('Content-type','text/html');self.end_headers();self.wfile.write(html)
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=os.environ.get('GAME_ROOT','dist')));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  with getattr(pw,engine).launch(**({'executable_path':os.getenv('CHROME','/tmp/chromium')} if engine=='chromium' else {})) as b:
   for embedded in [True,False]:
    with b.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':393,'height':852},'service_workers':'block'}) as c:
     p=c.new_page(); p.on('dialog',lambda d:d.accept());p.add_init_script('''(()=>{window.setInterval=()=>0;window.qaCalls=[];const f=confirm.bind(window);window.confirm=m=>{const r=f(m);qaCalls.push([m,r]);return r}})()''');p.goto('http://127.0.0.1:%s/%s'%(srv.server_port,'embed' if embedded else 'index.html'));ss=p.locator('iframe').content_frame if embedded else p
     ss.locator('[data-los-text="launch.enter"]').click();ss.locator('#create input[name=name]').fill('Synthetic');ss.locator('#create .primary').click();rt=p.frame(url=re.compile('/summoners-v010c-demo.html'));js=rt.evaluate
     def click(q): ss.locator('button[data-act="'+q+'"]').first.click(timeout=5500)
     for action in ['invSellMarked','invSalvageMarked']:
      js('''()=>{s.lv=18;G.grantGear(s,'robe',()=>.9,false);s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()}''');click('tab:inventory');click('invBulk');click('invMarkAll');before=js('s.owned.length');click(action);after=js('s.owned.length');assert js('qaCalls.at(-1)[1]')==(not embedded);assert (after==before if embedded else after<before),(action,before,after)
      if embedded:click('invBulk')
     click('tab:hunt');stone=js("()=>{const x=G.Rifts.offer(s,'hunt',18,true);if(!x||!save())throw Error('rift fixture');render();return x.id}");click('world:rifts');click('riftPick:'+str(stone));click('riftEnter:'+str(stone));assert js('G.Rifts.active(s)');click('riftQuit');assert bool(js('G.Rifts.active(s)'))==embedded and js('qaCalls.at(-1)[1]')==(not embedded)
     print('PASS',engine,'embed' if embedded else 'direct','bulk sell + bulk salvage + exit rift',flush=True)
srv.shutdown();srv.server_close()
