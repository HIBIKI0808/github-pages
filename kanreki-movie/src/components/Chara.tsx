import React from 'react';
import { Img, interpolate, spring, staticFile, useVideoConfig } from 'remotion';
import { ease } from '../lib';
import type { CharOnStage } from '../timeline';
import { WIDTH } from '../timeline';

const FLOOR = 1052; // 足元の高さ
const BASE_H = 300;

export const Chara: React.FC<{ c: CharOnStage; frame: number; dur: number; index: number }> = ({ c, frame, dur, index }) => {
  const { fps } = useVideoConfig();
  const t = frame / fps - (c.delay ?? 0);
  const appear = spring({ frame: t * fps, fps, config: { damping: 12 } });
  if (t < 0 && c.form !== 'orb') return null;

  // 横移動（fromX → x）
  const moveP = c.fromX !== undefined ? ease(Math.min(1, Math.max(0, t / Math.max(1, dur * 0.6)))) : 1;
  const xf = c.fromX !== undefined ? c.fromX + (c.x - c.fromX) * moveP : c.x;
  const moving = c.fromX !== undefined && moveP < 1;
  const f = frame + index * 7;

  let y = 0, rot = 0, sx = 1, sy = 1, rx = 0;
  const act = c.act ?? 'idle';
  if (act === 'walk' || moving) { y = -Math.abs(Math.sin(f * 0.32)) * 14; rot = Math.sin(f * 0.32) * 3; }
  if (act === 'run') { y = -Math.abs(Math.sin(f * 0.5)) * 24; rot = Math.sin(f * 0.5) * 5; }
  if (act === 'idle') { sy = 1 + Math.sin(f / 18) * 0.012; rot = Math.sin(f / 40) * 1; }
  if (act === 'jump') {
    const ph = (f % 26) / 26;
    y = -Math.max(0, Math.sin(ph * Math.PI * 2)) * 70;
    if (ph > 0.5) { const sq = Math.sin((ph - 0.5) * Math.PI * 2) * 0.08; sy = 1 - sq; sx = 1 + sq; }
  }
  if (act === 'wave') rot = Math.sin(f / 7) * 6;
  if (act === 'bow') { const b = interpolate(t, [1, 1.6, 2.6, 3.2], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); rx = b * 35; y = b * 10; }
  if (act === 'flex') { const pulse = Math.max(0, Math.sin(f / 5)); sx = sy = 1 + pulse * 0.06; rot = Math.sin(f / 3) * 2; }

  const scale = (c.scale ?? 1) * (0.4 + 0.6 * appear);
  let h = BASE_H;
  let filter = 'drop-shadow(0 6px 4px rgba(0,0,0,.18))';
  let extra: React.ReactNode = null;

  if (c.form === 'orb') {
    // 光の玉（赤ちゃん）：空から降りてきて、ふわふわ浮かぶ
    const fall = spring({ frame: t * fps, fps, config: { damping: 14, stiffness: 40 } });
    const oy = -800 * (1 - fall) - 150 + Math.sin(frame / 12 + index) * 14 + y * 0.6;
    return (
      <div style={{ position: 'absolute', left: xf * WIDTH, top: FLOOR + oy, width: 96, height: 96, marginLeft: -48, marginTop: -48, borderRadius: '50%',
        background: 'radial-gradient(circle at 40% 40%, #fffef5, #ffe7a0 45%, rgba(255,200,120,.0) 72%)',
        boxShadow: `0 0 ${50 + Math.sin(frame / 8) * 15}px 25px rgba(255,230,160,.55)`, opacity: t < -0.5 ? 0 : 1 }} />
    );
  }
  if (c.form === 'kid') { h = BASE_H * 0.55; filter = 'brightness(0.18) drop-shadow(0 0 10px rgba(255,255,255,.7))'; }
  if (c.form === 'grow') {
    const g = spring({ frame: (t - 0.8) * fps, fps, config: { damping: 15 } });
    h = BASE_H * (0.55 + 0.45 * g);
    filter = `brightness(${0.18 + 0.82 * g}) drop-shadow(0 0 ${(1 - g) * 18}px rgba(255,240,200,.9))`;
    const ring = interpolate(t, [0.8, 1.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    if (ring > 0 && ring < 1) extra = <div style={{ position: 'absolute', left: '50%', bottom: h * 0.4, width: 400 * ring, height: 400 * ring, marginLeft: -200 * ring, marginBottom: -200 * ring, borderRadius: '50%', border: '6px solid rgba(255,250,220,.9)', opacity: 1 - ring }} />;
  }
  if (c.form === 'newcomer') filter = 'brightness(0) invert(1) drop-shadow(0 0 16px rgba(255,220,140,.95))';

  const chan = c.chanchanko ? spring({ frame: (t - 2.5) * fps, fps, config: { damping: 11 } }) : 0;

  return (
    <div style={{ position: 'absolute', left: xf * WIDTH, top: FLOOR, transform: `translate(-50%, -100%) translateY(${y}px) scale(${scale * sx}, ${scale * sy}) rotate(${rot}deg) rotateX(${rx}deg)`, transformOrigin: '50% 100%', opacity: Math.min(1, appear * 1.4) * (c.form === 'newcomer' ? 0.88 : 1) }}>
      <div style={{ position: 'absolute', left: '50%', bottom: -10, width: h * 0.45, height: 18, marginLeft: -h * 0.225, borderRadius: '50%', background: 'rgba(0,0,0,.18)', filter: 'blur(3px)' }} />
      {extra}
      <Img src={staticFile(`chara/${c.who}.png`)} style={{ height: h, display: 'block', filter }} />
      {chan > 0.01 ? (
        // 仮の赤いちゃんちゃんこ（本番はちゃんちゃんこ姿のキャラ画像に差し替え）
        <div style={{ position: 'absolute', left: '14%', width: '72%', top: `${44 - (1 - chan) * 60}%`, height: '30%', opacity: chan,
          background: 'linear-gradient(90deg,#c8102e 0 44%, transparent 44% 56%, #c8102e 56%)', borderRadius: '30% 30% 12% 12%',
          boxShadow: 'inset 0 0 0 6px #f2c14e', mixBlendMode: 'multiply' }} />
      ) : null}
    </div>
  );
};
