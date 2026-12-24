// Special shots: the berry close-up, the living graph, the family vine, the genes, a thousand worlds and the reindeer.
import React from 'react';
import { pop, mix } from '../../atlas/Atlas';
import DATA from './data.json';
import { Backdrop, Bush, Creature, FAM, FONT, INK, Mini, SKY, SkyK, WHO, clamp, ease, hash, lerp } from './kit';
import { count, Land, liveBushes } from './world';

type P = { b: any; f: number; t: number; dur: number; uid?: string };
const Label: React.FC<{ x: number; y: number; s?: number; c?: string; children: React.ReactNode }> = ({ x, y, s = 52, c = '#fff', children }) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={s} fill={c} stroke={INK} strokeWidth={s / 4.5} paintOrder="stroke" strokeLinejoin="round">{children}</text>;

const BPOS = [[-190, -130], [-70, -230], [70, -130], [190, -220], [-260, -250], [-140, -340], [20, -310], [140, -370], [260, -110], [-10, -430]];
/** One giant bush with ten real berries. from -> to berries; eaten ones fly to the mouth. dead at share, regrow too. */
export const Berries: React.FC<P> = ({ b, f, t, dur }) => {
  const from: number = b.from ?? 10, to: number = b.to ?? from, t0 = (b.t0 ?? 0.12) * dur, t1 = (b.t1 ?? 0.75) * dur;
  const mouth: number[] = b.mouth ?? [480, 700], x0 = b.bx ?? 1150, y0 = 900;
  const dead = b.dies !== undefined && f > b.dies * dur;
  const sway = Math.sin(t / 22) * 1.2;
  return <g>
    <g transform={`translate(${x0},${y0}) rotate(${sway})`}>
      <ellipse cy={6} rx={400} ry={46} fill="#061a2a" opacity={0.24} />
      {dead ? <path d="M0,0 L-20,-170 L-150,-300 M-20,-170 L90,-330 M50,-260 L190,-300 M-80,-230 L-90,-370 M10,-200 L10,-420" stroke="#6d4b33" strokeWidth={30} fill="none" strokeLinecap="round" /> : <>
        <path d="M-330,0 C-460,-130 -340,-300 -240,-280 C-270,-470 0,-540 70,-410 C190,-510 390,-370 300,-240 C440,-200 410,-10 310,0Z" fill="#23804a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M-250,-250 C-200,-390 -20,-470 50,-380 C-40,-390 -170,-330 -250,-250Z M110,-390 q120,-60 170,40 q-80,-44 -170,-40Z" fill="#7fd873" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} transform={`translate(${hash(i) * 500 - 250},${-60 - hash(i + 3) * 280}) rotate(${hash(i + 9) * 180 - 90 + Math.sin(t / 15 + i) * 6})`} d="M-28,0 Q0,-20 28,0 Q0,20 -28,0Z" fill="#35a356" stroke={mix('#23804a', INK, 0.4)} strokeWidth={3} />)}
      </>}
    </g>
    {BPOS.map(([x, y], i) => {
      const order = i, start = from > to ? t0 + ((from - 1 - order) / Math.max(1, from - to)) * (t1 - t0) : t0 + ((order - from) / Math.max(1, to - from)) * (t1 - t0);
      if (dead || (from >= to && i >= from) || (from < to && i >= to)) return null;
      let X = x0 + x, Y = y0 + y, s = 1;
      if (from > to && i >= to) { const p = clamp((f - start) / 9); if (p >= 1) return null; X = lerp(X, mouth[0], p); Y = lerp(Y, mouth[1], p) - Math.sin(p * Math.PI) * 130; s = 1 - p * 0.4; }
      if (from < to && i >= from) { s = pop(f, start, 9); if (s <= 0) return null; }
      return <g key={i} transform={`translate(${X},${Y}) scale(${s})`}><circle r={42} fill="#ff2f6d" stroke={INK} strokeWidth={8} /><circle cx={-13} cy={-14} r={11} fill="#fff" /><path d="M0,-42 q6,-16 20,-18" stroke="#1d6b3a" strokeWidth={7} fill="none" /></g>;
    })}
    {b.count !== false && <g transform={`translate(${x0},${y0 - 600})`}><Label x={0} y={0} s={96} c={dead ? '#ff8a7a' : '#fff'}>{dead ? 'DEAD' : (() => { const p = clamp((f - t0) / (t1 - t0)); return p >= 1 && b.end ? b.end : `${Math.round(lerp(from, to, p))} left`; })()}</Label></g>}
  </g>;
};

