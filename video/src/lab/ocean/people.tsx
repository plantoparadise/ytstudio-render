// The people of the ocean film. Front view, origin between the feet, adult about 560 units tall. Hair floats when flow > 0.
import React from 'react';
import { mix } from '../../atlas/Atlas';
import { rnd, lerp, clamp } from '../monster/fx';

export const INK = '#0a0f1e';
export type Pt = [number, number];
export type Mood = 'calm' | 'happy' | 'shock' | 'scared' | 'sad' | 'angry' | 'smug' | 'bored' | 'soft' | 'strain';
export type Who = 'you' | 'junie' | 'tot' | 'mum' | 'pell' | 'man' | 'woman';

type Look = { skin: string; hair: string; top: string; top2: string; legs: string; iris: string; style: 'long' | 'bob' | 'pig' | 'bun' | 'cap' | 'short'; h: number; w: number; head: number };
export const LOOKS: Record<Who, Look> = {
  you: { skin: '#b4734f', hair: '#1d1420', top: '#ef6a3a', top2: '#a93c24', legs: '#20304f', iris: '#3a2418', style: 'long', h: 1, w: 1, head: 1 },
  junie: { skin: '#b97a55', hair: '#2a1a1c', top: '#e9bd35', top2: '#a8821a', legs: '#3b4668', iris: '#3a2418', style: 'bob', h: 0.93, w: 0.94, head: 1.02 },
  tot: { skin: '#bd805a', hair: '#2a1a1c', top: '#e9bd35', top2: '#a8821a', legs: '#3b4668', iris: '#3a2418', style: 'pig', h: 0.52, w: 0.66, head: 0.95 },
  mum: { skin: '#a96b49', hair: '#4a3a44', top: '#4f8a86', top2: '#2d5a5c', legs: '#4a3550', iris: '#35221a', style: 'bun', h: 0.99, w: 1.06, head: 0.98 },
  pell: { skin: '#e0a588', hair: '#cfc9c2', top: '#3d5a45', top2: '#24392c', legs: '#46403c', iris: '#35506a', style: 'cap', h: 1.02, w: 1.22, head: 1 },
  man: { skin: '#e8b294', hair: '#6a4426', top: '#5a6478', top2: '#363e50', legs: '#2c3142', iris: '#40302a', style: 'short', h: 1.04, w: 1.1, head: 0.98 },
  woman: { skin: '#8a563c', hair: '#140e12', top: '#8a4a7a', top2: '#5a2c50', legs: '#2c3142', iris: '#2c1c14', style: 'bob', h: 0.98, w: 0.96, head: 1 },
};

