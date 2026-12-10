// =============================================================================
// analyst.tsx — clean editorial "tactics analyst" kit (flat board + camera + photo cutouts)
//
// Board coordinates are METRES: x 0..68 (left→right touchline), y 0..105 (own goal → opponent
// goal, i.e. the team we analyse attacks UP the screen). Everything inside <Board> is drawn in
// that space; the camera {cx, cy, zoom} pans/zooms it like a broadcast analyst tool.
// =============================================================================
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

export const F_TITLE = loadAnton('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
export const F_BODY = loadInter('normal', { weights: ['500', '700', '800', '900'], subsets: ['latin'] }).fontFamily;

export const C = {
  bg0: '#050d22',
  bg1: '#0a1a3d',
  navy: '#004170',
  red: '#e0301e',
  redSoft: 'rgba(224,48,30,0.35)',
  cream: '#f4efe4',
  opp: '#dfe6f0',
  line: 'rgba(235,242,255,0.30)',
  gold: '#f2c14e',
  mint: '#5ef0c4',
};

export type XY = [number, number];
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const prog = (t: number, a: number, b: number) => ease(clamp01((t - a) / Math.max(1e-6, b - a)));
/** 0→1 fade in at a, 1→0 fade out at b */
export const win = (t: number, a: number, b: number, fade = 0.35) =>
  Math.min(clamp01((t - a) / fade), clamp01((b - t) / fade));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const lerpXY = (a: XY, b: XY, p: number): XY => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];

export type Track = [number, XY][];
export const along = (t: number, tr: Track): XY => {
  if (t <= tr[0][0]) return tr[0][1];
  for (let i = 0; i < tr.length - 1; i++) {
    const [t0, p0] = tr[i];
    const [t1, p1] = tr[i + 1];
    if (t < t1) return lerpXY(p0, p1, ease(clamp01((t - t0) / (t1 - t0))));
  }
  return tr[tr.length - 1][1];
};

// spring-ish pop for entrances
export const pop = (t: number, a: number, d = 0.45) => {
  const x = clamp01((t - a) / d);
  if (x <= 0) return 0;
  return 1 + Math.sin(x * Math.PI) * 0.12 * (1 - x) - (1 - x) * (1 - x) * (1 - x) * 1 + (1 - x) * (1 - x) * (1 - x) * 0;
};

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

// =============================================================================
// BACKGROUND — deep navy, soft light, film grain
// =============================================================================
export const Bg: React.FC<{ glow?: XY; accent?: string }> = ({ glow = [540, 700], accent = C.red }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg1} 0%, ${C.bg0} 70%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at ${glow[0]}px ${glow[1]}px, rgba(0,90,170,0.35), transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px 500px at ${900 + Math.sin(t * 0.4) * 60}px 1750px, ${accent}2a, transparent 70%)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay' }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(t * 12) % 7} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// =============================================================================
// BOARD — viewport (px box) + camera (metres)
// =============================================================================
export type Cam = { cx: number; cy: number; zoom: number };
export type CamKey = [number, Cam];
export const camAt = (t: number, keys: CamKey[]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t < t1) {
      const p = ease(clamp01((t - t0) / (t1 - t0)));
      return { cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), zoom: lerp(a.zoom, b.zoom, p) };
    }
  }
  return keys[keys.length - 1][1];
};

export const BoardCtx = React.createContext<{ zoom: number }>({ zoom: 1 });

