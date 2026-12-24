// The people of the story: dark silhouettes with lamp rim light, glowing eyes and a moving mouth. No real likeness.
import React from 'react';
import { C } from './lib';

export type Mood = 'calm' | 'smug' | 'shock' | 'scared' | 'sad' | 'angry' | 'happy' | 'think' | 'sly';
export type Who = 'sculptor' | 'wizard' | 'director' | 'analyst' | 'rookie' | 'writerA' | 'writerB' | 'buyer' | 'staff' | 'geek' | 'dunin';
export type Pose = 'idle' | 'point' | 'hold' | 'reach' | 'facepalm' | 'shrug' | 'think' | 'cheer' | 'write' | 'clutch';
type P = { who: Who; mood?: Mood; pose?: Pose; talk?: number; t: number; look?: number; flip?: boolean; rim?: string; item?: React.ReactNode; id?: number };

const TINT: Record<Who, [string, string]> = { sculptor: ['#171630', '#3b2a22'], wizard: ['#151a38', '#2b2350'], director: ['#10142a', '#1d2440'], analyst: ['#121c34', '#24405a'], rookie: ['#121830', '#1f4a4a'], writerA: ['#151530', '#3a2438'], writerB: ['#111a30', '#203a2c'], buyer: ['#0f1228', '#262040'], staff: ['#1a2140', '#34406a'], geek: ['#141a32', '#33305a'], dunin: ['#181634', '#44284a'] };

