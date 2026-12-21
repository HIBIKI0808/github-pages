import React from 'react';
import { rnd } from '../lib';
import type { Particles as Kind } from '../timeline';
import { HEIGHT, WIDTH } from '../timeline';

const HEART = 'M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z';
const COLORS = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff9ff3', '#ffa94d'];

// 光の粒・ハート・花びら・紙吹雪・星・万国旗
export const Particles: React.FC<{ kind: Kind; frame: number }> = ({ kind, frame }) => {
  if (kind === 'none') return null;
  if (kind === 'flags') {
    return (
      <svg width={WIDTH} height={HEIGHT} style={{ position: 'absolute', inset: 0 }}>
        {[0, 1].map((row) => {
          const sway = Math.sin(frame / 20 + row) * 8;
          const items = [];
          for (let i = 0; i < 26; i++) {
            const x = i * 80 - 40 + row * 40;
            const y = 40 + row * 70 + Math.sin((x / WIDTH) * Math.PI) * 60 + sway;
            items.push(<path key={i} d={`M${x},${y} L${x + 60},${y + 4} L${x + 30},${y + 62} Z`} fill={COLORS[(i + row * 3) % COLORS.length]} opacity={0.92} />);
          }
          return <g key={row}><path d={`M-40,${40 + row * 70 + sway} Q${WIDTH / 2},${160 + row * 70 + sway} ${WIDTH + 40},${40 + row * 70 + sway}`} stroke="#8a6b4a" strokeWidth={3} fill="none" />{items}</g>;
        })}
      </svg>
    );
  }
  const n = kind === 'stars' ? 90 : kind === 'confetti' ? 80 : 45;
  const els = [];
  for (let i = 0; i < n; i++) {
    const r = (k: string) => rnd(`${kind}${i}${k}`);
    const speed = 0.6 + r('s') * 1.4;
    const size = kind === 'stars' ? 2 + r('z') * 4 : kind === 'light' ? 6 + r('z') * 16 : 14 + r('z') * 22;
    let x = r('x') * WIDTH, y = 0, rot = 0, op = 1;
    if (kind === 'light' || kind === 'hearts') {
      y = HEIGHT + 50 - ((frame * speed * 2 + r('o') * HEIGHT * 1.3) % (HEIGHT * 1.3));
      x += Math.sin(frame / 30 + i) * 30;
      op = 0.35 + 0.5 * Math.sin(frame / 15 + i) ** 2;
    } else if (kind === 'petals' || kind === 'confetti') {
      y = ((frame * speed * 3 + r('o') * HEIGHT * 1.2) % (HEIGHT * 1.2)) - 60;
      x += Math.sin(frame / 25 + i) * 60;
      rot = frame * speed * 4 + r('r') * 360;
    } else if (kind === 'stars') {
      y = r('y') * HEIGHT * 0.6;
      op = 0.3 + 0.7 * Math.abs(Math.sin(frame / (10 + r('t') * 20) + i));
    }
    let shape: React.ReactNode;
    if (kind === 'hearts') shape = <svg width={size} height={size} viewBox="0 0 24 24"><path d={HEART} fill="#ff8fab" /></svg>;
    else if (kind === 'petals') shape = <div style={{ width: size, height: size * 0.6, borderRadius: '60% 0 60% 0', background: '#ffc4d6' }} />;
    else if (kind === 'confetti') shape = <div style={{ width: size * 0.6, height: size, background: COLORS[i % COLORS.length], transform: `rotateX(${rot * 2}deg)` }} />;
    else shape = <div style={{ width: size, height: size, borderRadius: '50%', background: kind === 'stars' ? '#fff' : '#fffbe0', boxShadow: `0 0 ${size}px ${size / 2}px rgba(255,245,200,.6)` }} />;
    els.push(<div key={i} style={{ position: 'absolute', left: x, top: y, opacity: op, transform: `rotate(${rot}deg)` }}>{shape}</div>);
  }
  return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{els}</div>;
};
