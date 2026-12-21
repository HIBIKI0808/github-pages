import React from 'react';
import { continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/klee-one/600.css'; // フォントは同梱（ネットなしでも書き出せる）
import { LYRICS_TEXT, lyricLines } from '../lyrics';

export const FONT = '"Klee One", serif';
// 歌詞に使う文字のフォントを読み込み終わるまで描画を待つ
const handle = delayRender('font');
document.fonts.load(`600 60px "Klee One"`, LYRICS_TEXT || 'あ').then(() => continueRender(handle), () => continueRender(handle));

const LINES = lyricLines();

// 歌詞：1行ずつ、1文字ずつふわっと出て、次の行の前にフェードアウト
export const Lyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const line = LINES.find((l) => t >= l.from && t < l.to);
  if (!line) return null;
  const lf = (t - line.from) * fps;
  const chars = [...line.text];
  const per = Math.min(3, (fps * 1.2) / chars.length); // 1行を約1.2秒以内で出し切る
  const out = interpolate(t, [line.to - 0.35, line.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 230, textAlign: 'center', fontFamily: FONT, opacity: out }}>
      <span style={{ display: 'inline-block', padding: '10px 40px', fontSize: chars.length > 22 ? 56 : 68, fontWeight: 600, color: '#fffaf0', letterSpacing: '0.06em',
        textShadow: '0 2px 4px rgba(0,0,0,.8), 0 0 18px rgba(0,0,0,.6)', background: 'radial-gradient(ellipse at center, rgba(0,0,0,.38), rgba(0,0,0,0) 72%)' }}>
        {chars.map((ch, i) => {
          const k = interpolate(lf, [i * per, i * per + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{ch === ' ' || ch === '　' ? '\u00a0' : ch}</span>;
        })}
      </span>
    </div>
  );
};
