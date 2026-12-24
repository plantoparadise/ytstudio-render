// The cast of the family argument: countries as chunky characters with legs, arms and hats.
import React from 'react';
import { interpolate, Easing } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Bungee';
import { loadFont as loadBody } from '@remotion/google-fonts/LilitaOne';
import { Face, Mood, mix, pop } from '../../atlas/Atlas';
import { sil } from './geo';
export const HEAD = loadFont('normal', { subsets: ['latin'] }).fontFamily;
export const FONT = loadBody('normal', { subsets: ['latin'] }).fontFamily;
export const INK = '#15213a';
export const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
export const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const Txt: React.FC<{ x?: number; y?: number; s?: number; c?: string; o?: string; w?: number; font?: string; r?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 60, c = '#fff', o = INK, w, font = FONT, r = 0, children }) =>
  <text transform={`translate(${x},${y}) rotate(${r})`} textAnchor="middle" fontFamily={font} fontSize={s} fill={c} stroke={o} strokeWidth={w ?? s * 0.2} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
export { pop, mix };
export type { Mood };

export type Who = 'usa' | 'can' | 'gbr' | 'angle';
export const COL: Record<Who, string> = { usa: '#4d86f7', can: '#ef5248', gbr: '#a866d8', angle: '#ffb52e' };
export const BY: Record<string, Who> = { usa: 'usa', canada: 'can', britain: 'gbr', angle: 'angle' };
export type Pose = 'idle' | 'point' | 'pointl' | 'up' | 'shrug' | 'cross' | 'hips' | 'wave' | 'hold' | 'face' | 'write' | 'reach';

const Hat: React.FC<{ who: Who; t: number; hat?: string }> = ({ who, t, hat }) => {
  const k = hat ?? (who === 'usa' ? 'cap' : who === 'can' ? 'toque' : who === 'gbr' ? 'top' : 'bucket');
  if (k === 'none') return null;
  if (k === 'cap') return <g><path d="M-62,6 C-62,-52 62,-52 62,6Z" fill="#e8394b" stroke={INK} strokeWidth={5} /><path d="M30,4 Q96,-6 112,14 Q70,26 28,16Z" fill="#b8202f" stroke={INK} strokeWidth={5} /><circle cy={-38} r={8} fill="#fff" stroke={INK} strokeWidth={4} /></g>;
  if (k === 'toque') return <g><path d="M-60,4 C-62,-62 62,-62 60,4Z" fill="#c92f38" stroke={INK} strokeWidth={5} /><rect x={-66} y={-6} width={132} height={26} rx={11} fill="#fff3e0" stroke={INK} strokeWidth={5} />{[-44, -22, 0, 22, 44].map((x) => <path key={x} d={`M${x},-4 V18`} stroke="#d8c9ae" strokeWidth={4} />)}<circle cy={-56 + 2 * Math.sin(t / 7)} r={19} fill="#fff3e0" stroke={INK} strokeWidth={5} /></g>;
  if (k === 'top') return <g transform="rotate(-6)"><rect x={-44} y={-92} width={88} height={94} rx={8} fill="#22243a" stroke={INK} strokeWidth={5} /><rect x={-44} y={-24} width={88} height={18} fill="#d9a62e" /><rect x={-72} y={-4} width={144} height={18} rx={9} fill="#22243a" stroke={INK} strokeWidth={5} /><path d="M-30,-84 V-34" stroke="#fff" strokeWidth={7} opacity={0.25} strokeLinecap="round" /></g>;
  if (k === 'wig') return <g>{[-56, -28, 0, 28, 56].map((x, i) => <circle key={i} cx={x} cy={-4 - (2 - Math.abs(i - 2)) * 12} r={24} fill="#efeae0" stroke={INK} strokeWidth={4} />)}</g>;
  if (k === 'helmet') return <g><path d="M-58,8 C-58,-58 58,-58 58,8Z" fill="#4a5568" stroke={INK} strokeWidth={5} /><rect x={-70} y={2} width={140} height={14} rx={7} fill="#39414f" stroke={INK} strokeWidth={4} /></g>;
  return <g><path d="M-48,2 Q-44,-50 0,-50 Q44,-50 48,2Z" fill="#6f8f4a" stroke={INK} strokeWidth={5} /><path d="M-74,14 Q0,-16 74,14 Q60,28 0,12 Q-60,28 -74,14Z" fill="#8aab5c" stroke={INK} strokeWidth={5} /><path d="M24,-30 q22,4 20,22 q-10,6 -12,-3" fill="none" stroke="#e8394b" strokeWidth={6} strokeLinecap="round" /></g>;
};

