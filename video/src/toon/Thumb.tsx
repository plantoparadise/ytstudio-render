// Thumbnails. Eight layouts (THUMB_LAYOUTS in tools/toon.py) so two videos in a row never look the same:
// duo | split | tiny | face | object | crowd | chase | sign. The layout sets background, text place and glow; the cast is free.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { Item, Place } from './Places';
import { PEOPLE, random } from './People';
import { Actor, pose } from './Player';
import { Toon } from './Toon';
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
export type ThumbProps = { a: string; b: string; layout?: string; color?: string; place?: string; night?: boolean; cold?: boolean; cast: Actor[]; place2?: string; night2?: boolean; cast2?: Actor[] };

const draw = (c: Actor, i: number | string) => {
  if (c.who === 'item') return <g key={i} transform={`translate(${c.x},${c.y}) rotate(${c.rot ?? 0}) scale(${c.s ?? 1})`}><Item n={c.name!} f={0} text={c.text} /></g>;
  const { dy = 0, ...p } = pose(c.act ?? 'idle', 6);
  if (c.hold) p.holdR = <g transform="scale(0.75)"><Item n={c.hold} f={0} text={c.holdT} /></g>;
  return <Toon key={i} who={c.who as 'hero'} fit={c.name ? PEOPLE[c.name] ?? random(Number(c.name)) : undefined} x={c.x} y={c.y + dy} s={c.s} mood={c.mood} turn={c.turn} look={c.look} shadow={false} {...p} />;
};
const glow = (c: string, n = 26) => `drop-shadow(0 0 7px ${c}) drop-shadow(0 0 ${n}px ${c})`;
const Words: React.FC<{ t: string; x: number; y: number; size: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ t, x, y, size, fill = '#fff', anchor = 'middle', rot = 0 }) =>
  <text transform={`translate(${x},${y}) rotate(${rot})`} textAnchor={anchor} fontFamily="Fredoka, Arial" fontWeight={700} fontSize={size} stroke="#000" strokeWidth={size * 0.17} strokeLinejoin="round" paintOrder="stroke" fill={fill}>{t}</text>;
const Burst: React.FC<{ c: string }> = ({ c }) => <><rect width={1920} height={1080} fill={c} />
  {Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9, w = Math.PI / 36, r = 1500; return <path key={i} d={`M960,560 L${960 + r * Math.cos(a - w)},${560 + r * Math.sin(a - w)} L${960 + r * Math.cos(a + w)},${560 + r * Math.sin(a + w)}Z`} fill="#fff" opacity={0.2} />; })}
  <radialGradient id="bg1" r="0.7"><stop offset="0.35" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></radialGradient><rect width={1920} height={1080} fill="url(#bg1)" /></>;

