// Modern 3D tactics board for vertical shorts: a tilted pitch under a virtual camera,
// glossy billboard players with ground shadows, motion trails, laser lines, kinetic type
// and TikTok-style pop captions. Pitch space in METRES: x 0..68 (left→right),
// y 0..105 (bottom goal line → top goal line). Everything is a pure function of time.
import React from 'react';
import { Easing } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';
import { Track, XY, along, clamp01 } from './pitch';
import { VoLine, chunkLines } from './shorts';

export const M = 10; // plane px per metre
const PW = 68 * M;
const PL = 105 * M;
export const P = (x: number, y: number): [number, number] => [x * M, (105 - y) * M];
const EIO = Easing.bezier(0.37, 0, 0.63, 1);
const EOUT = Easing.bezier(0.16, 1, 0.3, 1);

// =============================================================================
// CAMERA
// =============================================================================
export type Cam = { tilt: number; zoom: number; fx: number; fy: number };
export type CamKey = [number, Cam];
export const camAt = (t: number, keys: CamKey[]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t <= t1) {
      const k = EIO(clamp01((t - t0) / Math.max(0.0001, t1 - t0)));
      return {
        tilt: a.tilt + (b.tilt - a.tilt) * k,
        zoom: a.zoom + (b.zoom - a.zoom) * k,
        fx: a.fx + (b.fx - a.fx) * k,
        fy: a.fy + (b.fy - a.fy) * k,
      };
    }
  }
  return keys[keys.length - 1][1];
};

export const SCREEN_FOCUS: [number, number] = [540, 1010];

// Children are positioned in plane px (use P()); billboards get the camera tilt via context.
export const TiltCtx = React.createContext(45);
export const Stage3D: React.FC<{ cam: Cam; shake?: [number, number]; children: React.ReactNode }> = ({ cam, shake = [0, 0], children }) => {
  const [sx, sy] = SCREEN_FOCUS;
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 1500, perspectiveOrigin: `${sx}px ${sy - 120}px`, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: PW,
          height: PL,
          transformOrigin: '0 0',
          transformStyle: 'preserve-3d',
          transform: `translate(${sx + shake[0]}px, ${sy + shake[1]}px) rotateX(${cam.tilt}deg) scale(${cam.zoom}) translate(${-cam.fx * M}px, ${-(105 - cam.fy) * M}px)`,
        }}
      >
        <TiltCtx.Provider value={cam.tilt}>{children}</TiltCtx.Provider>
      </div>
    </div>
  );
};

// =============================================================================
// GROUND
// =============================================================================
export const Ground: React.FC<{ halfwayGlow?: number }> = ({ halfwayGlow = 0 }) => {
  const line = 'rgba(235,255,245,0.5)';
  const sw = 2.6;
  const stripes = 12;
  const box = (top: boolean, w: number, d: number) => (
    <rect x={(PW - w * M) / 2} y={top ? 0 : PL - d * M} width={w * M} height={d * M} fill="none" stroke={line} strokeWidth={sw} />
  );
  return (
    <>
      {/* endless dark floor with a fading dot grid */}
      <div
        style={{
          position: 'absolute',
          left: -900,
          top: -900,
          width: PW + 1800,
          height: PL + 1800,
          background:
            'radial-gradient(ellipse at center, rgba(40,90,70,0.35) 0%, rgba(8,14,12,0) 55%), radial-gradient(circle, rgba(255,255,255,0.09) 1.4px, transparent 1.6px)',
          backgroundSize: '100% 100%, 40px 40px',
        }}
      />
      <svg width={PW} height={PL} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id="g3dGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f3b29" />
            <stop offset="0.5" stopColor="#12452f" />
            <stop offset="1" stopColor="#0f3b29" />
          </linearGradient>
          <filter id="g3dGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect x={-18} y={-18} width={PW + 36} height={PL + 36} rx={14} fill="#0a2a1d" />
        <rect x={0} y={0} width={PW} height={PL} fill="url(#g3dGrass)" />
        {Array.from({ length: stripes }).map((_, i) =>
          i % 2 ? <rect key={i} x={0} y={(i * PL) / stripes} width={PW} height={PL / stripes} fill="rgba(255,255,255,0.035)" /> : null,
        )}
        <rect x={0} y={0} width={PW} height={PL} fill="none" stroke={line} strokeWidth={sw} />
        <line x1={0} x2={PW} y1={PL / 2} y2={PL / 2} stroke={line} strokeWidth={sw} />
        {halfwayGlow > 0 ? (
          <>
            <line x1={-20} x2={PW + 20} y1={PL / 2} y2={PL / 2} stroke="#ffffff" strokeWidth={14} opacity={halfwayGlow * 0.6} filter="url(#g3dGlow)" />
            <line x1={-20} x2={PW + 20} y1={PL / 2} y2={PL / 2} stroke="#ffffff" strokeWidth={4} opacity={halfwayGlow} />
          </>
        ) : null}
        <circle cx={PW / 2} cy={PL / 2} r={9.15 * M} fill="none" stroke={line} strokeWidth={sw} />
        <circle cx={PW / 2} cy={PL / 2} r={4} fill={line} />
        {box(true, 40.32, 16.5)}
        {box(false, 40.32, 16.5)}
        {box(true, 18.32, 5.5)}
        {box(false, 18.32, 5.5)}
        <circle cx={PW / 2} cy={11 * M} r={4} fill={line} />
        <circle cx={PW / 2} cy={PL - 11 * M} r={4} fill={line} />
        <rect x={(PW - 7.32 * M) / 2} y={-16} width={7.32 * M} height={16} fill="rgba(255,255,255,0.08)" stroke={line} strokeWidth={sw} />
        <rect x={(PW - 7.32 * M) / 2} y={PL} width={7.32 * M} height={16} fill="rgba(255,255,255,0.08)" stroke={line} strokeWidth={sw} />
      </svg>
    </>
  );
};

