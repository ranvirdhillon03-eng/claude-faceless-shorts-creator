// Football tactics-board kit (vertical shorts). Pitch drawn in METRES and projected to
// screen: x = 0..68 (left→right), y = 0..105 (bottom goal line → top goal line).
// Everything is a pure function of global time — positions come from keyframe tracks.
import React from 'react';
import { Easing } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';

export const PITCH_W = 68;
export const PITCH_L = 105;

export type View = { left: number; bottom: number; s: number }; // px per metre
export const px = (v: View, x: number) => v.left + x * v.s;
export const py = (v: View, y: number) => v.bottom - y * v.s;

const EIO = Easing.bezier(0.37, 0, 0.63, 1);
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const win = (t: number, a: number, b: number, fade = 0.3) =>
  clamp01((t - a) / fade) * clamp01((b - t) / fade);

export type XY = [number, number];
export type Track = [number, XY][]; // [time s, position] — hold between, ease between

// Position on a keyframe track at time t (eased per segment, holds outside).
export const along = (t: number, tr: Track): XY => {
  if (t <= tr[0][0]) return tr[0][1];
  for (let i = 0; i < tr.length - 1; i++) {
    const [t0, a] = tr[i];
    const [t1, b] = tr[i + 1];
    if (t <= t1) {
      const k = EIO(clamp01((t - t0) / Math.max(0.0001, t1 - t0)));
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
  }
  return tr[tr.length - 1][1];
};

// =============================================================================
// PITCH — striped grass + markings
// =============================================================================
export const Pitch: React.FC<{ v: View; halfwayGlow?: number }> = ({ v, halfwayGlow = 0 }) => {
  const W = PITCH_W * v.s;
  const L = PITCH_L * v.s;
  const x0 = v.left;
  const y0 = v.bottom - L;
  const line = 'rgba(255,255,255,0.55)';
  const sw = 3;
  const stripes = 14;
  const box = (top: boolean, w: number, d: number) => {
    const y = top ? y0 : v.bottom - d * v.s;
    return <rect x={px(v, (PITCH_W - w) / 2)} y={y} width={w * v.s} height={d * v.s} fill="none" stroke={line} strokeWidth={sw} />;
  };
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <linearGradient id="pitchShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect x={x0 - 26} y={y0 - 26} width={W + 52} height={L + 52} rx={18} fill="#123a26" />
      {Array.from({ length: stripes }).map((_, i) => (
        <rect key={i} x={x0} y={y0 + (i * L) / stripes} width={W} height={L / stripes} fill={i % 2 ? '#17492f' : '#1a5235'} />
      ))}
      <rect x={x0} y={y0} width={W} height={L} fill="url(#pitchShade)" />
      <rect x={x0} y={y0} width={W} height={L} fill="none" stroke={line} strokeWidth={sw} />
      {/* halfway */}
      <line x1={x0} x2={x0 + W} y1={py(v, PITCH_L / 2)} y2={py(v, PITCH_L / 2)} stroke={line} strokeWidth={sw} />
      {halfwayGlow > 0 ? (
        <line
          x1={x0}
          x2={x0 + W}
          y1={py(v, PITCH_L / 2)}
          y2={py(v, PITCH_L / 2)}
          stroke="#ffffff"
          strokeWidth={9}
          opacity={halfwayGlow}
          style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.9))' }}
        />
      ) : null}
      <circle cx={px(v, 34)} cy={py(v, 52.5)} r={9.15 * v.s} fill="none" stroke={line} strokeWidth={sw} />
      <circle cx={px(v, 34)} cy={py(v, 52.5)} r={4} fill={line} />
      {box(true, 40.32, 16.5)}
      {box(false, 40.32, 16.5)}
      {box(true, 18.32, 5.5)}
      {box(false, 18.32, 5.5)}
      <circle cx={px(v, 34)} cy={py(v, 11)} r={4} fill={line} />
      <circle cx={px(v, 34)} cy={py(v, 94)} r={4} fill={line} />
      {/* goals */}
      <rect x={px(v, 30.34)} y={v.bottom} width={7.32 * v.s} height={14} fill="none" stroke={line} strokeWidth={sw} />
      <rect x={px(v, 30.34)} y={y0 - 14} width={7.32 * v.s} height={14} fill="none" stroke={line} strokeWidth={sw} />
    </svg>
  );
};

