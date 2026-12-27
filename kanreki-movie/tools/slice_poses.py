"""ポーズ表（白背景・2段×5列）を 1ポーズずつ切り出して背景を透明にする。

  python tools/slice_poses.py   → public/chara/<who>/<pose>.png

並び（どのシートも共通）:
  上段: wave(手をふる) heart(ハート) peace(ピース) open(両手を広げる) jump(ジャンプ)
  下段: think(腕組み) shy(てれる) wave2(反対の手でふる) crouch(しゃがむ) hips(腰に手)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets' / 'chara_src'
OUT = ROOT / 'public' / 'chara'
POSES = ['wave', 'heart', 'peace', 'open', 'jump', 'think', 'shy', 'wave2', 'crouch', 'hips']
HEIGHT = 720  # 書き出す高さ（足元をそろえるため、全ポーズ同じキャンバス高にする）


def runs(mask1d, min_gap):
    """True が続く区間を返す（min_gap 未満のすき間はつなげる）"""
    idx = np.flatnonzero(mask1d)
    if not len(idx):
        return []
    out, s, p = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - p > min_gap:
            out.append((s, p + 1))
            s = i
        p = i
    out.append((s, p + 1))
    return out


def key_white(rgb):
    """外側から白をたどって透明に（白いシャツなど内側の白は残す）。腕と体の間の閉じた白も消す。"""
    a = rgb.astype(np.int16)
    whiteish = (a.min(axis=2) > 228) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    lab, n = ndimage.label(whiteish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # 閉じたすき間：ほぼ純白で、ある程度の大きさがあるもの
    pure = (a.min(axis=2) > 243)
    lab2, n2 = ndimage.label(pure & ~bg)
    if n2:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        big = [i + 1 for i, s in enumerate(sizes) if s > 260]
        bg |= np.isin(lab2, big)
    # 縁をやわらかく
    alpha = (~bg).astype(np.float32)
    alpha = ndimage.binary_erosion(alpha > 0.5, iterations=1).astype(np.float32)
    # 隣のポーズの切れはし（小さなかたまり）は捨てる
    lab3, n3 = ndimage.label(alpha > 0.5)
    if n3 > 1:
        sizes = ndimage.sum(np.ones_like(lab3), lab3, range(1, n3 + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.04]
        alpha = np.isin(lab3, keep).astype(np.float32)
    alpha = ndimage.gaussian_filter(alpha, 0.7)
    return (alpha * 255).clip(0, 255).astype(np.uint8)


def slice_sheet(who):
    img = Image.open(SRC / f'{who}_poses.jpg').convert('RGB')
    rgb = np.asarray(img)
    ink = rgb.min(axis=2) < 215
    rows = [r for r in runs(ink.any(axis=1), 25) if r[1] - r[0] > 80]
    if len(rows) != 2:
        sys.exit(f'{who}: 段が {len(rows)} 個見つかりました')
    figs = []
    for (y0, y1) in rows:
        for gap in (14, 8, 4, 2, 1):
            cols = [c for c in runs(ink[y0:y1].sum(axis=0) > 1, gap) if c[1] - c[0] > 40]
            if len(cols) == 5:
                break
        if len(cols) != 5:
            # 髪などが隣とくっついている時：5等分の位置の近くで一番インクの少ない縦線で切る
            prof = ink[y0:y1].sum(axis=0)
            xs = np.flatnonzero(prof > 1)
            a, b = xs[0], xs[-1] + 1
            w = (b - a) / 5
            cuts = [a]
            for k in range(1, 5):
                c = int(a + k * w)
                lo, hi = int(c - w * 0.15), int(c + w * 0.15)
                cuts.append(lo + int(np.argmin(prof[lo:hi])))
            cuts.append(b)
            cols = list(zip(cuts[:-1], cuts[1:]))
        if len(cols) != 5:
            sys.exit(f'{who}: 列が {len(cols)} 個見つかりました')
        figs += [(x0, y0, x1, y1) for (x0, x1) in cols]
    (OUT / who).mkdir(parents=True, exist_ok=True)
    # 立ちポーズの高さを基準に縮尺をそろえる（しゃがみ・ジャンプも同じ倍率）
    heights = []
    for (x0, y0, x1, y1) in figs:
        ys = np.flatnonzero(ink[y0:y1, x0:x1].any(axis=1))
        heights.append(ys[-1] - ys[0])
    scale = HEIGHT / np.median(heights)
    for pose, (x0, y0, x1, y1) in zip(POSES, figs):
        pad = 6
        crop = rgb[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]
        alpha = key_white(crop)
        ys, xs = np.nonzero(alpha > 10)
        crop, alpha = crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1], alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        im = Image.fromarray(np.dstack([crop, alpha]), 'RGBA')
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
        im.save(OUT / who / f'{pose}.png')
    # ふつうの立ち姿（最初にもらった1枚）も同じ高さで stand.png に
    base = ROOT / 'public' / 'chara' / f'{who}.png'
    if base.exists():
        im = Image.open(base).convert('RGBA')
        im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS).save(OUT / who / 'stand.png')
    else:
        # 立ち姿の1枚がない人（wifeA・wifeC）は「腰に手」を立ち姿に使う
        Image.open(OUT / who / 'hips.png').save(OUT / who / 'stand.png')
    print(who, 'ok', [f'{p}' for p in POSES])


if __name__ == '__main__':
    # wifeA・wifeC はあとから足したポーズ表
    for who in sys.argv[1:] or ['father', 'mother', 'childA', 'childB', 'childC', 'childD', 'wifeA', 'wifeC']:
        slice_sheet(who)


def write_sizes():
    """各ポーズ画像の大きさ（px）を src/charaSizes.json に。画面ではこの比率のまま縮める。"""
    import json
    sizes = {}
    for d in sorted(OUT.iterdir()):
        if d.is_dir():
            sizes[d.name] = {p.stem: list(Image.open(p).size) for p in sorted(d.glob('*.png'))}
    (ROOT / 'src' / 'charaSizes.json').write_text(json.dumps(sizes, indent=1))


write_sizes()
