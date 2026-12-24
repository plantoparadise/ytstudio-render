// Gary: one T. rex rig, morphing through four ages (0 hatchling, 1 about two years, 2 teenager, 3 adult).
// Local units: hip height = 100, hip joint at (0,0), ground at y = +100, facing right.
import React from 'react';
import { mix } from '../../atlas/Atlas';

export const INK = '#241716';
export type P = [number, number];
const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Smooth closed path through points (Catmull-Rom). */
export const smooth = (pts: P[], closed = true) => {
  const n = pts.length, at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d + (closed ? 'Z' : '');
};
/** Tapered limb from a (radius ra) to b (radius rb) with round ends. */
export const limb = (a: P, b: P, ra: number, rb: number, belly = 0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, rm = (ra + rb) / 2 + belly;
  return `M${a[0] + nx * ra},${a[1] + ny * ra}Q${mx + nx * rm},${my + ny * rm} ${b[0] + nx * rb},${b[1] + ny * rb}A${rb},${rb} 0 0 0 ${b[0] - nx * rb},${b[1] - ny * rb}Q${mx - nx * rm},${my - ny * rm} ${a[0] - nx * ra},${a[1] - ny * ra}A${ra},${ra} 0 0 0 ${a[0] + nx * ra},${a[1] + ny * ra}Z`;
};

type Age = {
  spine: P[]; up: number[]; dn: number[]; skull: P[]; jaw: P[]; hk: number; leg: [number, number, number]; thigh: number; arm: number; eye: number; fuzz: number; stripe: number;
  back: string; mid: string; belly: string; dark: string; stride: number;
};
const AGES: Age[] = [
  { // hatchling: all head, eyes and fluff
    spine: [[-92, -34], [-72, -24], [-50, -15], [-27, -9], [0, -8], [18, -14], [31, -28], [37, -45], [40, -60]],
    up: [1, 6, 12, 21, 28, 29, 24, 19, 18], dn: [1, 5, 10, 18, 30, 35, 29, 19, 17],
    skull: [[0, 2], [-20, -20], [-18, -48], [4, -64], [28, -62], [46, -44], [58, -34], [72, -25], [77, -12], [70, 0], [42, 3], [18, 6]],
    jaw: [[-2, 0], [18, 6], [42, 4], [66, 2], [66, 10], [52, 19], [32, 24], [8, 22], [-12, 8]],
    hk: 0.98, leg: [38, 46, 34], thigh: 17, arm: 1.35, eye: 17, fuzz: 1, stripe: 0.35, back: '#8a5a2b', mid: '#d99a3d', belly: '#ffe3a1', dark: '#5d3a1c', stride: 56,
  },
  { // about two: leggy, long snout
    spine: [[-150, -26], [-115, -20], [-80, -13], [-42, -10], [0, -8], [30, -14], [55, -26], [70, -46], [80, -64]],
    up: [1, 5, 10, 17, 23, 24, 21, 13, 12], dn: [1, 4, 8, 14, 21, 28, 25, 15, 12],
    skull: [[0, 0], [-14, -16], [-8, -34], [12, -41], [28, -38], [52, -27], [74, -23], [94, -17], [101, -7], [94, 2], [52, 4], [22, 6]],
    jaw: [[-2, 0], [22, 6], [52, 5], [90, 3], [90, 10], [72, 17], [40, 21], [8, 20], [-11, 8]],
    hk: 0.55, leg: [42, 52, 36], thigh: 17, arm: 1.15, eye: 9.5, fuzz: 0.55, stripe: 0.75, back: '#6f4526', mid: '#b96f35', belly: '#f1cf93', dark: '#44261a', stride: 74,
  },
  { // teenager: bulking up
    spine: [[-172, -28], [-132, -21], [-90, -13], [-47, -10], [0, -8], [33, -13], [62, -24], [80, -44], [94, -62]],
    up: [1, 6, 13, 21, 29, 30, 27, 18, 16], dn: [1, 5, 10, 17, 26, 35, 32, 20, 16],
    skull: [[0, 0], [-15, -19], [-8, -39], [14, -46], [30, -42], [54, -33], [76, -31], [96, -23], [103, -8], [96, 3], [52, 5], [22, 7]],
    jaw: [[-2, 0], [22, 7], [52, 6], [92, 4], [92, 14], [75, 23], [40, 28], [6, 26], [-13, 8]],
    hk: 0.6, leg: [46, 48, 32], thigh: 21, arm: 0.95, eye: 8.2, fuzz: 0.18, stripe: 1, back: '#4e3b27', mid: '#8f5a30', belly: '#e0bd86', dark: '#2f2015', stride: 72,
  },
  { // adult: a building with teeth
    spine: [[-188, -30], [-145, -22], [-98, -14], [-52, -11], [0, -9], [36, -13], [66, -23], [84, -42], [97, -60]],
    up: [1.5, 8, 16, 27, 37, 39, 36, 26, 23], dn: [1.5, 6, 12, 22, 31, 43, 42, 29, 23],
    skull: [[0, 0], [-18, -23], [-9, -46], [15, -53], [32, -48], [55, -40], [76, -39], [96, -30], [105, -10], [98, 4], [52, 6], [22, 8]],
    jaw: [[-2, 0], [22, 8], [52, 7], [94, 5], [94, 18], [76, 29], [40, 35], [4, 32], [-15, 9]],
    hk: 0.68, leg: [50, 46, 29], thigh: 27, arm: 0.85, eye: 7.4, fuzz: 0.07, stripe: 0.85, back: '#3c3323', mid: '#75512f', belly: '#d2b07c', dark: '#231b12', stride: 66,
  },
];
const blend = (a: number): Age => {
  const i = Math.max(0, Math.min(2, Math.floor(a))), k = Math.max(0, Math.min(1, a - i)), A = AGES[i], B = AGES[i + 1];
  const n = (x: number, y: number) => lerp(x, y, k), nn = (x: number[], y: number[]) => x.map((v, j) => n(v, y[j])), pp = (x: P[], y: P[]) => x.map((v, j) => [n(v[0], y[j][0]), n(v[1], y[j][1])] as P);
  return {
    spine: pp(A.spine, B.spine), up: nn(A.up, B.up), dn: nn(A.dn, B.dn), skull: pp(A.skull, B.skull), jaw: pp(A.jaw, B.jaw), hk: n(A.hk, B.hk), leg: nn(A.leg, B.leg) as Age['leg'], thigh: n(A.thigh, B.thigh), arm: n(A.arm, B.arm), eye: n(A.eye, B.eye), fuzz: n(A.fuzz, B.fuzz), stripe: n(A.stripe, B.stripe),
    back: mix(A.back, B.back, k), mid: mix(A.mid, B.mid, k), belly: mix(A.belly, B.belly, k), dark: mix(A.dark, B.dark, k), stride: n(A.stride, B.stride),
  };
};

