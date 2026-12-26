// "You Were Raised by a Dragon": every beat's JSON says the place, the camera and who is where; see lab/<id>/make.py.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Cinzel';
import type { ShotProps } from '../Lab';
import { Glow, Fog, clamp, lerp, rnd } from '../monster/fx';
import { Dragon, Eye, Throat, Claw, Head, Wing, Tube, INK, FIRE, GOLD } from './art';
import { Kid, Baby, Folk, Stone, Flame } from './people';
import { SETS, Egg, Snow } from './sets';
import { Standoff } from './thumb';
import { PROPS } from './props';

const FONT = loadFont('normal', { subsets: ['latin'], weights: ['700', '900'] }).fontFamily;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const, ease = Easing.inOut(Easing.sin);
type Ctx = { f: number; t: number; u: number; dur: number; talk: number; by?: string; uid: string };

/** number, or keyframes [[share of shot, value], ...] */
const val = (v: any, u: number, d: number): number => (v === undefined ? d : typeof v === 'number' ? v : interpolate(u, v.map((k: number[]) => k[0]), v.map((k: number[]) => k[1]), { ...cl, easing: ease }));
/** [x,y] or keyframes [[share, x, y], ...] */
const pt = (v: any, u: number): [number, number] | undefined => v === undefined ? undefined : typeof v[0] === 'number' ? v as [number, number] : [val(v.map((k: number[]) => [k[0], k[1]]), u, 0), val(v.map((k: number[]) => [k[0], k[2]]), u, 0)];

