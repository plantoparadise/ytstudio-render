// The places. World units 1920x1080, floor about y = 900; everything overdraws the edges so the camera can move.
import React from 'react';
import { Easing } from 'remotion';
import { Glow, Grad, Motes, rnd, clamp, FONT } from '../monster/fx';
import { INK } from './people';

export type SP = { t: number; uid: string; o: any; px: number; f: number; dur: number };
const X = -600, W = 3120;
const Far: React.FC<{ px: number; d: number; children: React.ReactNode }> = ({ px, d, children }) => <g transform={`translate(${px * d},0)`}>{children}</g>;

export const Dial: React.FC<{ x: number; y: number; r: number; g: number; t: number; uid: string; spin?: number }> = ({ x, y, r, g, t, uid }) => {
  const a = -130 + (Math.log10(Math.max(1, g)) / 2) * 260 + Math.sin(t / 2.1) * (g > 1 ? 1.2 : 0);
  return <g transform={`translate(${x},${y}) scale(${r / 100})`}>
    <Glow id={`${uid}dg`} x={0} y={0} r={240} c="#ff3b2a" o={0.45} />
    <circle r={118} fill="#3b3a40" stroke={INK} strokeWidth={7} /><circle r={100} fill="#17131a" stroke="#6c6a74" strokeWidth={6} />
    {[1, 2, 5, 10, 20, 50, 100].map((v) => { const an = ((-130 + (Math.log10(v) / 2) * 260) - 90) * Math.PI / 180; return <g key={v}><path d={`M${Math.cos(an) * 80},${Math.sin(an) * 80} L${Math.cos(an) * 94},${Math.sin(an) * 94}`} stroke={v >= 20 ? '#ff5a3c' : '#e8e2d6'} strokeWidth={5} /><text x={Math.cos(an) * 63} y={Math.sin(an) * 63 + 6} textAnchor="middle" fontFamily={FONT} fontSize={17} fill="#e8e2d6">{v}</text></g>; })}
    <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#ff5a3c">{Math.round(g)}x</text>
    <path d="M-5,8 L0,-80 L5,8Z" fill="#ff5a3c" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} /><circle r={11} fill="#c9c4ba" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.cos(i * Math.PI / 4) * 109} cy={Math.sin(i * Math.PI / 4) * 109} r={5} fill="#8d8a93" />)}
  </g>;
};

export const Dent: React.FC<{ x: number; y: number; r: number; seed: number }> = ({ x, y, r, seed }) => <g transform={`translate(${x},${y})`}>
  <ellipse rx={r} ry={r * 0.82} fill="#141218" />
  <path d={`M${-r},0 A${r},${r * 0.82} 0 0 0 ${r},0`} fill="none" stroke="#8b8794" strokeWidth={5} opacity={0.8} />
  {Array.from({ length: 6 }, (_, i) => { const a = i * 1.05 + seed; return <path key={i} d={`M${Math.cos(a) * r},${Math.sin(a) * r * 0.82} l${Math.cos(a + 0.3) * r * 0.7},${Math.sin(a + 0.3) * r * 0.55}`} stroke="#0c0a0f" strokeWidth={3} />; })}
</g>;

