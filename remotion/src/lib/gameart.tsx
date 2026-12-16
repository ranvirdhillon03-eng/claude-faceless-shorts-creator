// Game-art kit — outlined, cel-shaded props for the POV survival "game" shorts.
// Ink outlines (#1b1822) + two-tone shading + soft contact shadows, so every object reads
// instantly on a phone. Hero = full-body survivor with a large expressive head (face rig).
import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { exprAt, FaceRig, Key } from './character';

export const INK = 'rgba(6,10,18,0.42)';
const ink = (w = 6) => ({ stroke: INK, strokeWidth: w * 0.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

export const Shadow: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry = rx * 0.18, o = 0.28 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#000" opacity={o} />
);

// ---------- sky ----------
export const Cloud: React.FC<{ x: number; y: number; s?: number; fill?: string; shade?: string; drift?: number }> = ({ x, y, s = 1, fill = '#ffffff', shade = '#d9e2ee', drift = 0.3 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x + frame * drift} ${y}) scale(${s})`}>
      <path d="M -160 40 Q -170 -20 -100 -20 Q -90 -90 -10 -80 Q 40 -130 100 -80 Q 170 -90 170 -20 Q 220 -10 200 40 Z" fill={fill} {...ink(5)} />
      <path d="M -150 40 Q -60 10 30 30 Q 120 10 195 40 Z" fill={shade} />
    </g>
  );
};

export const Lightning: React.FC<{ x: number; at: number[]; color?: string }> = ({ x, at, color = '#fff6c2' }) => {
  const frame = useCurrentFrame();
  const on = at.some((t) => frame >= t && frame < t + 5);
  if (!on) return null;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#dfe8ff" opacity={0.35} />
      <path d={`M ${x} 0 L ${x - 40} 220 L ${x + 20} 230 L ${x - 50} 520 L ${x + 60} 260 L ${x} 250 L ${x + 50} 0 Z`} fill={color} {...ink(4)} />
    </g>
  );
};

// ---------- sea ----------
const wave = (y: number, amp: number, len: number, ph: number, w = 1080) => {
  let d = `M -20 2000 L -20 ${y}`;
  for (let x = -20; x <= w + 20; x += 18) d += ` L ${x} ${(y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) + ph * 1.6) * amp * 0.35).toFixed(1)}`;
  return d + ` L ${w + 20} 2000 Z`;
};
export const Sea: React.FC<{ y: number; colors: string[]; amp?: number; speed?: number; foam?: string; inkW?: number }> = ({ y, colors, amp = 12, speed = 1, foam = '#eaf6ff', inkW = 5 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {colors.map((c, i) => {
        const yy = y + i * (50 + i * 26);
        const ph = (frame / 16) * speed * (i % 2 ? -1 : 1) + i * 1.7;
        return (
          <g key={i}>
            <path d={wave(yy, amp * (1 + i * 0.55), 80 + i * 26, ph)} fill={c} {...ink(inkW)} />
            {Array.from({ length: 7 }).map((_, k) => {
              const fx = ((k * 170 + frame * 2 * speed * (i % 2 ? -1 : 1) + i * 60) % 1200 + 1200) % 1200 - 60;
              return <path key={k} d={`M ${fx} ${yy + 26} q 20 -10 40 0`} stroke={foam} strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

// the big rogue wave: a curling wall rising from the right, `p` 0..1 = how far it towers/curls
export const BigWave: React.FC<{ p: number }> = ({ p }) => {
  const frame = useCurrentFrame();
  const top = 1500 - p * 1250;
  const lip = 300 + p * 260;
  const wob = Math.sin(frame / 6) * 10;
  return (
    <g>
      <path d={`M 1180 2000 L 1180 ${top} Q ${1180 - lip * 0.4} ${top - 140 + wob} ${1180 - lip} ${top + 40} Q ${1180 - lip - 60} ${top + 160} ${1180 - lip + 40} ${top + 190} Q ${1180 - lip * 0.6} ${top + 120} ${1180 - lip * 0.55} ${top + 260} Q ${700 - p * 200} ${top + 700} ${200 - p * 300} 2000 Z`} fill="#1f5a78" {...ink(7)} />
      <path d={`M 1180 ${top + 60} Q ${1180 - lip * 0.45} ${top - 60 + wob} ${1180 - lip + 20} ${top + 60}`} stroke="#eaf6ff" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M ${1180 - lip * 0.5} ${top + 300} Q ${900 - p * 150} ${top + 700} ${600 - p * 300} 2000`} stroke="#2f7c9e" strokeWidth={40} fill="none" opacity={0.6} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={1180 - lip + 40 + random(`bw${i}`) * lip} cy={top - 30 + random(`bwy${i}`) * 80 + wob} r={8 + random(`bwr${i}`) * 14} fill="#f2fbff" {...ink(3)} />
      ))}
    </g>
  );
};

