// The simulated world drawn from data.json: one island up close, or all four from above.
import React from 'react';
import DATA from './data.json';
import { Bush, FAM, INK, FONT, Mini, SKY, SkyK, hash } from './kit';
import { mix } from '../../atlas/Atlas';

type Snap = { c: number[][][]; b: string[] };
const SN = DATA.snaps as unknown as Record<string, Snap>;
const DAYS = Object.keys(SN).map(Number).sort((a, b) => a - b);
export const snap = (d: number) => { let k = DAYS[0]; for (const x of DAYS) { if (x <= d) k = x; else break; } return SN[k]; };
const BU = DATA.bushes as number[][][], RAD = DATA.rad;
export const count = (d: number, isle?: number, fam?: number) => snap(d).c.reduce((a, I, i) => a + (isle !== undefined && i !== isle ? 0 : I.filter((c) => fam === undefined || c[2] === fam).length), 0);
export const liveBushes = (d: number, i: number) => snap(d).b[i].split('').filter((x) => x !== 'x').length;
export const ISLE_NAME = ['BIG ISLAND', 'SECOND ISLAND', 'THIRD ISLAND', 'FOURTH ISLAND'];
const SIZE = [1, 0.8, 0.66, 0.58];
const blob = (rx: number, ry: number, seed: number) => { const n = 18; let d = ''; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = 1 + (hash((i % n) + seed * 31) - 0.5) * 0.1, a2 = ((i - 0.5) / n) * Math.PI * 2, x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; d += i ? `Q${Math.cos(a2) * rx * 1.07},${Math.sin(a2) * ry * 1.07} ${x},${y}` : `M${x},${y}`; } return d + 'Z'; };
export const Land: React.FC<{ rx: number; ry: number; sky: SkyK; seed: number; t: number; thick?: number }> = ({ rx, ry, sky, seed, t, thick = 46 }) => {
  const c = SKY[sky];
  return <g>
    <path d={blob(rx * 1.14 + Math.sin(t / 20) * 6, ry * 1.18 + Math.sin(t / 20) * 4, seed)} transform={`translate(0,${thick})`} fill="#fff" opacity={0.28} />
    <path d={blob(rx * 1.07, ry * 1.09, seed)} transform={`translate(0,${thick})`} fill={mix(c.sand, '#6b3f1f', 0.45)} stroke={INK} strokeWidth={6} />
    <path d={blob(rx * 1.07, ry * 1.09, seed)} fill={c.sand} stroke={INK} strokeWidth={6} />
    <path d={blob(rx * 0.97, ry * 0.95, seed)} transform="translate(0,-4)" fill={c.grass2} />
    <path d={blob(rx * 0.94, ry * 0.89, seed)} transform="translate(-8,-14)" fill={c.grass} />
    {Array.from({ length: 26 }, (_, i) => { const a = hash(i + seed * 7) * 6.28, r = Math.sqrt(hash(i + seed * 13)) * 0.86, x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r - 10; return <path key={i} d={`M${x - 10},${y} q4,-14 8,0 q4,-18 8,0`} stroke={c.grass2} strokeWidth={4} fill="none" />; })}
  </g>;
};

/** One island in close 3/4 view, centred on 960,660. Creatures and bushes come from the run on day d (moving on to day d2 during the shot). */
export const Isle: React.FC<{ isle: number; d: number; sky: SkyK; t: number; calm?: boolean; scared?: number; only?: number }> = ({ isle, d, sky, t, scared }) => {
  const S = snap(d), r = RAD[isle], n = BU[isle].length;
  const rx = [850, 700, 600, 520][isle], ry = [330, 300, 265, 235][isle], bs = [0.56, 0.78, 0.95, 1.05][isle];
  const P = (x: number, y: number) => [(x / r) * rx * 0.9, (y / r) * ry * 0.86 - 10];
  const items: { y: number; el: React.ReactNode }[] = [];
  BU[isle].forEach(([x, y], i) => { const [X, Y] = P(x, y), v = S.b[isle][i]; items.push({ y: Y, el: <g key={'b' + i} transform={`translate(${X},${Y}) scale(${bs * (0.9 + (Y / ry) * 0.15)})`}><Bush n={v === 'x' ? -1 : +v} t={t} seed={i + isle} /></g> }); });
  const cr = S.c[isle];
  cr.forEach((c) => {
    const [x, y, fam, g, s, z, id] = c, ph = t / (38 + (id % 17)) + id, [X0, Y0] = P(x / 100, y / 100);
    const sleep = hash(id + Math.floor((t + id * 9) / 90)) < z / 100, X = X0 + (sleep ? 0 : Math.sin(ph) * 30), Y = Y0 + 16 + (sleep ? 0 : Math.cos(ph * 1.3) * 12);
    const isScared = scared !== undefined && fam !== scared;
    items.push({ y: Y, el: <g key={id} transform={`translate(${X},${Y}) scale(${bs * (cr.length > 50 ? 1.45 : 1.65) * (0.92 + (Y / ry) * 0.14)})`}><Mini f={fam} g={g / 100} s={s / 100} t={t} seed={id} sleep={sleep} scared={isScared} lx={Math.cos(ph) > 0 ? 1 : -1} /></g> });
  });
  items.sort((a, b) => a.y - b.y);
  return <g transform="translate(960,660)"><Land rx={rx} ry={ry} sky={sky} seed={isle + 2} t={t} />{items.map((i) => i.el)}</g>;
};

