import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { ProgressBar, prog } from '../../lib/shorts';
import { StatKeyframe } from '../../lib/gamehud';
import { BLOOD, BpmKey, CineCaptions, CineChoice, CineGrade, StatusKey, Vitals, WhatIfTitle } from '../../lib/cinehud';
import { Grain } from '../../lib/survival';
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
const BPM: BpmKey[] = [
  { t: 0, bpm: 88 },
  { t: w(L.storm, 'storm'), bpm: 118 },
  { t: w(L.wave, 'wave'), bpm: 152 },
  { t: w(L.black, 'black'), bpm: 41 },
  { t: VO[L.wake].start, bpm: 64 },
  { t: w(L.panic, 'scream'), bpm: 146 },
  { t: w(L.panic, 'breathe'), bpm: 94 },
  { t: VO[L.threes].start, bpm: 86 },
  { t: w(L.sea, 'thirsty'), bpm: 104 },
  { t: VO[L.water].start, bpm: 90 },
  { t: VO[L.calm].start, bpm: 72 },
  { t: w(L.twist, 'footprints'), bpm: 128 },
  { t: w(L.twist, 'yours'), bpm: 171 },
  { t: VO[L.choice].start, bpm: 139 },
];
const STATUS: StatusKey[] = [
  { t: 0, text: 'At sea' },
  { t: w(L.storm, 'storm'), text: 'Storm warning', danger: true },
  { t: w(L.wave, 'wave'), text: 'Man overboard', danger: true },
  { t: VO[L.wake].start, text: 'Stranded · Day 1' },
  { t: w(L.panic, 'scream'), text: 'Panic', danger: true },
  { t: w(L.panic, 'breathe'), text: 'Stranded · Day 1' },
  { t: w(L.shelter, 'branch'), text: 'Building shelter' },
  { t: w(L.shelter, 'ground'), text: 'Shelter built' },
  { t: w(L.sea, 'thirsty'), text: 'Dehydrated', danger: true },
  { t: w(L.water, 'cracks'), text: 'Hydrated' },
  { t: VO[L.signal].start, text: 'Day 2 · Signaling' },
  { t: VO[L.calm].start, text: 'Day 3 · Stable' },
  { t: w(L.twist, 'yours'), text: 'You are not alone', danger: true },
];
const KEYWORDS = [
  'storm', 'wave', 'black', 'island', 'alone', 'scream', 'panic', 'breathe', 'threes', 'shelter', 'water', 'food',
  'tree', 'thick', 'heat', 'thirsty', 'drink', 'salt', 'thirstier', 'rain', 'coconut', 'seam', 'few', 'seen',
  'triangle', 'help', 'smoke', 'burning', 'make', 'footprints', 'bare', 'yours', 'jungle', 'never', 'do',
  'normal', 'eyes', 'sense', 'food…', 'option', 'think', 'carefully', 'signal', 'fire',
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
      <AbsoluteFill style={{ filter: 'saturate(0.78) contrast(1.1) brightness(0.84)' }}>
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
      </AbsoluteFill>
      <CineGrade />
      <Grain o={0.05} />
      <Sequence from={twistFrom} durationInFrames={beat(L.smoke).from - twistFrom}>
        <TwistFlash at={lf(twistFrom, L.twist, 'yours')} />
      </Sequence>

      <WhatIfTitle kicker="What if" title="You Were Stranded On An Island?" until={VO[L.wave].start - 0.2} top={560} />
      <HudGate>
        <Vitals bpm={BPM} status={STATUS} stats={STATS} glitchAt={[w(L.black, 'black'), w(L.twist, 'yours')]} />
      </HudGate>
      <CineChoice at={w(L.choice, 'a')} aAt={w(L.choice, 'a')} bAt={w(L.choice, 'b')} a="Follow the footprints" b="Stay by your fire" top={640} />

      <CineCaptions lines={VO} keywords={KEYWORDS} y={1610} size={62} />
      <ProgressBar color={BLOOD} />
    </AbsoluteFill>
  );
};

export default Short13Stranded;