export const Sailboat: React.FC<{ x: number; y: number; s?: number; tilt?: number; children?: React.ReactNode }> = ({ x, y, s = 1, tilt = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M 0 -520 L 0 -60" {...ink(10)} />
    <path d="M 0 -500 L 0 -90 L -260 -90 Z" fill="#f4efe1" {...ink(6)} />
    <path d="M 10 -470 L 10 -120 L 190 -120 Z" fill="#e15a4a" {...ink(6)} />
    {children}
    <path d="M -320 -70 L 330 -70 L 250 40 L -230 40 Z" fill="#8a5a3a" {...ink(7)} />
    <path d="M -300 -40 L 310 -40" stroke="#5e3a22" strokeWidth={8} />
    <path d="M -255 10 L 270 10" stroke="#f0e2c0" strokeWidth={10} />
  </g>
);

// ---------- land ----------
export const Sand: React.FC<{ y: number; color?: string; shade?: string; tilt?: number }> = ({ y, color = '#efd29a', shade = '#d9b878', tilt = 0 }) => (
  <g>
    <path d={`M -20 2000 L -20 ${y + tilt} Q 540 ${y - 50} 1100 ${y - tilt} L 1100 2000 Z`} fill={color} {...ink(6)} />
    <path d={`M -20 ${y + 120 + tilt} Q 540 ${y + 60} 1100 ${y + 120 - tilt} L 1100 2000 L -20 2000 Z`} fill={shade} opacity={0.5} />
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={random(`sd${i}`) * 1080} cy={y + 40 + random(`sdy${i}`) * 700} r={3} fill="#b89a62" />
    ))}
  </g>
);

