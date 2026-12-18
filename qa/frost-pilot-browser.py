"""Frost dungeon acceptance through the packaged launcher (disposable profiles only).
GAME_DIST=dist CHROME=/path/to/chromium MATRIX=320:en,393:ru,430:ru python qa/frost-pilot-browser.py
Optional WEBKIT, ENGINES=chromium,webkit and Playwright's browser path variables.
"""
import functools
import hashlib
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
game = root / "summoners-v010c-demo.html"
assert (root / "index.html").is_file() and game.is_file()
print("Frost runtime SHA256", hashlib.sha256(game.read_bytes()).hexdigest(), flush=True)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def scenario(pw, browser, url, engine, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport": {"width": width, "height": 852},
                                "locale": "ru-RU" if lang == "ru" else "en-US", "service_workers": "block"}) as ctx:
        p = ctx.new_page()
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.add_init_script("""(() => {
            Math.random=()=>.27;
            let now=performance.now(), cb;
            Object.defineProperty(performance,'now',{value:()=>now});
            const base=window.setInterval.bind(window);
            window.setInterval=(callback,ms,...a)=>{if(ms===250){cb=callback;return 0;}return base(callback,ms,...a);};
            window.qaTick=()=>{now+=250;cb()};
        })()""")
        p.goto(url)
        p.locator("[data-los-language]").select_option(lang)
        p.locator('[data-los-text="launch.enter"]').tap()
        p.locator('#create input[name="name"]').fill("Frost QA")
        p.locator('#create .primary').tap()
        p.locator('nav [data-act="tab:hunt"]').wait_for()

        def action(name):
            scope = ".safe-confirm-actions " if name.startswith("safeConfirm:") else ""
            return p.locator(f'{scope}[data-act="{name}"]').first

        def tap(name):
            action(name).tap(timeout=7000)

        def details():
            tap("tab:hunt")
            tap("world:dungeon")
            tap("dungeonFilter:all")
            if not action("infoOpen:dungeon/frostDungeon").is_visible():
                tap("dungeonPage:next")
            tap("infoOpen:dungeon/frostDungeon")
            p.locator(".info-sheet .roots-preview").wait_for()

        def seed(lv, boss):
            p.evaluate("""([lv,boss])=>{s.lv=lv;s.bosses=boss?['ironking']:[];s.jp=5000;s.potions=12;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture write');render()}""", [lv, boss])

        def reload():
            p.reload()
            p.wait_for_function("typeof s!=='undefined' && s?.name==='Frost QA'")

        def room(i):
            tap("nextRoom")
            assert p.evaluate("i=>s.run?.id==='frostDungeon'&&s.run.room===i&&!!s.fight", i)
            p.evaluate("""()=>{Object.assign(s.fight,{heroNext:250,petCd:250,petNext:250,enemyNext:250,bossNext:250});
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.petMode='manual';render()}""")

        def tick(n=1):
            p.evaluate("n=>{for(let i=0;i<n;i++)window.qaTick();render()}", n)

        def finish():
            p.evaluate("""()=>{s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=250;s.fight.bossNext=250;
               window.qaTick();render()}""")
            assert p.evaluate("!s.fight && JSON.parse(localStorage.getItem(KEY)).fight===null")

        def dims(selector):
            x = p.locator(selector).first
            assert x.is_visible(), selector
            out = x.evaluate("""el=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                pane:el.clientWidth,scroll:el.scrollWidth,
                buttons:[...el.querySelectorAll('button')].filter(x=>x.offsetWidth&&x.offsetHeight)
                    .map(x=>[x.dataset.act||'',Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)])})""")
            assert out["screen"] <= out["w"]+1 and out["scroll"] <= out["pane"]+1, out
            assert all(min(w,h)>=43 for a,w,h in out["buttons"] if a.startswith(("frostSlot:", "rootsClaim"))), out

        details()
        assert action("dungeon:frostDungeon").is_disabled()
        p.keyboard.press("Escape")
        seed(36, True)
        details()
        assert action("dungeon:frostDungeon").is_disabled()
        p.keyboard.press("Escape")
        seed(37, False)
        details()
        assert action("dungeon:frostDungeon").is_disabled()
        p.keyboard.press("Escape")
        seed(37, True)
        details()
        assert action("dungeon:frostDungeon").is_enabled()
        assert action("dungeonTier:frostDungeon:1").get_attribute("aria-pressed")=="true"
        assert action("dungeonTier:frostDungeon:2").is_disabled()
        labels=p.locator(".roots-preview").inner_text().casefold()
        for word in (["ярость","тяжёлая атака","30, 35, 40"] if lang=="ru" else ["rage","heavy attack","30, 35, 40"]):
            assert word in labels, (word, labels)
        dims(".info-sheet")
        dims(".roots-preview")
        tap("frostSlot:ring")
        reload()
        details()
        assert action("frostSlot:ring").get_attribute("aria-pressed")=="true"
        # Reserve variant uses a deterministic FATE-success sequence selected via the actual engine.
        p.evaluate("""full=>{if(full){while(s.owned.length<G.ITEM_LIMIT){
          if(!G.grantGear(s,'robe'))throw Error('bag fixture');}}
          if(!G.learn(s,'ward')||!G.learn(s,'stun'))throw Error('learn fixture');
          for(let i=100;i<10000;i++){const f=G.fateSelect(s,'dungeon',40,'frostDungeon',i+3,s.lv);
            if((!full&&!f)||(full&&f&&f.slot!=='ring')){s.kills=i;window.qaFate=f?.id||null;break;}}
          if(!save())throw Error('battle fixture');render()}""", width==393)
        fate=p.evaluate("window.qaFate")
        assert bool(fate)==(width==393)
        tap("dungeon:frostDungeon")
        assert p.evaluate("s.run.frostDungeon.slot==='ring'&&!G.Roots.select(s,'slot','armor','frostDungeon')")
        room(0)
        assert p.locator('[data-roots-mod="rage"]').is_visible()
        p.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.34);render()}")
        assert p.locator('[data-roots-mod="rage"]').get_attribute("data-roots-active")=="true"
        finish()
        assert not p.evaluate("s.rewardMeta.history.flatMap(h=>h.items).some(x=>x.roots)")
        room(1)
        assert p.locator('[data-dungeon-heavy="ready"]').is_visible()
        p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.53);s.fight.cd.stun=8;window.qaTick();
            if(!save())throw Error('in-flight save');render()}""")
        assert p.locator(".heavy-attack-hint").is_visible()
        assert ("защита:" if lang=="ru" else "shield:") in p.locator(".heavy-attack-hint").inner_text().casefold()
        dims(".combat-panel")
        reload()
        assert p.evaluate("s.fight.telegraph===2.5&&s.fight.dungeonHeavy==='spent'")
        p.evaluate("()=>{s.fight.cd.stun=0;render()}")
        assert ("прерви:" if lang=="ru" else "interrupt:") in p.locator(".heavy-attack-hint").inner_text().casefold()
        tap("cast:stun")
        tick(4)
        assert p.evaluate("s.fight.telegraph===0 && s.fight.dungeonHeavy==='spent'")
        assert p.locator('[data-dungeon-heavy="spent"]').is_visible()
        finish()
        room(2)
        assert not p.locator("[data-roots-mod]").count()
        assert p.evaluate("s.fight.id==='frostDungeonBoss' && s.fight.maxHp===G.enemies.find(e=>e.id===s.fight.id).hp")
        finish()
        assert p.evaluate("s.clears.frostDungeon===1 && !s.run")
        assert p.evaluate("s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.roots?.dungeon==='frostDungeon').length===1")
        reward=p.locator("[data-roots-reward]").first
        assert reward.is_visible()
        dims("[data-roots-reward]")
        if width==393:
            assert p.evaluate("m=>s.pendingLoot.model===m&&s.rootsPrize.dungeon==='frostDungeon'&&s.rootsPrize.slot==='ring'", fate)
            reload()
            assert p.evaluate("m=>s.pendingLoot.model===m&&s.rootsPrize.dungeon==='frostDungeon'", fate)
            tap("tab:inventory")
            assert action("rootsClaim").is_disabled()
            p.evaluate("()=>{if(!G.sellGear(s,'robe'))throw Error('free slot');render()}")
            tap("rootsClaim")
            assert p.evaluate("m=>!s.rootsPrize&&s.pendingLoot.model===m", fate)
            p.evaluate("()=>{if(!G.sellGear(s,s.owned.find(k=>G.gearModel(k)==='robe')))throw Error('second slot');render()}")
            tap("tab:hunt")
            tap("claimPending")
            assert p.evaluate("m=>!s.pendingLoot&&s.owned.filter(k=>G.gearModel(k)===m).length===1", fate)
            reload()
            assert p.evaluate("m=>!s.pendingLoot&&!s.rootsPrize && s.clears.frostDungeon===1 && s.owned.filter(k=>G.gearModel(k)===m).length===1", fate)
        else:
            assert p.evaluate("s.owned.some(k=>G.gearFor(k).slot==='ring')&&!s.rootsPrize&&!s.pendingLoot")
            reload()
            assert p.evaluate("s.clears.frostDungeon===1")
        assert not errors, errors
        print(f"PASS {engine} {width}px {lang}: launcher, gates, remembered target, rage, shield hint + interrupt, resume, award once, {'two reserves' if width==393 else 'ordinary reward'}, no overflow", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw, ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever, daemon=True).start()
        url=f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for size in os.getenv("MATRIX", "320:en,393:ru,430:ru").split(","):
                    width,lang=size.split(":")
                    scenario(pw,browser,url,engine,int(width),lang)
        origin.shutdown()
