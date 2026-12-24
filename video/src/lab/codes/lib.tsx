// Shared look of the "codes" show: night desk, lamp light, paper.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { loadFont as typeFont } from '@remotion/google-fonts/SpecialElite';
import { loadFont as monoFont } from '@remotion/google-fonts/CourierPrime';
import { loadFont as headFont } from '@remotion/google-fonts/Oswald';

export const TYPE = typeFont('normal', { subsets: ['latin'] }).fontFamily;
export const MONO = monoFont('normal', { subsets: ['latin'], weights: ['700'] }).fontFamily;
export const HEAD = headFont('normal', { subsets: ['latin'], weights: ['700'] }).fontFamily;
export const C = { night: '#070a16', wall: '#121a33', wall2: '#0b1024', amber: '#ffb347', lamp: '#ffd98a', paper: '#eadcb8', paper2: '#cdb98c', ink: '#2a1d14', red: '#e0483b', teal: '#59e0c8', copper: '#b8693a', copperD: '#5d2f1f', verd: '#4f9c8a', body: '#10142a', rim: '#ffab52' };
export const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lerp = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, Math.max(a + 1, b)], [x, y], { ...cl, easing: Easing.inOut(Easing.cubic) });
export const out = (f: number, a: number, n = 12) => interpolate(f, [a, a + n], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

/** Camera: [x, y, zoom, x2, y2, zoom2] eased over the shot. Point (x,y) is put at the middle of the screen. */
export const Cam: React.FC<{ c?: number[]; f: number; dur: number; children: React.ReactNode }> = ({ c, f, dur, children }) => {
  const [x = 960, y = 540, z = 1, x2 = x, y2 = y, z2 = z * 1.07] = c ?? [];
  const e = interpolate(f, [0, dur], [0, 1], { ...cl, easing: Easing.bezier(0.3, 0, 0.5, 1) });
  return <g transform={`translate(960,540) scale(${z + (z2 - z) * e}) translate(${-(x + (x2 - x) * e)},${-(y + (y2 - y) * e)})`}>{children}</g>;
};

/** Soft glow without blur filters. */
export const Glow: React.FC<{ x: number; y: number; r: number; ry?: number; c?: string; o?: number; id: string }> = ({ x, y, r, ry = r, c = C.lamp, o = 0.5, id }) => <g>
  <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.45} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
  <ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id})`} /></g>;

export const Dust: React.FC<{ t: number; n?: number; x?: number; y?: number; w?: number; h?: number }> = ({ t, n = 40, x = 0, y = 0, w = 1920, h = 1080 }) => <g>
  {Array.from({ length: n }, (_, i) => { const px = x + ((rnd(i) * w + t * (0.25 + rnd(i + 9) * 0.5)) % w), py = y + ((rnd(i + 3) * h - t * (0.15 + rnd(i + 5) * 0.35)) % h + h) % h;
    return <circle key={i} cx={px} cy={py} r={1 + rnd(i + 7) * 2.6} fill="#ffe7b0" opacity={0.12 + 0.3 * Math.abs(Math.sin(t / 23 + i))} />; })}</g>;

export const Vignette: React.FC<{ s?: number }> = ({ s = 0.75 }) => <g>
  <radialGradient id="vig" cx="0.5" cy="0.48" r="0.72"><stop offset="0.55" stopColor="#02030a" stopOpacity={0} /><stop offset="1" stopColor="#02030a" stopOpacity={s} /></radialGradient>
  <rect width={1920} height={1080} fill="url(#vig)" /></g>;

/** A sheet of paper with soft shadow, grain lines and a curled corner. Centre at 0,0. */
export const Paper: React.FC<{ w: number; h: number; id: string; children?: React.ReactNode; tone?: string }> = ({ w, h, id, children, tone = C.paper }) => <g>
  <rect x={-w / 2 + 14} y={-h / 2 + 22} width={w} height={h} rx={6} fill="#000" opacity={0.35} />
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbf0d2" /><stop offset="0.55" stopColor={tone} /><stop offset="1" stopColor="#b39c6e" /></linearGradient>
  <path d={`M${-w / 2},${-h / 2} L${w / 2},${-h / 2 + 4} L${w / 2 - 3},${h / 2 - 34} L${w / 2 - 36},${h / 2} L${-w / 2 + 4},${h / 2 - 2}Z`} fill={`url(#${id})`} />
  <path d={`M${w / 2 - 3},${h / 2 - 34} L${w / 2 - 34},${h / 2 - 30} L${w / 2 - 36},${h / 2}Z`} fill="#a8905f" />
  {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-w / 2 + rnd(i) * w * 0.8},${-h / 2 + rnd(i + 20) * h} h${20 + rnd(i + 4) * 60}`} stroke="#8a7348" strokeWidth={1.5} opacity={0.25} />)}
  {children}</g>;

/** Words that live on a thing in the picture (label, sign, stamp). */
export const Txt: React.FC<{ x?: number; y?: number; s?: number; c?: string; f?: string; a?: 'start' | 'middle' | 'end'; o?: string; ow?: number; ls?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 40, c = C.ink, f = TYPE, a = 'middle', o, ow = 8, ls = 0, children }) =>
  <text x={x} y={y} fontSize={s} fill={c} fontFamily={f} textAnchor={a} letterSpacing={ls} stroke={o} strokeWidth={o ? ow : 0} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
