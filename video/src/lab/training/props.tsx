// Things. Each draws around its own origin (for things that stand: bottom centre).
import React from 'react';
import { Glow, Grad, rnd, clamp, lerp, FONT } from '../monster/fx';
import { INK } from './people';

export type PP = { t: number; f: number; u: number; dur: number; uid: string; o: any; talk: number };
const S = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

const Table: React.FC<PP> = ({ o }) => { const w = (o.w ?? 700) / 2, h = o.h ?? 230; return <g>
  {[-w + 50, w - 80].map((x) => <rect key={x} x={x} y={-h + 40} width={34} height={h - 40} fill="#5a3020" {...S()} />)}
  <path d={`M${-w + 40},${-h - 34} H${w - 40} L${w},${-h + 30} H${-w}Z`} fill="#a86a40" {...S(6)} />
  <path d={`M${-w},${-h + 30} H${w} V${-h + 66} H${-w}Z`} fill="#7a4628" {...S(6)} />
  <path d={`M${-w + 50},${-h - 24} H${w - 60}`} stroke="#e8a870" strokeWidth={7} opacity={0.7} strokeLinecap="round" />
  {o.cloth && <path d={`M${-w * 0.5},${-h - 34} h${w} l${w * 0.14},64 v52 h${-w * 1.28} v-52Z`} fill="#c2503c" opacity={0.92} {...S()} />}
</g>; };

/** the hole the spoon made: origin = centre of the hole on the floor */
const Crater: React.FC<PP> = ({ t, uid, o }) => { const r = o.r ?? 190, hot = o.hot ?? 1; return <g>
  <Glow id={`${uid}g`} x={0} y={-30} r={r * 3.2} ry={r * 2} c="#ff8a2a" o={0.9 * hot} />
  <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">{Array.from({ length: 11 }, (_, i) => { const a = i * 0.571 + 0.2, l = r * (1.4 + rnd(i) * 1.1); const up = (y: number) => Math.max(y, -62); /* cracks stay on the table, never over the people behind it */ return <path key={i} d={`M${Math.cos(a) * r * 0.8},${Math.sin(a) * r * 0.26} L${Math.cos(a + 0.12) * l * 0.9},${up(Math.sin(a + 0.12) * l * 0.3)} L${Math.cos(a - 0.05) * l * 1.35},${up(Math.sin(a - 0.05) * l * 0.42)}`} strokeWidth={9 - (i % 3) * 2} />; })}</g>
  {Array.from({ length: 13 }, (_, i) => { const a = i * 0.483, x = Math.cos(a) * r * 1.05, y = Math.sin(a) * r * 0.36; return <path key={i} d={`M${x - 34},${y + 8} L${x - 8},${y - 22 - rnd(i) * 30} L${x + 36},${y - 4} L${x + 10},${y + 16}Z`} fill={i % 2 ? '#8a5434' : '#6a3c24'} {...S(5)} />; })}
  <ellipse rx={r} ry={r * 0.34} fill="#1a0806" {...S(7)} />
  {/* a deep shaft, not a bowl: the far wall in bricks, lit at the edge, then black, one ember far down */}
  <defs><clipPath id={`${uid}hole`}><ellipse rx={r * 0.95} ry={r * 0.31} /></clipPath></defs>
  <g clipPath={`url(#${uid}hole)`}>
    {[0, 1, 2, 3].map((k) => <ellipse key={k} cy={r * (0.075 + k * 0.075)} rx={r * (0.95 - k * 0.09)} ry={r * (0.31 - k * 0.03)} fill={['#ff9a3a', '#a8481c', '#4a1c0e', '#0c0403'][k]} opacity={k === 0 ? 0.35 + 0.65 * hot : 1} />)}
    {[0, 1, 2].map((k) => Array.from({ length: 9 }, (_, i) => { const x = (-0.8 + (i + (k % 2) / 2) * 0.19) * r; return <path key={`${k}${i}`} d={`M${x},${-r * (0.3 - k * 0.075)} v${r * 0.075}`} stroke="#2a0e06" strokeWidth={4} opacity={0.7} />; }))}
    <ellipse cx={r * 0.04} cy={r * 0.24} rx={r * 0.1} ry={r * 0.022} fill="#ffb04a" opacity={0.9 * hot} />
  </g>
  <Grad id={`${uid}b`} stops={[[0, '#ffb04a', 0], [1, '#ffb04a', 0.5]]} />
  <path d={`M${-r * 0.8},0 L${-r * 1.25},${-r * 2.4} H${r * 1.25} L${r * 0.8},0 Q0,${r * 0.3} ${-r * 0.8},0Z`} fill={`url(#${uid}b)`} opacity={0.55 * hot + 0.05 * Math.sin(t / 5)} />
  {Array.from({ length: 16 }, (_, i) => { const p = ((t * (1 + rnd(i)) + i * 23) % 60) / 60; return <circle key={i} cx={(rnd(i + 2) - 0.5) * r * 1.8 + Math.sin(t / 9 + i) * 14} cy={-p * r * 2.2} r={3 + rnd(i) * 5} fill="#ffd27a" opacity={(1 - p) * hot} />; })}
</g>; };

