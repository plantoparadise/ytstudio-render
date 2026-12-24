// The town and the other places. World is 1920x1080; the camera gives each layer its own depth.
import React from 'react';
import { mix } from '../../atlas/Atlas';
import { INK, P, smooth } from './rex';

export type Cam = [number, number, number];
export const layer = (c: Cam, d: number) => `translate(960,540) scale(${1 + (c[2] - 1) * d}) translate(${-(960 + (c[0] - 960) * d)},${-(540 + (c[1] - 540) * d)})`;
export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export const SKY: Record<Time, { a: string; b: string; far: string; mid: string; grass: string; lit: string; tint: string; to: number }> = {
  dawn: { a: '#5a6fae', b: '#ffc59a', far: '#8c7fa6', mid: '#6d6488', grass: '#7f9a62', lit: '#ffd9a0', tint: '#ff9e7a', to: 0.08 },
  day: { a: '#4f9fd8', b: '#d8f0f2', far: '#8fb5c4', mid: '#6f9ba0', grass: '#86b45c', lit: '#7fb3d0', tint: '#ffffff', to: 0 },
  dusk: { a: '#3a2f6b', b: '#ff9a5c', far: '#7a4f7c', mid: '#55395f', grass: '#5f7a4a', lit: '#ffd36b', tint: '#ff6a3d', to: 0.12 },
  night: { a: '#0b1233', b: '#2f4a7a', far: '#25345f', mid: '#1a2546', grass: '#2f4a45', lit: '#ffd36b', tint: '#16255c', to: 0.3 },
};
const rnd = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

export const Sky: React.FC<{ time: Time; t: number }> = ({ time, t }) => {
  const s = SKY[time];
  return <g>
    <linearGradient id={`sky${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.a} /><stop offset="0.75" stopColor={s.b} /></linearGradient>
    <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#sky${time})`} />
    {time === 'night' && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 9) * 520} r={1.5 + rnd(i + 4) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t / 22 + i))} />)}
    {time === 'night' ? <g><circle cx={1580} cy={170} r={110} fill="#fff6d0" opacity={0.12} /><circle cx={1580} cy={170} r={66} fill="#fdf3cf" /><circle cx={1560} cy={150} r={14} fill="#e8dcae" /></g>
      : <g><circle cx={time === 'day' ? 1500 : 1380} cy={time === 'day' ? 160 : 520} r={170} fill="#fff1b8" opacity={0.22} /><circle cx={time === 'day' ? 1500 : 1380} cy={time === 'day' ? 160 : 520} r={90} fill="#fff1b8" /></g>}
    {time !== 'night' && [[180, 180, 1], [820, 110, 0.7], [1250, 270, 0.85]].map(([x, y, k], i) => <path key={i} transform={`translate(${((x + t * 0.35 * k + 300) % 2400) - 300},${y}) scale(${k})`} d="M-130,30Q-150,-12 -80,-14Q-70,-64 -8,-52Q30,-92 80,-48Q140,-52 130,-6Q170,32 100,34Z" fill="#fff" opacity={time === 'day' ? 0.85 : 0.35} />)}
  </g>;
};

const House: React.FC<{ x: number; y: number; w: number; h: number; c: string; lit: string; roof?: string }> = ({ x, y, w, h, c, lit, roof }) => <g transform={`translate(${x},${y})`}>
  <rect x={0} y={-h} width={w} height={h} fill={c} />
  <path d={`M${-18},${-h}L${w / 2},${-h - w * 0.32}L${w + 18},${-h}Z`} fill={roof ?? mix(c, '#1a1020', 0.35)} />
  <rect x={w * 0.68} y={-h - w * 0.28} width={w * 0.1} height={w * 0.18} fill={mix(c, '#1a1020', 0.45)} />
  {[0.16, 0.6].map((u) => <g key={u}><rect x={w * u} y={-h * 0.72} width={w * 0.22} height={h * 0.3} fill={lit} /><path d={`M${w * (u + 0.11)},${-h * 0.72}v${h * 0.3}M${w * u},${-h * 0.57}h${w * 0.22}`} stroke={c} strokeWidth={4} /></g>)}
</g>;