export const Board: React.FC<{
  cam: Cam;
  box?: { x: number; y: number; w: number; h: number };
  o?: number;
  radius?: number;
  children?: React.ReactNode;
}> = ({ cam, box = { x: 40, y: 470, w: 1000, h: 1060 }, o = 1, radius = 44, children }) => {
  const s = (box.w / 68) * cam.zoom; // px per metre
  const tx = box.w / 2 - cam.cx * s;
  const ty = box.h / 2 - (105 - cam.cy) * s;
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        borderRadius: radius,
        overflow: 'hidden',
        opacity: o,
        boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 1.5px rgba(255,255,255,0.08)',
        background: '#0b2a2f',
      }}
    >
      <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="zoneRed" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={C.red} stopOpacity={0.55} />
            <stop offset="100%" stopColor={C.red} stopOpacity={0.12} />
          </radialGradient>
          <linearGradient id="shadowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.5" />
          </filter>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <BoardCtx.Provider value={{ zoom: cam.zoom }}>
            <PitchMarkings />
            {children}
          </BoardCtx.Provider>
        </g>
      </svg>
      {/* vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(2,8,20,0.55) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

/** metre → svg Y */
export const Y = (y: number) => 105 - y;

const PitchMarkings: React.FC = () => {
  const lw = 0.22;
  const stroke = C.line;
  const stripes = [];
  for (let i = 0; i < 14; i++) {
    stripes.push(
      <rect key={i} x={-20} y={-20 + i * 10.4} width={108} height={10.4} fill={i % 2 ? '#0d3036' : '#0b2a30'} />
    );
  }
  return (
    <g>
      <rect x={-40} y={-40} width={148} height={185} fill="#0a262c" />
      {stripes}
      <g fill="none" stroke={stroke} strokeWidth={lw}>
        <rect x={0} y={0} width={68} height={105} />
        <line x1={0} y1={52.5} x2={68} y2={52.5} />
        <circle cx={34} cy={52.5} r={9.15} />
        {/* boxes top (opponent goal) */}
        <rect x={13.84} y={0} width={40.32} height={16.5} />
        <rect x={24.84} y={0} width={18.32} height={5.5} />
        <path d={`M ${34 - 7.3} 16.5 A 9.15 9.15 0 0 0 ${34 + 7.3} 16.5`} />
        {/* boxes bottom (own goal) */}
        <rect x={13.84} y={105 - 16.5} width={40.32} height={16.5} />
        <rect x={24.84} y={105 - 5.5} width={18.32} height={5.5} />
        <path d={`M ${34 - 7.3} ${105 - 16.5} A 9.15 9.15 0 0 1 ${34 + 7.3} ${105 - 16.5}`} />
        <rect x={30.34} y={-1.6} width={7.32} height={1.6} />
        <rect x={30.34} y={105} width={7.32} height={1.6} />
      </g>
      <circle cx={34} cy={52.5} r={0.35} fill={stroke} />
      <circle cx={34} cy={11} r={0.3} fill={stroke} />
      <circle cx={34} cy={94} r={0.3} fill={stroke} />
    </g>
  );
};

// =============================================================================
// BOARD ELEMENTS (metre space)
// =============================================================================
export const Man: React.FC<{
  at: XY;
  team?: 'psg' | 'opp';
  num?: string | number;
  o?: number;
  scale?: number;
  photo?: string; // staticFile path of a cutout (badge above the dot)
  photoO?: number;
  name?: string;
  nameO?: number;
  hi?: number; // highlight ring 0..1
  dim?: number; // 0..1 fades to ghost
}> = ({ at, team = 'psg', num, o = 1, scale = 1, photo, photoO = 1, name, nameO = 1, hi = 0, dim = 0 }) => {
  const t = useT();
  const { zoom } = React.useContext(BoardCtx);
  scale *= Math.max(1, Math.pow(1 / zoom, 0.85)); // keep dots readable when zoomed out
  const r = 1.55 * scale;
  const X = at[0];
  const YY = Y(at[1]);
  const isP = team === 'psg';
  const fill = isP ? C.red : C.opp;
  const ring = hi > 0 ? (
    <circle cx={X} cy={YY} r={r + 0.9 + ((t * 1.4) % 1) * 2.2} fill="none" stroke={isP ? C.gold : '#fff'} strokeWidth={0.28} opacity={hi * (1 - ((t * 1.4) % 1))} />
  ) : null;
  const id = `clip-${Math.round(X * 10)}-${Math.round(YY * 10)}-${photo?.length ?? 0}`;
  return (
    <g opacity={o * (1 - dim * 0.65)}>
      {ring}
      {hi > 0 && <circle cx={X} cy={YY} r={r + 0.55} fill="none" stroke={isP ? C.gold : '#fff'} strokeWidth={0.3} opacity={hi} />}
      <ellipse cx={X + 0.25} cy={YY + 0.45} rx={r} ry={r * 0.85} fill="rgba(0,0,0,0.35)" />
      <circle cx={X} cy={YY} r={r} fill={fill} stroke={isP ? '#fff' : '#0a1a3d'} strokeWidth={0.22} />
      {num !== undefined && (
        <text
          x={X}
          y={YY + 0.55 * scale}
          textAnchor="middle"
          fontFamily={F_BODY}
          fontWeight={900}
          fontSize={1.5 * scale}
          fill={isP ? '#fff' : '#0a1a3d'}
        >
          {num}
        </text>
      )}
      {photo && photoO > 0.01 && (
        <g opacity={photoO} transform={`translate(${X} ${YY - r - 3.3}) scale(${0.6 + 0.4 * photoO})`}>
          <defs>
            <clipPath id={id}>
              <circle cx={0} cy={0} r={3} />
            </clipPath>
          </defs>
          <circle cx={0} cy={0} r={3.25} fill={C.cream} />
          <circle cx={0} cy={0} r={3} fill={C.navy} />
          <image href={staticFile(photo)} x={-3.4} y={-2.9} width={6.8} height={10} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMin slice" />
          <path d={`M -0.8 3.1 L 0 4.1 L 0.8 3.1 Z`} fill={C.cream} />
        </g>
      )}
      {name && nameO > 0.01 && (
        <g opacity={nameO}>
          <rect
            x={X - name.length * 0.48 - 0.8}
            y={YY + r + 0.6}
            width={name.length * 0.96 + 1.6}
            height={2.4}
            rx={1.2}
            fill="rgba(5,13,34,0.85)"
            stroke={isP ? C.red : 'rgba(255,255,255,0.5)'}
            strokeWidth={0.15}
          />
          <text x={X} y={YY + r + 2.3} textAnchor="middle" fontFamily={F_BODY} fontWeight={800} fontSize={1.45} fill="#fff" letterSpacing={0.05}>
            {name.toUpperCase()}
          </text>
        </g>
      )}
    </g>
  );
};

export const BallM: React.FC<{ at: XY; o?: number; h?: number }> = ({ at, o = 1, h = 0 }) => {
  const { zoom } = React.useContext(BoardCtx);
  const k = Math.max(1, Math.pow(1 / zoom, 0.85));
  return (
    <g opacity={o}>
      <ellipse cx={at[0] + 0.2 + h * 0.15} cy={Y(at[1]) + 0.3 + h * 0.25} rx={0.6 * k} ry={0.45 * k} fill="rgba(0,0,0,0.4)" />
      <circle cx={at[0]} cy={Y(at[1]) - h} r={(0.62 + h * 0.06) * k} fill="#fff" stroke="#0a1a3d" strokeWidth={0.12} />
    </g>
  );
};

/** curved arrow a→b, bend = sideways offset of the control point in metres */
export const Arrow: React.FC<{
  a: XY;
  b: XY;
  p: number;
  bend?: number;
  color?: string;
  dashed?: boolean;
  w?: number;
  o?: number;
  head?: boolean;
}> = ({ a, b, p, bend = 0, color = C.cream, dashed = false, w = 0.42, o = 1, head = true }) => {
  if (p <= 0.001) return null;
  const A: XY = [a[0], Y(a[1])];
  const B: XY = [b[0], Y(b[1])];
  const mx = (A[0] + B[0]) / 2;
  const my = (A[1] + B[1]) / 2;
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const L = Math.hypot(dx, dy) || 1;
  const Cx = mx + (-dy / L) * bend;
  const Cy = my + (dx / L) * bend;
  // point & tangent at p on the quadratic
  const q = (tt: number): XY => [
    (1 - tt) * (1 - tt) * A[0] + 2 * (1 - tt) * tt * Cx + tt * tt * B[0],
    (1 - tt) * (1 - tt) * A[1] + 2 * (1 - tt) * tt * Cy + tt * tt * B[1],
  ];
  const N = 40;
  const pts: XY[] = [];
  for (let i = 0; i <= N; i++) pts.push(q((i / N) * p));
  const d = pts.map((pt, i) => `${i ? 'L' : 'M'} ${pt[0].toFixed(3)} ${pt[1].toFixed(3)}`).join(' ');
  const end = pts[pts.length - 1];
  const prev = pts[pts.length - 3] ?? pts[0];
  const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const hs = w * 3.2;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={w * 1.9} strokeLinecap="round" transform="translate(0.2 0.3)" strokeDasharray={dashed ? `${w * 2.4} ${w * 2.2}` : undefined} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? `${w * 2.4} ${w * 2.2}` : undefined} />
      {head && p > 0.15 && (
        <path
          d={`M ${end[0] + Math.cos(ang) * hs * 0.4} ${end[1] + Math.sin(ang) * hs * 0.4} L ${end[0] + Math.cos(ang + 2.5) * hs} ${end[1] + Math.sin(ang + 2.5) * hs} L ${end[0] + Math.cos(ang - 2.5) * hs} ${end[1] + Math.sin(ang - 2.5) * hs} Z`}
          fill={color}
        />
      )}
    </g>
  );
};

