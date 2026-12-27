// Animals, objects and the depth chart. Every prop is drawn around its own (0,0).
import React from 'react';
import { Glow, rnd, clamp, FONT } from '../monster/fx';
import { INK, Hand } from './people';
import { Jar, Baby } from './lamp';

export type PP = { t: number; f: number; u: number; dur: number; uid: string; o: any; talk: number };
const S = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
const Eye: React.FC<{ x: number; y: number; r: number; c?: string }> = ({ x, y, r, c = '#f4e8c0' }) => <g><circle cx={x} cy={y} r={r} fill={c} {...S} /><circle cx={x + r * 0.15} cy={y} r={r * 0.55} fill="#08060c" /><circle cx={x - r * 0.2} cy={y - r * 0.25} r={r * 0.18} fill="#fff" /></g>;

const fishPath = 'M-60,0 C-30,-34 30,-34 56,-4 L92,-30 L84,0 L92,30 L56,4 C30,34 -30,34 -60,0Z';
const Fish: React.FC<PP> = ({ t, o }) => <g>{Array.from({ length: o.n ?? 9 }, (_, i) => {
  const x = (rnd(i + 3) - 0.5) * (o.w ?? 500) + Math.sin(t / 31 + i) * 30, y = (rnd(i + 4) - 0.5) * (o.h ?? 260) + Math.sin(t / 17 + i * 2) * 14, s = 0.4 + rnd(i + 5) * 0.4;
  return <g key={i} transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(t / 6 + i) * 5})`}><path d={fishPath} fill={o.c ?? '#8fd0d8'} {...S} /><Eye x={-34} y={-6} r={8} /></g>;
})}</g>;

const Barreleye: React.FC<PP> = ({ t }) => <g transform={`translate(0,${Math.sin(t / 19) * 10})`}>
  <path d="M-60,-40 C40,-70 120,-30 180,-4 L250,-60 L232,0 L250,60 L180,10 C100,60 0,80 -70,50Z" fill="#3a3440" {...S} />
  {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${-20 + (i % 6) * 30},${-20 + Math.floor(i / 6) * 24} q10,10 20,0`} fill="none" stroke="#a8b0c0" strokeWidth={3} opacity={0.6} />)}
  <path d="M-30,30 q20,50 80,44 q-30,-20 -30,-40Z" fill="#7a9a8a" opacity={0.85} {...S} />
  <path d="M-60,-40 C-190,-60 -220,40 -130,62 L-70,50Z" fill="#48404a" {...S} />
  <path d="M-200,8 C-210,-110 -60,-130 -30,-34 C-60,6 -150,30 -200,8Z" fill="#9adcff" fillOpacity={0.28} stroke="#d8f4ff" strokeWidth={5} />
  {[-148, -92].map((x, i) => <g key={x} transform={`translate(${x},${-30 - i * 6}) rotate(${Math.sin(t / 25) * 8})`}><rect x={-20} y={-40} width={40} height={52} rx={18} fill="#2a5a3a" {...S} /><ellipse cy={-40} rx={21} ry={14} fill="#8ef0a0" {...S} /></g>)}
  <path d="M-200,40 q30,12 60,2" fill="none" stroke={INK} strokeWidth={6} />
</g>;

const Angler: React.FC<PP> = ({ t, o }) => { const open = o.bite ? clamp(Math.sin(t / 8) * 0.5 + 0.6) : 0.55, lx = -190 + Math.sin(t / 13) * 24, ly = -150 + Math.cos(t / 11) * 18; return <g transform={`translate(0,${Math.sin(t / 23) * 9})`}>
  <path d="M60,-90 C190,-80 220,-20 250,-10 L330,-70 L312,10 L330,86 L250,26 C200,90 90,130 -20,110Z" fill="#2c2038" {...S} />
  <path d={`M-140,${-10 - open * 30} C-110,-130 80,-160 150,-50 C180,20 120,100 20,120 C-60,130 -130,100 -160,${40 + open * 50} C-80,40 -60,0 -140,${-10 - open * 30}Z`} fill="#3a2a48" {...S} />
  {Array.from({ length: 7 }, (_, i) => <g key={i} fill="#f4eee0" stroke={INK} strokeWidth={2.5}><path d={`M${-136 + i * 13},${-12 - open * 30 + i * 5} l6,${34 - i * 2} l8,${-30 + i * 2}Z`} /><path d={`M${-152 + i * 13},${42 + open * 50 - i * 7} l6,${-34 + i * 2} l8,${30 - i * 2}Z`} /></g>)}
  <Eye x={-30} y={-70} r={20} c="#b8f0e0" />
  <path d={`M-40,-110 Q-90,-240 ${lx},${ly}`} fill="none" stroke="#5a4068" strokeWidth={10} strokeLinecap="round" />
  <Glow id="angl" x={lx} y={ly} r={220} c="#8ef0ff" o={0.9} /><circle cx={lx} cy={ly} r={19} fill="#e8fdff" {...S} />
  {o.mate && <g transform="translate(70,112) rotate(10)"><path d="M-34,0 C-20,-18 20,-18 36,0 L54,-14 V16 L36,4 C20,22 -20,22 -34,0Z" fill="#7a5a88" {...S} /><Eye x={-14} y={-2} r={6} /></g>}
</g>; };

