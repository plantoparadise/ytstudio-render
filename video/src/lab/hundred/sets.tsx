// The places. World 1920x1080, floor about y = 860..900; everything overdraws the edges so the camera can move. px = camera shift for parallax.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/PatrickHand';
import { Glow, Grad, Motes, rnd, clamp } from '../monster/fx';
import { INK } from './people';

export const HAND = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;
export type SP = { t: number; uid: string; o: any; px: number; f: number; dur: number };
const X = -700, W = 3320;
const Far: React.FC<{ px: number; d: number; children: React.ReactNode }> = ({ px, d, children }) => <g transform={`translate(${px * d},0)`}>{children}</g>;

const SKY: Record<string, [string, string, string]> = {
  dawn: ['#3b4584', '#c97f9a', '#ffcf9a'], day: ['#4f9fe0', '#a8d8f0', '#e8f6f0'], gold: ['#5a6fc0', '#f0a070', '#ffe0a0'], dusk: ['#2a2460', '#8a4a86', '#f08a60'],
  night: ['#080b24', '#1b2458', '#3a4480'], grey: ['#5a6272', '#98a0ac', '#c8ccd0'], morning: ['#6a9ac8', '#c8dce8', '#ffe8c0'], winter: ['#6a80a8', '#b8c8dc', '#eef2f6'],
};

