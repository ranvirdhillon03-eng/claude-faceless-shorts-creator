import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { BigTitle, Captions, Kicker, PauseCard, ProgressBar, ShortsBackdrop, Stamp, StatChip } from '../../lib/shorts';
import { Ball, Dot, Pitch, PitchArrow, PitchLine, Track, View, XY, Zone, along, clamp01, win } from '../../lib/pitch';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short13Barca',
  durationInSeconds: 47.7,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// STYLE
// =============================================================================
const GOLD = '#f5d76e';
const RED = '#ff4d6d';
const GREEN = '#4ee39a';
const V: View = { left: 183, bottom: 1412, s: 10.5 }; // 68m → 714px wide, 105m → 1102px tall
const END = compositionConfig.durationInSeconds;

// =============================================================================
// FORMATIONS (metres; Barça defends the BOTTOM goal, opponent attacks downwards)
// =============================================================================
type Ids =
  | 'gk' | 'lb' | 'lcb' | 'rcb' | 'rb' | 'dm1' | 'dm2' | 'lw' | 'am' | 'rw' | 'st'
  | 's9' | 'ow1' | 'ow2' | 'm' | 'm2';
type Shape = Record<Ids, XY>;

const barca = (L: number, over: Partial<Shape> = {}): Partial<Shape> => ({
  gk: [34, 5],
  lb: [10, L],
  lcb: [26, L],
  rcb: [42, L],
  rb: [58, L],
  dm1: [26, L + 11],
  dm2: [42, L + 11],
  lw: [13, L + 24],
  am: [34, L + 22],
  rw: [55, L + 24],
  st: [34, L + 33],
  ...over,
});
const opp = (L: number, over: Partial<Shape> = {}): Partial<Shape> => ({
  s9: [36, L + 3],
  ow1: [17, L + 2],
  ow2: [52, L + 2.5],
  m: [30, L + 20],
  m2: [46, L + 27],
  ...over,
});
const S = (a: Partial<Shape>, b: Partial<Shape>, over: Partial<Shape> = {}) => ({ ...a, ...b, ...over }) as Shape;

// The frozen payoff — hook frame 0 AND last frame: line stepped to 52m at the pass,
// striker ran on to the ball from 49m → caught offside.
const HOOK = S(barca(52), opp(46, { s9: [36, 33] }));
const LOW = S(barca(30), opp(30));
const HIGH = S(barca(46), opp(46));
const STEP = S(barca(46, { lb: [10, 52], lcb: [26, 52], rcb: [42, 52], rb: [58, 52] }), opp(46));
const RUN = S(STEP, {}, { s9: [36, 33], lcb: [27, 47], rcb: [40, 47] });
const COMPACT = S(barca(46), opp(46, { m: [30, 64] }));
const PRESS = S(COMPACT, {}, { dm1: [27, 61], am: [33, 69], lw: [22, 66], dm2: [38, 62] });
const LATE = S(barca(46, { lb: [10, 52], rcb: [42, 52], rb: [58, 52], lcb: [26, 45] }), opp(46));
const RUN2 = S(LATE, {}, { s9: [34, 12], lcb: [30, 24], rcb: [40, 34], gk: [34, 7] });

const KF: [number, Shape][] = [
  [0, HOOK],
  [6.9, HOOK],
  [8.0, LOW],
  [9.2, LOW],
  [10.6, HIGH],
  [20.6, HIGH],
  [21.0, STEP],
  [23.8, STEP],
  [25.6, RUN],
  [27.0, RUN],
  [28.0, COMPACT],
  [31.6, COMPACT],
  [32.6, PRESS],
  [34.8, PRESS],
  [35.6, HIGH],
  [36.2, HIGH],
  [36.8, LATE],
  [37.5, LATE],
  [38.9, RUN2],
  [43.2, RUN2],
  [44.4, HOOK],
  [END, HOOK],
];
const trackOf = (id: Ids): Track => KF.map(([t, s]) => [t, s[id]]);
const TRACKS = Object.fromEntries((Object.keys(HOOK) as Ids[]).map((id) => [id, trackOf(id)])) as Record<Ids, Track>;

const BALL: Track = [
  [0, [36, 30]],
  [6.9, [36, 30]],
  [8.0, [31.5, 48.5]],
  [9.2, [31.5, 48.5]],
  [10.6, [31.5, 64.5]],
  [20.95, [31.5, 64.5]],
  [22.3, [36, 30]],
  [27.0, [36, 30]],
  [28.0, [31.5, 62.5]],
  [32.7, [31.5, 62.5]],
  [33.2, [33, 67]],
  [33.9, [33, 67]],
  [34.9, [34, 84]],
  [35.6, [31.5, 64.5]],
  [36.6, [31.5, 64.5]],
  [37.6, [34, 20]],
  [38.9, [34, 9]],
  [43.2, [34, 9]],
  [44.4, [36, 30]],
  [END, [36, 30]],
];

