import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from './components/Backdrop';
import { DepthStage } from './components/DepthStage';
import { Chara } from './components/Chara';
import { Particles } from './components/Particles';
import { Photos } from './components/Photos';
import { Telop } from './components/Telop';
import { YearCounter } from './components/YearCounter';
import { cameraAt, depthItems, photoPath, resolvePhotos, SKIES } from './lib';
import type { Cut } from './timeline';
import { TRANSITION_FRAMES } from './timeline';

const ACT_LABEL: Record<string, string> = { OP: '', 起: '第一章　出会い', 承: '第二章　家族が増える', 転: '第三章　子が育つ', 結: '第四章　また家族が増える', フィナーレ: '', ED: '' };

export const CutView: React.FC<{ cut: Cut; prevYear: number; first: boolean }> = ({ cut, prevYear, first }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames / fps;
  const p = frame / durationInFrames;
  const cam = cameraAt(cut.camera, p, frame, fps);
  const walking = cut.chars.some((c) => c.act === 'walk' || c.act === 'run' || c.fromX !== undefined);
  const scroll = walking ? frame * (cut.chars.some((c) => c.act === 'run') ? 9 : 4) : 0;
  const sky = SKIES[cut.sky];
  const srcs = resolvePhotos(cut);

  // このカットに入るときのつなぎ方
  const t = first ? 1 : interpolate(frame, [0, TRANSITION_FRAMES], [0, 1], { extrapolateRight: 'clamp' });
  const tr = cut.transition ?? 'fade';
  let style: React.CSSProperties = {};
  let flash = 0;
  if (t < 1) {
    if (tr === 'fade') style = { opacity: t };
    if (tr === 'iris') style = { clipPath: `circle(${t * 120}% at 50% 50%)` };
    if (tr === 'slide') style = { transform: `translateX(${(1 - t) * 100}%)` };
    if (tr === 'dive') style = { transform: `scale(${1 + (1 - t) * 1.6})`, opacity: t };
    if (tr === 'page') style = { transform: `perspective(2000px) rotateY(${(1 - t) * -95}deg)`, transformOrigin: '0% 50%' };
    if (tr === 'flash') { style = { opacity: t > 0.5 ? 1 : 0 }; flash = 1 - Math.abs(t - 0.5) * 2; }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>
        <Backdrop sky={cut.sky} cam={cam} scroll={scroll} frame={frame}
          behind={cut.bgPhoto ? (
            <AbsoluteFill style={{ opacity: 0.75 }}>
              <DepthStage items={depthItems([photoPath(cut.bgPhoto)])} frame={frame} dur={dur} fullBleed />
              <AbsoluteFill style={{ background: `linear-gradient(transparent 35%, ${sky.bottom})` }} />
            </AbsoluteFill>
          ) : null} />
        {cut.particles === 'stars' ? <Particles kind="stars" frame={frame} /> : null}
        {cut.layout === 'depth' ? (
          <DepthStage items={depthItems(srcs)} frame={frame} dur={dur} sepia={cut.sepia ?? 0} />
        ) : (
          <Photos layout={cut.layout} srcs={srcs} dur={dur} p={p} frame={frame} cam={cam} sepia={cut.sepia ?? 0} pop={cut.pop} />
        )}
        {cut.particles && cut.particles !== 'stars' ? <Particles kind={cut.particles} frame={frame} /> : null}
        {cut.chars.map((c, i) => <Chara key={i} c={c} frame={frame} dur={dur} index={i} />)}
        <Telop lines={cut.telop} frame={frame} fps={fps} durFrames={durationInFrames} ink={sky.ink} />
        {cut.no > 2 ? <YearCounter from={prevYear} to={cut.year} frame={frame} fps={fps} ink={sky.ink} label={ACT_LABEL[cut.act] ?? ''} /> : null}
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};
