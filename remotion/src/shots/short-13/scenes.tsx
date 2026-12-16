// The 11 code-drawn scenes of "72 Hours" (one per VO line), built on lib/survival.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  Beach, Fire, Footprints, Glow, H, Jungle, Ocean, Palm, PersonLying, PersonSitting, PersonStanding,
  Rain, Shelter, Sky, Smoke, Stars, Sun, Svg, W, Wreck,
} from '../../lib/survival';

type P = { dur: number };
const INK = '#0b0f14';

// 1 HOOK — washed up at dawn, wreckage in the surf
export const S1Hook: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1.04, 1.12]}>
    <Sky id="s1" stops={['#1b2236', '#5b3a52', '#e0714a', '#f6b26b']} />
    <Sun x={540} y={980} r={70} color="#ffd59a" glow="#ff9a55" />
    <Ocean y={960} colors={['#2d3f5c', '#22324b', '#18253a']} shine="#ffcf8a" />
    <Wreck x={600} y={1230} color={INK} />
    <Beach y={1560} color="#2a2420" wet="#3b3a42" tilt={30} />
    <PersonLying x={430} y={1560} s={1.5} color={INK} />
    <Palm x={60} y={1640} s={1.6} color={INK} />
  </Svg>
);

// 2 STOP — sitting up, facing the endless ocean
export const S2Stop: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1, 1.06]}>
    <Sky id="s2" stops={['#2a3550', '#6d6680', '#e7a77a']} />
    <Sun x={760} y={1010} r={50} color="#ffe2b0" glow="#ffb37a" />
    <Ocean y={1000} colors={['#3a4d6b', '#2c3d58', '#1f2d44']} shine="#ffe2b0" amp={8} />
    <Beach y={1620} color="#1a1714" tilt={10} />
    <PersonSitting x={540} y={1630} s={2.2} color={INK} />
  </Svg>
);

// 3 RULE OF THREES — aerial: a dot of an island in an endless ocean
export const S3Threes: React.FC<P> = ({ dur }) => {
  const frame = useCurrentFrame();
  const rot = interpolate(frame, [0, Math.max(1, dur)], [0, 8]);
  return (
    <Svg dur={dur} push={[1.15, 1]}>
      <rect width={W} height={H} fill="#0e4a6b" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={540} cy={1000} r={260 + i * 70 + ((frame * 1.2) % 70)} fill="none" stroke="#3d86a8" strokeOpacity={0.25 - i * 0.015} strokeWidth={3} />
      ))}
      <g transform={`rotate(${rot} 540 1000)`}>
        <ellipse cx={540} cy={1000} rx={250} ry={190} fill="#62c3c8" opacity={0.6} />
        <ellipse cx={540} cy={1000} rx={200} ry={150} fill="#e9d6a3" />
        <ellipse cx={530} cy={990} rx={150} ry={108} fill="#2f6b3a" />
        {[[480, 960], [560, 1010], [600, 960], [500, 1030]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={34} fill="#245a2f" />
        ))}
      </g>
      <Glow id="s3sun" x={900} y={300} r={700} color="#ffffff" o={0.25} />
    </Svg>
  );
};

// 4 SHELTER — lean-to under palms, brutal midday sun
export const S4Shelter: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1.08, 1]}>
    <Sky id="s4" stops={['#f7f1d8', '#ffd98a', '#f0a65a']} />
    <Sun x={820} y={330} r={110} color="#fffbe8" glow="#ffd36a" />
    <Ocean y={1080} colors={['#4aa3b8', '#2f8aa3']} amp={6} />
    <Beach y={1300} color="#e3c48c" tilt={20} />
    <Palm x={130} y={1560} s={1.7} color="#25331f" seed={1} />
    <Palm x={980} y={1500} s={1.4} flip color="#25331f" seed={2} />
    <path d="M 0 1920 L 0 1430 Q 540 1380 1080 1430 L 1080 1920 Z" fill="#c9a66d" />
    <PersonSitting x={440} y={1570} s={0.85} color={INK} />
    <Shelter x={600} y={1580} s={1.5} color="#4a3320" leaf="#3d6b2c" />
  </Svg>
);

// 5 SEAWATER — the ocean that wants you to drink it (danger red tint)
export const S5Sea: React.FC<P> = ({ dur }) => {
  const frame = useCurrentFrame();
  const red = interpolate(frame, [0, Math.max(1, dur * 0.4), Math.max(2, dur)], [0, 0.35, 0.45], { extrapolateRight: 'clamp' });
  return (
    <Svg dur={dur} push={[1, 1.1]}>
      <Sky id="s5" stops={['#5b6d7d', '#9db0ba']} />
      <Ocean y={560} colors={['#28566e', '#1e4a60', '#163c50', '#0f2f41']} amp={22} speed={1.6} shine="#cde6f0" />
      {/* cupped hands silhouette scooping water */}
      <g transform="translate(540 1500)" fill={INK}>
        <path d="M -300 -40 Q -260 160 0 190 Q 260 160 300 -40 L 230 -60 Q 180 100 0 110 Q -180 100 -230 -60 Z" />
        <path d="M -230 -60 Q -180 80 0 90 Q 180 80 230 -60 Q 120 -10 0 -12 Q -120 -10 -230 -60 Z" fill="#2c6d86" />
      </g>
      <rect width={W} height={H} fill="#d8262a" opacity={red} style={{ mixBlendMode: 'multiply' }} />
    </Svg>
  );
};

