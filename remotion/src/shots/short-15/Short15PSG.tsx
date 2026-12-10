import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Captions } from '../../lib/analyst';
import { LAYOUT_FULL, PSGScenes } from './PSGScenes';
import { VO } from './vo.gen';

// How PSG got better without Mbappé — tactics explainer, graphics only.
export const compositionConfig = {
  id: 'Short15PSG',
  durationInSeconds: 90.1,
  fps: 30,
  width: 1080,
  height: 1920,
};
const END = compositionConfig.durationInSeconds;

export const Short15PSG: React.FC = () => (
  <AbsoluteFill style={{ background: '#050d22' }}>
    <PSGScenes VO={VO} L={LAYOUT_FULL} end={END} />
    <Captions vo={VO} top={LAYOUT_FULL.capTop} size={LAYOUT_FULL.capSize} />
  </AbsoluteFill>
);

export default Short15PSG;
