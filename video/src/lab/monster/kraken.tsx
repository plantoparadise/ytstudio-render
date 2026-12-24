// BUTTON, the Kraken. Local units: the head is about 200 wide at s = 1, (0,0) is between the eyes.
// age 0 = hatchling (round head, huge eyes, stubby arms), 1 = colossus (tall mantle, ridges, long arms).
import React from 'react';
import { AMBER, INK, clamp, lerp, rnd, Glow } from './fx';
import { mix } from '../../atlas/Atlas';

export type KMood = 'calm' | 'happy' | 'joy' | 'curious' | 'sad' | 'hurt' | 'scared' | 'sleepy' | 'angry' | 'sly' | 'asleep' | 'still';
type Pt = [number, number];
export type KProps = {
  uid: string; t: number; age: number; mood?: KMood; glow?: number; look?: Pt; dil?: number; scar?: number; curl?: number; wave?: number; speed?: number;
  /** arm index (0..7, left to right) -> target point in local units; k = how far the arm has moved there */
  reach?: { i: number; to: Pt; k?: number; tip?: number; bow?: number }[];
  spread?: number; neurons?: boolean; hideArms?: boolean; lean?: number; ink?: number; tint?: string;
};

const BASE = [-112, -76, -46, -16, 16, 46, 76, 112];
const BACK = [0, 7, 1, 6], FRONT = [2, 5, 3, 4];
const rad = Math.PI / 180;

export const armPoints = (i: number, p: KProps): Pt[] => {
  const a = p.age, N = 18, L = lerp(190, 470, a) * (1 - 0.1 * Math.abs(BASE[i]) / 112), sp = p.spread ?? 1;
  const bx = BASE[i] * lerp(0.62, 0.7, a), by = lerp(76, 76, a) - Math.abs(BASE[i]) * 0.14;
  const side = BASE[i] < 0 ? -1 : 1, sad = p.mood === 'sad' || p.mood === 'hurt';
  const curl = (p.curl ?? 1) * (sad ? 0.45 : 1) * (150 + rnd(i + 3) * 90);
  const w = (p.wave ?? 1) * (sad ? 0.4 : 1), sv = p.speed ?? 1, ph = i * 1.9;
  const pts: Pt[] = [[bx, by]];
  let x = bx, y = by;
  for (let k = 1; k <= N; k++) {
    const u = k / N;
    const th = (BASE[i] * 0.72 * sp + side * curl * Math.pow(u, 2.3) + w * (30 * Math.sin((p.t * sv) / 17 - k * 0.42 + ph) * u + 12 * Math.sin((p.t * sv) / 9 - k * 0.7 + ph * 2) * u * u)) * rad;
    x += Math.sin(th) * (L / N); y += Math.cos(th) * (L / N);
    pts.push([x, y]);
  }
  const r = p.reach?.find((q) => q.i === i);
  if (r) {
    const k = r.k ?? 1, [tx, ty] = r.to, c1: Pt = [bx + side * 110, by + 110], c2: Pt = [lerp(bx, tx, 0.7), ty + (r.bow ?? 130)];
    return pts.map((q, n) => {
      const u = n / N, m = 1 - u;
      const zx = m * m * m * bx + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u * u * u * tx;
      const zy = m * m * m * by + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u * u * u * ty + 9 * Math.sin(p.t / 13 - n * 0.5) * u * (1 - u) * 4;
      return [lerp(q[0], zx, k), lerp(q[1], zy, k)] as Pt;
    });
  }
  return pts;
};