export const POS = [[600, 650], [1450, 330], [1430, 830], [790, 180]];
/** All four islands from above. Creatures are dots with eyes; bare or dead islands really look bare. */
export const SeaMap: React.FC<{ d: number; sky: SkyK; t: number; hi?: number; names?: boolean; nums?: boolean }> = ({ d, sky, t, hi, names, nums }) => {
  const S = snap(d), c = SKY[sky];
  return <g>
    <rect x={-300} y={-300} width={2520} height={1700} fill={c.sea2} /><rect x={-300} y={-300} width={2520} height={1700} fill={c.sea} opacity={0.6} />
    {Array.from({ length: 34 }, (_, i) => { const x = hash(i) * 1920 + Math.sin(t / 25 + i) * 24, y = hash(i + 50) * 1080; return <path key={i} d={`M${x},${y} q16,-11 32,0 q16,11 32,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.22} />; })}
    {POS.map(([X, Y], i) => {
      const rx = 370 * SIZE[i], ry = 270 * SIZE[i] * (i === 3 ? 0.9 : 1), r = RAD[i], cr = S.c[i];
      return <g key={i} transform={`translate(${X},${Y})`}>
        {hi === i && <ellipse rx={rx * 1.24 + Math.sin(t / 5) * 8} ry={ry * 1.26 + Math.sin(t / 5) * 8} fill="none" stroke="#fff36b" strokeWidth={10} strokeDasharray="34 24" strokeDashoffset={t * 2} />}
        <Land rx={rx} ry={ry} sky={sky} seed={i + 9} t={t + i * 20} thick={22} />
        {BU[i].map(([x, y], k) => { const v = S.b[i][k], X2 = (x / r) * rx * 0.85, Y2 = (y / r) * ry * 0.82 - 8; return v === 'x' ? <path key={k} d={`M${X2 - 5},${Y2 - 5} l10,10 m0,-10 l-10,10`} stroke="#7a5536" strokeWidth={3.5} /> : <g key={k}><circle cx={X2} cy={Y2} r={6 + +v} fill="#23804a" stroke={INK} strokeWidth={2.5} />{+v > 2 && <circle cx={X2 + 2} cy={Y2 - 2} r={3.5} fill="#ff2f6d" />}</g>; })}
        {cr.map((o) => { const [x, y, fam, g, , , id] = o, ph = t / 30 + id, X2 = (x / 100 / r) * rx * 0.85 + Math.sin(ph) * 9, Y2 = (y / 100 / r) * ry * 0.82 - 8 + Math.cos(ph * 1.4) * 7, rr = cr.length < 8 ? 19 : 13; return <g key={id} transform={`translate(${X2},${Y2})`}><circle r={rr * (1 + g / 400)} fill={FAM[fam]} stroke={INK} strokeWidth={3.5} /><circle cx={-4.5} cy={-3} r={4} fill="#fff" /><circle cx={4.5} cy={-3} r={4} fill="#fff" /><circle cx={-4} cy={-3} r={2} fill={INK} /><circle cx={5} cy={-3} r={2} fill={INK} /></g>; })}
        {(names || nums) && <text y={nums ? 24 : [ry + 72, -ry - 26, -ry * 0.62, -ry * 0.55][i]} textAnchor="middle" fontFamily={FONT} fontSize={nums ? 96 : 50} fill="#fff" stroke={INK} strokeWidth={nums ? 18 : 10} paintOrder="stroke">{nums ? `${cr.length}` : ISLE_NAME[i]}</text>}
      </g>;
    })}
  </g>;
};
