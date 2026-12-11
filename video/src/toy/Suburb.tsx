// Sunny toy suburb: road to the horizon, houses with gable roofs, lawns, fences, fluffy clouds. Plus party/desk/mansion props.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random } from 'remotion';
import { Block, mat } from './Toy';

const roofC = new Map<string, THREE.BufferGeometry>();
const roofGeo = (w: number, h: number, d: number) => {
  const k = `${w}|${h}|${d}`;
  if (!roofC.has(k)) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }); g.translate(0, 0, -d / 2); roofC.set(k, g);
  }
  return roofC.get(k)!;
};
export const Roof: React.FC<{ w: number; h: number; d: number; c: string; p: [number, number, number]; r?: number }> = ({ w, h, d, c, p, r = 0 }) =>
  <mesh geometry={roofGeo(w, h, d)} material={mat(c, 0.7)} position={p} rotation={[0, r, 0]} castShadow receiveShadow />;

const WALLS = ['#f4e6c8', '#bcd8ef', '#f2c6b4', '#cfe3c1', '#e8d3f0', '#f7f2e8', '#ffd9a0'];
const ROOFS = ['#b5473a', '#4a5a78', '#8a4b2e', '#5b6b4a', '#7a3f5c', '#3f4652'];

export const House: React.FC<{ x: number; z: number; rot: number; i: number; night?: number; party?: number; f?: number }> = ({ x, z, rot, i, night = 0, party = 0, f = 0 }) => {
  const wall = WALLS[i % WALLS.length], roof = ROOFS[i % ROOFS.length];
  const pc = ['#ff4fa3', '#4fd1ff', '#ffd23f', '#7cff6b'][Math.floor(f / 8 + i) % 4];
  const winEm = party > 0 ? pc : night > 0 ? '#ffc05a' : undefined;
  const winI = party > 0 ? 2.2 : night * 1.4;
  return <group position={[x, 0, z]} rotation={[0, rot, 0]}>
    <Block s={[7, 0.12, 8]} p={[0, 0.06, 1]} c={i % 2 ? '#79c35a' : '#6db851'} rad={0.04} />
    <Block s={[6, 4, 5]} p={[0, 2, 0]} c={wall} rad={0.08} />
    <Roof w={6.8} h={2.4} d={5.6} c={roof} p={[0, 4, 0]} />
    <Block s={[0.7, 1.8, 0.7]} p={[1.8, 5.2, -0.6]} c="#8a5a44" />
    <Block s={[1.2, 2.2, 0.12]} p={[0, 1.1, 2.52]} c="#7a4a2c" />
    <Block s={[0.12, 0.12, 0.12]} p={[0.35, 1.1, 2.6]} c="#ffd23f" metal={0.6} rough={0.3} />
    {[[-1.9, 1.6], [1.9, 1.6], [-1.9, 3.2], [1.9, 3.2], [0, 3.2]].map(([wx, wy], j) =>
      <group key={j}><Block s={[1.1, 1.0, 0.1]} p={[wx, wy, 2.53]} c={winEm ? '#ffe7a8' : '#a9d4f0'} rough={0.15} em={winEm} emI={winI} shadow={false} />
        <Block s={[1.3, 0.14, 0.18]} p={[wx, wy - 0.58, 2.56]} c="#ffffff" /></group>)}
    <Block s={[2.2, 0.2, 1.6]} p={[0, 0.1, 3.3]} c="#c9c1b0" />
    {Array.from({ length: 9 }).map((_, j) => <Block key={j} s={[0.14, 0.8, 0.1]} p={[-3.4 + j * 0.85, 0.4, 4.9]} c="#ffffff" />)}
    <Block s={[7, 0.12, 0.1]} p={[0, 0.62, 4.9]} c="#ffffff" />
    {party > 0 && <pointLight position={[0, 2, 3.6]} intensity={8 * party} distance={9} color={pc} />}
  </group>;
};

const Cloud: React.FC<{ x: number; y: number; z: number; s: number }> = ({ x, y, z, s }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 1, fog: false }), []);
  return <group position={[x, y, z]} scale={s}>
    {[[0, 0, 0, 3], [2.8, -0.6, 0.3, 2.3], [-2.8, -0.7, 0.2, 2.2], [1.2, 1.4, -0.3, 2.2], [-1.4, 1.0, 0.2, 2], [4.6, -1, 0, 1.5], [-4.5, -1.1, 0, 1.4]].map(([cx, cy, cz, r], i) =>
      <mesh key={i} position={[cx, cy, cz]} material={m}><sphereGeometry args={[r, 20, 14]} /></mesh>)}
  </group>;
};

