# Recreate the technical item-card review sheet from the actual all-12.png browser screenshot.
# Requires Pillow and DejaVu Sans. Usage: python design/r13-3/make-item-pilot.py qa-artifacts
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'qa-artifacts')
src=Image.open(p/'all-12.png').convert('RGBA')
assert src.size==(1320,1038), 'V1 desktop screenshot expected'
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def f(n,b=False):return ImageFont.truetype(bold if b else font,n)
names=['Серый волк','Скелет','Теневая фея','Туманная рысь','Железный вепрь','Ледяная сова','Звёздный нетопырь','Грифон рассвета','Рунный титан','Серафим','Цербер бездны','Древний вирм']
colors=['#a9b5b9','#96c6a8','#a8d8ff','#96c6a8','#a8d8ff','#a8d8ff','#d9b7fa','#d9b7fa','#d9b7fa','#f5d389','#f5d389','#f3d9ff']
canvas=Image.new('RGB',(1160,914),'#10151d'); d=ImageDraw.Draw(canvas)
d.text((26,20),'Предметные карты — технический пилот V1',font=f(28,True),fill='#e5cc98');d.text((26,60),'3 существующих оригинала + 9 пробных композиций · крупно и в размере 48 px',font=f(16),fill='#b9c3cf')
xs=[39,252,464,676,889,1101]; ys=[141,482]
for i,(name,col) in enumerate(zip(names,colors)):
    x=26+(i%4)*278;y=100+(i//4)*265
    d.rounded_rectangle((x,y,x+263,y+249),radius=10,fill='#181f29',outline='#404650')
    if i<3:
        left=40+i*90;icon=src.crop((left,865,left+77,951))
        large=icon.resize((128,143),Image.Resampling.LANCZOS);mini=icon.resize((43,48),Image.Resampling.LANCZOS)
        status='Оригинал · сохраняем'
    else:
        xx=xs[i%6]; yy=ys[i//6]; face=src.crop((xx,yy,xx+181,yy+226));mask=Image.new('L',face.size,0);ImageDraw.Draw(mask).rounded_rectangle((0,0,180,225),radius=9,fill=255);face.putalpha(mask)
        face=face.resize((120,154),Image.Resampling.LANCZOS).rotate(-8,Image.Resampling.BICUBIC,expand=True);large=face;mini=face.copy();mini.thumbnail((48,48),Image.Resampling.LANCZOS)
        status='Монтаж · не финал'
    def paste(image,center):
        px=int(center[0]-image.width/2);py=int(center[1]-image.height/2)
        canvas.paste(image,(px,py),image if image.mode=='RGBA' else None)
    paste(large,(x+91,y+98));d.rounded_rectangle((x+180,y+70,x+235,y+125),radius=5,fill='#10151d',outline='#555c66');paste(mini,(x+207,y+97));d.text((x+207,y+135),'48 px',font=f(12),fill='#aeb8c4',anchor='mt')
    d.text((x+131,y+191),name,font=f(16,True),fill=col,anchor='mt');d.text((x+131,y+217),status,font=f(13),fill='#aeb8c4',anchor='mt')
canvas.save(p/'item-pilot.png')