export const SpoonShape: React.FC = () => <g fill="#dfe6ee" {...S(5)}><ellipse cx={0} cy={52} rx={24} ry={34} /><path d="M-7,22 L-6,-60 Q-14,-78 0,-80 Q14,-78 6,-60 L7,22Z" /><ellipse cx={-7} cy={46} rx={7} ry={14} fill="#fff" stroke="none" /></g>;
const Spoon: React.FC<PP> = () => <SpoonShape />;

export const EggShape: React.FC<{ state?: string; t?: number; k?: number }> = ({ state = 'whole', t = 0, k = 1 }) => {
  if (state === 'splat') return <g>
    <path d={`M-150,0 Q-170,-30 -100,-26 Q-90,-70 -40,-40 Q-6,-90 30,-42 Q80,-70 92,-30 Q170,-34 140,4 Q120,30 40,20 Q-20,40 -80,18 Q-140,26 -150,0Z`} fill="#f4f1e4" {...S(5)} />
    <ellipse cx={-6} cy={-14} rx={44} ry={24} fill="#ffb81f" {...S(4)} /><ellipse cx={-18} cy={-22} rx={14} ry={7} fill="#ffe28a" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d="M-14,0 L0,-18 L16,-2Z" fill="#efe0c4" {...S(3)} transform={`translate(${(rnd(i) - 0.5) * 420 * k},${-rnd(i + 3) * 160 * k}) rotate(${rnd(i) * 360})`} />)}
  </g>;
  return <g>
    <path d="M0,-66 C34,-66 50,-16 50,12 C50,46 28,62 0,62 C-28,62 -50,46 -50,12 C-50,-16 -34,-66 0,-66Z" fill="#f4e0c4" {...S(5.5)} />
    <path d="M22,-42 Q40,-14 38,18" fill="none" stroke="#fff8ea" strokeWidth={11} strokeLinecap="round" />
    <path d="M-34,26 Q-20,50 8,52" fill="none" stroke="#c9a880" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    {state === 'crack' && <path d="M-6,-64 L6,-38 L-12,-22 L10,-4 L-2,10 M6,-38 L26,-30 M-12,-22 L-30,-18" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
  </g>;
};
const Egg: React.FC<PP> = ({ o, t }) => <EggShape state={o.state} t={t} />;
const Cup: React.FC<PP> = ({ o }) => <g>
  {o.egg && <g transform="translate(0,-118)"><EggShape state={o.egg === true ? 'whole' : o.egg} /></g>}
  <path d="M-66,-104 H66 Q60,-30 16,-22 L26,-2 H-26 L-16,-22 Q-60,-30 -66,-104Z" fill="#eef4f8" {...S(6)} /><path d="M-58,-72 H58" stroke="#3a78b8" strokeWidth={14} />
</g>;

const Ball: React.FC<PP> = ({ o, t, f, u, dur }) => { const sq = o.squeeze ? Math.max(0, Math.sin(f / 7)) * 0.28 : 0; return <g transform={`scale(${1 + sq},${1 - sq})`}>
  <circle cy={-40} r={40} fill={o.worn ? '#b0685c' : '#e0362c'} {...S(6)} />
  <path d="M-26,-58 Q-10,-76 12,-72" fill="none" stroke="#ff9a8a" strokeWidth={9} strokeLinecap="round" />
  {o.worn && <g fill="none" stroke="#e8c4b4" strokeWidth={4} strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${(rnd(i) - 0.5) * 52},${-40 + (rnd(i + 4) - 0.5) * 52} l${9},${4}`} />)}<ellipse cx={4} cy={-30} rx={18} ry={13} fill="#d8b0a0" stroke="none" opacity={0.7} /></g>}
</g>; };

/** a handwritten page. o.lines = strings; o.shaky = the hand that wrote it shakes */
const Letter: React.FC<PP> = ({ o, f, uid }) => { const L: string[] = o.lines ?? [], n = clamp(f / 40) * L.length; return <g>
  <rect x={-440} y={-330} width={880} height={660} rx={10} fill="#000" opacity={0.3} transform="translate(18,22)" />
  <rect x={-440} y={-330} width={880} height={660} rx={10} fill="#f6ecd4" {...S(7)} />
  {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M-390,${-190 + i * 80} H390`} stroke="#9ab4d8" strokeWidth={3} opacity={0.6} />)}
  {L.map((s, i) => <g key={i} opacity={clamp(n - i)}><text x={-380} y={-210 + i * 80} fontFamily={o.other ? 'Arial' : 'Comic Sans MS, Comic Neue, cursive'} fontSize={o.other ? 50 : 56} fontStyle={o.other ? 'normal' : 'italic'} fill="#2a2a4a" transform={o.shaky ? `rotate(${(rnd(i + 3) - 0.5) * 3} 0 ${-210 + i * 80})` : ''}>{o.shaky ? s.split('').map((c, k) => <tspan key={k} dy={(rnd(i * 31 + k) - 0.5) * 13 - (k ? (rnd(i * 31 + k - 1) - 0.5) * 13 : 0)}>{c}</tspan>) : s}</text></g>)}