/** the hatchling: all legs and elbows, a head too big for it */
const Hatch: React.FC<{ t: number; uid: string; open: number; look: [number, number]; up: number }> = ({ t, uid, open, look, up }) => {
  const w = Math.sin(t / 7) * 7, skin = '#4a2a36';
  const leg = (hx: number, kx: number, fx: number, far?: boolean) => { const c = far ? '#321c28' : skin, up1 = `M${hx},-96 L${kx},-62`, down = `M${kx},-62 L${fx},-4`;
    return <g strokeLinecap="round" fill="none"><path d={up1} stroke={INK} strokeWidth={66} /><path d={down} stroke={INK} strokeWidth={46} /><path d={up1} stroke={c} strokeWidth={52} /><path d={down} stroke={c} strokeWidth={33} /><path d={`M${fx - 30},14 Q${fx - 4},-30 ${fx + 40},6 l-4,12 l-12,-8 l-8,11 l-12,-9Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={`M${fx + 30},8 l14,10 M${fx + 10},12 l8,12 M${fx - 12},12 l2,11`} stroke="#e6d3b4" strokeWidth={8} /></g>; };
  return <g>
    <g transform="translate(-30,-150) scale(0.36)"><Wing uid={uid + 'w'} spread={0.3 + Math.abs(Math.sin(t / 9)) * 0.3} glow={1} t={t} /></g>
    <path d={`M-90,-110 C-170,-80 -220,-10 -290,${-70 + w * 3}`} fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d={`M-90,-110 C-170,-80 -220,-10 -290,${-70 + w * 3}`} fill="none" stroke={skin} strokeWidth={24} strokeLinecap="round" />
    <path d={`M-290,${-70 + w * 3} l-38,-20 l8,34Z`} fill="#a85a3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {leg(-64, -108 + w, -88, true)}{leg(36, 82 - w, 70, true)}
    <path d="M-110,-100 C-100,-170 -10,-160 40,-130 C90,-100 60,-56 0,-60 C-60,-50 -116,-60 -110,-100Z" fill={skin} stroke={INK} strokeWidth={7} />
    <path d="M-72,-78 Q-20,-56 44,-78" fill="none" stroke="#c87848" strokeWidth={20} strokeLinecap="round" />
    {leg(-90, -138 - w, -122)}{leg(18, -16 + w, 6)}
    <path d={`M20,-130 Q20,${-190 - up * 30} 66,${-196 - up * 50}`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" /><path d={`M20,-130 Q20,${-190 - up * 30} 66,${-196 - up * 50}`} fill="none" stroke={skin} strokeWidth={36} strokeLinecap="round" />
    <g transform={`translate(58,${-210 - up * 50}) rotate(${Math.sin(t / 18) * 9 - 4}) scale(0.54)`}><Head t={t} uid={uid + 'h'} eye={open} look={look} slit={0.9} glow={1} smoke={0.3} mood="surprise" /></g>
  </g>;
};

/** her in the air, facing right; kid = you on her neck */
const Fly: React.FC<{ t: number; uid: string; glow: number; rider?: number; look?: [number, number] }> = ({ t, uid, glow, rider, look }) => {
  const flap = 0.62 + Math.sin(t / 9) * 0.38, bob = -Math.sin(t / 9) * 22;
  return <g transform={`translate(0,${bob})`}>
    <g transform="translate(40,-30)"><Wing uid={uid + 'f'} spread={flap} glow={glow} t={t} far /></g>
    <Tube uid={uid + 'tl'} a={[-160, 10]} b={[-420, 90]} c={[-620, -90]} d={[-860, 10 + Math.sin(t / 11) * 60]} w0={190} w1={20} glow={glow} t={t} />
    <Tube uid={uid + 'bd'} a={[-220, 0]} b={[-60, 90]} c={[180, 100]} d={[250, -20]} w0={180} w1={190} glow={glow} t={t} spines={false} />
    <Tube uid={uid + 'nk'} a={[190, 10]} b={[360, -20]} c={[330, -190]} d={[470, -190]} w0={180} w1={100} glow={glow} t={t} />
    <g transform="translate(470,-190) rotate(8) scale(0.66)"><Head t={t} uid={uid + 'h'} glow={glow} look={look} smoke={0} jaw={0.12} /></g>
    {[[-80, 110], [130, 120]].map(([x, y], i) => <path key={i} d={`M${x},${y - 30} q-30,60 -90,70 l60,8`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />)}
    {rider && <g transform="translate(200,-56) scale(0.66)"><Kid age={rider} t={t} sit mood="happy" handR={[110, -190]} handL={[80, -160]} /></g>}
    <g transform="translate(-40,-10)"><Wing uid={uid + 'n'} spread={flap} glow={glow} t={t} /></g>
  </g>;
};

/** the line of people with torches and spears, seen from behind: the front of the picture */
export const Mob: React.FC<{ t: number; uid: string; x?: number; y?: number; n?: number; gap?: number; s?: number; aim?: number; sil?: boolean; flip?: boolean; walk?: boolean }> = ({ t, uid, x = 0, y = 1150, n = 6, gap = 170, s = 1.2, aim = 0.7, sil = true, flip, walk }) => <g>
  {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + (flip ? -1 : 1) * i * gap + rnd(i) * 40},${y + rnd(i + 3) * 50}) scale(${(flip ? -1 : 1) * s * (0.9 + rnd(i + 5) * 0.2)},${s * (0.9 + rnd(i + 5) * 0.2)})`}>
    <Folk uid={uid + i} who={(['a', 'b', 'c', 'bren', 'a', 'orrin'] as const)[i % 6]} t={t + i * 13} hold={i % 3 === 1 ? 'torch' : 'spear'} aim={aim} sil={sil} mood="angry" walk={walk ? t / 26 + i * 0.3 : null} />
  </g>)}
</g>;