const Whale: React.FC<PP> = ({ t }) => { const tl = Math.sin(t / 21) * 14; return <g transform={`translate(0,${Math.sin(t / 37) * 12})`}>
  <path d={`M-520,-130 C-260,-190 60,-150 260,-60 L470,${-10 + tl} L590,${-110 + tl * 2} L560,${10 + tl} L590,${110 + tl * 2} L460,${40 + tl} C250,90 40,150 -180,130 L-480,120 C-540,110 -560,-90 -520,-130Z`} fill="#46586e" {...S} strokeWidth={6} />
  <path d="M-500,96 L-170,86 Q-120,86 -90,70" fill="none" stroke={INK} strokeWidth={8} />
  <path d="M-470,104 L-200,96 L-190,128 L-440,126Z" fill="#8a9ab0" {...S} />
  <path d={`M-100,100 q60,140 170,${110 + tl} q-30,-70 -40,-130Z`} fill="#3a4a60" {...S} />
  <Eye x={-150} y={40} r={17} />
  <path d="M-470,-100 C-300,-150 -60,-130 120,-80" fill="none" stroke="#9ac0e0" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
</g>; };
const Click: React.FC<PP> = ({ t, o }) => <g fill="none" stroke={o.c ?? '#e8f8ff'} strokeLinecap="round">{[0, 1, 2, 3].map((i) => { const k = ((t + i * 9) % 36) / 36; return <path key={i} d={`M${-40 - k * 460},${-60 - k * 260} Q${-110 - k * 640},0 ${-40 - k * 460},${60 + k * 260}`} strokeWidth={14 * (1 - k) + 2} opacity={1 - k} />; })}</g>;

const Squid: React.FC<PP> = ({ t }) => <g transform={`translate(0,${Math.sin(t / 27) * 14})`}>
  {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${40 + i * 6},${-60 + i * 17} C200,${-120 + i * 34 + Math.sin(t / 11 + i) * 50} 330,${-60 + i * 22 - Math.sin(t / 13 + i) * 60} 470,${-90 + i * 28 + Math.sin(t / 9 + i) * 40}`} fill="none" stroke="#c05a5a" strokeWidth={20 - (i % 3) * 4} strokeLinecap="round" />)}
  <path d="M-460,0 C-380,-90 -250,-110 -100,-90 C0,-110 90,-80 90,0 C90,80 0,110 -100,90 C-250,110 -380,90 -460,0Z" fill="#a84450" {...S} strokeWidth={6} />
  <path d="M-460,0 L-520,-80 L-360,-70Z M-460,0 L-520,80 L-360,70Z" fill="#8a3844" {...S} />
  <Eye x={-10} y={-4} r={66} />
  <path d="M-390,-30 C-300,-70 -200,-80 -110,-72" fill="none" stroke="#f0a0a0" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
</g>;

const Shark: React.FC<PP> = ({ t }) => { const tl = Math.sin(t / 30) * 16; return <g transform={`translate(0,${Math.sin(t / 41) * 8})`}>
  <path d={`M-440,0 C-340,-90 -100,-100 120,-60 L190,-130 L220,-48 L380,${-14 + tl} L480,${-120 + tl * 2} L440,${tl} L470,${60 + tl * 2} L370,${20 + tl} C150,80 -120,100 -320,66 C-390,54 -430,30 -440,0Z`} fill="#6a7476" {...S} strokeWidth={5} />
  <path d="M-70,58 L-20,170 L60,62Z" fill="#525c60" {...S} />
  <path d="M-420,22 Q-340,56 -270,42" fill="none" stroke={INK} strokeWidth={7} />
  {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-200 + i * 24},-20 q-12,30 0,60`} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />)}
  <circle cx={-320} cy={-20} r={17} fill="#c8d4d0" {...S} /><circle cx={-320} cy={-20} r={6} fill="#4a5a58" />
  <path d={`M-318,-6 q14,44 ${Math.sin(t / 12) * 16},96`} fill="none" stroke="#e8d0d0" strokeWidth={5} />
  {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-300 + rnd(i) * 620} cy={-50 + rnd(i + 1) * 100} r={3 + rnd(i + 2) * 7} fill="#444e52" opacity={0.6} />)}
</g>; };

