// "Main Street": companies are buildings with faces. Every beat's JSON says who stands where, what moves and where the camera goes.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { Mood, mix, pop } from '../../atlas/Atlas';
import { Building, Debt, FONT, INK, SPEC, Who } from './Build';
import { Person, Prop, Car } from './Props';
import { Cam, Front, SKY, Sky, SkyBack, Street, Weather, Year, layer } from './Town';
import { Chart, Flight, MapUS, Room, Store } from './Sets';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A thing in the shot: p = prop name, at [x,y], optional to [x,y] (arc = height of the flight), from = share of the shot when it appears. */
type P = { p: string; x: number; y: number; s?: number; to?: [number, number]; arc?: number; t0?: number; t1?: number; at?: number; rot?: number; spin?: number; text?: string; sub?: string; c?: string; drop?: boolean; back?: boolean; float?: boolean };
type A = Who & { to?: number; t0?: number; t1?: number; say?: string };
type D = { x: number; y?: number; s?: number; to?: number; mood?: Mood; label?: string; grow?: number; look?: [number, number]; yto?: number };
type Pe = { x: number; to?: number; y?: number; c?: string; k?: number; hold?: string; sad?: boolean; s?: number };

// how far below its centre each prop reaches: in a room it stands on the table by itself
const FOOT: Record<string, number> = { check: 105, money: 78, envelope: 78, dvd: 100, laptop: 96, tv: 120, paper: 190, slip: 135, sofa: 70, popcorn: 100, box: 100, vhs: 72, phone: 70, 'hat-captain': 40 };
const Thing: React.FC<{ o: P; f: number; t: number; dur: number; table?: boolean }> = ({ o, f, t, dur, table }) => {
  const start = Math.round((o.at ?? 0) * dur); if (f < start) return null;
  const k = o.to ? interpolate(f, [(o.t0 ?? 0) * dur, (o.t1 ?? 0.75) * dur], [0, 1], { ...cl, easing: ease }) : 0;
  const stands = table && !o.to && !o.float && FOOT[o.p] !== undefined, x = o.to ? lerp(o.x, o.to[0], k) : o.x;
  const y0 = o.to ? lerp(o.y, o.to[1], k) - Math.sin(k * Math.PI) * (o.arc ?? 0) : stands ? 862 - (o.p === 'money' && o.text ? 165 : FOOT[o.p]) * (o.s ?? 1) : o.y;
  const d = o.drop ? interpolate(f - start, [0, 10], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }) : 1, land = o.drop && f - start > 10 ? Math.exp(-(f - start - 10) / 5) * Math.sin((f - start - 10) * 0.9) : 0;
  const sc = (o.s ?? 1) * (o.drop ? 1 : pop(f, start, 9)), bob = o.drop || o.to || stands ? 0 : Math.sin(t / 15 + o.x) * 5;
  return <g transform={`translate(${x},${y0 - (1 - d) * 900 + bob}) rotate(${(o.rot ?? 0) + (o.spin ?? 0) * f}) scale(${sc * (1 + land * 0.12)},${sc * (1 - land * 0.16)})`}>
    <Prop n={o.p} t={t} f={f - start} dur={dur - start} text={o.text} sub={o.sub} c={o.c} /></g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, k = b.k ?? 'street', sky: Sky = b.sky ?? 'dusk';
  const c0: Cam = b.cam ?? (k === 'street' ? [960, 560, 1.1] : [960, 540, 1]), c1: Cam = b.cam2 ?? [c0[0], c0[1] - (k === 'street' ? 6 : 0), c0[2] * 1.055];
  const e = interpolate(f, [(b.ct0 ?? 0) * dur, (b.ct1 ?? 1) * dur], [0, 1], { ...cl, easing: ease });
  const punch = b.punch !== undefined ? 1 + 0.07 * Math.max(0, pop(f, b.punch * dur, 8)) : 1;
  const shake = b.quake !== undefined && f > b.quake * dur ? Math.sin(f * 2.4) * 16 * Math.exp(-(f - b.quake * dur) / 14) : 0;
  const cam: Cam = [lerp(c0[0], c1[0], e) + shake, lerp(c0[1], c1[1], e) + shake * 0.6, lerp(c0[2], c1[2], e) * punch];
  const talk = b.amp?.[f] ?? 0, z = cam[2];
  const cast: A[] = b.cast ?? [], debts: D[] = b.debt ? (Array.isArray(b.debt) ? b.debt : [b.debt]) : [], people: Pe[] = b.people ?? [], props: P[] = b.props ?? [];

  const buildings = cast.map((a, n) => {
    const p = a.to !== undefined ? interpolate(f, [(a.t0 ?? 0) * dur, (a.t1 ?? 0.85) * dur], [0, 1], { ...cl, easing: ease }) : 0;
    const x = a.to !== undefined ? lerp(a.x, a.to, p) : a.x, moving = a.to !== undefined && p > 0.01 && p < 0.99, s = (a.s ?? 1) * (a.pop !== undefined ? pop(f, a.pop * dur, 12) : 1);
    const jit = a.shake ? Math.sin(t * 2.1) * 6 : 0, w = SPEC[a.c].w;
    return s > 0.01 && <g key={n} transform={`translate(${x + jit},${a.y ?? 880})`}>
      {!a.sink && <path d={`M${-w / 2 * s},0 L${(w / 2 + 40) * s},0 L${(w / 2 + 330) * s},${62} L${(-w / 2 + 240) * s},${62}Z`} fill={SKY[sky].shade} opacity={SKY[sky].o} />}
      <g transform={`scale(${s * (a.flip ? -1 : 1)},${s})`}><Building a={{ ...a, walk: moving || a.walk === 2 ? 1 : 0 }} t={t} f={f} dur={dur} talk={b.by === (a.say ?? a.c) ? talk : 0} uid={n + 1} /></g></g>;
  });
  const creatures = debts.map((d, n) => {
    const p = d.to !== undefined || d.yto !== undefined ? interpolate(f, [0, 0.8 * dur], [0, 1], { ...cl, easing: ease }) : 0;
    const x = lerp(d.x, d.to ?? d.x, p), y = lerp(d.y ?? 900, d.yto ?? d.y ?? 900, p), s = (d.s ?? 1) * (1 + (d.grow ?? 0) * Math.min(1, f / dur));
    return <g key={n} transform={`translate(${x},${y - (p > 0 && p < 1 ? Math.abs(Math.sin(t / 4)) * 30 : 0)}) scale(${s})`}><ellipse cx={30} cy={4} rx={170} ry={22} fill={SKY[sky].shade} opacity={0.4} /><Debt t={t + n * 17} mood={d.mood ?? 'smug'} talk={b.by === 'debt' && n === 0 ? talk : 0} label={d.label} uid={n + 1} look={d.look} /></g>;
  });
  const folk = people.map((o, n) => {
    const p = o.to !== undefined ? Math.min(1, f / (dur * 0.95)) : 0, x = lerp(o.x, o.to ?? o.x, p), left = o.to !== undefined && o.to < o.x, s = o.s ?? 0.85;
    return <g key={n} transform={`translate(${x},${o.y ?? 918}) scale(${left ? -s : s},${s})`}><Person t={t} k={o.k ?? n} c={o.c ?? ['#63a86b', '#f2b43c', '#8c5fb0', '#4fa3c9'][n % 4]} skin={['#e8b08a', '#a76b4a', '#f3c9a6', '#7d4e37'][(o.k ?? n) % 4]} walk={o.to !== undefined} hold={o.hold} happy={!o.sad} /></g>;
  });
  const things = (back: boolean) => props.filter((o) => !!o.back === back).map((o, n) => <Thing key={n} o={o} f={f} t={t} dur={dur} table={k === 'room' && b.table !== false} />);

  let body: React.ReactNode;
  if (k === 'street') body = <>
    <SkyBack sky={sky} cam={cam} t={t} mountains={b.mountains} uid={i} />
    <Street sky={sky} cam={cam} t={t} year={b.year} uid={i} />
    <g transform={layer(cam, 1)}>{things(true)}{buildings}{creatures}{folk}{things(false)}</g>
    <Front sky={sky} cam={cam} t={t} cars={b.cars ?? z < 1.25} fg={b.fg ?? z < 1.3} />
    <Year cam={cam} year={b.year} />
    {b.ots && <g transform={`translate(${(b.ots.side === 'r' ? 1810 : 110) + Math.sin(t / 40) * 8},1340) scale(${b.ots.s ?? 2})`} opacity={1}><g style={{ filter: 'brightness(.55) saturate(.8)' }}><Building a={{ c: b.ots.c, x: 0, mood: 'bored', look: [b.ots.side === 'r' ? -1 : 1, 0], hat: b.ots.hat }} t={t} f={f} dur={dur} talk={b.by === b.ots.c ? talk : 0} uid={30} /></g></g>}
  </>;
  else {
    const zz = lerp(1, b.zoom ?? 1.07, e) * punch;
    const screen = <g>{things(true)}{buildings}{creatures}{folk}{things(false)}</g>;
    body = <>
      {k === 'room' && <Room sky={sky} t={t} uid={i} wall={b.wall} z={zz} table={b.table !== false} deco={b.deco} />}
      {k === 'store' && <Store t={t} z={zz} people={b.n ?? 2} empty={b.empty} dark={b.dark} lines={b.lines} />}
      {k === 'map' && <MapUS t={t} f={f} dur={dur} z={zz} mode={b.mode ?? 'full'} pins={b.pins} />}
      {k === 'flight' && <Flight t={t} sky={sky} uid={i} />}
      {k === 'chart' && <><SkyBack sky={sky} cam={[960, 540, zz]} t={t} uid={i} /><Street sky={sky} cam={[960, 540, zz]} t={t} year={b.year} uid={i} /><Chart f={f} dur={dur} bars={b.bars} /></>}
      <g transform={`translate(960,540) scale(${zz}) translate(-960,-540)`}>{screen}</g>
    </>;
  }
  const flash = b.flash !== undefined ? interpolate(f, [b.flash * dur, b.flash * dur + 2, b.flash * dur + 9], [0, 0.8, 0], cl) : 0;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    {body}
    <Weather w={b.weather} t={t} />
    {b.tint && <rect width={1920} height={1080} fill={b.tint} opacity={0.28} />}
    {b.wipe && f < 10 && <g transform={`translate(${interpolate(f, [0, 10], [0, -2300], cl)},0)`}><path d="M-100,-20 H2000 L2200,1100 H-100Z" fill={mix('#2a1a33', '#000000', 0)} /></g>}
    {flash > 0 && <rect width={1920} height={1080} fill="#fff3d6" opacity={flash} />}
  </svg></AbsoluteFill>;
};

