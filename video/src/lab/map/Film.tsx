// "map": a family argument told on a living map. Every beat picks a place (k), who stands there and what they handle.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { Char, HEAD, INK, Pose, Txt, Who, ease, pop, BY, rnd, Mood } from './kit';
import { NightMap, OldMap, Woods, World } from './maps';
import { Desk, Isle, Lake, Road, Room, Snow, Table } from './sets';
import { Prop } from './props';
import { sil } from './geo';
export { Thumb } from './thumb';

type Ch = { w: Who; x?: number; y?: number; s?: number; mood?: Mood; mood2?: Mood; at?: number; pose?: Pose; pose2?: Pose; look?: [number, number]; to?: number[]; t0?: number; t1?: number; hat?: string; item?: string; tears?: boolean; shake?: boolean; lean?: number; emote?: string; emoteAt?: number; jump?: number };
type Pr = { n: string; x?: number; y?: number; s?: number; t?: string; at?: number; to?: number[]; t0?: number; t1?: number; go?: number[]; dir?: number; r?: number; front?: boolean };

const Emote: React.FC<{ e: string; t: number; k: number }> = ({ e, t, k }) => <g transform={`scale(${k}) rotate(${Math.sin(t / 5) * 6})`}>
  {e === 'sweat' ? <path d="M0,-50 C30,-6 36,4 36,18 A36,36 0 1 1 -36,18 C-36,4 -30,-6 0,-50Z" fill="#8fe3ff" stroke={INK} strokeWidth={7} />
    : e === 'anger' ? <g stroke="#e8394b" strokeWidth={17} fill="none" strokeLinecap="round"><path d="M-45,-12 q30,-4 33,-33 M45,-12 q-30,-4 -33,-33 M-45,14 q30,4 33,33 M45,14 q-30,4 -33,33" /></g>
    : e === 'heart' ? <path d="M0,34 C-70,-14 -40,-66 0,-28 C40,-66 70,-14 0,34Z" fill="#ff5d73" stroke={INK} strokeWidth={7} />
    : e === 'idea' ? <g><circle r={40} fill="#ffe14a" stroke={INK} strokeWidth={7} /><rect x={-20} y={34} width={40} height={24} rx={6} fill="#aab2c6" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d="M0,-56 V-82" transform={`rotate(${-90 + i * 45})`} stroke="#ffe14a" strokeWidth={9} strokeLinecap="round" />)}</g>
    : <Txt y={36} s={130} c="#ffe14a" font={HEAD}>{e}</Txt>}</g>;

const move = (f: number, dur: number, o: { x?: number; y?: number; to?: number[]; t0?: number; t1?: number }, x = 960, y = 940): [number, number, number] => {
  const x0 = o.x ?? x, y0 = o.y ?? y, k = o.to ? ease(f, (o.t0 ?? 0) * dur, (o.t1 ?? 0.85) * dur) : 0;
  return [x0 + ((o.to?.[0] ?? x0) - x0) * k, y0 + ((o.to?.[1] ?? y0) - y0) * k, k];
};

const Cast: React.FC<{ list?: Ch[]; by?: string; amp: number; f: number; t: number; dur: number }> = ({ list, by, amp, f, t, dur }) => <>{list?.map((c, i) => {
  const [x, y, k] = move(f, dur, c), late = f >= (c.at ?? 0.5) * dur, mood = c.mood2 && late ? c.mood2 : c.mood, pose = c.pose2 && late ? c.pose2 : c.pose;
  const talk = by && BY[by] === c.w ? amp : 0, jf = c.jump === undefined ? -1 : f - c.jump * dur, hop = jf > 0 && jf < 18 ? Math.sin((jf / 18) * Math.PI) * 90 : 0, s = c.s ?? 1;
  const ea = (c.emoteAt ?? 0.35) * dur, S = sil(c.w);
  return <g key={i}><Char who={c.w} x={x} y={y - hop} s={s} mood={mood} pose={pose} look={c.look} talk={talk} t={t} i={i} hat={c.hat} item={c.item} tears={c.tears} shake={c.shake} lean={c.lean} walk={k > 0 && k < 1} />
    {c.emote && f >= ea && <g transform={`translate(${x + (c.w === 'angle' ? 150 : S.w * 0.52) * s},${y - hop - (S.h + 8) * s}) scale(${s})`}><Emote e={c.emote} t={t} k={pop(f, ea, 9)} /></g>}</g>; })}</>;

const Props: React.FC<{ list?: Pr[]; f: number; t: number; dur: number }> = ({ list, f, t, dur }) => <>{list?.map((p, i) => {
  const a = (p.at ?? 0) * dur; if (p.at !== undefined && f < a) return null;
  const [x, y, k] = move(f, dur, p, 960, 900), go = p.go ? ease(f, p.go[0] * dur, p.go[1] * dur) : k > 0 && k < 1 ? 1 : 0;
  return <g key={i} transform={`translate(${x},${y}) rotate(${p.r ?? 0}) scale(${(p.s ?? 1) * (p.at !== undefined ? 0.6 + 0.4 * pop(f, a, 9) : 1)})`}><Prop n={p.n} t={t} f={f - a} k={dur - a} text={p.t} go={go} dir={p.dir} /></g>; })}</>;