const Snail: React.FC<PP> = ({ t }) => { const w = Math.sin(t / 8) * 24; return <g transform={`translate(0,${Math.sin(t / 25) * 12})`}>
  <path d={`M-150,0 C-140,-70 -40,-80 20,-50 C90,-40 150,${-14 + w} 270,${w} C150,${30 + w} 90,50 20,54 C-60,90 -150,70 -150,0Z`} fill="#f2c8d0" fillOpacity={0.82} stroke="#fff0f4" strokeWidth={5} />
  <path d={`M-30,-4 C40,-8 120,${w * 0.5} 250,${w}`} fill="none" stroke="#d87a90" strokeWidth={6} opacity={0.65} />
  {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${20 + i * 34},${w * (i / 7)} v-22 m0,22 v22`} stroke="#d87a90" strokeWidth={3} opacity={0.6} />)}
  <ellipse cx={-70} cy={22} rx={38} ry={24} fill="#d86a80" opacity={0.5} />
  <circle cx={-108} cy={-18} r={11} fill="#20101a" /><circle cx={-112} cy={-22} r={3.5} fill="#fff" />
  <path d="M-146,14 q16,12 34,6" fill="none" stroke="#8a3a50" strokeWidth={5} strokeLinecap="round" />
  <path d={`M-40,40 q-20,${50 + w} 30,70`} fill="none" stroke="#f2c8d0" strokeWidth={16} strokeLinecap="round" />
</g>; };

const Vent: React.FC<PP> = ({ t, o }) => <g>
  <path d="M-160,0 L-90,-150 L-66,-300 L-10,-320 L20,-200 L70,-260 L110,-250 L120,-120 L190,0Z" fill="#241c22" {...S} />
  <Glow id="vent" x={-38} y={-310} r={260} c="#ff8a3a" o={0.85} />
  {Array.from({ length: 16 }, (_, i) => { const k = ((t * 1.6 + i * 14) % 224) / 224; return <circle key={i} cx={-38 + Math.sin(t / 15 + i) * 40 * k} cy={-320 - k * 420} r={22 + k * 70} fill="#141018" opacity={0.75 * (1 - k)} />; })}
  {o.worms !== 0 && Array.from({ length: 8 }, (_, i) => { const x = 170 + i * 46, h = 150 + rnd(i) * 190, lean = (rnd(i + 3) - 0.5) * 150, sw = Math.sin(t / 23 + i) * 22, d = `M${x},30 C${x - lean * 0.6},${-h * 0.35} ${x + lean * 1.3},${-h * 0.6} ${x + lean * 0.6 + sw},${-h}`;
    return <g key={i}><path d={d} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" /><path d={d} fill="none" stroke="#cfc0b0" strokeWidth={31} strokeLinecap="round" /><path d={d} fill="none" stroke="#8a7a74" strokeWidth={31} strokeDasharray="3 30" opacity={0.6} />
      <g transform={`translate(${x + lean * 0.6 + sw},${-h})`}>{[-3, -2, -1, 0, 1, 2, 3].map((k2) => <path key={k2} d={`M0,4 Q${k2 * 8},${-34} ${k2 * 17 + Math.sin(t / 9 + k2 + i) * 6},${-62 + Math.abs(k2) * 9}`} fill="none" stroke={k2 % 2 ? '#e8303c' : '#ff6a60'} strokeWidth={10} strokeLinecap="round" />)}</g></g>; })}
</g>;

const Xeno: React.FC<PP> = ({ t }) => <g transform={`scale(${1 + Math.sin(t / 29) * 0.02})`}>
  {Array.from({ length: 11 }, (_, i) => { const a = -Math.PI * (i / 10); return <path key={i} d={`M0,0 Q${Math.cos(a - 0.3) * 90},${Math.sin(a - 0.3) * 110} ${Math.cos(a) * 160},${Math.sin(a) * 160} Q${Math.cos(a + 0.3) * 90},${Math.sin(a + 0.3) * 100} 0,0Z`} fill={i % 2 ? '#c8a878' : '#a88a64'} {...S} />; })}
  <circle r={44} fill="#8a6a4c" {...S} />
  {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 210} cy={-rnd(i + 1) * 120} r={4} fill="#4a3424" />)}
</g>;

const Amphi: React.FC<PP> = ({ t, o }) => <g>{Array.from({ length: o.n ?? 5 }, (_, i) => { const x = (rnd(i + 1) - 0.5) * (o.w ?? 420) + Math.sin(t / 22 + i) * 40, y = (rnd(i + 2) - 0.5) * (o.h ?? 180) + Math.sin(t / 9 + i) * 10, s = 0.55 + rnd(i) * 0.45; return <g key={i} transform={`translate(${x},${y}) scale(${(i % 2 ? -1 : 1) * s},${s})`}>
  {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${-30 + k * 14},10 q${Math.sin(t / 3 + k) * 8},20 -6,34`} fill="none" stroke="#d8b0a0" strokeWidth={5} strokeLinecap="round" />)}
  <path d="M-62,6 C-60,-44 20,-52 56,-14 C70,0 72,20 60,30 C40,6 -20,20 -62,6Z" fill="#e8c8b8" {...S} />
  {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-34 + k * 22},${-32 + Math.abs(k - 1.2) * 4} q-8,18 0,38`} fill="none" stroke="#a86a5a" strokeWidth={3} />)}
  <circle cx={-44} cy={-8} r={7} fill="#c8303a" /><path d="M-60,-6 q-30,-18 -46,4" fill="none" stroke="#d8b0a0" strokeWidth={4} /></g>; })}</g>;

const Dumbo: React.FC<PP> = ({ t }) => { const k = Math.sin(t / 9); return <g transform={`translate(0,${Math.sin(t / 18) * 18})`}>
  {[-1, 1].map((s) => <path key={s} d={`M${s * 66},-50 Q${s * 150},${-96 - k * 30} ${s * 134},${-22 - k * 34} Q${s * 104},-16 ${s * 70},-14Z`} fill="#e88a6a" {...S} />)}
  <path d="M-84,10 C-90,-110 90,-110 84,10 L104,92 Q76,70 58,100 Q36,72 16,104 Q-6,74 -30,102 Q-50,72 -72,96 Q-80,70 -104,88Z" fill="#f09a7a" {...S} />
  <Eye x={-34} y={-14} r={17} /><Eye x={34} y={-14} r={17} /><path d="M-10,22 q10,8 20,0" fill="none" stroke={INK} strokeWidth={4} />
</g>; };

const Jelly: React.FC<PP> = ({ t, o }) => <g>{Array.from({ length: o.n ?? 7 }, (_, i) => { const x = (rnd(i + 11) - 0.5) * (o.w ?? 900), y = (rnd(i + 12) - 0.5) * (o.h ?? 500) - (o.rise ?? 0) * t, br = Math.sin(t / 9 + i * 2), c = ['#8ef0ff', '#c89aff', '#9affc0', '#ffb0e0'][i % 4]; return <g key={i} transform={`translate(${x},${y + br * 10}) scale(${0.5 + rnd(i) * 0.6})`}>
  <Glow id={`jg${i}`} x={0} y={0} r={90} c={c} o={0.7} />
  {[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M${k * 11},8 q${Math.sin(t / 8 + k) * 16},30 0,${58 - Math.abs(k) * 8}`} fill="none" stroke={c} strokeWidth={3} opacity={0.75} />)}
  <path d={`M${-34 - br * 4},12 C-36,-40 36,-40 ${34 + br * 4},12 Q17,0 0,12 Q-17,0 ${-34 - br * 4},12Z`} fill={c} fillOpacity={0.5} stroke={c} strokeWidth={4} /></g>; })}</g>;

