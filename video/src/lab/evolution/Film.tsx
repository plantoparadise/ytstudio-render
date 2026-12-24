// "Berry Islands": a real evolution run, told like a nature documentary. Every beat's JSON says which shot, which day of the run and who acts.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { Mood, mix, pop } from '../../atlas/Atlas';
import { Backdrop, Bush, Creature, FAM, FONT, Gene, INK, Raft, SKY, SkyK, Sign, WHO, clamp, ease, hash, lerp } from './kit';
import { Isle, Land, POS, SeaMap, liveBushes } from './world';
import { Berries, Deer, Graph, GeneCard, Tree, Worlds } from './extra';

type Actor = { who?: string; gene?: Gene; x: number; y?: number; s?: number; to?: number; yto?: number; t0?: number; t1?: number; mood?: Mood; mood2?: Mood; when?: number; look?: [number, number]; sleep?: boolean; wake?: number; eat?: boolean; walk?: boolean; hop?: number; baby?: boolean; flip?: boolean; pop?: number; say?: string; tag?: string; raft?: boolean; cap?: boolean; z?: number; fall?: number; fade?: number };
type B = { n: number; x: number; y?: number; s?: number; to?: number; t0?: number; t1?: number; dead?: boolean };

const Act: React.FC<{ a: Actor; f: number; t: number; dur: number; talk: number; k: number }> = ({ a, f, t, dur, talk, k }) => {
  const gene = a.gene ?? WHO[a.who ?? 'blue'];
  const moving = a.to !== undefined || a.yto !== undefined, p = moving ? ease((f - (a.t0 ?? 0) * dur) / (((a.t1 ?? 0.8) - (a.t0 ?? 0)) * dur)) : 0;
  const x = lerp(a.x, a.to ?? a.x, p), y = lerp(a.y ?? 900, a.yto ?? a.y ?? 900, p), s = (a.s ?? 2) * (a.pop !== undefined ? Math.max(0, pop(f, a.pop * dur, 12)) : 1);
  if (s <= 0.01) return null;
  const jf = a.hop === undefined ? -1 : f - a.hop * dur, jump = jf > 0 && jf < 16 ? Math.sin((jf / 16) * Math.PI) * 70 : 0;
  const mood = a.mood2 && f >= (a.when ?? 0.5) * dur ? a.mood2 : a.mood ?? 'happy';
  const sleeping = a.sleep && !(a.wake !== undefined && f > a.wake * dur);
  const op = a.fade !== undefined ? 1 - clamp((f - a.fade * dur) / 20) : 1;
  return <g transform={`translate(${x},${y - jump})`} opacity={op}>
    {a.raft && <g transform={`scale(${s * 0.95}) translate(0,8)`}><Raft t={t} /></g>}
    <g transform={`scale(${s}) rotate(${a.who && talk > 0.1 ? Math.sin(t / 4) * 3 : 0})`}><Creature gene={gene} mood={mood} look={a.look ?? [0, 0]} talk={talk} t={t} seed={k * 3} sleep={sleeping} baby={a.baby} flip={a.flip} cap={a.cap} eat={a.eat} walk={a.walk || (moving && !a.raft && p > 0.02 && p < 0.98)} /></g>
    {a.tag && <g transform={`translate(0,${-(0.75 + 0.3 * (gene.s ?? 1)) * 172 * s * (a.baby ? 0.62 : 1) - 34}) scale(${pop(f, 6)})`}><text textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#fff" stroke={INK} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round">{a.tag}</text><path d="M-14,14 h28 l-14,20Z" fill="#fff" stroke={INK} strokeWidth={5} /></g>}
  </g>;
};

/** Close view: a beach meadow with depth; bushes and actors stand on it. */
const Ground: React.FC<{ sky: SkyK; t: number; uid: string; sea?: boolean }> = ({ sky, t, uid, sea }) => {
  const c = SKY[sky];
  return <g>
    <Backdrop sky={sky} t={t} uid={uid} hz={430} />
    {!sea && <>
      <path d="M-300,640 C200,520 640,560 960,590 C1400,630 1700,520 2220,560 V1400 H-300Z" fill={c.sand} stroke={INK} strokeWidth={6} />
      <path d="M-300,670 C240,560 620,600 980,624 C1420,660 1720,560 2220,596 V1400 H-300Z" fill={c.grass2} />
      <path d="M-300,740 C300,650 760,700 1100,720 C1520,744 1800,670 2220,700 V1400 H-300Z" fill={c.grass} />
      {Array.from({ length: 34 }, (_, i) => { const x = hash(i + 2) * 2000 - 40, y = 740 + hash(i + 77) * 330, w = 8 + (y - 700) * 0.04; return <path key={i} d={`M${x - w},${y} q${w * 0.4},${-w * 2} ${w * 0.8},0 q${w * 0.3},${-w * 2.6 + Math.sin(t / 16 + i) * 4} ${w},0`} stroke={c.grass2} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={hash(i + 31) * 1900} cy={760 + hash(i + 13) * 300} r={6} fill={i % 2 ? '#fff' : '#ffe14d'} stroke={INK} strokeWidth={2} />)}
    </>}
  </g>;
};
const Palm: React.FC<{ x: number; y: number; s: number; t: number; flip?: boolean }> = ({ x, y, s, t, flip }) => <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
  <path d="M-20,0 C0,-130 0,-250 46,-350 L70,-340 C40,-240 40,-120 30,0Z" fill="#a9713f" stroke={INK} strokeWidth={7} />
  <g transform={`translate(58,-345) rotate(${Math.sin(t / 25) * 3})`}>{[-165, -115, -55, -5, 45].map((a) => <path key={a} transform={`rotate(${a + 20})`} d="M0,0 Q90,-64 200,6 Q100,-12 0,26Z" fill="#2f9b52" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}<circle cx={-12} cy={24} r={20} fill="#7a4a24" stroke={INK} strokeWidth={5} /><circle cx={22} cy={22} r={18} fill="#7a4a24" stroke={INK} strokeWidth={5} /></g></g>;

export const Shot: React.FC<ShotProps> = ({ b, g, i }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, k: string = b.k ?? 'close', sky: SkyK = b.sky ?? 'day', uid = `e${i}`;
  const c0: number[] = b.cam ?? [960, 540, 1], c1: number[] = b.cam2 ?? [c0[0], c0[1] - 4, c0[2] * 1.07];
  const e = ease(f / dur), punch = b.punch !== undefined && f > b.punch * dur ? 1 + 0.08 * pop(f, b.punch * dur, 8) : 1;
  const shake = b.quake !== undefined && f > b.quake * dur ? Math.sin(f * 2.4) * 18 * Math.exp(-(f - b.quake * dur) / 14) : 0;
  const cam = `translate(${960 + shake},${540 + shake * 0.6}) scale(${lerp(c0[2], c1[2], e) * punch}) translate(${-lerp(c0[0], c1[0], e)},${-lerp(c0[1], c1[1], e)})`;
  const step: number[] | undefined = b.steps?.filter((s: number[]) => f >= s[0] * dur).pop();
  const talk = b.amp?.[f] ?? 0, d: number = step ? step[1] : Math.round(b.day2 !== undefined ? lerp(b.day, b.day2, ease((f / dur - 0.08) / 0.8)) : b.day ?? 0);
  const actors: Actor[] = b.actors ?? [], bushes: B[] = b.bushes ?? [];
  const acts = actors.map((a, n) => <Act key={n} a={a} f={f} t={t} dur={dur} talk={b.by && (a.say ?? a.who) === b.by ? talk : 0} k={n} />);
  const plants = (front: boolean) => bushes.filter((o) => ((o.y ?? 800) > 900) === front).map((o, n) => {
    const v = o.to === undefined ? o.n : lerp(o.n, o.to, ease((f - (o.t0 ?? 0.1) * dur) / (((o.t1 ?? 0.8) - (o.t0 ?? 0.1)) * dur)));
    return <g key={n} transform={`translate(${o.x},${o.y ?? 800}) scale(${o.s ?? 2})`}><Bush n={o.dead ? -1 : v} t={t} seed={n + 1} /></g>;
  });

  let body: React.ReactNode = null;
  if (k === 'close') body = <g transform={cam}><Ground sky={sky} t={t} uid={uid} />{b.palm !== false && <><Palm x={b.palm === 'r' ? 1800 : 110} y={720} s={1.1} t={t} flip={b.palm === 'r'} /></>}{plants(false)}{acts}{plants(true)}</g>;
  if (k === 'isle') body = <g transform={cam}><Backdrop sky={sky} t={t} uid={uid} hz={260} /><Isle isle={b.isle ?? 0} d={d} sky={sky} t={t} scared={b.scared} />{acts}</g>;
  if (k === 'sea') body = <g transform={cam}><SeaMap d={d} sky={sky} t={t} hi={b.hi} names={b.names} nums={b.nums} />
    {b.raft && (() => { const [a, z] = b.raft, p = ease((f / dur) * 1.1), [x0, y0] = POS[a], [x1, y1] = POS[z], x = lerp(x0, x1, p), y = lerp(y0, y1, p) - Math.sin(p * Math.PI) * 60; return <g>
      <path d={`M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 - 120} ${x},${y}`} stroke="#fff" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" fill="none" />
      <g transform={`translate(${x},${y}) scale(0.9)`}><Raft t={t} /><g transform="translate(20,-4) scale(.75)"><Creature gene={WHO[b.rider ?? 'pip']} t={t} mood="scared" /></g></g></g>; })()}</g>;
  if (k === 'raft') body = <g transform={cam}><Backdrop sky={sky} t={t} uid={uid} hz={520} far={false} />
    {b.land !== false && <g transform={`translate(${b.land === 'l' ? 260 : 1600},560) scale(${lerp(b.near ?? 0.45, (b.near ?? 0.45) * 1.25, e)})`}><Land rx={380} ry={80} sky={sky} seed={5} t={t} thick={30} />{[-200, -60, 90, 220].map((x, n) => <g key={x} transform={`translate(${x},${(n % 2) * 20 - 14})`}><Bush n={9} t={t} seed={n} /></g>)}</g>}
    {acts}
    {Array.from({ length: 7 }, (_, n) => { const y = 930 + (n % 3) * 34, x = ((n * 330 - t * (3 + (n % 3))) % 2300 + 2300) % 2300 - 200; return <path key={n} d={`M${x},${y} q90,-44 180,0 q-90,-14 -180,0Z`} fill="#fff" opacity={0.45} />; })}</g>;
  if (k === 'bush') body = <g transform={cam}><Ground sky={sky} t={t} uid={uid} /><Berries b={b} f={f} t={t} dur={dur} />{acts}</g>;
  if (k === 'graph') body = <g transform={cam}><Graph b={b} f={f} t={t} dur={dur} uid={uid} />{acts}</g>;
  if (k === 'tree') body = <g transform={cam}><Tree b={b} f={f} t={t} dur={dur} uid={uid} /></g>;
  if (k === 'gene') body = <g transform={cam}><Ground sky={sky} t={t} uid={uid} /><GeneCard b={b} f={f} t={t} dur={dur} />{acts}</g>;
  if (k === 'worlds') body = <g transform={cam}><Worlds b={b} f={f} t={t} dur={dur} /></g>;
  if (k === 'deer') body = <g transform={cam}><Deer b={b} f={f} t={t} dur={dur} uid={uid} /></g>;

  const sign = b.bush_count ? ['BUSHES', `${liveBushes(d, b.isle)}`] : b.sign ?? (b.day !== undefined && b.clock !== false ? ['DAY', `${d.toLocaleString('en-US')}`] : null);
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <radialGradient id={`vg${uid}`} r="0.75"><stop offset="0.6" stopColor="#0a1030" stopOpacity={0} /><stop offset="1" stopColor="#0a1030" stopOpacity={0.4} /></radialGradient>
    {body}
    <rect width={1920} height={1080} fill={`url(#vg${uid})`} />
    {sign && <Sign top={sign[0]} big={sign[1]} k={b.signPop ? pop(f, 3) : 1} />}
    {b.stamp && f > (b.stamp[1] ?? 0.3) * dur && <g transform={`translate(960,${b.stamp[2] ?? 250}) rotate(-5) scale(${pop(f, (b.stamp[1] ?? 0.3) * dur, 9)})`}><text textAnchor="middle" fontFamily={FONT} fontSize={b.stamp[0].length > 14 ? 110 : 150} fill="#fff36b" stroke={INK} strokeWidth={24} paintOrder="stroke" strokeLinejoin="round">{b.stamp[0]}</text></g>}
  </svg></AbsoluteFill>;
};

export const Thumb: React.FC<any> = () => <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
  <Backdrop sky="sunset" t={20} uid="th" hz={560} far={false} />
  <radialGradient id="thglow"><stop offset="0" stopColor="#ffd14d" stopOpacity={0.95} /><stop offset="1" stopColor="#ff5a2a" stopOpacity={0} /></radialGradient>
  <ellipse cx={1380} cy={470} rx={760} ry={640} fill="url(#thglow)" />
  <path d="M-100,830 C300,720 800,760 1100,800 C1500,850 1800,800 2020,760 V1200 H-100Z" fill="#6f8f3a" stroke={INK} strokeWidth={10} />
  {/* the stranger: huge, hungry, stepping off its raft */}
  <g transform="translate(1420,990) scale(1.35)"><g transform="translate(20,0) scale(2.3)"><Raft t={8} /></g></g>
  <g transform="translate(1400,960) rotate(-9) scale(5)"><Creature gene={{ f: 2, g: 0.95, s: 0.95, z: 0, v: 0.2 }} mood="angry" look={[-0.8, 0.5]} talk={1} t={28} /></g>
  {/* the last bush */}
  <g transform="translate(905,1040) scale(2.3)"><Bush n={10} t={0} seed={2} /></g>
  {/* the family */}
  <g transform="translate(470,1080) rotate(-5) scale(4)"><Creature gene={{ f: 0, g: 0.2, s: 1, z: 0, v: 0.2 }} mood="scared" look={[0.9, -0.2]} talk={1} t={24} /></g>
  <g transform="translate(105,1055) scale(1.55)"><Creature gene={{ f: 0, g: 0.2, s: 1, z: 0.4, v: 0.2 }} t={25} sleep baby={false} /></g>
  <g transform="translate(620,250) rotate(-5)">
    <text textAnchor="middle" fontFamily={FONT} fontSize={200} fill="#fff" stroke={INK} strokeWidth={42} paintOrder="stroke" strokeLinejoin="round">HIDE THE</text>
    <text y={200} textAnchor="middle" fontFamily={FONT} fontSize={220} fill="#fff36b" stroke={INK} strokeWidth={44} paintOrder="stroke" strokeLinejoin="round">BERRIES!</text></g>
</svg></AbsoluteFill>;
