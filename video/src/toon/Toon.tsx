// 2D cartoon puppets (Hussly + farmer). Feet at (0,0), up is -y, ~500 units tall.
// Everything is a prop so the same puppet can be animated later: limb angles, mood, look, turn, blink.
import React from 'react';

export type Mood = 'chill' | 'neutral' | 'happy' | 'shock' | 'scared' | 'angry' | 'sad' | 'smug';
/** [upper, fore] in degrees: 0 = down, 90 = outward, 180 = up, negative = across the body */
export type Limb = [number, number];
/** clothes and hair of a `person`: everybody except the Shorts Hussly has the same black ball head */
export type Fit = { top?: string; pants?: string; shoes?: string; hair?: 'short' | 'bun' | 'long' | 'curly' | 'pony' | 'buns' | 'bald' | 'spiky' | 'none'; hairC?: string; hat?: 'cap' | 'beanie' | 'police'; hatC?: string; body?: 'hoodie' | 'shirt' | 'suit' | 'dress'; glasses?: boolean; beard?: boolean };
export type ToonProps = {
  who: 'hussly' | 'hero' | 'farmer' | 'person'; fit?: Fit; // hero = long-video Hussly (black ball head, red hoodie, no mask); hussly = Shorts look
  x?: number; y?: number; s?: number; flip?: boolean;
  mood?: Mood; look?: [number, number]; turn?: number; tilt?: number; lean?: number; blink?: number; talk?: number;
  armL?: Limb; armR?: Limb; legL?: Limb; legR?: Limb; holdL?: React.ReactNode; holdR?: React.ReactNode; shadow?: boolean;
};

const INK = '#15131a', RED = '#ff2b3a';
export const M: Record<Mood, { open: number; pupil: number; lid: number; brow: number; by: number; mouth: string }> = {
  //         eye size   pupil      upper lid  brow tilt  brow lift
  neutral: { open: 1, pupil: 1, lid: 0.08, brow: 0, by: 0, mouth: 'line' },
  chill: { open: 0.95, pupil: 1, lid: 0.44, brow: 2, by: 5, mouth: 'line' },
  smug: { open: 0.95, pupil: 1, lid: 0.36, brow: 14, by: 3, mouth: 'smirk' },
  happy: { open: 1.03, pupil: 1.2, lid: 0, brow: -8, by: -7, mouth: 'grin' },
  shock: { open: 1.26, pupil: 0.55, lid: 0, brow: -10, by: -19, mouth: 'scream' },
  scared: { open: 1.16, pupil: 0.6, lid: 0, brow: -22, by: -10, mouth: 'teeth' },
  angry: { open: 0.95, pupil: 0.9, lid: 0.22, brow: 24, by: 8, mouth: 'grit' },
  sad: { open: 1.02, pupil: 1.25, lid: 0.2, brow: -24, by: -2, mouth: 'frown' },
};
const rad = (d: number) => (d * Math.PI) / 180;
const joints = (x: number, y: number, side: number, [a, b]: Limb, l1: number, l2: number) => {
  const ex = x + side * l1 * Math.sin(rad(a)), ey = y + l1 * Math.cos(rad(a));
  return { ex, ey, hx: ex + side * l2 * Math.sin(rad(b)), hy: ey + l2 * Math.cos(rad(b)) };
};

