// The companies: every one is a building with a face. Local coords: base centre at 0,0, up is negative.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/LilitaOne';
import { Face, Mood, mix } from '../../atlas/Atlas';
export const FONT = loadFont('normal', { subsets: ['latin'] }).fontFamily;
export const INK = '#24122a';
export type Kind = 'blue' | 'red' | 'viacom' | 'investor' | 'amazon' | 'walmart' | 'enron' | 'circuit' | 'dish' | 'shop' | 'apple';
type Spec = { w: number; h: number; wall: string; trim: string; sign: string; fs: number; fy: number; top: 'flat' | 'gable' | 'peak' | 'glass' | 'box' };
export const SPEC: Record<Kind, Spec> = {
  blue: { w: 500, h: 470, wall: '#3f6fc4', trim: '#f2b43c', sign: 'BLOCKBUSTER', fs: 2.0, fy: -310, top: 'flat' },
  red: { w: 270, h: 270, wall: '#e2463f', trim: '#ffe3c2', sign: 'NETFLIX', fs: 1.25, fy: -172, top: 'gable' },
  viacom: { w: 400, h: 680, wall: '#a79a9a', trim: '#e9dfd2', sign: 'VIACOM', fs: 1.8, fy: -520, top: 'flat' },
  investor: { w: 320, h: 620, wall: '#5d566b', trim: '#c9b26a', sign: 'THE INVESTOR', fs: 1.6, fy: -440, top: 'peak' },
  amazon: { w: 380, h: 330, wall: '#c8955a', trim: '#8a5c33', sign: 'AMAZON', fs: 1.6, fy: -195, top: 'box' },
  walmart: { w: 620, h: 320, wall: '#8ea3b8', trim: '#f0e6d0', sign: 'WALMART', fs: 1.5, fy: -190, top: 'flat' },
  enron: { w: 270, h: 560, wall: '#7fb6b0', trim: '#e8f4ee', sign: 'ENRON', fs: 1.35, fy: -390, top: 'glass' },
  circuit: { w: 420, h: 330, wall: '#b8574a', trim: '#efe2c8', sign: 'CIRCUIT CITY', fs: 1.5, fy: -190, top: 'flat' },
  dish: { w: 340, h: 420, wall: '#d98a3d', trim: '#f7e3bd', sign: 'DISH', fs: 1.6, fy: -270, top: 'flat' },
  apple: { w: 300, h: 420, wall: '#d9d6d0', trim: '#8f8a86', sign: 'APPLE', fs: 1.4, fy: -270, top: 'glass' },
  shop: { w: 260, h: 250, wall: '#6fa06a', trim: '#f3e3b6', sign: 'VIDEO', fs: 1.0, fy: -150, top: 'gable' },
};
export type Hat = 'captain' | 'bowler' | 'party' | 'none';
export type Who = {
  c: Kind; x: number; y?: number; s?: number; floors?: number; mood?: Mood; mood2?: Mood; when?: number; look?: [number, number]; hat?: Hat; walk?: number; hop?: number;
  crack?: number; board?: number; sweat?: boolean; dark?: boolean; sleep?: boolean; sign?: string; shake?: boolean; tilt?: number; sink?: number; grow?: number; lean?: number; pop?: number; flip?: boolean; name?: string;
};
const S = { stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const };

export const HatShape: React.FC<{ h: Hat }> = ({ h }) => h === 'captain'
  ? <g><path d="M-95,0 Q-100,-86 0,-92 Q100,-86 95,0Z" fill="#f6efe0" {...S} /><rect x={-100} y={-22} width={200} height={34} rx={8} fill="#1f3766" {...S} /><path d="M-104,10 Q0,52 104,10 L96,4 Q0,28 -96,4Z" fill="#191326" {...S} /><circle cy={-44} r={20} fill="#f2b43c" {...S} strokeWidth={5} /></g>
  : h === 'bowler' ? <g><path d="M-78,0 Q-84,-110 0,-112 Q84,-110 78,0Z" fill="#4a3b31" {...S} /><rect x={-80} y={-30} width={160} height={26} fill="#c2503f" {...S} strokeWidth={5} /><ellipse cy={2} rx={128} ry={17} fill="#4a3b31" {...S} /></g>
  : h === 'party' ? <g><path d="M-60,0 L0,-140 L60,0Z" fill="#e85d9b" {...S} /><circle cy={-146} r={18} fill="#ffd34d" {...S} strokeWidth={5} /></g> : null;

