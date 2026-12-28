// The people of "A Hundred Years in One Night". One rig, many ages: the origin is between the feet, the face has its own eyes (lids, bags, wet shine).
import React from 'react';
import { mix } from '../../atlas/Atlas';

export const INK = '#1c1220';
export type Pt = [number, number];
export type Who = 'you' | 'mum' | 'nell' | 'wren' | 'teacher' | 'girl' | 'dad';
export type Age = 'kid' | 'young' | 'mid' | 'old' | 'ancient';
export type Mood = 'calm' | 'happy' | 'sad' | 'weary' | 'shock' | 'angry' | 'smug' | 'cry' | 'flat' | 'soft';

const CAST: Record<Who, { skin: string; hair: string; top: string; legs: string; shoe: string; style: string }> = {
  you: { skin: '#c98a62', hair: '#2b1a22', top: '#e5a624', legs: '#38456e', shoe: '#b8463c', style: 'curls' },
  mum: { skin: '#c4845e', hair: '#3a2018', top: '#3d7ea8', legs: '#2f3148', shoe: '#e8d8c0', style: 'bob' },
  nell: { skin: '#cf936a', hair: '#6a2f1c', top: '#e2604f', legs: '#3d5a63', shoe: '#4a2c28', style: 'braid' },
  wren: { skin: '#f0c29e', hair: '#b04a22', top: '#4d8a6a', legs: '#4f6a5a', shoe: '#5a3424', style: 'long' },
  teacher: { skin: '#e8b494', hair: '#8c8890', top: '#8a6a4a', legs: '#45404e', shoe: '#2c2428', style: 'bald' },
  girl: { skin: '#8a5a40', hair: '#1e1216', top: '#8a5cb8', legs: '#33405c', shoe: '#e8c24a', style: 'puffs' },
  dad: { skin: '#b97c58', hair: '#24161a', top: '#5a8a54', legs: '#38384a', shoe: '#3a2a22', style: 'short' },
};
export const skinOf = (w: Who) => CAST[w].skin;
const hairFor = (who: Who, age: Age) => (age === 'ancient' ? '#f2eee8' : age === 'old' ? (who === 'nell' ? '#c9c2bc' : '#d8d3cf') : age === 'mid' && who !== 'mum' && who !== 'nell' ? mix(CAST[who].hair, '#b8b0ac', 0.35) : CAST[who].hair);

export const BODY: Record<string, { leg: number; torso: number; sh: number; arm: number; w: number; head: number; hand: number }> = {
  kid: { leg: 118, torso: 120, sh: 56, arm: 68, w: 26, head: 1.12, hand: 16 },
  young: { leg: 225, torso: 185, sh: 84, arm: 108, w: 36, head: 1.0, hand: 21 },
  mid: { leg: 220, torso: 188, sh: 92, arm: 106, w: 40, head: 1.0, hand: 22 },
  old: { leg: 205, torso: 170, sh: 82, arm: 100, w: 36, head: 1.0, hand: 20 },
  ancient: { leg: 180, torso: 150, sh: 72, arm: 90, w: 30, head: 1.02, hand: 19 },
};
/** y of the head centre above the feet (negative), to aim cameras */
export const headY = (age: Age, sit?: boolean) => { const B = BODY[age]; return -(sit ? B.leg * 0.55 : B.leg) - B.torso - 66 * B.head; };

type FaceP = { who: Who; age: Age; mood: Mood; look: Pt; talk: number; t: number; shut?: boolean; tear?: number; uid: string };
const MOODS: Record<Mood, { lid: number; bi: number; by: number; m: number; o?: number; pr?: number }> = {
  calm: { lid: 0.14, bi: 0, by: 0, m: 0.15 },
  happy: { lid: 0.12, bi: -0.2, by: -4, m: 1 },
  soft: { lid: 0.26, bi: -0.45, by: -2, m: 0.55 },
  sad: { lid: 0.3, bi: -1, by: 0, m: -0.6 },
  weary: { lid: 0.4, bi: -0.75, by: 2, m: -0.25 },
  shock: { lid: -0.1, bi: -0.3, by: -13, m: 0, o: 0.55, pr: 0.8 },
  angry: { lid: 0.18, bi: 1, by: 3, m: -0.45 },
  smug: { lid: 0.42, bi: 0.15, by: -2, m: 0.6 },
  cry: { lid: 0.36, bi: -1.2, by: -3, m: -0.85 },
  flat: { lid: 0.44, bi: 0, by: 2, m: 0 },
};

