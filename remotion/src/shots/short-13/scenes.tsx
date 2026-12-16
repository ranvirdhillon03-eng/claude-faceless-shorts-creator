// The 11 scenes of "Stranded" — POV story with an expressive survivor face ("you"),
// how-to steps drawn in, everything keyed to the VO words (timing.ts).
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Face, Key, Survivor } from '../../lib/character';
import {
  Beach, Fire, Footprints, Glow, H, Jungle, Ocean, Palm, Rain, Sky, Smoke, Stars, Sun, Svg, W, Wreck,
} from '../../lib/survival';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { EASE_OUT, prog } from '../../lib/shorts';
import { lf } from './timing';

export type SceneP = { dur: number; from: number };
const FIRE = '#ffb347';
const DANGER = '#ff5a4f';

// ---------- overlay helpers (HTML over the SVG) ----------
export const Pop: React.FC<{ at: number; until?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, until, children, style }) => {
  const frame = useCurrentFrame();
  const p = EASE_OUT(prog(frame, at, at + 8));
  const out = until === undefined ? 1 : 1 - prog(frame, until - 6, until);
  if (p * out <= 0.01) return null;
  return <div style={{ position: 'absolute', opacity: p * out, transform: `translateY(${(1 - p) * 26}px) scale(${0.92 + 0.08 * p})`, ...style }}>{children}</div>;
};

const Step: React.FC<{ n: string; text: string; color?: string }> = ({ n, text, color = FIRE }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,10,14,0.78)', borderRadius: 16, padding: '14px 26px 14px 14px', borderLeft: `6px solid ${color}` }}>
    <div style={{ width: 58, height: 58, borderRadius: 999, background: color, color: '#111', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 44, color: '#fff' }}>{text}</div>
  </div>
);

const Question: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: 'flex', justifyContent: 'center' }}>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, lineHeight: 1.05, color: '#fff', textAlign: 'center', background: 'rgba(8,10,14,0.8)', padding: '16px 34px', borderRadius: 20 }}>
      {text}
    </div>
  </div>
);

const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// ---------- 1 HOOK — you wake up on the beach ----------
export const S1Hook: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [
    { at: 0, lid: 0.72, mouth: 'dry', brow: 0.3, look: [0, 0.2] },
    { at: lf(from, 0, 'eyes'), lid: 0.12, pupil: 0.9 },
    { at: lf(from, 0, 'face…'), look: [-0.8, 0.1] },
    { at: lf(from, 0, 'boat'), look: [0.8, 0], brow: 0.7, mouth: 'frown' },
    { at: lf(from, 0, 'nobody'), look: [0, 0], brow: 1, pupil: 0.75, sweat: 0.5, mouth: 'gasp' },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1.12, 1]}>
        <Sky id="h1" stops={['#1b2236', '#5b3a52', '#e0714a', '#f6b26b']} />
        <Sun x={820} y={620} r={60} color="#ffd59a" glow="#ff9a55" />
        <Ocean y={620} colors={['#2d3f5c', '#22324b']} shine="#ffcf8a" />
        <Wreck x={120} y={700} color="#121822" />
        <Beach y={1300} color="#cbb08a" wet="#8b8577" tilt={-60} />
        <Face keys={keys} y={1060} s={1.2} light="#ffb37a" />
      </Svg>
    </Layer>
  );
};

// ---------- 2 PANIC → stop and breathe ----------
export const S2Panic: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [
    { at: 0, look: [-0.5, 0], brow: 0.6, mouth: 'neutral' },
    { at: lf(from, 1, 'jungle'), look: [-0.95, -0.2], brow: 1, pupil: 0.7, sweat: 0.9, mouth: 'open' },
    { at: lf(from, 1, 'scream'), look: [0.9, -0.2], mouth: 'open' },
    { at: lf(from, 1, 'wait'), look: [0, 0], brow: 0.5, pupil: 0.9, mouth: 'neutral' },
    { at: lf(from, 1, 'really'), look: [0.4, -0.6], brow: 0.2, mouth: 'frown' },
    { at: lf(from, 1, 'sit'), lid: 0.5, sweat: 0.3, brow: 0 },
    { at: lf(from, 1, 'breathe'), lid: 0.92, sweat: 0, brow: -0.1, mouth: 'neutral' },
  ];
  const qAt = lf(from, 1, 'does');
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.08]}>
        <Sky id="h2" stops={['#16202a', '#2d3e3a', '#4a5f52']} />
        <Jungle y={700} color="#122018" seed="pj" h={320} />
        <Jungle y={900} color="#0b140e" seed="pj2" h={240} />
        <rect x={0} y={1000} width={W} height={H} fill="#3a3326" />
        <Face keys={keys} y={1000} s={1.25} />
      </Svg>
      <Pop at={qAt} until={lf(from, 1, 'panic')} style={{ top: 210, left: 60, right: 160 }}>
        <Question text="Does that make sense?" />
      </Pop>
    </Layer>
  );
};

