// "Stranded" — 14 medium-shot scenes in the outlined game-art style. The hero ("you") is
// always full-body with a readable face AND the surroundings in frame. Everything is keyed
// to the VO words via timing.ts (lf = local frame of a word).
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Key } from '../../lib/character';
import {
  BigWave, Campfire, Cloud, Coconut, Debris, Hero, INK, JungleWall, LeanTo, Lightning, PalmTree, Rock, Sailboat, Sand, Sea, Shadow, Shore,
} from '../../lib/gameart';
import { Rain, Sky, Smoke, Stars, Svg } from '../../lib/survival';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { EASE_OUT, prog } from '../../lib/shorts';
import { lf, L } from './timing';

export type SceneP = { dur: number; from: number };
const FIRE = '#ffb347';
const DANGER = '#ff5a4f';
const RIGHT_COL: React.CSSProperties = { position: 'absolute', top: 250, left: 490, width: 430, display: 'flex', flexDirection: 'column', gap: 12 };

// ---------- overlay helpers ----------
const Pop: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until, children }) => {
  const frame = useCurrentFrame();
  const p = EASE_OUT(prog(frame, at, at + 8));
  const out = until === undefined ? 1 : 1 - prog(frame, until - 6, until);
  if (p * out <= 0.01) return null;
  return <div style={{ opacity: p * out, transform: `translateX(${(1 - p) * 30}px)` }}>{children}</div>;
};
const Step: React.FC<{ n: string; text: string; color?: string }> = ({ n, text, color = FIRE }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(12,11,18,0.8)', borderRadius: 14, padding: '10px 18px 10px 10px', border: `2px solid ${color}` }}>
    <div style={{ minWidth: 46, height: 46, borderRadius: 999, background: color, color: '#111', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 32, color: '#fff', lineHeight: 1.1 }}>{text}</div>
  </div>
);
const Question: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, lineHeight: 1.1, color: '#fff', background: 'rgba(12,11,18,0.85)', padding: '16px 22px', borderRadius: 18, border: '3px solid #fff' }}>
    <span style={{ color: FIRE, fontSize: 26, letterSpacing: 4, display: 'block', fontFamily: FONT_BODY }}>THINK</span>
    {text}
  </div>
);
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
const swing = (frame: number, a: number, b: number, period = 14) => a + (b - a) * Math.abs(Math.sin((frame / period) * Math.PI));

// ---------- shared storm backdrop ----------
const StormSky: React.FC<{ flashes: number[] }> = ({ flashes }) => (
  <>
    <Sky id="st" stops={['#1d2030', '#353a52', '#4c536e']} />
    <Cloud x={160} y={260} s={1.6} fill="#4a4f66" shade="#3a3e52" drift={0.5} />
    <Cloud x={760} y={420} s={1.3} fill="#545a72" shade="#40455a" drift={-0.4} />
    <Cloud x={420} y={140} s={1.1} fill="#3e4257" shade="#323547" drift={0.3} />
    <Lightning x={720} at={flashes} />
  </>
);

// 0 STORM — you on the deck of a small sailboat
export const S0Storm: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tStorm = lf(from, L.storm, 'storm');
  const rock = Math.sin(frame / 14) * (frame > tStorm ? 9 : 4);
  const keys: Key[] = [{ at: 0, look: [0.5, -0.4], brow: 0.1, mouth: 'neutral' }, { at: tStorm, look: [0.8, -0.8], brow: 0.8, mouth: 'frown', sweat: 0.4 }];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.06]}>
        <StormSky flashes={[tStorm, tStorm + 34]} />
        <Sea y={1080} colors={['#22405a', '#1b3449']} amp={frame > tStorm ? 24 : 14} speed={1.4} />
        <Sailboat x={540} y={1330} s={0.95} tilt={rock}>
          <Hero x={-40} y={-70} s={0.62} keys={keys} armL={30} armR={70} />
        </Sailboat>
        <Sea y={1380} colors={['#173048']} amp={22} speed={1.8} />
        <Rain n={frame > tStorm ? 160 : 60} speed={1.4} />
      </Svg>
    </Layer>
  );
};

