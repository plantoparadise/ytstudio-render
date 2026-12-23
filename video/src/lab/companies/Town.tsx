// The town: sky, hills, back street, main street, things passing the camera, weather, and a camera that eases.
import React from 'react';
import { mix } from '../../atlas/Atlas';
import { FONT, INK } from './Build';
import { Car } from './Props';

export type Sky = 'dusk' | 'gold' | 'noon' | 'night' | 'snow' | 'dawn' | 'storm' | 'pink';
export const SKY: Record<Sky, { a: string; b: string; far: string; back: string; road: string; walk: string; sun: string; sx: number; sy: number; lit: number; shade: string; o: number }> = {
  dusk: { a: '#4c3a7a', b: '#ffa25e', far: '#8d5276', back: '#6d3f66', road: '#4a3450', walk: '#d08d6c', sun: '#ffd57a', sx: 330, sy: 420, lit: 0.6, shade: '#2a0f3a', o: 0.34 },
  gold: { a: '#5f7fbe', b: '#ffd98a', far: '#b07f7a', back: '#8f5f6c', road: '#5a4358', walk: '#e3a777', sun: '#fff0b0', sx: 260, sy: 300, lit: 0.3, shade: '#43163f', o: 0.3 },
  noon: { a: '#5aa3dc', b: '#d9f0ea', far: '#86a3a0', back: '#7d7f96', road: '#59505f', walk: '#d8b48e', sun: '#fffbe0', sx: 420, sy: 170, lit: 0.1, shade: '#2b2350', o: 0.24 },
  night: { a: '#0d0f2e', b: '#3a2d62', far: '#282350', back: '#201b3e', road: '#1f1a33', walk: '#4c3d5e', sun: '#e9ecff', sx: 1570, sy: 200, lit: 1, shade: '#05020f', o: 0.4 },
  snow: { a: '#6a719c', b: '#e3cfd6', far: '#9d92ab', back: '#7a6c8c', road: '#8d86a0', walk: '#e8e4ee', sun: '#fff', sx: 380, sy: 250, lit: 0.6, shade: '#35305a', o: 0.24 },
  dawn: { a: '#6d8fd0', b: '#ffc4a0', far: '#7a6f9e', back: '#8a6788', road: '#55425e', walk: '#dfa184', sun: '#fff1c4', sx: 1540, sy: 430, lit: 0.4, shade: '#2c1240', o: 0.3 },
  storm: { a: '#262240', b: '#8a5f72', far: '#4b3c5c', back: '#3c2f4d', road: '#2e2540', walk: '#7d5f6c', sun: '#c9a08a', sx: 300, sy: 430, lit: 0.85, shade: '#10061c', o: 0.4 },
  pink: { a: '#7d5aa6', b: '#ffb7a4', far: '#a7688e', back: '#80517c', road: '#533a5c', walk: '#e09a8a', sun: '#ffe0a0', sx: 1560, sy: 380, lit: 0.4, shade: '#2a0f3a', o: 0.3 },
};
export type Cam = [number, number, number];
/** Camera for a layer at depth d (0 = infinitely far, 1 = the street, >1 = in front). */
export const layer = (c: Cam, d: number) => { const z = 1 + (c[2] - 1) * Math.min(d, 1.25); return `translate(960,540) scale(${z}) translate(${-(960 + (c[0] - 960) * d)},${-(540 + (c[1] - 540) * Math.min(d, 1))})`; };
const hill = (y: number, amp: number, k: number) => { let p = `M-900,1100 L-900,${y}`; for (let x = -900; x <= 2900; x += 190) p += ` Q${x + 95},${y - amp * (0.45 + Math.abs(Math.sin(x * 0.0053 + k)))} ${x + 190},${y + Math.sin(x * 0.011 + k) * 18}`; return p + ' L2900,1100Z'; };