export type Eye = 'calm' | 'happy' | 'angry' | 'sad' | 'shut' | 'wide' | 'sly';
export type RexProps = {
  age: number; t: number; uid: string; pose?: 'stand' | 'walk' | 'lie' | 'sleep';
  walk?: number; /** walk cycles done */
  open?: number; head?: number; neck?: number; eye?: Eye; look?: P; sick?: number; breathe?: number; px?: number; shake?: number;
  inMouth?: React.ReactNode; /** drawn between the far and near jaw, in head coordinates */
};

/** Head alone, in skull coordinates (jaw hinge at 0,0; snout about 100 long). */
export const Head: React.FC<{ A: Age; open: number; eye: Eye; look: P; t: number; uid: string; sick: number; px: number; inMouth?: React.ReactNode; outlineOnly?: boolean }> = ({ A, open, eye, look, t, uid, sick, px, inMouth }) => {
  const rot = open * 42, c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180), R = (p: P): P => [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  const up = smooth(A.skull), lo = smooth(A.jaw), tip = A.skull[9][0];
  const teeth = (row: P[], dir: number, len: number, n: number, k: string) => Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n, x = lerp(row[0][0], row[1][0], u), y = lerp(row[0][1], row[1][1], u), h = len * (0.55 + 0.45 * Math.sin(u * 2.6 + (i % 2) * 0.9)) * (i % 2 ? 0.8 : 1.15);
    return <path key={k + i} d={`M${x - 3.6},${y - dir * 1.5}Q${x - 1},${y + dir * h * 0.7} ${x - 2.5},${y + dir * h}Q${x + 3},${y + dir * h * 0.5} ${x + 3.6},${y - dir * 1.5}Z`} fill="#fff5da" stroke={INK} strokeWidth={1.3 * px} strokeLinejoin="round" />;
  });
  const showTeeth = open > 0.07, tl = lerp(5, 13, 1 - A.fuzz);
  const ex = A.skull[3][0] + 6, ey = A.skull[3][1] + A.eye + 7, r = A.eye, blink = (t % 97) < 5 ? 1 : 0;
  const lid = eye === 'shut' ? 1 : blink ? 1 : eye === 'sad' ? 0.45 : eye === 'angry' ? 0.38 : eye === 'sly' ? 0.45 : eye === 'happy' ? 0.1 : eye === 'wide' ? 0 : 0.2;
  const skin = sick ? mix(A.mid, '#9a9a78', sick * 0.55) : A.mid, back = sick ? mix(A.back, '#6d6d55', sick * 0.5) : A.back;
  return <g>
    <linearGradient id={`h${uid}`} x1="0" y1={A.skull[3][1]} x2="0" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={back} /><stop offset="0.5" stopColor={skin} /><stop offset="1" stopColor={mix(A.belly, A.mid, 0.45)} /></linearGradient>
    {/* inside of the mouth */}
    {open > 0.02 && <g>
      <path d={`M0,0L${tip},3L${R([tip - 4, 4])[0]},${R([tip - 4, 4])[1]}L${R([-4, 8])[0]},${R([-4, 8])[1]}Z`} fill="#4a0f1c" stroke={INK} strokeWidth={3 * px} strokeLinejoin="round" />
      <g transform={`rotate(${rot})`}><path d={`M8,6Q${tip * 0.45},${-6 - 3 * Math.sin(t / 7)} ${tip * 0.74},3Q${tip * 0.45},12 8,10Z`} fill="#e0707c" stroke={INK} strokeWidth={1.6 * px} /></g>
      {sick > 0 && [[30, 2, 6], [52, 6, 4.5], [16, 10, 5]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y + open * 10 * (i + 1) * 0.5} r={rr * sick} fill="#f2e27a" stroke="#a58f2a" strokeWidth={1.4 * px} />)}
    </g>}
    <g transform={`rotate(${rot})`}>
      {showTeeth && teeth([[16, 7], [A.jaw[3][0] - 3, 4]], -1, tl * 0.75, 10, 'l')}
      <path d={lo} fill={`url(#h${uid})`} stroke={INK} strokeWidth={4 * px} strokeLinejoin="round" />
      <path d={`M10,${A.jaw[6][1] * 0.62}Q${tip * 0.5},${A.jaw[6][1] * 0.75} ${tip * 0.86},${A.jaw[4][1] * 0.8}`} fill="none" stroke={A.dark} strokeWidth={2 * px} opacity={0.4} strokeLinecap="round" />
    </g>
    {inMouth}
    {showTeeth && teeth([[18, 5], [tip - 3, 2]], 1, tl, 11, 'u')}
    <path d={up} fill={`url(#h${uid})`} stroke={INK} strokeWidth={4 * px} strokeLinejoin="round" />
    {/* lips and jaw muscle */}
    <path d={`M${A.skull[9][0] - 2},${A.skull[9][1] - 2}Q${tip * 0.55},3 14,5Q4,4 -2,-3`} fill="none" stroke={A.dark} strokeWidth={2.6 * px} strokeLinecap="round" opacity={0.75} />
    <path d={`M-6,-4Q-12,-18 2,-27`} fill="none" stroke={A.dark} strokeWidth={2.4 * px} opacity={0.5} strokeLinecap="round" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={A.skull[5][0] - 8 + ((i * 29) % 47)} cy={A.skull[5][1] + 7 + ((i * 17) % 19)} r={1.1 + (i % 3) * 0.5} fill={A.dark} opacity={0.32} />)}
    <path d={`M${A.skull[6][0] - 10},${A.skull[6][1] + 3}l5,-3.5l5,3M${A.skull[5][0] - 10},${A.skull[5][1] + 3}l5,-3.5l5,3`} fill="none" stroke={A.dark} strokeWidth={2 * px} opacity={0.6} />
    <path transform={`translate(${A.skull[8][0] - 9},${A.skull[8][1] - 3})`} d="M-4,0Q0,-5 5,-1Q1,2 -4,0Z" fill={INK} />
    {/* eye */}
    <g transform={`translate(${ex},${ey})`}>
      <ellipse rx={r * 1.45} ry={r * 1.3} fill={A.dark} opacity={0.35} />
      <clipPath id={`ec${uid}`}><ellipse rx={r} ry={r * 0.95} /></clipPath>
      <ellipse rx={r} ry={r * 0.95} fill={sick > 0.5 ? '#d9cf9a' : '#ffc43d'} stroke={INK} strokeWidth={2.6 * px} />
      <g clipPath={`url(#ec${uid})`}>
        <ellipse cx={look[0] * r * 0.4} cy={look[1] * r * 0.35} rx={eye === 'wide' || eye === 'happy' || A.fuzz > 0.8 ? r * 0.58 : r * 0.26} ry={r * 0.66} fill={INK} />
        <circle cx={look[0] * r * 0.4 - r * 0.25} cy={look[1] * r * 0.35 - r * 0.3} r={r * 0.22} fill="#fff" />
        <rect x={-r - 2} y={-r - 2} width={r * 2 + 4} height={(r * 2) * lid + 2} fill={skin} stroke={INK} strokeWidth={2.4 * px} transform={eye === 'angry' ? 'rotate(14)' : eye === 'sad' ? 'rotate(-14)' : ''} />
      </g>
      {lid >= 1 && <path d={`M${-r * 0.95},0Q0,${r * 0.7} ${r * 0.95},0`} fill="none" stroke={INK} strokeWidth={3 * px} strokeLinecap="round" />}
      <path d={eye === 'angry' ? `M${-r * 1.4},${-r * 1.35}L${r * 1.3},${-r * 0.65}` : eye === 'sad' ? `M${-r * 1.4},${-r * 0.8}Q0,${-r * 1.6} ${r * 1.3},${-r * 1.25}` : `M${-r * 1.35},${-r * 0.95}Q0,${-r * 1.75} ${r * 1.35},${-r * 0.95}`} fill="none" stroke={back} strokeWidth={r * 0.55} strokeLinecap="round" />
    </g>
    {A.fuzz > 0.25 && Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = A.skull[1], b = A.skull[4], x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * 3) * 6 * A.fuzz; return <path key={i} d={`M${x},${y + 4}q${-6 * A.fuzz},${-9 * A.fuzz} ${-11 * A.fuzz + Math.sin(t / 9 + i) * 1.5},${-10 * A.fuzz}`} fill="none" stroke={i % 2 ? A.mid : A.back} strokeWidth={3.4} strokeLinecap="round" />; })}
  </g>;
};

