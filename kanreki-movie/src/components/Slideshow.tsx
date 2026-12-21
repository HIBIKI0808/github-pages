import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig } from 'remotion';
import { canPop, ease, metaFor } from '../lib';
import { DepthStage } from './DepthStage';

// 写真を画面いっぱいに1枚ずつ見せる。背景はその写真を大きくぼかしたものだけ。
export const BOX_W = 1780;
export const BOX_H = 960;
const CY = 540;

type Variant = 'kb' | 'pop' | 'depth';

const fit = (aspect: number) => {
  const w = Math.min(BOX_W, BOX_H * aspect);
  return { w, h: w / aspect };
};

const BlurBg: React.FC<{ src: string }> = ({ src }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: '#111' }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.25)', filter: 'blur(36px) brightness(0.55) saturate(1.2)' }} />
  </AbsoluteFill>
);

const Slide: React.FC<{ src: string; variant: Variant; lt: number; segDur: number; i: number; sepia: number }> = ({ src, variant, lt, segDur, i, sepia }) => {
  const { fps } = useVideoConfig();
  const m = metaFor(src);
  const aspect = m?.aspect ?? 4 / 3;
  const { w, h } = fit(aspect);
  const p = lt / segDur;

  if (variant === 'depth' && m) {
    return (
      <AbsoluteFill>
        <BlurBg src={src} />
        <DepthStage items={[{ src, depth: m.depth, aspect }]} frame={Math.round(lt * fps)} dur={segDur} fit sepia={sepia} dir={i % 2 ? -1 : 1} />
      </AbsoluteFill>
    );
  }

  // ゆっくり寄る＋少し横に流れる（ケン・バーンズ）
  const dir = i % 2 ? -1 : 1;
  const zoom = interpolate(p, [0, 1], [1, 1.07]);
  const pan = interpolate(p, [0, 1], [-14, 14]) * dir;
  // 人物の飛び出し：人物だけ手前に出て、背景はセピアに沈む
  const ps = variant === 'pop' ? spring({ frame: (lt - 0.45) * fps, fps, config: { damping: 11, stiffness: 90 } }) : 0;
  const bb = m?.bbox ?? [0.3, 0.2, 0.7, 1];
  const photoFilter = `sepia(${Math.max(sepia, ps * 0.85)}) brightness(${1 - ps * 0.22}) blur(${ps * 2}px)`;

  return (
    <AbsoluteFill>
      <BlurBg src={src} />
      <div style={{ position: 'absolute', left: 960 - w / 2, top: CY - h / 2, width: w, height: h, transform: `translateX(${pan}px) scale(${zoom})` }}>
        <div style={{ position: 'absolute', inset: -8, background: '#fffdf7', borderRadius: 4, boxShadow: '0 24px 60px rgba(0,0,0,.45)' }} />
        <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: photoFilter }} />
        {variant === 'pop' && m && ps > 0.01 ? (
          <Img src={staticFile(m.cutout)} style={{ position: 'absolute', inset: 0, width: w, height: h,
            transformOrigin: `${((bb[0] + bb[2]) / 2) * 100}% ${bb[3] * 100}%`,
            transform: `scale(${1 + ps * 0.1}) translateY(${-ps * 6}px)`,
            filter: `drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 ${ps * 20}px ${ps * 16}px rgba(0,0,0,.45))`, opacity: Math.min(1, ps * 3) }} />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const pickVariant = (src: string, i: number, allDepth: boolean): Variant => {
  if (allDepth) return 'depth';
  const m = metaFor(src);
  if (canPop(m) && m!.area < 0.45 && i % 2 === 0) return 'pop';
  if (i % 3 === 1) return 'depth';
  return 'kb';
};

export const Slideshow: React.FC<{ srcs: string[]; frame: number; dur: number; allDepth?: boolean; sepia?: number }> = ({ srcs, frame, dur, allDepth = false, sepia = 0 }) => {
  const { fps } = useVideoConfig();
  // 1枚 1.3 秒以上は見せる。多すぎるときは間引く（残りはエンドロールへ）
  const maxN = Math.max(1, Math.floor(dur / 1.3));
  const list = srcs.length <= maxN ? srcs : Array.from({ length: maxN }, (_, k) => srcs[Math.floor((k * srcs.length) / maxN)]);
  const n = list.length;
  const seg = dur / n;
  const t = frame / fps;
  const idx = Math.min(n - 1, Math.floor(t / seg));
  const lt = t - idx * seg;
  // 写真の切り替え：次の写真が前の写真を覆う（透かして重ねないので、ぼやけない）
  const XF = Math.min(0.45, seg * 0.3);
  const k = idx === 0 ? 1 : ease(Math.min(1, lt / XF));
  const kinds = ['slideL', 'slideU', 'grow', 'iris'] as const;
  const kind = kinds[idx % kinds.length];
  const inStyle: React.CSSProperties =
    k >= 1 ? {} :
    kind === 'slideL' ? { transform: `translateX(${(1 - k) * 100}%)`, boxShadow: '-30px 0 60px rgba(0,0,0,.5)' } :
    kind === 'slideU' ? { transform: `translateY(${(1 - k) * 100}%)`, boxShadow: '0 -30px 60px rgba(0,0,0,.5)' } :
    kind === 'grow' ? { clipPath: `inset(${(1 - k) * 50}% ${(1 - k) * 50}% round ${(1 - k) * 40}px)` } :
    { clipPath: `circle(${k * 75}% at 50% 50%)` };
  return (
    <AbsoluteFill>
      {idx > 0 && k < 1 ? (
        <AbsoluteFill>
          <Slide src={list[idx - 1]} variant={pickVariant(list[idx - 1], idx - 1, allDepth)} lt={seg + lt} segDur={seg} i={idx - 1} sepia={sepia} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={inStyle}>
        <Slide src={list[idx]} variant={pickVariant(list[idx], idx, allDepth)} lt={lt} segDur={seg} i={idx} sepia={sepia} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
