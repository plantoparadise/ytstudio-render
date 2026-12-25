// "codes": a night-desk hunt for one unbroken code. Every beat picks a kind of shot (k) and fills it from the JSON.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { ShotProps } from '../Lab';
import { Cam, C, Dust, Glow, HEAD, MONO, Paper, TYPE, Txt, Vignette, lerp, out, rnd } from './lib';
import { Person } from './people';
import { Strip, Table, Wall } from './code';
import { Objects } from './objects';
import { Archive, Auction, Court, Desk, Map, Room, Sky, Tomb } from './sets';

type Ppl = { who: any; x?: number; y?: number; s?: number; mood?: any; mood2?: any; pose?: any; look?: number; flip?: boolean; item?: string; itemText?: string; to?: number[]; at?: number };
type Prop = { n: string; x?: number; y?: number; s?: number; r?: number; t?: string; t2?: string; at?: number; to?: number[]; show?: number };

const Props: React.FC<{ list?: Prop[]; f: number; t: number; dur: number }> = ({ list, f, t, dur }) => <>{list?.map((p, i) => {
  const O = Objects[p.n]; if (!O) return null; if (p.show !== undefined && f < p.show * dur) return null;
  const k = p.to ? lerp(f, dur * 0.15, dur * 0.8) : 0, x = (p.x ?? 960) + ((p.to?.[0] ?? p.x ?? 960) - (p.x ?? 960)) * k, y = (p.y ?? 540) + ((p.to?.[1] ?? p.y ?? 540) - (p.y ?? 540)) * k;
  const pop = p.show !== undefined ? out(f, p.show * dur, 8) : 1;
  return <g key={i} transform={`translate(${x},${y + Math.sin(t / 22 + i) * 3}) rotate(${p.r ?? 0}) scale(${(p.s ?? 1) * (0.7 + 0.3 * pop)})`} opacity={pop}><O f={p.show !== undefined ? f - p.show * dur : f} t={t} dur={dur} text={p.t} text2={p.t2} at={p.at} /></g>; })}</>;

const People: React.FC<{ list?: Ppl[]; by?: string; amp?: number; f: number; t: number; dur: number }> = ({ list, by, amp = 0, f, t, dur }) => <>{list?.map((p, i) => {
  const k = p.to ? lerp(f, 0, dur * 0.75) : 0, x0 = p.x ?? 960, y0 = p.y ?? 600, x = x0 + ((p.to?.[0] ?? x0) - x0) * k, y = y0 + ((p.to?.[1] ?? y0) - y0) * k - (p.to ? Math.abs(Math.sin(f / 6)) * 14 * (k < 1 ? 1 : 0) : 0);
  const O = p.item ? Objects[p.item] : null, mood = p.mood2 && f > (p.at ?? 0.5) * dur ? p.mood2 : p.mood;
  return <g key={i} transform={`translate(${x},${y}) scale(${p.s ?? 1})`}><Person who={p.who} mood={mood} pose={p.pose} look={p.look} flip={p.flip} t={t} id={i} talk={by === p.who ? amp : 0}
    item={O ? <g transform="scale(0.55)"><O f={f} t={t} dur={dur} text={p.itemText} /></g> : undefined} /></g>; })}</>;