export const Clock: React.FC<{ x: number; y: number; r: number; h: number; m: number; t?: number }> = ({ x, y, r, h, m, t = 0 }) => <g transform={`translate(${x},${y}) scale(${r / 100})`}>
  <circle r={100} fill="#fbf4e4" stroke="#7a3c34" strokeWidth={16} /><circle r={108} fill="none" stroke={INK} strokeWidth={4} />
  {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,-86 V-72" stroke={INK} strokeWidth={i % 3 ? 4 : 8} transform={`rotate(${i * 30})`} />)}
  <path d="M0,8 V-46" stroke={INK} strokeWidth={11} strokeLinecap="round" transform={`rotate(${h * 30 + m / 2})`} />
  <path d="M0,10 V-72" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${m * 6})`} />
  <path d="M0,18 V-78" stroke="#d0493c" strokeWidth={3} transform={`rotate(${Math.floor(t / 30) * 6})`} /><circle r={8} fill="#d0493c" />
</g>;

/** the ultrasound photo: in the kitchen from the very first shot */
export const Scan: React.FC<{ x: number; y: number; s?: number; uid: string }> = ({ x, y, s = 1, uid }) => <g transform={`translate(${x},${y}) scale(${s}) rotate(-4)`}>
  <rect x={-70} y={-58} width={140} height={120} rx={5} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
  <rect x={-60} y={-48} width={120} height={88} fill="#10141c" />
  <clipPath id={`${uid}sc`}><rect x={-60} y={-48} width={120} height={88} /></clipPath>
  <g clipPath={`url(#${uid}sc)`}>
    <path d="M0,-70 L-72,44 Q0,66 72,44Z" fill="#3a424c" />
    <ellipse cx={4} cy={14} rx={46} ry={25} fill="#0b0e14" />
    <g fill="#c8ccd0"><circle cx={-14} cy={8} r={13} /><path d="M-6,6 Q22,0 32,18 Q26,32 8,26 Q-6,22 -6,6Z" /><circle cx={28} cy={6} r={5} /></g>
  </g>
  <path d="M-48,52 H20" stroke="#8a8a90" strokeWidth={4} strokeLinecap="round" />
  <path d="M0,-62 c-12,-22 -36,0 0,18 c36,-18 12,-40 0,-18Z" fill="#e2485a" stroke={INK} strokeWidth={3.5} />
</g>;

const Kitchen: React.FC<SP> = ({ t, uid, o, px }) => {
  const night = o.time === 'night', dim = o.dim ?? (night ? 0.5 : 0), [h, m] = String(o.clock ?? '7:45').split(':').map(Number);
  return <g>
    <Grad id={`${uid}w`} stops={[[0, '#2f6470'], [0.65, '#4c8f8c'], [1, '#2f5e66']]} />
    <rect x={X} y={-500} width={W} height={1360} fill={`url(#${uid}w)`} />
    <Far px={px} d={0.14}>
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${X + i * 112},-300 V660`} stroke="#8fd0c0" strokeWidth={6} opacity={0.14} />)}
      {/* window */}
      <g>
        <Grad id={`${uid}sk`} stops={night ? [[0, '#0a0e2a'], [1, '#2c3a70']] : [[0, '#8fc4e8'], [1, '#ffe4b0']]} />
        <rect x={232} y={132} width={396} height={356} rx={10} fill="#e8d4b0" stroke={INK} strokeWidth={6} />
        <rect x={252} y={152} width={356} height={316} fill={`url(#${uid}sk)`} />
        {night ? <circle cx={520} cy={220} r={30} fill="#f4f0d8" /> : <><circle cx={520} cy={230} r={40} fill="#fff6cc" /><path d="M252,400 Q340,330 430,390 Q520,340 608,392 V468 H252Z" fill="#6a9a68" /></>}
        <path d="M430,152 V468 M252,310 H608" stroke="#e8d4b0" strokeWidth={14} />
        <path d="M214,108 Q300,260 222,500 L196,500 V108Z M646,108 Q560,260 638,500 L664,500 V108Z" fill="#e8b048" stroke={INK} strokeWidth={4} />
        <rect x={180} y={96} width={500} height={20} rx={10} fill="#7a4a30" stroke={INK} strokeWidth={4} />
      </g>
      <Clock x={920} y={190} r={82} h={h} m={m} t={t} />
      {/* shelf */}
      <path d="M1090,330 H1340" stroke="#7a4a30" strokeWidth={20} strokeLinecap="round" />
      {[[1100, '#e2604f', 74], [1180, '#e8b048', 96], [1262, '#7ab0c8', 62]].map(([x, c, hh]: any) => <g key={x}><rect x={x} y={320 - hh} width={58} height={hh} rx={14} fill={c} stroke={INK} strokeWidth={5} /><rect x={x + 8} y={306 - hh} width={42} height={16} rx={6} fill="#f0e4cc" stroke={INK} strokeWidth={4} /></g>)}
      {/* counter */}
      <rect x={-420} y={590} width={720} height={270} fill="#d8b488" stroke={INK} strokeWidth={6} /><rect x={-440} y={568} width={760} height={34} rx={8} fill="#8a5a3c" stroke={INK} strokeWidth={5} />
      {[-390, -160, 70].map((x) => <g key={x}><rect x={x} y={630} width={200} height={200} rx={10} fill="none" stroke="#a87a54" strokeWidth={8} /><circle cx={x + 170} cy={728} r={11} fill="#5a3a28" /></g>)}
    </Far>
    {/* fridge: moves with the floor so people stand right by it */}
    {o.fridge !== 0 && <g>
      <rect x={1440} y={170} width={380} height={700} rx={30} fill="#e9e4da" stroke={INK} strokeWidth={7} />
      <path d="M1440,400 H1820" stroke={INK} strokeWidth={6} /><path d="M1480,250 v100 M1480,450 v180" stroke="#8a9098" strokeWidth={18} strokeLinecap="round" />
      <rect x={1780} y={180} width={28} height={680} rx={12} fill="#c4c0b8" />
      {/* old stick drawings */}
      <g transform="translate(1590,285) rotate(3)"><rect x={-70} y={-78} width={140} height={160} fill="#fff" stroke={INK} strokeWidth={3} /><g fill="none" strokeWidth={5} strokeLinecap="round"><circle cx={-28} cy={-28} r={18} stroke="#d0493c" /><path d="M-28,-10 V36 M-48,8 L-8,8 M-28,36 l-16,30 M-28,36 l16,30" stroke="#d0493c" /><circle cx={32} cy={0} r={13} stroke="#3d7ea8" /><path d="M32,13 V42 M18,26 H46 M32,42 l-12,24 M32,42 l12,24" stroke="#3d7ea8" /></g><circle cy={-70} r={9} fill="#3d7ea8" stroke={INK} strokeWidth={3} /></g>
      {o.scan !== 0 && <Scan x={1682} y={522} uid={uid} />}
    </g>}
    <Grad id={`${uid}fl`} stops={[[0, '#b07850'], [1, '#5a3426']]} />
    <rect x={X} y={856} width={W} height={700} fill={`url(#${uid}fl)`} />
    <path d={`M${X},858 h${W}`} stroke="#f0c088" strokeWidth={6} opacity={0.7} />
    {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 140},858 L${960 + (X + i * 140 - 960) * 2.3},1500`} stroke="#4a2a1c" strokeWidth={4} />)}
    {!night && <><Grad id={`${uid}beam`} stops={[[0, '#ffe8b0', 0.34], [1, '#ffe8b0', 0]]} x2={1} y2={1} /><path d="M252,152 L608,152 L1330,1000 L640,1000Z" fill={`url(#${uid}beam)`} /><Motes t={t} x={400} y={250} w={700} h={600} n={24} o={0.6} /></>}
    {dim > 0 && <rect x={X} y={-500} width={W} height={2100} fill="#0c1238" opacity={dim} />}
  </g>;
};

const Bedroom: React.FC<SP> = ({ t, uid, o, px }) => {
  const door = o.door ?? 0, morning = o.morning;
  return <g>
    <Grad id={`${uid}w`} stops={morning ? [[0, '#5a6a9a'], [1, '#8a80a8']] : [[0, '#12163a'], [1, '#2a2c62']]} />
    <rect x={X} y={-500} width={W} height={1360} fill={`url(#${uid}w)`} />
    <Far px={px} d={0.14}>
      {Array.from({ length: 40 }, (_, i) => <path key={i} transform={`translate(${rnd(i) * 2100 - 90},${rnd(i + 7) * 260 - 20}) scale(${0.5 + rnd(i + 3) * 0.6})`} d="M0,-14 L4,-4 L14,-3 L6,4 L9,14 L0,8 L-9,14 L-6,4 L-14,-3 L-4,-4Z" fill="#cfe8b0" opacity={(morning ? 0.15 : 0.35) + 0.25 * Math.sin(t / 23 + i)} />)}
      <g>
        <rect x={232} y={182} width={356} height={336} rx={10} fill="#8a7aa8" stroke={INK} strokeWidth={6} />
        <Grad id={`${uid}sk`} stops={morning ? [[0, '#90b8e8'], [1, '#ffd8a0']] : [[0, '#060a22'], [1, '#28387a']]} />
        <rect x={252} y={202} width={316} height={296} fill={`url(#${uid}sk)`} />
        {!morning && <><Glow id={`${uid}mg`} x={490} y={280} r={170} c="#dfe8ff" o={0.7} /><circle cx={490} cy={280} r={46} fill="#f4f4e8" /><circle cx={506} cy={270} r={9} fill="#d8d8d0" />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={262 + rnd(i) * 290} cy={212 + rnd(i + 5) * 190} r={2.4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t / 14 + i)} />)}</>}
        <path d="M410,202 V498 M252,350 H568" stroke="#8a7aa8" strokeWidth={14} />
        <path d="M212,150 Q300,300 222,540 L190,540 V150Z M608,150 Q520,300 598,540 L630,540 V150Z" fill="#b04a5a" stroke={INK} strokeWidth={4} />
      </g>
      <path d="M1000,330 H1270" stroke="#4a3050" strokeWidth={18} strokeLinecap="round" />
      <g transform="translate(1050,320)" stroke={INK} strokeWidth={4}><path d="M-24,0 L0,-84 L24,0Z" fill="#d8d0c8" /><circle cy={-44} r={10} fill="#5ac0e0" /><rect x={50} y={-44} width={44} height={44} fill="#e8b048" /><rect x={98} y={-70} width={30} height={70} fill="#e2604f" /><circle cx={166} cy={-30} r={30} fill="#7ab87a" /></g>
    </Far>
    {/* door with the light of the hall */}
    <g transform="translate(1560,200)">
      <rect x={-20} y={-20} width={330} height={690} fill="#4a3458" stroke={INK} strokeWidth={6} />
      <rect width={290} height={656} fill="#ffd488" opacity={door > 0 ? 1 : 0} />
      <rect x={290 * door * 0.5} width={290 * (1 - door * 0.5)} height={656} fill="#3a2a4c" stroke={INK} strokeWidth={5} />
      <circle cx={290 * door * 0.5 + 34} cy={350} r={14} fill="#c8a860" stroke={INK} strokeWidth={4} />
      {door > 0 && <><Glow id={`${uid}hall`} x={40} y={340} r={430} c="#ffd488" o={0.6 * door} /><path d={`M0,656 L${290 * door * 0.5},656 L${-430 * door},1000 L${-800 * door},1000Z`} fill="#ffd488" opacity={0.28} /></>}
    </g>
    <Grad id={`${uid}fl`} stops={[[0, '#3a2a4a'], [1, '#160e24']]} />
    <rect x={X} y={856} width={W} height={700} fill={`url(#${uid}fl)`} />
    <path d={`M${X},858 h${W}`} stroke="#8a80c0" strokeWidth={5} opacity={0.6} />
    <ellipse cx={900} cy={950} rx={560} ry={70} fill="#7a4068" opacity={0.6} stroke={INK} strokeWidth={5} />
    <Motes t={t} x={240} y={200} w={700} h={650} n={20} o={0.35} c="#cfd8ff" />
  </g>;
};

