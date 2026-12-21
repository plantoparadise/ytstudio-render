// Plays a scene list (queue/<job>.json, kind "toon"): each beat = one spoken line + one camera shot.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Limb, Mood, Toon } from './Toon';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { PEOPLE, random } from './People';
import { INK, Pitchfork, Raft, Rod, Swimmer, World } from './World';

export type Actor = { who: 'hussly' | 'hero' | 'farmer' | 'person' | 'shark' | 'fish'; x: number; y: number; s?: number; mood?: Mood; act?: string; turn?: number; look?: [number, number]; tilt?: number; to?: [number, number]; at?: number; raft?: boolean; c?: string; mood2?: Mood; when?: number; name?: string };
export type ToonBeat = { say: string; dur: number; audio?: string; amp?: number[]; by?: string; cam: number[]; cast: Actor[]; night?: boolean; roof?: boolean; speed?: number; raft?: { x: number; y: number; s?: number; rope?: [number, number] }; eye?: boolean; day?: string; bubble?: { text: string; x: number; y: number; tail?: number }; shake?: boolean; sfx?: { n: string; at?: number; v?: number }[] };
export type ToonFilm = { beats: ToonBeat[]; music?: string };
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type Pose = { armL?: Limb; armR?: Limb; legL?: Limb; legR?: Limb; dy?: number; lean?: number; holdL?: React.ReactNode; holdR?: React.ReactNode };
const pose = (act: string, f: number): Pose => {
  const b = Math.sin(f / 15), q = Math.sin(f * 0.85), w = Math.sin(f * 0.42);
  switch (act) {
    case 'hips': return { armL: [38 + b, -34], armR: [16 + 2 * b, 8], lean: b * 0.6 };
    case 'cross': return { armL: [22, -72 + b], armR: [24, -80 - b], lean: b * 0.6 };
    case 'fish': return { armL: [38, -34], armR: [44 + b * 2, 82 + b * 3], holdR: <Rod f={f} />, lean: b * 0.6 };
    case 'fork': return { armL: [62 + b * 2, 150], armR: [16, 8 + b * 2], holdL: <Pitchfork />, lean: b };
    case 'panic': return { armL: [128 + 26 * q, 165 - 22 * q], armR: [128 - 26 * q, 165 + 22 * q], legL: [10 + 14 * q, 2], legR: [10 - 14 * q, 2], dy: -Math.abs(q) * 16, lean: q * 4 };
    case 'point': return { armL: [82 + 4 * q, 160], armR: [72 + 3 * w, 84 + 3 * w], lean: -7 + w, legL: [16, 4], legR: [12, -4] };
    case 'wave': return { armL: [16, 8], armR: [100, 160 + 22 * Math.sin(f * 0.35)], lean: b };
    case 'cheer': return { armL: [140, 165 + 8 * w], armR: [140, 165 - 8 * w], dy: -Math.abs(w) * 22 };
    case 'walk': return { armL: [18 * w + 8, 18 * w], armR: [18 * w + 8, 18 * w], legL: [-24 * w, -10 * w], legR: [-24 * w, -10 * w], dy: -Math.abs(w) * 8, lean: 3 };
    default: return { armL: [14 + 2 * b, 6], armR: [14 + 2 * b, 6], lean: b * 0.7 };
  }
};