/** passing lane; blocked → red X in the middle */
export const Lane: React.FC<{ a: XY; b: XY; o?: number; blocked?: number; color?: string }> = ({ a, b, o = 1, blocked = 0, color = C.cream }) => {
  const m: XY = [(a[0] + b[0]) / 2, (Y(a[1]) + Y(b[1])) / 2];
  const k = 1.1 * blocked;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={Y(a[1])} x2={b[0]} y2={Y(b[1])} stroke={blocked > 0.5 ? 'rgba(224,48,30,0.8)' : color} strokeWidth={0.28} strokeDasharray="0.7 0.6" />
      {blocked > 0 && (
        <g transform={`translate(${m[0]} ${m[1]})`} opacity={blocked}>
          <circle r={1.6} fill="rgba(5,13,34,0.9)" stroke={C.red} strokeWidth={0.25} />
          <path d={`M ${-k * 0.7} ${-k * 0.7} L ${k * 0.7} ${k * 0.7} M ${k * 0.7} ${-k * 0.7} L ${-k * 0.7} ${k * 0.7}`} stroke={C.red} strokeWidth={0.38} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** cover shadow: the area behind presser `p` (as seen from ball holder `from`) that a pass can't reach */
export const CoverShadow: React.FC<{ from: XY; p: XY; len?: number; spread?: number; o?: number }> = ({ from, p, len = 16, spread = 0.38, o = 1 }) => {
  const ang = Math.atan2(Y(p[1]) - Y(from[1]), p[0] - from[0]);
  const P: XY = [p[0], Y(p[1])];
  const l: XY = [P[0] + Math.cos(ang - spread) * len, P[1] + Math.sin(ang - spread) * len];
  const r: XY = [P[0] + Math.cos(ang + spread) * len, P[1] + Math.sin(ang + spread) * len];
  const id = `cs-${Math.round(P[0])}-${Math.round(P[1])}`;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={id} cx={P[0]} cy={P[1]} r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={C.red} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.red} stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={`M ${P[0]} ${P[1]} L ${l[0]} ${l[1]} L ${r[0]} ${r[1]} Z`} fill={`url(#${id})`} />
    </g>
  );
};

export const Zone: React.FC<{ pts: XY[]; o?: number; color?: string; label?: string; labelAt?: XY; dashed?: boolean }> = ({ pts, o = 1, color = C.red, label, labelAt, dashed = true }) => {
  const t = useT();
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${Y(p[1])}`).join(' ') + ' Z';
  return (
    <g opacity={o}>
      <path d={d} fill={color} fillOpacity={0.16 + Math.sin(t * 5) * 0.04} stroke={color} strokeWidth={0.25} strokeDasharray={dashed ? '0.8 0.6' : undefined} strokeDashoffset={-t * 2} />
      {label && labelAt && <Tag at={labelAt} text={label} color={color} />}
    </g>
  );
};

export const Tag: React.FC<{ at: XY; text: string; color?: string; o?: number; size?: number }> = ({ at, text, color = C.red, o = 1, size = 1.7 }) => {
  const w = text.length * size * 0.62 + 2;
  return (
    <g opacity={o} transform={`translate(${at[0]} ${Y(at[1])})`}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={size * 0.95} fill={color} />
      <text x={0} y={size * 0.37} textAnchor="middle" fontFamily={F_BODY} fontWeight={900} fontSize={size} fill="#fff" letterSpacing={0.08}>
        {text.toUpperCase()}
      </text>
    </g>
  );
};

/** line through points (team shape), drawn on with p */
export const ShapeLine: React.FC<{ pts: XY[]; p: number; color?: string; o?: number; w?: number }> = ({ pts, p, color = C.gold, o = 1, w = 0.3 }) => {
  if (p <= 0) return null;
  const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0]} ${Y(q[1])}`).join(' ');
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={`${total * p} ${total}`} />;
};