// 1 WAVE — a wall of water rises behind the boat
export const S1Wave: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tWave = lf(from, L.wave, 'wave');
  const p = interpolate(frame, [0, Math.max(1, dur)], [0.15, 1], { extrapolateRight: 'clamp' });
  const keys: Key[] = [
    { at: 0, look: [0.8, -0.6], brow: 0.8, mouth: 'frown', sweat: 0.5 },
    { at: tWave, look: [0.9, -0.9], brow: 1, browY: 24, pupil: 0.5, mouth: 'gasp', sweat: 1, lid: 0 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.12]}>
        <StormSky flashes={[10, tWave - 6]} />
        <Sea y={1080} colors={['#22405a', '#1b3449']} amp={24} speed={1.6} />
        <BigWave p={p} />
        <Sailboat x={480} y={1330} s={0.95} tilt={-6 - p * 14 + Math.sin(frame / 10) * 5}>
          <Hero x={-40} y={-70} s={0.62} keys={keys} armL={120} armR={150} />
        </Sailboat>
        <Sea y={1380} colors={['#173048']} amp={26} speed={2} />
        <Rain n={160} speed={1.5} />
      </Svg>
    </Layer>
  );
};

// 2 BLACKOUT — the wave hits, white water, then black
export const S2Black: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tBlack = lf(from, L.black, 'black');
  const white = interpolate(frame, [0, 6, 22], [0, 1, 0.85], { extrapolateRight: 'clamp' });
  const dark = interpolate(frame, [Math.max(23, tBlack - 20), Math.max(24, tBlack + 4)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Layer>
      <Svg dur={dur} push={[1.15, 1.3]}>
        <Sky id="bk" stops={['#0f2a3c', '#0a1c29']} />
        {Array.from({ length: 40 }).map((_, i) => {
          const t = ((frame * 1.5 + i * 23) % 200) / 200;
          return <circle key={i} cx={(i * 97) % 1080} cy={1900 - t * 1900} r={6 + (i % 5) * 5} fill="none" stroke="#bfe7ff" strokeWidth={4} opacity={0.7} />;
        })}
        <Sailboat x={540} y={900} s={0.8} tilt={110 + frame * 0.8} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, background: '#eef8ff', opacity: white * (1 - dark) * 0.6 }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dark }} />
    </Layer>
  );
};

// 3 WAKE — washed up on an island, alone
export const S3Wake: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tIsland = lf(from, L.wake, 'island');
  const tAlone = lf(from, L.wake, 'alone');
  const fadeIn = interpolate(frame, [0, 24], [1, 0], { extrapolateRight: 'clamp' });
  const sitting = frame >= tIsland - 8;
  const keysLie: Key[] = [{ at: 0, lid: 1, mouth: 'dry' }, { at: lf(from, L.wake, 'eyes'), lid: 0.35, brow: 0.4 }, { at: lf(from, L.wake, 'face'), lid: 0.2, look: [0.6, 0.2] }];
  const keysSit: Key[] = [
    { at: 0, lid: 0.2, brow: 0.5, mouth: 'dry', look: [0, 0] },
    { at: tIsland, look: [-0.9, -0.3], brow: 0.3 },
    { at: lf(from, L.wake, 'tell'), look: [0.9, -0.3] },
    { at: tAlone, look: [0, 0], brow: 0.9, mouth: 'frown', sweat: 0.3 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1.04, 1]}>
        <Sky id="wk" stops={['#7ec8e8', '#bfe6f2', '#fff1cf']} />
        <Cloud x={220} y={300} s={1.2} />
        <Cloud x={820} y={200} s={0.9} drift={-0.2} />
        <Sea y={830} colors={['#3aa7c8', '#2b93b6']} amp={8} />
        <Sand y={1040} />
        <Shore y={1020} />
        <PalmTree x={110} y={1380} s={1.3} seed={1} />
        <PalmTree x={1010} y={1300} s={1.1} flip seed={2} />
        <Debris x={820} y={1160} s={0.8} />
        <Coconut x={940} y={1520} r={34} />
        {sitting ? (
          <Hero x={520} y={1640} s={0.95} pose="sit" keys={keysSit} armL={-10} armR={20} />
        ) : (
          <Hero x={680} y={1560} s={0.95} pose="lie" keys={keysLie} armL={10} armR={40} />
        )}
      </Svg>
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: fadeIn }} />
    </Layer>
  );
};

