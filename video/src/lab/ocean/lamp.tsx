// The Lamp: an immense soft animal from the bottom of the sea, one great eye under a glowing dome, long ribbons that work like hands. And her child.
import React from 'react';
import { clamp, lerp, rnd, Glow } from '../monster/fx';

export type LampP = { t: number; uid: string; glow?: number; look?: [number, number]; open?: number; wink?: number; reach?: [number, number][]; mood?: 'calm' | 'sad' | 'worried' | 'angry' | 'soft'; ribbons?: number; small?: boolean };

/** eyelid closing 0..1 for "three slow blinks" starting at frame a */
export const three = (f: number, a: number, gap = 22) => { for (let i = 0; i < 3; i++) { const d = f - a - i * gap; if (d >= 0 && d < 16) return Math.sin((d / 16) * Math.PI); } return 0; };

const ribbon = (x0: number, y0: number, x1: number, y1: number, t: number, i: number, amp: number) => {
  const pts: [number, number][] = [];
  const dx = x1 - x0, dy = y1 - y0, D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D;
  for (let k = 0; k <= 12; k++) { const u = k / 12, w = Math.sin(u * 7 - t / 14 + i * 2.1) * amp * Math.sin(u * Math.PI * 0.9) ; pts.push([x0 + dx * u + nx * w, y0 + dy * u + ny * w]); }
  return pts;
};
const band = (p: [number, number][], w: number) => {
  const L: string[] = [], R: string[] = [];
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], D = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / D, ny = (b[0] - a[0]) / D, ww = w * (1 - (i / (p.length - 1)) * 0.86) / 2;
    L.push(`${(q[0] + nx * ww).toFixed(1)},${(q[1] + ny * ww).toFixed(1)}`); R.unshift(`${(q[0] - nx * ww).toFixed(1)},${(q[1] - ny * ww).toFixed(1)}`); });
  return `M${L.join(' L')} L${R.join(' L')}Z`;
};