export const Ring: React.FC<{ at: XY; o?: number; color?: string; r?: number }> = ({ at, o = 1, color = C.gold, r = 3 }) => {
  const t = useT();
  const k = (t * 1.2) % 1;
  return (
    <g opacity={o}>
      <circle cx={at[0]} cy={Y(at[1])} r={r * (0.6 + k)} fill="none" stroke={color} strokeWidth={0.3} opacity={1 - k} />
      <circle cx={at[0]} cy={Y(at[1])} r={r * 0.6} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={0.2} />
    </g>
  );
};

export const Measure: React.FC<{ a: XY; b: XY; p: number; text: string; o?: number }> = ({ a, b, p, text, o = 1 }) => {
  const e = lerpXY(a, b, p);
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={Y(a[1])} x2={e[0]} y2={Y(e[1])} stroke={C.gold} strokeWidth={0.3} strokeDasharray="0.6 0.5" />
      <circle cx={a[0]} cy={Y(a[1])} r={0.45} fill={C.gold} />
      <circle cx={e[0]} cy={Y(e[1])} r={0.45} fill={C.gold} />
      {p > 0.6 && <Tag at={[(a[0] + b[0]) / 2 + 4.5, (a[1] + b[1]) / 2]} text={text} color={C.gold} o={(p - 0.6) / 0.4} />}
    </g>
  );
};

