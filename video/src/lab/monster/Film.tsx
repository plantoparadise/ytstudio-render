// "You Raised a Kraken": a night film. Every beat's JSON says the set, the camera and who is where; see lab/<id>/make.py.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { AMBER, INK, FONT, Glow, Rain, Fog, Motes, clamp, lerp, rnd } from './fx';
import { Kraken, LoneArm, KProps } from './kraken';
import { Man, Crowd, KnockHand } from './folk';
import { SETS, Water, Pier, LampPost } from './sets';
import { PROPS } from './props';
import { Sonar, Chart } from './screens';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.sin);
type Ctx = { f: number; t: number; u: number; dur: number; talk: number; by?: string; uid: string };

/** number, or keyframes [[share of shot, value], ...] */
const val = (v: any, u: number, d: number): number => (v === undefined ? d : typeof v === 'number' ? v : interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }));
const pos = (a: any, u: number): [number, number, number] => {
  const e = a.to ? interpolate(u, [a.t0 ?? 0, a.t1 ?? 1], [0, 1], { ...cl, easing: a.lin ? Easing.linear : ease }) : 0;
  return [lerp(a.x ?? 0, a.to?.[0] ?? a.x ?? 0, e), lerp(a.y ?? 0, a.to?.[1] ?? a.y ?? 0, e) - Math.sin(e * Math.PI) * (a.arc ?? 0), e];
};
/** 0..1: how far a knocking thing is forward; kn = shares of the shot where it lands */
const knockK = (kn: number[], u: number, dur: number) => kn.reduce((m, k) => { const d = (u - k) * dur; return Math.max(m, d < -9 || d > 10 ? 0 : d < 0 ? Math.pow(1 + d / 9, 3) : d < 3 ? 1 : 1 - (d - 3) / 7); }, 0);

