// Cinematic "what if" simulation layer (the dark POV-simulation look): book-serif phrase captions
// with ONE red keyword, a diegetic vitals readout (HEART RATE / big BPM / status line + thin
// survival bars), a serif title card and an understated A/B choice. All keyframes are GLOBAL
// seconds so the layer sits at the composition root.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_BODY, FONT_CINE } from '../fonts';
import { statAt, StatKey, StatKeyframe } from './gamehud';
import { EASE_OUT, prog, timeWords, VoLine } from './shorts';

export const BLOOD = '#ff2b2b';
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const SHADOW = '0 3px 14px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)';
const CAPS: React.CSSProperties = { fontFamily: FONT_BODY, fontWeight: 600, letterSpacing: 7, textTransform: 'uppercase', textShadow: SHADOW };

// ---------- captions ----------
type Phrase = { words: string[]; start: number; end: number };
const phrases = (lines: VoLine[], maxWords: number): Phrase[] => {
  const out: Phrase[] = [];
  for (const line of lines) {
    let cur: Phrase | null = null;
    for (const w of timeWords(line)) {
      if (!cur) cur = { words: [], start: w.start, end: w.end };
      cur.words.push(w.w);
      cur.end = w.end;
      const stop = /[.?!…,]$/.test(w.w) && cur.words.length >= 2;
      if (stop || cur.words.length >= maxWords) {
        out.push(cur);
        cur = null;
      }
    }
    if (cur) out.push(cur);
  }
  return out;
};

