#!/usr/bin/env python3
"""Apply approved R13.4c DEV-2 archive to the exact DEV baseline.
Default: verify and dry run; --apply changes working tree, never commits or pushes.
"""
import argparse, hashlib, json, pathlib, re, subprocess, tempfile, zipfile
H=lambda b:hashlib.sha256(b).hexdigest()
def need(ok,msg):
    if not ok: raise RuntimeError(msg)
def git(root,*args):
    return subprocess.check_output(['git','-C',str(root),*args],stderr=subprocess.STDOUT).decode().strip()
def once(s,a,b):
    need(s.count(a)==1,'source mismatch: '+a[:90])
    return s.replace(a,b,1)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('archive',type=pathlib.Path)
    parser.add_argument('--repo',type=pathlib.Path,default=pathlib.Path.cwd())
    parser.add_argument('--apply',action='store_true')
    a=parser.parse_args(); root=a.repo.resolve()
    spec=json.loads(pathlib.Path(__file__).with_name('R13_4D_DEV1_INTEGRATION_SPEC.json').read_text())
    need(git(root,'branch','--show-current')==spec['branch'],'wrong DEV branch')
    need(not git(root,'status','--porcelain'),'dirty working tree')
    git(root,'merge-base','--is-ancestor',spec['baselineAncestor'],'HEAD')
    old={p:(root/p).read_bytes() for p in spec['baseBlobs']}
    for p in old: need(git(root,'hash-object',p)==spec['baseBlobs'][p],'baseline changed: '+p)
    need(H(a.archive.read_bytes())==spec['approvedArchive']['sha256'],'archive SHA-256 mismatch')
    assets={}
    with zipfile.ZipFile(a.archive) as z:
        need(z.testzip() is None,'ZIP CRC failure')
        manifest=json.loads(z.read('manifest.json'))
        for pet in manifest['pets']:
            need(H(z.read(pet['atlasPath']))==pet['atlasSha256'],'atlas hash')
            for f in pet['files']:
                b=z.read(f['path']); p='assets/pet-r134/'+pet['id']+'/'+pathlib.PurePosixPath(f['path']).name
                need(H(b)==f['sha256'] and len(b)==f['bytes'],'asset hash '+p)
                need(p not in assets,'duplicate asset '+p); assets[p]=b
    need(sorted(assets)==spec['routePaths'] and len(assets)==96,'96 paths mismatch')
    need(sum(map(len,assets.values()))==spec['approvedArchive']['assetBytes'],'asset size mismatch')
    changes={}
    for p,operations in spec['replacements'].items():
        s=old[p].decode()
        for x,y in operations:s=once(s,x,y)
        changes[p]=s.encode()
    html='summoners-v010c-demo.html'
    inline=lambda b:re.findall(r'<script>([\s\S]*?)</script>',b.decode())
    need(inline(old[html])[0]==inline(changes[html])[0],'game core changed')
    sw=old['sw.js'].decode(); m=re.search(r'^const ENTRIES = (\[.*\]);$',sw,re.M)
    need(m is not None,'SW manifest missing'); previous=json.loads(m.group(1))
    need(len(previous)==spec['cache']['previousEntries'],'old cache count')
    for e in previous:
        b=(root/e['path']).read_bytes()
        need(H(b)==e['sha256'] and len(b)==e['bytes'],'baseline cache integrity '+e['path'])
    remove=set(spec['cache']['removeFromPrecacheOnly'])
    entry=lambda p,b:{'path':p,'sha256':H(b),'bytes':len(b)}
    new=[entry(e['path'],changes[e['path']]) if e['path'] in changes else e for e in previous if e['path'] not in remove]
    new.extend(entry(p,b) for p,b in sorted(assets.items()))
    need(len(new)==spec['cache']['expectedEntries'] and len({e['path'] for e in new})==len(new),'new cache count')
    data=json.dumps(new,separators=(',',':'),ensure_ascii=False)
    sw=sw[:m.start(1)]+data+sw[m.end(1):]
    sw=once(sw,'const VERSION = "R13-V0.13-dev-3c1";','const VERSION = "'+spec['cache']['version']+'";')
    sw=once(sw,"const CACHE = PREFIX+VERSION+'-1ee7fe636b795f9d';","const CACHE = PREFIX+VERSION+'-"+H(data.encode())[:16]+"';")
    changes['sw.js']=sw.encode()
    for e in new:
        p=e['path']; b=changes.get(p,assets.get(p))
        if b is None:b=(root/p).read_bytes()
        need(H(b)==e['sha256'] and len(b)==e['bytes'],'new cache integrity '+p)
    need(not any((root/p).exists() for p in assets),'target files already exist')
    with tempfile.TemporaryDirectory() as td:
        tmp=pathlib.Path(td)
        for p in ('r10e-assets.js','sw.js','pwa.js'):
            (tmp/p).write_bytes(changes[p]); subprocess.run(['node','--check',str(tmp/p)],check=True)
        for i,s in enumerate(inline(changes[html])):
            p=tmp/('inline'+str(i)+'.js');p.write_text(s);subprocess.run(['node','--check',str(p)],check=True)
        test="const a=require(process.argv[1]),assert=require('node:assert/strict');const expected="+json.dumps(spec['routePaths'])+";let paths=[];for(const k of [...new Set(expected.map(p=>p.split('/')[2]))]){for(let i=1;i<=3;i++){paths.push(a.pet(k,i),a.petIcon(k,i));assert.equal(a.lookup('pet',k+'_s'+i),a.pet(k,i));}paths.push(a.petCard(k),a.petBookCard(k));}assert.deepEqual(paths.sort(),expected);assert.equal(a.pet('invalid',1),null);assert.equal(a.petIcon('wolf',4),null);"
        subprocess.run(['node','-e',test,str(tmp/'r10e-assets.js')],check=True)
    print('PASS: 96 assets, 403 cache entries, core unchanged. Bytes:',sum(e['bytes'] for e in new))
    if not a.apply: print('Dry run only.');return
    written=[]
    try:
        for p,b in assets.items():
            dest=root/p;dest.parent.mkdir(parents=True,exist_ok=True);written.append(p);dest.write_bytes(b)
        for p,b in changes.items():(root/p).write_bytes(b)
    except BaseException:
        for p,b in old.items():(root/p).write_bytes(b)
        for p in written:(root/p).unlink(missing_ok=True)
        raise
    print('Applied in DEV working tree. Run actual browser/gameplay/PWA QA before committing.')
if __name__=='__main__':main()
