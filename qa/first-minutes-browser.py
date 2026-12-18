"""Packaged mobile launcher → rat → wolf → first boss goal, without seeded new profiles."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
assert (root / "index.html").exists(), "Run npm run build"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

def tap(p, action):
    p.locator(f'[data-act="{action}"]').first.tap()

def resolve_fight(p):
    for _ in range(120):
        if not p.evaluate("!!s.fight"): break
        skill = p.locator('[data-act="cast:bolt"]')
        if skill.is_enabled(): skill.tap()
        if p.evaluate("s.hp < 32 && s.potions > 0 && !s.fight?.potionCd"):
            tap(p, "potion")
        p.evaluate("()=>{G.tick(s,()=>.5,.75);render()}")
    assert not p.evaluate("!!s.fight"), "fight ended"

def verify(p, width, lang, race):
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("window.setInterval=()=>0; Math.random=()=>.5;")
    p.goto(url)
    p.locator("[data-los-language]").select_option(lang)
    p.locator('[data-los-text="launch.enter"]').tap()
    p.locator(f'#create input[name="race"][value="{race}"]').check()
    name = p.locator('#create input[name="name"]')
    name.fill("First Minutes QA")
    name.press("Enter")
    p.locator('.world-hunt').wait_for()
    assert p.evaluate("s.starterWolfPending&&s.kills===0&&!s.activePet")
    assert not p.locator(".starter-field-goal").count()
    tap(p, "fight:rat")
    hint, skill = p.locator("#battle-starter-help"), p.locator('[data-act="cast:bolt"]')
    assert ("Нажми" if lang == "ru" else "Tap") in hint.inner_text()
    assert skill.locator(".battle-starter-skill-name").is_visible()
    assert skill.locator(".battle-starter-skill-name").text_content() == p.evaluate("displaySkillName(s,'bolt')")
    assert "MP" in skill.locator(".battle-mp").text_content()
    assert skill.get_attribute("aria-describedby") == "battle-starter-help"
    assert p.evaluate("""()=>{
      const b=app.querySelector('.battle-starter-skill'),n=b.querySelector('.battle-starter-skill-name'),m=b.querySelector('.battle-mp');
      return document.documentElement.scrollWidth <= innerWidth+1&&b.getBoundingClientRect().height>=44&&n.scrollWidth<=n.clientWidth&&n.getBoundingClientRect().right<=m.getBoundingClientRect().left;
    }""")
    skill.tap()
    assert p.evaluate("s.fight.casting?.key==='bolt'&&s.fight.cd.bolt>0&&s.mp<G.maxMp(s)")
    p.evaluate("()=>{G.tick(s,()=>.5,.25);render()}")
    assert skill.is_disabled() and skill.locator(".battle-cd").count()
    assert p.locator('[data-act="retreat"]').is_enabled()
    resolve_fight(p)
    assert p.evaluate("s.kills===1&&s.starterWolfPending&&!s.activePet")
    goal=p.locator(".world-hunt .starter-field-goal")
    assert goal.is_visible() and ("спутника" if lang=="ru" else "companion") in goal.inner_text()
    tap(p, "rewardDismiss")
    assert goal.is_visible()
    assert p.evaluate("save()")
    p.reload()
    p.wait_for_selector(".world-hunt .starter-field-goal")
    tap(p, "enemyPick:wolf")
    assert not goal.count()
    assert p.locator(".world-target .starter-wolf-hint").is_visible()
    assert p.locator('[data-act="fight:wolf"]').is_enabled()
    p.evaluate("()=>{G.tick(s,()=>.5,60);render()}")
    tap(p, "fight:wolf")
    assert not hint.count()
    assert not skill.locator(".battle-starter-skill-name").count()
    resolve_fight(p)
    assert p.evaluate("s.kills===2&&s.activePet==='wolf'&&!s.starterWolfPending")
    guard=p.locator("#loot-panel .starter-field-goal")
    assert guard.is_visible() and "5" in guard.inner_text()
    assert ("страж" if lang=="ru" else "Guardian") in guard.inner_text()
    continued=p.locator(".starter-guard-goal")
    assert not continued.count(), "the active loot panel already tells the player about the Guardian"
    p.evaluate("()=>{s.rewardMeta.notify='off';render()}")
    assert not guard.count() and continued.is_visible()
    p.evaluate("()=>{s.rewardMeta.notify='all';render()}")
    tap(p, "rewardDismiss")
    assert continued.is_visible() and not guard.count()
    p.evaluate("()=>{s.starterWolfPending=true;render()}")
    assert p.locator(".world-hunt .starter-field-goal").count()==1, "an independently tamed wolf isn't an unfinished objective"
    p.evaluate("()=>{delete s.starterWolfPending;render()}")
    assert p.evaluate("save()")
    p.reload()
    p.wait_for_selector(".starter-guard-goal")
    assert p.evaluate("s.lv<5&&document.documentElement.scrollWidth<=innerWidth+1")
    p.evaluate("()=>{s.guardRetryAdvice='visible';render()}")
    assert p.locator(".guard-retry-advice").is_visible() and not continued.count()
    p.evaluate("()=>{delete s.guardRetryAdvice;s.lv=10;render()}")
    assert not continued.count(), "veteran same wolf is not an onboarding recipient"
    p.evaluate("()=>{s.lv=2;render()}")
    tap(p, "tab:inventory")
    assert not continued.count()
    tap(p, "tab:hunt")
    continued.locator('[data-act="enemyPick:guard"]').tap()
    assert p.evaluate("enemySelected==='guard'&&!s.fight")
    tap(p, "fight:guard")
    assert not continued.count() and p.evaluate("s.fight.id==='guard'&&s.lv<5")
    # Start with the real world action. Control boss HP to check the victory predicate, not balance.
    p.evaluate("()=>{s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=30;G.tick(s,()=>.5,.25);render()}")
    assert p.evaluate("!s.fight&&s.bosses.includes('guard')") and not continued.count()
    # Same entry and buttons with pre-feature V9 shape; never infer eligibility from kills/hero level.
    p.evaluate("""()=>{s=G.load(JSON.stringify(G.fresh('Pre-feature QA')));enemySelected='rat';render()}""")
    tap(p, "fight:rat")
    assert not hint.count() and not skill.locator(".battle-starter-skill-name").count()
    resolve_fight(p)
    assert not p.locator(".starter-field-goal").count()
    assert not errors, errors
    print(f"PASS {width}px {lang} {race}: real name/skill/cooldown, rat→wolf→Guardian, reload, legacy control", flush=True)

try:
    with sync_playwright() as pw:
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            options = {"executable_path": os.environ["CHROME"]} if engine == "chromium" and os.getenv("CHROME") else {}
            with getattr(pw, engine).launch(**options) as browser:
                for width, lang, race in [(320, "ru","shadow"), (393, "ru","wild"), (430, "en","dawn")]:
                    if os.getenv("ONLY_WIDTH") and width!=int(os.environ["ONLY_WIDTH"]): continue
                    with browser.new_context(**{**pw.devices["iPhone 13"],
                        "viewport":{"width":width,"height":852}, "service_workers":"block"}) as ctx:
                        verify(ctx.new_page(), width, lang, race)
finally:
    server.shutdown()
