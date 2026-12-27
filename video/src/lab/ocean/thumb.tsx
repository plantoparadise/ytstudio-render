// The thumbnail is the first shot of the film: the night you walk out of the sea, and what is rising behind you.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Anton';
import { Glow } from '../monster/fx';
import { Person, INK } from './people';
import { Beach, Pier, Room } from './sets';
import { Lamp } from './lamp';
import { PROPS } from './props';

const HEAVY = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;
const Words: React.FC<{ s: string; x: number; y: number; size?: number; c?: string; rot?: number }> = ({ s, x, y, size = 200, c = '#fff', rot = -4 }) => <g transform={`translate(${x},${y}) rotate(${rot})`}>{s.split('|').map((l, i) => <text key={i} y={i * size * 1.02} fontFamily={HEAVY} fontSize={size} fill={c} stroke={INK} strokeWidth={30} paintOrder="stroke" strokeLinejoin="round">{l}</text>)}</g>;

export const Thumb: React.FC<any> = ({ v = 0, words = 'BEHIND|YOU!' }) => {
  const t = 40;
  if (v === 1) return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Room t={t} f={0} dur={1} uid="r" o={{ sea: 0.9, eye: 1 }} px={0} />
    <g transform="translate(350,470) scale(2.0)"><Lamp t={t} uid="tl1" look={[0.7, 0.3]} mood="angry" ribbons={5} /></g>
    <g transform="translate(1300,1320) scale(1.9)"><Person who="junie" t={t} mood="scared" look={[-0.9, -0.2]} lh={[-70, -250]} rh={[30, -220]} holdL={<g transform="translate(46,50) scale(0.62)"><PROPS.jar t={t} f={0} u={0} dur={1} uid="tj" o={{}} talk={0} /></g>} shadow={0} rim="#e6a8ff" /></g>
    <Words s={words} x={1180} y={210} /></svg></AbsoluteFill>;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Beach t={t} f={0} dur={1} uid="tb" o={{ time: 'storm', hor: 700, shore: 900, town: false, glowX: 1300, behind: <g>
      <Glow id="tbg" x={1310} y={360} r={1000} c="#ff5ab0" o={0.9} />
      <g transform="translate(1340,520) scale(1.75)"><Lamp t={t} uid="tl" look={[-0.75, 0.55]} mood="angry" ribbons={9} reach={[[-190, -90], [330, 250]]} /></g>
      <path d="M-100,720 Q300,690 560,740 Q800,790 1150,720 Q1500,640 2050,720 V960 H-100Z" fill="#1c1248" />
      <path d="M-100,720 Q300,690 560,740 Q800,790 1150,720 Q1500,640 2050,720" fill="none" stroke="#ffd8f6" strokeWidth={14} />
    </g> }} px={0} />
    <rect width={1920} height={1080} fill="#0a0420" opacity={0.12} />
    {/* you, walking out of the water, not yet knowing */}
    <g transform="translate(1160,1300) scale(1.38)" style={{ filter: 'brightness(0.82)' }}><Person who="you" t={t} pale={1} wet mood="calm" look={[-0.8, 0.1]} rim="#ff9ad8" shadow={0} /></g>
    {/* your sister, grown, screaming */}
    <g transform="translate(360,1640) scale(2.35)" style={{ filter: 'brightness(0.95) contrast(1.08)' }}><Person who="junie" t={t + 9} mood="scared" look={[0.85, -0.5]} talk={1} rim="#ffb060" lh={[-44, -322]} rh={[182, -385]} shadow={0} /></g>
    <Glow id="tbf" x={-40} y={900} r={620} c="#ff9a30" o={0.6} />
    <Words s={words} x={50} y={245} size={200} /></svg></AbsoluteFill>;
};
export { Pier };
