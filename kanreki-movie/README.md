# 父の還暦祝いムービー

設計は [DESIGN.md](DESIGN.md)、カット割りのデータは [src/timeline.ts](src/timeline.ts) です。

## 使い方

```bash
npm install
```

素材を置く（Git には入りません）:
- 写真を時代別に仕分け: `python3 tools/sort_photos.py <写真フォルダ> assets/photos_sorted`
- キャラ画像（1〜6.webp）: `assets/chara/src/`
- 曲: `public/audio/song.mp3`（置けば自動で入ります）

```bash
npm run prepare   # 写真の縮小・キャラの白背景抜き・写真の索引づくり
npm run studio    # ブラウザでプレビュー（好きな位置にシークして確認）
npm run proxy     # 540p で書き出し（確認用）
npm run render    # 1080p で本番書き出し
```

## 直し方
- 秒数・写真・テロップ・カメラワーク・キャラの動き → `src/timeline.ts` を書き換えるだけ
- 写真の時代分け → `tools/photo_eras.py` を書き換えて `sort_photos.py` を再実行
