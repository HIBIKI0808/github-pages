import React from 'react';
import { Composition } from 'remotion';
import { Movie } from './Movie';
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from './timeline';

export const Root: React.FC = () => (
  <Composition id="Kanreki" component={Movie} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
