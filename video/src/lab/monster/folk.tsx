// People with normal proportions: small faces, coats, hair. Origin at the feet, about 500 tall at s = 1, side view faces right.
import React from 'react';
import { INK, lerp } from './fx';

type Pt = [number, number];
export type Who = 'you' | 'youold' | 'dunn' | 'dunnold' | 'shaw' | 'captain' | 'sailor' | 'boy' | 'anyone' | 'anyone2';
const LOOK: Record<Who, { coat: string; hi: string; legs: string; hair: string; skin: string; hat?: 'cap' | 'navy' | 'beanie' | 'hood'; hatC?: string; beard?: string; bun?: boolean; skirt?: boolean; scale?: number; stoop?: number; scarf?: string }> = {
  you: { coat: '#9a4f34', hi: '#e08a5c', legs: '#2b3547', hair: '#4a2f22', skin: '#d9a783', beard: '#5a3b2a', scarf: '#d9c27a' },
  youold: { coat: '#80503f', hi: '#c98d72', legs: '#2b3240', hair: '#c9ced3', skin: '#cf9f81', beard: '#c3c9cf', scarf: '#c2ad6c', stoop: 1 },
  dunn: { coat: '#6d5a8c', hi: '#a892cc', legs: '#3b3348', hair: '#aeb4bd', skin: '#e3b596', bun: true, skirt: true, scale: 0.91 },
  dunnold: { coat: '#6d5a8c', hi: '#a892cc', legs: '#3b3348', hair: '#e1e5ea', skin: '#dcae92', bun: true, skirt: true, scale: 0.87, stoop: 0.7 },
  shaw: { coat: '#1c2a47', hi: '#5874a8', legs: '#141c2e', hair: '#6d6a68', skin: '#c99576', hat: 'navy', scale: 1.05 },
  captain: { coat: '#c4932c', hi: '#f0c862', legs: '#27303d', hair: '#e8e8e8', skin: '#c8906f', hat: 'cap', hatC: '#1d2633', beard: '#e4e6e8' },
  sailor: { coat: '#2f6b6a', hi: '#63a8a2', legs: '#222c3a', hair: '#2a1d18', skin: '#9c6b4f', hat: 'beanie', hatC: '#a2463c' },
  boy: { coat: '#c0503f', hi: '#ee8a70', legs: '#33415c', hair: '#8a5a30', skin: '#e2b08e', scale: 0.62 },
  anyone: { coat: '#3f5670', hi: '#6e8cab', legs: '#1f2836', hair: '#2b2220', skin: '#b98265', hat: 'hood' },
  anyone2: { coat: '#586046', hi: '#8c9873', legs: '#252b2a', hair: '#a8762f', skin: '#e0ad8d', skirt: true, scale: 0.94 },
};
export type ManProps = {
  who: Who; view?: 'side' | 'back' | 'front'; t: number; hand?: Pt; handB?: Pt; walk?: number | null; talk?: number; mood?: 'calm' | 'happy' | 'sad' | 'shock' | 'angry' | 'soft';
  sit?: boolean; kneel?: boolean; lean?: number; fist?: boolean; open?: boolean; cane?: boolean; shadow?: number; dark?: number; hold?: React.ReactNode; head?: number; eyesShut?: boolean;
};

const limb = (a: Pt, b: Pt, len: number, bend: number): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), len * 1.99) || 1, h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * d / 2 - uy * h * bend, a[1] + uy * d / 2 + ux * h * bend];
};
const Stroke: React.FC<{ pts: Pt[]; w: number; c: string; hi?: string }> = ({ pts, w, c, hi }) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('');
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 6} /><path d={d} stroke={c} strokeWidth={w} />{hi && <path d={d} stroke={hi} strokeWidth={w * 0.18} opacity={0.6} transform="translate(5,-3)" />}</g>;
};
const Hand: React.FC<{ p: Pt; c: string; fist?: boolean; open?: boolean }> = ({ p, c, fist, open }) => (
  <g transform={`translate(${p[0]},${p[1]})`} fill={c} stroke={INK} strokeWidth={3}>
    {open ? <path d="M-9,8 C-16,-4 -12,-16 -8,-14 L-7,-28 Q-3,-32 -1,-27 L1,-34 Q5,-37 7,-32 L8,-25 Q12,-30 15,-26 L13,-2 Q10,12 0,13Z" />
      : fist ? <><rect x={-14} y={-14} width={28} height={27} rx={10} /><path d="M2,-12 V3 M9,-10 V3" fill="none" strokeWidth={2} /></> : <ellipse rx={12} ry={14} />}
  </g>
);

