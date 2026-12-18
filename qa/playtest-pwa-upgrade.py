"""Real mobile PWA acceptance. From the candidate checkout run:
  python qa/playtest-pwa-upgrade.py
Use QA_BASE to override the last public main; ENGINES, CHROME and WEBKIT can select
locally installed Playwright engines. The test only opens two loopback origins
during the browser run. Only synthetic saves are used. No deployments or uploads.
"""
import contextlib
import json
import mimetypes
import os
import re
import socket
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright, Error as PlaywrightError

ROOT = Path(__file__).resolve().parents[1]
BASE = os.getenv("QA_BASE", "eac40a1255612775e59731ebf6b43c6ad507f586")
GAME = "summoners-v010c-demo.html"
KEY = "legacy-summoners-v014"
assert re.fullmatch(r"[a-f\d]{40}", BASE)
def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])
def blob(ref, name):
    return git("show", ref + ":" + name)

class Build:
    def __init__(self, base, newer=None):
        self.base = base
        self.newer = newer
        self.sw = blob(base, "sw.js") if base else (ROOT / "sw.js").read_bytes()
        manifest = json.loads(re.search(rb"const ENTRIES = (\[.*?\]);\n", self.sw)[1])
        self.files = {entry["path"]:entry for entry in manifest}
        self.suffix = re.search(rb"const CACHE = PREFIX\+VERSION\+'-([0-9a-f]+)'", self.sw)[1].decode()
        self.changed = {}
        # The candidate is the built working copy; git-only old assets can be read once.
        if newer:
            for name, old in self.files.items():
                if newer.files.get(name,{}).get("sha256") != old["sha256"]:
                    self.changed[name] = blob(base, name)
    def read(self,name):
        if name == "sw.js": return self.sw
        if name not in self.files: return None
        return self.changed[name] if name in self.changed else (ROOT/name).read_bytes()

