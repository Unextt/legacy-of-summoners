"""Independent Yandex save acceptance for entrypoint of built ZIP; fake SDK only.
Usage: python qa/yandex-save-isolation-browser.py /path/to/lab.zip
CHROME, WEBKIT optional engine executables; ENGINES=chromium,webkit.
"""
import contextlib
import base64
import gzip
import hashlib
import json
import mimetypes
import os
import sys
import threading
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright

CLOUD="losCatalogSaveV1"
GUEST="los-catalog-save-v1/guest"
ACCT="los-catalog-save-v1/account/"
STANDALONE="legacy-summoners-v014"
STANDALONE_MARKER="separate-PWA-do-not-touch"

MOCK=r"""
(() => {
  const box=sessionStorage,key='test-sdk/cloud-fixture-v2';
  const fallback={id:null,authTarget:'A',records:{},readOverrides:{},readErrors:{},writeError:false,trace:[]};
  const get=()=>JSON.parse(box.getItem(key)||JSON.stringify(fallback));
  const set=x=>box.setItem(key,JSON.stringify(x));
  const mutate=f=>{const x=get();f(x);set(x);return x};
  const log=(kind,args={})=>mutate(x=>x.trace.push({kind,...args}));
  window.qaSet=patch=>mutate(x=>Object.assign(x,patch));
  window.qaSnapshot=get;
  const actualStorage=window.qaNativeStorage||window.localStorage;
  function makePlayer(id) {
    return {
     isAuthorized:()=>id!==null,
     getUniqueID:()=>id??'guest-opaque',
     getData:async keys=>{
       const snap=get();
       log('read',{id,actual:snap.id,keys:keys||null});
       if(id===null||snap.readErrors[id])throw Error('test cloud unavailable');
       if(Object.hasOwn(snap.readOverrides,id))return snap.readOverrides[id];
       const obj=structuredClone(snap.records[id]||{});
       return keys?Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]])):obj;
     },
     setData:async (value,flush=false)=>{
       let current=get();log('write',{id,actual:current.id,flush,value});
       while(current.holdWrite){await new Promise(r=>setTimeout(r,25));current=get()}
       if(id===null||current.writeError)throw Error('test write refused');
       if(current.id===null)throw Error('test account disappeared');
       if(new TextEncoder().encode(JSON.stringify(value)).length>200000)throw Error('test data quota');
       // Intentionally route writes to current platform account, not to an old acquired ID.
       // A correctly guarded adapter must not attempt a stale write in this adverse case.
       mutate(x=>x.records[current.id]={...x.records[current.id],...structuredClone(value)});
     }
    };
  }
  window.YaGames={init:async()=>{
    log('init');
    if(get().initError)throw Error('test SDK unavailable');
    return {
      getPlayer:async function(){const snap=get();log('player',{id:snap.id});return makePlayer(snap.id)},
      getStorage:async()=>actualStorage,
      isAvailableMethod:async()=>true,
      environment:{i18n:{lang:'ru',tld:'ru'},app:{id:'qa-only'},browser:{lang:'ru'}},
      auth:{openAuthDialog:async()=>{
        const snap=get();log('auth');
        if(snap.authError)throw Error('test sign-in dismissed');
        mutate(x=>x.id=snap.authTarget);
      }},
      on:()=>{},off:()=>{},
      features:{
        LoadingAPI:{ready:()=>log('ready',{interactive:!!document.querySelector('[data-catalog=guest]:not([disabled]),[data-catalog=account]:not([disabled]),#app button:not([disabled]),#app input:not([disabled])')})},
        GameplayAPI:{start:()=>log('gameStart'),stop:()=>log('gameStop')}
      }
    };
  }};
})();
""".encode()