/** Year board that swings in the corner: the time jump. */
const Year: React.FC<{ y: string; f: number; t: number }> = ({ y, f, t }) => <g transform={`translate(215,${-10 - 150 * (1 - pop(f, 0, 12))}) rotate(${Math.sin(t / 22) * 2.5})`}><path d="M-90,0 V60 M90,0 V60" stroke={INK} strokeWidth={8} /><rect x={-150} y={56} width={300} height={112} rx={18} fill="#e8c47e" stroke={INK} strokeWidth={8} /><rect x={-136} y={68} width={272} height={88} rx={12} fill="none" stroke="#a9793f" strokeWidth={5} /><Txt y={139} s={72} c={INK} w={0.1} font={HEAD}>{y}</Txt></g>;

export const Shot: React.FC<ShotProps> = ({ b, g, i }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, amp = b.by ? b.amp?.[f] ?? 0 : 0, k: string = b.k ?? 'home';
  const sh = b.shake !== undefined && f >= b.shake * dur ? 18 * Math.exp(-(f - b.shake * dur) / 7) : 0;
  let body: React.ReactNode;
  if (k === 'night') body = <NightMap f={f} t={t} dur={dur} cam={b.cam} circle={b.circle ?? 1} />;
  else if (k === 'world' || k === 'woods') {
    const P = { f, t, dur, faces: b.faces, routes: b.routes, lines: b.lines, marks: b.marks, glow: b.glow, lakes: b.lakes, by: b.by, amp };
    body = k === 'world' ? <World {...P} cam={b.cam} /> : <Woods {...P} cam={b.cam} winter={b.winter} line={b.line} cut={b.cut} paint={b.paint} />;
    body = <>{body}{b.weather === 'snow' && <Snow t={t} />}<Props list={b.props} f={f} t={t} dur={dur} /><Cast list={b.cast} by={b.by} amp={amp} f={f} t={t} dur={dur} /></>;
  } else {
    const cam = b.cam ?? [960, 540, 1, 960, 540, 1.07], [x1, y1, z1, x2 = x1, y2 = y1, z2 = z1 * 1.07] = cam, e = ease(f, 0, dur), z = z1 * Math.pow(z2 / z1, e);
    const back = k === 'lake' ? <Lake t={t} f={f} sky={b.sky} water={b.water} thin={b.thin} /> : k === 'road' ? <Road t={t} f={f} sky={b.sky} winter={b.winter} /> : k === 'isle' ? <Isle t={t} f={f} sky={b.sky} /> : k === 'desk' || k === 'oldmap' ? <Desk t={t} f={f} /> : <Room t={t} f={f} sky={b.sky} wall={b.wall} />;
    const list: Pr[] = b.props ?? [];
    body = <g transform={`translate(960,540) scale(${z}) translate(${-(x1 + (x2 - x1) * e)},${-(y1 + (y2 - y1) * e)})`}>
      {back}
      {k === 'oldmap' && <OldMap f={f} t={t} dur={dur} step={b.step} />}
      <Props list={list.filter((p) => !p.front)} f={f} t={t} dur={dur} />
      <Cast list={b.cast} by={b.by} amp={amp} f={f} t={t} dur={dur} />
      {b.table && <Table />}
      <Props list={list.filter((p) => p.front)} f={f} t={t} dur={dur} />
      {b.ots && <g transform={`translate(${b.ots[1] < 0 ? 210 : 1710},1190) scale(1.75)`}><path d={sil(b.ots[0] as Who).d} fill="#0c1024" stroke="#ffd58a" strokeWidth={4} strokeLinejoin="round" /></g>}
    </g>;
  }
  const inn = b.tr === 'zoom' && f < 9 ? 1 + 0.5 * Math.pow(1 - f / 9, 2) : 1;
  return <AbsoluteFill style={{ background: '#0b1836' }}><svg viewBox="0 0 1920 1080">
    <g transform={`translate(${960 + sh * Math.sin(f * 2.4)},${540 + sh * Math.cos(f * 2.9)}) scale(${inn * (sh ? 1.03 : 1)}) translate(-960,-540)`}>{body}</g>
    <radialGradient id="vig" r="0.75"><stop offset="0.6" stopColor="#060a1c" stopOpacity={0} /><stop offset="1" stopColor="#060a1c" stopOpacity={0.55} /></radialGradient><rect width={1920} height={1080} fill="url(#vig)" />
    {b.flash !== undefined && f >= b.flash * dur && <rect width={1920} height={1080} fill="#fff" opacity={Math.max(0, 0.8 - (f - b.flash * dur) / 10)} />}
    {b.year && <Year y={b.year} f={i > 0 ? f : 99} t={t} />}
  </svg></AbsoluteFill>;
};
export { rnd };