/** Population on the big screen of the sea: real counts per family every ten days, drawn as hills. */
export const Graph: React.FC<P> = ({ b, f, t, dur, uid }) => {
  const a: number = b.a, z: number = b.z, sky: SkyK = b.sky ?? 'gold', isle: number | undefined = b.isle;
  const p = ease((f / dur - 0.05) / 0.8), now = a + (z - a) * p, N = 70;
  const X = (d: number) => 230 + ((d - a) / (z - a)) * 1510;
  const fams: number[] = b.fams ?? [0, 2, 1, 3, 4, 5];
  const max: number = b.max ?? 100, Y = (v: number) => 860 - (v / max) * 560;
  return <g>
    <Backdrop sky={sky} t={t} uid={uid!} hz={860} />
    <rect x={120} y={230} width={1690} height={660} rx={30} fill="#fff7e0" stroke={INK} strokeWidth={9} />
    {[0.25, 0.5, 0.75, 1].map((q) => <g key={q}><path d={`M230,${Y(max * q)} H1740`} stroke="#d9c9a3" strokeWidth={4} strokeDasharray="10 14" /><text x={212} y={Y(max * q) + 12} textAnchor="end" fontFamily={FONT} fontSize={32} fill="#8a7650">{Math.round(max * q)}</text></g>)}
    <path d="M230,860 H1750" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    {fams.map((fm) => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= N; k++) { const d = a + (z - a) * (k / N); if (d > now) break; pts.push([X(d), Y(count(d, isle, fm))]); }
      if (pts.length < 2 || pts.every((q) => q[1] > 858)) return null;
      const line = pts.map((q, k) => `${k ? 'L' : 'M'}${q[0]},${q[1]}`).join(''), last = pts[pts.length - 1], v = count(Math.floor(now), isle, fm);
      return <g key={fm}><path d={`${line}L${last[0]},860L230,860Z`} fill={FAM[fm]} opacity={0.35} /><path d={line} fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" /><path d={line} fill="none" stroke={FAM[fm]} strokeWidth={9} strokeLinejoin="round" />
        {v > 0 && <g transform={`translate(${last[0]},${last[1] - 4}) scale(1.6)`}><Mini f={fm} g={b.g ?? 0.2} s={1} t={t} seed={fm} /></g>}
        {v > 0 && <Label x={last[0]} y={last[1] - 120} s={54} c={FAM[fm]}>{v}</Label>}</g>;
    })}
    <text x={230} y={940} fontFamily={FONT} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">day {a.toLocaleString('en-US')}</text>
    <text x={1750} y={940} textAnchor="end" fontFamily={FONT} fontSize={40} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">day {z.toLocaleString('en-US')}</text>
    {b.title && <Label x={960} y={190} s={70}>{b.title}</Label>}
  </g>;
};

/** The one family line, growing as a vine from the founder to the last one. step = how many knots are lit. */
const KNOTS: [number, number, string, string, string][] = [[240, 850, 'moss', 'Moss', 'day 0'], [560, 690, 'pip', 'Pip', 'day 112'], [900, 790, 'biggs', 'Biggs', 'day 1,973'], [1240, 600, 'back', 'back to the rock', 'day 2,717'], [1620, 500, 'last', 'the last one', 'day 4,728']];
export const Tree: React.FC<P> = ({ b, f, t, dur, uid }) => {
  const from: number = b.from ?? 0, step: number = b.step ?? 5, grow = lerp(from, step, ease((f / dur) * 1.25));
  return <g>
    <Backdrop sky={b.sky ?? 'night'} t={t} uid={uid!} hz={930} far={false} />
    {KNOTS.slice(1).map(([x, y], i) => { const [x0, y0] = KNOTS[i], p = clamp(grow - i - 1); if (p <= 0) return null; const d = `M${x0},${y0 - 70} C${(x0 + x) / 2},${y0 - 220} ${(x0 + x) / 2},${y + 120} ${x},${y - 70}`; return <g key={i}><path d={d} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} /><path d={d} fill="none" stroke="#5fd06a" strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} /></g>; })}
    {KNOTS.map(([x, y, who, name, day], i) => { if (grow < i + 0.0 || (i > 0 && grow < i + 0.95)) return null; const k = i < from ? 1 : pop(f, 3, 10); return <g key={i} transform={`translate(${x},${y})`}>
      <circle cy={-84} r={128 * k} fill="#fff" opacity={0.18} />
      <g transform={`scale(${1.2 * k})`}><Creature gene={WHO[who]} t={t} seed={i} mood={who === 'last' ? 'sad' : 'happy'} /></g>
      <Label x={0} y={60} s={48}>{name}</Label><Label x={0} y={112} s={36} c="#fff36b">{day}</Label></g>; })}
  </g>;
};