</g>; };

const Drop: React.FC<PP> = ({ f, dur, o }) => { const hit = (o.hit ?? 0.45) * dur, d = f - hit; return <g>
  {d < 0 ? <path transform={`translate(0,${-700 * Math.pow(clamp(-d / 8), 1)}) scale(1.6)`} d="M0,-70 C6,-30 26,-10 26,10 A26,26 0 1 1 -26,10 C-26,-10 -6,-30 0,-70Z" fill="#a8e8ff" {...S(4)} />
    : <g><ellipse rx={30 + d * 14} ry={8 + d * 3} fill="none" stroke="#a8e8ff" strokeWidth={12} opacity={clamp(1 - d / 22)} />{Array.from({ length: 12 }, (_, i) => { const a = Math.PI + (i / 11) * Math.PI, v = 16 + rnd(i) * 14; return <circle key={i} cx={Math.cos(a) * v * Math.min(d, 9)} cy={Math.sin(a) * v * Math.min(d, 9) + d * d * 0.9 > 0 ? 0 : Math.sin(a) * v * Math.min(d, 9) + d * d * 0.9} r={7 + rnd(i + 2) * 7} fill="#a8e8ff" stroke={INK} strokeWidth={3} opacity={clamp(1.6 - d / 16)} />; })}<ellipse rx={70} ry={16} fill="#7fc8e8" opacity={0.8} /></g>}
</g>; };

const Coin: React.FC<PP> = ({ t, f }) => <g transform={`scale(${Math.abs(Math.cos(f / 4)) * 0.8 + 0.2},1)`}><circle r={46} fill="#f0c246" {...S(6)} /><circle r={30} fill="none" stroke="#a87a1a" strokeWidth={6} /><text y={16} textAnchor="middle" fontSize={44} fontFamily={FONT} fill="#8a5a10">25</text></g>;

/** dust ring + splinters at a floor point, from o.hit */
const Impact: React.FC<PP> = ({ f, dur, o }) => { const d = f - (o.hit ?? 0) * dur; if (d < 0 || d > 40) return null; const R = o.r ?? 260; return <g>
  {d < 5 && <g stroke="#fff4d8" strokeWidth={14} strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => { const a = i * 0.524; return <path key={i} d={`M${Math.cos(a) * R * 0.3},${Math.sin(a) * R * 0.2} L${Math.cos(a) * R * (0.7 + d * 0.12)},${Math.sin(a) * R * (0.4 + d * 0.07)}`} />; })}</g>}
  {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.28, k = 1 - Math.exp(-d / 9); return <circle key={i} cx={Math.cos(a) * R * k} cy={Math.sin(a) * R * 0.28 * k - d * 1.5} r={(30 + rnd(i) * 34) * (0.5 + k * 0.7)} fill={o.c ?? '#c8a890'} opacity={0.55 * (1 - d / 40)} />; })}
  {Array.from({ length: 10 }, (_, i) => { const vx = (rnd(i) - 0.5) * 30, vy = -12 - rnd(i + 3) * 22; return <path key={i} d="M-14,0 L2,-12 L16,6Z" fill="#6a3c24" {...S(3)} transform={`translate(${vx * d},${Math.min(20, vy * d + 1.9 * d * d)}) rotate(${d * 20 + i * 40})`} />; })}
</g>; };

/** a footprint pressed into the iron floor */
const Print: React.FC<PP> = () => <g><ellipse rx={90} ry={24} fill="#0c080c" /><path d="M-88,4 A90,24 0 0 0 88,4" fill="none" stroke="#c86a5a" strokeWidth={5} opacity={0.8} /><path d="M-100,-6 l-50,-14 M96,-10 l46,-22 M40,20 l24,28 M-50,20 l-34,26" stroke="#0c080c" strokeWidth={5} strokeLinecap="round" /></g>;

