// "In This World" style: blocky 3D toy world. Characters, city, lights, shadows, camera moves.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as luckiest } from '@remotion/google-fonts/LuckiestGuy';
import { Suburb, Desk, Papers, Mansion, Notes } from './Suburb';

const fCap = luckiest('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
const W = 1080, H = 1920;
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const D = Math.PI / 180;

// ---------- types ----------
export type Look = { shirt?: string; pants?: string; skin?: string; hair?: 'short' | 'spiky' | 'long' | 'bald' | 'cap'; hairColor?: string; hood?: boolean; glasses?: boolean; shades?: boolean; tie?: string; hold?: 'phone' | 'briefcase' | 'cash'; partyHat?: boolean; headband?: string };
export type Actor = {
  id: string; x: number; z?: number; rot?: number; pose?: string; then?: string; at?: number; face?: string; thenFace?: string;
  to?: [number, number]; moveAt?: number; moveEnd?: number; talk?: boolean; label?: string; labelTo?: string; labelAt?: number; labelColor?: string; labelToColor?: string; hideAt?: number; s?: number; bubble?: string; bubbleAt?: number; bubbleEnd?: number;
};
export type Cam = { from: [number, number, number]; to?: [number, number, number]; look: [number, number, number]; lookTo?: [number, number, number]; fov?: number };
export type Beat = {
  say: string; audio?: string; dur: number; set: string; time?: 'day' | 'dusk' | 'night'; cam: Cam; shake?: number; shakeAt?: number;
  actors?: Actor[]; crowd?: number; crowdMode?: 'walk' | 'dance' | 'party' | 'old' | 'stand'; crowdArea?: [number, number, number, number]; caps?: 'single'; party?: number; props?: { type: string; x?: number; z?: number; at?: number; text?: string; color?: string; rot?: number }[];
  head?: string; headAt?: number; headColor?: string; sfx?: { n: string; at?: number; v?: number }[];
};
export type ToyProps = { channel: string; cast: Record<string, Look>; beats: Beat[]; music?: string; musicVolume?: number };
export const toyLength = (b: Beat[]) => Math.max(1, b.reduce((a, s) => a + s.dur, 0));

// ---------- caches ----------
const geoC = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r = 0.06) => {
  const k = `${w}|${h}|${d}|${r}`;
  if (!geoC.has(k)) geoC.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
  return geoC.get(k)!;
};
const matC = new Map<string, THREE.Material>();
export const mat = (c: string, rough = 0.55, metal = 0, em?: string, emI = 1) => {
  const k = `${c}|${rough}|${metal}|${em}|${emI}`;
  if (!matC.has(k)) matC.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, emissive: em ?? '#000', emissiveIntensity: em ? emI : 0 }));
  return matC.get(k)!;
};

export const Block: React.FC<{ s: [number, number, number]; p?: [number, number, number]; r?: [number, number, number]; c: string; rough?: number; metal?: number; em?: string; emI?: number; rad?: number; shadow?: boolean }> =
  ({ s, p = [0, 0, 0], r = [0, 0, 0], c, rough, metal, em, emI, rad, shadow = true }) =>
    <mesh geometry={rbox(s[0], s[1], s[2], rad ?? 0.06)} material={mat(c, rough, metal, em, emI)} position={p} rotation={r} castShadow={shadow} receiveShadow />;

// ---------- canvas textures (faces, labels) ----------
const texC = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  if (texC.has(key)) return texC.get(key)!;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texC.set(key, t); return t;
}

