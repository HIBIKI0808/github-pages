#!/usr/bin/env bash
# assets/ の素材を Remotion 用に public/ へ書き出す（写真は縮小、キャラは白背景を透過）
# 使い方: bash tools/prepare_public.sh <キャラ画像フォルダ（1〜6.webp）>
set -euo pipefail
cd "$(dirname "$0")/.."
CHARA_SRC=${1:-assets/chara/src}
mkdir -p public/photos public/chara assets/chara
# 写真: 長辺1600pxに縮小
for d in assets/photos_sorted/[0-9]*/; do
  e=$(basename "$d"); mkdir -p "public/photos/$e"
  for f in "$d"*.jpg; do
    out="public/photos/$e/$(basename "$f")"
    [ -f "$out" ] || convert "$f" -resize '1600x1600>' -quality 85 "$out"
  done
done
# キャラ: 四隅から白を塗りつぶして透過 → 余白を切り詰め
names=(x childA childB childC childD father mother)
for i in 1 2 3 4 5 6; do
  src="$CHARA_SRC/$i.webp"; [ -f "$src" ] || continue
  w=$(identify -format %w "$src"); h=$(identify -format %h "$src")
  convert "$src" -alpha set -fuzz 12% -fill none \
    -draw "color 0,0 floodfill" -draw "color $((w-1)),0 floodfill" \
    -draw "color 0,$((h-1)) floodfill" -draw "color $((w-1)),$((h-1)) floodfill" \
    -channel A -morphology Erode Disk:1 -blur 0x0.7 +channel \
    -trim +repage -resize 'x900>' "public/chara/${names[$i]}.png"
done
ls public/chara
# 写真の索引（ファイル名先頭8文字 → パス）を書き出す
node -e '
const fs=require("fs"),p=require("path");const idx={},eras={};
for(const e of fs.readdirSync("public/photos").sort()){eras[e]=[];
 for(const f of fs.readdirSync(p.join("public/photos",e)).sort()){const k=f.slice(4,12);idx[k]=`photos/${e}/${f}`;eras[e].push(k);}}
fs.writeFileSync("src/photoIndex.json",JSON.stringify({idx,eras},null,1));console.log("photos:",Object.keys(idx).length)'
