// Channel art: avatar (1024x1024, shown as a circle) and banner (2560x1440, phones only show the middle 1546x423).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { PEOPLE } from './People';
import { Item, Place } from './Places';
import { Limb, Mood, Toon } from './Toon';
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
const cold = 'saturate(0.35) brightness(0.62) sepia(0.3) hue-rotate(185deg)';

export const Avatar: React.FC = () => <AbsoluteFill><svg viewBox="0 0 1024 1024">
  <defs><radialGradient id="av" cx="0.5" cy="0.42" r="0.7"><stop offset="0" stopColor="#ffe14a" /><stop offset="0.6" stopColor="#ffb31f" /><stop offset="1" stopColor="#f0701a" /></radialGradient></defs>
  <rect width={1024} height={1024} fill="url(#av)" />
  {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,0 L-70,-900 L70,-900Z" transform={`translate(512,470) rotate(${i * 30})`} fill="#fff" opacity={0.13} />)}
  <g style={{ filter: 'drop-shadow(0 10px 0 rgba(90,20,0,0.35))' }}><Toon who="hero" x={512} y={1580} s={2.85} mood="smug" turn={0.22} look={[0.35, 0]} shadow={false} /></g>
</svg></AbsoluteFill>;

export const Banner: React.FC = () => {
  const cast: [string, number, number, Mood, number, Limb][] = [['cop', 250, 0.98, 'shock', 0.4, [14, 6]], ['teacher', 560, 0.98, 'shock', 0.5, [120, 160]], ['bully', 1980, 0.92, 'shock', -0.5, [128, 165]], ['mom', 2270, 0.98, 'scared', -0.4, [14, 6]], ['shopkeeper', 2490, 0.98, 'shock', -0.4, [14, 6]], ['mayor', 60, 0.98, 'scared', 0.4, [14, 6]]];
  return <AbsoluteFill><svg viewBox="0 0 2560 1440">
    <g style={{ filter: cold }} transform="translate(0,60) scale(1.34)"><Place name="street" f={0} /></g><rect width={2560} height={1440} fill="#0b1e5a" opacity={0.45} />
    <g style={{ filter: 'saturate(0.4) brightness(0.95) sepia(0.35) hue-rotate(180deg) drop-shadow(0 0 10px #3fd0ff)' }}>
      <g transform="translate(330,420) scale(1.7)"><Item n="pigeon" f={0} /></g><g transform="translate(2150,430) scale(1.3)"><Item n="drop" f={0} /></g>
      {cast.map(([n, x, s, m, t, a]) => <Toon key={n} who="person" fit={PEOPLE[n]} x={x} y={1130} s={s * 1.15} mood={m} turn={t} armL={a} armR={a} />)}
    </g>
    <g style={{ filter: 'drop-shadow(0 0 6px #ff3df0) drop-shadow(0 0 20px #ff3df0)' }}>
      <Toon who="hero" x={775} y={1088} s={1.05} mood="smug" turn={0.35} look={[0.6, 0]} armL={[38, -34]} armR={[62, 160]} />
      <Toon who="farmer" x={1745} y={1082} s={0.98} mood="shock" turn={-0.45} look={[-0.6, 0]} armL={[128, 165]} armR={[128, 165]} />
    </g>
    <g fontFamily="Fredoka, Arial" fontWeight={700} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke="#000">
      <text x={1255} y={655} fontSize={156} strokeWidth={30} fill="#fff" letterSpacing={6}>HUSSLY</text>
      <text x={1255} y={748} fontSize={70} strokeWidth={20} fill="#ffee1f">WHAT IF YOU...?</text>
    </g>
    <g transform="translate(1255,848)" style={{ filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.45))' }}>
      <rect x={-285} y={-58} width={570} height={116} rx={58} fill="#ff1f2d" stroke="#fff" strokeWidth={9} />
      <text x={-42} y={24} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={68} fill="#fff" letterSpacing={2}>SUBSCRIBE</text>
      <g transform="translate(220,0) rotate(12)" stroke="#15131a" strokeWidth={5} strokeLinejoin="round"><circle cy={31} r={10} fill="#ffcf3d" /><path d="M-33,24 Q-23,14 -23,-8 Q-23,-34 0,-36 Q23,-34 23,-8 Q23,14 33,24Z" fill="#ffcf3d" /><circle cy={-39} r={6} fill="#ffcf3d" /></g>
      <path d="M264,-34 q14,16 10,36 M172,-46 q-14,10 -16,28" stroke="#ffee1f" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  </svg></AbsoluteFill>;
};