/** IK for the two upper leg bones: knee bends forward. */
const knee = (h: P, a: P, l1: number, l2: number): P => {
  const dx = a[0] - h[0], dy = a[1] - h[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5), base = Math.atan2(dy, dx), th = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [h[0] + Math.cos(base - th) * l1, h[1] + Math.sin(base - th) * l1];
};

const Leg: React.FC<{ A: Age; phase: number | null; far?: boolean; lie: number; px: number; fill: string; hipY: number }> = ({ A, phase, far, lie, px, fill, hipY }) => {
  const hip: P = [far ? 12 : -2, (far ? -4 : 0) + hipY];
  let fx = far ? 24 : -8, fy = 98 - (far ? 5 : 0), curl = 0;
  if (phase !== null) {
    const p = ((phase % 1) + 1) % 1, S = A.stride;
    if (p < 0.6) fx = (far ? 8 : -2) + S * (0.5 - p / 0.6);
    else { const u = (p - 0.6) / 0.4, e = u * u * (3 - 2 * u); fx = (far ? 8 : -2) + S * (e - 0.5); fy -= Math.sin(u * Math.PI) * 24; curl = Math.sin(u * Math.PI) * 40; }
  }
  if (lie) { fx = lerp(fx, (far ? 46 : 26), lie); }
  const meta = A.leg[2], ankle: P = [lerp(fx - 11 - curl * 0.2, fx - meta, lie), lerp(fy - meta * 0.95 - 3, fy - 4, lie)];
  const k = knee(hip, ankle, A.leg[0], A.leg[1]), th = A.thigh, F = th / 22;
  const thighD = limb([hip[0] - 3, hip[1] - 4], k, th, th * 0.42, th * 0.14), shinD = limb(k, ankle, th * 0.45, th * 0.24, 1), metaD = limb(ankle, [fx, fy - 3], th * 0.24, th * 0.23);
  const toes = [limb([fx, fy - 3], [fx + 19 * F + 3, fy + 0.5 - curl * -0.15], 6 * F + 1, 2.6 * F), limb([fx, fy - 4], [fx + 13 * F, fy - 3], 5 * F + 1, 2.4 * F), limb([fx, fy - 3], [fx - 7 * F, fy - 1], 4 * F, 1.8 * F)];
  const all = [shinD, metaD, ...toes, thighD];
  return <g>
    <g stroke={INK} strokeWidth={8 * px} fill={INK} strokeLinejoin="round">{all.map((d, i) => <path key={i} d={d} />)}</g>
    <g fill={fill}>{all.map((d, i) => <path key={i} d={d} />)}</g>
    {[[fx + 19 * F + 3, fy + 0.5 + curl * 0.15], [fx + 13 * F, fy - 3]].map(([x, y], i) => <path key={i} d={`M${x - 2},${y - 3 * F}Q${x + 9 * F},${y - 3 * F} ${x + 8 * F},${y + 4 * F}Q${x + 4 * F},${y} ${x - 2},${y + 2.4 * F}Z`} fill="#2b1d16" />)}
    <path d={`M${k[0] - 4},${k[1] - 2}q${-th * 0.6},${-th * 0.2} ${-th * 0.9},${-th * 1.0}`} fill="none" stroke={A.dark} strokeWidth={2.4 * px} opacity={0.45} strokeLinecap="round" />
    {[0.3, 0.55, 0.8].map((u) => <path key={u} d={`M${lerp(ankle[0], fx, u) - th * 0.2},${lerp(ankle[1], fy - 3, u)}l${th * 0.4},1.5`} stroke={A.dark} strokeWidth={1.8 * px} opacity={0.5} />)}
  </g>;
};