// ---------- 3 RULE OF THREES — aerial island ----------
export const S3Threes: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const rot = interpolate(frame, [0, Math.max(1, dur)], [0, 8]);
  const rows: [string, string, string][] = [['3 HOURS', 'without shelter', 'hours'], ['3 DAYS', 'without water', 'days'], ['3 WEEKS', 'without food', 'weeks']];
  return (
    <Layer>
      <Svg dur={dur} push={[1.15, 1]}>
        <rect width={W} height={H} fill="#0e4a6b" />
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={540} cy={1150} r={220 + i * 70 + ((frame * 1.2) % 70)} fill="none" stroke="#3d86a8" strokeOpacity={0.25 - i * 0.015} strokeWidth={3} />
        ))}
        <g transform={`rotate(${rot} 540 1150)`}>
          <ellipse cx={540} cy={1150} rx={230} ry={175} fill="#62c3c8" opacity={0.6} />
          <ellipse cx={540} cy={1150} rx={185} ry={138} fill="#e9d6a3" />
          <ellipse cx={530} cy={1140} rx={135} ry={98} fill="#2f6b3a" />
          {[[480, 1110], [560, 1160], [600, 1110], [500, 1180]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill="#245a2f" />)}
        </g>
        <Glow id="h3sun" x={900} y={300} r={700} color="#ffffff" o={0.2} />
      </Svg>
      <div style={{ position: 'absolute', top: 230, left: 80, right: 200 }}>
        {rows.map(([big, small, word], i) => (
          <Pop key={big} at={lf(from, 2, word) - 4} style={{ position: 'relative', marginBottom: 22 }}>
            <div style={{ background: 'rgba(10,12,16,0.75)', borderLeft: `8px solid ${i === 0 ? DANGER : FIRE}`, borderRadius: 14, padding: '16px 28px' }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 66, color: '#fff', lineHeight: 1 }}>{big}</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 36, color: '#d8dde6' }}>{small}</div>
            </div>
          </Pop>
        ))}
      </div>
      <Pop at={lf(from, 2, 'not')} style={{ top: 1560, left: 0, right: 160, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 56, color: '#111', background: FIRE, padding: '10px 30px', borderRadius: 14 }}>SHELTER FIRST</div>
      </Pop>
    </Layer>
  );
};

