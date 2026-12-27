// Places of the ocean film. World 1920x1080, ground about y = 900; everything overdraws so the camera can move.
import React from 'react';
import { Glow, Grad, Fog, rnd, clamp, lerp, FONT } from '../monster/fx';
import { mix } from '../../atlas/Atlas';
import { INK, Person } from './people';
import { three } from './lamp';

export type SP = { t: number; f: number; dur: number; uid: string; o: any; px: number };
const X = -900, W = 3720;
const Far: React.FC<{ px: number; d: number; children: React.ReactNode }> = ({ px, d, children }) => <g transform={`translate(${px * d},0)`}>{children}</g>;

/** water colours by depth in feet: top, middle, bottom */
const STOPS: [number, string, string, string][] = [
  [0, '#5fd0d8', '#1d8aa6', '#0c4a68'], [30, '#35a9bd', '#14708f', '#0a3b58'], [200, '#14607f', '#0a3c5c', '#05223a'], [660, '#0b3052', '#061c36', '#030f22'],
  [3300, '#06142e', '#030a1c', '#02060f'], [13000, '#050c22', '#030716', '#01030a'], [36000, '#0c0826', '#060418', '#02010a'],
];
export const water = (d: number) => {
  let i = 0; while (i < STOPS.length - 2 && d > STOPS[i + 1][0]) i++;
  const a = STOPS[i], b = STOPS[i + 1], k = clamp((d - a[0]) / (b[0] - a[0]));
  return [1, 2, 3].map((j) => mix(a[j] as string, b[j] as string, k));
};

export const Snow: React.FC<{ t: number; n?: number; o?: number; fall?: number; px?: number; c?: string }> = ({ t, n = 90, o = 0.5, fall = 0.7, px = 0, c = '#cfe8f4' }) => <g fill={c}>{Array.from({ length: n }, (_, i) => {
  const d = 0.3 + rnd(i + 5) * 0.9, y = ((rnd(i) * 1300 + t * fall * d * 1.6) % 1300) - 110, x = ((rnd(i + 1) * 2600 + Math.sin(t / 45 + i) * 26 - px * d * 0.5) % 2600 + 2600) % 2600 - 340;
  return <circle key={i} cx={x} cy={y} r={1.2 + rnd(i + 2) * 3.4 * d} opacity={o * (0.3 + 0.7 * rnd(i + 3))} />;
})}</g>;
export const Bubbles: React.FC<{ t: number; x: number; y: number; n?: number; w?: number; h?: number; sp?: number; r?: number }> = ({ t, x, y, n = 14, w = 60, h = 500, sp = 5, r = 9 }) => <g fill="#dff8ff" fillOpacity={0.12} stroke="#dff8ff" strokeWidth={2.5}>{Array.from({ length: n }, (_, i) => {
  const k = ((t * sp * (0.7 + rnd(i) * 0.6) + rnd(i + 1) * h) % h) / h;
  return <circle key={i} cx={x + (rnd(i + 2) - 0.5) * w * (1 + k * 2) + Math.sin(t / 6 + i) * 8} cy={y - k * h} r={r * (0.35 + rnd(i + 3))} opacity={1 - k * k} />;
})}</g>;

const ridge = (seed: number, y: number, amp: number, step = 160) => { let d = `M${X},1500 L${X},${y}`; for (let x = X; x <= X + W; x += step) { const h = y - rnd(seed + x / step) * amp; d += ` Q${x + step * 0.3},${h - amp * 0.3} ${x + step * 0.55},${h} T${x + step},${y - rnd(seed + 9 + x / step) * amp * 0.5}`; } return d + ` L${X + W},1500Z`; };