function faceTex(face: string, blink: boolean, open: boolean, glasses?: boolean, shades?: boolean) {
  return canvasTex(`f|${face}|${blink}|${open}|${glasses}|${shades}`, 256, 256, (g) => {
    const ink = '#1b1410';
    g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = ink; g.strokeStyle = ink;
    const ex = [86, 170], ey = 118;
    const wide = face === 'shock' || face === 'scared';
    // blush
    g.fillStyle = 'rgba(255,120,110,0.28)'; [56, 200].forEach((x) => { g.beginPath(); g.ellipse(x, 160, 20, 11, 0, 0, 7); g.fill(); });
    g.fillStyle = ink;
    if (shades) {
      g.beginPath(); g.roundRect(44, 92, 76, 48, 14); g.roundRect(136, 92, 76, 48, 14); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(118, 108); g.lineTo(138, 108); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(56, 100, 22, 8); g.fillRect(148, 100, 22, 8); g.fillStyle = ink;
    } else ex.forEach((x) => {
      if (blink) { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 16, ey + 4); g.lineTo(x + 16, ey + 4); g.stroke(); return; }
      if (face === 'happy' || face === 'cheer') { g.lineWidth = 10; g.beginPath(); g.arc(x, ey + 14, 18, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
      if (face === 'smug') { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 18, ey + 2); g.lineTo(x + 18, ey); g.stroke(); g.beginPath(); g.ellipse(x, ey + 12, 10, 8, 0, 0, Math.PI); g.fill(); return; }
      const r = wide ? 22 : 15;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, r, r * 1.2, 0, 0, 7); g.fill();
      g.lineWidth = 5; g.stroke();
      g.fillStyle = ink; g.beginPath(); g.ellipse(x + 2, ey + 3, wide ? 9 : 10, wide ? 10 : 13, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, ey - 4, 4, 0, 7); g.fill(); g.fillStyle = ink;
    });
    g.lineWidth = 10;
    const brow = (x1: number, y1: number, x2: number, y2: number) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (face === 'angry') { brow(62, 78, 108, 94); brow(148, 94, 194, 78); }
    else if (face === 'sad' || face === 'scared' || face === 'worried') { brow(64, 92, 106, 80); brow(150, 80, 192, 92); }
    else if (wide) { brow(66, 70, 106, 66); brow(150, 66, 190, 70); }
    else if (!shades) { brow(68, 82, 104, 80); brow(152, 80, 188, 82); }
    if (glasses && !shades) { g.lineWidth = 7; [86, 170].forEach((x) => { g.beginPath(); g.arc(x, ey, 30, 0, 7); g.stroke(); }); brow(116, 116, 140, 116); }
    // mouth
    g.fillStyle = ink; g.lineWidth = 10;
    if (open) { g.beginPath(); g.ellipse(128, 192, 22, 18, 0, 0, 7); g.fill(); g.fillStyle = '#e0605a'; g.beginPath(); g.ellipse(128, 200, 12, 7, 0, 0, 7); g.fill(); }
    else if (wide) { g.beginPath(); g.ellipse(128, 196, 18, 26, 0, 0, 7); g.fill(); }
    else if (face === 'happy' || face === 'cheer') { g.beginPath(); g.moveTo(92, 176); g.quadraticCurveTo(128, 236, 164, 176); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, 176, 56, 10); }
    else if (face === 'sad' || face === 'angry' || face === 'worried') { g.beginPath(); g.moveTo(100, 204); g.quadraticCurveTo(128, 180, 156, 204); g.stroke(); }
    else if (face === 'smug') { g.beginPath(); g.moveTo(104, 194); g.quadraticCurveTo(140, 204, 166, 178); g.stroke(); }
    else if (face === 'neutral') { g.beginPath(); g.moveTo(108, 194); g.lineTo(148, 194); g.stroke(); }
    else { g.beginPath(); g.moveTo(100, 184); g.quadraticCurveTo(128, 212, 156, 184); g.stroke(); }
  });
}

function bubbleTex(text: string) {
  return canvasTex(`b|${text}`, 512, 256, (g) => {
    let fs = 96; g.font = `900 ${fs}px Arial, sans-serif`; while (g.measureText(text).width > 400 && fs > 36) { fs -= 4; g.font = `900 ${fs}px Arial, sans-serif`; }
    const w = Math.min(480, g.measureText(text).width + 80);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1b1410'; g.lineWidth = 8;
    g.beginPath(); g.roundRect((512 - w) / 2, 20, w, 150, 30); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(206, 166); g.lineTo(240, 230); g.lineTo(262, 166); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(208, 160, 52, 10);
    g.fillStyle = '#1b1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 98);
  });
}

function labelTex(text: string, color: string) {
  return canvasTex(`l|${text}|${color}`, 512, 160, (g) => {
    let fs = 92; g.font = `${fs}px "${fCap}"`; while (g.measureText(text).width > 430 && fs > 40) { fs -= 4; g.font = `${fs}px "${fCap}"`; }
    const w = Math.min(500, g.measureText(text).width + 70);
    g.fillStyle = 'rgba(15,12,10,0.82)'; g.beginPath(); g.roundRect((512 - w) / 2, 18, w, 124, 40); g.fill();
    g.lineWidth = 6; g.strokeStyle = color; g.stroke();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 88);
  });
}