// 4 PANIC — scream for help … then sit and breathe
export const S4Panic: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tScream = lf(from, L.panic, 'scream');
  const tWait = lf(from, L.panic, 'wait');
  const tSit = lf(from, L.panic, 'sit');
  const keys: Key[] = [
    { at: 0, look: [-0.8, -0.2], brow: 0.8, mouth: 'frown', sweat: 0.6 },
    { at: tScream, look: [0, -0.6], brow: 1, mouth: 'open', sweat: 1, pupil: 0.7 },
    { at: tWait, look: [0, 0], brow: 0.4, mouth: 'neutral', pupil: 1 },
    { at: lf(from, L.panic, 'really'), look: [0.5, -0.6], brow: 0.2, mouth: 'frown' },
    { at: tSit, lid: 0.5, sweat: 0.3 },
    { at: lf(from, L.panic, 'breathe'), lid: 0.95, brow: -0.1, sweat: 0, mouth: 'neutral' },
  ];
  const screaming = frame >= tScream && frame < tWait;
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.04]}>
        <Sky id="pn" stops={['#8fd0e6', '#cdebf2']} />
        <JungleWall y={1040} seed="pn" h={300} />
        <PalmTree x={140} y={1180} s={1.1} seed={3} />
        <PalmTree x={940} y={1160} s={1.0} flip seed={4} />
        <Sand y={1160} />
        {frame < tSit ? (
          <Hero x={540} y={1700} s={0.95} keys={keys} armL={screaming ? swing(frame, 140, 165, 8) : 15} armR={screaming ? swing(frame, 140, 165, 8) : 15} />
        ) : (
          <Hero x={540} y={1650} s={0.95} pose="sit" keys={keys} armL={-5} armR={-5} />
        )}
      </Svg>
      <div style={RIGHT_COL}>
        <Pop at={lf(from, L.panic, 'does')} until={lf(from, L.panic, 'panic')}>
          <Question text="Does that make sense?" />
        </Pop>
      </div>
    </Layer>
  );
};

// 5 RULE OF THREES — aerial view of your island
export const S5Threes: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const rot = interpolate(frame, [0, Math.max(1, dur)], [0, 6]);
  const rows: [string, string, string, string][] = [['3 HOURS', 'without shelter', 'hours', DANGER], ['3 DAYS', 'without water', 'days', '#4fc3f7'], ['3 WEEKS', 'without food', 'weeks', FIRE]];
  return (
    <Layer>
      <Svg dur={dur} push={[1.2, 1.02]}>
        <rect width={1080} height={1920} fill="#1d6f96" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={540} cy={1180} r={250 + i * 80 + ((frame * 1.2) % 80)} fill="none" stroke="#5fb3d6" strokeOpacity={0.3 - i * 0.02} strokeWidth={4} />
        ))}
        <g transform={`rotate(${rot} 540 1180)`}>
          <ellipse cx={540} cy={1180} rx={280} ry={210} fill="#6fd0d2" opacity={0.7} />
          <ellipse cx={540} cy={1180} rx={225} ry={165} fill="#f0d59c" stroke={INK} strokeWidth={6} />
          <path d="M 400 1150 Q 420 1060 540 1060 Q 680 1070 680 1170 Q 660 1260 540 1270 Q 410 1250 400 1150 Z" fill="#3d9a46" stroke={INK} strokeWidth={6} />
          {[[470, 1120], [560, 1100], [620, 1170], [520, 1200], [600, 1230]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} fill={i % 2 ? '#2f7d3a' : '#46a84f'} stroke={INK} strokeWidth={5} />)}
          <circle cx={700} cy={1270} r={10} fill="#ff6b4a" stroke={INK} strokeWidth={4} />
        </g>
      </Svg>
      <div style={RIGHT_COL}>
        {rows.map(([big, small, word, c]) => (
          <Pop key={big} at={lf(from, L.threes, word) - 4}>
            <div style={{ background: 'rgba(12,11,18,0.82)', borderLeft: `8px solid ${c}`, borderRadius: 14, padding: '12px 22px' }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: '#fff', lineHeight: 1 }}>{big}</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, color: '#d8dde6' }}>{small}</div>
            </div>
          </Pop>
        ))}
        <Pop at={lf(from, L.threes, 'not')}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46, color: '#111', background: FIRE, padding: '10px 22px', borderRadius: 14, textAlign: 'center' }}>➜ SHELTER FIRST</div>
        </Pop>
      </div>
    </Layer>
  );
};