/** A sign in our own lettering, centred. */
export const Sign: React.FC<{ t: string; w: number; h?: number; y: number; bg?: string; fg?: string; rot?: number }> = ({ t, w, h = 66, y, bg = '#2a1a33', fg = '#ffe9b8', rot = 0 }) => {
  const fs = Math.min(h * 0.74, (w - 30) / (t.length * 0.56));
  return <g transform={`translate(0,${y}) rotate(${rot})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={bg} {...S} /><text y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={fg} letterSpacing={1}>{t}</text></g>;
};

export const Building: React.FC<{ a: Who; t: number; f: number; dur: number; talk: number; uid: number }> = ({ a, t, f, dur, talk, uid }) => {
  const K = SPEC[a.c], w = K.w, extra = (a.floors ?? 0) * 110, grow = a.grow ? Math.min(1, f / (dur * 0.7)) * a.grow * 110 : 0, H = K.h + extra + grow;
  const mood: Mood = a.mood2 && f >= (a.when ?? 0.5) * dur ? a.mood2 : a.mood ?? 'happy';
  const bl = (t + uid * 37) % 97, blink = a.sleep ? 1 : bl < 7 ? 1 - Math.abs(bl - 3.5) / 3.5 : 0;
  const walking = !!a.walk, step = walking ? Math.sin(t / 3.2) : 0, breathe = 1 + Math.sin(t / 13 + uid) * 0.006 + talk * 0.022;
  const wall = a.dark ? mix(K.wall, '#2a1d3d', 0.45) : mix(K.wall, '#000000', (uid % 9) * 0.004), side = mix(wall, '#2a0f33', 0.42), lit = mix(wall, '#ffd9a0', 0.4), trim = a.dark ? mix(K.trim, '#2a1d3d', 0.4) : K.trim;
  const sink = (a.sink ?? 0) * Math.min(1, f / dur) * H, lift = walking ? Math.abs(step) * 22 + 34 : 0;
  const hop = a.hop !== undefined ? Math.max(0, Math.sin(Math.max(0, Math.min(1, (f - a.hop * dur) / 14)) * Math.PI)) * 70 : 0;
  const L = -w / 2, D = 46, fy = K.fy - extra - grow, board = a.board ?? 0;
  const win = (x: number, y: number, ww: number, hh: number, i: number) => <g key={`${x}_${y}`}>
    <rect x={x} y={y} width={ww} height={hh} rx={6} fill={a.dark || board > 0.6 ? '#3a2c4c' : (i + Math.floor((t + uid * 9) / 70)) % 7 === 0 ? '#ffd27a' : '#ffe9a8'} {...S} strokeWidth={6} />
    <path d={`M${x + ww / 2},${y}v${hh}M${x},${y + hh / 2}h${ww}`} stroke={INK} strokeWidth={4} /><rect x={x - 6} y={y + hh} width={ww + 12} height={9} fill={trim} stroke={INK} strokeWidth={4} /></g>;
  const faceHalf = 62 * K.fs;
  const floors: number[] = []; for (let y = fy + faceHalf + 20; y < -170 && floors.length < 6; y += 96) floors.push(y);
  const upper: number[] = []; for (let y = -H + 44; y + 62 < fy - faceHalf - 10 && upper.length < 6; y += 100) upper.push(y);
  const cols = Math.max(2, Math.round(w / 130));
  const rows = [...upper, ...(a.c === 'blue' || (a.c === 'shop') || (a.c === 'red' && !extra && !grow) ? [] : floors)];
  return <g transform={`translate(0,${-lift - hop + sink}) rotate(${(walking ? step * 3 : 0) + (a.tilt ?? 0) + (a.lean ?? 0) * Math.min(1, f / dur)}) scale(${(2 - breathe)},${breathe})`}>
    {walking && [-1, 1].map((s) => <g key={s} transform={`translate(${s * w * 0.24},0)`}><path d={`M0,-6 L${step * s * 30},${lift - Math.max(0, step * s) * 30 - 6}`} stroke={INK} strokeWidth={34} strokeLinecap="round" /><ellipse cx={step * s * 30 + 14} cy={lift - Math.max(0, step * s) * 30 - 2} rx={42} ry={17} fill="#3a2442" {...S} /></g>)}
    {/* side wall for depth */}
    <path d={`M${-L},0 L${-L + D},${-D * 0.6} L${-L + D},${-H - D * 0.6} L${-L},${-H}Z`} fill={side} {...S} />
    {K.top === 'gable' ? <g><path d={`M${L - 28},${-H + 6} L0,${-H - w * 0.42} L${-L},${-H - w * 0.42 + 0} L${-L + D + 30},${-H - 20} L${-L + 28},${-H + 6}Z`} fill={mix('#7a2b3a', '#000000', a.dark ? 0.4 : 0)} {...S} />
      <rect x={w * 0.18} y={-H - w * 0.42} width={38} height={90} fill={side} {...S} />
      {[0, 1, 2].map((i) => { const p = ((t + i * 23) % 70) / 70; return !a.dark && <circle key={i} cx={w * 0.18 + 19 + p * 46} cy={-H - w * 0.42 - 16 - p * 110} r={11 + p * 22} fill="#f3d9d0" opacity={0.55 * (1 - p)} />; })}</g>
      : K.top === 'peak' ? <path d={`M${L},${-H} L0,${-H - 150} L${-L},${-H}Z`} fill={side} {...S} />
      : K.top === 'glass' ? <path d={`M${L},${-H} L${L + 40},${-H - 60} L${-L},${-H - 90} L${-L},${-H}Z`} fill={lit} {...S} />
      : K.top === 'box' ? <path d={`M${L},${-H} L${L - 40},${-H - 56} L-14,${-H - 36} L0,${-H} L14,${-H - 36} L${-L + 50},${-H - 56} L${-L},${-H}Z`} fill={lit} {...S} />
      : <g><path d={`M${L},${-H} L${L + D},${-H - D * 0.6} L${-L + D},${-H - D * 0.6} L${-L},${-H}Z`} fill={lit} {...S} /></g>}
    <rect x={L} y={-H} width={w} height={H} fill={wall} {...S} />
    <rect x={L + 8} y={-H + 8} width={20} height={H - 16} fill={lit} opacity={0.75} />
    <rect x={L + 4} y={-H + 4} width={w - 8} height={16} fill={side} opacity={0.5} />
    {K.top === 'box' && <rect x={-26} y={-H} width={52} height={H * 0.22} fill="#e8cf9c" stroke={INK} strokeWidth={5} />}
    {K.top === 'gable' && <path d={`M${L},${-H} L0,${-H - w * 0.42 + 22} L${-L},${-H}Z`} fill={wall} {...S} />}
    {K.top === 'gable' && <circle cy={-H - w * 0.29} r={w * 0.055} fill={a.dark ? '#3a2c4c' : '#ffe9a8'} {...S} />}
    {rows.map((y) => Array.from({ length: cols }, (_, i) => win(L + 34 + i * ((w - 68) / cols) + 8, y, (w - 68) / cols - 16, 62, i + Math.round(y))))}
    {/* ground floor */}
    {a.c === 'blue' ? <g>
      {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 152},-96)`}><rect x={-82} y={-62} width={164} height={140} rx={6} fill={a.dark || board > 0.6 ? '#3a2c4c' : '#ffdf8e'} {...S} />
        {board < 0.6 && !a.dark && [0, 1, 2].map((r) => <g key={r}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-74 + i * 19} y={-52 + r * 42} width={14} height={32} fill={['#d8584a', '#5b8fd6', '#63a86b', '#8c5fb0', '#e58b3a'][(i * 3 + r + s + 5) % 5]} stroke={INK} strokeWidth={2.5} />)}<path d={`M-82,${-18 + r * 42}H82`} stroke={INK} strokeWidth={5} /></g>)}</g>)}
      <rect x={-52} y={-150} width={104} height={150} fill="#2b4a86" {...S} /><rect x={-38} y={-136} width={76} height={90} fill={a.dark ? '#3a2c4c' : '#ffe9a8'} stroke={INK} strokeWidth={5} /><circle cx={28} cy={-36} r={7} fill="#f2b43c" />
      <g>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${L - 16 + i * (w + 32) / 10},-198 h${(w + 32) / 10} v36 q${-(w + 32) / 20},30 ${-(w + 32) / 10},0Z`} fill={i % 2 ? (a.dark ? '#8d7a6a' : '#fff0cf') : trim} {...S} strokeWidth={5} />)}</g>
    </g> : a.c === 'red' || a.c === 'shop' ? <g>
      <path d="M-42,0 V-62 Q0,-92 42,-62 V0Z" fill="#7a2b3a" {...S} /><rect x={-24} y={-52} width={48} height={11} rx={4} fill={trim} stroke={INK} strokeWidth={4} /><circle cx={24} cy={-28} r={6} fill="#f2b43c" />
      {[-1, 1].map((s) => win(s * (w * 0.31) - 30, -76, 60, 52, s))}
    </g> : <g><rect x={-60} y={-116} width={120} height={116} fill={side} {...S} /><path d="M0,-116V0" stroke={INK} strokeWidth={6} />
      {[-1, 1].map((s) => win(s * (w * 0.33) - 40, -108, 80, 66, s))}</g>}
    {K.top === 'flat' && <rect x={L - 12} y={-H - 8} width={w + 24} height={30} fill={trim} {...S} />}
    <Sign t={a.sign ?? K.sign} w={a.c === 'red' || a.c === 'shop' ? w * 0.86 : w * 0.9} h={a.c === 'blue' ? 86 : a.c === 'red' ? 64 : 58}
      y={a.c === 'red' || a.c === 'shop' ? -H - w * 0.1 : a.c === 'blue' ? -H - 48 : a.c === 'investor' || a.c === 'enron' || a.c === 'apple' ? -150 : -H - 36} bg={a.dark ? '#1c1226' : a.c === 'blue' ? '#22386b' : '#3a1f33'} rot={board > 0.9 && a.c === 'blue' ? 5 : 0} />
    <g transform={`translate(0,${fy}) scale(${K.fs})`}>
      <Face mood={mood} look={a.look ?? [0, 0]} talk={talk} blink={blink} skin={wall} f={t} />
    </g>
    {a.sweat && [0, 1, 2].map((i) => { const p = ((t + i * 13) % 30) / 30; return <path key={i} transform={`translate(${(i - 1) * w * 0.4},${fy - 80 + p * 90}) scale(1.7)`} d="M0,-11 C7,0 8,4 8,8 A8,8 0 1 1 -8,8 C-8,4 -7,0 0,-11Z" fill="#8fe0ff" stroke={INK} strokeWidth={3} opacity={1 - p * p} />; })}
    {!!a.crack && <g fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={0.95}><path d={`M${L + 50},${-H} l30,70 l-34,46 l42,62 l-18,50`} />{a.crack > 1 && <path d={`M${-L - 40},${-H} l-24,90 l30,40 l-50,80 l22,50`} />}{a.crack > 2 && <path d={`M${L},-210 l80,20 l-10,44 l62,30 M${-L},-250 l-64,34 l18,40`} />}</g>}
    {board > 0 && <g>{[[-152, -110, -14], [152, -100, 12], [0, -76, -6], [-152, -46, 9], [152, -40, -10], [0, -124, 8]].slice(0, Math.ceil(board * 6)).map(([x, y, r], i) => <g key={i} transform={`translate(${x * w / 500},${y}) rotate(${r})`}><rect x={-92 * w / 500} y={-15} width={184 * w / 500} height={30} fill="#b58455" {...S} strokeWidth={5} /><circle cx={-70 * w / 500} r={4} fill={INK} /><circle cx={70 * w / 500} r={4} fill={INK} /></g>)}
      {board >= 1 && <Sign t="CLOSED" w={210} y={-180} h={62} bg="#f2e2bd" fg="#a22c2c" rot={-7} />}</g>}
    {a.hat && a.hat !== 'none' && <g transform={`translate(${-w * 0.2},${-H - (a.c === 'blue' ? (a.hat === 'party' ? 90 : 120) : a.c === 'red' ? w * 0.3 : 46)}) rotate(${-10 + Math.sin(t / 17) * 2}) scale(${Math.min(1, w / 420)})`}><HatShape h={a.hat} /></g>}
    {a.name && <Sign t={a.name} w={Math.max(230, a.name.length * 30)} y={36} h={50} bg="#f2e2bd" fg="#2a1a33" />}
  </g>;
};

/** Debt: a purple creature with teeth and unpaid bills stuck all over it. Base centre at 0,0, about 260 wide. */
export const Debt: React.FC<{ t: number; mood?: Mood; talk?: number; label?: string; uid?: number; look?: [number, number] }> = ({ t, mood = 'smug', talk = 0, label, uid = 1, look = [0, 0] }) => {
  const q = Math.sin(t / 9 + uid) * 8, bl = (t + uid * 29) % 110;
  return <g transform={`scale(${1 - q / 500},${1 + q / 320})`}>
    <path d={`M-140,0 C-168,-90 -128,-${236 + q} -20,-244 C90,-${252 - q} 160,-150 146,-70 C140,-24 168,-6 130,0 C96,8 80,-22 52,0 C22,20 -4,-12 -34,4 C-70,18 -96,-14 -140,0Z`} fill="#7b4a9e" {...S} />
    <path d="M-112,-60 C-120,-150 -76,-206 -18,-214" fill="none" stroke="#b884d6" strokeWidth={20} strokeLinecap="round" />
    {[-1, 1].map((s) => <path key={s} d={`M${s * 70},-216 Q${s * 112},-278 ${s * 130},-262 Q${s * 108},-242 ${s * 108},-192Z`} fill="#f2dfae" {...S} />)}
    <g transform="translate(0,-122) scale(1.45)"><Face mood={mood} look={look} talk={talk} blink={bl < 7 ? 1 - Math.abs(bl - 3.5) / 3.5 : 0} skin={mix('#7b4a9e', '#000000', (uid % 5) * 0.004)} f={t} /></g>
    {talk < 0.1 && <path d="M-34,-76 l9,17 l9,-13 M34,-80 l-9,19 l-9,-13" fill="#fff" stroke={INK} strokeWidth={4} />}
    {[[-122, -96, -20], [118, -108, 24], [-60, -28, 12], [82, -34, -14]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r + Math.sin(t / 7 + i) * 7})`}><rect x={-27} y={-34} width={54} height={66} fill="#fff4da" {...S} strokeWidth={4.5} /><path d="M-16,-20h32M-16,-7h32M-16,6h18" stroke={INK} strokeWidth={4} /><text y={27} textAnchor="middle" fontFamily={FONT} fontSize={17} fill="#c02f3c">DUE</text></g>)}
    {label && <Sign t={label} w={Math.max(220, label.length * 30)} y={34} h={52} bg="#f2e2bd" fg="#4b1f66" />}
  </g>;
};
