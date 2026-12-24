// GARY: a town T. rex, from egg to grandmother-to-be. Every beat's JSON says where we are and who does what.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Bitter';
import { pop, mix } from '../../atlas/Atlas';
import type { ShotProps } from '../Lab';
import { Rex, Head, rexAge, rexHead, INK, P, lerp, limb, smooth, Eye } from './rex';
import { Man, Pigeon } from './folk';
import { Back, Front, layer, SKY, Cam, Time } from './sets';
import { Prop, CHALK } from './props';
const FONT = loadFont('normal', { subsets: ['latin'], weights: ['800'] }).fontFamily;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.cubic);

/** number, or keyframes [[share of shot, value], ...] */
const val = (v: any, u: number, d = 0): number => (v === undefined ? d : typeof v === 'number' ? v : interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }));
const move = (a: any, f: number, dur: number): [number, number, boolean] => {
  if (!a.to) return [a.x, a.y, false];
  const to = Array.isArray(a.to) ? a.to : [a.to, a.y], e = interpolate(f, [(a.t0 ?? 0) * dur, (a.t1 ?? 0.9) * dur], [0, 1], { ...cl, easing: a.ease ? ease : Easing.linear });
  return [lerp(a.x, to[0], e), lerp(a.y, to[1], e) - Math.sin(e * Math.PI) * (a.arc ?? 0), e > 0 && e < 1];
};
const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.28 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.11} fill="#0a0f1e" opacity={o} />;
const Dust: React.FC<{ x: number; y: number; s: number; age: number }> = ({ x, y, s, age }) => <g opacity={Math.max(0, 1 - age / 18)}>{[-1.6, -0.8, 0.2, 1, 1.8].map((k, i) => <circle key={i} cx={x + k * (20 + age * 4) * s} cy={y - Math.abs(Math.sin(i * 2.1)) * age * 2.2 * s - 6 * s} r={(9 + age * 1.3) * s * (i % 2 ? 0.7 : 1)} fill="#d9c9a6" />)}</g>;

type Ctx = { f: number; t: number; dur: number; b: any; talk: number; uid: string };

const rexItem = (a: any, c: Ctx, key: number) => {
  const { f, t, dur } = c, u = f / dur, [x, y, moving] = move(a, f, dur), s = a.s, A = rexAge(a.age);
  const dist = a.to ? Math.abs((Array.isArray(a.to) ? a.to[0] : a.to) - a.x) : 0, per = (A.stride / 0.6) * s, done = a.to ? Math.abs(x - a.x) / per : t / (a.pace ?? 36);
  const pose = a.to ? (moving ? 'walk' : 'stand') : a.pose ?? 'stand';
  const speed = a.to ? dist / per / Math.max(1, ((a.t1 ?? 0.9) - (a.t0 ?? 0)) * dur) : 1 / (a.pace ?? 36);
  const puffs: React.ReactNode[] = [];
  if (pose === 'walk' && a.age > 0.6) [0, 0.5].forEach((off, k) => { const ph = done + off, since = (ph - Math.floor(ph)) / speed; if (since < 18) puffs.push(<Dust key={k} x={x + (a.flip ? -1 : 1) * (A.stride * 0.5 - since * speed * per / s + 4) * s} y={y} s={s * 0.45} age={since} />); });
  let open = val(a.open, u);
  if (a.chew) open = 0.1 + 0.32 * Math.abs(Math.sin(t / 4.2));
  if (a.pant) open = 0.14 + 0.07 * Math.sin(t / 5);
  if (a.chirp && f > 6 && f < dur * 0.8) open = Math.max(open, Math.max(0, Math.sin(t / 2.6)) * 0.45);
  const eye: Eye = a.eye2 && u >= (a.when ?? 0.5) ? a.eye2 : a.eye ?? 'calm';
  const sc = s * (a.pop !== undefined ? pop(f, a.pop * dur, 10) : 1);
  return <g key={key}>
    {a.shadow !== false && <Shadow x={x + (a.flip ? -10 : 10) * s} y={y + 2} w={95 * s} />}
    {sc > 0.01 && <g transform={`translate(${x},${y - 100 * sc}) scale(${a.flip ? -sc : sc},${sc})`}>
      <Rex age={a.age} t={t + (a.phase ?? 0)} uid={`${c.uid}r${key}`} pose={pose as any} walk={done} open={open} head={val(a.head, u)} neck={val(a.neck, u)} eye={eye} look={a.look ?? [0.35, 0]} sick={val(a.sick, u)} px={Math.min(1.4, Math.max(0.3, 1.25 / s))} shake={a.shake ? 1 : 0} />
    </g>}
    {puffs}
    {a.hum !== undefined && u > a.hum && (() => { const h = rexHead(a.age, pose as any, val(a.neck, u)); return <g transform={`translate(${x + (a.flip ? -1 : 1) * (h.x + 20) * s},${y - 100 * s + (h.y + 10) * s})`}><Prop p="rings" t={t} f={f - a.hum * dur} dur={dur} /></g>; })()}
  </g>;
};

