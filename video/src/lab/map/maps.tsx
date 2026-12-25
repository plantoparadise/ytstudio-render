// Maps that live: the continent (true shapes, Mercator), the close map of Lake of the Woods, and the flawed paper map of 1755.
import React from 'react';
import { XY } from '../../atlas/geo';
import { Face, Mood, mix, pop } from '../../atlas/Atlas';
import { ANGLE_L, BORDER, FAR, ISLES, LAKE, LP, P2, SALISH, USLAND, path } from './geo';
import { COL, HEAD, INK, Txt, Who, ease, rnd } from './kit';
import { Pine } from './sets';

export type MFace = { c: string; lon: number; lat: number; s?: number; mood?: Mood; look?: [number, number]; mood2?: Mood; at?: number };
export type Route = { pts: [number, number][]; at?: number; end?: number; v?: string; c?: string; block?: number };
export type Line = { pts: [number, number][]; at?: number; end?: number; c?: string; w?: number; dash?: boolean };
export type Mark = { lon: number; lat: number; at?: number; t?: string; r?: number; c?: string; x?: boolean };
export type MapP = { f: number; t: number; dur: number; faces?: MFace[]; routes?: Route[]; lines?: Line[]; marks?: Mark[]; glow?: string[]; lakes?: [number, number][][]; by?: string; amp?: number; weather?: string };

const faceSkin: Record<string, string> = { usa: COL.usa, can: COL.can, angle: COL.angle, gbr: COL.gbr, mb: COL.can, mn: COL.usa, mex: '#4fb86a', fra: '#7d6bff' };
/** Position on a polyline, k in 0..1. */
const along = (p: P2[], k: number): [P2, number] => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), T = L.reduce((a, b) => a + b, 0); let d = k * T; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const u = Math.min(1, d / (L[i] || 1)), a = p[i], b = p[i + 1]; return [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], b[0] >= a[0] ? 1 : -1]; } d -= L[i]; } return [p[0], 1]; };
const partial = (p: P2[], k: number) => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), T = L.reduce((a, b) => a + b, 0); let d = k * T; const out: P2[] = [p[0]]; for (let i = 0; i < L.length && d > 0; i++) { const u = Math.min(1, d / (L[i] || 1)); out.push([p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u]); d -= L[i]; } return path(out, false); };

