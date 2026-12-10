// Shared scene graph for the PSG tactics short — used by Short15PSG (graphics only) and
// Short16PSGHost (same video, explained by a 3D presenter). All timing is anchored to the
// real voice word times (VO), so re-voicing never breaks sync.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  Arrow,
  BallM,
  Bg,
  BigNum,
  Board,
  C,
  Cam,
  CamKey,
  Captions,
  Card,
  CoverShadow,
  F_BODY,
  F_TITLE,
  Flash,
  Kicker,
  Lane,
  Line,
  Man,
  Measure,
  Progress,
  Ring,
  ShapeLine,
  Stamp,
  Tag,
  Title,
  Track,
  XY,
  Zone,
  along,
  camAt,
  clamp01,
  lerpXY,
  prog,
  useT,
  win,
} from '../../lib/analyst';

const IMG = (n: string) => `projects/short-15-psg-en/img/${n}`;

export type Layout = {
  board: { x: number; y: number; w: number; h: number };
  kickerTop: number;
  titleTop: number;
  titleSize: number;
  capTop: number;
  capSize: number;
  host: boolean;
};

export const LAYOUT_FULL: Layout = {
  board: { x: 40, y: 490, w: 1000, h: 1030 },
  kickerTop: 165,
  titleTop: 240,
  titleSize: 104,
  capTop: 1585,
  capSize: 66,
  host: false,
};

// with a presenter: board on top, host in the lower third
export const LAYOUT_HOST: Layout = {
  board: { x: 60, y: 375, w: 960, h: 790 },
  kickerTop: 90,
  titleTop: 160,
  titleSize: 84,
  capTop: 1235,
  capSize: 58,
  host: true,
};

export const makeTimes = (VO: Line[]) => {
  const S = (i: number) => VO[i].start;
  const E = (i: number) => VO[i].end ?? VO[i].start + 2;
  /** start time of the first word in line i that contains `frag` (case-insensitive) */
  const W = (i: number, frag: string, nth = 0) => {
    const ws = VO[i].words ?? [];
    const hits = ws.filter((w) => w.w.toLowerCase().includes(frag.toLowerCase()));
    return (hits[nth] ?? ws[0])?.start ?? VO[i].start;
  };
  return { S, E, W };
};

