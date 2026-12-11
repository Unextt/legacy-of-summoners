"""Export the City panorama atlas to independently cached WebP files."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[2]
folder = root / "assets" / "city"
folder.mkdir(parents=True, exist_ok=True)
source = Image.open(Path(__file__).with_name("panorama-source.png")).convert("RGB")
width, height = source.size
assert width % 4 == 0 and height % 4 == 0
cell_w, cell_h = width // 4, height // 4
for index in range(14):
    row, col = divmod(index, 4)
    left, top = col * cell_w, row * cell_h
    cell = source.crop((left + 2, top + 2, left + cell_w - 2, top + cell_h - 2))
    tile = ImageOps.fit(cell, (380, 136), Image.Resampling.LANCZOS, centering=(0.5, 0.46))
    tile.save(folder / f"panorama-{index}.webp", quality=86, method=6)

source = Image.open(Path(__file__).with_name("emblem-source.png")).convert("RGBA")
width, height = source.size
size = 96
sheet = Image.new("RGBA", (6 * size, 6 * size))
for index in range(36):
    row, col = divmod(index, 6)
    x0, x1 = round(col * width / 6), round((col + 1) * width / 6)
    y0, y1 = round(row * height / 6), round((row + 1) * height / 6)
    cell = source.crop((x0 + 1, y0 + 1, x1 - 1, y1 - 1))
    alpha = cell.getchannel("A")
    bounds = alpha.point(lambda a: 255 if a >= 96 else 0).getbbox()
    assert bounds, index
    cell = cell.crop(bounds)
    cell.thumbnail((size - 8, size - 8), Image.Resampling.LANCZOS)
    sheet.alpha_composite(cell, (col * size + (size - cell.width) // 2, row * size + (size - cell.height) // 2))
sheet.save(folder / "emblems.webp", quality=88, method=6, exact=True)
