// Step 1 stills: character sheet, one story scene, one close-up.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Mood, Toon } from './Toon';
import { PEOPLE, random } from './People';
import { World } from './World';
const INK = '#15131a';

const Pitchfork = () => <g transform="rotate(-4)" fill="none" strokeLinecap="round"><path d="M0,205 V-120" stroke={INK} strokeWidth={17} /><path d="M0,205 V-120" stroke="#a8713c" strokeWidth={8} />
  {[14, 6].map((w, i) => <path key={w} d="M-30,-182 V-140 Q-30,-120 0,-120 Q30,-120 30,-140 V-182 M0,-120 V-188" stroke={i ? '#c4ccd8' : INK} strokeWidth={w} />)}</g>;
const Rod = () => <g fill="none" strokeLinecap="round"><path d="M-30,24 L190,-170" stroke={INK} strokeWidth={14} /><path d="M-30,24 L190,-170" stroke="#c98a4b" strokeWidth={6} /><path d="M190,-170 Q240,0 236,262" stroke="#fff" strokeWidth={3} /></g>;

const Sheet = () => {
  const row = (who: 'hussly' | 'farmer', y: number, m: Mood[]) => m.map((mood, i) => <g key={mood}>
    <clipPath id={who + i}><rect x={900 + i * 248} y={y} width={226} height={330} rx={22} /></clipPath>
    <rect x={900 + i * 248} y={y} width={226} height={330} rx={22} fill={who === 'hussly' ? ['#ffb43d', '#54c6b4', '#f0705c', '#7f8cf0'][i] : ['#7ccf6b', '#5cb7ee', '#f5a03f', '#a48be8'][i]} />
    <g clipPath={`url(#${who + i})`}><Toon who={who} x={1013 + i * 248} y={y + 440} s={0.68} mood={mood} turn={[0, 0.5, 0, -0.6][i]} look={[[0, 0], [0.5, 0], [0, 0], [-0.6, 0.2]][i] as [number, number]} shadow={false} /></g>
  </g>);
  return <><rect width={1920} height={1080} fill="#f4e6cb" /><path d="M0,850 H860 V1080 H0Z" fill="#e5cfa6" /><rect x={860} width={1060} height={1080} fill="#fff7e6" />
    <Toon who="hussly" x={235} y={945} s={1.36} mood="chill" turn={0.25} look={[0.4, 0]} armR={[16, 8]} armL={[38, -34]} />
    <Toon who="farmer" x={655} y={945} s={1.32} mood="happy" turn={-0.25} look={[-0.4, 0]} armL={[62, 150]} armR={[16, 8]} holdL={<Pitchfork />} />
    {row('hussly', 165, ['neutral', 'smug', 'shock', 'angry'])}{row('farmer', 585, ['happy', 'scared', 'shock', 'sad'])}</>;
};

const tower = (x: number, w: number, top: number, c: string, lit: string) => <g key={x}>
  <rect x={x} y={top} width={w} height={760 - top} fill={c} /><rect x={x + w * 0.72} y={top} width={w * 0.28} height={760 - top} fill="#1d1546" opacity={0.2} />
  {Array.from({ length: Math.floor((640 - top) / 52) * 4 }, (_, i) => <rect key={i} x={x + 16 + (i % 4) * ((w - 28) / 4)} y={top + 24 + Math.floor(i / 4) * 52} width={(w - 28) / 4 - 12} height={28} fill={(i * 7 + x) % 5 < 2 ? lit : '#35306a'} opacity={0.75} />)}</g>;