// ---------- 4 SHELTER — how to build a lean-to (built step by step) ----------
export const S4Shelter: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tBranch = lf(from, 3, 'branch');
  const tSticks = lf(from, 3, 'sticks');
  const tLeaves = lf(from, 3, 'leaves', 0);
  const tGround = lf(from, 3, 'ground');
  const grow = (t0: number, len = 14) => EASE_OUT(prog(frame, t0, t0 + len));
  const keys: Key[] = [
    { at: 0, look: [0.7, -0.3], brow: -0.4, mouth: 'grit', sweat: 0.6 },
    { at: tLeaves, look: [0.6, 0], mouth: 'neutral', brow: -0.2 },
    { at: tGround, look: [0, 0], mouth: 'smile', brow: 0.1, sweat: 0.2 },
  ];
  const TREE = { x: 820, y: 1200 };
  return (
    <Layer>
      <Svg dur={dur} push={[1.04, 1]}>
        <Sky id="h4" stops={['#f7f1d8', '#ffd98a', '#f0a65a']} />
        <Sun x={200} y={300} r={100} color="#fffbe8" glow="#ffd36a" />
        <Ocean y={820} colors={['#4aa3b8', '#2f8aa3']} amp={6} />
        <Beach y={1000} color="#e3c48c" tilt={10} />
        <Palm x={TREE.x} y={TREE.y + 420} s={1.7} color="#3b4a2a" seed={2} />
        {/* 1 branch: from ground (left) up to the trunk */}
        <g opacity={grow(tBranch)}>
          <line x1={260} y1={1560} x2={260 + (TREE.x + 50 - 260) * grow(tBranch)} y2={1560 + (1140 - 1560) * grow(tBranch)} stroke="#6b4426" strokeWidth={24} strokeLinecap="round" />
        </g>
        {/* 2 sticks leaning on the branch */}
        {Array.from({ length: 8 }).map((_, i) => {
          const t = i / 7;
          const bx = 300 + (TREE.x - 300) * t;
          const by = 1535 + (1170 - 1535) * t;
          const g = grow(tSticks + i * 3, 8);
          return <line key={`s${i}`} x1={bx} y1={by} x2={bx + 150 * g} y2={by + (1600 - by) * g} stroke="#7b5230" strokeWidth={12} strokeLinecap="round" opacity={g > 0 ? 1 : 0} />;
        })}
        {/* 3 palm leaves covering */}
        {Array.from({ length: 9 }).map((_, i) => {
          const t = i / 8;
          const bx = 300 + (TREE.x - 300) * t;
          const by = 1535 + (1170 - 1535) * t;
          const g = grow(tLeaves + i * 2, 8);
          return <path key={`l${i}`} transform={`translate(${bx} ${by}) rotate(52) scale(${g})`} d="M 0 0 C 60 -40 180 -30 300 0 C 180 30 60 40 0 0 Z" fill={i % 2 ? '#4f8a3a' : '#3f7a2e'} />;
        })}
        {/* 4 leaf bed */}
        <ellipse cx={560} cy={1640} rx={300 * grow(tGround)} ry={36 * grow(tGround)} fill="#5c9442" />
        <Survivor x={260} y={1760} s={1.05} pose="kneel" keys={keys} armUp={Math.abs(Math.sin(frame / 7)) * 0.4} />
      </Svg>
      <div style={{ position: 'absolute', top: 200, left: 60, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Pop at={tBranch} style={{ position: 'relative' }}><Step n="1" text="Long branch on a tree" /></Pop>
        <Pop at={tSticks} style={{ position: 'relative' }}><Step n="2" text="Sticks along one side" /></Pop>
        <Pop at={tLeaves} style={{ position: 'relative' }}><Step n="3" text="Palm leaves. Thick." /></Pop>
        <Pop at={tGround} style={{ position: 'relative' }}><Step n="4" text="Leaf bed. No sand." /></Pop>
      </div>
    </Layer>
  );
};

// ---------- 5 SEAWATER — would you drink it? ----------
export const S5Sea: React.FC<SceneP> = ({ dur, from }) => {
  const tQ = lf(from, 4, 'would');
  const tDont = lf(from, 4, "don't");
  const keys: Key[] = [
    { at: 0, lid: 0.45, mouth: 'dry', sweat: 0.7, brow: 0.4, look: [0.7, 0.4] },
    { at: lf(from, 4, 'ocean'), look: [0.9, 0.5], lid: 0.3 },
    { at: tQ, look: [0, 0], brow: 0.6, lid: 0.2 },
    { at: tDont, brow: -0.7, mouth: 'grit', lid: 0.1, look: [0, 0] },
    { at: lf(from, 4, 'salt'), brow: -0.3, mouth: 'frown' },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.06]}>
        <Sky id="h5" stops={['#d9eef2', '#9fd1dc']} />
        <Sun x={160} y={260} r={90} color="#ffffff" glow="#fff3b0" />
        <Ocean y={600} colors={['#2a9bb5', '#1e86a0', '#167089']} amp={14} shine="#e9fbff" />
        <Beach y={1350} color="#e9d2a0" tilt={-40} />
        <Face keys={keys} x={480} y={1130} s={1.05} />
      </Svg>
      <Pop at={tQ} until={tDont} style={{ top: 210, left: 60, right: 160 }}>
        <Question text="Would you drink it?" />
      </Pop>
      <Pop at={tDont} style={{ top: 220, left: 0, right: 160, display: 'flex', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: '#fff', background: DANGER, padding: '12px 40px', borderRadius: 16, transform: 'rotate(-3deg)' }}>✕ NO SEAWATER</div>
        </div>
      </Pop>
      <Pop at={lf(from, 4, 'salt')} style={{ top: 400, left: 0, right: 160, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 40, color: '#fff', background: 'rgba(8,10,14,0.78)', padding: '12px 26px', borderRadius: 14 }}>
          salt ➜ your body loses water
        </div>
      </Pop>
    </Layer>
  );
};

