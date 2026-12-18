"""Actual launcher → World → Dungeons → regional contract acceptance.
GAME_DIST=dist CHROME=/path/to/chromium MATRIX=320:en,393:ru,430:ru python dungeons-rollout-browser.py
Optional WEBKIT, ENGINES=chromium,webkit and Playwright's browser path variables.
Disposable saves and locally packaged assets only. No live profile, store, or deployment.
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
digest=hashlib.sha256(game.read_bytes()).hexdigest()
expected=os.getenv("GAME_SHA")
assert expected is None or digest==expected, (digest, expected)
print("Runtime SHA256", digest, flush=True)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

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
        p.locator('#create input[name="name"]').fill("Regional QA")
        p.locator('#create .primary').tap()
        p.locator('nav [data-act="tab:hunt"]').wait_for()

        def action(name):
            scope = ".safe-confirm-actions " if name.startswith("safeConfirm:") else ""
            return p.locator(f'{scope}[data-act="{name}"]').first

        def tap(name):
            action(name).tap(timeout=7000)

        def details(d, supports=True):
            tap("tab:hunt")
            tap("world:dungeon")
            tap("dungeonFilter:all")
            for _ in range(3):
                if action(f"infoOpen:dungeon/{d}").is_visible():
                    break
                tap("dungeonPage:next")
            tap(f"infoOpen:dungeon/{d}")
            if supports:
                p.locator(".info-sheet .roots-preview").wait_for()
            else:
                assert not p.locator(".info-sheet .roots-preview").count()

        def seed(d, lvl_offset=0, gate=True):
            p.evaluate("""([id,offset,gate])=>{const d=G.dungeons[id],region=G.zones[d.zone];
                s.lv=d.entryLv+offset;
                let b=G.zones.slice(0,d.zone+1).map(z=>z.requires).filter(Boolean);
                if(!gate)b=b.filter(x=>x!==region.requires);
                s.bosses=[...new Set([...s.bosses.filter(x=>x!==region.requires),...b])];
                s.zone=s.lv<region.lv||!gate?d.zone-1:d.zone;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.jp=300000;s.potions=12;
                if(!save())throw Error('fixture write');render()}""", [d,lvl_offset,gate])

        def reload():
            p.reload()
            p.wait_for_function("typeof s!=='undefined' && s?.name==='Regional QA'")

        def room(d,i):
            tap("nextRoom")
            assert p.evaluate("([d,i])=>s.run?.id===d&&s.run.room===i&&!!s.fight", [d,i])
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
            assert all(min(w,h)>=43 for a,w,h in out["buttons"] if a.startswith(("dungeonSlot:", "rootsClaim"))), out

        for d,mods in [("ash",("rage","recover")),("glassDungeon",("bark","heavy")),("eternalDungeon",("recover","heavy"))]:
            seed(d,-1)
            details(d)
            assert action(f"dungeon:{d}").is_disabled(), (d,"level")
            p.keyboard.press("Escape")
            seed(d,0,False)
            details(d)
            assert action(f"dungeon:{d}").is_disabled(), (d,"previous boss")
            p.keyboard.press("Escape")
            seed(d)
            details(d)
            assert action(f"dungeon:{d}").is_enabled(), d
            assert p.locator(f'[data-act^="dungeonSlot:{d}:"]').count()==6
            assert action(f"dungeonTier:{d}:1").get_attribute("aria-pressed")=="true"
            assert action(f"dungeonTier:{d}:2").is_disabled()
            labels=p.locator(".roots-preview").inner_text().casefold()
            words=({"rage":"ярость","recover":"восс","bark":"броня","heavy":"тяжёлая атака"} if lang=="ru" else
                   {"rage":"rage","recover":"recover","bark":"armor","heavy":"heavy attack"})
            for mode in mods:
                assert words[mode] in labels, (d,mode,labels)
            levels=p.evaluate("d=>G.Roots.levels(1,'ring',d)", d)
            number=p.locator(".roots-reward-prompt").inner_text()
            assert all(str(l) in number for l in levels), (d,levels,number)
            if d=="glassDungeon": assert levels==[70,75,79,80]
            if d=="eternalDungeon": assert levels==[140,150]
            dims(".info-sheet")
            dims(".roots-preview")
            tap(f"dungeonSlot:{d}:ring")
            assert p.evaluate("d=>s.dungeonPlans[d].slot==='ring'", d)
            reload()
            details(d)
            assert action(f"dungeonSlot:{d}:ring").get_attribute("aria-pressed")=="true"

            # A real click builds the run; lowered enemy HP below is only a disposable combat-state setup.
            tap(f"dungeon:{d}")
            assert p.evaluate("d=>s.run.dungeonPlan.dungeon===d&&s.run.dungeonPlan.slot==='ring'&&!G.Roots.select(s,'slot','armor',d)", d)
            if d=="ash":
                assert p.evaluate("s.run.entryLevel===9&&s.zone===1&&s.lv===9")
            for i,mod in enumerate(mods):
                room(d,i)
                assert p.locator(f'[data-roots-mod="{mod}"]').is_visible(), (d,mod)
                if mod=="rage":
                    p.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.34);render()}")
                    assert p.locator('[data-roots-mod="rage"]').get_attribute("data-roots-active")=="true"
                elif mod=="bark":
                    assert p.evaluate("s.fight.rootsLayers===G.Roots.barkLayers")
                    p.evaluate("()=>{s.fight.heroNext=.25;window.qaTick();render()}")
                    assert p.evaluate("s.fight.rootsLayers===G.Roots.barkLayers-1")
                elif mod=="recover":
                    p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.53);window.qaTick();
                         if(!save())throw Error('recovery checkpoint');render()}""")
                    assert p.locator('[data-dungeon-recovery="casting"]').is_visible(), d
                    reload()
                    assert p.locator('[data-dungeon-recovery="casting"]').is_visible(), d
                    assert p.evaluate("s.fight.dungeonRecovery.end>s.fight.elapsed")
                    tick(13)
                    assert p.locator('[data-dungeon-recovery="healed"]').is_visible(), d
                elif mod=="heavy":
                    p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.53);window.qaTick();
                        if(!save())throw Error('telegraph checkpoint');render()}""")
                    assert p.locator(".heavy-attack-hint").is_visible(), d
                    reload()
                    assert p.locator(".heavy-attack-hint").is_visible(), d
                    assert p.evaluate("s.fight.telegraph===2.5&&s.fight.dungeonHeavy==='spent'")
                    dims(".combat-panel")
                    if d=="glassDungeon":
                        tap("retreat")
                        assert p.locator('[data-safe-confirm="leaveDungeon"]').is_visible()
                        tap("safeConfirm:cancel")
                        assert p.locator(".heavy-attack-hint").is_visible()
                finish()
                assert p.evaluate("d=>!s.rewardMeta.history.flatMap(h=>h.items).some(x=>x.roots?.dungeon===d)",d)
            room(d,2)
            assert not p.locator("[data-roots-mod]").count()
            assert p.evaluate("d=>s.fight.id===G.dungeons[d].rooms.at(-1)&&s.fight.maxHp===G.enemies.find(e=>e.id===s.fight.id).hp",d)
            finish()
            assert p.evaluate("""d=>s.clears[d]===1&&!s.run&&
                s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.roots?.dungeon===d&&x.roots.slot==='ring').length===1""",d)
            assert p.locator('[data-roots-reward="kept"]').first.is_visible()
            dims("[data-roots-reward]")
            reload()
            assert p.evaluate("""d=>s.clears[d]===1&&s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.roots?.dungeon===d).length===1""",d)
            if d in ("ash","eternalDungeon"):
                keyed="hiddenAsh" if d=="ash" else "eternalTrial"
                assert p.evaluate("d=>s.keys[d]===1",d)
                p.evaluate("""d=>{s.lv=G.dungeons[d].entryLv;s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('key setup');render()}""",keyed)
                details(keyed,False)
                assert action(f"dungeon:{keyed}").is_enabled()
                tap(f"dungeon:{keyed}")
                assert p.evaluate("([d,k])=>s.keys[d]===0&&s.run.id===k&&!G.Roots.active(s)",[d,keyed])
                tap("leaveDungeon")
                assert p.locator('[data-safe-confirm="leaveDungeon"]').is_visible()
                tap("safeConfirm:accept")
                assert p.evaluate("!s.run")
        assert not errors, errors
        print(f"PASS {engine} {width}px {lang}: launcher → catalogue → Ash, Glass, Eternal details, gates, six choices, slot/recovery/telegraph saves, only final reward, old boss + keys/Trial + safe leave, no overflow", flush=True)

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
