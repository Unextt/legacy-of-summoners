"""Run from the root of a built checkout (CHROMIUM=/path/to/chromium or WEBKIT=/path/to/pw_run.sh).
Profile setup is synthetic; load, controls, confirmation, evolution, and save use the actual game.
Add --expect-engine when validating the integrated evolution combat module.
"""
import contextlib
import json
import os
import sys
import threading
from functools import partial
from http.server import BaseHTTPRequestHandler, SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import check_output

from playwright.sync_api import sync_playwright


@contextlib.contextmanager
def serve(handler):
    server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield server.server_port
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def iframe_host(game_url):
    class Embedded(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_GET(self):
            body = ('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'
                    '<style>body{margin:0}iframe{display:block;width:100vw;height:100dvh;border:0}</style>'
                    '<iframe title="Game" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads" '
                    f'src="{game_url}"></iframe>').encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
    return Embedded


PROFILE = '''import {Game as G} from './src/core/game.mjs';
const s=G.fresh('Pet UI QA','wild');s.lv=150;s.jlv=50;s.path='summoner';s.spec='beast';
for(const species of Object.keys(G.pets))G.grantPet(s,species);
const identity=G.grantPet(s,'wolf');
Object.assign(s.pets[identity],{lv:55,jp:18,plus:2,favorite:true});s.pets[identity].gear.weapon=1;
G.assignPet(s,identity,'active');s.hp=G.maxHp(s);s.mp=G.maxMp(s);G.checkpoint(s,Date.now());
console.log(JSON.stringify({profile:s,identity}));'''


MATRIX = r'''el=>{
  const actualProfile=s,initialSelection=petSelected, before=JSON.stringify(s),faults=[];
  const v=el.querySelector('.ui3-evolution'), holder=v.parentNode, width=innerWidth;
  let scans=0;
  try{
    const specimen=G.load(before);
    s=specimen;
    for(const id of Object.keys(s.pets)){
      const p=s.pets[id],species=G.petSpecies(s,id);
      if(id!==species)continue; // extra duplicate is exercised through the real action below
      for(const stage of [1,2,3]){
        Object.assign(p,{stage,lv:stage===1?49:stage===2?100:150});petSelected=id;
        holder.innerHTML=petEvolutionView(id);
        const node=holder.querySelector('section'), li=[...node.querySelectorAll('li')];
        const facts={species,stage,width};
        if(li.length!==3||!li.every(row=>row.dataset.evoStage&&row.textContent.trim().length>20))faults.push(['missing detail',facts]);
        if(node.querySelector('[aria-current=step]')?.dataset.evoStage!==String(stage)||node.querySelectorAll('[aria-current=step]').length!==1)faults.push(['stage',facts]);
        if(node.querySelector('button[data-act^="petEvolve:"]')?.disabled!==(stage<3?stage===1:undefined))faults.push(['availability',facts]);
        for(const row of [node,...node.querySelectorAll('li,li>div,.ui3-evolution-action,button')]){
          if(row.scrollWidth>row.clientWidth+1&&row.clientWidth>0)faults.push(['horizontal overflow',facts,row.className,row.clientWidth,row.scrollWidth]);
        }
        if(LosI18n.language==='en'){
          const cyr=/\p{Script=Cyrillic}/u;
          if(cyr.test(node.innerText))faults.push(['Russian text',facts,node.innerText]);
          for(const row of [node,...node.querySelectorAll('*')]){
            for(const a of ['aria-label','alt','title','placeholder','aria-description'])if(cyr.test(row.getAttribute(a)||''))faults.push(['Russian attribute',facts,a,row.getAttribute(a)]);
            for(const k of ['::before','::after','::marker'])if(cyr.test(getComputedStyle(row,k).content))faults.push(['Russian generated text',facts,k]);
          }
        }
        scans++;
      }
    }
  }finally{s=actualProfile;petSelected=initialSelection;render();}
  return {scans,faults};
}'''


def capture(browser, device, url, data, width, language, evolution_engine):
    context = browser.new_context(**{**device,'viewport':{'width':width,'height':750},'locale':language,'service_workers':'block'})
    seed = json.dumps(data['profile'],ensure_ascii=False)
    context.add_init_script('''(() => {
      if (self!==top && !localStorage.getItem('legacy-summoners-v014')) localStorage.setItem('legacy-summoners-v014', '''+json.dumps(seed)+''');
      window.setInterval=()=>0;
    })();''')
    page = context.new_page()
    page.set_default_timeout(10000)
    errors=[]
    dialogs=[]
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda dialog: (dialogs.append(dialog.message), dialog.dismiss()))
    page.goto(url)
    frame=page.frame_locator('iframe');app=frame.locator('#app')
    act=lambda key:frame.locator(f'[data-act="{key}"]:visible').first
    act('tab:pets').tap();act('p24:pane:growth').tap()
    assert app.evaluate('()=>LosI18n.language')==language
    assert app.evaluate('()=>Boolean(G.petEvolutionCanAfford)')==evolution_engine
    report=app.evaluate(MATRIX)
    assert report=={'scans':84,'faults':[]},report

    duplicate = data['identity']
    evolve = act('petEvolve:'+duplicate)
    assert evolve.is_enabled()
    assert '55 / 50' in frame.locator('.ui3-evolution-action').inner_text()
    assert '60 → 115' in frame.locator('.ui3-evolution-action').inner_text()
    def pet():
        return app.evaluate('(el,id)=>s.pets[id]',duplicate)
    initial=pet();evolve.tap();dialog=frame.locator('[data-safe-confirm=petEvolve]')
    assert dialog.is_visible() and 'I → II' in dialog.inner_text() and '+5 JP' in dialog.inner_text()
    dialog.locator('.safe-confirm-actions [data-act="safeConfirm:cancel"]').tap()
    assert pet()==initial
    evolve.tap();dialog.locator('[data-act="safeConfirm:accept"]').tap()
    expected={**initial,'stage':2,'jp':23,'over':5}
    assert pet()==expected,pet()
    assert frame.locator('[data-evo-stage="2"]').get_attribute('aria-current')=='step'
    page.reload();act('tab:pets').tap();act('p24:pane:growth').tap()
    assert pet()==expected
    assert '55 / 100' in frame.locator('.ui3-evolution-action').inner_text()
    assert evolve.is_disabled()

    app.evaluate('''(el,id)=>{Object.assign(s.pets[id],{stage:1,lv:5,legacyProgress:true});render()}''',duplicate)
    assert evolve.is_enabled()
    assert '5 / 5' in frame.locator('.ui3-evolution-action').inner_text()
    assert '6 → 12' in frame.locator('.ui3-evolution-action').inner_text()
    app.evaluate('''(el,id)=>{Object.assign(s.pets[id],{stage:2,lv:10});render()}''',duplicate)
    assert '10 / 10' in frame.locator('.ui3-evolution-action').inner_text()
    assert '12 → 150' in frame.locator('.ui3-evolution-action').inner_text()
    assert evolve.is_enabled()
    # Existing book detail is available through the normal controls, including read-only preview.
    act('infoOpen:petbook').tap()
    frame.locator('.petbook-open:visible').first.tap()
    preview=frame.locator('.pet-evo-book:visible').first
    preview.locator('summary').tap()
    assert preview.locator('[data-evo-stage]').count()==3
    assert not preview.locator('[aria-current=step]').count()
    if evolution_engine:
        app.evaluate('''()=>{
            infoStack=[];tab='hunt';worldPage='field';s.run=null;s.fight=null;s.auto=false;
            s.activePet='glyph';s.petMode='manual';s.pets.glyph.stage=3;s.pets.glyph.lv=100;
            s.skill.bolt=Math.max(1,s.skill.bolt);s.mp=G.maxMp(s);s.hp=G.maxHp(s);render();
        }''')
        act('enemyPick:wolf').tap()
        act('fight:wolf').tap()
        app.evaluate('''()=>{s.fight.hp=s.fight.maxHp=1000000;render()}''')
        assert frame.locator('[data-act="petcast"]:visible').count()==1
        act('petcast').tap()
        assert app.evaluate('''()=>{
            const cost=G.skillMp(s,'bolt');s.mp=cost-1;render();return G.petEvolutionCanAfford(s,cost)
        }''')
        bolt=act('cast:bolt');assert bolt.is_enabled()
        bolt.tap()
        cue=act('battleStatus:cue-evolution')
        expected='Эволюция: Рунный ток' if language=='ru' else 'Evolution: Rune Current'
        assert cue.get_attribute('aria-label')==expected
        assert app.evaluate('''()=>s.mp>=0&&(s.fight.cd.bolt>0||s.fight.casting?.key==='bolt')''')
    assert not dialogs and not errors,(dialogs,errors)
    context.close()
    print(f'{language} {width}px: 28 species at all 3 stages, legacy levels, duplicate ID, book preview and saved real evolution.',flush=True)


def main():
    data=json.loads(check_output(['node','--input-type=module','-e',PROFILE]).decode())
    with serve(partial(Quiet,directory=Path.cwd())) as child, serve(iframe_host(f'http://localhost:{child}/summoners-v010c-demo.html')) as outer, sync_playwright() as pw:
        if os.environ.get('WEBKIT'):
            browser=pw.webkit.launch(executable_path=os.environ['WEBKIT'])
        else:
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        try:
            for locale in ['ru','en']:
                for width in [320,393,430]:
                    capture(browser,pw.devices['iPhone 13'],f'http://127.0.0.1:{outer}/',data,width,locale,'--expect-engine' in sys.argv)
        finally:
            browser.close()


if __name__=='__main__':
    main()