/** the voice of the room: a speaker with one eye */
const Speaker: React.FC<PP> = ({ t, talk, uid }) => <g>
  <rect x={-150} y={-190} width={300} height={380} rx={34} fill="#57525e" {...S(8)} />
  <rect x={-128} y={-168} width={256} height={336} rx={24} fill="#2a2630" {...S(5)} />
  <Glow id={`${uid}g`} x={0} y={-80} r={150 + talk * 90} c="#ff4a30" o={0.6 + talk * 0.4} />
  <circle cy={-80} r={54} fill="#18141c" {...S(6)} /><circle cy={-80} r={30 + talk * 10} fill="#ff5a3c" /><circle cx={-10} cy={-91} r={10} fill="#ffd0b0" />
  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const h = 10 + talk * 90 * (0.35 + rnd(i + Math.floor(t / 3))) ; return <rect key={i} x={-104 + i * 24} y={62 - h / 2} width={14} height={h} rx={7} fill="#ff8a68" />; })}
  {[[-134, -174], [134, -174], [-134, 174], [134, 174]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#8d8a93" {...S(3)} />)}
</g>;

const Door: React.FC<PP> = ({ o }) => <g>
  <rect x={-130} y={-440} width={260} height={440} rx={8} fill="#3f7a72" {...S(8)} />
  {[-400, -190].map((y) => [-104, 14].map((x) => <rect key={`${x}${y}`} x={x} y={y} width={90} height={160} rx={8} fill="none" stroke="#2a5a54" strokeWidth={10} />))}
  <circle cx={94} cy={-210} r={16} fill="#f0c862" {...S(5)} />
  {o.broken && <path d="M-130,-260 L-60,-280 L-20,-220 L40,-290 L60,-200 L130,-240" fill="none" stroke={INK} strokeWidth={9} />}
</g>;

const Plate_: React.FC<PP> = ({ o }) => <g><ellipse rx={118} ry={30} fill="#f2f0e8" {...S(5)} /><ellipse rx={76} ry={17} fill="none" stroke="#c8c4b4" strokeWidth={5} />{o.toast && <path d="M-46,-4 q0,-26 24,-22 q22,-10 40,2 q24,0 20,24 l-4,8 h-72Z" fill="#e0a050" {...S(4)} />}{o.hole && <><ellipse rx={50} ry={17} fill="#140806" {...S(5)} /><path d="M46,6 L104,20 M-46,8 L-100,-6 M10,-16 L30,-30" stroke={INK} strokeWidth={5} fill="none" /></>}</g>;
const Mug: React.FC<PP> = ({ o, t }) => <g>
  {o.crushed ? <path d="M-40,0 L-52,-34 L-20,-48 L-34,-84 L4,-60 L30,-92 L36,-46 L60,-30 L38,0Z" fill="#e8e2d4" {...S(5)} />
    : <><path d="M34,-74 q42,4 34,36 q-6,22 -36,18" fill="none" stroke={INK} strokeWidth={22} /><path d="M34,-74 q42,4 34,36 q-6,22 -36,18" fill="none" stroke="#3a78b8" strokeWidth={10} /><path d="M-40,-92 H40 L34,0 H-34Z" fill="#3a78b8" {...S(5)} />
      {[0, 1].map((i) => <path key={i} d={`M${-14 + i * 26},-104 q-12,-18 0,-34 q12,-16 0,-34`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.35 + 0.2 * Math.sin(t / 9 + i * 2)} />)}</>}
</g>;
const Carton: React.FC<PP> = ({ o, f, dur }) => { const n = o.n ?? 12, gone = Math.floor(clamp((f / dur) * (o.speed ?? 1)) * (o.lose ?? 0)); return <g>
  <path d="M-236,-128 H236 L250,-70 L232,0 H-232 L-250,-70Z" fill="#b8a890" {...S(6)} />
  {Array.from({ length: n }, (_, i) => { const x = -200 + (i % 6) * 80 + (i < 6 ? 0 : 0), y = i < 6 ? -128 : -56; return i >= n - gone ? <ellipse key={i} cx={x} cy={y + 6} rx={26} ry={8} fill="#6a5a48" /> : <g key={i} transform={`translate(${x},${y - 16}) scale(0.62)`}><EggShape /></g>; })}
  <path d="M-244,-46 H244 L232,0 H-232Z" fill="#cbbba2" {...S(5)} />
</g>; };

const Beam: React.FC<PP> = ({ o }) => { const l = o.len ?? 600; return <g><rect x={-l / 2} y={-30} width={l} height={60} rx={6} fill="#8a5434" {...S(7)} /><path d={`M${-l / 2 + 20},-10 H${l / 2 - 20} M${-l / 2 + 60},12 H${l / 2 - 90}`} stroke="#5a3020" strokeWidth={6} /><path d={`M${l / 2},-30 l34,16 l-28,12 l40,18 l-46,14Z`} fill="#c89060" {...S(4)} /></g>; };
const Stove: React.FC<PP> = () => <g><rect x={-170} y={-300} width={340} height={300} rx={16} fill="#3a3640" {...S(8)} /><rect x={-134} y={-210} width={268} height={170} rx={10} fill="#1c1a22" {...S(6)} /><ellipse cy={-300} rx={160} ry={20} fill="#55505c" {...S(5)} />{[-100, -34, 34, 100].map((x) => <circle key={x} cx={x} cy={-252} r={19} fill="#a8a2b0" {...S(4)} />)}<rect x={-190} y={-44} width={380} height={20} fill="#2a2630" {...S(5)} /></g>;
const Bed: React.FC<PP> = ({ o }) => <g><rect x={-330} y={-260} width={50} height={260} rx={12} fill="#5a3020" {...S(7)} /><rect x={280} y={-170} width={46} height={170} rx={12} fill="#5a3020" {...S(7)} /><rect x={-290} y={-130} width={580} height={70} rx={16} fill="#e8e2d4" {...S(6)} /><ellipse cx={-190} cy={-140} rx={90} ry={32} fill="#fff" {...S(5)} /></g>;
const Blanket: React.FC<PP> = ({ t }) => { const y = -206 - Math.sin(t / 22) * 6, d = `M-200,-150 Q-100,${y} 30,-180 Q160,-200 292,-156`; return <g><path d={`${d} V-56 H-210Z`} fill="#3f6a9a" {...S(3)} /><path d={d} fill="none" stroke="#e8e2d4" strokeWidth={13} strokeLinecap="round" /><path d="M-150,-120 Q-20,-132 90,-112 M60,-148 Q160,-150 250,-124" fill="none" stroke="#5a8aba" strokeWidth={5} strokeLinecap="round" /></g>; };
const Chair: React.FC<PP> = ({ o }) => o.broken ? <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-90 + rnd(i) * 140} y={-24 - rnd(i + 2) * 30} width={110} height={18} fill="#8a5434" {...S(4)} transform={`rotate(${(rnd(i + 5) - 0.5) * 60} ${-30 + rnd(i) * 140} -30)`} />)}</g>
  : <g><path d="M-80,0 V-150 H80 V0 M-80,-150 V-340 H80 V-150 M-80,-270 H80" fill="none" stroke={INK} strokeWidth={32} /><path d="M-80,0 V-150 H80 V0 M-80,-150 V-340 H80 V-150 M-80,-270 H80" fill="none" stroke="#8a5434" strokeWidth={20} /></g>;
