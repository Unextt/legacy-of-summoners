"""Exercise sale, bulk salvage and rift-exit confirmations in the game's real launcher.
CANDIDATE=. BASELINE=/path/to/old optional; CHROME=... PLAYWRIGHT_BROWSERS_PATH=... python qa/embedded-inventory-rift-confirm.py
"""
import functools, os, re, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def do_GET(self):
        if self.path != '/embed': return super().do_GET()
        html=b'<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{margin:0}iframe{width:100vw;height:100dvh;border:0}</style><iframe sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html"></iframe>'
        self.send_response(200)
        self.send_header('Content-type','text/html')
        self.end_headers()
        self.wfile.write(html)

def scenario(pw, browser, root, baseline, embedded, width, lang):
    host=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path(root).resolve())))
    threading.Thread(target=host.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{host.server_port}'
    try:
        with browser.new_context(**{**pw.devices['iPhone 13'],'viewport':{'width':width,'height':852},'service_workers':'block'}) as ctx:
            page=ctx.new_page()
            errors=[]; dialogs=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
            page.add_init_script('''(()=>{window.qaNative=[];const old=window.confirm.bind(window);window.confirm=m=>{const r=old(m);qaNative.push([m,r]);return r}})()''')
            page.goto(base+('/embed' if embedded else '/index.html'))
            screen=page.locator('iframe').content_frame if embedded else page
            screen.locator('[data-los-language]').select_option(lang)
            screen.locator('[data-los-text="launch.enter"]').click()
            screen.locator('#create input[name=name]').fill('Synthetic inventory')
            screen.locator('#create .primary').click()
            runtime=page.frame(url=re.compile('/summoners-v010c-demo.html')); assert runtime
            js=runtime.evaluate
            def button(key):
                prefix='.safe-confirm-actions ' if key.startswith('safeConfirm:') else '.inv-sheet-head ' if key=='invClose' else ''
                return screen.locator(f'{prefix}button[data-act="{key}"]').first
            def click(key): button(key).click(timeout=5500)
            def box(kind):
                q=screen.locator(f'[data-safe-confirm="{kind}"] [role=alertdialog]')
                assert q.is_visible() and q.get_attribute('aria-modal')=='true'
                assert js("document.activeElement?.dataset.act==='safeConfirm:cancel'")
                assert js('document.documentElement.scrollWidth<=innerWidth+1')
                assert min(q.locator('button').evaluate_all('a=>a.map(b=>b.getBoundingClientRect().height)'))>=43
                return q
            def items():
                return js('''()=>[s.gold,s.cubes,s.armorCubes,s.amber,[...s.owned],s.armor]''')
            def launch_rift():
                click('tab:hunt')
                stone=js("()=>{const x=G.Rifts.offer(s,'hunt',18,true);if(!x||!save())throw Error('rift fixture');render();return x.id}")
                click('world:rifts');click('riftPick:'+str(stone));click('riftEnter:'+str(stone))
                assert js('G.Rifts.active(s)')
                return stone
            click('tab:inventory')
            for action in ['sellGear','invSellMarked','invSalvageMarked']:
                fresh,equipped,favorite=js('''()=>{s=G.fresh('Synthetic inventory');s.lv=18;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
                  const x=G.grantGear(s,'robe',()=>.9,false),y=G.grantGear(s,'robe'),z=G.grantGear(s,'robe');
                  G.equip(s,y);G.setFavorite(s,z,true);if(!save())throw Error('fixture save');render();return [x,y,z]}''')
                if action=='sellGear':
                    for protected in [favorite,equipped]:
                        click('invOpen:'+protected);assert button('sellGear:'+protected).is_disabled();click('invClose')
                    click('invOpen:'+fresh)
                    key=action+':'+fresh
                    quote=js('id=>G.salePrice(s,id)',fresh)
                else:
                    click('invBulk'); click('invMarkAll'); key=action
                    assert js('([...invMarked]).length===1') and js('id=>invMarked.has(id)',fresh)
                    quote=js('id=>G.salePrice(s,id)' if action=='invSellMarked' else 'id=>G.salvageQuote(s,id)',fresh)
                before=items();click(key)
                if baseline and embedded:
                    assert js('qaNative.at(-1)[1]') is False and items()==before
                    click('invClose' if action=='sellGear' else 'invBulk')
                    # Remove only the artificial candidates; keep the other protection fixtures.
                    js('id=>{G.setFavorite(s,id,true);save();render()}',fresh)
                    continue
                if not baseline:
                    q=box('inventory'); assert items()==before
                    assert ('×'+str(quote['count']) if isinstance(quote,dict) else str(quote)) in q.inner_text()
                    click('safeConfirm:cancel');assert items()==before and not q.count()
                    assert js('document.activeElement?.dataset.act')==key
                    click(key);box('inventory');click('safeConfirm:accept');assert not q.count()
                after=items()
                assert fresh not in after[4] and {equipped,favorite}.issubset(after[4])
                assert js('id=>!JSON.parse(localStorage.getItem(KEY)).items[id]',fresh)
                if action=='invSalvageMarked':
                    index={'cubes':1,'armorCubes':2,'amber':3}[quote['mat']]
                    assert after[index]-before[index]==quote['count'] and after[0]==before[0]
                else: assert after[0]-before[0]==quote and after[1:4]==before[1:4]
            if not baseline:
                # Terms changing in the same profile or a different tab must not destroy items.
                special=js("()=>{const x=G.grantGear(s,'robe');save();render();return x}")
                click('invOpen:'+special);click('sellGear:'+special);q=box('inventory')
                js('id=>G.setFavorite(s,id,true)',special);click('safeConfirm:accept')
                assert js('id=>s.items[id]?.favorite',special) and not q.count()
                js('id=>{G.setFavorite(s,id,false);save();render()}',special)
                click('sellGear:'+special);q=box('inventory')
                js('id=>{s.items[id].plus=1}',special);click('safeConfirm:accept')
                assert js('id=>s.items[id]?.plus===1',special) and not q.count()
                if width==393 and embedded:
                    click('sellGear:'+special);box('inventory')
                    peer=ctx.new_page();peer.goto(base+'/index.html')
                    peer.evaluate("()=>{const key='legacy-summoners-v014',v=JSON.parse(localStorage.getItem(key));v.name='Newer tab';localStorage.setItem(key,JSON.stringify(v))}")
                    click('safeConfirm:accept')
                    assert js('id=>s.items[id]?.plus===1 && JSON.parse(localStorage.getItem(KEY)).items[id]!=null && JSON.parse(localStorage.getItem(KEY)).name===\'Newer tab\'',special)
                    assert js("message===safeConfirmText('transaction.failed')")
                    peer.close();runtime.goto(runtime.url)
                    screen.locator('nav [data-act="tab:inventory"]').wait_for()
            if screen.locator('.inv-sheet-head [data-act="invClose"]').count(): click('invClose')
            first=launch_rift()
            loss=js('s.rifts.losses');click('riftQuit')
            if baseline:
                assert js('qaNative.at(-1)[1]') is (not embedded)
                assert bool(js('G.Rifts.active(s)'))==embedded
            else:
                q=box('leaveRift'); assert ('камень' if lang=='ru' else 'stone') in q.inner_text() and js('s.rifts.losses')==loss
                click('safeConfirm:cancel');assert js('s.run.stone.id')==first
                click('riftNext');assert js('!!s.fight')
                click('riftQuit');q=box('leaveRift')
                # Typical live timers run; the rift must stop progressing under the dialog.
                clock=js('''()=>[s.fight.elapsed,s.hp,s.fight.hp,s.run.room]''')
                page.wait_for_timeout(900)
                assert js('''()=>[s.fight.elapsed,s.hp,s.fight.hp,s.run.room]''')==clock
                click('safeConfirm:cancel')
                runtime.wait_for_function(f'()=>s.fight?.elapsed>{clock[0]}',timeout=4000)
                click('riftQuit');q=box('leaveRift')
                click('safeConfirm:accept');assert not js('G.Rifts.active(s)||s.fight') and not q.count()
                assert js('s.rifts.losses')==loss+1 and not js('id=>s.rifts.stones.some(x=>x.id===id)',first)
                assert js("s.rifts.last.status==='Отступление' && JSON.parse(localStorage.getItem(KEY)).run===null")
                if width==393 and embedded:
                    # Same run doesn't get replaced/consumed if the profile was saved in a peer tab.
                    second=launch_rift();click('riftQuit');box('leaveRift')
                    peer=ctx.new_page();peer.goto(base+'/index.html')
                    peer.evaluate("()=>{const key='legacy-summoners-v014',v=JSON.parse(localStorage.getItem(key));v.name='New rift tab';localStorage.setItem(key,JSON.stringify(v))}")
                    click('safeConfirm:accept'); assert js("s.run.stone.id===JSON.parse(localStorage.getItem(KEY)).run.stone.id && JSON.parse(localStorage.getItem(KEY)).name==='New rift tab'") and js('s.run.stone.id')==second
                    assert js("message===safeConfirmText('transaction.failed')")
                    peer.close()
                assert not dialogs and not js('qaNative.length')
            if baseline and embedded: errors=[e for e in errors if 'allow-modals' not in e]
            assert not errors,errors
            print('PASS',browser.browser_type.name,'BASE' if baseline else 'FIX','iframe' if embedded else 'direct',width,lang,'sale/bulk sale/bulk salvage/rift exit',flush=True)
    finally: host.shutdown();host.server_close()

with sync_playwright() as pw:
    for engine in os.getenv('ENGINES','chromium,webkit').split(','):
        executable=os.getenv('CHROME' if engine=='chromium' else 'WEBKIT')
        with getattr(pw,engine).launch(**({'executable_path':executable} if executable else {})) as browser:
            if os.getenv('BASELINE'):
                for embedded in [True,False]: scenario(pw,browser,os.environ['BASELINE'],True,embedded,393,'ru')
            if os.getenv('CANDIDATE'):
                for width,lang in [(320,'en'),(393,'ru'),(430,'ru')]: scenario(pw,browser,os.environ['CANDIDATE'],False,True,width,lang)
                scenario(pw,browser,os.environ['CANDIDATE'],False,False,393,'ru')