const Arm: React.FC<{ i: number; p: KProps; back: boolean; col: string; belly: string; g: number }> = ({ i, p, back, col, belly, g }) => {
  const pts = armPoints(i, p), N = pts.length - 1, W = lerp(46, 58, p.age) * (back ? 0.82 : 1);
  const side = BASE[i] < 0 ? -1 : 1;
  const nrm = pts.map((_, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as Pt; });
  const wid = (k: number) => (W / 2) * Math.pow(1 - k / (N + 0.6), 0.9) + 2.2;
  const off = (s: number, f = 1) => pts.map((q, k) => [q[0] + nrm[k][0] * wid(k) * s * f, q[1] + nrm[k][1] * wid(k) * s * f] as Pt);
  const L = off(1), R = off(-1);
  const d = (v: Pt[]) => v.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');
  const tip = pts[N];
  const outline = `${d(L)}Q${tip[0]},${tip[1]} ${R[N][0]},${R[N][1]}${d(R.slice().reverse()).replace('M', 'L')}Z`;
  // inner side (suckers) faces the middle
  const s = side;
  const inner = off(s, 0.55), rim = off(-s, 0.82);
  return <g>
    <path d={outline} fill={col} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d={d(off(s, 0.45)) + d(off(s, 1).slice().reverse()).replace('M', 'L') + 'Z'} fill={belly} opacity={back ? 0.45 : 0.85} />
    <path d={d(rim.slice(0, N - 1))} fill="none" stroke="#74d3c8" strokeWidth={3.6} strokeLinecap="round" opacity={back ? 0.22 : 0.5} />
    {!back && pts.slice(2, N - 1).map((_, j) => { const k = j + 2, r = wid(k) * 0.3; return <g key={k}><circle cx={inner[k][0]} cy={inner[k][1]} r={r + 0.8} fill={mix('#c98a72', '#ffd9a0', g)} stroke={INK} strokeWidth={1.2} /><circle cx={inner[k][0]} cy={inner[k][1]} r={r * 0.4} fill="#5c2b4a" /></g>; })}
    {p.neurons && pts.slice(1, N - 1).map((q, n) => { const k = Math.pow(Math.max(0, Math.sin(p.t / 4 - n * 0.75 + i)), 3); return <g key={`n${n}`} opacity={0.25 + 0.75 * k}><circle cx={q[0]} cy={q[1]} r={wid(n + 1) * (0.16 + 0.22 * k)} fill="#fff1b8" />{n % 3 === 0 && <circle cx={q[0]} cy={q[1]} r={wid(n + 1) * 0.8} fill={AMBER} opacity={0.3 * k} />}</g>; })}
    {pts.slice(1, N - 3).filter((_, j) => j % 2 === 0).map((q, j) => <circle key={j} cx={q[0] - nrm[j * 2 + 1][0] * wid(j * 2 + 1) * 0.25 * s} cy={q[1] - nrm[j * 2 + 1][1] * wid(j * 2 + 1) * 0.25 * s} r={wid(j * 2 + 1) * 0.16} fill={AMBER} opacity={g * (0.45 + 0.5 * Math.sin(p.t / 11 - j + i))} />)}
  </g>;
};

