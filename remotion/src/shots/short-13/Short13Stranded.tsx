import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, EASE_OUT, Kicker, ProgressBar, prog } from '../../lib/shorts';
import { AbsoluteFill as Fill } from 'remotion';
import { Grain, Vignette } from '../../lib/survival';
import { SCENES } from './scenes';
import { FONT_DISPLAY, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// "72 Hours" — what to do when you're stranded. Faceless AI-image survival story:
// 11 cinematic stills (one per VO line), ken-burns + crossfades, word-synced captions,
// educational overlays (S.T.O.P., rule of threes, day counter) and an A/B cliffhanger.
// Beat boundaries are DERIVED from the VO line starts, so a voice regen retimes the edit.
// =============================================================================
const FPS = 30;
const TAIL_S = 2.8; // hold on the choice after the last word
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
const DANGER = '#ff5a4f';
const XFADE = 12; // frames each beat under-laps the next

const f = (s: number) => Math.round(s * FPS);
// global second at which a spoken word (matched by regex) starts in line i
const wordAt = (i: number, re: RegExp, nth = 0): number => {
  const hits = (VO[i].words ?? []).filter((w) => re.test(w.w.replace(/[^A-Za-z0-9]/g, '')));
  return hits[nth]?.start ?? VO[i].start;
};

const XFadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  const o = frames > 0 ? prog(frame, 0, frames) : 1;
  return <Fill style={{ opacity: o }}>{children}</Fill>;
};

