import React from 'react';
import { AbsoluteFill, Audio, getStaticFiles, Sequence, staticFile } from 'remotion';
import { CutView } from './CutView';
import { CUTS, FPS, TRANSITION_FRAMES } from './timeline';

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

export const Movie: React.FC = () => {
  const hasSong = getStaticFiles().some((f) => f.name === 'audio/song.mp3');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {CUTS.map((cut, i) => {
        const start = Math.round(cut.from * FPS) - (i ? TRANSITION_FRAMES : 0);
        const end = Math.round(cut.to * FPS);
        return (
          <Sequence key={cut.no} from={start} durationInFrames={end - start} name={`#${cut.no} ${cut.telop[0] ?? cut.act}`}>
            <CutView cut={cut} prevYear={i ? CUTS[i - 1].year : cut.year} first={i === 0} />
          </Sequence>
        );
      })}
      <PaperOverlay />
      {hasSong ? <Audio src={staticFile('audio/song.mp3')} /> : null}
    </AbsoluteFill>
  );
};