const Eye: React.FC<{ s: 1 | -1; p: KProps; R: number; blink: number; g: number }> = ({ s, p, R, blink, g }) => {
  const m = p.mood ?? 'calm', uid = `${p.uid}e${s > 0 ? 1 : 0}`;
  const look = p.look ?? [0, 0.1];
  const young = clamp(1 - p.age / 0.45);
  const base = m === 'scared' ? 0.45 : m === 'curious' ? 0.85 : m === 'happy' || m === 'joy' ? 0.7 : m === 'angry' ? 0.12 : lerp(0.75, 0.35, p.age);
  const dil = p.dil ?? lerp(base, m === 'scared' ? 0.75 : 1, young);
  const rx = R, ry = R * (m === 'scared' ? 1.14 : lerp(1.04, 0.9, p.age));
  const lx = look[0] * R * 0.3, ly = look[1] * ry * 0.28;
  const lid = Math.max(blink, m === 'asleep' ? 1 : m === 'sleepy' ? 0.62 : m === 'hurt' ? 0.56 : m === 'sad' ? 0.32 : m === 'angry' ? 0.4 : m === 'sly' ? 0.5 : lerp(0.02, 0.14, p.age));
  const tilt = m === 'sad' || m === 'hurt' ? s * 17 : m === 'angry' ? -s * 20 : m === 'sly' ? s * -6 : s * lerp(0, -4, p.age);
  const low = m === 'happy' ? 0.3 : m === 'joy' ? 0.62 : m === 'sly' ? 0.2 : 0;
  const skin = '#35284f';
  return <g>
    <ellipse rx={rx + 9} ry={ry + 9} fill="#2a2145" stroke={INK} strokeWidth={3} />
    <clipPath id={uid}><ellipse rx={rx} ry={ry} /></clipPath>
    <radialGradient id={`${uid}i`} cx="0.5" cy="0.6" r="0.62"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.45" stopColor="#f6a83c" /><stop offset="0.85" stopColor="#a84a1f" /><stop offset="1" stopColor="#3a1410" /></radialGradient>
    <g clipPath={`url(#${uid})`}>
      <ellipse rx={rx} ry={ry} fill={`url(#${uid}i)`} />
      <rect x={lx - R * (0.66 - dil * 0.08) * (1 - young * 0.12)} y={ly - R * (0.1 + dil * 0.5)} width={R * (1.32 - dil * 0.16) * (1 - young * 0.12)} height={R * (0.2 + dil)} rx={R * (0.1 + dil * 0.46)} fill="#0b0710" />
      <circle cx={lx - R * 0.34} cy={ly - ry * 0.36} r={R * 0.22} fill="#fff" opacity={0.95} />
      <circle cx={lx + R * 0.36} cy={ly + ry * 0.3} r={R * 0.1} fill="#fff" opacity={0.8} />
      {(m === 'sad' || m === 'hurt') && <path d={`M${-rx},${ry * 0.55} Q0,${ry * 0.35 + Math.sin(p.t / 7) * 3} ${rx},${ry * 0.55} L${rx},${ry} L${-rx},${ry}Z`} fill="#bfe8ff" opacity={0.35} />}
      <g transform={`rotate(${tilt})`}><path d={`M${-rx * 1.6},${-ry * 1.8} H${rx * 1.6} V${-ry + lid * ry * 2.05} Q0,${-ry + lid * ry * 2.05 + (lid > 0.9 ? ry * 0.1 : ry * 0.22)} ${-rx * 1.6},${-ry + lid * ry * 2.05}Z`} fill={skin} stroke={INK} strokeWidth={4} /></g>
      {low > 0 && <path d={`M${-rx * 1.3},${ry * 1.5} V${ry * (1 - low * 1.3) + ry * 0.3} Q0,${ry * (1 - low * 1.9)} ${rx * 1.3},${ry * (1 - low * 1.3) + ry * 0.3} V${ry * 1.5}Z`} fill={skin} stroke={INK} strokeWidth={4} />}
    </g>
    <ellipse rx={rx} ry={ry} fill="none" stroke={mix('#1a1230', AMBER, g * 0.5)} strokeWidth={3} />
    <path d={`M${-rx - 8},${-ry * 0.62} Q0,${-ry - 22} ${rx + 8},${-ry * 0.62}`} transform={`rotate(${tilt * 0.8})`} fill="none" stroke="#1c1433" strokeWidth={lerp(5, 13, p.age)} strokeLinecap="round" />
  </g>;
};