const Trieste: React.FC<PP> = ({ t, o }) => <g transform={`translate(0,${Math.sin(t / 33) * 8})`}>
  <path d="M-300,-130 Q-340,-60 -300,0 H300 Q340,-60 300,-130Z" fill="#d8dce2" {...S} strokeWidth={6} />
  {[-200, -70, 60, 190].map((x) => <path key={x} d={`M${x},-130 V0`} stroke="#8a909c" strokeWidth={5} />)}
  <rect x={-60} y={-190} width={120} height={60} rx={12} fill="#c04a40" {...S} />
  <rect x={-24} y={0} width={48} height={60} fill="#7a808c" {...S} />
  <circle cy={140} r={92} fill="#6a707e" {...S} strokeWidth={6} />
  <circle cx={24} cy={140} r={28} fill="#ffe2a0" {...S} />
  {o.crack && <path d="M4,116 l18,22 l-10,12 l28,22 M22,138 l26,-18 M12,150 l-14,14" fill="none" stroke="#fff" strokeWidth={3} />}
  <Glow id="trl" x={24} y={140} r={200} c="#ffe2a0" o={0.6} />
  <path d="M100,180 L520,300 L420,360Z" fill="#fff4c8" opacity={0.14} />
</g>;

const Shell: React.FC<PP> = ({ t, o }) => <g transform={`rotate(${o.r ?? 0})`}>
  {o.glow && <Glow id="shg" x={0} y={-20} r={120} c="#ffd8f6" o={0.8} />}
  <path d="M0,20 C-70,10 -66,-64 0,-70 C66,-64 70,10 0,20Z" fill="#f6c8b0" {...S} />
  {[-40, -20, 0, 20, 40].map((x) => <path key={x} d={`M0,18 Q${x * 1.1},-20 ${x},-58`} fill="none" stroke="#c8806a" strokeWidth={3.5} />)}
  <path d="M-20,16 H20 L14,32 H-14Z" fill="#e8a890" {...S} />
  {o.bubble && <circle cy={-22} r={74} fill="#d8b0ff" fillOpacity={0.18} stroke="#f0d8ff" strokeWidth={5} />}
</g>;

const Bucket: React.FC<PP> = ({ t, uid, o }) => <g>
  {o.baby && <g transform={`translate(0,-96) scale(0.7)`}><Baby t={t} uid={uid} wink={o.wink} /></g>}
  <path d="M-70,-90 L-52,0 Q0,16 52,0 L70,-90Z" fill="#d8454a" {...S} strokeWidth={5} />
  <ellipse cy={-90} rx={70} ry={14} fill={o.baby ? 'none' : '#8a2430'} stroke={INK} strokeWidth={5} />
  <path d="M-70,-90 Q0,-92 70,-90" fill="none" stroke="#ff8a80" strokeWidth={6} />
  <path d={`M-68,-88 C-50,-190 50,-190 68,-88`} fill="none" stroke="#e8e0d8" strokeWidth={6} />
  <path d="M-42,-66 L-32,-14" stroke="#ff9a90" strokeWidth={9} strokeLinecap="round" />
