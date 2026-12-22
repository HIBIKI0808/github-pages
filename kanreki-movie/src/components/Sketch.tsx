// 手描き風の絵を描くための部品（rough.js で鉛筆・色鉛筆っぽい線にする）
// ・線は少しずつ揺れる（手描きアニメの「線のふるえ」。1秒に5回だけ描き直す）
// ・draw で 0→1 にすると、線が描かれていくように出てくる
// ・塗りは水彩っぽくにじませた面＋色鉛筆の斜線
import React from 'react';
import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';

const gen = rough.generator();
const cache = new Map<string, { d: string; stroke: string; strokeWidth: number; fill?: string }[]>();

export type Shape =
  | { t: 'path'; d: string }
  | { t: 'ellipse'; x: number; y: number; w: number; h: number }
  | { t: 'rect'; x: number; y: number; w: number; h: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'curve'; pts: [number, number][] }
  | { t: 'poly'; pts: [number, number][] };

const draw = (s: Shape, o: Options) => {
  switch (s.t) {
    case 'path': return gen.path(s.d, o);
    case 'ellipse': return gen.ellipse(s.x, s.y, s.w, s.h, o);
    case 'rect': return gen.rectangle(s.x, s.y, s.w, s.h, o);
    case 'line': return gen.line(s.x1, s.y1, s.x2, s.y2, o);
    case 'curve': return gen.curve(s.pts, o);
    case 'poly': return gen.polygon(s.pts, o);
  }
};

// 線のふるえ：同じ絵でも 0.2 秒ごとに 3 パターンを繰り返す
export const boilSeed = (frame: number, base: number) => base * 7 + (Math.floor(frame / 6) % 3) + 1;

export const Rough: React.FC<{
  shape: Shape;
  seed: number;
  frame: number;
  stroke?: string;
  sw?: number;
  fill?: string; // 色鉛筆の斜線の色
  wash?: string; // 水彩の下塗り
  washOpacity?: number;
  hachureGap?: number;
  hachureAngle?: number;
  roughness?: number;
  draw?: number; // 0→1 で描かれていく
  opacity?: number;
  still?: boolean; // ふるえない
}> = ({ shape, seed, frame, stroke = '#4a3b2a', sw = 2.2, fill, wash, washOpacity = 0.85, hachureGap = 9, hachureAngle = -41, roughness = 1.4, draw: dp = 1, opacity = 1, still }) => {
  if (dp <= 0 || opacity <= 0) return null;
  const sd = still ? seed * 7 + 1 : boilSeed(frame, seed);
  const key = JSON.stringify([shape, sd, stroke, sw, fill, hachureGap, hachureAngle, roughness]);
  let paths = cache.get(key);
  if (!paths) {
    const o: Options = { seed: sd, stroke, strokeWidth: sw, roughness, bowing: 1.2, hachureGap, hachureAngle, fillWeight: 1.4 };
    if (fill) { o.fill = fill; o.fillStyle = 'hachure'; }
    paths = gen.toPaths(draw(shape, o));
    cache.set(key, paths);
  }
  // 水彩の下塗り：線と同じ形をにじませて置く
  const washD = wash && (shape.t === 'path' ? shape.d : shape.t === 'ellipse' ? ellipseD(shape) : shape.t === 'rect' ? `M${shape.x},${shape.y}h${shape.w}v${shape.h}h${-shape.w}Z` : shape.t === 'poly' ? `M${shape.pts.map((p) => p.join(',')).join('L')}Z` : null);
  return (
    <g opacity={opacity}>
      {washD ? <path d={washD} fill={wash} opacity={washOpacity * Math.min(1, dp * 1.5)} filter="url(#wc)" /> : null}
      {paths.map((p, i) => (
        <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill ?? 'none'} strokeLinecap="round" strokeLinejoin="round"
          {...(dp < 1 ? { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - dp } : {})} />
      ))}
    </g>
  );
};

const ellipseD = (s: { x: number; y: number; w: number; h: number }) => {
  const rx = s.w / 2, ry = s.h / 2;
  return `M${s.x - rx},${s.y}a${rx},${ry} 0 1,0 ${s.w},0a${rx},${ry} 0 1,0 ${-s.w},0Z`;
};

// SVG 全体で使うフィルター（水彩のにじみ・紙のムラ）
export const SketchDefs: React.FC<{ id?: string }> = () => (
  <defs>
    <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={14} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={8} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.25" result="ga" />
      <feComposite in="d" in2="ga" operator="in" />
    </filter>
  </defs>
);

// 便利関数：なだらかな丘の輪郭（左右は画面外まで）
export const hillPath = (y: number, amp: number, seed: number, x0 = -400, x1 = 2400, bottom = 1200) => {
  const pts: string[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const yy = y + Math.sin(i * 1.3 + seed) * amp + Math.sin(i * 0.55 + seed * 2.1) * amp * 0.6;
    pts.push(`${x.toFixed(0)},${yy.toFixed(0)}`);
  }
  // なめらかにつなぐ（簡易的に二次ベジェ）
  let d = `M${x0},${bottom}L${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1].split(',').map(Number);
    const [cx, cy] = pts[i].split(',').map(Number);
    d += `Q${px + (cx - px) / 2},${py} ${(px + cx) / 2},${(py + cy) / 2}`;
    if (i === pts.length - 1) d += `T${cx},${cy}`;
  }
  return `${d}L${x1},${bottom}Z`;
};