/** One creature in the middle with arrows naming its genes, one after the other. */
export const GeneCard: React.FC<P> = ({ b, f, t, dur }) => {
  const list: [string, number, number, number, number][] = [['SIZE', 400, 420, 760, 620], ['SPEED', 430, 830, 830, 900], ['SIGHT', 1520, 390, 1060, 600], ['SLEEP', 960, 160, 990, 380], ['APPETITE', 1530, 800, 1080, 800]];
  const show: number[] = b.show ?? [0, 1, 2, 3, 4];
  return <g>
    <g transform="translate(960,930) scale(3.2)"><Creature gene={{ ...WHO[b.who ?? 'moss'], g: b.g ?? WHO[b.who ?? 'moss'].g }} t={t} mood={b.mood ?? 'happy'} cap look={[Math.sin(t / 20) * 0.6, 0]} /></g>
    {show.map((n, k) => { const [name, x, y, x2, y2] = list[n], s = pop(f, (0.04 + (k / Math.max(1, show.length)) * 0.5) * dur, 10); if (s <= 0) return null; return <g key={n}>
      <path d={`M${x},${y} L${lerp(x, x2, s)},${lerp(y, y2, s)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={`M${x},${y} L${lerp(x, x2, s)},${lerp(y, y2, s)}`} stroke="#fff36b" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-160} y={-52} width={320} height={104} rx={40} fill="#fff" stroke={INK} strokeWidth={8} /><text y={21} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={INK}>{name}</text></g></g>; })}
  </g>;
};

/** Many small islands; they empty one by one. mode 'die' = all end empty, 'live' = all stay full. */
export const Worlds: React.FC<P> = ({ b, f, t, dur }) => {
  const cols = 10, rows = 6, live = b.mode === 'live', n = cols * rows, p = clamp((f / dur - 0.08) / 0.75);
  let gone = 0;
  const tiles = Array.from({ length: n }, (_, i) => {
    const x = 150 + (i % cols) * 180, y = 250 + Math.floor(i / cols) * 148, when = hash(i + 5) * 0.96;
    const dead = !live && (b.start === 'dead' || p > when); if (dead) gone++;
    return <g key={i} transform={`translate(${x},${y + Math.sin(t / 20 + i) * 3}) scale(${pop(f, (i % 13) * 0.5 - (b.settled ? 30 : 0), 8)})`}>
      <ellipse cy={16} rx={76} ry={40} fill={dead ? '#6e6656' : '#c9a259'} stroke={INK} strokeWidth={4} /><ellipse cy={6} rx={72} ry={36} fill={dead ? '#a59a7e' : '#8ddc55'} stroke={INK} strokeWidth={4} />
      {dead ? <path d="M-26,8 l0,-30 l-14,-14 M-26,-22 l14,-14 M24,14 l0,-24 l12,-12 M24,-10 l-12,-10" stroke="#5d4330" strokeWidth={5} fill="none" strokeLinecap="round" /> : <>
        {[-40, 36].map((bx) => <g key={bx}><circle cx={bx} cy={-6} r={17} fill="#23804a" stroke={INK} strokeWidth={3} /><circle cx={bx - 4} cy={-10} r={5} fill="#ff2f6d" /><circle cx={bx + 6} cy={-2} r={5} fill="#ff2f6d" /></g>)}
        {[0, 1, 2].map((k) => { const fm = live ? [0, 2, 1, 3, 4, 5][(i + k) % 6] : (i + k) % 6; return <circle key={k} cx={-14 + k * 14} cy={10 - Math.max(0, Math.sin(t / 4 + i + k * 2)) * 9} r={9} fill={FAM[fm]} stroke={INK} strokeWidth={3} />; })}
      </>}
    </g>;
  });
  return <g><rect x={-300} y={-300} width={2520} height={1700} fill={live ? '#1a8fb8' : '#173a63'} />{tiles}
    <Label x={960} y={130} s={92} c={live ? '#c9ff8a' : '#fff36b'}>{b.label ?? (live ? '100 of 100 still alive' : `empty worlds: ${Math.round((gone / n) * (b.total ?? 1000))}`)}</Label></g>;
};

const Reindeer: React.FC<{ t: number; seed: number }> = ({ t, seed }) => { const h = Math.max(0, Math.sin(t / 9 + seed * 5)); return <g>
  <ellipse cy={2} rx={38} ry={8} fill="#061a2a" opacity={0.25} />
  {[-22, -8, 10, 24].map((x) => <path key={x} d={`M${x},-30 L${x},-2`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
  <ellipse cy={-40} rx={38} ry={21} fill="#a9774e" stroke={INK} strokeWidth={5} />
  <g transform={`translate(32,${-58 + h * 26})`}><ellipse rx={18} ry={14} fill="#bd8a5d" stroke={INK} strokeWidth={5} /><path d="M-4,-12 l-8,-22 l-10,-4 M-10,-26 l8,-10 M6,-12 l10,-22 l12,-4 M14,-26 l-4,-12" stroke="#f0dfc0" strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={5} cy={-3} r={3.5} fill={INK} /><circle cx={17} cy={5} r={4} fill="#d8453a" /></g></g>; };
/** St. Matthew Island: a herd that grows from a to z (drawn as 1 reindeer per `per` real ones). */
export const Deer: React.FC<P> = ({ b, f, t, dur, uid }) => {
  const a: number = b.a, z: number = b.z, per: number = b.per ?? 29, p = ease((f / dur - 0.1) / 0.7), v = Math.round(lerp(a, z, p)), shown = Math.max(v > 0 ? 1 : 0, Math.min(90, Math.round(v / (per))));
  const moss = b.moss ?? [1, 1];
  const herd = Array.from({ length: shown }, (_, i) => ({ x: 960 + Math.cos(i * 2.4) * Math.sqrt((i + 0.5) / 90) * 690, y: 750 + Math.sin(i * 2.4) * Math.sqrt((i + 0.5) / 90) * 220, i })).sort((q, r) => q.y - r.y);
  return <g>
    <Backdrop sky="grey" t={t} uid={uid!} hz={420} far={false} />
    <g transform="translate(960,740)"><Land rx={850} ry={280} sky="grey" seed={12} t={t} />
      {Array.from({ length: 60 }, (_, i) => { const r = Math.sqrt(hash(i + 3)) * 0.9, an = hash(i + 8) * 6.28; const k = lerp(moss[0], moss[1], p); return hash(i + 20) > k ? null : <ellipse key={i} cx={Math.cos(an) * 780 * r} cy={Math.sin(an) * 240 * r} rx={38} ry={15} fill="#cfe58f" stroke="#7d9651" strokeWidth={4} />; })}</g>
    {herd.map((h) => <g key={h.i} transform={`translate(${h.x},${h.y}) scale(${shown < 12 ? 2.2 : 1.15})`}><Reindeer t={t} seed={h.i} /></g>)}
    {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(hash(i) * 2000 + t * 2) % 1960} cy={(hash(i + 60) * 1100 + t * (3 + hash(i) * 3)) % 1100} r={3 + hash(i + 2) * 4} fill="#fff" opacity={0.8} />)}
    <Label x={960} y={250} s={120}>{v.toLocaleString('en-US')}</Label><Label x={960} y={320} s={46} c="#fff36b">{b.year}</Label>
  </g>;
};