const LABELS: Record<Ids, string> = {
  gk: '1', rb: '2', lb: '3', rcb: '4', lcb: '5', dm1: '6', dm2: '8', rw: '7', am: '10', lw: '11', st: '9',
  s9: '9', ow1: '11', ow2: '7', m: '8', m2: '10',
};
const HOME: Ids[] = ['gk', 'lb', 'lcb', 'rcb', 'rb', 'dm1', 'dm2', 'lw', 'am', 'rw', 'st'];
const AWAY: Ids[] = ['s9', 'ow1', 'ow2', 'm', 'm2'];

// hook ↔ loop visibility (1 on frame 0 and on the last frame)
const hookOn = (t: number) => (t < 6.9 ? 1 - clamp01((t - 6.5) / 0.4) : clamp01((t - (END - 1.1)) / 0.9));

// =============================================================================
// BOARD — one persistent pitch, driven by GLOBAL time
// =============================================================================
const Board: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const p = (id: Ids) => along(t, TRACKS[id]);
  const hook = hookOn(t);
  const backFour: Ids[] = ['lb', 'lcb', 'rcb', 'rb'];

  const ring = (id: Ids): { color: string; o: number } | undefined => {
    if (backFour.includes(id) && win(t, 11.9, 15.0) > 0) return { color: GOLD, o: win(t, 11.9, 15.0) };
    if (id === 's9') {
      const o = Math.max(hook, win(t, 25.4, 27.0), win(t, 36.9, 39.1) * 0.0);
      if (o > 0) return { color: RED, o };
    }
    if (id === 'lcb' && win(t, 36.3, 39.1) > 0) return { color: RED, o: win(t, 36.3, 39.1) };
    if (id === 'm' && win(t, 31.6, 33.3) > 0) return { color: GOLD, o: win(t, 31.6, 33.3) };
    return undefined;
  };

  const quoteDim = win(t, 39.1, 43.0, 0.4);
  const lcbY = p('lcb')[1];

  return (
    <AbsoluteFill>
      <Pitch v={V} halfwayGlow={win(t, 10.0, 12.2) * 0.9} />

      {/* space left for the opponent between Barça's back line and front line */}
      <Zone v={V} y0={46} y1={79} color={GOLD} o={win(t, 28.3, 31.2)} label="SPIELRAUM" />

      {/* the ruler through the back four */}
      <PitchLine v={V} y={lcbY} color={GOLD} o={win(t, 13.3, 20.7)} label="WIE EIN LINEAL" labelSide="left" />
      {/* offside line at the pass (reveal) + frozen payoff (hook/loop) */}
      <PitchLine v={V} y={52} color={RED} o={Math.max(hook, win(t, 21.0, 27.0))} label="ABSEITSLINIE" />
      {/* the late defender plays everyone on */}
      <PitchLine v={V} y={45} color={GREEN} o={win(t, 36.7, 39.0)} label="KEIN ABSEITS" />

      {/* quiz: where the through ball is going */}
      <PitchArrow v={V} a={[31.5, 64.5]} b={[36, 31]} p={clamp01((t - 16.0) / 0.6)} color={GOLD} o={win(t, 16.0, 21.0)} />
      {/* striker's run from where he stood at the pass (ghost) */}
      <PitchArrow v={V} a={[36, 48]} b={[36, 35]} p={1} color={RED} o={Math.max(hook, win(t, 25.6, 27.0)) * 0.8} />
      {/* press arrows */}
      {(['dm1', 'am', 'lw', 'dm2'] as Ids[]).map((id) => (
        <PitchArrow key={id} v={V} a={COMPACT[id]} b={PRESS[id]} p={clamp01((t - 31.7) / 0.6)} color={GOLD} o={win(t, 31.7, 33.4)} dashed={false} width={5} />
      ))}
      {/* Barça counter after winning it */}
      <PitchArrow v={V} a={[33, 70]} b={[34, 86]} p={clamp01((t - 33.9) / 0.5)} color={GOLD} o={win(t, 33.9, 35.2)} />

      {/* ghost of the striker AT the pass — behind the line */}
      <div
        style={{
          position: 'absolute',
          left: V.left + 36 * V.s - 23,
          top: V.bottom - 49 * V.s - 23,
          width: 46,
          height: 46,
          borderRadius: '50%',
          border: `4px dashed ${RED}`,
          opacity: Math.max(hook, win(t, 25.6, 27.0)) * 0.9,
        }}
      />

      {HOME.map((id) => (
        <Dot key={id} v={V} at={p(id)} label={LABELS[id]} team="home" ring={ring(id)} />
      ))}
      {AWAY.map((id) => (
        <Dot key={id} v={V} at={p(id)} label={LABELS[id]} team="away" ring={ring(id)} />
      ))}
      <Ball v={V} at={along(t, BALL)} glow={win(t, 33.0, 35.3)} />

      {/* dim for the quote */}
      <AbsoluteFill style={{ background: '#05070a', opacity: quoteDim * 0.72 }} />
    </AbsoluteFill>
  );
};