// 6 RAIN — water from the sky, drops into a coconut shell
export const S6Rain: React.FC<P> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <Svg dur={dur} push={[1, 1.06]}>
      <Sky id="s6" stops={['#2c3a3e', '#47605c', '#6f8a78']} />
      <Jungle y={900} color="#1d2e24" seed="r1" h={260} />
      <Jungle y={1150} color="#15241b" seed="r2" h={200} />
      <path d="M 120 760 C 420 700 760 820 940 1040 C 700 930 420 880 120 900 Z" fill="#3f7a3a" />
      <path d="M 120 830 C 420 790 760 860 940 1040" stroke="#2d5b29" strokeWidth={8} fill="none" />
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((frame + i * 9) % 54) / 54;
        return <ellipse key={i} cx={925} cy={1050 + t * 470} rx={10} ry={16} fill="#bfe3ff" opacity={1 - t * 0.3} />;
      })}
      <path d="M 780 1530 Q 925 1700 1070 1530 Z" fill="#5a3a22" />
      <ellipse cx={925} cy={1530} rx={145} ry={30} fill="#9fd3ef" />
      <circle cx={300} cy={1600} r={120} fill="#4c7d33" />
      <ellipse cx={300} cy={1560} rx={60} ry={30} fill="#e9f3d8" />
      <Rain n={140} />
    </Svg>
  );
};

// 7 SIGNAL — night, three fires in a triangle
export const S7Fires: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1.1, 1]}>
    <Sky id="s7" stops={['#03060f', '#0b1630', '#1b2c4d']} />
    <Stars n={120} maxY={950} seed="n7" />
    <Ocean y={880} colors={['#0f1e35', '#0b172a', '#081120']} amp={6} shine="#ffb066" />
    <Beach y={1160} color="#1c1712" tilt={0} />
    <path d="M 540 1200 L 300 1700 L 780 1700 Z" fill="none" stroke="#ffb347" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="14 18" />
    <Fire x={540} y={1200} s={0.7} seed={1} />
    <Fire x={290} y={1720} s={1.05} seed={2} />
    <Fire x={790} y={1720} s={1.05} seed={3} />
  </Svg>
);

// 8 CALM — day three, dusk, sitting by the fire
export const S8Safe: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1, 1.07]}>
    <Sky id="s8" stops={['#2b1d3a', '#8a4a5a', '#f08a50', '#ffc070']} />
    <Sun x={300} y={1080} r={80} color="#ffe0a0" glow="#ff9a50" />
    <Ocean y={1060} colors={['#5a3d55', '#40304a', '#2a2038']} shine="#ffcf8a" />
    <Beach y={1500} color="#1c1418" tilt={-20} />
    <Shelter x={860} y={1530} s={0.9} color="#140e10" leaf="#140e10" />
    <Palm x={1000} y={1560} s={1.5} flip color="#140e10" seed={3} />
    <PersonSitting x={380} y={1640} s={1.7} color="#140e10" />
    <Fire x={640} y={1650} s={0.9} seed={4} />
  </Svg>
);

// 9 TWIST — footprints that are not yours, leading into the jungle
export const S9Prints: React.FC<P> = ({ dur }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [6, Math.max(7, dur * 0.55)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Svg dur={dur} push={[1, 1.12]}>
      <Sky id="s9" stops={['#1a2430', '#3a4a58', '#6a7a86']} />
      <Jungle y={900} color="#0d1610" seed="p1" h={300} />
      <Jungle y={1010} color="#070c08" seed="p2" h={200} />
      <path d="M 0 1920 L 0 1000 Q 540 960 1080 1000 L 1080 1920 Z" fill="#bfae8c" />
      <path d="M 0 1920 L 0 1000 Q 540 960 1080 1000 L 1080 1920 Z" fill="#2a3a4a" opacity={0.45} />
      <Footprints from={[600, 1820]} to={[520, 1040]} n={10} color="#5e5240" reveal={reveal} />
    </Svg>
  );
};

// 10 SMOKE — smoke you never lit, deep in the jungle
export const S10Smoke: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1.05, 1.15]}>
    <Sky id="s10" stops={['#20262e', '#4a525c', '#727a82']} />
    <path d="M -100 1100 Q 300 380 540 420 Q 800 460 1180 1100 Z" fill="#1c2620" />
    <Smoke x={600} y={760} s={1.1} />
    <Jungle y={1050} color="#111a14" seed="m1" h={260} />
    <Jungle y={1250} color="#090f0b" seed="m2" h={200} />
    <path d="M 0 1920 L 0 1400 Q 540 1360 1080 1400 L 1080 1920 Z" fill="#141210" />
    <PersonStanding x={300} y={1760} s={1.4} color="#050505" />
  </Svg>
);

// 11 CHOICE — between the jungle path (A) and the signal fire (B)
export const S11Choice: React.FC<P> = ({ dur }) => (
  <Svg dur={dur} push={[1, 1.05]}>
    <Sky id="s11" stops={['#10141f', '#2a2a40', '#55405a']} />
    <Stars n={60} maxY={700} seed="n11" />
    <Smoke x={260} y={900} s={0.8} />
    <Jungle y={1100} color="#0a120c" seed="c1" h={300} />
    <Ocean y={1120} colors={['#1d2236', '#151a2a']} amp={6} shine="#ffb066" />
    <path d="M 0 1920 L 0 1300 Q 540 1250 1080 1300 L 1080 1920 Z" fill="#1a1612" />
    <path d="M 0 1300 L 540 1300 L 540 1100 L 0 1100 Z" fill="#0a120c" />
    <Footprints from={[420, 1840]} to={[200, 1330]} n={7} color="#3a3328" />
    <Fire x={820} y={1560} s={1} seed={9} />
    <PersonStanding x={540} y={1800} s={1.6} color="#030303" />
  </Svg>
);

export const SCENES = [S1Hook, S2Stop, S3Threes, S4Shelter, S5Sea, S6Rain, S7Fires, S8Safe, S9Prints, S10Smoke, S11Choice];
