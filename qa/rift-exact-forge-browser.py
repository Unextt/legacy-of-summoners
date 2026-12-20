"""Normal Inventory -> Forge route, real storage, synthetic hero only."""
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
with ThreadingHTTPServer(("127.0.0.1",0),Quiet) as server:
    server.handle_error=lambda *args:None
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/summoners-v010c-demo.html"
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox"])
        evidence=[]
        for width,lang in [(320,"ru"),(393,"en")]:
            ctx=browser.new_context(viewport={'width':width,'height':844},has_touch=True,is_mobile=True,service_workers='block',locale=lang)
            p=ctx.new_page()
            errors=[]
            p.on("pageerror",lambda e: errors.append(str(e)))
            p.add_init_script("window.setInterval=()=>0;Date.now=()=>1797760800000;")
            p.goto(url)
            id=p.evaluate("""lang=>{
                LosI18n.setLanguage(lang);
                s=G.fresh('Exact Rift UI');Object.assign(s,{lv:150,gold:10000,cubes:30,armorCubes:30});
                s.rifts.legendMarks=4;
                const id=G.grantGear(s,'void_blade'),g=G.gearFor(id),a=s.items[id];
                Object.assign(a,{rarity:4,favorite:true,plus:12,grade:4,stones:['ruby']});
                G.Loot32.seedItem(a,g,'exact UI');
                s.hp=G.maxHp(s);s.mp=G.maxMp(s);render();
                if(!save())throw Error('preview save');
                return id;
            }""",lang)
            def tap(act):
                p.locator(('.safe-confirm-actions ' if act.startswith('safeConfirm:') else '')+'[data-act="'+act+'"]').first.tap(timeout=6500)
            def open_forge(pending=False):
                tap('tab:inventory');tap('invOpen:'+id);tap('forge:'+id)
                if not pending:tap('forgeMode:reforge');tap('lootForge:line:2');tap('lootForge:mode:exact')
            def inspect():
                return p.evaluate("""id=>{
                    const a=s.items[id],stored=JSON.parse(localStorage.getItem(KEY));
                    const b=app.querySelector('.inv-sheet-body');
                    return {gold:s.gold,cubes:s.cubes,marks:s.rifts.legendMarks,item:a,stored:stored.items[id],
                        storedMarks:stored.rifts.legendMarks,overflow:b&&b.scrollWidth>b.clientWidth+1};
                }""",id)
            def choose():
                tap('lootForge:line:2')
                dropdown=p.locator('select[data-loot-exact]')
                options=dropdown.locator('option[value]:not([value=""])')
                key=options.first.get_attribute("value")
                dropdown.select_option(key)
                return key
            open_forge()
            start=inspect();assert not start["overflow"]
            chosen=choose();assert chosen not in [x["key"] for x in start["item"]["lines"]]
            tap('lootForge:offer')
            dialog=p.locator('[data-safe-confirm="riftExact"]')
            assert dialog.count()==1 and ("оплата не возвращается" if lang=="ru" else "does not refund") in dialog.inner_text()
            tap('safeConfirm:cancel');assert inspect()==start
            tap('lootForge:offer'); tap('safeConfirm:accept')
            paid=inspect()
            assert paid["marks"]==paid["storedMarks"]==2
            assert paid["cubes"]==start["cubes"]-1 and paid["gold"]<start["gold"]
            assert paid["item"]==paid["stored"] and paid["item"]["proposal"][2]["key"]==chosen
            assert [x for i,x in enumerate(paid["item"]["proposal"]) if i!=2]==[x for i,x in enumerate(start["item"]["lines"]) if i!=2]
            p.reload();p.wait_for_function("s?.name==='Exact Rift UI'")
            open_forge(pending=True)
            assert inspect()==paid
            assert p.locator('[data-act="lootForge:offer"]').count()==0
            tap('lootForge:keep')
            declined=inspect()
            assert declined["marks"]==2 and declined["gold"]==paid["gold"] and declined["cubes"]==paid["cubes"]
            assert "proposal" not in declined["item"] and declined["item"]["lines"]==start["item"]["lines"]
            tap('lootForge:mode:exact')
            assert choose()==chosen;tap('lootForge:offer');tap('safeConfirm:accept');tap('lootForge:take')
            final=inspect()
            assert final["marks"]==final["storedMarks"]==0 and final["gold"]<paid["gold"] and final["cubes"]==paid["cubes"]-1
            assert final["item"]==final["stored"] and final["item"]["lines"][2]["key"]==chosen
            assert final["item"]["temper"]==2 and final["item"]["favorite"] and final["item"]["plus"]==12
            assert not errors,errors
            evidence.append({'width':width,'locale':lang,'gold':[start['gold'],paid['gold'],final['gold']],
                             'marks':[4,2,0],'cubes':[start['cubes'],paid['cubes'],final['cubes']],
                             'pending_identical_after_cold_reload':True})
            ctx.close()
        browser.close()
        print(json.dumps(evidence,ensure_ascii=False))
        server.shutdown()
