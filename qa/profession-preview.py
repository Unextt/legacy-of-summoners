"""Exercise irreversible career choices via real launcher controls, on disposable profiles only.
CANDIDATE=. BASELINE=/path/to/old optional; CHROME=... PLAYWRIGHT_BROWSERS_PATH=... python qa/profession-preview.py
"""
import functools, os, re, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
KEY='legacy-summoners-v014'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
 def do_GET(self):
  if self.path!='/embed': return super().do_GET()
  html=b'<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{margin:0}iframe{width:100vw;height:100dvh;border:0}</style><iframe sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>'
  self.send_response(200);self.send_header('Content-type','text/html');self.end_headers();self.wfile.write(html)
def scenario(pw,b,root,baseline,embedded,width,lang):
 srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path(root).resolve())))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 try:
  with b.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':width,'height':852},'service_workers':'block'}) as ctx:
   p=ctx.new_page(); errors=[]; dialogs=[]
   p.on('pageerror',lambda e: errors.append(str(e)));p.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
   p.add_init_script('''(()=>{window.setInterval=()=>0;window.qaNativeCalls=[];const c=window.confirm.bind(window);window.confirm=(m)=>{const a=c(m);qaNativeCalls.push([m,a]);return a;};})()''')
   p.goto('http://127.0.0.1:%s/%s'%(srv.server_port,'embed' if embedded else 'index.html'))
   screen=p.locator('iframe').content_frame if embedded else p
   screen.locator('[data-los-language]').select_option(lang);screen.locator('[data-los-text="launch.enter"]').click()
   screen.locator('#create input[name=name]').fill('Career QA');screen.locator('#create .primary').click()
   runtime=p.frame(url=re.compile('/summoners-v010c-demo.html')); assert runtime
   def js(expr): return runtime.evaluate(expr)
   def click(key): screen.locator((' .safe-confirm-actions ' if key.startswith('safeConfirm:') else '')+'button[data-act="'+key+'"]').first.click(timeout=5500)
   def current(): return js('''()=>[s.path,s.spec,s.jlv,s.over,JSON.parse(localStorage.getItem(KEY)).path,JSON.parse(localStorage.getItem(KEY)).spec]''')
   click('tab:skills');click('era:growth:job')
   assert screen.locator('[data-act="path:mage"]').is_disabled()
   for kind in ['path','spec']:
    if kind=='spec' and baseline and embedded: js("()=>{s.path='mage';s.jlv=1;}")
    js('''()=>{s.lv=G.'''+kind+'''Level(s);s.jlv=Math.min(G.jobCap(s),G.'''+kind+'''Job(s)+2);s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()}''')
    target=screen.locator('button[data-act^="'+kind+':"]:enabled').first
    if kind=='path': target=screen.locator('button[data-act="path:mage"]')
    act=target.get_attribute('data-act');key=act.split(':')[1];before=current();expectedOver=before[3]+before[2]-js('G.'+kind+'Job(s)')
    target.click()
    if baseline:
     calls=js('window.qaNativeCalls'); assert calls[-1][1]==(not embedded),calls
     if embedded: assert current()==before,(before,current()); continue
    else:
     box=screen.locator('[role=alertdialog]');assert box.is_visible(); title=box.locator('h2').inner_text(); assert title and target.get_attribute('data-act')==act
     choice=js('()=>displayName("'+kind+'","'+key+'")');assert choice.lower() in box.inner_text().lower(),box.inner_text()
     assert js("document.activeElement?.dataset.act==='safeConfirm:cancel'")
     assert current()==before and js('document.documentElement.scrollWidth <= innerWidth+1');click('safeConfirm:cancel');assert current()==before
     assert js('document.activeElement?.dataset.act')==act;click(act);click('safeConfirm:accept'); assert not box.count()
    after=current();i=0 if kind=='path' else 1
    assert after[i]==after[4+i]==key and after[2]==1 and after[3]==expectedOver,(before,after)
   if not(baseline and embedded):
    before=current();runtime.goto(runtime.url);screen.locator('nav [data-act="tab:skills"]').wait_for();assert current()==before
   if not baseline and embedded and width==393:
    # Separate tab changes the profile while an irreversible choice is pending.
    js("()=>{s=G.fresh('Career Concurrent');s.lv=G.pathLevel(s);s.jlv=G.pathJob(s);if(!save())throw Error('fixture save');render()}")
    click('tab:skills');click('era:growth:job');click('path:mage')
    peer=ctx.new_page();peer.goto('http://127.0.0.1:%s/index.html'%srv.server_port)
    changed=peer.evaluate("""()=>{const key='legacy-summoners-v014',v=JSON.parse(localStorage.getItem(key));v.name='Newer tab';const bytes=JSON.stringify(v);localStorage.setItem(key,bytes);return bytes}""")
    click('safeConfirm:accept'); assert js('s.path===null&&s.jlv===G.pathJob(s)') and js('localStorage.getItem(KEY)')==changed
    assert js("message===safeConfirmText('career.failed')");peer.close()
   if not baseline: assert not js('window.qaNativeCalls') and not dialogs
   if baseline and embedded: errors=[e for e in errors if "allow-modals" not in e]
   assert not errors,errors
   print('PASS',b.browser_type.name,'BASE' if baseline else 'FIX','iframe' if embedded else 'direct',width,lang,'path+spec',flush=True)
 finally: srv.shutdown();srv.server_close()
with sync_playwright() as pw:
 for engine in os.getenv('ENGINES','chromium,webkit').split(','):
  path=os.getenv('CHROME' if engine=='chromium' else 'WEBKIT')
  with getattr(pw,engine).launch(**({'executable_path':path} if path else {})) as b:
   if os.getenv('BASELINE'):
    for embedded in [True,False]: scenario(pw,b,os.environ['BASELINE'],True,embedded,393,'ru')
   if os.getenv('CANDIDATE'):
    for w,l in [(320,'en'),(393,'ru'),(430,'ru')]: scenario(pw,b,os.environ['CANDIDATE'],False,True,w,l)
    scenario(pw,b,os.environ['CANDIDATE'],False,False,393,'ru')