// ---------- poses (deg): armL fwd/out, armR fwd/out, legL, legR, lean, headTilt ----------
const POSES: Record<string, number[]> = {
  stand: [4, 6, 4, 6, 0, 0, 0, 0], point: [4, 6, 88, 4, 0, 0, 2, 0], shock: [10, 150, 10, 150, 6, -6, -8, -10],
  cheer: [0, 165, 0, 165, 0, 0, 0, -6], hold: [55, 10, 55, 10, 0, 0, 3, 6], think: [5, 6, 140, 30, 0, 0, 0, 8],
  sad: [0, 3, 0, 3, 0, 0, 10, 18], shrug: [30, 40, 30, 40, 0, 0, 0, 0], scared: [110, 20, 110, 20, 8, -8, -10, -6],
  phone: [4, 6, 70, 10, 0, 0, 4, 14], wave: [4, 6, 0, 160, 0, 0, 0, 0], facepalm: [5, 6, 150, -10, 0, 0, 12, 14],
};
function pose(name: string, f: number): number[] {
  if (name === 'type') { const q = Math.sin(f * 1.6) * 9; return [62 + q, 8, 62 - q, 8, 0, 0, 6, 10]; }
  if (name === 'dance') { const q = Math.sin(f / 4); return [20 + 140 * Math.max(0, q), 40, 20 + 140 * Math.max(0, -q), 40, 10 * q, -10 * q, 0, 8 * q]; }
  if (name === 'walk' || name === 'run') {
    const r = name === 'run', s = Math.sin(f * (r ? 0.5 : 0.3)), A = r ? 60 : 32;
    return [-A * s, 6, A * s, 6, A * s, -A * s, r ? 14 : 3, 0];
  }
  return POSES[name] ?? POSES.stand;
}

// ---------- character ----------
const Hair: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hairColor ?? '#3a2618', h = look.hair ?? 'short';
  if (look.hood) return <><Block s={[0.8, 0.3, 0.76]} p={[0, 0.42, -0.02]} c={look.shirt ?? '#e07a2e'} rad={0.12} /><Block s={[0.16, 0.66, 0.74]} p={[-0.39, 0.06, -0.02]} c={look.shirt ?? '#e07a2e'} /><Block s={[0.16, 0.66, 0.74]} p={[0.39, 0.06, -0.02]} c={look.shirt ?? '#e07a2e'} /><Block s={[0.8, 0.7, 0.16]} p={[0, 0.06, -0.38]} c={look.shirt ?? '#e07a2e'} /></>;
  if (h === 'bald') return null;
  if (h === 'cap') return <><Block s={[0.76, 0.2, 0.74]} p={[0, 0.42, 0]} c={c} rad={0.1} /><Block s={[0.7, 0.05, 0.3]} p={[0, 0.34, 0.45]} c={c} /></>;
  if (h === 'spiky') return <>{[-0.24, 0, 0.24].map((x, i) => <Block key={i} s={[0.24, 0.26, 0.6]} p={[x, 0.44 + (i === 1 ? 0.06 : 0), -0.04]} r={[0, 0, (x * -1.2)]} c={c} />)}<Block s={[0.74, 0.16, 0.72]} p={[0, 0.34, -0.02]} c={c} /></>;
  if (h === 'long') return <><Block s={[0.76, 0.2, 0.74]} p={[0, 0.38, -0.01]} c={c} /><Block s={[0.78, 0.8, 0.2]} p={[0, -0.04, -0.33]} c={c} /></>;
  return <><Block s={[0.74, 0.18, 0.72]} p={[0, 0.38, -0.02]} c={c} rad={0.08} /><Block s={[0.74, 0.3, 0.14]} p={[0, 0.2, -0.32]} c={c} /></>;
};

