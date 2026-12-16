// Survival kit — code-drawn cinematic silhouette scenes for the stranded/survival story
// series (no AI pixels needed). Everything is SVG in a 1080x1920 viewBox, animated by frame:
// layered waves, swaying palms, flickering fire, rain, smoke, footprints, silhouettes.
// Deterministic: noise comes from remotion's random(seed), never Math.random.
import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';

export const W = 1080;
export const H = 1920;

// ---------- primitives ----------
export const Svg: React.FC<{ children: React.ReactNode; push?: [number, number]; dur?: number }> = ({ children, push = [1, 1.08], dur = 150 }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, Math.max(1, dur)], push, { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 55%' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

export const Sky: React.FC<{ id: string; stops: string[] }> = ({ id, stops }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => (
          <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
  </>
);

export const Glow: React.FC<{ id: string; x: number; y: number; r: number; color: string; o?: number }> = ({ id, x, y, r, color, o = 0.8 }) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={o} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>
);

export const Sun: React.FC<{ x: number; y: number; r: number; color: string; glow?: string }> = ({ x, y, r, color, glow = color }) => (
  <>
    <Glow id={`sun-${x}-${y}`} x={x} y={y} r={r * 5} color={glow} o={0.55} />
    <circle cx={x} cy={y} r={r} fill={color} />
  </>
);

export const Stars: React.FC<{ n?: number; maxY?: number; seed?: string }> = ({ n = 90, maxY = 900, seed = 's' }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`${seed}x${i}`) * W;
        const y = random(`${seed}y${i}`) * maxY;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 20 + i));
        return <circle key={i} cx={x} cy={y} r={1 + random(`${seed}r${i}`) * 2.2} fill="#fff" opacity={tw * 0.8} />;
      })}
    </g>
  );
};

// one animated wave band from y down to the bottom of the frame
const wavePath = (y: number, amp: number, len: number, phase: number) => {
  let d = `M 0 ${H} L 0 ${y}`;
  for (let x = 0; x <= W; x += 20) d += ` L ${x} ${y + Math.sin(x / len + phase) * amp + Math.sin(x / (len * 0.47) + phase * 1.7) * amp * 0.4}`;
  return d + ` L ${W} ${H} Z`;
};

export const Ocean: React.FC<{ y: number; colors: string[]; amp?: number; speed?: number; shine?: string }> = ({ y, colors, amp = 10, speed = 1, shine }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {colors.map((c, i) => (
        <path key={i} d={wavePath(y + i * (60 + i * 30), amp * (1 + i * 0.6), 90 + i * 30, (frame / 18) * speed * (i % 2 ? -1 : 1) + i)} fill={c} />
      ))}
      {shine &&
        Array.from({ length: 26 }).map((_, i) => {
          const yy = y + 20 + random(`sh${i}`) * 500;
          const xx = W / 2 + (random(`shx${i}`) - 0.5) * (200 + (yy - y) * 0.9);
          const o = 0.25 + 0.5 * Math.abs(Math.sin(frame / 9 + i));
          return <rect key={i} x={xx} y={yy} width={30 + random(`shw${i}`) * 60} height={4} rx={2} fill={shine} opacity={o} />;
        })}
    </g>
  );
};