export const Eyes: React.FC<{ id: string; mood: Mood; look: [number, number]; turn: number; blink: number; skin: string; y: number; brow: string; line?: string }> = ({ id, mood, look, turn, blink, skin, y, brow, line = INK }) => {
  const m = M[mood];
  return <>{[-1, 1].map((k) => {
    const far = 1 - Math.max(0, k * turn) * 0.24;
    const cx = k * 33 * (1 - Math.abs(turn) * 0.12) + turn * 30, rx = 27 * m.open * far, ry = 33 * m.open;
    const lid = Math.max(m.lid, blink), top = y - ry - 4, edge = top + lid * (2 * ry + 8);
    return <g key={k}>
      <clipPath id={`${id}e${k}`}><ellipse cx={cx} cy={y} rx={rx} ry={ry} /></clipPath>
      <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id}e${k})`}>
        <circle cx={cx + look[0] * 11} cy={y + look[1] * 13 + lid * 9} r={14.5 * m.pupil} fill={INK} />
        <circle cx={cx + look[0] * 11 - 5 * m.pupil} cy={y + look[1] * 13 + lid * 9 - 5 * m.pupil} r={4.6 * m.pupil} fill="#fff" />
        <ellipse cx={cx} cy={y - ry} rx={rx * 1.2} ry={12} fill="#2b2350" opacity={0.16} />
        {lid > 0.03 && <path d={`M${cx - 45},${top - 9} H${cx + 45} V${edge - k * m.brow * 0.3} Q${cx},${edge + 5} ${cx - 45},${edge + k * m.brow * 0.3}Z`} fill={skin} stroke={line} strokeWidth={5} />}
      </g>
      <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={5} />
      <path d="M-22,3 Q0,-9 22,3" transform={`translate(${cx},${y - 43 + m.by}) rotate(${-k * m.brow}) scale(${far},1)`} stroke={brow} strokeWidth={line === INK ? 9 : 7} strokeLinecap="round" fill="none" />
    </g>;
  })}</>;
};

export const Mouth: React.FC<{ id: string; kind: string; x: number; y: number; talk: number; ink?: string }> = ({ id, kind, x, y, talk, ink = INK }) => {
  const line = { fill: 'none', stroke: ink, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const open = (d: string, teeth: number, tongue: number) => <>
    <clipPath id={id + 'm'}><path d={d} /></clipPath>
    <path d={d} fill="#5a1222" /><g clipPath={`url(#${id}m)`}>
      <rect x={-50} y={-30} width={100} height={teeth} fill="#fff" /><ellipse cx={0} cy={tongue} rx={22} ry={15} fill="#f0647a" /></g>
    <path d={d} {...line} strokeWidth={5} /></>;
  let c: React.ReactNode;
  if (talk > 0.05 && kind !== 'scream') c = open(`M-20,0 Q0,-7 20,0 Q18,${10 + talk * 30} 0,${10 + talk * 32} Q-18,${10 + talk * 30} -20,0Z`, 34, 16 + talk * 26);
  else if (kind === 'grin') c = open('M-38,-8 Q0,4 38,-8 Q34,34 0,35 Q-34,34 -38,-8Z', 35, 34);
  else if (kind === 'scream') c = open('M-24,2 Q-22,-20 0,-20 Q22,-20 24,2 Q30,47 0,48 Q-30,47 -24,2Z', 20, 44);
  else if (kind === 'teeth' || kind === 'grit') c = <><path d="M-34,8 Q-34,-9 0,-9 Q34,-9 34,8 Q34,23 0,21 Q-34,23 -34,8Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-32,7 L-20,4 L-10,9 L0,4 L10,9 L20,4 L32,7 M-17,-7 V20 M0,-8 V20 M17,-7 V20" {...line} stroke={INK} strokeWidth={3} /></>;
  else if (kind === 'frown') c = <path d="M-20,12 Q0,-10 20,12" {...line} />;
  else if (kind === 'smirk') c = <path d="M-20,5 Q8,12 24,-7" {...line} />;
  else c = <path d="M-16,3 Q0,7 16,3" {...line} />;
  return <g transform={`translate(${x},${y})`}>{c}</g>;
};

export const Toon: React.FC<ToonProps> = ({ who, fit = {}, x = 0, y = 0, s = 1, flip, mood = 'neutral', look = [0, 0], turn = 0, tilt = 0, lean = 0, blink = 0, talk = 0,
  armL = [14, 6], armR = [14, 6], legL = [3, 1], legR = [3, 1], holdL, holdR, shadow = true }) => {
  const id = 't' + React.useId().replace(/\W/g, '');
  const N = who === 'hero', H = who === 'hussly' || N, F = who === 'farmer', P = who === 'person', B = who !== 'hussly', skin = B ? '#1e1c26' : '#f3cfa6', TRIM = N ? '#fff' : RED, hair = N ? '#3a3648' : '#24222b';
  const dark = '#00000055', hc = fit.hairC ?? '#5b3a26';
  const top = P ? fit.top ?? '#3d9be0' : N ? '#f0263a' : H ? '#2b2b34' : `url(#${id}pl)`, pants = P ? fit.pants ?? '#39406b' : N ? '#39406b' : H ? '#1d1d25' : '#3f659c';
  const out = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const arm = (k: number, l: Limb, hold?: React.ReactNode) => {
    const j = joints(k * 47, -262, k, l, 62, 60), d = `M${k * 47},-262 L${j.ex},${j.ey} L${j.hx},${j.hy}`;
    const cx = j.hx - j.ex, cy = j.hy - j.ey, n = Math.hypot(cx, cy), ux = cx / n, uy = cy / n;
    const cuff = (o: number) => `M${j.hx - ux * o - uy * 12},${j.hy - uy * o + ux * 12} L${j.hx - ux * o + uy * 12},${j.hy - uy * o - ux * 12}`;
    return <g key={k}>
      {hold && <g transform={`translate(${j.hx + ux * 14},${j.hy + uy * 14})`}>{hold}</g>}
      <circle cx={j.hx + ux * 13} cy={j.hy + uy * 13} r={16} fill={skin} {...out} />
      <path d={d} fill="none" {...out} strokeWidth={35} strokeLinecap="butt" />
      <circle cx={k * 47} cy={-262} r={17.5} fill={INK} />
      <path d={d} fill="none" stroke={top} strokeWidth={25} strokeLinejoin="round" />
      <circle cx={k * 47} cy={-262} r={12.5} fill={top} />
      <path d={d} fill="none" stroke="#fff" opacity={0.1} strokeWidth={7} strokeLinejoin="round" transform="translate(-5,-3)" />
      <path d={cuff(-1)} {...out} strokeWidth={5} />
      <path d={cuff(11)} stroke={P ? dark : H ? TRIM : '#f2d7a8'} strokeWidth={H ? 4 : 7} />
    </g>;
  };
  const leg = (k: number, l: Limb) => {
    const j = joints(k * 23, -140, k, l, 62, 58), d = `M${k * 23},-140 L${j.ex},${j.ey} L${j.hx},${j.hy}`;
    return <g key={k}>
      <path d={`M${j.hx - 19},${j.hy + 17} Q${j.hx - 21},${j.hy - 9} ${j.hx},${j.hy - 9} Q${j.hx + k * 12 + 20},${j.hy - 4} ${j.hx + k * 9 + 24},${j.hy + 17}Z`} fill={P ? fit.shoes ?? '#f6f6fa' : H ? '#f6f6fa' : '#7a4a2a'} {...out} />
      <path d={`M${j.hx - 18},${j.hy + 12} H${j.hx + k * 9 + 21}`} stroke={P ? dark : H ? RED : '#4d2c18'} strokeWidth={4} />
      <path d={d} fill="none" {...out} strokeWidth={37} strokeLinecap="butt" /><path d={d} fill="none" stroke={pants} strokeWidth={27} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff" opacity={0.09} strokeWidth={7} transform="translate(-6,0)" />
    </g>;
  };
  const tx = turn * 30;
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <pattern id={id + 'pl'} width={26} height={26} patternUnits="userSpaceOnUse"><rect width={26} height={26} fill="#c8412f" /><rect width={9} height={26} fill="#7d1f1f" opacity={0.6} /><rect width={26} height={9} fill="#7d1f1f" opacity={0.6} /><path d="M17,0V26M0,17H26" stroke="#f6c667" strokeWidth={2} /></pattern>
      <radialGradient id={id + 'sh'} cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#3a1030" stopOpacity={0.34} /></radialGradient>
      <linearGradient id={id + 'bd'}><stop offset="0" stopColor="#fff" stopOpacity={0.13} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.32} /></linearGradient>
      <clipPath id={id + 'hd'}><ellipse rx={95} ry={91} /></clipPath>
      <path id={id + 'arc'} d={`M${tx * 0.75 - 62},50 Q${tx * 0.75},70 ${tx * 0.75 + 62},50`} />
    </defs>
    {shadow && <ellipse cy={4} rx={82} ry={13} fill="#120a20" opacity={0.3} />}
    {leg(-1, legL)}{leg(1, legR)}
    <g transform={`rotate(${lean},0,-140)`}>
      {H && <path d="M-60,-270 Q-72,-308 0,-312 Q72,-308 60,-270Z" fill={N ? "#b3142a" : "#1c1c23"} {...out} />}
      <path d="M-46,-284 Q0,-296 46,-284 Q58,-215 58,-134 Q0,-122 -58,-134 Q-58,-215 -46,-284Z" fill={top} {...out} />
      {H ? <>
        <path d="M-27,-292 L0,-240 L27,-292Z" fill={N ? "#8d0f22" : "#101015"} stroke={N ? "#8d0f22" : RED} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-15,-262 V-226 M15,-262 V-222" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <path d="M-31,-146 L-24,-190 H24 L31,-146" fill={N ? "#d51c31" : "#222229"} stroke={N ? "#8d0f22" : RED} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M-56,-146 Q0,-134 56,-146" fill="none" stroke={N ? "#8d0f22" : RED} strokeWidth={4.5} />
        {N && <text y={-201} fontFamily="Arial Black, Arial" fontWeight={900} fontSize={17} letterSpacing={0.5} fill="#fff" textAnchor="middle">HUSSLY</text>}
      </> : P ? <>
        {fit.body === 'suit' ? <><path d="M-24,-292 L0,-205 L24,-292Z" fill="#fff" {...out} strokeWidth={4} /><path d="M-6,-280 H6 L9,-232 L0,-218 L-9,-232Z" fill="#d6293a" stroke={INK} strokeWidth={3} /><path d="M-26,-292 L-36,-250 L0,-200 L36,-250 L26,-292 M0,-200 V-130" fill="none" {...out} strokeWidth={4} /></>
          : fit.body === 'dress' ? <><path d="M-56,-150 L-84,-74 Q0,-54 84,-74 L56,-150Z" fill={top} {...out} /><path d="M-54,-168 Q0,-156 54,-168" stroke="#ffffffaa" strokeWidth={8} fill="none" /></>
          : fit.body === 'shirt' ? <><path d="M-26,-292 L-14,-262 L0,-282 L14,-262 L26,-292" fill="#ffffff88" {...out} strokeWidth={4} /><path d="M0,-280 V-130" stroke={dark} strokeWidth={4} /></>
          : <><path d="M-22,-292 L0,-262 L22,-292Z" fill={dark} /><path d="M-13,-268 V-234 M13,-268 V-230" stroke="#fff" strokeWidth={4} strokeLinecap="round" /><path d="M-31,-146 L-24,-190 H24 L31,-146" fill="#00000018" stroke={dark} strokeWidth={3.5} strokeLinejoin="round" /></>}
      </> : <>
        <path d="M-33,-234 H33 L36,-190 L57,-184 V-134 Q0,-122 -57,-134 V-184 L-36,-190Z" fill={pants} {...out} />
        <path d="M-27,-232 L-34,-288 M27,-232 L34,-288" stroke={INK} strokeWidth={18} /><path d="M-27,-229 L-34,-287 M27,-229 L34,-287" stroke={pants} strokeWidth={10} />
        <circle cx={-26} cy={-226} r={6} fill="#ffd15c" stroke={INK} strokeWidth={3} /><circle cx={26} cy={-226} r={6} fill="#ffd15c" stroke={INK} strokeWidth={3} />
        <path d="M-18,-212 H18 V-190 Q0,-180 -18,-190Z" fill="none" stroke="#f2d7a8" strokeWidth={3} strokeDasharray="6 4" />
        <rect x={20} y={-166} width={24} height={24} rx={3} transform="rotate(8,32,-154)" fill="#e0a13a" stroke="#fff1c9" strokeWidth={3} strokeDasharray="5 4" />
        <path d="M-57,-178 Q0,-168 57,-178" stroke="#d9b36a" strokeWidth={8} fill="none" />
      </>}
      <path d="M-46,-284 Q0,-296 46,-284 Q58,-215 58,-134 Q0,-122 -58,-134 Q-58,-215 -46,-284Z" fill={`url(#${id}bd)`} />
      {arm(-1, armL, holdL)}{arm(1, armR, holdR)}
      <g transform={`translate(0,-376) rotate(${tilt},0,80)`}>
        {H && <>
          <path d="M-94,30 Q-118,28 -132,44 Q-130,10 -112,-6 Q-134,-10 -152,-2 Q-142,-42 -110,-56 Q-130,-72 -146,-72 Q-118,-104 -78,-100 Q-84,-124 -100,-138 Q-52,-142 -24,-116 Q-14,-142 4,-160 Q16,-132 40,-116 Q64,-136 96,-138 Q84,-112 92,-92 Q120,-92 146,-76 Q118,-62 114,-44 Q138,-30 150,-4 Q124,-14 110,-4 Q126,16 126,44 Q110,28 94,30Z" fill={hair} {...out} />
          <path d="M-152,-2 Q-142,-42 -110,-56 Q-122,-28 -152,-2Z M-100,-138 Q-52,-142 -24,-116 Q-62,-120 -100,-138Z M4,-160 Q16,-132 40,-116 Q10,-118 4,-160Z M96,-138 Q84,-112 92,-92 Q70,-110 96,-138Z M150,-4 Q138,-30 114,-44 Q116,-18 150,-4Z" fill={RED} />
        </>}
        {P && fit.hair === 'long' && <path d="M-98,-10 Q-128,70 -104,118 Q-60,132 -40,96 H40 Q60,132 104,118 Q128,70 98,-10Z" fill={hc} {...out} />}
        {P && fit.hair === 'pony' && <path d={`M${-tx - 50},-60 Q${-tx * 2 - 150},-70 ${-tx * 2 - 138},50 Q${-tx * 2 - 100},40 ${-tx - 70},0Z`} fill={hc} {...out} />}
        {P && fit.hair === 'bun' && <circle cx={-tx * 0.5} cy={-112} r={34} fill={hc} {...out} />}
        {P && fit.hair === 'buns' && [-1, 1].map((k) => <circle key={k} cx={k * 72} cy={-82} r={33} fill={hc} {...out} />)}
        {P && fit.hair === 'curly' && Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.02 + i * 0.12); return <circle key={i} cx={Math.cos(a) * 92} cy={Math.sin(a) * 90 - 4} r={30} fill={hc} {...out} />; })}
        {P && fit.hair === 'spiky' && <path d="M-94,0 L-118,-40 L-86,-52 L-92,-102 L-50,-88 L-30,-134 L4,-98 L44,-132 L54,-86 L98,-96 L90,-50 L118,-34 L94,0Z" fill={hc} {...out} />}
        <ellipse rx={95} ry={91} fill={skin} />
        <g clipPath={`url(#${id}hd)`}>
          {H && !N && <>
            <path d={`M-110,8 Q${tx - 50},38 ${tx - 15},29 Q${tx},16 ${tx + 15},29 Q${tx + 50},38 110,8 V110 H-110Z`} fill="#24242c" {...out} />
            <path d={`M-100,28 Q${tx - 50},50 ${tx - 26},42 M${tx + 26},42 Q${tx + 50},50 100,28`} stroke="#fff" opacity={0.13} strokeWidth={4} fill="none" />
          </>}
          {P && fit.beard && <path d={`M-110,10 Q-60,30 ${tx - 34},34 Q${tx},22 ${tx + 34},34 Q60,30 110,10 V110 H-110Z`} fill={hc} {...out} />}
          {F && <>
            <path d={`M-100,-50 V14 Q-78,8 -76,-50Z M100,-50 V14 Q78,8 76,-50Z`} fill="#7b4422" {...out} />
          </>}
          <ellipse rx={95} ry={91} fill={`url(#${id}sh)`} />
        </g>
        {H && !N && <text fontFamily="Arial Black, Arial" fontWeight={900} fontSize={25} letterSpacing={2} fill={RED} textAnchor="middle"><textPath href={`#${id}arc`} startOffset="50%">HUSSLY</textPath></text>}
        <ellipse rx={95} ry={91} fill="none" {...out} />
        {B && <path d="M60,66 A91,87 0 0 0 91,-2" fill="none" stroke={N ? "#ff9aa2" : "#ffe3b8"} strokeWidth={6} strokeLinecap="round" opacity={0.75} />}
        {B && <path d="M-70,52 A91,87 0 0 1 -89,12" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.28} />}
        {H && <>
          <path d="M-97,24 Q-92,-10 -72,-36 Q-66,-46 -64,-58 Q-50,-38 -28,-32 Q-34,-48 -30,-62 Q-8,-38 18,-30 Q12,-48 16,-62 Q36,-42 58,-38 Q56,-50 58,-60 Q88,-30 97,24 Q106,-66 54,-92 Q0,-110 -54,-92 Q-106,-66 -97,24Z" fill={hair} stroke={hair} strokeWidth={6} strokeLinejoin="round" />
          {!N && <path d="M-28,-32 Q-50,-38 -64,-58 Q-62,-80 -44,-96 Q-50,-58 -28,-32Z M58,-38 Q36,-42 16,-62 Q16,-84 30,-100 Q30,-62 58,-38Z" fill={RED} />}
          <path d="M-97,24 Q-92,-10 -72,-36 Q-66,-46 -64,-58 Q-50,-38 -28,-32 Q-34,-48 -30,-62 Q-8,-38 18,-30 Q12,-48 16,-62 Q36,-42 58,-38 Q56,-50 58,-60 Q88,-30 97,24" fill="none" {...out} />
          <path d="M-62,-74 Q-20,-98 26,-92" stroke="#fff" opacity={0.16} strokeWidth={7} strokeLinecap="round" fill="none" />
        </>}
        {P && fit.hair && !['none', 'bald'].includes(fit.hair) && <path d="M-97,6 Q-102,-98 0,-98 Q102,-98 97,6 Q86,-34 52,-56 Q0,-68 -40,-54 Q-84,-40 -97,6Z" fill={hc} {...out} />}
        {P && fit.hair === 'bald' && <path d="M-97,14 Q-104,-22 -84,-46 Q-74,-20 -80,14Z M97,14 Q104,-22 84,-46 Q74,-20 80,14Z" fill={hc} {...out} />}
        <Eyes id={id} mood={mood} look={look} turn={turn} blink={blink} skin={skin} y={-7} brow={B ? '#fff' : '#0b0a10'} line={B ? '#8b869c' : INK} />
        {B && <Mouth id={id} kind={M[mood].mouth} x={tx} y={51} talk={talk} ink="#fff" />}
        {P && fit.glasses && <g fill="#ffffff22" stroke="#d9dbe6" strokeWidth={6}><circle cx={tx - 33} cy={-7} r={37} /><circle cx={tx + 33} cy={-7} r={37} /></g>}
        {P && fit.hat && <g transform={`translate(0,${mood === 'shock' ? -18 : 0})`}>
          {fit.hat === 'beanie' ? <><path d="M-94,-46 Q-90,-132 0,-134 Q90,-132 94,-46Z" fill={fit.hatC ?? '#2aa198'} {...out} /><path d="M-100,-66 Q0,-94 100,-66 L98,-36 Q0,-64 -98,-36Z" fill={fit.hatC ?? '#2aa198'} {...out} /><circle cy={-140} r={17} fill="#fff" {...out} /></>
            : <><path d="M-93,-46 Q-92,-128 0,-130 Q92,-128 93,-46 Q0,-74 -93,-46Z" fill={fit.hatC ?? '#e23b3b'} {...out} />{fit.hat === 'police' && <path d="M-112,-92 Q-70,-150 0,-150 Q70,-150 112,-92 Q0,-122 -112,-92Z" fill={fit.hatC ?? '#26386e'} {...out} />}<path d={`M${tx - 84},-54 Q${tx},-82 ${tx + 84},-54 Q${tx + 70},-30 ${tx},-46 Q${tx - 70},-30 ${tx - 84},-54Z`} fill={fit.hat === 'police' ? '#15182a' : fit.hatC ?? '#e23b3b'} {...out} />{fit.hat === 'police' && <circle cx={tx * 0.6} cy={-96} r={13} fill="#ffd15c" stroke={INK} strokeWidth={4} />}</>}
        </g>}
        {F && <>
          <g transform={`rotate(${-4 + turn * 4}) translate(0,${mood === 'shock' ? -40 : -24})`}>
            <path d="M-72,-62 Q-70,-142 -30,-146 Q0,-134 30,-146 Q70,-142 72,-62Z" fill="#f0c462" {...out} />
            <path d="M-73,-74 Q0,-54 73,-74 L74,-56 Q0,-38 -74,-56Z" fill="#c23b2c" {...out} />
            <path d="M-150,-52 Q-80,-74 -72,-60 Q0,-42 72,-60 Q80,-74 150,-52 Q90,-22 0,-24 Q-90,-22 -150,-52Z" fill="#f5cf73" {...out} />
            <path d="M-122,-50 Q0,-22 122,-50 M-50,-124 Q0,-112 50,-124 M-62,-98 Q0,-84 62,-98 M-20,-140 L-26,-82 M20,-140 L26,-82 M-142,-52 l-16,8 M144,-52 l15,10" stroke="#b98526" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          </g>
        </>}
      </g>
    </g>
  </g>;
};
