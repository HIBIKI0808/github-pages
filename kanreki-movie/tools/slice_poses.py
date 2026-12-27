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
    """外側から白をたどって透明に（白いシャツなど内側の白は残す）。腕と体の間の閉じた白も消す。
    縁は「白と線がまざった色」から透け具合を計算し、白っぽさを抜いてなじませる（白いフチが残らないように）。
    戻り値: (色, 透明度)"""
    a = rgb.astype(np.int16)
    mn = a.min(axis=2)
    whiteish = (mn > 228) & ((a.max(axis=2) - mn) < 22)
    lab, n = ndimage.label(whiteish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # 閉じたすき間：ほぼ純白で、ある程度の大きさがあるもの
    pure = (mn > 243)
    lab2, n2 = ndimage.label(pure & ~bg)
    if n2:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        big = [i + 1 for i, s in enumerate(sizes) if s > 260]
        bg |= np.isin(lab2, big)
    # 閉じたすき間（ハートの手の中、髪と肩の間など）：背景の紙と同じ明るさの白。白い服は少し暗いので残る
    L = a.mean(axis=2)
    bg_level = L[bg].mean() if bg.any() else 250
    cand = (mn > 232) & ((a.max(axis=2) - mn) < 18) & ~bg
    lab5, n5 = ndimage.label(cand)
    if n5:
        idx = np.arange(1, n5 + 1)
        sz = ndimage.sum(np.ones_like(lab5), lab5, idx)
        mu = ndimage.mean(L, lab5, idx)
        hole = [i for i, s_, m_ in zip(idx, sz, mu) if s_ > 20 and m_ >= bg_level - 3.5]
        bg |= np.isin(lab5, hole)
    # 細いすき間（髪と腕の間など、幅が数px）：色がほぼない白なら背景。白い服は少し色があるか、幅が広い
    sat = a.max(axis=2) - mn
    cand2 = (mn > 215) & (sat < 25) & ~bg
    lab6, n6 = ndimage.label(cand2)
    if n6:
        idx = np.arange(1, n6 + 1)
        width = ndimage.maximum(ndimage.distance_transform_edt(cand2), lab6, idx)
        ms = ndimage.mean(sat, lab6, idx)
        ml = ndimage.mean(L, lab6, idx)
        cy = [c[0] for c in ndimage.center_of_mass(cand2, lab6, idx)]
        foot = mn.shape[0] * 0.86  # 白いくつは残す（足元は対象外）
        thin = [i for i, w_, s_, l_, y_ in zip(idx, width, ms, ml, cy) if w_ <= 4 and s_ < 12 and l_ >= 244 and y_ < foot]
        bg |= np.isin(lab6, thin)
    # 縁の帯：背景のすぐそば（4px以内）で、背景から明るい色のままたどれる所（線の内側の白い服には届かない）
    light = mn > 120
    near = ndimage.binary_dilation(bg, iterations=7)
    lab4, _ = ndimage.label((light & near) | bg)
    band = np.isin(lab4, np.unique(lab4[bg])) & ~bg
    alpha = np.ones(mn.shape, np.float32)
    alpha[bg] = 0
    # 白(255)と線の色(約60)のまざり具合 → 透け具合
    alpha[band] = np.clip((255 - mn[band]) / 195.0, 0, 1)
    # 隣のポーズの切れはし（小さなかたまり）は捨てる
    lab3, n3 = ndimage.label(alpha > 0.5)
    if n3 > 1:
        sizes = ndimage.sum(np.ones_like(lab3), lab3, range(1, n3 + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.04]
        body = ndimage.binary_dilation(np.isin(lab3, keep), iterations=3)
        alpha[~body] = 0
    alpha = ndimage.gaussian_filter(alpha, 0.5)
    # 白を抜いた本来の色に戻す（半透明の所が白っぽく光らないように）
    af = np.clip(alpha, 1e-3, 1)[..., None]
    col = (a - 255 * (1 - af)) / af
    col = np.where(alpha[..., None] < 0.999, np.clip(col, 0, 255), a)
    return col.astype(np.uint8), (alpha * 255).clip(0, 255).astype(np.uint8)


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
        crop, alpha = key_white(crop)
        ys, xs = np.nonzero(alpha > 10)
        crop, alpha = crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1], alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        im = Image.fromarray(np.dstack([crop, alpha]), 'RGBA')
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
        im.save(OUT / who / f'{pose}.png')
    # ふつうの立ち姿（最初にもらった1枚）も同じ高さで stand.png に
    base = ROOT / 'public' / 'chara' / f'{who}.png'
    stand_src = {'childA': 1, 'childB': 2, 'childC': 3, 'childD': 4, 'father': 5, 'mother': 6}.get(who)
    src = ROOT / 'assets' / 'chara' / 'src' / f'{stand_src}.webp'
    if stand_src and src.exists():
        # 最初にもらった1枚の立ち姿も、同じ方法で白を抜き直す
        im = Image.open(src).convert('RGBA')
        flat = Image.new('RGB', im.size, (255, 255, 255)); flat.paste(im, mask=im.split()[3])
        col, al = key_white(np.pad(np.asarray(flat), ((8, 8), (8, 8), (0, 0)), constant_values=255))
        ys, xs = np.nonzero(al > 10)
        col, al = col[ys.min():ys.max() + 1, xs.min():xs.max() + 1], al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        im = Image.fromarray(np.dstack([col, al]), 'RGBA')
        im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS).save(OUT / who / 'stand.png')
    elif base.exists():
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
