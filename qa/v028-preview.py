"""Contact sheets of synthetic QA profiles only, for remote review."""
from PIL import Image
from pathlib import Path
import base64, io, sys
root=Path(sys.argv[1])
for folder in sorted(root.glob('**/393-150')):
    for j,group in enumerate(['entry hunt inventory skills','pets shop market settings','city dungeon boss rifts','worldchat arena worldmarket worldrank','cards materials warehouse village']):
        sheet=Image.new('RGB',(4*274,594))
        for i,k in enumerate(group.split()):
            with Image.open(folder/(k+'.png')) as im:
                sheet.paste(im.resize((274,594),Image.Resampling.LANCZOS),(i*274,0))
        data=io.BytesIO()
        sheet.save(data,format='JPEG',quality=78)
        enc=base64.b64encode(data.getvalue()).decode()
        for pos in range(0,len(enc),6000):
            print('QA_IMG_%d '%j+enc[pos:pos+6000])
