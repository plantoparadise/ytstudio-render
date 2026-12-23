// "Countries come alive" player: each beat = one spoken line + camera + what every country does. Data: queue/<job>.json, kind "atlas".
import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/LilitaOne';
import { C, K, XY, africaBorders, bordersPath, gridPath, landPath, morph, placed, shape } from './geo';
const { fontFamily: FONT } = loadFont('normal', { subsets: ['latin'] });
const INK = '#0d1f38', cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, U = 1920 / (2 * Math.PI * K); // pixels per map unit at zoom 1
export type Mood = 'happy' | 'smug' | 'shock' | 'scared' | 'sad' | 'angry' | 'bored' | 'cute';
export type Act = { c: string; mood?: Mood; mood2?: Mood; when?: number; look?: [number, number]; at?: [number, number, number?]; to?: [number, number, number?]; t0?: number; t1?: number; drop?: number; jump?: number; shake?: boolean; name?: boolean; noface?: boolean };
export type AtlasBeat = { say: string; by?: string; dur: number; audio?: string; amp?: number[]; cam: number[]; cast?: Act[]; circles?: boolean; globe?: { lon: number[]; lat?: number; unroll?: [number, number]; circles?: boolean }; big?: { t: string; sub?: string; x: number; y: number; at?: number; c?: string }; fill?: { from: number; steps: [number, string, number][] }; shakeAt?: number; sfx?: { n: string; at?: number; v?: number }[] };
export type AtlasFilm = { beats: AtlasBeat[]; music?: string; thumb?: { a: string; b: string } };
export const pop = (f: number, a: number, n = 12) => interpolate(f, [a, a + n], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.9)) });
export const mix = (c: string, d: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - t) + parseInt(d.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

/** Face, 100 units wide. */
export const Face: React.FC<{ mood: Mood; look: [number, number]; talk: number; blink: number; skin: string; f: number }> = ({ mood, look, talk, blink, skin, f }) => {
  const wide = mood === 'shock' || mood === 'scared', R = wide ? 25 : 21, H = wide ? 29 : 24, lid = mood === 'smug' ? 0.46 : mood === 'bored' ? 0.55 : mood === 'angry' ? 0.3 : mood === 'sad' ? 0.28 : 0;
  const shut = Math.max(lid, blink), pr = mood === 'scared' ? 7 : mood === 'shock' ? 8.5 : mood === 'cute' ? 15 : 11.5, lx = look[0] * (R - pr - 2), ly = look[1] * (H - pr - 3), dark = mix(skin, INK, 0.42);
  const eye = (s: 1 | -1) => <g transform={`translate(${s * 25},-14)`}>
    <clipPath id={`e${s}${skin.slice(1)}`}><ellipse rx={R} ry={H} /></clipPath>
    <ellipse rx={R} ry={H} fill="#fff" stroke={INK} strokeWidth={4} />
    <g clipPath={`url(#e${s}${skin.slice(1)})`}><circle cx={lx} cy={ly + 2} r={pr} fill={INK} /><circle cx={lx - pr * 0.32} cy={ly - pr * 0.3} r={pr * 0.34} fill="#fff" />
      <rect x={-R - 6} y={-H - 8} width={R * 2 + 12} height={(H * 2 + 4) * shut + 6} fill={dark} stroke={INK} strokeWidth={4} transform={mood === 'angry' ? `rotate(${s * -16})` : mood === 'sad' ? `rotate(${s * 14})` : ''} /></g>
    <path d={mood === 'smug' ? (s > 0 ? 'M-20,-36 Q2,-50 22,-38' : 'M-22,-30 Q0,-36 20,-31') : mood === 'angry' ? (s > 0 ? 'M-20,-24 L22,-40' : 'M-22,-40 L20,-24') : mood === 'sad' || mood === 'scared' ? (s > 0 ? 'M-18,-44 Q4,-42 22,-31' : 'M-22,-31 Q-4,-42 18,-44') : wide ? 'M-19,-41 Q0,-52 19,-41' : 'M-19,-33 Q0,-42 19,-33'} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /></g>;
  const o = Math.max(talk, 0), my = wide ? 34 : 30, w = 17 + 5 * (1 - o);
  const mouth = o > 0.08 ? <g transform={`translate(${mood === 'smug' ? 5 : 0},${my})`}><path d={`M${-w},-3 Q0,${mood === 'sad' || mood === 'scared' ? -9 : 2} ${w},-3 Q${w * 0.9},${8 + 21 * o} 0,${9 + 22 * o} Q${-w * 0.9},${8 + 21 * o} ${-w},-3Z`} fill="#5b1026" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /><path d={`M${-w * 0.55},${6 + 15 * o} Q0,${1 + 11 * o} ${w * 0.55},${6 + 15 * o} Q0,${12 + 20 * o} ${-w * 0.55},${6 + 15 * o}`} fill="#ff7d8e" /></g>
    : mood === 'shock' ? <ellipse cy={my + 6} rx={9} ry={13} fill="#5b1026" stroke={INK} strokeWidth={4.5} />
    : <path transform={`translate(0,${my})`} d={mood === 'smug' ? 'M-13,5 Q8,11 22,-6' : mood === 'happy' || mood === 'cute' ? 'M-18,-2 Q0,19 18,-2' : mood === 'scared' ? 'M-18,6 q6,-9 12,0 t12,0 t12,0' : mood === 'sad' ? 'M-14,9 Q0,-7 14,9' : mood === 'angry' ? 'M-14,7 Q0,-3 14,7' : 'M-13,3 H13'} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  return <g>{(mood === 'happy' || mood === 'cute' || mood === 'smug') && [-1, 1].map((s) => <ellipse key={s} cx={s * 48} cy={17} rx={10} ry={6} fill="#ff5d73" opacity={0.42} />)}{eye(-1)}{eye(1)}{mouth}
    {mood === 'scared' && [0, 1].map((i) => { const p = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? 57 : -57},${-34 + p * 46}) scale(${0.9 - p * 0.3})`} d="M0,-11 C7,0 8,4 8,8 A8,8 0 1 1 -8,8 C-8,4 -7,0 0,-11Z" fill="#7fd9ff" stroke={INK} strokeWidth={3} opacity={1 - p * p} />; })}</g>;
};

const Country: React.FC<{ a: Act; b: AtlasBeat; z: number; i: number; g: number; part: 'body' | 'face'; dim?: boolean }> = ({ a, b, z, i, g, part, dim }) => {
  const f = useCurrentFrame(), D = C[a.c], home = shape(a.c).c, p0 = a.at ?? [home[0], home[1], 0], p1 = a.to ?? p0;
  const e = a.to ? interpolate(f, [(a.t0 ?? 0) * b.dur, (a.t1 ?? 1) * b.dur], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0, m = (k: 0 | 1 | 2) => (p0[k] ?? 0) + ((p1[k] ?? 0) - (p0[k] ?? 0)) * e;
  const s = placed(a.c, m(1), m(2)), [x, y] = XY(m(0), m(1)), t = g + f, df = a.drop === undefined ? 99 : f - a.drop * b.dur;
  if (df < 0) return null;
  const fall = df < 9 ? 1 - Easing.in(Easing.quad)(df / 9) : 0, land = df < 90 && a.drop !== undefined ? Math.exp(-(df - 9) / 6) * Math.sin((df - 9) * 0.75) * (df >= 9 ? 1 : 0) : 0, jf = a.jump === undefined ? -1 : f - a.jump * b.dur, hop = jf > 0 && jf < 16 ? Math.sin((jf / 16) * Math.PI) : 0;
  const talk = b.by === a.c ? b.amp?.[f] ?? 0 : 0, breathe = 1 + 0.006 * Math.sin(t / 14 + i), px = 1 / (z * U), sq = 1 + land * 0.09 + talk * 0.018, bl = (t + i * 41) % 104, blink = bl < 7 ? 1 - Math.abs(bl - 3.5) / 3.5 : 0;
  const jx = (a.shake ? 3.2 * Math.sin(t * 2.3) : 0) * px, lift = (fall * 620 + hop * 55) * px, big = 1 + fall * 0.5, mood = a.mood2 && f >= (a.when ?? 0.5) * b.dur ? a.mood2 : a.mood ?? 'happy', fc = s.unit * D.w / 100;
  const T = `translate(${x + jx},${y - lift}) scale(${breathe * big * (2 - sq)},${breathe * big * sq})`, skin = dim ? mix(D.c, '#7a4300', 0.42) : D.c;
  if (part === 'body') return <g>
    <path d={s.d} transform={`translate(${x + (9 + fall * 60) * px},${y + (13 + fall * 60 + hop * 30) * px}) scale(${breathe})`} fill="#041022" opacity={0.36 * (1 - fall * 0.5)} />
    <g transform={T}><path d={s.d} fill="none" stroke="#fff" strokeWidth={15 * px} strokeLinejoin="round" /><path d={s.d} fill={`url(#c${a.c}${dim ? 'd' : ''})`} stroke={INK} strokeWidth={4.5 * px} strokeLinejoin="round" /></g>
    {a.c === 'AFR' && <g transform={`translate(0,${-lift}) `}><path d={africaBorders} fill="none" stroke={mix(skin, INK, 0.35)} strokeWidth={1.6 * px} opacity={0.5} /></g>}</g>;
  if (a.noface) return null;
  return <g transform={T}><g transform={`translate(${s.face[0]},${s.face[1]}) scale(${fc}) rotate(${talk * 3 * Math.sin(t / 5)})`}>
    <Face mood={mood} look={a.look ?? [0, 0]} talk={talk} blink={blink} skin={skin} f={t} /></g>
    {a.name && f < (a.drop ?? 0) * b.dur + 34 && <g transform={`translate(${s.face[0]},${s.face[1] + fc * 100}) scale(${px * pop(f, (a.drop ?? 0) * b.dur + 5)})`}><text textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#fff" stroke={INK} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" letterSpacing={1}>{D.label}</text></g>}</g>;
};

const Sea: React.FC = () => <><radialGradient id="sea" cx="0.5" cy="0.42" r="0.8"><stop offset="0" stopColor="#2f9fc4" /><stop offset="0.6" stopColor="#1f77a6" /><stop offset="1" stopColor="#114a7b" /></radialGradient><rect width={1920} height={1080} fill="url(#sea)" /></>;
const Grads: React.FC = () => <defs>{Object.entries(C).flatMap(([k, v]) => [['', v.c], ['d', mix(v.c, '#7a4300', 0.42)]].map(([s, c]) => <linearGradient key={k + s} id={`c${k}${s}`} x2="0.25" y2="1"><stop offset="0" stopColor={mix(c, '#ffffff', 0.28)} /><stop offset="0.55" stopColor={c} /><stop offset="1" stopColor={mix(c, INK, 0.16)} /></linearGradient>))}
  <radialGradient id="av" r="0.78"><stop offset="0.62" stopColor="#04122a" stopOpacity={0} /><stop offset="1" stopColor="#04122a" stopOpacity={0.55} /></radialGradient></defs>;
const Base = React.memo(() => <><path d={gridPath} fill="none" stroke="#fff" strokeWidth={1.4} opacity={0.16} /><path d={landPath} transform="translate(5,8)" fill="#041022" opacity={0.3} /><path d={landPath} fill="#cfdcc4" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" /><path d={bordersPath} fill="none" stroke="#7f9484" strokeWidth={1.1} opacity={0.75} /></>);

const Globe: React.FC<{ b: AtlasBeat; g: number }> = ({ b, g }) => {
  const f = useCurrentFrame(), G = b.globe!, un = G.unroll ? interpolate(f, [G.unroll[0] * b.dur, G.unroll[1] * b.dur], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) }) : 0;
  const lon = interpolate(f, [0, G.unroll ? G.unroll[0] * b.dur + 6 : b.dur], [G.lon[0], G.lon[1]], { ...cl, easing: Easing.out(Easing.quad) }), lat = (G.lat ?? 0) * (1 - un);
  const [, cy] = XY(0, b.cam[1]), s1 = K * U * b.cam[2], M = morph(un, lon, lat, 430 + (s1 - 430) * un, 960, 540 - un * cy * U * b.cam[2]), inn = pop(f, 0, 14);
  return <><rect width={1920} height={1080} fill="#0b1836" />{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(i * 727) % 1920} cy={(i * 389) % 1080} r={1 + (i % 3)} fill="#fff" opacity={(0.35 + 0.35 * Math.sin((g + f) / 11 + i)) * (1 - un)} />)}
    <g opacity={un}><Sea /></g>
    <g transform={G.unroll ? '' : `translate(960,540) scale(${0.82 + 0.18 * inn}) translate(-960,-540)`}>
      {un < 0.5 && <circle cx={960} cy={540} r={462} fill="#5cc8ff" opacity={0.22 * (1 - un * 2)} />}
      {un < 0.03 ? <path d={M.ball} fill="url(#sea)" stroke="#fff" strokeWidth={5} /> : <path d={M.grid} fill="none" stroke="#1f77a6" strokeWidth={90 * (1 - un)} opacity={1 - un} />}
      <path d={M.grid} fill="none" stroke="#fff" strokeWidth={1.4} opacity={0.24} /><path d={M.land} fill="#cfdcc4" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {(b.cast ?? []).map((a) => <path key={a.c} d={M.one(a.c)} fill={C[a.c].c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
      {G.circles && M.circles.map((d, i) => <path key={i} d={d} fill="#ff3d7f" fillOpacity={0.55} stroke="#fff" strokeWidth={3.5} opacity={pop(f, G.unroll ? -20 : 8 + (i % 12), 8) > 0.5 ? 1 : 0} />)}
      {un < 0.02 && (b.cast ?? []).map((a, i) => { const p = M.at(C[a.c].face), c = Math.cos((C[a.c].face[0] - lon) * Math.PI / 180); return p && c > 0.35 ? <g key={a.c} transform={`translate(${p[0]},${p[1]}) scale(${(C[a.c].w / 6371) * 4.3 * Math.max(0.5, c)},${(C[a.c].w / 6371) * 4.3})`}><Face mood={a.mood ?? 'happy'} look={a.look ?? [0, 0]} talk={0} blink={(g + f + i * 40) % 100 < 5 ? 1 : 0} skin={C[a.c].c} f={g + f} /></g> : null; })}
    </g></>;
};

const Meter: React.FC<{ b: AtlasBeat }> = ({ b }) => {
  const f = useCurrentFrame(), F = b.fill!; let v = F.from; F.steps.forEach(([at, , to], i) => { const s = at * b.dur + 9, prev = i ? F.steps[i - 1][2] : F.from; v += (to - prev) * interpolate(f, [s, s + 12], [0, 1], { ...cl, easing: Easing.out(Easing.quad) }); });
  const H = 620, last = [...F.steps].reverse().find(([at]) => f >= at * b.dur + 9), k = last ? pop(f, last[0] * b.dur + 9, 10) : 1;
  return <g transform="translate(1660,230)"><rect x={-70} y={0} width={140} height={H} rx={34} fill="#0d1f38" stroke="#fff" strokeWidth={9} /><clipPath id="mt"><rect x={-58} y={12} width={116} height={H - 24} rx={24} /></clipPath>
    <g clipPath="url(#mt)"><path d={`M-60,${H} V${H - 12 - (H - 24) * v / 100} ${Array.from({ length: 13 }, (_, i) => `L${-60 + i * 10},${H - 12 - (H - 24) * v / 100 + 5 * Math.sin(i * 0.9 + f / 5)}`).join(' ')} V${H}Z`} fill="#ff3d7f" /><rect x={-44} y={14} width={18} height={H} fill="#fff" opacity={0.2} /></g>
    <g transform={`translate(0,-46) scale(${0.85 + 0.15 * k})`}><text textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#fff" stroke={INK} strokeWidth={20} paintOrder="stroke" strokeLinejoin="round">{Math.round(v)}%</text></g>
    <text y={H + 74} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffe14a" stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">OF AFRICA FULL</text></g>;
};

const Shot: React.FC<{ b: AtlasBeat; g: number; still?: boolean }> = ({ b, g, still }) => {
  const f = useCurrentFrame(), e = interpolate(f, [0, b.dur], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) }), [lo, la, z1, lo2 = lo, la2 = la, z2 = z1 * 1.04] = b.cam, z = z1 * Math.pow(z2 / z1, e), [x1, y1] = XY(lo, la), [x2, y2] = XY(lo2, la2);
  const sf = b.shakeAt === undefined ? -1 : f - b.shakeAt * b.dur, sh = sf > 0 ? 16 * Math.exp(-sf / 7) : 0, cx = x1 + (x2 - x1) * e, cy = y1 + (y2 - y1) * e, cast = b.cast ?? [], moved = cast.filter((a) => a.at || a.to), full = !!b.fill;
  const circles = useMemo(() => (b.circles ? morph(1, 0, 0, K, 0, 0).circles : []), [b.circles]);
  const big = b.big && f >= (b.big.at ?? 0) * b.dur ? b.big : null, bp = big ? pop(f, (big.at ?? 0) * b.dur, 11) : 0;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080"><Grads />
    {b.globe ? <Globe b={b} g={g} /> : <><Sea /><g transform={`translate(${960 + sh * Math.sin(f * 2.4)},${540 + sh * Math.cos(f * 2.9)}) scale(${z * U}) translate(${-cx},${-cy})`}>
      {[-1, 0, 1].filter((k) => Math.abs(cx - k * 2 * Math.PI * K) < Math.PI * K * 1.08 + 960 / (z * U)).map((k) => <g key={k} transform={`translate(${k * 2 * Math.PI * K},0)`}><Base /></g>)}
      {circles.map((d, i) => <path key={i} d={d} fill="#ff3d7f" fillOpacity={0.5} stroke="#fff" strokeWidth={3 / (z * U)} />)}
      {moved.map((a) => { const h = shape(a.c).c, s = placed(a.c, h[1]), [x, y] = XY(h[0], h[1]); return <path key={a.c} transform={`translate(${x},${y})`} d={s.d} fill="#1b6a97" stroke="#fff" strokeWidth={3 / (z * U)} strokeDasharray={`${11 / (z * U)} ${9 / (z * U)}`} opacity={0.95} />; })}
      {cast.map((a, i) => <Country key={a.c} a={a} b={b} z={z} i={i} g={g} part="body" dim={full && a.c === 'AFR'} />)}
      {cast.map((a, i) => <Country key={a.c} a={a} b={b} z={z} i={i} g={g} part="face" dim={full && a.c === 'AFR'} />)}
    </g></>}
    <rect width={1920} height={1080} fill="url(#av)" />
    {full && <Meter b={b} />}
    {big && <g transform={`translate(${big.x},${big.y}) rotate(${-4 + 1.2 * Math.sin((g + f) / 13)}) scale(${bp})`}><text textAnchor="middle" fontFamily={FONT} fontSize={230} fill={big.c ?? '#ffe14a'} stroke={INK} strokeWidth={38} paintOrder="stroke" strokeLinejoin="round">{big.t}</text>{big.sub && <text y={92} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={20} paintOrder="stroke" strokeLinejoin="round">{big.sub}</text>}</g>}
  </svg>{!still && b.audio && <Audio src={staticFile(b.audio)} />}{!still && b.sfx?.map((s, i) => <Sequence key={i} from={s.at ?? 0}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={s.v ?? 0.25} /></Sequence>)}</AbsoluteFill>;
};
export const atlasLength = (b: AtlasBeat[]) => Math.max(1, b.reduce((a, x) => a + x.dur, 0));
export const Atlas: React.FC<AtlasFilm> = ({ beats, music }) => {
  let at = 0;
  return <AbsoluteFill style={{ background: '#0b1836' }}>{beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Shot b={b} g={from} /></Sequence>; })}{music && <Audio src={staticFile(music)} volume={0.11} loop />}</AbsoluteFill>;
};
