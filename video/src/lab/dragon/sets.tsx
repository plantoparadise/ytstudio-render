// Places: the cave, the ledge, the village, the hearth, and the pictures of other mothers.
import React from 'react';
import { Glow, Fog, Motes, clamp, rnd, lerp } from '../monster/fx';
import { INK, FIRE, GOLD, SNOW } from './art';
import { Flame } from './people';

export type SetP = { t: number; uid: string; o: any; px: number };
const G: React.FC<{ id: string; s: [number, string][] }> = ({ id, s }) => <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{s.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>;

export const Snow: React.FC<{ t: number; n?: number; o?: number; wind?: number }> = ({ t, n = 90, o = 0.8, wind = 1.4 }) => (
  <g fill="#e8f2ff">{Array.from({ length: n }, (_, i) => { const sp = 1.5 + rnd(i) * 3, y = ((rnd(i + 9) * 1250 + t * sp) % 1250) - 100, x = ((rnd(i + 3) * 2300 + t * wind * sp * 0.6 + Math.sin(t / 23 + i) * 24) % 2300) - 190; return <circle key={i} cx={x} cy={y} r={1.6 + rnd(i + 5) * 4.5} opacity={o * (0.3 + rnd(i + 2) * 0.7)} />; })}</g>
);

const range = (y: number, amp: number, seed: number, x0 = -700, x1 = 2700, step = 190) => {
  let d = `M${x0},1400 L${x0},${y}`;
  for (let x = x0, i = 0; x <= x1; x += step, i++) d += ` L${x + step * 0.5},${y - amp * (0.3 + rnd(seed + i))} L${x + step},${y - amp * 0.25 * rnd(seed + i + 40)}`;
  return d + ` L${x1 + step},1400Z`;
};
const Sky: React.FC<{ uid: string; kind: string; t: number }> = ({ uid, kind, t }) => {
  const C: Record<string, [number, string][]> = { night: [[0, '#050a1c'], [0.55, '#16305c'], [1, '#4a72a8']], day: [[0, '#3f6da8'], [0.55, '#8db4dd'], [1, '#e6eef8']], dawn: [[0, '#1c2150'], [0.5, '#8a5a82'], [1, '#ffbe86']] };
  return <g><G id={uid + 'sk'} s={C[kind] ?? C.night} /><rect x={-800} y={-600} width={3600} height={1900} fill={`url(#${uid}sk)`} />
    {kind === 'night' && <>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i) * 2400 - 200} cy={rnd(i + 8) * 520 - 120} r={1 + rnd(i + 2) * 2.4} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t / 23 + i))} />)}<Glow id={uid + 'mo'} x={420} y={180} r={220} c={SNOW} o={0.6} /><circle cx={420} cy={180} r={52} fill="#eef4ff" /></>}
    {kind === 'dawn' && <Glow id={uid + 'su'} x={1200} y={700} r={700} ry={300} c="#ffd9a0" o={0.9} />}
  </g>;
};
const Peaks: React.FC<{ kind: string; y?: number }> = ({ kind, y = 700 }) => {
  const c = kind === 'day' ? ['#8ea8cc', '#5f7fae', '#dfe9f6'] : kind === 'dawn' ? ['#8a6a92', '#544670', '#f0c0a8'] : ['#243e6c', '#14264a', '#6d92c8'];
  return <g><path d={range(y - 60, 330, 11, -700, 2700, 300)} fill={c[0]} /><path d={range(y - 60, 330, 11, -700, 2700, 300)} fill="none" stroke={c[2]} strokeWidth={14} opacity={0.75} /><path d={range(y + 80, 250, 57, -700, 2700, 240)} fill={c[1]} /><path d={range(y + 80, 250, 57, -700, 2700, 240)} fill="none" stroke={c[2]} strokeWidth={8} opacity={0.5} /></g>;
};

