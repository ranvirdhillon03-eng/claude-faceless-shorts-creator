import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ProgressBar } from '../../lib/shorts';
import { Track, XY, along, clamp01, win } from '../../lib/pitch';
import {
  Arc3D,
  Ball3D,
  CamKey,
  GlassCard,
  GlassPill,
  Ground,
  GroundSvg,
  Headline,
  Laser,
  Player3D,
  PopCaptions,
  Ripple,
  Stage3D,
  Tag3D,
  Trail,
  Zone3D,
  camAt,
} from '../../lib/tactics3d';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short14BarcaEN',
  durationInSeconds: 52.6,
  fps: 30,
  width: 1080,
  height: 1920,
};
const END = compositionConfig.durationInSeconds;

// =============================================================================
// STYLE
// =============================================================================
const GOLD = '#ffd84d';
const RED = '#ff3b5c';
const GREEN = '#3cf0a0';
const BLUE = '#4da3ff';

// =============================================================================
// FORMATIONS (metres; Barça defends the BOTTOM goal, opponent attacks downwards)
// =============================================================================
type Ids = 'gk' | 'lb' | 'lcb' | 'rcb' | 'rb' | 'dm1' | 'dm2' | 'lw' | 'am' | 'rw' | 'st' | 's9' | 'ow1' | 'ow2' | 'm' | 'm2';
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
  m: [30, L + 19],
  m2: [46, L + 27],
  ...over,
});
const S = (a: Partial<Shape>, b: Partial<Shape>, over: Partial<Shape> = {}) => ({ ...a, ...b, ...over }) as Shape;

// Frozen payoff = hook frame 0 = last frame: line stepped up to 52m at the pass, striker
// ran on from 49m → stranded offside, ball dead in front of him.
const HOOK = S(barca(52), opp(46, { s9: [36, 36] }));
const LOW = S(barca(30), opp(30));
const HIGH = S(barca(46), opp(46));
const STEP = S(barca(46, { lb: [10, 52], lcb: [26, 52], rcb: [42, 52], rb: [58, 52] }), opp(46));
const RUN = S(STEP, {}, { s9: [36, 36] });
const COMPACT = S(barca(46), opp(46, { m: [30, 64] }));
const PRESS = S(COMPACT, {}, { dm1: [27, 61], am: [33, 69], lw: [23, 66], dm2: [38, 62] });
const LATE = S(barca(46, { lb: [10, 52], rcb: [42, 52], rb: [58, 52], lcb: [26, 45] }), opp(46));
const RUN2 = S(LATE, {}, { s9: [34, 13], lcb: [30, 25], rcb: [40, 33], gk: [34, 8] });

const KF: [number, Shape][] = [
  [0, HOOK],
  [6.6, HOOK],
  [7.8, LOW],
  [9.1, LOW],
  [10.4, HIGH],
  [23.3, HIGH],
  [23.9, STEP],
  [25.6, STEP],
  [27.4, RUN],
  [30.0, RUN],
  [30.9, COMPACT],
  [35.5, COMPACT],
  [36.5, PRESS],
  [38.9, PRESS],
  [39.6, HIGH],
  [40.5, HIGH],
  [41.1, LATE],
  [41.8, LATE],
  [43.4, RUN2],
  [48.2, RUN2],
  [49.6, HOOK],
  [END, HOOK],
];
const IDS = Object.keys(HOOK) as Ids[];
const TR = Object.fromEntries(IDS.map((id) => [id, KF.map(([t, s]) => [t, s[id]])])) as Record<Ids, Track>;

const BALL: Track = [
  [0, [36, 33]],
  [6.6, [36, 33]],
  [7.8, [31.5, 47.5]],
  [9.1, [31.5, 47.5]],
  [10.4, [31.5, 63.5]],
  [23.55, [31.5, 63.5]],
  [24.9, [36, 33]],
  [30.0, [36, 33]],
  [30.9, [31.5, 62.5]],
  [36.9, [31.5, 62.5]],
  [37.3, [33, 67]],
  [37.9, [33, 67]],
  [38.8, [34, 84]],
  [39.6, [31.5, 63.5]],
  [41.0, [31.5, 63.5]],
  [42.0, [34, 21]],
  [43.4, [34, 10]],
  [48.2, [34, 10]],
  [49.6, [36, 33]],
  [END, [36, 33]],
];

