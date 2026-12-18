"""Deep Crypt pilot mobile acceptance: GAME_DIST=/path/to/dist python qa/deep-crypt-browser.py.
Optional CHROME, WEBKIT executables, ENGINES, MATRIX=320:en,393:ru,430:ru.
No network reads besides loopback; all profiles are disposable.
"""
import contextlib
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
print("Deep Crypt runtime SHA256", hashlib.sha256(game.read_bytes()).hexdigest(), flush=True)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

class Origin(ThreadingHTTPServer):
    daemon_threads=True
    block_on_close=False
    def __init__(self):
        super().__init__(("127.0.0.1",0),functools.partial(Handler,directory=str(root)))
        self.url=f"http://127.0.0.1:{self.server_port}/"
        threading.Thread(target=self.serve_forever,daemon=True).start()
    def __exit__(self,*args):
        self.shutdown()
        return super().__exit__(*args)

MATRIX = [x.split(":") for x in os.getenv("MATRIX", "320:en,393:ru,430:ru").split(",")]

def scenario(pw,browser,url,engine,width,lang):
    with browser.new_context(**{**pw.devices["iPhone 13"],"viewport":{"width":width,"height":852},
            "locale":"ru-RU" if lang=="ru" else "en-US","service_workers":"block"}) as ctx:
        p=ctx.new_page()
        errs=[]
        p.on("pageerror",lambda e:errs.append(str(e)))
        p.add_init_script("""(() => {
            Math.random=()=>.27;
            let now=performance.now(),cb;
            Object.defineProperty(performance,'now',{value:()=>now});
            window.setInterval=(callback,ms)=>{if(ms===250)cb=callback;return 0};
            window.qaTick=()=>{now+=250;cb()};
        })()""")
        p.goto(url)
        p.locator("[data-los-language]").select_option(lang)
        p.locator('[data-los-text="launch.enter"]').tap()
        p.locator('#create input[name="name"]').fill("Crypt QA")
        p.locator('#create .primary').tap()
        p.locator('nav [data-act="tab:hunt"]').wait_for()
        def action(name):
            scope=".safe-confirm-actions " if name.startswith("safeConfirm:") else ""
            return p.locator(f'{scope}[data-act="{name}"]').first
        def tap(name):
            action(name).tap(timeout=6000)
        def panel(id):
            tap("tab:hunt")
            tap("world:dungeon")
            tap("dungeonFilter:all")
            assert action("infoOpen:dungeon/"+id).is_visible(),id
            tap("infoOpen:dungeon/"+id)
            p.locator(".info-sheet").wait_for()
        def close():
            p.keyboard.press("Escape")
        def seed(lv,guard=False):
            p.evaluate("""([lv,guard])=>{s.lv=lv;s.bosses=guard?['guard']:[];s.hp=G.maxHp(s);
                s.mp=G.maxMp(s);s.potions=12;render();if(!save())throw Error('fixture write')}""",[lv,guard])
        def reload():
            p.reload()
            p.wait_for_function("typeof s!=='undefined' && s?.name==='Crypt QA'")
        def phase(want):
            e=p.locator('.combat-panel [data-roots-mod="recover"]').first
            assert e.is_visible() and e.get_attribute("data-dungeon-recovery")==want, (want,e.inner_text())
            return e
        def tick(n=1):
            p.evaluate("n=>{for(let i=0;i<n;i++)window.qaTick();render()}",n)
        def dims(sel):
            el=p.locator(sel).first
            assert el.is_visible(), sel
            out=el.evaluate("""el=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                pane:el.clientWidth,scroll:el.scrollWidth,
                buttons:[...el.querySelectorAll('button')].filter(x=>x.offsetWidth&&x.offsetHeight)
                    .map(x=>[x.dataset.act||'',Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)])})""")
            assert out["screen"]<=out["w"]+1 and out["scroll"]<=out["pane"]+1, out
            assert all(min(w,h)>=43 for a,w,h in out["buttons"] if a.startswith(("cryptSlot:","rootsClaim"))),out
        def force_end(checkpoint=True):
            p.evaluate("""()=>{s.hp=G.maxHp(s); s.fight.hp=1; s.fight.heroNext=.25;
                s.fight.enemyNext=250;s.fight.bossNext=250;s.fight.petNext=250;
                window.qaTick();render()}""")
            assert p.evaluate("!s.fight"),"actual kill"
            if checkpoint: assert p.evaluate("JSON.parse(localStorage.getItem(KEY)).fight===null"),"actual checkpoint"
        def ready_room(i,id="crypt"):
            tap("nextRoom")
            assert p.evaluate("([i,id])=>s.run?.id===id&&s.run.room===i&&!!s.fight",[i,id])
            p.evaluate("""()=>{s.fight.enemyNext=250;s.fight.heroNext=250;s.fight.petNext=250;s.fight.bossNext=250;
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.petMode='manual';render()}""")
        def start_cast():
            phase("ready")
            p.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.52);window.qaTick();render()}")
            phase("casting")
            assert p.evaluate("s.fight.dungeonRecovery.end - s.fight.elapsed===3")
        def bag():
            return p.evaluate("()=>Object.fromEntries(s.owned.map(id=>[id,{slot:G.gearFor(id)?.slot,model:G.gearModel(id),lv:G.gearFor(id)?.lv}]))")
        def opts():
            return p.evaluate("({plan:s.cryptPlan,clear:s.clears.crypt||0,key:s.keys.crypt||0,p:s.rootsPrize||null})")
        def leave(cancel_first=False,combat=True):
            action_name="retreat" if combat else "leaveDungeon"
            original_run=p.evaluate("JSON.stringify(s.run)")
            tap(action_name)
            assert p.locator('[data-safe-confirm="leaveDungeon"]').is_visible()
            if cancel_first:
                tap("safeConfirm:cancel")
                assert p.evaluate("JSON.stringify(s.run)")==original_run
                tap(action_name)
            tap("safeConfirm:accept")
            assert p.evaluate("!s.run&&!s.fight&&!JSON.parse(localStorage.getItem(KEY)).run")

        panel("crypt")
        assert action("dungeon:crypt").is_disabled(), "initial level and boss lock"
        close()
        seed(4,True)
        panel("crypt")
        assert action("dungeon:crypt").is_disabled(),"Guard alone does not bypass level 5"
        close()
        seed(5,False)
        panel("crypt")
        assert action("dungeon:crypt").is_disabled(),"level 5 alone does not bypass Guard"
        close()
        # Real World → field boss fight and victory, with synthetic enemy HP, triggers prereq rather than writing its flag.
        tap("world:field")
        tap("enemyPick:guard")
        tap("fight:guard")
        force_end(checkpoint=False)
        assert p.evaluate("save()")
        assert p.evaluate("s.lv===5 && s.bosses.includes('guard')")
        panel("crypt")
        assert action("dungeon:crypt").is_enabled()
        assert action("dungeonTier:crypt:1").get_attribute("aria-pressed")=="true"
        assert action("dungeonTier:crypt:2").is_disabled()
        dims(".roots-preview");dims(".info-sheet")
        labels=p.locator(".roots-preview").inner_text().casefold()
        for word in (["броня","восстановление","55%","20%"] if lang=="ru" else ["armor","recovery","55%","20%"]):
            assert word in labels,(word,labels)
        assert ("ур. 10" if lang=="ru" else "Lv. 10+") in p.locator(".roots-recommendation").inner_text()
        tap("cryptSlot:ring")
        reload()
        panel("crypt")
        assert action("cryptSlot:ring").get_attribute("aria-pressed")=="true"
        assert ("6 или 10" if lang=="ru" else "6 or 10") in p.locator(".roots-reward-prompt").inner_text()
        old_bag=bag(); old=opts()
        tap("dungeon:crypt")
        assert p.evaluate("s.lv===5 && s.zone===1 && s.run.crypt.slot==='ring'")
        assert p.evaluate("!G.Roots.select(s,'slot','belt','crypt')")
        ready_room(0)
        assert p.locator('.combat-panel [data-roots-mod="bark"]').is_visible()
        p.evaluate("()=>{s.fight.heroNext=.25;window.qaTick();render()}")
        assert p.evaluate("s.fight.rootsLayers===2")
        force_end();ready_room(1);start_cast();dims(".roots-status")
        # A basic hero hit, followed by bleed, both damage the enemy but do not interrupt.
        hp=p.evaluate("s.fight.hp")
        p.evaluate("()=>{s.fight.heroNext=.25;s.fight.effects.bleed=1;s.fight.bleedNext=.25;window.qaTick();s.fight.heroNext=250;render()}")
        assert p.evaluate("s.fight.hp") < hp
        phase("casting")
        # Mark a fixture checkpoint mid-channel, then reload via the real page bootstrap.
        assert p.evaluate("save()")
        reload()
        assert p.evaluate("worldPage==='dungeon' && s.run.crypt.slot==='ring'")
        phase("casting")
        tap("cast:bolt")
        for _ in range(10):
            if p.evaluate("s.fight.dungeonRecovery.phase==='stopped'"): break
            tick()
        phase("stopped")
        hp=p.evaluate("s.fight.hp")
        p.evaluate("()=>{s.fight.heroNext=250;s.fight.petNext=250;s.fight.effects.bleed=0;render()}")
        tick(14);phase("stopped");assert p.evaluate("s.fight.hp")==hp
        force_end()
        assert opts()["key"]==old["key"] and opts()["clear"]==0
        ready_room(2)
        assert not p.locator(".combat-panel [data-roots-mod]").count()
        reload()
        assert p.evaluate("worldPage==='dungeon' && s.fight.id==='cryptlord' && s.run.crypt.slot==='ring'")
        force_end()
        prize=p.locator('[data-roots-reward="kept"]').first
        assert prize.is_visible()
        dims('[data-roots-reward="kept"]')
        won=bag()
        rings=[v for k,v in won.items() if k not in old_bag and v["slot"]=="ring"]
        assert len(rings)==1 and rings[0]["lv"] in {6,10},(rings,won)
        assert opts()["key"]==old["key"]+1 and opts()["clear"]==1
        reload()
        assert bag()==won and opts()["key"]==old["key"]+1 and opts()["clear"]==1

        # No regression in Roots: its existing two tiers and departure confirmation are independent.
        panel("roots")
        assert action("rootsTier:1").is_enabled() and action("rootsTier:2").is_disabled()
        assert not p.locator('[data-act^="cryptSlot:"]').count()
        tap("rootsSlot:feet");tap("dungeon:roots");ready_room(0,"roots")
        assert p.locator('.combat-panel [data-roots-mod="bark"]').is_visible()
        leave(cancel_first=True)
        assert bag()==won and opts()["key"]==old["key"]+1

        if width==393:
            # One full inventory run with timeout, then a short opt-in auto-skill run.
            p.evaluate("""()=>{s.lv=10;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
                if(!s.pets.wolf)G.assignPet(s,G.grantPet(s,'wolf'),'active');
                while(s.owned.length<G.ITEM_LIMIT){if(!G.grantGear(s,'robe'))throw Error('bag fixture')}
                if(!save())throw Error('save fixture');render()}""")
            panel("crypt");tap("cryptSlot:belt");tap("dungeon:crypt");ready_room(0);force_end();ready_room(1);start_cast()
            # Pet skill, unlike hero damage skill, leaves the channel intact.
            hp=p.evaluate("s.fight.hp")
            p.evaluate("()=>{G.petCast(s,()=>.27);s.fight.effects.bleed=0;render()}")
            assert p.evaluate("s.fight.hp") < hp
            phase("casting")
            left=p.evaluate("s.fight.hp");maxhp=p.evaluate("s.fight.maxHp")
            tick(12);phase("healed")
            assert p.evaluate("s.fight.hp")==min(maxhp,left+(maxhp+4)//5)
            p.evaluate("()=>{s.fight.hp=Math.floor(s.fight.maxHp*.3);render()}")
            tick(13);phase("healed")
            force_end();ready_room(2);force_end()
            assert opts()["key"]==old["key"]+2 and opts()["clear"]==2
            assert opts()["p"]["dungeon"]=="crypt" and opts()["p"]["slot"]=="belt"
            reserved=opts()["p"]
            reload()
            assert opts()["p"]==reserved
            panel("crypt")
            reserve_claim=p.locator('.info-sheet [data-act="rootsClaim"]')
            assert reserve_claim.is_visible() and reserve_claim.is_disabled()
            p.evaluate("""()=>{const id=s.owned.find(k=>G.gearModel(k)==='robe');if(!G.sellGear(s,id))throw Error('free slot');render()}""")
            full=bag();reserve_claim.tap(timeout=6000)
            claimed=bag()
            assert sum(k not in full and v["model"]==reserved["model"] for k,v in claimed.items())==1
            reload()
            assert bag()==claimed and opts()["p"] is None and opts()["key"]==old["key"]+2
            panel("crypt");tap("dungeon:crypt");ready_room(0);force_end();ready_room(1);start_cast()
            p.evaluate("()=>{s.combatAuto.enabled=true;s.combatAuto.skills=['bolt'];render()}")
            for _ in range(10):
                if p.evaluate("s.fight.dungeonRecovery.phase==='stopped'"): break
                tick()
            phase("stopped")
            leave(cancel_first=True)
            assert bag()==claimed and opts()["key"]==old["key"]+2 and opts()["p"] is None
            print(f"PASS {engine} 393px: pet/casting timer/heal-once, configured active autoskill interrupts, tagged full-bag reserve reloads and claims once",flush=True)
        assert not errs,errs
        print(f"PASS {engine} {width}px {lang}: catalog/gates, retained early entry, active hit vs passive, kept reward/one key, resume, Roots retreat and layout",flush=True)

if __name__=="__main__":
    with sync_playwright() as pw, Origin() as origin:
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as browser:
                for width,lang in MATRIX:
                    scenario(pw,browser,origin.url,engine,int(width),lang)