/** open water or sea floor. o: depth(feet), floor, rays, weed, warm (glow from below), surface (show the surface line at y) */
export const Sea: React.FC<SP> = ({ t, uid, o, px }) => {
  const d = o.depth ?? 30, [a, b, c] = water(d), lightK = clamp(1 - d / 700), floor = o.floor;
  const sand = d < 200 ? '#5d7a78' : d < 3000 ? '#16304a' : '#120f2a';
  return <g>
    <Grad id={`${uid}w`} stops={[[0, a], [0.5, b], [1, c]]} />
    <rect x={X} y={-600} width={W} height={2100} fill={`url(#${uid}w)`} />
    {lightK > 0 && <g opacity={lightK * (o.rays ?? 1)}>
      <Grad id={`${uid}ry`} stops={[[0, '#dffcff', 0.5], [1, '#dffcff', 0]]} />
      {Array.from({ length: 7 }, (_, i) => { const x = 80 + i * 300 + Math.sin(t / 38 + i * 2) * 60 + px * 0.2, w = 40 + rnd(i) * 90; return <path key={i} d={`M${x},-400 L${x + w},-400 L${x + w * 2.4 - 330},1000 L${x - 330},1000Z`} fill={`url(#${uid}ry)`} opacity={0.3 + 0.25 * Math.sin(t / 23 + i)} />; })}
      <g stroke="#e8feff" strokeWidth={5} fill="none" opacity={0.5}>{[0, 1, 2].map((j) => <path key={j} d={`M${X},${-60 + j * 36} ${Array.from({ length: 40 }, (_, i) => `q50,${(i % 2 ? 1 : -1) * (16 + 8 * Math.sin(t / 11 + i + j))} 100,0`).join(' ')}`} />)}</g>
    </g>}
    <Far px={px} d={0.55}><path d={ridge(3, 780, 260, 240)} fill={mix(c, '#0a1430', 0.35)} opacity={0.75} /></Far>
    <Far px={px} d={0.3}><path d={ridge(17, 870, 170, 190)} fill={mix(c, '#000000', 0.35)} /></Far>
    <Snow t={t} n={60} o={d < 200 ? 0.25 : 0.5} fall={o.snow ?? 0.6} px={px} />
    {floor !== false && <g>
      <path d={ridge(41, o.fy ?? 930, 50, 210)} fill={sand} />
      <path d={ridge(41, o.fy ?? 930, 50, 210)} fill="none" stroke={mix(sand, '#bfe4ff', 0.3)} strokeWidth={5} opacity={0.6} />
      {Array.from({ length: 46 }, (_, i) => <ellipse key={i} cx={X + rnd(i + 8) * W} cy={(o.fy ?? 930) + 20 + rnd(i + 2) * 170} rx={8 + rnd(i) * 30} ry={4 + rnd(i) * 9} fill={mix(sand, '#000000', 0.3 + rnd(i + 3) * 0.3)} />)}
      {(o.weed ?? d < 200) && Array.from({ length: 16 }, (_, i) => { const x = X + 300 + rnd(i + 30) * 2900, h = 100 + rnd(i + 31) * 230, s = Math.sin(t / 27 + i) * 34; if (x > 640 && x < 1280) return null; return <path key={i} d={`M${x},960 C${x + s},${960 - h * 0.4} ${x - s},${960 - h * 0.7} ${x + s * 1.4},${960 - h} C${x - s + 30},${960 - h * 0.7} ${x + s + 34},${960 - h * 0.4} ${x + 28},960Z`} fill={i % 2 ? '#17695a' : '#2b8a5e'} opacity={0.9} />; })}
    </g>}
  </g>;
};
/** the dark in front, with a pool of light where (x,y) is */
export const Murk: React.FC<{ uid: string; x: number; y: number; r: number; o: number }> = ({ uid, x, y, r, o }) => <g>
  <radialGradient id={`${uid}mk`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop offset="0.25" stopColor="#010208" stopOpacity={0} /><stop offset="1" stopColor="#010208" stopOpacity={o} /></radialGradient>
  <rect x={X} y={-600} width={W} height={2100} fill={`url(#${uid}mk)`} />
</g>;

const Stars: React.FC<{ t: number; y: number }> = ({ t, y }) => <g fill="#fff">{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={X + rnd(i + 70) * W} cy={-300 + rnd(i + 71) * (y + 260)} r={1 + rnd(i + 72) * 2.2} opacity={0.3 + 0.5 * Math.abs(Math.sin(t / 19 + i))} />)}</g>;