</g>;

const JarP: React.FC<PP> = ({ t, uid, o }) => <Jar t={t} uid={uid} wink={o.wink} empty={o.empty} crack={o.crack} open={o.open} sad={o.sad} glow={o.glow} />;
const BabyP: React.FC<PP> = ({ t, uid, o }) => <Baby t={t} uid={uid} wink={o.wink} look={o.look} sad={o.sad} />;

const Egg: React.FC<PP> = ({ o }) => <g>{o.broken ? <g><path d="M-90,6 Q-40,-20 0,0 Q60,-16 100,10 Q40,30 -20,22 Q-70,30 -90,6Z" fill="#fff6e0" {...S} /><circle cx={8} cy={-2} r={24} fill="#f6b030" {...S} /><path d="M-70,-30 l24,-34 l12,22 l18,-20 l8,44Z M70,-20 l30,-20 l10,36Z" fill="#f4e4cc" {...S} /></g> : <g><path d="M0,-76 C34,-76 52,-30 50,0 C48,32 26,46 0,46 C-26,46 -48,32 -50,0 C-52,-30 -34,-76 0,-76Z" fill="#f4e4cc" {...S} /><path d="M-30,-30 Q-24,-58 -4,-64" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></g>}</g>;

/** her own hand in close up, the arm coming from the left. o.point = one finger out */
const BigHand: React.FC<PP> = ({ t, o }) => {
  const sk = o.skin ?? '#b4734f', k = o.hs ? o.hs / 6 : 1;
  const finger = (d: string, w: number) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 12} /><path d={d} stroke={sk} strokeWidth={w} /><path d={d} stroke="#e0a8ff" strokeWidth={6} opacity={0.45} transform="translate(0,-14)" /></g>;
  const c = Math.sin(t / 19) * 6;
  return <g transform={`scale(${k}) translate(0,${Math.sin(t / 23) * 8})`}>
    <path d="M-900,-90 C-600,-70 -420,-66 -230,-62 L-224,78 C-420,90 -620,120 -900,170Z" fill={o.sleeve ?? '#ef6a3a'} {...S} strokeWidth={8} />
    <path d="M-900,100 C-620,80 -420,56 -226,50 L-224,78 C-420,90 -620,120 -900,170Z" fill="#a93c24" />
    <rect x={-262} y={-72} width={52} height={160} rx={18} fill="#a93c24" {...S} strokeWidth={7} />
    {finger(o.point ? `M20,-42 C110,-58 190,-52 ${262 + c},-46` : `M20,-42 C110,-70 180,-56 ${214 + c},-4`, 52)}
    {finger(o.point ? 'M30,6 C120,4 140,40 86,58' : `M30,4 C130,-14 200,0 ${232 + c},52`, 56)}
    {finger(o.point ? 'M20,50 C100,58 112,90 62,100' : `M20,48 C110,40 170,56 ${200 + c},100`, 52)}
    {finger(o.point ? 'M0,84 C70,104 74,122 34,124' : `M0,82 C70,88 120,104 ${146 + c},132`, 42)}
    <path d="M-214,-52 C-130,-72 -40,-84 40,-66 C84,-30 90,60 40,104 C-40,122 -140,90 -214,70Z" fill={sk} {...S} strokeWidth={7} />
    {finger('M-110,-40 C-40,-110 30,-118 84,-104', 54)}
    <path d="M-150,40 C-90,70 -20,60 20,20" fill="none" stroke="#7a4428" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
  </g>;
};