class Origin(ThreadingHTTPServer):
    daemon_threads=True
    block_on_close=False
    def __init__(self,path):
        self.z=zipfile.ZipFile(path)
        self.members=set(self.z.namelist())
        assert not self.members.intersection({"sdk.js","pwa.js","sw.js","manifest.webmanifest"})
        with Path(path).open("rb") as stream:
            print("Catalog ZIP SHA256",hashlib.file_digest(stream,"sha256").hexdigest(),flush=True)
        for key in ["index.html","yandex-save-lab.js"]:
            if key in self.members: print("Catalog "+key+" SHA256",hashlib.sha256(self.z.read(key)).hexdigest(),flush=True)
        super().__init__(("127.0.0.1",0),Handler)
        self.url=f"http://127.0.0.1:{self.server_port}/"
        threading.Thread(target=self.serve_forever,daemon=True).start()
    def __exit__(self,*args):
        self.shutdown();self.z.close()
        return super().__exit__(*args)

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*_): pass
    def do_GET(self):
        name=unquote(urlsplit(self.path).path).lstrip("/") or "index.html"
        if name=="sdk.js": data=MOCK
        elif name in self.server.members: data=self.server.z.read(name)
        else: self.send_error(404);return
        self.send_response(200)
        ctype=mimetypes.guess_type(name)[0] or "application/octet-stream"
        self.send_header("Content-Type",ctype)
        self.send_header("Content-Length",str(len(data)))
        with contextlib.suppress(BrokenPipeError,ConnectionResetError):
            self.end_headers();self.wfile.write(data)

class Session:
    def __init__(self,browser,device,url,width,locale="ru-RU",initial=None,native=None,init_tail=""):
        self.ctx=browser.new_context(**{**device,"viewport":{"width":width,"height":852},
            "locale":locale,"service_workers":"block","accept_downloads":True})
        self.p=self.ctx.new_page()
        self.errs=[]; self.remote=[]
        self.p.on("pageerror",lambda e:self.errs.append(str(e)))
        def route(r):
            if r.request.url.startswith((url,"blob:"+url)): return r.continue_()
            self.remote.append(r.request.url)
            r.abort()
        self.ctx.route("**/*",route)
        init="window.qaNativeStorage=window.localStorage;\n"
        if initial is not None:
            init += ("if (!sessionStorage.getItem('test-sdk/cloud-fixture-v2')) "
                 "sessionStorage.setItem('test-sdk/cloud-fixture-v2',"+json.dumps(json.dumps(initial,separators=(",",":")))+");")
        if native is not None:
            init += ("if(!sessionStorage.getItem('test-sdk/scopes-primed')){"
                "for(const [k,v] of Object.entries("+json.dumps(native)+"))qaNativeStorage.setItem(k,v);"
                "sessionStorage.setItem('test-sdk/scopes-primed','yes')}")
        self.p.add_init_script(init+";"+init_tail)
        self.p.goto(url)
        self.p.wait_for_function("typeof window.qaSnapshot==='function'")
        self.qa_set()
    def __enter__(self): return self
    def __exit__(self,type,*a):
        try:
            if type is None: assert not self.remote and not self.errs,(self.remote,self.errs)
        finally: self.ctx.close()
    def qa_set(self,**patch):
        self.p.evaluate("x=>qaSet(x)",patch)
    def snapshot(self): return self.p.evaluate("qaSnapshot()")
    def record(self,id): return self.snapshot()["records"].get(id,{})
    def writes(self): return [event for event in self.snapshot()["trace"] if event["kind"]=="write"]
    def read_calls(self): return [event for event in self.snapshot()["trace"] if event["kind"]=="read"]
    def raw(self,key): return self.p.evaluate("k=>qaNativeStorage.getItem(k)",key)
    def raw_put(self,key,text): self.p.evaluate("([k,v])=>qaNativeStorage.setItem(k,v)",[key,text])
    def loc(self,name): return self.p.locator(f'[data-catalog="{name}"]').first
    def tap(self,name): self.loc(name).tap(timeout=10000)
    def create(self,name):
        self.p.locator('#create input[name="name"]').wait_for()
        self.p.locator('#create input[name="name"]').fill(name)
        self.p.locator('#create .primary').tap()
        self.hero(name)
    def hero(self,name):
        self.p.wait_for_function("name=>typeof s!=='undefined'&&s?.name===name",arg=name)
    def reload(self):
        self.p.reload();self.p.wait_for_function("typeof window.qaSnapshot==='function'")
    def assert_origin(self):
        assert self.raw(STANDALONE)==STANDALONE_MARKER
        assert self.p.evaluate("navigator.serviceWorker.getRegistrations().then(rs=>rs.length)")==0
    def dims(self,name):
        result=self.loc(name).evaluate("el=>[document.documentElement.scrollWidth,innerWidth,el.getBoundingClientRect().height]")
        assert result[0]<=result[1]+1 and result[2]>=40,result

