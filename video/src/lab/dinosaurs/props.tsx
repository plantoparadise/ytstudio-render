// Things in the world. Each is drawn around (0,0) = the point where it stands (or its centre if it floats).
import React from 'react';
import { loadFont } from '@remotion/google-fonts/PermanentMarker';
import { pop, mix } from '../../atlas/Atlas';
import { INK, P, Head, rexAge, smooth, limb } from './rex';
import { Pigeon } from './folk';
export const CHALK = loadFont('normal', { subsets: ['latin'] }).fontFamily;

export type PropProps = { p: string; t: number; f: number; dur: number; n?: number; text?: string; k?: number; c?: string };
const O = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const };
const chalk = { stroke: '#f2efe2', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, opacity: 0.92 };
const draw = (f: number, a: number, len = 24) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.max(0, Math.min(1, (f - a) / len)) });

const Burger: React.FC = () => <g {...O}><path d="M-46,-12H46Q46,0 34,0H-34Q-46,0 -46,-12Z" fill="#e0a14e" /><path d="M-50,-24H50V-12H-50Z" fill="#6b3a24" /><path d="M-48,-28l14,14l14,-10l14,10l16,-12l16,10l14,-12Z" fill="#ffc93c" strokeWidth={3.5} /><path d="M-52,-30q13,10 26,0t26,0t26,0t26,0v-6h-104Z" fill="#6fae46" strokeWidth={3.5} /><path d="M-48,-36Q-46,-72 0,-72Q46,-72 48,-36Z" fill="#eaa955" />{[[-20, -58], [4, -64], [22, -54], [-4, -50]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={4} ry={2.5} fill="#fff3d0" stroke="none" />)}</g>;