export const Person: React.FC<{ a: Actor; look: Look; f: number; fps: number; dur: number }> = ({ a, look, f, fps, dur }) => {
  const sec = f / fps;
  if (a.hideAt !== undefined && sec >= a.hideAt) return null;
  const mv = a.to ? ease(clamp01((sec - (a.moveAt ?? 0)) / Math.max(0.1, (a.moveEnd ?? dur / fps) - (a.moveAt ?? 0)))) : 0;
  const x = a.to ? lerp(a.x, a.to[0], mv) : a.x, z = a.to ? lerp(a.z ?? 0, a.to[1], mv) : a.z ?? 0;
  const moving = !!a.to && mv > 0 && mv < 1;
  const heading = a.to && a.rot === undefined ? Math.atan2(a.to[0] - a.x, a.to[1] - (a.z ?? 0)) : (a.rot ?? 0) * D;
  const base = moving && !['walk', 'run'].includes(a.pose ?? '') ? 'walk' : (a.pose ?? 'stand');
  const k = a.then ? clamp01((sec - (a.at ?? 0.5)) * fps / 5) : 0;
  const pa = pose(base, f), pb = a.then ? pose(a.then, f) : pa;
  const P = pa.map((v, i) => lerp(v, pb[i], ease(k)) * D);
  const cur = k > 0.5 ? a.then! : base;
  const idle = ['walk', 'run'].includes(cur) ? 0 : Math.sin(f / 11 + a.x) * 0.025;
  const bob = cur === 'run' ? Math.abs(Math.sin(f * 0.5)) * 0.12 : cur === 'walk' ? Math.abs(Math.sin(f * 0.3)) * 0.05 : cur === 'cheer' ? Math.abs(Math.sin(f / 4)) * 0.2 : 0;
  const face = a.thenFace && sec >= (a.at ?? 0.5) ? a.thenFace : a.face ?? 'smile';
  const blink = f % 87 < 3 && !['shock', 'scared'].includes(face);
  const open = !!a.talk && Math.floor(f / 3) % 2 === 0;
  const skin = look.skin ?? '#f6c9a0', shirt = look.shirt ?? '#4a7bd0', pants = look.pants ?? '#2e3440';
  const [aLf, aLo, aRf, aRo, lL, lR, lean, tilt] = P;
  const lab = a.label && (a.labelTo && sec >= (a.labelAt ?? 99) ? a.labelTo : a.label);
  const labCol = a.labelTo && sec >= (a.labelAt ?? 99) ? (a.labelToColor ?? '#ffd23f') : (a.labelColor ?? '#ffffff');
  const lp = a.labelTo ? spring({ frame: f - (a.labelAt ?? 0) * fps, fps, config: { damping: 8, stiffness: 160 } }) : 1;
  const s = a.s ?? 1;
  const arm = (side: 1 | -1, fwd: number, out: number) => (
    <group position={[side * 0.5, 0.7, 0]} rotation={[-fwd, 0, side * out]}>
      <Block s={[0.24, 0.62, 0.26]} p={[0, -0.28, 0]} c={shirt} />
      <Block s={[0.22, 0.2, 0.22]} p={[0, -0.66, 0]} c={skin} />
      {side === -1 && look.hold === 'phone' && <Block s={[0.2, 0.34, 0.04]} p={[0, -0.74, 0.14]} r={[-0.4, 0, 0]} c="#16181c" em="#6fc3ff" emI={0.25} />}
      {side === -1 && look.hold === 'briefcase' && <Block s={[0.5, 0.36, 0.14]} p={[0, -0.92, 0]} c="#6b4a2e" />}
      {side === -1 && look.hold === 'cash' && <Block s={[0.34, 0.1, 0.2]} p={[0, -0.78, 0.1]} c="#7cc47f" />}
    </group>
  );
  return (
    <group position={[x, bob, z]} rotation={[0, heading, 0]} scale={s}>
      {[[1, lL], [-1, lR]].map(([side, ang]) => <group key={side} position={[side * 0.18, 0.8, 0]} rotation={[-ang, 0, 0]}>
        <Block s={[0.32, 0.72, 0.34]} p={[0, -0.36, 0]} c={pants} /><Block s={[0.34, 0.14, 0.44]} p={[0, -0.76, 0.05]} c="#22252b" /></group>)}
      <group position={[0, 0.8, 0]} rotation={[lean + idle, 0, 0]}>
        <Block s={[0.76, 0.8, 0.42]} p={[0, 0.38, 0]} c={shirt} rad={0.08} />
        {look.tie && <Block s={[0.11, 0.52, 0.03]} p={[0, 0.44, 0.215]} c={look.tie} />}
        {look.tie && <Block s={[0.36, 0.12, 0.03]} p={[0, 0.74, 0.215]} c="#f4f1ea" />}
        {arm(1, aLf, aLo)}{arm(-1, aRf, aRo)}
        <group position={[0, 1.15, 0]} rotation={[tilt, Math.sin(f / 37 + a.x) * 0.06, 0]}>
          <Block s={[0.74, 0.72, 0.7]} p={[0, 0, 0]} c={skin} rad={0.24} />
          <mesh position={[0, -0.02, 0.345]}><planeGeometry args={[0.68, 0.68]} /><meshStandardMaterial map={faceTex(face, blink, open, look.glasses, look.shades)} transparent roughness={0.7} /></mesh>
          <Hair look={look} />
          {look.headband && <Block s={[0.78, 0.13, 0.74]} p={[0, 0.2, 0]} c={look.headband} rad={0.05} />}
          {look.partyHat && <mesh position={[0.1, 0.72, 0]} rotation={[0, 0, -0.2]} castShadow material={mat(['#ff4fa3', '#4fd1ff', '#ffd23f'][Math.abs(Math.round(a.x * 7)) % 3], 0.5)}><coneGeometry args={[0.2, 0.55, 16]} /></mesh>}
        </group>
      </group>
      {a.bubble && sec >= (a.bubbleAt ?? 0) && sec < (a.bubbleEnd ?? 99) && (() => { const bp = spring({ frame: f - (a.bubbleAt ?? 0) * fps, fps, config: { damping: 9, stiffness: 200 } });
        return <sprite position={[0.5, 3.0, 0]} scale={[1.7 * bp / s, 0.85 * bp / s, 1]}><spriteMaterial map={bubbleTex(a.bubble!)} transparent depthWrite={false} /></sprite>; })()}
      {lab && <sprite position={[0, 3.05, 0]} scale={[1.9 * lp / s, 0.6 * lp / s, 1]}><spriteMaterial map={labelTex(lab, labCol)} transparent depthWrite={false} /></sprite>}
    </group>
  );
};

