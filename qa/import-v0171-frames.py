"""Import exact owner-approved frames; derive cards from canonical E1 sprites."""
import hashlib, json, zipfile, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

root=Path("assets/collection-frames")
sha=lambda b:hashlib.sha256(b).hexdigest()
archive=Path(sys.argv[1])
assert sha(archive.read_bytes())=="35fd3039eceaca11463688009b324857a79a95351c9a2772815e0b4044de09aa","wrong transfer archive"
names={f"{kind}-{i}.webp" for kind in ("item","pet") for i in range(1,7)}
root.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(archive) as z:
    assert len(z.namelist())==13 and set(z.namelist())==names|{"manifest.json"}
    manifest=json.loads(z.read("manifest.json"))
    assert set(manifest)==names
    for name in sorted(names):
        b=z.read(name); m=manifest[name]
        assert sha(b)==m["sha256"] and len(b)==m["bytes"]
        p=root/name; p.write_bytes(b)
        with Image.open(p) as im:
            assert im.format=="WEBP" and im.size==((256,256) if name.startswith("item") else (256,384))
            assert im.mode=="RGBA" and im.getpixel((im.width//2,im.height//2))[3]==0
            assert im.getpixel((0,0))[3]==0 and im.getbbox()
tiers=["Обычный","Необычный","Редкий","Исключительный","Легендарный","Мифический"]
colors=[(148,162,171),(90,157,99),(72,141,215),(164,91,207),(217,166,66),(219,68,67)]
canon=json.loads(Path("design/R13_4_PET_CANON_V01.json").read_text())
rows=canon["rows"]; assert len(rows)==12
cards=root/"cards";cards.mkdir(exist_ok=True)
source_hashes={}
for row in rows:
    id=row["id"]; rank=tiers.index(row["tier"])+1
    assert id.isascii() and id.isalpha()
    src=Path("assets/pet-r134")/id/(id+"_s1.webp")
    source_hashes[id]=sha(src.read_bytes())
    sprite=Image.open(src).convert("RGBA"); bbox=sprite.getbbox();assert bbox
    sprite=ImageOps.contain(sprite.crop(bbox),(226,282),Image.Resampling.LANCZOS)
    frame=Image.open(root/f"pet-{rank}.webp").convert("RGBA")
    for kind in ("item","book"):
        canvas=Image.new("RGBA",(256,384)); pix=canvas.load(); color=colors[rank-1]
        for y in range(10,374):
            for x in range(8,248):
                d=((x-128)/120)**2+((y-184)/181)**2
                t=max(0,1-d)*(.16 if kind=="book" else .11)
                pix[x,y]=tuple(round(v+t*c) for v,c in zip((19,25,33),color))+(255,)
        ring=Image.new("RGBA",canvas.size);dr=ImageDraw.Draw(ring)
        dr.ellipse((35,91,221,277),outline=(*color,28),width=1)
        dr.ellipse((40,96,216,272),outline=(*color,18),width=1)
        canvas.alpha_composite(ring)
        canvas.alpha_composite(sprite,((256-sprite.width)//2,(384-sprite.height)//2))
        canvas.alpha_composite(frame)
        out=cards/f"{id}_{kind}.webp";canvas.save(out,lossless=True,method=6,exact=True)
        with Image.open(out) as im:assert im.size==(256,384) and im.mode=="RGBA"
report={"archiveSha256":sha(archive.read_bytes()),"frames":manifest,"sourceSprites":source_hashes,"cards":{p.name:{"sha256":sha(p.read_bytes()),"bytes":p.stat().st_size} for p in sorted(cards.glob("*.webp"))}}
assert len(report["cards"])==24
Path("qa/v0171-frame-export.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print("PASS: 12 transparent frames, 24 cards, 12 unchanged source portraits")