const CAM: CamKey[] = [
  [0, { tilt: 54, zoom: 1.75, fx: 36, fy: 45 }],
  [5.9, { tilt: 54, zoom: 1.9, fx: 36, fy: 45 }],
  [6.6, { tilt: 54, zoom: 1.9, fx: 36, fy: 45 }],
  [8.0, { tilt: 42, zoom: 0.98, fx: 34, fy: 52 }],
  [10.4, { tilt: 42, zoom: 0.98, fx: 34, fy: 52 }],
  [12.8, { tilt: 47, zoom: 1.3, fx: 34, fy: 50 }],
  [15.8, { tilt: 47, zoom: 1.3, fx: 34, fy: 50 }],
  [16.8, { tilt: 44, zoom: 1.2, fx: 34, fy: 54 }],
  [23.0, { tilt: 44, zoom: 1.2, fx: 34, fy: 54 }],
  [24.2, { tilt: 50, zoom: 1.5, fx: 35, fy: 46 }],
  [25.6, { tilt: 50, zoom: 1.5, fx: 35, fy: 46 }],
  [27.4, { tilt: 53, zoom: 1.7, fx: 36, fy: 42 }],
  [30.0, { tilt: 53, zoom: 1.7, fx: 36, fy: 42 }],
  [31.2, { tilt: 40, zoom: 1.0, fx: 34, fy: 58 }],
  [35.2, { tilt: 42, zoom: 1.08, fx: 34, fy: 60 }],
  [36.3, { tilt: 48, zoom: 1.55, fx: 31, fy: 64 }],
  [38.6, { tilt: 48, zoom: 1.55, fx: 31, fy: 66 }],
  [39.6, { tilt: 43, zoom: 1.15, fx: 34, fy: 50 }],
  [41.6, { tilt: 47, zoom: 1.35, fx: 33, fy: 40 }],
  [43.6, { tilt: 52, zoom: 1.55, fx: 34, fy: 19 }],
  [48.2, { tilt: 52, zoom: 1.55, fx: 34, fy: 19 }],
  [49.4, { tilt: 42, zoom: 1.0, fx: 34, fy: 50 }],
  [51.2, { tilt: 42, zoom: 1.0, fx: 34, fy: 50 }],
  [END, { tilt: 54, zoom: 1.75, fx: 36, fy: 45 }],
];

const LABELS: Record<Ids, string> = {
  gk: '1', rb: '2', lb: '3', rcb: '4', lcb: '5', dm1: '6', dm2: '8', rw: '7', am: '10', lw: '11', st: '9',
  s9: '9', ow1: '11', ow2: '7', m: '8', m2: '10',
};
const HOME: Ids[] = ['gk', 'lb', 'lcb', 'rcb', 'rb', 'dm1', 'dm2', 'lw', 'am', 'rw', 'st'];
const AWAY: Ids[] = ['s9', 'ow1', 'ow2', 'm', 'm2'];

// 1 on frame 0, fades out after the hook, and back to 1 on the last frame (seamless loop)
const hookOn = (t: number) => (t < 6.8 ? 1 - clamp01((t - 6.3) / 0.5) : clamp01((t - (END - 1.0)) / 0.85));
// impact moments: flash + camera shake
const IMPACTS = [5.97, 27.8, 42.75];
const impact = (t: number) => IMPACTS.reduce((m, t0) => Math.max(m, t >= t0 ? Math.max(0, 1 - (t - t0) / 0.35) : 0), 0);

