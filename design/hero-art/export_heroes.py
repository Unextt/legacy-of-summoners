from pathlib import Path
import hashlib, json, shutil
import numpy as np
from scipy.ndimage import label, distance_transform_edt
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT/'originals'
OUT=ROOT/'assets'/'battle-scene'/'heroes'
PORTRAITS=ROOT/'assets'/'battle-scene'/'portraits'
# Canonical row-major identities. Coordinates of the head, not of the staff.
ATLAS=[
 ('Атлас героев тёмного фэнтези(4).png', [('seeker',(350,68)),('warrior',(970,68)),('mage',(350,635)),('summoner',(965,645))]),
 ('Атлас пяти магов в фэнтези-стиле(1).png',[('chaos',(310,67)),('oracle',(800,65)),('pyro',(1285,65)),('frostseer',(285,552)),('bloodsage',(800,560))]),
 ('Пятеро магов тёмного фэнтези(1).png',[('beast',(350,75)),('spirit',(800,80)),('dragonmaster',(1280,75)),('wardenpet',(345,575)),('soulbinder',(815,575))]),
 ('Пять воинов на прозрачном фоне(1).png',[('guardian',(305,54)),('ravager',(815,65)),('assassin',(1330,65)),('templar',(288,552)),('ranger',(820,574))])]

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def webp(im,p):
 im.save(p,format='WEBP',lossless=True,method=6,exact=True)
 assert Image.open(p).convert('RGBA').tobytes()==im.tobytes()
 return {'path':p.relative_to(ROOT).as_posix(),'bytes':p.stat().st_size,'sha256':sha(p),'dimensions':list(im.size)}

def run():
 OUT.mkdir(parents=True,exist_ok=True);PORTRAITS.mkdir(parents=True,exist_ok=True)
 rows=[]; originals=[]
 for name,ids in ATLAS:
  p=SOURCE/name
  im=Image.open(p).convert('RGBA'); a=np.array(im); alpha=a[:,:,3]
  lab,n=label(alpha>=180); counts=np.bincount(lab.ravel()); majors=np.argsort(counts[1:])[-len(ids):]+1
  assert min(counts[majors])>50000
  # Assign each pixel to the nearest opaque silhouette; no rectangular cuts across adjoining figures.
  core=np.isin(lab,majors); dist,ind=distance_transform_edt(~core,return_indices=True); owner=lab[tuple(ind)]
  # Suppress low-opacity contamination, preserve solid edges and nearby translucent spell effects.
  remap=np.clip((alpha.astype(float)-20)/230,0,1)*255
  remap*=np.clip((36-dist)/24,0,1)
  originals.append({'path':p.relative_to(ROOT).as_posix(),'sha256':sha(p),'bytes':p.stat().st_size,'dimensions':list(im.size)})
  # identify by nearest major to supplied head location; verify one-to-one
  used=set()
  for id,(hx,hy) in ids:
   idx=int(owner[hy,hx]); assert idx in majors and idx not in used,(id,idx);used.add(idx)
   ar=a.copy(); ar[:,:,3]=np.where(owner==idx,np.rint(remap),0).astype('uint8');ar[ar[:,:,3]==0,:3]=0
   cut=Image.fromarray(ar,'RGBA');bbox=cut.getbbox();assert bbox
   cut=cut.crop(bbox);w,h=cut.size
   factor=min(432/w,448/h,1.0);sz=(round(w*factor),round(h*factor));scaled=cut.resize(sz,Image.Resampling.LANCZOS)
   canvas=Image.new('RGBA',(448,480));canvas.alpha_composite(scaled,((448-sz[0])//2,466-sz[1]));
   # Keep the head and chest in the portrait, no unrelated character pixels.
   side=round(min(258,max(190,h*.48))); cx=hx;cy=hy+side*.30
   box=(round(cx-side/2),round(cy-side/2),round(cx+side/2),round(cy+side/2));portrait=Image.fromarray(ar,'RGBA').crop(box).resize((192,192),Image.Resampling.LANCZOS)
   r={'id':id,'source':name,'source_bounds':list(bbox),'portrait_crop':list(box),'source_edge_contact':bool(bbox[0]==0 or bbox[1]==0 or bbox[2]==im.width or bbox[3]==im.height),'sprite':webp(canvas,OUT/(id+'.webp')),'portrait':webp(portrait,PORTRAITS/(id+'.webp'))}
   rows.append(r)
  assert len(used)==len(ids)
 assert len(rows)==len(set(r['id'] for r in rows))==19
 manifest={'stage':'BATTLE.SCENE.3','originals':originals,'heroes':rows,'total_runtime_bytes':sum(r[k]['bytes'] for r in rows for k in ('sprite','portrait')),'note':'Source art unchanged. Alpha cleanup is conservative; source edge contact cannot be restored by export.'}
 (ROOT/'hero_manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 # Preview on actual dark UI-like background.
 for kind,thumb,filename in [('sprite',(128,145),'sprites_preview.png'),('portrait',(94,94),'portraits_preview.png')]:
  cellw=150 if kind=='sprite' else 150;cellh=170 if kind=='sprite' else 120
  sheet=Image.new('RGB',(5*cellw,4*cellh),'#17212b');d=ImageDraw.Draw(sheet)
  for i,r in enumerate(rows):
   img=Image.open(ROOT/r[kind]['path']).convert('RGBA');img.thumbnail(thumb,Image.Resampling.LANCZOS);x=(i%5)*cellw;y=(i//5)*cellh
   sheet.paste(img,(x+(cellw-img.width)//2,y+5),img);d.text((x+7,y+cellh-18),r['id'],fill='#e8dfcc')
  sheet.save(ROOT/filename)
 print(json.dumps({'heroes':len(rows),'bytes':manifest['total_runtime_bytes'],'edge_contact':[r['id'] for r in rows if r['source_edge_contact']]},ensure_ascii=False))
if __name__=='__main__':run()
