// The thumbnail is the first shot of the film: Tuesday, a nine-year-old, a drawing of an old woman, "my daughter".
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Anton';
import { Glow } from '../monster/fx';
import { Person, Holding, INK } from './people';
import { SETS, Portrait } from './sets';

const HEAVY = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;

export const Thumb: React.FC<any> = ({ words = 'MY DAUGHTER.', t = 40 }) => {
  const K = SETS.kitchen;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <K t={t} f={30} dur={90} uid="thk" o={{ dim: 0.72 }} px={0} />
    <Glow id="thg" x={1400} y={720} r={900} c="#ff9a30" o={0.75} />
    <g transform="translate(560,1700) scale(3.35)"><Person who="you" age="kid" t={t} uid="thy" mood="cry" look={[0.12, 0.05]} tear={1} rim="#ffb04a" shadow={0} pose="behind" head={-5} /></g>
    {/* the child's own arms reach out to the drawing */}
    {['M740,1000 Q900,1210 1140,930', 'M790,1150 Q1300,1310 1690,975'].map((d) => <g key={d} fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={106} /><path d={d} stroke="#e5a624" strokeWidth={82} /></g>)}
    <g transform="translate(1420,640) rotate(5) scale(2.25)">
      <Portrait uid="thp" k={1} />
    </g>
    <g transform="translate(1420,640) rotate(5) scale(2.25)">{[-1, 1].map((k) => <Holding key={k} x={k * 122} y={92} s={k as 1} skin="#c98a62" />)}</g>
    <text x={1880} y={180} textAnchor="end" fontFamily={HEAVY} fontSize={170} fill="#ffe14a" stroke={INK} strokeWidth={28} paintOrder="stroke" strokeLinejoin="round">{words}</text>
  </svg></AbsoluteFill>;
};
