"""Check all 11 new sheets and four special sheets in the actual launcher, RU/EN.
GAME_DIST=dist CHROME=/path/to/chromium MATRIX=393:ru,320:en python qa/regional-dungeon-catalogue.py
ENGINES=chromium,webkit may be used. Local synthetic browser profiles only.
"""
import functools
import hashlib
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
digest = hashlib.sha256((root / "summoners-v010c-demo.html").read_bytes()).hexdigest()
assert digest == os.getenv("GAME_SHA", digest)
print("Runtime SHA256", digest, flush=True)

EXPECTED = [
    "ash", "mistDungeon", "ironDungeon", "starDungeon", "sunlandDungeon",
    "glassDungeon", "moonlandDungeon", "celestialDungeon", "abysslandDungeon",
    "voidlandDungeon", "eternalDungeon",
]
SPECIAL = ["hiddenCrypt", "hiddenAsh", "hiddenVoid", "eternalTrial"]
SLOTS = ["weapon", "armor", "head", "feet", "ring", "belt"]
SPECIAL_ORIGINS = ["crypt", "ash", "voidlandDungeon", "eternalDungeon"]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check(pw, browser, url, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport": {"width": width, "height": 852},
                                "locale": "ru-RU" if lang == "ru" else "en-US", "service_workers": "block"}) as ctx:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        page.locator("[data-los-language]").select_option(lang)
        page.locator('[data-los-text="launch.enter"]').tap()
        page.locator('#create input[name="name"]').fill("Catalogue QA")
        page.locator('#create .primary').tap()
        page.locator('nav [data-act="tab:hunt"]').wait_for()
        page.evaluate("""()=>{s.lv=150;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
          s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()}""")

        def act(name):
            return page.locator(f'[data-act="{name}"]').first

        def tap(name):
            act(name).tap(timeout=7000)

        def details(id):
            tap("dungeonFilter:all")
            q=act("infoOpen:dungeon/"+id)
            for _ in range(3):
                if q.is_visible():
                    break
                assert act("dungeonPage:next").is_enabled(), id
                tap("dungeonPage:next")
            q.tap(timeout=5000)
            sheet=page.locator(".info-sheet")
            sheet.wait_for()
            dims=sheet.evaluate("e=>[innerWidth,document.documentElement.scrollWidth,e.clientWidth,e.scrollWidth]")
            assert dims[1]<=dims[0]+1 and dims[3]<=dims[2]+1, (id,dims)
            return sheet

        tap("world:dungeon")
        for i,id in enumerate(EXPECTED):
            selected=SLOTS[(i+1)%6]
            sheet=details(id)
            preview=sheet.locator(".roots-preview")
            assert preview.is_visible() and act("dungeon:"+id).is_enabled()
            assert sheet.locator(f'[data-act^="dungeonSlot:{id}:"]').count()==6
            assert act(f"dungeonSlot:{id}:weapon").get_attribute("aria-pressed")=="true"
            boxes=sheet.locator(f'[data-act^="dungeonSlot:{id}:"]').evaluate_all(
                "els=>els.map(x=>[x.getBoundingClientRect().width,x.getBoundingClientRect().height])")
            assert all(min(w,h)>=43 for w,h in boxes), (id,boxes)
            tap(f"dungeonSlot:{id}:{selected}")
            assert act(f"dungeonSlot:{id}:{selected}").get_attribute("aria-pressed")=="true"
            got=preview.locator(".roots-reward-prompt").inner_text()
            levels=page.evaluate("([d,k])=>G.Roots.levels(1,k,d)",[id,selected])
            assert all(str(lv) in got for lv in levels), (id,levels,got)
            page.keyboard.press("Escape")
        page.reload()
        page.wait_for_function("typeof s!=='undefined' && s?.name==='Catalogue QA'")
        assert page.evaluate("d=>Object.keys(s.dungeonPlans).length===d.length", EXPECTED)
        for i,id in enumerate(EXPECTED):
            assert page.evaluate("([d,k])=>s.dungeonPlans[d].slot===k",[id,SLOTS[(i+1)%6]]), id
        tap("world:dungeon")
        for id,source in zip(SPECIAL,SPECIAL_ORIGINS):
            sheet=details(id)
            assert not sheet.locator(".roots-preview").count()
            assert act("dungeon:"+id).is_disabled()
            text=sheet.inner_text().casefold()
            key=page.evaluate("LosI18n.t('specialDungeon.keyCost').toLowerCase()")
            assert key in text,(id,key,text)
            name=page.evaluate("d=>displayName('dungeon',d).toLowerCase()",source)
            assert name in text,(id,name,text)
            if id=="eternalTrial":
                item=page.evaluate("displayName('gear','eternal_relic').toLowerCase()")
                lands=page.evaluate("LosI18n.t('dominion.ui.landsTitle').toLowerCase()")
                assert item in text and lands in text and "150" in text,(item,lands,text)
            page.keyboard.press("Escape")
            sheet=details(source)
            reward=page.evaluate("LosI18n.t('specialDungeon.keyReward').toLowerCase()")
            name=page.evaluate("d=>displayName('dungeon',d).toLowerCase()",id)
            assert reward in sheet.inner_text().casefold() and name in sheet.inner_text().casefold(), (source,reward,name)
            page.keyboard.press("Escape")
        assert not errors,errors


if __name__=="__main__":
    with sync_playwright() as pw, ThreadingHTTPServer(("127.0.0.1",0), functools.partial(Handler,directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES","chromium").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for size in os.getenv("MATRIX","393:ru,320:en").split(","):
                    width,lang=size.split(":")
                    check(pw,browser,url,int(width),lang)
                    print(f"PASS {engine} {width}px {lang}: 11 real catalog sheets with six slots, 4 special entries and 4 key sources, exact reload and no overflow",flush=True)
        origin.shutdown()
