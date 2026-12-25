// Close-up hands. Origin = the fingertips / the thing held; the arm leaves to the right (flip for the left).
import React from 'react';
import { INK } from './people';

type Pt = [number, number];
const C = {
  hero: { skin: '#e9ae86', shade: '#c4835f', hi: '#ffd6b0', sleeve: '#139e96', cuff: '#0a6a6a', k: 1 },
  gramps: { skin: '#dfa98c', shade: '#b47c66', hi: '#f6cdb0', sleeve: '#8b5836', cuff: '#5e3a24', k: 0.72 },
  kid: { skin: '#e9ae86', shade: '#c4835f', hi: '#ffd6b0', sleeve: '#139e96', cuff: '#0a6a6a', k: 0.66 },
};
export type Who = keyof typeof C;
const d = (p: Pt[]) => `M${p[0]} Q${p[1]} ${p[2]}`;
const Finger: React.FC<{ p: Pt[]; w: number; c: (typeof C)['hero']; old?: boolean; white?: number }> = ({ p, w, c, old, white = 0 }) => <g fill="none" strokeLinecap="round">
  <path d={d(p)} stroke={INK} strokeWidth={w + 14} /><path d={d(p)} stroke={c.skin} strokeWidth={w} />
  <path d={d(p)} stroke={c.hi} strokeWidth={w * 0.2} opacity={0.6} transform={`translate(0,${-w * 0.22})`} />
  <ellipse cx={p[2][0]} cy={p[2][1]} rx={w * 0.2} ry={w * 0.13} fill="#f8d4c4" stroke={c.shade} strokeWidth={3} />
  {old && <path d={`M${p[1][0] - 8},${p[1][1] - w * 0.2} l6,${w * 0.4} M${p[1][0] + 10},${p[1][1] - w * 0.2} l6,${w * 0.4}`} stroke={c.shade} strokeWidth={4} />}
  {white > 0 && <circle cx={p[1][0]} cy={p[1][1]} r={w * 0.3} fill="#fff" opacity={white * 0.6} stroke="none" />}
</g>;

const Arm: React.FC<{ c: (typeof C)['hero']; w: number }> = ({ c, w }) => <g>
  <path d={`M300,${-w * 0.5} L1500,${-w * 0.95} V${w * 0.95} L300,${w * 0.55}Z`} fill={c.skin} stroke={INK} strokeWidth={8} />
  <path d={`M520,${-w * 0.66} L1700,${-w * 1.2} V${w * 1.2} L520,${w * 0.72}Z`} fill={c.sleeve} stroke={INK} strokeWidth={9} />
  <path d={`M545,${-w * 0.64} V${w * 0.7}`} stroke={c.cuff} strokeWidth={54} strokeLinecap="round" />
  <path d={`M600,${-w * 0.6} L1500,${-w * 0.94}`} stroke="#fff" strokeWidth={14} opacity={0.18} strokeLinecap="round" />
</g>;

/** thumb and first finger around a point; gap = space between them; press 0..1 whitens */
export const Pinch: React.FC<{ who?: Who; gap?: number; press?: number }> = ({ who = 'hero', gap = 130, press = 0 }) => {
  const c = C[who], k = c.k, w = 110 * k, g = gap / 2 + w / 2;
  return <g>
    <Arm c={c} w={180 * k} />
    {[2, 1, 0].map((i) => <Finger key={i} p={[[370, -50 * k - i * 30], [230 + i * 46, -130 * k - g * 0.6 - i * 30], [180 + i * 62, -20 * k - g * 0.4 - i * 34]]} w={w * 0.8} c={c} />)}
    <path d={`M150,${-g - 40} Q300,${-150 * k - 40} 420,${-92 * k} V${96 * k} Q300,${150 * k + 30} 170,${g + 40} Q260,0 150,${-g - 40}Z`} fill={c.skin} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Finger p={[[320, -60 * k], [150, -g - 90 * k], [10, -g]]} w={w} c={c} old={who === 'gramps'} white={press} />
    <Finger p={[[320, 70 * k], [160, g + 80 * k], [14, g]]} w={w * 1.16} c={c} old={who === 'gramps'} white={press} />
    <path d="M260,-40 Q290,10 262,70" fill="none" stroke={c.shade} strokeWidth={8} strokeLinecap="round" />
  </g>;
};