// -----------------------------------------------------------------------------
// HOOK (lines 0-3)
// -----------------------------------------------------------------------------
const Trophy: React.FC<{ x: number; y: number; s: number; o: number; year: string; p: number }> = ({ x, y, s, o, year, p }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 300 * s, opacity: o, transform: `translateY(${(1 - p) * 80}px) scale(${0.7 + 0.3 * p})`, textAlign: 'center' }}>
    <svg viewBox="0 0 100 120" width={300 * s} height={360 * s}>
      <defs>
        <linearGradient id={`tg${year}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff6dc" />
          <stop offset="45%" stopColor="#e9e2cf" />
          <stop offset="100%" stopColor="#9aa3b5" />
        </linearGradient>
      </defs>
      {/* big-ears silhouette (generic cup) */}
      <path d="M30 18 Q50 10 70 18 L66 62 Q50 74 34 62 Z" fill={`url(#tg${year})`} />
      <path d="M30 22 Q8 22 12 44 Q16 60 34 58" fill="none" stroke={`url(#tg${year})`} strokeWidth={6} />
      <path d="M70 22 Q92 22 88 44 Q84 60 66 58" fill="none" stroke={`url(#tg${year})`} strokeWidth={6} />
      <rect x={44} y={68} width={12} height={20} fill={`url(#tg${year})`} />
      <path d="M32 88 L68 88 L72 104 L28 104 Z" fill={`url(#tg${year})`} />
    </svg>
    <div style={{ fontFamily: F_TITLE, fontSize: 92 * s, color: '#fff', marginTop: -10 }}>{year}</div>
  </div>
);

export const Hook: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, E, W } = makeTimes(VO);
  const end = S(4) - 0.05;
  if (t > end + 0.4) return null;
  const tLost = W(0, 'lost');
  const lostP = prog(t, tLost, tLost + 0.6);
  const tFin = S(1);
  const tWon = S(2);
  const tTwice = W(2, 'twice');
  const tHow = S(3);
  const yBase = L.host ? -120 : 0;
  return (
    <AbsoluteFill style={{ opacity: clamp01((end + 0.35 - t) / 0.35) }}>
      {/* line 0 — Mbappé leaves */}
      <div style={{ position: 'absolute', top: 330 + yBase, left: 0, right: 0, textAlign: 'center', opacity: win(t, 0, tFin + 0.2), fontFamily: F_TITLE, fontSize: 430, color: 'transparent', WebkitTextStroke: '4px rgba(255,255,255,0.22)', letterSpacing: 6 }}>
        2024
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: win(t, 0, tFin + 0.3), transform: `translateX(${lostP * 520}px)` }}>
        <Img
          src={staticFile(IMG('mbappe-cut.png'))}
          style={{
            position: 'absolute',
            left: 215,
            top: (L.host ? 330 : 520) + (1 - prog(t, 0, 0.5)) * 60,
            height: L.host ? 900 : 1150,
            filter: `grayscale(${lostP}) brightness(${1 - lostP * 0.35}) drop-shadow(0 30px 60px rgba(0,0,0,.6))`,
          }}
        />
      </div>
      <Stamp text="GONE" t0={tLost + 0.15} t1={tFin + 0.1} x={360} y={L.host ? 720 : 960} rot={-10} size={140} />
      <Kicker text="Summer 2024 · Mbappé → Real Madrid" t0={0.2} t1={tFin} top={L.kickerTop} />

      {/* line 1 — everyone said finished */}
      {[0, 1, 2].map((k) => {
        const a = tFin + 0.1 + k * 0.32;
        const p = prog(t, a, a + 0.4);
        const txt = ['“Project over.”', '“Back to square one.”', '“They’re finished.”'][k];
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 90 + k * 40,
              top: (L.host ? 330 : 520) + k * 190,
              whiteSpace: 'nowrap',
              opacity: p * win(t, tFin, tWon + 0.05, 0.25),
              transform: `rotate(${[-4, 3, -2][k]}deg) translateX(${(1 - p) * (k % 2 ? 200 : -200)}px)`,
              background: k === 2 ? C.red : C.cream,
              color: k === 2 ? '#fff' : C.bg0,
              borderRadius: 20,
              padding: '30px 40px',
              fontFamily: F_TITLE,
              fontSize: 76,
              textTransform: 'uppercase',
              boxShadow: '0 30px 60px rgba(0,0,0,.5)',
            }}
          >
            {txt}
          </div>
        );
      })}

      {/* line 2 — two Champions Leagues */}
      {(() => {
        const o = win(t, tWon, tHow + 0.1, 0.3);
        const p1 = prog(t, W(2, 'champions'), W(2, 'champions') + 0.5);
        const p2 = prog(t, tTwice, tTwice + 0.45);
        const top = L.host ? 330 : 560;
        return (
          <>
            <Trophy x={150} y={top} s={1.15} o={o * p1} year="2025" p={p1} />
            <Trophy x={585} y={top} s={1.15} o={o * p2} year="2026" p={p2} />
            <div style={{ position: 'absolute', top: top + 560, left: 0, right: 0, textAlign: 'center', opacity: o * p2, fontFamily: F_TITLE, fontSize: 150, color: C.gold, transform: `scale(${1.3 - 0.3 * p2})`, textShadow: '0 20px 60px rgba(242,193,78,.45)' }}>
              BACK TO BACK
            </div>
            <Kicker text="Champions League winners" t0={tWon} t1={tHow} top={L.kickerTop} color={C.gold} />
          </>
        );
      })()}

      {/* line 3 — Luis Enrique */}
      {(() => {
        const o = win(t, tHow, end + 0.3, 0.3);
        return (
          <>
            <Img
              src={staticFile(IMG('enrique-duo.png'))}
              style={{
                position: 'absolute',
                left: 470 - prog(t, tHow, tHow + 0.7) * 40,
                top: L.host ? 420 : 700,
                height: L.host ? 760 : 980,
                opacity: o,
                filter: 'drop-shadow(0 30px 60px rgba(0,0,0,.6))',
              }}
            />
            <div style={{ opacity: o }}>
              <Title lines={['How Luis', 'Enrique', 'did it']} t0={tHow + 0.05} t1={end + 0.3} top={L.host ? 400 : 600} size={L.host ? 140 : 170} align="left" accentWord="Enrique" />
            </div>
            <Kicker text="Without a superstar" t0={tHow} t1={end + 0.3} top={L.kickerTop} />
          </>
        );
      })()}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// CHAPTER CARD
