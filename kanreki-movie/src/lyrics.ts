// ★歌詞：下の `` の間に、曲の歌詞をそのまま貼るだけで画面に出ます。
//   ・1行 ＝ 画面に出る1行
//   ・空行 ＝ 間奏など（少し間をあける）
// 画面に出る文字は歌詞だけです（日付・年号・テロップは出しません）。
export const LYRICS_TEXT = `
`;

// 曲に合わせた各行の表示開始（秒）。歌詞の行数と同じ数だけ書けば、その秒数で出ます。
// 空のままなら、START〜END の間に文字数に合わせて自動で並べます（曲が届いたら合わせ直す）。
export const TIMING: number[] = [];
export const START = 15;
export const END = 318;
const BREAK_SECONDS = 4; // 空行ぶんの間

export type LyricLine = { text: string; from: number; to: number };

export const lyricLines = (): LyricLine[] => {
  const raw = LYRICS_TEXT.replace(/^\n+|\n+$/g, '').split('\n').map((l) => l.trim());
  if (!raw.length || (raw.length === 1 && !raw[0])) return [];
  const lines = raw.filter((l) => l);
  let starts: number[];
  if (TIMING.length === lines.length) {
    starts = TIMING;
  } else {
    // 文字数（＋行ごとの最低時間）で重みをつけ、空行の分の間をあけて均等に並べる
    const breaks = raw.filter((l) => !l).length;
    const weights = lines.map((l) => 6 + [...l].length);
    const total = weights.reduce((a, b) => a + b, 0);
    const span = END - START - breaks * BREAK_SECONDS;
    starts = [];
    let t = START, li = 0;
    for (const l of raw) {
      if (!l) { t += BREAK_SECONDS; continue; }
      starts.push(t);
      t += (weights[li++] / total) * span;
    }
  }
  return lines.map((text, i) => ({ text, from: starts[i], to: Math.min(i + 1 < lines.length ? starts[i + 1] - 0.15 : END, starts[i] + 8) }));
};