const manItem = (a: any, c: Ctx, key: number) => {
  const { f, t, dur, b } = c, u = f / dur, [x, y, moving] = move(a, f, dur), s = a.s ?? 1, who = a.id ?? a.m;
  const talk = b.by === who ? c.talk : 0, mood = a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood ?? 'happy';
  const hold = a.hold ? <g transform={`translate(${a.hx ?? 8},${a.hy ?? 0}) scale(${a.hs ?? 0.5})`}><Prop p={a.hold} t={t} f={f} dur={dur} text={a.text} k={a.k} /></g> : undefined;
  const j = a.jump !== undefined && f > a.jump * dur && f < a.jump * dur + 14 ? Math.sin(((f - a.jump * dur) / 14) * Math.PI) * 50 : 0;
  const shake = a.shake ? Math.sin(t * 2.2) * 4 : 0;
  return <g key={key}>
    <Shadow x={x} y={y + 2} w={70 * s} />
    <g transform={`translate(${x + shake},${y - j}) scale(${a.flip ? -s : s},${s})`}>
      <Man k={a.m} t={t + key * 13} mood={mood} talk={talk} look={a.look ?? [0.35, 0]} walk={moving ? Math.abs(x - a.x) / (120 * s) : a.walking ? t / 26 : null} handR={a.reach} handL={a.reachL ?? (a.both ? [a.reach[0] - 20, a.reach[1] + 10] : undefined)} hold={hold} sit={a.sit} lean={val(a.lean, u)} noArm={a.noArm} />
    </g>
  </g>;
};

const birdItem = (a: any, c: Ctx, key: number) => {
  const { f, t, dur } = c, [x, y, moving] = move(a, f, dur), s = a.s ?? 1;
  return <g key={key}>{!a.fly && a.shadow !== false && <Shadow x={x} y={y + 2} w={48 * s} />}<g transform={`translate(${x},${y}) scale(${a.flip ? -s : s},${s})`}><Pigeon t={t + key * 7} fly={a.fly || (moving && a.flying)} peck={a.peck} stare={a.stare} /></g></g>;
};

const propItem = (a: any, c: Ctx, key: number) => {
  const { f, t, dur } = c, start = Math.round((a.at ?? 0) * dur), [x, y] = move(a, f, dur);
  if (f < start || (a.until !== undefined && f >= a.until * dur)) return null;
  const s = (a.s ?? 1) * (a.at ? pop(f, start, 9) : 1);
  const fall = a.drop ? 1 - interpolate(f - start, [0, 10], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }) : 0;
  return <g key={key} transform={`translate(${x},${y - fall * 800}) rotate(${(a.rot ?? 0) + (a.spin ?? 0) * f}) scale(${a.flip ? -s : s},${s})`}><Prop p={a.p} t={t} f={f - start} dur={dur - start} n={a.n} text={a.text} k={a.k} c={a.c} /></g>;
};

