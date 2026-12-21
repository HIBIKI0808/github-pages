import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Chara } from './components/Chara';
import { Particles } from './components/Particles';
import { Photos } from './components/Photos';
import { Slideshow } from './components/Slideshow';
import { cameraAt, resolvePhotos } from './lib';
import type { Cut } from './timeline';
import { TRANSITION_FRAMES } from './timeline';


export const CutView: React.FC<{ cut: Cut; first: boolean }> = ({ cut, first }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames / fps;
  const p = frame / durationInFrames;
  const srcs = resolvePhotos(cut);
  const collage = cut.layout === 'sixty' || cut.layout === 'mosaic';
  const slideshow = !collage && cut.layout !== 'none' && srcs.length > 0;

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

  // 背景は飾らない：写真のカットは写真をぼかしたもの、それ以外は無地
  const plain = cut.layout === 'none' ? 'linear-gradient(#fbf6ec, #efe3cc)' : 'radial-gradient(ellipse at 50% 40%, #2a2f55, #0e1124)';
  const particles = cut.particles === 'flags' ? 'confetti' : cut.particles;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>
        <AbsoluteFill style={{ background: plain }} />
        {collage && particles === 'stars' ? <Particles kind="stars" frame={frame} /> : null}
        {slideshow ? <Slideshow srcs={srcs} frame={frame} dur={dur} allDepth={cut.layout === 'depth'} sepia={cut.sepia ?? 0} /> : null}
        {collage ? <Photos layout={cut.layout} srcs={srcs} dur={dur} p={p} frame={frame} cam={cameraAt(cut.camera, p, frame, fps)} sepia={0} /> : null}
        {particles && particles !== 'stars' ? <Particles kind={particles} frame={frame} /> : null}
        {/* 下側を少し暗くしてキャラを見やすく */}
        {slideshow ? <AbsoluteFill style={{ background: 'linear-gradient(transparent 70%, rgba(0,0,0,.35))' }} /> : null}
        {cut.chars.map((c, i) => <Chara key={i} c={{ ...c, scale: (c.scale ?? 1) * (cut.layout === 'none' ? 1 : 0.62) }} frame={frame} dur={dur} index={i} />)}
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};
