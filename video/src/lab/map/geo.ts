// Map data of the "map" show: true country silhouettes (Natural Earth) and the hand-drawn close map of Lake of the Woods.
import { feature } from 'topojson-client';
import w50 from 'world-atlas/countries-50m.json';
import w10 from 'world-atlas/countries-10m.json';
import { XY } from '../../atlas/geo';
export type P2 = [number, number];
const W = w50 as any;
const polysOf = (name: string): P2[][][] => { const g = (feature(W, W.objects.countries.geometries.find((x: any) => x.properties.name === name)) as any).geometry; return g.type === 'Polygon' ? [g.coordinates] : g.coordinates; };
export const path = (pts: P2[], close = true, min = 0) => { const o: P2[] = [pts[0]]; for (const p of pts) { const q = o[o.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= min) o.push(p); } return 'M' + o.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + (close ? 'Z' : ''); };
const merc = (r: P2[]) => { let off = 0, was = r[0][0]; return r.map((q) => { if (q[0] - was > 180) off -= 360; else if (q[0] - was < -180) off += 360; was = q[0]; return XY(q[0] + off, Math.max(-84, Math.min(84, q[1]))); }); };
const centre = (r: P2[]): P2 => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length];
const span = (r: P2[]) => { const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); };

/** World pieces for the far map (mercator units of the atlas engine). */
const land = (name: string, min: number, keep = 0.5) => polysOf(name).filter((p) => span(p[0]) > keep).map((p) => path(merc(p[0]), true, min)).join('');
let far: Record<string, string> | null = null;
export const FAR = () => (far ??= {
  usa: land('United States of America', 0.7, 0.6), can: land('Canada', 1.1, 3), mex: land('Mexico', 1, 1),
  gbr: land('United Kingdom', 0.3, 0.1), fra: land('France', 0.7, 1),
  rest: ['Greenland', 'Cuba', 'Guatemala', 'Honduras', 'Nicaragua', 'Costa Rica', 'Panama', 'Colombia', 'Venezuela', 'Dominican Rep.', 'Haiti', 'Belize', 'El Salvador', 'Iceland', 'Ireland', 'Spain', 'Portugal', 'Germany', 'Italy', 'Belgium', 'Netherlands', 'Norway', 'Morocco', 'Russia'].map((n) => land(n, 1.6, 3)).join(''),
});

/** The Angle's mainland (the little chimney above the 49th parallel). */
export const ANGLE: P2[] = [[-95.153, 49.09], [-95.155, 49.2], [-95.158, 49.3], [-95.16, 49.384], [-95.11, 49.362], [-95.06, 49.372], [-95.0, 49.355], [-94.955, 49.318], [-94.99, 49.292], [-95.055, 49.285], [-95.04, 49.25], [-94.985, 49.235], [-94.965, 49.19], [-95.01, 49.172], [-95.0, 49.135], [-95.06, 49.108], [-95.085, 49.075], [-95.125, 49.095]];

// Silhouettes for the characters, fitted so that the feet are at 0,0 and the width is w.
type Sil = { d: string; w: number; h: number; face: P2 };
const fit = (rings: P2[][], w: number, face: P2, min: number): Sil => {
  const m = rings.map(merc), all = m.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = w / (x1 - x0);
  const at = (p: P2): P2 => [(p[0] - (x0 + x1) / 2) * k, (p[1] - y1) * k];
  return { d: m.map((r) => path(r.map(at), true, min)).join(''), w, h: (y1 - y0) * k, face: at(XY(face[0], face[1])) };
};
const boxed = (name: string, box: number[], keep: number) => polysOf(name).map((p) => p[0]).filter((r) => { const c = centre(r); return c[0] > box[0] && c[0] < box[2] && c[1] > box[1] && c[1] < box[3] && span(r) > keep; });
const cache: Record<string, Sil> = {};
export const sil = (id: 'usa' | 'can' | 'gbr' | 'angle'): Sil => (cache[id] ??= id === 'usa' ? fit(boxed('United States of America', [-126, 24, -66, 50], 0.5), 470, [-98, 39], 3.5)
  : id === 'can' ? fit(boxed('Canada', [-142, 40, -50, 73.5], 9), 500, [-101, 58], 4)
  : id === 'gbr' ? fit(boxed('United Kingdom', [-9, 49, 2, 61], 0.1), 250, [-1.9, 53.4], 2.6)
  : fit([ANGLE], 170, [-95.085, 49.255], 1));

