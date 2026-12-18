"""Mobile start → real enemy damage → first-loss advice, persistence and non-triggers."""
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
            path = os.getenv("CHROME" if engine == "chromium" else "WEBKIT")
            with getattr(pw, engine).launch(**({"executable_path":path} if path else {})) as browser:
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
                        name.fill("Guard QA")
                        name.press("Enter")
                        p.locator('nav [data-act="tab:hunt"]').wait_for()
                        def tap(action):
                            p.locator(f'[data-act="{action}"]').first.tap()
                        def start(enemy):
                            tap("enemyPick:"+enemy)
                            tap("fight:"+enemy)
                        def lethal_hit():
                            p.evaluate("""()=>{s.hp=1;s.fight.heroNext=100;s.fight.enemyNext=.25;
                            G.tick(s,()=>.5,.25);render()}""")
                            assert p.evaluate("!s.fight && s.hp===1 && s.log[0].startsWith('Поражение.')")
                        def reload():
                            assert p.evaluate("save()")
                            p.reload()
                            p.wait_for_function("typeof s!=='undefined' && s?.name==='Guard QA'")
                        advice = p.locator(".guard-retry-advice")
                        assert not advice.count()
                        start("rat")
                        lethal_hit()
                        assert not advice.count() and p.evaluate("s.guardRetryAdvice===undefined")
                        start("guard")
                        tap("retreat")
                        assert not advice.count() and p.evaluate("s.guardRetryAdvice===undefined")
                        start("guard")
                        lethal_hit()
                        assert advice.is_visible() and p.evaluate("s.guardRetryAdvice==='visible'")
                        words = advice.locator("p").inner_text()
                        assert all(x in words for x in (["навыки", "оружие", "броню"] if lang == "ru" else ["skills", "weapon", "armor"]))
                        dim = advice.evaluate("""el=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                            clipped:el.scrollWidth>el.clientWidth+1,
                            heights:[...el.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)})""")
                        assert dim["screen"] <= dim["w"]+1 and not dim["clipped"] and min(dim["heights"])>=43,dim
                        advice.locator('[data-act="tab:skills"]').tap()
                        assert p.evaluate("tab==='skills'")
                        tap("tab:hunt")
                        advice.locator('[data-act="tab:inventory"]').tap()
                        assert p.evaluate("tab==='inventory'")
                        tap("tab:hunt")
                        reload()
                        assert advice.is_visible()
                        tap("guardRetryDismiss")
                        assert not advice.count() and p.evaluate("s.guardRetryAdvice==='seen'")
                        reload()
                        assert not advice.count()
                        start("guard")
                        lethal_hit()
                        assert not advice.count() and p.evaluate("s.guardRetryAdvice==='seen'")
                        p.evaluate("()=>{delete s.guardRetryAdvice;s.bosses=['guard'];render()}")
                        start("guard")
                        lethal_hit()
                        assert not advice.count() and p.evaluate("s.guardRetryAdvice===undefined")
                        assert not errors,errors
                        print(f"PASS {engine} {width}px {lang}: first real loss only; links, dismissal, reload, repeat, and cleared boss",flush=True)
finally:
    server.shutdown()