/** A huge head on a neck; optionally with a human arm inside the mouth (arm = [shoulder x, shoulder y] in world). */
const BigHead: React.FC<{ a: any; t: number; u: number; uid: string; f: number }> = ({ a, t, u, uid, f }) => {
  const A = rexAge(a.age), S = a.s, br = Math.sin(t / 19) * 5, x = a.x, y = a.y + br, rot = val(a.head, u);
  const open = val(a.open, u, 0.8) + Math.sin(t / 13) * 0.012, sick = val(a.sick, u);
  const back = sick ? mix(A.back, '#6d6d55', sick * 0.5) : A.back, mid = sick ? mix(A.mid, '#9a9a78', sick * 0.55) : A.mid;
  let arm: React.ReactNode = null;
  if (a.arm) {
    const local = (p: number[]): P => [(p[0] - x) / S, (p[1] - y) / S], sh = local(a.arm), hand: P = [a.deep?.[0] ?? 40, (a.deep?.[1] ?? 16) + Math.sin(t / 9) * 1.2], el: P = [(sh[0] + hand[0]) / 2 + 6, (sh[1] + hand[1]) / 2 + 12];
    const r = a.armR ?? 9, d = [limb(sh, el, r * 1.25, r), limb(el, hand, r, r * 0.66)];
    arm = <g><g stroke={INK} strokeWidth={7 / S} fill={INK}>{d.map((p, i) => <path key={i} d={p} />)}</g><g fill="#f4b62e">{d.map((p, i) => <path key={i} d={p} />)}</g>
      <circle cx={hand[0] - 2} cy={hand[1]} r={r * 0.75} fill="#e9b48e" stroke={INK} strokeWidth={4 / S} />
      {a.pill && <g transform={`translate(${hand[0] - 10},${hand[1] - 3}) scale(0.13)`}><Prop p="pill" t={t} f={f} dur={99} /></g>}</g>;
  }
  return <g transform={`translate(${x},${y}) scale(${a.flip ? -S : S},${S}) rotate(${rot})`}>
    <linearGradient id={`nk${uid}`} x1="0" y1="-30" x2="0" y2="75" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={back} /><stop offset="0.5" stopColor={mid} /><stop offset="1" stopColor={A.belly} /></linearGradient>
    <path d={smooth([[-10, -30], [8, -10], [6, 20], [-10, 48], [-60, 120], [-190, 190], [-300, 120], [-190, 40], [-80, -14]])} fill={`url(#nk${uid})`} stroke={INK} strokeWidth={8 / S} />
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-40 - i * 26},${2 + i * 12}q${20},${20} ${12},${48}q-${22},-${22} -${28},-${46}Z`} fill={A.dark} opacity={0.3} />)}
    <Head A={A} open={open} eye={a.eye2 && u >= (a.when ?? 0.5) ? a.eye2 : a.eye ?? 'calm'} look={a.look ?? [0.3, 0.1]} t={t} uid={`${uid}H`} sick={sick} px={1 / S * 1.5} inMouth={arm} />
  </g>;
};

const Tag: React.FC<{ tag: string[]; f: number; t: number; fresh: boolean }> = ({ tag, f, t, fresh }) => {
  const s = fresh ? pop(f, 3, 10) : 1, sw = Math.sin(t / 26) * 2.2 + (fresh ? Math.sin(f / 4) * 9 * Math.exp(-f / 14) : 0), w = Math.max(250, tag[0].length * 34 + 90, (tag[1]?.length ?? 0) * 25 + 90);
  return <g transform={`translate(${50 + w / 2},-6) rotate(${sw}) scale(${s})`}>
    <path d="M-60,-10L-18,52M60,-10L18,52" stroke="#3a2a1a" strokeWidth={9} fill="none" />
    <rect x={-w / 2} y={52} width={w} height={tag[1] ? 134 : 88} rx={36} fill="#f2c55c" stroke={INK} strokeWidth={8} />
    <rect x={-w / 2 + 11} y={63} width={w - 22} height={tag[1] ? 112 : 66} rx={28} fill="none" stroke="#fff0b8" strokeWidth={4} />
    <circle cy={56} r={11} fill="#8a6a2a" stroke={INK} strokeWidth={5} />
    <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={50} fill={INK}>{tag[0]}</text>
    {tag[1] && <text y={163} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#7a3a14">{tag[1]}</text>}
  </g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i, beats }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, u = f / dur, time: Time = b.time ?? 'day', set: string = b.set ?? 'yard';
  const c0: Cam = b.cam ?? [960, 540, 1], c1: Cam = b.cam2 ?? [c0[0], c0[1], c0[2] * 1.06];
  const e = interpolate(f, [(b.ct0 ?? 0) * dur, (b.ct1 ?? 1) * dur], [0, 1], { ...cl, easing: ease });
  const punch = b.punch !== undefined ? 1 + 0.08 * pop(f, b.punch * dur, 8) : 1;
  let quake = 0;
  if (b.quake !== undefined && f > b.quake * dur) quake = Math.sin(f * 2.4) * 18 * Math.exp(-(f - b.quake * dur) / 12);
  if (b.thud) quake += Math.sin(f * 2.6) * 7 * Math.exp(-(t % 22) / 4);
  const cam: Cam = [lerp(c0[0], c1[0], e) + quake, lerp(c0[1], c1[1], e) + quake * 0.6, lerp(c0[2], c1[2], e) * punch];
  const c: Ctx = { f, t, dur, b, talk: b.amp?.[f] ?? 0, uid: `s${i}` };
  const item = (a: any, k: number) => a.r ? rexItem(a, c, k) : a.m ? manItem(a, c, k) : a.g ? birdItem(a, c, k) : a.h ? <BigHead key={k} a={a} t={t} u={u} f={f} uid={`${c.uid}h${k}`} /> : propItem(a, c, k);
  const prev = i > 0 ? beats[i - 1].tag : undefined;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    <Back set={set} time={time} cam={cam} t={t} b={b} />
    <g transform={layer(cam, 1)}>{(b.act ?? []).map(item)}</g>
    {b.front !== false && ['yard', 'field', 'hellcreek'].includes(set) && <Front cam={cam} time={time} t={t} kind={set === 'hellcreek' ? 'ferns' : 'bush'} />}
    {b.crowd && <g transform={layer(cam, 1.3)}>{Array.from({ length: 11 }, (_, k) => <g key={k} transform={`translate(${30 + k * 190},${990 + (k % 3) * 30 + (b.cheer ? -Math.abs(Math.sin(t / 6 + k)) * 28 : Math.sin(t / 17 + k) * 5)})`}><path d="M-92,150Q-92,20 0,20Q92,20 92,150Z" fill={mix('#1c1424', k % 2 ? '#44304a' : '#2a3048', 0.7)} /><circle cy={-26} r={52} fill={mix('#1c1424', k % 2 ? '#2a3048' : '#44304a', 0.7)} />{b.cheer && <path d="M60,40L110,-60" stroke="#2a2036" strokeWidth={30} strokeLinecap="round" />}</g>)}</g>}
    {SKY[time].to > 0.05 && <rect width={1920} height={1080} fill={SKY[time].tint} opacity={SKY[time].to * 0.35} />}
    <radialGradient id={`vg${i}`} r="0.75"><stop offset="0.62" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={b.dark ?? 0.38} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#vg${i})`} />
    {(b.over ?? []).map(item)}
    {b.tag && <Tag tag={b.tag} f={f} t={t} fresh={!prev || prev[0] !== b.tag[0]} />}
    {b.wipe && f < 9 && <rect width={1920} height={1080} fill="#fff6d8" opacity={1 - f / 9} />}
  </svg></AbsoluteFill>;
};

