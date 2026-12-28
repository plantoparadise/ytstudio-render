// "What if you lived 100 years in one night": each beat's JSON says the set, the camera and who is where; see lab/lab20270102/make.py.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { Glow, clamp, lerp } from '../monster/fx';
import { Person } from './people';
import { SETS, HAND } from './sets';
import { PROPS } from './props';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.sin);
type Ctx = { f: number; t: number; u: number; dur: number; talk: number; by?: string; uid: string };

/** number, or keyframes [[share of shot, value], ...] */
const val = (v: any, u: number, d: number): number => (v === undefined ? d : typeof v === 'number' ? v : interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }));
/** a point, or keyframes [[share, x, y], ...] */
const pt = (v: any, u: number): [number, number] | undefined => (v === undefined ? undefined : typeof v[0] === 'number' ? v : [interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }), interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[2]), { ...cl, easing: ease })]);

const item = (a: any, c: Ctx, key: number): React.ReactNode => {
  const { f, t, u, dur } = c;
  if ((a.at !== undefined && u < a.at) || (a.until !== undefined && u >= a.until)) return null;
  const age = a.at !== undefined ? f - a.at * dur : f;
  const e = a.to ? interpolate(u, [a.t0 ?? 0, a.t1 ?? 1], [0, 1], { ...cl, easing: a.lin ? Easing.linear : ease }) : 0;
  let x = lerp(a.x ?? 0, a.to?.[0] ?? a.x ?? 0, e), y = lerp(a.y ?? 0, a.to?.[1] ?? a.y ?? 0, e);
  const popK = a.pop ? interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) }) : 1;
  const s = val(a.s, u, 1) * popK, rot = val(a.rot, u, 0), op = val(a.op, u, 1), uid = `${c.uid}${key}`;
  if (a.shake) x += Math.sin(t * 2.4) * a.shake;
  if (a.bob) y += Math.sin(t / 19 + key) * a.bob;
  const T = `translate(${x},${y}) rotate(${rot}) scale(${(a.flip ? -1 : 1) * s},${s})`;
  if (a.t === 'p') {
    const talk = c.by && c.by === (a.v ?? a.who) ? c.talk : 0;
    const walking = a.to && e > 0.01 && e < 0.99 && !a.slide;
    const walk = walking ? (Math.hypot(a.to[0] - a.x, a.to[1] - a.y) * e) / 200 / s : null;
    const late = a.mood2 && u >= (a.when ?? 0.5);
    const hold = a.hold ? <g transform={`translate(${a.hx ?? 0},${a.hy ?? 0}) scale(${a.hs ?? 0.5}) rotate(${a.hr ?? 0})`}>{React.createElement(PROPS[a.hold], { t, f, u, dur, uid: uid + 'h', o: a.ho ?? {}, talk: 0 })}</g> : undefined;
    return <g key={key} transform={T} opacity={op}><Person who={a.who} age={a.age} t={t + key * 7} uid={uid} talk={talk} mood={late ? a.mood2 : a.mood} look={late && a.look2 ? a.look2 : a.look} pose={late && a.pose2 ? a.pose2 : a.pose}
      lh={pt(a.lh, u)} rh={pt(a.rh, u)} walk={walk} sit={a.sit} back={a.back} shut={a.shut} tear={a.tear} head={val(a.head, u, 0)} belly={a.belly} shadow={a.shadow} hold={hold} beard={a.beard} bag={a.bag} rim={a.rim} lean={a.lean} /></g>;
  }
  if (a.t === 'prop') { const P = PROPS[a.p]; const talk = c.by && c.by === a.v ? c.talk : 0; return <g key={key} transform={T} opacity={op}><P t={t} f={age} u={u} dur={dur} uid={uid} o={a} talk={talk} /></g>; }
  if (a.t === 'glow') return <g key={key}><Glow id={uid} x={x} y={y} r={a.r} c={a.c} o={val(a.o, u, 0.6)} /></g>;
  if (a.t === 'dark') return <rect key={key} x={-900} y={-700} width={3800} height={2500} fill={a.c ?? '#08061a'} opacity={val(a.o, u, 0.5)} />;
  return null;
};

