// Thumbnail: the second the door shuts. v picks one of the three tried pairs.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Char, HEAD, INK, Txt } from './kit';
import { Prop } from './props';
import { Lake, Isle } from './sets';
import { NightMap } from './maps';

const Shout: React.FC<{ x: number; y: number; s: number; r?: number; lines: string[] }> = ({ x, y, s, r = -5, lines }) => <g transform={`translate(${x},${y}) rotate(${r})`}>{lines.map((l, i) => <g key={l}><g transform={`translate(10,${i * s * 0.98 + 12})`}><Txt s={s} font={HEAD} c="#000" o="#000" w={s * 0.24}>{l}</Txt></g><g transform={`translate(0,${i * s * 0.98})`}><Txt s={s} font={HEAD} c="#ffe22e" w={s * 0.2}>{l}</Txt></g></g>)}</g>;

/** v 4: one glance, one question. */
const Why: React.FC = () => <AbsoluteFill><svg viewBox="0 0 1920 1080"><NightMap f={0} t={10} dur={100} cam={[-95.42, 49.135, 0.88]} />
  <Txt x={520} y={185} s={165} font={HEAD} c="#fff" o="#0b0713" w={42}>WHY IS</Txt><Txt x={520} y={355} s={165} font={HEAD} c="#ffe22e" o="#0b0713" w={42}>THIS U.S.?</Txt>
  <radialGradient id="vg4" r="0.75"><stop offset="0.6" stopOpacity={0} /><stop offset="1" stopOpacity={0.55} /></radialGradient><rect width={1920} height={1080} fill="url(#vg4)" /></svg></AbsoluteFill>;

export const Thumb: React.FC<any> = ({ words = 'LET ME THROUGH!', v = 1 }) => { if (v === 4) return <Why />; const [a, ...b] = String(words).split(' ');
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    {v === 3 ? <Isle t={20} f={20} sky="dusk" /> : <Lake t={20} f={20} sky="night" thin={v === 2} />}
    <radialGradient id="hot"><stop offset="0" stopColor="#ff9a2e" stopOpacity={0.95} /><stop offset="0.55" stopColor="#ff4a1f" stopOpacity={0.45} /><stop offset="1" stopColor="#ff4a1f" stopOpacity={0} /></radialGradient>
    {v === 1 && <><ellipse cx={1500} cy={620} rx={760} ry={680} fill="url(#hot)" />
      <Char who="angle" x={450} y={1370} s={3.05} mood="scared" talk={1} pose="up" tears t={14} />
      <Char who="can" x={1500} y={1140} s={1.75} mood="angry" pose="pointl" look={[-0.9, 0.2]} t={40} noShadow />
      <g transform="translate(915,1110) scale(1.5)"><g transform="translate(-5,0) rotate(-3)">
        <rect x={-34} y={-590} width={68} height={600} rx={14} fill="#dfe4ef" stroke={INK} strokeWidth={10} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-30,${-560 + i * 100} l60,-30 v46 l-60,30Z`} fill="#e3263a" />)}
        <g transform="translate(0,-640) scale(1.35)"><path d="M-30,-72 H30 L72,-30 V30 L30,72 H-30 L-72,30 V-30Z" fill="#e3263a" stroke="#fff" strokeWidth={10} /><Txt y={16} s={44} w={2} font={HEAD}>STOP</Txt></g></g></g>
      <Shout x={1280} y={190} s={162} lines={[a, b.join(' ')]} /></>}
    {v === 2 && <><ellipse cx={420} cy={700} rx={760} ry={520} fill="url(#hot)" />
      <g transform="translate(1270,930) rotate(14) scale(1.9)"><Prop n="truck" t={8} f={8} k={60} dir={1} /></g>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M1270,950 l${[-620, -300, 80, 460, 640][i] * 0.5},${[40, 90, 130, 80, -10][i]} l${[-620, -300, 80, 460, 640][i] * 0.4},${[-20, 50, 40, 60, 40][i]}`} fill="none" stroke="#06152e" strokeWidth={22} />)}
      <Char who="angle" x={430} y={1200} s={3} mood="shock" talk={1} pose="up" t={14} /><Shout x={1260} y={260} s={190} lines={['DON’T', 'STOP!']} /></>}
    {v === 3 && <><ellipse cx={1500} cy={700} rx={700} ry={560} fill="url(#hot)" />
      <Char who="usa" x={520} y={1100} s={2} mood="angry" pose="hold" item="gun" look={[0.9, 0.2]} t={14} />
      <g transform="translate(1500,990) scale(3.1)"><Prop n="pig" t={4} f={4} k={60} dir={-1} /></g>
      <Shout x={1300} y={210} s={180} lines={['NOT THE', 'PIG!']} /></>}
  </svg></AbsoluteFill>; };