/** face centred on the head centre (head about 140 wide) */
export const Features: React.FC<FaceP> = ({ who, age, mood, look, talk, t, shut, tear, uid }) => {
  const M = MOODS[mood], c = CAST[who], skin = c.skin, kid = age === 'kid', oldYou = who === 'you' && kid && (mood === 'weary' || mood === 'cry' || mood === 'soft' || mood === 'sad');
  const ph = (t + who.length * 37) % 112, blink = ph < 7 ? 1 - Math.abs(ph - 3.5) / 3.5 : 0;
  const rx = kid ? 19 : 15.5, ry = kid ? 19 : 12.5, ex = kid ? 28 : 26, ey = kid ? 6 : 0;
  const lid = shut ? 1 : Math.max(M.lid + (age === 'ancient' ? 0.12 : 0), blink), ir = (kid ? 12.5 : 8.8) * (M.pr ?? 1);
  const lx = look[0] * (rx - ir + 2), ly = look[1] * (ry - ir + 3);
  const aged = age === 'old' || age === 'ancient';
  const eye = (s: 1 | -1) => {
    const id = `${uid}e${s}`, top = -ry - 2 + lid * (ry * 2 + 3);
    return <g transform={`translate(${s * ex},${ey})`}>
      <clipPath id={id}><ellipse rx={rx} ry={ry} /></clipPath>
      {lid < 0.95 && <g>
        <ellipse rx={rx} ry={ry} fill="#fdf8f2" />
        <g clipPath={`url(#${id})`}>
          <circle cx={lx} cy={ly + 2} r={ir} fill="#4a2a20" /><circle cx={lx} cy={ly + 2} r={ir * 0.58} fill="#12080c" />
          <path d={`M${lx - ir * 0.7},${ly + 2 + ir * 0.5} Q${lx},${ly + 2 + ir * 1.05} ${lx + ir * 0.7},${ly + 2 + ir * 0.5}`} fill="none" stroke="#b8784a" strokeWidth={2.4} opacity={0.8} />
          <circle cx={lx - ir * 0.36} cy={ly + 2 - ir * 0.36} r={ir * 0.3} fill="#fff" /><circle cx={lx + ir * 0.4} cy={ly + 2 + ir * 0.34} r={ir * 0.14} fill="#fff" opacity={0.85} />
          {(mood === 'cry' || oldYou) && <path d={`M${-rx},${ry * 0.55} Q0,${ry * 0.95 + Math.sin(t / 5) * 1.2} ${rx},${ry * 0.55} V${ry + 4} H${-rx}Z`} fill="#bfe6ff" opacity={0.75} />}
          <rect x={-rx - 3} y={-ry - 24} width={rx * 2 + 6} height={24 + top + ry * 0} fill={mix(skin, INK, 0.1)} transform={`rotate(${s * -M.bi * 9})`} />
        </g>
        <path d={`M${-rx - 1},${top * 0.55 + Math.max(0, -top) * 0} Q0,${top - (top < 0 ? ry * 0.45 : 3)} ${rx + 1},${top * 0.55}`} transform={`rotate(${s * -M.bi * 9})`} fill="none" stroke={INK} strokeWidth={kid ? 4.6 : 4} strokeLinecap="round" />
        <path d={`M${-rx * 0.75},${ry * 0.82} Q0,${ry * 1.18} ${rx * 0.75},${ry * 0.82}`} fill="none" stroke={mix(skin, INK, 0.45)} strokeWidth={2.2} strokeLinecap="round" />
      </g>}
      {lid >= 0.95 && <path d={`M${-rx},0 Q0,${mood === 'happy' || mood === 'soft' ? -10 : 10} ${rx},0`} fill="none" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />}
      {(oldYou || aged || mood === 'weary') && <path d={`M${-rx * 0.8},${ry + 6} Q0,${ry + 13} ${rx * 0.8},${ry + 5}`} fill="none" stroke={mix(skin, INK, 0.36)} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />}
      {/* brow */}
      <path d={`M${-18 * s},${-ry - 13 + M.by - M.bi * -7} Q0,${-ry - 19 + M.by} ${18 * s},${-ry - 10 + M.by - M.bi * 6}`} fill="none" stroke={aged ? mix(hairFor(who, age), INK, 0.25) : mix(hairFor(who, age), INK, 0.2)} strokeWidth={aged ? 8 : who === 'teacher' ? 9 : 6} strokeLinecap="round" />
    </g>;
  };
  const my = kid ? 41 : 39, w = 18, o = Math.max(talk, M.o ?? 0), curve = M.m * 11;
  return <g>
    {eye(-1)}{eye(1)}
    <path d={kid ? 'M-3,17 Q-8,27 4,27' : 'M-2,4 Q-12,24 -3,27 Q3,29 7,25'} fill="none" stroke={mix(skin, INK, 0.42)} strokeWidth={4} strokeLinecap="round" />
    {o > 0.08 ? <g transform={`translate(0,${my})`}><path d={`M${-w * 0.8},${-curve * 0.3} Q0,${-3 + curve * 0.3} ${w * 0.8},${-curve * 0.3} Q${w * 0.6},${6 + 20 * o} 0,${7 + 20 * o} Q${-w * 0.6},${6 + 20 * o} ${-w * 0.8},${-curve * 0.3}Z`} fill="#5a1428" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" /><path d={`M${-w * 0.4},${4 + 14 * o} Q0,${-1 + 11 * o} ${w * 0.4},${4 + 14 * o} Q0,${9 + 17 * o} ${-w * 0.4},${4 + 14 * o}Z`} fill="#e56a78" /></g>
      : <path transform={`translate(0,${my})`} d={mood === 'smug' ? 'M-13,3 Q6,9 19,-7' : `M${-w},${-curve * 0.45} Q0,${curve} ${w},${-curve * 0.45}`} fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />}
    {kid && <g fill="#e0605c" opacity={0.28}><ellipse cx={-46} cy={30} rx={13} ry={8} /><ellipse cx={46} cy={30} rx={13} ry={8} /></g>}
    {who === 'girl' && o < 0.1 && <path d={`M-4,${my + 2} v6`} stroke="#fff" strokeWidth={4} />}
    {aged && <g fill="none" stroke={mix(skin, INK, 0.3)} strokeWidth={2.4} strokeLinecap="round" opacity={0.8}><path d="M-32,-42 Q0,-49 32,-42 M-22,-52 Q0,-57 22,-52" /><path d="M-56,2 l8,4 M-56,12 l8,1 M56,2 l-8,4 M56,12 l-8,1" /><path d="M-24,26 Q-32,38 -28,50 M24,26 Q32,38 28,50" /></g>}
    {(tear ?? 0) > 0 && [1, -1].slice(0, tear).map((s) => { const p = ((t + (s > 0 ? 0 : 23)) % 46) / 46; return <path key={s} transform={`translate(${s * (ex + 8)},${ey + 20 + p * p * 46}) scale(${0.75 + p * 0.25})`} d="M0,-12 C6,-2 8,3 8,7 A8,8 0 1 1 -8,7 C-8,3 -6,-2 0,-12Z" fill="#cdeeff" stroke="#4a86b0" strokeWidth={2} opacity={p > 0.85 ? (1 - p) * 6 : 0.95} />; })}
  </g>;
};