export const Shore: React.FC<{ y: number }> = ({ y }) => {
  const frame = useCurrentFrame();
  const f = Math.sin(frame / 20) * 16;
  return (
    <g>
      <path d={`M -20 ${y + f} Q 300 ${y - 30 + f} 600 ${y + 10 + f} Q 850 ${y + 40 + f} 1100 ${y + f} L 1100 ${y + 60} L -20 ${y + 60} Z`} fill="#c9b07e" opacity={0.6} />
      <path d={`M -20 ${y + f} Q 300 ${y - 30 + f} 600 ${y + 10 + f} Q 850 ${y + 40 + f} 1100 ${y + f}`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const PalmTree: React.FC<{ x: number; y: number; s?: number; flip?: boolean; seed?: number; dark?: boolean; coconuts?: boolean }> = ({ x, y, s = 1, flip, seed = 0, dark, coconuts = true }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 28 + seed) * 3;
  const trunk = dark ? '#2a2018' : '#a8784a';
  const ring = dark ? '#1a140f' : '#7d5433';
  const leaf = dark ? '#16261a' : '#3f9a4a';
  const leaf2 = dark ? '#0f1c12' : '#2f7d3a';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Shadow x={40} y={6} rx={120} o={dark ? 0 : 0.2} />
      <path d="M -26 0 C -10 -200 40 -380 30 -560 L 70 -560 C 84 -380 34 -200 26 0 Z" fill={trunk} {...ink(6)} />
      {Array.from({ length: 11 }).map((_, i) => {
        const t = i / 11;
        const cx = 0 + 50 * t;
        const cy = -40 - 500 * t;
        return <path key={i} d={`M ${cx - 24 + t * 10} ${cy} q 24 12 48 0`} stroke={ring} strokeWidth={5} fill="none" />;
      })}
      <g transform={`translate(50 -560) rotate(${sway})`}>
        {[-170, -135, -100, -62, -25, 12, 160].map((a, i) => (
          <g key={i} transform={`rotate(${a + Math.sin(frame / 24 + i + seed) * 3})`}>
            <path d="M 0 0 C 80 -60 200 -50 300 30 C 230 0 150 -6 0 18 Z" fill={i % 2 ? leaf : leaf2} {...ink(5)} />
            <path d="M 0 6 C 100 -30 200 -20 290 26" stroke={dark ? '#0a120c' : '#24602d'} strokeWidth={4} fill="none" />
          </g>
        ))}
        {coconuts && [[-8, 26], [22, 34], [6, 46]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={20} fill={dark ? '#1c2a16' : '#5a8a2e'} {...ink(4)} />)}
      </g>
    </g>
  );
};

export const Rock: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shadow x={0} y={10} rx={150} />
    <path d="M -150 10 Q -160 -70 -80 -100 Q 0 -140 90 -100 Q 160 -60 150 10 Z" fill="#8d939c" {...ink(6)} />
    <path d="M -60 -90 Q 20 -120 80 -90 Q 30 -70 -60 -90 Z" fill="#b5bbc3" />
  </g>
);

export const Coconut: React.FC<{ x: number; y: number; r?: number; cracked?: boolean; green?: boolean }> = ({ x, y, r = 46, cracked, green = true }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={green ? '#5f9a32' : '#7a5232'} {...ink(5)} />
    <path d={`M ${-r * 0.8} ${-r * 0.2} Q 0 ${-r * 0.55} ${r * 0.8} ${-r * 0.2}`} stroke="#e6d36c" strokeWidth={4} fill="none" strokeDasharray="8 7" />
    {cracked && <path d={`M ${-r * 0.7} ${-r * 0.25} l ${r * 0.3} ${r * 0.2} l ${r * 0.25} ${-r * 0.22} l ${r * 0.3} ${r * 0.2} l ${r * 0.3} ${-r * 0.2}`} stroke="#fffbea" strokeWidth={6} fill="none" />}
    <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.12} fill="#fff" opacity={0.35} />
  </g>
);

export const Debris: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-20} width={300} height={36} rx={6} fill="#8a5a3a" {...ink(5)} transform="rotate(-8)" />
    <rect x={60} y={20} width={180} height={30} rx={6} fill="#a06a44" {...ink(5)} transform="rotate(14)" />
    <path d="M -220 40 l 110 -20 l 30 50 l -120 22 Z" fill="#e15a4a" {...ink(5)} />
  </g>
);

export const JungleWall: React.FC<{ y: number; seed?: string; dark?: boolean; h?: number }> = ({ y, seed = 'jw', dark, h = 260 }) => {
  const c1 = dark ? '#0f1c12' : '#2c6b33';
  const c2 = dark ? '#0a140c' : '#215628';
  return (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const x = -60 + i * 100 + random(`${seed}x${i}`) * 40;
        const r = 90 + random(`${seed}r${i}`) * 70;
        return <circle key={i} cx={x} cy={y - random(`${seed}y${i}`) * h * 0.5} r={r} fill={i % 2 ? c1 : c2} {...ink(5)} />;
      })}
      <rect x={-20} y={y} width={1120} height={2000} fill={c2} {...ink(5)} />
    </g>
  );
};