const Cup: React.FC<PP> = ({ o }) => <g>{o.crushed ? <g><ellipse cx={4} cy={2} rx={96} ry={14} fill="#5ab0e0" opacity={0.75} />{['M-66,0 L-50,-44 L-26,-6Z', 'M-24,0 L-12,-26 L6,-58 L14,0Z', 'M18,-4 L48,-40 L44,0Z', 'M52,0 L84,-16 L70,4Z', 'M-90,2 L-78,-14 L-70,4Z', 'M28,-66 l14,-24 l6,26Z', 'M-52,-70 l-20,-12 l24,-8Z'].map((d) => <path key={d} d={d} fill="#e0f4ff" fillOpacity={0.85} stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}</g> : <><path d="M-46,-100 L-36,0 H36 L46,-100Z" fill="#cfeaff" fillOpacity={0.55} stroke="#e8f8ff" strokeWidth={6} /><path d="M-40,-60 L-35,-4 H35 L40,-60Z" fill="#5ab0e0" opacity={0.75} /></>}</g>;

const Phone: React.FC<PP> = ({ t, o }) => <g><rect x={-110} y={-200} width={220} height={400} rx={30} fill="#14141c" {...S} strokeWidth={6} /><rect x={-96} y={-172} width={192} height={344} rx={8} fill="#183058" />
  <circle cx={0} cy={-20} r={60} fill="#3a2270" /><ellipse cx={0} cy={-20} rx={38} ry={26} fill="#f0b05a" /><ellipse cx={0} cy={-20} rx={12} ry={22} fill="#08040f" />
  <path d={`M-96,${80 + Math.sin(t / 9) * 8} q48,-20 96,0 t96,0 V172 H-96Z`} fill="#6a48b8" />
  <circle cx={-72} cy={-146} r={9} fill="#ff3a3a" opacity={t % 30 < 18 ? 1 : 0.2} /><text x={-56} y={-137} fontFamily={FONT} fontSize={26} fill="#fff">{o.label ?? 'LIVE'}</text></g>;

const Ticks: React.FC<PP> = ({ f, dur, o }) => { const n = Math.round((o.from ?? 0) + ((o.to_n ?? 60) - (o.from ?? 0)) * clamp(f / (dur * 0.85))); return <g><rect x={-110} y={-74} width={220} height={120} rx={60} fill="#fff6e8" {...S} strokeWidth={5} /><path d="M-20,42 L-44,86 L22,44Z" fill="#fff6e8" {...S} /><text textAnchor="middle" y={16} fontFamily={FONT} fontWeight={700} fontSize={76} fill="#1a1430">{n.toLocaleString('en-US')}</text></g>; };

/** A cross section of the sea: the diver goes down from `from` feet to `to` feet. Fills the whole screen. */
const DEPTHS = [0, 330, 3300, 13000, 27000, 36000];
export const depthY = (d: number) => { let i = 0; while (i < DEPTHS.length - 2 && d > DEPTHS[i + 1]) i++; return 130 + i * 170 + ((d - DEPTHS[i]) / (DEPTHS[i + 1] - DEPTHS[i])) * 170; };
const Chart: React.FC<PP> = ({ t, f, dur, o }) => {
  const from = o.from ?? 0, to = o.to_ft ?? from, k = clamp((f - 6) / (dur * 0.8)), d = from + (to - from) * k * k * (3 - 2 * k), y = depthY(d);
  const marks: [number, string][] = o.marks ?? [[330, '1 % OF THE LIGHT'], [3300, 'NO MORE SUN'], [13000, 'THE ABYSS'], [27000, 'LAST FISH'], [36000, 'THE BOTTOM']];
  return <g>
    <linearGradient id="chg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ab8d0" /><stop offset="0.2" stopColor="#12587e" /><stop offset="0.45" stopColor="#08284c" /><stop offset="1" stopColor="#02030e" /></linearGradient>
    <rect x={-300} y={-300} width={2600} height={430} fill="#2a2858" /><rect x={-300} y={130} width={2600} height={1300} fill="url(#chg)" />
    <path d={`M-300,130 ${Array.from({ length: 26 }, (_, i) => `q50,${(i % 2 ? 1 : -1) * 12} 100,0`).join(' ')}`} fill="none" stroke="#dffaff" strokeWidth={6} />
    <path d="M-300,240 Q200,270 420,420 L560,700 L760,900 L880,985 Q960,1010 1040,985 L1180,900 L1360,640 Q1600,420 2200,380 V1400 H-300Z" fill="#171230" stroke="#6a58a8" strokeWidth={6} />
    {marks.map(([m, s]) => <g key={s} opacity={d >= m * 0.55 ? 1 : 0.35}><path d={`M360,${depthY(m)} H1560`} stroke="#bfe8ff" strokeWidth={3} strokeDasharray="14 14" opacity={0.6} /><text x={1580} y={depthY(m) + 10} fontFamily={FONT} fontWeight={700} fontSize={30} fill="#e8f8ff">{s}</text><text x={340} y={depthY(m) + 10} textAnchor="end" fontFamily={FONT} fontSize={30} fill="#9ac8e8">{m.toLocaleString('en-US')} FT</text></g>)}
    {o.everest && <g opacity={clamp((f - 8) / 20)}><path d="M640,985 L820,760 L870,790 L960,535 L1030,690 L1080,660 L1280,985Z" fill="#dfe8f4" fillOpacity={0.8} stroke={INK} strokeWidth={5} /><path d="M925,635 L960,535 L1000,625 L975,612 L960,640 L942,615Z" fill="#fff" /><text x={960} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#1a1430">EVEREST</text></g>}
    <path d={`M960,130 V${y}`} stroke="#ffd8f6" strokeWidth={4} strokeDasharray="6 12" />
    <g transform={`translate(960,${y})`}><Glow id="chd" x={0} y={0} r={110} c="#d58cff" o={0.95} /><g transform={`rotate(${Math.sin(t / 13) * 12})`}><circle r={15} cy={-18} fill="#b4734f" {...S} /><path d="M-18,-6 H18 L12,30 H-12Z" fill="#ef6a3a" {...S} /><path d="M-18,0 L-34,18 M18,0 L34,-12 M-8,30 L-14,56 M8,30 L18,54" stroke="#ef6a3a" strokeWidth={9} strokeLinecap="round" /></g></g>
    <g transform={`translate(1450,${Math.max(180, Math.min(940, y))})`}><rect x={-105} y={-48} width={210} height={76} rx={14} fill="#140c28" stroke="#d58cff" strokeWidth={5} /><text y={6} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={46} fill="#fff">{Math.round(d).toLocaleString('en-US')} FT</text></g>
    <g fill="#dff8ff">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={140 + ((rnd(i + 1) * 940 + t * 0.6) % 940)} r={1 + rnd(i + 2) * 3} opacity={0.4} />)}</g>
  </g>;
};

