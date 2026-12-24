// Places of the show: all night, all lamp light, always with depth.
import React from 'react';
import { ALL, LINES } from './data';
import { C, Dust, Glow, MONO, TYPE, Txt, lerp, rnd } from './lib';

type S = { f: number; t: number; dur: number };

export const Sky: React.FC<{ t: number }> = ({ t }) => <g>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060a1d" /><stop offset="1" stopColor="#24305e" /></linearGradient>
  <rect x={-200} y={-200} width={2320} height={1480} fill="url(#sky)" />
  {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 90) * 480} r={1 + rnd(i + 4) * 2.4} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t / 19 + i))} />)}
  <circle cx={1660} cy={150} r={70} fill="#f4ecd2" /><circle cx={1636} cy={136} r={62} fill="#0c1330" /></g>;

/** An indoor room. kind changes the back wall. Floor/desk edge at y=780. */
export const Room: React.FC<S & { kind: string }> = ({ kind, t }) => {
  const wall = { study: ['#1a2244', '#0c1028'], office: ['#182a42', '#0a1222'], studio: ['#2c2030', '#120c18'], lab: ['#122a36', '#07131c'], cafe: ['#33261f', '#150f10'], hall: ['#241a3a', '#0e0a1c'], home: ['#2a2238', '#100c1c'], news: ['#202a40', '#0c101e'], vault: ['#1c2430', '#090d14'] }[kind] ?? ['#1a2244', '#0c1028'];
  return <g>
    <linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall[0]} /><stop offset="1" stopColor={wall[1]} /></linearGradient>
    <rect x={-200} y={-200} width={2320} height={1480} fill="url(#rw)" />
    {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${i * 100 - 100},-200 V790`} stroke="#fff" strokeWidth={2} opacity={0.035} />)}
    {(kind === 'study' || kind === 'home') && <g>
      <rect x={120} y={90} width={400} height={420} rx={10} fill="#0a1030" stroke="#6d4a30" strokeWidth={20} />{Array.from({ length: 25 }, (_, i) => <circle key={i} cx={140 + rnd(i) * 360} cy={110 + rnd(i + 8) * 270} r={2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t / 15 + i)} />)}
      <circle cx={420} cy={180} r={40} fill="#f4ecd2" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={140 + i * 74} y={420 - rnd(i + 2) * 90} width={64} height={100 + rnd(i + 2) * 90} fill="#05081a" />)}<path d="M320,90 V510 M120,300 H520" stroke="#6d4a30" strokeWidth={12} />
      {kind === 'study' ? <g><rect x={1340} y={80} width={480} height={430} fill="#6a4a30" stroke="#3a2618" strokeWidth={16} />{[[1430, 170], [1680, 150], [1560, 300], [1420, 420], [1720, 400]].map(([x, y], i) => <g key={i} transform={`rotate(${(rnd(i) - 0.5) * 12} ${x} ${y})`}><rect x={x - 62} y={y - 50} width={124} height={104} fill={C.paper} opacity={0.85} />{[0, 1, 2, 3].map((k) => <rect key={k} x={x - 46} y={y - 28 + k * 18} width={92 - k * 12} height={5} fill="#6d5a3c" />)}<circle cx={x} cy={y - 50} r={9} fill={C.red} /></g>)}<path d="M1430,120 L1680,100 1560,250 1420,370 1720,350" stroke={C.red} strokeWidth={3} fill="none" /></g>
        : <g>{[[1420, 150, 170, 210], [1650, 230, 150, 120]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#34406a" stroke="#c9a04a" strokeWidth={14} /><path d={`M${x + 8},${y + h - 8} l${w / 3},-${h / 2} ${w / 4},${h / 4} ${w / 4},-${h / 3} v${h * 0.55}Z`} fill="#161d3e" /></g>)}</g>}
    </g>}
    {kind === 'office' && <g>{Array.from({ length: 6 }, (_, i) => <g key={i}><rect x={60 + i * 310} y={70} width={240} height={430} fill="#0a1330" stroke="#46618a" strokeWidth={10} />{Array.from({ length: 12 }, (_, k) => <rect key={k} x={84 + i * 310 + (k % 3) * 70} y={110 + Math.floor(k / 3) * 90} width={44} height={50} fill={rnd(i * 13 + k) > 0.66 ? '#ffd98a' : '#14234a'} opacity={0.8} />)}</g>)}</g>}
    {kind === 'studio' && <g>{[140, 470, 1500].map((x, i) => <g key={i} transform={`rotate(${(i - 1) * 3} ${x + 130} 300)`}><rect x={x} y={90 + i * 30} width={260} height={380} fill="#8d4a2c" opacity={0.75} stroke="#d99560" strokeWidth={5} />{Array.from({ length: 40 }, (_, k) => <text key={k} x={x + 30 + (k % 5) * 50} y={140 + i * 30 + Math.floor(k / 5) * 42} fontFamily={MONO} fontSize={30} fill="#1d0c07">{ALL[(k + i * 77) % ALL.length]}</text>)}</g>)}<path d="M840,110 h70 v50 h-25 v190 h-20 v-190 h-25Z M960,100 q60,20 30,90 l-10,180 h-24 l-4,-180 q-30,-50 8,-90Z" fill="#8b8fa8" opacity={0.8} /></g>}
    {kind === 'lab' && <g>{[80, 420, 1360, 1660].map((x, i) => <g key={i}><rect x={x} y={130} width={260} height={650} rx={14} fill="#1c3446" stroke="#3e6478" strokeWidth={6} />{Array.from({ length: 40 }, (_, k) => <circle key={k} cx={x + 40 + (k % 5) * 45} cy={180 + Math.floor(k / 5) * 40} r={9} fill={rnd(k + i * 50 + Math.floor(t / 9)) > 0.62 ? '#59e0c8' : '#0b1c28'} />)}{[0, 1].map((k) => <g key={k} transform={`translate(${x + 75 + k * 110},600) rotate(${t * 4})`}><circle r={46} fill="#0b1c28" stroke="#c9cde0" strokeWidth={5} /><path d="M-30,0 H30 M0,-30 V30" stroke="#c9cde0" strokeWidth={8} /></g>)}</g>)}</g>}
    {kind === 'cafe' && <g>{[260, 960, 1660].map((x, i) => <g key={i}><path d={`M${x},-200 V150`} stroke="#000" strokeWidth={5} /><path d={`M${x - 90},210 Q${x},80 ${x + 90},210Z`} fill="#7a3d2a" /><Glow x={x} y={240} r={260} o={0.45} id={`cf${i}`} /></g>)}<rect x={1260} y={330} width={520} height={14} fill="#6d4a30" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1290 + i * 80} y={270} width={44} height={60} rx={8} fill="#b5483a" opacity={0.8} />)}</g>}
    {kind === 'hall' && <g>{[0, 1, 2].map((r) => Array.from({ length: 13 }, (_, i) => <g key={`${r}${i}`} transform={`translate(${i * 165 + (r % 2) * 80 - 60},${520 + r * 90})`}><circle r={40} fill={['#3a3064', '#2b244c', '#1d1836'][r]} /><path d="M-66,120 Q-60,36 0,36 Q60,36 66,120Z" fill={['#3a3064', '#2b244c', '#1d1836'][r]} /></g>))}<rect x={560} y={70} width={800} height={360} rx={10} fill="#e8e2cc" opacity={0.9} />{Array.from({ length: 7 }, (_, i) => <text key={i} x={960} y={130 + i * 44} textAnchor="middle" fontFamily={MONO} fontSize={32} fill="#2a1d14">{LINES[i].slice(0, 26)}</text>)}<path d="M200,-200 L660,70 H1260 L1720,-200Z" fill="#fff" opacity={0.04} /></g>}
    {kind === 'news' && <g>{[90, 530, 970, 1410].map((x, i) => <g key={i}><rect x={x} y={60} width={400} height={300} fill="#0c1430" stroke="#4a5a80" strokeWidth={12} />{Array.from({ length: 9 }, (_, k) => <rect key={k} x={x + 20 + k * 42} y={360 - 60 - rnd(i * 9 + k) * 150} width={36} height={60 + rnd(i * 9 + k) * 150} fill="#172248" />)}{Array.from({ length: 8 }, (_, k) => <rect key={`w${k}`} x={x + 30 + rnd(k + i * 3) * 330} y={220 + rnd(k * 5 + i) * 110} width={12} height={14} fill="#ffd98a" opacity={0.7} />)}</g>)}
      {[200, 440, 700, 1180, 1460, 1700].map((x, i) => <g key={i} transform={`rotate(${(rnd(i) - 0.5) * 10 + Math.sin(t / 30 + i)} ${x} 470)`}><rect x={x - 80} y={400} width={160} height={200} fill="#d8cfb4" opacity={0.85} /><rect x={x - 62} y={420} width={124} height={22} fill="#2a1d14" />{[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x - 62} y={458 + k * 22} width={k % 3 ? 124 : 90} height={7} fill="#6d5a3c" />)}<circle cx={x} cy={404} r={9} fill={C.red} /></g>)}</g>}
    {kind === 'vault' && <g transform="translate(960,330)"><circle r={360} fill="#39475a" stroke="#8b9ab0" strokeWidth={30} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.52) * 300} cy={Math.sin(i * 0.52) * 300} r={24} fill="#8b9ab0" />)}<g transform={`rotate(${t * 0.7})`}>{[0, 60, 120].map((a) => <rect key={a} x={-190} y={-16} width={380} height={32} rx={16} fill="#c9cde0" transform={`rotate(${a})`} />)}<circle r={70} fill="#5a6a80" stroke="#c9cde0" strokeWidth={14} /></g></g>}
    <rect x={-200} y={780} width={2320} height={500} fill="#090b16" />
  </g>;
};

/** Desk top in perspective, in front of the people. */
export const Desk: React.FC<{ t: number; lamp?: boolean }> = ({ t, lamp = true }) => <g>
  <linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a2a" /><stop offset="1" stopColor="#28160e" /></linearGradient>
  <path d="M-200,790 L2120,790 L2320,1280 L-400,1280Z" fill="url(#dk)" />
  <path d="M-200,790 H2120" stroke="#e0a468" strokeWidth={6} />
  {[850, 930, 1030].map((y, i) => <path key={i} d={`M-300,${y} Q700,${y + 14} 1200,${y - 6} T2300,${y + 6}`} stroke="#1c0f08" strokeWidth={4} fill="none" opacity={0.5} />)}
  {lamp && <g><Glow x={520} y={900} r={760} ry={210} o={0.5} id="dkg" /><g transform="translate(190,720)"><ellipse cx={-30} cy={130} rx={96} ry={22} fill="#14100c" /><path d="M-30,124 L-80,-40 L60,-150" fill="none" stroke="#c9a04a" strokeWidth={17} strokeLinejoin="round" /><path d="M36,-190 Q130,-188 160,-120 L-6,-70 Q-20,-160 36,-190Z" fill="#2c6b5a" stroke="#c9a04a" strokeWidth={5} /><ellipse cx={78} cy={-93} rx={84} ry={17} transform="rotate(-17 78 -93)" fill="#fff3c8" /></g><path d="M190,640 L20,920 H1000 L340,600Z" fill="#ffd98a" opacity={0.07 + Math.sin(t / 13) * 0.006} /></g>}
</g>;

/** The sculpture: an S-shaped copper scroll full of cut letters, a petrified trunk and a pool. Night, CIA courtyard. */
export const Court: React.FC<S & { hi?: number; build?: boolean; dark?: boolean }> = ({ f, t, dur, hi = 0, build }) => {
  const wave = (u: number) => Math.sin(u * Math.PI * 2) * 46, zfac = (u: number) => 1 + Math.cos(u * Math.PI * 2) * 0.07;
  const cols = 44, rows = 17, x0 = 640, w = 1010, sweep = ((t / 120) % 1.4) - 0.2;
  const top = (u: number) => 250 + wave(u) - (zfac(u) - 1) * 200, bot = (u: number) => 800 + wave(u) * 0.5 + (zfac(u) - 1) * 100;
  const us = Array.from({ length: 33 }, (_, i) => i / 32);
  const sect = (row: number) => (row < 3 ? 1 : row < 9 ? 2 : row < 15 ? 3 : 4);
  return <g>
    <Sky t={t} />
    <g>{[[-60, 330, 420], [330, 240, 380], [1600, 300, 420]].map(([x, y, bw], i) => <g key={i}><rect x={x} y={y} width={bw} height={560} fill="#121a3a" />{Array.from({ length: 40 }, (_, k) => <rect key={k} x={x + 24 + (k % 8) * (bw - 40) / 8} y={y + 30 + Math.floor(k / 8) * 74} width={(bw - 40) / 8 - 14} height={40} fill={rnd(i * 41 + k) > 0.7 ? '#ffd98a' : '#1d2a55'} opacity={0.75} />)}</g>)}</g>
    <rect x={-200} y={790} width={2320} height={500} fill="#11192e" /><ellipse cx={960} cy={900} rx={900} ry={150} fill="#1b2744" />
    <Glow x={1140} y={560} r={720} ry={430} o={0.28} id="cg" />
    {/* petrified trunk */}
    <g><path d="M520,880 L548,210 Q600,170 650,215 L668,880Z" fill="#6b4434" stroke="#d99560" strokeWidth={4} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${560 + i * 20},${230 + rnd(i) * 40} Q${552 + i * 22},520 ${556 + i * 24},870`} stroke="#3a2118" strokeWidth={6} fill="none" />)}<ellipse cx={599} cy={212} rx={52} ry={22} fill="#a8734e" stroke="#3a2118" strokeWidth={4} /><ellipse cx={599} cy={212} rx={26} ry={10} fill="none" stroke="#3a2118" strokeWidth={4} /></g>
    {/* copper scroll */}
    <g transform={build ? `translate(${x0},0) scale(${0.08 + 0.92 * lerp(f, 0, dur * 0.6)},1) translate(${-x0},0)` : ''}>
      <linearGradient id="scr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8d4a2c" /><stop offset="0.25" stopColor="#c57a45" /><stop offset="0.5" stopColor="#4b2a22" /><stop offset="0.75" stopColor="#3f7466" /><stop offset="1" stopColor="#8d4a2c" /></linearGradient>
      <path d={`M${us.map((u) => `${x0 + u * w},${top(u)}`).join(' L')} L${[...us].reverse().map((u) => `${x0 + u * w},${bot(u)}`).join(' L')}Z`} fill="url(#scr)" stroke="#f0ad72" strokeWidth={5} strokeLinejoin="round" />
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => { const u = (c + 0.7) / (cols + 0.4), y = top(u) + ((r + 1) / (rows + 0.6)) * (bot(u) - top(u)), lit = hi > 0 && sect(r) === hi, near = Math.max(0, 1 - Math.abs(u - sweep) * 9);
        return <text key={`${r}-${c}`} x={x0 + u * w} y={y} fontFamily={MONO} fontSize={lit ? 27 : 23} textAnchor="middle" fill={lit ? '#fff4cf' : near > 0.3 ? '#ffd98a' : hi ? '#3a1a10' : '#e9a763'}>{ALL[(r * cols + c) % ALL.length]}</text>; }))}
    </g>
    {/* pool */}
    <ellipse cx={1080} cy={890} rx={470} ry={84} fill="#10264a" stroke="#5a6a90" strokeWidth={12} />
    {[0, 1, 2].map((i) => { const p = ((t + i * 30) % 90) / 90; return <ellipse key={i} cx={1000 + i * 90} cy={890} rx={40 + p * 250} ry={8 + p * 46} fill="none" stroke="#8fd8ff" strokeWidth={3} opacity={(1 - p) * 0.6} />; })}
    <ellipse cx={1180} cy={900} rx={170} ry={24} fill="#ffb347" opacity={0.16} />
    <Dust t={t} />
  </g>;
};

