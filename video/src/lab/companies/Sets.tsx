// Places that are not the street: inside the video store, a table top, a meeting room, the map, the sky road, a chart yard.
import React from 'react';
import { geoContains, geoAlbersUsa, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { mix } from '../../atlas/Atlas';
import { FONT, INK, Sign } from './Build';
import { Person } from './Props';
import { SKY, Sky } from './Town';
const S = { stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const };

/** Window that shows a little piece of the town outside. */
const Window: React.FC<{ x: number; y: number; w: number; h: number; sky: Sky; t: number; uid: number }> = ({ x, y, w, h, sky, t, uid }) => <g transform={`translate(${x},${y})`}>
  <clipPath id={`win${uid}`}><rect width={w} height={h} /></clipPath>
  <g clipPath={`url(#win${uid})`}><rect width={w} height={h} fill={SKY[sky].b} /><rect width={w} height={h * 0.4} fill={SKY[sky].a} opacity={0.7} /><circle cx={w * 0.72} cy={h * 0.3} r={40} fill={SKY[sky].sun} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * w / 5.4 - 10} y={h * (0.55 + (i % 3) * 0.09)} width={w / 6} height={h} fill={SKY[sky].back} />)}
    <g transform={`translate(${((t * 3) % (w + 200)) - 100},${h - 30})`}><rect x={-46} y={-26} width={92} height={28} rx={9} fill="#d9794a" /><circle cx={-26} cy={4} r={11} fill={INK} /><circle cx={26} cy={4} r={11} fill={INK} /></g></g>
  <rect width={w} height={h} fill="none" stroke={INK} strokeWidth={14} /><path d={`M${w / 2},0V${h}M0,${h / 2}H${w}`} stroke={INK} strokeWidth={9} /><rect x={-20} y={h} width={w + 40} height={26} fill="#a9704e" {...S} /></g>;

