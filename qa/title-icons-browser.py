"""Packaged launcher, City/Title/Rank IV, Hero & Sources: use synthetic titles only."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
data = Path('/tmp/los-title-icons-captures')
data.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass
server = ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'

def run(b,pw,engine,width,lang,baseline):
    mode='before' if baseline else 'after'
    with b.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':width,'height':852},'service_workers':'block'}) as c:
        p=c.new_page();errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script('window.setInterval=()=>0')
        if baseline:
            c.route('**/summoners-v010c-demo.html',lambda r:r.fulfill(path=baseline,content_type='text/html'))
        p.goto(url)
        p.locator('[data-los-language]').select_option(lang)
        p.locator('[data-los-text="launch.enter"]').tap()
        p.locator('#create [name="name"]').fill('Title QA')
        p.locator('#create [name="name"]').press('Enter')
        p.locator('nav [data-act="tab:hunt"]').wait_for()
        p.evaluate("""()=>{
          s.lv=120;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s.zone=10;s.crystals=70;
          s.cityStory.titles=['region-10','trial-8','trial-6','keeper'];s.cityStory.active='region-10';
          if(!save())throw Error('fixture save');render();
        }""")
        def tap(action): p.locator(f'[data-act="{action}"]:not([inert] *)').first.tap()
        def verify(scope, key):
            assert scope.is_visible(), key
            if baseline:
                assert scope.locator('img[src*="/crystal."]').count()==1, key
            else:
                assert not scope.locator('img[src*="/crystal."]').count(), key
                icon=scope.locator('.city-title-mark.city-title-inline')
                assert icon.count()==1 and icon.is_visible(),key
                assert icon.get_attribute('aria-hidden')=='true'
                assert icon.evaluate("""async el=>{
                  const pos=getComputedStyle(el),i=new Image();
                  i.src=pos.backgroundImage.replace(/^url\\(["']?|["']?\\)$/g,'');await i.decode();
                  return i.naturalWidth===576&&i.naturalHeight===576&&pos.backgroundPosition==='100% 100%'&&el.getBoundingClientRect().width===22;
                }"""),key
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),key
        tap('world:city')
        tap('cityPage:titles')
        p.locator('#city-owned').select_option('owned')
        active=p.locator('.city-title-current .city-active-title')
        verify(active,'active title')
        dismiss=p.locator('.city-title-current [data-act="cityTitle:clear"]')
        if not baseline:
            assert dismiss.evaluate("""e=>{const r=document.createRange();r.selectNodeContents(e);
              return r.getClientRects().length===1 && e.offsetHeight>=44 && e.scrollWidth<=e.clientWidth+1;}""")
        p.locator('.city-title-current').screenshot(path=data/f'{engine}-{width}-{mode}-active.png')
        picked=p.locator('[data-act="cityTitle:trial-8"]').first
        assert picked.bounding_box()['height']>=44
        tile=picked.locator('xpath=ancestor::article')
        mark=tile.locator('.city-title-mark')
        assert mark.evaluate("(el,before)=>getComputedStyle(el).backgroundPosition===(before?'60% 100%':'100% 100%')",bool(baseline))
        assert tile.inner_text().find('+5%')>=0
        tile.screenshot(path=data/f'{engine}-{width}-{mode}-gold-title.png')
        tap('cityPage:reputation')
        rank=p.locator('.city-rank').nth(2)
        verify(rank,'Rank IV preview')
        rank.screenshot(path=data/f'{engine}-{width}-{mode}-rank.png')
        tap('infoOpen:hero')
        verify(p.locator('.ui21-hero-dossier .city-active-title'),'hero dossier')
        tap('infoOpen:sources')
        verify(p.locator('.info-sheet .city-active-title'),'hero bonus sources')
        p.locator('.info-close').tap()
        tap('cityPage:titles');tap('cityTitle:trial-8')
        verify(p.locator('.city-title-current .city-active-title'),'newly equipped title')
        assert p.evaluate("s.cityStory.active==='trial-8'")
        tap('tab:shop')
        assert p.locator('img[src*="/crystal."]').count()>0, 'real currency art still renders'
        assert not errors,errors
        print(f'{mode.upper()} {engine} {width}px {lang}: City, rank IV, Hero, bonus sources, real currency preserved',flush=True)

try:
 with sync_playwright() as pw:
  for engine in os.getenv('ENGINES','chromium,webkit').split(','):
   exe=os.getenv('CHROME' if engine=='chromium' else 'WEBKIT')
   with getattr(pw,engine).launch(**({'executable_path':exe} if exe else {})) as b:
    for width,lang in [(320,'ru'),(393,'en')]:
     baseline=os.getenv('QA_BASELINE')
     if baseline and width==320: run(b,pw,engine,width,lang,baseline)
     run(b,pw,engine,width,lang,None)
finally:
 server.shutdown()