const Hubcap: React.FC<PP> = ({ t }) => <g transform={`rotate(${Math.sin(t / 23) * 14})`}><circle r={90} fill="#c8d0dc" {...S} strokeWidth={6} /><circle r={66} fill="#98a4b4" {...S} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0,-20 L-12,-60 H12Z" fill="#48505e" transform={`rotate(${i * 60})`} />)}<circle r={20} fill="#e8ecf4" {...S} /><path d="M-60,-50 Q-30,-80 10,-78" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></g>;
const Rock: React.FC<PP> = () => <g><path d="M-110,0 L-130,-60 L-80,-150 L10,-175 L90,-140 L130,-70 L105,0Z" fill="#4a4266" {...S} strokeWidth={6} /><path d="M-80,-150 L-20,-110 L10,-175 M-20,-110 L-40,-30 M-20,-110 L70,-80" fill="none" stroke="#2a2440" strokeWidth={5} /><path d="M-70,-142 L8,-166 L82,-134" fill="none" stroke="#a898d8" strokeWidth={6} opacity={0.7} /></g>;
const Bone: React.FC<PP> = ({ t }) => <g transform={`rotate(${-30 + Math.sin(t / 30) * 10})`}><path d="M-110,-22 C-150,-70 -200,-20 -160,0 C-200,20 -150,70 -110,22 H110 C150,70 200,20 160,0 C200,-20 150,-70 110,-22Z" fill="#eee6d8" {...S} strokeWidth={5} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-80 + rnd(i) * 160} cy={-12 + rnd(i + 1) * 24} r={3 + rnd(i + 2) * 6} fill="#8a7a68" opacity={clamp(t % 90 / 70 - i / 16)} />)}</g>;

/** strip of red/blue colours that die with depth */
const Swatch: React.FC<PP> = ({ f, dur }) => { const k = clamp(f / (dur * 0.8)); const cols = ['#e83a3a', '#f08a30', '#f0d040', '#48c060', '#3a7ae0']; return <g>{cols.map((c, i) => { const gone = clamp(k * 6 - i * 1.15); return <g key={c} transform={`translate(${(i - 2) * 130},0)`}><circle r={52} fill={c} {...S} /><circle r={52} fill="#0a1024" opacity={i === 4 ? gone * 0.2 : gone * 0.95} /></g>; })}</g>; };

const Table: React.FC<PP> = () => <g><path d="M-240,0 V-270 M240,0 V-270" stroke="#4a2a1c" strokeWidth={34} strokeLinecap="round" /><rect x={-300} y={-300} width={600} height={48} rx={16} fill="#9a6038" {...S} strokeWidth={6} /><path d="M-286,-292 H286" stroke="#d89a68" strokeWidth={6} strokeLinecap="round" /></g>;
const Plate: React.FC<PP> = ({ t }) => <g><ellipse cy={22} rx={130} ry={30} fill="#e8eef4" {...S} /><ellipse cy={18} rx={92} ry={20} fill="#cdd8e4" /><g transform="translate(-10,6) scale(0.95)"><path d={fishPath} fill="#d8a060" {...S} /><Eye x={-34} y={-6} r={8} /></g>{[-40, 10, 60].map((x, i) => <path key={x} d={`M${x},-30 q${Math.sin(t / 7 + i) * 18},-24 0,-48 q${-Math.sin(t / 7 + i) * 18},-24 0,-46`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}</g>;
const Fridge: React.FC<PP> = ({ t }) => <g><rect x={-120} y={-520} width={240} height={520} rx={26} fill="#dfe8ee" {...S} strokeWidth={6} /><path d="M-120,-330 H120" stroke={INK} strokeWidth={6} /><path d="M-86,-470 v90 M-86,-290 v110" stroke="#8a98a8" strokeWidth={14} strokeLinecap="round" /><rect x={10} y={-460} width={60} height={46} fill="#e86a5a" {...S} transform="rotate(6)" />{[0, 1, 2].map((i) => <circle key={i} cx={150 + i * 26} cy={-430 - i * 40} r={7 + i * 5 + Math.sin(t / 5 + i) * 3} fill="#fff" {...S} strokeWidth={3} />)}</g>;
const Sandwich: React.FC<PP> = () => <g><path d="M-60,10 L0,-60 L60,10Z" fill="#f0d8a0" {...S} /><path d="M-58,12 H58 L52,26 H-52Z" fill="#6aa848" {...S} /><path d="M-52,26 H52 L46,42 H-46Z" fill="#f0d8a0" {...S} /></g>;
const Stink: React.FC<PP> = ({ t }) => <g fill="none" stroke="#9ac85a" strokeWidth={12} strokeLinecap="round">{[-200, -130, 130, 200].map((x, i) => { const k = ((t + i * 13) % 50) / 50; return <path key={x} d={`M${x},${120 - k * 140} q30,-30 0,-60 q-30,-30 0,-60`} opacity={Math.sin(k * Math.PI) * 0.9} />; })}</g>;
const Sandbags: React.FC<PP> = () => <g>{[[-110, 0], [0, 0], [110, 0], [-55, -46], [55, -46], [0, -92]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><path d="M-60,0 Q-66,-44 -30,-46 H34 Q68,-44 60,0Z" fill={i % 2 ? '#a89470' : '#bca884'} {...S} /><path d="M-36,-24 H36" stroke="#6a5a40" strokeWidth={3} strokeDasharray="8 8" /></g>)}</g>;
const SplashLine: React.FC<PP> = ({ t }) => <g>{Array.from({ length: 46 }, (_, i) => { const k = ((t * 1.4 + rnd(i) * 60) % 46) / 46, x = (rnd(i + 1) - 0.5) * 900; return <circle key={i} cx={x + k * (rnd(i + 2) - 0.5) * 120} cy={20 - Math.sin(k * Math.PI) * (60 + rnd(i + 3) * 180)} r={4 + rnd(i + 4) * 11} fill="#e8d8ff" opacity={1 - k} />; })}<path d={`M-520,30 ${Array.from({ length: 10 }, (_, i) => `q52,${(i % 2 ? 1 : -1) * 36 + Math.sin(t / 6 + i) * 14} 104,0`).join(' ')} V80 H-520Z`} fill="url(#splg)" /><linearGradient id="splg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="80"><stop offset="0" stopColor="#c8b0f0" stopOpacity={0.7} /><stop offset="1" stopColor="#6a48b8" stopOpacity={0} /></linearGradient></g>;
const CrackLine: React.FC<PP> = ({ f }) => <path d="M-120,-140 L-40,-60 L-70,0 L20,40 L-10,110 L60,170 M-40,-60 L60,-90 L110,-150 M20,40 L120,30" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - clamp(f / 12))} />;
const Lid: React.FC<PP> = () => <rect x={-60} y={-12} width={120} height={24} rx={6} fill="#c8454c" stroke="#3a0e16" strokeWidth={4} />;