const SKY: Record<string, { sky: [string, string, string]; sea: [string, string]; sand: string }> = {
  night: { sky: ['#070a24', '#1a2458', '#3d4a80'], sea: ['#1b3566', '#04101f'], sand: '#3b3348' },
  dusk: { sky: ['#24306a', '#a8547a', '#ffae66'], sea: ['#8a5a7e', '#0d2b4a'], sand: '#7a5a58' },
  day: { sky: ['#4aa8ee', '#a8dcfa', '#eefaff'], sea: ['#3fb0cc', '#0e5f86'], sand: '#e9cd97' },
  glare: { sky: ['#bfe4ff', '#fff6dc', '#ffffff'], sea: ['#a8e8ee', '#3a9ab8'], sand: '#fff0c8' },
  storm: { sky: ['#0b0a1c', '#2a2250', '#5a3a78'], sea: ['#3a2a68', '#0a0a24'], sand: '#2c2540' },
  dawn: { sky: ['#3a4a8a', '#e89a92', '#ffe0a8'], sea: ['#b08aa0', '#1d4a6a'], sand: '#a8846c' },
};
export const Sky: React.FC<SP & { hor: number }> = ({ t, uid, o, px, hor }) => {
  const tm = o.time ?? 'night', S = SKY[tm];
  return <g>
    <Grad id={`${uid}k`} stops={[[0, S.sky[0]], [0.65, S.sky[1]], [1, S.sky[2]]]} />
    <rect x={X} y={-600} width={W} height={hor + 600} fill={`url(#${uid}k)`} />
    {(tm === 'night' || tm === 'storm') && <Stars t={t} y={hor - 200} />}
    {tm === 'night' && <g><Glow id={`${uid}mo`} x={330} y={150} r={260} c="#cfe0ff" o={0.6} /><circle cx={330} cy={150} r={58} fill="#eef2ff" /><circle cx={312} cy={136} r={12} fill="#c8d2ee" /><circle cx={352} cy={170} r={8} fill="#c8d2ee" /></g>}
    {(tm === 'day' || tm === 'glare') && <g><Glow id={`${uid}su`} x={o.sunX ?? 1500} y={130} r={tm === 'glare' ? 900 : 380} c="#fff2b0" o={1} /><circle cx={o.sunX ?? 1500} cy={130} r={tm === 'glare' ? 130 : 72} fill="#fffbe6" /></g>}
    <Far px={px} d={0.5}>{Array.from({ length: 7 }, (_, i) => { const x = ((rnd(i + 80) * 2900 + t * (0.3 + rnd(i))) % 2900) - 500, y = 120 + rnd(i + 81) * (hor - 320); return <ellipse key={i} cx={x} cy={y} rx={150 + rnd(i) * 170} ry={22 + rnd(i + 2) * 22} fill={tm === 'day' || tm === 'glare' ? '#ffffff' : mix(S.sky[2], '#000000', 0.25)} opacity={tm === 'day' ? 0.75 : 0.5} />; })}</Far>
  </g>;
};
export const Ocean: React.FC<SP & { hor: number; to?: number }> = ({ t, uid, o, hor, to = 1500 }) => {
  const S = SKY[o.time ?? 'night'];
  return <g>
    <Grad id={`${uid}se`} stops={[[0, S.sea[0]], [1, S.sea[1]]]} />
    <rect x={X} y={hor} width={W} height={to - hor} fill={`url(#${uid}se)`} />
    <g fill="none" stroke={o.time === 'day' || o.time === 'glare' ? '#eafcff' : '#8fb4e8'} strokeLinecap="round">{Array.from({ length: 70 }, (_, i) => { const k = rnd(i + 11), y = hor + 8 + k * k * 260, x = ((rnd(i + 12) * W + t * (0.4 + k * 2)) % W) + X; return <path key={i} d={`M${x},${y} q${14 + k * 36},${-6 - k * 6} ${30 + k * 90},0`} strokeWidth={1.5 + k * 3.5} opacity={0.15 + 0.3 * Math.abs(Math.sin(t / 21 + i))} />; })}</g>
  </g>;
};

