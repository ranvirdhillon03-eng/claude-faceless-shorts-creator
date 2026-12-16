// Survival-game HUD for story shorts: stat bars (health / hunger / thirst / energy) that move
// with the story, an objective tracker, item toasts and a final choice prompt. All values are
// keyframed in GLOBAL seconds so the HUD can sit at the composition root.
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_BODY, FONT_DISPLAY } from '../fonts';
import { EASE_OUT, prog } from './shorts';

export type StatKey = 'health' | 'food' | 'water' | 'energy';
export type StatKeyframe = { t: number } & Partial<Record<StatKey, number>>;
export type Objective = { t: number; text: string; done?: number };
export type Toast = { t: number; text: string; color?: string };

const STATS: { k: StatKey; label: string; color: string }[] = [
  { k: 'health', label: 'HEALTH', color: '#ff5a5f' },
  { k: 'food', label: 'HUNGER', color: '#ffb347' },
  { k: 'water', label: 'THIRST', color: '#4fc3f7' },
  { k: 'energy', label: 'ENERGY', color: '#b39ddb' },
];

const Icon: React.FC<{ k: StatKey; color: string }> = ({ k, color }) => (
  <svg width={44} height={44} viewBox="-22 -22 44 44">
    <circle r={21} fill="#15131c" stroke={color} strokeWidth={3} />
    {k === 'health' && <path d="M 0 11 C -16 0 -14 -12 -6 -12 C -2 -12 0 -8 0 -6 C 0 -8 2 -12 6 -12 C 14 -12 16 0 0 11 Z" fill={color} />}
    {k === 'food' && (
      <g fill={color}>
        <ellipse cx={-3} cy={-3} rx={10} ry={8} transform="rotate(-35)" />
        <rect x={2} y={2} width={5} height={12} rx={2} transform="rotate(-35)" />
      </g>
    )}
    {k === 'water' && <path d="M 0 -13 C 8 -2 11 3 11 7 C 11 13 6 16 0 16 C -6 16 -11 13 -11 7 C -11 3 -8 -2 0 -13 Z" fill={color} transform="translate(0 -2)" />}
    {k === 'energy' && <path d="M 6 -13 A 13 13 0 1 0 12 7 A 10 10 0 1 1 6 -13 Z" fill={color} />}
  </svg>
);

// value of a stat at global second t (0.6s eased transitions between keys)
export const statAt = (keys: StatKeyframe[], k: StatKey, t: number) => {
  let v = NaN;
  let prev = NaN;
  let since = 1e9;
  for (const kf of keys) {
    if (kf[k] === undefined) continue;
    if (t < kf.t && !Number.isNaN(v)) break;
    prev = Number.isNaN(v) ? (kf[k] as number) : v; // first key: no delta
    v = kf[k] as number;
    since = t - kf.t;
  }
  if (Number.isNaN(v)) return { value: 100, delta: 0, since: 1e9 };
  const p = EASE_OUT(Math.min(1, since / 0.6));
  return { value: prev + (v - prev) * p, delta: v - prev, since };
};

