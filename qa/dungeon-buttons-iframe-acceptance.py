"""Reproduce iframe-blocked confirm() and verify button fixes against exact static runtime.
BASELINE=<folder> CANDIDATE=<built folder> python qa/dungeon-buttons-browser.py
CHROME, WEBKIT, MATRIX, ENGINES optional. Two isolated localhost origins, disposable saves only.
"""
import functools
import hashlib
import os
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = "summoners-v010c-demo.html"
KEY = "legacy-summoners-v014"
BASELINE = os.getenv("BASELINE")
CANDIDATE = os.getenv("CANDIDATE")
assert BASELINE or CANDIDATE
MATRIX = [str(x).split(":") for x in os.getenv("MATRIX", "320:ru,393:en,430:ru").split(",")]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def do_GET(self):
        if self.path == "/embed":
            body = """<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
                <style>body{margin:0}iframe{display:block;width:100vw;height:100dvh;border:0}</style>
                <iframe id="preview" title="Isolated PWA" sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>""".encode()
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

class Origin(ThreadingHTTPServer):
    daemon_threads = True
    block_on_close = False
    def __init__(self, path):
        path = Path(path).resolve()
        assert (path/"index.html").exists()
        self.sha = hashlib.sha256((path/GAME).read_bytes()).hexdigest()
        super().__init__(("127.0.0.1",0), functools.partial(Handler,directory=str(path)))
        self.url = f"http://127.0.0.1:{self.server_port}/embed"
        threading.Thread(target=self.serve_forever,daemon=True).start()
    def __exit__(self,*args):
        self.shutdown()
        return super().__exit__(*args)

