import React from 'react';
import { continueRender, delayRender, getStaticFiles, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/yomogi/400.css'; // 鉛筆で書いたような手書きフォント（同梱。ネットなしでも書き出せる）
import { LyricLine, lyricLines } from '../lyrics';

export const FONT = '"Yomogi", cursive';
// 歌詞（public/lyrics.txt）とフォントを読み込み終わるまで描画を待つ
let LINES: LyricLine[] = [];
const handle = delayRender('lyrics');
const hasLyrics = getStaticFiles().some((f) => f.name === 'lyrics.txt');
(hasLyrics ? fetch(staticFile('lyrics.txt')).then((r) => r.text()) : Promise.resolve(''))
  .then((txt) => {
    LINES = lyricLines(txt);
    return document.fonts.load(`400 48px "Yomogi"`, `${txt}いつもありがとう`);
  })
  .catch(() => undefined)
  .finally(() => continueRender(handle));

// 歌詞：画面の下に小さめに。左から右へ、書いていくように出て、行の終わりにすっと消える。
// 読みやすさ優先：白い手書き文字に、こげ茶のふちどり。後ろだけうっすら暗くする。
export const Lyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const line = LINES.find((l) => t >= l.from && t < l.to);
  if (!line) return null;
  const chars = [...line.text];
  const writeSec = Math.min(1.8, 0.09 * chars.length + 0.3);
  const w = interpolate(t, [line.from, line.from + writeSec], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = interpolate(t, [line.to - 0.25, line.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const edge = w * 110; // 書いている先っぽ（%）
  const mask = `linear-gradient(90deg, #000 ${edge - 10}%, transparent ${edge}%)`;
  return (
    <>
      {/* 文字の後ろだけ、うっすら暗くして読みやすく（帯にはしない） */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 190, opacity: out,
        background: 'radial-gradient(ellipse 52% 70% at 50% 78%, rgba(30,22,14,.42), rgba(30,22,14,0) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 46, textAlign: 'center', fontFamily: FONT, opacity: out }}>
        <span style={{ display: 'inline-block', fontSize: 58, color: '#fffdf6', letterSpacing: '0.06em',
          WebkitTextStroke: '6px rgba(45,34,22,.75)', paintOrder: 'stroke fill',
          textShadow: '0 2px 6px rgba(30,22,14,.6)',
          WebkitMaskImage: mask, maskImage: mask }}>
          {line.text}
        </span>
      </div>
    </>
  );
};
