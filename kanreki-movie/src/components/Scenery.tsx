// 手描きの風景パーツ（木・家・お日さま・月・星・雲・ビル・花びらなど）
// どれも Sketch の Rough を組み合わせただけ。色は色鉛筆＋水彩っぽい、くすんだ色。
import React from 'react';
import { random } from 'remotion';
import { Rough, hillPath } from './Sketch';

export const INK = '#4a3b2a';
type P = { x: number; y: number; s?: number; frame: number; seed: number; draw?: number; opacity?: number };

export const Tree: React.FC<P & { crown?: string; season?: 'spring' | 'summer' | 'autumn' | 'winter' }> = ({ x, y, s = 1, frame, seed, draw = 1, crown, season = 'summer', opacity }) => {
  const c = crown ?? { spring: '#f3b9c4', summer: '#8fba7a', autumn: '#e0a050', winter: '#ffffff' }[season];
  const h = 220 * s, w = 210 * s;
  return (
    <g opacity={opacity}>
      <Rough frame={frame} seed={seed} draw={draw} shape={{ t: 'path', d: `M${x - 12 * s},${y} L${x - 8 * s},${y - h * 0.55} L${x + 8 * s},${y - h * 0.55} L${x + 13 * s},${y} Z` }} wash="#a07850" fill="#8a6440" hachureGap={6} />
      <Rough frame={frame} seed={seed + 1} draw={Math.max(0, draw * 1.4 - 0.4)} shape={{ t: 'ellipse', x, y: y - h * 0.72, w, h: h * 0.62 }} wash={c} fill={season === 'winter' ? undefined : shade(c)} hachureGap={11} />
      {season === 'winter' ? <Rough frame={frame} seed={seed + 2} draw={draw} shape={{ t: 'curve', pts: [[x - w * 0.42, y - h * 0.82], [x, y - h * 1.02], [x + w * 0.42, y - h * 0.82]] }} stroke="#9ab" /> : null}
    </g>
  );
};

export const House: React.FC<P & { wall?: string; roof?: string; light?: number }> = ({ x, y, s = 1, frame, seed, draw = 1, wall = '#f4e3c4', roof = '#c9705a', light = 0, opacity }) => {
  const w = 300 * s, h = 190 * s;
  const d2 = (a: number) => Math.max(0, Math.min(1, (draw - a) / (1 - a)));
  return (
    <g opacity={opacity}>
      <Rough frame={frame} seed={seed} draw={d2(0)} shape={{ t: 'rect', x: x - w / 2, y: y - h, w, h }} wash={wall} fill={shade(wall)} hachureGap={14} />
      <Rough frame={frame} seed={seed + 1} draw={d2(0.25)} shape={{ t: 'poly', pts: [[x - w * 0.62, y - h], [x, y - h - 150 * s], [x + w * 0.62, y - h]] }} wash={roof} fill={shade(roof)} hachureGap={8} />
      <Rough frame={frame} seed={seed + 2} draw={d2(0.5)} shape={{ t: 'rect', x: x - w * 0.32, y: y - h * 0.62, w: 70 * s, h: 62 * s }} wash={light ? mix('#bcd4e6', '#ffd66b', light) : '#bcd4e6'} />
      <Rough frame={frame} seed={seed + 3} draw={d2(0.6)} shape={{ t: 'rect', x: x + w * 0.1, y: y - 110 * s, w: 64 * s, h: 110 * s }} wash="#9b6b4a" fill="#7a5238" hachureGap={6} />
      <Rough frame={frame} seed={seed + 4} draw={d2(0.7)} shape={{ t: 'rect', x: x + w * 0.22, y: y - h - 120 * s, w: 34 * s, h: 70 * s }} wash="#b0897a" />
      {light > 0 ? <ellipse cx={x - w * 0.32 + 35 * s} cy={y - h * 0.62 + 31 * s} rx={110 * s} ry={90 * s} fill="#ffd66b" opacity={0.25 * light} filter="url(#wc)" /> : null}
    </g>
  );
};

export const Sun: React.FC<P & { color?: string; rays?: boolean }> = ({ x, y, s = 1, frame, seed, draw = 1, color = '#f6c35b', rays = true }) => (
  <g>
    <Rough frame={frame} seed={seed} draw={draw} shape={{ t: 'ellipse', x, y, w: 130 * s, h: 130 * s }} wash={color} fill={shade(color)} stroke="#c98a2a" hachureGap={8} />
    {rays
      ? Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + frame / 400;
          return <Rough key={i} frame={frame} seed={seed + 1 + i} draw={draw} stroke="#d99a3a" sw={2} shape={{ t: 'line', x1: x + Math.cos(a) * 90 * s, y1: y + Math.sin(a) * 90 * s, x2: x + Math.cos(a) * 125 * s, y2: y + Math.sin(a) * 125 * s }} />;
        })
      : null}
  </g>
);

export const Moon: React.FC<P> = ({ x, y, s = 1, frame, seed, draw = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={120 * s} fill="#fff3c4" opacity={0.18} filter="url(#wc)" />
    <Rough frame={frame} seed={seed} draw={draw} stroke="#e8d08a" shape={{ t: 'path', d: `M${x + 20 * s},${y - 62 * s} A62,62 0 1,0 ${x + 20 * s},${y + 62 * s} A48,48 0 1,1 ${x + 20 * s},${y - 62 * s} Z` }} wash="#fbe7a1" fill="#f0d27a" hachureGap={7} />
  </g>
);

export const Star: React.FC<P & { color?: string; twinkle?: boolean }> = ({ x, y, s = 1, frame, seed, draw = 1, color = '#fbe7a1', twinkle = true, opacity = 1 }) => {
  const r = 22 * s;
  const tw = twinkle ? 0.75 + 0.25 * Math.sin(frame / 9 + seed) : 1;
  const pts: [number, number][] = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
  });
  return <Rough frame={frame} seed={seed} draw={draw} opacity={opacity * tw} stroke="#d9b45a" sw={1.6} shape={{ t: 'poly', pts }} wash={color} roughness={1} />;
};