// ---------------- close map of the lake (its own flat pixels: 1000 px per degree of longitude)
export const LP = (lon: number, lat: number): P2 => [960 + (lon + 94.9) * 1150, 540 - (lat - 49.18) * 1750];
const L = (a: number[][]) => a.map(([x, y]) => LP(x, y));
export const LAKE = L([[-95.37, 48.93], [-95.3, 49.005], [-95.22, 49.02], [-95.19, 49.07], [-95.153, 49.09], [-95.125, 49.095], [-95.085, 49.075], [-95.06, 49.108], [-95.0, 49.135], [-95.01, 49.172], [-94.965, 49.19], [-94.985, 49.235], [-95.04, 49.25], [-95.055, 49.285], [-94.99, 49.292], [-94.955, 49.318], [-95.0, 49.355], [-95.06, 49.372], [-95.11, 49.362], [-95.16, 49.384], [-95.12, 49.42], [-95.0, 49.4], [-94.9, 49.45], [-94.86, 49.56], [-94.68, 49.62], [-94.55, 49.75], [-94.4, 49.66], [-94.5, 49.52], [-94.3, 49.45], [-94.36, 49.34], [-94.22, 49.26], [-94.34, 49.14], [-94.29, 49.02], [-94.42, 48.96], [-94.45, 48.84], [-94.58, 48.79], [-94.69, 48.778], [-94.76, 48.84], [-94.9, 48.77], [-95.04, 48.86], [-95.2, 48.84], [-95.33, 48.88]]);
/** The real border (Natural Earth 10m): along the 49th parallel, up to the northwest point, round the Angle's water and down to the Rainy River. */
export const BORDER = L([[-97.2, 49.0], [-95.176, 48.993], [-95.162, 49.001], [-95.158, 49.012], [-95.158, 49.109], [-95.162, 49.223], [-95.162, 49.314], [-95.162, 49.369], [-95.104, 49.354], [-94.982, 49.356], [-94.928, 49.346], [-94.856, 49.319], [-94.827, 49.294], [-94.805, 49.211], [-94.805, 49.147], [-94.755, 49.027], [-94.712, 48.915], [-94.712, 48.807], [-94.69, 48.778], [-94.593, 48.726], [-94.481, 48.701], [-94.312, 48.714], [-93.8, 48.53], [-92.8, 48.5]]);
export const USLAND = [...BORDER, ...L([[-92.8, 47], [-97.2, 47]])];
export const ANGLE_L = L(ANGLE);
export const ISLES = [[-94.93, 49.31, 26], [-94.9, 49.24, 17], [-94.87, 49.33, 14], [-94.82, 49.42, 30], [-94.7, 49.34, 22], [-94.62, 49.5, 34], [-94.55, 49.36, 16], [-94.78, 49.16, 12], [-94.6, 49.2, 24], [-94.47, 49.12, 15], [-94.66, 49.03, 10], [-94.95, 49.02, 9], [-94.72, 49.54, 18], [-94.45, 49.28, 20]].map(([x, y, r]) => ({ p: LP(x, y), r }));

/** Close coast of the Salish Sea (Natural Earth 10m): fine near Point Roberts and the San Juan Islands, rough far away. */
let salish: { usa: string; can: string; tip: string } | null = null;
export const SALISH = () => {
  if (salish) return salish;
  const T = w10 as any, near = (q: P2) => q[0] > -125 && q[0] < -121 && q[1] > 47.3 && q[1] < 50;
  const land = (name: string) => { const g = (feature(T, T.objects.countries.geometries.find((x: any) => x.properties.name === name)) as any).geometry;
    return (g.coordinates as P2[][][]).map((p) => p[0]).filter((r) => r.some((q) => q[0] > -135 && q[0] < -110 && q[1] > 40 && q[1] < 56)).map((r) => { const thin = r.filter((q, i) => near(q) || i % 14 === 0); return { r: thin, d: path(merc(thin), true, 0.004) }; }); };
  const u = land('United States of America'), c = land('Canada');
  return (salish = { usa: u.map((x) => x.d).join(''), can: c.map((x) => x.d).join(''), tip: u.find((x) => x.r.length < 12 && x.r.every((q) => Math.abs(q[0] + 123.06) < 0.06 && Math.abs(q[1] - 48.985) < 0.03))?.d ?? '' });
};