// =============================================================================
// PLAYER DOT
// =============================================================================
export const Dot: React.FC<{
  v: View;
  at: XY;
  label: string;
  team: 'home' | 'away';
  home?: [string, string]; // two-tone kit for the home side
  ring?: { color: string; o: number };
  o?: number;
  r?: number;
}> = ({ v, at, label, team, home = ['#a50044', '#004d98'], ring, o = 1, r = 23 }) => {
  const x = px(v, at[0]);
  const y = py(v, at[1]);
  const bg = team === 'home' ? `linear-gradient(90deg, ${home[0]} 0 50%, ${home[1]} 50% 100%)` : '#f4f4f0';
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: o }}>
      {ring && ring.o > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: -12,
            top: -12,
            width: r * 2 + 24,
            height: r * 2 + 24,
            borderRadius: '50%',
            border: `5px solid ${ring.color}`,
            opacity: ring.o,
            boxShadow: `0 0 24px ${ring.color}`,
          }}
        />
      ) : null}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: bg,
          border: team === 'home' ? '3px solid #f5d76e' : '3px solid #1a1a1a',
          boxShadow: '0 6px 14px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_DISPLAY,
          fontWeight: 700,
          fontSize: r * 0.95,
          color: team === 'home' ? '#fff' : '#111',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Ball: React.FC<{ v: View; at: XY; glow?: number }> = ({ v, at, glow = 0 }) => (
  <div
    style={{
      position: 'absolute',
      left: px(v, at[0]) - 11,
      top: py(v, at[1]) - 11,
      width: 22,
      height: 22,
      borderRadius: '50%',
      background: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #dcdcdc 60%, #9a9a9a 100%)',
      border: '2px solid #222',
      boxShadow: `0 4px 10px rgba(0,0,0,0.6)${glow > 0 ? `, 0 0 ${28 * glow}px ${10 * glow}px rgba(245,215,110,${0.9 * glow})` : ''}`,
    }}
  />
);

// Horizontal line across the pitch at depth y (offside line / ruler), with a label pill.
export const PitchLine: React.FC<{
  v: View;
  y: number;
  color: string;
  o: number;
  label?: string;
  dashed?: boolean;
  labelSide?: 'left' | 'right';
}> = ({ v, y, color, o, label, dashed = true, labelSide = 'right' }) => {
  if (o <= 0.01) return null;
  const yy = py(v, y);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line
          x1={v.left - 20}
          x2={v.left + PITCH_W * v.s + 20}
          y1={yy}
          y2={yy}
          stroke={color}
          strokeWidth={7}
          strokeDasharray={dashed ? '22 14' : undefined}
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      {label ? (
        <div
          style={{
            position: 'absolute',
            top: yy - 62,
            ...(labelSide === 'right' ? { right: 1080 - (v.left + PITCH_W * v.s) - 10 } : { left: v.left - 10 }),
            opacity: o,
            fontFamily: FONT_BODY,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: 3,
            color: '#111',
            background: color,
            borderRadius: 10,
            padding: '6px 14px',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
};

// Shaded band between depths y0..y1 (e.g. the space left for the opponent).
export const Zone: React.FC<{ v: View; y0: number; y1: number; color: string; o: number; label?: string }> = ({
  v,
  y0,
  y1,
  color,
  o,
  label,
}) => {
  if (o <= 0.01) return null;
  const top = py(v, y1);
  const h = (y1 - y0) * v.s;
  return (
    <div
      style={{
        position: 'absolute',
        left: v.left,
        top,
        width: PITCH_W * v.s,
        height: h,
        opacity: o,
        background: `${color}33`,
        border: `4px solid ${color}`,
        borderRadius: 8,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
      }}
    >
      {label ? (
        <div
          style={{
            margin: 10,
            fontFamily: FONT_BODY,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: 3,
            color: '#111',
            background: color,
            borderRadius: 8,
            padding: '5px 12px',
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

// Arrow from a → b in pitch metres, drawn progressively (p 0..1).
export const PitchArrow: React.FC<{ v: View; a: XY; b: XY; p: number; color: string; o?: number; dashed?: boolean; width?: number }> = ({
  v,
  a,
  b,
  p,
  color,
  o = 1,
  dashed = true,
  width = 6,
}) => {
  if (p <= 0.001 || o <= 0.01) return null;
  const x1 = px(v, a[0]);
  const y1 = py(v, a[1]);
  const x2 = x1 + (px(v, b[0]) - x1) * p;
  const y2 = y1 + (py(v, b[1]) - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  const head = `${x2},${y2} ${x2 - h * Math.cos(ang - 0.45)},${y2 - h * Math.sin(ang - 0.45)} ${x2 - h * Math.cos(ang + 0.45)},${
    y2 - h * Math.sin(ang + 0.45)
  }`;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dashed ? '16 12' : undefined} strokeLinecap="round" />
      <polygon points={head} fill={color} />
    </svg>
  );
};