const item = (a: any, c: Ctx, key: number): React.ReactNode => {
  const { f, t, u, dur } = c;
  if ((a.at !== undefined && u < a.at) || (a.until !== undefined && u >= a.until)) return null;
  const age = a.at !== undefined ? f - a.at * dur : f;
  let [x, y] = pos(a, u);
  const popK = a.pop ? interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) }) : 1;
  const s = val(a.s, u, 1) * popK, rot = val(a.rot, u, 0), flip = a.flip ? -1 : 1, uid = `${c.uid}${key}`;
  const shake = a.shake ? Math.sin(t * 2.1) * a.shake : 0;
  if (a.bob) y += Math.sin(t / 19 + key) * a.bob;
  if (a.kick) { const d = f - a.kick * dur; if (d > 0) y -= Math.max(0, Math.sin(Math.min(d, 14) / 14 * Math.PI)) * 40; }
  const T = `translate(${x + shake},${y}) rotate(${rot}) scale(${flip * s},${s})`;
  const op = val(a.op, u, 1);

  if (a.t === 'k') {
    const mood = a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood;
    let reach = a.reach;
    if (reach) reach = reach.map((r: any) => {
      let k = val(r.k, u, 1), to: [number, number] = [r.to[0], r.to[1]];
      if (r.kn) { const kk = knockK(r.kn, u, dur); to = [r.to[0] + (r.back?.[0] ?? -40) * (1 - kk), r.to[1] + (r.back?.[1] ?? -50) * (1 - kk)]; }
      return { ...r, k, to };
    });
    const look: [number, number] = a.look2 && u >= (a.when ?? 0.5) ? a.look2 : a.look ?? [0, 0.1];
    const body = <g transform={T}><Kraken {...(a as KProps)} uid={uid} t={t + (a.phase ?? 0)} mood={mood} glow={val(a.glow, u, 0.65)} look={look} dil={a.dil === undefined ? undefined : val(a.dil, u, 0.5)} curl={val(a.curl, u, 1)} wave={val(a.wave, u, 1)} spread={val(a.spread, u, 1)} reach={reach} /></g>;
    if (a.water === undefined) return <g key={key} opacity={op}>{body}</g>;
    const wy = a.water;
    return <g key={key} opacity={op}>
      <clipPath id={`${uid}wl`}><rect x={-600} y={-700} width={3200} height={wy + 700} /></clipPath>
      <Glow id={`${uid}rf`} x={x} y={wy + 40} r={260 * s} ry={70 * s} o={val(a.glow, u, 0.65) * 0.8} />
      <g clipPath={`url(#${uid}wl)`}>{body}</g>
      {Array.from({ length: 22 }, (_, i) => { const w = (40 + rnd(i) * 130) * s, xx = x + (rnd(i + 3) - 0.5) * 330 * s + Math.sin(t / 11 + i) * 9, yy = wy + 6 + rnd(i + 7) * 150 * Math.min(1.4, s); return <path key={i} d={`M${xx - w / 2},${yy} h${w}`} stroke={i % 3 ? AMBER : '#7fd0c6'} strokeWidth={4} strokeLinecap="round" opacity={0.45 * (1 - (yy - wy) / 240)} />; })}
      <path d={`M${x - 150 * s},${wy + 2} q${40 * s},${-7 - Math.sin(t / 8) * 4} ${80 * s},0 t${80 * s},0 t${80 * s},0 t${60 * s},0`} fill="none" stroke="#bff6f0" strokeWidth={4} opacity={0.7} />
    </g>;
  }
  if (a.t === 'm') {
    const talk = c.by && c.by === (a.name ?? a.who) ? c.talk : 0;
    const [, , e] = pos(a, u);
    const walking = a.to && e > 0.01 && e < 0.99 && !a.slide;
    let hand = a.hand, fist = a.fist;
    if (a.kn) { const k = knockK(a.kn, u, dur); const h = a.hand ?? [130, -300]; hand = [h[0] - 46 * (1 - k), h[1] - 14 * (1 - k)]; fist = true; }
    if (a.handTo) { const k = interpolate(u, a.ht ?? [0.1, 0.6], [0, 1], { ...cl, easing: ease }); hand = [lerp((a.hand ?? [20, -200])[0], a.handTo[0], k), lerp((a.hand ?? [20, -200])[1], a.handTo[1], k)]; }
    const walk = walking ? Math.hypot(a.to[0] - a.x, a.to[1] - a.y) * e / (200 * s) : a.walking ? t / 30 : null;
    const hold = a.prop ? <g transform={`scale(${a.ps ?? 0.5}) translate(${a.px ?? 0},${a.py ?? 0})`}>{React.createElement(PROPS[a.prop], { t, f, u, uid: uid + 'h', o: { ...a, dur } })}</g> : undefined;
    return <g key={key} transform={T} opacity={op}><Man {...a} t={t + key * 11} talk={talk} hand={hand} fist={fist} walk={walk} hold={hold} mood={a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood} /></g>;
  }
  if (a.t === 'p') {
    const P = PROPS[a.p];
    return <g key={key} transform={T} opacity={op}><P t={t} f={age} u={u} uid={uid} o={{ ...a, dur }} /></g>;
  }
  if (a.t === 'arm') return <g key={key} opacity={op}><LoneArm uid={uid} a={a.a} b={a.b2 ? [val(a.bx, u, 0), val(a.by, u, 0)] : a.b} w={a.w} t={t} bow={a.bow} glow={val(a.glow, u, 0.7)} k={a.kn ? 0.84 + 0.16 * knockK(a.kn, u, dur) : val(a.k, u, 1)} flip={a.flip} /></g>;
  if (a.t === 'hand') return <g key={key}><KnockHand x={x} y={y} s={s} k={knockK(a.kn ?? [], u, dur) || (a.rest ?? 0)} who={a.who} flip={a.flip} /></g>;
  if (a.t === 'crowd') return <g key={key} opacity={op}><Crowd x={x} y={y} n={a.n} w={a.w} s={s} t={t} scared={a.scared} /></g>;
  if (a.t === 'pier') return <g key={key}><Pier x0={a.x0} x1={a.x1} y={a.y} h={a.h} broken={a.broken} rail={a.rail !== false} /></g>;
  if (a.t === 'lamp') return <g key={key}><LampPost x={x} y={y} t={t} uid={uid} on={a.on ?? 1} h={a.h} /></g>;
  if (a.t === 'sea') return <g key={key} opacity={op}><Water t={t} uid={uid} y={y} storm={a.storm} h={a.h} glint={a.glint ?? 0.5} /></g>;
  if (a.t === 'glow') return <g key={key}><Glow id={uid} x={x} y={y} r={a.r} c={a.c} o={val(a.o, u, 0.6)} /></g>;
  if (a.t === 'dark') return <rect key={key} x={-600} y={-500} width={3200} height={2000} fill="#01060c" opacity={val(a.o, u, 0.5)} />;
  if (a.t === 'fog') return <Fog key={key} id={uid} t={t} y={y} o={a.o ?? 0.4} h={a.h ?? 140} />;
  if (a.t === 'rain') return <Rain key={key} t={t} n={a.n ?? 170} o={a.o ?? 0.35} slant={a.slant} />;
  return null;
};

