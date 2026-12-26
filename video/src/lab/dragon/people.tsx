// You (from a baby to sixteen) and the people who climb the mountain. Origin at the feet, facing right.
import React from 'react';
import { clamp, lerp, Glow } from '../monster/fx';
import { INK, FIRE } from './art';

type Pt = [number, number];
const limb = (a: Pt, b: Pt, len: number, bend: number): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = Math.min(l, len * 1.99), h = Math.sqrt(Math.max(0, len * len - d * d / 4));
  return [a[0] + dx / l * d / 2 - dy / l * h * bend, a[1] + dy / l * d / 2 + dx / l * h * bend];
};
const Line: React.FC<{ pts: Pt[]; w: number; c: string }> = ({ pts, w, c }) => { const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(''); return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 7} /><path d={d} stroke={c} strokeWidth={w} /></g>; };

export type Mood = 'calm' | 'happy' | 'sad' | 'shock' | 'angry' | 'soft' | 'cry' | 'proud' | 'ill';
/** a face 100 wide, three-quarter to the right */
export const Vis: React.FC<{ mood: Mood; talk: number; t: number; look?: Pt; beard?: string; old?: boolean; skin: string; nobrows?: boolean }> = ({ mood, talk, t, look = [0, 0], beard, old, skin, nobrows }) => {
  const blink = (t + 23) % 101 < 5 || mood === 'soft';
  const eye = (x: number) => <g transform={`translate(${x},-6)`}>
    {mood === 'shock' ? <><ellipse rx={10} ry={12} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={look[0] * 3} cy={look[1] * 3} r={4.5} fill={INK} /></>
      : blink ? <path d={`M-9,0 Q0,${mood === 'soft' || mood === 'happy' ? -9 : 5} 9,0`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      : <><ellipse cx={look[0] * 3} cy={look[1] * 3} rx={6} ry={mood === 'angry' || mood === 'ill' ? 5 : 8} fill={INK} /><circle cx={look[0] * 3 - 2} cy={look[1] * 3 - 3} r={2.4} fill="#fff" /></>}
    {!nobrows && <path d={mood === 'sad' || mood === 'cry' || mood === 'ill' ? (x < 10 ? 'M-12,-15 L10,-24' : 'M-10,-24 L12,-15') : mood === 'angry' || mood === 'proud' ? (x < 10 ? 'M-12,-24 L11,-15' : 'M-11,-15 L12,-24') : mood === 'shock' ? 'M-11,-23 Q0,-31 11,-23' : 'M-11,-19 Q0,-24 11,-19'} fill="none" stroke={old ? '#d9d9dd' : '#2a1712'} strokeWidth={old ? 8 : 6} strokeLinecap="round" />}
  </g>;
  const o = Math.max(0, talk);
  return <g>
    {beard && <path d="M-34,10 Q-30,72 8,78 Q46,72 46,10 Q30,30 8,26 Q-16,30 -34,10Z" fill={beard} stroke={INK} strokeWidth={4} />}
    {eye(-6)}{eye(30)}
    <path d="M14,2 L20,17 L10,18" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.65} />
    {o > 0.1 ? <ellipse cx={11} cy={31} rx={9} ry={3 + o * 10} fill="#48121a" stroke={INK} strokeWidth={3} />
      : mood === 'shock' ? <ellipse cx={11} cy={33} rx={8} ry={11} fill="#48121a" stroke={INK} strokeWidth={3} />
      : <path d={mood === 'happy' || mood === 'soft' ? 'M-2,27 Q11,40 25,26' : mood === 'sad' || mood === 'cry' || mood === 'ill' ? 'M0,34 Q11,25 23,34' : mood === 'angry' || mood === 'proud' ? 'M0,31 L23,29' : 'M1,29 Q11,34 22,29'} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
    {(mood === 'happy' || mood === 'soft' || mood === 'ill' || mood === 'cry') && <><ellipse cx={-20} cy={18} rx={11} ry={7} fill="#e8605a" opacity={0.45} /><ellipse cx={42} cy={17} rx={8} ry={6} fill="#e8605a" opacity={0.45} /></>}
    {mood === 'cry' && [-6, 30].map((x, i) => { const p = ((t + i * 13) % 30) / 30; return <path key={i} transform={`translate(${x},${6 + p * 40})`} d="M0,-9 Q7,2 0,6 Q-7,2 0,-9Z" fill="#a8e0ff" opacity={1 - p} />; })}
  </g>;
};

export type KidP = { age?: number; t: number; mood?: Mood; talk?: number; handR?: Pt; handL?: Pt; sit?: boolean; walk?: number | null; open?: boolean; stone?: boolean; wings?: number; look?: Pt; scarf?: boolean; back?: boolean; rim?: boolean; nobrows?: boolean };
/** you: age 1..16 decides size and proportions. Hands are given relative to the feet at adult height 360. */
export const Kid: React.FC<KidP> = ({ age = 16, t, mood = 'calm', talk = 0, handR, handL, sit, walk, open, stone, wings = 0, look, scarf = true, back, rim = true, nobrows }) => {
  const k = clamp((age - 1) / 15), H = lerp(170, 400, Math.pow(k, 0.8)), hr = lerp(46, 50, k), leg = H * lerp(0.26, 0.45, k), torso = H - leg - hr * 1.75;
  const br = Math.sin(t / 19) * 2, ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : -Math.abs(Math.sin(ph)) * 7;
  const hip: Pt = [0, (sit ? -H * 0.1 : -leg) + bob], sh: Pt = [4, hip[1] - torso + br], head: Pt = [8, sh[1] - hr * 0.95];
  const skin = '#e0a882', coat = '#7d5138', coatH = '#a9754c', pants = '#3a2c35', hair = '#3a1f18';
  const armL = H * 0.2, W = lerp(22, 30, k);
  const hand = (side: 1 | -1, given?: Pt): Pt => given ?? (open ? [side * H * 0.42, sh[1] + H * 0.08] : sit ? [side * 26 + 30, hip[1] - 14] : [side * W * 1.7 + 6 + (walk == null ? 0 : Math.sin(ph) * side * 30), hip[1] + 14]);
  const R = hand(1, handR), L = hand(-1, handL);
  const shR: Pt = [sh[0] + W * 0.75, sh[1] + 16], shL: Pt = [sh[0] - W * 0.75, sh[1] + 16];
  const foot = (side: 1 | -1): Pt => sit ? [side * 24 + leg * 0.95, -6] : walk == null ? [side * W * 0.7, 0] : [Math.sin(ph) * side * leg * 0.42, -Math.max(0, Math.cos(ph) * side) * 22];
  const arm = (s: Pt, h: Pt, side: number, dark?: boolean) => <g><Line pts={[s, limb(s, h, armL, handR || handL || open ? side * 0.35 : side), h]} w={lerp(17, 23, k)} c={dark ? '#633e2b' : coat} />
    {open ? <g transform={`translate(${h[0]},${h[1]}) scale(${side * lerp(0.85, 1, k)},${lerp(0.85, 1, k)})`} strokeLinecap="round" fill="none">
      {[[INK, 15], [skin, 8]].map(([c, w]) => <path key={w} d="M-9,-6 L-13,-29 M-2,-9 L-2,-35 M6,-9 L9,-34 M12,-4 L19,-25 M-10,6 L-25,-4" stroke={c as string} strokeWidth={w as number} />)}
      <ellipse cx={1} cy={1} rx={15} ry={16} fill={skin} stroke={INK} strokeWidth={3.5} /><path d="M-9,4 Q0,-2 10,-4" stroke="#a86a52" strokeWidth={3} /></g>
      : <circle cx={h[0]} cy={h[1]} r={lerp(12, 15, k)} fill={skin} stroke={INK} strokeWidth={4} />}</g>;
  return <g>
    {wings > 0 && [-1, 1].map((s) => <g key={s} transform={`translate(${s * 14},${sh[1] + 26}) scale(${s * wings},${wings}) rotate(${Math.sin(t / 5) * 9})`}><path d="M0,0 L30,-80 L130,-110 Q104,-78 116,-44 Q82,-52 80,-8 Q48,-30 32,8Z" fill="#8a3a22" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M0,0 L30,-80 L130,-110 M30,-80 L116,-44 M30,-80 L80,-8" fill="none" stroke="#e0b070" strokeWidth={5} /></g>)}
    {arm(shL, L, -1, true)}
    {[-1, 1].map((s) => { const f = foot(s as 1); const hp: Pt = [s * W * 0.45, hip[1]]; return <g key={s}><Line pts={[hp, limb(hp, f, leg * 0.52, sit ? -1 : -0.25), f]} w={lerp(22, 28, k)} c={pants} /><ellipse cx={f[0] + 10} cy={f[1] - 6} rx={lerp(20, 27, k)} ry={12} fill="#54341f" stroke={INK} strokeWidth={4} /></g>; })}
    {/* coat of fur and blanket */}
    <path d={`M${sh[0] - W},${sh[1]} Q${sh[0]},${sh[1] - 18} ${sh[0] + W},${sh[1]} L${hip[0] + W * 1.35},${hip[1] + 24} L${hip[0] + W * 0.7},${hip[1] + 14} L${hip[0] + W * 0.2},${hip[1] + 30} L${hip[0] - W * 0.5},${hip[1] + 16} L${hip[0] - W * 1.35},${hip[1] + 26}Z`} fill={coat} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${sh[0] + W * 0.55},${sh[1] + 6} L${hip[0] + W * 1.05},${hip[1] + 14}`} stroke={coatH} strokeWidth={9} strokeLinecap="round" />
    <path d={`M${hip[0] - W * 1.1},${hip[1] - torso * 0.22} L${hip[0] + W * 1.12},${hip[1] - torso * 0.22}`} stroke="#c9a25a" strokeWidth={9} />
    {scarf && <g><path d={`M${sh[0] - W * 1.05},${sh[1] + 2} Q${sh[0] + 4},${sh[1] + 36} ${sh[0] + W * 1.05},${sh[1]} L${sh[0] + W * 0.8},${sh[1] - 16} L${sh[0] - W * 0.8},${sh[1] - 16}Z`} fill="#d9cdb2" stroke={INK} strokeWidth={4} /><path d={`M${sh[0] - W * 0.8},${sh[1] + 12} l${-10 + Math.sin(t / 15) * 4},${torso * 0.55} l22,4 l8,${-torso * 0.5}Z`} fill="#d9cdb2" stroke={INK} strokeWidth={4} /><path d={`M${sh[0] - W * 0.8},${sh[1] + 12 + torso * 0.4} l18,3`} stroke="#c0573a" strokeWidth={6} /></g>}
    <g transform={`translate(${head[0]},${head[1]}) scale(${hr / 50})`}>
      <path d="M-52,-4 Q-66,-72 2,-70 Q62,-70 56,-2 Q60,40 44,44 L-46,48 Q-66,30 -52,-4Z" fill={hair} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={4} cy={4} rx={45} ry={48} fill={skin} stroke={INK} strokeWidth={4.5} />
      {back ? <path d="M-48,0 Q-52,-58 4,-58 Q56,-58 52,4 Q40,56 0,52 Q-40,56 -48,0Z" fill={hair} stroke={INK} strokeWidth={4} /> : <g transform="translate(0,6)"><Vis mood={mood} talk={talk} t={t} look={look} skin={skin} nobrows={nobrows} /></g>}
      <path d={`M-48,0 Q-56,-64 8,-62 Q56,-60 52,-10 Q36,-22 28,-36 Q16,-20 -6,-22 Q4,-30 2,-36 Q-22,-16 -34,-8 Q-40,6 -38,18Z`} fill={hair} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M-4,-62 q8,-26 ${26 + Math.sin(t / 13) * 4},-22 q-16,6 -12,20`} fill={hair} stroke={INK} strokeWidth={3} />
      {rim && <path d="M38,-30 Q56,2 36,38" fill="none" stroke="#ffc890" strokeWidth={6} opacity={0.6} strokeLinecap="round" />}
    </g>
    {arm(shR, R, 1)}
    {stone && <Stone x={R[0] + 8} y={R[1] - 10} s={0.75} glow={1} t={t} uid={'ks'} />}
  </g>;
};

export const Stone: React.FC<{ x?: number; y?: number; s?: number; glow?: number; t: number; uid: string }> = ({ x = 0, y = 0, s = 1, glow = 0, t, uid }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <Glow id={uid + 'sg'} x={0} y={0} r={110 + Math.sin(t / 9) * 8} c={FIRE} o={glow} />}
    <path d="M-36,4 Q-34,-26 2,-28 Q38,-26 38,2 Q34,26 0,27 Q-34,26 -36,4Z" fill="#171019" stroke={INK} strokeWidth={5} />
    <path d="M-22,-12 Q-6,-24 16,-18" fill="none" stroke="#8aa0c8" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <path d="M-12,14 Q4,4 24,8" fill="none" stroke={FIRE} strokeWidth={3} opacity={glow} />
  </g>
);

/** the baby in the blanket; origin = middle of the bundle */
export const Baby: React.FC<{ t: number; awake?: boolean; talk?: number; stones?: boolean; uid: string; cry?: boolean }> = ({ t, awake, talk = 0, stones = true, uid, cry }) => {
  const br = 1 + Math.sin(t / 16) * 0.025;
  return <g transform={`scale(${br})`}>
    <path d="M-92,10 C-100,-40 -30,-62 30,-48 C90,-36 112,10 80,40 C30,66 -70,60 -92,10Z" fill="#d9cdb2" stroke={INK} strokeWidth={6} />
    <path d="M-78,20 C-30,-6 30,44 84,32 M-60,44 C-20,20 10,56 40,54" fill="none" stroke="#a89878" strokeWidth={5} />
    <path d="M-84,-8 C-40,6 10,-22 40,-44" fill="none" stroke="#c0573a" strokeWidth={9} />
    {stones && [[-34, 30], [8, 38], [48, 22]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={18} ry={13} fill="#1c1520" stroke={INK} strokeWidth={4} /><path d={`M${x - 9},${y - 5} q7,-5 15,-2`} fill="none" stroke="#9ab0d8" strokeWidth={3} strokeLinecap="round" /><path d={`M${x - 20},${y} h-6 M${x + 20},${y} h6 M${x},${y - 14} v-5`} stroke="#8a6a3a" strokeWidth={3} /></g>)}
    <circle cx={38} cy={-30} r={35} fill="#e8b290" stroke={INK} strokeWidth={5} />
    <path d="M14,-55 q22,-22 46,-6 q-8,-2 -10,6" fill="none" stroke="#3a1f18" strokeWidth={6} strokeLinecap="round" />
    <g transform="translate(40,-24) scale(0.55)"><Vis mood={cry ? 'cry' : awake ? 'calm' : 'soft'} talk={cry ? 0.8 : talk} t={t} skin="#e8b290" /></g>
    <Glow id={uid + 'bg'} x={0} y={20} r={150} c={FIRE} o={0.25} />
  </g>;
};

export type FolkP = { who?: 'orrin' | 'bren' | 'a' | 'b' | 'c'; t: number; mood?: Mood; talk?: number; hold?: 'spear' | 'torch' | 'none' | 'blanket' | 'egg'; aim?: number; walk?: number | null; kneel?: boolean; hand?: Pt; young?: boolean; sil?: boolean; uid: string };
const FOLK = { orrin: ['#3c4a63', '#8a92a8', '#c9ced6'], bren: ['#4c6248', '#7f9a72', ''], a: ['#5a4650', '#8a707a', ''], b: ['#4a5a6c', '#7890a8', '#5a3a28'], c: ['#6a5038', '#a07c58', ''] } as const;
export const Folk: React.FC<FolkP> = ({ who = 'a', t, mood = 'calm', talk = 0, hold = 'spear', aim = 0, walk, kneel, hand, young, sil, uid }) => {
  const [coat, hi, beard0] = FOLK[who], beard = who === 'orrin' && young ? '#5a3a28' : beard0;
  const br = Math.sin(t / 22 + coat.charCodeAt(2)) * 2.4, ph = walk == null ? 0 : walk * Math.PI * 2, bob = walk == null ? 0 : -Math.abs(Math.sin(ph)) * 9;
  const hipY = (kneel ? -110 : -190) + bob, sh: Pt = [6, hipY - 150 + br], head: Pt = [14, sh[1] - 50], skin = who === 'b' ? '#a8714f' : '#d99f7c';
  const H: Pt = hand ?? (hold === 'spear' ? [lerp(70, 130, aim), lerp(sh[1] + 80, sh[1] + 70, aim)] : hold === 'torch' ? [96, sh[1] + 4] : hold === 'blanket' || hold === 'egg' ? [104, sh[1] + 90] : [34, hipY + 30]);
  const c = sil ? '#0d0a14' : coat;
  const foot = (s: number): Pt => kneel ? (s > 0 ? [66, 0] : [-90, -6]) : walk == null ? [s * 30, 0] : [Math.sin(ph) * s * 74, -Math.max(0, Math.cos(ph) * s) * 30];
  const spearA = lerp(-78, -8, aim);
  return <g>
    {[-1, 1].map((s) => { const f = foot(s), hp: Pt = [s * 18, hipY]; return <g key={s}><Line pts={[hp, limb(hp, f, 100, -0.3), f]} w={34} c={sil ? c : '#2b2630'} /><ellipse cx={f[0] + 12} cy={f[1] - 8} rx={32} ry={15} fill={sil ? c : '#3a2a20'} stroke={INK} strokeWidth={4} /></g>; })}
    <path d={`M${sh[0] - 46},${sh[1]} Q${sh[0]},${sh[1] - 30} ${sh[0] + 48},${sh[1] + 4} L${66},${hipY + 70} Q0,${hipY + 92} -70,${hipY + 68}Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {!sil && <path d={`M${sh[0] + 28},${sh[1] + 12} L48,${hipY + 54} M-44,${hipY - 30} L52,${hipY - 30}`} fill="none" stroke={hi} strokeWidth={11} strokeLinecap="round" />}
    <g transform={`translate(${head[0]},${head[1]})`}>
      <path d="M-58,34 Q-76,-70 4,-72 Q72,-68 54,30 Q0,60 -58,34Z" fill={c} stroke={INK} strokeWidth={6} />
      {!sil && <><ellipse cx={8} cy={0} rx={39} ry={45} fill={skin} stroke={INK} strokeWidth={4.5} />
        <g transform="translate(2,0) scale(0.88)"><Vis mood={mood} talk={talk} t={t + coat.charCodeAt(1)} beard={beard || undefined} old={who === 'orrin' && !young} skin={skin} /></g>
        {who === 'bren' && <path d="M-34,-4 q-20,40 -4,84 q12,-6 8,-22 q10,-10 0,-24 q8,-14 -4,-34Z" fill="#b8662e" stroke={INK} strokeWidth={4} />}
        <path d="M-32,-16 Q-14,-54 24,-44 Q46,-36 49,-14 Q10,-34 -32,-16Z" fill={who === 'orrin' && !young ? '#aab0ba' : who === 'bren' ? '#b8662e' : '#2e1e18'} stroke={INK} strokeWidth={3.5} /></>}
      <path d="M-50,-20 Q-30,-76 12,-70 Q60,-60 52,-12" fill="none" stroke={sil ? FIRE : '#ffb070'} strokeWidth={5} opacity={0.7} />
    </g>
    {hold === 'spear' && <g transform={`translate(${H[0]},${H[1]}) rotate(${spearA})`}><path d="M-200,0 H230" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M-200,0 H230" stroke={sil ? '#1a1218' : '#8a5a34'} strokeWidth={9} strokeLinecap="round" /><path d="M222,-19 L296,0 L222,19 L234,0Z" fill="#cfdcea" stroke={INK} strokeWidth={5} /></g>}
    <Line pts={[[sh[0] + 20, sh[1] + 22], limb([sh[0] + 20, sh[1] + 22], H, 80, 0.7), H]} w={30} c={c} />
    <circle cx={H[0]} cy={H[1]} r={18} fill={sil ? c : who === 'orrin' ? '#c4766a' : skin} stroke={INK} strokeWidth={4} />
    {who === 'orrin' && !young && !sil && <path d={`M${H[0] - 10},${H[1] - 6} q8,8 2,16 M${H[0] + 2},${H[1] - 10} q8,8 3,18`} stroke="#8a3a34" strokeWidth={3} fill="none" />}
    {hold === 'torch' && <g transform={`translate(${H[0]},${H[1]})`}><path d="M-10,50 L8,-74" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M-10,50 L8,-74" stroke="#7a4a28" strokeWidth={11} strokeLinecap="round" /><Flame x={9} y={-82} s={1} t={t} uid={uid} /></g>}
  </g>;
};

export const Flame: React.FC<{ x: number; y: number; s?: number; t: number; uid: string; glow?: number }> = ({ x, y, s = 1, t, uid, glow = 0.7 }) => {
  const w = Math.sin(t / 3.1 + x) * 7, h = 1 + Math.sin(t / 4.3 + y) * 0.13;
  return <g transform={`translate(${x},${y}) scale(${s},${s * h})`}>
    <Glow id={uid + 'fl'} x={0} y={-24} r={170} c={FIRE} o={glow} />
    <path d={`M-28,4 C-36,-30 -6,-44 ${w},-96 C10,-56 40,-34 28,4 Q0,26 -28,4Z`} fill="#ff6a1f" />
    <path d={`M-15,8 C-20,-16 -2,-28 ${w * 0.6},-60 C8,-32 24,-16 15,8 Q0,18 -15,8Z`} fill="#ffd25a" />
    <ellipse cy={4} rx={7} ry={11} fill="#fff6c8" />
  </g>;
};