// -----------------------------------------------------------------------------
export const Chapter: React.FC<{ n: string; title: string; t0: number; t1: number; L: Layout }> = ({ n, title, t0, t1, L }) => {
  const t = useT();
  if (t < t0 - 0.1 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.3);
  const p = prog(t, t0, t0 + 0.6);
  const top = L.host ? 420 : 640;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', top: top - 120, left: 0, right: 0, textAlign: 'center', fontFamily: F_TITLE, fontSize: 520, lineHeight: 1, color: 'transparent', WebkitTextStroke: `5px ${C.red}`, opacity: 0.9, transform: `translateY(${(1 - p) * 80}px)` }}>
        {n}
      </div>
      <div style={{ position: 'absolute', top: top + 120, left: 0, right: 0, height: 10, display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: 600 * p, height: 10, background: C.red, borderRadius: 5 }} />
      </div>
      <Title lines={[title]} t0={t0 + 0.15} t1={t1 + 0.3} top={top + 170} size={L.host ? 110 : 130} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// KICK-OFF ROUTINE (lines 5-8)
// -----------------------------------------------------------------------------
type P = { id: string; num: number; a: XY };
const KO_PSG: P[] = [
  { id: 'gk', num: 1, a: [34, 6] },
  { id: 'rb', num: 2, a: [60, 36] },
  { id: 'rcb', num: 5, a: [44, 28] },
  { id: 'lcb', num: 51, a: [24, 28] },
  { id: 'lb', num: 25, a: [8, 36] },
  { id: 'vit', num: 17, a: [34, 43] },
  { id: 'nev', num: 87, a: [48, 46] },
  { id: 'ruiz', num: 8, a: [20, 46] },
  { id: 'lw', num: 7, a: [6, 51] },
  { id: 'dem', num: 10, a: [34, 51.5] },
  { id: 'rw', num: 14, a: [62, 51] },
];
const KO_RUSH: Record<string, XY> = {
  lw: [6, 83],
  dem: [13, 88],
  ruiz: [16, 76],
  lb: [6, 70],
  nev: [27, 75],
  rw: [33, 84],
  vit: [30, 62],
  lcb: [22, 50],
  rcb: [42, 50],
  rb: [52, 62],
};
const KO_OPP: XY[] = [
  [34, 100],
  [8, 80],
  [26, 84],
  [42, 84],
  [60, 80],
  [20, 66],
  [34, 64],
  [48, 66],
  [10, 57],
  [34, 58],
  [58, 57],
];

export const KickOff: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, E, W } = makeTimes(VO);
  const t0 = S(5) - 0.2;
  const t1 = S(9) - 0.05;
  if (t < t0 - 0.4 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.35);
  const tPass = S(5) + 0.4; // little tap back to Vitinha
  const tKick = W(6, 'smash');
  const tOut = W(6, 'out');
  const tThrow = W(7, 'throw');
  const tRush = S(8) - 0.3;
  const cam: Cam = camAt(t, [
    [t0, { cx: 34, cy: 52, zoom: 0.68 }],
    [tKick, { cx: 34, cy: 58, zoom: 0.72 }],
    [tOut + 0.4, { cx: 30, cy: 70, zoom: 0.95 }],
    [tThrow + 0.4, { cx: 22, cy: 78, zoom: 1.35 }],
    [E(8), { cx: 22, cy: 78, zoom: 1.45 }],
  ]);
  // ball: centre → Vitinha → arcs to touchline at (0, 88)
  let ball: XY = [34, 52.5];
  let h = 0;
  if (t > tPass) ball = lerpXY([34, 52.5], [34, 44.2], prog(t, tPass, tPass + 0.5));
  if (t > tKick) {
    const p = clamp01((t - tKick) / Math.max(0.6, tOut - tKick + 0.3));
    ball = lerpXY([34, 44.2], [-1.5, 89], p);
    h = Math.sin(p * Math.PI) * 9;
  }
  const rushP = prog(t, tRush, tRush + 1.6);
  const oppRecv = along(t, [
    [tThrow, [8, 80]],
    [tThrow + 0.8, [1.5, 87]],
  ]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Board cam={cam} box={L.board}>
        {/* throw-in marker */}
        <Ring at={[0, 88.5]} o={prog(t, tOut, tOut + 0.3)} color={C.gold} r={3.2} />
        {/* rush arrows */}
        {KO_PSG.filter((p) => KO_RUSH[p.id]).map((p) => (
          <Arrow key={p.id} a={p.a} b={KO_RUSH[p.id]} p={prog(t, tRush - 0.4, tRush + 0.6)} bend={p.id === 'dem' ? -6 : 2} color={C.cream} dashed o={0.75 * (1 - rushP * 0.7)} w={0.38} />
        ))}
        {KO_OPP.map((a, i) => (
          <Man key={'o' + i} at={i === 1 ? oppRecv : a} team="opp" />
        ))}
        {KO_PSG.map((p) => {
          const at = KO_RUSH[p.id] ? lerpXY(p.a, KO_RUSH[p.id], rushP) : p.a;
          return (
            <Man
              key={p.id}
              at={at}
              num={p.num}
              photo={p.id === 'vit' ? IMG('vitinha-cut.png') : undefined}
              photoO={p.id === 'vit' ? win(t, S(6) - 0.1, tOut + 0.6, 0.3) : 0}
              hi={p.id === 'vit' ? win(t, S(6), tOut + 0.5) : 0}
            />
          );
        })}
        <BallM at={ball} h={h} />
        {t > tKick && t < tOut + 0.8 && <Arrow a={[34, 44.2]} b={[-1, 89]} p={prog(t, tKick, tOut)} bend={6} color={C.gold} dashed w={0.35} head={false} o={0.8} />}
        <Tag at={[12, 93.5]} text="Their throw-in" o={prog(t, tThrow, tThrow + 0.3) * (1 - prog(t, tRush + 1.2, tRush + 1.5))} color={C.navy} />
        <Zone pts={[[0, 70], [30, 70], [30, 96], [0, 96]]} o={prog(t, tRush + 0.9, tRush + 1.4)} label="Trapped" labelAt={[16, 66.5]} />
      </Board>
      <Kicker text="Part 1 · Without the ball" t0={t0} t1={t1 + 0.3} top={L.kickerTop} />
      <Title lines={['The kick-off', 'trick']} t0={t0 + 0.1} t1={tOut} top={L.titleTop} size={L.titleSize} accentWord="trick" />
      <Title lines={['Kick it', 'out. On purpose.']} t0={tOut} t1={tRush} top={L.titleTop} size={L.titleSize} accentWord="purpose" />
      <Title lines={['Now they’re', 'already there']} t0={tRush} t1={t1 + 0.3} top={L.titleTop} size={L.titleSize} accentWord="there" />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// THE PRESS (lines 9-15)
// -----------------------------------------------------------------------------
export const Press: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, E, W } = makeTimes(VO);
  const t0 = S(9) - 0.1;
  const t1 = S(16) - 0.05;
  if (t < t0 - 0.4 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.35);
  const tCurve = W(10, 'curve');
  const tBlock = W(11, 'block');
  const tWide = W(12, 'wide');
  const tTrap = W(13, 'trap');
  const tJump = W(13, 'jump');
  const tFB = W(13, 'full');
  const tLock = W(13, 'locked');
  const tLine = S(14);
  const tWon = S(15);

  const CB_A: XY = [22, 94];
  const CB_B: XY = [46, 94];
  const FB: XY = [4, 86];
  const SIX: XY = [34, 83];
  const EIGHT: XY = [20, 76];
  const dem = along(t, [
    [S(10), [34, 78]],
    [tCurve, [36, 84]],
    [tBlock + 0.3, [27, 91]],
    [tWide + 0.6, [17, 92]],
  ]);
  const kvara = along(t, [
    [tJump, [12, 80]],
    [tJump + 0.7, [7.5, 85]],
  ]);
  const mendes = along(t, [
    [tFB, [9, 62]],
    [tFB + 0.8, [7, 77]],
  ]);
  const ruiz = along(t, [
    [tLock - 0.3, [20, 68]],
    [tLock + 0.4, [16, 79]],
    [tWon, [16, 79]],
    [tWon + 0.4, [14.5, 81.5]],
  ]);
  const neves = along(t, [
    [tLock - 0.3, [34, 70]],
    [tLock + 0.4, [31, 80]],
  ]);
  // ball: CB_A, then wide to FB, then attempted pass to EIGHT intercepted at (14.5, 81.5)
  let ball: XY = [CB_A[0] + 1, CB_A[1] - 1];
  if (t > tWide) ball = lerpXY(ball, [FB[0] + 1, FB[1] - 0.6], prog(t, tWide, tWide + 0.7));
  if (t > tWon - 0.3) ball = lerpXY([FB[0] + 1, FB[1] - 0.6], [15.2, 81], prog(t, tWon - 0.3, tWon + 0.2));
  const cam = camAt(t, [
    [t0, { cx: 34, cy: 80, zoom: 1.05 }],
    [tCurve, { cx: 30, cy: 85, zoom: 1.3 }],
    [tWide, { cx: 24, cy: 85, zoom: 1.35 }],
    [tTrap, { cx: 16, cy: 84, zoom: 1.65 }],
    [tLine, { cx: 16, cy: 86, zoom: 1.5 }],
    [tWon + 0.3, { cx: 22, cy: 90, zoom: 1.25 }],
  ]);
  const won = prog(t, tWon, tWon + 0.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Board cam={cam} box={L.board}>
        {/* touchline = extra defender */}
        <line x1={0} y1={105 - 66} x2={0} y2={105 - 104} stroke={C.red} strokeWidth={0.9} opacity={prog(t, tLine, tLine + 0.4) * (0.75 + Math.sin(t * 8) * 0.25)} filter="url(#glow)" />
        <CoverShadow from={CB_A} p={dem} o={prog(t, tCurve, tCurve + 0.5) * (1 - prog(t, tWon, tWon + 0.4))} len={18} />
        <Arrow a={[34, 78]} b={[27, 91]} p={prog(t, tCurve - 0.2, tCurve + 0.7)} bend={-5} color={C.gold} o={1 - prog(t, tWide, tWide + 0.4)} />
        <Lane a={CB_A} b={CB_B} o={win(t, tBlock - 0.4, tWide + 0.4)} blocked={prog(t, tBlock, tBlock + 0.3)} />
        <Arrow a={CB_A} b={FB} p={prog(t, tWide - 0.2, tWide + 0.4)} bend={2} color={C.cream} dashed o={1 - prog(t, tTrap, tTrap + 0.3)} />
        {/* the trap: locked lanes */}
        <Lane a={FB} b={SIX} blocked={prog(t, tLock, tLock + 0.3)} o={win(t, tLock - 0.2, tWon)} />
        <Lane a={FB} b={EIGHT} blocked={prog(t, tLock + 0.15, tLock + 0.45)} o={win(t, tLock - 0.2, tWon - 0.3)} />
        <Lane a={FB} b={CB_A} blocked={prog(t, tLock + 0.3, tLock + 0.6)} o={win(t, tLock - 0.2, tWon)} />
        <Arrow a={[12, 80]} b={[7.5, 85]} p={prog(t, tJump - 0.2, tJump + 0.4)} bend={1.5} color={C.gold} o={1 - prog(t, tLine, tLine + 0.3)} />
        <Arrow a={[9, 62]} b={[7, 77]} p={prog(t, tFB - 0.2, tFB + 0.5)} bend={1} color={C.gold} o={1 - prog(t, tLine, tLine + 0.3)} />
        <Zone pts={[[0, 74], [24, 74], [24, 98], [0, 98]]} o={win(t, tTrap, tWon + 0.2)} label="The trap" labelAt={[12, 70.5]} />
        <Man at={[34, 101]} team="opp" />
        <Man at={CB_A} team="opp" />
        <Man at={CB_B} team="opp" />
        <Man at={FB} team="opp" hi={win(t, tWide, tTrap)} />
        <Man at={[64, 86]} team="opp" />
        <Man at={SIX} team="opp" />
        <Man at={EIGHT} team="opp" />
        <Man at={[46, 74]} team="opp" />
        <Man at={kvara} num={7} />
        <Man at={mendes} num={25} />
        <Man at={ruiz} num={8} hi={win(t, tWon, t1 + 0.3)} />
        <Man at={neves} num={87} />
        <Man at={[54, 80]} num={14} />
        <Man at={dem} num={10} photo={IMG('dembele-cut.png')} photoO={win(t, S(9), tTrap, 0.3)} name="Dembélé" nameO={win(t, S(9) + 0.3, tCurve + 1.5)} hi={win(t, S(9), tWide)} />
        <BallM at={ball} />
        <Measure a={[15, 81]} b={[34, 104]} p={prog(t, tWon + 0.4, tWon + 1.1)} text="30 m" />
      </Board>
      <Flash at={tWon} color={C.red} />
      <Kicker text="Part 1 · Without the ball" t0={t0} t1={t1 + 0.3} top={L.kickerTop} />
      <Title lines={['The striker', 'presses first']} t0={t0} t1={tCurve} top={L.titleTop} size={L.titleSize} accentWord="first" />
      <Title lines={['The curved', 'run']} t0={tCurve} t1={tWide} top={L.titleTop} size={L.titleSize} accentWord="curved" />
      <Title lines={['Only one', 'way out']} t0={tWide} t1={tTrap} top={L.titleTop} size={L.titleSize} accentWord="one" />
      <Title lines={['Spring', 'the trap']} t0={tTrap} t1={tLine} top={L.titleTop} size={L.titleSize} accentWord="trap" />
      <Title lines={['The touchline', 'defends too']} t0={tLine} t1={tWon} top={L.titleTop} size={L.titleSize} accentWord="touchline" />
      <Title lines={['Ball won.', 'High.']} t0={tWon} t1={t1 + 0.3} top={L.titleTop} size={L.titleSize} accentWord="High" />
      <Stamp text="WON" t0={tWon + 0.1} t1={t1} x={L.host ? 760 : 800} y={L.board.y + L.board.h * 0.72} rot={-8} size={110} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// DEMBÉLÉ CARD (line 16)
// -----------------------------------------------------------------------------
export const DembeleCard: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, W } = makeTimes(VO);
  const t0 = S(16) - 0.05;
  const t1 = S(17) - 0.05;
  if (t < t0 - 0.3 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.3);
  const tGoals = W(16, '35');
  const tBall = W(16, 'ballon');
  const top = L.host ? 250 : 420;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', top: top + 60, left: 0, right: 0, textAlign: 'center', fontFamily: F_TITLE, fontSize: 380, color: 'transparent', WebkitTextStroke: '4px rgba(255,255,255,0.15)' }}>
        DEMBÉLÉ
      </div>
      <Img
        src={staticFile(IMG('dembele-duo.png'))}
        style={{ position: 'absolute', left: 440, top: top + (1 - prog(t, t0, t0 + 0.7)) * 80, height: L.host ? 800 : 1060, filter: 'drop-shadow(0 30px 60px rgba(0,0,0,.6))' }}
      />
      <Card t0={t0 + 0.2} t1={tGoals} x={70} y={top + 140} w={460} accent={C.cream}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, opacity: 0.7 }}>BEFORE</div>
        <div style={{ fontFamily: F_TITLE, fontSize: 70, lineHeight: 1.05 }}>INCONSISTENT WINGER</div>
      </Card>
      <BigNum to={35} t0={tGoals} t1={t1 + 0.3} top={top + 120} label="goals · 2024-25" size={L.host ? 220 : 280} left={40} width={480} />
      <Card t0={tBall} t1={t1 + 0.3} x={70} y={top + (L.host ? 470 : 560)} w={460} accent={C.gold}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: C.gold }}>2025</div>
        <div style={{ fontFamily: F_TITLE, fontSize: 84, lineHeight: 1.05 }}>BALLON D’OR</div>
      </Card>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// IN POSSESSION (lines 18-26)