export const Campfire: React.FC<{ x: number; y: number; s?: number; seed?: number; smoke?: boolean }> = ({ x, y, s = 1, seed = 0 }) => {
  const frame = useCurrentFrame();
  const f = (k: number) => Math.sin(frame / 3 + seed + k) * 0.5 + Math.sin(frame / 5.3 + seed * 2 + k) * 0.5;
  const flame = (h: number, w: number, k: number) => `M ${-w} 0 Q ${-w * 0.9 + f(k) * 8} ${-h * 0.5} ${f(k + 1) * 14} ${-h - f(k + 2) * 18} Q ${w * 0.9 + f(k + 3) * 8} ${-h * 0.5} ${w} 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`cg${seed}`}>
          <stop offset="0%" stopColor="#ff9a3a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ff9a3a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-40} r={300 + f(4) * 20} fill={`url(#cg${seed})`} />
      {[-70, -35, 0, 35, 70].map((dx, i) => <circle key={i} cx={dx} cy={10} r={18} fill="#7d838c" {...ink(4)} />)}
      <path d={flame(160, 56, 0)} fill="#e8451e" {...ink(5)} />
      <path d={flame(115, 40, 5)} fill="#ff9a2a" />
      <path d={flame(70, 22, 9)} fill="#ffe07a" />
      <rect x={-80} y={-8} width={160} height={20} rx={9} fill="#6b4426" {...ink(4)} transform="rotate(14)" />
      <rect x={-80} y={-8} width={160} height={20} rx={9} fill="#7b5230" {...ink(4)} transform="rotate(-14)" />
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ((frame + i * 11 + seed * 7) % 60) / 60;
        return <circle key={i} cx={Math.sin(i * 3 + t * 6) * 40} cy={-70 - t * 260} r={4 * (1 - t) + 1} fill="#ffc36e" opacity={1 - t} />;
      })}
    </g>
  );
};

