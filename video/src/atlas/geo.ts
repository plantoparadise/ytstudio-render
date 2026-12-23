// Real map data (Natural Earth, public domain) and the maths that shows a country at its true size anywhere on a Mercator map.
import { geoCentroid, geoCircle, geoClipAntimeridian, geoClipCircle, geoGraticule10, geoPath, geoProjection, geoRotation } from 'd3-geo';
import { feature, merge, mesh } from 'topojson-client';
import w50 from 'world-atlas/countries-50m.json';
import w110 from 'world-atlas/land-110m.json';
type P2 = [number, number]; type Poly = P2[][];
const W = w50 as any, all = W.objects.countries.geometries as any[], byName = (n: string) => { const g = all.find((x) => x.properties.name === n); if (!g) throw new Error('no country ' + n); return g; };
const polys = (g: any): Poly[] => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
export const AFRICA = "Algeria,Angola,Benin,Botswana,Burkina Faso,Burundi,Cameroon,Central African Rep.,Chad,Congo,Dem. Rep. Congo,Djibouti,Egypt,Eq. Guinea,Eritrea,eSwatini,Ethiopia,Gabon,Gambia,Ghana,Guinea,Guinea-Bissau,Côte d'Ivoire,Kenya,Lesotho,Liberia,Libya,Madagascar,Malawi,Mali,Mauritania,Morocco,Mozambique,Namibia,Niger,Nigeria,Rwanda,Senegal,Sierra Leone,Somalia,Somaliland,South Africa,S. Sudan,Sudan,Tanzania,Togo,Tunisia,Uganda,W. Sahara,Zambia,Zimbabwe".split(',').map(byName);

export const K = 1000; // map units: x = K * longitude in radians
export const XY = (lon: number, lat: number): P2 => [K * lon * Math.PI / 180, -K * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))];
// One line/ring as SVG path. Points closer than `min` map units are dropped (invisible, but they make every frame slow).
const line = (pts: P2[], min: number, close: boolean) => {
  const out: P2[] = [pts[0]]; for (const p of pts) { const q = out[out.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= min) out.push(p); }
  if (!close && out.length < 2) out.push(pts[pts.length - 1]);
  return close && out.length < 3 ? '' : 'M' + out.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + (close ? 'Z' : '');
};
const flat = (ring: any[]) => { let off = 0, was = ring[0][0]; return ring.map((q) => { if (q[0] - was > 180) off -= 360; else if (q[0] - was < -180) off += 360; was = q[0]; return XY(q[0] + off, Math.max(-84, Math.min(84.5, q[1]))); }); }; // Siberia crosses the 180 line: keep its ring in one piece
const areas = (g: any, min: number) => polys(g).map((r) => r.map((ring) => line(flat(ring), min, true)).join('')).join('');
const lines = (g: any, min: number) => (g.coordinates as P2[][]).map((l) => line(flat(l), min, false)).join('');
export const landPath = areas(merge(W, all.filter((g) => g.properties.name !== 'Antarctica')), 2);
export const bordersPath = lines(mesh(W, W.objects.countries, (a: any, b: any) => a !== b), 3);
export const africaBorders = lines(mesh(W, { type: 'GeometryCollection', geometries: AFRICA } as any, (a: any, b: any) => a !== b), 1.5);
export const gridPath = [...Array.from({ length: 37 }, (_, i) => `M${XY(i * 10 - 180, 0)[0].toFixed(1)},-3000V3000`), ...Array.from({ length: 17 }, (_, i) => `M-3142,${XY(0, i * 10 - 80)[1].toFixed(1)}H3142`)].join('');