// ---------- sky + sets ----------
export const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float k = smoothstep(-0.05, 0.55, vP.y); gl_FragColor = vec4(mix(bottom, top, k), 1.0); }',
  }), [top, bottom]);
  return <mesh material={m}><sphereGeometry args={[300, 32, 16]} /></mesh>;
};

export const TIMES = {
  day: { top: '#5aa8f0', bottom: '#cfe8ff', fog: '#cfe2f5', sun: '#fff1d6', sunI: 3.2, hemi: 0.75, lit: 0 },
  dusk: { top: '#3b3f8f', bottom: '#ff9e6b', fog: '#e9a27c', sun: '#ffb27a', sunI: 2.0, hemi: 0.7, lit: 0.7 },
  night: { top: '#070b1e', bottom: '#1e2a55', fog: '#141c3a', sun: '#8fa8ff', sunI: 0.6, hemi: 0.35, lit: 1 },
};

export const Building: React.FC<{ x: number; z: number; w: number; h: number; d: number; c: string; lit: number; seed: number }> = ({ x, z, w, h, d, c, lit, seed }) => {
  const rows = Math.floor((h - 1) / 1.1), cols = Math.max(1, Math.floor((w - 0.4) / 0.9));
  return <group position={[x, 0, z]}>
    <Block s={[w, h, d]} p={[0, h / 2, 0]} c={c} rad={0.1} />
    <Block s={[w + 0.15, 0.25, d + 0.15]} p={[0, h + 0.05, 0]} c="#d9d2c4" />
    {Array.from({ length: rows * cols }).map((_, i) => {
      const r = Math.floor(i / cols), cc = i % cols, on = random(`w${seed}-${i}`) < 0.55;
      return <Block key={i} s={[0.5, 0.62, 0.05]} p={[-w / 2 + 0.45 + cc * ((w - 0.9) / Math.max(1, cols - 1 || 1)) + (cols === 1 ? w / 2 - 0.45 : 0), 1.1 + r * 1.1, d / 2 + 0.02]}
        c={on && lit > 0 ? '#ffd98a' : '#9fc6e0'} rough={0.2} em={on && lit > 0 ? '#ffc05a' : undefined} emI={lit * 1.4} shadow={false} />;
    })}
  </group>;
};

export const Tree: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => <group position={[x, 0, z]} scale={s}>
  <Block s={[0.3, 1.2, 0.3]} p={[0, 0.6, 0]} c="#7a5234" /><Block s={[1.3, 1.1, 1.3]} p={[0, 1.65, 0]} c="#4fa356" rad={0.2} /><Block s={[0.9, 0.7, 0.9]} p={[0.1, 2.4, 0.05]} c="#5cb862" rad={0.2} /></group>;

export const Lamp: React.FC<{ x: number; z: number; lit: number }> = ({ x, z, lit }) => <group position={[x, 0, z]}>
  <Block s={[0.14, 3.2, 0.14]} p={[0, 1.6, 0]} c="#2f3440" metal={0.4} /><Block s={[0.7, 0.12, 0.14]} p={[0.3, 3.2, 0]} c="#2f3440" />
  <Block s={[0.34, 0.18, 0.3]} p={[0.55, 3.08, 0]} c="#fff3c4" em="#ffd27a" emI={lit * 3} shadow={false} />
  {lit > 0.3 && <pointLight position={[0.55, 2.8, 0]} intensity={lit * 6} distance={7} color="#ffc977" />}
</group>;