def base(**params):
    return {"id":None,"authTarget":"A","records":{},"readOverrides":{},"readErrors":{},"writeError":False,"trace":[],**params}
def native(**pairs): return {STANDALONE:STANDALONE_MARKER,**pairs}
def payload(raw): return {CLOUD:{"version":1,"profile":raw}}
def rename(raw,name,gold):
    p=json.loads(raw);p.update(name=name,gold=gold)
    return json.dumps(p,ensure_ascii=False,separators=(",",":"))

def guest_round_trip(browser,dev,url,engine):
    with Session(browser,dev,url,320,initial=base(id="A"),native=native()) as q:
        q.loc("guest").wait_for()
        assert q.p.evaluate("""()=>{const inp=document.querySelector('#create input[name=name]');
            return !inp||inp.disabled||!!inp.closest('[inert]')||!inp.getClientRects().length}"""),"game active before scope choice"
        q.dims("guest")
        q.tap("guest")
        q.create("Guest QA")
        initial=q.raw(GUEST)
        assert initial and q.raw(ACCT+"A") is None
        q.p.set_viewport_size({"width":852,"height":393})
        q.hero("Guest QA")
        q.p.set_viewport_size({"width":393,"height":852})
        q.reload()
        if q.loc("guest").is_visible(): q.tap("guest")
        q.hero("Guest QA")
        assert not q.writes() and not q.read_calls(),q.snapshot()["trace"]
        ready=[e for e in q.snapshot()["trace"] if e["kind"]=="ready"]
        assert ready and all(x["interactive"] for x in ready),ready
        q.assert_origin()
        print(f"PASS {engine} guest [320/393]: explicit scope, no cloud I/O, persisted after rotation and real reload, standalone untouched",flush=True)
        return initial

def auth_explicit(browser,dev,url,engine,raw):
    cloud=rename(raw,"Cloud QA",314)
    seed=native(**{GUEST:raw})
    with Session(browser,dev,url,393,initial=base(authTarget="A",records={"A":payload(cloud)}),native=seed) as q:
        q.loc("account").wait_for()
        assert not q.writes() and not q.read_calls()
        assert not any(e["kind"]=="auth" for e in q.snapshot()["trace"])
        q.tap("account")
        q.hero("Cloud QA")
        snapshot=q.snapshot()
        assert q.raw(GUEST)==raw and q.raw(ACCT+"A"),snapshot["trace"]
        assert [x["kind"] for x in snapshot["trace"]].count("auth")==1
        assert [x["id"] for x in snapshot["trace"] if x["kind"]=="player"][:2]==[None,"A"],snapshot["trace"]
        assert not q.writes(),snapshot["trace"]
        assert q.record("A")==payload(cloud)
        q.assert_origin()
        print(f"PASS {engine} explicit sign-in loads cloud-only account without promoting guest or writing server",flush=True)
    with Session(browser,dev,url,393,initial=base(authError=True),native=seed) as q:
        q.tap("account")
        q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='auth')")
        q.loc("guest").wait_for()
        q.tap("guest")
        q.hero("Guest QA")
        assert not q.read_calls() and not q.writes()
        q.assert_origin()
        print(f"PASS {engine} dismissed sign-in leaves guest reachable, no server reads/writes",flush=True)