// ---------- 6 WATER — leaf funnel + opening a coconut ----------
export const S6Water: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tHit = lf(from, 5, 'hit');
  const tCrack = lf(from, 5, 'cracks…');
  const hitting = frame >= tHit && frame < tCrack;
  const strike = hitting ? Math.abs(Math.sin(((frame - tHit) / 9) * Math.PI)) : 0;
  const cracked = frame >= tCrack;
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.05]}>
        <Sky id="h6" stops={['#2c3a3e', '#47605c', '#6f8a78']} />
        <Jungle y={700} color="#1d2e24" seed="w1" h={260} />
        <Jungle y={900} color="#15241b" seed="w2" h={200} />
        {/* leaf folded into a funnel */}
        <path d="M 180 560 C 420 520 640 620 760 820 C 600 720 400 680 180 700 Z" fill="#4f8a3a" />
        <path d="M 760 820 L 700 760 L 780 760 Z" fill="#3f7a2e" />
        {Array.from({ length: 6 }).map((_, i) => {
          const t = ((frame + i * 9) % 54) / 54;
          return <ellipse key={i} cx={772} cy={830 + t * 240} rx={9} ry={14} fill="#bfe3ff" />;
        })}
        <path d="M 640 1080 Q 772 1220 904 1080 Z" fill="#c9b18a" />
        <ellipse cx={772} cy={1080} rx={132} ry={26} fill="#9fd3ef" />
        <Rain n={110} />
        {/* coconut on a rock */}
        <ellipse cx={330} cy={1300} rx={250} ry={80} fill="#59606a" />
        <g transform={`translate(330 1170) rotate(${cracked ? -6 : 0})`}>
          <circle r={110} fill="#4c8a33" />
          <path d="M -100 -10 Q 0 -40 100 -10" stroke="#e4d070" strokeWidth={5} fill="none" strokeDasharray="10 8" />
          {cracked && <path d="M -80 -20 l 30 18 l 24 -22 l 30 20 l 28 -18" stroke="#f5f0dd" strokeWidth={8} fill="none" />}
        </g>
        {/* the stone in your hand */}
        <g transform={`translate(${560 - strike * 90} ${900 + strike * 160}) rotate(${-20 + strike * 20})`}>
          <rect x={-40} y={0} width={80} height={180} rx={36} fill="#c98d64" />
          <ellipse cx={0} cy={-10} rx={70} ry={50} fill="#7b828c" />
        </g>
      </Svg>
      <div style={{ position: 'absolute', top: 200, left: 60, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Pop at={lf(from, 5, 'fold')} style={{ position: 'relative' }}><Step n="1" text="Leaf funnel ➜ shell" color="#7fd1ff" /></Pop>
      </div>
      <div style={{ position: 'absolute', top: 1330, left: 120 }}>
        <Pop at={tHit} style={{ position: 'relative' }}><Step n="2" text="Hit the seam" color="#7fd1ff" /></Pop>
      </div>
    </Layer>
  );
};