export const Vehicle: React.FC<{ n: string; t: number; dir?: number }> = ({ n, t, dir = 1 }) => {
  const wheel = (x: number) => <g transform={`translate(${x},0) rotate(${t * 14 * dir})`}><circle r={17} fill="#20222f" stroke={INK} strokeWidth={4} /><path d="M-9,0 H9 M0,-9 V9" stroke="#cfd5e4" strokeWidth={4} /></g>;
  const b = Math.sin(t / 2) * 1.6;
  if (n === 'boat') return <g transform={`scale(${dir},1) rotate(${Math.sin(t / 7) * 4})`}><path d="M-56,-18 H60 L40,12 H-44Z" fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-24} y={-46} width={44} height={28} rx={5} fill="#ff8a3d" stroke={INK} strokeWidth={5} /><path d={`M-60,14 q-20,-8 -40,0 t-40,0`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} /></g>;
  if (n === 'plane') return <g transform={`scale(${dir},1) translate(0,${-24 + Math.sin(t / 9) * 6})`}><ellipse rx={66} ry={17} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-8,-4 L-30,-52 H0 L24,-4Z M-50,-6 L-70,-36 H-52 L-34,-8Z" fill="#e8394b" stroke={INK} strokeWidth={5} /><path d={`M70,${-20 * Math.cos(t * 2)} V${20 * Math.cos(t * 2)}`} stroke={INK} strokeWidth={6} /></g>;
  if (n === 'ship') return <g transform={`scale(${dir},1) rotate(${Math.sin(t / 9) * 3})`}><path d="M-80,-14 H86 L62,20 H-62Z" fill="#6b4630" stroke={INK} strokeWidth={5} />{[-40, 8, 50].map((x, i) => <g key={x}><path d={`M${x},-14 V-108`} stroke={INK} strokeWidth={5} /><path d={`M${x - 24},-96 q30,${10 + Math.sin(t / 8 + i) * 4} 48,0 v46 q-22,12 -48,0Z`} fill="#fdf4e0" stroke={INK} strokeWidth={4} /></g>)}</g>;
  if (n === 'walk') return <g><circle cy={-34} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><path d={`M0,-14 V6 M0,6 l${-12 * Math.sin(t / 3)},20 M0,6 l${12 * Math.sin(t / 3)},20`} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>;
  const bus = n === 'bus', c = bus ? '#ffc21f' : n === 'truck' ? '#e8462f' : n === 'jeep' ? '#59764a' : '#35b5a4';
  return <g transform={`scale(${dir},1) translate(0,${-18 + b})`}>
    {bus ? <><rect x={-84} y={-66} width={168} height={66} rx={14} fill={c} stroke={INK} strokeWidth={5} />{[-72, -36, 0, 36].map((x) => <rect key={x} x={x} y={-56} width={28} height={24} rx={4} fill="#bfe9ff" stroke={INK} strokeWidth={4} />)}<path d="M-84,-20 H84" stroke={INK} strokeWidth={5} /></>
      : <><path d="M-70,0 V-34 H-14 L-2,-62 H38 L56,-34 L72,-28 V0Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M4,-52 H32 L44,-34 H-4Z" fill="#bfe9ff" stroke={INK} strokeWidth={4} /><rect x={62} y={-22} width={10} height={10} fill="#fff6c4" /></>}
    <g transform="translate(0,2)">{wheel(-44)}{wheel(46)}</g></g>;
};

const MapFace: React.FC<{ a: MFace; p: P2; t: number; unit: number; talk: number; i: number; f: number; late: boolean }> = ({ a, p, t, unit, talk, i, f, late }) => { const k = pop(f, 0, 10), bl = (t + i * 41) % 104;
  return <g transform={`translate(${p[0]},${p[1] - Math.abs(talk) * 6 * unit}) scale(${(a.s ?? 1) * unit * (0.9 + 0.1 * k) * (1 + talk * 0.08)})`}><Face mood={(late && a.mood2) || a.mood || 'happy'} look={a.look ?? [0, 0]} talk={talk} blink={bl < 6 ? 1 - Math.abs(bl - 3) / 3 : 0} skin={faceSkin[a.c] ?? '#ffb52e'} f={t} /></g>; };