export const Shimmer: React.FC<{ t: number; x: number; y: number; c: string; n?: number; h?: number }> = ({ t, x, y, c, n = 34, h = 330 }) => <g stroke={c} strokeLinecap="round">{Array.from({ length: n }, (_, i) => { const k = i / n, w = 14 + rnd(i + 5) * 90 * (0.4 + k), xx = x + (rnd(i + 6) - 0.5) * (50 + k * 260) + Math.sin(t / 9 + i * 1.3) * 12; return <path key={i} d={`M${xx - w / 2},${y + k * h} h${w}`} strokeWidth={2 + k * 6} opacity={(0.75 - k * 0.5) * (0.45 + 0.55 * Math.abs(Math.sin(t / 13 + i * 2.1)))} />; })}</g>;

/** the old wooden jetty, running from the left edge to x1, deck at y */
export const Jetty: React.FC<{ x1: number; y: number; t: number; uid: string; lamp?: boolean; night?: boolean }> = ({ x1, y, t, uid, lamp = true, night = true }) => <g>
  {Array.from({ length: 9 }, (_, i) => { const x = x1 - 30 - i * 170; return <g key={i}><rect x={x} y={y} width={30} height={260} fill="#2e211c" stroke={INK} strokeWidth={4} /><ellipse cx={x + 15} cy={y + 150 + Math.sin(t / 15 + i) * 4} rx={40} ry={7} fill="none" stroke="#bfe0ff" strokeWidth={3} opacity={0.5} /></g>; })}
  <rect x={X} y={y - 6} width={x1 - X} height={34} fill="#6a4a36" stroke={INK} strokeWidth={5} />
  {Array.from({ length: 30 }, (_, i) => x1 - i * 62).map((x) => <path key={x} d={`M${x},${y - 4} v30`} stroke={INK} strokeWidth={3} />)}
  <path d={`M${X},${y - 3} H${x1}`} stroke="#c89a70" strokeWidth={4} />
  {lamp && <g transform={`translate(${x1 - 60},${y})`}><rect x={-7} y={-300} width={14} height={300} fill="#2a2430" stroke={INK} strokeWidth={3} />{night && <Glow id={`${uid}jl`} x={0} y={-316} r={300} c="#ffb45a" o={0.85} />}<path d="M-26,-300 L-18,-340 H18 L26,-300Z" fill={night ? '#ffd58a' : '#cfd8e0'} stroke={INK} strokeWidth={4} /></g>}
</g>;

const Town: React.FC<{ y: number; t: number; uid: string; lit: boolean; o?: number }> = ({ y, t, uid, lit, o = 1 }) => <g opacity={o}>
  {Array.from({ length: 16 }, (_, i) => { const x = -700 + i * 210 + rnd(i) * 70, w = 110 + rnd(i + 1) * 70, h = 70 + rnd(i + 2) * 90, c = lit ? ['#20244a', '#2a2044', '#1c2c48'][i % 3] : ['#e8a88a', '#9ac4d8', '#f0d89a', '#c8b0d8'][i % 4];
    return <g key={i}><rect x={x} y={y - h} width={w} height={h} fill={c} /><path d={`M${x - 12},${y - h} L${x + w / 2},${y - h - 52} L${x + w + 12},${y - h}Z`} fill={lit ? '#141631' : '#8a4a4a'} />
      {[0.22, 0.62].map((k) => <rect key={k} x={x + w * k} y={y - h + 22} width={20} height={24} fill={lit ? (rnd(i + k) > 0.35 ? '#ffd27a' : '#30345a') : '#5a6a88'} />)}</g>; })}