def empty_account(browser,dev,url,engine,raw):
    with Session(browser,dev,url,393,initial=base(id="A"),native=native(**{GUEST:raw})) as q:
        q.tap("account")
        q.create("Account QA")
        assert q.raw(GUEST)==raw and json.loads(q.raw(ACCT+"A"))["name"]=="Account QA"
        assert not q.writes(),q.snapshot()["trace"]
        q.tap("sync")
        q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='write')")
        assert len(q.writes())==1 and q.writes()[0]["flush"] is True,q.writes()
        assert json.loads(q.record("A")[CLOUD]["profile"])["name"]=="Account QA"
        q.assert_origin()
        print(f"PASS {engine} successful truly-empty cloud: deliberate manual flush only, guest account isolated",flush=True)

def invalid_or_unavailable(browser,dev,url,engine,raw):
    local=rename(raw,"Local A",900)
    modes=[
      ("throw",base(id="A",readErrors={"A":True})),
      ("null-result",base(id="A",readOverrides={"A":None})),
      ("array-result",base(id="A",readOverrides={"A":[]})),
      ("unknown-shape",base(id="A",readOverrides={"A":{"unexpected":1}})),
      ("null-key",base(id="A",records={"A":{CLOUD:None}})),
      ("bad-profile",base(id="A",records={"A":payload("{malformed")})),
      ("oversize-unicode",base(id="A",records={"A":payload(local[:-1]+',"probe":"'+("т"*100000)+'"}')}))
    ]
    for label,initial in modes:
        with Session(browser,dev,url,320,initial=initial,native=native(**{GUEST:raw,ACCT+"A":local})) as q:
            q.tap("account")
            q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='read')")
            q.p.wait_for_timeout(200)
            assert not q.loc("use-local").is_visible(),label
            assert not q.writes(), (label,q.writes())
            assert q.raw(ACCT+"A")==local or json.loads(q.raw(ACCT+"A"))["name"]=="Local A",label
            if q.loc("offline").is_visible():
                q.tap("offline");q.hero("Local A")
            elif q.p.evaluate("typeof s!=='undefined'&&s?.name"):
                q.hero("Local A")
            else:
                assert q.loc("guest").is_visible() or q.loc("back").is_visible(),label
            assert not q.writes(),(label,q.writes())
            q.assert_origin()
    print(f"PASS {engine} throws/null/array/null key/bad schema/oversize: never interpreted as an empty cloud",flush=True)

def both(browser,dev,url,engine,raw):
    local=rename(raw,"Local A",900)
    cloud=rename(raw,"Cloud A",314)
    newer=rename(raw,"Newer cloud A",1700)
    other=rename(raw,"Cloud B",87)
    def open_session():
        return Session(browser,dev,url,393,initial=base(id="A",records={"A":payload(cloud),"B":payload(other)}),
           native=native(**{GUEST:raw,ACCT+"A":local,ACCT+"B":other}))
    with open_session() as q:
        q.tap("account");q.loc("use-cloud").wait_for()
        assert q.raw(ACCT+"A")==local and q.record("A")==payload(cloud) and not q.writes()
        assert q.loc("use-local").is_visible()
        q.tap("use-cloud")
        q.hero("Cloud A")
        assert not q.writes()
        assert q.raw(ACCT+"A-cloud-conflict-backup")==local
        if q.loc("backup").is_visible():
            with q.p.expect_download() as trigger:
                q.tap("backup")
            backup=json.loads(Path(trigger.value.path()).read_text())
            assert backup["format"]=="summoners-v014-save" and backup["payload"]==json.loads(local)
        assert q.raw(ACCT+"B")==other and q.raw(GUEST)==raw
        q.assert_origin()
    with open_session() as q:
        q.tap("account");q.loc("use-local").wait_for()
        q.tap("use-local")
        q.hero("Local A")
        assert not q.writes() and q.record("A")==payload(cloud)
        q.tap("sync");q.loc("replace-cloud").wait_for()
        assert not q.writes(),"viewing a conflict must not consent"
        q.tap("replace-cloud")
        q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='write')")
        q.hero("Local A")
        assert len(q.writes())==1 and q.writes()[0]["actual"]=="A" and q.writes()[0]["flush"] is True
        assert q.raw(ACCT+"A-cloud-conflict-backup")==cloud
        assert q.record("B")==payload(other)
        q.assert_origin()
    for stale in ("identity","cloud","local"):
        with open_session() as q:
            q.tap("account");q.loc("use-local").wait_for()
            if stale!="local":
                q.tap("use-local");q.hero("Local A")
                q.tap("sync");q.loc("replace-cloud").wait_for()
            baseline_local=q.raw(ACCT+"A")
            if stale=="identity": q.qa_set(id="B")
            elif stale=="cloud": q.qa_set(records={"A":payload(newer),"B":payload(other)})
            else: q.raw_put(ACCT+"A",newer)
            q.tap("use-cloud" if stale=="local" else "replace-cloud")
            q.p.wait_for_timeout(300)
            assert not q.writes(),(stale,q.writes())
            assert q.record("B")==payload(other) and q.raw(ACCT+"B")==other
            if stale=="local": assert q.raw(ACCT+"A")==newer
            else: assert q.raw(ACCT+"A")==baseline_local
            q.assert_origin()
    if os.getenv("NO_HASH_CASE"):
        with Session(browser,dev,url,320,initial=base(id="A",records={"A":payload(cloud)}),
           native=native(**{ACCT+"A":local}),init_tail="Object.defineProperty(crypto,'subtle',{value:undefined})") as q:
            q.tap("account");q.loc("use-cloud").wait_for()
            assert q.raw(ACCT+"A")==local and q.record("A")==payload(cloud) and not q.writes()
    print(f"PASS {engine} mismatch: neither copy silently chosen, explicit cloud/local choices, archive, stale identity/cloud/local all fail closed",flush=True)


