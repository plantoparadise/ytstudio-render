// "What if you secretly lived at the bottom of the ocean": each beat's JSON says the place, the camera and who is where; see lab/lab20270101/make.py.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { pop } from '../../atlas/Atlas';
import { FONT, Glow, clamp, lerp, rnd } from '../monster/fx';
import { Person } from './people';
import { Lamp, three } from './lamp';
import { SETS, Murk, Bubbles, Snow } from './sets';
import { PROPS } from './props';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.sin);
type Ctx = { f: number; t: number; u: number; dur: number; talk: number; by?: string; uid: string; grade?: string };

/** number, or keyframes [[share of shot, value], ...] */
const val = (v: any, u: number, d: number): number => (v === undefined ? d : typeof v === 'number' ? v : interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }));
/** a point, or keyframes [[share, x, y], ...] */
const pt = (v: any, u: number): [number, number] | undefined => (v === undefined ? undefined : typeof v[0] === 'number' ? v as [number, number] : [interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }), interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[2]), { ...cl, easing: ease })]);

const item = (a: any, c: Ctx, key: number): React.ReactNode => {
  const { f, t, u, dur } = c;
  if ((a.at !== undefined && u < a.at) || (a.until !== undefined && u >= a.until)) return null;
  const age = a.at !== undefined ? f - a.at * dur : f;
  const e = a.to ? interpolate(u, [a.t0 ?? 0, a.t1 ?? 1], [0, 1], { ...cl, easing: a.fall ? Easing.in(Easing.quad) : a.lin ? Easing.linear : ease }) : 0;
  let x = lerp(a.x ?? 0, a.to?.[0] ?? a.x ?? 0, e), y = lerp(a.y ?? 0, a.to?.[1] ?? a.y ?? 0, e);
  const popK = a.pop ? interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) }) : 1;
  const s = val(a.s, u, 1) * popK, rot = val(a.rot, u, 0), flip = a.flip ? -1 : 1, uid = `${c.uid}${key}`, op = val(a.op, u, 1);
  if (a.shake) x += Math.sin(t * 2.4) * a.shake;
  if (a.bob) { y += Math.sin(t / 19 + key * 2) * a.bob; x += Math.cos(t / 27 + key) * a.bob * 0.35; }
  const T = `translate(${x},${y}) rotate(${rot}) scale(${flip * s},${s})`;
  const late = a.mood2 && u >= (a.when ?? 0.5);

  if (a.t === 'who') {
    const talk = c.by === (a.voice ?? a.who) ? c.talk : 0;
    const walking = a.to && e > 0.01 && e < 0.99 && !a.slide;
    const walk = walking ? Math.hypot(a.to[0] - a.x, a.to[1] - a.y) * e / 170 / s : null;
    const hold = (n: string, o: any, h: any) => (n ? <g transform={`translate(${h?.[0] ?? 0},${h?.[1] ?? 0}) scale(${h?.[2] ?? 0.6})`}>{React.createElement(PROPS[n], { t, f, u, dur, uid: uid + n, o: o ?? {}, talk: 0 })}</g> : undefined);
    return <g key={key} transform={T} opacity={op} style={c.grade ? { filter: c.grade } : undefined}><Person who={a.who} t={t + key * 7} talk={talk} mood={late ? a.mood2 : a.mood} look={late && a.look2 ? a.look2 : a.look} flow={a.flow} pale={a.pale} rim={a.rim} wet={a.wet} shut={a.shut} back={a.back}
      lh={pt(a.lh, u)} rh={pt(a.rh, u)} walk={walk} kick={a.kick} sit={a.sit} kneel={a.kneel} behind={a.behind} head={val(a.head, u, 0)} shadow={a.shadow ?? (a.flow ? 0 : 0.4)} glow={val(a.glow, u, 0)} barefoot={a.barefoot ?? a.who === 'you'}
      holdR={hold(a.holdR, a.oR, a.hR)} holdL={hold(a.holdL, a.oL, a.hL)} /></g>;
  }
  if (a.t === 'lamp') {
    const wink = a.blink3 !== undefined ? three(f, a.blink3 * dur) : val(a.wink, u, 0);
    return <g key={key} transform={T} opacity={op}><Lamp t={t} uid={uid} glow={val(a.glow, u, 1)} look={late && a.look2 ? a.look2 : a.look} open={val(a.open, u, 1)} wink={wink} mood={late ? a.mood2 : a.mood} reach={(a.reach ?? []).map((r: any) => { const q = pt(r, u)!; return [(q[0] - x) / (s * flip), (q[1] - y) / s] as [number, number]; })} ribbons={a.ribbons} /></g>;
  }
  if (a.t === 'p') { const P = PROPS[a.p]; const o = a.blink3 !== undefined ? { ...a, wink: three(f, a.blink3 * dur, 18) } : a; return <g key={key} transform={T} opacity={op}><P t={t} f={age} u={u} dur={dur} uid={uid} o={o} talk={0} /></g>; }
  if (a.t === 'glow') return <g key={key}><Glow id={uid} x={x} y={y} r={a.r} c={a.c} o={val(a.o, u, 0.6)} /></g>;
  if (a.t === 'dark') return <rect key={key} x={-900} y={-700} width={3800} height={2500} fill={a.c ?? '#02030c'} opacity={val(a.o, u, 0.5)} />;
  if (a.t === 'murk') return <Murk key={key} uid={uid} x={x} y={y} r={val(a.r, u, 800)} o={val(a.o, u, 0.9)} />;
  if (a.t === 'bubbles') return <Bubbles key={key} t={t} x={x} y={y} n={a.n} w={a.w} h={a.h} sp={a.sp} r={a.r} />;
  if (a.t === 'snow') return <Snow key={key} t={t} n={a.n ?? 70} o={a.o ?? 0.7} fall={a.fall ?? 1} />;
  if (a.t === 'lines') return <g key={key} stroke={a.c ?? '#dff8ff'} strokeLinecap="round" opacity={0.5}>{Array.from({ length: a.n ?? 26 }, (_, i) => { const yy = ((rnd(i) * 1300 + t * (44 + rnd(i + 1) * 30)) % 1300) - 110, xx = x + (rnd(i + 3) - 0.5) * (a.w ?? 900), l = 60 + rnd(i + 5) * 150; return <path key={i} d={`M${xx},${a.up ? 1080 - yy : yy} v${l}`} strokeWidth={2 + rnd(i + 2) * 5} />; })}</g>;
  if (a.t === 'rings') return <g key={key} fill="none" stroke={a.c ?? '#fff'}>{[0, 1, 2, 3].map((i) => { const k = ((t + i * 11) % 44) / 44; return <circle key={i} cx={x} cy={y} r={30 + k * (a.r ?? 320)} strokeWidth={10 * (1 - k)} opacity={1 - k} />; })}</g>;
  if (a.t === 'wave') { // a wall of the sea rising, foot at y, height h
    const h = val(a.h, u, 500), w = a.w ?? 2400;
    return <g key={key} transform={`translate(${x},${y})`} opacity={op}>
      <linearGradient id={`${uid}wv`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6ae0" stopOpacity={0.95} /><stop offset="1" stopColor="#140c3a" stopOpacity={0.97} /></linearGradient>
      <path d={`M${-w / 2},60 C${-w * 0.3},${-h * 0.2} ${-w * 0.25},${-h * 1.08} ${Math.sin(t / 19) * 20},${-h} C${w * 0.25},${-h * 1.08} ${w * 0.3},${-h * 0.2} ${w / 2},60Z`} fill={`url(#${uid}wv)`} />
      <path d={`M${-w / 2},60 C${-w * 0.3},${-h * 0.2} ${-w * 0.25},${-h * 1.08} ${Math.sin(t / 19) * 20},${-h} C${w * 0.25},${-h * 1.08} ${w * 0.3},${-h * 0.2} ${w / 2},60`} fill="none" stroke="#f0d8ff" strokeWidth={14} />
      {Array.from({ length: 30 }, (_, i) => { const xx = (rnd(i + 60) - 0.5) * w * 0.55, yy = -rnd(i + 61) * h * 0.85 + ((t * (0.6 + rnd(i))) % 40); return <circle key={i} cx={xx} cy={yy} r={3 + rnd(i + 62) * 7} fill="#f6dcff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t / 13 + i))} />; })}
    </g>;
  }
  return null;
};

/** chapter plate: DAY 1 | 30 FT, with a small depth gauge */
const Plate: React.FC<{ text: string; f: number; fresh: boolean }> = ({ text, f, fresh }) => {
  const [a, b] = text.toUpperCase().split(': ');
  const k = fresh ? interpolate(f, [2, 16], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.4)) }) : 1;
  const big = fresh ? interpolate(f, [34, 50], [1.55, 1], { ...cl, easing: ease }) : 1, w = 70 + a.length * 24 + (b ? b.length * 25 + 40 : 0);
  return <g transform={`translate(${44 - (1 - k) * 600},40) scale(${big})`}>
    <rect width={w} height={72} rx={36} fill="#0a0c24" fillOpacity={0.82} stroke="#c89aff" strokeWidth={3.5} />
    <text x={32} y={50} fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill="#f4efff">{a}{b && <tspan dx={28} fill="#d9a8ff">{b}</tspan>}</text>
  </g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i, beats }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, u = f / dur;
  const talk = b.by ? b.amp?.[f] ?? 0 : 0;
  const depth = (b.set ?? 'sea') === 'sea' ? b.o?.depth ?? 30 : 0, time = b.o?.time;
  const grade = b.grade ?? (depth >= 13000 ? 'brightness(0.74) saturate(0.82)' : depth >= 600 ? 'brightness(0.8) saturate(0.85)' : depth > 0 ? 'brightness(0.93)' : time === 'night' || time === 'storm' ? 'brightness(0.84) saturate(0.95) contrast(1.06)' : b.set === 'room' || b.set === 'dark' ? 'brightness(0.86)' : undefined);
  const c: Ctx = { f, t, u, dur, talk, by: b.by, uid: `o${i}_`, grade };
  let ch = '', fresh = false;
  for (let k = i; k >= 0; k--) if (beats[k].chapter) { ch = beats[k].chapter; fresh = k === i; break; }
  const cam = b.cam ?? [960, 540, 1, 960, 540, 1.07];
  const e = interpolate(u, [b.ct0 ?? 0, b.ct1 ?? 1], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const x = lerp(cam[0], cam[3] ?? cam[0], e), y = lerp(cam[1], cam[4] ?? cam[1], e), z = lerp(cam[2], cam[5] ?? cam[2], e);
  const quake = b.quake !== undefined ? (() => { const d = f - b.quake * dur; return d >= 0 && d < 20 ? Math.sin(d * 2.4) * (20 - d) * 1.8 : 0; })() : 0;
  const Set = SETS[b.set ?? 'sea'];
  const fade = b.fade === 'in' ? 1 - clamp(f / 18) : b.fade === 'out' ? clamp((f - dur + 26) / 22) : 0;
  return <AbsoluteFill style={{ background: '#030512' }}><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <g transform={`translate(960,${540 + quake}) scale(${z}) translate(${-x},${-y})`}>
      {Set && <Set t={t} f={f} dur={dur} uid={c.uid + 'S'} o={{ ...(b.o ?? {}), behind: b.back ? <g>{b.back.map((a: any, k: number) => item(a, c, k + 100))}</g> : undefined }} px={x - 960} />}
      {(b.a ?? []).map((a: any, k: number) => item(a, c, k))}
    </g>
    <radialGradient id={`${c.uid}v`} r="0.75"><stop offset="0.55" stopColor="#02030c" stopOpacity={0} /><stop offset="1" stopColor="#02030c" stopOpacity={b.set === 'kitchen' ? 0.4 : 0.68} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#${c.uid}v)`} />
    {ch && !b.noplate && <Plate text={ch} f={f} fresh={fresh} />}
    {b.flash !== undefined && u >= b.flash && f - b.flash * dur < 10 && <rect width={1920} height={1080} fill="#f0e8ff" opacity={(1 - (f - b.flash * dur) / 10) * 0.8} />}
    {b.glare !== undefined && <rect width={1920} height={1080} fill="#fffbe8" opacity={val(b.glare, u, 0)} />}
    {fade > 0 && <rect width={1920} height={1080} fill="#000" opacity={fade} />}
  </svg></AbsoluteFill>;
};

export { Thumb } from './thumb';
export { pop };