class Origin(ThreadingHTTPServer):
    daemon_threads = True
    block_on_close = False
    request_queue_size = 128
    def __init__(self, build):
        self.build, self.offline = build, False
        super().__init__(("127.0.0.1",0), Handler)
        self.url = "http://127.0.0.1:%s/" % self.server_address[1]
        threading.Thread(target=self.serve_forever,daemon=True).start()
    def __exit__(self,*args):
        self.shutdown()
        return super().__exit__(*args)

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*_): pass
    def do_HEAD(self): self.serve(head=True)
    def do_GET(self): self.serve(head=False)
    def serve(self,head):
        if self.server.offline:
            self.close_connection = True
            with contextlib.suppress(OSError): self.connection.shutdown(socket.SHUT_RDWR)
            return
        name=unquote(urlsplit(self.path).path).lstrip("/") or "index.html"
        data = self.server.build.read(name)
        if data is None: self.send_error(404); return
        self.send_response(200)
        self.send_header("Content-Type",mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        if not head:
            with contextlib.suppress(BrokenPipeError,ConnectionResetError):
                self.wfile.write(data)

SNAPSHOT = """async()=>{const r=await navigator.serviceWorker.getRegistration(), prefix='legacy-summoners-pwa::';return {
waiting:r?.waiting?.state||'',installing:r?.installing?.state||'',active:r?.active?.state||'',
controller:!!navigator.serviceWorker.controller,
caches:await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)).map(async k=>[k,(await (await caches.open(k)).keys()).length]))}}"""
def until(p, test, why, timeout=180):
    stop = time.monotonic() + timeout
    while time.monotonic() < stop:
        snap = p.evaluate(SNAPSHOT)
        if test(snap): return snap
        p.wait_for_timeout(200)
    raise AssertionError(f"{why}: {snap}")
def cached(s,b):
    return any(k.endswith("-"+b.suffix) and count==len(b.files) for k,count in s["caches"])
def controlled(s,b):
    return s["active"]=="activated" and s["controller"] and cached(s,b)
def game(p):
    p.locator('[data-los-text="launch.enter"]').tap()
    p.wait_for_url("**/"+GAME)
def hero(p, name):
    field=p.locator('#create input[name="name"]')
    field.fill(name)
    p.locator('#create .primary').tap()
    p.locator('nav [data-act="tab:hunt"]').wait_for()
SNAP="""() => {const fields=['version','name','race','path','spec','lv','jlv','xp','gold','jp','crystals','armorCubes','skillCubes','potions','petSeq','pets','activePet','petBelt','petFarm','cards','owned','items','weapon','extraGear','skill','bosses','clears','keys','rootsPlan','starterWolfPending','guardRetryAdvice'];const view=v=>Object.fromEntries(fields.filter(k=>Object.hasOwn(v,k)).map(k=>[k,v[k]]));return {disk:view(JSON.parse(localStorage.getItem('legacy-summoners-v014'))),runtime:view(s)}}"""
def matches(p,expected):
    p.wait_for_function("typeof s!=='undefined' && !!s?.name")
    now=p.evaluate(SNAP)
    assert now==expected,[(x,k) for x in now for k in set(now[x])|set(expected[x]) if now[x].get(k)!=expected[x].get(k)]
def proof(p,b):
    # Check actual activated controller's response, not a possibly stale build number.
    observed=p.evaluate("""async(name)=>{const a=await (await fetch(name,{cache:'no-store'})).arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('')}""",GAME)
    assert observed == b.files[GAME]["sha256"], (observed,b.files[GAME]["sha256"])
def run(pw, engine, old, new):
    options={}
    if opt:=os.getenv("CHROME" if engine=="chromium" else "WEBKIT"): options["executable_path"]=opt
    with Origin(old) as primary, Origin(new) as isolated, getattr(pw,engine).launch(**options) as browser:
        with browser.new_context(**{**pw.devices["iPhone 13"],"viewport":{"width":393,"height":852},
                              "locale":"ru-RU","service_workers":"allow"}) as ctx:
            errors=[]
            ctx.on("page", lambda page: page.on("pageerror", lambda e: errors.append(str(e))))
            p=ctx.new_page()
            p.goto(primary.url+"index.html");until(p,lambda s:controlled(s,old),"old offline install")
            proof(p,old);game(p);hero(p,"QA дозор")
            p.evaluate("""() => {s.lv=14;s.jlv=6;s.gold=4137;s.jp=97;s.armorCubes=11;s.crystals=8;s.potions=5;
                const id=G.grantPet(s,'wolf');if(!G.assignPet(s,id,'active'))throw Error('pet fixture');s.pets[id].jp=18;
                delete s.starterWolfPending; // Established profile has already acquired its wolf.
                if(G.Roots){ // A player returning from the previous private dungeon pilot.
                    s.clears.roots=1;
                    if(!G.Roots.select(s,'tier',2)||!G.Roots.select(s,'slot','belt'))throw Error('dungeon plan fixture');
                }
                const robe=G.grantGear(s,'robe');if(!G.equip(s,robe))throw Error('gear fixture');s.items[robe].plus=3;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('save fixture');}""")
            orig=p.evaluate(SNAP);assert orig["runtime"]==orig["disk"] and "starterWolfPending" not in orig["disk"]
            # Close/reload under old build before staging any candidate.
            p.reload();matches(p,orig);until(p,lambda s:controlled(s,old),"old controlled game")
            print(engine,"old save loaded:",old.suffix,flush=True)
            test=ctx.new_page()
            test.goto(isolated.url+"index.html");until(test,lambda s:controlled(s,new),"isolated candidate install")
            assert test.evaluate("localStorage.getItem('legacy-summoners-v014')===null")
            proof(test,new);game(test);hero(test,"QA тестер")
            assert test.evaluate("s.starterWolfPending===true&&s.cards.wolf===0&&!s.activePet")
            matches(p,orig)
            print(engine,"separate origin: no inherited save and fresh tester isolated",flush=True)
            primary.build=new
            # Reopening the player-facing launcher triggers its normal HEAD probe and update.
            watcher=ctx.new_page()
            watcher.goto(primary.url+"index.html?check=update")
            until(p,lambda s:s["waiting"]=="installed" and controlled(s,old) and cached(s,new),"both caches and waiting worker")
            proof(p,old);matches(p,orig)
            watcher.close();p.close()
            # New activation only after the controlled old game is actually closed.
            p=ctx.new_page();p.goto(primary.url+"index.html")
            until(p,lambda s:controlled(s,new) and not s["waiting"] and not s["installing"],"new active worker")
            p.wait_for_function("count=>document.querySelector('#pwa-status')?.textContent?.includes(count)",arg=f"{len(new.files)}/{len(new.files)}",timeout=30000)
            proof(p,new);game(p);matches(p,orig)
            p.reload();matches(p,orig)
            until(p,lambda s:controlled(s,new) and not cached(s,old),"old cache pruned after actual candidate game boot")
            works=p.evaluate("typeof heavyAttackHint==='function' && !s.starterWolfPending")
            assert works
            print(engine,"old→candidate, old cache retired after real boot:",new.suffix,flush=True)
            p.close()
            # Block the origin instead of mocking navigator.onLine or Playwright fetches.
            primary.offline=True
            try: ctx.request.get(primary.url+"__offline_probe__",timeout=3000,max_retries=0)
            except PlaywrightError: pass
            else: raise AssertionError("offline probe unexpectedly reached origin")
            p=ctx.new_page();p.goto(primary.url+"index.html")
            until(p,lambda s:controlled(s,new),"cold offline worker")
            game(p);matches(p,orig);proof(p,new)
            assert test.evaluate("s.name==='QA тестер' && s.starterWolfPending===true")
            assert not errors,errors
            print(engine,"PASS cold offline with unchanged profile; production and tester origins isolated.",flush=True)

if __name__=="__main__":
    new=Build(None);old=Build(BASE,new);assert old.suffix!=new.suffix
    print("base",BASE,"candidate workspace",git("rev-parse","HEAD").decode().strip(),"candidate runtime",new.files[GAME]["sha256"],flush=True)
    with sync_playwright() as pw:
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            run(pw,engine,old,new)