export const Car: React.FC<{ x: number; z: number; c: string; rot?: number }> = ({ x, z, c, rot = 0 }) => <group position={[x, 0, z]} rotation={[0, rot * D, 0]}>
  <Block s={[1.9, 0.6, 1.0]} p={[0, 0.55, 0]} c={c} rad={0.15} /><Block s={[1.1, 0.5, 0.92]} p={[-0.1, 1.05, 0]} c={c} rad={0.15} />
  <Block s={[1.0, 0.38, 0.94]} p={[-0.1, 1.06, 0]} c="#9cc9e6" rough={0.1} />
  {[-0.62, 0.62].map((wx) => [-0.5, 0.5].map((wz) => <mesh key={`${wx}${wz}`} position={[wx, 0.3, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow material={mat('#1d1f24')}><cylinderGeometry args={[0.28, 0.28, 0.2, 16]} /></mesh>))}
  <Block s={[0.06, 0.16, 0.24]} p={[0.96, 0.62, 0.3]} c="#fffbe8" em="#fff2b0" emI={1.5} shadow={false} /><Block s={[0.06, 0.16, 0.24]} p={[0.96, 0.62, -0.3]} c="#fffbe8" em="#fff2b0" emI={1.5} shadow={false} />
</group>;

export const City: React.FC<{ lit: number }> = ({ lit }) => <group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('#7d8a7a')}><planeGeometry args={[200, 200]} /></mesh>
  <Block s={[60, 0.1, 5]} p={[0, 0.05, 4.5]} c="#4a4e57" rad={0.02} />
  {Array.from({ length: 16 }).map((_, i) => <Block key={i} s={[1.4, 0.02, 0.18]} p={[-30 + i * 4, 0.11, 4.5]} c="#f3efe2" rad={0.01} shadow={false} />)}
  <Block s={[60, 0.22, 4]} p={[0, 0.11, 0.2]} c="#cfc6b5" rad={0.04} />
  {Array.from({ length: 30 }).map((_, i) => <Block key={i} s={[1.96, 0.02, 1.96]} p={[-29 + i * 2, 0.23, 0.2]} c={i % 2 ? '#c4baa7' : '#d5ccbb'} rad={0.01} shadow={false} />)}
  {[[-9, '#e8a87c', 5.5, 4], [-4.6, '#f2d37a', 8, 4.2], [-0.3, '#9ec79b', 6.5, 4], [4, '#c7a6e0', 9, 4.4], [8.6, '#f0a6a6', 6, 4.2], [13, '#a6c8f0', 7.5, 4]].map(([x, c, h, w], i) =>
    <Building key={i} x={x as number} z={-4.2} w={w as number} h={h as number} d={4} c={c as string} lit={lit} seed={i} />)}
  {[[-7, '#8a94a6', 14], [-1, '#6f7c92', 18], [6, '#7f8aa0', 15], [12, '#6a768c', 20]].map(([x, c, h], i) => <Building key={`b${i}`} x={x as number} z={-14} w={5} h={h as number} d={5} c={c as string} lit={lit} seed={i + 20} />)}
  {[-6.8, -2.4, 2, 6.2, 10.6].map((x, i) => i % 2 ? <Lamp key={i} x={x} z={1.9} lit={lit} /> : <Tree key={i} x={x} z={1.9} s={0.8} />)}
  <Car x={-3.5} z={5.3} c="#e0483e" /><Car x={6} z={3.7} c="#3e8be0" rot={180} />
</group>;

const Bedroom: React.FC<{ lit: number }> = () => <group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('#b98a5e')}><planeGeometry args={[40, 40]} /></mesh>
  <Block s={[14, 8, 0.3]} p={[0, 4, -3]} c="#a9c4d9" /><Block s={[0.3, 8, 10]} p={[-5, 4, 2]} c="#9cb8cd" />
  <Block s={[2.6, 2.2, 0.1]} p={[1.8, 3.6, -2.84]} c="#ffe9b8" em="#ffd88a" emI={0.6} shadow={false} />
  <Block s={[2.8, 0.12, 2.4]} p={[1.8, 2.4, -2.8]} c="#f4f1ea" />
  <Block s={[2.4, 0.5, 3.6]} p={[-1.6, 0.25, -0.9]} c="#7a5234" /><Block s={[2.3, 0.35, 3.4]} p={[-1.6, 0.66, -0.9]} c="#f4f1ea" rad={0.15} />
  <Block s={[2.34, 0.22, 2.2]} p={[-1.6, 0.86, -0.3]} c="#e07a5f" rad={0.1} /><Block s={[1.0, 0.24, 0.6]} p={[-1.6, 0.94, -2.3]} c="#ffffff" rad={0.12} />
  <Block s={[0.8, 0.9, 0.7]} p={[0.3, 0.45, -2.2]} c="#7a5234" /><Block s={[0.24, 0.3, 0.24]} p={[0.3, 1.05, -2.2]} c="#ffd27a" em="#ffc05a" emI={1.2} />
</group>;

const SETS: Record<string, React.FC<{ lit: number }>> = { city: City, bedroom: Bedroom };