/** Archive aisle: shelves running away, boxes, a torch beam that searches. */
export const Archive: React.FC<S> = ({ t }) => <g>
  <rect x={-200} y={-200} width={2320} height={1480} fill="#0a0c18" />
  <rect x={760} y={260} width={400} height={480} fill="#1a2140" /><Glow x={960} y={460} r={380} o={0.35} id="ar" />
  {[-1, 1].map((s) => <g key={s} transform={`translate(960,0) scale(${s},1) translate(-960,0)`}>
    {[0, 1, 2, 3].map((r) => <path key={r} d={`M-200,${120 + r * 300 - 160} L760,${290 + r * 130}`} stroke="#59648f" strokeWidth={14} />)}
    {[0, 1, 2].map((r) => Array.from({ length: 7 }, (_, i) => { const u = i / 7, u2 = (i + 0.86) / 7, X = (v: number) => -200 + 960 * (1 - Math.pow(1 - v, 1.7)), Y = (v: number, rr: number) => (rr * 300 - 40) * (1 - (X(v) + 200) / 960) + (290 + rr * 130) * ((X(v) + 200) / 960);
      return <path key={`${r}${i}`} d={`M${X(u)},${Y(u, r) + (Y(u, r + 1) - Y(u, r)) * 0.28} L${X(u2)},${Y(u2, r) + (Y(u2, r + 1) - Y(u2, r)) * 0.28} L${X(u2)},${Y(u2, r + 1) - 8} L${X(u)},${Y(u, r + 1) - 8}Z`} fill={rnd(r * 9 + i + s) > 0.5 ? '#8a6a44' : '#6d5236'} stroke="#2a1d10" strokeWidth={4} />; }))}
    <path d="M760,250 V760" stroke="#59648f" strokeWidth={14} /></g>)}
  <path d="M760,740 L-200,1280 H2120 L1160,740Z" fill="#171a2c" />
  <path d={`M960,1300 L${700 + Math.sin(t / 26) * 420},${300 + Math.cos(t / 31) * 120} h280Z`} fill="#ffe9b0" opacity={0.1} />
  <Dust t={t} n={60} />