export const Thumb: React.FC<any> = ({ a = 'PLEASE', b = 'STOP', t = 40 }) => {
  const cam: Cam = [960, 540, 1], word = (s: string, x: number, y: number, size: number, fill: string) => <text transform={`translate(${x},${y}) rotate(-4)`} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.2} paintOrder="stroke" strokeLinejoin="round">{s}</text>;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <SkyBack sky="dusk" cam={cam} t={t} uid={999} /><Street sky="dusk" cam={cam} t={t} uid={999} />
    <radialGradient id="thglow" cx="0.27" cy="0.72" r="0.85"><stop offset="0" stopColor="#ffb347" stopOpacity={0.85} /><stop offset="0.45" stopColor="#e2392f" stopOpacity={0.6} /><stop offset="1" stopColor="#1c0820" stopOpacity={0.85} /></radialGradient><rect width={1920} height={1080} fill="url(#thglow)" />
    <g transform="translate(1420,1190) rotate(-14) scale(1.76)"><Building a={{ c: 'blue', x: 0, mood: 'angry', look: [-1, 0.9], hat: 'captain' }} t={t} f={30} dur={60} talk={0.75} uid={2} /></g>
    <g transform="translate(370,1035) rotate(-9) scale(1.35)"><Building a={{ c: 'red', x: 0, mood: 'scared', look: [1, -0.9], sweat: true }} t={t} f={30} dur={60} talk={0.5} uid={4} /></g>
    <g transform="translate(660,900) rotate(12)"><path d="M0,150 V-250" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M0,150 V-250" stroke="#c98a5a" strokeWidth={18} strokeLinecap="round" /><path d="M6,-250 Q90,-300 170,-250 T330,-250 V-70 Q250,-20 170,-70 T6,-70Z" fill="#fff" stroke={INK} strokeWidth={13} strokeLinejoin="round" /></g>
    {word(a, 385, 200, 180, '#fff')}{word(b, 385, 400, 215, '#ffe14d')}
  </svg></AbsoluteFill>;
};