// ---------- camera ----------
export const CamRig: React.FC<{ cam: Cam; k: number; f: number; shake: number }> = ({ cam, k, f, shake }) => {
  const { camera } = useThree();
  const e = ease(k);
  const p = cam.to ? cam.from.map((v, i) => lerp(v, cam.to![i], e)) : cam.from;
  const l = cam.lookTo ? cam.look.map((v, i) => lerp(v, cam.lookTo![i], e)) : cam.look;
  const hand = [Math.sin(f / 23) * 0.03, Math.sin(f / 31) * 0.02, 0];
  const sh = [(random(`s${f}`) - 0.5) * shake, (random(`t${f}`) - 0.5) * shake, 0];
  camera.position.set(p[0] + hand[0] + sh[0], p[1] + hand[1] + sh[1], p[2]);
  (camera as THREE.PerspectiveCamera).fov = cam.fov ?? 40; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

// ---------- props ----------
const Coins: React.FC<{ x: number; z: number; f: number; at: number; fps: number }> = ({ x, z, f, at, fps }) => {
  const lf = f - at * fps; if (lf < 0) return null;
  return <group position={[x, 0, z]}>{Array.from({ length: 26 }).map((_, i) => {
    const a = random(`ca${i}`) * Math.PI * 2, sp = 0.05 + random(`cs${i}`) * 0.05, up = 0.16 + random(`cu${i}`) * 0.1;
    const t = lf; const y = 2.6 + up * t - 0.009 * t * t;
    return y > -1 ? <mesh key={i} position={[Math.cos(a) * sp * t, Math.max(0.05, y), Math.sin(a) * sp * t]} rotation={[t * 0.3 + i, t * 0.2, 0]} material={mat('#ffcf3f', 0.25, 0.8, '#ffb300', 0.35)} castShadow>
      <cylinderGeometry args={[0.13, 0.13, 0.04, 14]} /></mesh> : null;
  })}</group>;
};

// ---------- beat ----------
const BeatView: React.FC<{ b: Beat; cast: Record<string, Look> }> = ({ b, cast }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T = TIMES[b.time ?? 'day'];
  const Set = SETS[b.set] ?? City;
  const ar = b.crowdArea;
  const crowd = useMemo(() => Array.from({ length: b.crowd ?? 0 }).map((_, i) => ({
    x: ar ? ar[0] + random(`cx${i}`) * (ar[1] - ar[0]) : (() => { const n = Math.max(1, b.crowd ?? 1); let v = -11 + (i + 0.5) * (22 / n) + (random(`cx${i}`) - 0.5) * 1.2; if (Math.abs(v) < 1.6) v += v < 0 ? -1.8 : 1.8; return v; })(),
    z: ar ? ar[2] + random(`cz${i}`) * (ar[3] - ar[2]) : -1.7 + random(`cz${i}`) * 1.3, dir: random(`cd${i}`) < 0.5 ? 1 : -1,
    look: { shirt: ['#e0483e', '#3e8be0', '#f2b134', '#5cb862', '#a06cd5', '#f07aa0', '#ffffff'][i % 7], pants: ['#2e3440', '#3b4a6b', '#5a4632'][i % 3],
      skin: ['#f6c9a0', '#d9a066', '#8d5a3b', '#f2d2b6'][i % 4], hair: (['short', 'long', 'spiky', 'cap', 'bald'] as const)[i % 5],
      hairColor: b.crowdMode === 'old' ? '#d8d8d8' : ['#3a2618', '#111', '#c9862f', '#7a3b1e'][i % 4], partyHat: b.crowdMode === 'party' || b.crowdMode === 'old' } as Look,
    label: ['$12,430', '$87', '$1.2M', '$540', '$3,900', '$71,000', '$9', '$260,000'][i % 8],
  })), [b.crowd]);
  const shake = b.shake ? Math.max(0, 1 - (f / fps - (b.shakeAt ?? 0)) / b.shake) * (f / fps >= (b.shakeAt ?? 0) ? 0.25 : 0) : 0;
  return (
    <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.1, far: 800 }}
      onCreated={({ gl, scene }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.fog = new THREE.Fog(T.fog, b.set === 'suburb' ? 40 : 18, b.set === 'suburb' ? 160 : 70); }}>
      <CamRig cam={b.cam} k={clamp01(f / b.dur)} f={f} shake={shake} />
      <Sky top={T.top} bottom={T.bottom} />
      <hemisphereLight args={[T.top, '#6b5a48', T.hemi]} />
      <ambientLight intensity={0.12} />
      <directionalLight position={[9, 12, 7]} intensity={T.sunI} color={T.sun} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-bias={-0.0004} />
      {b.set === 'suburb' ? <Suburb lit={T.lit} party={b.party ?? 0} f={f} /> : <Set lit={T.lit} />}
      {crowd.map((c, i) => <Person key={`c${i}`} a={{ id: `c${i}`, x: c.x, z: c.z, ...(b.crowdMode && b.crowdMode !== 'walk' ? { pose: b.crowdMode === 'stand' ? 'stand' : 'dance', rot: Math.atan2(-c.x, 8 - c.z) / D, face: b.crowdMode === 'stand' ? 'smile' : 'happy' } : { to: [c.x + c.dir * 4, c.z] as [number, number] }), label: (b.props ?? []).some((p) => p.type === 'labels') ? c.label : undefined }} look={c.look} f={f + i * 7} fps={fps} dur={b.dur} />)}
      {(b.actors ?? []).map((a, i) => <Person key={i} a={a} look={cast[a.id] ?? {}} f={f} fps={fps} dur={b.dur} />)}
      {(b.props ?? []).map((p, i) => {
        if (f / fps < (p.at ?? 0) && p.type !== 'papers') return null;
        switch (p.type) {
          case 'coins': return <Coins key={i} x={p.x ?? 0} z={p.z ?? 0} f={f} at={p.at ?? 0} fps={fps} />;
          case 'desk': return <Desk key={i} x={p.x ?? 0} z={p.z ?? 0} rot={(p.rot ?? 0) * D} />;
          case 'papers': return <Papers key={i} x={p.x ?? 0} z={p.z ?? 0} n={4 + (f / fps) * Number(p.text ?? 6)} />;
          case 'mansion': return <Mansion key={i} x={p.x ?? 0} z={p.z ?? 0} rot={(p.rot ?? 0) * D} />;
          case 'notes': return <Notes key={i} x={p.x ?? 0} z={p.z ?? 0} f={f} />;
          default: return null;
        }
      })}
    </ThreeCanvas>
  );
};

