"""First loss, coaching and reload through the actual packaged mobile launcher.
CHROME=/path/to/chromium [WEBKIT=/path/to/wrapper] GAME_DIST=dist python qa/dungeon-retry-browser.py
Optional ENGINES=chromium,webkit; MATRIX=320:en,393:ru,430:ru. Synthetic fixtures only.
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
print("Dungeon retry runtime SHA256", digest, flush=True)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check(pw, browser, url, engine, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport": {"width": width, "height": 852},
                                "locale": "ru-RU" if lang == "ru" else "en-US", "service_workers": "block"}) as ctx:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""(() => {
            Math.random=()=>.27;
            let now=performance.now(),cb;
            Object.defineProperty(performance,'now',{value:()=>now});
            const base=setInterval.bind(window);
            window.setInterval=(callback,ms,...a)=>{if(ms===250){cb=callback;return 0;}return base(callback,ms,...a);};
            window.qaTick=()=>{now+=250;cb()};
        })()""")
        page.goto(url)
        page.locator("[data-los-language]").select_option(lang)
        page.locator('[data-los-text="launch.enter"]').tap()
        page.locator('#create input[name="name"]').fill("Retry QA")
        page.locator('#create .primary').tap()
        page.locator('nav [data-act="tab:hunt"]').wait_for()
        assert not page.locator('[data-dungeon-retry]').count()

        def act(name):
            scope = ".safe-confirm-actions " if name.startswith("safeConfirm:") else ""
            return page.locator(f'{scope}[data-act="{name}"]').first

        def tap(name):
            act(name).tap(timeout=7000)

        def seed(lv, summon=False):
            page.evaluate("""([lv,summon])=>{s.lv=lv;s.zone=0;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
               s.path=summon?'summoner':null;s.spec=summon?'soulbinder':null;s.jlv=summon?40:1;
               s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.potions=12;
               if(!save())throw Error('fixture save');render()}""", [lv,summon])

        def room(i):
            tap("nextRoom")
            assert page.evaluate("i=>s.run?.room===i&&!!s.fight", i)
            page.evaluate("""()=>{Object.assign(s.fight,{heroNext:250,petCd:250,petNext:250,enemyNext:250,bossNext:250});
               render()}""")

        def finish():
            page.evaluate("""()=>{s.fight.hp=1;s.fight.heroNext=.25;
                window.qaTick();render()}""")
            assert page.evaluate("!s.fight")

        def enter(id, step=0):
            tap("tab:hunt")
            tap("world:dungeon")
            tap("dungeonFilter:all")
            q=act("infoOpen:dungeon/"+id)
            for _ in range(3):
                if q.is_visible():
                    break
                tap("dungeonPage:next")
            q.tap(timeout=5000)
            tap("dungeon:"+id)
            for i in range(step):
                room(i)
                finish()
            room(step)

        def tick(n=1):
            page.evaluate("n=>{for(let i=0;i<n;i++)window.qaTick();render()}",n)

        def reload():
            page.reload()
            page.wait_for_function("typeof s!=='undefined' && s?.name==='Retry QA'")

        def defeat(heavy=False):
            page.evaluate("""h=>{s.hp=1;if(!h)s.fight.enemyNext=.25;
                for(let i=0;i<(h?10:1);i++)window.qaTick();render()}""",heavy)
            assert page.evaluate("!s.fight&&!s.run&&!JSON.parse(localStorage.getItem(KEY)).run")

        def advice(reason):
            card=page.locator(f'[data-dungeon-retry="{reason}"]')
            assert card.count()==1 and card.is_visible(), reason
            x=card.evaluate("""e=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                 client:e.clientWidth,scroll:e.scrollWidth,buttons:[...e.querySelectorAll('button')]
                   .map(x=>[x.getBoundingClientRect().width,x.getBoundingClientRect().height])})""")
            assert x["screen"]<=x["w"]+1 and x["scroll"]<=x["client"]+1,x
            assert all(min(w,h)>=43 for w,h in x["buttons"]),x
            return card.inner_text().casefold()

        seed(40)
        enter('frostDungeon',1)
        page.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.52);window.qaTick();render()}")
        assert page.evaluate("s.fight.telegraph===2.5")
        defeat(heavy=True)
        words=["последний удар был тяжёлым","прерывание","щит"] if lang=="ru" else ["final blow was a heavy attack","interrupt","shield"]
        assert all(word in advice("heavy") for word in words)
        reload()
        assert page.evaluate("worldPage==='field'")
        tap("world:dungeon")
        assert all(word in advice("heavy") for word in words)
        tap("dungeonRetry:prep")
        assert page.locator('body[data-ui21-section="skills"]').count()==1
        tap("tab:hunt")
        assert not page.locator('[data-dungeon-retry]').count()
        seed(40)
        enter("frostDungeon",0)
        defeat()
        assert not page.locator('[data-dungeon-retry]').count(),"second defeat in Frost does not show note"
        seed(150,True)
        enter("eternalDungeon",2)
        page.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.42);render()}")
        defeat()
        words=["финального босса","обучение","питомца","42%"] if lang=="ru" else ["final boss","training","companion","42%"]
        assert all(word in advice("boss") for word in words)
        tap("dungeonRetry:prep")
        assert page.locator('body[data-ui21-section="inventory"]').count()==1
        seed(120)
        enter("abysslandDungeon",1)
        page.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.5);render()}")
        tick(14)
        assert page.evaluate("s.fight.dungeonRecovery.phase==='healed'")
        defeat()
        words=["восстановить здоровье","атакующим навыком"] if lang=="ru" else ["managed to heal","attack skill"]
        assert all(word in advice("healed") for word in words)
        tap("dungeonRetry:close")
        reload()
        assert not page.locator('[data-dungeon-retry]').count()
        seed(12)
        enter("ash",0)
        tap("retreat")
        tap("safeConfirm:accept")
        assert not page.locator('[data-dungeon-retry]').count()
        assert page.evaluate("s.dungeonRetry.seen.join(',')==='frostDungeon,eternalDungeon,abysslandDungeon'&&!s.dungeonRetry.pending")
        assert not errors,errors
        print(f"PASS {engine} {width}px {lang}: launcher → guard heavy/heal and final boss; coaching links, persisted fact, close, no repeat/retreat and no overflow",flush=True)


if __name__=="__main__":
    with sync_playwright() as pw, ThreadingHTTPServer(("127.0.0.1",0), functools.partial(Handler,directory=str(root))) as origin:
        threading.Thread(target=origin.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{origin.server_port}/"
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for size in os.getenv("MATRIX","320:en,393:ru,430:ru").split(","):
                    width,lang=size.split(":")
                    check(pw,browser,url,engine,int(width),lang)
        origin.shutdown()
