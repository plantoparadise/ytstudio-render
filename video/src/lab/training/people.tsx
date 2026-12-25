// The two people of the film. Front view, origin between the feet. The hero wears teal and has one hair tuft that never bends.
import React from 'react';
import { Face, mix } from '../../atlas/Atlas';

export const INK = '#140c10';
export type Pt = [number, number];
export type Build = 'kid' | 'teen' | 'big' | 'gramps';
export const BODY = {
  kid: { leg: 108, torso: 118, sh: 66, waist: 56, arm: 25, armLen: 66, head: 0.98, legW: 30, hand: 17, stance: 28 },
  teen: { leg: 190, torso: 165, sh: 100, waist: 66, arm: 44, armLen: 100, head: 1.02, legW: 48, hand: 27, stance: 40 },
  big: { leg: 215, torso: 248, sh: 205, waist: 106, arm: 96, armLen: 140, head: 1.24, legW: 100, hand: 52, stance: 78 },
  gramps: { leg: 170, torso: 140, sh: 80, waist: 68, arm: 32, armLen: 90, head: 1.06, legW: 38, hand: 22, stance: 32 },
};
const HERO = { skin: '#e9ae86', top: '#139e96', hi: '#62e0d0', dark: '#0a6a6a', legs: '#2e3550', hair: '#8a3f1f', shoe: '#22212b' };
const NEIGHBOUR = { skin: '#8d5a3c', top: '#e8b430', hi: '#ffe08a', dark: '#a87a14', legs: '#5a3550', hair: '#1e1512', shoe: '#c8443a' };
const GRAMPS = { skin: '#dfa98c', top: '#8b5836', hi: '#c48a5c', dark: '#5e3a24', legs: '#4a4540', hair: '#eceae4', shoe: '#3a2a20' };

export type Mood = 'happy' | 'shock' | 'scared' | 'angry' | 'sad' | 'smug' | 'bored' | 'cute' | 'calm';
export type PersonProps = {
  build: Build; t: number; talk?: number; mood?: Mood; look?: Pt; lh?: Pt; rh?: Pt; walk?: number | null; sit?: boolean; crouch?: number; back?: boolean;
  rim?: string; sweat?: number; head?: number; shadow?: number; hold?: React.ReactNode; holdL?: React.ReactNode; fistL?: boolean; fistR?: boolean; old?: boolean; shut?: boolean; num?: boolean; behind?: boolean;
};

const limb = (a: Pt, b: Pt, len: number, bend: number): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, d = Math.min(D, len * 1.98), h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  const ux = dx / D, uy = dy / D;
  return [a[0] + ux * d / 2 - uy * h * bend, a[1] + uy * d / 2 + ux * h * bend];
};
const path = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');
const Limb: React.FC<{ a: Pt; m: Pt; b: Pt; w: number; w2: number; c: string; hi?: string }> = ({ a, m, b, w, w2, c, hi }) => <g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={path([a, m])} stroke={INK} strokeWidth={w + 8} /><path d={path([m, b])} stroke={INK} strokeWidth={w2 + 8} />
  <path d={path([a, m])} stroke={c} strokeWidth={w} /><path d={path([m, b])} stroke={c} strokeWidth={w2} />
  {hi && <path d={path([a, m, b])} stroke={hi} strokeWidth={w2 * 0.16} opacity={0.55} transform={`translate(${w2 * 0.24},${-w2 * 0.1})`} />}
</g>;

export const Mitt: React.FC<{ p: Pt; r: number; skin: string; fist?: boolean; s: number; rot?: number }> = ({ p, r, skin, fist, s, rot = 0 }) => <g transform={`translate(${p[0]},${p[1]}) rotate(${rot}) scale(${s * r / 30},${r / 30})`} fill={skin} stroke={INK} strokeWidth={Math.max(3, 150 / r)} strokeLinejoin="round">
  {fist ? <><rect x={-29} y={-26} width={58} height={54} rx={20} /><path d="M-12,8 V26 M4,8 V27 M19,6 V24" fill="none" /></>
    : <><path d="M-24,-20 Q0,-30 24,-18 L28,10 Q30,38 20,40 Q14,40 13,24 L12,42 Q4,50 0,40 L-1,26 L-3,42 Q-12,50 -16,38 L-16,22 Q-20,36 -27,30 Q-32,24 -28,4Z" /><path d="M-24,-6 Q-44,2 -40,18 Q-34,24 -26,10" /></>}
