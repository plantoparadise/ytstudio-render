// The places of the show: the family house, the frozen (or summer) lake, the gravel road, the island sea and the map desk.
import React from 'react';
import { INK, mix, rnd } from './kit';

export type SP = { t: number; f: number; sky?: string; wall?: string };
export const SKIES: Record<string, [string, string, string]> = { day: ['#5fb8f0', '#a9e0ff', '#eaf8ff'], dusk: ['#3b2f6b', '#c8617a', '#ffc27a'], night: ['#070b24', '#152456', '#2e4a85'], snow: ['#7f98b8', '#b4c6da', '#e3ecf5'], dawn: ['#41558f', '#d99aa0', '#ffe3b0'], storm: ['#202a44', '#48546f', '#8b93a6'] };
export const Sky: React.FC<{ k: string; t: number; id?: string }> = ({ k, t, id = 'sky' }) => { const c = SKIES[k] ?? SKIES.day, night = k === 'night';
  return <g><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><rect x={-400} y={-300} width={2720} height={1300} fill={`url(#${id})`} />
    {night && <>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i) * 2100 - 90} cy={rnd(i, 2) * 480 - 40} r={1.5 + rnd(i, 3) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.sin(t / 9 + i)} />)}
      {[0, 1, 2].map((j) => <path key={j} d={`M-200,${200 + j * 60} ${Array.from({ length: 13 }, (_, i) => `L${-200 + i * 200},${180 + j * 55 + Math.sin(i * 0.8 + t / 28 + j * 2) * 60}`).join(' ')}`} fill="none" stroke={['#4dffb0', '#57d8ff', '#b37bff'][j]} strokeWidth={50 - j * 10} opacity={0.13} strokeLinecap="round" />)}</>}
    {!night && k !== 'storm' && <g transform={`translate(${k === 'dusk' ? 1500 : 1620},${k === 'dusk' ? 470 : 170})`}><circle r={130} fill="#fff3b8" opacity={0.25} /><circle r={72} fill={k === 'dusk' ? '#ffb45c' : '#fff6c4'} /></g>}
    {!night && [0, 1, 2, 3].map((i) => { const x = ((i * 610 + t * (0.5 + i * 0.12)) % 2500) - 300, y = 110 + rnd(i, 5) * 180; return <g key={i} transform={`translate(${x},${y}) scale(${0.7 + rnd(i, 6) * 0.6})`} fill={k === 'storm' ? '#6b748a' : '#fff'} opacity={0.85}><ellipse rx={120} ry={34} /><circle cx={-35} cy={-24} r={46} /><circle cx={35} cy={-32} r={56} /></g>; })}
  </g>; };

export const Pine: React.FC<{ x: number; y: number; h: number; c?: string; snow?: boolean; sway?: number }> = ({ x, y, h, c = '#1f5b47', snow, sway = 0 }) => <g transform={`translate(${x},${y}) skewX(${sway})`}>
  <rect x={-h * 0.045} y={-h * 0.14} width={h * 0.09} height={h * 0.16} fill="#4a3123" />
  {[0, 1, 2].map((i) => <path key={i} d={`M0,${-h * (1 - i * 0.02) + i * h * 0.24} L${h * (0.19 + i * 0.07)},${-h * 0.56 + i * h * 0.21} L${-h * (0.19 + i * 0.07)},${-h * 0.56 + i * h * 0.21}Z`} fill={mix(c, '#000000', i * 0.08)} />)}
  {snow && <path d={`M0,${-h} L${h * 0.09},${-h * 0.79} L${-h * 0.09},${-h * 0.79}Z`} fill="#f2f7ff" />}