// -----------------------------------------------------------------------------
const B433: Record<string, XY> = {
  gk: [34, 5],
  rb: [60, 26],
  rcb: [44, 17],
  lcb: [24, 17],
  lb: [8, 26],
  vit: [34, 31],
  nev: [47, 40],
  ruiz: [21, 40],
  rw: [60, 52],
  lw: [8, 52],
  dem: [34, 56],
};
const B325: Record<string, XY> = {
  gk: [34, 6],
  rb: [64, 70],
  rcb: [52, 24],
  lcb: [16, 24],
  lb: [4, 70],
  vit: [34, 21],
  nev: [42, 40],
  ruiz: [26, 40],
  rw: [48, 69],
  lw: [20, 69],
  dem: [34, 72],
};
const NUM: Record<string, number> = { gk: 1, rb: 2, rcb: 5, lcb: 51, lb: 25, vit: 17, nev: 87, ruiz: 8, rw: 14, lw: 7, dem: 10 };
const OPP_BLOCK: XY[] = [
  [34, 101],
  [14, 76],
  [28, 78],
  [40, 78],
  [54, 76],
  [12, 60],
  [27, 62],
  [41, 62],
  [56, 60],
  [28, 47],
  [40, 47],
];

export const Possession: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, E, W } = makeTimes(VO);
  const t0 = S(18) - 0.15;
  const t1 = S(27) - 0.05;
  if (t < t0 - 0.4 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.35);
  const tVit = W(19, 'drops');
  const tThree = W(19, 'three');
  const tFB = W(20, 'hakimi');
  const tWing = S(21);
  const t325 = S(22);
  const tFree = S(23);
  const tF9 = W(24, 'drops');
  const tProblem = W(24, 'problem');
  const tFollow = S(25);
  const tStay = W(25, 'stay');
  const tWin = S(26);

  const pVit = prog(t, tVit, tVit + 0.9);
  const pFB = prog(t, tFB, tFB + 1.2);
  const pWing = prog(t, tWing, tWing + 1.0);
  const pCB = prog(t, tThree - 0.3, tThree + 0.6);
  const pos = (id: string): XY => {
    const a = B433[id];
    const b = B325[id];
    if (id === 'vit') return lerpXY(a, b, pVit);
    if (id === 'lcb' || id === 'rcb') return lerpXY(a, b, pCB);
    if (id === 'lb' || id === 'rb') return lerpXY(a, b, pFB);
    if (id === 'lw' || id === 'rw') return lerpXY(a, b, pWing);
    if (id === 'nev' || id === 'ruiz') return lerpXY(a, b, pVit);
    if (id === 'dem') {
      const base = lerpXY(a, b, pWing);
      return lerpXY(base, [34, 59], prog(t, tF9, tF9 + 0.8));
    }
    return lerpXY(a, b, pVit);
  };
  // opponent CB reacts in the "follow" branch, then resets for "stay"
  const followP = prog(t, tFollow, tFollow + 0.7) * (1 - prog(t, tStay - 0.2, tStay + 0.3));
  const cbR: XY = lerpXY([40, 78], [36, 64], followP);
  const rwRun: XY = lerpXY(B325.rw, [41, 84], prog(t, tFollow + 0.5, tFollow + 1.2) * (1 - prog(t, tStay - 0.2, tStay + 0.3)));
  const stayP = prog(t, tStay, tStay + 0.4);

  // ball path: vit → (after 3-2-5) vit → dem on "stay"
  let ball: XY = lerpXY([24, 18.5], [34, 22.5], pVit);
  if (t > tStay + 0.2) ball = lerpXY([34, 22.5], [34.8, 58], prog(t, tStay + 0.2, tStay + 0.8));

  const cam = camAt(t, [
    [t0, { cx: 34, cy: 42, zoom: 0.78 }],
    [tVit, { cx: 34, cy: 30, zoom: 0.95 }],
    [tFB, { cx: 34, cy: 46, zoom: 0.8 }],
    [t325 + 0.5, { cx: 34, cy: 48, zoom: 0.74 }],
    [tF9 - 0.2, { cx: 34, cy: 48, zoom: 0.74 }],
    [tF9 + 0.5, { cx: 36, cy: 66, zoom: 1.15 }],
    [tWin, { cx: 36, cy: 66, zoom: 1.2 }],
  ]);
  const shapes = win(t, S(18) + 0.3, tVit, 0.3);
  const shapes325 = win(t, t325, tF9 + 0.2, 0.3);
  const ids = Object.keys(B433);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Board cam={cam} box={L.board}>
        {/* 4-3-3 lines */}
        <ShapeLine pts={[B433.lb, B433.lcb, B433.rcb, B433.rb]} p={prog(t, S(18) + 0.3, S(18) + 0.9)} o={shapes} />
        <ShapeLine pts={[B433.ruiz, B433.vit, B433.nev]} p={prog(t, S(18) + 0.5, S(18) + 1.1)} o={shapes} />
        <ShapeLine pts={[B433.lw, B433.dem, B433.rw]} p={prog(t, S(18) + 0.7, S(18) + 1.3)} o={shapes} />
        {/* half spaces */}
        <Zone pts={[[13.8, 55], [24.8, 55], [24.8, 88.5], [13.8, 88.5]]} o={win(t, tWing, t325 + 0.3)} color={C.gold} label="Half-space" labelAt={[19.3, 51.5]} />
        <Zone pts={[[43.2, 55], [54.2, 55], [54.2, 88.5], [43.2, 88.5]]} o={win(t, tWing, t325 + 0.3)} color={C.gold} label="Half-space" labelAt={[48.7, 51.5]} />
        {/* 3-2-5 lines */}
        <ShapeLine pts={[B325.lcb, B325.vit, B325.rcb]} p={prog(t, t325, t325 + 0.5)} o={shapes325} color={C.gold} w={0.36} />
        <ShapeLine pts={[B325.ruiz, B325.nev]} p={prog(t, t325 + 0.2, t325 + 0.7)} o={shapes325} color={C.gold} w={0.36} />
        <ShapeLine pts={[B325.lb, B325.lw, B325.dem, B325.rw, B325.rb]} p={prog(t, t325 + 0.4, t325 + 1.0)} o={shapes325} color={C.gold} w={0.36} />
        <ShapeLine pts={OPP_BLOCK.slice(1, 5)} p={prog(t, W(22, 'back'), W(22, 'back') + 0.5)} o={shapes325} color="#ffffff" w={0.3} />
        <Tag at={[34, 15.5]} text="3" color={C.gold} o={shapes325} size={2.4} />
        <Tag at={[34, 44.5]} text="2" color={C.gold} o={shapes325} size={2.4} />
        <Tag at={[34, 64.5]} text="5 v 4" color={C.red} o={shapes325} size={2.4} />
        {/* movement arrows */}
        <Arrow a={B433.vit} b={B325.vit} p={prog(t, tVit - 0.2, tVit + 0.5)} bend={3} color={C.gold} o={1 - prog(t, tFB, tFB + 0.4)} />
        <Arrow a={B433.lb} b={B325.lb} p={prog(t, tFB - 0.2, tFB + 0.6)} bend={-3} color={C.gold} o={1 - prog(t, t325, t325 + 0.4)} />
        <Arrow a={B433.rb} b={B325.rb} p={prog(t, tFB - 0.1, tFB + 0.7)} bend={3} color={C.gold} o={1 - prog(t, t325, t325 + 0.4)} />
        <Arrow a={B433.lw} b={B325.lw} p={prog(t, tWing - 0.2, tWing + 0.5)} bend={-3} color={C.cream} o={1 - prog(t, t325, t325 + 0.4)} />
        <Arrow a={B433.rw} b={B325.rw} p={prog(t, tWing - 0.1, tWing + 0.6)} bend={3} color={C.cream} o={1 - prog(t, t325, t325 + 0.4)} />
        {/* false nine */}
        <Arrow a={B325.dem} b={[34, 59.5]} p={prog(t, tF9 - 0.2, tF9 + 0.5)} bend={0} color={C.gold} o={1 - prog(t, tFollow, tFollow + 0.3)} />
        <Zone pts={[[33, 70], [46, 70], [46, 90], [33, 90]]} o={win(t, tFollow + 0.4, tStay - 0.1)} label="Hole" labelAt={[39.5, 92.5]} />
        <Arrow a={B325.rw} b={[41, 84]} p={prog(t, tFollow + 0.4, tFollow + 1.0)} bend={2} color={C.gold} o={win(t, tFollow + 0.4, tStay - 0.1, 0.2)} />
        <Arrow a={[34, 22.5]} b={[34.5, 57.5]} p={prog(t, tStay + 0.1, tStay + 0.7)} color={C.cream} dashed o={win(t, tStay, t1, 0.2)} />
        <Ring at={[34, 59]} o={win(t, tStay + 0.5, t1 + 0.3)} color={C.gold} r={3.4} />
        <Tag at={[34, 54]} text="Unmarked" color={C.gold} o={win(t, tStay + 0.6, t1 + 0.3)} />
        <Tag at={[46, 82]} text="?" color={C.navy} o={win(t, tProblem, tFollow + 0.2)} size={2.6} />

        {OPP_BLOCK.map((a, i) => (
          <Man key={'o' + i} at={i === 3 ? cbR : a} team="opp" hi={i === 3 ? win(t, tProblem - 0.2, tWin) : 0} />
        ))}
        {ids.map((id) => (
          <Man
            key={id}
            at={id === 'rw' && t > tFollow ? rwRun : pos(id)}
            num={NUM[id]}
            photo={id === 'vit' ? IMG('vitinha-cut.png') : id === 'rb' ? IMG('hakimi-cut.png') : id === 'dem' ? IMG('dembele-cut.png') : undefined}
            photoO={id === 'vit' ? win(t, S(19), tFB, 0.3) : id === 'rb' ? win(t, tFB, tWing + 0.5, 0.3) : id === 'dem' ? win(t, S(24), tFollow, 0.3) : 0}
            name={id === 'vit' ? 'Vitinha' : id === 'rb' ? 'Hakimi' : id === 'lb' ? 'Nuno Mendes' : undefined}
            nameO={id === 'vit' ? win(t, S(19), tFB, 0.3) : id === 'rb' || id === 'lb' ? win(t, tFB, tWing + 0.5, 0.3) : 0}
            hi={id === 'dem' ? win(t, tF9, t1) * (id === 'dem' ? 1 : 0) : id === 'vit' ? win(t, tVit, tFB) : 0}
          />
        ))}
        <Ring at={B325.lb} o={win(t, tFree, tF9 - 0.1)} r={3.4} />
        <BallM at={ball} />
      </Board>
      <Kicker text="Part 2 · With the ball" t0={t0} t1={t1 + 0.3} top={L.kickerTop} />
      <Title lines={['On paper:', '4-3-3']} t0={t0} t1={tVit} top={L.titleTop} size={L.titleSize} accentWord="4-3-3" />
      <Title lines={['Vitinha', 'drops in']} t0={tVit} t1={tFB} top={L.titleTop} size={L.titleSize} accentWord="Vitinha" />
      <Title lines={['Full-backs', 'become wingers']} t0={tFB} t1={tWing} top={L.titleTop} size={L.titleSize} accentWord="wingers" />
      <Title lines={['Wingers', 'tuck inside']} t0={tWing} t1={t325} top={L.titleTop} size={L.titleSize} accentWord="inside" />
      <Title lines={['3-2-5']} t0={t325} t1={tFree} top={L.titleTop} size={L.titleSize * 1.5} color={C.gold} />
      <Title lines={['Someone is', 'always free']} t0={tFree} t1={tF9} top={L.titleTop} size={L.titleSize} accentWord="free" />
      <Title lines={['The false', 'nine']} t0={tF9} t1={tFollow} top={L.titleTop} size={L.titleSize} accentWord="nine" />
      <Title lines={['Follow him?', 'Hole.']} t0={tFollow} t1={tStay} top={L.titleTop} size={L.titleSize} accentWord="Hole" />
      <Title lines={['Stay?', 'He turns.']} t0={tStay} t1={tWin} top={L.titleTop} size={L.titleSize} accentWord="turns" />
      <Title lines={['PSG win.', 'Either way.']} t0={tWin} t1={t1 + 0.3} top={L.titleTop} size={L.titleSize} accentWord="win" />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// PROOF (lines 27-28)