export const Shot: React.FC<ShotProps> = ({ b, g, i }) => {
  const f = useCurrentFrame(), t = g + f, dur = b.dur, amp = b.by ? b.amp?.[f] ?? 0 : 0, S = { f, t, dur };
  const cam = b.cam ?? [960, 540, 1.0, 960, 540, 1.07];
  let back: React.ReactNode = null, mid: React.ReactNode = null;
  switch (b.k) {
    case 'court': back = <Court {...S} hi={b.hi} build={b.build} />; break;
    case 'unsolved': back = <Unsolved t={t} id={`s${i}`} />; break;
    case 'map': back = <Map {...S} />; break;
    case 'archive': back = <Archive {...S} />; break;
    case 'auction': back = <Auction {...S} />; break;
    case 'tomb': back = <Tomb {...S} open={b.open ?? 1} />; break;
    case 'sky': back = <><Sky t={t} /><path d="M-200,820 Q500,740 960,800 T2120,780 V1280 H-200Z" fill="#0a0e20" /></>; break;
    case 'wall': back = <><Room kind={b.bg ?? 'study'} {...S} /><rect x={-200} y={-200} width={2320} height={1480} fill="#03040c" opacity={0.6} /></>; mid = <Wall {...(b.wall ?? {})} {...S} />; break;
    case 'table': back = <Room kind="study" {...S} />; mid = <Table {...(b.table ?? {})} {...S} />; break;
    case 'strip': back = <><Room kind={b.bg ?? 'study'} {...S} /><Desk t={t} lamp={false} /><rect x={-200} y={-200} width={2320} height={1480} fill="#04050e" opacity={0.45} /><Glow x={960} y={540} r={900} ry={520} o={0.22} id="st" /></>; mid = <Strip {...b.strip} {...S} />; break;
    default: back = <Room kind={b.bg ?? 'study'} {...S} />;
  }
  return <AbsoluteFill style={{ background: C.night }}><svg viewBox="0 0 1920 1080">
    <Cam c={cam} f={f} dur={dur}>
      {back}{mid}
      <People list={b.people} by={b.by} amp={amp} {...S} />
      {b.desk && <Desk t={t} lamp={b.lamp !== false} />}
      <Props list={b.props} {...S} />
      {b.fg === 'ots' && <g transform={`translate(${b.fgx ?? 230},1010) scale(1.75)`}><path d="M-230,250 Q-210,-60 -80,-100 Q-130,-150 -116,-236 Q-90,-336 10,-330 Q118,-318 116,-220 Q120,-140 70,-104 Q220,-60 250,250Z" fill="#05060f" stroke={C.rim} strokeWidth={4} /></g>}
      {b.fg === 'hands' && <g>{[-1, 1].map((s) => <g key={s} transform={`translate(${960 + s * 520 + Math.sin(t / 11 + s) * 10},${1050 + Math.cos(t / 14) * 8}) scale(${s},1) rotate(-24)`}><path d="M-90,200 L-70,-40 Q-60,-90 -20,-70 L-10,-130 Q10,-160 28,-126 L30,-70 Q50,-100 70,-70 L72,-30 Q100,-46 106,-6 L90,200Z" fill="#0b0d1c" stroke={C.rim} strokeWidth={5} /></g>)}</g>}
      {b.dust !== false && b.k !== 'court' && <Dust t={t} n={26} />}
    </Cam>
    {b.flash !== undefined && f >= b.flash * dur && <rect width={1920} height={1080} fill="#fff" opacity={Math.max(0, 0.85 - (f - b.flash * dur) / 9)} />}
    <Vignette />
    {i > 0 && b.wipe && f < 10 && <rect x={-200 + (f / 10) * 2300} width={2320} height={1080} fill="#03040a" />}
  </svg></AbsoluteFill>;
};

const Alt: React.FC<{ v: number; words: string }> = ({ v, words }) => <AbsoluteFill style={{ background: C.night }}><svg viewBox="0 0 1920 1080">
  <rect width={1920} height={1080} fill="#090b1c" />
  <Glow x={960} y={720} r={1100} o={0.95} c="#ff9a2e" id="th" />
  <g transform="translate(370,930) scale(1.6)"><Person who={v === 2 ? 'rookie' : 'writerA'} mood="shock" pose="clutch" t={20} look={1} rim="#7fd2ff" /></g>
  <g transform="translate(1560,930) scale(1.6)"><Person who={v === 2 ? 'buyer' : 'writerB'} mood={v === 2 ? 'sly' : 'shock'} pose={v === 2 ? 'idle' : 'clutch'} t={20} look={-1} rim="#ffd27a" /></g>
  <g transform="translate(960,750) scale(1.7)">{v === 2 ? <Objects.envelope f={0} t={0} dur={90} at={9} /> : <Objects.box f={60} t={0} dur={90} text="HIS PAPERS" />}</g>
  <Vignette s={0.55} />
  <text x={960} y={225} textAnchor="middle" fontFamily={HEAD} fontSize={205} fill="#ffe14a" stroke="#140804" strokeWidth={40} paintOrder="stroke" strokeLinejoin="round">{words}</text>
</svg></AbsoluteFill>;

