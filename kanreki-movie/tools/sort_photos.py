"""素材フォルダの写真を時代別フォルダへコピー（元ファイルは触らない）。
python3 tools/sort_photos.py <元フォルダ> <出力フォルダ>
"""
import os, sys, shutil, hashlib, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from photo_eras import ERAS, ROTATE_180, UNSURE

src, out = sys.argv[1], sys.argv[2]
files = sorted(f for f in os.listdir(src) if f.lower().endswith((".jpg", ".jpeg")))
seen, by_prefix, dups = {}, {}, []
for f in files:
    h = hashlib.md5(open(os.path.join(src, f), "rb").read()).hexdigest()
    if h in seen: dups.append((f, seen[h])); continue
    seen[h] = f; by_prefix[f[:8]] = f

used, lines = set(), ["# 写真の時代分け（自動生成: tools/sort_photos.py）\n"]
for folder, title, ids in ERAS:
    ids = ids.split()
    d = os.path.join(out, folder); os.makedirs(d, exist_ok=True)
    lines.append(f"\n## {folder} — {title}（{len(ids)}枚）\n")
    for i, p in enumerate(ids, 1):
        f = by_prefix.get(p)
        if not f: print("見つからない:", p); continue
        used.add(p)
        dst = os.path.join(d, f"{i:03d}_{p}.jpg")
        cmd = ["convert", os.path.join(src, f), "-auto-orient"] + (["-rotate", "180"] if p in ROTATE_180 else []) + [dst]
        subprocess.run(cmd, check=True)
        note = (" ※上下反転を補正" if p in ROTATE_180 else "") + (f" ※要確認: {UNSURE[p]}" if p in UNSURE else "")
        lines.append(f"- `{i:03d}_{p}` ← {f}{note}\n")
left = sorted(set(by_prefix) - used)
if left:
    d = os.path.join(out, "98_unsorted"); os.makedirs(d, exist_ok=True)
    for p in left: shutil.copy(os.path.join(src, by_prefix[p]), d)
    lines.append(f"\n## 98_unsorted（{len(left)}枚）\n" + "".join(f"- {by_prefix[p]}\n" for p in left))
lines.append("\n## 重複（同じ画像なので除外）\n" + "".join(f"- {a} = {b}\n" for a, b in dups))
open(os.path.join(out, "INDEX.md"), "w").write("".join(lines))
print(f"unique={len(by_prefix)} sorted={len(used)} unsorted={len(left)} dups={len(dups)}")
