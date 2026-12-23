// Plays a scene list (queue/<job>.json, kind "toon"): each beat = one spoken line + one camera shot.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Limb, Mood, Toon } from './Toon';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { Item, Place } from './Places';
import { PEOPLE, random } from './People';
import { INK, Pitchfork, Raft, Rod, Swimmer, World } from './World';

export type Actor = { who: 'hussly' | 'hero' | 'farmer' | 'person' | 'item' | 'shark' | 'fish'; x: number; y: number; s?: number; mood?: Mood; act?: string; turn?: number; look?: [number, number]; tilt?: number; to?: [number, number]; at?: number; raft?: boolean; c?: string; mood2?: Mood; when?: number; name?: string; text?: string; free?: boolean; top?: boolean; hold?: string; holdT?: string; rot?: number };
export type ToonBeat = { say: string; dur: number; audio?: string; amp?: number[]; by?: string; cam: number[]; cast: Actor[]; night?: boolean; roof?: boolean; speed?: number; raft?: { x: number; y: number; s?: number; rope?: [number, number] }; eye?: boolean; day?: string; bubble?: { text: string; x: number; y: number; tail?: number }; shake?: boolean; place?: string; freeze?: number; still?: number; vo?: number; thaw?: number; mute?: boolean; sfx?: { n: string; at?: number; v?: number }[] };
export type ToonFilm = { beats: ToonBeat[]; music?: string };
loadFont('normal', { weights: ['700'], subsets: ['latin'] });
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type Pose = { armL?: Limb; armR?: Limb; legL?: Limb; legR?: Limb; dy?: number; lean?: number; holdL?: React.ReactNode; holdR?: React.ReactNode };
export const pose = (act: string, f: number): Pose => {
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
    case 'snap': return { armL: [14, 6], armR: [58, 158 + 6 * Math.sin(f * 0.5)], lean: b * 0.6 };
    case 'holdout': return { armL: [14, 6], armR: [40, 96 + 2 * b], lean: b * 0.6 };
    case 'sit': return { armL: [16, -30], armR: [16, -30], legL: [70, 0], legR: [70, 0], dy: 62, lean: b * 0.6 };
    case 'lie': return { armL: [14, 6], armR: [14, 6], lean: 0 };
    case 'carry': return { armL: [40, 96], armR: [40, 96], legL: [-24 * w, -10 * w], legR: [-24 * w, -10 * w], dy: -Math.abs(w) * 8 };
    case 'sad': return { armL: [6, 2], armR: [6, 2], lean: 3 + b * 0.5 };
    case 'reach': return { armL: [14, 6], armR: [66, 88 + 2 * b], lean: 6 };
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

const Sound: React.FC<{ b: ToonBeat }> = ({ b }) => <>
    {b.audio && <Audio src={staticFile(b.audio)} />}
    {b.sfx?.map((s, i) => <Sequence key={i} from={s.at ?? 0}><Audio src={staticFile(`sfx/${s.n}.wav`)} volume={s.v ?? 0.2} /></Sequence>)}
</>;

// Vertical Shorts: the picture is a TW wide window of the same 1920x1080 world, so every shot is framed again.
const TW = 707, clampX = (x: number, z: number) => Math.max(TW / 2 / z, Math.min(1920 - TW / 2 / z, x));
export const tallCam = (b: ToonBeat): number[] => {
  const [x1, y1, z1, x2 = x1, y2 = y1, z2 = z1 * 1.05] = b.cam, zm = Math.max(z1, z2);
  if (zm > 1.45) return [clampX(x1, z1), y1, z1, clampX(x2, z2), y2, z2]; // medium, close and object shots are centred already
  const at = (a: Actor) => (a.to ? a.to[0] : a.x), seen = b.cast.filter((a) => !a.top && at(a) > 60 && at(a) < 1860), ppl = seen.filter((a) => a.who !== 'item');
  const main = ppl.find((a) => b.by && (a.who === b.by || a.name === b.by)) ?? ppl.find((a) => a.who === 'hero') ?? ppl[0] ?? seen[0];
  if (!main) return [x1, 540, 1, x2, 540, 1.05];
  const xs = (ppl.length ? seen : [main]).map(at), lo = Math.min(...xs) - 150, hi = Math.max(...xs) + 150, z = Math.max(1, Math.min(1.45, TW / (hi - lo))), m = at(main);
  const cy = (k: number) => Math.max(540, 1000 - 540 / k);
  if (hi - lo <= TW) return [clampX((lo + hi) / 2, z), cy(z), z, clampX((lo + hi) / 2, z * 1.05), cy(z * 1.05), z * 1.05];
  const far = m - lo > hi - m ? lo + TW / 2 : hi - TW / 2; // too wide for a phone: travel from the far side to the one who matters
  return [clampX(far, 1.02), 550, 1.02, clampX(m, 1.02), 550, 1.02];
};

const Shot: React.FC<{ b: ToonBeat; g: number; tall?: boolean }> = ({ b, g, tall }) => {
  const f = useCurrentFrame(), t = g + f, fz = b.freeze === undefined ? 1e9 : b.freeze * b.dur, th = b.thaw === undefined ? 1e9 : b.thaw * b.dur;
  const frozen = !!b.still || (f >= fz && f < th), wf = b.still ? b.still - 1 : f < fz ? f : f < th ? fz : fz + f - th, wt = b.still ? g - 1 : (b.freeze === 0 ? 0 : g) + wf; // world clock stops while the hero keeps moving
  const e = interpolate(f, [0, b.dur], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const [x1, y1, z1, x2 = x1, y2 = y1, z2 = z1 * 1.05] = tall ? tallCam(b) : b.cam, z = z1 + (z2 - z1) * e;
  const sh = b.shake ? 7 * Math.exp(-f / 40) : 0, cx = x1 + (x2 - x1) * e + sh * Math.sin(f * 2.1), cy = y1 + (y2 - y1) * e + sh * Math.cos(f * 2.7);
  const actor = (a: Actor, i: number, F = f, t = g + f) => {
    const f = F;
    const p = a.to ? interpolate(f, [a.at ?? 0, (a.at ?? 0) + 22], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.3)) }) : 0;
    const x = a.x + (a.to ? (a.to[0] - a.x) * p : 0), y = a.y + (a.to ? (a.to[1] - a.y) * p : 0);
    const bl = (t + i * 37) % 96, blink = bl < 6 ? 1 - Math.abs(bl - 3) / 3 : 0, talk = (b.by === a.who || (!!a.name && b.by === a.name)) ? b.amp?.[f] ?? 0 : 0;
    const mood = a.mood2 && f > (a.when ?? 0) * b.dur ? a.mood2 : a.mood ?? 'neutral', look = a.look ?? [0, 0];
    const lk: [number, number] = [look[0] + 0.08 * Math.sin(t / 23 + i), look[1]];
    if (a.who === 'item') return <g key={i} transform={`translate(${x},${y}) rotate(${a.rot ?? 0}) scale(${a.s ?? 1})`}><Item n={a.name!} f={t} lf={F} text={a.text} /></g>;
    if (a.who === 'shark' || a.who === 'fish') return <Swimmer key={i} kind={a.who} f={t} x={a.x} y={a.y} rise={a.at === undefined ? 0 : (1 - interpolate(f, [a.at, a.at + 16], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.5)) })) * 390} s={a.s ?? 1} mood={mood} look={lk} turn={a.turn ?? 0} talk={talk} blink={blink} night={b.night} c={a.c} />;
    const { dy = 0, ...ps } = pose(a.act ?? 'idle', t + i * 11);
    if (a.hold) ps.holdR = <g transform="scale(0.75)"><Item n={a.hold} f={t} text={a.holdT} /></g>;
    // a little pop when the face changes, and a nod while speaking
    const pop = a.mood2 ? 3 * Math.exp(-Math.abs(f - (a.when ?? 0) * b.dur) / 4) : 0;
    const doll = <Toon key={i} who={a.who} fit={a.name ? PEOPLE[a.name] ?? random(Number(a.name)) : undefined} x={x} y={y + dy} s={a.s ?? 1.15} mood={mood} look={lk} turn={a.turn ?? 0} tilt={(a.tilt ?? 0) + 1.4 * Math.sin(t / 19 + i) + talk * 4 - pop} blink={blink} talk={talk} {...ps} />;
    const S = a.s ?? 1.15; // in bed: only the part above the blanket exists
    return a.act === 'lie' ? <g key={i}><clipPath id={`lie${i}`}><rect x={x - 400} y={y - 800 * S} width={800} height={540 * S} /></clipPath><g clipPath={`url(#lie${i})`}>{doll}</g></g> : doll;
  };
  const cold = frozen ? { filter: 'saturate(0.18) brightness(0.86) sepia(0.25) hue-rotate(175deg)' } : undefined;
  const layer = (k: (a: Actor) => boolean, own: boolean) => b.cast.map((a, i) => [a, i] as const).filter(([a]) => k(a)).map(([a, i]) => own ? actor(a, i) : actor(a, i, wf, wt));
  const ring = [fz, th].filter((x) => f >= x && f < x + 16 && x > 0).map((x) => (f - x) / 16)[0];
  if (b.place) return <AbsoluteFill><svg viewBox={tall ? `${960 - TW / 2} 0 ${TW} 1080` : '0 0 1920 1080'} width="100%" height="100%">
    <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
      <g style={cold}><Place name={b.place} f={wt} night={b.night} />{layer((a) => !a.free && !a.top, false)}</g>
      {layer((a) => !!a.free, true)}
      <g style={cold}>{layer((a) => !!a.top, false)}</g>
    </g>
    <defs><radialGradient id="vg" r="0.75"><stop offset="0.6" stopOpacity={0} /><stop offset="1" stopColor={frozen ? '#06122e' : '#120620'} stopOpacity={frozen ? 0.62 : 0.42} /></radialGradient></defs><rect width={1920} height={1080} fill="url(#vg)" />
    {ring !== undefined && <circle cx={960} cy={540} r={60 + ring * 1200} fill="none" stroke="#fff" strokeWidth={70 * (1 - ring)} opacity={0.7 * (1 - ring)} />}
    {b.day && <g transform={`translate(${tall ? 960 - TW / 2 + 30 : 56},${tall ? 30 : 52})`}><rect width={b.day.length * 25 + 48} height={62} rx={12} fill={INK} /><text x={24} y={44} fontFamily="Fredoka, Arial" fontWeight={700} fontSize={38} fill="#fff" letterSpacing={2}>{b.day}</text></g>}
  </svg><Sound b={b} /></AbsoluteFill>;
  return <AbsoluteFill><svg viewBox="0 0 1920 1080">
    <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
      <World f={t} night={b.night} scroll={(b.speed ?? 0) * t} roof={b.roof} eye={b.eye ? interpolate(f, [18, 36], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 0} />
      {b.cast.filter((a) => !a.raft).map((a, i) => actor(a, i))}
      {b.raft && <Raft f={t} {...b.raft} night={b.night}>{b.cast.filter((a) => a.raft).map((a, i) => actor(a, i))}</Raft>}
    </g>
    <defs><radialGradient id="vg" r="0.75"><stop offset="0.6" stopOpacity={0} /><stop offset="1" stopColor="#120620" stopOpacity={0.5} /></radialGradient></defs><rect width={1920} height={1080} fill="url(#vg)" />
    {b.day && <g transform={`translate(64,${interpolate(f, [0, 9], [-90, 56], { ...cl, easing: Easing.out(Easing.back(1.6)) })})`}><rect width={b.day.length * 31 + 56} height={76} rx={14} fill={INK} /><text x={28} y={54} fontFamily="Fredoka, Arial" fontWeight={700} fontSize={48} fill="#fff" letterSpacing={3}>{b.day}</text></g>}
    {b.bubble && <Bubble b={b.bubble} f={f} />}
  </svg>
    <Sound b={b} />
  </AbsoluteFill>;
};