def pending_write(browser,dev,url,engine,raw):
    own=rename(raw,"Pending QA",100)
    with Session(browser,dev,url,393,initial=base(id="A",holdWrite=True),native=native(**{ACCT+"A":own})) as q:
        q.tap("account");q.hero("Pending QA")
        q.tap("sync")
        q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='write')")
        q.loc("continue-local").wait_for()
        assert q.record("A")=={} and len(q.writes())==1
        q.tap("continue-local")
        assert not q.loc("sync").is_visible()
        q.hero("Pending QA")
        q.qa_set(holdWrite=False)
        q.loc("sync").wait_for()
        assert len(q.writes())==1 and q.record("A").get(CLOUD,{}).get("version")==1
        q.assert_origin()
        print(f"PASS {engine} unresolved SDK write: can continue local, repeat send stays unavailable until settle",flush=True)

def encoded2(raw):
    return {CLOUD:{"version":2,"codec":"gzip+base64","profile":base64.b64encode(gzip.compress(raw.encode(),mtime=0)).decode()}}

def clean_view(p):
    # Compare real load-bearing fields, allowing journal time/clock changes.
    keys=("name","lv","jlv","gold","jp","race","path","spec","owned","items","pets","echo","warehouse",
          "clears","keys","questState","rewardMeta","skill","skillCards","skillEquipped","run","fight",
          "rootsPlan","cryptPlan","rootsPrize","offlineTarget")
    return {**{k:p.get(k) for k in keys},"chat.rows":p.get("worldChat",{}).get("rows")}