const Barbell: React.FC<PP> = ({ o }) => <g><path d="M-280,0 H280" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M-280,0 H280" stroke="#a8a4b0" strokeWidth={18} strokeLinecap="round" />{[-1, 1].map((s) => <g key={s}><rect x={s * 250 - 28} y={-100} width={56} height={200} rx={20} fill="#2a2830" {...S(7)} /><rect x={s * 195 - 20} y={-72} width={40} height={144} rx={14} fill="#c8402c" {...S(6)} /></g>)}</g>;
const Ring: React.FC<PP> = ({ o, f }) => <path d="M-60,0 a60,60 0 1 0 120,0 a60,60 0 1 0 -120,0" fill="none" stroke="#c9ced6" strokeWidth={14} />;
const Grape: React.FC<PP> = ({ o }) => o.squash ? <g><path d="M-80,0 Q-60,-26 0,-18 Q60,-30 84,0 Q40,18 0,12 Q-50,18 -80,0Z" fill="#8a3a8a" {...S(5)} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 260} cy={-rnd(i + 2) * 90} r={6 + rnd(i) * 8} fill="#a85aa8" />)}</g> : <g><circle cy={-30} r={32} fill="#8a3a8a" {...S(5)} /><path d="M-14,-46 q10,-10 22,-4" fill="none" stroke="#d89ad8" strokeWidth={7} strokeLinecap="round" /><path d="M2,-62 l4,-16" stroke="#4a6a2a" strokeWidth={7} strokeLinecap="round" /></g>;
const Clock: React.FC<PP> = ({ o, t, f }) => <g><circle r={150} fill="#f0e6cc" stroke="#5a3424" strokeWidth={24} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,-118 V-134" stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />)}<path d="M0,0 V-70" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${f * (o.speed ?? 1) * 1.2})`} /><path d="M0,0 V-108" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * (o.speed ?? 1) * 14})`} /><circle r={12} fill={INK} /></g>;
const Sign: React.FC<PP> = ({ o }) => { const w = (o.text ?? '').length * 34 + 90; return <g><rect x={-w / 2} y={-60} width={w} height={110} rx={14} fill={o.bg ?? '#f6efdc'} {...S(7)} /><text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill={o.fg ?? INK}>{o.text}</text></g>; };
const Rubble: React.FC<PP> = ({ t, o }) => <g>{Array.from({ length: o.n ?? 14 }, (_, i) => { const p = ((t * (7 + rnd(i) * 9) + rnd(i + 2) * 900) % 900); return <path key={i} d="M-26,0 L-4,-24 L28,-6 L12,18Z" fill={i % 2 ? '#8a5434' : '#6a4a48'} {...S(4)} transform={`translate(${(rnd(i + 5) - 0.5) * (o.w ?? 760)},${p}) rotate(${t * 3 + i * 50}) scale(${0.5 + rnd(i)})`} />; })}</g>;
const Zzz: React.FC<PP> = ({ t }) => <g fontFamily={FONT} fontWeight={700} fill="#e8e0ff" stroke={INK} strokeWidth={7} paintOrder="stroke">{[0, 1, 2].map((i) => { const p = ((t + i * 22) % 66) / 66; return <text key={i} x={p * 90} y={-p * 180} fontSize={40 + p * 50} opacity={1 - p}>z</text>; })}</g>;