const Skull: React.FC<{ holes?: boolean; f: number }> = ({ holes, f }) => {
  const A = rexAge(3);
  return <g>
    <path d={smooth(A.skull)} fill="#d9c9a3" {...O} strokeWidth={1.8} />
    <g transform="rotate(12)"><path d={smooth(A.jaw)} fill="#cdbb92" {...O} strokeWidth={1.8} />
      {holes && [[38, 16, 5], [56, 14, 4], [70, 17, 3.4], [48, 24, 3]].map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r * Math.max(0, pop(f, 6 + i * 6, 8))} fill="#2a1a12" stroke="#8a7650" strokeWidth={1.2} /></g>)}</g>
    <ellipse cx={20} cy={-32} rx={9} ry={11} fill="#2a1a12" /><ellipse cx={46} cy={-22} rx={14} ry={8} fill="#3a281c" /><ellipse cx={2} cy={-22} rx={6} ry={13} fill="#3a281c" /><ellipse cx={88} cy={-20} rx={5} ry={3} fill="#2a1a12" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${20 + i * 7.6},5l3,${9 + (i % 3) * 3}l4,-${9 + (i % 3) * 3}Z`} fill="#f3ead0" stroke={INK} strokeWidth={0.9} />)}
  </g>;
};

export const Prop: React.FC<PropProps> = ({ p, t, f, dur, n = 1, text, k = 0, c }) => {
  switch (p) {
    case 'egg': { const hatch = k, w = Math.sin(t * 0.9) * (f % 46 < 14 ? 7 : 0);
      return <g transform={`rotate(${w})`}>
        <path d="M-62,-58C-62,-120 -34,-176 0,-176C34,-176 62,-120 62,-58C62,-12 32,4 0,4C-32,4 -62,-12 -62,-58Z" fill="#efe4c4" {...O} />
        <path d="M-40,-90Q-36,-140 -10,-156" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-40 + ((i * 37) % 80)} cy={-20 - ((i * 53) % 130)} r={3 + (i % 3)} fill="#b9a27a" opacity={0.6} />)}
        {hatch > 0 && <path d={['M-60,-86l22,14l18,-22', 'M-60,-86l22,14l18,-22l20,24l22,-18', 'M-60,-86l22,14l18,-22l20,24l22,-18l18,20l22,-10M-2,-70l-10,30l14,16'][Math.min(2, hatch - 1)]} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      </g>; }
    case 'shell': return <g {...O} fill="#efe4c4"><path d="M-74,-42L-52,-22L-32,-48L-8,-24L18,-50L40,-28L70,-46Q66,4 0,6Q-68,4 -74,-42Z" /><path d="M84,0L96,-28L112,-14L128,-34L140,2Z" /><path d="M-120,2L-104,-18L-92,2Z" /></g>;
    case 'burger': return <Burger />;
    case 'footbone': return <g {...O} transform="rotate(-18)"><path d={limb([-150, 0], [150, 0], 46, 56, -28)} fill="#e6d7ae" /><path d="M-120,-10Q0,6 120,-14M-60,18l40,-6M40,20l30,-8" fill="none" strokeWidth={3.5} stroke="#a8925f" /></g>;
    case 'scale': return <g {...O}><rect x={-110} y={-70} width={220} height={70} rx={14} fill="#cfd6de" /><rect x={-130} y={-92} width={260} height={24} rx={10} fill="#eef2f6" /><circle cy={-36} r={28} fill="#fff" /><path d="M0,-36V-58" stroke="#d9473a" strokeWidth={6} transform={`rotate(${40 + Math.sin(t / 5) * 8} 0 -36)`} /></g>;
    case 'nerves': { const main = ['M0,0C110,-20 230,-60 470,-55', 'M80,-12C150,-60 230,-105 340,-110', 'M170,-34C250,0 330,10 450,-10', 'M250,-47C300,-90 370,-85 440,-95', 'M60,-6C130,30 260,40 390,35'];
      return <g fill="none" strokeLinecap="round">{main.map((d, i) => <g key={i}><path d={d} stroke="#3a2410" strokeWidth={16} {...draw(f, 4 + i * 5, 26)} /><path d={d} stroke="#ffe45c" strokeWidth={8} {...draw(f, 4 + i * 5, 26)} /></g>)}
        {f > 30 && [[470, -55], [340, -110], [450, -10], [440, -95], [390, 35]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14 + Math.sin(t / 4 + i * 2) * 7} fill="#fff6b0" stroke="#3a2410" strokeWidth={5} />)}</g>; }
    case 'condor': { const w = Math.sin(t / 13) * 6;
      return <g {...O}><path d="M-20,-50L-26,0m-18,0h34M30,-50L34,0m-16,0h34" stroke="#c9a79a" strokeWidth={11} fill="none" />
        <path d="M-90,-90L-175,-40L-120,-40L-70,-60Z" fill="#1c1a22" />
        <path d="M-105,-105Q-80,-200 30,-190Q105,-170 90,-100Q65,-42 -10,-45Q-80,-52 -105,-105Z" fill="#2a2730" />
        <g transform={`rotate(${w} 30 -150)`}><path d="M40,-165Q-40,-200 -165,-75Q-90,-75 -20,-85Q50,-95 40,-165Z" fill="#35313c" /><path d="M10,-135Q-50,-130 -110,-92Q-40,-92 14,-112Z" fill="#eeeae2" strokeWidth={3} /></g>
        <g transform={`translate(${w * 0.6},0)`}><path d="M40,-175Q75,-205 108,-172Q92,-140 58,-145Z" fill="#14121a" /><path d="M76,-178Q70,-250 115,-255Q158,-252 148,-215Q120,-205 108,-170Z" fill="#e8825c" /><path d="M142,-240Q188,-228 172,-196Q165,-210 143,-214Z" fill="#f2e3c4" /><circle cx={122} cy={-230} r={9} fill="#fff" /><circle cx={124} cy={-230} r={4.5} fill={INK} stroke="none" /></g>
      </g>; }
    case 'burgers': return <g>{Array.from({ length: n }, (_, i) => { const col = i % 12, row = Math.floor(i / 12), s = pop(f, (i / n) * Math.min(40, dur * 0.6), 7); return s > 0.01 && <g key={i} transform={`translate(${(col - 5.5) * 96 + (row % 2) * 34},${-row * 58}) scale(${s})`}><Burger /></g>; })}</g>;
    case 'patty': return <g {...O}><ellipse cy={-16} rx={56} ry={20} fill="#8a4a2c" /><path d="M-30,-22l14,8M0,-26l14,8M22,-18l12,6" fill="none" /></g>;
    case 'pill': return <g transform={`rotate(${-20 + Math.sin(t / 12) * 8})`} {...O}><rect x={-52} y={-24} width={104} height={48} rx={24} fill="#fff" /><path d="M0,-24H28A24,24 0 0 1 28,24H0Z" fill="#e8604f" /></g>;
    case 'bottle': return <g {...O}><rect x={-44} y={-112} width={88} height={112} rx={12} fill="#f08c3c" /><rect x={-48} y={-134} width={96} height={26} rx={7} fill="#fff" /><rect x={-44} y={-84} width={88} height={52} fill="#fff" /><path d="M-30,-68H30M-30,-52H16" stroke="#7a8494" strokeWidth={6} /></g>;
    case 'fridge': return <g {...O}><rect x={-90} y={-330} width={180} height={330} rx={18} fill="#d5e6e3" /><path d="M-90,-220H90M-62,-300v54M-62,-196v92" /><rect x={-20} y={-290} width={54} height={44} fill="#fff" transform="rotate(6 7 -268)" /></g>;
    case 'bus': return <g transform={`translate(0,${Math.sin(t / 3) * (k ? 2 : 0)})`} {...O}>
      <path d="M-610,-60V-330Q-610,-372 -566,-372H380Q420,-372 440,-336L478,-232H580Q614,-232 614,-190V-60Z" fill="#f4b223" strokeWidth={8} />
      <rect x={-610} y={-190} width={1224} height={20} fill={INK} stroke="none" />
      {[-560, -440, -320, -200, -80, 40, 160].map((x) => <rect key={x} x={x} y={-330} width={96} height={106} rx={10} fill="#bfe3ee" />)}
      <rect x={286} y={-330} width={70} height={250} fill="#bfe3ee" /><path d="M376,-330H412L446,-240H376Z" fill="#bfe3ee" />
      <text x={-130} y={-112} textAnchor="middle" fontFamily={CHALK} fontSize={60} fill={INK} stroke="none">SCHOOL BUS</text>
      {[-440, 430].map((x) => <g key={x} transform={`translate(${x},-62) rotate(${k ? t * 12 : 0})`}><circle r={76} fill="#20242e" /><circle r={32} fill="#aeb6c4" /><path d="M-30,0H30M0,-30V30" stroke="#596172" /></g>)}
      <circle cx={596} cy={-150} r={17} fill="#fff6c0" /><circle cx={-590} cy={-150} r={15} fill="#e8503c" />
    </g>;
    case 'car': return <g {...O}><path d="M-170,-40V-96L-110,-104L-64,-162H70L120,-104L172,-92V-40Z" fill={c ?? '#4f8fb0'} /><path d="M-92,-108L-54,-148H-4V-108ZM16,-148H62L98,-108H16Z" fill="#cfeaf2" />{[-100, 104].map((x) => <g key={x}><circle cx={x} cy={-38} r={38} fill="#20242e" /><circle cx={x} cy={-38} r={15} fill="#aeb6c4" /></g>)}</g>;
    case 'vacuum': return <g {...O}><path d="M20,-40L110,-300" stroke="#596172" strokeWidth={16} fill="none" /><path d="M96,-300h44" strokeWidth={18} /><path d="M-90,0Q-96,-86 -20,-92Q50,-90 52,0Z" fill="#d9574a" /><circle cx={-48} cy={-4} r={24} fill="#20242e" /><path d="M40,-8H120L134,6H40Z" fill="#39414f" />{[0, 1, 2].map((i) => { const u = (t / 14 + i / 3) % 1; return <path key={i} d={`M${230 - u * 100},${-10 - i * 26}h-26`} stroke="#fff" strokeWidth={6} opacity={u} />; })}</g>;
    case 'birdbath': return <g {...O}><path d="M-22,0L-12,-150H12L22,0Z" fill="#b9bfc6" /><ellipse cy={0} rx={52} ry={12} fill="#9aa2ac" /><path d="M-96,-176Q-90,-130 0,-132Q90,-130 96,-176Z" fill="#c9ced4" /><ellipse cy={-176} rx={96} ry={18} fill="#d9dee3" /><ellipse cy={-176} rx={76} ry={11} fill="#7fc4dc" /><ellipse cx={Math.sin(t / 14) * 20} cy={-176} rx={14 + (t % 30)} ry={3 + (t % 30) / 7} fill="none" stroke="#fff" strokeWidth={2.5} opacity={1 - (t % 30) / 30} /></g>;
    case 'bowl': return <g {...O}><path d="M-90,-48H90L66,0H-66Z" fill={c ?? '#d9574a'} /><ellipse cy={-48} rx={90} ry={16} fill="#8a3a32" />{k > 0 && [-50, -10, 30, 56].map((x, i) => <circle key={i} cx={x} cy={-52 - (i % 2) * 14} r={26} fill="#c96a4a" />)}</g>;
    case 'blanket': return <g {...O}><path d="M-130,0Q-118,-64 -40,-56Q20,-88 74,-50Q132,-52 140,0Z" fill={c ?? '#c85c5c'} /><path d="M-90,-30Q-20,-52 60,-32M-40,-52L-56,0M40,-60L46,0" fill="none" stroke="#ffd9a0" strokeWidth={7} /></g>;
    case 'sign': return <g transform={`rotate(${Math.sin(t / 7) * 7})`} {...O}><path d="M-8,0V-190H8V0Z" fill="#8a6440" /><rect x={-100} y={-310} width={200} height={130} rx={8} fill="#fdf6e3" /><g transform="translate(-22,-240) scale(0.5)"><path d={smooth(rexAge(3).skull)} fill="#6b5030" /><path d={smooth(rexAge(3).jaw)} fill="#6b5030" transform="rotate(20)" /></g><circle cy={-245} r={52} fill="none" stroke="#d94a3a" strokeWidth={13} /><path d="M-36,-281L36,-209" stroke="#d94a3a" strokeWidth={13} /></g>;
    case 'clipboard': return <g {...O}><rect x={-46} y={-60} width={92} height={120} rx={8} fill="#a9774c" /><rect x={-36} y={-46} width={72} height={96} fill="#fffaf0" /><rect x={-20} y={-70} width={40} height={20} fill="#b9c2cc" />{[-26, -6, 14, 34].map((y) => <path key={y} d={`M-24,${y}H24`} stroke="#8a93a4" strokeWidth={5} />)}</g>;
    case 'phone': return <g {...O}><rect x={-28} y={-52} width={56} height={104} rx={10} fill="#2a3142" /><rect x={-20} y={-40} width={40} height={74} fill="#9fe0f0" /></g>;
    case 'mailbox': return <g {...O}><rect x={-8} y={-130} width={16} height={130} fill="#7a5636" /><path d="M-56,-130V-176Q-56,-206 -20,-206H30Q56,-206 56,-176V-130Z" fill={c ?? '#4f7fb0'} /><path d="M40,-196V-236h30v20h-24" fill="#d94a3a" /></g>;
    case 'rings': return <g>{[0, 1, 2, 3].map((i) => { const u = ((f / 30 + i / 4) % 1); return <circle key={i} r={40 + u * 420} fill="none" stroke="#ffe9a8" strokeWidth={14 * (1 - u) + 2} opacity={(1 - u) * 0.8} />; })}</g>;
    case 'zzz': return <g fontFamily={CHALK} fill="#fff" {...O} strokeWidth={8} paintOrder="stroke">{[0, 1, 2].map((i) => { const u = (t / 60 + i / 3) % 1; return <text key={i} x={u * 80 + Math.sin(u * 8) * 12} y={-u * 150} fontSize={30 + u * 44} opacity={1 - u * u}>z</text>; })}</g>;
    case 'hearts': return <g>{[0, 1, 2].map((i) => { const u = (t / 48 + i / 3) % 1; return <path key={i} transform={`translate(${Math.sin(u * 7 + i) * 26},${-u * 170}) scale(${0.6 + u * 0.7})`} d="M0,14C-30,-8 -16,-32 0,-14C16,-32 30,-8 0,14Z" fill="#ff6b7d" {...O} strokeWidth={3} opacity={1 - u * u} />; })}</g>;
    case 'sweat': return <g>{[0, 1].map((i) => { const u = (t / 30 + i / 2) % 1; return <path key={i} transform={`translate(${i * 60},${u * 60})`} d="M0,-18C12,0 14,6 14,14A14,14 0 1 1 -14,14C-14,6 -12,0 0,-18Z" fill="#8fe0ff" {...O} strokeWidth={4} opacity={1 - u * u} />; })}</g>;
    case 'bang': return <g transform={`scale(${pop(f, 0, 8)}) rotate(${Math.sin(t) * 3})`} {...O}><path d="M0,-90L22,-34L82,-58L50,-6L96,24L36,30L42,88L0,48L-42,88L-36,30L-96,24L-50,-6L-82,-58L-22,-34Z" fill="#ffd34d" /></g>;
    case 'quest': return <text textAnchor="middle" fontFamily={CHALK} fontSize={130} fill="#ffe27a" {...O} strokeWidth={12} paintOrder="stroke" transform={`translate(0,${Math.sin(t / 9) * 10}) scale(${pop(f, 0, 9)})`}>?</text>;
    case 'tooth': return <g {...O}><path d="M-34,-10C-44,-130 -10,-240 46,-300C50,-220 62,-100 34,-10C30,60 24,110 6,130C-16,100 -30,50 -34,-10Z" fill="#f7ecc8" /><path d="M-32,-8Q0,8 34,-10" fill="none" /><path d="M-10,-60Q-10,-180 30,-260" fill="none" stroke="#fff" strokeWidth={8} opacity={0.7} /><path d="M-30,40Q0,54 26,40" fill="none" stroke="#c9b27a" /></g>;
    case 'ruler': return <g {...O}><rect x={-40} y={-430} width={56} height={430} fill="#ffd34d" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-40,${-i * 35}h${i % 3 === 0 ? 34 : 20}`} strokeWidth={4} />)}<text x={34} y={-200} fontFamily={CHALK} fontSize={52} fill="#fff" {...O} strokeWidth={9} paintOrder="stroke">{text}</text></g>;
    case 'ball': return <g {...O}><circle r={60} fill="#fffaf0" /><path d="M-40,-44Q-6,0 -40,44M40,-44Q6,0 40,44" fill="none" stroke="#d94a3a" strokeDasharray="8 7" /></g>;
    case 'barbell': return <g transform={`translate(0,${-Math.abs(Math.sin(t / 10)) * 40})`} {...O}><rect x={-150} y={-9} width={300} height={18} fill="#aab2c0" />{[-1, 1].map((s) => <g key={s}><rect x={s * 118 - 20} y={-66} width={40} height={132} rx={10} fill="#39414f" /><rect x={s * 160 - 14} y={-44} width={28} height={88} rx={8} fill="#39414f" /></g>)}</g>;
    case 'thermo': return <g {...O}><path d="M-18,-240Q-18,-264 0,-264Q18,-264 18,-240V-52A38,38 0 1 1 -18,-52Z" fill="#fff" /><circle cy={-22} r={25} fill="#e8503c" stroke="none" /><rect x={-7} y={-20 - 190 * Math.min(1, (f + 8) / 40)} width={14} height={190 * Math.min(1, (f + 8) / 40)} fill="#e8503c" stroke="none" />{text && <text x={46} y={-150} fontFamily={CHALK} fontSize={54} fill="#fff" strokeWidth={10} paintOrder="stroke">{text}</text>}</g>;
    case 'bubbles': return <g>{Array.from({ length: 16 }, (_, i) => { const u = ((t / 110 + i * 0.173) % 1), x = ((i * 137) % 700) - 350; return <g key={i} transform={`translate(${x + Math.sin(t / 20 + i) * 16},${-u * 560})`} opacity={Math.sin(u * Math.PI)}><circle r={24 + (i % 4) * 8} fill="#bfefff" fillOpacity={0.35} stroke="#eafaff" strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily={CHALK} fontSize={26} fill="#0f4a66">O₂</text></g>; })}</g>;
    case 'feathers': return <g>{Array.from({ length: 12 }, (_, i) => { const u = Math.min(1, (f + (i % 4) * 4) / 46), x = ((i * 89) % 260) - 130; return <g key={i} transform={`translate(${x * (0.4 + u)},${-Math.sin(u * Math.PI) * 150 - (i % 3) * 26 + u * u * 40}) rotate(${i * 47 + t * 3 * (1 - u)})`}><path d="M-30,0Q-6,-14 30,0Q-6,14 -30,0Z" fill={i % 2 ? '#8d99ad' : '#c3ccda'} {...O} strokeWidth={3} /><path d="M-34,0H24" stroke={INK} strokeWidth={2.5} /></g>; })}</g>;
    case 'skull': return <g transform="scale(5) translate(-50,10)"><Skull f={f} /></g>;
    case 'holes': return <g transform="scale(6.4) translate(-52,8)"><Skull holes f={f} /></g>;
    case 'plinth': return <g {...O}><rect x={-220} y={-90} width={440} height={90} fill="#6d5a48" /><rect x={-250} y={-118} width={500} height={32} fill="#8a735a" /><rect x={-90} y={-66} width={180} height={42} fill="#e8d9a8" />{text && <text y={-32} textAnchor="middle" fontFamily={CHALK} fontSize={36} fill={INK} stroke="none">{text}</text>}</g>;
    case 'xray': return <g {...O}><rect x={-260} y={-200} width={520} height={400} rx={14} fill="#10283a" strokeWidth={14} stroke="#c9d2de" />
      <g opacity={0.9}><path d={limb([-160, -90], [160, 90], 46, 46, -20)} fill="#cfe8f4" stroke="none" />{k > 0 && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-110 + ((i * 53) % 220)} cy={-62 + (-110 + ((i * 53) % 220) + 160) * 0.5625 - 16 + ((i * 29) % 36)} r={5} fill="#4a7f9a" stroke="none" opacity={pop(f, i * 0.8, 6)} />)}</g></g>;
    case 'microbe': { const bad = 1 + Math.sin(t / 9) * 0.05;
      return <g transform={`scale(${bad},${2 - bad}) rotate(${Math.sin(t / 23) * 7})`}>
        {[-40, -14, 14, 40].map((a, i) => <path key={i} d={`M${60 + i * 2},${a}q${70},${Math.sin(t / 5 + i) * 60} ${130},${a * 0.8 + Math.sin(t / 5 + i + 2) * 40}t${90},${a * 0.4 + Math.sin(t / 5 + i + 4) * 34}`} fill="none" stroke="#6a2f7a" strokeWidth={11} strokeLinecap="round" />)}
        <path d="M-170,6Q-120,-6 -92,-20" stroke="#6a2f7a" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M-110,0C-100,-90 -10,-118 58,-84C108,-56 108,56 52,90C-14,126 -100,80 -110,0Z" fill="#b25cc0" {...O} strokeWidth={9} />
        <path d={`M-96,-46${Array.from({ length: 8 }, (_, i) => `Q${-90 + i * 19},${-118 - (i % 2) * 18 + Math.sin(t / 4 + i) * 9} ${-78 + i * 19},${-92 + Math.abs(i - 3.5) * 6}`).join('')}`} fill="#d58ae0" {...O} />
        {[[-44, -22], [30, -26]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={24} ry={20} fill="#fff6a0" {...O} /><circle cx={x + 6} cy={y + 4} r={8} fill={INK} /><path d={i ? `M${x - 30},${y - 16}L${x + 30},${y - 36}` : `M${x - 30},${y - 36}L${x + 30},${y - 16}`} stroke={INK} strokeWidth={13} strokeLinecap="round" /></g>)}
        <path d="M-56,30Q-6,74 48,28Q-2,48 -56,30Z" fill="#4a1038" {...O} /><path d="M-30,40l8,14l8,-10M12,44l8,10l8,-16" fill="#fff" stroke={INK} strokeWidth={3} />
      </g>; }
    case 'bigpigeon': return <g transform="scale(5)"><Pigeon t={t} stare /></g>;
    case 'calendar': return <g {...O}><rect x={-110} y={-130} width={220} height={240} rx={14} fill="#fffaf0" /><rect x={-110} y={-130} width={220} height={60} rx={14} fill="#d9574a" /><text y={46} textAnchor="middle" fontFamily={CHALK} fontSize={(text ?? '').length > 3 ? 70 : 112} fill={INK} stroke="none">{text}</text>
      {f < 30 && [0, 1, 2].map((i) => { const u = Math.max(0, (f - i * 7) / 16); return u > 0 && u < 1 && <rect key={i} x={-110} y={-70} width={220} height={180} fill="#fff" opacity={1 - u} transform={`translate(${u * 180},${u * u * 260}) rotate(${u * 50})`} />; })}</g>;
    case 'clock': return <g {...O}><circle r={90} fill="#fffaf0" strokeWidth={10} /><path d="M0,0V-62" strokeWidth={9} transform={`rotate(${f * 14})`} /><path d="M0,0V-42" strokeWidth={11} transform={`rotate(${f * 1.4})`} /></g>;
    case 'table': return <g {...O}><rect x={-240} y={-190} width={480} height={30} fill="#8a5a3c" /><path d="M-210,-160V0M210,-160V0" strokeWidth={22} stroke="#6d4530" /></g>;
    case 'haybed': return <g stroke="#f0cd6a" strokeWidth={8} strokeLinecap="round"><ellipse rx={420} ry={50} fill="#c9a24e" stroke="none" />{Array.from({ length: 80 }, (_, i) => <path key={i} d={`M${-400 + ((i * 97) % 800)},${-30 + ((i * 31) % 60)}l${40 - ((i * 13) % 80)},${-16 + ((i * 7) % 30)}`} stroke={i % 2 ? '#f0cd6a' : '#e0b450'} />)}</g>;
    // ---------- chalk on the garage door ----------
    case 'cline': return <path d="M-700,0H700" {...chalk} {...draw(f, 0)} />;
    case 'cbus': return <g {...chalk}><path d="M-300,-30V-170H190L220,-110H300V-30Z" {...draw(f, 2)} />{[-270, -190, -110, -30, 50, 130].map((x, i) => <rect key={x} x={x} y={-150} width={56} height={46} {...draw(f, 8 + i * 2, 8)} />)}<circle cx={-200} cy={-24} r={38} {...draw(f, 14)} /><circle cx={210} cy={-24} r={38} {...draw(f, 16)} /></g>;
    case 'crex': { const A = rexAge(3), top = A.spine.map((q, i) => [q[0], q[1] - A.up[i]] as P), bot = A.spine.map((q, i) => [q[0], q[1] + A.dn[i]] as P);
      return <g transform="translate(0,-100)"><path d={smooth([...top, [135, -88], [168, -80], [172, -52], [120, -40], ...bot.slice(0, 8).reverse()])} {...chalk} {...draw(f, 2, 34)} vectorEffect="non-scaling-stroke" strokeWidth={6 / 1} /><path d="M-4,26L20,58L0,88L2,100H24M28,20L54,54L40,84L44,100H64M70,8l12,22l16,2M118,-52L170,-60" {...chalk} strokeWidth={4} {...draw(f, 20)} /><circle cx={130} cy={-68} r={5} {...chalk} strokeWidth={3.5} /></g>; }
    case 'cman': return <g {...chalk}><circle cy={-148} r={24} {...draw(f, 4, 10)} /><path d="M0,-124V-60L-28,0M0,-60L28,0M-36,-96H36" {...draw(f, 10)} /></g>;
    case 'ccurve': return <g>
      <path d="M-520,-460V0H560" {...chalk} {...draw(f, 0, 14)} />
      <path d="M-515,-6C-330,-20 -250,-80 -140,-250C-60,-380 20,-410 520,-418" {...chalk} stroke="#ffd34d" strokeWidth={10} {...draw(f, 8, 34)} />
      <path d="M-515,-4C-300,-20 -120,-150 100,-270C260,-350 380,-390 520,-400" {...chalk} stroke="#7fd9ff" strokeWidth={10} {...draw(f, 22, 34)} />
      <g fontFamily={CHALK} fill="#f2efe2" fontSize={64}><text x={-540} y={-490}>WEIGHT</text><text x={430} y={76}>AGE</text>{f > 34 && <text x={-440} y={-400} fill="#ffd34d">older studies</text>}{f > 50 && <text x={90} y={-190} fill="#7fd9ff">newer study</text>}</g></g>;
    case 'cnum': return <text textAnchor="middle" fontFamily={CHALK} fontSize={96} fill={c ?? '#f2efe2'} transform={`scale(${pop(f, 6, 9)})`}>{text}</text>;
    case 'label': return <text textAnchor="middle" fontFamily={CHALK} fontSize={62} fill={c ?? '#fff'} stroke={INK} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" transform={`scale(${pop(f, 4, 9)}) rotate(-3)`}>{text}</text>;
    case 'map': { const grow = Math.max(0, Math.min(1, (f - 8) / 26));
      return <g {...O}><path d="M-640,-360L-220,-390L220,-350L640,-380V370L220,400L-220,360L-640,390Z" fill="#f3e6c2" strokeWidth={8} />
        <path d="M-220,-390V360M220,-350V400" stroke="#cdbb8a" strokeWidth={6} />
        <path d="M-640,60Q-300,-20 0,60T640,0M-120,-375Q-60,-60 -180,370M250,-350Q180,0 340,385" fill="none" stroke="#b59a66" strokeWidth={20} />
        <path d="M-640,230Q-300,160 0,250T640,210" fill="none" stroke="#7fbcd4" strokeWidth={30} />
        {Array.from({ length: 34 }, (_, i) => { const x = -580 + ((i * 211) % 1150), y = -310 + ((i * 137) % 640); return <path key={i} transform={`translate(${x},${y})`} d="M-16,0V-20L0,-34L16,-20V0Z" fill={['#c2604f', '#4f8a8b', '#d3a04a', '#7a68a6'][i % 4]} strokeWidth={3.5} />; })}
        {k === 1 && <g><circle r={330 * grow} fill="#e8503c" fillOpacity={0.12} stroke="#e8503c" strokeWidth={9} strokeDasharray="26 18" />{grow > 0.7 && [-1, 1].map((s) => <g key={s} transform={`translate(${s * 140},${s * 40}) scale(${s},1)`}><g transform="scale(0.75)"><Head A={rexAge(3)} open={0} eye="angry" look={[0, 0]} t={t} uid={`mp${s + 1}`} sick={0} px={1.2} /></g></g>)}</g>}
        {k === 2 && <g transform={`translate(${Math.sin(t / 40) * 180},${Math.cos(t / 33) * 70})`}><circle r={34 + (f % 24)} fill="none" stroke="#e8503c" strokeWidth={7} opacity={1 - (f % 24) / 24} /><circle r={24} fill="#e8503c" /></g>}
        {text && <text y={-290} textAnchor="middle" fontFamily={CHALK} fontSize={60} fill={mix(INK, '#8a3a2a', 0.4)} stroke="none">{text}</text>}
      </g>; }
    default: return null;
  }
};