/** Centred on the eye; the dome is about 900 wide at scale 1. */
export const Lamp: React.FC<LampP> = ({ t, uid, glow = 1, look = [0, 0], open = 1, wink = 0, reach = [], mood = 'calm', ribbons = 9 }) => {
  const br = 1 + Math.sin(t / 30) * 0.025, lid = clamp(1 - open + wink);
  const col = mood === 'angry' ? '#ff5a7a' : mood === 'sad' || mood === 'worried' ? '#7f8cff' : '#d58cff';
  const rib = Array.from({ length: ribbons }, (_, i) => {
    const k = (i / (ribbons - 1)) * 2 - 1;
    return { x0: k * 330, y0: 150 - Math.abs(k) * 40, x1: k * 640 + Math.sin(t / 41 + i) * 70, y1: 640 - Math.abs(k) * 150 + Math.cos(t / 37 + i) * 40, i, w: 56 };
  });
  return <g>
    <Glow id={`${uid}g`} x={0} y={-30} r={900} c={col} o={0.55 * glow} />
    {rib.map((r) => { const p = ribbon(r.x0, r.y0, r.x1, r.y1, t, r.i, 55); return <g key={r.i} opacity={0.82}><path d={band(p, r.w)} fill="#4a2a78" stroke={col} strokeWidth={4} strokeOpacity={0.6} />
      {[3, 5, 7, 9].map((k) => <circle key={k} cx={p[k][0]} cy={p[k][1]} r={7 - k * 0.4} fill="#ffd8f6" opacity={glow * (0.35 + 0.65 * clamp(Math.sin(t / 9 - k + r.i)))} />)}</g>; })}
    <g transform={`scale(${br},${2 - br})`}>
      <radialGradient id={`${uid}d`} cx="0.5" cy="0.55" r="0.6"><stop offset="0" stopColor="#8a56c8" stopOpacity={0.96} /><stop offset="0.7" stopColor="#3a2270" stopOpacity={0.94} /><stop offset="1" stopColor={col} stopOpacity={0.75} /></radialGradient>
      <path d="M-450,120 C-470,-200 -270,-440 0,-440 C270,-440 470,-200 450,120 Q390,190 330,140 Q260,220 180,160 Q90,240 0,170 Q-90,240 -180,160 Q-260,220 -330,140 Q-390,190 -450,120Z" fill={`url(#${uid}d)`} stroke={col} strokeWidth={6} strokeOpacity={0.8} />
      <path d="M-380,-60 C-340,-290 -160,-390 40,-398" fill="none" stroke="#f4dcff" strokeWidth={16} strokeLinecap="round" opacity={0.35} />
      {Array.from({ length: 11 }, (_, i) => { const x = -300 + i * 60; return <path key={i} d={`M${x * 0.25},-428 Q${x * 1.05},-240 ${x * 1.25},100`} fill="none" stroke="#e8b8ff" strokeWidth={3} opacity={0.14 + 0.1 * Math.sin(t / 16 + i)} />; })}
      {Array.from({ length: 34 }, (_, i) => { const a = rnd(i) * Math.PI, r = 250 + rnd(i + 2) * 160; return <circle key={i} cx={-Math.cos(a) * r} cy={-Math.sin(a) * r * 0.9 + 20} r={3 + rnd(i + 4) * 8} fill="#ffe6fb" opacity={glow * (0.25 + 0.55 * Math.abs(Math.sin(t / 23 + i)))} />; })}
    </g>
    {/* the eye */}
    <g transform={`translate(0,-60) scale(1,${1 - clamp(lid) * 0.92})`}>
      <Glow id={`${uid}e`} x={0} y={0} r={330} c="#ffe2a8" o={0.5 * glow * (1 - lid)} />
      <clipPath id={`${uid}c`}><path d="M-190,0 C-120,-130 120,-130 190,0 C120,120 -120,120 -190,0Z" /></clipPath>
      <g clipPath={`url(#${uid}c)`}>
        <rect x={-200} y={-140} width={400} height={280} fill="#160a2e" />
        <circle cx={look[0] * 55} cy={look[1] * 30} r={96} fill="#f0b05a" /><circle cx={look[0] * 55} cy={look[1] * 30} r={96} fill="none" stroke="#ffe7b0" strokeWidth={8} opacity={0.7} />
        {Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9; return <path key={i} d={`M${look[0] * 55 + Math.cos(a) * 46},${look[1] * 30 + Math.sin(a) * 46} L${look[0] * 55 + Math.cos(a) * 88},${look[1] * 30 + Math.sin(a) * 88}`} stroke="#a85a24" strokeWidth={5} opacity={0.6} />; })}
        <circle cx={look[0] * 62} cy={look[1] * 34} r={mood === 'soft' ? 60 : mood === 'angry' ? 30 : 46} fill="#08040f" />
        <circle cx={look[0] * 55 - 30} cy={look[1] * 30 - 32} r={20} fill="#fff" /><circle cx={look[0] * 55 + 26} cy={look[1] * 30 + 24} r={8} fill="#fff" opacity={0.8} />
        {mood === 'angry' && <path d="M-200,-140 H200 V-78 Q60,-22 0,-20 Q-60,-22 -200,-78Z" fill="#3a1e62" stroke="#c87ae8" strokeWidth={8} />}
        
      </g>
      <path d="M-190,0 C-120,-130 120,-130 190,0 C120,120 -120,120 -190,0Z" fill="none" stroke="#1a0b30" strokeWidth={14} />
      <path d={mood === 'sad' || mood === 'worried' ? 'M-200,-60 Q-70,-190 40,-150' : 'M-200,-80 C-100,-180 100,-180 200,-80'} fill="none" stroke="#c890f0" strokeWidth={16} strokeLinecap="round" opacity={0.7} />
    </g>
    {lid > 0.7 && <path d="M-200,-62 Q0,4 200,-62" fill="none" stroke="#f0c8ff" strokeWidth={13} strokeLinecap="round" opacity={(lid - 0.7) * 3} />}
    {/* reaching ribbons, in front */}
    {reach.map(([x, y], i) => { const p = ribbon(i % 2 ? 260 : -260, 140, x, y, t, i + 3, 40); return <g key={i}><path d={band(p, 96)} fill="#6a3a9a" stroke="#f0c4ff" strokeWidth={4} /><circle cx={x} cy={y} r={15} fill="#ffe8fb" /><Glow id={`${uid}r${i}`} x={x} y={y} r={90} c="#ffd8f6" o={0.8} /></g>; })}
  </g>;
};