export const Suburb: React.FC<{ lit: number; party?: number; f?: number }> = ({ lit, party = 0, f = 0 }) => <group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('#6db851')}><planeGeometry args={[400, 400]} /></mesh>
  <Block s={[6, 0.06, 300]} p={[0, 0.03, -120]} c="#4b4f57" rad={0.02} />
  {Array.from({ length: 40 }).map((_, i) => <Block key={i} s={[0.22, 0.02, 2]} p={[0, 0.08, 20 - i * 7]} c="#ffffff" rad={0.01} shadow={false} />)}
  {[-1, 1].map((sd) => <group key={sd}>
    <Block s={[0.18, 0.02, 300]} p={[sd * 2.7, 0.08, -120]} c="#ffffff" rad={0.01} shadow={false} />
    <Block s={[2.2, 0.16, 300]} p={[sd * 4.1, 0.08, -120]} c="#d6d0c4" rad={0.02} />
  </group>)}
  {Array.from({ length: 14 }).map((_, i) => [-1, 1].map((sd) => {
    const z = 8 - i * 11, idx = i * 2 + (sd > 0 ? 1 : 0);
    return <group key={`${i}${sd}`}>
      <House x={sd * 10.5} z={z} rot={sd > 0 ? -Math.PI / 2 : Math.PI / 2} i={idx} night={lit} party={party && i < 3 && sd < 0 ? party : 0} f={f} />
      {i % 2 === 0 && <group position={[sd * 5.8, 0, z + 4]}><Block s={[0.3, 1.4, 0.3]} p={[0, 0.7, 0]} c="#7a5234" /><Block s={[1.6, 1.4, 1.6]} p={[0, 2.0, 0]} c="#4fa356" rad={0.35} /><Block s={[1.1, 0.9, 1.1]} p={[0, 2.9, 0]} c="#5cb862" rad={0.3} /></group>}
    </group>;
  }))}
  {[[-30, 34, -90, 1.4], [18, 30, -110, 1.7], [42, 40, -80, 1.2], [-8, 44, -140, 2], [-55, 30, -60, 1.1], [60, 26, -130, 1.6]].map(([x, y, z, s], i) => <Cloud key={i} x={x} y={y} z={z} s={s} />)}
  {lit > 0.5 && <mesh position={[30, 40, -120]}><sphereGeometry args={[4, 24, 16]} /><meshBasicMaterial color="#fff6d8" fog={false} /></mesh>}
</group>;

// ---------- props ----------
export const Desk: React.FC<{ x: number; z: number; rot?: number; glow?: number }> = ({ x, z, rot = 0, glow = 1 }) => <group position={[x, 0, z]} rotation={[0, rot, 0]}>
  <Block s={[2.2, 0.12, 1.1]} p={[0, 1.05, 0]} c="#9a6a44" />
  {[[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].map(([lx, lz], i) => <Block key={i} s={[0.1, 1.0, 0.1]} p={[lx, 0.5, lz]} c="#6b4a2e" />)}
  <Block s={[0.9, 0.05, 0.6]} p={[0, 1.14, 0.05]} c="#2a2d34" />
  <Block s={[0.9, 0.6, 0.05]} p={[0, 1.44, -0.25]} r={[-0.25, 0, 0]} c="#2a2d34" />
  <Block s={[0.8, 0.5, 0.02]} p={[0, 1.44, -0.22]} r={[-0.25, 0, 0]} c="#8fd3ff" em="#6fc3ff" emI={glow * 0.9} shadow={false} />
  <pointLight position={[0, 1.6, 0.4]} intensity={0.7 * glow} distance={3} color="#8fd3ff" />
</group>;

export const Papers: React.FC<{ x: number; z: number; n: number }> = ({ x, z, n }) => <group position={[x, 1.11, z]}>
  {Array.from({ length: Math.max(0, Math.floor(n)) }).map((_, i) => <Block key={i} s={[0.5, 0.05, 0.36]} p={[0, i * 0.055, 0]} r={[0, (random(`pp${i}`) - 0.5) * 0.3, 0]} c="#ffffff" rad={0.01} />)}
</group>;

export const Mansion: React.FC<{ x: number; z: number; rot?: number; f?: number }> = ({ x, z, rot = 0 }) => <group position={[x, 0, z]} rotation={[0, rot, 0]}>
  <Block s={[22, 0.15, 16]} p={[0, 0.07, 2]} c="#5cb862" rad={0.04} />
  <Block s={[16, 7, 8]} p={[0, 3.5, 0]} c="#fbf6ea" rad={0.1} />
  <Block s={[8, 4, 7]} p={[0, 9, 0]} c="#fbf6ea" rad={0.1} />
  <Roof w={17.5} h={3} d={9} c="#d4a017" p={[0, 7, 0]} /><Roof w={9} h={2.4} d={7.6} c="#d4a017" p={[0, 11, 0]} />
  {[-6, -3, 0, 3, 6].map((cx) => <mesh key={cx} position={[cx, 3.5, 4.6]} castShadow material={mat('#ffffff', 0.4)}><cylinderGeometry args={[0.35, 0.4, 7, 16]} /></mesh>)}
  <Block s={[16, 0.5, 1.6]} p={[0, 7, 4.6]} c="#ffffff" />
  <Block s={[2.4, 3.6, 0.2]} p={[0, 1.8, 4.05]} c="#7a4a2c" />
  {[-5, -2.5, 2.5, 5].map((wx) => [2.2, 5].map((wy) => <Block key={`${wx}${wy}`} s={[1.3, 1.5, 0.1]} p={[wx, wy, 4.06]} c="#a9d4f0" rough={0.1} shadow={false} />))}
  <Block s={[8, 0.2, 3]} p={[0, 0.1, 7.5]} c="#7fd3f7" rough={0.05} />
</group>;

export const Notes: React.FC<{ x: number; z: number; f: number }> = ({ x, z, f }) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d')!;
    g.font = 'bold 110px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#1b1410'; g.strokeText('♪', 64, 64); g.fillStyle = '#ffd23f'; g.fillText('♪', 64, 64);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return <group position={[x, 0, z]}>{Array.from({ length: 8 }).map((_, i) => {
    const t = ((f + i * 11) % 80) / 80;
    return <sprite key={i} position={[Math.sin(i * 1.7) * 3 + Math.sin(f / 12 + i) * 0.4, 2 + t * 6, Math.cos(i * 2.3) * 1.5]} scale={[0.9, 0.9, 1]}>
      <spriteMaterial map={tex} transparent opacity={Math.sin(t * Math.PI)} depthWrite={false} /></sprite>;
  })}</group>;
};