</g>;

/** head centred on (0,0), 124 wide */
export const Head: React.FC<{ who: 'hero' | 'gramps' | 'neighbour'; build: Build; t: number; talk: number; mood: Mood; look: Pt; back?: boolean; rim?: string; sweat?: number; old?: boolean; shut?: boolean }> = ({ who, build, t, talk, mood, look, back, rim = '#ffd59a', sweat = 0, old, shut }) => {
  const c = who === 'hero' ? HERO : who === 'neighbour' ? NEIGHBOUR : GRAMPS, ph = (t + (who === 'hero' ? 30 : 41)) % 108, blink = !shut && ph < 7 ? 1 - Math.abs(ph - 3.5) / 3.5 : 0;
  const m = mood === 'calm' ? 'calm' : mood, big = build === 'big';
  const shape = big ? 'M-58,-18 Q-60,-70 0,-70 Q60,-70 58,-18 L56,34 Q48,66 22,72 L-22,72 Q-48,66 -56,34Z' : build === 'kid' ? 'M-62,-6 Q-64,-68 0,-68 Q64,-68 62,-6 Q60,62 0,66 Q-60,62 -62,-6Z' : 'M-57,-14 Q-58,-70 0,-70 Q58,-70 57,-14 Q56,42 26,64 Q0,76 -26,64 Q-56,42 -57,-14Z';
  return <g>
    <ellipse cx={-60} cy={2} rx={13} ry={19} fill={c.skin} stroke={INK} strokeWidth={5} /><ellipse cx={60} cy={2} rx={13} ry={19} fill={c.skin} stroke={INK} strokeWidth={5} />
    <path d={shape} fill={c.skin} stroke={INK} strokeWidth={5.5} />
    <path d="M42,-42 Q58,-8 48,32 Q40,52 22,62" fill="none" stroke={rim} strokeWidth={9} strokeLinecap="round" opacity={0.65} />
    <path d="M-50,-20 Q-52,30 -24,58" fill="none" stroke={mix(c.skin, INK, 0.35)} strokeWidth={9} strokeLinecap="round" opacity={0.4} />
    {!back && <g transform="translate(0,3) scale(0.96)"><Face mood={m as any} look={look} talk={talk} blink={blink} skin={c.skin} f={t} /></g>}
    {!back && shut && <g transform="translate(0,3) scale(0.96)">{[-25, 25].map((x) => <g key={x}><ellipse cx={x} cy={-14} rx={24} ry={28} fill={c.skin} /><path d={`M${x - 16},-12 Q${x},2 ${x + 16},-12`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>)}</g>}
    {!back && <path d="M-4,6 Q-10,19 2,20" fill="none" stroke={mix(c.skin, INK, 0.45)} strokeWidth={4.5} strokeLinecap="round" />}
    {who !== 'gramps' ? <g>
      <path d={back ? 'M-64,30 Q-76,-78 0,-80 Q76,-78 64,30 Q34,58 0,50 Q-34,58 -64,30Z' : build === 'kid' ? 'M-66,-4 Q-78,-80 0,-80 Q76,-80 66,-6 Q58,-38 36,-44 Q34,-30 18,-30 Q22,-42 14,-50 Q-8,-28 -40,-36 Q-58,-28 -66,-4Z' : 'M-62,-14 Q-70,-84 4,-82 Q70,-80 62,-16 Q54,-48 34,-54 Q-2,-44 -32,-56 Q-54,-46 -62,-14Z'} fill={c.hair} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d={`M-4,-76 Q-12,-112 20,-122 Q${8 + Math.sin(t / 19)},-104 16,-78Z`} fill={c.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M14,-72 Q40,-68 52,-48" fill="none" stroke="#e8935a" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
      {big && !back && <path d="M-44,44 Q-30,70 0,70 Q30,70 44,44" fill="none" stroke={mix(c.hair, c.skin, 0.5)} strokeWidth={9} strokeLinecap="round" opacity={0.35} />}
    </g> : <g>
      {back ? <path d="M-62,20 Q-70,-30 -44,-36 Q0,-10 44,-36 Q70,-30 62,20 Q30,52 0,48 Q-30,52 -62,20Z" fill={c.hair} stroke={INK} strokeWidth={5} />
        : <><path d="M-58,-34 Q-84,-30 -72,0 Q-84,14 -62,22 Q-56,-6 -50,-30Z M58,-34 Q84,-30 72,0 Q84,14 62,22 Q56,-6 50,-30Z" fill={c.hair} stroke={INK} strokeWidth={4.5} />
          <path d="M-14,-68 Q-4,-88 8,-70 M6,-69 Q20,-84 26,-64" fill="none" stroke={c.hair} strokeWidth={6} strokeLinecap="round" />
          <g fill="none" stroke="#5a4a3a" strokeWidth={4.5}><circle cx={-25} cy={-11} r={27} /><circle cx={25} cy={-11} r={27} /><path d="M-52,-14 L-62,-8 M52,-14 L62,-8" /></g>
          <path d="M0,22 Q-16,12 -38,26 Q-26,34 0,27 Q26,34 38,26 Q16,12 0,22Z" fill={c.hair} stroke={INK} strokeWidth={3.5} /></>}
      {old && !back && <path d="M-40,-52 Q0,-60 40,-52 M-30,-62 Q0,-68 30,-62 M-44,30 Q-36,40 -38,50 M44,30 Q36,40 38,50" fill="none" stroke={mix(c.skin, INK, 0.35)} strokeWidth={3} strokeLinecap="round" />}
    </g>}
    {sweat > 0 && [0, 1, 2].map((i) => { const p = ((t * 1.0 + i * 13) % 22) / 22; return <path key={i} transform={`translate(${[-44, 46, 12][i]},${-40 + p * p * 190}) scale(${1 + sweat * 0.3})`} d="M0,-16 C9,0 10,5 10,10 A10,10 0 1 1 -10,10 C-10,5 -9,0 0,-16Z" fill="#a8e8ff" stroke={INK} strokeWidth={3} opacity={1 - p * 0.6} />; })}
  </g>;
};

export const Person: React.FC<PersonProps & { who: 'hero' | 'gramps' | 'neighbour' }> = (p) => {
  const { who, build, t, talk = 0, mood = 'calm', look = [0, 0.05], walk, sit, crouch = 0, back, rim = '#ffd59a', shadow = 0.45, old, num } = p;
  const B = BODY[build], c = who === 'hero' ? HERO : who === 'neighbour' ? NEIGHBOUR : GRAMPS, big = build === 'big', stoop = who === 'gramps' && old ? 1 : 0;
  const breathe = Math.sin(t / (big ? 27 : 19)) * (big ? 3.4 : 2);
  const ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * (big ? 4 : 9);
  const legH = sit ? B.leg * 0.42 : B.leg * (1 - crouch * 0.5);
  const hipY = -legH - bob, shY = hipY - B.torso * (1 - crouch * 0.1) - breathe + stoop * 18;
  const headY = shY - (big ? 52 : build === 'kid' ? 56 : 58) * B.head + stoop * 22;
  const sL: Pt = [-B.sh * 0.84, shY + B.arm * 0.55], sR: Pt = [B.sh * 0.84, shY + B.arm * 0.55];
  const restL: Pt = [-B.sh - B.arm * 0.3, sL[1] + B.armLen * 1.82 - (walk == null ? 0 : Math.max(0, Math.sin(ph)) * 24)], restR: Pt = [B.sh + B.arm * 0.3, sR[1] + B.armLen * 1.82 - (walk == null ? 0 : Math.max(0, -Math.sin(ph)) * 24)];
  const hL = p.lh ?? restL, hR = p.rh ?? restR;
  // elbows always point away from the body, also with the arms up
  const elbow = (sh: Pt, h: Pt, side: 1 | -1): Pt => { const x = limb(sh, h, B.armLen, 1), y = limb(sh, h, B.armLen, -1); return x[0] * side + x[1] * 0.3 > y[0] * side + y[1] * 0.3 ? x : y; };
  const eL = elbow(sL, hL, -1), eR = elbow(sR, hR, 1);
  const leg = (s: 1 | -1) => {
    const lift = walk == null ? 0 : Math.max(0, Math.sin(ph) * s) * (big ? 30 : 34);
    const top: Pt = [s * B.waist * 0.48, hipY + 4];
    const foot: Pt = [s * (sit ? B.stance * 1.9 : B.stance * (1 + crouch * 0.8)), -12 - lift];
    const knee: Pt = sit ? [s * B.stance * 2, hipY + 16] : [(top[0] + foot[0]) / 2 + s * crouch * B.leg * 0.55, (top[1] + foot[1]) / 2];
    return <g key={s}><Limb a={top} m={knee} b={foot} w={B.legW * 1.1} w2={B.legW * 0.82} c={c.legs} hi={rim} />
      <path transform={`translate(${foot[0]},${foot[1]}) scale(${s * B.legW / 40},${B.legW / 40})`} d="M-22,-12 Q0,-22 18,-12 Q44,-8 44,8 Q42,16 30,16 H-22Z" fill={c.shoe} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>;
  };
  const W = B.waist, S = B.sh, T = shY, H = hipY;
  const torso = big ? `M${-S * 0.34},${T - 46} Q${-S * 0.62},${T - 22} ${-S * 0.92},${T - 4} Q${-S * 1.13},${T + 18} ${-S * 0.98},${T + 76} C${-S * 0.82},${T + 118} ${-W * 0.9},${H - 80} ${-W},${H + 18} Q0,${H + 46} ${W},${H + 18} C${W * 0.9},${H - 80} ${S * 0.82},${T + 118} ${S * 0.98},${T + 76} Q${S * 1.13},${T + 18} ${S * 0.92},${T - 4} Q${S * 0.62},${T - 22} ${S * 0.34},${T - 46}Z`
    : `M${-S * 0.3},${T - 10} Q${-S},${T - 8} ${-S},${T + 34} L${-W},${H + 14} Q0,${H + 30} ${W},${H + 14} L${S},${T + 34} Q${S},${T - 8} ${S * 0.3},${T - 10}Z`;
  const armW = B.arm, sleeveL = <Limb a={sL} m={eL} b={hL} w={armW} w2={big ? armW * 0.82 : armW * 0.86} c={c.top} hi={rim} />, sleeveR = <Limb a={sR} m={eR} b={hR} w={armW} w2={big ? armW * 0.82 : armW * 0.86} c={c.top} hi={rim} />;
  const cuff = (e: Pt, h: Pt, k: string) => { const a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI; return <rect key={k} x={-armW * 0.34} y={-armW * 0.45} width={armW * 0.36} height={armW * 0.9} rx={armW * 0.14} fill={c.dark} stroke={INK} strokeWidth={4} transform={`translate(${h[0]},${h[1]}) rotate(${a}) translate(${-B.hand * 0.6},0)`} />; };
  const arms = <g>
    {sleeveL}{cuff(eL, hL, 'l')}<Mitt p={hL} r={B.hand} skin={c.skin} s={1} fist={p.fistL} />{p.holdL && <g transform={`translate(${hL[0]},${hL[1]})`}>{p.holdL}</g>}
    {sleeveR}{cuff(eR, hR, 'r')}<Mitt p={hR} r={B.hand} skin={c.skin} s={-1} fist={p.fistR} />{p.hold && <g transform={`translate(${hR[0]},${hR[1]})`}>{p.hold}</g>}
  </g>;
  return <g>
    {shadow > 0 && <ellipse cx={0} cy={2} rx={S * 1.35} ry={big ? 30 : 16} fill="#080306" opacity={shadow} />}
    {leg(-1)}{leg(1)}
    {p.behind && arms}
    <path d={`M${-W - 2},${H - 6} Q0,${H + 8} ${W + 2},${H - 6} L${W},${H + 26} Q0,${H + 44} ${-W},${H + 26}Z`} fill={c.legs} stroke={INK} strokeWidth={5} />
    <path d={torso} fill={c.top} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${S * 0.86},${T + 14} C${S * 1.02},${T + 60} ${S * 0.6},${T + 120} ${W * 0.82},${H - 8}`} fill="none" stroke={rim} strokeWidth={big ? 14 : 9} strokeLinecap="round" opacity={0.7} />
    <path d={`M${-S * 0.8},${T + 50} C${-S * 0.66},${T + 120} ${-W * 0.78},${H - 60} ${-W * 0.8},${H - 2}`} fill="none" stroke={c.dark} strokeWidth={big ? 26 : 14} strokeLinecap="round" opacity={0.8} />
    <path d={`M${-W * 0.97},${H + 2} Q0,${H + 26} ${W * 0.97},${H + 2}`} fill="none" stroke={c.dark} strokeWidth={big ? 22 : 15} />
    {big && !back && <path d={`M${-S * 0.66},${T + 82} Q${-S * 0.34},${T + 116} -8,${T + 86} M${S * 0.66},${T + 82} Q${S * 0.34},${T + 116} 8,${T + 86} M0,${T + 46} V${T + 84}`} fill="none" stroke={c.dark} strokeWidth={9} strokeLinecap="round" />}
    {who === 'gramps' && !back && <g><path d={`M-26,${T - 8} L0,${T + 46} L26,${T - 8}Z`} fill="#e9dfc8" stroke={INK} strokeWidth={4} /><path d={`M0,${T + 46} V${H + 16}`} stroke={INK} strokeWidth={4} />{[0, 1, 2].map((i) => <circle key={i} cx={12} cy={T + 60 + i * 30} r={6} fill="#e8c36a" stroke={INK} strokeWidth={3} />)}</g>}
    {who !== 'gramps' && !back && <path d={`M${-S * 0.32},${T - (big ? 40 : 8)} Q0,${T + (big ? 14 : 30)} ${S * 0.32},${T - (big ? 40 : 8)}`} fill="none" stroke={c.dark} strokeWidth={big ? 20 : 12} strokeLinecap="round" />}
    {num && <text x={0} y={T + 170} textAnchor="middle" fontSize={76} fontWeight={900} fontFamily="Impact" fill="#fff" opacity={0.92}>100x</text>}
    <path d={`M${-S * 0.2},${headY + 40} L${-S * 0.2},${T} M0,0`} fill="none" />
    <rect x={big ? -44 : -17} y={headY + 34} width={big ? 88 : 34} height={big ? 56 : 32} fill={mix(c.skin, INK, 0.2)} stroke={INK} strokeWidth={5} />
    <g transform={`translate(${stoop * 6},${headY}) rotate(${(p.head ?? 0) + (talk > 0.1 ? Math.sin(t / 6) * 1.8 : 0)}) scale(${B.head})`}><Head who={who} build={build} t={t} talk={talk} mood={mood} look={look} back={back} rim={rim} sweat={p.sweat} old={old} shut={p.shut} /></g>
    {!p.behind && arms}
  </g>;
};

/** height of the head centre above the feet, to aim cameras and props */
export const headHeight = (b: Build) => BODY[b].leg + BODY[b].torso + (b === 'big' ? 43 : 55);
