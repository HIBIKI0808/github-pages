import { Easing, interpolate, random, spring } from 'remotion';
import index from './photoIndex.json';
import metaJson from './photoMeta.json';
import type { Camera, Cut, Sky } from './timeline';

const idx = index.idx as Record<string, string>;
const eras = index.eras as Record<string, string[]>;

// 写真の指定（先頭8文字 or 'era:xx'）→ public 内のパス一覧
export const resolvePhotos = (cut: Cut): string[] =>
  cut.photos.flatMap((p) => {
    if (p === 'era:*') return Object.entries(eras).filter(([e]) => !e.startsWith('9')).flatMap(([, ks]) => ks.map((k) => idx[k]));
    if (p.startsWith('era:')) return (eras[p.slice(4)] ?? []).map((k) => idx[k]);
    return idx[p] ? [idx[p]] : [];
  });
export const photoPath = (key: string) => idx[key];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = Easing.bezier(0.45, 0, 0.25, 1);

export type CamState = { scale: number; x: number; y: number; rotY: number; rotX: number };

// カメラワーク：p はカットの進み具合（0→1）
export const cameraAt = (cam: Camera, p: number, frame: number, fps: number): CamState => {
  const e = ease(clamp01(p));
  const lerp = (a: number, b: number) => a + (b - a) * e;
  const base: CamState = { scale: 1, x: 0, y: 0, rotY: 0, rotX: 0 };
  switch (cam) {
    case 'dollyIn': return { ...base, scale: lerp(0.92, 1.22) };
    case 'dollyOut': return { ...base, scale: lerp(1.3, 0.95) };
    case 'truckL': return { ...base, x: lerp(260, -260), rotY: lerp(-6, 6) };
    case 'truckR': return { ...base, x: lerp(-260, 260), rotY: lerp(6, -6) };
    case 'craneUp': return { ...base, y: lerp(160, -60), rotX: lerp(14, 0), scale: lerp(1.05, 1) };
    case 'craneDown': return { ...base, y: lerp(-220, 0), rotX: lerp(-18, 0), scale: lerp(1.15, 1) };
    case 'orbit': return { ...base, rotY: lerp(-22, 22), scale: 1.02 };
    case 'zoomPunch': {
      const s = spring({ frame: frame - fps * 0.6, fps, config: { damping: 9, stiffness: 140 } });
      return { ...base, scale: 0.95 + s * 0.2, rotY: Math.sin(frame / 9) * 2 };
    }
    case 'rollercoaster':
      return { ...base, scale: 1.05, y: Math.sin(frame / 11) * 40, rotX: Math.sin(frame / 17) * 8, rotY: Math.sin(frame / 23) * 10 };
    default: return base;
  }
};

export const SKIES: Record<Sky, { top: string; bottom: string; hill: string[]; ink: string; road: string }> = {
  paper: { top: '#fbf6ec', bottom: '#f1e6d2', hill: ['#e8dcc5', '#dfcfb2', '#d4c09f'], ink: '#4a3b2a', road: '#e9dcc3' },
  dawn: { top: '#f9dcc4', bottom: '#cfe6f5', hill: ['#b9d6b0', '#9cc49b', '#7fb07f'], ink: '#4a3b2a', road: '#efe2c8' },
  day: { top: '#9fd3f7', bottom: '#fff4dc', hill: ['#a9d79a', '#86c27a', '#68ab62'], ink: '#3a2f22', road: '#f1e4c6' },
  sunset: { top: '#f7915a', bottom: '#ffe0a8', hill: ['#d98f6b', '#b8705a', '#8f5649'], ink: '#3a2416', road: '#f3d3a8' },
  dusk: { top: '#6c5aa8', bottom: '#f7b98c', hill: ['#8a6d9e', '#6d5687', '#51416d'], ink: '#fffaf0', road: '#d8b99a' },
  night: { top: '#121a40', bottom: '#3d3270', hill: ['#2c2a5a', '#211f48', '#171637'], ink: '#fffaf0', road: '#5a4f7d' },
};

export const rnd = (seed: string | number) => random(seed);
export const fadeIn = (frame: number, start: number, len: number) =>
  interpolate(frame, [start, start + len], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export type PhotoMeta = { depth: string; cutout: string; area: number; bbox: [number, number, number, number] | null; aspect: number };
const meta = metaJson as unknown as Record<string, PhotoMeta>;
// 'photos/06_x/001_ABCDEFGH.jpg' → メタ情報（奥行き・切り抜き）
export const metaFor = (src: string): PhotoMeta | undefined => meta[src.split('/').pop()!.slice(4, 12)];
// 飛び出し演出に向く写真か（人物が小さすぎず、写真いっぱいでもない）
export const canPop = (m?: PhotoMeta) => !!m && !!m.bbox && m.area > 0.03 && m.area < 0.55;

// 奥行き写真用：写真パス → { 写真, 奥行きマップ, 縦横比 }
export const depthItems = (srcs: string[]) =>
  srcs.map((src) => ({ src, m: metaFor(src) })).filter((x) => x.m).map(({ src, m }) => ({ src, depth: m!.depth, aspect: m!.aspect }));