export const SkyBack: React.FC<{ sky: Sky; cam: Cam; t: number; mountains?: boolean; uid: number }> = ({ sky, cam, t, mountains, uid }) => {
  const K = SKY[sky];
  return <g>
    <defs><linearGradient id={`sk${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={K.a} /><stop offset="0.78" stopColor={K.b} /></linearGradient></defs>
    <rect x={-20} y={-20} width={1960} height={1120} fill={`url(#sk${uid})`} />
    <g transform={layer(cam, 0.08)}>
      <circle cx={K.sx} cy={K.sy} r={150} fill={K.sun} opacity={0.18} /><circle cx={K.sx} cy={K.sy} r={105} fill={K.sun} opacity={0.3} /><circle cx={K.sx} cy={K.sy} r={70} fill={K.sun} />
      {sky === 'night' && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 397) % 2100 - 90} cy={(i * 211) % 520} r={2 + (i % 3)} fill="#fff" opacity={0.45 + 0.45 * Math.sin(t / 9 + i)} />)}
      {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 530 + t * (0.5 + i * 0.12)) % 2500) - 300, y = 110 + ((i * 137) % 260); return <g key={i} transform={`translate(${x},${y}) scale(${0.7 + (i % 3) * 0.3})`} opacity={sky === 'night' ? 0.12 : sky === 'storm' ? 0.5 : 0.55}><path d="M-120,20 Q-130,-24 -70,-22 Q-52,-70 8,-52 Q56,-78 84,-26 Q140,-30 130,20Z" fill={mix(K.b, sky === 'storm' ? '#1c1430' : '#ffffff', 0.55)} /></g>; })}
    </g>
    {mountains && <g transform={layer(cam, 0.14)}>{[[250, 300, 360], [700, 250, 430], [1180, 320, 380], [1650, 280, 420]].map(([x, y, w], i) => <g key={i}><path d={`M${x - w},760 L${x},${y} L${x + w},760Z`} fill={mix(K.far, K.a, 0.45)} /><path d={`M${x - w * 0.27},${y + 124} L${x},${y} L${x + w * 0.27},${y + 124} l-40,-16 l-30,28 l-42,-30 l-40,26 l-30,-24Z`} fill="#fff2ea" /></g>)}</g>}
    <g transform={layer(cam, 0.22)}><path d={hill(690, 120, 1)} fill={mix(K.far, K.b, 0.35)} /></g>
    <g transform={layer(cam, 0.34)}><path d={hill(750, 80, 4)} fill={K.far} /></g>
  </g>;
};

export const Street: React.FC<{ sky: Sky; cam: Cam; t: number; year?: string; cars?: boolean; snowy?: boolean; uid: number }> = ({ sky, cam, t, year, cars = true }) => {
  const K = SKY[sky], snowy = sky === 'snow';
  return <g>
    <g transform={layer(cam, 0.55)}>
      {Array.from({ length: 15 }, (_, i) => { const x = -500 + i * 215, h = 150 + ((i * 83) % 150), w = 165 + ((i * 37) % 40), col = mix(K.back, ['#c2604f', '#4f7a9c', '#c99a52', '#6f8a66'][i % 4], 0.2);
        return <g key={i} transform={`translate(${x},800)`}><rect x={-w / 2} y={-h} width={w} height={h} fill={col} stroke={mix(col, INK, 0.5)} strokeWidth={5} />
          {i % 3 ? <path d={`M${-w / 2 - 10},${-h} L0,${-h - 62} L${w / 2 + 10},${-h}Z`} fill={mix(col, INK, 0.3)} /> : <rect x={-w / 2 - 8} y={-h - 16} width={w + 16} height={20} fill={mix(col, INK, 0.3)} />}
          {[0, 1, 2, 3].map((k) => <rect key={k} x={-w / 2 + 22 + (k % 2) * (w - 76)} y={-h + 28 + Math.floor(k / 2) * 62} width={32} height={38} fill={(i * 3 + k) % 4 < K.lit * 4 ? '#ffd27a' : mix(col, INK, 0.45)} />)}</g>; })}
      <rect x={-900} y={798} width={3800} height={300} fill={mix(K.back, INK, 0.25)} />
      {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${-420 + i * 340},800)`}><rect x={-8} y={-50} width={16} height={50} fill={mix(K.back, INK, 0.4)} /><circle cy={-78 + Math.sin(t / 20 + i) * 2} r={46} fill={snowy ? '#c9bfd2' : mix(K.back, '#4f7a4a', 0.5)} /></g>)}
    </g>
    <g transform={layer(cam, 1)}>
      <rect x={-1400} y={846} width={4800} height={90} fill={K.walk} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${-1400 + i * 165},846 l-40,90`} stroke={INK} strokeWidth={3} opacity={0.25} />)}
      <rect x={-1400} y={936} width={4800} height={28} fill={mix(K.walk, INK, 0.4)} stroke={INK} strokeWidth={5} />
      <rect x={-1400} y={964} width={4800} height={520} fill={K.road} />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-1400 + i * 230} y={1036} width={120} height={14} rx={6} fill={snowy ? '#fff' : '#f2c46a'} opacity={0.6} />)}
    </g>
    {cars && <g />}
  </g>;
};