def gzip_large(browser,dev,url,engine,fixtures):
    freeze="window.setInterval=()=>0"
    for filename in ["mature.json","dense.json"]:
        raw=(fixtures/filename).read_text()
        p=json.loads(raw);name=p["name"]
        size=len(json.dumps(payload(raw),ensure_ascii=False,separators=(",",":")).encode())
        assert size>200000,(filename,size)
        with Session(browser,dev,url,393,initial=base(id="A"),native=native(**{ACCT+"A":raw}),init_tail=freeze) as q:
            q.tap("account");q.hero(name)
            assert q.p.evaluate("s.run.id==='crypt'&&s.fight.dungeonRecovery.phase==='casting'")
            q.tap("sync")
            q.p.wait_for_function("qaSnapshot().trace.some(x=>x.kind==='write')")
            q.p.wait_for_function("qaSnapshot().records.A?.losCatalogSaveV1?.version===2")
            q.loc("sync").wait_for()
            wire=q.record("A");obj=wire[CLOUD]
            assert obj["codec"]=="gzip+base64" and q.writes()[0]["flush"] is True,obj
            actual_size=len(json.dumps(wire,ensure_ascii=False,separators=(",",":")).encode())
            assert actual_size<180000
            unpacked=gzip.decompress(base64.b64decode(obj["profile"],validate=True))
            assert unpacked==q.raw(ACCT+"A").encode("utf-8"),"cloud payload must be byte-exact"
            unzipped=json.loads(unpacked)
            assert clean_view(unzipped)==clean_view(json.loads(q.raw(ACCT+"A")))
            assert unzipped["run"]["id"]=="crypt" and unzipped["fight"]["dungeonRecovery"]["phase"]=="casting"
            assert len(q.writes())==1
        with Session(browser,dev,url,393,initial=base(id="A",records={"A":wire}),native=native(),init_tail=freeze) as q:
            q.tap("account");q.hero(name)
            restored,before=clean_view(json.loads(q.raw(ACCT+"A"))),clean_view(unzipped)
            assert restored==before,[key for key in before if before[key]!=restored[key]]
            assert q.p.evaluate("s.run.id==='crypt'&&s.fight.dungeonRecovery.phase==='casting'")
            assert not q.writes()
        print(f"PASS {engine} {filename}: actual {size} bytes plain wire → {actual_size} gzip payload, fresh storage resumes mid-Crypt",flush=True)

def gzip_rejection(browser,dev,url,engine,raw):
    own=rename(raw,"Backup QA",987)
    bombs=[
      {"version":2,"codec":"gzip+base64","profile":'A$A='},
      {"version":2,"codec":"gzip+base64","profile": base64.b64encode(b"this is not gzip").decode()},
      encoded2(own[:-1]+',"qa_padding":"'+"т"*600000+'"}')[CLOUD],
      {"version":2,"codec":"deflate","profile":"AAAA"},
    ]
    for body in bombs:
        with Session(browser,dev,url,320,initial=base(id="A",records={"A":{CLOUD:body}}),
               native=native(**{ACCT+"A":own})) as q:
            q.tap("account");q.loc("offline").wait_for()
            assert not q.writes() and q.raw(ACCT+"A")==own
            q.tap("offline");q.hero("Backup QA")
            assert not q.writes()
    with Session(browser,dev,url,320,initial=base(id="A",records={"A":encoded2(own)}),
           native=native(**{ACCT+"A":own}),init_tail="window.DecompressionStream=undefined") as q:
        q.tap("account");q.loc("offline").wait_for()
        assert not q.writes() and q.raw(ACCT+"A")==own
        q.tap("offline");q.hero("Backup QA")
    print(f"PASS {engine} corrupt gzip/base64, unknown codec, >1 MiB decompression and missing decoder: verified local only, no server write",flush=True)

if __name__=="__main__":
    with sync_playwright() as pw, Origin(sys.argv[1]) as origin:
        for engine in os.getenv("ENGINES","chromium,webkit").split(","):
            path=os.getenv("CHROME" if engine=="chromium" else "WEBKIT")
            with getattr(pw,engine).launch(**({"executable_path":path} if path else {})) as br:
                device=pw.devices["iPhone 13"]
                if os.getenv("LARGE_ONLY"):
                    gzip_large(br,device,origin.url,engine,Path(os.environ["LARGE_FIXTURES"]))
                    continue
                raw=guest_round_trip(br,device,origin.url,engine)
                auth_explicit(br,device,origin.url,engine,raw)
                empty_account(br,device,origin.url,engine,raw)
                invalid_or_unavailable(br,device,origin.url,engine,raw)
                both(br,device,origin.url,engine,raw)
                if os.getenv("PENDING"): pending_write(br,device,origin.url,engine,raw)
                if directory:=os.getenv("LARGE_FIXTURES"):
                    gzip_large(br,device,origin.url,engine,Path(directory))
                    gzip_rejection(br,device,origin.url,engine,raw)
