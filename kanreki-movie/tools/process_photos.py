"""写真の立体化用の下ごしらえ。
- 奥行きマップ（Depth Anything V2 small）→ public/depth/<時代>/<名前>.png（白いほど手前）
- 人物の切り抜き（rembg / u2net_human_seg）→ public/cutout/<時代>/<名前>.png（透過PNG）
- 切り抜きの面積・位置 → src/photoMeta.json（飛び出し演出に使えるかの判断に使う）

モデルは GitHub のリリースから取得して <モデルフォルダ> に置く:
  https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
  https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx

使い方: python tools/process_photos.py <モデルフォルダ>   （kanreki-movie フォルダで実行）
"""
import json, os, shutil, sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

models = sys.argv[1]
os.makedirs(os.path.expanduser("~/.u2net"), exist_ok=True)
dst_model = os.path.expanduser("~/.u2net/u2net_human_seg.onnx")
if not os.path.exists(dst_model):
    shutil.copy(os.path.join(models, "u2net_human_seg.onnx"), dst_model)
from rembg import new_session, remove  # noqa: E402  (モデルを置いてから読み込む)

depth_sess = ort.InferenceSession(os.path.join(models, "depth_anything_v2_vits.onnx"))
seg_sess = new_session("u2net_human_seg")
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def depth_map(img: Image.Image) -> Image.Image:
    x = np.asarray(img.convert("RGB").resize((518, 518), Image.BICUBIC), np.float32) / 255.0
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None]
    d = depth_sess.run(None, {depth_sess.get_inputs()[0].name: x})[0][0]
    lo, hi = np.percentile(d, 2), np.percentile(d, 98)
    d = np.clip((d - lo) / max(1e-6, hi - lo), 0, 1)
    w, h = img.size
    s = 512 / max(w, h)
    out = Image.fromarray((d * 255).astype(np.uint8)).resize((round(w * s), round(h * s)), Image.BICUBIC)
    return out.filter(ImageFilter.GaussianBlur(2))  # 境目で網目が裂けないように少しぼかす


meta_path = "src/photoMeta.json"
meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
eras = sorted(e for e in os.listdir("public/photos") if not e.startswith("."))
for era in eras:
    for f in sorted(os.listdir(f"public/photos/{era}")):
        key = f[4:12]
        src = f"public/photos/{era}/{f}"
        name = os.path.splitext(f)[0] + ".png"
        dp, cp = f"public/depth/{era}/{name}", f"public/cutout/{era}/{name}"
        os.makedirs(os.path.dirname(dp), exist_ok=True)
        os.makedirs(os.path.dirname(cp), exist_ok=True)
        img = Image.open(src)
        if not os.path.exists(dp):
            depth_map(img).save(dp)
        if not os.path.exists(cp):
            remove(img, session=seg_sess, post_process_mask=True).save(cp)
        a = np.asarray(Image.open(cp))[:, :, 3] > 128
        ys, xs = np.nonzero(a)
        h, w = a.shape
        meta[key] = {
            "depth": f"depth/{era}/{name}",
            "cutout": f"cutout/{era}/{name}",
            "area": round(float(a.mean()), 4),  # 人物が写真の何割を占めるか
            "bbox": [round(xs.min() / w, 3), round(ys.min() / h, 3), round(xs.max() / w, 3), round(ys.max() / h, 3)] if len(xs) else None,
            "aspect": round(w / h, 4),
        }
        print(era, key, meta[key]["area"], flush=True)
json.dump(meta, open(meta_path, "w"), indent=1)
print("done", len(meta))
