import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Kicker, ProgressBar, prog } from '../../lib/shorts';
import { Grain, Vignette } from '../../lib/survival';
import { SCENES } from './scenes';
import { FPS, lf, lineStartFrame } from './timing';
import { VO } from './vo.gen';

// =============================================================================
// "Stranded — what would you do?" POV survival story. An illustrated survivor whose FACE
// is "you" (expressions keyed to the words), how-to steps drawn in, questions to the
// viewer, and an A/B cliffhanger. Beat boundaries derive from the VO line starts.
// =============================================================================
const TAIL_S = 3.2;
const LAST = VO[VO.length - 1];
const TOTAL_S = Math.ceil((LAST.end + TAIL_S) * 2) / 2;

export const compositionConfig = {
  id: 'Short13Stranded',
  durationInSeconds: TOTAL_S,
  fps: FPS,
  width: 1080,
  height: 1920,
};

const FIRE = '#ffb347';
const XFADE = 10;

const XFadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: frames > 0 ? prog(frame, 0, frames) : 1 }}>{children}</AbsoluteFill>;
};

const TwistFlash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = frame >= at ? 0.45 * (1 - prog(frame, at, at + 16)) : 0;
  return <AbsoluteFill style={{ background: '#ff2a1f', opacity: o, mixBlendMode: 'multiply' }} />;
};

const Short13Stranded: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const starts = VO.map((_, i) => lineStartFrame(i));
  const beat = (i: number) => ({ from: starts[i], to: i + 1 < starts.length ? starts[i + 1] : durationInFrames });
  const twistFrom = beat(8).from;
  return (
    <AbsoluteFill style={{ background: '#05070a' }}>
      {SCENES.map((Scene, i) => {
        const { from, to } = beat(i);
        const isLast = i === SCENES.length - 1;
        const dur = to - from + (isLast ? 0 : XFADE);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <XFadeIn frames={i === 0 ? 0 : XFADE}>
              <Scene dur={dur} from={from} />
            </XFadeIn>
          </Sequence>
        );
      })}
      <Vignette o={0.55} />
      <Grain o={0.06} />

      <Sequence from={0} durationInFrames={beat(1).from}>
        <Kicker text="Day 1" color={FIRE} y={170} at={-10} />
      </Sequence>
      <Sequence from={beat(6).from} durationInFrames={beat(7).from - beat(6).from}>
        <Kicker text="Day 2" color={FIRE} y={110} at={4} />
      </Sequence>
      <Sequence from={beat(7).from} durationInFrames={beat(8).from - beat(7).from}>
        <Kicker text="Day 3" color={FIRE} y={170} at={4} />
      </Sequence>
      <Sequence from={twistFrom} durationInFrames={beat(9).from - twistFrom}>
        <TwistFlash at={lf(twistFrom, 8, 'yours')} />
      </Sequence>

      <Captions lines={VO} y={1500} size={60} accent={FIRE} maxWords={3} plate />
      <ProgressBar color={FIRE} />
    </AbsoluteFill>
  );
};

export default Short13Stranded;