/** Head centre is 0,-330; feet-less bust down to y=+260. About 420 wide. */
export const Person: React.FC<P> = ({ who, mood = 'calm', pose = 'idle', talk = 0, t, look = 0, flip, rim = C.rim, item, id = 0 }) => {
  const [dark, cloth] = TINT[who], breathe = Math.sin(t / 17 + id * 2) * 4, blink = (t + id * 37) % 96 < 4;
  const nod = talk * 6 * Math.sin(t / 4), tilt = (mood === 'think' || mood === 'sly' ? 6 : mood === 'sad' ? 9 : 0) + Math.sin(t / 31 + id) * 2.2;
  const wide = mood === 'shock' || mood === 'scared', eh = blink ? 2 : wide ? 26 : mood === 'smug' || mood === 'sly' ? 10 : mood === 'sad' ? 14 : mood === 'angry' ? 13 : 18, ew = wide ? 24 : 21;
  const brow = (s: number) => { const inner = mood === 'angry' ? 12 : mood === 'sad' || mood === 'scared' ? -14 : mood === 'sly' && s > 0 ? -12 : 0, up = wide ? -16 : mood === 'think' && s < 0 ? -12 : 0;
    return <path d={`M${s * 66},${-44 + up} L${s * 18},${-44 + up + inner}`} stroke="#fff2d8" strokeWidth={9} strokeLinecap="round" fill="none" />; };
  const o = Math.max(0, talk);
  const mouth = o > 0.07 ? <g><path d={`M-30,52 Q0,${46} 30,52 Q22,${62 + 38 * o} 0,${64 + 40 * o} Q-22,${62 + 38 * o} -30,52Z`} fill="#3a0a14" stroke="#ffd6a8" strokeWidth={5} strokeLinejoin="round" /><path d={`M-16,${58 + 30 * o} Q0,${50 + 26 * o} 16,${58 + 30 * o} Q0,${66 + 38 * o} -16,${58 + 30 * o}Z`} fill="#c9465a" /></g>
    : wide ? <ellipse cy={66} rx={16} ry={mood === 'shock' ? 24 : 15} fill="#3a0a14" stroke="#ffd6a8" strokeWidth={5} />
    : <path d={mood === 'happy' ? 'M-34,50 Q0,88 34,50Z' : mood === 'smug' || mood === 'sly' ? 'M-28,66 Q6,74 34,48' : mood === 'sad' ? 'M-24,72 Q0,50 24,72' : mood === 'angry' ? 'M-28,70 Q0,52 28,70' : mood === 'think' ? 'M-6,62 L30,56' : 'M-22,62 Q0,68 22,62'} fill={mood === 'happy' ? '#fff2d8' : 'none'} stroke="#ffd6a8" strokeWidth={7} strokeLinecap="round" />;
  const hand = (x: number, y: number, r = 0, finger = false) => <g transform={`translate(${x},${y}) rotate(${r})`}>{finger && <rect x={-9} y={-78} width={18} height={60} rx={9} fill={cloth} stroke={rim} strokeWidth={4} />}<ellipse rx={34} ry={30} fill={cloth} stroke={rim} strokeWidth={4} />{[-18, -4, 10].map((k) => <path key={k} d={`M${k},-28 q6,10 2,22`} stroke={dark} strokeWidth={5} fill="none" />)}</g>;
  const arm = (d: string) => <g><path d={d} fill="none" stroke={rim} strokeWidth={76} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={cloth} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" /></g>;
  const w = Math.sin(t / 7) * 6;
  const arms: Record<Pose, React.ReactNode> = {
    idle: null,
    point: <>{arm(`M130,-90 Q250,-20 ${270 + w},-200`)}{hand(272 + w, -215, 20, true)}</>,
    hold: <>{arm('M-140,-80 Q-210,80 -90,60')}{arm('M140,-80 Q210,80 90,60')}<g transform={`translate(0,${30 + breathe}) rotate(${w / 4})`}>{item}</g>{hand(-92, 68)}{hand(92, 68)}</>,
    reach: <>{arm(`M130,-80 Q250,0 ${350 + w * 3},-90`)}{hand(362 + w * 3, -96, 70)}</>,
    facepalm: <>{arm('M140,-60 Q230,30 60,-250')}{hand(42, -292 + w / 3, -30)}</>,
    shrug: <>{arm(`M-130,-90 Q-240,0 ${-280},${-110 - Math.abs(w) * 3}`)}{arm(`M130,-90 Q240,0 280,${-110 - Math.abs(w) * 3}`)}{hand(-286, -130 - Math.abs(w) * 3, -30)}{hand(286, -130 - Math.abs(w) * 3, 30)}</>,
    think: <>{arm('M140,-60 Q200,80 46,-200')}{hand(34, -212 + w / 3, -10)}</>,
    cheer: <>{arm(`M-130,-90 Q-260,-150 ${-230 + w * 2},-380`)}{arm(`M130,-90 Q260,-150 ${230 - w * 2},-380`)}{hand(-230 + w * 2, -396)}{hand(230 - w * 2, -396)}</>,
    write: <>{arm(`M140,-80 Q250,60 ${80 + w * 4},60`)}<g transform={`translate(${70 + w * 4},44) rotate(35)`}><rect x={-6} y={-70} width={12} height={90} rx={4} fill="#e8c24a" /><path d="M-6,20 L0,38 L6,20Z" fill="#2a1d14" /></g>{hand(84 + w * 4, 62)}</>,
    clutch: <>{arm('M-140,-70 Q-250,-40 -130,-270')}{arm('M140,-70 Q250,-40 130,-270')}{hand(-128 + w / 2, -292, 20)}{hand(128 - w / 2, -292, -20)}</>,
  };
  const hair: Partial<Record<Who, React.ReactNode>> = {
    sculptor: <path d="M-128,-30 Q-160,-150 -40,-162 Q20,-200 80,-150 Q158,-130 128,-24 Q100,-96 40,-98 Q-60,-70 -100,-92Z" fill={cloth} stroke={rim} strokeWidth={5} />,
    wizard: <path d="M-122,-10 q-46,30 -16,78 M122,-10 q46,30 16,78" stroke="#8b86a8" strokeWidth={22} fill="none" strokeLinecap="round" />,
    director: <path d="M-118,-40 Q-120,-150 6,-150 Q126,-150 120,-40 Q96,-112 -30,-96 Q-80,-90 -118,-40Z" fill="#3b4368" stroke={rim} strokeWidth={4} />,
    analyst: <path d="M-120,-36 Q-118,-160 20,-148 Q130,-138 122,-30 Q80,-108 10,-104 L24,-132 Q-60,-96 -120,-36Z" fill="#2c4f66" stroke={rim} strokeWidth={4} />,
    rookie: <g><path d="M-126,-42 Q-130,-184 0,-184 Q130,-184 126,-42 Q0,-76 -126,-42Z" fill="#2c7a6c" stroke={rim} strokeWidth={5} /><path d="M-128,-48 Q0,-90 128,-48 L126,-20 Q0,-60 -126,-20Z" fill="#1f5a50" /><circle cy={-192 + Math.sin(t / 5) * 3} r={22} fill="#e0b04a" /></g>,
    writerA: <g><ellipse cy={-106} rx={176} ry={28} fill={cloth} stroke={rim} strokeWidth={5} /><path d="M-100,-110 Q-96,-204 0,-198 Q96,-204 100,-110Z" fill={cloth} stroke={rim} strokeWidth={5} /></g>,
    writerB: <path d="M-124,-20 Q-150,-170 0,-166 Q150,-170 124,-20 Q96,-110 0,-104 Q-96,-110 -124,-20Z" fill="#2f5a44" stroke={rim} strokeWidth={4} />,
    dunin: <path d="M-118,60 Q-190,-60 -110,-140 Q0,-204 110,-140 Q190,-60 118,60 Q130,-60 60,-96 Q-30,-70 -100,-86 Q-136,-30 -118,60Z" fill="#5a3360" stroke={rim} strokeWidth={4} />,
    geek: <path d="M-120,-40 l18,-90 34,40 20,-78 36,58 30,-72 26,70 44,-46 8,98 Q0,-112 -120,-40Z" fill="#4a4480" stroke={rim} strokeWidth={4} />,
  };
  const glasses = who === 'wizard' || who === 'analyst' || who === 'buyer';
  return <g transform={`scale(${flip ? -1 : 1},1) translate(0,${breathe * 0.5})`}>
    <path d="M-205,270 Q-205,-90 -96,-150 Q0,-196 96,-150 Q205,-90 205,270Z" fill={cloth} stroke={rim} strokeWidth={6} />
    <path d="M-205,270 Q-205,-90 -96,-150 Q-40,-176 0,-176 Q-110,-90 -110,270Z" fill={dark} opacity={0.65} />
    {(who === 'director' || who === 'wizard' || who === 'buyer') && <g><path d="M-56,-168 L0,-60 L56,-168Z" fill="#d9d3c2" /><path d="M-14,-146 L14,-146 L22,-20 L0,4 L-22,-20Z" fill={who === 'wizard' ? '#6a4fb8' : '#8c2f34'} />{who === 'wizard' && [0, 1, 2].map((k) => <path key={k} d={`M-10,${-120 + k * 38} h20 m-10,-8 v16`} stroke="#ffd98a" strokeWidth={4} />)}</g>}
    {who === 'writerB' && <path d="M-90,-160 Q0,-110 90,-160 L96,-118 Q0,-70 -96,-118Z M40,-112 l26,150 46,-10 -30,-150Z" fill="#b5483a" />}
    {who === 'rookie' && <path d="M-40,-160 q-6,90 4,120 M40,-160 q6,90 -4,100" stroke="#e8e0c8" strokeWidth={7} fill="none" />}
    <g transform={`translate(0,${-262 + nod}) rotate(${tilt})`}>
      <rect x={-42} y={80} width={84} height={50} fill={dark} />
      <ellipse rx={122} ry={128} fill={dark} stroke={rim} strokeWidth={6} />
      <path d="M40,-118 A122,128 0 0 1 108,58" fill="none" stroke="#fff0c8" strokeWidth={5} opacity={0.7} />
      {hair[who]}
      {[-1, 1].map((s) => <g key={s}><ellipse cx={s * 42} cy={-6} rx={ew} ry={eh} fill="#fff6dc" />{eh > 4 && <circle cx={s * 42 + look * 9} cy={-4} r={wide ? 6 : 9} fill="#140f1f" />}{brow(s)}</g>)}
      {glasses && <g stroke="#ffd98a" strokeWidth={5} fill="none"><circle cx={-42} cy={-6} r={34} /><circle cx={42} cy={-6} r={34} /><path d="M-8,-6 h16 M-76,-10 l-40,-8 M76,-10 l40,-8" /></g>}
      {who === 'sculptor' && <path d="M-74,46 Q-70,140 0,146 Q70,140 74,46 Q40,30 0,42 Q-40,30 -74,46Z" fill="#6e6a80" opacity={0.85} />}
      {mouth}
      {mood === 'scared' && [0, 1].map((i) => { const p = ((t + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? 140 : -140},${-60 + p * 90})`} d="M0,-20 C12,0 14,8 14,14 A14,14 0 1 1 -14,14 C-14,8 -12,0 0,-20Z" fill="#9fe6ff" opacity={1 - p * p} />; })}
    </g>
    {arms[pose]}
  </g>;
};
