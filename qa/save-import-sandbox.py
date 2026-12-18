"""Exercise the actual launcher/file chooser with a sandbox that lacks allow-modals.
CHROME=/path/to/chromium [WEBKIT=/path/to/wrapper] GAME_DIST=dist python qa/save-import-sandbox.py
Optional ENGINES=chromium,webkit; MATRIX=320:en,393:ru,430:ru; MODE=embed or top. Synthetic profiles only.
"""
import functools
import hashlib
import json
import os
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
digest = hashlib.sha256((root / "summoners-v010c-demo.html").read_bytes()).hexdigest()
assert digest == os.getenv("GAME_SHA", digest)
print("File import runtime SHA256", digest, flush=True)
embed = """<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{margin:0}iframe{width:100vw;height:100dvh;border:0}</style>
<iframe id="preview" title="Game" sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>"""
key = "legacy-summoners-v014"
before_import = key + "-before-import"
verified = key + "-verified"


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path not in ["/embed", "/peer"]:
            return super().do_GET()
        body = embed.encode() if self.path == "/embed" else b"<!doctype html><title>Other window</title>"
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def check(pw, browser, url, work, engine, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport": {"width": width, "height": 852},
                                "locale": "ru-RU" if lang == "ru" else "en-US", "service_workers": "block"}) as ctx:
        page = ctx.new_page()
        errors, native = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("dialog", lambda d: (native.append(d.type), d.dismiss()))
        mode=os.getenv("MODE", "embed")
        page.goto(url+("embed" if mode=="embed" else "index.html"))
        game = page.frame_locator("#preview") if mode=="embed" else page
        if mode=="embed":
            assert "allow-modals" not in page.locator("#preview").get_attribute("sandbox")
        game.locator("[data-los-language]").select_option(lang)
        game.locator('[data-los-text="launch.enter"]').tap()
        game.locator('[data-act="importInitial"]').wait_for()
        assert page.evaluate("k=>localStorage.getItem(k)",key) is None
        cancel_text = "Импорт отменён." if lang=="ru" else "Import cancelled."
        ready_text = "Загрузить сохранение?" if lang=="ru" else "Load this save?"
        imported_text = "Сохранение загружено." if lang=="ru" else "Save loaded."

        def actual_fixture(name,lv,gold):
            return game.locator("#app").evaluate("""(_e,[name,lv,gold])=>{
              const p=G.fresh(name,'dawn');p.lv=lv;p.gold=gold;p.hp=G.maxHp(p);p.mp=G.maxMp(p);
              return JSON.stringify({format:MIG.FORMAT,payload:p});
            }""",[name,lv,gold])

        def file(p,n):
            work.joinpath(n+".json").write_text(p,encoding="utf-8")

        incoming=actual_fixture("Входной тест",12,1337)
        other=actual_fixture("Вторая загрузка",40,2763)
        concurrent=actual_fixture("Профиль другого окна",80,9999)
        file(incoming,"initial")
        file(other,"replace")
        file("{bad","invalid")
        peer = ctx.new_page()
        peer.goto(url+"peer")
        page.bring_to_front()

        def act(name):
            scope = ".safe-confirm-actions " if name.startswith("safeConfirm:") else ""
            return game.locator(f'{scope}[data-act="{name}"]').first

        def tap(name):
            act(name).tap(timeout=7000)

        def choose(action,path):
            with page.expect_file_chooser(timeout=7000) as event:
                tap(action)
            event.value.set_files(work.joinpath(path+".json"))

        def modal(profile):
            card=game.locator('[data-safe-confirm="import"] [role="alertdialog"]')
            card.wait_for(timeout=7000)
            assert profile in card.inner_text() and ready_text in card.inner_text()
            focused=card.evaluate("e=>e.ownerDocument.activeElement?.dataset.act")
            assert focused=="safeConfirm:cancel",focused
            x=card.evaluate("""e=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                 client:e.clientWidth,scroll:e.scrollWidth,buttons:[...e.querySelectorAll('button')]
                   .map(x=>[x.getBoundingClientRect().width,x.getBoundingClientRect().height])})""")
            assert x["screen"]<=x["w"]+1 and x["scroll"]<=x["client"]+1,x
            assert all(min(w,h)>=43 for w,h in x["buttons"]),x
            return card

        def keys():
            return page.evaluate("ks=>ks.map(k=>localStorage.getItem(k))",[key,before_import,verified])

        def saves():
            tap("tab:settings")
            tap("era:more:save")
            act("import").wait_for()

        game.locator('#create input[name="name"]').fill("Another hero draft")
        choose("importInitial","invalid")
        expected=game.locator("#app").evaluate("()=>LosI18n.t('migration.invalid')")
        game.get_by_text(expected,exact=True).wait_for(timeout=7000)
        assert keys()==[None,None,None]

        choose("importInitial","initial")
        card=modal("Входной тест")
        assert "12" in card.inner_text()
        assert game.locator(".race-entry").evaluate("e=>e.inert")
        page.keyboard.press("Shift+Tab")
        assert card.evaluate("e=>e.ownerDocument.activeElement.dataset.act")=="safeConfirm:accept"
        page.keyboard.press("Tab")
        assert card.evaluate("e=>e.ownerDocument.activeElement.dataset.act")=="safeConfirm:cancel"
        page.keyboard.press("Escape")
        game.get_by_text(cancel_text,exact=True).wait_for(timeout=7000)
        assert game.locator('#create input[name="name"]').input_value()=="Another hero draft"
        assert keys()==[None,None,None]

        choose("importInitial","initial")
        modal("Входной тест")
        assert keys()==[None,None,None]
        tap("safeConfirm:accept")
        game.get_by_text(imported_text,exact=True).wait_for(timeout=7000)
        assert json.loads(keys()[0])["gold"]==1337
        assert json.loads(keys()[0])["name"]=="Входной тест"

        saves()
        choose("import","replace")
        modal("Вторая загрузка")
        assert act("safeConfirm:accept").inner_text()==("Заменить профиль" if lang=="ru" else "Replace profile")
        at_draft=keys()
        assert json.loads(at_draft[0])["name"]=="Входной тест"
        assert game.locator("#app").evaluate("()=>!document.hidden")
        page.wait_for_timeout(2400) # More than two former heartbeat writes.
        assert keys()==at_draft
        tap("safeConfirm:cancel")
        game.get_by_text(cancel_text,exact=True).wait_for(timeout=7000)
        assert keys()==at_draft
        assert game.locator("#savePanel").is_visible()
        assert act("import").evaluate("e=>e.ownerDocument.activeElement===e")

        choose("import","replace")
        modal("Вторая загрузка")
        at_draft=keys()
        page.wait_for_timeout(2400)
        assert keys()==at_draft
        tap("safeConfirm:accept")
        game.get_by_text(imported_text,exact=True).wait_for(timeout=7000)
        done, backup, checked=keys()
        assert json.loads(done)["gold"]==2763 and json.loads(done)["name"]=="Вторая загрузка"
        assert backup==at_draft[0] and checked==done

        saves()
        choose("import","initial")
        modal("Входной тест")
        at_conflict=keys()
        peer.evaluate("([key,bytes])=>localStorage.setItem(key,JSON.stringify(JSON.parse(bytes).payload))",[key,concurrent])
        expected=game.locator("#app").evaluate("()=>LosI18n.t('migration.currentChanged')")
        tap("safeConfirm:accept")
        game.get_by_text(expected,exact=True).wait_for(timeout=7000)
        got, backup_after, checked_after=keys()
        assert json.loads(got)["gold"]==9999 and json.loads(got)["name"]=="Профиль другого окна"
        assert backup_after==at_conflict[1] and checked_after==at_conflict[2]
        page.reload()
        if mode=="embed":
            game.locator('[data-los-text="launch.enter"]').tap()
        game.locator('nav [data-act="tab:hunt"]').wait_for(timeout=7000)
        assert game.locator("#app").evaluate("()=>s.name")=="Профиль другого окна"
        assert not errors,errors
        assert not native,native
        print(f"PASS {engine} {width}px {lang} {mode}: actual chooser, invalid/cancel, clean import, waited replacement and backup, second-window conflict, reload, no native dialog",flush=True)


if __name__=="__main__":
    with sync_playwright() as pw, tempfile.TemporaryDirectory(prefix="los-import-fixtures-") as directory, ThreadingHTTPServer(
            ("127.0.0.1",0), functools.partial(Handler,directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for size in os.getenv("MATRIX","320:en,393:ru,430:ru").split(","):
                    width,lang=size.split(":")
                    check(pw,browser,url,Path(directory),engine,int(width),lang)
        origin.shutdown()
