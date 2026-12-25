// "What if you trained in 100x gravity": every beat's JSON says the set, the camera and who is where; see lab/lab20261230/make.py.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { pop } from '../../atlas/Atlas';
import { FONT, Glow, clamp, lerp, rnd } from '../monster/fx';
import { Person, INK } from './people';
import { SETS } from './sets';
import { PROPS } from './props';
import { Pinch, Open, Clasp } from './hands';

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
  const e = a.to ? interpolate(u, [a.t0 ?? 0, a.t1 ?? 1], [0, 1], { ...cl, easing: a.fall ? Easing.in(Easing.quad) : a.lin ? Easing.linear : ease }) : 0;
  let x = lerp(a.x ?? 0, a.to?.[0] ?? a.x ?? 0, e), y = lerp(a.y ?? 0, a.to?.[1] ?? a.y ?? 0, e);
  const popK = a.pop ? interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) }) : 1;
  const s = val(a.s, u, 1) * popK, rot = val(a.rot, u, 0), flip = a.flip ? -1 : 1, uid = `${c.uid}${key}`, op = val(a.op, u, 1);
  if (a.shake) x += Math.sin(t * 2.4) * a.shake;
  if (a.bob) y += Math.sin(t / 19 + key) * a.bob;
  const T = `translate(${x},${y}) rotate(${rot}) scale(${flip * s},${s})`;

  if (a.t === 'h' || a.t === 'g') {
    const talk = c.by === (a.t === 'h' ? (a.voice ?? 'you') : 'grandpa') ? c.talk : 0;
    const walking = a.to && e > 0.01 && e < 0.99 && !a.slide;
    const walk = walking ? Math.hypot(a.to[0] - a.x, a.to[1] - a.y) * e / (a.build === 'big' ? 240 : 150) / s : null;
    const late = a.mood2 && u >= (a.when ?? 0.5);
    const hold = a.hold ? <g transform={`translate(${a.hx ?? 0},${a.hy ?? 0}) scale(${a.hs ?? 0.6}) rotate(${a.hr ?? 0})`}>{React.createElement(PROPS[a.hold], { t, f, u, dur, uid: uid + 'h', o: a.ho ?? {}, talk: 0 })}</g> : undefined;
    return <g key={key} transform={T} opacity={op}><Person who={a.who ?? (a.t === 'h' ? 'hero' : 'gramps')} build={a.build ?? (a.t === 'g' ? 'gramps' : 'big')} t={t + key * 7} talk={talk} mood={late ? a.mood2 : a.mood} look={late && a.look2 ? a.look2 : a.look}
      lh={pt(a.lh, u)} rh={pt(a.rh, u)} walk={walk} sit={a.sit} crouch={val(a.crouch, u, 0)} back={a.back} behind={a.behind} rim={a.rim} sweat={a.sweat} head={val(a.head, u, 0)} shadow={a.shadow} old={a.old} shut={a.shut} num={a.num} fistL={a.fist || a.fistL} fistR={a.fist || a.fistR} hold={hold} /></g>;
  }
  if (a.t === 'p') { const P = PROPS[a.p]; return <g key={key} transform={T} opacity={op}><P t={t} f={age} u={u} dur={dur} uid={uid} o={a} talk={c.by === 'room' ? c.talk : 0} /></g>; }
  if (a.t === 'pinch') return <g key={key} transform={T} opacity={op}><Pinch who={a.who} gap={val(a.gap, u, 130)} press={val(a.press, u, 0)} /></g>;
  if (a.t === 'open') return <g key={key} transform={T} opacity={op}><Open who={a.who} shake={a.tremble} t={t} curl={val(a.curl, u, 0)} /></g>;
  if (a.t === 'clasp') return <g key={key} transform={T} opacity={op}><Clasp close={val(a.close, u, 1)} grip={val(a.grip, u, 0)} t={t} kid={a.kid} /></g>;
  if (a.t === 'glow') return <g key={key}><Glow id={uid} x={x} y={y} r={a.r} c={a.c} o={val(a.o, u, 0.6)} /></g>;
  if (a.t === 'dark') return <rect key={key} x={-900} y={-700} width={3800} height={2500} fill={a.c ?? '#07040c'} opacity={val(a.o, u, 0.5)} />;
  if (a.t === 'lines') return <g key={key} stroke={a.c ?? '#fff'} strokeLinecap="round" opacity={0.55}>{Array.from({ length: a.n ?? 26 }, (_, i) => { const yy = ((rnd(i) * 1300 + t * (60 + rnd(i + 1) * 40)) % 1300) - 110, xx = x + (rnd(i + 3) - 0.5) * (a.w ?? 900), l = 60 + rnd(i + 5) * 150; return <path key={i} d={`M${xx},${a.up ? 1080 - yy : yy} v${l}`} strokeWidth={2 + rnd(i + 2) * 5} />; })}</g>;
  return null;
};