// ---------- 7 SIGNAL — three fires, green leaves = white smoke ----------
export const S7Signal: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tLeaves = lf(from, 6, 'green');
  const smoke = frame >= tLeaves;
  const keys: Key[] = [{ at: 0, brow: -0.3, mouth: 'grit', look: [-0.6, -0.4] }, { at: lf(from, 6, 'white'), mouth: 'smile', brow: 0.2 }];
  return (
    <Layer>
      <Svg dur={dur} push={[1.08, 1]}>
        <Sky id="h7" stops={['#03060f', '#0b1630', '#1b2c4d']} />
        <Stars n={110} maxY={850} seed="n7" />
        <Ocean y={860} colors={['#0f1e35', '#0b172a', '#081120']} amp={6} shine="#ffb066" />
        <Beach y={1120} color="#1c1712" tilt={0} />
        <path d="M 540 1160 L 300 1600 L 780 1600 Z" fill="none" stroke="#ffb347" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="14 18" />
        {smoke && [540, 300, 780].map((x, i) => <Smoke key={i} x={x} y={i === 0 ? 1120 : 1520} s={0.9} color="#e8ecef" />)}
        <Fire x={540} y={1160} s={0.7} seed={1} />
        <Fire x={300} y={1610} s={1} seed={2} />
        <Fire x={780} y={1610} s={1} seed={3} />
        <Survivor x={960} y={1790} s={0.9} pose="stand" keys={keys} armUp={smoke ? 0 : 0.9 + Math.sin(frame / 5) * 0.15} />
      </Svg>
      <div style={{ position: 'absolute', top: 200, left: 60, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Pop at={lf(from, 6, 'triangle')} style={{ position: 'relative' }}><Step n="1" text="3 fires = help" /></Pop>
        <Pop at={tLeaves} style={{ position: 'relative' }}><Step n="2" text="Green leaves = white smoke" /></Pop>
      </div>
    </Layer>
  );
};

// ---------- 8 CALM — firelight on your face ----------
export const S8Calm: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [
    { at: 0, lid: 0.35, brow: 0.2, mouth: 'neutral', look: [0.5, 0.3] },
    { at: lf(from, 7, 'think…'), look: [0, -0.4], lid: 0.25 },
    { at: lf(from, 7, 'maybe'), mouth: 'smile', brow: 0.35, look: [0, 0] },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.07]}>
        <Sky id="h8" stops={['#2b1d3a', '#8a4a5a', '#f08a50', '#ffc070']} />
        <Sun x={180} y={760} r={70} color="#ffe0a0" glow="#ff9a50" />
        <Ocean y={760} colors={['#5a3d55', '#40304a']} shine="#ffcf8a" />
        <Beach y={1200} color="#2a1c1c" tilt={-20} />
        <Fire x={900} y={1760} s={1.3} seed={4} />
        <Face keys={keys} x={480} y={1050} s={1.15} light="#ffae5e" />
        <Glow id="h8f" x={900} y={1500} r={700} color="#ff8a2a" o={0.25} />
      </Svg>
    </Layer>
  );
};

// ---------- 9 TWIST — footprints … then your face ----------
export const S9Twist: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tCut = lf(from, 8, 'and', 0) - 4;
  const reveal = interpolate(frame, [lf(from, 8, 'footprints'), lf(from, 8, 'bare') + 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame < tCut) {
    return (
      <Layer>
        <Svg dur={tCut} push={[1, 1.12]}>
          <Sky id="h9" stops={['#1a2430', '#3a4a58', '#6a7a86']} />
          <Jungle y={900} color="#0d1610" seed="p1" h={300} />
          <Jungle y={1010} color="#070c08" seed="p2" h={200} />
          <path d="M 0 1920 L 0 1000 Q 540 960 1080 1000 L 1080 1920 Z" fill="#9c917a" />
          <Footprints from={[600, 1820]} to={[520, 1040]} n={10} color="#5e5240" reveal={reveal} />
        </Svg>
      </Layer>
    );
  }
  const keys: Key[] = [
    { at: 0, lid: 0.1, brow: 0.6, pupil: 0.85, mouth: 'neutral', look: [0, 0.6] },
    { at: lf(from, 8, 'yours') - tCut, lid: 0, browY: 30, brow: 1, pupil: 0.5, mouth: 'gasp', sweat: 0.8, look: [0, 0] },
  ];
  return (
    <Layer>
      <Svg dur={dur - tCut} push={[1.0, 1.15]}>
        <Sky id="h9b" stops={['#141c24', '#2a3640']} />
        <Jungle y={900} color="#0a120c" seed="p3" h={300} />
        <rect x={0} y={1000} width={W} height={H} fill="#1a1814" />
        <Face keys={keys} y={1000} s={1.3} seed={3} />
      </Svg>
    </Layer>
  );
};

