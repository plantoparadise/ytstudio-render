// HER: our own dragon. Deep wine-black scales, red-gold fire between them, blue snow light on top. All local coords face right.
import React from 'react';
import { clamp, lerp, rnd, Glow } from '../monster/fx';
import { mix } from '../../atlas/Atlas';

export type Pt = [number, number];
export const INK = '#0c0710';
export const SCALE = '#33202c', SCALE_D = '#1d121c', SCALE_H = '#6a3a44';
export const FIRE = '#ff9a2e', GOLD = '#ffd27a', EMBER = '#ff6a1f', SNOW = '#9cc4ff';

/** colour of the fire between her scales: calm = gold and bright, angry = dull deep red */
export const fireC = (g: number) => mix('#5a1208', '#ffc45a', clamp(g));

const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};
const poly = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');

/** A tapered scaly tube along a bezier: neck and tail. side = which normal is the belly. */
export const Tube: React.FC<{ a: Pt; b: Pt; c: Pt; d: Pt; w0: number; w1: number; glow: number; t: number; uid: string; belly?: number; spines?: boolean; n?: number }> = ({ a, b, c, d, w0, w1, glow, t, uid, belly = 1, spines = true, n = 18 }) => {
  const P: Pt[] = [], N: Pt[] = [], W: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = bez(a, b, c, d, k), q = bez(a, b, c, d, Math.min(1, k + 0.01)), r = bez(a, b, c, d, Math.max(0, k - 0.01));
    const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1;
    P.push(p); N.push([-dy / l * belly, dx / l * belly]); W.push(lerp(w0, w1, Math.pow(k, 0.8)) / 2);
  }
  const at = (i: number, s: number): Pt => [P[i][0] + N[i][0] * W[i] * s, P[i][1] + N[i][1] * W[i] * s];
  const top = P.map((_, i) => at(i, -1)), bot = P.map((_, i) => at(i, 1));
  const body = poly(top) + poly([...bot].reverse()).replace('M', 'L') + 'Z';
  const fc = fireC(glow), pulse = 0.8 + 0.2 * Math.sin(t / 14);
  return <g>
    {spines && P.map((_, i) => { if (i % 2 || i === n) return null; const p = at(i, -0.9), h = W[i] * 0.55, tx = -N[i][1] * belly, ty = N[i][0] * belly; return <path key={i} d={`M${p[0] - tx * 26},${p[1] - ty * 26} L${p[0] - N[i][0] * h - tx * 40},${p[1] - N[i][1] * h - ty * 40} L${p[0] + tx * 24},${p[1] + ty * 24}Z`} fill="#4a2b33" stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
    <path d={body} fill={SCALE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {/* rows of scales, each with a lit lip */}
    {P.map((_, i) => i < n ? <g key={i}>{[-0.66, -0.26, 0.14].map((s, k) => {
      const p = at(i, s + (i % 2) * 0.18), r = W[i] * 0.27, ang = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) * 180 / Math.PI;
      const seam = rnd(i * 7 + k);
      return <g key={k} transform={`translate(${p[0]},${p[1]}) rotate(${ang})`}>
        {seam > 0.55 && <path d={`M${r * 0.15},${-r} Q${-r * 1.25},0 ${r * 0.15},${r}`} fill="none" stroke={fc} strokeWidth={r * 0.34} opacity={glow * pulse * 0.8} />}
        <path d={`M0,${-r} Q${-r * 1.5},0 0,${r} Q${r * 0.5},0 0,${-r}Z`} fill={k === 0 ? '#4d2c38' : k === 1 ? '#3b2531' : '#2a1a25'} stroke={INK} strokeWidth={3} />
        <path d={`M${-r * 0.1},${-r * 0.8} Q${-r * 1.1},${-r * 0.1} ${-r * 0.3},${r * 0.55}`} fill="none" stroke={k === 0 ? '#8a5a66' : SCALE_H} strokeWidth={3} />
      </g>;
    })}</g> : null)}
    {/* belly plates with the fire between them */}
    <path d={poly(P.map((_, i) => at(i, 0.45))) + poly([...bot].reverse()).replace('M', 'L') + 'Z'} fill={fc} opacity={0.25 + 0.75 * glow} />
    {P.map((_, i) => { if (i >= n) return null; const p0 = at(i, 0.47), p1 = at(i, 0.98), q0 = at(i + 1, 0.47), q1 = at(i + 1, 0.98), m = (u: Pt, v: Pt, k: number): Pt => [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; const A = m(p0, q0, 0.08), B = m(p1, q1, 0.12), C = m(p1, q1, 0.86), D = m(p0, q0, 0.9);
      return <path key={i} d={`M${A[0]},${A[1]} L${B[0]},${B[1]} Q${(B[0] + C[0]) / 2 + N[i][0] * 8},${(B[1] + C[1]) / 2 + N[i][1] * 8} ${C[0]},${C[1]} L${D[0]},${D[1]}Z`} fill={mix('#4a2a2c', '#b4643a', glow * 0.6)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />; })}
    <path d={poly(top)} fill="none" stroke={SNOW} strokeWidth={6} opacity={0.55} strokeLinecap="round" />
    <path d={poly(bot)} fill="none" stroke={FIRE} strokeWidth={5} opacity={0.25 + 0.5 * glow} strokeLinecap="round" />
    <g opacity={glow * pulse * 0.55}>{[4, 9, 14].filter((i) => i <= n).map((i) => <Glow key={i} id={`${uid}g${i}`} x={at(i, 0.6)[0]} y={at(i, 0.6)[1]} r={W[i] * 2} c={fc} o={1} />)}</g>
  </g>;
};

export type HeadP = { jaw?: number; eye?: number; look?: Pt; slit?: number; mood?: 'calm' | 'soft' | 'angry' | 'worry' | 'surprise'; glow?: number; t: number; uid: string; smoke?: number; fire?: number };
const SKULL = 'M-60,-30 C-30,-110 70,-160 165,-132 C205,-128 225,-98 262,-96 L372,-74 C420,-72 455,-60 476,-36 C494,-12 488,18 462,28 L408,34 C330,34 250,46 165,52 L60,62 C10,92 -55,80 -72,40 Z';
const JAW = 'M20,44 L140,62 C240,56 350,48 436,42 C458,58 436,84 398,92 C300,108 210,132 110,128 C40,128 -20,108 -48,62 Z';
const scaleRows: [number, number, number][] = [];
for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { const x = -40 + c * 34 + (r % 2) * 17, y = -92 + r * 27; if (!(x > 90 && x < 250 && y < -10) && x + y < 280) scaleRows.push([x, y, 17 - c * 0.7]); }

export const Head: React.FC<HeadP> = ({ jaw = 0, eye = 1, look = [0, 0], slit = 0.35, mood = 'calm', glow = 0.6, t, uid, smoke = 0.6, fire = 0 }) => {
  const fc = fireC(glow), j = jaw * 30, blink = (t % 131) < 6 ? 1 - Math.abs((t % 131) - 3) / 3 : 0, open = clamp(eye * (1 - blink) * (mood === 'soft' ? 0.62 : 1));
  const brow = mood === 'angry' ? 13 : mood === 'worry' ? -11 : mood === 'surprise' ? -7 : mood === 'soft' ? -3 : 3;
  const horn = (d: string, c: string, ridges: string) => <g><path d={d} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={ridges} fill="none" stroke="#2a1a1c" strokeWidth={5} strokeLinecap="round" opacity={0.7} /></g>;
  return <g>
    {horn('M-30,-95 C-90,-150 -170,-160 -262,-128 C-190,-190 -90,-205 20,-128 Z', '#6e5650', 'M-62,-128 q-4,-26 14,-44 M-108,-148 q-4,-22 10,-36 M-160,-152 q-4,-18 8,-28')}
    {/* frill */}
    {[[-30, -40, -168, -62], [-48, 4, -190, 14], [-40, 42, -158, 80], [-14, 70, -92, 132]].map(([x, y, ex, ey], i) => <g key={i}><path d={`M${x + 14},${y - 24} Q${(x + ex) / 2},${ey - 16} ${ex},${ey + Math.sin(t / 17 + i) * 3} Q${(x + ex) / 2},${ey + 16} ${x + 10},${y + 22}Z`} fill="#4b2630" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${x},${y} L${ex + 24},${ey + 2}`} stroke={fc} strokeWidth={4} opacity={glow * 0.7} strokeLinecap="round" /></g>)}
    <Glow id={`${uid}mg`} x={250} y={60 + j} r={200 + fire * 160} c={fc} o={clamp(jaw * 1.2 + fire)} />
    {jaw > 0.02 && <path d={`M10,40 L432,26 L424,${48 + j * 2.6} L120,${70 + j} Z`} fill="#3a0c10" />}
    {jaw > 0.02 && <ellipse cx={130} cy={58 + j * 1.1} rx={120} ry={10 + j * 0.8} fill={fc} opacity={0.55 + 0.45 * fire} />}
    <g transform={`rotate(${jaw * 19},20,44)`}>
      {jaw > 0.02 && <path d={`M150,60 ${Array.from({ length: 9 }, (_, i) => `L${168 + i * 29},${i % 2 ? 56 : 30 + i} L${182 + i * 29},${56 - i}`).join(' ')}`} fill="#efe2c6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
      {jaw > 0.02 && <path d={`M80,62 Q220,${76 + Math.sin(t / 9) * 6} 372,48 Q260,96 90,88Z`} fill="#a8323a" />}
      <path d={JAW} fill={SCALE_D} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-20,92 C60,124 200,126 396,90" fill="none" stroke={fc} strokeWidth={9} opacity={0.35 + 0.6 * glow} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${30 + i * 48},${92 - i * 4} q${-18},16 ${4},${30 - i * 2}`} fill="none" stroke={INK} strokeWidth={4} />)}
      <path d="M40,80 C150,96 300,78 420,60" fill="none" stroke={SCALE_H} strokeWidth={5} opacity={0.7} />
    </g>
    <clipPath id={`${uid}sk`}><path d={SKULL} /></clipPath>
    <path d={SKULL} fill={SCALE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <g clipPath={`url(#${uid}sk)`}>
      {scaleRows.map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y})`}>{rnd(i) > 0.62 && <path d={`M2,${-r} Q${-r * 1.4},0 2,${r}`} fill="none" stroke={fc} strokeWidth={6} opacity={glow * 0.75} />}<path d={`M0,${-r} Q${-r * 1.5},0 0,${r} Q${r * 0.5},0 0,${-r}Z`} fill={y < -40 ? '#50303b' : y < 10 ? '#3c2632' : '#2b1b27'} stroke={INK} strokeWidth={3} /><path d={`M${-r * 0.2},${-r * 0.75} q${-r * 0.8},${r * 0.55} ${-r * 0.15},${r * 1.15}`} fill="none" stroke="#8a5a62" strokeWidth={2.5} opacity={0.8} /></g>)}
      <path d="M230,-60 C310,-48 390,-46 470,-24 L480,40 L200,50 Z" fill="#402833" opacity={0.85} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${255 + i * 40},${-92 + i * 9} q-22,26 -4,58`} fill="none" stroke={INK} strokeWidth={4} opacity={0.75} />)}
      <path d="M40,48 C200,28 330,18 470,16 L470,60 L40,80Z" fill={fc} opacity={0.16 + 0.2 * glow} />
    </g>
    {/* upper teeth */}
    <path d={`M140,52 ${Array.from({ length: 10 }, (_, i) => { const x = 160 + i * 29, y = 52 - i * 2; return `L${x},${y - 2} L${x + 9},${y + (i === 7 ? 46 : i % 2 ? 18 : 28)} L${x + 19},${y - 2}`; }).join(' ')} L456,28 L300,38Z`} fill="#f4e8cc" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M60,62 C200,44 340,32 462,28" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    {/* nose */}
    <path d="M402,-68 q30,-26 52,4 q-22,-8 -52,-4Z" fill="#5a3742" stroke={INK} strokeWidth={4} />
    <path d="M418,-36 q24,-20 44,-4 q-12,16 -40,14 Z" fill="#14060a" stroke={INK} strokeWidth={4} />
    <ellipse cx={440} cy={-33} rx={12} ry={6} fill={fc} opacity={glow} />
    {Array.from({ length: smoke ? 5 : 0 }, (_, i) => { const p = ((t + i * 19) % 95) / 95; return <circle key={i} cx={460 + p * 110 + Math.sin(i * 3 + p * 5) * 14} cy={-44 - p * 90} r={8 + p * 30} fill="#d8c8c0" opacity={smoke * 0.2 * (1 - p)} />; })}
    {/* the eye */}
    <path d="M100,-62 C122,-112 214,-112 250,-64 C214,-24 130,-22 100,-62Z" fill="#160a10" />
    <clipPath id={`${uid}ey`}><path d={`M112,-62 C136,${-62 - 46 * open} 206,${-62 - 46 * open} 238,-64 C206,${-62 + 34 * open} 140,${-62 + 34 * open} 112,-62Z`} /></clipPath>
    <Glow id={`${uid}eg`} x={175} y={-62} r={120} c={GOLD} o={open * 0.55} />
    {open > 0.04 && <g clipPath={`url(#${uid}ey)`}>
      <rect x={100} y={-120} width={160} height={120} fill="#ffb52e" />
      <circle cx={176 + look[0] * 24} cy={-62 + look[1] * 12} r={36} fill="#ffdd6b" />
      <circle cx={176 + look[0] * 24} cy={-62 + look[1] * 12} r={36} fill="none" stroke="#c4540c" strokeWidth={9} />
      <ellipse cx={176 + look[0] * 28} cy={-62 + look[1] * 14} rx={5 + slit * 20} ry={33} fill={INK} />
      <circle cx={164 + look[0] * 22} cy={-76 + look[1] * 10} r={8} fill="#fff" />
      <circle cx={192 + look[0] * 22} cy={-50 + look[1] * 10} r={3.5} fill="#fff" opacity={0.8} />
    </g>}
    <path d={`M108,-62 C136,${-62 - 50 * open} 206,${-62 - 50 * open} 244,-64`} fill="none" stroke="#7a4a52" strokeWidth={11} strokeLinecap="round" />
    <path d={`M116,-58 C142,${-58 + 34 * open} 204,${-58 + 34 * open} 236,-62`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d={`M70,${-104 + brow * 0.2} C120,${-146 - brow * 0.4} 205,${-132 + brow} 268,${-86 + brow * 1.5} C210,${-102 + brow * 1.2} 130,${-116 + brow * 0.3} 70,${-104 + brow * 0.2}Z`} fill="#4a2a36" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {horn('M10,-112 C-40,-200 -140,-245 -270,-236 C-160,-292 -20,-260 66,-132 Z', '#b89c84', 'M-6,-148 q6,-34 34,-44 M-52,-198 q8,-30 30,-36 M-112,-226 q8,-24 24,-30 M-178,-237 q6,-16 18,-22')}
    <path d="M-58,-34 C-30,-110 70,-160 165,-132 C205,-128 225,-98 262,-96 L372,-74 C420,-72 455,-60 476,-36" fill="none" stroke={SNOW} strokeWidth={7} opacity={0.65} strokeLinecap="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${262 + i * 46},${-94 + i * 9} l8,${-30 + i * 6} l22,${36 - i * 4}Z`} fill="#8a6a60" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
  </g>;
};

/** A wing: wrist at origin region, three long finger bones and lit membrane. spread 0 folded .. 1 open. */
export const Wing: React.FC<{ spread: number; glow: number; t: number; uid: string; far?: boolean; tear?: boolean }> = ({ spread, glow, t, uid, far }) => {
  const k = clamp(spread), flap = Math.sin(t / 26) * 14 * k;
  const elbow: Pt = [lerp(-150, -130, k), lerp(-190, -330, k)], wrist: Pt = [lerp(40, 70, k), lerp(-260, -520, k) + flap];
  const tips: Pt[] = [[lerp(-420, 640, k), lerp(-40, -560, k) + flap * 2], [lerp(-460, 600, k), lerp(20, -250, k) + flap * 1.5], [lerp(-420, 360, k), lerp(60, -60, k) + flap], [lerp(-300, 90, k), lerp(80, -20, k)]];
  const mem = `M0,0 L${elbow} L${wrist} L${tips[0]} ` + tips.slice(1).map((p, i) => { const q = tips[i]; return `Q${lerp((p[0] + q[0]) / 2, wrist[0], 0.3)},${lerp((p[1] + q[1]) / 2, wrist[1], 0.3)} ${p[0]},${p[1]}`; }).join(' ') + ' Q0,-80 0,0Z';
  return <g opacity={far ? 0.8 : 1}>
    <linearGradient id={`${uid}wm`} x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stopColor={mix('#2a1018', '#c2481c', glow)} /><stop offset="0.55" stopColor="#4a1a26" /><stop offset="1" stopColor="#231420" /></linearGradient>
    <path d={mem} fill={`url(#${uid}wm)`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {tips.map((p, i) => <g key={i}><path d={`M${wrist} Q${lerp(wrist[0], p[0], 0.5) - 30},${lerp(wrist[1], p[1], 0.5) - 50 * k} ${p}`} fill="none" stroke={INK} strokeWidth={24 - i * 2} strokeLinecap="round" /><path d={`M${wrist} Q${lerp(wrist[0], p[0], 0.5) - 30},${lerp(wrist[1], p[1], 0.5) - 50 * k} ${p}`} fill="none" stroke="#5c3440" strokeWidth={14 - i} strokeLinecap="round" />
      <path d={`M${lerp(wrist[0], p[0], 0.45)},${lerp(wrist[1], p[1], 0.45)} q${-30},${50} ${-10},${110 * k}`} fill="none" stroke={fireC(glow)} strokeWidth={3} opacity={0.35 * glow} /></g>)}
    <path d={`M0,0 L${elbow} L${wrist}`} fill="none" stroke={INK} strokeWidth={60} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M0,0 L${elbow} L${wrist}`} fill="none" stroke="#432832" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M${elbow[0] - 4},${elbow[1] - 20} L${wrist[0]},${wrist[1] - 20} L${tips[0][0]},${tips[0][1] - 8}`} fill="none" stroke={SNOW} strokeWidth={6} opacity={0.55} strokeLinecap="round" />
    <path d={`M${wrist[0] - 6},${wrist[1] - 18} q20,-60 62,-56 q-26,16 -30,58Z`} fill="#c8ad90" stroke={INK} strokeWidth={4} />
  </g>;
};

/** A front paw lying palm up: forearm from the left, four thick fingers curling round whatever lies in it (origin of the palm ~ (150,0)). */
export const Claw: React.FC<{ glow: number; cup?: number; t: number; uid: string }> = ({ glow, cup = 0, t, uid }) => {
  const fc = fireC(glow), k = 0.45 + 0.55 * cup;
  /** one finger: a tapered curve from the palm, ending in an ivory talon */
  const finger = (b: Pt, c: Pt, e: Pt, w: number, col: string, key: number) => {
    const br = Math.sin(t / 37 + key) * 5, E: Pt = [e[0] + br, e[1] + br * 0.6];
    const Q = (u: number): Pt => [(1 - u) * (1 - u) * b[0] + 2 * u * (1 - u) * c[0] + u * u * E[0], (1 - u) * (1 - u) * b[1] + 2 * u * (1 - u) * c[1] + u * u * E[1]];
    const pts = [0, 0.25, 0.5, 0.75, 1].map(Q);
    const tx = E[0] - c[0], ty = E[1] - c[1], l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, side = (c[0] - b[0]) * ty - (c[1] - b[1]) * tx > 0 ? 1 : -1, nx = -uy * side, ny = ux * side, h = w * 0.27;
    return <g key={key}>
      {pts.slice(0, 4).map((p, i) => <path key={'o' + i} d={`M${p} L${pts[i + 1]}`} stroke={INK} strokeWidth={w * (1 - i * 0.13) + 14} strokeLinecap="round" />)}
      {pts.slice(0, 4).map((p, i) => <path key={i} d={`M${p} L${pts[i + 1]}`} stroke={col} strokeWidth={w * (1 - i * 0.13)} strokeLinecap="round" />)}
      {[1, 2, 3].map((i) => { const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, r = w * (1 - i * 0.13) * 0.42; return <g key={'s' + i}><path d={`M${p[0] - dy / d * r},${p[1] + dx / d * r} Q${p[0] + dx / d * 24},${p[1] + dy / d * 24} ${p[0] + dy / d * r},${p[1] - dx / d * r}`} fill="none" stroke={fc} strokeWidth={8} opacity={glow * 0.8} /><path d={`M${p[0] - dy / d * r},${p[1] + dx / d * r} Q${p[0] + dx / d * 14},${p[1] + dy / d * 14} ${p[0] + dy / d * r},${p[1] - dx / d * r}`} fill="none" stroke={INK} strokeWidth={4} /></g>; })}
      <path d={`M${b} Q${c} ${E}`} fill="none" stroke="#8a5a68" strokeWidth={7} strokeLinecap="round" opacity={0.65} transform="translate(-4,-14)" />
      <path d={`M${E[0] - nx * h},${E[1] - ny * h} C${E[0] + ux * w * 0.6 - nx * h},${E[1] + uy * w * 0.6 - ny * h} ${E[0] + ux * w * 0.95},${E[1] + uy * w * 0.95} ${E[0] + ux * w * 0.9 + nx * w * 0.45},${E[1] + uy * w * 0.9 + ny * w * 0.45} C${E[0] + ux * w * 0.6 + nx * h * 0.4},${E[1] + uy * w * 0.6 + ny * h * 0.4} ${E[0] + ux * w * 0.3 + nx * h},${E[1] + uy * w * 0.3 + ny * h} ${E[0] + nx * h},${E[1] + ny * h}Z`} fill="#ecdcbc" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>;
  };
  return <g>
    <Glow id={uid + 'cg'} x={150} y={0} r={330} ry={190} c={fc} o={glow * 0.6} />
    {finger([120, 0], [360, -50], [395 - 30 * cup, -110 - 70 * k], 78, SCALE_D, 0)}
    {finger([0, -20], [-70, -120], [-10, -150 - 40 * k], 80, SCALE_D, 1)}
    <path d="M-460,-60 C-330,-90 -180,-90 -60,-40 L-40,110 C-170,110 -340,130 -470,120Z" fill={SCALE} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 24 }, (_, i) => { const x = -400 + (i % 8) * 50 + (Math.floor(i / 8) % 2) * 25, y = -40 + Math.floor(i / 8) * 50; return <g key={i} transform={`translate(${x},${y})`}>{rnd(i) > 0.6 && <path d="M2,-24 Q-36,0 2,24" fill="none" stroke={fc} strokeWidth={9} opacity={glow * 0.7} />}<path d="M0,-24 Q-36,0 0,24 Q12,0 0,-24Z" fill="#452b37" stroke={INK} strokeWidth={3.5} /></g>; })}
    <path d="M-460,-60 C-330,-90 -180,-90 -60,-40" fill="none" stroke={SNOW} strokeWidth={7} opacity={0.6} />
    <path d="M-90,-40 C0,-90 250,-70 320,20 C350,110 220,170 80,165 C-40,165 -110,110 -90,-40Z" fill="#4a2c36" stroke={INK} strokeWidth={9} />
    <ellipse cx={140} cy={45} rx={140} ry={66} fill="#7a4440" />
    <ellipse cx={140} cy={45} rx={140} ry={66} fill={fc} opacity={glow * 0.3} />
    <path d="M40,20 q60,34 130,12 M60,76 q80,26 170,-6" fill="none" stroke="#4a2228" strokeWidth={6} strokeLinecap="round" />
    {finger([250, 100], [430, 100], [430 - 25 * cup, 40 - 40 * k], 86, SCALE, 2)}
    {finger([30, 120], [150, 210], [300 - 30 * cup, 165 - 30 * k], 80, SCALE, 3)}
  </g>;
};