// 6 SHELTER — build a lean-to, step by step
export const S6Shelter: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const g = (w: string, len = 16, nth = 0) => EASE_OUT(prog(frame, lf(from, L.shelter, w, nth), lf(from, L.shelter, w, nth) + len));
  const keys: Key[] = [
    { at: 0, look: [0.8, -0.2], brow: -0.4, mouth: 'grit', sweat: 0.6 },
    { at: lf(from, L.shelter, 'ground'), look: [0, 0], mouth: 'smile', brow: 0.1, sweat: 0.2 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1.03, 1]}>
        <Sky id="sh" stops={['#86cde6', '#d6eff4', '#fff0c8']} />
        <Cloud x={300} y={260} s={1} />
        <Sea y={900} colors={['#3aa7c8', '#2b93b6']} amp={7} />
        <Sand y={1080} />
        <PalmTree x={860} y={1560} s={1.35} seed={5} coconuts />
        <LeanTo x={620} y={1580} s={0.95} branch={g('branch', 20)} sticks={g('sticks', 60)} leaves={g('leaves', 70)} bed={g('ground', 16)} />
        <Hero x={210} y={1700} s={0.85} pose="kneel" keys={keys} armL={swing(frame, 40, 90, 12)} armR={swing(frame, 70, 120, 10)} />
      </Svg>
      <div style={RIGHT_COL}>
        <Pop at={lf(from, L.shelter, 'branch')}><Step n="1" text="Long branch against a tree" /></Pop>
        <Pop at={lf(from, L.shelter, 'sticks')}><Step n="2" text="Sticks along one side" /></Pop>
        <Pop at={lf(from, L.shelter, 'leaves')}><Step n="3" text="Palm leaves. Thick!" /></Pop>
        <Pop at={lf(from, L.shelter, 'ground')}><Step n="4" text="Leaf bed: sand steals heat" /></Pop>
      </div>
    </Layer>
  );
};

// 7 SEAWATER — you stand at the shore, dying of thirst
export const S7Sea: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tQ = lf(from, L.sea, 'would');
  const tDont = lf(from, L.sea, "don't");
  const keys: Key[] = [
    { at: 0, lid: 0.45, mouth: 'dry', sweat: 0.8, brow: 0.5, look: [-0.8, 0.2] },
    { at: tQ, look: [0, 0], brow: 0.6, lid: 0.25 },
    { at: tDont, brow: -0.7, mouth: 'grit', lid: 0.1 },
    { at: lf(from, L.sea, 'salt'), brow: -0.2, mouth: 'frown' },
  ];
  const kneel = frame < tDont;
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.05]}>
        <Sky id="se" stops={['#9ad6ec', '#e8f6fa']} />
        <circle cx={880} cy={280} r={90} fill="#fff6d0" stroke={INK} strokeWidth={5} />
        <Sea y={820} colors={['#2fa0c2', '#258bad', '#1d7797']} amp={12} />
        <Sand y={1240} />
        <Shore y={1220} />
        <Hero x={560} y={1700} s={0.95} pose={kneel ? 'kneel' : 'stand'} flip keys={keys} armL={kneel ? 60 : 10} armR={kneel ? 70 : 10} />
      </Svg>
      <div style={RIGHT_COL}>
        <Pop at={tQ} until={tDont}><Question text="Would you drink it?" /></Pop>
        <Pop at={tDont}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 54, color: '#fff', background: DANGER, padding: '12px 24px', borderRadius: 16, transform: 'rotate(-2deg)', border: `4px solid ${INK}` }}>✕ NO SEAWATER</div>
        </Pop>
        <Pop at={lf(from, L.sea, 'salt')}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 32, color: '#fff', background: 'rgba(12,11,18,0.85)', padding: '12px 18px', borderRadius: 14 }}>Salt makes your body lose MORE water</div>
        </Pop>
      </div>
    </Layer>
  );
};