</g>;

/** the beach. o: time, jetty (bool), town, tide(0..1 water comes up), sand line at about 800 */
export const Beach: React.FC<SP> = (p) => {
  const { t, uid, o, px } = p, hor = o.hor ?? 470, S = SKY[o.time ?? 'night'], night = o.time !== 'day' && o.time !== 'glare' && o.time !== 'dawn';
  const sh = (o.shore ?? 800) + Math.sin(t / 22) * 9 - (o.tide ?? 0) * 260;
  return <g>
    <Sky {...p} hor={hor} />
    {o.town !== false && <Far px={px} d={0.35}><path d={`M${X},${hor + 4} L${X},${hor - 60} Q-200,${hor - 150} 300,${hor - 30} L520,${hor + 4}Z`} fill={mix(S.sea[1], S.sky[1], 0.35)} /><g transform={`translate(-60,${hor * 0.5}) scale(0.5)`}><Town y={hor} t={t} uid={uid} lit={night} /></g></Far>}
    <Ocean {...p} hor={hor} />
    {o.behind}
    {(o.time === 'storm' || o.time === 'night') && <Shimmer t={t} x={o.glowX ?? 1100} y={o.shore ? o.shore - 130 : 670} c={o.time === 'storm' ? '#e6b0ff' : '#bcd4ff'} h={130} n={30} />}
    {/* surf and sand */}
    <path d={`M${X},${sh} ${Array.from({ length: 24 }, (_, i) => `q80,${(i % 2 ? 1 : -1) * 22 + Math.sin(t / 13 + i) * 8} 160,0`).join(' ')} V1500 H${X}Z`} fill={S.sand} />
    <path d={`M${X},${sh} ${Array.from({ length: 24 }, (_, i) => `q80,${(i % 2 ? 1 : -1) * 22 + Math.sin(t / 13 + i) * 8} 160,0`).join(' ')}`} fill="none" stroke="#e8fbff" strokeWidth={14} opacity={0.75} />
    <path d={`M${X},${sh + 30} ${Array.from({ length: 24 }, (_, i) => `q80,${(i % 2 ? -1 : 1) * 14 + Math.sin(t / 17 + i) * 8} 160,0`).join(' ')}`} fill="none" stroke="#e8fbff" strokeWidth={5} opacity={0.35} />
    {Array.from({ length: 50 }, (_, i) => <ellipse key={i} cx={X + rnd(i + 90) * W} cy={sh + 70 + rnd(i + 91) * 320} rx={5 + rnd(i) * 14} ry={3 + rnd(i) * 6} fill={mix(S.sand, i % 2 ? '#000000' : '#ffffff', 0.22)} />)}
    {(o.time === 'storm') && <Shimmer t={t + 40} x={o.glowX ?? 1100} y={sh + 40} c="#b878e8" h={280} n={26} />}
    <Fog id={`${uid}fg`} t={t} y={o.shore ? o.shore - 80 : 720} h={90} o={0.28} c={o.time === 'storm' ? '#b090e8' : '#d8e4ff'} />
    {o.jetty && <Jetty x1={o.jx ?? 640} y={o.jy ?? 720} t={t} uid={uid} night={night} />}
  </g>;
};

