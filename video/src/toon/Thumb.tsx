// Thumbnails: dark blue frozen world, hero in full colour with a glowing rim, short white line + one yellow word.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { Item, Place } from './Places';
import { PEOPLE } from './People';
import { Toon } from './Toon';
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
const cold = 'saturate(0.35) brightness(0.62) sepia(0.3) hue-rotate(185deg)';
export const ToonThumb: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill><svg viewBox="0 0 1920 1080">
  <g style={{ filter: cold + ' blur(3px)' }}><Place name="class" f={0} /></g><rect width={1920} height={1080} fill="#0b1e5a" opacity={0.5} />
  <g style={{ filter: 'saturate(0.4) brightness(0.95) sepia(0.35) hue-rotate(180deg) drop-shadow(0 0 16px #3fd0ff)' }}>
    <Toon who="person" fit={PEOPLE.teacher} x={1440} y={1640} s={2.5} mood="shock" turn={-0.5} look={[-0.7, 0]} armR={[120, 160]} armL={[60, 150]} shadow={false} />
    <g transform="translate(1770,480) rotate(20) scale(1.35)"><Item n="paper" f={0} text="F" /></g><g transform="translate(1010,400) rotate(-14) scale(1.2)"><Item n="ball" f={0} /></g>
  </g>
  <g style={{ filter: 'drop-shadow(0 0 7px #ff3df0) drop-shadow(0 0 26px #ff3df0)' }}>
    <Toon who="hero" x={430} y={1700} s={2.7} mood="smug" turn={0.45} look={[0.75, 0]} armL={[14, 6]} armR={[76, 168]} shadow={false} />
    <g transform="translate(900,690)"><circle r={112} fill="#ff3df0" stroke="#fff" strokeWidth={12} /><rect x={-46} y={-58} width={32} height={116} rx={9} fill="#fff" /><rect x={14} y={-58} width={32} height={116} rx={9} fill="#fff" /></g>
  </g>
  <defs><linearGradient id="tb" x2="0" y2="1"><stop offset="0" stopColor="#060818" stopOpacity={0.92} /><stop offset="1" stopColor="#060818" stopOpacity={0} /></linearGradient></defs><rect width={1920} height={330} fill="url(#tb)" />
  <text x={960} y={172} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={176} stroke="#000" strokeWidth={30} strokeLinejoin="round" paintOrder="stroke" fill="#fff">{a} <tspan fill="#ffee1f">{b}</tspan></text>
</svg></AbsoluteFill>;
