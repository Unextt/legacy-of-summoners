"""Packaged mobile entry, victory reward and repeat/reload/legacy behavior."""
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

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as pw:
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            options = {"executable_path": os.environ["CHROME"]} if engine == "chromium" and os.getenv("CHROME") else {}
            with getattr(pw, engine).launch(**options) as browser:
                for width, lang in [(320, "ru"), (393, "ru"), (430, "en")]:
                    with browser.new_context(**{**pw.devices["iPhone 13"],
                        "viewport":{"width":width,"height":852}, "service_workers":"block"}) as ctx:
                        p = ctx.new_page()
                        errors = []
                        p.on("pageerror", lambda e: errors.append(str(e)))
                        p.add_init_script("window.setInterval=()=>0; Math.random=()=>.5;")
                        p.goto(url)
                        p.locator("[data-los-language]").select_option(lang)
                        p.locator('[data-los-text="launch.enter"]').tap()
                        name = p.locator('#create input[name="name"]')
                        name.fill("Wolf QA")
                        name.press("Enter")
                        p.locator('nav [data-act="tab:hunt"]').wait_for()
                        assert p.evaluate("s.cards.wolf===0 && s.starterWolfPending===true && !s.activePet")
                        # Save must carry the offer even before any win.
                        assert p.evaluate("G.load(localStorage.getItem(KEY)).starterWolfPending===true")
                        p.locator('[data-act="enemyPick:wolf"]').first.tap()
                        hint = p.locator(".world-target .starter-wolf-hint")
                        assert ("Карта не нужна" if lang == "ru" else "No card needed") in hint.inner_text()
                        assert not p.locator('.world-target [data-act^="tame:wolf"]').count()
                        p.locator('[data-act="fight:wolf"]').tap()
                        def fight():
                            # Actual actions, real damage, normal loot; controlled clock and RNG.
                            for _ in range(120):
                                if not p.evaluate("!!s.fight"): break
                                skill = p.locator('[data-act="cast:bolt"]')
                                if skill.count() and skill.is_enabled(): skill.tap()
                                if p.evaluate("s.hp < 32 && s.potions > 0 && !s.fight?.potionCd"):
                                    p.locator('[data-act="potion"]').first.tap()
                                p.evaluate("()=>{G.tick(s,()=>.5,.75);render()}")
                            assert not p.evaluate("!!s.fight"), "fight ended"
                        fight()
                        assert p.evaluate("s.kills===1 && s.activePet==='wolf' && Object.keys(s.pets).length===1 && !s.starterWolfPending && s.pets.wolf.lv===1")
                        reward = p.locator("#loot-panel .starter-wolf-hint")
                        assert ("кровотечение" if lang == "ru" else "bleed") in reward.inner_text()
                        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                        assert p.evaluate("save()")
                        p.reload()
                        p.wait_for_function("typeof s!=='undefined' && s?.name==='Wolf QA'")
                        assert p.evaluate("s.activePet==='wolf' && !s.starterWolfPending")
                        p.evaluate("()=>{G.tick(s,()=>.5,60); render()}")
                        p.locator('[data-act="enemyPick:wolf"]').first.tap()
                        p.locator('[data-act="fight:wolf"]').tap()
                        fight()
                        assert p.evaluate("s.kills===2 && Object.keys(s.pets).length===1")
                        assert not p.locator("#loot-panel .starter-wolf-hint").count()
                        legacy = p.evaluate('G.load(JSON.stringify(G.fresh("Old QA")))')
                        assert legacy["cards"]["wolf"] == 1 and not legacy.get("starterWolfPending")
                        assert not errors, errors
                        print(f"PASS {engine} {width}px {lang}: new hero, wolf victory, companion reward, reload, repeat, old save", flush=True)
finally:
    server.shutdown()
