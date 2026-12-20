"""Exercise gear, reforging and wings at narrow mobile viewport widths."""
import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_DIST", "dist")).resolve()
if not (root / "index.html").exists(): raise SystemExit("Run npm run build")
baseline = os.getenv("BASELINE_SPLIT") == "1"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
cases = [(393,"ru")] if baseline else [(320,"ru"), (393,"ru"), (430,"en")]
size = """row=>{
 const [label,value]=row.children, a=label.getBoundingClientRect(),b=value.getBoundingClientRect(),r=row.getBoundingClientRect();
 return {row:r.width,label:a.width,labelHeight:a.height,value:b.width,separate:(b.top>=a.bottom-1),inside:b.right<=r.right+1&&a.left>=r.left-1,overflow:row.scrollWidth-row.clientWidth};
}"""

try:
    with sync_playwright() as pw:
        for engine in os.getenv("ENGINES", "chromium,webkit").split(","):
            path = os.getenv("CHROME" if engine == "chromium" else "WEBKIT")
            with getattr(pw, engine).launch(**({"executable_path":path} if path else {})) as browser:
                for width, lang in cases:
                    with browser.new_context(**{**pw.devices["iPhone 13"],
                        "viewport":{"width":width,"height":852}, "service_workers":"block"}) as ctx:
                        p = ctx.new_page(); errors = []
                        p.on("pageerror", lambda e: errors.append(str(e)))
                        p.add_init_script("window.setInterval=()=>0; Math.random=()=>.5;")
                        p.goto(url)
                        p.locator("[data-los-language]").select_option(lang)
                        p.locator('[data-los-text="launch.enter"]').tap()
                        name = p.locator('#create input[name="name"]');name.fill("Item QA");name.press("Enter")
                        p.locator('nav [data-act="tab:hunt"]').wait_for()
                        gear, value, boots, helm, robe, wing, wing_expected, helm_expected, robe_expected = p.evaluate("""() => {
                            s.lv=150;s.gold=40000;s.powder=100;s.cubes=100;
                            const k=G.grantGear(s,'art_a01_weapon_01'),a=s.items[k],g=G.gearFor(k);
                            a.rarity=1;a.affix='plain';a.mastery={};a.temper=0;a.lines=[{key:'crit',roll:80}];
                            if(!G.Loot32.valid(a,g))throw Error('invalid fixture');
                            const boots=G.grantGear(s,'art_a01_feet_01'),b=s.items[boots],bg=G.gearFor(boots);
                            Object.assign(b,{rarity:3,affix:'plain',mastery:{},temper:0,lines:[{key:'heal',roll:61},{key:'hpPct',roll:78},{key:'evasion',roll:73}]});
                            if(!G.Loot32.valid(b,bg)||G.Loot32.value(b,bg,b.lines[2],2)!==.33||!G.equip(s,boots))throw Error('invalid boots fixture');
                            const add=(model,key)=>{const id=G.grantGear(s,model),a=s.items[id],g=G.gearFor(id);
                              Object.assign(a,{rarity:1,affix:'plain',mastery:{},temper:0,lines:[{key,roll:80}]});
                              if(!G.Loot32.valid(a,g))throw Error(model+' invalid fixture');
                              return [id,'+'+infoNum(G.Loot32.value(a,g,a.lines[0],0))+'%'];
                            };
                            const [helm,helmValue]=add('helm2','crit'),[robe,robeValue]=add('robe2','critMult');
                            const m=Object.values(G.Echo.catalog).find(x=>x.slot==='wing'&&x.stats.crit>0);
                            const id='x'+s.echo.seq++;s.echo.items[id]={model:m.id,effects:[],locked:false,stored:false};
                            return [k,'+'+infoNum(G.Loot32.value(a,g,a.lines[0],0))+'%',boots,helm,robe,id,'+'+infoNum(G.Echo.wingBonuses(s,m.id).crit)+'%',helmValue,robeValue];
                        }""")
                        def tap(action):
                            p.locator(f'[data-act="{action}"]').first.tap()
                        tap("tab:inventory");tap("invOpen:"+gear)
                        sheet=p.locator(".inv-sheet")
                        assert ("Клинок пилигрима" if lang=="ru" else "Blade of the Pilgrim") in sheet.inner_text()
                        row=sheet.locator(".item-property-row").first
                        bounds=row.evaluate(size)
                        if baseline:
                            assert not bounds["separate"] and bounds["label"]<bounds["row"]*.35,bounds
                            print(f"BASELINE {engine} {width}px {lang}: squeezed label",bounds,flush=True)
                            continue
                        assert row.locator("b").inner_text()==value
                        assert bounds["inside"] and bounds["overflow"]<=1,bounds
                        limit_copy="без учёта общего лимита" if lang=="ru" else "before the global cap"
                        assert limit_copy not in row.inner_text()
                        assert ("Диапазон" if lang=="ru" else "Range") in row.locator("small").inner_text()
                        tap("forge:"+gear);tap("forgeMode:reforge")
                        # Exercise the original reforge dialog and its shared affix row with a legal UI fixture.
                        p.evaluate("""(k)=>{s.items[k].temper=1;s.items[k].proposal=[{key:'crit',roll:90}];if(!G.Loot32.valid(s.items[k],G.gearFor(k)))throw Error('invalid proposal');render()}""",gear)
                        proposal=sheet.locator(".item-property-row").first
                        assert proposal.evaluate(size)["inside"], proposal.evaluate(size)
                        assert proposal.locator("b").inner_text().startswith("+") and limit_copy not in proposal.inner_text()
                        sheet.locator(".sheet-close").tap();tap("invOpen:"+boots)
                        evasion=sheet.locator(".item-property-row").filter(has_text="Уклонение" if lang=="ru" else "Evasion")
                        assert evasion.locator("b").inner_text()==("+0,33%" if lang=="ru" else "+0.33%")
                        assert evasion.evaluate(size)["inside"]
                        for item,expected in [(helm,helm_expected),(robe,robe_expected)]:
                            sheet.locator(".sheet-close").tap();tap("invOpen:"+item)
                            row=sheet.locator(".item-property-row").first
                            assert row.locator("b").inner_text()==expected
                            assert row.evaluate(size)["inside"] and "Напр." not in row.inner_text() and "Example:" not in row.inner_text()
                        sheet.locator(".sheet-close").tap();tap("invpage:echo");tap("echoMode:wing");tap("echoPick:"+wing)
                        wing_row=p.locator(".echo-detail .echo-pairs .info-row").filter(has_text="Шанс крита" if lang=="ru" else "Critical chance")
                        assert wing_row.locator("b").inner_text()==wing_expected
                        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1") and not errors,errors
                        print(f"PASS {engine} {width}px {lang}: direct item, forge and wing bonuses without made-up totals",flush=True)
finally:
    server.shutdown()
