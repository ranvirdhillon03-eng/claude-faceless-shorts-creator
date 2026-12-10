// =============================================================================
// host3d.tsx — "Coach Leo", a procedural three.js presenter (no external assets).
//
// Lip-sync from a per-frame voice amplitude envelope (amp.gen.ts, made by tools/amp_env.py),
// blinks, brow raises on stressed words, head nods, and keyframed arm gestures
// (idle / open palms / point at the board / beat). Rendered with @remotion/three.
// =============================================================================
import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

export type Pose = {
  // per arm: shoulder rx (fwd -), rz (side), elbow rx (bend -), wrist
  lsx: number; // viewer-left arm (character's right)
  lsz: number;
  le: number;
  rsx: number; // viewer-right arm (character's left) — the pointing arm
  rsz: number;
  re: number;
  headY: number; // look left/right
  headX: number; // nod / look up (-)
  lean: number; // torso lean
};

export const POSES: Record<string, Pose> = {
  idle: { lsx: -0.45, lsz: -0.12, le: -1.25, rsx: -0.45, rsz: 0.12, re: -1.25, headY: 0.05, headX: 0, lean: 0 },
  open: { lsx: -0.55, lsz: -0.5, le: -1.15, rsx: -0.55, rsz: 0.5, re: -1.15, headY: 0, headX: -0.03, lean: 0.03 },
  point: { lsx: -0.4, lsz: -0.1, le: -1.3, rsx: -0.55, rsz: 2.05, re: -0.25, headY: 0.42, headX: -0.18, lean: -0.02 },
  pointLow: { lsx: -0.4, lsz: -0.1, le: -1.3, rsx: -1.0, rsz: 1.2, re: -0.2, headY: 0.35, headX: -0.08, lean: 0 },
  beat: { lsx: -0.8, lsz: -0.2, le: -1.55, rsx: -0.45, rsz: 0.12, re: -1.25, headY: -0.05, headX: 0.04, lean: 0.04 },
  shrug: { lsx: -0.35, lsz: -0.7, le: -1.6, rsx: -0.35, rsz: 0.7, re: -1.6, headY: 0, headX: 0.02, lean: 0 },
  wow: { lsx: -0.9, lsz: -0.55, le: -1.9, rsx: -0.9, rsz: 0.55, re: -1.9, headY: 0, headX: -0.06, lean: -0.03 },
};
export type GestureKey = [number, keyof typeof POSES]; // [time s, pose] — holds until next key

const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const poseAt = (t: number, keys: GestureKey[], blend = 0.45): Pose => {
  let cur = POSES[keys[0][1]];
  for (let i = 0; i < keys.length; i++) {
    const [tk, name] = keys[i];
    if (t < tk) break;
    const p = smooth(Math.min(1, (t - tk) / blend));
    const target = POSES[name];
    const out = {} as Pose;
    (Object.keys(target) as (keyof Pose)[]).forEach((k) => (out[k] = lerp(cur[k], target[k], p)));
    cur = out;
  }
  return cur;
};

const SKIN = '#c98e6b';
const SKIN_DARK = '#a8704f';
const HAIR = '#1c1411';
const SUIT = '#13284a';
const SUIT_DARK = '#0c1a33';
const SHIRT = '#f3f1ea';
const TIE = '#d92b1c';

// suit torso profile (radius, height) — waist → chest → shoulders → collar
const TORSO = [
  [0.0, 0.6],
  [0.25, 0.6],
  [0.255, 0.8],
  [0.27, 1.0],
  [0.3, 1.16],
  [0.315, 1.26],
  [0.29, 1.33],
  [0.2, 1.38],
  [0.1, 1.4],
  [0.0, 1.41],
].map(([r, y]) => new THREE.Vector2(r, y));

const M: React.FC<{ color: string; rough?: number; metal?: number; emissive?: string }> = ({ color, rough = 0.6, metal = 0, emissive }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive ?? '#000'} />
);

