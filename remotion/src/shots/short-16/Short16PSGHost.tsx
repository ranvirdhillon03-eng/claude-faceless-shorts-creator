import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, Captions } from '../../lib/analyst';
import { GestureKey, Host3D } from '../../lib/host3d';
import { LAYOUT_HOST, PSGScenes, makeTimes } from '../short-15/PSGScenes';
import { VO } from '../short-15/vo.gen';
import { AMP } from './amp.gen';

// Same PSG explainer, presented by "Coach Leo" — a procedural three.js host.
export const compositionConfig = {
  id: 'Short16PSGHost',
  durationInSeconds: 90.1,
  fps: 30,
  width: 1080,
  height: 1920,
};
const END = compositionConfig.durationInSeconds;

const { S, W } = makeTimes(VO);
const GESTURES: GestureKey[] = [
  [0, 'idle'],
  [W(0, 'lost'), 'open'],
  [S(1), 'shrug'],
  [W(2, 'twice'), 'wow'],
  [S(3), 'open'],
  [S(4), 'idle'],
  [S(5), 'beat'],
  [W(6, 'smash'), 'point'],
  [S(7), 'shrug'],
  [S(8), 'pointLow'],
  [S(9), 'beat'],
  [W(10, 'curve'), 'point'],
  [S(12), 'pointLow'],
  [W(13, 'trap'), 'point'],
  [S(14), 'open'],
  [S(15), 'point'],
  [S(16), 'open'],
  [W(16, 'ballon'), 'wow'],
  [S(17), 'idle'],
  [S(18), 'pointLow'],
  [W(19, 'drops'), 'point'],
  [S(20), 'open'],
  [S(21), 'point'],
  [S(22), 'beat'],
  [S(23), 'open'],
  [S(24), 'point'],
  [S(25), 'beat'],
  [W(25, 'stay'), 'shrug'],
  [S(26), 'open'],
  [S(27), 'idle'],
  [W(28, '5-0'), 'wow'],
  [S(29), 'beat'],
  [S(30), 'open'],
  [S(30) + 2.4, 'idle'],
];
// raise the brows on sentence-final / emphatic words
const STRESS = VO.flatMap((l) => (l.words ?? []).filter((w) => /[.!?]$/.test(w.w) || /^[A-Z0-9]/.test(w.w)).map((w) => w.start));

const Studio: React.FC = () => (
  <>
    {/* host stage: floor glow + LED strip */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: 'linear-gradient(180deg, rgba(5,13,34,0) 0%, rgba(5,13,34,0.85) 30%, #040a1a 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1196, height: 4, background: `linear-gradient(90deg, transparent, ${C.red}, transparent)`, opacity: 0.8 }} />
    <div style={{ position: 'absolute', left: -200, top: 1450, width: 900, height: 700, background: 'radial-gradient(closest-side, rgba(0,90,170,0.35), transparent)' }} />
  </>
);

export const Short16PSGHost: React.FC = () => (
  <AbsoluteFill style={{ background: '#050d22' }}>
    <PSGScenes VO={VO} L={LAYOUT_HOST} end={END} />
    <Studio />
    <div style={{ position: 'absolute', left: 0, top: 1160, width: 1080, height: 760 }}>
      <Host3D amp={AMP} gestures={GESTURES} stress={STRESS} width={1080} height={760} x={-0.3} />
    </div>
    <div style={{ position: 'absolute', left: 48, top: 1855, fontFamily: 'sans-serif' }} />
    <Captions vo={VO} top={1330} size={58} left={560} right={36} justify="flex-start" maxW={3} />
  </AbsoluteFill>
);

export default Short16PSGHost;
