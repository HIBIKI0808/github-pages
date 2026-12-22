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


# 目で見て決めたもの（自動判定の上書き）
SAME = [  # 同じ場面・似た構図
    ('0C6D64BB', 'B9E7429E'), ('0382B879', 'D99315AD'), ('125538F9', 'B942166D'), ('B942166D', '2EDBDDD0'),
    ('FEEB7BCC', '5C4D9564'), ('8DBE8A98', 'EC3D3A92'), ('77D99605', 'FA075686'), ('0E799F85', 'EF3B93F4'),
    ('030BB9AD', 'EF3B93F4'), ('29B0EF6F', 'BBA9F3B3'), ('4BFAF8EE', 'BB3ED58F'), ('41518F83', '79CD33B5'),
    ('1E61D5D7', 'E885B3B2'), ('AF8E7BE1', '05ED219B'), ('AD6B1193', 'AF8E7BE1'), ('C5A9715E', '05ED219B'),
    ('306DE6CC', '78DDB66A'),
]
NOT_SAME = [('41518F83', 'F3C150F5')]  # 似て見えるけど別の場面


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
            pair = {keys[i], keys[j]}
            if any(pair == set(p) for p in NOT_SAME):
                continue
            if any(pair == set(p) for p in SAME) or (ham < 70 and cd < 0.09) or (ham < 100 and hd > 0.8 and cd < 0.085):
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