export const Cloud: React.FC<P> = ({ x, y, s = 1, frame, seed, draw = 1, opacity = 1 }) => (
  <Rough frame={frame} seed={seed} draw={draw} opacity={opacity} stroke="#9aa8b5" sw={1.8} wash="#ffffff" washOpacity={0.9}
    shape={{ t: 'path', d: `M${x - 110 * s},${y} q-30,-50 25,-60 q15,-55 80,-40 q45,-45 90,5 q55,-5 50,50 q20,45 -40,45 l-180,0 q-45,0 -25,0 Z` }} />
);

export const Building: React.FC<P & { w?: number; h?: number; color?: string; lit?: number }> = ({ x, y, frame, seed, draw = 1, w = 140, h = 300, color = '#c7b8a8', lit = 0 }) => {
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < Math.floor((h - 40) / 52); r++) {
    for (let c = 0; c < Math.floor((w - 20) / 40); c++) {
      const on = lit > 0 && random(`${seed}-${r}-${c}`) < lit;
      wins.push(<rect key={`${r}-${c}`} x={x - w / 2 + 18 + c * 40} y={y - h + 24 + r * 52} width={22} height={28} fill={on ? '#ffd66b' : '#e9e1d5'} opacity={on ? 0.95 : 0.7} rx={2} />);
    }
  }
  return (
    <g>
      <Rough frame={frame} seed={seed} draw={draw} shape={{ t: 'rect', x: x - w / 2, y: y - h, w, h }} wash={color} fill={shade(color)} hachureGap={12} />
      <g opacity={draw}>{wins}</g>
    </g>
  );
};

export const Hill: React.FC<Omit<P, 'x' | 'y'> & { yLine: number; amp?: number; color: string; x0?: number; x1?: number }> = ({ frame, seed, draw = 1, yLine, amp = 30, color, x0, x1, opacity }) => (
  <Rough frame={frame} seed={seed} draw={draw} opacity={opacity} shape={{ t: 'path', d: hillPath(yLine, amp, seed, x0, x1) }} wash={color} fill={shade(color)} hachureGap={16} hachureAngle={-20} />
);

export const Flower: React.FC<P & { color?: string }> = ({ x, y, s = 1, frame, seed, draw = 1, color = '#f2a0a8' }) => (
  <g>
    <Rough frame={frame} seed={seed} draw={draw} stroke="#6f9a5a" sw={2} shape={{ t: 'line', x1: x, y1: y, x2: x, y2: y - 40 * s }} />
    <Rough frame={frame} seed={seed + 1} draw={draw} sw={1.5} shape={{ t: 'ellipse', x, y: y - 46 * s, w: 26 * s, h: 22 * s }} wash={color} />
  </g>
);

// 舞うもの（花びら・紅葉・雪・ハート・紙ふぶき）：手描きの小さな形がゆらゆら落ちる
export const Falling: React.FC<{ kind: 'petal' | 'leaf' | 'snow' | 'heart' | 'confetti'; frame: number; n?: number; seed?: number; x0?: number; x1?: number }> = ({ kind, frame, n = 26, seed = 1, x0 = 0, x1 = 1920 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: string) => random(`${kind}-${seed}-${i}-${k}`);
      const speed = kind === 'snow' ? 1.1 + r('s') : 1.6 + r('s') * 1.6;
      const y = ((r('y') * 1300 + frame * speed) % 1300) - 120;
      const x = x0 + r('x') * (x1 - x0) + Math.sin(frame / (25 + r('w') * 20) + i) * 40;
      const rot = frame * (r('r') - 0.5) * 4;
      const col = kind === 'petal' ? '#f5b8c4' : kind === 'leaf' ? ['#e0a050', '#d0703a', '#e8c060'][i % 3] : kind === 'snow' ? '#ffffff' : kind === 'heart' ? '#ee8a98' : ['#e86a5a', '#f2c14e', '#7fb3d5', '#8fba7a', '#c79ad8'][i % 5];
      const sz = kind === 'snow' ? 8 + r('z') * 8 : 14 + r('z') * 10;
      const d = kind === 'heart'
        ? `M0,${sz * 0.3} C${-sz},${-sz * 0.4} ${-sz * 0.4},${-sz} 0,${-sz * 0.35} C${sz * 0.4},${-sz} ${sz},${-sz * 0.4} 0,${sz * 0.3}Z`
        : kind === 'snow' ? `M${-sz / 2},0a${sz / 2},${sz / 2} 0 1,0 ${sz},0a${sz / 2},${sz / 2} 0 1,0 ${-sz},0`
        : kind === 'confetti' ? `M${-sz / 2},${-sz / 4}h${sz}v${sz / 2}h${-sz}Z`
        : `M0,${-sz / 2} Q${sz / 2},0 0,${sz / 2} Q${-sz / 2},0 0,${-sz / 2}Z`;
      return <path key={i} d={d} transform={`translate(${x},${y}) rotate(${rot})`} fill={col} stroke={kind === 'snow' ? '#c8d4de' : shade(col)} strokeWidth={1.2} opacity={0.9} />;
    })}
  </g>
);

// 色を少し濃く（色鉛筆の斜線用）
export const shade = (hex: string, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return `#${((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1)}`;
};