/** Cars in the road and soft dark shapes close to the lens: these move faster than the street. */
export const Front: React.FC<{ sky: Sky; cam: Cam; t: number; cars?: boolean; fg?: boolean; old?: boolean }> = ({ sky, cam, t, cars = true, fg = true }) => {
  const dark = mix(SKY[sky].road, INK, 0.55);
  return <g>
    {cars && <g transform={layer(cam, 1.1)}>{[0, 1].map((i) => { const x = ((t * (i ? 4.6 : 3.4) + i * 2100 + 300) % 4600) - 1200; return <g key={i} transform={i ? `translate(${1920 - x},1010) scale(-.8,.8)` : `translate(${x},1085)`}><Car c={['#d9794a', '#4f8f8a'][i]} t={t} /></g>; })}</g>}
    {fg && <g transform={layer(cam, 1.55)}>
      <g transform="translate(60,1130)"><path d="M0,0V-640" stroke={dark} strokeWidth={30} strokeLinecap="round" /><path d="M0,-640 q10,-60 80,-50" fill="none" stroke={dark} strokeWidth={18} strokeLinecap="round" /><path d="M54,-692 h60 l-10,50 h-40Z" fill="#ffd27a" stroke={dark} strokeWidth={9} /></g>
      <g transform={`translate(1930,1140) rotate(${Math.sin(t / 30) * 1.5})`}>{[[0, -40, 120], [-110, 0, 90], [110, -10, 100], [-30, -130, 80]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={dark} />)}</g>
      <g transform="translate(480,1200)">{[-70, 0, 80].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -20 : 10} r={70} fill={dark} />)}</g>
    </g>}
  </g>;
};

export const Weather: React.FC<{ w?: string; t: number }> = ({ w, t }) => !w ? null : w === 'snow'
  ? <g>{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={((i * 263 + Math.sin(t / 22 + i) * 40) % 1960 + 1960) % 1960 - 20} cy={(i * 137 + t * (2 + (i % 4))) % 1120 - 20} r={3 + (i % 4)} fill="#fff" opacity={0.85} />)}</g>
  : w === 'rain' ? <g stroke="#cfd8ff" strokeWidth={3} opacity={0.5}>{Array.from({ length: 110 }, (_, i) => { const x = (i * 197) % 2100 - 60, y = (i * 89 + t * 38) % 1150 - 40; return <path key={i} d={`M${x - y * 0.12},${y} l-7,48`} />; })}</g>
  : w === 'leaves' ? <g>{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={((i * 331 + t * (4 + (i % 3))) % 2100) - 90} cy={((i * 149 + t * 2.4) % 1000) + Math.sin(t / 8 + i) * 30} rx={14} ry={8} fill={['#e8893a', '#d9a93c', '#b8503c'][i % 3]} stroke={INK} strokeWidth={2} transform="" />)}</g>
  : w === 'confetti' ? <g>{Array.from({ length: 80 }, (_, i) => <rect key={i} x={(i * 241) % 1900 + Math.sin(t / 9 + i) * 30} y={(i * 127 + t * (5 + (i % 4))) % 1100 - 40} width={16} height={24} fill={['#ffd34d', '#ff6b7a', '#6fd0ff', '#8fe08a'][i % 4]} stroke={INK} strokeWidth={2} />)}</g> : null;

/** The year on a street sign, drawn above everything that passes by. */
export const Year: React.FC<{ cam: Cam; year?: string }> = ({ cam, year }) => <>
    {year && <g transform={layer(cam, 1)}>{(() => { const x = cam[0] - 830 / cam[2], y = cam[1] + 370 / cam[2]; return <g transform={`translate(${x},${y}) scale(${1 / cam[2]})`}><rect x={-6} y={0} width={16} height={130} fill={INK} /><rect x={-104} y={-52} width={208} height={90} rx={14} fill="#2f6b52" stroke={INK} strokeWidth={7} /><rect x={-94} y={-42} width={188} height={70} rx={8} fill="none" stroke="#fff3d6" strokeWidth={3} /><text y={18} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff3d6">{year}</text></g>; })()}</g>}
</>;