/** her front leg lying on the floor, talons forward */
export const Paw: React.FC<{ glow: number; t: number }> = ({ glow }) => {
  const fc = fireC(glow);
  return <g>
    <path d="M-330,-170 C-220,-190 -150,-110 -90,-50 C-20,-40 60,-50 120,-20 L130,40 L-190,42 C-290,10 -350,-80 -330,-170Z" fill={SCALE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[[-270, -110], [-220, -70], [-160, -35], [-100, -5], [-40, 0]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) rotate(30)`}><path d="M2,-22 Q-34,0 2,22" fill="none" stroke={fc} strokeWidth={8} opacity={glow * 0.7} /><path d="M0,-22 Q-30,0 0,22 Q10,0 0,-22Z" fill="#4d2c38" stroke={INK} strokeWidth={3} /></g>)}
    <path d="M-330,-170 C-220,-190 -150,-110 -90,-50 C-20,-40 60,-50 120,-20" fill="none" stroke={SNOW} strokeWidth={6} opacity={0.55} />
    {[[40, -18, 0.9], [88, 2, 1], [120, 28, 0.85]].map(([x, y, k], i) => <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
      <path d="M-50,-22 C0,-34 50,-24 66,-6 L60,18 C30,28 -20,26 -50,18Z" fill={i ? SCALE : SCALE_D} stroke={INK} strokeWidth={6} />
      <path d="M58,-10 C92,-14 112,6 112,34 C94,12 76,12 58,14Z" fill="#e6d3b4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>)}
  </g>;
};

export type DragonP = HeadP & { head?: Pt; ha?: number; hs?: number; body?: boolean; wing?: number; neckBend?: number; claw?: boolean; cup?: number; tail?: boolean; breathe?: number };
/** Whole dragon lying curled. Origin = floor under the chest. head = skull joint position, relative. */
export const Dragon: React.FC<DragonP> = (p) => {
  const { t, uid, glow = 0.6, head = [300, -520], ha = 0, hs = 1, body = true, wing = 0.05, neckBend = 1, claw = true, cup = 0, tail = true } = p;
  const br = Math.sin(t / 27) * 9 * (p.breathe ?? 1), fc = fireC(glow);
  const H: Pt = [head[0], head[1] + br * 0.7 + Math.sin(t / 33) * 5];
  const base: Pt = body ? [-60, -230 - br] : [head[0] - 500, head[1] + 620];
  const r = ha * Math.PI / 180, back: Pt = [H[0] - Math.cos(r) * 250 * hs, H[1] - Math.sin(r) * 250 * hs + 40 * hs];
  const c1: Pt = [base[0] + 60 * neckBend, base[1] - 260 * neckBend];
  return <g>
    {body && <g transform={`translate(-330,${-260 - br}) scale(1.02)`}><Wing uid={uid + 'fw'} spread={wing * 0.9} glow={glow} t={t + 9} far /></g>}
    {body && tail && <Tube uid={uid + 'tl'} a={[-520, -150]} b={[-900, -40]} c={[-500, 40]} d={[120, -34]} w0={190} w1={26} glow={glow} t={t} belly={1} n={16} />}
    {body && <g>
      <path d={`M-640,-30 C-690,-220 -520,${-420 - br} -300,${-420 - br} C-60,${-440 - br} 130,-320 150,-160 C165,-40 60,10 -100,6 L-520,8 C-600,6 -630,0 -640,-30Z`} fill={SCALE} stroke={INK} strokeWidth={8} />
      {Array.from({ length: 64 }, (_, i) => { const row = Math.floor(i / 13), x = -590 + (i % 13) * 55 + (row % 2) * 27, y = -340 - br + row * 66 + Math.pow(((i % 13) - 6) / 6, 2) * 70; if (y > -20) return null; const rr = 34; return <g key={i} transform={`translate(${x},${y}) rotate(${(i % 13 - 6) * 6})`}>{rnd(i + 5) > 0.55 && <path d={`M${-rr},4 Q0,${rr * 1.2} ${rr},4`} fill="none" stroke={fc} strokeWidth={11} opacity={glow * (0.55 + 0.35 * Math.sin(t / 15 + i))} />}<path d={`M${-rr},0 Q0,${rr * 1.3} ${rr},0 Q0,${-rr * 0.55} ${-rr},0Z`} fill={row < 2 ? '#48293a' : '#2e1d29'} stroke={INK} strokeWidth={3.5} /><path d={`M${-rr * 0.6},${rr * 0.4} Q0,${rr * 0.85} ${rr * 0.6},${rr * 0.4}`} fill="none" stroke={SCALE_H} strokeWidth={3} /></g>; })}
      <path d={`M-640,-60 C-680,-230 -520,${-420 - br} -300,${-420 - br} C-60,${-440 - br} 130,-320 150,-160`} fill="none" stroke={SNOW} strokeWidth={8} opacity={0.5} />
      <Glow id={uid + 'belly'} x={-120} y={-60} r={420} ry={180} c={fc} o={glow * 0.55} />
      {/* haunch */}
      <path d={`M-560,0 C-600,-170 -470,-270 -350,-240 C-240,-215 -240,-90 -300,-40 L-180,-20 C-150,0 -170,20 -200,20 L-520,16Z`} fill="#3a2431" stroke={INK} strokeWidth={8} />
      <path d="M-550,-90 C-540,-200 -450,-256 -352,-240" fill="none" stroke={SCALE_H} strokeWidth={8} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-238 + i * 34},6 q34,-6 40,22 q-18,-10 -40,-6Z`} fill="#e6d3b4" stroke={INK} strokeWidth={4} />)}
    </g>}
    {body && <g transform={`translate(-210,${-300 - br})`}><Wing uid={uid + 'nw'} spread={wing} glow={glow} t={t} /></g>}
    <Tube uid={uid + 'nk'} a={base} b={c1} c={back} d={[H[0] - Math.cos(r) * 10, H[1] - Math.sin(r) * 10 + 6]} w0={body ? 300 : 360} w1={142 * hs} glow={glow} t={t} belly={1} n={20} />
    <g transform={`translate(${H[0]},${H[1]}) rotate(${ha}) scale(${hs})`}><Head {...p} uid={uid + 'hd'} glow={glow} /></g>
    {claw && body && <g transform="translate(150,-42)"><Paw glow={glow} t={t} /></g>}
  </g>;
};