// Flat SVG layer on the ground (zones, lasers, arrows, trails, ripples).
export const GroundSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={PW} height={PL} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <defs>
      <filter id="g3dBlur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>
    {children}
  </svg>
);

// Laser line across the pitch at depth y: glow + hot core + a travelling shimmer.
export const Laser: React.FC<{ y: number; color: string; o: number; t: number; tint?: 'below' | 'none' }> = ({ y, color, o, t, tint = 'none' }) => {
  if (o <= 0.01) return null;
  const yy = (105 - y) * M;
  const sh = ((t * 0.9) % 1) * (PW + 400) - 200;
  return (
    <g opacity={o}>
      {tint === 'below' ? <rect x={0} y={yy} width={PW} height={PL - yy} fill={color} opacity={0.1} /> : null}
      <line x1={-60} x2={PW + 60} y1={yy} y2={yy} stroke={color} strokeWidth={22} filter="url(#g3dBlur)" opacity={0.9} />
      <line x1={-60} x2={PW + 60} y1={yy} y2={yy} stroke={color} strokeWidth={6} />
      <line x1={-60} x2={PW + 60} y1={yy} y2={yy} stroke="#fff" strokeWidth={2} opacity={0.9} />
      <line x1={sh - 70} x2={sh + 70} y1={yy} y2={yy} stroke="#fff" strokeWidth={6} opacity={0.85} filter="url(#g3dBlur)" />
    </g>
  );
};

export const Zone3D: React.FC<{ y0: number; y1: number; color: string; o: number }> = ({ y0, y1, color, o }) => {
  if (o <= 0.01) return null;
  const top = (105 - y1) * M;
  return (
    <g opacity={o}>
      <rect x={0} y={top} width={PW} height={(y1 - y0) * M} fill={color} opacity={0.16} />
      <rect x={0} y={top} width={PW} height={(y1 - y0) * M} fill="none" stroke={color} strokeWidth={5} strokeDasharray="20 12" />
    </g>
  );
};