// ---------- overlays ----------
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const p = EASE_OUT(prog(frame, at, at + 8));
  if (p <= 0) return null;
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.92 + 0.08 * p})`, ...style }}>{children}</div>;
};

const HookTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.025 * Math.sin(frame / 5);
  return (
    <div style={{ position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: '#fff', opacity: 0.85 }}>YOU HAVE</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 210, lineHeight: 1, color: DANGER, transform: `scale(${pulse})`, textShadow: '0 6px 40px rgba(0,0,0,.7)' }}>
        72H
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: '#fff', opacity: 0.85 }}>TO SURVIVE</div>
    </div>
  );
};

const Stop: React.FC<{ from: number }> = ({ from }) => {
  const letters = [
    ['S', 'TOP', wordAt(1, /^Stop$/i, 1)],
    ['T', 'HINK', wordAt(1, /^Think$/i)],
    ['O', 'BSERVE', wordAt(1, /^Observe$/i)],
    ['P', 'LAN', wordAt(1, /^Plan$/i)],
  ] as const;
  return (
    <div style={{ position: 'absolute', top: 260, left: 110, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {letters.map(([l, rest, s]) => (
        <Pop key={l} at={f(s) - from}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, color: '#fff', textShadow: '0 4px 30px rgba(0,0,0,.8)' }}>
            <span style={{ color: FIRE }}>{l}</span>
            <span style={{ fontSize: 60 }}>{rest}</span>
          </div>
        </Pop>
      ))}
    </div>
  );
};

const Threes: React.FC<{ from: number }> = ({ from }) => {
  const rows = [
    ['3 HOURS', 'without shelter', wordAt(2, /^hours$/i)],
    ['3 DAYS', 'without water', wordAt(2, /^days$/i)],
    ['3 WEEKS', 'without food', wordAt(2, /^weeks$/i)],
  ] as const;
  return (
    <div style={{ position: 'absolute', top: 300, left: 80, right: 200, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {rows.map(([big, small, s]) => (
        <Pop key={big} at={f(s) - from - 4}>
          <div style={{ background: 'rgba(10,12,16,0.72)', borderLeft: `8px solid ${FIRE}`, borderRadius: 14, padding: '18px 30px' }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 72, color: '#fff', lineHeight: 1 }}>{big}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 38, color: '#d8dde6' }}>{small}</div>
          </div>
        </Pop>
      ))}
    </div>
  );
};

const NoSeawater: React.FC<{ at: number }> = ({ at }) => (
  <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <Pop at={at}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: '#fff', background: DANGER, padding: '14px 40px', borderRadius: 16, transform: 'rotate(-3deg)', boxShadow: '0 10px 40px rgba(0,0,0,.5)' }}>
        ✕ NO SEAWATER
      </div>
    </Pop>
  </div>
);

const ChoiceCards: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const aAt = f(wordAt(10, /^A$/)) - from;
  const bAt = f(wordAt(10, /^B$/)) - from;
  const qAt = f(wordAt(10, /^Choose$/i)) - from;
  const card = (letter: string, text: string, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: 'rgba(8,10,14,0.82)', border: `3px solid ${color}`, borderRadius: 22, padding: '22px 30px', boxShadow: `0 0 40px ${color}55` }}>
      <div style={{ width: 96, height: 96, borderRadius: 999, background: color, color: '#111', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 54, color: '#fff', lineHeight: 1.05 }}>{text}</div>
    </div>
  );
  const blink = frame > qAt ? 0.75 + 0.25 * Math.sin(frame / 4) : 1;
  return (
    <>
      <div style={{ position: 'absolute', top: 230, left: 70, right: 190, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Pop at={aAt}>{card('A', 'Follow the footprints', '#7fd1ff')}</Pop>
        <Pop at={bAt}>{card('B', 'Stay by your fire', FIRE)}</Pop>
      </div>
      <div style={{ position: 'absolute', top: 760, left: 0, right: 160, textAlign: 'center', opacity: blink }}>
        <Pop at={qAt}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: '#fff', textShadow: '0 4px 30px #000' }}>
            WHAT DO YOU CHOOSE?
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 40, color: FIRE, marginTop: 8 }}>A or B 👇</div>
        </Pop>
      </div>
    </>
  );
};

// Red flash on the twist ("not yours")
const TwistFlash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = 0.35 * (1 - prog(frame, at, at + 14)) * (frame >= at ? 1 : 0);
  return <AbsoluteFill style={{ background: DANGER, opacity: o, mixBlendMode: 'multiply' }} />;
};

const Short13Stranded: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const starts = VO.map((l, i) => (i === 0 ? 0 : f(l.start - 0.15)));
  const beat = (i: number) => ({ from: starts[i], to: i + 1 < starts.length ? starts[i + 1] : durationInFrames });
  return (
    <AbsoluteFill style={{ background: '#05070a' }}>
      {SCENES.map((Scene, i) => {
        const { from, to } = beat(i);
        const isLast = i === SCENES.length - 1;
        const dur = to - from + (isLast ? 0 : XFADE);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <XFadeIn frames={i === 0 ? 0 : XFADE}>
              <Scene dur={dur} />
            </XFadeIn>
          </Sequence>
        );
      })}
      <Vignette o={0.65} />
      <Grain o={0.07} />

      <Sequence from={0} durationInFrames={beat(1).from}>
        <HookTitle />
      </Sequence>
      <Sequence from={beat(1).from} durationInFrames={beat(2).from - beat(1).from}>
        <Stop from={beat(1).from} />
      </Sequence>
      <Sequence from={beat(2).from} durationInFrames={beat(3).from - beat(2).from}>
        <Threes from={beat(2).from} />
      </Sequence>
      <Sequence from={beat(4).from} durationInFrames={beat(5).from - beat(4).from}>
        <NoSeawater at={f(wordAt(4, /^never$/i)) - beat(4).from} />
      </Sequence>
      <Sequence from={beat(6).from} durationInFrames={beat(7).from - beat(6).from}>
        <Kicker text="Day 2" color={FIRE} y={200} at={4} />
      </Sequence>
      <Sequence from={beat(7).from} durationInFrames={beat(8).from - beat(7).from}>
        <Kicker text="Day 3" color={FIRE} y={200} at={4} />
      </Sequence>
      <Sequence from={beat(8).from} durationInFrames={beat(9).from - beat(8).from}>
        <TwistFlash at={f(wordAt(8, /^yours$/i)) - beat(8).from} />
      </Sequence>
      <Sequence from={beat(10).from} durationInFrames={durationInFrames - beat(10).from}>
        <ChoiceCards from={beat(10).from} />
      </Sequence>

      <Captions lines={VO} y={1380} size={62} accent={FIRE} maxWords={3} plate />
      <ProgressBar color={FIRE} />
    </AbsoluteFill>
  );
};

export default Short13Stranded;
