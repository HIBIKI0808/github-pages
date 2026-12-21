import React from 'react';
import { Img, interpolate, spring, staticFile, useVideoConfig } from 'remotion';
import { CamState, canPop, metaFor, rnd } from '../lib';
import type { Layout } from '../timeline';

type Place = { src: string; x: number; y: number; z: number; w: number; rot: number; rotY?: number; t0: number; key: string; tilt?: number; pin?: boolean; flip?: boolean };

// 写真カード：白いフチ・影・紙の質感・中の写真がゆっくり動く（ケン・バーンズ）
const PhotoCard: React.FC<{ p: Place; frame: number; sepia: number; pop: boolean }> = ({ p, frame, sepia, pop }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - p.t0 * fps, fps, config: { damping: 13, stiffness: 120 } });
  if (s <= 0.001) return null;
  const drop = (1 - s) * -260;
  const flipY = p.flip ? (1 - s) * 90 : 0;
  const kb = 1.04 + 0.06 * Math.sin((frame + p.t0 * 30) / 70);
  // 飛び出し：人物だけ切り抜いて額の手前へ。背景はセピアに沈む（クロマキー風）
  const m = metaFor(p.src);
  const doPop = pop && canPop(m) && p.w >= 300 && m!.area < 0.4;
  const ps = doPop ? spring({ frame: frame - (p.t0 + 0.7) * fps, fps, config: { damping: 10, stiffness: 90 } }) : 0;
  const boxW = p.w * (1 - 0.07), boxH = boxW * 0.75;
  let ov: React.CSSProperties = {};
  if (doPop && m) {
    const a = m.aspect;
    const iw = (a > 4 / 3 ? boxH * a : boxW) * kb, ih = (a > 4 / 3 ? boxH : boxW / a) * kb;
    const [x0, , x1, y1] = m.bbox!;
    ov = { position: 'absolute', left: (boxW - iw) / 2, top: (boxH - ih) / 2, width: iw, height: ih,
      transformOrigin: `${((x0 + x1) / 2) * 100}% ${y1 * 100}%`,
      transform: `translateZ(${ps * 90}px) scale(${1 + ps * 0.16}) translateY(${-ps * 10}px)`,
      filter: `drop-shadow(0 0 ${2 + ps * 2}px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 ${ps * 18}px ${ps * 14}px rgba(0,0,0,.35))`,
      opacity: Math.min(1, ps * 3) };
  }
  const bgFilter = `sepia(${Math.max(sepia, ps * 0.85)}) contrast(${1 - sepia * 0.1}) saturate(${1 - sepia * 0.3}) brightness(${1 - ps * 0.18}) blur(${ps * 1.5}px)`;
  return (
    <div
      style={{
        position: 'absolute', left: 0, top: 0, width: p.w,
        transformStyle: 'preserve-3d',
        transform: `translate(-50%,-50%) translate3d(${p.x}px, ${p.y + drop}px, ${p.z}px) rotateY(${(p.rotY ?? 0) + flipY}deg) rotateX(${p.tilt ?? 0}deg) rotate(${p.rot * s}deg) scale(${0.6 + 0.4 * s})`,
        opacity: Math.min(1, s * 1.5), background: '#fffdf7', padding: p.w * 0.035, paddingBottom: p.w * 0.09,
        boxShadow: '0 18px 40px rgba(0,0,0,.28), 0 2px 6px rgba(0,0,0,.2)', borderRadius: 4,
      }}
    >
      {p.pin ? <div style={{ position: 'absolute', left: '50%', top: -10, width: 22, height: 22, marginLeft: -11, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff8a8a, #c42727)', boxShadow: '0 3px 5px rgba(0,0,0,.4)', zIndex: 2 }} /> : null}
      <div style={{ position: 'relative', transformStyle: 'preserve-3d' }}>
        <div style={{ overflow: 'hidden', aspectRatio: '4 / 3', background: '#ddd' }}>
          <Img src={staticFile(p.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`, filter: bgFilter }} />
        </div>
        {doPop && m && ps > 0.01 ? <Img src={staticFile(m.cutout)} style={ov} /> : null}
      </div>
    </div>
  );
};

// 「60」の形に並べるための点（6 と 0 の輪郭をなぞる）
const sixtyPoints = (n: number) => {
  const pts: { x: number; y: number }[] = [];
  const half = Math.ceil(n / 2);
  for (let i = 0; i < half; i++) {
    const t = i / half;
    if (t < 0.62) {
      const a = (t / 0.62) * Math.PI * 2; // 6 の下の丸
      pts.push({ x: -330 + Math.cos(a) * 170, y: 110 + Math.sin(a) * 165 });
    } else {
      const a = Math.PI * (1 + ((t - 0.62) / 0.38) * 0.75); // 6 の上へ伸びるカーブ
      pts.push({ x: -330 + 60 + Math.cos(a) * 230, y: 110 + Math.sin(a) * 340 });
    }
  }
  for (let i = 0; i < n - half; i++) {
    const a = (i / (n - half)) * Math.PI * 2;
    pts.push({ x: 300 + Math.cos(a) * 190, y: -20 + Math.sin(a) * 300 });
  }
  return pts;
};

const placeAll = (layout: Layout, srcs: string[], dur: number, p: number, frame: number, fps: number): Place[] => {
  const n = srcs.length;
  const R = (i: number, k: string) => rnd(`${layout}-${i}-${k}`) * 2 - 1;
  switch (layout) {
    case 'single':
      return srcs.slice(0, 1).map((src, i) => ({ src, key: src, x: 0, y: -40, z: 0, w: 820, rot: -2, t0: 0.3 }));
    case 'row': {
      const gap = 560;
      const total = (n - 1) * gap;
      const pan = n > 3 ? interpolate(p, [0, 1], [total / 2 - 500, -total / 2 + 500]) : 0;
      return srcs.map((src, i) => ({ src, key: src, x: i * gap - total / 2 + pan, y: -70 + (i % 2) * 40, z: [0, -220, 110][i % 3], w: 500, rot: R(i, 'r') * 5, t0: 0.2 + i * 0.35 }));
    }
    case 'fold': {
      const w = 360;
      return srcs.map((src, i) => ({ src, key: src, x: (i - (n - 1) / 2) * w * 0.93, y: -60, z: i % 2 ? -60 : 0, w, rot: 0, rotY: i % 2 ? -26 : 26, t0: 0.2 + i * 0.3, flip: true }));
    }
    case 'scatter':
      return srcs.map((src, i) => ({ src, key: src, x: R(i, 'x') * 680, y: -60 + R(i, 'y') * 230, z: -380 + rnd(`${src}z`) * 520, w: 420, rot: R(i, 'r') * 12, t0: 0.15 + (i / n) * dur * 0.6 }));
    case 'stack': {
      const step = dur / (n + 0.6);
      return srcs.map((src, i) => ({ src, key: src, x: R(i, 'x') * 120, y: -50 + R(i, 'y') * 40, z: i * 6, w: 720, rot: R(i, 'r') * 9, t0: 0.2 + i * step }));
    }
    case 'montage': {
      const step = Math.max(0.32, (dur - 0.6) / n);
      const cur = Math.min(n - 1, Math.floor((frame / fps - 0.3) / step));
      const out: Place[] = [];
      for (let k = 5; k >= 0; k--) {
        const i = cur - k;
        if (i < 0) continue;
        const src = srcs[i];
        if (k === 0) out.push({ src, key: src, x: 120, y: -60, z: 0, w: 760, rot: R(i, 'r') * 4, t0: 0.3 + i * step, flip: true });
        else out.push({ src, key: src, x: 120 - 260 - k * 150, y: -40 + k * 12, z: -200 - k * 120, w: 420, rot: R(i, 'r') * 10, t0: 0 });
      }
      return out;
    }
    case 'map':
      return srcs.map((src, i) => ({ src, key: src, x: (i - (n - 1) / 2) * 330, y: -120 + (i % 2) * 120, z: -180 + (i % 3) * 90, w: 360, rot: R(i, 'r') * 6, t0: 0.4 + i * 0.6, pin: true }));
    case 'height':
      return srcs.map((src, i) => {
        const w = 250 + i * 34;
        return { src, key: src, x: (i - (n - 1) / 2) * 300, y: 120 - w * 0.55, z: 0, w, rot: 0, t0: 0.2 + i * 0.4 };
      });
    case 'sixty': {
      const use = srcs.slice(0, 150);
      const pts = sixtyPoints(use.length);
      return use.map((src, i) => {
        const fly = interpolate(p, [0.05 + (i / use.length) * 0.35, 0.55 + (i / use.length) * 0.15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const e = 1 - Math.pow(1 - fly, 3);
        const sx = R(i, 'sx') * 1400, sy = 700 + rnd(`${i}sy`) * 400;
        return { src, key: src, x: sx + (pts[i].x - sx) * e, y: -60 + sy + (pts[i].y - sy) * e, z: (1 - e) * 300, w: 92, rot: R(i, 'r') * 20 * (1 - e) + R(i, 'r2') * 6, t0: 0 };
      });
    }
    case 'mosaic': {
      const cols = 16, w = 150;
      return srcs.slice(0, 160).map((src, i) => ({ src, key: src, x: ((i % cols) - (cols - 1) / 2) * w * 1.02, y: (Math.floor(i / cols) - 4.5) * w * 0.85 - 60, z: 0, w, rot: R(i, 'r') * 3, t0: 0.02 * i }));
    }
    default:
      return [];
  }
};

export const Photos: React.FC<{ layout: Layout; srcs: string[]; dur: number; p: number; frame: number; cam: CamState; sepia: number; pop?: boolean }> = ({ layout, srcs, dur, p, frame, cam, sepia, pop = false }) => {
  const { fps } = useVideoConfig();
  if (layout === 'none' || !srcs.length) return null;
  const places = placeAll(layout, srcs, dur, p, frame, fps);
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 1500, perspectiveOrigin: '50% 45%' }}>
      <div
        style={{
          position: 'absolute', left: '50%', top: '45%', transformStyle: 'preserve-3d',
          transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.scale}) rotateX(${cam.rotX}deg) rotateY(${cam.rotY}deg)`,
        }}
      >
        {layout === 'map' ? (
          <div style={{ position: 'absolute', left: -1300, top: -350, width: 2600, height: 1100, transform: 'translateY(260px) rotateX(70deg)', background: 'repeating-linear-gradient(45deg,#f3e6c6,#f3e6c6 30px,#efdfb8 30px,#efdfb8 60px)', borderRadius: 40, boxShadow: 'inset 0 0 0 10px #e2cfa2' }}>
            <svg width={2600} height={1100}><path d="M200,700 C600,300 900,900 1300,500 S2100,300 2400,600" stroke="#c46b4a" strokeWidth={10} strokeDasharray="26 22" fill="none" /></svg>
          </div>
        ) : null}
        {places.map((pl) => <PhotoCard key={pl.key + pl.x.toFixed(0)} p={pl} frame={frame} sepia={sepia} pop={pop && layout !== 'scatter' && layout !== 'montage'} />)}
      </div>
    </div>
  );
};