const Rug: React.FC<PP> = ({ o }) => <g transform={`rotate(${o.sag ?? 0})`}><path d="M-230,-40 H230 L290,40 H-290Z" fill="#b83a34" {...S(7)} /><path d="M-196,-24 H196 L240,24 H-240Z" fill="none" stroke="#f0c862" strokeWidth={8} /><ellipse rx={70} ry={15} fill="#2f6b62" {...S(4)} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-286 + i * 52},40 v18`} stroke="#f0c862" strokeWidth={7} strokeLinecap="round" />)}</g>;

const Pillow: React.FC<PP> = () => <g><path d="M-150,-70 Q0,-44 150,-70 Q128,0 150,70 Q0,46 -150,70 Q-128,0 -150,-70Z" fill="#f4f0e6" {...S(7)} /><path d="M-100,-36 Q-60,-20 -36,-24 M40,26 Q80,20 108,42" fill="none" stroke="#b8b2a4" strokeWidth={7} strokeLinecap="round" /></g>;
const Shirt: React.FC<PP> = ({ f }) => { const k = 1 - Math.abs(Math.sin(f / 11)) * 0.45; return <g transform={`scale(${k},1)`}><path d="M-60,-90 L-150,-50 L-120,10 L-80,-10 V100 H80 V-10 L120,10 L150,-50 L60,-90 Q0,-50 -60,-90Z" fill="#e8d9a8" {...S(7)} /><path d="M0,-66 V100" stroke="#b89a68" strokeWidth={6} /></g>; };
const Envelope: React.FC<PP> = () => <g><rect x={-110} y={-72} width={220} height={144} rx={8} fill="#f6ecd4" {...S(7)} /><path d="M-110,-70 L0,12 L110,-70" fill="none" {...S(6)} /><rect x={52} y={20} width={40} height={36} fill="#c2503c" {...S(4)} /></g>;
const Card: React.FC<PP> = () => <g><rect x={-50} y={-76} width={100} height={150} rx={12} fill="#fff" {...S(6)} /><path d="M0,-34 C30,0 44,8 30,26 Q18,38 4,24 L12,48 H-12 L-4,24 Q-18,38 -30,26 C-44,8 -30,0 0,-34Z" fill={INK} /><text x={-34} y={-44} fontFamily={FONT} fontWeight={700} fontSize={32} fill={INK}>A</text></g>;
/** a rocket sled on rails, a helmet with a dark visor: nobody's face */
const Sled: React.FC<PP> = ({ t }) => <g>
  <path d="M-330,0 q-90,-40 -240,-22 q70,26 0,30 q90,18 240,-8Z" fill="#ff8a2a" {...S(5)} transform={`translate(0,-70) scale(${1 + Math.sin(t * 1.7) * 0.08},1)`} /><path d="M-330,-70 q-60,-20 -130,-8 q50,12 0,20 q60,8 130,-12Z" fill="#ffe28a" />
  <path d="M-330,-112 H180 L320,-40 H-330Z" fill="#b8c0cc" {...S(8)} /><rect x={-330} y={-40} width={660} height={24} fill="#5a6270" {...S(6)} />{[-260, 220].map((x) => <rect key={x} x={x} y={-16} width={80} height={22} rx={8} fill="#2a2830" {...S(5)} />)}
  <path d="M-110,-112 V-290 H-70 V-112Z" fill="#7a828e" {...S(6)} />
  <path d="M-70,-112 Q-80,-220 -40,-236 Q20,-230 24,-150 L90,-140 V-112Z" fill="#4a5a3a" {...S(7)} /><circle cx={-22} cy={-268} r={42} fill="#e8e4d8" {...S(7)} /><path d="M-10,-290 Q30,-274 14,-244 L-6,-250Z" fill="#1c2430" {...S(5)} />
  <path d="M-60,-210 L20,-160 M10,-216 L-60,-140" stroke="#e0a23c" strokeWidth={14} />
</g>;
const Cast: React.FC<PP> = () => <g><path d="M-60,-70 L420,-84 V84 L-60,74Z" fill="#4a5a3a" {...S(8)} /><path d="M-240,-66 H-10 Q10,0 -10,70 H-240 Q-262,0 -240,-66Z" fill="#f4f2ea" {...S(8)} /><path d="M-200,-62 l20,128 M-140,-66 l20,134 M-70,-66 l20,134" stroke="#c8c4b8" strokeWidth={8} /><path d="M-244,-50 Q-340,-64 -350,-30 Q-356,-6 -300,-6 Q-372,0 -362,28 Q-352,52 -300,36 Q-350,62 -316,72 Q-270,76 -240,54Z" fill="#dfa98c" {...S(7)} /><path d="M-180,-20 l40,40 m0,-40 l-40,40" stroke="#c2503c" strokeWidth={10} strokeLinecap="round" /></g>;
/** a steel bar that the hands fold: o.bend 0..1 over the shot */
const Bar: React.FC<PP> = ({ u }) => { const k = clamp((u - 0.15) / 0.6), d = `M-380,${k * 190} Q0,${-k * 190} 380,${k * 190}`; return <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={74} /><path d={d} stroke="#a8b0bc" strokeWidth={58} /><path d={d} stroke="#eef2f8" strokeWidth={10} transform="translate(0,-14)" /></g>; };
const Hill: React.FC<PP> = ({ uid }) => <g><path d="M-640,0 Q-420,-520 -90,-600 Q260,-690 420,-440 Q560,-250 660,0Z" fill="#151b30" {...S(8)} /><path d="M-300,-440 Q-180,-560 0,-580 M200,-560 Q330,-480 380,-390" fill="none" stroke="#3a4870" strokeWidth={10} strokeLinecap="round" /><Glow id={`${uid}g`} x={0} y={-150} r={420} c="#ff3b2a" o={0.8} /><path d="M-150,0 V-200 Q-150,-330 0,-330 Q150,-330 150,-200 V0Z" fill="#4a4550" {...S(10)} /><circle cy={-160} r={52} fill="none" stroke="#2a262f" strokeWidth={16} /><path d="M-52,-160 H52 M0,-212 V-108" stroke="#2a262f" strokeWidth={12} /><circle cy={-370} r={22} fill="#ff5a3c" {...S(5)} /></g>;
const Hoop: React.FC<PP> = () => <g><rect x={-170} y={-200} width={340} height={210} fill="#f4f2ea" {...S(9)} /><rect x={-64} y={-90} width={128} height={90} fill="none" stroke="#d8502f" strokeWidth={10} /><ellipse cy={44} rx={130} ry={26} fill="none" stroke={INK} strokeWidth={26} /><ellipse cy={44} rx={130} ry={26} fill="none" stroke="#e8702f" strokeWidth={15} /><path d="M-124,56 L-70,200 M-44,70 L-24,200 M44,70 L24,200 M124,56 L70,200 M-96,130 H96 M-70,200 H70" stroke="#fff" strokeWidth={7} fill="none" /></g>;
const Phone: React.FC<PP> = ({ t }) => <g><rect x={-30} y={-62} width={60} height={124} rx={14} fill="#1c2430" {...S(6)} /><rect x={-20} y={-48} width={40} height={88} rx={6} fill="#8fd0ff" />{[0, 1, 2].map((i) => <path key={i} d={`M${46 + i * 22},${-60 - i * 10} q${18 + i * 4},30 0,60`} fill="none" stroke="#fff4d8" strokeWidth={8} strokeLinecap="round" opacity={(t + i * 4) % 18 < 10 ? 0.9 : 0.15} />)}</g>;

/** a bone under a load: it grows thicker while you watch */
const Bone: React.FC<PP> = ({ u, f }) => { const k = clamp((u - 0.2) / 0.6), w = 46 + k * 70, press = Math.sin(f / 8) * 6; return <g>
  <g transform={`translate(0,${-340 + press})`}><path d="M-170,0 L-120,-150 H120 L170,0Z" fill="#3a3640" {...S(9)} /><path d="M-40,-150 q0,-44 40,-44 t40,44" fill="none" {...S(20)} /><text y={-44} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={70} fill="#ff8a68">LOAD</text></g>
  <path d={`M-130,${-300 + press} q-30,-44 40,-46 q52,-6 90,24 q38,-30 90,-24 q70,2 40,46 Q${w},-230 ${w},-90 Q${w - 20},40 130,70 q34,50 -34,54 q-56,8 -96,-30 q-40,38 -96,30 q-68,-4 -34,-54 Q${-w + 20},40 ${-w},-90 Q${-w},-230 -130,${-300 + press}Z`} fill="#f4ecd8" {...S(9)} />
  <path d={`M${w * 0.45},-220 Q${w * 0.3},-90 ${w * 0.5},30`} fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" />
  <g opacity={k} stroke="#c8a878" strokeWidth={6} strokeLinecap="round">{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${(rnd(i) - 0.5) * w * 1.4},${-230 + i * 19} l${14},${-10}`} />)}</g>