/** a strip of paper taped to the corner: where we are */
const Plate: React.FC<{ text: string; f: number; fresh: boolean; dream: boolean }> = ({ text, f, fresh, dream }) => {
  const [a, b] = text.split(': ');
  const k = fresh ? interpolate(f, [2, 14], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.5)) }) : 1;
  const big = fresh ? interpolate(f, [34, 48], [1.5, 1], { ...cl, easing: ease }) : 1, w = 60 + a.length * 25 + (b ? b.length * 26 + 28 : 0);
  return <g transform={`translate(${44 - (1 - k) * 620},40) scale(${big}) rotate(-1.6)`}>
    <rect x={6} y={8} width={w} height={74} fill="#0a0414" opacity={0.35} />
    <rect width={w} height={74} fill={dream ? '#2c1d5c' : '#fbf4e2'} stroke="#1c1220" strokeWidth={4} />
    <rect x={w / 2 - 44} y={-14} width={88} height={26} fill="#f4d878" opacity={0.85} transform={`rotate(3,${w / 2},0)`} />
    <text x={28} y={54} fontFamily={HAND} fontSize={52} fill={dream ? '#f4ecff' : '#1c1220'}>{a}{b && <tspan dx={24} fill={dream ? '#ffc860' : '#c43c34'}>{b}</tspan>}</text>
  </g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i, beats }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, u = f / dur;
  const talk = b.by ? b.amp?.[f] ?? 0 : 0;
  const c: Ctx = { f, t, u, dur, talk, by: b.by, uid: `h${i}_` };
  let ch = '', fresh = false;
  for (let k = i; k >= 0; k--) if (beats[k].chapter) { ch = beats[k].chapter; fresh = k === i; break; }
  const cam = b.cam ?? [960, 540, 1, 960, 540, 1.07];
  const e = interpolate(u, [b.ct0 ?? 0, b.ct1 ?? 1], [0, 1], { ...cl, easing: ease });
  const x = lerp(cam[0], cam[3] ?? cam[0], e), y = lerp(cam[1], cam[4] ?? cam[1], e), z = lerp(cam[2], cam[5] ?? cam[2], e);
  const quake = b.quake ? (b.quake as number[]).reduce((a, k) => { const d = f - k * dur; return a + (d >= 0 && d < 14 ? Math.sin(d * 2.4) * (14 - d) * 1.8 : 0); }, 0) : 0;
  const Set = SETS[b.set];
  const fade = b.fade === 'in' ? 1 - clamp(f / 18) : b.fade === 'out' ? clamp((f - dur + 22) / 20) : 0;
  const tint = b.dream ? '#4a1040' : '#040820';
  return <AbsoluteFill style={{ background: '#0a0718' }}><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <g transform={`translate(960,${540 + quake}) scale(${z}) translate(${-x},${-y})`}>
      {Set && <Set t={t} f={f} dur={dur} uid={c.uid + 'S'} o={b.o ?? {}} px={x - 960} />}
      {(b.a ?? []).map((a: any, k: number) => item(a, c, k))}
    </g>
    <radialGradient id={`${c.uid}v`} r="0.75"><stop offset="0.55" stopColor={tint} stopOpacity={0} /><stop offset="1" stopColor={tint} stopOpacity={0.72} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#${c.uid}v)`} />
    {ch && !b.noplate && <Plate text={ch} f={f} fresh={fresh} dream={!!b.dream} />}
    {b.flash !== undefined && u >= b.flash && f - b.flash * dur < 9 && <rect width={1920} height={1080} fill="#fff6dc" opacity={(1 - (f - b.flash * dur) / 9) * 0.85} />}
    {b.wake && <rect width={1920} height={1080} fill="#fff6dc" opacity={clamp(1 - f / 16)} />}
    {fade > 0 && <rect width={1920} height={1080} fill="#000" opacity={fade} />}
  </svg></AbsoluteFill>;
};

export { Thumb } from './thumb';