// Curved glowing arrow a→b (metres), drawn progressively.
export const Arc3D: React.FC<{ a: XY; b: XY; p: number; color: string; o?: number; bend?: number; width?: number; dashed?: boolean }> = ({
  a,
  b,
  p,
  color,
  o = 1,
  bend = 0.18,
  width = 7,
  dashed = false,
}) => {
  if (p <= 0.001 || o <= 0.01) return null;
  const [x1, y1] = P(a[0], a[1]);
  const [x2, y2] = P(b[0], b[1]);
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const N = 40;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const q = (i / N) * p;
    pts.push([(1 - q) * (1 - q) * x1 + 2 * (1 - q) * q * mx + q * q * x2, (1 - q) * (1 - q) * y1 + 2 * (1 - q) * q * my + q * q * y2]);
  }
  const d = pts.map((pt, i) => `${i ? 'L' : 'M'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
  const [ex, ey] = pts[pts.length - 1];
  const [px0, py0] = pts[Math.max(0, pts.length - 3)];
  const ang = Math.atan2(ey - py0, ex - px0);
  const h = 26;
  const head = `${ex},${ey} ${ex - h * Math.cos(ang - 0.5)},${ey - h * Math.sin(ang - 0.5)} ${ex - h * Math.cos(ang + 0.5)},${ey - h * Math.sin(ang + 0.5)}`;
  return (
    <g opacity={o}>
      <path d={d} stroke={color} strokeWidth={width * 3} fill="none" opacity={0.35} filter="url(#g3dBlur)" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '18 14' : undefined} />
      <polygon points={head} fill={color} />
    </g>
  );
};

// Fading motion trail of a tracked entity over the last `span` seconds.
export const Trail: React.FC<{ tr: Track; t: number; color: string; span?: number; width?: number }> = ({ tr, t, color, span = 0.7, width = 10 }) => {
  const segs: React.ReactNode[] = [];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const ta = t - (span * (i + 1)) / N;
    const tb = t - (span * i) / N;
    const a = along(ta, tr);
    const b = along(tb, tr);
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02) continue;
    const [x1, y1] = P(a[0], a[1]);
    const [x2, y2] = P(b[0], b[1]);
    segs.push(
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width * (1 - i / N)} strokeLinecap="round" opacity={0.55 * (1 - i / N)} />,
    );
  }
  return <g>{segs}</g>;
};

export const Ripple: React.FC<{ at: XY; t: number; t0: number; color: string }> = ({ at, t, t0, color }) => {
  const u = (t - t0) / 0.9;
  if (u < 0 || u > 1) return null;
  const [x, y] = P(at[0], at[1]);
  return (
    <g>
      {[0, 0.25].map((d, i) => {
        const v = clamp01(u - d);
        return <circle key={i} cx={x} cy={y} r={20 + 120 * EOUT(v)} fill="none" stroke={color} strokeWidth={6} opacity={(1 - v) * 0.9} />;
      })}
    </g>
  );
};

// =============================================================================
// BILLBOARDS (stand up against the camera tilt)
// =============================================================================
const Billboard: React.FC<{ at: XY; children: React.ReactNode }> = ({ at, children }) => {
  const tilt = React.useContext(TiltCtx);
  const [x, y] = P(at[0], at[1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(${-tilt}deg)`, transformOrigin: '0 0' }}>
      {children}
    </div>
  );
};

export const Player3D: React.FC<{
  at: XY;
  label: string;
  team: 'home' | 'away';
  ring?: { color: string; o: number };
  dim?: number;
}> = ({ at, label, team, ring, dim = 0 }) => {
  const r = 24;
  const [x, y] = P(at[0], at[1]);
  const home = team === 'home';
  return (
    <>
      {/* ground shadow + ring on the floor */}
      <div style={{ position: 'absolute', left: x - 26, top: y - 12, width: 52, height: 24, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(3px)' }} />
      {ring && ring.o > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: x - 40,
            top: y - 40,
            width: 80,
            height: 80,
            borderRadius: '50%',
            border: `6px solid ${ring.color}`,
            boxShadow: `0 0 26px ${ring.color}, inset 0 0 18px ${ring.color}`,
            opacity: ring.o,
          }}
        />
      ) : null}
      <Billboard at={at}>
        <div
          style={{
            position: 'absolute',
            left: -r,
            top: -2 * r - 6,
            width: 2 * r,
            height: 2 * r,
            borderRadius: '50%',
            background: home
              ? 'radial-gradient(circle at 35% 28%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 38%), linear-gradient(90deg, #b3004c 0 50%, #0a57b0 50% 100%)'
              : 'radial-gradient(circle at 35% 28%, #ffffff 0%, #e9ecef 45%, #aeb4bb 100%)',
            border: home ? '3px solid #ffd84d' : '3px solid #2b2f36',
            boxShadow: home ? '0 0 22px rgba(255,60,120,0.55), 0 8px 18px rgba(0,0,0,0.5)' : '0 0 18px rgba(255,255,255,0.35), 0 8px 18px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 23,
            color: home ? '#fff' : '#111',
            filter: dim ? `brightness(${1 - 0.55 * dim})` : undefined,
          }}
        >
          {label}
        </div>
      </Billboard>
    </>
  );
};

export const Ball3D: React.FC<{ at: XY; glow?: number; lift?: number }> = ({ at, glow = 0, lift = 0 }) => {
  const [x, y] = P(at[0], at[1]);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 12, top: y - 6, width: 24, height: 12, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', filter: 'blur(2px)' }} />
      <Billboard at={at}>
        <div
          style={{
            position: 'absolute',
            left: -12,
            top: -26 - lift,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fff 0%, #e2e2e2 55%, #8d8d8d 100%)',
            border: '2px solid #1b1b1b',
            boxShadow: `0 0 ${10 + 30 * glow}px ${2 + 10 * glow}px rgba(255,216,77,${0.25 + 0.7 * glow})`,
          }}
        />
      </Billboard>
    </>
  );
};