def scenario(pw,browser,origin,engine,width,lang,baseline):
    # A true sandbox without allow-modals reproduces the launcher environment restriction.
    with browser.new_context(**{**pw.devices["iPhone 13"],"viewport":{"width":width,"height":852},
            "locale":"ru-RU" if lang=="ru" else "en-US","service_workers":"block"}) as ctx:
        page=ctx.new_page()
        errors=[]; dialogs=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.on("dialog",lambda dialog:(dialogs.append(dialog.message),dialog.dismiss()))
        page.add_init_script("""(() => {
            window.setInterval=()=>0;
            window.qaConfirmCalls=[];
            const original=window.confirm.bind(window);
            window.confirm=(...args)=>{const r=original(...args);
                window.qaConfirmCalls.push([String(args[0]),r]);return r};
        })()""")
        page.goto(origin.url)
        frame=page.locator("#preview").content_frame
        frame.locator("[data-los-language]").select_option(lang)
        frame.locator('[data-los-text="launch.enter"]').tap()
        field=frame.locator('#create input[name="name"]')
        field.fill("QA Disposable")
        frame.locator("#create .primary").tap()
        frame.locator('nav [data-act="tab:hunt"]').wait_for()
        runtime=page.frame(url=re.compile(r"/summoners-v010c-demo\.html"))
        assert runtime
        def js(code,arg=None):
            return runtime.evaluate(code,arg)
        def control(act):
            scope=".safe-confirm-actions " if act.startswith("safeConfirm:") else ""
            return frame.locator(f'{scope}button[data-act="{act}"]').first
        def tap(act):
            control(act).tap(timeout=5000)
        def hub(id,all=False):
            tap("tab:hunt")
            tap("world:dungeon")
            if all: tap("dungeonFilter:all")
            tap("infoOpen:dungeon/"+id)
            frame.locator(".info-sheet").wait_for()
        def start(id):
            hub(id,id!="roots")
            tap("dungeon:"+id)
            assert js("id=>s.run?.id===id&&!s.fight",id)
        def inspect_menu():
            tap("tab:settings")
            tap("era:more:save")
            frame.locator('#savePanel details[data-ui-detail="restart"] summary').tap()
            assert control("reset").is_visible() and control("reset").is_enabled()
        def stamp():
            return js("""()=>{const p=JSON.parse(localStorage.getItem(KEY));return [s.name,s.gold,s.jp,s.lv,
                s.run?.id||null,s.run?.room??null,s.fight?.id||null,
                p?.name,p?.gold,p?.jp,p?.lv,p?.run?.id||null]}""")
        def prompt(kind):
            box=frame.locator(f'[data-safe-confirm="{kind}"]')
            assert box.is_visible(), kind
            assert box.get_by_role("alertdialog").is_visible()
            assert js("document.activeElement?.dataset.act==='safeConfirm:cancel'"),"Cancel is default"
            expected={"leaveDungeon":(["Покинуть","подземел"],["Leave","dungeon"]),
                      "reset":(["герой","удал"],["hero","delet"])}
            words=box.inner_text().casefold()
            assert all(x.casefold() in words for x in expected[kind][lang=="en"]), words
            dims=box.evaluate("""el=>({w:innerWidth,min:el.clientWidth,scroll:el.scrollWidth,page:document.documentElement.scrollWidth,
                buttons:[...el.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().height))})""")
            assert dims["page"]<=dims["w"]+1 and dims["scroll"]<=dims["min"]+1 and min(dims["buttons"])>=43,dims
            return box
        def leave_case(dungeon, fight, do_cancel=True):
            start(dungeon)
            if fight: tap("nextRoom")
            before=stamp()
            trigger="retreat" if fight else "leaveDungeon"
            tap(trigger)
            box=prompt("leaveDungeon")
            assert stamp()==before
            if do_cancel:
                tap("safeConfirm:cancel")
                assert not box.count() and stamp()==before
                tap(trigger)
                assert prompt("leaveDungeon").is_visible()
            tap("safeConfirm:accept")
            assert not box.count() and js("!s.run&&!s.fight")
            assert js("s.name==='QA Disposable'&&s.gold===837&&s.jp===118")
            if dungeon=="roots":
                assert js("!JSON.parse(localStorage.getItem(KEY)).run"),"accepted pilot exit persists"
                assert not js("s.clears.roots || s.rootsPrize"),"exit grants no loot"
        js("""()=>{s.lv=12;s.bosses=['guard'];s.gold=837;s.jp=118;
            s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()}""")

        if baseline:
            start("roots")
            before=stamp();tap("leaveDungeon")
            assert stamp()==before and js("window.qaConfirmCalls.length===1 && window.qaConfirmCalls[0][1]===false")
            tap("nextRoom");before=stamp();tap("retreat")
            assert stamp()==before and js("window.qaConfirmCalls.length===2 && window.qaConfirmCalls[1][1]===false")
            # User's profile is disposable; only the fixture advances out of the stuck path.
            js("()=>{G.retreat(s);save();render()}")
            inspect_menu()
            before=stamp();tap("reset")
            assert stamp()==before and js("window.qaConfirmCalls.length===3 && window.qaConfirmCalls[2][1]===false")
            assert not frame.locator("[data-safe-confirm]").count()
            assert not dialogs and all("confirm" in x and "allow-modals" in x for x in errors),(errors,dialogs)
            print(f"REPRO {engine} {width}px {lang}: blocked native confirm returns false for room leave, fight retreat, restart",flush=True)
            return

        leave_case("roots",False)
        leave_case("roots",True)
        leave_case("crypt",False)
        leave_case("crypt",True)
        js("()=>{s.clears.roots=1;save();render()}")
        hub("roots")
        tap("rootsTier:2")
        tap("rootsSlot:ring")
        levels=js("G.Roots.levels(2,'ring')")
        assert levels==[6,10],levels
        copy=frame.locator(".roots-reward-prompt").inner_text().lower()
        assert re.search(r"6\s*(или|or)\s*10",copy),copy
        page.keyboard.press("Escape")
        inspect_menu()
        js("()=>localStorage.setItem(KEY+'-verified',localStorage.getItem(KEY))")
        before=stamp();tap("reset")
        box=prompt("reset")
        assert stamp()==before
        tap("safeConfirm:cancel")
        assert not box.count() and stamp()==before and js("localStorage.getItem(KEY+'-verified')!==null")
        tap("reset");assert prompt("reset").is_visible()
        if width==393:
            original=js("localStorage.getItem(KEY)")
            js("()=>{const p=JSON.parse(localStorage.getItem(KEY));p.gold=901;localStorage.setItem(KEY,JSON.stringify(p))}")
            tap("safeConfirm:accept")
            assert js("""()=>s.name==='QA Disposable' && s.gold===837
                && JSON.parse(localStorage.getItem(KEY)).gold===901
                && localStorage.getItem(KEY+'-verified')!==null && message.length>0"""),"newer save must survive"
            js("raw=>localStorage.setItem(KEY,raw)",original)
            tap("reset");assert prompt("reset").is_visible()
        tap("safeConfirm:accept")
        frame.locator('#create input[name="name"]').wait_for()
        assert not box.count() and js("s===null && localStorage.getItem(KEY)===null && localStorage.getItem(KEY+'-verified')===null")
        assert js("window.qaConfirmCalls.length===0"),js("window.qaConfirmCalls")
        page.reload()
        fresh=page.locator("#preview").content_frame
        fresh.locator('[data-los-text="launch.enter"]').tap()
        fresh.locator('#create input[name="name"]').wait_for()
        assert not errors and not dialogs,(errors,dialogs)
        print(f"PASS {engine} {width}px {lang}: in-game cancel/confirm in rooms and battles (Roots & Crypt), explicit 6 or 10, reset persists after reload, zero native dialogs/overflow",flush=True)

with sync_playwright() as pw:
    with __import__("contextlib").ExitStack() as stack:
        old=stack.enter_context(Origin(BASELINE)) if BASELINE else None
        new=stack.enter_context(Origin(CANDIDATE)) if CANDIDATE else None
        for label,target in [("Baseline",old),("Candidate",new)]:
            if target: print(f"{label} runtime SHA256",target.sha,flush=True)
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                if old:
                    width,lang=MATRIX[0]
                    scenario(pw,browser,old,engine,int(width),lang,True)
                if new:
                    for width,lang in MATRIX:
                        scenario(pw,browser,new,engine,int(width),lang,False)