/** an open hand, offered. Fingers point left to the origin. */
export const Open: React.FC<{ who?: Who; shake?: number; t?: number; curl?: number }> = ({ who = 'gramps', shake = 0, t = 0, curl = 0 }) => {
  const c = C[who], k = c.k, w = 96 * k;
  return <g transform={`translate(${Math.sin(t * 1.7) * shake},${Math.sin(t * 2.3) * shake})`}>
    <Arm c={c} w={170 * k} />
    {[0, 1, 2, 3].map((i) => { const y = (-120 + i * 78) * k, x = [40, 0, 14, 90][i] * k; return <Finger key={i} p={[[320, y * 0.75], [180, y - curl * 20], [x + curl * 120, y + 10 + curl * 50]]} w={w * (i === 3 ? 0.82 : 1)} c={c} old={who === 'gramps'} />; })}
    <path d={`M210,${-150 * k} Q380,${-170 * k} 450,${-84 * k} V${90 * k} Q360,${170 * k} 220,${140 * k} Q170,0 210,${-150 * k}Z`} fill={c.skin} stroke={INK} strokeWidth={8} />
    <Finger p={[[390, -110 * k], [330, -260 * k], [190, -250 * k + curl * 90]]} w={w * 1.12} c={c} old={who === 'gramps'} />
    <path d={`M260,${-60 * k} Q330,0 300,${90 * k} M230,${20 * k} h70`} fill="none" stroke={c.shade} strokeWidth={7} strokeLinecap="round" />
    {who === 'gramps' && <g fill={c.shade} opacity={0.7}><circle cx={350} cy={-30} r={9} /><circle cx={385} cy={30} r={6} /><circle cx={330} cy={50} r={7} /></g>}
  </g>;
};

/** grandpa's hand (left) in yours (right). close 0..1 = your fingers come round; hisGrip 0..1 = he holds you */
export const Clasp: React.FC<{ close?: number; grip?: number; t: number; kid?: boolean }> = ({ close = 1, grip = 0, t, kid }) => {
  const me = kid ? C.kid : C.hero, him = C.gramps, k = me.k, open = 1 - close, sh = grip > 0 ? Math.sin(t * 2.6) * 4 * grip : 0;
  return <g>
    <g transform={`scale(-1,1) translate(-70,0)`}><Arm c={him} w={122} /><path d="M40,-92 Q200,-130 330,-66 V66 Q200,126 40,100 Q-16,0 40,-92Z" fill={him.skin} stroke={INK} strokeWidth={8} />{[0, 1, 2, 3].map((i) => <Finger key={i} p={[[180, -70 + i * 46], [30, -76 + i * 50], [-130 + i * 8, -58 + i * 48]]} w={50} c={him} old />)}</g>
    <g transform={`translate(${-10 + open * 190},${sh})`}>
      <Arm c={me} w={kid ? 118 : 196} />
      <path d={`M-20,${-126 * k} Q210,${-190 * k} 340,${-92 * k} V${96 * k} Q210,${190 * k} -10,${136 * k} Q-70,0 -20,${-126 * k}Z`} fill={me.skin} stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <Finger key={i} p={[[90 * k, (-106 + i * 74) * k], [(-70 + open * 20) * k, (-112 + i * 76) * k], [(-190 + open * 40) * k, (-80 + i * 72) * k + 16]]} w={76 * k} c={me} />)}
      <Finger p={[[230 * k, -130 * k], [110 * k, -230 * k], [-30 * k, (-150 - open * 90) * k]]} w={94 * k} c={me} />
    </g>
    {/* his fingertips close over your thumb side: he is holding on */}
    {grip > 0 && <g opacity={Math.min(1, grip * 2)} transform={`translate(${sh},0)`}><Finger p={[[-90, -70], [20, -170 * k - 20], [120, -110 * k - 6]]} w={52} c={him} old white={grip} /></g>}
  </g>;
};