// name on the map, box that keeps the part we use, face place [lon, lat] and face width in km, colour
type Def = { n?: string; box?: number[]; face: P2; w: number; c: string; label: string };
export const C: Record<string, Def> = {
  AFR: { face: [18, 9], w: 2700, c: '#ffab2e', label: 'AFRICA' },
  GRL: { n: 'Greenland', face: [-41, 72.5], w: 850, c: '#d8f1ff', label: 'GREENLAND' },
  USA: { n: 'United States of America', box: [-126, 24, -66, 50], face: [-98, 39.5], w: 1500, c: '#4b8bff', label: 'USA' },
  CHN: { n: 'China', face: [104, 34], w: 1600, c: '#ff5a4d', label: 'CHINA' },
  IND: { n: 'India', face: [79, 22.5], w: 950, c: '#24c58a', label: 'INDIA' },
  JPN: { n: 'Japan', face: [138, 36.3], w: 330, c: '#ff86bd', label: 'JAPAN' },
  FRA: { n: 'France', box: [-6, 41, 10, 52], face: [2.5, 46.7], w: 560, c: '#7d6bff', label: 'FRANCE' },
  ESP: { n: 'Spain', box: [-10, 35.5, 5, 44], face: [-3.6, 40.3], w: 560, c: '#d8456a', label: 'SPAIN' },
  DEU: { n: 'Germany', face: [10.3, 51], w: 440, c: '#4a5170', label: 'GERMANY' },
  ITA: { n: 'Italy', face: [11.6, 44.2], w: 340, c: '#39b54a', label: 'ITALY' },
  GBR: { n: 'United Kingdom', face: [-1.6, 52.8], w: 300, c: '#b455e8', label: 'BRITAIN' },
  RUS: { n: 'Russia', face: [97, 63], w: 1700, c: '#9d86ff', label: 'RUSSIA' },
};
const geo: Record<string, { p: Poly[]; c: P2 }> = {};
export const shape = (id: string) => (geo[id] ??= (() => {
  const d = C[id]; let p = polys(id === 'AFR' ? merge(W, AFRICA) : (feature(W, byName(d.n!)) as any).geometry);
  if (d.box) p = p.filter((q) => { const [x, y] = geoCentroid({ type: 'Polygon', coordinates: q } as any); return x > d.box![0] && x < d.box![2] && y > d.box![1] && y < d.box![3]; });
  return { p, c: geoCentroid({ type: 'MultiPolygon', coordinates: p } as any) as P2 };
})());

// The country carried to another latitude (and turned), drawn by the same Mercator map: this is where it shrinks or grows.
const cache = new Map<string, { d: string; face: P2; unit: number }>();
export const placed = (id: string, lat: number, rot = 0) => {
  const key = `${id}|${lat.toFixed(2)}|${rot.toFixed(1)}`, hit = cache.get(key); if (hit) return hit;
  const { p, c } = shape(id), a = geoRotation([-c[0], -c[1], rot]), b = geoRotation([0, lat]), mv = (q: P2): P2 => { const [x, y] = b(a(q) as P2); return XY(x, Math.max(-84, Math.min(84.5, y))); };
  const o = XY(0, lat), f = (q: P2): P2 => { const [x, y] = mv(q); return [x - o[0], y - o[1]]; };
  const d = p.map((r) => r.map((ring) => line(ring.map((q) => f(q as P2)), 0.7, true)).join('')).join(''), fc = mv(C[id].face), fl = Math.atan(Math.sinh(-fc[1] / K));
  const v = { d, face: [fc[0] - o[0], fc[1] - o[1]] as P2, unit: K / 6371 / Math.cos(fl) }; // unit = map units per km at the face
  if (cache.size > 900) cache.clear(); cache.set(key, v); return v;
};

// Globe that unrolls into the Mercator map (t 0 -> 1).
const land110 = feature(w110 as any, (w110 as any).objects.land) as any;
export const CIRCLES = [-60, -30, 0, 30, 60, 74].flatMap((lat) => Array.from({ length: lat > 70 ? 8 : 12 }, (_, i) => geoCircle().center([lat > 70 ? i * 45 - 157.5 : i * 30 - 165, lat]).radius(5.2)()));
export const morph = (t: number, lon: number, lat: number, scale: number, tx: number, ty: number) => {
  const raw = (l: number, p: number): P2 => { const q = Math.max(-1.466, Math.min(1.466, p)); return [(1 - t) * Math.cos(p) * Math.sin(l) + t * l, (1 - t) * Math.sin(p) + t * Math.log(Math.tan(Math.PI / 4 + q / 2))]; };
  const pr = geoProjection(raw as any).rotate([-lon, -lat]).scale(scale).translate([tx, ty]).preclip((s: any) => (t > 0.995 ? geoClipAntimeridian(s) : t < 0.03 ? (geoClipCircle as any)(((90 + 89 * t) * Math.PI) / 180)(s) : (geoClipCircle as any)(((90 + 89 * t) * Math.PI) / 180)(geoClipAntimeridian(s)))).precision(0.4), g = geoPath(pr);
  const one = (id: string) => g({ type: 'MultiPolygon', coordinates: shape(id).p } as any) ?? '';
  return { land: g(land110) ?? '', grid: g(geoGraticule10()) ?? '', ball: g({ type: 'Sphere' }) ?? '', circles: CIRCLES.map((c) => g(c) ?? ''), one, at: (q: P2) => pr(q) as P2 | null };
};
