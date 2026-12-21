import React from 'react';
import { continueRender, delayRender, interpolate } from 'remotion';
import '@fontsource/klee-one/600.css'; // フォントは同梱（ネットなしでも書き出せる）
import { CUTS } from '../timeline';

export const FONT = '"Klee One", serif';
// 使う文字のフォントを読み込み終わるまで描画を待つ
const allText = CUTS.flatMap((c) => c.telop).join('') + '0123456789第一二三四章出会い家族が増える子育つまた';
const handle = delayRender('font');
document.fonts.load(`600 60px "Klee One"`, allText).then(() => continueRender(handle), () => continueRender(handle));

// 手書き風テロップ：1文字ずつふわっと出て、最後にフェードアウト
export const Telop: React.FC<{ lines: string[]; frame: number; fps: number; durFrames: number; ink: string }> = ({ lines, frame, fps, durFrames, ink }) => {
  if (!lines.length) return null;
  const out = interpolate(frame, [durFrames - fps * 0.7, durFrames - fps * 0.2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let start = fps * 0.6;
  const dark = ink !== '#fffaf0';
  return (
    <div style={{ position: 'absolute', top: 70, width: '100%', textAlign: 'center', opacity: out, fontFamily: FONT }}>
      {lines.map((line, li) => {
        const chars = [...line];
        const s0 = start;
        start += chars.length * 3 + fps * 0.5;
        return (
          <div key={li} style={{ display: 'inline-block', margin: '8px 0', padding: '6px 34px', fontSize: li === 0 ? 74 : 60, fontWeight: 600, color: ink,
            background: dark ? 'rgba(255,253,245,.88)' : 'rgba(20,20,50,.55)', borderRadius: 14, letterSpacing: '0.06em',
            textShadow: dark ? '0 2px 0 #fff' : '0 2px 10px rgba(0,0,0,.5)', opacity: frame > s0 ? 1 : 0 }}>
            {chars.map((ch, ci) => {
              const t = interpolate(frame, [s0 + ci * 3, s0 + ci * 3 + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
              return <span key={ci} style={{ display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 18}px) scale(${0.7 + 0.3 * t})` }}>{ch === ' ' ? '\u00a0' : ch}</span>;
            })}
            <br />
          </div>
        );
      }).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, <br key={`b${i}`} />, el] : [el]), [])}
    </div>
  );
};
