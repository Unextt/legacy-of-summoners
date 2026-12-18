"""Actual launcher recovery, including a preview without allow-modals.
CHROME=/path/to/chromium GAME_DIST=dist python3 qa/save-recovery-sandbox.py
Set BASELINE=1 and GAME_DIST to the old checkout for the known failed click comparison.
Synthetic profiles only. Optional ENGINES=chromium,webkit; MATRIX=320:en,393:ru,430:ru; MODE=embed or top.
"""
import functools
import hashlib
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
digest = hashlib.sha256((root / "summoners-v010c-demo.html").read_bytes()).hexdigest()
assert digest == os.getenv("GAME_SHA", digest)
print("Recovery runtime SHA256", digest, flush=True)
embed = """<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{margin:0}iframe{width:100vw;height:100dvh;border:0}</style>
<iframe id="preview" title="Game" sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>"""
key = "legacy-summoners-v014"
verified = key + "-verified"
damaged = "{damaged synthetic primary"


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


def scenario(pw, browser, url, engine, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport": {"width": width, "height": 852},
                                "locale": "ru-RU" if lang == "ru" else "en-US", "service_workers": "block"}) as ctx:
        page, peer = ctx.new_page(), ctx.new_page()
        errors, native = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        baseline = os.getenv("BASELINE") == "1"
        mode = os.getenv("MODE", "embed")
        page.on("dialog", lambda d: (native.append(d.type), d.accept() if baseline and mode == "top" else d.dismiss()))
        peer.goto(url + "peer")
        page.bring_to_front()

        def start():
            page.goto(url + ("embed" if mode == "embed" else "index.html"))
            game = page.frame_locator("#preview") if mode == "embed" else page
            if mode == "embed":
                assert "allow-modals" not in page.locator("#preview").get_attribute("sandbox")
            game.locator("[data-los-language]").select_option(lang)
            game.locator('[data-los-text="launch.enter"]').tap()
            return game

        def state():
            return peer.evaluate("keys=>keys.map(k=>localStorage.getItem(k))", [key, verified])

        def put(k, v):
            peer.evaluate("([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v)", [k, v])

        def button(game, action):
            scope = ".safe-confirm-actions " if action.startswith("safeConfirm:") else ""
            return game.locator(f'{scope}[data-act="{action}"]').first

        game = start()
        name = "Проверенная копия" if lang == "ru" else "Verified hero"
        game.locator('#create input[name="name"]').fill(name)
        game.locator("#create .primary").tap()
        game.locator('nav [data-act="tab:hunt"]').wait_for()
        # Save through the actual creation path, then stage additional legal progress on this disposable hero.
        game.locator("#app").evaluate("""()=>{s.lv=12;s.xp=478;s.kills=17;s.gold=2321;s.cubes=6;
          s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');}""")
        _, known_backup = state()
        expected = json.loads(known_backup)
        assert expected["name"] == name and expected["gold"] == 2321
        put(key, damaged)
        game = start()
        restore = button(game, "recoverVerified")
        restore.wait_for()
        assert state() == [damaged, known_backup]

        if baseline:
            restore.tap()
            if mode == "top":
                game.locator('nav [data-act="tab:hunt"]').wait_for()
                assert native == ["confirm"] and json.loads(state()[0])["name"] == name
            else:
                assert not native and not game.locator('[role="alertdialog"]').count()
                assert state() == [damaged, known_backup] and game.locator('#create').is_visible()
            assert not errors or (mode == "embed" and
                all("window.confirm" in err and "allow-modals" in err for err in errors)), errors
            print(f"BASELINE {engine} {width}px {lang} {mode}: "
                  + ("native confirmation restored" if mode == "top" else "recovery click was a silent no-op"), flush=True)
            return

        def stage(game):
            button(game, "recoverVerified").tap()
            dialog = game.locator('[data-safe-confirm="recover"] [role="alertdialog"]')
            dialog.wait_for()
            if state()[1] == known_backup:
                assert name in dialog.inner_text() and "12" in dialog.inner_text()
            observed = dialog.evaluate("""e=>({act:e.ownerDocument.activeElement?.dataset.act,
                width:innerWidth,screen:document.documentElement.scrollWidth,inset:e.scrollWidth-e.clientWidth,
                buttons:[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)})""")
            assert observed["act"] == "safeConfirm:cancel" and observed["screen"] <= observed["width"] + 1
            assert observed["inset"] <= 1 and all(n >= 43 for n in observed["buttons"]), observed
            return dialog

        draft = "Неоконченный герой" if lang == "ru" else "Draft hero"
        game.locator('#create input[name="name"]').fill(draft)
        dialog = stage(game)
        assert state() == [damaged, known_backup]
        button(game, "safeConfirm:cancel").press("Escape")
        dialog.wait_for(state="hidden")
        assert restore.evaluate("e=>e.ownerDocument.activeElement===e")
        assert game.locator('#create input[name="name"]').input_value() == draft
        assert state() == [damaged, known_backup]

        # A concurrent primary write must not be overwritten, even if the backup still matches.
        alternate = json.dumps({**expected, "name": "Other window", "gold": 9876}, ensure_ascii=False)
        dialog = stage(game)
        put(key, alternate)
        button(game, "safeConfirm:accept").tap()
        dialog.wait_for(state="hidden")
        assert state() == [alternate, known_backup]

        # A changed backup must not substitute a different hero under the old approval.
        put(key, damaged)
        game = start()
        dialog = stage(game)
        put(verified, alternate)
        button(game, "safeConfirm:accept").tap()
        dialog.wait_for(state="hidden")
        assert state() == [damaged, alternate]

        # A missing/damaged backup cannot even be selected.
        put(verified, "{bad backup")
        game = start()
        game.locator('#create').wait_for()
        assert not button(game, "recoverVerified").count()
        assert state() == [damaged, "{bad backup"]

        put(verified, known_backup)
        game = start()
        dialog = stage(game)
        page.wait_for_timeout(2400)
        assert dialog.is_visible() and state() == [damaged, known_backup]
        button(game, "safeConfirm:accept").tap()
        game.locator('nav [data-act="tab:hunt"]').wait_for()
        assert not game.locator('[data-safe-confirm="recover"]').count()
        restored, restored_backup = map(json.loads, state())
        for field in ["name", "lv", "xp", "kills", "gold", "cubes", "owned", "items", "skill"]:
            assert restored[field] == restored_backup[field] == expected[field], field
        assert restored["offlineStamp"] >= expected["offlineStamp"] and not restored["offlineTarget"]
        game = start()
        game.locator('nav [data-act="tab:hunt"]').wait_for()
        assert json.loads(state()[0])["name"] == name
        assert json.loads(state()[0])["gold"] == 2321
        assert not native and not errors, (native, errors)
        print(f"PASS {engine} {width}px {lang} {mode}: backup identity, cancel/focus/draft, "
              "two tab conflicts, invalid backup, waiting, confirm, restart and preserved profile", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw, ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            path = os.getenv("CHROME" if engine == "chromium" else "WEBKIT")
            with getattr(pw, engine).launch(**({"executable_path": path} if path else {})) as browser:
                for size in os.getenv("MATRIX", "393:ru").split(","):
                    width, lang = size.split(":")
                    scenario(pw, browser, url, engine, int(width), lang)
        origin.shutdown()
