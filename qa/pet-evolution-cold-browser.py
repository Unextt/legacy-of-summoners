"""Real 393px page, existing Pet button, persisted in-progress combat, fresh page."""
import argparse
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument("--chromium",default=os.getenv("CHROMIUM_PATH","/tmp/chromium"))
args=parser.parse_args()
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(("127.0.0.1",0),Quiet) as server:
    server.handle_error=lambda *args:None
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/summoners-v010c-demo.html"
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.chromium,args=["--no-sandbox"])
        def scenario(species,reload):
            ctx=browser.new_context(viewport={"width":393,"height":852},is_mobile=True,has_touch=True,service_workers="block")
            page=ctx.new_page()
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            page.add_init_script("window.setInterval=()=>0;Math.random=()=>.37;Date.now=()=>1797680000000;")
            page.goto(url)
            page.evaluate("""species=>{
                s=G.fresh('Pet evo QA','wild');
                s.lv=150;s.jlv=50;s.path='summoner';s.spec='beast';
                s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
                const id=G.grantPet(s,species);
                Object.assign(s.pets[id],{stage:3,lv:150,jp:77,over:25,plus:3,favorite:true,training:{power:2,skill:3,unity:4},gear:{weapon:2,armor:4}});
                s.echo.rng=12345;G.Echo.changeQuality(s,id,2);G.assignPet(s,id,'active');
                s.hp=Math.floor(G.maxHp(s)*.7);s.mp=G.maxMp(s);s.petMode='manual';
                if(!G.start(s,species==='skel'?'starking':'eternalking'))throw Error('boss entry');
                Object.assign(s.fight,{heroNext:100,petNext:100,enemyNext:100,bossNext:100});
                G.vfxObserve(s);
                render();
                if(!save())throw Error('fixture save');
            }""",species)
            button=page.locator('button[data-act="petcast"]')
            button.wait_for()
            button.click()
            before=page.evaluate("""()=>({
                foe:s.fight.hp,hp:s.hp,mp:s.mp,cd:s.fight.petCd,elapsed:s.fight.elapsed,
                pet:s.pets[s.activePet],quality:s.echo.quality[s.activePet],save:!!localStorage.getItem(KEY)
            })""")
            assert before["save"] and before["cd"]>0
            if reload:
                page.reload()
                page.wait_for_function("typeof s!=='undefined'&&s?.name==='Pet evo QA'")
                after=page.evaluate("""()=>({
                    foe:s.fight.hp,hp:s.hp,mp:s.mp,cd:s.fight.petCd,elapsed:s.fight.elapsed,
                    pet:s.pets[s.activePet],quality:s.echo.quality[s.activePet],save:!!localStorage.getItem(KEY)
                })""")
                assert after==before,(species,before,after)
            result=page.evaluate("""species=>{
               G.vfxObserve(s);G.vfxDrain(s);
               if(species==='skel'){
                 // Let the owned shield expire without a first hit. Then receive one real ordinary hit.
                 G.tick(s,()=>.37,5.25);
                 s.fight.enemyNext=0.25;
                 G.tick(s,()=>.37,.25);
               }else G.tick(s,()=>.37,1);
               return {foe:s.fight.hp,hero:s.hp,cd:s.fight.petCd,
                  effects:G.vfxDrain(s).filter(e=>e.type==='evolution').map(e=>[e.effect,e.amount])};
            }""",species)
            assert not errors,errors
            ctx.close()
            return result
        evidence={}
        for species in ["cerberus","skel"]:
            control=scenario(species,False);cold=scenario(species,True)
            assert control==cold,(species,control,cold)
            assert len(control["effects"])==({"cerberus":2,"skel":1}[species]),(species,control)
            evidence[species]=cold
        print(json.dumps(evidence,ensure_ascii=False))
        browser.close()
        server.shutdown()
