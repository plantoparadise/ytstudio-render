// Full-screen found footage: the sonar and the sea chart with the strikes.
import React from 'react';
import { AMBER, INK, FONT, Glow, rnd, clamp } from './fx';

export const Sonar: React.FC<{ t: number; f: number; dur: number; o: any }> = ({ t, f, dur, o }) => {
  const a = (t * 3.4) % 360, u = f / dur;
  const bx = o.from ? o.from[0] + ((o.to ?? o.from)[0] - o.from[0]) * u : 1240, by = o.from ? o.from[1] + ((o.to ?? o.from)[1] - o.from[1]) * u : 330, br = (o.r ?? 40) * (o.grow ? 1 + u * o.grow : 1);
  return <g>
    <rect x={-500} y={-400} width={2920} height={1900} fill="#02140f" />
    {[140, 280, 420, 560].map((r) => <circle key={r} cx={960} cy={540} r={r} fill="none" stroke="#2f9a70" strokeWidth={3} opacity={0.6} />)}
    <path d="M400,540 H1520 M960,-20 V1100" stroke="#2f9a70" strokeWidth={2} opacity={0.5} />
    <g transform={`rotate(${a} 960 540)`}>{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={`M960,540 L${960 + 560 * Math.cos(-k * 0.09)},${540 + 560 * Math.sin(-k * 0.09)} L${960 + 560 * Math.cos(-(k + 1) * 0.09)},${540 + 560 * Math.sin(-(k + 1) * 0.09)}Z`} fill="#52e6a0" opacity={0.26 - k * 0.03} />)}<path d="M960,540 h560" stroke="#8affc4" strokeWidth={5} /></g>
    <Glow id="son" x={bx} y={by} r={br * 3.2} c="#8affc4" o={0.8} />
    <g fill="#baffd8"><ellipse cx={bx} cy={by} rx={br} ry={br * 1.2} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${bx},${by + br * 0.6} q${(i - 3.5) * br * 0.5},${br * 0.9 + Math.sin(t / 8 + i) * br * 0.3} ${(i - 3.5) * br * 0.7},${br * (1.7 + (i % 2) * 0.5)}`} stroke="#baffd8" strokeWidth={br * 0.16} fill="none" strokeLinecap="round" />)}</g>
    <path d="M960,510 L982,560 H938Z" fill="#fff" />
    <g fontFamily={FONT} fontSize={44} fill="#8affc4" letterSpacing={3}><text x={90} y={990}>{o.label ?? 'SONAR'}</text><text x={1830} y={990} textAnchor="end">{o.read ?? 'CONTACT: 1'}</text></g>
  </g>;
};

const SHIPS: [number, number][] = [[520, 330], [1330, 250], [820, 620], [1560, 610], [390, 720], [1090, 420], [700, 240], [1420, 820], [960, 790], [1180, 660], [300, 480], [1660, 380], [610, 500], [1270, 540], [860, 340], [480, 880], [1530, 180], [1040, 230], [760, 850], [1700, 760], [200, 280], [1130, 900], [1380, 420]];
export const Chart: React.FC<{ t: number; f: number; dur: number; o: any }> = ({ t, f, dur, o }) => {
  const from = o.from ?? 0, to = o.to ?? 23, n = Math.min(to, from + Math.floor(clamp(f / (dur * 0.8)) * (to - from) + 0.001));
  return <g>
    <rect x={-500} y={-400} width={2920} height={1900} fill="#123846" />
    <g stroke="#5a8a90" strokeWidth={2} opacity={0.35}>{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${i * 140 - 400},-200 V1300`} />)}{Array.from({ length: 12 }, (_, i) => <path key={'h' + i} d={`M-500,${i * 140 - 200} H2400`} />)}</g>
    <g fill="#c2b189" stroke={INK} strokeWidth={5}><path d="M-200,-100 H330 Q380,120 250,200 Q300,330 140,380 Q90,520 -200,560Z" /><path d="M1850,-100 Q1760,120 1820,300 Q1720,420 1800,560 Q1700,700 1860,900 L2200,1000 V-100Z" /><path d="M840,120 q90,-50 150,20 q40,70 -60,90 q-110,10 -90,-110Z" /><path d="M560,980 q120,-60 260,0 q60,100 -20,180 H600Z" /></g>
    <g transform="translate(250,900)" stroke="#e8d9b0" strokeWidth={5} fill="none"><circle r={90} /><path d="M0,-120 L22,-22 L120,0 L22,22 L0,120 L-22,22 L-120,0 L-22,-22Z" fill="#c2b189" /></g>
    {SHIPS.slice(0, n).map(([x, y], i) => { const age = f - (i - from) / Math.max(1, to - from) * dur * 0.8, p = i < from ? 1 : clamp(age / 8); return <g key={i} transform={`translate(${x},${y}) scale(${2 - p})`} opacity={p}><circle r={34} fill="#b8392e" opacity={0.3} /><path d="M-17,-17 L17,17 M17,-17 L-17,17" stroke="#ff6a52" strokeWidth={11} strokeLinecap="round" />{i >= from && age < 24 && <circle r={17 + age * 3} fill="none" stroke="#ff6a52" strokeWidth={4} opacity={1 - age / 24} />}</g>; })}
    <g transform="translate(960,150)"><rect x={-260} y={-48} width={520} height={90} rx={8} fill="#02101a" opacity={0.85} /><text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#fff" letterSpacing={3}>SHIPS STRUCK: <tspan fill="#ff6a52">{o.count ?? n}</tspan></text></g>
    {o.you && <g transform="translate(330,310)"><circle r={20} fill={AMBER} stroke={INK} strokeWidth={5} /><circle r={26 + (t % 30)} fill="none" stroke={AMBER} strokeWidth={5} opacity={1 - (t % 30) / 30} /><text x={44} y={12} fontFamily={FONT} fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">YOUR HARBOUR</text></g>}
  </g>;
};
