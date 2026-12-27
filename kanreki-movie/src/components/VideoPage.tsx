// 動画を1本、写真と同じ「白いフチの紙」に入れて見せる（縦の動画もそのまま。引き伸ばさない）
import React from 'react';
import { AbsoluteFill, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const PAPER = '#f3ebdd';

export const VideoPage: React.FC<{ src: string; startAt: number; volume: number }> = ({ src, startAt, volume }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const en = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const p = frame / durationInFrames;
  // 縦動画 720x1280 → 画面の高さに合わせて 900px（元より小さいので引き伸ばしなし）
  const h = 900, w = (h * 720) / 1280, border = 16;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div style={{ position: 'absolute', left: 960 - w / 2 - border, top: 520 - h / 2 - border, padding: border, background: '#fffdf8',
        boxShadow: '0 14px 34px rgba(60,40,20,.3), 0 2px 4px rgba(60,40,20,.2)',
        opacity: Math.min(1, en * 2), transform: `translate(${(p - 0.5) * 30}px, ${(1 - en) * -60}px) rotate(${-1.2 + p * 0.8}deg)` }}>
        <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startAt * fps)} volume={volume} muted={volume === 0}
          style={{ width: w, height: h, display: 'block', objectFit: 'cover' }} />
      </div>
    </AbsoluteFill>
  );
};