// =============================================================================
// BOARD
// =============================================================================
const Board: React.FC<{ t: number }> = ({ t }) => {
  const p = (id: Ids) => along(t, TR[id]);
  const hook = hookOn(t);
  const backFour: Ids[] = ['lb', 'lcb', 'rcb', 'rb'];
  const cam = camAt(t, CAM);
  const k = impact(t);
  const shake: [number, number] = [Math.sin(t * 90) * 14 * k, Math.cos(t * 77) * 10 * k];

  const ring = (id: Ids) => {
    if (backFour.includes(id) && win(t, 13.0, 16.3) > 0) return { color: GOLD, o: win(t, 13.0, 16.3) };
    if (id === 's9') {
      const o = Math.max(hook, win(t, 27.3, 30.2));
      if (o > 0) return { color: RED, o };
    }
    if (id === 'lcb' && win(t, 40.5, 43.8) > 0) return { color: RED, o: win(t, 40.5, 43.8) };
    if (id === 'm' && win(t, 35.6, 37.3) > 0) return { color: GOLD, o: win(t, 35.6, 37.3) };
    return undefined;
  };
  const lcbY = p('lcb')[1];

  return (
    <Stage3D cam={cam} shake={shake}>
      <Ground halfwayGlow={win(t, 10.9, 12.6)} />
      <GroundSvg>
        <Zone3D y0={46} y1={79} color={GOLD} o={win(t, 31.4, 35.0)} />
        {/* ruler through the back four */}
        <Laser y={lcbY} color={GOLD} o={win(t, 14.4, 23.2)} t={t} />
        {/* the trap: hook/loop + reveal */}
        <Laser y={52} color={RED} o={Math.max(hook, win(t, 23.6, 30.1))} t={t} tint="below" />
        {/* the late defender keeps everyone onside */}
        <Laser y={45} color={GREEN} o={win(t, 41.0, 43.6)} t={t} />

        {/* quiz: the through ball everyone expects */}
        <Arc3D a={[31.5, 63.5]} b={[36, 31]} p={clamp01((t - 17.3) / 0.7)} color={GOLD} o={win(t, 17.3, 23.4)} dashed bend={0.12} />
        {/* the real pass */}
        <Arc3D a={[31.5, 63.5]} b={[36, 33]} p={clamp01((t - 23.55) / 1.3)} color="#ffffff" o={win(t, 23.55, 26.0) * 0.8} bend={0.12} width={5} />
        {/* striker's run from where he stood at the pass */}
        <Arc3D a={[36, 48.5]} b={[36, 38.5]} p={1} color={RED} o={Math.max(hook, win(t, 27.3, 30.1)) * 0.9} bend={0} width={6} dashed />
        {/* press */}
        {(['dm1', 'am', 'lw', 'dm2'] as Ids[]).map((id) => (
          <Arc3D key={id} a={COMPACT[id]} b={PRESS[id]} p={clamp01((t - 35.7) / 0.6)} color={GOLD} o={win(t, 35.7, 37.5)} bend={0.1} width={6} />
        ))}
        <Arc3D a={[33, 69]} b={[34, 86]} p={clamp01((t - 37.9) / 0.5)} color={GOLD} o={win(t, 37.9, 39.3)} bend={-0.1} />
        {/* striker through on goal */}
        <Arc3D a={[36, 49]} b={[34, 15]} p={clamp01((t - 41.9) / 1.2)} color={RED} o={win(t, 41.9, 44.3)} bend={0.05} />

        {/* ghost at the moment of the pass */}
        <circle cx={36 * 10} cy={(105 - 49) * 10} r={26} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={Math.max(hook, win(t, 27.3, 30.1)) * 0.95} />

        {/* trails */}
        <Trail tr={TR.s9} t={t} color={RED} />
        <Trail tr={BALL} t={t} color="#ffffff" span={0.5} width={8} />
        {HOME.map((id) => (
          <Trail key={id} tr={TR[id]} t={t} color="#ff4f8b" span={0.5} width={7} />
        ))}
        <Ripple at={[33, 67]} t={t} t0={37.0} color={GOLD} />
        <Ripple at={[36, 36]} t={t} t0={27.8} color={RED} />
      </GroundSvg>

      {HOME.map((id) => (
        <Player3D key={id} at={p(id)} label={LABELS[id]} team="home" ring={ring(id)} />
      ))}
      {AWAY.map((id) => (
        <Player3D key={id} at={p(id)} label={LABELS[id]} team="away" ring={ring(id)} />
      ))}
      <Ball3D at={along(t, BALL)} glow={win(t, 37.0, 39.4)} lift={t > 23.55 && t < 24.9 ? Math.sin(((t - 23.55) / 1.35) * Math.PI) * 26 : 0} />

      <Tag3D at={[34, 52.5]} text="Halfway line" color="#ffffff" o={win(t, 10.9, 12.7)} />
      <Tag3D at={[49, 52]} text="Offside line" color={RED} o={Math.max(hook, win(t, 23.8, 30.1))} />
      <Tag3D at={[13, 79]} text="No space" color={GOLD} o={win(t, 33.2, 35.0)} />
      <Tag3D at={[26, 46]} text="1 sec late" color={RED} o={win(t, 40.6, 42.0)} />
      <Tag3D at={[58, 45]} text="Onside" color={GREEN} o={win(t, 41.3, 43.6)} />
    </Stage3D>
  );
};