/** Standing on the jetty over deep water (day one). */
export const Pier: React.FC<SP> = (p) => {
  const { t, uid, o, px } = p, hor = o.hor ?? 575, tm = o.time ?? 'night';
  return <g>
    <Sky {...p} hor={hor} />
    <Far px={px} d={0.35}><g transform={`translate(400,${hor * 0.5}) scale(0.5)`}><Town y={hor} t={t} uid={uid} lit={o.time === 'night'} /></g></Far>
    {tm === 'dusk' && <g><Glow id={`${uid}sn`} x={1420} y={hor - 30} r={520} c="#ffd27a" o={0.95} /><clipPath id={`${uid}hz`}><rect x={X} y={-600} width={W} height={hor + 600} /></clipPath><circle cx={1420} cy={hor - 16} r={84} fill="#fff0b8" clipPath={`url(#${uid}hz)`} /></g>}
    <Ocean {...p} hor={hor} />
    <Shimmer t={t} x={tm === 'dusk' ? 1420 : 420} y={hor + 8} c={tm === 'dusk' ? '#ffd890' : '#bcd4ff'} />
    <g fill="#241c3c"><path d={`M250,${hor + 4} l120,0 l-22,22 h-76Z M306,${hor + 2} v-66 l40,54Z`} transform={`translate(${(t * 0.25) % 80},${Math.sin(t / 25) * 3})`} /></g>
    {o.under && <g><Glow id={`${uid}un`} x={o.under[0]} y={o.under[1]} r={o.under[2] ?? 340} c="#d58cff" o={0.95} ry={(o.under[2] ?? 340) * 0.35} /></g>}
    <Jetty x1={o.jx ?? 1060} y={o.jy ?? 850} t={t} uid={uid} night={o.time === 'night' || o.time === 'dusk'} lamp={o.lamp !== false} />
  </g>;
};

export const Kitchen: React.FC<SP> = ({ t, uid, o, px }) => {
  const time = o.time ?? 'day', bright = time === 'glare';
  return <g>
    <Grad id={`${uid}w`} stops={[[0, bright ? '#fff6d8' : time === 'night' ? '#2a2440' : '#e8c494'], [1, bright ? '#ffe4a8' : time === 'night' ? '#4a3a52' : '#c08a68']]} />
    <rect x={X} y={-600} width={W} height={1500} fill={`url(#${uid}w)`} />
    <g opacity={0.14}>{Array.from({ length: 28 }, (_, i) => <rect key={i} x={X + i * 140} y={-600} width={50} height={1500} fill="#7a3a2a" />)}</g>
    {/* window */}
    <g transform="translate(1260,170)"><rect x={-22} y={-22} width={464} height={364} rx={12} fill="#6a4434" stroke={INK} strokeWidth={6} />
      <svg width={420} height={320} viewBox="0 0 420 320"><g transform="translate(-100,-200) scale(0.34)"><Sky t={t} f={0} dur={1} uid={`${uid}ws`} o={{ time: o.sky ?? (time === 'night' ? 'night' : 'glare' === time ? 'glare' : 'day'), sunX: 1100 }} px={0} hor={900} /><Ocean t={t} f={0} dur={1} uid={`${uid}wo`} o={{ time: o.sky ?? (time === 'night' ? 'night' : 'day') }} px={0} hor={900} /></g>
        {o.wave && <path d={`M0,${320 - o.wave * 300} q105,-30 210,0 t210,0 V320 H0Z`} fill="#5a3a98" opacity={0.85} />}</svg>
      <path d="M210,0 V320 M0,160 H420" stroke="#6a4434" strokeWidth={14} />
      <path d="M-30,-30 Q60,140 -20,350 L-60,350 V-30Z M450,-30 Q360,140 440,350 L480,350 V-30Z" fill="#c8504a" stroke={INK} strokeWidth={4} /></g>
    {bright && <path d="M1260,170 L1680,170 L1300,1100 L400,1100Z" fill="#fffbe0" opacity={0.4} />}
    <Far px={px} d={0.12}>
      <rect x={160} y={250} width={480} height={18} rx={6} fill="#6a4434" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${200 + i * 120},250)`}><rect x={-30} y={-70 - (i % 2) * 20} width={60} height={70 + (i % 2) * 20} rx={14} fill={['#7ab8b0', '#e8b455', '#c86a5a', '#8a9ad0'][i]} stroke={INK} strokeWidth={4} /></g>)}
      {o.cake && <g />}
    </Far>
    <rect x={X} y={880} width={W} height={620} fill={time === 'night' ? '#3a2a30' : '#8a5a42'} />
    {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 170},880 L${960 + (X + i * 170 - 960) * 2.2},1500`} stroke="#4a2a20" strokeWidth={4} opacity={0.5} />)}
    {time === 'night' && <><Glow id={`${uid}l`} x={720} y={120} r={700} c="#ffcf8a" o={0.75} /><path d="M720,-600 V60" stroke={INK} strokeWidth={6} /><path d="M660,120 Q720,30 780,120Z" fill="#e8b455" stroke={INK} strokeWidth={5} /></>}
  </g>;
};