</g>;
const Forest: React.FC<{ y: number; n: number; h: number; c: string; seed: number; snow?: boolean; t: number }> = ({ y, n, h, c, seed, snow, t }) => <g>{Array.from({ length: n }, (_, i) => <Pine key={i} x={-300 + (2500 / n) * i + rnd(i, seed) * 60} y={y + rnd(i, seed + 1) * 26} h={h * (0.65 + rnd(i, seed + 2) * 0.6)} c={c} snow={snow} sway={Math.sin(t / 30 + i) * 0.6} />)}</g>;
export const Snow: React.FC<{ t: number; n?: number }> = ({ t, n = 70 }) => <g fill="#fff">{Array.from({ length: n }, (_, i) => { const y = (rnd(i, 4) * 1200 + t * (2 + rnd(i, 7) * 3)) % 1200 - 60, x = rnd(i, 8) * 2100 - 90 + Math.sin(t / 20 + i) * 30; return <circle key={i} cx={x} cy={y} r={2 + rnd(i, 9) * 4} opacity={0.8} />; })}</g>;

/** Lake seen from the shore. water=true: summer waves; else ice and snow. */
export const Lake: React.FC<SP & { water?: boolean; thin?: boolean }> = ({ t, sky = 'day', water, thin }) => { const dark = sky === 'night', winter = !water;
  const ice = dark ? ['#33507f', '#6d8fbd'] : sky === 'dusk' ? ['#a783a8', '#f0c9bd'] : ['#a9cfe8', '#eef8ff'], wat = dark ? ['#0c1c40', '#1e3a6b'] : ['#2b7ab0', '#57abd2'], g = water ? wat : ice;
  return <g><Sky k={sky} t={t} />
    <path d="M-400,560 Q200,490 700,545 T1700,530 T2400,540 V640 H-400Z" fill={dark ? '#101c3c' : sky === 'dusk' ? '#4d3b63' : '#5b86a3'} />
    <Forest y={588} n={44} h={96} c={dark ? '#0e2035' : '#2c5a63'} seed={3} t={t} />
    <linearGradient id="lk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={g[0]} /><stop offset="1" stopColor={g[1]} /></linearGradient><rect x={-400} y={590} width={2720} height={800} fill="url(#lk)" />
    {water ? Array.from({ length: 36 }, (_, i) => { const y = 620 + i * 14, x = ((rnd(i) * 2300 + t * (1 + i * 0.08) * (i % 2 ? 1 : -1)) % 2300 + 2300) % 2300 - 200; return <path key={i} d={`M${x},${y} q${30 + i},${-10} ${60 + i * 2},0 t${60 + i * 2},0`} fill="none" stroke="#fff" strokeWidth={3 + i * 0.1} opacity={0.3} strokeLinecap="round" />; })
      : <>{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${rnd(i) * 2000 - 100},${640 + rnd(i, 2) * 400} l${60 + rnd(i, 3) * 90},${-8 + rnd(i, 4) * 26} l${40},${-18} l${70},${14}`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
        {thin && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={200 + rnd(i, 11) * 1600} cy={680 + rnd(i, 12) * 340} rx={60 + rnd(i, 13) * 90} ry={18 + rnd(i, 14) * 22} fill="#2a6a94" opacity={0.85} stroke="#fff" strokeWidth={4} />)}
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={i * 480 + rnd(i, 20) * 200 - 60} cy={620 + (i % 2) * 24} rx={170} ry={18} fill="#fff" opacity={dark ? 0.35 : 0.8} />)}</>}
    {winter && (sky === 'snow' || sky === 'night') && <Snow t={t} n={50} />}
  </g>; };

/** Gravel road through the north woods. */
export const Road: React.FC<SP & { winter?: boolean }> = ({ t, sky = 'day', winter }) => { const dark = sky === 'night';
  return <g><Sky k={sky} t={t} />
    <Forest y={610} n={30} h={250} c={dark ? '#10283a' : '#3d6f62'} seed={11} t={t} snow={winter} />
    <rect x={-400} y={600} width={2720} height={780} fill={winter ? (dark ? '#6c85ad' : '#e8f1fa') : dark ? '#1d3b30' : '#5a9a52'} />
    <Forest y={690} n={15} h={370} c={dark ? '#0c2130' : '#24574a'} seed={23} t={t} snow={winter} />
    <path d="M-400,760 H2320 V960 H-400Z" fill={dark ? '#3c3a46' : '#a99179'} /><path d="M-400,760 H2320 M-400,960 H2320" stroke={INK} strokeWidth={6} opacity={0.5} />
    {Array.from({ length: 110 }, (_, i) => <ellipse key={i} cx={rnd(i, 31) * 2400 - 200} cy={775 + rnd(i, 32) * 170} rx={4 + rnd(i, 33) * 8} ry={3 + rnd(i, 34) * 3} fill="#000" opacity={0.18} />)}
    {winter && <Snow t={t} n={40} />}
  </g>; };

/** An island in a northern sea (the pig war). */
export const Isle: React.FC<SP> = ({ t, sky = 'day' }) => <g><Sky k={sky} t={t} />
  <path d="M-400,540 L100,430 L340,500 L620,440 L900,540Z M1300,540 L1620,450 L2000,520 L2320,480 V560 H1300Z" fill={sky === 'night' ? '#0f1b3d' : '#6f93ad'} />
  <rect x={-400} y={540} width={2720} height={300} fill={sky === 'night' ? '#152c55' : '#2f7fae'} />
  {Array.from({ length: 24 }, (_, i) => { const x = ((rnd(i, 41) * 2300 + t * 1.4 * (i % 2 ? 1 : -1)) % 2300 + 2300) % 2300 - 200; return <path key={i} d={`M${x},${560 + i * 9} q30,-10 60,0 t60,0`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.35} />; })}
  <path d="M-400,760 Q300,670 900,725 T2320,700 V1380 H-400Z" fill={sky === 'night' ? '#21402f' : '#74ad55'} stroke={INK} strokeWidth={6} />
  <path d="M-400,900 Q500,830 1100,890 T2320,860 V1380 H-400Z" fill={sky === 'night' ? '#1a3327' : '#5f9745'} />
  {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${rnd(i, 43) * 1920},${760 + rnd(i, 44) * 280} l6,-22 l6,22 l8,-16 l2,18`} fill="none" stroke="#3f6f2e" strokeWidth={4} />)}
</g>;

/** The family house. wall: home | paris | school */
export const Room: React.FC<SP> = ({ t, sky = 'day', wall = 'home' }) => { const W = wall === 'paris' ? ['#2e6a6a', '#285c5e', '#c9a45a'] : wall === 'school' ? ['#e7c98a', '#dfbd7b', '#8a5a32'] : ['#8d3f56', '#80374d', '#e0b56a'];
  const win = (x: number, w: number, h: number) => <g transform={`translate(${x},120)`}><clipPath id={`win${x}`}><rect width={w} height={h} rx={wall === 'paris' ? w / 2 : 16} /></clipPath>
    <g clipPath={`url(#win${x})`}><g transform={`translate(${-x * 0.4},-80)`}><Sky k={sky} t={t} id={`ws${x}`} /></g>
      {wall === 'paris' ? <g fill={sky === 'night' ? '#141b38' : '#5c6f91'}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 90 - 20},${h} V${h - 90 - rnd(i, 3) * 60} l45,-34 l45,34 V${h}Z`} />)}<path d={`M${w * 0.6},${h - 60} L${w * 0.66},${h - 300} L${w * 0.72},${h - 60}Z`} /></g> : <><Forest y={h} n={60} h={130} c="#2c5a63" seed={x} t={t} /></>}
      {sky === 'snow' && <g transform="translate(0,-100) scale(0.6)"><Snow t={t} n={50} /></g>}</g>
    <rect width={w} height={h} rx={wall === 'paris' ? w / 2 : 16} fill="none" stroke="#f4e6c8" strokeWidth={22} /><path d={`M${w / 2},0 V${h} M0,${h / 2} H${w}`} stroke="#f4e6c8" strokeWidth={10} /><rect x={-26} y={h} width={w + 52} height={26} rx={8} fill="#f4e6c8" stroke={INK} strokeWidth={4} /></g>;
  return <g><rect x={-400} y={-300} width={2720} height={1150} fill={W[0]} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-380 + i * 90} y={-300} width={36} height={1100} fill={W[1]} />)}
    {win(120, 340, 430)}{win(1460, 340, 430)}
    <rect x={-400} y={700} width={2720} height={130} fill={mix(W[0], INK, 0.35)} /><rect x={-400} y={694} width={2720} height={16} fill={W[2]} />
    <rect x={-400} y={830} width={2720} height={550} fill="#7a4a30" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-400,${852 + i * i * 9 + i * 22} H2320`} stroke="#5c3522" strokeWidth={5} />)}
    <ellipse cx={960} cy={965} rx={760} ry={110} fill={wall === 'paris' ? '#7a2f45' : '#2f6d74'} stroke={W[2]} strokeWidth={12} />
    <g transform={`translate(960,${wall === 'paris' ? 70 : 40}) rotate(${Math.sin(t / 45) * 1.4})`}><path d="M0,-300 V0" stroke={INK} strokeWidth={8} /><path d="M-90,60 Q-70,-6 0,-6 Q70,-6 90,60Z" fill={W[2]} stroke={INK} strokeWidth={6} />{wall === 'paris' && [-110, -40, 40, 110].map((x, i) => <g key={x} transform={`translate(${x},70)`}><path d="M0,0 V22" stroke="#fff3b8" strokeWidth={12} /><ellipse cy={-6 - Math.sin(t / 3 + i) * 2} rx={7} ry={13} fill="#ffd75a" /></g>)}<ellipse cy={64} rx={56} ry={14} fill="#fff6c4" /></g>
    <radialGradient id="lamp"><stop offset="0" stopColor="#ffe9a8" stopOpacity={0.35} /><stop offset="1" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient><ellipse cx={960} cy={420} rx={820} ry={560} fill="url(#lamp)" />
  </g>; };