const House: React.FC<{ x: number; y: number; s: number; c: string; roof: string; lit?: boolean }> = ({ x, y, s, c, roof, lit }) => <g transform={`translate(${x},${y}) scale(${s})`} stroke={INK} strokeWidth={4 / s} strokeLinejoin="round">
  <rect x={-55} y={-90} width={110} height={90} fill={c} /><path d="M-70,-86 L0,-150 L70,-86Z" fill={roof} /><rect x={28} y={-148} width={18} height={40} fill={roof} />
  <rect x={-12} y={-44} width={24} height={44} rx={10} fill="#5a3a50" /><rect x={-42} y={-70} width={22} height={22} fill={lit ? '#ffd878' : '#8ac0e0'} /><rect x={22} y={-70} width={22} height={22} fill={lit ? '#ffd878' : '#8ac0e0'} />
</g>;

/** the hill town of the dream */
const Town: React.FC<SP> = ({ t, uid, o, px }) => {
  const sky = o.sky ?? 'gold', [a, b, c] = SKY[sky], night = sky === 'night' || sky === 'dusk', snow = sky === 'winter';
  const g1 = snow ? '#c8d4e4' : night ? '#2a3260' : '#8aa868', g2 = snow ? '#dce6f0' : night ? '#222a50' : '#6a9452', g3 = snow ? '#eef4fa' : night ? '#1a2244' : '#4f7e46';
  return <g>
    <Grad id={`${uid}s`} stops={[[0, a], [0.62, b], [1, c]]} />
    <rect x={X} y={-600} width={W} height={1450} fill={`url(#${uid}s)`} />
    {night ? <>{Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rnd(i) * 2600 - 340} cy={rnd(i + 2) * 500 - 80} r={1.5 + rnd(i + 4) * 2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t / 19 + i)} />)}<Glow id={`${uid}mo`} x={1500} y={170} r={260} c="#dfe8ff" o={0.6} /><circle cx={1500} cy={170} r={50} fill="#f4f4e8" /></>
      : <><Glow id={`${uid}su`} x={1520} y={sky === 'gold' || sky === 'dawn' ? 420 : 160} r={440} c="#ffe8b0" o={0.9} /><circle cx={1520} cy={sky === 'gold' || sky === 'dawn' ? 420 : 160} r={70} fill="#fff6d0" /></>}
    <Far px={px} d={0.4}><g fill="#fff" opacity={night ? 0.12 : 0.75}>{[0, 1, 2, 3].map((i) => { const x = ((i * 640 + t * (0.5 + i * 0.12)) % 2700) - 400; return <g key={i} transform={`translate(${x},${110 + (i % 3) * 95}) scale(${0.7 + rnd(i) * 0.6})`}><ellipse rx={120} ry={30} /><circle cx={-30} cy={-18} r={38} /><circle cx={34} cy={-10} r={30} /></g>; })}</g></Far>
    <Far px={px} d={0.28}>
      <path d="M-700,640 Q-300,420 100,590 Q500,380 930,570 Q1300,400 1700,560 Q2100,430 2620,600 V900 H-700Z" fill={g1} />
      <path d="M-700,640 Q-300,420 100,590 Q500,380 930,570 Q1300,400 1700,560 Q2100,430 2620,600 V900 H-700Z" fill={b} opacity={0.35} />
      {/* windmill */}
      <g transform="translate(500,500)"><path d="M-44,40 L-26,-110 H26 L44,40Z" fill="#e8d8c0" stroke={INK} strokeWidth={4} /><path d="M-32,-108 Q0,-148 32,-108Z" fill="#a84a3c" stroke={INK} strokeWidth={4} />
        <g transform={`translate(0,-112) rotate(${t * 1.2})`}>{[0, 90, 180, 270].map((r) => <path key={r} transform={`rotate(${r})`} d="M0,0 L14,-18 L20,-132 L-4,-132Z" fill="#f4ecdc" stroke={INK} strokeWidth={4} />)}<circle r={11} fill="#7a4a30" /></g></g>
    </Far>
    <Far px={px} d={0.14}>
      <path d="M-700,720 Q-200,600 350,700 Q800,560 1250,660 Q1650,540 2620,700 V900 H-700Z" fill={g2} stroke={INK} strokeWidth={4} />
      {[[880, 650, 0.8], [1010, 628, 0.95], [1150, 646, 0.75], [1290, 636, 1.05], [1440, 610, 0.85], [1580, 620, 1], [1740, 640, 0.8], [200, 690, 0.7], [70, 688, 0.9]].map(([x, y, s], i) => <House key={i} x={x} y={y + 14} s={s} c={['#f4e0c0', '#e8b8a0', '#d8e0c8', '#f0d090'][i % 4]} roof={snow ? '#f4f8fc' : ['#c85a3c', '#e07a44', '#a84a50'][i % 3]} lit={night} />)}
      {o.tower !== 0 && <g transform="translate(1180,590)"><rect x={-36} y={-190} width={72} height={240} fill="#e8d4b4" stroke={INK} strokeWidth={5} /><path d="M-48,-186 L0,-270 L48,-186Z" fill="#a84a3c" stroke={INK} strokeWidth={5} /><Clock x={0} y={-140} r={24} h={o.towerH ?? 7} m={o.towerM ?? 45} /></g>}
    </Far>
    <path d={`M${X},800 Q200,752 760,800 Q1300,846 1900,786 Q2300,760 2620,790 V1600 H${X}Z`} fill={g3} stroke={INK} strokeWidth={5} />
    <path d="M820,812 Q1000,880 860,960 Q700,1040 780,1180 L1180,1180 Q1100,1040 1190,960 Q1270,870 940,812Z" fill={snow ? '#cfd8e8' : night ? '#3a3858' : '#d8b080'} opacity={o.path === 0 ? 0 : 0.9} />
    {Array.from({ length: 56 }, (_, i) => { const x = rnd(i) * 2400 - 240, y = 830 + rnd(i + 11) * 260, sw = Math.sin(t / 17 + i) * 4; return <g key={i} transform={`translate(${x},${y})`}><path d={`M0,0 q${sw / 2},-14 ${sw},-26 M-8,0 l-4,-16 M8,0 l5,-15`} stroke={night ? '#0e1630' : '#3a6238'} strokeWidth={4} fill="none" />{i % 3 === 0 && !snow && <circle cx={sw} cy={-30} r={7} fill={['#ffd24a', '#f4f0e8', '#e86a7a'][(i / 3) % 3]} stroke={INK} strokeWidth={2.5} />}</g>; })}
    {(o.petals || snow) && Array.from({ length: 36 }, (_, i) => { const y = ((rnd(i + 1) * 1200 + t * (2 + rnd(i) * 2)) % 1200) - 80, x = ((rnd(i + 2) * 2200 + Math.sin(t / 30 + i) * 40 - t * 0.6) % 2200 + 2200) % 2200 - 140; return <ellipse key={i} cx={x} cy={y} rx={snow ? 5 : 10} ry={snow ? 5 : 5} fill={snow ? '#fff' : '#ffc0c8'} opacity={0.85} transform={snow ? undefined : `rotate(${t * 3 + i * 40},${x},${y})`} />; })}
  </g>;
};

