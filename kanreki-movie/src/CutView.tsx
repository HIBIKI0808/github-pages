import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Particles } from './components/Particles';
import { PhotoPages } from './components/PhotoPages';
import { Photos } from './components/Photos';
import { cameraAt, requiredPhotos, resolvePhotos } from './lib';
import { VideoPage } from './components/VideoPage';
import { EndingCast, Story } from './Stories';
import type { Scene } from './timeline';
import { TRANSITION_FRAMES } from './timeline';

export const SceneView: React.FC<{ scene: Scene; first: boolean }> = ({ scene, first }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dur = durationInFrames / fps;
  const p = frame / durationInFrames;

  // この場面に入るときのつなぎ方
  const t = first ? 1 : interpolate(frame, [0, TRANSITION_FRAMES], [0, 1], { extrapolateRight: 'clamp' });
  const e = t * t * (3 - 2 * t);
  const tr = scene.transition ?? 'fade';
  let style: React.CSSProperties = {};
  if (t < 1) {
    if (tr === 'fade') style = { opacity: e };
    if (tr === 'iris') style = { clipPath: `circle(${e * 120}% at 50% 55%)` };
    if (tr === 'slide') style = { transform: `translateX(${(1 - e) * 100}%)` };
    if (tr === 'page') style = { transform: `perspective(2400px) rotateY(${(1 - e) * -80}deg)`, transformOrigin: '0% 50%', opacity: Math.min(1, e * 3) };
  }

  let body: React.ReactNode = null;
  if (scene.kind === 'story') body = <Story id={scene.story} offset={scene.offset ?? 0} />;
  if (scene.kind === 'photos') body = <PhotoPages srcs={resolvePhotos(scene.photos)} keep={requiredPhotos(scene.photos)} dur={dur - TRANSITION_FRAMES / fps / 2} frame={frame} fps={fps} sepia={scene.sepia} seed={scene.seed} />;
  if (scene.kind === 'video') body = <VideoPage src={scene.src} startAt={scene.startAt} volume={scene.volume ?? 0} />;
  if (scene.kind === 'sixty' || scene.kind === 'mosaic') {
    body = (
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #2a2f55, #0e1124)' }}>
        {scene.kind === 'sixty' ? <Particles kind="stars" frame={frame} /> : null}
        <Photos layout={scene.kind} srcs={resolvePhotos(scene.photos)} dur={dur} p={p} frame={frame} cam={cameraAt('dollyOut', p, frame, fps)} sepia={0} />
        {scene.kind === 'mosaic' ? <EndingCast /> : null}
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={style}>{body}</AbsoluteFill>;
};
