// Character kit — an illustrated, expressive survivor ("you") for POV story shorts.
// <Face> is a big close-up with keyframed expressions (eyelids, brows, pupils/gaze, mouth),
// auto-blink and breathing; <Survivor> is a full-body figure (stand / sit / kneel) whose head
// reuses the same face rig. All SVG, frame-driven, deterministic.
import React from 'react';
import { useCurrentFrame } from 'remotion';

export type Mouth = 'neutral' | 'smile' | 'frown' | 'open' | 'gasp' | 'dry' | 'grit';
export type Expr = {
  lid?: number; //    0 = open, 1 = closed (upper lid)
  brow?: number; //   -1 angry/determined … 0 neutral … +1 worried (inner ends up)
  browY?: number; //  raise both brows (px, up = positive)
  pupil?: number; //  pupil scale (0.6 = shocked pinpoints, 1 = normal)
  look?: [number, number]; // gaze -1..1
  mouth?: Mouth;
  sweat?: number; //  0..1
};
export type Key = { at: number } & Expr; // `at` = local frame

const DEF: Required<Expr> = { lid: 0.15, brow: 0, browY: 0, pupil: 1, look: [0, 0], mouth: 'neutral', sweat: 0 };
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

// interpolate numeric channels between keys (8-frame blend), discrete mouth = latest key
export const exprAt = (keys: Key[], frame: number): Required<Expr> => {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  let prev: Required<Expr> = { ...DEF, ...(ks[0] ?? {}) };
  let cur = prev;
  for (const k of ks) {
    const next: Required<Expr> = { ...cur, ...k } as Required<Expr>;
    if (frame < k.at) break;
    const t = ease((frame - k.at) / 8);
    prev = cur;
    cur = {
      lid: prev.lid + (next.lid - prev.lid) * t,
      brow: prev.brow + (next.brow - prev.brow) * t,
      browY: prev.browY + (next.browY - prev.browY) * t,
      pupil: prev.pupil + (next.pupil - prev.pupil) * t,
      look: [prev.look[0] + (next.look[0] - prev.look[0]) * t, prev.look[1] + (next.look[1] - prev.look[1]) * t],
      mouth: next.mouth,
      sweat: prev.sweat + (next.sweat - prev.sweat) * t,
    };
    if (t >= 1) cur = next;
  }
  return cur;
};

const SKIN = '#c98d64';
const SKIN_SH = '#a8704c';
const HAIR = '#2a1d16';

const mouthPath = (m: Mouth) => {
  switch (m) {
    case 'smile': return 'M -70 0 Q 0 44 70 0 Q 0 22 -70 0 Z';
    case 'frown': return 'M -60 22 Q 0 -14 60 22 Q 0 4 -60 22 Z';
    case 'open': return 'M -40 0 Q 0 -10 40 0 Q 44 50 0 62 Q -44 50 -40 0 Z';
    case 'gasp': return 'M -26 0 Q 0 -16 26 0 Q 30 44 0 52 Q -30 44 -26 0 Z';
    case 'dry': return 'M -58 6 Q -20 -4 0 4 Q 24 -4 58 6 Q 0 18 -58 6 Z';
    case 'grit': return 'M -64 -6 L 64 -6 L 60 20 L -60 20 Z';
    default: return 'M -55 4 Q 0 12 55 4 Q 0 16 -55 4 Z';
  }
};