// 8 WATER — leaf funnel in the rain + cracking a coconut on a rock
export const S8Water: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tHit = lf(from, L.water, 'hit');
  const tCrack = lf(from, L.water, 'cracks');
  const hitting = frame >= tHit && frame < tCrack + 6;
  const keys: Key[] = [
    { at: 0, look: [-0.7, -0.5], brow: 0.3, mouth: 'dry' },
    { at: tHit, look: [0.6, 0.6], brow: -0.5, mouth: 'grit' },
    { at: tCrack, look: [0, 0], brow: 0.2, mouth: 'smile' },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.04]}>
        <Sky id="wa" stops={['#5d6f78', '#8ea2a6']} />
        <Cloud x={250} y={220} s={1.4} fill="#8b96a0" shade="#76818b" />
        <Cloud x={820} y={320} s={1.2} fill="#7f8a94" shade="#6a7580" drift={-0.3} />
        <JungleWall y={1000} seed="wa" h={260} />
        <Sand y={1180} color="#d9bf8c" shade="#c4a874" />
        <PalmTree x={180} y={1420} s={1.0} seed={6} />
        <path d="M 150 1010 C 260 960 380 990 430 1080 C 360 1050 260 1050 150 1080 Z" fill="#4fae4a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 5 }).map((_, i) => {
          const t = ((frame + i * 10) % 50) / 50;
          return <ellipse key={i} cx={428} cy={1090 + t * 220} rx={8} ry={13} fill="#bfe7ff" stroke={INK} strokeWidth={2} />;
        })}
        <path d="M 360 1320 Q 430 1400 500 1320 Z" fill="#e8d3b0" stroke={INK} strokeWidth={5} />
        <ellipse cx={430} cy={1320} rx={70} ry={14} fill="#8fd3f0" stroke={INK} strokeWidth={4} />
        <Rock x={700} y={1380} s={0.8} />
        <Coconut x={700} y={1260} r={48} cracked={frame >= tCrack} />
        <Hero x={930} y={1500} s={0.8} pose="kneel" flip keys={keys} armR={hitting ? swing(frame - tHit, 70, 150, 9) : 40} armL={30} />
        <Rain n={130} />
      </Svg>
      <div style={RIGHT_COL}>
        <Pop at={lf(from, L.water, 'fold')}><Step n="1" text="Leaf funnel ➜ shell" color="#4fc3f7" /></Pop>
        <Pop at={tHit}><Step n="2" text="Hit coconut along the seam" color="#4fc3f7" /></Pop>
        <Pop at={lf(from, L.water, 'few')}><Step n="!" text="Only a few a day" color={DANGER} /></Pop>
      </div>
    </Layer>
  );
};