/** Far hills, water tower, church and two rows of houses. */
export const Town: React.FC<{ time: Time; cam: Cam }> = ({ time, cam }) => {
  const s = SKY[time];
  return <g>
    <g transform={layer(cam, 0.25)}>
      <path d={smooth([[-300, 700], [100, 560], [520, 640], [900, 545], [1380, 640], [1760, 540], [2220, 660], [2220, 1100], [-300, 1100]])} fill={s.far} />
      <g transform="translate(1530,560)" stroke={s.mid} strokeWidth={9} fill="none"><path d="M-48,140L-26,0M48,140L26,0M-40,90L36,40M40,90L-36,40" /><ellipse cy={-22} rx={66} ry={44} fill={s.mid} stroke="none" /><path d="M-30,-62L0,-92L30,-62Z" fill={s.mid} stroke="none" /></g>
      <g transform="translate(430,640)" fill={s.mid}><rect x={-30} y={-90} width={60} height={110} /><path d="M-36,-90L0,-190L36,-90Z" /><rect x={30} y={-40} width={90} height={60} /></g>
    </g>
    <g transform={layer(cam, 0.5)}>
      {Array.from({ length: 9 }, (_, i) => <House key={i} x={-200 + i * 260 + rnd(i) * 60} y={770} w={150 + rnd(i + 2) * 60} h={90 + rnd(i + 5) * 50} c={mix(s.mid, ['#b8564a', '#5a8a96', '#c99a4e', '#7b6a9c'][i % 4], time === 'night' ? 0.15 : 0.42)} lit={i % 3 === 1 && time !== 'day' ? mix(s.mid, '#000000', 0.3) : s.lit} />)}
      {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`translate(${-240 + i * 155 + rnd(i + 30) * 80},${765 + rnd(i) * 12})`}><rect x={-6} y={-40} width={12} height={46} fill={mix(s.mid, INK, 0.3)} /><circle cy={-66} r={34 + rnd(i + 8) * 20} fill={mix(s.mid, '#3f7a4a', 0.5)} /></g>)}
      <rect x={-300} y={768} width={2520} height={400} fill={mix(s.grass, s.mid, 0.45)} />
    </g>
  </g>;
};

const Ground: React.FC<{ c: string; y?: number; road?: boolean; t?: number }> = ({ c, y = 820, road }) => <g>
  <linearGradient id={`gr${c.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={mix(c, '#101820', 0.4)} /></linearGradient>
  <path d={`M-400,${y}Q960,${y - 26} 2320,${y}V1400H-400Z`} fill={`url(#gr${c.slice(1)})`} />
  {road && <><rect x={-400} y={y + 55} width={2720} height={170} fill="#4a4d57" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-300 + i * 240} y={y + 133} width={110} height={12} fill="#e8d27a" />)}<rect x={-400} y={y + 44} width={2720} height={12} fill="#b9b4a8" /></>}
  {!road && Array.from({ length: 46 }, (_, i) => { const x = -200 + rnd(i) * 2300, gy = y + 20 + rnd(i + 3) * 240; return <path key={i} d={`M${x - 14},${gy}l5,-20l5,17l6,-25l5,25l6,-15l4,18Z`} fill={mix(c, rnd(i + 1) > 0.5 ? '#ffffff' : '#000000', 0.12)} />; })}
</g>;

const Fence: React.FC<{ x: number; y: number; n: number; c: string; broken?: boolean }> = ({ x, y, n, c, broken }) => <g transform={`translate(${x},${y})`} stroke={mix(c, INK, 0.45)} strokeWidth={3}>
  <rect x={0} y={-62} width={n * 46} height={12} fill={c} /><rect x={0} y={-30} width={n * 46} height={12} fill={c} />
  {Array.from({ length: n }, (_, i) => <path key={i} transform={broken && (i === 4 || i === 5) ? `rotate(${i === 4 ? -38 : 55} ${i * 46 + 14} 0)` : ''} d={`M${i * 46},8V-80L${i * 46 + 14},-96L${i * 46 + 28},-80V8Z`} fill={c} />)}
</g>;

/** Dark shapes close to the lens: depth. */
export const Front: React.FC<{ cam: Cam; time: Time; t: number; kind?: 'bush' | 'ferns' }> = ({ cam, time, t, kind = 'bush' }) => {
  const c = mix(SKY[time].grass, '#06101a', 0.62);
  return <g transform={layer(cam, 1.55)}>
    {[[-10, 1110, 1], [1930, 1120, 1.15]].map(([x, y, k], j) => <g key={j} transform={`translate(${x},${y}) scale(${k})`}>
      {Array.from({ length: 9 }, (_, i) => <path key={i} transform={`rotate(${-80 + i * 20 + Math.sin(t / 30 + i + j) * 3})`} d={kind === 'ferns' ? 'M0,0Q-50,-130 -8,-250Q4,-170 30,-120Q10,-110 34,-80Q10,-70 26,-30Z' : 'M-30,0Q-56,-110 0,-170Q50,-100 30,0Z'} fill={i % 2 ? c : mix(c, '#000000', 0.2)} />)}
    </g>)}
  </g>;
};

