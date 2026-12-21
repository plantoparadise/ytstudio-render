// Thumbnails: dark blue frozen world, hero in full colour with a glowing rim, short white line + one yellow word.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { Item, Place } from './Places';
import { PEOPLE, random } from './People';
import { Actor, pose } from './Player';
import { Toon } from './Toon';
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
export type ThumbProps = { a: string; b: string; place?: string; night?: boolean; cold?: boolean; cast: Actor[] };
export const ToonThumb: React.FC<ThumbProps> = ({ a, b, place = 'class', night, cold, cast }) => {
  const draw = (c: Actor, i: number) => {
    if (c.who === 'item') return <g key={i} transform={`translate(${c.x},${c.y}) rotate(${c.rot ?? 0}) scale(${c.s ?? 1})`}><Item n={c.name!} f={0} text={c.text} /></g>;
    const { dy = 0, ...p } = pose(c.act ?? 'idle', 6);
    if (c.hold) p.holdR = <g transform="scale(0.75)"><Item n={c.hold} f={0} text={c.holdT} /></g>;
    return <Toon key={i} who={c.who as 'hero'} fit={c.name ? PEOPLE[c.name] ?? random(Number(c.name)) : undefined} x={c.x} y={c.y + dy} s={c.s} mood={c.mood} turn={c.turn} look={c.look} shadow={false} {...p} />;
  };
  const list = cast.map((c, i) => [c, i] as const);
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    <g style={{ filter: (cold ? 'saturate(0.35) brightness(0.62) sepia(0.3) hue-rotate(185deg) ' : 'saturate(1.1) brightness(0.8) ') + 'blur(3px)' }}><Place name={place} f={0} night={night} /></g>
    <rect width={1920} height={1080} fill="#0b1e5a" opacity={cold ? 0.5 : 0.34} />
    <g style={{ filter: (cold ? 'saturate(0.4) brightness(0.95) sepia(0.35) hue-rotate(180deg) ' : '') + 'drop-shadow(0 0 7px #3fd0ff) drop-shadow(0 0 16px #3fd0ff)' }}>{list.filter(([c]) => !c.free).map(([c, i]) => draw(c, i))}</g>
    <g style={{ filter: 'drop-shadow(0 0 7px #ff3df0) drop-shadow(0 0 26px #ff3df0)' }}>{list.filter(([c]) => c.free).map(([c, i]) => draw(c, i))}</g>
    <defs><linearGradient id="tb" x2="0" y2="1"><stop offset="0" stopColor="#060818" stopOpacity={0.92} /><stop offset="1" stopColor="#060818" stopOpacity={0} /></linearGradient></defs><rect width={1920} height={330} fill="url(#tb)" />
    <text x={960} y={172} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={Math.min(176, 3350 / (a.length + b.length + 1))} stroke="#000" strokeWidth={30} strokeLinejoin="round" paintOrder="stroke" fill="#fff">{a} <tspan fill="#ffee1f">{b}</tspan></text>
  </svg></AbsoluteFill>;
};