const Arm: React.FC<{ side: 1 | -1; sx: number; sz: number; e: number; wave: number }> = ({ side, sx, sz, e, wave }) => (
  <group position={[0.31 * side, 1.33, 0]} rotation={[sx, 0, sz]}>
    <mesh castShadow>
      <sphereGeometry args={[0.085, 24, 16]} />
      <M color={SUIT} />
    </mesh>
    <mesh position={[0, -0.15, 0]}>
      <capsuleGeometry args={[0.07, 0.22, 8, 16]} />
      <M color={SUIT} />
    </mesh>
    <group position={[0, -0.3, 0]} rotation={[e, 0, 0]}>
      <mesh position={[0, -0.13, 0]}>
        <capsuleGeometry args={[0.06, 0.2, 8, 16]} />
        <M color={SUIT} />
      </mesh>
      {/* cuff */}
      <mesh position={[0, -0.26, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.03, 16]} />
        <M color={SHIRT} />
      </mesh>
      {/* hand */}
      <group position={[0, -0.32, 0]} rotation={[0, wave, 0]}>
        <mesh scale={[0.9, 1.15, 0.55]}>
          <sphereGeometry args={[0.058, 20, 14]} />
          <M color={SKIN} rough={0.55} />
        </mesh>
        <mesh position={[0.045 * side, 0.01, 0.02]} rotation={[0, 0, 0.6 * side]} scale={[0.6, 1.2, 0.6]}>
          <capsuleGeometry args={[0.016, 0.04, 4, 8]} />
          <M color={SKIN} rough={0.55} />
        </mesh>
        <mesh position={[0, -0.06, 0.005]} scale={[0.85, 1, 0.5]}>
          <capsuleGeometry args={[0.035, 0.035, 4, 10]} />
          <M color={SKIN} rough={0.55} />
        </mesh>
      </group>
    </group>
  </group>
);

