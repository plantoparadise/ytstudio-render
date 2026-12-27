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

export const Thumb: React.FC<any> = ({ v = 0, words = "DON'T|TURN AROUND" }) => {
  const t = 40;
  if (v === 1) return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Room t={t} f={0} dur={1} uid="r" o={{ sea: 0.9, eye: 1 }} px={0} />
    <g transform="translate(350,470) scale(2.0)"><Lamp t={t} uid="tl1" look={[0.7, 0.3]} mood="angry" ribbons={5} /></g>
    <g transform="translate(1300,1320) scale(1.9)"><Person who="junie" t={t} mood="scared" look={[-0.9, -0.2]} lh={[-70, -250]} rh={[30, -220]} holdL={<g transform="translate(46,50) scale(0.62)"><PROPS.jar t={t} f={0} u={0} dur={1} uid="tj" o={{}} talk={0} /></g>} shadow={0} rim="#e6a8ff" /></g>
    <Words s={words} x={1180} y={210} /></svg></AbsoluteFill>;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Beach t={t} f={0} dur={1} uid="tb" o={{ time: 'storm', hor: 720, shore: 930, town: false, glowX: 1250, behind: <g>
      <Glow id="tbg" x={1250} y={420} r={1000} c="#ff3a70" o={0.85} />
      <g transform="translate(1240,470) scale(1.22)"><Lamp t={t} uid="tl" look={[-0.35, 0.95]} mood="angry" ribbons={11} reach={[[-400, -130], [450, -110]]} /></g>
      <path d="M-100,730 Q300,690 560,750 Q800,800 1150,730 Q1500,650 2050,730 V980 H-100Z" fill="#160e3a" />
      <path d="M-100,730 Q300,690 560,750 Q800,800 1150,730 Q1500,650 2050,730" fill="none" stroke="#ffd8f6" strokeWidth={14} />
    </g> }} px={0} />
    <rect width={1920} height={1080} fill="#06021a" opacity={0.2} />
    {/* you, walking out of the water, not yet knowing */}
    <g transform="translate(1250,1345) scale(1.34)"><Person who="you" t={t} pale={1} wet mood="calm" look={[-0.7, 0]} rim="#ff7ab8" shadow={0} /></g>
    {/* your sister, grown, seeing it */}
    <g transform="translate(400,1780) scale(2.75)"><Person who="junie" t={t + 9} mood="shock" look={[0.85, -0.6]} talk={0} rim="#ff8a50" lh={[-78, -392]} rh={[80, -398]} shadow={0} /></g>
    <Glow id="tbf" x={-60} y={880} r={640} c="#ff7a20" o={0.5} />
    <Words s={words} x={50} y={205} size={165} /></svg></AbsoluteFill>;
};
export { Pier };
