"""public/photos の各写真の実際の大きさ(px) を src/photoSizes.json に書く。
画面ではこの大きさより大きく表示しない（引き伸ばさない）ために使う。"""
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
out = {}
for p in sorted((ROOT / 'public' / 'photos').rglob('*.jpg')):
    im = ImageOps.exif_transpose(Image.open(p))
    out[p.stem[4:12]] = list(im.size)
(ROOT / 'src' / 'photoSizes.json').write_text(json.dumps(out))
print(len(out))
