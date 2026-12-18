"""Old Roots mobile browser acceptance. GAME_DIST=<built folder> python qa/roots-pilot-browser.py.
Optional CHROME/WEBKIT override system engines; ENGINES=chromium,webkit; MATRIX=320:ru,393:en.
All characters and combat preparations are synthetic; use of actual game controls and G.tick is tested."""
import functools
import hashlib
import os
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
game = root / "summoners-v010c-demo.html"
assert (root / "index.html").exists() and game.exists(), f"Build package first: {root}"
print("Pilot runtime SHA256", hashlib.sha256(game.read_bytes()).hexdigest(), flush=True)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

SELECTORS = ('[data-act^="rootsSlot:"]','[data-act^="rootsTier:"]')
GEAR_RE = re.compile(r"гарантированная награда|guaranteed reward")
MATRIX = [str(x).split(":") for x in os.getenv("MATRIX", "320:ru,393:en,393:ru,320:en").split(",")]

def scenario(browser, pw, engine, width, lang):
    with browser.new_context(**{**pw.devices["iPhone 13"], "viewport":{"width":width,"height":852},
        "locale":"ru-RU" if lang=="ru" else "en-US", "service_workers":"block"}) as ctx:
        p = ctx.new_page()
        errs=[]
        p.on("pageerror", lambda e: errs.append(str(e)))
        p.on("dialog", lambda d: d.accept())
        p.add_init_script("""(() => {
            Math.random=()=>.79;
            let now=performance.now(),cb;
            Object.defineProperty(performance,'now',{value:()=>now});
            window.setInterval=(callback,ms)=>{if(ms===250)cb=callback;return 0};
            window.qaTick=()=>{now+=250;cb()};
        })()""")
        p.goto(url)
        p.locator("[data-los-language]").select_option(lang)
        p.locator('[data-los-text="launch.enter"]').tap()
        p.locator('#create input[name="name"]').fill("Root QA")
        p.locator('#create .primary').tap()
        p.locator('nav [data-act="tab:hunt"]').wait_for()
        def action(name):
            return p.locator(f'[data-act="{name}"]').first
        def tap(name):
            action(name).tap(timeout=5000)
        def panel(id="roots", all=False):
            tap("tab:hunt")
            tap("world:dungeon")
            if all: tap("dungeonFilter:all")
            tap("infoOpen:dungeon/"+id)
            p.locator(".info-sheet").wait_for()
        def close():
            p.keyboard.press("Escape")
        def seed(lv, guard=True):
            p.evaluate("""([lv,guard])=>{s.lv=lv;s.bosses=guard?['guard']:[];s.hp=G.maxHp(s);
                s.mp=G.maxMp(s);s.potions=12;render();if(!save())throw Error('fixture write')}""",[lv,guard])
        def reload(save_fixture=False):
            if save_fixture: assert p.evaluate("save()")
            p.reload()
            p.wait_for_function("typeof s!=='undefined' && s?.name==='Root QA'")
        def slot_relics():
            return p.evaluate("""()=>Object.fromEntries(s.owned.map(id=>[id,{
                slot:G.gearFor(id)?.slot || G.gear[s.items[id]?.model]?.slot,
                model:G.gearModel(id), rarity:s.items[id]?.rarity}]))""")
        def new_slot(before, after, slot):
            return [(k,v) for k,v in after.items() if k not in before and v["slot"]==slot]
        def dims(sel):
            el=p.locator(sel).first
            assert el.is_visible(), sel
            out=el.evaluate("""el=>({w:innerWidth,screen:document.documentElement.scrollWidth,
                pane:el.clientWidth,scroll:el.scrollWidth,
                buttons:[...el.querySelectorAll('button')].filter(x=>x.offsetWidth&&x.offsetHeight)
                    .map(x=>[x.dataset.act||'',Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)])})""")
            assert out["screen"]<=out["w"]+1 and out["scroll"] <= out["pane"]+1, out
            assert all(min(w,h)>=43 for a,w,h in out["buttons"] if a.startswith(("rootsSlot:","rootsTier:","rootsClaim"))),out
        def start(i, id):
            tap("nextRoom")
            assert p.evaluate("([i,id])=>s.run?.id===id&&s.run.room===i&&!!s.fight",[i,id])
        def force_end():
            # Use only synthetic combat prep; still invoke actual attack, RNG and win/loot code.
            p.evaluate("""()=>{s.hp=G.maxHp(s);s.fight.hp=1;s.fight.heroNext=.25;
                s.fight.enemyNext=250;s.fight.bossNext=250;
                window.qaTick();render()}""")
            assert p.evaluate("!s.fight && JSON.parse(localStorage.getItem(KEY)).fight===null")
        def no_mode():
            assert not p.locator(".combat-panel [data-roots-mod]").count()
        # Recommendation is useful to a brand-new player but not an unannounced entry gate.
        panel()
        assert p.evaluate("s.lv===1")
        recommendation=p.locator(".roots-recommendation")
        assert ("с ур. 5" if lang=="ru" else "Lv. 5+") in recommendation.inner_text()
        assert action("dungeon:roots").is_enabled(), "recommendation must not raise the level-1 entry gate"
        close()
        seed(10)
        panel()
        dims(".info-sheet")
        dims(".roots-preview")
        labels=p.locator(".info-sheet").inner_text().lower()
        assert all(word in labels for word in (["броня","ярость"] if lang=="ru" else ["armor","rage"])),labels
        assert action("rootsTier:2").is_disabled(), "tier 2 before first clear"
        assert GEAR_RE.search(labels), labels
        tap("rootsSlot:ring")
        assert action("rootsSlot:ring").get_attribute("aria-pressed")=="true"
        reload()
        panel()
        assert action("rootsSlot:ring").get_attribute("aria-pressed")=="true", "slot survives reload"
        before=slot_relics()
        tap("dungeon:roots")
        assert not any(x.is_enabled() for x in p.locator(",".join(SELECTORS)).all() if x.is_visible()),"choice must lock during run"
        assert p.evaluate("!G.Roots.select(s,'slot','belt') && s.run.roots.slot==='ring'"), "run captured selected slot"
        start(0,"roots")
        first=p.locator('.combat-panel [data-roots-mod="bark"]').first
        assert first.is_visible(), "first room bark"
        dims(".combat-panel")
        dims(".roots-status")
        p.evaluate("""()=>{s.fight.heroNext=.25;s.fight.enemyNext=250;G.tick(s,()=>.79,.25);render()}""")
        assert first.is_visible() and p.evaluate("s.fight.rootsLayers===2"), "one direct hit strips one layer"
        reload(save_fixture=True)
        assert p.evaluate("s.run.roots.slot==='ring' && s.fight.rootsLayers===2"), "in-flight layer and slot persist"
        assert first.is_visible()
        tap("retreat")
        tap("safeConfirm:accept")
        assert not p.evaluate("s.run || s.fight")
        assert not p.evaluate("s.clears.roots")
        assert slot_relics()==before, "retreat cannot grant selected reward"
        panel()
        assert action("rootsTier:2").is_disabled()
        tap("dungeon:roots")
        start(0,"roots")
        force_end()
        assert not new_slot(before,slot_relics(),"ring"),"no guaranteed slot before last room"
        start(1,"roots")
        second=p.locator('.combat-panel [data-roots-mod="rage"]').first
        assert p.evaluate("G.Roots.modifier(s)==='rage' && !G.Roots.enraged(s)"),"rage must start inactive"
        p.evaluate("""()=>{s.fight.hp=Math.floor(s.fight.maxHp*.25);s.fight.enemyNext=.25;
           s.fight.heroNext=100;G.tick(s,()=>.79,.25);render()}""")
        assert p.evaluate("G.Roots.enraged(s)") and second.is_visible(),"second-room mode activates with low HP"
        force_end()
        start(2,"roots")
        no_mode()
        # This is the actual page-resume bootstrap for existing installs, not select-menu routing.
        reload()
        assert p.evaluate("s.run?.room===2 && !!s.fight && worldPage==='dungeon'")
        force_end()
        assert p.evaluate("s.clears.roots===1&&!s.run"),"full clear counted once"
        active_reward=p.locator("[data-roots-reward]").first
        assert active_reward.is_visible(),"selected reward marked separately"
        dims("[data-roots-reward]")
        won=slot_relics()
        assert len(new_slot(before,won,"ring"))==1,(before,won)
        reload()
        assert slot_relics()==won and p.evaluate("s.clears.roots===1"),"no duplication after reload"
        panel()
        assert action("rootsTier:2").is_enabled()
        close()
        seed(9)
        panel()
        assert action("rootsTier:2").is_disabled(), "tier 2 requires both clear and level"
        close()
        seed(10)
        panel()
        assert action("rootsTier:2").is_enabled()
        tap("rootsTier:2")
        assert action("rootsTier:2").get_attribute("aria-pressed")=="true"
        assert ("улучши экипировку" if lang=="ru" else "upgrade gear") in recommendation.inner_text()
        reload()
        panel()
        assert action("rootsTier:2").get_attribute("aria-pressed")=="true"
        tap("rootsSlot:belt")
        tap("dungeon:roots")
        start(0,"roots")
        assert p.evaluate("s.run.roots.tier===2 && s.fight.maxHp>G.enemies.find(e=>e.id===s.fight.id).hp")
        tap("retreat")
        tap("safeConfirm:accept")
        assert slot_relics()==won and p.evaluate("s.clears.roots===1"),"tier 2 retreat cannot grant another award"
        if width==393 and lang=="ru":
            # Make the bag full without touching a real user save. The pilot has its own persistent reserve.
            p.evaluate("""()=>{while(s.owned.length<G.ITEM_LIMIT){
              if(!G.grantGear(s,'robe'))throw Error('bag fixture');}render();if(!save())throw Error('save fixture')}""")
            panel()
            assert action("rootsTier:2").get_attribute("aria-pressed")=="true"
            assert action("rootsSlot:belt").get_attribute("aria-pressed")=="true"
            tap("dungeon:roots")
            for i in range(3):
                start(i,"roots")
                force_end()
            assert p.evaluate("s.clears.roots===2 && s.rootsPrize?.slot==='belt' && s.rootsPrize?.tier===2")
            prize=p.evaluate("s.rootsPrize.model")
            assert p.evaluate("m=>G.Roots.models(2,'belt').includes(m)",prize)
            reload()
            assert p.evaluate("m=>s.rootsPrize?.model===m",prize)
            tap("world:dungeon")
            if not action("rootsClaim").is_visible():
                tap("infoOpen:dungeon/roots")
            assert action("rootsClaim").is_visible() and action("rootsClaim").is_disabled(), "full bag claim blocked"
            p.evaluate("""()=>{const id=s.owned.find(k=>G.gearModel(k)==='robe');if(!G.sellGear(s,id))throw Error('free slot');render()}""")
            full=slot_relics()
            tap("rootsClaim")
            claimed=slot_relics()
            assert len(new_slot(full,claimed,"belt"))==1 and p.evaluate("s.rootsPrize===undefined")
            reload()
            assert slot_relics()==claimed and p.evaluate("s.rootsPrize===undefined && s.clears.roots===2")
            won=claimed
            print(f"PASS {engine} full inventory: tier-2 belt reserve survived reload; one claim after freeing a slot",flush=True)
        p.evaluate("s.bosses.push('warden');render()")
        panel("ash",True)
        dims(".info-sheet")
        assert not p.locator(",".join(".info-sheet "+sel for sel in SELECTORS)).count()
        tap("dungeon:ash")
        start(0,"ash")
        no_mode()
        tap("retreat")
        tap("safeConfirm:accept")
        assert slot_relics()==won
        assert not errs,errs
        print(f"PASS {engine} {width}px {lang}: catalog→roots, effects, tier gates, persisted/locked slot, retreat, award once, ordinary dungeon and no overflow",flush=True)

try:
    with sync_playwright() as pw:
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            executable=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":executable} if executable else {})) as browser:
                for width,lang in MATRIX:
                    scenario(browser,pw,engine,int(width),lang)
finally:
    server.shutdown()
