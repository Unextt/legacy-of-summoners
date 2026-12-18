"""Create a LOCAL platform-lab archive. Not sufficient for a Yandex submission.
Usage: python tools/package-yandex-lab.py /path/to/NEW.zip  (from repo root).
Standalone files are never modified. The destination must not already exist.
"""
import argparse,json,re,hashlib,zipfile,sys
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__);p.add_argument('output',type=Path);args=p.parse_args()
out=args.output.resolve()
if out.exists():sys.exit('Output exists; choose a different ZIP path.')
worker=Path('sw.js').read_text(encoding='utf-8')
entries=json.loads(re.search(r'^const ENTRIES = (\[.*\]);$',worker,re.M)[1])
def replace_once(text,before,after):
    if text.count(before)!=1: raise ValueError('Package source changed: '+before)
    return text.replace(before,after,1)
sdk='''<script>
function startCatalogLab(){
  const viewReady=async()=>{
    if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    if(!document.querySelector('#app button:not([disabled]),#app input:not([disabled])'))throw Error('Interactive screen is missing');
  };
  Promise.all([YaGames.init(),viewReady()]).then(([ysdk])=>ysdk.features.LoadingAPI.ready()).catch(e=>console.warn('Catalog SDK readiness was not confirmed:',e));
}
</script><script async src="/sdk.js" onload="startCatalogLab()"></script>'''
skip={'index.html','manifest.webmanifest','pwa.js'}
engine='summoners-v010c-demo.html'
# Even if platform limits change, the local cap is intentionally conservative.
budget=100_000_000; total=0; members=set()
fp=out.open('xb')
try:
 with fp, zipfile.ZipFile(fp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for e in entries:
        name=e['path']
        if Path(name).is_absolute() or '..' in Path(name).parts or '\\' in name: raise ValueError(name)
        data=Path(name).read_bytes()
        if len(data)!=e['bytes'] or hashlib.sha256(data).hexdigest()!=e['sha256']: raise ValueError('Stale cache: '+name)
        if name in skip: continue
        if name==engine:
            html=data.decode('utf-8')
            html=replace_once(html,'<link rel="manifest" href="manifest.webmanifest">','')
            html=replace_once(html,'<script src="pwa.js" defer></script>','')
            html=replace_once(html,'</head>',sdk+'</head>')
            data=html.encode('utf-8'); name='index.html'
        if name in members or name.lstrip('/')=='sdk.js': raise ValueError('Unexpected duplicate / SDK: '+name)
        total+=len(data);members.add(name)
        if total>budget: raise ValueError('Over unpacked budget')
        # Stable metadata allows byte-for-byte rebuilds using the same Python/zlib.
        info=zipfile.ZipInfo(name,(1980,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(info,data,compresslevel=5)
    assert 'index.html' in members and 'ASSET-CREDITS.md' in members
    assert not members.intersection({'sw.js','sdk.js','manifest.webmanifest','pwa.js',engine})
except Exception:
 if out.exists(): out.unlink()
 raise
print(json.dumps({'status':'LAB ONLY; guest/cloud conflict policy, real SDK and publication checks pending','output':str(out),'unpackedBytes':total,'files':len(members),'zipBytes':out.stat().st_size},ensure_ascii=False))