const Flood = () => <>
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop offset="0" stopColor="#3b3c86" /><stop offset="0.55" stopColor="#f0776a" /><stop offset="1" stopColor="#ffd07a" /></linearGradient>
    <linearGradient id="sea" x2="0" y2="1"><stop offset="0" stopColor="#f3a071" /><stop offset="0.25" stopColor="#3f8fa6" /><stop offset="1" stopColor="#143a63" /></linearGradient>
  </defs>
  <rect width={1920} height={1080} fill="url(#sky)" /><circle cx={1010} cy={560} r={130} fill="#ffe9a8" /><circle cx={1010} cy={560} r={210} fill="#ffe9a8" opacity={0.2} />
  {[[260, 170, 1], [1500, 120, 1.3], [880, 230, 0.7]].map(([x, y, s], i) => <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M-150,30 Q-150,-10 -95,-8 Q-70,-58 -10,-40 Q40,-70 75,-22 Q140,-26 150,30Z" fill="#ffc9b0" opacity={0.6} />)}
  <g opacity={0.6}>{tower(60, 120, 430, '#8b5a94', '#ffd98a')}{tower(640, 110, 470, '#8b5a94', '#ffd98a')}{tower(1190, 130, 400, '#8b5a94', '#ffd98a')}{tower(1760, 130, 450, '#8b5a94', '#ffd98a')}</g>
  {tower(230, 190, 300, '#5c4a8a', '#ffe08a')}{tower(1400, 230, 250, '#5c4a8a', '#ffe08a')}{tower(470, 130, 520, '#6b5497', '#ffe08a')}
  <rect y={690} width={1920} height={390} fill="url(#sea)" />
  {Array.from({ length: 34 }, (_, i) => { const x = (i * 331) % 1920, y = 705 + ((i * 47) % 190), w = 30 + (y - 700) * 0.4; return <path key={i} d={`M${x},${y} q${w / 2},-9 ${w},0`} stroke="#fff" strokeWidth={4} opacity={0.35} fill="none" strokeLinecap="round" />; })}
  <path d="M1490,800 Q1520,720 1572,706 Q1560,760 1590,800Z" fill="#4a5a75" stroke={INK} strokeWidth={5} /><path d="M1450,803 q90,-16 180,0" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
  <path d="M0,905 L1290,880 L1370,1080 H0Z" fill="#b98d78" stroke={INK} strokeWidth={6} /><path d="M0,905 L1290,880 L1300,908 L0,936Z" fill="#dcb196" stroke={INK} strokeWidth={5} />
  <path d="M200,936 L150,1080 M560,928 L540,1080 M920,920 L940,1080 M0,1010 H1340" stroke="#8b6153" strokeWidth={4} opacity={0.6} />
  <g stroke={INK} strokeWidth={5}><rect x={90} y={760} width={170} height={200} fill="#93a0b4" /><rect x={74} y={738} width={202} height={30} fill="#b9c4d3" /><path d="M112,800 H238 M112,828 H238 M112,856 H238" /></g>
</>;
const Vig = () => <><defs><radialGradient id="v" r="0.75"><stop offset="0.6" stopOpacity={0} /><stop offset="1" stopColor="#1a0a2a" stopOpacity={0.45} /></radialGradient></defs><rect width={1920} height={1080} fill="url(#v)" /></>;

export const ToonDemo: React.FC<{ view: string }> = ({ view }) => <AbsoluteFill><svg viewBox="0 0 1920 1080">
  {view === 'sheet' && <Sheet />}
  {view === 'cast' && <><rect width={1920} height={1080} fill="#cfe9f5" /><path d="M0,470 H1920 V1080 H0Z" fill="#f4e2bd" /><path d="M0,1010 H1920 V1080 H0Z" fill="#dcc08d" />
    {['hero', 'farmer', ...Object.keys(PEOPLE)].map((n, i) => { const x = 170 + (i % 6) * 316, y = i < 6 ? 480 : 990, kid = ['hero', 'friend', 'bully', 'girl'].includes(n) ? 0.8 : n === 'sister' ? 0.64 : 0.9; return <g key={n}>
      <Toon who={n === 'hero' || n === 'farmer' ? n : 'person'} fit={PEOPLE[n]} x={x} y={y} s={kid} mood={(['smug', 'happy', 'happy', 'happy', 'neutral', 'angry', 'neutral', 'smug', 'happy', 'chill', 'happy', 'happy'] as Mood[])[i]} turn={[0.2, 0, 0.3, 0, -0.3, 0.3, 0, -0.2, 0, 0.3, 0, -0.3][i]} armL={i % 3 === 0 ? [38, -34] : [14, 6]} />
      <text x={x} y={y + 42} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={28} fill={INK}>{n === 'hero' ? 'HUSSLY' : n.toUpperCase()}</text></g>; })}</>}
  {view === 'crowd' && <><g transform="translate(0,-60)"><World f={40} roof /></g>
    {Array.from({ length: 27 }, (_, i) => { const row = Math.floor(i / 9); return <Toon key={i} who="person" fit={random(i)} x={110 + (i % 9) * 212 + (row % 2) * 90} y={930 + row * 75} s={0.86 + row * 0.12} mood={(['scared', 'shock', 'sad', 'shock', 'neutral'] as Mood[])[i % 5]} turn={((i * 3) % 5 - 2) / 4} armL={i % 4 === 0 ? [128, 165] : [14, 6]} armR={i % 4 === 0 ? [128, 165] : [14, 6]} />; })}
    <Toon who="farmer" x={620} y={1230} s={1.45} mood="scared" turn={0.4} look={[0.6, 0]} /><Toon who="hero" x={1060} y={1230} s={1.5} mood="smug" turn={0.1} armL={[22, -72]} armR={[24, -80]} /></>}
  {view === 'duel' && <><g transform="translate(-190,-250) scale(1.2)"><World f={40} night roof /></g>
    <Toon who="hussly" x={560} y={1030} s={1.6} mood="smug" turn={0.25} look={[0.5, 0]} armL={[38, -34]} />
    <Toon who="hero" x={1330} y={1030} s={1.6} mood="smug" turn={-0.25} look={[-0.5, 0]} armR={[38, -34]} />
    {[['NOW (SHORTS)', 560], ['NEW (LONG VIDEOS)', 1330]].map(([t, x]) => <text key={t} x={x} y={90} textAnchor="middle" fontFamily="Arial Black" fontSize={52} fill="#fff">{t}</text>)}</>}
  {view === 'faces' && <><rect width={1920} height={1080} fill="#fff7e6" />{(['neutral', 'smug', 'happy', 'shock', 'angry', 'sad', 'scared', 'chill'] as Mood[]).map((m, i) => <g key={m} transform={`translate(${40 + (i % 4) * 465},${30 + Math.floor(i / 4) * 520})`}>
    <clipPath id={'f' + i}><rect width={445} height={500} rx={30} /></clipPath><rect width={445} height={500} rx={30} fill={['#ffb43d', '#54c6b4', '#7ccf6b', '#5cb7ee', '#ffd95a', '#a48be8', '#8fd3f4', '#f7b2c4'][i]} />
    <g clipPath={`url(#f${i})`}><Toon who="hero" x={222} y={790} s={1.36} mood={m} turn={[0, 0.4, 0, 0, -0.4, 0.3, 0, -0.3][i]} shadow={false} /></g></g>)}</>}
  {view === 'day' && <><World f={40} roof />
    <Toon who="farmer" x={600} y={1010} s={1.18} mood="shock" turn={0.7} look={[0.8, 0.1]} lean={-7} armL={[82, 160]} armR={[72, 84]} legL={[16, 4]} legR={[12, -4]} />
    <Toon who="hero" x={1060} y={1015} s={1.18} mood="smug" turn={0.45} look={[0.7, 0.25]} armL={[34, -30]} armR={[44, 82]} holdR={<Rod />} /></>}
  {view === 'scene' && <><Flood />
    <Toon who="farmer" x={600} y={1010} s={1.18} mood="shock" turn={0.7} look={[0.8, 0.1]} lean={-7} armL={[82, 160]} armR={[72, 84]} legL={[16, 4]} legR={[12, -4]} />
    <Toon who="hussly" x={1060} y={1015} s={1.18} mood="chill" turn={0.45} look={[0.7, 0.25]} armL={[34, -30]} armR={[44, 82]} holdR={<Rod />} /></>}
  {view === 'close' && <><g transform="translate(-700,-560) scale(1.7)" style={{ filter: 'blur(5px)' }}><Flood /></g>
    <Toon who="hussly" x={600} y={1760} s={2.75} mood="smug" turn={0.6} look={[0.9, 0]} tilt={-3} shadow={false} />
    <Toon who="farmer" x={1400} y={1800} s={2.6} mood="scared" turn={-0.6} look={[-0.7, 0]} tilt={5} armL={[30, 165]} armR={[30, 165]} shadow={false} /></>}
  <Vig /></svg></AbsoluteFill>;