/** Her child: about 120 wide at scale 1, centred. */
export const Baby: React.FC<{ t: number; uid: string; wink?: number; look?: [number, number]; glow?: number; sad?: boolean }> = ({ t, uid, wink = 0, look = [0, 0], glow = 1, sad }) => {
  const br = 1 + Math.sin(t / 11) * 0.05;
  return <g transform={`translate(0,${Math.sin(t / 17) * 6})`}>
    <Glow id={`${uid}g`} x={0} y={0} r={210} c={sad ? '#7f8cff' : '#e79cff'} o={0.85 * glow} />
    {[-2, -1, 0, 1, 2].map((i) => { const p = ribbon(i * 18, 22, i * 34 + Math.sin(t / 15 + i) * 12, 88 - Math.abs(i) * 10, t * 1.4, i, 10); return <path key={i} d={band(p, 13)} fill="#c88cf0" opacity={0.9} />; })}
    <g transform={`scale(${br},${2 - br})`}><path d="M-62,20 C-64,-40 -34,-66 0,-66 C34,-66 64,-40 62,20 Q46,34 32,22 Q16,38 0,24 Q-16,38 -32,22 Q-46,34 -62,20Z" fill="#9a62d8" stroke="#f4d4ff" strokeWidth={3.5} />
      <path d="M-46,-18 Q-36,-52 -4,-56" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      <g transform="translate(0,-12)"><ellipse rx={27} ry={24 * (1 - wink * 0.95) + 1} fill="#160a2e" />{wink < 0.6 && <><circle cx={look[0] * 9} cy={look[1] * 7} r={15} fill="#f0b05a" /><circle cx={look[0] * 10} cy={look[1] * 8} r={9} fill="#08040f" /><circle cx={look[0] * 9 - 6} cy={look[1] * 7 - 6} r={4.5} fill="#fff" /></>}</g></g>
  </g>;
};

/** A jam jar with (or without) the child inside; base at (0,0). */
export const Jar: React.FC<{ t: number; uid: string; wink?: number; empty?: boolean; crack?: number; open?: boolean; glow?: number; sad?: boolean }> = ({ t, uid, wink, empty, crack = 0, open, glow = 1, sad }) => <g>
  {!empty && <g transform="translate(0,-92) scale(0.8)"><Baby t={t} uid={`${uid}b`} wink={wink} glow={glow} sad={sad} /></g>}
  <path d="M-72,-10 V-150 Q-72,-168 -52,-176 V-192 H52 V-176 Q72,-168 72,-150 V-10 Q72,6 52,6 H-52 Q-72,6 -72,-10Z" fill="#a8e4ff" fillOpacity={0.14} stroke="#d8f4ff" strokeWidth={5} />
  <path d={`M-69,${-132 + Math.sin(t / 13) * 3} Q0,${-140} 69,${-132 - Math.sin(t / 13) * 3}`} fill="none" stroke="#d8f4ff" strokeWidth={3} opacity={0.6} />
  <path d="M-54,-150 V-40" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.45} />
  {!open && <rect x={-60} y={-210} width={120} height={24} rx={6} fill="#c8454c" stroke="#3a0e16" strokeWidth={4} />}
  {crack > 0 && <path d="M30,-176 L12,-140 L36,-118 L10,-86 L22,-60 M12,-140 L-18,-128" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeDasharray="200" strokeDashoffset={200 * (1 - crack)} />}
</g>;
export { lerp };