// ---------- 10 SMOKE — you look toward the jungle ----------
export const S10Smoke: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [{ at: 0, look: [-0.9, -0.6], brow: 0.8, mouth: 'frown', pupil: 0.8 }, { at: lf(from, 9, 'never'), look: [0, 0], mouth: 'gasp', brow: 1 }];
  return (
    <Layer>
      <Svg dur={dur} push={[1.04, 1.12]}>
        <Sky id="h10" stops={['#20262e', '#4a525c', '#727a82']} />
        <path d="M -100 1100 Q 300 380 540 420 Q 800 460 1180 1100 Z" fill="#1c2620" />
        <Smoke x={420} y={760} s={1.1} />
        <Jungle y={1050} color="#111a14" seed="m1" h={260} />
        <Jungle y={1250} color="#090f0b" seed="m2" h={200} />
        <path d="M 0 1920 L 0 1400 Q 540 1360 1080 1400 L 1080 1920 Z" fill="#2a2620" />
        <Survivor x={800} y={1900} s={1.5} pose="stand" keys={keys} />
      </Svg>
    </Layer>
  );
};

// ---------- 11 CHOICE — your eyes go A … B … then to the viewer ----------
export const S11Choice: React.FC<SceneP> = ({ dur, from }) => {
  const tA = lf(from, 10, 'a');
  const tB = lf(from, 10, 'b');
  const tQ = lf(from, 10, 'what');
  const keys: Key[] = [
    { at: 0, look: [0, 0.3], brow: 0.5, lid: 0.2, mouth: 'neutral' },
    { at: tA, look: [-0.95, -0.1], brow: 0.7 },
    { at: lf(from, 10, 'not…'), brow: 1, mouth: 'frown' },
    { at: tB, look: [0.95, 0.1], brow: 0.3, mouth: 'neutral' },
    { at: tQ, look: [0, 0], brow: 0.4, lid: 0.05, pupil: 0.9 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1.02, 1.08]}>
        <Sky id="h11" stops={['#10141f', '#2a2a40', '#55405a']} />
        <Stars n={60} maxY={600} seed="n11" />
        <rect x={0} y={700} width={540} height={H} fill="#0a120c" />
        <Jungle y={800} color="#0f1a12" seed="c1" h={200} />
        <Smoke x={200} y={760} s={0.6} />
        <rect x={540} y={980} width={540} height={H} fill="#1a1612" />
        <Ocean y={820} colors={['#1d2236']} amp={5} />
        <rect x={540} y={1000} width={540} height={H} fill="#1a1612" />
        <rect x={0} y={1000} width={540} height={H} fill="#121a12" />
        <Footprints from={[300, 1880]} to={[160, 1100]} n={7} color="#3a3328" />
        <Fire x={900} y={1820} s={1.2} seed={9} />
        <Face keys={keys} x={540} y={1120} s={0.95} light="#ffae5e" seed={5} />
      </Svg>
      <Pop at={tA} style={{ top: 200, left: 50 }}>
        <div style={{ width: 420, background: 'rgba(8,10,14,0.85)', border: '3px solid #7fd1ff', borderRadius: 22, padding: '18px 22px', boxShadow: '0 0 40px #7fd1ff55' }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, color: '#7fd1ff', lineHeight: 1 }}>A</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 42, color: '#fff' }}>Follow the footprints</div>
        </div>
      </Pop>
      <Pop at={tB} style={{ top: 200, right: 170 }}>
        <div style={{ width: 400, background: 'rgba(8,10,14,0.85)', border: `3px solid ${FIRE}`, borderRadius: 22, padding: '18px 22px', boxShadow: `0 0 40px ${FIRE}55` }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, color: FIRE, lineHeight: 1 }}>B</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 42, color: '#fff' }}>Stay by your fire</div>
        </div>
      </Pop>
      <Pop at={tQ} style={{ top: 1440, left: 0, right: 160, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'rgba(8,10,14,0.88)', padding: '18px 36px', borderRadius: 22, border: `3px solid ${FIRE}` }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 66, color: '#fff' }}>WHAT WOULD YOU DO?</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 48, color: FIRE, marginTop: 4 }}>A or B 👇</div>
        </div>
      </Pop>
    </Layer>
  );
};

export const SCENES = [S1Hook, S2Panic, S3Threes, S4Shelter, S5Sea, S6Water, S7Signal, S8Calm, S9Twist, S10Smoke, S11Choice];
