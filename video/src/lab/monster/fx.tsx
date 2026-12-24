// Shared helpers of the monster format: colours, noise without Math.random, glow, rain, fog.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Oswald';
export const FONT = loadFont('normal', { subsets: ['latin'], weights: ['500', '700'] }).fontFamily;
export const INK = '#050c14';
export const AMBER = '#ffb347';
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** stable pseudo random 0..1 */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const Glow: React.FC<{ id: string; x: number; y: number; r: number; c?: string; o?: number; ry?: number }> = ({ id, x, y, r, c = AMBER, o = 0.6, ry }) => (
  <g opacity={clamp(o)}>
    <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="0.45" stopColor={c} stopOpacity={0.24} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} />
  </g>
);
export const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number }> = ({ id, stops, x2 = 0, y2 = 1 }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>
);
export const Rain: React.FC<{ t: number; n?: number; o?: number; slant?: number; len?: number }> = ({ t, n = 160, o = 0.35, slant = 0.28, len = 46 }) => (
  <g stroke="#bfe0ee" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => {
      const sp = 34 + rnd(i) * 22, y = ((rnd(i + 9) * 1300 + t * sp) % 1300) - 110, x = ((rnd(i + 3) * 2500 - y * slant) % 2300 + 2300) % 2300 - 190, l = len * (0.5 + rnd(i + 5));
      return <line key={i} x1={x} y1={y} x2={x - l * slant} y2={y + l} strokeWidth={1 + rnd(i + 7) * 2} opacity={o * (0.4 + rnd(i + 2) * 0.6)} />;
    })}
  </g>
);
export const Fog: React.FC<{ id: string; t: number; y: number; h?: number; o?: number; c?: string; speed?: number }> = ({ id, t, y, h = 130, o = 0.35, c = '#8fc3c7', speed = 0.6 }) => (
  <g opacity={o}>
    <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 560 + t * speed * (i % 2 ? 1 : 1.6) + rnd(i) * 300) % 2800) - 420; return <ellipse key={i} cx={x} cy={y + (rnd(i + 4) - 0.5) * h * 0.7} rx={430 + rnd(i + 1) * 200} ry={h * (0.55 + rnd(i + 2) * 0.5)} fill={`url(#${id})`} />; })}
  </g>
);
export const Motes: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number; o?: number; c?: string; rise?: number; r?: number }> = ({ t, x, y, w, h, n = 46, o = 0.5, c = '#ffe2b0', rise = 0.5, r = 2.6 }) => (
  <g fill={c}>{Array.from({ length: n }, (_, i) => {
    const yy = (((rnd(i + 1) * h - t * rise * (0.4 + rnd(i + 2))) % h) + h) % h, xx = rnd(i) * w + Math.sin(t / 37 + i) * 18;
    return <circle key={i} cx={x + xx} cy={y + yy} r={r * (0.3 + rnd(i + 3))} opacity={o * (0.35 + 0.65 * Math.abs(Math.sin(t / 29 + i * 1.7)))} />;
  })}</g>
);