/** Lines, routes and marks, in map units; u = map units per screen pixel. */
const Overlay: React.FC<MapP & { P: (lon: number, lat: number) => P2; u: number }> = ({ P, u, f, t, dur, routes, lines, marks }) => <>
  {lines?.map((l, i) => { const k = ease(f, (l.at ?? 0) * dur, (l.end ?? 0.8) * dur); if (k <= 0) return null; const d = partial(l.pts.map(([a, b]) => P(a, b)), k);
    return <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#fff" strokeWidth={((l.w ?? 9) + 9) * u} /><path d={d} stroke={l.c ?? '#d5202f'} strokeWidth={(l.w ?? 9) * u} strokeDasharray={l.dash ? `${22 * u} ${18 * u}` : undefined} strokeDashoffset={-t * u} /></g>; })}
  {routes?.map((r, i) => { const pts = r.pts.map(([a, b]) => P(a, b)), k = Math.min(r.block ?? 1, ease(f, (r.at ?? 0) * dur, (r.end ?? 1) * dur) * (r.block ?? 1)), [q, dir] = along(pts, k);
    return <g key={i}><path d={path(pts, false)} fill="none" stroke={INK} strokeWidth={17 * u} strokeLinecap="round" strokeDasharray={`${2 * u} ${30 * u}`} opacity={0.5} /><path d={partial(pts, Math.max(0.001, k))} fill="none" stroke={r.c ?? '#fff'} strokeWidth={10 * u} strokeDasharray={`${18 * u} ${14 * u}`} strokeLinecap="round" />
      <g transform={`translate(${q[0]},${q[1]}) scale(${u * 1.7})`}><Vehicle n={r.v ?? 'car'} t={t} dir={dir} /></g>
      {r.block !== undefined && k >= r.block - 0.001 && <g transform={`translate(${q[0] + 90 * u * dir},${q[1] - 60 * u}) scale(${u * pop(f, (r.end ?? 1) * dur - 4, 8)})`}><circle r={46} fill="#e8394b" stroke="#fff" strokeWidth={9} /><rect x={-28} y={-8} width={56} height={16} fill="#fff" /></g>}</g>; })}
  {marks?.map((m, i) => { const a = (m.at ?? 0) * dur; if (f < a) return null; const [x, y] = P(m.lon, m.lat), k = pop(f, a, 9), ph = ((t + i * 9) % 36) / 36;
    return <g key={i} transform={`translate(${x},${y}) scale(${u})`}>
      {m.x ? <g transform={`scale(${k})`}><path d="M-34,-34 L34,34 M34,-34 L-34,34" stroke="#fff" strokeWidth={28} strokeLinecap="round" /><path d="M-34,-34 L34,34 M34,-34 L-34,34" stroke="#d5202f" strokeWidth={15} strokeLinecap="round" /></g>
        : <><circle r={(m.r ?? 50) * (0.7 + ph * 0.8)} fill="none" stroke={m.c ?? '#ffe14a'} strokeWidth={9 * (1 - ph)} /><circle r={(m.r ?? 50) * 0.7 * k} fill="none" stroke={m.c ?? '#ffe14a'} strokeWidth={8} /></>}
      {m.t && <g transform={`translate(0,${-(m.r ?? 50) - 40}) scale(${k * 1.5})`}><rect x={-m.t.length * 15 - 18} y={-40} width={m.t.length * 30 + 36} height={54} rx={12} fill="#fff6dd" stroke={INK} strokeWidth={5} /><Txt y={-1} s={36} c={INK} w={0.1}>{m.t}</Txt></g>}</g>; })}
</>;

const Ripples: React.FC<{ t: number; n: number; x0: number; y0: number; w: number; h: number; u: number }> = ({ t, n, x0, y0, w, h, u }) => <g fill="none" stroke="#fff" strokeWidth={3 * u} strokeLinecap="round">{Array.from({ length: n }, (_, i) => { const x = x0 + rnd(i, 1) * w + Math.sin(t / 25 + i) * 20 * u, y = y0 + rnd(i, 2) * h; return <path key={i} d={`M${x},${y} q${12 * u},${-9 * u} ${24 * u},0 t${24 * u},0`} opacity={0.25 + 0.2 * Math.sin(t / 13 + i * 2)} />; })}</g>;
const Clouds: React.FC<{ t: number }> = ({ t }) => <g>{[0, 1, 2].map((i) => { const x = ((i * 820 + t * 1.3) % 2500) - 300, y = 90 + i * 330 + rnd(i) * 80; return <g key={i} transform={`translate(${x},${y}) scale(${0.8 + rnd(i, 3) * 0.5})`}><g transform="translate(90,130)" fill="#031229" opacity={0.14}><ellipse rx={130} ry={40} /><circle cx={30} cy={-24} r={62} /></g><g fill="#fff" opacity={0.55}><ellipse rx={130} ry={38} /><circle cx={-40} cy={-24} r={46} /><circle cx={30} cy={-34} r={62} /></g></g>; })}</g>;

/** The continent. cam = [lon, lat, zoom, lon2, lat2, zoom2]. */
export const World: React.FC<MapP & { cam: number[] }> = (p) => {
  const { f, t, dur, cam, faces, glow = [] } = p, [lo, la, z1, lo2 = lo, la2 = la, z2 = z1 * 1.08] = cam, e = ease(f, 0, dur), z = z1 * Math.pow(z2 / z1, e), a = XY(lo, la), b = XY(lo2, la2), U = 1920 / 6283.2, k = z * U, u = 1 / k;
  const cx = a[0] + (b[0] - a[0]) * e, cy = a[1] + (b[1] - a[1]) * e, S = FAR(), near = z1 >= 10 ? SALISH() : null;
  const land = (d: string, c: string, id: string) => { const lit = glow.includes(id); return <g>{[3, 2, 1].map((j) => <path key={j} d={d} transform={`translate(${j * 2.6 * u},${j * 4.2 * u})`} fill={mix(c, INK, 0.55)} />)}<path d={d} fill={lit ? mix(c, '#ffffff', 0.18 + 0.12 * Math.sin(t / 5)) : c} stroke={lit ? '#fff' : INK} strokeWidth={(lit ? 7 : 3) * u} strokeLinejoin="round" /></g>; };
  return <g><radialGradient id="sea" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#3fb7c9" /><stop offset="1" stopColor="#135a86" /></radialGradient><rect width={1920} height={1080} fill="url(#sea)" />
    <Ripples t={t} n={90} x0={0} y0={0} w={1900} h={1080} u={1} />
    <g transform={`translate(960,540) scale(${k}) translate(${-cx},${-cy})`}>
      {near && lo < -120 ? <>{land(near.can, COL.can, 'can')}{land(near.usa, COL.usa, 'usa')}{glow.includes('tip') && <path d={near.tip} fill="#ffe14a" stroke="#fff" strokeWidth={(7 + 3 * Math.sin(t / 5)) * u} />}</>
        : <>{land(S.rest, '#d8cfa8', 'rest')}{land(S.mex, '#5cbf74', 'mex')}{land(S.can, COL.can, 'can')}{land(S.usa, COL.usa, 'usa')}{land(S.gbr, COL.gbr, 'gbr')}{land(S.fra, '#7d6bff', 'fra')}</>}
      {p.lakes?.map((l, i) => <path key={i} d={path(l.map(([a, b]) => XY(a, b)))} fill="#2f9fc0" stroke={INK} strokeWidth={4 * u} strokeLinejoin="round" />)}
      <Overlay {...p} P={XY} u={u} />
      {faces?.map((q, i) => <MapFace key={i} late={f >= (q.at ?? 0.55) * dur} a={q} p={XY(q.lon, q.lat)} t={t} unit={u * 2.3} i={i} f={f} talk={p.by === q.c ? p.amp ?? 0 : 0} />)}
    </g>
    <Clouds t={t} />
  </g>;
};

const TREES = Array.from({ length: 1500 }, (_, i) => ({ x: rnd(i, 51) * 3000 - 540, y: rnd(i, 52) * 1800 - 360, h: 30 + rnd(i, 53) * 34 }));
const inPoly = (x: number, y: number, p: P2[]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
let trees: typeof TREES | null = null;
const dryTrees = () => (trees ??= TREES.filter((q) => (!inPoly(q.x, q.y, LAKE) && !inPoly(q.x, q.y - q.h, LAKE)) || inPoly(q.x, q.y - 8, ANGLE_L)).sort((a, b) => a.y - b.y).filter((_, i) => i % 2 === 0));

/** Lake of the Woods, close up. cam = [x, y, zoom, x2, y2, zoom2] given as [lon, lat, zoom, ...]. */
export const Woods: React.FC<MapP & { cam: number[]; winter?: boolean; line?: boolean; cut?: number; paint?: number }> = (p) => {
  const { f, t, dur, cam, faces, winter, line = true, cut, paint } = p, [lo, la, z1, lo2 = lo, la2 = la, z2 = z1 * 1.08] = cam, e = ease(f, 0, dur), z = z1 * Math.pow(z2 / z1, e), a = LP(lo, la), b = LP(lo2, la2);
  const cx = a[0] + (b[0] - a[0]) * e, cy = a[1] + (b[1] - a[1]) * e, u = 1 / z, ld = winter ? '#e9f1f8' : '#8fc46a', water = winter ? '#a9cbe6' : '#2f8fc0';
  const ang = path(ANGLE_L), manitoba = winter ? '#f2e4e4' : '#d9a08c', usc = winter ? '#dbe8fb' : '#9cc0e8', up = paint === undefined ? 0 : ease(f, paint * dur, paint * dur + 18);
  return <g><rect width={1920} height={1080} fill={ld} />
    <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
      <rect x={-1500} y={-900} width={5000} height={3000} fill={ld} />
      <path d={path([[-1500, -900], LP(-95.16, 49.9), LP(-95.16, 49.0), [-1500, LP(-95, 49)[1]]])} fill={manitoba} />
      <path d={path(USLAND)} fill={usc} />
      <path d={path(LAKE)} fill={water} stroke={INK} strokeWidth={6 * u} strokeLinejoin="round" />
      <path d={path(LAKE)} fill="none" stroke="#fff" strokeWidth={16 * u} opacity={0.3} />
      <Ripples t={t} n={winter ? 25 : 80} x0={420} y0={-250} w={1100} h={1200} u={u} />
      {ISLES.map((q, i) => <g key={i}><ellipse cx={q.p[0] + 4} cy={q.p[1] + 7} rx={q.r} ry={q.r * 0.62} fill="#0d3a55" opacity={0.4} /><ellipse cx={q.p[0]} cy={q.p[1]} rx={q.r} ry={q.r * 0.62} fill={ld} stroke={INK} strokeWidth={3 * u} /></g>)}
      {[3, 2, 1].map((j) => <path key={j} d={ang} transform={`translate(${j * 3},${j * 5})`} fill="#8a5a12" />)}
      <path d={ang} fill={up > 0 ? mix('#ffc24d', '#4d86f7', up) : '#ffc24d'} stroke="#fff" strokeWidth={(9 + 3 * Math.sin(t / 6)) * u} strokeLinejoin="round" /><path d={ang} fill="none" stroke={INK} strokeWidth={4 * u} />
      {dryTrees().map((q, i) => <Pine key={i} x={q.x} y={q.y} h={q.h * (inPoly(q.x, q.y - 8, ANGLE_L) ? 0.62 : 1)} c={inPoly(q.x, q.y - 8, ANGLE_L) ? '#8a7a1e' : '#2f7452'} snow={winter} />)}
      {line && <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={cut !== undefined ? partial(BORDER, ease(f, cut * dur, cut * dur + dur * 0.55)) : path(BORDER, false)} stroke="#fff" strokeWidth={17 * u} /><path d={cut !== undefined ? partial(BORDER, ease(f, cut * dur, cut * dur + dur * 0.55)) : path(BORDER, false)} stroke="#d5202f" strokeWidth={8 * u} strokeDasharray={`${24 * u} ${13 * u}`} strokeDashoffset={-t * u * 0.7} /></g>}
      {[['CANADA', -95.36, 49.1, 60], ['U.S.A.', -95.43, 48.93, 66], ['CANADA', -94.42, 49.4, 50]].map(([w, lo3, la3, sz], i) => { const q = LP(lo3 as number, la3 as number); return <g key={i} transform={`translate(${q[0]},${q[1]})`} opacity={0.92}><Txt s={sz as number} font={HEAD} c="#fff" w={(sz as number) * 0.16}>{w}</Txt></g>; })}
      <Overlay {...p} P={LP} u={u} />
      {faces?.map((q, i) => <MapFace key={i} late={f >= (q.at ?? 0.55) * dur} a={q} p={LP(q.lon, q.lat)} t={t} unit={u * 1.7} i={i} f={f} talk={p.by === q.c || (p.by === 'canada' && q.c === 'mb') || (p.by === 'usa' && q.c === 'mn') ? p.amp ?? 0 : 0} />)}
    </g>
    <Clouds t={t} />
  </g>;
};

/** The paper map of 1755 as a drawing: true coast, an oval lake and a river that runs much too far north. */
export const OldMap: React.FC<{ f: number; t: number; dur: number; step?: string }> = ({ f, t, dur, step }) => {
  const S = FAR(), k = 1.25 * 1920 / 6283.2, c = XY(-82, 43), P = (lo: number, la: number): P2 => { const q = XY(lo, la); return [960 + (q[0] - c[0]) * k, 540 + (q[1] - c[1]) * k]; };
  const lake = P(-95, 49.4), river: P2[] = [P(-89.5, 29.2), P(-91.3, 32), P(-90, 35), P(-89.4, 37.2), P(-91.5, 40), P(-90.8, 43), P(-93.5, 45), P(-95.5, 47.5), P(-97.5, 50.2)];
  const truth: P2[] = [P(-89.5, 29.2), P(-91.3, 32), P(-90, 35), P(-89.4, 37.2), P(-91.5, 40), P(-90.8, 43), P(-93.2, 45), P(-94.6, 46.4), P(-95.2, 47.2)];
  const west = step === 'west' ? ease(f, dur * 0.15, dur * 0.75) : step === 'miss' || step === 'truth' ? 1 : 0, tr = step === 'truth' ? ease(f, dur * 0.2, dur * 0.75) : 0;
  const dline: P2[] = [[lake[0] - 40, lake[1] - 14], [lake[0] - 300, lake[1] - 14]];
  const tip = west ? along(dline, west)[0] : lake;
  return <g>
    <g transform="translate(960,540) rotate(-1.2) translate(-960,-540)"><rect x={146} y={88} width={1660} height={940} rx={14} fill="#000" opacity={0.35} /><rect x={130} y={68} width={1660} height={940} rx={14} fill="#eddcab" stroke="#8a6b3c" strokeWidth={10} />
      <clipPath id="parch"><rect x={150} y={88} width={1620} height={900} /></clipPath>
      <g clipPath="url(#parch)">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${150 + i * 203},88 V988 M150,${88 + i * 113} H1770`} stroke="#b99a62" strokeWidth={2} opacity={0.6} />)}
        <g transform={`translate(960,540) scale(${k}) translate(${-c[0]},${-c[1]})`}><path d={S.can + S.usa + S.mex} fill="#d9bd80" stroke="#6b4c26" strokeWidth={3.5 / k} /></g>
        <path d={path(river, false)} fill="none" stroke="#3f7f99" strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" opacity={1 - tr * 0.65} strokeDasharray={tr > 0.5 ? '18 16' : undefined} />
        {tr > 0 && <path d={partial(truth, tr)} fill="none" stroke="#1668c4" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />}
        <ellipse cx={lake[0]} cy={lake[1]} rx={46} ry={30} fill="#7fb6c9" stroke="#2f5f72" strokeWidth={6} />
        {west > 0 && <><path d={partial(dline, west)} fill="none" stroke="#b0202c" strokeWidth={10} strokeDasharray="26 12" /></>}
        {step === 'miss' && f > dur * 0.45 && <g transform={`translate(${P(-97.5, 50.2)[0]},${lake[1] - 14}) scale(${pop(f, dur * 0.45, 9)})`}><circle r={62} fill="none" stroke="#b0202c" strokeWidth={10} /></g>}
        {step === 'truth' && f > dur * 0.7 && <g transform={`translate(${P(-95.2, 47.2)[0]},${P(-95.2, 47.2)[1]}) scale(${pop(f, dur * 0.7, 9)})`}><circle r={46} fill="none" stroke="#1668c4" strokeWidth={10} /></g>}
        <g transform="translate(1520,780)"><circle r={96} fill="none" stroke="#6b4c26" strokeWidth={4} /><path d={`M0,-120 L20,-20 L120,0 L20,20 L0,120 L-20,20 L-120,0 L-20,-20Z`} fill="#8a6b3c" transform={`rotate(${Math.sin(t / 30) * 4})`} /><Txt y={-132} s={44} c="#6b4c26" o="#eddcab" font={HEAD}>N</Txt></g>
        {[0, 1].map((i) => <path key={i} d={`M${1500 + i * 90},${430 + i * 110} q20,-18 40,0 t40,0 t40,0`} fill="none" stroke="#3f7f99" strokeWidth={5} />)}
      </g></g>
    {(step === 'west' || step === 'draw') && <g transform={`translate(${step === 'draw' ? along(river, ease(f, 0, dur * 0.85))[0][0] : tip[0]},${step === 'draw' ? along(river, ease(f, 0, dur * 0.85))[0][1] : tip[1]}) rotate(${24 + Math.sin(t / 3) * 6})`}><path d="M0,0 C-40,-60 -20,-170 40,-240 C66,-160 46,-80 10,-10Z" fill="#fdf6e8" stroke={INK} strokeWidth={6} /><path d="M0,0 L30,-200" stroke={INK} strokeWidth={5} /></g>}
  </g>;
};

/** Night map: the little piece of the U.S. that glows on the wrong side. First shot of the film and look of the thumbnail. cam = [lon, lat, zoom, lon2, lat2, zoom2]. */
export const NightMap: React.FC<{ f: number; t: number; dur: number; cam: number[]; circle?: number; names?: boolean }> = ({ f, t, dur, cam, circle = 1, names = true }) => {
  const [lo, la, z1, lo2 = lo, la2 = la, z2 = z1 * 1.08] = cam, e = ease(f, 0, dur), z = z1 * Math.pow(z2 / z1, e), a = LP(lo, la), b = LP(lo2, la2), cx = a[0] + (b[0] - a[0]) * e, cy = a[1] + (b[1] - a[1]) * e, u = 1 / z, ang = path(ANGLE_L), m = LP(-95.07, 49.245), pulse = 0.5 + 0.5 * Math.sin(t / 7);
  return <g><rect width={1920} height={1080} fill="#571019" />
    <radialGradient id="nmg"><stop offset="0" stopColor="#58b4ff" stopOpacity={0.95} /><stop offset="0.5" stopColor="#2f7dff" stopOpacity={0.4} /><stop offset="1" stopColor="#2f7dff" stopOpacity={0} /></radialGradient>
    <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
      <rect x={-2500} y={-1900} width={7000} height={5000} fill="#651420" />
      <path d={path(USLAND)} fill="#1d57c9" stroke="#8fc0ff" strokeWidth={5 * u} />
      <path d={path(LAKE)} fill="#0a1630" stroke="#c9566a" strokeWidth={4 * u} strokeLinejoin="round" />
      {ISLES.map((q, i) => <ellipse key={i} cx={q.p[0]} cy={q.p[1]} rx={q.r} ry={q.r * 0.62} fill="#33203a" />)}
      <circle cx={m[0]} cy={m[1]} r={480 + 40 * pulse} fill="url(#nmg)" />
      <path d={path(BORDER, false)} fill="none" stroke="#fff" strokeWidth={7 * u} strokeDasharray={`${22 * u} ${16 * u}`} strokeLinejoin="round" opacity={0.9} />
      <path d={ang} fill="#3d8bff" stroke="#fff" strokeWidth={11 * u} strokeLinejoin="round" />
      {circle > 0 && <ellipse cx={m[0]} cy={m[1]} rx={222 * circle} ry={345 * circle} fill="none" stroke="#ffe22e" strokeWidth={22 * u} />}
    </g>
    {names && <><Txt x={960 + (LP(-95.72, 49.075)[0] - cx) * z} y={540 + (LP(-95.72, 49.075)[1] - cy) * z} s={120} font={HEAD} c="#ff8f9d" o="#2b070d" w={20}>CANADA</Txt><Txt x={960 + (LP(-95.72, 48.855)[0] - cx) * z} y={540 + (LP(-95.72, 48.855)[1] - cy) * z} s={120} font={HEAD} c="#cfe3ff" o="#08183d" w={20}>U.S.A.</Txt></>}
  </g>;
};