export type FaceP = { mood: Mood; look: Pt; talk: number; t: number; skin: string; iris: string; shut?: boolean; seed?: number };
/** Drawn around (0,0) = middle of a head 120 wide. */
export const Visage: React.FC<FaceP> = ({ mood, look, talk, t, skin, iris, shut, seed = 0 }) => {
  const ph = (t + seed * 37) % 112, blink = shut ? 1 : ph < 7 ? 1 - Math.abs(ph - 3.5) / 3.5 : 0;
  const wide = mood === 'shock' || mood === 'scared';
  const rx = wide ? 15 : 14, ry = (wide ? 15 : mood === 'bored' || mood === 'smug' ? 7 : mood === 'strain' || mood === 'angry' ? 8 : mood === 'soft' ? 9 : 11) * (1 - blink * 0.92);
  const ir = wide ? 6 : 8.5, dark = mix(skin, INK, 0.55);
  const brow = (s: 1 | -1) => {
    const inner = mood === 'sad' || mood === 'scared' ? -12 : mood === 'angry' || mood === 'strain' ? 9 : mood === 'soft' ? -4 : mood === 'shock' ? -9 : mood === 'smug' && s > 0 ? -10 : 0;
    const base = wide ? -40 : mood === 'bored' ? -24 : -30;
    return <path d={`M${s * 10},${base + inner} Q${s * 26},${base - 8 + inner * 0.3} ${s * 43},${base + (mood === 'angry' ? -4 : 1)}`} fill="none" stroke={mix(skin, INK, 0.75)} strokeWidth={6.5} strokeLinecap="round" />;
  };
  const eye = (s: 1 | -1) => <g transform={`translate(${s * 25},-10)`}>
    {ry > 2.5 ? <>
      <path d={`M${-rx},0 Q${-rx},${-ry} 0,${-ry} Q${rx},${-ry} ${rx},0 Q${rx},${ry} 0,${ry} Q${-rx},${ry} ${-rx},0Z`} fill="#f6f1ee" />
      <clipPath id={`oe${seed}_${s}_${Math.round(ry)}`}><ellipse rx={rx} ry={ry} /></clipPath>
      <g clipPath={`url(#oe${seed}_${s}_${Math.round(ry)})`}><circle cx={look[0] * (rx - ir + 2)} cy={look[1] * 6} r={ir} fill={iris} /><circle cx={look[0] * (rx - ir + 2)} cy={look[1] * 6} r={ir * 0.55} fill="#07050a" /><circle cx={look[0] * (rx - ir + 2) - 2.6} cy={look[1] * 6 - 3} r={2.4} fill="#fff" /></g>
      <path d={`M${-rx - 3},1 Q${-rx},${-ry - 3} 0,${-ry - 2} Q${rx},${-ry - 2} ${rx + 3},0`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    </> : <path d={mood === 'happy' || mood === 'soft' ? `M${-rx},3 Q0,-7 ${rx},3` : `M${-rx},0 Q0,6 ${rx},0`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
  </g>;
  const o = clamp(talk), lip = mix(skin, '#7a1f2c', 0.5);
  const mouth = o > 0.1 ? <g transform="translate(0,33)"><path d={`M-15,0 Q0,${mood === 'sad' || mood === 'scared' ? -8 : -2} 15,0 Q12,${7 + 17 * o} 0,${8 + 17 * o} Q-12,${7 + 17 * o} -15,0Z`} fill="#4a0e1c" stroke={INK} strokeWidth={3} /><path d="M-10,0 Q0,-3 10,0 L9,4 Q0,6 -9,4Z" fill="#f4ece6" /></g>
    : mood === 'shock' ? <ellipse cy={38} rx={10} ry={13} fill="#4a0e1c" stroke={INK} strokeWidth={3.5} />
      : mood === 'scared' ? <path d="M-14,40 Q-8,31 0,36 Q8,31 14,40 Q0,44 -14,40Z" fill="#4a0e1c" stroke={INK} strokeWidth={3} />
        : mood === 'strain' ? <g transform="translate(0,35)"><rect x={-17} y={-6} width={34} height={13} rx={6} fill="#f4ece6" stroke={INK} strokeWidth={3} /><path d="M-15,0 H15" stroke={INK} strokeWidth={2} /></g>
          : <path transform="translate(0,35)" d={mood === 'happy' ? 'M-18,-4 Q0,14 18,-4' : mood === 'soft' ? 'M-13,-1 Q0,8 13,-1' : mood === 'sad' ? 'M-13,6 Q0,-4 13,6' : mood === 'smug' ? 'M-12,3 Q6,6 16,-6' : mood === 'angry' ? 'M-13,5 Q0,-2 13,5' : 'M-11,1 Q0,4 11,1'} fill="none" stroke={lip} strokeWidth={5.5} strokeLinecap="round" />;
  return <g>
    {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
    <path d="M2,-2 Q7,14 -4,17" fill="none" stroke={dark} strokeWidth={3.6} strokeLinecap="round" />
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 36} cy={14} rx={11} ry={6} fill="#ff6a6a" opacity={0.16} />)}
    {mouth}
  </g>;
};

/** One floating lock: from a to a tip that waves. */
const Lock: React.FC<{ a: Pt; tip: Pt; w: number; t: number; i: number; flow: number; c: string; hi: string }> = ({ a, tip, w, t, i, flow, c, hi }) => {
  const wav = Math.sin(t / 17 + i * 1.7) * 56 * flow + Math.sin(t / 9 + i) * 4;
  const m1: Pt = [lerp(a[0], tip[0], 0.35) + wav * 0.7, lerp(a[1], tip[1], 0.35) - wav * 0.3], m2: Pt = [lerp(a[0], tip[0], 0.7) - wav, lerp(a[1], tip[1], 0.7) + wav * 0.4];
  const e: Pt = [tip[0] + wav * 0.8, tip[1] + Math.cos(t / 21 + i) * 14 * flow];
  const d = `M${a[0] - w / 2},${a[1]} C${m1[0] - w / 2},${m1[1]} ${m2[0] - w / 3},${m2[1]} ${e[0]},${e[1]} C${m2[0] + w / 2},${m2[1]} ${m1[0] + w / 2},${m1[1]} ${a[0] + w / 2},${a[1]}Z`;
  return <g><path d={d} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d={`M${a[0]},${a[1]} C${m1[0]},${m1[1]} ${m2[0]},${m2[1]} ${e[0]},${e[1]}`} fill="none" stroke={hi} strokeWidth={2.5} opacity={0.45} /></g>;
};

export type HeadP = { who: Who; t: number; mood?: Mood; look?: Pt; talk?: number; flow?: number; pale?: number; rim?: string; shut?: boolean; back?: boolean; wet?: boolean };
const hairCol = (L: Look, pale: number) => mix(L.hair, '#e6ecf6', clamp(pale));

export const HairBack: React.FC<HeadP> = ({ who, t, flow = 0, pale = 0 }) => {
  const L = LOOKS[who], c = hairCol(L, pale), hi = mix(c, '#9fd8ff', 0.5);
  if (L.style === 'long') return <g>{Array.from({ length: 9 }, (_, i) => {
    const k = (i - 4) / 4, down: Pt = [k * 105, 215 - Math.abs(k) * 30], up: Pt = [k * 230 + Math.sin(t / 29 + i * 2.3) * 40, -130 * (1 - Math.abs(k)) + 90 * Math.abs(k) + Math.cos(t / 23 + i) * 45];
    return <Lock key={i} a={[k * 48, -30]} tip={[lerp(down[0], up[0], flow), lerp(down[1], up[1], flow)]} w={46 + flow * 26} t={t} i={i} flow={flow} c={i % 2 ? c : mix(c, INK, 0.2)} hi={hi} />;
  })}</g>;
  if (L.style === 'bob') return <path d="M-70,-10 Q-82,-84 0,-86 Q82,-84 70,-10 L76,58 Q50,72 40,50 L-40,50 Q-50,72 -76,58Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (L.style === 'pig') return <g>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 64},${-20}) rotate(${s * (25 + Math.sin(t / 8) * 5)})`}><path d="M-18,0 Q-30,60 0,74 Q30,60 18,0Z" fill={c} stroke={INK} strokeWidth={4} /><circle cy={2} r={11} fill="#d8404a" stroke={INK} strokeWidth={3} /></g>)}</g>;
  if (L.style === 'bun') return <g><circle cy={-82} r={30} fill={c} stroke={INK} strokeWidth={4} /><path d="M-68,20 Q-86,-86 0,-84 Q86,-86 68,20Z" fill={c} stroke={INK} strokeWidth={4} /></g>;
  return null;
};

/** Head with face and front hair, centred on (0,0), 120 wide. */
export const Head: React.FC<HeadP> = (p) => {
  const { who, t, mood = 'calm', look = [0, 0], talk = 0, pale = 0, rim = '#8fd8ff', shut, back, wet } = p;
  const L = LOOKS[who], c = hairCol(L, pale), skin = L.skin, seed = who.length + (who === 'junie' ? 2 : 0);
  return <g>
    {[-1, 1].map((s) => <ellipse key={s} cx={s * 59} cy={2} rx={11} ry={17} fill={skin} stroke={INK} strokeWidth={4} />)}
    <path d="M-58,-16 Q-60,-70 0,-70 Q60,-70 58,-16 Q58,30 34,54 Q18,70 0,70 Q-18,70 -34,54 Q-58,30 -58,-16Z" fill={skin} stroke={INK} strokeWidth={4.5} />
    <path d="M-55,-12 Q-52,34 -20,60 Q-4,70 6,68 Q-34,46 -38,-14Z" fill={mix(skin, INK, 0.3)} opacity={0.45} />
    <path d="M52,-30 Q60,14 36,50" fill="none" stroke={rim} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
    {back ? <path d="M-64,30 Q-76,-78 0,-80 Q76,-78 64,30 Q34,66 0,60 Q-34,66 -64,30Z" fill={c} stroke={INK} strokeWidth={4} />
      : <Visage mood={mood} look={look} talk={talk} t={t} skin={skin} iris={L.iris} shut={shut} seed={seed} />}
    {!back && L.style === 'long' && <path d="M-62,6 Q-78,-84 2,-84 Q76,-86 64,2 Q56,-38 34,-48 Q28,-30 6,-22 Q14,-36 8,-52 Q-14,-34 -42,-32 Q-52,-22 -62,6Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {!back && L.style === 'bob' && <path d="M-62,-6 Q-74,-82 0,-82 Q74,-82 62,-6 Q56,-40 44,-46 Q10,-38 -46,-46 Q-58,-36 -62,-6Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {!back && L.style === 'pig' && <path d="M-62,-10 Q-72,-84 0,-80 Q72,-84 62,-10 Q52,-48 24,-44 Q18,-34 2,-34 Q8,-44 2,-50 Q-30,-34 -50,-40 Q-58,-30 -62,-10Z" fill={c} stroke={INK} strokeWidth={4} />}
    {!back && L.style === 'bun' && <path d="M-60,-10 Q-70,-80 0,-78 Q70,-80 60,-10 Q44,-52 4,-52 Q-40,-48 -60,-10Z" fill={c} stroke={INK} strokeWidth={4} />}
    {L.style === 'short' && <path d="M-60,-8 Q-72,-84 4,-80 Q72,-80 60,-10 Q50,-46 26,-48 Q-20,-40 -44,-52 Q-56,-36 -60,-8Z" fill={c} stroke={INK} strokeWidth={4} />}
    {L.style === 'cap' && <g><path d="M-58,-20 Q-76,-6 -60,22 Q-52,0 -50,-18Z M58,-20 Q76,-6 60,22 Q52,0 50,-18Z" fill={c} stroke={INK} strokeWidth={3} /><path d="M-62,-34 Q-60,-92 0,-90 Q60,-92 62,-34Z" fill="#2b3a5a" stroke={INK} strokeWidth={4.5} /><path d="M-68,-36 Q0,-56 68,-36 Q70,-24 56,-26 Q0,-40 -56,-26 Q-70,-24 -68,-36Z" fill="#1a243c" stroke={INK} strokeWidth={4} />{!back && <path d="M0,22 Q-14,14 -30,28 Q-16,34 0,27 Q16,34 30,28 Q14,14 0,22Z" fill={c} stroke={INK} strokeWidth={3} />}</g>}
    {wet && !back && [0, 1, 2].map((i) => { const k = ((t + i * 19) % 46) / 46; return <path key={i} transform={`translate(${[-44, 48, 14][i]},${-20 + k * k * 120})`} d="M0,-9 C5,0 6,3 6,6 A6,6 0 1 1 -6,6 C-6,3 -5,0 0,-9Z" fill="#bfeeff" opacity={0.85 * (1 - k)} />; })}
  </g>;
};

export type PersonP = HeadP & {
  lh?: Pt; rh?: Pt; walk?: number | null; kick?: number; sit?: boolean; kneel?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode; behind?: boolean; head?: number; shadow?: number; glow?: number; barefoot?: boolean;
};

const joint = (a: Pt, b: Pt, len: number, side: 1 | -1): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, d = Math.min(D, len * 1.98), h = Math.sqrt(Math.max(0, len * len - (d * d) / 4)), ux = dx / D, uy = dy / D;
  const p: Pt = [a[0] + ux * d / 2 - uy * h, a[1] + uy * d / 2 + ux * h], q: Pt = [a[0] + ux * d / 2 + uy * h, a[1] + uy * d / 2 - ux * h];
  return p[0] * side + p[1] * 0.4 > q[0] * side + q[1] * 0.4 ? p : q;
};
const Seg: React.FC<{ pts: Pt[]; w: number; w2: number; c: string; rim: string }> = ({ pts: [a, m, b], w, w2, c, rim }) => <g fill="none" strokeLinecap="round">
  <path d={`M${a} L${m}`} stroke={INK} strokeWidth={w + 8} /><path d={`M${m} L${b}`} stroke={INK} strokeWidth={w2 + 8} />
  <path d={`M${a} L${m}`} stroke={c} strokeWidth={w} /><path d={`M${m} L${b}`} stroke={c} strokeWidth={w2} />
  <path d={`M${a} L${m} L${b}`} stroke={rim} strokeWidth={w2 * 0.14} opacity={0.6} transform={`translate(${w2 * 0.3},-2)`} />
</g>;

export const Hand: React.FC<{ p: Pt; a: number; skin: string; s?: number }> = ({ p, a, skin, s = 1 }) => <g transform={`translate(${p[0]},${p[1]}) rotate(${a - 90}) scale(${s})`}>
  <path d="M-15,-6 Q-20,16 -13,30 Q-10,38 -4,30 Q-2,40 4,32 Q10,40 12,29 Q19,32 17,18 L15,-6Z" fill={skin} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  <path d="M-14,2 Q-27,10 -23,22 Q-18,27 -12,14" fill={skin} stroke={INK} strokeWidth={4} />
</g>;

export const Person: React.FC<PersonP> = (p) => {
  const { who, t, walk, kick = 0, sit, kneel, rim = '#8fd8ff', shadow = 0.4, glow = 0, barefoot } = p;
  const L = LOOKS[who], H = L.h, W = L.w;
  const br = Math.sin(t / 21 + who.length) * 2.4;
  const ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 8;
  const legLen = 210 * H, hipY = -(sit ? legLen * 0.34 : kneel ? legLen * 0.55 : legLen) - bob, torso = 165 * H, shY = hipY - torso - br, headY = shY - 80 * L.head * (who === 'tot' ? 0.9 : 1);
  const sh = 62 * W, arm = 90 * H, aw = 36 * W;
  const sL: Pt = [-sh + 6, shY + 22], sR: Pt = [sh - 6, shY + 22];
  const sway = Math.sin(t / 25) * 5;
  const restL: Pt = [-sh - 16 - sway, shY + 22 + arm * 1.95 - (walk == null ? 0 : Math.max(0, Math.sin(ph)) * 30)];
  const restR: Pt = [sh + 16 + sway, shY + 22 + arm * 1.95 - (walk == null ? 0 : Math.max(0, -Math.sin(ph)) * 30)];
  const hL = p.lh ?? restL, hR = p.rh ?? restR, eL = joint(sL, hL, arm, -1), eR = joint(sR, hR, arm, 1);
  const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const leg = (s: 1 | -1) => {
    const k = kick ? Math.sin(t / 7 + (s > 0 ? Math.PI : 0)) * kick : 0;
    const lift = walk == null ? 0 : Math.max(0, Math.sin(ph) * s) * 34;
    const top: Pt = [s * 30 * W, hipY + 6];
    const foot: Pt = sit ? [s * 92 * W, -8] : kneel ? [s * 44 * W, -8] : [s * (40 * W) + k * 36, -10 - lift - Math.abs(k) * 14];
    const knee: Pt = sit ? [s * 100 * W, hipY + 20] : kneel ? [s * 80 * W, -26] : [(top[0] + foot[0]) / 2 + k * 8, (top[1] + foot[1]) / 2];
    return <g key={s}><Seg pts={[top, knee, foot]} w={50 * W} w2={38 * W} c={L.legs} rim={rim} />
      <path transform={`translate(${foot[0]},${foot[1]}) scale(${s * W * (who === 'tot' ? 0.8 : 1)},1) ${kick ? 'rotate(35)' : ''}`} d="M-18,-10 Q0,-18 16,-9 Q38,-4 38,9 Q36,16 24,16 H-18Z" fill={barefoot ? L.skin : '#e8e2da'} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>;
  };
  const armG = (s: Pt, e: Pt, h: Pt, hold: React.ReactNode, side: 1 | -1) => <g>
    <Seg pts={[s, e, h]} w={aw} w2={aw * 0.8} c={L.top} rim={rim} />
    <Hand p={h} a={ang(e, h)} skin={L.skin} s={side * (who === 'tot' ? 0.75 : 1) * W > 0 ? (who === 'tot' ? 0.75 : 1) : (who === 'tot' ? 0.75 : 1)} />
    {hold && <g transform={`translate(${h[0]},${h[1]})`}>{hold}</g>}
  </g>;
  const arms = <g>{armG(sL, eL, hL, p.holdL, -1)}{armG(sR, eR, hR, p.holdR, 1)}</g>;
  const w = 54 * W, T = shY, Hy = hipY;
  return <g>
    {shadow > 0 && <ellipse cy={6} rx={110 * W} ry={17} fill="#02040a" opacity={shadow} />}
    {glow > 0 && <g opacity={glow}><radialGradient id={`pg${who}`}><stop offset="0" stopColor="#d8b8ff" stopOpacity={0.55} /><stop offset="1" stopColor="#d8b8ff" stopOpacity={0} /></radialGradient><ellipse cy={(headY) / 2} rx={260} ry={-headY * 0.85} fill={`url(#pg${who})`} /></g>}
    <g transform={`translate(0,${headY}) scale(${L.head * (who === 'tot' ? 0.98 : 1)})`}><HairBack {...p} /></g>
    {leg(-1)}{leg(1)}
    {p.behind && arms}
    <path d={`M${-w},${Hy - 8} L${w},${Hy - 8} L${w - 2},${Hy + 34} L8,${Hy + 34} L0,${Hy + 16} L-8,${Hy + 34} L${-w + 2},${Hy + 34}Z`} fill={L.legs} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d={`M${-24 * W},${T - 6} Q${-sh},${T - 2} ${-sh - 4},${T + 34} L${-w - 4},${Hy + 6} Q0,${Hy + 20} ${w + 4},${Hy + 6} L${sh + 4},${T + 34} Q${sh},${T - 2} ${24 * W},${T - 6}Z`} fill={L.top} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${-sh + 8},${T + 38} L${-w + 6},${Hy} Q${-w * 0.4},${Hy + 12} ${-8},${Hy + 10} Q${-w * 0.8},${Hy - 50} ${-sh + 8},${T + 38}Z`} fill={L.top2} opacity={0.85} />
    <path d={`M${sh - 4},${T + 26} L${w - 2},${Hy - 4}`} stroke={rim} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    {(who === 'you' || who === 'junie' || who === 'tot') && <g fill="none" stroke={L.top2} strokeWidth={5} strokeLinecap="round"><path d={`M-20,${T + 8} Q0,${T + 36} 20,${T + 8}`} strokeWidth={9} /><path d={`M-9,${T + 24} v${38 * H} M9,${T + 24} v${38 * H}`} stroke="#f4ece0" strokeWidth={3.5} /><path d={`M${-w * 0.6},${Hy - 40 * H} Q0,${Hy - 56 * H} ${w * 0.6},${Hy - 40 * H}`} /></g>}
    {who === 'pell' && <path d={`M0,${T + 6} V${Hy + 14}`} stroke={L.top2} strokeWidth={6} />}
    <rect x={-17} y={T - 30} width={34} height={36} fill={mix(L.skin, INK, 0.22)} stroke={INK} strokeWidth={4} />
    <g transform={`translate(0,${headY}) rotate(${(p.head ?? 0) + Math.sin(t / 33) * 1.2 + (p.talk && p.talk > 0.1 ? Math.sin(t / 6) * 1.6 : 0)}) scale(${L.head})`}><Head {...p} /></g>
    {!p.behind && arms}
  </g>;
};
/** y of the head centre above the feet */
export const headY = (who: Who) => -(210 + 165) * LOOKS[who].h - 80 * LOOKS[who].head;
export { rnd };