// =============================================================================
// SCREEN OVERLAYS
// =============================================================================
const Backdrop: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 70% at 50% 35%, #12231d 0%, #070b0a 70%)' }} />
  </AbsoluteFill>
);

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,7,8,0.95) 0%, rgba(5,7,8,0.55) 17%, rgba(5,7,8,0) 30%, rgba(5,7,8,0) 66%, rgba(5,7,8,0.85) 82%, #050708 100%)' }} />
  </AbsoluteFill>
);

const HookType: React.FC<{ t: number }> = ({ t }) => {
  const o = hookOn(t);
  // verbal beats inside the hook: "8× OFFSIDE" → "NOT LUCK." → "A TRAP."
  const isLoopEnd = t > 7;
  const phase = isLoopEnd ? 0 : t < 4.75 ? 0 : t < 5.93 ? 1 : 2;
  const big = (
    <>
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: 270,
          lineHeight: 0.9,
          letterSpacing: -8,
          background: `linear-gradient(180deg, #ffffff 10%, ${GOLD} 95%)`,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 10px 40px rgba(0,0,0,0.6))',
        }}
      >
        8×
      </div>
      <Headline t={t} t0={0} words={[{ w: 'Offside' }, { w: 'in' }, { w: 'one' }, { w: 'game', color: GOLD }]} size={78} y={410} warm />
    </>
  );
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {phase === 0 ? big : null}
      {phase === 1 ? <Headline t={t} t0={4.75} words={[{ w: 'Not' }, { w: 'luck.' }]} size={150} y={230} /> : null}
      {phase === 2 ? <Headline t={t} t0={5.93} words={[{ w: 'A' }, { w: 'trap.', color: RED }]} size={170} y={215} stagger={0.05} /> : null}
      <div
        style={{
          position: 'absolute',
          top: 515,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: 3,
          color: 'rgba(255,255,255,0.7)',
          opacity: phase === 0 ? 1 : 0,
        }}
      >
        MBAPPÉ · REAL MADRID 0–4 BARÇA · OCT 2024
      </div>
    </AbsoluteFill>
  );
};

const SceneType: React.FC<{ t: number }> = ({ t }) => (
  <>
    <GlassPill text="The high line" color={GOLD} o={win(t, 7.5, 16.4)} />
    <GlassPill text="Quick question" color={BLUE} o={win(t, 16.5, 22.3)} />
    <GlassPill text="The trap" color={RED} o={win(t, 22.4, 30.4)} />
    <GlassPill text="No space, then press" color={GOLD} o={win(t, 30.5, 39.4)} />
    <GlassPill text="The risk" color={RED} o={win(t, 39.5, 48.1)} />

    {/* setup headline */}
    <Headline t={t} t0={9.5} words={[{ w: 'Absurdly' }, { w: 'high.', color: GOLD }]} size={104} y={265} o={win(t, 9.5, 12.6)} />
    <Headline t={t} t0={14.7} words={[{ w: 'One' }, { w: 'straight' }, { w: 'line.', color: GOLD }]} size={96} y={265} o={win(t, 14.7, 16.4)} />
    {/* quiz */}
    <Headline t={t} t0={18.5} words={[{ w: 'Easy' }, { w: 'goal?', color: BLUE }]} size={120} y={260} o={win(t, 18.5, 22.3)} />
    <QuizTimer t={t} />
    {/* reveal */}
    <Headline t={t} t0={22.45} words={[{ w: 'Wrong.', color: RED }]} size={150} y={250} o={win(t, 22.45, 24.6)} />
    <Headline t={t} t0={24.95} words={[{ w: 'All' }, { w: 'four' }, { w: 'step' }, { w: 'up.', color: GOLD }]} size={96} y={265} o={win(t, 24.95, 27.6)} />
    <Headline t={t} t0={27.78} words={[{ w: 'Offside.', color: RED }]} size={150} y={250} o={win(t, 27.78, 30.3)} stagger={0} />
    <Headline t={t} t0={33.3} words={[{ w: 'No' }, { w: 'space.', color: GOLD }]} size={120} y={260} o={win(t, 33.3, 35.4)} />
    <Headline t={t} t0={36.95} words={[{ w: 'Ball' }, { w: 'won.', color: GOLD }]} size={120} y={260} o={win(t, 36.95, 39.3)} />
    {/* twist */}
    <Headline t={t} t0={40.55} words={[{ w: 'One' }, { w: 'second' }, { w: 'late…', color: RED }]} size={96} y={265} o={win(t, 40.55, 42.5)} />
    <Headline t={t} t0={42.4} words={[{ w: '1' }, { w: 'v' }, { w: '1.', color: RED }]} size={160} y={240} o={win(t, 42.4, 44.4)} />
  </>
);

