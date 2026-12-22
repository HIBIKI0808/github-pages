import React from 'react';
import { AbsoluteFill, Audio, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Lyrics } from './components/Lyrics';
import { SceneView } from './CutView';
import { FPS, SCENES, TOTAL_FRAMES, TRANSITION_FRAMES } from './timeline';

// 紙のざらつき＋四隅を少し暗く（手作りのあたたかさ）
const PaperOverlay: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'multiply' }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" /></filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 60%, rgba(40,25,10,.28))' }} />
  </AbsoluteFill>
);

// 最後の3秒で曲と一緒に暗転
const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [TOTAL_FRAMES - FPS * 3, TOTAL_FRAMES - 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return o > 0 ? <AbsoluteFill style={{ background: '#000', opacity: o }} /> : null;
};

export const Movie: React.FC = () => {
  const hasSong = getStaticFiles().some((f) => f.name === 'audio/song.mp3');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SCENES.map((scene, i) => {
        const start = Math.round(scene.from * FPS) - (i ? TRANSITION_FRAMES : 0);
        const end = Math.round(scene.to * FPS);
        return (
          <Sequence key={i} from={start} durationInFrames={end - start} name={`${i + 1} ${scene.note}`}>
            <SceneView scene={scene} first={i === 0} />
          </Sequence>
        );
      })}
      <PaperOverlay />
      <Lyrics />
      <EndFade />
      {hasSong ? <Audio src={staticFile('audio/song.mp3')} /> : null}
    </AbsoluteFill>
  );
};