export const Table: React.FC<{ y?: number }> = ({ y = 830 }) => <g transform={`translate(0,${y})`}><ellipse cx={960} cy={215} rx={640} ry={30} fill="#000" opacity={0.3} />
  {[470, 1450].map((x) => <rect key={x} x={x - 25} y={40} width={50} height={180} fill="#5a321f" stroke={INK} strokeWidth={6} />)}
  <path d="M330,0 H1590 L1680,66 H240Z" fill="#b9794a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={240} y={66} width={1440} height={46} rx={10} fill="#8b5433" stroke={INK} strokeWidth={6} /></g>;

/** Top view of a desk by candle light. */
export const Desk: React.FC<SP> = ({ t }) => <g><rect x={-400} y={-300} width={2720} height={1700} fill="#4b2a1c" />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M-400,${i * 100 - 100} C400,${i * 100 - 130} 1200,${i * 100 - 60} 2320,${i * 100 - 110}`} fill="none" stroke="#3a1f15" strokeWidth={10} />)}
  <radialGradient id="cand"><stop offset="0" stopColor="#ffcf6e" stopOpacity={0.5 + 0.05 * Math.sin(t / 4)} /><stop offset="1" stopColor="#ffcf6e" stopOpacity={0} /></radialGradient><circle cx={1750} cy={130} r={900} fill="url(#cand)" />
  <g transform="translate(1790,190)"><circle r={74} fill="#b98a3c" stroke={INK} strokeWidth={6} /><circle r={38} fill="#f4ead2" stroke={INK} strokeWidth={5} /><path d={`M0,8 C${-24},-8 ${-8 + Math.sin(t / 3) * 7},-38 ${Math.sin(t / 2.3) * 9},${-62 - Math.sin(t / 4) * 8} C${10},-32 ${24},-8 0,8Z`} fill="#ffb12e" /><ellipse cy={-8} rx={8} ry={14} fill="#fff3b8" /></g>
</g>;
