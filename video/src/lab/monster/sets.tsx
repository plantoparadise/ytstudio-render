// Night sets with depth. Each set draws in world units (1920x1080, floor about y = 940) and overdraws the edges so the camera can move.
import React from 'react';
import { AMBER, INK, Grad, Glow, Rain, Fog, Motes, rnd, lerp, FONT } from './fx';

type S = { t: number; uid: string; o: any; px: number };
const X = -500, W = 2920;
/** parallax: px = camera offset; d < 0 far (moves with the camera), 0 = the main plane */
const Far: React.FC<{ px: number; d: number; children: React.ReactNode }> = ({ px, d, children }) => <g transform={`translate(${px * d},0)`}>{children}</g>;

const Planks: React.FC<{ y: number; h: number; c: string; hi: string }> = ({ y, h, c, hi }) => <g>
  <rect x={X} y={y} width={W} height={h} fill={c} />
  {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${X + i * 100 + 50},${y} L${960 + (X + i * 100 + 50 - 960) * 1.9},${y + h}`} stroke={INK} strokeWidth={4} opacity={0.6} />)}
  <path d={`M${X},${y + 2} h${W}`} stroke={hi} strokeWidth={5} opacity={0.7} />
  <rect x={X} y={y} width={W} height={h} fill="#000" opacity={0.12} />
</g>;

const Window: React.FC<{ x: number; y: number; w: number; h: number; t: number; uid: string; rain?: boolean; moon?: boolean }> = ({ x, y, w, h, t, uid, rain = true, moon = true }) => <g>
  <Grad id={`${uid}w`} stops={[[0, '#0a1c33'], [1, '#1f5560']]} />
  <clipPath id={`${uid}wc`}><rect x={x} y={y} width={w} height={h} /></clipPath>
  <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} fill="#3a2e2a" stroke={INK} strokeWidth={4} />
  <rect x={x} y={y} width={w} height={h} fill={`url(#${uid}w)`} />
  <g clipPath={`url(#${uid}wc)`}>
    {moon && <><circle cx={x + w * 0.74} cy={y + h * 0.26} r={34} fill="#e8f2e4" /><Glow id={`${uid}mg`} x={x + w * 0.74} y={y + h * 0.26} r={130} c="#cfeee4" o={0.5} /></>}
    <path d={`M${x},${y + h * 0.72} l${w * 0.18},-38 l${w * 0.12},22 l${w * 0.2},-50 l${w * 0.22},46 l${w * 0.28},-18 v${h} h${-w}Z`} fill="#08151f" />
    {[0, 1, 2].map((i) => <rect key={i} x={x + w * (0.14 + i * 0.27)} y={y + h * 0.75 + i * 6} width={9} height={11} fill={AMBER} opacity={0.8} />)}
    {rain && Array.from({ length: 24 }, (_, i) => { const yy = y + ((rnd(i) * h + t * (16 + rnd(i + 1) * 12)) % h); return <path key={i} d={`M${x + rnd(i + 2) * w},${yy} l-6,24`} stroke="#bfe0ee" strokeWidth={2} opacity={0.4} />; })}
  </g>
  <path d={`M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`} stroke="#3a2e2a" strokeWidth={12} />
  <rect x={x - 26} y={y + h + 14} width={w + 52} height={18} fill="#4a3a32" stroke={INK} strokeWidth={4} />
</g>;

export const HangLamp: React.FC<{ x: number; y: number; t: number; uid: string; on?: number; floor?: number }> = ({ x, y, t, uid, on = 1, floor = 950 }) => {
  const sw = Math.sin(t / 46) * 1.6;
  return <g transform={`rotate(${sw} ${x} 0)`}>
    <path d={`M${x},-300 V${y}`} stroke={INK} strokeWidth={6} />
    {on > 0 && <g opacity={on}>
      <Grad id={`${uid}cone`} stops={[[0, '#ffd590', 0.34], [1, '#ffd590', 0]]} />
      <path d={`M${x - 52},${y + 56} L${x - 400},${floor} L${x + 400},${floor} L${x + 52},${y + 56}Z`} fill={`url(#${uid}cone)`} />
      <Glow id={`${uid}lg`} x={x} y={y + 56} r={260} c="#ffcf87" o={0.75} />
      <Motes t={t} x={x - 200} y={y + 60} w={400} h={floor - y - 80} n={34} o={0.55} />
    </g>}
    <path d={`M${x - 26},${y} h52 L${x + 84},${y + 56} H${x - 84}Z`} fill="#244b4d" stroke={INK} strokeWidth={4} />
    <ellipse cx={x} cy={y + 58} rx={40} ry={13} fill={on > 0 ? '#fff0c8' : '#55605c'} />
  </g>;
};

export const Night: React.FC<{ t: number; uid: string; storm?: number; hor?: number }> = ({ t, uid, storm = 0, hor = 620 }) => <g>
  <Grad id={`${uid}sky`} stops={storm > 0.5 ? [[0, '#05080f'], [0.6, '#16232d'], [1, '#3a5a5c']] : [[0, '#040b18'], [0.55, '#0e2c42'], [1, '#2f6e6c']]} />
  <rect x={X} y={-400} width={W} height={hor + 420} fill={`url(#${uid}sky)`} />
  {storm < 0.5 && <g fill="#e8f6ee">{Array.from({ length: 80 }, (_, i) => <circle key={i} cx={rnd(i) * 2300 - 190} cy={rnd(i + 40) * (hor - 200) - 60} r={0.8 + rnd(i + 2) * 2} opacity={0.3 + 0.6 * Math.abs(Math.sin(t / 30 + i))} />)}</g>}
  {storm < 0.5 && <><Glow id={`${uid}moong`} x={1600} y={170} r={300} c="#bfe8df" o={0.55} /><circle cx={1600} cy={170} r={58} fill="#e9f3e2" /><circle cx={1580} cy={158} r={12} fill="#c9dccf" opacity={0.7} /><circle cx={1620} cy={190} r={8} fill="#c9dccf" opacity={0.7} /></>}
  {[0, 1, 2, 3, 4, 5].map((i) => { const x = ((i * 470 + t * (0.4 + storm * 2.4) * (1 + (i % 2))) % 2900) - 500, y = 60 + rnd(i + 7) * (hor - 330) + storm * 40; return <g key={i} opacity={0.35 + storm * 0.5}><ellipse cx={x} cy={y} rx={330} ry={46 + storm * 60} fill="#0b1824" /><ellipse cx={x + 130} cy={y - 26} rx={190} ry={40 + storm * 50} fill="#0b1824" /></g>; })}
  {storm > 0.5 && (t % 83) < 5 && <g><rect x={X} y={-400} width={W} height={1600} fill="#cfe8ff" opacity={0.16} /><path d="M1480,-40 L1420,180 L1480,190 L1400,420" fill="none" stroke="#eaf6ff" strokeWidth={6} /></g>}
</g>;

export const Water: React.FC<{ t: number; uid: string; y: number; storm?: number; o?: number; glint?: number; h?: number }> = ({ t, uid, y, storm = 0, o = 1, glint = 1, h = 900 }) => {
  const wave = (yy: number, amp: number, len: number, sp: number) => { let d = `M${X},${yy}`; for (let x = X; x <= X + W; x += 60) d += `L${x},${(yy + Math.sin(x / len + t * sp) * amp + Math.sin(x / (len * 0.37) - t * sp * 1.6) * amp * 0.4).toFixed(1)}`; return d + `L${X + W},${yy + h}L${X},${yy + h}Z`; };
  const A = 5 + storm * 34;
  return <g opacity={o}>
    <Grad id={`${uid}sea`} stops={[[0, '#15454f'], [0.25, '#0b2a38'], [1, '#030d16']]} />
    <path d={wave(y, A, 120, 0.07)} fill={`url(#${uid}sea)`} />
    <path d={wave(y, A, 120, 0.07).split(`L${X + W},${y + h}`)[0]} fill="none" stroke="#7fd0c6" strokeWidth={3} opacity={0.55} />
    {Array.from({ length: Math.round(46 * glint) }, (_, i) => { const yy = y + 18 + Math.pow(rnd(i + 3), 1.6) * 360, x = rnd(i) * 2200 - 140 + Math.sin(t / 23 + i) * 30, l = 20 + rnd(i + 8) * 70; return <path key={i} d={`M${x},${yy + Math.sin(t * 0.07 + i) * A * 0.4} h${l}`} stroke={i % 6 === 0 ? '#ffc979' : '#7fd0c6'} strokeWidth={3} strokeLinecap="round" opacity={0.2 + 0.25 * Math.abs(Math.sin(t / 17 + i))} />; })}
    {storm > 0.3 && <path d={wave(y + 130, A * 1.4, 170, -0.09)} fill="#06202c" opacity={0.85} />}
    {storm > 0.3 && <path d={wave(y + 130, A * 1.4, 170, -0.09).split(`L${X + W},`)[0]} fill="none" stroke="#bfe6e2" strokeWidth={4} opacity={0.4} />}
  </g>;
};

const Town: React.FC<{ y: number; x0: number; x1: number; t: number; lit?: number; s?: number; seed?: number }> = ({ y, x0, x1, t, lit = 1, s = 1, seed = 0 }) => <g>
  {Array.from({ length: Math.ceil((x1 - x0) / (96 * s)) }, (_, i) => { const x = x0 + i * 96 * s, h = (60 + rnd(i + seed) * 90) * s; return <g key={i}>
    <path d={`M${x},${y} v${-h} l${48 * s},${-34 * s} l${48 * s},${34 * s} v${h}Z`} fill="#0a1a25" stroke="#1f4350" strokeWidth={2} />
    {[0, 1].map((j) => rnd(i * 3 + j + seed) < 0.62 && <rect key={j} x={x + (20 + j * 40) * s} y={y - h * 0.66} width={14 * s} height={18 * s} fill={lit > 0 ? AMBER : '#122a35'} opacity={lit > 0 ? lit * (0.65 + 0.3 * Math.sin(t / 40 + i + j)) : 1} />)}
  </g>; })}
</g>;

export const Lighthouse: React.FC<{ x: number; y: number; t: number; uid: string; s?: number }> = ({ x, y, t, uid, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-90,0 Q-40,-40 0,-30 Q60,-44 100,0Z" fill="#081720" />
  <path d="M-22,-30 L-13,-190 H13 L22,-30Z" fill="#c9d6d0" stroke={INK} strokeWidth={4} /><path d="M-19,-86 H19 L17,-126 H-17Z" fill="#a34a40" />
  <rect x={-18} y={-214} width={36} height={24} fill="#ffe7ae" stroke={INK} strokeWidth={4} /><path d="M-22,-214 L0,-236 L22,-214Z" fill="#a34a40" stroke={INK} strokeWidth={4} />
  <Grad id={`${uid}beam`} x2={1} y2={0} stops={[[0, '#ffe7ae', 0.55], [1, '#ffe7ae', 0]]} />
  <path d={`M0,-202 L${600 * Math.cos(t / 40)},${-202 - 46} L${600 * Math.cos(t / 40)},${-202 + 46}Z`} fill={`url(#${uid}beam)`} opacity={0.5 * Math.abs(Math.cos(t / 40))} />
  <Glow id={`${uid}lg`} x={0} y={-202} r={70} c="#ffe7ae" o={0.9} />
</g>;

/** wooden pier from x0 to x1 with deck at y; broken = a jagged end on the right */
export const Pier: React.FC<{ x0: number; x1: number; y: number; h?: number; broken?: boolean; rail?: boolean }> = ({ x0, x1, y, h = 420, broken, rail = true }) => <g>
  {Array.from({ length: Math.floor((x1 - x0) / 170) + 1 }, (_, i) => { const x = x0 + i * 170 + 20; return <g key={i}><rect x={x} y={y} width={34} height={h} fill="#231d1c" stroke={INK} strokeWidth={4} /><rect x={x + 4} y={y} width={7} height={h} fill="#4f7a78" opacity={0.4} /><path d={`M${x + 34},${y + 60} L${x + 170},${y + 180}`} stroke="#231d1c" strokeWidth={12} /></g>; })}
  <path d={broken ? `M${x0},${y - 26} H${x1} l-30,16 l40,10 l-52,18 l26,12 H${x0}Z` : `M${x0},${y - 26} H${x1} V${y + 30} H${x0}Z`} fill="#4a382c" stroke={INK} strokeWidth={4} />
  <path d={`M${x0},${y - 24} H${x1 - 6}`} stroke="#c79a63" strokeWidth={6} opacity={0.65} />
  {Array.from({ length: Math.floor((x1 - x0) / 46) }, (_, i) => <path key={i} d={`M${x0 + i * 46},${y - 22} v${50}`} stroke={INK} strokeWidth={3} opacity={0.7} />)}
  {rail && Array.from({ length: Math.floor((x1 - x0 - 120) / 240) + 1 }, (_, i) => <g key={i}><rect x={x0 + 40 + i * 240} y={y - 110} width={22} height={86} rx={5} fill="#352822" stroke={INK} strokeWidth={4} /><rect x={x0 + 36 + i * 240} y={y - 118} width={30} height={14} rx={4} fill="#4a382c" stroke={INK} strokeWidth={3} /></g>)}
</g>;

export const LampPost: React.FC<{ x: number; y: number; t: number; uid: string; on?: number; h?: number }> = ({ x, y, t, uid, on = 1, h = 280 }) => <g>
  {on > 0 && <><Glow id={`${uid}g`} x={x} y={y - h} r={220} c="#ffc979" o={0.7 * on} /><Grad id={`${uid}c`} stops={[[0, '#ffd590', 0.28], [1, '#ffd590', 0]]} /><path d={`M${x - 20},${y - h} L${x - 150},${y} L${x + 150},${y} L${x + 20},${y - h}Z`} fill={`url(#${uid}c)`} opacity={on} /></>}
  <path d={`M${x},${y} V${y - h}`} stroke={INK} strokeWidth={16} /><path d={`M${x + 3},${y} V${y - h}`} stroke="#3d5a5e" strokeWidth={6} />
  <path d={`M${x - 26},${y - h - 14} h52 l-12,38 h-28Z`} fill={on > 0 ? '#ffe2a6' : '#2b3d44'} stroke={INK} strokeWidth={5} />
</g>;

const Room: React.FC<{ a: string; b: string; uid: string; floor?: number }> = ({ a, b, uid, floor = 850 }) => <g><Grad id={`${uid}wall`} stops={[[0, a], [1, b]]} /><rect x={X} y={-400} width={W} height={floor + 400} fill={`url(#${uid}wall)`} /></g>;

export const SETS: Record<string, React.FC<S>> = {
  kitchen: ({ t, uid, o, px }) => <g>
    <Room a="#0c2229" b="#1d4448" uid={uid} />
    <g opacity={0.3}>{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${X + i * 118},-400 V850`} stroke="#3f6e6c" strokeWidth={3} />)}</g>
    <Far px={px} d={0.12}>
      <Window x={o.wx ?? 330} y={150} w={360} h={330} t={t} uid={uid} rain={!o.dry} />
      <g>{[0, 1, 2].map((i) => <g key={i}><rect x={1240 + i * 200} y={120} width={188} height={250} rx={8} fill="#24393b" stroke={INK} strokeWidth={4} /><rect x={1260 + i * 200} y={142} width={148} height={206} rx={5} fill="none" stroke="#436564" strokeWidth={4} /><circle cx={1400 + i * 200} cy={250} r={7} fill="#c79a63" /></g>)}</g>
      <path d="M760,300 h380" stroke="#4a3a32" strokeWidth={16} />
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${800 + i * 90},292)`}><rect x={-26} y={-64 - (i % 2) * 22} width={52} height={64 + (i % 2) * 22} rx={9} fill={['#3c6b66', '#8a5a3c', '#5c6b8a', '#7a4a4a'][i]} stroke={INK} strokeWidth={4} /></g>)}
    </Far>
    <rect x={X} y={620} width={W} height={232} fill="#1b3033" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={X + 30 + i * 210} y={660} width={180} height={170} rx={6} fill="#213a3d" stroke={INK} strokeWidth={4} />)}
    <rect x={X} y={596} width={W} height={30} fill="#7a5a43" stroke={INK} strokeWidth={4} /><path d={`M${X},599 h${W}`} stroke="#e0b280" strokeWidth={4} opacity={0.6} />
    <Planks y={850} h={500} c="#33241f" hi="#8a6248" />
    {o.lamp !== false && <HangLamp x={o.lx ?? 1010} y={o.ly ?? 150} t={t} uid={uid + 'l'} on={o.dark ? 0 : 1} />}
    {o.crack && <g><path d="M900,-20 L950,40 L920,90 L1000,150 L985,200" fill="none" stroke={INK} strokeWidth={7} />{[0, 1, 2, 3, 4].map((i) => { const y = ((t * 17 + i * 170) % 840) + 190; return <path key={i} d={`M${940 + i * 22},${y} q-8,16 0,22 q8,-6 0,-22`} fill="#8fd8e8" />; })}</g>}
  </g>,
  /** the table in front of a kitchen shot: draw as prop "table" */
  bathroom: ({ t, uid, o, px }) => <g>
    <Room a="#0f2b34" b="#1f5058" uid={uid} />
    <g stroke="#0a1a20" strokeWidth={4} opacity={0.75}>{Array.from({ length: 34 }, (_, i) => <path key={'v' + i} d={`M${X + i * 90},250 V850`} />)}{Array.from({ length: 7 }, (_, i) => <path key={'h' + i} d={`M${X},${250 + i * 90} H${X + W}`} />)}</g>
    <g fill="#bfeee4" opacity={0.09}>{Array.from({ length: 50 }, (_, i) => <rect key={i} x={X + Math.floor(rnd(i) * 32) * 90 + 6} y={256 + Math.floor(rnd(i + 20) * 6) * 90} width={78} height={30} rx={8} />)}</g>
    <path d={`M${X},250 H${X + W}`} stroke="#c79a63" strokeWidth={14} />
    <Far px={px} d={0.1}>
      <Window x={1380} y={40} w={250} h={180} t={t} uid={uid} />
      <g><rect x={300} y={300} width={230} height={290} rx={110} fill="#1c3f4a" stroke="#c79a63" strokeWidth={12} /><path d="M350,390 L440,330 M370,450 L490,370" stroke="#cfeee8" strokeWidth={10} opacity={0.25} strokeLinecap="round" /><rect x={290} y={610} width={250} height={16} fill="#c9d6d0" stroke={INK} strokeWidth={4} />
        <path d="M330,610 v-50 h24 v50" fill="#3c6b66" stroke={INK} strokeWidth={4} /><path d="M490,610 l6,-62 M506,610 l18,-58" stroke="#d98a5c" strokeWidth={8} strokeLinecap="round" /></g>
      <path d="M1700,300 h200" stroke="#c9d6d0" strokeWidth={10} /><path d="M1720,300 h150 v230 q-75,20 -150,0Z" fill="#9a4f5c" stroke={INK} strokeWidth={4} />
    </Far>
    <rect x={X} y={850} width={W} height={500} fill="#12262c" />
    <g stroke="#2f5a60" strokeWidth={3}>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${X + i * 100},850 L${960 + (X + i * 100 - 960) * 1.8},1300`} />)}<path d={`M${X},900 H${X + W} M${X},975 H${X + W} M${X},1070 H${X + W}`} /></g>
    <HangLamp x={o.lx ?? 960} y={30} t={t} uid={uid + 'l'} on={o.dark ? 0 : 1} />
  </g>,
  hall: ({ t, uid, o }) => <g>
    <Room a="#14232e" b="#2a3f48" uid={uid} />
    <rect x={X} y={600} width={W} height={250} fill="#1c2a30" stroke={INK} strokeWidth={4} />
    <Planks y={850} h={500} c="#2c201d" hi="#85604a" />
    {/* the front door, open on the night */}
    <rect x={1010} y={170} width={460} height={690} fill="#061320" stroke="#5a4335" strokeWidth={26} />
    <clipPath id={`${uid}door`}><rect x={1023} y={183} width={434} height={668} /></clipPath>
    <g clipPath={`url(#${uid}door)`}><Glow id={`${uid}st`} x={1390} y={300} r={220} c="#ffc979" o={0.6} /><Town y={720} x0={1020} x1={1500} t={t} s={1.1} /><rect x={1020} y={720} width={460} height={160} fill="#0c2430" /><Rain t={t} n={220} o={0.4} /></g>
    <HangLamp x={420} y={90} t={t} uid={uid + 'l'} on={o.dark ? 0 : 1} />
    <rect x={180} y={430} width={250} height={310} fill="#3a2e2a" stroke={INK} strokeWidth={5} /><rect x={200} y={450} width={210} height={270} fill="#1f5560" /><path d="M210,690 l70,-90 l60,60 l60,-40 v80Z" fill="#0b2530" />
  </g>,
  garden: ({ t, uid, px, o }) => <g>
    <Night t={t} uid={uid} hor={700} />
    <Far px={px} d={0.3}><Town y={640} x0={-400} x1={2400} t={t} s={1.2} /></Far>
    <rect x={X} y={640} width={W} height={700} fill="#0c2521" />
    <g>{Array.from({ length: 34 }, (_, i) => <g key={i} transform={`translate(${X + i * 90},0)`}><path d="M0,700 V520 l24,-28 l24,28 V700Z" fill="#35403f" stroke={INK} strokeWidth={4} /><path d="M6,690 V524" stroke="#74d3c8" strokeWidth={4} opacity={0.35} /></g>)}<path d={`M${X},560 H${X + W} M${X},650 H${X + W}`} stroke="#2b3333" strokeWidth={14} /></g>
    {/* the pond */}
    <ellipse cx={o.pondX ?? 1150} cy={890} rx={520} ry={120} fill="#2e4a4e" stroke={INK} strokeWidth={5} />
    <Grad id={`${uid}pond`} stops={[[0, '#1d5560'], [1, '#06181f']]} /><ellipse cx={o.pondX ?? 1150} cy={890} rx={480} ry={98} fill={`url(#${uid}pond)`} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={(o.pondX ?? 1150) - 150 + i * 190} cy={880 + (i % 2) * 40} rx={20 + ((t + i * 30) % 60) * 1.4} ry={6 + ((t + i * 30) % 60) * 0.34} fill="none" stroke="#9fe0d6" strokeWidth={2} opacity={1 - ((t + i * 30) % 60) / 60} />)}
    {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return <ellipse key={i} cx={(o.pondX ?? 1150) + Math.cos(a) * 508} cy={890 + Math.sin(a) * 116} rx={46 + rnd(i) * 20} ry={24 + rnd(i + 1) * 12} fill="#3f5257" stroke={INK} strokeWidth={4} />; })}
    <Fog id={uid + 'f'} t={t} y={700} o={0.25} />
  </g>,
  beach: ({ t, uid, px, o }) => <g>
    <Night t={t} uid={uid} hor={560} storm={o.storm ?? 0} />
    <Far px={px} d={0.35}><Lighthouse x={1560} y={560} t={t} uid={uid + 'lh'} /><path d="M-500,560 Q-100,440 300,540 Q420,560 520,560 Z" fill="#081720" /><Town y={548} x0={-200} x1={380} t={t} s={0.6} /></Far>
    <Water t={t} uid={uid} y={560} storm={o.storm ?? 0} />
    <Fog id={uid + 'f'} t={t} y={580} o={0.35} />
    <path d="M-500,800 Q200,720 700,800 T1700,790 Q2100,760 2420,800 V1400 H-500Z" fill="#182a2c" stroke={INK} strokeWidth={5} />
    <path d="M-500,800 Q200,720 700,800 T1700,790 Q2100,760 2420,800" fill="none" stroke="#69a9a0" strokeWidth={5} opacity={0.6} />
    {Array.from({ length: 26 }, (_, i) => { const x = rnd(i) * 2300 - 200, y = 830 + rnd(i + 3) * 240, r = 22 + rnd(i + 6) * 60; return <g key={i}><path d={`M${x - r},${y} Q${x - r * 0.8},${y - r * 0.8} ${x},${y - r * 0.7} Q${x + r},${y - r * 0.6} ${x + r},${y}Z`} fill="#24393b" stroke={INK} strokeWidth={4} /><path d={`M${x - r * 0.5},${y - r * 0.6} Q${x},${y - r * 0.75} ${x + r * 0.5},${y - r * 0.55}`} stroke="#8fc8bd" strokeWidth={4} fill="none" opacity={0.5} /></g>; })}
  </g>,
  boathouse: ({ t, uid, o }) => <g>
    <Room a="#10181c" b="#2a2a27" uid={uid} floor={700} />
    {Array.from({ length: 34 }, (_, i) => <g key={i}><path d={`M${X + i * 90},-400 V700`} stroke={INK} strokeWidth={5} opacity={0.7} /><path d={`M${X + i * 90 + 6},-400 V700`} stroke="#7a6a52" strokeWidth={3} opacity={0.25} /></g>)}
    {/* the big door to the sea */}
    <path d="M560,700 V250 Q960,90 1360,250 V700Z" fill="#07192a" stroke="#4a3a2c" strokeWidth={34} />
    <clipPath id={`${uid}arch`}><path d="M576,700 V260 Q960,110 1344,260 V700Z" /></clipPath>
    <g clipPath={`url(#${uid}arch)`}><Night t={t} uid={uid + 'n'} hor={560} /><Water t={t} uid={uid + 'nw'} y={560} glint={0.5} h={200} />{o.ships && <g transform="translate(1100,562) scale(0.42)"><Warship t={t} uid={uid + 's1'} /></g>}{o.ships && <g transform="translate(760,558) scale(0.3)"><Warship t={t} uid={uid + 's2'} /></g>}</g>
    <path d={`M${X},-40 L2420,60 M${X},120 L2420,20`} stroke="#3a2e24" strokeWidth={34} />
    <HangLamp x={o.lx ?? 370} y={120} t={t} uid={uid + 'l'} on={o.dark ? 0 : 1} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={1620 + i * 26} cy={300 + i * 12} rx={70 - i * 16} ry={84 - i * 18} fill="none" stroke="#a9875a" strokeWidth={11} />)}
    <path d="M1500,190 L1760,560" stroke="#8a6238" strokeWidth={16} /><ellipse cx={1780} cy={590} rx={26} ry={52} fill="#8a6238" stroke={INK} strokeWidth={4} transform="rotate(-33 1780 590)" />
    <Water t={t} uid={uid + 'w'} y={760} glint={0.6} />
    {o.drain && <g><ellipse cx={960} cy={900} rx={190} ry={60} fill="#020609" stroke="#4a5a5e" strokeWidth={16} />{[0, 1, 2].map((i) => <ellipse key={i} cx={960} cy={900} rx={160 - ((t * 3 + i * 50) % 150)} ry={(160 - ((t * 3 + i * 50) % 150)) * 0.3} fill="none" stroke="#7fd0c6" strokeWidth={3} opacity={0.5} />)}</g>}
  </g>,
  harbour: ({ t, uid, o, px }) => <g>
    <Night t={t} uid={uid} hor={600} storm={o.storm ?? 0} />
    <Far px={px} d={0.4}>
      <path d="M-500,600 Q-100,420 400,540 Q700,600 900,600Z" fill="#071520" /><path d="M1100,600 Q1600,470 2420,520 V600Z" fill="#071520" />
      <Town y={602} x0={-300} x1={760} t={t} s={0.8} lit={o.blackout ? 0 : 1} /><Town y={602} x0={1260} x1={2300} t={t} s={0.62} seed={9} lit={o.blackout ? 0 : 1} />
      <Lighthouse x={1090} y={602} t={t} uid={uid + 'lh'} s={0.75} />
    </Far>
    <Water t={t} uid={uid} y={600} storm={o.storm ?? 0} />
    <Fog id={uid + 'f'} t={t} y={610} o={0.42} h={90} />
  </g>,
  sea: ({ t, uid, o, px }) => <g>
    <Night t={t} uid={uid} hor={590} storm={o.storm ?? 0} />
    {o.isle && <Far px={px} d={0.3}><path d="M1300,590 Q1500,500 1700,590Z" fill="#071520" /></Far>}
    <Water t={t} uid={uid} y={590} storm={o.storm ?? 0} />
    <Fog id={uid + 'f'} t={t} y={600} o={0.4} h={100} />
  </g>,
  underwater: ({ t, uid, o, px }) => <g>
    <Grad id={`${uid}u`} stops={[[0, '#1b6670'], [0.4, '#0b3040'], [1, '#020a12']]} />
    <rect x={X} y={-400} width={W} height={1800} fill={`url(#${uid}u)`} />
    <Far px={px} d={0.3}>
      <Grad id={`${uid}ray`} stops={[[0, '#c9fff0', 0.24], [1, '#c9fff0', 0]]} />
      {[0, 1, 2, 3, 4].map((i) => { const x = 100 + i * 430 + Math.sin(t / 50 + i) * 60; return <path key={i} d={`M${x},-60 h${90 + i * 14} L${x + 40},1000 h-240Z`} fill={`url(#${uid}ray)`} />; })}
      <path d="M-500,1000 Q0,900 400,980 T1300,960 T2420,940 V1400 H-500Z" fill="#04141c" />
      {Array.from({ length: 12 }, (_, i) => { const x = -200 + i * 210; return <path key={i} d={`M${x},1020 q${30 * Math.sin(t / 30 + i)},-80 0,-150 q${-30 * Math.sin(t / 27 + i)},-50 ${10 * Math.sin(t / 22 + i)},-100`} fill="none" stroke="#0d3a38" strokeWidth={18} strokeLinecap="round" />; })}
    </Far>
    <Motes t={t} x={-200} y={-40} w={2300} h={1140} n={110} o={0.45} c="#bfeee4" rise={0.25} r={3} />
    {o.fish && Array.from({ length: 11 }, (_, i) => { const x = ((rnd(i) * 2200 + t * (3 + rnd(i + 1) * 2)) % 2300) - 180, y = 160 + rnd(i + 2) * 420 + Math.sin(t / 9 + i) * 8; return <path key={i} transform={`translate(${x},${y}) scale(${0.6 + rnd(i + 3)})`} d="M-30,0 Q0,-18 24,0 Q0,18 -30,0 L-48,-13 V13Z" fill="#0c3a48" stroke="#5aa8a4" strokeWidth={2} />; })}
  </g>,
  bridge: ({ t, uid, o }) => <g>
    <rect x={X} y={-400} width={W} height={1800} fill="#10202a" />
    <clipPath id={`${uid}win`}><path d="M60,130 H1860 L1800,580 H120Z" /></clipPath>
    <g clipPath={`url(#${uid}win)`}><g transform={`rotate(${Math.sin(t / 27) * (o.storm ? 3 : 1)} 960 500)`}><Night t={t} uid={uid + 'n'} hor={430} storm={o.storm ?? 1} /><Water t={t} uid={uid + 'w'} y={430} storm={o.storm ?? 0.7} h={300} /></g>{Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${rnd(i) * 1800 + 60},${((rnd(i + 2) * 460 + t * 22) % 460) + 120} l-10,30`} stroke="#bfe0ee" strokeWidth={2.5} opacity={0.4} />)}</g>
    <path d="M60,130 H1860 L1800,580 H120Z" fill="none" stroke="#2c4650" strokeWidth={30} />
    {[510, 960, 1410].map((x) => <path key={x} d={`M${x},130 L${x + (x - 960) * -0.03},580`} stroke="#2c4650" strokeWidth={26} />)}
    <path d={`M${X},660 H2420 V1400 H${X}Z`} fill="#1b2f39" stroke={INK} strokeWidth={6} /><path d={`M${X},664 H2420`} stroke="#5b8a94" strokeWidth={6} />
    {[200, 520, 1260, 1580].map((x, i) => <g key={x}><rect x={x} y={690} width={200} height={110} rx={12} fill="#04131a" stroke={INK} strokeWidth={5} /><path d={`M${x + 16},${750} ${Array.from({ length: 16 }, (_, k) => `L${x + 16 + k * 11},${750 + Math.sin(t / 4 + k + i) * (k % 5 === 0 ? 30 : 9)}`).join(' ')}`} fill="none" stroke={i % 2 ? AMBER : '#6fe0c8'} strokeWidth={4} /><circle cx={x + 40} cy={835} r={13} fill="#c4503f" opacity={(t + i * 9) % 30 < 15 ? 1 : 0.3} /><circle cx={x + 90} cy={835} r={13} fill="#c79a63" /></g>)}
    <g transform={`translate(960,800) rotate(${Math.sin(t / 30) * 16})`} fill="none" stroke="#a9754a" strokeWidth={18}><circle r={110} />{[0, 45, 90, 135].map((a) => <path key={a} transform={`rotate(${a})`} d="M-145,0 H145" strokeWidth={13} />)}<circle r={26} fill="#a9754a" /></g>
  </g>,
  smallroom: ({ t, uid, o }) => <g>
    <Room a="#111a26" b="#26333f" uid={uid} />
    <Window x={1180} y={170} w={330} h={380} t={t} uid={uid} />
    <path d="M1180,186 L760,850 H1500 L1500,540Z" fill="#8fd8d0" opacity={0.07} />
    <Planks y={850} h={500} c="#221c1d" hi="#5a4a44" />
    <rect x={120} y={710} width={620} height={90} rx={14} fill="#46525e" stroke={INK} strokeWidth={5} /><rect x={140} y={668} width={160} height={58} rx={24} fill="#8a939c" stroke={INK} strokeWidth={4} /><path d="M140,800 v60 M720,800 v60" stroke={INK} strokeWidth={14} />
    <rect x={820} y={260} width={180} height={220} fill="#cfd6cc" stroke={INK} strokeWidth={4} /><rect x={820} y={260} width={180} height={52} fill="#a34a40" />
    <text x={910} y={300} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#f4efe2">{o.month ?? 'YEAR 9'}</text>
    {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${842 + (i % 5) * 34},${336 + Math.floor(i / 5) * 34} l18,18 m0,-18 l-18,18`} stroke="#5a4a44" strokeWidth={3} opacity={i < (o.days ?? 17) ? 1 : 0} />)}
  </g>,
  pier: ({ t, uid, o, px }) => <g>
    <Night t={t} uid={uid} hor={560} storm={o.storm ?? 0} />
    <Far px={px} d={0.4}><path d="M-500,560 Q0,440 600,560Z" fill="#071520" /><Town y={562} x0={-200} x1={560} t={t} s={0.6} lit={o.blackout ? 0 : 1} /><Lighthouse x={1640} y={562} t={t} uid={uid + 'lh'} s={0.7} /></Far>
    <Water t={t} uid={uid} y={560} storm={o.storm ?? 0} />
    <Fog id={uid + 'f'} t={t} y={575} o={0.4} h={90} />
  </g>,
  street: ({ t, uid, o }) => <g>
    <Night t={t} uid={uid} hor={700} />
    {[-200, 200, 600, 1000, 1400, 1800].map((x, i) => { const off = o.off !== undefined && o.off > i / 6; return <g key={x}>
      <path d={`M${x},820 V${430 - (i % 2) * 70} L${x + 180},${320 - (i % 2) * 70} L${x + 360},${430 - (i % 2) * 70} V820Z`} fill={['#172b36', '#1c2f34', '#202a3a'][i % 3]} stroke={INK} strokeWidth={5} />
      {[0, 1].map((r) => [0, 1].map((c) => <g key={`${r}${c}`}>{!off && <Glow id={`${uid}w${i}${r}${c}`} x={x + 105 + c * 150} y={520 + r * 150} r={90} o={0.55} />}<rect x={x + 70 + c * 150} y={480 + r * 150 - (i % 2) * 20} width={70} height={84} fill={off ? '#0a1820' : '#ffcf7e'} stroke={INK} strokeWidth={6} /><path d={`M${x + 105 + c * 150},${480 + r * 150 - (i % 2) * 20} v84`} stroke={INK} strokeWidth={5} /></g>))}
    </g>; })}
    <rect x={X} y={820} width={W} height={600} fill="#101e27" /><path d={`M${X},822 H2420`} stroke="#4f7a80" strokeWidth={6} />
    {[100, 900, 1700].map((x, i) => <LampPost key={x} x={x} y={880} t={t} uid={`${uid}p${i}`} on={o.off !== undefined && o.off > (i + 0.5) / 3 ? 0 : 1} h={330} />)}
    <g opacity={0.3}>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${rnd(i) * 2000 - 50},${880 + rnd(i + 1) * 180} h${40 + rnd(i + 2) * 90}`} stroke={i % 3 ? '#7fd0c6' : AMBER} strokeWidth={4} strokeLinecap="round" />)}</g>
  </g>,
  black: ({ t }) => <g><rect x={X} y={-400} width={W} height={1800} fill="#02060c" /><Motes t={t} x={0} y={0} w={1920} h={1080} n={50} o={0.25} c="#8fd8d0" /></g>,
};

export const Warship: React.FC<{ t: number; uid: string; guns?: boolean; light?: number }> = ({ t, uid, light }) => <g transform={`translate(0,${Math.sin(t / 25) * 4})`}>
  <path d="M-360,-70 H330 L420,-92 L350,20 H-330Z" fill="#46565f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  <path d="M-350,-64 H400" stroke="#9fc4c8" strokeWidth={6} opacity={0.6} />
  <path d="M-200,-70 V-140 H-60 V-190 H70 V-130 H130 V-70Z" fill="#566872" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <path d="M0,-190 V-290 M-44,-250 H44 M-26,-278 H26" stroke="#2b3a42" strokeWidth={9} />
  <path d={`M${-30 * Math.cos(t / 12)},-292 h${60 * Math.cos(t / 12)}`} stroke="#9fc4c8" strokeWidth={8} />
  <path d="M170,-70 V-108 H240 V-70 M230,-98 L330,-118 M-290,-70 V-104 H-230 V-70 M-290,-92 L-370,-108" stroke="#2b3a42" strokeWidth={14} fill="none" />
  {[-170, -130, -90, -30, 10, 50].map((x) => <rect key={x} x={x} y={-122} width={22} height={17} fill={AMBER} opacity={0.85} />)}
  <circle cx={70} cy={-196} r={9} fill="#e04b3f" opacity={(t % 34) < 17 ? 1 : 0.2} />
  {light !== undefined && <><Grad id={`${uid}sl`} stops={[[0, '#eaf8ff', 0.55], [1, '#eaf8ff', 0.03]]} x2={1} y2={0} /><path d={`M110,-150 L${110 + 900 * Math.cos(light)},${-150 + 900 * Math.sin(light) - 80} L${110 + 900 * Math.cos(light)},${-150 + 900 * Math.sin(light) + 80}Z`} fill={`url(#${uid}sl)`} /></>}
</g>;
export { lerp };
