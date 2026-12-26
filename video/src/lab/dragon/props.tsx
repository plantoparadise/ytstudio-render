// Things: the goat, presents, the village's bits, and what is left of the nest.
import React from 'react';
import { Glow, clamp, rnd } from '../monster/fx';
import { INK, FIRE } from './art';

export type PropP = { t: number; age: number; uid: string; o: any };
const P = (d: string, fill: string, w = 6, key?: number) => <path key={key} d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
const L = (d: string, c: string, w: number) => <><path d={d} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" /></>;

export const PROPS: Record<string, React.FC<PropP>> = {
  /** the path up the mountain: snow rising to the right */
  slope: () => <g><path d="M-400,1185 L420,1000 L1420,760 L2500,500 V1500 H-400Z" fill="#8fa8d0" /><path d="M-400,1185 L420,1000 L1420,760 L2500,500" fill="none" stroke="#e4eefc" strokeWidth={16} strokeLinejoin="round" />{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={120 + i * 66} cy={1072 - i * 16} rx={17} ry={6} fill="#4a6490" transform={`rotate(-13,${120 + i * 66},${1072 - i * 16})`} />)}</g>,
  goat: ({ t, o }) => { const chew = Math.sin(t / 3.5) * 4, angry = o.mood === 'angry', blink = (t % 77) < 5; return <g>
    {[-60, -30, 36, 64].map((x, i) => <g key={i}>{L(`M${x},-80 L${x + (i % 2 ? 6 : -4)},-6`, o.singed ? '#8a7a70' : '#cfc2ae', 14)}</g>)}
    {P('M-92,-132 Q-116,-156 -108,-112 Q-112,-56 -40,-62 L60,-64 Q96,-78 88,-126 Q30,-154 -92,-132Z', o.singed ? '#a89888' : '#ece2d0')}
    {o.singed && <path d="M-70,-130 q40,20 90,-6 M-50,-90 q30,14 60,0" stroke="#3a2a28" strokeWidth={14} fill="none" strokeLinecap="round" />}
    <g transform={`translate(96,-154) rotate(${Math.sin(t / 29) * 5})`}>
      {L('M-4,-36 Q-30,-84 -62,-70', '#8a7050', 11)}{L('M14,-34 Q2,-90 -28,-92', '#a88a62', 11)}
      {P('M-30,-10 Q-26,-46 12,-38 L62,-6 Q72,26 42,28 L-6,30 Q-30,18 -30,-10Z', o.singed ? '#b8a898' : '#f4ecdc')}
      {P('M-24,-22 Q-66,-24 -70,6 Q-40,6 -20,-6Z', '#d8c8b0', 5)}
      {blink ? <path d="M12,-12 h18" stroke={INK} strokeWidth={5} /> : <><circle cx={20} cy={-12} r={11} fill="#ffd75a" stroke={INK} strokeWidth={4} /><rect x={13} y={-15} width={14} height={6} fill={INK} /></>}
      {angry && <path d="M2,-34 L36,-20" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
      <path d={`M36,${16 + chew} q14,2 28,-4`} fill="none" stroke={INK} strokeWidth={5} />
      {!o.singed && P(`M22,28 q${4 + chew},34 -8,46 q-14,-20 -14,-46Z`, '#d8c8b0', 4)}
      {o.chew && <path d={`M58,${14 + chew} l34,${-6 + chew * 2} m-22,${2} l16,18`} stroke="#c8b040" strokeWidth={6} />}
    </g>
  </g>; },
  soot: ({ t }) => <g fill="#1a1014" opacity={0.8}><ellipse cx={-10} cy={-22} rx={14} ry={9} /><ellipse cx={22} cy={4} rx={9} ry={6} /><ellipse cx={-22} cy={20} rx={7} ry={5} />{[0, 1].map((i) => { const p = ((t + i * 20) % 50) / 50; return <circle key={i} cx={i * 30 - 10 + Math.sin(p * 6) * 8} cy={-70 - p * 90} r={7 + p * 18} fill="#8a7a80" opacity={0.6 * (1 - p)} />; })}</g>,
  tree: () => <g>{L('M0,0 L0,-90', '#5a3a26', 34)}{[[0, -80, 150], [0, -170, 126], [0, -256, 100], [0, -336, 72]].map(([x, y, w], i) => <g key={i}>{P(`M${x - w},${y} Q${x},${y + 30} ${x + w},${y} L${x},${y - 150}Z`, i % 2 ? '#1f5a44' : '#26684e', 7)}<path d={`M${x - w * 0.6},${y - 40} L${x},${y - 146} L${x + w * 0.3},${y - 90}`} fill="none" stroke="#e8f4ff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></g>)}{[-90, 40, 100].map((x, i) => <path key={i} d={`M${x},-20 q-10,24 -34,22 M${x},-20 q14,20 4,32`} stroke="#5a3a26" strokeWidth={8} fill="none" strokeLinecap="round" />)}</g>,
  boulder: () => <g>{P('M-190,80 L-210,-20 L-130,-130 L10,-168 L140,-120 L206,-6 L170,86 L20,110Z', '#6a5e70', 9)}<path d="M-130,-130 L-40,-60 L10,-168 M-40,-60 L60,-20 L206,-6 M-40,-60 L-90,40" fill="none" stroke="#3a3042" strokeWidth={7} /><path d="M-126,-122 L4,-158 L128,-112" fill="none" stroke="#c8d8f8" strokeWidth={9} opacity={0.7} /></g>,
  cup: ({ t, uid, o }) => <g><Glow id={uid + 'g'} x={0} y={-30} r={150} c="#ffd25a" o={o.mud ? 0.2 : 0.7} />
    {P('M-62,-100 L62,-100 Q58,-20 12,-6 L10,42 Q48,48 52,66 L-52,66 Q-48,48 -10,42 L-12,-6 Q-58,-20 -62,-100Z', '#e8ac2a')}
    <ellipse cy={-100} rx={62} ry={14} fill={o.mud ? '#6a4a30' : '#8a5a10'} stroke={INK} strokeWidth={5} />
    <path d="M-42,-78 Q-38,-36 -12,-20" fill="none" stroke="#fff0b0" strokeWidth={10} strokeLinecap="round" />
    {[-28, 6, 38].map((x, i) => <circle key={i} cx={x} cy={-58} r={9} fill={['#c0303a', '#2a8ac0', '#2a9a5a'][i]} stroke={INK} strokeWidth={4} />)}
    {o.mud ? <path d="M-50,-104 q20,30 34,6 q14,36 30,0 q20,26 36,-6" fill="#6a4a30" stroke={INK} strokeWidth={4} /> : [0, 1, 2].map((i) => { const k = Math.max(0, Math.sin(t / 8 + i * 2.1)); return <path key={i} transform={`translate(${[-80, 76, 30][i]},${[-90, -40, -140][i]}) scale(${k})`} d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5Z" fill="#fff8d0" />; })}</g>,
  silman: ({ t, age }) => { const up = clamp(age / 24); return <g><clipPath id="silw"><rect x={-55} y={-62} width={111} height={124} /></clipPath><g clipPath="url(#silw)" fill="#1a0c10"><g transform={`translate(8,${50 - up * 56})`}><circle cy={-4} r={26} /><path d="M-48,90 Q-46,22 0,22 Q46,22 48,90Z" /></g></g></g>; },
  line: ({ t, o, age }) => { const s = Math.sin(t / 14) * 8, gone = o.gone !== undefined && age >= o.gone * o.dur; return <g>{[-300, 300].map((x) => <g key={x}>{L(`M${x},180 L${x},-60`, '#5a3a26', 16)}</g>)}<path d="M-300,-50 Q0,-10 300,-50" fill="none" stroke="#d8c8b0" strokeWidth={6} />
    {[[-190, '#e8e0d0'], [170, '#c05a48']].map(([x, c]: any, i) => <path key={i} d={`M${x - 50},-38 h100 l${6 + s},120 h-100Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    {!gone && <path d={`M-70,-30 h140 l${10 + s},170 q-70,16 -150,0Z`} fill="#3a78b8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />}</g>; },
  blanket: ({ t }) => { const s = Math.sin(t / 6) * 12; return <g>{P(`M-80,-20 Q0,${-50 + s} 80,-16 L${96 + s},130 Q0,${104 - s} ${-96 + s},134Z`, '#3a78b8', 7)}<path d={`M-72,30 Q0,${8 + s} 80,34 M-82,70 Q0,${50 - s} 90,76`} stroke="#cfe4ff" strokeWidth={8} fill="none" /></g>; },
  bluecape: ({ t }) => { const br = Math.sin(t / 19) * 2; return <g>{P(`M-92,${-150 + br} Q0,${-190 + br} 98,${-146 + br} L150,6 Q0,34 -140,6Z`, '#3a78b8', 7)}<path d="M-104,-80 Q0,-108 116,-76 M-124,-30 Q0,-58 134,-24" stroke="#cfe4ff" strokeWidth={9} fill="none" /></g>; },
  bread: ({ t }) => <g>{P('M-110,20 Q-124,-56 0,-60 Q124,-56 110,20 Q0,46 -110,20Z', '#d8964a', 7)}{[-44, 6, 56].map((x) => <path key={x} d={`M${x - 14},-42 q22,20 24,46`} fill="none" stroke="#f4d090" strokeWidth={11} strokeLinecap="round" />)}{[0, 1, 2].map((i) => { const p = ((t + i * 24) % 70) / 70; return <path key={i} d={`M${-40 + i * 40},${-70 - p * 70} q18,-18 0,-36 q-18,-18 0,-36`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.5 * (1 - p)} strokeLinecap="round" />; })}</g>,
  bowl: ({ t }) => <g>{P('M-70,-18 Q-60,54 0,56 Q60,54 70,-18Z', '#a85a34', 6)}<ellipse cy={-18} rx={70} ry={15} fill="#e8a83a" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => { const p = ((t + i * 20) % 60) / 60; return <path key={i} d={`M${-30 + i * 30},${-34 - p * 50} q14,-14 0,-28 q-14,-14 0,-28`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.55 * (1 - p)} strokeLinecap="round" />; })}</g>,
  spear: () => <g>{L('M-260,0 L220,0', '#8a5a34', 14)}{P('M214,-30 L330,0 L214,30 L232,0Z', '#cfdcea', 6)}</g>,
  cradle: ({ t }) => <g transform={`rotate(${Math.sin(t / 18) * 5})`}>{P('M-110,-60 L110,-60 L90,0 L-90,0Z', '#6a4228', 7)}<path d="M-120,4 Q0,44 120,4" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />{P('M-96,-62 Q0,-110 96,-62Z', '#c8bca8', 6)}<circle cx={-50} cy={-78} r={28} fill="#e8b290" stroke={INK} strokeWidth={5} /><path d="M-62,-78 q8,6 14,0 M-44,-76 q8,6 14,0" stroke={INK} strokeWidth={4} fill="none" /></g>,
  avalanche: ({ t, age, o }) => { const p = clamp(age / (o.dur * 0.7)); const wall = (dx: number, dy: number, k: number, fill: string) => <path d={`M-900,500 L-900,${-520 + dy} ${Array.from({ length: 9 }, (_, i) => { const x = -900 + (i + 1) * 140 + dx, y = -520 + dy + Math.pow(i / 8, 2) * 640 + Math.sin(t / 4 + i * 2 + k) * 16; return `Q${x - 40},${y - 130 - rnd(i + k) * 60} ${x + 40},${y}`; }).join(' ')} Q${520 + dx},330 ${420 + dx},500Z`} fill={fill} stroke="#8aa4d4" strokeWidth={8} strokeLinejoin="round" />;
    return <g transform={`translate(${-420 * (1 - p)},${-420 * (1 - p)})`}>{wall(60, -70, 3, '#b4c8ec')}{wall(0, 40, 7, '#dfe9fc')}{wall(-90, 190, 11, '#f4f8ff')}{Array.from({ length: 46 }, (_, i) => { const q = ((t * 1.7 + i * 23) % 100) / 100; return <circle key={i} cx={-200 + rnd(i) * 520 + q * 260} cy={-330 + rnd(i) * 520 - q * 150 + q * q * 200} r={5 + rnd(i + 5) * 20 * (1 - q)} fill="#eef4ff" opacity={1 - q} />; })}</g>; },
  mouse: ({ t }) => <g transform={`translate(${Math.sin(t / 11) * 5},0)`}><path d="M-40,0 C-90,10 -90,-30 -130,-14" fill="none" stroke="#c89088" strokeWidth={8} strokeLinecap="round" />{P('M-48,4 Q-40,-44 10,-38 Q40,-34 66,-4 Q40,10 -30,10Z', '#8a7a80', 5)}<circle cx={14} cy={-40} r={17} fill="#c89088" stroke={INK} strokeWidth={5} /><circle cx={36} cy={-20} r={5} fill="#fff" /><circle cx={37} cy={-20} r={3} fill={INK} /><circle cx={66} cy={-4} r={6} fill="#e8808a" /><path d="M56,-6 l30,-10 M56,-2 l32,4" stroke="#e8e0e8" strokeWidth={2.5} /></g>,
  carrot: ({ t }) => <g transform={`rotate(${Math.sin(t / 9) * 5})`}>{P('M-26,-52 Q0,-68 26,-52 L6,66 Q0,74 -6,66Z', '#f08a24', 6)}<path d="M-16,-26 h18 M-6,4 h14 M-10,30 h10" stroke="#b85a10" strokeWidth={5} strokeLinecap="round" />{L('M0,-62 q-30,-34 -34,-52 M0,-62 q2,-36 4,-60 M0,-62 q28,-30 36,-48', '#4a9a48', 9)}</g>,
  shell: () => <g>{[[-150, -8, -30], [130, -4, 36], [60, 16, 110], [-70, 22, -120]].map(([x, y, a], i) => <g key={i} transform={`translate(${x},${y}) rotate(${a})`}>{P('M-48,20 Q-42,-30 0,-44 L12,-18 L30,-32 Q48,-4 44,24 Q0,34 -48,20Z', '#4a2a3a', 6)}<path d="M-30,14 q18,-30 40,-40" fill="none" stroke={FIRE} strokeWidth={6} /></g>)}</g>,
};