// 9 SIGNAL — three fires in a triangle, green leaves for white smoke
export const S9Signal: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const tGreen = lf(from, L.signal, 'green');
  const keys: Key[] = [{ at: 0, brow: -0.3, mouth: 'grit', look: [-0.5, -0.6] }, { at: lf(from, L.signal, 'white'), mouth: 'smile', brow: 0.2, look: [0, -0.8] }];
  return (
    <Layer>
      <Svg dur={dur} push={[1.05, 1]}>
        <Sky id="sg" stops={['#0a1024', '#1d2a4e', '#3b3f6a']} />
        <Stars n={90} maxY={800} seed="sg" />
        <Sea y={900} colors={['#1b2a4a', '#152240']} amp={6} foam="#7f9ccc" />
        <Sand y={1100} color="#8a7458" shade="#6e5c45" />
        <path d="M 540 1200 L 300 1560 L 780 1560 Z" fill="none" stroke={FIRE} strokeOpacity={0.5} strokeWidth={5} strokeDasharray="16 18" />
        {frame >= tGreen && [[540, 1160], [300, 1520], [780, 1520]].map(([x, y], i) => <Smoke key={i} x={x} y={y} s={0.9} color="#eef1f4" />)}
        <Campfire x={540} y={1200} s={0.6} seed={1} />
        <Campfire x={300} y={1560} s={0.8} seed={2} />
        <Campfire x={780} y={1560} s={0.8} seed={3} />
        <Hero x={930} y={1760} s={0.75} keys={keys} armL={15} armR={frame < tGreen ? swing(frame, 140, 175, 10) : 20} />
      </Svg>
      <div style={RIGHT_COL}>
        <Pop at={lf(from, L.signal, 'triangle')}><Step n="1" text="3 fires in a triangle = HELP" /></Pop>
        <Pop at={tGreen}><Step n="2" text="Green leaves = white smoke" /></Pop>
      </div>
    </Layer>
  );
};

// 10 CALM — by the fire in front of your shelter
export const S10Calm: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [
    { at: 0, lid: 0.35, brow: 0.2, mouth: 'neutral', look: [0.7, 0.3] },
    { at: lf(from, L.calm, 'think'), look: [0, -0.5], lid: 0.25 },
    { at: lf(from, L.calm, 'maybe'), mouth: 'smile', brow: 0.35, look: [0, 0] },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.05]}>
        <Sky id="cl" stops={['#3a2552', '#a8506a', '#f29a5c', '#ffd08a']} />
        <circle cx={250} cy={860} r={80} fill="#ffe3a6" stroke={INK} strokeWidth={5} />
        <Sea y={880} colors={['#6a4466', '#523656']} amp={7} foam="#f0b58a" />
        <Sand y={1080} color="#b07e62" shade="#8e624c" />
        <PalmTree x={980} y={1380} s={1.1} flip seed={7} />
        <LeanTo x={820} y={1360} s={0.62} />
        <Campfire x={700} y={1420} s={0.9} seed={4} />
        <Hero x={330} y={1470} s={0.9} pose="sit" keys={keys} armL={40} armR={50} light="#ffae5e" />
      </Svg>
    </Layer>
  );
};

