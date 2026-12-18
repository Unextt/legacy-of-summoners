"""Exercise ring and belt sharpening via the packaged game launcher on mobile."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

directory=Path.cwd()/"dist"
assert (directory/"index.html").is_file(), "Run npm run build first"
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(directory)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        for engine,width in [('chromium',320),('webkit',393)]:
            if engine not in os.getenv("ENGINES","chromium,webkit").split(","): continue
            opts={"executable_path":os.environ["CHROME"]} if engine=="chromium" and os.getenv("CHROME") else {}
            browser=getattr(pw,engine).launch(**opts)
            try:
                ctx=browser.new_context(**{**pw.devices["iPhone 13"],"viewport":{"width":width,"height":838},
                    "locale":"ru-RU","service_workers":"block"})
                p=ctx.new_page()
                errors=[]
                p.on("pageerror",lambda e: errors.append(str(e)))
                p.goto(url)
                p.locator('[data-los-text="launch.enter"]').tap()
                p.locator('#create input[name="name"]').fill("Кузница QA")
                p.locator('#create input[name="name"]').press("Enter")
                p.locator('nav [data-act="tab:inventory"]').wait_for()
                rows=p.evaluate("""() => {
                  Object.assign(s,{lv:60,gold:10000,armorCubes:10,powder:3,ancient:3});
                  const result=[['ring','silver_ring','atk'],['belt','silver_belt','hp']].map(([slot,model,stat])=>{
                    const id=G.grantGear(s,model);
                    if(!G.equip(s,id)) throw Error('Cannot equip '+slot);
                    return [id,stat,G.itemBonus(s,id,stat)];
                  });
                  if(!save())throw Error('Cannot save fixture');render();return result;
                }""")
                p.locator('nav [data-act="tab:inventory"]').tap()
                for id,stat,initial in rows:
                    p.locator(f'[data-act="invOpen:{id}"]:visible').first.tap()
                    p.locator(f'[data-act="forge:{id}"]:visible').first.tap()
                    forge=p.locator('#forge')
                    assert forge.locator(f'[data-act="enchant:{id}:normal"]').is_enabled()
                    for mode in ['protect','ancient','both']:
                        assert forge.locator(f'[data-act="enchant:{id}:{mode}"]').is_enabled()
                    assert forge.locator('.forge-next-stat').count()>=1
                    forge.locator(f'[data-act="enchant:{id}:normal"]').tap()
                    assert p.evaluate("([id,st,old])=>s.items[id].plus===1 && G.itemBonus(s,id,st)>old",[id,stat,initial])
                    p.locator('.inv-sheet-head [data-act="invClose"]').tap()
                p.reload()
                p.locator('nav [data-act="tab:inventory"]').wait_for()
                assert p.evaluate("rows=>rows.every(([id])=>s.items[id].plus===1)&&s.armorCubes===8",rows)
                assert not errors,errors
                print(f"PASS {engine} {width}px: launcher, inventory, both Forge screens, upgraded stats/materials, reload",flush=True)
            finally: browser.close()
finally: server.shutdown()