/** The second before: Nora's arm and face at the jaws. */
export const Thumb: React.FC<any> = ({ words = ["DON'T", 'SNEEZE.'] }) => {
  const t = 40;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    <radialGradient id="tbg" cx="0.55" cy="0.55" r="0.75"><stop offset="0" stopColor="#ffd25a" /><stop offset="0.38" stopColor="#f0562a" /><stop offset="0.72" stopColor="#6a1030" /><stop offset="1" stopColor="#140818" /></radialGradient>
    <rect width={1920} height={1080} fill="url(#tbg)" />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0,0L1500,-70L1500,70Z" transform={`translate(1150,620) rotate(${i * 22.5})`} fill="#fff2a0" opacity={0.09} />)}
    <BigHead a={{ age: 3, x: 190, y: 570, s: 8.5, open: 0.98, eye: 'wide', look: [1, -0.2], arm: [1420, 860], deep: [30, 17], armR: 8, head: -3 }} t={t} u={0} f={t} uid="th" />
    <g transform="translate(1540,1440) scale(-3.25,3.25)"><Man k="nora" t={17} mood="shock" look={[0.9, -0.5]} talk={0} lean={-4} noArm handL={[-78, -215]} /></g>
    <g transform="translate(850,372) scale(-2.5,2.5) rotate(-6)"><Pigeon t={t} stare /></g>
    {[[1330, 700, 1.5], [1780, 640, 1.9], [1800, 800, 1.2]].map(([x, y, k], i) => <path key={i} transform={`translate(${x},${y}) rotate(${i ? 24 : -24}) scale(${k * 0.9})`} d="M0,-22C14,0 17,8 17,16A17,17 0 1 1 -17,16C-17,8 -14,0 0,-22Z" fill="#9fe6ff" stroke={INK} strokeWidth={4} />)}
    <g fontFamily={FONT} fontWeight={800} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={34} strokeLinejoin="round" paintOrder="stroke">
      <text x={1500} y={200} fontSize={210} transform="rotate(3 1500 200)">{words[0]}</text>
      <text x={1520} y={410} fontSize={words[1].length > 5 ? 200 : 232} fill="#ffe23d" transform="rotate(3 1520 410)">{words[1]}</text></g>
  </svg></AbsoluteFill>;
};
