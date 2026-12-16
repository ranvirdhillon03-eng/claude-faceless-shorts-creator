import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, ProgressBar, prog } from '../../lib/shorts';
import { ChoicePrompt, DayClock, Objectives, StatBars, StatKeyframe, Toasts } from '../../lib/gamehud';
import { Grain, Vignette } from '../../lib/survival';
import { SCENES } from './scenes';
import { FPS, L, lf, lineStartFrame, wordAt } from './timing';
import { VO } from './vo.gen';

// =============================================================================
// "Stranded — what would you do?" A POV survival story played like a game: storm intro,
// shipwreck, blackout, waking up "alone" on an island; a live HUD (health / hunger /
// thirst / energy) reacts to every decision; how-to steps; twist; A/B choice prompt.
// Beat boundaries derive from the VO line starts (timing.ts).
// =============================================================================
const TAIL_S = 3.6;
const LAST = VO[VO.length - 1];
const TOTAL_S = Math.ceil((LAST.end + TAIL_S) * 2) / 2;

export const compositionConfig = { id: 'Short13Stranded', durationInSeconds: TOTAL_S, fps: FPS, width: 1080, height: 1920 };

const FIRE = '#ffb347';
const XFADE = 10;
const w = wordAt;

const STATS: StatKeyframe[] = [
  { t: 0, health: 100, food: 80, water: 80, energy: 90 },
  { t: w(L.wave, 'wave'), energy: 70 },
  { t: w(L.black, 'black'), health: 40, energy: 15, water: 50, food: 60 },
  { t: w(L.panic, 'scream'), energy: 8, water: 42 },
  { t: w(L.panic, 'breathe'), energy: 20 },
  { t: w(L.shelter, 'branch'), energy: 14 },
  { t: w(L.shelter, 'ground'), energy: 55, health: 50 },
  { t: w(L.sea, 'thirsty'), water: 16 },
  { t: w(L.water, 'rain'), water: 52 },
  { t: w(L.water, 'cracks'), water: 68, food: 72 },
  { t: w(L.signal, 'triangle'), energy: 40 },
  { t: w(L.calm, 'burning'), health: 78, energy: 62 },
  { t: w(L.twist, 'yours'), health: 78 },
];
const OBJECTIVES = [
  { t: VO[L.wake].start, text: 'Survive' },
  { t: w(L.threes, 'not'), text: 'Build a shelter', done: w(L.shelter, 'ground') },
  { t: VO[L.sea].start, text: 'Find fresh water', done: w(L.water, 'cracks') },
  { t: VO[L.signal].start, text: 'Get rescued' },
  { t: w(L.twist, 'yours'), text: '??? Who else is here?' },
];
const TOASTS = [
  { t: w(L.black, 'black'), text: '⚠ YOU PASSED OUT', color: '#ff5a5f' },
  { t: w(L.shelter, 'ground') + 0.3, text: '+ SHELTER BUILT' },
  { t: w(L.sea, 'thirsty'), text: '⚠ THIRST CRITICAL', color: '#ff5a5f' },
  { t: w(L.water, 'rain') + 0.2, text: '+ RAIN WATER', color: '#4fc3f7' },
  { t: w(L.water, 'cracks') + 0.2, text: '+ COCONUT', color: '#7CFC9A' },
  { t: w(L.signal, 'triangle') + 0.2, text: '+ SIGNAL FIRES', color: FIRE },
  { t: w(L.twist, 'yours'), text: '⚠ YOU ARE NOT ALONE', color: '#ff5a5f' },
];
const DAYS = [
  { t: 0, label: 'AT SEA' },
  { t: VO[L.wake].start, label: 'DAY 1' },
  { t: VO[L.signal].start, label: 'DAY 2' },
  { t: VO[L.calm].start, label: 'DAY 3' },
];

const XFadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: frames > 0 ? prog(frame, 0, frames) : 1 }}>{children}</AbsoluteFill>;
};
const TwistFlash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = frame >= at ? 0.45 * (1 - prog(frame, at, at + 16)) : 0;
  return <AbsoluteFill style={{ background: '#ff2a1f', opacity: o, mixBlendMode: 'multiply' }} />;
};
// HUD hides during the blackout
const HudGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const off = t > w(L.black, 'black') + 0.4 && t < VO[L.wake].start + 0.6;
  return <AbsoluteFill style={{ opacity: off ? 0 : 1 }}>{children}</AbsoluteFill>;
};

const Short13Stranded: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const starts = VO.map((_, i) => lineStartFrame(i));
  const beat = (i: number) => ({ from: starts[i], to: i + 1 < starts.length ? starts[i + 1] : durationInFrames });
  const twistFrom = beat(L.twist).from;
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
      <Vignette o={0.35} />
      <Grain o={0.04} />
      <Sequence from={twistFrom} durationInFrames={beat(L.smoke).from - twistFrom}>
        <TwistFlash at={lf(twistFrom, L.twist, 'yours')} />
      </Sequence>

      <HudGate>
        <StatBars keys={STATS} glitchAt={[w(L.black, 'black'), w(L.twist, 'yours')]} />
        <DayClock days={DAYS} />
        <Objectives items={OBJECTIVES} top={470} />
        <Toasts items={TOASTS} top={580} />
      </HudGate>
      <ChoicePrompt at={w(L.choice, 'a')} aAt={w(L.choice, 'a')} bAt={w(L.choice, 'b')} a="Follow the footprints" b="Stay by your fire" top={560} />

      <Captions lines={VO} y={1560} size={56} accent={FIRE} maxWords={3} plate />
      <ProgressBar color={FIRE} />
    </AbsoluteFill>
  );
};

export default Short13Stranded;