export const toonLength = (b: ToonBeat[]) => Math.max(1, b.reduce((a, x) => a + x.dur, 0));
export const ToonPlayer: React.FC<ToonFilm> = ({ beats, music }) => {
  let at = 0;
  // the music dies while time is stopped (beats with mute)
  const quiet: number[] = []; beats.forEach((b) => { for (let k = 0; k < b.dur; k++) quiet.push(b.mute ? 0 : 1); });
  const vol = (f: number) => { let a = 0; for (let k = -12; k <= 12; k++) a += quiet[Math.max(0, Math.min(quiet.length - 1, f + k))]; return 0.1 * a / 25; };
  return <AbsoluteFill style={{ background: '#000' }}>
    {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Shot b={b} g={from} /></Sequence>; })}
    {music && <Audio src={staticFile(music)} volume={vol} loop loopVolumeCurveBehavior="extend" />}
  </AbsoluteFill>;
};

// Related Short of a long video: hook on top, the best scenes framed for a phone, word captions, subscribe button at the end.
const Caption: React.FC<{ b: ToonBeat }> = ({ b }) => {
  const f = useCurrentFrame(), words = b.say.split(' '), parts: string[] = [];
  words.forEach((w) => { const l = parts.length - 1; if (l >= 0 && (parts[l] + ' ' + w).length <= 17 && !/[.!?,]$/.test(parts[l])) parts[l] += ' ' + w; else parts.push(w); });
  const total = parts.reduce((a, p) => a + p.length + 2, 0), end = b.vo ?? b.dur; let at = 0, k = parts.length - 1, from = 0;
  for (let i = 0; i < parts.length; i++) { const n = at + ((parts[i].length + 2) / total) * end; if (f < n || i === parts.length - 1) { k = i; from = at; break; } at = n; }
  const p = interpolate(f - from, [0, 5], [0.82, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  return <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}><text transform={`translate(540,1510) scale(${p})`} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={92} fill={b.by ? '#ffee1f' : '#fff'} stroke="#000" strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">{parts[k]}</text></svg>;
};
export const ToonShort: React.FC<ToonFilm & { hook?: string }> = ({ beats, music, hook = '' }) => {
  let at = 0; const rows: string[] = [];
  hook.split(' ').forEach((w) => { const l = rows.length - 1; if (l >= 0 && (rows[l] + ' ' + w).length <= 22) rows[l] += ' ' + w; else rows.push(w); });
  const quiet = beats.flatMap((b) => Array(b.dur).fill(b.mute ? 0.25 : 1)) as number[];
  return <AbsoluteFill style={{ background: '#15131f' }}>
    <div style={{ position: 'absolute', left: 0, top: 270, width: 1080, height: 1650, overflow: 'hidden' }}>
      {beats.map((b, i) => { const from = at; at += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Shot b={b} g={from} tall /></Sequence>; })}
    </div>
    {(() => { let t = 0; return beats.map((b, i) => { const from = t; t += b.dur; return <Sequence key={i} from={from} durationInFrames={b.dur}><Caption b={b} />{b.still && <Subscribe />}</Sequence>; }); })()}
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>{rows.map((r, i) => <text key={i} x={540} y={(rows.length > 1 ? 128 : 170) + i * 88} textAnchor="middle" fontFamily="Fredoka, Arial" fontWeight={700} fontSize={78} fill={i ? '#ffee1f' : '#fff'}>{r}</text>)}</svg>
    {music && <Audio src={staticFile(music)} volume={(f) => 0.1 * (quiet[f] ?? 1)} loop loopVolumeCurveBehavior="extend" />}
  </AbsoluteFill>;
};
const Subscribe: React.FC = () => { const f = useCurrentFrame(); return <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}><g transform="translate(540,1300) scale(1.5)"><Item n="subscribe" f={f} lf={f} /></g></svg>; };
