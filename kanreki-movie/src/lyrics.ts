// ★歌詞：public/lyrics.txt に曲の歌詞をそのまま貼る（[Verse 1] などの見出しで区切る）。
//   ・家族のことが書かれているので、公開リポジトリには入れない（public/ は git に入らない）
//   ・1行 ＝ 画面に出る1行
//   ・見出し行（[ ] で囲んだ行）は画面には出ない。下の SECTIONS の順に、その区間の中へ行を並べる
// 画面に出る文字は歌詞だけです（日付・年号・テロップは出しません）。
// 曲の区切り（秒）。音の解析で、サビが 1:05・2:41・4:18 の3回、1番と2番のAメロが同じメロディー（96.5秒ずれ）と分かったので、それに合わせた。
// 3番は 3:51〜3:56 で一度音が引くので、前半4行と後半4行に分けてある。
// ずれていたら、ここの秒数を直すだけで全部の行が動く。行ごとに細かく合わせたい時は TIMING に行数ぶん書く。
export const SECTIONS: [number, number][] = [
  [14, 64.5], // Verse 1
  [65, 100], // Chorus
  [111.5, 161], // Verse 2
  [161.5, 197], // Chorus
  [201, 230.5], // Verse 3 前半（4行）
  [236, 257.5], // Verse 3 後半（4行）
  [258.5, 294], // Chorus
  [297, 334], // Outro
];
export const TIMING: number[] = [];

export type LyricLine = { text: string; from: number; to: number };

const parse = (src: string) => {
  const blocks: string[][] = [];
  for (const raw of src.split('\n')) {
    const l = raw.trim();
    if (!l) continue;
    if (/^\[.*\]$/.test(l)) { blocks.push([]); continue; }
    if (!blocks.length) blocks.push([]);
    blocks[blocks.length - 1].push(l);
  }
  // Verse 3 は前半・後半の2区間に分ける（8行なら4行ずつ）
  return blocks.flatMap((b, i) => (i === 4 && b.length === 8 ? [b.slice(0, 4), b.slice(4)] : [b]));
};

export const lyricLines = (src: string): LyricLine[] => {
  const blocks = parse(src);
  const out: LyricLine[] = [];
  blocks.forEach((lines, bi) => {
    const sec = SECTIONS[bi];
    if (!sec) return;
    const [a, b] = sec;
    const w = lines.map((l) => 4 + [...l].length); // 文字数で長さを配分
    const total = w.reduce((x, y) => x + y, 0);
    let t = a;
    lines.forEach((text, i) => {
      const d = ((b - a) * w[i]) / total;
      out.push({ text, from: t, to: t + d - 0.25 });
      t += d;
    });
  });
  if (TIMING.length === out.length) return out.map((l, i) => ({ ...l, from: TIMING[i], to: i + 1 < out.length ? TIMING[i + 1] - 0.25 : l.to }));
  return out;
};