/** inside her cave. o: sky night|day|dawn, mouth x, floor y, marks (height lines on the wall), nest, egg-hollow, ember (0..1) */
const Cave: React.FC<SetP> = ({ t, uid, o, px }) => {
  const sky = o.sky ?? 'night', mx = o.mx ?? 1560, fl = o.floor ?? 900, ember = o.ember ?? 0.7;
  const hole = `M${mx - 330},${fl - 40} C${mx - 380},${fl - 380} ${mx - 250},${fl - 700} ${mx - 20},${fl - 720} C${mx + 240},${fl - 750} ${mx + 370},${fl - 430} ${mx + 340},${fl - 40}Z`;
  return <g>
    <G id={uid + 'r'} s={[[0, '#0d0812'], [0.6, '#241522'], [1, '#3a2028']]} />
    <rect x={-800} y={-600} width={3600} height={1900} fill={`url(#${uid}r)`} />
    {/* far rock facets */}
    <g transform={`translate(${-px * 0.1},0)`}>{Array.from({ length: 30 }, (_, i) => { const x = -500 + (i % 10) * 300 + rnd(i) * 120, y = -80 + Math.floor(i / 10) * 290 + rnd(i + 3) * 100, s = 130 + rnd(i + 5) * 90; return <path key={i} d={`M${x - s},${y} L${x - s * 0.3},${y - s * 0.7} L${x + s * 0.7},${y - s * 0.4} L${x + s},${y + s * 0.4} L${x},${y + s * 0.8}Z`} fill={i % 2 ? '#2a1927' : '#1f1220'} stroke="#160c18" strokeWidth={6} />; })}</g>
    <clipPath id={uid + 'm'}><path d={hole} /></clipPath>
    <g clipPath={`url(#${uid}m)`}><Sky uid={uid} kind={sky} t={t} /><g transform={`translate(${-px * 0.25},0)`}><Peaks kind={sky} y={fl - 220} /></g><Snow t={t} n={60} /></g>
    <path d={hole} fill="none" stroke={sky === 'dawn' ? '#ffc9a0' : SNOW} strokeWidth={14} opacity={0.6} />
    <path d={hole} fill="none" stroke="#1a0e1a" strokeWidth={46} transform={`translate(${mx},${fl - 350}) scale(1.07) translate(${-mx},${350 - fl})`} />
    <Glow id={uid + 'sn'} x={mx - 60} y={fl - 280} r={760} c={sky === 'dawn' ? '#ffb890' : '#7fa8ee'} o={0.34} />
    {/* wall scratches: how tall you were */}
    {Array.from({ length: o.marks ?? 0 }, (_, i) => <g key={i} stroke="#d8c0a8" strokeWidth={8} strokeLinecap="round" opacity={0.85}><path d={`M${o.markx ?? 180},${fl - 140 - i * 58} q40,-6 84,2`} /><path d={`M${(o.markx ?? 180) + 104},${fl - 150 - i * 58} v22`} strokeWidth={5} /></g>)}
    {/* ceiling teeth */}
    {Array.from({ length: 16 }, (_, i) => { const x = -600 + i * 210 + rnd(i) * 90, h = 110 + rnd(i + 2) * 190; return <path key={i} d={`M${x - 80},-620 L${x - 58},-90 Q${x - 20},${h * 0.5 - 90} ${x},${h - 90} Q${x + 14},${h * 0.4 - 90} ${x + 60},-96 L${x + 84},-620Z`} fill="#140a16" />; })}
    {/* floor */}
    <G id={uid + 'f'} s={[[0, '#4a2a2a'], [0.25, '#2c1a20'], [1, '#100a10']]} />
    <path d={`M-800,${fl - 30} C-200,${fl - 70} 300,${fl - 10} 900,${fl - 34} S1900,${fl - 70} 2800,${fl - 20} V1500 H-800Z`} fill={`url(#${uid}f)`} stroke="#6a3a34" strokeWidth={5} />
    <Glow id={uid + 'em'} x={o.ex ?? 640} y={fl - 10} r={820} ry={260} c={FIRE} o={ember * (0.55 + 0.06 * Math.sin(t / 11))} />
    {Array.from({ length: 34 }, (_, i) => <ellipse key={i} cx={-500 + rnd(i) * 3000} cy={fl + 20 + rnd(i + 3) * 200} rx={14 + rnd(i + 5) * 46} ry={8 + rnd(i + 7) * 18} fill={i % 2 ? '#3a2428' : '#24161e'} />)}
    {o.nest && <g transform={`translate(${o.nx ?? 960},${fl + 20})`}>
      <ellipse rx={420} ry={96} fill="#3a2620" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 80 }, (_, i) => { const a = rnd(i) * Math.PI * 2, r = 0.55 + rnd(i + 2) * 0.5, x = Math.cos(a) * 400 * r, y = Math.sin(a) * 84 * r; return <path key={i} d={`M${x},${y} q${30},${-24 - rnd(i) * 24} ${70 + rnd(i + 4) * 50},${-6 + rnd(i + 6) * 20}`} fill="none" stroke={i % 3 ? '#7a5a3a' : '#c4a878'} strokeWidth={5} strokeLinecap="round" />; })}
      {o.burnt && <><ellipse rx={405} ry={90} fill="#0d0709" opacity={0.78} />{Array.from({ length: 26 }, (_, i) => { const x = (rnd(i + 20) - 0.5) * 700, y = (rnd(i + 31) - 0.5) * 130; return <path key={i} d={`M${x},${y} q14,-20 38,-12`} fill="none" stroke={i % 3 ? '#120a0c' : FIRE} strokeWidth={6} strokeLinecap="round" opacity={i % 3 ? 1 : 0.5 + 0.5 * Math.sin(t / 7 + i)} />; })}{Array.from({ length: 7 }, (_, i) => { const q = ((t * 1.2 + i * 17) % 80) / 80; return <circle key={i} cx={-330 + i * 110 + Math.sin(q * 6 + i) * 24} cy={-10 - q * 230} r={14 + q * 36} fill="#9a8a90" opacity={0.4 * (1 - q)} />; })}</>}
      {o.hollow && <><ellipse rx={130} ry={52} fill="#150b10" stroke="#8a6a48" strokeWidth={7} /><Glow id={uid + 'ho'} x={0} y={0} r={130} ry={60} c={FIRE} o={0.2} /></>}
    </g>}
    <Motes t={t} x={-100} y={100} w={2100} h={850} n={40} o={0.6} rise={0.7} />
  </g>;
};