export const Room: React.FC<{ sky: Sky; t: number; uid: number; wall?: string; table?: boolean; z: number; deco?: string }> = ({ sky, t, uid, wall = '#7d4a63', table = true, z, deco }) => <g transform={`translate(960,540) scale(${z}) translate(-960,-540)`}>
  <rect x={-100} y={-100} width={2120} height={1300} fill={wall} />
  {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-60 + i * 160} y={-100} width={60} height={940} fill="#fff" opacity={0.045} />)}
  <path d="M-100,760H2020" stroke={mix(wall, INK, 0.5)} strokeWidth={12} />
  <Window x={130} y={110} w={440} h={380} sky={sky} t={t} uid={uid} />
  <path d="M570,120 L1100,1000 L760,1000 L130,490Z" fill={SKY[sky].sun} opacity={0.13} />
  {deco === 'frames' ? [0, 1, 2].map((i) => <g key={i} transform={`translate(${1340 + i * 175},${170 + (i % 2) * 50})`}><rect width={140} height={180} fill="#f2e2bd" {...S} /><path d="M20,140 l36,-60 30,34 22,-20 20,46Z" fill="#6b9a5a" /></g>)
    : <g transform="translate(1560,150)">{[0, 1].map((r) => <g key={r} transform={`translate(0,${r * 190})`}><rect x={-40} y={110} width={320} height={22} fill="#a9704e" {...S} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-20 + i * 40} y={20 + ((i * 7 + r) % 3) * 8} width={32} height={90 - ((i * 7 + r) % 3) * 8} fill={['#d8584a', '#5b8fd6', '#63a86b', '#e5a63a'][(i + r) % 4]} stroke={INK} strokeWidth={4} />)}</g>)}</g>}
  <g transform="translate(720,0)"><path d="M0,-100V90" stroke={INK} strokeWidth={8} /><g transform={`rotate(${Math.sin(t / 26) * 2},0,-100)`}><path d="M-90,150 Q0,40 90,150Z" fill="#f2b43c" {...S} /><ellipse cy={158} rx={52} ry={14} fill="#fff3c0" /></g></g>
  {table && <g><path d="M-100,830 H2020 V1200 H-100Z" fill="#8a5238" /><path d="M-100,830 H2020" stroke={INK} strokeWidth={10} /><rect x={-100} y={834} width={2120} height={40} fill="#c07f55" /><path d="M-100,874H2020" stroke={INK} strokeWidth={6} />{[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 700},${930 + i * 40} q160,20 330,0`} fill="none" stroke="#5f3424" strokeWidth={8} strokeLinecap="round" />)}</g>}
</g>;

/** Inside a video store: shelves, tapes, a counter, customers. */
export const Store: React.FC<{ t: number; z: number; people?: number; empty?: number; dark?: boolean; lines?: boolean }> = ({ t, z, people = 2, empty = 0, dark, lines }) => <g transform={`translate(960,540) scale(${z}) translate(-960,-540)`}>
  <rect x={-100} y={-100} width={2120} height={1300} fill={dark ? '#2c2344' : '#44609e'} />
  {[0, 1, 2].map((r) => <g key={r}>{Array.from({ length: 38 }, (_, i) => { const gone = ((i * 13 + r * 7) % 38) / 38 < empty, x = 20 + i * 50 + Math.floor(i / 10) * 26; return !gone && <g key={i}><rect x={x} y={180 + r * 180} width={42} height={118} rx={3} fill={mix(['#d8584a', '#f2e2bd', '#63a86b', '#8c5fb0', '#e58b3a', '#4fa3c9'][(i * 5 + r * 3) % 6], '#1b1030', dark ? 0.55 : 0)} stroke={INK} strokeWidth={4} /><rect x={x + 9} y={200 + r * 180} width={24} height={30} fill="#fff" opacity={dark ? 0.15 : 0.55} /></g>; })}<rect x={-40} y={298 + r * 180} width={2000} height={26} fill={dark ? '#4a3556' : '#c98a5a'} {...S} /></g>)}
  {!dark && [360, 960, 1560].map((x) => <g key={x}><path d={`M${x},-20V60`} stroke={INK} strokeWidth={8} /><ellipse cx={x} cy={72} rx={90} ry={24} fill="#fff3c0" {...S} /><path d={`M${x - 90},80 L${x - 240},800 H${x + 240} L${x + 90},80Z`} fill="#fff3c0" opacity={0.08} /></g>)}
  <rect x={-100} y={820} width={2120} height={400} fill={dark ? '#3b2b45' : '#b9775a'} {...S} />
  {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 160},820 L${(i * 160 - 960) * 1.6 + 960},1140`} stroke={INK} strokeWidth={4} opacity={0.3} />)}
  {Array.from({ length: people }, (_, i) => { const sp = lines ? 0 : (i % 2 ? -1.4 : 1.2), x = lines ? 1500 - i * 150 : (((i * 610 + 260 + t * sp) % 2100) + 2100) % 2100 - 90; return <g key={i} transform={`translate(${x},${990 - (i % 2) * 30}) scale(${sp < 0 ? -1.7 : 1.7},1.7)`}><Person t={t} k={i} c={['#e2463f', '#63a86b', '#f2b43c', '#8c5fb0', '#4fa3c9', '#d96f9b'][i % 6]} skin={['#e8b08a', '#a76b4a', '#f3c9a6', '#7d4e37'][i % 4]} walk={!lines} hold={i % 2 === 0 ? 'vhs' : undefined} happy={!lines} /></g>; })}
</g>;