const Door: React.FC<PP> = ({ f }) => { const k = clamp(f / 14); return <g><rect x={-170} y={-650} width={340} height={650} fill="#fff6d0" stroke="#5a3424" strokeWidth={26} /><Glow id="doorl" x={0} y={-330} r={520} c="#fff2b0" o={k} /><path d={`M-166,-646 L${-166 + 332 * (1 - k * 0.82)},${-646 + k * 46} V${-4 - k * 40} L-166,-4Z`} fill="#8a5434" {...S} strokeWidth={7} /><circle cx={-190 + 332 * (1 - k * 0.82)} cy={-320} r={14} fill="#f0c860" {...S} /></g>; };

/** the sea climbing over the jetty: foot of the wave line starts at y = 0 and rises */
const Flood: React.FC<PP> = ({ t, f, dur, uid }) => { const k = clamp(f / (dur * 0.75)), y = 30 - 130 * k * k * (3 - 2 * k);
  const line = `M-1400,${y} ${Array.from({ length: 22 }, (_, i) => `q55,${(i % 2 ? 1 : -1) * 26 + Math.sin(t / 7 + i) * 14} 110,0`).join(' ')} ${Array.from({ length: 10 }, (_, i) => `q50,${(i % 2 ? 1 : -1) * 20} 100,0`).join(' ')}`;
  return <g>
    <linearGradient id={`${uid}fl`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2="340"><stop offset="0" stopColor="#7a58d0" stopOpacity={0.8} /><stop offset="1" stopColor="#140c3a" stopOpacity={0.96} /></linearGradient>
    <path d={`${line} V700 H-1400Z`} fill={`url(#${uid}fl)`} />
    <path d={line} fill="none" stroke="#f0d8ff" strokeWidth={9} />
    {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-700 + rnd(i) * 1500 + Math.sin(t / 11 + i) * 20} cy={y + 24 + rnd(i + 1) * 160} r={3 + rnd(i + 2) * 7} fill="#f4d8ff" opacity={0.3 + 0.6 * Math.abs(Math.sin(t / 13 + i))} />)}
  </g>; };

export const PROPS: Record<string, React.FC<PP>> = { flood: Flood, fish: Fish, barreleye: Barreleye, angler: Angler, whale: Whale, click: Click, squid: Squid, shark: Shark, snail: Snail, vent: Vent, xeno: Xeno, amphi: Amphi, dumbo: Dumbo, jelly: Jelly, trieste: Trieste, shell: Shell, bucket: Bucket, jar: JarP, baby: BabyP, egg: Egg, hand: BigHand, cup: Cup, phone: Phone, count: Ticks, chart: Chart, swatch: Swatch, hubcap: Hubcap, rock: Rock, bone: Bone, table: Table, plate: Plate, fridge: Fridge, sandwich: Sandwich, stink: Stink, sandbags: Sandbags, splashline: SplashLine, crackline: CrackLine, lid: Lid, door: Door };