</g>;

export const Auction: React.FC<S & { bids?: number }> = ({ t, f, dur }) => <g>
  <rect x={-200} y={-200} width={2320} height={1480} fill="#1a0f26" />
  {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 180 - 60},-200 q50,500 0,980 h90 q-50,-480 0,-980Z`} fill="#5c1730" />)}
  <Glow x={960} y={250} r={700} ry={480} o={0.35} id="au" />
  <path d="M780,520 h360 l40,240 h-440Z" fill="#6a3a20" stroke="#d99560" strokeWidth={6} />
  {[0, 1].map((r) => Array.from({ length: 9 - r }, (_, i) => { const x = 130 + i * 210 + r * 105, y = 780 + r * 170, up = Math.sin(t / (9 + rnd(i + r) * 8) + i * 2 + r) > 0.55 && f < dur; return <g key={`${r}${i}`} transform={`translate(${x},${y})`}><circle cy={-50} r={56} fill={r ? '#0d0a18' : '#171028'} stroke="#ffab52" strokeWidth={3} /><path d="M-100,180 Q-90,10 0,10 Q90,10 100,180Z" fill={r ? '#0d0a18' : '#171028'} stroke="#ffab52" strokeWidth={3} />{up && <g transform={`translate(78,-90) rotate(${Math.sin(t / 5) * 8})`}><rect x={-7} y={0} width={14} height={100} fill="#8a4a24" /><circle r={46} fill={C.paper} /><Txt y={14} s={40} f={MONO}>{`${(i * 7 + r * 31) % 90 + 10}`}</Txt></g>}</g>; }))}
</g>;

/** Sealed tomb door in the dark; `open` widens the breach and lets the candle light out. */
export const Tomb: React.FC<S & { open?: number }> = ({ f, t, dur, open = 1 }) => { const k = open ? lerp(f, 0, dur * 0.7) : 0.12; return <g>
  <rect x={-200} y={-200} width={2320} height={1480} fill="#1c120c" />
  {Array.from({ length: 60 }, (_, i) => <rect key={i} x={(i % 10) * 200 - (Math.floor(i / 10) % 2) * 100 - 40} y={Math.floor(i / 10) * 160 - 20} width={192} height={150} rx={14} fill={rnd(i) > 0.5 ? '#3a2718' : '#33210f'} />)}
  <path d="M600,940 V300 L700,130 H1220 L1320,300 V940Z" fill="#6a4a28" stroke="#2a1a0c" strokeWidth={24} strokeLinejoin="round" />
  {[0, 1, 2, 3].map((r) => Array.from({ length: 6 }, (_, i) => <text key={`${r}${i}`} x={690 + i * 108} y={300 + r * 160} fontSize={70} textAnchor="middle" fontFamily={TYPE} fill="#2a1a0c">{['𓂀', '☥', '≈', '△', '◎', '╫'][(i + r) % 6]}</text>))}
  <g transform="translate(1120,280)"><path d={`M${-90 * k},0 L-20,${-70 * k} L${60 * k},${-40 * k} L${90 * k},${30 * k} L20,${80 * k} L${-70 * k},${40 * k}Z`} fill="#ffcf6a" stroke="#1c0f06" strokeWidth={10} />
    <Glow x={0} y={0} r={420 * k + 60} o={0.55 * k + 0.1} id="tm" />{k > 0.6 && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 100} cy={(rnd(i + 2) - 0.5) * 80} r={6 + Math.abs(Math.sin(t / 6 + i)) * 9} fill="#fff6c8" />)}</g>
  <Dust t={t} />
</g>; };

/** Top view of the CIA grounds with a pin dropped by the coordinates, about 174 feet southeast. */
export const Map: React.FC<S & { walk?: boolean }> = ({ f, t, dur }) => { const k = lerp(f, 4, dur * 0.7), px = 760 + k * 500, py = 420 + k * 300; return <g>
  <rect x={-200} y={-200} width={2320} height={1480} fill="#10223a" />
  {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 140},-200 V1280 M-200,${i * 100} H2120`} stroke="#3d6a9a" strokeWidth={2} opacity={0.35} />)}
  {[[180, 130, 1500, 170], [180, 800, 1500, 170], [180, 300, 300, 500], [1480, 300, 200, 500]].map(([x, y, w, h], i) => <g key={i}><rect x={x + 16} y={y + 18} width={w} height={h} fill="#000" opacity={0.35} /><rect x={x} y={y} width={w} height={h} fill="#223a5c" stroke="#7fb2e0" strokeWidth={4} />{Array.from({ length: 10 }, (_, k2) => <rect key={k2} x={x + 30 + (k2 % 5) * (w - 60) / 5} y={y + 30 + Math.floor(k2 / 5) * (h - 60) / 2} width={(w - 60) / 5 - 24} height={(h - 60) / 2 - 24} fill="#2e4c74" />)}</g>)}
  <Txt x={960} y={235} s={50} c="#cfe6ff">NEW HEADQUARTERS</Txt>
  <path d="M700,380 q70,-70 130,0 t130,0" stroke="#d99560" strokeWidth={24} fill="none" strokeLinecap="round" /><Txt x={790} y={340} s={40} c="#ffd98a">KRYPTOS</Txt>
  <path d={`M760,420 L${px},${py}`} stroke="#ffd98a" strokeWidth={8} strokeDasharray="22 18" strokeDashoffset={-t} />
  <g transform={`translate(${px},${py - (k < 1 ? 40 : Math.abs(Math.sin(t / 8)) * 18)})`}><path d="M0,0 C-20,-40 -46,-56 -46,-90 a46,46 0 1 1 92,0 C46,-56 20,-40 0,0Z" fill={C.red} stroke="#fff" strokeWidth={5} /><circle cy={-90} r={16} fill="#fff" /></g>
  {k > 0.98 && <><ellipse cx={px} cy={py} rx={30 + (t % 30) * 4} ry={14 + (t % 30) * 2} fill="none" stroke={C.red} strokeWidth={5} opacity={1 - (t % 30) / 30} /><Txt x={px + 30} y={py + 70} s={44} c="#fff" o="#10223a">174 feet southeast</Txt></>}
  <g transform="translate(1780,120)"><circle r={60} fill="none" stroke="#cfe6ff" strokeWidth={4} /><path d="M0,-52 L14,0 L0,52 L-14,0Z" fill="#cfe6ff" /><Txt y={-74} s={34} c="#cfe6ff">N</Txt></g>
</g>; };
