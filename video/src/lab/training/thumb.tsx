// The thumbnail is the first shot of the film: breakfast, and the spoon has just gone through the world.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Anton';
import { Glow } from '../monster/fx';
import { Person, INK } from './people';
import { SETS } from './sets';
import { PROPS, SpoonShape } from './props';

const HEAVY = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;
const P = PROPS;

export const Thumb: React.FC<any> = ({ words = 'oops.', t = 40 }) => {
  const K = SETS.kitchen;
  const pp = (o: any = {}) => ({ t, f: 30, u: 0.5, dur: 90, uid: 'th' + (o.k ?? ''), o, talk: 0 });
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <K t={t} f={30} dur={90} uid="thk" o={{ sky: 'night', dim: 0.74, cup: 0 }} px={0} />
    {/* hot light from the hole */}
    <Glow id="thfire" x={1270} y={960} r={900} c="#ff7a1a" o={0.85} />
    <g transform="translate(960,1270) scale(1.75)"><Person who="hero" build="big" t={t} mood="scared" look={[0.55, 0.85]} lh={[-215, -262]} rh={[205, -372]} rim="#ffb04a" shadow={0} sweat={1} head={6} /></g>
    <g transform="translate(280,1150) scale(1.75)"><Person who="gramps" build="gramps" t={t + 10} mood="shock" look={[0.9, 0.5]} lh={[-110, -270]} rh={[105, -265]} rim="#ffb04a" shadow={0} old /></g>
    {/* table seen a little from above */}
    <path d="M-100,800 H2020 L2120,930 H-200Z" fill="#8a5030" stroke={INK} strokeWidth={8} />
    <path d="M-200,930 H2120 V1100 H-200Z" fill="#4a2616" stroke={INK} strokeWidth={8} />
    <path d="M-100,806 H2020" stroke="#e8a060" strokeWidth={8} />
    <g transform="translate(1420,900) scale(1.3)"><P.crater {...pp({ r: 200 })} /></g>
    
    {/* the spoon's way down: from his empty fingers straight into the world */}
    <g stroke="#fff4d8" strokeLinecap="round" fill="none">{[[-30, 10, 8], [6, 18, 12], [42, 12, 7]].map(([dx, w, o]) => <path key={dx} d={`M${1322 + dx},${676 + Math.abs(dx) * 0.4} L${1418 + dx * 0.5},${848}`} strokeWidth={w} opacity={0.4 + o / 25} />)}</g>
    <g transform="translate(1424,858) rotate(-28) scale(1.25)"><SpoonShape /></g>
    <ellipse cx={1420} cy={912} rx={120} ry={30} fill="#ffc24a" /><ellipse cx={1420} cy={914} rx={62} ry={15} fill="#fff4c8" />
    <g transform="translate(640,868) scale(1.05)"><P.mug {...pp({})} /></g>
    <text x={70} y={210} fontFamily={HEAVY} fontSize={190} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke" strokeLinejoin="round">{words}</text>
  </svg></AbsoluteFill>;
};