// Label standing on the pitch (billboard pill).
export const Tag3D: React.FC<{ at: XY; text: string; color: string; o: number; dark?: boolean; size?: number }> = ({ at, text, color, o, dark = true, size = 26 }) => {
  if (o <= 0.01) return null;
  return (
    <Billboard at={at}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -64,
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          opacity: o,
          fontFamily: FONT_BODY,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: 2.5,
          color: dark ? '#0b0b0b' : '#fff',
          background: color,
          borderRadius: 12,
          padding: '7px 16px',
          boxShadow: `0 0 24px ${color}99`,
          textTransform: 'uppercase',
        }}
      >
        {text}
      </div>
    </Billboard>
  );
};

// =============================================================================
// SCREEN-SPACE TYPE
// =============================================================================
// Kinetic headline: each word rises out of a mask, staggered from t0 (global s).
export const Headline: React.FC<{
  t: number;
  t0: number;
  words: { w: string; color?: string }[];
  size?: number;
  y: number;
  o?: number;
  stagger?: number;
  warm?: boolean;
}> = ({ t, t0, words, size = 120, y, o = 1, stagger = 0.07, warm = false }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', top: y, left: 40, right: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.24, opacity: o }}>
      {words.map((wd, i) => {
        const k = warm ? 1 : EOUT(clamp01((t - t0 - i * stagger) / 0.45));
        return (
          <div key={i} style={{ overflow: 'hidden', paddingBottom: size * 0.06 }}>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontWeight: 700,
                fontSize: size,
                lineHeight: 1.0,
                letterSpacing: -1,
                textTransform: 'uppercase',
                color: wd.color ?? '#fff',
                transform: `translateY(${(1 - k) * 105}%)`,
                textShadow: `0 6px 40px rgba(0,0,0,0.7)${wd.color ? `, 0 0 40px ${wd.color}66` : ''}`,
              }}
            >
              {wd.w}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const GlassPill: React.FC<{ text: string; color: string; o: number; y?: number }> = ({ text, color, o, y = 170 }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: FONT_BODY,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 5,
          textTransform: 'uppercase',
          color: '#fff',
          background: 'rgba(255,255,255,0.08)',
          border: '1.5px solid rgba(255,255,255,0.18)',
          borderRadius: 999,
          padding: '13px 30px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: color, boxShadow: `0 0 14px ${color}` }} />
        {text}
      </div>
    </div>
  );
};

export const GlassCard: React.FC<{ o: number; x: number; y: number; w: number; accent: string; children: React.ReactNode }> = ({ o, x, y, w, accent, children }) => {
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        opacity: o,
        transform: `translateY(${(1 - o) * 22}px) scale(${0.97 + 0.03 * o})`,
        background: 'linear-gradient(160deg, rgba(30,36,44,0.92), rgba(12,15,20,0.92))',
        border: '1.5px solid rgba(255,255,255,0.14)',
        borderTop: `4px solid ${accent}`,
        borderRadius: 26,
        padding: '26px 32px',
        boxShadow: `0 24px 70px rgba(0,0,0,0.55), 0 0 40px ${accent}22`,
      }}
    >
      {children}
    </div>
  );
};

// TikTok-style captions: ≤3 words, active word on a coloured pill.
export const PopCaptions: React.FC<{ lines: VoLine[]; t: number; y?: number; accent?: string; size?: number }> = ({ lines, t, y = 1500, accent = '#ffd84d', size = 64 }) => {
  const chunks = chunkLines(lines, 3);
  const c = chunks.find((ch) => t >= ch.start && t < ch.hold);
  if (!c) return null;
  const enter = EOUT(clamp01((t - c.start) / 0.16));
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${0.9 + 0.1 * enter})`, opacity: enter }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 10, rowGap: 8 }}>
        {c.words.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.06;
          const seen = t >= w.start;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_DISPLAY,
                fontWeight: 700,
                fontSize: size,
                lineHeight: 1.1,
                textTransform: 'uppercase',
                padding: '4px 14px',
                borderRadius: 14,
                color: active ? '#0b0b0b' : '#fff',
                background: active ? accent : 'transparent',
                opacity: seen ? 1 : 0.45,
                transform: `scale(${active ? 1.06 : 1}) rotate(${active ? -2 : 0}deg)`,
                textShadow: active ? 'none' : '0 4px 22px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.8)',
                boxShadow: active ? `0 8px 30px ${accent}66` : undefined,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