// =============================================================================
// HTML OVERLAYS
// =============================================================================
export const Kicker: React.FC<{ text: string; t0: number; t1: number; top?: number; color?: string }> = ({ text, t0, t1, top = 250, color = C.red }) => {
  const t = useT();
  const o = win(t, t0, t1, 0.3);
  const x = (1 - prog(t, t0, t0 + 0.5)) * -40;
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div
        style={{
          transform: `translateX(${x}px)`,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '12px 26px',
          borderRadius: 999,
          background: 'rgba(5,13,34,0.75)',
          border: `2px solid ${color}`,
          fontFamily: F_BODY,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 4,
          color: '#fff',
          textTransform: 'uppercase',
        }}
      >
        <span style={{ width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 18px ${color}` }} />
        {text}
      </div>
    </div>
  );
};

/** big condensed headline, words rise from a mask */
export const Title: React.FC<{
  lines: string[];
  t0: number;
  t1: number;
  top?: number;
  size?: number;
  color?: string;
  accentWord?: string;
  align?: 'center' | 'left';
}> = ({ lines, t0, t1, top = 320, size = 118, color = '#fff', accentWord, align = 'center' }) => {
  const t = useT();
  const out = clamp01((t1 - t) / 0.3);
  let k = 0;
  return (
    <div style={{ position: 'absolute', top, left: 60, right: 60, textAlign: align, opacity: out }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: 'block', lineHeight: 0.98 }}>
          {ln.split(' ').map((w, wi) => {
            const d = t0 + k++ * 0.07;
            const p = prog(t, d, d + 0.45);
            const acc = accentWord && w.replace(/[^\w]/g, '').toUpperCase() === accentWord.toUpperCase();
            return (
              <span key={wi} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', marginRight: size * 0.22, paddingTop: 6 }}>
                <span
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${(1 - p) * 110}%)`,
                    fontFamily: F_TITLE,
                    fontSize: size,
                    color: acc ? C.red : color,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    textShadow: '0 8px 30px rgba(0,0,0,0.45)',
                  }}
                >
                  {w}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export type Word = { w: string; start: number; end: number };
export type Line = { text: string; start: number; end?: number; words?: Word[] };

/** clean captions: chunks of ≤ maxW words; active word highlighted */
export const Captions: React.FC<{
  vo: Line[];
  top?: number;
  maxW?: number;
  size?: number;
  hide?: (t: number) => boolean;
  left?: number;
  right?: number;
  justify?: 'center' | 'flex-start';
}> = ({ vo, top = 1590, maxW = 4, size = 66, hide, left = 50, right = 50, justify = 'center' }) => {
  const t = useT();
  if (hide && hide(t)) return null;
  const chunks: Word[][] = [];
  for (const l of vo) {
    let cur: Word[] = [];
    for (const w of l.words ?? []) {
      cur.push(w);
      if (cur.length >= maxW || /[.,!?…:]$/.test(w.w)) {
        chunks.push(cur);
        cur = [];
      }
    }
    if (cur.length) chunks.push(cur);
  }
  const ch = chunks.find((c, i) => t >= c[0].start - 0.05 && t < (chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 0.4) && t < c[c.length - 1].end + 0.5);
  if (!ch) return null;
  const appear = prog(t, ch[0].start - 0.05, ch[0].start + 0.12);
  return (
    <div style={{ position: 'absolute', top, left, right, display: 'flex', justifyContent: justify, flexWrap: 'wrap', gap: '6px 16px' }}>
      {ch.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.05;
        const said = t >= w.start;
        return (
          <span
            key={i}
            style={{
              fontFamily: F_BODY,
              fontWeight: 900,
              fontSize: size,
              letterSpacing: -1,
              color: active ? '#fff' : said ? '#fff' : 'rgba(255,255,255,0.55)',
              padding: '2px 14px',
              borderRadius: 14,
              background: active ? C.red : 'transparent',
              transform: `translateY(${(1 - appear) * 18}px) scale(${active ? 1.06 : 1})`,
              opacity: appear,
              textShadow: active ? 'none' : '0 4px 18px rgba(0,0,0,0.8)',
              boxShadow: active ? `0 8px 30px ${C.red}66` : 'none',
            }}
          >
            {w.w.replace(/[…]/g, '')}
          </span>
        );
      })}
    </div>
  );
};