export const StatBars: React.FC<{ keys: StatKeyframe[]; top?: number; left?: number; danger?: number; glitchAt?: number[] }> = ({ keys, top = 170, left = 40, danger = 25, glitchAt = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const glitch = glitchAt.some((g) => t >= g && t < g + 0.5);
  return (
    <div style={{ position: 'absolute', top, left, width: 430, padding: '16px 18px', borderRadius: 18, background: 'rgba(12,11,18,0.72)', border: '2px solid rgba(255,255,255,0.12)', transform: glitch ? `translateX(${(frame % 3) * 6 - 6}px)` : undefined }}>
      {STATS.map(({ k, label, color }) => {
        const { value, delta, since } = statAt(keys, k, t);
        const low = value < danger;
        const blink = low ? 0.55 + 0.45 * Math.abs(Math.sin(frame / 5)) : 1;
        const showDelta = since < 1.4 && Math.abs(delta) >= 1;
        return (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, position: 'relative' }}>
            <Icon k={k} color={low ? '#ff3b30' : color} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_BODY, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: low ? '#ff6b61' : '#e9e6f2' }}>
                <span>{label}</span>
                <span>{Math.round(value)}</span>
              </div>
              <div style={{ height: 16, borderRadius: 8, background: '#2a2733', overflow: 'hidden', border: '2px solid #0c0b10' }}>
                <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', background: low ? '#ff3b30' : color, opacity: blink, borderRadius: 6 }} />
              </div>
            </div>
            {showDelta && (
              <div style={{ position: 'absolute', right: -70, top: 6 - since * 14, opacity: 1 - since / 1.4, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: delta > 0 ? '#7CFC9A' : '#ff5a5f' }}>
                {delta > 0 ? '+' : ''}
                {Math.round(delta)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const DayClock: React.FC<{ days: { t: number; label: string }[]; top?: number; left?: number }> = ({ days, top = 170, left = 490 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = [...days].reverse().find((d) => t >= d.t);
  if (!cur) return null;
  const p = EASE_OUT(prog(t, cur.t, cur.t + 0.4));
  return (
    <div style={{ position: 'absolute', top, left, padding: '10px 22px', borderRadius: 14, background: 'rgba(12,11,18,0.72)', border: '2px solid #ffb347', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color: '#ffb347', letterSpacing: 3, transform: `scale(${0.9 + 0.1 * p})` }}>
      {cur.label}
    </div>
  );
};

export const Objectives: React.FC<{ items: Objective[]; top?: number; left?: number }> = ({ items, top = 440, left = 40 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = [...items].reverse().find((o) => t >= o.t);
  if (!cur) return null;
  const done = cur.done !== undefined && t >= cur.done;
  const pin = EASE_OUT(prog(t, cur.t, cur.t + 0.35));
  const check = cur.done !== undefined ? EASE_OUT(prog(t, cur.done, cur.done + 0.3)) : 0;
  return (
    <div style={{ position: 'absolute', top, left, opacity: pin, transform: `translateX(${(1 - pin) * -30}px)`, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 14, background: 'rgba(12,11,18,0.72)', border: `2px solid ${done ? '#7CFC9A' : 'rgba(255,255,255,0.18)'}` }}>
      <div style={{ width: 30, height: 30, borderRadius: 7, border: `3px solid ${done ? '#7CFC9A' : '#e9e6f2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, color: '#7CFC9A', fontSize: 26 }}>
        {done ? <span style={{ transform: `scale(${check})` }}>✓</span> : null}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 26, letterSpacing: 1, color: done ? '#7CFC9A' : '#fff' }}>
        <span style={{ opacity: 0.7, fontSize: 20, letterSpacing: 3, display: 'block' }}>OBJECTIVE</span>
        {cur.text}
      </div>
    </div>
  );
};

export const Toasts: React.FC<{ items: Toast[]; top?: number }> = ({ items, top = 560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const live = items.filter((i) => t >= i.t && t < i.t + 2.2);
  return (
    <div style={{ position: 'absolute', top, left: 40, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {live.map((i) => {
        const a = EASE_OUT(prog(t, i.t, i.t + 0.25));
        const out = 1 - prog(t, i.t + 1.8, i.t + 2.2);
        return (
          <div key={i.t + i.text} style={{ opacity: a * out, transform: `translateX(${(1 - a) * -40}px)`, padding: '10px 20px', borderRadius: 12, background: 'rgba(12,11,18,0.8)', borderLeft: `6px solid ${i.color ?? '#7CFC9A'}`, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 32, color: i.color ?? '#7CFC9A' }}>
            {i.text}
          </div>
        );
      })}
    </div>
  );
};

export const ChoicePrompt: React.FC<{ at: number; aAt: number; bAt: number; a: string; b: string; top?: number }> = ({ at, aAt, bAt, a, b, top = 1180 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < at) return null;
  const p = EASE_OUT(prog(t, at, at + 0.4));
  const btn = (key: string, text: string, color: string, on: number) => {
    const q = EASE_OUT(prog(t, on, on + 0.3));
    const pulse = 1 + 0.03 * Math.sin(frame / 5);
    return (
      <div style={{ opacity: q, transform: `scale(${(0.9 + 0.1 * q) * pulse})`, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 22px', borderRadius: 18, background: 'rgba(12,11,18,0.9)', border: `4px solid ${color}`, boxShadow: `0 0 34px ${color}66`, marginBottom: 16 }}>
        <div style={{ width: 70, height: 70, borderRadius: 999, background: color, color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 46 }}>{key}</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 44, color: '#fff' }}>{text}</div>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', top, left: 60, right: 180, opacity: p }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: '#ffb347', marginBottom: 12 }}>CHOOSE YOUR PATH</div>
      {btn('A', a, '#4fc3f7', aAt)}
      {btn('B', b, '#ffb347', bAt)}
    </div>
  );
};