export const Beach: React.FC<{ y: number; color: string; wet?: string; tilt?: number }> = ({ y, color, wet, tilt = 60 }) => {
  const frame = useCurrentFrame();
  const foam = Math.sin(frame / 22) * 14;
  return (
    <g>
      {wet && <path d={`M 0 ${y - 30 + foam} Q ${W / 2} ${y - 60 - tilt + foam} ${W} ${y - 20 - tilt + foam} L ${W} ${H} L 0 ${H} Z`} fill={wet} />}
      <path d={`M 0 ${y} Q ${W / 2} ${y - 40 - tilt} ${W} ${y - tilt} L ${W} ${H} L 0 ${H} Z`} fill={color} />
      <path d={`M 0 ${y - 6 + foam * 0.5} Q ${W / 2} ${y - 46 - tilt + foam * 0.5} ${W} ${y - 6 - tilt + foam * 0.5}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={6} fill="none" />
    </g>
  );
};

export const Palm: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color: string; seed?: number }> = ({ x, y, s = 1, flip, color, seed = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 30 + seed) * 4;
  const leaves = [-160, -125, -90, -55, -20, 15, 200];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M 0 0 C 20 -150 60 -320 40 -520" stroke={color} strokeWidth={26} fill="none" strokeLinecap="round" />
      <g transform={`translate(40 -520) rotate(${sway})`}>
        {leaves.map((a, i) => (
          <path
            key={i}
            transform={`rotate(${a + Math.sin(frame / 25 + i + seed) * 3})`}
            d="M 0 0 C 90 -40 180 -20 260 50 C 180 10 90 0 0 14 Z"
            fill={color}
          />
        ))}
        <circle cx={6} cy={18} r={16} fill={color} />
      </g>
    </g>
  );
};

export const Jungle: React.FC<{ y: number; color: string; seed?: string; h?: number }> = ({ y, color, seed = 'j', h = 140 }) => {
  let d = `M 0 ${H} L 0 ${y}`;
  for (let x = 0; x <= W + 60; x += 60) {
    const top = y - random(`${seed}${x}`) * h;
    d += ` Q ${x + 30} ${top - 60} ${x + 60} ${y - random(`${seed}b${x}`) * h * 0.4}`;
  }
  return <path d={d + ` L ${W} ${H} Z`} fill={color} />;
};

// ---------- people (silhouettes) ----------
export const PersonStanding: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 18) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <circle cx={0} cy={-330 + breathe} r={34} />
      <path d={`M -48 ${-285 + breathe} Q 0 ${-300 + breathe} 48 ${-285 + breathe} L 58 -140 L 34 -135 L 30 0 L 6 0 L 0 -120 L -6 0 L -30 0 L -34 -135 L -58 -140 Z`} />
      <path d={`M -52 ${-270 + breathe} L -78 -150 L -62 -148 L -40 -230 Z`} />
      <path d={`M 52 ${-270 + breathe} L 78 -150 L 62 -148 L 40 -230 Z`} />
    </g>
  );
};

export const PersonSitting: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 20) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <circle cx={0} cy={-200 + breathe} r={32} />
      <path d={`M -50 ${-160 + breathe} Q 0 ${-176 + breathe} 50 ${-160 + breathe} L 64 -20 Q 0 6 -64 -20 Z`} />
      <ellipse cx={0} cy={-10} rx={90} ry={22} />
    </g>
  );
};

export const PersonLying: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <circle cx={-150} cy={-24} r={28} />
    <path d="M -120 -46 Q -20 -62 60 -44 L 170 -40 L 172 -16 L 60 -10 Q -20 4 -122 -4 Z" />
    <path d="M -110 -40 L -200 -70 L -196 -54 L -112 -22 Z" />
  </g>
);

// ---------- elements ----------
export const Fire: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const frame = useCurrentFrame();
  const f = (k: number) => Math.sin(frame / 3 + seed + k) * 0.5 + Math.sin(frame / 5.3 + seed * 2 + k) * 0.5;
  const flame = (h: number, w: number, k: number) =>
    `M ${-w} 0 Q ${-w * 0.9 + f(k) * 8} ${-h * 0.5} ${f(k + 1) * 14} ${-h - f(k + 2) * 18} Q ${w * 0.9 + f(k + 3) * 8} ${-h * 0.5} ${w} 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow id={`fg-${seed}`} x={0} y={-40} r={260 + f(4) * 20} color="#ff8a2a" o={0.55} />
      <path d={flame(150, 52, 0)} fill="#e8451e" />
      <path d={flame(110, 38, 5)} fill="#ff8a2a" />
      <path d={flame(68, 22, 9)} fill="#ffd36e" />
      <rect x={-70} y={-6} width={140} height={16} rx={8} fill="#2a160c" transform="rotate(12)" />
      <rect x={-70} y={-6} width={140} height={16} rx={8} fill="#3a1f10" transform="rotate(-12)" />
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ((frame + i * 11 + seed * 7) % 60) / 60;
        return <circle key={i} cx={Math.sin(i * 3 + t * 6) * 40} cy={-60 - t * 260} r={3 * (1 - t) + 1} fill="#ffc36e" opacity={1 - t} />;
      })}
    </g>
  );
};

export const Rain: React.FC<{ n?: number; color?: string; speed?: number }> = ({ n = 120, color = '#cfe3ff', speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={0.55}>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`rx${i}`) * (W + 200) - 100;
        const y = ((random(`ry${i}`) * H + frame * 55 * speed) % (H + 200)) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 60} stroke={color} strokeWidth={2.5} />;
      })}
    </g>
  );
};

export const Smoke: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = '#9aa3ad' }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 16 }).map((_, i) => {
        const t = ((frame * 0.6 + i * 12) % 190) / 190;
        return (
          <circle key={i} cx={Math.sin(t * 5 + i) * 24 + t * 120} cy={-t * 700} r={18 + t * 70} fill={color} opacity={(1 - t) * 0.42} />
        );
      })}
    </g>
  );
};

export const Footprints: React.FC<{ from: [number, number]; to: [number, number]; n?: number; color: string; reveal?: number }> = ({ from, to, n = 9, color, reveal = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = i / (n - 1);
      if (t > reveal) return null;
      const x = from[0] + (to[0] - from[0]) * t + (i % 2 ? 26 : -26) * (1 - t * 0.7);
      const y = from[1] + (to[1] - from[1]) * t;
      const sc = 1.6 - t * 1.25;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${sc}) rotate(${i % 2 ? 8 : -8})`} fill={color}>
          <ellipse cx={0} cy={0} rx={22} ry={40} />
          {[-16, -6, 4, 13].map((dx, k) => (
            <circle key={k} cx={dx} cy={-50 + Math.abs(dx) * 0.3} r={6 - k * 0.6} />
          ))}
        </g>
      );
    })}
  </g>
);

export const Wreck: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 14) * 6;
  return (
    <g fill={color}>
      <rect x={x} y={y + bob} width={220} height={22} rx={6} transform={`rotate(-14 ${x} ${y})`} />
      <rect x={x + 260} y={y + 40 - bob} width={150} height={18} rx={6} transform={`rotate(9 ${x + 260} ${y})`} />
      <path d={`M ${x - 220} ${y + 90 + bob} l 160 -20 l 20 40 l -170 18 Z`} />
    </g>
  );
};

export const Shelter: React.FC<{ x: number; y: number; s?: number; color: string; leaf: string }> = ({ x, y, s = 1, color, leaf }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -260 0 L 120 -300 L 140 -290 L -230 0 Z" fill={color} />
    <path d="M 120 -300 L 150 0 L 130 0 L 106 -290 Z" fill={color} />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M ${-250 + i * 42} ${-i * 33} c 40 -10 90 10 120 50 c -50 -14 -90 -12 -126 -6 Z`} fill={leaf} />
    ))}
  </g>
);

export const Vignette: React.FC<{ o?: number; color?: string }> = ({ o = 0.7, color = '0,0,0' }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 45%, transparent 40%, rgba(${color},${o}) 100%)` }} />
);

export const Grain: React.FC<{ o?: number }> = ({ o = 0.08 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: o, mixBlendMode: 'overlay' }}>
      <svg width={W} height={H}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 10} />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