/** Her eye, filling the screen. refl = what stands in the pupil. */
export const Eye: React.FC<{ t: number; uid: string; open?: number; slit?: number; look?: Pt; glow?: number; refl?: React.ReactNode; mood?: string }> = ({ t, uid, open = 1, slit = 0.3, look = [0, 0], glow = 0.6, refl, mood }) => {
  const o = clamp(open * ((t % 120) < 7 ? Math.abs((t % 120) - 3.5) / 3.5 : 1)), ix = 960 + look[0] * 130, iy = 540 + look[1] * 70, fc = fireC(glow);
  const lid = `M290,560 C500,${560 - 440 * o} 1360,${520 - 420 * o} 1640,540 C1400,${540 + 340 * o} 560,${560 + 330 * o} 290,560Z`;
  return <g>
    <rect x={-300} y={-300} width={2520} height={1680} fill={SCALE_D} />
    {Array.from({ length: 170 }, (_, i) => { const row = Math.floor(i / 17), x = -40 + (i % 17) * 125 + (row % 2) * 62, y = -20 + row * 122; const d = Math.hypot((x - 960) / 1.6, y - 540); if (d < 250) return null; const r = 66; return <g key={i} transform={`translate(${x},${y}) rotate(${Math.atan2(y - 540, x - 960) * 180 / Math.PI})`}>{rnd(i) > 0.6 && <path d={`M4,${-r} Q${r * 1.35},0 4,${r}`} fill="none" stroke={fc} strokeWidth={17} opacity={glow * (0.5 + 0.4 * Math.sin(t / 13 + i))} />}<path d={`M0,${-r} Q${r * 1.5},0 0,${r} Q${-r * 0.6},0 0,${-r}Z`} fill={y < 500 ? '#43283a' : '#33202b'} stroke={INK} strokeWidth={6} /><path d={`M${r * 0.2},${-r * 0.75} Q${r * 0.95},0 ${r * 0.2},${r * 0.75}`} fill="none" stroke={y < 500 ? '#77607e' : SCALE_H} strokeWidth={5} /></g>; })}
    <path d={`M220,560 C440,0 1420,-10 1710,540 C1430,1040 500,1050 220,560Z`} fill="#1a0c14" stroke={INK} strokeWidth={14} />
    <Glow id={uid + 'o'} x={960} y={540} r={820} ry={480} c={GOLD} o={0.35 * o} />
    <clipPath id={uid + 'c'}><path d={lid} /></clipPath>
    <radialGradient id={uid + 'i'}><stop offset="0" stopColor="#fff2a8" /><stop offset="0.45" stopColor="#ffbb2e" /><stop offset="0.8" stopColor="#d35a0c" /><stop offset="1" stopColor="#5a1606" /></radialGradient>
    <g clipPath={`url(#${uid}c)`}>
      <rect width={1920} height={1080} fill="#8a3406" />
      <circle cx={ix} cy={iy} r={460} fill={`url(#${uid}i)`} />
      {Array.from({ length: 80 }, (_, i) => { const a = i / 80 * Math.PI * 2 + rnd(i) * 0.05, r0 = 150 + rnd(i + 2) * 60, r1 = 300 + rnd(i + 4) * 150; return <path key={i} d={`M${ix + Math.cos(a) * r0},${iy + Math.sin(a) * r0} L${ix + Math.cos(a) * r1},${iy + Math.sin(a) * r1}`} stroke={i % 3 ? '#fff0a0' : '#9a3404'} strokeWidth={5} opacity={0.5} />; })}
      <ellipse cx={ix + look[0] * 24} cy={iy} rx={36 + slit * 190 + Math.sin(t / 23) * 4} ry={360} fill={INK} />
      {refl && <g transform={`translate(${ix + look[0] * 24},${iy})`}>{refl}</g>}
      <ellipse cx={ix - 190} cy={iy - 150} rx={70} ry={48} fill="#fff" opacity={0.92} />
      <circle cx={ix + 170} cy={iy + 120} r={20} fill="#fff" opacity={0.7} />
      <path d={lid} fill="none" stroke="#2a0c08" strokeWidth={60} opacity={0.6} />
    </g>
    <path d={`M290,560 C500,${560 - 450 * o} 1360,${520 - 430 * o} 1640,540`} fill="none" stroke="#6a3c48" strokeWidth={46} strokeLinecap="round" />
    <path d={`M290,560 C560,${560 + 345 * o} 1400,${540 + 352 * o} 1640,540`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d={mood === 'angry' ? 'M190,110 C600,60 1200,190 1760,420 C1200,260 640,190 190,110Z' : mood === 'worry' ? 'M190,300 C500,30 1100,-10 1760,150 C1150,110 640,140 190,300Z' : 'M190,250 C520,0 1300,-20 1770,260 C1300,110 600,110 190,250Z'} fill="#4a2a3a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
  </g>;
};

/** Close on her throat: big scales, the light inside breathes. glow = calm. */
export const Throat: React.FC<{ t: number; uid: string; glow?: number; wound?: boolean }> = ({ t, uid, glow = 0.8 }) => {
  const fc = fireC(glow), pulse = 0.75 + 0.25 * Math.sin(t / (glow > 0.5 ? 16 : 6));
  return <g>
    <rect x={-300} y={-300} width={2520} height={1680} fill="#140a12" />
    <Glow id={uid + 'a'} x={960} y={620} r={1100} ry={700} c={fc} o={glow * pulse + 0.15} />
    <clipPath id={uid + 'n'}><path d="M-300,320 C300,180 900,240 1300,400 C1650,520 1900,480 2300,400 V900 C1800,1040 1300,1100 800,1010 C400,940 100,1000 -300,1200Z" /></clipPath>
    <g clipPath={`url(#${uid}n)`}>{Array.from({ length: 70 }, (_, i) => { const row = Math.floor(i / 10), x = -80 + (i % 10) * 230 + (row % 2) * 115, y = -40 + row * 180 + Math.sin((x) / 500) * 60 + Math.sin(t / 27) * 8; const hot = 1 - clamp(Math.hypot((x - 960) / 900, (y - 620) / 520)); return <g key={i} transform={`translate(${x},${y})`}>
      <path d="M-122,-20 Q-100,120 0,160 Q100,120 122,-20" fill="none" stroke={fc} strokeWidth={30} opacity={glow * pulse * (0.3 + 0.7 * hot)} />
      <path d="M-112,-40 Q-96,100 0,142 Q96,100 112,-40 Q0,-100 -112,-40Z" fill={mix('#2b1a26', '#6a2c2a', hot * glow)} stroke={INK} strokeWidth={8} />
      <path d="M-90,-30 Q-74,80 0,116" fill="none" stroke={row < 3 ? '#7a5a72' : '#8a4a40'} strokeWidth={9} opacity={0.8} />
      <path d="M0,-50 L0,90" stroke={INK} strokeWidth={5} opacity={0.5} />
    </g>; })}</g>
    <path d="M-300,320 C300,180 900,240 1300,400 C1650,520 1900,480 2300,400" fill="none" stroke={SNOW} strokeWidth={16} opacity={0.7} />
    <path d="M2300,900 C1800,1040 1300,1100 800,1010 C400,940 100,1000 -300,1200" fill="none" stroke={fc} strokeWidth={14} opacity={0.3 + 0.6 * glow} />
    {Array.from({ length: 9 }, (_, i) => { const x = 40 + i * 140, y = 150 + 150 * Math.pow(i / 8, 2) - 70 * Math.sin(i / 8 * Math.PI); return <path key={i} d={`M${x},${y} l20,${-92 + i * 3} l66,${110}Z`} fill="#4a2b33" stroke={INK} strokeWidth={8} strokeLinejoin="round" />; })}
    <g transform={`translate(2050,230) scale(-2.3,2.3) rotate(16)`}><Head t={t} uid={uid + 'hd'} glow={glow} smoke={0} eye={0.9} mood="worry" /></g>
  </g>;
};