export const CineCaptions: React.FC<{ lines: VoLine[]; keywords: string[]; y?: number; size?: number; maxWords?: number }> = ({ lines, keywords, y = 1400, size = 64, maxWords = 7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = phrases(lines, maxWords);
  const kw = new Set(keywords.map(norm));
  const i = list.findIndex((p, k) => t >= p.start - 0.05 && t < (k + 1 < list.length ? Math.min(list[k + 1].start - 0.05, p.end + 0.9) : p.end + 0.9));
  if (i < 0) return null;
  const p = list[i];
  const a = prog(t, p.start - 0.05, p.start + 0.2);
  const hit = p.words.findIndex((w) => kw.has(norm(w)));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, transform: `translateY(-50%) translateY(${(1 - a) * 14}px)`, opacity: a, textAlign: 'center' }}>
      <span style={{ fontFamily: FONT_CINE, fontWeight: 400, fontSize: size, lineHeight: 1.28, color: '#fff', textShadow: SHADOW }}>
        {p.words.map((w, k) => (
          <span key={k} style={{ color: k === hit ? BLOOD : undefined, fontStyle: k === hit ? 'italic' : undefined }}>
            {w}
            {k < p.words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </div>
  );
};

// ---------- vitals ----------
export type BpmKey = { t: number; bpm: number };
export type StatusKey = { t: number; text: string; danger?: boolean };
const BARS: { k: StatKey; label: string }[] = [
  { k: 'food', label: 'Hunger' },
  { k: 'water', label: 'Thirst' },
  { k: 'energy', label: 'Energy' },
];

const bpmAt = (keys: BpmKey[], t: number) => {
  let prev = keys[0].bpm;
  let v = keys[0].bpm;
  let since = 1e9;
  for (const k of keys) {
    if (t < k.t) break;
    prev = v;
    v = k.bpm;
    since = t - k.t;
  }
  return prev + (v - prev) * EASE_OUT(Math.min(1, since / 1.2));
};

export const Vitals: React.FC<{ bpm: BpmKey[]; status: StatusKey[]; stats: StatKeyframe[]; top?: number; left?: number; glitchAt?: number[] }> = ({ bpm, status, stats, top = 190, left = 64, glitchAt = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const b = bpmAt(bpm, t);
  // heartbeat pulse at the current rate
  const phase = ((frame / fps) * (b / 60)) % 1;
  const beat = phase < 0.12 ? Math.sin((phase / 0.12) * Math.PI) : 0;
  const st = [...status].reverse().find((s) => t >= s.t) ?? status[0];
  const stA = prog(t, st.t, st.t + 0.35);
  const glitch = glitchAt.some((g) => t >= g && t < g + 0.6);
  const hot = b >= 130;
  return (
    <div style={{ position: 'absolute', top, left, transform: glitch ? `translateX(${(frame % 3) * 8 - 8}px)` : undefined, opacity: glitch && frame % 4 < 2 ? 0.6 : 1 }}>
      <div style={{ ...CAPS, fontSize: 25, color: 'rgba(255,255,255,0.88)' }}>Heart rate</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 2 }}>
        <span style={{ fontFamily: FONT_CINE, fontSize: 104, lineHeight: 1, color: hot ? '#ffd9d9' : '#fff', textShadow: SHADOW, display: 'inline-block', transform: `scale(${1 + beat * 0.05})`, transformOrigin: 'left bottom' }}>
          {Math.round(b)}
        </span>
        <span style={{ fontFamily: FONT_CINE, fontSize: 56, color: hot ? '#ffd9d9' : '#fff', textShadow: SHADOW }}>BPM</span>
        <svg width={40} height={40} viewBox="-20 -20 40 40" style={{ transform: `scale(${1 + beat * 0.35})`, alignSelf: 'center' }}>
          <path d="M 0 13 C -19 0 -16 -14 -7 -14 C -2 -14 0 -9 0 -7 C 0 -9 2 -14 7 -14 C 16 -14 19 0 0 13 Z" fill={BLOOD} opacity={0.75 + beat * 0.25} />
        </svg>
      </div>
      <div style={{ ...CAPS, fontSize: 24, marginTop: 6, color: st.danger ? BLOOD : 'rgba(255,255,255,0.88)', opacity: st.danger && frame % 24 < 6 ? 0.55 : stA }}>{st.text}</div>
      <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {BARS.map(({ k, label }) => {
          const { value, delta, since } = statAt(stats, k, t);
          const low = value < 25;
          const pop = since < 1.6 && delta !== 0;
          return (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ ...CAPS, fontSize: 22, letterSpacing: 5, width: 146, color: low ? BLOOD : 'rgba(255,255,255,0.8)' }}>{label}</span>
              <div style={{ width: 240, height: 10, background: 'rgba(255,255,255,0.18)', boxShadow: '0 0 8px rgba(0,0,0,0.6)' }}>
                <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', background: low ? BLOOD : '#f4f1ea', opacity: low && frame % 20 < 8 ? 0.45 : 1 }} />
              </div>
              {pop && (
                <span style={{ fontFamily: FONT_CINE, fontSize: 30, color: delta > 0 ? '#e8ffe8' : BLOOD, textShadow: SHADOW, opacity: 1 - prog(since, 1.0, 1.6) }}>
                  {delta > 0 ? '+' : '−'}
                  {Math.abs(Math.round(delta))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- title card ("What if …") ----------
export const WhatIfTitle: React.FC<{ kicker: string; title: string; until: number; top?: number }> = ({ kicker, title, until, top = 640 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const o = prog(t, 0, 0.5) * (1 - prog(t, until - 0.6, until));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, textAlign: 'center', opacity: o }}>
      <div style={{ ...CAPS, fontSize: 30, letterSpacing: 14, color: BLOOD }}>{kicker}</div>
      <div style={{ fontFamily: FONT_CINE, fontSize: 92, lineHeight: 1.1, color: '#fff', textShadow: SHADOW, marginTop: 14, transform: `scale(${1.04 - prog(t, 0, until) * 0.04})` }}>{title}</div>
    </div>
  );
};

// ---------- A / B ----------
export const CineChoice: React.FC<{ at: number; aAt: number; bAt: number; a: string; b: string; top?: number }> = ({ at, aAt, bAt, a, b, top = 640 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < at - 0.1) return null;
  const row = (key: string, text: string, from: number) => {
    const p = prog(t, from, from + 0.45);
    const lit = t >= from && t < from + 2.4;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '22px 34px', opacity: p, transform: `translateX(${(1 - p) * -30}px)`, background: 'rgba(5,8,12,0.62)', borderLeft: `4px solid ${lit ? BLOOD : 'rgba(255,255,255,0.5)'}` }}>
        <span style={{ fontFamily: FONT_CINE, fontSize: 84, lineHeight: 1, color: lit ? BLOOD : '#fff', textShadow: SHADOW }}>{key}</span>
        <span style={{ fontFamily: FONT_CINE, fontSize: 50, color: '#fff', textShadow: SHADOW }}>{text}</span>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 64, right: 64, top, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ ...CAPS, fontSize: 28, letterSpacing: 12, color: 'rgba(255,255,255,0.9)', opacity: prog(t, at, at + 0.4) }}>What would you do?</div>
      {row('A', a, aAt)}
      {row('B', b, bAt)}
    </div>
  );
};

// ---------- grade: cold, dark, filmic ----------
export const CineGrade: React.FC<{ tint?: string; o?: number }> = ({ tint = '#0a3a4a', o = 0.32 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: tint, mixBlendMode: 'multiply', opacity: o }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)' }} />
  </AbsoluteFill>
);