// The face rig, drawn around (0,0) = between the eyes. ~620px wide at scale 1.
export const FaceRig: React.FC<{ e: Required<Expr>; blinkSeed?: number; light?: string; dirt?: boolean; ink?: number; bust?: boolean }> = ({ e, blinkSeed = 0, light, dirt = true, ink = 0, bust = true }) => {
  const INK = { stroke: '#1b1822', strokeWidth: ink, strokeLinejoin: 'round' as const };
  const frame = useCurrentFrame();
  const bc = (frame + blinkSeed * 37) % 96;
  const blink = bc < 5 ? Math.sin((bc / 5) * Math.PI) : 0;
  const lid = Math.min(1, e.lid + blink * (1 - e.lid));
  const [lx, ly] = e.look;
  const eye = (cx: number, side: 1 | -1) => {
    const id = `eye-${side}-${blinkSeed}`;
    const browIn = cx + side * -70;
    const browOut = cx + side * 70;
    const yIn = -112 - e.browY - e.brow * 26;
    const yOut = -118 - e.browY + e.brow * 8;
    return (
      <g>
        <defs>
          <clipPath id={id}>
            <ellipse cx={cx} cy={0} rx={62} ry={40} />
          </clipPath>
        </defs>
        <ellipse cx={cx} cy={0} rx={62} ry={40} fill="#f4efe6" {...INK} />
        <g clipPath={`url(#${id})`}>
          <circle cx={cx + lx * 26} cy={ly * 14} r={30} fill="#4a3324" />
          <circle cx={cx + lx * 26} cy={ly * 14} r={15 * e.pupil} fill="#0c0806" />
          <circle cx={cx + lx * 26 + 9} cy={ly * 14 - 10} r={6} fill="#fff" opacity={0.9} />
          {/* upper lid */}
          <rect x={cx - 70} y={-48} width={140} height={8 + lid * 92} fill={SKIN} />
          <path d={`M ${cx - 66} ${-40 + lid * 92} Q ${cx} ${-52 + lid * 92} ${cx + 66} ${-40 + lid * 92}`} stroke="#3a2418" strokeWidth={7} fill="none" />
        </g>
        <path d={`M ${browIn} ${yIn} Q ${cx} ${(yIn + yOut) / 2 - 16} ${browOut} ${yOut}`} stroke={HAIR} strokeWidth={20} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  return (
    <g>
      {bust && (
        <g>
          {/* neck + torn shirt */}
          <path d="M -150 300 L -130 520 L 130 520 L 150 300 Z" fill={SKIN_SH} />
          <path d="M -420 700 Q -380 470 -150 430 L 0 560 L 150 430 Q 380 470 420 700 Z" fill="#e8e2d4" />
          <path d="M -150 430 L 0 560 L 150 430 L 110 425 L 0 520 L -110 425 Z" fill="#cfc6b3" />
          <path d="M 200 520 l 40 60 l -20 10 l 30 70" stroke="#b8ad97" strokeWidth={6} fill="none" />
        </g>
      )}
      {/* ears */}
      <ellipse cx={-262} cy={20} rx={38} ry={62} fill={SKIN_SH} {...INK} />
      <ellipse cx={262} cy={20} rx={38} ry={62} fill={SKIN_SH} {...INK} />
      {/* head */}
      <path d="M -260 -120 Q -270 220 -120 330 Q 0 400 120 330 Q 270 220 260 -120 Q 250 -330 0 -340 Q -250 -330 -260 -120 Z" fill={SKIN} {...INK} />
      {/* stubble */}
      <path d="M -220 150 Q -150 340 0 370 Q 150 340 220 150 Q 150 260 0 270 Q -150 260 -220 150 Z" fill="#5a3f30" opacity={0.28} />
      {/* messy wet hair */}
      <path d="M -275 -60 Q -300 -300 -120 -360 Q 0 -420 140 -370 Q 300 -320 280 -60 Q 250 -200 170 -230 Q 190 -150 120 -190 Q 60 -250 -10 -200 Q -40 -260 -110 -210 Q -150 -170 -200 -200 Q -240 -150 -275 -60 Z" fill={HAIR} {...INK} />
      <path d="M -120 -215 q 10 60 -40 110" stroke={HAIR} strokeWidth={16} fill="none" strokeLinecap="round" />
      {eye(-120, -1)}
      {eye(120, 1)}
      {/* nose */}
      <path d="M -10 20 Q -40 120 -30 150 Q 0 170 34 150" stroke={SKIN_SH} strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* mouth */}
      <g transform="translate(0 228)">
        <path d={mouthPath(e.mouth)} fill="#5b2a22" stroke="#4a2018" strokeWidth={5} />
        {e.mouth === 'grit' && <rect x={-56} y={-2} width={112} height={14} fill="#efe8dc" />}
        {e.mouth === 'dry' && <path d="M -30 4 l 6 8 M 10 3 l 5 9" stroke="#e7b9a1" strokeWidth={3} />}
      </g>
      {/* dirt, sand, scratch */}
      {dirt && (
        <g>
          <ellipse cx={-190} cy={140} rx={46} ry={22} fill="#7a5a3e" opacity={0.35} />
          {[[-200, 130], [-170, 150], [-215, 160], [-185, 115], [150, 200], [170, 180]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill="#e8d6a8" />
          ))}
          <path d="M 150 -40 l 50 30" stroke="#a5452f" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {/* sweat */}
      {e.sweat > 0.02 && (
        <g opacity={e.sweat}>
          <path d="M 230 -150 q 18 34 0 52 q -18 -18 0 -52 Z" fill="#cfe9ff" transform={`translate(0 ${(frame % 40) * 1.5})`} />
          <path d="M -236 -100 q 14 26 0 40 q -14 -14 0 -40 Z" fill="#cfe9ff" />
        </g>
      )}
      {/* rim light from a fire / sunset */}
      {light && <path d="M 240 -200 Q 290 60 150 320 Q 250 80 220 -200 Z" fill={light} opacity={0.55} />}
    </g>
  );
};

// Close-up: face fills the frame (x, y = between the eyes).
export const Face: React.FC<{ keys: Key[]; x?: number; y?: number; s?: number; light?: string; seed?: number }> = ({ keys, x = 540, y = 820, s = 1.25, light, seed = 0 }) => {
  const frame = useCurrentFrame();
  const e = exprAt(keys, frame);
  const breathe = Math.sin(frame / 22) * 6;
  const tilt = Math.sin(frame / 50 + seed) * 1.2;
  return (
    <g transform={`translate(${x} ${y + breathe}) scale(${s}) rotate(${tilt})`}>
      <FaceRig e={e} blinkSeed={seed} light={light} />
    </g>
  );
};