const Plate: React.FC<{ text: string; f: number; fresh: boolean }> = ({ text, f, fresh }) => {
  const [a, b] = text.toUpperCase().split(': ');
  const k = fresh ? interpolate(f, [4, 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 1;
  const big = fresh ? 1.35 : 1, w = 80 + a.length * 24 + (b?.length ?? 0) * 19;
  return <g transform={`translate(${50 - (1 - k) * 60},46) scale(${big})`} opacity={k * (fresh ? 1 : 0.9)}>
    <rect width={w} height={70} rx={8} fill="#02101a" opacity={0.78} />
    <rect width={9} height={70} rx={4} fill={AMBER} />
    <text x={30} y={48} fontFamily={FONT} fontWeight={700} fontSize={37} letterSpacing={2} fill="#fff">{a}<tspan dx={20} fontWeight={500} fill={AMBER}>{b}</tspan></text>
  </g>;
};

const Overlay: React.FC<{ look: string; t: number; f: number; b: any }> = ({ look, t, f, b }) => {
  if (look === 'cctv') return <g>
    <rect width={1920} height={1080} fill="#3f8a5a" opacity={0.2} />
    <g stroke="#000" strokeWidth={2} opacity={0.28}>{Array.from({ length: 90 }, (_, i) => <path key={i} d={`M0,${i * 12 + (t % 12)} h1920`} />)}</g>
    <rect y={((t * 9) % 1300) - 140} width={1920} height={90} fill="#cfffdc" opacity={0.07} />
    <g fontFamily={FONT} fontSize={40} fill="#e4ffe9" letterSpacing={3}><text x={70} y={1020}>{b.stamp ?? 'CAM 2'}   0{2 + Math.floor((t / 1800) % 3)}:{String(14 + Math.floor(t / 1800) % 40).padStart(2, '0')}:{String(Math.floor(t / 30) % 60).padStart(2, '0')}</text><circle cx={1800} cy={1006} r={14} fill="#ff4a3a" opacity={(t % 30) < 18 ? 1 : 0.2} /></g>
    <path d="M40,140 v-90 h90 M1880,140 v-90 h-90 M40,940 v90 h90 M1880,940 v90 h-90" fill="none" stroke="#e4ffe9" strokeWidth={6} />
  </g>;
  if (look === 'phone') return <g>
    <path d="M0,0 H1920 V1080 H0Z M600,40 V1040 H1320 V40Z" fill="#000" fillRule="evenodd" opacity={0.82} />
    <rect x={600} y={40} width={720} height={1000} rx={46} fill="none" stroke="#0b0f14" strokeWidth={26} />
    <circle cx={660} cy={100} r={15} fill="#ff4a3a" opacity={(t % 30) < 20 ? 1 : 0.25} />
    <text x={690} y={114} fontFamily={FONT} fontSize={40} fill="#fff">REC 00:{String(Math.floor(f / 30) + 7).padStart(2, '0')}</text>
    <circle cx={960} cy={975} r={40} fill="none" stroke="#fff" strokeWidth={8} /><circle cx={960} cy={975} r={27} fill="#ff4a3a" />
  </g>;
  if (look === 'news') { const tick = (b.ticker ?? 'SEA MONSTER IN THE HARBOUR'); return <g>
    <rect y={870} width={1920} height={120} fill="#f2f0e8" /><rect y={870} width={340} height={120} fill="#b8312a" />
    <text x={170} y={950} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={60} fill="#fff">LIVE</text>
    <text x={390} y={952} fontFamily={FONT} fontWeight={700} fontSize={62} fill="#10202c">{tick}</text>
    <rect y={990} width={1920} height={90} fill="#10202c" />
    <text x={1920 - ((f * 5) % 2600)} y={1050} fontFamily={FONT} fontSize={40} fill="#cfe4ee">HARBOUR NEWS AT SIX  •  RESIDENTS TOLD TO STAY AWAY FROM THE WATER  •  NAVY SAYS IT IS LOOKING INTO IT</text>
  </g>; }
  if (look === 'binoc') return <g><path d="M-10,-10 H1930 V1090 H-10Z M630,110 a430,430 0 1 0 1,0Z M1290,110 a430,430 0 1 0 1,0Z" fill="#01040a" fillRule="nonzero" opacity={0} /><mask id="bin"><rect width={1920} height={1080} fill="#fff" /><circle cx={640} cy={540} r={450} fill="#000" /><circle cx={1280} cy={540} r={450} fill="#000" /></mask><rect width={1920} height={1080} fill="#01040a" mask="url(#bin)" /></g>;
  return null;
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
  const quake = b.quake ? (b.quake as number[]).reduce((a, k) => { const d = f - k * dur; return a + (d >= 0 && d < 12 ? Math.sin(d * 2.6) * (12 - d) * 2.2 : 0); }, 0) : 0;
  const hx = b.handheld ? Math.sin(t / 11) * 7 + Math.sin(t / 4.7) * 3 : 0, hy = b.handheld ? Math.cos(t / 13) * 6 : 0;
  const Set = SETS[b.set];
  const world = <g transform={`translate(${960 + hx},${540 + quake + hy}) scale(${z}) translate(${-x},${-y})`}>
    {Set && <Set t={t} uid={c.uid + 'S'} o={b.o ?? {}} px={x - 960} />}
    {b.set === 'sonar' && <Sonar t={t} f={f} dur={dur} o={b.o ?? {}} />}
    {b.set === 'chart' && <Chart t={t} f={f} dur={dur} o={b.o ?? {}} />}
    {(b.a ?? []).map((a: any, k: number) => item(a, c, k))}
  </g>;
  const fade = b.fade === 'in' ? 1 - clamp(f / 18) : b.fade === 'out' ? clamp((f - dur + 24) / 22) : 0;
  return <AbsoluteFill style={{ background: '#02080f' }}><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    {world}
    <radialGradient id={`${c.uid}v`} r="0.75"><stop offset="0.55" stopColor="#01060c" stopOpacity={0} /><stop offset="1" stopColor="#01060c" stopOpacity={0.72} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#${c.uid}v)`} />
    {b.look && <Overlay look={b.look} t={t} f={f} b={b} />}
    {ch && !b.noplate && !b.look && <Plate text={ch} f={f} fresh={fresh} />}
    {fade > 0 && <rect width={1920} height={1080} fill="#000" opacity={fade} />}
    {b.flash && f < 8 && <rect width={1920} height={1080} fill="#dff4ff" opacity={(1 - f / 8) * 0.8} />}
  </svg></AbsoluteFill>;
};

export { Thumb } from './thumb';