const Workshop: React.FC<SP> = ({ t, uid, o, px }) => <g>
  <Grad id={`${uid}w`} stops={[[0, '#7a4454'], [0.65, '#b06a58'], [1, '#804438']]} />
  <rect x={X} y={-500} width={W} height={1360} fill={`url(#${uid}w)`} />
  <Far px={px} d={0.14}>
    <g transform="translate(150,150)"><Grad id={`${uid}sk`} stops={[[0, '#7ab0e0'], [1, '#ffe0b0']]} /><rect width={520} height={380} rx={8} fill="#5a3424" stroke={INK} strokeWidth={6} /><rect x={20} y={20} width={480} height={340} fill={`url(#${uid}sk)`} /><path d="M20,270 Q140,180 270,250 Q390,170 500,240 V360 H20Z" fill="#6a9452" />{[[90, 300], [200, 280], [350, 292], [440, 270]].map(([x, y], i) => <House key={i} x={x} y={y} s={0.62} c="#f4e0c0" roof="#c85a3c" />)}<path d="M260,20 V360 M20,190 H500" stroke="#5a3424" strokeWidth={14} /></g>
    {[['BREAD', 940, 190, '#e8b048', -3], ['BOOTS', 1260, 250, '#4d8a8a', 2], ['HONEY', 1590, 180, '#e2604f', -2]].map(([w, x, y, c, r]: any, i) => <g key={w} transform={`translate(${x},${y}) rotate(${r + Math.sin(t / 33 + i) * 1.6})`}><path d="M-80,-60 L-50,-130 M80,-60 L50,-130" stroke={INK} strokeWidth={5} /><rect x={-120} y={-62} width={240} height={124} rx={18} fill={c} stroke={INK} strokeWidth={6} /><rect x={-106} y={-48} width={212} height={96} rx={10} fill="none" stroke="#fff4dc" strokeWidth={5} /><text y={24} textAnchor="middle" fontFamily={HAND} fontSize={72} fill="#fff4dc">{w}</text></g>)}
    <path d="M880,470 H1760" stroke="#5a3424" strokeWidth={20} strokeLinecap="round" />
    {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${920 + i * 90},460)`}><rect x={-28} y={-56} width={56} height={56} rx={8} fill={['#e2604f', '#e8b048', '#4d8a6a', '#3d7ea8', '#8a5cb8'][i % 5]} stroke={INK} strokeWidth={4} /><rect x={-28} y={-56} width={56} height={14} fill="#c8c4bc" stroke={INK} strokeWidth={4} /></g>)}
  </Far>
  <Grad id={`${uid}fl`} stops={[[0, '#8a5a3c'], [1, '#3a2018']]} />
  <rect x={X} y={856} width={W} height={700} fill={`url(#${uid}fl)`} />
  {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 140},856 L${960 + (X + i * 140 - 960) * 2.3},1500`} stroke="#2e180f" strokeWidth={4} />)}
  <Glow id={`${uid}lg`} x={400} y={340} r={760} c="#ffd890" o={0.4} />
  <Motes t={t} x={200} y={200} w={900} h={650} n={26} o={0.5} />
</g>;

/** the face he draws, on paper: an old woman with a braid bun, or a child. k = how much of it is there (0..1). Centre of the sheet, 240x300. */
export const Portrait: React.FC<{ k?: number; kid?: boolean; blur?: number; name?: string; uid: string }> = ({ k = 1, kid, blur = 0, name }) => {
  const at = (i: number) => clamp(k * 10 - i);
  const P = ({ d, i, w = 4.5, c = '#3a2420', fill = 'none' }: { d: string; i: number; w?: number; c?: string; fill?: string }) => (at(i) <= 0 ? null : <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - at(i)} fillOpacity={at(i)} />);
  return <g>
    <rect x={-120} y={-150} width={240} height={300} rx={4} fill="#fbf6ea" stroke={INK} strokeWidth={5} />
    <g opacity={1 - blur * 0.75}>
      {kid ? <>
        <P i={5} d="M-66,-20 Q-72,-102 2,-100 Q74,-100 68,-18 Q52,-70 10,-66 Q-30,-52 -48,-58 Q-64,-42 -66,-20Z" fill="#8a4a30" />
        <P i={6} d="M62,0 q26,14 8,30 q26,16 4,34 q20,18 -2,32" w={16} c="#8a4a30" />
      </> : <>
        <P i={5} d="M-34,-94 a34,28 0 1 1 68,0" fill="#c4bcb8" /><P i={5} d="M-66,-10 Q-72,-96 0,-96 Q72,-96 66,-10 Q48,-64 0,-66 Q-48,-64 -66,-10Z" fill="#c4bcb8" />
      </>}
      <P i={0} d="M-60,-30 Q-62,40 -34,66 Q0,94 34,66 Q62,40 60,-30" w={5} />
      <P i={1} d="M-42,-12 Q-26,-24 -10,-12 Q-26,-4 -42,-12Z M10,-12 Q26,-24 42,-12 Q26,-4 10,-12Z" />
      <P i={2} d="M-26,-12 a3,4 0 1 0 1,0 M26,-12 a3,4 0 1 0 1,0" w={7} />
      <P i={2} d="M-44,-28 Q-28,-38 -10,-30 M10,-30 Q28,-38 44,-28" />
      <P i={3} d="M-2,-6 Q-12,20 -2,24 L8,20" />
      <P i={4} d="M-28,40 Q0,66 30,38 Q4,48 -28,40Z" fill="#c8606a" />
      <P i={4} d="M4,45 v8 h8 v-9" w={3} />
      {!kid && <P i={7} d="M-50,8 l12,4 M50,8 l-12,4 M-34,30 q-6,12 -2,22 M34,30 q6,12 2,22 M-20,-50 q20,-6 40,0" w={2.6} c="#8a6a60" />}
      <P i={8} d="M-40,18 l14,8 M-34,14 l12,7 M40,18 l-14,8 M34,14 l-12,7" w={2.4} c="#e08a80" />
      <P i={6} d="M-72,142 Q-60,92 -22,84 M22,84 Q60,92 72,142" />
    </g>
    {name && at(9) > 0 && <text y={132} textAnchor="middle" fontFamily={HAND} fontSize={46} fill="#8a2c28">{name}</text>}
  </g>;
};

/** the home of the dream: fire, window, and more drawings every year */
const Home: React.FC<SP> = ({ t, uid, o, px }) => {
  const sky = o.sky ?? 'dusk', [a, , c] = SKY[sky], fire = o.fire ?? 1, frames = o.frames ?? 0;
  return <g>
    <Grad id={`${uid}w`} stops={[[0, '#4a2c48'], [0.65, '#8a4c48'], [1, '#5a2c30']]} />
    <rect x={X} y={-500} width={W} height={1360} fill={`url(#${uid}w)`} />
    <Far px={px} d={0.14}>
      <g transform="translate(200,170)"><Grad id={`${uid}sk`} stops={[[0, a], [1, c]]} /><rect width={400} height={360} rx={180} fill="#e0c8a0" stroke={INK} strokeWidth={6} /><rect x={20} y={20} width={360} height={320} rx={160} fill={`url(#${uid}sk)`} />
        {sky === 'winter' && Array.from({ length: 24 }, (_, i) => <circle key={i} cx={60 + rnd(i) * 280} cy={40 + ((rnd(i + 3) * 280 + t * 2) % 280)} r={4} fill="#fff" />)}
        <path d="M200,20 V340 M20,200 H380" stroke="#e0c8a0" strokeWidth={14} /></g>
      {Array.from({ length: frames }, (_, i) => { const x = 700 + (i % 9) * 118 + (i % 2) * 8, y = 130 + Math.floor(i / 9) * 140; return <g key={i} transform={`translate(${x},${y}) rotate(${(rnd(i) - 0.5) * 9}) scale(0.36)`}><Portrait uid={uid + i} kid={i % 4 < 2} k={1} /></g>; })}
      {/* fireplace */}
      <g transform="translate(1430,520)"><rect x={-40} y={-30} width={420} height={50} rx={8} fill="#c8a880" stroke={INK} strokeWidth={6} /><rect width={340} height={340} fill="#8a6a60" stroke={INK} strokeWidth={6} /><path d="M50,340 V130 Q170,30 290,130 V340Z" fill="#1c0c14" stroke={INK} strokeWidth={6} />
        {fire > 0 && [0, 1, 2, 3, 4].map((i) => { const x = 110 + i * 30, h = (70 + rnd(i) * 60 + Math.sin(t / 3 + i * 2) * 24) * fire; return <path key={i} d={`M${x - 34},330 Q${x - 30},${330 - h * 0.6} ${x + Math.sin(t / 5 + i) * 12},${330 - h} Q${x + 30},${330 - h * 0.5} ${x + 34},330Z`} fill={i % 2 ? '#ffb03a' : '#ff6a2a'} opacity={0.92} />; })}
        <rect x={90} y={318} width={160} height={24} rx={12} fill="#5a3424" stroke={INK} strokeWidth={4} /></g>
    </Far>
    <Grad id={`${uid}fl`} stops={[[0, '#7a4430'], [1, '#2e1614']]} />
    <rect x={X} y={856} width={W} height={700} fill={`url(#${uid}fl)`} />
    {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 140},856 L${960 + (X + i * 140 - 960) * 2.3},1500`} stroke="#26100c" strokeWidth={4} />)}
    <ellipse cx={900} cy={956} rx={600} ry={76} fill="#a83c44" stroke="#e8b048" strokeWidth={10} opacity={0.75} />
    <Glow id={`${uid}fg`} x={1600} y={760} r={900 + Math.sin(t / 4) * 14} c="#ff9a3c" o={0.55 * fire} />
    <Motes t={t} x={1350} y={300} w={450} h={560} n={18} o={0.7} c="#ffb060" rise={1.6} />
  </g>;
};

const Classroom: React.FC<SP> = ({ t, uid, o, px }) => <g>
  <Grad id={`${uid}w`} stops={[[0, '#c8b890'], [0.65, '#e0d0a4'], [1, '#b8a47c']]} />
  <rect x={X} y={-500} width={W} height={1360} fill={`url(#${uid}w)`} />
  <Far px={px} d={0.12}>
    <rect x={430} y={130} width={1060} height={480} rx={14} fill="#8a5a3c" stroke={INK} strokeWidth={6} /><rect x={452} y={152} width={1016} height={436} fill="#2c5a4a" />
    <path d="M470,560 Q700,540 900,566 M1100,180 Q1300,170 1440,190" stroke="#fff" strokeWidth={22} opacity={0.05} strokeLinecap="round" fill="none" />
    {(o.chalk ?? []).map((s: string, i: number) => <text key={i} x={960} y={270 + i * 104} textAnchor="middle" fontFamily={HAND} fontSize={o.chalkSize ?? 84} fill="#eef4e8" opacity={0.95}>{s}</text>)}
    <rect x={480} y={590} width={960} height={20} fill="#6a4028" stroke={INK} strokeWidth={4} /><rect x={620} y={578} width={60} height={12} fill="#fff" /><rect x={720} y={578} width={44} height={12} fill="#ffd24a" />
    <Clock x={1660} y={210} r={66} h={9} m={20} t={t} />
    <g transform="translate(90,170)"><rect width={260} height={330} fill="#8a5a3c" stroke={INK} strokeWidth={6} /><rect x={16} y={16} width={228} height={298} fill="#a8d8f0" /><path d="M130,16 V314 M16,165 H244" stroke="#8a5a3c" strokeWidth={12} /><circle cx={190} cy={90} r={30} fill="#fff6cc" /></g>
    {['#e2604f', '#e8b048', '#4d8a6a', '#3d7ea8'].map((c, i) => <g key={c} transform={`translate(${1580 + (i % 2) * 130},${340 + Math.floor(i / 2) * 130}) rotate(${i * 4 - 6})`}><rect x={-52} y={-52} width={104} height={104} fill="#fff" stroke={INK} strokeWidth={4} /><circle r={28} fill={c} /></g>)}
  </Far>
  <Grad id={`${uid}fl`} stops={[[0, '#9a6a48'], [1, '#54342a']]} />
  <rect x={X} y={856} width={W} height={700} fill={`url(#${uid}fl)`} />
  {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 140},856 L${960 + (X + i * 140 - 960) * 2.3},1500`} stroke="#4a2c20" strokeWidth={4} />)}
  <Grad id={`${uid}beam`} stops={[[0, '#fff4c8', 0.3], [1, '#fff4c8', 0]]} x2={1} y2={1} /><path d="M106,186 H334 L1100,1000 H520Z" fill={`url(#${uid}beam)`} />
  <Motes t={t} x={200} y={250} w={700} h={600} n={22} o={0.5} />
</g>;

const Yard: React.FC<SP> = ({ t, uid, o, px }) => {
  const [a, b, c] = SKY[o.sky ?? 'morning'];
  return <g>
    <Grad id={`${uid}s`} stops={[[0, a], [0.6, b], [1, c]]} /><rect x={X} y={-600} width={W} height={1450} fill={`url(#${uid}s)`} />
    <Far px={px} d={0.24}><g fill="#fff" opacity={0.8}>{[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 800 + t * 0.7) % 2600) - 300} cy={120 + i * 60} rx={130} ry={32} />)}</g></Far>
    <Far px={px} d={0.14}>
      <g stroke={INK} strokeWidth={6}><rect x={560} y={300} width={900} height={480} fill="#c8705a" /><path d="M520,310 L1010,110 L1500,310Z" fill="#7a4a58" /><circle cx={1010} cy={235} r={46} fill="#fbf4e4" /><path d="M1010,235 V205 M1010,235 H1036" />{[640, 800, 1150, 1310].map((x) => [380, 540].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={90} height={100} fill="#a8d8f0" />))}<rect x={940} y={590} width={140} height={190} rx={60} fill="#5a3a50" /></g>
      <text x={1010} y={530} textAnchor="middle" fontFamily={HAND} fontSize={56} fill="#fbf4e4">SCHOOL</text>
      <g transform="translate(250,640)"><rect x={-26} y={-60} width={52} height={220} fill="#7a4a30" stroke={INK} strokeWidth={6} />{[[-90, -110, 100], [80, -120, 110], [0, -200, 130], [0, -90, 100]].map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(t / 40 + i) * 4} cy={y} r={r} fill={i % 2 ? '#6a9452' : '#7aa860'} stroke={INK} strokeWidth={5} />)}</g>
    </Far>
    <rect x={X} y={780} width={W} height={800} fill="#8a8490" /><path d={`M${X},782 h${W}`} stroke="#d8d4dc" strokeWidth={8} />
    <g fill="none" stroke="#f4f0d8" strokeWidth={6} opacity={0.8}>{[0, 1, 2, 3].map((i) => <rect key={i} x={1320 + i * 92} y={920} width={86} height={70} />)}</g>
  </g>;
};