const Iron: React.FC<SP> = ({ t, uid, o, px, f, dur }) => {
  const g = o.g ?? 1, dents = o.dents ?? 0, cracks = o.cracks ?? 0, open = o.close ? 1 - Easing.in(Easing.quad)(clamp((f - 4) / Math.max(1, dur * 0.45 - 4))) : o.door === undefined ? 0 : clamp((f - 10) / 50) * o.door;
  return <g>
    <Grad id={`${uid}w`} stops={[[0, '#14121a'], [0.55, '#35303c'], [1, '#1b1720']]} />
    <rect x={X} y={-500} width={W} height={1400} fill={`url(#${uid}w)`} />
    <Far px={px} d={0.18}>
      {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={X + i * 270} y={-200} width={262} height={520} fill="none" stroke="#0e0c12" strokeWidth={8} /><rect x={X + i * 270} y={328} width={262} height={460} fill="none" stroke="#0e0c12" strokeWidth={8} />
        {[0, 1].map((j) => [18, 244].map((dx) => <circle key={`${j}${dx}`} cx={X + i * 270 + dx} cy={j ? 300 : 40} r={8} fill="#6d6876" stroke="#0e0c12" strokeWidth={3} />))}</g>)}
      {Array.from({ length: dents }, (_, i) => <Dent key={i} x={140 + rnd(i + 2) * 1600} y={200 + rnd(i + 9) * 520} r={26 + rnd(i) * 38} seed={i} />)}
    </Far>
    <Far px={px} d={0.1}>
      {/* the heavy door */}
      <g transform="translate(1480,240)">
        <rect x={-30} y={-30} width={400} height={650} rx={16} fill="#4a4550" stroke={INK} strokeWidth={8} />
        <rect width={340} height={620} fill="#0b090e" />
        {open > 0 && <><rect x={340 - 340 * open} width={340 * open} height={620} fill="#ffdc9a" /><Glow id={`${uid}out`} x={340 - 170 * open} y={310} r={560 * open} c="#ffdc9a" o={0.8} /></>}
        <rect width={340 * (1 - open)} height={620} fill="#5a5460" stroke={INK} strokeWidth={6} />
        {open < 0.5 && <g><circle cx={170} cy={300} r={70} fill="none" stroke="#2a262f" strokeWidth={20} /><path d="M100,300 H240 M170,230 V370" stroke="#2a262f" strokeWidth={14} />{[60, 180, 440, 560].map((y) => <path key={y} d={`M20,${y} H320`} stroke="#2a262f" strokeWidth={14} />)}</g>}
      </g>
      {o.dial !== 0 && (o.vt ?? -999) < 400 && <Dial x={Math.max(o.dialX ?? 330, (o.vl ?? -999) + 170 - px * 0.1)} y={Math.min(660, Math.max(o.dialY ?? 450, (o.vt ?? -999) + 270))} r={110} g={g} t={t} uid={uid} />}
    </Far>
    {/* the red lamp */}
    <path d="M960,-400 V70" stroke={INK} strokeWidth={14} />
    <Grad id={`${uid}cone`} stops={[[0, '#ff4a30', 0.36], [1, '#ff4a30', 0]]} />
    <path d="M900,110 L360,960 H1560 L1020,110Z" fill={`url(#${uid}cone)`} />
    <path d="M905,70 h110 l26,44 h-162Z" fill="#2c2831" stroke={INK} strokeWidth={5} />
    <Glow id={`${uid}lamp`} x={960} y={122} r={330} c="#ff4a30" o={0.85 + 0.1 * Math.sin(t / 9)} />
    <ellipse cx={960} cy={118} rx={44} ry={17} fill="#ffd0b0" />
    <Grad id={`${uid}fl`} stops={[[0, '#4a3238'], [1, '#141016']]} />
    <rect x={X} y={820} width={W} height={700} fill={`url(#${uid}fl)`} />
    <path d={`M${X},820 h${W}`} stroke="#c05a48" strokeWidth={5} opacity={0.6} />
    {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${X + i * 150},820 L${960 + (X + i * 150 - 960) * 2.6},1500`} stroke="#120e14" strokeWidth={5} />)}
    {[868, 942, 1050].map((y) => <path key={y} d={`M${X},${y} h${W}`} stroke="#120e14" strokeWidth={5} />)}
    <ellipse cx={960} cy={930} rx={560} ry={110} fill="#ff5a3c" opacity={0.13} />
    {cracks > 0 && <g fill="none" stroke="#08060a" strokeLinecap="round" strokeLinejoin="round">{Array.from({ length: cracks }, (_, i) => { const x = (o.cx ?? 960) + (rnd(i + 5) - 0.5) * 700, y = 905 + rnd(i + 6) * 60, d = rnd(i) > 0.5 ? 1 : -1; return <path key={i} d={`M${x},${y} l${d * 60},${14 - rnd(i) * 30} l${d * 30},${24} l${d * 70},${-8} m${-d * 100},-16 l${d * 26},-34`} strokeWidth={4 + rnd(i + 2) * 4} />; })}</g>}
    {/* dust falling far too fast */}
    {g > 1 && <g stroke="#e8b8a0" strokeLinecap="round">{Array.from({ length: 34 }, (_, i) => { const sp = 8 + Math.min(g, 60) * 1.3 * (0.5 + rnd(i)), y = ((rnd(i + 1) * 1100 + t * sp) % 1100) - 80, x = 420 + rnd(i + 2) * 1100; return <path key={i} d={`M${x},${y} v${4 + sp * 0.9}`} strokeWidth={2 + rnd(i + 3) * 2} opacity={0.14 + rnd(i + 4) * 0.2} />; })}</g>}
  </g>;
};

export const Window: React.FC<{ x: number; y: number; w: number; h: number; t: number; uid: string; sky: string }> = ({ x, y, w, h, t, uid, sky }) => {
  const S: Record<string, [string, string]> = { dawn: ['#2b3a72', '#f0926a'], day: ['#6fc2ee', '#dff3f8'], night: ['#060a1c', '#1d2c56'], storm: ['#0a0d18', '#3a4258'] };
  return <g>
    <Grad id={`${uid}s`} stops={[[0, S[sky][0]], [1, S[sky][1]]]} />
    <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={8} fill="#6a4030" stroke={INK} strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} fill={`url(#${uid}s)`} />
    <clipPath id={`${uid}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${uid}c)`}>
      {(sky === 'night') && <><circle cx={x + w * 0.72} cy={y + h * 0.24} r={30} fill="#f4f0d8" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={x + rnd(i) * w} cy={y + rnd(i + 4) * h * 0.6} r={2} fill="#fff" />)}</>}
      {sky === 'dawn' && <circle cx={x + w * 0.3} cy={y + h * 0.72} r={52} fill="#ffd27a" />}
      {sky === 'day' && <g fill="#fff">{[0, 1].map((i) => <ellipse key={i} cx={x + ((i * 200 + t * 0.4) % (w + 160)) - 80} cy={y + 60 + i * 60} rx={60} ry={20} />)}</g>}
      <path d={`M${x},${y + h * 0.78} q${w * 0.25},-60 ${w * 0.5},-10 t${w * 0.5},-20 V${y + h} H${x}Z`} fill={sky === 'day' ? '#5d9a52' : '#1a2236'} />
      {sky === 'storm' && <>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${x + rnd(i) * w},${y + ((rnd(i + 1) * h + t * 22) % h)} l-8,30`} stroke="#c8dcf0" strokeWidth={2.5} opacity={0.6} />)}{t % 61 < 5 && <rect x={x} y={y} width={w} height={h} fill="#dfeaff" opacity={0.75} />}</>}
    </g>
    <path d={`M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`} stroke="#6a4030" strokeWidth={14} />
    <path d={`M${x - 40},${y - 34} Q${x + 40},${y + h * 0.4} ${x - 30},${y + h + 20} L${x - 56},${y + h + 20}Z M${x + w + 40},${y - 34} Q${x + w - 40},${y + h * 0.4} ${x + w + 30},${y + h + 20} L${x + w + 56},${y + h + 20}Z`} fill="#c2503c" stroke={INK} strokeWidth={4} />
    <rect x={x - 70} y={y - 52} width={w + 140} height={20} rx={10} fill="#4a2c22" />
  </g>;
};

const Kitchen: React.FC<SP> = ({ t, uid, o, px, f, dur }) => {
  const sky = o.sky ?? 'dawn', night = sky === 'night' || sky === 'storm', dim = o.dim ?? (night ? 0.45 : 0);
  return <g>
    <Grad id={`${uid}w`} stops={[[0, '#7a4a3c'], [0.6, '#b8764c'], [1, '#8d5638']]} />
    <rect x={X} y={-500} width={W} height={1350} fill={`url(#${uid}w)`} />
    <Far px={px} d={0.14}>
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${X + i * 120},-300 V640`} stroke="#d9a06a" strokeWidth={26} opacity={0.16} />)}
      <Window x={230} y={190} w={330} h={300} t={t} uid={uid + 'win'} sky={sky} />
      {/* shelf with the egg cup */}
      <path d="M1210,330 H1760" stroke="#5a3424" strokeWidth={22} strokeLinecap="round" /><path d="M1250,340 l0,40 M1720,340 l0,40" stroke="#5a3424" strokeWidth={14} />
      {[[1260, '#c2503c', 90], [1340, '#e0a23c', 70], [1412, '#4f8a7a', 104]].map(([x, c, h]: any) => <g key={x}><rect x={x} y={320 - h} width={62} height={h} rx={14} fill={c} stroke={INK} strokeWidth={5} /><rect x={x + 8} y={320 - h - 14} width={46} height={16} rx={6} fill="#e9dcc0" stroke={INK} strokeWidth={4} /></g>)}
      {o.cup !== 0 && <g transform="translate(1560,318)"><path d="M-26,-42 H26 Q24,-10 6,-8 L10,0 H-10 L-6,-8 Q-24,-10 -26,-42Z" fill="#eef4f8" stroke={INK} strokeWidth={5} /><path d="M-22,-28 H22" stroke="#3a78b8" strokeWidth={6} /></g>}
      {/* clock */}
      <g transform="translate(900,200)"><circle r={66} fill="#f0e6cc" stroke="#5a3424" strokeWidth={14} /><path d={`M0,0 V-42 M0,0 L${30 * Math.sin(t / 90)},${30 * Math.cos(t / 90)}`} stroke={INK} strokeWidth={7} strokeLinecap="round" /></g>
      {o.calendar && <g transform="translate(720,330)"><rect x={-78} y={-20} width={156} height={170} fill="#f6efdc" stroke={INK} strokeWidth={5} /><rect x={-78} y={-20} width={156} height={44} fill="#c2503c" /><text y={104} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={58} fill={INK}>{o.calendar}</text></g>}
      {/* stove and cupboards */}
      <g transform="translate(1520,540)"><rect width={360} height={300} rx={14} fill="#d8d2c4" stroke={INK} strokeWidth={6} /><rect x={30} y={90} width={300} height={170} rx={10} fill="#3a3238" stroke={INK} strokeWidth={5} /><ellipse cx={180} cy={4} rx={150} ry={16} fill="#2a242a" />{[60, 120, 240, 300].map((x) => <circle key={x} cx={x} cy={46} r={18} fill="#8a8078" stroke={INK} strokeWidth={4} />)}</g>
      <rect x={-260} y={600} width={520} height={240} fill="#8a5434" stroke={INK} strokeWidth={6} />{[-240, 20].map((x) => <rect key={x} x={x} y={620} width={220} height={200} rx={8} fill="none" stroke="#5a3424" strokeWidth={8} />)}
    </Far>
    {/* lamp */}
    <path d="M960,-400 V40" stroke={INK} strokeWidth={8} />
    <Grad id={`${uid}cone`} stops={[[0, '#ffd590', 0.3], [1, '#ffd590', 0]]} />
    <path d="M890,100 L420,900 H1500 L1030,100Z" fill={`url(#${uid}cone)`} />
    <path d="M924,40 h72 L1056,104 H864Z" fill="#2f6b62" stroke={INK} strokeWidth={5} />
    <Glow id={`${uid}lg`} x={960} y={110} r={300} c="#ffd590" o={0.8} />
    <Grad id={`${uid}fl`} stops={[[0, '#7a4a30'], [1, '#3a2018']]} />
    <rect x={X} y={830} width={W} height={700} fill={`url(#${uid}fl)`} />
    <path d={`M${X},832 h${W}`} stroke="#e8a46a" strokeWidth={6} opacity={0.6} />
    {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${X + i * 135},830 L${960 + (X + i * 135 - 960) * 2.4},1500`} stroke="#2e180f" strokeWidth={4} />)}
    <Motes t={t} x={560} y={160} w={800} h={650} n={26} o={0.4} />
    {dim > 0 && <rect x={X} y={-500} width={W} height={2000} fill="#0a0820" opacity={dim} />}
  </g>;
};

const Outside: React.FC<SP> = ({ t, uid, o, px }) => {
  const night = o.sky === 'night' || o.sky === 'storm', snow = o.snow;
  return <g>
    <Grad id={`${uid}s`} stops={night ? [[0, '#070b20'], [1, '#283766']] : snow ? [[0, '#8fa8c8'], [1, '#dbe4ee']] : [[0, '#5c8fd8'], [0.6, '#b8d4e8'], [1, '#ffd9a8']]} />
    <rect x={X} y={-500} width={W} height={1300} fill={`url(#${uid}s)`} />
    {!night && !snow && <><Glow id={`${uid}sun`} x={1620} y={170} r={380} c="#ffe2a0" o={0.8} /><circle cx={1620} cy={170} r={60} fill="#fff2c8" /></>}
    <Far px={px} d={0.3}><path d="M-600,700 Q-200,480 260,640 Q600,450 1000,620 Q1380,430 1760,610 Q2100,500 2520,680 V860 H-600Z" fill={snow ? '#c4d0e0' : night ? '#152048' : '#7fa872'} /></Far>
    <Far px={px} d={0.12}>
      {[120, 420, 1700].map((x, i) => <g key={x}><path d={`M${x},820 v-150`} stroke="#4a2c22" strokeWidth={30} /><circle cx={x} cy={620} r={90 + i * 8} fill={snow ? '#e8eef6' : night ? '#132a30' : '#4f8a4a'} stroke={INK} strokeWidth={5} /><circle cx={x - 30} cy={590} r={40} fill="#fff" opacity={0.18} /></g>)}
      {o.house !== 0 && <g transform="translate(900,330)">
        <path d="M-60,110 L280,-130 L620,110Z" fill="#a3432f" stroke={INK} strokeWidth={8} />
        <rect y={100} width={560} height={400} fill="#e8cf9c" stroke={INK} strokeWidth={8} />
        {[50, 400].map((x) => <g key={x}><rect x={x} y={170} width={110} height={120} fill={night ? '#ffd27a' : '#8cc0d8'} stroke="#6a4030" strokeWidth={14} /><path d={`M${x + 55},170 v120`} stroke="#6a4030" strokeWidth={8} /></g>)}
        <rect x={196} y={190} width={168} height={310} fill="#3a1c14" stroke={INK} strokeWidth={8} />
        {!o.nodoor && <g><rect x={204} y={198} width={152} height={302} fill="#3f7a72" /><circle cx={330} cy={352} r={11} fill="#f0c862" stroke={INK} strokeWidth={4} /></g>}
      </g>}
    </Far>
    <rect x={X} y={830} width={W} height={700} fill={snow ? '#e4ecf6' : night ? '#1a2630' : '#86a85c'} />
    <path d="M1080,830 L1240,830 L1480,1400 L760,1400Z" fill={snow ? '#c8d6e8' : night ? '#2a3440' : '#cdb894'} stroke={INK} strokeWidth={5} />
    {snow && <g fill="#fff">{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={((rnd(i) * 2100 + Math.sin(t / 30 + i) * 30) % 2100) - 90} cy={((rnd(i + 2) * 1100 + t * (2 + rnd(i) * 3)) % 1100)} r={3 + rnd(i + 3) * 4} />)}</g>}
  </g>;
};

const Gym: React.FC<SP> = ({ t, uid, o, px }) => <g>
  <Grad id={`${uid}w`} stops={[[0, '#c8b490'], [1, '#e8d8b4']]} />
  <rect x={X} y={-500} width={W} height={1300} fill={`url(#${uid}w)`} />
  <Far px={px} d={0.2}>
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={X + i * 420} y={60} width={220} height={260} rx={10} fill="#cfeaf6" stroke="#7a6a52" strokeWidth={12} />)}
    <path d="M-600,560 H2520" stroke="#3a6ea8" strokeWidth={70} />
    <g transform="translate(1560,230)"><rect x={-130} y={-100} width={260} height={180} fill="#f4f2ea" stroke={INK} strokeWidth={8} /><rect x={-50} y={-20} width={100} height={70} fill="none" stroke="#d8502f" strokeWidth={8} />
      <ellipse cy={80} rx={66} ry={16} fill="none" stroke="#e8702f" strokeWidth={11} /><path d="M-62,86 L-34,170 M-24,94 L-12,170 M24,94 L12,170 M62,86 L34,170 M-34,170 H34" stroke="#fff" strokeWidth={4} fill="none" /></g>
    {[0, 1, 2].map((r) => <path key={r} d={`M-300,${640 + r * 56} H520`} stroke="#8a5a34" strokeWidth={30} />)}
  </Far>
  <Grad id={`${uid}fl`} stops={[[0, '#d89a54'], [1, '#a86a34']]} />
  <rect x={X} y={800} width={W} height={700} fill={`url(#${uid}fl)`} />
  {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${X + i * 125},800 L${960 + (X + i * 125 - 960) * 2.4},1500`} stroke="#8a5428" strokeWidth={3} />)}
  <ellipse cx={960} cy={950} rx={420} ry={100} fill="none" stroke="#fff" strokeWidth={8} /><path d="M960,800 V1500" stroke="#fff" strokeWidth={8} />
</g>;

/** under the kitchen: a broken floor at y = 300 and the old well going down for ever */
const Well: React.FC<SP> = ({ t, uid, o, px }) => <g>
  <rect x={X} y={-500} width={W} height={2200} fill="#0a0710" />
  <Grad id={`${uid}k`} stops={[[0, '#6a4a5c'], [1, '#2a1a28']]} />
  <rect x={X} y={-500} width={W} height={800} fill={`url(#${uid}k)`} />
  <Window x={300} y={-60} w={260} h={220} t={t} uid={uid + 'w'} sky="storm" />
  <Grad id={`${uid}sh`} stops={[[0, '#3a2830'], [0.5, '#130c16'], [1, '#020103']]} />
  <rect x={560} y={300} width={800} height={1100} fill={`url(#${uid}sh)`} />
  {Array.from({ length: 9 }, (_, r) => <g key={r} opacity={clamp(1 - r / 9)}>{Array.from({ length: 4 }, (_, i) => <g key={i}><rect x={560 + i * 62 + (r % 2) * 30 - 30} y={340 + r * 90} width={56} height={40} rx={6} fill="#6a3c34" stroke={INK} strokeWidth={4} /><rect x={1150 + i * 62 - (r % 2) * 30} y={340 + r * 90} width={56} height={40} rx={6} fill="#5a3430" stroke={INK} strokeWidth={4} /></g>)}</g>)}
  <path d="M760,1020 q40,-10 80,0 t80,0 t80,0 t80,0" fill="none" stroke="#7fb8d8" strokeWidth={6} opacity={0.35 + 0.2 * Math.sin(t / 8)} />
  {[0, 1].map((s) => <path key={s} d={s ? 'M1330,300 L1400,282 L1360,318 L1440,330 H2600 V390 H1370 L1390,352Z' : 'M590,300 L520,284 L566,316 L480,330 H-600 V390 H550 L530,350Z'} fill="#8a5434" stroke={INK} strokeWidth={6} />)}
  <rect x={X} y={390} width={1120} height={1100} fill="#1c121a" /><rect x={1400} y={390} width={1200} height={1100} fill="#1c121a" />
  <Glow id={`${uid}lg`} x={960} y={-60} r={760} c="#ffc47a" o={0.4 + (t % 37 < 4 ? 0.3 : 0)} />
</g>;

const Macro: React.FC<SP> = ({ t, uid, o }) => {
  const P: Record<string, [string, string, string, string]> = { warm: ['#2a1420', '#8a4a34', '#c98850', '#ffcf87'], iron: ['#0e0a12', '#3a1c24', '#4a3a42', '#ff4a30'], cool: ['#0a1024', '#25345c', '#5a4434', '#8fb8ff'], day: ['#7ab0d0', '#e8dcc0', '#c99058', '#fff0c0'] };
  const [a, b, table, glow] = P[o.tone ?? 'warm'];
  return <g>
    <Grad id={`${uid}b`} stops={[[0, a], [1, b]]} />
    <rect x={X} y={-500} width={W} height={2100} fill={`url(#${uid}b)`} />
    <Glow id={`${uid}g`} x={o.lx ?? 1200} y={260} r={900} c={glow} o={0.55} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={rnd(i) * 1900} cy={60 + rnd(i + 5) * 500} r={20 + rnd(i + 2) * 70} fill={glow} opacity={0.07 + 0.03 * Math.sin(t / 25 + i)} />)}
    {o.table !== 0 && <g><rect x={X} y={o.ty ?? 820} width={W} height={800} fill={table} /><path d={`M${X},${(o.ty ?? 820) + 3} h${W}`} stroke={glow} strokeWidth={7} opacity={0.7} />{[60, 170].map((d) => <path key={d} d={`M${X},${(o.ty ?? 820) + d} q800,${20} 1600,0 t1600,0`} fill="none" stroke={INK} strokeWidth={5} opacity={0.25} />)}</g>}
    <Motes t={t} x={300} y={100} w={1300} h={800} n={24} o={0.35} c={glow} />
  </g>;
};

/** a tall iron meter in the dark: how strong is gravity, from Earth to the neutron star */
const Ladder: React.FC<SP> = ({ t, uid, o, f, dur }) => {
  const rows: [string, string, number][] = o.rows ?? [['EARTH', '1x', 0], ['JUPITER', '2.5x', 1], ['FIGHTER PILOT', '9x', 2], ['JOHN STAPP, PEAK', '46x', 3], ['YOU, YEAR 10', '100x', 4]];
  const hi = o.hi ?? rows.length - 1, k = clamp(f / Math.min(dur * 0.6, 40));
  return <g>
    <rect x={X} y={-500} width={W} height={2100} fill="#100c14" />
    <Glow id={`${uid}g`} x={960} y={540} r={1000} c="#ff4a30" o={0.3} />
    <path d="M420,1000 V80" stroke="#4a4550" strokeWidth={46} strokeLinecap="round" />
    <path d={`M420,1000 V${1000 - 900 * ((hi + 0.5) / 5) * k}`} stroke="#ff5a3c" strokeWidth={24} strokeLinecap="round" />
    {rows.map(([name, v, i]) => { const y = 910 - i * 195, on = i === hi, seen = i <= hi; return <g key={name} opacity={seen ? 1 : 0.22} transform={`translate(${on ? (1 - k) * 80 : 0},0)`}>
      <circle cx={420} cy={y} r={on ? 36 : 24} fill={on ? '#ffd0b0' : '#8a8390'} stroke={INK} strokeWidth={7} />
      <rect x={520} y={y - 66} width={980} height={132} rx={18} fill={on ? '#3a1a1c' : '#221c28'} stroke={on ? '#ff5a3c' : '#4a4550'} strokeWidth={6} />
      <text x={570} y={y + 22} fontFamily={FONT} fontWeight={700} fontSize={58} fill="#f4ece0">{name}</text>
      <text x={1460} y={y + 26} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={76} fill={on ? '#ff7a58' : '#c8c0b8'}>{v}</text>
      {/* a little person, squashed by the number */}
      <g transform={`translate(1640,${y + 56})`}><g transform={`scale(${1 + i * 0.22},${1 - i * 0.17})`}><circle cy={-86} r={22} fill="#139e96" stroke={INK} strokeWidth={4} /><path d="M-24,0 L-14,-44 L-30,-50 Q0,-76 30,-50 L14,-44 L24,0 L12,0 L0,-30 L-12,0Z" fill="#139e96" stroke={INK} strokeWidth={4} /></g></g>
    </g>; })}
  </g>;
};

const Space: React.FC<SP> = ({ t, uid, o, f }) => <g>
  <rect x={X} y={-500} width={W} height={2100} fill="#05050f" />
  {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={rnd(i) * 2100 - 90} cy={rnd(i + 3) * 1200 - 60} r={1 + rnd(i + 7) * 2.4} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(t / 33 + i))} />)}
  {o.earth ? <g transform="translate(1250,1330)"><Glow id={`${uid}e`} x={0} y={-300} r={900} c="#6ab8ff" o={0.6} /><clipPath id={`${uid}ec`}><circle r={700} /></clipPath><circle r={700} fill="#2f78c8" /><g clipPath={`url(#${uid}ec)`} fill="#5d9a52">{[[-380, -520, 190, 90], [-120, -380, 130, 150], [250, -600, 220, 80], [420, -320, 140, 180]].map(([x, y, rx, ry]) => <ellipse key={x} cx={x + f * 0.5} cy={y} rx={rx} ry={ry} />)}<ellipse cx={-60 + f} cy={-610} rx={260} ry={30} fill="#fff" opacity={0.7} /><ellipse cx={200 + f} cy={-430} rx={220} ry={24} fill="#fff" opacity={0.6} /></g></g> : o.star ? <g transform="translate(960,1420)">
    <Glow id={`${uid}s`} x={0} y={-420} r={900} c="#9fd0ff" o={0.9} />
    <circle r={720} fill="#cfe8ff" /><circle r={720} fill="none" stroke="#fff" strokeWidth={14} />
    {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={(rnd(i) - 0.5) * 1100} cy={-640 + rnd(i + 2) * 320} rx={60 + rnd(i + 4) * 90} ry={14 + rnd(i) * 16} fill="#8fc0f8" opacity={0.6} />)}
  </g> : <g transform="translate(1180,560)">
    <Glow id={`${uid}j`} x={0} y={0} r={720} c="#f0b878" o={0.45} />
    <clipPath id={`${uid}jc`}><circle r={440} /></clipPath>
    <g clipPath={`url(#${uid}jc)`}><rect x={-440} y={-440} width={880} height={880} fill="#e8c8a0" />
      {['#b8764c', '#f4e2c4', '#c98a58', '#efd4ae', '#a8603c', '#f4e2c4', '#c98a58'].map((c, i) => <path key={i} d={`M-460,${-330 + i * 105} q230,${24 * (i % 2 ? 1 : -1)} 460,0 t460,0 v56 q-230,${24} -460,0 t-460,0Z`} fill={c} transform={`translate(${Math.sin(t / 60 + i) * 20},0)`} />)}
      <ellipse cx={150 - f * 0.3} cy={130} rx={90} ry={48} fill="#a8432f" stroke="#e89070" strokeWidth={8} />
      <circle cx={190} cy={60} r={470} fill="none" stroke="#000" strokeWidth={150} opacity={0.35} /></g>
  </g>}
</g>;

export const SETS: Record<string, React.FC<SP>> = { iron: Iron, kitchen: Kitchen, outside: Outside, gym: Gym, well: Well, macro: Macro, ladder: Ladder, space: Space };