export const LeanTo: React.FC<{ x: number; y: number; s?: number; branch?: number; sticks?: number; leaves?: number; bed?: number }> = ({ x, y, s = 1, branch = 1, sticks = 1, leaves = 1, bed = 1 }) => {
  // ridge from ground (-360,0) up to the tree fork (300,-420)
  const pt = (t: number): [number, number] => [-360 + 660 * t, -420 * t];
  const [bx, by] = pt(branch);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={-40} y={20} rx={380} o={0.22} />
      {bed > 0 && <ellipse cx={-30} cy={6} rx={300 * bed} ry={40 * bed} fill="#6aa64a" {...ink(5)} />}
      {branch > 0 && <line x1={-360} y1={0} x2={bx} y2={by} {...ink(26)} />}
      {branch > 0 && <line x1={-360} y1={0} x2={bx} y2={by} stroke="#8a5a34" strokeWidth={16} strokeLinecap="round" />}
      {Array.from({ length: 9 }).map((_, i) => {
        const g = Math.max(0, Math.min(1, sticks * 9 - i));
        if (g <= 0) return null;
        const [sx, sy] = pt(0.08 + i * 0.1);
        return (
          <g key={i}>
            <line x1={sx} y1={sy} x2={sx + 150 * g} y2={sy + (0 - sy) * g} {...ink(16)} />
            <line x1={sx} y1={sy} x2={sx + 150 * g} y2={sy + (0 - sy) * g} stroke="#a0703f" strokeWidth={8} strokeLinecap="round" />
          </g>
        );
      })}
      {Array.from({ length: 10 }).map((_, i) => {
        const g = Math.max(0, Math.min(1, leaves * 10 - i));
        if (g <= 0) return null;
        const [lx, ly] = pt(0.05 + i * 0.095);
        return (
          <g key={`l${i}`} transform={`translate(${lx} ${ly}) rotate(50) scale(${g})`}>
            <path d="M 0 0 C 60 -46 190 -36 320 0 C 190 36 60 46 0 0 Z" fill={i % 2 ? '#4fae4a' : '#3d9440'} {...ink(5)} />
            <path d="M 0 0 L 310 0" stroke="#24602d" strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- the hero ----------
export type Pose = 'stand' | 'sit' | 'kneel' | 'lie';
const SKIN = '#c98d64';
const SHIRT = '#efe9db';
const SHIRT_SH = '#d4cbb6';
const PANTS = '#3f5f86';

const Limb: React.FC<{ x: number; y: number; rot: number; len: number; w: number; fill: string; end?: string; endR?: number }> = ({ x, y, rot, len, w, fill, end, endR = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={0} width={w} height={len} rx={w / 2} fill={fill} {...ink(6)} />
    {end && <circle cx={0} cy={len + endR * 0.4} r={endR} fill={end} {...ink(6)} />}
  </g>
);

// armL / armR: degrees from hanging down (positive = forward/up away from body)
export const Hero: React.FC<{
  x: number; y: number; s?: number; pose?: Pose; keys?: Key[]; armL?: number; armR?: number; seed?: number; light?: string; flip?: boolean;
}> = ({ x, y, s = 1, pose = 'stand', keys = [{ at: 0 }], armL = 12, armR = 12, seed = 0, light, flip }) => {
  const frame = useCurrentFrame();
  const e = exprAt(keys, frame);
  const breathe = Math.sin(frame / 20 + seed) * 3;
  const P: Pose = pose === 'lie' ? 'stand' : pose;
  const hipY = P === 'stand' ? -300 : P === 'kneel' ? -170 : -110;
  const legs =
    P === 'stand' ? (
      <>
        <Limb x={-40} y={hipY} rot={4} len={280} w={70} fill={PANTS} end={SKIN} endR={0} />
        <Limb x={40} y={hipY} rot={-4} len={280} w={70} fill={PANTS} />
        <ellipse cx={-50} cy={-6} rx={46} ry={20} fill={SKIN} {...ink(6)} />
        <ellipse cx={50} cy={-6} rx={46} ry={20} fill={SKIN} {...ink(6)} />
      </>
    ) : P === 'kneel' ? (
      <>
        <path d={`M -70 ${hipY} L 70 ${hipY} L 70 ${hipY + 60} L 150 -40 L 150 0 L -70 0 Z`} fill={PANTS} {...ink(6)} />
        <ellipse cx={-90} cy={-10} rx={40} ry={18} fill={SKIN} {...ink(6)} />
      </>
    ) : (
      <>
        <path d={`M -70 ${hipY} L 70 ${hipY} L 250 ${hipY + 10} L 250 ${hipY + 80} L -70 ${hipY + 80} Z`} fill={PANTS} {...ink(6)} />
        <Limb x={225} y={hipY + 40} rot={-8} len={150} w={66} fill={PANTS} />
        <ellipse cx={250} cy={-6} rx={46} ry={20} fill={SKIN} {...ink(6)} />
      </>
    );
  const body = (
    <g>
      {legs}
      <g transform={`translate(0 ${breathe})`}>
        {/* torso */}
        <path d={`M -95 ${hipY + 10} L -110 ${hipY - 250} Q 0 ${hipY - 290} 110 ${hipY - 250} L 95 ${hipY + 10} Z`} fill={SHIRT} {...ink(6)} />
        <path d={`M 20 ${hipY - 80} l 26 34 l -12 8 l 20 36`} stroke="#a89c84" strokeWidth={5} fill="none" />
        <path d={`M -95 ${hipY + 10} L -104 ${hipY - 120} Q -60 ${hipY - 60} -40 ${hipY + 10} Z`} fill={SHIRT_SH} />
        <Limb x={-100} y={hipY - 235} rot={armL} len={210} w={58} fill={SHIRT} end={SKIN} endR={26} />
        <Limb x={100} y={hipY - 235} rot={-armR} len={210} w={58} fill={SHIRT} end={SKIN} endR={26} />
        {/* head */}
        <g transform={`translate(0 ${hipY - 400}) scale(0.42)`}>
          <FaceRig e={e} blinkSeed={seed} dirt ink={5} bust={false} light={light} />
        </g>
      </g>
    </g>
  );
  const shadow = <Shadow x={pose === 'lie' ? 0 : 20} y={4} rx={pose === 'sit' || pose === 'lie' ? 260 : 170} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow}
      {pose === 'lie' ? <g transform="translate(350 -110) rotate(-90)">{body}</g> : body}
    </g>
  );
};