const Head: React.FC<{ k: (typeof LOOK)[Who]; view: string; mood: string; talk: number; t: number; shut?: boolean; id: Who }> = ({ k, view, mood, talk, t, shut }) => {
  const blink = shut || (t + 17) % 97 < 5;
  const o = Math.max(0, talk);
  const hat = k.hat === 'navy' ? <g><path d="M-36,-24 Q-38,-60 4,-58 Q42,-58 40,-26Z" fill="#eef2f4" stroke={INK} strokeWidth={3} /><path d="M-37,-26 H41 V-16 H-37Z" fill="#141c2e" stroke={INK} strokeWidth={3} />{view !== 'back' && <><path d="M26,-17 Q56,-16 58,-8 L30,-9Z" fill="#141c2e" stroke={INK} strokeWidth={3} /><circle cx={view === 'front' ? 0 : 22} cy={-25} r={6} fill="#f0c862" /></>}</g>
    : k.hat === 'cap' ? <g><path d="M-36,-18 Q-36,-52 4,-50 Q40,-50 38,-20Z" fill={k.hatC} stroke={INK} strokeWidth={3} />{view !== 'back' && <path d="M22,-21 Q54,-22 58,-13 L28,-13Z" fill={k.hatC} stroke={INK} strokeWidth={3} />}</g>
    : k.hat === 'beanie' ? <path d="M-36,-12 Q-40,-54 2,-54 Q40,-54 37,-16 Q0,-28 -36,-12Z" fill={k.hatC} stroke={INK} strokeWidth={3} /> : null;
  if (view === 'back') return <g>
    <path d="M-31,0 Q-36,-40 0,-42 Q36,-40 31,0 Q28,30 0,32 Q-28,30 -31,0Z" fill={k.hair} stroke={INK} strokeWidth={3.5} />
    <ellipse cx={-32} cy={4} rx={6} ry={10} fill={k.skin} stroke={INK} strokeWidth={2.5} /><ellipse cx={32} cy={4} rx={6} ry={10} fill={k.skin} stroke={INK} strokeWidth={2.5} />
    {k.bun && <circle cy={-36} r={18} fill={k.hair} stroke={INK} strokeWidth={3} />}{k.hat === 'hood' && <path d="M-40,24 Q-50,-52 0,-52 Q50,-52 40,24Z" fill={k.coat} stroke={INK} strokeWidth={3.5} />}{hat}
  </g>;
  const front = view === 'front';
  const eyes: number[] = front ? [-12, 12] : [17];
  return <g>
    {k.bun && <circle cx={front ? 0 : -28} cy={front ? -38 : -26} r={18} fill={k.hair} stroke={INK} strokeWidth={3} />}
    {k.hat === 'hood' && <path d="M-42,30 Q-52,-52 2,-52 Q46,-50 38,20Z" fill={k.coat} stroke={INK} strokeWidth={3.5} />}
    <path d={front ? 'M-29,-6 Q-30,-36 0,-36 Q30,-36 29,-6 Q28,34 0,36 Q-28,34 -29,-6Z' : 'M-28,-6 Q-30,-38 4,-37 Q30,-36 30,-10 L40,8 Q42,13 33,14 Q34,34 12,35 Q-6,35 -16,24 Q-28,14 -28,-6Z'} fill={k.skin} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    {!front && <ellipse cx={-8} cy={4} rx={6.5} ry={9} fill={k.skin} stroke={INK} strokeWidth={2.5} />}
    {/* rim light */}
    <path d={front ? 'M22,-20 Q30,6 16,28' : 'M14,-32 Q28,-24 29,-8'} fill="none" stroke="#ffe0bd" strokeWidth={4} opacity={0.45} strokeLinecap="round" />
    {k.beard && <path d={front ? 'M-28,2 Q-26,42 0,46 Q26,42 28,2 Q16,20 0,17 Q-16,20 -28,2Z' : 'M-14,8 Q-12,42 14,44 Q36,42 33,15 Q22,24 8,17 Q-2,8 -14,8Z'} fill={k.beard} stroke={INK} strokeWidth={3} />}
    <path d={front ? 'M-31,-4 Q-36,-42 0,-42 Q36,-42 31,-4 Q22,-26 6,-27 Q-18,-20 -31,-4Z' : 'M-30,12 Q-40,-42 4,-42 Q32,-42 32,-18 Q18,-26 4,-24 Q-10,-20 -12,-4 Q-22,-4 -30,12Z'} fill={k.hair} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {eyes.map((x) => <g key={x}>
      {mood === 'shock' ? <><circle cx={x} cy={-3} r={7} fill="#fff" stroke={INK} strokeWidth={2} /><circle cx={x + 1} cy={-3} r={3} fill={INK} /></>
        : blink || mood === 'soft' ? <path d={`M${x - 6},-3 Q${x},${mood === 'soft' ? -8 : 1} ${x + 6},-3`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        : <circle cx={x} cy={-2} r={3.8} fill={INK} />}
      <path d={mood === 'sad' ? `M${x - 9},${x < 0 || !front ? -10 : -16} L${x + 9},${x < 0 || !front ? -16 : -10}` : mood === 'angry' ? `M${x - 9},${x < 0 ? -18 : -11} L${x + 9},${x < 0 ? -11 : -18}` : mood === 'shock' ? `M${x - 9},-17 Q${x},-23 ${x + 9},-17` : `M${x - 9},-13 Q${x},-17 ${x + 9},-13`} fill="none" stroke={k.hair === '#c9ced3' || k.hair === '#e8e8e8' || k.hair === '#e1e5ea' ? '#8b929b' : '#2c1c14'} strokeWidth={4.5} strokeLinecap="round" />
    </g>)}
    {front && <path d="M0,0 L-4,13 H3" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />}
    {o > 0.12 || mood === 'shock' ? <ellipse cx={front ? 0 : 23} cy={24} rx={mood === 'shock' ? 6 : 7} ry={mood === 'shock' ? 9 : 2 + o * 8} fill="#3c0f16" stroke={INK} strokeWidth={2.5} />
      : <path d={`M${front ? -9 : 16},24 q${front ? 9 : 7},${mood === 'happy' || mood === 'soft' ? 7 : mood === 'sad' ? -6 : 0} ${front ? 18 : 14},0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />}
    {hat}
  </g>;
};

export const Man: React.FC<ManProps> = ({ who, view = 'side', t, hand, handB, walk, talk = 0, mood = 'calm', sit, kneel, lean = 0, fist, open, cane, shadow = 0.4, hold, head = 0, eyesShut }) => {
  const k = LOOK[who], sc = k.scale ?? 1, st = k.stoop ?? 0;
  const breathe = Math.sin(t / 21) * 2.2;
  const ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : -Math.abs(Math.sin(ph)) * 8;
  const hipY = sit ? -130 : kneel ? -125 : -225;
  const hip: Pt = [0, hipY + bob];
  const tilt = lean + st * 13 + (sit ? -4 : 0);
  const r = (tilt * Math.PI) / 180;
  const up = (d: number, x = 0): Pt => [hip[0] + Math.sin(r) * d + x * Math.cos(r), hip[1] - Math.cos(r) * d + x * Math.sin(r)];
  const sh = up(150 + breathe * 0.6), neck = up(178 + breathe), hd: Pt = [neck[0] + st * 8, neck[1] - 30 + st * 5];
  const two = view !== 'side';
  const shoulderA: Pt = two ? up(150, 46) : up(148, 6), shoulderB: Pt = two ? up(150, -46) : up(148, -12);
  const restA: Pt = two ? [shoulderA[0] + 16, shoulderA[1] + 145] : [shoulderA[0] + 10 + Math.sin(ph) * 46, shoulderA[1] + 140 - Math.abs(Math.sin(ph)) * 14];
  const restB: Pt = two ? [shoulderB[0] - 16, shoulderB[1] + 145] : [shoulderB[0] - 4 - Math.sin(ph) * 46, shoulderB[1] + 140 - Math.abs(Math.sin(ph)) * 14];
  const hA = hand ?? (cane ? [100, -205] as Pt : restA), hB = handB ?? restB;
  const eA = limb(shoulderA, hA, 80, two ? -1 : 1), eB = limb(shoulderB, hB, 80, 1);
  const leg = (side: 1 | -1) => {
    const top: Pt = [hip[0] + (two ? side * 24 : 0), hip[1] + 6];
    if (sit) { const knee: Pt = [two ? side * 34 : 105, hipY + 8], foot: Pt = [two ? side * 34 : 112, -14]; return { pts: [top, knee, foot] as Pt[], foot }; }
    if (kneel) { const knee: Pt = side > 0 ? [two ? 36 : 80, -112] : [two ? -30 : -5, -18], foot: Pt = side > 0 ? [two ? 36 : 82, -14] : [two ? -34 : -105, -12]; return { pts: [top, knee, foot] as Pt[], foot }; }
    const sw = walk == null ? 0 : Math.sin(ph) * side, lift = walk == null ? 0 : Math.max(0, Math.cos(ph) * side) * 28;
    const foot: Pt = two ? [side * 30, -14 - lift] : [sw * 74 + side * 9, -14 - lift];
    return { pts: [top, limb(top, foot, 108, two ? 0 : -0.45), foot] as Pt[], foot };
  };
  const A = leg(1), B = leg(-1);
  const boot = (f: Pt, key: string) => <path key={key} transform={`translate(${f[0]},${f[1]})`} d={two ? 'M-18,-12 H18 L22,14 H-22Z' : 'M-16,-16 H10 Q16,-4 38,0 Q46,4 44,14 H-18Z'} fill="#171a20" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  const w = two ? 76 : 48;
  const P = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const hem = k.skirt ? -90 : sit || kneel ? 0 : -58;
  const coat = `M${P(up(166, -w * 0.45))} Q${P(up(172, 0))} ${P(up(166, w * 0.45))} C${P(up(150, w * 1.12))} ${P(up(90, w * 0.95))} ${P(up(hem * 0.7, w * (k.skirt ? 1.35 : 0.98)))} L${P(up(hem, w * (k.skirt ? 1.5 : 1.02)))} Q${P(up(hem - 12, 0))} ${P(up(hem, -w * (k.skirt ? 1.5 : 1.02)))} L${P(up(hem * 0.7, -w * (k.skirt ? 1.35 : 0.98)))} C${P(up(90, -w * 0.95))} ${P(up(150, -w * 1.12))} ${P(up(166, -w * 0.45))}Z`;
  const armA = <g><Stroke pts={[shoulderA, eA, hA]} w={31} c={k.coat} hi={k.hi} /><Hand p={hA} c={k.skin} fist={fist} open={open} />{hold && <g transform={`translate(${hA[0]},${hA[1]})`}>{hold}</g>}</g>;
  return <g transform={`scale(${sc})`}>
    <ellipse cx={0} cy={2} rx={110} ry={16} fill="#02070d" opacity={shadow} />
    <Stroke pts={B.pts} w={38} c={k.legs} />{boot(B.foot, 'b')}
    {!two && <><Stroke pts={[shoulderB, eB, hB]} w={29} c={k.coat} /><Hand p={hB} c={k.skin} fist={fist && !!handB} /></>}
    <Stroke pts={A.pts} w={38} c={k.legs} />{boot(A.foot, 'a')}
    <path d={coat} fill={k.coat} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${P(up(160, w * 0.5))} C${P(up(146, w * 1.0))} ${P(up(90, w * 0.82))} ${P(up(hem * 0.7 + 4, w * (k.skirt ? 1.2 : 0.84)))}`} fill="none" stroke={k.hi} strokeWidth={9} strokeLinecap="round" opacity={0.8} />
    <path d={`M${P(up(150, -w * 0.7))} C${P(up(120, -w * 0.72))} ${P(up(60, -w * 0.7))} ${P(up(10, -w * 0.72))}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={0.18} />
    {view === 'front' && <path d={`M${P(up(160, 0))} L${P(up(hem, 0))}`} stroke={INK} strokeWidth={3} />}
    {view === 'back' && <path d={`M${P(up(20, 0))} L${P(up(hem - 6, 0))}`} stroke={INK} strokeWidth={3} />}
    {k.scarf && <path d={`M${P(up(174, -w * 0.45))} Q${P(up(146, 4))} ${P(up(172, w * 0.5))}`} fill="none" stroke={k.scarf} strokeWidth={17} strokeLinecap="round" />}
    {cane && <g><path d={`M${hA[0]},${hA[1]} L${hA[0] + 16},0`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={`M${hA[0]},${hA[1]} L${hA[0] + 16},0`} stroke="#8a6238" strokeWidth={8} strokeLinecap="round" /></g>}
    {two && <><Stroke pts={[shoulderB, eB, hB]} w={29} c={k.coat} /><Hand p={hB} c={k.skin} /></>}
    <g transform={`translate(${hd[0]},${hd[1]}) rotate(${tilt * 0.4 + head + (talk > 0.1 ? Math.sin(t / 5) * 2 : 0)})`}><Head k={k} view={view} mood={mood} talk={talk} t={t} shut={eyesShut} id={who} /></g>
    {armA}
  </g>;
};

/** A dark crowd, seen from behind. */
export const Crowd: React.FC<{ x: number; y: number; n: number; w: number; s: number; t: number; scared?: boolean }> = ({ x, y, n, w, s, t, scared }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const px = x + (i / Math.max(1, n - 1)) * w, b = Math.sin(t / (scared ? 4 : 19) + i * 2.3) * (scared ? 7 : 2), h = 1 - (i % 3) * 0.07;
    return <g key={i} transform={`translate(${px},${y + (i % 2) * 22 + b}) scale(${s * h})`}>
      <path d="M-70,260 Q-74,20 -40,0 Q0,-16 40,0 Q74,20 70,260Z" fill="#0c1720" stroke="#2c4a58" strokeWidth={3} />
      <circle cy={-40} r={36} fill="#0c1720" stroke="#2c4a58" strokeWidth={3} />
      {scared && i % 3 === 0 && <path d="M42,30 Q90,-20 78,-84" fill="none" stroke="#0c1720" strokeWidth={24} strokeLinecap="round" />}
    </g>;
  })}</g>
);

/** Close-up of a hand that knocks. (0,0) = the knuckles that hit; k = 0 pulled back .. 1 touching. */
export const KnockHand: React.FC<{ x: number; y: number; s: number; k: number; who?: Who; flip?: boolean }> = ({ x, y, s, k, who = 'you', flip }) => {
  const c = LOOK[who];
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <g transform={`translate(${-lerp(130, 6, k)},${lerp(30, 0, k)}) rotate(${lerp(-14, 0, k)} -200 60)`}>
      <path d="M-760,160 L-250,-20 L-200,120 L-700,420Z" fill={c.coat} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-700,150 L-262,-6" stroke={c.hi} strokeWidth={16} strokeLinecap="round" opacity={0.7} />
      <path d="M-262,-34 L-190,128" stroke={c.hi} strokeWidth={34} strokeLinecap="round" />
      <path d="M-240,-20 C-190,-66 -110,-92 -52,-84 C-16,-80 2,-64 0,-44 C18,-30 18,-6 0,4 C16,18 14,44 -6,52 C6,70 -4,92 -30,92 L-92,96 C-130,116 -170,120 -200,112Z" fill={c.skin} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-70,-44 C-40,-48 -16,-48 0,-44 M-74,2 C-44,0 -20,0 0,4 M-72,48 C-46,48 -24,50 -6,52" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M-190,-28 C-150,-4 -96,-18 -70,-36 C-52,-20 -66,10 -96,16 C-126,22 -160,30 -184,56" fill={c.skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-220,-22 C-180,-58 -120,-78 -64,-74" fill="none" stroke="#ffe0bd" strokeWidth={9} strokeLinecap="round" opacity={0.5} />
      {who === 'youold' && <path d="M-150,-50 l30,22 M-120,-62 l26,20 M-160,70 l40,-6" stroke={INK} strokeWidth={3} opacity={0.5} />}
    </g>
  </g>;
};
