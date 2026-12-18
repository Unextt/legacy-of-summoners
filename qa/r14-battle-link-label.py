"""Reproduce the ready card-link marker and verify the replacement in the packaged game."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST","dist")).resolve()
assert (root/"index.html").exists(), "Run npm run build"
baseline = os.getenv("BASELINE_CRYSTAL") == "1"
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        for engine,width,lang in [('chromium',320,'ru'),('webkit',393,'en')]:
            if engine not in os.getenv("ENGINES","chromium,webkit").split(","): continue
            opts={"executable_path":os.environ["CHROME"]} if engine=="chromium" and os.getenv("CHROME") else {}
            browser=getattr(pw,engine).launch(**opts)
            try:
                ctx=browser.new_context(**{**pw.devices["iPhone 13"],"viewport":{"width":width,"height":838},
                    "locale":"ru-RU" if lang=='ru' else "en-US","service_workers":"block"})
                p=ctx.new_page()
                errors=[]
                p.on("pageerror",lambda e: errors.append(str(e)))
                p.add_init_script('window.setInterval=()=>0; Math.random=()=>.5;')
                p.goto(url)
                p.locator('[data-los-language]').select_option(lang)
                p.locator('[data-los-text="launch.enter"]').tap()
                p.locator('#create input[name="name"]').fill('Link QA')
                p.locator('#create input[name="name"]').press('Enter')
                p.locator('nav [data-act="tab:hunt"]').wait_for()
                p.evaluate("""() => {
                  s.lv=12;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.skill.bolt=1;s.skill.curse=1;
                  G.giveSkillCard(s,'bolt',1);if(!G.equipCard(s,'bolt',1))throw Error('card equip failed');
                  s.combatAuto.skills=['bolt'];render();
                }""")
                p.locator('[data-act="fight:rat"]').first.tap()
                p.evaluate("""() => {
                  s.fight.hp=s.fight.maxHp=1000;
                  s.fight.enemyNext=100;s.fight.heroNext=100;render();
                }""")
                bolt=p.locator('[data-act="cast:bolt"]')
                cost=bolt.locator('.battle-mp').inner_text()
                assert cost==str(p.evaluate("G.skillMp(s,'bolt')"))+' MP'
                assert bolt.locator('.battle-auto-dot').count()==1
                assert not bolt.locator('.battle-card-link,.battle-cd').count()
                p.locator('[data-act="cast:curse"]').tap()
                p.evaluate("()=>{G.tick(s,()=>.5,.75);render()}")
                assert p.evaluate("G.CardLink.ready(s,'bolt')")
                if baseline:
                    crystal=bolt.locator('.battle-cd img')
                    assert crystal.count()==1 and 'crystal' in crystal.get_attribute('src')
                    assert crystal.evaluate("(i) => i.decode().then(() => i.naturalWidth > 0)")
                    print(f"BASELINE {engine} {width}px: currency-crystal image after a real control cast with an equipped bolt card",flush=True)
                    continue
                label=bolt.locator('.battle-card-link')
                assert label.inner_text()==('Связка' if lang=='ru' else 'Link')
                assert ('Связка карты готова' if lang=='ru' else 'Card link ready') in bolt.get_attribute('aria-label')
                assert not bolt.locator('.battle-cd').count()
                assert bolt.locator('.battle-mp').inner_text()==cost
                def overlaps(a,b):
                    return min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>.3 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>.3
                for other in ['.battle-auto-dot','.battle-mp']:
                    a,b=label.bounding_box(),bolt.locator(other).bounding_box()
                    assert not overlaps(a,b),(other,a,b)
                p.evaluate("()=>{s.mp=0;render()}")
                assert bolt.is_disabled() and not label.count()
                p.evaluate("()=>{s.mp=G.maxMp(s);s.fight.cd.bolt=2.5;render()}")
                assert bolt.is_disabled() and not label.count() and bolt.locator('.battle-cd').inner_text()=='2.5'
                p.evaluate("()=>{s.fight.cd.bolt=0;render()}")
                assert bolt.is_enabled() and label.count()==1
                prior=p.evaluate("s.mp")
                bolt.tap()
                assert p.evaluate("s.mp")==prior-int(cost.split()[0])
                p.evaluate("()=>{G.tick(s,()=>.5,.75);render()}")
                assert p.evaluate("s.fight.cardLink.ready > s.fight.elapsed") and not label.count()
                assert bolt.locator('.battle-cd').count()==1 and not errors,errors
                print(f"PASS {engine} {width}px {lang}: distinct link label, untouched MP/auto/cooldown and consumed buff",flush=True)
            finally: browser.close()
finally: server.shutdown()
