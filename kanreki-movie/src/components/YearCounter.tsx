import React from 'react';
import { interpolate } from 'remotion';
import { ease } from '../lib';
import { FONT } from './Telop';

// 年号カウンター：数字が縦にカタカタ回る（オドメーター）
export const YearCounter: React.FC<{ from: number; to: number; frame: number; fps: number; ink: string; label: string }> = ({ from, to, frame, fps, ink, label }) => {
  const p = ease(interpolate(frame, [fps * 0.3, fps * 1.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const v = from + (to - from) * p;
  const H = 70;
  const digits = [1000, 100, 10, 1].map((k) => {
    // 下の桁が繰り上がる直前だけ回る（本物のメーターと同じ動き）
    const base = Math.floor(v / k) % 10;
    const roll = k === 1 ? v % 1 : Math.min(1, Math.max(0, (v % k) - (k - 1)));
    const d = base + roll;
    return (
      <div key={k} style={{ height: H, overflow: 'hidden', width: 42 }}>
        <div style={{ transform: `translateY(${-d * H}px)` }}>
          {[...'01234567890'].map((n, i) => <div key={i} style={{ height: H, lineHeight: `${H}px`, textAlign: 'center' }}>{n}</div>)}
        </div>
      </div>
    );
  });
  return (
    <div style={{ position: 'absolute', right: 60, top: 40, color: ink, fontFamily: FONT, textAlign: 'right' }}>
      <div style={{ display: 'flex', fontSize: 62, fontWeight: 600, padding: '0 14px', background: 'rgba(255,255,255,.22)', borderRadius: 12, border: `2px solid ${ink}55` }}>{digits}</div>
      <div style={{ fontSize: 26, marginTop: 6, opacity: 0.85 }}>{label}</div>
    </div>
  );
};
