"""Verify the unique-item effect badge through the actual inventory UI.
GAME_ROOT=dist CHROME=... python qa/unique-effect-icon.py
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=os.getenv('GAME_ROOT','dist'))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        for engine in os.getenv('ENGINES','chromium,webkit').split(','):
            executable=os.getenv('CHROME' if engine=='chromium' else 'WEBKIT')
            with getattr(pw,engine).launch(**({'executable_path':executable} if executable else {})) as browser:
                for width,lang in [(320,'ru'),(393,'en')]:
                    with browser.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':width,'height':852},'service_workers':'block'}) as ctx:
                        page=ctx.new_page()
                        errors=[]
                        page.on('pageerror', lambda error: errors.append(str(error)))
                        page.goto(f'http://127.0.0.1:{server.server_port}/')
                        page.locator('[data-los-language]').select_option(lang)
                        page.locator('[data-los-text="launch.enter"]').click()
                        page.locator('#create input[name=name]').fill('QA Unique')
                        page.locator('#create .primary').click()
                        item=page.evaluate("""()=>{s.lv=150;const id=G.grantGear(s,'fate_hero_weapon_02',()=>.75,true,{lv:25,boss:true});if(!id||!save())throw Error('fixture');render();return id}""")
                        page.locator('[data-act="tab:inventory"]').click()
                        page.locator(f'[data-act="invOpen:{item}"]').first.click()
                        heading=page.locator('.fate-item-panel h3').first
                        assert heading.inner_text().strip()==('Уникальный эффект' if lang=='ru' else 'Unique effect')
                        assert heading.locator('img[src^="data:image/svg+xml"]').count()==1
                        assert not heading.locator('img[src*="/crystal."]').count()
                        assert heading.locator('img').evaluate('(img)=>img.complete && img.naturalWidth>0')
                        assert not errors,errors
                        print(f'PASS {engine} {width} {lang}: FATE heading with star, not currency',flush=True)
    server.shutdown()