/** outside, on the ledge. o: sky, window (the one light), lights count, cave (dark rock on the left) */
const Ledge: React.FC<SetP> = ({ t, uid, o, px }) => {
  const sky = o.sky ?? 'night', fl = o.floor ?? 900;
  return <g>
    <Sky uid={uid} kind={sky} t={t} />
    <g transform={`translate(${-px * 0.3},0)`}><Peaks kind={sky} y={o.py ?? 620} /></g>
    <Fog id={uid + 'fg'} t={t} y={760} o={0.5} h={130} c="#9cb8e0" />
    {o.village && <g transform={`translate(${o.vx ?? 1420},${o.vy ?? 780})`}>{Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(${-260 + i * 52 + rnd(i) * 30},${rnd(i + 3) * 44 - 20})`}><path d="M-22,0 v-24 l22,-18 l22,18 v24Z" fill="#0c1226" /><path d="M-24,-24 l24,-20 l24,20" fill="none" stroke="#c8dcf8" strokeWidth={5} />{i !== 5 && sky === 'night' && rnd(i + 9) > (o.dark ?? 0.35) && <rect x={-5} y={-18} width={9} height={11} fill="#c89858" opacity={0.7} />}</g>)}
      <Glow id={uid + 'w'} x={o.wx ?? 0} y={-14} r={o.wr ?? 90} c={FIRE} o={0.95 + 0.05 * Math.sin(t / 8)} /><rect x={(o.wx ?? 0) - 9} y={-25} width={18} height={21} fill="#ffe0a0" /></g>}
    <path d={`M-800,${fl - 20} C-100,${fl - 70} 500,${fl + 6} 1000,${fl - 18} S1500,${fl + 40} ${o.edge ?? 2800},${fl + (o.edge ? 130 : -30)} V1500 H-800Z`} fill="#8fa8d0" />
    <path d={`M-800,${fl - 20} C-100,${fl - 70} 500,${fl + 6} 1000,${fl - 18} S1500,${fl + 40} ${o.edge ?? 2800},${fl + (o.edge ? 130 : -30)}`} fill="none" stroke="#e4eefc" strokeWidth={14} />
    <G id={uid + 'sh'} s={[[0, '#4a6490'], [1, '#152040']]} /><path d={`M-800,${fl + 90} Q400,${fl + 30} 1100,${fl + 110} T2800,${fl + 90} V1500 H-800Z`} fill={`url(#${uid}sh)`} opacity={0.85} />
    {o.cave && <g><path d="M-800,-600 H620 C520,-240 250,-200 190,120 C120,400 20,520 40,900 L-800,960Z" fill="#130b16" /><path d="M620,-600 C520,-240 250,-200 190,120 C120,400 20,520 40,900" fill="none" stroke={SNOW} strokeWidth={10} opacity={0.55} /><Glow id={uid + 'ci'} x={-60} y={700} r={480} c={FIRE} o={0.6} /></g>}
  </g>;
};

/** the village at night, seen from the street: one warm window */
const Village: React.FC<SetP> = ({ t, uid, o }) => {
  const sky = o.sky ?? 'night';
  const house = (x: number, y: number, s: number, warm: boolean, k: number) => <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170,0 V-200 H170 V0Z" fill={warm ? '#3a2630' : '#1a2038'} stroke={INK} strokeWidth={7} />
    <path d="M-214,-190 L0,-370 L214,-190Z" fill="#222a48" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-214,-190 L0,-370 L214,-190" fill="none" stroke="#cfe0fa" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M60,-320 v-70 h44 v108Z" fill="#2a2438" stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-150} width={82} height={92} rx={6} fill={warm ? '#ffc868' : '#0c1224'} stroke={INK} strokeWidth={8} /><path d="M-51,-150 v92 M-92,-104 h82" stroke={INK} strokeWidth={6} />
    <rect x={44} y={-132} width={72} height={132} fill="#100c18" stroke={INK} strokeWidth={6} />
    {warm && <><Glow id={uid + 'hw'} x={-51} y={-104} r={300} c={FIRE} o={0.8} />{[0, 1, 2, 3].map((i) => { const p = ((t + i * 25) % 100) / 100; return <circle key={i} cx={82 + p * 60} cy={-392 - p * 150} r={14 + p * 34} fill="#d0c8d8" opacity={0.3 * (1 - p)} />; })}</>}
  </g>;
  return <g>
    <Sky uid={uid} kind={sky} t={t} /><Peaks kind={sky} y={660} />
    <path d="M-800,830 Q500,780 1200,830 T2800,800 V1500 H-800Z" fill="#7890b8" />
    {[[230, 800, 0.8], [620, 780, 0.62], [1520, 790, 0.7], [1840, 830, 0.9]].map(([x, y, s], i) => house(x, y, s, false, i))}
    {house(1060, 900, 1.35, true, 9)}
    <path d="M-800,940 Q500,890 1200,950 T2800,920 V1500 H-800Z" fill="#46609a" />
    <Snow t={t} n={80} />
  </g>;
};

export const Egg: React.FC<{ x?: number; y?: number; s?: number; t: number; uid: string; glow?: number; crack?: number }> = ({ x = 0, y = 0, s = 1, t, uid, glow = 0.8, crack = 0 }) => {
  const pulse = 0.7 + 0.3 * Math.sin(t / 17);
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(${crack > 0.3 ? Math.sin(t / 2.2) * 3.5 * crack : 0},0,90)`}>
    <Glow id={uid + 'eg'} x={0} y={0} r={300} c={FIRE} o={glow * pulse} />
    <clipPath id={uid + 'ec'}><path d="M0,-150 C70,-150 112,-30 108,30 C104,100 60,132 0,132 C-60,132 -104,100 -108,30 C-112,-30 -70,-150 0,-150Z" /></clipPath>
    <path d="M0,-150 C70,-150 112,-30 108,30 C104,100 60,132 0,132 C-60,132 -104,100 -108,30 C-112,-30 -70,-150 0,-150Z" fill="#3a2030" stroke={INK} strokeWidth={8} />
    <g clipPath={`url(#${uid}ec)`}>{Array.from({ length: 48 }, (_, i) => { const x0 = -120 + (i % 6) * 48 + (Math.floor(i / 6) % 2) * 24, y0 = -140 + Math.floor(i / 6) * 38; return <g key={i} transform={`translate(${x0},${y0})`}><path d="M-26,0 Q0,40 26,0" fill="none" stroke={FIRE} strokeWidth={8} opacity={glow * pulse * (rnd(i) > 0.4 ? 0.9 : 0.25)} /><path d="M-24,-6 Q0,30 24,-6 Q0,-20 -24,-6Z" fill="#4a2a3a" stroke={INK} strokeWidth={3} /></g>; })}</g>
    <path d="M-70,-90 Q-40,-134 0,-138" fill="none" stroke="#ffd0b0" strokeWidth={9} strokeLinecap="round" opacity={0.55} />
    {crack > 0 && <path d={`M-100,-6 L-56,-26 L-34,10 L-4,-30 L26,4 L52,-22 ${crack > 0.6 ? 'L78,14 L106,-4' : ''}`} fill="none" stroke="#fff0b0" strokeWidth={10 * crack + 2} strokeLinejoin="round" />}
  </g>;
};

/** Orrin's room: hearth on the right, egg in it. */
const House: React.FC<SetP> = ({ t, uid, o }) => <g>
  <rect x={-800} y={-600} width={3600} height={1900} fill="#24141a" />
  {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M-800,${-200 + i * 62} H2800`} stroke="#160c12" strokeWidth={9} />)}
  {[120, 700, 1880].map((x) => <rect key={x} x={x} y={-600} width={46} height={1520} fill="#190e12" />)}
  <g transform="translate(260,200)"><rect width={340} height={300} fill="#1c3260" stroke="#3a241c" strokeWidth={26} /><path d="M0,230 l90,-80 l70,50 l80,-110 l100,100 v110 h-340Z" fill="#6d92c8" /><g transform="translate(-260,-200)"><clipPath id={uid + 'wc'}><rect x={260} y={200} width={340} height={300} /></clipPath><g clipPath={`url(#${uid}wc)`}><Snow t={t} n={70} /></g></g><path d="M170,0 V300 M0,150 H340" stroke="#3a241c" strokeWidth={14} /></g>
  <path d="M1020,900 V300 Q1400,160 1780,300 V900Z" fill="#4a343a" stroke={INK} strokeWidth={9} />
  {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${1035 + (i % 6) * 128 + (Math.floor(i / 6) % 2) * 20},${330 + Math.floor(i / 6) * 66} h100 v46 h-100Z`} fill={i % 3 ? '#5a3e42' : '#503638'} />)}
  <path d="M1130,880 V520 Q1400,390 1670,520 V880Z" fill="#170a0c" stroke={INK} strokeWidth={8} />
  <Glow id={uid + 'h'} x={1400} y={760} r={900} c={FIRE} o={0.6} />
  <path d="M990,260 H1810" stroke="#2a1812" strokeWidth={50} strokeLinecap="round" />
  <path d="M-800,890 H2800 V1500 H-800Z" fill="#2c1c18" stroke="#5a3a2a" strokeWidth={6} />
  {!o.noegg && !o.show && <g><Glow id={uid + 'cv'} x={1400} y={790} r={330} c={FIRE} o={0.75 + 0.2 * Math.sin(t / 17)} />
    <path d="M1250,890 C1262,720 1310,590 1400,588 C1490,590 1540,720 1552,890 Q1500,868 1470,892 Q1430,866 1400,894 Q1362,866 1330,892 Q1296,868 1250,890Z" fill="#6a4a40" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M1330,660 Q1310,760 1296,860 M1420,620 Q1440,740 1436,870 M1490,700 Q1510,790 1512,860" fill="none" stroke="#3a2628" strokeWidth={10} strokeLinecap="round" />
    <path d="M1252,892 Q1300,872 1330,894 Q1362,870 1400,896 Q1430,870 1470,894 Q1500,872 1550,892" fill="none" stroke="#ffc060" strokeWidth={9} opacity={0.6 + 0.4 * Math.sin(t / 17)} strokeLinecap="round" /></g>}
  {!o.noegg && o.show && <Egg x={1400} y={750} s={o.egg ?? 1.05} t={t} uid={uid + 'e'} crack={o.crack ?? 0} />}
  <Motes t={t} x={900} y={300} w={900} h={600} n={20} o={0.7} />
</g>;

/** a river bank: a mother crocodile carries her young in her mouth */
const Croc: React.FC<SetP> = ({ t, uid }) => {
  const head = Math.sin(t / 30) * 8;
  const baby = (x: number, y: number, s: number, k: number) => <g key={k} transform={`translate(${x},${y + Math.sin(t / 7 + k * 2) * 3}) scale(${s}) rotate(${Math.sin(t / 9 + k) * 6})`}><path d="M-60,6 Q-30,26 0,6 Q14,-22 46,-14 L86,-6 Q92,8 70,10 L30,20 Q-10,44 -60,6Z" fill="#a8b44a" stroke={INK} strokeWidth={5} /><path d="M-40,12 l6,14 M-8,20 l4,14 M18,18 l10,12" stroke="#f2d24a" strokeWidth={6} /><circle cx={40} cy={-16} r={10} fill="#ffe070" stroke={INK} strokeWidth={3} /><circle cx={43} cy={-16} r={4} fill={INK} /></g>;
  return <g>
    <G id={uid + 's'} s={[[0, '#f0a860'], [0.6, '#f8d89a'], [1, '#fbe8c0']]} /><rect x={-800} y={-600} width={3600} height={1900} fill={`url(#${uid}s)`} />
    <circle cx={1560} cy={240} r={110} fill="#fff0c0" /><path d={range(520, 90, 3, -700, 2700, 120)} fill="#6a7a48" />
    <rect x={-800} y={560} width={3600} height={900} fill="#3a7070" />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${rnd(i) * 2200 - 150 + Math.sin(t / 14 + i) * 16},${600 + rnd(i + 3) * 460} h${60 + rnd(i + 5) * 120}`} stroke="#a8d8c8" strokeWidth={5} strokeLinecap="round" opacity={0.55} />)}
    <g transform={`translate(${60 + Math.sin(t / 60) * 10},${head})`}>
      <path d="M-200,760 C100,560 420,540 640,620 L760,660 L660,800 C420,860 100,880 -200,760Z" fill="#4c5c30" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-60 + i * 60},${650 - Math.sin(i / 11 * Math.PI) * 66} l28,-46 l30,44Z`} fill="#3a4824" stroke={INK} strokeWidth={5} />)}
      <path d="M600,720 C800,800 1100,850 1560,790 C1600,830 1560,880 1480,888 C1100,940 760,920 580,840Z" fill="#74823f" stroke={INK} strokeWidth={9} />
      {[baby(900, 800, 1.1, 0), baby(1090, 814, 1, 1), baby(1270, 800, 1.15, 2)]}
      <path d="M600,620 C760,520 820,600 900,660 L1500,690 C1600,696 1610,760 1530,776 L1460,778 C1200,770 900,740 640,740Z" fill="#5c6c38" stroke={INK} strokeWidth={9} />
      <path d={`M880,742 ${Array.from({ length: 13 }, (_, i) => `L${900 + i * 46},${778 + i} L${922 + i * 46},${744 + i * 2.6}`).join(' ')}`} fill="#f4ecd0" stroke={INK} strokeWidth={4} />
      <circle cx={760} cy={598} r={46} fill="#5c6c38" stroke={INK} strokeWidth={8} /><circle cx={766} cy={594} r={26} fill="#ffcf3a" /><ellipse cx={770} cy={594} rx={6} ry={22} fill={INK} />
      <circle cx={1500} cy={694} r={20} fill="#3a4824" stroke={INK} strokeWidth={5} />
    </g>
    <path d="M-800,940 Q300,900 900,990 T2800,950 V1500 H-800Z" fill="#2a5258" opacity={0.9} />
  </g>;
};

/** forest: a capuchin monkey holds a tiny marmoset */
const Monkeys: React.FC<SetP> = ({ t, uid }) => {
  const b = Math.sin(t / 20) * 5, blink = (t % 90) < 5;
  const eyes = (x: number, y: number, d: number, r: number) => [-1, 1].map((s) => <g key={s}>{blink ? <path d={`M${x + s * d - r},${y} q${r},${r} ${r * 2},0`} fill="none" stroke={INK} strokeWidth={6} /> : <><circle cx={x + s * d} cy={y} r={r} fill="#2a160c" stroke={INK} strokeWidth={4} /><circle cx={x + s * d - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" /></>}</g>);
  return <g>
    <G id={uid + 's'} s={[[0, '#163c30'], [1, '#4a7a4a']]} /><rect x={-800} y={-600} width={3600} height={1900} fill={`url(#${uid}s)`} />
    <Glow id={uid + 'l'} x={1100} y={260} r={700} c="#ffe8a0" o={0.6} />
    {Array.from({ length: 60 }, (_, i) => { const x = rnd(i) * 2300 - 200, y = i < 40 ? rnd(i + 2) * 330 - 60 : 900 + rnd(i + 2) * 220; return <ellipse key={i} cx={x} cy={y} rx={110} ry={44} transform={`rotate(${rnd(i + 4) * 180 - 90 + Math.sin(t / 30 + i) * 4},${x},${y})`} fill={i % 3 ? '#1f5a36' : '#2f7444'} stroke="#123424" strokeWidth={5} />; })}
    <path d="M-200,880 C500,840 1300,930 2200,820" stroke="#5a3a24" strokeWidth={80} fill="none" strokeLinecap="round" /><path d="M-200,856 C500,816 1300,906 2200,796" stroke="#8a6238" strokeWidth={14} fill="none" />
    <g transform={`translate(940,${560 + b})`}>
      <path d="M-170,250 C-420,330 -380,30 -280,120" fill="none" stroke="#3a2418" strokeWidth={46} strokeLinecap="round" />
      <path d="M-190,300 C-230,40 -120,-60 30,-50 C180,-30 220,160 180,300Z" fill="#4a2e1e" stroke={INK} strokeWidth={9} />
      <circle cx={40} cy={-150} r={140} fill="#4a2e1e" stroke={INK} strokeWidth={9} />
      <path d="M-50,-190 C-30,-260 40,-214 50,-200 C70,-220 150,-250 146,-170 C160,-60 100,-44 48,-44 C-30,-44 -70,-80 -50,-190Z" fill="#f0d8b0" stroke={INK} strokeWidth={6} />
      {eyes(48, -150, 40, 20)}<path d="M30,-96 q20,18 42,-2" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /><ellipse cx={50} cy={-116} rx={16} ry={9} fill="#6a4228" />
      <g transform={`translate(120,${100 + Math.sin(t / 13) * 4}) rotate(-8)`}>
        <ellipse cx={0} cy={60} rx={66} ry={82} fill="#a8988a" stroke={INK} strokeWidth={7} />
        {[-1, 1].map((s) => <path key={s} d={`M${s * 62},-46 q${s * 62},-30 ${s * 40},44 q${-s * 16},18 ${-s * 36},6Z`} fill="#f4f0ea" stroke={INK} strokeWidth={5} />)}
        <circle cy={-30} r={72} fill="#8a7a6c" stroke={INK} strokeWidth={7} /><ellipse cy={-14} rx={46} ry={40} fill="#e8d4bc" />{eyes(0, -30, 24, 15)}<path d="M-10,4 q10,9 20,0" fill="none" stroke={INK} strokeWidth={5} />
      </g>
      <path d="M-80,60 C-20,220 120,250 196,150" fill="none" stroke={INK} strokeWidth={66} strokeLinecap="round" /><path d="M-80,60 C-20,220 120,250 196,150" fill="none" stroke="#5a3a24" strokeWidth={52} strokeLinecap="round" />
    </g>
  </g>;
};

/** her wall, lit by her own fire: charcoal drawings. o.draw = wings | cup | rain | eye | family | marks */
const Wall: React.FC<SetP> = ({ t, uid, o }) => {
  const d = o.draw ?? 'family', c = '#1a0e10', ochre = '#8a2c14';
  const S = (p: string, w = 12, col = c, key?: number) => <path key={key} d={p} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const stick = (x: number, y: number, s: number, wings?: boolean) => <g transform={`translate(${x},${y}) scale(${s})`}>{S('M0,-90 V20 M0,20 L-40,100 M0,20 L40,100 M-60,-30 L0,-60 L60,-30')}<circle cy={-126} r={36} fill="none" stroke={c} strokeWidth={12} />{wings && S('M-10,-50 L-130,-150 L-110,-90 L-150,-80 L-100,-40 L-130,-10 L-10,-30 M10,-50 L130,-150 L110,-90 L150,-80 L100,-40 L130,-10 L10,-30', 10, ochre)}</g>;
  const dragon = (x: number, y: number, s: number, col = ochre) => <g transform={`translate(${x},${y}) scale(${s})`}>{S('M-260,60 C-180,-90 40,-110 110,10 C150,-60 120,-190 230,-210 L330,-190 L250,-160 L290,-130 L220,-130 C190,-100 200,40 100,80 C20,110 -120,100 -260,60 C-320,40 -360,80 -330,110', 16, col)}{S('M-80,-60 L-40,-260 L60,-180 L40,-130 L100,-110 L20,-70', 12, col)}{S('M-120,90 v70 M40,100 v64', 16, col)}<circle cx={240} cy={-186} r={9} fill={col} /></g>;
  return <g>
    <rect x={-800} y={-600} width={3600} height={1900} fill="#8a6450" />
    {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={rnd(i) * 2200 - 100} cy={rnd(i + 3) * 1100} rx={120 + rnd(i + 5) * 190} ry={70 + rnd(i + 7) * 100} fill={i % 2 ? '#7a5442' : '#9a745c'} opacity={0.7} />)}
    <Glow id={uid + 'w'} x={900} y={820} r={1200} c={FIRE} o={0.6 + 0.08 * Math.sin(t / 9)} />
    {d === 'family' && <>{dragon(760, 660, 1.4)}{stick(1400, 700, 1.1)}</>}
    {d === 'wings' && <>{dragon(600, 640, 1.2)}{stick(1340, 640, 1.6, true)}</>}
    {d === 'cup' && <>{dragon(540, 620, 1.1)}{stick(1350, 700, 1.2)}{S('M1420,520 h120 l-20,80 q-40,34 -80,0Z M1480,610 v60 M1440,676 h80', 14, '#e8b030')}{S('M820,330 c-40,-80 20,-110 0,-170 c60,40 80,100 40,160 M960,360 c-30,-60 10,-90 0,-130 c50,30 60,80 24,130', 12, '#c0401a')}</>}
    {d === 'rain' && <>{S('M330,420 C500,300 640,540 820,420 S1140,300 1300,430 L1500,360 L1620,420 L1500,470', 30, ochre)}<circle cx={1530} cy={402} r={14} fill={ochre} />{Array.from({ length: 34 }, (_, i) => { const y = 530 + ((rnd(i) * 320 + t * 6) % 320); return S(`M${350 + i * 38},${y} l-10,34`, 8, '#28486a', i); })}{S('M300,900 H1650', 12)}</>}
    {d === 'bones' && <>{S('M420,640 C700,480 1000,700 1280,540', 30, '#e8dcc0')}{Array.from({ length: 9 }, (_, i) => S(`M${500 + i * 90},${590 + Math.sin(i) * 20} q${-20},90 ${10},150`, 16, '#e8dcc0', i))}<path d="M1250,500 q140,-90 240,30 l-60,20 l40,40 q-120,50 -220,-20Z" fill="#e8dcc0" stroke={c} strokeWidth={10} /><circle cx={1360} cy={520} r={18} fill={c} /></>}
    {d === 'marks' && <>{[0, 1, 2, 3, 4, 5, 6].map((i) => S(`M${760},${820 - i * 80} q70,-8 150,2`, 12, '#f0dcc0', i))}</>}
    <Motes t={t} x={0} y={200} w={1900} h={800} n={24} o={0.5} />
  </g>;
};

/** the black of the ledge at night with snow: the scene of the thumbnail */
const Stand: React.FC<SetP> = ({ t, uid, o }) => <g>
  <Sky uid={uid} kind={o.sky ?? 'night'} t={t} />
  <Peaks kind={o.sky ?? 'night'} y={650} />
  <path d="M-800,-600 H1100 C1300,-300 1750,-260 1850,80 C1960,340 2000,600 2100,900 L2800,940 V-600Z M-800,-600" fill="#0d0712" transform="translate(120,0)" />
  <path d="M-800,880 Q500,830 1100,870 T2800,850 V1500 H-800Z" fill="#7896c8" />
  <G id={uid + 'gr'} s={[[0, '#8fb0e0'], [0.35, '#3a548a'], [1, '#101a36']]} /><path d="M-800,900 Q500,850 1100,890 T2800,870 V1500 H-800Z" fill={`url(#${uid}gr)`} />
  <Glow id={uid + 'fi'} x={o.fx ?? 100} y={900} r={1000} ry={520} c={FIRE} o={0.5 + 0.06 * Math.sin(t / 7)} />
</g>;

const Black: React.FC<SetP> = ({ t, uid, o }) => <g><rect x={-800} y={-600} width={3600} height={1900} fill="#0b060d" /><Glow id={uid + 'b'} x={o.gx ?? 960} y={o.gy ?? 620} r={o.gr ?? 800} c={FIRE} o={o.go ?? 0.35} /><Motes t={t} x={100} y={100} w={1700} h={900} n={34} o={0.6} rise={0.8} /></g>;

export const SETS: Record<string, React.FC<SetP>> = { cave: Cave, ledge: Ledge, village: Village, house: House, croc: Croc, monkey: Monkeys, wall: Wall, stand: Stand, black: Black };
export { Flame, clamp, lerp };