const Arm: React.FC<{ A: Age; at: P; t: number; far?: boolean; px: number; fill: string }> = ({ A, at, t, far, px, fill }) => {
  const k = A.arm, w = Math.sin(t / 11 + (far ? 2 : 0)) * 2.5, e: P = [at[0] + 3 * k, at[1] + 17 * k], h: P = [e[0] + 17 * k, e[1] + 3 * k + w];
  const parts = [limb(at, e, 7.5 * k, 5 * k), limb(e, h, 5 * k, 3.4 * k), limb(h, [h[0] + 9 * k, h[1] + 2 * k + w * 0.6], 2.6 * k, 1 * k), limb(h, [h[0] + 5 * k, h[1] + 8 * k + w * 0.3], 2.6 * k, 1 * k)];
  return <g transform={far ? 'translate(10,-3)' : ''}><g stroke={INK} strokeWidth={7 * px} fill={INK} strokeLinejoin="round">{parts.map((d, i) => <path key={i} d={d} />)}</g><g fill={fill}>{parts.map((d, i) => <path key={i} d={d} />)}</g></g>;
};

/** Screen position (local units) of the head hinge, for placing things near the face. */
export const rexHead = (age: number, pose: RexProps['pose'] = 'stand', neck = 0, head = 0) => {
  const A = blend(age), lie = pose === 'lie' || pose === 'sleep' ? 1 : 0, last = A.spine[8], pivot = A.spine[5], a = (-neck * Math.PI) / 180;
  const x = pivot[0] + (last[0] - pivot[0]) * Math.cos(a) - (last[1] - pivot[1]) * Math.sin(a), y = pivot[1] + (last[0] - pivot[0]) * Math.sin(a) + (last[1] - pivot[1]) * Math.cos(a) + lie * (100 - A.leg[2] * 0.4 - 56);
  return { x: x + 4, y: y + 6, k: A.hk, A };
};

