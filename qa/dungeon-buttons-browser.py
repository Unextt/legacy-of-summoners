"""Sandboxed Site-style iframe: run exit, reset, storage failures and reward wording."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
assert (root / "index.html").exists(), "Run npm run build"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def do_GET(self):
        if self.path != "/test-frame": return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write(b'''<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{width:100%;height:100dvh;border:0}</style><iframe title="Game" sandbox="allow-scripts allow-same-origin allow-downloads allow-forms" src="/"></iframe>''')

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/test-frame"

def scenario(browser, pw, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport":{"width":width,"height":820},
            "locale":"ru-RU" if lang=="ru" else "en-US", "service_workers":"block"}) as ctx:
        p = ctx.new_page()
        errors, native = [], []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("dialog", lambda d: (native.append(d.type), d.dismiss()))
        p.add_init_script("""(() => {
            Math.random=()=>.79;
            let now=performance.now(),cb;
            Object.defineProperty(performance,'now',{value:()=>now});
            window.setInterval=(callback,ms)=>{if(ms===250)cb=callback;return 0};
            window.qaTick=()=>{now+=250;cb()};
        })()""")
        p.goto(url)
        p.frame_locator('iframe').locator('[data-los-language]').select_option(lang)
        p.frame_locator('iframe').locator('[data-los-text="launch.enter"]').tap()
        p.wait_for_function("document.querySelector('iframe').contentWindow.location.href.includes('summoners-v010c-demo')")
        f = p.frames[1]
        name=f.locator('#create input[name="name"]')
        name.fill("Buttons QA")
        name.press("Enter")
        f.locator('nav [data-act="tab:hunt"]').wait_for(timeout=10000)
        def act(k): return f.locator(f'[data-act="{k}"]').first
        def tap(k): act(k).tap(timeout=5000)
        def panel(id):
            tap('tab:hunt')
            tap('world:dungeon')
            if id!='roots': tap('dungeonFilter:all')
            tap('infoOpen:dungeon/'+id)
        def modal(k):
            d=f.locator(f'[data-safe-confirm="{k}"]')
            assert d.get_by_role('alertdialog').is_visible()
            assert f.evaluate("""()=>{
             const overlay=document.querySelector('[data-safe-confirm]'), a=[...overlay.querySelectorAll('.safe-confirm-actions button')], b=overlay.querySelector('.info-sheet');
             return document.activeElement===a[0]&&document.querySelector('nav').inert&&
             b.getBoundingClientRect().width<=innerWidth&&b.scrollWidth<=b.clientWidth+1&&a.every(k=>k.getBoundingClientRect().height>=44);
            }""")
            return d
        def choose(d, k): d.locator(f'.safe-confirm-actions [data-act="safeConfirm:{k}"]').tap()
        panel('roots')
        assert ('уровень героя' if lang=='ru' else 'hero level') in f.locator('.roots-preview').inner_text()
        assert act('rootsTier:2').is_disabled()
        p.keyboard.press('Escape')
        f.evaluate("""()=>{s.lv=12;s.clears.roots=1;s.bosses=['guard'];s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()}""")
        panel('roots')
        tap('rootsTier:2'); tap('rootsSlot:belt')
        text=f.locator('.roots-reward-prompt').inner_text()
        assert ('6 или 10' if lang=='ru' else '6 or 10') in text and '6/10' not in text
        tap('dungeon:roots')
        tap('leaveDungeon')
        d=modal('leaveDungeon')
        assert len(d.locator('#safe-confirm-copy p').all())==1, "unkeyed Roots should not warn about a spent key"
        p.keyboard.press('Escape')
        assert not d.count() and f.evaluate("s.run.id==='roots'&&s.run.room===0")
        assert f.evaluate("document.activeElement.dataset.act==='leaveDungeon'")
        tap('nextRoom'); tap('retreat')
        d=modal('leaveDungeon')
        assert f.evaluate("()=>{const t=s.fight.elapsed;for(let i=0;i<8;i++)qaTick();return s.fight.elapsed===t}")
        choose(d,'cancel')
        assert f.evaluate("()=>{const t=s.fight.elapsed;for(let i=0;i<2;i++)qaTick();return s.fight.elapsed>t}")
        tap('retreat');choose(modal('leaveDungeon'),'accept')
        assert f.evaluate("!s.run&&!s.fight&&!JSON.parse(localStorage.getItem(KEY)).run")

        panel('crypt')
        tap('dungeon:crypt');tap('nextRoom');tap('retreat')
        d=modal('leaveDungeon')
        f.evaluate("""()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)throw Error('test write failure');return window.qaSet.call(this,k,v)}}""")
        choose(d,'accept')
        assert f.evaluate("s.run.id==='crypt'&&s.fight&&JSON.parse(localStorage.getItem(KEY)).run.id==='crypt'"), 'failed save must restore live standard run'
        f.evaluate("""()=>{Storage.prototype.setItem=window.qaSet;if(!save())throw Error('fixture restore');render()}""")
        tap('retreat'); choose(modal('leaveDungeon'),'accept')
        assert f.evaluate("!s.run&&!s.fight&&!JSON.parse(localStorage.getItem(KEY)).run")

        tap('tab:settings'); tap('era:more:save')
        f.locator('details[data-ui-detail="restart"] summary').tap()
        tap('reset');choose(modal('reset'),'cancel')
        assert f.evaluate("s.name==='Buttons QA'&&localStorage.getItem(KEY)&&localStorage.getItem(journal.backup)")
        tap('reset');d=modal('reset')
        f.evaluate("""()=>{localStorage.setItem(KEY,storageBytes+' ')}""")
        choose(d,'accept')
        assert f.evaluate("""s.name==='Buttons QA'&&localStorage.getItem(KEY)===storageBytes+' '&&localStorage.getItem(journal.backup)""")
        f.evaluate("""()=>localStorage.setItem(KEY,storageBytes)""")
        tap('reset');d=modal('reset')
        f.evaluate("""()=>{window.qaRemove=Storage.prototype.removeItem;Storage.prototype.removeItem=function(k){if(k===KEY)throw Error('test delete failure');return window.qaRemove.call(this,k)}}""")
        choose(d,'accept')
        assert f.evaluate("s.name==='Buttons QA'&&localStorage.getItem(KEY)===storageBytes&&localStorage.getItem(journal.backup)")
        f.evaluate("""()=>{Storage.prototype.removeItem=window.qaRemove;localStorage.setItem('test-unrelated','keep')}""")
        tap('reset');choose(modal('reset'),'accept')
        assert f.locator('#create').is_visible() and f.evaluate("s===null&&localStorage.getItem(KEY)===null&&localStorage.getItem(journal.backup)===null&&localStorage.getItem('test-unrelated')==='keep'")
        assert not errors and not native, (errors,native)
        print(f"PASS {width}px {lang}: sandbox, next-room/combat controls, pause & storage rollback, reset CAS, separate reward levels", flush=True)

try:
 with sync_playwright() as pw:
  for engine in os.getenv('ENGINES','chromium,webkit').split(','):
   exe=os.getenv('CHROME' if engine=='chromium' else 'WEBKIT')
   with getattr(pw, engine).launch(**({'executable_path':exe} if exe else {})) as b:
    for width,lang in [(320,'ru'),(393,'en')]:
      scenario(b,pw,width,lang)
finally:
 server.shutdown()