const Bubble: React.FC<{ b: NonNullable<ToonBeat['bubble']>; f: number }> = ({ b, f }) => {
  const lines = b.text.split('\n'), w = Math.max(...lines.map((l) => l.length)) * 25 + 80, h = lines.length * 56 + 46, p = interpolate(f, [2, 9], [0.4, 1], { ...cl, easing: Easing.out(Easing.back(2.2)) }), t = b.tail ?? 0;
  if (f < 2) return null;
  return <g transform={`translate(${b.x},${b.y}) scale(${p})`}>
    <path d={`M${t - 24},${h / 2 - 8} L${t * 1.35},${h / 2 + 52} L${t + 26},${h / 2 - 8}`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill="#fff" stroke={INK} strokeWidth={6} /><path d={`M${t - 21},${h / 2 - 3} H${t + 23}`} stroke="#fff" strokeWidth={9} />
    {lines.map((l, i) => <text key={i} y={(i - (lines.length - 1) / 2) * 56 + 15} textAnchor="middle" fontFamily="Fredoka, 'Baloo 2', Arial" fontWeight={700} fontSize={45} fill={INK}>{l}</text>)}</g>;
};

const Shot: React.FC<{ b: ToonBeat; g: number }> = ({ b, g }) => {
  const f = useCurrentFrame(), t = g + f, e = interpolate(f, [0, b.dur], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const [x1, y1, z1, x2 = x1, y2 = y1, z2 = z1 * 1.05] = b.cam, z = z1 + (z2 - z1) * e;
  const sh = b.shake ? 7 * Math.exp(-f / 40) : 0, cx = x1 + (x2 - x1) * e + sh * Math.sin(f * 2.1), cy = y1 + (y2 - y1) * e + sh * Math.cos(f * 2.7);
  const actor = (a: Actor, i: number) => {
    const p = a.to ? interpolate(f, [a.at ?? 0, (a.at ?? 0) + 22], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.3)) }) : 0;
    const x = a.x + (a.to ? (a.to[0] - a.x) * p : 0), y = a.y + (a.to ? (a.to[1] - a.y) * p : 0);
    const bl = (t + i * 37) % 96, blink = bl < 6 ? 1 - Math.abs(bl - 3) / 3 : 0, talk = (b.by === a.who || (!!a.name && b.by === a.name)) ? b.amp?.[f] ?? 0 : 0;
    const mood = a.mood2 && f > (a.when ?? 0) * b.dur ? a.mood2 : a.mood ?? 'neutral', look = a.look ?? [0, 0];
    const lk: [number, number] = [look[0] + 0.08 * Math.sin(t / 23 + i), look[1]];
    if (a.who === 'shark' || a.who === 'fish') return <Swimmer key={i} kind={a.who} f={t} x={a.x} y={a.y} rise={a.at === undefined ? 0 : (1 - interpolate(f, [a.at, a.at + 16], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.5)) })) * 390} s={a.s ?? 1} mood={mood} look={lk} turn={a.turn ?? 0} talk={talk} blink={blink} night={b.night} c={a.c} />;
    const { dy = 0, ...ps } = pose(a.act ?? 'idle', t + i * 11);
    // a little pop when the face changes, and a nod while speaking
    const pop = a.mood2 ? 3 * Math.exp(-Math.abs(f - (a.when ?? 0) * b.dur) / 4) : 0;
    return <Toon key={i} who={a.who} fit={a.name ? PEOPLE[a.name] ?? random(Number(a.name)) : undefined} x={x} y={y + dy} s={a.s ?? 1.15} mood={mood} look={lk} turn={a.turn ?? 0} tilt={(a.tilt ?? 0) + 1.4 * Math.sin(t / 19 + i) + talk * 4 - pop} blink={blink} talk={talk} {...ps} />;
  };
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
      <World f={t} night={b.night} scroll={(b.speed ?? 0) * t} roof={b.roof} eye={b.eye ? interpolate(f, [18, 36], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 0} />
      {b.cast.filter((a) => !a.raft).map(actor)}
      {b.raft && <Raft f={t} {...b.raft} night={b.night}>{b.cast.filter((a) => a.raft).map(actor)}</Raft>}
    </g>
    <defs><radialGradient id="vg" r="0.75"><stop offset="0.6" stopOpacity={0} /><stop offset="1" stopColor="#120620" stopOpacity={0.5} /></radialGradient></defs><rect width={1920} height={1080} fill="url(#vg)" />
    {b.day && <g transform={`translate(64,${interpolate(f, [0, 9], [-90, 56], { ...cl, easing: Easing.out(Easing.back(1.6)) })})`}><rect width={b.day.length * 31 + 56} height={76} rx={14} fill={INK} /><text x={28} y={54} fontFamily="Fredoka, Arial" fontWeight={700} fontSize={48} fill="#fff" letterSpacing={3}>{b.day}</text></g>}
    {b.bubble && <Bubble b={b.bubble} f={f} />}
  </svg>
    {b.audio && <Audio src={staticFile(b.audio)} />}
    {b.sfx?.map((s, i) => <Sequence key={i} from={s.at ?? 0}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}
  </AbsoluteFill>;
};

export const toonLength = (b: ToonBeat[]) => Math.max(1, b.reduce((a, x) => a + x.dur, 0));
export const ToonPlayer: React.FC<ToonFilm> = ({ beats, music }) => {
  let at = 0;
  return <AbsoluteFill style={{ background: '#000' }}>
    {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Shot b={b} g={from} /></Sequence>; })}
    {music && <Audio src={staticFile(music)} volume={0.1} loop />}
  </AbsoluteFill>;
};