// -----------------------------------------------------------------------------
export const Proof: React.FC<{ VO: Line[]; L: Layout }> = ({ VO, L }) => {
  const t = useT();
  const { S, W } = makeTimes(VO);
  const t0 = S(27) - 0.05;
  const t1 = S(29) - 0.05;
  if (t < t0 - 0.3 || t > t1 + 0.4) return null;
  const o = win(t, t0, t1 + 0.3, 0.3);
  const tScore = W(28, '5-0');
  const tRec = W(28, 'biggest');
  const top = L.host ? 300 : 560;
  const goals = Math.round(5 * prog(t, tScore, tScore + 0.8));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Kicker text="UCL final · Munich · 31 May 2025" t0={t0} t1={t1 + 0.3} top={L.kickerTop} color={C.gold} />
      <div style={{ position: 'absolute', top, left: 70, right: 70, transform: `translateY(${(1 - prog(t, t0, t0 + 0.5)) * 60}px)` }}>
        <div style={{ display: 'flex', borderRadius: 34, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.55)' }}>
          <div style={{ flex: 1, background: C.navy, padding: '40px 0', textAlign: 'center', borderBottom: `12px solid ${C.red}` }}>
            <div style={{ fontFamily: F_TITLE, fontSize: 90, color: '#fff' }}>PSG</div>
          </div>
          <div style={{ width: 360, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F_TITLE, fontSize: 170, color: C.bg0 }}>
            {goals}–0
          </div>
          <div style={{ flex: 1, background: '#1b2b4f', padding: '40px 0', textAlign: 'center', borderBottom: '12px solid #2f6fd6' }}>
            <div style={{ fontFamily: F_TITLE, fontSize: 90, color: '#fff' }}>INTER</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 40 }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <div key={k} style={{ width: 70, height: 70, borderRadius: 35, background: k < goals ? C.red : 'rgba(255,255,255,0.12)', boxShadow: k < goals ? `0 0 30px ${C.red}` : 'none', transform: `scale(${k < goals ? 1 : 0.8})` }} />
          ))}
        </div>
      </div>
      <Stamp text="RECORD WIN IN A FINAL" t0={tRec + 0.1} t1={t1 + 0.2} x={540} y={top + (L.host ? 470 : 560)} rot={-5} size={L.host ? 70 : 84} color={C.gold} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// PAYOFF (lines 29-30)
