// Places and extra creatures for the 2D cartoon. All drawing takes the frame `f`, so nothing is ever frozen.
import React from 'react';
import { Eyes, Mouth, M, Mood } from './Toon';
export const INK = '#15131a';
const out = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const wrap = (x: number, w: number) => ((x % w) + w) % w;

export const Pitchfork = () => <g transform="rotate(-4)" fill="none" strokeLinecap="round"><path d="M0,205 V-120" stroke={INK} strokeWidth={17} /><path d="M0,205 V-120" stroke="#a8713c" strokeWidth={8} />
  {[14, 6].map((w, i) => <path key={w} d="M-30,-182 V-140 Q-30,-120 0,-120 Q30,-120 30,-140 V-182 M0,-120 V-188" stroke={i ? '#c4ccd8' : INK} strokeWidth={w} />)}</g>;
export const Rod = ({ f = 0 }) => <g fill="none" strokeLinecap="round"><path d="M-30,24 L190,-170" stroke={INK} strokeWidth={14} /><path d="M-30,24 L190,-170" stroke="#c98a4b" strokeWidth={6} /><path d={`M190,-170 Q${240 + 8 * Math.sin(f / 14)},0 ${232 + 5 * Math.sin(f / 18)},262`} stroke="#fff" strokeWidth={3} /></g>;

const Tower: React.FC<{ x: number; w: number; top: number; c: string; lit: string; k: number; night: boolean }> = ({ x, w, top, c, lit, k, night }) => <g transform={`translate(${x},0)`}>
  <rect y={top} width={w} height={760 - top} fill={c} /><rect x={w * 0.72} y={top} width={w * 0.28} height={760 - top} fill="#120c36" opacity={0.25} />
  {k % 2 ? <path d={`M${w * 0.3},${top} v-46 M${w * 0.3 - 18},${top - 52} l18,14 l18,-14`} fill="none" stroke={c} strokeWidth={6} /> : <rect x={w * 0.2} y={top - 26} width={w * 0.34} height={28} fill={c} />}
  {Array.from({ length: Math.floor((690 - top) / 52) * 4 }, (_, i) => <rect key={i} x={16 + (i % 4) * ((w - 28) / 4)} y={top + 24 + Math.floor(i / 4) * 52} width={(w - 28) / 4 - 12} height={28} rx={2} fill={(i * 7 + k * 3) % (night ? 9 : 5) < 2 ? lit : '#2c2860'} opacity={0.8} />)}</g>;
const FAR = [[60, 120, 430], [420, 140, 500], [760, 110, 455], [1190, 130, 400], [1500, 120, 520], [1800, 130, 450], [2080, 110, 480]];
const NEAR = [[230, 190, 300], [560, 130, 540], [1430, 230, 250], [1900, 170, 420], [2260, 150, 520]];

