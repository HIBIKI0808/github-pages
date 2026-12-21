# 父の還暦祝いムービー

設計は [DESIGN.md](DESIGN.md)、カット割りのデータは [src/timeline.ts](src/timeline.ts) です。

## 使い方

```bash
npm install
```

素材を置く（Git には入りません）:
- 写真を時代別に仕分け: `python3 tools/sort_photos.py <写真フォルダ> assets/photos_sorted`
- キャラ画像（1〜6.webp）: `assets/chara/src/`
- 曲: `public/audio/song.mp3`（置けば自動で入ります。共有ページの音源URLから取得）

```bash
npm run prepare   # 写真の縮小・キャラの白背景抜き・写真の索引づくり
python tools/process_photos.py <モデルフォルダ>  # 奥行きマップ＋人物の切り抜き（要: pip install "rembg[cpu]" onnxruntime）
npm run studio    # ブラウザでプレビュー（好きな位置にシークして確認）
npm run proxy     # 540p で書き出し（確認用）
npm run render    # 1080p で本番書き出し
```

## 直し方
- 歌詞 → `src/lyrics.ts` の `LYRICS_TEXT` に貼るだけ（画面に出る文字は歌詞だけ）。曲に合わせるときは `TIMING` に各行の開始秒を書く
- 秒数・写真・テロップ・カメラワーク・キャラの動き → `src/timeline.ts` を書き換えるだけ
- 写真の時代分け → `tools/photo_eras.py` を書き換えて `sort_photos.py` を再実行

## 立体の演出
- `layout: 'depth'` … 写真をAIの奥行きマップで凸凹にした3Dの板に貼り、カメラを動かして立体的に見せる（Three.js）
- `pop: true` … 人物を切り抜いて額から飛び出させ、背景はセピアに沈める（クロマキー風）
- `bgPhoto` … 背景いっぱいに奥行き写真を敷く