/** photo cutout with entrance */
export const Cutout: React.FC<{
  src: string;
  t0: number;
  t1: number;
  x: number;
  y: number;
  h: number;
  from?: 'left' | 'right' | 'bottom';
  gray?: number;
  o?: number;
  shadow?: boolean;
}> = ({ src, t0, t1, x, y, h, from = 'bottom', gray = 0, o = 1, shadow = true }) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.7);
  const out = clamp01((t1 - t) / 0.35);
  const dx = from === 'left' ? -1 : from === 'right' ? 1 : 0;
  const dy = from === 'bottom' ? 1 : 0;
  const drift = (t - t0) * 6;
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        height: h,
        transform: `translate(${(1 - p) * dx * 180}px, ${(1 - p) * dy * 120 - drift}px) scale(${1 + (t - t0) * 0.01})`,
        opacity: p * out * o,
        filter: `grayscale(${gray}) ${shadow ? 'drop-shadow(0 30px 50px rgba(0,0,0,0.6))' : ''}`,
      }}
    />
  );
};

export const BigNum: React.FC<{ to: number; t0: number; t1: number; top: number; label?: string; size?: number; prefix?: string; suffix?: string; color?: string; left?: number; width?: number }> = ({
  to,
  t0,
  t1,
  top,
  label,
  size = 260,
  prefix = '',
  suffix = '',
  color = '#fff',
  left = 0,
  width = 1080,
}) => {
  const t = useT();
  const o = win(t, t0, t1, 0.3);
  const n = Math.round(to * prog(t, t0, t0 + 1.0));
  return (
    <div style={{ position: 'absolute', top, left, width, textAlign: 'center', opacity: o, transform: `scale(${0.9 + 0.1 * prog(t, t0, t0 + 0.5)})` }}>
      <div style={{ fontFamily: F_TITLE, fontSize: size, lineHeight: 0.9, color, textShadow: '0 12px 40px rgba(0,0,0,0.5)' }}>
        {prefix}
        {n}
        {suffix}
      </div>
      {label && (
        <div style={{ fontFamily: F_BODY, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: 'rgba(255,255,255,0.75)', marginTop: 10, textTransform: 'uppercase' }}>{label}</div>
      )}
    </div>
  );
};

export const Stamp: React.FC<{ text: string; t0: number; t1: number; x: number; y: number; rot?: number; color?: string; size?: number }> = ({
  text,
  t0,
  t1,
  x,
  y,
  rot = -8,
  color = C.red,
  size = 90,
}) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.22);
  const o = win(t, t0, t1, 0.15);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`,
        opacity: o * p,
        border: `8px solid ${color}`,
        borderRadius: 18,
        padding: '6px 26px',
        fontFamily: F_TITLE,
        fontSize: size,
        color,
        letterSpacing: 4,
        background: 'rgba(5,13,34,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** small glass card with text lines */
export const Card: React.FC<{ t0: number; t1: number; x: number; y: number; w: number; children: React.ReactNode; accent?: string }> = ({ t0, t1, x, y, w, children, accent = C.red }) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.45);
  const o = win(t, t0, t1, 0.25);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: o,
        transform: `translateY(${(1 - p) * 30}px)`,
        background: 'rgba(8,20,48,0.82)',
        border: '1.5px solid rgba(255,255,255,0.12)',
        borderLeft: `8px solid ${accent}`,
        borderRadius: 26,
        padding: '22px 28px',
        boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
        fontFamily: F_BODY,
        color: '#fff',
      }}
    >
      {children}
    </div>
  );
};

export const Flash: React.FC<{ at: number; color?: string; d?: number }> = ({ at, color = '#fff', d = 0.25 }) => {
  const t = useT();
  const o = t >= at && t < at + d ? (1 - (t - at) / d) * 0.5 : 0;
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

export const Progress: React.FC<{ end: number }> = ({ end }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: 'rgba(255,255,255,0.1)' }}>
      <div style={{ width: `${clamp01(t / end) * 100}%`, height: '100%', background: C.red }} />
    </div>
  );
};

export const interp = interpolate;