export type WorldProps = { f: number; night?: boolean; scroll?: number; roof?: boolean; eye?: number };
export const World: React.FC<WorldProps> = ({ f, night = false, scroll = 0, roof, eye = 0 }) => {
  const c = night ? { s: ['#070b26', '#16265a', '#2d5480'], sea: ['#2b5a7d', '#0f3152', '#050f24'], far: '#1b2a5a', near: '#121b42', lit: '#ffcf66', cl: '#3a4d86', sun: '#eaf2ff' }
    : { s: ['#3b3c86', '#f0776a', '#ffd07a'], sea: ['#f3a071', '#3f8fa6', '#143a63'], far: '#a76a93', near: '#5c4a8a', lit: '#ffe08a', cl: '#ffc9b0', sun: '#ffe9a8' };
  const sun = night ? [1560, 170, 74] : [1010, 560, 130];
  return <>
    <defs>
      <linearGradient id="wsky" x2="0" y2="1"><stop offset="0.5" stopColor={c.s[0]} /><stop offset="0.78" stopColor={c.s[1]} /><stop offset="0.94" stopColor={c.s[2]} /></linearGradient>
      <linearGradient id="wsea" x2="0" y2="1"><stop offset="0" stopColor={c.sea[0]} /><stop offset="0.2" stopColor={c.sea[1]} /><stop offset="1" stopColor={c.sea[2]} /></linearGradient>
      <radialGradient id="weye"><stop offset="0" stopColor="#fff6a0" /><stop offset="0.55" stopColor="#ffb21e" /><stop offset="1" stopColor="#c23a12" /></radialGradient>
      <radialGradient id="wglow"><stop offset="0" stopColor="#ffb21e" stopOpacity={0.7} /><stop offset="1" stopColor="#ffb21e" stopOpacity={0} /></radialGradient>
    </defs>
    <rect x={-1200} y={-900} width={4400} height={1700} fill="url(#wsky)" />
    {night && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 397) % 1960} cy={(i * 173) % 480} r={1.5 + (i % 3)} fill="#fff" opacity={0.45 + 0.4 * Math.sin(f / 12 + i * 2)} />)}
    <circle cx={sun[0]} cy={sun[1]} r={sun[2] * 1.6 + 5 * Math.sin(f / 25)} fill={c.sun} opacity={0.16} />{!night && <circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill={c.sun} />}
    {night && <path transform={`translate(${sun[0]},${sun[1]}) rotate(-25)`} d="M20,-72 A74,74 0 1 0 20,72 A60,60 0 1 1 20,-72Z" fill={c.sun} />}
    {[[260, 170, 1], [1500, 130, 1.3], [880, 240, 0.7], [2050, 220, 0.9]].map(([x, y, s], i) => <path key={i} transform={`translate(${wrap(x + f * 0.5 * s - scroll * 0.05, 2500) - 250},${y}) scale(${s})`} d="M-150,30 Q-150,-10 -95,-8 Q-70,-58 -10,-40 Q40,-70 75,-22 Q140,-26 150,30Z" fill={c.cl} opacity={0.6} />)}
    {FAR.map(([x, w, t], i) => <Tower key={i} x={wrap(x - scroll * 0.15 + 200, 2300) - 200} w={w} top={t} c={c.far} lit={c.lit} k={i} night={night} />)}
    {NEAR.map(([x, w, t], i) => <Tower key={i} x={wrap(x - scroll * 0.4 + 250, 2500) - 250} w={w} top={t + 14} c={c.near} lit={c.lit} k={i + 3} night={night} />)}
    <rect x={-1200} y={690} width={4400} height={1300} fill="url(#wsea)" />
    {eye > 0 && <g transform="translate(960,935)">
      <ellipse rx={1050} ry={210} fill="#02060f" opacity={0.75 * Math.min(1, eye * 2)} />
      <ellipse rx={720 * eye} ry={170 * eye} fill="url(#wglow)" />
      <ellipse rx={390} ry={112 * eye} fill="url(#weye)" stroke="#02060f" strokeWidth={16} />
      <ellipse rx={36 + 5 * Math.sin(f / 5)} ry={104 * eye} fill="#0a0306" /><ellipse cx={-90} cy={-40 * eye} rx={50} ry={16 * eye} fill="#fff" opacity={0.6} />
    </g>}
    {Array.from({ length: 46 }, (_, i) => { const y = 703 + ((i * 47) % 370), d = (y - 690) / 380, w = 30 + d * 130; const x = wrap(i * 331 - scroll * (0.4 + d) + 12 * Math.sin(f / 22 + i), 2200) - 150; return <path key={i} d={`M${x},${y + 3 * Math.sin(f / 13 + i)} q${w / 2},${-9 - d * 8} ${w},0`} stroke="#fff" strokeWidth={3 + d * 4} opacity={night ? 0.2 : 0.34} fill="none" strokeLinecap="round" />; })}
    {eye === 0 && [[330, 742, 0], [1330, 752, 1], [1790, 790, 2], [2150, 745, 0]].map(([x, y, k], i) => <g key={i} transform={`translate(${wrap(x - scroll * (0.5 + i * 0.03) + 200, 2400) - 200},${y + 4 * Math.sin(f / 14 + i)}) rotate(${(k ? 3 : 8) + 2 * Math.sin(f / 19 + i)})`} {...out} strokeWidth={4}>
      {k === 0 && <><path d="M0,6 V-60" strokeWidth={9} /><rect x={-17} y={-128} width={34} height={76} rx={8} fill="#2e2f3d" />{['#ff4b4b', '#ffc93d', '#4fd17a'].map((q, j) => <circle key={q} cy={-112 + j * 22} r={8} fill={q} stroke="none" opacity={j === Math.floor(f / 24) % 3 ? 1 : 0.35} />)}</>}
      {k === 1 && <><path d="M0,6 V-50" strokeWidth={9} /><path d="M-15,-108 H15 L36,-87 V-57 L15,-36 H-15 L-36,-57 V-87Z" fill="#e23b3b" /><text y={-63} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={24} fill="#fff" stroke="none">STOP</text></>}
      {k === 2 && <><path d="M-78,6 Q-66,-52 -40,-54 H34 Q58,-52 78,6Z" fill="#ffcf3d" /><path d="M-54,0 Q-48,-38 -34,-40 H-6 V0Z M6,0 V-40 H28 Q44,-38 54,0Z" fill="#bfe3f2" /><rect x={-24} y={-76} width={46} height={22} rx={5} fill="#fff" /></>}
      <path d="M-60,8 q30,-8 60,0 t60,0" fill="none" stroke="#fff" opacity={0.7} strokeWidth={5} />
    </g>)}
    {roof && <g {...out}>
      <path d="M-900,908 L1290,880 L1470,1400 H-900Z" fill={night ? '#4b4668' : '#b98d78'} strokeWidth={6} /><path d="M-900,908 L1290,880 L1300,908 L-900,938Z" fill={night ? '#69648c' : '#dcb196'} />
      <path d="M200,936 L150,1080 M560,928 L540,1080 M920,920 L940,1080 M0,1010 H1340" stroke="#59403d" strokeWidth={4} opacity={0.4} />
      <rect x={90} y={760} width={170} height={200} fill="#93a0b4" /><rect x={74} y={738} width={202} height={30} fill="#b9c4d3" /><path d="M112,800 H238 M112,828 H238 M112,856 H238" />
    </g>}
  </>;
};