const Character: React.FC<{ t: number; amp: number; ampPrev: number; brow: number; pose: Pose }> = ({ t, amp, ampPrev, brow, pose }) => {
  // blink every ~3.3 s (deterministic)
  const bp = (t + 0.7) % 3.3;
  const blink = bp < 0.13 ? 1 - Math.abs(bp - 0.065) / 0.065 : 0;
  const open = Math.min(1, amp * 1.25);
  const breathe = Math.sin(t * 1.6) * 0.006;
  const nod = Math.max(0, amp - ampPrev) * 0.5;
  const headX = pose.headX + nod * 0.6 + Math.sin(t * 0.9) * 0.015;
  const headY = pose.headY + Math.sin(t * 0.55) * 0.04;
  const headZ = Math.sin(t * 0.7) * 0.02;
  const mouthW = 1 - open * 0.25;
  return (
    <group rotation={[pose.lean, Math.sin(t * 0.4) * 0.04 - 0.12, 0]} position={[0, breathe, 0]}>
      {/* torso: jacket */}
      <mesh position={[0, 0, 0]} scale={[1, 1, 0.66]}>
        <latheGeometry args={[TORSO, 48]} />
        <M color={SUIT} rough={0.75} />
      </mesh>
      {/* lapels / shirt V */}
      <mesh position={[0, 1.27, 0.17]} rotation={[0.22, 0, Math.PI]}>
        <coneGeometry args={[0.1, 0.24, 3]} />
        <M color={SHIRT} rough={0.5} />
      </mesh>
      <mesh position={[0, 1.24, 0.205]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.035, 0.17, 0.01]} />
        <M color={TIE} rough={0.45} />
      </mesh>
      <mesh position={[0, 1.33, 0.19]}>
        <boxGeometry args={[0.05, 0.035, 0.02]} />
        <M color={TIE} rough={0.45} />
      </mesh>
      <mesh position={[-0.11, 1.2, 0.19]} rotation={[0.25, 0, -0.45]}>
        <boxGeometry args={[0.07, 0.26, 0.02]} />
        <M color={SUIT_DARK} rough={0.7} />
      </mesh>
      <mesh position={[0.11, 1.2, 0.19]} rotation={[0.25, 0, 0.45]}>
        <boxGeometry args={[0.07, 0.26, 0.02]} />
        <M color={SUIT_DARK} rough={0.7} />
      </mesh>
      {/* crest pin */}
      <mesh position={[0.15, 1.17, 0.215]}>
        <circleGeometry args={[0.018, 20]} />
        <M color={TIE} emissive="#400" />
      </mesh>
      {/* neck */}
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.065, 0.075, 0.14, 20]} />
        <M color={SKIN} rough={0.55} />
      </mesh>
      {/* collar */}
      <mesh position={[0, 1.37, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.08, 0.018, 8, 24]} />
        <M color={SHIRT} />
      </mesh>

      <Arm side={-1} sx={pose.lsx} sz={pose.lsz} e={pose.le} wave={0} />
      <Arm side={1} sx={pose.rsx} sz={pose.rsz} e={pose.re} wave={0} />

      {/* HEAD */}
      <group position={[0, 1.62, 0.0]} rotation={[headX, headY, headZ]} scale={1.14}>
        <mesh scale={[0.9, 1.08, 0.95]} position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.19, 48, 32]} />
          <M color={SKIN} rough={0.55} />
        </mesh>
        {/* jaw / chin */}
        <mesh position={[0, -0.08, 0.04]} scale={[0.75, 0.6, 0.8]}>
          <sphereGeometry args={[0.15, 32, 24]} />
          <M color={SKIN} rough={0.55} />
        </mesh>
        {/* stubble */}
        <mesh position={[0, -0.095, 0.05]} scale={[0.76, 0.58, 0.8]}>
          <sphereGeometry args={[0.151, 32, 24, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
          <meshStandardMaterial color="#5a3f30" transparent opacity={0.35} roughness={0.9} />
        </mesh>
        {/* hair */}
        <mesh position={[0, 0.06, -0.012]} scale={[0.93, 1.06, 0.99]} rotation={[-0.25, 0, 0]}>
          <sphereGeometry args={[0.196, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <M color={HAIR} rough={0.85} />
        </mesh>
        <mesh position={[0, 0.0, -0.06]} scale={[0.92, 1.0, 0.9]}>
          <sphereGeometry args={[0.192, 40, 24, 0, Math.PI * 2, Math.PI * 0.1, Math.PI * 0.55]} />
          <meshStandardMaterial color={HAIR} roughness={0.85} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, 0.17, 0.08]} rotation={[0.9, 0, 0]} scale={[1.6, 0.6, 0.5]}>
          <sphereGeometry args={[0.07, 20, 12]} />
          <M color={HAIR} rough={0.85} />
        </mesh>
        {/* ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.168 * s, 0.01, -0.01]} scale={[0.45, 1, 0.75]}>
            <sphereGeometry args={[0.045, 16, 12]} />
            <M color={SKIN_DARK} rough={0.6} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.066 * s, 0.035, 0.152]} scale={[1.18, 1.18 * Math.max(0.08, 1 - blink), 1.18]}>
            <mesh scale={[1, 0.85, 0.6]}>
              <sphereGeometry args={[0.03, 20, 14]} />
              <M color="#fbfaf6" rough={0.25} />
            </mesh>
            <mesh position={[0.004 + headY * 0.012, 0.0 - headX * 0.02, 0.016]}>
              <sphereGeometry args={[0.017, 16, 12]} />
              <M color="#3b2618" rough={0.2} />
            </mesh>
            <mesh position={[0.006 + headY * 0.012, 0.0 - headX * 0.02, 0.028]}>
              <sphereGeometry args={[0.0085, 12, 8]} />
              <M color="#050505" rough={0.1} />
            </mesh>
            <mesh position={[0.011, 0.008, 0.033]}>
              <sphereGeometry args={[0.0035, 8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
        {/* brows */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.068 * s, 0.085 + brow * 0.018, 0.165]} rotation={[0.2, 0, (-0.12 + brow * 0.1) * s]}>
            <boxGeometry args={[0.07, 0.015, 0.02]} />
            <M color={HAIR} rough={0.9} />
          </mesh>
        ))}
        {/* nose */}
        <mesh position={[0, -0.005, 0.185]} scale={[0.75, 1.1, 0.9]}>
          <sphereGeometry args={[0.028, 16, 12]} />
          <M color={SKIN_DARK} rough={0.55} />
        </mesh>
        {/* mouth */}
        <group position={[0, -0.075, 0.158]}>
          <mesh scale={[0.055 * mouthW, 0.006 + 0.034 * open, 0.02]}>
            <sphereGeometry args={[1, 24, 16]} />
            <M color="#3a0f0d" rough={0.8} />
          </mesh>
          {open > 0.25 && (
            <mesh position={[0, 0.006 + 0.022 * open, 0.008]} scale={[0.04 * mouthW, 0.008, 0.012]}>
              <sphereGeometry args={[1, 16, 8]} />
              <M color="#f4f1e9" rough={0.3} />
            </mesh>
          )}
          {/* lips */}
          <mesh position={[0, 0.008 + 0.034 * open * 0.9, 0.006]} scale={[0.06 * mouthW, 0.009, 0.018]}>
            <sphereGeometry args={[1, 20, 10]} />
            <M color="#9c5a4a" rough={0.5} />
          </mesh>
          <mesh position={[0, -0.008 - 0.034 * open * 0.9, 0.006]} scale={[0.055 * mouthW, 0.011, 0.018]}>
            <sphereGeometry args={[1, 20, 10]} />
            <M color="#a5604f" rough={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Host3D: React.FC<{
  amp: number[]; // per-frame 0..1
  gestures: GestureKey[];
  stress: number[]; // word start times to raise the brows on
  width?: number;
  height?: number;
  x?: number; // horizontal placement of the character in world units
}> = ({ amp, gestures, stress, width = 1080, height = 800, x = -0.55 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = amp[Math.min(amp.length - 1, frame)] ?? 0;
  const ap = amp[Math.max(0, Math.min(amp.length - 1, frame - 2))] ?? 0;
  const brow = useMemo(() => {
    let b = 0;
    for (const s of stress) {
      const d = t - s;
      if (d > -0.05 && d < 0.6) b = Math.max(b, d < 0.1 ? (d + 0.05) / 0.15 : 1 - (d - 0.1) / 0.5);
    }
    return b;
  }, [t, stress]);
  const pose = poseAt(t, gestures);
  return (
    <ThreeCanvas width={width} height={height} style={{ position: 'absolute', left: 0, bottom: 0 }} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 22, position: [0, 1.4, 3.35], near: 0.1, far: 50 }}>
      <CameraAim />
      <ambientLight intensity={0.55} color="#9fb6ff" />
      <directionalLight position={[2.5, 3, 4]} intensity={2.1} color="#fff1e0" />
      <directionalLight position={[-3, 2, -2]} intensity={2.4} color="#ff3b2a" />
      <directionalLight position={[3, 1.5, -3]} intensity={1.4} color="#4f8dff" />
      <pointLight position={[0, 1.6, 2]} intensity={0.6} color="#ffffff" />
      <group position={[x, -0.07, 0]}>
        <Character t={t} amp={a} ampPrev={ap} brow={brow} pose={pose} />
      </group>
    </ThreeCanvas>
  );
};

const CameraAim: React.FC = () => {
  // r3f default camera looks down -z; aim it at the chest/head
  return <AimAt target={[0, 1.3, 0]} />;
};
const AimAt: React.FC<{ target: [number, number, number] }> = ({ target }) => {
  const { camera } = useThree();
  camera.lookAt(target[0], target[1], target[2]);
  return null;
};