export const Rex: React.FC<RexProps> = ({ age, t, uid, pose = 'stand', walk, open = 0, head = 0, neck = 0, eye = 'calm', look = [0.3, 0], sick = 0, breathe = 1, px = 1, shake = 0, inMouth }) => {
  const A = blend(age), lie = pose === 'lie' || pose === 'sleep' ? 1 : 0, walking = pose === 'walk', ph = walking ? walk ?? t / 34 : null;
  const br = Math.sin(t / (A.fuzz > 0.8 ? 7 : 17)) * 0.045 * breathe, bob = walking ? -Math.abs(Math.sin(((ph as number) - 0.1) * TAU)) * 3.5 + 1.5 : br * 12;
  const hipY = bob + lie * (100 - A.leg[2] * 0.4 - 56);
  const a = (-neck * Math.PI) / 180, pivot = A.spine[5];
  const spine: P[] = A.spine.map((p, i) => {
    let [x, y] = p;
    if (i < 4) { const w = (4 - i) / 4; y += Math.sin(t / 19 - i * 0.7) * 7 * w + (walking ? Math.sin((ph as number) * TAU * 2 + i) * 4 * w : 0) + lie * w * w * 46; }
    if (i > 5) { const w = i === 6 ? 0.45 : i === 7 ? 0.8 : 1, aa = a * w; const dx = x - pivot[0], dy = y - pivot[1]; x = pivot[0] + dx * Math.cos(aa) - dy * Math.sin(aa); y = pivot[1] + dx * Math.sin(aa) + dy * Math.cos(aa) + (walking ? Math.sin((ph as number) * TAU * 2 + 1) * 2.5 : br * 8); }
    return [x, y + hipY];
  });
  const norm = (i: number): P => { const p = spine[Math.max(0, i - 1)], q = spine[Math.min(8, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
  const top: P[] = spine.map((p, i) => { const n = norm(i); return [p[0] + n[0] * A.up[i], p[1] + n[1] * A.up[i]]; });
  const bot: P[] = spine.map((p, i) => { const n = norm(i), r = A.dn[i] * (i === 5 || i === 6 ? 1 + br : 1); return [p[0] - n[0] * r, p[1] - n[1] * r]; });
  const bodyD = smooth([...top, ...bot.slice(1).reverse()]);
  const skin = sick ? mix(A.mid, '#9a9a78', sick * 0.55) : A.mid, back = sick ? mix(A.back, '#6d6d55', sick * 0.5) : A.back;
  const hx = spine[8][0] + 4, hy = spine[8][1] + 6, hr = head + Math.sin(t / 31) * 2.5 - (walking ? Math.sin((ph as number) * TAU * 2) * 2 : 0) + shake * Math.sin(t * 1.7) * 6 - neck * 0.15;
  const headT = `translate(${hx},${hy}) rotate(${hr}) scale(${A.hk}) translate(-2,4)`;
  const farFill = mix(back, INK, 0.28);
  const shoulder: P = [spine[6][0] + 8, spine[6][1] + A.dn[6] * 0.45];
  return <g>
    <linearGradient id={`b${uid}`} x1="0" y1={hipY - 50} x2="0" y2={hipY + 34} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={back} /><stop offset="0.5" stopColor={skin} /><stop offset="0.95" stopColor={A.belly} /></linearGradient>
    <linearGradient id={`l${uid}`} x1="0" y1={hipY - 20} x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={skin} /><stop offset="0.6" stopColor={mix(skin, back, 0.4)} /><stop offset="1" stopColor={mix(skin, back, 0.7)} /></linearGradient>
    <clipPath id={`bc${uid}`}><path d={bodyD} /></clipPath>
    <Leg A={A} phase={ph === null ? null : ph + 0.5} far lie={lie} px={px} fill={farFill} hipY={hipY} />
    <Arm A={A} at={shoulder} t={t} far px={px} fill={farFill} />
    <path d={bodyD} fill={INK} stroke={INK} strokeWidth={8 * px} strokeLinejoin="round" />
    <path d={bodyD} fill={`url(#b${uid})`} />
    <g clipPath={`url(#bc${uid})`}>
      {Array.from({ length: 11 }, (_, i) => { const u = i / 10, k = u * 7, j = Math.floor(Math.min(6.99, k)), f = k - j, x = lerp(top[j][0], top[j + 1][0], f), y = lerp(top[j][1], top[j + 1][1], f), r = lerp(A.up[j], A.up[j + 1], f);
        return <path key={i} d={`M${x - r * 0.28},${y - 6}Q${x + r * 0.05},${y + r * 0.55} ${x - r * 0.22},${y + r * 1.05}Q${x + r * 0.5},${y + r * 0.45} ${x + r * 0.3},${y - 6}Z`} fill={A.dark} opacity={0.42 * A.stripe} />; })}
      <path d={smooth(bot.slice(2, 9).map((p) => [p[0], p[1] - 6] as P), false)} fill="none" stroke={A.belly} strokeWidth={15} strokeLinecap="round" opacity={0.5} />
      {[5, 6].map((j) => [0, 1, 2].map((k) => <path key={`${j}${k}`} d={`M${spine[j][0] - 8 + k * 11},${spine[j][1] + A.dn[j] * 0.35}q3,${A.dn[j] * 0.3} -1,${A.dn[j] * 0.62}`} fill="none" stroke={A.dark} strokeWidth={1.6 * px} opacity={0.2} />))}
      <path d={smooth(top.map((p) => [p[0], p[1] + 6] as P), false)} fill="none" stroke="#ffe9c4" strokeWidth={4} opacity={0.3} />
    </g>
    {/* feathers: a coat on the chick, a ridge later */}
    {A.fuzz > 0.04 && (() => {
      const chick = A.fuzz > 0.75, n = chick ? 70 : 44, out: React.ReactNode[] = [], L = 3 + 11 * A.fuzz, rnd = (i: number) => { const v = Math.sin(i * 91.7) * 4375.5; return v - Math.floor(v); };
      const hi = mix(A.mid, A.belly, 0.45), cols = chick ? [hi, A.mid, A.belly] : [A.dark, A.back, mix(A.back, A.mid, 0.6)];
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 7.9 + 0.05, j = Math.floor(u), f = u - j, x = lerp(top[j][0], top[j + 1][0], f), y = lerp(top[j][1], top[j + 1][1], f), w = Math.sin(t / 8 + i * 1.3) * 1.6, l = L * (0.6 + rnd(i) * 0.8);
        out.push(<path key={i} d={`M${x + 2},${y + 5}q${-l * 0.3},${-l * 0.7} ${-l * (0.8 + rnd(i + 7) * 0.5) + w},${-l * (0.35 + rnd(i + 3) * 0.5)}`} fill="none" stroke={cols[i % 3]} strokeWidth={1.4 + 1.6 * A.fuzz + rnd(i + 1)} strokeLinecap="round" />);
        if (chick && j > 1 && i % 2 === 0) { const bx = lerp(bot[j][0], bot[j + 1][0], f), by = lerp(bot[j][1], bot[j + 1][1], f); out.push(<path key={`b${i}`} d={`M${bx},${by - 4}q${-2},${6} ${-6 - rnd(i) * 4 + w},${6 + rnd(i + 5) * 5}`} fill="none" stroke={A.belly} strokeWidth={2.6} strokeLinecap="round" />); }
      }
      if (chick) for (let i = 0; i < 70; i++) { const j = 2 + Math.floor(rnd(i) * 5.99), f = rnd(i + 11), v = 0.12 + rnd(i + 23) * 0.76, x = lerp(lerp(top[j][0], top[j + 1][0], f), lerp(bot[j][0], bot[j + 1][0], f), v), y = lerp(lerp(top[j][1], top[j + 1][1], f), lerp(bot[j][1], bot[j + 1][1], f), v);
        out.push(<path key={`m${i}`} d={`M${x},${y}q-3,0 -${5 + rnd(i + 2) * 4},${2 + rnd(i + 4) * 3}`} fill="none" stroke={[hi, A.back, A.belly][i % 3]} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />); }
      return out;
    })()}
    <Leg A={A} phase={ph} lie={lie} px={px} fill={`url(#l${uid})`} hipY={hipY} />
    <g transform={headT}><Head A={A} open={open} eye={pose === 'sleep' ? 'shut' : eye} look={look} t={t} uid={uid} sick={sick} px={px / A.hk} inMouth={inMouth} /></g>
    <Arm A={A} at={[shoulder[0] - 4, shoulder[1] + 2]} t={t} px={px} fill={`url(#l${uid})`} />
  </g>;
};
export const rexAge = blend;
