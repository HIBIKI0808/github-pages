"""似ている写真（連写・同じ場面）を見つけて src/similar.json に書く。

  python tools/similar_photos.py

{ "ABCDEFGH": "グループ名", ... } の形。同じグループの写真は、同じ場面のなかで2枚以上使わない。
判定：縮小した画像の明暗パターン(dHash) と 色の分布 の両方が近いもの。
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / 'public' / 'photos'


def feats(path):
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    g = np.asarray(im.convert('L').resize((17, 16), Image.BILINEAR), dtype=np.float32)
    dh = (g[:, 1:] > g[:, :-1]).flatten()
    col = np.asarray(im.resize((6, 6), Image.BILINEAR), dtype=np.float32).flatten() / 255
    hist = np.concatenate([np.histogram(np.asarray(im.resize((64, 64)))[..., c], bins=12, range=(0, 256))[0] for c in range(3)]).astype(np.float32)
    hist /= hist.sum()
    return dh, col, hist


def main():
    files = sorted(PHOTOS.rglob('*.jpg'))
    keys = [f.stem[4:12] for f in files]
    F = [feats(f) for f in files]
    n = len(files)
    parent = list(range(n))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    pairs = []
    for i in range(n):
        for j in range(i + 1, n):
            ham = int((F[i][0] != F[j][0]).sum())  # 0〜256
            cd = float(np.abs(F[i][1] - F[j][1]).mean())
            hd = float(np.minimum(F[i][2], F[j][2]).sum())  # 色分布の重なり 0〜3
            if (ham < 70 and cd < 0.09) or (ham < 100 and hd > 0.8 and cd < 0.085):
                pairs.append((keys[i], keys[j], ham, round(cd, 3), round(hd, 2)))
                parent[find(i)] = find(j)
    groups = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)
    out = {}
    for gi, members in enumerate(g for g in groups.values() if len(g) > 1):
        for m in members:
            out[keys[m]] = f'g{gi}'
    (ROOT / 'src' / 'similar.json').write_text(json.dumps(out, indent=1))
    for p in pairs:
        print(*p)
    print(len([g for g in groups.values() if len(g) > 1]), 'groups,', len(out), 'photos')


if __name__ == '__main__':
    main()