// 11 TWIST — footprints that aren't yours
export const S11Twist: React.FC<SceneP> = ({ dur, from }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [lf(from, L.twist, 'footprints'), lf(from, L.twist, 'bare') + 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tYours = lf(from, L.twist, 'yours');
  const keys: Key[] = [
    { at: 0, look: [-0.6, 0.7], brow: 0.5 },
    { at: lf(from, L.twist, 'thought'), look: [-0.9, 0.2], brow: 0.8, mouth: 'frown' },
    { at: tYours, look: [0, 0], lid: 0, browY: 28, brow: 1, pupil: 0.5, mouth: 'gasp', sweat: 0.9 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1, 1.08]}>
        <Sky id="tw" stops={['#9fb0bd', '#d5dde2']} />
        <JungleWall y={1000} seed="tw" h={320} />
        <Sand y={1100} color="#e2c895" shade="#cdb17d" />
        {Array.from({ length: 9 }).map((_, i) => {
          const t = i / 8;
          if (t > reveal) return null;
          const x = 300 - 120 * t + (i % 2 ? 30 : -30) * (1 - t * 0.6);
          const y = 1800 - 680 * t;
          const sc = 1.3 - t * 0.85;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${sc}) rotate(${i % 2 ? 10 : -10})`} fill="#8a6d45">
              <ellipse rx={24} ry={42} />
              {[-16, -6, 4, 13].map((dx, k) => <circle key={k} cx={dx} cy={-52 + Math.abs(dx) * 0.3} r={6 - k * 0.6} />)}
            </g>
          );
        })}
        <Hero x={720} y={1720} s={0.95} keys={keys} armL={frame >= tYours ? 40 : 10} armR={frame >= tYours ? 40 : 10} />
      </Svg>
    </Layer>
  );
};

// 12 SMOKE — from deep inside the jungle
export const S12Smoke: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [{ at: 0, look: [-0.9, -0.7], brow: 0.8, mouth: 'frown', pupil: 0.8 }, { at: lf(from, L.smoke, 'never'), look: [0, 0], mouth: 'gasp', brow: 1, pupil: 0.6 }];
  return (
    <Layer>
      <Svg dur={dur} push={[1.02, 1.1]}>
        <Sky id="sm" stops={['#59636f', '#8a939c']} />
        <path d="M -40 1050 Q 260 480 480 500 Q 700 520 1120 1050 Z" fill="#2c4a32" stroke={INK} strokeWidth={6} />
        <Smoke x={360} y={720} s={1.1} color="#d7dbe0" />
        <JungleWall y={1080} seed="sm" h={260} dark />
        <Sand y={1300} color="#bba27a" shade="#a08860" />
        <Hero x={780} y={1760} s={0.95} keys={keys} armL={10} armR={10} />
      </Svg>
    </Layer>
  );
};

// 13 CHOICE — jungle path (A) or your fire (B)
export const S13Choice: React.FC<SceneP> = ({ dur, from }) => {
  const keys: Key[] = [
    { at: 0, look: [0, 0.3], brow: 0.5, lid: 0.2 },
    { at: lf(from, L.choice, 'a'), look: [-0.95, -0.1], brow: 0.7 },
    { at: lf(from, L.choice, 'not'), brow: 1, mouth: 'frown' },
    { at: lf(from, L.choice, 'b'), look: [0.95, 0.1], brow: 0.3, mouth: 'neutral' },
    { at: lf(from, L.choice, 'what'), look: [0, 0], brow: 0.4, lid: 0.05 },
  ];
  return (
    <Layer>
      <Svg dur={dur} push={[1.02, 1.06]}>
        <Sky id="ch" stops={['#1c1f36', '#3c3558', '#7a5a6e']} />
        <Stars n={50} maxY={600} seed="ch" />
        <JungleWall y={1060} seed="chj" h={300} dark />
        <Smoke x={240} y={900} s={0.7} color="#a9b0b8" />
        <rect x={540} y={700} width={560} height={500} fill="#2a2f52" />
        <Sea y={960} colors={['#2a3358']} amp={6} foam="#8a90c0" />
        <path d="M 540 2000 L 540 1100 Q 800 1080 1100 1100 L 1100 2000 Z" fill="#6e5a44" stroke={INK} strokeWidth={6} />
        <path d="M -20 2000 L -20 1080 Q 260 1100 540 1100 L 540 2000 Z" fill="#2a3a24" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={i} transform={`translate(${380 - i * 50} ${1840 - i * 130}) scale(${1 - i * 0.12})`} fill="#5a4a32">
            <ellipse rx={20} ry={36} />
          </g>
        ))}
        <Campfire x={880} y={1720} s={1} seed={9} />
        <Shadow x={540} y={1760} rx={160} />
        <Hero x={540} y={1760} s={0.85} keys={keys} armL={10} armR={10} light="#ffae5e" />
      </Svg>
    </Layer>
  );
};

export const SCENES = [S0Storm, S1Wave, S2Black, S3Wake, S4Panic, S5Threes, S6Shelter, S7Sea, S8Water, S9Signal, S10Calm, S11Twist, S12Smoke, S13Choice];