/** inside the head: deep violet, slow stars, rings */
const Mind: React.FC<SP> = ({ t, uid }) => <g>
  <radialGradient id={`${uid}m`} cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#4a2a78" /><stop offset="0.6" stopColor="#1e1446" /><stop offset="1" stopColor="#090722" /></radialGradient>
  <rect x={X} y={-600} width={W} height={2300} fill={`url(#${uid}m)`} />
  {[0, 1, 2, 3, 4, 5].map((i) => { const r = ((t * 2.2 + i * 180) % 1080); return <ellipse key={i} cx={960} cy={540} rx={r * 1.4} ry={r * 0.9} fill="none" stroke="#b890ff" strokeWidth={3} opacity={0.3 * (1 - r / 1080)} />; })}
  {Array.from({ length: 80 }, (_, i) => { const x = rnd(i) * 2400 - 240, y = rnd(i + 1) * 1300 - 110; return <circle key={i} cx={x + Math.sin(t / 50 + i) * 20} cy={y - ((t * (0.3 + rnd(i + 2))) % 80)} r={1.4 + rnd(i + 3) * 2.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t / 25 + i))} />; })}
</g>;

export const SETS: Record<string, React.FC<SP>> = { kitchen: Kitchen, bedroom: Bedroom, town: Town, workshop: Workshop, home: Home, classroom: Classroom, yard: Yard, mind: Mind };
