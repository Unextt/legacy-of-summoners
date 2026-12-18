"""Actual launcher → World → Dungeons → regional contract acceptance.
GAME_DIST=dist CHROME=/path/to/chromium MATRIX=320:en,393:ru,430:ru python qa/dungeon-hard-mode-browser.py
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
            assert all(min(w,h)>=43 for a,w,h in out["buttons"] if a.startswith(("dungeonSlot:", "dungeonTier:", "rootsClaim"))), out


        for d,mods in [("crypt",("bark","recover")),("glassDungeon",("bark","heavy")),("eternalDungeon",("recover","heavy"))]:
            seed(d)
            p.evaluate("""d=>{s.lv=G.Roots.tierInfo(d,2).level;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);
                if(!s.skill.stun&&!G.learn(s,'stun'))throw Error('stun fixture');
                if(!save())throw Error('gate-level fixture');render()}""",d)
            details(d)
            t1=f"dungeonTier:{d}:1"; t2=f"dungeonTier:{d}:2"
            slot="cryptSlot:ring" if d=="crypt" else f"dungeonSlot:{d}:ring"
            assert action(t1).get_attribute("aria-pressed")=="true"
            assert action(t2).is_disabled(), (d,"level alone")

            # First actual normal completion. Lowering enemy HP here accelerates the browser reproduction;
            # independent mechanical practice uses combat quarter-second ticks with unmodified enemy HP.
            tap(f"dungeon:{d}")
            for i in range(3):
                room(d,i)
                assert p.evaluate("G.Roots.contract(s.run).tier===1")
                finish()
            assert p.evaluate("d=>s.clears[d]===1",d)
            p.evaluate("""d=>{s.lv=G.Roots.tierInfo(d,2).level-1;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);
                if(!save())throw Error('low-level fixture');render()}""",d)
            details(d)
            assert action(t2).is_disabled(), (d,"clear alone")
            p.keyboard.press("Escape")
            p.evaluate("""d=>{s.lv=G.Roots.tierInfo(d,2).level;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);
                if(!save())throw Error('real gate fixture');render()}""",d)
            details(d)
            assert action(t2).is_enabled()
            tap(t2)
            assert action(t2).get_attribute("aria-pressed")=="true",d
            levels=p.evaluate("d=>G.Roots.levels(2,'ring',d)", d)
            assert levels==p.evaluate("d=>[G.Roots.levels(1,'ring',d).at(-1)]",d)
            label=p.locator(".roots-reward-prompt").inner_text()
            assert str(levels[0]) in label, (d,label,levels)
            dims(".info-sheet");dims(".roots-preview")
            tap(slot)
            reload()
            details(d)
            assert action(t2).get_attribute("aria-pressed")=="true"
            assert action(slot).get_attribute("aria-pressed")=="true"
            tap(f"dungeon:{d}")
            assert p.evaluate("d=>G.Roots.contract(s.run).tier===2&&G.Roots.contract(s.run).slot==='ring'&&!G.Roots.select(s,'tier',1,d)", d)
            if d=="eternalDungeon":
                assert p.evaluate("s.lv===150")
            for i,mod in enumerate(mods):
                room(d,i)
                assert p.locator(f'[data-roots-mod="{mod}"]').is_visible(), (d,mod)
                if mod=="bark":
                    assert p.evaluate("s.fight.rootsLayers===5")
                    p.evaluate("()=>{s.fight.heroNext=.25;window.qaTick();render()}")
                    assert p.evaluate("s.fight.rootsLayers===4")
                elif mod=="recover":
                    p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.53);window.qaTick();
                         if(!save())throw Error('recovery checkpoint');render()}""")
                    assert p.locator('[data-dungeon-recovery="casting"]').is_visible(), d
                    reload()
                    assert p.locator('[data-dungeon-recovery="casting"]').is_visible(), d
                    assert p.evaluate("s.fight.dungeonRecovery.end - s.fight.elapsed===2.25")
                    tap("cast:bolt")
                    tick(4)
                    assert p.locator('[data-dungeon-recovery="stopped"]').is_visible(), d
                elif mod=="heavy":
                    p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.53);window.qaTick();
                        if(!save())throw Error('telegraph checkpoint');render()}""")
                    assert p.locator(".heavy-attack-hint").is_visible(), d
                    reload()
                    assert p.locator(".heavy-attack-hint").is_visible(), d
                    assert p.evaluate("s.fight.telegraph===2&&s.fight.dungeonHeavy==='spent'")
                    dims(".combat-panel")
                    if d=="glassDungeon":
                        tap("retreat")
                        assert p.locator('[data-safe-confirm="leaveDungeon"]').is_visible()
                        tap("safeConfirm:cancel")
                        assert p.locator(".heavy-attack-hint").is_visible()
                    tap("cast:stun")
                    tick(3)
                    assert p.evaluate("s.fight.telegraph===0&&s.fight.dungeonHeavy==='spent'")
                    assert p.locator('[data-dungeon-heavy="spent"]').is_visible()
                finish()
                assert p.evaluate("d=>!s.rewardMeta.history.flatMap(h=>h.items).some(x=>x.roots?.tier===2&&x.roots?.dungeon===d)",d)
            room(d,2)
            assert not p.locator("[data-roots-mod]").count()
            assert p.evaluate("d=>s.fight.id===G.dungeons[d].rooms.at(-1)&&s.fight.maxHp===G.enemies.find(e=>e.id===s.fight.id).hp",d)
            finish()
            check="""d=>s.clears[d]===2&&!s.run&&
                s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.roots?.tier===2&&x.roots?.dungeon===d&&x.roots.slot==='ring').length===1"""
            assert p.evaluate(check,d)
            assert p.locator('[data-roots-reward="kept"]').first.is_visible()
            dims("[data-roots-reward]")
            reload()
            assert p.evaluate(check,d)
            if d=="eternalDungeon":
                assert p.evaluate("s.keys.eternalDungeon===2")
                details("eternalTrial",False)
                assert not p.locator('[data-act^="dungeonTier:"]').count()
                assert action("dungeon:eternalTrial").is_enabled()
                p.keyboard.press("Escape")
        assert not errors, errors
        print(f"PASS {engine} {width}px {lang}: launcher → Crypt, Glass, Eternal tiers, mutually necessary normal win + level, saved tier2/slot, four/five states, baseline bosses, exact reward + keys, no overflow", flush=True)

if __name__ == "__main__":
    with sync_playwright() as pw, ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever, daemon=True).start()
        url=f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for size in os.getenv("MATRIX", "320:en,393:ru").split(","):
                    width,lang=size.split(":")
                    scenario(pw,browser,url,engine,int(width),lang)
        origin.shutdown()