const item = (a: any, c: Ctx, key: number): React.ReactNode => {
  const { f, t, u, dur } = c;
  if ((a.at !== undefined && u < a.at) || (a.until !== undefined && u >= a.until)) return null;
  const age = a.at !== undefined ? f - a.at * dur : f;
  const e = a.to ? interpolate(u, [a.t0 ?? 0, a.t1 ?? 1], [0, 1], { ...cl, easing: a.lin ? Easing.linear : ease }) : 0;
  let x = lerp(a.x ?? 0, a.to?.[0] ?? a.x ?? 0, e), y = lerp(a.y ?? 0, a.to?.[1] ?? a.y ?? 0, e) - Math.sin(e * Math.PI) * (a.arc ?? 0);
  const popK = a.pop ? interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) }) : 1;
  const s = val(a.s, u, 1) * popK, rot = val(a.rot, u, 0), op = val(a.op, u, 1), uid = `${c.uid}${key}`;
  if (a.shake) x += Math.sin(t * 2.1) * a.shake;
  if (a.bob) y += Math.sin(t / 19 + key) * a.bob;
  const T = `translate(${x},${y}) rotate(${rot}) scale(${(a.flip ? -1 : 1) * s},${s})`;
  const talk = c.by && c.by === a.who ? c.talk : 0;
  const walking = a.to && e > 0.01 && e < 0.99 && a.walk;
  const walk = walking ? (Math.hypot(a.to[0] - a.x, a.to[1] - a.y) * e) / ((a.run ? 100 : 150) * s) : null;
  const wrap = (n: React.ReactNode) => <g key={key} transform={T} opacity={op}>{n}</g>;
  switch (a.t) {
    case 'd': return wrap(<Dragon t={t} uid={uid} head={pt(a.head, u)} ha={val(a.ha, u, 0)} hs={a.hs} glow={val(a.glow, u, 0.65)} jaw={val(a.jaw, u, 0)} eye={val(a.eye, u, 1)} look={pt(a.look, u)} slit={val(a.slit, u, 0.35)} mood={a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood} wing={val(a.wing, u, 0.05)} body={a.body !== false} claw={a.claw !== false} cup={val(a.cup, u, 0)} tail={a.tail !== false} smoke={a.smoke} fire={val(a.fire, u, 0)} />);
    case 'head': return wrap(<Head t={t} uid={uid} jaw={val(a.jaw, u, 0)} eye={val(a.eye, u, 1)} look={pt(a.look, u)} slit={val(a.slit, u, 0.35)} mood={a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood} glow={val(a.glow, u, 0.65)} smoke={a.smoke} fire={val(a.fire, u, 0)} />);
    case 'claw': return wrap(<Claw glow={val(a.glow, u, 0.7)} cup={val(a.cup, u, 0)} t={t} uid={uid} />);
    case 'wing': return wrap(<Wing spread={val(a.spread, u, 1)} glow={val(a.glow, u, 0.7)} t={t} uid={uid} />);
    case 'k': return wrap(<Kid age={a.age} t={t + key * 7} mood={a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood} talk={talk} handR={pt(a.handR, u)} handL={pt(a.handL, u)} sit={a.sit} walk={walk} open={a.open} stone={a.stone} wings={val(a.wings, u, 0)} look={a.lk} scarf={a.scarf} back={a.back} nobrows={a.nobrows} />);
    case 'baby': return wrap(<Baby t={t} awake={a.awake} talk={talk} stones={a.stones} uid={uid} cry={a.cry} />);
    case 'f': return wrap(<Folk who={a.who} t={t + key * 9} mood={a.mood2 && u >= (a.when ?? 0.5) ? a.mood2 : a.mood} talk={talk} hold={a.hold} aim={val(a.aim, u, 0)} walk={walk} kneel={a.kneel} hand={pt(a.hand, u)} young={a.young} sil={a.sil} uid={uid} />);
    case 'standoff': return <g key={key}><Standoff t={t} uid={uid} glow={val(a.glow, u, 0.8)} jaw={val(a.jaw, u, 0.35)} mobdx={val(a.mobdx, u, 0)} talk={talk} mood={a.mood} /></g>;
    case 'fly': return wrap(<Fly t={t} uid={uid} glow={val(a.glow, u, 0.8)} rider={a.rider} look={pt(a.look, u)} />);
    case 'mob': return <g key={key} opacity={op}><Mob t={t} uid={uid} x={x} y={y} n={a.n} gap={a.gap} s={a.s ?? 1.2} aim={val(a.aim, u, 0.6)} sil={a.sil} flip={a.flip} walk={a.walk} /></g>;
    case 'stone': return wrap(<Stone t={t} uid={uid} glow={val(a.glow, u, 0.6)} />);
    case 'egg': return wrap(<Egg t={t} uid={uid} glow={val(a.glow, u, 0.8)} crack={val(a.crack, u, 0)} />);
    case 'hatch': return wrap(<Hatch t={t} uid={uid} open={val(a.eye, u, 1)} look={pt(a.look, u) ?? [0, 0]} up={val(a.up, u, 0)} />);
    case 'torch': return wrap(<><path d="M0,120 L0,0" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M0,120 L0,0" stroke="#7a4a28" strokeWidth={15} /><Flame x={0} y={-6} s={1.3} t={t} uid={uid} /></>);
    case 'glow': return <g key={key}><Glow id={uid} x={x} y={y} r={a.r} c={a.c ?? FIRE} o={val(a.o, u, 0.6)} /></g>;
    case 'dark': return <rect key={key} x={-800} y={-600} width={3600} height={2400} fill="#05020a" opacity={val(a.o, u, 0.5)} />;
    case 'snow': return <Snow key={key} t={t} n={a.n ?? 90} o={a.o ?? 0.8} wind={a.wind} />;
    case 'fog': return <Fog key={key} id={uid} t={t} y={y} o={a.o ?? 0.4} h={a.h ?? 140} c={a.c ?? '#9cb8e0'} />;
    case 'bubble': return wrap(<g transform={`scale(${pop1(age)})`}><ellipse rx={a.w ?? 90} ry={70} fill="#fff6e4" stroke={INK} strokeWidth={6} /><path d="M-30,58 L-70,120 L10,66Z" fill="#fff6e4" stroke={INK} strokeWidth={6} /><text textAnchor="middle" y={24} fontFamily={FONT} fontWeight={900} fontSize={a.fs ?? 76} fill="#3a1a14">{a.text}</text></g>);
    case 'puff': return wrap(<g>{Array.from({ length: 12 }, (_, i) => { const p = clamp(age / 34); const ang = i / 12 * 6.28; return <circle key={i} cx={Math.cos(ang) * p * 190 * (0.4 + rnd(i))} cy={Math.sin(ang) * p * 120 * (0.4 + rnd(i + 1)) - p * 60} r={18 + p * 40} fill={a.c ?? '#d8ccd0'} opacity={(1 - p) * 0.8} />; })}</g>);
    case 'breath': { const p = clamp(age / 8); return wrap(<g opacity={p}>{Array.from({ length: 26 }, (_, i) => { const q = ((t * 2.6 + i * 9) % 100) / 100; return <circle key={i} cx={q * (a.len ?? 700) * p} cy={Math.sin(i * 2.3 + t / 5) * q * 90} r={14 + q * 90} fill={q < 0.25 ? '#fff0b0' : q < 0.6 ? '#ff9a2e' : '#c8401a'} opacity={0.85 * (1 - q)} />; })}<Glow id={uid} x={(a.len ?? 700) * 0.4} y={0} r={600} c={FIRE} o={0.8} /></g>); }
    default: { const Pr = PROPS[a.t]; return Pr ? wrap(<Pr t={t + key * 5} age={age} uid={uid} o={{ ...a, dur }} />) : null; }
  }
};
const pop1 = (age: number) => interpolate(age, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) });

