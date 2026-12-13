"""Static inventory. Unreferenced names are candidates for review only."""
import hashlib, json, re, collections
from pathlib import Path
from PIL import Image
h=Path('summoners-v010c-demo.html').read_text()
sw=json.loads(re.search('const ENTRIES = (.*);',Path('sw.js').read_text())[1])
urls={i['path'] for i in sw}
groups=collections.defaultdict(list)
images=[]
for path in sorted(Path('assets').rglob('*')):
 if path.suffix.lower() not in ['.png','.webp','.jpg','.jpeg']:continue
 data=path.read_bytes()
 groups[hashlib.sha256(data).hexdigest()].append(str(path))
 with Image.open(path) as im:
  images.append([str(path),im.width,im.height,len(data)])
css=''.join(re.findall('<style[^>]*>(.*?)</style>',h,re.S))
rules=collections.Counter(re.findall(r'([^{}]+)\{[^{}]+\}',css))
scripts=''.join(re.findall('<script>(.*?)</script>',h,re.S))
names=re.findall(r'function\s+(\w+)\(',scripts)
out=dict(htmlBytes=len(h.encode()),scriptsBytes=len(scripts.encode()),cssBytes=len(css.encode()),functions=len(names),repeatedSelectors=sum(n>1 for n in rules.values()),timers=scripts.count('setInterval('),listeners=scripts.count('addEventListener('),singleMention=[n for n in names if scripts.count(n)==1],cacheBytes=sum(i['bytes'] for i in sw),images=len(images),formats=dict(collections.Counter(Path(i[0]).suffix for i in images)),largest=sorted(images,key=lambda i:-i[1]*i[2])[:10],uncached=[i[0] for i in images if i[0] not in urls],duplicates=[v for v in groups.values() if len(v)>1])
print(json.dumps(out,ensure_ascii=False,indent=2))
