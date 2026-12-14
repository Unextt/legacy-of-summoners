"""Preserve original pixels in compact paired QA evidence."""
from pathlib import Path
from PIL import Image
import sys
import json

root = Path('qa-output/v028') / sys.argv[1]
comparison = root / 'comparison'
comparison.mkdir(exist_ok=True)
for path in sorted((root / 'after').glob('*/*.png')):
    rel = path.relative_to(root / 'after')
    baseline = root / 'before' / rel
    if not baseline.exists():
        continue
    a, b = [Image.open(p).convert('RGB') for p in (baseline, path)]
    assert a.size == b.size
    result = Image.new('RGB', (a.width*2+8, a.height), '#070b10')
    result.paste(a)
    result.paste(b, (a.width+8, 0))
    result.save(comparison / (rel.parent.name+'-'+rel.stem+'.webp'), lossless=True, method=2)
for path in root.glob('checks/*/*.png'):
    Image.open(path).save(path.with_suffix('.webp'), lossless=True, method=2)
for path in sorted((root / 'after').glob('*/metrics.json')):
    folder = path.parent.name
    a, b = [json.loads((root / side / folder / 'metrics.json').read_text()) for side in ('before', 'after')]
    rows = {name: {metric: [a[name][metric], data[metric]] for metric in data} for name, data in b.items()}
    (comparison / (folder+'.json')).write_text(json.dumps(rows, indent=2))