export const Held: React.FC<{ n: string; t: number }> = ({ n, t }) => {
  if (n === 'pen') return <g transform={`rotate(${28 + Math.sin(t / 3) * 7})`}><path d="M0,30 C-30,-20 -14,-90 26,-132 C40,-80 30,-30 6,28Z" fill="#fdf6e8" stroke={INK} strokeWidth={5} /><path d="M0,44 L20,-100" stroke={INK} strokeWidth={5} /></g>;
  if (n === 'map') return <g transform="rotate(-6)"><rect x={-78} y={-60} width={156} height={104} rx={6} fill="#ecd9a8" stroke={INK} strokeWidth={5} /><path d="M-60,-30 q30,-20 50,4 t60,6 M-20,44 q-6,-30 20,-44" fill="none" stroke="#7a5b34" strokeWidth={5} /><ellipse cx={30} cy={-20} rx={18} ry={11} fill="#8ec3d6" stroke="#7a5b34" strokeWidth={4} /></g>;
  if (n === 'ruler') return <g transform="rotate(-20)"><rect x={-120} y={-18} width={240} height={36} rx={6} fill="#f4cf5b" stroke={INK} strokeWidth={5} />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${-105 + i * 15},-18 v${i % 3 ? 11 : 20}`} stroke={INK} strokeWidth={3} />)}</g>;
  if (n === 'phone') return <g><rect x={-30} y={-52} width={60} height={104} rx={12} fill="#242c46" stroke={INK} strokeWidth={5} /><rect x={-22} y={-42} width={44} height={74} rx={5} fill="#8fe0ff" /></g>;
  if (n === 'fish') return <g transform={`rotate(${Math.sin(t / 5) * 10})`}><path d="M-70,0 Q-20,-46 46,0 Q-20,46 -70,0Z" fill="#c9b04a" stroke={INK} strokeWidth={5} /><path d="M40,0 L86,-30 L78,0 L86,30Z" fill="#a98f34" stroke={INK} strokeWidth={5} /><circle cx={-44} cy={-7} r={7} fill={INK} /></g>;
  if (n === 'cup') return <g><path d="M-30,-30 H30 L22,38 H-22Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M30,-16 q28,4 -2,30" fill="none" stroke={INK} strokeWidth={6} />{[0, 1].map((i) => <path key={i} d={`M${-10 + i * 20},-44 q-12,-16 0,-30 t0,-30`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5 + 0.3 * Math.sin(t / 6 + i)} strokeLinecap="round" />)}</g>;
  if (n === 'gun') return <g transform="rotate(-8)"><rect x={-20} y={-10} width={150} height={16} rx={7} fill="#5b6273" stroke={INK} strokeWidth={4} /><path d="M-90,30 L-18,-12 L0,8 L-60,46Z" fill="#8a5a32" stroke={INK} strokeWidth={5} /></g>;
  if (n === 'flag') return <g transform={`rotate(${Math.sin(t / 8) * 6})`}><rect x={-4} y={-190} width={9} height={210} fill="#8a5a32" stroke={INK} strokeWidth={3} /><path d={`M5,-188 q35,${-10 + 8 * Math.sin(t / 5)} 70,0 t60,0 v70 q-30,12 -60,0 t-70,0Z`} fill="#fff" stroke={INK} strokeWidth={5} /></g>;
  if (n === 'bag') return <g><path d="M-44,-20 H44 L54,56 H-54Z" fill="#c98a4b" stroke={INK} strokeWidth={5} /><path d="M-22,-20 q0,-34 22,-34 t22,34" fill="none" stroke={INK} strokeWidth={7} /></g>;
  return null;
};

export type ChP = { who: Who; x: number; y: number; s?: number; mood?: Mood; look?: [number, number]; pose?: Pose; talk?: number; t: number; i?: number; hat?: string; item?: string; flip?: boolean; lean?: number; walk?: boolean; tears?: boolean; shake?: boolean; noShadow?: boolean };
/** Character standing with the feet at x,y. */
export const Char: React.FC<ChP> = ({ who, x, y, s = 1, mood = 'happy', look = [0, 0], pose = 'idle', talk = 0, t, i = 0, hat, item, lean = 0, walk, tears, shake, noShadow }) => {
  const S = sil(who), c = COL[who], dark = mix(c, INK, 0.45), breathe = Math.sin(t / 13 + i * 2), sq = 1 + 0.012 * breathe + talk * 0.035, legH = who === 'angle' ? 46 : 58, bl = (t + i * 37 + 11) % 97, blink = bl < 6 ? 1 - Math.abs(bl - 3) / 3 : 0;
  const bw = who === 'angle' ? S.w : S.w, H = S.h, fx = S.face[0], fy = S.face[1], fw = who === 'angle' ? 112 : who === 'gbr' ? 120 : who === 'usa' ? 140 : 150;
  const sh = who === 'gbr' ? 70 : bw * 0.42, ay = who === 'angle' ? -H * 0.36 : who === 'usa' ? -H * 0.45 : -H * 0.4, A = who === 'angle' ? 0.72 : 1;
  // hand position per pose, relative to the shoulder of the right arm (mirrored for the left)
  const w = Math.sin(t / 4), P: Record<Pose, [[number, number], [number, number]]> = {
    idle: [[46, 92 + breathe * 3], [46, 92 - breathe * 3]], point: [[46, 92], [150, -46 + w * 5]], pointl: [[150, -46 + w * 5], [46, 92]], up: [[82, -132 + w * 12], [82, -132 - w * 12]],
    shrug: [[108, -30], [108, -30]], cross: [[-92, 34], [-92, 58]], hips: [[14, 66], [14, 66]], wave: [[46, 92], [96 + w * 28, -110]], hold: [[-30, 62], [-30, 62]], face: [[46, 92], [-sh * 0.7, fy - ay + 6]], write: [[40, 80], [20 + Math.sin(t / 2.5) * 14, 50]], reach: [[150 + w * 6, -14], [170 - w * 6, -40]],
  };
  const arm = (side: -1 | 1) => { const [hx, hy] = P[pose][side < 0 ? 0 : 1], sx = fx * 0.3 + side * sh, X = sx + side * hx * A, Y = ay + hy * A, mx = (sx + X) / 2 + side * 34 * A, my = (ay + Y) / 2 + (hy < 0 ? 40 : 16);
    return <g key={side}><path d={`M${sx},${ay} Q${mx},${my} ${X},${Y}`} fill="none" stroke={INK} strokeWidth={27 * A} strokeLinecap="round" /><path d={`M${sx},${ay} Q${mx},${my} ${X},${Y}`} fill="none" stroke={c} strokeWidth={17 * A} strokeLinecap="round" />
      {item && side === 1 && <g transform={`translate(${X},${Y}) scale(${A})`}><Held n={item} t={t} /></g>}<circle cx={X} cy={Y} r={22 * A} fill="#fff" stroke={INK} strokeWidth={5} /></g>; };
  const id = `ch-${who}`, step = walk ? Math.sin(t / 3.2) : 0;
  return <g transform={`translate(${x + (shake ? Math.sin(t * 2.2) * 3.5 : 0)},${y}) scale(${who === 'gbr' ? s * 1.14 : s})`}>
    <linearGradient id={id} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={mix(c, '#ffffff', 0.35)} /><stop offset="0.55" stopColor={c} /><stop offset="1" stopColor={mix(c, INK, 0.22)} /></linearGradient>
    {!noShadow && <ellipse cy={6} rx={bw * 0.48} ry={22} fill="#05060f" opacity={0.3} />}
    {[-1, 1].map((k) => <g key={k} transform={`translate(${k * (who === 'gbr' ? 42 : who === 'angle' ? 30 : 70) + fx * 0.3},${-Math.max(0, step * k) * 20})`}><path d={`M0,${-legH - 24} V-12`} stroke={INK} strokeWidth={27} strokeLinecap="round" /><path d={`M0,${-legH - 24} V-12`} stroke={dark} strokeWidth={17} strokeLinecap="round" /><path d={`M-20,4 Q-20,-22 2,-20 Q${34},-18 32,4Z`} transform={k < 0 ? 'scale(-1,1)' : ''} fill="#2b2f45" stroke={INK} strokeWidth={5} /></g>)}
    <g transform={`translate(0,${-legH - Math.abs(step) * 10 - talk * 8}) rotate(${lean + talk * 2.2 * Math.sin(t / 5)}) scale(${2 - sq},${sq})`}>
      {[3, 2, 1].map((k) => <path key={k} d={S.d} transform={`translate(${k * 5},${k * 6})`} fill={dark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
      <path d={S.d} fill="none" stroke="#fff" strokeWidth={14} strokeLinejoin="round" /><path d={S.d} fill={`url(#${id})`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {arm(-1)}
      <g transform={`translate(${fx},${fy}) scale(${fw / 100})`}><Face mood={mood} look={look} talk={talk} blink={blink} skin={c} f={t} />
        {who === 'gbr' && <g><circle cx={25} cy={-14} r={31} fill="none" stroke="#d9a62e" strokeWidth={5} /><path d="M52,0 Q70,40 46,70" fill="none" stroke="#d9a62e" strokeWidth={3} /><path d="M-34,24 Q-16,12 0,23 Q16,12 34,24 Q18,32 0,27 Q-18,32 -34,24Z" fill="#e9e4da" stroke={INK} strokeWidth={3} opacity={talk > 0.1 ? 0.9 : 1} transform="translate(0,-11) scale(1,0.85) translate(0,3)" /></g>}
        {tears && [-1, 1].map((k) => <g key={k}>{[0, 1, 2].map((j) => { const p = ((t + j * 8 + (k > 0 ? 4 : 0)) % 24) / 24; return <path key={j} transform={`translate(${k * (44 + p * 26)},${-4 + p * p * 80}) scale(${1 - p * 0.3})`} d="M0,-10 C7,0 8,4 8,7 A8,8 0 1 1 -8,7 C-8,4 -7,0 0,-10Z" fill="#8fe3ff" stroke={INK} strokeWidth={3} />; })}</g>)}
      </g>
      <g transform={`translate(${who === 'can' ? fx : who === 'usa' ? fx : fx * 0.6},${who === 'can' ? fy - 84 : who === 'usa' ? -H + 36 : who === 'gbr' ? fy - 76 : -H + 26}) scale(${who === 'angle' ? 0.86 : who === 'gbr' ? 0.78 : 1})`}><Hat who={who} t={t} hat={hat} /></g>
      {arm(1)}
    </g>
  </g>;
};