const Plate: React.FC<{ text: string; f: number; fresh: boolean }> = ({ text, f, fresh }) => {
  const k = fresh ? interpolate(f, [3, 18], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 1;
  const big = fresh ? 1.45 : 0.9, w = 70 + text.length * 34;
  return <g transform={`translate(${46 - (1 - k) * 60},40) scale(${big})`} opacity={k * (fresh ? 1 : 0.85)}>
    <path d={`M0,0 H${w} L${w - 22},37 L${w},74 H0Z`} fill="#160a12" opacity={0.85} />
    <rect width={8} height={74} fill={FIRE} />
    <text x={32} y={52} fontFamily={FONT} fontWeight={900} fontSize={40} letterSpacing={3} fill="#ffdca8">{text.toUpperCase()}</text>
  </g>;
};

export const Shot: React.FC<ShotProps> = ({ b, g, i, beats }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, u = f / dur;
  const talk = b.by ? b.amp?.[f] ?? 0 : 0;
  const c: Ctx = { f, t, u, dur, talk, by: b.by, uid: `d${i}_` };
  let ch = '', fresh = false;
  for (let k = i; k >= 0; k--) if (beats[k].chapter) { ch = beats[k].chapter; fresh = k === i; break; }
  const cam = b.cam ?? [960, 540, 1, 960, 540, 1.08];
  const e = interpolate(u, [b.ct0 ?? 0, b.ct1 ?? 1], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const x = lerp(cam[0], cam[3] ?? cam[0], e), y = lerp(cam[1], cam[4] ?? cam[1], e), z = lerp(cam[2], cam[5] ?? cam[2], e);
  const quake = b.quake ? (b.quake as number[]).reduce((a, k) => { const d = f - k * dur; return a + (d >= 0 && d < 14 ? Math.sin(d * 2.4) * (14 - d) * 2.4 : 0); }, 0) : 0;
  const Set = SETS[b.set];
  const fade = b.fade === 'in' ? 1 - clamp(f / 16) : b.fade === 'out' ? clamp((f - dur + 22) / 20) : 0;
  return <AbsoluteFill style={{ background: '#0b060d' }}><svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <g transform={`translate(960,${540 + quake}) scale(${z}) translate(${-x},${-y})`}>
      {Set && <Set t={t} uid={c.uid + 'S'} o={b.o ?? {}} px={x - 960} />}
      {b.set === 'eye' && <Eye t={t} uid={c.uid + 'E'} open={val(b.o?.open, u, 1)} slit={val(b.o?.slit, u, 0.3)} look={pt(b.o?.look, u)} glow={val(b.o?.glow, u, 0.7)} mood={b.o?.mood} refl={b.o?.refl === 'baby' ? <g transform="translate(0,30) scale(1.5)"><Baby t={t} uid={c.uid + 'rb'} /></g> : b.o?.refl === 'you' ? <g transform="translate(0,210)"><Kid age={b.o?.age ?? 16} t={t} mood={b.o?.kmood ?? 'calm'} open={b.o?.open_arms} /></g> : b.o?.refl === 'man' ? <g transform="translate(-20,230)"><Folk who="orrin" young t={t} walk={t / 26} hold="egg" uid={c.uid + 'rm'} /><g transform="translate(110,-240) scale(0.5)"><Egg t={t} uid={c.uid + 're'} /></g></g> : undefined} />}
      {b.set === 'throat' && <Throat t={t} uid={c.uid + 'T'} glow={val(b.o?.glow, u, 0.8)} />}
      {(b.a ?? []).map((a: any, k: number) => item(a, c, k))}
    </g>
    <radialGradient id={`${c.uid}v`} r="0.75"><stop offset="0.55" stopColor="#05020a" stopOpacity={0} /><stop offset="1" stopColor="#05020a" stopOpacity={0.75} /></radialGradient>
    <rect width={1920} height={1080} fill={`url(#${c.uid}v)`} />
    {ch && !b.noplate && <Plate text={ch} f={f} fresh={fresh} />}
    {fade > 0 && <rect width={1920} height={1080} fill="#000" opacity={fade} />}
    {b.flash && f < 9 && <rect width={1920} height={1080} fill={b.flash === 'dark' ? '#000' : '#ffd9a0'} opacity={1 - f / 9} />}
  </svg></AbsoluteFill>;
};

export { Thumb } from './thumb';