</g>; };

/** the coach, up in the air with the barbell: red tracksuit, cap, whistle, legs kicking */
const Coach: React.FC<PP> = ({ t }) => { const k = Math.sin(t / 3) * 18; return <g>
  <path d={`M-22,10 L${-44 - k},92 M22,10 L${44 - k},92`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d={`M-22,10 L${-44 - k},92 M22,10 L${44 - k},92`} fill="none" stroke="#2a2a38" strokeWidth={24} strokeLinecap="round" />
  <path d={`M-30,-56 L-92,${-100 + k} M30,-56 L92,${-100 - k}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M-30,-56 L-92,${-100 + k} M30,-56 L92,${-100 - k}`} fill="none" stroke="#c8402c" strokeWidth={20} strokeLinecap="round" />
  <rect x={-42} y={-74} width={84} height={96} rx={24} fill="#c8402c" {...S(6)} /><path d="M0,-70 V18" stroke="#fff" strokeWidth={7} />
  <circle cy={-118} r={46} fill="#b87850" {...S(6)} /><path d="M-46,-132 Q0,-190 46,-132 H74 V-118 H-46Z" fill="#2f4f8a" {...S(5)} />
  <circle cx={-16} cy={-112} r={11} fill="#fff" {...S(3)} /><circle cx={18} cy={-112} r={11} fill="#fff" {...S(3)} /><circle cx={-16} cy={-112} r={4} fill={INK} /><circle cx={18} cy={-112} r={4} fill={INK} /><ellipse cy={-87} rx={14} ry={11} fill="#3a1010" {...S(4)} />
  <path d={`M-20,-70 L${k},-36 L20,-70`} fill="none" stroke={INK} strokeWidth={4} /><rect x={k - 13} y={-38} width={26} height={17} rx={6} fill="#d8dce4" {...S(4)} />
</g>; };

/** a seam that gives up: stitches split at o.hit and a button flies */
const Rip: React.FC<PP> = ({ f, dur, o }) => { const d = f - (o.hit ?? 0.4) * dur; if (d < 0) return null; const k = clamp(d / 5); return <g>
  <path d={`M-60,0 L-30,${-22 * k} L0,${6 * k} L28,${-20 * k} L60,0 L28,${16 * k} L0,${34 * k} L-30,${12 * k}Z`} fill="#e9ae86" {...S(6)} />
  {d < 6 && <path d="M-80,-40 L-104,-62 M0,-50 V-84 M80,-40 L104,-62" stroke="#fff4d8" strokeWidth={10} strokeLinecap="round" />}
  <g transform={`translate(${d * 14},${-d * 16 + d * d * 0.9}) rotate(${d * 30})`}><circle r={18} fill="#f0c862" {...S(5)} /><circle cx={-6} r={3} fill={INK} /><circle cx={6} r={3} fill={INK} /></g>
</g>; };

export const PROPS: Record<string, React.FC<PP>> = { table: Table, crater: Crater, spoon: Spoon, egg: Egg, cup: Cup, ball: Ball, letter: Letter, drop: Drop, coin: Coin, impact: Impact, print: Print, speaker: Speaker, door: Door, plate: Plate_, mug: Mug, carton: Carton, beam: Beam, stove: Stove, bed: Bed, blanket: Blanket, chair: Chair, barbell: Barbell, ring: Ring, grape: Grape, clock: Clock, sign: Sign, rubble: Rubble, zzz: Zzz, rug: Rug, pillow: Pillow, shirt: Shirt, envelope: Envelope, card: Card, sled: Sled, cast: Cast, bar: Bar, hill: Hill, hoop: Hoop, phone: Phone, bone: Bone, coach: Coach, rip: Rip };
