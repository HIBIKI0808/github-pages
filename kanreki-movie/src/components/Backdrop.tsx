import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { CamState, SKIES } from '../lib';
import type { Sky } from '../timeline';
import { HEIGHT, WIDTH } from '../timeline';

// 丘のシルエット（なめらかな波）を SVG パスで作る
const hillPath = (seed: number, amp: number, base: number, w: number) => {
  const pts: string[] = [];
  for (let x = -200; x <= w + 200; x += 40) {
    const y = base - amp * (0.55 * Math.sin(x / 260 + seed) + 0.3 * Math.sin(x / 113 + seed * 2.3) + 0.15 * Math.sin(x / 57 + seed * 5));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M-200,${HEIGHT} L${pts.join(' L')} L${w + 200},${HEIGHT} Z`;
};

export const Backdrop: React.FC<{ sky: Sky; cam: CamState; scroll: number; bgPhoto?: string; frame: number }> = ({ sky, cam, scroll, bgPhoto, frame }) => {
  const c = SKIES[sky];
  const night = sky === 'night' || sky === 'dusk';
  // 奥の層ほど動きが小さい＝パララックス
  const layers = [
    { k: 0.15, amp: 90, base: 700, seed: 1 },
    { k: 0.35, amp: 60, base: 790, seed: 4 },
    { k: 0.6, amp: 40, base: 870, seed: 7 },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(${c.top}, ${c.bottom})` }} />
      {bgPhoto ? (
        <AbsoluteFill style={{ opacity: 0.55, transform: `scale(${1.15 + cam.scale * 0.05}) translateX(${-cam.x * 0.08}px)` }}>
          <Img src={staticFile(bgPhoto)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(6px) saturate(1.1)' }} />
          <AbsoluteFill style={{ background: `linear-gradient(transparent 40%, ${c.bottom})` }} />
        </AbsoluteFill>
      ) : null}
      {/* 太陽 / 月 */}
      <div
        style={{
          position: 'absolute', left: 1450 - cam.x * 0.05, top: night ? 120 : 160 + Math.sin(frame / 60) * 6,
          width: 170, height: 170, borderRadius: '50%',
          background: night ? '#fff8dc' : 'radial-gradient(#fffbe8, #ffe9a8)',
          boxShadow: night ? '0 0 80px 20px rgba(255,248,220,.35)' : '0 0 120px 40px rgba(255,236,170,.6)',
          opacity: sky === 'paper' ? 0 : 0.95,
        }}
      />
      <svg width={WIDTH} height={HEIGHT} style={{ position: 'absolute', inset: 0 }}>
        {layers.map((l, i) => (
          <g key={i} transform={`translate(${(-cam.x * l.k - scroll * l.k) % 1000} ${cam.y * l.k * 0.5})`}>
            <path d={hillPath(l.seed, l.amp, l.base, WIDTH + 1000)} fill={c.hill[i]} opacity={sky === 'paper' ? 0.6 : 1} />
          </g>
        ))}
      </svg>
      <Road color={c.road} scroll={scroll + cam.x} paper={sky === 'paper'} />
    </AbsoluteFill>
  );
};

// 一本の道：手前が広い台形＋流れる破線
const Road: React.FC<{ color: string; scroll: number; paper: boolean }> = ({ color, scroll, paper }) => {
  const top = 905;
  const dashes = [];
  const off = ((scroll * 1.2) % 120 + 120) % 120;
  for (let x = -120; x < WIDTH + 120; x += 120) dashes.push(<rect key={x} x={x - off} y={top + 70} width={60} height={8} rx={4} fill="rgba(255,255,255,.7)" />);
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M0,${top + 10} Q${WIDTH / 2},${top - 25} ${WIDTH},${top + 10} L${WIDTH},${HEIGHT} L0,${HEIGHT} Z`} fill={color} stroke={paper ? '#8a7659' : 'rgba(0,0,0,.08)'} strokeWidth={paper ? 3 : 2} strokeDasharray={paper ? '14 8' : undefined} />
      {dashes}
    </svg>
  );
};
