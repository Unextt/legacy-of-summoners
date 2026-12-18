"""Build or verify the local Yandex Games lab ZIP. Not moderation-ready.

Usage from the repo root:
  python tools/package-yandex-lab.py /path/to/NEW.zip
  python tools/package-yandex-lab.py --verify /path/to/existing.zip
Both modes leave the standalone PWA unchanged.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import stat
import zipfile

BUDGET = 100_000_000  # conservative bound on *unpacked* bytes
OMIT = {"index.html", "manifest.webmanifest", "pwa.js"}
ENGINE = "summoners-v010c-demo.html"
FORBIDDEN = {"sw.js", "sdk.js", "manifest.webmanifest", "pwa.js", ENGINE}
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


def digest(data):
    return hashlib.sha256(data).hexdigest()


def replace_once(text, before, after):
    if text.count(before) != 1:
        raise ValueError("Package source changed: " + before)
    return text.replace(before, after, 1)


def check_name(name):
    if not re.fullmatch(r"[A-Za-z0-9._/-]+", name) or set(name.split("/")) & {"", ".", ".."}:
        raise ValueError("Unsupported catalog path: " + repr(name))


def catalog_payload(root):
    worker = (root / "sw.js").read_text(encoding="utf-8")
    entries = json.loads(re.search(r"^const ENTRIES = (\[.*\]);$", worker, re.M)[1])
    payload = {}
    seen = set()
    for entry in entries:
        name = entry["path"]
        check_name(name)
        data = (root / name).read_bytes()
        if len(data) != entry["bytes"] or digest(data) != entry["sha256"]:
            raise ValueError("Stale cache: " + name)
        if name in OMIT:
            continue
        if name == ENGINE:
            html = data.decode("utf-8")
            html = replace_once(html, '<link rel="manifest" href="manifest.webmanifest">', "")
            html = replace_once(html, '<script src="pwa.js" defer></script>', "")
            html = replace_once(html, "</head>", sdk + "</head>")
            data = html.encode("utf-8")
            name = "index.html"
        folded = name.lower()
        if folded in seen or folded in FORBIDDEN:
            raise ValueError("Duplicate or excluded catalog path: " + name)
        seen.add(folded)
        payload[name] = data
    if not {"index.html", "ASSET-CREDITS.md"} <= payload.keys():
        raise ValueError("No entry point or attribution in catalog package")
    if sum(map(len, payload.values())) > BUDGET:
        raise ValueError("Over unpacked budget")
    return payload


def build_zip(path, payload):
    stream = path.open("xb")  # Never truncate an existing release file.
    try:
        with stream, zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_DEFLATED) as z:
            for name, data in payload.items():
                info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, data, compresslevel=5)
    except Exception:
        path.unlink()
        raise


def verify_zip(path, payload):
    with zipfile.ZipFile(path) as z:
        items = z.infolist()
        seen = set()
        for item in items:
            name = item.orig_filename
            check_name(name)
            folded = name.lower()
            if folded in seen or folded in FORBIDDEN:
                raise ValueError("Duplicate or excluded catalog path: " + name)
            if stat.S_ISLNK(item.external_attr >> 16):
                raise ValueError("Symbolic link in archive: " + name)
            seen.add(folded)
        actual = {item.filename for item in items}
        extra, missing = sorted(actual - payload.keys()), sorted(payload.keys() - actual)
        if extra or missing:
            raise ValueError(f"Archive member mismatch: extra={extra[:5]}, missing={missing[:5]}")
        unpacked = sum(i.file_size for i in items)
        if unpacked > BUDGET:
            raise ValueError("Over unpacked budget")
        groups = {}
        for item in items:
            name = item.filename
            expected = payload[name]
            if item.file_size != len(expected) or z.read(item) != expected:
                raise ValueError("Archive content differs from current candidate: " + name)
            segments = name.split("/")
            if segments[0] == "assets":
                group = segments[1] if len(segments) > 2 else "(assets root)"
                row = groups.setdefault(group, Counter())
                row.update(files=1, bytes=item.file_size)
    with path.open("rb") as stream:
        return {
            "status": "lab-payload-verified; real SDK, cloud save and permissions are not checked",
            "files": len(items),
            "unpackedBytes": unpacked,
            "remainingUnpackedBytes": BUDGET - unpacked,
            "zipBytes": path.stat().st_size,
            "zipSha256": hashlib.file_digest(stream, "sha256").hexdigest(),
            "assetFolders": {name: groups[name] for name in sorted(groups)},
        }


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--verify", action="store_true", help="read and check an existing ZIP, without overwriting it")
    p.add_argument("archive", type=Path)
    args = p.parse_args()
    payload = catalog_payload(Path("."))
    if not args.verify:
        build_zip(args.archive, payload)
    print(json.dumps(verify_zip(args.archive, payload), ensure_ascii=False, sort_keys=True))


if __name__ == "__main__":
    main()
