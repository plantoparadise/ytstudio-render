// Things: each draws around its own origin (the floor or table point under it). t = film time, f = frames since it appeared.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { Glow, Grad, rnd, clamp } from '../monster/fx';
import { pop, mix } from '../../atlas/Atlas';
import { INK, Head, Hand, Holding, Age, Who, Mood, skinOf } from './people';
import { Clock, Scan, Portrait, HAND } from './sets';

export type PP = { t: number; f: number; u: number; dur: number; uid: string; o: any; talk: number };
const S = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

/** side of a bed seen from the front: head on the pillow at (-200,-250) */
const Bed: React.FC<PP> = ({ t, uid, o, talk }) => {
  const who = (o.who ?? 'you') as Who, age = (o.age ?? 'kid') as Age, breathe = Math.sin(t / 24) * 6, len = age === 'kid' ? 0.86 : 1;
  const quilt = o.quilt ?? '#4a63b8';
  return <g>
    <ellipse cx={0} cy={4} rx={480} ry={34} fill="#0a0414" opacity={0.4} />
    <rect x={-440} y={-420} width={70} height={420} rx={30} fill="#8a5434" {...S(6)} /><circle cx={-405} cy={-430} r={34} fill="#a86a44" {...S(5)} />
    <rect x={370} y={-270} width={60} height={270} rx={24} fill="#8a5434" {...S(6)} />
    <rect x={-390} y={-180} width={790} height={110} rx={30} fill="#e8e0ee" {...S()} />
    <rect x={-390} y={-90} width={790} height={50} fill="#6a3c26" {...S()} />
    <rect x={-370} y={-290} width={280} height={130} rx={60} fill="#f8f4fc" {...S()} />
    {!o.empty && <g transform={`translate(${-210},${-270 + breathe * 0.3}) rotate(${o.tilt ?? -14}) scale(${age === 'kid' ? 0.98 : 1})`}><Head who={who} age={age} mood={(o.mood ?? 'soft') as Mood} look={o.look ?? [0.3, 0]} talk={talk} t={t} shut={o.shut} tear={o.tear} uid={uid + 'h'} beard={o.beard} /></g>}
    <path d={o.empty ? 'M-150,-190 Q0,-230 200,-196 Q340,-200 396,-170 V-70 Q100,-40 -170,-70 Z' : `M-260,-186 Q-180,-${222 + breathe} -60,-${214 + breathe} Q${60 * len},-${250 + breathe * 1.4} 190,-${204 + breathe} Q330,-216 396,-170 V-66 Q100,-30 -270,-70 Z`} fill={quilt} {...S(6)} />
    {[[-150, -130], [10, -160], [170, -124], [300, -150], [80, -96], [-60, -92]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y - (o.empty ? 0 : breathe * 0.6)})`} d="M0,-18 L5,-5 L18,-4 L8,5 L11,17 L0,10 L-11,17 L-8,5 L-18,-4 L-5,-5Z" fill={mix(quilt, '#ffffff', 0.45)} />)}
    <path d={`M-258,-184 Q-100,-${196 + breathe} -20,-${190 + breathe}`} fill="none" stroke="#f4f0fc" strokeWidth={22} strokeLinecap="round" />
    {o.hand && <g><path d="M-80,-190 Q10,-240 80,-196" fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" /><path d="M-80,-190 Q10,-240 80,-196" fill="none" stroke="#e5a624" strokeWidth={34} strokeLinecap="round" /><Hand p={[90, -188]} r={24} skin={skinOf(who)} s={1} /></g>}
  </g>;
};

/** table seen a little from above, front edge at y -180 */
const Table: React.FC<PP> = ({ o }) => {
  const w = o.w ?? 1100;
  return <g>
    <path d={`M${-w / 2 + 30},-240 H${w / 2 - 30} L${w / 2 + 20},-170 H${-w / 2 - 20}Z`} fill={o.c ?? '#c88a58'} {...S(6)} />
    <rect x={-w / 2 - 20} y={-170} width={w + 40} height={40} rx={8} fill="#8a5434" {...S(6)} />
    {[-w / 2 + 30, w / 2 - 80].map((x) => <rect key={x} x={x} y={-130} width={50} height={250} fill="#6a3c26" {...S(5)} />)}
    <path d={`M${-w / 2},-234 H${w / 2}`} stroke="#ffe0a8" strokeWidth={5} opacity={0.6} />
  </g>;
};

const Bowl: React.FC<PP> = ({ t, o }) => <g>
  <ellipse cx={0} cy={4} rx={76} ry={12} fill="#0a0414" opacity={0.25} />
  <path d="M-70,-56 H70 Q62,4 30,6 H-30 Q-62,4 -70,-56Z" fill="#f4f0e8" {...S()} /><path d="M-64,-34 H64" stroke="#3d7ea8" strokeWidth={9} />
  <ellipse cx={0} cy={-56} rx={70} ry={15} fill="#f8ecc8" {...S()} />{[-40, -14, 14, 38, 2].map((x, i) => <circle key={i} cx={x} cy={-57 + (i % 2) * 5} r={9} fill="#e8b048" {...S(2.5)} />)}
  {!o.cold && [0, 1].map((i) => <path key={i} d={`M${-20 + i * 40},-78 q${14 * Math.sin(t / 9 + i)},-22 0,-44 q${-14 * Math.sin(t / 9 + i)},-20 0,-40`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.35} strokeLinecap="round" />)}
</g>;

const Mug: React.FC<PP> = ({ t, f, o, dur }) => {
  const fall = o.fall ? Easing.in(Easing.quad)(clamp((f - o.fall * dur) / 12)) : 0, broke = o.fall && f > o.fall * dur + 12, k = clamp((f - o.fall * dur - 12) / 8);
  if (broke) return <g transform="translate(0,240)">{[[-60, -20, -30], [-10, 2, 50], [46, -14, 10], [84, 0, -70]].map(([x, y, r], i) => <path key={i} transform={`translate(${x * (0.4 + k)},${y - Math.sin(k * Math.PI) * 60}) rotate(${r})`} d="M-22,-16 L18,-10 L8,22 L-14,14Z" fill="#e2604f" {...S(4)} />)}<ellipse cx={10} cy={10} rx={110 * k} ry={20 * k} fill="#7a4a30" opacity={0.7} /></g>;
  return <g transform={`translate(${fall * 40},${fall * 240}) rotate(${fall * 120})`}><path d="M-34,-84 H34 V-8 Q34,4 20,4 H-20 Q-34,4 -34,-8Z" fill="#e2604f" {...S()} /><path d="M34,-66 q34,0 30,26 q-4,20 -30,18" fill="none" stroke={INK} strokeWidth={14} /><path d="M34,-66 q34,0 30,26 q-4,20 -30,18" fill="none" stroke="#e2604f" strokeWidth={7} />
    {!o.fall && <path d={`M0,-100 q${12 * Math.sin(t / 8)},-18 0,-38`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.4} strokeLinecap="round" />}</g>;
};

/** the drawing, flat or held: o.k from/to = how far it is drawn */
const Paper: React.FC<PP> = ({ u, uid, o }) => {
  const k = Array.isArray(o.k) ? interpolate(u, [0.02, 0.85], o.k, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : o.k ?? 1;
  const tip: [number, number] = [-50 + Math.sin(u * 60) * 46, -40 + u * 130 + Math.cos(u * 47) * 14];
  return <g>
    {o.glow && <Glow id={`${uid}pg`} x={0} y={0} r={360} c="#ffd27a" o={o.glow} />}
    <Portrait uid={uid} k={k} kid={o.kid} blur={o.blur ? interpolate(u, [0, 1], o.blur) : 0} name={o.name} />
    {o.pencil && <g transform={`translate(${tip[0]},${tip[1]}) rotate(32)`}><path d="M0,0 L-12,-28 V-170 H12 V-28Z" fill="#e8b830" {...S(4)} /><path d="M0,0 L-6,-14 H6Z" fill={INK} /><rect x={-12} y={-186} width={24} height={18} rx={5} fill="#e2707a" {...S(4)} /><Hand p={[16, -66]} r={34} skin={skinOf(o.hand ?? 'you')} s={-1} /></g>}
    {o.holders && [-1, 1].map((s) => <Holding key={s} x={s * 122} y={92} s={s as 1} skin={skinOf(o.hand ?? 'you')} />)}
  </g>;
};

const Crayons: React.FC<PP> = () => <g>{['#d0493c', '#3d7ea8', '#e8b830', '#4d8a6a', '#8a5cb8'].map((c, i) => <g key={c} transform={`translate(${i * 34 - 70},${-6 - (i % 2) * 6}) rotate(${(rnd(i) - 0.5) * 60})`}><rect x={-10} y={-70} width={20} height={70} rx={4} fill={c} {...S(3.5)} /><path d="M-10,-70 L0,-90 L10,-70Z" fill={c} {...S(3.5)} /></g>)}</g>;

const Calendar: React.FC<PP> = ({ t, f, u, o }) => {
  const [a, b]: number[] = o.n ?? [1, 1], n = Math.round(interpolate(u, [0.05, 0.75], [a, b], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })), moving = a !== b && u < 0.75;
  return <g>
    <rect x={-160} y={-200} width={320} height={360} rx={18} fill="#fbf6ea" {...S(7)} /><path d="M-160,-182 a18,18 0 0 1 18,-18 H142 a18,18 0 0 1 18,18 V-110 H-160Z" fill="#d0493c" {...S(7)} />
    {[-90, 90].map((x) => <path key={x} d={`M${x},-228 V-176`} stroke="#c8c4bc" strokeWidth={18} strokeLinecap="round" />)}
    <text y={-134} textAnchor="middle" fontFamily={HAND} fontSize={60} fill="#fff">{o.label ?? 'AGE'}</text>
    <text y={90} textAnchor="middle" fontFamily={HAND} fontSize={String(n).length > 2 ? 160 : 210} fill={INK}>{n}</text>
    {moving && [0, 1, 2].map((i) => { const p = ((f + i * 7) % 21) / 21; return <g key={i} transform={`translate(${p * 320 * (i % 2 ? 1 : -1)},${-60 + p * p * 500}) rotate(${p * 200}) scale(${1 - p * 0.3})`} opacity={1 - p}><rect x={-120} y={-90} width={240} height={180} fill="#fbf6ea" {...S(5)} /></g>; })}
  </g>;
};

const Pot: React.FC<PP> = ({ t, o }) => <g>
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-30 + i * 20},${-40} Q${-40 + i * 24},${-90 - Math.sin(t / 4 + i) * 24} ${-24 + i * 18},${-30}Z`} fill={i % 2 ? '#ffb03a' : '#ff6a2a'} opacity={0.9} transform="translate(0,40)" />)}
  <Glow id="potfire" x={0} y={10} r={240} c="#ff8a3c" o={0.6} />
  <path d="M-110,-130 H110 Q112,-20 50,-6 H-50 Q-112,-20 -110,-130Z" fill="#3a3440" {...S(6)} /><ellipse cx={0} cy={-130} rx={110} ry={24} fill="#e8c048" {...S(6)} />
  {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-80 + rnd(i) * 160} cy={-136 + rnd(i + 2) * 12 - ((t + i * 9) % 26) / 26 * 10} r={5 + rnd(i + 4) * 4} fill="#f8dc70" {...S(2)} />)}
  {[0, 1, 2].map((i) => { const p = ((t + i * 22) % 66) / 66; return <path key={i} d={`M${-50 + i * 50},${-160 - p * 160} q${30 * Math.sin(t / 11 + i)},-30 0,-60`} fill="none" stroke="#fff" strokeWidth={12 + p * 16} opacity={0.3 * (1 - p)} strokeLinecap="round" />; })}
  {o.stir && <g transform={`rotate(${Math.sin(t / 6) * 14},0,-130)`}><path d="M10,-120 L90,-290" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M10,-120 L90,-290" stroke="#c88a58" strokeWidth={14} strokeLinecap="round" /></g>}
</g>;

const Desk: React.FC<PP> = () => <g>
  <path d="M-190,-200 H190 L208,-164 H-208Z" fill="#d89a60" {...S(5)} /><rect x={-208} y={-164} width={416} height={60} rx={8} fill="#a86c40" {...S(5)} />
  {[-180, 154].map((x) => <rect key={x} x={x} y={-104} width={26} height={180} fill="#5a5a68" {...S(4)} />)}
</g>;

const Baby: React.FC<PP> = ({ t, uid, o, talk }) => {
  const b = Math.sin(t / 18) * 3;
  return <g transform={`rotate(${o.rock ? Math.sin(t / 16) * 5 : 0})`}>
    <path d={`M-110,${-10} Q-120,${-84 - b} -30,${-80 - b} Q90,${-96 - b} 130,-30 Q140,24 50,34 Q-70,44 -110,-10Z`} fill={o.c ?? '#ffd0c0'} {...S()} />
    <path d="M-30,-70 Q40,-20 30,32 M30,-78 Q96,-40 92,26" fill="none" stroke={mix(o.c ?? '#ffd0c0', INK, 0.25)} strokeWidth={6} />
    <g transform="translate(-92,-52) rotate(-20) scale(0.62)"><circle r={74} fill="#d89c74" {...S(8)} />
      <g fill="#5a2c1c"><path d="M-14,-72 q10,-34 34,-18 q-18,2 -14,22Z" /></g>
      {o.cry ? <path d="M-44,-4 q16,12 32,2 M12,-2 q16,10 32,-2" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /> : o.awake ? <g>{[-28, 28].map((x) => <g key={x}><circle cx={x} cy={2} r={16} fill="#fff" {...S(5)} /><circle cx={x + 2} cy={4} r={10} fill="#2a1410" /><circle cx={x - 2} cy={0} r={4} fill="#fff" /></g>)}</g> : <path d="M-44,4 q16,14 32,0 M12,4 q16,14 32,0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
      <ellipse cy={36} rx={o.cry ? 24 : 9 + talk * 10} ry={o.cry ? 22 + Math.sin(t / 2.5) * 6 : 6 + talk * 14} fill="#7a2434" {...S(4)} />
      {o.cry && [-1, 1].map((q) => <path key={q} transform={`translate(${q * 40},${14 + ((t + (q > 0 ? 9 : 0)) % 18) * 2})`} d="M0,-12 C6,-2 8,3 8,7 A8,8 0 1 1 -8,7 C-8,3 -6,-2 0,-12Z" fill="#cdeeff" stroke="#4a86b0" strokeWidth={3} />)}<g fill="#e0605c" opacity={0.35}><ellipse cx={-46} cy={28} rx={14} ry={9} /><ellipse cx={46} cy={28} rx={14} ry={9} /></g></g>
    {o.cry && [0, 1, 2].map((i) => { const p = ((t + i * 8) % 24) / 24; return <path key={i} d={`M${-190 - p * 60},${-120 - i * 12} q-26,40 0,80`} fill="none" stroke="#fff2c0" strokeWidth={9} strokeLinecap="round" opacity={1 - p} />; })}
    {o.fist && <Hand p={[-10, -84 - b + Math.sin(t / 7) * 6]} r={17} skin="#d89c74" s={1} />}
  </g>;
};

/** close-up: a big finger held by a very small hand */
const Grip: React.FC<PP> = ({ t, o, u }) => {
  const k = interpolate(u, [0.1, 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), skin = skinOf(o.who ?? 'you'), tap = o.tap && u > 0.45 ? Math.abs(Math.sin((u - 0.45) * 26)) * 30 * (u < 0.7 ? 1 : 0) : 0;
  return <g>
    <path d="M-900,120 Q-500,40 -260,60 Q-100,20 40,0 Q190,-30 300,-6 Q350,26 310,70 Q200,90 60,100 Q-40,190 -300,220 L-900,330Z" fill={o.old ? mix(skin, '#c0b0b0', 0.3) : skin} {...S(9)} />
    <path d="M60,100 Q-20,90 -90,60 M180,6 q30,6 40,26" fill="none" stroke={mix(skin, INK, 0.35)} strokeWidth={7} strokeLinecap="round" />
    {o.old && <path d="M-330,110 q40,-20 80,0 M-300,150 q50,-10 90,6 M-90,44 q14,24 6,48 M-50,34 q14,24 8,46" fill="none" stroke={mix(skin, INK, 0.35)} strokeWidth={6} strokeLinecap="round" />}
    {(() => { const baby = mix(skin, '#ffb0a0', 0.25), sq = tap / 30; return <g transform={`translate(${110},${-(1 - k) * 150})`}>
      {/* arm and palm from above, four small fingers wrapped down over the big one */}
      <path d="M30,-6 Q120,-120 330,-250 L440,-150 Q250,-70 150,30 Q90,50 30,-6Z" fill={baby} {...S(8)} />
      <path d="M-80,-6 Q-70,-70 30,-66 Q130,-62 160,-4 Q150,30 100,24 Q20,8 -60,30 Q-90,24 -80,-6Z" fill={baby} {...S(8)} />
      {[-66, -16, 34, 84].map((x, i) => <g key={x} transform={`translate(${x},${-6 + i * 2}) rotate(${7 - i * 3}) scale(${1 + sq * 0.08},${1 - sq * 0.14})`}><rect x={-22} y={0} width={44} height={96 - Math.abs(i - 1) * 10} rx={22} fill={baby} {...S(7)} /><path d={`M-10,${76 - Math.abs(i - 1) * 10} q10,-6 20,0`} fill="none" stroke={mix(skin, INK, 0.35)} strokeWidth={4} /></g>)}
      {tap > 4 && [-1, 1].map((q) => <path key={q} d={`M${q * 190},30 q${q * 34},40 0,80 M${q * 226},8 q${q * 56},62 0,124`} fill="none" stroke="#fff2c0" strokeWidth={8} strokeLinecap="round" opacity={0.8} />)}
    </g>; })()}
  </g>;
};

const Easel: React.FC<PP> = (p) => <g>
  <path d="M-150,0 L-40,-520 L0,0 M150,0 L40,-520" stroke={INK} strokeWidth={26} strokeLinecap="round" fill="none" /><path d="M-150,0 L-40,-520 L0,0 M150,0 L40,-520" stroke="#a86c40" strokeWidth={16} strokeLinecap="round" fill="none" />
  <g transform="translate(0,-330) scale(1.15)"><Paper {...p} o={{ ...p.o, pencil: false }} /></g>
  <rect x={-170} y={-160} width={340} height={26} rx={8} fill="#c88a58" {...S(5)} />
</g>;

/** a chart of one night drawn in light: the four or five dream periods, and a pointer that walks along */
const Night: React.FC<PP> = ({ u, f, o }) => {
  const W = 1300, H = 330, rem: [number, number][] = [[0.14, 0.035], [0.32, 0.05], [0.5, 0.065], [0.69, 0.08], [0.87, 0.095]];
  const pts: [number, number][] = [[0, 0]]; let prev = 0;
  rem.forEach(([c, w], i) => { pts.push([prev + (c - w / 2 - prev) * 0.45, 0.95 - i * 0.12], [c - w / 2, 0.12], [c + w / 2, 0.12]); prev = c + w / 2; });
  pts.push([1, 0]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${-W / 2 + x * W},${-H / 2 + y * H}`).join(' ');
  const k = interpolate(u, [0.02, o.slow ? 0.9 : 0.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <g>
    <rect x={-W / 2 - 70} y={-H / 2 - 90} width={W + 140} height={H + 200} rx={36} fill="#10143a" opacity={0.93} stroke="#8a90d8" strokeWidth={5} />
    <path d={d} fill="none" stroke="#a8c4ff" strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
    {rem.map(([c, w], i) => k > c && <g key={i}><rect x={-W / 2 + (c - w / 2) * W} y={-H / 2 + 0.12 * H - 22} width={w * W} height={44} rx={14} fill="#ffb04a" {...S(4)} />{o.sum && <path d={`M${-W / 2 + c * W},${-H / 2 - 4} v-20`} stroke="#ffb04a" strokeWidth={8} />}</g>)}
    <text x={-W / 2} y={H / 2 + 76} fontFamily={HAND} fontSize={60} fill="#e8ecff">9 PM</text><text x={W / 2} y={H / 2 + 76} textAnchor="end" fontFamily={HAND} fontSize={60} fill="#e8ecff">7 AM</text>
    <text y={H / 2 + 76} textAnchor="middle" fontFamily={HAND} fontSize={60} fill="#ffb04a">{o.label ?? 'dreaming'}</text>
    <circle cx={-W / 2 + k * W} cy={H / 2 + 10} r={16} fill="#fff" />
  </g>;
};

/** a voice from outside the dream: rings, and the word that came through */
const Voice: React.FC<PP> = ({ t, f, o }) => <g>
  {[0, 1, 2, 3].map((i) => { const p = ((t + i * 14) % 56) / 56; return <path key={i} d={`M${-40 - p * 300},${-120 - p * 100} Q${-130 - p * 360},0 ${-40 - p * 300},${120 + p * 100}`} fill="none" stroke={o.c ?? '#fff2c0'} strokeWidth={12 * (1 - p) + 3} opacity={(1 - p) * 0.85} strokeLinecap="round" />; })}
  {o.word && <g transform={`translate(${-430 - Math.sin(t / 22) * 20},${Math.sin(t / 15) * 16}) scale(${pop(f, 3, 12)}) rotate(-5)`}><text textAnchor="middle" fontFamily={HAND} fontSize={o.size ?? 130} fill={o.c ?? '#fff2c0'} stroke="#3a1c40" strokeWidth={14} paintOrder="stroke">{o.word}</text></g>}
</g>;

/** the sky of the dream tears open: kitchen light, and a huge mother leans in */
const Hole: React.FC<PP> = ({ t, u, uid, talk, o }) => {
  const k = interpolate(u, [0, o.fast ? 0.01 : 0.35], [o.fast ? 1 : 0.05, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4)) }), id = `${uid}hole`;
  const shape = 'M-420,-20 L-300,-130 L-180,-110 L-90,-230 L60,-170 L190,-250 L270,-130 L430,-90 L360,30 L440,120 L240,150 L190,250 L20,180 L-130,250 L-200,140 L-380,150 L-330,50Z';
  return <g transform={`scale(${k})`}>
    <Glow id={`${uid}hg`} x={0} y={0} r={760} c="#ffe0a0" o={0.8} />
    <clipPath id={id}><path d={shape} /></clipPath>
    <path d={shape} fill="#ffe8b8" stroke="#fff" strokeWidth={16} strokeLinejoin="round" />
    <g clipPath={`url(#${id})`}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-440 + i * 110},-270 V270`} stroke="#8ac8b8" strokeWidth={26} opacity={0.5} />)}<g transform={`translate(${o.fx ?? 0},${40 + Math.sin(t / 13) * 8}) scale(2.2) rotate(${o.tilt ?? 8})`}><Head who="mum" age="young" mood={o.mood ?? 'flat'} look={[-0.4, 0.8]} talk={talk} t={t} uid={uid + 'm'} rim="#fff" /></g></g>
    <path d={shape} fill="none" stroke={INK} strokeWidth={6} />
  </g>;
};

/** a sleeping head seen as glass, the day replaying inside it, fast */
const Brain: React.FC<PP> = ({ t, uid }) => <g>
  <Glow id={`${uid}bg`} x={0} y={-30} r={520} c="#9a70ff" o={0.7} />
  <path d="M-200,230 Q-190,110 -240,30 Q-300,-250 10,-270 Q260,-270 260,-40 L300,50 Q310,70 266,76 L262,150 Q250,196 170,180 L150,240Z" fill="#2a2060" stroke="#c8b0ff" strokeWidth={10} strokeLinejoin="round" />
  <clipPath id={`${uid}bc`}><path d="M-190,-60 Q-200,-240 20,-240 Q230,-230 224,-60 Q200,40 0,30 Q-170,30 -190,-60Z" /></clipPath>
  <path d="M-190,-60 Q-200,-240 20,-240 Q230,-230 224,-60 Q200,40 0,30 Q-170,30 -190,-60Z" fill="#160e3c" stroke="#8a6ad8" strokeWidth={6} />
  <g clipPath={`url(#${uid}bc)`}>{Array.from({ length: 7 }, (_, i) => { const x = ((i * 130 - t * 14) % 910 + 910) % 910 - 450; return <g key={i} transform={`translate(${x},-105)`}><rect x={-52} y={-52} width={104} height={104} rx={10} fill="#f4ecd8" {...S(4)} />
    {i % 4 === 0 ? <path d="M-30,30 V-6 L0,-32 L30,-6 V30Z" fill="#e2604f" {...S(3)} /> : i % 4 === 1 ? <circle r={28} fill="#e8b830" {...S(3)} /> : i % 4 === 2 ? <path d="M-30,24 L0,-30 L30,24Z" fill="#4d8a6a" {...S(3)} /> : <path d="M0,26 C-52,-10 -20,-44 0,-16 C20,-44 52,-10 0,26Z" fill="#d0493c" {...S(3)} />}</g>; })}</g>
  <path d="M96,96 q22,16 46,2" fill="none" stroke="#c8b0ff" strokeWidth={8} strokeLinecap="round" />
</g>;

const Drop: React.FC<PP> = ({ u }) => { const y = interpolate(u, [0, 0.7], [-520, 0], { extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) }), k = clamp((u - 0.7) / 0.3); return <g>
  {u < 0.7 ? <path transform={`translate(0,${y}) scale(2.2)`} d="M0,-30 C12,-8 18,0 18,10 A18,18 0 1 1 -18,10 C-18,0 -12,-8 0,-30Z" fill="#a8e0ff" {...S(2.5)} />
    : [0, 1, 2].map((i) => <ellipse key={i} rx={40 + k * (120 + i * 90)} ry={(40 + k * (120 + i * 90)) * 0.28} fill="none" stroke="#c8ecff" strokeWidth={9 * (1 - k) + 1} opacity={1 - k * 0.6} />)}
</g>; };

const Candles: React.FC<PP> = ({ t, f, o }) => <g>
  <ellipse cx={0} cy={4} rx={170} ry={20} fill="#0a0414" opacity={0.25} />
  <path d="M-150,-110 H150 V0 H-150Z" fill="#f4c8d0" {...S()} /><path d="M-150,-110 q25,44 50,0 q25,44 50,0 q25,44 50,0 q25,44 50,0 q25,44 50,0 q25,44 50,0 V-124 H-150Z" fill="#fff4f0" {...S()} />
  {Array.from({ length: o.n ?? 5 }, (_, i) => { const x = -130 + (i * 260) / Math.max(1, (o.n ?? 5) - 1); return <g key={i} transform={`translate(${x},-124)`}><rect x={-6} y={-50} width={12} height={50} fill={['#3d7ea8', '#e8b830', '#4d8a6a'][i % 3]} {...S(3)} />{!(o.out && f > 16) && <><path d={`M0,-54 q-14,-16 ${Math.sin(t / 4 + i) * 4},-38 q16,22 0,38Z`} fill="#ffc040" /><Glow id={`cg${i}`} x={0} y={-66} r={50} c="#ffc040" o={0.6} /></>}</g>; })}
</g>;

const Chair: React.FC<PP> = () => <g>
  <path d="M-92,-330 Q-100,-350 -70,-350 H70 Q100,-350 92,-330 L84,-130 H-84Z" fill="#a86c40" {...S(6)} /><path d="M-44,-320 V-150 M0,-326 V-150 M44,-320 V-150" stroke="#7a4a2c" strokeWidth={12} strokeLinecap="round" />
  <rect x={-105} y={-135} width={210} height={30} rx={10} fill="#8a5434" {...S(5)} />{[-92, 70].map((x) => <rect key={x} x={x} y={-108} width={22} height={110} fill="#6a3c26" {...S(4)} />)}
</g>;

const Sign: React.FC<PP> = ({ u, o }) => { const s: string = o.text ?? 'BREAD', k = clamp((u - 0.05) / 0.7); return <g>
  <rect x={-260} y={-110} width={520} height={220} rx={26} fill={o.c ?? '#4d8a8a'} {...S(7)} /><rect x={-238} y={-88} width={476} height={176} rx={14} fill="none" stroke="#fff4dc" strokeWidth={7} />
  <clipPath id={`sg${s}`}><rect x={-240} y={-100} width={o.done ? 480 : 480 * k} height={200} /></clipPath><text y={38} textAnchor="middle" fontFamily={HAND} fontSize={s.length > 6 ? 100 : 130} fill="#fff4dc" clipPath={`url(#sg${s})`}>{s}</text>
  {k < 1 && !o.done && !o.nohand && <g transform={`translate(${-190 + 380 * k},${Math.sin(u * 50) * 26}) rotate(34)`}><path d="M0,0 q-14,-22 -9,-44 h18 q5,22 -9,44Z" fill="#fff4dc" {...S(3)} /><rect x={-9} y={-170} width={18} height={126} rx={6} fill="#a86c40" {...S(4)} /><Hand p={[8, -110]} r={32} skin={skinOf('you')} s={-1} /></g>}
</g>; };

const Toast: React.FC<PP> = ({ o }) => <g><ellipse cx={0} cy={0} rx={86} ry={16} fill="#f4f0e8" {...S()} />{[-22, 22].map((x, i) => <path key={x} transform={`translate(${x},${-10 - i * 4}) rotate(${i ? 8 : -6})`} d="M-30,0 V-44 Q-44,-64 -16,-68 H16 Q44,-64 30,-44 V0Z" fill="#e8a858" {...S(4)} />)}</g>;

const ClockP: React.FC<PP> = ({ t, u, o }) => { const [h, m] = o.time ?? [7, 45], run = o.run ?? 0, mm = m + run * u; return <g><Clock x={0} y={0} r={o.r ?? 200} h={h + Math.floor(mm / 60)} m={mm % 60} t={t} />
  {o.ring && <g transform={`rotate(${Math.sin(t * 1.9) * 4})`} stroke="#fff2c0" strokeWidth={12} strokeLinecap="round" fill="none">{[-1, 1].map((s) => <path key={s} d={`M${s * 250},-90 q${s * 50},90 0,180 M${s * 300},-130 q${s * 74},130 0,260`} />)}</g>}</g>; };

const ScanP: React.FC<PP> = ({ u, uid, o }) => <g><Glow id={`${uid}sg`} x={0} y={0} r={460} c="#ffd27a" o={0.45} /><Scan x={0} y={0} s={o.size ?? 4} uid={uid} /></g>;

const Bread: React.FC<PP> = () => <g><path d="M-90,0 Q-110,-70 -30,-76 Q70,-86 92,-34 Q100,0 60,4Z" fill="#d89048" {...S()} /><path d="M-48,-64 l22,30 M-4,-70 l22,32 M40,-64 l18,28" stroke="#f4c880" strokeWidth={10} strokeLinecap="round" /></g>;

/** petals of one flower, or anything in the air: a kite */
const Kite: React.FC<PP> = ({ t }) => { const x = Math.sin(t / 21) * 40, y = Math.sin(t / 15) * 22; return <g>
  <path d={`M${x},${y + 90} Q${x - 80},${y + 240} 0,360`} fill="none" stroke="#f4f0e8" strokeWidth={4} />
  <g transform={`translate(${x},${y}) rotate(${Math.sin(t / 17) * 12})`}><path d="M0,-100 L70,0 L0,96 L-70,0Z" fill="#e2604f" {...S(5)} /><path d="M0,-100 V96 M-70,0 H70" stroke="#ffd24a" strokeWidth={6} /></g>
</g>; };

const Zzz: React.FC<PP> = ({ t }) => <g>{[0, 1, 2].map((i) => { const p = ((t + i * 26) % 78) / 78; return <text key={i} x={p * 120 + Math.sin(t / 9 + i) * 10} y={-p * 210} fontFamily={HAND} fontSize={50 + p * 60} fill="#dfe4ff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={Math.sin(p * Math.PI)}>z</text>; })}</g>;

const Heart: React.FC<PP> = ({ t, f }) => <path transform={`scale(${pop(f, 0) * (1 + Math.sin(t / 6) * 0.07)})`} d="M0,50 C-110,-24 -50,-104 0,-40 C50,-104 110,-24 0,50Z" fill="#e2485a" {...S(6)} />;

const Pillow: React.FC<PP> = ({ t, o }) => <g transform={`translate(0,${Math.sin(t / 20) * 8})`}><Glow id="pilg" x={0} y={-60} r={240} c="#8ac8ff" o={o.glow ?? 0.5} /><path d="M-170,-110 Q0,-140 170,-110 Q196,-60 170,-6 Q0,22 -170,-6 Q-196,-60 -170,-110Z" fill="#6aa8d8" {...S(6)} /><ellipse cx={-158} cy={-58} rx={22} ry={46} fill="#10143a" {...S(5)} /><path d="M-70,-90 q40,30 0,60 q-40,-30 0,-60 M50,-90 q40,30 0,60 q-40,-30 0,-60" fill="none" stroke="#eef6ff" strokeWidth={7} /></g>;

const Water: React.FC<PP> = ({ t }) => <g>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-1400,${i * 46} ${Array.from({ length: 30 }, (_, k) => `q50,${Math.sin(t / 9 + k + i) * 16} 100,0`).join(' ')}`} fill="none" stroke="#a8d8ff" strokeWidth={8} opacity={0.6 - i * 0.07} />)}</g>;

const Foreground: React.FC<PP> = ({ o }) => <g><path d="M-160,0 Q-170,-330 0,-340 Q170,-330 160,0Z" fill={o.c ?? '#160c20'} /><circle cy={-400} r={110} fill={o.c ?? '#160c20'} /></g>;

/** the house of the dream, with the blue door */
const BlueHouse: React.FC<PP> = ({ t }) => <g>
  <rect x={-250} y={-470} width={500} height={470} fill="#f4e0c0" {...S(7)} /><path d="M-300,-455 L0,-700 L300,-455Z" fill="#c85a3c" {...S(7)} /><rect x={140} y={-660} width={60} height={130} fill="#a84a3c" {...S(6)} />
  {[0, 1, 2].map((i) => { const p = ((t + i * 30) % 90) / 90; return <circle key={i} cx={170 + Math.sin(p * 5) * 20 + p * 60} cy={-690 - p * 170} r={18 + p * 30} fill="#fff" opacity={0.45 * (1 - p)} />; })}
  <path d="M-80,0 V-190 Q0,-280 80,-190 V0Z" fill="#2f7ec8" {...S(7)} /><circle cx={46} cy={-100} r={12} fill="#ffd24a" {...S(4)} /><path d="M-40,-20 V-200 M0,-20 V-225 M40,-20 V-200" stroke="#1c5a98" strokeWidth={5} />
  {[-175, 175].map((x) => [-330, -130].map((y) => <g key={`${x}${y}`}><rect x={x - 48} y={y - 55} width={96} height={110} rx={10} fill="#ffd878" {...S(5)} /><path d={`M${x},${y - 55} v110 M${x - 48},${y} h96`} stroke={INK} strokeWidth={5} /><rect x={x - 60} y={y + 55} width={120} height={20} fill="#8a5434" {...S(4)} />{[-34, 0, 34].map((d) => <circle key={d} cx={x + d} cy={y + 50} r={11} fill="#e86a7a" {...S(3)} />)}</g>))}
  <rect x={-105} y={0} width={210} height={26} rx={8} fill="#c8b8a0" {...S(5)} />
</g>;

/** yesterday's horse, by a nine-year-old */
const Horse: React.FC<PP> = () => <g fill="none" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"><path d="M-70,0 H60 V46 M-70,0 V72 M-34,0 V66 M26,0 V74 M60,0 V72" stroke="#8a5434" /><path d="M60,0 L80,-60 L112,-54 L108,-34 L84,-30" stroke="#8a5434" /><path d="M-70,0 q-30,8 -26,44 M74,-62 l-14,30" stroke="#2a1c16" /><circle cx={92} cy={-50} r={4} stroke={INK} /><path d="M-100,100 H100" stroke="#4d8a6a" /><circle cx={-60} cy={-84} r={24} stroke="#e8b830" /></g>;

/** Nell's list: a long sheet of tally marks */
const Scroll: React.FC<PP> = ({ u }) => <g>
  <rect x={-420} y={-270} width={840} height={400} rx={10} fill="#fbf6ea" {...S(6)} transform="rotate(-1.5)" />
  <text x={0} y={-200} textAnchor="middle" fontFamily={HAND} fontSize={62} fill="#8a2c28">days I still had Dad</text>
  {Array.from({ length: 96 }, (_, i) => { const c = i % 24, r = Math.floor(i / 24), x = -376 + c * 31 + Math.floor(c / 4) * 6, y = -160 + r * 66; return i / 96 < u * 1.15 && <path key={i} d={i % 5 === 4 ? `M${x - 110},${y + 38} L${x + 6},${y + 8}` : `M${x},${y} v46`} stroke="#3a2420" strokeWidth={6} strokeLinecap="round" />; })}
</g>;

/** a cradle: put the baby on it at y - 165, then the front rail goes over */
const Crib: React.FC<PP> = ({ t, o }) => o.front ? <g>
  <path d="M-250,-168 H250 L220,-40 Q0,-4 -220,-40Z" fill="#c88a58" {...S(7)} /><path d="M-236,-136 H236" stroke="#ffe0a8" strokeWidth={6} opacity={0.6} />
  <path transform="translate(0,-92)" d="M0,-30 L8,-9 L30,-7 L13,7 L19,29 L0,17 L-19,29 L-13,7 L-30,-7 L-8,-9Z" fill="#f6e8c8" {...S(4)} />
  <path d="M-260,0 Q0,70 260,0" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M-260,0 Q0,70 260,0" fill="none" stroke="#8a5434" strokeWidth={18} strokeLinecap="round" />
</g> : <g>
  <ellipse cx={0} cy={50} rx={330} ry={30} fill="#0a0414" opacity={0.35} />
  <path d="M-250,-168 V-330 Q-250,-420 -170,-400 Q-120,-386 -120,-168Z" fill="#a86c40" {...S(7)} />
  <path d="M-250,-168 H250 V-200 Q0,-236 -250,-200Z" fill="#f8f4fc" {...S(6)} />
  <path d={`M60,-520 V-420 M60,-420 h${Math.sin(t / 30) * 6}`} stroke="#c8b0ff" strokeWidth={4} />{[-60, 0, 60].map((x, i) => <path key={x} transform={`translate(${60 + x + Math.sin(t / 25 + i) * 8},${-400 + Math.abs(x) * 0.3})`} d="M0,-22 L6,-7 L22,-5 L9,5 L14,21 L0,12 L-14,21 L-9,5 L-22,-5 L-6,-7Z" fill="#ffe070" {...S(3)} />)}
  <path d="M-60,-420 Q60,-450 180,-420" fill="none" stroke="#c8b0ff" strokeWidth={6} />
</g>;

/** a paint brush held in a small fist */
const Brush: React.FC<PP> = ({ t }) => <g transform={`rotate(${32 + Math.sin(t / 7) * 16})`}>
  <rect x={-9} y={-130} width={18} height={150} rx={8} fill="#e8b830" {...S(4)} /><rect x={-13} y={-150} width={26} height={24} fill="#c8c4bc" {...S(4)} /><path d="M-13,-150 Q-24,-190 0,-214 Q24,-190 13,-150Z" fill="#d0493c" {...S(4)} />
  <Hand p={[0, 0]} r={19} skin={skinOf('you')} s={1} />
</g>;

/** the first painting: meant as a loaf of bread, looks exactly like a shoe */
const LoafPic: React.FC<PP> = ({ t, f }) => <g>
  <path d="M-260,0 L-200,-120 M260,0 L200,-120" stroke="#5a3424" strokeWidth={26} strokeLinecap="round" />
  <rect x={-330} y={-520} width={660} height={420} rx={12} fill="#fbf6ea" {...S(8)} />
  <path d="M-210,-200 V-390 Q-205,-420 -150,-420 L-60,-415 Q-40,-330 40,-310 Q210,-300 230,-240 Q240,-195 190,-190 H-190 Q-210,-190 -210,-200Z" fill="#d89048" {...S(9)} />
  <path d="M-210,-205 H232" stroke="#8a5434" strokeWidth={22} strokeLinecap="round" />
  <path d="M-56,-380 l60,34 M-30,-412 l62,36 M-70,-345 l56,30" stroke="#f4c880" strokeWidth={14} strokeLinecap="round" />
  <text x={0} y={-132} textAnchor="middle" fontFamily={HAND} fontSize={52} fill="#8a2c28">bread</text>
  {[[-400, -470, 10], [400, -500, 24]].map(([x, y, d]) => <text key={x} transform={`translate(${x},${y + Math.sin(t / 8 + d) * 10}) scale(${pop(f, d, 12)})`} textAnchor="middle" fontFamily={HAND} fontSize={170} fill="#fff2c0" stroke={INK} strokeWidth={12} paintOrder="stroke">?</text>)}
</g>;

/** the steps Nell has counted so far */
const Tally: React.FC<PP> = ({ u }) => { const n = Math.min(31, 1 + Math.floor(u * 36)); return <g transform={`scale(${n === 31 ? 1.18 : 1})`}>
  <circle r={96} fill="#fbf6ea" {...S(8)} /><text y={38} textAnchor="middle" fontFamily={HAND} fontSize={112} fill={n === 31 ? '#c43c34' : INK}>{n}</text>
</g>; };

/** a huge blue pyjama-soft sleeve and a hand, half hidden in a cloud */
const Sleeve: React.FC<PP> = ({ t, u }) => { const k = interpolate(u, [0.15, 0.5, 0.75, 0.95], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); return <g>
  <g transform={`translate(${60 - k * 60},${-70 + k * 90 + Math.sin(t / 11) * 4})`}>
    <path d="M150,-190 L-20,-30 Q-40,10 0,34 Q40,52 70,26 L260,-150Z" fill="#3d7ea8" {...S(7)} /><path d="M-22,-18 Q14,-2 48,40" fill="none" stroke="#2a5a80" strokeWidth={18} strokeLinecap="round" />
    <Hand p={[-4, 58]} r={38} skin={skinOf('mum')} s={-1} />
  </g>
  <g fill="#e8d0e0"><ellipse cx={110} cy={-130} rx={230} ry={64} /><circle cx={40} cy={-170} r={76} /><circle cx={160} cy={-168} r={92} /><ellipse cx={-70} cy={-118} rx={100} ry={42} /></g>
</g>; };

export const PROPS: Record<string, React.FC<PP>> = { brush: Brush, loafpic: LoafPic, tally: Tally, sleeve: Sleeve, crib: Crib, horse: Horse, scroll: Scroll, bluehouse: BlueHouse, bed: Bed, table: Table, bowl: Bowl, mug: Mug, paper: Paper, crayons: Crayons, calendar: Calendar, pot: Pot, desk: Desk, baby: Baby, grip: Grip, easel: Easel, night: Night, voice: Voice, hole: Hole, brain: Brain, drop: Drop, cake: Candles, chair: Chair, sign: Sign, toast: Toast, clock: ClockP, scan: ScanP, bread: Bread, kite: Kite, zzz: Zzz, heart: Heart, pillow: Pillow, water: Water, shoulder: Foreground };