export type SetProps = { set: string; time: Time; cam: Cam; t: number; b: any };
export const Back: React.FC<SetProps> = ({ set, time, cam, t, b }) => {
  const s = SKY[time], night = time === 'night';
  if (set === 'yard' || set === 'street' || set === 'field') return <g>
    <g transform={layer(cam, 0.08)}><Sky time={time} t={t} /></g>
    <Town time={time} cam={cam} />
    <g transform={layer(cam, 1)}>
      <Ground c={s.grass} road={set === 'street'} />
      {set === 'yard' && <g>
        <g transform="translate(40,850)"><rect x={0} y={-330} width={520} height={330} fill={mix('#efe3c8', s.tint, s.to * 1.6)} stroke={INK} strokeWidth={6} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M4,${-290 + i * 38}H516`} stroke={INK} strokeWidth={2} opacity={0.18} />)}
          <path d="M-34,-330L250,-500L556,-330Z" fill={mix('#b4493b', s.tint, s.to)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={46} y={-250} width={110} height={100} fill={s.lit} stroke={INK} strokeWidth={6} /><path d="M101,-250v100M46,-200h110" stroke={INK} strokeWidth={5} />
          <rect x={200} y={-200} width={92} height={200} fill="#3f6f74" stroke={INK} strokeWidth={6} /><circle cx={274} cy={-98} r={7} fill="#ffd36b" />
          <g transform="translate(330,-216)"><rect width={164} height={216} fill={b.open ? '#3a2b22' : mix('#d8d2c2', s.tint, s.to)} stroke={INK} strokeWidth={6} />{!b.open && [1, 2, 3, 4].map((i) => <path key={i} d={`M0,${i * 43}h164`} stroke={INK} strokeWidth={4} opacity={0.6} />)}</g></g>
        <Fence x={620} y={838} n={30} c={mix('#f4efe2', s.tint, s.to * 2)} broken={b.broken} />
      </g>}
      {set === 'street' && [['#c2604f', 0, 330], ['#4f8a8b', 430, 390], ['#d3a04a', 900, 300], ['#7a68a6', 1290, 360], ['#5c8f5a', 1720, 320]].map(([c, x, h], i) => <g key={i} transform={`translate(${x},820)`}>
        <rect x={0} y={-(h as number)} width={380} height={h as number} fill={mix(c as string, s.tint, s.to * 1.5)} stroke={INK} strokeWidth={6} />
        <rect x={-10} y={-(h as number) - 24} width={400} height={28} fill={mix(c as string, INK, 0.35)} stroke={INK} strokeWidth={5} />
        <path d={`M20,-160H360L385,-110H-5Z`} fill="#fff2d8" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M${36 + k * 90},-160h42l6,50h-48Z`} fill={mix(c as string, '#ffffff', 0.15)} />)}
        <rect x={30} y={-100} width={200} height={100} fill={s.lit} stroke={INK} strokeWidth={5} /><rect x={260} y={-106} width={82} height={106} fill="#2f4a58" stroke={INK} strokeWidth={5} />
        {[50, 230].map((u) => <rect key={u} x={u} y={-(h as number) + 36} width={100} height={(h as number) - 236} fill={s.lit} stroke={INK} strokeWidth={5} opacity={0.95} />)}
      </g>)}
      {set === 'field' && <><Fence x={-100} y={836} n={46} c={mix('#a57a4a', s.tint, s.to)} /><path d="M-400,990Q960,920 2320,1000V1090Q960,1020 -400,1090Z" fill={mix('#c9a46a', s.tint, s.to)} /></>}
    </g>
  </g>;
  if (set === 'garage' || set === 'kitchen' || set === 'barn' || set === 'hall') {
    const wall = set === 'garage' ? '#9a8f86' : set === 'kitchen' ? '#e8c890' : set === 'barn' ? '#8f4a34' : '#7d5a48';
    const w = mix(wall, night ? '#10183a' : '#000000', night ? 0.45 : 0.08);
    return <g>
      <g transform={layer(cam, 0.6)}>
        <linearGradient id={`w${set}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(w, '#000000', 0.3)} /><stop offset="0.6" stopColor={w} /></linearGradient>
        <rect x={-400} y={-300} width={2720} height={1150} fill={`url(#w${set})`} />
        {(set === 'barn' || set === 'hall') && Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${-300 + i * 130},-300V850`} stroke={INK} strokeWidth={5} opacity={0.3} />)}
        {set === 'garage' && <><g stroke={INK} strokeWidth={5}>{[250, 420].map((y) => <g key={y}><rect x={1330} y={y} width={520} height={18} fill="#6b4b36" />{[0, 1, 2, 3].map((i) => <rect key={i} x={1350 + i * 122} y={y - 70 - rnd(i + y) * 40} width={86} height={70 + rnd(i + y) * 40} rx={8} fill={['#c25a4a', '#4f8a8b', '#d3a04a', '#77808f'][(i + y) % 4]} />)}</g>)}</g>
          <g transform="translate(130,190)"><rect width={300} height={230} fill="none" stroke="#5b4636" strokeWidth={26} /><rect width={300} height={230} fill={s.b} /><circle cx={230} cy={60} r={30} fill="#fff4c4" /><path d="M150,0V230M0,115H300" stroke="#5b4636" strokeWidth={12} /></g></>}
        {set === 'kitchen' && <><g transform="translate(720,160)"><rect width={480} height={320} fill={s.b} stroke="#fff7e8" strokeWidth={24} /><circle cx={360} cy={90} r={44} fill="#fff4c4" /><path d="M0,250Q120,200 240,246T480,230V320H0Z" fill={s.mid} /><path d="M240,0V320" stroke="#fff7e8" strokeWidth={16} /><path d="M-30,-20Q70,20 40,170L-30,190ZM510,-20Q410,20 440,170L510,190Z" fill="#d9644f" stroke={INK} strokeWidth={5} /></g>
          <g transform="translate(1520,250)" stroke={INK} strokeWidth={6}><rect width={270} height={600} rx={22} fill="#cfe3e0" /><path d="M0,210h270M36,60v100M36,260v150" /><rect x={130} y={70} width={60} height={50} fill="#fff" transform="rotate(5 160 95)" /></g>
          <g stroke={INK} strokeWidth={5}><rect x={60} y={240} width={470} height={22} fill="#8a5a3c" />{[0, 1, 2, 3].map((i) => <rect key={i} x={90 + i * 108} y={150} width={70} height={90} rx={12} fill={['#e8785c', '#f2c14e', '#6fa3a0', '#e8785c'][i]} />)}</g></>}
        {set === 'barn' && <><g transform="translate(560,150)"><rect width={800} height={700} fill={s.b} stroke="#e9dcc0" strokeWidth={26} /><circle cx={600} cy={180} r={60} fill="#fff4c4" /><path d="M0,520Q200,420 420,520T800,490V700H0Z" fill={s.far} /><path d="M0,610Q300,560 800,600V700H0Z" fill={s.grass} /><path d="M-13,0L-200,30V700H-13ZM813,0L1000,30V700H813Z" fill="#a4553c" stroke="#e9dcc0" strokeWidth={14} /></g>
          <path d="M-400,120H2320" stroke="#4d271d" strokeWidth={44} /></>}
        {set === 'hall' && <>{[260, 960, 1660].map((x) => <g key={x} transform={`translate(${x},130)`}><path d="M-110,400V60Q0,-70 110,60V400Z" fill={s.b} stroke="#3c2a22" strokeWidth={20} /><path d="M0,0V400M-110,220H110" stroke="#3c2a22" strokeWidth={10} /></g>)}<rect x={-400} y={620} width={2720} height={40} fill="#4e3428" /></>}
      </g>
      <g transform={layer(cam, 1)}>
        <path d="M-400,830H2320V1400H-400Z" fill={mix(set === 'garage' ? '#77716e' : set === 'barn' ? '#a4813f' : set === 'kitchen' ? '#b77a54' : '#8a6248', night ? '#10183a' : '#000000', night ? 0.42 : 0.05)} />
        <path d="M-400,830H2320" stroke={INK} strokeWidth={6} />
        {set === 'kitchen' && Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-300 + i * 170},834L${-460 + i * 205},1200`} stroke={INK} strokeWidth={3} opacity={0.25} />)}
        {set === 'barn' && Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${rnd(i) * 2100 - 100},${850 + rnd(i + 2) * 220}l${34 - rnd(i + 3) * 68},${-10 + rnd(i + 4) * 20}`} stroke="#f0cd6a" strokeWidth={5} strokeLinecap="round" />)}
      </g>
      {/* lamp light */}
      {set !== 'hall' && <g transform={layer(cam, 1)}><radialGradient id={`lp${set}`}><stop offset="0" stopColor="#ffdf9a" stopOpacity={night ? 0.5 : 0.28} /><stop offset="1" stopColor="#ffdf9a" stopOpacity={0} /></radialGradient>
        <ellipse cx={b.lamp ?? 900} cy={640} rx={720} ry={520} fill={`url(#lp${set})`} />
        <g transform={`translate(${b.lamp ?? 900},-40) rotate(${Math.sin(t / 34) * 1.6})`}><path d="M0,0V110" stroke={INK} strokeWidth={8} /><path d="M-60,160Q-50,100 0,100Q50,100 60,160Z" fill="#2f5a5e" stroke={INK} strokeWidth={6} /><ellipse cy={162} rx={34} ry={14} fill="#fff1b8" /></g></g>}
    </g>;
  }
  if (set === 'board') return <g transform={layer(cam, 1)}>{/* the garage door, chalk goes on top */}
    <rect x={-400} y={-300} width={2720} height={1700} fill={night ? '#1d2a3c' : '#2c4a47'} />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><path d={`M-400,${40 + i * 150}H2320`} stroke="#0e1a1c" strokeWidth={9} opacity={0.6} /><path d={`M-400,${50 + i * 150}H2320`} stroke="#fff" strokeWidth={3} opacity={0.1} /></g>)}
    {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={rnd(i) * 1920} cy={rnd(i + 5) * 1080} rx={60 + rnd(i + 1) * 90} ry={14} fill="#fff" opacity={0.022} />)}
  </g>;
  if (set === 'museum') return <g transform={layer(cam, 0.7)}>
    <radialGradient id="mus" cx="0.5" cy="0.4" r="0.75"><stop offset="0" stopColor="#4a5a7a" /><stop offset="1" stopColor="#10162a" /></radialGradient>
    <rect x={-400} y={-300} width={2720} height={1700} fill="url(#mus)" />
    {[140, 500, 1420, 1780].map((x) => <g key={x}><rect x={x - 46} y={-300} width={92} height={1150} fill="#2a3450" /><path d={`M${x - 20},-300V850M${x + 20},-300V850`} stroke="#1a223a" strokeWidth={8} /></g>)}
    <path d="M760,-100L560,860H1360L1160,-100Z" fill="#fff3cf" opacity={0.09} />
    <rect x={-400} y={850} width={2720} height={500} fill="#141a2e" />
  </g>;
  if (set === 'hellcreek') return <g>
    <g transform={layer(cam, 0.08)}><Sky time={time} t={t} /></g>
    <g transform={layer(cam, 0.35)}><path d={smooth([[-300, 640], [300, 520], [800, 660], [1400, 500], [2220, 620], [2220, 1100], [-300, 1100]])} fill={s.far} />
      {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`translate(${-200 + i * 150 + rnd(i) * 60},${720 + rnd(i + 2) * 40})`} fill={s.mid}><path d={`M-10,0L0,-${240 + rnd(i + 3) * 160}L10,0Z`} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M${-70 + k * 14},${-50 - k * 62}L0,${-130 - k * 62}L${70 - k * 14},${-50 - k * 62}Z`} />)}</g>)}</g>
    <g transform={layer(cam, 1)}><Ground c={mix(s.grass, '#2f6a3a', 0.4)} />
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${rnd(i + 40) * 2000},${830 + rnd(i + 41) * 70})`}>{[-60, -30, 0, 30, 60].map((r) => <path key={r} transform={`rotate(${r + Math.sin(t / 26 + i) * 3})`} d="M0,0Q-18,-60 0,-125Q18,-60 0,0Z" fill={mix('#4f8a3a', s.tint, s.to * 2)} />)}</g>)}</g>
  </g>;
  if (set === 'micro') return <g>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#0a0d18" />
    <radialGradient id="mic"><stop offset="0" stopColor="#d9f4d0" /><stop offset="0.8" stopColor="#8fc9a8" /><stop offset="1" stopColor="#3f7a72" /></radialGradient>
    <g transform={layer(cam, 1)}><circle cx={960} cy={540} r={700} fill="url(#mic)" />
      {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={360 + rnd(i) * 1200 + Math.sin(t / 30 + i) * 30} cy={80 + rnd(i + 7) * 920 + Math.cos(t / 37 + i) * 24} rx={20 + rnd(i + 2) * 56} ry={18 + rnd(i + 3) * 44} fill="#4f9a86" opacity={0.2} stroke="#2f6a60" strokeWidth={4} />)}</g>
  </g>;
  return <rect width={1920} height={1080} fill={b.bg ?? '#223'} />;
};
export const grain = rnd;
export type Pt = P;
