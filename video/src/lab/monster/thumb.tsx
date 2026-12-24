// The thumbnail: a frame of the film. An old man on a broken pier, one hand raised to knock; the Kraken fills the right two thirds.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Anton';
import { AMBER, INK, Glow, Rain, Fog, rnd } from './fx';
import { Kraken, LoneArm } from './kraken';
import { Man } from './folk';
import { Night, Water, Pier, LampPost } from './sets';
const HEAVY = loadFont('normal', { subsets: ['latin'], weights: ['400'] }).fontFamily;

export const Thumb: React.FC<any> = ({ words = 'YEAR 12', k = {}, man = {}, v = 0 }) => {
  const t = k.t ?? 30, ks = k.s ?? 2.75, kx = k.x ?? 1360, ky = k.y ?? 680, wy = 900;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <Night t={t} uid="tn" hor={640} storm={v === 1 ? 1 : 0} />
    <path d="M-100,640 Q200,540 520,640Z" fill="#071520" />
    {Array.from({ length: 16 }, (_, i) => <g key={i}><Glow id={`tl${i}`} x={40 + i * 42 + rnd(i) * 20} y={622 - rnd(i + 3) * 40} r={26} o={0.9} /><rect x={36 + i * 42 + rnd(i) * 20} y={616 - rnd(i + 3) * 40} width={10} height={12} fill="#ffcf7e" /></g>)}
    <Water t={t} uid="tw" y={640} />
    <Fog id="tf1" t={t} y={650} o={0.5} h={110} />
    <Glow id="tkg" x={kx} y={ky - 120} r={900} o={0.55} />
    <clipPath id="tclip"><rect x={-100} y={-200} width={2200} height={wy + 200} /></clipPath>
    <g clipPath="url(#tclip)"><g transform={`translate(${kx},${ky}) rotate(-7) scale(${ks})`}>
      <Kraken uid="tk" t={t} age={1} scar={1} glow={1} mood="still" look={[-1, 0.05]} dil={0.3} curl={0.9} spread={1.05}
        reach={[{ i: 7, to: [190, -150], bow: 160 }]} />
    </g></g>
    <g clipPath="url(#tclip)"><LoneArm uid="ta" a={[1000, 1010]} b={[k.tipx ?? 575, k.tipy ?? 505]} w={230} bow={230} t={t} glow={1} flip /></g>
    {Array.from({ length: 34 }, (_, i) => { const w = 50 + rnd(i) * 180, x = kx - 560 + rnd(i + 3) * 1100, y = wy + 4 + rnd(i + 7) * 210; return <path key={i} d={`M${x},${y} h${w}`} stroke={i % 3 ? AMBER : '#7fd0c6'} strokeWidth={5} strokeLinecap="round" opacity={0.6 * (1 - (y - wy) / 260)} />; })}
    <path d={`M${kx - 520},${wy} q120,-22 260,0 t260,0 t260,0 t240,0`} fill="none" stroke="#bff6f0" strokeWidth={6} opacity={0.8} />
    <Fog id="tf2" t={t + 90} y={880} o={0.35} h={80} />
    <Pier x0={-200} x1={man.pier ?? 520} y={890} h={400} broken rail={false} />
    <g transform={`translate(${man.x ?? 285},864) scale(${man.s ?? 1.18})`}><Man who="youold" t={4} hand={man.hand ?? [140, -325]} fist mood="shock" lean={4} /></g>
    <LampPost x={70} y={866} t={t} uid="tlp" h={250} />
    <Rain t={t} n={110} o={0.28} />
    <radialGradient id="tv" r="0.75"><stop offset="0.6" stopColor="#01060c" stopOpacity={0} /><stop offset="1" stopColor="#01060c" stopOpacity={0.7} /></radialGradient>
    <rect width={1920} height={1080} fill="url(#tv)" />
    <text x={62} y={250} fontFamily={HEAVY} fontSize={words.length > 8 ? 190 : 236} fill="#fff" stroke={INK} strokeWidth={24} paintOrder="stroke" strokeLinejoin="round">{words}</text>
  </svg></AbsoluteFill>;
};