export const ToonThumb: React.FC<ThumbProps> = ({ a, b, layout = 'duo', color, place = 'class', night, cold, cast, place2, night2, cast2 = [] }) => {
  const fit = (max: number, k: number) => Math.min(max, k / Math.max(1, a.length + b.length + 1));
  const back = (n: string, dark: number, blur = 3, nt = night) => <><g style={{ filter: (cold ? 'saturate(0.35) brightness(0.62) sepia(0.3) hue-rotate(185deg) ' : 'saturate(1.15) ') + `blur(${blur}px)` }}><Place name={n} f={0} night={nt} /></g>
    {dark > 0 && <rect width={1920} height={1080} fill="#0b1e5a" opacity={cold ? 0.5 : dark} />}</>;
  const rim = color ?? '#3fd0ff', frozen = cold ? 'saturate(0.4) brightness(0.95) sepia(0.35) hue-rotate(180deg) ' : '';
  const people = (list: Actor[], c1: string, c2: string, id = '') => <>
    <g style={{ filter: frozen + glow(c1, 16) }}>{list.map((c, i) => (c.free ? null : draw(c, id + i)))}</g>
    <g style={{ filter: glow(c2) }}>{list.map((c, i) => (c.free ? draw(c, id + i) : null))}</g></>;
  const line = (y: number, size: number, x = 960, rot = 0) => <text transform={`translate(${x},${y}) rotate(${rot})`} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={size} stroke="#000" strokeWidth={30} strokeLinejoin="round" paintOrder="stroke" fill="#fff">{a} <tspan fill="#ffee1f">{b}</tspan></text>;
  const shade = (id: string, top: boolean) => <><linearGradient id={id} x2="0" y2="1"><stop offset={top ? 0 : 1} stopColor="#060818" stopOpacity={top ? 0.9 : 0.7} /><stop offset={top ? 1 : 0} stopColor="#060818" stopOpacity={0} /></linearGradient><rect y={top ? 0 : 750} width={1920} height={330} fill={`url(#${id})`} /></>;
  const body = () => {
    switch (layout) {
      case 'split': return <>
        <clipPath id="L"><path d="M0,0 H1010 L910,1080 H0Z" /></clipPath><clipPath id="R"><path d="M1010,0 H1920 V1080 H910Z" /></clipPath>
        <g clipPath="url(#L)"><g transform="translate(-480,0)">{back(place, 0.3)}</g>{people(cast, '#8fa3c7', '#8fa3c7', 'l')}</g>
        <g clipPath="url(#R)"><g transform="translate(480,0)">{back(place2 ?? place, 0, 3, night2)}</g><rect width={1920} height={1080} fill={rim} opacity={0.22} />{people(cast2, '#fff', '#ffee1f', 'r')}</g>
        <path d="M1010,-10 L910,1090" stroke="#fff" strokeWidth={22} /><Words t={a} x={480} y={1010} size={Math.min(170, 1300 / a.length)} /><Words t={b} x={1430} y={1010} size={Math.min(170, 1300 / b.length)} fill="#ffee1f" /></>;
      case 'tiny': return <>{back(place, 0.12, 0)}{people(cast, '#00000060', '#fff')}{shade('t1', false)}{line(1015, fit(170, 3200))}</>;
      case 'face': return <><Burst c={color ?? '#5b2bd9'} />{people(cast, '#000000a0', '#fff')}<Words t={a} x={70} y={450} size={Math.min(210, 1350 / a.length)} anchor="start" rot={-4} /><Words t={b} x={70} y={680} size={Math.min(250, 1350 / b.length)} anchor="start" rot={-4} fill="#ffee1f" /></>;
      case 'object': return <><Burst c={color ?? '#ff7a1a'} />{people(cast, '#ffffff', '#ffffff')}{line(1010, fit(190, 3000))}</>;
      case 'crowd': return <>{back(place, 0.45)}<g style={{ filter: 'brightness(0.62) saturate(0.7)' }}>{cast.map((c, i) => (c.free ? null : draw(c, i)))}</g><radialGradient id="spot" cx="0.5" cy="0.62" r="0.36"><stop offset="0" stopColor="#fff7c2" stopOpacity={0.75} /><stop offset="1" stopColor="#fff7c2" stopOpacity={0} /></radialGradient><rect width={1920} height={1080} fill="url(#spot)" />
        <g style={{ filter: glow('#ffee1f') }}>{cast.map((c, i) => (c.free ? draw(c, i) : null))}</g>{shade('t2', true)}{line(172, fit(176, 3300))}</>;
      case 'chase': return <><g transform="rotate(-7 960 540) translate(-130,-80) scale(1.14)">{back(place, 0.1, 2)}{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${(i * 397) % 1920 - 200},${(i * 151) % 1080} h${260 + (i % 4) * 90}`} stroke="#fff" strokeWidth={5 + (i % 3) * 3} opacity={0.5} strokeLinecap="round" />)}{people(cast, '#ff3b3b', '#fff')}</g>
        <Words t={a} x={60} y={190} size={Math.min(180, 1500 / a.length)} anchor="start" rot={-7} /><Words t={b} x={1860} y={1000} size={Math.min(200, 1300 / b.length)} anchor="end" rot={-7} fill="#ffee1f" /></>;
      case 'sign': return <>{back(place, 0.05, 1.5)}{people(cast, '#000000a0', '#fff')}</>;
      default: return <>{back(place, 0.34)}{people(cast, rim, '#ff3df0')}{shade('t3', true)}{line(172, fit(176, 3350))}</>;
    }
  };
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">{body()}</svg></AbsoluteFill>;
};