const Splash: React.FC<{ f: number; w: number; night?: boolean }> = ({ f, w, night }) => <>
  <path d={`M${-w * 1.5},6 Q${-w},${-20 + 5 * Math.sin(f / 7)} ${-w * 0.5},4 T${w * 0.5},4 T${w * 1.5},6 Q${w},${w * 0.42} 0,${w * 0.45} Q${-w},${w * 0.42} ${-w * 1.5},6Z`} fill={night ? '#12395c' : '#347f99'} />
  <path d={`M${-w * 1.4},6 Q${-w},${-20 + 5 * Math.sin(f / 7)} ${-w * 0.5},4 T${w * 0.5},4 T${w * 1.4},6`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.85} strokeLinecap="round" /></>;

/** kind shark: big friendly head out of the water; kind fish: small head, colour by `c` */
export const Swimmer: React.FC<{ kind: 'shark' | 'fish'; f: number; x: number; y: number; s: number; mood: Mood; look: [number, number]; turn: number; talk: number; blink: number; night?: boolean; c?: string; rise?: number }> = ({ kind, f, x, y, s, mood, look, turn, talk, blink, night, c = '#ff8a3d', rise = 0 }) => {
  const id = 'w' + React.useId().replace(/\W/g, ''), shark = kind === 'shark', body = shark ? '#6f86a8' : c, tx = turn * 30;
  return <g transform={`translate(${x},${y + 5 * Math.sin(f / 11 + x)}) scale(${s})`}>
    <clipPath id={id + 'wl'}><rect x={-300} y={-500} width={600} height={530} /></clipPath>
    <g clipPath={`url(#${id}wl)`}><g transform={`translate(0,${rise}) rotate(${2 * Math.sin(f / 16 + x)})`}>
      {shark ? <>
        <path d={`M${-tx - 30},-190 Q${-tx * 2 - 10},-300 ${-tx * 2 - 60},-330 Q${-tx * 2 + 50},-320 ${-tx + 46},-190Z`} fill="#566b8b" {...out} />
        <path d="M-120,40 Q-132,-130 -72,-196 Q0,-262 72,-196 Q132,-130 120,40Z" fill={body} {...out} />
        <path d={`M${tx - 88},40 Q${tx - 98},-68 ${tx},-72 Q${tx + 98},-68 ${tx + 88},40Z`} fill="#f2f5fa" />
        <path d="M-108,-60 l20,6 M-112,-40 l20,5 M108,-60 l-20,6 M112,-40 l-20,5" {...out} />
        <path d="M-70,-170 Q-40,-214 10,-218" stroke="#fff" strokeWidth={10} opacity={0.3} fill="none" strokeLinecap="round" />
        <circle cx={tx - 10} cy={-88} r={4} fill={INK} /><circle cx={tx + 10} cy={-88} r={4} fill={INK} />
      </> : <>
        <path d="M-20,-118 Q0,-170 34,-150 Q30,-130 26,-112Z" fill={body} {...out} />
        <path d="M-78,30 Q-88,-118 0,-124 Q88,-118 78,30Z" fill={body} {...out} />
        <path d="M-50,30 Q-50,-24 0,-24 Q50,-24 50,30Z" fill="#fff" opacity={0.4} />
      </>}
      <Eyes id={id} mood={mood} look={look} turn={turn} blink={blink} skin={body} y={shark ? -132 : -66} brow={INK} />
      <Mouth id={id} kind={M[mood].mouth} x={tx} y={shark ? -48 : -14} talk={talk} />
    </g></g>
    <Splash f={f} w={shark ? 128 : 84} night={night} />
  </g>;
};

export const Raft: React.FC<{ f: number; x: number; y: number; s?: number; rope?: [number, number]; night?: boolean; children?: React.ReactNode }> = ({ f, x, y, s = 1, rope, night, children }) => {
  const yy = y + 7 * Math.sin(f / 13), a = 1.6 * Math.sin(f / 17);
  return <g transform={`translate(${x},${yy}) rotate(${a}) scale(${s})`}>
    {rope && [11, 5].map((w, i) => <path key={w} d={`M330,-6 Q${(330 + rope[0]) / 2},${50 + 12 * Math.sin(f / 9)} ${rope[0]},${rope[1]}`} stroke={i ? '#e6c48a' : INK} strokeWidth={w} fill="none" />)}
    <path d="M-350,-34 L320,-34 L372,34 L-392,34Z" fill="#b67a45" {...out} /><path d="M-392,34 H372 V62 H-392Z" fill="#80502b" {...out} />
    <path d="M-364,-12 H338 M-378,12 H356 M-120,-34 L-130,34 M130,-34 L142,34" stroke="#80502b" strokeWidth={4} /><circle cx={286} cy={4} r={10} fill="#ffd15c" stroke={INK} strokeWidth={4} />
    {children}
    <g transform="translate(-10,64)"><Splash f={f} w={262} night={night} /></g>
  </g>;
};