const QuizTimer: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, 19.6, 22.3, 0.25);
  if (o <= 0.01) return null;
  const u = clamp01((t - 19.6) / 2.6);
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', top: 430, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(10,14,20,0.85)', border: `1.5px solid ${BLUE}66`, borderRadius: 999, padding: '14px 34px 14px 16px' }}>
        <svg width={124} height={124} viewBox="0 0 124 124">
          <circle cx={62} cy={62} r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={10} />
          <circle cx={62} cy={62} r={R} fill="none" stroke={BLUE} strokeWidth={10} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * u} transform="rotate(-90 62 62)" />
          <polygon points="52,44 52,80 82,62" fill={BLUE} />
        </svg>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 44, color: '#fff' }}>Pause & guess</div>
      </div>
    </div>
  );
};

const StatsCards: React.FC<{ t: number }> = ({ t }) => (
  <>
    <GlassCard o={win(t, 9.4, 16.2, 0.35)} x={110} y={410} w={860} accent={GOLD}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: GOLD }}>OPTA · OCTOBER 2024</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 6 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: '#fff' }}>77</span>
        <span style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.85)' }}>
          offsides provoked —<br />
          next two teams combined: <b style={{ color: GOLD }}>70</b>
        </span>
      </div>
    </GlassCard>
    {/* loop */}
    <GlassCard o={win(t, 48.35, END - 1.15, 0.35)} x={90} y={300} w={430} accent={RED}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: RED }}>REAL MADRID</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: '#fff', marginTop: 4 }}>12× offside</div>
    </GlassCard>
    <GlassCard o={win(t, 50.2, END - 1.15, 0.35)} x={560} y={300} w={430} accent={GOLD}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: GOLD }}>FINAL SCORE</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: '#fff', marginTop: 4 }}>0 – 4</div>
    </GlassCard>
  </>
);

const Quote: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, 44.45, 48.15, 0.35);
  if (o <= 0.01) return null;
  const second = clamp01((t - 46.5) / 0.3);
  return (
    <AbsoluteFill style={{ background: `rgba(4,6,8,${0.72 * o})` }}>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 560, opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 200, lineHeight: 0.6, color: GOLD, opacity: 0.9 }}>“</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1.04, color: '#fff', letterSpacing: -1 }}>
          It looks dangerous.
          <br />
          <span style={{ color: GOLD, opacity: 0.2 + 0.8 * second }}>But it isn’t.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 34 }}>
          <div style={{ width: 56, height: 4, background: GOLD, borderRadius: 2 }} />
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, color: 'rgba(255,255,255,0.8)' }}>Hansi Flick, Barça coach</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ t: number }> = ({ t }) => {
  const k = impact(t);
  if (k <= 0.01) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(255,80,110,${0.35 * k}) 0%, rgba(255,255,255,${0.18 * k}) 60%)` }} />;
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const Short14BarcaEN: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{ background: '#070b0a' }}>
      <Backdrop />
      <Board t={t} />
      <Vignette />
      <Flash t={t} />
      <SceneType t={t} />
      <StatsCards t={t} />
      <Quote t={t} />
      <HookType t={t} />
      <PopCaptions lines={VO} t={t} y={1515} accent={GOLD} />
      <ProgressBar color={GOLD} />
    </AbsoluteFill>
  );
};

export default Short14BarcaEN;
