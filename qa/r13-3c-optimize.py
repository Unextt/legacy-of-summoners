from PIL import Image
from pathlib import Path
import json
src=Path('/tmp/r13-card-render')
dst=Path('assets/petcard')
dst.mkdir(exist_ok=True)
registry=json.loads(Path('design/r13-3/registry-v2.json').read_text())
for pet in registry['pets']:
    id=pet['id']
    im=Image.open(src/(id+'.png')).convert('RGBA')
    assert im.size==(240,300)
    # Exact approved straight composition; rotated compact item icon.
    im.resize((192,240),Image.Resampling.LANCZOS).save(dst/(id+'_book.webp'),format='WEBP',quality=90,method=6,exact=True)
    item=im.rotate(-8,Image.Resampling.BICUBIC,expand=True)
    item.thumbnail((192,192),Image.Resampling.LANCZOS)
    out=Image.new('RGBA',(192,192),(0,0,0,0))
    out.alpha_composite(item,((192-item.width)//2,(192-item.height)//2))
    out.save(dst/(id+'_item.webp'),format='WEBP',quality=91,method=6,exact=True)
    for kind in ['book','item']:
        p=dst/(id+'_'+kind+'.webp')
        with Image.open(p) as x:
            assert x.mode=='RGBA' and x.getchannel('A').getextrema()[0]==0
            assert p.stat().st_size<65000