export const Kraken: React.FC<KProps> = (p) => {
  const a = p.age, m = p.mood ?? 'calm', uid = p.uid;
  const breathe = Math.sin(p.t / (m === 'scared' ? 6 : lerp(13, 24, a)));
  const gl = (p.glow ?? 0.65) * (m === 'hurt' ? 0.18 : m === 'sad' ? 0.4 : 1);
  const g = clamp(gl * (0.82 + 0.18 * breathe));
  const H = lerp(136, 250, a), W = lerp(112, 128, a);
  const bl = (p.t + 40) % 113, blink = bl < 8 ? 1 - Math.abs(bl - 4) / 4 : 0;
  const lean = (p.lean ?? 0) + Math.sin(p.t / 41) * 1.6;
  const top = -H;
  const mantle = `M${-W * 0.93},28 C${-W * 1.08},${-14} ${-W * 1.02},${top * 0.22} ${-W * lerp(1.07, 1.2, a)},${top * 0.52}
    C${-W * lerp(0.98, 1.34, a)},${top * 0.9} ${-W * 0.62},${top * 1.1} ${W * lerp(0.05, 0.12, a)},${top * 1.09}
    C${W * lerp(0.8, 0.9, a)},${top * 1.08} ${W * lerp(1.04, 1.36, a)},${top * 0.84} ${W * lerp(1.07, 1.18, a)},${top * 0.48}
    C${W * 1.02},${top * 0.2} ${W * 1.14},${0} ${W * 0.93},32 C${W * 0.84},96 ${-W * 0.84},96 ${-W * 0.93},28Z`;
  const col = p.tint ?? '#33264e', colB = '#211a38', belly = '#7a3f66';
  const R = lerp(43, 35, a), ex = lerp(54, 60, a), ey = lerp(4, -2, a);
  const sc = p.scar ?? 0;
  const spots = Array.from({ length: 30 }, (_, i) => { const u = rnd(i + 11), v = rnd(i + 57); return [(u - 0.5) * W * 1.55, top * 0.3 - v * H * 0.68, 2.5 + rnd(i + 5) * lerp(6, 8, a), i] as const; });
  return <g>
    <Glow id={`${uid}G`} x={0} y={-20} r={lerp(330, 500, a)} o={g * 0.62} />
    <g>{!p.hideArms && BACK.map((i) => <Arm key={i} i={i} p={p} back col={colB} belly="#4a2b4c" g={g} />)}</g>
    <g transform={`rotate(${lean}) scale(${1 + breathe * 0.012},${1 - breathe * 0.018})`}>
      <radialGradient id={`${uid}S`} cx="0.36" cy="0.22" r="0.9"><stop offset="0" stopColor={mix(col, '#8a79c4', 0.45)} /><stop offset="0.45" stopColor={col} /><stop offset="1" stopColor="#140f27" /></radialGradient>
      <clipPath id={`${uid}M`}><path d={mantle} /></clipPath>
      <path d={mantle} fill={`url(#${uid}S)`} />
      <g clipPath={`url(#${uid}M)`}>
        <Glow id={`${uid}I`} x={0} y={50} r={W * 1.25} ry={H * 0.55} o={g * 0.8} />
        {spots.map(([x, y, r, i]) => <circle key={i} cx={x} cy={y} r={r} fill={AMBER} opacity={g * (0.3 + 0.55 * Math.max(0, Math.sin(p.t / 13 + y / 38 + rnd(i))))} />)}
        {/* rim light: cold from the right, warm from below */}
        <path d={mantle} fill="none" stroke="#74d3c8" strokeWidth={17} opacity={0.42} transform="translate(-9,6)" />
        <path d={`M${-W * 0.6},${top * 0.86} C${-W * 0.9},${top * 0.66} ${-W * 0.92},${top * 0.45} ${-W * 0.85},${top * 0.3}`} fill="none" stroke="#c9bdf2" strokeWidth={11} strokeLinecap="round" opacity={0.3} />
        {a > 0.45 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${-W * 0.5 + i * W * 0.3},${top * 1.05} C${-W * 0.7 + i * W * 0.45},${top * 0.75} ${-W * 0.66 + i * W * 0.45},${top * 0.5} ${-W * 0.52 + i * W * 0.35},${top * 0.3}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5 * (a - 0.45) * 2} strokeLinecap="round" />)}
        {a > 0.6 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(rnd(i + 80) - 0.5) * W * 1.8} cy={top * (0.75 + rnd(i + 90) * 0.32)} r={3 + rnd(i) * 5} fill="#7d8a8c" stroke={INK} strokeWidth={2} opacity={0.7} />)}
        {sc > 0 && <g opacity={sc} fill="none" strokeLinecap="round">
          <path d={`M${-W * 0.15},${top * 0.98} C${W * 0.15},${top * 0.74} ${W * 0.2},${top * 0.52} ${W * 0.52},${top * 0.36} C${W * 0.7},${top * 0.24} ${W * 0.86},${-10} ${W * 0.82},${40}`} stroke="#4b1f33" strokeWidth={17} />
          <path d={`M${-W * 0.15},${top * 0.98} C${W * 0.15},${top * 0.74} ${W * 0.2},${top * 0.52} ${W * 0.52},${top * 0.36} C${W * 0.7},${top * 0.24} ${W * 0.86},${-10} ${W * 0.82},${40}`} stroke="#d8a9a6" strokeWidth={7} />
          {[0.2, 0.4, 0.58, 0.76].map((u, i) => <path key={i} d={`M${W * (u * 0.85 - 0.22)},${top * (0.95 - u * 0.9)} l${28},${18}`} stroke="#d8a9a6" strokeWidth={4} />)}
          <path d={`M${-W * 0.7},${top * 0.45} l34,40 M${-W * 0.62},${top * 0.5} l30,34`} stroke="#b98a94" strokeWidth={4} />
        </g>}
      </g>
      <path d={mantle} fill="none" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${-ex},${ey})`}><Eye s={-1} p={p} R={R} blink={blink} g={g} /></g>
      <g transform={`translate(${ex},${ey})`}><Eye s={1} p={p} R={R} blink={blink} g={g} /></g>
      {/* siphon "mouth" */}
      <g transform={`translate(0,${lerp(42, 50, a)})`}>
        {m === 'joy' || m === 'happy' ? <path d="M-13,-3 Q0,13 13,-3" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          : m === 'sad' || m === 'hurt' || m === 'scared' ? <path d="M-11,6 Q0,-5 11,6" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          : m === 'curious' ? <ellipse rx={6} ry={7} fill="#170d22" stroke={INK} strokeWidth={3} />
          : m === 'still' ? <path d="M-10,3 L10,3" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          : <path d="M-9,1 Q0,4 9,1" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {(m === 'happy' || m === 'joy' || a < 0.2) && [-1, 1].map((s) => <ellipse key={s} cx={s * 64} cy={-4} rx={15} ry={7} fill="#ff7b8a" opacity={0.3} />)}
      </g>
    </g>
    {!p.hideArms && FRONT.map((i) => <Arm key={i} i={i} p={p} back={false} col={col} belly={belly} g={g} />)}
  </g>;
};

/** One giant arm on its own, from point a to point b (world units), for scenes where only an arm is seen. */
export const LoneArm: React.FC<{ uid: string; a: Pt; b: Pt; w: number; t: number; bow?: number; glow?: number; k?: number; flip?: boolean }> = ({ uid, a, b, w, t, bow = 200, glow = 0.7, k = 1, flip }) => {
  const N = 26, c1: Pt = [a[0], a[1] - bow * 1.6], c2: Pt = [b[0] + (a[0] - b[0]) * 0.35, b[1] - bow];
  const pts: Pt[] = Array.from({ length: N + 1 }, (_, n) => { const u = (n / N) * k, m = 1 - u; return [0, 1].map((j) => m * m * m * a[j] + 3 * m * m * u * c1[j] + 3 * m * u * u * c2[j] + u * u * u * b[j] + Math.sin(t / 15 - n * 0.33 + j * 2) * w * 0.14 * u) as Pt; });
  const nrm = pts.map((_, n) => { const p = pts[Math.max(0, n - 1)], q = pts[Math.min(N, n + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as Pt; });
  const wid = (n: number) => (w / 2) * (1 - (n / N) * 0.86);
  const s = flip ? -1 : 1;
  const off = (f: number) => pts.map((q, n) => [q[0] + nrm[n][0] * wid(n) * f, q[1] + nrm[n][1] * wid(n) * f] as Pt);
  const d = (v: Pt[]) => v.map((q, n) => `${n ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');
  const band = (f: number, h: number) => d(off(f)) + d(off(h).reverse()).replace('M', 'L') + 'Z';
  const end = pts[N];
  return <g>
    <Glow id={`${uid}G`} x={end[0]} y={end[1]} r={w * 1.6} o={glow * 0.6} />
    <path d={band(1, -1)} fill="#33264e" stroke={INK} strokeWidth={Math.max(3, w * 0.03)} strokeLinejoin="round" />
    <circle cx={end[0]} cy={end[1]} r={wid(N)} fill="#33264e" stroke={INK} strokeWidth={3} />
    <path d={band(s * 0.3, s)} fill="#7a3f66" />
    <path d={d(off(-s * 0.8))} fill="none" stroke="#74d3c8" strokeWidth={w * 0.06} strokeLinecap="round" opacity={0.55} />
    {pts.map((_, n) => n % 2 === 0 && n > 0 && n < N ? <g key={n}><circle cx={off(s * 0.6)[n][0]} cy={off(s * 0.6)[n][1]} r={wid(n) * 0.32} fill="#e0a988" stroke={INK} strokeWidth={2} /><circle cx={off(s * 0.6)[n][0]} cy={off(s * 0.6)[n][1]} r={wid(n) * 0.13} fill="#5c2b4a" /><circle cx={off(-s * 0.25)[n][0]} cy={off(-s * 0.25)[n][1]} r={wid(n) * 0.13} fill={AMBER} opacity={glow * (0.55 + 0.45 * Math.sin(t / 11 - n))} /></g> : null)}
  </g>;
};
