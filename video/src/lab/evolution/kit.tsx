// "Berry Islands": the drawing kit. Creatures with visible genes, bushes that count berries, sea, sky and signs.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { Face, Mood, mix } from '../../atlas/Atlas';

export const FONT = loadFont('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily;
export const INK = '#1b1230';
export const FAM = ['#3fa9ff', '#ffc933', '#ff5a3c', '#59d46a', '#a77bff', '#ff7fbf'];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { const t = clamp(k); return t * t * (3 - 2 * t); };
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export type Gene = { f: number; g: number; s?: number; z?: number; v?: number };
export const WHO: Record<string, Gene> = {
  moss: { f: 0, g: 0.22, s: 0.94, z: 0.32, v: 0.18 }, pip: { f: 0, g: 0.23, s: 1.0, z: 0.2, v: 0.24 }, rusty: { f: 2, g: 0.8, s: 0.82, z: 0.06, v: 0.33 },
  biggs: { f: 0, g: 0.41, s: 1.23, z: 0.5, v: 0.18 }, last: { f: 0, g: 0.89, s: 0.8, z: 0.02, v: 0.33 }, red: { f: 2, g: 0.25, s: 0.99, z: 0.07, v: 0.31 },
  yellow: { f: 1, g: 0.14, s: 0.96, z: 0.2 }, green: { f: 3, g: 0.15, s: 0.86, z: 0.25 }, purple: { f: 4, g: 0.19, s: 1.12, z: 0.34 }, pink: { f: 5, g: 0.14, s: 0.83, z: 0.1 },
  back: { f: 0, g: 0.66, s: 0.71, z: 0.22, v: 0.3 },
  three: { f: 2, g: 0.5, s: 0.74, z: 0.12 }, redg: { f: 2, g: 0.9, s: 0.7, z: 0.04, v: 0.33 }, blue: { f: 0, g: 0.3, s: 1, z: 0.25 },
};

export type CP = { gene: Gene; mood?: Mood; look?: [number, number]; talk?: number; t: number; seed?: number; sleep?: boolean; baby?: boolean; walk?: boolean; eat?: boolean; cap?: boolean; flip?: boolean };
/** One creature, feet at (0,0), about 150 units tall at size 1. Greed = wide belly and teeth, speed = long legs, sleepiness = nightcap. */
export const Creature: React.FC<CP> = ({ gene, mood = 'happy', look = [0, 0], talk = 0, t, seed = 0, sleep, baby, walk, eat, cap, flip }) => {
  const col = FAM[gene.f], dark = mix(col, INK, 0.3), light = mix(col, '#ffffff', 0.45);
  const g = gene.g, greedy = g >= 0.6, size = (0.75 + 0.3 * (gene.s ?? 1)) * (baby ? 0.62 : 1), leg = 6 + clamp((gene.v ?? 0.24) - 0.12, 0, 0.25) * 130;
  const W = 62 * (1 + g * 0.3), H = 66, bob = Math.sin(t / 9 + seed) * 2.5, step = walk ? Math.sin(t / 2.6 + seed) : 0;
  const hop = walk ? Math.abs(Math.sin(t / 2.6 + seed)) * 14 : 0, chew = eat ? Math.max(0, Math.sin(t / 2.4)) : 0;
  const cy = -leg - H + 6 - hop + bob * 0.4, sq = 1 + (sleep ? Math.sin(t / 14) * 0.03 : 0) + chew * 0.03;
  const body = `M${-W},${H * 0.2} C${-W},${-H * 0.75} ${-W * 0.62},${-H} 0,${-H} C${W * 0.62},${-H} ${W},${-H * 0.75} ${W},${H * 0.2} C${W * (1 + g * 0.12)},${H * 0.95} ${W * 0.55},${H} 0,${H} C${-W * 0.55},${H} ${-W * (1 + g * 0.12)},${H * 0.95} ${-W},${H * 0.2}Z`;
  const bl = (t + seed * 37) % 96, blink = sleep ? 1 : bl < 7 ? 1 - Math.abs(bl - 3.5) / 3.5 : 0;
  const nightcap = cap ?? (gene.z ?? 0) >= 0.3;
  const wide = mood === 'shock' || mood === 'scared', skin = mix(col, '#ffffff', wide ? 0.05 : 0.008);
  return <g transform={`scale(${size * (flip ? -1 : 1)},${size})`}>
    <ellipse cx={0} cy={2} rx={W * 1.05} ry={14} fill="#061a2a" opacity={0.26} />
    {[-1, 1].map((s) => <g key={s}><path d={`M${s * 24},${cy + H - 8} L${s * 28 + s * step * 16},${-7 - (walk && s * step > 0 ? 9 : 0)}`} stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d={`M${s * 24},${cy + H - 8} L${s * 28 + s * step * 16},${-7 - (walk && s * step > 0 ? 9 : 0)}`} stroke={dark} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={s * 32 + s * step * 16} cy={-6 - (walk && s * step > 0 ? 9 : 0)} rx={19} ry={10} fill={dark} stroke={INK} strokeWidth={5} /></g>)}
    <g transform={`translate(0,${cy + H}) scale(${2 - sq},${sq}) translate(0,${-H})`}>
      {gene.f === 0 && <path d={`M-30,${-H + 8} C-64,${-H - 34} -22,${-H - 44} -14,${-H + 2} M30,${-H + 8} C64,${-H - 34} 22,${-H - 44} 14,${-H + 2}`} fill={col} stroke={INK} strokeWidth={6} />}
      {gene.f === 2 && <path d={`M-48,${-H + 22} L-46,${-H - 30} L-14,${-H + 2} M48,${-H + 22} L46,${-H - 30} L14,${-H + 2}`} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      {gene.f === 1 && <path d={`M0,${-H + 4} q-14,-44 14,-46 q-4,20 10,26`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />}
      {gene.f === 3 && <path d={`M0,${-H + 4} v-26 q22,-30 40,-8 q-18,22 -40,8 q-22,-26 -40,-6 q14,20 40,6`} fill="#8be36a" stroke={INK} strokeWidth={5} />}
      {gene.f === 4 && [-30, 0, 30].map((x) => <circle key={x} cx={x} cy={-H + 2 - (x ? 0 : 10)} r={17} fill={col} stroke={INK} strokeWidth={5} />)}
      {gene.f === 5 && <path d={`M-20,${-H + 2} q-40,-20 -26,-36 q24,2 26,36 q4,-34 28,-34 q8,20 -28,34`} fill={light} stroke={INK} strokeWidth={5} />}
      <path d={body} fill={col} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <path d={`M${W * 0.45},${-H * 0.78} C${W * 0.95},${-H * 0.35} ${W},${H * 0.45} ${W * 0.5},${H * 0.85} C${W * 0.95},${H * 0.55} ${W * 1.02},${-H * 0.3} ${W * 0.45},${-H * 0.78}Z`} fill={dark} opacity={0.55} />
      <ellipse cx={0} cy={H * 0.55} rx={W * 0.62} ry={H * 0.34} fill={light} opacity={0.7} />
      <path d={`M${-W * 0.72},${-H * 0.36} Q${-W * 0.6},${-H * 0.82} ${-W * 0.15},${-H * 0.9}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.55} />
      <g transform={`translate(0,${-12}) scale(1.05)`}><Face mood={sleep ? 'bored' : mood} look={look} talk={eat ? chew * 0.9 : talk} blink={blink} skin={skin} f={t} />
        {greedy && !sleep && <path d="M-15,29 l6,13 l7,-12 M3,30 l7,12 l6,-13" fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}</g>
      {nightcap && <g transform={`translate(4,${-H + 4}) rotate(${8 + Math.sin(t / 17 + seed) * 5})`}><path d="M-40,8 Q-22,-56 40,-40 Q66,-32 70,-2 Q40,-26 34,6 Z" fill="#f4f1ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-26,-14 Q0,-26 30,-14 M-10,-36 Q14,-44 40,-36" stroke="#7a6ad8" strokeWidth={7} fill="none" /><circle cx={70} cy={2} r={12} fill="#ffd45a" stroke={INK} strokeWidth={4} /></g>}
    </g>
    {sleep && [0, 1, 2].map((i) => { const p = ((t + i * 20) % 60) / 60; return <text key={i} x={46 + p * 46} y={cy - H - p * 70} fontFamily={FONT} fontSize={24 + p * 26} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - p}>z</text>; })}
  </g>;
};

/** Small creature for crowds (cheap). */
export const Mini: React.FC<{ f: number; g: number; s: number; t: number; seed: number; sleep?: boolean; scared?: boolean; lx?: number }> = ({ f, g, s, t, seed, sleep, scared, lx = 0 }) => {
  const col = FAM[f], w = 24 * (1 + g * 0.35), hop = sleep ? 0 : Math.max(0, Math.sin(t / 4 + seed * 7)) * 9, sc = 0.72 + 0.36 * s;
  return <g transform={`scale(${sc})`}><ellipse rx={w} ry={7} fill="#061a2a" opacity={0.25} />
    <g transform={`translate(0,${-24 - hop})`}>
      {f === 0 && <path d="M-16,-18 q-12,-24 8,-10 M16,-18 q12,-24 -8,-10" fill={col} stroke={INK} strokeWidth={4} />}
      {f === 2 && <path d="M-20,-14 L-20,-36 L-4,-21 M20,-14 L20,-36 L4,-21" fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      <ellipse rx={w} ry={sleep ? 21 : 24} fill={col} stroke={INK} strokeWidth={4.5} />
      {sleep ? <path d="M-14,-4 q6,5 12,0 M2,-4 q6,5 12,0" stroke={INK} strokeWidth={3.5} fill="none" /> : <>
        {[-9, 9].map((x) => <g key={x}><circle cx={x} cy={-6} r={scared ? 9.5 : 8} fill="#fff" stroke={INK} strokeWidth={2.5} /><circle cx={x + lx * 3} cy={-5} r={scared ? 2.8 : 4} fill={INK} /></g>)}
        {g >= 0.6 ? <><path d="M-12,7 Q0,20 12,7Z" fill="#5b1026" stroke={INK} strokeWidth={2.5} /><path d="M-7,8 l3,6 l3,-6 M1,8 l3,6 l3,-6" fill="#fff" /></> : scared ? <ellipse cy={10} rx={4} ry={6} fill="#5b1026" /> : <path d="M-6,8 q6,6 12,0" stroke={INK} strokeWidth={3} fill="none" />}
      </>}
    </g></g>;
};

const BERRY = [[-30, -34], [18, -52], [38, -20], [-8, -16], [-46, -8], [4, -68], [-26, -62], [50, -44], [22, -4], [-56, -36]];
/** A bush with n berries (0..10). n < 0 = dead bush. Base at (0,0), about 130 wide. */
export const Bush: React.FC<{ n: number; t?: number; seed?: number; grow?: number; light?: boolean }> = ({ n, t = 0, seed = 0, grow = 1, light }) => {
  if (n < 0) return <g><ellipse rx={40} ry={8} fill="#061a2a" opacity={0.2} /><path d="M0,0 L-4,-30 L-24,-52 M-4,-30 L14,-58 M14,-44 L32,-52 M-12,-41 L-12,-62" stroke="#6d4b33" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
  const s = (0.55 + 0.045 * n) * grow, sway = Math.sin(t / 19 + seed * 9) * 2.2;
  return <g transform={`scale(${s}) rotate(${sway})`}><ellipse cy={2} rx={72} ry={13} fill="#061a2a" opacity={0.22} />
    <path d="M-66,0 C-92,-28 -62,-62 -44,-54 C-48,-94 4,-106 14,-76 C40,-98 76,-66 58,-42 C86,-34 78,-2 60,0Z" fill={light ? '#47b35a' : '#23804a'} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M-46,-46 C-30,-70 0,-86 12,-66 C0,-70 -28,-56 -46,-46Z M22,-62 q22,-12 30,6 q-14,-8 -30,-6Z" fill="#7fd873" opacity={0.85} />
    {BERRY.slice(0, Math.max(0, Math.round(n))).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={12} fill="#ff2f6d" stroke={INK} strokeWidth={4} /><circle cx={x - 3.5} cy={y - 4} r={3.5} fill="#fff" /></g>)}</g>;
};

export type SkyK = 'day' | 'gold' | 'sunset' | 'night' | 'grey';
export const SKY: Record<SkyK, { a: string; b: string; sea: string; sea2: string; sun: string; grass: string; grass2: string; sand: string }> = {
  day: { a: '#4bb8ff', b: '#d6f4ff', sea: '#21b5d6', sea2: '#0c6f9e', sun: '#fff6b0', grass: '#8ddc55', grass2: '#4ea83d', sand: '#ffe3a1' },
  gold: { a: '#ff9f5a', b: '#ffeab8', sea: '#2aa7b8', sea2: '#14597f', sun: '#fff1a8', grass: '#b5d456', grass2: '#6f9a37', sand: '#ffd489' },
  sunset: { a: '#3b1d6e', b: '#ff7a4d', sea: '#8a4a86', sea2: '#2a1d55', sun: '#ffcf5a', grass: '#8ea447', grass2: '#4f6a37', sand: '#eaa56a' },
  night: { a: '#070b2e', b: '#2a3b7c', sea: '#1c3f74', sea2: '#0a1a3e', sun: '#f2f6ff', grass: '#3f7a5c', grass2: '#22493f', sand: '#8d93a8' },
  grey: { a: '#6d7890', b: '#cfd3d8', sea: '#6b8b99', sea2: '#3b5563', sun: '#eceff2', grass: '#b7a77c', grass2: '#857553', sand: '#d8c9a5' },
};

/** Sky, sun, clouds and sea up to the horizon at y = hz. */
export const Backdrop: React.FC<{ sky: SkyK; t: number; uid: string; hz?: number; far?: boolean }> = ({ sky, t, uid, hz = 400, far = true }) => {
  const c = SKY[sky];
  return <g>
    <linearGradient id={`sk${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.a} /><stop offset="1" stopColor={c.b} /></linearGradient>
    <linearGradient id={`se${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sea} /><stop offset="1" stopColor={c.sea2} /></linearGradient>
    <rect x={-300} y={-300} width={2520} height={hz + 300} fill={`url(#sk${uid})`} />
    {sky === 'night' && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={hash(i) * 1920} cy={hash(i + 99) * (hz - 40)} r={1.5 + hash(i + 7) * 2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t / 11 + i)} />)}
    <g transform={`translate(1560,${sky === 'sunset' ? hz - 40 : 150})`}><circle r={130} fill={c.sun} opacity={0.18} /><circle r={96} fill={c.sun} opacity={0.3} /><circle r={66} fill={c.sun} />{sky === 'night' && <circle cx={24} cy={-14} r={52} fill={c.a} opacity={0.85} />}</g>
    {[0, 1, 2, 3].map((i) => { const x = ((hash(i + 3) * 2300 + t * (0.35 + i * 0.12)) % 2500) - 300, y = 70 + hash(i + 11) * (hz - 200); return <g key={i} transform={`translate(${x},${y}) scale(${0.7 + hash(i) * 0.6})`} opacity={sky === 'night' ? 0.18 : 0.85}><path d="M-120,20 a40,40 0 0 1 40,-46 a62,62 0 0 1 112,-8 a46,46 0 0 1 76,40 a26,26 0 0 1 -10,14 Z" fill="#fff" /></g>; })}
    <rect x={-300} y={hz} width={2520} height={1500 - hz} fill={`url(#se${uid})`} />
    {far && <g opacity={0.6}><path d={`M90,${hz + 6} q90,-64 170,-26 q70,-36 150,26Z`} fill={mix(c.grass2, c.b, 0.45)} /><path d={`M1180,${hz + 4} q80,-42 190,0Z`} fill={mix(c.grass2, c.b, 0.55)} /></g>}
    {Array.from({ length: 22 }, (_, i) => { const y = hz + 14 + Math.pow(hash(i + 5), 1.2) * (1060 - hz), x = ((hash(i + 40) * 2100 + Math.sin(t / 30 + i) * 30) % 2100) - 90, w = 30 + (y - hz) * 0.18; return <path key={i} d={`M${x},${y} q${w / 2},-9 ${w},0`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.25 + 0.2 * Math.sin(t / 13 + i)} />; })}
  </g>;
};

/** Wooden sign, top left: the day counter or a short place name. */
export const Sign: React.FC<{ top: string; big: string; k: number; x?: number; y?: number }> = ({ top, big, k, x = 210, y = 130 }) => {
  const w = Math.max(300, big.length * 46 + 70, top.length * 24 + 50);
  return <g transform={`translate(${Math.max(x, w / 2 + 30)},${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-70} width={w} height={146} rx={22} fill="#061a2a" opacity={0.3} transform="translate(8,10)" />
    <rect x={-w / 2} y={-70} width={w} height={146} rx={22} fill="#c98a4b" stroke={INK} strokeWidth={7} /><rect x={-w / 2 + 12} y={-58} width={w - 24} height={122} rx={14} fill="#e8b06a" />
    <text y={-20} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#5a3418">{top}</text>
    <text y={50} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#fff" stroke={INK} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round">{big}</text></g>;
};

export const Raft: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${Math.sin(t / 11) * 3}) translate(0,${Math.sin(t / 8) * 6})`}>
  {[0, 1, 2].map((i) => <g key={i} transform={`translate(0,${i * 20 - 14})`}><rect x={-125 + i * 9} y={-13} width={250 - i * 18} height={28} rx={14} fill="#9a6438" stroke={INK} strokeWidth={6} /><circle cx={-110 + i * 9} cy={1} r={9} fill="#d9a86c" stroke={INK} strokeWidth={4} /></g>)}
  <path d="M-92,-14 V-160" stroke={INK} strokeWidth={14} /><path d="M-92,-14 V-160" stroke="#b7834f" strokeWidth={6} />
  <path d={`M-90,-158 Q${-30 + Math.sin(t / 7) * 12},-140 -18,-104 Q-50,-92 -90,-100Z`} fill="#8be36a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
</g>;