const curls = (col: string, back: boolean) => {
  const pts: [number, number, number][] = back ? [[-62, -8, 24], [62, -8, 24], [-58, 22, 20], [58, 22, 20], [-30, -56, 30], [30, -56, 30], [0, -64, 32], [-55, -40, 26], [55, -40, 26], [0, 0, 60], [-26, 34, 28], [26, 34, 28], [0, 40, 28]]
    : [[-60, -30, 21], [-48, -54, 24], [-22, -68, 26], [8, -73, 27], [36, -65, 25], [56, -46, 23], [64, -20, 17], [-64, -8, 14], [-30, -52, 18], [2, -54, 19], [30, -48, 16]];
  return <g><g fill={col} stroke={INK} strokeWidth={8}>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g><g fill={col}>{pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    <g fill="none" stroke={mix(col, '#ffffff', 0.28)} strokeWidth={4} strokeLinecap="round" opacity={0.7}>{pts.slice(back ? 0 : 1, back ? 9 : 6).map(([x, y, r], i) => <path key={i} d={`M${x - r * 0.4},${y - r * 0.35} q${r * 0.4},${-r * 0.4} ${r * 0.8},0`} />)}</g></g>;
};

export const Head: React.FC<FaceP & { back?: boolean; rim?: string; beard?: boolean; glasses?: boolean }> = (p) => {
  const { who, age, back, rim = '#ffd9a0' } = p, c = CAST[who], skin = c.skin, hair = hairFor(who, age), kid = age === 'kid';
  const shape = kid ? 'M-66,-10 Q-68,-70 0,-70 Q68,-70 66,-10 Q68,30 46,52 Q22,70 0,70 Q-22,70 -46,52 Q-68,30 -66,-10Z' : who === 'teacher' || who === 'dad' ? 'M-62,-16 Q-62,-74 0,-74 Q62,-74 62,-16 Q62,40 36,64 Q0,80 -36,64 Q-62,40 -62,-16Z' : 'M-60,-14 Q-62,-72 0,-72 Q62,-72 60,-14 Q60,32 34,58 Q14,74 0,74 Q-14,74 -34,58 Q-60,32 -60,-14Z';
  const st = c.style, beard = p.beard ?? (who === 'teacher' || (who === 'you' && age === 'ancient'));
  const bun = who === 'nell' && age === 'old';
  return <g>
    {/* hair behind the head */}
    {st === 'bob' && <path d="M-74,30 Q-92,-88 0,-88 Q92,-88 74,30 Q76,52 48,50 H-48 Q-76,52 -74,30Z" fill={hair} stroke={INK} strokeWidth={5} />}
    {st === 'long' && <path d="M-68,-20 Q-92,70 -74,140 Q-40,128 -30,100 H30 Q40,128 74,140 Q92,70 68,-20Z" fill={hair} stroke={INK} strokeWidth={5} />}
    {st === 'puffs' && <g fill={hair} stroke={INK} strokeWidth={5}><circle cx={-70} cy={-52} r={36} /><circle cx={70} cy={-52} r={36} /></g>}
    {bun && <circle cx={0} cy={-84} r={30} fill={hair} stroke={INK} strokeWidth={5} />}
    {[-1, 1].map((s) => <g key={s}><ellipse cx={s * (kid ? 66 : 61)} cy={8} rx={12} ry={17} fill={skin} stroke={INK} strokeWidth={4.5} /><path d={`M${s * (kid ? 66 : 61)},2 q${s * 6},6 0,13`} fill="none" stroke={mix(skin, INK, 0.4)} strokeWidth={3} /></g>)}
    <path d={shape} fill={skin} stroke={INK} strokeWidth={5} />
    <path d="M46,-44 Q62,-6 50,30 Q40,52 20,64" fill="none" stroke={rim} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
    <path d="M-54,-24 Q-56,26 -26,56" fill="none" stroke={mix(skin, '#3a1840', 0.45)} strokeWidth={10} strokeLinecap="round" opacity={0.35} />
    {!back && <Features {...p} />}
    {beard && !back && <path d="M-58,18 Q-52,28 -34,28 Q-18,20 0,30 Q18,20 34,28 Q52,28 58,18 Q58,66 30,86 Q0,104 -30,86 Q-58,66 -58,18Z M-16,46 Q0,38 16,46 Q10,56 0,56 Q-10,56 -16,46Z" fillRule="evenodd" fill={who === 'teacher' ? '#a39a96' : hair} stroke={INK} strokeWidth={4} />}
    {beard && !back && p.talk > 0.15 && <ellipse cy={48} rx={11} ry={4 + p.talk * 8} fill="#5a1428" stroke={INK} strokeWidth={3} />}
    {(p.glasses ?? who === 'teacher') && !back && <g fill="none" stroke="#3a2a30" strokeWidth={4}><circle cx={-27} cy={1} r={23} /><circle cx={27} cy={1} r={23} /><path d="M-4,-1 Q0,-6 4,-1 M-50,-2 L-62,-6 M50,-2 L62,-6" /></g>}
    {/* hair in front */}
    {st === 'curls' && curls(hair, !!back)}
    {st === 'bob' && <path d={back ? 'M-74,30 Q-92,-88 0,-88 Q92,-88 74,30 Q40,50 0,46 Q-40,50 -74,30Z' : 'M-66,4 Q-78,-86 4,-84 Q76,-80 66,2 Q56,-42 24,-50 Q-4,-26 -48,-30 Q-62,-20 -66,4Z'} fill={hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {st === 'long' && <path d={back ? 'M-70,20 Q-86,-86 0,-86 Q86,-86 70,20 Q50,100 0,110 Q-50,100 -70,20Z' : 'M-64,8 Q-80,-88 0,-86 Q80,-88 64,8 Q58,-40 20,-58 Q14,-30 -40,-26 Q-58,-20 -64,8Z'} fill={hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {st === 'braid' && <g><path d={back ? 'M-66,20 Q-80,-86 0,-84 Q80,-86 66,20 Q36,52 0,48 Q-36,52 -66,20Z' : bun ? 'M-62,-6 Q-72,-82 0,-82 Q72,-82 62,-6 Q48,-52 0,-54 Q-48,-52 -62,-6Z' : 'M-64,2 Q-78,-86 2,-84 Q78,-84 64,2 Q56,-46 14,-52 Q8,-36 -12,-32 Q-6,-44 -14,-52 Q-52,-42 -64,2Z'} fill={hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {!bun && [0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={62 + i * 3 + Math.sin(p.t / 23 + i) * i} cy={26 + i * 24} rx={17 - i * 1.6} ry={16} fill={hair} stroke={INK} strokeWidth={4} />)}
      {!bun && <path d="M62,140 l22,0 l-4,14 l18,-6 l-6,18" fill="none" stroke="#ffd24a" strokeWidth={8} strokeLinecap="round" />}</g>}
    {st === 'bald' && !back && <path d="M-60,-30 Q-80,-20 -66,14 Q-56,-4 -50,-34Z M60,-30 Q80,-20 66,14 Q56,-4 50,-34Z" fill={hair} stroke={INK} strokeWidth={4} />}
    {st === 'puffs' && <path d="M-64,-8 Q-72,-80 0,-80 Q72,-80 64,-8 Q44,-50 0,-50 Q-44,-50 -64,-8Z" fill={hair} stroke={INK} strokeWidth={5} />}
    {st === 'short' && <path d="M-64,-14 Q-74,-86 0,-84 Q74,-86 64,-14 Q50,-52 18,-52 Q-30,-40 -48,-52 Q-62,-38 -64,-14Z" fill={hair} stroke={INK} strokeWidth={5} />}
    {who === 'nell' && kid && !back && <path d="M36,-56 l16,-10 l4,20 l-18,-2 l-14,12 l-2,-20Z" fill="#ffd24a" stroke={INK} strokeWidth={3.5} />}
  </g>;
};

const solve = (a: Pt, b: Pt, len: number, side: 1 | -1): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, d = Math.min(D, len * 1.98), h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  const ux = dx / D, uy = dy / D, m = (k: number): Pt => [a[0] + ux * d / 2 - uy * h * k, a[1] + uy * d / 2 + ux * h * k];
  const p = m(1), q = m(-1);
  return p[0] * side + p[1] * 0.35 > q[0] * side + q[1] * 0.35 ? p : q;
};
const poly = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');

export const Hand: React.FC<{ p: Pt; r: number; skin: string; s: 1 | -1 }> = ({ p, r, skin, s }) => <g transform={`translate(${p[0]},${p[1]}) scale(${s * r / 20},${r / 20})`} fill={skin} stroke={INK} strokeWidth={3.6} strokeLinejoin="round">
  <path d="M-17,-13 Q0,-22 16,-13 Q23,2 18,14 Q14,27 6,22 Q3,29 -5,23 Q-12,27 -15,16 Q-22,6 -17,-13Z" /><path d="M-14,-6 Q-27,-2 -25,10 Q-19,15 -14,4" /><path d="M6,8 V21 M-5,9 V22" fill="none" strokeWidth={2.4} />
</g>;

/** named poses: hands relative to the shoulders, in shares of the arm length [lx,ly,rx,ry] */
const POSES: Record<string, [number, number, number, number]> = {
  rest: [-0.35, 1.82, 0.35, 1.82], hold: [0.35, 0.95, -0.35, 0.95], chest: [0.5, 0.7, -0.5, 0.7], up: [-0.9, -1.4, 0.9, -1.4], wave: [-0.35, 1.82, 1.25, -0.95],
  point: [-0.35, 1.82, 1.9, -0.05], pointup: [-0.35, 1.82, 0.8, -1.7], face: [-0.3, -0.3, 0.3, -0.3], table: [-0.1, 1.15, 0.1, 1.15], reach: [-0.35, 1.82, 1.75, 0.55], reachL: [-1.75, 0.55, 0.35, 1.82],
  hug: [-1.1, 0.5, 1.1, 0.5], hips: [-0.5, 1.25, 0.5, 1.25], think: [-0.35, 1.82, -0.5, 0.06], write: [-0.2, 1.2, 0.75, 0.55], open: [-1.2, 0.85, 1.2, 0.85], cup: [0.55, 0.6, -0.55, 0.6], paint: [-0.35, 1.82, 1.35, -0.55], behind: [0.1, 1.5, -0.1, 1.5],
};

export type PersonP = { who: Who; age: Age; t: number; uid: string; talk?: number; mood?: Mood; look?: Pt; pose?: string; lh?: Pt; rh?: Pt; walk?: number | null; sit?: boolean; back?: boolean; shut?: boolean; tear?: number; head?: number; belly?: boolean; shadow?: number; hold?: React.ReactNode; rim?: string; beard?: boolean; bag?: boolean; lean?: number };

export const Person: React.FC<PersonP> = (p) => {
  const { who, age, t, talk = 0, mood = 'calm', look = [0, 0], walk, sit, back, rim = '#ffd9a0', shadow = 0.35 } = p;
  const B = BODY[age], c = CAST[who], skin = c.skin, breathe = Math.sin(t / 21 + who.length) * 2.4, ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 7;
  const legH = sit ? B.leg * 0.55 : B.leg, hipY = -legH - bob, stoop = age === 'ancient' ? 16 : 0, shY = hipY - B.torso - breathe + stoop, hy = shY - 66 * B.head + stoop * 0.6;
  const sL: Pt = [-B.sh * 0.86, shY + 22], sR: Pt = [B.sh * 0.86, shY + 22];
  const P = POSES[p.pose ?? 'rest'] ?? POSES.rest, sway = Math.sin(t / 27 + who.length * 3) * 3;
  const swing = walk == null ? 0 : Math.sin(ph) * B.arm * 0.45;
  const hL: Pt = p.lh ?? [sL[0] + P[0] * B.arm + sway * 0.6 + swing, sL[1] + P[1] * B.arm], hR: Pt = p.rh ?? [sR[0] + P[2] * B.arm - sway * 0.6 + swing, sR[1] + P[3] * B.arm + (p.pose === 'wave' ? Math.sin(t / 4) * 14 : 0) + (p.pose === 'write' || p.pose === 'paint' ? Math.sin(t / 3.3) * 9 : 0)];
  const eL = solve(sL, hL, B.arm, -1), eR = solve(sR, hR, B.arm, 1);
  const limb = (a: Pt, m: Pt, b: Pt, w: number, col: string, hi = true) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={poly([a, m, b])} stroke={INK} strokeWidth={w + 8} /><path d={poly([a, m, b])} stroke={col} strokeWidth={w} />{hi && <path d={poly([a, m, b])} stroke={rim} strokeWidth={w * 0.14} opacity={0.45} transform={`translate(${w * 0.26},${-w * 0.08})`} />}</g>;
  const skirt = who === 'wren' || (who === 'mum');
  const leg = (s: 1 | -1) => {
    const lift = walk == null ? 0 : Math.max(0, Math.sin(ph) * s) * 30;
    const top: Pt = [s * B.sh * 0.42, hipY + 2], foot: Pt = [s * (sit ? B.sh * 0.66 : B.sh * 0.46), -12 - lift], knee: Pt = sit ? [s * B.sh * 1.12, hipY + 22] : [(top[0] + foot[0]) / 2 + s * 3, (top[1] + foot[1]) / 2 - lift * 0.3];
    return <g key={s}>{limb(top, knee, foot, B.w * 1.15, c.legs)}<path transform={`translate(${foot[0]},${foot[1]}) scale(${s * B.w / 34},${B.w / 34})`} d="M-20,-10 Q-2,-20 16,-11 Q40,-8 41,7 Q40,15 28,15 H-20Z" fill={c.shoe} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /></g>;
  };
  const S = B.sh, W = S * 0.82, T = shY, H = hipY;
  const arm = (s: Pt, e: Pt, h: Pt, side: 1 | -1) => <g key={side}>{limb(s, e, h, B.w, c.top)}<Hand p={h} r={B.hand} skin={skin} s={side} /></g>;
  const behind = p.pose === 'behind';
  const arms = <g>{arm(sL, eL, hL, -1)}{arm(sR, eR, hR, 1)}{p.hold && <g transform={`translate(${(hL[0] + hR[0]) / 2},${(hL[1] + hR[1]) / 2})`}>{p.hold}</g>}
    {p.hold && <><Hand p={hL} r={B.hand} skin={skin} s={-1} /><Hand p={hR} r={B.hand} skin={skin} s={1} /></>}</g>;
  return <g transform={p.lean ? `rotate(${p.lean})` : undefined}>
    {shadow > 0 && <ellipse cx={0} cy={4} rx={S * 1.5} ry={S * 0.22} fill="#0a0414" opacity={shadow} />}
    {leg(-1)}{leg(1)}
    {(behind || back) && !p.bag && arms}
    {skirt && <path d={`M${-W},${H - 16} Q${-S * 1.25},${H + B.leg * 0.35} ${-S * 1.1},${H + B.leg * 0.5} Q0,${H + B.leg * 0.58} ${S * 1.1},${H + B.leg * 0.5} Q${S * 1.25},${H + B.leg * 0.35} ${W},${H - 16}Z`} fill={c.legs} stroke={INK} strokeWidth={5} />}
    <path d={`M${-S * 0.32},${T - 6} Q${-S},${T - 2} ${-S},${T + 36} Q${-S * 0.9},${H - 30} ${-W},${H + 14} Q0,${H + 30} ${W},${H + 14} Q${S * 0.9},${H - 30} ${S},${T + 36} Q${S},${T - 2} ${S * 0.32},${T - 6}Z`} fill={c.top} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d={`M${S * 0.82},${T + 20} Q${S * 0.66},${H - 50} ${W * 0.84},${H}`} fill="none" stroke={rim} strokeWidth={8} strokeLinecap="round" opacity={0.65} />
    <path d={`M${-S * 0.76},${T + 34} Q${-S * 0.6},${H - 40} ${-W * 0.74},${H + 4}`} fill="none" stroke={mix(c.top, '#2a1040', 0.4)} strokeWidth={14} strokeLinecap="round" opacity={0.7} />
    <path d={`M${-W * 0.9},${H + 4} Q0,${H + 18} ${W * 0.9},${H + 4}`} fill="none" stroke={mix(c.top, INK, 0.35)} strokeWidth={10} />
    {who === 'you' && <path d={`M${-S * 0.1},${T + 50} l8,18 l20,2 l-15,13 l5,20 l-18,-11 l-18,11 l5,-20 l-15,-13 l20,-2Z`} transform={`translate(${S * 0.1},0) scale(1)`} fill="#f6e8c8" stroke={INK} strokeWidth={3} opacity={back ? 0 : 1} />}
    {p.belly && <g><path d={`M${S * 0.55},${T + B.torso * 0.28} Q${S * 1.55},${H - B.torso * 0.3} ${W * 0.95},${H + 8} L${S * 0.2},${H} Z`} fill={c.top} />
      <path d={`M${S * 0.82},${T + B.torso * 0.32} Q${S * 1.55},${H - B.torso * 0.3} ${W * 0.95},${H + 8}`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      <path d={`M${S * 0.88},${T + B.torso * 0.42} Q${S * 1.34},${H - B.torso * 0.28} ${S * 0.92},${H - 8}`} fill="none" stroke={rim} strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      <path d={`M${-S * 0.1},${H - 16} Q${S * 0.55},${H + 12} ${S * 1.02},${H - 22}`} fill="none" stroke={mix(c.top, INK, 0.35)} strokeWidth={7} strokeLinecap="round" opacity={0.7} /></g>}
    {who === 'teacher' && !back && <path d={`M-22,${T - 4} L0,${T + 30} L22,${T - 4}Z M-8,${T + 22} L0,${T + 90} L8,${T + 22}Z`} fill="#b83a3a" stroke={INK} strokeWidth={3} />}
    {p.bag && back && <g><rect x={-S * 0.8} y={T + 16} width={S * 1.6} height={B.torso * 0.8} rx={22} fill="#c94a44" stroke={INK} strokeWidth={5} /><rect x={-S * 0.55} y={T + B.torso * 0.45} width={S * 1.1} height={B.torso * 0.3} rx={10} fill="#e2685a" stroke={INK} strokeWidth={4} /></g>}
    {p.bag && !back && <path d={`M${-S * 0.62},${T + 2} V${H - 30} M${S * 0.62},${T + 2} V${H - 30}`} stroke="#c94a44" strokeWidth={14} strokeLinecap="round" />}
    <path d={`M${-S * 0.3},${T - 6} Q0,${T + 22} ${S * 0.3},${T - 6}`} fill="none" stroke={mix(c.top, INK, 0.35)} strokeWidth={9} strokeLinecap="round" />
    <rect x={-17} y={hy + 40 * B.head} width={34} height={T - hy - 40 * B.head + 4} fill={mix(skin, INK, 0.2)} stroke={INK} strokeWidth={4} />
    <g transform={`translate(0,${hy}) rotate(${(p.head ?? 0) + Math.sin(t / 41 + who.length) * 1.4 + (talk > 0.1 ? Math.sin(t / 5) * 1.6 : 0)}) scale(${B.head})`}>
      <Head who={who} age={age} mood={mood} look={look} talk={talk} t={t} shut={p.shut} tear={p.tear} uid={p.uid} back={back} rim={rim} beard={p.beard} />
    </g>
    {!behind && !back && arms}
    {p.bag && back && <g>{arm(sL, eL, hL, -1)}{arm(sR, eR, hR, 1)}</g>}
  </g>;
};

export const Holding: React.FC<{ x: number; y: number; s: 1 | -1; skin: string; k?: number }> = ({ x, y, s, skin, k = 1 }) => <g transform={`translate(${x},${y}) scale(${s * k},${k})`} fill={skin} stroke={INK} strokeWidth={4} strokeLinejoin="round">
  <path d="M2,-22 Q30,-30 38,-4 Q46,28 26,46 L34,90 L-4,96 L-6,46 Q-12,36 -4,22Z" />
  <path d="M24,-10 q12,4 12,14 M26,8 q12,4 11,14" fill="none" strokeWidth={3} />
  <path d="M12,24 Q-6,26 -30,6 Q-40,-8 -28,-14 Q-18,-18 -6,-4 Q4,4 22,0 Z" />
  <path d="M-30,-8 q4,-5 10,-2" fill="none" strokeWidth={2.4} />
</g>;
