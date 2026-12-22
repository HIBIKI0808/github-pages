import React from 'react';
import { continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/yomogi/400.css'; // 鉛筆で書いたような手書きフォント（同梱。ネットなしでも書き出せる）
import { LYRICS_TEXT, lyricLines } from '../lyrics';

export const FONT = '"Yomogi", cursive';
// 歌詞に使う文字のフォントを読み込み終わるまで描画を待つ
const handle = delayRender('font');
document.fonts.load(`400 48px "Yomogi"`, LYRICS_TEXT || 'あ').then(() => continueRender(handle), () => continueRender(handle));

const LINES = lyricLines();

// 歌詞：画面の下に小さめに。左から右へ、書いていくように出て、行の終わりにすっと消える。
// 目立ちすぎないよう、太字・帯・大きな影はつけない（写真の上でも読めるだけの、うすい白のふち）。
export const Lyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const line = LINES.find((l) => t >= l.from && t < l.to);
  if (!line) return null;
  const chars = [...line.text];
  const writeSec = Math.min(1.8, 0.09 * chars.length + 0.3);
  const w = interpolate(t, [line.from, line.from + writeSec], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = interpolate(t, [line.to - 0.5, line.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const edge = w * 110; // 書いている先っぽ（%）
  const mask = `linear-gradient(90deg, #000 ${edge - 10}%, transparent ${edge}%)`;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontFamily: FONT, opacity: out * 0.95 }}>
      <span style={{ display: 'inline-block', fontSize: 46, color: '#fffdf6', letterSpacing: '0.08em',
        textShadow: '0 0 3px rgba(60,45,30,.55), 0 1px 2px rgba(60,45,30,.5), 0 0 14px rgba(40,30,20,.35)',
        WebkitMaskImage: mask, maskImage: mask }}>
        {line.text}
      </span>
    </div>
  );
};