// =============================================================================
// OVERLAYS (global time)
// =============================================================================
const Legend: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const o = win(t, 7.6, 15.0);
  if (o <= 0.01) return null;
  const item = (bg: string, border: string, text: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 30, height: 30, borderRadius: '50%', background: bg, border: `3px solid ${border}` }} />
      <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, color: '#fff' }}>{text}</span>
    </div>
  );
  return (
    <div style={{ position: 'absolute', top: 1436, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 48, opacity: o }}>
      {item('linear-gradient(90deg,#a50044 0 50%,#004d98 50% 100%)', GOLD, 'Barça')}
      {item('#f4f4f0', '#1a1a1a', 'Gegner')}
    </div>
  );
};

const Quote: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const o = win(t, 39.3, 43.0, 0.35);
  if (o <= 0.01) return null;
  const line2 = clamp01((t - 41.55) / 0.25);
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 640,
        opacity: o,
        transform: `translateY(${(1 - clamp01((t - 39.3) / 0.35)) * 20}px)`,
        background: 'rgba(12,14,20,0.94)',
        border: `2px solid ${GOLD}66`,
        borderLeft: `12px solid ${GOLD}`,
        borderRadius: 26,
        padding: '44px 48px',
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 66, lineHeight: 1.12, color: '#fff' }}>
        „Es sieht gefährlich aus.
        <span style={{ color: GOLD, opacity: 0.25 + 0.75 * line2 }}> Ist es aber nicht.“</span>
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.75)', marginTop: 22 }}>
        — Hansi Flick, Barça-Trainer
      </div>
    </div>
  );
};

const HookTitle: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const o = hookOn(t);
  if (o <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,10,14,0.92) 0%, rgba(8,10,14,0.6) 22%, transparent 34%)' }} />
      <BigTitle
        lines={[
          { text: '8× ABSEITS', color: GOLD },
          { text: 'IN EINEM SPIEL', color: '#ffffff' },
        ]}
        subtitle="Mbappé · Real – Barça 0:4 · Okt. 2024"
        y={150}
        size={88}
        warm
      />
    </AbsoluteFill>
  );
};

const LoopStats: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const o = 1 - clamp01((t - (END - 1.4)) / 0.4);
  if (t < 43.5) return null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <StatChip label="Real Madrid" value="12× im Abseits" color={RED} x={110} y={330} w={420} at={Math.round(43.86 * 30)} />
      <StatChip label="Endstand" value="Real – Barça 0:4" color={GOLD} x={550} y={330} w={420} at={Math.round(45.2 * 30)} />
    </AbsoluteFill>
  );
};

const f = (s: number) => Math.round(s * 30);

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const Short13Barca: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#0c1110' }}>
      <ShortsBackdrop base="#0c1110" glow="#173126" />
      <Board />
      <Legend />

      {/* kickers swap with the narration */}
      <Kicker text="Hohe Linie" color={GOLD} y={175} at={f(7.4)} until={f(15.0)} />
      <Kicker text="Deine Frage" color={GOLD} y={175} at={f(15.1)} until={f(20.4)} />
      <Kicker text="Die Abseitsfalle" color={RED} y={175} at={f(20.5)} until={f(27.0)} />
      <Kicker text="Pressing" color={GOLD} y={175} at={f(27.1)} until={f(35.0)} />
      <Kicker text="Das Risiko" color={RED} y={175} at={f(35.1)} until={f(43.1)} />

      {/* Opta context during the setup */}
      <Sequence from={f(9.4)} durationInFrames={f(14.8) - f(9.4)}>
        <FadeOut at={f(14.8) - f(9.4)}>
          <StatChip label="Opta · Okt. 2024" value="77× Gegner im Abseits — Platz 2 + 3 zusammen: 70" color={GOLD} x={130} y={290} w={820} at={0} />
        </FadeOut>
      </Sequence>

      {/* quiz gate */}
      <Sequence from={f(17.95)} durationInFrames={f(20.35) - f(17.95)}>
        <PauseCard durSec={2.4} title="PAUSE" subtitle="Was macht die Abwehr?" y={470} />
      </Sequence>

      {/* stamps (global frames) */}
      <Stamp text="ABSEITS!" color={RED} x={640} y={1255} size={84} at={-20} until={f(6.9)} />
      <Stamp text="ABSEITS!" color={RED} x={640} y={1255} size={84} at={f(26.0)} until={f(27.1)} />
      <Stamp text="BALL ZURÜCK" color={GOLD} x={540} y={420} size={76} rotate={-5} at={f(33.6)} until={f(35.2)} />
      <Stamp text="ALLEIN VOR DEM TOR" color={RED} x={540} y={1180} size={58} rotate={-4} at={f(38.1)} until={f(39.3)} />
      <Stamp text="ABSEITS!" color={RED} x={640} y={1255} size={84} at={f(END - 1.1)} />

      <Quote />
      <LoopStats />
      <HookTitle />

      <Captions lines={VO} y={1530} accent={GOLD} plate />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

const FadeOut: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 1 - clamp01((frame - (at - 10)) / 10) }}>{children}</AbsoluteFill>;
};

export default Short13Barca;