// -----------------------------------------------------------------------------
export const Payoff: React.FC<{ VO: Line[]; L: Layout; end: number }> = ({ VO, L, end }) => {
  const t = useT();
  const { S, W } = makeTimes(VO);
  const t0 = S(29) - 0.05;
  if (t < t0 - 0.3) return null;
  const o = clamp01((t - t0) / 0.3);
  const tEleven = W(29, 'eleven');
  const tLast = S(30);
  const ids = Object.keys(B325);
  const cam: Cam = { cx: 34, cy: 46, zoom: 0.74 };
  const pts = ids.map((id) => B325[id]);
  const net = prog(t, tEleven, tEleven + 1.2);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Board cam={cam} box={L.board} o={1 - prog(t, tLast + 0.2, tLast + 0.7) * 0.75}>
        {pts.map((a, i) =>
          pts.slice(i + 1).map((b, j) => {
            const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (d > 26) return null;
            return <ShapeLine key={`${i}-${j}`} pts={[a, b]} p={net} color={C.gold} o={0.55} w={0.22} />;
          })
        )}
        {ids.map((id, i) => (
          <Man key={id} at={B325[id]} num={NUM[id]} hi={prog(t, tEleven + i * 0.06, tEleven + 0.3 + i * 0.06)} />
        ))}
      </Board>
      <Img
        src={staticFile(IMG('mbappe-duo.png'))}
        style={{
          position: 'absolute',
          left: 560,
          top: L.host ? 420 : 640,
          height: L.host ? 700 : 860,
          opacity: win(t, tLast, end + 1, 0.5) * 0.9,
          filter: 'grayscale(1) brightness(0.8) drop-shadow(0 30px 60px rgba(0,0,0,.6))',
          transform: `translateX(${(1 - prog(t, tLast, tLast + 0.8)) * 120}px)`,
        }}
      />
      <Kicker text="No superstar" t0={t0} t1={end + 1} top={L.kickerTop} />
      <Title lines={['Eleven', 'beat one']} t0={t0 + 0.1} t1={tLast} top={L.titleTop} size={L.titleSize} accentWord="Eleven" />
      <Title lines={['Better', 'without him']} t0={tLast} t1={end + 1} top={L.titleTop} size={L.titleSize} accentWord="without" />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// ALL SCENES
// -----------------------------------------------------------------------------
export const PSGScenes: React.FC<{ VO: Line[]; L: Layout; end: number; credits?: boolean }> = ({ VO, L, end }) => {
  const { S } = makeTimes(VO);
  return (
    <>
      <Bg />
      <Hook VO={VO} L={L} />
      <Chapter n="01" title="Without the ball" t0={S(4) - 0.05} t1={S(5) - 0.25} L={L} />
      <KickOff VO={VO} L={L} />
      <Press VO={VO} L={L} />
      <DembeleCard VO={VO} L={L} />
      <Chapter n="02" title="With the ball" t0={S(17) - 0.05} t1={S(18) - 0.2} L={L} />
      <Possession VO={VO} L={L} />
      <Proof VO={VO} L={L} />
      <Payoff VO={VO} L={L} end={end} />
      <Credits />
      <Progress end={end} />
    </>
  );
};

const Credits: React.FC = () => (
  <div style={{ position: 'absolute', bottom: 18, left: 0, right: 0, textAlign: 'center', fontFamily: F_BODY, fontWeight: 500, fontSize: 17, color: 'rgba(255,255,255,0.35)' }}>
    Photos: Bryan Berlin (CC BY-SA 4.0), Lluís / Sabadell (CC BY 2.0) via Wikimedia Commons
  </div>
);

export { Captions };