const US = feature(world as any, (world as any).objects.countries) as any;
const usa = US.features.find((x: any) => x.properties.name === 'United States of America');
const proj = geoAlbersUsa().fitExtent([[260, 150], [1660, 930]], usa);
const usPath = geoPath(proj)(usa) as string;
export const CITY = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
// stores stand on land only; worked out once, not on every frame
const dots: [number, number][] = []; for (let i = 0; dots.length < 150 && i < 900; i++) { const h = (n: number) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); }; const lon = -123 + h(i) * 52, lat = 29 + h(i + 977) * 19; if ((lon > -117 || lat > 34) && (lat < 45 || lon < -83) && (lat > 31 || (lon > -100 && lon < -81))) { const p = proj([lon, lat]); if (p && geoContains(usa, [lon, lat])) dots.push(p as [number, number]); } }
/** Map of the country lying on a wooden table, with little stores popping up, or one left. */
export const MapUS: React.FC<{ t: number; f: number; dur: number; z: number; mode: string; pins?: [number, number, string][] }> = ({ t, f, dur, z, mode, pins = [] }) => {
  const q = Math.min(1, f / (dur * 0.8));
  const n = mode === 'grow' ? Math.floor(q * dots.length) : mode === 'shrink' ? Math.floor((1 - q) * dots.length) : mode === 'full' ? dots.length : 0;
  return <g transform={`translate(960,540) scale(${z}) translate(-960,-540)`}>
    <rect x={-100} y={-100} width={2120} height={1300} fill="#8a5238" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-100,${i * 150}H2020`} stroke="#5f3424" strokeWidth={7} />)}
    <g transform="rotate(-1,960,540)"><rect x={160} y={70} width={1600} height={940} fill="#1a0a24" opacity={0.35} transform="translate(24,26)" /><rect x={160} y={70} width={1600} height={940} fill="#8ec6d8" {...S} />
      <path d={usPath} fill="#f1d9a6" stroke={INK} strokeWidth={6} />
      {dots.slice(0, n).map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) scale(${mode === 'grow' && i > n - 12 ? 1.5 : 1})`}><rect x={-10} y={-8} width={20} height={16} fill="#3f6fc4" stroke={INK} strokeWidth={3} /><path d="M-13,-8 L0,-19 L13,-8Z" fill="#f2b43c" stroke={INK} strokeWidth={3} /></g>)}
      {pins.map(([lon, lat, label], i) => { const [x, y] = CITY(lon, lat), d = Math.min(1, Math.max(0, (f - 8 - i * 14) / 10)); return d > 0 && <g key={i} transform={`translate(${x},${y - (1 - d) * 300})`}><ellipse rx={20 + ((t * 2) % 50)} ry={(20 + ((t * 2) % 50)) * 0.4} fill="none" stroke="#c02f3c" strokeWidth={5} opacity={1 - ((t * 2) % 50) / 50} /><path d="M0,0 C-50,-60 -40,-120 0,-120 C40,-120 50,-60 0,0Z" fill="#e2463f" {...S} /><circle cy={-78} r={16} fill="#fff4da" /><g transform="translate(0,-160)"><Sign t={label} w={Math.max(220, label.length * 34)} y={0} h={62} bg="#fff4da" fg="#2a1a33" /></g></g>; })}
    </g></g>;
};

/** Flying over the country at dawn. */
export const Flight: React.FC<{ t: number; sky: Sky; uid: number }> = ({ t, sky, uid }) => <g>
  <defs><linearGradient id={`fl${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[sky].a} /><stop offset="1" stopColor={SKY[sky].b} /></linearGradient></defs>
  <rect width={1920} height={1080} fill={`url(#fl${uid})`} /><circle cx={SKY[sky].sx} cy={SKY[sky].sy + 100} r={90} fill={SKY[sky].sun} />
  {[0.3, 0.6, 1].map((d, k) => <g key={k}>{Array.from({ length: 7 }, (_, i) => { const x = 2200 - ((i * 390 + t * 9 * d + k * 170) % 2730) - 130; return <g key={i} transform={`translate(${x},${600 + k * 170 + ((i * 53) % 70)}) scale(${0.6 + d})`}><path d="M-130,30 Q-140,-20 -76,-18 Q-56,-68 8,-50 Q58,-76 88,-24 Q146,-28 138,30Z" fill={mix(SKY[sky].b, '#ffffff', 0.25 + k * 0.3)} /></g>; })}</g>)}
</g>;

/** Two towers built of blocks in the town square: a chart that stands in the world. */
export const Chart: React.FC<{ f: number; dur: number; bars: [string, number, string, string][]; }> = ({ f, dur, bars }) => {
  const max = Math.max(...bars.map((b) => b[1])), W = Math.min(300, 1100 / bars.length);
  return <g>{bars.map(([label, v, c, shown], i) => { const x = 960 + (i - (bars.length - 1) / 2) * (W + 140), q = Math.min(1, Math.max(0, (f - i * 6) / (dur * 0.55))), h = (v / max) * 520 * q, n = Math.ceil(h / 58);
    return <g key={i} transform={`translate(${x},870)`}><ellipse cy={6} rx={W * 0.7} ry={20} fill="#1a0a24" opacity={0.3} />{Array.from({ length: n }, (_, k) => { const top = Math.min(58, h - k * 58); return <g key={k}><rect x={-W / 2} y={-k * 58 - top} width={W} height={top} fill={mix(c, k % 2 ? '#ffffff' : '#000000', 0.07)} stroke={INK} strokeWidth={5} /><path d={`M${W / 2},${-k * 58} l28,-18 v${-top} l-28,18Z`} fill={mix(c, INK, 0.45)} stroke={INK} strokeWidth={5} /></g>; })}
      <g transform={`translate(0,${-h - 62})`}><text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff4da" stroke={INK} strokeWidth={14} paintOrder="stroke">{shown}</text></g><Sign t={label} w={W + 60} y={56} h={70} /></g>; })}</g>;
};