/** Junie's room at night. o: age drawings, window glow from outside */
export const Room: React.FC<SP> = ({ t, uid, o, px, f, dur }) => { const bl = o.blink ? three(f, o.blink * dur, dur * 0.24) : 0; return <g>
  <Grad id={`${uid}w`} stops={[[0, '#171638'], [1, '#2c2452']]} />
  <rect x={X} y={-600} width={W} height={1500} fill={`url(#${uid}w)`} />
  <g transform="translate(180,160)"><rect x={-20} y={-20} width={380} height={420} rx={14} fill="#3a2c48" stroke={INK} strokeWidth={6} />
    <svg width={340} height={380} viewBox="0 0 340 380"><rect width={340} height={380} fill="#101a48" /><circle cx={260} cy={70} r={30} fill="#eef2ff" />{Array.from({ length: 20 }, (_, i) => <circle key={i} cx={rnd(i) * 340} cy={rnd(i + 2) * 200} r={2} fill="#fff" />)}<rect y={260} width={340} height={120} fill="#0a2448" />
      {o.sea && <path d={`M0,${330 - o.sea * 260} q85,${-26 + Math.sin(t / 9) * 10} 170,0 t170,0 V380 H0Z`} fill="#6a48b8" />}
      {o.eye && <g transform={`translate(${178 + Math.sin(t / 29) * 6},220)`}><circle r={250} fill="#3a2270" /><circle r={250} fill="none" stroke="#d58cff" strokeWidth={8} /><ellipse rx={150} ry={100 * (1 - bl * 0.96) + 3} fill="#f0b05a" stroke="#1a0b30" strokeWidth={14} /><ellipse cx={Math.sin(t / 41) * 14} rx={52} ry={88 * (1 - bl * 0.96)} fill="#08040f" />{bl < 0.5 && <circle cx={-34} cy={-34} r={18} fill="#fff" />}<path d="M-165,-90 Q0,-180 165,-90" fill="none" stroke="#c890f0" strokeWidth={16} strokeLinecap="round" /></g>}</svg>
    <path d="M170,0 V380 M0,190 H340" stroke="#3a2c48" strokeWidth={12} /></g>
  {/* door frame with height marks */}
  <Far px={px} d={0.08}><g transform="translate(1600,120)">
    <rect width={300} height={780} fill="#141030" stroke="#6a5070" strokeWidth={24} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M-40,${660 - i * 62} h56`} stroke="#ffe0b0" strokeWidth={6} />)}
  </g></Far>
  {/* red things she keeps */}
  <g transform="translate(640,330)"><rect x={-40} y={0} width={420} height={16} rx={5} fill="#5a4060" stroke={INK} strokeWidth={3} />{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 90} y={-70 + (i % 2) * 14} width={52} height={70 - (i % 2) * 14} rx={8} fill={['#4a6ab0', '#8a5ab8', '#3a9a90', '#d8a050'][i]} stroke={INK} strokeWidth={3} />)}</g>
  <rect x={X} y={880} width={W} height={620} fill="#221838" />
  <path d={`M${X},880 h${W}`} stroke="#6a4a80" strokeWidth={6} />
  <ellipse cx={960} cy={960} rx={620} ry={90} fill="#4a2a6a" opacity={0.6} />
</g>; };

/** The street of the town. o: flood (0..1), time */
export const Street: React.FC<SP> = (p) => {
  const { t, uid, o, px } = p, night = (o.time ?? 'night') !== 'day' && o.time !== 'glare';
  const fl = o.flood ?? 0, wy = 1010 - fl * 330;
  return <g>
    <Sky {...p} hor={760} />
    <Far px={px} d={0.3}><g transform="translate(-200,100) scale(1.1)"><Town y={650} t={t} uid={uid} lit={night} o={0.8} /></g></Far>
    <Far px={px} d={0.12}>{[[-260, '#7a5a8a'], [260, '#4a6a8a'], [1310, '#8a5a5a'], [1850, '#5a7a62']].map(([x, c], i) => <g key={i} transform={`translate(${x},840)`}>
      <rect x={0} y={-390} width={440} height={390} fill={night ? mix(c as string, '#0a0c28', 0.55) : c as string} stroke={INK} strokeWidth={5} />
      <path d="M-24,-390 L220,-540 L464,-390Z" fill={night ? '#1a1430' : '#8a4540'} stroke={INK} strokeWidth={5} />
      {[60, 280].map((wx) => <g key={wx}><rect x={wx} y={-320} width={100} height={110} rx={6} fill={night ? (rnd(i + wx) > 0.3 ? '#ffd27a' : '#2a3052') : '#bfe4f4'} stroke={INK} strokeWidth={5} /><path d={`M${wx + 50},-320 v110 M${wx},-265 h100`} stroke={INK} strokeWidth={4} /></g>)}
      <rect x={180} y={-150} width={80} height={150} fill={i === 1 ? '#e0b040' : '#3a2838'} stroke={INK} strokeWidth={5} /></g>)}</Far>
    <rect x={X} y={840} width={W} height={660} fill={night ? '#20203a' : '#8a8a94'} />
    <path d={`M${X},846 h${W}`} stroke={night ? '#4a4a70' : '#c0c0c8'} strokeWidth={12} />
    {[520, 1240].map((x) => <g key={x} transform={`translate(${x},860)`}><rect x={-7} y={-420} width={14} height={420} fill="#1a1a2c" />{night && <Glow id={`${uid}s${x}`} x={0} y={-430} r={260} c="#ffc06a" o={0.8} />}<circle cy={-430} r={20} fill={night ? '#ffe0a0' : '#dde'} stroke={INK} strokeWidth={4} /></g>)}
    {fl > 0 && <g>
      <path d={`M${X},${wy} ${Array.from({ length: 24 }, (_, i) => `q80,${(i % 2 ? 1 : -1) * 20 + Math.sin(t / 9 + i) * 10} 160,0`).join(' ')} V1500 H${X}Z`} fill="#4a3098" opacity={0.62} />
      <path d={`M${X},${wy} ${Array.from({ length: 24 }, (_, i) => `q80,${(i % 2 ? 1 : -1) * 20 + Math.sin(t / 9 + i) * 10} 160,0`).join(' ')}`} fill="none" stroke="#e8c8ff" strokeWidth={8} opacity={0.85} />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={((rnd(i + 40) * W + t * (1 + rnd(i))) % W) + X} cy={wy + 20 + rnd(i + 41) * 200} r={3 + rnd(i + 2) * 5} fill="#f4d8ff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t / 11 + i))} />)}
    </g>}
  </g>;
};

/** A plain glowing stage for close ups of objects. */
export const Dark: React.FC<SP> = ({ t, uid, o }) => <g>
  <rect x={X} y={-600} width={W} height={2100} fill={o.c ?? '#050818'} />
  <Glow id={`${uid}d`} x={960} y={560} r={900} c={o.glow ?? '#3a4a9a'} o={0.85} />
  <Snow t={t} n={50} o={0.3} />
</g>;

export const SETS: Record<string, React.FC<SP>> = { sea: Sea, beach: Beach, pier: Pier, kitchen: Kitchen, room: Room, street: Street, dark: Dark };
export { FONT, lerp, Person };
