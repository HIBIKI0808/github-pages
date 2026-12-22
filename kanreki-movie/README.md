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
python tools/process_photos.py <モデルフォルダ>  # 写真の縦横比など（src/photoMeta.json）
python tools/slice_poses.py     # assets/chara_src/<who>_poses.jpg（2段×5列のポーズ表）→ public/chara/<who>/<pose>.png
python tools/similar_photos.py  # 似ている写真のグループ → src/similar.json
npm run studio    # ブラウザでプレビュー（好きな位置にシークして確認）
npm run proxy     # 540p で書き出し（確認用）
npm run render    # 1080p で本番書き出し
```

## 直し方
- 歌詞 → `public/lyrics.txt` に貼る（家族のことが書かれているので公開リポジトリには入れない）。曲の区切りは `src/lyrics.ts` の `SECTIONS`、行ごとに合わせたい時は `TIMING`
- 秒数・写真・テロップ・カメラワーク・キャラの動き → `src/timeline.ts` を書き換えるだけ
- 写真の時代分け → `tools/photo_eras.py` を書き換えて `sort_photos.py` を再実行

## 立体の演出
- 場面の並び・秒数・使う写真 … `src/timeline.ts` の `SCENES`
- キャラの物語（ポーズ・動き・風景）… `src/Stories.tsx`。キャラは `beats`（何秒に・どこへ・どのポーズ）で動かす
- 写真の並べ方・最低表示時間 … `src/components/PhotoPages.tsx` の `MIN_SEC`
- 手描き風の線 … `src/components/Sketch.tsx`（rough.js）、風景パーツ … `src/components/Scenery.tsx`