/** The unbroken part glowing out of the dark copper wall, one man in front of it. First shot of the film and look of the thumbnail. */
const K4T = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const Unsolved: React.FC<{ t: number; id: string; text?: boolean }> = ({ t, id, text }) => <g>
  <linearGradient id={`un${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0506" /><stop offset="0.55" stopColor="#4a2110" /><stop offset="1" stopColor="#1a0b08" /></linearGradient>
  <rect x={-300} y={-300} width={2520} height={1700} fill={`url(#un${id})`} />
  {text ? null : Array.from({ length: 5 }, (_, r) => <text key={r} x={960} y={-40 + r * 125} textAnchor="middle" fontFamily={MONO} fontSize={112} fill="#120605" opacity={0.75} letterSpacing={44}>{'EMUFPHZLRFAXYUSDJKZLDKRNSHGNFIVJYQTQUXQBQVYUVLLTREVJYQTMKYRDMFDVFPJUDEEHZWETZYVGWHKKQETGFQJNCEGGWHKK'.slice(r * 17, r * 17 + 17)}</text>)}
  <Glow x={960} y={790} r={1150} ry={430} o={0.75} c="#ff8a1f" id={`ug${id}`} />
  {Array.from({ length: 6 }, (_, r) => K4T.slice(r * 17, r * 17 + 17).split('').map((ch, c) => { const x = 64 + c * 112, y = 575 + r * 105, on = 0.86 + 0.14 * Math.sin(t / 9 + r * 1.7 + c * 0.6); return <g key={`${r}-${c}`} textAnchor="middle" fontFamily={MONO} fontSize={112}>
    <text x={x} y={y} fill="none" stroke="#ff7a14" strokeWidth={18} opacity={0.35 * on}>{ch}</text><text x={x} y={y} fill="#ffe2a0" opacity={on}>{ch}</text></g>; }))}
  <g transform={`translate(1560,1110) rotate(${Math.sin(t / 40) * 0.6})`} fill="#07040a" stroke="#ffb45a" strokeWidth={9} strokeLinejoin="round">
    <path d="M-92,-520 C-96,-430 -52,-380 0,-380 C52,-380 96,-430 92,-520Z" />
    <path d="M-250,80 C-262,-190 -236,-290 -120,-338 L-92,-420 Q0,-370 92,-420 L120,-338 C236,-290 262,-190 250,80Z" />
    <path d="M-92,-420 L-150,-330 L-40,-300 M92,-420 L150,-330 L40,-300" fill="none" strokeWidth={6} opacity={0.7} />
    <path d="M-120,-530 C-122,-640 -96,-700 -40,-690 Q0,-668 40,-690 C96,-700 122,-640 120,-530Z" />
    <path d="M-218,-520 Q0,-600 218,-520 Q0,-452 -218,-520Z" /><path d="M-117,-568 Q0,-606 117,-568" fill="none" strokeWidth={14} stroke="#ff4b36" /></g>
</g>;

/** v 9: the wall that nobody can read. */
const WallThumb: React.FC = () => <AbsoluteFill><svg viewBox="0 0 1920 1080"><Unsolved t={20} id="th" text /><Vignette s={0.5} />
  <text x={690} y={235} textAnchor="middle" fontFamily={HEAD} fontSize={225} fill="#fff" stroke="#0a0506" strokeWidth={44} paintOrder="stroke" strokeLinejoin="round">35 YEARS.</text>
  <text x={690} y={462} textAnchor="middle" fontFamily={HEAD} fontSize={225} fill="#ff4b36" stroke="#0a0506" strokeWidth={44} paintOrder="stroke" strokeLinejoin="round">UNSOLVED.</text></svg></AbsoluteFill>;

export const Thumb: React.FC<any> = ({ words = "DON'T READ THAT!", v }) => v === 9 ? <WallThumb /> : v > 1 ? <Alt v={v} words={words} /> : <AbsoluteFill style={{ background: C.night }}><svg viewBox="0 0 1920 1080">
  <rect width={1920} height={1080} fill="#090b1c" />
  <Glow x={1250} y={700} r={1150} o={0.95} c="#ff9a2e" id="th" />
  {Array.from({ length: 14 }, (_, r) => <text key={r} x={-40} y={70 + r * 80} fontFamily={MONO} fontSize={64} fill="#8a93d8" opacity={0.16} letterSpacing={22}>{'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZ'.slice(r, r + 32)}</text>)}
  <g transform="translate(400,945) scale(1.62)"><Person who="sculptor" mood="shock" pose="clutch" t={20} look={1} rim="#7fd2ff" /></g>
  <g transform="translate(1530,905) scale(1.45)"><Person who="writerB" mood="sly" t={20} look={-1} rim="#ffd27a" /></g>
  <g transform="translate(1010,800) rotate(-7)"><Glow x={0} y={0} r={420} ry={330} o={0.95} c="#fff1b8" id="th2" />
    <path d="M-290,-170 L-80,-192 60,-168 290,-188 278,160 100,186 -90,160 -284,180Z" fill="#fff3cf" stroke="#5a4020" strokeWidth={9} strokeLinejoin="round" />
    {['BERLIN', 'CLOCK'].map((w, i) => <text key={w} y={-20 + i * 120} textAnchor="middle" fontFamily={TYPE} fontSize={118} fill="#2a1d14">{w}</text>)}
    <rect x={160} y={-230} width={200} height={76} fill="#ffe9a0" opacity={0.75} transform="rotate(28 260 -190)" /><rect x={-350} y={-224} width={200} height={76} fill="#ffe9a0" opacity={0.75} transform="rotate(-30 -250 -190)" /></g>
  <g transform="translate(1285,850) rotate(-18)"><path d="M170,200 Q120,60 20,40" fill="none" stroke="#ffd27a" strokeWidth={118} strokeLinecap="round" /><path d="M170,200 Q120,60 20,40" fill="none" stroke="#203a2c" strokeWidth={104} strokeLinecap="round" /><ellipse cx={-6} cy={24} rx={70} ry={48} fill="#203a2c" stroke="#ffd27a" strokeWidth={7} /><rect x={-96} y={-20} width={96} height={34} rx={17} fill="#203a2c" stroke="#ffd27a" strokeWidth={6} /></g>
  <Vignette s={0.55} />
  <g transform="rotate(-3 960 170)"><text x={960} y={215} textAnchor="middle" fontFamily={HEAD} fontSize={205} fill="#ffe14a" stroke="#140804" strokeWidth={40} paintOrder="stroke" strokeLinejoin="round">{words}</text></g>
</svg></AbsoluteFill>;
