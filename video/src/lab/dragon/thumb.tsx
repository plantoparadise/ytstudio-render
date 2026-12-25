// The thumbnail and the first frame: she curls out of the dark around you; you stand in front of HER with open arms against torches and spears.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Anton';
import { Glow } from '../monster/fx';
import { Head, Tube, Wing, INK, FIRE } from './art';
import { Kid, Folk, Flame } from './people';
import { SETS, Snow } from './sets';

const HEAVY = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;

/** the whole scene in world coordinates, also used by the film's first shot */
export const Standoff: React.FC<{ t: number; uid: string; glow?: number; jaw?: number; mobdx?: number; talk?: number; mood?: 'angry' | 'shock' | 'proud' }> = ({ t, uid, glow = 0.75, jaw = 0.4, mobdx = 0, talk = 0.7, mood = 'angry' }) => {
  const br = Math.sin(t / 25) * 8;
  return <g>
    <g transform="translate(1500,520) scale(-1.7,1.7)"><Wing uid={uid + 'w'} spread={0.9} glow={glow * 0.6} t={t} far /></g>
    <ellipse cx={1750} cy={300} rx={800} ry={600} fill={`url(#${uid}dk)`} /><radialGradient id={uid + 'dk'}><stop offset="0.3" stopColor="#0a0510" stopOpacity={0.85} /><stop offset="1" stopColor="#0a0510" stopOpacity={0} /></radialGradient>
    {/* her neck comes over the top, her tail closes the circle behind you */}
    <Tube uid={uid + 't'} a={[2100, 960]} b={[1500, 1100]} c={[700, 990]} d={[290, 780]} w0={330} w1={50} glow={glow} t={t} belly={-1} n={22} />
    <Tube uid={uid + 'n'} a={[2180, 1000]} b={[2260, -60]} c={[1760, -90 + br]} d={[1520, 150 + br]} w0={520} w1={270} glow={glow} t={t} belly={-1} n={20} />
    <g transform={`translate(1640,${190 + br}) scale(-1.95,1.95) rotate(17)`}><Head uid={uid + 'h'} t={t} glow={glow} jaw={jaw} mood="angry" slit={0.12} look={[0.6, 0.3]} smoke={1} /></g>
    <Glow id={uid + 'rim'} x={820} y={760} r={480} c="#ffc070" o={0.75} />
    <g transform="translate(850,1050) scale(-1.82,1.82)"><Kid age={16} t={t} mood={mood} talk={talk} open rim /></g>
    <g transform={`translate(${mobdx},0)`}>
      {[[-60, 1250, 1.55, 'a', 'torch', 0], [150, 1330, 1.45, 'b', 'spear', 1], [330, 1430, 1.4, 'c', 'spear', 2]].map(([x, y, s, who, hold, i]: any) => <g key={i} transform={`translate(${x},${y}) scale(${s})`}><Folk uid={uid + 'm' + i} who={who} t={t + i * 17} hold={hold} aim={0.8} sil={i !== 2} mood="shock" /></g>)}
      <path d="M-200,830 L400,690 M-200,1040 L440,950" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d="M-200,830 L400,690 M-200,1040 L440,950" stroke="#6a3a22" strokeWidth={12} strokeLinecap="round" />
      <path d="M382,664 L510,664 L404,720Z M424,922 L552,934 L436,982Z" fill="#ffd9a8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M40,1100 L96,620" stroke={INK} strokeWidth={30} strokeLinecap="round" /><Flame x={98} y={600} s={2} t={t} uid={uid + 'fx'} glow={1} />
    </g>
  </g>;
};

export const Thumb: React.FC<any> = ({ words = 'NOT HER.' }) => {
  const Set = SETS.stand;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Set t={40} uid="tS" o={{ fx: 120 }} px={0} />
    <Standoff t={40} uid="th" glow={0.9} jaw={0.45} />
    <Snow t={40} n={50} o={0.7} />
    <radialGradient id="tv" r="0.75"><stop offset="0.62" stopColor="#05020a" stopOpacity={0} /><stop offset="1" stopColor="#05020a" stopOpacity={0.7} /></radialGradient>
    <rect width={1920} height={1080} fill="url(#tv)" />
    <text x={54} y={256} fontFamily={HEAVY} fontSize={250} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke" strokeLinejoin="round">{words}</text>
  </svg></AbsoluteFill>;
};