const Plate: React.FC<{ text: string; f: number; fresh: boolean }> = ({ text, f, fresh }) => {
  const [a, b] = text.toUpperCase().split(': ');
  const k = fresh ? interpolate(f, [2, 14], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.5)) }) : 1;
  const big = fresh ? interpolate(f, [30, 45], [1.6, 1], { ...cl, easing: ease }) : 1, w = 70 + a.length * 25 + (b ? b.length * 26 + 30 : 0);
  return <g transform={`translate(${46 - (1 - k) * 500},42) scale(${big})`}>
    <rect width={w} height={76} rx={10} fill="#19131a" stroke="#8d8290" strokeWidth={4} />
    <rect x={8} y={8} width={12} height={60} rx={4} fill="#ff5a3c" />
    {[14, w - 14].map((x) => [12, 64].map((y) => <circle key={`${x}${y}`} cx={x === 14 ? w - 14 : x} cy={y} r={3.5} fill="#c9c4ba" />))}
    <text x={38} y={53} fontFamily={FONT} fontWeight={700} fontSize={40} letterSpacing={2} fill="#f4ece0">{a}{b && <tspan dx={26} fill="#ff6a48">{b}</tspan>}</text>
  </g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i, beats }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, u = f / dur;
  const talk = b.by ? b.amp?.[f] ?? 0 : 0;
  const c: Ctx = { f, t, u, dur, talk, by: b.by, uid: `s${i}_` };
  let ch = '', fresh = false;
  for (let k = i; k >= 0; k--) if (beats[k].chapter) { ch = beats[k].chapter; fresh = k === i; break; }
  const cam = b.cam ?? [960, 540, 1, 960, 540, 1.07];
  const e = interpolate(u, [b.ct0 ?? 0, b.ct1 ?? 1], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const x = lerp(cam[0], cam[3] ?? cam[0], e), y = lerp(cam[1], cam[4] ?? cam[1], e), z = lerp(cam[2], cam[5] ?? cam[2], e);
  const quake = b.quake ? (b.quake as number[]).reduce((a, k) => { const d = f - k * dur; return a + (d >= 0 && d < 14 ? Math.sin(d * 2.4) * (14 - d) * 2.4 : 0); }, 0) : 0;
  const Set = SETS[b.set];
  const fade = b.fade === 'in' ? 1 - clamp(f / 18) : b.fade === 'out' ? clamp((f - dur + 22) / 20) : 0;
  return <AbsoluteFill style={{ background: '#0a0710' }}><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <g transform={`translate(960,${540 + quake}) scale(${z}) translate(${-x},${-y})`}>
      {Set && <Set t={t} f={f} dur={dur} uid={c.uid + 'S'} o={{ ...(b.o ?? {}), vl: Math.max(cam[0] - 960 / cam[2], (cam[3] ?? cam[0]) - 960 / (cam[5] ?? cam[2])), vt: Math.max(cam[1] - 540 / cam[2], (cam[4] ?? cam[1]) - 540 / (cam[5] ?? cam[2])) }} px={x - 960} />}
      {(b.a ?? []).map((a: any, k: number) => item(a, c, k))}
    </g>
    <radialGradient id={`${c.uid}v`} r="0.75"><stop offset="0.55" stopColor="#08030a" stopOpacity={0} /><stop offset="1" stopColor="#08030a" stopOpacity={0.7} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#${c.uid}v)`} />
    {ch && !b.noplate && <Plate text={ch} f={f} fresh={fresh} />}
    {b.flash !== undefined && u >= b.flash && f - b.flash * dur < 8 && <rect width={1920} height={1080} fill="#fff0d8" opacity={(1 - (f - b.flash * dur) / 8) * 0.75} />}
    {fade > 0 && <rect width={1920} height={1080} fill="#000" opacity={fade} />}
  </svg></AbsoluteFill>;
};

export { Thumb } from './thumb';