// ---------- overlays ----------
export const Head: React.FC<{ text: string; color: string; at: number }> = ({ text, color, at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at * fps) return null;
  const p = spring({ frame: f - at * fps, fps, config: { damping: 9, stiffness: 200, mass: 0.6 } });
  return <div style={{ position: 'absolute', top: 230, width: '100%', textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [2.2, 1])}) rotate(-3deg)`, opacity: clamp01(p * 3),
    fontFamily: fCap, fontSize: 170, color, WebkitTextStroke: '16px #14100c', paintOrder: 'stroke fill', textShadow: '0 12px 0 #14100c, 0 20px 40px rgba(0,0,0,0.5)', lineHeight: 1 }}>{text}</div>;
};

export const Captions: React.FC<{ say: string; dur: number; mode?: 'single' }> = ({ say, dur, mode }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const words = say.split(/\s+/).filter(Boolean); if (!words.length) return null;
  const lead = 0.06 * fps, end = dur - 0.2 * fps;
  const wts = words.map((w) => w.replace(/[^\w$%]/g, '').length + 2.5); const tot = wts.reduce((a, b) => a + b, 0);
  let acc = 0; const st = wts.map((w) => { const s0 = lead + (acc / tot) * (end - lead); acc += w; return s0; });
  let cur = 0; for (let i = 0; i < words.length; i++) if (f >= st[i]) cur = i;
  if (mode === 'single') return <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 58,
    color: '#fff', WebkitTextStroke: '9px #111', paintOrder: 'stroke fill', textTransform: 'lowercase' }}>{words[cur].replace(/[.,!?…]+$/, '')}</div>;
  const chunks: number[][] = []; let c: number[] = [];
  words.forEach((w, i) => { c.push(i); if (c.length === 3 || /[,.?!…]$/.test(w)) { chunks.push(c); c = []; } }); if (c.length) chunks.push(c);
  const ch = chunks.find((g) => g.includes(cur)) ?? chunks[0];
  const p = spring({ frame: f - st[ch[0]], fps, config: { damping: 12, stiffness: 260 } });
  return <div style={{ position: 'absolute', top: 1360, width: '100%', textAlign: 'center', padding: '0 70px', boxSizing: 'border-box', transform: `scale(${interpolate(p, [0, 1], [0.75, 1])})`,
    fontFamily: fCap, fontSize: 92, lineHeight: 1.1, textTransform: 'uppercase' }}>
    {ch.map((i) => <span key={i} style={{ color: i === cur ? '#ffd23f' : '#fff', WebkitTextStroke: '12px #14100c', paintOrder: 'stroke fill', textShadow: '0 8px 0 #14100c', display: 'inline-block', margin: '0 12px' }}>{words[i]}</span>)}
  </div>;
};

export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { document.fonts.load(`92px "${fCap}"`).then(() => document.fonts.ready).then(() => continueRender(h)); }, [h]);
};

export const ToyStory: React.FC<ToyProps> = ({ beats, cast, music, musicVolume = 0.06 }) => {
  useFonts();
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  return <AbsoluteFill style={{ background: '#000' }}>
    {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}>
      <BeatView b={b} cast={cast} />
      {b.head && <Head text={b.head} color={b.headColor ?? '#ffd23f'} at={b.headAt ?? 0} />}
      <Captions say={b.say} dur={b.dur} mode={b.caps} />
      {b.audio && <Audio src={staticFile(b.audio)} />}
      {(b.sfx ?? []).map((s, j) => <Sequence key={j} from={Math.round((s.at ?? 0) * 30)}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={Math.min(0.3, s.v ?? 0.25)} /></Sequence>)}
    </Sequence>; })}
    {music && <Audio src={staticFile(music)} loop volume={(fr) => musicVolume * Math.min(1, fr / 15, (durationInFrames - fr) / 20)} />}
  </AbsoluteFill>;
};
